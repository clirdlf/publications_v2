import fs from "node:fs";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

const source = fs.readFileSync(new URL("../src/assets/js/site-search.js", import.meta.url), "utf8");
const settle = () => new Promise((resolve) => setImmediate(resolve));
const success = () => ({
  ok: true,
  json: async () => ({ docs: [{ title: "Preservation report", searchable: "preservation report", url: "/reports/test/" }] }),
});

function setup(fetch) {
  class Element extends EventTarget {
    hidden = true;
    value = "";
    textContent = "";
    innerHTML = "";
    attributes = {};
    focus = vi.fn();
    setAttribute(name, value) { this.attributes[name] = value; }
  }
  const form = new Element();
  const input = new Element();
  const root = new Element();
  const status = new Element();
  const list = new Element();
  const empty = new Element();
  const filter = new Element();
  filter.value = "all";
  filter.selectedOptions = [{ textContent: "All types" }];
  const filterWrap = new Element();
  const recovery = new Element();
  const retry = new Element();
  root.querySelector = (selector) => ({
    "[data-search-status]": status,
    "[data-search-list]": list,
    "[data-search-empty]": empty,
    "[data-search-filter]": filter,
    "[data-search-filter-wrap]": filterWrap,
    "[data-search-recovery]": recovery,
    "[data-search-retry]": retry,
  })[selector];
  form.requestSubmit = () => form.dispatchEvent(new Event("submit", { cancelable: true }));
  const window = new EventTarget();
  window.location = new URL("https://example.test/publications_v2/search/");
  window.history = { pushState: (_state, _title, url) => { window.location = new URL(url); } };
  const document = {
    documentElement: { dataset: { pathPrefix: "/publications_v2/" } },
    querySelector: (selector) => ({
      "[data-site-search]": form,
      "[data-search-input]": input,
      "[data-search-results]": root,
    })[selector],
  };
  vm.runInNewContext(source, { document, window, fetch, URL, URLSearchParams, console: { error: vi.fn() } });
  input.value = "preservation";
  return { form, input, root, status, list, empty, filterWrap, recovery, retry };
}

describe("search request recovery", () => {
  it("requests the index again when a failed search is resubmitted", async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(success());
    const page = setup(fetch);
    page.form.requestSubmit();
    await settle();
    page.form.requestSubmit();
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(page.status.textContent).toContain("1 result");
  });

  it.each([
    ["network error", () => Promise.reject(new Error("offline"))],
    ["HTTP failure", async () => ({ ok: false, status: 503 })],
    ["invalid JSON", async () => ({ ok: true, json: async () => { throw new SyntaxError("invalid JSON"); } })],
  ])("retries after %s and caches the successful index", async (_name, fail) => {
    const fetch = vi.fn().mockImplementationOnce(fail).mockResolvedValue(success());
    const page = setup(fetch);
    page.form.requestSubmit();
    await settle();
    expect(page.status.textContent).toContain("temporarily unavailable");
    expect(page.recovery.hidden).toBe(false);
    expect(page.empty.hidden).toBe(true);
    expect(page.root.attributes["aria-busy"]).toBe("false");

    page.retry.dispatchEvent(new Event("click"));
    expect(page.input.focus).toHaveBeenCalledOnce();
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenLastCalledWith("/publications_v2/assets/search-index.json");
    expect(page.status.textContent).toContain("1 result");
    expect(page.list.innerHTML).toContain("/publications_v2/reports/test/");
    expect(page.recovery.hidden).toBe(true);
    expect(page.filterWrap.hidden).toBe(false);

    page.form.requestSubmit();
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("shares an in-flight index request between repeated submissions", async () => {
    let resolve;
    const fetch = vi.fn(() => new Promise((done) => { resolve = done; }));
    const page = setup(fetch);
    page.form.requestSubmit();
    page.form.requestSubmit();
    expect(fetch).toHaveBeenCalledTimes(1);
    resolve(success());
    await settle();
    expect(page.status.textContent).toContain("1 result");
  });
});
