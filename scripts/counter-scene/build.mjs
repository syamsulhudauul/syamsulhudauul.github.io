// Authoring-time build for the UMKM counter scene (plan sections 6 and 7). Not run in CI or Pages.
//
//   node scripts/counter-scene/build.mjs            write static/bisnis/scene/counter.svg + anchors.json
//   node scripts/counter-scene/build.mjs --audit    also run the Anatomy geometry audit (exit 1 on any failure)
//   node scripts/counter-scene/build.mjs --check    write a stand-alone preview page for lines.mjs (no mascots)
//
// One any-UMKM counter: an L-shaped selling counter with an order desk (phone, laptop with an order
// dashboard, order notebook, ticket rail), a packing end (boxes, tape gun, label printer, parcels), a
// local-brand product shelf with sage crates, and a striped awning. Every sign and label is blank.
// The drawing is static; anchors.json carries the registration points the later steps animate against.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as A from "./kit/audit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../static/bisnis/scene");
const POSES = JSON.parse(readFileSync(join(HERE, "../../static/bisnis/mascot-poses.json"), "utf8"));
const CHECK = process.argv.includes("--check");

const W = 900;
const H = 720;
const TOP = 84; // counter top height
const AZ = 38;
const ELEV = 33;

// ---- world -------------------------------------------------------------------------------------
const PLATE = { x: -276, y: -136, w: 500, d: 250, r: 14 };
const L_TOP = [[-194, -4], [110, -4], [110, -94], [174, -94], [174, 60], [-194, 60]];
const L_BODY = [[-190, 0], [106, 0], [106, -90], [170, -90], [170, 56], [-190, 56]];
const L_PLINTH = [[-186, 4], [102, 4], [102, -86], [166, -86], [166, 52], [-186, 52]];
const FRONT = 56; // y of the counter's front face
const ENDX = 170; // x of the counter's visible end face
const WALL_Y = -114; // front face of the back wall
const AWN_Z = 186;

// Fit into a centred square, then centre that square in the wider viewBox: the stage is 5:4 on desktop and
// 1:1 on phones (cropped with "slice"), and the whole scene must survive the square crop.
const FIT = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), ...k.boxCorners({ x: -222, y: -130, w: 420, d: 60 }, 0, 224)],
  H,
  H,
  { pad: 22, azimuth: AZ, elevation: ELEV },
);
const P = { ...FIT, origin: [FIT.origin[0] + (W - H) / 2, FIT.origin[1]] };
const at = (p) => k.iso(p, P);
const px = P.scale * Math.sqrt(1.6); // screen px per world unit across the view

// ---- tones: the kit's four-shade ramp, re-toned warm (plan 6.1, trap 1) -------------------------
const mix = (a, b, t) => {
  const [r1, g1, b1] = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const [r2, g2, b2] = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const h = (v) => Math.round(v).toString(16).padStart(2, "0");
  return `#${h(r1 + (r2 - r1) * t)}${h(g1 + (g2 - g1) * t)}${h(b1 + (b2 - b1) * t)}`;
};
const COLORS = {
  sand: "#eadcc0",
  sage: "#c9d8c0",
  mist: "#e3ebd9",
  cream: "#f7f1df",
  kraft: "#d3b17e",
  wood: "#dcc299",
  coral: "#e8735a",
  yellow: "#f3c95f",
  forest: "#3b5a49",
  mint: "#bfe0d0",
  glass: "#dfeadb",
  tote: "#e6d5ae",
  stripe: "#9db995",
  ink: "#40574b",
};
const ramp = (base) => ({
  s0: mix(base, "#3a2c14", 0.2),
  s1: mix(base, "#3a2c14", 0.13),
  s2: mix(base, "#3a2c14", 0.06),
  s3: base,
  top: mix(base, "#ffffff", 0.45),
});
const colorCss = Object.entries(COLORS)
  .map(([name, base]) => {
    const r = ramp(base);
    return `.c-${name}{--anatomy-shade-0:${r.s0};--anatomy-shade-1:${r.s1};--anatomy-shade-2:${r.s2};--anatomy-shade-3:${r.s3};--anatomy-top:${r.top}}`;
  })
  .join("\n");
// the kit's drawing rules (fills, shades, lines, halo, dots), without its card, legend or tube styles
const KIT_CSS = k.ISO_CSS.split("\n")
  .filter((l) => /^\.iso-(fill|solid|shade|top|halo|line|wire-end|dots|face-text|svg)/.test(l) && !/data-(flow|dotted|dashed)|pulse/.test(l))
  .join("\n");
