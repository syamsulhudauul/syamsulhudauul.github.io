#!/usr/bin/env node
// Local QA for /bisnis/ over the Chrome DevTools protocol (headless Chrome, no dependencies).
//
//   make build && python3 -m http.server 8090 -d dist &
//   node scripts/qa-bisnis.mjs [--base http://localhost:8090] [--out <dir>] [--only widths,reduced,keyboard,offscreen,phone,frames]
//
// widths    375/768/1100/1440 x ID/EN: no horizontal scroll, no console errors, screenshots
// reduced   prefers-reduced-motion: no loops, scene shows final states instantly, nothing animates
// keyboard  Tab order, visible focus, Enter/Space on the scene's buttons
// offscreen loops stop when the stage or hero is off screen and when the tab is hidden
// phone     390 px, 4x CPU throttle, slow 4G: LCP, CLS, long tasks, interaction latency, bytes before and after scrolling
// frames    four frames of the scene's motion beats
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : d; };
const BASE = opt('--base', 'http://localhost:8090');
const OUT = opt('--out', join(tmpdir(), 'bisnis-qa'));
const ONLY = (opt('--only', 'widths,reduced,keyboard,offscreen,phone,frames')).split(',');
mkdirSync(OUT, { recursive: true });
const URL_ = BASE + '/bisnis/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chromeBin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!chromeBin) { console.error('No Chrome found; set CHROME_PATH'); process.exit(1); }

