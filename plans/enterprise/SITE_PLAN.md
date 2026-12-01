# Enterprise site plan: "Control room"

Site: https://syamsulhudauul.github.io/bisnis/enterprise/ (source today: `static/bisnis/enterprise/index.html` and `enterprise.css`; hero art `static/art/enterprise-hero.webp`).
Plan only. No site file is changed by this document. Branch base: `syamsulhudauul/umkm-site-build` at `e0e68d7` (Go builder pattern `renderBisnis` + `templates/bisnis/` + `content/bisnis/copy.yaml`, the placeholder guard in `scripts/preflight.sh`, the finished UMKM rebuild). The live Enterprise page was fetched and is byte-identical to the source in this branch.
Checked against `anti-slop-web` (rules cited as AS-n), format and lessons taken from `plans/umkm/SITE_PLAN.md`. Written in Mode 3 (Autonomous) from the approved concept "Control room".

---

## 0. Decisions and assumptions (read first)

### 0.0 Owner decisions, 2026-12-01 (these override anything below that disagrees)

1. **Look:** Option A "Control room, dark stage" is approved, still subject to the static-composite gate (section 15, step 3). If the composite is rejected, fall back to Option B.
2. **Rate:** the page says "Rate on request, billed per hour." (ID: "Tarif sesuai permintaan, dihitung per jam."). No number, no minimum, no free session. `pricing.rate` and the `bill.rate` line are removed; the rate placeholder is gone. Supersedes 12.8 and 17.1 item 1.
3. **Language:** English first, Indonesian through the toggle, exactly as section 5.
4. **FAQ facts** (owner reviews them at the review batch; they are not marked as placeholders). Four answers are added to the FAQ, EN and ID, with natural Indonesian ("Anda"):
   - *Where does our data go?* "Your data stays in systems you control wherever possible. We choose model providers and settings together, preferring options that do not train on your data, and follow your retention rules. Working copies I hold are deleted when the project ends, and I confirm when that's done."
   - *Can you sign an NDA?* "Yes. I'm happy to sign your NDA before seeing any data or internal documents."
   - *How long does a first pilot take?* "A first pilot workflow usually takes 2–4 weeks. We agree on scope and a firm timeline after the discovery session."
   - *How do you work?* "Remote-first from Indonesia, overlapping with Asia-Pacific working hours. On-site sessions can be arranged."
   The FAQ therefore has ten items (the six in 12.7 plus these four). The `pending:` list shrinks to nothing and is removed; 12.10 is superseded, except that the proof list stays empty.
5. **Engineering work:** left out. `work: []`, S4 is not rendered (the template stays behind `{{ if .Work }}`). The proof list is empty and S5 is hidden. Supersedes 0.2 item 4, 12.4 and 17.3.
6. **Contact:** email only. Wann's speech bubbles are short and factual (section 6.4 and 12.2 stand). The glass-cube hero image is retired into `archive/bisnis-enterprise-2026-12/` (moved, not deleted). The example request stays "a refund above the auto-approve limit".

7. **Zaff** may appear on the Enterprise site as a cameo with Uul on the cream contact card (S8), never on the deep-green stage. Small, quiet role: idle breath, a cheer on the CTA click. It must not upstage Uul or Wann. Supersedes the casting table's "Zaff: not on this site" and the S8 description below, which now reads: Uul and Zaff on one widened cream card (Zaff waist crop left, bottoms aligned), Wann beside it on the band.
8. **Pose art:** Wann `block`, `approve`, `rest`, `present` stay on idle stand-ins (no new art soon); the faint grain on `greet`, `point`, `hold` is accepted for launch.

Pose art status: the Wann package `2026-12-01-enterprise-wann-poses` delivered `idle, blink, greet-1, greet-2, point, hold, inspect, mark`. `block, approve, rest, present` are missing until credits return and are flagged `fallback: true` in `mascot-poses.json`.

### 0.1 Binding owner rules (from the brief)

| # | Rule | Where it lands |
|---|---|---|
| 1 | Separate site. **No link to UMKM (`/bisnis/`) or the CV (`/`)**, in nav, footer, copy, JSON, sitemap-visible text or alt text. | S0, S9, guard in 13.5 |
| 2 | **No fake proof.** No real clients yet. A proof section exists in the template but renders nothing while its list is empty. | S5, 13.3 |
| 3 | **No free-consultation claim**, in any wording ("free", "gratis", "no obligation", "complimentary", "first call on us"). Consulting is billed per hour. | copy 12, guard in 13.5 |
| 4 | The UMKM promo (Rp250.000/jam) does **not** apply. **The Enterprise hourly rate is undecided** and stays a marked placeholder that cannot reach `dist/`. | 12.8, 13.3 |
| 5 | No WebGL / 3D. SVG, CSS, sprites, Lottie, WebM only. | section 8 |
| 6 | Keep reduced motion, offscreen pause, keyboard support, light mobile weight. | sections 11, 14 |
| 7 | **Wann leads. Uul can appear as the consultant.** | section 7 |
| 8 | Concept: "Control room". Playful but calmer and more precise than UMKM, eased and measured motion, never bouncy, Wann reacts with small precise gestures; system pulls apart into an exploded line-art view; Keffi-style stacked service cards. | sections 4, 6, 11 |

### 0.2 Assumptions I made (can be overturned; owner questions in section 17)

1. **English-first, Indonesian supported** (justification in section 5). This reverses today's ID-default.
2. **The primary action stays email** (`mailto:syamsulhudauul.dev@gmail.com`, the address already live), now with a structured prefilled brief. No form (the site is static and has no backend), no WhatsApp on this site.
3. **No client-facing price anywhere** until the owner sets one (rate line is data-driven and absent by default).
4. **The three technical case-study abstracts stay**, relabelled as engineering work and stripped of anything client-like, behind a data list that can be emptied. Whether the NDA allows even these abstracts is an open question (17.3).
5. **No GSAP, Rive, Lottie, WebM in v1.** Scroll scrub is ~1 KB of hand-written JS plus CSS custom properties. GSAP has a written trigger and a separate lazy budget (section 8). The brief says "CSS/GSAP": CSS first, GSAP only if proven necessary.
6. **Wann always sits on deep green** (the stage or a round medallion), **Uul always sits on paper.** Measured reasons in 7.1.
7. **UMKM page, UMKM assets and the builder code path for UMKM are not touched.** Enterprise gets its own builder file, templates, content file, CSS, JS and art folder instead of refactoring shared code (13.2).
8. **The concept name "Control room" is internal.** It is not shown as a heading; the page speaks about systems, not metaphors.

---

## 1. What exists today (keep / replace)

Live page checked for CTA, copy, tokens, assets:

| Item | Where | Verdict |
|---|---|---|
| URL `/bisnis/enterprise/`, `<link rel=canonical>`, sitemap entry (`cmd/build/main.go:405`) | page + builder | **Keep.** |
| **CTA**: hero primary "Bahas kebutuhan integrasi" is an in-page anchor to `#contact`; the only real action is `mailto:syamsulhudauul.dev@gmail.com` ("Kirim brief lewat email") with no prefilled subject or body | `index.html` | **Keep the channel (email).** Make the hero CTA the action itself, with a prefilled structured brief. |
| **Copy** (ID default, EN second, inline `copy{}` object + `data-copy`, `preferred_lang` in localStorage): H1 "Integrasi AI untuk sistem yang sudah berjalan", lede "Mulai dari satu alur yang bisa diuji...", 4-line integration design, 3 scope cards, 3 case-study cards, contact brief | `index.html` | **Keep the substance and the tone** (plain, specific, no buzzwords). Reuse the 4 integration steps as the request path of the scene. Move strings to one data file; pre-render **English** into the HTML (today the page is ID-default and JS-filled: with JS off, `data-copy` text is the ID source only and there is no English at all). Keep the toggle behaviour and the `preferred_lang` key. |
| **Tokens** (authoritative, from `enterprise.css`): `--bg #fbf8ef`, `--line #d9ded1`, `--accent #25644f`, `--text #15362f`, `--muted #435d55`, kicker `#116b48`, focus ring `#ad7225`, active locale button `#17382b`, hero card `#f9f8ec` / border `#bdd2bd`, scope card gradient `#fffdf5 → #f0f4e8`, contact gradient `#edf3e2 → #faeac6`, radii 14 / 20 / 26 px | `enterprise.css` | **Keep the palette family** (paper cream + greens). Promote `#17382b` from "one button" to the stage colour, and bring back gold `#F5D38B` (from the earlier palette, now only dead rules `.architecture figcaption`) as the single signal colour. See section 10. |
| **Hero art**: `enterprise-hero.webp` 1408x768, 69 KB, a glass-cube lattice with gold filaments on deep green | `static/art/` | **Replace.** It is a generic "glowing cubes" render that carries no information and no character. Retire into `archive/bisnis-enterprise-2026-12/` (moved, not deleted, and re-grep references first). |
| **Layout**: 2-col hero, 3-col card grids, `border-radius` 14/20/26, `.architecture` dark-gradient figure (overridden to light) | `enterprise.css` | **Replace** with the structure in section 4. Radii get tighter (precise, not pillowy). |
| **Coupling**: the page loads `/static/style.css`, the **CV stylesheet** (topbar, `.btn`, `.mark`, body background gradients, `--maxw`) | `index.html:8` | **Break it.** Own `css/base.css`; Enterprise must not break if the CV is restyled and must not inherit its look (AS-7). |
| **Topbar mark** "Syamsul Huda (Uul)" | `index.html` | **Change** to "Syamsul Huda" with the Wann medallion (Wann leads here). |
| **No `<meta name=description>`, no OG tags, no structured metadata** | `index.html` | **Add** (EN description, `og:title`, `og:description`, `og:image` = a static poster). |
| **Case studies** (commerce assistant, gRPC-to-MCP bridge, vector DB comparison) | `index.html` | **Keep as "engineering work"** (abstracts only, no names, no metrics, no client words); data-driven and hideable. They are not proof (17.3). |
| **Mascots**: none on the page today | | **Add** Wann (lead) and Uul (consultant). |
| **Locale toggle** (`aria-pressed`, `lang` update, try/catch on storage) | inline script | **Keep behaviour.** Extract to `js/core.js`. |

Archive on cut-over (never served, never linked): `archive/bisnis-enterprise-2026-12/{README.md, legacy/index.html, legacy/enterprise.css, art/enterprise-hero.webp}`.

---

## 2. Positioning and the above-the-fold hook

**Position.** Syamsul builds AI into the systems a company already runs, and starts with the unglamorous part: where the data lives, who may touch it, how a result is checked, who stays in charge. One workflow your team can test, not a platform pitch.

**One-sentence value proposition.** Connect AI to the systems you already run, one testable workflow at a time, with permissions, logs and a human review step designed in from the first day.

**Hook (hero), EN first:**
- Kicker: `Enterprise`
- H1: `Connect AI to the systems you already run.`
- Sub: `Most of the work is not the model. It is the data sources, permissions and review steps around it. I map those first, then connect one workflow your team can test.`
- Primary CTA: `Email a technical brief` (opens a prefilled structured email)
- Secondary: `See a system pulled apart` (scrolls to the scene)
- Wann (hero stage, one line, once): `Scroll. I'll take one apart.`

Why this hook: it names the buyer's real worry (integration and control, not "AI") in the first line and promises something specific (a mapped, testable workflow). The live H1 says the same thing in nine words; the new one is shorter, active and drops the clause the audience already knows ("integrate" is the vague verb; "connect to the systems you already run" is the concrete one).

---

## 3. Audience and the one conversion goal

- **Audience A, operations leaders** (heads of ops, support, finance ops, logistics): own a process with queues, SLAs and exceptions. Want to know: what exactly gets automated, who approves, what do I see when it goes wrong. Skim; trust diagrams and lists over adjectives.
- **Audience B, IT / platform / security reviewers**: own access, audit and integration. Read the layer descriptions and the FAQ for identity, logging, data location. Will email a technical contact only if the page shows the author thinks about their constraints first.
- **Audience C, business sponsors** (director, COO): need two sentences and a reason to forward the page to A and B. The scene and the layer cards are the forwarding material.
- **Devices:** desktop first for A/B/C (laptop at a desk, often in a meeting), but phones get a real experience (forwarded links open on phones). 1440 / 1100 / 768 / 390.
- **One conversion goal:** send a technical brief by email. Nothing else competes (no form, no chat widget, no second contact channel, no newsletter).
- **Language:** English default, Indonesian one click away (section 5).

