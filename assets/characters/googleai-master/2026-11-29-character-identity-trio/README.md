# Identitas karakter — Uul, Wann, Zaff

Paket siap salin ke repository. Semua isi dibuat 29 November 2026 dengan Gemini
API dari brief yang sama, memakai gaya clay hangat yang sudah dipakai ilustrasi
warung. Tidak ada teks di dalam gambar, tidak ada klaim, tidak ada logo klien.

| Folder | Isi |
| --- | --- |
| [`uul/`](uul/) | Sheet 4 tampak, lembar ekspresi, loop kedip, frame buka/tutup, laporan verifikasi, gambar diff |
| [`wann/`](wann/) | Sama untuk robot layanan chat **Ref A** (antena samping, kerah, plat dada, mata batang, tanpa mulut) + hero warung + frame hover |
| [`zaff/`](zaff/) | Sama, untuk maskot alur kerja |
| [`reference/`](reference/) | Dua referensi robot; **A kanonik**, B disimpan sebagai pensiun |
| [`frames/`](frames/) | Loop animasi yang sudah dipakai situs: lambaian Uul, hover robot, suasana warung |
| [`mark/`](mark/) | Mark Uul ukuran 32–512 px dengan alpha, pengganti teks `⚡ Syamsul Huda (Uul)` |
| [`source/`](source/) | Skrip yang membangun ulang paket ini |
| [`GUIDE.md`](GUIDE.md) | Panduan karakter: siluet, palet, wajah, proporsi, ekspresi, larangan |
| [`loops/`](loops/) | Tiga loop transparan (Wann melayang, Uul melambai, Zaff berpikir), varian krem, still fallback, dan `registry.json` untuk integrasi klik |
| [`loops-demo.html`](loops-demo.html) | Pratinjau hero + loop + still, dengan tombol jeda |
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

## Loop (integrasi klik)

`loops/registry.json` mendaftarkan tiap karakter dengan `id` stabil, file loop,
varian krem, still, jumlah frame, ukuran, dan perilaku klik:

| id | Perilaku | Loop | Frame | Ukuran |
| --- | --- | --- | --- | --- |
| `wann` | melayang + kedip | `wann-float-loop.webp` | 4 · 220 ms | transparan · 59 KB |
| `uul` | senyum → terpejam → bergigi → 3 ayunan → idle | `uul-greet-loop.webp` | 12 · 170 ms | transparan · 136 KB |
| `zaff` | idle → ceria → titik → dagu → terpejam → idle | `zaff-cycle-loop.webp` | 5 · 200 ms | transparan · 130 KB |

Beat dan key pose: `loops/TIMING.md`, `loops/timing.json`, `loops/poses/`. Percobaan rig komponen beserta gambar penolakannya ada di `loops/RIG.md` + `loops/rig-attempt/`.
Semua loop punya still fallback (`*-still.png`) untuk `prefers-reduced-motion`
atau kegagalan animasi — jangan menampilkan elemen kosong. Kedip Wann
(`wann-blink-friendly.webp`) berlatar krem dan dipakai terpisah, bukan ditumpuk
di atas loop transparan.

## Ringkasan verifikasi

Nama resmi: **Uul**, **Wann** (robot Ref A), **Zaff** (anjing laut, sebelumnya Alure). Kedipan
dibangun dari **satu** frame, bukan dua generasi, supaya badan identik
piksel dan potongan tidak melompat.

| Karakter | Sebaran aspek siluet | Geser posisi | Drift palet ΔE | Piksel berubah |
| --- | --- | --- | --- | --- |
| Uul | 0,0% | 0 px | 0,8 | 873 (hanya mata) |
| Wann | 0,0% | 0 px | 0,4 | 1.278 (hanya mata) |
| Zaff | 0,0% | 0 px | 0,5 | 1.062 (hanya mata) |

Angka dihasilkan `source/verify-identity`, bukan diklaim. Gambar `diff-*.png`
menunjukkan area yang berubah dengan warna merah: hanya mata.

## Batasan yang perlu diketahui

- Mark bersifat raster, bukan vektor; tajam dari 256 px ke bawah.
- Zaff dan Wann membawa sedikit cast pink pada matte dari proses magenta
  backdrop. Pada robot sudah dikoreksi (despill + rebalancing midtone); sisa
  tipis di bayangan tidak terlihat di latar krem, sedikit terlihat di latar gelap.
- Frame hover robot A berbeda skala 1,3% antar panel (batas model). Loop tetap
  terbaca halus; kalau ingin sempurna, frame perlu diskalakan manual.
- Ref B dan frame robot B dipensiunkan: jangan dipakai bersama paket ini.
- Sheet robot lama (`reference/`) tidak dipakai; jangan mencampur detailnya.
- Animasi loop bergantung pada dukungan WebP animasi. Versi `*-loop-cream.webp`
  disediakan untuk peramban yang menolak alpha.
