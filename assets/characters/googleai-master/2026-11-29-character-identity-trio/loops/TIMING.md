# Timing referensi

Angka diambil dari file WebP yang dikirim, bukan dari rencana. Satu frame = satu
frame WebP. `timing.json` memuat versi mesin-baca dari tabel ini.

## Zaff — `zaff-v2-loop.webp` (495×800, 1.800 ms, 5 frame)

| Beat | Mulai | Selesai | Frame | Pose |
| --- | --- | --- | --- | --- |
| idle | 0 | 200 | 1 | `poses/zaff-idle.png` |
| ceria, sirip naik | 200 | 600 | 2 | `poses/zaff-cheer.png` |
| berpikir + tiga titik | 600 | 1.000 | 3 | `poses/zaff-think.png` |
| tangan ke dagu, mata menutup | 1.000 | 1.600 | 4 | `poses/zaff-think-closed.png` |
| kembali idle | 1.600 | 1.800 | 5 | `poses/zaff-idle.png` |

Titik putih menyala 600–1.600 ms lalu hilang; lapisan terpisah tersedia di
`layers/zaff-thinking-dots.png` bila ingin dianimasikan CSS (fade 120 ms).

## Uul — `uul-greet-loop.webp` (280×324, 2.720 ms, 12 frame)

Dibangun dari **satu tubuh** (empat frame lambaian hasil satu sprite sheet) plus
retouch mata pada frame yang sama. Tidak ada tubuh kedua, jadi tidak ada ghosting
dan tidak ada pergeseran warna hoodie antar generasi.

| Beat | Mulai | Selesai | Frame | Pose |
| --- | --- | --- | --- | --- |
| senyum diam | 0 | 340 | 1 | `poses/uul-idle.png` |
| mata tertutup | 340 | 850 | 2 (tahan 510 ms) | `poses/uul-eyes-closed.png` |
| senyum bergigi | 850 | 1.020 | 3 | `poses/uul-wave-mid.png` |
| ayunan 1 | 1.020 | 1.530 | 4–6 | `poses/uul-wave-up.png` |
| ayunan 2 | 1.530 | 2.040 | 7–9 | |
| ayunan 3 | 2.040 | 2.380 | 10–11 | |
| kembali idle | 2.380 | 2.720 | 12 | |

## Cara memakai untuk overlap

1. **Jangan** menambahkan dissolve raster di antara pose: sudah diuji, hasilnya
   double-exposure. Kalau butuh leburan, lakukan di CSS maksimal 80 ms pada
   batas beat, atau pre-composite dua key pose sendiri.
2. Semua frame satu karakter memakai satu kanvas. Jangan mengubah ukuran per
   frame — itu yang membuat siluet terlihat melompat.
3. Key pose ada di `poses/`. Kalau butuh transisi yang lebih halus, animasikan
   pose-pose itu di After Effects/GSAP dengan easing, bukan menambah frame
   hasil generasi baru: tekstur dan cahaya tiap generasi sedikit berbeda.
4. Untuk sinkron suara: geser seluruh beat, jangan mengubah urutan frame.

## Batasan nyata

- Tiap pose adalah generasi terpisah; proporsi tubuh antar pose berbeda tipis
  (kepala dinormalkan, badan tidak). Terlihat paling jelas pada transisi
  ceria → berpikir.
- Tidak ada in-between. Gerak tangan Zaff dari atas ke dagu adalah potongan,
  bukan gerakan kontinu. Untuk gerak kontinu dibutuhkan rig atau frame manual.
- Cahaya dan tekstur konsisten karena semua pose memakai latar studio yang sama,
  tetapi tidak identik piksel.
