#!/usr/bin/env node
// Unit tests for the pure S2 model: node scripts/test-system-model.mjs
import assert from 'node:assert/strict';
import { follow, progressFor, explodeFor, beatAt, traceSteps, mascotFor, bubbleFor, at, frameFor, union, clamp } from '../static/bisnis/enterprise/js/system.model.js';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok  ', name); };

t('follow converges without overshoot', () => {
  let v = 0;
  for (let i = 0; i < 400; i++) { v = follow(v, 1, 1 / 60); assert.ok(v <= 1 + 1e-12); }
  assert.ok(Math.abs(v - 1) < 1e-3);
});
t('follow is frame-rate independent', () => {
  let a = 0, b = 0;
  for (let i = 0; i < 60; i++) a = follow(a, 1, 1 / 60);
  for (let i = 0; i < 30; i++) b = follow(b, 1, 1 / 30);
  assert.ok(Math.abs(a - b) < 1e-9);
});
t('progress is 0 before the track and 1 after it', () => {
  assert.equal(progressFor(500, 2000, 900), 0);
  assert.equal(progressFor(-5000, 2000, 900), 1);
  const mid = progressFor(72 - 600, 2000, 900);
  assert.ok(mid > 0.4 && mid < 0.6, String(mid));
});
t('explode finishes at 45% progress and stays', () => {
  assert.equal(explodeFor(0), 0);
  assert.equal(explodeFor(0.45), 1);
  assert.equal(explodeFor(0.9), 1);
});
t('beats follow progress in order', () => {
  const beats = [0, 0.1, 0.2, 0.5, 0.8, 1].map(beatAt);
  assert.deepEqual(beats, [1, 1, 2, 3, 4, 4]);
});
t('ok trace has five stops ending with a person; denied has three and never reaches sources', () => {
  const ok = traceSteps('ok'), no = traceSteps('denied');
  assert.equal(ok.length, 5); assert.equal(no.length, 3);
  assert.equal(ok[4].tier, 5); assert.ok(ok.some(s => s.tier === 1));
  assert.ok(!no.some(s => s.tier === 1), 'denied must not fetch from sources');
  assert.equal(no[0].result, 'denied');
  assert.deepEqual(new Set(ok.map(s => s.key)).size, 5);
});
t('trace copy keys exist in the right shape', () => {
  for (const s of [...traceSteps('ok'), ...traceSteps('denied')]) assert.match(s.key, /^trace\.(ok|no)\d$/);
});
t('mascot poses follow the plan table', () => {
  assert.equal(mascotFor({ explode: 0 }), 'idle');
  assert.equal(mascotFor({ explode: 1 }), 'point');
  assert.equal(mascotFor({ explode: 1, focus: 3 }), 'inspect');
  assert.equal(mascotFor({ step: 0, variant: 'ok' }), 'hold');
  assert.equal(mascotFor({ step: 0, variant: 'denied' }), 'block');
  assert.equal(mascotFor({ step: 2, variant: 'ok' }), 'idle');
  assert.equal(mascotFor({ step: 4, variant: 'ok', done: true }), 'approve');
  assert.equal(mascotFor({ step: 2, variant: 'denied', done: true }), 'block');
});
t('bubbles', () => {
  assert.equal(bubbleFor({ explode: 1 }), 'wann.apart');
  assert.equal(bubbleFor({ step: 4, done: true }), 'wann.ok');
  assert.equal(bubbleFor({ step: 2, variant: 'denied', done: true }), 'wann.no');
  assert.equal(bubbleFor({ explode: 0 }), null);
});
t('tier positions rise by their offset', () => {
  assert.deepEqual(at({ x: 10, y: 500 }, { 3: 100 }, 3, 0.5), { x: 10, y: 450 });
  assert.deepEqual(at({ x: 10, y: 500 }, {}, 1, 1), { x: 10, y: 500 });
});
t('frameFor keeps the rect inside the view', () => {
  const r = { x: 150, y: 300, w: 300, h: 500 };
  const f = frameFor(r);
  assert.ok(f.zoom >= 1 && f.zoom <= 2.2);
  const sx = r.x * f.zoom + f.tx, ex = (r.x + r.w) * f.zoom + f.tx;
  assert.ok(sx >= -1 && ex <= 721, `${sx} ${ex}`);
  assert.deepEqual(frameFor({ x: 0, y: 0, w: 720, h: 900 }), { zoom: 1, tx: 0, ty: 0 });
});
t('union and clamp', () => {
  assert.deepEqual(union([{ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 20, h: 3 }]), { x: 0, y: 0, w: 25, h: 10 });
  assert.equal(clamp(5), 1);
});
console.log(`${n} passed`);
