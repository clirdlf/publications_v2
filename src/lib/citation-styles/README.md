# Vendored citation styles

These unmodified CSL files come from [Citation Style Language styles](https://github.com/citation-style-language/styles), pinned to the commit in [SOURCE.json](SOURCE.json). Their embedded metadata retains the original authors, source links, and Creative Commons Attribution-ShareAlike 3.0 license notices.

- `chicago-author-date.csl`: Chicago Manual of Style, author-date.
- `modern-language-association.csl`: MLA Handbook.
- `harvard-cite-them-right.csl`: Cite Them Right, Harvard.

Vancouver is bundled with `@citation-js/plugin-csl`. Citations are generated from local report metadata during the Eleventy build; neither builds nor readers fetch CSL styles or DOI metadata. To update a style, replace its file from a specific upstream commit, retain attribution, update SOURCE.json, and run the citation regressions and a full build.
