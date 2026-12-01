# UMKM site plan: "Warung workflow"

Site: https://syamsulhudauul.github.io/bisnis/ (source today: `static/bisnis/index.html`, `static/bisnis/umkm-design.css`, art in `static/art/`).
Plan only. No site file is changed by this document. Written from `origin/main` at `2bcaf94` (approved hero "B" deployed).
Checked against `anti-slop-web` (rules cited as AS-n). Written in Mode 3 (Autonomous) from the approved concept.

**Revision 2 (owner answers applied).** Option A approved; "Anda" confirmed; the counter now reads as "any UMKM" (online seller, local brand, small shop); Wann, the flow-chip simulator, the demo-video placeholder and the hidden WhatsApp-demo button are **archived, not deleted**; the Go builder change is accepted; mascot poses are being made now and the build runs on existing poses until they arrive. What is still unanswered is marked `[OWNER TO CONFIRM]` / `[INSERT ...]` and listed in section 16.

---

## 0. Decisions (read first)

### 0.1 Answered by the owner (binding)

| # | Decision | Where it lands |
|---|---|---|
| 1 | **Look: Option A "Warung Diorama" approved.** The static-composite approval gate stays (build step 4). | section 9, 13.4 |
| 2 | **Visitors are addressed as "Anda".** | all copy, section 12 |
| 3 | **The counter is not one specific warung.** It reads as "any UMKM": online sellers, local brands and small shops that use AI/tech as a business tool. One coherent counter mixes a packing end, a local-brand product shelf, a phone with chat and marketplace orders, and a laptop/tablet with a simple order dashboard. | section 6.2, 12 |
| 4 | **Wann, the flow-chip simulator, the "video demo sedang disiapkan" block and the hidden WhatsApp-demo button leave the UMKM page, but are moved to a local archive folder, not deleted.** Proposed path `archive/bisnis-umkm-2026-12/` with a README. | section 1.1, 13.3, 13.4 |
| 5 | **Go builder change accepted:** `renderBisnis()` + `templates/bisnis/` + `content/bisnis/copy.yaml`. | section 13 |
| 6 | **Unanswered, kept as marked placeholders:** FAQ facts (timeline, price, free first consultation, data storage), real proof, WhatsApp number `6281212888355`, the "Saya baca langsung" promise. | section 12, 16 |
| 7 | **Rive later and the font follow the plan's defaults** unless the owner says otherwise: no Rive in v1 (upgrade path kept), Bricolage Grotesque for headings + system font for body. | section 8, 10 |
| 8 | **Mascot poses are being requested from GOOGLEAI_MASTER now.** The build runs on the existing poses and swaps the new ones in when they arrive (fallback and swap procedure in 7.3). | section 7 |

### 0.2 Assumptions made without the owner (can be overturned)

1. **Hero B stays the hero.** It is not moved into the counter scene (reasons in section 5).
2. **The counter scene is a new section directly under the hero**, not a replacement for it.
3. **No Rive in v1.** "Rive or equivalent" is met by a small pose-sprite state machine reusing the crossfade approach already shipped, with state names that map 1:1 to a Rive state machine (section 8).
4. **No Lottie, no WebM in v1.** Small UI loops (badge pulse, tick) are inline SVG/CSS.
5. **No GSAP, no WebGL, no 3D.** Scroll beats use native `position: sticky`, IntersectionObserver and the Web Animations API with a ~40-line FLIP helper. GSAP only if a build session proves WAAPI cannot do a specific effect.
6. **Mascots in the scene are the existing clay-render cutouts (upper body), standing behind an isometric SVG counter.** The counter hides their lower body, which removes the biggest perspective mismatch.
7. **No prices, no metrics, no testimonials in v1.** Anything not real is `[INSERT ...]` or `[OWNER TO CONFIRM]`, and the build fails if one reaches `dist/` (section 14).
8. **The WhatsApp CTA keeps number `6281212888355`** (live in `#ctaBtn` today) until the owner confirms it.
9. **The concept name "Warung workflow" stays as the metaphor** (the warung is the hero B storefront and the brand warmth). The scene itself is generic, so file names use `counter`, not `warung`.

---

---

## 1. What exists today (keep / replace)

| Item | Where | Verdict |
|---|---|---|
| Hero B: plate + layered cast (Uul wave, Zaff idle/blink), 1408×768 canvas, % anchors | `static/bisnis/index.html:296-312`, `static/art/hero/couple/*` (plate 60 KB, Uul 34 KB, Zaff 12 KB ×2) | **Keep as is.** Move into `01-hero.html` untouched. Remove only the Wann actor and its hitbox. |
| Sage/cream tokens, 28px/70px asymmetric radius cards, soft shadows | `static/bisnis/umkm-design.css` (11 KB) | **Keep the palette family**, extend with warm accents (section 10). Split into tokens + per-section CSS. |
| ID/EN toggle, `localStorage` key, `data-i18n` / `data-html` / `data-i18n-alt` / `data-i18n-aria` attributes | inline `window.I18N` + `apply()` in `index.html` | **Keep the behaviour and attribute names**, change where the strings live (section 13). |
| Pose sequencer (`SEQ`, crossfade layers, IO live/pause, `visibilitychange`, `prefers-reduced-motion` gate) | inline script | **Reuse the idea**, extract to `js/mascot.js`, add reactive inputs. |
| Mascot click → bubble response (`respond()`) | inline script | **Keep**, generalise (mascot reacts to scene taps too). |
| Seq poses: Uul idle/grin/closed/wave-mid/wave-up (≈11 KB each), Zaff 0/chin/chin-closed/closed/greet (≈6 KB each) | `static/art/seq/*` | **Reuse** for idle/greet/think states in the scene. |
| Final CTA block + Uul portrait + 3 consultation steps | `#contact` | **Keep structure**, add the pointing pose and a pinned mobile CTA. |
| Language of `#layanan` two solution cards (Jawab pertanyaan / Rapikan pekerjaan) | `#chat`, `#otomasi` | **Replace** with the stacked service cards (section 4, S3). Copy mostly reused. |
| Enterprise page, CV page | `static/bisnis/enterprise/`, `/` | **Untouched. No cross-links** (AS-7). The shared builder change must not alter their output. |

### 1.1 Archived, not deleted (owner decision 4)

These four items are removed from the live UMKM page by the build, but their markup, CSS, JS, copy keys and assets are **moved** into `archive/bisnis-umkm-2026-12/` (section 13.3 has the layout and the README contents). Nothing is destroyed and any of them can be restored from the archive. They are not served: `archive/` is outside `static/` and `templates/`, so `dist/` never contains it, and no page links to it.

| Item | Current location | What the archive receives |
|---|---|---|
| **Wann** | hero actor `.hero-wann` and hitbox `data-mascot="wann"` (`static/bisnis/index.html:302`, `:306`), `.robot-art` portrait block in `#chat` | markup; CSS (`.robot-art`, `.hero-wann`, `wann-float`/`wann-sway`/`react-wann`, `.mascot-bubble[data-who="wann"]`); JS branches; i18n keys (`wannAlt`, `wannBtn`, `reactWann`, `s1r4`); assets `static/art/hero/wann.webp`, `static/art/wann-blink-loop.webp`, `static/art/wann-blink-still.webp` |
| **Flow-chip simulator** | `#workflow-feed` (chips + activity feed) in `#otomasi`, `renderFeed()` | markup; CSS (`.chip-row`, `.chip-btn`, `.activity-feed`, `.demo-box`); JS; i18n `flows`, `tryFlow`, `feed*` keys |
| **Demo-video placeholder** | `.storyboard` / `.film-placeholder` in `#chat` | markup; CSS; i18n `storyLabel`, `storyboardGuide`, `videoLabel`, `videoPending`, `filmTitle`, `frame1-3` |
| **Hidden WhatsApp-demo button** | `.demo-disabled` + `#wa-demo-status` (`hidden`) in `#chat` | markup; CSS; i18n `waDemo`, `waPending` |

Check done for this revision: `wann` appears only in `static/bisnis/index.html` and `static/bisnis/umkm-design.css` (not in Enterprise, CV, templates or the builder), so the Wann assets can be **moved**. At build time, re-grep each asset before moving it; if anything else references it, copy instead of move.

Also snapshot `static/bisnis/index.html` and `umkm-design.css` as they are on `2bcaf94` into the archive (`legacy/`), so the whole previous page is restorable in one step.

Page weakness the plan fixes: the live page ships **empty `data-i18n` elements and fills them in JS**, so with JS off or in a crawler the page is nearly blank. The new build pre-renders Indonesian into the HTML (section 13).

---

## 2. Positioning and the above-the-fold hook

**Position:** Syamsul ("Uul") helps online sellers, local brands and small shops stop losing orders in chats and notebooks, using AI and simple automation as a business tool. Plain, one routine job at a time, nothing to install first.

**One sentence value proposition:** Chat pelanggan numpuk dan pesanan nyelip? Kita rapikan satu pekerjaan dulu, mulai dari chat dan catatan pesanan.

**Hook (hero, copy refresh only; art stays):**
- Badge: `Untuk toko online, brand lokal, dan usaha kecil`
- H1: `Chat pelanggan numpuk, pesanan nyelip? <span>Kita rapikan.</span>`
- Sub: `Saya Uul. Kita mulai dari satu pekerjaan yang bikin repot, misalnya balas "stok masih ada?" atau catat pesanan dari chat dan toko online. Sisanya nanti.`
- Primary CTA: `Chat soal pesanan via WhatsApp` (AS-4: specific action)
- Secondary: `Lihat cara kerjanya` (scrolls to the counter scene)

