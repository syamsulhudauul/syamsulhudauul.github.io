// Authoring-time build for the Enterprise "control room" cabinet (plan section 6). Not run in CI or Pages.
//
//   node scripts/control-scene/build.mjs            write static/bisnis/enterprise/scene/control-room.svg + anchors.json
//   node scripts/control-scene/build.mjs --audit    also run the Anatomy geometry audit (exit 1 on any failure)
//   node scripts/control-scene/build.mjs --check    write a stand-alone preview page for lines.mjs
//
// A tall five-tier equipment cabinet pulls apart along z. Tier 1 holds the data sources, 2 the integration
// layer (patch panel, gateway), 3 automation and AI, 4 the dashboard, 5 the people. One conduit (the spine) runs
// through all five and telescopes open at flange pairs. The drawing carries no words: names, numbers and the
// request text are HTML laid over it from anchors.json. `--explode` (0..1) is a CSS custom property on the svg.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as A from "./kit/audit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../static/bisnis/enterprise/scene");
const CHECK = process.argv.includes("--check");

const W = 720;
const H = 900;
const AZ = 36;
const ELEV = 27;

// ---- world -------------------------------------------------------------------------------------
const PLATE = { x: -80, y: -52, w: 160, d: 104, r: 5 };
const PLINTH = { x: -90, y: -62, w: 180, d: 124, r: 7 };
const PLATE_H = 5;
const PITCH = 52; // tier plate to next tier plate
const Z1 = 14; // plinth top = tier 1 plate bottom
const OFF = 46; // explode: each tier rises by (k-1) * OFF
const SX = 60; // the spine
const SY = 34;
const zOf = (t) => Z1 + (t - 1) * PITCH; // bottom of tier t's plate (t = 6 is the roof)
const bOf = (t) => zOf(t) + PLATE_H; // floor of tier t's equipment
const TIERS = [1, 2, 3, 4, 5];
const ALL = [1, 2, 3, 4, 5, 6]; // tier 6 is the roof, lifted like a tier of its own so it never hides tier 5

const FIT = k.fitProjection(
  [...k.boxCorners(PLINTH, 0, 4), ...k.boxCorners(PLATE, zOf(6) + PLATE_H + 2 + 5 * OFF, zOf(6) + PLATE_H + 5 * OFF + 4)],
  W,
  H,
  { pad: 40, azimuth: AZ, elevation: ELEV },
);
const P = { ...FIT, origin: [FIT.origin[0] - 60, FIT.origin[1]] }; // leave the right margin for the layer labels
const at = (p) => k.iso(p, P);
const rise = (dz) => k.screenRise(dz, P);

// ---- recorder: one piece per tier so the audit replays the explode -----------------------------
const STAGGER = ["t6", "t5", "t4", "t3", "t2", "t1", "base"];
const SPRING = { stagger: 0.04, stiffness: 64, damping: 14.2, substeps: 4 };
const R = A.recorder(P, { order: STAGGER, spring: SPRING });
const moveOf = (piece) => (piece === "base" ? [0, 0, 0] : [0, 0, (+piece.slice(1) - 1) * OFF]);

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const centreOf = ({ x, y, w, d }) => [x + w / 2, y + d / 2];
const faceY = (y) => k.sideMatrix([0, y], 0, P, "left"); // local (x, -z) onto the plane y
const rectFlat = (x0, z0, x1, z1, r = 0, steps = 3) =>
  k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]), true);
const seg = (a, b) => k.segment(a, b, P);
/** a filled polygon in the plane y = yv (points are [x, z]) */
const facePoly = (yv, pts, cls) => `<path class="${cls}" d="${k.pathOf(pts.map(([x, z]) => at([x, yv, z])), true)}"/>`;
const faceLine = (yv, pts) => k.pathOf(pts.map(([x, z]) => at([x, yv, z])));

const ANCH = {};

function put(piece, name, svg, shapes, at3, ground = false) {
  R.put({ name, piece, ride: piece, move: moveOf(piece), svg, at: at3, shapes: shapes.map((s) => R.solid(s)), ground });
}
function attach(name, svg, before = false) {
  const item = R.items.find((i) => i.name === name);
  if (!item) throw new Error(`attach: no item ${name}`);
  item.svg = before ? svg + item.svg : item.svg + svg;
}
function box(piece, name, plan, z, h, { tone = "lo", color, steps = 3, bevel = 0, crease = "faint", extra = "", inner = "", ground = false } = {}) {
  const svg = S(k.slabOf(plan, z, h, P, steps, bevel), { tone, crease, className: color ? `c-${color}` : undefined, inner });
  const [cx, cy] = centreOf(plan);
  put(piece, name, svg + extra, [A.slab(plan, z, h, { name, ground }, steps)], [cx, cy, z + h / 2], ground);
}
function cyl(piece, name, cx, cy, r, z, h, { tone = "lo", color, steps = 20, bevel = 0, extra = "", ground = false } = {}) {
  const svg = S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, className: color ? `c-${color}` : undefined });
  put(piece, name, svg + extra, [A.cylinder(cx, cy, r, z, h, { name, ground })], [cx, cy, z + h / 2], ground);
}
const ringPts = (cx, cy, r, z, n) => Array.from({ length: n }, (_, i) => at([cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), z]));

