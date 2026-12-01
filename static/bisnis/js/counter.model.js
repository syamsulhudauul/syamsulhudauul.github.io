// S2 scene state (plan 6.4): one pure module, no DOM. Works as a browser global and under Node.
//
//   state   { chats, book, pack, sorted }  four flags; the plan's idle -> chaosChats -> chaosBook -> sorted
//           beats 0..3 are views over them.
//   rules   tapPhone    -> chats on          tapBook -> book on          tapPack -> pack on
//           sort        -> sorted (from any state, prints the labels)    reset  -> idle
//           beat(n)     -> 0 idle, 1 chats, 2 chats + book + pack, 3 sorted
//   derived everything the page shows comes from the data lists, so nothing on screen is a made-up number:
//           pileSize and queueLength follow chats.length, labelsPrinted follows parcels.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CounterModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const initial = () => ({ chats: false, book: false, pack: false, sorted: false });

  function reduce(state, action) {
    switch (action.type) {
      case 'tapPhone': return state.sorted ? state : { ...state, chats: true };
      case 'tapBook': return state.sorted ? state : { ...state, book: true };
      case 'tapPack': return state.sorted ? state : { ...state, pack: true };
      case 'sort': return { ...state, sorted: true };
      case 'reset': return initial();
      case 'beat': {
        const n = action.beat;
        if (n <= 0) return initial();
        if (n === 1) return { chats: true, book: false, pack: false, sorted: false };
        if (n === 2) return { chats: true, book: true, pack: true, sorted: false };
        return { chats: true, book: true, pack: true, sorted: true };
      }
      default: return state;
    }
  }

  // data: { chats: [...], parcels: number }. pointing is a timed input the page sets after beat 3 settles.
  function derive(state, data, pointing) {
    const n = data.chats.length;
    const pileSize = state.sorted ? 0 : state.chats ? n : 0;
    const queueLength = state.sorted ? n : 0;
    const labelsPrinted = state.sorted ? data.parcels : 0;
    const beat = state.sorted ? 3 : state.book || state.pack ? 2 : state.chats ? 1 : 0;
    const chaos = state.sorted ? 0 : state.chats ? 1 : 0;
    const inputs = { chaos, book: state.book && !state.sorted, sorted: state.sorted, pointing: !!(pointing && state.sorted) };
    return {
      beat, pileSize, queueLength, labelsPrinted, inputs,
      classes: { 's-chats': state.chats && !state.sorted, 's-book': state.book && !state.sorted, 's-pack': state.pack && !state.sorted, 's-sorted': state.sorted },
      mascot: {
        uul: inputs.pointing ? 'point' : state.sorted ? 'relief' : chaos > 0 ? 'worry' : 'idle',
        zaff: state.sorted ? 'cheer' : inputs.book ? 'think' : 'idle',
      },
    };
  }

  return { initial, reduce, derive };
});
