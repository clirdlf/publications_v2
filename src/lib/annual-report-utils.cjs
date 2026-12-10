const { getReports, isAnnualReport, isLegacyDeposit, reportCards } = require("./report-utils.cjs");
const { normalizeWhitespace, prettyDate, year } = require("./template-utils.cjs");

// Only explicit four-digit title years are evidence of a reporting period.
// In particular, ordinal reports and deposit dates do not supply missing years.
function titlePeriod(title) {
  const years = String(title || "").match(/\b(?:18|19|20)\d{2}\b/g) || [];
  const unique = [...new Set(years)];
  if (unique.length === 1) return unique[0];
  if (unique.length !== 2) return null;
  const text = String(title);
  const first = text.indexOf(unique[0]);
  const last = text.indexOf(unique[1], first + 4);
  const between = text.slice(first + 4, last);
  return /[-–—]|\bto\b/i.test(between) ? unique.join("–") : null;
}

function periodGroup(card) {
  if (!card.reportingPeriod) return null;
  // Word order and punctuation differ between otherwise matching series titles.
  // This identifies an ambiguous group, never a version or file-equivalence claim.
  const series = String(card.title || "").toLowerCase()
    .replace(/\b(?:18|19|20)\d{2}\b/g, "")
    .match(/[a-z0-9]+/g)?.sort().join(" ") || "";
  return `${card.reportingPeriod}|${series}`;
}

function annualArchive(records) {
  const cards = reportCards(getReports(records).filter(isAnnualReport)).map((card) => {
    const reportingPeriod = titlePeriod(card.title);
    const publicationYear = Number(year(card.published)) || null;
    return {
      ...card,
      files: (Array.isArray(card.files) ? card.files : [])
        .filter((file) => typeof file?.url === "string" && file.url.trim()),
      reportingPeriod,
      publicationYear,
      publishedLabel: prettyDate(card.published),
      dateLabel: isLegacyDeposit(card) ? "Repository date" : "Published",
      decade: publicationYear === null ? null : Math.floor(publicationYear / 10) * 10,
      searchText: normalizeWhitespace(`${card.title || ""} ${card.authors} ${reportingPeriod || ""} ${publicationYear || ""}`),
      duplicateRecordIds: [],
    };
  }).sort((a, b) => Number(b.publicationYear !== null) - Number(a.publicationYear !== null));

  const groups = new Map();
  for (const card of cards) {
    const key = periodGroup(card);
    if (key) groups.set(key, [...(groups.get(key) || []), card]);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    for (const card of group) card.duplicateRecordIds = group.map((item) => item.zenodo_id);
  }

  const decades = [...new Set(cards.map((card) => card.decade).filter((value) => value !== null))]
    .sort((a, b) => b - a)
    .map((decade) => ({
      year: decade,
      label: `${decade}s`,
      id: `decade-${decade}`,
      cards: cards.filter((card) => card.decade === decade),
    }));
  const undated = cards.filter((card) => card.decade === null);
  if (undated.length) {
    decades.push({ year: null, label: "Date not supplied", id: "date-not-supplied", cards: undated });
  }
  return { cards, decades };
}

module.exports = { annualArchive };
