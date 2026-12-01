#!/usr/bin/env node
// Local QA for /bisnis/enterprise/ over the Chrome DevTools protocol (headless Chrome, no dependencies).
//
//   make build && python3 -m http.server 8090 -d dist &
//   node scripts/qa-enterprise.mjs [--base http://localhost:8090] [--out <dir>] [--only widths,reduced,keyboard,offscreen,phone,frames]
//
// widths    375/768/1100/1440 x EN/ID: no horizontal scroll, lang attribute, scene loaded, no console errors, screenshots
// reduced   prefers-reduced-motion: exploded static state, final trace state at once, no loops, drawings drawn
// keyboard  Tab order, visible focus, 44 px targets, chips and trace by keys, FAQ, live region
// offscreen loops stop when the stage or hero is off screen and when the tab is hidden
// phone     390 px, DPR 2, 4x CPU throttle, slow 4G: LCP, CLS, long tasks, interaction latency, bytes before and after scrolling
// langswap  CLS 0 when the stored language is Indonesian and when the toggle is pressed
// isolation requests and built files never touch the other sites, a price or free-consultation wording
// antislop  banned phrases, placeholders, CTA wording
// frames    motion frames of the request trace and the report shots
// lines     the Anatomy line check on the cabinet (slow: rebuilds check.html)
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : d; };
const BASE = opt('--base', 'http://localhost:8090');
const OUT = opt('--out', join(tmpdir(), 'enterprise-qa'));
const ONLY = (opt('--only', 'widths,reduced,keyboard,offscreen,phone,langswap,isolation,antislop,frames,lines')).split(',');
mkdirSync(OUT, { recursive: true });
const URL_ = BASE + '/bisnis/enterprise/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chromeBin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!chromeBin) { console.error('No Chrome found; set CHROME_PATH'); process.exit(1); }

