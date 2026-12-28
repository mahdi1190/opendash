/* ============================================================
   LANTERN RUN, on the basin of a frozen fountain (boards and roller skates in the other seasons): paper lanterns light up on the ice, you glide through them.
   One after another within three seconds counts double, three times, four times; taken in a spin it counts twice more; hand in hand everybody in the chain is paid.
   Your own page moves your own skater; the host's page moves the villagers, lights the lanterns and keeps the score.
     VSK        the ice, in the hall's units: an oval ax by az round (0, cz), the fountain r in its middle
     R.st       { t (s left), p: per seat { x, z, vx, vz, sp (spinning till), dn (sitting on the ice till), h (whose hand, -1), c (in a row), ca (s left of that) }, L: [{ n, x, z, k (1, 3 gold), at, end }], ev: { n, s, v, x, z } the last one taken }
   ============================================================ */
const VSK = Object.freeze({ ax: 5.7, az: 3.05, cz: -4.35, r: .78, body: .2, take: .5, acc: 5.4, top: 4.1, spin: 900, sit: 1300, row: 3, hold: .66 });
const _vskGap = (x, z) => 1 - Math.hypot(x / (VSK.ax - VSK.body), (z - VSK.cz) / (VSK.az - VSK.body));
/** One skater, dt on: wx, wz where they push (0..1). Returns how hard they met the boards or the stone. */
function vnSkate(p, wx, wz, dt, now) {
  if (now < p.dn) { wx = wz = 0; p.vx *= Math.exp(-dt * 2.6); p.vz *= Math.exp(-dt * 2.6); } const w = Math.hypot(wx, wz), spin = now < p.sp; if (w > 1) { wx /= w; wz /= w; }
  if (w > .05) { const k = spin ? .25 : 1; p.vx += wx * VSK.acc * k * dt; p.vz += wz * VSK.acc * k * dt; const n = Math.min(1, w) || 1, ux = wx / Math.max(w, 1e-6), uz = wz / Math.max(w, 1e-6), a = p.vx * ux + p.vz * uz, bx = p.vx - ux * a, bz = p.vz - uz * a, e = Math.exp(-dt * 1.7 * n); p.vx = ux * a + bx * e; p.vz = uz * a + bz * e; }
  const v = Math.hypot(p.vx, p.vz), dr = Math.exp(-dt * (.32 + Math.max(0, v - VSK.top) * 2.2)); p.vx *= dr; p.vz *= dr; p.x += p.vx * dt; p.z += p.vz * dt; let hit = 0; const out = (nx, nz) => { const q = p.vx * nx + p.vz * nz; if (q < 0) { hit = Math.max(hit, -q); p.vx -= nx * q * 1.4; p.vz -= nz * q * 1.4; } };
  const g = _vskGap(p.x, p.z); if (g < 0) { let nx = -p.x / (VSK.ax * VSK.ax), nz = -(p.z - VSK.cz) / (VSK.az * VSK.az); const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n; const s = 1 / (1 - g); p.x *= s; p.z = VSK.cz + (p.z - VSK.cz) * s; out(nx, nz); }
  const d = Math.hypot(p.x, p.z - VSK.cz), R = VSK.r + VSK.body; if (d < R) { const nx = d ? p.x / d : 1, nz = d ? (p.z - VSK.cz) / d : 0; p.x = nx * R; p.z = VSK.cz + nz * R; out(nx, nz); } return hit;
}
/** Everybody who is in one chain with s. */
function vnChain(S, s) { const set = new Set([s]); let more = true; while (more) { more = false; S.p.forEach((p, n) => { if (p.h >= 0 && set.has(n) !== set.has(p.h)) { set.add(n); set.add(p.h); more = true; } }); } return [...set]; }
const _vskHome = (N, n) => { const a = Math.PI / 2 + (n - (N - 1) / 2) * .5; return { x: Math.cos(a) * 3.0, z: VSK.cz + Math.sin(a) * 1.9 }; };
const _vskOne = (N, n) => Object.assign({ vx: 0, vz: 0, sp: 0, dn: 0, h: -1, c: 0, ca: 0 }, _vskHome(N, n));
const _vskNew = (R) => ({ t: R.u, p: R.seats.map((s, n) => _vskOne(R.seats.length, n)), L: [], ln: 0, gold: 9, ev: { n: 0, s: 0, v: 0, x: 0, z: 0 } });
/** Held hands: whoever holds is drawn along behind the one they hold. */
function _vskPull(S, n, dt) { const p = S.p[n], q = S.p[p.h]; if (!q) return; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1, k = (d - VSK.hold) * 16, vx = q.vx - p.vx, vz = q.vz - p.vz; p.vx += (dx / d * k + vx * 3.2) * dt; p.vz += (dz / d * k + vz * 3.2) * dt; }
function _vskLamp(R) {
  const S = R.st, r = Math.random; for (let i = 0; i < 30; i++) { const a = r() * 6.283, k = .35 + Math.sqrt(r()) * .5, x = Math.cos(a) * VSK.ax * k, z = VSK.cz + Math.sin(a) * VSK.az * k; if (Math.hypot(x, z - VSK.cz) < 1.35 || S.L.some(q => Math.hypot(q.x - x, q.z - z) < 1.15) || S.p.some(q => Math.hypot(q.x - x, q.z - z) < 1.0)) continue; return { x, z }; } return null;
}
/** The host: this lantern is s's. */
function _vskTake(R, s, L, spin) {
  const S = R.st, p = S.p[s]; S.L = S.L.filter(q => q !== L); p.c = p.ca > 0 ? Math.min(4, p.c + 1) : 1; p.ca = VSK.row; const C = vnChain(S, s), v = L.k * p.c * (spin ? 2 : 1) + (C.length > 1 ? 1 : 0); for (const n of C) { R.seats[n].sc += v; if (n !== s) { S.p[n].c = Math.max(S.p[n].c, p.c); S.p[n].ca = VSK.row; } }
  S.ev = { n: (S.ev.n + 1) % 30000, s, v, x: L.x, z: L.z }; _vskHeard(R, S.ev); vnDirty(R);
}
function _vskHeard(R, e) { R.pop = { at: _vnNow(), s: e.s, v: e.v, x: e.x, z: e.z }; if (vnHere(R)) gardenSfx('vnlantern', { k: Math.min(4, R.st.p[e.s] ? R.st.p[e.s].c : 1), g: e.v >= 6 ? 1 : 0, q: vnMe(R) === e.s ? 1 : .45 }); }
/** A villager's push: to the lantern that is nearest to where they are already going, round the fountain, not into it. */
function _vskWant(R, n, now) {
  const S = R.st, p = S.p[n], m = R.mind[n] || (R.mind[n] = { t: null, at: 0 }); if (!S.L.includes(m.t) || now > m.at) { let b = null, bd = 1e9; for (const L of S.L) { const d = Math.hypot(L.x - p.x - p.vx * .5, L.z - p.z - p.vz * .5) / (L.k > 1 ? 1.8 : 1) + Math.random() * 1.6; if (d < bd) { bd = d; b = L; } } m.t = b; m.at = now + 2200; } const L = m.t; if (!L) return [Math.cos(now / 2600 + n) * .4, Math.sin(now / 2600 + n) * .3];
  let X = L.x, Z = L.z; const dx = X - p.x, dz = Z - p.z, d = Math.hypot(dx, dz) || 1, u = Math.max(0, Math.min(1, -(p.x * dx + (p.z - VSK.cz) * dz) / (d * d))), cx = p.x + dx * u, cz = p.z + dz * u - VSK.cz, c = Math.hypot(cx, cz); if (c < 1.15 && u > 0 && u < 1) { const k = c > .01 ? 1.55 / c : 0; X = k ? cx * k : 0; Z = VSK.cz + (k ? cz * k : 1.55); }
  const ax = X - p.x, az = Z - p.z, a = Math.hypot(ax, az) || 1, v = 2.1 + (R.sk[n] || .5) * 1.1, wx = ax / a * v - p.vx, wz = az / a * v - p.vz, q = Math.hypot(wx, wz) || 1, k = Math.min(1, q * .8) * .8; return [wx / q * k, wz / q * k];
}
/** Everything that glides, up to now. */
function _vskRun(R, wish) {
  const S = R.st, now = _vnNow(), dt = Math.min(.09, (now - (R.ran || now)) / 1000); R.ran = now; if (dt <= 0) return; const me = vnMe(R), host = !R.guest; S.t = Math.max(0, S.t - dt); S.p.forEach((p, n) => {
    p.ca = Math.max(0, p.ca - dt); if (p.ca <= 0) p.c = 0; if (n === me) { if (wish) { const v0 = Math.hypot(p.vx, p.vz); if (p.h >= 0) _vskPull(S, n, dt); const hit = vnSkate(p, wish[0], wish[1], dt, now); if (hit > 1.1 && vnHere(R)) gardenSfx('vnboard', { k: Math.min(.8, hit / 5) }); if (hit > 3.3 && now > p.dn) { p.dn = now + VSK.sit; p.sp = 0; p.fall = 1; if (vnHere(R)) gardenSfx('vnflop'); } void v0; } return; }
    if (host && R.seats[n].w < 0) { if (p.h >= 0) _vskPull(S, n, dt); const w = _vskWant(R, n, now), hit = vnSkate(p, w[0], w[1], dt, now); if (hit > 2.7 && now > p.dn) { p.dn = now + VSK.sit; vnDirty(R); } if (now > p.dn && now > p.sp + 3500 && p.c > 1 && Math.random() < dt * .22) { p.sp = now + VSK.spin; vnDirty(R); } } else { p.x += p.vx * dt; p.z += p.vz * dt; }
  });
  for (let i = 0; i < S.p.length; i++) for (let j = i + 1; j < S.p.length; j++) { const a = S.p[i], b = S.p[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > .44 || d < .001) continue; const k = (.44 - d) / d * .5; for (const [q, n, s] of [[a, i, -1], [b, j, 1]]) if (n === me || host && R.seats[n].w < 0) { q.x += dx * k * s; q.z += dz * k * s; q.vx += dx / d * s * .25; q.vz += dz / d * s * .25; } }
}
const _vskPack = (p, now) => (now < p.sp ? 1 : 0) + (now < p.dn ? 2 : 0) + (p.h + 1) * 4 + p.c * 32;
vnAdd('skate', {
  setup(R) { R.st = _vskNew(R); R.mind = []; R.sk = R.seats.map((q, n) => .25 + (gardenHash('sk' + vnFolkId(R, n)) % 7) * .1); }, blank: (R) => _vskNew(R),
  state(R) { const S = R.st, m = 1000, now = _vnNow(), e = S.ev; return [S.t * 100, e.n, e.s, e.v, e.x * m, e.z * m, S.p.length, ...S.p.flatMap(p => [p.x * m, p.z * m, p.vx * m, p.vz * m, _vskPack(p, now), p.ca * 100]), ...S.L.flatMap(L => [L.n * 4 + L.k, L.x * m, L.z * m])]; },
  read(R, b) {
    const S = R.st, m = 1000, me = vnMe(R), now = _vnNow(), N = b[6]; S.t = b[0] / 100; const e = { n: b[1], s: b[2], v: b[3], x: b[4] / m, z: b[5] / m }; for (let n = 0; n < N; n++) { const i = 7 + n * 6, p = S.p[n] || (S.p[n] = _vskOne(N, n)), f = b[i + 4]; p.h = (f >> 2 & 7) - 1; p.c = f >> 5; p.ca = b[i + 5] / 100; if (n === me) continue; const X = b[i] / m, Z = b[i + 1] / m, k = Math.hypot(p.x - X, p.z - Z) > 1.4 ? 1 : .4; p.x += (X - p.x) * k; p.z += (Z - p.z) * k; p.vx = b[i + 2] / m; p.vz = b[i + 3] / m; p.sp = f & 1 ? Math.max(p.sp, now + 200) : 0; p.dn = f & 2 ? Math.max(p.dn, now + 200) : 0; }
    S.p.length = N; const old = S.L; S.L = []; for (let i = 7 + N * 6; i + 2 < b.length; i += 3) { const n = b[i] >> 2, q = old.find(o => o.n === n); S.L.push(q || { n, k: b[i] & 3, x: b[i + 1] / m, z: b[i + 2] / m, at: now }); } if (S.ev.n !== e.n) { S.ev = e; if (R.born < now - 1200) _vskHeard(R, e); }
  },
  act(R, s, k, a) {
    const S = R.st, p = S.p[s], now = _vnNow(); if (!p) return null; if (k === 'at') { p.x = a[0] / 1000; p.z = a[1] / 1000; p.vx = clamp0(a[2] / 1000, -6, 6); p.vz = clamp0(a[3] / 1000, -6, 6); p.sp = a[4] & 1 ? Math.max(p.sp, now + 220) : 0; p.dn = a[4] & 2 ? Math.max(p.dn, now + 220) : 0; return { now: 1, quiet: 1 }; }
    if (k === 'take') { const L = S.L.find(q => q.n === a[0]); if (!L || Math.hypot(L.x - p.x, L.z - p.z) > 1.7) return null; _vskTake(R, s, L, a[1]); return { now: 1 }; }
    if (k === 'hand') { if (p.h >= 0) { p.h = -1; return { now: 1 }; } const C = new Set(S.p.map((q, n) => n).filter(n => { let i = n, g = 0; while (i >= 0 && g++ < 9) { if (i === s) return true; i = S.p[i].h; } return false; })); let b = -1, bd = 1.7; S.p.forEach((q, n) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!C.has(n) && d < bd) { bd = d; b = n; } }); if (b < 0) return null; p.h = b; return { now: 1 }; } return null;
  },
  tick(R, dt) {
    const S = R.st, now = _vnNow(); _vskRun(R, null); const want = 4 + Math.ceil(R.seats.length / 2); if (S.L.filter(L => L.k === 1).length < want && now > (R.lampAt || 0)) { const q = _vskLamp(R); R.lampAt = now + 260; if (q) { S.L.push({ n: S.ln = (S.ln + 1) % 8000, x: q.x, z: q.z, k: 1, at: now }); vnDirty(R); } }
    S.gold -= dt; if (S.gold <= 0) { S.gold = 11 + Math.random() * 5; const q = _vskLamp(R); if (q) { S.L.push({ n: S.ln = (S.ln + 1) % 8000, x: q.x, z: q.z, k: 3, at: now, end: now + 6500 }); vnDirty(R); if (vnHere(R)) gardenSfx('vngoldlamp'); } } if (S.L.some(L => L.end && now > L.end)) { S.L = S.L.filter(L => !L.end || now <= L.end); vnDirty(R); }
    S.p.forEach((p, n) => { if (p.h >= 0 && (Math.hypot(S.p[p.h].x - p.x, S.p[p.h].z - p.z) > 2.6 || now < p.dn || now < S.p[p.h].dn)) { p.h = -1; vnDirty(R); } if (R.seats[n].w < 0 && now > p.dn) { const L = S.L.find(q => Math.hypot(q.x - p.x, q.z - p.z) < VSK.take); if (L) _vskTake(R, n, L, now < p.sp); } });
    if (S.t <= 0) { if (vnHere(R)) gardenSfx('vnwhistle'); vnEnd(R); return; } if (now - (R.told || 0) > 135) { R.told = now; vnDirty(R); }
  },
  frame(R, me, dt) {
    if (R.ph !== 'play' || !R.st || me < 0) return; const w = [(vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), (vnHeld('ArrowDown', 's') ? 1 : 0) - (vnHeld('ArrowUp', 'w') ? 1 : 0)]; _vskMine(R, me, w); void dt;
  },
  chip: (R, n) => `${R.seats[n].sc}${R.st && R.st.p[n] && R.st.p[n].c > 1 ? ' x' + R.st.p[n].c : ''}`,
  hud(R, me) { const S = R.st, p = S.p[me] || {}, t = Math.ceil(S.t), near = S.p.some((q, n) => n !== me && Math.hypot(q.x - p.x, q.z - p.z) < 1.6), now = _vnNow(), say = now < p.dn ? 'Sitting down is also a figure.' : p.c > 1 ? `${p.c} in a row: the next counts ${Math.min(4, p.c + 1)} times.` : S.L.some(L => L.k > 1) ? 'A gold one!' : ''; return { say: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}${say ? '   ' + say : ''}`, keys: [['WASD', 'skate'], ['Space', 'spin: counts twice']].concat(p.h >= 0 ? [['Click', 'let go']] : near ? [['Click', 'take their hand']] : []) }; },
  key(R, me, k, down, rep) { if (k === 'e') { if (down && !rep) vnAct(R.i, 'hand', []); return true; } if (k !== 'Space' && k !== 'Enter') return false; const p = R.st.p[me], now = _vnNow(); if (down && !rep && p && now > p.sp + 350 && now > p.dn) { p.sp = now + VSK.spin; gardenSfx('swish', { k: .5 }); } return true; },
  mouse(R, me, t) { if (t !== 'down') return false; return this.key(R, me, (this.hud(R, me).keys || []).some(k => k[0] === 'Click') ? 'e' : 'Space', true, false); },   // (a hand to take or to let go comes before a spin)
  /* (for trying it out) skates like a villager */
  robot(R, s) { const S = R.st; if (!S || !S.p[s]) return; if (!R.mind) R.mind = []; if (!R.sk) R.sk = R.seats.map(() => .9); _vskMine(R, s, _vskWant(R, s, _vnNow())); if (Math.random() < .004) vnAct(R.i, 'hand', []); },
});
/** My own skater: pushed, moved, told to the host; and whatever lantern I run through I ask for. */
function _vskMine(R, me, w) {
  _vskRun(R, w); const S = R.st, p = S.p[me], now = _vnNow(); if (!p) return; if (now > p.dn) for (const L of S.L) if (Math.hypot(L.x - p.x, L.z - p.z) < VSK.take && now > (L.ask || 0)) { L.ask = now + 700; vnAct(R.i, 'take', [L.n, now < p.sp ? 1 : 0]); break; }
  if (R.guest && now - (R.told || 0) > 125) { R.told = now; vnAct(R.i, 'at', [p.x * 1000, p.z * 1000, p.vx * 1000, p.vz * 1000, (now < p.sp ? 1 : 0) + (now < p.dn ? 2 : 0)]); }
}
_gsSfx.vnlantern = (c, o, t, R, x) => { const f = [523, 659, 784, 1047][(x.k || 1) - 1], q = x.q || 1; _gsBell(c, o, t, f, .085 * q, .9, 0); _gsBell(c, o, t + .05, f * 1.5, .05 * q, .7, .1); if (x.g) _gsBell(c, o, t + .11, f * 2, .05 * q, 1.2, -.1); };
_gsSfx.vngoldlamp = (c, o, t) => { for (let i = 0; i < 4; i++) _gsBell(c, o, t + i * .09, [784, 988, 1175, 1568][i], .045, .9, (i - 1.5) * .15); };
_gsSfx.vnflop = (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 120, f2: 60, a: .002, d: .2, peak: .26, lp: 500 }); _gsHiss(c, o, t + .03, { type: 'lowpass', f: 1300, q: .6, a: .02, d: .4, peak: .07 }); };
vnHall('rink', { name: 'The Basin', w: 15, outdoor: true, bg: '#7f97a4', walk: { x0: -6.6, x1: 6.6, z0: -1.15, z1: -.35 }, units: [{ n: 1, g: 'skate', x: 0, z: -.95, tip: 'Put skates on' }], say: vnIcy() ? 'The Basin. Frozen since Tuesday, says the man with the drill.' : 'The Basin. Drained, boarded over, and louder than the council promised.', how: 'Go to the gap in the rail and click it. Hands may be held.',
  frame(S) { const R = vnRound('rink:1'); if (R && R.ph === 'play') { if (!S.tune) S.tune = _vnNow(); vnTune('rink', 0, S.tune, .75); } else { S.tune = 0; vnTune(''); } }, left() { vnTune(''); } });
