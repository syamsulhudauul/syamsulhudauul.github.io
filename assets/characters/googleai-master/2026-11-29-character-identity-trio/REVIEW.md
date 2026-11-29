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
