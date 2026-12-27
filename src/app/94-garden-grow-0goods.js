/* ============================================================
   GOODS TOGETHER: what two pages say to each other about farm stalls and baskets (team GROW, Fleetwater 4.0). Run by the page and by
   lib/friends/live.mjs alike, so it only knows its own words: no garden, no page.
   MESSAGES (gl:gr): { ops: [{ o, k, b, n, t }] }.  k: 's.<x>,<y>' a stall (the cell it stands on), 'b.<id>' a basket. t: JSON.
     a friend's page asks: hi | do (k: the verb, b: this ask, t: its words) | got (b: goods that came) | due (as below, for the garden's owner)
     the garden's page:    fresh, row, del, ready | ok, no (b: the ask, t: why) | due (b, t: { i: [[item, n]], c: coins, y: 'sold' | 'back' })
                           deal (k: stall, n: which caller, t: what they make of it) | talked (k, n) | said (t, n: whose slot did it)
     a row is written for the one who reads it: of each thing how many there are and how many of those are theirs.
   Goods and coins only. No names, no tasks, nothing from the dashboard.
   ============================================================ */
const GCO_OPS_MAX = 10;
const GCO_DO = Object.freeze(['put', 'box', 'price', 'notes', 'in', 'talk', 'btake', 'bgrab', 'bset', 'bgive', 'btip', 'bput', 'bhome', 'bdrop']);
const _GCO_ITEM = /^[a-z]{2,8}(:[A-Za-z0-9_.-]{1,40})?$/, _GCO_KEY = /^(s\.\d{1,4},\d{1,4}|b\.[A-Za-z0-9_-]{1,24})$/, _GCO_ID = /^[A-Za-z0-9_-]{1,40}$/;
const _gcoInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const _gcoList = (v, w, max) => Array.isArray(v) && v.length <= max && v.every(q => Array.isArray(q) && q.length === w && typeof q[0] === 'string' && _GCO_ITEM.test(q[0]) && _gcoInt(q[1], 1, 999) && (w < 3 || _gcoInt(q[2], 0, q[1])));
/** A row as the other page may read it, or null. */
function gcoRowClean(k, v) {
  if (typeof k !== 'string' || !_GCO_KEY.test(k) || !v || typeof v !== 'object') return null;
  if (k[0] === 's') { if (!_gcoList(v.t, 3, 6) || !_gcoInt(v.p, 0, 2) || !_gcoInt(v.c, 0, 199999) || !_gcoInt(v.m, 0, v.c) || !Array.isArray(v.l) || v.l.length > 6 || !v.l.every(q => Array.isArray(q) && q.length === 4 && _GCO_ID.test(q[0]) && _GCO_ITEM.test(q[1]) && _gcoInt(q[2], 1, 99) && _gcoInt(q[3], 0, 99))) return null; return { t: v.t.map(q => q.slice()), p: v.p, c: v.c, m: v.m, l: v.l.map(q => q.slice()), e: v.e ? 1 : 0 }; }
  if (!_gcoList(v.t, 3, 8) || !_gcoInt(v.x, 0, 99999) || !_gcoInt(v.y, 0, 99999) || !_gcoInt(v.h, -1, 9)) return null; return { t: v.t.map(q => q.slice()), x: v.x, y: v.y, h: v.h };
}
/** What a friend asks with a verb: { s: stall 'x,y', id: basket, i: item, n, x, y (tenths of a cell), w: whose slot, k: which caller }, or null. */
function gcoAskClean(verb, a) {
  if (!GCO_DO.includes(verb) || !a || typeof a !== 'object') return null; const o = {}, s = () => typeof a.s === 'string' && /^\d{1,4},\d{1,4}$/.test(a.s) && !!(o.s = a.s), id = () => typeof a.id === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(a.id) && !!(o.id = a.id), it = () => typeof a.i === 'string' && _GCO_ITEM.test(a.i) && _gcoInt(a.n, 1, 40) && !!(o.i = a.i) && (o.n = a.n) > 0;
  const ok = verb === 'put' ? s() && it() : verb === 'talk' ? s() && _gcoInt(a.k, 0, 1e9) && (o.k = a.k, true) : ['box', 'price', 'notes', 'in'].includes(verb) ? s() : verb === 'btake' ? true : verb === 'bput' ? id() && it() : verb === 'btip' ? id() && s() : verb === 'bgive' ? id() && _gcoInt(a.w, 0, 9) && (o.w = a.w, true) : verb === 'bset' ? id() && _gcoInt(a.x, 0, 99999) && _gcoInt(a.y, 0, 99999) && (o.x = a.x, o.y = a.y, true) : id();
  return ok ? o : null;
}
function gcoOpClean(op, toHost) {
  if (!op || typeof op !== 'object' || Array.isArray(op)) return null; const { o, k, b, n, t } = op, J = () => { if (typeof t !== 'string' || t.length > 1500) return null; try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }, bid = typeof b === 'string' && _GCO_ID.test(b);
  if (o === 'due') { const v = J(); if (!bid || !v || !_gcoList(v.i, 2, 12) || !_gcoInt(v.c, 0, 199999) || !['sold', 'back'].includes(v.y)) return null; return { o, b, t: JSON.stringify({ i: v.i, c: v.c, y: v.y }) }; }
  if (o === 'got') return bid ? { o, b } : null;
  if (toHost) { if (o === 'hi') return { o }; if (o !== 'do' || !bid) return null; const a = gcoAskClean(k, J()); return a ? { o, k, b, t: JSON.stringify(a) } : null; }
  if (o === 'fresh' || o === 'ready') return { o };
  if (o === 'row') { const v = gcoRowClean(k, J()); return v ? { o, k, t: JSON.stringify(v) } : null; }
  if (o === 'del') return typeof k === 'string' && _GCO_KEY.test(k) ? { o, k } : null;
  if (o === 'ok') return bid ? { o, b } : null;
  if (o === 'no') return bid && typeof t === 'string' && t.length <= 160 ? { o, b, t } : null;
  if (o === 'said') return typeof t === 'string' && t.length <= 200 && _gcoInt(n, 0, 9) ? { o, t, n } : null;
  if (o === 'talked') return typeof k === 'string' && _GCO_KEY.test(k) && _gcoInt(n, 0, 1e9) ? { o, k, n } : null;
  if (o === 'deal') { const v = J(); if (typeof k !== 'string' || !_GCO_KEY.test(k) || !_gcoInt(n, 0, 1e9) || !v || !['buy', 'doubt', 'cold', 'dear', 'empty'].includes(v.verdict) || typeof v.say !== 'string' || v.say.length > 240 || v.item != null && !_GCO_ITEM.test(v.item)) return null; const d = { verdict: v.verdict, say: v.say }; if (v.item) Object.assign(d, { item: v.item, n: _gcoInt(v.n, 1, 99) ? v.n : 1, price: _gcoInt(v.price, 0, 99999) ? v.price : 0 }); if (v.won) d.won = true; return { o, k, n, t: JSON.stringify(d) }; }
  return null;
}
/** '' or what is wrong with a whole message. */
function gcoBodyBad(body, toHost) { if (!body || typeof body !== 'object' || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > GCO_OPS_MAX) return 'ops'; for (const o of body.ops) if (!gcoOpClean(o, toHost)) return 'op'; return ''; }
