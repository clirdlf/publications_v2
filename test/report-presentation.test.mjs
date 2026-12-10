import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { load } = require("cheerio");
const { sanitizeReportDescription, reportLicense } = require("../src/lib/report-presentation.cjs");

describe("sanitizeReportDescription", () => {
  it("preserves the toolkit's authoritative text, ordered list, and live resource links without changing source data", () => {
    const source = readFileSync(new URL("../src/_data/zenodo.json", import.meta.url), "utf8");
    const toolkit = JSON.parse(source).find((record) => record.description?.includes("The toolkit consists of two components:"));
    const original = JSON.stringify(toolkit);
    const output = load(sanitizeReportDescription(toolkit.description), null, false);
    const input = load(toolkit.description, null, false);
    expect(output.root().text()).toBe(input.root().text());
    expect(output("ol > li")).toHaveLength(2);
    expect(output("a").map((_, node) => output(node).attr("href")).get()).toEqual([
      "https://docs.google.com/spreadsheets/d/1pdyZz6t2TFj9sHamWSSPxcf7lFkfyV_Zb7_ygC8AbHc/edit?usp=sharing",
      "https://docs.google.com/forms/d/e/1FAIpQLSd7uUzs_OIk02I7uMU3_-LCvlEzJbXEAGdZKZ9r8kYMIiSXUw/viewform",
    ]);
    expect(JSON.stringify(toolkit)).toBe(original);
    expect(readFileSync(new URL("../src/_data/zenodo.json", import.meta.url), "utf8")).toBe(source);
  });

  it("removes active content entirely and keeps only safe structure and link destinations", () => {
    const output = sanitizeReportDescription(`<h2 id="bad">Heading</h2><div onclick="evil()"><p style="color:red">Before <strong class="x">bold</strong><br>after <a href="https://example.test/?a=1&amp;b=2" target="_blank" onclick="evil()">safe</a></p></div><script>alert(1)</script><style>bad</style><iframe>bad</iframe><svg><text>bad</text></svg><math><mtext>bad</mtext></math><object>bad</object><embed src="bad"><!-- bad -->`);
    const $ = load(output, null, false);
    expect($.root().text()).toBe("HeadingBefore boldafter safe");
    expect($("h3, p, strong, br, a")).toHaveLength(5);
    expect($("div, script, style, iframe, svg, math, object, embed")).toHaveLength(0);
    expect($("a").attr("href")).toBe("https://example.test/?a=1&b=2");
    $("*").each((_, node) => expect(Object.keys(node.attribs)).toEqual(node.name === "a" ? ["href"] : []));
    expect(output).not.toContain("<!--");
  });

  it.each(["javascript:alert(1)", "java&#x09;script:alert(1)", "data:text/html,evil", "vbscript:evil", "//example.test/", "/local", "#fragment", "https://"])("makes unsafe or non-absolute link %s inert", (href) => {
    const $ = load(sanitizeReportDescription(`<p><a href="${href}">Readable text</a></p>`), null, false);
    expect($.root().text()).toBe("Readable text");
    expect($("a[href]")).toHaveLength(0);
  });

  it("repairs malformed HTML and preserves entities as text without creating markup", () => {
    const $ = load(sanitizeReportDescription("<p>A &amp; B &lt;script&gt;<em>emphasis<ul><li>One<li>Two</ul>"), null, false);
    expect($.root().text()).toBe("A & B <script>emphasisOneTwo");
    expect($("script")).toHaveLength(0);
    expect($("ul > li")).toHaveLength(2);
    expect($("em").text()).toContain("emphasis");
  });

  it("returns an empty fragment for missing descriptions", () => {
    expect(sanitizeReportDescription()).toBe("");
    expect(sanitizeReportDescription(null)).toBe("");
  });

  it("keeps source heading text and order below the report title and About section", () => {
    const $ = load(sanitizeReportDescription("<h1>Overview</h1><p>Introduction</p><h2>Methods</h2><h3>Details</h3><h4>Notes</h4>"), null, false);
    expect($("h1, h2")).toHaveLength(0);
    expect($("h3").map((_, node) => $(node).text()).get()).toEqual(["Overview", "Methods", "Details"]);
    expect($("h4").text()).toBe("Notes");
    expect($.root().text()).toBe("OverviewIntroductionMethodsDetailsNotes");
  });
});

describe("reportLicense", () => {
  it.each([
    ["cc-by-4.0", "Creative Commons Attribution 4.0 International", "https://creativecommons.org/licenses/by/4.0/"],
    ["cc-by-3.0", "Creative Commons Attribution 3.0 Unported", "https://creativecommons.org/licenses/by/3.0/"],
    ["cc-by-nc-sa-2.0", "Creative Commons Attribution-NonCommercial-ShareAlike 2.0 Generic", "https://creativecommons.org/licenses/by-nc-sa/2.0/"],
    ["cc-by-nc-sa-4.0", "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International", "https://creativecommons.org/licenses/by-nc-sa/4.0/"],
  ])("identifies %s without substituting a different license", (id, label, url) => {
    expect(reportLicense({ id, title: "", url: "" })).toEqual({ label, url });
    expect(reportLicense(id)).toEqual({ label, url });
  });

  it("preserves an unknown supplied title or ID and a verified HTTP(S) URL without mutating it", () => {
    const license = Object.freeze({ id: "custom-terms", title: "Publisher terms & conditions", url: "https://example.test/terms?a=1&b=2" });
    expect(reportLicense(license)).toEqual({ label: "Publisher terms & conditions", url: license.url });
    expect(reportLicense({ id: "custom-terms" })).toEqual({ label: "custom-terms", url: "" });
    expect(reportLicense({ label: "Custom label", url: "http://example.test/terms" })).toEqual({ label: "Custom label", url: "http://example.test/terms" });
  });

  it.each(["javascript:alert(1)", "//example.test/terms", "/terms", "data:text/html,bad", "https://"])("omits unsafe license URL %s", (url) => {
    expect(reportLicense({ id: "custom", url })).toEqual({ label: "custom", url: "" });
  });

  it("does not invent rights when the license is missing", () => {
    for (const value of [undefined, null, "", {}, { id: "", title: "", url: "" }]) {
      expect(reportLicense(value)).toBeNull();
    }
  });
});
