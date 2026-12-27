/* ============================================================
   THE RIDES YOU STEER: a balloon with a burner, a raft down the rapids.
   Both begin when somebody gets in (a few seconds for a friend to follow), and from then on their way is counted from that moment, so
   whoever looks on sees the same. What the riders do goes in their seat's word (94-garden-ride-1core.js): the lowest seat's
   account of where the thing is wins, the others ease towards it.
     gardenRideBalloon({ id, name, base: { x, z, h }, track, over(s) })
     gardenRideRaft({ id, name, track, wide(s), level(x, y), rocks, start, end })
   ============================================================ */
const _rideKey = (k) => _gw.keys.has(k) || _ride.keys.has(k) ? 1 : 0;
const _ride36 = (n) => Math.max(0, Math.round(n)).toString(36);
/** Whoever sits in it: [{ seat, more }], you with it. */
function _rideCrew(R) { const L = []; for (const [k, A] of gardenRideWho(R, 0)) L.push({ seat: k, more: A.rd.more, A }); if (_ride.on && _ride.on.R === R && !_ride.on.leave) L.push({ seat: _ride.on.seat, me: 1 }); return L.sort((a, b) => a.seat - b.seat); }
const _rideSoft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/* ---------- the balloon ---------- */
const BALLOON = Object.freeze({ wait: 9, v: 2.7, low: 11, up: 1.7, down: 1.5, min: -5, max: 13 });
function gardenRideBalloon(o) {
  const K = o.track, N = 64, H = []; for (let i = 0; i <= N; i++) { let m = -9; for (let k = -3; k <= 3; k++) m = Math.max(m, o.over(K.len * (((i + k) / N + 2) % 1))); H.push(Math.max(o.base.h + BALLOON.low, m + BALLOON.low * .8)); } for (let r = 0; r < 4; r++) for (let i = 0; i <= N; i++) H[i] = Math.max(H[i], (H[(i + N - 1) % N] + H[(i + 1) % N]) / 2 - .4);
  const dur = K.len / BALLOON.v + 14, F = () => R.fl, along = (u) => { const r = .1, a = 1 / (1 - r); return u < r ? a * u * u / (2 * r) : u > 1 - r ? 1 - a * (1 - u) * (1 - u) / (2 * r) : a * (u - r / 2); };
  const R = {
    id: o.id, kind: 'balloon', name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'cloud', cars: 1, parts: [{ seats: 'balloon', n: 3, hx: .62, hz: .62 }], stops: [{ id: 'base', name: 'The meadow', x: o.base.x + 1.2, z: o.base.z }], reach: 1.6, wait: 0, step: .7, fl: null, dur, puff: 0, track: K,
    air: (T) => { const f = F(); return f && T > f.t0 && T < f.t0 + dur ? (T - f.t0) / dur : 0; },
    place(c, p, T, q) { const f = F(), u = R.air(T); q = q || {}; if (!u) { q.x = o.base.x; q.y = o.base.h; q.z = o.base.z; q.yaw = 0; q.pitch = q.roll = 0; q.up = 0; return q; } K.at(K.len * along(u), q); const i = along(u) * N, k = Math.min(N - 1, i | 0), h = H[k] + (H[k + 1] - H[k]) * (i - k), e = _rideSoft(0, .17, u) * _rideSoft(1, .83, u), sw = Math.min(1, u * 12, (1 - u) * 12); q.y = o.base.h + e * (h - o.base.h + f.off); q.yaw = Math.sin(T * .05) * .5 * sw; q.pitch = Math.sin(T * .9) * .018 * sw; q.roll = Math.cos(T * .73) * .022 * sw; q.up = q.y - o.base.h; return q; },
    state(c, T, q) { const f = F(), u = R.air(T); q.dir = 1; q.next = 0; q.v = u ? BALLOON.v : 0; if (u) { q.stop = -1; q.left = 0; q.stood = 0; q.togo = f.t0 + dur - T; } else { q.stop = 0; q.left = f && T < f.t0 ? f.t0 - T : 1e6; q.stood = 9; q.togo = 0; } return q; },
    due: (i, T) => { const f = F(); return R.air(T) ? f.t0 + dur - T : 0; }, words: () => { const f = F(); return f && gardenRideClock() < f.t0 ? 'Climb in too, it is about to go' : 'Go up in the balloon'; },
    own: {
      on() { const T = gardenRideClock(); if (!R.fl || T > R.fl.t0 + dur) R.fl = { t0: T + BALLOON.wait, off: 0, v: 0, b: {} }; }, off() { },
      key(O) { const T = gardenRideClock(); if (T < R.fl.t0 - .2) { gardenRideOff(); return; } gardenToast(`We come down where we went up, in ${_rideClock(R.fl.t0 + dur - T)}. Up is the burner, down lets warm air out.`, { icon: 'cloud' }); },
      frame(O, dt) { const T = gardenRideClock(), f = R.fl; if (!f || T > f.t0 + dur + .4) { gardenRideOff(); return; } const b = T > f.t0 ? _rideKey('up') - _rideKey('down') : 0; if (b !== O.b) { O.b = b; O.sent = 0; } if ((O.sent = (O.sent || 0) - dt) <= 0) { O.sent = 3; _rideSay(); } },
      wire: (O) => { const f = R.fl; return `${_ride36(f.t0 * 10)}-${_ride36(f.off * 10 + 300)}-${(O.b || 0) + 1}`; },
      hear(d) { const m = d.more.split('-'), t0 = parseInt(m[0], 36) / 10, off = (parseInt(m[1], 36) - 300) / 10, T = gardenRideClock(); if (!Number.isFinite(t0) || !Number.isFinite(off) || Math.abs(t0 - T) > dur + 30) return; const f = R.fl, mine = _ride.on && _ride.on.R === R && !_ride.on.leave ? _ride.on.seat : 99; if (!f || T > f.t0 + dur || mine === 99 && Math.abs(f.t0 - t0) > .3 || d.seat < mine && Math.abs(f.t0 - t0) > .3) R.fl = { t0, off: Math.max(BALLOON.min, Math.min(BALLOON.max, off)), v: 0, b: {} }; else if (d.seat < mine) f.to = off; R.fl.b[d.seat] = (+m[2] || 0) - 1; },
      tick(dt) {   // up and down: warm air lifts late and slowly, as it does
        const f = R.fl, T = gardenRideClock(); if (!f) return; const L = _rideCrew(R); if (!L.length && (T < f.t0 || T > f.t0 + dur)) { R.fl = null; return; } let b = 0; for (const q of L) b += q.me ? _ride.on.b || 0 : f.b[q.seat] || 0; b = Math.max(-1, Math.min(1, b)); R.burn = b > 0 && T > f.t0 || T > f.t0 - 3 && T < f.t0 + 5 || T > f.t0 && T < f.t0 + dur * .8 && T % 11 < 1.1 ? 1 : 0; R.vent = b < 0 ? 1 : 0;
        f.v += ((b > 0 ? BALLOON.up : b < 0 ? -BALLOON.down : -.1 * Math.sign(f.off) * Math.min(1, Math.abs(f.off))) - f.v) * (1 - Math.exp(-dt * 1.1)); if (T > f.t0) f.off = Math.max(BALLOON.min, Math.min(BALLOON.max, f.off + f.v * dt)); if (f.to != null) { f.off += (f.to - f.off) * Math.min(1, dt * 1.5); if (Math.abs(f.to - f.off) < .05) f.to = null; }
      },
      hud(O) { const f = R.fl, T = gardenRideClock(); if (!f) return { a: R.Name, b: '', off: '' }; const wait = T < f.t0; const h = wait ? 0 : Math.round(((_ride.me ? _ride.me.y : 0) - _rideH(_ride.me.x, _ride.me.z)) * 1.4); return { a: R.Name, b: wait ? `Up in ${_rideClock(f.t0 - T)}` : `${Math.max(0, h)} metres up. Down in ${_rideClock(f.t0 + dur - T)}`, off: wait ? 'Get off' : '', keys: [['up', 'Burner', 'Pull the burner: up'], ['down', 'Let air out', 'Let warm air out: down']] }; },
    },
  }; return gardenRideAdd(R);
}

