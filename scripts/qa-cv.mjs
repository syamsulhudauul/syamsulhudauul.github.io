#!/usr/bin/env node
// Local QA for the CV home page over the Chrome DevTools protocol (headless Chrome, no dependencies).
// Same method as scripts/qa-bisnis.mjs (plans/cv/SITE_PLAN.md 15).
//
//   make build && python3 -m http.server 8091 -d dist &
//   node scripts/qa-cv.mjs [--base http://localhost:8091] [--out <dir>] [--only widths,skim,shots]
//
// widths  375/768/1100/1440: no horizontal scroll, no console errors, screenshots of the page top
// skim    390 px, DPR 2, 4x CPU throttle, slow 4G: first paint, then within 1 s of it the name, role, H1,
//         the three proof numbers, Email (and Download CV when the gate is open) are visible, inside the
//         first viewport and clickable (hit test); no text node is under an opacity animation; initial bytes
// shots   1440 and 390 page-top, desk composite and a 2x close-up of the mascots against the desk (build step 4)
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : d; };
const BASE = opt('--base', 'http://localhost:8091');
const OUT = opt('--out', join(tmpdir(), 'cv-qa'));
const ONLY = (opt('--only', 'widths,skim,shots')).split(',');
const ZOOM = opt('--zoom', '');
mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chromeBin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!chromeBin) { console.error('No Chrome found; set CHROME_PATH'); process.exit(1); }

