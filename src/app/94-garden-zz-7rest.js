/* ============================================================
   SIT ANYWHERE: a bench, a wall, a step, a quay, a log, a table's edge, a crate that stands still: whatever has a level top at the right height and room for your legs in front of it.
   Nothing is written down for any of them: the tops of things as they are built (V.physTop, 79-zphys.js) and the ground (94-garden-phys-2world.js) say where. By shape, never by place.
     gardenRestTop(x, z, most, s)          how high the highest thing or ground under `most` is at (x, z), on floor s
     gardenRestAt(x, z, yaw, h, s)         can somebody sit at (x, z) looking along yaw, on a top at h? { x, z, h, yaw, drop, dangle } or null
     gardenRestFind(x, z, o)               the best place near (x, z): o { r reach, s floor, yaw, aim {x, z}, who (skips himself), feet }
     gardenRestBody(x, y, s, yaw)          how a body sat at (x, y) sits, for the picture of anybody (75-live.js), kept while it does not move
     gardenRestRows(rows, px, py)          the fixed seats among the rows of E give way to the free place nearest to you (their kind and src stay: errands ask for them)
     gardenRestSit(o)                      sit down right here on the nearest free place; false when there is none in reach
     gardenRestKeys(dt)                    sat: a walking key gets you up at once; a tap to the side shuffles along the seat, held it gets you up too
   A person takes .5 of a seat. Friends get the place in the `gl:dg` they always got.
   ============================================================ */
