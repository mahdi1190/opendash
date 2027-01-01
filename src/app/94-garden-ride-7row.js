/* ============================================================
   BOATS YOU ROW: a tied-up rowing boat, a swan, a pedalo. A floor that lies on the water (94-garden-ride-4floor.js): step or jump in, you sit down to the
   oars, and the keys you walk with row her, wherever the water is deep enough. Two of you always: both pull, and she goes faster for it. You are asked nothing
   and held by nothing: a jump, a click on the bank or the button and you are out. Where she comes to lie by a bank a plank is laid; she stays where she was left,
   and is back at her post when nobody has wanted her for some minutes.
   One page says where she is (whoever has the lowest seat, _rideBoss), a few times a second while she goes: 'rw.<id>', v: where, which way, how fast and when.
   Every other page rows her on by the same rules from there, with everybody's strokes, and softly into the place said.
     gardenRideRow({ id, kind, name, home: { x, z, yaw }, seats, n, floor, deep(x, z), low, half, long, pace })   -> the ride
     gardenRowed(kind)     a kind of the map's things that is such a boat (it is not "used" any more: you get in)
   ============================================================ */
const ROWB = Object.freeze({ turn: 1.25, back: .45, both: 1.35, idle: 1.1, home: 200, away: 24, say: .3, sit: .35, out: .75 });
/** Are you in one, sat down or on your feet? The boat, or null. */
const gardenRowing = () => { const O = typeof _ride !== 'undefined' && (_ride.on || gardenFloorOn()); return O && O.R.rows && !O.leave ? O.R : null; };
const _rowed = new Set(['rowing-boat', 'swan-boat', 'pedalo']), gardenRowed = (k) => _rowed.has(k);
/** Said as whole numbers: x and z in fiftieths, the way she points in hundredths of a radian, her pace and turning in fiftieths, the moment in twentieths. */
const _rwN = (v) => { const m = /^([0-9a-z]{1,4})-([0-9a-z]{1,4})-([0-9a-z]{1,2})-([0-9a-z]{1,2})-([0-9a-z]{1,2})-([0-9a-z]{1,9})$/.exec(v || ''); if (!m) return null; const n = m.slice(1).map(q => parseInt(q, 36)); return { x: n[0] / 50, z: n[1] / 50, yaw: Math.min(628, n[2]) / 100, v: Math.max(-4, Math.min(4, n[3] / 50 - 5)), w: Math.max(-2, Math.min(2, n[4] / 50 - 5)), t: n[5] / 20 }; };
coOn('rw', { ok: (k, q) => q.o === 'set' && !!_rwN(q.v) });
function gardenRideRow(o) {
  const H = o.home, key = 'rw.' + o.id, rest = (t) => ({ x: H.x, z: H.z, yaw: H.yaw, v: 0, w: 0, t: t || 0, home: 1 }), turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let g = rest(), to = null;
  const say = () => { const T = gardenRideClock(), y = Math.round((g.yaw % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) * 100); R.raw = [g.x * 50, g.z * 50, y, (g.v + 5) * 50, (g.w + 5) * 50, T * 20].map(n => _ride36(n)).join('-'); g.t = T; g.home = 0; g.sayT = ROWB.say; g.said = Math.abs(g.v) + Math.abs(g.w) < .05 ? 1 : 0; coSet(key, 1, { v: R.raw, ttl: 3600 }); };
  /** Is the water deep and open under her there? How many of her corners it is not. */
  const dry = (x, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), L = o.long, B = o.half; let n = 0; for (const [a, b] of [[L, 0], [-L, 0], [L * .55, B], [L * .55, -B], [-L * .6, B], [-L * .6, -B]]) if (!o.deep(x + s * a + c * b, z + c * a - s * b)) n++; for (const Q of _ride.rides.values()) if (Q.rows && Q !== R) { const q = Q.rows(), d = Math.hypot(q.x - x, q.z - z); if (d < L + Q.long * .6 && d < Math.hypot(q.x - g.x, q.z - g.z)) n += 2; } return n; };
  /** One beat of her: what the strokes do, and what stops her. */
  const row = (q, st, pd, n, h) => {
    const most = o.pace * (n > 1 ? ROWB.both : 1) * (pd < 0 ? ROWB.back : 1); q.v += (pd * most - q.v) * (1 - Math.exp(-h * (pd ? 1.5 : ROWB.idle))); q.w += (st * ROWB.turn * (.55 + .45 * Math.min(1, Math.abs(q.v))) - q.w) * (1 - Math.exp(-h * 3)); q.hit = 0;
    const was = dry(q.x, q.z, q.yaw), y = turned(q.yaw + q.w * h); if (dry(q.x, q.z, y) <= was) q.yaw = y; else { q.w *= -.2; q.hit = .1; }
    const x = q.x + Math.sin(q.yaw) * q.v * h, z = q.z + Math.cos(q.yaw) * q.v * h; if (dry(x, z, q.yaw) <= dry(q.x, q.z, q.yaw)) { q.x = x; q.z = z; } else { q.hit = Math.abs(q.v); q.v *= -.18; }
  };
  /** The nearest place to step out on to, near enough for a plank: looked for when she has come to lie somewhere else. */
  const bank = () => { const b = R.bk; if (b && Math.hypot(b.gx - g.x, b.gz - g.z) < .25) return b; const p = o.bank(g.x, g.z), q = R.stops[0]; R.bk = { gx: g.x, gz: g.z, ok: !!p && Math.hypot(p.x - g.x, p.z - g.z) < 2.9 }; q.x = p ? p.x : g.x; q.z = p ? p.z : g.z; return R.bk; };
  const still = () => Math.abs(g.v) < .12 && Math.abs(g.w) < .2;
  const R = {
    id: 'rw-' + o.id, kind: o.kind, name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'ship', cars: 1, parts: [{ seats: o.seats, n: o.n, hx: o.half, hz: o.long }], stops: [{ id: 'by', name: 'The bank', x: H.x, z: H.z }], reach: 1.8, wait: 0, step: .5, solid: 1, floor: [o.floor], sit: o.sit || 'Take the oars', long: o.long, pad: {}, bumps: [], pull: 0, turn: 0,
    rows: () => g,
    /** Out on to the bank she lies by, and on from there. False when there is none near. */
    ashore(then) { const q = R.stops[0]; if (!still() || !bank().ok || !_gwFree(q.x, q.z / RIDE_ZS)) return false; gardenRideOff({ to: { x: q.x, y: q.z / RIDE_ZS } }); if (then) setTimeout(then, 700); return true; },
    place(c, p, T, q) { q = q || {}; const k = typeof gardenMotionOn === 'function' && !gardenMotionOn() ? 0 : 1; q.x = g.x; q.z = g.z; q.yaw = g.yaw; q.y = o.level(g.x, g.z) + Math.sin(T * 1.1 + H.x) * .014 * k; q.pitch = (Math.sin(T * .9 + H.z) * .012 + g.v * .012) * k; q.roll = (Math.sin(T * 1.3 + H.x) * .018 - g.w * .03) * k; return q; },
    state(c, T, q) { const m = still() && bank().ok; q.dir = 1; q.next = 0; q.v = g.v; q.s = 0; q.togo = 0; q.stop = m ? 0 : -1; q.left = m ? 1e6 : 0; q.stood = m ? Math.max(0, T - (R.since || 0)) : 0; return q; },
    due: () => (still() ? 0 : 60),
    own: {
      /** The keys you walk with are the oars'. */
      steers: () => true,
      on(O) { O.st = O.pd = 0; }, off() { },
      frame(O, dt) { const fish = typeof _gwFishBusy === 'function' && _gwFishBusy() /* (with a line out the keys are the rod's; the other one may row) */, st = fish ? 0 : _rideKey('left') - _rideKey('right'), pd = fish ? 0 : _rideKey('up') - _rideKey('down'); if (st !== O.st || pd !== O.pd) { O.st = st; O.pd = pd; _rideSay(); } /* (rowed up against a bank and still pulling: out you step) */ O.ash = pd && Math.abs(g.v) < .5 && g.hitT > gardenRideClock() - .5 && bank().ok ? (O.ash || 0) + dt : 0; if (O.ash > ROWB.out) { O.ash = 0; const q = R.stops[0]; if (Math.hypot(q.x - g.x, q.z - g.z) < o.long + 1.3 && _gwFree(q.x, q.z / RIDE_ZS)) gardenRideOff({ to: { x: q.x, y: q.z / RIDE_ZS } }); } },
      wire: (O) => `${(O.st || 0) + 1}${(O.pd || 0) + 1}`,
      hear(d) { R.pad[d.seat] = [Math.max(-1, Math.min(1, (+d.more[0] || 0) - 1)), Math.max(-1, Math.min(1, (+d.more[1] || 0) - 1))]; },
      tick(dt) {
        const T = gardenRideClock(), all = _rideAboard(R), boss = _rideBoss(all), r = coGet(key);
        if (r && r.v !== R.raw) { const q = _rwN(r.v), old = q ? T - q.t : 0; R.raw = r.v; if (q && old > -5 && old < 3600 && !(boss && R.mine)) { const a = Math.max(0, Math.min(1.5, old)); q.x += Math.sin(q.yaw) * q.v * a; q.z += Math.cos(q.yaw) * q.v * a; if (!(old > ROWB.home && !all.length)) { to = q; g.home = 0; g.t = q.t; if (Math.hypot(q.x - g.x, q.z - g.z) > 4 || !R.seen) { Object.assign(g, q); to = null; } } } } R.seen = 1;
        // you have stepped in: you sit down to the oars. (Got up again by yourself, you stand in her as long as you like.)
        const O = _ride.on && _ride.on.R === R ? _ride.on : null, F = gardenFloorOn() && gardenFloorOn().R === R ? gardenFloorOn() : null; if (O) R.sat = 1; else if (!F) { R.sat = 0; R.stand = 0; } else if (!R.sat) { R.stand = _gw.keys.size || _gw.path.length || F.over || _lp.r ? 0 : (R.stand || 0) + dt; if (R.stand > ROWB.sit) { const q = gardenFloorSeat(), k = q ? q.seat : _rideFree(R, 0, 0, _gw.px, _gw.py * RIDE_ZS); R.sat = 1; if (k >= 0) gardenRideOn(R, 0, 0, k); } }
        if (R.mine && !boss && all.length) R.mine = 0; if (boss) { if (!R.mine) { R.mine = 1; to = null; } } else if (!all.length && !R.mine && !to && still()) { /* nobody: after some minutes, with nobody near, at her post again */ if (!g.home && T - g.t > ROWB.home && !(R.lookT > T)) { R.lookT = T + 2; let near = Math.hypot(_gw.px - g.x, _gw.py * RIDE_ZS - g.z) < ROWB.away; if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && Math.hypot(A.x - g.x, A.y * RIDE_ZS - g.z) < ROWB.away) near = true; if (!near) { g = rest(g.t); R.bk = null; } } return; }
        let st = 0, pd = 0, n = 0; for (const q of all) { if (q.seat >= 99) continue; const b = q.me ? [_ride.on.st || 0, _ride.on.pd || 0] : R.pad[q.seat] || [0, 0]; if (b[1]) n++; st += b[0]; pd += b[1]; } st = Math.max(-1, Math.min(1, st)); pd = Math.max(-1, Math.min(1, pd)); R.pull = pd; R.turn = st; const was = still();
        for (let left = Math.min(dt, .2); left > 0; left -= .034) { const h = Math.min(.034, left); row(g, st, pd, n, h); if (g.hit > .02) g.hitT = T; if (g.hit > .5 && T - (R.hitAt || 0) > .6) { R.hitAt = T; R.bumps.push(Math.min(1, g.hit / 2)); } if (to) row(to, st, pd, n, h); }
        if (to) { const k = 1 - Math.exp(-dt * 5); g.x += (to.x - g.x) * k; g.z += (to.z - g.z) * k; g.yaw = turned(g.yaw + turned(to.yaw - g.yaw) * k); g.v += (to.v - g.v) * k; g.w += (to.w - g.w) * k; if (!all.length && still() && Math.hypot(to.x - g.x, to.z - g.z) < .01) to = null; }
        if (!st && !pd && still()) { g.v *= Math.exp(-dt * 4); g.w *= Math.exp(-dt * 4); } if (still() && !was) R.since = T;
        if (R.mine) { const moves = !still() || st || pd; if (moves && (g.sayT = (g.sayT || 0) - dt) <= 0 || !moves && !g.said && !g.home) say(); if (!all.length && still() && g.said) R.mine = 0; }   // (whoever spoke for her last says where she comes to rest)
      },
      hud(O) { const sat = _ride.on === O; return { a: R.Name, b: sat ? (R.stops[0] && still() && bank().ok ? 'Row, or step ashore' : 'Row with the keys you walk with') : 'Sit down to the oars', off: sat ? 'Get up' : '', keys: sat ? [['left', 'Left', 'Turn left'], ['up', 'Row', 'Row forward'], ['down', 'Back', 'Row back'], ['right', 'Right', 'Turn right']] : null }; },
    },
  }; return gardenRideAdd(R);
}
