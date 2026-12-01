#!/usr/bin/env node
// Step-1 parity: the rendered Enterprise page carries the same text as the legacy page, in both languages.
//   make build && node scripts/check-enterprise-parity.mjs
// Compares the legacy copy{} object (archive/bisnis-enterprise-2026-12/legacy/index.html) with the
// data-copy text pre-rendered in dist/ and with the embedded id/en JSON.
import { readFileSync } from 'node:fs';

const legacy = readFileSync('archive/bisnis-enterprise-2026-12/legacy/index.html', 'utf8');
const copy = eval('(' + legacy.match(/const copy = (\{[\s\S]*?\n      \});/)[1] + ')');
const built = readFileSync('dist/bisnis/enterprise/index.html', 'utf8');
const unescape = s => s.replace(/&#34;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const json = id => JSON.parse(built.match(new RegExp(`id="${id}">([\\s\\S]*?)</script>`))[1]);
const lang = built.match(/<html lang="(\w+)"/)[1];
const idx = lang === 'en' ? 1 : 0;

let bad = 0;
const fail = m => { bad++; console.log('  FAIL', m); };
const jid = json('copy-id'), jen = json('copy-en');
const shown = {};
for (const m of built.matchAll(/data-copy="(\w+)">([^<]*)</g)) shown[m[1]] = unescape(m[2]);

for (const [k, [id, en]] of Object.entries(copy)) {
  if (jid[k] !== id) fail(`id json ${k}`);
  if (jen[k] !== en) fail(`en json ${k}`);
  if (shown[k] !== [id, en][idx]) fail(`pre-rendered ${lang} ${k}: ${JSON.stringify(shown[k])}`);
}
for (const k of Object.keys(jid)) if (!(k in copy)) fail(`extra key in json: ${k}`);
console.log(bad ? `${bad} difference(s)` : `ok: ${Object.keys(copy).length} keys equal in id and en, page pre-rendered in ${lang}`);
process.exit(bad ? 1 : 0);