// ---- frame: plinth, tier plates, posts, rails, spine ----------------------------------------------
function plinth() {
  for (const [x, y] of [[-76, -50], [76, -50], [-76, 50], [76, 50]].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P)))
    cyl("base", "stand.foot", x, y, 7, 0, 4, { tone: "lo", steps: 16, ground: true });
  box("base", "stand.plinth", PLINTH, 4, 10, {
    tone: "mid", steps: 8, bevel: 1.2, ground: true,
    extra: L(k.planOutline(k.insetPlan(PLINTH, 5), 14, P, 8), { tone: "faint" }),
  });
  attach("stand.plinth", `<path class="iso-halo" d="${k.haloOf(PLINTH, -4, 10, P)}"/>`, true);
  // blank label plate with three rule lines (the only engraved thing on the cabinet)
  const lp = { x: -26, y: 53, w: 52, d: 7, r: 1 };
  box("base", "stand.label", lp, 14, 1.2, {
    tone: "lo", steps: 3, crease: "none",
    extra: [55.2, 57, 58.8].map((y) => L(k.lineOnTop([lp.x + 5, y], [lp.x + lp.w - 5, y], 15.2, P), { tone: "lo", free: true })).join(""),
  });
  const sc = [[lp.x + 2.4, lp.y + 3.5], [lp.x + lp.w - 2.4, lp.y + 3.5]].map(([x, y]) => at([x, y, 15.2]));
  attach("stand.label", D(sc, { size: 0.5 }));
}

function frame(t) {
  const piece = `t${t}`;
  const z = zOf(t);
  const b = bOf(t);
  // underside flange (the mating half of the spine joint below)
  if (t >= 2) cyl(piece, `${piece}.under-flange`, SX, SY, 8, z - 3, 3, { tone: "lo", steps: 28, color: "mid" });
  // plate with its vent slots, inset groove and corner screws
  const slots = Array.from({ length: 6 }, (_, i) => k.planOutline({ x: -52 + i * 12, y: 46, w: 7, d: 1.6, r: 0.7 }, z + PLATE_H, P, 3)).join("");
  const screws = k.corners(PLATE, 8).map(([x, y]) => at([x, y, z + PLATE_H]));
  box(piece, `${piece}.plate`, PLATE, z, PLATE_H, {
    tone: "mid", steps: 5, bevel: 0.8, color: "plate",
    extra: L(k.planOutline(k.insetPlan(PLATE, 5), z + PLATE_H, P, 5), { tone: "faint" }) + L(slots, { tone: "faint" }) + D(screws, { size: 0.5 }),
  });
  // posts, front ones after the equipment through the depth solver
  for (const [i, [px, py]] of [[-73, -45], [73, -45], [-73, 45], [73, 45]].entries())
    cyl(piece, `${piece}.post${i}`, px, py, 3, b, PITCH - PLATE_H, {
      tone: "mid", steps: 14, color: "plate",
      extra: L(k.sideArc(px, py, 3, b + 10, P, 8) + k.sideArc(px, py, 3, b + PITCH - PLATE_H - 10, P, 8), { tone: "faint" }),
    });
  // rails: front (+y) and right (+x), ruler ticks hang from the front rail's top edge
  const rz = b + 38;
  const rf = { x: -70, y: -47, w: 140, d: 4, r: 0.8 };
  const tk = k.topTicks(-66, 66, 4, 5, -47, rz + 4, [1.4, 2.4], P, "x");
  box(piece, `${piece}.rail-back`, rf, rz, 4, { tone: "lo", steps: 2, bevel: 0.4, color: "plate", extra: L(tk.minor, { tone: "faint" }) + L(tk.major, { tone: "lo" }) });
  box(piece, `${piece}.rail-left`, { x: -75, y: -42, w: 4, d: 84, r: 0.8 }, rz, 4, { tone: "lo", steps: 2, bevel: 0.4, color: "plate" });
  // spine: collar on the plate, one conduit segment, top flange; two band seams on the conduit
  cyl(piece, `${piece}.collar`, SX, SY, 8, b, 3, {
    tone: "mid", steps: 28, color: "mid",
    extra: D(ringPts(SX, SY, 6.2, b + 3, 8), { size: 0.45 }),
  });
  const segH = zOf(t + 1) - 6 - (b + 3);
  cyl(piece, `${piece}.spine`, SX, SY, 4.5, b + 3, segH, {
    tone: "hi", steps: 22, color: "mid",
    extra: L(k.sideArc(SX, SY, 4.5, b + 3 + segH * 0.3, P, 12) + k.sideArc(SX, SY, 4.5, b + 3 + segH * 0.7, P, 12), { tone: "lo" }),
  });
  cyl(piece, `${piece}.spine-flange`, SX, SY, 8, zOf(t + 1) - 6, 3, {
    tone: "mid", steps: 28, color: "mid",
    extra: D(ringPts(SX, SY, 6.2, zOf(t + 1) - 3, 8), { size: 0.45 }),
  });
}
function roof() {
  const z = zOf(6);
  cyl("t6", "t6.roof-flange", SX, SY, 8, z - 3, 3, { tone: "lo", steps: 28, color: "mid" });
  const vents = Array.from({ length: 7 }, (_, i) => k.planOutline({ x: -60 + i * 14, y: 40, w: 8, d: 1.8, r: 0.8 }, z + PLATE_H, P, 3)).join("");
  box("t6", "t6.roof", PLATE, z, PLATE_H, {
    tone: "mid", steps: 5, bevel: 0.8, color: "plate",
    extra: L(k.planOutline(k.insetPlan(PLATE, 5), z + PLATE_H, P, 5), { tone: "faint" }) + L(vents, { tone: "faint" }) + D(k.corners(PLATE, 8).map(([x, y]) => at([x, y, z + PLATE_H])), { size: 0.5 }),
  });
}

