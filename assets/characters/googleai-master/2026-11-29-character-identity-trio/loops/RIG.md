# Percobaan rig komponen (dan kenapa tidak dipakai)

Arahan: pisahkan satu gambar acuan menjadi body tanpa lengan, lengan dengan pivot
bahu, mata, dan mulut — lalu animasikan lengan, bukan crossfade dua tubuh.

Saya mencoba dua jalur, keduanya pada pose Zaff `poses/zaff-cheer.png`.

## 1. Segmentasi morfologis

Lengan yang terangkat diharapkan terpisah dari badan setelah erosi siluet
memutus "jembatan" bahu.

Hasil: **gagal**. Erosi 16 px tidak memisahkan apa pun; 26 px memecah jadi dua
komponen tetapi potongan 335 px itu bukan lengan (bagian telinga/kepala), dan
pada 32–44 px kembali menjadi satu komponen. Lengan menempel ke kepala dan badan
sepanjang hampir seluruh panjangnya, jadi tidak ada jembatan sempit yang bisa
dipotong otomatis.

## 2. Swap bermasker

Alternatif: pertahankan body pose A, lalu ganti hanya area lengan memakai pose B
(mask dihitung dari selisih piksel).

Hasil: **ditolak**. Lihat `rig-attempt/zaff-masked-swap-rejected.png`. Mask
selisih ikut menangkap sisi badan dan lengan kedua, sehingga muncul garis gelap
di bahu dan sisa lengan hantu. Memperkecil mask akan memotong lengan; memperbesar
akan memasukkan badan. Tidak ada titik tengah yang bersih.

## Kenapa ini bukan kegagalan malas

Render clay punya shading lembut dan tidak ada outline tajam. Memisahkan
komponen butuh **mask tangan** di editor gambar (atau rig di After Effects /
Blender), bukan threshold otomatis. Tanpa itu, komposit selalu memperlihatkan
sambungan.

## Yang bisa dipakai untuk membuat rig itu

`loops/poses/` berisi pose-pose kunci transparan pada kanvas yang sama:
`zaff-idle`, `zaff-cheer`, `zaff-think`, `zaff-think-closed`,
`uul-idle`, `uul-eyes-closed`, `uul-wave-mid`, `uul-wave-up`.

Spesifikasi rig yang saya sarankan:

- pivot bahu Zaff: ujung lengan terdekat badan, sekitar `(0.79, 0.46)` dari kiri-atas
  pada `zaff-cheer.png`; verifikasi di editor.
- layer: `body` (tanpa lengan), `arm-right`, `arm-left`, `eyes-open`,
  `eyes-closed`, `mouth-smile`, `mouth-toothy`.
- semua layer satu kanvas, satu skala; jangan menggambar ulang.

## Yang dikirim sebagai gantinya

- **Uul**: loop dibangun dari **satu tubuh** saja (frame lambaian asli), perubahan
  hanya pada mata (kedip ditutup) — tidak ada tubuh kedua, jadi tidak ada
  ghosting dan warna hoodie tidak bergeser karena generasi berbeda. ΔE warna
  hoodie antar frame ≤ 5,2 (berasal dari variasi panel sprite sheet, bukan dari
  pencampuran generasi).
- **Zaff**: tetap pose-to-pose. Ukuran kepala dinormalkan; tinggi badan masih
  berbeda ±8% antar pose. Itu batas yang saya tidak bisa tutup tanpa rig manual.
