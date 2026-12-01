// Pure state helpers for the S2 system stage (plan 6.3). No DOM: scripts/test-system-model.mjs runs this in Node.
// Truth model: one request, five stops. The page shows nothing the model does not say.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Exponential follow toward a target (tau seconds). dt in seconds. Frame-rate independent, no overshoot. */
export const follow = (cur, target, dt, tau = 0.14) => target + (cur - target) * Math.exp(-dt / tau);

/** Scroll progress 0..1 through a tall track: 0 when its top meets the pinned position, 1 when its end does. */
export function progressFor(trackTop, trackHeight, viewportHeight, pinTop = 72) {
  const span = Math.max(1, trackHeight - viewportHeight + pinTop);
  return clamp((pinTop - trackTop) / span);
}

/** The first 45% of the track pulls the cabinet apart; after that it stays apart. */
export const explodeFor = (progress) => clamp(progress / 0.45);

/** Beat index 1..4 for a scroll progress: assembled, pulled apart, follow a request, start with one. */
export function beatAt(progress) {
  if (progress < 0.12) return 1;
  if (progress < 0.45) return 2;
  if (progress < 0.75) return 3;
  return 4;
}

/**
 * The request path. tier is the layer the step happens in; key is the copy key of its text; point names the
 * anchor the token rides to. The ok route fetches data and ends at a person; the denied route stops at the gate.
 */
export function traceSteps(variant) {
  if (variant === 'denied') {
    return [
      { tier: 2, key: 'trace.no1', point: 'gate', result: 'denied' },
      { tier: 4, key: 'trace.no2', point: 'logRow' },
      { tier: 5, key: 'trace.no3', point: 'deskLamp' },
    ];
  }
  return [
    { tier: 2, key: 'trace.ok1', point: 'gate' },
    { tier: 1, key: 'trace.ok2', point: 'stop1' },
    { tier: 3, key: 'trace.ok3', point: 'stop3' },
    { tier: 4, key: 'trace.ok4', point: 'logRow' },
    { tier: 5, key: 'trace.ok5', point: 'approveTray' },
  ];
}

/** Which Wann pose each moment asks for (plan 6.4). block, approve and rest run on idle stand-ins until art exists. */
export function mascotFor({ explode = 0, focus = null, step = null, variant = 'ok', done = false }) {
  if (step !== null) {
    const steps = traceSteps(variant);
    if (done) return variant === 'denied' ? 'block' : 'approve';
    if (step === 0) return variant === 'denied' ? 'block' : 'hold';
    return 'idle';
  }
  if (focus) return 'inspect';
  if (explode > 0.2) return 'point';
  return 'idle';
}

/** The key of the bubble Wann says at a moment. */
export function bubbleFor({ explode = 0, step = null, variant = 'ok', done = false }) {
  if (step !== null && done) return variant === 'denied' ? 'wann.no' : 'wann.ok';
  if (step === null && explode > 0.2) return 'wann.apart';
  return null;
}

/** Position of a viewBox point for a tier at an explode value (the tier rises by its offset). */
export const at = (p, offsets, tier, explode) => ({ x: p.x, y: p.y - (offsets[tier] || 0) * explode });

/** Viewport frame (phones): zoom and translate, in viewBox units, that centre a rect in the view with padding. */
export function frameFor(rect, vb = [0, 0, 720, 900], pad = 1.18, maxZoom = 2.2) {
  const [, , vw, vh] = vb;
  const zoom = clamp(Math.min(vw / (rect.w * pad), vh / (rect.h * pad)), 1, maxZoom);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const tx = clamp(vw / 2 - cx * zoom, vw - vw * zoom, 0);
  const ty = clamp(vh / 2 - cy * zoom, vh - vh * zoom, 0);
  return { zoom, tx, ty };
}

/** Union of rects. */
export function union(rects) {
  const x0 = Math.min(...rects.map(r => r.x)), y0 = Math.min(...rects.map(r => r.y));
  const x1 = Math.max(...rects.map(r => r.x + r.w)), y1 = Math.max(...rects.map(r => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