const CSS = `
${KIT_CSS}
.counter-scene{--anatomy-paper:#faf7ef;--anatomy-face:#fffdf7;--anatomy-weight:.6px;--anatomy-ease:cubic-bezier(.22,1,.36,1);
--anatomy-hi:#4d6355;--anatomy-mid:#93a08a;--anatomy-lo:#c4b99f;--anatomy-faint:#e2d8c2;--anatomy-lit:#1fa855;--anatomy-lit-top:#34c26b;--anatomy-lit-shade:#1a9249;
--anatomy-dot:#4d6355;--anatomy-halo:#8a7a55;--anatomy-halo-opacity:.3;
--anatomy-shade-0:${ramp(COLORS.sand).s0};--anatomy-shade-1:${ramp(COLORS.sand).s1};--anatomy-shade-2:${ramp(COLORS.sand).s2};--anatomy-shade-3:${ramp(COLORS.sand).s3};--anatomy-top:${ramp(COLORS.sand).top}}
${colorCss}
.counter-scene .iso-edge{stroke:var(--anatomy-lo)}
.counter-scene .iso-crease{stroke:var(--anatomy-faint)}
.cs-screen{fill:#fffdf7}.cs-screen-dark{fill:#e7eee1}.cs-wa{fill:var(--anatomy-lit)}.cs-bubble{fill:#d9f5e3}.cs-chaos{fill:#e8735a}
.cs-bar{fill:none;stroke:var(--anatomy-mid);stroke-width:1.1px;stroke-linecap:round;vector-effect:non-scaling-stroke}
.cs-soft{fill:none;stroke:var(--anatomy-faint);stroke-width:1px;stroke-linecap:round;vector-effect:non-scaling-stroke}
.cs-shadow{fill:#4b3a1c;opacity:.22;filter:blur(7px)}
.cs-bulb{--anatomy-shade-0:#f0d79a;--anatomy-shade-1:#f4dfa8;--anatomy-shade-2:#f8e7bb;--anatomy-shade-3:#fcefcf;--anatomy-top:#fff8e4}
.cs-grain{mix-blend-mode:multiply;opacity:.04;pointer-events:none}
/* scene states: the page toggles s-chats, s-book, s-pack and s-sorted on the svg (counter.model.js) */
.cs-mess-book,.cs-mess-pack,.cs-clean-book,.cs-clean-pack{opacity:0;transition:opacity 200ms ease-out}
.s-book .cs-mess-book,.s-pack .cs-mess-pack{opacity:1}
.s-sorted .cs-mess-book,.s-sorted .cs-mess-pack{opacity:0}
.s-sorted .cs-clean-book,.s-sorted .cs-clean-pack{opacity:1}
.cs-row{transition:transform 400ms var(--ease-out,ease-out)}
.s-book .cs-row{transform:translateX(var(--jx))}
.s-sorted .cs-row{transform:none}
.cs-tickmark{fill:none;stroke:#3b5a49;stroke-width:1px;stroke-linecap:round;opacity:0;transition:opacity 200ms;vector-effect:non-scaling-stroke}
.s-sorted .cs-tickmark{opacity:1}
.cs-tab{fill:#e2d4b9;transition:fill 180ms ease-out}
.cs-tab.is-filled{fill:#3b5a49}
.cs-phone-lit{fill:#d9f5e3;opacity:0;transition:opacity 200ms}
.s-chats .cs-phone-lit{opacity:.5}
.cs-badge-dot{opacity:0;transition:opacity 160ms}
.s-chats .cs-badge-dot{opacity:1}
.cs-light{fill:#c9d8c0;transition:fill 200ms}
.s-pack .cs-light{fill:#e8735a;animation:cs-blink 1s steps(1,end) infinite}
.s-sorted .cs-light{fill:#1fa855;animation:none}
.cs-label{fill:#fffdf7;stroke:#c4b99f;stroke-width:.6px;vector-effect:non-scaling-stroke}
.counter-scene .cs-strike.iso-line{stroke:#e8735a}
.counter-scene .cs-tick-line.iso-line{stroke:#3b5a49}
[data-part="phone-body"]{transform-box:fill-box;transform-origin:50% 100%}
.cs-wiggle{animation:cs-wig 450ms cubic-bezier(.34,1.56,.64,1) 1}
.cs-pose{transition-property:opacity;transition-timing-function:cubic-bezier(.22,1,.36,1)}
[data-slot]{transform-box:fill-box;transform-origin:50% 100%}
@keyframes cs-blink{50%{opacity:.25}}
@keyframes cs-wig{0%,100%{rotate:0deg}25%{rotate:-3deg}60%{rotate:3deg}}
@keyframes cs-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
.is-live [data-slot]{animation:cs-breathe 3s cubic-bezier(.45,0,.55,1) infinite}
.is-live [data-slot=zaff]{animation-delay:-2.4s}
.is-live [data-slot=uul]{animation-delay:-.9s}
:not(.is-live)>.counter-scene *{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.counter-scene *{animation:none!important;transition:none!important}}
`;

// ---- drawing helpers ---------------------------------------------------------------------------
const R = A.recorder(P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const centreOf = ({ x, y, w, d }) => [x + w / 2, y + d / 2];
const faceY = (y) => k.sideMatrix([0, y], 0, P, "left"); // maps local (x, -z) onto the plane y
const faceX = (x) => k.sideMatrix([x, 0], 0, P, "right"); // local (y, -z) onto the plane x
let ids = 0;

// every solid goes through here, so the drawn item and its recorded shape cannot drift apart
function put(layer, name, svg, shapes, at3, ground = false) {
  R.put({ name, piece: layer, layer, svg, at: at3, shapes: shapes.map((s) => R.solid(s)), ground });
}
// decoration (halos, rule lines, cords) rides inside the item it belongs to, so every drawn item has a shape
function attach(name, svg, before = false) {
  const item = R.items.find((i) => i.name === name);
  if (!item) throw new Error(`attach: no item ${name}`);
  item.svg = before ? svg + item.svg : item.svg + svg;
}
function box(layer, name, plan, z, h, { tone = "lo", color, steps = 3, bevel = 0, crease = "faint", extra = "", inner = "", lit = false, ground = false } = {}) {
  const svg = S(k.slabOf(plan, z, h, P, steps, bevel), { tone, crease, className: color ? `c-${color}` : undefined, inner, lit });
  const [cx, cy] = centreOf(plan);
  put(layer, name, svg + extra, [A.slab(plan, z, h, { name, ground }, steps)], [cx, cy, z + h / 2], ground);
}
function cyl(layer, name, cx, cy, r, z, h, { tone = "lo", color, steps = 20, bevel = 0, extra = "" } = {}) {
  const svg = S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, className: color ? `c-${color}` : undefined });
  put(layer, name, svg + extra, [A.cylinder(cx, cy, r, z, h, { name })], [cx, cy, z + h / 2]);
}
function prismL(layer, name, ring, z, h, { tone = "lo", color, crease = "faint", extra = "", inner = "", ground = false } = {}) {
  const svg = S(k.extrude(ring, z, h, P, { convex: false }), { tone, crease, className: color ? `c-${color}` : undefined, inner });
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  put(layer, name, svg + extra, [A.extruded(ring, z, h, { name, ground })], [cx, cy, z + h / 2], ground);
}
const inset = (ring, by) => {
  // axis-aligned polygon only: shift each vertex toward the inside by `by`
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.map(([x, y]) => [x + (x < cx ? by : -by), y + (y < cy ? by : -by)]);
};
const seg = (a, b) => k.segment(a, b, P);

