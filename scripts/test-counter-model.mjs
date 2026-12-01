// Unit tests for static/bisnis/js/counter.model.js. Run: node scripts/test-counter-model.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// the model is a classic browser script (a package.json with type=module would make require() treat it as ESM),
// so load it the way the browser does: run it with a `self` to hang CounterModel on
const root = {};
new Function('self', readFileSync(new URL('../static/bisnis/js/counter.model.js', import.meta.url), 'utf8'))(root);
const M = root.CounterModel;
const data = { chats: [1, 2, 3, 4, 5], parcels: 3 };
const run = (...types) => types.reduce((s, type) => M.reduce(s, typeof type === 'string' ? { type } : type), M.initial());

test('idle shows nothing piled and nothing queued', () => {
  const d = M.derive(M.initial(), data);
  assert.deepEqual([d.beat, d.pileSize, d.queueLength, d.labelsPrinted], [0, 0, 0, 0]);
  assert.equal(d.mascot.uul, 'idle');
});
test('tapping the phone piles every chat and Uul worries', () => {
  const d = M.derive(run('tapPhone'), data);
  assert.deepEqual([d.beat, d.pileSize, d.mascot.uul, d.mascot.zaff], [1, 5, 'worry', 'idle']);
});
test('book and packing table combine with the chats; Zaff thinks', () => {
  const d = M.derive(run('tapPhone', 'tapBook', 'tapPack'), data);
  assert.equal(d.beat, 2);
  assert.equal(d.mascot.zaff, 'think');
  assert.ok(d.classes['s-chats'] && d.classes['s-book'] && d.classes['s-pack']);
});
test('book alone does not make Uul worry', () => {
  assert.equal(M.derive(run('tapBook'), data).mascot.uul, 'idle');
});
test('sorting works from any state and the counts come from the data', () => {
  for (const s of [M.initial(), run('tapPhone'), run('tapBook'), run('tapPhone', 'tapBook', 'tapPack')]) {
    const d = M.derive(M.reduce(s, { type: 'sort' }), data);
    assert.deepEqual([d.beat, d.pileSize, d.queueLength, d.labelsPrinted], [3, 0, 5, 3]);
    assert.deepEqual([d.mascot.uul, d.mascot.zaff], ['relief', 'cheer']);
    assert.equal(d.classes['s-chats'], false);
  }
});
test('taps after sorting change nothing until reset', () => {
  const sorted = run('sort');
  assert.deepEqual(M.reduce(sorted, { type: 'tapPhone' }), sorted);
  assert.deepEqual(M.reduce(sorted, { type: 'reset' }), M.initial());
});
test('pointing only counts once sorted', () => {
  assert.equal(M.derive(run('tapPhone'), data, true).mascot.uul, 'worry');
  assert.equal(M.derive(run('sort'), data, true).mascot.uul, 'point');
});
test('beats map to states', () => {
  const beats = [0, 1, 2, 3].map(n => M.derive(M.reduce(M.initial(), { type: 'beat', beat: n }), data).beat);
  assert.deepEqual(beats, [0, 1, 2, 3]);
});