// ---- tier 1: sources ------------------------------------------------------------------------------
function sources() {
  const b = bOf(1);
  const p = "t1";
  for (const [i, [x, y]] of [[-52, -28], [-22, -32]].entries()) {
    cyl(p, `t1.drum${i}`, x, y, 13, b, 26, {
      tone: "mid", steps: 28, color: "deep",
      extra: L(k.sideArc(x, y, 13, b + 6, P, 14) + k.sideArc(x, y, 13, b + 13, P, 14) + k.sideArc(x, y, 13, b + 20, P, 14), { tone: "lo" }),
    });
    cyl(p, `t1.drum${i}-cap`, x, y, 10.5, b + 26, 3, { tone: "mid", steps: 24, color: "cream", extra: L(k.ring(x, y, 6, b + 29, P, 24), { tone: "lo" }) });
  }
  // filing drawer: cabinet, the drawer pulled out, three sheets
  const cab = { x: -70, y: 0, w: 36, d: 22, r: 1.5 };
  const cf = [[cab.x + 3, b + 3, cab.x + cab.w - 3, b + 10], [cab.x + 3, b + 12, cab.x + cab.w - 3, b + 19]].map((r) => `<path class="iso-line" data-tone="lo" d="${rectFlat(...r, 1)}"/>`).join("");
  box(p, "t1.cabinet", cab, b, 22, { tone: "mid", steps: 3, bevel: 0.5, color: "deep", extra: `<g transform="${faceY(cab.y + cab.d)}">${cf}</g>` });
  box(p, "t1.drawer", { x: -66, y: 22, w: 28, d: 16, r: 1.5 }, b + 3, 6, { tone: "lo", steps: 3, color: "deep" });
  for (let i = 0; i < 3; i++) box(p, `t1.sheet${i}`, { x: -63 + i * 1.2, y: 24 + i * 1.5, w: 22, d: 11, r: 0.6 }, b + 9 + i * 0.8, 0.8, { tone: "lo", steps: 2, color: "cream", crease: "none" });
  // spreadsheet slab with a grid and one corner clip
  const ss = { x: -28, y: 2, w: 30, d: 22, r: 1 };
  const gz = b + 2.4;
  const grid = [8, 15, 22].map((dx) => L(k.lineOnTop([ss.x + dx, ss.y], [ss.x + dx, ss.y + ss.d], gz, P), { tone: "faint" })).join("") +
    [8, 15].map((dy) => L(k.lineOnTop([ss.x, ss.y + dy], [ss.x + ss.w, ss.y + dy], gz, P), { tone: "faint" })).join("");
  box(p, "t1.sheet-slab", ss, b, 2.4, { tone: "lo", steps: 2, color: "cream", bevel: 0.3, extra: grid });
  box(p, "t1.sheet-clip", { x: ss.x, y: ss.y, w: 6, d: 4, r: 0.6 }, gz, 1.6, { tone: "mid", steps: 2, color: "dark" });
  // API socket strip
  const sp = { x: 2, y: -30, w: 40, d: 9, r: 1.5 };
  box(p, "t1.socket-strip", sp, b, 10, { tone: "mid", steps: 3, bevel: 0.5, color: "deep" });
  for (let i = 0; i < 4; i++) cyl(p, `t1.socket${i}`, 8 + i * 9.5, -25.5, 2.4, b + 10, 1.2, { tone: "lo", steps: 14, color: "dark", extra: L(k.ring(8 + i * 9.5, -25.5, 1.3, b + 11.2, P, 12), { tone: "lo" }) });
  // three SaaS cartridges with blank labels
  for (let i = 0; i < 3; i++) {
    const c = { x: 6 + i * 12, y: 8, w: 10, d: 14, r: 1.2 };
    box(p, `t1.cartridge${i}`, c, b, 16, {
      tone: "lo", steps: 3, bevel: 0.4, color: i === 1 ? "mint" : "deep",
      extra: L(k.planOutline(k.insetPlan(c, 2), b + 16, P, 3), { tone: "faint" }) + L(k.lineOnTop([c.x, c.y + 4], [c.x + c.w, c.y + 4], b + 16, P), { tone: "lo" }),
    });
  }
  cyl(p, "t1.power-stub", 30, -40, 2.5, b, 12, { tone: "lo", steps: 14, color: "dark", extra: L(k.sideArc(30, -40, 2.5, b + 6, P, 8), { tone: "faint" }) });
}

