/* ============================================================
   LOOSE THINGS IN THE GARDEN: the simulation (94-garden-phys-0sim.js) laid on the garden's own ground, water and walls. Kinds: 94-garden-phys-1rules.js. Friends: 94-garden-phys-3live.js.
     gardenPhysFrame(dt)                once a picture, after everybody has walked (94-garden-native-world.js update)
     gardenPhysWalk(dx, dy, dt)         your own step, in cells: slower behind something heavy, round what will not move, past people without walking through them
     gardenPhysActRows(px, py)          what E offers for what is loose beside you
     gardenPhysSpawn(kind, x, y, o)     a new loose thing anybody can kick: o { h, vx, vh, vz, s, hold }. Friends see it too
     gardenPhysHolding()                what you carry ({ id, kind, K }) or null; gardenPhysPut() sets it down, gardenPhysThrow(k) throws it
     GardenPhysSolids.push(fn)          more walls: fn(x, z, r, s, h) gives stills (gardenPhysStill, each made ONCE) or null. The whole garden's solids come through gardenPhysSolids()
   A thing: { id, kind, K, s floor, home {x, z, a} | null, b the body, n, own, ... }
   ============================================================ */
const _gpx = { W: null, by: new Map(), list: [], near: [], rows: null, me: null, crowd: new Map(), hold: null, t: 0, nearAt: -9, ghost: 0, stuck: 0, gone: new Map(), hits: [], lost: 0, cost: 0, role: '', made: 0 };
const GardenPhysSolids = []; window.GardenPhysSolids = GardenPhysSolids;
function _gpxV() { const V = window.Vale3D; return V && V.stand && V.height && V.waterY ? V : null; }
function gardenPhysOn() { return GARDEN_MAP6 && typeof _gw !== 'undefined' && _gw.on && Number.isFinite(_gw.px) && !!_gpxV() && !(typeof _grm !== 'undefined' && _grm && _grm.on); }
function _gpxMine() { return typeof _glHandsMe === 'function' && _glHandsMe() || 0; }
/* ---------- the ground: read once into small squares of an eighth of a unit ---------- */
const GPX_C = 4, GPX_N = 33, _gpxG = new Map(); let _gpxGt = 0;
function _gpxSquare(i, j, s) {
  const k = (s * 512 + j) * 512 + i; let q = _gpxG.get(k); if (q) return q; const w = _gpxBegun.get(k); if (w) _gpxBegun.delete(k); return _gpxSquareOn(w || _gpxSquareNew(i, j, s, k), 1e9);
}
/* One square is a thousand looks at the ground: those you are about to come to are begun before you are there, some rows a picture. */
const _gpxBegun = new Map();
function _gpxSquareNew(i, j, s, k) { const n = GPX_N * GPX_N; return { i, j, s, k, b: 0, any: 0, H: new Float32Array(n), L: new Float32Array(n), wet: new Uint8Array(n) }; }
function _gpxAhead(px, pz, s, vx, vz) {
  const V = _gpxV(); if (!V || !V.mayTake || V.covered || !V.playing) return; const seen = new Set();
  for (const [x, z] of [[px + vx, pz + vz], [px + vx * 2, pz + vz * 2], [px + 1.6, pz], [px - 1.6, pz], [px, pz + 1.6], [px, pz - 1.6]]) {
    const i = Math.floor(x / GPX_C), j = Math.floor(z / GPX_C), k = (s * 512 + j) * 512 + i; if (i < 0 || j < 0 || i > 511 || j > 511 || seen.has(k) || _gpxG.has(k)) continue; seen.add(k);
    const ms = V.mayTake('floor ahead', 1, 12); if (!ms) return; const t0 = performance.now(); let w = _gpxBegun.get(k); if (!w) { if (_gpxBegun.size > 12) _gpxBegun.delete(_gpxBegun.keys().next().value); _gpxBegun.set(k, w = _gpxSquareNew(i, j, s, k)); } if (_gpxSquareOn(w, t0 + ms)) _gpxBegun.delete(k); V.took(t0); return;
  }
}
function _gpxSquareOn(w, until) {
  if (_gpxG.size > 160) { let n = 40; for (const k of _gpxG.keys()) { if (!n--) break; _gpxG.delete(k); } }   // (the oldest go, never all of them at once)
  const V = _gpxV(), { i, j, s, k, H, L, wet } = w; let any = w.any;
  for (let b = w.b; b < GPX_N; b++) { if (b > w.b && performance.now() > until) { w.b = b; w.any = any; return null; } for (let a = 0; a < GPX_N; a++) { const x = i * GPX_C + a / 8, y = (j * GPX_C + b / 8) / .8, n = b * GPX_N + a; let h = 0, l = 0; try { l = V.height(x, y); h = V.stand(x, y, s); if (!s && _ghtWet(x, y)) { wet[n] = 1; any = 1; } } catch (e) { h = l; } H[n] = h; L[n] = l; } }
  const q = { H, L, wet, any }; _gpxG.set(k, q); return q;
}
/** The floor at (x, z) for something whose middle is at h: the deck when it is on it, the ground under it when it is below. */
function _gpxFloor(x, z, h, s) {
  const i = Math.floor(x / GPX_C), j = Math.floor(z / GPX_C); if (i < 0 || j < 0 || i > 511 || j > 511) return -40; const q = _gpxSquare(i, j, s), u = (x - i * GPX_C) * 8, v = (z - j * GPX_C) * 8, a = u | 0, b = v | 0, n = b * GPX_N + a, fu = u - a, fv = v - b;
  const lay = (H) => { const p = H[n], r = H[n + 1], o = H[n + GPX_N], w = H[n + GPX_N + 1], hi = Math.max(p, r, o, w), lo = Math.min(p, r, o, w); if (hi - lo > .11) return fu < .5 ? (fv < .5 ? p : o) : fv < .5 ? r : w; return (p * (1 - fu) + r * fu) * (1 - fv) + (o * (1 - fu) + w * fu) * fv; };   // (a step stays a step)
  const top = lay(q.H); if (h > top - .3) return top; const low = lay(q.L); return low < top - .3 ? low : top;
}
function _gpxWet(x, z) { const i = Math.floor(x / GPX_C), j = Math.floor(z / GPX_C); if (i < 0 || j < 0 || i > 511 || j > 511) return 1; const q = _gpxSquare(i, j, 0); return q.any && q.wet[Math.round((z - j * GPX_C) * 8) * GPX_N + Math.round((x - i * GPX_C) * 8)]; }
function _gpxGround(x, z, h, b) {
  const o = b.src, g = _gpxFloor(x, z, h, o ? o.s : 0); if (!o || !o.high) return g; const V = window.Vale3D, t = V.physTop ? V.physTop(x, z, h + .22) : null; return t != null && t > g ? t : g;
}
const _GPX_SF = { grass: { mu: .7, roll: 1.25, e: .85 }, wood: { mu: .55, roll: .8, e: .95 }, stone: { mu: .6, roll: .75, e: 1 }, sand: { mu: .85, roll: 2.6, e: .5 }, snow: { mu: .6, roll: 2.4, e: .5 }, ice: { mu: .06, roll: .12, e: .9 }, other: { mu: .62, roll: 1, e: .9 } };
const _gpxSfc = new Map(); let _gpxSfcT = 0;   // what the ground is made of, kept for half a unit square for a few seconds
function _gpxSurf(x, z, h, b) { const o = b.src; if (!o) return _GPX_SF.other; if (_gpx.t - (o.sfT || -9) > .2) { o.sfT = _gpx.t; if (_gpx.t - _gpxSfcT > 5 || _gpx.t < _gpxSfcT) { _gpxSfcT = _gpx.t; _gpxSfc.clear(); } const k = Math.floor(x * 2) * 4096 + Math.floor(z * 2); let s = _gpxSfc.get(k); if (s == null) { try { s = gardenBodySurface(x, z / .8) || ''; } catch (e) { s = ''; } _gpxSfc.set(k, s); } o.surf = s; o.sf = _GPX_SF[s] || (/stone|tile|cobble|rock|gravel/.test(s) ? _GPX_SF.stone : _GPX_SF.other); } return o.sf; }
const _gpxWat = { h: 0, fx: 0, fz: 0 };
function _gpxWater(x, z, h, b) {
  const o = b.src; if (o && o.s || !_gpxWet(x, z)) return null; const y = z / .8; if (_gpxIce(x, y)) return null; const w = _gpxV().waterY(x, y); if (h - b.R > w) return null; _gpxWat.h = w; _gpxWat.fx = _gpxWat.fz = 0;
  if (o && _gpx.t - (o.flT || -9) > .3) { o.flT = _gpx.t; const e = 1.2, a = _gpxV().waterY(x + e, y) - _gpxV().waterY(x - e, y), c = _gpxV().waterY(x, y + e / .8) - _gpxV().waterY(x, y - e / .8), l = Math.hypot(a, c), k = l > .004 ? Math.min(1.1, .25 + l * 4) / l : 0; o.fx = -a * k; o.fz = -c * k; }   // (a stream runs the way its face falls)
  if (o) { _gpxWat.fx = o.fx || 0; _gpxWat.fz = o.fz || 0; } return _gpxWat;
}
function _gpxIce(x, y) { try { return _gpxV().iceAt ? !!_gpxV().iceAt(x, y) : gardenIceOn6(x, y); } catch (e) { return false; } }
/* ---------- what stands still ---------- */
function _gpxStill(b, s) { if (b._ps) return b._ps; const V = _gpxV(), g = V.stand(b.x, b.z / .8, s), h = Math.max(.25, b.h || 1); return (b._ps = gardenPhysStill(b.round ? { x: b.x, z: b.z, h0: g - .6, h1: g + h, round: Math.max(b.hx, b.hz), e: .45, mat: 'wood' } : { x: b.x, z: b.z, h0: g - .6, h1: g + h, hx: b.hx, hz: b.hz, c: b.c, s: -b.s, e: .45, mat: 'wood' })); }
/** THE function every loose thing asks for what is solid near it: the map's things, your own things, and whatever else is pushed into GardenPhysSolids. */
function gardenPhysSolids(x, z, r, s, h, out) {
  out = out || []; const L = _m6Data(), W = GARDEN_WORLD, x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor((z - r) / .8), y1 = Math.floor((z + r) / .8);
  for (let y = y0; y <= y1; y++) for (let c = x0; c <= x1; c++) { if (c < 0 || y < 0 || c >= W.cols || y >= W.rows) continue; const l = L.at[s][y * W.cols + c]; if (l) for (const b of l) { const p = _gpxStill(b, s); if (!out.includes(p)) out.push(p); }
    if (!s && _gw.solids) { const m = _gw.solids.at.get(c + ',' + y); if (m) for (const q of m) { if (!q._ps) { const cx = (q.x0 + q.x1) / 2, cz = (q.y0 + q.y1) * .4, g = _gpxV().stand(cx, cz / .8, 0); q._ps = gardenPhysStill({ x: cx, z: cz, h0: g - .6, h1: g + (/tree/.test(q.src) ? 3 : 1), hx: (q.x1 - q.x0) / 2, hz: (q.y1 - q.y0) * .4, c: 1, s: 0, e: .45, mat: 'wood' }); } if (!out.includes(q._ps)) out.push(q._ps); } } }
  for (const f of GardenPhysSolids) { try { const m = f(x, z, r, s, h); if (m) for (const p of m) if (!out.includes(p)) out.push(p); } catch (e) { /* that wall is not there */ } } return out;
}
const _gpxOut = [];
function _gpxNear(x, z, r, b) {
  const o = b.src; if (!o) return null; const k = Math.floor(x * 4) * 4096 + Math.floor(z * 4); if (o.nk !== k || _gpx.t - o.nt > .5) { o.nk = k; o.nt = _gpx.t; o.nl = gardenPhysSolids(x, z, r + .45, o.s, b.h, []); }
  if (!o.high || !o.nl.length) return o.nl; const low = b.h - _gpx.W.low(b), V = window.Vale3D, t = V.physTop ? V.physTop(x, z, b.h + .05) : null; if (t == null || low < t - .07) return o.nl; _gpxOut.length = 0; for (const p of o.nl) if (p.h1 > b.h + .9 || !_gpxOver(p, x, z)) _gpxOut.push(p); return _gpxOut;   // (up on a thing it lies on the thing's own shape, not on its box)
}
function _gpxOver(p, x, z) { const dx = x - p.x, dz = z - p.z; if (p.round) return dx * dx + dz * dz < p.round * p.round * 1.1; return Math.abs(dx * p.c + dz * p.s) < p.hx + .06 && Math.abs(-dx * p.s + dz * p.c) < p.hz + .06; }
/* the walls that are fields: the rock under the ground, and the houses of the city (GardenCity7's lots: convex, solid up to the eaves) */
const _gpxSd = { d: 0, nx: 0, nz: 0 }; let _gpxLots = null;
function _gpxLotGrid() {
  const C = window.GardenCity7; if (!C || !C.lots) return null; if (_gpxLots && _gpxLots.C === C) return _gpxLots; const at = new Map(); _gpxLots = { C, at };
  for (const l of C.lots) { const P = l.poly.map(p => [p[0], p[1] * .8]), n = P.length, E = []; let a = 0; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } const sg = a > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1; E.push([dz / L * sg, -dx / L * sg, p[0], p[1]]); }
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]), R = { E, h1: (l.h || 0) + .4 + (l.floors || 1) * 1.9 }; for (let j = Math.floor((Math.min(...zs) - 1) / 4); j <= Math.floor((Math.max(...zs) + 1) / 4); j++) for (let i = Math.floor((Math.min(...xs) - 1) / 4); i <= Math.floor((Math.max(...xs) + 1) / 4); i++) { const k = j * 256 + i; (at.get(k) || at.set(k, []).get(k)).push(R); } }
  return _gpxLots;
}
function _gpxSolid(x, z, h, b, r) {
  const o = b.src, s = o ? o.s : 0; if (s === 1) { const L = _m6Data(), y = z / .8, d = _m6Sdf(L.sdf[1], x, y); if (d > r + .3) return null; const e = .2, gx = _m6Sdf(L.sdf[1], x + e, y) - _m6Sdf(L.sdf[1], x - e, y), gz = _m6Sdf(L.sdf[1], x, y + e / .8) - _m6Sdf(L.sdf[1], x, y - e / .8), n = Math.hypot(gx, gz) || 1; _gpxSd.d = d * .9; _gpxSd.nx = gx / n; _gpxSd.nz = gz / n; return _gpxSd; }
  const G = s ? null : _gpxLotGrid(), l = G && G.at.get(Math.floor(z / 4) * 256 + Math.floor(x / 4)); if (!l) return null; let best = null;
  for (const R of l) { if (h > R.h1) continue; let d = -1e9, N = null; for (const e of R.E) { const q = (x - e[2]) * e[0] + (z - e[3]) * e[1]; if (q > d) { d = q; N = e; } } if (d < r + .3 && (!best || d < _gpxSd.d)) { best = N; _gpxSd.d = d; _gpxSd.nx = N[0]; _gpxSd.nz = N[1]; } } return best ? _gpxSd : null;
}
/* ---------- the things there are ---------- */
function _gpxMake() {
  if (_gpx.rows) return; _gpx.rows = 1; const L = _m6Data(), T = L.D.things, W = GARDEN_WORLD, taken = [], add = (id, kind, s, x, z, a) => { if (GPX_ID.test(id) && GARDEN_LOOSE[kind] && !_gpx.by.has(id)) { const o = _gpxThing(id, kind, s, { x, z, a }); taken.push(o); } };
  const room = (s, x, z, r) => { const y = z / .8; return x > 2 && y > 2 && x < W.cols - 2 && y < W.rows - 2 && _m6In(L, s, x, y) > r + .12 && !_m6Hit(L, s, x, y, r, r) && !taken.some(o => o.s === s && Math.hypot(o.home.x - x, o.home.z - z) < r + _gpxWide(o.K) + .04); };
  const beside = (pre, kind, s, x, z, turn) => { const l = GARDEN_LOOSE_BESIDE[kind]; if (!l) return; const a = -(turn || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); l.forEach((q, k) => { const K = GARDEN_LOOSE[q[0]], r = _gpxWide(K); for (const [m, out] of [[1, 0], [-1, 0], [1, .35], [-1, .35], [1, .8]]) { const lx = q[1] * m + (out && Math.abs(q[1]) > .3 ? Math.sign(q[1] * m) * out : 0), lz = q[2] + out, X = x + lx * c + lz * n, Z = z - lx * n + lz * c; if (room(s, X, Z, r)) { add(pre + '.' + k, q[0], s, X, Z, a + (q[3] || 0) * Math.PI / 180); return; } } }); };
  T.rows.forEach((r, i) => { const k = GARDEN_LOOSE_MAP[T.kinds[r[0]]]; if (k) add('m' + i, k, r[4] || 0, r[1], r[2] * .8, -(r[3] || 0) * Math.PI / 180); });
  for (const r of gardenMore6()) { const k = GARDEN_LOOSE_MAP[r.art || r.kind]; if (k) add('x' + String(r.id).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24), k, r.layer || 0, r.x, r.y * .8, -(r.turn || 0) * Math.PI / 180); }
  T.rows.forEach((r, i) => beside('c' + i, T.kinds[r[0]], r[4] || 0, r[1], r[2] * .8, r[3])); for (const r of gardenMore6()) beside('d' + String(r.id).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 22), r.art || r.kind, r.layer || 0, r.x, r.y * .8, r.turn);
  if (typeof _gaHide !== 'undefined') { for (const r of T.rows) if (r[5] && GARDEN_LOOSE_MAP[T.kinds[r[0]]]) _gaHide.set(r[5], Infinity); for (const r of gardenMore6()) if (GARDEN_LOOSE_MAP[r.art || r.kind]) _gaHide.set(r.id, Infinity); }   // (the old way of using them, drawn on the spot, is over)
}
/** Is a kind of the map one of the loose ones? Then it is neither walked round nor drawn where the map has it. */
function gardenLooseOnMap(kind) { return !!GARDEN_LOOSE_MAP[kind] || typeof gardenPushed === 'function' && gardenPushed(kind); }   // (pushed: 94-garden-ride-7row.js)
function _gpxWide(K) { return K.shape === 'box' ? Math.hypot(K.hx, K.hz) * .85 : K.r || Math.max(K.r0 || 0, K.r1 || 0) || .07; }
function _gpxThing(id, kind, s, home) { const o = { id, kind, K: GARDEN_LOOSE[kind], s: s || 0, home, b: null, n: 0, own: 0, held: -1, off: [0, 0, 0], q: [0, 0, 0, 1], away: 0, seen: _gpx.t, said: -9, heard: -9, wetT: 0, high: 0, fresh: 1 }; _gpx.by.set(id, o); _gpx.list.push(o); return o; }
function _gpxBody(o, at) {
  if (o.b) return o.b; const K = o.K, W = _gpxWorld(), b = W.body(Object.assign({}, K, { kind: o.kind, id: o.id, src: o, x: at ? at.x : o.home.x, z: at ? at.z : o.home.z, h: 0, rest: 1 })); o.b = b; if (at) { W.place(b, at.x, at.h, at.z, at.q); } else _gpxHome(o); o.dx = b.x; o.dh = b.h; o.dz = b.z; for (let i = 0; i < 4; i++) o.q[i] = b.q[i]; return b;
}
/** Back where it belongs, standing. */
function _gpxHome(o) { const b = o.b, H = o.home; if (!b || !H) return; const c = Math.cos(H.a / 2), n = Math.sin(H.a / 2); b.held = false; o.held = -1; o.high = 0; _gpx.W.place(b, H.x, _gpxFloor(H.x, H.z, 99, o.s) + _gpx.W.lift(b) + .002, H.z, [0, n, 0, c]); _gpx.W.sleep(b); o.away = 0; o.wetT = 0; o.off[0] = o.off[1] = o.off[2] = 0; o.cut = 1; }
function _gpxDrop(o) { if (_gpx.hold === o) _gpx.hold = null; if (o.b) _gpx.W.remove(o.b); o.b = null; o.dead = 1; _gpx.by.delete(o.id); const i = _gpx.list.indexOf(o); if (i >= 0) _gpx.list.splice(i, 1); const j = _gpx.near.indexOf(o); if (j >= 0) _gpx.near.splice(j, 1); _gpx.gone.set(o.id, _gpx.t); }
function _gpxWorld() {
  if (_gpx.W) return _gpx.W; const W = _gpx.W = gardenPhysWorld({ ground: _gpxGround, surface: _gpxSurf, near: _gpxNear, solid: _gpxSolid, water: _gpxWater, on: _gpxEvent }); _gpx.me = W.mover({ id: 'me', r: .19, tall: 1.15, force: 70, bounce: .3 }); _gpx.me.on = false; return W;
}
function gardenPhysSpawn(kind, x, y, o) {
  o = o || {}; const K = GARDEN_LOOSE[kind]; if (!K || !gardenPhysOn()) return null; const mine = _gpx.list.filter(q => !q.home); if (mine.length >= GPX.most) { const old = mine.sort((a, b) => a.seen - b.seen)[0]; _gpxEnd(old); }
  const id = o.id || 's' + _gpxMine() + Math.floor(Math.random() * 1679616).toString(36).padStart(4, '0') + '.' + kind, s = o.s != null ? o.s : gardenLayer(), z = y * .8, T = _gpxThing(id, kind, s, null), W = _gpxWorld(); T.own = _gpxMine(); T.n = 1; const g = _gpxFloor(x, z, o.h != null ? o.h : 99, s); _gpxBody(T, { x, z, h: o.h != null ? o.h : g + (K.r || K.hy) + .01, q: [0, 0, 0, 1] }); T.high = 1; T.away = 1; W.throw(T.b, o.vx || 0, o.vh || 0, o.vz || 0); _gpx.near.push(T); T.say = 1; if (o.hold) gardenPhysTake(T); return T;
}
/** It is no more (a snowball that broke, the oldest of too many): friends are told. */
function _gpxEnd(o) { if (typeof gardenPhysTell === 'function') { o.n++; o.own = _gpxMine(); gardenPhysTell(o, GPX_ST.broke); } _gpxDrop(o); }
/* ---------- every picture ---------- */
function gardenPhysFrame(dt) {
  if (!gardenPhysOn()) { if (_gpx.me) _gpx.me.on = false; _gpx.due = null; return; } const t0 = performance.now(), W = _gpxWorld(); _gpx.t += dt; _gpxMake(); const px = _gw.px, pz = _gw.py * .8;
  if (_gpx.t - _gpx.nearAt > .4 || _gpx.lost) { _gpx.nearAt = _gpx.t; _gpx.lost = 0; _gpxSort(px, pz); }
  if (_gpx.due && _gpx.t >= _gpx.due.t) { const f = _gpx.due.fn; _gpx.due = null; f(); } _gpxPeople(dt, px, pz); W.step1 = W.awake > 14 ? 1 / 75 : GPH_STEP; W.step(Math.min(dt, .1), W.awake > 14 ? 4 : 12);   // (a whole heap tumbling: longer steps, and slow motion before a slow picture)
  for (const o of _gpx.near) { const b = o.b; if (!b) continue; if (!b.rest && !b.held) _gpxLook(o, dt); _gpxShown(o, dt); }
  if (_gpx.hold) _gpxCarry(_gpx.hold, dt); if (typeof gardenRestFriends === 'function') gardenRestFriends(dt);
  if (typeof gardenPhysLive === 'function') gardenPhysLive(dt); for (const h of _gpx.hits.splice(0)) _gpxFeel(h);
  if (dt > 0) { const k = 1 / Math.max(dt, .008), cut = (v) => Math.max(-6, Math.min(6, v * k)); if (_gpx.wx != null) _gpxAhead(px, pz, gardenLayer(), cut(px - _gpx.wx), cut(pz - _gpx.wz)); _gpx.wx = px; _gpx.wz = pz; }
  const ms = performance.now() - t0; _gpx.cost += (ms - _gpx.cost) * .05; if (ms > (_gpx.worst || 0)) _gpx.worst = ms;
}
function _gpxSort(px, pz) {
  const near = []; for (const o of [..._gpx.list]) {
    const b = o.b, x = b ? b.x : o.home.x, z = b ? b.z : o.home.z, d = Math.hypot(x - px, z - pz);
    if (d < GPX.near || b && (!b.rest || b.held)) { if (!b) _gpxBody(o); near.push(o); } else if (b && !o.away && d > GPX.near + 8) { _gpx.W.remove(b); o.b = null; continue; }
    if (d < GPX.homeFar || _gpxFolkNear(x, z)) o.seen = _gpx.t; if (!o.b || !o.away || o.b.held || _gpx.role === 'visit') continue;   // (in a friend's garden it is theirs to tidy)
    if (o.b.wet > .3) o.wetT += .4; else o.wetT = 0; const long = _gpx.t - o.seen; if (long > GPX.home || o.wetT > 45 && d > GPX.homeFar * .6) { if (!o.home) _gpxEnd(o); else { o.n++; o.own = 0; _gpxHome(o); if (typeof gardenPhysTell === 'function') gardenPhysTell(o, GPX_ST.home | GPX_ST.rest); } }
  } _gpx.near = near; for (const [k, t] of _gpx.gone) if (_gpx.t - t > 60) _gpx.gone.delete(k);
}
function _gpxFolkNear(x, z) { if (typeof _gll === 'undefined' || !_gll.actors) return false; for (const A of _gll.actors.values()) if (Number.isFinite(A.x) && Math.hypot(A.x - x, A.y * .8 - z) < GPX.homeFar) return true; return false; }
/** What a moving thing meets that is not a wall: land that is shut, the edge of the map, a fall from an upper floor, a height worth looking for tops at. */
function _gpxLook(o) {
  const b = o.b, y = b.z / .8, W = GARDEN_WORLD; o.away = 1; if (b.x < 1 || y < 1 || b.x > W.cols - 1 || y > W.rows - 1 || !o.s && _gpxShut(o, b.x, y)) { if (o.ok) { _gpx.W.place(b, o.ok[0], Math.max(b.h, o.ok[1]), o.ok[2]); b.vx *= -.45; b.vz *= -.45; } } else if (!o.ok || Math.abs(o.ok[0] - b.x) + Math.abs(o.ok[2] - b.z) > .15) o.ok = [b.x, b.h, b.z];
  const g = _gpxFloor(b.x, b.z, b.h, o.s), low = b.h - _gpx.W.low(b); if (low > g + .13) o.high = 1; else if (o.high && b.touch && low < g + .04) o.high = 0; if (o.s === 2 && _m6In(_m6Data(), 2, b.x, y) < -.15 && low < _gpxFloor(b.x, b.z, 99, 2) + .4) { o.s = 0; o.high = 1; }
}
function _gpxShut(o, x, y) { const k = Math.floor(x) + ',' + Math.floor(y); if (o.shK !== k) { o.shK = k; o.sh = _lpShut(x, y); } return o.sh; }
/** Where it is drawn: where it is, less what is left of a friend's correction. */
function _gpxShown(o, dt) { const b = o.b, k = Math.max(0, 1 - dt / GPX.ease), f = o.off; if (o.cut) { o.cut = 0; f[0] = f[1] = f[2] = 0; for (let i = 0; i < 4; i++) o.q[i] = b.q[i]; } f[0] *= k; f[1] *= k; f[2] *= k; if (b.held) return; o.dx = b.x + f[0]; o.dh = b.h + f[1]; o.dz = b.z + f[2]; const q = o.q, p = b.q, w = o.own === _gpxMine() ? 1 : 1 - Math.exp(-dt / .05), sg = q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3] * p[3] < 0 ? -1 : 1; let n = 0; for (let i = 0; i < 4; i++) { q[i] += (p[i] * sg - q[i]) * w; n += q[i] * q[i]; } n = 1 / Math.sqrt(n || 1); for (let i = 0; i < 4; i++) q[i] *= n; }
/* ---------- who pushes ---------- */
function _gpxWalking() { return !(typeof _lp !== 'undefined' && _lp.r) && !(typeof _tops !== 'undefined' && _tops.on) && !(typeof _ght !== 'undefined' && (_ght.swim || _ght.climb)) && !_gw.boat && !_m6.ride && !(typeof gartActSeatHeld === 'function' && gartActSeatHeld()) && !(typeof gardenSledding === 'function' && gardenSledding()); }
function _gpxPeople(dt, px, pz) {
  const W = _gpx.W, m = _gpx.me, s = gardenLayer(), dx = px - (_gpx.lx == null ? px : _gpx.lx), dz = pz - (_gpx.lz == null ? pz : _gpx.lz), d = Math.hypot(dx, dz), v = dt > .001 && d < 1 ? 1 / dt : 0; _gpx.lx = px; _gpx.lz = pz; if (_gpx.ghost > 0) _gpx.ghost -= dt;
  m.on = _gpxWalking() && !(_gpx.ghost > 0); m.s = s; W.moveTo(m, px, pz, _gpxFloor(px, pz, 99, s), dx * v, dz * v); m.bounceRun = d * v > 4;
  const seen = _gpx.crowd; for (const c of seen.values()) c.keep = 0;
  const walker = (key, x, z, r, tall, force, fl) => { let near = false; for (const o of _gpx.near) if (o.b && !o.b.held && o.s === fl && Math.abs(o.b.x - x) < 1.4 && Math.abs(o.b.z - z) < 1.4) { near = true; break; } if (!near) return; let c = seen.get(key); if (!c) { c = { m: W.mover({ id: key, r, tall, force, bounce: .2 }), x, z }; seen.set(key, c); } c.keep = 1; const a = x - c.x, b = z - c.z, k = Math.hypot(a, b) < 1 && dt > .001 ? 1 / dt : 0; c.x = x; c.z = z; W.moveTo(c.m, x, z, _gpxFloor(x, z, 99, fl), a * k, b * k); };
  if (typeof _ptw !== 'undefined' && _ptw.on && !s) for (const P of _ptw.pets) if (Number.isFinite(P.x) && !P.perch) walker('p' + (P.id || ''), P.x, P.y * .8, .13, .45, 9, 0);
  if (_gw.boat && !s) walker('boat', px, pz, .55, .7, 80, 0);
  if (typeof _vfr !== 'undefined' && _vfr.on && _vfr.list) for (const V of _vfr.list) if (V.S && !V.inside && Math.abs(V.x - px) < 26 && Math.abs(V.y * .8 - pz) < 26) walker('v' + V.id, V.x, V.y * .8, .17, 1, 45, 0);
  for (const [k, c] of seen) if (!c.keep) { W.remove(c.m); seen.delete(k); }
  // whoever's legs move it speaks for it: yours, your pet's, the folk's in your own garden; and so does what you set rolling
  const me = _gpxMine(); for (const o of _gpx.near) { const b = o.b; if (!b || b.rest || b.held) continue; if (o.own === me && o.n) { for (const q of _gpx.near) if (q !== o && q.b && !q.b.held && (q.own !== me || !q.n) && q.s === o.s && Math.abs(q.b.x - b.x) < 1 && Math.abs(q.b.z - b.z) < 1 && _gpx.t - q.heard > .5 && W.touching(b, q.b)) _gpxClaim(q); continue; }
    if (m.on && o.s === s && _gpxGap(b, px, pz).d < m.r + .035) { _gpxClaim(o); continue; } for (const c of seen.values()) if (_gpxGap(b, c.x, c.z).d < c.m.r + .03) { _gpxClaim(o); break; } }
}
/** It is mine now: I say where it goes until somebody else touches it. */
function _gpxClaim(o) { const me = _gpxMine(); if (o.own !== me || !o.n) { o.n++; o.own = me; o.say = 1; } o.away = 1; o.seen = _gpx.t; o.mineT = _gpx.t; }
/** How far (x, z) is from a thing's own outline on the flat, and which way is out. */
const _gpxGp = { d: 0, nx: 0, nz: 0 };
function _gpxGap(b, x, z) {
  const dx = x - b.x, dz = z - b.z, A = b.A, G = _gpxGp; if (b.shape === 'ball' || b.shape === 'cyl' && Math.abs(A[4]) > .7) { const l = Math.hypot(dx, dz) || 1e-6; G.d = l - (b.shape === 'ball' ? b.r : Math.max(b.r0, b.r1, b.rm || 0)); G.nx = dx / l; G.nz = dz / l; return G; }
  let ux, uz, hu, hv; if (b.shape === 'cyl') { const l = Math.hypot(A[3], A[5]) || 1; ux = A[3] / l; uz = A[5] / l; hu = b.hy; hv = Math.max(b.r0, b.r1); } else { const H = [b.hx, b.hy, b.hz]; let up = 0; for (let i = 1; i < 3; i++) if (Math.abs(A[i * 3 + 1]) > Math.abs(A[up * 3 + 1])) up = i; const i = (up + 1) % 3, j = (up + 2) % 3, l = Math.hypot(A[i * 3], A[i * 3 + 2]) || 1; ux = A[i * 3] / l; uz = A[i * 3 + 2] / l; hu = H[i]; hv = H[j]; }
  const u = dx * ux + dz * uz, v = -dx * uz + dz * ux, ou = Math.abs(u) - hu, ov = Math.abs(v) - hv; let nu, nv; if (ou > 0 && ov > 0) { const l = Math.hypot(ou, ov); G.d = l; nu = ou / l * Math.sign(u); nv = ov / l * Math.sign(v); } else if (ou > ov) { G.d = ou; nu = Math.sign(u) || 1; nv = 0; } else { G.d = ov; nu = 0; nv = Math.sign(v) || 1; } G.nx = nu * ux - nv * uz; G.nz = nu * uz + nv * ux; return G;
}
/* ---------- your own step ---------- */
const GPX_FAT = .4;   // how near two people's middles come when one walks at the other
function gardenPhysSoft() { return gardenPhysOn(); }
/** Everybody whose body you can walk into, on your floor. */
function _gpxBodies(fn) {
  const s = gardenLayer(); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A && !A.me && !A.rm && !A.away && Number.isFinite(A.x) && gardenLayerOf(A) === s && !A.swimming && !A.hLv) fn(A.x, A.y * .8);
  if (!s && typeof _ctl !== 'undefined' && _ctl.shown) for (const [id, q] of _ctl.shown) if (id !== _ctl.mine && !q.up && Math.abs(q.x - _gw.px) < 1 && Math.abs(q.y - _gw.py) < 1) fn(q.x, q.y * .8, q.seat ? .66 : 0);   // (the city's own people, where they are drawn)
  if (!s) { const L = typeof _vfr !== 'undefined' && _vfr.on ? _vfr.list : typeof _vfg !== 'undefined' && _vfg.V.size ? _vfg.V.values() : null; if (L) for (const V of L) if (V.S && !V.inside && V.x != null) fn(V.x, V.y * .8); }
}
/** The same and everybody else who is drawn near your feet (V.bodiesNear), within r. */
function _gpxCrowd(px, pz, r) {
  const L = []; _gpxBodies((x, z) => { if (Math.hypot(x - px, z - pz) < r) L.push([x, z]); }); const V = window.Vale3D; if (V && V.bodiesNear) V.bodiesNear(px, pz, V.stand(_gw.px, _gw.py), r, (x, z) => { if (!L.some(q => Math.hypot(q[0] - x, q[1] - z) < .12)) L.push([x, z]); }); return L;
}
/** A step among people: each of them is a round body you slide along, however fast you come, and head on you go round. Nobody can pin you: out is always open, and between people who leave no gap you squeeze through after a moment. */
const _gpxWay = [0, 0];
function _gpxRound(L, px, pz, x, z, dt) {
  const o = _gpxWay, want = Math.hypot(x, z); o[0] = x; o[1] = z; if (_gpx.slip > 0) { _gpx.slip -= dt; o[0] *= .6; o[1] *= .6; return o; } if (!(want > 1e-6)) return o;
  const n = Math.max(1, Math.ceil(want / .05)), sx = x / n, sz = z / n, sl = want / n; let X = px, Z = pz, met = false; for (let i = 0; i < n; i++) { const X0 = X, Z0 = Z; X += sx; Z += sz; for (let k = 0; k < 2; k++) for (const [bx, bz] of L) { let ex = X - bx, ez = Z - bz, d = Math.hypot(ex, ez); const R = Math.min(GPX_FAT, Math.hypot(X0 - bx, Z0 - bz)); if (d >= R - 1e-5 || R < .02) continue; if (d < .01) { ex = X0 - bx; ez = Z0 - bz; d = Math.hypot(ex, ez) || 1; } met = true; const nx = ex / d, nz = ez / d, side = -sx * nz + sz * nx >= 0 ? 1 : -1, go = k ? 0 : sl * .55 * Math.max(0, -(sx * nx + sz * nz) / sl); X = bx + nx * R - nz * side * go; Z = bz + nz * R + nx * side * go; } }
  const on = ((X - px) * x + (Z - pz) * z) / (want * want); if (met && on < .12) { _gpx.wedge = (_gpx.wedge || 0) + dt; if (_gpx.wedge > .8) { _gpx.wedge = 0; _gpx.slip = .5; } } else _gpx.wedge = Math.max(0, (_gpx.wedge || 0) - dt); o[0] = X - px; o[1] = Z - pz; return o;
}
function gardenPhysWalk(dx, dy, dt) {
  if (!gardenPhysOn() || !_gpx.W || gardenFloorOn()) return _gwMoveBy(dx, dy); let x = dx, z = dy * .8; const px = _gw.px, pz = _gw.py * .8, want = Math.hypot(x, z), hasty = _ga.cur && !_ga.cur.doing; let px2 = 0, pz2 = 0, held = false;
  // people: the part of the step that goes into them turns into a step round them, and standing in one eases you out
  if (!(typeof _pe !== 'undefined' && _pe.hold)) { const L = _gpxCrowd(px, pz, want + GPX_FAT + .1); if (L.length) { const o = _gpxRound(L, px, pz, x, z, dt); x = o[0]; z = o[1]; if (!hasty && !(_gpx.slip > 0)) for (const [bx, bz] of L) { let ex = px - bx, ez = pz - bz, d = Math.hypot(ex, ez); if (d < .02) { ex = z || .01; ez = -x; d = Math.hypot(ex, ez); } if (d < GPX_FAT - .04) { const u = Math.min(1.5 * dt, (GPX_FAT - .04 - d) * .3); px2 += ex / d * u; pz2 += ez / d * u; } } } }
  const m = _gpx.me, feet = m.h - m.hy, s = gardenLayer(); let shut = 0;
  if (m.on) for (const o of _gpx.near) {
    const b = o.b; if (!b || b.held || o.s !== s || Math.abs(b.x - px) > 1.2 || Math.abs(b.z - pz) > 1.2) continue; const low = _gpx.W.low(b); if (b.h - low > feet + .95 || b.h + low < feet + .05) continue; const G = _gpxGap(b, px, pz), into = -(x * G.nx + z * G.nz); if (into <= 0 || G.d - m.r > into + .02) continue;
    const k = Math.max(.35, 1 / (1 + b.m / 12)), room = Math.max(0, G.d - m.r + (b.m > 1.6 ? .055 : .09)), go = Math.min(into * (G.d - m.r < .04 ? k : 1), room); if (go < into * .25) shut = 1; if (b.m > 1.6 && G.d - m.r < .05) held = true; x += G.nx * (into - go); z += G.nz * (into - go);
  }
  _gpx.pushing = held ? _gpx.t : _gpx.pushing || -9; if (shut) { _gpx.stuck += dt; if (_gpx.stuck > .7) { _gpx.stuck = 0; _gpx.ghost = .8; } } else _gpx.stuck = Math.max(0, _gpx.stuck - dt * 2);   // (wedged against a wall: you squeeze past it)
  x += px2; z += pz2; if (Math.hypot(x, z) < want * .02) return held || !!shut; const ok = _gwMoveBy(x, z / .8); return ok || held || !!shut;
}
/** Are you leaning into something heavy? For the pose. */
function gardenPhysPushing() { return _gpx.t - (_gpx.pushing || -9) < .12; }
/** Standing still, somebody walks into you: they ease you aside, never through you. */
function _gpxEased(dt) { if (!_gpxWalking() || _gw.moving || _ga.cur && _ga.cur.doing || typeof _pe !== 'undefined' && _pe.hold) return; let x = 0, z = 0; const px = _gw.px, pz = _gw.py * .8; _gpxBodies((bx, bz, far) => { const w = (far || GPX_FAT) - .06; let ex = px - bx, ez = pz - bz, d = Math.hypot(ex, ez); if (d < .01) { ex = .01; ez = 0; d = .01; } if (d < w) { const o = Math.min(1.1 * dt, (w - d) * .25); x += ex / d * o; z += ez / d * o; } }); if (x || z) { const a = _gw.px, c = _gw.py; if (_gwFree(a + x, c + z / .8)) { _gw.px = a + x; _gw.py = c + z / .8; } } }
/* ---------- hands and feet ---------- */
function _gpxYaw() { const a = (typeof gartMoveFacingDeg === 'function' ? gartMoveFacingDeg() : 90) * Math.PI / 180, W = GARDEN_WORLD, x = Math.cos(a) / W.cellW, z = Math.sin(a) / W.cellH * .8, l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function _gpxPace() { return (_gw.spd || 0) > GW_SPEED.walk * 1.25 ? 2 : (_gw.spd || 0) > 30 ? 1 : 0; }
/** A kick: how hard goes by how fast you were going. o the thing. */
/** What a hand or a foot is about to do: it happens when the body gets there, not when the key goes down. */
function _gpxSoon(s, fn) { if (_gpx.due) _gpx.due.fn(); _gpx.due = { t: _gpx.t + s, fn }; }
function gardenPhysKick(o, pace) {
  if (!o.b || _gpx.due) return false; const p = pace == null ? _gpxPace() : pace, d = [.42, .36, .3][p]; _gpxClaim(o); o.say = 1; try { const V = window.Vale3D; if (V.act) V.act('punt', d); } catch (e) { /* no body yet */ } _gpxSoon(d * .42, () => _gpxStrike(o, p)); return true;
}
function _gpxStrike(o, p) {
  const b = o.b; if (!b || b.held || _gpxGap(b, _gw.px, _gw.py * .8).d > 1.3) return false; const [fx, fz] = _gpxYaw(); let dx = b.x - _gw.px, dz = b.z - _gw.py * .8; const l = Math.hypot(dx, dz) || 1; dx = dx / l * .45 + fx; dz = dz / l * .45 + fz; const n = Math.hypot(dx, dz); if (n < .3) { dx = fx; dz = fz; } else { dx /= n; dz /= n; }
  const v = o.K.kick * [.62, .85, 1.18][p], up = o.K.shape === 'ball' ? v * [.2, .34, .48][p] : v * .3, r = b.r || .15; _gpxClaim(o); o.high = 1; _gpx.W.throw(b, dx * v, up, dz * v, dz * v / r * .5, o.K.shape === 'ball' ? 0 : (Math.random() - .5) * 3, -dx * v / r * .5); o.kicked = 1; o.say = 1; if (o.K.shape === 'ball' && typeof gardenPlayDid === 'function') gardenPlayDid('ball'); _gpx.hits.push({ o, v: v * .8, x: b.x, h: b.h, z: b.z, kick: 1 }); return true;
}
function gardenPhysHolding() { return _gpx.hold; }
function gardenPhysTake(o) {
  if (_gpx.hold || !o.b || !o.K.carry) return false; if (o.held >= 0 && o.held !== _gpxMine()) { try { gardenToast('A friend has it in their hands.', { icon: 'hand' }); } catch (e) { /* fine */ } return false; } if (_ga.carry) gartActSetDown(); _gpxClaim(o); o.n++; o.b.held = true; o.held = _gpxMine(); o.off[0] = o.off[1] = o.off[2] = 0; _gpx.hold = o; o.say = 1; o.takeT = _gpx.t; o.from = [o.dx, o.dh, o.dz]; try { gardenBodySound('pat', .7, 0); } catch (e) { /* quiet */ } return true;
}
/** In your hands: in front of your chest, wherever you go. The picture asks the hands themselves (79-zphys.js). */
function _gpxCarry(o, dt) {
  const b = o.b; if (!b) { _gpx.hold = null; return; } const [fx, fz] = _gpxYaw(), g = _gpxFloor(_gw.px, _gw.py * .8, 99, gardenLayer()); o.s = gardenLayer(); b.x = _gw.px + fx * .3; b.z = _gw.py * .8 + fz * .3; b.h = g + .62; b.vx = b.vh = b.vz = 0; o.seen = _gpx.t; if (typeof _ght !== 'undefined' && _ght.swim || _gw.fishing && _gw.fishing.state !== 'idle' || _ga.cur && _ga.cur.doing) gardenPhysLet(0, 0, 0);
}
function gardenPhysLet(vx, vh, vz, at) {
  const o = _gpx.hold; if (!o) return false; const b = o.b, W = _gpx.W; _gpx.hold = null; o.held = -1; b.held = false; _gpxClaim(o); o.n++; o.say = 1; o.high = 1; o.cut = 1; const [fx, fz] = _gpxYaw(), r = _gpxWide(o.K); if (at) W.place(b, at.x, at.h + W.lift(b) + .015, at.z, [0, Math.sin(-Math.atan2(fz, fx) / 2 + Math.PI / 4), 0, Math.cos(-Math.atan2(fz, fx) / 2 + Math.PI / 4)]); W.throw(b, vx, vh, vz, vz * 2, 0, -vx * 2); b.air = 0; return true;
}
/** Set it down: where the mouse points when that is in reach (a table, a wall, the ground), else just in front of you. */
function gardenPhysPut() {
  const o = _gpx.hold; if (!o || _gpx.due) return false; const V = window.Vale3D, px = _gw.px, pz = _gw.py * .8, r = _gpxWide(o.K); let at = null; if (V.physPoint && performance.now() - _grx.mt < 2500) { const p = V.physPoint(_grx.mx, _grx.my); if (p && Math.hypot(p.x - px, p.z - pz) < 1.75 && Math.abs(p.h - _gpxFloor(px, pz, 99, o.s)) < 1.35) at = p; }
  if (!at) { const [fx, fz] = _gpxYaw(); for (const d of [r + .3, r + .5, r + .2]) for (const a of [0, .5, -.5, 1.1, -1.1, 2, -2]) { const c = Math.cos(a), n = Math.sin(a), x = px + (fx * c - fz * n) * d, z = pz + (fx * n + fz * c) * d, g = _gpxFloor(x, z, 99, o.s), t = V.physTop ? V.physTop(x, z, g + .95) : null, h = t != null && t > g ? t : g; if (h > g + .1 ? V.physFlat && !V.physFlat(x, z, h, r) : !_gwFree(x, z / .8, r * .5) && !_gpxWet(x, z)) continue; at = { x, z, h }; break; } if (!at) for (const a of [0]) at = { x: px, z: pz + .05, h: _gpxFloor(px, pz, 99, o.s) }; }
  if (gardenPhysLet(0, 0, 0, at)) { try { V.act('pick', .5); } catch (e) { /* fine */ } return true; } return false;
}
function gardenPhysThrow(k) {
  const o = _gpx.hold; if (!o || _gpx.due) return false; try { window.Vale3D.act('hurl', .5); } catch (e) { /* no body yet */ } _gpxSoon(.24, () => { if (_gpx.hold === o) _gpxHurl(o, k); }); return true;
}
function _gpxHurl(o, k) {
  const [fx, fz] = _gpxYaw(), v = (k == null ? 1 : k) * 7.4 / (1 + o.K.m * .16); const W = _gw.spd ? _gw.spd / 48 * .5 : 0; o.thrown = 1; gardenPhysLet(fx * (v + W), v * .5 + .5, fz * (v + W)); try { gardenBodySound('whoosh', .8, 0); } catch (e) { /* fine */ } return true;
}
/** E while your hands are full: running, you throw it; else it goes down where you point. */
function gardenPhysHandsE() { if (!_gpx.hold) return false; if (_gpxPace() === 2 || _gw.keys && _gw.keys.has('shift')) return gardenPhysThrow(); return gardenPhysPut(); }
function _gpxTurn(b) { const W = GARDEN_WORLD, dx = (b.x - _gw.px) * W.cellW, dy = (b.z / .8 - _gw.py) * W.cellH; if (Math.hypot(dx, dy) > 2) _gaFace(Math.atan2(dy, dx) * 180 / Math.PI); }
/** Up to a loose thing you clicked from a step away, then the move. */
function _gpxStep(o, fn) {
  const b = o.b; if (!b) return false; const dx = _gw.px - b.x, dz = _gw.py * .8 - b.z, l = Math.hypot(dx, dz) || 1, q = l - _gpxGap(b, _gw.px, _gw.py * .8).d + .3; if (l <= q + .15) { _gpxTurn(b); fn(); return true; }
  return gardenWalkToPoint({ x: b.x + dx / l * q, y: (b.z + dz / l * q) / .8 }, () => { if (o.b) { _gpxTurn(o.b); fn(); } }, { radius: 1 }) !== false;
}
function gardenPhysActRows(px, py) {
  if (!gardenPhysOn() || _gpx.hold || !_gpxWalking()) return []; const out = [], s = gardenLayer(), pz = py * .8, [fx, fz] = _gpxYaw();
  for (const o of _gpx.near) { const b = o.b; if (!b || b.held || o.s !== s || Math.abs(b.x - px) > 2.6 || Math.abs(b.z - pz) > 2.6) continue; const d = _gpxGap(b, px, pz).d, g = _m6.pl === s ? _gpxFloor(px, pz, 99, s) : 0; if (d > 2 || b.h > g + 1.2) continue; const ahead = ((b.x - px) * fx + (b.z - pz) * fz) / (Math.hypot(b.x - px, b.z - pz) || 1), ball = o.K.shape === 'ball' && o.K.m < 2, base = { src: 'ph:' + o.id, kind: 'loose', x: b.x, y: b.z / .8, own: true, loose: o, pri: ahead > .5 && d < .5 ? .9 : .2 };
    const kick = { ...base, key: 'phk:' + o.id, act: 'loose', words: 'Kick ' + o.K.name, icon: 'arrow-right', run: () => _gpxStep(o, () => gardenPhysKick(o)) }, take = { ...base, key: 'pht:' + o.id, act: 'loose', words: 'Pick up ' + o.K.name, icon: 'hand', run: () => _gpxStep(o, () => gardenPhysTake(o)) }, up = { ...base, key: 'phu:' + o.id, act: 'loose', words: 'Stand it up', icon: 'arrow-up', run: () => _gpxStep(o, () => gardenPhysRight(o)) };
    if (ball) out.push(kick, take); else if (b.down && !o.K.carry) out.push(up, kick); else if (o.K.carry) out.push(take, ...(b.down ? [up] : []), kick); else out.push(kick); }
  return out;
}
/** On its feet again. */
function gardenPhysRight(o) { const b = o.b; if (!b) return false; _gpxClaim(o); const A = b.A, a = Math.atan2(-A[2], A[0]); _gpx.W.place(b, b.x, _gpxFloor(b.x, b.z, b.h, o.s) + _gpx.W.lift(b) + .02, b.z, [0, Math.sin(a / 2), 0, Math.cos(a / 2)]); _gpx.W.throw(b, 0, 0, 0); o.say = 1; return true; }
/** In the ring: what your hands can do with what they hold, and a snowball when there is snow. */
function gardenPhysRing() {
  const out = [], V = window.Vale3D; if (_gpx.hold) { const n = _gpx.hold.K.name; out.push({ key: 'phthrow', act: 'loose', words: 'Throw ' + n, icon: 'arrow-up', run: () => gardenPhysThrow() }, { key: 'phput', act: 'loose', words: 'Put down ' + n, icon: 'arrow-down', run: () => gardenPhysPut() }); }
  else if (gardenPhysOn() && _gpxWalking() && V.U && V.U.uSnow.value > .4 && !gardenLayer()) out.push({ key: 'phsnow', act: 'loose', words: 'Make a snowball', icon: 'cloud', run: () => { try { V.act('pick', .6); } catch (e) { /* fine */ } gardenPhysSpawn('snowball', _gw.px, _gw.py, { hold: 1 }); return true; } }); return out;
}
/* ---------- what is heard and seen ---------- */
function _gpxEvent(type, b, e) {
  const o = b.src; if (!o) return; if (type === 'hit') { _gpx.hits.push({ o, v: e.v, x: e.x, h: e.h, z: e.z, other: e.other, wall: e.wall }); if (o.own === _gpxMine() && e.v > 2) o.say = 1; if (o.K.breaks && e.v > o.K.breaks && (!e.other || e.other !== _gpx.me)) o.crack = 1; } else if (type === 'splash') { _gpx.hits.push({ o, v: e.v, x: e.x, h: e.h, z: e.z, wet: 1 }); if (o.own === _gpxMine()) o.say = 1; } else if (type === 'stop') { if (o.own === _gpxMine() && o.n) o.say = 2; } else if (type === 'topple') _gpx.hits.push({ o, v: 1.2, x: b.x, h: b.h, z: b.z, fell: 1 });
}
function _gpxFeel(h) {
  const o = h.o, V = window.Vale3D, d = Math.hypot(h.x - _gw.px, h.z - _gw.py * .8); if (d < 22) { const pan = Math.max(-.7, Math.min(.7, (h.x - _gw.px) / 12)), far = 1 / (1 + d * .16), v = Math.min(1, h.v / 7); try { if (V.physFx) V.physFx(h, o); } catch (e) { /* no dust */ } try { gardenBodySound(h.wet ? 'plop' : 'knock-' + (o.K.mat || 'wood'), (.18 + v) * far, pan, o.surf || 'grass'); } catch (e) { /* quiet */ } }
  if (o.crack && !o.dead && o.own === _gpxMine()) _gpxEnd(o);
}
