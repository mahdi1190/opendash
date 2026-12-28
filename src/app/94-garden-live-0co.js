/* ============================================================
   ONE WORLD FOR TWO: what the pages say to each other about the state of things (team SYNC-WORLD, Fleetwater 4.1). Run by the page and
   by lib/friends/live.mjs alike, so it only knows its own words: no garden, no page.
   MESSAGES (gl:co): { ops: [{ o, k, n, v, t, w }] }.
     k: '<system>.<thing>', n: a whole number, v: a short word or numbers, t: for how many more seconds it holds (none: until it is changed), w: whose slot did it.
     a friend's page:      hi | ck (n: its own stamp) | set (k, n, v, t) | del (k)
     the garden's page:    fresh, row (k, n, v, t, w), del (k), ready | ck (n: the stamp it was sent, v: the garden's time in ms)
   Only what a thing in the garden is doing. No names, no tasks, nothing from the dashboard: `v` has no room for a sentence.
   ============================================================ */
const GCO2_OPS_MAX = 40;
const _OW_KEY = /^[a-z][a-z0-9]{0,7}\.[A-Za-z0-9_.,:|-]{1,60}$/, _OW_V = /^[A-Za-z0-9_.,:|;-]{0,80}$/;
/** One op as the other page may read it, or null. */
function coOpClean(op, toHost) {
  if (!op || typeof op !== 'object' || Array.isArray(op)) return null; const { o, k, n, v, t, w } = op, int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, key = typeof k === 'string' && _OW_KEY.test(k);
  if (o === 'hi') return toHost ? { o } : null;
  if (o === 'fresh' || o === 'ready') return toHost ? null : { o };
  if (o === 'ck') { if (!int(n, 0, 1e9)) return null; if (toHost) return { o, n }; return typeof v === 'string' && /^\d{12,14}$/.test(v) ? { o, n, v } : null; }
  if (o === 'del') return key ? { o, k } : null;
  if (o !== (toHost ? 'set' : 'row') || !key || !int(n, -1e9, 1e9) || v != null && (typeof v !== 'string' || !_OW_V.test(v)) || t != null && !int(t, 1, 864000) || w != null && !int(w, 0, 9)) return null;
  const r = { o, k, n }; if (v) r.v = v; if (t != null) r.t = t; if (!toHost && w != null) r.w = w; return r;
}
/** '' when a whole message is in order, else why not. */
function coBodyBad(body, toHost) {
  if (!body || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > GCO2_OPS_MAX) return 'ops';
  for (const q of body.ops) if (!coOpClean(q, toHost)) return 'op'; return '';
}
