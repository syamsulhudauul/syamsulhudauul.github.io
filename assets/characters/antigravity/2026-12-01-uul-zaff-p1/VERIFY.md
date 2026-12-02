# P1 Verification — Antigravity Mascot Poses (Uul & Zaff)

Measured directly against `plans/mascots/UUL_ZAFF_ANIMATION_PLAN.md` §4.2 & §7.1 (`source/build_p1.py`). Reference masters: `source/uul-idle.png` (`276x320`, baseline `313`, head `147.0 px`) and `source/zaff-idle.png` (`704x384`, baseline `360`, hole-filled head `164.0 px`, chroma head `145.0 px`), plus blink parents `source/uul-point.png` and `source/zaff-think.png`.

## Summary & Visual Verdict (1x and 2x on `#FFFDF9` Cream & `#17382B` Deep Green)

- **Pass count: 14 of 14 delivered sprites (7 full + 7 waist crops) PASS all acceptance checks.**
- **Quota & reliability:** 8 of 8 `generate_image` calls succeeded (~11–24 s per call, zero HTTP 429/402 errors).
- **Visual check (`contact-sheet.png`):** Read at 1x and 2x on `#FFFDF9` cream, `#17382B` deep green, `#FBF8EF` paper, and `#FFFFFF` white:
  - `uul-work` (+ `-closed`, `-waist`): frontal head, conjugate viewer-left gaze, closed smile (no teeth), both white drawstrings 100% visible above waist-level hands, `0/0` pink fringe.
  - `uul-point-mid` (+ `-waist`): smooth 45°-below-horizontal bridge between `idle` and `point` (`IoU 0.976` full / `0.984` waist, `torso MAD 9.37`), finger unextended, conjugate right gaze, `x1 = 269 <= 270`.
  - `uul-point-closed` (+ `-waist`): seamless clay closed eyelids on despilled `uul-point` (`0/0` pink fringe, `IoU 1.000` vs `uul-point`).
  - `zaff-explain` (+ `-waist`): smooth rounded fingerless paddle flippers angled forward/open at belly height, mint gear 100% clear, slightly open toothless mouth, `baseline 360`, `IoU 0.965`.
  - `zaff-think-mid` (+ `-waist`): viewer-left smooth paddle flipper folded halfway to chin without occluding the mint gear, viewer-right flipper down as in `idle`, `baseline 360`, `IoU 0.944`.
  - `zaff-think-closed` (+ `-waist`): seamless clay closed eyelids on despilled `zaff-think` (`0/0` pink fringe, `IoU 1.000` & `0.00 ΔE` vs `zaff-think`, locked to `zaff-think` baseline `357` so blinking in `think` never jumps).

---

## Numerical Acceptance Audit (All 14 Delivered Sprites)

