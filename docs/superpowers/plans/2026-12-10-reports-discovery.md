# Reports Discovery Implementation Plan

**Goal:** Resolve all seven reports-page critique findings, prioritizing discovery and mobile scanning.

**Architecture:** Keep the existing Eleventy catalogue, source metadata, URLs, and client-side filtering. Scope layout changes to the reports surface; derive format labels from actual files and use URL state as the browsing-history authority.

**Tech Stack:** Nunjucks, CSS, browser JavaScript, Vitest.

**Spec:** `.impeccable/critique/2026-12-10T12-51-44Z__src-reports-njk.md`; user approved all seven findings with discovery/mobile first.

## Tasks

- [x] Compact the reports introduction, make annual reports secondary, and keep discovery controls visible on phones (F1).
- [x] Restore mobile title reading width while retaining full titles and covers (F2).
- [x] Correct unavailable category guidance and hide empty/single-page pagination (F3/F4).
- [x] Add regression tests for explicit navigation history, Back/Forward restoration, empty results, and result ranges; implement history and status changes (F5/F7).
- [x] Test and derive unique format labels from files with real URLs; add format information and a record action without inventing downloads (F6).
- [x] Run tests, production-path smoke checks, and batched responsive/filtered/empty/historical-page captures. Review the final diff and preserve unrelated changes.

## Constraints and verification

Preserve CLIR identity, canonical metadata, historical URLs, full titles and available formats. Search typing replaces its current history entry; explicit page/sort/page-size/clear actions push only when the URL changes. Popstate restores controls and results without adding an entry. Pending typing timers must not overwrite restored history. Initial URL normalization replaces rather than pushes.

Use the existing native details panel, open by default at all widths. Keep native keyboard controls and focus handling. Cover/link paths continue to open report records. Native browser interaction is unavailable in this session; use behavioral tests and rendered captures, naming that limitation in the final reply.

## Verification

43 tests passed, including six new reports-browser tests and one file-format case. Production-path smoke checks and diff whitespace checks passed. Captures covered 1440px, 760px, 390px and 320px, empty results, and page 24. The final 320px layout scan returned no findings. A fresh-context source review found no blocking issues. Final visual correction gave Sort twice the width of Per page so its label fits at 320px. Native Back/Forward, keyboard traversal, and assistive-technology announcements remain unverified outside the behavioral harness.
