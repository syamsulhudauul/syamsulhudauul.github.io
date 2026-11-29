# Arsip identitas karakter

Folder ini menyimpan master, panduan, dan sumber yang dapat ditinjau dari checkout. Generator situs menyalin `static/` ke hasil build. Simpan master dan prototipe di sini, lalu salin hanya aset yang dipakai halaman ke `static/`.

| Paket | Isi |
| --- | --- |
| [GOOGLEAI_MASTER · 29 November 2026](googleai-master/2026-11-29/README.md) | Uul, Chat-Bot, Workflow-Gear, warung, mark, frame, dan catatan asal-usul |
| [Identitas Uul, Chat-Bot, dan Alure (final)](googleai-master/2026-11-29-character-identity/README.md) | Sheet empat tampak, ekspresi, loop kedip, referensi robot A dan B, frame, mark, panduan, source, manifest, dan provenance. Menggantikan paket kandidat lama. [Catatan tinjauan](googleai-master/2026-11-29-character-identity/REVIEW.md) |
| [WebGL lama](legacy-webgl/index.html) | Adegan asli, kontrol, CSS, dialog ID/EN, dan gambar fallback dari versi UMKM sebelum panel arsip dihapus |

## Adegan WebGL lama

Buka `legacy-webgl/index.html` dari checkout untuk melihat arsip lokal. Three.js r128 dimuat dari CDN saat panel lokal dibuka dengan gerak diizinkan. Gambar diam dan dialog tombol tetap tersedia tanpa WebGL. Adegan mempertahankan geometri prosedural, perilaku, dan media dari commit `9211def`. Markup lokal disederhanakan agar berdiri sendiri. `uul-wave.webp` adalah pose dari adegan lama, berbeda dari animasi clay Gemini.
