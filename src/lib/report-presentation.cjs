const { load } = require("cheerio");

const DESCRIPTION_TAGS = new Set([
  "p", "ul", "ol", "li", "strong", "em", "b", "i", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "br", "a",
]);

function safeHttpUrl(value) {
  if (typeof value !== "string") return "";
  const candidate = value.trim();
  if (!/^https?:\/\//i.test(candidate) || /[\u0000-\u0020\u007f]/.test(candidate)) return "";
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? candidate : "";
  } catch {
    return "";
  }
}

function sanitizeReportDescription(html) {
  const $ = load(typeof html === "string" ? html : "", null, false);
  $("script, style, iframe, svg, math, object, embed, template").remove();

  function sanitizeChildren(parent) {
    for (const node of [...(parent.children || [])]) {
      if (node.type === "text") continue;
      if (node.type !== "tag") {
        $(node).remove();
        continue;
      }
      sanitizeChildren(node);
      if (!DESCRIPTION_TAGS.has(node.name)) {
        $(node).replaceWith($(node).contents());
        continue;
      }
      const href = node.name === "a" ? safeHttpUrl(node.attribs.href) : "";
      // The detail page owns h1 and h2; source headings remain within About.
      if (node.name === "h1" || node.name === "h2") node.name = "h3";
      node.attribs = {};
      if (href) $(node).attr("href", href);
    }
  }

  sanitizeChildren($.root()[0]);
  return $.root().html();
}

// Names and canonical deed URLs verified against creativecommons.org/licenses/.
const LICENSES = new Map([
  ["cc-by-4.0", { label: "Creative Commons Attribution 4.0 International", url: "https://creativecommons.org/licenses/by/4.0/" }],
  ["cc-by-3.0", { label: "Creative Commons Attribution 3.0 Unported", url: "https://creativecommons.org/licenses/by/3.0/" }],
  ["cc-by-nc-sa-2.0", { label: "Creative Commons Attribution-NonCommercial-ShareAlike 2.0 Generic", url: "https://creativecommons.org/licenses/by-nc-sa/2.0/" }],
  ["cc-by-nc-sa-4.0", { label: "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/" }],
]);

function metadataText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function reportLicense(license) {
  const id = metadataText(typeof license === "string" ? license : license?.id);
  const known = LICENSES.get(id.toLowerCase());
  if (known) return { ...known };
  // Labels are plain text; consumers must use their normal template escaping.
  const label = metadataText(license?.title) || metadataText(license?.label) || id;
  if (!label) return null;
  return { label, url: safeHttpUrl(license?.url) };
}

module.exports = { sanitizeReportDescription, reportLicense };