The old H1 ("Bantu jawab chat pelanggan dan catat pesanan toko.") is accurate but describes a service. The new one names the owner's problem first, which is what a seller scanning on a phone recognises in two seconds.

---

## 3. Audience and the one conversion goal

- **Audience A, middle-aged owners (35–60):** run a toko online, a local brand, a warung, catering, laundry, a salon. Live in WhatsApp. Distrust jargon and "AI". Want to know: will this make my day easier, is it hard, will it cost a lot, will I lose control. Read the first screen only if it is large and plain.
- **Audience B, Gen Z / young owners (18–30):** sell on IG/TikTok and marketplaces, run a small local brand, take orders by DM/WA. Fine with tech words but bored by corporate copy. Respond to playful, tappable things and short sentences.
- **Shared device:** phone, mid-range Android, 4G. Design mobile first.
- **One conversion goal:** tap the WhatsApp consultation button with a prefilled message about customer chat or order routine. Nothing else on the page competes (no email form, no second contact channel, no "download").
- Language: casual natural Indonesian by default; English fully supported by the existing toggle.

---

## 4. Information architecture and section wireframes

Single page, one scroll, no other pages. Anchors: `#top`, `#cara-kerja`, `#layanan`, `#tanya`, `#contact`.

```
S0  Nav            brand mark + Uul · [Cara kerja] [Layanan] [Tanya] · ID/EN · (mobile: WA pill)
S1  Hero B         copy left · approved B scene right (Uul + Zaff, held hands, sage crates)
S2  Counter scene  "Coba ketuk HP-nya"  ← star of the page, 3 beats, mascots react
S3  Layanan        4 stacked cards with line-art: Jawab chat · Catat pesanan · Cek stok & tagihan · Rekap harian
S4  Cara kerja     3 steps (ceritakan → kita cek → sepakati dulu)
S5  Tanya jawab    5 FAQ (native <details>)
S6  CTA            Uul points at the WhatsApp button
S7  Footer         one line, no links to other sites
```

Proof (`[INSERT REAL TESTIMONIAL]`, `[INSERT REAL METRIC]`) has **no section in v1**. A reserved slot between S3 and S4 exists in the template behind `{{ if .Proof }}` and renders nothing until the owner supplies real items (AS-3).

### S0 Nav
Brand mark `uul-mark.png` + "Syamsul Huda (Uul)" (as now). Links: Cara kerja, Layanan, Tanya. Language toggle (as now). On mobile the nav collapses to brand + toggle + a compact `WhatsApp` pill that is the same CTA. Sticky, 56 px, hairline border. No hamburger needed (3 links fit as a horizontal scroll row under the brand on 360 px).

### S1 Hero B (unchanged art)
```
┌───────────────────────────────────────────────────────┐
│ badge                       ┌────────────────────────┐ │
│ H1 (2-3 lines)              │  plate-couple.webp     │ │
│ sub                         │  Uul ✋  🤝 Zaff       │ │
│ [Chat via WhatsApp][Lihat]  │  sage crates behind    │ │
│                             └────────────────────────┘ │
└───────────────────────────────────────────────────────┘
```
Cast layout stays on the 1408×768 percent anchors already in the page. Mobile: copy first, scene below at full width, CTA visible without scrolling past the scene.

### S2 Counter scene ("Coba ketuk HP-nya")
The isometric counter (one L-shaped counter: order desk on the left, packing end on the right, product shelf behind), centred, `aspect-ratio` reserved (4:3 desktop, 1:1 mobile) so there is no layout shift. Uul stands left behind the counter, Zaff right, upper bodies above the counter top.

```
┌─────────────────────────────────────────────────────────────┐
│ kicker: Contoh: satu hari jualan                            │
│ H2: Dari chat numpuk jadi antrean rapi                      │
│                                                             │
│  ┌ stage (sticky on desktop) ───────────────┐  ┌ beats ───┐ │
│  │  shelf: produk brand lokal ▫▫▫ ▫▫        │  │ 1 Numpuk │ │
│  │  Uul  ┌phone┐ [laptop]   Zaff             │  │ 2 Dipilah│ │
│  │ ═════counter══════════╗  packing end     │  │ 3 Rapi   │ │
│  │ [buku][rel tiket]     ║ [boxes][printer] │  │ (text +  │ │
│  │ hint: ketuk HP · buku · meja kemas       │  │  example)│ │
│  └──────────────────────────────────────────┘  └──────────┘ │
└─────────────────────────────────────────────────────────────┘
```

Interaction contract (all real `<button>`s, 44 px minimum, visible focus ring):
- **Phone** → Uul's eyes go wide (`worry`), chat bubbles pop out of the phone one by one and pile over the counter. Each bubble carries a small source chip (`WhatsApp`, `DM`, `Toko online`; plain text chips, no marketplace logos) so the pile reads as "orders from everywhere". A badge shows the pile size.
- **Order notebook** → the pages flip open to a messy spread (crossed-out lines, double entries, sticky notes sticking out); on the laptop/tablet the dashboard rows jumble and one row gets a coral "dobel" mark; Zaff leans in (`think`).
- **Packing table** (optional third tap) → parcels pile up with sticky notes ("alamat?"), the label printer's light blinks coral.
- **Scroll to beat 3, or the "Rapikan" button** → bubbles fly in a stagger onto numbered slips on the **ticket rail**; the notebook closes into a clean ledger; dashboard rows line up with ticks; the label printer slides a label out onto each parcel. Uul `relief`, Zaff `cheer`.
- **Beats text** explains each step with everyday examples for online sellers and local brands (section 12). Beat 3 ends with Uul's `point` toward the S6 button and a link `Lanjut ke WhatsApp`.

Why a ticket rail: the Anatomy rule is "the object is the explanation". A queue is abstract; a rail of numbered slips is something any seller who has packed orders, run a café counter or worked a market stall has seen. The packing end and the dashboard show the same idea for an online seller: order, label, parcel, one at a time. Chaos = loose bubbles + a smeared notebook. Order = slips in a row, one after another.

### S3 Layanan (stacked cards, Keffi-style)
Four cards stacked in `position: sticky` layers (each pins at `top: calc(72px + n*16px)` and the previous one scales to 0.97 and dims slightly as the next slides over). Each card: line-art spot illustration (inline SVG, one stroke weight, two accent fills), title, one-sentence everyday example, and a small `Mau yang ini?` link that opens WhatsApp with the card's topic prefilled. Desktop two-column inside the card (art left, text right); mobile stacked, **no sticky stacking on mobile** (plain list; cheaper and kinder to small screens).

Cards: Jawab chat pelanggan · Catat pesanan · Cek stok dan tagihan · Rekap harian.

### S4 Cara kerja
Three numbered steps on a horizontal rail (mobile: vertical). Each step has a small SVG glyph and a micro-example. A thin line between steps draws itself once when the section enters the viewport (stroke-dashoffset, 600 ms). Zaff peeks from the right edge on step 2 (static cutout, `think` pose).

### S5 Tanya jawab
Native `<details>`/`<summary>` (keyboard and screen reader for free, no JS). Five questions (section 12). Answers that contain facts the owner has not confirmed carry `[OWNER TO CONFIRM]`.

### S6 CTA
Left: heading, one paragraph, three consultation steps (existing), the WhatsApp button. Right: Uul in the `point` pose gesturing at the button; Zaff beside. On enter, Uul switches idle → `point` and the button gets one 600 ms attention pulse (once per view, not a loop). Mobile: Uul above the button pointing down. A **pinned bottom WhatsApp bar** appears on mobile after the hero scrolls out and hides when S6 is visible.

### S7 Footer
`© 2026 Syamsul Huda`. Nothing else. No link to /bisnis/enterprise/ or / (AS-7, owner rule).

---

## 5. Where hero B goes, and why

**Decision: keep hero B as the hero (S1), and bring Uul and Zaff into S2 as the same characters in new poses. Do not move B into the counter scene.**

1. **It is approved and deployed.** Re-staging it means a new approval cycle for the strongest asset the owner has signed off.
2. **The art does not transfer.** B is a rendered clay plate with registered cutouts on one 1408×768 canvas; the counter is a vector isometric object. Putting the held-hands pose inside it would mean new renders of that pose at a different scale and camera, which is the exact situation that caused the rejected ghosting and registration drift (see `scene/INTEGRATION.md`, v2/v3 notes).
3. **Performance.** The hero image is the LCP. It is 60 KB plate plus small cutouts and already preloaded with `fetchpriority="high"`. A scene that needs the Anatomy SVG and JS to be useful must not sit in the LCP path.
4. **Narrative.** Hero = who we are (friendly pair, warm welcome). S2 = what we do (the job). The pair "go to work" at the counter; continuity comes from identical outfits, proportions and the sage crates reappearing as props on the counter.
5. **The hero already does its job as a greeting.** Held greeting pose with body sway, Zaff blink, click reactions. Those stay.

Continuity details: the sage crates from B become the crates in the counter scene (same sage `#e7eee1` family); Uul's navy hoodie and Zaff's mint gear are the only strong colour accents in the scene besides the WhatsApp green on the phone.

---

## 6. The counter scene (S2) in detail

### 6.1 Scope and the Anatomy cost, honestly

Read: `anatomy/SKILL.md` and `examples/desk-computer` (435-line `build.mjs`; ~85 solids, ~850 paths; the generated page is 237 KB raw / ~47 KB gzip; interactive keyboard, CRT drawn in the plane of the case front).

