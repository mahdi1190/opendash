/* ============================================================
   BOATS YOU ROW: a tied-up rowing boat, a swan, a pedalo. A floor that lies on the water (94-garden-ride-4floor.js): step or jump in, you sit down to the
   oars, and the keys you walk with row her the way they point, wherever the water is deep enough (a click on the water does too: there she goes). Two of you always: both pull, and she goes faster for it. You are asked nothing
   and held by nothing: a jump, a click on the bank or the button and you are out. Where she comes to lie by a bank a plank is laid; she stays where she was left,
   and is back at her post when nobody has wanted her for some minutes.
   One page says where she is (whoever has the lowest seat, _rideBoss), a few times a second while she goes: 'rw.<id>', v: where, which way, how fast and when.
   Every other page rows her on by the same rules from there, with everybody's strokes, and softly into the place said.
     gardenRideRow({ id, kind, name, home: { x, z, yaw }, seats, n, floor, deep(x, z), low, half, long, pace })   -> the ride
     gardenRowed(kind)     a kind of the map's things that is such a boat (it is not "used" any more: you get in)
   ============================================================ */
const ROWB = Object.freeze({ turn: 1.25, back: .45, both: 1.35, idle: 1.1, home: 200, away: 24, say: .3, sit: .35, out: .35, beat: .12, hop: 1.9 });
/** What the oars do so that she goes the way (dx, dz): bow round to it and off; what lies behind her she backs towards while she turns; held up, she backs off a little and tries again. */
function _rwSteer(O, g, dx, dz, dt, T, land) {
  const d0 = Math.atan2(dx, dz) - g.yaw, d = Math.atan2(Math.sin(d0), Math.cos(d0)), a = Math.abs(d), e = d - g.w * .3; if (a > 2 && !land) O.bk = 1; else if (a < 1.2) O.bk = 0; O.rev = Math.max(0, (O.rev || 0) - dt); O.blk = g.hitT > T - .25 && Math.abs(g.v) < .2 ? (O.blk || 0) + dt : 0; if (O.blk > .5 && !O.rev) { O.blk = 0; O.rev = 1; O.rv = O.bk || a >= 1.2 && g.v < 0 ? 1 : -1; }
  return [Math.abs(e) < .14 ? 0 : Math.sign(e), O.rev ? O.rv : O.bk ? -1 : a < 1.2 ? 1 : 0];
}
/** The way over the water from her to (x, z), round whatever lies between, in half steps: the places to make for, one after another; to the nearest she can get to when (x, z) is none. room(x, z): 0 no water for her, 1 tight, 2 plenty. */
function _rwWay(g, room, x, z) {
  const S = .5, R = Math.min(70, Math.ceil(Math.hypot(x - g.x, z - g.z) / 2 / S) + 22), N = R * 2 + 1, ox = (g.x + x) / 2 - R * S, oz = (g.z + z) / 2 - R * S, seen = new Int8Array(N * N), G = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N), heap = [];
  const X = (i) => ox + i % N * S, Z = (i) => oz + Math.floor(i / N) * S, at = (a, b) => { const i = Math.round((a - ox) / S), j = Math.round((b - oz) / S); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }, is = (i) => (seen[i] || (seen[i] = room(X(i), Z(i)) + 1)) - 1, far = (i) => Math.hypot(X(i) - x, Z(i) - z);
  const push = (f, i) => { let k = heap.length; heap.push([f, i]); while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } }, pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; for (let k = 0; ;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return r; };
  const s = at(g.x, g.z), e = at(x, z); if (s < 0) return [[x, z]]; let best = s; G[s] = 0; push(far(s), s);
  for (let n = 0; heap.length && n < 7000; n++) { const i = pop()[1]; if (done[i]) { n--; continue; } done[i] = 1; if (far(i) < far(best)) best = i; if (i === e) break; const a = i % N, b = (i - a) / N; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v || a + u < 0 || b + v < 0 || a + u >= N || b + v >= N) continue; const j = i + v * N + u, r = is(j); if (done[j] || !r || u && v && (!is(i + u) || !is(i + v * N))) continue; const c = G[i] + Math.hypot(u, v) * S * (r > 1 ? 1 : 4); if (c < G[j]) { G[j] = c; from[j] = i; push(c + far(j), j); } } }
  const L = []; for (let i = best; i >= 0; i = from[i]) L.push(i); L.reverse(); const clear = (i, j) => { const l = Math.hypot(X(i) - X(j), Z(i) - Z(j)), n = Math.ceil(l / .3); for (let k = 1; k < n; k++) if (is(at(X(i) + (X(j) - X(i)) * k / n, Z(i) + (Z(j) - Z(i)) * k / n)) < 2) return false; return true; };
  const W = []; for (let k = 0; k < L.length - 1;) { let j = L.length - 1; while (j > k + 1 && !clear(L[k], L[j])) j--; W.push([X(L[j]), Z(L[j])]); k = j; } if (W.length && best === e) W[W.length - 1] = [x, z]; return W;
}
/** Are you in one, sat down or on your feet? The boat, or null. */
const gardenRowing = () => { const O = typeof _ride !== 'undefined' && (_ride.on || gardenFloorOn()); return O && O.R.rows && !O.leave ? O.R : null; };
const _rowed = new Set(['rowing-boat', 'swan-boat', 'pedalo']), gardenRowed = (k) => _rowed.has(k);
/** The same on land: what you take by its handles and push or pull along, with somebody in it (src/vale3d/56r-ride-9push.js). The boat's rules, but the ground is its water: o.land, o.tail (how far behind its middle whoever pushes walks; before it, a minus), o.go ('Push ', 'Pull '), o.lie(g): [how high, how tilted]. */
const _pushed = new Set(['hand-cart', 'wheelbarrow', 'sack-barrow', 'street-sledge']), gardenPushed = (k) => _pushed.has(k);
/** Said as whole numbers: x and z in fiftieths, the way she points in hundredths of a radian, her pace and turning in fiftieths, the moment in twentieths. */
const _rwN = (v) => { const m = /^([0-9a-z]{1,4})-([0-9a-z]{1,4})-([0-9a-z]{1,2})-([0-9a-z]{1,2})-([0-9a-z]{1,2})-([0-9a-z]{1,9})$/.exec(v || ''); if (!m) return null; const n = m.slice(1).map(q => parseInt(q, 36)); return { x: n[0] / 50, z: n[1] / 50, yaw: Math.min(628, n[2]) / 100, v: Math.max(-4, Math.min(4, n[3] / 50 - 5)), w: Math.max(-2, Math.min(2, n[4] / 50 - 5)), t: n[5] / 20 }; };
coOn('rw', { ok: (k, q) => q.o === 'set' && !!_rwN(q.v) });
function gardenRideRow(o) {
  const H = o.home, key = 'rw.' + o.id, rest = (t) => ({ x: H.x, z: H.z, yaw: H.yaw, v: 0, w: 0, t: t || 0, home: 1 }), turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let g = rest(), to = null;
  const say = () => { const T = gardenRideClock(), y = Math.round((g.yaw % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) * 100); R.raw = [g.x * 50, g.z * 50, y, (g.v + 5) * 50, (g.w + 5) * 50, T * 20].map(n => _ride36(n)).join('-'); g.t = T; g.home = 0; g.sayT = ROWB.say; g.said = Math.abs(g.v) + Math.abs(g.w) < .05 ? 1 : 0; coSet(key, 1, { v: R.raw, ttl: 3600 }); };
  /** Is the water deep and open under her there? How many of her corners it is not. */
  const dry = (x, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), L = o.long, B = o.half; let n = 0; if (o.tail && !o.deep(x - s * o.tail, z - c * o.tail)) n++; for (const [a, b] of [[L, 0], [-L, 0], [L * .55, B], [L * .55, -B], [-L * .6, B], [-L * .6, -B]]) if (!o.deep(x + s * a + c * b, z + c * a - s * b)) n++; for (const Q of _ride.rides.values()) if (Q.rows && Q !== R) { const q = Q.rows(); if (Math.abs(q.x - x) + Math.abs(q.z - z) < 4) n += touch(x, z, yaw, q, Q); } return n; };
  /** How much of her lies in another boat: three rounds along each. */
  const touch = (x, z, yaw, q, Q) => { const s = Math.sin(yaw), c = Math.cos(yaw), u = Math.sin(q.yaw), v = Math.cos(q.yaw), a = o.long - o.half, b = Q.long - Q.half, r = (o.half + Q.half) * .96; let n = 0; for (const i of [-a, 0, a]) for (const j of [-b, 0, b]) n += Math.max(0, r - Math.hypot(x + s * i - q.x - u * j, z + c * i - q.z - v * j)) * 4; return n; };
  /** On land: a step too high for a wheel, or a drop, on the way there. */
  const steep = (q, x, z) => { const a = Math.sign(q.v) * o.long, s = Math.sin(q.yaw) * a, c = Math.cos(q.yaw) * a; return Math.abs(o.level(x + s, z + c) - o.level(q.x + s, q.z + c)) > .17; };
  /** One beat of her: what the strokes do, and what stops her. */
  const row = (q, st, pd, n, h) => {
    const most = o.pace * (n > 1 ? ROWB.both : 1) * (pd < 0 ? ROWB.back : 1); q.v += (pd * most - q.v) * (1 - Math.exp(-h * (o.land ? 5 : pd ? 1.5 : ROWB.idle))); q.w += (st * (o.spin || ROWB.turn) * (.55 + .45 * Math.min(1, Math.abs(q.v))) - q.w) * (1 - Math.exp(-h * 3)); q.hit = 0;
    const was = dry(q.x, q.z, q.yaw), y = turned(q.yaw + q.w * h); if (dry(q.x, q.z, y) <= was) q.yaw = y; else { q.w *= -.2; q.hit = .1; }
    const x = q.x + Math.sin(q.yaw) * q.v * h, z = q.z + Math.cos(q.yaw) * q.v * h; const at = dry(q.x, q.z, q.yaw); if (dry(x, z, q.yaw) <= at && !(o.land && steep(q, x, z))) { q.x = x; q.z = z; } else { /* held up: along what holds her, if there is a way, else she bumps back a little */ const d = Math.sign(q.v) * h * Math.max(.5, Math.abs(q.v) * .6); let ok = 0; if (pd) for (const a of [.6, -.6, 1.2, -1.2, 1.57, -1.57]) { const X = q.x + Math.sin(q.yaw + a) * d, Z = q.z + Math.cos(q.yaw + a) * d; if (dry(X, Z, q.yaw) <= at && !(o.land && steep(q, X, Z))) { q.x = X; q.z = Z; q.v *= 1 - h * 2; ok = 1; break; } } if (!ok) { q.hit = Math.abs(q.v) + .03; q.v *= -.18; } }
  };
  /** The nearest place to step out on to, near enough for a plank: looked for when she has come to lie somewhere else. */
  const bank = () => { const b = R.bk; if (b && Math.hypot(b.gx - g.x, b.gz - g.z) < .05 && Math.abs(turned(b.yaw - g.yaw)) < .03) return b; const p = o.land ? { x: g.x - Math.sin(g.yaw) * o.tail, z: g.z - Math.cos(g.yaw) * o.tail } : o.bank(g.x, g.z, g.yaw), q = R.stops[0]; R.bk = { gx: g.x, gz: g.z, yaw: g.yaw, ok: !!p && Math.hypot(p.x - g.x, p.z - g.z) < 3.8, plank: !!p && !!p.plank }; q.x = p ? p.x : g.x; q.z = p ? p.z : g.z; return R.bk; };
  /** Room for her middle there: 0 none, 1 tight, 2 plenty. */
  const room = (x, z) => { if (!o.deep(x, z)) return 0; let w = 2; for (const Q of _ride.rides.values()) if (Q.rows && Q !== R) { const q = Q.rows(), dx = x - q.x, dz = z - q.z; if (Math.abs(dx) + Math.abs(dz) > 5) continue; const b = Q.long - Q.half, c = Math.max(-b, Math.min(b, dx * Math.sin(q.yaw) + dz * Math.cos(q.yaw))), d = Math.hypot(dx - c * Math.sin(q.yaw), dz - c * Math.cos(q.yaw)) - o.half - Q.half; if (d < 0) return 0; if (d < .5) w = 1; } const r = o.half + .3; for (let i = 0; i < 8 && w > 1; i++) if (!o.deep(x + Math.cos(i * Math.PI / 4) * r, z + Math.sin(i * Math.PI / 4) * r)) w = 1; return w; };
  /** Which way to row now, on the way to the place clicked. Out of the way for long: another way is looked for, and after a few she lets it be. */
  const follow = (O, A, T) => {
    if (!A.way) { A.way = _rwWay(g, room, A.x, A.z); A.k = 0; A.left = 1e9; A.t = T; } let w = A.way[A.k]; while (w && Math.hypot(w[0] - g.x, w[1] - g.z) < (A.k < A.way.length - 1 ? .9 : .7)) w = A.way[++A.k];
    const end = () => { O.aim = null; if (A.then) R.ashore(A.then); return [0, 0]; }; if (!w) { if (A.then && !still()) return [0, 0]; return end(); }
    let l = Math.hypot(w[0] - g.x, w[1] - g.z); const d = [(w[0] - g.x) / l, (w[1] - g.z) / l]; for (let k = A.k + 1; k < A.way.length; k++) l += Math.hypot(A.way[k][0] - A.way[k - 1][0], A.way[k][1] - A.way[k - 1][1]);
    if (l < A.left - .3) { A.left = l; A.t = T; } else if (T - A.t > 4.5) { if (++A.n > 2 || l < o.long + .6) return end(); A.way = null; O.bk = O.rev = O.blk = 0; } return d;
  };
  const still = () => Math.abs(g.v) < .12 && Math.abs(g.w) < .2;
  const R = {
    id: 'rw-' + o.id, kind: o.kind, name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'ship', cars: 1, parts: [{ seats: o.seats, n: o.n, hx: o.half, hz: o.long }], stops: [{ id: 'by', name: 'The bank', x: H.x, z: H.z }], reach: 1.8, wait: 0, step: .5, solid: 1, floor: [o.floor], sit: o.sit || 'Take the oars', long: o.long, half: o.half, pad: {}, bumps: [], pull: 0, turn: 0,
    rows: () => g, room, wheels: !!o.land, say: () => (gardenRideWho(R, 0).has(0) ? 'Get in ' : o.go),
    /** On land: where whoever gets off it stands, by seat. */
    stepOff: o.land ? (O) => { const s = Math.sin(g.yaw), c = Math.cos(g.yaw), L = O.seat ? [[-o.half - .4, 0], [o.half + .4, 0], [0, o.tail > 0 ? o.long + .4 : -o.long - .4]] : [[0, -o.tail], [0, -o.tail * 1.25], [-o.half - .4, 0], [o.half + .4, 0]]; for (const [a, b] of L) { const x = g.x + c * a + s * b, z = g.z - s * a + c * b; if (_gwFree(x, z / RIDE_ZS)) return { x, y: z / RIDE_ZS }; } return _gwNearestFreePt(g.x, g.z / RIDE_ZS, 3); } : null,
    /** On land: take it by the handles, or get in while somebody has them: walk there, and on. */
    /** Beside her, on the bank, the plank or in the water: one hop and you sit in her, plank or no plank. */
    hopIn() {
      if (o.land || _ride.on || gardenFloorOn()) return false; const x = _gw.px, z = _gw.py * RIDE_ZS, s = Math.sin(g.yaw), c = Math.cos(g.yaw), dx = x - g.x, dz = z - g.z, a = Math.max(0, Math.abs(dx * c - dz * s) - o.half), b = Math.max(0, Math.abs(dx * s + dz * c) - o.long); if (Math.hypot(a, b) > ROWB.hop || !_ght.swim && Math.abs(_rideH(x, z) - o.level(g.x, g.z)) > 1.9) return false;
      const W = gardenRideWho(R, 0), k = W.has(0) ? _rideFree(R, 0, 0, x, z) : 0; if (k < 0) return false; if (_ght.swim) gardenHeightOutOfWater(); _gne.go++; return gardenRideOn(R, 0, 0, k);
    },
    board() { const k = gardenRideWho(R, 0).has(0) ? 1 : 0; if (k && gardenRideWho(R, 0).has(1)) return false; const t = R.stepOff({ seat: k }); if (!t) return false; const go = () => { if (!_ride.on && !gardenFloorOn() && Math.hypot(_gw.px - g.x, _gw.py * RIDE_ZS - g.z) < o.long + 1.6) gardenRideOn(R, 0, 0, k && gardenRideWho(R, 0).has(0) ? 1 : k); }; if (Math.hypot(t.x - _gw.px, (t.y - _gw.py) * RIDE_ZS) < .5 || k && Math.hypot(g.x - _gw.px, g.z - _gw.py * RIDE_ZS) < o.long + .8) { go(); return true; } return gardenWalkToPoint(t, go, { radius: 1.5 }) !== false; },
    /** ... as rows: by the handles, and into it. */
    offers() { const d = Math.hypot(g.x - _gw.px, g.z - _gw.py * RIDE_ZS); if (!o.land || d > o.long + 1.1) return []; const W = gardenRideWho(R, 0), L = [], put = (k, words) => L.push({ key: 'rdp' + k + ':' + R.id, src: 'rdw:' + R.id, act: 'way', kind: R.kind, name: '', x: g.x, y: g.z / RIDE_ZS, ride: 1, first: 1, gd: d, words, run: () => (k ? gardenRideOn(R, 0, 0, 1) : R.board()) }); const a = W.has(0) ? null : () => put(0, o.go + o.name), b = W.has(1) ? null : () => put(1, o.sit); for (const f of [a, b]) if (f) f(); return L; },
    /** A place on the water clicked, or one ashore (then: what you do once you are out): there she goes. */
    aim(x, z, then) { const O = _ride.on; if (!O || O.R !== R) return false; if (then && still() && bank().ok && Math.hypot(R.stops[0].x - x, R.stops[0].z - z) < 6 && R.ashore(then)) return true; O.aim = { x, z, then: then || null, t: gardenRideClock(), way: null, k: 0, n: 0, left: 1e9 }; O.bk = O.rev = O.blk = 0; return true; },
    /** Out on to the bank she lies by, and on from there. False when there is none near. */
    ashore(then) { const q = R.stops[0]; if (Math.abs(g.v) > .6 || !bank().ok || !_gwFree(q.x, q.z / RIDE_ZS)) return false; gardenRideOff({ to: { x: q.x, y: q.z / RIDE_ZS } }); if (then) setTimeout(then, 700); return true; },
    place(c, p, T, q) { q = q || {}; const k = typeof gardenMotionOn === 'function' && !gardenMotionOn() ? 0 : 1; q.x = g.x; q.z = g.z; q.yaw = g.yaw; if (o.land) { const l = o.lie(g); q.y = l[0]; q.pitch = l[1]; q.roll = 0; return q; } q.y = o.level(g.x, g.z) + Math.sin(T * 1.1 + H.x) * .014 * k; q.pitch = (Math.sin(T * .9 + H.z) * .012 + g.v * .012) * k; q.roll = (Math.sin(T * 1.3 + H.x) * .018 - g.w * .03) * k; return q; },
    state(c, T, q) { const m = still() && (o.land || bank().plank); q.dir = 1; q.next = 0; q.v = g.v; q.s = 0; q.togo = 0; q.stop = m ? 0 : -1; q.left = m ? 1e6 : 0; q.stood = m ? Math.max(0, T - (R.since || 0)) : 0; return q; },
    due: () => (still() ? 0 : 60),
    own: {
      /** The keys you walk with are the oars'. */
      steers: () => true,
      on(O) { O.st = O.pd = 0; if (o.land) O.paid = 1; }, off() { },
      frame(O, dt) {
        const fish = typeof _gwFishBusy === 'function' && _gwFishBusy() /* (with a line out the keys are the rod's; the other one may row) */, T = gardenRideClock(), kv = fish ? null : gardenKeyVec(), q = R.stops[0]; let st = 0, pd = 0, dx = 0, dz = 0; if (o.land && O.seat) { /* (you only sit in it: a step of your own, and you are out) */ O.ash = kv ? (O.ash || 0) + dt : 0; if (O.ash > ROWB.out) { O.ash = 0; gardenRideOff(); } return; } if (kv || fish || _ride.keys.size) O.aim = null; const A = O.aim;
        if (kv) { dx = kv[0]; dz = kv[1]; } else if (A) { [dx, dz] = follow(O, A, T); }
        const bx = q.x - g.x, bz = q.z - g.z, bl = Math.hypot(bx, bz) || 1, out = !o.land && kv && Math.abs(g.v) < .5 && bank().ok && (bx * dx + bz * dz) / bl > .72;
        if (out) O.bk = O.rev = O.blk = 0; else if (dx || dz) { [st, pd] = _rwSteer(O, g, dx, dz, dt, T, o.land); } else if (!fish) { st = _rideKey('left') - _rideKey('right'); pd = _rideKey('up') - _rideKey('down'); O.bk = O.rev = O.blk = 0; }
        if ((st !== O.st || pd !== O.pd) && (!st && !pd || !(T - O.beatT < ROWB.beat))) { O.st = st; O.pd = pd; O.beatT = T; _rideSay(); }
        // (you press towards the bank she lies by: out you step)
        O.ash = out ? (O.ash || 0) + dt : 0; if (O.ash > ROWB.out) { O.ash = 0; R.ashore(); }
      },
      wire: (O) => `${(O.st || 0) + 1}${(O.pd || 0) + 1}`,
      hear(d) { R.pad[d.seat] = [Math.max(-1, Math.min(1, (+d.more[0] || 0) - 1)), Math.max(-1, Math.min(1, (+d.more[1] || 0) - 1))]; },
      tick(dt) {
        const T = gardenRideClock(), all = _rideAboard(R), boss = _rideBoss(all), r = coGet(key);
        if (r && r.v !== R.raw) { const q = _rwN(r.v), old = q ? T - q.t : 0; R.raw = r.v; if (q && old > -5 && old < 3600 && !(boss && R.mine)) { const a = Math.max(0, Math.min(1.5, old)); q.x += Math.sin(q.yaw) * q.v * a; q.z += Math.cos(q.yaw) * q.v * a; if (!(old > ROWB.home && !all.length)) { to = q; g.home = 0; g.t = q.t; if (Math.hypot(q.x - g.x, q.z - g.z) > 4 || !R.seen) { Object.assign(g, q); to = null; } } } } R.seen = 1;
        // you have stepped in: you sit down to the oars. (Got up again by yourself, you stand in her as long as you like.)
        const O = _ride.on && _ride.on.R === R ? _ride.on : null, F = gardenFloorOn() && gardenFloorOn().R === R ? gardenFloorOn() : null; if (O) R.sat = 1; else if (!F) { R.sat = 0; R.stand = 0; } else if (!R.sat) { R.stand = _gw.keys.size || _gw.path.length || F.over || _lp.r ? 0 : (R.stand || 0) + dt; if (R.stand > ROWB.sit) { const q = gardenFloorSeat(), k = o.land ? (gardenRideWho(R, 0).has(1) ? -1 : 1) : !gardenRideWho(R, 0).has(0) ? 0 : q ? q.seat : _rideFree(R, 0, 0, _gw.px, _gw.py * RIDE_ZS); R.sat = 1; if (k >= 0) gardenRideOn(R, 0, 0, k); } }
        if (R.mine && !boss && all.length) R.mine = 0; if (boss) { if (!R.mine) { R.mine = 1; to = null; } } else if (!all.length && !R.mine && !to && still()) { /* nobody: after some minutes, with nobody near, at her post again */ if (!g.home && T - g.t > ROWB.home && !(R.lookT > T)) { R.lookT = T + 2; let near = Math.hypot(_gw.px - g.x, _gw.py * RIDE_ZS - g.z) < ROWB.away; if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && Math.hypot(A.x - g.x, A.y * RIDE_ZS - g.z) < ROWB.away) near = true; if (!near) { g = rest(g.t); R.bk = null; } } return; }
        let st = 0, pd = 0, n = 0; for (const q of all) { if (q.seat >= 99) continue; const b = q.me ? [_ride.on.st || 0, _ride.on.pd || 0] : R.pad[q.seat] || [0, 0]; if (b[1]) n++; st += b[0]; pd += b[1]; } st = Math.max(-1, Math.min(1, st)); pd = Math.max(-1, Math.min(1, pd)); R.pull = pd; R.turn = st; const was = still();
        for (let left = Math.min(dt, .2); left > 0; left -= .034) { const h = Math.min(.034, left); row(g, st, pd, n, h); if (g.hit > .02) g.hitT = T; if (g.hit > .5 && T - (R.hitAt || 0) > .6) { R.hitAt = T; R.bumps.push(Math.min(1, g.hit / 2)); } if (to) row(to, st, pd, n, h); }
        if (to) { const k = 1 - Math.exp(-dt * 5); g.x += (to.x - g.x) * k; g.z += (to.z - g.z) * k; g.yaw = turned(g.yaw + turned(to.yaw - g.yaw) * k); g.v += (to.v - g.v) * k; g.w += (to.w - g.w) * k; if (!all.length && still() && Math.hypot(to.x - g.x, to.z - g.z) < .01) to = null; }
        if (!st && !pd && still()) { g.v *= Math.exp(-dt * 4); g.w *= Math.exp(-dt * 4); } if (still() && !was) R.since = T;
        if (R.mine) { const moves = !still() || st || pd; if (moves && (g.sayT = (g.sayT || 0) - dt) <= 0 || !moves && !g.said && !g.home) say(); if (!all.length && still() && g.said) R.mine = 0; }   // (whoever spoke for her last says where she comes to rest)
      },
      hud(O) { const sat = _ride.on === O; if (o.land) return { a: R.Name, b: !sat ? 'Sit down in it' : O.seat ? (gardenRideWho(R, 0).has(0) ? 'You are being taken for a ride' : 'Somebody has to '+(o.go||'Push ').trim().toLowerCase()+' it') : 'It goes where you walk, or click where to', off: sat ? (O.seat ? 'Get out' : 'Let go') : '', keys: null }; return { a: R.Name, b: sat ? (R.stops[0] && still() && bank().ok ? 'Row, or step ashore' : 'Row with the keys you walk with, or click where to') : 'Sit down to the oars', off: sat ? 'Get up' : '', keys: sat ? [['left', 'Left', 'Turn left'], ['up', 'Row', 'Row forward'], ['down', 'Back', 'Row back'], ['right', 'Right', 'Turn right']] : null }; },
    },
  }; return gardenRideAdd(R);
}
