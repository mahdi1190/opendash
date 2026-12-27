/* ============================================================
   THE MAP'S WAYS, PLAYED (26 Dec 2026, map v6). The feet's side of the three floors is 94-garden-world-1map6.js; this file is what you
   press, what friends see, and the way there when it crosses floors. Nothing here names a place: every row is read from the layout.
     gardenMap6ActRows(px, py)   the prompts: a ladder, a hatch, a lift, a rope, a zip line (stairs and cave mouths are simply walked on to),
                                 and the carts and ferries
     gardenTripTo(pt, then, o)   walk to a spot on any floor (o.layer; else the floor you are on, else the ground): down the ladder, along,
                                 up the steps. null when a plain walk does it
     gardenLayerTell()           tell friends which floor you are on (a word with where you are: their copy of you goes there)
   FRIENDS: A.pl is the floor of a friend's figure. The word is 'act-layer0/1/2'; it is said again when someone arrives and every 6 s while
   you are off the ground, and the garden's snapshot carries it (pw ['u', 'layer', 1] or ['o', 'layer', 2]).
   On the older maps every wrap below hands straight on.
   ============================================================ */
const _g6 = { trip: null, comp: [null, null, null], seen: '', told: 0, tellAt: [], rows: null, trunks: null };
/* ---------- the prompts ---------- */
const G6_RIDE = Object.freeze({ cart: ['Ride with the carter', 'the carter'], ferry: ['Take the ferry', 'the ferry'] });
function _g6RideWords(r, from) { const to = from ? r.b : r.a, c = gardenIslandCells6(), z = _gi6At(c, 'zone', to[0], to[1]), R = z && c.regions.get(z), k = /^ferry/.test(r.kind) ? 'ferry' : 'cart'; return G6_RIDE[k][0] + (R ? ' to ' + R.name : r.to ? ' to ' + r.to[from ? 1 : 0] : ''); }
function gardenMap6ActRows(px, py) {
  const out = []; if (!GARDEN_MAP6 || _m6.ride) return out; const s = _m6.pl;
  for (const l of gardenLinks()) {
    if (s === 1 && l.walk || !l.ask && /stair|mouth|adit|steps|ramp|rock-step|icehouse/.test(l.kind)) continue;
    const e = l.a.layer === s ? l.a : l.b.layer === s ? l.b : null; if (!e || Math.hypot(e.x - px, (e.y - py) * .8) > 1.35 || l.kind === 'zip-line' && !s) continue;   // (a line runs one way: nothing to press at its foot)
    const to = e === l.a ? l.b : l.a, up = to.layer > s || s === 1, W = M6_ASK[l.as || l.kind] || ['Go down', 'Go up'], down1 = l.a.layer === 0 && l.b.layer === 1, first = e === l.a;
    out.push({ key: 'way:' + l.id, src: 'way:' + l.id, act: 'way', kind: l.kind, words: up && /^stair/.test(l.kind) && l.name && !/stair/.test(l.name) ? 'Go up to ' + l.name : W[(down1 ? first : up) ? 0 : 1], name: l.name || '', x: e.x, y: e.y, pri: 2, run: () => { gardenLinkGo(l); return true; } });
  }
  if (!s) gardenRides().forEach((r) => { for (const [e, at] of [[1, r.a], [0, r.b]]) if (Math.hypot(at[0] - px, (at[1] - py) * .8) < 1.9) out.push({ key: 'ride:' + r.id + e, src: 'ride:' + r.id, act: 'way', kind: r.kind, words: _g6RideWords(r, e), name: r.name || '', x: at[0], y: at[1], pri: 1, run: () => gardenRideGo(r) }); });
  return out;
}
if (typeof gartActNearby === 'function') {
  const _g6Near0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    if (!GARDEN_MAP6) return _g6Near0(); if (typeof _gw === 'undefined' || !_gw.on || _m6.ride || gardenRiding()) return [];
    const mine = gardenMap6ActRows(_gw.px, _gw.py).concat(gardenRideRows()), used = new Set(mine.map(r => r.kind));
    // off the ground only what stands on your own floor is in reach: the play things there and the ways
    const rest = _m6.pl ? (typeof gardenPlayActRows === 'function' ? gardenPlayActRows(_gw.px, _gw.py) : []) : _g6Near0();
    const say = mine.filter(r => r.note), first = say.length && rest[0] && rest[0].stranger;   // (at a stop: when it comes matters more than a stranger who waits for it too; they are the next thing you can choose)
    if (first) return mine.filter(r => !r.note).concat(say, rest);
    return mine.filter(r => !r.note).concat(rest.filter(r => !(r.play && used.has(r.kind) && r.act === 'p-' + r.kind)), mine.filter(r => r.note));
  };
}
/* ---------- what the map stands, in the words the game's moves know ---------- */
const G6_KIND = Object.freeze({ 'mossy-bench': 'bench', 'long-bench': 'bench', 'stone-seat': 'seat', 'yard-trough': 'trough', 'bird-bath': 'bath', haystack: 'hay', haycock: 'hay', 'fallen-log': 'log-seat', 'chopping-block': 'stump', stump: 'stump', campfire: 'campfire', swing: 'swing', hammock: 'hammock', 'log-pile': 'log-pile', trough: 'trough', signpost: 'signpost', brazier: 'fire' });
const G6_FRONT = [90, 180, -90, 0];
function _g6Things() {
  const T = gardenIslandData().things; if (_g6.rows && _g6.src === T) return _g6.rows; _g6.src = T; const known = new Set((gardenIslandData().static || []).map(r => r.id)), out = [];
  T.rows.forEach((r, n) => { const kind = T.kinds[r[0]], k = G6_KIND[kind]; if (!k || r[4] || r[5] && known.has(r[5]) || !GARDEN_KINDS[k]) return; const K = T.kind[kind], f = (K && K.foot) || [-.5, .5, -.5, .5], q = ((Math.round((r[3] || 0) / 90) % 4) + 4) % 4, side = q & 1, w = side ? (f[3] - f[2]) / .8 * .8 : f[1] - f[0], h = (side ? f[1] - f[0] : f[3] - f[2]) / .8;
    out.push({ id: r[5] || 'pt-' + n, kind: k, x: r[1], y: r[2] + h / 2, w: Math.max(.6, w), h: Math.max(.4, h), front: G6_FRONT[q], name: r[6] || '', src: 'thing', drawn: false, art: kind, m6: { x: r[1], y: r[2], turn: r[3] || 0, w: f[1] - f[0], d: f[3] - f[2] } }); });
  return (_g6.rows = out);
}
if (typeof gardenThingsPlaced === 'function') { const _g6Placed0 = gardenThingsPlaced; gardenThingsPlaced = function () { return GARDEN_MAP6 ? gardenMore6().filter(r => r.kind) : _g6Placed0().filter(r => !r.map); }; }   // eslint-disable-line no-func-assign
if (typeof gardenAffordThings === 'function') {
  const _g6Aff0 = gardenAffordThings; let was = null, now = null;
  gardenAffordThings = function () { const L = _g6Aff0(); if (!GARDEN_MAP6) return L; if (was === L && now) return now; was = L; const T = gardenIslandData(), by = new Map((T.static || []).map(s => [s.id, s])); for (const t of L) { const s = t.static && !t.m6 && by.get(t.id); if (s && s.cx != null) { const f = ((T.things.kind[s.kind] || {}).foot) || [-.5, .5, -.4, .4]; t.m6 = { x: s.cx, y: s.cy, turn: s.turn || 0, w: f[1] - f[0], d: f[3] - f[2], fixed: 1 }; } } return (now = L.filter(t => t.src !== 'painted').concat(_g6Things())); };   // eslint-disable-line no-func-assign
}
if (typeof gardenLevels === 'function') { const _g6Lev0 = gardenLevels; gardenLevels = function () { return GARDEN_MAP6 ? [] : _g6Lev0(); }; }   // eslint-disable-line no-func-assign
if (typeof gardenTunnels === 'function') { const _g6Tun0 = gardenTunnels; gardenTunnels = function () { return GARDEN_MAP6 ? [] : _g6Tun0(); }; }   // eslint-disable-line no-func-assign
/** Every trunk on the ground, as the tree moves (climb, hide, a nap) read them. */
if (typeof _gwPaintedTrunks === 'function') {
  const _g6Tr0 = _gwPaintedTrunks;
  _gwPaintedTrunks = function (D) {   // eslint-disable-line no-func-assign
    if (!GARDEN_MAP6) return _g6Tr0(D); if (_g6.trunks && _g6.tsrc === D) return _g6.trunks; _g6.tsrc = D; const T = D.things, out = [];
    T.rows.forEach((r) => { const k = T.kinds[r[0]]; if (r[4] || !/^tree-|^(great-oak|big-trunk)$/.test(k)) return; const f = T.kind[k].foot, sp = k.replace(/^tree-/, ''); out.push({ x0: r[1] + f[0], x1: r[1] + f[1], y0: r[2] + f[2] / .8, y1: r[2] + f[3] / .8, sp: sp === 'great-oak' || sp === 'big-trunk' ? 'oak' : sp }); });
    return (_g6.trunks = out);
  };
}
/* ---------- walking there, whatever floor it is on ---------- */
/** Which parts of a floor you can walk between: a number for every open cell, the same number where the feet can go from one to the other. */
function _g6Comp(s) {
  const W = GARDEN_WORLD, C = W.cols, N = C * W.rows, g = s === _m6.pl ? _gwGridNow() : s ? _m6SheetGrid(s) : _gw.grid; if (!g) return null; const old = _g6.comp[s]; if (old && old.g === g) return old.c;
  const c = new Uint16Array(N), st = new Int32Array(N); let n = 0; for (let i = 0; i < N; i++) { if (g[i] || c[i]) continue; n++; let p = 0; st[p++] = i; c[i] = n; while (p) { const k = st[--p], x = k % C; for (const q of [x ? k - 1 : -1, x < C - 1 ? k + 1 : -1, k - C, k + C]) if (q >= 0 && q < N && !g[q] && !c[q]) { c[q] = n; st[p++] = q; } } }
  _g6.comp[s] = { g, c }; return c;
}
function _g6At(s, x, y) { const c = _g6Comp(s), C = GARDEN_WORLD.cols; if (!c) return 0; const i = Math.floor(x), j = Math.floor(y); for (let r = 0; r <= 2; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const X = i + a, Y = j + b; if (X < 0 || Y < 0 || X >= C || Y >= GARDEN_WORLD.rows) continue; const v = c[Y * C + X]; if (v) return v; } return 0; }
/** The ways to take from your feet to (x, y) on floor s, in order ([] when a plain walk does it, null when there is none). */
function gardenWayAcross(x, y, s) {
  const s0 = _m6.pl, c0 = _g6At(s0, _gw.px, _gw.py), c1 = _g6At(s, x, y); if (!c0 || !c1) return null; if (s0 === s && c0 === c1) return [];
  const L = gardenLinks(), E = []; L.forEach((l) => { E.push({ l, e: l.a, o: l.b }, { l, e: l.b, o: l.a }); }); for (const n of E) n.c = _g6At(n.e.layer, n.e.x, n.e.y);
  const cost = E.map(() => 1e9), from = E.map(() => -1), done = E.map(() => 0), d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); E.forEach((n, i) => { if (n.e.layer === s0 && n.c === c0) cost[i] = d(n.e, { x: _gw.px, y: _gw.py }); });
  let end = -1, best = 1e9;
  for (;;) { let i = -1, b = best; for (let k = 0; k < E.length; k++) if (!done[k] && cost[k] < b) { b = cost[k]; i = k; } if (i < 0) break; done[i] = 1; const n = E[i]; if (_m6LinkWhy(n.l, n.e.layer)) continue; const oc = _g6At(n.o.layer, n.o.x, n.o.y), w = cost[i] + 4; if (n.o.layer === s && oc === c1 && w + d(n.o, { x, y }) < best) { best = w + d(n.o, { x, y }); end = i; } E.forEach((m, k) => { if (!done[k] && m.l !== n.l && m.e.layer === n.o.layer && m.c === oc && w + d(m.e, n.o) < cost[k]) { cost[k] = w + d(m.e, n.o); from[k] = i; } }); }
  if (end < 0) return null; const out = []; for (let i = end; i >= 0; i = from[i]) out.unshift({ l: E[i].l, e: E[i].e }); return out;
}
function gardenTripTo(pt, then, o) {
  if (!GARDEN_MAP6 || o && o.leg || !pt) return null; _g6.trip = null; if (_m6.ride) return false; const s = o && o.layer != null ? o.layer : _m6.pl && !_gwFree(pt.x, pt.y) && !_gwNearestFreePt(pt.x, pt.y, 1.5) ? 0 : _m6.pl;
  const way = gardenWayAcross(pt.x, pt.y, s); if (!way || !way.length) return null; _g6.trip = { way, pt, then, o }; _g6Next(); return true;
}
function _g6Next() {
  const T = _g6.trip; if (!T) return; const n = T.way[0], w = window.GardenNative && GardenNative.world(), go = (p, f, o) => w && w.walkTo ? w.walkTo(p, f, Object.assign({}, o, { leg: 1 })) : gardenWalkToPoint(p, f, Object.assign({}, o, { leg: 1 }));
  if (!n) { _g6.trip = null; go(T.pt, T.then, T.o); return; }
  if (!go({ x: n.e.x, y: n.e.y }, () => { if (_g6.trip === T && !_m6.ride && T.way[0] === n) gardenLinkGo(n.l); }, { radius: 1.5 })) _g6.trip = null;
}
document.addEventListener('opendash:garden', (ev) => { const d = ev.detail, T = _g6.trip; if (!d || d.kind !== 'layer' || !T || !T.way.length) return; const l = T.way[0].l; if (Math.hypot(d.x - l.a.x, d.y - l.a.y) < .1 || Math.hypot(d.x - l.b.x, d.y - l.b.y) < .1) { T.way.shift(); setTimeout(() => { if (_g6.trip === T && !(_gw.keys && _gw.keys.size)) _g6Next(); }, 0); } else _g6.trip = null; });
/* ---------- the lake stands where the story has it: in your garden, or in the friend's you are in ---------- */
function _g6Mere(now) {
  if (now < (_g6.mereT || 0) || typeof usGet !== 'function') return; _g6.mereT = now + 700; const lv = Math.max(0, Math.min(4, Number(usGet('wl')) || 0)); if (lv === _m6.mere) return;
  const up = lv < _m6.mere; gardenMereSet(lv); if (!up || _m6.pl || _m6.ride || _gwFree(_gw.px, _gw.py)) return;
  const p = _gwNearestFreePt(_gw.px, _gw.py, 40) || GARDEN_WORLD.start; gardenLayerGo(0, p.x, p.y);   // (it filled round your feet: you are on the bank)
}
document.addEventListener('opendash:story-water', () => { _g6.mereT = 0; });
/* ---------- friends ---------- */
function gardenLayerTell() { _g6.told = performance.now(); if (typeof _gaTell === 'function' && typeof _gll !== 'undefined' && _gll.actors && _gll.actors.size) _gaTell('layer' + _m6.pl, _gw.px, _gw.py); }
function _g6Retell(now) {
  if (!GARDEN_MAP6 || typeof _gll === 'undefined' || !_gll.actors || !_gll.actors.size) return; const sig = [..._gll.actors.keys()].join(','); if (sig !== _g6.seen) { _g6.seen = sig; _g6.tellAt = [now + 1500, now + 5000]; }
  if (_g6.wasPl !== _m6.pl) { _g6.wasPl = _m6.pl; _g6.tellAt = [now + 700, now + 2500]; }
  const due = _g6.tellAt.length && now >= _g6.tellAt[0]; if (due) _g6.tellAt.shift(); if (due && (_m6.pl || _g6.everOff) || _m6.pl && now - _g6.told > 6000) gardenLayerTell(); if (_m6.pl) _g6.everOff = true;
}
/** With the floor taken to be s for a moment (a friend's walk is planned on the friend's floor, not on yours). */
function _g6On(s, fn) { const pl = _m6.pl, fg = _gw.frameGrid, gq = _gw.gq; if (pl === s) return fn(); _m6.pl = s; _gw.frameGrid = null; _gw.gq = null; try { return fn(); } finally { _m6.pl = pl; _gw.frameGrid = fg; _gw.gq = gq; } }
/* The vale's people live on the ground, whatever floor you are on: their day is worked out on the ground's own map. */
/* eslint-disable no-func-assign */
{
  const ground = (f) => function (...a) { return GARDEN_MAP6 && _m6.pl ? _g6On(0, () => f(...a)) : f(...a); };
  if (typeof _vfrFrame === 'function') _vfrFrame = ground(_vfrFrame); if (typeof _vfgFrame === 'function') _vfgFrame = ground(_vfgFrame); if (typeof _vfrBegin === 'function') _vfrBegin = ground(_vfrBegin);
  if (typeof _vfpGridKey === 'function') _vfpGridKey = ground(_vfpGridKey); if (typeof _vfpBuildSlice === 'function') _vfpBuildSlice = ground(_vfpBuildSlice);
}
/* eslint-enable no-func-assign */
function _g6Remote(A, s, x, y) { if (A.leap6) { if ((A.pl || 0) === s) return; A.leap6 = null; } if (A.link6) { if (A.link6.s1 === s) return; A.link6 = null; }   // (still on their way there, as seen from here)
  const far = A.pl !== s || Math.hypot(A.x - x, A.y - y) > 3; A.pl = s; if (far) { A.x = x; A.y = y; A.tx = null; A.way = null; A.moving = false; } }
