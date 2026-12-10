import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import { describe, expect, it, vi } from "vitest";

const require = createRequire(import.meta.url);
// The helper's public contract supplies safe text for every static style option.
const citationModule = fs.existsSync(new URL("../src/lib/report-citation.cjs", import.meta.url))
  ? require("../src/lib/report-citation.cjs") : {};
const { reportCitations } = citationModule;
const fixture = {
  title: "Example Report",
  published: "2025-02-03",
  creators: ["Lovelace, Ada"],
  doi: "10.1234/example",
};

describe("build-time report citations", () => {
  it("renders four real styles from canonical local metadata without modifying it", () => {
    const before = structuredClone(fixture);
    const citations = reportCitations(fixture);
    expect(citations.chicago).toEqual({
      text: "Lovelace, Ada. 2025. Example Report. Council on Library and Information Resources. https://doi.org/10.1234/example.",
      basic: false,
    });
    expect(citations.mla.text).toContain("3 Feb. 2025");
    expect(citations.harvard.text).toContain("Lovelace, A. (2025)");
    expect(citations.vancouver.text).toContain("Lovelace A. Example Report.");
    expect(Object.values(citations).every((entry) => entry.text && !entry.basic)).toBe(true);
    expect(fixture).toEqual(before);
  });

  it("uses literal corporate creators and preserves every supplied personal creator", () => {
    const corporate = reportCitations({ title: "Annual report", creators: ["Council on Library and Information Resources"], published: "2025-01-01" });
    expect(corporate.chicago.text).toMatch(/^Council on Library and Information Resources\./);
    const personal = reportCitations({ ...fixture, creators: ["Lovelace, Ada", "Hopper, Grace", "Turing, Alan"] });
    expect(personal.chicago.text).toContain("Grace Hopper");
    expect(personal.chicago.text).toContain("Alan Turing");
  });

  it("returns a clearly identified basic reference if formatting fails", () => {
    const entries = reportCitations(fixture, () => { throw new Error("formatter unavailable"); });
    for (const entry of Object.values(entries)) {
      expect(entry.basic).toBe(true);
      expect(entry.text).toContain("Example Report");
      expect(entry.text).toContain("2025");
      expect(entry.text).toContain("https://doi.org/10.1234/example");
    }
  });

  it("keeps repository dates and missing metadata explicit without inventing original dates", () => {
    const entry = reportCitations({ title: "Historical report", published: "2023-02-13", creators: [] });
    expect(entry.chicago.text).toContain("2023");
    const missing = reportCitations({ title: "Undated report" });
    expect(missing.chicago.text).toContain("Undated Report");
    expect(missing.chicago.text).not.toContain("Invalid Date");
  });
});

function setup(entries, clipboard = { writeText: vi.fn().mockResolvedValue(undefined) }) {
  class Element extends EventTarget {
    value = "chicago";
    textContent = "";
    hidden = true;
    dataset = {};
  }
  const select = new Element(), output = new Element(), status = new Element(), copy = new Element(), data = new Element(), controls = new Element();
  output.textContent = "Server-rendered reference";
  data.textContent = JSON.stringify(entries);
  const root = { querySelector: (selector) => ({
    "[data-citation-style]": select, "[data-citation-output]": output,
    "[data-citation-status]": status, "[data-citation-copy]": copy,
    "[data-citation-source]": data, "[data-citation-controls]": controls,
  })[selector] };
  const source = fs.readFileSync(new URL("../src/assets/js/report-citation.js", import.meta.url), "utf8");
  const timers = [];
  vm.runInNewContext(source, {
    document: { querySelectorAll: () => [root] }, navigator: { clipboard },
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: () => {},
  });
  return { select, output, status, copy, controls, clipboard, timers,
    change: (value) => { select.value = value; select.dispatchEvent(new Event("change")); } };
}

const entries = {
  chicago: { text: "Chicago reference", basic: false },
  mla: { text: "MLA reference", basic: false },
  harvard: { text: "Basic reference", basic: true },
  vancouver: { text: "Vancouver reference", basic: false },
};

describe("local citation enhancement", () => {
  it("switches prepared styles synchronously so the newest selection always wins", () => {
    const page = setup(entries);
    page.change("harvard"); page.change("vancouver"); page.change("mla");
    expect(page.output.textContent).toBe("MLA reference");
    expect(page.select.value).toBe("mla");
    expect(page.controls.hidden).toBe(false);
  });

  it("discloses basic fallback citations and copies the currently displayed text", async () => {
    const page = setup(entries);
    page.change("harvard");
    expect(page.status.textContent).toMatch(/basic citation/i);
    page.copy.dispatchEvent(new Event("click"));
    await new Promise(setImmediate);
    expect(page.clipboard.writeText).toHaveBeenCalledWith("Basic reference");
    expect(page.status.textContent).toMatch(/basic citation/i);
  });

  it("does not let an old clipboard completion overwrite a newly selected style", async () => {
    let finish;
    const page = setup(entries, { writeText: () => new Promise((resolve) => { finish = resolve; }) });
    page.copy.dispatchEvent(new Event("click"));
    page.change("harvard"); finish(); await new Promise(setImmediate);
    expect(page.output.textContent).toBe("Basic reference");
    expect(page.status.textContent).toMatch(/basic citation/i);
    expect(page.copy.dataset.copied).not.toBe("true");
  });

  it("keeps the static reference when enhancement data are unavailable", () => {
    const page = setup(null);
    expect(page.output.textContent).toBe("Server-rendered reference");
    expect(page.controls.hidden).toBe(true);
    expect(page.copy.hidden).toBe(true);
  });

  it("offers manual copying after clipboard failure", async () => {
    const page = setup(entries, { writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    page.copy.dispatchEvent(new Event("click")); await new Promise(setImmediate);
    expect(page.status.textContent).toMatch(/copy manually/i);
    expect(page.output.textContent).toBe("Chicago reference");
  });
});