---

## 4. Information architecture and section wireframes

Single page, one scroll. Anchors: `#top`, `#system`, `#services`, `#work`, `#how`, `#faq`, `#contact`.

```
S0  Nav        Wann medallion + "Syamsul Huda" · System · Services · How we work · FAQ · EN/ID · [Email a brief]
S1  Hero       copy left · dark stage right: assembled cabinet (poster) + Wann
S2  System     "What a company system is made of": sticky stage, cabinet pulls apart into 5 layers (the star)
S3  Services   4 stacked cards with line-art (Keffi style)
S4  Work       3 engineering-work cards (data-driven; hidden when empty)
S5  Proof      reserved slot, renders only when proof list is non-empty
S6  How        4 steps on a rail (Brief → Map → Pilot one workflow → Hand over) + how consulting is billed
S7  FAQ        6 native <details>
S8  Contact    deep band: "Send the brief" + Uul (consultant) points at the button, Wann beside
S9  Footer     © line + plain-text email. No links to other sites.
```

### S0 Nav
56 px, sticky, hairline border. Left: Wann medallion (32 px deep-green circle with Wann head crop `wann-mark`) + "Syamsul Huda" (no "Uul" label). Links: System, Services, How we work, FAQ. EN/ID toggle (`aria-pressed`). Right: compact pill `Email a brief` (same mailto as the hero). Mobile (≤ 760 px): brand + toggle + pill on row one, links on a horizontally scrollable row two (as the live page wraps today). Skip link `Skip to content`.

### S1 Hero
```
┌────────────────────────────────────────────────────────────────┐
│ Enterprise                         ┌───────── deep stage ────────┐ │
│ H1  Connect AI to the              │   (  Wann  )   ▭ tier 5      │ │
│     systems you already run.       │                ▭ tier 4      │ │
│ sub (3 lines)                      │                ▭ tier 3      │ │
│ [Email a technical brief] [See..]  │                ▭ tier 2      │ │
│ "Illustrative design, no client…"  │                ▭ tier 1  ·   │ │
│                                    └─────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```
The stage is a **poster** of the assembled cabinet (WebP rendered from the scene SVG at build, ≤ 35 KB) plus Wann in `idle` with a soft floor ellipse. The poster is the LCP candidate along with the H1; its box has a reserved `aspect-ratio` so CLS is 0. Cross-fade to the live scene happens in S2 (6.5). Mobile: copy first, stage below, CTA visible without scrolling past the stage.

### S2 System (the star): "What a company system is made of"
Full-bleed deep-green band. Desktop: a **sticky stage** inside a track about 260 vh tall (native `position: sticky`, native scroll, the wheel is never intercepted); the left column holds the beat text, the right the cabinet.

```
┌ deep band ──────────────────────────────────────────────────────────┐
│ kicker: Illustrative example                                        │
│ H2: What a company system is made of                                │
│ ┌ beat text ─────────┐  ┌ stage (sticky) ───────────────────────┐   │
│ │ 1 Assembled        │  │   (Wann)   ▭──── People        [5]    │   │
│ │ 2 Pulled apart     │  │            ▭──── Dashboard     [4]    │   │
│ │ 3 Follow a request │  │            ▭──── Automation/AI [3]    │   │
│ │ 4 Start with one   │  │            ▭──── Integration   [2]    │   │
│ │ [Pull apart] [Try  │  │            ▭──── Sources       [1]    │   │
│ │  a request] [Try a │  └────────────────────────────────────────┘   │
│ │  denied request]   │  layer chips = real <button>s, leader ends on │
│ └────────────────────┘  a dot on the layer edge                      │
└─────────────────────────────────────────────────────────────────────┘
```

Contract (all real `<button>`s, ≥ 44 px, visible focus ring, same result from keyboard, pointer and touch):
- **Scroll** scrubs `explode` from 0 to 1 over the first half of the track (eased, smoothed), then the second half plays the request trace in steps. Beat text follows the stage (active beat highlighted, others at 55%).
- **Layer chips** (1 Sources … 5 People): focus a layer (it lifts a further 6 px, others dim to 70%, a card opens in the text column: what we check here). Arrow keys move between chips.
- **Try a request**: a gold token enters at the gateway and rides the spine through the layers; Wann reacts at each stop (6.4). **Try a denied request** takes the other route: gate closes, logged, person notified.
- **Pull apart / Put back together** toggles `explode` directly (used on mobile and by keyboard users who do not want to scroll).
- **Mobile (≤ 760 px):** no pinned track. The stage is a normal block (`aspect-ratio 4 / 5`); it explodes once when ≥ 50% visible, then five layer tabs and the two request buttons drive it. Same state module. (Cheaper than a long pinned scrub on a phone, and kinder to thumbs.)

Why a cabinet: the Anatomy rule is "the object is the explanation". A "system diagram" of five slabs reads as nothing. A tall, well-made switchgear-style cabinet (patch panel, gate barrier, rule-card rack, log printer, approval tray) is something an ops or IT reader recognises, and what pulls apart is exactly what the page is about: tiers they own, with the spine (the one path a request takes) running through all of them.

### S3 Services (stacked cards, Keffi style)
Four cards in native `position: sticky` layers (each pins at `top: calc(72px + n * 14px)`; the previous scales to 0.975 and dims to 88% as the next slides over). Each: a flat **line-art spot drawing** (inline SVG, one stroke weight, deep green stroke, one gold signal element), title, 2 sentences, a small "What this covers" list of 3 items, and a text link `Email about this` (mailto with the card topic in the subject). Desktop two columns inside the card (art left, text right); mobile stacked, **no sticky stacking on mobile** (plain list).

Cards (EN): Integration mapping · Search and internal assistants · Evaluation and guardrails · Operations and handover. Each drawing is a close-up of one layer of the cabinet (patch panel, rule rack, dashboard, approval tray), so the cards read as "zooming into the system you just saw".

### S4 Engineering work
Three plain cards (title, 2 lines, tech tags). Section is labelled `Engineering work behind this approach`, not "case studies" or "clients". No logos, no metrics, no company words. Data list `work:`; when empty the section is not rendered.

### S5 Proof (reserved, hidden while empty)
`templates/enterprise/05-proof.html` behind `{{ if .Proof }}` exactly like `04-proof.html` for UMKM. Real entries only (13.3).

### S6 How we work
Four numbered steps on a horizontal rail (mobile vertical); a hairline between them draws once on enter. Under it, **Billing** line: `Consulting is billed per hour.` plus the rate **only when `pricing.rate` is set** (12.8).

### S7 FAQ
Native `<details>`/`<summary>`. Six questions (12.9). Facts the owner has not given are not on the page (they live in `pending:`).

### S8 Contact
Deep band. Left: heading, a short "what to put in the brief" list, the mailto button, the plain-text address. Right: **Uul** (consultant) on a cream card, in `point` toward the button; **Wann** beside the card on the band holding the gold token (`hold`). On enter, Uul `idle → point` once and the button gets a single 400 ms emphasis (opacity/outline ring, no bounce).

### S9 Footer
`© 2026 Syamsul Huda` and the plain-text email (not a link to another site). Nothing else.

---

## 5. Language decision: English first, Indonesian supported

**Decision:** the HTML is **pre-rendered in English**; Indonesian ships as embedded JSON and is shown (a) when the visitor clicks `ID`, (b) when `localStorage.preferred_lang === 'id'` (same key as today and as the UMKM page, so a visitor who chose Indonesian once keeps it), or (c) when there is no stored choice and `navigator.language` starts with `id`.

Why:
1. **The words that carry the meaning are English already.** API, identity, SSO, audit log, retrieval, evaluation, guardrails, MCP: Indonesian enterprise IT teams use them untranslated. Translating them (the live ID copy does: "Pencarian dan asisten internal", "jejak yang dibutuhkan") adds friction for exactly the reviewer who reads closest.
2. **Larger companies forward links** to regional and global colleagues, vendors and procurement. An English default survives forwarding; an Indonesian default does not.
3. **Crawlers and no-JS readers** get complete English content (today they get Indonesian only, and the English exists only in a JS object).
4. **Indonesian leaders are not lost:** the browser-language rule shows them Indonesian on first visit without a click, and the toggle stays in the nav. Indonesian copy is written natively (formal-friendly "Anda", "saya"), not machine-translated, so it reads as a first-class version.
5. **Cost of the reversal is small:** one early inline script that swaps text before first paint when the preferred language is `id` (about 0.4 KB). The risk is a brief flash for Indonesian-first visitors; the swap runs synchronously at the end of `<body>` before the stage mounts, and the QA script checks that CLS stays 0 across the swap.

This differs from UMKM (casual Indonesian first for middle-aged owners and Gen Z) on purpose: different audience, different identity (AS-7).

Tone in both languages: professional but human. First person singular ("I"/"saya") because one person does the work; short sentences; concrete nouns (permissions, logs, approvals); an example before an abstraction; no metaphors about "journeys", "ecosystems", "synergy".

---

## 6. The control-room scene (S2) in detail

### 6.1 The object and the honest Anatomy cost

