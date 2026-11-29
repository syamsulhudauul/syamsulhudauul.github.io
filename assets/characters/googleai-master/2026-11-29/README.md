# GOOGLEAI_MASTER · 29 November 2026

- [Panduan dan provenance dari pembuat](visuals/ASSETS.md) mencatat model Gemini, tanggal, referensi, palet, dan pemrosesan. Panduan asli juga membahas ilustrasi arsitektur dan CV di luar arsip karakter ini.
- [Preview paket dari pembuat](visuals/preview.html) menggunakan mark dan frame lokal. Preview ini disimpan untuk tinjauan aset dari checkout.
- [Master](visuals/masters/) berisi sumber PNG dan ekspor WebP untuk Uul, Chat-Bot, Workflow-Gear, dan adegan warung. [Identitas](visuals/identity/) berisi mark asli, matte, ukuran turunan, dan preview animasi mark.
- [Frame](visuals/frames/) berisi sheet sumber, termasuk versi matte magenta, frame terdaftar per pose, dan loop asli dalam varian transparan dan krem.
- [Sumber pemrosesan](source/) mencakup salinan `make-frames` dan `gen-assets`. Resep disimpan sebagai referensi reproduksi. Generator mengandalkan CLI Gemini dari lingkungan asal, dan pemroses frame memakai Pillow.

## Turunan yang dipakai di UMKM

| Aset | Asal dan penggunaan |
| --- | --- |
| `static/art/uul-mark.png` | Salinan `visuals/identity/mark-uul-64-alpha.png` untuk header dan favicon |
| `static/art/umkm-hero.webp` dan `static/art/chatbot-hero.webp` | Ekspor dari `visuals/masters/` untuk hero warung dan pendamping storyboard |
| `static/art/uul-wave-once.webp` | Empat frame dari `visuals/frames/uul-wave-loop-cream.webp`, dengan loop disetel ke satu putaran lewat `webpmux -set loop 1` |
| `static/art/uul-wave-still.webp` | Frame pertama dari loop krem, diekstrak dengan `webpmux -get frame 1` untuk fallback diam |

Loop robot dan warung disimpan sebagai kandidat. Halaman menggunakan gerak CSS pada ilustrasi statis karena tepi robot masih memiliki sisa magenta dan garis potong warung bergeser antarframe.
