# Academic Profile and Research Website

## 1. Scope

The October 21, 2026 revision implements the approved research inventory and website plan. Retain the Next.js, Chakra UI and Rmd/LaTeX toolchains. Preserve legacy routes, existing publication records and CV typography. Do not publish internal correspondence, review reports, personal data, private manuscript files or unpublished patent details.

## 2. Content

Use `src/data` as the public factual source. Keep journal papers, full conference papers, Findings, short papers, workshops, abstracts, posters and working papers distinguishable. Preserve current J/C labels when adding stable IDs. Acceptance is not publication. Proposed projects are not awarded grants. Student awards and talks are not personal awards or invited talks.

Add the verified SMS Research Methods Paper Prize. Select InteractiveKG and Faithful yet Collusive for the PDF. Retain verified 2026 teaching and research leadership. Remove the standalone Research Systems and Resources block from the PDF and English homepage. Preserve the original Software list, publication entries and Korean site's education links. Working-paper entries require verified titles and authors. Keep unverified details in the private implementation record.

## 3. Pages

Public funding is limited to six representative NRF/FDA records (H-PAIR NRL 2.0 Co-PI added by approval on 2026-11-23) and labeled Selected Research Funding. Confidential engagements and the broader internal project inventory must not be published. New public funding entries require explicit approval. Remove the entire Patents section from both the website and PDF, including its public summary data and generator path. Preserve source evidence privately.

Keep the original single-page CV layout, original navigation and footer. Update the factual content in that layout. HP rejected the added subpages on October 21. Remove Research, Publications, Teaching and About pages and redirect their old addresses to Home. Do not recreate them without a new explicit request. Preserve `/bio/`, `/bio/resume-ko/`, all static legacy projects and the current CV URL. The lab link must say exactly `Lab Homepage` on every viewport.

## 4. Shared Records

Audience boundary: hyunwoopark.com presents the scholarly career to international academic colleagues. Do not add a Korean media showcase. Remove the Bio YouTube block while retaining the existing biographies, press photos and CV downloads. hwpark.net is the planned Korean professor-identity site; its redesign is not part of this implementation.

Existing data formats remain backward compatible. `working-papers.json` has `title` and `items`. Each item has `id`, `title`, `authors`, `year`, `status`, optional `link`, and `cvSelected`. Records may have `cvNote` for supported short annotations. Public records contain no internal evidence paths.

The PDF generator expands shared awards, grants, teaching, services, software and selected working papers into the existing template. Never change a selected source document into a new generic CV design. Preserve existing sections and content except explicitly requested removals.

## 5. Verification and Release

Run the TypeScript compiler, production build, record validator and browser tests at mobile and desktop widths. Verify the original filters, menu, theme switching, exact lab link label, redirects and legacy routes. Verify that updated content remains present. Render the old and new CV when changing its content or generator. Inspect page layout, fonts, headers, labels and the style gate results. Release through the existing publish workflow only when the gates pass. Keep all private evidence and QA logs outside public assets.

Keep CV category labels on the same page as their first entry. Render every year range in the PDF as `YYYY – YYYY` with non-breaking spaces so it never splits across lines; the data keeps `YYYY-YYYY`. `cv/run_pipeline.sh` runs the CI steps locally in order. Use the existing typography and the minimum page-break control needed for this.

The October 21 correction removes Selected Research in Progress from the PDF and the KDMS student award from shared teaching data. Include the eight previously omitted 2026 workshop, poster and VisNote records, preserving C labels and explicit formats. Add the verified ICML coauthored contributions to presentation records without claiming HP personally presented them. The resulting PDF has 12 pages. Conference lists must parse as Pandoc BulletList nodes. Keep individual citation entries and list paragraphs intact. Render every page and assemble a complete contact sheet for visual review before replacing the public PDF.

## 6. Research Lab Website

Reconcile the DIAL author, publication-year, publication-category and project-status differences identified in the approved plan. Use authorized access only. If direct editing is unavailable, retain exact page-specific corrections and an importable draft without claiming the live lab site changed.

## 7. Machine-readable profile

`/llms.txt` (short profile and links) and `/llms-full.txt` (the CV as Markdown, with DOIs where the record has one) are generated at build time from `src/data` by `src/lib/machine-profile.ts`, as is the JSON-LD graph (ProfilePage, Person and one ScholarlyArticle per journal article and selected conference contribution), which only the home page carries. Do not hand-edit these outputs. `postbuild` runs `scripts/check-machine-profile.mjs`, which fails the build when counts, labels or the JSON-LD article count drift from the records. robots.txt allows all crawlers, including AI crawlers. Records carry an optional `doi` field (bare DOI, checked against doi.org when added); the generator prefers it over a DOI found in `link`. No personal mobile number may appear on the site, in the machine profile or in `public/assets/cv_kr.pdf` (the check scans every built and static HTML page and the PDF text, and fails if the PDF yields no digits); the public Korean CV PDF is rendered from the private source with the number removed. The same check recomputes the Korean CV publication counts (CS papers: full, Findings and workshop papers at the listed venues, no extended abstracts, one count per title) and compares them with `/bio/resume-ko/`.

## Changelog

- 2026-12-18: Refresh four published conference records and add four presentations. Keep 30 selected journal entries and 23 conference contributions on 11 pages with spacing scoped to the presentation list. Keep the public Korean one-page PDF and web resume aligned on the SMS award, TC4 role and research summary.

- 2026-10-21: Implement the approved research update with a CV-style Home and separate research pages. Generate shared CV sections and keep teaching labels with their first entry.
- 2026-10-21 correction: Restore the original page composition and navigation. Remove the added subpages and use the exact label `Lab Homepage`. Keep the updated factual content and PDF.
- 2026-11-23: Add H-PAIR NRL 2.0 funding (Co-PI, moved from service), the M.AX Alliance data subcommittee co-chair and the 2015 VAHC workshop paper (C33). One unbreakable year-range style in the PDF, awards in year order, local CV pipeline script.
- 2026-11-23: Add generated `/llms.txt`, `/llms-full.txt` and a JSON-LD graph with every journal article and selected conference paper; post-build consistency check. Korean CV counts from records.
- 2026-11-23: DOIs for all 42 journal articles (26 added from Crossref, each confirmed at doi.org); mobile number removed from the public Korean CV.
- 2026-12-07: Server-render Emotion styles through a registry (`useServerInsertedHTML`, compat cache) so inline body styles no longer move during hydration. This removes the intermittent React #418 in Firefox; webqa no longer allows it.
