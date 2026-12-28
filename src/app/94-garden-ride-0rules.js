/* ============================================================
   THE RIDES, the sums: a line to run along, a timetable, a clock.
   Nothing here draws or asks anything: the same numbers in give the
   same place out, on every screen, so a train needs no messages.
     gardenRideTrack(line, o)        a line of the map as a way you can measure along, in units (x, z = y * .8, h up)
     gardenRidePlan(track, S, o)     a timetable over it: at(T) says where the thing is T seconds into forever
     gardenRideData(D)               every ride the map's data asks for, in one shape
   A ride's place comes from these and gardenRideClock() alone.
   ============================================================ */
const RIDE_ZS = .8;
/** line: [[x, y, h?]...] in cells. o: { ground(x, y), closed, step, soft } -> { len, n, step, at(s, out), near(x, z, from?), chord(s, half, out) } */
function gardenRideTrack(line, o) {
  o = o || {}; const st = o.step || .25, closed = !!o.closed || line.length > 3 && Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < .05 && !o.open;
  let P = line.map(p => [p[0], p[1] * RIDE_ZS, p[2]]).filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > .02); if (closed && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < .05) P.pop();
  const N = P.length, seg = N - (closed ? 0 : 1), get = (i) => closed ? P[(i % N + N) % N] : i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1], P[0][2]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1], P[N - 1][2]] : P[i];
  // round: through every point (centripetal, so no loops), then measured out in even steps
  const F = []; for (let i = 0; i < seg; i++) {
    const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2), k = (p, q) => Math.max(.05, Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1]))), t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d), n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / .12));
    for (let j = 0; j < n; j++) { const u = j / n, t = t1 + (t2 - t1) * u, q = [0, 0]; for (let m = 0; m < 2; m++) { const A1 = (t1 - t) / t1 * a[m] + t / t1 * b[m], A2 = (t2 - t) / (t2 - t1) * b[m] + (t - t1) / (t2 - t1) * c[m], A3 = (t3 - t) / (t3 - t2) * c[m] + (t - t2) / (t3 - t2) * d[m], B1 = (t2 - t) / t2 * A1 + t / t2 * A2, B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; q[m] = (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2; } F.push([q[0], q[1], b[2] == null || c[2] == null ? null : b[2] + (c[2] - b[2]) * u]); }
  }
  F.push(closed ? F[0].slice() : P[N - 1].slice()); let L = 0; const D = [0]; for (let i = 1; i < F.length; i++) D.push(L += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]));
  const n = Math.max(2, Math.round(L / st)) + 1, step = L / (n - 1); let X = new Float64Array(n), Z = new Float64Array(n), H = new Float64Array(n); const W = new Float64Array(n), T = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) { const s = i * step; while (j < F.length - 2 && D[j + 1] < s) j++; const u = D[j + 1] > D[j] ? Math.min(1, (s - D[j]) / (D[j + 1] - D[j])) : 0, a = F[j], b = F[j + 1]; X[i] = a[0] + (b[0] - a[0]) * u; Z[i] = a[1] + (b[1] - a[1]) * u; H[i] = a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * u : NaN; }
  const wrap = (i) => closed ? ((i % (n - 1)) + (n - 1)) % (n - 1) : i < 0 ? 0 : i > n - 1 ? n - 1 : i;
  const ease = (A, r) => { const B = new Float64Array(n); for (let i = 0; i < n; i++) { const m = closed ? r : Math.min(r, i, n - 1 - i); let a = 0, w = 0; for (let k = -m; k <= m; k++) { const q = 1 - Math.abs(k) / (m + 1); a += A[wrap(i + k)] * q; w += q; } B[i] = a / w; } return B; };
  const soft = o.soft == null ? 5 : o.soft; if (soft) { X = ease(X, soft); Z = ease(Z, soft); }
  for (let i = 0; i < n; i++) if (Number.isNaN(H[i])) H[i] = o.ground ? o.ground(X[i], Z[i] / RIDE_ZS) : 0; H = ease(ease(H, o.level || 10), o.level || 10);
  for (let i = 0; i < n; i++) { const a = closed ? wrap(i - 1) : Math.max(0, i - 1), b = closed ? wrap(i + 1) : Math.min(n - 1, i + 1); let w = Math.atan2(X[b] - X[a], Z[b] - Z[a]); if (i) { const d = w - W[i - 1]; w = W[i - 1] + Math.atan2(Math.sin(d), Math.cos(d)); } W[i] = w; T[i] = Math.atan2(H[b] - H[a], Math.max(.01, Math.hypot(X[b] - X[a], Z[b] - Z[a]))); }
  const len = (n - 1) * step, fit = (s) => closed ? ((s % len) + len) % len : s < 0 ? 0 : s > len ? len : s;
  const at = (s, out) => {
    out = out || {}; const over = closed ? 0 : s < 0 ? s : s > len ? s - len : 0, u = fit(s) / step, i = Math.min(n - 2, u | 0), f = u - i; out.x = X[i] + (X[i + 1] - X[i]) * f; out.z = Z[i] + (Z[i + 1] - Z[i]) * f; out.h = H[i] + (H[i + 1] - H[i]) * f; out.yaw = W[i] + (W[i + 1] - W[i]) * f; out.pitch = T[i] + (T[i + 1] - T[i]) * f;
    if (over) { out.x += Math.sin(out.yaw) * over; out.z += Math.cos(out.yaw) * over; out.h += Math.tan(out.pitch) * over; } return out;
  };
  /** The nearest spot of the line to (x, z): { s, d, side: + to its left as you go }. from/to: only that stretch. */
  const near = (x, z, from, to) => { let b = 1e9, k = 0; const i0 = from == null ? 0 : Math.max(0, Math.floor(from / step)), i1 = to == null ? n - 1 : Math.min(n - 1, Math.ceil(to / step)); for (let i = i0; i <= i1; i++) { const q = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (q < b) { b = q; k = i; } } const w = W[k], along = (x - X[k]) * Math.sin(w) + (z - Z[k]) * Math.cos(w), side = (x - X[k]) * Math.cos(w) - (z - Z[k]) * Math.sin(w); return { s: Math.max(0, Math.min(len, k * step + (Math.abs(along) < step * 2 ? along : 0))), d: Math.sqrt(b), side }; };
  const _a = {}, _b = {};
  /** A thing on two axles, half apart each way: its middle, the way it points, how it tips. */
  const chord = (s, half, out) => { out = out || {}; at(s - half, _a); at(s + half, _b); const dx = _b.x - _a.x, dz = _b.z - _a.z; out.x = (_a.x + _b.x) / 2; out.z = (_a.z + _b.z) / 2; out.h = (_a.h + _b.h) / 2; out.yaw = Math.atan2(dx, dz); out.pitch = Math.atan2(_b.h - _a.h, Math.hypot(dx, dz)); out.bend = Math.atan2(Math.sin(_b.yaw - _a.yaw), Math.cos(_b.yaw - _a.yaw)); return out; };
  return { len, n, step, closed, X, Z, H, W, at, near, chord, fit };
}
/** S: where it stops, [s...] rising. o: { speed, acc, brake, wait, turn (a longer wait at both ends), slow: [[s, half, v]...], loop, first (seconds put on the front) }
 *  -> { period, at(T, out) -> { s, v, dir, stop (its number or -1), next, left (until it leaves), togo (until it is at next), leg }, visits: [{ stop, t0, t1, dir }], due(T, stop, dir?) } */