async function session() {
  const profile = mkdtempSync(join(tmpdir(), 'bisnis-qa-'));
  const chrome = spawn(chromeBin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((ok, fail) => {
    let text = '';
    chrome.stderr.on('data', c => { text += c; const m = text.match(/ws:\/\/[^:]+:(\d+)\//); if (m) ok(+m[1]); });
    setTimeout(() => fail(new Error('chrome did not start')), 20000);
  });
  const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let n = 0; const pending = new Map(); const events = [];
  const listeners = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    else { events.push(d); listeners.forEach(fn => fn(d)); }
  };
  await new Promise(r => (ws.onopen = r));
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++n; const t = setTimeout(() => fail(new Error('timeout ' + method)), 60000);
    pending.set(id, d => { clearTimeout(t); d.error ? fail(new Error(method + ': ' + d.error.message)) : ok(d.result); });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  const problems = [];
  listeners.push(d => {
    if (d.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') problems.push('console.error: ' + d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (d.method === 'Network.loadingFailed' && !d.params.canceled) problems.push('request failed: ' + d.params.errorText);
  });
  const api = {
    send, ev, events, problems, listeners,
    async open({ width, height = 900, dpr = 1, mobile = false, reduced = false, lang = 'id', cpu = 1, net = null }) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
      await send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await send('Network.emulateNetworkConditions', net || { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await send('Network.clearBrowserCache');
      problems.length = 0;
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('preferred_lang','${lang}')}catch(e){}` });
      await send('Page.navigate', { url: URL_ });
      await new Promise(r => { const fn = d => { if (d.method === 'Page.loadEventFired') { const i = listeners.indexOf(fn); listeners.splice(i, 1); r(); } }; listeners.push(fn); });
      await sleep(800);
    },
    async shot(file, { fullPage = false, clip } = {}) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: fullPage, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
      writeFileSync(join(OUT, file), Buffer.from(r.data, 'base64'));
      return join(OUT, file);
    },
    // a real pointer press and release at the middle of an element (so Event Timing sees an interaction)
    async tap(selector) {
      const c = await ev(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      await sleep(150);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: c[0], y: c[1], button: 'left', clickCount: 1 });
    },
    async key(key, code, vk) {
      for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, text: type === 'keyDown' ? (key === 'Enter' ? '\r' : key.length === 1 ? key : undefined) : undefined });
    },
    async close() { try { ws.close(); } catch {} chrome.kill('SIGKILL'); try { rmSync(profile, { recursive: true, force: true }); } catch {} },
  };
  return api;
}

const out = { base: URL_, shots: [] };
const check = (list, name, ok, detail = '') => { list.push({ name, ok: !!ok, detail }); console.log((ok ? '  ok   ' : '  FAIL ') + name + (detail ? '  ' + detail : '')); };

async function widths(s) {
  console.log('== widths x languages');
  const r = []; out.widths = r;
  for (const width of [375, 768, 1100, 1440]) for (const lang of ['id', 'en']) {
    await s.open({ width, mobile: width < 600, lang, dpr: 1 });
    await s.ev("document.getElementById('counter').scrollIntoView()"); await sleep(2200);
    const m = await s.ev(`(() => { const d = document.documentElement; const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && !e.closest('svg') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 4).map(e => e.tagName + '.' + e.className); return { sw: d.scrollWidth, iw: innerWidth, lang: d.lang, wide, h1: document.querySelector('h1').textContent.slice(0, 30), loaded: !!document.querySelector('.counter-stage.is-loaded') }; })()`);
    check(r, `${width} ${lang}: no horizontal scroll`, m.sw <= m.iw, `scrollWidth ${m.sw} / ${m.iw}${m.wide.length ? ' wide: ' + m.wide.join(',') : ''}`);
    check(r, `${width} ${lang}: lang attribute and scene loaded`, m.lang === lang && m.loaded);
    check(r, `${width} ${lang}: no console errors`, s.problems.length === 0, s.problems.join(' | '));
    out.shots.push(await s.shot(`w${width}-${lang}-scene.png`));
    await s.ev('window.scrollTo(0,0)'); await sleep(600);
    out.shots.push(await s.shot(`w${width}-${lang}-top.png`));
  }
}

async function reduced(s) {
  console.log('== reduced motion');
  const r = []; out.reduced = r;
  await s.open({ width: 1440, reduced: true });
  await sleep(4500);
  const hero = await s.ev(`({ live: document.querySelector('.mascot-stage').classList.contains('is-live'), layers: document.querySelectorAll('.hero-zaff img.layer').length, anims: document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length })`);
  check(r, 'hero: no pose layers are ever created', hero.layers === 0, `layers ${hero.layers}`);
  check(r, 'no infinite CSS animation is running', hero.anims === 0, `running infinite animations: ${hero.anims}`);
  await s.ev("document.getElementById('counter').scrollIntoView()"); await sleep(2500);
  await s.ev("document.querySelector('.counter-hot[data-hot=phone]').click()"); await sleep(250);
  const a = await s.ev(`({ bubbles: [...document.querySelectorAll('.counter-bubble')].filter(b => !b.hidden).length, flying: [...document.querySelectorAll('.counter-bubble')].reduce((n, b) => n + b.getAnimations().length, 0), badge: document.querySelector('.counter-badge').textContent, uul: Umkm.counter.derived.mascot.uul })`);
  check(r, 'phone tap: pile appears at once, no flight animation', a.bubbles === 5 && a.flying === 0, JSON.stringify(a));
  await s.ev("document.querySelector('[data-act=sort]').click()"); await sleep(250);
  const b = await s.ev(`({ visible: [...document.querySelectorAll('.counter-bubble')].filter(b => !b.hidden).length, filled: document.querySelectorAll('.cs-tab.is-filled').length, svgClass: document.querySelector('.counter-scene').getAttribute('class'), point: document.querySelector('.cta-cast').classList.contains('is-pointing') })`);
  check(r, 'sort: tidy state shown instantly, slips filled', b.visible === 0 && b.filled === 5 && /s-sorted/.test(b.svgClass), JSON.stringify(b));
  await s.ev("document.getElementById('contact').scrollIntoView()"); await sleep(600);
  const c = await s.ev(`({ point: document.querySelector('.cta-cast').classList.contains('is-pointing'), pulse: document.getElementById('ctaBtn').classList.contains('is-pulse') })`);
  check(r, 'CTA: pointing pose shown still, no pulse', c.point && !c.pulse, JSON.stringify(c));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
  out.shots.push(await s.shot('reduced-cta.png'));
  // phones, reduced: no autoplay
  await s.open({ width: 390, mobile: true, reduced: true });
  await s.ev("document.querySelector('.counter-stage-wrap').scrollIntoView()"); await sleep(3500);
  const beat = await s.ev('Umkm.counter.derived.beat');
  check(r, '390 px: no autoplay under reduced motion (beat stays 0)', beat === 0, `beat ${beat}`);
}

async function keyboard(s) {
  console.log('== keyboard only');
  const r = []; out.keyboard = r;
  await s.open({ width: 1440 });
  await s.ev("document.getElementById('counter').scrollIntoView()"); await sleep(2500);
  await s.ev('document.activeElement && document.activeElement.blur(); window.scrollTo(0,0)');
  const stops = [];
  for (let i = 0; i < 40; i++) {
    await s.key('Tab', 'Tab', 9); await sleep(60);
    const f = await s.ev(`(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 40), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, box: cs.boxShadow !== 'none', w: Math.round(r.width), h: Math.round(r.height) }; })()`);
    if (!f) break;
    stops.push(f);
  }
  out.keyboardStops = stops.map(f => `${f.tag}:${f.name}`);
  console.log('  tab stops: ' + out.keyboardStops.join(' > '));
  check(r, 'every tab stop shows a focus ring', stops.every(f => f.outline || f.box), stops.filter(f => !(f.outline || f.box)).map(f => f.name).join(', '));
  const small = stops.filter(f => (f.h < 44 || f.w < 44) && !['summary'].includes(f.tag) && !/^(Cara kerja|Layanan|Tanya|Syamsul)/.test(f.name));
  check(r, 'tab stops are at least 44 px in both directions (links in the nav and text links excepted)', small.length === 0, small.map(f => `${f.name} ${f.w}x${f.h}`).join(', '));
  const names = stops.map(f => f.name);
  for (const need of ['Ketuk HP pelanggan', 'Buka buku pesanan', 'Lihat meja kemas', 'Rapikan', 'Ulang']) check(r, `reachable: ${need}`, names.some(n => n.startsWith(need)));
  // operate the scene with keys only
  await s.ev("document.querySelector('.counter-hot[data-hot=phone]').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(1500);
  check(r, 'Enter on the phone: chats pile up', await s.ev("Umkm.counter.state.chats === true"));
  await s.ev("document.querySelector('.counter-hot[data-hot=book]').focus()");
  await s.key(' ', 'Space', 32); await sleep(300);
  check(r, 'Space on the notebook: book opens', await s.ev("Umkm.counter.state.book === true"));
  await s.ev("document.querySelector('[data-act=sort]').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(1800);
  check(r, 'Enter on Rapikan: sorted', await s.ev("Umkm.counter.state.sorted === true"));
  check(r, 'live region announced the result', await s.ev("document.querySelector('[data-counter-live]').textContent.length > 0"), await s.ev("document.querySelector('[data-counter-live]').textContent"));
  await s.ev("document.querySelector('[data-act=reset]').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(400);
  check(r, 'Enter on Ulang: back to idle', await s.ev("Umkm.counter.derived.beat === 0"));
  // FAQ by keyboard
  await s.ev("document.querySelector('.faq-item summary').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(300);
  check(r, 'FAQ opens with Enter', await s.ev("document.querySelector('.faq-item').open"));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
}

async function offscreen(s) {
  console.log('== offscreen pause');
  const r = []; out.offscreen = r;
  const running = `document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length`;
  await s.open({ width: 1440 });
  await s.ev('window.scrollTo(0,0)'); await sleep(2500);
  const heroOn = await s.ev(`({ hero: document.querySelector('.mascot-stage').classList.contains('is-live'), stage: document.querySelector('.counter-stage').classList.contains('is-live'), loops: ${running}, layers: document.querySelectorAll('.hero-zaff img.layer').length })`);
  check(r, 'top of page: hero live, scene not live', heroOn.hero && !heroOn.stage, JSON.stringify(heroOn));
  await s.ev("document.querySelector('.counter-stage-wrap').scrollIntoView({block:'center'})"); await sleep(2500);
  const stageOn = await s.ev(`({ hero: document.querySelector('.mascot-stage').classList.contains('is-live'), stage: document.querySelector('.counter-stage').classList.contains('is-live'), loops: ${running}, layers: document.querySelectorAll('.hero-zaff img.layer').length })`);
  check(r, 'scene in view: scene live, hero paused and its pose layers removed', stageOn.stage && !stageOn.hero && stageOn.layers === 0, JSON.stringify(stageOn));
  await s.ev("document.getElementById('tanya').scrollIntoView()"); await sleep(2500);
  const away = await s.ev(`({ hero: document.querySelector('.mascot-stage').classList.contains('is-live'), stage: document.querySelector('.counter-stage').classList.contains('is-live'), loops: ${running} })`);
  check(r, 'scrolled past: nothing live, no infinite animation running', !away.hero && !away.stage && away.loops === 0, JSON.stringify(away));
  await s.ev("document.querySelector('.counter-stage-wrap').scrollIntoView({block:'center'})"); await sleep(2000);
  await s.ev(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`); await sleep(500);
  const hidden = await s.ev(`({ stage: document.querySelector('.counter-stage').classList.contains('is-live'), hero: document.querySelector('.mascot-stage').classList.contains('is-live') })`);
  check(r, 'tab hidden: scene stops', !hidden.stage && !hidden.hero, JSON.stringify(hidden));
  await s.ev(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange'))`); await sleep(600);
  check(r, 'tab visible again: scene resumes', await s.ev("document.querySelector('.counter-stage').classList.contains('is-live')"));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
}

async function phone(s) {
  console.log('== phone profile: 390 px, DPR 2, 4x CPU throttle, slow 4G');
  const r = []; out.phone = r;
  const net = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
  const finished = new Map();
  const reqs = new Map();
  s.listeners.push(d => {
    if (d.method === 'Network.requestWillBeSent') reqs.set(d.params.requestId, d.params.request.url);
    if (d.method === 'Network.loadingFinished') finished.set(d.params.requestId, d.params.encodedDataLength);
  });
  await s.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__qa = { lcp: 0, cls: 0, long: [], inter: [] };
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__qa.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__qa.cls += e.value; (window.__qa.shifts = window.__qa.shifts || []).push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources || []).map(x => x.node && ((x.node.className && x.node.className.baseVal === undefined ? x.node.className : x.node.tagName) || x.node.tagName)).join(',')]); } }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__qa.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__qa.inter.push(Math.round(e.duration)); }).observe({ type: 'event', durationThreshold: 16, buffered: true });` });
  finished.clear(); reqs.clear();
  await s.open({ width: 390, height: 844, dpr: 2, mobile: true, cpu: 4, net });
  await sleep(3500);
  const bytesFor = () => {
    let raw = 0, gz = 0; const rows = [];
    for (const [id] of finished) {
      const url = reqs.get(id); if (!url || !url.startsWith(BASE)) continue;
      const path = join(process.cwd(), 'dist', new URL(url).pathname.replace(/\/$/, '/index.html'));
      if (!existsSync(path)) continue;
      const size = statSync(path).size; const text = /\.(html|css|js|json|svg)$/.test(path);
      const wire = text ? gzipSync(readFileSync(path), { level: 9 }).length : size;
      raw += size; gz += wire; rows.push([new URL(url).pathname, wire]);
    }
    return { raw, gz, rows };
  };
  const first = bytesFor();
  const m1 = await s.ev('JSON.stringify(window.__qa)'); const q1 = JSON.parse(m1);
  const sceneLoaded = await s.ev("!!document.querySelector('.counter-stage.is-loaded')");
  console.log(`  before any scroll: ${(first.gz / 1024).toFixed(0)} KB over the wire (text gzipped), scene loaded: ${sceneLoaded}`);
  out.phoneInitial = first.rows.sort((a, b) => b[1] - a[1]).slice(0, 14);
  check(r, 'LCP < 2500 ms', q1.lcp < 2500, `${Math.round(q1.lcp)} ms`);
  check(r, 'CLS = 0 before scrolling', q1.cls < 0.001, q1.cls.toFixed(4));
  check(r, 'initial transfer <= 250 KB', first.gz <= 250 * 1024, `${(first.gz / 1024).toFixed(0)} KB`);
  // scroll through everything slowly, then interact with the scene
  const total = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < total; y += 400) { await s.ev(`window.scrollTo(0, ${y})`); await sleep(220); }
  await sleep(1500);
  const after = bytesFor();
  console.log(`  after scrolling everything: ${(after.gz / 1024).toFixed(0)} KB`);
  check(r, 'whole page after scrolling <= 700 KB', after.gz <= 700 * 1024, `${(after.gz / 1024).toFixed(0)} KB`);
  await s.ev("document.querySelector('.counter-stage-wrap').scrollIntoView({block:'start'})"); await sleep(1500);
  const before = JSON.parse(await s.ev('JSON.stringify(window.__qa)')).long.length;
  await s.tap('.counter-tabs button[data-beat="1"]'); await sleep(1500);
  await s.tap('.counter-tabs button[data-beat="2"]'); await sleep(900);
  await s.tap('.counter-hot[data-hot=phone]'); await sleep(1200);
  await s.tap('[data-act=sort]'); await sleep(2200);
  await s.tap('[data-act=reset]'); await sleep(800);
  const q2 = JSON.parse(await s.ev('JSON.stringify(window.__qa)'));
  const sceneLong = q2.long.slice(before);
  check(r, 'long tasks during the scene transitions < 50 ms', sceneLong.every(([, d]) => d < 50), `${sceneLong.length} long tasks${sceneLong.length ? ': ' + JSON.stringify(sceneLong) : ''}`);
  check(r, 'CLS stays 0 through the whole visit', q2.cls < 0.001, q2.cls.toFixed(4));
  const worst = Math.max(0, ...q2.inter);
  check(r, 'interaction latency (INP-like) < 200 ms', worst < 200, `worst ${worst} ms over ${q2.inter.length} interactions`);
  out.phoneLong = q2.long; out.phoneShifts = q2.shifts;
  if (q2.shifts) console.log('  layout shifts: ' + JSON.stringify(q2.shifts));
  out.shots.push(await s.shot('phone-throttled-scene.png'));
}

async function frames(s) {
  console.log('== scene motion frames');
  await s.open({ width: 1440 });
  await s.ev("document.querySelector('.counter-stage-wrap').scrollIntoView({block:'center'})"); await sleep(2500);
  const clip = await s.ev(`(() => { const r = document.querySelector('.counter-stage').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
  const take = async name => out.shots.push(await s.shot(`frame-${name}.png`, { clip }));
  await take('1-idle');
  await s.ev("document.querySelector('.counter-hot[data-hot=phone]').click()"); await sleep(1400); await take('2-chats-pile');
  await s.ev("document.querySelector('.counter-hot[data-hot=book]').click(); document.querySelector('.counter-hot[data-hot=pack]').click()"); await sleep(1000); await take('3-book-and-packing-mess');
  await s.ev("document.querySelector('[data-act=sort]').click()"); await sleep(280); await take('4a-bubbles-flying');
  await sleep(2600); await take('4b-sorted-uul-points');
}

const s = await session();
try {
  for (const name of ONLY) await { widths, reduced, keyboard, offscreen, phone, frames }[name]?.(s);
} finally { await s.close(); }
writeFileSync(join(OUT, 'qa.json'), JSON.stringify(out, null, 1));
const all = ['widths', 'reduced', 'keyboard', 'offscreen', 'phone'].flatMap(k => out[k] || []);
const bad = all.filter(c => !c.ok);
console.log(`\n${all.length - bad.length}/${all.length} checks ok. Screenshots and qa.json in ${OUT}`);
process.exit(bad.length ? 1 : 0);
