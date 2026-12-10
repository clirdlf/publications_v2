import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import { describe, expect, it, vi } from "vitest";

const require = createRequire(import.meta.url);
const { podcastCards, videoCards } = require("../src/lib/media-utils.cjs");
const records = require("../src/_data/podcast.json");
const videos = require("../src/_data/youtube.json");
const source = fs.readFileSync(new URL("../src/assets/js/media-browser.js", import.meta.url), "utf8");

function setup(cards = podcastCards(records), itemName = "episode") {
  class Element extends EventTarget {
    value = "";
    hidden = false;
    textContent = "";
    children = [];
    focus = vi.fn();
    append(node) { this.children = this.children.filter((child) => child !== node).concat(node); }
  }
  const input = new Element();
  const select = new Element();
  select.value = "newest";
  const status = new Element();
  const empty = new Element();
  const clear = new Element();
  const grid = new Element();
  const items = cards.map((episode) => Object.assign(new Element(), {
    dataset: { title: episode.title, description: episode.searchableDescription || episode.summary, date: episode.date },
  }));
  grid.children = items;
  const browser = {
    dataset: { mediaItemName: itemName },
    querySelector: (selector) => ({
      "[data-media-search]": input, "[data-media-sort]": select,
      "[data-media-status]": status, "[data-media-empty]": empty,
      "[data-media-clear]": clear, ".lp-grid": grid,
    })[selector],
    querySelectorAll: () => items,
  };
  vm.runInNewContext(source, { document: { querySelectorAll: () => [browser] } });
  const search = (query) => { input.value = query; input.dispatchEvent(new Event("input")); };
  return { input, select, status, empty, clear, items, grid, search };
}

describe("podcast discovery", () => {
  it("finds a subject after the visible summary ends", () => {
    const page = setup();
    page.search("Black Lives Matter");
    expect(page.items.filter((item) => !item.hidden).map((item) => item.dataset.title)).toEqual(["Cradle of Student Protest"]);
    expect(page.status.textContent).toBe("1 episode shown.");
  });

  it("searches complete descriptions without lengthening the cards", () => {
    const page = setup();
    page.search("climate");
    expect(page.items.filter((item) => !item.hidden)).toHaveLength(9);
    expect(page.status.textContent).toBe("9 episodes shown.");
  });

  it("clears an empty search, restores the collection, and returns input focus", () => {
    const page = setup();
    page.select.value = "oldest";
    page.select.dispatchEvent(new Event("change"));
    const oldest = page.grid.children[0];
    page.search("zzzxnonexistent");
    expect(page.empty.hidden).toBe(false);
    page.clear.dispatchEvent(new Event("click"));
    expect(page.input.value).toBe("");
    expect(page.items.filter((item) => !item.hidden)).toHaveLength(records.length);
    expect(page.empty.hidden).toBe(true);
    expect(page.select.value).toBe("oldest");
    expect(page.grid.children[0]).toBe(oldest);
    expect(page.input.focus).toHaveBeenCalledOnce();
  });
});

describe("video discovery", () => {
  it("finds topics in full descriptions beyond the excerpt", () => {
    const page = setup(videoCards(videos), "video");
    page.search("metadata");
    expect(page.items.filter((item) => !item.hidden)).toHaveLength(2);
    expect(page.status.textContent).toBe("2 videos shown.");
    page.search("budget");
    expect(page.items.filter((item) => !item.hidden)).toHaveLength(1);
  });

  it("restores every video after clearing a failed search without losing sort", () => {
    const page = setup(videoCards(videos), "video");
    page.select.value = "title";
    page.select.dispatchEvent(new Event("change"));
    const first = page.grid.children[0];
    page.search("zzzxnonexistent");
    expect(page.empty.hidden).toBe(false);
    page.clear.dispatchEvent(new Event("click"));
    expect(page.items.filter((item) => !item.hidden)).toHaveLength(15);
    expect(page.status.textContent).toBe("15 videos shown.");
    expect(page.empty.hidden).toBe(true);
    expect(page.grid.children[0]).toBe(first);
    expect(page.input.focus).toHaveBeenCalledOnce();
  });
});
