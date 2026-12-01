# CV site plan: "Set up my desk"

Site: https://syamsulhudauul.github.io/ (source today: `templates/index.html`, `templates/base.html`, `templates/case.html`, `static/style.css`, `static/animations.js`, `content/site.yaml`, `content/work/*.md`, `cmd/build/main.go`).
Plan only. No site file is changed by this document. Written 2026-12-01 from `origin/main` at `8c3dc79`.
Plan only. No site file is changed by this document. Written 2026-12-01 from `origin/main` at `8c3dc79`.
**Revision 2 (2026-12-01, owner answers applied):** Option A approved (gate kept); hiring mode is **full-time roles and contract work**, copy rewritten for recruiters and hiring managers; a **CV draft** now exists (13.5); experience is an empty list that fills the shelf once supplied; Three.js dropped, English only, p95 reworded as a target, "10M+ users" hidden until cleared, WhatsApp and chat demo hidden, Zaff behind the desk on Uul's left. What is still unanswered is marked `[OWNER TO CONFIRM]` and listed in section 16.
Companion documents: `plans/umkm/SITE_PLAN.md` (format, budgets, QA lessons, builder pattern) and `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md` (states, canvases, transitions; "MAP" below).

---

## 0. Decisions and assumptions (read first)

### 0.1 Binding owner rules (from the brief)
1. Separate site, own identity for recruiters (clean, confident, a developer's desk). **No link to `/bisnis/` or `/bisnis/enterprise/`** anywhere, including the footer, the sitemap block or a "see also".
2. **No fake proof.** Real metrics stay exactly as written in `content/work/*.md` and `content/site.yaml`. Anything not real is `[INSERT ...]` or `[OWNER TO CONFIRM ...]` and the build fails if one reaches `dist/` (guard already exists in `scripts/preflight.sh`).
3. Zaff is on the CV as a **quiet companion**, never upstaging Uul (MAP 3.5).
4. Keep reduced motion, offscreen pause, keyboard support, light mobile weight.

### 0.1b Owner answers applied in revision 2 (binding)
| # | Decision | Where it lands |
|---|---|---|
| 1 | **Option A "Isometric Dev Desk" approved**, static-composite gate kept | 7, 13.4 step 4 |
| 2 | **Hiring mode: full-time roles and contract work.** Hero and copy for recruiters and hiring managers, short "contract work is welcome" line, freelance-only phrasing dropped | 2, 12 |
| 3 | **CV PDF drafted** from repo facts only; stays out of `dist/` and fails preflight until approved | 13.5, 14.4 |
| 4 | **Experience** arrives from the owner; the shelf's experience half is driven by an empty list that shows once filled | 5 (S4), 12.3, 13.2 |
| 5 | **Defaults confirmed:** Three.js dropped (the two unpushed local commits are neither pushed nor restored), English only for v1, p95 worded as a target, "10M+ users" hidden until NDA clearance, WhatsApp and chat demo hidden, Zaff behind the desk on Uul's left | 0.2, 8, 9.2, 12 |

### 0.2 Findings about the current site (these change the brief)
- **The live site has no Three.js stage and no language toggle.** `origin/main` ships a static hero image (`static/art/cv-hero.webp`, 69 KB), an inline SVG "signal" figure (`#signalArt`) and 4.4 KB of JS (`static/animations.js`). A grep of `templates/` and `static/` for `three|webgl` finds nothing on the home page. The Three.js stage ("replace SVG mascots with Three.js 3D stage", "Hook 1 copywriting and ID/EN toggle") exists only in two **unpushed** commits on the local `main` branch (`ce10f00`, `d35b5a5`). This plan branches from `origin/main`, so those commits are not in it. See 9.2 for the decision on them.
- **No "Download CV" existed.** There was no CV file, no button, and `contact.whatsapp` is empty (the WhatsApp button stays hidden by the builder, owner-confirmed). The only CTAs live today are "Get in touch" (`#contact`), "View selected work", "Email me", GitHub and LinkedIn in the footer, and "Hire me" in the nav. This plan adds Download CV, and a **draft CV now exists for owner review** (13.5); it does not publish until the owner approves it.
- **The page was written for freelance clients, not recruiters.** Hero badge "Taking on 1–2 freelance projects", services with "fixed scope, fixed price", process "Scope call... Free", CTA "Scope calls are free". **Owner answer: the hiring mode is both full-time roles and contract work.** The hero status line and every draft below are rewritten for recruiters and hiring managers with one short line that contract work is welcome; the freelance-only phrasing ("fixed scope, fixed price", "Scope calls are free", the four-step process) is dropped from the page and archived.
- **There is no experience data in the repo** (no employers, titles, dates). **Owner will send it.** Until then `experience:` in `content/cv/copy.yaml` is an empty list: the shelf's experience half and the roles list in beat 2 render only when the list has entries, and the CV draft carries marked `[OWNER TO CONFIRM]` slots.
- Real, usable facts (all verbatim from the repo): role "Applied AI Engineer"; tagline "I ship AI systems that survive production traffic."; "8+ yrs backend & applied AI"; the "p95 < 1s" line, **now worded as a target** ("target p95 under 1 s"); stack list (13 items); five case studies; case-study metrics on `conversational-commerce-agent`: **NDCG@10 0.808** (golden-set retrieval relevance), **28–59 ms p50** (hybrid search engine latency), **~73%** (token cut via history summarization). The other four case studies have `metrics: []`, so they show none and nothing is invented for them. **"10M+ users served by systems I build on" is hidden until the owner confirms it is cleared under the NDA** (it is live on the site today; hiding it is part of build step 1). For the same reason the phrase "products serving millions of users" is left out of the hero lede and the CV summary until cleared.

### 0.3 Assumptions made without the owner (can be overturned)
1. **English only for v1 (owner-confirmed).** The current site, the case studies, the tagline and the audience (hiring managers and recruiters reading a remote, GMT+7 profile) are English. The copy file keeps an empty `id:` map so an Indonesian toggle can be added later without a restructure, but it is not planned.
2. **The desk is a new section system, not a skin over the old one.** The old hero art (`cv-hero.webp`), the SVG signal figure and the freelance-process block leave the page. They are moved to `archive/cv-2026-12/`, not deleted (same practice as UMKM).
3. **No 3D, no WebGL.** SVG/CSS/WAAPI plus pose sprites (section 9).
4. **No GSAP in v1.** Native `position: sticky`, IntersectionObserver and the Web Animations API cover every beat (as on `/bisnis/`). GSAP + ScrollTrigger only if a build session proves WAAPI cannot do a specific effect (then lazy, about 40 KB gz, verify at build).
5. **Case-study pages (`/work/<slug>/`) stay and are restyled** to share the CV tokens and nav. They carry no mascots, no desk (a recruiter reading a case study wants text).
6. **Hero text is plain HTML, pre-rendered, and never waits on JS or art.** This is the quick-read guarantee (section 4).
7. **Uul addresses the reader with plain first person ("I", "my desk"), speaking as Syamsul's desk buddy** (same convention as `/bisnis/` where Uul says "Saya Uul"). The owner is "Syamsul" in third person only in alt text and ARIA.

---

## 1. What exists today (keep / replace)

| Item | Where | Verdict |
|---|---|---|
| Role, tagline, intro, availability, base URL | `content/site.yaml` | **Keep** values; move the page-facing strings into `content/cv/copy.yaml` where the desk needs them; `site.yaml` keeps Name/Role/BaseURL/Contact/Proof/Stack so the sitemap and case pages are untouched. |
| Proof strip (3 items) | `site.yaml:proof` | **Rework.** Hide "10M+ users" (`hidden: true` until the owner confirms NDA clearance). Reword the p95 item as a target: value `Target p95 < 1 s`, label `for typical LLM endpoints`. Keep "8+ yrs". The third slot is the real case-study metric `NDCG@10 0.808` (golden-set retrieval relevance), so the strip still shows three real items. |
| Five case studies and their frontmatter | `content/work/*.md`, `templates/case.html` | **Keep, unchanged.** Metrics shown only where the file has them. Order by `order`. |
| Stack list | `site.yaml:stack` | **Keep**, regroup into three shelf boards (12.5). |
| Services (3), Process (4) | `site.yaml`, `templates/index.html` | **Replace on the page** with a short "roles I fit" line in the quick card. Data stays in `site.yaml` (nothing deleted); the freelance-only blocks (process, "fixed scope, fixed price", "Scope calls are free") are archived with the old sections and not shown. |
| Hero image + signal SVG | `static/art/cv-hero.webp`, `#signalArt`, `static/animations.js` | **Replace** by the desk. Move to `archive/cv-2026-12/`. |
| Topbar nav (Work, Services, Hire me) | `templates/base.html` | **Replace**: Work, Stack, Contact, plus a persistent Download CV button. |
| Builder: home from `templates/index.html`, cases from `case.html`, sitemap, `copyTree` | `cmd/build/main.go` | **Keep**, add `renderCV()` beside it (section 13). |
| Preflight checks (secrets, placeholders, `[INSERT`/`[OWNER TO CONFIRM` markers, local paths, contact CTA) | `scripts/preflight.sh` | **Keep**; extend (14.4). |
| Unpushed Three.js stage + ID/EN toggle | local `main` only | **Do not build on them** (9.2). |
| Mascot art for Uul and Zaff | `static/art/umkm/*.webp`, `assets/characters/googleai-master/2026-12-01-*` | **Copy** the files the CV uses into `static/cv/art/` (no cross-reference between sites, MAP 4 rule). |

---

## 2. Positioning and the above-the-fold hook

**Position:** Syamsul Huda is an Applied AI Engineer who builds the retrieval pipelines, LLM agents and Go services underneath AI features for products with millions of users, and can show measured results.

**Value proposition (one line):** AI features that hold up under real traffic, with the numbers to prove it.

**Hook (hero, in the first screen without scrolling, on a 375 px phone too):**
- Eyebrow: `Syamsul Huda · Applied AI Engineer`
- H1: `I ship AI systems that survive production traffic.` (the owner's own line: concrete, no buzzword)
- Lede: `Backend and applied-AI engineer. RAG pipelines, LLM agents and the Go services under them, for real traffic, not demos.`
- Proof strip: `8+ yrs` backend and applied AI · `Target p95 < 1 s` for typical LLM endpoints · `NDCG@10 0.808` golden-set retrieval relevance (a real case-study number). `10M+ users` returns here only after the owner confirms NDA clearance.
- Primary CTA: `Download CV (PDF)`. Secondary: `Email Syamsul`. Tertiary text link: `Skip to the 30-second read`.
- Status line: `Open to full-time roles · contract work welcome · remote · GMT+7` (owner-confirmed hiring mode; the "remote" and "GMT+7" parts come from today's `availability_note`).
- Contract line under the buttons, small: `Contract work is welcome too.` (no price, no "fixed scope", no "free" claim).

The desk sits beside (desktop) or under (mobile) this text. It adds identity; it never carries information the text does not also carry (AS-3, AS-11).

---

## 3. Audience and the one conversion goal

- **Audience A: recruiters and talent screeners.** Scan 6–10 seconds on a laptop or phone. Want name, role, years, strongest proof, location/time zone, and a CV file to forward.
- **Audience B: hiring managers and engineers.** Read longer, in this order: the best case study with its numbers, the stack, then a way to talk. They click through to `/work/<slug>/`.
- **Shared device:** corporate laptop (often slow, locked-down browser) or a phone from a LinkedIn link.
- **One conversion goal: Download CV.** Second action, same weight on the contact beat: Email. LinkedIn, GitHub and WhatsApp (only if set) are supporting links. Nothing else competes (no newsletter, no form).
- **Language:** English (0.3.1).

---

## 4. The quick-read path (the guarantee)

A recruiter must be able to leave this page with name, role, proof and a CV in under 10 seconds without touching the desk.

1. **Static first screen.** Name, role, H1, lede, proof strip, Download CV and Email are real HTML in the first paint. No opacity-0 entrance on any text, no JS needed to show them, no art load in front of them (LCP element is the H1).
2. **Sticky top bar** (56 px): `Syamsul Huda` · Work · Stack · Contact · **Download CV** (button) · LinkedIn icon-link. The Download CV button is on screen at every scroll position. On phones the bar shows the name and the Download CV button; the other links collapse into a scroll row under it.
3. **"Skip the desk" link** (first focusable element, visible on focus and also shown as the tertiary hero link): jumps to `#quick`.
4. **`#quick`, the 30-second card**, placed directly under the hero, before any scroll-driven desk beat. One screen on desktop, two short scrolls on a phone: role line and years, the three proof numbers again as one row, the three best case studies as one-liners with their real metrics and links, the stack as chips, and the contact row. It is plain HTML, no motion except a hover lift.
5. **The desk beats are the long read**, never the only place a fact lives. Everything shown by the monitor, shelf and phone is also real text in the beat column beside it (and in the DOM when the stage is collapsed on mobile).
6. **No scroll-jacking.** The stage uses native `position: sticky`; the wheel is never intercepted; the desk is a layer that reacts to scroll, it does not own it. Total desk section height is 3 viewport heights on desktop (one per beat) and no sticky on mobile.
7. **Motion budget in the first 10 seconds:** Uul's greeting wave (about 2 s, once, art only), the first desk props settling (art only, 60 ms stagger). Text and buttons are interactive from first paint.

---

## 5. Information architecture and section wireframes

Single page, plus the five existing case pages. Anchors: `#top`, `#quick`, `#work`, `#stack`, `#contact`.

```
S0  Top bar        name · Work · Stack · Contact · [Download CV] · LinkedIn
S1  Hero           text + proof strip + CTAs (left) · desk base with Uul (right)
S2  Quick card     #quick: the 30-second read (static)
S3  Desk: Projects   sticky stage, monitor lights up, beat column = 5 case studies (real cards)
S4  Desk: Stack & experience   shelf fills; beat column = stack tiers + experience [placeholder]
S5  Desk: Contact    phone lights up; Uul points to Download CV; beat column = CV, email, LinkedIn, GitHub
S6  Closing CTA    one line + Download CV + Email (plain)
S7  Footer         © name · role · GitHub · LinkedIn · email (no other sites)
```

### S1 Hero
```
┌──────────────────────────────────────────────────────────────┐
│ Syamsul Huda · Applied AI Engineer              ┌───────────┐ │
│ I ship AI systems that survive                  │ shelf     │ │
│ production traffic.                             │ (empty)   │ │
│ Backend and applied-AI engineer…                │  Zaff Uul │ │
│ [8+ yrs] [target p95 < 1 s] [NDCG@10 0.808]     │ ┌desk───┐ │ │
│ [Download CV (PDF)] [Email Syamsul]             │ └───────┘ │ │
│ Skip to the 30-second read ↓                    └───────────┘ │
└──────────────────────────────────────────────────────────────┘
```
Desk in its **base state**: floor plate, desk top, chair back, lamp, Uul seated behind it, Zaff at the left return. Monitor, shelf contents and phone are not there yet (they arrive in S3–S5). On mobile the copy is first and the desk follows at full width, 4:3.

### S2 Quick card (`#quick`)
```
┌──────────────────────────────────────────────────────────────┐
│ 30-second read                                               │
│ Applied AI Engineer · 8+ years · Go, Python, TypeScript      │
│ [8+ yrs] [target p95 < 1 s] [NDCG@10 0.808]                  │
│  1 Conversational shopping agent → NDCG@10 0.808, 28–59 ms p50│
│  2 gRPC estate as LLM tools, no tool code → …                │
│  3 Vector DB picked by measuring → …                         │
│ Go · Python · pgvector · Elasticsearch · Qdrant · gRPC · MCP │
│ [Download CV (PDF)]  Email · LinkedIn · GitHub               │
└──────────────────────────────────────────────────────────────┘
```
(The proof strip above uses the three `site.yaml` items verbatim; the quick card repeats the three case-study metrics that exist in the markdown. Rows 2 and 3 show their summary only, with no number, because those files have `metrics: []`.)

### S3–S5 The desk stage (3 beats)
Desktop: a two-column section. Left, a sticky stage (the full desk, aspect-ratio reserved, max 760 px). Right, the beat column: three tall blocks of real text/links; the stage reacts to which block crosses the viewport centre line.

```
┌ sticky stage ───────────────────────────┐ ┌ beat column ──────────────┐
│ wall shelf [books][boards][binders]     │ │ 1 Projects                │
│                         ┌phone┐         │ │   5 case cards (links)    │
│  Zaff  Uul   ┌monitor┐  │ ☎   │         │ │ 2 Stack and experience    │
│ ═══════ desk ════════════════════════   │ │   3 tiers + roles [ph.]   │
│  [mug][keyboard][mouse]    [lamp]       │ │ 3 Contact                 │
└─────────────────────────────────────────┘ │   CV · email · LinkedIn…  │
                                            └───────────────────────────┘
```
Everything Uul gestures at is on the **viewer's right** of Uul (the monitor, the shelf and the phone), because Uul is never mirrored (MAP 0, 1.1). Zaff stands on Uul's left.

- **Beat 1, Projects (monitor).** The monitor rises onto the desk and lights. Its screen shows five blank project tiles (colour bars and ticks, no words in the drawing, per Anatomy); the tile for the case card the visitor is hovering or focusing glows. Beat column: five real case-study cards (title, client or "Personal project", period, real metrics where they exist, "Read the case study →").
- **Beat 2, Stack and experience (shelf).** Three shelf boards slide into the wall bracket and fill: board 1 languages, board 2 data and retrieval, board 3 platform and ops (12.5). Focusing or hovering a tier chip lights its board. A row of binders on the bottom board stands for roles; beat column lists the roles `[OWNER TO CONFIRM: employer, title, dates]`. The beat renders the list only when the owner supplies it (the same `{{ if .Experience }}` pattern as the UMKM proof slot); until then the experience half is omitted, not faked, and the shelf's binders are a decorative closed row.
- **Beat 3, Contact (phone).** The phone wakes and rings once, calmly (visual only). Uul switches to `point` toward the phone and the Download CV button in the column pulses once. Beat column: Download CV, Email, LinkedIn, GitHub, WhatsApp only if set.

### S6 Closing CTA
One heading, one line, the same two buttons. Plain section; the desk is already assembled above it.

### S7 Footer
`© Syamsul Huda · Applied AI Engineer` and GitHub, LinkedIn and email links. No other site. No link to any `/bisnis/` URL.

---

## 6. The desk scene (Anatomy) and effort

### 6.1 Judgement against `anatomy/examples/desk-computer`
- The example is a framework-free build (`build.mjs`, about 435 lines) with about 85 solids and 850 paths; its built page is about 237 KB raw and about 47 KB gzip. A CV desk is the same family: desk, chair, monitor, keyboard, mouse, lamp, plus a wall shelf and a phone.
- **Size tier: Hero (80–150 parts), target about 100 solids.** Anatomy's own estimate for a Hero is 2–4 hours; with the sprite overlay, registration anchors and the beat wiring, plan **6–9 hours for one build session** (scene 4–5 h, anchors and overlay 1–2 h, beats and states 1–2 h). It is feasible and not an Epic: no pipes, no round turned bodies beyond a mug, lamp base and chair column, so the audit stays light (cables: monitor lead, charger lead, lamp lead).
- **Gzip budget:** about 100 solids is about 55 KB gz. Plan cap **60 KB gz for the whole desk SVG**, split into `desk-base.svg` (about 20 KB gz) and `desk-props.svg` (the rest, loaded on idle) so the hero stays light (13.2).
- **Trap 1, look.** Anatomy's default is a monochrome engineered-instrument card. Re-tone, not re-draw, through the `--anatomy-*` variables on `.iso`: light "paper", a cool-neutral shade ramp (not UMKM's sand and sage), low-contrast 0.6 px strokes, no `Fig n` card chrome, no mono labels.
- **Trap 2, mixed media.** A frontal clay sprite behind an isometric vector desk can look pasted on. Same mitigations as UMKM 6.1: waist crop hidden behind the desk top, soft contact shadow as a flat blurred ellipse (not a filter on the cutout), one shared warm light direction, no hard outline on the desk, 4% shared grain. **Hence the static-composite approval gate** (section 7.4).
- **Trap 3, build tool.** The repo site has no npm step in CI. Anatomy runs at authoring time only under `scripts/desk-scene/` (kit vendored, MIT), same as `scripts/counter-scene/`; its output (`desk-base.svg`, `desk-props.svg`, `anchors.json`) is committed.
- **No WebGL shaders** from Anatomy (AS-12, owner).

### 6.2 Parts list (target about 100 solids, each sits on another part)
| Zone | Parts |
|---|---|
| Base and room (~14) | floor plate with halo, rug, 4 desk legs with feet, back-wall panel with skirting, window frame (one pane, no sky detail), 2 wall screws, cable tray |
| Desk (~14) | desktop slab with bevelled edge and grommet hole, 2 drawer pedestals with 3 drawers (handles, seams), L-return on Uul's left (Zaff stands behind it), edge trim, desk mat, coaster |
| Seat (~8) | chair seat, back, 5-star base, column, 5 casters, armrests; the back hides behind Uul |
| Monitor (~12) | stand foot, neck, bezel, panel, screen plane (5 tiles, 1 glow slot), power LED, VESA plate, cable with connector |
| Desk set (~14) | keyboard (base, key rows, space bar, 2 feet), mouse and pad, mug (lathe), pen pot with 3 pens, notebook with ribbon, desk lamp (base, arm joints, shade), headphones on a hook |
| Phone (~8) | body, bezel, screen plane (3 rows + call glow slot), camera dot, stand wedge, charger puck, lead, notification dot |
| Wall shelf (~22) | 3 boards, 4 brackets with screws; board 1: 4 book spines (no text) and a plant; board 2: 3 storage boxes with blank label plates and a small server-rack toy; board 3: 5 binders with year-tick spines, a globe, a trophy-less bookend; each board lights through one `--lit` slot |
| Detail pass (~8) | label plate, seam lines, screws, ruler ticks on the desk edge, cable clips; 4× zoom pass over every region per the Anatomy skill |

Anchors exported by the build (`anchors.json`, SVG viewBox units): `uulSeat`, `zaffStand` (behind the L-return), `monitorScreen` (4 corners for the tile glow), `tile[0..4]`, `phoneScreen`, `phoneGlow`, `shelfBoard[0..2]`, `binderRow`, `ctaPoint` (where Uul points).

### 6.3 Scene state model (pure module, `desk.model.js`, unit-testable in Node)
```
beat:   0 base → 1 projects → 2 stack → 3 contact          (driven by scroll, or by tabs on mobile)
data:   works[] (from the build), tiers[3], roles[]
state:  assembled = { monitor, shelf, phone }   (monotonic: once built, stays built while scrolling back up)
        activeTile (hover/focus a case card), activeBoard (hover/focus a tier chip)
derived: uulState, zaffState, which props are visible
rules:  entering beat n assembles props <= n; never un-assembles (scroll-back is stable)
        reduced motion or no JS: all props visible, no beat animation
```
Nothing on the desk is a statistic; numbers live only in real text.

---

## 7. Art-direction options

All three keep the same IA, copy, anchors and state model; only the drawing language differs.

### Option A: "Isometric Dev Desk" (recommended, **approved by the owner**)
Anatomy-built isometric desk (MasGem-portfolio style), light paper background, one cool accent (blue-teal) for the lit parts (monitor screen, phone screen), warm lamp glow as the only warm note, mascot cutouts waist-cropped behind the desk. Crisp at any size, real tappable objects, light (about 60 KB gz total), identity of its own.
```
   ┌ shelf ──────────┐        wall
   │ ▮▮▮▯ ▢▢▢ ▮▮▮▮▮ │
   Zaff  Uul  ┌mon┐  ☎
 ═══════ desk ═══════════
```
Risk: vector-vs-clay mismatch (mitigated and gated in 7.4). Cost: one Anatomy build, 6–9 h.

### Option B: "Flat Desk Sticker"
A flat, front-on desk drawn as bold cut-paper SVG (thick outline, flat fills, offset shadow). About 30 shapes, no Anatomy, cheapest (about 2 h) and lightest (about 15 KB gz). Playful, but it reads as a template, not "a developer's desk built with care", and the clay mascots look more pasted on a flat comic background. Owner liked "clean, confident".

### Option C: "Clay Desk Plate"
GOOGLEAI_MASTER renders the whole desk in the same clay style as the mascots as a plate plus cutouts (monitor, shelf pieces, phone). Perfect style match; but every state needs new registered cutouts (the UMKM history records registration drift and matte problems on exactly this), weight grows with every layer (WebP ×15–25), and the credits are out (HTTP 402). Highest cost, lowest crispness, no tappable truth.

### 7.4 Recommendation and the approval gate
**Option A (approved).** It is the only one where the desk is a real object the reader can understand (Anatomy's "the object is the explanation": the monitor shows projects, the shelf shows stack, the phone shows contact), it keeps weight low, and it needs no new generations beyond the P0 poses already queued.

**Gate (build step 4, before any motion):** a **static composite** is produced: the finished `desk-base.svg` + `desk-props.svg` fully assembled, Uul `idle` and Zaff `idle` waist crops in place, the real hero text beside it, at 1440 and 390 px. The owner approves the look before any beat, state or motion is written. If rejected, switch the drawing to Option C but keep the IA, anchors, state model, copy and budgets (Option B is the cheap fallback if credits stay out). **Owner answer: Option A approved, with this gate kept.**

---

## 8. Mascot casting

Source of truth: `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md` (identity locks 1, canvases 2, states 3, inventory 4, transitions 5, motion 6). On-model rules AS-8 apply: no pose is accepted unless it passes the pack's `verify-identity` check and a 1× and 2× read.

### 8.1 Roles
| Mascot | Role on the CV | Size and place |
|---|---|---|
| **Uul** | Lead. Sits at the desk, greets, presents the monitor, points at the phone and the CV button, relaxes after a download. Waist crop (y = 216), lower body hidden by the desk top. | Seated behind the desk, left of the monitor, so everything he gestures at is on his right. |
| **Zaff** | Quiet companion. One calm loop (breath, blink) and at most one reaction at a time, never before Uul's, never speaks first, never the pointer or CTA actor, never in the hero focus point. | About **60% of Uul's height** (set his head width to about 0.6 × Uul's rendered head width), on Uul's left, behind the desk's L-return so the return hides his lower body. Waist crop (y = 300), so the `cheer` baseline problem (MAP 1.3) never shows. |
| Wann | Not on this site. | none |

### 8.2 State bindings (MAP 3.5 applied; names and inputs are the contract)
| Trigger on the CV | Uul | Zaff |
|---|---|---|
| Page load, once per session (not on reduced motion) | `greet` (grin, wave-mid/up, 3 swings, about 2 s, then `idle`) | `idle` |
| Idle, anywhere in view | `idle` + `blink` (4–6 s) + `breath` | `idle` + `blink` (phase +2.4 s) + `breath` |
| Beat 1 active (Projects) | `present` (open palm toward the monitor, viewer's right; max 6 s then `idle`) | `think` while a case card is hovered or focused (the "reading a case study" binding); else `idle` |
| Beat 2 active (Stack and experience) | `idle` | `idle` (optional: `explain` P1, no) |
| Beat 3 active (Contact) | `point` toward the phone and the Download CV button (max 8 s then `idle`) | `idle` |
| Download CV clicked, or an email link clicked | `relief` (hold 3 s, then `idle`) | `cheer` (hold 3 s, 2 px bounce at entry; waist-cropped, so no 13 px problem), reacts 200 ms after Uul |
| Tap or click on a mascot | `tap` reaction (2° tilt, 2 px lift, one bubble line), pose unchanged | same, one line |
| Reduced motion | `idle` still (hero shows `grin` as the greet still) | `idle` still |
| `inView` false or tab hidden | pause breath/blink/sequences, return to `idle` | same |

Priority and hysteresis follow MAP 3.2 and 3.3; a pose that can be held more than about 5 s needs a closed-eye partner (MAP 5.3 rule 4). `listen`, `worry` and `explain` are not used on this site (there is no form field and no mess to react to).

### 8.3 Assets: exist versus to make
**Exist (copy into `static/cv/art/`, no new work):** Uul `idle`, `closed` (blink), `grin` (greet still), `relief`, `point`, each with a `-waist` crop; the wave frames `static/art/seq/uul-wave-mid.webp`, `uul-wave-up.webp` (276×320); Zaff `idle`, `think`, `cheer`, each with a `-waist` crop; `static/art/uul-mark-96.webp` (nav).

**To make (GOOGLEAI_MASTER, already queued in MAP section 7; credits are out so nothing renders yet):**
| Pri | Asset | Used for | Fallback until it exists |
|---|---|---|---|
| P0 | `uul-present` (+ waist) | beat 1 | `uul-idle` + 2° tilt toward the monitor (viewer's right) |
| P0 (CPU) | `zaff-blink` (+ waist), transparent on 704×384 | Zaff alive loop | no blink, breath only |
| P0 | `zaff-cheer-ground` (+ waist) | download reaction | existing `zaff-cheer` waist crop (the desk return hides the feet) |
| P1 | `uul-work` (+ closed) | ambient typing at the desk between interactions (optional beat) | `uul-idle` |
| P1 | `uul-point-mid` | smoother `idle`→`point` | class C cut (80 ms + 120 ms settle) |
| P1 | `zaff-think-mid`, `zaff-think-closed` | smoother think, long hold | class C; `think` released to `idle` after 5 s |

No new request is added by this plan: the CV needs only the P0 and P1 poses already queued. The build runs on the existing poses and swaps new ones in through a poses map (`static/cv/mascot-poses.json`, same schema as `/bisnis/`: `src`, `fallback`, `overlay`, `trans`); the build prints the states still on a fallback. Transition classes (MAP 5.2): X crossfade 140 ms only for `idle`↔`closed` and `idle`↔`relief`; C cut with settle (80 ms + 120 ms) for every other pair (measured ghosting otherwise).

### 8.4 Budget per character on this page
Uul: `idle` and `closed` waist crops eager (about 20 KB), other poses lazy on idle (about 80 KB). Zaff: three states plus blink lazy (about 45 KB). Each file ≤ 14 KB, ≤ 120 KB per character (MAP 2.4).

---

## 9. Asset mix, and the 3D decision

| Tool | Decision | Why |
|---|---|---|
| Anatomy isometric SVG | **Use** (desk) | The approved concept; the object is the explanation. |
| Pose-sprite state machine (own JS, copy of `/bisnis/` `mascot.js` logic) | **Use** | Already proven; zero runtime weight (about 4 KB); the mascots are clay rasters. |
| CSS + WAAPI + native sticky | **Use** (scroll assembly, props settling, tile glow, phone ring) | No dependency; transform and opacity only. |
| GSAP | **Not in v1** | WAAPI covers it; kept as the escape hatch (0.3.4). |
| Rive, Lottie, WebM | **Not in v1** | Same reasons as UMKM 8 (no `.riv`, tiny loops are SVG/CSS, alpha WebM gaps in Safari). |
| **Three.js / WebGL stage** | **Remove, do not carry forward** | See 9.2. |

### 9.2 Why the Three.js stage is replaced with SVG and sprites
The live `origin/main` page has none, so "replace" here means: do not merge the two unpushed commits (`ce10f00`, `d35b5a5`), and do not build the desk in 3D. Reasons, in order of weight:
1. **The owner already removed a WebGL/3D panel from the business site** and AS-12 forbids it without owner approval. This plan does not claim approval.
2. **Identity (AS-8).** The Three.js "modern hair for Uul" is a different Uul model from the approved raster identity (locked hoodie, hair `#604034` with the fringe to Uul's left, head 38%). Two Uuls across the owner's sites is the exact drift the identity locks forbid.
3. **Recruiter conditions.** Corporate laptops, locked-down browsers, battery-saver phones. A Three.js bundle is on the order of hundreds of KB of JS plus a GPU context before any text is useful, against a 0 KB runtime for sprites and SVG; WebGL can be disabled or fail, and then the page must still read, which means the SVG fallback has to exist anyway.
4. **Skim speed.** The brief's top rule is seconds-to-proof. A canvas that spins up cannot beat static HTML text, and it is the only item here that risks delaying LCP and INP.
5. **Crispness.** An Anatomy desk is sharp at any DPR and printable; a WebGL canvas needs resolution caps, context-loss handling and pause logic (the Anatomy skill itself caps this at DPR 1.5).
**Owner-confirmed: dropped; the two unpushed local commits are neither pushed nor restored.** Keeping it would be right only if the owner wants a 3D showpiece to impress engineers specifically and accepts the weight and the second Uul; then it belongs behind a progressive-enhancement click ("View in 3D") on its own lazy chunk, not as the hero. Not recommended, not planned. The Three.js work stays reachable in git history (`ce10f00`, `d35b5a5`) and `assets/characters/legacy-webgl/` already holds the old art; nothing is deleted.

---

## 10. Design system

### Colour tokens
Own identity: cool, clean, confident. Not UMKM's cream/sage/forest, not Enterprise's deep green (AS-7).
```css
:root {
  --bg: #f5f7fa;           /* paper, cool white */
  --surface: #ffffff;      /* cards */
  --line: #d5dce5;         /* hairlines */
  --ink: #131c2b;          /* body and headings, 15:1 on --bg */
  --muted: #4a5568;        /* secondary text, >= 7:1 on --bg */
  --accent: #1f5fd1;       /* links, primary button fill, lit screen tint */
  --accent-deep: #1749a3;  /* hover */
  --accent-soft: #e6eefb;  /* chips, tile glow base */
  --lamp: #f0b955;         /* the one warm note: desk lamp, focus pulse */
  --ok: #1f8f5f;          /* "download started" tick only */
  --uul-navy: #3f4863;     /* Uul speech bubble */
  --zaff: #f3c95f;         /* Zaff speech bubble accent, stays the brightest yellow in frame */
}
```
Rules: the accent is for action and "lit" screens only; the lamp colour appears only on the lamp and one pulse; no gradient fills, no glass cards (AS-6). Contrast ≥ 4.5:1 for every text pair; button text on `--accent` is white (about 6:1).

### Typography
- Display and headings: **Figtree** (variable, OFL, clean, slightly warm), weights 600/800, self-hosted WOFF2 latin subset (target ≤ 28 KB), `font-display: swap`, preload for the H1 only. Chosen to differ from UMKM's Bricolage Grotesque and to avoid the overused Space Grotesk look. The build session confirms the license and the subset size.
- Body: system stack (zero bytes). Numerals in the proof strip: `font-variant-numeric: tabular-nums`.
- Scale (`clamp`): H1 2.1 → 3.4 rem / 1.05 / -0.04em; H2 1.5 → 2.2 rem; body 1.0625 rem / 1.6; minimum text 0.875 rem.

### Spacing, radius, elevation
4 px base (4 8 12 16 24 32 48 72 112). Section padding `clamp(48px, 7vw, 104px)`; gutter 16 px mobile. Radii: cards 14, chips 999, buttons 999, bubbles 16/16/16/4. One soft shadow `0 14px 32px -24px #131c2b`. No hard offset shadows.

### Motion tokens (same family as the shared mascot spec)
```css
--ease-out: cubic-bezier(.22, 1, .36, 1);
--ease-inout: cubic-bezier(.45, 0, .55, 1);
--ease-in: cubic-bezier(.4, 0, 1, 1);
--spring-fallback: cubic-bezier(.34, 1.56, .64, 1);
--spring: linear(0, .075, .25, .464, .674, .851, .984, 1.07, 1.114, 1.126, 1.117, 1.094,
                 1.067, 1.041, 1.018, 1.002, .991, .986, .984, .985, .988, .992, .995, .998, 1);
--dur-tap: 180ms; --dur-pop: 320ms; --dur-settle: 480ms; --dur-card: 400ms;
```
Use `--spring` at 450–550 ms inside `@supports (transition-timing-function: linear(0, 1))` with the fallback otherwise. Mascot limits from MAP 6: overshoot ≤ 3°, squash ≤ 4%, body never scaled, only `transform` and `opacity` animate.

### Components
Buttons: pill, 48 px (44 px minimum target); primary is `--accent` fill with white text; hover lifts 2 px; `:focus-visible` is a 3 px `--lamp` ring with 2 px offset (contrast checked on `--bg` and on `--surface`). Case cards: white, 1 px `--line`, radius 14, real metrics as `b` + label (as `card-metrics` today). Chips: `--accent-soft` with `--ink` text. Download CV carries a file-type and size hint, `PDF · 120 KB` [size from the real file at build time].

### Layout
Container max 1140 px; stage max 760 px; two-column grid under 900 px collapses to one; every image and SVG has intrinsic `width`/`height` or `aspect-ratio` so CLS stays 0.

---

## 11. Motion plan per section

"RM" = fallback under `prefers-reduced-motion: reduce`. Global rules for every row: stop when offscreen (IntersectionObserver, enter at ≥ 35%, leave below 10%) and when `document.hidden`; transform and opacity only; keyboard and click do whatever pointer does; no row animates text opacity (text is visible at first paint).

| # | Section / element | What moves and why | Trigger | Duration / easing | Asset type | RM fallback |
|---|---|---|---|---|---|---|
| 1 | S1 Hero: Uul greeting | One wave sequence to say hello (guides the eye to the character, friendly) | load, once per session | about 2.0 s stepped (MAP 6.2), 3 swings | pose sprites | still `grin`, no sequence |
| 2 | S1 Hero: base desk props | Lamp, chair and desk top fade up with a 60 ms stagger (art only, never text) | load | 480 ms `--ease-out` | CSS on SVG groups | all visible at once |
| 3 | S1: idle (both mascots) | Breath 1.5 px / 3 s; Uul blink every 4–6 s; Zaff blink with +2.4 s phase (alive, calm) | loop while in view | 3 s `--ease-inout`; blink 110 ms | pose layers | still `idle` |
| 4 | S1: tap on Uul or Zaff | Tilt 2° and lift 2 px, one speech line (reacts to the visitor) | click / Enter / Space | 180 ms + 120 ms settle; bubble 180 ms `--ease-out`, clears after 7 s | CSS + `mascot.js` | bubble appears at once, no tilt |
| 5 | S1: scroll cue | "Skip to the 30-second read" arrow bobs once after 3 s idle | once | 400 ms `--spring` | CSS | static arrow |
| 6 | Top bar | Hairline appears under the bar after 8 px scroll | scroll | 150 ms | CSS | instant |
| 7 | S2 Quick card | Card lifts 2 px on hover/focus of each case row; no entrance animation (it is the skim path) | hover / focus | 150 ms | CSS | colour change only |
| 8 | S3 stage: monitor assembles | Monitor slides 16 px up onto the stand and the screen lights (introduces "projects") | beat 1 enters centre line, once | 480 ms `--ease-out`, screen 200 ms | WAAPI on SVG group | monitor shown lit from load |
| 9 | S3: tile glow | The tile for the hovered or focused case card glows (links card and screen; keyboard works through focus) | hover / focus on a card | 180 ms | CSS class | glow still applies instantly |
| 10 | S3: Uul `present` | Palm toward the monitor (explains who the content comes from) | beat 1 active | class C, 2 px settle; max 6 s | pose sprite | `idle` still |
| 11 | S3: Zaff `think` | Leans to the case being read; three dots layer (HTML) fade in 120 ms, stagger 240 ms | card hover/focus | MAP 6.2 | pose + CSS | `think` still, dots static |
| 12 | S4 stage: shelf fills | Three boards slide in from the wall one by one, props pop on at a 70 ms stagger (introduces "stack") | beat 2 enters, once | 420 ms `--spring`, total ≤ 1.1 s | WAAPI on SVG groups | shelf shown complete |
| 13 | S4: board highlight | Chip focus or hover lights its board and dims the others to 70% | hover / focus on a tier chip | 180 ms | CSS | instant |
| 14 | S4: roles list | List items fade in with a 60 ms stagger (only after the owner supplies them) | beat 2, once | 220 ms | CSS | visible |
| 15 | S5 stage: phone wakes | Screen lights and the phone rings once (a 3 px wiggle, no sound) to point at "contact" | beat 3 enters, once | 450 ms `--spring` | CSS on SVG group | phone shown lit, no wiggle |
| 16 | S5: Uul `point` | Uul points toward the phone and the CV button (guides to the one conversion goal) | beat 3 active | class C, +3 px follow-through; max 8 s | pose sprite | `point` still, no travel |
| 17 | S5: Download CV pulse | One attention pulse on the button when beat 3 is ≥ 50% in view | once per view | 600 ms `--spring`, one cycle | CSS | no pulse |
| 18 | S5: after Download/Email click | Uul `relief` and Zaff `cheer` for 3 s, then `idle`; the button label shows `Downloaded` for 3 s (confirms the action) | click | class C / X; Zaff +200 ms; 2 px bounce | pose sprites | pose swap (opacity only, ≤ 200 ms), no bounce |
| 19 | Mobile stage | Tabs `Projects · Stack · Contact` replace the scroll track; first view runs beat 1→3 once at 1.2 s per beat, then waits for taps | enter viewport, once; then taps | 150 ms swap | CSS + same model | no autoplay; tabs show static states |
| 20 | Case pages | none besides link hover (reading page) | n/a | n/a | n/a | n/a |

Budgets: ≤ 24 animated nodes at once on mobile; `will-change` set only during a running transform. Not included, on purpose (AS-9, AS-10): no scroll hijack, no particle or blob backgrounds, no parallax layers, no forced intro, no autoplay media, no looping decoration beyond breath and blink.

---

## 12. Copy drafts

English only in v1. Anything not real is marked and must not ship. "Case card" text comes straight from `content/work/*.md` frontmatter, not from this table.

### 12.1 Top bar, hero, CTAs
| key | text |
|---|---|
| `nav.work` / `nav.stack` / `nav.contact` | Work / Stack / Contact |
| `nav.cv` | Download CV |
| `skip` | Skip the desk, read the 30-second version |
| `hero.eyebrow` | Syamsul Huda · Applied AI Engineer |
| `hero.h1` | I ship AI systems that survive production traffic. |
| `hero.lede` | Backend and applied-AI engineer. RAG pipelines, LLM agents and the Go services under them, for real traffic, not demos. |
| `hero.status` | Open to full-time roles · contract work welcome · remote · GMT+7 |
| `hero.contract` | Contract work is welcome too. |
| `hero.cta.cv` | Download CV (PDF) |
| `hero.cta.mail` | Email Syamsul |
| `hero.cta.work` | View selected work |
| `hero.alt` | Illustration: Uul at a developer's desk with Zaff beside him. The desk fills in as you scroll. |
| `uul.tap` | Hi, I'm Uul. Scroll down and I'll set up the desk. |
| `zaff.tap` | I keep the desk tidy. Uul does the talking. |

### 12.2 Quick card (`#quick`)
| key | text |
|---|---|
| `quick.kicker` | 30-second read |
| `quick.line` | Applied AI Engineer · 8+ years · Go, Python, TypeScript |
| `quick.hiring` | Open to full-time roles. Contract work is welcome too. |
| `quick.proof` | `8+ yrs`, `Target p95 < 1 s`, `NDCG@10 0.808` (as in the hero strip; `10M+ users` only after NDA clearance) |
| `quick.best` | the three featured case studies by `order` (1, 2, 3): title, client or "Personal project", real metrics if the file has them, link `Read the case study →` |
| `quick.own` | Roles I fit: applied AI / LLM engineer (agents, RAG) · Go backend and API engineer · the person who rescues an AI feature that falls over in production (titles from `site.yaml` services, shortened; no price, no "fixed scope", no "free" claim) |
| `quick.stack` | the stack list, verbatim |
| `quick.contact` | `Download CV (PDF)` · Email · LinkedIn · GitHub |

### 12.3 Desk beats
| key | text |
|---|---|
| `beat1.title` | Projects |
| `beat1.intro` | Real systems, real constraints. Client names withheld where under NDA. (verbatim from the current `sec-sub`) |
| `beat1.hint` | Hover or focus a card and the matching tile lights up on the monitor. |
| `beat2.title` | Stack and experience |
| `beat2.intro` | What I reach for, and where I have used it. |
| `beat2.roles` | rendered from `experience:` in `content/cv/copy.yaml`; **the list is empty today, so the roles half is not rendered at all** and appears once the owner's entries are added (each entry: title, employer, dates, one line) |
| `beat3.title` | Contact |
| `beat3.intro` | The CV has the full history. Email is the fastest way to reach me. |
| `beat3.cv` | Download CV (PDF) |
| `beat3.mail` | Email Syamsul |
| `uul.present` | These are the projects. The numbers are real. |
| `uul.point` | The CV is right there. |
| `uul.relief` | Thanks for reading. |
| `zaff.think` | Hmm, that one has a retrieval trade-off. |
| `zaff.cheer` | Nice. |

### 12.4 Closing CTA, footer, aria
| key | text |
|---|---|
| `cta.h2` | Hiring for an AI or backend role? |
| `cta.p` | The CV lists roles, dates and tech. The case studies show how the systems were built and measured. Contract work is welcome too. Email is the fastest way to reach me. |
| `footer` | © 2026 Syamsul Huda · Applied AI Engineer |
| `stage.aria` | Interactive illustration of a developer's desk. A monitor shows project tiles, a shelf shows the tech stack and a phone stands for contact. All the same information appears as text beside it. |

### 12.5 Stack tiers (regrouped from `site.yaml:stack`, 13 items, none added)
Languages and frameworks: Go · Python · TypeScript / Next.js · FastAPI. Data and retrieval: PostgreSQL / pgvector · Elasticsearch · Qdrant · LiteLLM · MCP. Platform and ops: gRPC · Docker · Kubernetes · Datadog.
(Check: the 13 items are exactly the current list; the grouping is a layout decision, flagged for owner approval in the static composite.)

### 12.6 Banned phrases check (AS-1, AS-4, AS-5)
No "cutting-edge", "seamless", "unlock", "next-level". CTAs are specific actions ("Download CV (PDF)", "Email Syamsul", "Read the case study →", "View selected work"). No "Learn more", no "Get started", no live-demo CTA (the chat demo link stays hidden while `chat_demo` is empty). No testimonial and no client logo.

---

## 13. Data file, build and file map

### 13.1 Existing convention (finding)
The home page is generated from `content/site.yaml` + `content/work/*.md` + `templates/index.html` by `cmd/build/main.go`; `/bisnis/` uses `content/bisnis/copy.yaml` + `templates/bisnis/*.html` + `renderBisnis()` in its own file `cmd/build/bisnis.go` (Indonesian pre-rendered, both languages embedded as JSON, placeholders checked at build and in preflight).

### 13.2 Proposal: mirror that pattern for the CV
- **Copy and scene data:** `content/cv/copy.yaml` with `en:` (and an empty `id:` map), plus `experience:` (list, **empty until the owner sends it**), `education:` (empty, same rule), `cv_approved:` (bool, default `false`), `cv_file:` (path, empty until approved) and the desk labels. Placeholders are real strings starting `[OWNER TO CONFIRM` or `[INSERT`.
- **Generator:** new `cmd/build/cv.go` with `renderCV()`: loads `copy.yaml`, parses `templates/cv/*.html`, renders `dist/index.html` from `site.yaml` + `works` + copy, inlines `desk-base.svg`, and writes the case pages through the existing `case.html` path. **One call site change in `main.go`** (replace the `render(tmpl, "index.html", ...)` call with `renderCV(...)`); everything else, including `/bisnis/` and Enterprise output, stays byte-identical (verify with `scripts/check-identical.sh`).
- **Merge-conflict note:** the Enterprise worker is editing `cmd/build/main.go` on another branch. Keeping all CV code in `cv.go` and touching `main.go` in exactly one place keeps the conflict to one hunk.
- **Download CV:** until `cv_approved: true` **and** the approved PDF exists at `static/cv/files/Syamsul-Huda-CV.pdf`, the Download CV button is **not rendered** (exactly as the WhatsApp button is hidden when `contact.whatsapp` is empty) and **preflight fails** (14.4), so the site can neither ship a dead CV button nor the draft. Full flow in 13.5.
- **Archive:** `archive/cv-2026-12/` receives `cv-hero.webp`, the `#signalArt` markup and CSS, `animations.js`, the services/process sections and a README (what moved, from where on `8c3dc79`, how to restore). Outside `static/` and `templates/`, so never served or linked.

### 13.3 File map (one file per section, one copy file)
```
content/cv/copy.yaml                    the one copy/data file (en, empty id, experience[], education[], cv_approved, cv_file, desk labels)
content/cv/cv.html                      CV source (DRAFT, exists now; 13.5)
content/cv/Syamsul-Huda-CV.draft.pdf    generated draft PDF (exists now; never copied to dist/)
content/site.yaml                       kept (Name, Role, BaseURL, Contact, Proof, Stack, Services, Process)
content/work/*.md                       kept, untouched

templates/cv/
  layout.html                           document shell, head, font preload, skip link
  00-topbar.html                        S0
  01-hero.html                          S1 (text + proof + CTAs + inline desk-base + mascot slots)
  02-quick.html                         S2 #quick
  03-desk-projects.html                 S3 stage shell + beat 1 column (case cards from works)
  04-desk-stack.html                    S4 beat 2 column (tiers, roles)
  05-desk-contact.html                  S5 beat 3 column
  06-closing.html                       S6
  07-footer.html                        S7
templates/case.html, 404.html           kept, switched to the CV tokens and top bar

static/cv/
  css/tokens.css base.css topbar.css hero.css quick.css desk.css closing.css case.css
  js/core.js                            sticky-beat observer, offscreen/visibility control, tabs, FLIP helper
  js/mascot.js                          pose-sprite state machine (copy of the /bisnis/ logic, CV state names)
  js/desk.js  js/desk.model.js          lazy: props fetch, assembly, tile/board glow (model is pure, Node-testable)
  mascot-poses.json                     state to file map, fallback flags, trans class
  scene/desk-base.svg                   generated (Anatomy), inlined in the hero
  scene/desk-props.svg                  generated, fetched on idle
  scene/anchors.json                    generated
  fonts/figtree-latin.woff2
  art/                                  Uul and Zaff poses and waist crops, copied from static/art/umkm and the 2026-12-01 packages
  files/Syamsul-Huda-CV.pdf             approved CV only; created after owner approval (13.5), not before

scripts/desk-scene/                     authoring-time only (Node): build.mjs, kit/ (vendored Anatomy, MIT), README.md
scripts/qa-cv.mjs                       copy of the qa-bisnis.mjs method (widths, reduced, keyboard, offscreen, phone, frames, skim)
scripts/test-desk-model.mjs             unit test of desk.model.js
cmd/build/cv.go                         renderCV()
archive/cv-2026-12/                     retired hero art, signal SVG, services and process blocks, README
plans/cv/SITE_PLAN.md                   this file
```
`desk.*` JS and CSS load lazily; `core.js`, `mascot.js` and the CSS above the fold are small and `defer`.

### 13.4 Build order (each step is one reviewable commit; gates marked ★)
1. **Builder, no visual change.** Add `content/cv/copy.yaml`, `cmd/build/cv.go` and `templates/cv/` reproducing the current home page text. Parity: rendered text equals today's; `scripts/check-identical.sh` shows `/bisnis/` and Enterprise unchanged. Then, as the only intended text changes: hide the `10M+ users` proof item (`hidden: true`), reword the p95 item as a target, drop the freelance-only claims, and add the CV approval gate (14.4, 13.5).
2. **Archive and remove** `cv-hero.webp`, the signal SVG, `animations.js`, services and process from the page into `archive/cv-2026-12/` (moved, not deleted); the Three.js commits are not touched.
3. **Hero, top bar and quick card in plain HTML/CSS** with the new tokens and font: the skim path complete, no art yet. Measure the 10-second path (section 4) here, before any desk exists.
4. ★ **Static desk composite.** Anatomy build produces `desk-base.svg`, `desk-props.svg` and `anchors.json`; place Uul `idle` and Zaff `idle` waist crops; no motion. Owner approves the look (the Option A gate, 7.4); the grouping of the stack (12.5) is approved here too.
5. **Mascot state machine** on the existing poses (8.3), every non-final state flagged `fallback: true`; hero behaviour and tap reactions verified.
6. **Desk beats:** sticky stage, assembly, tile and board glow, mobile tabs, keyboard, reduced-motion static states, the Download/Email reaction.
7. **Case pages** restyled to the CV tokens; 404 page.
8. **Swap in P0/P1 poses whenever they arrive** (any time; no code change; the build prints remaining fallbacks).
9. *Optional:* Indonesian toggle through the `id:` map and the embedded-JSON pattern from `/bisnis/`.
10. **Motion polish and budgets** against section 14; then ★ **QA and review** (`scripts/qa-cv.mjs`, anti-slop checklist, line check on the SVG, 375/768/1100/1440, reduced-motion emulation, keyboard-only pass). Deploy is the owner's call, not part of the build session.

### 13.5 The CV draft and its approval flow
- **Source:** `content/cv/cv.html` (one self-contained A4 HTML file with print CSS). **Draft PDF:** `content/cv/Syamsul-Huda-CV.draft.pdf`, built by `scripts/build-cv.mjs` (headless Chrome, no dependencies). Both live under `content/cv/`, which the site builder never copies, so the draft cannot reach `dist/`.
- **What is in it (all from the repo or the live site):** name, role, email, LinkedIn, GitHub, site URL, "Remote · GMT+7", a short summary with the 8+ years line and "full-time roles; contract work is welcome too", the five case studies as "Selected projects" (client or "Personal project", role, period, summary, tags, and the three real metrics on the commerce agent), and the stack in the same three groups as the shelf.
- **What is deliberately not in it:** employers, titles, dates, degrees, spoken languages, phone, city, "10M+ users", "products serving millions of users". Experience, education, languages and a location line are highlighted `[OWNER TO CONFIRM ...]` slots, and a "DRAFT" banner sits in the footer.
- **Approval flow:** (1) owner reviews the draft PDF and sends the facts in section 16; (2) a build session fills the slots (once `experience:` and `education:` exist in `copy.yaml`, `build-cv.mjs` renders those blocks from them so the page and the PDF share one source), removes the banner and every marker; (3) the session builds the final PDF with `node scripts/build-cv.mjs --out static/cv/files/Syamsul-Huda-CV.pdf` and sets `cv_approved: true`; (4) only then does the Download CV button render and preflight pass.

---

## 14. Performance budget and accessibility

### 14.1 Budget (hard limits; a build session must measure and report)
| Item | Budget |
|---|---|
| Initial HTML (text pre-rendered, `desk-base.svg` inlined) | ≤ 40 KB gz (text about 12 KB, base SVG ≤ 20 KB) |
| Initial CSS | ≤ 12 KB gz |
| Initial JS (core + mascot) | ≤ 8 KB gz |
| Font | ≤ 30 KB (one WOFF2) |
| Mascot poses above the fold (Uul `idle` + `closed` waist) | ≤ 24 KB |
| **Initial transfer, mobile, before any scroll** | **≤ 150 KB** (older sites' budget of 250 KB is not needed: the hero has no photographic art) |
| Desk props SVG (lazy, on idle) | ≤ 40 KB gz |
| Lazy mascot poses | ≤ 14 KB each; ≤ 120 KB per character |
| Full page after scrolling everything | ≤ 400 KB gz |
| Case page | ≤ 60 KB gz, no art |
| Runtime libraries | 0 (no Three.js, no GSAP, no Rive, no Lottie) |
| Mobile targets | LCP < 2.0 s on mid-range Android 4G with the H1 as the LCP element; CLS 0 (stage has `aspect-ratio`); INP < 200 ms; long tasks < 50 ms during beats |
| Skim target | name, role, three proof numbers, Download CV and Email visible and clickable within 1 s of first paint on a 4× CPU-throttled phone |
| Concurrency | ≤ 24 animated nodes on mobile; no `filter` or layout animation |
| Offscreen | every loop and timer stops when out of view or when the tab is hidden |

### 14.2 Accessibility
- The stage is a `role="group"` with `aria-labelledby` and `stage.aria`. It is decorative support: every fact is real DOM text in the beat column. Case cards and chips are real links and buttons, ≥ 44 px, visible `:focus-visible`; tile and board glow follow focus as well as hover; Tab order is top bar, skip link, hero, quick card, beat columns, closing, footer.
- The sticky stage never traps focus and never blocks the wheel. The mobile tabs are a `role="tablist"` with arrow-key support.
- One polite live region announces `Downloaded` after the CV click. Download CV is a normal `<a download>` link, so it works without JS.
- Reduced motion: mascots still, desk fully assembled, no stroke-draw, no pulse, no autoplay; tabs and cards work.
- Contrast ≥ 4.5:1; accent and lamp colours are never the only carrier of meaning (the tile glow also changes tile outline; the board highlight also thickens its edge).
- Decorative art `aria-hidden`; mascot buttons have names ("Uul, press to read the greeting"). `lang="en"`.

### 14.3 Anti-slop checklist (for the reviewer)
AS-1 no buzzwords: checked in 12.6. AS-2 n/a (not UMKM). AS-3 no fake proof: real metrics only, placeholders for roles, education and the CV; "10M+ users" hidden until cleared; the "p95 < 1s" target keeps its "target" label. AS-4 specific CTAs: yes. Copy has no freelance-only pricing claims. AS-5 no live-demo CTA: none. AS-6 no purple/blue SaaS gradient, no three glass cards, no generic icon set: flat cool paper, custom Anatomy art, cards are plain white with hairlines. (The accent is blue, flat, used only for action; this is not the gradient the rule bans.) AS-7 own identity, no cross-links: yes; footer lists only GitHub, LinkedIn and email. AS-8 mascots on-model: gate in 8. AS-9 no scroll-jack, particles, parallax everywhere: none. AS-10 each animation has a job: the table's "why" column. AS-11 reduced motion, offscreen pause, keyboard, light mobile: yes per row. AS-12 no WebGL/3D: removed; none added.

### 14.4 Preflight additions
`scripts/preflight.sh` already fails on `[INSERT`, `[OWNER TO CONFIRM`, secrets, placeholders and local paths in `dist/`. Add:
- **CV approval gate (fails until the owner approves):** fail if `cv_approved` is not `true` in `content/cv/copy.yaml`; fail if `content/cv/cv.html` still contains `[OWNER TO CONFIRM` or `[INSERT`; fail if `static/cv/files/Syamsul-Huda-CV.pdf` is missing. Because a PDF is binary and the existing `grep -I` skips it, the marker check must also scan the **source** (`content/cv/cv.html`), not only `dist/`.
- Fail if any `*.draft.pdf` or `Syamsul-Huda-CV.draft.pdf` exists under `dist/`.
- Fail if `dist/index.html` contains a Download CV link whose target file is missing from `dist/`; fail if `dist/` contains the text `/bisnis`; fail if any `dist/index.html` reference points to a file that is not in `dist/`.
- Fail if the proof strip contains `10M+` while `hidden: true` is set on it in `site.yaml` (guards the NDA hold).

---

## 15. Self-contained build notes (for a fresh session)

- Start from `origin/main` (`8c3dc79` or later). Do not touch `static/bisnis/` (UMKM and Enterprise), `templates/bisnis/`, `content/bisnis/` or `cmd/build/bisnis.go`. Touch `cmd/build/main.go` in one place only (13.2).
- Read: this plan, `anti-slop-web`, `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md`, `assets/characters/googleai-master/2026-11-29-character-identity-trio/GUIDE.md`, and `static/bisnis/js/mascot.js` plus `static/bisnis/mascot-poses.json` (the proven pose machine to copy, not to reference).
- Anatomy: `anatomy/SKILL.md`, `references/craft.md`, `examples/desk-computer/` (closest). Build with `node scripts/desk-scene/build.mjs`, audit the geometry, run the line check to zero, zoom to 4× in the light theme (the site needs only light).
- Verification commands that already exist: `make check` (vet + build), `scripts/preflight.sh`, `scripts/check-identical.sh`. Browser checks with the gstack `/browse` skill (never the Chrome MCP tools). `scripts/qa-cv.mjs` is created from `scripts/qa-bisnis.mjs`; add a `skim` mode: at 390 px and 4× CPU throttle, assert the H1, proof strip, Download CV and Email are visible and clickable within 1 s of first paint and that no text node has an opacity animation.
- Never ship an `[INSERT ...]` or `[OWNER TO CONFIRM ...]` marker; the builder hides sections that depend on missing facts (experience, CV file) instead of showing them empty.
- Do not re-add: Three.js, WebGL, the signal SVG, freelance-only pricing or process claims, "10M+ users" before NDA clearance, cross-links to the other two sites.

---

## 16. Owner answers and the facts still needed

### 16.1 Answered (applied in revision 2)
Option A approved with the gate · hiring mode full-time and contract · CV draft requested (13.5) · experience will be sent · Three.js dropped, English only, p95 as a target, "10M+ users" hidden, WhatsApp and chat demo hidden, Zaff behind the desk on Uul's left.

### 16.2 Facts still needed from the owner (nothing below is invented; each is a marked slot)
**Needed to approve the CV and fill the shelf:**
1. **Experience, one entry per role:** job title, employer, city/country (optional), start and end month and year (or "present"), and 2–4 bullets of what you owned. Use only numbers you can show. Also say **which of the five projects belong to which role**, and whether "Indonesian e-grocery marketplace (under NDA)" is an employer or a client.
2. **Education:** degree, field, institution, years (or tell me to remove the section).
3. **Languages spoken and levels** (or remove the section).
4. **Contact line:** city/country and phone, or leave both out; confirm `syamsulhudauul.dev@gmail.com` is the address recruiters should use.
5. **NDA clearance:** may "10M+ users served by systems I build on" and the phrase "products serving millions of users" be published? Until yes, both stay out of the site and the CV.
6. **CV review:** read `content/cv/Syamsul-Huda-CV.draft.pdf` and reply "approved" or send changes (also: is two pages acceptable?). The Download CV button and the preflight gate wait for this.

**Optional, improves the recruiter read:**
7. Availability for full-time roles: start date or notice period, and whether you want to be remote-only (the hero currently says "remote · GMT+7").
8. Any measured number for the four case studies that have none (`mcp-grpc-bridge`, `vector-db-evaluation`, `multi-agent-trading-floor`, `arabic-indonesian-rag`), if one can be shown. Until then they show text only.
9. Poses: GOOGLEAI_MASTER credits are out (HTTP 402); the CV runs on existing poses and fallbacks until P0 (`uul-present`, `zaff-blink`, `zaff-cheer-ground`) arrives. Any change of priority?

---

## 17. Needs GOOGLEAI_MASTER (summary)

No new request beyond the queued P0/P1 set in `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md` section 7: P0 `uul-present`, `zaff-cheer-ground`, CPU `zaff-blink`; P1 optional `uul-work`, `uul-point-mid`, `zaff-think-mid`. Everything else (desk, props, tiles, glow, line art) is built in code. Until they arrive the fallbacks in 8.3 apply and the build prints which states are still stand-ins.