// shapes that sit in a vertical face: path coordinates are (x, -z) in that plane
const rectFlat = (x0, z0, x1, z1, r = 0, steps = 4) => k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]), true);

// ---- BACK LAYER: floor, wall, awning, shelf, crates ---------------------------------------------
const BACK = "back";
const FRONT_LAYER = "front";

function floor() {
  const halo = `<path class="iso-halo" d="${k.haloOf(PLATE, -10, 10, P)}"/>`;
  const feet = k.corners(PLATE, 26).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  const out = [];
    for (const [x, y] of feet) {
    cyl(BACK, "stand.foot-flange", x, y, 8, -15, 1.6, { tone: "lo", color: "sage" });
    cyl(BACK, "stand.foot", x, y, 6, -13.4, 3.4, { tone: "lo", color: "sand" });
  }
  box(BACK, "stand.plate", PLATE, -10, 10, { tone: "lo", color: "mist", steps: 8, bevel: 1.6, ground: true, extra: L(k.planOutline(k.insetPlan(PLATE, 6), 0, P, 8), { tone: "faint" }) });
  attach("stand.plate", halo, true);
  return out;
}
function wall() {
  const x0 = -222;
  const W2 = 418;
  box(BACK, "wall", { x: -214, y: -122, w: 402, d: 8, r: 1 }, 0, 172, { tone: "lo", color: "mist", steps: 2 });
  for (const [i, px0] of [-222, 188].entries()) box(BACK, `wall.post${i}`, { x: px0, y: -128, w: 8, d: 20, r: 1 }, 0, AWN_Z - 8, { tone: "lo", color: "wood", bevel: 0.6 });
  box(BACK, "wall.rail", { x: x0, y: -128, w: W2 - 4, d: 20, r: 2 }, AWN_Z - 8, 8, { tone: "lo", color: "wood", bevel: 0.6 });
  // awning: five canopy panels over five valance pieces, sage and cream
  const pw = (W2 - 4) / 5;
  for (let i = 0; i < 5; i++) {
    const c = i % 2 ? "cream" : "stripe";
    box(BACK, `awning.top${i}`, { x: x0 + i * pw, y: -128, w: pw, d: 56, r: 1 }, AWN_Z, 4, { tone: "lo", color: c, steps: 2 });
  }
  for (let i = 0; i < 5; i++) {
    const c = i % 2 ? "cream" : "stripe";
    box(BACK, `awning.front${i}`, { x: x0 + i * pw, y: -74, w: pw, d: 3, r: 1.4 }, AWN_Z - 14, 14, { tone: "lo", color: c, steps: 6 });
  }
  // hanging bulb
  const bx = 36;
  const by = -96;
  cyl(BACK, "bulb.socket", bx, by, 2.6, AWN_Z - 22, 6, { tone: "lo", color: "wood", steps: 12 });
  cyl(BACK, "bulb.cord", bx, by, 0.8, AWN_Z - 16, 16, { tone: "lo", color: "ink", steps: 8 });
  cyl(BACK, "bulb.glass", bx, by, 5.4, AWN_Z - 30, 8, { tone: "lo", color: "sand", steps: 16 });
  // soft warm light on the wall
  const glow = (`<ellipse cx="${at([bx, WALL_Y, 130])[0].toFixed(1)}" cy="${at([bx, WALL_Y, 130])[1].toFixed(1)}" rx="${(46 * px).toFixed(1)}" ry="${(34 * px).toFixed(1)}" fill="#f7e2a2" opacity=".28" style="filter:blur(14px)"/>`);
  attach("wall", glow);
}
function shelf() {
  const board = (z, x0, w, tag) => {
    box(BACK, `shelf.board${tag}`, { x: x0, y: WALL_Y, w, d: 20, r: 1 }, z - 4, 4, { tone: "lo", color: "wood", steps: 2, bevel: 0.4 });
    for (const bx of [x0 + 34, x0 + w - 40]) box(BACK, `shelf.bracket${tag}`, { x: bx, y: WALL_Y, w: 5, d: 14, r: 1 }, z - 14, 10, { tone: "lo", color: "forest", steps: 2 });
  };
  board(100, -200, 384, "0");
  board(148, -118, 270, "1");
  const y = WALL_Y + 10;
  const jar = (x, z, tag, color) => {
    cyl(BACK, `goods.jar${tag}`, x, y, 8, z, 16, { tone: "lo", color });
    cyl(BACK, `goods.lid${tag}`, x, y, 8.4, z + 16, 3, { tone: "lo", color: "wood" });
    return `<g transform="${faceY(y + 8)}"/>`;
  };
  const bottle = (x, z, tag, color) => {
    cyl(BACK, `goods.bottle${tag}`, x, y, 6, z, 20, { tone: "lo", color });
    cyl(BACK, `goods.neck${tag}`, x, y, 3, z + 20, 8, { tone: "lo", color });
    cyl(BACK, `goods.cap${tag}`, x, y, 3.6, z + 28, 3, { tone: "lo", color: "wood", steps: 12 });
  };
  // lower board (left to right, far to near is by x then y; all stand on one line so x order is the painter order)
  jar(-176, 100, "a", "cream");
  jar(-152, 100, "b", "sage");
  bottle(-124, 100, "a", "forest");
  bottle(-104, 100, "b", "kraft");
  box(BACK, "goods.tote", { x: -34, y: y - 7, w: 26, d: 14, r: 4 }, 100, 24, { tone: "lo", color: "tote", steps: 5, extra: L(k.segment([-21, y + 7, 100], [-21, y + 7, 124], P), { tone: "faint" }) });
  box(BACK, "goods.boxset", { x: 14, y: y - 8, w: 28, d: 16, r: 1.4 }, 100, 14, { tone: "lo", color: "kraft", steps: 3, extra: L(k.segment([28, y + 8, 100], [28, y + 8, 114], P), { tone: "mid" }) });
  box(BACK, "goods.ribbon", { x: 26, y: y - 8, w: 4, d: 16, r: 0.4 }, 114, 0.6, { tone: "lo", color: "cream", steps: 2, crease: "none" });
  cyl(BACK, "goods.pot", 70, y, 7, 100, 10, { tone: "lo", color: "kraft" });
  cyl(BACK, "goods.plant", 70, y, 4.4, 110, 9, { tone: "lo", color: "stripe", steps: 14 });
  // crates carried over from hero B
  for (const [i, cx] of [118, 142].entries()) box(BACK, `crate.shelf${i}`, { x: cx, y: y - 8, w: 22, d: 16, r: 1.4 }, 100, 13, { tone: "lo", color: "sage", steps: 3 });
  box(BACK, "crate.shelf2", { x: 130, y: y - 8, w: 22, d: 16, r: 1.4 }, 113, 13, { tone: "lo", color: "sage", steps: 3 });
  // upper board
  bottle(-86, 148, "c", "sage");
  jar(-60, 148, "c", "kraft");
  jar(-36, 148, "d", "cream");
  bottle(-12, 148, "d", "forest");
  box(BACK, "goods.tote2", { x: 40, y: y - 7, w: 24, d: 14, r: 4 }, 148, 20, { tone: "lo", color: "sand", steps: 5 });
  jar(86, 148, "e", "sage");
  bottle(112, 148, "e", "kraft");
}
function crates() {
  const cr = (name, x, y, z, color = "sage") => {
    const plan = { x, y, w: 38, d: 28, r: 1.6 };
    const slats = [7, 15].map((dz) => seg([x, y + plan.d, z + dz], [x + plan.w, y + plan.d, z + dz]) + seg([x + plan.w, y, z + dz], [x + plan.w, y + plan.d, z + dz])).join("");
    box(BACK, name, plan, z, 24, { tone: "lo", color, steps: 3, bevel: 0.4, extra: L(slats, { tone: "lo" }) });
  };
  cr("crate.floor0", -262, -30, 0);
  cr("crate.floor1", -262, 2, 0);
  cr("crate.floor2", -258, -14, 24, "mist");
}

