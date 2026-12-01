# Uul and Zaff animation plan (UMKM live, CV next, Enterprise cameo)

Plan only. No site file is changed by this document. Written 2026-12-01 from `origin/main` at `e0e68d7` (live UMKM rebuild).
Form follows Wann's section 18 (pose request) and section 7 (casting and state machine) in `plans/enterprise/SITE_PLAN.md` on branch `syamsulhudauul/enterprise-site-brief`.
Checked against `anti-slop-web` (rules cited as AS-n: AS-8 on-model, AS-10 every animation has a job, AS-11 reduced motion and offscreen pause, AS-12 no 3D).

## 0. Summary and decisions (read first)

- **Owner decisions (2026-12-01, binding).**
  1. **Zaff is on other sites too:** CV (companion near Uul's desk) and Enterprise (cameo with Uul on the cream contact card, never on the deep-green stage). Section 3.5.
  2. **P0 + P1 are approved for rendering when credits return.** The request (section 7) is already queued with GOOGLEAI_MASTER. P2 only on request.
  3. **Quick 80 ms cuts are approved** for every pair except `idle`↔`closed` and `idle`↔`relief` (section 5), including on live UMKM.
  4. **The art packages go into the repo** (`assets/characters/googleai-master/2026-12-01-*`).
  5. **Defaults kept:** Uul is never mirrored (points toward the viewer's right only); a desk or laptop drawn in code is fine (Uul himself stays prop-free); no talking mouths (`talking` is a bubble and a 1 px bob); no Rive now (section 8 is kept for later).
- **What this is.** One contract for the two raster mascots that are not Wann: the identity locks, one canvas and anchor per character, a Rive-compatible state machine, which site uses which state, a pose inventory with exact descriptions, motion numbers, and the request text for GOOGLEAI_MASTER.
- **Registration is kept, not changed.** Uul stays `276x320`, baseline `313`; Zaff stays `704x384`, standing baseline `360`. No strong reason to change (section 2.1). Every live pose already sits on them.
- **New art is small.** P0 is **3 generations first pass (budget 6 with rerolls)** plus CPU-only derivations. All of it is queued: GOOGLEAI_MASTER's Gemini credits are out (HTTP 402, `2026-12-01-enterprise-wann-poses/PROVENANCE.md`), so nothing below is rendered until credits are refilled.
- **A measured finding that changes the live motion rule.** The poses are separate renders (the GUIDE already says so). I measured every shipped Uul pair and the three Zaff pairs (section 5.1): only `idle`↔`closed` and `idle`↔`relief` are close enough for the 140 ms crossfade the live `mascot.js` uses on every swap. All other pairs show a torso difference of 15 to 32 on a 0-255 scale and will ghost mid-fade. The plan therefore uses a short **cut-with-settle** (80 ms) for those pairs. The owner approved this (decision 3).
- **Never mirror.** Uul's fringe sweeps to his left and the light comes from one side; mirroring flips both. So Uul points only toward the viewer's right, and the layout has to put the target on that side (CV and Enterprise included).
- **The 2026-12-01 packages are now in the repo** under `assets/characters/googleai-master/` (owner decision 4; PNG masters, `VERIFY.md`, `PROVENANCE.md` and the tools). They were outside git when this plan was first written.

---

## 1. Identity locks

Source of truth: `assets/characters/googleai-master/2026-11-29-character-identity-trio/GUIDE.md` ("if a new asset deviates, the asset is wrong"). Order of judgement: **silhouette, face, palette, signature detail.** A wrong silhouette is not rescued by good colour.

### 1.1 Uul (the person)

| Item | Lock |
|---|---|
| Silhouette | Round egg body, wide head, short legs. Reads as "a round kid in a hoodie" at 24 px. |
| Proportions | Head ≈ 38%, body ≈ 45%, legs and shoes ≈ 17%. Head width on the 276x320 canvas = **147 px** (measured by `register-pose`). |
| Hair | `#604034`, short, fringe sweeps to **Uul's left (viewer's right)**, cowlick on the crown. |
| Hoodie | `#3F4863`, loose, hood resting behind the neck, **two straight white drawstrings**, rib cuffs. |
| Skin | `#E5C4A4`, faint coral cheeks. |
| Shoes | `#495677`. |
| Face | Large dark eyes with a white highlight, small closed smile. Upper teeth **only** in a laughing pose (`grin`). |
| Must have | Hoodie navy and drawstrings; fringe side; both feet planted (he does not float); eyes level with the viewer. |
| Never | Change the hoodie colour; add a bag, headset, glasses or any prop that implies another profession; make him taller or thinner; look down at the user; mirror the sprite; any number, claim, certificate or client name inside art. |
| Personality to pose | Friendly and relaxed: open posture, hands slightly away from the body, a wave. Diligent: hand to chin, eyes narrowed. Easy to use: eyes level with the viewer. |
| Placement | Always on paper or a cream card. Navy hoodie on deep green is about 1.3:1 (Enterprise plan 7.1). |

### 1.2 Zaff (the workflow thinker)

| Item | Lock |
|---|---|
| Silhouette | Fresh yellow seal standing on its tail, short flippers, rounded top. Head width on the 704x384 canvas ≈ **144.4 px** (register tool; `idle` measures 145.0). |
| Proportions | Head ≈ 40%, belly patch ≈ 30% of the body, short flippers. |
| Body | Yellow `#F3C95F` (light) to `#C8832B` (shadow). |
| Belly | `#FCF9EA`. |
| Pendant | **Mint gear `#98D2AB` on a short cord. Must be fully visible in every pose and every crop.** Without it Zaff reads as a generic seal. |
| Cheeks | `#F08E7A`. Nose `#1E3A5F` (navy). |
| Must have | The gear; yellow stays the brightest colour in the frame. |
| Never | A fish, party hat, glasses or any prop that implies a claim; mirroring. |

### 1.3 Zaff's chin anchor on `cheer` (feet baseline +13 px)

`zaff-cheer` raises the body, so the generator drew it taller and stretched. `register-pose` therefore anchors lifted poses (`cheer`, `lean`, `greet`) on the **chin line y = 130**, not on the feet, otherwise the whole body jumps up. The consequence, measured on the shipped files: `idle` alpha bottom y = 361, `cheer` bottom y = 348, so **in `cheer` the feet sit 13 px higher than in `idle`** (head, chin and gear are in the same place). `think` bottoms at 358, within 3 px of `idle`.

Rules:
1. **Behind a counter, desk or card edge (waist crop, UMKM today): no correction.** The lower body is hidden. This is why UMKM works.
2. **Full body on a visible ground line: never shift the whole sprite down by +13 px.** That would put the head 13 px (9% of head width) lower than in `idle`: a visible pop on every `idle`↔`cheer` swap. Instead treat the lift as a hop: the floor shadow scales to 0.9 and drops to 60% opacity for the hold, and the landing on exit is a 120 ms ease-in. No code offset on the image.
3. **Real fix:** `zaff-cheer-ground` (P0 below): flippers up and mouth open, body height identical to `idle`, feet on y = 360 **and** chin on y = 130 together. The generator drew a stretched body the first time; the request tells it not to. If it cannot do both, the chin anchor stays and rule 2 applies.
4. The waist crop of `cheer` (y = 300) cuts the lower flipper tips (package PROVENANCE, "honest limits"). Use the full sprite when the flippers matter.

---

## 2. Registration

### 2.1 One canvas and one anchor per character (kept)

| | Uul | Zaff |
|---|---|---|
| Canvas | **276 x 320** | **704 x 384** |
| Body axis (cx) | 145.5 (head-band centre of `idle` measures 147.0) | 351.5 |
| Anchor | feet baseline **y = 313** | standing baseline **y = 360**; lifted poses on chin line y = 130 until `cheer-ground` replaces `cheer` |
| Head width | 147.0 px | 144.4 px |
| Top margin | alpha top y **≥ 4** (idle 6, relief 4) | alpha top y **≥ 4** (idle 46, think 34, cheer 39) |
| Side margin | ≥ 4 px (the `point` fingertips reach x = 270 of 276; the arm sets the limit, nothing may reach further) | ≥ 4 px (cheer flippers span x 218 to 487; room to spare) |
| Waist crop | line **y = 216**, crop 276 x 216, crop baseline = the waist line | line **y = 300**, crop 704 x 300 |
| Registered by | head width first (stable when an arm moves), then the feet baseline: `register-pose --char uul|zaff` (`TARGETS` in the tool) | same |

Why no change: all six Uul and three Zaff live poses, the hero sequence frames (`static/art/seq/uul-*.webp`, 276x320) and the CSS and SVG slots already use these. Zaff's canvas is wide (704) for flipper room and speech, but transparent area costs almost nothing in WebP (the 704x384 `idle` is 13.9 KB for the detail, not the width), so narrowing would save bytes only by risking a re-registration of every pose. Uul's right margin (6 px at `point`) is tight: `present` must not extend past the `point` reach.

### 2.2 What the hero art is (so nobody mixes canvases)

`static/art/hero/*` (278x345, 269x296), `hero/couple/*` (376x430, 172x238) and `static/art/seq/zaff-*.webp` are **other canvases**. The `seq/zaff-*.webp` files (704x384) are **opaque cream** (alpha 255 everywhere, measured), so they are not usable as transparent poses. Transparent Zaff blink exists only on the hero canvas (`hero/zaff-closed.webp`, 269x296). **There is no transparent Zaff blink on 704x384**: it is derived (CPU) in P0.

### 2.3 Waist-crop variants

Cut from the finished full sprite on the fixed line (Uul y = 216, Zaff y = 300), full canvas width, no re-registration. Every state of a character uses the same line. Waist crops are for scenes where something covers the lower body (UMKM counter, the CV desk). Full sprites are for the scenes that show feet (Enterprise cream-card cameo, hero, CTA).

### 2.4 Size caps and encoding

- **Cap: 14 KB (14,336 B) per WebP**, full and waist, the UMKM cap. (Wann's cap was 16 KB; Uul and Zaff keep UMKM's.) Currently `uul-worry-waist.webp` is 14,700 B, over cap: re-encode it from the package PNG at q 78 (the full `uul-worry` is 12.6 KB at q 78).
- **Per-page budget:** at most 120 KB per character on a page (`motion-timing-spec.md`). Uul on CV: `idle` and `closed` eager (about 25 KB), the other states lazy after idle (`requestIdleCallback`), 8 states at 13 KB ≈ 105 KB. Zaff on UMKM: 3 live states ≈ 42 KB.
- **cwebp settings (as shipped in UMKM):** `cwebp -q <N> -alpha_q 90 -m 6 -sharp_yuv in.png -o out.webp`, **start at N = 89 and step down to 78**, stop at the first result under the cap. Report PSNR against the PNG: shipped files are 39.4 to 45.5 dB; **reject below 39 dB**. If q 78 is still over the cap, do not go lower: ask for a simpler crop or a re-render. Do not use `-exact` and do not run an extra neutral or levels pass after matte (see 7.3).
- Keep the lossless PNG masters next to the WebPs in the package (the only reproducible source).

---

## 3. State machines

Rive-compatible: every state and input name below is also the Rive state or input name, so if a `.riv` is commissioned later only the renderer inside `mascot.js` changes (UMKM plan 7.1; the same rule Wann's plan 7.3 states). Per character one machine (`UulMachine`, `ZaffMachine`) with **parallel layers**, which is how Rive does it:

| Layer | Content | Runs |
|---|---|---|
| `pose` | one active state at a time (tables below) | always |
| `blink` | additive eye close on the open-eye poses that have a blink partner | while `inView` and a blink-capable pose is active |
| `breath` | 1.5 px lift loop | while `inView` and not `reduced` |
| `speech` | bubble and typing dots, small bob (overlay, not a pose) | while `talking` |

### 3.1 Inputs (UMKM's five are unchanged; additions in bold)

| Input | Type | Used by | Meaning |
|---|---|---|---|
| `tap` | trigger | both | click or tap on the sprite: brief reaction (3.4) |
| `chaos` | number 0..1 | Uul | UMKM mess level |
| `sorted` | bool | both | UMKM sorted state |
| `pointing` | bool | Uul | a target is being indicated (CTA hover, focus, scroll arrives at it) |
| `inView` | bool | both | in the viewport and the tab visible (drives pause) |
| **`greet`** | trigger | Uul | one wave sequence (page load, once per session) |
| **`presenting`** | bool | Uul | section shows content "from Uul" (a card, a project) |
| **`listening`** | bool | Uul | a text field has focus (CV or Enterprise contact form) |
| **`working`** | bool | Uul | CV desk ambience between interactions (P1 art) |
| **`talking`** | bool | both | a bubble is being typed; drives `speech`, not a pose |
| `book` | bool | Zaff | already in the live `stateFor` (Zaff reading the book) |
| **`explaining`** | bool | Zaff | Zaff speaks about a step (P1 art) |
| **`reduced`** | bool | both | `prefers-reduced-motion`; kills `breath`, `blink`, sequences |

### 3.2 Uul states

| State | Pose file today | Hold | Exits to | Notes |
|---|---|---|---|---|
| `idle` | `uul-idle` | indefinite | any | breath and blink run here |
| `greet` | `seq/uul-grin` then `seq/uul-wave-mid` / `seq/uul-wave-up` | about 2.0 s sequence (6.2) | `idle` | max 3 swings (calm, not panicked: motion spec) |
| `worry` | `uul-worry` | while `chaos` ≥ 0.35 | `idle`, `relief` | hysteresis: enter at 0.35, leave at 0.15 so it does not flicker (live code uses `chaos > 0`) |
| `relief` | `uul-relief` | while `sorted` | `idle` | eyes closed in the pose; holds without blink (it is already closed) |
| `point` | `uul-point` | while `pointing`, max 8 s without a new trigger | `idle` | **toward viewer's right only** |
| `present` | to make (P0) | max 6 s | `idle`, `point` | open palm toward content on the viewer's right |
| `listen` | to make (P0) | while `listening` | `idle`, `relief` | held long, so it needs `listen-closed` blink partner |
| `work` | to make (P1) | ambience, until another input | any | CV desk; needs `work-closed` |

Priority (pure function, extends the live `stateFor`; first match wins):

```
if (!inView)           -> hold current pose, pause layers
if (pointing)          -> point
if (presenting)        -> present
if (sorted)            -> relief
if (chaos >= enter)    -> worry            // with 0.35 / 0.15 hysteresis
if (listening)         -> listen
if (working)           -> work
else                   -> idle             // `talking` never changes the pose
```

Any fallback pose (a state with no art yet) resolves to `idle` plus the CSS overlay used in the UMKM mechanism: `mascot-poses.json` entry with `fallback:true`.

### 3.3 Zaff states

| State | Pose file today | Hold | Exits to | Notes |
|---|---|---|---|---|
| `idle` | `zaff-idle` | indefinite | any | breath, blink (blink derived P0) |
| `think` | `zaff-think` | while `book` | `idle`, `cheer` | held long; needs `think-closed` partner (P1, CPU) |
| `cheer` | `zaff-cheer` (chin-anchored) → `zaff-cheer-ground` | while `sorted` | `idle` | rule 1.3 |
| `explain` | to make (P1) | while `explaining` | `idle` | flippers forward, mouth slightly open, grounded |

```
if (!inView)           -> hold, pause
if (sorted)            -> cheer
if (explaining)        -> explain
if (book)              -> think
else                   -> idle
```

### 3.4 `tap` reactions (existing behaviour, made explicit)

Uul `tap`: a 2° tilt and 2 px lift and a bubble line (`reactUul`), pose unchanged. Zaff `tap`: for the hero it forces one blink (live), on the counter a 2 px bounce and a bubble line (`reactZaff`). The bubble clears after 7 s (live). No pose change on `tap`, so a tap can never interrupt a state.

### 3.5 Which site uses which state

| Site | Uul | Zaff |
|---|---|---|
| **UMKM `/bisnis/` (live)** | `idle` `blink` `greet` `worry` `relief` `point` (all exist, waist crops behind the counter). Add P1 `point-mid` only if the CTA payoff needs smoother travel. | `idle` `think` `cheer` (all exist). Adds `blink` (P0, CPU), `cheer-ground` (P0), `explain` (P1). |
| **CV for recruiters (next)** | **Lead, at a desk** (waist crop, desk drawn in code): `idle` `blink` `greet` (page load) `present` (project cards, P0) `point` (toward Download CV, viewer's right) `listen` (contact field focus, P0) `relief` (form sent) `work` (ambient, P1). Full sprite for the hero if there is no desk. | **Companion near Uul's desk** (owner decision): `idle` `blink` `think` (while a case study or project is read) `cheer-ground` (form sent, with Uul `relief`) `explain` (P1, one line about a step). Waist crop if the desk edge covers him, else full. Rendered at **about 60% of Uul's height**, beside or in front of the desk edge on Uul's left, never in the hero focus point, never the pointing or CTA actor, never speaks first. Uul acts, Zaff reacts. |
| **Enterprise (Uul cameo on a cream card)** | `idle` `blink` `point` (toward the "Book a systems review" button) `relief` (after submit). Optional `present`. Full sprite (the card does not hide feet). Wann leads; Uul never on deep green. | **Cameo with Uul on the cream contact card** (owner decision, overrides Wann plan 7's "Zaff not on this site"): `idle` `blink` `think` (while the form is filled) `cheer-ground` (after submit, with Uul `relief`). Only on the cream card, **never on the deep-green stage, where Wann leads**. About 60% of Uul's height, beside him. Full sprite. |

Zaff's roles on CV and Enterprise are supporting: one calm loop (`idle`, `blink`) plus at most one reaction at a time, and his reaction never starts before Uul's. CV and Enterprise copy and section ids are not planned yet, so bindings are listed as input triggers, not as section names. The builder maps them.

---

## 4. Pose inventory

Naming: `<char>-<pose>.webp` full, `<char>-<pose>-waist.webp` waist crop. Shipped path for UMKM: `static/art/umkm/`. A site copies the files it uses into its own folder (Wann plan 7.2 rule: no cross-reference between sites).

### 4.1 Exists and approved (reuse, no new work)

| Character | State | File | Notes |
|---|---|---|---|
| Uul | `idle` | `static/art/umkm/uul-idle.webp` (+ `-waist`) | registration master |
| Uul | `blink` (eyes closed) | `static/art/umkm/uul-closed.webp` (+ `-waist`) | from one frame; body is byte-identical |
| Uul | `greet` | `static/art/umkm/uul-grin.webp`, plus the wave frames `static/art/seq/uul-wave-mid.webp`, `uul-wave-up.webp` (276x320) | UMKM maps `grin` as the wave pose; the hero loop uses `seq/` |
| Uul | `worry` | `static/art/umkm/uul-worry.webp` (+ `-waist`) | softest file (q 78, 12.6 KB); waist crop over cap, re-encode |
| Uul | `relief` | `static/art/umkm/uul-relief.webp` (+ `-waist`) | eyes closed in the pose |
| Uul | `point` | `static/art/umkm/uul-point.webp` (+ `-waist`) | redone 2026-12-01, skin ΔE 3.0 |
| Uul | mark | `static/art/uul-mark-96.webp`, `uul-mark.png` | nav and favicon |
| Zaff | `idle` | `static/art/umkm/zaff-idle.webp` (+ `-waist`) | registration master |
| Zaff | `think` | `static/art/umkm/zaff-think.webp` (+ `-waist`) | colour ΔE 8.3 on a region the arm covers by my second measurement (package VERIFY says 4.4); borderline, accepted |
| Zaff | `cheer` | `static/art/umkm/zaff-cheer.webp` (+ `-waist`) | chin-anchored; feet 13 px high (1.3) |
| Zaff | greet (not shipped) | package `zaff/zaff-greet.webp` | also lifted (baseline 349); same anchor problem; not planned |
| Zaff | lean (unused) | package `_unused/zaff-lean*.webp` | does not lean on anything; do not ship |

### 4.2 To make

**Uul**

| Pri | File | How | Exact pose |
|---|---|---|---|
| **P0** | `uul-present` | GOOGLEAI_MASTER, 1 gen | Registered like `idle`. Uul's arm on the **viewer's right** bent at the elbow, forearm out to the right at chest height, **open palm up**, fingers relaxed, fingertips no further right than the `point` fingertips (x ≤ 270). Other arm down as in `idle`. Head level, eyes to the viewer, the same small closed smile (no teeth). |
| **P0** | `uul-listen` | GOOGLEAI_MASTER, 1 gen | The GUIDE's "tekun" pose. Uul's **right** hand (viewer's left) to the chin, index finger along the cheek, **eyes narrowed a little (not shut)**, head tilted ≤ 3° toward the viewer's right, small closed smile. Other arm down. Eyes stay level with the viewer. |
| **P0** | `uul-listen-closed` | CPU, 0 gens (`make-blink` pattern on the finished `listen`) | Same frame, eyes closed. Blink partner for the long hold. |
| **P0** | waist crops of `present`, `listen`, `listen-closed` | CPU | line y = 216 |
| P1 | `uul-work` | GOOGLEAI_MASTER, 1 gen | CV desk. Both forearms forward and down at waist height, hands together (the desk and anything on it are drawn in code), head **frontal**, **pupils shifted to the viewer's left** (the screen side), small smile. Head width unchanged (the head is not turned). No laptop, no headset. |
| P1 | `uul-work-closed`, `uul-point-closed` | CPU | blink partners; `point` can be held while a button is hovered |
| P1 | `uul-point-mid` | GOOGLEAI_MASTER, 1 gen | Bridge frame for `idle`→`point`: the same arm half raised (about 45° below horizontal), forearm bent, finger not yet extended, eyes toward the target on the right. Removes the worst ghost pair (5.1). |
| P2 | `uul-thumbs` | GOOGLEAI_MASTER, 1 gen | Thumbs-up with the viewer's-right hand at chest height, no higher than the shoulder; smile as `relief`, eyes open to the viewer. Only if CV wants a "yes" beat. |
| P2 | `uul-talk-a`, `uul-talk-b` | CPU experiment, 0 gens | Mouth retouch on `idle` (open and half-open). Judge at 2x on a real page; the GUIDE found masked swaps fail on this clay, so this may be rejected. Without it `talking` is a bubble and a 1 px bob. |

**Zaff**

| Pri | File | How | Exact pose |
|---|---|---|---|
| **P0** | `zaff-blink` | CPU, 0 gens (`make-blink --eyes dark` on `zaff-idle`) | Same frame, eyes closed, **transparent on 704x384**. The `seq/zaff-closed` file is opaque cream and the hero one is on another canvas (2.2). |
| **P0** | `zaff-cheer-ground` | GOOGLEAI_MASTER, 1 gen | Flippers up, mouth open (no teeth), gear fully visible. **Body height identical to `idle`**: feet on y = 360 **and** chin on y = 130 at the same time, i.e. only flippers and mouth change from `idle`. Replaces the lifted `cheer`. |
| **P0** | `zaff-blink` and `zaff-cheer-ground` waist crops | CPU | line y = 300 |
| P1 | `zaff-explain` | GOOGLEAI_MASTER, 1 gen | Both flippers forward and out at belly height, tips open toward the viewer, mouth slightly open (speaking), eyes to the viewer, gear visible, feet on y = 360, chin within 2 px of `idle`. |
| P1 | `zaff-think-closed` | CPU | `think` with eyes closed. The held-`think` partner (GUIDE: "calm closed eyes"). |
| P1 | `zaff-think-mid` | GOOGLEAI_MASTER, 1 gen | Bridge for `idle`→`think`: the viewer's-left flipper halfway to the chin (chest height), everything else as `idle`. |
| P2 | `zaff-mark` | CPU | Head and gear crop, 96 x 96, for a favicon or nav medallion if any site wants it. |
| P2 | `zaff-lean` | GOOGLEAI_MASTER | **Do not request** unless a scene needs elbows on something; it must be rendered with the surface in the picture. Not needed: `think` covers it. |

### 4.3 Counts

| Tier | Generations, first pass | Budget with rerolls | CPU-only items |
|---|---|---|---|
| P0 | **3** (`uul-present`, `uul-listen`, `zaff-cheer-ground`) | **6** | `uul-listen-closed`, `zaff-blink`, 6 waist crops |
| P1 | 4 (`uul-work`, `uul-point-mid`, `zaff-explain`, `zaff-think-mid`) | 6 | `uul-work-closed`, `uul-point-closed`, `zaff-think-closed`, crops |
| P2 | 2 (`uul-thumbs`, `zaff-lean`, the latter not recommended) | 3 | `uul-talk-a/b`, `zaff-mark` |
| **Total** | **9** | **15** (P0+P1 = 12) | |

Reroll budget comes from the last package: 5 generations gave 4 accepted poses plus one redo (`uul-point`), and one prompt was blocked by the content filter ("oh no", wide eyes; a neutral wording passed). So 1.5 to 2x is realistic. The remaining Wann poses (`block`, `approve`, `rest`, `present`, about 4 generations per its PROVENANCE) are queued separately and are not counted here.

---

## 5. Transitions

### 5.1 Measured pair differences (new finding)

Method: registered full sprites, compared on the union of opaque pixels, mean absolute RGB difference (0-255). Face region = Uul rows 10-130, cols 70-225; Zaff rows 50-170, cols 260-440. Torso = Uul rows 150-300; Zaff belly rows 200-340, cols 280-430. This is my own quick measurement on the shipped files, not `verify-identity` (that tool measures silhouette, bbox and body colour).

| Pair | Silhouette IoU | Face | Torso | Verdict |
|---|---|---|---|---|
| Uul `idle` ↔ `closed` | 0.988 | 7.4 | **2.0** | crossfade OK |
| Uul `idle` ↔ `relief` | 0.984 | 18.4 | **4.9** | crossfade OK (the face change is the intended eyes and smile) |
| Uul `idle` ↔ `point` | 0.923 | 9.5 | 15.9 | cut; bridge `point-mid` (P1) |
| Uul `idle` ↔ `worry` | 0.925 | 15.9 | 31.3 | cut |
| Uul `idle` ↔ `grin` | 0.838 | 33.6 | 25.5 | cut |
| Uul `grin` ↔ `wave-mid` | 0.829 | 38.5 | 25.2 | cut (stepped on purpose, 5.2) |
| Uul `wave-mid` ↔ `wave-up` | 0.889 | 21.1 | 16.7 | cut (stepped on purpose) |
| Uul `relief` ↔ `worry` | 0.921 | 16.5 | 31.7 | cut |
| Zaff `idle` ↔ `think` | 0.875 | 29.9 | 22.0 | cut; bridge `think-mid` (P1) |
| Zaff `idle` ↔ `cheer` | **0.742** | 30.1 | 21.4 | cut; solved by `cheer-ground` |
| Zaff `think` ↔ `cheer` | 0.795 | 21.1 | 23.5 | cut |

This matches the trio package: each pose is a separate generation, a dissolve of 110-140 ms made a visible two-faced ghost, and the in-between needs a rig or a manual frame (`loops/TIMING.md`, "Batasan nyata"; `scene/INTEGRATION.md`).

### 5.2 Transition classes

| Class | What | Duration | Used for |
|---|---|---|---|
| **X** crossfade | incoming layer fades in over the opaque base | **140 ms**, `--ease-out` | only `idle`↔`closed`, `idle`↔`relief`. (Blink uses 0 ms in, 110 ms out, below.) |
| **C** cut with settle | opacity swap 80 ms; at the same time the sprite moves 2 px toward the new pose and rotates ≤ 2°, then settles over 120 ms (`--ease-out`). The motion hides the pop. | 80 ms swap + 120 ms settle | every other pair |
| **B** bridge | a bridge frame holds for 90 ms between two cuts | 90 ms | `idle`→`point` once `point-mid` exists; Zaff `idle`→`think` once `think-mid` exists. Both play the reverse on exit. |
| **S** stepped | frames cut at their own beat (wave) | per 6.2 | `greet` |

Implementation notes for the build (no code here): the live machine fades the incoming sprite and hides the base after the fade. For class C the incoming sprite is opaque at 80 ms and the base is hidden at the same moment. The existing `show()`/`ensure()` structure in `static/bisnis/js/mascot.js` supports this by changing the duration per pair, so a per-pair class table (`mascot-poses.json` `"trans": "X"|"C"`) is the whole change.

### 5.3 Rules

1. A new pose is accepted only when it fits one of these classes. A pose pair that ghosts at 80 ms (visible double edge at 2x) is a defect of the art, not a timing to tune.
2. Never run two pose changes within 200 ms (the later one waits). A `chaos`→`sorted` flip from `worry` therefore lands `relief` 200 ms after the cut at the earliest.
3. Blink is not a pose change: it is the `blink` layer, only on a pose that has a blink partner file (hold rule below), never within 600 ms after a pose change, never during a sequence.
4. **Hold rule.** Any pose that can be held longer than about 5 s needs a closed-eye partner (derived by CPU from the same frame, so the body is byte-identical). Today: Uul `idle` has one; `listen`, `point`, `work` and Zaff `think`, `idle` need one (listed above). A pose without a partner must exit to `idle` by its own hold limit (`present` 6 s, `greet` once).

---

## 6. Motion specs

Tokens are the UMKM ones (`plans/umkm/SITE_PLAN.md` section 10): `--ease-out cubic-bezier(.22,1,.36,1)`, `--ease-inout cubic-bezier(.45,0,.55,1)`, `--ease-in cubic-bezier(.4,0,1,1)`, `--spring` (damped, ζ ≈ 0.55, 450-550 ms, wrapped in `@supports` with `--spring-fallback`). Global limits (`motion-timing-spec.md`): overlap between movements 120-160 ms, overshoot ≤ 3° then settle 120 ms, squash and stretch ≤ 4% (**and the body is never scaled**, only translate and rotate), only `transform` and `opacity` animate, pivots at shoulder and elbow are implicit in the pose swap (the art carries the arm).

Phase offsets so the pair is never in sync: **Wann 0 s, Uul +0.9 s, Zaff +2.4 s.**

### 6.1 Loops

| Loop | Spec | Amplitude limit | Reduced-motion still | Offscreen |
|---|---|---|---|---|
| `breath` (both) | `translateY` 0 → **−1.5 px** → 0, **3000 ms**, `--ease-inout`, infinite. Upward only so a waist crop never reveals its bottom edge behind the counter. | 1.5 px | none (frame is the `idle` pose) | `animation-play-state: paused`; resumes at current phase |
| `blink` Uul | pose swap to `closed` **0 ms in, hold 110 ms, back in 120 ms** (close 80-120 ms as the spec says), every **4000-6000 ms** (jitter), only in `idle` (and held poses with a partner) | n/a | no blink; eyes-open pose | timers cleared on `!inView`; restart with a fresh 4-6 s |
| `blink` Zaff | same numbers, phase +2.4 s from Uul's, needs `zaff-blink` (P0) | n/a | none | same |
| hover float | **none** for Uul and Zaff (they stand). Wann's float is Wann's. | n/a | n/a | n/a |

### 6.2 Poses

| State | Entry | Hold | Exit | Amplitude and extras | Reduced-motion still | Offscreen |
|---|---|---|---|---|---|---|
| Uul `greet` | `grin` (class C), hold 340 ms; `wave-mid` (S), then **3 swings** `wave-up` 160 ms / `wave-mid` 140 ms (**300 ms per swing**, 900 ms), then `grin` 220 ms, then `idle` (class C, 220 ms) | ≈ 2.0 s total, once per session | `idle` | no translate beyond the class-C settle; the hand stays inside the 276x320 canvas (no layout shift) | the still `grin`, no sequence | reset to `idle`, never resumes mid-wave |
| Uul `worry` | class C; plus 2° rotation toward the cause and 2 px lift, settle 120 ms | while `chaos` ≥ 0.35 | `idle` or `relief` | ≤ 2° | `worry` still (the swap itself is allowed: opacity only, 200 ms) | held, paused |
| Uul `relief` | class X (140 ms); then `translateY` +2 px → 0 over **450 ms** `--spring` (shoulders drop) | while `sorted` | `idle` (X) | ≤ 2 px, overshoot ≤ 12% of 2 px | `relief` still | held |
| Uul `point` | class C (B once `point-mid` exists); follow-through `translateX` +3 px toward the target then settle 120 ms | while `pointing`; max 8 s without a new trigger | `idle` (C) | ≤ 3 px, ≤ 2° | `point` still, **no travel** | return to `idle` |
| Uul `present` | class C; +2 px toward the content, settle 120 ms | max 6 s | `idle` or `point` | ≤ 2 px | `present` still | return to `idle` |
| Uul `listen` | class C; head tilt is in the art, none in code | while `listening` (blinks via `listen-closed`) | `idle` or `relief` | none | `listen` still | held |
| Uul `work` | class C | ambient until an input | any | none | `work` still | held |
| Zaff `think` | class C (B with `think-mid`); then the three dots layer (HTML, not baked): fade in 120 ms, stagger **240 ms**, pulse **1200 ms**, 2 cycles; slows to 1600 ms while the eyes are closed. Dots never blink together with the eyes. | while `book` | `idle` | rotate ≤ 3° | `think` still, dots static (all three at 70% opacity) | dots paused |
| Zaff `cheer` | class C; micro-bounce **2 px, 2 cycles of 300 ms** (600 ms) at entry only, then hold; floor shadow 0.9 / 60% for the hold (rule 1.3 until `cheer-ground` ships) | while `sorted` | `idle` (C, 120 ms ease-in landing) | 2 px | `cheer` still, no bounce | held |
| Zaff `explain` | class C | while `explaining` | `idle` | none | `explain` still | held |
| Speech (both) | bubble in: `translateY(24px)→0`, `scale(.96)→1`, **180 ms** `--ease-out`, once (GUIDE entry rule); `talking`: sprite bobs **1 px × 2 per 360 ms** while text types, never longer than the typing | until the line ends | bubble out 160 ms `--ease-in` | 1 px | the bubble text appears at once, no bob | stops |
| `tap` (both) | 2° tilt and 2 px lift, 180 ms (`--dur-tap`), settle 120 ms; plus one bubble line (live copy keys) | 7 s bubble | n/a | 2°, 2 px | instant bubble, no tilt | n/a |

### 6.3 Global rules

- **Reduced motion:** `reduced` kills `breath`, `blink`, `greet` sequence, bounces, bobs, dots pulse. State changes are kept as an opacity-only swap of **200 ms** or less (the motion spec's rule: keep the pose change, drop the motion). The initial pose is `idle`; for `greet` the still is `grin`.
- **Offscreen and hidden tab:** one `IntersectionObserver` (threshold 0.1) and `visibilitychange` set `inView`. On `!inView`: clear blink timers, pause CSS loops, stop sequences back at `idle`, keep the current held pose in place.
- **`will-change: transform`** only while a transform is running; remove at idle.
- **Test:** 2x DPR and 4x CPU throttle. If frames drop, reduce moving layers, never shorten the durations above.
- **No 3D, no WebGL (AS-12), no scroll-jack, no autoplay video (AS-9, AS-11).** Every state above has a job: explain (`present`, `explain`, `think`), guide to the CTA (`point`), or react (`worry`, `relief`, `cheer`, `tap`, `listen`).

---

## 7. Request to GOOGLEAI_MASTER

**Queue status.** GOOGLEAI_MASTER's Gemini credits are out (HTTP 402 `payment_required`, "prepay credits are depleted", recorded in `2026-12-01-enterprise-wann-poses/PROVENANCE.md`), so this request is **queued until credits are refilled**. Send P0 first; P1 and P2 only after P0 is accepted.

**Size in generations.** P0: **3 first pass, up to 6 with rerolls** (poses: `uul-present`, `uul-listen`, `zaff-cheer-ground`). P0 + P1: 7 first pass, up to 12. All three tiers: 9 first pass, up to 15. Everything else is CPU. Model per the last package: `gemini-3-pro-image` for Uul, `gemini-3.1-flash-image` for Zaff.

### 7.1 Request text (copy this block)

> **To: GOOGLEAI_MASTER. From: the site owner's mascot planning session. Subject: Uul and Zaff pose set, P0 now, P1/P2 queued.**
>
> Deliver a new package folder `…/googleai-master/2026-12-xx-uul-zaff-poses/` (dist-package path as for the 2026-12-01 packages) with `README.md` (install notes), `VERIFY.md` (measurements in the `2026-12-01-umkm-counter-poses` format), `PROVENANCE.md` (every generation, the model, rerolls, rejects, and the CPU steps), a contact sheet, and for every sprite the lossless PNG master next to the WebP. Send me the tools you used if they changed.
>
> **Method.** Each pose is an **edit of the canonical idle render** (`scene/uul-idle.png` for Uul, `portrait-source-magenta.png` for Zaff in the trio package), not a new render, so face, head ratio and clay texture follow one source. Magenta chroma key with despill only: **no `--neutral` correction** (it shifted skin tone on the first `uul-point`, skin ΔE 26.2). Register with `register-pose --char uul|zaff` (head width first, then baseline). Derive closed-eye variants from the finished frame with the `make-blink` pattern (eyes only, body byte-identical): never ask the model for a second body.
>
> **Identity (unchanged from the trio GUIDE).** Uul: hoodie `#3F4863` with two straight white drawstrings, hair `#604034` with the fringe sweeping to Uul's left, skin `#E5C4A4`, shoes `#495677`, head ≈ 38%, eyes level with the viewer, feet planted; never a prop, never a taller or thinner body, never mirrored, teeth only in `grin`. Zaff: yellow `#F3C95F` to `#C8832B`, belly `#FCF9EA`, **mint gear `#98D2AB` fully visible**, cheeks `#F08E7A`, nose `#1E3A5F`, head ≈ 40%, yellow stays the brightest colour; never a fish, hat or glasses. Use neutral wording: an earlier prompt with "oh no" was blocked by the content filter.
>
> **Canvases.** Uul **276 x 320**, feet baseline **y = 313**, head width **147 px**, axis x ≈ 145.5. Zaff **704 x 384**, feet baseline **y = 360**, chin line y = 130, head width **144.4 px**, axis x = 351.5. Transparent PNG and WebP. Alpha top y ≥ 4; sides ≥ 4 px from the canvas edge; **Uul's arm may not reach further right than the shipped `uul-point` fingertips (x = 270).**
>
> **P0 (now):**
>
> 1. **`uul-present`**: Uul's arm on the **viewer's right** bent at the elbow, forearm out to the right at chest height, **open palm up**, fingertips no further than x = 270. Other arm down as in `idle`. Head level, eyes to the viewer, same small closed smile, no teeth.
> 2. **`uul-listen`**: the GUIDE's "tekun" pose. Uul's **right** hand (viewer's left) to the chin, index finger along the cheek, **eyes narrowed a little, not shut**, head tilted at most 3° toward the viewer's right, small closed smile, other arm down.
> 3. **`zaff-cheer-ground`**: flippers up, mouth open without teeth, gear fully visible. **The body must be exactly as tall as in `idle`**: feet on y = 360 **and** chin on y = 130 together. Only the flippers and the mouth change from `idle`. (The first `zaff-cheer` stretched the body, which forced a chin anchor and left the feet 13 px high.)
>
> CPU, no generation, also in P0: `uul-listen-closed`, transparent `zaff-blink` on 704 x 384 (`make-blink --eyes dark` on `zaff-idle`; the existing `seq/zaff-closed.webp` is opaque cream, do not reuse it), waist crops of every P0 sprite (Uul y = 216, Zaff y = 300).
>
> **P1 (after P0 is accepted):**
>
> 4. **`uul-work`**: both forearms forward and down at waist height, hands together, head **frontal**, **pupils shifted to the viewer's left**, small smile. No laptop, no headset, no props.
> 5. **`uul-point-mid`**: bridge for `idle`→`point`: the same arm about 45° below horizontal, forearm bent, finger not yet extended, eyes toward the target on the right.
> 6. **`zaff-explain`**: both flippers forward and out at belly height, tips open toward the viewer, mouth slightly open, eyes to the viewer, gear visible, feet on y = 360, chin within 2 px of `idle`.
> 7. **`zaff-think-mid`**: the viewer's-left flipper halfway to the chin at chest height, everything else as `idle`.
>
> CPU: `uul-work-closed`, `uul-point-closed`, `zaff-think-closed`, waist crops.
>
> **P2 (only if asked):** `uul-thumbs` (thumbs-up with the viewer's-right hand at chest height, below the shoulder, smile as `relief`); CPU experiments `uul-talk-a`/`uul-talk-b` (mouth retouch on `idle`, judge at 2x, drop if the clay breaks) and `zaff-mark` 96 x 96. Do not render `zaff-lean`.
>
> **Acceptance checks (report every number in `VERIFY.md`, per sprite, against that character's `idle`; a failed check means re-roll, not tune):**
>
> | Check | Pass |
> |---|---|
> | Head width | within **2%** of idle (Uul 147.0, Zaff 144.4 by `register-pose`). Wider arms must not change the head measurement; note the band if the arm falls inside it. |
> | Skin ΔE (Uul: face and hands) | **< 5** (hard fail ≥ 8) |
> | Hoodie ΔE (Uul) and body/belly/gear ΔE (Zaff), median Lab per region | **< 5** (hard fail ≥ 8) |
> | Baseline | Uul **313 ± 1**; Zaff **360 ± 1**; `zaff-cheer-ground` also chin y = 130 ± 2 |
> | Top margin and side margin | alpha top y **≥ 4**, sides ≥ 4 px |
> | **No pink matte** | in the 2 px alpha edge ring there is no pixel with R > G + 40 and B > G + 20 (the magenta key signature); no pink fringe at 2x on cream `#FFFDF9`, white and deep green `#17382B` |
> | **No ghosting** | no double edge or second silhouette at 2x; alpha edge ring width within 1 px of idle's |
> | **No marbled body cast** | std of Cb and Cr over the hoodie region (Uul) or the body region (Zaff) **≤ 3** (Wann's pink-cast fix brought it from > 8 to 1.0-1.4) |
> | Gear (Zaff) / drawstrings (Uul) | present and unoccluded in every sprite |
> | Weight | full and waist **≤ 14 KB** each with `cwebp -q 89→78 -alpha_q 90 -m 6 -sharp_yuv`, PSNR ≥ 39 dB reported |
> | Pair check | for each new pose against `idle`: silhouette IoU, face and torso mean abs difference as in section 5.1 of this plan, so the build can pick the transition class |
>
> **Acceptance by the builder, not by you:** every sprite read at 1x and 2x on cream, on paper `#FBF8EF` and on the deep stage colour, no fringe, no ghosting, no jump when swapped in place with its transition class.

### 7.2 What changes in the repo when it arrives

For each new file: add it under `static/art/<site>/` with a `mascot-poses.json` entry (`fallback:false`, `"trans"` class, waist `h`, `fullH`); the build's fallback report goes quiet (UMKM's `reportFallbackPoses()` already prints states still on a stand-in). No state machine code changes, because the state names and inputs above are the contract.

### 7.3 Fallbacks until it arrives (same mechanism as UMKM 7.3)

| State | Fallback now | Real asset |
|---|---|---|
| Uul `present` | `idle` + 2° tilt toward the content | `uul-present` |
| Uul `listen` | `idle`, tint nothing, hold; blink continues | `uul-listen` (+ closed) |
| Uul `work` | `idle` | `uul-work` |
| Zaff `blink` | none (no blink; breath only) | `zaff-blink` |
| Zaff `cheer` | `zaff-cheer` with the hop (1.3 rule 2) | `zaff-cheer-ground` |
| Zaff `explain` | `idle` + bubble | `zaff-explain` |
| Bridge frames | class C | `point-mid`, `think-mid` |

---

## 8. Optional: what a Rive rig needs if commissioned later

A `.riv` is authored in the Rive editor (GUI), so an agent session cannot produce one, and the clay raster needs a mesh-deform rig to look right (UMKM plan 8). The trio package tried automatic part segmentation and masked swaps, and both failed on this clay (`loops/RIG.md`, `zaff-masked-swap-rejected.png`). So a rig starts from **manually separated layers**, not from the poses.

| Need | Detail |
|---|---|
| Artboards | `Uul` 276x320 and `Zaff` 704x384, same canvases and anchors as here (feet baseline 313 and 360), so a `.riv` and the PNG fallback register identically |
| Layers (from `motion-timing-spec.md`) | `body`, `head`, `arm-L`, `arm-R`, `eye-L`, `eye-R`, `mouth`, `brows`, plus `dots` (Zaff) and `gear` (Zaff, must stay visible and attached to the body). Painted by hand from the registered idle render, with matching light direction and texture on every layer. Occluded areas (behind arms, under the hood) have to be painted in. |
| Deformation | mesh on each limb and the head; pivots at shoulders and elbows; no body scaling (squash ≤ 4%) |
| State machine | `UulMachine`, `ZaffMachine`: the states, inputs and priority in section 3, with the layers `pose`, `blink`, `breath`, `speech`; transitions 160-220 ms with cross-fade, none cutting a motion mid-way |
| Inputs | exactly the names in 3.1, so `mascot.js` only swaps its renderer |
| Events | `greetDone`, `poseEntered(state)` for bubbles and the dots layer |
| Fallbacks | the PNG poses stay for no-JS, `reduced`, and a failed `.riv`; `.riv` loaded lazily on idle, budget ≤ 120 KB per character |
| Acceptance | silhouette read at 24 px, 2x DPR, 4x CPU throttle, the Wann plan's "no pops, no ghosting" |

Estimated effort and cost are the owner's call: not estimated here, because there is no data in the repo to base it on.

---

## 9. Owner answers (2026-12-01) and what is still open

Answered: (1) P0 + P1 approved for rendering when credits return; (2) desk or laptop drawn in code is fine; (3) Zaff appears on CV and Enterprise as in 3.5; (4) 80 ms cuts approved; (5) Uul is never mirrored; (6) no talking mouths; (7) no Rive now; (8) packages copied into the repo.

Still open: only the practical one: **when Gemini credits return** (the request is queued, nothing renders before then).

---

## 10. Facts checked for this plan

- Branch: `syamsulhudauul/mascot-animation-plan` created from `origin/main` `e0e68d7`.
- Read: Wann plan sections 7 and 18 (`git show syamsulhudauul/enterprise-site-brief:plans/enterprise/SITE_PLAN.md`); `plans/umkm/SITE_PLAN.md` sections 7, 7.1-7.3, 10, 17; live `static/bisnis/js/mascot.js`, `static/bisnis/mascot-poses.json`, `scripts/counter-scene/POSES.md`; trio `GUIDE.md`, `loops/TIMING.md`, `site-motion/motion-timing-spec.md`, `scene/INTEGRATION.md`; the two 2026-12-01 packages' `VERIFY.md` and `PROVENANCE.md`; `register-pose` constants; `anti-slop-web/SKILL.md`.
- Measured on shipped files (PIL, alpha > 8): canvases, alpha boxes (Uul idle x 22-270, y 6-314; Zaff idle x 239-465, y 46-361; Zaff cheer y 39-348), file sizes, `seq/zaff-*` fully opaque, pair differences in 5.1.
- Not measured, taken from the package VERIFY and PROVENANCE: ΔE per sprite, head widths, PSNR, the 402 status of the Gemini credits.
