// Authoring-time build for the CV desk scene (plans/cv/SITE_PLAN.md sections 6 and 7). Not run in CI or Pages.
//
//   node scripts/desk-scene/build.mjs            write static/cv/scene/desk-base.svg, desk-props.svg and anchors.json
//   node scripts/desk-scene/build.mjs --audit    also run the Anatomy geometry audit (exit 1 on any failure)
//   node scripts/desk-scene/build.mjs --check    write scripts/desk-scene/check.html (no mascots) for the line check
//
// A developer's desk, drawn as a real object: an L-shaped desk on a floor tile, a back wall with a window and a
// three-board shelf, a monitor with five blank project tiles, a keyboard, a phone, a lamp. Every sign is blank.
// The drawing is static; anchors.json carries the registration points the later steps animate against.
// desk-base.svg is the room and the desk (inlined in the hero); desk-props.svg is everything that arrives later
// (monitor, shelf contents, phone, desk set). Both share one painter's order, solved together.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import * as A from "./kit/audit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../static/cv/scene");
const CHECK = process.argv.includes("--check");

const W = 760;
const H = 570;
const AZ = 56;
const ELEV = 30;
const TOP = 74; // desk top surface
const WALL_Y = -148; // front face of the back wall
const UUL_X = -70;
const LAMP = { x: 244, y: -34 };
const GRO = { x: 190, y: -52, w: 14, d: 9 };
const ZAFF_X = -176;

// ---- world -------------------------------------------------------------------------------------
const PLATE = { x: -300, y: -160, w: 600, d: 330, r: 14 };
const DESK_RING = [[-215, -60], [255, -60], [255, 55], [-145, 55], [-145, 140], [-215, 140]];
const FRONT = 55; // y of the main run's front face
const RETURN_FRONT = 140;

const FIT = k.fitProjection(
  [...k.boxCorners(PLATE, -14, 0), ...k.boxCorners({ x: -280, y: -156, w: 560, d: 8 }, 0, 262)],
  W,
  H,
  { pad: 14, azimuth: AZ, elevation: ELEV },
);
const P = FIT;
const at = (p) => k.iso(p, P);
const px = P.scale * Math.sqrt(1.6); // screen px per world unit across the view
const r1 = (v) => +v.toFixed(1);

