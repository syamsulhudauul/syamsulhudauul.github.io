# P0 Verification — Antigravity Image Generation Trial + CPU Repair (Uul & Zaff)

Measured against `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md` §7.1 after the approved P0 CPU repair pass (`source/build_and_verify.py`, zero additional image generations). Reference masters: `source/uul-idle.png` (`276x320`, baseline `313`, head `147.0 px`) and `source/zaff-idle.png` (`704x384`, baseline `360`, hole-filled head `164.0 px`, chroma head `145.0 px`).

## Summary & Visual Verdict (1x and 2x on `#FFFDF9` Cream & `#17382B` Deep Green)

- **Pass count: 10 of 10 delivered sprites (5 full + 5 waist crops) PASS all acceptance checks.**
- **Zero extra model calls:** Repaired purely on CPU from the existing P0 raw masters (`5` total generations used in P0).
- **Visual check (`contact-sheet.png`):** At 1x and 2x beside `idle` on `#FFFDF9` cream, `#17382B` deep green, `#FBF8EF` paper, and `#FFFFFF` white, every sprite has `0 PNG / 0 WebP` pink edge pixels, matching skin/hoodie/body/belly/gear colours (`ΔE < 5` across every reported region), clean clay surface grain, and crisp closed-smile / blink continuity.

| Sprite | Result | Repair & Numerical Highlights |
|---|---|---|
| `uul-present` (+ `-waist`) | **PASS** | Uniformly scaled within tolerance (`head 146.0 px`, `-0.68%` vs `idle`, `baseline 314`) and anchored at `x=5..270, y=6..314` (`top=6 >= 4`, `side=5 >= 4`, `reach=270 <= 270`). Clamped face/hand/hoodie RGB match yields `skin 0.39`, `face 1.29`, `hands 2.52` (`2.73` waist), `hoodie 3.11`, `Cb/Cr SD 2.95/2.40 <= 3.0`, `0/0` pink px. |
| `uul-listen` (+ `-waist`) | **PASS** | Registered at `head 147.0 px (0.00%)`, `bbox 43,4–270,314` (`side 5`, `IoU 0.943` full / `0.960` waist). Separate clamped RGB gains for `face`, `chin_hand`, `rhand`, and `hoodie` plus 8 px hoodie YCbCr chroma smoothing yield `face 2.76`, `hands 1.95` (`4.55` waist), `hoodie 0.87`, `Cb/Cr SD 2.46/1.72 <= 3.0`, `0/0` pink px. |
| `uul-listen-closed` (+ `-waist`, CPU) | **PASS** | Re-derived on CPU from repaired `uul-listen.png` (`1,422` changed px strictly inside `x=96..198, y=81..105`; alpha and body byte-identical to `uul-listen`, class `X` vs `uul-listen`). Passes all geometry, ΔE, `0/0` pink px, and `Cb/Cr SD 2.46/1.72` checks. |
| `zaff-cheer-ground` (+ `-waist`) | **PASS** | Unmodified raw colour (`0` gains): `head 163.0 px` (`0.61%` vs `idle` `164.0`, chroma `144.8 px`), `bbox 212,49–491,360`, `nose y134` vs `132`, `chin y141` vs `139`, `body/belly/gear ΔE 2.26 / 2.36 / 3.24`, `0/0` pink px, `Cb/Cr SD 9.76/9.89 <= idle (9.88/10.80) + 1.0`. |
| `zaff-blink` (+ `-waist`, CPU) | **PASS** | Derived on CPU from outer-ring-despilled `source/zaff-idle-despilled.png` (`1,631` changed px inside `x=295..408, y=97..127`): eliminates all inherited pink rim pixels (`0/0` PNG/WebP on `#17382B`), hole-filled head silhouette `164.0 vs 164.0 px (0.00%)`, `body/belly/gear ΔE 0.00`, `IoU 1.000`, `torso MAD 0.16` (class `X`). |

---

## Numerical Acceptance Audit (All 10 Delivered Sprites)

