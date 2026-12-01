#!/usr/bin/env node
// Screenshot a local page with headless Chrome over CDP (no dependencies).
//   node scripts/shot.mjs --url http://localhost:8090/bisnis/enterprise/ --out shot.png [--w 1440] [--h 900] [--dpr 1]
//        [--lang id|en] [--full] [--sel '#system'] [--clip x,y,w,h] [--eval 'js run before the shot'] [--wait 400]
// --sel crops to that element's box; --full captures the whole page; --eval runs after load, before the shot.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const has = n => argv.includes(n);
const url = opt('--url'), out = opt('--out');
if (!url || !out) { console.error('need --url and --out'); process.exit(1); }
const W = +opt('--w', 1440), H = +opt('--h', 900), DPR = +opt('--dpr', 1), WAIT = +opt('--wait', 500);
const bin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!bin) { console.error('no Chrome'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'shot-'));
const chrome = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((ok, fail) => {
  let t = ''; chrome.stderr.on('data', c => { t += c; const m = t.match(/ws:\/\/[^:]+:(\d+)\//); if (m) ok(+m[1]); });
  setTimeout(() => fail(new Error('chrome did not start')), 20000);
});
const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const waiting = new Map(); const logs = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { const { ok, fail } = waiting.get(m.id); waiting.delete(m.id); m.error ? fail(new Error(m.error.message)) : ok(m.result); }
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
});
const send = (method, params = {}) => new Promise((ok, fail) => { const i = ++id; waiting.set(i, { ok, fail }); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: W < 600 });
const lang = opt('--lang');
if (lang) await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('preferred_lang','${lang}')}catch(e){}` });
if (has('--reduced')) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.navigate', { url });
await new Promise(r => { const h = e => { if (JSON.parse(e.data).method === 'Page.loadEventFired') { ws.removeEventListener('message', h); r(); } }; ws.addEventListener('message', h); });
await sleep(WAIT);
const ev = opt('--eval');
if (ev) { const r = await send('Runtime.evaluate', { expression: ev, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) console.error('eval error', r.exceptionDetails.text); await sleep(WAIT); }
let clip;
if (opt('--sel')) {
  const r = await send('Runtime.evaluate', { expression: `(()=>{const e=document.querySelector(${JSON.stringify(opt('--sel'))});if(!e)return null;const b=e.getBoundingClientRect();return [b.x+scrollX,b.y+scrollY,b.width,b.height]})()`, returnByValue: true });
  if (!r.result.value) { console.error('selector not found'); process.exit(2); }
  const [x, y, w, h] = r.result.value; clip = { x, y, width: w, height: h, scale: 1 };
} else if (opt('--clip')) { const [x, y, w, h] = opt('--clip').split(',').map(Number); clip = { x, y, width: w, height: h, scale: 1 }; }
const shot = await send('Page.captureScreenshot', { format: opt('--format', 'png'), quality: +opt('--quality', 90), captureBeyondViewport: has('--full') || !!clip, ...(clip ? { clip } : {}) });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
if (logs.length) console.log('console errors:\n  ' + logs.join('\n  '));
console.log('wrote', out);
ws.close(); chrome.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
