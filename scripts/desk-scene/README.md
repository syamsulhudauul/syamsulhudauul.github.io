# Desk scene (authoring time only)

Builds the CV hero desk (`plans/cv/SITE_PLAN.md` sections 6 and 7) with the Anatomy kit (MIT, vendored in
`kit/`: `iso-kit.mjs`, `audit.mjs`, `lathe.mjs`, `tube.mjs`; same copy as `scripts/counter-scene/kit/`).
CI and GitHub Pages never run this; the committed output is what ships.

```
node scripts/desk-scene/build.mjs            # writes static/cv/scene/desk-base.svg, desk-props.svg, anchors.json
node scripts/desk-scene/build.mjs --audit    # same, plus the geometry audit (exits 1 on any problem)
node scripts/desk-scene/build.mjs --check    # writes check.html (no mascots) for the line check
node <anatomy>/scripts/lines.mjs scripts/desk-scene/check.html --select ".desk-stage"
```

- One developer's desk: an L-shaped desk on a floor tile, back wall with window and a three-board shelf,
  monitor with five blank project tiles, keyboard and mouse, mug, pen pot, notebook, headphones, lamp, phone,
  two cables ending on the grommet cap, a floor plant. No words in the drawing.
- `desk-base.svg` is the room and the desk (inlined in the hero). `desk-props.svg` is everything that arrives
  later (monitor, desk set, phone, lamp, cables, shelf and its contents, floor plant): two groups, `back` and
  `front`, to be laid into the base's layers. Both share one painter's order, solved together in one audit.
  `cmd/build/cv.go` (`deskScene()`) lays them together for the static composite.
- Layers: `back` (behind the mascots) / `mascots` (Uul and Zaff `idle` waist crops, behind the desk) / `front`.
  The desk top covers the bottom of both crops; `dk-ao` is a soft occlusion line on the far edge.
- Camera: azimuth 56, elevation 30. The azimuth is chosen so the desk's far edge slopes gently enough that
  Zaff's waist crop keeps his gear pendant fully visible (plan 1.2) while the crop bottom stays hidden.
- `anchors.json` holds viewBox-unit anchors for the later steps: `uulSeat`, `uulStand`, `zaffStand`,
  `monitorScreen` (4 corners), `tile[0..4]`, `phoneScreen`, `phoneGlow`, `shelfBoard[0..2]`, `binderRow`,
  `ctaPoint`, `lamp`.
- The chair is not drawn below the desk line: from this camera only the top of its backrest could show, and
  Uul hides it.
- Re-tone, not re-draw: the kit's variables are redefined on `.desk-scene`; `.c-*` classes re-tone one solid.
  The grain is a filter on the whole scene (so it never paints outside it).