What the counter takes by the same yardstick:
- **Size tier: "Hero-lite"** (SKILL says Figure = 40–80 parts, Hero = 80–150, about 2–4 hours). Target ~80 solids: an L-shaped counter, awning, phone with a screen plane, laptop/tablet with a dashboard screen, notebook, ticket rail with 8 slips, packing end (boxes, tape gun, label printer), product shelf with local-brand goods, crates. That is the top of a Figure by part count and a Hero by interaction (three coordinated states plus an overlay of flying bubbles registered to the SVG).
- **Rough effort:** 4–6 hours for the SVG build and audit (more props than the first draft), plus 2–3 hours to wire the states and registration anchors. The skill also says to have a page open in the browser within the first hour and iterate; the plan's gate (build step 4) does exactly that.
- **Gzip budget from the desk example:** ~85 solids ≈ 47 KB gz, so ~80 solids ≈ 44–50 KB gz. Plan cap: **55 KB gz for the scene SVG**.
- **Audit tooling** (`A.recorder`, `A.settle`, `--audit`) exists for pipes and round parts; the counter has almost none (no pipes; the only cable is the printer lead), so the audit is light. Run the line check (`scripts/lines.mjs`) to zero and read the 4× close-ups, as the skill requires.
- **Trap 1: look.** Anatomy's default is a monochrome engineered-instrument look (dark card, mono type, 4 neutral tones, one white "lit" part). That is the opposite of warm and playful. The kit exposes the whole look through CSS variables on `.iso` (`--anatomy-paper`, `--anatomy-shade-0..3`, `--anatomy-top`, `--anatomy-hi/mid/lo/faint`, `--anatomy-lit`, `--anatomy-halo*`, `--anatomy-weight`), so the plan **re-tones, not re-draws**: cream paper, sand/sage shade ramp, softer weight, warm halo, one lit accent = the phone screen in WhatsApp green. It also drops the Anatomy "Fig n" card chrome and mono labels (words stay out of the drawing, which suits this page).
- **Trap 2: mixed media.** Crisp vector counter + soft clay mascots can look pasted together. Mitigations: soft contact shadows under mascots (CSS blur on a flat ellipse, not on the cutout), matching the same warm light direction, no hard outline on the counter (weight ≤ 0.6, low-contrast stroke), slight shared paper-grain overlay at 4% over both. **Gate:** build a static composite first and get owner approval before any motion (build step 4). Fallback is art-direction option C (section 9).
- **Trap 3: build tool.** Anatomy is a Node build. The repo says "no npm, no framework" for the site (a root `package.json` exists only for `scripts/generate-assets.ts`). So Anatomy runs **at authoring time only** under `scripts/counter-scene/`, vendoring the needed kit files (MIT), and its output (`counter.svg` + `anchors.json`) is committed. CI and Pages never run Node. The shipped runtime is one small hand-written JS file that moves things.
- **WebGL:** Anatomy can add WebGL shaders; **not used** (owner removed WebGL; AS-12).

### 6.2 Parts list (target ~80 solids; each sits on another part)

One scene, one counter, three zones that any small business recognises. Nothing in it says "coffee stall": the goods are generic (blank-label jars and bottles, a tote bag, a boxed set), and every sign or label is blank (words stay out of the drawing).

| Zone | Parts |
|---|---|
| **Base and structure (~20)** | floor plate with soft halo, 4 feet; **L-shaped counter**: long order-desk run + short packing return (rounded slabs, bevelled top, edge trim), 6 front slats with seams, 2 side panels; awning frame (2 posts, 1 rail), awning cloth (5 scallops, sage and cream), hanging bulb (cord, socket, bulb) |
| **Orders in: phone (~8)** | phone body, bezel, screen plane (chat rows drawn in the plane, green header), camera dot, speaker slit, stand wedge, badge circle (count), charging cable stub |
| **Orders in: laptop or tablet with a simple order dashboard (~9)** | base, hinge, lid, screen plane (6 table rows, a tick column, one slot for the coral "dobel" mark), trackpad, keys strip, 2 rubber feet, small stand |
| **Order notebook (~10)** | cover, page block, 2 spread pages (left, right), ribbon, pen, pen clip, 3 sticky notes (coral, yellow, sage), a ring stain |
| **Ticket rail (~14)** | rail bar, 2 end brackets, 8 numbered slips (clip + slip body; numerals as engraved ticks, not text), spike for finished slips |
| **Packing end (~16)** | 3 stacked shipping boxes (kraft, cream, sage), 1 open box with tissue, tape gun, **label printer** (body, roller, feed slot, status light, label strip that slides out), bubble-wrap roll, 3 mailer bags, 1 parcel with a blank label panel, printer lead |
| **Local-brand product shelf (~14)** | wall shelf (2 boards, 2 brackets), 2 bottles, 2 jars with blank labels (lids), folded tote bag, small boxed set with ribbon, tiny plant pot, 3 **sage crates** (carried over from hero B) |
| **Detail passes** | screws on bracket plates, wood-grain seams, a label plate, price-tag stubs (blank), 4× zoom pass over every region per the Anatomy skill |

