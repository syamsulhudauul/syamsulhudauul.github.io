# Panduan karakter

Tiga karakter, satu bahasa visual: clay hangat, latar krem `#FFFDF9`, cahaya
studio lembut, tanpa teks di dalam gambar. Aturan di sini normatif — kalau aset
baru menyimpang, yang salah adalah asetnya.

Tiga nama resmi: **Uul** (pria ber-hoodie), **Wann** (robot Ref A, antena
samping), **Zaff** (anjing laut kuning, sebelumnya dipanggil Alure). Nama lama
tidak dipakai lagi di aset, dokumen, maupun kode halaman.

Urutan kepentingan saat menilai render baru: **siluet → wajah → palet → detail
khas**. Siluet yang salah tidak bisa ditolong oleh warna yang bagus.

---

## Uul — orangnya

Round egg body, kepala lebar, kaki pendek. Dibaca sebagai "anak bundar ber-hoodie"
dalam 24 px, sengaja berbeda dari telinga Wann dan ekor Zaff.

| Atribut | Nilai |
| --- | --- |
| Rambut | `#604034`, pendek, fringe menyapu ke kiri Uul, cowlick di ubun-ubun |
| Hoodie | `#3F4863`, longgar, hood disandarkan ke belakang, dua tali putih lurus, manset rib |
| Kulit | `#E5C4A4`, pipi koral tipis |
| Sepatu | `#495677` |
| Proporsi | kepala ≈ 38%, badan ≈ 45%, kaki + sepatu ≈ 17% |
| Wajah | mata besar gelap dengan highlight putih, senyum kecil; gigi atas hanya pada pose tertawa |

**Kepribadian → pose.** Ramah dan santai: postur terbuka, tangan sedikit
menjauh dari badan, lambaian. Tekun: tangan ke dagu, mata menyempit. Mudah
dipakai: mata sejajar penonton, tidak pernah menunduk ke arah pengguna. Kaki
menapak — ia tidak melayang seperti Wann.

**Jangan:** mengubah warna hoodie, menambah tas/headset/kacamata, membuatnya
lebih tinggi atau kurus, atau memberi properti yang menyiratkan profesi lain.
Konteks profesional diambil dari CV publik dan hanya memengaruhi nada; tidak ada
klaim, angka, sertifikat, atau nama klien di dalam aset.

---

## Wann — robot layanan chat (Ref A, dipilih owner)

| Atribut | Nilai |
| --- | --- |
| Badan | putih hangat `#F3EFE4`, telur, ring hover mint, tanpa kaki |
| Visor | hitam hangat `#222720`, rounded-rect, berisi **dua batang mata vertikal** mint dan **tanpa mulut** |
| Mint | `#A2D5B3` — antena samping, cakram telinga, kerah tebal, plat dada, tombol, sarung tangan, ring bawah |
| Plat dada | oval mint dengan satu tombol bulat mint |
| Proporsi | kepala ≈ 45%, lengan ≈ 25%, ring ≈ 8% |

Detail khas: **dua antena samping** dengan cakram telinga mint di pangkalnya,
**kerah mint tebal**, **plat dada bertombol**, sarung tangan mint, ring hover
mint. Tidak ada mulut, tidak ada grille, tidak ada telinga kucing.

**Ekspresi tanpa mulut.** Karena Ref A tidak punya mulut, wajahnya berbicara
lewat batang mata dan kemiringan antena: netral (dua batang sama tinggi),
penasaran (batang berbeda tinggi + kepala miring dua derajat + antena melebar),
fokus (batang memendek dan menebal), istirahat/kedip (batang menjadi garis
pendek horizontal). Jangan menambahkan mulut untuk "memperjelas" ekspresi — itu
mengubah identitas.

**Jangan:** menambah mulut, telinga kucing, antena tunggal di atas kepala, atau
grille dada. Visor bukan balon percakapan.

**Catatan keputusan (revisi).** Semula saya memilih Ref B (telinga kucing, satu
antena, senyum) karena itu desain yang sudah dipakai aset lama dan punya mulut
untuk ekspresi. **Owner memilih Ref A**, jadi Ref A sekarang kanonik: antena
samping, kerah tebal, plat dada, mata batang, tanpa mulut. Ref B **pensiun** —
jangan dicampur, dan jangan memakai frame robot lama (`frames/robot-hover-*`
versi B) di halaman. Penggantinya ada di `wann/wann-hover-*`.

---

## Zaff — maskot alur kerja (sebelumnya Alure)

Anjing laut kuning segar berdiri di atas ekor. Kepribadian: yang bisa diandalkan
saat merancang alur kerja AI dan menemukan masalah bisnis di balik permintaan.

| Atribut | Nilai |
| --- | --- |
| Badan | kuning `#F3C95F` (terang) sampai `#C8832B` (bayangan) |
| Perut | `#FCF9EA` |
| Liontin | gear mint `#98D2AB` pada tali pendek |
| Pipi | koral `#F08E7A` |
| Hidung | navy `#1E3A5F` |
| Proporsi | kepala ≈ 40%, patch perut ≈ 30% badan, flipper pendek |

