# Verification — Enterprise Wann Mascot Poses

Measured directly against `plans/enterprise/SITE_PLAN.md` §18 (`source/build_wann.py` + `source/verify-identity`). Reference master: `source/wann-idle.png` (`480x416`, hover-ring bottom `y = 398`, axis `x = 240.0`, isolated head width `239.0 px`, inner dark visor width `142.0 px`).

## Summary & Visual Verdict (1x and 2x on `#17382B` Deep Green & `#FFFDF9` Cream)

- **Pass count:** **4 of 4** generated Wann poses (`wann-block`, `wann-approve`, `wann-rest`, `wann-present`) **PASS** all numerical and visual acceptance checks — completing every missing P0/P1 fallback state (`block`, `approve`, `rest`, `present`).
- **Blocked item:** `wann-inspect` (real render to replace upstream CPU-rotated composite) hit **HTTP 429 `RESOURCE_EXHAUSTED`** on Attempt 1 (`Your quota will reset after 1h1m15s.`) and stopped immediately per task rules.
- **Visual check (`contact-sheet.png`):** Read at 1x and 2x on both `#17382B` deep green and `#FFFDF9` cream:
  - `wann-block`: flat vertical stop palm on viewer's left, upright antennae, narrowed mint bar eyes, `0/0` pink fringe.
  - `wann-approve`: ~5° downward affirmative nod, smooth closed mint mitten raised at chest height ("yes"), full-height mint bar eyes, oval chest plate + button 100% clear, `0/0` pink fringe.
  - `wann-rest`: arms relaxed down, half-height (~52%) sculpted mint bar eyes, side antennae lowered ~14° in settled posture, `0/0` pink fringe.
  - `wann-present`: both mint clay gloves forward and open ("here is the result") with central chest plate + button 100% clear, full-height level mint bar eyes, `0/0` pink fringe.

---

## Numerical Acceptance Audit

| Sprite | Head px (Δ vs 239.0 idle; visor px) | Top y | Ring y | Ring cx | Bounds & side margin | ΔE76 vs idle (body / mint / visor) | Pink px PNG/WebP | Edge w px | Body Cb/Cr SD | WebP (q, bytes, PSNR) | IoU / Torso MAD | Status |
|---|---:|---:|---:|---:|---|---|---:|---:|---|---|---|
| `wann-block` | 240.0 (+0.42%; 141.2) | 14 | 398 | 240.5 | 81,14–386,399 (side 81) | 1.68 / 6.16 / 2.34 | 0 / 0 | 1.41 | 1.18 / 1.81 | q=87, 16,214 B, 47.36 dB | 0.880 / 26.52 | **PASS** (`8e98529`) |
| `wann-approve` | 239.2 (+0.08%; 136.0) | 14 | 398 | 240.5 | 83,14–386,398 (side 83) | 0.85 / 2.10 / 1.60 | 0 / 0 | 1.41 | 1.12 / 1.74 | q=88, 15,746 B, 47.87 dB | 0.887 / 22.44 | **PASS** (`83ace5a`) |
| `wann-rest` | 240.0 (+0.42%; 147.0) | 14 | 398 | 240.5 | 95,14–386,398 (side 93) | 3.33 / 0.71 / 2.28 | 0 / 0 | 1.41 | 1.13 / 1.06 | q=88, 15,676 B, 48.18 dB | 0.959 / 14.68 | **PASS** (`ec9ae50`) |
| `wann-present` | 239.2 (+0.08%; 140.9) | 14 | 398 | 240.5 | 27,14–452,398 (side 27) | 3.34 / 3.70 / 1.69 | 0 / 0 | 1.41 | 1.12 / 1.06 | q=86, 16,264 B, 47.07 dB | 0.859 / 16.97 | **PASS** (`f15d34c`) |
| `wann-inspect` | — | — | — | — | — | — | — | — | — | — | — | **FAIL / BLOCKED** (`HTTP 429` quota exhausted on Attempt 1; resets after `1h1m15s`) |

> Note on `source/verify-identity`: As recorded in `source/audit-results.json`, `verify-identity` computes `med_color` on pixels with `chroma > 30`, which selects Wann's mint parts (`#A1CCB6`–`#B9E1CE`) rather than its low-chroma `#F3EFE4` clay body (`chroma ~ 15`), and reports `LEAKS OUTSIDE THE FACE` whenever arms move (since `verify-identity` was authored for face-only blink pairs). Per-material CIE76 `ΔE` (`body`, `mint`, `visor` all `< 6.2`, threshold `< 8.0`) and silhouette/anchor checks in `build_wann.py` verify full identity compliance.