Anchors exported by the build for the overlay (`anchors.json`, SVG viewBox units): `phoneScreen`, `pileZone` (rect where loose bubbles land), `railSlot[0..7]`, `bookSpread`, `dashRows[0..5]`, `parcelStack`, `printerSlot` (where the label exits), `uulStand`, `zaffStand`, `ctaPoint` (where Uul's pointing aims).

### 6.3 Overlay and registration
Chat bubbles, the badge number and the pointing arrow are **HTML/SVG overlay nodes** (not part of the Anatomy SVG) positioned from `anchors.json` through one scale factor (`stageWidth / viewBoxWidth`). Reasons: they need text (i18n), they move on their own timelines, and Anatomy keeps words out of the drawing. Mobile cap: 12 bubble nodes at once, transform/opacity only.

### 6.4 Scene state model (one pure module, `counter.model.js`)

```
state:  idle → chaosChats → chaosBook → sorted        (beats 0..3)
data:   chats[] (copy.yaml scene.chats, each with a source: wa | dm | shop), orders[] (scene.orders; the dashboard rows)
derived: pileSize, queueLength, labelsPrinted, mascotState(uul), mascotState(zaff)
rules:  tapping phone from idle → chaosChats; tapping book → chaosBook (both can be on)
        tapping the packing table adds unlabeled parcels (chaosPack), also combinable
        scroll to beat 3 or press "Rapikan" → sorted (from any state; prints labels)
        reset → idle (button "Ulang")
```
Everything shown (pile badge count, slip numbers) comes from `chats.length`; nothing is a fake statistic. The chats are labelled as examples in the UI (section 12).

---

## 7. Mascot casting

| Mascot | Role in the site | States used |
|---|---|---|
| **Uul** (navy hoodie, friendly) | Host. Greets in hero, reacts to the mess, relieved at the end, **points at the WhatsApp button** | `idle`, `greet`, `worry`, `relief`, `point` |
| **Zaff** (yellow seal, mint gear pendant) | The workflow thinker. Leans over the counter, thinks at the book, cheers when sorted | `idle`, `think`, `cheer` |
| **Wann** | **Removed from this site** (decision 7). Not drawn, not mentioned | none |

On-model rules (AS-8): same proportions, hoodie `#3F4863`, Zaff's mint gear always visible, Zaff stays the brightest yellow in frame. Every new pose is verified with the archive's `source/verify-identity` script and read at 1× and 2× before it is accepted. Reject: pink matte, ghosting/double edges, jumping proportions (head ≈38% of body for Uul), rough cut-outs, pops between frames (all registered to one baseline and one canvas size).

### 7.1 Mascot state machine (Rive-compatible names)
Inputs: `tap` (trigger), `chaos` (number 0–1), `sorted` (bool), `pointing` (bool), `inView` (bool).
States: `idle`, `greet`, `worry`, `relief`, `point` (Uul); `idle`, `think`, `cheer` (Zaff).
Implementation v1: `js/mascot.js`, pose layers in one `.sprite` (stacked images, opacity crossfade 90–160 ms over an always-opaque base so the base never shows through, same trick as the hero), plus CSS spring transforms (`translateY`, `rotate` ≤ 3°, squash ≤ 4%, per `motion-timing-spec.md`). Idle breathing 1.5 px / 3 s. Phase offsets Uul +0.9 s, Zaff +2.4 s (not synchronised). If Rive is adopted later, the machine, input names and triggers stay; only the renderer inside `mascot.js` changes.

### 7.2 Asset list

**Exists (reuse, no new work):**
- Hero B set: `static/art/hero/couple/plate-couple.webp`, `uul-couple-wave.webp`, `zaff-pet-idle.webp`, `zaff-pet-blink.webp`; also `static/art/uul-mark.png`.
- Uul poses `static/art/seq/uul-{idle,grin,closed,wave-mid,wave-up}.webp` (276×320 canvas, ~11 KB each). Use `idle`, `grin` (as `relief` stand-in until a better one exists), `closed` (blink), `wave-*` (`greet`).
- Zaff poses `static/art/seq/zaff-{0,chin,chin-closed,closed,greet}.webp` (704×384, ~6 KB). Use `0` (idle), `chin`/`chin-closed` (`think`), `greet` (`cheer` stand-in).
- Archive reference and guide: `assets/characters/googleai-master/2026-11-29-character-identity-trio/` (`GUIDE.md`, `PROVENANCE.md`, `loops/zaff-cheer.png` exists as a candidate source for `cheer`).

**To be made:**

| # | Asset | Who | Notes |
|---|---|---|---|
| 1 | **Uul `point`**: right arm extended toward the viewer's right, eyes toward the button, friendly smile; transparent cutout | **GOOGLEAI_MASTER** | Registered to the same canvas/baseline as `uul-idle`. Needed for the S6 payoff (core of the concept). |
| 2 | **Uul `worry`**: wide eyes, small "oh no" mouth, both hands slightly raised, not exaggerated | **GOOGLEAI_MASTER** | Beat-1 reaction. Mild; Uul stays friendly. |
| 3 | **Uul `relief`**: eyes closed, content smile, shoulders down (or a thumbs-up) | **GOOGLEAI_MASTER** | Existing `grin` can stand in for v1. |
| 4 | **Upper-body counter crops** of Uul and Zaff (waist-up, transparent, edge-clean) at counter scale, for every state in 7.1 | **GOOGLEAI_MASTER** (crops of the registered poses, with the same clean matte rules as hero) | The counter hides the lower body, so renders can be waist-up; no feet needed. |
| 5 | **Zaff `cheer`**: flippers up, mouth open, gear visible | **GOOGLEAI_MASTER** (re-render, or clean up `loops/zaff-cheer.png`) | Must not drift in head width/body colour from idle (known issue from `INTEGRATION.md` v2). |
| 6 | **Zaff `lean`** (elbows on counter): used in beat 2 | **GOOGLEAI_MASTER** (optional; `think` can cover it) | Skip if time is short. |
| 7 | Isometric counter scene SVG + `anchors.json` | **Builder session using the Anatomy skill** (this repo, `scripts/counter-scene/`) | ~80 solids, section 6. |
| 8 | Chat bubble (with source chips), badge, slip, dashboard "dobel" mark, arrow overlay art | **Builder session** (inline SVG/CSS) | No raster needed. |
| 9 | 4 line-art spot illustrations for S3 cards; 3 step glyphs for S4 | **Builder session** (hand-written inline SVG, one stroke weight) | No GOOGLEAI needed. |
| 10 | Fonts (display face, section 10) | **Builder session** | Self-host WOFF2 latin subset. |
| 11 | *Optional:* Rive file (`.riv`) for Uul and Zaff | **Owner or a Rive designer** | A `.riv` is authored in the Rive editor (GUI), so an agent session cannot produce it; also the clay raster look needs a mesh-deform rig to look right. Only if the owner commissions it. |

**Needs GOOGLEAI_MASTER: #1, #2, #3, #4, #5 (and optionally #6).** For each: one archive folder `…/2026-12-xx-umkm-warung-poses/` with the registered pose files, a `VERIFY.md` using `source/verify-identity`, and a `PROVENANCE.md` as the trio package has.

Until the new poses arrive, the build ships with the existing poses (see 7.3). The `point` payoff degrades to Uul `greet` plus the overlay arrow.

### 7.3 Fallback poses and the swap procedure (owner decision 8)

The poses are being requested from GOOGLEAI_MASTER now. The build **does not wait**: it runs on existing poses and swaps the new ones in when they land, with no code change.

| State | Fallback now (existing file) | Real asset when delivered |
|---|---|---|
| Uul `idle` | `static/art/seq/uul-idle.webp` | same |
| Uul `greet` | `uul-wave-mid.webp` / `uul-wave-up.webp` | same |
| Uul `worry` | `uul-idle.webp` + overlay "!" mark and a 2° tilt | `static/art/umkm/uul-worry.webp` |
| Uul `relief` | `uul-grin.webp` | `static/art/umkm/uul-relief.webp` |
| Uul `point` | `uul-wave-up.webp` + overlay arrow toward the button | `static/art/umkm/uul-point.webp` |
| Zaff `idle` | `zaff-0.webp` | same |
| Zaff `think` | `zaff-chin.webp` / `zaff-chin-closed.webp` | same |
| Zaff `cheer` | `zaff-greet.webp` | `static/art/umkm/zaff-counter-cheer.webp` |
| Counter crops (waist-up) | existing full-body sprites, cropped by the counter itself (the counter art covers the lower body) | `static/art/umkm/*-counter-*.webp` |

Mechanism: `static/bisnis/js/mascot.js` reads one map, `static/bisnis/mascot-poses.json` (`{ "uul": { "worry": { "src": "...", "fallback": true, "overlay": "bang" } } }`). Swapping = replace the `src`, set `fallback: false`, drop the `overlay`. The build prints the states still on a fallback so the owner can see what is outstanding. A new pose is accepted only after the archive's `verify-identity` script passes and a 1× and 2× visual read shows no ghosting, pink matte or jump in proportion.

---

## 8. Asset-mix decisions (Rive, Lottie, WebM, GSAP/CSS, Anatomy)

| Tool | Decision | Why |
|---|---|---|
| **Anatomy-style isometric SVG** | **Use** for the counter and its props | Matches the concept; the skill's approach (solid shading, interactive, reduced-motion friendly) fits; cost in 6.1. |
| **Pose-sprite state machine (own JS)** | **Use** for mascot states in v1 | Already proven on the live hero; zero new runtime (≈3–4 KB); mascots are clay rasters, which Rive would handle only through a mesh rig. |
| **Rive** | **Not in v1; upgrade path kept** | Needs an `.riv` authored in the Rive editor (not producible by an agent), runtime wasm adds on the order of 100+ KB gzip (verify the current `@rive-app/canvas-lite` size at build), and the benefit over pose-swap is smooth limb motion on rasters that the art pipeline has repeatedly struggled to register. Adopt if the owner commissions a rig; the state machine names are already aligned. |
| **Lottie / dotLottie** | **Not in v1** | The only candidates (badge pulse, tick, sparkle) are 3 small SVG/CSS animations; a Lottie runtime would cost more than the animations. Use only if a designer supplies AE assets. |
| **WebM** | **Not in v1** | Alpha WebM has Safari gaps (needs HEVC with alpha), Gen Z mobile is mostly Safari/Chrome. Existing animated WebP loops stay for any ambient loop; each ≤ 60 KB. |
| **WAAPI + FLIP helper** | **Use** for chat flight, slip landing, card stacking | No dependency; transform/opacity only. |
| **GSAP** | **Not in v1** | Only if WAAPI cannot do a specific effect (e.g. complex scrub); then GSAP core + ScrollTrigger lazily loaded, ≈40 KB gz (verify). |
| **CSS** | **Use** for springs (`linear()`), sticky, hover, `@starting-style` where supported | Spring token in section 10. |

Reference mapping (what the owner can compare): MasGem's isometric desk = counter scene (built with Anatomy, same family as `examples/desk-computer`); Keffi Studio stacked service cards = S3; Dogstudio / Awwwards "Play with the character" = tap-to-react mascots in S2 (kept calm and short); ptreehouse.com motion = the soft ease and slight overshoot in the spring token; Yes Now (Rive + Lottie) = the later upgrade path.

---

## 9. Art-direction options (2–3, with a recommendation)

### Option A: "Warung Diorama" (recommended)
Approved by the owner. Warm cream paper background, a crisp but soft isometric counter (re-toned Anatomy: sand and sage ramps, 0.6 px low-contrast strokes, warm halo), clay mascot cutouts behind it, WhatsApp green only on the phone, coral only on the mess. Cards have rounded asymmetric corners as today. Line-art on the stacked cards in forest green on cream. Most "own identity", plays with the approved hero, interactions are real objects.

```
 ╭───────────── awning (sage/cream stripes) ─────────────╮
   shelf: ▫ bottle ▫ jar ▫ tote ▫ boxed set ▫ sage crates
      (Uul)      ┌phone┐ [laptop ≡≡≡]      (Zaff)
 ═════════ counter ═══════════════╗
  [buku] [ rel tiket ▮▮▮▮▮▮▮▮ ]   ║ [boxes] [label printer]
```
Risks: vector-vs-clay mismatch (mitigations in 6.1, gated by the static composite review). Cost: highest of the three on art, but only one Anatomy build.

### Option B: "Sticker Flat"
Everything as bold flat cut-paper/sticker SVG: thick forest outlines, flat fills, offset drop-shadows, chunky bouncy springs. Counter is a flat 2.5D shop front, not true isometric; S3 cards become the loudest element. Cheapest to build (about 20 flat shapes, no Anatomy), most playful, very light.
Risks: the clay mascots look pasted onto a flat comic background; the owner liked "modern, smooth, light", and thick outlines read more "brutalist" than smooth. Would need flat re-renders of Uul and Zaff (more GOOGLEAI work, new identity risk).

### Option C: "Clay Diorama Plates"
GOOGLEAI_MASTER renders the whole counter scene in the same clay style as hero B as layered plates (plate + object cutouts: phone, book, rail, slips). Interactions are crossfades and CSS transforms on cutouts. Perfect style match with the mascots.
Risks: each state needs new registered cutouts (the repo's `INTEGRATION.md` records registration drift, ghosting and matte problems on exactly this kind of work); weight grows with each layer (WebP cutouts ×15–25); chat bubbles must still be HTML overlays, so the "clay" look stops at the props; interactivity less crisp; no Anatomy.

### Recommendation
**Option A (approved).** It is the only one where the objects are real, tappable and crisp at any size, it keeps the weight low (one SVG ≈ 55 KB gz), and it keeps the approved hero as is. It carries one real risk (style mismatch), so a **gate** is built in: step 4 produces a static composite (counter SVG + existing mascot cutouts, no motion) for the owner to approve. If the owner rejects it, switch the props to Option C (clay plates) but keep the same layout, anchors, state machine and copy. Option B is not recommended.

---

## 10. Design system

### Colour tokens
Existing palette family kept; additions in **bold**.

```css
:root {
  --bg: #faf7ef;            /* paper cream (exists) */
  --cream: #fffdf7;         /* card (exists) */
  --sage: #e7eee1;          /* soft green surface (exists) */
  --sage-line: #bac8b7;     /* hairlines (exists) */
  --sand: #f8e5bd;          /* warm surface (exists as --yellow) */
  --sand-line: #e2d4b9;     /* (exists) */
  --forest: #254e3b;        /* primary button, headings accent (exists) */
  --forest-deep: #173b2b;   /* hover */
  --ink: #20372f;           /* body text (exists as --text) */
  --muted: #45594e;         /* secondary text, ≥ 4.5:1 on --bg (exists) */
  --wa: #1fa855;            /* WhatsApp-ish green: phone screen, chat bubbles, CTA focus ring */
  --wa-soft: #d9f5e3;       /* outgoing bubble */
  --chaos: #e8735a;         /* coral: only the mess (loose bubbles badge, sticky notes) */
  --zaff: #f3c95f;          /* Zaff yellow; stays the brightest in the scene */
  --uul-navy: #3f4863;      /* hoodie navy; used for mascot speech bubble */
}
```
Rules: coral appears only when something is messy; green only when something is done or WhatsApp; forest only for action. Contrast: `--ink` on `--bg` ≈ 12:1, `--forest` on cream ≈ 9:1; check `--wa` text on `--wa-soft` before using it for text (use `--forest` for text on green).

### Typography
- **Display:** `Bricolage Grotesque` (variable, OFL, warm and slightly quirky without being childish), weights 600/800, self-hosted WOFF2 latin subset (target ≤ 28 KB), `font-display: swap`, preloaded for the H1 only.
- **Body:** system stack (existing: `-apple-system … sans-serif`). Zero extra bytes, and it is what both audiences read WhatsApp in.
- Scale (mobile → desktop, `clamp`): H1 `2.15rem → 3.25rem`/1.04/-0.045em; H2 `1.55rem → 2.35rem`/1.1; body `1.0625rem`/1.6 (large for middle-aged readers); small `0.875rem` minimum anywhere.

### Spacing, radius, elevation
- 4 px base: `4 8 12 16 24 32 48 72 112`. Section padding `clamp(48px, 8vw, 112px)` vertical; page gutter 16 px mobile.
- Radii: cards `24 24 44 24` and hero `28 28 70 28` (existing asymmetry kept as brand), buttons `999px`, bubbles `18 18 18 4`.
- Shadow: single soft `--shadow: 0 16px 36px -28px #2e493b` (exists). No hard offset shadows (the old neo-brutalist `4px 4px 0 #0f172a` is gone).

### Motion tokens
```css
--ease-out: cubic-bezier(.22, 1, .36, 1);        /* entering, settling */
--ease-inout: cubic-bezier(.45, 0, .55, 1);      /* loops, breathing */
--ease-in: cubic-bezier(.4, 0, 1, 1);            /* leaving */
--spring-fallback: cubic-bezier(.34, 1.56, .64, 1);
--spring: linear(0, .075, .25, .464, .674, .851, .984, 1.07, 1.114, 1.126, 1.117, 1.094,
                 1.067, 1.041, 1.018, 1.002, .991, .986, .984, .985, .988, .992, .995, .998, 1);
/* damped spring, ζ≈0.55, ≈12% overshoot; use at 450–550 ms. Wrap in @supports (transition-timing-function: linear(0, 1)) and fall back to --spring-fallback. */
--dur-tap: 180ms; --dur-pop: 320ms; --dur-fly: 520ms; --dur-card: 400ms;
```
Rules from `motion-timing-spec.md`: overlap 120–160 ms between movements, overshoot ≤ 3° rotation then settle 120 ms, squash/stretch ≤ 4%, pivots at shoulders/elbows (body never scaled), blink close 80–120 ms.

### Components
Buttons: pill, forest fill, 48 px height (min 44 px target), hover lifts 2 px with the soft shadow; `:focus-visible` is a 3 px `--wa` ring with 2 px offset. Cards: cream, 1 px `--sage-line`, asymmetric radius. Chat bubble: `--wa-soft` fill, 18/18/18/4 radius, 14 px text, sender line in `--muted`. Slip: cream paper with a coral number tab turning to forest when sorted. Mascot speech bubble: existing `.mascot-bubble` with `data-who` colours (navy for Uul, deep amber for Zaff).

### Layout
Container max 1140 px (existing). Counter stage max 880 px. 12-column grid collapses to one column under 720 px. All images have intrinsic `width`/`height` or `aspect-ratio`.

---

## 11. Motion plan per section

All durations/easings reference the tokens in section 10. "RM" = fallback under `prefers-reduced-motion: reduce`. Global rules for every row: pause animations when the element is offscreen (IntersectionObserver, ≥35% enters, <10% leaves, as the page does today) and when `document.hidden`; transforms and opacity only; keyboard and click trigger the same thing as pointer.

| # | Section / element | What moves and why | Trigger | Duration / easing | Asset type | RM fallback |
|---|---|---|---|---|---|---|
| 1 | S1 Hero: Uul | Held greeting pose with body sway (guides the eye, friendly). Already live | load, then loop while in view | sway 5.2 s `--ease-inout`, rotate ±1.2°, pivot bottom | CSS on existing WebP cutout | Still pose, no sway |
| 2 | S1 Hero: Zaff | Blink every ≈1.8 s (alive, not busy) | loop, in view | close 120 ms, opacity swap over idle | existing pose layer | Eyes open still |
| 3 | S1 Hero: click/tap on Uul or Zaff | Short bubble reply + tiny bounce (reacts to the visitor) | click / Enter / Space | bounce 320 ms `--spring`; bubble 220 ms ease-out | CSS + existing `respond()` | Bubble text appears instantly, no bounce |
| 4 | S1 Hero: scroll cue | Small "Lihat cara kerjanya" arrow bobs once after 2.5 s idle (guides to S2) | 2.5 s after load, once | 400 ms `--spring`, 1 cycle | CSS | Static arrow |
| 5 | S2: stage enter | Awning drops 12 px and settles; counter props fade up in a 60 ms stagger (introduces the scene) | enter viewport ≥35%, once | 520 ms `--ease-out`, 60 ms stagger | CSS on SVG groups | All visible immediately |
| 6 | S2: mascots idle | Breathing 1.5 px/3 s; Uul blink every 4–6 s; Zaff phase +2.4 s | loop, in view | 3 s `--ease-inout` | pose sprite machine (7.1) | Still `idle` poses |
| 7 | S2: hint "Ketuk HP-nya" | Phone gives one small wiggle after 3 s without interaction (invites the tap) | idle 3 s, once per view | 450 ms `--spring`, rotate ±3° | CSS on SVG group | Static hint text with arrow |
| 8 | S2: tap phone | Screen lights, bubbles pop out one by one and land on the pile, badge count ticks up, Uul → `worry` (shows the problem) | click / Enter / Space | pop 320 ms `--spring`, stagger 90 ms, 6–8 bubbles (≈1 s total) | WAAPI overlay + pose machine | Pile appears at once (final layout), Uul `worry` still, badge shows number |
| 9 | S2: tap order book | Pages flip open to the messy spread; sticky notes flick out; dashboard rows jumble and one gets a coral "dobel" mark; Zaff → `think` (shows the second pain) | click / Enter / Space | flip 400 ms `--ease-out`, notes 180 ms stagger | SVG transform (rotateY emulated with scaleX + skew) | Spread shown open immediately |
| 10 | S2: beat 3 / "Rapikan" | Bubbles fly in an arc from the pile into the numbered slips on the rail; the book closes into a clean ledger; dashboard rows line up with ticks; the label printer slides a label onto each parcel (400 ms, 90 ms stagger); slip tabs flip coral → forest; Uul `relief`, Zaff `cheer` (explains workflow, the payoff) | scroll to beat 3 (sticky track) OR button press | fly 520 ms `--spring`, stagger 70 ms, total ≤ 1.4 s; tabs 180 ms | WAAPI + FLIP helper, overlay nodes | Final tidy state shown instantly (still, no flight, labels already on parcels) |
| 11 | S2: beat text | Active beat highlights, others dim to 55%; text swaps with a 150 ms fade (keeps the reader oriented) | beat becomes active (IO center line) | 150 ms ease | CSS | Active beat highlighted, no fade |
| 12 | S2: beats on mobile | 3 tab buttons "1 Numpuk / 2 Dipilah / 3 Rapi" replace the scroll track; first view auto-plays 1→3 once with 1.2 s per beat, then waits for taps | enter viewport, once; then taps | 150 ms swap | CSS + same state module | No autoplay; tabs show static states |
| 13 | S2: reset | "Ulang" button replays idle → chaos → sorted | click | 300 ms | state module | Button shows idle state |
| 14 | S3: stacked cards | Each card pins (native sticky); the previous card scales to 0.97 and dims to 85% while the next slides over (like a stack of menu cards) | scroll (CSS scroll-driven `animation-timeline: view()` where supported; else IO adds a class) | 400 ms `--ease-out` for the class fallback | CSS | Plain list: no stacking, no scale |
| 15 | S3: line art | Stroke of each illustration draws once on enter (explains "this is the job") | card enters, once | 700 ms `--ease-out` | SVG `stroke-dashoffset` | Fully drawn |
| 16 | S3: `Mau yang ini?` link | Arrow nudges 3 px right on hover/focus | hover / focus | 180 ms | CSS | Arrow static |
| 17 | S4: connecting line | Line between steps draws in left to right (the order of the process) | section enters, once | 600 ms `--ease-out` | SVG | Drawn |
| 18 | S4: Zaff peek | Zaff slides 24 px in from the edge on step 2 (character beat) | step 2 enters, once | 450 ms `--spring` | CSS on static cutout | Zaff static in place |
| 19 | S5: FAQ open/close | Panel height eases open (no jump) | click / Enter / Space | 220 ms `--ease-out` (`interpolate-size` where supported; else instant) | CSS | Instant |
| 20 | S6: Uul `point` | Uul switches idle → `point` and the CTA button gives one attention pulse (guides to the one conversion action) | S6 enters ≥50%, once per view | pose 160 ms crossfade; pulse 600 ms `--spring`, one cycle | pose machine + CSS | Uul `point` pose shown still; no pulse |
| 21 | S6: CTA hover/press | Button lift 2 px; press scales 0.98 (responds to the visitor) | hover / active | 150 ms | CSS | Colour change only |
| 22 | Mobile pinned WA bar | Slides up 100% → 0 after hero leaves view; hides near S6 | scroll | 220 ms `--ease-out` | CSS | Appears without slide |
| 23 | Language toggle | Text swap with a 120 ms opacity fade on changed nodes | click | 120 ms | CSS | Instant swap |

Budgets: no more than 24 animated nodes at once on mobile; after a state change finishes, `will-change` is removed (the page already scopes `will-change` to live frames).

Not included, on purpose (AS-9/10): no scroll hijack (the stage uses native sticky; the wheel is never intercepted), no particle backgrounds, no parallax layers, no forced intro, no looping decorative motion beyond breathing and blink.

---

## 12. Copy drafts

Language: casual natural Indonesian first, English second. Anything not real is marked. "Contoh" is used wherever data is illustrative.

### 12.1 Hero (S1)
| key | id | en |
|---|---|---|
| `hero.badge` | Untuk toko dan usaha kecil | For shops and small businesses |
| `hero.h1` | Chat pelanggan numpuk, pesanan nyelip di buku? `<span>Kita rapikan.</span>` | Customer chats piling up, orders lost in the notebook? `<span>Let's tidy it up.</span>` |
| `hero.sub` | Saya Uul. Kita mulai dari satu pekerjaan yang bikin repot, misalnya balas "stok masih ada?" atau catat pesanan dari chat. Sisanya nanti. | I'm Uul. We start with one job that's a hassle, like answering "is it in stock?" or recording orders from chat. The rest comes later. |
| `hero.cta` | Chat soal pesanan via WhatsApp | Chat about orders on WhatsApp |
| `hero.cta2` | Lihat cara kerjanya | See how it works |

### 12.2 Counter scene (S2)
| key | id | en |
|---|---|---|
| `scene.kicker` | Contoh: satu hari jualan | Example: one day of selling |
| `scene.h2` | Dari chat numpuk jadi antrean rapi | From a pile of chats to a tidy queue |
| `scene.intro` | "Workflow" itu cuma urutan kerja yang sama setiap hari: pesanan masuk, dicek, dicatat, dikemas, dibalas. Kalau urutannya jelas, bagian yang berulang bisa dibantu komputer. | "Workflow" just means the same order of work every day: an order comes in, gets checked, recorded, packed, answered. When the order is clear, the repeating parts can be helped by a computer. |
| `scene.hint` | Ketuk HP-nya, buku pesanannya, lalu meja kemas | Tap the phone, the order book, then the packing table |
| `scene.note` | Ilustrasi contoh, bukan data toko sungguhan | Illustration with sample data, not a real shop's data |
| `scene.beat1.title` | 1. Pesanan masuk dari mana-mana | 1. Orders arrive from everywhere |
| `scene.beat1.body` | Tanya stok, bukti transfer, pesanan dari WhatsApp, DM, dan toko online. Semua nyampur di satu layar, jadi ada yang kelewat. | Stock questions, transfer receipts, orders from WhatsApp, DMs and your online shop. All mixed on one screen, so something gets missed. |
| `scene.beat2.title` | 2. Dipilah dulu | 2. Sort first |
| `scene.beat2.body` | Mana yang cuma tanya, mana yang pesan, mana yang bayar. Catatannya pun begitu: buku dicoret, tabel dobel, paket belum ada alamat. | Which one is a question, an order, a payment. The records are the same: a crossed-out notebook, a doubled table row, a parcel with no address. |
| `scene.beat3.title` | 3. Jadi antrean satu per satu | 3. One by one in a queue |
| `scene.beat3.body` | Tiap pesanan dapat nomor, dicatat sekali, label kirimnya siap dicetak, dan yang butuh keputusan Anda tetap sampai ke Anda. | Each order gets a number, is recorded once, its shipping label is ready to print, and anything that needs your decision still reaches you. |
| `scene.chats[0..4]` (example text) | "Kak, tote bag hijau masih ada?" · "Sudah transfer ya kak 🙏" · "Sambalnya bisa dikirim hari ini?" · "Pesan 2, alamat sama kayak kemarin" · "Kak?? dibaca doang 😅" | "Hi, is the green tote bag in stock?" · "Transferred already 🙏" · "Can the sambal ship today?" · "Order 2, same address as last time" · "Hello?? only read it 😅" |
| `scene.src.wa` / `.dm` / `.shop` (chips) | WhatsApp / DM / Toko online | WhatsApp / DM / Online shop |
| `scene.badge` | `{n}` chat belum dibalas (contoh) | `{n}` unanswered chats (sample) |
| `scene.dup` (dashboard mark) | dobel | duplicate |
| `scene.btn.sort` | Rapikan | Tidy up |
| `scene.btn.reset` | Ulang | Replay |
| `scene.uul.worry` | Waduh, banyak banget. Yang mana dulu? | Whoa, that's a lot. Which first? |
| `scene.zaff.think` | Hmm, ada pesanan dobel di tabel. Kita urutkan dulu. | Hmm, there's a doubled order in the table. Let's put it in order. |
| `scene.uul.relief` | Nah, jalurnya jelas. Nggak ada yang nyelip. | There. Clear path. Nothing slips through. |
| `scene.zaff.cheer` | Yang butuh keputusan Anda tetap ke Anda ya. | Anything that needs your decision still goes to you. |
| `scene.aria` | Ilustrasi interaktif meja jualan: HP pelanggan, laptop dengan tabel pesanan, buku pesanan, rel tiket, dan meja kemas. Ada tombol untuk melihat chat numpuk dan merapikannya. | Interactive selling-counter illustration: a phone, a laptop with an order table, an order book, a ticket rail and a packing table, with buttons to see chats pile up and tidy them. |

### 12.3 Layanan (S3)
Examples cover three kinds of reader on purpose: an online seller (O), a local brand (L) and a small shop (S).

| key | id | en |
|---|---|---|
| `svc.h2` | Pekerjaan yang biasa kita rapikan | Jobs we usually tidy up |
| `svc1.title` / `.body` | Jawab chat pelanggan / Pertanyaan yang sama berulang ("stok ada?", "ongkir ke mana?", "ukuran apa saja?") dijawab dari data usaha Anda. Yang perlu keputusan, seperti retur, diteruskan ke Anda atau staf. | Answer customer chats / Repeat questions ("in stock?", "shipping to…?", "which sizes?") answered from your business's data. Anything needing a decision, like returns, goes to you or your staff. |
| `svc1.example` | O: pembeli tanya "ready?" di DM jam 11 malam, dijawab dari daftar stok. · L: pertanyaan bahan dan ukuran dijawab dari katalog produk. | O: a buyer asks "available?" in a DM at 11 pm, answered from the stock list. · L: questions about materials and sizes answered from the product catalogue. |
| `svc2.title` / `.body` | Catat pesanan / Pesanan dari WhatsApp, DM, dan toko online dikumpulkan di satu tabel, lengkap alamat dan jumlahnya, tanpa disalin satu-satu. | Record orders / Orders from WhatsApp, DMs and your online shop collected in one table, with address and quantity, no copy-pasting. |
| `svc2.example` | O: pesanan marketplace dan WhatsApp masuk ke satu spreadsheet. · S: pesanan antar dari chat tercatat rapi. | O: marketplace and WhatsApp orders land in one spreadsheet. · S: delivery orders from chat recorded neatly. |
| `svc3.title` / `.body` | Cek stok dan tagihan / Stok menipis memunculkan pengingat. Bukti transfer yang jumlahnya beda dari tagihan diteruskan ke Anda untuk dicek. | Check stock and payments / Low stock raises a reminder. Transfer receipts that differ from the bill are passed to you to check. |
| `svc3.example` | L: stok produk batch terbatas tinggal 5, ada pengingat produksi. · S: transfer kurang Rp 5.000 ditandai. (angka contoh) | L: a limited-batch product down to 5, with a production reminder. · S: a transfer short by Rp 5,000 flagged. (sample numbers) |
| `svc4.title` / `.body` | Label kirim dan rekap harian / Label kirim siap dicetak, pesanan dobel sudah ditandai, dan rekap hari itu tinggal Anda cek. | Shipping labels and daily recap / Shipping labels ready to print, duplicate orders flagged, and the day's recap ready for you to check. |
| `svc4.example` | O: 20 pesanan hari ini, 20 label siap cetak. (angka contoh) · L: rekap penjualan per produk untuk rapat mingguan. | O: 20 orders today, 20 labels ready to print. (sample number) · L: a sales recap per product for the weekly meeting. |
| `svc.link` | Mau yang ini? | Want this one? |
| `svc.example.label` | Contoh | Example |

(All numbers in examples are illustrative and carry the visible tag "contoh"; none is a claim about a real client.)

### 12.4 Cara kerja (S4)
| key | id | en |
|---|---|---|
| `how.h2` | Mulainya begini | How it starts |
| `how1` | Ceritakan siapa yang mengerjakannya, bagian mana yang bikin repot, dan apa yang ingin diperbaiki. | Tell me who does it, which part is a hassle, and what you'd like to improve. |
| `how2` | Kita cek info yang dibutuhkan, alat mana yang perlu disambungkan, dan bagian mana yang masih perlu dicek orang. | We check what information is needed, which tools to connect, and which parts still need a person. |
| `how3` | Kalau cocok, kita sepakati dulu apa yang dikerjakan dan cara mengecek hasilnya. | If it's a fit, we first agree on what gets done and how to check the result. |

(Steps 1–3 are the shipped copy, kept verbatim.)

### 12.5 FAQ (S5)
| q (id) | a (id) | status |
|---|---|---|
| Perlu ganti HP atau aplikasi? | Nggak harus. Kita mulai dari yang sudah Anda pakai, misalnya WhatsApp dan spreadsheet. | `[OWNER TO CONFIRM: true for the WhatsApp Business setup]` |
| Chat pelanggan dijawab sendiri tanpa saya tahu? | Aturan jawabnya kita sepakati dulu. Hal yang perlu keputusan, seperti retur atau komplain, diteruskan ke Anda atau staf. | consistent with shipped copy |
| Berapa lama sampai jalan? | `[OWNER TO CONFIRM: typical time for a first small workflow, e.g. "beberapa hari sampai dua minggu"]` | placeholder |
| Berapa biayanya? | `[OWNER TO CONFIRM: price range, or "kita bahas setelah Anda cerita pekerjaannya"]` | placeholder |
| Data pelanggan saya aman? | `[OWNER TO CONFIRM: what is stored, where, who can see it, and how to delete it]` | placeholder, must not be invented |

English equivalents follow the same pattern; to be written in the build session from the confirmed answers.

### 12.6 CTA (S6) and footer
| key | id | en |
|---|---|---|
| `cta.h2` | Ceritakan satu pekerjaan yang paling bikin repot | Tell me about the one job that's the most hassle |
| `cta.p` | Sebutkan juga alat yang biasa dipakai, misalnya WhatsApp atau spreadsheet. Kita lihat bareng mana yang bisa dirapikan dulu. | Mention the tools you use, like WhatsApp or a spreadsheet. We'll look together at what to tidy first. |
| `cta.btn` | Chat soal pesanan via WhatsApp | Chat about orders on WhatsApp |
| `cta.wa` (prefilled text) | Halo Syamsul, saya punya satu pekerjaan rutin di toko yang ingin dirapikan: [tulis pekerjaannya, misalnya jawab chat stok atau catat pesanan]. | Hi Syamsul, I have one routine job in my shop I'd like to tidy up: [write the job, e.g. answering stock chats or recording orders]. |
| `cta.uul` (bubble) | Ceritanya boleh singkat. Saya baca langsung. | A short message is fine. I'll read it myself. |
| `footer` | © 2026 Syamsul Huda | © 2026 Syamsul Huda |

Check: `cta.uul` ("saya baca langsung") is a commitment about response behaviour; `[OWNER TO CONFIRM]` before shipping.

### 12.7 Alt text, ARIA (kept in the same data file)
Hero alt (new, matches B): "Di depan warung dengan peti hijau sage, Uul berpose menyapa. Zaff berdiri di sebelahnya, tangan mereka bergandengan." / "In front of a shop stall with sage-green crates, Uul greets the visitor. Zaff stands beside Uul and they hold hands." Scene alt/ARIA: `scene.aria` above. Mascot buttons: "Uul, tekan untuk membaca sapaannya." (existing pattern).

### 12.8 Banned phrases check (AS-1, AS-4)
No "solusi terbaik", "transformasi digital", "next-level", "unlock", "seamless". CTAs are always a specific action ("Chat soal pesanan via WhatsApp", "Mau yang ini?"). No "Learn more" / "Get started". There is no live-demo CTA anywhere.

---

## 13. Data file, build and file map

### 13.1 Existing convention (finding)
- The portfolio (`/`) is generated: `content/site.yaml` + `content/work/*.md` + `templates/*.html` through `cmd/build/main.go` into `dist/`.
- The UMKM page is **not** generated: it is a hand-written static file copied as is (`copyTree(static/bisnis → dist/bisnis)`, `cmd/build/main.go:185`). Its copy lives in an **inline `window.I18N = {id:{...}, en:{...}}` object** with `data-i18n`, `data-html`, `data-i18n-alt`, `data-i18n-aria` attributes filled by JS; Indonesian is not pre-rendered.
- So there is no clean data file for the UMKM page. This plan **proposes** one that matches the repo's own convention.

### 13.2 Proposal
- **One data file for copy:** `content/bisnis/copy.yaml`, with top-level `id:` and `en:` maps (same key names as today's `I18N` where they exist; new keys from section 12; scene data under `scene:`; FAQ and cards as lists). Placeholders are real strings that start with `[OWNER TO CONFIRM` or `[INSERT`.
- **Generator change (small, ~80 lines in `cmd/build/main.go`):** `renderBisnis()` loads `copy.yaml`, parses `templates/bisnis/*.html`, pre-renders **Indonesian into the HTML** (readable without JS, good for crawlers and slow phones), embeds the English strings as one JSON `<script type="application/json" id="copy-en">`, and writes `dist/bisnis/index.html`. `static/bisnis/` still copies as today for CSS/JS/art. `static/bisnis/enterprise/` and its output are unchanged; sitemap unchanged.
- **Client i18n** keeps the same attributes and `localStorage` key, but swaps from the embedded JSON and the pre-rendered ID, not from an empty page.
- **Status:** the owner accepted this change (decision 5). The old fallback (inline `copy.js`, no ID pre-render) is dropped.
- **Archive step:** the same build phase that introduces `renderBisnis()` moves the four retired items into `archive/bisnis-umkm-2026-12/` (13.3, step 2 of 13.4). The builder never reads `archive/`.

### 13.3 File map (one file per section, one data file, plus the archive)

```
content/bisnis/copy.yaml                 ← the one copy/data file (id + en + scene data + FAQ + cards)

templates/bisnis/
  layout.html                            document shell, <head>, includes, font preload, JSON-LD (none)
  00-nav.html                            S0
  01-hero.html                           S1 (hero B, moved verbatim, Wann removed)
  02-counter.html                         S2 (stage shell, hotspots as <button>, beats, inline counter.svg)
  03-layanan.html                        S3 (4 stacked cards, inline SVG art)
  04-cara-kerja.html                     S4
  05-tanya.html                          S5
  06-cta.html                            S6 (+ mobile pinned bar)
  07-footer.html                         S7

static/bisnis/
  css/tokens.css                         section 10 tokens (replaces :root block in umkm-design.css)
  css/base.css                           reset, type, buttons, focus, utilities, reduced-motion global
  css/nav.css  hero.css  counter.css  layanan.css  cara-kerja.css  tanya.css  cta.css
  js/core.js                             i18n switch, live/IO controller, motion helpers (FLIP, spring), lazy loader
  js/mascot.js                           pose-sprite state machine (7.1), click reactions
  js/counter.js                           scene (loaded lazily): model + overlay + beats + hotspots
  js/counter.model.js                     pure state module (6.4), unit-testable in Node
  js/layanan.js                          IO class fallback for the stacked cards (CSS scroll-driven is primary)
  js/cta.js                              Uul point trigger, pinned bar
  mascot-poses.json                      state → pose file map, fallback flags (7.3)
  scene/counter.svg                      generated by Anatomy build (inlined into 02-counter.html at build time)
  scene/anchors.json                     phone/pile/rail/book/mascot/CTA anchors
  fonts/bricolage-grotesque-latin.woff2
  umkm-design.css                        (existing) kept until the cut-over, then removed

static/art/umkm/                         new poses and crops (GOOGLEAI_MASTER output), pose-state names in file names:
  uul-point.webp uul-worry.webp uul-relief.webp
  uul-counter-{idle,worry,relief,point}.webp  zaff-counter-{idle,think,cheer}.webp

scripts/counter-scene/                   authoring-time only (Node), not run in CI
  build.mjs                              Anatomy build: parts list from 6.2 → counter.svg + anchors.json
  kit/                                   vendored Anatomy kit files used (MIT)
  README.md

assets/characters/googleai-master/2026-12-xx-umkm-warung-poses/   new archive folder (GUIDE/PROVENANCE/VERIFY as the trio package)

archive/bisnis-umkm-2026-12/             owner decision 4: retired UMKM items, moved not deleted; never served, never linked
  README.md                              what was moved, from where (file + line on 2bcaf94), why, how to restore
  wann/                                  hero actor + hitbox markup, .robot-art block, CSS, JS branches, i18n keys, assets (wann.webp, wann-blink-loop.webp, wann-blink-still.webp)
  flow-chip-simulator/                   #workflow-feed markup, renderFeed(), CSS, i18n flows/tryFlow/feed* keys
  demo-video-placeholder/                .storyboard/.film-placeholder markup, CSS, i18n keys
  wa-demo-button/                        .demo-disabled + #wa-demo-status markup, CSS, i18n keys
  legacy/index.html  legacy/umkm-design.css   full snapshot of the page at 2bcaf94

scripts/preflight.sh                     add: fail if `[INSERT` or `[OWNER TO CONFIRM` appears in dist/
```

Section CSS/JS are separate files by section (HTTP/2 on Pages makes this fine); `counter.*` JS and CSS load lazily, others are small and `defer`.

### 13.4 Build order (each step is one reviewable commit; gates marked ★)

1. **Safe refactor, no visual change.** Add `content/bisnis/copy.yaml` from today's `I18N` (ID+EN), `renderBisnis()` and templates that reproduce the current page. Parity check: rendered text equals today's. Add the placeholder guard to `preflight.sh` (fails on `[INSERT` and `[OWNER TO CONFIRM` in `dist/`).
2. **Archive and remove the four retired items.** Create `archive/bisnis-umkm-2026-12/` first: snapshot the page into `legacy/`, then **move** (not delete) the Wann, flow-chip simulator, demo-video placeholder and WhatsApp-demo markup, CSS, JS, i18n keys and assets into their folders, and write the README (item, original file and line on `2bcaf94`, what moved, how to restore). Re-grep each asset before moving it; copy instead of move if anything else references it. Then remove the items from the templates, CSS and JS. Verify: `make check` passes, no dead references (`grep -ri wann dist/bisnis/index.html` is empty), nothing under `archive/` appears in `dist/`, Enterprise and CV output is byte-identical to before.
3. **Hero and chrome.** Move S0/S1 into templates (hero B art untouched, Wann already gone), ship the new hero copy ("Anda").
4. ★ **Static counter composite.** Anatomy build produces `counter.svg` and `anchors.json` (the any-UMKM counter of 6.2); place existing mascot cutouts behind it; **no motion**. Owner approves the look (Option A gate). The GOOGLEAI_MASTER pose requests are already in flight (owner decision 8); no waiting.
5. **Mascot state machine** on the fallback poses (7.3); extract `mascot.js` from the inline script; hero behaviour identical (regression check). `mascot-poses.json` is created with every non-final state flagged `fallback: true`.
6. **Scene interactions.** Model, hotspots, bubble overlay with source chips, dashboard and label-printer states, beats (desktop sticky + mobile tabs), keyboard, reduced-motion static states.
7. **S3–S7.** Stacked cards with line art and the O/L/S examples, steps, FAQ (placeholders intact), CTA with pointing, pinned mobile bar.
8. **Swap in the real poses whenever they arrive** (can happen between any two steps): drop files into `static/art/umkm/`, update `mascot-poses.json`, run the identity check; the build prints the remaining fallback states.
9. **Motion polish and budgets.** Tune springs; check every row of section 11; measure against section 14; fix.
10. ★ **QA and review.** 375/768/1100/1440, ID and EN, reduced-motion emulation, keyboard-only pass, offscreen pause check, throttled-CPU phone profile; run the anti-slop checklist and the line check on `counter.svg`. Owner reviews the PR; deploy is the owner's call (not part of the build session).

Parallelisable: the pose swap (8) runs whenever the art lands; S3 line art can be built at any point.

---

## 14. Performance budget and accessibility

### Budget (hard limits; a build session must measure and report)
| Item | Budget |
|---|---|
| Initial HTML (ID pre-rendered) | ≤ 30 KB gz |
| Initial CSS (tokens + base + nav + hero, inline critical optional) | ≤ 14 KB gz |
| Initial JS (core + mascot) | ≤ 10 KB gz |
| Fonts | ≤ 30 KB (one WOFF2) |
| Hero art above the fold (existing plate + cutouts) | ≤ 130 KB (today ≈ 120 KB) |
| **Initial transfer, mobile, before any scroll** | **≤ 250 KB** |
| Counter scene (lazy, `rootMargin: 600px`) | SVG ≤ 55 KB gz + `counter.*` JS ≤ 10 KB gz + CSS ≤ 6 KB gz |
| Mascot pose files (lazy, per state) | ≤ 14 KB each, ≤ 110 KB total |
| Full page after scrolling everything | ≤ 700 KB gz |
| Runtime libraries (GSAP/Rive/Lottie) | 0 in v1 (a later add needs a justification and a separate lazy budget) |
| Mobile targets | LCP < 2.5 s on mid-range Android 4G, CLS 0 (all stages have reserved aspect ratio), INP < 200 ms, long tasks < 50 ms during scene transitions |
| Concurrency | ≤ 24 animated nodes at a time on mobile, no `filter`/`backdrop-filter` animation, no layout-triggering animation |
| Offscreen | all loops and timers stop when out of view or tab hidden; state resumes (as the page does today) |
| No autoplay video | none exists; no media > 100 KB above the fold other than the existing hero plate |

### Accessibility
- Scene is a `role="group"` with `aria-labelledby` and a text description (`scene.aria`). Hotspots are real `<button>`s with names ("Ketuk HP pelanggan untuk melihat chat numpuk", "Buka buku pesanan", "Rapikan chat"), ≥44 px, visible `:focus-visible`. Flow is fully operable by keyboard (Tab, Enter, Space); no hover-only behaviour.
- State changes announced in one polite live region ("6 chat belum dibalas", "Chat sudah berurutan"). Beat text is real DOM text, never inside the SVG.
- Reduced motion: mascots still, scene shows the three states as instantly switched, captioned stills (beat tabs still work); no stroke-draw, no stack scale, no pulse; no autoplay.
- Contrast ≥ 4.5:1 for body and button text; coral and green are never the only carriers of meaning (the badge also carries a number, the slips also carry numbers).
- Language toggle: `lang` attribute is updated, `aria-pressed` on the buttons (as today); `localStorage` access wrapped in try/catch (as today).
- Decorative art `aria-hidden`; informative art has alt text from the data file; cast on the hero keeps its existing alt.
- Touch targets ≥ 44 px; minimum text 14 px; the 17 px body text is chosen for middle-aged readers.
- FAQ uses native `<details>`.

### Anti-slop checklist (for the reviewer)
AS-1 no buzzwords: checked in 12.8. AS-2 plain Indonesian with everyday examples (chat, catat pesanan, rekap harian): yes. AS-3 fake proof: none; placeholders only. AS-4 specific CTAs: yes. AS-5 no live-demo CTA: none (hidden demo button deleted). AS-6 no purple/blue SaaS gradient, no three glass cards, no generic Lucide set: cream/sage/forest, cards are asymmetric, art is custom. AS-7 own identity, no cross-links: yes (S7 is link-free). AS-8 mascots on-model: gate in 7. AS-9 no scroll-jack/particles/parallax everywhere: none. AS-10 each animation has a job: table column "why". AS-11 reduced motion, offscreen pause, keyboard, lightweight mobile: yes, per row. AS-12 no WebGL/3D: none (Anatomy shaders unused).

---

## 15. Self-contained build notes (for a fresh session)

- Start from `origin/main` (`2bcaf94` or later). Do not touch `static/bisnis/enterprise/`, the CV (`templates/`, `static/style.css`) or the `lamprey` workspace.
- Read: this plan, `anti-slop-web`, `assets/characters/googleai-master/2026-11-29-character-identity-trio/GUIDE.md`, `…/scene/INTEGRATION.md`, `…/site-motion/motion-timing-spec.md`, and `static/bisnis/index.html` (current behaviour to preserve: language switch, pose sequencer, IO live control, click reactions).
- Anatomy: `anatomy/SKILL.md`, `references/craft.md`, `examples/desk-computer/` (closest example). Build with `node scripts/counter-scene/build.mjs`, audit the geometry, run the line check to zero, zoom to 4× in both themes (the site only needs the light theme).
- Verification commands that already exist: `make check` (vet + build), `scripts/preflight.sh`. Browser checks with the gstack `/browse` skill (never the Chrome MCP tools).
- Never ship `[INSERT …]` or `[OWNER TO CONFIRM …]` to `dist/`: the build must fail on them (step 1).
- Do not re-add: UMKM technical case studies, the product guessing game, WebGL/3D. The demo-video placeholder, the flow-chip simulator, the hidden WhatsApp-demo button and Wann stay off the page and live in `archive/bisnis-umkm-2026-12/` (moved, never deleted).

---

## 16. Status of owner decisions and what is still open

### 16.1 Answered (applied in this revision)
Option A + static-composite gate · "Anda" · counter reads as any UMKM (6.2) · Wann / flow-chip simulator / demo-video placeholder / hidden WhatsApp-demo button archived to `archive/bisnis-umkm-2026-12/` · Go builder change · Rive later and font default to the plan (no Rive in v1, Bricolage Grotesque + system body) · build runs on existing poses and swaps new ones in.

### 16.2 Still open (all kept as marked placeholders; none is invented)
1. **FAQ facts**, placeholders `[OWNER TO CONFIRM: ...]` in 12.5:
   - typical timeline for a first small workflow;
   - price range, or the line "kita bahas setelah Anda cerita pekerjaannya";
   - whether the first consultation is free (no "gratis" claim anywhere until confirmed);
   - what customer data is stored, where, who can see it, how to delete it;
   - whether "Nggak harus ganti HP atau aplikasi" is true for the WhatsApp setup.
2. **Real proof**: any real client quote or number you may show (`[INSERT REAL TESTIMONIAL]`, `[INSERT REAL METRIC]`). Until then the page has no proof section.
3. **WhatsApp number** `6281212888355`: confirm it is the right one (it is live in the page today).
4. **"Saya baca langsung"** (Uul's CTA bubble in 12.6): is it true that you read WhatsApp messages yourself? If not, the line becomes "Ceritanya boleh singkat."

### 16.3 Smaller things the build will decide unless told otherwise
- The scene's example numbers (chat counts, "20 pesanan", "Rp 5.000") are illustrative and tagged "contoh".
- The counter has no brand, no real shop name and no marketplace logos (source chips are plain text).

---

## 17. Needs GOOGLEAI_MASTER (summary)

New art only for the mascots. Everything else (counter, props, bubbles, line art, glyphs) is built in code.
1. Uul `point` (essential for the S6 payoff).
2. Uul `worry`.
3. Uul `relief` (existing `grin` can stand in).
4. Waist-up counter crops of Uul and Zaff for every state, registered to one baseline per character.
5. Zaff `cheer` (clean version; `loops/zaff-cheer.png` is a candidate source).
6. Optional: Zaff `lean`.

All with transparent clean matte, no pink fringe, no ghosting, proportions locked to the trio `GUIDE.md`, delivered as a new archive folder with `VERIFY.md` and `PROVENANCE.md`.
