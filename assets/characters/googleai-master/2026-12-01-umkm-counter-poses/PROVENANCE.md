# Provenance — UMKM counter poses

Dibuat 1 Desember 2026 untuk section UMKM (Uul & Zaff di belakang counter isometrik).
Model: Gemini (`gemini-3-pro-image` untuk pose Uul, `gemini-3.1-flash-image` untuk Zaff),
5 generasi berhasil + 1 percobaan ditolak (lihat di bawah).

## Cara tiap pose dibuat

Semua pose adalah **edit dari render idle kanonik**, bukan render baru dari nol. Itu
penting: wajah, rasio kepala, dan tekstur clay mengikuti satu sumber, sehingga tidak ada
lompatan proporsi antar state.

| Sprite | Sumber edit | Model | Catatan |
| --- | --- | --- | --- |
| `uul-point` | `scene/uul-idle.png` | pro-image | lengan kanan (sisi kiri gambar) lurus ke kanan, telunjuk menunjuk, mata ke arah tangan |
| `uul-worry` | `scene/uul-idle.png` | pro-image | mata bulat, mulut "o" kecil, kedua tangan terangkat, bahu naik |
| `uul-relief` | `scene/uul-idle.png` | pro-image | mata terpejam, senyum tenang, bahu turun |
| `zaff-cheer` | `portrait-source-magenta.png` | flash-image | kedua sirip ke atas, mulut terbuka, gear mint terlihat |
| `zaff-lean` | `portrait-source-magenta.png` | flash-image | tidak dipakai (MOTION_MASTER memakai `think`); file ada di `_unused/` |

Revisi 1 Desember: `uul-point` dibuat ulang. Penyebab wajah off-model bukan hanya prompt —
matte memakai `--neutral` yang menggeser midtone sehingga kulit jadi pucat/kehijauan (ΔE kulit
26,2). Pose baru di-matte tanpa `--neutral`, lalu warna kulit dan hoodie dikoreksi terpisah
(65% kulit / 35% hoodie, clamp 0,94–1,06). Hasil: ΔE kulit 3,0, hoodie 2,8, kepala utuh
(`top y = 6`, sama dengan idle). `worry` dan `relief` ikut di-matte ulang.

Percobaan yang ditolak: prompt "worry" versi pertama (kata "oh no", mata lebar) diblokir
filter konten; versi kedua dengan bahasa yang lebih netral berhasil. Tidak ada gambar yang
dipakai dari percobaan yang ditolak.

## Pemrosesan (CPU, bukan generasi)

1. **Matte**: kunci magenta + despill, jadi tidak ada matte pink atau tepi dobel.
2. **Registrasi** (`source/register-pose`): skala dari **lebar kepala** (stabil walau lengan
   bergerak), lalu anchor:
   - Uul: baseline kaki `y=313`, kanvas `276x320` — sama dengan sprite situs.
   - Zaff: pose berdiri memakai baseline `y=360`; pose yang mengangkat badan
     (`cheer`, `lean`, `greet`) di-anchor pada garis dagu `y=130`, karena kalau memakai
     kaki seluruh badan akan melompat ke atas.
3. **Koreksi warna hoodie**: tiga pose Uul baru masih berbeda ~15 ΔE pada navy. Saya hitung
   rasio warna hoodie terhadap idle dan menerapkannya (clamp 0,90–1,10), turun ke 4,5–7,3.
4. **Waist crop**: potong pada garis pinggang tetap per karakter (Uul `y=216`, Zaff `y=300`),
   lebar kanvas penuh, baseline crop = garis pinggang. Semua state memakai garis yang sama.

## Batasan yang jujur

- `zaff-lean` tidak benar-benar bersandar: tidak ada counter di render, jadi siripnya hanya
  terjulur ke depan. Kalau section butuh dia menopang dagu di counter, itu perlu render
  ulang dengan counter sebagai bagian gambar.
- `zaff-cheer` mengangkat badan, jadi baseline kakinya naik 13 px dibanding idle. Untuk
  counter (kaki tertutup) tidak masalah; kalau dipakai di full-body, perlu offset di CSS.
- Tiga pose Uul masih menyisakan ΔE 4,5–7,3 pada hoodie setelah koreksi; ambang saya 8,
  jadi masuk, tapi bukan nol.
- Waist crop Zaff ikut memotong ujung sirip bawah pada pose `cheer`; memang konsekuensi
  garis pinggang tetap.

## Angka generasi

5 generasi dipakai (point, worry, relief, cheer, lean) + 1 ditolak (prompt diblokir filter).
Tidak ada biaya lain: matte, registrasi, koreksi warna, dan contact sheet semuanya CPU.
