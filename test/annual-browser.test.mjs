import fs from "node:fs";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

const scriptUrl = new URL("../src/assets/js/annual-reports.js", import.meta.url);
const source = fs.existsSync(scriptUrl) ? fs.readFileSync(scriptUrl, "utf8") : "";

function setup(url = "https://example.test/annual-reports/") {
  class Element extends EventTarget {
    value = ""; hidden = false; textContent = ""; dataset = {}; focus = vi.fn();
  }
  const input = new Element(), status = new Element(), clear = new Element(), emptyClear = new Element(), empty = new Element(), controls = new Element();
  controls.hidden = true;
  const cards = [
    Object.assign(new Element(), { dataset: { search: "Annual Report, 2021–2022 Charles Henry 2023" } }),
    Object.assign(new Element(), { dataset: { search: "2021 - 2022 Annual Report Charles Henry 2022" } }),
    Object.assign(new Element(), { dataset: { search: "26th Annual Report: 1982 Warren Haas 1982" } }),
  ];
  const groups = [cards.slice(0, 2), cards.slice(2)].map((items, index) => Object.assign(new Element(), {
    dataset: { decade: index ? "1980" : "2020" }, querySelectorAll: () => items,
  }));
  const links = groups.map((group) => {
    const count = new Element();
    return Object.assign(new Element(), { dataset: { decade: group.dataset.decade }, querySelector: () => count });
  });
  const root = {
    querySelector: (selector) => ({ "[data-annual-search]": input, "[data-annual-status]": status,
      "[data-annual-clear]": clear, "[data-annual-empty-clear]": emptyClear, "[data-annual-empty]": empty, "[data-annual-controls]": controls })[selector],
    querySelectorAll: (selector) => ({ "[data-annual-card]": cards,
      "[data-annual-group]": groups, "[data-annual-link]": links })[selector],
  };
  const window = new EventTarget(); window.location = { href: url };
  const history = { replaceState: vi.fn((_, __, href) => { window.location.href = String(href); }) };
  vm.runInNewContext(source, { document: { querySelector: () => root }, window, history, URL });
  const search = (query) => { input.value = query; input.dispatchEvent(new Event("input")); };
  return { input, status, clear, emptyClear, empty, controls, cards, groups, links, window, history, search };
}

describe("annual archive discovery", () => {
  it("finds the same reporting period across title punctuation and source dates", () => {
    const page = setup(); page.search("2021–2022");
    expect(page.cards.filter((item) => !item.hidden)).toHaveLength(2);
    expect(page.groups[1].hidden).toBe(true);
    expect(page.links[1].hidden).toBe(true);
    expect(page.links[0].querySelector().textContent).toBe("2");
    expect(page.status.textContent).toBe("2 of 3 records shown.");
    expect(page.controls.hidden).toBe(false);
  });

  it("restores the complete archive and input focus after no results", () => {
    const page = setup(); page.search("zzzxmissing");
    expect(page.empty.hidden).toBe(false);
    expect(page.groups.every((group) => group.hidden)).toBe(true);
    page.emptyClear.dispatchEvent(new Event("click"));
    expect(page.input.value).toBe("");
    expect(page.cards.every((card) => !card.hidden)).toBe(true);
    expect(page.links.every((link) => !link.hidden)).toBe(true);
    expect(page.empty.hidden).toBe(true);
    expect(page.input.focus).toHaveBeenCalledOnce();
  });

  it("restores shared queries and browser history without losing the decade fragment", () => {
    const page = setup("https://example.test/annual-reports/?q=1982#decade-1980");
    expect(page.input.value).toBe("1982");
    expect(page.cards.filter((card) => !card.hidden)).toHaveLength(1);
    page.search("Henry");
    const url = new URL(page.window.location.href);
    expect(url.searchParams.get("q")).toBe("Henry");
    expect(url.hash).toBe("#decade-1980");
    page.window.location.href = "https://example.test/annual-reports/?q=1982";
    page.window.dispatchEvent(new Event("popstate"));
    expect(page.input.value).toBe("1982");
    expect(page.cards.filter((card) => !card.hidden)).toHaveLength(1);
  });
});
