const { richTextToPlainText, sanitizeHttpUrl } = require("./content-utils.cjs");
const { isoDate, normalizeWhitespace, prettyDate, snippet } = require("./template-utils.cjs");

function mediaSlug(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

function podcastCards(records) {
  return (Array.isArray(records) ? records : []).map((episode) => {
    const slug = episode?.slug || mediaSlug(`${episode?.title || ""}-${episode?.pubDate || ""}`);
    const description = normalizeWhitespace(richTextToPlainText(episode?.description));
    return {
      ...episode,
      date: isoDate(episode?.pubDate),
      detailPath: `/items/podcast-${slug}/`,
      publishedLabel: prettyDate(episode?.pubDate),
      summary: snippet(description, 170),
      searchableDescription: description,
    };
  });
}

function videoExcerpt(value, length = 170) {
  const text = normalizeWhitespace(value);
  if (text.length <= length) return text;
  const boundary = text.lastIndexOf(" ", length - 1);
  return `${text.slice(0, boundary > 0 ? boundary : length - 1).trimEnd()}…`;
}

function videoCards(records, summaries = {}) {
  return (Array.isArray(records) ? records : []).map((video) => {
    const slug = video?.slug || mediaSlug(`${video?.title || ""}-${video?.videoId || ""}`);
    const description = normalizeWhitespace(richTextToPlainText(video?.description));
    return {
      ...video,
      date: isoDate(video?.published),
      detailPath: `/items/video-${slug}/`,
      publishedLabel: prettyDate(video?.published),
      summary: videoExcerpt(summaries?.[video?.videoId] || description),
      searchableDescription: description,
    };
  });
}

// Return text/link tokens, never HTML; Nunjucks escapes both text and attributes.
function videoDescriptionBlocks(value) {
  const text = String(value || "").trim();
  if (!text) return [];
  const sections = text
    .replace(/\s+(?=Webinar Description\b|Program Description\b|Links\b)/g, "\n\n")
    .split(/\r?\n+/);
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  const paragraphs = [];
  for (const section of sections) {
    let paragraph = "";
    for (const { segment } of segmenter.segment(section.trim())) {
      if (paragraph && paragraph.length + segment.length > 480) {
        paragraphs.push(paragraph.trim());
        paragraph = "";
      }
      paragraph += segment;
    }
    if (paragraph.trim()) paragraphs.push(paragraph.trim());
  }
  return paragraphs.map((paragraph) => {
    const tokens = [];
    let cursor = 0;
    for (const match of paragraph.matchAll(/https?:\/\/[^\s<>"']+/gi)) {
      // Feed-truncated URLs are not usable destinations.
      if (/(?:\.\.\.|…)\W*$/.test(match[0])) continue;
      let urlText = match[0].replace(/[.,;:!?]+$/, "");
      while (urlText.endsWith(")") && (urlText.match(/\)/g) || []).length > (urlText.match(/\(/g) || []).length) {
        urlText = urlText.slice(0, -1);
      }
      const href = sanitizeHttpUrl(urlText);
      if (!href) continue;
      if (match.index > cursor) tokens.push({ text: paragraph.slice(cursor, match.index) });
      tokens.push({ text: urlText, href });
      cursor = match.index + urlText.length;
    }
    if (cursor < paragraph.length) tokens.push({ text: paragraph.slice(cursor) });
    return tokens;
  });
}

module.exports = { mediaSlug, podcastCards, videoCards, videoDescriptionBlocks };
