import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { annualArchive } = require("../src/lib/annual-report-utils.cjs");
const reports = require("../src/_data/reports.js");
const record = (title, published = "1994-07-01") => ({
  kind: "zenodo", type: "report", zenodo_id: 42, title, published,
});

describe("annualArchive", () => {
  it.each([
    ["1993-1994 Annual Report", "1993–1994"],
    ["26th Annual Report: 1982", "1982"],
    ["Annual Report 2020 — 2021", "2020–2021"],
    ["Annual Report discussing 1982 and 1986", null],
    ["ANNUAL REPORT TO FOUNDATIONS: July 1, 1981 - June 30, 1982", "1981–1982"],
    ["37th Annual Report", null],
    ["Annual Report", null],
  ])("derives only the explicit title period for %s", (title, period) => {
    const [card] = annualArchive([record(title)]).cards;
    expect(card.reportingPeriod).toBe(period);
    expect(card.publicationYear).toBe(1994);
    expect(card.published).toBe("1994-07-01");
  });

  it("preserves the 1993–1994 period even when the repository publication year is 1993", () => {
    const card = annualArchive(reports).cards.find((item) => item.zenodo_id === 7705905);
    expect(card.reportingPeriod).toBe("1993–1994");
    expect(card.publicationYear).toBe(1993);
    expect(card.publishedLabel).toBe("July 1, 1993");
  });

  it("retains every annual source record and canonical path", () => {
    const { cards, decades } = annualArchive(reports);
    expect(cards).toHaveLength(78);
    expect(new Set(cards.map((card) => card.zenodo_id)).size).toBe(78);
    expect(cards[0].zenodo_id).toBe(19355119);
    expect(cards.at(-1).zenodo_id).toBe(7621294);
    expect(cards.find((card) => card.zenodo_id === 7703093).detailPath).toBe("/reports/zenodo-7703093/");
    expect(cards.every((card) => card.type === "report")).toBe(true);
    expect(decades.flatMap((decade) => decade.cards)).toEqual(cards);
  });

  it("distinguishes duplicate-looking records without combining their metadata", () => {
    const { cards } = annualArchive(reports);
    for (const ids of [[7706035, 7706025], [7957537, 7706074]]) {
      for (const id of ids) {
        const card = cards.find((item) => item.zenodo_id === id);
        expect(card.duplicateRecordIds).toEqual(ids);
        expect(card.title).toBe(reports.find((item) => item.zenodo_id === id).title);
      }
    }
    expect(cards.find((item) => item.zenodo_id === 19355119).duplicateRecordIds).toEqual([]);
    expect(cards.find((item) => item.zenodo_id === 7703080).duplicateRecordIds).toEqual([]);
  });

  it("partitions newest-first cards by publication decade without mutating source data", () => {
    const source = [record("Annual Report 1989", "1990-01-01"), {
      ...record("Annual Report 2020", "2021-01-01"), zenodo_id: 43,
    }, { kind: "zenodo", type: "video", title: "Annual Report" }];
    const before = structuredClone(source);
    const { cards, decades } = annualArchive(source);
    expect(decades.map(({ year, id, label }) => ({ year, id, label }))).toEqual([
      { year: 2020, id: "decade-2020", label: "2020s" },
      { year: 1990, id: "decade-1990", label: "1990s" },
    ]);
    expect(decades.flatMap((decade) => decade.cards)).toEqual(cards);
    expect(cards.map((card) => card.zenodo_id)).toEqual([43, 42]);
    expect(source).toEqual(before);
  });

  it("keeps valid source files in source order and exposes only their actual formats", () => {
    const source = reports.find((item) => item.zenodo_id === 7705913);
    const card = annualArchive([source]).cards[0];
    expect(card.files.map((file) => file.key)).toEqual([
      "1993---Annual-Report-Special-Insert.pdf", "1993---37th-Annual-Report.pdf",
    ]);
    expect(card.formats).toEqual(["PDF"]);
    const filtered = annualArchive([{ ...source, files: [null, { url: " " }, { key: "web.html", url: "/read/" }] }]).cards[0];
    expect(filtered.files).toEqual([{ key: "web.html", url: "/read/" }]);
    expect(filtered.formats).toEqual(["HTML"]);
    expect(source.files).toHaveLength(2);
  });

  it("retains missing and invalid publication dates in a final undated group", () => {
    const source = [
      { ...record("Annual Report"), zenodo_id: 1, published: "not-a-date" },
      { ...record("Annual Report", "2024-07-01"), zenodo_id: 2 },
      { ...record("Annual Report"), zenodo_id: 3, published: null },
      { ...record("Annual Report", "1993-07-01"), zenodo_id: 4 },
      { ...record("Annual Report"), zenodo_id: 5, published: undefined },
    ];
    const before = structuredClone(source);
    const { cards, decades } = annualArchive(source);
    expect(cards.map((card) => card.zenodo_id)).toEqual([2, 4, 1, 3, 5]);
    expect(decades.map((group) => group.year)).toEqual([2020, 1990, null]);
    expect(decades.at(-1)).toMatchObject({
      year: null, label: "Date not supplied", id: "date-not-supplied",
    });
    expect(decades.at(-1).cards.map((card) => card.zenodo_id)).toEqual([1, 3, 5]);
    expect(decades.flatMap((group) => group.cards)).toEqual(cards);
    expect(cards.slice(2).map((card) => card.publicationYear)).toEqual([null, null, null]);
    expect(source).toEqual(before);
  });

  it("sorts entries inside a decade by repository publication date while retaining equal-date source order", () => {
    const source = [
      { ...record("Annual Report 2021", "2022-07-01"), zenodo_id: 1 },
      { ...record("Annual Report 2023", "2024-07-01"), zenodo_id: 2 },
      { ...record("Annual Report 2023", "2024-07-01"), zenodo_id: 3 },
    ];
    expect(annualArchive(source).decades[0].cards.map((card) => card.zenodo_id)).toEqual([2, 3, 1]);
    expect(source.map((card) => card.zenodo_id)).toEqual([1, 2, 3]);
  });

  it("labels legacy dates accurately and searches explicit years, title, and creators", () => {
    const legacy = annualArchive([{ ...record("Annual Report 2021-2022", "2023-01-27"), creators: ["Library Council"] }]).cards[0];
    expect(legacy.dateLabel).toBe("Repository date");
    for (const term of ["Annual Report", "Library Council", "2021–2022", "2023"]) {
      expect(legacy.searchText).toContain(term);
    }
    expect(annualArchive([record("Annual Report 1982")]).cards[0].dateLabel).toBe("Published");
    expect(annualArchive(null)).toEqual({ cards: [], decades: [] });
  });
});
