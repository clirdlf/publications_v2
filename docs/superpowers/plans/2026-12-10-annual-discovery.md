# Annual Report Historical Discovery Plan

**Goal:** Address all ten annual-report findings, leading with faster historical discovery while retaining a cover grid with year/decade navigation.

**Spec:** `.impeccable/critique/2026-12-10T15-17-52Z__src-annual-reports-njk.md`; user selected all ten, historical discovery first, cover grid plus year/decade navigation.

**Approach:** Keep all78 source records and URLs. Group the grid by record-date decade, with native jump links available without JavaScript. This avoids calling repository dates original publication dates. Optional local search finds title/reporting years/creators and retains shareable query state. Derive reporting-period labels only from explicit title years; never subtract from source dates. Keep known publication/repository dates distinct. Related-looking deposits remain separate and visibly identified; no unverified version/equivalence claims. Multi-file entries lead to their record's Files section, never blindly to the first attachment.

- [x] Tested annual archive view model with verified-title periods, decade partitions, ambiguous-record identification and unmodified metadata (delegated focused helper).
- [x] Tested local search/status/clear/navigation/query recovery; keep native decade links usable without JS.
- [x] Compact introductory history disclosure and cover-grid layout; correct heading outline, labels, record/file actions, and empty recovery.
- [x] Build/all tests, all78 record/file/anchor checks, desktop/tablet/phone and filtered/empty/no-JS captures, production-prefix smoke, local preview restoration and source review.

**Files:** annual report template/computed data, dedicated archive helper/client/tests, annual-scoped CSS. No changes to raw Zenodo records or existing report URLs. Preserve earlier work. No commit/deploy/server restart requested. Native keyboard/assistive technology/PDF completion remain unverified unless browser access becomes available.

**Verification:** All106 tests passed across14 files, with new behavior regressions observed red then green. Compiled checks verified all78 records,8 decade targets, correct single-/multi-file actions, existing record Files anchors, distinct accessible names for ambiguous records, and H1→H2→H3→H4 outline. Missing/invalid-date regression retains records in an undated group. Screenshots inspected at1440,760,390,320; real q=1982 search shows2 records and q=37th shows the two-file route. No-results, actual zero-record template branch, and no-JS layout captures checked; native fragment targets verified in compiled HTML (interactive keyboard navigation remains untested). Targeted320 layout scan returned `[]`. Fresh source review found no blocking findings. Production-prefix smoke returned `Smoke OK`, local preview restored, temporary fixtures removed, and `git diff --check` passed.
