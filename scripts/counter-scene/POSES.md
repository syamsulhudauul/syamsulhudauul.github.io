# Mascot poses in /bisnis/ (plan 7.3, step 8)

Source: GOOGLEAI_MASTER package `2026-12-01-umkm-counter-poses` (its VERIFY.md and PROVENANCE.md are the
identity record). Map: `static/bisnis/mascot-poses.json`; files: `static/art/umkm/`. The build prints any
state still on a fallback (`mascot poses: every state uses a real pose` today).

Accepted after a second measurement on the files as shipped (alpha bounding box and median colour of the
lower body against `idle`):

| sprite | canvas | top | baseline | note |
|---|---|---|---|---|
| uul idle, grin, closed, worry, relief, point | 276x320 | 4-6 | 312-313 | body colour dE 0.0-2.9 |
| zaff idle, think, cheer | 704x384 | 46, 34, 39 | 360, 357, 347 | think dE 8.3 on a region the arm covers (package VERIFY: 4.4); cheer sits higher by design (chin-anchored), so the scene uses full sprites behind the counter |

Size: the full sprites and the zaff cheer and idle waist crops were re-encoded from the package PNGs with
`cwebp -q 78..89 -alpha_q 90 -m 6 -sharp_yuv` to meet the 14 KB per-pose cap (PSNR 39.4-45.5 dB against the PNG).
`uul-worry` is the softest (q78, 12.6 KB). Original 15-19 KB files are in the package.

Swapping a new pose: replace the file, keep `fallback: false`, rerun the build and read the pose at 1x and 2x.
