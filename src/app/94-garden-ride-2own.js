/* ============================================================
   THE RIDES YOU STEER: a balloon with a burner, a raft down the rapids.
   Both are floors that move (94-garden-ride-4floor.js): you walk about on them and get off whenever you like. They set off a few seconds after
   somebody works the burner or takes a paddle, and their way is counted from that moment, so whoever looks on sees the same: 'bl.<id>' and 'rf.<id>'
   in the one world for two (94-garden-live-8co.js). On the raft whoever sits steers, with the keys one walks with; what each paddle does goes in the
   seat's word (94-garden-ride-1core.js), and one of those aboard says for all where the raft is (_rideBoss), the others ease towards it.
     gardenRideBalloon({ id, name, base: { x, z, h }, track, over(s) })
     gardenRideRaft({ id, name, track, wide(s), level(x, y), rocks, start, end })
   ============================================================ */
const _rideKey = (k) => _gw.keys.has(k) || _ride.keys.has(k) ? 1 : 0;
const _ride36 = (n) => Math.max(0, Math.round(n)).toString(36);
/** Whoever sits in it: [{ seat, more }], you with it. */
function _rideCrew(R) { const L = []; for (const [k, A] of gardenRideWho(R, 0)) L.push({ seat: k, more: A.rd.more, A }); if (_ride.on && _ride.on.R === R && !_ride.on.leave) L.push({ seat: _ride.on.seat, me: 1 }); return L.sort((a, b) => a.seat - b.seat); }
/** Everybody who stands or sits on it. The one who speaks for it: the lowest seat, else the first of those on their feet. */
function _rideAboard(R) { const L = _rideCrew(R), at = (o) => !!o && o.R === R, me = typeof _gll !== 'undefined' && _gll.role === 'visit' ? _glv.w || 0 : 0; for (const q of L) if (q.me) q.w = me; if (at(gardenFloorOn()) && !L.some(q => q.me)) L.push({ me: 1, w: me, seat: 99 }); if (typeof _gll !== 'undefined' && _gll.actors) for (const [w, A] of _gll.actors) if (at(A.flo) && !A.rd && !A.away) L.push({ seat: 99, w: Number(w) || 0, A }); return L.sort((a, b) => a.seat - b.seat || (a.w || 0) - (b.w || 0)); }
const _rideBoss = (L) => !!(L[0] && L[0].me);
const _rideSoft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/* ---------- the balloon ---------- */
const BALLOON = Object.freeze({ wait: 5, v: 2.7, low: 11, up: 1.7, down: 1.5, min: -5, max: 13 });
coOn('rf', { ok: (k, q) => q.o === 'set' && /^[a-z0-9]{1,9}(-[a-z0-9]{1,5}){6}(-[a-z0-9]{1,5})?$/.test(q.v || '') });   // (where a raft is: 'rf.<its id>')
coOn('bl', { ok: (k, q) => q.o === 'set' && /^[a-z0-9]+(-[a-z0-9]+){4}$/.test(q.v || '') });   // (how a balloon flies: 'bl.<its id>')
function gardenRideBalloon(o) {
  const K = o.track, N = 64, H = []; for (let i = 0; i <= N; i++) { let m = -9; for (let k = -3; k <= 3; k++) m = Math.max(m, o.over(K.len * (((i + k) / N + 2) % 1))); H.push(Math.max(o.base.h + BALLOON.low, m + BALLOON.low * .8)); } for (let r = 0; r < 4; r++) for (let i = 0; i <= N; i++) H[i] = Math.max(H[i], (H[(i + N - 1) % N] + H[(i + 1) % N]) / 2 - .4);
  const dur = K.len / BALLOON.v + 14, F = () => R.fl, along = (u) => { const r = .1, a = 1 / (1 - r); return u < r ? a * u * u / (2 * r) : u > 1 - r ? 1 - a * (1 - u) * (1 - u) / (2 * r) : a * (u - r / 2); };
  const key = 'bl.' + o.id, DOOR = [[.38, .72, -.2, .2, .1, { gate: [1, 0] }]], set = (q) => { const v = [q.t0 * 20, q.at * 20, q.off * 100 + 5000, q.v * 100 + 900, q.b + 1].map(_ride36).join('-'), r = coSet(key, 1, { v, ttl: Math.ceil(dur + 40) }); if (r) R.fl = Object.assign(read(v, q.at), { raw: v }); };
  const read = (v, T) => { const m = String(v).split('-').map(x => parseInt(x, 36)); if (m.length !== 5 || !m.every(Number.isFinite)) return null; const q = { t0: m[0] / 20, at: m[1] / 20, off: Math.max(BALLOON.min, Math.min(BALLOON.max, (m[2] - 5000) / 100)), v: Math.max(-3, Math.min(3, (m[3] - 900) / 100)), b: Math.max(-1, Math.min(1, m[4] - 1)), n: 0 }; return Math.abs(q.t0 - T) > dur + 60 || Math.abs(q.at - T) > dur + 60 ? null : q; };
  /** Up and down from the last word on, in steps of a twentieth of a second counted from it: warm air lifts late and slowly, and both pages come to the same height. */
  const step = (T) => { const f = R.fl; if (!f) return; const h = .05; f.o0 = f.o0 == null ? f.off : f.o0; if (f.c == null) f.c = f.off; let n = Math.max(0, Math.ceil((T - f.at) / h)); if (n - f.n > 6000) n = f.n + 6000; while (f.n < n) { const t = f.at + f.n * h; f.n++; f.o0 = f.c; if (t > f.t0) { f.v += ((f.b > 0 ? BALLOON.up : f.b < 0 ? -BALLOON.down : -.1 * Math.sign(f.c) * Math.min(1, Math.abs(f.c))) - f.v) * (1 - Math.exp(-h * 1.1)); f.c = Math.max(BALLOON.min, Math.min(BALLOON.max, f.c + f.v * h)); } } const u = Math.max(0, Math.min(1, (T - f.at) / h - (f.n - 1))); f.off = f.o0 + (f.c - f.o0) * u; };
  const R = {
    id: o.id, kind: 'balloon', name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'cloud', cars: 1, parts: [{ seats: 'balloon', n: 3, hx: .62, hz: .62 }], stops: [{ id: 'base', name: 'The meadow', x: o.base.x + 1.2, z: o.base.z }], reach: 1.6, wait: 0, step: .7, fl: null, dur, puff: 0, track: K,
    air: (T) => { const f = F(); return f && T > f.t0 && T < f.t0 + dur ? (T - f.t0) / dur : 0; },
    place(c, p, T, q) { const f = F(), u = R.air(T); q = q || {}; if (u && Math.abs(T - gardenRideClock()) < .3) step(T); if (!u) { q.x = o.base.x; q.y = o.base.h; q.z = o.base.z; q.yaw = 0; q.pitch = q.roll = 0; q.up = 0; return q; } K.at(K.len * along(u), q); const i = along(u) * N, k = Math.min(N - 1, i | 0), h = H[k] + (H[k + 1] - H[k]) * (i - k), e = _rideSoft(0, .1, u) * _rideSoft(1, .9, u), sw = Math.min(1, u * 12, (1 - u) * 12); q.y = o.base.h + e * (h - o.base.h + f.off); q.yaw = Math.sin(T * .05) * .5 * sw; q.pitch = Math.sin(T * .9) * .018 * sw; q.roll = Math.cos(T * .73) * .022 * sw; q.up = q.y - o.base.h; return q; },
    state(c, T, q) { const f = F(), u = R.air(T); q.dir = 1; q.next = 0; q.v = u ? BALLOON.v : 0; if (u) { q.stop = -1; q.left = 0; q.stood = 0; q.togo = f.t0 + dur - T; } else { q.stop = 0; q.left = f && T < f.t0 ? f.t0 - T : 1e6; q.stood = 9; q.togo = 0; } return q; },
    due: (i, T) => { const f = F(); return R.air(T) ? f.t0 + dur - T : 0; }, steer: { r: 'up', f: 'down' }, solid: 1,
    // you walk about in the basket; on the ground its little door stands open; over the rim you go only with a jump
    floor: [{ rects: [[-.38, .38, -.38, .38, .1, { open: 1, sure: 1 }]], hull: [.6, .6], top: .9, extra: (r, c, T) => (R.shut(T) ? null : DOOR) }],
    /** The door is shut from a moment before it goes up until it is down again. */
    shut: (T) => { const f = F(); return !!f && T > f.t0 - 1.2 && T < f.t0 + dur; },
    /** What somebody in the basket does with the burner: told as it is from now on, and each page works the rest out for itself (step). */
    pull(b) {
      const T = gardenRideClock(), f = F(); if (f && T < f.t0 + dur) { if (f.b === b) return; step(T); set({ t0: f.t0, at: T, off: f.off, v: f.v, b }); return; } if (b > 0) set({ t0: T + BALLOON.wait, at: T, off: 0, v: 0, b: 0 });
    },
    own: {
      tick(dt) {
        void dt; const T = gardenRideClock(), r = coGet(key), O = gardenFloorOn(), mine = !!O && O.R === R; if (!r) { if (R.fl && !R.fl.old) R.fl = null; } else if (!R.fl || R.fl.raw !== r.v) { const q = read(r.v, T); if (q) { q.raw = r.v; R.fl = q; } }
        const f = R.fl; if (f && T > f.t0 + dur + 1) { R.fl = null; R.burn = R.vent = 0; } if (mine) { const b = _ride.keys.has('up') ? 1 : _ride.keys.has('down') ? -1 : 0; if (b !== (R.my || 0)) { R.my = b; R.pull(b); } } else if (R.my) { R.my = 0; R.pull(0); }
        const g = R.fl; if (!g) return; step(T); R.burn = g.b > 0 && T > g.t0 || T > g.t0 - 3 && T < g.t0 + 5 || T > g.t0 && T < g.t0 + dur * .8 && T % 11 < 1.1 ? 1 : 0; R.vent = g.b < 0 && T > g.t0 ? 1 : 0;
      },
      hud() { const f = R.fl, T = gardenRideClock(), K = [['up', 'Burner <kbd>R</kbd>', 'Hold the burner: up'], ['down', 'Let air out <kbd>F</kbd>', 'Hold to let warm air out: down']]; if (!f || T > f.t0 + dur) return { a: R.Name, b: 'Pull the burner to go up', off: '', keys: K }; if (T < f.t0) return { a: R.Name, b: `Up in ${_rideClock(f.t0 - T)}`, off: '', keys: K }; const q = R.place(0, 0, T, {}); return { a: R.Name, b: `${Math.max(0, Math.round((q.y - _rideH(q.x, q.z)) * 1.4))} metres up. Down in ${_rideClock(f.t0 + dur - T)}`, off: '', keys: K }; },
    },
  }; return gardenRideAdd(R);
}

