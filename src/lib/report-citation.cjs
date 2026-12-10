const fs = require("node:fs");
const path = require("node:path");
const { Cite, plugins } = require("@citation-js/core");
require("@citation-js/plugin-csl");
const { normalizeWhitespace, year } = require("./template-utils.cjs");

const STYLES = {
  chicago: "chicago-author-date",
  mla: "modern-language-association",
  harvard: "harvard-cite-them-right",
  vancouver: "vancouver",
};
const loaded = new Set(["vancouver"]);
const publisher = "Council on Library and Information Resources";
const corporateNames = new Set([
  publisher, "Digital Library Federation",
  "Corporation for Research and Educational Networking",
  "The Commission on Preservation and Access", "Commission on Preservation and Access",
]);

function authorFromMetadata(entry) {
  const name = normalizeWhitespace(typeof entry === "string" ? entry : entry?.name);
  if (!name) return null;
  if (entry?.type === "organization" || corporateNames.has(name)) return { literal: name };
  if (name.includes(",")) {
    const [family, ...given] = name.split(",");
    return { family: family.trim(), given: given.join(",").trim() };
  }
  const parts = name.split(/\s+/);
  return parts.length > 1 ? { family: parts.pop(), given: parts.join(" ") } : { literal: name };
}

function reportCitations(item = {}, formatter) {
  const detailed = Array.isArray(item.creator_details) ? item.creator_details : [];
  const creators = detailed.some((entry) => entry?.name) ? detailed : (item.creators || []);
  const doi = normalizeWhitespace(item.doi).replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i, "");
  const date = item.published ? new Date(item.published) : null;
  const validDate = date && !Number.isNaN(date.getTime());
  const record = {
    id: doi || item.zenodo_id || "report", type: "report", title: item.title || "[Untitled]",
    author: creators.map(authorFromMetadata).filter(Boolean), publisher,
    ...(validDate ? { issued: { "date-parts": [[date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]] } } : {}),
    ...(doi ? { DOI: doi } : {}),
    ...(item.zenodo_html ? { URL: item.zenodo_html } : {}),
  };
  const basic = [
    creators.map((entry) => normalizeWhitespace(typeof entry === "string" ? entry : entry?.name)).filter(Boolean).join("; "),
    `${year(item.published) || "n.d."}.`, normalizeWhitespace(item.title) || "[Untitled]",
    publisher, doi ? `https://doi.org/${doi}` : item.zenodo_html,
  ].filter(Boolean).join(" ");
  let engine;
  const render = formatter || ((data, template) => {
    if (!loaded.has(template)) {
      plugins.config.get("@csl").templates.add(template,
        fs.readFileSync(path.join(__dirname, "citation-styles", `${template}.csl`), "utf8"));
      loaded.add(template);
    }
    engine ||= new Cite([data]);
    return engine.format("bibliography", { format: "text", template, lang: "en-US" });
  });
  return Object.fromEntries(Object.entries(STYLES).map(([key, template]) => {
    try {
      const text = render(record, template).trim();
      if (!text) throw new Error("Empty citation");
      return [key, { text, basic: false }];
    } catch {
      return [key, { text: basic, basic: true }];
    }
  }));
}

module.exports = { reportCitations };
