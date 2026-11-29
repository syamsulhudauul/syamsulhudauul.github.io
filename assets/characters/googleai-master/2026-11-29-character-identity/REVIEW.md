> **Dipensiunkan.** Owner memilih robot A. Lihat [SUPERSEDED.md](SUPERSEDED.md) dan paket `2026-11-29-character-identity-a`. Catatan di bawah adalah riwayat tinjauan B.

# Catatan tinjauan repo

Paket ini disalin apa adanya dari keluaran GOOGLEAI_MASTER (`dist-package`, 29 November 2026). Semua berkas cocok dengan `manifest.json`. Pindai teks tidak menemukan credential. `source/gen-assets` hanya menyebut nama variabel lingkungan `GEMINI_API_KEY`, tanpa nilai.

## Keputusan yang menunggu owner

`GUIDE.md` menulis bahwa referensi robot **B** (telinga kucing, satu antena, senyum di visor) yang dipakai dan **A** (antena samping, kerah lebar, plat dada) tidak dipakai. Itu usulan pembuat paket, bukan keputusan owner. Kedua referensi disimpan di [`reference/`](reference/) agar bisa dibandingkan:

| Kandidat | Berkas |
| --- | --- |
| A | [robot-ref-A-side-antennae.png](reference/robot-ref-A-side-antennae.png) |
| B | [robot-ref-B-cat-ears.png](reference/robot-ref-B-cat-ears.png) |

Sheet, ekspresi, dan kedip Chat-Bot di folder `chatbot/` dibuat dari B. Jika owner memilih A, folder itu perlu dibuat ulang.

## Dipakai di situs

Hanya ekspor kecil di `static/art/`: `chatbot-blink-*.webp` dan `alure-blink-*.webp` (frame terbuka identik dengan `chatbot/chatbot-blink-1-open.png` dan `alure/alure-blink-1-open.png`). Bagian "Chat-Bot" dan "Alur kerja" di `static/bisnis/index.html` memakainya sebagai kandidat preview. Sheet Uul tersedia di `uul/` dan belum menggantikan ilustrasi Uul di halaman.

## Bukti tinjauan (30 November 2026)

Folder [`review/`](review/) berisi bahan lampiran:

- `robot-A-vs-B.jpg`: referensi A, referensi B, dan sheet Chat-Bot berdampingan.
- `uul-sheet-vs-site.jpg`: sheet Uul dibanding `uul-hero.webp` dan `uul-wave-still.webp`. Hoodie navy, badan telur, poni cokelat, dan sepatu biru selaras. Ilustrasi Uul di halaman tidak diubah.
- `shot-desktop-*.jpg` dan `shot-mobile-*.jpg`: Chat-Bot dan Alure di halaman UMKM dengan reduced motion aktif (1000 px dan 375 px).

Reduced motion diuji dengan Playwright (Chromium, `reducedMotion: reduce`): hanya `*-still.webp` yang diminta dan ditampilkan. Tanpa reduced motion, halaman berganti ke `*-once.webp`. Tidak ada overflow horizontal di 375 px.