// ---- tier 2: integration --------------------------------------------------------------------------
function integration() {
  const b = bOf(2);
  const p = "t2";
  // patch panel: 12 jacks, 6 plugs, 3 short cords
  const pp = { x: -70, y: -36, w: 60, d: 26, r: 2 };
  const jackAt = (i) => [-62 + (i % 6) * 9.6, -29 + Math.floor(i / 6) * 13];
  const jacks = Array.from({ length: 12 }, (_, i) => jackAt(i));
  box(p, "t2.patch-panel", pp, b, 6, {
    tone: "mid", steps: 3, bevel: 0.6, color: "deep",
    extra: L(jacks.map(([x, y]) => k.ring(x, y, 2.3, b + 6, P, 14)).join(""), { tone: "lo" }) + D(jacks.map(([x, y]) => at([x, y, b + 6])), { size: 0.4, tone: "lo" }),
  });
  const plugs = [0, 2, 5, 6, 9, 11];
  for (const i of plugs) cyl(p, `t2.plug${i}`, jackAt(i)[0], jackAt(i)[1], 1.6, b + 6, 7, { tone: "lo", steps: 12, color: i === 5 || i === 6 ? "gold" : "cream" });
  const tip3 = (i) => [jackAt(i)[0], jackAt(i)[1], b + 13];
  for (const [n, [a, c]] of [[0, 6], [2, 9], [5, 11]].map((pair, i) => [i, pair])) {
    const [pa, pc] = [tip3(a), tip3(c)];
    const arch = [(pa[0] + pc[0]) / 2, (pa[1] + pc[1]) / 2, b + 21];
    put("t2", `t2.cord${n}`, k.wireSvg(at(pa), at(pc), { via: [at(arch)], tone: "mid", size: 0.9 }), [A.tube([pa, arch, pc], 0.5, { name: `t2.cord${n}` })], arch);
  }
  // gateway: base, post, hinge, barrier arm, key-card reader and status lamp
  box(p, "t2.gate-base", { x: -4, y: 4, w: 34, d: 16, r: 2 }, b, 3, { tone: "mid", steps: 3, bevel: 0.4, color: "deep", extra: L(k.planOutline(k.insetPlan({ x: -4, y: 4, w: 34, d: 16, r: 2 }, 2.4), b + 3, P, 3), { tone: "faint" }) });
  cyl(p, "t2.gate-post", 22, 12, 3, b + 3, 30, { tone: "mid", steps: 14, color: "deep", extra: L(k.sideArc(22, 12, 3, b + 14, P, 8), { tone: "faint" }) });
  box(p, "t2.gate-hinge", { x: 19, y: 9, w: 6, d: 6, r: 1 }, b + 33, 7, { tone: "mid", steps: 3, color: "dark" });
  const stripes = [-10, -2, 6, 14].map((x) => L(k.lineOnTop([x, 10.8], [x, 13.2], b + 37, P), { tone: "hi" })).join("");
  box(p, "t2.gate-arm", { x: -14, y: 10.8, w: 33, d: 2.4, r: 0.6 }, b + 33, 4, { tone: "mid", steps: 2, color: "cream", extra: stripes });
  const rd = { x: -6, y: 22, w: 12, d: 10, r: 1.5 };
  box(p, "t2.reader", rd, b, 22, {
    tone: "mid", steps: 3, bevel: 0.5, color: "dark",
    extra: `<g transform="${faceY(rd.y + rd.d)}"><path class="iso-line" data-tone="mid" d="${rectFlat(rd.x + 2.5, b + 8, rd.x + rd.w - 2.5, b + 10.4, 1)}"/><path class="iso-line" data-tone="faint" d="${rectFlat(rd.x + 2, b + 13, rd.x + rd.w - 2, b + 19, 1)}"/></g>`,
  });
  cyl(p, "t2.gate-lamp", 0, 27, 1.8, b + 22, 1.4, { tone: "mid", steps: 12, color: "mint" });
  // router box with four ports
  const rt = { x: 6, y: -30, w: 24, d: 16, r: 2 };
  box(p, "t2.router", rt, b, 9, {
    tone: "mid", steps: 3, bevel: 0.5, color: "deep",
    extra: `<g transform="${faceY(rt.y + rt.d)}">${[0, 1, 2, 3].map((i) => `<path class="iso-line" data-tone="lo" d="${rectFlat(rt.x + 3 + i * 5, b + 2.5, rt.x + 6.6 + i * 5, b + 5.5, 0.6, 2)}"/>`).join("")}</g>`,
  });
  // key ring on a hook with three scope keys
  box(p, "t2.hook-post", { x: 42, y: -12, w: 3, d: 3, r: 0.6 }, b, 20, { tone: "lo", steps: 2, color: "dark" });
  box(p, "t2.hook-bar", { x: 30, y: -12, w: 15, d: 3, r: 0.6 }, b + 20, 2, { tone: "mid", steps: 2, color: "dark" });
  for (let i = 0; i < 3; i++) box(p, `t2.key${i}`, { x: 31 + i * 4, y: -12, w: 2.4, d: 1.4, r: 0.4 }, b + 8, 12, { tone: "lo", steps: 2, color: i === 1 ? "gold" : "cream", crease: "none" });
}