// ---- MASCOT SLOTS: filled from mascot-poses.json (behind the counter) -----------------------------
const ANCH = {};
function mascots() {
  const out = [];
  const place = (who, wx, wy, widthWorld, tag) => {
    const pose = POSES[who].idle;
    const w = widthWorld * px;
    const h = (w * pose.h) / pose.w;
    const [sx, sy] = at([wx, wy, TOP]);
    const x = sx - w / 2;
    // Use the full sprite, not the waist crop: the counter's back edge slopes down to the right on screen,
    // so a flat waist-crop bottom would float above the edge on one side. The waist line sits on the edge
    // at the sprite's centre and the counter top (drawn later) covers everything below it.
    const y = sy + 4 - h; // top of the sprite; h is the waist-crop height in screen px
    const hFull = (w * pose.fullH) / pose.w;
    ANCH[`${who}Stand`] = { x: +sx.toFixed(1), y: +sy.toFixed(1), w: +w.toFixed(1), h: +h.toFixed(1) };
    const shadow = `<ellipse class="cs-shadow" cx="${sx.toFixed(1)}" cy="${(sy - 4).toFixed(1)}" rx="${(w * 0.42).toFixed(1)}" ry="${(w * 0.07).toFixed(1)}"/>`;
    out.push(`<g data-slot="${who}">${shadow}<image data-pose="idle" href="${pose.full}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hFull.toFixed(1)}" preserveAspectRatio="none"/></g>`);
  };
  place("uul", -165, -6, 128, "uul"); // Uul behind the notebook and ticket rail
  place("zaff", -15, -4, 250, "zaff"); // Zaff beside the laptop; its 704-wide canvas holds a narrow body
  return out.join("");
}

// ---- FRONT LAYER: counter and everything on it --------------------------------------------------
function counter() {
  prismL(FRONT_LAYER, "counter.plinth", L_PLINTH, 0, 6, { tone: "lo", color: "forest", ground: false, extra: "" });
  attach("counter.plinth", `<path class="iso-halo" d="${k.pathOf(L_TOP.map(([x, y]) => at([x, y, 0])), true)}"/>`, true);
  const slatsFront = Array.from({ length: 9 }, (_, i) => -190 + (360 / 9) * (i + 1)).filter((x) => x < ENDX - 4).map((x) => seg([x, FRONT, 6], [x, FRONT, 78])).join("");
  const slatsEnd = [-54, -18, 18].map((y) => seg([ENDX - 0, y, 6], [ENDX - 0, y, 78])).join("");
  const body = inset(L_BODY, 0);
  prismL(FRONT_LAYER, "counter.body", body, 6, 72, { tone: "lo", color: "sage", extra: L(slatsFront + slatsEnd, { tone: "faint" }) });
  prismL(FRONT_LAYER, "counter.top", L_TOP, 78, 6, { tone: "lo", color: "wood", extra: L(k.onTop(inset(L_TOP, 5), TOP, P, true), { tone: "faint" }) });
}

// screen-space bounding box of a world box, in viewBox units
function hot(plan, z0, z1) {
  const pts = k.boxCorners(plan, z0, z1).map((p) => at(p));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x: +Math.min(...xs).toFixed(1), y: +Math.min(...ys).toFixed(1), w: +(Math.max(...xs) - Math.min(...xs)).toFixed(1), h: +(Math.max(...ys) - Math.min(...ys)).toFixed(1) };
}

