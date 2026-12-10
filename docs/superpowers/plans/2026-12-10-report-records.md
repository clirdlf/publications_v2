# Individual Report Reliability and Access Plan

**Goal:** Resolve all ten shared report-record findings, with citation reliability first.

**Spec:** `.impeccable/critique/2026-12-10T14-24-38Z__src-reports-item-njk.md`; user explicitly selected all ten, citation first.

**Architecture:** Generate all four citation styles at build time from canonical local metadata, using the existing pinned Citation.js version and vendored/pinned CSL styles. Emit a useful default reference in static HTML and style outputs in safe JSON. Client JavaScript only switches prepared text and copies it: no remote imports, DOI requests, style fetches, or render races. On formatter failure emit a clearly labeled basic reference. Preserve historical-date warnings. Restore sanitized source descriptions and explicit item rights through focused helpers. Keep report metadata, IDs, filenames and file URLs unchanged.

**Files:** new citation helper/styles/tests; shared report template/computed data; citation client/test; presentation helper/test (delegated independent task); narrow report-specific CSS; build dependencies/lockfile.

- [x] F7/F8/F9: failing tests for prebuilt citation text/fallback and synchronous style/copy behavior; implement build-time formatting and local enhancement.
- [x] F1/F2: tested safe description rendering and publication-specific license helper; integrate into record template.
- [x] F3/F4/F5/F6/F10: compact phone hero, relevance before citation, full creator disclosure, early supplemental-file cue, remove redundant kickers.
- [x] Verify all tests; all281 generated records' references/files/rights; representative desktop/tablet/phone captures; no-JS and formatter-failure fallback; production-prefix smoke, local preview restoration, fresh review.

**Decisions:** Keep every creator in canonical citation data; show first three and an accessible native details list for unusually long visible metadata. Keep primary source file ordering, add a count/format jump to Files when multiple attachments exist. Sanitize source HTML at the presentation boundary; never trust raw feed HTML. Unknown rights remain explicit metadata or unavailable, never defaulted.

**Workspace:** Continue user preview in active working tree; preserve earlier uncommitted changes. No commit/push/deploy. Native keyboard/clipboard and external download completion remain unverified unless browser access becomes available.

**Verification:** All88 tests pass across12 files. Citation and sanitizer regressions observed red before green. Every281 report has4 nonempty formatted styles (1124 total), no actual-data fallbacks, a static default reference, hidden uninitialized controls, all source attachment URLs, matching canonical item license, and exactly one h1.24 live description links restored. Source review found no blockers. Captures inspected for recent/toolkit/22-creator/historical/sparse-annual cases at desktop and phone; toolkit also760 and320. No-JS and forced-basic-reference fixtures rendered correctly and were removed. Targeted320 layout scan retained one reviewed citation-output-boundary advisory; no overflow concern seen. Production-prefix smoke returned `Smoke OK`; local preview restored; `git diff --check` passed. Internal library files excluded from Eleventy page generation; accidental temporary README output removed.