// ---- tones: a cool-neutral four-shade ramp (plan 6.1, trap 1) ----------------------------------
const mix = (a, b, t) => {
  const [r1_, g1, b1] = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const [r2, g2, b2] = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const h = (v) => Math.round(v).toString(16).padStart(2, "0");
  return `#${h(r1_ + (r2 - r1_) * t)}${h(g1 + (g2 - g1) * t)}${h(b1 + (b2 - b1) * t)}`;
};
const COLORS = {
  paper: "#eef2f7",
  wall: "#e6ebf3",
  floor: "#dde4ee",
  rug: "#e3d0b8", // warm rug
  top: "#ead6b4", // desk top, light oak
  sand: "#efe0cb", // warm colour block on the wall
  clay: "#d98e6b",
  cork: "#d9bc92",
  notecoral: "#f2a58f",
  notemint: "#bfe0d0",
  body: "#dfe5ee", // desk carcass
  steel: "#aab5c4",
  graphite: "#3a4458",
  slate: "#566277",
  navy: "#2c3a5c",
  teal: "#6fa7ad",
  sky: "#9fb9e0",
  blue: "#3f7de0",
  ash: "#cfd7e2",
  glass: "#d7e6f2",
  white: "#fbfcfe",
  leaf: "#7fb59a",
  pot: "#c5cfdc",
  lamp: "#f0b955",
  note: "#f3c95f",
  ink: "#394456",
};
const ramp = (base) => ({
  s0: mix(base, "#1c2a45", 0.2),
  s1: mix(base, "#1c2a45", 0.13),
  s2: mix(base, "#1c2a45", 0.06),
  s3: base,
  top: mix(base, "#ffffff", 0.5),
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
.desk-scene{--anatomy-paper:#f7f9fc;--anatomy-face:#ffffff;--anatomy-weight:.6px;--anatomy-ease:cubic-bezier(.22,1,.36,1);
--anatomy-hi:#44506a;--anatomy-mid:#8e9bb0;--anatomy-lo:#b9c3d2;--anatomy-faint:#dbe2ec;--anatomy-lit:#1f5fd1;--anatomy-lit-top:#5b93ea;--anatomy-lit-shade:#2f6fda;
--anatomy-dot:#44506a;--anatomy-halo:#6c7a92;--anatomy-halo-opacity:.28;
--anatomy-shade-0:${ramp(COLORS.paper).s0};--anatomy-shade-1:${ramp(COLORS.paper).s1};--anatomy-shade-2:${ramp(COLORS.paper).s2};--anatomy-shade-3:${ramp(COLORS.paper).s3};--anatomy-top:${ramp(COLORS.paper).top}}
${colorCss}
.desk-scene .iso-edge{stroke:var(--anatomy-lo)}
.desk-scene .iso-crease{stroke:var(--anatomy-faint)}
.dk-screen{fill:#f1f5fc}.dk-bar{fill:none;stroke:var(--anatomy-mid);stroke-width:1.1px;stroke-linecap:round;vector-effect:non-scaling-stroke}
.dk-soft{fill:none;stroke:var(--anatomy-faint);stroke-width:1px;stroke-linecap:round;vector-effect:non-scaling-stroke}
.dk-tile{fill:#fff;stroke:var(--anatomy-lo);stroke-width:.6px;vector-effect:non-scaling-stroke}
.dk-tile-glow{fill:#e6eefb;stroke:var(--anatomy-lit);stroke-width:1px;vector-effect:non-scaling-stroke;opacity:0}
.dk-accent{fill:var(--anatomy-lit)}.dk-accent2{fill:#6fa7ad}.dk-accent3{fill:#9fb9e0}.dk-accent4{fill:#566277}.dk-accent5{fill:#2c3a5c}
.dk-ao{fill:none;stroke:#1c2a45;stroke-width:7px;stroke-linecap:butt;opacity:.16;filter:blur(4px);transform:translateY(-3px)}
.dk-glow-lamp{fill:#f0b955;opacity:.42;filter:blur(10px)}
.dk-cord{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.dk-grain{mix-blend-mode:multiply;opacity:.04;pointer-events:none}
.dk-phone-lit{fill:#e6eefb;opacity:0}
.dk-call{fill:#1f8f5f}
.dk-led{fill:var(--anatomy-lit)}
[data-slot]{transform-box:fill-box;transform-origin:50% 100%}
`;

// ---- drawing helpers ---------------------------------------------------------------------------
const R = A.recorder(P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const centreOf = ({ x, y, w, d }) => [x + w / 2, y + d / 2];
const faceY = (y) => k.sideMatrix([0, y], 0, P, "left"); // maps local (x, -z) onto the plane y
const faceX = (x) => k.sideMatrix([x, 0], 0, P, "right"); // maps local (y, -z) onto the plane x
const seg = (a, b) => k.segment(a, b, P);
const rectFlat = (x0, z0, x1, z1, r = 0, steps = 4) => k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]), true);

// layers and files: "back" sits behind the mascots, "front" in front of them; base ships first, props arrive later
const items = []; // { name, layer, file }
function put(file, layer, name, svg, shapes, at3, ground = false) {
  R.put({ name, piece: layer, layer, file, svg, at: at3, shapes: shapes.map((s) => R.solid(s)), ground });
}
function attach(name, svg, before = false) {
  const item = R.items.find((i) => i.name === name);
  if (!item) throw new Error(`attach: no item ${name}`);
  item.svg = before ? svg + item.svg : item.svg + svg;
}
let FILE = "base";
let LAYER = "back";
function box(name, plan, z, h, { tone = "lo", color, steps = 3, bevel = 0, crease = "faint", extra = "", inner = "", lit = false, ground = false } = {}) {
  const svg = S(k.slabOf(plan, z, h, P, steps, bevel), { tone, crease, className: color ? `c-${color}` : undefined, inner, lit });
  const [cx, cy] = centreOf(plan);
  put(FILE, LAYER, name, svg + extra, [A.slab(plan, z, h, { name, ground }, steps)], [cx, cy, z + h / 2], ground);
}
function cyl(name, cx, cy, r, z, h, { tone = "lo", color, steps = 20, bevel = 0, extra = "", inner = "", owner } = {}) {
  const svg = S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, className: color ? `c-${color}` : undefined, inner });
  put(FILE, LAYER, name, svg + extra, [A.cylinder(cx, cy, r, z, h, { name, owner })], [cx, cy, z + h / 2]);
}
function ball(name, c, r, color, owner) {
  put(FILE, LAYER, name, S(G.sphereOf(c, r, P, { steps: 36 }), { tone: "lo", className: `c-${color}` }), [A.ball(c, r, { name, owner })], c);
}
// the centre of a ball of radius r2 that rests against a ball (c, r) in direction dir
const against = (c, r, dir, r2) => {
  const n = Math.hypot(...dir);
  return c.map((v, i) => v + (dir[i] / n) * (r + r2));
};
function prismL(name, ring, z, h, { tone = "lo", color, crease = "faint", extra = "", inner = "", ground = false } = {}) {
  const svg = S(k.extrude(ring, z, h, P, { convex: false }), { tone, crease, className: color ? `c-${color}` : undefined, inner });
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  put(FILE, LAYER, name, svg + extra, [A.extruded(ring, z, h, { name, ground })], [cx, cy, z + h / 2], ground);
}
const insetRing = (ring, by) => {
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.map(([x, y]) => [x + (x < cx ? by : -by), y + (y < cy ? by : -by)]);
};
const layer = (file, name) => {
  FILE = file;
  LAYER = name;
};

// ---- BASE / BACK: floor tile, wall, window, rug ------------------------------------------------
function floor() {
  layer("base", "back");
  const halo = `<path class="iso-halo" d="${k.haloOf(PLATE, -10, 10, P)}"/>`;
  const feet = k.corners(PLATE, 26).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) {
    cyl("stand.foot-flange", x, y, 8, -14, 1.6, { tone: "lo", color: "steel" });
    cyl("stand.foot", x, y, 6, -12.4, 2.4, { tone: "lo", color: "graphite" });
  }
  const screws = k.corners(PLATE, 10);
  const plateExtra =
    L(k.planOutline(k.insetPlan(PLATE, 6), 0, P, 8), { tone: "faint" }) +
    L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 14)).join(""), { tone: "lo" }) +
    D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 });
  box("stand.plate", PLATE, -10, 10, { tone: "lo", color: "floor", steps: 8, bevel: 1.6, ground: true, extra: plateExtra });
  attach("stand.plate", halo, true);
}
function wall() {
  layer("base", "back");
  box("wall", { x: -292, y: -156, w: 584, d: 8, r: 1 }, 0, 256, { tone: "lo", color: "wall", steps: 2 });
  // warm colour block behind the two mascots, and a cork board with pinned sheets and notes
  box("wall.block", { x: -184, y: WALL_Y, w: 246, d: 0.8, r: 8 }, 64, 150, { tone: "lo", color: "sand", steps: 6, crease: "none" });
  const bf = WALL_Y + 0.8;
  box("wall.cork", { x: -150, y: bf, w: 86, d: 1.2, r: 1.4 }, 134, 62, { tone: "lo", color: "cork", steps: 3, bevel: 0.3 });
  const cf = bf + 1.2;
  const paper = (name, x, z, w, h, sketch) => box(name, { x, y: cf, w, d: 0.5, r: 0.3 }, z, h, { tone: "lo", color: "white", steps: 2, crease: "none", extra: `<g transform="${faceY(cf + 0.5)}">${sketch}</g>` });
  paper("wall.sheet0", -144, 140, 26, 36, `<path class="iso-line" data-tone="mid" d="${rectFlat(-140, 160, -132, 170, 1)}M-132 ${-165}H-128${rectFlat(-128, 160, -122, 170, 1)}"/>`);
  paper("wall.sheet1", -112, 150, 28, 38, L("M-108 -182H-88M-108 -177H-92M-108 -172H-90", { tone: "faint", free: true }));
  box("wall.note0", { x: -80, y: cf, w: 11, d: 0.4, r: 0.4 }, 168, 11, { tone: "lo", color: "note", steps: 2, crease: "none" });
  box("wall.note1", { x: -84, y: cf, w: 11, d: 0.4, r: 0.4 }, 150, 11, { tone: "lo", color: "notecoral", steps: 2, crease: "none" });
  box("wall.note2", { x: -144, y: cf, w: 10, d: 0.4, r: 0.4 }, 179, 10, { tone: "lo", color: "notemint", steps: 2, crease: "none" });
  // panel seams: each runs the full height from the skirting top to the wall top, edge to edge
  const seams = [-195, -98, -1, 96, 193].map((x) => seg([x, WALL_Y, 10], [x, WALL_Y, 256])).join("");
  attach("wall", `<g>${L(seams, { tone: "faint" })}</g>`);
  // a double socket plate beside the shelf, two sockets as rings with a pin dot each
  box("wall.socket", { x: 268, y: WALL_Y, w: 14, d: 1.4, r: 1.2 }, 92, 13, { tone: "lo", color: "white", steps: 3, bevel: 0.3, extra: `<g transform="${faceY(WALL_Y + 1.4)}"><circle class="iso-line" data-tone="mid" cx="275" cy="${-96.2}" r="2.2"/><circle class="iso-line" data-tone="mid" cx="275" cy="${-100.8}" r="2.2"/></g>` });
  box("wall.skirting", { x: -292, y: WALL_Y, w: 584, d: 2.4, r: 0.6 }, 0, 10, { tone: "lo", color: "white", steps: 2, bevel: 0.4 });
  // window: sill, four frame bars, one pane (blank sky), mullions that end on the frame
  const wx = -272;
  const ww = 82;
  const wz0 = 110;
  const wz1 = 206;
  box("window.sill", { x: wx - 4, y: WALL_Y, w: ww + 8, d: 7, r: 1 }, wz0 - 3, 3, { tone: "lo", color: "white", steps: 2, bevel: 0.4 });
  box("window.frame-bottom", { x: wx, y: WALL_Y, w: ww, d: 3, r: 0.4 }, wz0, 5, { tone: "lo", color: "white", steps: 2 });
  box("window.frame-top", { x: wx, y: WALL_Y, w: ww, d: 3, r: 0.4 }, wz1 - 5, 5, { tone: "lo", color: "white", steps: 2 });
  box("window.frame-left", { x: wx, y: WALL_Y, w: 5, d: 3, r: 0.4 }, wz0 + 5, wz1 - wz0 - 10, { tone: "lo", color: "white", steps: 2 });
  box("window.frame-right", { x: wx + ww - 5, y: WALL_Y, w: 5, d: 3, r: 0.4 }, wz0 + 5, wz1 - wz0 - 10, { tone: "lo", color: "white", steps: 2 });
  const mx = wx + ww / 2;
  // four panes round a cross of mullions; every piece touches its neighbours and none overlaps
  const xl = [wx + 5, mx - 1.1];
  const xr = [mx + 1.1, wx + ww - 5];
  const zlo = [wz0 + 5, wz0 + 52];
  const zhi = [wz0 + 54.2, wz1 - 5];
  box("window.mullion-v", { x: mx - 1.1, y: WALL_Y, w: 2.2, d: 3, r: 0.3 }, wz0 + 5, wz1 - wz0 - 10, { tone: "lo", color: "white", steps: 2 });
  for (const [name, xs] of [["l", xl], ["r", xr]]) {
    box(`window.mullion-h${name}`, { x: xs[0], y: WALL_Y, w: xs[1] - xs[0], d: 3, r: 0.3 }, wz0 + 52, 2.2, { tone: "lo", color: "white", steps: 2 });
    for (const [row, zs] of [["lo", zlo], ["hi", zhi]]) box(`window.pane-${name}${row}`, { x: xs[0], y: WALL_Y, w: xs[1] - xs[0], d: 1.2, r: 0 }, zs[0], zs[1] - zs[0], { tone: "lo", color: "glass", steps: 2, crease: "none" });
  }
  // a soft light patch from the window on the wall
  const [gx, gy] = at([wx + ww / 2, WALL_Y, wz0 - 10]);
  attach("wall", `<ellipse cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(40 * px).toFixed(1)}" ry="${(14 * px).toFixed(1)}" fill="#ffffff" opacity=".5" style="filter:blur(10px)"/>`);
  // rug under the desk
  box("rug", { x: -150, y: -140, w: 330, d: 230, r: 8 }, 0, 0.4, { tone: "lo", color: "rug", steps: 6, crease: "none", extra: L(k.planOutline(k.insetPlan({ x: -150, y: -140, w: 330, d: 230, r: 8 }, 7), 0.4, P, 6), { tone: "faint" }) });
}
function chair() {
  layer("base", "back");
  // seen from the front only the top of the backrest rises above the desk and behind Uul; the base and column sit below the desk line
  const cy = -108;
  // line the chair up behind Uul on screen: solve the x at depth cy that projects where Uul's x (at the desk's far edge) does
  const target = at([UUL_X, -60, 0])[0];
  let cx = UUL_X;
  for (let i = 0; i < 6; i++) cx += target - at([cx, cy, 0])[0] > 0 ? (target - at([cx, cy, 0])[0]) / P.scale / 0.8 : (target - at([cx, cy, 0])[0]) / P.scale / 0.8;
  box("chair.seat", { x: cx - 24, y: cy - 27, w: 48, d: 44, r: 9 }, 40, 6, { tone: "lo", color: "slate", steps: 6, bevel: 0.5 });
  for (const [i, dx] of [-16, 12].entries()) box(`chair.post${i}`, { x: cx + dx, y: cy - 27, w: 4, d: 4, r: 0.8 }, 46, 18, { tone: "lo", color: "graphite", steps: 3 });
  box("chair.back", { x: cx - 24, y: cy - 28, w: 48, d: 6, r: 4 }, 64, 34, { tone: "lo", color: "steel", steps: 5, bevel: 0.5 });
  cyl("chair.column", cx, cy - 4, 2.4, 0, 40, { tone: "lo", color: "steel", steps: 12 });
}

// ---- BASE / FRONT: the L-shaped desk ------------------------------------------------------------
function desk() {
  layer("base", "front");
  const top = DESK_RING;
  // carcass first: legs, pedestals, drawers; then the top slab
  const leg = (name, x, y) => box(name, { x, y, w: 6, d: 6, r: 1 }, 0, TOP - 4, { tone: "lo", color: "steel", steps: 3 });
  leg("desk.leg-return-l", -213, 134);
  leg("desk.leg-return-r", -151, 134);
  const pedestal = (name, x0, drawerCount = 3) => {
    const plan = { x: x0, y: -58, w: 88, d: 110, r: 2 };
    const fy = plan.y + plan.d;
    const dh = (TOP - 4 - 6) / drawerCount;
    const faces = Array.from({ length: drawerCount }, (_, i) => {
      const z0 = 6 + i * dh + 2;
      return `<path class="iso-line" data-tone="lo" d="${rectFlat(x0 + 5, z0, x0 + 83, z0 + dh - 4, 1.4)}"/>`;
    }).join("");
    box(name, plan, 0, TOP - 4, { tone: "lo", color: "body", steps: 3, bevel: 0.4, extra: `<g transform="${faceY(fy)}">${faces}</g>` });
    for (let i = 0; i < drawerCount; i++) {
      const hz = 6 + i * dh + dh / 2 - 0.5;
      box(`${name}.handle${i}`, { x: x0 + 34, y: fy, w: 20, d: 2.2, r: 1 }, hz, 2.4, { tone: "lo", color: "steel", steps: 3, bevel: 0.3 });
    }
    return fy;
  };
  pedestal("desk.pedestal-r", 167);
  pedestal("desk.pedestal-l", -213);
  box("desk.label", { x: 197, y: 52, w: 28, d: 0.9, r: 0.3 }, 54, 5, { tone: "lo", color: "white", steps: 2, crease: "none" });
  // the top, an L: one slab, bevelled edge, grommet hole, a ruler strip let into the front edge
  const gro = { ...GRO, r: 3.5 };
  const topLines =
    L(k.onTop(insetRing(top, 5), TOP, P, true), { tone: "faint" }) +
    "";
  prismL("desk.top", top, TOP - 4, 4, { tone: "lo", color: "top", extra: topLines });
  // the halo under the whole L, and a soft occlusion line along the far edge that darkens the mascots where they meet the desk
  const ao = k.pathOf([at([-215, -60, TOP]), at([255, -60, TOP])]);
  attach("desk.top", `<path class="iso-halo" d="${k.pathOf(top.map(([x, y]) => at([x, y, 0])), true)}"/><path class="dk-ao" d="${ao}"/>`, true);
  // front-edge details
  box("desk.edge-trim", { x: -143, y: FRONT, w: 396, d: 1.6, r: 0.4 }, TOP - 3, 3, { tone: "lo", color: "steel", steps: 2, crease: "none" });
  const strip = { x: 150, y: FRONT - 9, w: 98, d: 6, r: 1 };
  box("desk.ruler", strip, TOP, 0.6, { tone: "lo", color: "white", steps: 3, crease: "none" });
  const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 5, strip.y + 0.4, TOP + 0.6, [1.8, 3.2], P);
  attach("desk.ruler", L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }));
  // grommet cap (the leads end on its sides)
  box("desk.grommet", { x: gro.x - 1.5, y: gro.y - 1.5, w: gro.w + 3, d: gro.d + 3, r: 4.5 }, TOP, 2.4, { tone: "lo", color: "graphite", steps: 5, crease: "none", extra: L(k.planOutline(gro, TOP + 2.4, P, 5), { tone: "lo" }) });
  // desk mat under the keyboard and mouse
  box("desk.mat", { x: 34, y: 4, w: 130, d: 44, r: 4 }, TOP, 0.7, { tone: "lo", color: "graphite", steps: 5, crease: "none", extra: L(k.planOutline(k.insetPlan({ x: 34, y: 4, w: 130, d: 44, r: 4 }, 2.4), TOP + 0.7, P, 5), { tone: "faint" }) });
}

// ---- PROPS / FRONT: monitor, keyboard, mouse, desk set, phone, lamp ------------------------------
const ANCH = {};
function monitor() {
  layer("props", "front");
  const cx = 92;
  box("monitor.foot", { x: cx - 24, y: -38, w: 48, d: 24, r: 5 }, TOP, 2.4, { tone: "lo", color: "graphite", steps: 5, bevel: 0.4 });
  box("monitor.neck", { x: cx - 5, y: -30, w: 10, d: 7, r: 1.4 }, TOP + 2.4, 20, { tone: "lo", color: "steel", steps: 3 });
  const pz = TOP + 22.4;
  const ph = 64;
  const plan = { x: cx - 56, y: -26, w: 112, d: 5.5, r: 2 };
  const fy = plan.y + plan.d;
  // blank project tiles on the screen, in the plane of the bezel front
  const sx0 = cx - 51;
  const sx1 = cx + 51;
  const sz0 = pz + 5;
  const sz1 = pz + ph - 5;
  const tiles = [];
  const rows = [
    { z0: sz1 - 33, z1: sz1 - 15, n: 3 },
    { z0: sz0 + 2, z1: sz0 + 18, n: 2 },
  ];
  let ti = 0;
  const gap = 3;
  for (const row of rows) {
    const tw = (sx1 - sx0 - 8 - gap * (row.n - 1)) / row.n;
    for (let i = 0; i < row.n; i++) {
      const x0 = sx0 + 4 + i * (tw + gap);
      const x1 = x0 + tw;
      const accent = `dk-accent${ti === 0 ? "" : ti + 1}`;
      tiles.push(
        `<g data-tile="${ti}"><path class="dk-tile-glow" d="${rectFlat(x0 - 1, row.z0 - 1, x1 + 1, row.z1 + 1, 2)}"/><path class="dk-tile" d="${rectFlat(x0, row.z0, x1, row.z1, 1.6)}"/><path class="${accent}" d="${rectFlat(x0 + 2, row.z1 - 5, x0 + 2 + (tw - 4) * 0.5, row.z1 - 2.4, 0.8)}"/><path class="dk-bar" d="M${x0 + 3} ${-(row.z0 + 7)}H${x1 - 3}M${x0 + 3} ${-(row.z0 + 3.6)}H${x0 + (x1 - x0) * 0.62}"/></g>`,
      );
      const [ax, ay] = at([(x0 + x1) / 2, fy, (row.z0 + row.z1) / 2]);
      (ANCH.tile ||= []).push({ i: ti, x: r1(ax), y: r1(ay), corners: [[x0, row.z1], [x1, row.z1], [x1, row.z0], [x0, row.z0]].map(([a, z]) => at([a, fy, z]).map(r1)) });
      ti++;
    }
  }
  const header = `<path class="dk-accent" d="${rectFlat(sx0 + 4, sz1 - 9, sx0 + 8, sz1 - 5.4, 0.8)}"/><path class="dk-accent3" d="${rectFlat(sx0 + 10, sz1 - 9, sx0 + 14, sz1 - 5.4, 0.8)}"/><path class="dk-bar" d="M${sx0 + 20} ${-(sz1 - 7.2)}H${sx0 + 52}"/>`;
  const screen = `<g transform="${faceY(fy)}"><path class="dk-screen" d="${rectFlat(sx0, sz0, sx1, sz1, 2)}"/>${header}${tiles.join("")}<path class="iso-line" data-tone="lo" d="${rectFlat(sx0, sz0, sx1, sz1, 2)}"/></g>`;
  box("monitor.panel", plan, pz, ph, { tone: "lo", color: "graphite", steps: 4, bevel: 0.5, extra: screen });
  attach("monitor.panel", D([at([cx + 48, fy, pz + 2.4])], { size: 0.8, tone: "hi" }));
  const [mx, my] = at([cx, fy, pz + ph / 2]);
  ANCH.monitorScreen = { x: r1(mx), y: r1(my), corners: [[sx0, sz1], [sx1, sz1], [sx1, sz0], [sx0, sz0]].map(([a, z]) => at([a, fy, z]).map(r1)) };
  box("monitor.vesa", { x: cx - 14, y: -30.4, w: 28, d: 4.4, r: 1.4 }, pz + ph / 2 - 14, 28, { tone: "lo", color: "steel", steps: 3, crease: "none" });
}
function keyboard() {
  layer("props", "front");
  const KB = { x: 46, y: 15, w: 96, d: 30, r: 3 };
  const kz = TOP + 0.7;
  box("keyboard.case", KB, kz, 2.4, { tone: "lo", color: "white", steps: 4, bevel: 0.4 });
  const deck = k.insetPlan(KB, 2.6);
  const zt = kz + 2.4;
  const rows = 4;
  const rowY = (i) => deck.y + 1.2 + i * ((deck.d - 2.4) / rows);
  const lines = [];
  for (let i = 0; i <= rows; i++) lines.push(k.lineOnTop([deck.x + 0.6, rowY(i)], [deck.x + deck.w - 0.6, rowY(i)], zt, P));
  for (let i = 0; i < rows - 1; i++) {
    const y0 = rowY(i);
    const y1 = rowY(i + 1);
    for (let c = 1; c < 14; c++) lines.push(k.lineOnTop([deck.x + 0.6 + c * ((deck.w - 1.2) / 14) + (i % 2) * 2, y0], [deck.x + 0.6 + c * ((deck.w - 1.2) / 14) + (i % 2) * 2, y1], zt, P));
  }
  const bar = rowY(rows - 1);
  lines.push(k.lineOnTop([deck.x + 22, bar], [deck.x + 22, rowY(rows)], zt, P), k.lineOnTop([deck.x + deck.w - 22, bar], [deck.x + deck.w - 22, rowY(rows)], zt, P));
  attach("keyboard.case", L(k.planOutline(deck, zt, P, 3), { tone: "lo" }) + L(lines.join(""), { tone: "faint" }));
  box("keyboard.foot0", { x: KB.x + 6, y: KB.y + KB.d, w: 10, d: 1.4, r: 0.5 }, kz, 1.4, { tone: "lo", color: "steel", steps: 2, crease: "none" });
  box("keyboard.foot1", { x: KB.x + KB.w - 16, y: KB.y + KB.d, w: 10, d: 1.4, r: 0.5 }, kz, 1.4, { tone: "lo", color: "steel", steps: 2, crease: "none" });
  const mouse = { x: 150, y: 22, w: 10, d: 16, r: 4.4 };
  box("mouse", mouse, kz, 4.4, { tone: "lo", color: "white", steps: 6, bevel: 0.6, extra: L(k.lineOnTop([mouse.x + 5, mouse.y + 1.2], [mouse.x + 5, mouse.y + 8], kz + 4.4, P) + k.lineOnTop([mouse.x + 1.2, mouse.y + 8], [mouse.x + 8.8, mouse.y + 8], kz + 4.4, P), { tone: "lo" }) });
}
function deskSet() {
  layer("props", "front");
  // mug on a coaster, left of the keyboard (Uul's side)
  cyl("coaster", -60, 30, 8, TOP, 0.8, { tone: "lo", color: "steel", steps: 20 });
  cyl("mug", -60, 30, 5.6, TOP + 0.8, 9.4, { tone: "lo", color: "clay", steps: 20, bevel: 0.5, extra: L(k.ring(-60, 30, 4.4, TOP + 10.2, P, 16), { tone: "mid" }) + L(k.sideArc(-60, 30, 5.6, TOP + 4.5, P, 18), { tone: "faint" }) });
  box("mug.handle", { x: -54.6, y: 28.4, w: 4.6, d: 3.2, r: 1.4 }, TOP + 3.4, 4.8, { tone: "lo", color: "clay", steps: 4, crease: "none" });
  // pen pot and three pens on the return
  const pot = { x: -154, y: 68 };
  cyl("pot", pot.x, pot.y, 5, TOP, 10, { tone: "lo", color: "teal", steps: 18, bevel: 0.4, extra: L(k.ring(pot.x, pot.y, 3.8, TOP + 10, P, 14), { tone: "lo" }) });
  [[-2, -1, 12, "navy"], [1.4, 1.6, 15, "blue"], [-0.4, 2.2, 10, "note"]].forEach(([dx, dy, hh, col], i) => cyl(`pot.pen${i}`, pot.x + dx, pot.y + dy, 0.9, TOP + 10, hh, { tone: "lo", color: col, steps: 8 }));
  // notebook with a ribbon on the return
  const nb = { x: -209, y: 92, w: 44, d: 34, r: 2 };
  box("notebook.cover", nb, TOP, 2.6, { tone: "lo", color: "navy", steps: 4, bevel: 0.4, extra: L(k.planOutline(k.insetPlan(nb, 4), TOP + 2.6, P, 3), { tone: "faint" }) });
  box("notebook.block", { x: nb.x + 2, y: nb.y + 2, w: nb.w - 4, d: nb.d - 4, r: 1.4 }, TOP + 2.6, 2.4, { tone: "lo", color: "white", steps: 3 });
  box("notebook.ribbon", { x: nb.x + 30, y: nb.y + nb.d - 10, w: 2.4, d: 14, r: 0.4 }, TOP + 5, 0.5, { tone: "lo", color: "note", steps: 2, crease: "none" });
  // left page: a few lines of notes; right page: a sketch of two boxes joined by a line, each box on its own page edge
  const zp = TOP + 5;
  const pg = (x0) => ({ x: x0, y: nb.y + 5, w: 17, d: 24 });
  const lp = pg(nb.x + 5);
  const rp = pg(nb.x + 23);
  attach("notebook.block", L([6, 11, 16, 21].map((dy) => k.lineOnTop([lp.x + 2, nb.y + dy], [lp.x + 14, nb.y + dy], zp, P)).join(""), { tone: "faint", free: true }) +
    L(k.planOutline({ x: rp.x + 1, y: rp.y + 2, w: 6, d: 5, r: 0.8 }, zp, P, 3) + k.planOutline({ x: rp.x + 10, y: rp.y + 2, w: 6, d: 5, r: 0.8 }, zp, P, 3) + k.planOutline({ x: rp.x + 5, y: rp.y + 13, w: 7, d: 6, r: 1.2 }, zp, P, 3) +
      k.lineOnTop([rp.x + 7, rp.y + 4.5], [rp.x + 10, rp.y + 4.5], zp, P) + k.lineOnTop([rp.x + 4, rp.y + 7], [rp.x + 8.5, rp.y + 13], zp, P) + k.lineOnTop([rp.x + 13, rp.y + 7], [rp.x + 8.5, rp.y + 13], zp, P), { tone: "mid" }));
  // sticky notes beside the mug, and a small succulent on the main run between the monitor and the lamp
  box("sticky0", { x: -98, y: 22, w: 9, d: 9, r: 0.5 }, TOP, 0.6, { tone: "lo", color: "note", steps: 2, crease: "none" });
  box("sticky1", { x: -96, y: 34, w: 9, d: 9, r: 0.5 }, TOP, 0.6, { tone: "lo", color: "notecoral", steps: 2, crease: "none" });
  cyl("succulent.pot", 158, -40, 6, TOP, 7, { tone: "lo", color: "clay", steps: 16, bevel: 0.4, owner: "succulent" });
  const s0 = [158, -40, TOP + 7 + 5];
  ball("succulent.leaves0", s0, 5, "leaf", "succulent");
  ball("succulent.leaves1", against(s0, 5, [-0.8, 0.3, 0.5], 3.6), 3.6, "leaf", "succulent");
  ball("succulent.leaves2", against(s0, 5, [0.8, 0.2, 0.55], 3.2), 3.2, "leaf", "succulent");
  // headphones on a stand, right end of the desk behind the lamp
  const hp = { x: 236, y: 30 };
  cyl("headphones.base", hp.x, hp.y, 7, TOP, 1.6, { tone: "lo", color: "graphite", steps: 18 });
  cyl("headphones.post", hp.x, hp.y, 1.4, TOP + 1.6, 25.4, { tone: "lo", color: "steel", steps: 10 });
  cyl("headphones.cup-l", hp.x - 7.4, hp.y, 4.4, TOP + 18, 9, { tone: "lo", color: "graphite", steps: 14 });
  cyl("headphones.cup-r", hp.x + 7.4, hp.y, 4.4, TOP + 18, 9, { tone: "lo", color: "graphite", steps: 14 });
  box("headphones.band", { x: hp.x - 7.4, y: hp.y - 1.4, w: 14.8, d: 2.8, r: 1.2 }, TOP + 27, 2.2, { tone: "lo", color: "slate", steps: 4 });
}
function lamp() {
  layer("props", "front");
  const lx = LAMP.x;
  const ly = LAMP.y;
  cyl("lamp.base", lx, ly, 9, TOP, 2.2, { tone: "lo", color: "graphite", steps: 22, bevel: 0.4 });
  cyl("lamp.post", lx, ly, 1.5, TOP + 2.2, 44, { tone: "lo", color: "steel", steps: 10 });
  cyl("lamp.joint", lx, ly, 2.6, TOP + 46.2, 3, { tone: "lo", color: "graphite", steps: 12 });
  box("lamp.arm", { x: lx - 24, y: ly - 1.6, w: 26, d: 3.2, r: 1.2 }, TOP + 49.2, 2.6, { tone: "lo", color: "steel", steps: 3 });
  cyl("lamp.shade", lx - 22, ly, 8, TOP + 41.6, 7.6, { tone: "lo", color: "graphite", steps: 22, bevel: 0.5, extra: L(k.sideArc(lx - 22, ly, 8, TOP + 44.4, P, 16), { tone: "faint" }) });
  cyl("lamp.bulb", lx - 22, ly, 4, TOP + 40, 1.6, { tone: "lo", color: "lamp", steps: 14 });
  // the warm pool of light on the desk is its own flat item, so the audit sees a shape that matches what is drawn
  const [gx, gy] = at([lx - 22, ly + 2, TOP + 0.05]);
  const pool = { x: lx - 22 - 26, y: ly - 11, w: 52, d: 26, r: 12 };
  put("props", "front", "lamp.glow", `<ellipse class="dk-glow-lamp" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(26 * px).toFixed(1)}" ry="${(11 * px).toFixed(1)}"/>`, [A.slab(pool, TOP, 0.05, { name: "lamp.glow" }, 6)], [lx - 22, ly, TOP + 0.05]);
  ANCH.lamp = { x: r1(gx), y: r1(gy) };
}
function phone() {
  layer("props", "front");
  const x = 172;
  const y = -2;
  box("phone.dock", { x: x - 5, y, w: 34, d: 18, r: 3 }, TOP, 3.4, { tone: "lo", color: "graphite", steps: 5, bevel: 0.4 });
  const body = { x, y: y + 5, w: 24, d: 3.6, r: 3 };
  const bz = TOP + 3.4;
  const fy = body.y + body.d;
  const sx0 = x + 2;
  const sx1 = x + 22;
  const sz0 = bz + 4;
  const sz1 = bz + 42;
  const rows = [[sx0 + 2.4, sz1 - 14, 12], [sx1 - 12.4, sz1 - 22, 10], [sx0 + 2.4, sz1 - 30, 13]]
    .map(([mx, mz, mw], i) => `<path class="${i === 1 ? "dk-accent" : "dk-tile"}" d="${rectFlat(mx, mz, mx + mw, mz + 5.4, 2)}"/><path class="dk-bar" d="M${mx + 1.8} ${-(mz + 2.7)}H${mx + mw - 1.8}" style="stroke:${i === 1 ? "#e6eefb" : "#8e9bb0"}"/>`)
    .join("");
  const screen = `<g transform="${faceY(fy)}"><path class="dk-screen" d="${rectFlat(sx0, sz0, sx1, sz1, 2.4)}"/><path class="dk-call" d="${rectFlat(sx0, sz1 - 8, sx1, sz1, 1.6)}"/>${rows}<path class="dk-phone-lit" d="${rectFlat(sx0, sz0, sx1, sz1, 2.4)}"/><path class="iso-line" data-tone="lo" d="${rectFlat(sx0, sz0, sx1, sz1, 2.4)}"/><path class="dk-bar" d="M${x + 9} ${-(bz + 2)}h6"/></g>`;
  box("phone.body", body, bz, 44, { tone: "lo", color: "graphite", steps: 5, bevel: 0.4, extra: screen });
  attach("phone.body", D([at([x + 12, fy, bz + 42.8])], { size: 0.55, tone: "hi" }));
  box("phone.puck", { x: x + 34, y: y + 4, w: 14, d: 14, r: 7 }, TOP, 1.4, { tone: "lo", color: "white", steps: 12, bevel: 0.3 });
  const [ax, ay] = at([(sx0 + sx1) / 2, fy, (sz0 + sz1) / 2]);
  ANCH.phoneScreen = { x: r1(ax), y: r1(ay), corners: [[sx0, sz1], [sx1, sz1], [sx1, sz0], [sx0, sz0]].map(([a, z]) => at([a, fy, z]).map(r1)) };
  const [gx, gy] = at([(sx0 + sx1) / 2, fy, sz1 - 4]);
  ANCH.phoneGlow = { x: r1(gx), y: r1(gy), w: r1((sx1 - sx0) * px), h: r1(8 * px) };
}
function cables() {
  layer("props", "front");
  // two leads lie on the desk and end on the sides of the grommet cap; each starts on the side of its device
  const capX = GRO.x - 1.5 + GRO.w + 3; // the cap's right face
  const capY = GRO.y - 1.5 + GRO.d + 3; // the cap's front face
  const z = TOP + 1.25;
  const cord = (name, pts) => {
    const q = pts.map((p) => at(p));
    const tubes = R.route(name, pts, 0.7, { limp: true, piece: "front", ends: [true, true] });
    R.put({ name, piece: "front", layer: "front", file: "props", svg: `<path class="dk-cord" d="${k.pathOf(q)}"/>`, at: pts[Math.floor(pts.length / 2)], bias: 0.2, shapes: tubes });
  };
  // leave the base radially (a short first leg), then run to the cap
  const tx = capX;
  const ty = GRO.y + GRO.d / 2;
  const dl = Math.hypot(tx - LAMP.x, ty - LAMP.y);
  const ux = (tx - LAMP.x) / dl;
  const uy = (ty - LAMP.y) / dl;
  const [sx, sy] = [LAMP.x + ux * 9, LAMP.y + uy * 9];
  cord("cord.lamp", [[sx, sy, z], [sx + ux * 7, sy + uy * 7, z], [capX + 12, ty, z], [capX, ty, z]]);
  // phone lead: from the dock's back face (the dock is at x 167..201, y -2..16) to the cap's front face
  cord("cord.phone", [[186, -2, z], [186, -24, z], [197, -30, z], [197, capY, z]]);
}

// ---- PROPS / BACK: the wall shelf and what is on it ------------------------------------------------
function shelf() {
  layer("props", "back");
  const x0 = 150;
  const w = 142;
  const zs = [150, 190, 230];
  const y0 = WALL_Y;
  zs.forEach((z, i) => {
    box(`shelf.board${i}`, { x: x0, y: y0, w, d: 22, r: 1.2 }, z, 4, { tone: "lo", color: "ash", steps: 3, bevel: 0.5, extra: L(k.lineOnTop([x0 + 2, y0 + 20], [x0 + w - 2, y0 + 20], z + 4, P), { tone: "faint" }) });
    for (const [j, bx] of [x0 + 12, x0 + w - 17].entries()) {
      box(`shelf.bracket${i}${j}`, { x: bx, y: y0, w: 5, d: 15, r: 0.8 }, z - 12, 12, { tone: "lo", color: "steel", steps: 2 });
      attach(`shelf.bracket${i}${j}`, D([at([bx + 2.5, y0 + 15, z - 4])], { size: 0.5 }));
    }
  });
  const zb = (i) => zs[i] + 4;
  const y = y0 + 4;
  // board 0: four book spines (blank) and a plant
  const spines = [[0, 8, 30, "navy"], [9, 7, 24, "teal"], [17, 9, 28, "slate"], [27, 6, 21, "sky"]];
  for (const [i, [dx, bw, bh, col]] of spines.entries()) {
    box(`books.spine${i}`, { x: x0 + 22 + dx, y, w: bw, d: 15, r: 0.6 }, zb(0), bh, { tone: "lo", color: col, steps: 2, extra: `<g transform="${faceY(y + 15)}"><path class="iso-line" data-tone="faint" d="M${x0 + 22 + dx + 1} ${-(zb(0) + bh - 5)}H${x0 + 22 + dx + bw - 1}M${x0 + 22 + dx + 1} ${-(zb(0) + 5)}H${x0 + 22 + dx + bw - 1}"/></g>` });
  }
  cyl("plant.pot", x0 + 98, y + 8, 7, zb(0), 11, { tone: "lo", color: "pot", steps: 18, bevel: 0.4, owner: "plant", extra: L(k.sideArc(x0 + 98, y + 8, 7, zb(0) + 8, P, 14), { tone: "faint" }) });
  const l0 = [x0 + 98, y + 8, zb(0) + 11 + 6.6];
  ball("plant.leaves0", l0, 6.6, "leaf", "plant");
  ball("plant.leaves1", against(l0, 6.6, [-0.35, 0.1, 0.93], 4.6), 4.6, "leaf", "plant");
  ball("plant.leaves2", against(l0, 6.6, [0.9, 0.1, 0.35], 4.2), 4.2, "leaf", "plant");
  ball("plant.leaves3", against(l0, 6.6, [-0.9, 0.2, 0.3], 3.8), 3.8, "leaf", "plant");
  box("books.stack", { x: x0 + 58, y: y + 2, w: 26, d: 13, r: 0.8 }, zb(0), 5, { tone: "lo", color: "sky", steps: 2 });
  box("books.stack2", { x: x0 + 61, y: y + 3, w: 21, d: 11, r: 0.8 }, zb(0) + 5, 4, { tone: "lo", color: "teal", steps: 2 });
  // board 1: three storage boxes with blank label plates, a small server-rack toy
  for (const [i, bx] of [x0 + 8, x0 + 30, x0 + 52].entries()) {
    const fy = y + 15;
    box(`box${i}`, { x: bx, y, w: 20, d: 15, r: 1.4 }, zb(1), 16, { tone: "lo", color: i === 1 ? "sky" : "white", steps: 3, bevel: 0.4 });
    box(`box${i}.label`, { x: bx + 5, y: fy, w: 10, d: 0.8, r: 0.3 }, zb(1) + 7, 5, { tone: "lo", color: "paper", steps: 2, crease: "none" });
  }
  const rack = { x: x0 + 84, y: y + 1, w: 24, d: 14, r: 1.4 };
  box("rack.case", rack, zb(1), 30, {
    tone: "lo", color: "graphite", steps: 3, bevel: 0.4,
    extra: `<g transform="${faceY(rack.y + rack.d)}">${[0, 1, 2].map((i) => `<path class="iso-line" data-tone="lo" d="${rectFlat(rack.x + 3, zb(1) + 5 + i * 8.4, rack.x + rack.w - 3, zb(1) + 9.6 + i * 8.4, 0.8)}"/><circle class="dk-led" cx="${rack.x + rack.w - 6}" cy="${-(zb(1) + 7.3 + i * 8.4)}" r="0.9"/>`).join("")}</g>`,
  });
  box("rack.top", { x: rack.x + 3, y: rack.y + 3, w: rack.w - 6, d: rack.d - 6, r: 0.8 }, zb(1) + 30, 2, { tone: "lo", color: "steel", steps: 2, crease: "none" });
  // board 2: five binders with year ticks on their spines, a globe, a bookend
  const binderX = x0 + 8;
  for (let i = 0; i < 5; i++) {
    const bw = 7;
    const bx = binderX + i * (bw + 0.6);
    const ticks = Array.from({ length: i + 1 }, (_, t) => `M${bx + 1.6 + t * 1.1} ${-(zb(2) + 6)}V${-(zb(2) + 12)}`).join("");
    box(`binder${i}`, { x: bx, y, w: bw, d: 15, r: 0.6 }, zb(2), 26 - (i % 2) * 2, { tone: "lo", color: ["navy", "slate", "teal", "navy", "sky"][i], steps: 2, extra: `<g transform="${faceY(y + 15)}"><path class="iso-line" data-tone="faint" d="${ticks}"/></g>` });
  }
  box("bookend", { x: binderX + 5 * 7.6, y, w: 3, d: 15, r: 0.5 }, zb(2), 20, { tone: "lo", color: "steel", steps: 2 });
  cyl("globe.stand", x0 + 94, y + 8, 5, zb(2), 2, { tone: "lo", color: "graphite", steps: 16 });
  cyl("globe.stem", x0 + 94, y + 8, 1, zb(2) + 2, 5, { tone: "lo", color: "steel", steps: 8 });
  ball("globe.ball", [x0 + 94, y + 8, zb(2) + 14], 7, "sky");
  ANCH.shelfBoard = zs.map((z, i) => ({ i, corners: [[x0, z + 4], [x0 + w, z + 4]].map(([a, zz]) => at([a, y0 + 22, zz]).map(r1) ), y: r1(at([x0 + w / 2, y0 + 22, z + 4])[1]), x: r1(at([x0 + w / 2, y0 + 22, z + 4])[0]) }));
  ANCH.binderRow = { x: r1(at([binderX + 18, y + 15, zb(2) + 10])[0]), y: r1(at([binderX + 18, y + 15, zb(2) + 10])[1]) };
}
function floorStuff() {
  layer("props", "front");
  // a floor plant and a bin, right of the desk (front layer: they stand nearer than the pedestal)
  const px_ = 276;
  const py_ = 112;
  cyl("floorplant.pot", px_, py_, 11, 0, 20, { tone: "lo", color: "pot", steps: 22, bevel: 0.5, owner: "floorplant", extra: L(k.sideArc(px_, py_, 11, 14, P, 18), { tone: "faint" }) });
  const f0 = [px_, py_, 20 + 10.4];
  const f1 = against(f0, 10.4, [-0.4, 0.15, 0.9], 7.6);
  ball("floorplant.leaves0", f0, 10.4, "leaf", "floorplant");
  ball("floorplant.leaves1", f1, 7.6, "leaf", "floorplant");
  ball("floorplant.leaves2", against(f1, 7.6, [0.45, -0.1, 0.89], 5.4), 5.4, "leaf", "floorplant");
}

// ---- MASCOT SLOTS: Uul and Zaff behind the desk, waist crops, no motion -----------------------------
const POSES = {
  uul: { idle: { src: "/static/cv/art/uul-idle-waist.webp", w: 276, h: 216, head: 147 } },
  zaff: { idle: { src: "/static/cv/art/zaff-idle-waist.webp", w: 704, h: 300, head: 144.4, body: [240, 465] } },
};
// the desk's far edge on screen: y of the top-back edge at world x
const edgeY = (x) => at([x, -60, TOP])[1];
function mascots() {
  const place = (who, wx, headWorld, bodyPx) => {
    const pose = POSES[who].idle;
    const s = (headWorld * px) / pose.head; // screen px per image px
    const w = pose.w * s;
    const h = pose.h * s;
    const [sx] = at([wx, -60, TOP]);
    const left = sx - w / 2;
    const [b0, b1] = bodyPx ?? [0, pose.w];
    // the bottom must sit below the desk's far edge across the whole visible body, so the desk top covers it
    const bottom = Math.max(edgeY(wx + ((b0 - pose.w / 2) * s) / px), edgeY(wx + ((b1 - pose.w / 2) * s) / px), edgeY(wx)) + 5;
    return { who, s, w, h, x: left, y: bottom - h, cx: sx, bottom };
  };
  const uul = place("uul", UUL_X, 100);
  const zaff = place("zaff", ZAFF_X, 0.6 * 100, POSES.zaff.idle.body); // Zaff's head is 0.6 x Uul's width (plan 8.1)
  const out = [];
  for (const m of [zaff, uul]) { // Zaff first: Uul stands in front of him
    const p = POSES[m.who].idle;
    ANCH[`${m.who}Stand`] = { x: r1(m.cx), y: r1(m.bottom), w: r1(m.w), h: r1(m.h), left: r1(m.x), top: r1(m.y) };
    out.push(`<g data-slot="${m.who}"><image data-pose="idle" href="${p.src}" x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" width="${m.w.toFixed(1)}" height="${m.h.toFixed(1)}" preserveAspectRatio="none"/></g>`);
  }
  ANCH.uulSeat = { x: ANCH.uulStand.x, y: ANCH.uulStand.y };
  ANCH.zaffStand = { x: ANCH.zaffStand.x, y: ANCH.zaffStand.y, w: ANCH.zaffStand.w, h: ANCH.zaffStand.h, left: ANCH.zaffStand.left, top: ANCH.zaffStand.top };
  return out.join("");
}

// ---- assemble ------------------------------------------------------------------------------------
floor();
wall();
chair();
desk();
monitor();
keyboard();
deskSet();
lamp();
phone();
cables();
shelf();
floorStuff();
const mascotMarkup = mascots();

A.settle(R, P);
const sorted = (file, name) => R.items.filter((i) => i.file === file && i.layer === name).sort((a, b) => a.key - b.key);
// beat groups for the stage: monitor (beat 1), shelf by board (beat 2), phone and its lead (beat 3)
const propOf = (name) => {
  if (name.startsWith("monitor.")) return ["monitor"];
  if (name.startsWith("phone.") || name === "cord.phone") return ["phone"];
  const board = /^shelf\.(?:board|bracket)(\d)/.exec(name)?.[1] ?? (/^(books|plant)\b/.test(name) ? "0" : /^(box\d|rack)/.test(name) ? "1" : /^(binder|bookend|globe)/.test(name) ? "2" : null);
  return board === null ? null : ["shelf", board];
};
const svgOf = (i) => {
  const g = propOf(i.name);
  const body = i.name === "phone.body" ? `<g data-part="phone-body">${i.svg}</g>` : i.svg;
  return g ? `<g data-prop="${g[0]}"${g[1] ? ` data-board="${g[1]}"` : ""}>${body}</g>` : body;
};

const [ctaX, ctaY] = at([190, 40, TOP + 30]);
ANCH.ctaPoint = { x: r1(ctaX), y: r1(ctaY), note: "Where Uul's point aims: right of the monitor, toward the phone" };
ANCH.viewBox = [0, 0, W, H];
ANCH.pxPerWorldUnit = +px.toFixed(3);
ANCH.deskTop = TOP;

// 4% grain shared by the vector desk and the clay mascots (plan 6.1 trap 2): it is applied as a filter to the whole
// scene so it only lands on painted pixels. Mix of the source (96%) and a grey noise clipped to the source alpha (8%).
const grain = `<filter id="dk-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1" result="gray"/><feComposite in="gray" in2="SourceAlpha" operator="in" result="g"/><feComposite in="SourceGraphic" in2="g" operator="arithmetic" k1="0" k2=".96" k3=".08" k4="0"/></filter>`;
const label =
  "Illustration: Uul at a developer's desk with Zaff beside him. The desk has a monitor with project tiles, a keyboard, a phone and a lamp, and a wall shelf with books, boxes and binders.";
const layers = (files, hideMascots = false) => {
  const group = (name) => files.flatMap((f) => sorted(f, name)).map(svgOf).join("");
  return `<g filter="url(#dk-grain)"><g data-layer="back">${group("back")}</g><g data-layer="mascots"${hideMascots ? ' style="display:none"' : ""}>${mascotMarkup}</g><g data-layer="front">${group("front")}</g></g>`;
};
const svgTag = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" class="desk-scene iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet"><defs><style>${CSS}</style>${grain}</defs>${inner}</svg>`;
const baseFile = svgTag(layers(["base"]));
const propsInner = `<g data-layer="back">${sorted("props", "back").map(svgOf).join("")}</g><g data-layer="front">${sorted("props", "front").map(svgOf).join("")}</g>`;
const propsFile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${propsInner}</svg>`;

if (CHECK) {
  // stand-alone page for scripts/lines.mjs: base and props together, no mascots (their images live under /static)
  const page = k.pageHtml({
    title: "Desk scene",
    theme: "light",
    width: 940,
    body: `<style>.iso-svg path,.iso-svg circle{vector-effect:non-scaling-stroke}</style><div class="iso-stage desk-stage">${svgTag(layers(["base", "props"], true))}</div>`,
  });
  writeFileSync(join(HERE, "check.html"), page);
  console.log("wrote scripts/desk-scene/check.html");
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "desk-base.svg"), baseFile);
  writeFileSync(join(OUT, "desk-props.svg"), propsFile);
  writeFileSync(join(OUT, "anchors.json"), JSON.stringify(ANCH, null, 1) + "\n");
  const kb = (t) => (t.length / 1024).toFixed(1);
  console.log(`wrote desk-base.svg (${kb(baseFile)} KB raw), desk-props.svg (${kb(propsFile)} KB raw), anchors.json; ${R.solids.length} solids`);
}
A.auditOrExit(R, P);