// ---- tier 3: automation and AI -----------------------------------------------------------------------
function automation() {
  const b = bOf(3);
  const p = "t3";
  // rotary selector: base, knurled knob with a marker, tick ring
  const sb = { x: -70, y: -38, w: 34, d: 30, r: 4 };
  const [kx, ky] = [-53, -23];
  box(p, "t3.selector-base", sb, b, 6, { tone: "mid", steps: 4, bevel: 0.5, color: "deep", extra: L(k.planOutline(k.insetPlan(sb, 2.4), b + 6, P, 4), { tone: "faint" }) });
  cyl(p, "t3.selector-knob", kx, ky, 8, b + 6, 8, {
    tone: "hi", steps: 28, bevel: 0.6, color: "cream",
    extra: L(k.knurl(kx, ky, 8, b + 6, b + 14, 28, P), { tone: "lo" }) + L(k.lineOnTop([kx, ky], [kx + 8 * Math.sin(0.9), ky - 8 * Math.cos(0.9)], b + 14, P), { tone: "hi" }) +
      D([at([kx, ky, b + 14])], { size: 0.6, tone: "hi" }),
  });
  attach("t3.selector-knob", L(k.ring(kx, ky, 12, b + 6, P, 36), { tone: "faint" }) + L(k.radialTicks(kx, ky, 12, 12, 3, b + 6, [1.4, 2.6], P, -2.2, 4.4), { tone: "lo" }), true);
  // rule-card rack: end stops and six standing cards
  const rk = { x: -30, y: -40, w: 44, d: 24, r: 2 };
  box(p, "t3.rack", rk, b, 4, { tone: "mid", steps: 3, color: "deep" });
  box(p, "t3.rack-stop-l", { x: -29, y: -38, w: 1.2, d: 20, r: 0.4 }, b + 4, 10, { tone: "lo", steps: 2, color: "dark", crease: "none" });
  box(p, "t3.rack-stop-r", { x: 12, y: -38, w: 1.2, d: 20, r: 0.4 }, b + 4, 10, { tone: "lo", steps: 2, color: "dark", crease: "none" });
  for (let i = 0; i < 6; i++)
    box(p, `t3.card${i}`, { x: -27 + i * 6.6, y: -37, w: 1.6, d: 18, r: 0.4 }, b + 4, 22, {
      tone: "lo", steps: 2, color: i === 2 ? "gold" : "cream", crease: "none",
    });
  // sealed analyst module: body, lid, window, screws, vents
  const am = { x: 22, y: -38, w: 30, d: 24, r: 3 };
  const wz = b + 22;
  box(p, "t3.analyst", am, b, 22, {
    tone: "mid", steps: 4, bevel: 0.5, color: "deep",
    extra: `<g transform="${faceY(am.y + am.d)}"><path class="iso-line" data-tone="mid" d="${rectFlat(am.x + 5, b + 8, am.x + am.w - 5, b + 18, 1.4)}"/><path class="iso-line" data-tone="faint" d="${rectFlat(am.x + 6.6, b + 9.6, am.x + am.w - 6.6, b + 16.4, 0.8)}"/>${Array.from({ length: 9 }, (_, i) => `<circle class="iso-dot" cx="${am.x + 8.5 + i * 1.7}" cy="${-(b + 13)}" r=".3"/>`).join("")}</g>` +
      D([at([am.x + 3, am.y + am.d, b + 4]), at([am.x + am.w - 3, am.y + am.d, b + 4])], { size: 0.5 }),
  });
  box(p, "t3.analyst-lid", { x: 24, y: -36, w: 26, d: 20, r: 2 }, wz, 3, {
    tone: "lo", steps: 3, bevel: 0.4, color: "mid",
    extra: L([0, 1, 2, 3].map((i) => k.planOutline({ x: 29 + i * 5, y: -30, w: 3, d: 1.4, r: 0.6 }, wz + 3, P, 3)).join(""), { tone: "faint" }),
  });
  // hand-off lever on a quadrant plate
  const qp = { x: -70, y: 6, w: 26, d: 26, r: 3 };
  box(p, "t3.quadrant", qp, b, 3, { tone: "mid", steps: 4, bevel: 0.4, color: "deep" });
  cyl(p, "t3.pivot", -66, 10, 3, b + 3, 6, { tone: "mid", steps: 14, color: "dark" });
  box(p, "t3.lever", { x: -66, y: 8.4, w: 22, d: 3.2, r: 1 }, b + 9, 3, { tone: "hi", steps: 3, color: "cream" });
  cyl(p, "t3.lever-knob", -45.4, 10, 2.2, b + 12, 5, { tone: "mid", steps: 12, color: "gold" });
  attach("t3.quadrant", L(k.radialTicks(-66, 10, 22, 6, 3, b + 3, [1.6, 3], P, Math.PI / 2, Math.PI / 2), { tone: "lo" }));
  // sorting chute: hopper over two outputs
  box(p, "t3.hopper", { x: -38, y: 6, w: 30, d: 10, r: 2 }, b, 12, { tone: "mid", steps: 3, bevel: 0.4, color: "deep" });
  box(p, "t3.chute-a", { x: -38, y: 16, w: 12, d: 14, r: 1.5 }, b, 5, { tone: "lo", steps: 3, color: "mint" });
  box(p, "t3.chute-b", { x: -18, y: 16, w: 12, d: 14, r: 1.5 }, b, 5, { tone: "lo", steps: 3, color: "deep" });
  // review tray with two case cards
  box(p, "t3.tray", { x: 4, y: 6, w: 40, d: 30, r: 3 }, b, 3, { tone: "mid", steps: 4, color: "deep", extra: L(k.planOutline({ x: 6.4, y: 8.4, w: 35.2, d: 25.2, r: 2 }, b + 3, P, 4), { tone: "faint" }) });
  box(p, "t3.case0", { x: 10, y: 12, w: 16, d: 12, r: 0.8 }, b + 3, 1, { tone: "lo", steps: 2, color: "cream", crease: "none" });
  box(p, "t3.case1", { x: 14, y: 16, w: 16, d: 12, r: 0.8 }, b + 4, 1, { tone: "lo", steps: 2, color: "cream", crease: "none", extra: L(k.lineOnTop([16, 20], [28, 20], b + 5, P), { tone: "lo", free: true }) });
}

