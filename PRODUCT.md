# CLIR Publications

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Library, archives, and research professionals in the galleries, libraries, archives, and museums (GLAM) sector. Their primary job is to discover and download CLIR's open access reports.

## Product Purpose

Make CLIR reports easy to discover and download, while maintaining access to historical publications. A successful visit helps a professional find a relevant report and obtain it.

## Operating Context

The existing site brings together reports, annual reports, podcasts, and videos. Readers can search the collection, browse and sort reports, and open individual publication records and available files.

The site is built with Eleventy and Nunjucks, Tailwind CSS via PostCSS, and lightweight client-side JavaScript. Content and the search index are generated at build time; the site has no runtime backend. See README.md and OPERATIONS.md for development and publishing workflows.

## Capabilities and Constraints

- Preserve Zenodo metadata and its role as the canonical metadata source for Zenodo-backed reports in the CLIR community.
- Preserve historical reports and URLs, including legacy content and redirects. Historical material may exist outside Zenodo and may lack a PDF; retain available reading and download formats without inventing missing files.
- Preserve open access requirements. Existing site copy states that publications are available under CC BY-SA 4.0 unless otherwise noted; retain publication-specific exceptions and attribution.
- Preserve the static publishing model and existing content workflows unless a later request explicitly changes them.
- No specific accessibility conformance target has been confirmed. Existing implementation includes keyboard skip navigation, focus treatments, live search status, and reduced-motion handling; retain these affordances during future work.

## Brand Commitments

Preserve the CLIR name and branding. Existing CLIR logo assets are in src/assets/logos/ and src/assets/images/. Future work must respect the established identity.

## Evidence on Hand

- Report metadata snapshot: src/_data/zenodo.json; normalized report data: src/_data/reports.js.
- Historical content and migration guidance: content/legacy-reports/ and docs/legacy-reports.md.
- Historical URL mappings: src/_data/redirects.json.
- Media data snapshots: src/_data/podcast.json and src/_data/youtube.json.
- Existing mission, funding, contact, and licensing copy: src/about.njk.

These are existing project sources, not permission to invent publication details, endorsements, or impact claims.

## Product Principles

1. Prioritize discovery and downloads for GLAM professionals.
2. Keep publication metadata faithful to its authoritative source.
3. Maintain continuity of access to historical reports and URLs.
4. Preserve open access and publication-specific rights information.
5. Keep CLIR's identity consistent across the collection.