/* ---------- the raft ---------- */
const RAFT = Object.freeze({ wait: 8, base: 1.35, fall: 10, max: 6.5, tip: .72, r: .78, paddle: .9, side: 3.4 });
function gardenRideRaft(o) {
  const K = o.track, L = K.len, s0 = o.s0 || Math.min(3, L * .05), s1 = L - Math.min(3, L * .05), n = Math.ceil(L) + 1, Y = [], W = [], F = [], q = {}; for (let i = 0; i < n; i++) { K.at(i, q); Y.push(o.level(q.x, q.z / RIDE_ZS)); W.push(Math.max(1.05, o.wide(i))); }
  for (let i = 1; i < n; i++) Y[i] = Math.min(Y[i], Y[i - 1]); const S = Y.slice(); for (let r = 0; r < 2; r++) for (let i = 1; i < n - 1; i++) S[i] = (S[i - 1] + S[i] * 2 + S[i + 1]) / 4; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), sl = (S[a] - S[b]) / (b - a); F.push(Math.max(1.2, Math.min(RAFT.max, RAFT.base + RAFT.fall * sl + .5 * Math.max(0, 2.2 - W[i])))); }
  const rd = (A, s) => { const u = Math.max(0, Math.min(n - 1.001, s)), i = u | 0; return A[i] + (A[i + 1] - A[i]) * (u - i); }, H = (i, k) => { let h = Math.imul(i + 11, 374761393) + Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const slope = (s) => (rd(S, s - .8) - rd(S, s + .8)) / 1.6, steep = (s) => slope(s) > .3;
  // rocks: always with a way past them on one side or the other
  const rocks = []; if (o.rocks) for (const r of o.rocks) { const m = K.near(r[0], r[1] * RIDE_ZS); rocks.push({ s: m.s, lat: m.side, r: r[2] || .5 }); } else for (let s = s0 + 8, i = 0; s < s1 - 5; i++) { if (steep(s - 3.5) || steep(s) || steep(s + 2)) { s += 1.5; continue; } const w = rd(W, s), r = Math.min(.62, .3 + H(i, 1) * .34), room = w * 2 - RAFT.r * 2 - .5; if (room > r * 2 + .2) { const side = H(i, 2) < .5 ? -1 : 1, lat = side * Math.max(0, Math.min(w - r * .6, (.12 + H(i, 3) * .75) * w)); rocks.push({ s, lat, r }); } s += 4.4 + H(i, 4) * 3.6; }
  let par = 0; for (let s = s0; s < s1; s++) par += 1 / (rd(F, s) * 1.02); par = Math.round(par + 3); const T0 = () => R.go ? R.go.t0 : 0, best = () => { const G = _gdfG(); return G && G.seen ? parseInt(G.seen['rd.t.' + o.id], 10) || 0 : 0; };
  const R = {
    id: o.id, kind: 'raft', name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'waves', cars: 1, parts: [{ seats: 'raft', n: 4, hx: .75, hz: 1.05 }], stops: [{ id: 'start', name: 'The landing', x: o.start.x, z: o.start.z }, { id: 'end', name: 'The end of the rapids', x: o.end.x, z: o.end.z }], reach: 2.6, wait: 0, step: .5, go: null, track: K, rocks, par, bumps: [], wide: (s) => rd(W, s), level: (s) => rd(S, s), flow: (s) => rd(F, s), s0, s1,
    place(c, p, T, q) { const g = R.go, s = g ? g.s : s0, lat = g ? g.lat : o.moor || 0; q = q || {}; K.at(s, q); const c0 = Math.cos(q.yaw), n0 = Math.sin(q.yaw), f = rd(F, s), t = gardenRideClock(), k = typeof gardenMotionOn === 'function' && !gardenMotionOn() ? 0 : Math.min(1, f / 5), a = rd(S, s - .8), b = rd(S, s + .8); q.x += c0 * lat; q.z -= n0 * lat; q.y = rd(S, s) + Math.sin(t * 5.3 + s) * .035 * k + Math.sin(t * 2.1) * .012; q.pitch = Math.max(-RAFT.tip, Math.min(RAFT.tip, Math.atan2(b - a, 1.6))) + Math.sin(t * 4.1 + s * .7) * .07 * k; q.roll = (g ? -g.vl * .07 : 0) + Math.sin(t * 3.3 + s) * .05 * k; q.yaw += g ? Math.atan2(g.vl, Math.max(1.6, g.v)) * .7 + (g.spin || 0) : 0; return q; },
    state(c, T, q) { const g = R.go; q.dir = 1; q.next = 1; q.v = g ? g.v : 0; if (!g || T < g.t0) { q.stop = 0; q.left = g ? g.t0 - T : 1e6; q.stood = 9; q.togo = 0; } else if (g.done) { q.stop = 1; q.left = 1e6; q.stood = 2; q.togo = 0; } else { q.stop = -1; q.left = 0; q.stood = 0; q.togo = (s1 - g.s) / Math.max(1, rd(F, g.s)); } return q; },
    due: () => (R.go && gardenRideClock() > R.go.t0 ? 60 : 0), shut: () => !!(R.go && gardenRideClock() > R.go.t0), words: () => (R.go ? 'Climb in too, it is about to go' : 'Go down the rapids'),
    own: {
      on() { if (!R.go) R.go = { t0: gardenRideClock() + RAFT.wait, s: s0, lat: o.moor || 0, v: 0, vl: 0, spin: 0, b: {} }; }, off() { },
      key(O) { const T = gardenRideClock(), g = R.go; if (!g || T < g.t0 || g.done) { gardenRideOff(); return; } if (T - g.t0 < 2) return; const f = _gwNearestFreePt(_gw.px, _gw.py, 4); if (f) gardenRideOff({ to: f }); else gardenToast('No bank to climb out on here.', { icon: 'waves' }); },
      frame(O, dt) {
        const T = gardenRideClock(), g = R.go; if (!g) { gardenRideOff(); return; } const st = T > g.t0 && !g.done ? _rideKey('left') - _rideKey('right') : 0, pd = T > g.t0 && !g.done ? _rideKey('up') - _rideKey('down') : 0; if (st !== O.st || pd !== O.pd) { O.st = st; O.pd = pd; O.sent = Math.min(O.sent || 0, .08); } if ((O.sent = (O.sent || 0) - dt) <= 0) { O.sent = _rideCrew(R)[0].me ? .55 : 3; _rideSay(); }
        if (g.done && !O.told) { O.told = 1; const t = Math.max(1, Math.round((g.end - g.t0) * 10)), b = best(), rec = !b || t < b, G = _gdfG(), win = t <= par * 10, c = win ? 24 : 12, paid = _gdfPayDay('raft.' + (win ? 'par' : 'run'), c, 3); if (rec && G && G.seen) G.seen['rd.t.' + o.id] = String(t).padStart(5, '0'); gardenToast(`Down in ${(t / 10).toFixed(1)} seconds${rec && b ? ', your best' : ''}${win ? ', inside the boatman\'s ' + par : ''}.${paid ? ` +${c} coins.` : ''}`, { icon: 'waves' }); try { gardenSfx(win ? 'cheer' : 'level'); _gdSave(); } catch (e) { /* quiet */ } O.paid = 1; setTimeout(() => { if (_ride.on === O) gardenRideOff({ to: _gwNearestFreePt(o.end.x, o.end.z / RIDE_ZS, 5) || _gwNearestFreePt(_gw.px, _gw.py, 8) }); }, 1500); }
      },
      wire: (O) => { const g = R.go; return g ? `${_ride36(g.t0 * 10)}-${_ride36(g.s * 10)}-${_ride36(g.lat * 20 + 400)}-${(O.st || 0) + 1}${(O.pd || 0) + 1}-${_ride36(g.v * 10)}${g.done ? '-' + _ride36((g.end - g.t0) * 10) : ''}` : ''; },
      hear(d) {
        const m = d.more.split('-'), t0 = parseInt(m[0], 36) / 10, s = parseInt(m[1], 36) / 10, lat = (parseInt(m[2], 36) - 400) / 20, v = parseInt(m[4], 36) / 10, T = gardenRideClock(); if (![t0, s, lat, v].every(Number.isFinite) || Math.abs(t0 - T) > 400) return; const mine = _ride.on && _ride.on.R === R && !_ride.on.leave ? _ride.on.seat : 99, first = !_rideCrew(R).some(q => !q.me && q.seat < d.seat);
        if (!R.go || d.seat < mine && first && Math.abs(R.go.t0 - t0) > .3) R.go = { t0, s: Math.min(L, s), lat, v, vl: 0, spin: 0, b: {} }; else if (d.seat < mine && first) { R.go.ts = Math.min(L, s); R.go.tl = lat; R.go.v = v; } R.go.b[d.seat] = [(+m[3][0] || 0) - 1, (+m[3][1] || 0) - 1]; if (m[5] && !R.go.done && d.seat < mine) { R.go.done = 1; R.go.end = t0 + parseInt(m[5], 36) / 10; }
      },
      tick(dt) {
        const g = R.go; if (!g) return; const T = gardenRideClock(), C = _rideCrew(R); if (!C.length) { if ((g.gone = (g.gone || 0) + dt) > 1.2) R.go = null; return; } g.gone = 0; if (T < g.t0) return; if (g.done) { g.v *= Math.exp(-dt * 1.6); g.vl *= Math.exp(-dt * 2); g.s = Math.min(L - .6, g.s + g.v * dt); g.spin *= Math.exp(-dt); return; }
        let st = 0, pd = 0; for (const q of C) { const b = q.me ? [_ride.on.st || 0, _ride.on.pd || 0] : g.b[q.seat] || [0, 0]; st += b[0]; pd += b[1]; } const m = Math.max(1, C.length * .6); st = Math.max(-1.25, Math.min(1.25, st / m)); pd = Math.max(-1, Math.min(1, pd / m)); g.st = st;
        for (let left = dt; left > 0; left -= .02) {
          const h = Math.min(.02, left), f = rd(F, g.s) + pd * RAFT.paddle, a = K.at(g.s - 1, q).yaw, b = K.at(g.s + 1, q).yaw, bend = Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 2, w = rd(W, g.s) - RAFT.r; g.v += (f - g.v) * (1 - Math.exp(-h * 1.5)); g.vl += (st * RAFT.side - bend * g.v * g.v * .55 - g.vl * 1.7) * h; g.s += g.v * h; g.lat += g.vl * h; g.spin *= Math.exp(-h * 1.3); let hit = 0;
          if (Math.abs(g.lat) > w) { const sd = Math.sign(g.lat); if (g.vl * sd > .5) hit = Math.abs(g.vl) * .35; g.lat = sd * Math.max(0, w); if (g.vl * sd > 0) g.vl *= -.35; g.v *= 1 - h * 1.1; }
          for (const r of rocks) { const ds = r.s - g.s, dl = g.lat - r.lat, R2 = r.r + RAFT.r * .92; if (Math.abs(ds) > R2 || ds * ds + dl * dl > R2 * R2) { if (g.rk === r && ds < 0) g.rk = null; continue; } if (g.rk !== r) { g.rk = r; g.rkT = 0; } if ((g.rkT += h) > 1) { g.v = Math.max(g.v, 1.2); continue; } /* (held for a second: the water lifts it over; it always comes down) */ const near = dl === 0 ? (r.lat > 0 ? -1 : 1) : Math.sign(dl), sd = w - near * r.lat > R2 * .8 ? near : -near /* (no gap on that side: off to the other) */, D = Math.hypot(ds, dl) || .01; if (ds > 0 && g.v > 1.4 && Math.abs(ds) > Math.abs(dl) * .6) { hit = Math.max(hit, g.v * .28); g.v *= .3; g.spin += sd * .55; } g.vl += sd * h * 26; g.lat += sd * (R2 - D) * .3; if (ds > 0) g.s -= (R2 - D) * .3; }
          { const f1 = slope(g.s); if (f1 > .7) g.fall = 1; else if (g.fall && f1 < .3) { g.fall = 0; hit = Math.max(hit, 1); g.hitT = 0; R.bumps.push(1); g.v *= .62; } }   // (over a fall and into the pool under it)
          if (hit > .18 && T - (g.hitT || 0) > .45) { g.hitT = T; R.bumps.push(Math.min(1, hit)); }
        }
        if (g.ts != null) { const e = g.ts - g.s; if (Math.abs(e) > 5) g.s = g.ts; else { const k = Math.min(1, dt * 2.2); g.s += e * k; g.ts += g.v * dt; } g.lat += (g.tl - g.lat) * Math.min(1, dt * 2); }
        if (g.s >= s1 && !g.done) { g.done = 1; g.end = T; if (_ride.on && _ride.on.R === R) _rideSay(); }
      },
      hud(O) { const g = R.go, T = gardenRideClock(); if (!g) return { a: R.Name, b: '', off: '' }; const b = best(), w = b ? Math.min(b / 10, par) : par; return { a: R.Name, b: T < g.t0 ? `Off in ${_rideClock(g.t0 - T)}. ${w} seconds to beat` : `${((g.done ? g.end : T) - g.t0).toFixed(1)} seconds. ${w} to beat`, off: T < g.t0 ? 'Get off' : g.done ? '' : 'Climb out', keys: [['left', 'Left', 'Paddle left'], ['right', 'Right', 'Paddle right']] }; },
    },
  }; void T0; return gardenRideAdd(R);
}