Detail khas: **liontin gear mint**. Ini isyarat "alur kerja"; kalau dihilangkan,
Zaff terbaca sebagai anjing laut generik. Wajib ada di setiap render.

Pose: santai, berpikir (flipper ke dagu), menjelaskan (flipper ke depan, mulut
sedikit terbuka), mata tertutup tenang.

**Jangan:** memberi ikan, topi pesta, kacamata, atau properti yang menyiratkan
klaim. Kuning harus tetap menjadi warna paling terang di frame.

---

## Animasi

| Aset | Frame | Waktu | Latar | Pakai |
| --- | --- | --- | --- | --- |
| `uul/uul-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | transparan | kedip idle |
| `wann/wann-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | krem | kedip idle |
| `zaff/zaff-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | krem | kedip idle |
| `frames/uul-wave-loop.webp` | 4 | 260 ms | transparan | lambaian |
| `wann/wann-hover-loop.webp` | 4 | 220 ms | transparan | hover ambient |
| `zaff/zaff-idle-loop.webp` | 3 | 380 ms | transparan | napas idle |
| `frames/warung-loop.webp` | 4 | 300 ms | krem | suasana |

**Latar tiap loop berbeda, dan itu disengaja.** Loop yang berlatar transparan
bisa diletakkan di bagian mana pun. Loop kedip Wann dan Zaff berlatar krem
`#FFFDF9` karena hasil matte transparan untuk area mata tidak mencapai mutu yang
saya mau — lebih baik jujur dan memakai latar yang cocok dengan halaman daripada
memaksa frame cacat. Kalau bagian gelap membutuhkan kedipan transparan, pakai
frame diam + `prefers-reduced-motion` atau minta lapisan mata terpisah.

Kestabilan terukur antar frame (sebaran tinggi/lebar siluet):

| Set | Sebaran tinggi | Sebaran lebar | Catatan |
| --- | --- | --- | --- |
| `uul-wave` | 0,0% | 4,3% | lebar berubah karena lengan naik — gerak, bukan drift |
| `wann-hover` | 1,3% | 1,7% | variasi panel hasil model |
| `zaff-idle` | 1,5% | 1,4% | berasal dari satu frame, jadi hanya napas 2% |

Kedipan dibangun dari **satu** frame per karakter (mata dideteksi lalu digambar
ulang). Bukan dua generasi: dua generasi selalu menggambar ulang badan dan
melompat saat dipotong.

Aturan gerak:

- Kedip satu kali setiap 4–6 detik, tidak acak; hentikan hover saat berkedip.
- Masuk viewport: `translateY(24px) → 0` + `scale(.96) → 1`, 180 ms, sekali.
- `prefers-reduced-motion`: tampilkan frame mata terbuka diam, matikan hover dan
  parallax, pertahankan fade opacity.
- Jangan men-scale frame secara individu di dalam satu set — crop memakai kotak
  bersama supaya gerak tidak hilang.

## Loop siap pakai

| Karakter | Loop | Isi | Catatan |
| --- | --- | --- | --- |
| Wann | `loops/wann-float-loop.webp` | 4 frame hover, transparan, 880 ms | disetujui owner; kedip terpisah `wann-blink-friendly.webp` (latar krem) |
| Uul | `loops/uul-greet-loop.webp` | 12 frame, 2.720 ms, transparan | senyum diam → mata terpejam → senyum bergigi → tiga ayunan → idle; satu tubuh saja, hanya mata yang berubah |
| Zaff | `loops/zaff-cycle-loop.webp` | 5 frame, 1.800 ms, transparan | idle → ceria (sirip naik) → tiga titik + berpikir → tangan ke dagu, mata menutup → idle |

**Rig komponen tidak dipakai.** Lihat `loops/RIG.md`: segmentasi otomatis dan swap bermasker keduanya gagal pada render clay ini. Untuk gerak kontinu, rig harus dibuat manual dari `loops/poses/`.

**Cara transisi dibuat.** Tiap pose adalah satu generasi terpisah, dipotong ke
alpha, dinormalkan ukurannya, lalu **dipotong** (cut) — bukan dissolve. Saya uji
dissolve 1–2 frame di 110–140 ms dan hasilnya double-exposure yang terlihat
(hantu dua wajah). Potongan bersih lebih baik daripada tween palsu. Untuk
gerak benar-benar halus, dibutuhkan in-between dari rig/animator atau lapisan
terpisah (mata, sirip) yang dianimasikan CSS; lapisan titik berpikir sudah
disediakan di `loops/layers/zaff-thinking-dots.png`, key pose di `loops/poses/`, dan
tabel beat di `loops/TIMING.md` + `loops/timing.json`.

Aturan: satu loop per elemen, jangan menumpuk kedip di atas hover, sediakan still
untuk reduced motion, dan jangan mengubah ukuran per frame.

## Mark

`mark/mark-uul-64-alpha.png` di nav (34 px), `128-alpha` untuk retina,
`32-alpha` untuk favicon, `256/512` untuk kartu dan OG. Teks nama tetap HTML di
sebelah ikon: tajam, terbaca screen reader, dan ter-index. Mark ini raster,
bukan vektor; jangan diperbesar melewati 512 px.