| Sprite | Head px (vs idle; chroma; band) | ΔE76 (vs idle) | Bounds & side margin | Pink px PNG/WebP | Edge w px (idle) | Body Cb/Cr SD (idle) | q, bytes, PSNR | IoU, face MAD, torso MAD (class) | Status |
|---|---|---|---|---|---|---|---|---|---|
| `uul-present` | 146.0 (0.68%; 146.0; y30–85) | skin 0.39, face 1.29, hands 2.52, hoodie 3.11 | 5,6–270,314 (side 5) | 0 / 0 | 1.41 (2.00) | 2.95 / 2.40 (2.77/2.00) | 87, 14238, 44.98 dB | 0.750, 53.18, 40.48 (C) | **PASS** |
| `uul-present-waist` | 146.0 (0.68%; 146.0; y30–85) | skin 0.59, face 1.29, hands 2.73, hoodie 3.11 | 6,6–270,215 (side 5) | 0 / 0 | 1.41 (2.00) | 2.95 / 2.40 (2.77/2.00) | 89, 11492, 45.47 dB | 0.812, 53.18, 43.56 (C) | **PASS** |
| `uul-listen` | 147.0 (0.00%; 147.0; y28–83) | skin 4.12, face 2.76, hands 1.95, hoodie 0.87 | 43,4–270,314 (side 5) | 0 / 0 | 1.41 (2.00) | 2.46 / 1.72 (2.77/2.00) | 87, 14274, 45.50 dB | 0.943, 19.91, 34.44 (C) | **PASS** |
| `uul-listen-waist` | 147.0 (0.00%; 147.0; y28–83) | skin 4.07, face 2.76, hands 4.55, hoodie 0.87 | 43,4–269,215 (side 6) | 0 / 0 | 1.41 (2.00) | 2.46 / 1.72 (2.77/2.00) | 89, 11466, 45.97 dB | 0.960, 19.91, 37.60 (C) | **PASS** |
| `uul-listen-closed` | 147.0 (0.00%; 147.0; y28–83) | skin 3.80, face 2.74, hands 1.95, hoodie 0.87 | 43,4–270,314 (side 5) | 0 / 0 | 1.41 (2.00) | 2.46 / 1.72 (2.77/2.00) | 86, 13702, 45.11 dB | 0.943, 22.38, 34.44 (C; X vs listen) | **PASS** |
| `uul-listen-closed-waist` | 147.0 (0.00%; 147.0; y28–83) | skin 3.90, face 2.74, hands 4.55, hoodie 0.87 | 43,4–269,215 (side 6) | 0 / 0 | 1.41 (2.00) | 2.46 / 1.72 (2.77/2.00) | 89, 11326, 46.06 dB | 0.960, 22.38, 37.60 (C; X vs listen) | **PASS** |
| `zaff-cheer-ground` | 163.0 (0.61%; 144.8; y73–129) | body 2.26, belly 2.36, gear 3.24 | 212,49–491,360 (side 212; nose y134 vs 132, chin y141 vs 139) | 0 / 0 | 1.41 (1.41) | 9.76 / 9.89 (9.88/10.80) | 89, 13508, 50.87 dB | 0.836, 14.23, 7.35 (C) | **PASS** |
| `zaff-cheer-ground-waist` | 163.0 (0.61%; 144.8; y73–129) | body 2.26, belly 2.36, gear 3.24 | 212,49–491,299 (side 212) | 0 / 0 | 1.41 (1.41) | 9.76 / 9.89 (9.88/10.80) | 89, 11186, 50.66 dB | 0.811, 14.23, 8.32 (C) | **PASS** |
| `zaff-blink` | 164.0 (0.00%; 161.0; y71–126) | body 0.00, belly 0.00, gear 0.00 | 239,46–464,360 (side 239; nose y132, chin y139) | 0 / 0 | 1.41 (1.41) | 9.88 / 10.80 (9.88/10.80) | 89, 12890, 51.05 dB | 1.000, 4.80, 0.16 (X) | **PASS** |
| `zaff-blink-waist` | 164.0 (0.00%; 161.0; y71–126) | body 0.00, belly 0.00, gear 0.00 | 239,46–464,299 (side 239) | 0 / 0 | 1.41 (1.41) | 9.88 / 10.80 (9.88/10.80) | 89, 10540, 50.96 dB | 1.000, 4.80, 0.07 (X) | **PASS** |
