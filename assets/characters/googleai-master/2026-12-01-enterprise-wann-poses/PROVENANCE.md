# Provenance — Enterprise Wann poses

Dibuat 1 Desember 2026 untuk section Enterprise (Wann sebagai pemandu).

## Model dan sumber

Setiap pose adalah **edit dari render idle yang sama**, bukan render baru dari nol,
supaya wajah, rasio kepala, dan tekstur clay konsisten. Model: `gemini-3.1-flash-image`.

| Sprite | Metode | Generasi |
| --- | --- | --- |
| `wann-idle` | panel-1 sheet magenta `hover-source-magenta.png`, di-matte + registrasi | 0 |
| `wann-blink` | edit: bar mata jadi garis tipis | 1 |
| `wann-greet-1` | edit: sarung tangan kanan terangkat sedang | 1 |
| `wann-greet-2` | edit: sarung tangan kanan terangkat tinggi | 1 |
| `wann-point` | edit: lengan kiri (kanan penonton) ke samping | 1 |
| `wann-hold` | edit: dua sarung tangan menadah di dada | 1 |
| `wann-inspect` | **CPU**: rotasi −8° + bar mata dipendekkan 30% | 0 |
| `wann-mark` | **CPU**: crop kepala 192×192 | 0 |

Total 5 generasi terpakai.

## Blocker yang harus dicatat

`wann-block` (P0 #7) **gagal dibuat**: percobaan pertama untuk `inspect` sudah
kehabisan kredit, dan permintaan berikutnya mengembalikan HTTP 402
`payment_required` — "prepay credits are depleted". Karena itu:

- P0 belum lengkap: 7 dari 8 sprite (semua kecuali `block`).
- P1 hanya `mark` yang bisa diselesaikan tanpa generasi. `approve`, `rest`,
  `present` butuh render wajah/tangan baru.
- P2 belum disentuh.

Setelah kredit diisi, sisanya kira-kira 4 generasi (`block`, `approve`, `rest`,
`present`) plus 1 untuk `idle-noeyes` bila P2 disetujui.

## Pemrosesan (CPU)

1. **Matte**: kunci magenta, despill. Tidak memakai koreksi midtone (`--neutral`)
   karena langkah itu yang merusak warna kulit pada kasus Uul `point`.
2. **Koreksi palet + tekstur badan** (revisi 1 Des): badan diproses di YCbCr — statistik disamakan ke idle, chroma dihaluskan 8 px untuk membuang marbling; mint/visor tidak dihaluskan.
3. **Koreksi palet per material**: warna badan, mint, dan visor tiap sprite
   disamakan ke `wann-idle` (median per material, clamp 0,70–1,40, dua iterasi
   untuk pose yang jauh). Ini yang menekan drift warna di `VERIFY.md`.
3. **Registrasi**: skala dari tinggi siluet 386 px, dasar ring `y = 398`,
   sumbu `x = 240`, lalu diverifikasi top y ≥ 4 px.
4. **Encode**: `cwebp -q 68–80 -alpha_q 70 -m 6 -sharp_yuv -af`, kualitas
   tertinggi yang masih ≤ 16 KB per berkas.

## Batasan jujur

- Badan masih membawa sisa cast hangat dari latar magenta; setelah koreksi
  palet ΔE badan ≤ 6,7 dan mint ≤ 5,7 terhadap idle, tetapi tidak nol.
- `wann-greet-2` melaporkan lebar kepala +11,8% — itu artefak pengukuran karena
  sarung tangan terangkat masuk ke pita kepala, bukan kepala yang membesar
  (visor tetap 174 px seperti idle).
- `wann-point` −4,1% pada metrik yang sama karena lengan keluar mengubah pita.
- `wann-inspect` adalah komposit, bukan render: bar mata dipotong datar, dan
  seluruh badan ikut miring termasuk ring hover.
- `wann-hold` sarung tangannya agak ramai di bagian dalam; token emas dari kode
  akan menutupi sebagian area itu.
