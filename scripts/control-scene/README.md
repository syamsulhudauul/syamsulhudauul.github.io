# Control-room scene (authoring time only)

Builds the Enterprise cabinet (plan section 6) with the Anatomy kit (MIT, vendored in `kit/`: `iso-kit.mjs`,
`audit.mjs`, `lathe.mjs`, `tube.mjs`). CI and GitHub Pages never run this; the committed output ships.

```
node scripts/control-scene/build.mjs            # writes static/bisnis/enterprise/scene/control-room.svg and anchors.json
node scripts/control-scene/build.mjs --audit    # same, plus the geometry audit (exits 1 on any problem)
node scripts/control-scene/build.mjs --check    # writes check.html for the line check
node <anatomy>/scripts/lines.mjs scripts/control-scene/check.html --select ".control-scene"
node scripts/control-scene/poster.mjs           # hero poster (WebP) and og.jpg; needs a static server on dist/ (see the file)
```

- Five tiers plus a roof (tier 6, lifted like a tier of its own so it never hides tier 5), one spine conduit through
  every tier with a flange pair at each joint. 161 solids, no words in the drawing.
- Pulling apart is `--explode` (0 to 1) on the svg root: tier N rises by `explodeOffset[N]` screen units
  (`.tierN` rules in the svg's own style). Painter order is solved by `A.settle`, so it holds at every explode value.
- `anchors.json` (viewBox 720 x 900): `layer[1..5]` rect and edge dot, `label[1..5]`, `spine[0..5]`, `gate`,
  `tokenStart`, `tokenPark`, `logRow`, `approveTray`, `deskLamp`, `wannStand`, `wannHold`, `explodeOffset[1..6]`.
  The Go builder reads `layer.edge`, `label` and `explodeOffset` to place the layer chips.
- Colours: `.c-deep .c-plate .c-mid .c-cream .c-gold .c-mint .c-dark` re-tone one solid (four-shade ramp, top, paper).
  Gold is the single signal colour, mint is Wann's.
