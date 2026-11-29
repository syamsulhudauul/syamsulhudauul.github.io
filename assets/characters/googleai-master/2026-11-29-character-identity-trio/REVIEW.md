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

## Gerak Zaff dan Uul menurut arahan timing (29 November 2026, sore)

Arahan: [`site-motion/motion-timing-spec.md`](site-motion/motion-timing-spec.md) (Zaff 7,5 dtk, Uul 6,8 dtk, fase Wann 0 s, Uul +0,9 s, Zaff +2,4 s). Wann tidak diubah.

### Yang diterapkan di situs (potret Uul dan Zaff)

Sequencer pose: beberapa pose terdaftar (satu latar krem dan bayangan yang sama), diganti dengan crossfade opacity, ditambah napas 1,5 px, miring 2 derajat, dan angguk 1,5 derajat. Hanya transform, opacity, dan properti `rotate`/`scale` yang dianimasikan. Layer dibuat hanya saat bingkai terlihat dan gerak diizinkan, dihapus saat keluar layar atau tab tersembunyi. Reduced motion: tidak ada layer, hanya satu gambar diam.

| Karakter | Urutan yang benar-benar terjadi | Yang tidak ada aset pendukungnya |
| --- | --- | --- |
| Uul | senyum bergigi, mata terpejam (pose sheet, tilt 2 derajat), mata buka, angguk, lambaian tiga ayunan (2 pose lengan dari aset lambaian asli, jeda 0,13 dtk), kembali, kedip singkat | Transisi diam-senyum ke senyum bergigi: seluruh pose dasar sudah bergigi, jadi tidak ada perubahan mulut. Lambaian hanya dua pose lengan yang bergantian, bukan lengkungan mulus |
| Zaff | lengan terentang ke samping (pose sheet "menjelaskan", pengganti kasar "tangan naik ceria"), tiga titik putih berdenyut bertahap 240 ms, pose tangan ke dagu (tampak 3/4, pose sheet), kelopak mata tertutup digambar CSS di atas pose dagu, kembali, kedip singkat | Tangan naik ceria sungguhan, transisi tangan turun, dan pose dagu menghadap depan. Pose dagu pada sheet berputar 3/4 sehingga crossfade tampak berputar. Kelopak mata CSS berupa tambalan datar, bukan mata terpejam yang digambar |

Bukti: `review/seq-uul-10s-contact-sheet.jpg`, `review/seq-zaff-10s-contact-sheet.jpg`, `review/seq-*-mobile.jpg`. Ini kandidat, bukan animasi tubuh yang mulus. Ghosting tipis masih terlihat sesaat saat crossfade pose lengan.

### Loop baru dari GOOGLEAI_MASTER (`loops/uul-greet-loop`, `loops/zaff-cycle-loop`)

Diperiksa di browser dan secara numerik. Keduanya potongan pose (hard cut), bukan transisi mulus, dan tidak dipakai di situs:

- `uul-greet-loop`: frame 1 sampai 4 sama dengan lambaian lama. Frame 5 (mata terpejam, senyum lebar, tangan terangkat) berasal dari generasi baru: hoodie lebih gelap dan kusam (rata-rata RGB biru 135,128,108 melawan 81,83,107), kulit lebih kuning, skala dan posisi berbeda. Memutar loop ini menampilkan loncatan warna dan skala pada frame terakhir.
- `zaff-cycle-loop`: tiga pose persis yang diminta (angkat sirip, tangan ke dagu, mata terpejam), tetapi warna jauh lebih oranye dan merah muda dibanding sheet (perut merah muda, bukan krem), dan tinggi siluet berubah 594, 649, 647 px antar frame (selisih sekitar 9%), jadi antarframe tidak terdaftar. Upaya saya mencocokkan warna dan skala otomatis gagal (hidung jadi hijau, kepala terpotong), lihat `review/zaff-cycle-color-match-attempt.jpg`.
- Dibutuhkan: pose-pose itu digenerasi ulang pada kanvas dan skala yang sama dengan sheet (atau diedit dari satu frame sumber seperti pasangan kedip), warna disamakan dengan sheet, lalu dipotong sebagai layer lengan dan mata terpisah.

### Performa terukur (Chromium headless, CPU 4x, mobile)