if (typeof _gllEmoteAt === 'function') {
  const _g6Em0 = _gllEmoteAt;
  _gllEmoteAt = function (A, ev) {   // eslint-disable-line no-func-assign
    const go = GARDEN_MAP6 && A && ev && /^act-(cart|ferry)$/.exec(String(ev.e)); if (go) { if (Number.isFinite(ev.x) && Number.isFinite(ev.y)) gardenRideFriend(A, go[1], ev.x, ev.y); return; }
    const up = GARDEN_MAP6 && A && ev && /^act-way([012])$/.exec(String(ev.e)); if (up) { if (Number.isFinite(ev.x) && Number.isFinite(ev.y)) gardenWayFriend(A, +up[1], ev.x, ev.y); return; }
    const m = GARDEN_MAP6 && A && ev && /^act-layer([012])$/.exec(String(ev.e)); if (!m) return _g6Em0(A, ev); if (Number.isFinite(ev.x) && Number.isFinite(ev.y)) _g6Remote(A, +m[1], ev.x, ev.y);
  };
}
if (typeof _glhWalk === 'function') {
  const _g6Walk0 = _glhWalk;
  _glhWalk = function (A, ev) {   // eslint-disable-line no-func-assign
    const s = GARDEN_MAP6 ? gardenLayerOf(A) : 0; if (!GARDEN_MAP6 || !s && !_m6.pl) return _g6Walk0(A, ev); if (!s) return _g6On(0, () => _g6Walk0(A, ev));
    if (!Number.isFinite(ev.x) || !Number.isFinite(ev.y)) return; let turns = null;   // (off the ground: along that floor, never refused for the land above or below it)
    try { const way = _g6On(s, () => (_gwFree(ev.x, ev.y) ? _gwRoute({ x: A.x, y: A.y }, { x: ev.x, y: ev.y }) : null)); if (way && way.length > 1) turns = way.slice(0, -1).slice(0, 12).map(p => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]); } catch (e) { turns = null; }
    _gllWalkVia(A, turns, ev.x, ev.y); if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, ...(turns ? { r: turns } : {}), ...(Number.isInteger(ev.h) ? { h: ev.h } : {}) });
  };
}
if (typeof gardenDepthWire === 'function') { const _g6Wire0 = gardenDepthWire; gardenDepthWire = function () { const o = _g6Wire0(); if (GARDEN_MAP6) { delete o.pw; if (_m6.pl) o.pw = [_m6.pl === 1 ? 'u' : 'o', 'layer', _m6.pl]; } return o; }; }   // eslint-disable-line no-func-assign
if (typeof _gduPlaceFromSnap === 'function') { const _g6Snap0 = _gduPlaceFromSnap; _gduPlaceFromSnap = function (A, snap) { const pw = snap && snap.pw; if (!GARDEN_MAP6 || !Array.isArray(pw) || pw[1] !== 'layer') return _g6Snap0(A, snap); if (A && A._gduPw !== pw) { A._gduPw = pw; A.pl = pw[2] === 1 || pw[2] === 2 ? pw[2] : 0; } }; }   // eslint-disable-line no-func-assign
/* ---------- each frame ---------- */
if (typeof gartActFrame === 'function') {
  const _g6Frame0 = gartActFrame;
  gartActFrame = function () { if (GARDEN_MAP6) { try { _g6Mere(performance.now()); _g6Retell(performance.now()); } catch (e) { /* alone */ } if (_g6.trip && _gw.keys && _gw.keys.size) _g6.trip = null; } return _g6Frame0(); };   // eslint-disable-line no-func-assign
}
