/* ============================================================
   TO AND FRO: the chain ferries and the carrier's cart. Floors that move (94-garden-ride-4floor.js): step on to one, or jump, and it sets off with you;
   nobody is asked anything and nothing holds you. Two of them serve each way and lie one at each end, so one is always there; they pass each other in the
   middle. A very short crossing has a single raft, which comes over when somebody stands at the empty landing.
   Whoever steps on says when it sets off ('fy.<id>', v: how many trips there have been and the moment this one begins), and every page works out the rest from
   that, so both of you stand on the same boards in the same place. With a friend on their way to it, it waits a little. Who stays aboard is taken back again.
   A cart does not stop on its way: it sets off when no tram and no train will be at any crossing it comes to (94-garden-ride-9cart.js knows where those are).
     gardenRideShuttle({ id, name, kind, way: [[x, y]...], ends: [[x, y], [x, y]], ground(x, y), y(x, z), floor, parts, turn, fore, apart, half })
     gardenShuttle(id)      the ride of a row of the map (gardenRides()), or null
   ============================================================ */
const SHUT = Object.freeze({ step: 1.5, friend: 7, near: 8, back: 14, call: 2.7, short: 14, look: 40, turn: 2.6 });
const _shutN = (v) => { const m = /^([0-9a-z]{1,6})-([0-9a-z]{1,9})$/.exec(v || ''); return m ? { n: parseInt(m[1], 36), t0: parseInt(m[2], 36) / 20 } : null; };
coOn('fy', { ok: (k, q) => { const a = q.o === 'set' && _shutN(q.v), r = a && coGet('fy.' + k), b = r && _shutN(r.v); return !!a && (!b || a.n > b.n); } });   // (two step on in the same moment: the first word counts)
const gardenShuttle = (id) => _ride.rides.get('fy-' + id) || null;
function gardenRideShuttle(o) {
  const ferry = /^ferry/.test(o.kind), K = gardenRideTrack(o.way, { ground: o.ground, open: 1, soft: ferry ? 5 : 3, level: 3 }), L = K.len, one = L < SHUT.short, V = ferry ? 5.5 : 8.5, A = ferry ? 2.4 : 3.2;
  /* setting off and pulling up evenly: how far it is t seconds after it began, and when it is at s */
  const top = Math.min(V, Math.sqrt(L * A)), ta = top / A, da = top * ta / 2, dur = 2 * ta + (L - 2 * da) / top, far = (t) => t <= 0 ? 0 : t >= dur ? L : t < ta ? A * t * t / 2 : t > dur - ta ? L - A * (dur - t) ** 2 / 2 : da + (t - ta) * top, when = (s) => s <= 0 ? 0 : s >= L ? dur : s < da ? Math.sqrt(2 * s / A) : s > L - da ? dur - Math.sqrt(2 * (L - s) / A) : ta + (s - da) / top, pace = (t) => t <= 0 || t >= dur ? 0 : Math.min(top, A * t, A * (dur - t));
  /* where they pass each other: near the middle, where there is most room on both sides */
  let mid = L / 2; if (!one && o.room) { let b = -1e9; for (let s = L * .38; s <= L * .62; s += .5) { let r = 1e9; for (let u = -3; u <= 3; u += 1) { const p = K.at(s + u, {}); for (const d of [o.apart + o.half, -o.apart - o.half]) r = Math.min(r, o.room(p.x + Math.cos(p.yaw) * d, (p.z - Math.sin(p.yaw) * d) / RIDE_ZS)); } r = Math.min(r, 1) - Math.abs(s - L / 2) / L; if (r > b) { b = r; mid = s; } } }
  const wait = [Math.max(0, when(L - mid) - when(mid)), Math.max(0, when(mid) - when(L - mid))];   // (who has the shorter way to there sets off a little later)
  const aside = (s) => { if (one) return 0; const d = Math.abs(s - mid), u = Math.max(0, Math.min(1, (8 - d) / 5)), e = Math.max(0, Math.min(1, Math.min(s, L - s) / 4)); return o.apart * u * u * (3 - 2 * u) * e; };
  const key = 'fy.' + o.id, rails = ferry ? null : (() => { const m = _m6RideMid(o.row, false).mid, n = m.length - 1, f = (q, k) => ({ P: q.P, a: q[0] / n * L - (k ? CART.back : CART.fore), b: q[1] / n * L + CART.back }); return [_crtShared(m).map(q => f(q, 0)), _crtShared(m.slice().reverse()).map(q => f(q, 1))]; })();
  const end0 = (c, g) => (c + g.n) & 1, rest = { n: 0, t0: -1e9 }, go = () => R.go || rest;
  /** What car c does at T: { stop, left, stood, dir, s, v, next, togo } */
  const state = (c, T, q) => {
    q = q || {}; const g = go(), e = end0(c, g), dir = e ? -1 : 1, t = T - g.t0 - wait[e]; q.leg = -1; q.a = 0;
    if (t < 0) { q.stop = e; q.left = -t; q.stood = 99; q.dir = dir; q.s = e ? L : 0; q.v = 0; q.next = 1 - e; q.togo = dur - t; return q; }
    if (t < dur) { const d = far(t); q.stop = -1; q.left = 0; q.stood = 0; q.dir = dir; q.s = e ? L - d : d; q.v = pace(t); q.next = 1 - e; q.togo = dur - t; return q; }
    q.stop = 1 - e; q.left = R.off9 > T ? R.off9 - T : 1e6; q.stood = t - dur; q.dir = -dir; q.s = e ? 0 : L; q.v = 0; q.next = e; q.togo = 1e6; return q;
  };
  const idle = (T) => T > go().t0 + Math.max(wait[0], wait[1]) + dur + .2, _s = {}, _p = {};
  const R = {
    id: 'fy-' + o.id, kind: ferry ? 'ferry' : 'cart', look: o.kind, name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: ferry ? 'ship' : 'truck', cars: one ? 1 : 2, parts: o.parts, stops: [0, 1].map(e => ({ id: 'ab'[e], name: o.names[e], x: o.ends[e][0], z: o.ends[e][1] * RIDE_ZS })), reach: 1.6, wait: 0, step: .5, solid: 1, track: K, go: null, dur, floor: o.floor, row: o.row, sit: 'Sit down',
    state, due: (i, T) => { for (let c = 0; c < R.cars; c++) { const q = state(c, T, _s); if (q.stop === i) return 0; } return one && idle(T) ? dur + 2 : state(0, T, _s).togo || dur; },
    place(c, p, T, q) {
      q = q || {}; const S = state(c, T, _p); K.at(S.s, q); const w = S.dir * aside(S.s), r = (aside(S.s + .5) - aside(S.s - .5)); q.x += Math.cos(q.yaw) * w; q.z -= Math.sin(q.yaw) * w; q.v9 = S.v; let yaw = q.yaw + Math.atan(r * S.dir);
      if (ferry) { const e = Math.max(0, 1 - Math.min(S.s, L - S.s) / 6), k = S.s < L / 2 ? 0 : 1, d = Math.atan2(Math.sin(o.lie[k] - yaw), Math.cos(o.lie[k] - yaw)); yaw += d * e * e * (3 - 2 * e); q.y = o.y(q.x, q.z); q.pitch = Math.sin(T * 1.3 + c) * .012; q.roll = Math.sin(T * 1.1 + 1 + c) * .016; q.yaw = yaw; q.man = S.dir; return q; }
      const u = S.stop < 0 ? 1 : Math.max(0, Math.min(1, (S.stood - 1.2) / SHUT.turn)), e = u * u * (3 - 2 * u), on = S.stop < 0 || S.stood > 90 ? 0 : 1 - e, y0 = yaw; yaw += (S.dir < 0 ? Math.PI : 0) + on * Math.PI;   /* (it comes about for the way back) */
      q.y = q.h + Math.sin(T * 9) * .006 * Math.min(1, S.v / 4); q.pitch = (q.pitch || 0) * Math.cos(yaw - y0); q.roll = Math.sin(T * 7.3) * .007 * Math.min(1, S.v / 4); q.x += Math.sin(yaw) * o.fore; q.z += Math.cos(yaw) * o.fore; q.y += Math.tan(q.pitch) * o.fore; q.yaw = yaw; q.turning = on > 0 && on < 1 ? 1 : 0; return q;
    },
    /** No tram and no train at any crossing while either of them goes over it, if they set off at t0? */
    clear(t0, T) { if (!rails) return true; for (let e = 0; e < 2; e++) for (const z of rails[e]) if (_crtComes(z, t0 + wait[e] + when(z.b) + .6 - T, Math.max(0, t0 + wait[e] + when(z.a) - .8 - T))) return false; return true; },
    own: {
      hear(T) { void T; const r = coGet(key); if (!r || r.v === R.raw) return; const g = _shutN(r.v); R.raw = r.v; if (g && g.t0 < T + 90 && (!R.go || g.n !== R.go.n || Math.abs(g.t0 - R.go.t0) > .02)) { R.go = g; R.off9 = 0; } },
      say(t0) { const n = go().n + (R.go ? 1 : 0), g = { n, t0: Math.round(t0 * 20) / 20 }; R.go = g; R.raw = n.toString(36) + '-' + Math.round(t0 * 20).toString(36); R.off9 = 0; R.ask = null; coSet(key, 1, { v: R.raw, ttl: 86400 }); },
      tick(dt) {
        const T = gardenRideClock(); R.own.hear(T); const O = _ride.on && _ride.on.R === R && !_ride.on.leave ? _ride.on : gardenFloorOn() && gardenFloorOn().R === R ? gardenFloorOn() : null;
        if (!O) { R.mine = 0; R.ask = null; R.off9 = 0; if (one && idle(T)) { const S = state(0, T, _s), q = R.stops[1 - S.stop], here = !_gw.moving || !_gw.keys.size; R.call = here && !_ride.on && !gardenFloorOn() && !_rideLayer() && Math.hypot(q.x - _gw.px, q.z - _gw.py * RIDE_ZS) < SHUT.call && !_rideAboard(R).length ? (R.call || 0) + dt : 0; if (R.call > .8) { R.call = 0; R.own.say(T + .3); } } return; }
        if (!idle(T)) { R.mine = 0; R.been = go().n; return; } R.mine = (R.mine || 0) + dt; const S = state(O.car, T, _s); let t0 = null;
        if (R.been === go().n && R.go) { if (!R.off9) R.off9 = T + SHUT.back; if (T > R.off9 - .6) t0 = T + .6; }   /* (you came with it and stayed: it goes back in a while) */
        else if (R.mine > SHUT.step) { const g = R.place(O.car, 0, T, {}); let come = false; if (R.mine < SHUT.friend && typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && !A.rm && !(A.flo && A.flo.R === R) && !(A.rd && A.rd.id === R.id) && Math.hypot(A.x - g.x, A.y * RIDE_ZS - g.z) < SHUT.near) come = true; R.waits = come; if (!come) t0 = T + .5; }
        if (t0 == null) return; void S; const K0 = R.ask || (R.ask = { t: 0, said: 0 }); if (K0.t > SHUT.look || R.clear(t0 + K0.t, T)) { R.own.say(t0 + K0.t); return; } K0.t += 1; if (K0.t > 40) K0.t = 99; if (!K0.said) { K0.said = 1; gardenToast('The tram goes first.'); }
      },
      hud(O) { const T = gardenRideClock(), S = state(O.car, T, {}), to = o.names[S.next], sat = _ride.on === O; return { a: R.Name, b: S.stop < 0 ? `${to} in ${_rideClock(S.togo)}` : R.waits && !R.off9 && S.left > 1e5 ? 'Waiting for your friend' : S.left < 1e5 ? `Off in ${_rideClock(S.left)}` : 'Off in a moment', off: sat ? 'Get up' : '', keys: null }; },
    },
  }; return gardenRideAdd(R);
}
