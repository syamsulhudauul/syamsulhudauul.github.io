# Provenance — Antigravity P0 Mascot Pose Trial + CPU Repair (Uul & Zaff)

Created 2026-12-01 on branch `syamsulhudauul/agy-pose-trial` (branched from `main` at `d35b5a5`). Not published to `dist/` and no site files touched.

## Model & Generation Budget

- **Environment:** Google Antigravity CLI (`agy`) on Google AI Pro subscription quota.
- **Tool:** Built-in `image-generator` subagent invoking Antigravity's built-in `generate_image` tool (`1024x1024` `1:1` and `1376x768` `16:9` RGB `.jpg` renders).
- **Quota status:** **5 of 5** `generate_image` calls succeeded with zero HTTP 429 or 402 errors (0 extra calls for CPU repair).
- **Budget used:** **5 generations total** out of the 6-generation cap (at most 2 per pose: 2 `uul-present`, 2 `uul-listen`, 1 `zaff-cheer-ground`).

## Canonical Inputs Attached to Every Generation

- **Uul (`uul-present`, `uul-listen`):**
  1. `/Users/syamsulhudauul/.orca/bots/googleai-master/dist-package/characters/googleai-master/2026-11-29-character-identity-trio/scene/uul-idle.png`
  2. `/Users/syamsulhudauul/.orca/bots/googleai-master/dist-package/characters/googleai-master/2026-12-01-umkm-counter-poses/uul/uul-idle.png` (copied to `source/uul-idle.png`)
- **Zaff (`zaff-cheer-ground`):**
  1. `/Users/syamsulhudauul/.orca/bots/googleai-master/dist-package/characters/googleai-master/2026-11-29-character-identity-trio/source/portrait-source-magenta.png`
  2. `/Users/syamsulhudauul/.orca/bots/googleai-master/dist-package/characters/googleai-master/2026-12-01-umkm-counter-poses/zaff/zaff-idle.png` (copied to `source/zaff-idle.png`)

## Generation Log (Every Attempt Recorded)

| # | Pose | Attempt | Raw File (`source/raw/`) | Aspect & Size | Outcome | Notes |
|---:|---|---:|---|---|---|---|
| 1 | `uul-present` | 1 | `uul-present-1.jpg` | `1:1` (`1024x1024`) | **Selected & CPU-repaired (PASS)** | Confirmed `generate_image` quota works. Exact Uul clay identity, closed etched smile (no teeth), both drawstrings unoccluded. Uniformly registered at `head=146.0 px (-0.68%)`, `baseline=314`, `x=5..270` (`top=6`, `side=5`) with clamped face/hand/hoodie RGB matching (`ΔE 0.39–3.11`, `Cb/Cr SD 2.95/2.40`). |
| 2 | `uul-present` | 2 | `uul-present-2.jpg` | `1:1` (`1024x1024`) | **Rejected** (retained in `source/raw/`) | Requested tucked elbow and forward foreshortened palm; model still placed fingertips at `x=275` (`bbox 9,2–275,313`) with slightly higher raw ΔE (`face 2.17`, `hands 11.43`, `hoodie 4.68`) than Attempt 1. |
| 3 | `uul-listen` | 1 | `uul-listen-1.jpg` | `1:1` (`1024x1024`) | **Rejected** (retained in `source/raw/`) | Hand-to-chin gesture and closed smile matched style, but `top y=2 < 4`, `head=148.0`, eyes remained wide circles instead of narrowed, and head had `0°` tilt. |
| 4 | `zaff-cheer-ground` | 1 | `zaff-cheer-ground-1.jpg` | `16:9` (`1376x768`) | **Selected (PASS, 0 colour tuning)** | True in-place edit of `portrait-source-magenta.png`: `head 163.0 px` (`0.61%` vs idle; chroma `144.8 px`), `baseline 360`, `nose y134` vs `132`, `chin y141` vs `139`, `body/belly/gear ΔE 2.26/2.36/3.24`, open toothless mouth, raised flippers below eye band, mint gear 100% clear. No reroll needed. |
| 5 | `uul-listen` | 2 | `uul-listen-2.jpg` | default/`1:1` (`1024x1024`) | **Selected & CPU-repaired (PASS)** | Omitted optional `AspectRatio` (tool defaulted to `1:1`). `head=147.0 (0.00%)`, `top y=4`, `baseline 314`, gently narrowed open eyes, and `~2°` head tilt. CPU repair applied separate clamped face/chin-hand/right-hand/hoodie RGB gains + 8 px hoodie YCbCr chroma match (`ΔE 0.87–4.55`, `Cb/Cr SD 2.46/1.72`). |