function gardenRidePlan(K, S, o) {
  o = Object.assign({ speed: 7, acc: .8, wait: 12 }, o); const br = o.brake || o.acc, ds = .25, legs = [], loop = !!o.loop && K.closed;
  const leg = (a, b) => {
    const L = Math.abs(b - a), n = Math.max(2, Math.ceil(L / ds)), d = L / n, sg = b > a ? 1 : -1, v = new Float64Array(n + 1), t = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { const s = K.fit(a + sg * i * d); let m = o.speed; for (const q of o.slow || []) { let e = Math.abs(s - q[0]); if (K.closed) e = Math.min(e, K.len - e); if (e < q[1]) m = Math.min(m, q[2]); } if (o.bend) { const A = K.at(s - 1, {}), B = K.at(s + 1, {}), w = Math.abs(Math.atan2(Math.sin(B.yaw - A.yaw), Math.cos(B.yaw - A.yaw))) / 2; if (w > .001) m = Math.min(m, Math.max(1, Math.sqrt(o.bend / w))); } v[i] = m; }
    v[0] = v[n] = 0; for (let i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * o.acc * d)); for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * br * d)); for (let i = 1; i <= n; i++) t[i] = t[i - 1] + 2 * d / Math.max(.02, v[i] + v[i - 1]);
    return { a, b, n, d, sg, v, t, T: t[n] };
  };
  const E = [], N = S.length, visits = []; let T0 = o.first || 0; const stay = (i, dir, end) => { const w = o.waits && o.waits[i] != null ? o.waits[i] : o.wait + (end ? o.turn || 0 : 0); visits.push({ stop: i, t0: T0, t1: T0 + w, dir, end: !!end }); E.push({ t0: T0, t1: T0 + w, stop: i, s: S[i], dir, end: !!end }); T0 += w; }, go = (i, j, a, b) => { const q = leg(a, b); q.t0 = T0; q.t1 = T0 + q.T; q.to = j; q.from = i; q.k = legs.length; legs.push(q); E.push(q); T0 = q.t1; };
  if (loop) for (let i = 0; i < N; i++) { const j = (i + 1) % N; stay(i, 1, 0); go(i, j, S[i], j > i ? S[j] : S[j] + K.len); }
  else { for (let i = 0; i < N - 1; i++) { stay(i, 1, !i); go(i, i + 1, S[i], S[i + 1]); } for (let i = N - 1; i > 0; i--) { stay(i, -1, i === N - 1); go(i, i - 1, S[i], S[i - 1]); } }
  const period = T0, mod = (T) => ((T % period) + period) % period;
  const at = (T, out) => {
    out = out || {}; const t = mod(T); let lo = 0, hi = E.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (E[m].t0 <= t) lo = m; else hi = m - 1; } const e = E[lo]; out.e = lo;
    if (e.stop != null) { const q = E[(lo + 1) % E.length]; out.s = K.fit(e.s); out.v = 0; out.a = 0; out.dir = e.dir; out.stop = e.stop; out.left = e.t1 - t; out.stood = t - e.t0; out.next = q.to; out.togo = out.left + q.T; out.end = e.end; out.leg = -1; return out; }
    const u = t - e.t0; let a = 0, b = e.n - 1; while (a < b) { const m = (a + b + 1) >> 1; if (e.t[m] <= u) a = m; else b = m - 1; } const w = e.t[a + 1] - e.t[a], q = Math.min(w, u - e.t[a]), acc = (e.v[a + 1] - e.v[a]) / w, run = a * e.d + e.v[a] * q + acc * q * q / 2;
    out.s = K.fit(e.a + e.sg * run); out.v = e.v[a] + acc * q; out.a = acc; out.dir = e.sg; out.stop = -1; out.left = 0; out.stood = 0; out.next = e.to; out.togo = e.T - u; out.run = u; out.end = false; out.leg = e.k; return out;
  };
  /** Seconds until it stands at that stop (0 while it does); dir: only when it goes on that way. */
  const due = (T, stop, dir) => { const t = mod(T); let b = 1e9; for (const v of visits) { if (v.stop !== stop || dir && v.dir !== dir) continue; const d = t < v.t0 ? v.t0 - t : t < v.t1 ? 0 : period - t + v.t0; if (d < b) b = d; } return b; };
  /** The times in one round when a thing reaching `half` each way covers the spot s, from `before` seconds ahead of it until `after` it has gone: [[t0, t1]...] rising (t1 may pass the period). */
  const covers = (s, half, before, after) => { const q = {}, R = [], dt = .2, n = Math.ceil(period / dt); let on = false, a = 0; for (let i = 0; i <= n; i++) { at(i * dt, q); let e = Math.abs(q.s - s); if (K.closed) e = Math.min(e, K.len - e); const c = e < half; if (c && !on) { a = i * dt; on = true; } if (!c && on || on && i === n) { R.push([a - before, i * dt + after]); on = false; } } for (let i = 1; i < R.length; i++) if (R[i][0] < R[i - 1][1] + 1.5) { R[i - 1][1] = Math.max(R[i - 1][1], R[i][1]); R.splice(i--, 1); } return R; };
  return { period, at, due, covers, visits, legs, stops: S.slice() };
}
/** Is T in one of those windows? How far into it, and how long until it ends: [into, left] or null. */
function gardenRideIn(R, T, period) { const t = ((T % period) + period) % period; for (const r of R) for (const k of [0, period, -period]) if (t + k >= r[0] && t + k <= r[1]) return [t + k - r[0], r[1] - t - k]; return null; }
/** Where two lines cross, in units: [{ s (along K), x, z, yaw (of the other line) }]. pts: [[x, y]...] cells. */
function gardenRideCross(K, pts) {
  const out = []; const st = 4; for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0], az = pts[i - 1][1] * RIDE_ZS, bx = pts[i][0], bz = pts[i][1] * RIDE_ZS; if (Math.hypot(ax - bx, az - bz) < .01) continue; const lx = Math.min(ax, bx) - .1, hx = Math.max(ax, bx) + .1, lz = Math.min(az, bz) - .1, hz = Math.max(az, bz) + .1;
    for (let k = 0; k < K.n - 1; k += st) { const e = Math.min(K.n - 1, k + st), cx = K.X[k], cz = K.Z[k], dx = K.X[e], dz = K.Z[e]; if (Math.max(cx, dx) < lx || Math.min(cx, dx) > hx || Math.max(cz, dz) < lz || Math.min(cz, dz) > hz) continue; const q = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(q) < 1e-6) continue; const u = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / q, w = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / q; if (u < 0 || u > 1 || w < 0 || w > 1) continue; out.push({ s: (k + (e - k) * w) * K.step, x: cx + (dx - cx) * w, z: cz + (dz - cz) * w, yaw: Math.atan2(bx - ax, bz - az) }); } } return out;
}
/** Where a tram really stops: never twice within 22 units (you have walked that before it is off again). The first of two and the last of the line stay. */
function gardenTramStops(L, at) { const out = []; L.forEach((s, i) => { const p = out.length ? at(out[out.length - 1]) : null, q = at(s), d = p ? Math.hypot(p[0] - q[0], (p[1] - q[1]) * RIDE_ZS) : 99; if (d < 22) { if (i === L.length - 1 && out.length > 1) out.pop(); else return; } out.push(s); }); return out; }
/** Every ride the map asks for, read from its top level (C:/tmp/v4/api-rides.md has the shapes). A missing key is a ride that is not there. */
function gardenRideData(D) {
  const out = { rails: [], cables: [], boats: [], balloons: [], rafts: [], trams: [] }; if (!D) return out; const list = (v) => !v ? [] : Array.isArray(v) ? v : [v], ok = (L) => Array.isArray(L) && L.length > 1 && L.every(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])), id = (r, d, i) => String(r.id || d + (i || '')).replace(/[^A-Za-z0-9-]/g, '-').slice(0, 24);
  const stops = (r) => list(r.stops).filter(s => Array.isArray(s) && Number.isFinite(s[1]) && Number.isFinite(s[2])).map(s => ({ id: String(s[0]), x: s[1], y: s[2], name: s[3] || String(s[0]).replace(/-/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase()) }));
  for (const [i, r] of list(D.rails).concat(list(D.rail)).entries()) if (ok(r.line)) out.rails.push({ id: id(r, 'rail', i), name: r.name || 'the train', line: r.line, stops: stops(r), siding: r.siding ? 1 : 0 });
  for (const [i, r] of list(D.trams).concat(list(D.tram)).entries()) if (ok(r.line)) out.trams.push({ id: id(r, 'tram', i), name: r.name || 'the tram', line: r.line, stops: gardenTramStops(stops(r), s => [s.x, s.y]) });
  for (const [i, r] of list(D.cables).concat(list(D.cable)).entries()) if (r.from && r.to) out.cables.push({ id: id(r, 'cable', i), name: r.name || 'the cable car', from: r.from, to: r.to, posts: r.posts || [], names: r.names || ['the valley', 'the top'] });
  for (const [i, r] of list(D.steamers).concat(list(D.steamer)).entries()) if (ok(r.line)) out.boats.push({ id: id(r, 'steamer', i), name: r.name || 'the steamer', line: r.line, stops: stops(r), coat: r.coat || 'lake' });
  for (const [i, r] of list(D.ferries).entries()) if (ok(r.line)) out.boats.push({ id: id(r, 'ferry', i), name: r.name || 'the ferry', line: r.line, stops: stops(r), coat: r.coat || 'sea' });
  for (const [i, r] of list(D.balloons).entries()) if (r.base || ok(r.loop)) out.balloons.push({ id: id(r, 'balloon', i), name: r.name || 'the balloon', base: r.drift ? null : r.base, half: +r.half || 0, loop: ok(r.loop) ? r.loop : null });
  for (const [i, r] of list(D.rafts).concat(list(D.raft)).entries()) { const R = r.river && D.presentation && D.presentation.rivers && D.presentation.rivers[r.river], line = ok(r.line) ? r.line : R && ok(R.line) ? R.line.map((p, k) => [p[0], p[1], Array.isArray(R.halfWidth) ? R.halfWidth[k] : R.halfWidth]) : null; if (line) out.rafts.push({ id: id(r, 'raft', i), name: r.name || 'the raft', line, rocks: r.rocks || null, end: r.end || null, from: Array.isArray(r.from) ? r.from : null, start: Array.isArray(r.start) ? r.start : null }); }
  return out;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { gardenRideTrack, gardenRidePlan, gardenRideIn, gardenRideCross, gardenRideData, gardenTramStops };
