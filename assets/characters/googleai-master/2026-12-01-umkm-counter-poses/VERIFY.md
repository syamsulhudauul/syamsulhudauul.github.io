# VERIFY — UMKM counter poses

Pengukuran langsung dari piksel tiap sprite. Pembanding: `<char>-idle`.

| Sprite | Kepala (px) | Δ kepala | Top y | Baseline | ΔE warna | ΔE kulit |
|---|---|---|---|---|---|---|
| uul-idle | 147.0 | +0.0% | 6 | 313 | 0.0 | 0.0 |
| uul-grin | 147.0 | +0.0% | 6 | 313 | 5.4 | 5.1 |
| uul-closed | 147.0 | +0.0% | 6 | 313 | 0.0 | 1.0 |
| uul-point | 148.0 | +0.7% | 6 | 313 | 2.8 | 3.0 |
| uul-worry | 147.0 | +0.0% | 5 | 313 | 9.8 | 1.4 |
| uul-relief | 147.0 | +0.0% | 4 | 313 | 3.3 | 4.1 |
| zaff-idle | 145.0 | +0.0% | 46 | 360 | 0.0 | — |
| zaff-greet | 144.6 | -0.3% | 38 | 349 | 2.2 | — |
| zaff-think | 143.8 | -0.8% | 34 | 357 | 4.4 | — |
| zaff-cheer | 145.0 | +0.0% | 39 | 347 | 7.1 | — |

Ambang: kepala < 2%, top y ≥ 0 (kepala utuh di kanvas), baseline 313 untuk Uul, ΔE warna < 8, ΔE kulit < 8.

## Perbaikan `uul-point` (revisi 1 Desember)

Pose pertama ditolak karena wajah terbaca sebagai karakter lain: kulit lebih pucat/kehijauan, mata dan pipi berbeda. Penyebabnya bukan prompt saja — matte saya memakai `--neutral` yang menyeimbangkan midtone dan menggeser warna kulit (ΔE kulit 26,2). Perbaikan:

1. Pose dibuat ulang dari render idle dengan instruksi mempertahankan wajah apa adanya.

2. Matte dijalankan **tanpa** `--neutral` (hanya despill magenta) → ΔE kulit turun ke 6,8.

3. Koreksi warna gabungan (65% kulit, 35% hoodie, clamp 0,94–1,06) → ΔE kulit 3,0 dan hoodie 2,8.

4. Kepala diperiksa utuh: `top y = 6`, sama dengan idle, jadi tidak terpotong di waist crop (yang mulai di y=0).

Pose `worry` dan `relief` juga di-matte ulang tanpa `--neutral` supaya konsisten; kulitnya sekarang 1,4 dan 4,1.

## Keluaran mentah `verify-identity`

### uul-grin
```
# Identity check — uul-grin

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| uul-grin-pair.png | 276×320 | 240×292 | 0.822 | 0.514 | #564E60 | 0.0 |
| uul-grin-pair.png | 276×320 | 245×293 | 0.836 | 0.506 | #554D5E | 0.9 |

- Silhouette aspect spread: **1.7%** (stable)
- Subject placement drift across frames: **5 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **0.9** (stable)
- Changed pixels: 24380 (y band -0.03–1.03 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### uul-closed
```
# Identity check — uul-closed

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| uul-closed-pair.png | 276×320 | 240×292 | 0.822 | 0.514 | #564E60 | 0.0 |
| uul-closed-pair.png | 276×320 | 241×292 | 0.825 | 0.521 | #584F61 | 0.8 |

- Silhouette aspect spread: **0.4%** (stable)
- Subject placement drift across frames: **1 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **0.8** (stable)
- Changed pixels: 2154 (y band -0.03–1.03 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### uul-point
```
# Identity check — uul-point

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| uul-point-pair.png | 276×320 | 240×292 | 0.822 | 0.514 | #564E60 | 0.0 |
| uul-point-pair.png | 276×320 | 240×291 | 0.825 | 0.502 | #534D5F | 1.1 |

- Silhouette aspect spread: **0.4%** (stable)
- Subject placement drift across frames: **0 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **1.1** (stable)
- Changed pixels: 9115 (y band -0.03–1.04 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### uul-worry
```
# Identity check — uul-worry

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| uul-worry-pair.png | 276×320 | 240×292 | 0.822 | 0.514 | #564E60 | 0.0 |
| uul-worry-pair.png | 276×320 | 222×293 | 0.758 | 0.482 | #66505D | 5.7 |

- Silhouette aspect spread: **7.8%** (DRIFT — re-roll)
- Subject placement drift across frames: **13 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **5.7** (stable)
- Changed pixels: 18044 (y band -0.03–1.03 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### uul-relief
```
# Identity check — uul-relief

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| uul-relief-pair.png | 276×320 | 240×292 | 0.822 | 0.514 | #564E60 | 0.0 |
| uul-relief-pair.png | 276×320 | 240×291 | 0.825 | 0.511 | #555063 | 1.3 |

- Silhouette aspect spread: **0.4%** (stable)
- Subject placement drift across frames: **0 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **1.3** (stable)
- Changed pixels: 7301 (y band -0.04–1.03 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### zaff-greet
```
# Identity check — zaff-greet

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| zaff-greet-pair.png | 704×384 | 225×314 | 0.717 | 0.186 | #D7A168 | 0.0 |
| zaff-greet-pair.png | 704×384 | 250×311 | 0.804 | 0.188 | #D49C63 | 2.8 |

- Silhouette aspect spread: **12.1%** (DRIFT — re-roll)
- Subject placement drift across frames: **20 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **2.8** (stable)
- Changed pixels: 45579 (y band -0.04–1.01 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### zaff-think
```
# Identity check — zaff-think

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| zaff-think-pair.png | 704×384 | 225×314 | 0.717 | 0.186 | #D7A168 | 0.0 |
| zaff-think-pair.png | 704×384 | 189×323 | 0.585 | 0.180 | #D8A862 | 3.3 |

- Silhouette aspect spread: **18.4%** (DRIFT — re-roll)
- Subject placement drift across frames: **30 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **3.3** (stable)
- Changed pixels: 34046 (y band -0.05–1.01 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```
### zaff-cheer
```
# Identity check — zaff-cheer

Frames compared: 2

| frame | size | subject bbox | aspect | fill | body colour | ΔE vs first |
|---|---|---|---|---|---|---|
| zaff-cheer-pair.png | 704×384 | 225×314 | 0.717 | 0.186 | #D7A168 | 0.0 |
| zaff-cheer-pair.png | 704×384 | 269×308 | 0.873 | 0.188 | #D79D61 | 2.9 |

- Silhouette aspect spread: **21.8%** (DRIFT — re-roll)
- Subject placement drift across frames: **29 px** (stable) — compare shape below, not raw pixels, or the shift shows up as a fake change
- Palette drift, worst ΔE: **2.9** (stable)
- Changed pixels: 40047 (y band -0.04–1.01 of the subject, face band is 0–0.42) — LEAKS OUTSIDE THE FACE
```

Catatan: baris “face band / LEAKS OUTSIDE THE FACE” pada keluaran mentah dirancang untuk pasangan kedipan, bukan untuk membandingkan dua pose; abaikan untuk tabel di atas.
