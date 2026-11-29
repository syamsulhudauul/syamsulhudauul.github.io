# Hero scene integration (2026-11-29)

Source: GOOGLEAI_MASTER dist-package `scene/` + `hero-scene.html` (archived unchanged beside this file).
Live copies: `static/art/hero/{plate,wann,zaff-idle,zaff-greet}.webp` (converted from the PNGs; Uul reuses `static/art/seq/uul-*.webp`, same 276x320 canvas).
Anchors: measured from `scene-idle.png` minus the plate (scene.json heights = image height); stored as inline percent styles in `static/bisnis/index.html`.

## Visual assessment
- Plate + anchors: layers land on the scene render without visible offset.
- Uul: one body across idle/wave, hands down by default, 3 wave swings. Real pose motion (hard steps at 150ms, no limb tween). Sprite is 276px source shown ~325px wide: slightly soft at 1x, softer at 2x DPR.
- Wann: unchanged identity, CSS float only (translateY), not limb animation.
- Zaff: idle and greet are different renders. Head is narrower/taller, body color shifts yellow to orange-pink, flippers appear, belly shape changes, scale differs (0.505 vs 0.512). A swap pops. NOT integrated as motion; hero shows Zaff idle with 1.5px breathing only. Greet assets are kept in `static/art/hero/zaff-greet.webp`, unused. See `review/zaff-idle-vs-greet-drift.png`.
- Reduced motion: code path returns before creating layers; CSS animations gated. Not browser-emulated (browse CLI cannot set prefers-reduced-motion).
