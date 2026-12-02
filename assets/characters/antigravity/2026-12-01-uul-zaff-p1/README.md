# Antigravity P1 Mascot Poses — Uul & Zaff

P1 Uul and Zaff mascot pose package generated with Google Antigravity's built-in `generate_image` tool on Google AI Pro quota (`2026-12-01` / `2026-12-02`). Staged under `assets/characters/antigravity/2026-12-01-uul-zaff-p1/` only (no site or `dist/` files modified).

## Contents (14 Sprites: 7 Full + 7 Waist Crops)

| Path | Description |
|---|---|
| `uul-work.png`, `.webp` (+ `-waist`) | Uul CV desk pose: frontal head, conjugate viewer-left gaze, closed smile, hands together at waist (`276x320` full, `276x216` waist) |
| `uul-work-closed.png`, `.webp` (+ `-waist`) | CPU-derived closed-eye blink partner for `uul-work` (eyes only; body & alpha byte-identical) |
| `uul-point-mid.png`, `.webp` (+ `-waist`) | Bridge frame (`B`) for `idle`→`point`: viewer-right arm angled ~45° below horizontal, finger unextended, eyes glancing right (`276x320` full, `276x216` waist) |
| `uul-point-closed.png`, `.webp` (+ `-waist`) | CPU-derived closed-eye blink partner for `uul-point` (from despilled `source/uul-point.png`, `0/0` pink fringe) |
| `zaff-explain.png`, `.webp` (+ `-waist`) | Grounded Zaff explaining pose: smooth rounded flippers forward/open at belly height, mouth slightly open, gear clear (`704x384` full, `704x300` waist) |
| `zaff-think-mid.png`, `.webp` (+ `-waist`) | Bridge frame (`B`) for `idle`→`think`: viewer-left flipper folded halfway to chin, gear clear, viewer-right flipper down (`704x384` full, `704x300` waist) |
| `zaff-think-closed.png`, `.webp` (+ `-waist`) | CPU-derived closed-eye blink partner for `zaff-think` (from despilled `source/zaff-think.png`, `0/0` pink fringe, locked to `zaff-think` baseline `357`) |
| `contact-sheet.png` | Every full and waist sprite beside its reference (`idle` or blink parent) at 1x and 2x on `#FFFDF9`, `#17382B`, `#FBF8EF`, and `#FFFFFF` |
| `VERIFY.md` | Full numerical acceptance-table audit across all 14 sprites (`14/14 PASS`) |
| `PROVENANCE.md` | Every generation attempt (8 calls, 0 HTTP 429/402 errors), canonical inputs, and reproducible CPU steps |
| `source/` | `build_p1.py`, upstream tools, canonical references (`uul-idle-plate-magenta.png`, `uul-idle.png`, `uul-point.png`, `zaff-idle.png`, `zaff-think.png`), `audit-results.json`, and all 8 raw `.jpg` renders in `source/raw/` |
