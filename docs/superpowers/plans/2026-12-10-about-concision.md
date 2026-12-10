# About Page Concision Plan

**Goal:** Address all five About critique findings, leading with editorial concision.

**Spec:** `.impeccable/critique/2026-12-10T14-14-46Z__src-about-njk.md`; user approved all five and prioritized concision.

**Approach:** Name the page directly; keep a short collection introduction, one mission statement, and distinct funding/contact information. Move actions before the license notice. Preserve the exact license qualification/name/link, sponsorship priority, grants/philanthropy, publication-level acknowledgments, existing anchors and email. Let headings replace redundant labels. Use a full-border notice, balanced headings and improved paragraph wrapping. Keep CLIR typography, palette and contact panel.

- [x] Edit copy and structure in `src/about.njk` (F1/F2/F3).
- [x] Refine About-only layout, spacing, notice and wrapping in `src/assets/styles.css` (F1/F4/F5).
- [x] Build; inspect desktop/tablet/390/320 captures; scan target layout; verify anchors, license/contact URLs and production smoke; fresh source review.

This is static copy and presentation work: verify rendered output and existing checks rather than add tests mirroring prose or CSS. Preserve prior uncommitted media work. No commit, deployment, or server restart requested. Native keyboard, mail-client launch and assistive technology remain unverified unless browser access becomes available.

**Verification:** CSS/Eleventy build passed. Full captures inspected at1440x1000,760x900,390x844,320x800. Both hero actions now precede the qualified reuse notice and appear within the narrow-phone first viewport. Narrow layout detector returned `[]`. Compiled checks verified unique mission/funding/contact/reuse IDs, heading references, exact license name/URL/qualification, and publications mailto. Fresh source review found no blocking or important regressions. Production-prefix build returned `Smoke OK`, local preview restored, and `git diff --check` passed.
