// Authoring-time: renders the hero poster (assembled cabinet, WebP) and the Open Graph image (JPEG) from control-room.svg.
//   make build && python3 -m http.server 8090 -d dist &      (any static server on dist/)
//   node scripts/control-scene/poster.mjs [--base http://localhost:8090]
// The page is rendered by headless Chrome (scripts/shot.mjs), then encoded with cwebp. Not run in CI.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const SCENE = join(ROOT, "static/bisnis/enterprise/scene");
const DIST_TMP = join(ROOT, "dist/_t");
const base = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:8090";
const svg = readFileSync(join(SCENE, "control-room.svg"), "utf8");
mkdirSync(DIST_TMP, { recursive: true });

const font = `@font-face{font-family:"Instrument Sans";src:url("/bisnis/enterprise/fonts/instrument-sans-latin.woff2") format("woff2");font-weight:500 700}`;
// crop rectangle in scene viewBox units: room on the left for Wann, the assembled cabinet at the right
const CROP = { x: -120, y: 330, w: 640, h: 560 };
const PW = 960;
const PH = 840;
const k = PW / CROP.w;
writeFileSync(
  join(DIST_TMP, "poster.html"),
  `<!doctype html><meta charset=utf-8><style>${font}body{margin:0;background:#17382b}#p{position:relative;width:${PW}px;height:${PH}px;overflow:hidden;background:#17382b}#p svg{position:absolute;left:${-CROP.x * k}px;top:${-CROP.y * k}px;width:${720 * k}px;height:${900 * k}px}</style><div id=p>${svg}</div>`,
);
const png = join(DIST_TMP, "poster.png");
execFileSync("node", [join(ROOT, "scripts/shot.mjs"), "--url", `${base}/_t/poster.html`, "--out", png, "--w", String(PW), "--h", String(PH), "--sel", "#p"], { stdio: "inherit" });
execFileSync("cwebp", ["-q", "74", "-m", "6", "-sharp_yuv", "-alpha_q", "0", png, "-o", join(SCENE, "poster-assembled.webp")], { stdio: "inherit" });

// Open Graph: headline left, assembled cabinet right, 1200x630
const OW = 1200;
const OH = 630;
const ok = 0.62; // cabinet scale
writeFileSync(
  join(DIST_TMP, "og.html"),
  `<!doctype html><meta charset=utf-8><style>${font}body{margin:0}#o{position:relative;width:${OW}px;height:${OH}px;overflow:hidden;background:#17382b;color:#fbf8ef;font-family:"Instrument Sans",system-ui,sans-serif}
#o svg{position:absolute;left:${OW - 560 - 40}px;top:${-330 * ok - 30}px;width:${720 * ok * 1.0}px;height:${900 * ok}px}
h1{position:absolute;left:72px;top:150px;width:560px;margin:0;font-weight:650;font-size:68px;line-height:1.04;letter-spacing:-.045em}
p{position:absolute;left:72px;top:92px;margin:0;font:600 18px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#a2d5b3}
b{position:absolute;left:72px;bottom:64px;font-weight:500;font-size:26px;color:#f5d38b}</style>
<div id=o><p>Enterprise</p><h1>Connect AI to the systems you already run.</h1><b>Syamsul Huda</b>${svg}</div>`,
);
const og = join(DIST_TMP, "og.png");
execFileSync("node", [join(ROOT, "scripts/shot.mjs"), "--url", `${base}/_t/og.html`, "--out", og, "--w", String(OW), "--h", String(OH), "--sel", "#o"], { stdio: "inherit" });
execFileSync("node", [join(ROOT, "scripts/shot.mjs"), "--url", `${base}/_t/og.html`, "--out", join(SCENE, "og.jpg"), "--w", String(OW), "--h", String(OH), "--sel", "#o", "--format", "jpeg", "--quality", "82"], { stdio: "inherit" });
console.log("wrote poster-assembled.webp and og.jpg");