function notebook() {
  const L1 = FRONT_LAYER;
  const x = -190;
  box(L1, "book.cover", { x, y: 8, w: 50, d: 46, r: 3 }, TOP, 3, { tone: "lo", color: "forest", steps: 5, bevel: 0.5 });
  box(L1, "book.block", { x: x + 2, y: 10, w: 46, d: 42, r: 2 }, TOP + 3, 3, { tone: "lo", color: "cream", steps: 4 });
  const spread = (name, sx) => box(L1, name, { x: sx, y: 12, w: 21, d: 38, r: 1.6 }, TOP + 6, 0.8, { tone: "lo", color: "cream", steps: 4, crease: "none" });
  spread("book.page-l", x + 3);
  spread("book.page-r", x + 26);
  const zb = TOP + 6.8;
  const ruleSet = (x0, lens) => [0, 1, 2, 3, 4].map((i) => L(k.lineOnTop([x0, 18 + i * 6.4], [x0 + lens[i % lens.length], 18 + i * 6.4], zb, P), { tone: "lo", free: true })).join("");
  const strike = (x0, lens, from, to) => [...Array(to - from).keys()].map((n) => n + from).map((i) => L(k.lineOnTop([x0 - 1, 18 + i * 6.4 + 2.2], [x0 + lens[i % lens.length] + 1, 18 + i * 6.4 - 2.2], zb, P), { tone: "lo", className: "cs-strike", free: true })).join("");
  const check = (x0, from, to) => [...Array(to - from).keys()].map((n) => n + from).map((i) => L(k.lineOnTop([x0, 18 + i * 6.4 - 0.4], [x0 + 1.1, 18 + i * 6.4 + 0.8], zb, P) + k.lineOnTop([x0 + 1.1, 18 + i * 6.4 + 0.8], [x0 + 2.8, 18 + i * 6.4 - 2], zb, P), { tone: "lo", className: "cs-tick-line", free: true })).join("");
  const lensL = [15, 12, 15, 12, 14];
  const lensR = [14, 10, 14, 14, 10];
  attach("book.page-l", ruleSet(x + 6.5, lensL) + `<g class="cs-mess-book">${strike(x + 6.5, lensL, 0, 2)}${strike(x + 6.5, lensL, 3, 4)}</g><g class="cs-clean-book">${check(x + 4, 0, 5)}</g>`);
  attach("book.page-r", ruleSet(x + 29, lensR) + L(k.lineOnTop([x + 24.5, 12], [x + 24.5, 50], zb, P), { tone: "mid" }) + `<g class="cs-mess-book">${strike(x + 29, lensR, 1, 3)}${L(k.lineOnTop([x + 29, 18 + 4 * 6.4 + 2.6], [x + 29 + 14, 18 + 4 * 6.4 + 2.6], zb, P), { tone: "lo", className: "cs-strike", free: true })}</g><g class="cs-clean-book">${check(x + 27, 0, 5)}</g>`);
  box(L1, "book.pen", { x: x + 53, y: 14, w: 3.4, d: 36, r: 1.7 }, TOP, 3.4, { tone: "lo", color: "ink", steps: 6 });
  attach("book.cover", L(k.ring(x + 8, 49, 3.2, TOP + 3, P, 18), { tone: "faint" }));
  box(L1, "book.pen-clip", { x: x + 53.6, y: 18, w: 2.2, d: 10, r: 0.8 }, TOP + 3.4, 0.8, { tone: "lo", color: "kraft", steps: 3, crease: "none" });
  box(L1, "book.note-yellow", { x: x + 4, y: 38, w: 10, d: 10, r: 0.6 }, TOP + 6.8, 0.6, { tone: "lo", color: "yellow", steps: 2, crease: "none", extra: `<g class="cs-mess-book" data-lift="2">${L(k.lineOnTop([x + 5.5, 41], [x + 12.5, 41], TOP + 7.4, P), { tone: "lo", free: true })}</g>` });
  box(L1, "book.note-coral", { x: x + 36, y: 38, w: 10, d: 10, r: 0.6 }, TOP + 6.8, 0.6, { tone: "lo", color: "coral", steps: 2, crease: "none" });
  box(L1, "book.note-sage", { x: x + 37, y: 13, w: 9, d: 9, r: 0.6 }, TOP + 6.8, 0.6, { tone: "lo", color: "sage", steps: 2, crease: "none" });
  ANCH.bookSpread = { x: +at([x + 25, 31, zb])[0].toFixed(1), y: +at([x + 25, 31, zb])[1].toFixed(1), corners: [[x + 3, 12], [x + 47, 12], [x + 47, 50], [x + 3, 50]].map(([a, b]) => at([a, b, zb]).map((v) => +v.toFixed(1))) };
  ANCH.hot = { ...(ANCH.hot || {}), book: hot({ x: x - 2, y: 6, w: 62, d: 50 }, TOP, TOP + 10) };
}

function rail() {
  const L1 = FRONT_LAYER;
  const x0 = -134;
  const x1 = x0 + 86;
  const y = 8;
  const barZ = TOP + 24;
  for (const [i, bx] of [x0, x1 - 5].entries()) box(L1, `rail.bracket${i}`, { x: bx, y, w: 5, d: 5, r: 1 }, TOP, 24, { tone: "lo", color: "forest", steps: 3 });
  box(L1, "rail.bar", { x: x0, y: y + 0.5, w: x1 - x0, d: 4, r: 1.5 }, barZ, 4, { tone: "lo", color: "wood", steps: 4 });
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const sx = x0 + 7 + i * 9.2;
    const tally = Array.from({ length: i + 1 }, (_, t) => `M${(sx + 1.2 + t * 0.8).toFixed(1)} ${(-(TOP + 8)).toFixed(1)}V${(-(TOP + 13)).toFixed(1)}`).join("");
    const tab = `<path class="cs-tab" data-slip="${i}" d="${rectFlat(sx + 1, TOP + 15.5, sx + 6.6, TOP + 19.2, 0.6)}"/>`;
    box(L1, `rail.slip${i}`, { x: sx, y: y + 1.5, w: 7.6, d: 1.2, r: 0.4 }, TOP + 4, 20, { tone: "lo", color: "cream", steps: 2, extra: `<g transform="${faceY(y + 2.7)}">${tab}${L(tally, { tone: "lo", free: true })}</g>` });
    box(L1, `rail.clip${i}`, { x: sx + 2, y: y + 0.6, w: 3.6, d: 3.6, r: 0.8 }, barZ + 4, 2, { tone: "lo", color: "kraft", steps: 3, crease: "none" });
    const [sx2, sy2] = at([sx + 3.8, y + 2.7, TOP + 14]);
    slots.push({ i, x: +sx2.toFixed(1), y: +sy2.toFixed(1) });
  }
  ANCH.railSlot = slots;
  cyl(L1, "rail.spike-base", x1 + 6, y + 16, 4.4, TOP, 2, { tone: "lo", color: "forest", steps: 14 });
  cyl(L1, "rail.spike", x1 + 6, y + 16, 1, TOP + 2, 16, { tone: "lo", color: "kraft", steps: 8 });
}

