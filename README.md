# The Enterprise AI Operating System

The management system for enterprise AI, by Sunil Prakash. Live at https://sunilprakash.com/enterprise-ai/

Seven disciplines (Diagnose, Prepare, Govern, Design, Operate, Organize, Sustain), each a hub page owning a question the leadership team has to answer. Every reading page opens with an executive summary: the decision, the cost of skipping it, the metric. Plus the Readiness Diagnostic, proof artifacts (case studies, decision records, checklists), and role-based reading paths.

## Structure

- `content/` markdown pages. Each page carries `discipline:` (one of the seven keys) or `group:` (start | proof | reference), `order:`, `dek:`, and `summary: {decide, cost, metric}`.
- `content/disciplines/<key>.md` hub pages (`layout: hub`, `permalink: <key>`).
- `content/index.md` the cover (`layout: cover`).
- `pictures/<path>.html` tells a page in pictures first. The markdown in `content/` stays the whole text and is folded underneath. See the top of `lib/pictures.js` for how to write one.
- `layouts/` cover, hub, standard, pictured, tool, showcase, book. `partials/` head, nav, strip, footer, summary-box, newsletter-cta, book-strip.
- `css/` site.css (fonts, tokens, layout, blocks, page types), pictures.css, print.css.
- `js/core/` site.js, nav.js, share.js, mail.js, tool.js, folds.js. `js/pages/` homepage, way, framework, capability-stack. `js/tools/` readiness.
- `build.js` generator; `site.config.json` holds the book switch (`{ "book": { "enabled": false } }`).
- `scripts/` check-no-book.sh (content gate), snap.sh (screenshots), make-icons.js, make-outlines.py (letter shapes for the sharing pictures), migrate-frontmatter.js, apply-patches.js.

## Build

```bash
npm ci
npm run build     # node build.js && scripts/check-no-book.sh
npm test          # node --test tests/*.test.js
npm run serve     # dev server with live reload
```

Deploys to GitHub Pages from `main` via `.github/workflows/deploy.yml`.

## Content rules

Plain voice, no em dashes, no unsourced numbers, no employer names. Structure-only rule: nothing from the author's book manuscript appears on the site before publication; the seven discipline names are the only shared structure. `scripts/check-no-book.sh` runs on every build.

## Design

The site is drawn after the Roman aqueduct of Nîmes. Each discipline is a real place between the spring and the city, and `PLACES` in `build.js` holds its description and caption. Every fact in a caption is listed on the sources page.

A page told in pictures shows one idea per drawing and at most 330 words before the full text. A number on show carries its source beside it, and an old story is only told when its text is listed on the sources page.

White ground, ink `#0b2321`, one river green `#1d675f`, pale stone, and a gold accent `#e3b45c` only inside dark panels. Marcellus for titles, Anek Latin for everything else, both served from `fonts/`. On the cover the channel between the pictures fills as you scroll. It is full from the start under reduced motion.

The email address is never written in plain text in a published file. `js/core/mail.js` puts it together when someone presses "Email me".