- Unduhan: 118 KB (reduced motion) melawan 170 KB (gerak, setelah menggulir semua). Delapan frame pose (total 56 KB) diunduh hanya saat potret terlihat.
- 9 detik (satu siklus penuh) per karakter: sekitar 120 fps, frame terburuk 9,4 ms, nol frame di atas 33 ms. Angka headless tanpa GPU, hanya indikasi.
- Animasi CSS aktif: 1 sampai 2 per potret saat terlihat, nol di luar layar atau saat tab tersembunyi. Layer 0 setelah menggulir menjauh atau tab tersembunyi.

## Tinjauan paket 12 frame Uul dan rig Zaff (29 November 2026, malam)

### Uul: diintegrasikan

`loops/uul-greet-loop.webp` (12 frame, satu tubuh) diperiksa frame per frame (`review/uul-greet-loop-12-frames.jpg`). Satu tubuh, warna hoodie konsisten, tidak ada ghosting: ini jauh lebih baik daripada crossfade sebelumnya. Dua temuan:

- Frame 2 (mata tertutup) pada loop cacat bila diperbesar: lingkaran putih mata masih terlihat dan bulu mata bergerigi (`review/uul-greet-frame2-eye-defect-zoom.jpg`). `poses/uul-eyes-closed.png` bersih tetapi kulit seluruh wajah bergeser kuning (`review/uul-eyes-closed-pose-yellow-drift.jpg`).
- Jadi mata tertutup di situs saya buat sendiri dari `poses/uul-idle.png`: area mata diisi dengan difusi warna kulit sekitarnya dan diberi garis bulu mata antialias (`site-motion/close-eyes.py`, hasil di `review/uul-eyes-closed-site-retouch.jpg`). Ini retouch raster datar, bukan gambar tangan, dan lengkung kelopaknya sama untuk kedua mata.

Di situs: empat pose transparan satu kanvas (idle, mata tertutup, lengan tengah, lengan naik), pergantian dengan potong keras (80 ms, sesuai saran TIMING.md untuk tidak melebur raster), tiga ayunan lambaian, kedip singkat. Tidak ada transisi senyum ke senyum bergigi karena pose dasar sudah bergigi. Lambaian terdiri dari dua pose lengan yang bergantian, bukan lengkungan mulus.

### Zaff: rig manual dicoba, ditolak; urutan pose tetap

Saya mencoba rig manual dari pose kanon (`site-motion/zaff-rig-attempt.py`): poligon lengan digambar tangan, lengan dipotong sebagai layer, badan diisi ulang, lengan diputar dengan pivot bahu. Hasilnya tidak layak (`review/zaff-manual-rig-attempt-rejected.jpg`): sisa ujung sirip di badan, takik di bahu, halo abu-abu di tepi lengan, dan lengan tampak tipis. Mask poligon tidak bisa memisahkan sirip yang menyatu dengan badan tanpa editor gambar. Tidak dipakai.

Yang dipakai: urutan pose dari sheet kanon (tetap, dengan ghosting tipis pada crossfade), dengan perubahan satu: mata tertutup pada pose tangan ke dagu kini frame raster hasil retouch (`review/zaff-chin-closed-eyes-retouch.jpg`, `static/art/seq/zaff-chin-closed.webp`), menggantikan tambalan CSS. Mata kanan masih menampakkan bercak bayangan tipis. Kedipan di idle memakai pose mata tertutup asli dari sheet, bukan tambalan.

Tetap menunggu aset: tangan naik ceria sungguhan pada warna kanon (pose `zaff-cheer` dari paket memakai warna oranye dan merah muda), pose dagu menghadap depan, dan layer lengan yang dimask manual di editor gambar.

### Performa (Chromium headless, CPU 4x, mobile)

Frame pose situs: Uul 4 frame sekitar 47 KB, Zaff 5 frame sekitar 29 KB. Unduhan halaman 122 KB dengan reduced motion dan 190 KB dengan gerak (setelah menggulir semua). Satu siklus penuh: sekitar 120 fps, frame terburuk 9,4 ms, nol frame di atas 33 ms. Angka headless tanpa GPU, hanya indikasi.

## Revisi feedback owner (29 November 2026, larut malam)