function laptop() {
  const L1 = FRONT_LAYER;
  const x = 54;
  const y = 18;
  box(L1, "laptop.base", { x, y: y + 2, w: 50, d: 38, r: 3 }, TOP, 3, { tone: "lo", color: "glass", steps: 5, bevel: 0.4 });
  box(L1, "laptop.keys", { x: x + 4, y: y + 6, w: 42, d: 16, r: 1.2 }, TOP + 3, 0.7, { tone: "lo", color: "sand", steps: 3, crease: "none", extra: L(Array.from({ length: 3 }, (_, i) => k.lineOnTop([x + 5.5, y + 10 + i * 4.4], [x + 44.5, y + 10 + i * 4.4], TOP + 3.7, P)).join(""), { tone: "faint", free: true }) });
  box(L1, "laptop.trackpad", { x: x + 17, y: y + 27, w: 16, d: 9, r: 1.6 }, TOP + 3, 0.5, { tone: "lo", color: "sand", steps: 4, crease: "none" });
  box(L1, "laptop.hinge", { x: x + 3, y: y + 2, w: 44, d: 3.6, r: 1.6 }, TOP + 3, 3, { tone: "lo", color: "forest", steps: 4 });
  // lid with the order dashboard drawn in its front face
  const lid = { x: x + 1, y: y, w: 48, d: 3, r: 1.2 };
  const lz = TOP + 6;
  const faceYpos = lid.y + lid.d;
  const sc = { x0: x + 4, x1: x + 45, z0: lz + 5, z1: lz + 34 };
  const JX = [0, 2.6, -2, 3.2, -2.6, 1.8];
  const rows = Array.from({ length: 6 }, (_, i) => {
    const z = sc.z1 - 9 - i * 3.9;
    return `<g class="cs-row" style="--jx:${JX[i]}px"><path class="cs-bar" d="M${sc.x0 + 3} ${-z}H${sc.x0 + 10}M${sc.x0 + 14} ${-z}H${sc.x0 + 25}M${sc.x0 + 28} ${-z}H${sc.x0 + 31}"/><circle class="cs-soft cs-tickc" cx="${sc.x1 - 4}" cy="${-z}" r="1.3"/><path class="cs-tickmark" d="M${sc.x1 - 5} ${-z}l.8 .9l1.7 -1.9"/></g>`;
  }).join("");
  const dobelZ = sc.z1 - 9 - 3 * 3.9;
  const dobel = `<g class="cs-mess-book"><path class="cs-chaos" d="${rectFlat(sc.x0 + 24, dobelZ - 1.6, sc.x1 - 8, dobelZ + 1.6, 0.8)}"/></g>`;
  const dash = `<g transform="${faceY(faceYpos)}"><path class="cs-screen" d="${rectFlat(sc.x0, sc.z0, sc.x1, sc.z1, 1.6)}"/><path class="cs-screen-dark" d="${rectFlat(sc.x0, sc.z1 - 5, sc.x1, sc.z1, 1.2)}"/>${rows}${dobel}<path class="iso-line" data-tone="lo" d="${rectFlat(sc.x0, sc.z0, sc.x1, sc.z1, 1.6)}"/><path class="cs-soft" d="M${sc.x1 - 12} ${-(sc.z0 + 2)}h8"/></g>`;
  box(L1, "laptop.lid", lid, lz, 38, { tone: "lo", color: "glass", steps: 4, bevel: 0.4, extra: dash });
  attach("laptop.lid", D([at([x + 25, faceYpos, lz + 36])], { size: 0.5, tone: "lo" }));
  box(L1, "laptop.stand", { x: x + 6, y: y + 40, w: 36, d: 2, r: 0.8 }, TOP, 1.4, { tone: "lo", color: "forest", steps: 3, crease: "none" });
  ANCH.dashRows = Array.from({ length: 6 }, (_, i) => {
    const [ax, ay] = at([(sc.x0 + sc.x1) / 2, faceYpos, sc.z1 - 9 - i * 3.9]);
    return { i, x: +ax.toFixed(1), y: +ay.toFixed(1), w: +((sc.x1 - sc.x0) * px * 0.92).toFixed(1) };
  });
}

