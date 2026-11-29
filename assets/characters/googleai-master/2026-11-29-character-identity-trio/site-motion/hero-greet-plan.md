# Hero warung trio: Uul dan Zaff default tangan turun, lalu menyapa

Status: rencana + daftar aset. Belum ada perubahan di halaman live. Belum deploy.

## Temuan implementasi live (`static/bisnis/index.html`, `umkm-design.css`)

- Hero = satu raster `umkm-hero.webp` (1408x768, RGB, tanpa alpha). Uul sudah terbaking dengan tangan kanan terangkat (sama seperti gambar referensi); Zaff terbaking dengan satu lengan terangkat.
- Gerak hero sekarang hanya overlay (`.fx`: patch kedip Wann/Zaff, busur "lambai" oranye, titik berpikir, cincin Wann). Itu BUKAN gerak anggota tubuh. Tangan Uul tidak bisa diturunkan dari raster ini tanpa membuat lubang di belakangnya.
- Sudah ada sequencer pose berbasis crossfade opacity (`SEQ`, `seqStart/seqStop`) yang dipakai di bagian portrait; sudah menghormati `prefers-reduced-motion`, pause offscreen (IntersectionObserver >= 0.35 / < 0.1), dan pause saat tab tersembunyi, serta melanjutkan siklus dari posisi terakhir. Hero bisa memakai mesin yang sama.

## Pendekatan

Hero berlapis, semua pose terdaftar (registered) dan di-crossfade dengan `opacity`, plus `transform` ringan:

1. Plate: hero tanpa Uul dan tanpa Zaff (warung, mangkuk, bambu, papan, bayangan lantai). Wann tetap terbaking di plate seperti sekarang (identitas dipertahankan; cincin/kedip overlay Wann tidak diubah).
2. Layer Uul (RGBA): `idle` (tangan turun, default), `grin`, `closed`, `waveMid`, `waveUp`. Jadwal gerak sudah ada di `SEQ.uul` (siklus 6.8s, lambai maks 3x). Default hero = `idle`, lambai muncul saat hero live.
3. Layer Zaff (RGBA): `idle` (tangan turun, default), `greet` (lengan terangkat menyapa), opsional `blink`. Siklus mengikuti `motion-timing-spec.md` bagian Zaff, versi pendek: naik 520ms, tahan ~600ms, turun 400ms, idle.
4. Fase tidak sinkron: Wann 0s, Uul +0.9s, Zaff +2.4s (sesuai spec). Tidak ada layer yang diskalakan; hanya opacity + napas translateY maks 1.5px.
5. Aksesibilitas/performa:
   - `prefers-reduced-motion: reduce`: tampilkan hanya pose default tangan turun, tanpa crossfade berulang (satu pose sapaan statis hanya jika owner mau).
   - Layer dibuat hanya saat hero live dan motion diizinkan; dilepas saat offscreen/tab tersembunyi.
   - `will-change` hanya pada layer aktif. Maksimum 4 layer gambar aktif di hero (Uul 2, Zaff 2 yang terlihat bergantian).
   - `.fx-uul-arcs` dan titik Zaff yang jadi overlay dimatikan di hero bila layer nyata aktif (jangan tumpang tindih).
   - Hotspot tombol (`.mascot-hit`) dan teks alt hero tidak berubah. Alt hero tetap menyebut Uul melambai, jadi tetap akurat.
   - Fallback: bila layer gagal dimuat, tetap tampil raster hero lama (tidak ada lubang).
6. Tiga situs terpisah tidak tersentuh: perubahan hanya di `/bisnis`. Copy tidak diubah.

## Aset yang dibutuhkan dari GOOGLEAI_MASTER

Semua harus diregistrasi pada satu kanvas hero 1408x768 (atau kelipatan tepat 2816x1536 untuk 2x), agar posisi layer = posisi di plate tanpa kalibrasi manual.

| Aset | Format | Syarat |
| --- | --- | --- |
| `hero-plate.webp` | WebP/PNG RGB, 1408x768 (idealnya juga 2816x1536) | Hero yang sama persis, tetapi Uul dan Zaff dihapus bersih dan area di belakangnya diisi (badan stan, mangkuk, bambu, lantai, bayangan). Wann tetap ada. Pencahayaan/grain identik dengan hero sekarang. |
| `uul-hero-{idle,grin,closed,waveMid,waveUp}.webp` | WebP RGBA, kanvas 1408x768 dipotong ke kotak Uul, sertakan offset (x,y) | Resolusi 1:1 dengan hero (lebar badan sekitar 364px di 1408; sprite portrait yang ada hanya 248px sehingga di-upscale ~1.5x di 1x DPR dan ~3x di 2x DPR: buram). Minimal 1x, ideal 2x. Tepi alpha bersih tanpa halo krem. `idle` = tangan turun, wajah dan hoodie identik dengan hero. Hanya tangan kanan (kiri layar) yang berbeda antar pose. |
| `zaff-hero-{idle,greet}.webp` (+ opsional `blink`) | WebP RGBA, spek sama seperti Uul | Zaff sekarang hanya ada sebagai RGB di atas plate krem 704x384 (`zaff-0`, `zaff-greet`): tidak ada alpha dan skalanya tidak sama dengan hero. Perlu cutout alpha pada skala hero. `idle` = kedua lengan turun. |
| Anchor/pivot | `anchors.json` | Per layer: x,y,w,h pada kanvas hero, serta pivot bahu untuk tiap lengan yang berubah. Alternatif: semua layer diekspor selebar kanvas penuh (lebih berat). |

Syarat kesamaan identitas: wajah, rambut, hoodie, liontin gear Zaff tidak boleh berubah antar pose; bandingkan dengan `hero-warung-trio.png` memakai skrip diff yang sudah ada di `source/`.

## Bila aset penuh belum tersedia (alternatif sementara)

- Uul: sprite RGBA yang ada (`static/art/seq/uul-*.webp`, 276x320) punya `idle` tangan turun dan `waveUp/waveMid`, tapi tetap butuh plate tanpa Uul dan resolusi lebih tinggi.
- Tanpa plate, satu-satunya hasil jujur adalah tetap overlay. Itu tidak boleh dilaporkan sebagai gerak nyata.

## Pengujian sebelum deploy

- Playwright/browse: hero live pada 375, 768, 1100, 1440px; cek tidak ada layout shift (CLS 0), layer sejajar dengan plate (diff piksel pose `idle` vs hero lama di luar area tangan < ambang).
- `prefers-reduced-motion: reduce`: tidak ada animasi berjalan, pose default tangan turun.
- Scroll hero keluar layar: timer berhenti dan layer dilepas; kembali masuk melanjutkan siklus.
- Tab hidden: berhenti.
- CPU throttle 4x, 2x DPR: tidak ada frame drop berarti; hanya opacity/transform.
- Klik hotspot, fokus keyboard, dan bubble tetap bekerja.
- Bahasa ID dan EN, ketiga situs (`/`, `/bisnis`, enterprise) tetap terpisah dan copy sama.