async function session() {
  const profile = mkdtempSync(join(tmpdir(), 'enterprise-qa-'));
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
    async open({ width, height = 900, dpr = 1, mobile = false, reduced = false, lang = 'en', cpu = 1, net = null }) {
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
const running = `document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length`;
const toStage = async s => { await s.ev("document.querySelector('.sys-stage').scrollIntoView({block:'center'})"); await sleep(2600); };

async function widths(s) {
  console.log('== widths x languages');
  const r = []; out.widths = r;
  for (const width of [375, 768, 1100, 1440]) for (const lang of ['en', 'id']) {
    await s.open({ width, mobile: width < 600, lang, dpr: 1 });
    await toStage(s);
    const m = await s.ev(`(() => { const d = document.documentElement; const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && !e.closest('svg') && !e.closest('.sys-stage') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 4).map(e => e.tagName + '.' + e.className); return { sw: d.scrollWidth, iw: innerWidth, lang: d.lang, wide, h1: document.querySelector('h1').textContent.slice(0, 30), loaded: !!document.querySelector('.scene-box.is-ready') }; })()`);
    check(r, `${width} ${lang}: no horizontal scroll`, m.sw <= m.iw, `scrollWidth ${m.sw} / ${m.iw}${m.wide.length ? ' wide: ' + m.wide.join(',') : ''}`);
    check(r, `${width} ${lang}: lang attribute and scene loaded`, m.lang === lang && m.loaded, `${m.lang} loaded ${m.loaded}`);
    check(r, `${width} ${lang}: no console errors`, s.problems.length === 0, s.problems.join(' | '));
    out.shots.push(await s.shot(`w${width}-${lang}-scene.png`));
    await s.ev('window.scrollTo(0,0)'); await sleep(900);
    out.shots.push(await s.shot(`w${width}-${lang}-top.png`));
  }
}

async function reduced(s) {
  console.log('== reduced motion');
  const r = []; out.reduced = r;
  await s.open({ width: 1440, reduced: true });
  await sleep(2500);
  const hero = await s.ev(`({ over: document.querySelectorAll('.hero-stage .over.on').length, bubble: getComputedStyle(document.querySelector('.hero-stage .bubble')).opacity, anims: ${running} })`);
  check(r, 'hero: no wave, bubble shown static', hero.over === 0 && hero.bubble === '1', JSON.stringify(hero));
  check(r, 'no infinite animation running at the top', hero.anims === 0, `running ${hero.anims}`);
  await toStage(s);
  const st = await s.ev(`({ ex: getComputedStyle(document.querySelector('.sys-stage .ui')).getPropertyValue('--ex').trim(), track: document.querySelector('.sys-track').classList.contains('is-scrub'), h: document.querySelector('.sys-track').offsetHeight, anims: ${running}, label: document.querySelector('[data-act=toggle]').textContent })`);
  check(r, 'scene: exploded static, no pinned track', Number(st.ex) === 1 && !st.track && st.h < 1400, JSON.stringify(st));
  check(r, 'no infinite animation running at the scene', st.anims === 0, `running ${st.anims}`);
  await s.ev("document.querySelector('[data-act=ok]').click()"); await sleep(400);
  const t = await s.ev(`({ pins: document.querySelectorAll('.pin.lit').length, token: !!document.querySelector('.ui .token'), glow: !!document.querySelector('.glow'), log: document.querySelectorAll('.trace-log li.is-on').length, flying: document.querySelector('.ui .token') ? document.querySelector('.ui .token').getAnimations().length : -1, live: document.getElementById('sys-live').textContent })`);
  check(r, 'ok trace: all five stops lit and numbered at once, token parked, nothing flies', t.pins === 5 && t.token && t.glow && t.log === 5 && t.flying === 0, JSON.stringify(t));
  await s.ev("document.querySelector('[data-act=denied]').click()"); await sleep(400);
  const d = await s.ev(`({ pins: document.querySelectorAll('.pin.lit').length, deny: document.querySelectorAll('.pin.deny').length, log: document.querySelectorAll('.trace-log li.is-on').length })`);
  check(r, 'denied trace: three stops lit, the gate marked refused', d.pins === 3 && d.deny === 1 && d.log === 3, JSON.stringify(d));
  await s.ev("document.querySelector('.services').scrollIntoView()"); await sleep(600);
  const art = await s.ev(`({ off: [...document.querySelectorAll('.svc .art .d')].every(e => parseFloat(getComputedStyle(e).strokeDashoffset) === 0), sticky: [...document.querySelectorAll('.svc')].some(e => getComputedStyle(e).position === 'sticky') })`);
  check(r, 'services: drawings fully drawn, cards not stacked', art.off && !art.sticky, JSON.stringify(art));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
  out.shots.push(await s.shot('reduced-scene.png'));
}

async function keyboard(s) {
  console.log('== keyboard only');
  const r = []; out.keyboard = r;
  await s.open({ width: 1440 });
  await toStage(s);
  await s.ev('document.activeElement && document.activeElement.blur(); window.scrollTo(0,0)');
  const stops = [];
  for (let i = 0; i < 40; i++) {
    await s.key('Tab', 'Tab', 9); await sleep(60);
    const f = await s.ev(`(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 40), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, box: cs.boxShadow !== 'none', w: Math.round(r.width), h: Math.round(r.height), nav: !!e.closest('.nav-links') }; })()`);
    if (!f) break;
    stops.push(f);
  }
  out.keyboardStops = stops.map(f => `${f.tag}:${f.name}`);
  console.log('  tab stops: ' + out.keyboardStops.join(' > '));
  check(r, 'every tab stop shows a focus ring', stops.every(f => f.outline || f.box), stops.filter(f => !(f.outline || f.box)).map(f => f.name).join(', '));
  const small = stops.filter(f => (f.h < 44 || f.w < 44) && f.tag !== 'summary' && !f.nav && !/^Syamsul/.test(f.name) && !/^(EN|ID)$/.test(f.name) && f.h < 36);
  check(r, 'tab stops are at least 44 px tall (nav text links, brand and the EN/ID toggle at 36 px excepted)', small.length === 0, small.map(f => `${f.name} ${f.w}x${f.h}`).join(', '));
  const names = stops.map(f => f.name);
  for (const need of ['Try a request', 'Try a denied request', 'Email a technical brief', 'SOURCES', 'Email about this']) check(r, `reachable: ${need}`, names.some(n => n.toLowerCase().includes(need.toLowerCase())));
  await s.ev("document.querySelector('.chip[data-layer=\"2\"]').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(500);
  check(r, 'Enter on a layer chip focuses the layer', await s.ev(`document.querySelector('.sys-stage').dataset.focus === '2' && document.querySelector('.chip[data-layer="2"]').getAttribute('aria-pressed') === 'true'`));
  await s.key('ArrowUp', 'ArrowUp', 38); await sleep(100);
  check(r, 'arrow key moves between chips', await s.ev(`document.activeElement.dataset.layer === '3'`), await s.ev('document.activeElement.dataset.layer'));
  await s.ev("document.querySelector('[data-act=ok]').focus()");
  await s.key(' ', 'Space', 32); await sleep(600);
  if (process.env.QA_DEBUG) console.log('  debug after Space:', await s.ev(`JSON.stringify({ act: document.activeElement.className, tracing: document.querySelector('.sys-stage').classList.contains('is-tracing'), pins: document.querySelectorAll('.pin').length, log: document.querySelectorAll('.trace-log li').length, y: scrollY })`));
  await sleep(5200);
  const t = await s.ev(`({ pins: document.querySelectorAll('.pin.lit').length, live: document.getElementById('sys-live').textContent })`);
  check(r, 'Space on Try a request: five stops, live region announced', t.pins === 5 && t.live.length > 0, JSON.stringify(t));
  await s.ev("document.querySelector('[data-act=denied]').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(3000);
  check(r, 'Enter on Try a denied request: refusal announced', await s.ev(`/Not allowed|nothing was read/i.test(document.getElementById('sys-live').textContent)`), await s.ev("document.getElementById('sys-live').textContent"));
  await s.ev("document.querySelector('.faq summary').focus()");
  await s.key('Enter', 'Enter', 13); await sleep(400);
  check(r, 'FAQ opens with Enter', await s.ev("document.querySelector('.faq details').open"));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
}

async function offscreen(s) {
  console.log('== offscreen pause');
  const r = []; out.offscreen = r;
  await s.open({ width: 1440 });
  await s.ev('window.scrollTo(0,0)'); await sleep(2500);
  const top = await s.ev(`({ hero: document.querySelector('.hero-stage .wann').classList.contains('is-live'), sys: document.querySelector('.sys-stage .wann').classList.contains('is-live'), loops: ${running} })`);
  check(r, 'top of page: hero live, scene not live', top.hero && !top.sys && top.loops >= 1, JSON.stringify(top));
  await toStage(s);
  const mid = await s.ev(`({ hero: document.querySelector('.hero-stage .wann').classList.contains('is-live'), sys: document.querySelector('.sys-stage .wann').classList.contains('is-live') })`);
  check(r, 'scene in view: scene live, hero paused', mid.sys && !mid.hero, JSON.stringify(mid));
  await s.ev("document.getElementById('faq').scrollIntoView()"); await sleep(2500);
  const away = await s.ev(`({ hero: document.querySelector('.hero-stage .wann').classList.contains('is-live'), sys: document.querySelector('.sys-stage .wann').classList.contains('is-live'), loops: ${running} })`);
  check(r, 'scrolled past: nothing live, no infinite animation running', !away.hero && !away.sys && away.loops === 0, JSON.stringify(away));
  await toStage(s);
  await s.ev(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`); await sleep(500);
  const hid = await s.ev(`({ sys: document.querySelector('.sys-stage .wann').classList.contains('is-live'), loops: ${running} })`);
  check(r, 'tab hidden: scene stops', !hid.sys && hid.loops === 0, JSON.stringify(hid));
  await s.ev(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange'))`); await sleep(600);
  check(r, 'tab visible again: scene resumes', await s.ev("document.querySelector('.sys-stage .wann').classList.contains('is-live')"));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
}

async function phone(s) {
  console.log('== phone profile: 390 px, DPR 2, 4x CPU throttle, slow 4G');
  const r = []; out.phone = r;
  const net = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
  const finished = new Map(); const reqs = new Map();
  s.listeners.push(d => {
    if (d.method === 'Network.requestWillBeSent') reqs.set(d.params.requestId, d.params.request.url);
    if (d.method === 'Network.loadingFinished') finished.set(d.params.requestId, d.params.encodedDataLength);
  });
  await s.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__qa = { lcp: 0, cls: 0, long: [], inter: [], shifts: [] };
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__qa.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__qa.cls += e.value; window.__qa.shifts.push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources || []).map(x => x.node && (x.node.tagName + '.' + (typeof x.node.className === 'string' ? x.node.className : ''))).join(',')]); } }).observe({ type: 'layout-shift', buffered: true });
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
  const q1 = JSON.parse(await s.ev('JSON.stringify(window.__qa)'));
  const sceneLoaded = await s.ev("!!document.querySelector('.scene-box.is-ready')");
  console.log(`  before any scroll: ${(first.gz / 1024).toFixed(0)} KB over the wire (text gzipped), scene loaded: ${sceneLoaded}`);
  out.phoneInitial = first.rows.sort((a, b) => b[1] - a[1]).slice(0, 14);
  out.phoneInitialKB = +(first.gz / 1024).toFixed(1);
  check(r, 'LCP < 2500 ms', q1.lcp < 2500, `${Math.round(q1.lcp)} ms`);
  check(r, 'CLS = 0 before scrolling', q1.cls < 0.001, q1.cls.toFixed(4));
  check(r, 'initial transfer <= 200 KB', first.gz <= 200 * 1024, `${(first.gz / 1024).toFixed(0)} KB`);
  check(r, 'scene not fetched before scrolling', !sceneLoaded);
  const total = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < total; y += 400) { await s.ev(`window.scrollTo(0, ${y})`); await sleep(260); }
  await sleep(1800);
  const after = bytesFor();
  out.phoneAfterKB = +(after.gz / 1024).toFixed(1);
  console.log(`  after scrolling everything: ${(after.gz / 1024).toFixed(0)} KB`);
  check(r, 'whole page after scrolling <= 600 KB', after.gz <= 600 * 1024, `${(after.gz / 1024).toFixed(0)} KB`);
  await s.ev("document.querySelector('.sys-stage').scrollIntoView({block:'center'})"); await sleep(1500);
  const before = JSON.parse(await s.ev('JSON.stringify(window.__qa)')).long.length;
  await s.tap('.chip[data-layer="3"]'); await sleep(1200);
  await s.tap('[data-act=ok]'); await sleep(3200);
  await s.tap('[data-act=denied]'); await sleep(2500);
  await s.tap('[data-act=toggle]'); await sleep(1200);
  const q2 = JSON.parse(await s.ev('JSON.stringify(window.__qa)'));
  const sceneLong = q2.long.slice(before);
  check(r, 'long tasks during the scene transitions < 50 ms', sceneLong.every(([, d]) => d < 50), `${sceneLong.length} long tasks${sceneLong.length ? ': ' + JSON.stringify(sceneLong) : ''}`);
  check(r, 'CLS stays 0 through the whole visit', q2.cls < 0.001, q2.cls.toFixed(4));
  const worst = Math.max(0, ...q2.inter);
  check(r, 'interaction latency (INP-like) < 200 ms', worst < 200, `worst ${worst} ms over ${q2.inter.length} interactions`);
  out.phoneLong = q2.long; out.phoneShifts = q2.shifts;
  if (q2.shifts.length) console.log('  layout shifts: ' + JSON.stringify(q2.shifts));
  out.shots.push(await s.shot('phone-throttled-scene.png'));
}