function phone() {
  const L1 = FRONT_LAYER;
  const x = 18;
  const y = 28;
  box(L1, "phone.stand", { x: x - 4, y, w: 30, d: 16, r: 3 }, TOP, 4, { tone: "lo", color: "forest", steps: 5, bevel: 0.4 });
  const body = { x, y: y + 4, w: 22, d: 3.6, r: 3 };
  const bz = TOP + 4;
  const fy = body.y + body.d;
  const sx0 = x + 2;
  const sx1 = x + 20;
  const sz0 = bz + 4;
  const sz1 = bz + 41;
  const msgs = [[sx0 + 2, sz1 - 14, 11], [sx1 - 10, sz1 - 22, 8], [sx0 + 2, sz1 - 29, 12]].map(([mx, mz, mw], i) => `<path class="${i === 1 ? "cs-wa" : "cs-bubble"}" d="${rectFlat(mx, mz, mx + mw, mz + 5.4, 2)}"/><path class="cs-bar" d="M${mx + 1.8} ${-(mz + 2.7)}H${mx + mw - 1.8}" style="stroke:${i === 1 ? "#d9f5e3" : "#93a08a"}"/>`).join("");
  const screen = `<g transform="${faceY(fy)}"><path class="cs-screen" d="${rectFlat(sx0, sz0, sx1, sz1, 2.2)}"/><path class="cs-wa" d="${rectFlat(sx0, sz1 - 8, sx1, sz1, 1.6)}"/>${msgs}<path class="cs-phone-lit" d="${rectFlat(sx0, sz0, sx1, sz1, 2.2)}"/><path class="iso-line" data-tone="lo" d="${rectFlat(sx0, sz0, sx1, sz1, 2.2)}"/><circle class="cs-chaos cs-badge-dot" cx="${sx1 + 0.4}" cy="${-(sz1 + 0.4)}" r="3.4"/><path class="cs-bar" d="M${x + 8} ${-(bz + 2)}h6"/><circle class="iso-wire-end" cx="${x + 11}" cy="${-(bz + 42.6)}" r="0.7"/></g>`;
  box(L1, "phone.body", body, bz, 43, { tone: "lo", color: "forest", steps: 5, bevel: 0.4, extra: screen });
  const cab = k.pathOf([at([x + 11, y + 6, TOP + 4]), at([x + 12, y + 14, TOP + 0.6]), at([x + 20, y + 22, TOP]), at([x + 30, y + 22, TOP])]);
  attach("phone.body", `<path class="iso-line" data-tone="mid" d="${cab}"/>` + D([at([x + 30, y + 22, TOP])], { size: 1.1, tone: "mid" }));
  const [ax, ay] = at([(sx0 + sx1) / 2, fy, (sz0 + sz1) / 2]);
  ANCH.phoneScreen = { x: +ax.toFixed(1), y: +ay.toFixed(1), corners: [[sx0, sz1], [sx1, sz1], [sx1, sz0], [sx0, sz0]].map(([a, z]) => at([a, fy, z]).map((v) => +v.toFixed(1))) };
  const [bx, by] = at([sx1 + 0.4, fy, sz1 + 0.4]);
  ANCH.badge = { x: +bx.toFixed(1), y: +by.toFixed(1), r: +(3.4 * px).toFixed(1) };
  const pile = [[-128, 26], [-32, 54]].map(([a, b]) => at([a, b, TOP]).map((v) => +v.toFixed(1)));
  ANCH.pileZone = { corners: [at([-132, 24, TOP]), at([-30, 24, TOP]), at([-30, 56, TOP]), at([-132, 56, TOP])].map((p) => p.map((v) => +v.toFixed(1))), centre: [(pile[0][0] + pile[1][0]) / 2, (pile[0][1] + pile[1][1]) / 2].map((v) => +v.toFixed(1)) };
  ANCH.hot = { ...(ANCH.hot || {}), phone: hot({ x: x - 4, y: 26, w: 30, d: 18 }, TOP, TOP + 48) };
}

function packing() {
  const L1 = FRONT_LAYER;
  // stacked shipping boxes at the back of the return
  box(L1, "pack.box0", { x: 118, y: -88, w: 42, d: 32, r: 1 }, TOP, 22, { tone: "lo", color: "kraft", steps: 2, bevel: 0.4, extra: L(seg([139, -56, TOP], [139, -56, TOP + 22]) + k.lineOnTop([139, -88], [139, -56], TOP + 22, P), { tone: "lo" }) });
  box(L1, "pack.box1", { x: 121, y: -85, w: 36, d: 27, r: 1 }, TOP + 22, 16, { tone: "lo", color: "cream", steps: 2, bevel: 0.4 });
  box(L1, "pack.box2", { x: 124, y: -83, w: 30, d: 23, r: 1 }, TOP + 38, 12, { tone: "lo", color: "sage", steps: 2, bevel: 0.4 });
  // open box with tissue
  box(L1, "pack.openbox", { x: 118, y: -50, w: 36, d: 28, r: 1 }, TOP, 15, { tone: "lo", color: "kraft", steps: 2, bevel: 0.4, extra: L(k.planOutline(k.insetPlan({ x: 118, y: -50, w: 36, d: 28, r: 1 }, 3), TOP + 15, P, 3), { tone: "lo" }) });
  box(L1, "pack.tissue", { x: 121, y: -47, w: 30, d: 22, r: 1.6 }, TOP + 15, 0.8, { tone: "lo", color: "cream", steps: 4, crease: "none", extra: L(k.lineOnTop([124, -42], [146, -38], TOP + 15.8, P) + k.lineOnTop([124, -34], [146, -31], TOP + 15.8, P), { tone: "faint", free: true }) });
  // tape gun
  box(L1, "pack.tape-gun", { x: 158, y: -50, w: 12, d: 26, r: 4 }, TOP, 8, { tone: "lo", color: "coral", steps: 5, bevel: 0.4 });
  cyl(L1, "pack.tape-roll", 164, -44, 5.6, TOP + 8, 5, { tone: "lo", color: "kraft", steps: 16, extra: L(k.ring(164, -44, 2, TOP + 13, P, 12), { tone: "lo" }) });
  // mailer bags (stack of three)
  box(L1, "pack.bag0", { x: 120, y: -18, w: 32, d: 22, r: 1 }, TOP, 1.4, { tone: "lo", color: "sand", steps: 2, crease: "none" });
  box(L1, "pack.bag1", { x: 121, y: -17, w: 30, d: 21, r: 1 }, TOP + 1.4, 1.4, { tone: "lo", color: "cream", steps: 2, crease: "none" });
  box(L1, "pack.bag2", { x: 122, y: -16, w: 28, d: 20, r: 1 }, TOP + 2.8, 1.4, { tone: "lo", color: "sage", steps: 2, crease: "none", extra: L(k.lineOnTop([124, -13], [148, -13], TOP + 4.2, P), { tone: "lo", free: true }) });
  // parcel with a blank label panel
  box(L1, "pack.parcel", { x: 154, y: -18, w: 18, d: 20, r: 1 }, TOP, 16, { tone: "lo", color: "kraft", steps: 2, bevel: 0.4 });
  box(L1, "pack.parcel-label", { x: 157, y: -14, w: 11, d: 8, r: 0.6 }, TOP + 16, 0.5, { tone: "lo", color: "cream", steps: 2, crease: "none" });
  ANCH.parcelStack = { x: +at([163, -8, TOP + 16.5])[0].toFixed(1), y: +at([163, -8, TOP + 16.5])[1].toFixed(1) };
  // bubble-wrap roll
  cyl(L1, "pack.bubble-roll", 124, 28, 9, TOP, 22, { tone: "lo", color: "glass", steps: 22, extra: L(k.ring(124, 28, 3.4, TOP + 22, P, 14), { tone: "lo" }) });
  // label printer (the status light is the one coral dot)
  const pr = { x: 140, y: 6, w: 34, d: 44, r: 4 };
  const fy = pr.y + pr.d;
  const slot = `<g transform="${faceY(fy)}"><path class="iso-line" data-tone="lo" d="${rectFlat(pr.x + 6, TOP + 5, pr.x + 28, TOP + 8.4, 1.6)}"/><circle class="cs-light" cx="${pr.x + 29}" cy="${-(TOP + 14)}" r="1.5"/><path class="iso-line" data-tone="faint" d="${rectFlat(pr.x + 5, TOP + 11, pr.x + 20, TOP + 15, 1.2)}"/></g>`;
  box(L1, "pack.printer", pr, TOP, 18, { tone: "lo", color: "mint", steps: 5, bevel: 0.6, extra: slot });
  box(L1, "pack.printer-roller", { x: pr.x + 4, y: pr.y + 6, w: 26, d: 8, r: 3 }, TOP + 18, 4, { tone: "lo", color: "forest", steps: 6 });
  box(L1, "pack.label-strip", { x: pr.x + 8, y: fy, w: 16, d: 11, r: 0.5 }, TOP, 0.6, { tone: "lo", color: "cream", steps: 2, crease: "none", extra: L(k.lineOnTop([pr.x + 10, fy + 3.5], [pr.x + 20, fy + 3.5], TOP + 0.6, P), { tone: "lo", free: true }) });
  const [lx, ly] = at([pr.x + 16, fy + 4, TOP + 0.6]);
  ANCH.printerSlot = { x: +lx.toFixed(1), y: +ly.toFixed(1) };
  // unlabelled parcels (sticky notes) while it is a mess, shipping labels once it is sorted
  const sticky = (plan, z) => `<path class="cs-chaos" d="${k.onTop(k.roundedPlan(plan, 1), z, P, true)}"/>`;
  attach("pack.box2", `<g class="cs-mess-pack">${sticky({ x: 130, y: -76, w: 10, d: 8, r: 0.5 }, TOP + 50.2)}</g>`);
  attach("pack.openbox", `<g class="cs-mess-pack">${sticky({ x: 140, y: -34, w: 9, d: 8, r: 0.5 }, TOP + 15.2)}</g>`);
  attach("pack.parcel", `<g class="cs-mess-pack">${sticky({ x: 158, y: -6, w: 9, d: 7, r: 0.5 }, TOP + 16.2)}</g>` + `<g class="cs-clean-pack"><path class="cs-label" d="${k.onTop(k.roundedPlan({ x: 156, y: -17, w: 12, d: 6, r: 0.5 }, 1), TOP + 16.3, P, true)}"/></g>`);
  attach("pack.box0", `<g class="cs-clean-pack" transform="">${`<g transform="${faceY(-56)}"><path class="cs-label" d="${rectFlat(128, TOP + 5, 150, TOP + 15, 0.8)}"/><path class="cs-bar" d="M131 ${-(TOP + 12)}H146M131 ${-(TOP + 8.5)}H141"/></g>`}</g>`);
  ANCH.hot = { ...(ANCH.hot || {}), pack: hot({ x: 114, y: -92, w: 62, d: 146 }, TOP, TOP + 52) };
}

