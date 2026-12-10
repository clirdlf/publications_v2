# Video Discovery Implementation Plan

**Goal:** Resolve all ten video critique findings, leading with faster discovery and mobile scanning, including linked detail pages.

**Spec:** `.impeccable/critique/2026-12-10T13-51-30Z__src-videos-njk.md`; user selected discovery first and all findings including detail pages.

**Architecture:** Keep Eleventy/Nunjucks, source feed metadata and URLs. Scope CSS to video pages. Separate full search text from concise editorial summaries in a code-first data layer. Render descriptions as escaped text/link tokens rather than trusting feed HTML. Keep shared podcast behavior intact.

**Decisions:** Preserve desktop thumbnail cards; phone headers pair smaller thumbnails with titles. All watch links target the existing detail URL's player fragment. A full-width16:9 player follows the detail heading. Editorial summaries are presentation-only, keyed by stable video ID; future entries fall back to a word-aware source excerpt. Preserve all source text in detail descriptions, inserting paragraph boundaries and linking only valid HTTP(S) URLs.

- [x] Add failing regressions for full video search, word-aware excerpts and safe description formatting/linking.
- [x] Implement presentation data, editorial summaries and safe description tokens (F1/F3/F7/F10).
- [x] Compact collection/phone cards; add explicit publication dates, consistent watch links, video-specific recovery/archive link, remove kicker (F2/F4/F5/F6/F9/F10).
- [x] Enlarge player and render readable detail descriptions (F6/F7/F8).
- [x] Verify all tests, production-prefix smoke, desktop/tablet/phone and empty states, link destinations, scoped shared-media compatibility; fresh source review.

**Validation:** Current15-video snapshot: metadata2 matches, budget1 match. Clear search restores all videos and preserves sorting. Security cases: text markup stays escaped, only HTTP(S) URLs become links, punctuation/parentheses remain intact. No feed data or report content changes. Native keyboard/playback and assistive-technology interaction remain unverified unless browser access becomes available.

**Workspace:** Continue in the user's active working tree so localhost preview includes changes; preserve prior uncommitted podcast changes. No commit/push/deploy requested.

**Progress:** Seven new regressions observed failing before implementation; targeted15 tests then passed and full55-test suite passed. Compiled checks confirmed45 watch fragments resolve, all15 complete source descriptions retain their text, and25 podcast players remain. Fresh source review found no blocking or important issues. Narrow-layout scan returned no findings. Rendered review prompted two refinements: two-column tablet cards and small-phone floating thumbnails that return title width below the image.

**Final verification:** Collection captures checked at1440,760,390,320 pixels; detail captures at1440,390,320; no-results captures at1440 and390. Final320 layout scan returned `[]`. Production-prefix build returned `Smoke OK`, then local preview restored. Temporary empty-state fixture removed; `git diff --check` passed. Native playback, keyboard traversal and assistive-technology interaction remain unverified.
