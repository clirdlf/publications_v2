# Podcast Discovery Implementation Plan

**Goal:** Fix all six podcast critique findings with compact episode rows.

**Architecture:** Preserve feed data, episode URLs and native players. Separate full searchable descriptions from short display summaries. Keep shared media macros backward compatible for videos through optional parameters.

**Tech Stack:** Eleventy/Nunjucks, CSS, browser JavaScript, Vitest.

**Spec:** `.impeccable/critique/2026-12-10T13-06-22Z__src-podcasts-njk.md`; user approved all six and selected compact rows.

- [x] Reproduce full-description search omissions and missing reset behavior with tests.
- [x] Search full normalized descriptions; add clear-search recovery and focus restoration (F1/F5).
- [x] Show the shared artwork once, use compact episode rows and preserve players/metadata/detail links (F2).
- [x] Compact introduction with native disclosure retaining full copy (F3).
- [x] Clarify the podcast-app destination and remove the redundant collection label (F4/F6).
- [x] Verify full tests, rendered desktop/tablet/phone and empty-state layouts, production smoke checks, shared-video compatibility and final source review.

Verification: all 47 tests passed; production-prefix build returned `Smoke OK`; local preview build restored; `git diff --check` passed. Captures checked at 1440, 760, 390 and 320 pixels, plus the no-results state. Final source review found no blocking issues. Existing episode detail destinations and all 25 native players remain present; shared video macro defaults remain unchanged.

Native browser playback/keyboard interaction is unavailable in this session. Use behavior tests and rendered captures; report the remaining live-interaction limitation without claiming stream availability.
