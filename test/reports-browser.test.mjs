import fs from "node:fs";
import vm from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";

const source = fs.readFileSync(new URL("../src/assets/js/reports-browser.js", import.meta.url), "utf8");

function setup(search = "") {
  class Element extends EventTarget {
    value = "";
    hidden = false;
    textContent = "";
    dataset = {};
    attributes = {};
    children = [];
    open = true;
    focus = vi.fn();
    scrollIntoView = vi.fn();
    setAttribute(name, value) { this.attributes[name] = value; }
    append(...nodes) { this.children = this.children.filter((node) => !nodes.includes(node)).concat(nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
  }
  const nodes = Object.fromEntries([
    "search", "sort", "page-size", "status", "list", "prev", "next", "page", "pages",
    "clear", "empty", "empty-clear", "active-filters", "filter-panel", "pagination",
  ].map((name) => [`[data-reports-${name}]`, new Element()]));
  const cards = Array.from({ length: 25 }, (_, i) => {
    const card = new Element();
    card.dataset = { title: `Report ${String(i + 1).padStart(2, "0")}`, published: `2025-01-${String(i + 1).padStart(2, "0")}`, searchable: "archives preservation" };
    card.link = new Element();
    return card;
  });
  const list = nodes["[data-reports-list]"];
  list.children = cards;
  list.querySelectorAll = () => cards;
  list.querySelector = () => list.children.find((card) => !card.hidden)?.link;
  const root = { querySelector: (selector) => nodes[selector] || null };
  const window = new EventTarget();
  window.location = new URL(`https://example.test/reports/${search}`);
  const entries = [window.location.href];
  let index = 0;
  const move = (offset) => {
    index += offset;
    window.location = new URL(entries[index]);
    window.dispatchEvent(new Event("popstate"));
  };
  window.history = {
    pushState: vi.fn((_state, _title, url) => {
      window.location = new URL(url, window.location);
      entries.splice(++index, entries.length, window.location.href);
    }),
    replaceState: vi.fn((_state, _title, url) => {
      window.location = new URL(url, window.location);
      entries[index] = window.location.href;
    }),
    back: () => move(-1),
    forward: () => move(1),
  };
  window.setTimeout = (...args) => setTimeout(...args);
  window.clearTimeout = (...args) => clearTimeout(...args);
  window.matchMedia = () => Object.assign(new EventTarget(), { matches: true });
  const document = { querySelector: () => root, createElement: () => new Element() };
  vm.runInNewContext(source, { document, window, URLSearchParams, Set, Map });
  const get = (name) => nodes[`[data-reports-${name}]`];
  return { get, window, cards, entries };
}

afterEach(() => vi.useRealTimers());

describe("reports browsing", () => {
  it("announces the visible range on a deep-linked final page", () => {
    const { get } = setup("?page=3");
    expect(get("status").textContent).toBe("Showing 25–25 of 25 reports · Page 3 of 3");
    expect(get("pagination").hidden).toBe(false);
    expect(get("next").disabled).toBe(true);
  });

  it("hides pagination for empty and single-page searches", () => {
    const { get } = setup("?q=unmatched");
    expect(get("empty").hidden).toBe(false);
    expect(get("status").textContent).toBe("0 reports found");
    expect(get("pagination").hidden).toBe(true);
    get("page-size").value = "48";
    get("page-size").dispatchEvent(new Event("change"));
    get("empty-clear").dispatchEvent(new Event("click"));
    expect(get("pagination").hidden).toBe(true);
    expect(get("empty").hidden).toBe(true);
    expect(get("status").textContent).toContain("1–25 of 25");
  });

  it("restores page, sort, controls and results through Back and Forward", () => {
    const { get, window } = setup();
    get("next").dispatchEvent(new Event("click"));
    expect(window.history.pushState).toHaveBeenCalledTimes(1);
    expect(get("status").textContent).toContain("13–24");
    get("sort").value = "title-asc";
    get("sort").dispatchEvent(new Event("change"));
    expect(window.history.pushState).toHaveBeenCalledTimes(2);
    window.history.back();
    expect(get("sort").value).toBe("newest");
    expect(get("status").textContent).toContain("Page 2 of 3");
    window.history.forward();
    expect(get("sort").value).toBe("title-asc");
    expect(get("status").textContent).toContain("Page 1 of 3");
    expect(window.history.pushState).toHaveBeenCalledTimes(2);
  });

  it("cancels pending typing when history restores the previous page", () => {
    vi.useFakeTimers();
    const { get, window } = setup();
    get("next").dispatchEvent(new Event("click"));
    get("search").value = "unmatched";
    get("search").dispatchEvent(new Event("input"));
    window.history.back();
    vi.advanceTimersByTime(200);
    expect(get("search").value).toBe("");
    expect(window.location.search).toBe("");
    expect(get("status").textContent).toContain("Page 1 of 3");
  });

  it("keeps typing on one history entry and lets clear be undone", () => {
    vi.useFakeTimers();
    const { get, window } = setup();
    get("search").value = "archives";
    get("search").dispatchEvent(new Event("input"));
    vi.advanceTimersByTime(200);
    expect(window.history.pushState).not.toHaveBeenCalled();
    get("clear").dispatchEvent(new Event("click"));
    expect(window.history.pushState).toHaveBeenCalledTimes(1);
    window.history.back();
    expect(get("search").value).toBe("archives");
  });

  it("leaves discovery controls open on phones", () => {
    expect(setup().get("filter-panel").open).toBe(true);
  });
});
