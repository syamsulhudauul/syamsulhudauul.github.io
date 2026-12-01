# Archive: retired CV home page items (2026-12)

Build step 2 of `plans/cv/SITE_PLAN.md`: the old hero art, the signal-map SVG, `animations.js` and the
freelance-only services and process sections leave the page. They are **moved here, not deleted**.
This folder is outside `static/` and `templates/`, so the builder never reads it, `dist/` never
contains it and no page links to it. Source is the home page as it was on commit `8c3dc79`.

| Folder | What it holds | Original place on 8c3dc79 |
|---|---|---|
| `hero-art/` | `cv-hero.webp` (the 69 KB hero image) | `static/art/cv-hero.webp`, used by `templates/index.html` |
| `signal-svg/` | `markup.html` (hero image plus the `#signalVisual` figure with its inline `#signalArt` SVG), `style.css` (every `.signal-*` and `.portfolio-hero-*` rule, each block commented with its old line range) | `templates/index.html` hero; `static/style.css:94-182` and the responsive and `.portfolio-home` rules |
| `animations/` | `animations.js`: cursor spotlight, signal map toggle, scroll reveal (animated text opacity, against the skim rule), and the case-page "Run example" pipeline walkthrough | `static/animations.js`, loaded by `templates/base.html` |
| `services/` | `markup.html`, `style.css` (services, process and deliverable rules), `copy.yaml` (retired strings) | `templates/index.html` `#services`; `static/style.css:310-339` |
| `process/` | `markup.html` (`#process`, the four-step freelance process) | `templates/index.html` `#process` |
| `legacy/` | `index.html` and `style.css` exactly as on 8c3dc79 | whole home page |

The data stays where it was: `services:` and `process:` are still in `content/site.yaml`, only nothing renders them.

## Side effect to know about

`animations.js` also ran the "Run example" button on the conversational-commerce case page
(`initPipelineSimulator`). Without it the button stays `hidden` and the five pipeline steps show as a static list.
Case pages are restyled in build step 7; restore the walkthrough there if the owner wants it.

## Restore

- **Whole old home page:** copy `legacy/index.html` to `templates/index.html`, `legacy/style.css` to `static/style.css`,
  `hero-art/cv-hero.webp` to `static/art/`, `animations/animations.js` to `static/`, restore the script tag in
  `templates/base.html`, and point `cmd/build/main.go` back at `render(tmpl, "index.html", ...)`.
- **One item:** paste its `markup.html` into a `templates/cv/` partial, its `style.css` into the CV stylesheet and
  its `copy.yaml` keys under `en:` in `content/cv/copy.yaml`.
- The Three.js commits `ce10f00` and `d35b5a5` were never part of this branch and are not touched.
