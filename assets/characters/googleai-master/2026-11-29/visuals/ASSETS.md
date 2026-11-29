# Site asset pack — delivered

Three sites, one visual language: bright, warm, polished, smooth. Same mascot
cast, different volume: playful for UMKM, restrained and premium for enterprise,
calm and professional for the CV.

Palette (taken from the live build):

| Site | Ground | Ink | Accent | Secondary |
|---|---|---|---|---|
| UMKM (`/bisnis/`) | `#FFFDF9` | `#0F172A` | `#22C55E` | `#FEF08A`, `#FFEDD5`, `#E0F2FE` |
| Enterprise (`/bisnis/enterprise/`) | `#17382B` → `#31584A` | `#F6F8F2` | `#116B48` | `#F5D38B`, `#AD7225`, `#F9EDCF` |
| CV (`/`) | `#FFFDF9` | `#0F172A` | `#17382B` | `#F5D38B` |

Rules for every asset: no baked-in text, no UI screenshots, no fake metrics, no
customer logos, no invented product claims. Mascots stay on-model: Uul = chubby
clay boy in a navy hoodie; Chat-Bot = white rounded robot, mint accents, visor
face; Workflow-Gear = smiling gold gear.

## Images (generated 2026-11-29)

| File | Site | Model | Size | Web | Use |
|---|---|---|---|---|---|
| `uul-hero.png` / `.webp` | UMKM | `gemini-3.1-flash-image` | 1408×768, 564K / 28K | | Hero side image, scroll-in from right |
| `chatbot-hero.png` / `.webp` | UMKM | `gemini-3.1-flash-image` | 1408×768, 452K / 20K | | Chat section companion |
| `umkm-hero.png` / `.webp` | UMKM | `gemini-3.1-flash-image` (ref: `uul-hero.png`) | 1408×768, 608K / 48K | | "Cara kerja" scene band |
| `enterprise-hero.png` / `.webp` | Enterprise | `gemini-3-pro-image` | 1408×768, 628K / 68K | | Hero background, parallax 0.9× |
| `gear-enterprise.png` / `.webp` | Enterprise | `gemini-3-pro-image` | 1408×768, 624K / 52K | | Workflow section, scroll-linked rotate |
| `cv-hero.png` / `.webp` | CV | `gemini-3.1-flash-image` | 1408×768, 600K / 68K | | Hero illustration above the fold |

Integration notes:

- PNG is the master, `.webp` (q84) is what the pages should ship — 20–68 KB each.
- The five cream-background images are **not** alpha-cutouts; they sit on
  `#FFFDF9`. Put them on that ground, or blend with
  `mix-blend-mode: multiply` on light sections. `gear-enterprise` is shot on
  `#17382B`, so it drops into the dark sections as-is.
- 1408×768 is a 1.83:1 frame even for the mascots; crop in CSS
  (`object-fit: cover`, `object-position`) for square slots.
- No image contains baked text — alt text is in the prompts, not the pixels.

## Ready now (no credentials needed)

Palette-matched SVG backdrops, 1440×900, 1–1.5 KB each, valid, no text:
`bg-umkm.svg`, `bg-enterprise.svg`, `bg-cv.svg`. Drop-in as a section or hero
background (`background-image: url(...)`, `background-size: cover`). Shapes are
in plain `<g>` groups so a scroll animation can target them.

## Motion intent (for the website worker)

- Mascots: entry `translateY(24px) → 0` + `scale(.96) → 1`, 180 ms ease-out,
  once per viewport entry. Idle bob ±6 px over 4 s.
- Workflow-Gear: rotate 0→12° tied to scroll progress, not time.
- Enterprise hero: fixed-attachment parallax, opacity 0.9, blend `screen` on dark.
- Respect `prefers-reduced-motion`: drop parallax and rotate, keep opacity fade.

## Regenerate

`./bin/gen-assets` (all) or `./bin/gen-assets umkm|enterprise|cv`, `--plan` to
dry-run. Reads `GEMINI_API_KEY` from the environment; it is never written to
disk or printed by these scripts. Prompts are in `bin/gen-assets` — keep this
table in sync when you change them.

## Provenance and cost