| Sprite | Head px (vs idle; chroma; band) | ΔE76 vs idle (and vs blink parent) | Bounds & side margin | Pink px PNG/WebP | Edge w px (idle) | Body Cb/Cr SD | q, bytes, PSNR | IoU, face MAD, torso MAD (class) | Status |
|---|---|---|---|---|---|---|---|---|---|
| `uul-work` | 148.0 (0.68%; 148.0; y28–83) | skin 1.12, face 0.95, hands 1.99, hoodie 0.79 | 40,4–253,314 (side 22) | 0 / 0 | 1.41 (2.00) | 2.69 / 1.87 | 89, 14078, 46.18 dB | 0.918, 23.48, 31.80 (C) | **PASS** |
| `uul-work-waist` | 148.0 (0.68%; 148.0; y28–83) | skin 0.48, face 0.95, hands 2.99, hoodie 0.79 | 40,4–253,215 (side 22) | 0 / 0 | 1.41 (2.00) | 2.69 / 1.87 | 89, 10368, 45.76 dB | 0.953, 23.48, 24.93 (C) | **PASS** |
| `uul-work-closed` | 148.0 (0.68%; 148.0; y28–83) | skin 1.17, face 0.70, hands 1.99, hoodie 0.79 (parent: hands/hoodie 0.00) | 40,4–253,314 (side 22) | 0 / 0 | 1.41 (2.00) | 2.69 / 1.87 | 89, 13818, 46.34 dB | 0.918, 25.22, 31.80 (X vs `uul-work`) | **PASS** |
| `uul-work-closed-waist` | 148.0 (0.68%; 148.0; y28–83) | skin 0.68, face 0.70, hands 2.99, hoodie 0.79 (parent: hands/hoodie 0.00) | 40,4–253,215 (side 22) | 0 / 0 | 1.41 (2.00) | 2.69 / 1.87 | 89, 10074, 45.88 dB | 0.953, 25.22, 24.93 (X vs `uul-work`) | **PASS** |
| `uul-point-mid` | 147.0 (0.00%; 147.0; y29–84) | skin 0.12, face 0.71, hands 1.61, hoodie 0.77 | 20,4–269,314 (side 6) | 0 / 0 | 1.41 (2.00) | 2.58 / 2.06 | 88, 14112, 45.84 dB | 0.976, 21.21, 9.37 (B) | **PASS** |
| `uul-point-mid-waist` | 147.0 (0.00%; 147.0; y29–84) | skin 0.71, face 0.71, hoodie 0.77 | 21,4–269,215 (side 6) | 0 / 0 | 1.41 (2.00) | 2.58 / 2.06 | 89, 10058, 46.18 dB | 0.984, 21.21, 7.46 (B) | **PASS** |
| `uul-point-closed` | 148.0 (0.68%; 148.0; y30–85) | skin 0.65, face 0.83, hands 3.82, hoodie 0.50 (parent: hands/hoodie 0.00) | 22,5–269,314 (side 6) | 0 / 0 | 1.41 (2.00) | 2.75 / 2.28 | 89, 13474, 46.48 dB | 0.923, 13.86, 16.83 (X vs `uul-point`) | **PASS** |
| `uul-point-closed-waist` | 148.0 (0.68%; 148.0; y30–85) | skin 1.38, face 0.83, hoodie 0.50 (parent `uul-point-waist`: hands/hoodie 0.00) | 23,5–269,215 (side 6) | 0 / 0 | 1.41 (2.00) | 2.75 / 2.28 | 89, 9848, 46.07 dB | 0.934, 13.86, 20.41 (X vs `uul-point`) | **PASS** |
| `zaff-explain` | 163.0 (0.61%; 146.0; y73–128) | body 3.77, belly 1.47, gear 0.56 | 241,48–461,360 (side 241) | 0 / 0 | 1.41 (1.41) | 9.76 / 9.75 | 89, 12120, 50.97 dB | 0.965, 10.75, 15.55 (C) | **PASS** |
| `zaff-explain-waist` | 163.0 (0.61%; 146.0; y73–128) | body 3.77, belly 1.47, gear 0.56 | 241,48–461,299 (side 241) | 0 / 0 | 1.41 (1.41) | 9.76 / 9.75 | 89, 9726, 50.79 dB | 0.961, 10.75, 16.78 (C) | **PASS** |
| `zaff-think-mid` | 163.0 (0.61%; 144.8; y73–129) | body 1.99, belly 3.67, gear 1.12 | 261,49–464,360 (side 239) | 0 / 0 | 1.41 (1.41) | 10.31 / 10.87 | 89, 12172, 51.04 dB | 0.944, 13.15, 11.63 (B) | **PASS** |
| `zaff-think-mid-waist` | 163.0 (0.61%; 144.8; y73–129) | body 1.99, belly 3.67, gear 1.12 | 261,49–464,299 (side 239) | 0 / 0 | 1.41 (1.41) | 10.31 / 10.87 | 89, 9844, 50.90 dB | 0.935, 13.15, 14.28 (B) | **PASS** |
| `zaff-think-closed` | 164.0 (0.00%; 160.0; y59–117) | gear 2.85 vs idle; body/gear 0.00 vs `zaff-think` | 257,34–446,357 (side 257) | 0 / 0 | 1.41 (1.41) | 12.07 / 9.63 | 89, 12222, 51.13 dB | 0.875 vs idle; 1.000 vs `zaff-think` (X) | **PASS** |
| `zaff-think-closed-waist` | 164.0 (0.00%; 160.0; y59–117) | gear 2.85 vs idle; body/gear 0.00 vs `zaff-think` | 257,34–446,299 (side 257) | 0 / 0 | 1.41 (1.41) | 12.07 / 9.63 | 89, 9860, 50.93 dB | 0.868 vs idle; 1.000 vs `zaff-think` (X) | **PASS** |