### Uul berkedip putih saat melambai: penyebab dan perbaikan

Dua penyebab nyata, keduanya terukur di browser:

1. Pergantian pose memakai crossfade 80 ms antara dua PNG transparan. Di tengah transisi dua lapisan sama-sama separuh transparan, sehingga cakupan gabungan turun ke 53% dan latar putih kartu tembus. Diukur per frame selama 8 detik: sebelum 81 frame di bawah 99% cakupan (terendah 0,526), sesudah 0 frame (cakupan 1,0). Perbaikan: pergantian instan (0 ms), sesuai saran TIMING.md (jangan melebur raster).
2. Animasi masuk (`artwork-entrance`, opacity 0,78 ke 1 selama 520 ms) ikut menimpa semua gambar di dalam bingkai, termasuk lapisan pose yang seharusnya tersembunyi, sehingga semua pose tertumpuk terlihat sekitar 0,6 detik setiap kali bingkai pertama kali muncul. Perbaikan: lapisan pose dikecualikan dari animasi masuk.

### Mata terpejam Uul: senyum gigi bertemu (hehe)

Pose beat mata terpejam kini `static/art/seq/uul-grin.webp`: mata terpejam hasil retouch ditambah mulut baru berupa senyum lebar dengan gigi atas dan bawah bertemu (mulut terbuka lama diisi warna kulit, lalu lensa gigi dan garis bibir digambar, `site-motion/uul-teeth-grin.py`). Ini gambar vektor datar di atas clay, bukan render clay, jadi lebih bersih dan sedikit kurang bertekstur dari wajah aslinya. Kedip singkat tetap memakai mata terpejam dengan mulut asli.

### Tiga titik berpikir Zaff

- Hanya tampil pada state berpikir: muncul bersamaan dengan pose tangan ke dagu, hilang saat kembali. Sebelumnya titik muncul 2,4 detik sebelum pose berpikir, saat Zaff masih tersenyum (diukur: 576 frame titik tanpa pose berpikir, sekarang 0). Titik hero kini hanya muncul saat diklik.
- Di dalam sprite, jadi ikut miring dan bernapas bersama Zaff. Posisi naik serong dari kanan atas kepala, tiga ukuran (kecil ke besar), putih dengan gradasi hangat dan bayangan lembut. Ritme: muncul bertahap 150 ms, lalu berdenyut 1,2 detik dengan selisih 240 ms.
- Stabil antar siklus: awal titik dan awal pose berpikir selisih 0 ms pada tiga siklus berturut-turut (desktop dan mobile), periode 7,5 detik.
- Jeda dan lanjut luar layar: waktu siklus disimpan saat bingkai keluar layar atau tab tersembunyi, lalu dilanjutkan dari posisi yang sama (pose dan titik direkonstruksi, animasi titik dimajukan dengan delay negatif). Diuji menggulir pergi selama 3 detik di tengah berpikir: pose berpikir dan titik kembali bersama (selisih 9 ms).
- Reduced motion: titik disembunyikan, hanya gambar diam.
- Transisi senyum ke berpikir yang sudah disetujui tidak diubah.

### Potret Wann: melayang dan bergoyang

Seluruh gambar melayang naik-turun 6 px (5,6 detik) sambil bergoyang kiri-kanan 5 px dan miring 1,1 derajat (7,3 detik), dua periode berbeda agar organik. Kedipan tetap. Diukur: rentang tengah gambar 11 px horizontal dan 6 px vertikal, nol frame dengan tepi bingkai terbuka (skala 1,1). Hanya aktif saat terlihat dan gerak diizinkan.

### Pengujian

Visual sepanjang siklus dan melewati batas loop (Uul dan Zaff, desktop dan mobile): `review/loop3-*.jpg`. Playwright: ID/EN, desktop dan mobile, reduced motion (124 KB, tanpa lapisan) dan gerak (204 KB), tanpa error console, 4xx, atau overflow, balasan klik dan Enter berfungsi, lapisan dibuang offscreen dan saat tab tersembunyi. CPU 4x mobile: sekitar 120 fps, frame terburuk 25 ms (Zaff) dan 33 ms (Uul, satu frame di atas 33 ms). Headless tanpa GPU, hanya indikasi.
