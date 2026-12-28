/* ============================================================
   WHO RIDES. The town's own passengers of anything with stops and a floor (94-garden-ride-4floor.js): they wait at the kerb clear of the doors, let the others
   off, get on, sit, get off some stops later and walk away. All of it follows from the timetable and a hash, so both players see the same people do the same.

     R.folk = { calls: [{ t0, t1, stop, end }] rising within one round, period, off(car), full (how many seats are taken), most (how many change at a call) }
     gardenRideFolk(R, car, T)     { n, call, seats: [person or null], off: [person], on: [person], next: [person] }
                                   n: the call it is at or was at last;  off, on: who changes at that call;  next: who waits for the one after
     a person                      { id, k (seat), look (0..1), size, n (where they got on), i (their turn) }
     gardenRideFolkTimes(F, q)     when, in seconds after it has stopped: { off(i), on(i) }
     gardenRideFolkWay(R, car, q, on)   their way: [{ x, z, y, f: 1 on board | 0 on the ground }], from the kerb to the seat
   ============================================================ */
const FOLK = Object.freeze({ back: 40, gap: .42, lead: .3, let: .85, speed: 2.35, walk: 1.5, kerb: 1.35, far: 7, early: [7, 19] });
const _rfH = (a, b, c) => { let h = Math.imul(a + 17, 374761393) + Math.imul(b + 5, 668265263) + Math.imul(c + 3, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** The n-th call since the clock began, for one car: { t0, t1, stop } in the car's own time. */
function gardenRideCall(R, car, n) { const F = R.folk, m = F.calls.length, j = ((n % m) + m) % m, c = F.calls[j], b = Math.floor(n / m) * F.period - F.off(car); return { n, t0: c.t0 + b, t1: c.t1 + b, stop: c.stop, end: c.end }; }
function _rfLast(R, car, T) { const F = R.folk, t = T + F.off(car), c = Math.floor(t / F.period), u = t - c * F.period; let j = F.calls.length - 1; while (j >= 0 && F.calls[j].t0 > u) j--; return c * F.calls.length + j; }
/** The seats of the public: a bench or a chair, not the driver's place. */
function _rfSeats(R) { if (R.folkSeats) return R.folkSeats; const L = [], S = {}; for (let p = 0; p < R.parts.length; p++) { const P = R.parts[p], K = _rideSeats(P.seats); if (!K) return []; if (P.crew || !R.floor[p]) continue; for (let k = 0; k < P.n; k++) { const s = K.at(k, 0, S); if (s && s.pose === 'sit' && !s.crew) L.push({ k: P.from + k, p, x: s.x, z: s.z, y: s.y }); } } return (R.folkSeats = L); }
function _rfStep(R, car, n, seats) {   // one call: who gets off, who gets on
  const F = R.folk, L = _rfSeats(R), c = gardenRideCall(R, car, n), pick = L.map((s, i) => [_rfH(s.k, n, car), i]).sort((a, b) => a[0] - b[0]).slice(0, Math.round((c.end ? 1 : .35 + .65 * _rfH(n, car, 91)) * F.most)), off = [], on = [];
  for (const [, i] of pick) { const was = seats[i], s = L[i]; if (was) off.push(Object.assign({}, was, { i: off.length })); const come = _rfH(s.k + 60, n, car) < F.full; seats[i] = come ? { id: car + ':' + n + ':' + s.k, k: s.k, seat: i, look: _rfH(s.k + 131, n, car), size: .94 + _rfH(s.k + 200, n, car) * .1, n, i: on.length } : null; if (come) on.push(seats[i]); } return { off, on };
}
function gardenRideFolk(R, car, T) {
  const n = _rfLast(R, car, T), C = R.folkAt || (R.folkAt = []), had = C[car]; if (had && had.n === n) return had; const L = _rfSeats(R), seats = L.map(() => null); let q = null; for (let i = n - FOLK.back; i <= n; i++) q = _rfStep(R, car, i, seats); const now = seats.slice(), nx = _rfStep(R, car, n + 1, seats);
  return (C[car] = { n, call: gardenRideCall(R, car, n), nextCall: gardenRideCall(R, car, n + 1), seats: now, off: q.off, on: q.on, next: nx.on, nextOff: nx.off });
}
/** They let the others off first, one after another. */
const gardenRideFolkTimes = (off, F) => ({ off: i => (F && F.lead || FOLK.lead) + i * FOLK.gap, on: i => (F && F.lead || FOLK.lead) + off * FOLK.gap + (off ? FOLK.let : 0) + i * FOLK.gap });
/** From the kerb to the seat, for a call: the ground's part as it lies when the thing stands there, the rest in the floor's own measures. */
function gardenRideFolkWay(R, car, p, call) {
  const s = _rfSeats(R)[p.seat], F = R.floor[s.p], T = call.t0 + Math.min((R.folk.lead || .6), (call.t1 - call.t0) / 2), g = R.place(car, s.p, T, {}), st = R.stops[call.stop], l = _flLocal(g, st.kx == null ? st.x : st.kx, st.kz == null ? st.z : st.kz, {}), rects = F.extra ? F.rects.concat(F.extra(R, car, T, g) || []) : F.rects; let b = null, bd = 1e9;
  for (const r of rects) { const q = r[5] && r[5].gate; if (!q) continue; const x = (r[0] + r[1]) / 2, z = (r[2] + r[3]) / 2, d = Math.abs(z - s.z) + (q[0] ? (q[0] * l.x > 0 ? 0 : 50) : q[1] * l.z > 0 ? 0 : 50); if (d < bd) { bd = d; b = [r, q, x, z]; } } if (!b) return null;
  const [r, q, x, z] = b, h = s.y - .36, a = _flFit(F, s.x, s.z, rects, h), in0 = [r[5].up && q[0] ? (q[0] > 0 ? r[1] : r[0]) : Math.max(r[0], Math.min(r[1], x)), Math.max(r[2], Math.min(r[3], z))], W = [[a[0], a[1]], ..._flThrough(F, a[0], a[1], in0[0], in0[1], rects, h, _flAt(r, in0[0], in0[1])), in0].map((c, i, L) => ({ x: c[0], z: c[1], y: i === 0 ? _flAt(a[2], a[0], a[1]) : i === L.length - 1 ? _flAt(r, c[0], c[1]) : c[2], f: 1 }));
  const out = q[0] ? (z >= 0 ? 1 : -1) : (x >= 0 ? 1 : -1), turn = p.i || 0, ex = q[0] ? (q[0] > 0 ? r[1] : r[0]) : x, ez = q[1] ? (q[1] > 0 ? r[3] : r[2]) : z, G = (d, along) => { const w = _flWorld({ x: g.x, y: 0, z: g.z, yaw: g.yaw }, ex + q[0] * d + (q[0] ? 0 : along), 0, ez + q[1] * d + (q[0] ? along : 0), {}); return { x: w.x, z: w.z, f: 0 }; }, foot = w => typeof _ctyFoot !== 'function' || _ctyFoot(w.x, w.z / RIDE_ZS);
  if (R.folk.line) {   // (a pier is as wide as its gangway: they stand in a line, and leave along it)
    const ok = w => R.folk.foot(w.x, w.z), n = turn; let d = .55 + .5 * n; while (d > .5 && !ok(G(d, 0))) d -= .25; let a = n % 2 ? .34 : -.34; if (!ok(G(d, a))) a = -a; if (!ok(G(d, a))) a = 0; let far = d; while (far < 7 && ok(G(far + .4, -a)) && ok(G(far + .4, 0))) far += .4; return { part: s.p, in: W.reverse(), door: G(.25, 0), stand: G(d, a), lane: G(.55, -a), away: G(Math.max(far, .6), -a), yaw: g.yaw + Math.atan2(-q[0], -q[1]) };
  }
  // along the kerb, away from the shelter, as far as the pavement goes
  let far = 1.6; const lane = FOLK.kerb + .72; while (far < FOLK.far && foot(G(lane, out * (far + .4)))) far += .4; let a1 = out * (.78 + .6 * turn); if (!foot(G(FOLK.kerb, a1))) a1 = out * .78;
  return { part: s.p, in: W.reverse(), door: G(.3, 0), stand: G(FOLK.kerb + .14 * (turn % 2), a1), lane: G(lane, 0), away: G(lane, out * far), yaw: g.yaw + Math.atan2(-q[0], -q[1]) };
}