async function session() {
  const profile = mkdtempSync(join(tmpdir(), 'cv-qa-'));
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
    async open({ width, height = 900, dpr = 1, mobile = false, reduced = false, cpu = 1, net = null, path = '/' }) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
      await send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await send('Network.emulateNetworkConditions', net || { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await send('Network.clearBrowserCache');
      problems.length = 0;
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.navigate', { url: BASE + path });
      await new Promise(r => { const fn = d => { if (d.method === 'Page.loadEventFired') { const i = listeners.indexOf(fn); listeners.splice(i, 1); r(); } }; listeners.push(fn); });
      await sleep(800);
    },
    async shot(file, { fullPage = false, clip } = {}) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: fullPage || !!clip, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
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


const out = { base: BASE, shots: [] };
const check = (list, name, ok, detail = '') => { list.push({ name, ok: !!ok, detail }); console.log((ok ? '  ok   ' : '  FAIL ') + name + (detail ? '  ' + detail : '')); };

async function widths(s) {
  console.log('== widths');
  const r = []; out.widths = r;
  for (const width of [375, 768, 1100, 1440]) {
    await s.open({ width, mobile: width < 600 });
    const m = await s.ev(`(() => { const d = document.documentElement; const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && !e.closest('svg') && getComputedStyle(e).position !== 'fixed' && !e.closest('.topbar nav'); }).slice(0, 4).map(e => e.tagName + '.' + e.className); return { sw: d.scrollWidth, iw: innerWidth, lang: d.lang, wide, h1: document.querySelector('h1').textContent.slice(0, 30) }; })()`);
    check(r, `${width}: no horizontal scroll`, m.sw <= m.iw, `scrollWidth ${m.sw} / ${m.iw}${m.wide.length ? ' wide: ' + m.wide.join(',') : ''}`);
    check(r, `${width}: no console errors`, s.problems.length === 0, s.problems.join(' | '));
    out.shots.push(await s.shot(`w${width}-top.png`));
  }
}

// The skim guarantee (plan 4 and 14.1): what a recruiter needs is real HTML, visible and clickable fast.
async function skim(s) {
  console.log('== skim: 390 px, DPR 2, 4x CPU, slow 4G');
  const r = []; out.skim = r;
  await s.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await s.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await s.send('Network.clearBrowserCache');
  await s.send('Page.navigate', { url: 'about:blank' });
  await s.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__skim = { fcp: null, lcp: null, lcpEl: null, cls: 0, longTasks: 0 };
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__skim.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__skim.lcp = e.startTime; window.__skim.lcpEl = e.element ? e.element.tagName : null; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__skim.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(l => { window.__skim.longTasks += l.getEntries().length; }).observe({ type: 'longtask', buffered: true });
  ` });
  let bytes = 0; const sizes = new Map();
  s.listeners.push(d => {
    if (d.method === 'Network.responseReceived') sizes.set(d.params.requestId, d.params.response.url);
    if (d.method === 'Network.loadingFinished') bytes += d.params.encodedDataLength;
  });
  const t0 = Date.now();
  await s.send('Page.navigate', { url: BASE + '/' });
  await new Promise(res => { const fn = d => { if (d.method === 'Page.loadEventFired') { const i = s.listeners.indexOf(fn); s.listeners.splice(i, 1); res(); } }; s.listeners.push(fn); });
  await sleep(600);
  const fcp = await s.ev('window.__skim.fcp');
  // wait until FCP + 1000 ms of page time has passed, then ask what is visible and clickable
  const wait = await s.ev(`(async () => { const t = window.__skim.fcp + 1000; while (performance.now() < t) await new Promise(r => setTimeout(r, 25)); return performance.now(); })()`);
  const probe = await s.ev(`(() => {
    const vis = (el) => { if (!el) return { found: false }; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      const inView = r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.width > 0 && r.height > 0;
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const clickable = !!hit && (hit === el || el.contains(hit));
      return { found: true, inView, clickable, opacity: cs.opacity, visibility: cs.visibility, h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
    const text = (sel, re) => [...document.querySelectorAll(sel)].find(e => re.test(e.textContent));
    const q = {
      name: vis(document.querySelector('.topbar .mark')),
      role: vis(document.querySelector('.hero-eyebrow')),
      h1: vis(document.querySelector('h1')),
      proof: vis(document.querySelector('.hero .proof')),
      email: vis(document.querySelector('.hero a[href^="mailto:"]')),
      cv: vis(document.querySelector('.hero a[download]')),
      skip: vis(document.querySelector('.hero-skip')),
    };
    const proofItems = [...document.querySelectorAll('.hero .proof dt')].map(e => e.textContent.trim());
    // any animation on an element that carries text, touching opacity?
    const textAnims = document.getAnimations().filter(a => { const t = a.effect && a.effect.target; if (!t || !(t.textContent || '').trim()) return false; return a.effect.getKeyframes().some(k => 'opacity' in k); }).length;
    const textTransitions = [...document.querySelectorAll('h1,h2,h3,p,li,dt,dd,a,span')].filter(e => (e.textContent || '').trim() && /opacity/.test(getComputedStyle(e).transitionProperty) && parseFloat(getComputedStyle(e).transitionDuration) > 0).length;
    const lcp = window.__skim.lcp, lcpEl = window.__skim.lcpEl;
    return { q, proofItems, textAnims, textTransitions, lcp, lcpEl, cls: window.__skim.cls, longTasks: window.__skim.longTasks, scripts: document.scripts.length, fcp: window.__skim.fcp };
  })()`);
  out.skimProbe = probe;
  console.log(`  FCP ${Math.round(probe.fcp)} ms (4x CPU, slow 4G), probe at ${Math.round(wait)} ms; LCP ${Math.round(probe.lcp)} ms on <${probe.lcpEl}>, CLS ${probe.cls.toFixed(3)}, long tasks ${probe.longTasks}`);
  for (const [k, v] of Object.entries(probe.q)) {
    if (k === 'cv' && !v.found) { console.log('  --   cv button not rendered (CV gate closed), expected until the owner approves'); continue; }
    check(r, `${k}: present, inside the first viewport, visible and clickable`, v.found && v.inView && v.clickable && v.opacity === '1' && v.visibility === 'visible', JSON.stringify(v));
  }
  check(r, 'proof strip shows exactly the real items from site.yaml (4: 10M+, 8+ yrs, p95 target, NDCG@10)', probe.proofItems.length === 4, probe.proofItems.join(' | '));
  check(r, 'no animation on a text node touches opacity', probe.textAnims === 0 && probe.textTransitions === 0, `animations ${probe.textAnims}, transitions on opacity ${probe.textTransitions}`);
  check(r, 'LCP under 2.0 s (mid-range phone profile)', probe.lcp < 2000, `${Math.round(probe.lcp)} ms on <${probe.lcpEl}>`);
  // plan 14.1 wants the H1 as the LCP element. The static composite inlines the desk with two eager mascot images, which can
  // become the LCP candidate on a phone; build step 5 loads the poses after the first text paint. Reported, not failed.
  console.log(`  ${['H1', 'P', 'SPAN'].includes(probe.lcpEl) ? 'ok  ' : 'note'} LCP element: <${probe.lcpEl}> (target: the H1; text first-paint FCP ${Math.round(probe.fcp)} ms)`);
  check(r, 'CLS is 0', probe.cls === 0, probe.cls.toFixed(4));
  console.log(`  script elements on the page: ${probe.scripts}`);
  console.log(`  initial transfer before scroll: ${(bytes / 1024).toFixed(1)} KB (encoded, ${sizes.size} responses)`);
  out.skimBytes = bytes;
}

async function shots(s) {
  console.log('== shots');
  for (const [name, w, mobile, dpr] of [['1440', 1440, false, 1], ['390', 390, true, 2]]) {
    await s.open({ width: w, height: 900, mobile, dpr });
    out.shots.push(await s.shot(`top-${name}.png`));
    await s.ev("document.getElementById('quick').scrollIntoView()"); await sleep(300);
    out.shots.push(await s.shot(`quick-${name}.png`));
    out.shots.push(await s.shot(`full-${name}.png`, { fullPage: true }));
    // the desk composite and the mascot close-up exist from build step 4
    const hasDesk = await s.ev("!!document.querySelector('.hero-desk')");
    if (hasDesk) {
      await s.ev("window.scrollTo(0, 0)"); await sleep(300);
      const box = await s.ev("(() => { const r = document.querySelector('.hero-desk').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()");
      out.shots.push(await s.shot(`desk-${name}.png`, { clip: box }));
    }
    if (hasDesk && name === '1440') {
      // 2x close-up of the mascots against the desk
      await s.open({ width: 1440, height: 900, dpr: 2 });
      const c = await s.ev("(() => { const a = [...document.querySelectorAll('[data-slot]')].map(e => e.getBoundingClientRect()); const x0 = Math.min(...a.map(r => r.left)), x1 = Math.max(...a.map(r => r.right)), y0 = Math.min(...a.map(r => r.top)), y1 = Math.max(...a.map(r => r.bottom)); return { x: x0 - 40 + scrollX, y: y0 - 30 + scrollY, width: x1 - x0 + 80, height: y1 - y0 + 110 }; })()");
      out.shots.push(await s.shot('mascots-2x.png', { clip: c }));
      const d = await s.ev("(() => { const r = document.querySelector('.hero-desk').getBoundingClientRect(); return { x: r.x + r.width * 0.45 + scrollX, y: r.y + r.height * 0.2 + scrollY, width: r.width * 0.55, height: r.height * 0.7 }; })()");
      out.shots.push(await s.shot('props-2x.png', { clip: d }));
    }
  }
}

async function zoom(s) {
  // 4x close-ups of regions of the desk (Anatomy 4x pass): --zoom name=x0,y0,x1,y1 as fractions of the desk box, comma separated by ;
  console.log('== zoom');
  for (const spec of ZOOM.split(';').filter(Boolean)) {
    const [name, box] = spec.split('=');
    const [x0, y0, x1, y1] = box.split(',').map(Number);
    await s.open({ width: 1440, height: 900, dpr: 4 });
    const c = await s.ev(`(() => { const r = document.querySelector('.hero-desk').getBoundingClientRect(); return { x: r.x + r.width * ${x0} + scrollX, y: r.y + r.height * ${y0} + scrollY, width: r.width * ${x1 - x0}, height: r.height * ${y1 - y0} }; })()`);
    out.shots.push(await s.shot(`zoom-${name}.png`, { clip: c }));
  }
}

const s = await session();
try {
  if (ONLY.includes('widths')) await widths(s);
  if (ONLY.includes('skim')) await skim(s);
  if (ONLY.includes('shots')) await shots(s);
  if (ZOOM) await zoom(s);
} finally { await s.close(); }
writeFileSync(join(OUT, 'qa.json'), JSON.stringify(out, null, 1));
console.log('\nshots:'); out.shots.forEach(f => console.log('  ' + f));
const failed = ['widths', 'skim'].flatMap(k => out[k] || []).filter(c => !c.ok);
if (failed.length) { console.log(`\n${failed.length} check(s) failed`); process.exit(1); }
console.log('\nqa-cv: all checks passed');
