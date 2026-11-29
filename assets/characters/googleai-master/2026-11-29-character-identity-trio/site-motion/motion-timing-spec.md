# Spesifikasi Gerak — Zaff & Uul (Wann tidak diubah)

Tanpa suara. Tanpa generasi berbayar. Target: 60fps, ringan, karakter konsisten.

## Aturan global

| Hal | Nilai |
| --- | --- |
| Easing masuk | `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out kuat, berhenti halus) |
| Easing loop/pernapasan | `cubic-bezier(0.45, 0, 0.55, 1)` |
| Easing keluar/persiapan | `cubic-bezier(0.4, 0, 1, 1)` |
| Overlap antar-gerakan | 120–160ms (follow-through, jangan berhenti serempak) |
| Overshoot maksimum | 3° rotasi, lalu settle 120ms |
| Squash/stretch | maksimum 4% |
| Anchor | pivot di bahu & siku; badan tidak diskalakan |
| Kedip | tutup 80–120ms → tahan 1 frame → buka 120ms |
| Fase antar-karakter | Wann 0s · Uul +0.9s · Zaff +2.4s (jangan sinkron) |

---

## ZAFF — siklus 7.5s (6.1s gerak + 1.4s idle)

| Waktu | Aksi | Detail |
| --- | --- | --- |
| 0–520ms | Tangan naik ceria | rotasi lengan −70° → 0, ease-out; kepala tilt +3° mulai 160ms |
| 520–1120ms | Tahan pose + smile | micro-bounce 2px, 2x, 300ms/cycle |
| 1120–1520ms | Tangan turun ke dada | ease-in-out, overlap 140ms |
| 1520–1640ms | Tiga titik putih muncul | fade in 120ms, opacity 0→1 |
| 1640–3920ms | Titik berpikir | 3 titik, stagger 240ms, pulse 1.2s, 2 siklus |
| 3920–4480ms | Tangan ke dagu (busur) | path melengkung, bukan garis lurus; kepala tilt +4° |
| 4240–4380ms | Mata terpejam | mulai saat tangan hampir sampai |
| 4380–5580ms | Tahan berpikir | napas 1.5px, 1.5s cycle; titik tetap pulse pelan |
| 5580–5700ms | Mata buka | 120ms |
| 5700–6100ms | Tangan turun, kembali idle | ease-in, kepala netral |
| 6100–7500ms | Idle | napas 1.5px, 3s cycle |

Catatan: titik putih **jangan** berkedip bersama mata. Saat mata terpejam, titik melambat (pulse 1.6s) supaya tidak ramai.

---

## UUL — siklus 6.8s (4.8s gerak + 2s idle)

| Waktu | Aksi | Detail |
| --- | --- | --- |
| 0–900ms | Diam senyum | napas 1.5px / 3s; sudut mulut tetap |
| 900–1020ms | Mata terpejam | 120ms, senyum tetap |
| 1020–1760ms | Tahan mata terpejam | kepala tilt 2°, jeda terasa tenang |
| 1760–1880ms | Mata buka | 120ms |
| 1880–2120ms | Senyum → senyum bergigi | 240ms ease-out; pipi naik 2px; gigi fade 160ms |
| 2120–2940ms | Tahan senyum bergigi | 820ms, micro-nod 1.5° sekali |
| 2940–3180ms | Angkat tangan | 240ms ease-out, overlap 120ms |
| 3180–4080ms | Lambaian 3x | rotasi +18° ↔ −8°, 300ms per ayun, ease-in-out |
| 4080–4500ms | Turunkan tangan | 420ms ease-in, sedikit overshoot lalu settle |
| 4500–4720ms | Senyum bergigi → senyum | 220ms, pipi turun |
| 4720–6800ms | Idle | kedip acak 1x, napas 3s |

Aturan lambaian: maksimum 3 ayunan. Lebih dari itu terasa panik, bukan ramah. Tangan tidak boleh keluar bounding box (cegah layout shift).

---

## Konsistensi karakter

1. **Siluet dulu**: cek bentuk hitam-putih tiap key pose. Kalau siluet Zaff berpikir tidak terbaca, pose-nya salah, bukan animasinya.
2. **Berat**: gaya clay = lembut dan berat. Prioritaskan rotate + translate; hindari scale pada badan.
3. **Satu anggota tubuh bergerak dominan** pada satu waktu; yang lain hanya ikut 10–20%.
4. **Garis & tekstur**: jangan pernah mengubah ketebalan garis atau tekstur clay antar frame; kalau layer terpisah, pastikan pencahayaan sama arah.
5. **Mata** adalah pusat ekspresi: jangan animasikan mata dan mulut besar-besaran bersamaan.

## Teknis implementasi

- **Lottie** kalau hanya butuh loop + hover; **Rive** kalau butuh state machine (idle → senyum → lambai → berpikir) dengan transisi antar-state.
- State machine minimal: `idle`, `blink`, `wave`, `think`, `greet-up`. Transisi 160–220ms, tidak ada state yang memotong gerakan di tengah tanpa cross-fade.
- Layer per karakter: `body` `head` `arm-L` `arm-R` `eye-L` `eye-R` `mouth` `brows` `dots` (khusus Zaff).
- Animasikan hanya `transform` & `opacity`. `will-change: transform` saat aktif, lepas saat idle.
- Pause saat offscreen (`IntersectionObserver`) dan saat tab tidak aktif (`visibilitychange`).
- `prefers-reduced-motion: reduce` → matikan float/napas/lambai, sisakan perubahan pose dengan cross-fade 200ms.
- Anggaran: ≤ 120KB per karakter (Lottie), ≤ 6 layer GPU aktif per maskot.
- Uji di 2x DPR + CPU throttle 4x; kalau frame drop, kurangi jumlah layer bergerak, jangan kurangi durasi.

## Larangan

- Tidak ada suara otomatis (brief).
- Tidak ada generasi berbayar dari sisi bot.
- Tidak mengubah website.
