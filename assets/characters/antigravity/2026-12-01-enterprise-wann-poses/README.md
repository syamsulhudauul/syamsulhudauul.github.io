# Enterprise Wann Mascot Poses — Missing P0 & P1 Renders

Enterprise Wann pose package generated on branch `syamsulhudauul/agy-pose-trial` under `assets/characters/antigravity/2026-12-01-enterprise-wann-poses/` per `plans/enterprise/SITE_PLAN.md` §18 (no site or `dist/` files modified).

## Contents (4 Rendered Sprites: P0 #7 + P1 #8–#10)

| Path | Spec ID | Status | Description |
|---|---|---|---|
| `sprites/wann-block.png`, `.webp` | P0 #7 | **PASS** | Calm vertical stop palm raised at viewer's left, narrowed mint bar eyes, upright antennae (`480x416`) |
| `sprites/wann-approve.png`, `.webp` | P1 #8 | **PASS** | Small ~5° downward nod, smooth closed mint mitten raised at chest height ("yes"), full-height bar eyes (`480x416`) |
| `sprites/wann-rest.png`, `.webp` | P1 #9 | **PASS** | Arms relaxed down, half-height (~52%) mint bar eyes, side antennae lowered ~14° in settled posture (`480x416`) |
| `sprites/wann-present.png`, `.webp` | P1 #10 | **PASS** | Both mint gloves bent forward and open in welcoming presentation gesture, central chest plate & button clear (`480x416`) |
| `sprites/wann-inspect` (real render) | P0 #6 | **Blocked (HTTP 429)** | Quota exhausted on Attempt 1 (`RESOURCE_EXHAUSTED`, resets after `1h1m15s`); upstream CPU composite remains until quota resets |
| `contact-sheet.png` | — | **Ready** | `wann-idle` beside `wann-block`, `wann-approve`, `wann-rest`, and `wann-present` at 1x and 2x on `#17382B` deep green and `#FFFDF9` cream |
| `VERIFY.md` | — | **Ready** | Full numerical acceptance table across all 4 delivered sprites (`4/4 PASS`) + quota blocker record |
| `PROVENANCE.md` | — | **Ready** | Complete generation log, canonical inputs, CPU pipeline notes, and exact HTTP 429 error string |
| `source/` | — | **Ready** | `build_wann.py`, upstream tools (`make-frames`, `register-wann`, `verify-identity`, `encode-wann.sh`), `wann-idle.png`, `wann-idle-magenta.png`, `wann-idle-plate-magenta.png`, `audit-results.json`, and all raw `.jpg` renders in `source/raw/` |
