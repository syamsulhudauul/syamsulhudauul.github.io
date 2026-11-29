# Identitas karakter — Uul, Chat-Bot, Alure

Paket siap salin ke repository. Semua isi dibuat 29 November 2026 dengan Gemini
API dari brief yang sama, memakai gaya clay hangat yang sudah dipakai ilustrasi
warung. Tidak ada teks di dalam gambar, tidak ada klaim, tidak ada logo klien.

| Folder | Isi |
| --- | --- |
| [`uul/`](uul/) | Sheet 4 tampak, lembar ekspresi, loop kedip, frame buka/tutup, laporan verifikasi, gambar diff |
| [`chatbot-a/`](chatbot-a/) | Sama untuk robot layanan chat **Ref A** (antena samping, kerah, plat dada, mata batang, tanpa mulut) + hero warung + frame hover |
| [`alure/`](alure/) | Sama, untuk maskot alur kerja |
| [`reference/`](reference/) | Dua referensi robot; **A kanonik**, B disimpan sebagai pensiun |
| [`frames/`](frames/) | Loop animasi yang sudah dipakai situs: lambaian Uul, hover robot, suasana warung |
| [`mark/`](mark/) | Mark Uul ukuran 32–512 px dengan alpha, pengganti teks `⚡ Syamsul Huda (Uul)` |
| [`source/`](source/) | Skrip yang membangun ulang paket ini |
| [`GUIDE.md`](GUIDE.md) | Panduan karakter: siluet, palet, wajah, proporsi, ekspresi, larangan |
| [`PROVENANCE.md`](PROVENANCE.md) | Model, prompt, jumlah generasi, apa yang disentuh tangan |
| [`manifest.json`](manifest.json) | Daftar berkas dengan ukuran, dimensi, dan sha256 |
| [`preview-a.html`](preview-a.html) | Pratinjau lokal sheet, ekspresi, dan loop |

## Cara memasukkan ke repo

1. Salin folder ini ke `assets/characters/googleai-master/2026-11-29-character-identity/`
   (menggantikan paket kandidat yang lebih lama untuk tiga karakter ini).
2. Salin hanya aset yang dipakai halaman ke `static/art/`, lalu sesuaikan
   `index.html`. Ekspor yang disarankan sudah WebP; jangan menaruh PNG 560 KB
   langsung di halaman.
3. Mark: `mark/mark-uul-64-alpha.png` (atau `128-alpha` untuk retina) di nav,
   dengan teks nama tetap sebagai HTML, bukan teks di dalam gambar.
4. Jalankan build seperti biasa. Paket ini tidak mengubah generator, tidak
   menyentuh `dist/`, dan tidak di-deploy oleh pembuatnya.

## Ringkasan verifikasi

Robot memakai **Ref A** sesuai keputusan owner (revisi 29 November). Kedipan
dibangun dari **satu** frame, bukan dua generasi, supaya badan identik
piksel dan potongan tidak melompat.

| Karakter | Sebaran aspek siluet | Geser posisi | Drift palet ΔE | Piksel berubah |
| --- | --- | --- | --- | --- |
| Uul | 0,3% | 1 px | 3,0 | 837 (hanya mata) |
| Chat-Bot A | 0,0% | 0 px | 0,4 | 1.304 (hanya mata) |
| Alure | 0,0% | 0 px | 0,0 | 1.117 (hanya mata) |

Angka dihasilkan `source/verify-identity`, bukan diklaim. Gambar `diff-*.png`
menunjukkan area yang berubah dengan warna merah: hanya mata.

## Batasan yang perlu diketahui

- Mark bersifat raster, bukan vektor; tajam dari 256 px ke bawah.
- Alure dan robot A membawa sedikit cast pink pada matte dari proses magenta
  backdrop. Pada robot sudah dikoreksi (despill + rebalancing midtone); sisa
  tipis di bayangan tidak terlihat di latar krem, sedikit terlihat di latar gelap.
- Frame hover robot A berbeda skala 1,3% antar panel (batas model). Loop tetap
  terbaca halus; kalau ingin sempurna, frame perlu diskalakan manual.
- Ref B dan frame robot B dipensiunkan: jangan dipakai bersama paket ini.
- Sheet robot lama (`reference/`) tidak dipakai; jangan mencampur detailnya.
- Animasi loop bergantung pada dukungan WebP animasi. Versi `*-loop-cream.webp`
  disediakan untuk peramban yang menolak alpha.
