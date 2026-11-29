# Provenance

## Bagaimana aset ini dibuat

Semua gambar dihasilkan dengan **Gemini API** (`generativelanguage.googleapis.com`,
Interactions API) memakai SDK `google-genai` 3.6.1 dari lingkungan lokal pemilik.
Tidak ada stok foto, tidak ada gambar pihak ketiga yang dijadikan dasar, tidak
ada aset yang diunduh. Prompt lengkap ada di [`prompts.json`](prompts.json).

| Kelompok | Model | Jumlah generasi |
| --- | --- | --- |
| Sheet karakter (Uul, Wann, Zaff) | `gemini-3-pro-image` | 3 (+1 re-roll Wann karena senyum hilang) |
| Lembar ekspresi (3 karakter) | `gemini-3.1-flash-image` | 3 |
| Uji kedipan (tidak dipakai) | `gemini-3.1-flash-image` | 2 |
| Mark Uul | `gemini-3.1-flash-image` | 1 |
| Sprite sheet animasi (krem + magenta) | `gemini-3.1-flash-image` | 6 |
| **Revisi Ref A**: sheet, ekspresi, hero warung, sprite hover (+2 re-roll) | `gemini-3-pro-image` 2, `gemini-3.1-flash-image` 4 | 6 |
| **Trio final**: hero 3 karakter (+1 re-roll), portrait Zaff magenta, idle sheet Zaff | `gemini-3-pro-image` 2, `gemini-3.1-flash-image` 2 | 4 |
| **Loop**: Zaff berpikir (1 generasi) | `gemini-3.1-flash-image` | 1 |
| **Animasi baru**: Zaff ceria, Zaff mata terpejam, Uul mata terpejam | `gemini-3.1-flash-image` | 3 |
| **Total** | | **30** |

Biaya: API mengembalikan jumlah token, bukan angka uang. Jumlah generasi di atas
persis; angka rupiah hanya ada di halaman usage AI Studio milik pemilik dan
**tidak** dikira-kira di sini.

## Apa yang dikerjakan CPU, bukan model

- **Matte / alpha.** Latar studio adalah gradien, jadi pemotongan memakai model
  latar per-piksel; untuk objek putih (robot) dipakai pass magenta lalu kunci
  berbasis "magenta-ness" agar badan putih tidak ikut terpotong.
- **Kedipan.** Dua frame kedip hasil generasi **gagal** uji stabilitas: siluet
  dan palet stabil, tetapi model menggambar ulang badan sehingga potongan
  buka→tutup melompat. Karena itu loop final dibangun dari **satu** frame:
  mata dideteksi, ditutup, lalu dipasangkan. Badan identik menurut konstruksi.
- **Slicing & registrasi frame.** Sprite sheet dipotong dengan kotak pembatas
  bersama per set, supaya offset hover dan busur lambaian tidak hilang.
- **Verifikasi.** `source/verify-identity` menghitung sebaran aspek siluet,
  geser posisi, drift palet, dan letak piksel yang berubah.
- **Koreksi warna robot A.** Latar magenta meninggalkan cast pink dan membuat
  batang mata abu-abu. Dua langkah CPU: despill magenta (kurangi kelebihan
  merah/biru) + rebalancing midtone, lalu batang mata diwarnai ulang ke mint
  spesifikasi dengan mempertahankan shading. Satu re-roll dibuang karena model
  beralih ke gaya vektor datar saat prompt meminta mint jenuh.
- **Timing & key pose.** Loop Uul dan Zaff disusun ulang mengikuti arahan ELEVEN
  BOT MASTER: beat, durasi, dan urutan tertulis di `loops/TIMING.md`; tidak ada
  generasi baru untuk revisi ini, hanya pengurutan ulang pose yang sudah ada.
- **Percobaan rig komponen.** Dicoba dua jalur (segmentasi morfologis dan swap
  bermasker) dan keduanya gagal pada render clay ini; bukti dan alasannya di
  `loops/RIG.md`. Tidak ada generasi baru untuk percobaan ini.
- **Transisi pose.** Tiap pose satu generasi; dissolve antar pose menghasilkan
  double-exposure yang terlihat, jadi loop memakai potongan bersih. Sudah diuji
  dan dilaporkan, bukan disembunyikan.
- **Loop.** Hanya pose Zaff berpikir yang butuh generasi baru; loop Wann dan Uul
  memakai frame yang sudah lolos verifikasi. Gerak napas Zaff dibuat dari satu
  frame (pulsa skala 1,8%) supaya tidak ada flicker atau lompatan skala.
- **Fallback animasi.** Loop kedip Wann dan Zaff memakai latar krem, bukan
  alpha: matte area mata pada dua karakter itu tidak lolos pemeriksaan visual
  (sisa kotak pengisi), jadi saya berhenti mengulang dan memilih latar yang
  cocok dengan halaman. Idle Zaff dibangun dari satu frame dengan pulsa skala 2%
  setelah sprite sheet hasil model berbeda skala antar panel.
- **Mark.** Raster hasil model, dipotong persegi dan diekspor ke 32/64/128/256/512
  dengan alpha. Bukan hasil vektor.

## Lisensi dan kepemilikan

Aset dibuat untuk brand pemilik atas brief pemilik. Tidak ada komponen pihak
ketiga yang perlu diatribusikan. Skrip di `source/` adalah karya sendiri dan
boleh dipakai ulang di repo ini.

## Batasan yang jujur

- Mark raster; perbesaran di atas 512 px akan melunak. Vektor perlu trace manual.
- Zaff dan Wann membawa cast pink tipis pada matte (efek bounce magenta). Tidak terlihat
  di latar krem, terlihat di latar gelap.
- Sheet robot lama (Ref A) disimpan hanya sebagai bukti keputusan; detailnya
  tidak boleh dipakai.
- Wajah pada beberapa frame kedip memakai arc yang digambar skrip, bukan model.
  Terlihat wajar pada ukuran halaman, tetapi bukan lukisan tangan.
- Tidak ada klaim, angka, sertifikat, nama klien, atau logo di dalam gambar.
  Konteks profesional hanya memengaruhi nada pose, bukan isi gambar.