// ---- tier 4: dashboard --------------------------------------------------------------------------------
function dashboard() {
  const b = bOf(4);
  const p = "t4";
  // monitor: foot, stand, bezel; the screen is drawn in the plane of the bezel's front
  const mb = { x: -60, y: -36, w: 26, d: 20, r: 3 };
  box(p, "t4.monitor-foot", mb, b, 3, { tone: "mid", steps: 4, color: "deep" });
  cyl(p, "t4.monitor-stand", -47, -27.5, 2.4, b + 3, 12, { tone: "mid", steps: 12, color: "deep" });
  const bz = { x: -70, y: -30, w: 46, d: 5, r: 2 };
  const fy = bz.y + bz.d;
  const z0 = b + 19;
  const bars = [0, 1, 2, 3, 4].map((i) => facePoly(fy, [[-65 + i * 7.4, z0], [-60 + i * 7.4, z0], [-60 + i * 7.4, z0 + [4, 8, 5, 10, 7][i]], [-65 + i * 7.4, z0 + [4, 8, 5, 10, 7][i]]], "cab-bar")).join("");
  const trend = L(faceLine(fy, [[-67, z0 + 15], [-58, z0 + 13], [-51, z0 + 17], [-44, z0 + 14], [-37, z0 + 18], [-27, z0 + 16]]), { tone: "lit" });
  box(p, "t4.monitor", bz, b + 15, 27, {
    tone: "mid", steps: 4, bevel: 0.6, color: "dark",
    extra: facePoly(fy, [[-67, b + 17.5], [-27, b + 17.5], [-27, b + 39.5], [-67, b + 39.5]], "cab-screen") + bars + trend,
  });
  // log printer: body, roller, paper strip with six rows, one row marked
  const pr = { x: 2, y: -36, w: 34, d: 24, r: 3 };
  box(p, "t4.printer", pr, b, 14, {
    tone: "mid", steps: 4, bevel: 0.5, color: "deep",
    extra: `<g transform="${faceY(pr.y + pr.d)}"><path class="iso-line" data-tone="mid" d="${rectFlat(pr.x + 6, b + 4, pr.x + pr.w - 6, b + 7, 1)}"/></g>` + L(k.planOutline(k.insetPlan(pr, 3), b + 14, P, 4), { tone: "faint" }),
  });
  box(p, "t4.roller", { x: 6, y: -30, w: 26, d: 6, r: 2 }, b + 14, 4, { tone: "lo", steps: 5, color: "dark" });
  const pa = { x: 8, y: -12, w: 18, d: 16, r: 0.4 };
  const rows = [3, 5.6, 8.2, 10.8, 13.4].map((dy) => L(k.lineOnTop([pa.x, pa.y + dy], [pa.x + pa.w, pa.y + dy], b + 0.8, P), { tone: "faint", free: true })).join("");
  box(p, "t4.paper", pa, b, 0.8, { tone: "lo", steps: 2, color: "cream", crease: "none", extra: rows });
  box(p, "t4.row-mark", { x: pa.x + 3, y: pa.y + 8.5, w: 8, d: 1.8, r: 0.5 }, b + 0.8, 0.4, { tone: "lo", steps: 2, color: "gold", crease: "none" });
  // instrument panel: three gauge dials and three lamps
  const ip = { x: -64, y: 6, w: 90, d: 26, r: 3 };
  box(p, "t4.panel", ip, b, 3, { tone: "mid", steps: 4, bevel: 0.5, color: "deep", extra: L(k.planOutline(k.insetPlan(ip, 2.4), b + 3, P, 4), { tone: "faint" }) });
  for (const [i, dx] of [-44, -22, 0].entries()) {
    const ang = [-0.9, 0.2, 1.1][i];
    cyl(p, `t4.dial${i}`, dx, 19, 8, b + 3, 3, {
      tone: "hi", steps: 28, bevel: 0.4, color: "cream",
      extra: L(k.radialTicks(dx, 19, 8, 12, 3, b + 6, [1.2, 2.2], P, -2.1, 4.2) + k.lineOnTop([dx, 19], [dx + 6.4 * Math.sin(ang), 19 - 6.4 * Math.cos(ang)], b + 6, P), { tone: "lo" }) + D([at([dx, 19, b + 6])], { size: 0.6, tone: "hi" }),
    });
  }
  for (const [i, lx] of [10, 17, 24].entries()) cyl(p, `t4.lamp${i}`, lx, 19, 2.2, b + 3, 2.5, { tone: "mid", steps: 12, color: i === 2 ? "gold" : "mint" });
}

