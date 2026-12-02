# Provenance — Enterprise Wann Mascot Poses (P0 #7 & P1 #8–#10)

Created on branch `syamsulhudauul/agy-pose-trial` under `assets/characters/antigravity/2026-12-01-enterprise-wann-poses/`.

## Model & Generation Budget

- **Environment:** Google Antigravity CLI (`agy`) on Google AI Pro subscription quota.
- **Tool:** Built-in `image-generator` subagent invoking Antigravity's built-in `generate_image` tool (`1024x1024` `1:1`).
- **Quota status:**
  - `wann-block` (prior session, commit `8e98529`): 2 calls succeeded.
  - Current worker run: **3 of 4** `generate_image` calls succeeded (~21–24 s each: `wann-approve`, `wann-rest`, `wann-present` each passed on Attempt 1).
  - The 4th call (`wann-inspect` Attempt 1 at `2026-12-02T01:33:39Z`) returned **HTTP 429 `RESOURCE_EXHAUSTED`**; generation stopped immediately per task rules with zero retries.
- **Exact quota error on `wann-inspect` Attempt 1:**
  ```text
  Encountered error in tool execution: image generation quota exceeded, try again later: transport error (ResourceExhausted, HTTP 429): You have exhausted your capacity on this model. Your quota will reset after 1h1m15s.: RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 1h1m15s.
  ```

## Canonical Inputs Attached to Every Generation

1. `source/wann-idle-plate-magenta.png` (`1024x1024` `#FF00FF` square plate derived cleanly from un-matted `source/wann-idle-magenta.png` at exact 2x registration scale, eliminating keyer notches and preventing `1:1` re-framing).
2. `source/wann-idle.png` (`480x416` canonical registration master).

## Generation Log (All Raw Renders Retained in `source/raw/`)

| # | Pose | Attempt | Raw File (`source/raw/`) | Aspect & Size | Outcome | Notes |
|---:|---|---:|---|---|---|---|
| 1 | `wann-block` | 1 | `wann-block-1.jpg` | `1:1` (`1024x1024`) | **Rejected** (retained) | Angled outward wave rather than vertical stop palm (`8e98529`). |
| 2 | `wann-block` | 2 | `wann-block-2.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | Flat vertical stop palm on viewer's left, upright antennae, narrowed mint bar eyes (`8e98529`). |
| 3 | `wann-approve` | 1 | `wann-approve-1.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | ~5° downward head nod, smooth closed mint mitten raised at chest height ("yes"), full-height mint bar eyes, chest plate 100% clear (`83ace5a`). |
| 4 | `wann-rest` | 1 | `wann-rest-1.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | Arms relaxed down, side antennae lowered ~14° outward, settled posture; `shorten_visor_bars` sets clean ~52% half-height sculpted mint bar eyes over Laplace-smoothed visor (`ec9ae50`). |
| 5 | `wann-present` | 1 | `wann-present-1.jpg` | `1:1` (`1024x1024`) | **Selected (PASS)** | Both mint clay gloves bent forward and open in welcoming presentation gesture, central chest plate & button 100% clear, full-height level mint bar eyes (`f15d34c`). |
| 6 | `wann-inspect` | 1 | *(none — HTTP 429)* | `1:1` (`1024x1024`) | **Blocked (HTTP 429)** | Failed before output with `ResourceExhausted, HTTP 429` (`quota will reset after 1h1m15s`). Stopped immediately per task spec. |

## CPU Pipeline (`source/build_wann.py`)

1. **Magenta chroma key, smooth belly despill, and outer-ring unmixing (`clean_edge_rgba`):** Zero `--neutral` midtone shift; continuous despill weight avoids shaded-belly contour steps; yields **0 PNG / 0 WebP** pink edge-ring pixels on every sprite.
2. **Registration (`480x416`, `ring_y = 398`, `axis_x = 240`):** Scaled to `wann-idle.png` isolated head width (`239.0 px`, all delivered poses `239.2–240.0 px` = `+0.08%` to `+0.42%`), `top_y = 14 >= 4`, side margins `27–93 px >= 4`.
3. **Palette lock (`match_wann_palette`):** Two-pass clamped per-material RGB median match (`body`, `mint`, `visor` with clipped white highlights excluded from `mint`) + 8 px Gaussian YCbCr body chroma smoothing (`Cb/Cr SD <= 1.81`, all material `dE <= 6.16`, new P1 poses `dE <= 3.70`).
4. **WebP encoding (`encode_webp_wann`):** `cwebp -q 89->68 -alpha_q 90 -m 6 -sharp_yuv`, highest quality `<= 16,384 B` (`q = 86–88`, `15,676–16,264 B`, `47.07–48.18 dB` PSNR).

## Reproducing Outputs & Audit

```sh
python3 assets/characters/antigravity/2026-12-01-enterprise-wann-poses/source/build_wann.py
```