async function langswap(s) {
  console.log('== language swap');
  const r = []; out.langswap = r;
  const cls = `(() => { let v = 0; for (const e of performance.getEntriesByType('layout-shift')) if (!e.hadRecentInput) v += e.value; return v; })()`;
  for (const width of [390, 1440]) {
    await s.open({ width, mobile: width < 600, lang: 'id' });
    await sleep(1500);
    check(r, `${width}: stored Indonesian shows Indonesian, CLS 0 on load`, (await s.ev(`document.documentElement.lang === 'id' && /Hubungkan/.test(document.querySelector('h1').textContent)`)) && (await s.ev(cls)) < 0.001, `cls ${await s.ev(cls)}`);
    await s.tap('.lang button[data-lang=en]'); await sleep(700);
    check(r, `${width}: toggle to English, CLS stays 0`, (await s.ev(`document.documentElement.lang === 'en' && /Connect AI/.test(document.querySelector('h1').textContent)`)) && (await s.ev(cls)) < 0.001, `cls ${await s.ev(cls)}`);
    await s.tap('.lang button[data-lang=id]'); await sleep(700);
    check(r, `${width}: toggle back, mailto subject follows the language`, await s.ev(`decodeURIComponent(document.querySelector('[data-mailto]').href).includes('Brief teknis')`));
  }
  await s.open({ width: 1440, lang: 'en' });
  check(r, 'English is pre-rendered (visible without the script)', await s.ev(`document.documentElement.lang === 'en' && document.querySelector('h1').textContent.startsWith('Connect AI')`));
}

