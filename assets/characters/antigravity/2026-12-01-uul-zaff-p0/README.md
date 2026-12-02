# Antigravity P0 Mascot Pose Trial — Uul & Zaff

Quality trial package for P0 Uul and Zaff mascot poses generated with Google Antigravity's built-in `generate_image` tool on Google AI Pro quota (`2026-12-01`). Staged under `assets/characters/antigravity/2026-12-01-uul-zaff-p0/` only (not published to `dist/` or `static/`).

## Contents

| Path | Description |
|---|---|
| `uul-present.png`, `.webp` (+ `-waist`) | Uul presenting pose (`276x320` full, `276x216` waist, baseline `y=313`) |
| `uul-listen.png`, `.webp` (+ `-waist`) | Uul attentive listening ("tekun") pose (`276x320` full, `276x216` waist) |
| `uul-listen-closed.png`, `.webp` (+ `-waist`) | CPU-derived closed-eye blink partner for `uul-listen` (eyes only; body & alpha byte-identical) |
| `zaff-cheer-ground.png`, `.webp` (+ `-waist`) | Grounded Zaff cheer pose (`704x384` full, `704x300` waist, feet `y=360`, nose/chin aligned with `idle`) |
| `zaff-blink.png`, `.webp` (+ `-waist`) | CPU-derived transparent Zaff closed-eye blink on `704x384` (`704x300` waist) from `zaff-idle.png` |
| `contact-sheet.png` | Every full and waist sprite beside `idle` at 1x and 2x on cream `#FFFDF9`, deep green `#17382B`, paper `#FBF8EF`, and white `#FFFFFF` |
| `VERIFY.md` | Full numerical acceptance-table audit, rejected-attempt metrics, 1x/2x visual review, and verdict on P1 & Wann poses |
| `PROVENANCE.md` | Model/quota notes, all 5 generation attempts, canonical references, and reproducible CPU steps |
| `source/` | Copied upstream tools (`register-pose`, `make-frames`, `verify-identity`, `make-blink`, `encode-wann.sh`), `build_and_verify.py`, canonical idle PNGs, `audit-results.json`, and all 5 untouched raw `.jpg` renders in `source/raw/` |