// ---- assemble ------------------------------------------------------------------------------------
floor();
wall();
shelf();
crates();
const mascotMarkup = mascots();
counter();
notebook();
rail();
laptop();
phone();
packing();

A.settle(R, P);
const sortLayer = (name) => R.items.filter((i) => i.layer === name).sort((a, b) => a.key - b.key);
// grouping wrappers for motion: the awning drops in as one, the phone wiggles as one
const svgOf = (i) => (i.name.startsWith("awning.") ? `<g class="cs-awn">${i.svg}</g>` : i.name === "phone.body" ? `<g data-part="phone-body">${i.svg}</g>` : i.svg);
const back = sortLayer(BACK);
const front = sortLayer(FRONT_LAYER);

ANCH.uulStand.baseline = ANCH.uulStand.y;
const [ctaX, ctaY] = at([ENDX + 40, FRONT + 10, TOP + 52]);
ANCH.ctaPoint = { x: +ctaX.toFixed(1), y: +ctaY.toFixed(1), note: "Where Uul's point aims: right of the counter, toward the S6 button" };
ANCH.viewBox = [0, 0, W, H];
ANCH.pxPerWorldUnit = +px.toFixed(3);
ANCH.counterTop = TOP;

const grain = `<filter id="cs-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feColorMatrix type="saturate" values="0"/></filter><rect class="cs-grain" width="${W}" height="${H}" filter="url(#cs-grain)"/>`;
const label =
  "An illustrated selling counter: a phone, a laptop with an order table, an order notebook and a ticket rail on the desk, a packing end with boxes and a label printer, and a shelf of local-brand goods under a striped awning. Uul and Zaff stand behind it.";
const svgInner = [
  `<defs><style>${CSS}</style></defs>`,
  `<g data-layer="back">${back.map(svgOf).join("")}</g>`,
  `<g data-layer="mascots">${mascotMarkup}</g>`,
  `<g data-layer="front">${front.map(svgOf).join("")}</g>`,
  grain,
].join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="counter-scene iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${svgInner}</svg>`;

if (CHECK) {
  // stand-alone page for scripts/lines.mjs: no mascots (their images live under /static)
  const page = k.pageHtml({
    title: "Counter scene",
    theme: "light",
    width: 940,
    body: `<style>.iso-svg path,.iso-svg circle{vector-effect:non-scaling-stroke}</style><div class="iso-stage">${svg.replace(/<g data-layer="mascots">.*?<\/g><\/g>/s, '<g data-layer="mascots"></g>')}</div>`,
  });
  writeFileSync(join(HERE, "check.html"), page);
  console.log("wrote scripts/counter-scene/check.html");
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "counter.svg"), svg);
  writeFileSync(join(OUT, "anchors.json"), JSON.stringify(ANCH, null, 1) + "\n");
  console.log(`wrote counter.svg (${(svg.length / 1024).toFixed(1)} KB raw, ${R.solids.length} solids) and anchors.json`);
}
A.auditOrExit(R, P);
