# Provenance — Antigravity P1 Mascot Poses (Uul & Zaff)

Created on branch `syamsulhudauul/agy-pose-trial` under `assets/characters/antigravity/2026-12-01-uul-zaff-p1/`.

## Model & Generation Budget

- **Environment:** Google Antigravity CLI (`agy`) on Google AI Pro subscription quota.
- **Tool:** Built-in `image-generator` subagent invoking Antigravity's built-in `generate_image` tool (`1024x1024` `1:1` for Uul, `1376x768` `16:9` for Zaff).
- **Quota status:** **8 of 8** `generate_image` calls succeeded (~11–24 s each, zero HTTP 429 or 402 errors, zero timeouts).
- **Budget:** At most 2 attempts per generated pose (2 `uul-work`, 2 `uul-point-mid`, 2 `zaff-explain`, 2 `zaff-think-mid`), plus 3 zero-generation CPU blink frames (`uul-work-closed`, `uul-point-closed`, `zaff-think-closed`).

## Canonical Inputs Attached to Every Generation

- **Uul (`uul-work`, `uul-point-mid`):**
  1. `source/uul-idle-plate-magenta.png` (`1024x1024` `#FF00FF` square plate of canonical `uul-idle.png`, preventing `1:1` vertical re-framing)
  2. `source/uul-idle.png` (for `uul-work`) or `source/uul-point.png` (endpoint reference for `uul-point-mid`)
- **Zaff (`zaff-explain`, `zaff-think-mid`):**
  1. `/Users/syamsulhudauul/.orca/bots/googleai-master/dist-package/characters/googleai-master/2026-11-29-character-identity-trio/source/portrait-source-magenta.png` (`1376x768` `16:9`)
  2. `source/zaff-idle.png` (for `zaff-explain`) or `source/zaff-think.png` (endpoint reference for `zaff-think-mid`)

## Generation Log (All 8 Attempts Retained in `source/raw/`)

| # | Pose | Attempt | Raw File (`source/raw/`) | Aspect & Size | Outcome | Notes |
|---:|---|---:|---|---|---|---|
| 1 | `uul-work` | 1 | `uul-work-1.jpg` | `1:1` (`1024x1024`) | **Rejected** (retained) | Good clay sculpt and closed smile, but hands sat low (`y=205..245`, mostly cut off by `y=216` waist crop) and irises were slightly inward/cross-eyed. |
| 2 | `uul-work` | 2 | `uul-work-2.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | Higher waist-level hands visible in both full and `y=216` desk crop, both white drawstrings 100% clear, closed smile; CPU `align_uul_work_left_gaze` locks conjugate viewer-left iris placement across both eyes. |
| 3 | `uul-point-mid` | 1 | `uul-point-mid-1.jpg` | `1:1` (`1024x1024`) | **Rejected** (retained) | Model raised viewer-right arm 45° above horizontal (`x1=275 > 270`, `top=2 < 4`). |
| 4 | `uul-point-mid` | 2 | `uul-point-mid-2.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | Viewer-right arm angled ~45° below horizontal (4:30 clock position), finger unextended, conjugate right gaze, closed smile, `head=147.0 px (0.00%)`, `bbox 20,4–269,314`, `IoU 0.976` full / `0.984` waist. |
| 5 | `zaff-explain` | 1 | `zaff-explain-1.jpg` | `16:9` (`1376x768`) | **Rejected** (retained) | Good placement and open mouth, but flipper tips had sculpted finger/digit creases instead of Zaff's canonical smooth paddle flippers. |
| 6 | `zaff-explain` | 2 | `zaff-explain-2.jpg` | `16:9` (`1376x768`) | **Selected (PASS)** | Smooth rounded fingerless seal paddle flippers forward/open at belly height, mint gear 100% visible, open toothless mouth, `baseline 360`, `IoU 0.965`. |
| 7 | `zaff-think-mid` | 1 | `zaff-think-mid-1.jpg` | `16:9` (`1376x768`) | **Rejected** (retained) | Model raised the viewer-right flipper outward instead of folding the viewer-left flipper inward toward the chin. |
| 8 | `zaff-think-mid` | 2 | `zaff-think-mid-2.jpg` | `16:9` (`1376x768`) | **Selected (PASS)** | Viewer-left flipper folded inward halfway to the chin (stopping below muzzle, leaving mint gear 100% clear), viewer-right flipper down as in `idle`, `baseline 360`, `IoU 0.944`. |

## CPU Pipeline (`source/build_p1.py`)

1. **Magenta chroma key, despill, and outer-ring cleanup (`clean_edge_rgba`):** Zero `--neutral` midtone shift; straight-RGBA edge unmixing yields **0 PNG / 0 WebP** pink edge-ring pixels across all 14 sprites.
2. **Registration (`register-pose` rules):** Uul `276x320` (`head 147.0–148.0 px <= 0.68%`, `baseline 314`, anchored on `head_cx = 147.0`); Zaff `704x384` (`head 163.0 px = 0.61%` vs `164.0` idle, `chroma 144.8–146.0 px`, `baseline 360`, anchored on `head_cx = 351.5`).
3. **Clamped per-material RGB matching:** Separate clamped RGB gains recorded in `source/audit-results.json` (`face`, `hands`, `hoodie` for Uul; `gear`, `belly` for Zaff).
4. **CPU closed-eye blinks (0 generations, body & alpha byte-identical to parent):**
   - `uul-work-closed` from `uul-work.png` (`1,856` changed px in `92,79–200,107`).
   - `uul-point-closed` from outer-edge-despilled `source/uul-point.png` (`1,855` changed px in `91,79–200,107`).
   - `zaff-think-closed` from outer-edge-despilled `source/zaff-think.png` (`1,919` changed px in `293,86–403,124`, preserving `zaff-think` baseline `357` so held `think` blinks with zero vertical jump).
5. **Waist crops & WebP encoding:** Fixed-line crops (`y = 216` Uul, `y = 300` Zaff) encoded with `cwebp -q 89→78 -alpha_q 90 -m 6 -sharp_yuv` (`<= 14,336 B`, `45.76–51.13 dB` PSNR).

## Reproducing All Outputs & Measurements

```sh
python3 assets/characters/antigravity/2026-12-01-uul-zaff-p1/source/build_p1.py
```
