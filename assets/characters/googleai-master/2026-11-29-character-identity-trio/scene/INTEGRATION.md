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

## v2 (hero/ package, 1408x768 canvas) - supersedes the Zaff note above
- Live hero now uses `hero/hero-plate*.webp`, `wann-hero-idle`, `uul-hero-{idle,closed,waveMid,waveUp}`, `zaff-hero-{idle,greet}` (copies in `static/art/hero/`), positioned from `hero/anchors.json`. Uul is now native resolution (no upscale).
- Zaff v2: head, baseline, gear and belly match idle; greet differs only by the raised flipper (body ~2px registration drift, delta E about 9 on body color per GOOGLEAI_MASTER, subtle by eye). Integrated as a 160ms cross-fade plus 2deg tilt, held 1.8s, 200ms back. This is a pose change, NOT continuous flipper motion.
- Tried synthesizing an in-between arm sweep by cutting the raised arm and rotating it: the 2px body drift makes the diff mask pick up head rim, so it was dropped. A real fix needs an arm-only RGBA layer or a mid pose from the artist.
- Reduced motion verified with Playwright (`reducedMotion: reduce`): no layers created, no animations, idle poses only. With no-preference: layers created, Wann float runs, no page errors.
- Checks: 375px no horizontal overflow, ~120fps, longest frame 12ms, layers removed when hero is off screen, click reactions and hotspots OK.

## v3 Zaff four-pose greet (hero/zaff-hero-{idle,mid1,mid2,greet}.webp)
- Raw poses are NOT registered to each other: measured against idle, mid1/mid2/greet sit about 11-12px right (body left-region diff 29-30 raw, 5 after shifting). Swapping the raw files would visibly jump.
- Fix applied in the site copies (`static/art/hero/zaff-*.webp`, archived in `hero/zaff-v3-registered/`): shift mid1 -11px, mid2 -12px, greet -11px (dy 0), then per-channel gain 1.013-1.026 to match idle body color (mean error 5.3/5.0/5.5 to 4.1/3.8/4.0, head diff ~3.3 after). Heads and eyes now coincide.
- Runtime: poses are stacked (higher pose fades 90ms in over an opaque lower pose, so the base never shows through): idle, mid1, mid2, greet, then mid2/greet x3 wave swings, mid1, idle. About 1.8s per greeting, every 6.8s, first at ~1s.
- Still a stepped sequence of separate renders with short fades: stop-motion-like, not interpolated flipper motion. Faster than the v2 single cross-fade and without pop.
- `zaff-hero-greet-loop.webp` (6 frames, no per-frame durations in file) is archived but unused: it is the same sequence idle,mid1,mid2,greet,mid2,mid1 with the same 11px offset.
- Playwright: reduced motion creates no layers/animation; 375/768/1100/1440 no overflow, hitboxes cover actors; ID/EN OK; 120fps, max frame 10ms; layers removed offscreen; no console errors.

## v4 Zaff still, blink only (supersedes v3 greeting)
- Zaff no longer greets or moves a flipper. He stands still beside Uul; the only motion is a blink.
- `static/art/hero/zaff-closed.webp` = hero `zaff-idle` with both eyes repainted closed (fill from a plane fit of surrounding fur, then drawn lid arcs). Pixels outside the two eye discs are identical to idle. Source script + file archived in `hero/zaff-closed-retouch/`. The identity pack's own closed frame (`zaff/zaff-blink-2-closed.png`) was rejected: different render and blocky patches under the lids.
- Blinks run on the same cycle and phase as `heroUul` (6200ms, 300ms), at 500ms and 1000ms, i.e. during Uul's wave, 120ms each, opacity swap over an always-visible idle frame (no gap, no flicker).
- Greet poses (mid1, mid2, greet) removed from `static/art/hero/`; archived under `hero/zaff-v3-registered/`.
- Limitation: faint soft disc around each eye visible only at 8x zoom; invisible at display size.
