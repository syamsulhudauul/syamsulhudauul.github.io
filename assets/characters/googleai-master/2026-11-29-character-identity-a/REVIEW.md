> **Digantikan** oleh paket trio, lihat [SUPERSEDED.md](SUPERSEDED.md). Catatan di bawah adalah riwayat.

# Catatan tinjauan repo (robot A)

Paket disalin apa adanya dari keluaran GOOGLEAI_MASTER. 53 berkas cocok dengan `manifest.json`. Tidak ada credential (hanya nama env `GEMINI_API_KEY` di `source/gen-assets`). Keputusan owner: **robot A canon**, B pensiun. Paket B lama: [SUPERSEDED.md](../2026-11-29-character-identity/SUPERSEDED.md).

## Yang dipakai di situs UMKM

| Tempat | Aset | Alasan |
| --- | --- | --- |
| Hero warung | `static/art/umkm-hero.webp` (tidak diganti) | Robot di dalamnya sudah A (antena samping, kerah, plat dada, tangan mint). Dibanding `chatbot-a/hero-warung-a.png`, robot hero lama bersih dan utuh, sedangkan hero-warung-a memotong robot ke jendela bangunan dan menyisakan serpihan oranye di belakang kepala. |
| Bagian Chat-Bot | `chatbot-blink-still.webp` dan `chatbot-blink-once.webp` | Dari `chatbot-a/chatbot-blink-1-open.png` dan `-2-closed.png` (satu frame, badan identik piksel). Dikanvaskan 704x384 dengan sisi gradien latar. |
| Bagian Alur kerja | `alure-blink-*.webp` | Tidak berubah. |
| Uul | `uul-hero.webp`, `uul-wave-*.webp` | Tidak berubah. |

Dihapus dari `static/art/`: `chatbot-hero.webp` (robot B, tidak lagi dipakai; sumbernya tetap di arsip `2026-11-29/visuals/masters/`).

## Frame cacat dan fallback

`chatbot-a/chatbot-hover-a-*.png` dan `chatbot-hover-a-loop*.webp` **tidak dipakai**. Pada tinjauan visual: latar matte abu-abu gelap tertinggal, ada cast pink pada badan, visor berhalo mint dan bernoda, permukaan bergumpal, dan skala antarframe berbeda sekitar 1,3% (diakui di README paket). Fallback: kedip satu frame dari sheet A, yang bersih.

## Bukti

Folder [`review/`](review/): bandingan A vs B, hover cacat, screenshot desktop dan mobile (ID dan EN) dengan reduced motion.

## Penamaan dan bagian alur kerja (29 November 2026)

Owner menetapkan nama Uul, Wann (robot A), dan Zaff (seal kuning, sebelumnya Alure). Lihat [`../../NAMES.md`](../../NAMES.md). Folder dan berkas di paket ini tetap memakai nama lama (`chatbot-a/`, `alure/`) agar cocok dengan manifest. Widget Alure dan tautan "Lihat petunjuk" dihapus dari bagian alur kerja. Demo alur (pilihan Pesanan, Stok, dan seterusnya) tetap ada. Screenshot terbaru: `review/workflow-*.jpg`.
