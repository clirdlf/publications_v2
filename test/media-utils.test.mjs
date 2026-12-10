import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { mediaSlug, podcastCards, videoCards, videoDescriptionBlocks } = require("../src/lib/media-utils.cjs");

describe("media listing view models", () => {
  it("keeps complete video descriptions searchable without changing source metadata", () => {
    const description = `${"Opening context. ".repeat(20)}Find metadata and budget guidance.`;
    const source = [{ videoId: "abc", title: "Session", description }];
    const [card] = videoCards(source);
    expect(card.searchableDescription).toContain("metadata and budget guidance");
    expect(card.summary.length).toBeLessThanOrEqual(170);
    expect(source[0]).toEqual({ videoId: "abc", title: "Session", description });
  });

  it("uses presentation-only summaries while retaining the full source description", () => {
    const [card] = videoCards([{ videoId: "abc", description: "Presenters: Example. Full source information." }], {
      abc: "Guidance for preparing a digitization application.",
    });
    expect(card.summary).toBe("Guidance for preparing a digitization application.");
    expect(card.searchableDescription).toContain("Presenters: Example.");
  });

  it("ends fallback video excerpts at word boundaries", () => {
    const [card] = videoCards([{ description: `${"x ".repeat(80)}stewardship guidance` }]);
    expect(card.summary).toBe(`${"x ".repeat(80).trim()}…`);
  });
  it("keeps full normalized podcast descriptions for search and short summaries for display", () => {
    const description = `<p>${"Opening context. ".repeat(20)}<strong>Black Lives Matter</strong> today.</p>`;
    const [card] = podcastCards([{ title: "Episode", description }]);
    expect(card.searchableDescription).toContain("Black Lives Matter today.");
    expect(card.searchableDescription).not.toContain("<strong>");
    expect(card.summary.length).toBeLessThanOrEqual(170);
    expect(card.summary).not.toContain("Black Lives Matter");
  });

  it("prepares podcast presentation data without mutating the source", () => {
    const source = [{
      title: "Café Memory",
      pubDate: "2025-02-03",
      description: "<p>A useful   episode</p>",
    }];

    const [card] = podcastCards(source);
    expect(card.detailPath).toBe("/items/podcast-cafe-memory-2025-02-03/");
    expect(card.date).toBe("2025-02-03");
    expect(card.publishedLabel).toBe("February 3, 2025");
    expect(card.summary).toBe("A useful episode");
    expect(source[0]).not.toHaveProperty("summary");
  });

  it("uses stable supplied slugs and prepares video summaries", () => {
    const [card] = videoCards([{
      slug: "stable-video",
      title: "Video",
      videoId: "abc",
      published: "2025-04-05",
      description: " A   useful video ",
    }]);

    expect(card.detailPath).toBe("/items/video-stable-video/");
    expect(card.summary).toBe("A useful video");
  });

  it("creates deterministic ASCII slugs", () => {
    expect(mediaSlug("Café: Memory!")).toBe("cafe-memory");
  });
});

describe("video description formatting", () => {
  it("preserves source text while separating description sections and sentences", () => {
    const text = "Presenters: A, B Webinar Description A helpful recording. Program Description An established program. Links See https://example.org/resources.";
    const blocks = videoDescriptionBlocks(text);
    expect(blocks).toHaveLength(4);
    expect(blocks.map((block) => block.map((token) => token.text).join("")).join(" ")).toBe(text);
    expect(blocks.flat().filter((token) => token.href)).toEqual([
      { text: "https://example.org/resources", href: "https://example.org/resources" },
    ]);
  });

  it("keeps unsafe markup as text and links only complete HTTP(S) URLs", () => {
    const text = '<img src=x onerror=alert(1)> javascript:alert(1) https://example.org/path?q=a&b=c. https://example.org/truncated...';
    const tokens = videoDescriptionBlocks(text).flat();
    expect(tokens.map((token) => token.text).join("")).toBe(text);
    expect(tokens.filter((token) => token.href)).toEqual([
      { text: "https://example.org/path?q=a&b=c", href: "https://example.org/path?q=a&b=c" },
    ]);
  });

  it("keeps balanced URL parentheses and leaves surrounding punctuation outside links", () => {
    const tokens = videoDescriptionBlocks("See (https://example.org/Topic_(archive)).").flat();
    expect(tokens.find((token) => token.href)).toEqual({
      text: "https://example.org/Topic_(archive)", href: "https://example.org/Topic_(archive)",
    });
    expect(tokens.map((token) => token.text).join("")).toBe("See (https://example.org/Topic_(archive)).");
    expect(videoDescriptionBlocks(null)).toEqual([]);
  });
});
