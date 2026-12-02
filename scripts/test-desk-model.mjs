#!/usr/bin/env node
// Unit test of static/cv/js/desk.model.js (plan 6.3): monotonic assembly, derived mascot states, reduced motion.
import assert from 'node:assert/strict';
await import('../static/cv/js/desk.model.js'); // a browser script: it registers DeskModel on globalThis
const M = globalThis.DeskModel;

let s = M.create();
assert.deepEqual(s.assembled, { monitor: false, shelf: false, phone: false });
assert.equal(M.derive(s).uul, 'idle');
s = M.enter(s, 1);
assert.deepEqual(s.assembled, { monitor: true, shelf: false, phone: false });
assert.equal(M.derive(s).uul, 'present');
s = M.hover(s, { tile: 2 });
assert.equal(M.derive(s).zaff, 'think');
assert.equal(M.derive(s).tile, 2);
s = M.hover(s, {});
assert.equal(M.derive(s).zaff, 'idle');
s = M.enter(s, 2);
assert.equal(M.derive(s).uul, 'work', 'ambient at the desk while the stack is read');
assert.equal(M.derive(M.hover(s, { board: 1 })).board, 1);
assert.equal(M.derive(M.hover(s, { board: 1 })).zaff, 'explain', 'explain while a stack tier is read');
assert.equal(M.derive(s).zaff, 'idle');
assert.equal(M.derive(M.hover(s, { tile: 1 })).zaff, 'idle', 'think only while reading a case on beat 1');
s = M.enter(s, 3);
assert.equal(M.derive(s).uul, 'point');
assert.equal(M.derive(s).uulMaxMs, 8000);
// scrolling back up never takes anything apart
s = M.enter(s, 1);
assert.deepEqual(s.assembled, { monitor: true, shelf: true, phone: true });
s = M.enter(s, 0);
assert.deepEqual(s.assembled, { monitor: true, shelf: true, phone: true });
// jumping straight to the last beat assembles everything before it
assert.deepEqual(M.enter(M.create(), 3).assembled, { monitor: true, shelf: true, phone: true });
// reduced motion: all props from the start, mascots on idle
const r = M.create({ reduced: true });
assert.deepEqual(r.assembled, { monitor: true, shelf: true, phone: true });
assert.equal(M.derive(M.enter(r, 3)).uul, 'idle');
assert.equal(M.derive(M.hover(M.enter(r, 1), { tile: 0 })).zaff, 'idle');
assert.equal(M.derive(M.hover(M.enter(r, 2), { board: 0 })).zaff, 'idle');
assert.equal(M.derive(M.enter(r, 2)).uul, 'idle');
// states are values: the old one is not mutated
const a = M.create(); M.enter(a, 3); assert.equal(a.beat, 0);
console.log('desk model: all assertions passed');