// ---- tier 5: people -----------------------------------------------------------------------------------
function people() {
  const b = bOf(5);
  const p = "t5";
  const dz = b + 14;
  const top = dz + 3;
  box(p, "t5.desk-end-l", { x: -70, y: -30, w: 3, d: 22, r: 0.6 }, b, 14, { tone: "mid", steps: 2, color: "deep" });
  box(p, "t5.desk-end-r", { x: 35, y: -30, w: 3, d: 22, r: 0.6 }, b, 14, { tone: "mid", steps: 2, color: "deep" });
  box(p, "t5.desk", { x: -72, y: -30, w: 112, d: 22, r: 3 }, dz, 3, { tone: "mid", steps: 4, bevel: 0.6, color: "deep", extra: L(k.planOutline({ x: -69.6, y: -27.6, w: 107.2, d: 17.2, r: 2 }, top, P, 4), { tone: "faint" }) });
  for (let i = 0; i < 3; i++) {
    const x = -54 + i * 28;
    box(p, `t5.nameplate${i}`, { x, y: -10.6, w: 10, d: 1.6, r: 0.4 }, top, 4, { tone: "lo", steps: 2, color: "cream", crease: "none" });
    cyl(p, `t5.stool${i}-post`, x + 5, 10, 1.3, b, 12, { tone: "lo", steps: 10, color: "dark" });
    cyl(p, `t5.stool${i}-seat`, x + 5, 10, 6, b + 12, 2.4, { tone: "mid", steps: 20, bevel: 0.3, color: "mint" });
  }
  // approval tray (in and out) with a paper
  box(p, "t5.tray-in", { x: 12, y: -26, w: 18, d: 14, r: 1.5 }, top, 2.4, { tone: "mid", steps: 3, color: "deep" });
  box(p, "t5.tray-out", { x: 12, y: -26, w: 18, d: 14, r: 1.5 }, top + 2.4, 2.4, { tone: "mid", steps: 3, color: "deep", extra: L(k.planOutline({ x: 13.6, y: -24.4, w: 14.8, d: 10.8, r: 1 }, top + 4.8, P, 3), { tone: "faint" }) });
  box(p, "t5.paper", { x: 15, y: -23, w: 12, d: 8, r: 0.4 }, top + 4.8, 0.8, { tone: "lo", steps: 2, color: "cream", crease: "none" });
  // stamp: body, handle, ink pad
  box(p, "t5.stamp-body", { x: -64, y: -24, w: 8, d: 8, r: 1.5 }, top, 4, { tone: "mid", steps: 3, color: "gold" });
  cyl(p, "t5.stamp-handle", -60, -20, 1.8, top + 4, 7, { tone: "mid", steps: 12, color: "dark" });
  box(p, "t5.ink-pad", { x: -52, y: -24, w: 10, d: 8, r: 1 }, top, 1.6, { tone: "lo", steps: 3, color: "dark", crease: "none" });
  // desk lamp: its shade is the gold lamp that lights when a case arrives
  cyl(p, "t5.lamp-base", 35, -22, 4, top, 2, { tone: "mid", steps: 16, color: "dark" });
  cyl(p, "t5.lamp-arm", 35, -22, 1, top + 2, 16, { tone: "lo", steps: 8, color: "dark" });
  cyl(p, "t5.lamp-shade", 35, -22, 5, top + 18, 5, { tone: "mid", steps: 18, color: "gold", extra: L(k.ring(35, -22, 3, top + 23, P, 14), { tone: "lo" }) });
  // two folders
  box(p, "t5.folder0", { x: -38, y: -28, w: 14, d: 10, r: 0.8 }, top, 1.6, { tone: "lo", steps: 2, color: "cream", crease: "none" });
  box(p, "t5.folder1", { x: -37, y: -27, w: 14, d: 10, r: 0.8 }, top + 1.6, 1.6, { tone: "lo", steps: 2, color: "mint", crease: "none", extra: L(k.lineOnTop([-34, -22], [-26, -22], top + 3.2, P), { tone: "lo", free: true }) });
}

// ---- assemble ---------------------------------------------------------------------------------------
plinth();
for (const t of TIERS) frame(t);
roof();
sources();
integration();
automation();
dashboard();
people();

A.settle(R, P);
// one group per tier, bottom to top: the page moves seven groups, not 164. Within a tier the settled order stands;
// the audit below proves that tier-major order is still a valid painter's order at rest and in every explode frame.
const tierOf = (it) => (it.piece === "base" ? 0 : +it.piece.slice(1));
R.items.sort((a, b) => tierOf(a) - tierOf(b) || a.key - b.key);
R.items.forEach((it, i) => { it.key = i; });

