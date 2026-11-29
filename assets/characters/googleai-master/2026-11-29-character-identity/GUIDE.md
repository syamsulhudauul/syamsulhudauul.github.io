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

## Chat-Bot — robot layanan chat

| Atribut | Nilai |
| --- | --- |
| Badan | putih hangat `#F3EFE4`, telur, basis melayang, tanpa kaki |
| Visor | `#222720`, selalu berisi wajah: dua mata almond mint + senyum kecil |
| Mint | `#A2D5B3` — telinga, mata, mulut, kerah tipis, bola antena |
| Grille | `#3A322C`, oval di dada |
| Proporsi | kepala ≈ 45%, lengan ≈ 25%, basis ≈ 8% |

Detail khas: **telinga kucing**, **satu antena**, kerah mint tipis, grille oval,
tangan tiga jari.

**Jangan:** menambah kaki, mulut di luar visor, antena samping, atau plat dada.
Visor bukan balon percakapan — teks tidak boleh masuk ke dalam gambar.

**Catatan keputusan:** dua referensi robot yang ditemukan owner memang berbeda.
Yang dipakai adalah **Ref B** (telinga kucing, satu antena, senyum di visor),
karena seluruh aset situs sudah memakai desain itu dan desain itu punya wajah
untuk ekspresi dan kedip. Ref A (antena samping, kerah lebar, plat dada, mata
batang tanpa mulut) **tidak dipakai**. Jangan mencampur keduanya — justru
campuran itulah yang membuat render lama tampak berubah-ubah.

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
