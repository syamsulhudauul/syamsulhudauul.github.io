# Counter scene (authoring time only)

Builds the S2 selling-counter illustration for `/bisnis/` with the Anatomy kit (MIT, vendored in
`kit/`: `iso-kit.mjs`, `audit.mjs`, `lathe.mjs`, `tube.mjs`). CI and GitHub Pages never run this;
the committed output is what ships.

```
node scripts/counter-scene/build.mjs            # writes static/bisnis/scene/counter.svg and anchors.json
node scripts/counter-scene/build.mjs --audit    # same, plus the geometry audit (exits 1 on any problem)
node scripts/counter-scene/build.mjs --check    # writes check.html (no mascots) for the line check
node <anatomy>/scripts/lines.mjs scripts/counter-scene/check.html --select ".counter-scene"
```

- One any-UMKM counter (plan section 6.2): L-shaped counter, order desk (phone, laptop with an order
  dashboard, notebook, ticket rail), packing end (boxes, tape gun, label printer, parcels, bubble wrap),
  local-brand shelf with sage crates, striped awning. No brand, no words in the drawing.
- Mascots come from `static/bisnis/mascot-poses.json`; they sit between the back and front layers.
- `anchors.json` holds viewBox-unit anchors for the later interaction steps (phone screen, pile zone,
  rail slots, dashboard rows, printer slot, mascot stands, CTA point).
- Warm re-tone: the kit's variables are redefined on `.counter-scene`; colour classes `.c-*` re-tone one solid.
