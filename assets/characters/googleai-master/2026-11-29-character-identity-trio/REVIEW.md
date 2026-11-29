# Catatan tinjauan repo (trio)

Paket disalin apa adanya dari keluaran GOOGLEAI_MASTER. 60 berkas cocok dengan `manifest.json`. Tidak ada credential (hanya nama env `GEMINI_API_KEY` di `source/gen-assets`). Paket [robot A](../2026-11-29-character-identity-a/SUPERSEDED.md) dan [kandidat B](../2026-11-29-character-identity/SUPERSEDED.md) ditandai digantikan.

## Dipakai di situs UMKM

| Tempat | Aset | Catatan |
| --- | --- | --- |
| Hero warung | `static/art/umkm-hero.webp` dari `hero/hero-warung-trio.png` | Uul, Wann, dan Zaff terlihat utuh. Wann sesuai canon A: antena samping, headphone mint, kerah tebal, plat dada oval, tangan mint. Zaff membawa liontin roda gigi mint. Gambar 1312x816 diperluas ke rasio 11:6 dengan isian tepi gradien latar, tanpa menyentuh isi, lalu diekspor 1408x768. |
| Wann | `wann-blink-*.webp` | Bingkai kedip identik byte dengan paket A, jadi ekspor lama tetap berlaku. Latar krem. |
| Zaff | `zaff-blink-*.webp` | Dibuat ulang dari bingkai baru paket ini (704x384, latar krem). |
| Uul | `uul-wave-*.webp` | Tidak berubah (loop krem identik dengan paket A). |

## Animasi yang tidak dipakai

- `wann/wann-hover-*`: cast pink tipis pada badan dan visor, tekstur berbutir, dan skala antar frame berubah 1,3% dan 1,7% (dicatat di GUIDE). Tidak stabil, jadi tidak dipakai. Fallback: kedip.
- `zaff/zaff-idle-loop.webp`: hanya 2 frame (GUIDE menyebut 3), tekstur lebih kasar dan lebih oranye daripada sheet. Tidak dipakai.
- `frames/warung-loop.webp`: tidak dipakai (garis potong warung bergeser, sama seperti catatan paket 2026-11-29).

Reduced motion menampilkan gambar diam (`*-still.webp`, bingkai mata terbuka).

## Bukti

Folder [`review/`](review/): screenshot hero dan bagian chat/alur kerja di desktop dan mobile, ID dan EN, dengan reduced motion.

## Interaksi dan gerak (29 November 2026, revisi copy dan loop)

**Copy.** Wann adalah nama maskot, bukan nama wajib bot klien. Bagian chat sekarang menyebut "Contoh cerita demo", bot contoh bernama Wann, dan butir fitur baru bahwa nama dan gaya bicara bot mengikuti toko klien.

**Hero.** Tiga area klik (tombol dengan label aksesibel ID/EN) di atas Wann, Uul, Zaff. Ukuran terkecil di 375 px: 60x75 px. Klik atau Enter/Spasi memunculkan balasan teks berbeda dan efek berbeda (Wann: kedip ganda dan cincin mint, Uul: busur lambaian, Zaff: titik berpikir dan kedip). Bukti: `review/hotspots-*.jpg`, `review/click-*.jpg`.

**Gerak di hero adalah overlay, bukan gerak tubuh.** Hero berupa satu raster, jadi yang bergerak hanya lapisan CSS: cincin cahaya di bawah Wann (denyut pelan), tambalan kedip di mata Wann dan Zaff (waktu tidak serempak: 6,7 s dan 8,3 s), titik berpikir di atas kepala Zaff, dan busur isyarat dekat tangan Uul. **Tangan Uul tidak bergerak dan Wann tidak benar-benar melayang di hero.** Gerak anggota tubuh yang meyakinkan butuh lapisan terpisah (lengan Uul, badan Wann) berlatar transparan, yang belum tersedia.

**Potret per karakter.** Wann: kedip loop berlatar krem (4,6 s) dan ayunan naik-turun 5 px untuk seluruh gambar. Uul: lambaian sungguhan dari 4 frame aset (jeda 3,4 s antar lambaian). Zaff: kedip loop (6,1 s), titik berpikir, dan miring 1,2 derajat untuk seluruh gambar. Zaff tidak diberi gerak tangan.

**Hemat dan aman.** Loop berjalan hanya saat bingkai terlihat (IntersectionObserver) dan tab tampil. Di luar layar atau saat tab tersembunyi, animasi CSS dijeda dan WebP animasi diganti gambar diam. Reduced motion: tidak ada animasi CSS, `source` animasi tidak cocok sehingga hanya gambar diam yang diunduh, balasan klik tetap berupa teks.

## Loop kandidat terbaru di paket (`loops/`)

| Loop | Hasil tinjauan | Keputusan |
| --- | --- | --- |
| `wann-float-loop` | Sama dengan `wann/wann-hover-loop` (frame identik): cast pink tipis, tekstur berbutir, tinggi alfa berubah 1,5% antar frame | Tidak dipakai. Jangan dipakai di hero karena akan menggandakan karakter di ilustrasi rata |
| `uul-wave-loop` | Lambaian nyata (frame 3 mengangkat tangan), tinggi stabil 0%. Lebar berubah karena lengan | Dipakai di potret Uul (dibangun ulang dengan jeda 3,4 s) |
| `zaff-think-loop` | Pose baru (sirip di dagu), satu frame sumber dengan pulsa 2%, tinggi berubah 1,7%, tekstur lebih kasar dan lebih oranye daripada sheet | Belum dipakai. Perlu keputusan owner apakah pose ini canon. Tertera di `review/candidate-loops-wann-uul-zaff.jpg` |
| `wann-blink-friendly` | Kedip berlatar alfa 512x512 | Tidak dipakai (kedip krem yang ada sudah stabil) |

## Performa terukur (Chromium headless, tanpa GPU)

| Skenario | Hasil |
| --- | --- |
| Unduhan awal | 116 KB di desktop dan 107 KB di mobile (HTML, CSS, hero, tiga gambar diam) |
| Setelah menggulir semua potret | 181 KB total. Loop (Wann 9,8 KB, Zaff 12,2 KB, Uul 43 KB) diunduh hanya saat terlihat |
| Reduced motion | 116 KB, nol animasi aktif |
| Animasi aktif saat hero terlihat | 7 animasi CSS (transform/opacity). Di luar layar: 0 |
| Frame (CPU ditahan 4x, mobile) | sekitar 120 fps, frame terburuk 9,3 ms. Angka headless tanpa GPU, hanya indikasi |
| Long task saat muat | 417 ms di mobile 4x, 411 ms dengan reduced motion, jadi berasal dari pemuatan, bukan animasi |

## Aset yang dibutuhkan untuk gerak yang lebih meyakinkan

1. Lengan kiri Uul sebagai layer transparan terpisah (lalu lambaian bisa berada di hero).
2. Wann sebagai potongan transparan tunggal (satu frame stabil) agar bisa melayang tanpa menggandakan karakter. Frame hover sekarang tidak stabil.
3. Zaff dengan tangan terpisah, atau keputusan owner atas pose `zaff-think`.