const REST = Object.freeze({ low: .19, high: .66, hang: .44, half: .24, inset: .13, reach: 1.25, pace: .62 });
const _rst = { t: 0, at: '', find: null, findAt: -9, still: 0, px: 0, py: 0, clash: 0, told: 0, slid: 0 };
function _rstV() { const V = window.Vale3D; return V && V.physTop && gardenPhysOn() ? V : null; }
/** The top of a loose thing that stands still and upright there, when it is higher than h (and not over most); else h. */
function gardenLooseTop(x, z, most, s, h) {
  for (const o of _gpx.near) { const b = o.b; if (!b || !b.rest || b.held || o.s !== (s || 0) || b.shape === 'ball' || Math.abs(b.x - x) > .4 || Math.abs(b.z - z) > .4 || b.A[4] < .97) continue; if (_gpxGap(b, x, z).d > .01) continue; const top = o.K.seat ? b.h - b.hy + o.K.seat : b.h + b.hy; if (top > h && top <= most) h = top; } return h;
}
function gardenRestTop(x, z, most, s) {
  const V = window.Vale3D; let h = _gpxFloor(x, z, 99, s || 0); if (h > most) h = _gpxFloor(x, z, most, s || 0); if (!s && _gpxWet(x, z)) h = Math.max(h, Math.min(most, V.waterY(x, z / .8))); const t = V.physTop(x, z, most); if (t != null && t > h) h = t;
  if (!s) h = _rstSetTop(x, z, most, h); return gardenLooseTop(x, z, most, s, h);
}
/* The seats set out in this garden by hand. They stand in the pool of the street's things (54-street-0pool.js), which physTop does not know: their tops are asked of their real shape (V.solid), each spot once. */
const _rstSet = { at: 0, list: [] };
function _rstSeats() {
  const now = performance.now(); if (now < _rstSet.at) return _rstSet.list; _rstSet.at = now + 900; const was = new Map(_rstSet.list.map(q => [q.id, q])), L = [];
  for (const k of foKeys('t.')) { const v = foGet(k), id = k + '=' + v, had = was.get(id); if (had) { L.push(had); continue; } const o = foThing(v), d = o && gardenDecor(o.kind); if (o && (d ? d.effect && d.effect.kind === 'sit' : /bench|seat|chair|stool/.test(o.kind))) L.push({ id, x: o.x / 100, y: o.y / 100, z: o.y / 125, tops: new Map() }); }
  return (_rstSet.list = L);
}
function _rstSetTop(x, z, most, h) {
  for (const q of _rstSeats()) {
    if (Math.abs(q.x - x) > 1.2 || Math.abs(q.z - z) > 1.2) continue; const V = window.Vale3D; if (!V.solid) return h; const i = Math.round((x - q.x) / .03), j = Math.round((z - q.z) / .03), k = i * 200 + j, X = q.x + i * .03, Z = q.z + j * .03; let t = q.tops.get(k);
    if (t === undefined) { if (!V.solid.ready(X, Z, .3)) continue; const g = V.stand(X, Z / .8, 0), r = V.solid.top(X, Z, g + 3, g); t = r ? r.h : -99; q.tops.set(k, t); }
    if (t > most) { const g = V.stand(X, Z / .8, 0), r = V.solid.top(X, Z, most, Math.min(g, most - .01)); t = r && !r.in ? r.h : -99; } if (t > h && t <= most) h = t;
  }
  return h;
}
/** The one of them that P is a place on. */
function _rstSeatAt(P) { let b = null, bd = .9; for (const q of _rstSeats()) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; b = q; } } return b; }
function gardenRestAt(x, z, yaw, h, s) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), T = (a, b, m) => gardenRestTop(x + fx * a + fz * b, z + fz * a - fx * b, h + (m || 1.05), s);   // a ahead, b to the side
  for (const [a, b] of [[0, 0], [-.07, 0], [.05, .07], [.05, -.07]]) if (Math.abs(T(a, b, .5) - h) > .075) return null; const f = Math.min(T(.36, 0), T(.47, 0)), g = T(.27, .1), e = T(.27, -.1), drop = h - f; if (drop < REST.low) return null;   // (on a stair your feet are two steps down)
  if (T(.24, 0) > h + .04 || T(.05, 0) > h + .09 || T(.12, 0) > h + .06 || T(.18, 0) > h + .06) return null;   // (nothing over your lap)
  if (Math.max(g, e) > h - .1) return null; return { x, z, h, yaw, drop, dangle: drop > REST.hang || !s && !!_gpxWet(x + fx * .4, z + fz * .4) };
}
/** Who else is sat (or stands still) near there: friends at the place they said, the folk, pets on seats, my own pet left out. */
function _rstOthers(s) {
  const L = []; if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) { if (!A || A.me || A.rm || A.away || gardenLayerOf(A) !== s) continue; const p = A.actAt || A; if (Number.isFinite(p.x)) L.push([p.x, p.y * .8, .5, A.w, A.actAt ? 1 : 0]); }
  if (!s) { const W = typeof _vfr !== 'undefined' && _vfr.on ? _vfr.list : typeof _vfg !== 'undefined' && _vfg.V.size ? [..._vfg.V.values()] : []; for (const V of W || []) if (V !== _rst.skip && (V.S || V.drawn) && !V.inside && V.x != null) L.push([V.x, V.y * .8, .5, -1, 1]); if (typeof _ptw !== 'undefined' && _ptw.on) for (const P of _ptw.pets) if (P.perch && Number.isFinite(P.x)) L.push([P.x, P.y * .8, .4, -2, 1]); } return L;
}
function gardenRestTaken(x, z, s, L, cosy) { for (const p of L || _rstOthers(s || 0)) if (Math.hypot(p[0] - x, p[1] - z) < p[2] - (cosy ? .17 : .04)) return p; return null; }
/** From a good place the nearest one along the same edge that nobody has, up to `far` either way; null: full. */
function _rstBeside(P, s, L, far, only) {
  if (!gardenRestTaken(P.x, P.z, s, L)) return P;   // (elbow room when there is some, else close together)
  const Q = []; for (const k of only ? [only] : [1, -1]) { let q = P; for (let d = .06; q && d <= (far || 1.7); d += .06) { q = _rstSlide(q, .06 * k, s); if (q) Q.push([d, q]); } } Q.sort((a, b) => a[0] - b[0]); for (const cosy of [0, 1]) for (const [, q] of cosy ? [[0, P], ...Q] : Q) if (!gardenRestTaken(q.x, q.z, s, L, cosy)) return q;
  // full as people sit now, but long enough for one more: the end furthest from them, and they move up (gardenRestKeys)
  let best = null, bd = .17, lo = 0, hi = 0; for (const [, q] of Q) { const u = (q.x - P.x) * Math.cos(P.yaw) - (q.z - P.z) * Math.sin(P.yaw); lo = Math.min(lo, u); hi = Math.max(hi, u); let m = 9; for (const p of L) if (p[3] >= 0 || p[4]) m = Math.min(m, Math.hypot(p[0] - q.x, p[1] - q.z)); if (m > bd) { bd = m; best = q; } } return hi - lo >= .28 ? best : null;
}
/** d along the edge from P (its right hand is +), still the same seat all the way: the edge may bend and the top may wander a little. */
function _rstSlide(P, d, s) {
  let q = P, left = Math.abs(d); const k = Math.sign(d) || 1; while (left > 1e-4) { const st = Math.min(.08, left), x = q.x + Math.cos(q.yaw) * st * k, z = q.z - Math.sin(q.yaw) * st * k, n = _rstSnap(x, z, q.yaw, q.h, s), off = n ? (n.x - x) * Math.sin(q.yaw) + (n.z - z) * Math.cos(q.yaw) : 9, same = Math.abs(off) < .1 && Math.abs(n.yaw - q.yaw) < .25 || !n ? gardenRestAt(x, z, q.yaw, q.h, s) : null; const m = same || n; if (!m || Math.abs(m.h - q.h) > .07) return null; q = m; left -= st; } return q;   // (straight on while the edge is straight enough: slats and rough stone would wag you about)
}
/** The edge of a top at h by (x, z), looking along yaw: the hips a hand's width in from it, square to it. null: no edge there.
    (A line through the edge as it is, not two points of it: slats and rough stone are never quite straight.) */
