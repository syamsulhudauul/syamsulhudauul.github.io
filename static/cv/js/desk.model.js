// Pure model of the desk stage (plan 6.3). No DOM, so scripts/test-desk-model.mjs can run it in Node.
//   beat:      0 base, 1 projects, 2 stack, 3 contact (scroll, or tabs on a phone)
//   assembled: { monitor, shelf, phone }, monotonic: entering beat n assembles every prop up to n and nothing
//              is ever taken apart again, so scrolling back up is stable
//   hover:     tile (a case card) and board (a stack tier), both null when nothing is hovered or focused
// uul: present on beat 1, work (ambient, no timer) on beat 2, point on beat 3. zaff: think on a case card, explain on a stack tier.
// Reduced motion or no motion: everything is assembled from the start and the mascots stay on idle.
(function (root) {
  'use strict';
  const PROPS = ['monitor', 'shelf', 'phone'];

  function create(opts) {
    const reduced = !!(opts && opts.reduced);
    return { beat: 0, reduced, assembled: { monitor: reduced, shelf: reduced, phone: reduced }, tile: null, board: null };
  }
  function enter(state, beat) {
    const assembled = Object.assign({}, state.assembled);
    PROPS.forEach((p, i) => { if (beat >= i + 1) assembled[p] = true; });
    return Object.assign({}, state, { beat, assembled });
  }
  function hover(state, h) {
    return Object.assign({}, state, { tile: h.tile == null ? null : h.tile, board: h.board == null ? null : h.board });
  }
  // what the stage should show: which mascot pose each character is asked for and which prop is lit
  function derive(state) {
    const calm = state.reduced;
    return {
      uul: calm ? 'idle' : state.beat === 1 ? 'present' : state.beat === 3 ? 'point' : state.beat === 2 ? 'work' : 'idle',
      uulMaxMs: state.beat === 3 ? 8000 : 6000,
      zaff: calm ? 'idle' : state.beat === 1 && state.tile != null ? 'think' : state.beat === 2 && state.board != null ? 'explain' : 'idle',
      props: Object.assign({}, state.assembled),
      tile: state.beat >= 1 ? state.tile : null,
      board: state.beat >= 2 ? state.board : null,
    };
  }
  const api = { PROPS, create, enter, hover, derive };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DeskModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