// anchors: viewBox units, assembled positions; add explodeOffset[k] (screen units) for the apart state
const bounds = (pts) => {
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
const r1 = (n) => +n.toFixed(1);
ANCH.viewBox = [0, 0, W, H];
ANCH.explodeOffset = Object.fromEntries(ALL.map((t) => [t, r1(rise((t - 1) * OFF))]));
ANCH.layer = {};
ANCH.label = {};
for (const t of TIERS) {
  const z0 = zOf(t);
  const z1 = zOf(t + 1);
  const box8 = k.boxCorners(PLATE, z0, z1).map(at);
  const bb = bounds(box8);
  const right = Math.max(...box8.map((q) => q[0]));
  const mid = at([PLATE.x + PLATE.w, PLATE.y + PLATE.d, (z0 + z1) / 2]);
  ANCH.layer[t] = { rect: { x: r1(bb.x), y: r1(bb.y), w: r1(bb.w), h: r1(bb.h) }, edge: { x: r1(mid[0]), y: r1(mid[1]) } };
  ANCH.label[t] = { x: r1(right + 28), y: r1(mid[1]) };
}
ANCH.spine = Array.from({ length: 6 }, (_, i) => {
  const q = at([SX, SY, i === 0 ? bOf(1) : zOf(i + 1) - 4]);
  return { x: r1(q[0]), y: r1(q[1]), tier: Math.min(i + 1, 5) };
});
const gq = at([22, 12, bOf(2) + 38]);
ANCH.stop = Object.fromEntries(TIERS.map((t) => { const q = at([SX, SY, bOf(t) + 14]); return [t, { x: r1(q[0]), y: r1(q[1]), tier: t }]; }));
ANCH.gate = { x: r1(gq[0]), y: r1(gq[1]), tier: 2 };
ANCH.tokenStart = { x: r1(gq[0]), y: r1(gq[1] - 40), tier: 2 };
ANCH.tokenPark = { x: r1(at([SX, SY, zOf(6) + 12])[0]), y: r1(at([SX, SY, zOf(6) + 12])[1]), tier: 5 };
const lr = at([2 + 3, -12, bOf(4) + 0.8]);
ANCH.logRow = { x: r1(lr[0]), y: r1(lr[1]), tier: 4 };
const at5 = at([20, -20, bOf(5) + 17 + 4.8]);
ANCH.approveTray = { x: r1(at5[0]), y: r1(at5[1]), tier: 5 };
const dl = at([35, -22, bOf(5) + 20]);
ANCH.deskLamp = { x: r1(dl[0]), y: r1(dl[1]), tier: 5 };
const fl = at([PLINTH.x - 10, PLINTH.y + PLINTH.d / 2 + 30, 14]);
ANCH.wannStand = { x: r1(fl[0] - 190), y: r1(fl[1] + 38), note: "floor ellipse centre, left of the plinth" };
ANCH.wannHold = { x: r1(fl[0] - 190), y: r1(fl[1] - 120), note: "centre of the cupped gloves, about" };
ANCH.pxPerWorldUnit = r1(k.screenRise(1, P) * 1.15);
ANCH.tiers = { OFF, PITCH, Z1, PLATE_H };

// ---- svg ----------------------------------------------------------------------------------------------
const mix = (a, b, t) => {
  const [r1_, g1, b1] = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const [r2, g2, b2] = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const h = (v) => Math.round(v).toString(16).padStart(2, "0");
  return `#${h(r1_ + (r2 - r1_) * t)}${h(g1 + (g2 - g1) * t)}${h(b1 + (b2 - b1) * t)}`;
};
// colour classes re-tone one solid: a four-shade ramp (dark to light) plus top and paper
const COLORS = {
  deep: ["#2a6850", "#327a5e", "#3b8c6b", "#459f7a", "#6bc3a0", "#368066"],
  mid: ["#2a5c47", "#31694f", "#397860", "#428770", "#5ca58a", "#34705a"],
  cream: ["#c9c2a8", "#d8d2b9", "#e6e0cb", "#f1ecd9", "#fbf8ef", "#e4dec8"],
  gold: ["#b48a3b", "#cc9f4c", "#e2b85e", "#f1c97a", "#f8dc9b", "#e0b45b"],
  mint: ["#5d9772", "#6fab85", "#85bf9a", "#9fd2b1", "#c4e8d1", "#80b995"],
  plate: ["#10302a", "#143629", "#193f30", "#1f4a38", "#2c6350", "#17392c"],
  dark: ["#10261c", "#142d21", "#193627", "#1f4130", "#2e5a45", "#16301f"],
};
const colorCss = Object.entries(COLORS)
  .map(([n, [s0, s1, s2, s3, top, paper]]) => `.c-${n}{--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3};--anatomy-top:${top};--anatomy-paper:${paper}}`)
  .join("\n");
const KIT_CSS = k.ISO_CSS.split("\n")
  .filter((l) => /^\.iso-(fill|solid|shade|top|halo|line|wire-end|dots|face-text|svg)/.test(l) && !/data-(flow|dotted|dashed)|pulse/.test(l))
  .join("\n");
const dyCss = ALL.map((t) => `.tier${t}{transform:translateY(calc(var(--explode,0)*${-ANCH.explodeOffset[t]}px + var(--lift${t},0px)))}`).join("\n");
const CSS = `
${KIT_CSS}
.control-scene{--explode:0;--anatomy-paper:#2b6049;--anatomy-face:#2b6049;--anatomy-weight:.7px;
--anatomy-hi:rgba(251,248,239,.9);--anatomy-mid:rgba(251,248,239,.62);--anatomy-lo:rgba(251,248,239,.5);--anatomy-faint:rgba(251,248,239,.22);--anatomy-lit:#f5d38b;
--anatomy-dot:#fbf8ef;--anatomy-halo:#06140d;--anatomy-halo-opacity:.55;
--anatomy-shade-0:${COLORS.deep[0]};--anatomy-shade-1:${COLORS.deep[1]};--anatomy-shade-2:${COLORS.deep[2]};--anatomy-shade-3:${COLORS.deep[3]};--anatomy-top:${COLORS.deep[4]}}
${colorCss}
.c-deep,.c-mid,.c-cream,.c-gold,.c-mint,.c-dark{}
.cab-screen{fill:#0f2a1f;stroke:var(--anatomy-lo);stroke-width:.6px;vector-effect:non-scaling-stroke}
.cab-bar{fill:#a2d5b3;opacity:.9}
.iso-dot{fill:var(--anatomy-dot);opacity:.5}
.control-scene .iso-line[data-tone="lit"]{stroke:#f5d38b;stroke-width:1px}
${dyCss}
@media (prefers-reduced-motion:reduce){.control-scene *{transition:none!important}}
`;
const body = ALL.concat(0).sort((a, b) => a - b).map((t) => `<g class="tier${t}">${R.items.filter((i) => tierOf(i) === t).map((i) => `<g data-part="${i.name}">${i.svg}</g>`).join("")}</g>`).join("");
const label =
  "An illustrated five-tier equipment cabinet: data sources at the bottom, then the integration layer with a gateway, automation and AI, a dashboard, and people at the top, with one conduit running through every tier.";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="control-scene iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><defs><style>${CSS}</style></defs>${body}</svg>`;

if (CHECK) {
  const page = k.pageHtml({ title: "Control room", theme: "dark", width: 760, body: `<style>.iso-svg path,.iso-svg circle{vector-effect:non-scaling-stroke}body{background:#17382b}</style><div class="iso-stage">${svg}</div>` });
  writeFileSync(join(HERE, "check.html"), page);
  console.log("wrote scripts/control-scene/check.html");
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "control-room.svg"), svg);
  writeFileSync(join(OUT, "anchors.json"), JSON.stringify(ANCH, null, 1) + "\n");
  console.log(`wrote control-room.svg (${(svg.length / 1024).toFixed(1)} KB raw, ${R.solids.length} solids) and anchors.json`);
}
A.auditOrExit(R, P);