- Generated, not stock; no source photography. The brand owns the output.
- Text-to-image with Google Gemini (`generativelanguage.googleapis.com`,
  Interactions API). Two `gemini-3-pro-image` renders, four
  `gemini-3.1-flash-image` renders, one of which used `uul-hero.png` as a
  character reference (1,254 input tokens: 134 text + 1,120 image).
- The API returns token usage but not currency. Billing is per image on the
  owner's AI Studio key; check the AI Studio usage page for the exact rupiah.
  My side: 7 generations total (6 assets + 1 rejected draft), nothing else.

---

# Round 2 — identity mark and animation frames (2026-11-29)

Replaces the text brand `⚡ Syamsul Huda (Uul)` in the nav, and turns the static
warung hero into light, loopable motion. Same clay direction, same characters,
no baked-in text anywhere.

## Identity mark

`identity/` — a rounded navy badge with Uul's face and one mint sparkle.

| File | Size | Alpha | Use |
|---|---|---|---|
| `mark-uul-32-alpha.png` | 32×32, 4 KB | yes | favicon, tiny UI |
| `mark-uul-64-alpha.png` | 64×64, 12 KB | yes | nav at 32–34 px, 2× screens |
| `mark-uul-128-alpha.png` | 128×128, 28 KB | yes | nav on retina, cards |
| `mark-uul-256-alpha.png` | 256×256, 96 KB | yes | hero, about, OG image source |
| `mark-uul-512-alpha.png` | 499×499, 304 KB | yes | master cutout |
| `mark-uul-square.png` | 534×534, 312 KB | no | master on cream |
| `mark-uul.png` | 1408×768, 320 KB | no | untouched model output |

Usage: icon in the nav **plus** real HTML text next to it — the wordmark should
stay text so it scales, reads out, and stays indexable. Suggested sizes: 34 px
in the nav bar, 20 px in the mobile compact bar, `image-rendering: auto`.
Favicon: point at `mark-uul-32-alpha.png` (or generate `.ico` from it).

It is a raster mark, not vector: crisp from 256 px down. If the brand later needs
a true SVG, that is a designer trace, not a model output.

## Animation frames

`frames/` — 2×2 sprite sheets sliced into registered frames, matted to alpha,
plus a ready animated WebP.

| Set | Frames | Frame size | Frame time | Loop file | Loop size |
|---|---|---|---|---|---|
| `uul-wave` | 4 | 276×320 | 260 ms | `uul-wave-loop.webp` | 48 KB |
| `robot-hover` | 4 | 241×330 | 220 ms | `robot-hover-loop.webp` | 52 KB |
| `warung` | 4 | 704×384 | 300 ms | `warung-loop.webp` | 76 KB |

Every set also ships `*-loop-cream.webp` (flattened on `#FFFDF9`) as the
no-transparency fallback, and the individual frames as PNG (133 KB each, master)
and WebP (12–20 KB each) for scroll- or JS-driven animation.

Frames are cropped with a **shared** bounding box per set, so the hover offset
and the wave arc survive; never re-center a frame individually or the motion
flattens.

Motion: loop the WebP at its native rate for ambient idle; for scroll-driven
work, step `uul-wave-1..4` / `robot-hover-1..4` on intersection progress. Honour
`prefers-reduced-motion` by showing frame 1 only.

Masters kept for re-matte: `frames/*-sheet-magenta.png` (the same poses on a
magenta backdrop used to cut clean alpha). `bin/make-frames` regenerates any set:
`--key magenta --grid 4x2 --pick 1,2,3,4` for the Uul sheet, `--key magenta` for
the robot, `--key none` for the warung scene.

## Provenance and cost, round 2

- 6 generations, all `gemini-3.1-flash-image`: three cream sheets (robot, Uul,
  warung), one identity mark, two magenta sheets for matte.
- No currency figure is exposed by the API; the count is exact, the rupiah is on
  the owner's AI Studio usage page.
- Known imperfections, stated rather than hidden: the robot carries a faint pink
  cast from the magenta bounce in its matte pass (invisible on cream); the mark
  is raster; the warung loop moves only the awning and steam, by design, so the
  composition never drifts.