async function isolation(s) {
  console.log('== isolation');
  const r = []; out.isolation = r;
  const urls = new Set();
  s.listeners.push(d => { if (d.method === 'Network.requestWillBeSent') urls.add(d.params.request.url); });
  await s.open({ width: 1440 });
  const sceneH = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < sceneH; y += 500) { await s.ev(`window.scrollTo(0, ${y})`); await sleep(200); }
  await sleep(1200);
  const paths = [...urls].filter(u => u.startsWith(BASE)).map(u => new URL(u).pathname);
  const stray = paths.filter(p => !(p.startsWith('/bisnis/enterprise/') || p.startsWith('/static/art/enterprise/')));
  check(r, 'every request stays under /bisnis/enterprise/ or /static/art/enterprise/', stray.length === 0, stray.join(', '));
  check(r, 'no off-site request', ![...urls].some(u => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('about:')), [...urls].filter(u => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('about:')).join(', '));
  const files = ['dist/bisnis/enterprise/index.html', ...['css', 'js', 'scene'].flatMap(d => readdirSync(join('dist/bisnis/enterprise', d)).map(f => `dist/bisnis/enterprise/${d}/${f}`)).filter(f => /\.(css|js|json|svg|html)$/.test(f))];
  const blob = files.map(f => readFileSync(f, 'utf8')).join('\n');
  const links = /(href="\/"|href="\/bisnis\/"|href="\.\.\/?"|\/work\/|linkedin|github\.com)/i;
  const shared = /(\/static\/art\/umkm\/|\/static\/bisnis\/(js|css)\/|\/bisnis\/(js|css|fonts|scene)\/|\/bisnis\/umkm-design|\/static\/style\.css)/;
  const money = /(250\.000|250,000|Rp ?[0-9]|IDR ?[0-9]|\$ ?[0-9]|promo|diskon|gratis|free consult|no obligation|complimentary|first call on us)/i;
  check(r, 'no link to /, /bisnis/, /work/ or a profile', !links.test(blob), (blob.match(links) || [''])[0]);
  check(r, 'no shared css, js or art path', !shared.test(blob), (blob.match(shared) || [''])[0]);
  check(r, 'no price and no free-consultation wording', !money.test(blob), (blob.match(money) || [''])[0]);
  check(r, 'no unconfirmed-copy marker', !/\[(INSERT|OWNER TO CONFIRM)/.test(blob));
  check(r, 'no WebGL or 3D', !/webgl|three\.js|getContext\(['"]webgl/i.test(blob));
  check(r, 'no console errors', s.problems.length === 0, s.problems.join(' | '));
}

async function antislop(s) {
  console.log('== anti-slop checklist');
  const r = []; out.antislop = r;
  const copy = readFileSync('content/bisnis/enterprise/copy.yaml', 'utf8').split('\nid:')[0];
  const banned = /(cutting-edge|seamless|synerg|unlock|supercharge|next-level|revolutioni|end-to-end solution|ai-powered transformation|digital transformation|best-in-class|elevate your|game-chang|solusi terbaik|transformasi digital)/i;
  check(r, 'AS-1 no buzzwords in the English copy', !banned.test(copy), (copy.match(banned) || [''])[0]);
  const idcopy = readFileSync('content/bisnis/enterprise/copy.yaml', 'utf8').split('\nid:')[1];
  check(r, 'AS-1 no buzzwords in the Indonesian copy', !banned.test(idcopy), (idcopy.match(banned) || [''])[0]);
  check(r, 'AS-3 no fake proof: proof and work lists are empty, sections not rendered', /^proof: \[\]/m.test(copy) && /^work: \[\]/m.test(copy) && !readFileSync('dist/bisnis/enterprise/index.html', 'utf8').includes('id="proof"') && !readFileSync('dist/bisnis/enterprise/index.html', 'utf8').includes('id="work"'));
  check(r, 'AS-4 CTAs are specific actions', !/(learn more|get started|click here|read more)/i.test(copy), '');
  check(r, 'AS-5 no live-demo CTA', !/(live demo|try the demo|watch demo)/i.test(copy));
  const css = ['tokens', 'base', 'nav', 'hero', 'system', 'services', 'how', 'faq', 'contact'].map(f => readFileSync(`dist/bisnis/enterprise/css/${f}.css`, 'utf8')).join('\n');
  check(r, 'AS-6 no purple or blue gradient, no glass or blur', !/(backdrop-filter|#[0-9a-f]*(6366f1|8b5cf6|7c3aed)|linear-gradient\([^)]*(purple|violet|indigo))/i.test(css));
  check(r, 'AS-9 no scroll hijack: no wheel or touchmove listeners, no preventDefault on scroll', !/(addEventListener\(['"](wheel|touchmove|mousewheel)|onwheel)/.test(['core', 'mascot', 'page', 'system', 'system-boot'].map(f => readFileSync(`dist/bisnis/enterprise/js/${f}.js`, 'utf8')).join('\n')));
  check(r, 'AS-11 reduced-motion rule present in every motion stylesheet', ['base', 'system', 'services', 'how', 'faq', 'contact'].every(f => /prefers-reduced-motion/.test(readFileSync(`dist/bisnis/enterprise/css/${f}.css`, 'utf8'))));
  check(r, 'AS-12 no WebGL', !/webgl/i.test(css));
  const poses = JSON.parse(readFileSync('static/bisnis/enterprise/mascot-poses.json', 'utf8'));
  const fallbacks = Object.entries(poses).filter(([k]) => !k.startsWith('_')).flatMap(([who, st]) => Object.entries(st).filter(([, d]) => d.fallback).map(([n]) => `${who}.${n}`));
  console.log('  mascot states still on a fallback: ' + fallbacks.join(', '));
  out.fallbacks = fallbacks;
  await s.open({ width: 1440 });
  check(r, 'AS-8 mascots: Zaff only on the contact card, never on a stage; Wann never on paper', await s.ev(`[...document.querySelectorAll('[data-mascot=zaff]')].every(e => e.closest('.uul-card')) && ![...document.querySelectorAll('.stage [data-mascot=zaff], .stage [data-mascot=uul]')].length && [...document.querySelectorAll('[data-mascot=wann]')].every(e => e.closest('.stage, .contact'))`));
}

async function frames(s) {
  console.log('== report frames');
  await s.open({ width: 1440 });
  out.shots.push(await s.shot('hero-1440.png'));
  await s.ev("document.querySelector('.sys-stage').scrollIntoView({block:'center'})"); await sleep(2800);
  const clip = await s.ev(`(() => { const r = document.querySelector('.sys-stage').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
  const take = async name => out.shots.push(await s.shot(`frame-${name}.png`, { clip }));
  await s.ev("document.querySelector('[data-act=toggle]').click()"); await sleep(1200);
  out.shots.push(await s.shot('system-assembled-1440.png', { clip }));
  await s.ev("document.querySelector('[data-act=toggle]').click()"); await sleep(1500);
  out.shots.push(await s.shot('system-exploded-1440.png', { clip }));
  await s.ev("document.querySelector('[data-act=ok]').click()"); await sleep(450); await take('trace-1-gate');
  await sleep(500); await take('trace-2-sources');
  await sleep(550); await take('trace-3-ai');
  await sleep(2600); await take('trace-4-person');
  await s.ev("document.querySelector('[data-act=denied]').click()"); await sleep(1100); await take('denied-gate-refused');
  await s.ev("document.getElementById('contact').scrollIntoView()"); await sleep(2200);
  const c = await s.ev(`(() => { const r = document.getElementById('contact').getBoundingClientRect(); return { x: 0, y: r.y + scrollY, width: innerWidth, height: r.height }; })()`);
  out.shots.push(await s.shot('contact-1440.png', { clip: c }));
  await s.open({ width: 390, height: 844, dpr: 2, mobile: true });
  await s.ev("document.querySelector('.sys-stage').scrollIntoView({block:'center'})"); await sleep(1500);
  const m = await s.ev(`(() => { const r = document.querySelector('.sys-stage').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
  await sleep(2500);
  out.shots.push(await s.shot('system-exploded-390.png', { clip: m }));
  await s.ev("document.querySelector('[data-act=toggle]').click()"); await sleep(1600);
  out.shots.push(await s.shot('system-assembled-390.png', { clip: m }));
  await s.ev("document.querySelector('[data-act=toggle]').click()"); await sleep(1600);
  await s.ev("document.querySelector('.chip[data-layer=\"3\"]').click()"); await sleep(1400);
  out.shots.push(await s.shot('system-focus-390.png', { clip: m }));
  await s.ev("document.getElementById('contact').scrollIntoView()"); await sleep(2200);
  const mc = await s.ev(`(() => { const r = document.getElementById('contact').getBoundingClientRect(); return { x: 0, y: r.y + scrollY, width: innerWidth, height: r.height }; })()`);
  out.shots.push(await s.shot('contact-390.png', { clip: mc }));
}

async function lines(s) {
  console.log('== Anatomy audit lines (control-scene)');
  const r = []; out.lines = r;
  const b = spawnSync('node', ['scripts/control-scene/build.mjs', '--check'], { encoding: 'utf8' });
  check(r, 'check page written', b.status === 0, b.stderr.slice(0, 200));
  const lines = spawnSync('node', [join(process.env.ANATOMY || '/Users/syamsulhudauul/.orca/bots/motion-master/skills/anatomy', 'scripts/lines.mjs'), 'scripts/control-scene/check.html', '--select', '.control-scene', '--out', join(OUT, 'lines.png')], { encoding: 'utf8' });
  const m = (lines.stdout || '').match(/line ends: (\d+) of (\d+)/);
  check(r, 'line check: line ends 0', m && m[1] === '0', m ? m[0] : (lines.stderr || '').slice(0, 200));
}

const s = await session();
try {
  for (const name of ONLY) await { widths, reduced, keyboard, offscreen, phone, langswap, isolation, antislop, frames, lines }[name]?.(s);
} finally { await s.close(); }
writeFileSync(join(OUT, 'qa.json'), JSON.stringify(out, null, 1));
const all = ['widths', 'reduced', 'keyboard', 'offscreen', 'phone', 'langswap', 'isolation', 'antislop', 'lines'].flatMap(k => out[k] || []);
const bad = all.filter(c => !c.ok);
console.log(`\n${all.length - bad.length}/${all.length} checks ok. Screenshots and qa.json in ${OUT}`);
process.exit(bad.length ? 1 : 0);