## CPU Pipeline (`source/build_and_verify.py`)

Copied upstream tools in `source/`: `register-pose`, `make-frames`, `verify-identity` (`2026-12-01-umkm-counter-poses/source/`), `make-blink` (`2026-11-29-character-identity-trio/source/`), and `encode-wann.sh` (`2026-12-01-enterprise-wann-poses/source/`).

1. **Magenta chroma key, despill, and outer-ring edge cleanup:**
   - Alpha ramp from `m = min(R, B) - G` as in `make-frames:key_magenta`, followed by magenta excess subtraction (`min(R - G, B - G) - 6`) on interior pixels and straight-RGBA foreground unmixing on semi-transparent boundary pixels (`0 < alpha < 240`).
   - `clean_edge_rgba` despills residual magenta bounce on the outer 3 px solid ring and semi-transparent ramp (including `zaff-idle-despilled.png` for `zaff-blink`), yielding **0 PNG / 0 WebP** pink edge-ring pixels across all 10 delivered sprites.
2. **Registration (`register-pose` rules within 2% head-width tolerance):**
   - `uul-present`: uniform aspect scale (`target_head = 145.6` → measured `146.0 px = -0.68%` vs `147.0`, `baseline = 314`), placed at `x = 5..270, y = 6..314` so `top >= 4`, `side >= 4`, and `reach <= 270` all pass without non-uniform squashing.
   - `uul-listen`: `target_head = 147.0 px (0.00%)`, `baseline = 314`, anchored horizontally on `head_cx = 147.0` (`IoU 0.943` full / `0.960` waist).
   - `zaff-cheer-ground`: `target_head = 144.4 px` (`chroma 144.8 px`, hole-filled silhouette `163.0 px` vs `164.0 px` idle = `-0.61%`), `baseline = 360`.
3. **Per-material clamped RGB matching & hoodie chroma smoothing (Uul only):**
   - Separate clamped RGB gains for `face`, `lhand` / `chin_hand`, `rhand`, and `hoodie` against `uul-idle.png` (recorded in `source/audit-results.json`), plus 8 px YCbCr chroma mean/std matching on `uul-listen`'s shadowed hoodie (`Cb/Cr SD = 2.46/1.72 <= 3.0`).
4. **CPU closed-eye derivations (0 generations, body & alpha byte-identical):**
   - `uul-listen-closed.png` from repaired `uul-listen.png`: Laplace skin interpolation + forehead clay micro-grain + supersampled calm downward-curved 3D clay eyelid crease inside `(95,81,132,106)` and `(161,81,199,106)` (`1,422` changed pixels in `x=96..198, y=81..105`; alpha and body 100% byte-identical).
   - `zaff-blink.png` from `source/zaff-idle-despilled.png`: same CPU clay eyelid construction inside `(294,97,329,128)` and `(375,97,410,128)` (`1,631` changed pixels in `x=295..408, y=97..127`; `0/0` pink edge pixels, `IoU 1.000`, `torso MAD 0.16`).
5. **Waist crops & WebP encoding:**
   - Fixed-line crops at `y = 216` (`276x216` for Uul) and `y = 300` (`704x300` for Zaff).
   - `cwebp -print_psnr -q <89..78> -alpha_q 90 -m 6 -sharp_yuv`, selecting the highest `q` `<= 14,336 B` (`14 KB`). All 10 WebPs land between `10.5 KB` and `14.3 KB` at `44.98–51.05 dB` PSNR.

## Reproducing All Outputs & Measurements

```sh
python3 assets/characters/antigravity/2026-12-01-uul-zaff-p0/source/build_and_verify.py
```
