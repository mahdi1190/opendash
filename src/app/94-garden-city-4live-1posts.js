/* ============================================================
   THE PEOPLE OF THE CITY, 4: THE POSTS. Places in the towns where somebody is generally to be found: behind a stall and before it, on a bench, at a
   café table, over a chess board, by a busker, at the tram stop, reading a notice, or two together in the street with something to say. Read from the
   KINDS that stand on the map and the net of streets (94-garden-city-4live.js), never from named places.
     _ctyPosts()            every place for one person: {i, k, x, y, fx, fz: looking that way, seat: how high, g: the ground they step from, ...}
     _ctySlot(P, T)         who has it now and what they do: {who, L: their stretch of time, as _ctyLegs gives it}, or null
   A post is held for `len` quarters of an hour by one person, who comes to it from a door near by and goes off to another. Who comes at which hour
   depends on nothing but the post, the hour and the date, so a friend sees the same people in the same seats.
   ============================================================ */
/* k: [how likely at the busiest hour, quarters held, from hour, to hour, poses, prop, in the wet?, act, the clothes] */
const CITY_POSTS = Object.freeze({
  keeper: { w: 1, len: 40, from: 7.5, to: 17.5, poses: ['counter', 'idle', 'beckon', 'counter', 'warm', 'look'], wet: 1, act: 'keeps a stall', word: 'the stallholder', wear: ['keeper', 'laundress', 'docker'] },
  buy: { w: .62, len: 1, from: 7.7, to: 17.3, poses: ['look', 'point', 'look', 'reach', 'talk'], prop: 'basket', act: 'shops', wear: ['widow', 'clerk', 'keeper', 'cook'] },
  sit: { w: .55, len: 2, from: 6.5, to: 23, poses: ['sit', 'sit', 'sit', 'chairread'], act: 'sits', wear: ['widow', 'student', 'clerk', 'gentry', 'docker'] },
  table: { w: .82, len: 3, from: 7.5, to: 23.6, poses: ['chairdrink', 'chair', 'chairtalk', 'chairdrink'], act: 'drinks', wear: ['clerk', 'student', 'gentry', 'docker', 'widow'] },
  game: { w: .8, len: 4, from: 10, to: 19, poses: ['gamesit', 'gamesit', 'gamesit', 'gamemove'], act: 'plays', wear: ['widow', 'docker', 'scholar'] },
  busk: { w: .9, len: 6, from: 10, to: 22, poses: ['fiddle'], act: 'plays', word: 'the fiddler', wear: ['student', 'artist', 'docker'] },
  hear: { w: .6, len: 1, from: 10, to: 22, poses: ['listen', 'clap', 'idle', 'listen'], act: 'listens', wear: ['clerk', 'widow', 'student', 'gentry'] },
  wait: { w: .72, len: 1, from: 5.4, to: 23.8, poses: ['idle', 'look', 'readup', 'idle', 'warm'], act: 'waits for the tram', wear: ['clerk', 'docker', 'widow', 'student'] },
  chat: { w: .7, len: 1, from: 6.5, to: 23.5, poses: ['talk', 'idle', 'talk', 'listen', 'shrug', 'talk', 'think', 'talk'], act: 'talks', wear: ['keeper', 'widow', 'docker', 'clerk', 'cook'] },
  read: { w: .42, len: 1, from: 7, to: 21, poses: ['look', 'think', 'readup'], act: 'reads the notices', wear: ['clerk', 'student', 'widow'] },
  pump: { w: .4, len: 1, from: 5.5, to: 20, poses: ['pump', 'pump', 'stretch'], prop: 'bucket', wet: 1, act: 'fetches water', wear: ['cook', 'laundress', 'docker'] },
  lean: { w: .5, len: 2, from: 7, to: 23.5, poses: ['lean', 'lean', 'look'], act: 'minds the door', wear: ['keeper', 'cook', 'docker', 'publican'] },
  gaze: { w: .5, len: 1, from: 8.5, to: 21, poses: ['look', 'think', 'look', 'point', 'idle'], prop: 'basket', act: 'looks in at the window', wear: ['clerk', 'widow', 'gentry', 'student', 'cook'] },
  sweep: { w: .85, len: 1, from: 6, to: 10.5, poses: ['sweep', 'sweep', 'sweep', 'stretch'], act: 'sweeps the step', wear: ['keeper', 'laundress', 'cook'] },
  work: { w: .75, len: 6, from: 6, to: 17.6, poses: ['seamend', 'ground'], act: 'mends nets', wear: ['fisher', 'docker'] },
});
const _ctq = { C: null, L: null, by: null };
/* Nobody stands on the rails or in a doorway: a place there is a step aside, on open ground, the nearest there is. From the map alone, so it is the same for everybody. */
const _cta = { of: null, rail: new Map(), door: new Map(), had: new Map() };
/** Is (x, y) on a tram's way (its cars and an elbow's room), or right before a door? */
function _ctyWay(x, y) {
  const D = typeof gardenIslandData === 'function' ? gardenIslandData() : null, H = cityHomes(); if (_cta.of !== H) {
    _cta.of = H; for (const M of [_cta.rail, _cta.door, _cta.had]) M.clear(); const put = (M, k, v) => { const L = M.get(k); if (L) L.push(v); else M.set(k, [v]); };
    for (const T of typeof gardenRideData === 'function' && D ? gardenRideData(D).trams : []) for (let i = 1; i < T.line.length; i++) { const a = T.line[i - 1], b = T.line[i], q = [a[0], a[1] * .8, b[0] - a[0], (b[1] - a[1]) * .8], n = Math.max(1, Math.ceil(Math.hypot(q[2], q[3]))), seen = new Set(); for (let j = 0; j <= n; j++) for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) { const k = (Math.floor(q[0] + q[2] * j / n) + u) * 4096 + Math.floor(q[1] + q[3] * j / n) + v; if (!seen.has(k)) { seen.add(k); put(_cta.rail, k, q); } } }
    for (const h of H) { const d = h.door; if (d && d.nx != null) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) put(_cta.door, (Math.floor(d.x) + u) * 4096 + Math.floor(d.y * .8) + v, d); }
  }
  const z = y * .8, k = Math.floor(x) * 4096 + Math.floor(z); for (const q of _cta.rail.get(k) || []) { const l = q[2] * q[2] + q[3] * q[3] || 1, u = Math.max(0, Math.min(1, ((x - q[0]) * q[2] + (z - q[1]) * q[3]) / l)); if (Math.hypot(q[0] + q[2] * u - x, q[1] + q[3] * u - z) < 2.2) return true; }
  for (const d of _cta.door.get(k) || []) { const dx = x - d.x, dz = z - d.y * .8, o = dx * d.nx + dz * d.ny; if (o > -.4 && o < 1.35 && Math.abs(dz * d.nx - dx * d.ny) < .62) return true; } return false;
}
/** How far everybody of L ([[x, y]..], who stand together) goes to be out of the way: [dx, dy], [0, 0] when they are, or null when there is no room. */
function _ctyOff(L, free) {
  const way = (dx, dy) => L.some(p => _ctyWay(p[0] + dx, p[1] + dy)); if (!way(0, 0)) return [0, 0];
  for (let r = .4; r < 4.6; r += .3) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, dx = Math.cos(a) * r, dy = Math.sin(a) * r / .8; if (way(dx, dy) || L.some(p => !_ctyFoot(p[0] + dx, p[1] + dy, .3) || !_ctyFoot(p[0] + dx / 2, p[1] + dy / 2) || free && !free(p[0] + dx, p[1] + dy))) continue; return [dx, dy]; } return null;
}
/** A place to stand by (x, y): there, or a step aside. */
function _ctyAside(x, y) { const k = Math.round(x * 100) * 65536 + Math.round(y * 100); let p = _cta.of === cityHomes() ? _cta.had.get(k) : null; if (!p) { const o = _ctyOff([[x, y]]); p = o ? [x + o[0], y + o[1]] : [x, y]; _cta.had.set(k, p); } return p; }
function _ctyClearWay(L) {
  const done = new Set(); for (const p of L) { if (done.has(p) || p.tight || p.seat || p.k === 'wait' || !_ctyWay(p.x, p.y)) continue; const G = p.k === 'chat' ? L.filter(q => q.k === 'chat' && Math.hypot(q.x - p.x, (q.y - p.y) * .8) < 1.25) : [p]; for (const q of G) done.add(q);
    const o = _ctyOff(G.map(q => [q.x, q.y]), (x, y) => !L.some(q => !G.includes(q) && Math.hypot(q.x - x, (q.y - y) * .8) < .6)); if (!o) { for (const q of G) q.w = 1e-9; continue; }   /* (no room anywhere: nobody stands there) */
    for (const q of G) { const fx = q.x + q.fx * 1.2, fz = q.y * .8 + q.fz * 1.2; q.x += o[0]; q.y += o[1]; q.g = [q.g[0] + o[0], q.g[1] + o[1]]; if (G.length < 2) { const a = fx - q.x, b = fz - q.y * .8, l = Math.hypot(a, b); if (l > .3) { q.fx = a / l; q.fz = b / l; } } } }   /* (whoever looks at something still looks at it) */
}
function _ctyPosts() { const C = cityPlan(); if (_ctq.C === C && _ctq.L) return _ctq.L; if (!_ctq.make || _ctq.of !== C) { _ctq.make = _ctyPostsMake(C); _ctq.of = C; } for (;;) { const q = _ctq.make.next(); if (q.done) { _ctq.make = null; return _ctq.L || (_ctq.L = []); } } }
function* _ctyPostsMake(C) {
  const K = _ctyKept(C); if (K) { const H = cityHomes(), L = [], mind = new Map(); yield; for (const [k, x, y, fx, fz, gx, gy, D, o] of K.posts) { const p = Object.assign({ i: L.length, k, x, y, fx, fz, g: [gx, gy], D: D.map(i => [..._ctyDoorPt(H[i]), H[i]]) }, o); L.push(p); if (p.own) mind.set(p.own, p); if (L.length % 40 === 0) yield; } yield; _ctyClearWay(L); _ctq.mind = mind; _ctq.C = C; _ctq.make = null; _ctq.L = L; return; }
  const G = _ctyGraph(), out = [], M6 = typeof _m6Data === 'function' && GARDEN_WORLD.v >= 7 ? gardenIslandData() : null, homes = cityHomes(), H = new Map(), used = [], hk = (x, y) => Math.floor(x / 16) * 1024 + Math.floor(y / 16);
  for (const h of homes) { if (h.folk) continue; const p = _ctyDoorPt(h), k = hk(p[0], p[1]); (H.get(k) || H.set(k, []).get(k)).push([p[0], p[1], h]); }
  const doors = (x, y) => { const L = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const d of H.get(hk(x + i * 16, y + j * 16)) || []) { const q = Math.hypot(d[0] - x, d[1] - y); if (q < 32) L.push([q, d]); } L.sort((a, b) => a[0] - b[0]); const seen = new Set(), R = []; for (const [, d] of L) if (!seen.has(d[2].lot)) { seen.add(d[2].lot); R.push(d); if (R.length > 9) break; } return R; };
  // x, y: where they are; yaw: the way they look; o.seat: how high the seat is; the ground they step from lies before them, or behind the counter
  let last = 0; const put = (k, x, y, yaw, o) => { const fx = Math.sin(yaw), fz = Math.cos(yaw), D = doors(x, y); if (D.length < 2) return null; let g = null; if (G.open(x, y)) g = [x, y]; else for (const [a, b] of [[.5, 0], [.62, 0], [.75, 0], [.5, .35], [.5, -.35], [.9, 0], [0, .6], [0, -.6], [-.5, 0], [-.8, 0]]) { const X = x + fx * a + fz * b, Y = y + (fz * a - fx * b) / .8; if (G.open(X, Y)) { g = [X, Y]; break; } } if (!g || !_ctyOn(g[0], g[1])) return null; if (g[0] !== x && !(o && (o.seat || o.tight || o.wall)) && k !== 'busk') { if (Math.hypot(g[0] - x, (g[1] - y) * .8) > .7) return null; x = g[0]; y = g[1]; } const P = Object.assign({ i: out.length, k, x, y, fx, fz, g, D }, o); out.push(P); return P; };
  if (M6) for (const r of M6.things.rows) {
    if (r[4]) continue; if (out.length !== last) { last = out.length; yield; } const T = M6.things, kind = T.kinds[r[0]], K = T.kind[kind], yaw = (r[3] || 0) * Math.PI / 180, a = -yaw, c = Math.cos(a), s = Math.sin(a), at = (lx, lz) => [r[1] + lx * c + lz * s, r[2] + (lz * c - lx * s) / .8], face = (deg) => Math.atan2(Math.sin(deg) * c + Math.cos(deg) * s, Math.cos(deg) * c - Math.sin(deg) * s), P = (k, lx, lz, deg, o) => { const p = at(lx, lz); return put(k, p[0], p[1], face(deg), o); };
    if (/^(iron-bench|long-bench|bench|stone-bench-long|mossy-bench|stone-bench)$/.test(kind)) { const w = r[7] || (K ? K.foot[1] - K.foot[0] : 1.5); P('sit', -w * .24, .03, 0, { seat: .33 }); P('sit', w * .24, .03, 0, { seat: .33, w: .36 }); }
    else if (kind === 'bench-double') for (const z of [1, -1]) { const w = r[7] || 1.7; P('sit', -w * .22 * z, z * .24, z > 0 ? 0 : Math.PI, { seat: .33, w: .5 }); P('sit', w * .26 * z, z * .24, z > 0 ? 0 : Math.PI, { seat: .33, w: .3 }); }
    else if (kind === 'cafe-set') { const n = ((r[8] || 0) % 3 + 3) % 3 + 2; for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2 + .5, d = i ? .52 : .56; P('table', Math.sin(q) * d, Math.cos(q) * d, q + Math.PI, { seat: .33, cup: 1 }); } }
    else if (kind === 'tavern-table') for (const [x, z, w] of [[-.42, .52, .85], [-.38, -.52, .7], [.4, -.52, .55], [.44, .52, .4]]) P('table', x, z, z > 0 ? Math.PI : 0, { seat: .32, w, cup: 1, pub: 1 });
    else if (kind === 'chess-table') { const a0 = P('game', -.66, 0, Math.PI / 2, { seat: .335 }); if (a0) P('game', .66, 0, -Math.PI / 2, { seat: .335, with: a0.i }); }
    else if (/^stall-(?!empty)/.test(kind)) { if (P('keeper', .1, -.2, 0, { stall: 1, tight: 1 } /* (the middle of the gap between the shelf and the counter) */)) { P('buy', -.45, 1.2, Math.PI, {}); P('buy', .4, 1.24, Math.PI, { w: .4 }); } }
    else if (kind === 'buskers-pitch') { if (P('busk', 0, -.12, 0, {})) for (const [x, z, w] of [[-.9, 1.5, .7], [.1, 1.8, .6], [1, 1.45, .5], [-.35, 2.3, .4], [.7, 2.4, .35]]) P('hear', x, z, Math.atan2(-x, -z), { w }); }
    else if (/^(poster-column|notice-frame|notice-board)$/.test(kind)) P('read', .1, .85, Math.PI, {});
    else if (kind === 'street-pump') P('pump', -.55, .1, Math.PI / 2, {});
  }
  // (at the tram stops stand those who really get on: 94-garden-ride-5folk.js)
  // nets to mend, by the plan's own spots for them
  for (const s of C.spots || []) if (/^(nets|slip|huts)$/.test(s.kind)) for (let i = 0; i < 2; i++) { const w = _ctyBy(s, i * 3 + 1); if (w) put('work', w.p[0], w.p[1], Math.atan2(w.fx - w.p[0], (w.fy - w.p[1]) * .8), { w: i ? .5 : .8 }); }
  // somebody in a shop's doorway, a step to the side of it
  for (const h of homes) { yield; if (h.kind !== 'shop' || gardenHash('lean' + h.id) % 3 || !h.door) continue; const d = h.door, side = gardenHash(h.id) % 2 ? 1 : -1, x = d.x + d.nx * .3 - d.ny * side * .72, y = d.y + (d.ny * .3 + d.nx * side * .72) / .8; if (G.open(x, y, .12, -.09)) put('lean', x, y, Math.atan2(d.nx, d.ny) + side * .3, { wall: 1 }); }
  // somebody looking in at the window, on the other side of the door; and early on somebody with a broom before it
  for (const h of homes) { yield; if (h.kind !== 'shop' || !h.door) continue; const d = h.door, side = gardenHash(h.id) % 2 ? -1 : 1, at = (o, s) => [d.x + d.nx * o - d.ny * s, d.y + (d.ny * o + d.nx * s) / .8], a = at(.62, side * (1.05 + gardenHash('gz' + h.id) % 5 / 10)), b = at(.85, side * -1.05) /* (beside the door: right before it they barred it all morning) */, q = Math.atan2(-d.nx, -d.ny); if (G.open(a[0], a[1])) put('gaze', a[0], a[1], q + side * .12, {}); if (gardenHash('sw' + h.id) % 3 && G.open(b[0], b[1])) put('sweep', b[0], b[1], q + side * 1.1, {}); }
  // two together, at the side of a street or on the edge of a square, never where a pair stands already (an arm's length between them: .68 was chest to chest)
  for (let i = 0; i < G.N.length; i++) { const n = G.N[i]; if (gardenHash('chat' + Math.round(n.x) + ',' + Math.round(n.y)) % 6 || G.big(i) < 12 || !n.to.length) continue; if (used.some(u => Math.hypot(u[0] - n.x, u[1] - n.y) < 6.5)) continue; yield; const m = G.N[n.to[0][0]], dx = m.x - n.x, dz = (m.y - n.y) * .8, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; for (const s of [1, -1]) { const o = s * Math.max(.5, n.w / 2 - .62), x = n.x - uz * o, y = n.y + ux * o / .8, a = [x - ux * .5, y - uz * .5 / .8], b = [x + ux * .5, y + uz * .5 / .8]; if (!G.open(a[0], a[1]) || !G.open(b[0], b[1]) || _ctyWay(a[0], a[1]) || _ctyWay(x, y) || _ctyWay(b[0], b[1])) continue; const w = .35 + gardenHash('cw' + i) % 40 / 100, p = put('chat', a[0], a[1], Math.atan2(ux, uz), { w }); if (!p) break; put('chat', b[0], b[1], Math.atan2(-ux, -uz), { with: p.i }); if (i % 3 === 0 && G.open(x + uz * s * .66, y - ux * s * .66 / .8)) put('chat', x + uz * s * .66, y - ux * s * .66 / .8, Math.atan2(-uz * s, ux * s), { with: p.i, w: .5 }); used.push([x, y]); break; } }
  // a market trader who lives in the town has a stall of their own, the nearest that is free: nobody else is put behind it
  const mind = new Map(), stalls = out.filter(p => p.k === 'keeper'), ask = new Set(); for (const h of homes) for (const id of h.who) ask.add(id); for (const id of ask) { yield; const r = cityResident(id); if (!r || !r.day || r.day.base !== 'market') continue; const h = _ctyHomeOf(id); if (!h) continue; let b = null, bd = 60; for (const p of stalls) if (!p.own) { const d = Math.hypot(p.x - h.door.x, p.y - h.door.y); if (d < bd) { bd = d; b = p; } } if (b) { b.own = id; mind.set(id, b); } }
  _ctq.mind = mind; _ctq.C = C; _ctq.make = null; _ctq.L = out;
}
/** The post by its number, and which turn of the day is on: [k, t0, t1] */
const _ctyTurn = (P, s) => { const len = CITY_POSTS[P.k].len * 900, ph = P.k === 'keeper' ? 7.4 * 3600 + (P.i * 137) % 1500 : ((P.with == null ? P.i : P.with) * 397) % len, k = Math.floor((s - ph) / len); return [k, k * len + ph, (k + 1) * len + ph]; };
const _ctySlotKey = (P, T) => 's-' + P.i + '-' + _ctyTurn(P, T.s)[0] + '|' + T.iso + _ctyWet(T);
function _ctySlot(P, T) { const had = _ctl.legs.get(_ctySlotKey(P, T)); return had !== undefined ? had : _ctyRun(_ctySlotBy(P, T)); }
/** The making of it, to be done a little at a time; null when it is there. */
const _ctySlotSoon = (P, T) => _ctl.legs.get(_ctySlotKey(P, T)) !== undefined ? null : _ctySlotBy(P, T);
function* _ctySlotBy(P, T) {
  const [k, t0, t1] = _ctyTurn(P, T.s), wet = _ctyWet(T), key = 's-' + P.i + '-' + k, kk = key + '|' + T.iso + wet; const keep = (v) => { _ctl.legs.set(kk, v); return v; };
  if (P.own && new Date(T.iso + 'T12:00:00Z').getUTCDay()) return keep(null); const Q = CITY_POSTS[P.k], R = _ctyRand('slot|' + kk), mid = (t0 + t1) / 7200, busy = P.k === 'keeper' ? 1 : _ctyBusy(((mid % 24) + 24) % 24, Q.wet ? 0 : wet); if (P.k !== 'keeper' && (mid < Q.from || mid > Q.to) || P.k === 'keeper' && k !== 0) return keep(null);
  if (P.with != null) { const o = _ctySlot(_ctyPosts()[P.with], T); if (!o || P.w && R() > P.w) return keep(null); } else if (R() > (P.w || Q.w) * (P.k === 'keeper' ? 1 : CITY_FULL.n * Math.min(1, busy * 1.15))) return keep(null);
  const row = _ctyPassRow(key), pace = (row.age > 66 ? .82 : 1.1) * (.9 + R() * .22), lane = R() < .8 ? .6 : -.5, D = P.D, n = D.length; let A = null, Z = null, da = null, dz = null; const a0 = Math.floor(R() * n), limit = (t1 - t0) * .3 * pace;
  for (let i = 0; i < 4 && (!A || !Z); i++) { const d = D[(a0 + i * 3) % n]; if (Math.hypot(d[0] - P.g[0], (d[1] - P.g[1]) * .8) * 1.1 > limit) continue; const W = yield* _ctyWalkBy(d[0], d[1], P.g[0], P.g[1], lane); if (!W || W.l > limit) continue; if (!A) { A = W; da = d; } else if (d !== da) { Z = yield* _ctyWalkBy(P.g[0], P.g[1], d[0], d[1], lane); dz = d; } } if (!A) return keep(null); if (!Z) { dz = da; Z = yield* _ctyWalkBy(P.g[0], P.g[1], da[0], da[1], lane); }
  // in from the door (each a little after the hour's turn), over to it, a while there, and off again
  const L = [], S = [P.x, P.y], hop = Math.hypot(P.g[0] - P.x, (P.g[1] - P.y) * .8), hold = P.k === 'pump' ? 'bucket' : P.k === 'sweep' ? 'broom' : Q.prop && R() < .7 ? Q.prop : ''; let t = t0 + 2 + R() * Math.min(60, (t1 - t0) * .05); L.push({ t0, t1: t, room: 'street', stand: '' }); L.push({ t0: t, t1: t + A.l / pace, W: A, sp: pace, prop: hold }); t += A.l / pace; if (hop > .06) { L.push({ t0: t, t1: t + hop / .7, W: _ctyLine(P.g, S), sp: .7, prop: hold, back: P.seat ? 1 : 0, fx: P.x + P.fx, fy: P.y + P.fz / .8 }); t += hop / .7; }
  const end = t1 - Z.l / pace - hop / .7 - 1 - R() * 20; let last = ''; while (t < end - 1) { const st = P.k === 'busk' || P.k === 'game' ? 60 + R() * 60 : P.seat ? 35 + R() * 70 : P.k === 'chat' ? 5 + R() * 9 : 9 + R() * 20; let p = Q.poses[Math.floor(R() * Q.poses.length)]; if (p === last) p = Q.poses[Math.floor(R() * Q.poses.length)]; last = p; const e = end - (t + st) < 6 ? end : t + st; L.push({ t0: t, t1: e, x: P.x, y: P.y, fx: P.x + P.fx, fy: P.y + P.fz / .8, pose: p, seat: P.seat || 0, prop: P.cup ? 'cup' : P.k === 'busk' ? 'fiddle' : hold, tight: P.tight }); t = e; }
  if (hop > .06) { L.push({ t0: t, t1: t + hop / .7, W: _ctyLine(S, P.g), sp: .7, prop: hold }); t += hop / .7; } L.push({ t0: t, t1: t + Z.l / pace, W: Z, sp: pace, prop: hold }); L.push({ t0: t + Z.l / pace, t1: t1 + 1, room: 'street', stand: '' }); return keep({ who: key, L, act: Q.act, k: P.k });
}
/** What to call somebody nobody has introduced: by what they are at, else by their looks. */
function _ctyCalled(id) { const m = /^s-(\d+)-/.exec(id), P = m && _ctyPosts()[+m[1]], Q = P && CITY_POSTS[P.k]; return Q && Q.word || (Q && P.k !== 'chat' ? { buy: 'the customer', sit: 'whoever is on the bench', table: 'whoever is at the table', game: 'the player', hear: 'the listener', wait: 'somebody waiting', read: 'the reader', pump: 'whoever is at the pump', lean: 'whoever minds the door', gaze: 'the one at the window', sweep: 'whoever has the broom', work: 'the net mender' }[P.k] : id.startsWith('p-') ? 'the passer-by' : 'them') || 'them'; }
