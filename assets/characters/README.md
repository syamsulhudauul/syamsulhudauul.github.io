# Arsip identitas karakter

Folder ini menyimpan master, panduan, dan sumber yang dapat ditinjau dari checkout. Generator situs menyalin `static/` ke hasil build. Simpan master dan prototipe di sini, lalu salin hanya aset yang dipakai halaman ke `static/`.

| Paket | Isi |
| --- | --- |
| [GOOGLEAI_MASTER · 29 November 2026](googleai-master/2026-11-29/README.md) | Uul, Chat-Bot, Workflow-Gear, warung, mark, frame, dan catatan asal-usul |
| [WebGL lama](legacy-webgl/index.html) | Adegan asli, kontrol, CSS, dialog ID/EN, dan gambar fallback dari versi UMKM sebelum panel arsip dihapus |

## Paket berikutnya

Buat folder bertanggal baru di `googleai-master/` saat paket Uul, Chat-Bot, dan Alure tiba. Simpan panduan karakter, mark dan referensi warna, master serta frame sumber, ekspor yang disetujui, preview yang relevan, dan catatan provenance yang diberikan pembuatnya. Catat nama model, referensi, atau proses pengolahan sejauh tersedia dari sumber. Paket ini belum memiliki panduan resmi Alure. Panduan lama menamai karakter roda gigi **Workflow-Gear**.

## Adegan WebGL lama

Buka `legacy-webgl/index.html` dari checkout untuk melihat arsip lokal. Three.js r128 dimuat dari CDN saat panel lokal dibuka dengan gerak diizinkan. Gambar diam dan dialog tombol tetap tersedia tanpa WebGL. Adegan mempertahankan geometri prosedural, perilaku, dan media dari commit `9211def`; markup lokal disederhanakan agar berdiri sendiri. `uul-wave.webp` adalah pose dari adegan lama, berbeda dari animasi clay Gemini. Salinan `gear.webp` di `static/bisnis/` masih dipakai sebagai gambar pendamping demo alur kerja.
