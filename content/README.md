# Writing for the site

## Insights (blog posts)

Each post is one Markdown file in `content/insights/`. The file name becomes the web address,
so `why-we-like-batteries.md` appears at `/insights/why-we-like-batteries`.
Use lowercase letters, numbers and hyphens only.

Start a new post by copying `content/insights/_template.md` (files starting with `_` are
ignored) and filling in the top section:

```yaml
---
title: What we look for in fintech
date: 2026-12-01            # publish date, yyyy-mm-dd
type: sector-note           # market-view, sector-note, letter or report
sectors: [fintech]          # any of: energy, semiconductors, fintech, electric-vehicles, robotics, space-exploration
summary: One or two sentences shown on cards and in search results.
draft: false                # true = only visible on your computer (npm run dev)
---
```

Then write the post below it in Markdown:

- `## Heading` for a section heading
- `**bold**`, `*italic*`, `[link text](https://example.com)`
- `> quote` for a pull quote
- `- item` for a bullet list

Save, commit and push to GitHub. Vercel publishes it about a minute later.

Posts tagged with a sector also appear on that area's page.

## Reports

Quarterly, half-yearly and annual reports are posts with `type: report`. They appear in
their own Reports section at the top of the Insights page, shown as covers. Add:

```yaml
type: report
cadence: quarterly          # quarterly, half-yearly, annual or special
period: Q3 2026             # shown large on the cover, e.g. Q3 2026, H1 2026, FY2026
pdf: /files/q3-2026.pdf     # optional: a PDF in public/files/ that readers can download
```

The easiest way is the admin: Insights > New post > Report, which also uploads the PDF.

## Philosophy page

Edit `content/philosophy.md`. Each `## Heading` becomes an entry in the contents list of the Philosophy section on the Mission page.
