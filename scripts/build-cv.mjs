#!/usr/bin/env node
// Builds the CV PDF from content/cv/cv.html with headless Chrome (no dependencies).
//
//   node scripts/build-cv.mjs [--out content/cv/Syamsul-Huda-CV.draft.pdf]
//
// The draft PDF stays under content/cv/, which the site builder never copies to dist/.
// After the owner approves, build with --out static/cv/files/Syamsul-Huda-CV.pdf.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const i = process.argv.indexOf('--out');
const out = resolve(i >= 0 ? process.argv[i + 1] : 'content/cv/Syamsul-Huda-CV.draft.pdf');
const src = resolve('content/cv/cv.html');
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => p && existsSync(p));
if (!chrome) { console.error('No Chrome found; set CHROME_PATH'); process.exit(1); }
execFileSync(chrome, ['--headless=new', '--no-pdf-header-footer', '--disable-gpu', `--print-to-pdf=${out}`, `file://${src}`], { stdio: 'ignore' });
console.log('wrote', out);
