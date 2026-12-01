#!/usr/bin/env node
// Text parity between the legacy /bisnis/ page and the generated one.
//
//   node scripts/check-bisnis-parity.mjs [--ref 2bcaf94] [--dist dist/bisnis/index.html] [--changed key,key] [--report-changed]
//   --report-changed lists the keys whose copy differs from the legacy page instead of failing on them
//
// The legacy page filled every data-i18n node from an inline I18N object in JS. The generated
// page pre-renders Indonesian into the HTML. For every data-i18n / data-i18n-alt /
// data-i18n-aria node this checks the rendered text equals the legacy Indonesian string, that
// the embedded JSON for both languages equals the legacy I18N, and that the same keys are used.
// With no flags it proves the step-1 refactor changed no text. After the archive step, keys that
// moved to archive/bisnis-umkm-2026-12/*/copy.yaml may be absent, and --changed lists keys whose
// copy was rewritten on purpose; every other key must still equal the legacy string.
// NOTE: this was the proof for steps 1-2 (run it at adeb247 or a355587). From step 3 on the copy changes on
// purpose, so on a later commit it reports differences; --report-changed lists them.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import vm from 'node:vm';

const arg = (name, d) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : d; };
const ref = arg('--ref', '2bcaf94');
const distFile = arg('--dist', 'dist/bisnis/index.html');
const auto = process.argv.includes('--report-changed');
const changed = new Set(arg('--changed', '').split(',').filter(Boolean));
const ARCH = 'archive/bisnis-umkm-2026-12';
// keys retired into the archive: the 2-space-indented keys in each item's copy.yaml
const archived = new Set();
try { for (const d of readdirSync(ARCH, { withFileTypes: true })) if (d.isDirectory() && d.name !== 'legacy') for (const m of readFileSync(`${ARCH}/${d.name}/copy.yaml`, 'utf8').matchAll(/^  (\w+):/gm)) archived.add(m[1]); } catch (e) {}

const legacy = execFileSync('git', ['show', `${ref}:static/bisnis/index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });
// JSON round trip: objects from the vm context have a foreign prototype and fail strict deep-equal
const I18N = JSON.parse(JSON.stringify(vm.runInNewContext('(' + legacy.match(/window\.I18N = (\{[\s\S]*?\n\});\n/)[1] + ')')));
const dist = readFileSync(distFile, 'utf8');

const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

let checked = 0;
const fail = [];
const rewritten = new Set();
const eq = (what, got, want, key) => { if (key && changed.has(key)) return; checked++; if (auto && key && got !== want) { rewritten.add(key); checked--; return; } if (got !== want) fail.push(`${what}\n    got : ${JSON.stringify(got)}\n    want: ${JSON.stringify(want)}`); };

// text nodes: <tag ... data-i18n="k" [data-html]>inner</tag>
const keysLegacy = new Set([...legacy.matchAll(/data-i18n(?:-alt|-aria)?="(\w+)"/g)].map(m => m[1]));
const keysDist = new Set();
for (const m of dist.matchAll(/<(\w+)\b[^>]*\bdata-i18n="(\w+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
  keysDist.add(m[2]);
  const want = I18N.id[m[2]];
  // markup strings (data-html) are written raw; plain strings are HTML-escaped by the template
  eq(`text ${m[2]}`, /\bdata-html\b/.test(m[0].slice(0, m[0].indexOf('>'))) ? m[3] : decode(m[3]), want, m[2]);
}
for (const m of dist.matchAll(/<[^>]*\bdata-i18n-alt="(\w+)"[^>]*>/g)) {
  keysDist.add(m[1]);
  eq(`alt ${m[1]}`, decode(m[0].match(/\balt="([^"]*)"/)[1]), I18N.id[m[1]], m[1]);
}
for (const m of dist.matchAll(/<[^>]*\bdata-i18n-aria="(\w+)"[^>]*>/g)) {
  keysDist.add(m[1]);
  eq(`aria ${m[1]}`, decode(m[0].match(/\baria-label="([^"]*)"/)[1]), I18N.id[m[1]], m[1]);
}
const removed = [...keysLegacy].filter(k => !keysDist.has(k));
eq('keys removed from the page are all archived', removed.filter(k => !archived.has(k)).join(), '');
eq('page uses no key the legacy page lacked', [...keysDist].filter(k => !keysLegacy.has(k) && !changed.has(k)).join(), '');

// head and chrome that the legacy JS set at run time
eq('<title>', decode(dist.match(/<title>([^<]*)<\/title>/)[1]), I18N.id.title, 'title');
eq('html lang', dist.match(/<html lang="(\w+)"/)[1], 'id');
eq('brand aria', decode(dist.match(/id="umkm-brand" aria-label="([^"]*)"/)[1]), I18N.id.brandAria);
eq('nav aria', decode(dist.match(/class="site-links" aria-label="([^"]*)"/)[1]), I18N.id.mainNav);
eq('lang toggle aria', decode(dist.match(/class="lang-toggle" role="group" aria-label="([^"]*)"/)[1]), I18N.id.langAria);
const cta = dist.match(/id="ctaBtn" href="([^"]*)"/)[1];
eq('cta href', cta, 'https://wa.me/6281212888355?text=' + encodeURIComponent(I18N.id.waText).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()));

// flow chips and first feed row (only while the simulator is on the page)
if (!archived.has('flows')) {
const chips = [...dist.matchAll(/<button type="button" class="chip-btn" aria-pressed="(\w+)">([^<]*)<\/button>/g)];
eq('chip count', chips.length, I18N.id.flows.length);
chips.forEach((m, i) => { eq(`chip ${i}`, decode(m[2]), I18N.id.flows[i][0]); eq(`chip ${i} pressed`, m[1], String(i === 0)); });
const feed = [...dist.matchAll(/<span>([^<]*)<\/span><\/li>/g)].map(m => decode(m[1]));
eq('feed row', feed.join('|'), I18N.id.flows[0].slice(1).join('|'));
}

// embedded JSON for the toggle
const json = id => JSON.parse(dist.match(new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`))[1]);
// Go marshals map keys sorted, so compare with sorted keys
const canon = o => JSON.stringify(o, (_, v) => (v && !Array.isArray(v) && typeof v === 'object') ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);
const same = (what, got, want) => { checked++; const keep = k => !changed.has(k) && !archived.has(k); const bad = Object.keys(want).filter(k => keep(k) && canon(got[k]) !== canon(want[k])).concat(Object.keys(got).filter(k => !(k in want) && !changed.has(k))); if (bad.length) { fail.push(`${what}: differs at ${bad.join(', ')}`); } };
same('copy-id json', json('copy-id'), I18N.id);
same('copy-en json', json('copy-en'), I18N.en);

if (auto) console.log(`copy rewritten on purpose since ${ref} (${rewritten.size} keys): ${[...rewritten].sort().join(', ')}`);
if (fail.length) { console.error(`PARITY FAIL (${fail.length} of ${checked})\n` + fail.map(f => '  ' + f).join('\n')); process.exit(1); }
console.log(`parity ok: ${checked} checks, ${keysDist.size} i18n keys, ID text + both JSON maps equal ${ref}`);
