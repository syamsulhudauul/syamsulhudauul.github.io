# Panduan karakter

Tiga karakter, satu bahasa visual: clay hangat, latar krem `#FFFDF9`, cahaya
studio lembut, tanpa teks di dalam gambar. Aturan di sini normatif — kalau aset
baru menyimpang, yang salah adalah asetnya.

Urutan kepentingan saat menilai render baru: **siluet → wajah → palet → detail
khas**. Siluet yang salah tidak bisa ditolong oleh warna yang bagus.

---

## Uul — orangnya

Round egg body, kepala lebar, kaki pendek. Dibaca sebagai "anak bundar ber-hoodie"
dalam 24 px, sengaja berbeda dari telinga Chat-Bot dan ekor Alure.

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
menapak — ia tidak melayang seperti Chat-Bot.

**Jangan:** mengubah warna hoodie, menambah tas/headset/kacamata, membuatnya
lebih tinggi atau kurus, atau memberi properti yang menyiratkan profesi lain.
Konteks profesional diambil dari CV publik dan hanya memengaruhi nada; tidak ada
klaim, angka, sertifikat, atau nama klien di dalam aset.

---

## Chat-Bot — robot layanan chat (Ref A, dipilih owner)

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
versi B) di halaman. Penggantinya ada di `chatbot-a/chatbot-hover-a-*`.

---

## Alure — maskot alur kerja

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
Alure terbaca sebagai anjing laut generik. Wajib ada di setiap render.

Pose: santai, berpikir (flipper ke dagu), menjelaskan (flipper ke depan, mulut
sedikit terbuka), mata tertutup tenang.

**Jangan:** memberi ikan, topi pesta, kacamata, atau properti yang menyiratkan
klaim. Kuning harus tetap menjadi warna paling terang di frame.

---

## Animasi

| Aset | Frame | Waktu | Pakai |
| --- | --- | --- | --- |
| `uul/uul-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | kedip idle |
| `chatbot/chatbot-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | kedip idle |
| `alure/alure-blink-loop.webp` | 2 | buka 1600 ms, tutup 110 ms | kedip idle |
| `frames/uul-wave-loop.webp` | 4 | 260 ms | lambaian |
| `frames/robot-hover-loop.webp` | 4 | 220 ms | hover ambient |
| `frames/warung-loop.webp` | 4 | 300 ms | suasana |

Aturan gerak:

- Kedip satu kali setiap 4–6 detik, tidak acak; hentikan hover saat berkedip.
- Masuk viewport: `translateY(24px) → 0` + `scale(.96) → 1`, 180 ms, sekali.
- `prefers-reduced-motion`: tampilkan frame mata terbuka diam, matikan hover dan
  parallax, pertahankan fade opacity.
- Jangan men-scale frame secara individu di dalam satu set — crop memakai kotak
  bersama supaya gerak tidak hilang.

## Mark

`mark/mark-uul-64-alpha.png` di nav (34 px), `128-alpha` untuk retina,
`32-alpha` untuk favicon, `256/512` untuk kartu dan OG. Teks nama tetap HTML di
sebelah ikon: tajam, terbaca screen reader, dan ter-index. Mark ini raster,
bukan vektor; jangan diperbesar melewati 512 px.