/* ---------- the raft ---------- */
const RAFT = Object.freeze({ wait: 8, base: 1.35, fall: 10, max: 6.5, tip: .72, r: .78, paddle: .9, side: 3.4 });
function gardenRideRaft(o) {
  const K = o.track, L = K.len, s0 = o.s0 || Math.min(3, L * .05), s1 = L - Math.min(3, L * .05), n = Math.ceil(L) + 1, Y = [], W = [], F = [], q = {}; for (let i = 0; i < n; i++) { K.at(i, q); Y.push(o.level(q.x, q.z / RIDE_ZS)); W.push(Math.max(1.05, o.wide(i))); }
  for (let i = 1; i < n; i++) Y[i] = Math.min(Y[i], Y[i - 1]); const S = Y.slice(); for (let r = 0; r < 2; r++) for (let i = 1; i < n - 1; i++) S[i] = (S[i - 1] + S[i] * 2 + S[i + 1]) / 4; /* down a fall it goes in the middle: the water does not lie level from side to side there */ { const st = S.map((h, i) => Math.max(0, (S[Math.max(0, i - 1)] - S[Math.min(n - 1, i + 1)]) / 2)); for (let i = 0; i < n; i++) if (Math.max(st[i], st[Math.max(0, i - 1)], st[Math.min(n - 1, i + 1)]) > .4) W[i] = Math.min(W[i], 1.05); for (let i = 1; i < n; i++) W[i] = Math.min(W[i], W[i - 1] + .4); for (let i = n - 2; i >= 0; i--) W[i] = Math.min(W[i], W[i + 1] + .4); } for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), sl = (S[a] - S[b]) / (b - a); F.push(Math.max(1.2, Math.min(RAFT.max, RAFT.base + RAFT.fall * sl + .5 * Math.max(0, 2.2 - W[i])))); }
  const rd = (A, s) => { const u = Math.max(0, Math.min(n - 1.001, s)), i = u | 0; return A[i] + (A[i + 1] - A[i]) * (u - i); }, H = (i, k) => { let h = Math.imul(i + 11, 374761393) + Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const slope = (s) => (rd(S, s - .8) - rd(S, s + .8)) / 1.6, steep = (s) => slope(s) > .3;
  /* how it lies on the water: as steep as the water falls, and so high that no part of its stiff floor cuts the lip of a fall (step .25; reckoned once) */
  const tilt = (s) => Math.max(-RAFT.tip, Math.min(RAFT.tip, Math.atan2(rd(S, s + .8) - rd(S, s - .8), 1.6))), rest = []; for (let i = 0; i <= L * 4; i++) { const u = i / 4, p = tilt(u), c = Math.cos(p), n = Math.sin(p); K.at(u, q); const x = q.x, y = q.z, a = Math.cos(q.yaw), b = Math.sin(q.yaw), flat = Math.abs(p) < .2; let h = -1e9; for (let z = -1.1; z <= 1.11; z += .22) for (const d of [-.95, 0, .95]) h = Math.max(h, o.level(x + a * d + b * z * c, (y - b * d + a * z * c) / RIDE_ZS) - z * n); rest.push(flat ? Math.max(rd(S, u), h - .06) : h - .04); } for (let i = 1; i < rest.length - 1; i++) rest[i] = Math.max(rest[i], (rest[i - 1] + rest[i + 1]) / 2 - .02);
  const at4 = (A, s) => { const u = Math.max(0, Math.min(A.length - 1.001, s * 4)), i = u | 0; return A[i] + (A[i + 1] - A[i]) * (u - i); };
  // rocks: always with a way past them on one side or the other
  const rocks = []; if (o.rocks) for (const r of o.rocks) { const m = K.near(r[0], r[1] * RIDE_ZS); rocks.push({ s: m.s, lat: m.side, r: r[2] || .5 }); } else for (let s = s0 + 8, i = 0; s < s1 - 5; i++) { if (steep(s - 3.5) || steep(s) || steep(s + 2)) { s += 1.5; continue; } const w = rd(W, s), r = Math.min(.62, .3 + H(i, 1) * .34), room = w * 2 - RAFT.r * 2 - .5; if (room > r * 2 + .2) { const side = H(i, 2) < .5 ? -1 : 1, lat = side * Math.max(0, Math.min(w - r * .6, (.12 + H(i, 3) * .75) * w)); rocks.push({ s, lat, r }); } s += 4.4 + H(i, 4) * 3.6; }
  let par = 0; for (let s = s0; s < s1; s++) par += 1 / (rd(F, s) * 1.02); par = Math.round(par + 3); const T0 = () => R.go ? R.go.t0 : 0, best = () => { const G = _gdfG(); return G && G.seen ? parseInt(G.seen['rd.t.' + o.id], 10) || 0 : 0; };
  const key = 'rf.' + o.id, S36 = (v, m, a) => _ride36(v * m + a), FLOOR = [[-.52, .52, -.94, .94, .1, { open: 1 }], [-.52, .52, .38, .66, .34, { open: 1 }], [-.52, .52, -.64, -.36, .34, { open: 1 }]];
  /** Where it is, said by one for all. */
  const say = (g) => { coSet(key, 1, { v: [S36(g.t0, 10, 0), S36(gardenRideClock() - g.t0, 20, 400), S36(g.s, 50, 0), S36(g.lat, 50, 2000), S36(g.v, 50, 0), S36(g.vl, 50, 2000), S36(g.spin, 100, 2000)].join('-') + (g.done ? '-' + _ride36((g.end - g.t0) * 10) : ''), ttl: 9 }); };
  const read = (v, T) => { const m = String(v).split('-').map(x => parseInt(x, 36)); if (m.length < 7 || !m.every(Number.isFinite)) return null; const lim = (x, a) => Math.max(-a, Math.min(a, x)), g = { t0: m[0] / 10, s: Math.min(L, m[2] / 50), lat: lim(m[3] / 50 - 40, 6), v: Math.min(9, m[4] / 50), vl: lim(m[5] / 50 - 40, 9), spin: lim(m[6] / 100 - 20, 3) }, old = lim(T - g.t0 - m[1] / 20 + 20, 1.5); if (Math.abs(g.t0 - T) > 400) return null; if (m[7] != null) { g.done = 1; g.end = g.t0 + m[7] / 10; } else if (old > 0 && T > g.t0) { g.s = Math.min(L, g.s + g.v * old); g.lat += g.vl * Math.min(old, .3); } return g; };   // (where it has got to since that was said)
  /** What the others' word says of it: a run nobody here knew of, or a little further on than it is here. */
  const hear = (T, boss) => { const r = coGet(key), g = R.go; if (!r || r === R.word) return; const q = read(r.v, T); if (!q || q.t0 <= (R.ended || 0) + .5) { R.word = r; return; } if (!g || !boss && Math.abs(g.t0 - q.t0) > .3) { R.word = r; R.go = q; return; } R.word = r; if (boss) return; g.t0 = q.t0; g.ts = q.s; g.tl = q.lat; if (!g.done) { if (q.v < g.v * .62 && g.v > 1.4) R.bumps.push(Math.min(1, (g.v - q.v) * .3)); g.v = q.v; g.vl = q.vl; g.spin = q.spin; if (q.done) { g.done = 1; g.end = q.end; } } };
  /** Down: what it was worth, for everybody aboard, wherever on it they are. */
  const down = (g, O) => { const t = Math.max(1, Math.round((g.end - g.t0) * 10)), b = best(), rec = !b || t < b, G = _gdfG(), win = t <= par * 10, c = win ? 24 : 12, paid = _gdfPayDay('raft.' + (win ? 'par' : 'run'), c, 3); if (rec && G && G.seen) G.seen['rd.t.' + o.id] = String(t).padStart(5, '0'); gardenToast(`Down in ${(t / 10).toFixed(1)} seconds${rec && b ? ', your best' : ''}${win ? ', inside the boatman\'s ' + par : ''}.${paid ? ` +${c} coins.` : ''}`, { icon: 'waves' }); try { gardenSfx(win ? 'cheer' : 'level'); _gdSave(); } catch (e) { /* quiet */ } O.paid = 1; };
  const R = {
    id: o.id, kind: 'raft', name: o.name, Name: o.name[0].toUpperCase() + o.name.slice(1), icon: 'waves', cars: 1, parts: [{ seats: 'raft', n: 4, hx: .75, hz: 1.05 }], stops: [{ id: 'start', name: 'The landing', x: o.start.x, z: o.start.z }, { id: 'end', name: 'The end of the rapids', x: o.end.x, z: o.end.z }], reach: 2.6, wait: 0, step: .5, go: null, track: K, rocks, par, bumps: [], wide: (s) => rd(W, s), level: (s) => rd(S, s), flow: (s) => rd(F, s), s0, s1,
    place(c, p, T, q) { const g = R.go, s = g ? g.s : s0, lat = g ? g.lat : o.moor || 0; q = q || {}; K.at(s, q); const c0 = Math.cos(q.yaw), n0 = Math.sin(q.yaw), f = rd(F, s), t = gardenRideClock(), k = typeof gardenMotionOn === 'function' && !gardenMotionOn() ? 0 : Math.min(1, f / 5), tp = tilt(s); q.x += c0 * lat; q.z -= n0 * lat; q.y = at4(rest, s) + Math.sin(t * 5.3 + s) * .035 * k + Math.sin(t * 2.1) * .012; q.pitch = tp + Math.sin(t * 4.1 + s * .7) * .07 * k; q.roll = (g ? -g.vl * .07 : 0) + Math.sin(t * 3.3 + s) * .05 * k; q.yaw += g && g.tw || 0; return q; },
    state(c, T, q) { const g = R.go; q.dir = 1; q.next = 1; q.v = g ? g.v : 0; if (!g || T < g.t0) { q.stop = 0; q.left = g ? g.t0 - T : 1e6; q.stood = 9; q.togo = 0; } else if (g.done) { q.stop = 1; q.left = 1e6; q.stood = 2; q.togo = 0; } else { q.stop = -1; q.left = 0; q.stood = 0; q.togo = (s1 - g.s) / Math.max(1, rd(F, g.s)); } return q; },
    due: () => (R.go && gardenRideClock() > R.go.t0 ? 60 : 0), shut: () => !!(R.go && gardenRideClock() > R.go.t0), words: () => (R.go ? 'Climb in too, it is about to go' : 'Go down the rapids'), sit: 'Take a paddle', solid: 1, pad: {},
    // you walk about in it, sit down to a paddle, and jump over its side into the river whenever you like; while it lies at a bank there is a plank (o.gang)
    floor: [{ rects: FLOOR, hull: [.88, 1.3], side: (z) => (Math.abs(z) < .8 ? .88 : Math.max(.2, .88 - (Math.abs(z) - .8) * 1.1)), top: .55, extra: (r, c, T, g) => (o.gang && R.moored(T) ? o.gang.rect(R.lies(T), g) : null) }],
    /** It lies still at the landing, or below. */
    moored: (T) => { const g = R.go; return !g || T < g.t0 - .6 || !!g.done && g.v < .12; },
    lies: (T) => { const g = R.go, q = R.mo || (R.mo = {}); q.stop = g && g.done ? 1 : 0; q.stood = g && g.done ? T - g.end : 9; q.left = g && !g.done ? g.t0 - T : 9; return q; },
    own: {
      on() { if (!R.go) { R.go = { t0: gardenRideClock() + RAFT.wait, s: s0, lat: o.moor || 0, v: 0, vl: 0, spin: 0 }; say(R.go); } }, off() { },
      /** While you have a paddle the keys you walk with are the paddle's: up from it with a jump, or with the button. */
      steers: () => { const g = R.go; return !!g && !g.done; },
      frame(O) { const T = gardenRideClock(), g = R.go, on = !!g && T > g.t0 && !g.done, st = on ? _rideKey('left') - _rideKey('right') : 0, pd = on ? _rideKey('up') - _rideKey('down') : 0; if (st !== O.st || pd !== O.pd) { O.st = st; O.pd = pd; _rideSay(); } },
      wire: (O) => `${(O.st || 0) + 1}${(O.pd || 0) + 1}`,
      hear(d) { R.pad[d.seat] = [Math.max(-1, Math.min(1, (+d.more[0] || 0) - 1)), Math.max(-1, Math.min(1, (+d.more[1] || 0) - 1))]; },
      tick(dt) {
        const T = gardenRideClock(), all = _rideAboard(R), boss = _rideBoss(all); if (all.length) hear(T, boss); const g = R.go; if (!g) return; if (!all.length) { if ((g.gone = (g.gone || 0) + dt) > 2.5) { R.ended = Math.max(R.ended || 0, g.t0); R.go = null; } return; } g.gone = 0; { const to = T < g.t0 ? 0 : Math.atan2(g.vl, Math.max(1.6, g.v)) * .7 + (g.spin || 0); g.tw = (g.tw || 0) + (to - (g.tw || 0)) * (1 - Math.exp(-dt * 7)); }   /* (its nose comes round, never within one picture) */
        if (boss && (g.sayT = (g.sayT || 0) - dt) <= 0) { g.sayT = g.done || T < g.t0 ? 2 : .4; say(g); } if (T < g.t0) return; const C = all.filter(q => q.seat < 99), O = _ride.on && _ride.on.R === R ? _ride.on : gardenFloorOn() && gardenFloorOn().R === R ? gardenFloorOn() : null; if (g.done && !g.told) { g.told = 1; if (O) down(g, O); if (boss) g.sayT = 0; }
        if (g.done) { g.v *= Math.exp(-dt * 1.6); g.vl *= Math.exp(-dt * 2); g.s = Math.min(L - .6, g.s + g.v * dt); if (!boss && g.ts != null) { const k = 1 - Math.exp(-dt * 3); g.ts = Math.min(L - .6, g.ts + g.v * dt); g.s += (g.ts - g.s) * k; g.lat += (g.tl - g.lat) * k; } g.spin *= Math.exp(-dt); return; }
        let st = 0, pd = 0; for (const q of C) { const b = q.me ? [_ride.on.st || 0, _ride.on.pd || 0] : R.pad[q.seat] || [0, 0]; st += b[0]; pd += b[1]; } const m = Math.max(1, C.length * .6); st = Math.max(-1.25, Math.min(1.25, st / m)); pd = Math.max(-1, Math.min(1, pd / m)); g.st = st;
        if (!boss && g.ts != null) { const s0 = g.ts, l0 = g.tl;   // (somebody else says where it is: along the water as they last had it, and softly to there. Rocks are met on one page only, or the two would fall out over every one of them)
          for (let left = dt; left > 0; left -= .02) { const h = Math.min(.02, left), w = Math.max(0, rd(W, g.ts) - RAFT.r); g.v += (rd(F, g.ts) + pd * RAFT.paddle - g.v) * (1 - Math.exp(-h * 1.5)); g.vl += (st * RAFT.side - g.vl * 1.7) * h; g.ts = Math.min(L - .6, g.ts + g.v * h); g.tl = Math.max(-w, Math.min(w, g.tl + g.vl * h)); g.spin *= Math.exp(-h * 1.3); }
          g.s += g.ts - s0; g.lat += g.tl - l0; const e = g.ts - g.s, k = 1 - Math.exp(-dt * 7); g.s = Math.abs(e) > 5 ? g.ts : g.s + e * k; g.lat += (g.tl - g.lat) * k; if (g.s > s1 + .5 && (g.late = (g.late || 0) + dt) > 4) { g.done = 1; g.end = T; } return;   /* (the one who speaks for it says when it is down; if that word never comes, it is down all the same) */
        }
        for (let left = dt; left > 0; left -= .02) {
          const h = Math.min(.02, left), f = rd(F, g.s) + pd * RAFT.paddle, a = K.at(g.s - 1, q).yaw, b = K.at(g.s + 1, q).yaw, bend = Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 2, w = rd(W, g.s) - RAFT.r; g.v += (f - g.v) * (1 - Math.exp(-h * 1.5)); g.vl += (st * RAFT.side - bend * g.v * g.v * .55 - g.vl * 1.7) * h; g.s += g.v * h; g.lat += g.vl * h; g.spin *= Math.exp(-h * 1.3); let hit = 0;
          if (Math.abs(g.lat) > w) { const sd = Math.sign(g.lat); if (g.vl * sd > .5) hit = Math.abs(g.vl) * .35; g.lat = sd * Math.max(0, w); if (g.vl * sd > 0) g.vl *= -.35; g.v *= 1 - h * 1.1; }
          for (const r of rocks) { const ds = r.s - g.s, dl = g.lat - r.lat, R2 = r.r + RAFT.r * .92; if (Math.abs(ds) > R2 || ds * ds + dl * dl > R2 * R2) { if (g.rk === r && ds < 0) g.rk = null; continue; } if (g.rk !== r) { g.rk = r; g.rkT = 0; } if ((g.rkT += h) > 1) { g.v = Math.max(g.v, 1.2); continue; } /* (held for a second: the water lifts it over; it always comes down) */ const near = dl === 0 ? (r.lat > 0 ? -1 : 1) : Math.sign(dl), sd = w - near * r.lat > R2 * .8 ? near : -near /* (no gap on that side: off to the other) */, D = Math.hypot(ds, dl) || .01; if (ds > 0 && g.v > 1.4 && Math.abs(ds) > Math.abs(dl) * .6) { hit = Math.max(hit, g.v * .28); g.v *= .3; g.spin += sd * .55; } g.vl += sd * h * 26; g.lat += sd * (R2 - D) * .3; if (ds > 0) g.s -= (R2 - D) * .3; }
          { const f1 = slope(g.s); if (f1 > .7) g.fall = 1; else if (g.fall && f1 < .3) { g.fall = 0; hit = Math.max(hit, 1); g.hitT = 0; R.bumps.push(1); g.v *= .62; } }   // (over a fall and into the pool under it)
          if (hit > .18 && T - (g.hitT || 0) > .45) { g.hitT = T; g.sayT = 0; R.bumps.push(Math.min(1, hit)); }
        }
        if (g.s >= s1 && !g.done) { g.done = 1; g.end = T; }
      },
      hud(O) { const g = R.go, T = gardenRideClock(), sat = _ride.on === O, off = sat ? 'Get up' : '', keys = sat ? [['left', 'Left', 'Paddle left'], ['right', 'Right', 'Paddle right']] : null, b = best(), w = b ? Math.min(b / 10, par) : par; if (!g) return { a: R.Name, b: 'Sit down to a paddle to set off', off, keys }; return { a: R.Name, b: T < g.t0 ? `Off in ${_rideClock(g.t0 - T)}. ${w} seconds to beat` : `${((g.done ? g.end : T) - g.t0).toFixed(1)} seconds. ${w} to beat`, off, keys }; },
    },
  }; void T0; return gardenRideAdd(R);
}
