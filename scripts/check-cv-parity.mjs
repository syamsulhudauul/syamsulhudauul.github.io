#!/usr/bin/env node
// Text parity between the home page as it was before the CV rebuild and the generated one.
//
//   node scripts/check-cv-parity.mjs [--ref 8c3dc79] [--dist dist/index.html] [--base-dist <dir>] [--strict]
//
// Renders the visible text nodes and the link targets of dist/index.html and compares them with
// the same page built at --ref (default 8c3dc79, the commit the CV plan was written from). The
// reference is built in a throwaway git worktree, or read from --base-dist when a baseline dist/
// already exists. --strict fails on any difference (the proof for the pure-refactor stage of
// build step 1). Without it, a difference passes only when it is one of the intended step-1 text
// changes listed below. NOTE: from build step 2 on the page changes on purpose (sections move to
// archive/cv-2026-12/, the hero is rewritten), so on a later commit this reports differences.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, d) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : d; };
const ref = arg('--ref', '8c3dc79');
const distFile = arg('--dist', 'dist/index.html');
const baseDist = arg('--base-dist', '');
const strict = process.argv.includes('--strict');

// Intended step-1 changes (plan 13.4 step 1): "10M+ users" hidden, p95 reworded as a target, freelance-only
// claims dropped (hero badge, lede, services sub, process, cta fine print), CTA labels made specific.
const INTENDED = [
  /^10M\+$/, /^users served by systems I build on$/,
  /^p95 < 1s$/, /^typical LLM endpoint target$/, /^Target p95 < 1 s$/, /^for typical LLM endpoints$/,
  /^NDCG@10 0\.808$/, /^golden-set retrieval relevance$/,
  /^Taking on 1–2 freelance projects/, /^Open to full-time roles/,
  /^Backend and applied-AI engineer\./,
  /^Fixed scope, fixed price/,
  /^How working together goes$/, /^Scope call$/, /^Fixed-scope proposal$/, /^Build in the open$/, /^Handover$/,
  /^30 minutes\. What breaks/, /^Written scope, deliverables/, /^Weekly demo, shared repo/, /^Runbook, tests, and a walkthrough/,
  /^Scope calls are free/, /^Contract work is welcome too\./,
  /^The CV lists roles, dates and tech\./, /^Hire me$/, /^Get in touch$/, /^Download CV/, /^Email me$/, /^Email Syamsul$/,
  /^Hiring for an AI or backend role\?$/, /^Have something that needs to work in production\?$/,
  /^Contact$/, /^Stack$/, /^Services$/,
  /^href:/,
];

function extract(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  const hrefs = [...html.matchAll(/\shref="([^"]*)"/g)].map(m => 'href:' + m[1]);
  const text = html.replace(/<[^>]+>/g, '\n').split('\n')
    .map(s => s.replace(/&rarr;/g, '→').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&#34;|&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return [...text, ...hrefs];
}

function baseline() {
  if (baseDist) return readFileSync(join(baseDist, 'index.html'), 'utf8');
  const wt = mkdtempSync(join(tmpdir(), 'cv-parity-'));
  try {
    execFileSync('git', ['worktree', 'add', '--detach', wt, ref], { stdio: 'pipe' });
    execFileSync('go', ['run', './cmd/build'], { cwd: wt, env: { ...process.env, CGO_ENABLED: '0' }, stdio: 'pipe' });
    return readFileSync(join(wt, 'dist/index.html'), 'utf8');
  } finally {
    try { execFileSync('git', ['worktree', 'remove', '--force', wt], { stdio: 'pipe' }); } catch (e) { rmSync(wt, { recursive: true, force: true }); }
  }
}

const a = extract(baseline());
const b = extract(readFileSync(distFile, 'utf8'));
const count = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const ca = count(a), cb = count(b);
const removed = [], added = [];
for (const [k, n] of ca) for (let i = cb.get(k) || 0; i < n; i++) removed.push(k);
for (const [k, n] of cb) for (let i = ca.get(k) || 0; i < n; i++) added.push(k);

console.log(`reference ${ref}: ${a.length} text/link items; now: ${b.length}`);
for (const r of removed) console.log('  - ' + r);
for (const x of added) console.log('  + ' + x);
if (strict) {
  if (removed.length || added.length) { console.log('FAIL: not identical'); process.exit(1); }
  console.log('ok: text and links identical to ' + ref); process.exit(0);
}
const stray = [...removed, ...added].filter(l => !INTENDED.some(re => re.test(l)));
if (stray.length) { console.log('FAIL: changes outside the intended step-1 list:'); stray.forEach(s => console.log('  ? ' + s)); process.exit(1); }
console.log(`ok: ${removed.length + added.length} differences, all intended step-1 changes`);
