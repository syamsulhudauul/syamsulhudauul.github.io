# UMKM counter poses — Uul & Zaff

Paket siap pakai untuk section UMKM (Uul dan Zaff di belakang counter isometrik).

| Berkas | Isi |
| --- | --- |
| `uul/uul-{idle,grin,closed,point,worry,relief}.webp` + `.png` | Pose Uul, kanvas `276x320`, baseline `y=313`, transparan |
| `uul/uul-*-waist.webp` + `.png` | Versi potong pinggang, kanvas `276x216` |
| `zaff/zaff-{idle,greet,think,cheer}.webp` + `.png` | Pose Zaff, kanvas `704x384` |
| `zaff/zaff-*-waist.webp` + `.png` | Versi potong pinggang, kanvas `704x300` |
| `contact-sheet.png`, `contact-sheet-waist.png` | Semua state dalam satu gambar |
| `VERIFY.md` | Pengukuran lebar kepala, baseline, warna + keluaran mentah |
| `PROVENANCE.md` | Sumber edit, model, angka generasi, batasan |
| `source/` | Skrip registrasi/matte/verifikasi + render magenta mentah |

## Pemasangan

Salin `uul/` dan `zaff/` ke `static/art/seq/` (nama berkas sudah mengikuti pola
`uul-*.webp`, `zaff-*.webp`). Kanvas dan baseline sudah dicocokkan dengan sprite yang ada,
jadi tidak perlu penyesuaian posisi di CSS.

Untuk counter, pakai versi `-waist`: bagian bawah frame adalah garis pinggang, sehingga
counter bisa menutupnya tanpa menggeser karakter.

## Catatan singkat

- `point` adalah pose utama; `worry` dan `relief` untuk alur cerita singkat.
- `cheer` Zaff mengangkat badan (baseline naik 13 px). Aman untuk counter, perlu offset
  kalau dipakai full-body.
- `lean` Zaff dipindah ke `_unused/` atas permintaan MOTION_MASTER (mereka memakai `think`). Tidak perlu dipakai.
- `uul-point` revisi 1 Desember: pose dibuat ulang dari idle, matte tanpa `--neutral`, dan warna kulit dikoreksi (ΔE kulit 3,0).