Read: `anatomy/SKILL.md` (object-is-the-explanation, parts list, painter's order, audit, 4x zoom pass, reduced-motion, kit rules for exploded views and pipes). Closest examples: `arcade-cabinet` (Hero, ~240 solids, side panel off) and `raptor-engine` (comes apart into 11 assemblies with staggered springs and an audit that proves clearance at rest, apart and in every replayed frame).

**What moves and what it means (one sentence):** a tall five-tier cabinet pulls apart tier by tier, and the single spine that runs through all tiers telescopes open, which shows that the system is five things you own connected by one controlled path.

**Size tier: Hero** (SKILL: Figure 40-80 parts, Hero 80-150, a few hours). Target **~120 solids** (table 6.2). Honest effort: **10-14 h** for the SVG build, audit and 4x passes, plus **3-4 h** to wire states and anchors. This is heavier than the UMKM counter (80 solids, 4-6 h) because the explode has to be audited.

**Decisions that keep the cost down:**
- **Vertical explode only.** Tiers translate along screen-y; the cabinet is built bottom to top, so DOM order **is** the painter's order at every `explode` value and **no per-frame depth re-sort is needed** (the raptor needs one because its assemblies move in 3D). The audit then only needs rest, fully apart and ~6 sampled frames.
- **The spine is the only line that crosses tiers.** It is a straight vertical conduit cut into per-tier segments with flange gaps, so when tiers separate the segments stay on one axis and telescope; no cable has to bend around a solid mid-explode. Tier-internal cords (patch cords, printer lead) are short and stay inside their tier.
- **Words out of the drawing.** Layer names, numbers and the request text are HTML overlay nodes placed from `anchors.json`; leaders end on a terminal dot on a layer edge (Anatomy: "lines resolve"). At most one tiny engraved plate on the cabinet, blank.
- **Dark theme is native.** Anatomy's default is a monochrome dark card, close to a control room, so the re-tone is small: deep green ramp for the four shading tones, cream strokes (weight 0.7-0.8), gold as the one `lit` colour (the spine token and the active lamp), mint as the second accent (Wann's colour, used on status lamps and the gate's open state).

**Weight:** desk-computer example: 85 solids = 47 KB gz, so 120 solids ≈ 65-70 KB gz. **Cap: 80 KB gz** for the scene SVG (lazy). If the first build is over, drop to ~95 solids (≈ 52 KB): remove the second DB drum, the third dial, three rule cards, the spare stool.

**Trap 1, mixed media.** A vector iso cabinet plus a clay Wann can look pasted. Mitigations: Wann stands on the stage floor with a flat blurred ellipse shadow (CSS, not on the cutout), shares the cabinet's key-light direction (upper left), cabinet outlines stay low-contrast (cream at 55% on the dark ramp), a 3% shared grain overlay on stage + Wann. **Gate:** static composite approved before any motion (section 15, step 3). Fallback: Option B (section 9).

**Trap 2, build tool.** Anatomy is a Node tool; the repo has no npm build for the site. It runs **at authoring time only** under `scripts/control-scene/` (vendored kit copy, MIT), and its output (`control-room.svg`, `anchors.json`, `poster-assembled.webp`) is committed. CI and Pages never run Node.

**Trap 3, the kit's card chrome.** Drop `Fig n`, mono labels and the framed card; the stage is the card.

**No WebGL** (AS-12, owner rule). The Anatomy shader option is unused.

### 6.2 Parts list (~120 solids; each part sits on another part)

| Tier / zone | Parts |
|---|---|
| **Frame and spine (~16)** | plinth on 4 feet with a soft halo; 4 corner posts; 5 tier plates with bevelled edges; 5 tier rail bars; blank label plate (3 rule lines); vent slots; **spine**: 5 conduit segments with 4 flange pairs and brackets |
| **1 Sources (~22)** | 2 database drums (stacked cylinders with 3 bands and a cap each); a filing drawer with 6 sheets and 3 tab dividers; a spreadsheet slab with grid ticks and one corner clip; an API socket strip with 4 sockets; 3 SaaS cartridges with blank labels; power stub |
| **2 Integration (~22)** | patch panel with 12 jacks; 6 patch plugs and 3 short cords; **gateway**: post, hinge, barrier arm, key-card reader with slot and a status lamp (mint open / gold hold); router box with 4 ports; a key ring with 3 scope keys hanging on a hook |
| **3 Automation and AI (~22)** | rotary selector (3 positions, knurled knob, tick ring); rule-card rack with 6 cards; sealed analyst module (body, window with fine ticks, 2 screws, vent); hand-off lever with a quadrant plate; sorting chute with 2 outputs; review tray |
| **4 Dashboard (~20)** | monitor (bezel, stand, **screen plane** drawn in the plane of the front with 5 bars and a trend line); log printer (body, roller, feed slot, paper strip with 6 rows, one row mark slot); 3 gauge dials with needles; 3 indicator lamps |
| **5 People (~18)** | 3 stools at 3 desk stations; approval tray (in / out); stamp (handle, body, ink pad); 3 blank nameplates; a desk lamp (turns gold when a case arrives); 2 folders |
| **Detail passes** | screws on every bracket plate, seams, ruler ticks on tier rails, 4x zoom pass over every region per the Anatomy skill |

`anchors.json` (viewBox units): `layer[1..5]` (rect + edge dot), `label[1..5]`, `spine[0..5]` (stop positions), `gate`, `tokenStart`, `tokenPark`, `logRow`, `approveTray`, `deskLamp`, `wannStand`, `wannHold`, `explodeOffset[1..5]`.

### 6.3 The truth model: one request, five stops

Everything the stage shows comes from a small pure module (`control.model.js`, unit-testable in Node, same idea as `scripts/test-counter-model.mjs`). The request path is the page's own live copy turned into motion: *request from an application or staff member → check permissions and permitted actions → retrieve data from a catalogue, documents or an API → log the result and route exceptions for review*.

```
request (illustrative): "Refund above the auto-approve limit"   // tagged Example everywhere
variant ok:      gate:allow → sources:fetch order record → ai:draft, flagged "needs review" → dashboard:log run → people:approver sees the case
variant denied:  gate:deny  (no data fetched) → dashboard:log denied → people:owner notified
state:   assembled → apart → tracing(variant, step) → focus(layer)
derived: spinePosition, tierOffsets[], activeLamp, tokenVisible, mascotState(wann)
rules:   scroll sets target explode; display value follows with exponential smoothing (tau 140 ms)
         trace can start only when explode > 0.9 (it auto-pulls-apart first if pressed earlier)
         focus(layer) is independent of explode; reset returns to assembled
```

No number on the stage is a statistic. The only counts are step numbers (1-5) and the number of log rows, which come from `trace.steps.length`.

### 6.4 Wann's gestures on the stage

Wann stands at stage left on a floor ellipse (hover-float is a CSS translate, 2 px / 4.5 s, not a baked loop). Gestures are pose swaps (crossfade 120-160 ms over an always-opaque base, as the UMKM sprite machine does), rotation ≤ 2°, settle ≤ 120 ms, never an overshoot.

| Moment | Pose | Gesture |
|---|---|---|
| Hero, load | `idle` → `greet` (2 frames) → `idle` | one small wave, three beats max, then still |
| Pull apart starts | `point` | gloves toward the tiers as they separate |
| Layer focused | `inspect` | leans toward the layer, bar eyes shorten; returns after 2.4 s |
| Trace, token enters | `hold` → release | token drops from Wann's gloves into the gateway |
| Trace, gate allows | `idle` | steady |
| Trace, **denied** | `block` | one glove up, flat palm toward the gate |
| Trace, case reaches people | `approve` | small nod, glove up once |
| End of scene / contact | `rest` | eyes half-height, antennae lowered a few degrees |

Speech is short text bubbles (HTML, not baked), one per beat, from copy (12.4).

### 6.5 Hero poster to live scene hand-off

The hero shows the assembled cabinet as a **poster** WebP; the scene SVG is fetched after load (`requestIdleCallback`, low priority) and mounted in S2 in the same viewBox and the same position, then the poster cross-fades out (120 ms) once the SVG is decoded. If the SVG fails or is slow, the poster stays, layer chips and cards still work (their text is in the DOM). No layout shift: both live in the same `aspect-ratio` box.

---

## 7. Mascot casting

| Mascot | Role | Where | States |
|---|---|---|---|
| **Wann** (robot: side antennae with mint ear discs, thick mint collar, mint chest plate with one round button, black-warm visor with **two vertical bar eyes and no mouth**, mint gloves and hover ring, body warm white `#F3EFE4`, no legs) | **The lead and guide.** Greets, narrates the system, reacts to the request, holds the token | S1, S2, S6 (small), S8 | `idle blink greet point inspect hold block approve rest` |
| **Uul** (navy hoodie `#3F4863`, friendly) | **The consultant.** Appears when the page turns from "how the system works" to "work with me" | S8 (and an optional small peek in S6 step 1) | `idle point relief` (all exist) |
| **Zaff** (added 2026-12-01 by owner decision) | **Quiet cameo.** Sits on the cream contact card, left of Uul, never on the deep stage where Wann leads, never in the hero or S2. | S8 only | `idle` (slow breath, no blink), `cheer` once when the contact CTA is clicked. Uses the existing waist crops `zaff-idle-waist`, `zaff-cheer-waist` (704x300, subject centred, chin-anchored cheer) from `2026-12-01-umkm-counter-poses/zaff/`; `think` and `greet` exist but are not used. |

On-model rules (AS-8): Wann's identity is silhouette, then face, then palette, then details (from the trio `GUIDE.md`): two side antennae with discs, thick mint collar, button chest plate, bar eyes, **no mouth, no grille, no cat ears**; proportions head ≈ 45%, arms ≈ 25%, ring ≈ 8%. Uul's proportions as UMKM (head ≈ 38%). Reject ghosting, pink or coloured matte, rough cut-outs, jumping proportions, pops between frames.

### 7.1 Placement rules from measurement

- **Wann on paper does not work:** body `#F3EFE4` on page `#FBF8EF` is **1.08:1**. Wann on deep green `#17382B` is **11.2:1**, mint `#A2D5B3` on deep green is 7.8:1. So **Wann always sits on deep green** (the stage, the contact band, or a deep medallion circle in the nav and small peeks). Never bare on paper.
- **Uul on deep green does not work either** (navy hoodie on deep green is about 1.3:1 by luminance). **Uul always sits on paper or on a cream card**, which is why S8's Uul stands on a cream card inside the deep band.

### 7.2 Asset list

**Exists (reuse, no new work):**
- Wann stills with transparent matte on 321x413: `assets/characters/googleai-master/2026-11-29-character-identity-trio/wann/wann-hover-{1..4}.png` (bbox 293x387, alpha verified) and `hero/wann-hero-idle.webp` (234x307, alpha verified). Source for `idle` (needs re-registration to the new canvas, below).
- `wann/wann-hover-loop.webp` (60 KB, 4 frames) exists but is **not used**: CSS float on a still is cheaper and calmer.
- Uul poses (registered, `276x320`, baseline 313): `static/art/umkm/uul-{idle,closed,grin,point,relief,worry}.webp` and `-waist` crops (11-15 KB each), plus the poses in `static/bisnis/mascot-poses.json`. Enterprise copies the files it uses into `static/art/enterprise/uul/` (own folder, no cross-reference to the UMKM site's art path).
- Registration and verification tooling in the package `googleai-master/2026-12-01-umkm-counter-poses/source/` (`register-pose`, `verify-identity`, `make-frames`) and its `VERIFY.md` format.

**Does not exist and is needed:**

| # | Asset | Who | Notes |
|---|---|---|---|
| 1 | Wann pose set P0 (idle re-registered, blink, greet x2, point, hold, inspect, block) | **GOOGLEAI_MASTER** | Request in section 18. The existing blink PNGs are opaque cream (alpha 255 everywhere), so no usable transparent blink exists. |
| 2 | Wann pose set P1 (present, approve, rest, mark crop) | **GOOGLEAI_MASTER** | Same request, lower priority. |
| 3 | Wann clean visor base + eye geometry (experiment) | **GOOGLEAI_MASTER** | Optional: lets bar eyes (blink, squint, look) be drawn as SVG on a still body, cutting poses and weight. Approve at 2x before extending. |
| 4 | Optional Uul `present` / `listen` | **GOOGLEAI_MASTER** | P2. The build runs on `idle`/`point`/`relief` without them. |
| 5 | Control-room scene SVG, `anchors.json`, poster WebP | **Builder session using the Anatomy skill** (`scripts/control-scene/`) | ~120 solids, section 6. |
| 6 | Token, layer chips, leaders, speech bubbles, step markers | **Builder session** (inline SVG/CSS) | No raster. |
| 7 | 4 service-card line drawings, 4 step glyphs | **Builder session** (hand-written inline SVG, one stroke weight) | No GOOGLEAI needed. |
| 8 | Display font subset | **Builder session** | Self-host WOFF2 latin subset, OFL; verify size at build (cap 28 KB, else system stack). |
| 9 | Static OG image | **Builder session** | Render the poster + H1 at 1200x630 at build. |

### 7.3 Fallback poses and the swap procedure (reuse the UMKM lesson)

The build **does not wait** for new art. It runs on existing stills with overlays, and swaps real poses in with no code change, using the same mechanism as the UMKM page: one map file `static/bisnis/enterprise/mascot-poses.json` (`{ "wann": { "point": { "src": "...", "fallback": true, "overlay": "arrow" } } }`), a build report of states still on a fallback (copy `reportFallbackPoses()` into `cmd/build/enterprise.go`), and acceptance only after `verify-identity` passes plus a 1x and 2x visual read.

| State | Fallback now | Real asset when delivered |
|---|---|---|
| Wann `idle` | `wann-hero-idle.webp` (234x307, scaled in CSS) | `idle` on the new canvas |
| Wann `blink` | none (skip blink; CSS float only) | `blink` |
| Wann `greet` | `idle` + 2° nod via CSS | `greet-1`, `greet-2` |
| Wann `point` | `idle` + overlay hairline arrow toward the tiers | `point` |
| Wann `inspect` | `idle` + 3° tilt + overlay scan line over the visor edge | `inspect` |
| Wann `hold` | `idle` + token overlay at `wannHold` | `hold` |
| Wann `block` | `idle` + overlay stop bar at the gate | `block` |
| Wann `approve`, `rest` | `idle` | real poses |
| Uul | existing set, no fallback needed | optional `present`, `listen` |

Registration convention carried over from UMKM (so the new poses need no CSS offset): one fixed canvas and one fixed anchor per character, head width within 2% of `idle`, top y ≥ 0 so antennae and arms are not clipped, colour ΔE < 8 against `idle`, matte without `--neutral` (it shifted skin tones on Uul `point`), no pink fringe.

---

## 8. Asset-mix decisions

| Tool | Decision | Why |
|---|---|---|
| **Anatomy isometric line-art SVG** | **Use** for the exploded cabinet | The concept; fits the skill (solid shading, audit, calm motion, reduced-motion still). Cost in 6.1. |
| **Hand-written flat line-art SVG** | **Use** for the 4 service-card drawings and 4 step glyphs | One stroke weight, cheap, matches the cabinet's linework without needing Anatomy. |
| **Pose-sprite state machine (own JS, forked from the UMKM `mascot.js` idea)** | **Use** for Wann and Uul | Proven approach, ~3 KB. **Forked into `enterprise/js/`, not shared**, so a UMKM change cannot break this site (AS-7). |
| **CSS custom properties + rAF scroll scrub + native sticky** | **Use** for the explode and for service-card stacking | ~1 KB JS. `--explode` (0-1) drives per-tier `translateY` through `calc()`, smoothed exponentially. |
| **WAAPI (token travel, step transitions)** | **Use** | No dependency; transform/opacity only. |
| **GSAP (+ ScrollTrigger)** | **Not in v1; gate written down** | CSS + WAAPI cover the scrub and the trace. Add GSAP core (about 27 KB gz, verify at build) **lazily inside the scene chunk only if** the trace grows past ~6 coordinated tracks or WAAPI cannot express a needed sequence; budget +30 KB, needs owner nod. |
| **Rive** | **Not in v1** | `.riv` is authored in the Rive editor (an agent session cannot produce it) and Wann's clay raster would need a mesh rig to look right; pose swaps are enough for "small precise gestures". State names already map 1:1 to a state machine if it is ever commissioned. |
| **Lottie / dotLottie** | **Not in v1** | The only small loops (lamp pulse, token glow) are SVG/CSS. |
| **WebM** | **Not in v1** | Alpha WebM is not portable to Safari without HEVC-with-alpha; none needed. |
| **WebGL / 3D** | **Never** | Owner removed it (AS-12). |

Reference mapping: Keffi Studio stacked service cards = S3; Keffi's exploded object drawings = S2; the Anatomy raptor and arcade-cabinet examples = the explode and audit method.

---

## 9. Art-direction options (2-3, recommendation, approval gate)

### Option A: "Control room, dark stage" (recommended)
Paper cream page (`#FBF8EF`), calm and light for reading. **One deep-green stage** (`#17382B`) holds the hero stage, the S2 scene and the contact band: that is where Wann lives. Cabinet drawn as Anatomy solids in a deep-green ramp with cream linework, gold as the single lit element (the token path, the active lamp), mint for status. Service cards stay on paper with deep-green line-art and one gold detail. Radii small (6-12 px), hairlines, tick-mark details, tabular labels: precise, not pillowy.

```
 paper ───────────────────────────────────────────────
  H1 / sub / [CTA]            ┌ deep stage ────────────┐
                              │ (Wann) ▭ ▭ ▭ ▭ ▭ cabinet │
 ─────────────────────────────└───────────────────────┘
 ████ deep band: exploded cabinet, gold token on the spine ████
  paper: stacked line-art cards · steps · FAQ
 ████ deep band: contact, Uul on a cream card, Wann with token ████
```
Pros: Wann has its only high-contrast home (11.2:1), reads as a control room, gold gives one obvious focal point, the heavy art is confined to bands so the reading sections stay fast. Native fit with Anatomy's dark theme. Cons: highest art cost (Hero-tier build), clay-on-vector mismatch risk (mitigations in 6.1, gated).

### Option B: "Paper schematic"
Everything on paper. The exploded view is a hand-written flat 2.5D drawing (layers as skewed planes, no Anatomy): deep-green ink, one gold signal, engineering-plate framing. Wann sits in a deep medallion circle at the side. Cheapest (about 30 KB gz, one afternoon), lightest, most "document-like".
Cons: it is closer to a generic architecture diagram; flat layers lack the object that carries the explanation; Wann has to be confined to a medallion so he looks stuck on, which weakens "Wann leads".

### Option C: "Clay control desk"
GOOGLEAI_MASTER renders the whole system as layered clay plates in the same style as the mascot, interactions as cutout crossfades and CSS transforms.
Cons: every state needs new registered cutouts (the repo's `INTEGRATION.md` records ghosting, matte and drift on exactly this work); weight grows per layer; text stays HTML so the clay look ends at the props; much less precise than the "calmer, more precise" brief asks for. Not recommended.

### Recommendation and gate
**Option A.** It is the only one where the explanation is a real, well-made object, Wann is legible at every size, and the weight stays inside budget (one lazy SVG). **Gate (build step 3):** a **static composite** (assembled and fully exploded states side by side, desktop 1440 and mobile 390, Wann `idle`/`point` on the stage, Uul on a cream card, all text in place, no motion) must be approved by the owner before any motion is built. If it is rejected: switch to Option B keeping the same layout, anchors, state model, copy and mascot map.

---

## 10. Design system

### Colour tokens (live values kept; additions in **bold**)

```css
:root {
  --paper:      #fbf8ef;   /* page (live --bg) */
  --paper-2:    #f0f4e8;   /* card gradient end (live) */
  --card:       #fffdf5;   /* card gradient start (live) */
  --line:       #d9ded1;   /* hairlines (live) */
  --ink:        #15362f;   /* body (live --text) 12.4:1 on paper */
  --muted:      #435d55;   /* secondary (live) 6.7:1 on paper */
  --accent:     #25644f;   /* links, buttons on paper (live) 6.6:1 */
  --kicker:     #116b48;   /* eyebrow labels (live) 6.1:1 */
  --focus:      #ad7225;   /* focus ring (live), 3.8:1: ring only, never text */
  --deep:       #17382b;   /* stage, primary button fill, contact band (live, promoted) */
  --deep-2:     #214a3a;   /* stage ramp, cabinet shading tones (new, derived) */
  --deep-3:     #2c5c49;
  --cream-ink:  #fbf8ef;   /* text and linework on deep: 12.1:1 */
  --gold:       #f5d38b;   /* the one signal colour (earlier palette): 8.9:1 on deep */
  --gold-ink:   #7a5210;   /* gold family as TEXT on paper: 6.5:1 */
  --mint:       #a2d5b3;   /* Wann's mint, status lamps: 7.8:1 on deep */
  --uul-navy:   #3f4863;   /* Uul hoodie, speech bubble only */
}
```
Rules: **gold appears only where something is moving through the system or is the answer** (the token, the active lamp, the focus link underline on deep). Mint only for status and Wann. Deep green for structure and action. No gradient except the live subtle paper-to-pale-green on cards. Gold is never body text on paper (use `--gold-ink`). Contrast values above were computed, not guessed; the build session re-checks `--muted` on `--paper-2`.

### Typography
- **Display:** one variable grotesque with a precise, slightly technical feel, OFL, self-hosted WOFF2 latin subset, weights 500 and 650, `font-display: swap`, preloaded for the H1 only. Candidate: Instrument Sans (verify licence and subset size at build; cap 28 KB, otherwise fall back to the system stack with tight tracking). It must not be the UMKM display face (Bricolage Grotesque): different identity.
- **Body:** system stack (zero bytes, fast, what IT and ops read all day).
- **Labels, step numbers, layer chips:** system monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas`), 0.8125rem, uppercase tracking 0.06em, tabular numerals. These are the "engraved plate" feel, again at zero bytes.
- Scale (`clamp`): H1 `2.4rem → 4.2rem` / 1.04 / -0.045em; H2 `1.6rem → 2.5rem` / 1.1; body `1.0625rem` / 1.6; min 14 px anywhere.

### Spacing, radius, elevation
- 4 px base: `4 8 12 16 24 32 48 72 112`; section padding `clamp(56px, 9vw, 120px)`; gutter 16 px mobile; container 1120 px (live `--maxw`).
- Radii: buttons 8, cards 12, stage 16, chips 6. (UMKM uses 24-70 px asymmetric blobs: not here.)
- Elevation: hairline borders first; one shadow `0 12px 28px -22px #17382b`. No glows, no glass, no blur.
- Detail motif: 1 px hairlines with small tick marks at section edges and card corners (engraving feel), used sparingly (not on every element).

### Motion tokens (calmer than UMKM: no spring, no overshoot)
```css
--ease-out:    cubic-bezier(.22, 1, .36, 1);   /* things arriving and settling */
--ease-inout:  cubic-bezier(.45, 0, .55, 1);   /* loops, breathing, scrubbed follow */
--ease-in:     cubic-bezier(.4, 0, 1, 1);      /* things leaving */
--ease-precise: cubic-bezier(.2, 0, 0, 1);     /* tier moves, token travel */
--dur-tap: 150ms; --dur-step: 320ms; --dur-tier: 700ms; --dur-trace: 1600ms;
```
Rules: overlap 120-160 ms between movements, rotation ≤ 2°, **zero positional overshoot**, squash 0, pivots at shoulder or elbow (never scale the body), blink close 80-120 ms, characters not in phase (Wann 0 s, Uul +0.9 s), and the explode follows scroll with exponential smoothing (tau 140 ms), not a spring.

### Components
Primary button: deep fill, cream text, 48 px height (44 px minimum target), radius 8, hover darkens to `--deep-2`, 150 ms; on a deep band the button inverts (gold fill, deep text, 8.9:1). Focus: 3 px `--focus` ring, 3 px offset (live), on deep use `--gold`. Card: `--card` to `--paper-2` gradient, 1 px `--line`, radius 12. Layer chip: mono label, 1 px cream border on deep, number tab, becomes gold-bordered when focused. Speech bubble: cream on deep, 1 px line, 14 px text, tail toward Wann.

### Layout
Container 1120 px; stage max 1040 px; 12-col grid collapsing to one column under 760 px; every image and stage has intrinsic size or `aspect-ratio`.

---

## 11. Motion plan per section

"RM" = under `prefers-reduced-motion: reduce`. Global rules for every row: pause when offscreen (IntersectionObserver: start at ≥ 35% visible, stop at < 10%) and when `document.hidden`; transforms and opacity only; keyboard, click and touch do the same thing as pointer; `will-change` only during an active move.

| # | Section / element | What moves and why | Trigger | Duration / easing | Asset type | RM fallback |
|---|---|---|---|---|---|---|
| 1 | S1 Wann idle | Slow float 2 px, 4.5 s (alive without noise) | load, loop in view | 4.5 s `--ease-inout` | CSS translate on still | still |
| 2 | S1 Wann greet | One small wave, 3 beats max (a person is here) | 800 ms after load, once | 3 frames x 220 ms, crossfade 140 ms | pose sprites | `idle` still |
| 3 | S1 Wann bubble | One line fades in, fades out after 4 s (invites the scroll) | 1.2 s after load, once | 220 ms `--ease-out` | CSS | bubble static, no auto-hide |
| 4 | S1 stage | Poster fades in under the Wann float (introduces the object) | load | 360 ms `--ease-out` | CSS opacity | visible at once |
| 5 | S1 CTA hover/press | 2 px lift, press 0.99 (responds) | hover / active | 150 ms | CSS | colour change only |
| 6 | S2 poster to live scene | Cross-fade poster to SVG, identical frame (no visible change) | SVG decoded, once | 120 ms | CSS | instant swap |
| 7 | S2 **explode scrub** | Five tiers separate along y with staggered offsets, spine telescopes, labels fade in (explains the structure) | scroll through the sticky track (desktop) | follows scroll, smoothed tau 140 ms; stagger 40 ms per tier via CSS offsets | CSS vars + rAF on SVG groups | **exploded static state shown at once**, track collapses to normal flow |
| 8 | S2 explode on mobile | Same motion, once, when ≥ 50% visible (no pinned track) | enter viewport | 900 ms `--ease-precise` | WAAPI | exploded static |
| 9 | S2 Wann `point` | Gloves toward tiers as they separate | explode > 0.2 | crossfade 140 ms | pose sprite | `point` still |
| 10 | S2 beat text | Active beat highlighted, others dim to 55%, text swap with 150 ms fade | beat changes | 150 ms | CSS | active highlighted, no fade |
| 11 | S2 layer focus | Chosen tier lifts 6 px, others dim to 70%, card opens; Wann `inspect` (explains one layer) | click / Enter / Space / arrows | 320 ms `--ease-out` | CSS + pose | tier highlight without lift, card opens |
| 12 | S2 **Try a request** | Gold token drops from Wann's gloves into the gateway, rides the spine stop by stop (gate, sources, AI, log, person), lamp and log row light at each stop; step text follows (shows the real path) | click / Enter / Space | travel 1.6 s total, `--ease-precise`, 200 ms dwell at each stop | WAAPI on token + CSS on lamps | **token placed at the last stop, all 5 stops lit and numbered**, steps listed |
| 13 | S2 **Try a denied request** | Gate closes (barrier arm drops 320 ms), token stops, log row marks "denied", desk lamp turns gold; Wann `block` (shows refusal is a designed path) | click / Enter / Space | 1.1 s total | WAAPI + CSS | final denied state shown at once, 3 stops lit |
| 14 | S2 Wann `approve` | Small nod when the case reaches people | last stop of ok trace | pose 140 ms | pose sprite | `approve` still at the end state |
| 15 | S2 Pull apart / Put back | Direct explode toggle for those who do not scroll | click | 700 ms `--ease-precise` | WAAPI | instant |
| 16 | S2 hint | Subtle underline sweep on "Try a request" after 4 s without interaction | idle 4 s, once per view | 600 ms `--ease-out` | CSS | static underline |
| 17 | S3 stacked cards | Each card pins (native sticky), the previous scales to 0.975 and dims to 88% as the next slides over | scroll (CSS scroll-driven `animation-timeline: view()` where supported, else IO class) | 400 ms `--ease-out` for the class fallback | CSS | plain list, no stacking or scale |
| 18 | S3 line-art draw | Stroke draws once on enter (explains "this is the job") | card enters, once | 700 ms `--ease-out` | SVG `stroke-dashoffset` | fully drawn |
| 19 | S3 link | Arrow nudges 3 px on hover / focus | hover / focus | 180 ms | CSS | static |
| 20 | S6 rail | Hairline between steps draws left to right (order of the process) | enters viewport, once | 600 ms `--ease-out` | SVG | drawn |
| 21 | S7 FAQ | Panel height eases open (no jump) | click / Enter / Space | 220 ms `--ease-out` (`interpolate-size` where supported, else instant) | CSS | instant |
| 22 | S8 Uul `point` + button emphasis | Uul `idle → point`, button gets one outline-ring emphasis (guides to the one action) | S8 enters ≥ 50%, once per view | pose 160 ms; ring 400 ms `--ease-out`, no scale bounce | pose sprite + CSS | `point` still, no ring |
| 23 | S8 Wann `rest` | Wann settles (the page is done) | S8 enters | 160 ms | pose sprite | `rest` still |
| 24 | Language toggle | Changed nodes fade 120 ms | click | 120 ms | CSS | instant |
| 25 | Mobile pinned email bar | Slides in after the hero leaves, hides at S8 | scroll | 220 ms `--ease-out` | CSS | appears without slide |

Budgets: ≤ 24 animated nodes at once on mobile; no `filter` or `backdrop-filter` animation; no layout-triggering animation; after a state change finishes `will-change` is removed.

Not included on purpose (AS-9, AS-10): no scroll hijack (native scroll, native sticky; the wheel is never intercepted), no particles, no blobs, no parallax layers, no forced intro, no looping decoration beyond the Wann float and blink. Every row above has a job: explain, guide to the CTA, or react to the visitor.

---

## 12. Copy drafts

English first. Indonesian second, written natively. "Example" marks illustrative content. Anything not real is in section 12.10 (`pending`) and is **not** in the rendered keys.

### 12.1 Nav, hero, brief button
| key | en | id |
|---|---|---|
| `nav.system` / `nav.services` / `nav.how` / `nav.faq` | System / Services / How we work / FAQ | Sistem / Layanan / Cara kerja / Tanya jawab |
| `nav.cta` | Email a brief | Kirim brief |
| `hero.kicker` | Enterprise | Enterprise |
| `hero.h1` | Connect AI to the systems you already run. | Hubungkan AI ke sistem yang sudah Anda jalankan. |
| `hero.sub` | Most of the work is not the model. It is the data sources, permissions and review steps around it. I map those first, then connect one workflow your team can test. | Pekerjaan terbesarnya bukan modelnya, tetapi sumber data, hak akses, dan langkah tinjauan di sekelilingnya. Saya petakan itu dulu, lalu hubungkan satu alur kerja yang bisa diuji tim Anda. |
| `hero.cta` | Email a technical brief | Kirim brief teknis lewat email |
| `hero.cta2` | See a system pulled apart | Lihat sistem dibongkar |
| `hero.note` | Illustrative design. No client data is shown on this page. | Rancangan ilustrasi. Halaman ini tidak menampilkan data klien. |
| `hero.wann` | Scroll. I'll take one apart. | Gulir ke bawah. Saya bongkar satu. |
| `brief.subject` | Technical brief: [one line about the workflow] | Brief teknis: [satu baris tentang alur kerjanya] |
| `brief.body` | Hello Syamsul,\n\nThe workflow:\n[what happens today, and who does it]\n\nSystems involved:\n[tools, databases, APIs]\n\nAccess constraints:\n[identity, data we cannot share, approvals needed]\n\nHow we would know it worked:\n[a measurable result]\n\nWho to talk to on our side:\n[name and role] | Halo Syamsul,\n\nAlur kerjanya:\n[yang terjadi sekarang, dan siapa yang mengerjakan]\n\nSistem yang terlibat:\n[alat, basis data, API]\n\nBatasan akses:\n[identitas, data yang tidak bisa dibagikan, persetujuan yang diperlukan]\n\nCara kita tahu hasilnya berhasil:\n[hasil yang bisa diukur]\n\nKontak di pihak kami:\n[nama dan peran] |

(The bracketed lines in the mailto template are instructions the visitor overwrites; they are not unconfirmed site facts and are exempted from the guard by living in the URL-encoded `mailto:` href, not as visible text. The guard greps for `[INSERT` and `[OWNER TO CONFIRM` only, so the mailto brackets stay plain.)

### 12.2 Scene (S2)
| key | en | id |
|---|---|---|
| `sys.kicker` | Illustrative example | Contoh ilustrasi |
| `sys.h2` | What a company system is made of | Dari apa sebuah sistem perusahaan dibuat |
| `sys.intro` | Every company has these five layers, whether or not anyone drew them. Pulling them apart is the first job: it shows where AI can safely help and who is still in charge. | Setiap perusahaan punya lima lapisan ini, digambar atau tidak. Membongkarnya adalah pekerjaan pertama: dari situ terlihat di mana AI aman membantu dan siapa yang tetap memegang keputusan. |
| `sys.beat1.t` / `.b` | 1. One system / It looks like one machine. People call it "the system" and it mostly works, until something has to change. | 1. Satu sistem / Tampaknya satu mesin. Orang menyebutnya "sistemnya" dan biasanya berjalan, sampai ada yang harus diubah. |
| `sys.beat2.t` / `.b` | 2. Five layers / Data sources, the integration layer, automation and AI, a dashboard, and the people who run it. Each has an owner and its own rules. | 2. Lima lapisan / Sumber data, lapisan integrasi, otomasi dan AI, dasbor, dan orang yang menjalankannya. Masing-masing punya pemilik dan aturan sendiri. |
| `sys.beat3.t` / `.b` | 3. One request, five stops / Follow a single request from the gate to a person. At every stop you can see what was checked and what was logged. | 3. Satu permintaan, lima pemberhentian / Ikuti satu permintaan dari gerbang sampai ke orang. Di setiap pemberhentian terlihat apa yang diperiksa dan apa yang dicatat. |
| `sys.beat4.t` / `.b` | 4. Start with one layer / We do not rebuild all five. We pick one workflow, touch the layers it needs, and leave the rest alone. | 4. Mulai dari satu lapisan / Kita tidak membangun ulang kelimanya. Kita pilih satu alur kerja, sentuh lapisan yang dibutuhkannya, dan biarkan sisanya. |
| `sys.btn.apart` / `.together` | Pull apart / Put back together | Bongkar / Pasang kembali |
| `sys.btn.ok` / `.denied` / `.reset` | Try a request / Try a denied request / Replay | Coba satu permintaan / Coba permintaan yang ditolak / Ulangi |
| `sys.req` | Example request: a refund above the auto-approve limit | Contoh permintaan: pengembalian dana di atas batas persetujuan otomatis |
| `sys.aria` | Interactive illustration of a five-layer company system pulled apart: sources, integration, automation and AI, dashboard, people. Buttons show each layer and follow an example request through them. | Ilustrasi interaktif sistem perusahaan lima lapisan yang dibongkar: sumber data, integrasi, otomasi dan AI, dasbor, orang. Tombol menampilkan tiap lapisan dan mengikuti satu contoh permintaan melewatinya. |
| `sys.note` | Illustration with an example request. Not a real company's data. | Ilustrasi dengan contoh permintaan. Bukan data perusahaan sungguhan. |

Layers (`layer1`..`layer5`: name, what we check):
| n | en name / body | id name / body |
|---|---|---|
| 1 | **Sources** / Databases, documents, spreadsheets and SaaS tools. We list what exists, who owns it and how fresh it is before AI touches any of it. | **Sumber data** / Basis data, dokumen, spreadsheet, dan alat SaaS. Kita daftar apa yang ada, siapa pemiliknya, dan seberapa baru datanya sebelum AI menyentuhnya. |
| 2 | **Integration** / APIs, identity and permissions. Each tool gets the narrowest access that works, and a refused request has a defined outcome. | **Integrasi** / API, identitas, dan hak akses. Setiap alat mendapat akses tersempit yang cukup, dan permintaan yang ditolak punya alur yang jelas. |
| 3 | **Automation and AI** / Rules for the routine cases, a model for the messy ones, and a clear hand-off when neither should decide. | **Otomasi dan AI** / Aturan untuk kasus rutin, model untuk kasus yang berantakan, dan serah-terima yang jelas ketika keduanya sebaiknya tidak memutuskan. |
| 4 | **Dashboard** / Every run is logged: the input, the data used, the answer and who approved it. Your team can check results without asking me. | **Dasbor** / Setiap proses tercatat: masukan, data yang dipakai, jawaban, dan siapa yang menyetujui. Tim Anda bisa memeriksa hasil tanpa bertanya ke saya. |
| 5 | **People** / Exceptions, approvals and changes belong to named people. The workflow routes cases to them; it does not replace the decision. | **Orang** / Pengecualian, persetujuan, dan perubahan dipegang orang yang disebut namanya. Alur kerja mengarahkan kasus kepada mereka; ia tidak menggantikan keputusan. |

Trace steps (ok / denied) and Wann's bubbles:
| key | en | id |
|---|---|---|
| `trace.ok1` | Gate: the request is checked against the caller's permissions. Allowed. | Gerbang: permintaan diperiksa terhadap hak akses pemanggil. Diizinkan. |
| `trace.ok2` | Sources: the order record is fetched. Nothing else is read. | Sumber data: catatan pesanan diambil. Tidak ada yang lain dibaca. |
| `trace.ok3` | Automation and AI: a draft decision is made and flagged, because the amount is above the limit. | Otomasi dan AI: draf keputusan dibuat dan ditandai, karena jumlahnya di atas batas. |
| `trace.ok4` | Dashboard: the run is logged with input, data used and result. | Dasbor: proses dicatat beserta masukan, data yang dipakai, dan hasilnya. |
| `trace.ok5` | People: the approver sees the case and decides. | Orang: penyetuju melihat kasus ini dan memutuskan. |
| `trace.no1` | Gate: the caller is not allowed to take this action. Refused, no data is fetched. | Gerbang: pemanggil tidak berhak melakukan tindakan ini. Ditolak, tidak ada data yang diambil. |
| `trace.no2` | Dashboard: the refusal is logged. | Dasbor: penolakan dicatat. |
| `trace.no3` | People: the owner of the workflow is notified. | Orang: pemilik alur kerja diberi tahu. |
| `wann.apart` | Five layers. Each one has an owner. | Lima lapisan. Masing-masing ada pemiliknya. |
| `wann.ok` | Checked, fetched, drafted, logged. A person decides. | Diperiksa, diambil, didraf, dicatat. Orang yang memutuskan. |
| `wann.no` | Not allowed. So nothing was read. | Tidak diizinkan. Jadi tidak ada yang dibaca. |

### 12.3 Services (S3)
| key | en | id |
|---|---|---|
| `svc.h2` | Where I usually work | Bagian yang biasanya saya kerjakan |
| `svc1.t` / `.b` | Integration mapping / Map the APIs, identities and permissions a workflow touches. Test what happens when a service is down or access is denied. | Pemetaan integrasi / Petakan API, identitas, dan hak akses yang disentuh sebuah alur kerja. Uji apa yang terjadi saat layanan mati atau akses ditolak. |
| `svc1.list` | APIs and event sources · Identity and scopes · Failure and refusal paths | API dan sumber kejadian · Identitas dan cakupan akses · Jalur gagal dan penolakan |
| `svc2.t` / `.b` | Search and internal assistants / Review data sources and retrieval strategy, and decide how the assistant answers when nothing relevant exists. | Pencarian dan asisten internal / Tinjau sumber data dan strategi pencarian, lalu tentukan bagaimana asisten menjawab ketika tidak ada yang relevan. |
| `svc2.list` | Source inventory · Retrieval approach · "No answer" behaviour | Inventaris sumber · Pendekatan pencarian · Perilaku saat tidak ada jawaban |
| `svc3.t` / `.b` | Evaluation and guardrails / Choose test cases and acceptance criteria before anything is connected, so the team can say whether it works. | Evaluasi dan batasan / Pilih contoh uji dan kriteria penerimaan sebelum apa pun dihubungkan, supaya tim bisa menyatakan apakah ini berhasil. |
| `svc3.list` | Test set · Acceptance criteria · Limits on what the workflow may do | Contoh uji · Kriteria penerimaan · Batas tindakan yang boleh dilakukan alur kerja |
| `svc4.t` / `.b` | Operations and handover / Decide what is logged, who is notified and who owns changes, and write it down so your team can run it without me. | Operasional dan serah-terima / Tentukan apa yang dicatat, siapa yang diberi tahu, dan siapa pemilik perubahan, lalu tuliskan agar tim Anda bisa menjalankannya tanpa saya. |
| `svc4.list` | Logs and traces · Escalation routes · Runbook and ownership | Log dan jejak · Jalur eskalasi · Runbook dan kepemilikan |
| `svc.link` | Email about this | Tanya lewat email |
| `svc.link.subject` | Technical brief: [service name] | Brief teknis: [nama layanan] |

### 12.4 Engineering work (S4)
| key | en | id |
|---|---|---|
| `work.h2` | Engineering work behind this approach | Pekerjaan teknis di balik pendekatan ini |
| `work.note` | Technical examples only. Names and figures are not shown. | Hanya contoh teknis. Nama dan angka tidak ditampilkan. |
| `work1.t` / `.b` | Shopping assistant for a grocery marketplace / Product retrieval, cart operations and streamed answers with Go, gRPC and MCP. | Asisten belanja untuk marketplace bahan makanan / Pencarian produk, pengelolaan keranjang, dan jawaban streaming dengan Go, gRPC, dan MCP. |
| `work2.t` / `.b` | gRPC-to-MCP bridge / Protobuf definitions become MCP tools with access controls. | Jembatan gRPC ke MCP / Definisi protobuf menjadi alat MCP dengan pengaturan akses. |
| `work3.t` / `.b` | Vector database evaluation / Qdrant, ChromaDB and pgvector compared on a product catalogue. | Evaluasi basis data vektor / Perbandingan Qdrant, ChromaDB, dan pgvector pada katalog produk. |

(Abstracts are the live copy, kept. They are not proof: they carry no claim of clients, outcomes or numbers. See 17.3 for the NDA question.)

### 12.5 Proof (hidden while empty)
Heading keys exist (`proof.kicker`, `proof.h2`) but the section renders only when `proof:` has real entries. Placeholder text such as `[INSERT REAL TESTIMONIAL]` / `[INSERT REAL METRIC]` appears only in the YAML comment that explains how to add one (same pattern as `content/bisnis/copy.yaml`), never in a rendered key.

### 12.6 How we work (S6)
| key | en | id |
|---|---|---|
| `how.h2` | How it starts | Awalnya begini |
| `how1.t` / `.b` | Brief / You send the workflow, the systems involved, access limits and how you would judge success. | Brief / Anda kirim alur kerjanya, sistem yang terlibat, batas akses, dan cara Anda menilai keberhasilan. |
| `how2.t` / `.b` | Map / We list the data sources, permissions and review steps, and mark what AI may and may not do. | Petakan / Kita daftar sumber data, hak akses, dan langkah tinjauan, lalu tandai apa yang boleh dan tidak boleh dilakukan AI. |
| `how3.t` / `.b` | Pilot one workflow / Connect one workflow and test it against the acceptance criteria your team chose. | Uji satu alur kerja / Hubungkan satu alur kerja dan uji dengan kriteria penerimaan yang dipilih tim Anda. |
| `how4.t` / `.b` | Hand over / Logs, escalation routes and a runbook, so your team owns it. | Serah-terima / Log, jalur eskalasi, dan runbook, supaya tim Anda yang memegangnya. |
| `bill.line` | Consulting is billed per hour. | Konsultasi dihitung per jam. |
| `bill.rate` (rendered only when `pricing.rate` is set, 12.8) | Rate: {rate}. | Tarif: {rate}. |

### 12.7 FAQ (S7), rendered items only
| q (en) | a (en) | id q / a | status |
|---|---|---|---|
| Can you work within our security and access rules? | Yes. We start from your identity, permissions and audit requirements. The workflow gets only the access it needs, and a refused request is a tested path. | Apakah bisa bekerja sesuai aturan keamanan dan akses kami? / Bisa. Kita mulai dari identitas, hak akses, dan kebutuhan audit Anda. Alur kerja hanya mendapat akses yang dibutuhkan, dan permintaan yang ditolak adalah jalur yang diuji. | derived from live copy ("test denied access") |
| Do you need our production data first? | No. We decide together which data can be used and begin with samples you are allowed to share. | Apakah perlu data produksi kami lebih dulu? / Tidak. Kita tentukan bersama data apa yang boleh dipakai dan mulai dari contoh yang boleh Anda bagikan. | derived from live copy ("discuss usable data") |
| Does the AI decide on its own? | Not where a person should. Exceptions and approvals are routed to named people, and every run is logged so it can be checked. | Apakah AI memutuskan sendiri? / Tidak untuk hal yang seharusnya diputuskan orang. Pengecualian dan persetujuan diarahkan ke orang yang disebut namanya, dan setiap proses dicatat agar bisa diperiksa. | derived from live copy |
| How do we start? | Send a technical brief by email: the workflow, the systems, access limits and how you would judge success. | Bagaimana memulainya? / Kirim brief teknis lewat email: alur kerja, sistem, batas akses, dan cara Anda menilai keberhasilan. | derived from live copy |
| How is consulting billed? | Per hour. | Bagaimana konsultasi ditagih? / Per jam. | owner fact; rate line conditional (12.8) |
| What does the first week look like? | After the brief we map the data sources, permissions and review steps for one workflow and agree what a successful test means. | Seperti apa minggu pertama? / Setelah brief, kita petakan sumber data, hak akses, dan langkah tinjauan untuk satu alur kerja, lalu sepakati arti uji yang berhasil. | consistent with steps 1-2; no duration promised |

### 12.8 Billing and the rate placeholder
- Rendered always: `bill.line` ("Consulting is billed per hour.").
- Rendered only when `pricing.rate` is a non-empty string in the YAML: `bill.rate` with the value inserted. Today the key is `rate: ""` with the comment `# [OWNER TO CONFIRM: Enterprise hourly rate, and whether to show a number, "from", or "on request"]`.
- The Enterprise rate is **not** Rp250.000/jam, and that number, "promo", "diskon" and any currency amount must not appear on this site until the owner decides (guard in 13.5).
- No sentence about minimum hours, caps, invoicing terms or what the first hour includes until the owner supplies them (17.1).

### 12.9 Contact (S8) and footer
| key | en | id |
|---|---|---|
| `contact.h2` | Send the brief | Kirim brief-nya |
| `contact.p` | One email is enough: the workflow, the systems involved, access limits, and how you would know it worked. I will reply with questions or with a proposed way to scope it. | Satu email cukup: alur kerjanya, sistem yang terlibat, batas akses, dan cara Anda tahu hasilnya berhasil. Saya akan membalas dengan pertanyaan atau usulan cara membatasi ruang lingkupnya. |
| `contact.list` | The workflow and who does it today · Systems and tools involved · Data you cannot share · What a successful test looks like | Alur kerja dan siapa yang mengerjakannya sekarang · Sistem dan alat yang terlibat · Data yang tidak bisa dibagikan · Seperti apa uji yang berhasil |
| `contact.btn` | Email a technical brief | Kirim brief teknis lewat email |
| `contact.addr` | syamsulhudauul.dev@gmail.com (plain text) | (sama) |
| `contact.uul` (bubble) | A short brief is fine. | Brief singkat pun tidak apa-apa. |
| `contact.wann` | Have the systems list ready. | Siapkan daftar sistemnya. |
| `footer` | © 2026 Syamsul Huda | © 2026 Syamsul Huda |

(`contact.p` says "I will reply": it commits to replying, not to a time or to anything free. `[OWNER TO CONFIRM]` whether a reply is always guaranteed is not needed; it is a statement of intent in the owner's own voice, already implied by a contact page. If the owner prefers silence, the sentence is removed.)

### 12.10 Pending (kept out of the rendered keys; builder prints them)
Stored in `content/bisnis/enterprise/copy.yaml` under `pending:` (a list that the renderer **ignores** and prints at build time, like the pose fallback report). Each entry carries the marker the guard knows:
- `[OWNER TO CONFIRM: Enterprise hourly rate and display rule]`
- `[OWNER TO CONFIRM: typical duration of a first pilot workflow]` (FAQ "How long does it take?")
- `[OWNER TO CONFIRM: where data is processed, which model providers, retention and deletion]` (FAQ "Where does our data go?", security reviewers will ask this first)
- `[OWNER TO CONFIRM: NDA and confidentiality terms you offer]` (FAQ "Can you sign an NDA?")
- `[OWNER TO CONFIRM: working model, time zone overlap, on-site availability]`
- `[INSERT REAL TESTIMONIAL]` / `[INSERT REAL METRIC]` (proof list, empty)

Because the renderer embeds `id` and `en` maps as JSON for the toggle, **nothing in `pending:` may be copied into those maps**: a marker inside them would reach `dist/` and fail preflight (which is the point).

### 12.11 Alt text and ARIA
- Hero stage: "Wann, a small robot with side antennae and a mint collar, stands beside an assembled five-tier equipment cabinet." / "Wann, robot kecil dengan antena samping dan kerah mint, berdiri di samping lemari peralatan lima tingkat yang terpasang."
- Scene: `sys.aria` (12.2). Decorative art `aria-hidden`. Mascot buttons: "Wann, the guide. Press to read a hint." / "Wann, pemandu. Tekan untuk membaca petunjuk." Uul: "Syamsul (Uul), the consultant. Press to read a note." / "Syamsul (Uul), konsultan. Tekan untuk membaca catatan."
- Live region (polite): "Refused at the gate. Nothing was fetched." / "Ditolak di gerbang. Tidak ada data yang diambil." and the equivalent for each step.

### 12.12 Banned phrases check (AS-1, AS-3, AS-4, rule 3)
No "cutting-edge", "seamless", "synergy", "unlock", "supercharge", "next-level", "revolutionize", "end-to-end solution", "AI-powered transformation", "digital transformation" as filler, "best-in-class". No "free", "gratis", "no obligation", "complimentary", "first call", "30-minute review". No fake logos, quotes, metrics. CTAs are specific actions: "Email a technical brief", "Email about this", "See a system pulled apart". There is no live-demo CTA (the scene is labelled an illustrative example).

---

## 13. Data file, builder and file map (reusing the Go builder pattern)

### 13.1 What the repo does today (finding)
`build()` copies `static/bisnis/` to `dist/bisnis/` (which includes `enterprise/index.html` as-is), then `renderBisnis()` overwrites `dist/bisnis/index.html` from `content/bisnis/copy.yaml` and `templates/bisnis/*.html`: ID pre-rendered, EN as JSON, `proof: []` hides the proof section, `sameKeys` fails the build if id and en differ, `reportFallbackPoses()` prints states still on stand-ins, and `preflight.sh` fails on `[INSERT` / `[OWNER TO CONFIRM` in `dist/`. Enterprise today is a hand-written file with an inline `copy{}`.

### 13.2 Proposal
- **Do not refactor `cmd/build/bisnis.go`** (UMKM is done and verified). Add **`cmd/build/enterprise.go`** with `renderEnterprise()`, a deliberate ~110-line sibling that reuses the already-shared helpers (`sameKeys`, `urlEncode`, `copyTree`) and differs in: default language **EN** (HTML pre-rendered in English, ID embedded as JSON), contact is `mailto:` (subject and body come from copy keys, URL-encoded), `Proof` and `Work` lists and the optional `Pricing.Rate` drive conditional sections, `Pending` is parsed and printed but never rendered, and its own `reportFallbackPoses` reads `static/bisnis/enterprise/mascot-poses.json`.
- Call it from `build()` right after `renderBisnis()` (it overwrites `dist/bisnis/enterprise/index.html` after the static copy, exactly as UMKM does). The sitemap line for the Enterprise URL already exists.
- Duplication is the point: it keeps UMKM output byte-identical by construction and lets the two sites diverge (AS-7). A later session may merge the two renderers when both are stable.
- **Templates are a separate set** (`templates/enterprise/`), parsed with its own `ParseGlob`, so template names (`layout.html`, `00-nav.html`...) never collide with `templates/bisnis/`.

### 13.3 Data file: `content/bisnis/enterprise/copy.yaml`
```yaml
# Copy for /bisnis/enterprise/. One file, two languages. English is pre-rendered; Indonesian ships as JSON.
contact:
  email: "syamsulhudauul.dev@gmail.com"

pricing:
  rate: ""        # [OWNER TO CONFIRM: Enterprise hourly rate and display rule]. Empty = no rate line rendered.

proof: []         # real entries only; empty = S5 not rendered (same shape as content/bisnis/copy.yaml)

work:             # S4 cards; empty = S4 not rendered
  - { title_en: "...", title_id: "...", body_en: "...", body_id: "...", tags: [Go, gRPC, MCP] }

pending:          # ignored by the renderer, printed at build; markers live ONLY here
  - "[OWNER TO CONFIRM: ...]"

en: { ... keys from section 12 ... }
id: { ... same keys (sameKeys fails the build otherwise) ... }
```
Services, steps, FAQ and layer items are lists inside `en:` / `id:`; the trace steps, layer names and anchors' `data-i18n` keys come from the same maps.

### 13.4 File map (one file per section, one data file)

```
content/bisnis/enterprise/copy.yaml      the one copy/data file (section 13.3)

cmd/build/enterprise.go                  renderEnterprise() (13.2); build() calls it after renderBisnis()

templates/enterprise/
  layout.html                            shell, <head> (description, OG), skip link, font preload
  00-nav.html  01-hero.html  02-system.html  03-services.html  04-work.html
  05-proof.html                          behind {{ if .Proof }}
  06-how.html  07-faq.html  08-contact.html  09-footer.html

static/bisnis/enterprise/
  css/tokens.css  base.css  nav.css  hero.css  system.css  services.css  work.css  proof.css
  css/how.css  faq.css  contact.css
  js/core.js                             i18n (toggle, preferred_lang, navigator.language rule), IO live/pause, helpers
  js/mascot.js                           pose-sprite machine (forked idea, own file), speech bubbles
  js/system.js                           (lazy) stage: rAF scrub, layer focus, trace, tabs, keyboard
  js/system.model.js                     pure state module (6.3), unit-testable in Node
  js/system-boot.js                      tiny loader: IntersectionObserver, lazy-loads the three above for S2
  js/cards.js                            IO class fallback for stacked cards
  scene/control-room.svg                 generated by the Anatomy build, inlined or fetched by system-boot
  scene/anchors.json  scene/poster-assembled.webp  scene/og.png
  fonts/<display>-latin.woff2  fonts/OFL.txt
  mascot-poses.json                      state to file map with fallback flags (7.3)
  index.html                             REMOVED at cut-over (archived), replaced by the generated file

static/art/enterprise/
  wann/  wann-idle.webp  wann-blink.webp  wann-greet-1.webp  wann-greet-2.webp  wann-point.webp
         wann-hold.webp  wann-inspect.webp  wann-block.webp  wann-approve.webp  wann-rest.webp  wann-mark.webp
  uul/   uul-idle.webp  uul-point.webp  uul-relief.webp   (copied from the registered set; no cross-reference)

scripts/control-scene/                   authoring-time only (Node), not run in CI
  build.mjs  kit/ (vendored Anatomy kit, MIT)  README.md  POSES.md
scripts/test-system-model.mjs            Node test for the pure model
scripts/qa-enterprise.mjs                forked from scripts/qa-bisnis.mjs (page path, selectors, trace checks)

assets/characters/googleai-master/2026-12-xx-enterprise-wann-poses/   new package from GOOGLEAI_MASTER

archive/bisnis-enterprise-2026-12/       moved, never deleted, never served, never linked
  README.md  legacy/index.html  legacy/enterprise.css  art/enterprise-hero.webp

scripts/preflight.sh                     add "== enterprise isolation" (13.5)
scripts/check-identical.sh               add an ENTERPRISE=1 mode (allow list = Enterprise paths) so each site's build proves the other unchanged
```

Section CSS and JS are separate files by section (HTTP/2 on Pages makes this fine); `system.*` loads lazily, the rest are small and `defer`.

### 13.5 Guards added to `scripts/preflight.sh`
- Existing: no `[INSERT` / `[OWNER TO CONFIRM` in `dist/` (this plan relies on it).
- New "enterprise isolation" section over `dist/bisnis/enterprise/`: **fails** if the page contains `href="/"`, `href="/bisnis/"`, `href="../"`, `/work/`, `linkedin`, `github.com` (no outbound profile links unless the owner asks), or any reference to the UMKM assets path (`/static/art/umkm/`, `/static/bisnis/js/`, `/static/bisnis/css/`), or **`/static/style.css`**; **fails** on `250.000`, `250,000`, `promo`, `gratis`, `free consult`, `no obligation`, `complimentary`; **warns** if `bill.rate` text appears while `pricing.rate` is empty (cannot happen if the template is right).

---

## 14. Performance budget and accessibility

### Budget (hard limits; the build session must measure and report)
| Item | Budget |
|---|---|
| Initial HTML (English pre-rendered, ID JSON embedded) | ≤ 32 KB gz |
| Initial CSS (tokens, base, nav, hero) | ≤ 12 KB gz |
| Initial JS (core + mascot) | ≤ 9 KB gz |
| Display font | ≤ 28 KB (one WOFF2; else system stack) |
| Hero poster (assembled cabinet) | ≤ 35 KB |
| Wann `idle` + `blink` (hero, eager) | ≤ 32 KB |
| **Initial transfer, mobile, before any scroll** | **≤ 200 KB** |
| Scene (lazy, `rootMargin: 600px`) | SVG ≤ 80 KB gz + `system.*` JS ≤ 9 KB gz + `system.css` ≤ 5 KB gz |
| Other Wann poses (lazy, per state) | ≤ 16 KB each, ≤ 110 KB total |
| Uul poses (S8, lazy) | ≤ 14 KB each |
| Service-card line-art (inline SVG) | ≤ 4 KB each |
| Full page after scrolling everything | ≤ 600 KB gz |
| Runtime libraries (GSAP, Rive, Lottie) | 0 in v1 (a later add needs the gate in section 8 and its own lazy budget) |
| Mobile targets | LCP < 2.5 s on mid-range Android 4G (LCP element: H1 or poster), CLS 0 (every stage and image has reserved size, including across the language swap), INP < 200 ms, no long task > 50 ms during scene transitions |
| Concurrency | ≤ 24 animated nodes on mobile; no `filter` / `backdrop-filter` animation; no layout-triggering animation |
| Offscreen | all loops, scrub listeners and timers stop when the stage or hero is out of view or the tab is hidden; state resumes |
| No autoplay video | none exists |

### Accessibility
- Scene is a `role="group"` with `aria-labelledby` and a text description (`sys.aria`). Layer chips, trace buttons and tabs are real `<button>`s (≥ 44 px, named, `aria-pressed` where they toggle). Fully operable by Tab, Enter, Space and Arrow keys; no hover-only behaviour; the scrub is a bonus, never the only way (Pull apart / Try a request buttons).
- All scene text (layer cards, trace steps, bubbles) is real DOM text, never inside the SVG. A polite live region announces each trace step, including the refusal.
- Reduced motion: no scrub (exploded static state, track collapses), no token travel (final state with every stop lit and numbered), no stroke draw, no card scale, no auto-greet, no float, no emphasis ring; buttons still work and swap states instantly.
- Contrast ≥ 4.5:1 for body and button text (values in section 10); gold on paper is never text; the focus ring is `--focus` on paper and `--gold` on deep; colour is never the only carrier (the active tier also lifts, the refused gate also shows a closed arm and a "denied" row).
- Language: `<html lang>` updates on toggle; `aria-pressed` on toggle buttons; storage wrapped in try/catch (as today); the nav `aria-label` swaps ("Main navigation" / "Navigasi utama").
- Decorative art `aria-hidden`; informative art has alt text from the data file.
- FAQ uses native `<details>`. Skip link to `#main`. Minimum text 14 px; body 17 px.
- No keyboard trap in the sticky track; the track is native scroll.

### Anti-slop checklist (for the reviewer)
AS-1 no buzzwords: checked in 12.12. AS-2 (UMKM only, n/a). AS-3 no fake proof: none; proof hidden while empty; work cards carry no claims. AS-4 specific CTAs: yes. AS-5 no misleading live demo: the scene is labelled an illustrative example and has no "demo" CTA. AS-6 no purple/blue SaaS gradient, no three glass cards, no generic icon set: paper + deep green + one gold, custom linework; the glass-cube hero render is retired. AS-7 own identity, no cross-links, no shared CSS or JS or art paths with the other sites, enforced by the preflight section. AS-8 mascots on-model: placement rules in 7.1, identity check in 7.3. AS-9 no scroll-jack, particles, parallax: native sticky, nothing intercepted. AS-10 every animation has a job: table in section 11. AS-11 reduced motion, offscreen pause, keyboard, light mobile: per row and in the budget. AS-12 no WebGL/3D: none.

---

## 15. Build order (each step is one reviewable commit; gates marked ★)

1. **Builder and parity, no visual change.** Add `content/bisnis/enterprise/copy.yaml` from today's `copy{}` (EN + ID, same keys), `cmd/build/enterprise.go`, `templates/enterprise/` reproducing the current page. Parity check: rendered text equals today's in both languages. Break the `/static/style.css` dependency (own `css/base.css`). Add the isolation guard and `check-identical.sh` Enterprise mode. Archive the legacy page and hero image. Verify: `make check` passes; **UMKM and CV output byte-identical** to the baseline build.
2. **Tokens, chrome, English-first.** New tokens, nav (Wann medallion on a fallback still), hero copy, language rule (EN default, `navigator.language` rule, `preferred_lang`), meta description and OG. Text-only hero (no stage yet).
3. ★ **Static composite.** Anatomy build produces `control-room.svg`, `anchors.json`, `poster-assembled.webp`; compose assembled and exploded frames with Wann `idle`/`point` (existing stills) on the stage and Uul on a cream card, at 1440 and 390, no motion. **Owner approves the look (Option A gate).** The GOOGLEAI_MASTER request (section 18) goes out now; nothing waits.
4. **Mascot machine.** Fork the sprite machine into `js/mascot.js` on the fallback poses (7.3); `mascot-poses.json` with every non-final state flagged `fallback: true`; hero greet and float; bubble.
5. **Scene interactions.** Pure model + test, rAF scrub, sticky track, layer focus, trace ok and denied, tabs and the mobile path, keyboard, live region, reduced-motion static states.
6. **S3-S9.** Stacked cards with line-art, engineering work (data-driven), proof template (hidden), steps and billing line, FAQ, contact with Uul and Wann, pinned mobile bar, footer.
7. **Swap in real poses whenever they arrive** (between any two steps): drop files into `static/art/enterprise/wann/`, update `mascot-poses.json`, run the identity check; the build prints the remaining fallback states.
8. **Motion polish and budgets.** Tune easings; check every row of section 11; measure against section 14; fix.
9. ★ **QA and review** (`scripts/qa-enterprise.mjs`): 375 / 768 / 1100 / 1440 x EN and ID, reduced-motion emulation, keyboard-only pass, offscreen pause, throttled-CPU phone profile with bytes before and after scroll, language swap CLS, the isolation checks, the anti-slop checklist, the Anatomy line check on `control-room.svg`. Owner reviews the PR; **deploy is the owner's call** (not part of any build session).

Parallelisable: pose swap (7) whenever art lands; S3 line-art any time after step 2; the Anatomy build can start as soon as step 1 is merged.

---

## 16. Self-contained build notes (for a fresh session)

- Start from `syamsulhudauul/umkm-site-build` (or `main` once it has merged). Do not touch `static/bisnis/` UMKM files, `templates/bisnis/`, `content/bisnis/copy.yaml`, `cmd/build/bisnis.go`, the CV (`templates/*.html`, `static/style.css`) or the `lamprey` workspace.
- Read: this plan, `anti-slop-web`, the trio `GUIDE.md` (Wann section), the pose package `2026-12-01-umkm-counter-poses/{README,VERIFY}.md` (registration conventions), `site-motion/motion-timing-spec.md` (ease and timing rules, note: UMKM used springs; Enterprise forbids overshoot), `plans/umkm/SITE_PLAN.md` (what went wrong and right), `scripts/qa-bisnis.mjs` and `scripts/counter-scene/README.md` (the closest tooling).
- Anatomy: `anatomy/SKILL.md`, `references/craft.md` and `motion.md` (exploded views, depth re-sorting, arming), examples `arcade-cabinet` and `raptor-engine`. Build with `node scripts/control-scene/build.mjs`, run `--audit`, run the line check to zero, zoom to 4x. Dark theme is the default; re-tone via the kit's CSS variables on `.control-scene`.
- Verification that already exists: `make check`, `scripts/preflight.sh`, `scripts/check-identical.sh`. Browser checks with gstack `/browse` (never the Chrome MCP tools).
- Never ship `[INSERT ...]` or `[OWNER TO CONFIRM ...]` to `dist/` (the guard fails the build). Never put a marker into the `en:` or `id:` maps.
- Do not re-add: the glass-cube hero image, any link to the other sites, WebGL/3D, a free-consultation claim, a price.

---

## 17. Open questions for the owner

### 17.1 Needed to ship (each is a marked placeholder today; none is invented)
1. **Enterprise hourly rate.** Not Rp250.000. Is there a number, and how should it show: the number, "from X", or "on request"? Also: any minimum hours, estimate, cap or invoicing terms we may state? Until answered, only "Consulting is billed per hour." appears.
2. **Data and model handling** (the FAQ security reviewers will check first): where is data processed, which model providers, retention, deletion?
3. **NDA / confidentiality** you offer, and whether the page may say so.
4. **Typical length of a first pilot workflow** (or: we state no duration).
5. **Working model:** remote only? Time zone overlap? On-site possible?

### 17.2 Direction
6. **Language:** confirm English-first (section 5). If most target companies are Indonesian-only, say so and the default flips (a one-line config change `default_lang`).
7. **CTA channel:** email only (current), or add a scheduling link or LinkedIn? A scheduling link needs a real URL and a decision on whether a first session is billed (it must not read as free).
8. **Wann as the lead:** are small speech bubbles from a mouthless robot fine (the plan gives him short factual lines), or should he stay silent and only gesture?
9. **Retire the glass-cube hero image** (archived, not deleted)? The plan assumes yes.

### 17.3 Proof and risk
10. **Engineering work cards:** do your employment terms and the NDA allow even these unnamed abstracts on a public sales page, and is "Engineering work behind this approach" an honest label? If unsure, set `work: []` and S4 disappears; nothing else depends on it. (The CV page shows figures such as NDCG and latency; the plan deliberately does **not** reuse them here.)
11. **Any real engagement you may cite, even anonymised?** If yes, give the exact sentence and who approved it; until then S5 does not exist on the page.

### 17.4 Smaller things the build will decide unless told otherwise
- The example request is "a refund above the auto-approve limit" (generic, tagged Example); change it if you prefer a different domain (support triage, invoice matching).
- The cabinet is unbranded and carries no words; no vendor logos or product names appear in the scene.
- The display font is chosen at build against the 28 KB cap (system stack if none fits).

---

## 18. Pose request for GOOGLEAI_MASTER

New art is needed only for mascots. Everything else (cabinet, token, chips, cards, glyphs) is built in code. Deliver as a new package folder `assets/characters/googleai-master/2026-12-xx-enterprise-wann-poses/` with `README.md` (install notes), `VERIFY.md` (measurements in the `2026-12-01-umkm-counter-poses` format) and `PROVENANCE.md`, plus a contact sheet.

**Canvas and registration (so no CSS offset is ever needed).** Wann floats, so the anchor is the **bottom centre of the mint hover ring**, not feet. One canvas for every Wann sprite: **480 x 416**, transparent PNG and WebP, body axis at x = 240, **ring bottom at y = 398**, head and body at the **same scale as the existing `wann-hover-1` (head width within 2% of `idle`)**. The extra width is for reaching arms. Antenna tips and gloves must stay inside the canvas with ≥ 4 px margin (top y ≥ 4). Matte: clean, **no `--neutral` correction** (it shifted skin tone on the Uul `point` take), despill only, **no pink or magenta fringe, no ghosting or double edge, no rough cut-out**. Colour ΔE < 8 against `idle` (body `#F3EFE4`, mint `#A2D5B3`, visor `#222720`). Size cap **16 KB per WebP** (re-encode with `cwebp -q 78-89 -alpha_q 90 -m 6 -sharp_yuv` as for UMKM and report PSNR). Run `source/verify-identity` and report head width, top y, baseline, ΔE per sprite.

**Identity (from the trio `GUIDE.md`, unchanged):** two side antennae with mint ear discs, thick mint collar, oval mint chest plate with one round button, black-warm rounded visor with **two vertical mint bar eyes and no mouth**, mint gloves, mint hover ring, **no legs, no grille, no cat ears, no mouth, ever**. Emotion comes only from eye-bar height and tilt, antenna angle, head tilt, arm and glove position.

**Priority P0 (needed for hero and scene):**
| # | File | Pose |
|---|---|---|
| 1 | `wann-idle` | Front, arms down, eyes open. **Re-export of the existing `wann-hover-1` source onto the 480x416 canvas** (the registration master for all others). |
| 2 | `wann-blink` | Identical to `idle`, eyes closed (bars become thin horizontal lines). **Transparent** (the existing blink PNGs are opaque cream: not usable). |
| 3 | `wann-greet-1`, `wann-greet-2` | Right glove raised (mid, then high) for a small wave; body and head otherwise as `idle`. Max 3 swings are done in code; two frames suffice. |
| 4 | `wann-point` | Left arm (viewer's right) extended sideways and slightly up toward the viewer's right, glove open; head turned a few degrees the same way; eyes level. |
| 5 | `wann-hold` | Both gloves cupped together at chest height, palms up, **empty** (the gold token is drawn in code and dropped in); eyes slightly lowered toward the gloves. |
| 6 | `wann-inspect` | Leans forward about 8° toward the viewer's right, one glove raised near the visor edge, bar eyes **shortened about 30%** (focused). |
| 7 | `wann-block` | One glove raised flat, palm out (stop), antennae upright, eyes level and slightly narrowed. Calm, not alarmed. |

**P1:**
| # | File | Pose |
|---|---|---|
| 8 | `wann-approve` | Small nod: head tilted down about 5°, one glove raised to chest with a closed mitten (a fist-bump-ready "yes"), eyes full height. |
| 9 | `wann-rest` | Arms down, eyes at about half height, antennae lowered a few degrees (page done, settled). |
| 10 | `wann-present` | Both gloves forward and open ("here is the result"). |
| 11 | `wann-mark` | Head and collar crop on a 192 x 192 transparent canvas for the nav medallion and favicon, legible at 24 px. |

**P2 (experiment, approve before extending):**
| # | File | Pose |
|---|---|---|
| 12 | `wann-idle-noeyes` + `wann-eyes.json` | `idle` with the two bar eyes removed (clean visor), plus the measured position, size and mint colour of each bar and its soft inner glow, so blink, squint and look can be drawn as SVG on one still body. Judge at 2x on the site before requesting the same for other poses. |
| 13 | Uul `present` and `listen` (on the registered `276x320`, baseline 313 canvas) | Optional: Uul with one open palm toward a diagram; Uul with a hand at the chin (the guide's "tekun" pose). The build runs without them on the existing `idle`, `point`, `relief`. |

**Acceptance (by the builder, not by GOOGLEAI_MASTER):** every sprite read at 1x and 2x on both the deep stage colour `#17382B` and a cream card, no fringe or ghosting visible, no jump between consecutive poses when crossfaded in place, `verify-identity` thresholds met.

---

## 19. Build record (2026-12-01)

What the build did differently from the plan, and what is still open. Section 15 steps 1 to 9 are done locally; nothing is pushed.

**Deviations (all small, none changes the creative direction)**
- OG image is `scene/og.jpg` (the repo ignores `*.png`).
- The scene camera is elevation 27 / azimuth 36 and the roof is lifted as its own tier 6; plates use a dark ramp so the equipment reads (6.1 said ~120 solids, the drawing has 164, 53 KB gz). Audit passed, line check 0.
- Scene items are grouped into seven tier groups (tier-major order, re-audited) so the page moves seven transforms per frame.
- The script file for S3 and the phone bar is `js/page.js` (the plan named `cards.js`). The stage scripts are `system-boot.js`, `system.js`, `system.model.js` as planned.
- Phones: the S2 stage is 5:8 with the drawing wider than the stage, an assembled framing that opens to the whole cabinet, and a tier zoom on focus. Labels hide while the cabinet is assembled. The scene is not fetched on phones until the band shows.
- Pose crossfade is 80 ms, not 140 ms: two arm positions blended longer read as a ghost (same finding as the UMKM page, commit 8c3dc79).
- Step 7 (swap in real poses) had nothing to swap: `block`, `approve`, `rest`, `present` are still on idle stand-ins (CSS palm bar and lean, nod, settle). `think` and `greet` Zaff poses exist and are unused.
- Pending list and rate line removed per owner decisions; `sys.btn.reset` (Replay) removed because the two trace buttons replay.

**Still open**
- The four FAQ answers, the rate line and the language-neutral brief templates are owner-confirmed drafts, not placeholders; the owner reviews them at the review batch.
- No client, proof or engineering-work content exists; both sections are templates behind empty lists.
- `qa-enterprise.mjs` runs locally only; deploy is the owner's call.

**Update (publish):** on the contact card Uul no longer uses `point` (it aims to the viewer's right, away from the email button on the left, and Uul is never mirrored). He stays on `idle` with an occasional blink (`uul-closed`) and takes `relief` for 1.4 s after the email click, together with Zaff's cheer. Row 22 of section 11 now reads: button emphasis ring once on entering S8, no Uul pose change.
