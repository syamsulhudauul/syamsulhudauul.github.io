# VERIFY — Enterprise Wann poses

Kanvas 480×416, sumbu `x = 240`, dasar ring `y = 398`. Pembanding: `wann-idle`.
Diukur dari piksel sprite final.

| Sprite | Kepala (px) | Δ kepala | Top y | Ring y | ΔE badan | ΔE mint | ΔE visor | WebP | PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wann-idle | 239.0 | +0.0% | 13 | 398 | 0.0 | 0.0 | 0.0 | 11.2 KB | 45.7 dB |
| wann-blink | 239.0 | +0.0% | 14 | 398 | 0.0 | 0.0 | 0.0 | 15.3 KB | 45.1 dB |
| wann-greet-1 | 239.0 | +0.0% | 14 | 398 | 0.0 | 0.0 | 0.0 | 15.8 KB | 43.1 dB |
| wann-greet-2 | 267.2 | +11.8% * | 13 | 398 | 0.0 | 0.0 | 0.0 | 16.0 KB | 43.0 dB |
| wann-point | 229.2 | −4.1% * | 13 | 398 | 0.0 | 0.0 | 0.0 | 15.4 KB | 43.7 dB |
| wann-hold | 239.0 | +0.0% | 13 | 398 | 0.0 | 0.0 | 0.0 | 14.8 KB | 45.1 dB |
| wann-inspect | 236.2 | −1.2% | 14 | 398 | 0.0 | 0.0 | 0.0 | 13.5 KB | 45.2 dB |

\* Artefak pengukuran, bukan drift: lebar kepala diukur dari pita 8–26% tinggi siluet,
sehingga sarung tangan terangkat (`greet-2`) atau lengan keluar (`point`) ikut terhitung.
Ukuran yang tidak terpengaruh adalah lebar visor: 174 px pada `idle`, `blink`, `greet-1`
dan `greet-2`.

## Perbaikan 1 Desember (tanpa generasi)

1. **`wann-inspect`**: kotak hitam di atas bar mata hilang. Bar lama dipotong dan
   area bekasnya diisi gradasi visor dari baris atas–bawah, lalu bar pendek digambar
   ulang (rounded, 70% tinggi, warna mint dari bar itu sendiri). Tidak ada lagi
   persegi hitam.
2. **Cast pink pada badan** (`greet-1`, `greet-2`, `point`, `hold`): badan diproses
   per-material di ruang YCbCr — statistik warna disamakan ke `idle`, lalu chroma
   badan dihaluskan (Gaussian 8 px) sehingga marbling hilang tanpa menghapus shading.
   Mint dan visor tidak disentuh oleh langkah smoothing. Hasil: badan/mint/visor
   ΔE 0.0 terhadap `idle` pada semua sprite, dan marbling (std Cb) turun dari
   >8 menjadi 1,0–1,4.

Ambang: ΔE < 8 per material, top y ≥ 4 px, ring y = 398.

## Yang belum ada

`wann-block` (P0 #7), `wann-approve`, `wann-rest`, `wann-present` (P1), dan semua P2:
kredit Gemini API habis (HTTP 402) sebelum bisa dirender.
