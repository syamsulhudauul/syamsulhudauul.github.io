# Archive: retired UMKM page items (2026-12)

Owner decision 4 of `plans/umkm/SITE_PLAN.md`: Wann, the flow-chip simulator, the demo-video
placeholder and the hidden WhatsApp-demo button leave the live `/bisnis/` page. They are
**moved here, not deleted**. This folder is outside `static/` and `templates/`, so the builder
never reads it, `dist/` never contains it, and no page links to it.

Source of everything below is the page as it was on commit `2bcaf94`
(`static/bisnis/index.html`, `static/bisnis/umkm-design.css`).

| Folder | What it holds | Original place on 2bcaf94 |
|---|---|---|
| `wann/` | `markup.html` (hero actor, hero hitbox, `.robot-art` portrait, bullet `s1r4`), `style.css`, `script.js` (blink-loop swap and the `react-wann` class), `copy.yaml` (`wannAlt`, `wannBtn`, `reactWann`, `s1r4`, plus the old `heroAlt` that named Wann), `assets/` (`hero-wann.webp`, `wann-blink-loop.webp`, `wann-blink-still.webp`) | `index.html:302`, `:306`, `:339-347`, `:353`; CSS in `umkm-design.css:64,71-75,198,209-215,255,258`; JS in the inline script (`data-loop` handling, `respond()`) |
| `flow-chip-simulator/` | `markup.html` (`#workflow-feed`: chips and activity feed), `style.css` (`.chip-*`, `.activity-feed*`, `.demo-label`, the two-column layout), `script.js` (`renderFeed()` and chip handlers), `copy.yaml` (`flows`, `tryFlow`, `feedLabel`, `feedStart`, `feedCheck`, `feedEnd`) | `index.html:369-386`; inline script lines 626-642 |
| `demo-video-placeholder/` | `markup.html` (`.storyboard-guide`, `.storyboard`, `.film-placeholder`), `style.css`, `copy.yaml` (`storyLabel`, `storyboardGuide`, `videoLabel`, `videoPending`, `filmTitle`, `frame1-3`) | `index.html:323-337` |
| `wa-demo-button/` | `markup.html` (`.demo-disabled` button and the hidden `#wa-demo-status`), `style.css`, `copy.yaml` (`waDemo`, `waPending`) | `index.html:355-357` |
| `legacy/` | `index.html` and `umkm-design.css` exactly as on 2bcaf94 | whole page |

Files named `style.css` start each rule with a comment naming the file it came from. Each
`copy.yaml` has the same shape as `content/bisnis/copy.yaml`, so a key can be pasted back under
`id:` and `en:`.

Assets were moved only after a grep showed nothing else in the repo (CV, Enterprise, templates,
builder) referenced them. `assets/characters/` still documents Wann; that is a separate archive.

## Restore

- **Whole old page:** copy `legacy/index.html` to `static/bisnis/index.html` and remove
  `content/bisnis/`, `templates/bisnis/` and the `renderBisnis()` call in `cmd/build/main.go`
  (or set the template aside), then restore the three images into `static/art/`
  (`hero-wann.webp` to `static/art/hero/wann.webp`, the two `wann-blink-*.webp` to `static/art/`).
  `legacy/umkm-design.css` replaces `static/bisnis/umkm-design.css`.
- **One item:** paste its `markup.html` into the matching template under `templates/bisnis/`,
  append `style.css` to `static/bisnis/css/base.css` (or the `umkm-design.css` rule it came from),
  re-add `script.js` to `static/bisnis/js/core.js` where the comment says, paste `copy.yaml` under
  `id:` and `en:` in `content/bisnis/copy.yaml`, and (Wann) move the images back as above.
