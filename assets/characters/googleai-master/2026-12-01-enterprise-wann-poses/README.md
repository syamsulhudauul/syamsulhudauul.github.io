# Wann poses — Enterprise site

Kanvas seragam **480×416**, transparan. Sumbu badan `x = 240`, dasar ring hover
`y = 398`, sehingga tidak perlu offset CSS. Semua pose diskalakan dari tinggi
siluet `wann-hover-1` (386 px), jadi kepala tetap seukuran di setiap frame.

| Berkas | Status | Pose |
| --- | --- | --- |
| `sprites/wann-idle.webp` / `.png` | siap | depan, tangan turun, mata terbuka |
| `sprites/wann-blink.webp` / `.png` | siap | sama seperti idle, mata jadi garis tipis |
| `sprites/wann-greet-1.webp` / `.png` | siap | sarung tangan kanan terangkat sedang |
| `sprites/wann-greet-2.webp` / `.png` | siap | sarung tangan kanan terangkat tinggi |
| `sprites/wann-point.webp` / `.png` | siap | lengan kiri (kanan penonton) ke samping, telapak terbuka |
| `sprites/wann-hold.webp` / `.png` | siap | dua sarung tangan menadah di depan dada, kosong |
| `sprites/wann-inspect.webp` / `.png` | **turunan CPU** | condong 8°, satu sarung tangan dekat visor, bar mata 70% (digambar ulang 1 Des, kotak hitam hilang) |
| `sprites/wann-mark.webp` / `.png` | siap | crop kepala 192×192 untuk medallion/favicon |
| — | **belum ada** | `wann-block` (P0 #7), `wann-approve`, `wann-rest`, `wann-present` (P1), semua P2 |

## Pemasangan

Salin `sprites/` ke `static/art/seq/`. Nama berkas sudah mengikuti pola `wann-*.webp`.
Karena kanvas dan anchor sama untuk semua pose, satu `left/bottom` di CSS berlaku
untuk semuanya.

## Catatan kualitas

- WebP memakai `cwebp -q 68–80 -alpha_q 70 -m 6 -sharp_yuv -af`; semuanya ≤ 16 KB,
  PSNR 42–45 dB (rincian di `VERIFY.md`).
- `wann-inspect` bukan render: ia dibuat dari `idle` dengan rotasi 8° dan
  pemendekan bar mata. Terlihat benar pada 1×, tetapi bukan pose yang digambar
  model — ganti kalau anggaran generasi tersedia.
- `wann-block` dan tiga pose P1 **belum ada** karena kredit API habis di tengah
  pekerjaan (lihat `PROVENANCE.md`).