function _rstSnap(x, z, yaw, h, s, again) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), edge = (b) => { let last = null; for (let a = -.12; a <= .5; a += .04) { const t = gardenRestTop(x + fx * a + fz * b, z + fz * a - fx * b, h + .3, s); if (Math.abs(t - h) < .075) last = a; else if (last != null) { if (t > h) return null; let lo = last, hi = a; for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2; if (Math.abs(gardenRestTop(x + fx * m + fz * b, z + fz * m - fx * b, h + .3, s) - h) < .075) lo = m; else hi = m; } return (lo + hi) / 2; } } return null; };
  const e0 = edge(0); if (e0 == null) return null; const l = edge(-.13), r = edge(.13); if ( l == null && r == null) return null; const E = [[0, e0], [-.13, l], [.13, r], [-.26, edge(-.26)], [.26, edge(.26)], [-.07, edge(-.07)], [.07, edge(.07)]].filter(p => p[1] != null && Math.abs(p[1] - e0) < .2); let n = 0, sb = 0, sa = 0, bb = 0, ab = 0; for (const [b, a] of E) { n++; sb += b; sa += a; bb += b * b; ab += a * b; }
  const dn = n * bb - sb * sb, sl = dn > 1e-4 ? (n * ab - sa * sb) / dn : 0, m = (sa - sl * sb) / n; let turn = Math.atan(-sl); if (Math.abs(turn) > .3) return again || Math.abs(turn) > 1 ? null : _rstSnap(x + fx * (m - .1), z + fz * (m - .1), yaw + turn, h, s, 1); if (Math.abs(turn) < .14) turn = 0; const Y = yaw + turn, H = gardenRestTop(x + fx * (m - REST.inset), z + fz * (m - REST.inset), h + .1, s), X = x + fx * (m - REST.inset), Z = z + fz * (m - REST.inset); return gardenRestAt(X, Z, Y, H, s) || (turn ? gardenRestAt(X, Z, yaw, H, s) : null);
}
/** The best place near (x, z). Looks outward from you: an edge that rises (a seat you back on to) or one that falls away (a quay, a wall you stand on). */
function gardenRestFind(x, z, o) {
  const V = _rstV(); if (!V) return null; o = o || {}; const s = o.s || 0, g = _gpxFloor(x, z, 99, s), R = o.r || REST.reach, feet = o.feet == null ? g : o.feet, L = _rstOthers(s); let best = null, bc = 1e9; const A = o.aim;
  const tryAt = (cx, cz, yaw, h, away) => { const P = _rstSnap(cx, cz, yaw, h, s); if (!P) return; const Q = _rstBeside(P, s, L, 1.2); if (!Q) { _rst.full = 1; return; } const d = Math.hypot(Q.x - x, Q.z - z); let c = d; if (A) c = Math.hypot(Q.x - A.x, Q.z - A.z) * 1.6 + d * .25; if (o.yaw != null) c += (1 - Math.cos((away ? Math.PI : 0) + Q.yaw - o.yaw)) * .16; if (Q.dangle && !away) c += .1; if (c < bc) { bc = c; best = Q; best.cost = c; } };
  // every edge about you, then the likeliest first until no other can be better (a search may not cost a picture)
  const C = [], maybe = (cx, cz, yaw, h, away) => { let e = Math.hypot(cx - x, cz - z); if (A) e = Math.hypot(cx - A.x, cz - A.z) * 1.6 + e * .25; if (o.yaw != null) e += (1 - Math.cos((away ? Math.PI : 0) + yaw - o.yaw)) * .16; C.push([e, cx, cz, yaw, h, away]); };
  const run = () => { C.sort((p, q) => p[0] - q[0]); let n = 0; for (const c of C) { if (bc < c[0] - .22 || n++ > 13 && best || n > 30) break; tryAt(c[1], c[2], c[3], c[4], c[5]); } C.length = 0; };
  _rst.full = 0; const spots = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, dx = Math.sin(a), dz = Math.cos(a); let was = g, was2 = g; for (let d = .1; d <= R; d += .07) { const h = gardenRestTop(x + dx * d, z + dz * d, feet + 1.02, s); if (h - feet > REST.low && h - feet < REST.high && spots.length < 5 && !spots.some(p => Math.hypot(p[0] - x - dx * d, p[1] - z - dz * d) < .22)) spots.push([x + dx * d, z + dz * d, h]); if (h > Math.min(was, was2) + .12 && h - feet > REST.low - .02 && h - feet < REST.high + .12) maybe(x + dx * (d + .06), z + dz * (d + .06), a + Math.PI, h, true); else if (h < was - REST.low && Math.abs(was - feet) < .8) { maybe(x + dx * (d - .14), z + dz * (d - .14), a, was, false); if (was - feet < .4 || h - feet < REST.low - .02 || h - feet > REST.high) break; maybe(x + dx * (d + .06), z + dz * (d + .06), a, h, false); }   // (from behind, over the back of it: the seat)
     if (h > feet + REST.high + .3) break; was2 = was; was = h; } }
  run(); if (!best) for (const [X, Z, h] of spots) { for (let i = 0; i < 12; i++) maybe(X, Z, i * Math.PI / 6, h, false); run(); if (best) break; }   // (from the end of a bench, past the arm of it: whichever way it faces)
  return best && (!A || Math.hypot(best.x - A.x, best.z - A.z) < 1.1) ? best : best;
}
/* ---------- the picture of anybody who sits ---------- */
const _rstBody = new Map();
function gardenRestBody(x, y, s, yaw) {
  if (!_rstV()) return null; const k = x.toFixed(2) + ',' + y.toFixed(2) + ',' + (s || 0) + ',' + Math.round(yaw * 4), c = _rstBody.get(k), now = performance.now(); if (c && now - c.t < (c.n > 3 ? 1500 : 350)) return c.P; const z = y * .8, g = _gpxFloor(x, z, 99, s || 0), h0 = gardenRestTop(x, z, g + 1.02, s), h1 = gardenRestTop(x - Math.sin(yaw) * .06, z - Math.cos(yaw) * .06, g + 1.02, s), h = Math.max(h0, h1); let P = null, bd = 9;
  for (const d of [0, .02, -.02, .045, -.045]) if ((P = gardenRestAt(x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, yaw, h, s) || (h0 !== h1 && gardenRestAt(x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, yaw, Math.min(h0, h1), s)))) break;   // (a friend's place comes in hundredths and whole degrees: a hair off the edge they found, it is still that seat, that way round)
  if (!P) for (let i = 1; i < 24; i++) { const a = yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 12, q = gardenRestAt(x, z, a, h, s); if (q) { const d = Math.abs(Math.ceil(i / 2)); if (d < bd) { bd = d; P = q; } if (i > 6) break; } if (P && i % 2 === 0) break; } if (!P) P = { x, z, h, yaw: null, drop: h - g, dangle: false, odd: 1 };
  if (_rstBody.size > 60) _rstBody.clear(); _rstBody.set(k, { t: now, n: (c ? c.n : 0) + 1, P }); return P;
}
/* ---------- choosing, sitting, shuffling ---------- */
function _rstDeg(yaw) { const W = GARDEN_WORLD; return Math.atan2(Math.cos(yaw) * W.cellH / .8, Math.sin(yaw) * W.cellW) * 180 / Math.PI; }
function _rstRow(P, from) { const y = P.z / .8, r = Object.assign({}, from || {}, { act: 'sit', stand: { x: P.x, y }, deg: _rstDeg(P.yaw), seated: true, noProp: true, lift: 0, rest: P, reach: 0 }); if (!from) Object.assign(r, { key: 'rest', name: '', x: P.x, y, src: 'rest', kind: 'rest' }); return r; }
function _rstAim(px, pz) { try { if (performance.now() - _grx.mt < 1600 && window.Vale3D.physPoint) { const p = window.Vale3D.physPoint(_grx.mx, _grx.my); if (p && Math.hypot(p.x - px, p.z - pz) < 1.5) return { x: p.x, z: p.z }; } } catch (e) { /* no pointer */ } return null; }
function _rstFacing() { const [x, z] = _gpxYaw(); return Math.atan2(x, z); }
function gardenRestHere(fresh) {
  const V = _rstV(); if (!V || !_gpxWalking()) return null; const now = performance.now(), px = _gw.px, pz = _gw.py * .8, aim = _rstAim(px, pz), k = px.toFixed(1) + '|' + pz.toFixed(1) + '|' + (_rstFacing() * 4).toFixed(0) + '|' + (aim ? aim.x.toFixed(1) + aim.z.toFixed(1) : ''); if (!fresh && (_rst.at === k && now - _rst.findAt < 1200 || now - _rst.findAt < 160)) return _rst.find; _rst.at = k; _rst.findAt = now; return (_rst.find = gardenRestFind(px, pz, { s: gardenLayer(), yaw: _rstFacing(), aim }));
}
function gardenRestRows(rows, px, py) {
  if (!_rstV()) return; const seats = rows.filter(r => r.act === 'sit' && r.seated && !r.boat && !r.hop && !r.run && !/swing|hammock/.test(r.kind || '')), still = !_gw.moving && !(_gw.keys && _gw.keys.size); if (!seats.length && !still) return; const P = gardenRestHere(); if (!P) return; let best = null, bd = 1.35;
  for (const r of seats) { const d = Math.hypot(r.stand.x - P.x, r.stand.y * .8 - P.z); if (d < bd) { bd = d; best = r; } } if (best) { for (let i = rows.length - 1; i >= 0; i--) if (seats.includes(rows[i]) && rows[i].src === best.src) rows.splice(i, 1); rows.push(_rstRow(P, best)); return; }
  const put = still ? _rstSeatAt(P) : null; if (put) { rows.push(Object.assign(_rstRow(P), { x: put.x, y: put.y })); return; }   // (a seat you set out yourself is a seat, whatever else is within reach: the nearest to you and to where you face is offered)
  if (!rows.length && _gpx.t - _rst.still > .5 && P.cost < 1) rows.push(_rstRow(P));   // (a wall or a step is offered when there is nothing else to do and you have stopped by it; the ring always has it)
}
function gardenRestSit(o) { const P = gardenRestHere(true); if (!P || o && o.near && P.cost > o.near) return false; const seats = (_ga.list || []).filter(r => r.act === 'sit' && r.seated && Math.hypot(r.stand.x - P.x, r.stand.y * .8 - P.z) < 1.2 && !gartActHidden(r.src)); return gartActRun('sit', _rstRow(P, seats[0])); }
function gardenRestOn() { const c = _ga.cur; return c && c.doing && c.spot && c.spot.rest ? c : null; }
function _rstPut(c, P) { c.spot.rest = P; c.x = _gw.px = P.x; c.y = _gw.py = P.z / .8; c.spot.stand = { x: P.x, y: P.z / .8 }; c.spot.deg = _rstDeg(P.yaw); if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; } _rst.slid = performance.now(); }
/** Up and off: your feet on the ground in front of it, or behind you when there is only air in front. */
function gardenRestOff(c) {
  const P = c.spot.rest, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), s = gardenLayer(); gartActStop(); const go = (x, z) => { _gw.px = x; _gw.py = z / .8; if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; } return true; }; for (const d of P.drop < .7 ? [.4, .5, .62, -.3, -.5, -.8] : [-.15, -.3, -.5, -.8, .5]) { const x = P.x + fx * d, z = P.z + fz * d; if (_gwFree(x, z / .8) && !(d > 0 && !s && _gpxWet(x, z))) return go(x, z); } const f = _gwNearestFreePt(P.x + fx * .4, (P.z + fz * .4) / .8, 1.5); if (f) go(f.x, f.y * .8); return true;
}
/** Every picture before you walk (94-garden-native-world.js move): true when the keys were for the seat. */
function gardenRestKeys(dt) {
  if (_gw.moving || _gw.px !== _rst.px || _gw.py !== _rst.py) { _rst.px = _gw.px; _rst.py = _gw.py; _rst.still = _gpx.t; } const c = gardenRestOn(); if (!c || !_rstV()) return false; if (c.spot.rest.lie) { if (_gw.keys.size && (performance.now() - c.t0 > 350 || _gw.freshAt > c.t0)) { gardenRestOff(c); return true; } return false; } const K = _gw.keys, dx = (K.has('right') ? 1 : 0) - (K.has('left') ? 1 : 0), dz = (K.has('down') ? 1 : 0) - (K.has('up') ? 1 : 0), P = c.spot.rest, s = gardenLayer(), now = performance.now();
  if (_rst.need && now - _rst.slid > 180) { _rst.need = 0; if (typeof gartActDoingPush === 'function') gartActDoingPush(true); }
  if (now - _rst.clash > 280) { _rst.clash = now; const L = _rstOthers(s), q = gardenRestTaken(P.x, P.z, s, L, 1); _rst.tight = q && q[4] ? (_rst.tight || 0) + 1 : 0; if (_rst.tight && _rst.tight < 9 && (q[3] < 0 || q[3] < _gpxMine() || _rst.tight > 1)) { const n = _rstBeside(P, s, L, 2.4); if (n) _rst.to = n; } const top = gardenRestTop(P.x, P.z, P.h + .2, s); if (Math.abs(top - P.h) <= .12) c.lost = 0; else if ((c.lost = (c.lost || 0) + 1) > 3) { const n = gardenRestAt(P.x, P.z, P.yaw, top, s); if (!n || Math.abs(n.h - P.h) > .4) { gardenRestOff(c); return true; } c.lost = 0; _rstPut(c, n); _rst.need = 1; } }   // (two in one place: the later one makes room. And what you sat on has gone: up you get, but only when four feels in a row say so. One alone was a bench being built again round you, and it stood you up with no key pressed)
  if (_rst.to) { const n = _rst.to, d = Math.hypot(n.x - P.x, n.z - P.z), st = REST.pace * dt; if (d < st + .01 || d > 3) { _rstPut(c, n); _rst.to = null; } else { const k = ((n.x - P.x) * Math.cos(P.yaw) - (n.z - P.z) * Math.sin(P.yaw)) > 0 ? 1 : -1, q = _rstSlide(P, st * k, s); if (q) _rstPut(c, q); else { _rstPut(c, n); _rst.to = null; } } _rst.need = 1; return true; }
  if (!dx && !dz) { _rst.edge = 0; return false; } const yawCam = window.Vale3D.stage && window.Vale3D.camYaw ? window.Vale3D.camYaw() : 0, wx = dx * Math.cos(yawCam) + dz * Math.sin(yawCam), wz = -dx * Math.sin(yawCam) + dz * Math.cos(yawCam), l = Math.hypot(wx, wz) || 1, side = (wx * Math.cos(P.yaw) - wz * Math.sin(P.yaw)) / l;
  if (now - c.t0 < 350 && !(_gw.freshAt > c.t0)) return true; if (Math.abs(side) > .6) { const L = _rstOthers(s), q = _rstSlide(P, REST.pace * dt * Math.sign(side), s), hit = q && gardenRestTaken(q.x, q.z, s, L); if (q && (!hit || Math.hypot(hit[0] - q.x, hit[1] - q.z) >= Math.hypot(hit[0] - P.x, hit[1] - P.z))) { _rstPut(c, q); _rst.need = 1; _rst.edge = (_rst.edge || 0) + dt; if (_rst.edge > .32) { _rst.edge = 0; gardenRestOff(c); } } else { _rst.edge = 0; gardenRestOff(c); } return true; }
  gardenRestOff(c); return true;
}
/** A direction on the old drawing (0 east, 90 towards you) as one of the world. */
function gardenRestYaw(deg) { const W = GARDEN_WORLD, a = deg * Math.PI / 180; return Math.atan2(Math.cos(a) / W.cellW, Math.sin(a) / W.cellH * .8); }
/** A friend sat there has shuffled along: the same move said again from another place (94-garden-zz-7act-3sync.js). True: they slide there, sat as they are. */
function gardenRestMoved(A, x, y, d) { if (A.actId !== 'sit' || !Number.isFinite(x) || !Number.isFinite(y)) return false; const l = Math.hypot(x - A.x, y - A.y); if (l < .015 || l > 2.6 || A.moving) return false; A.restTo = { x, y }; A.actAt = { x, y }; A.actX = x; A.actY = y; if (d != null) A.actDeg = d; return true; }
function gardenRestFriends(dt) { if (typeof _gll === 'undefined' || !_gll.actors) return; for (const A of _gll.actors.values()) { const T = A.restTo; if (!T) continue; if (A.actId !== 'sit') { A.restTo = null; continue; } const dx = T.x - A.x, dy = T.y - A.y, l = Math.hypot(dx, dy * .8), st = Math.max(REST.pace, l * 2) * dt; if (l <= st) { A.x = T.x; A.y = T.y; A.restTo = null; } else { A.x += dx / l * st; A.y += dy / l * st; } } }
/* ---------- lying down ---------- */
/** Room to lie at (x, z), feet towards yaw: level from head to heels, dry, nothing in the way. h: on a top of that height (a long bench, a wide wall); else the ground. */
function gardenRestLong(x, z, yaw, h, s, lax) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), g = h == null ? gardenRestTop(x, z, _gpxFloor(x, z, 99, s) + .1, s) : h, wide = h == null ? .16 : .08; for (const a of [-.62, -.42, -.2, 0, .2, .4, .58]) for (const b of [-wide, wide]) { const X = x + fx * a + fz * b, Z = z + fz * a - fx * b, t = gardenRestTop(X, Z, g + .9, s); if (Math.abs(t - g) > (h == null ? lax || .075 : .08)) return false; if (h == null && (!s && _gpxWet(X, Z) || !_gwFree(X, Z / .8))) return false; } return true;
}
/** For the old question "may I lie here?" (gartActGroundClear): null when only the old rules can say. */
function gardenRestGround(x, y) { if (!_rstV()) return null; const f = _rstFacing(); for (const a of [0, .5, -.5, 1, -1, 1.6]) if (gardenRestLong(x, y * .8, f + a, null, gardenLayer(), .1)) return true; return false; }
/** Lie down: on the long seat right here, else on the ground, the way you face or the nearest way there is room. */
function gardenRestLie() {
  if (!_rstV() || !_gpxWalking()) return false; const s = gardenLayer(), px = _gw.px, pz = _gw.py * .8, P = gardenRestHere(true), row = (x, z, yaw, h) => ({ key: 'rest:lie', act: 'lie', name: '', x, y: z / .8, stand: { x, y: z / .8 }, deg: _rstDeg(yaw), seated: true, noProp: true, lift: 0, src: 'rest', kind: 'rest', rest: { x, z, h, yaw, drop: 0, lie: 1 } });
  if (P && P.cost < .8) { const L = _rstOthers(s); for (const d of [0, .2, -.2, .4, -.4, .6, -.6]) { const q = d ? _rstSlide(P, d, s) : P; if (!q) continue; const x = q.x - Math.sin(q.yaw) * .03, z = q.z - Math.cos(q.yaw) * .03; for (const t of [Math.PI / 2, -Math.PI / 2]) if (gardenRestLong(x, z, q.yaw + t, q.h, s) && !L.some(o => Math.hypot(o[0] - x, o[1] - z) < .75)) return gartActRun('lie', row(x, z, q.yaw + t, q.h)); } }
  const f = _rstFacing(); for (const lax of [.06, .1]) for (const [ox, oz] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4], [.6, .6], [-.6, .6], [.6, -.6], [-.6, -.6]]) for (const a of [0, .4, -.4, .8, -.8, 1.3, -1.3, 2, -2, 2.6, Math.PI]) { const x = px + ox, z = pz + oz; if (gardenRestLong(x, z, f + a, null, s, lax)) return gartActRun('lie', row(x, z, f + a, _gpxFloor(x, z, 99, s))); } return false;
}
/* ---------- the folk ---------- */
/** Where one of the folk really sits (94-garden-wonder-0vale-folk.js): the free place nearest to the one planned, along whatever it is; the plan's own when the seat is not built yet or full. */
function gardenRestFolk(V, d) {
  if (!d || !_rstV() || Math.abs(d.x - _gw.px) > 24 || Math.abs(d.y - _gw.py) > 24) return d; const now = performance.now(), c = V.restAt, k = d.x.toFixed(2) + ',' + d.y.toFixed(2); if (c && c.k === k && now - c.t < 900) return c.d; _rst.skip = V; try {
    let P = c && c.k === k && c.P; if (P && !gardenRestTaken(P.x, P.z, 0)) { c.t = now; return c.d; } P = P ? _rstBeside(P, 0, null, 1.6) : gardenRestFind(d.x, d.y * .8, { r: .9, aim: { x: d.x, z: d.y * .8 } }); if (P && Math.hypot(P.x - d.x, P.z - d.y * .8) > 1.7) P = null; V.restAt = { k, t: now, P, d: P ? Object.assign({}, d, { x: P.x, y: P.z / .8 }) : d }; return V.restAt.d;
  } finally { _rst.skip = null; }
}
