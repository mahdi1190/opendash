/* ============================================================
   THE REGATTA: rowing boats, two or three times round the island. You say where to go, and the oars go by themselves; a press just as the blades go in is a clean pull, and clean pulls
   in a row make you quick. A press at the wrong time is a crab. There are ducks, there are things that fell off other boats, and there is the swan.
   Your own page rows your own boat; the host's page rows the villagers and keeps the clock.
     VRG        the water, in the hall's units: an oval ax by az round (0, cz), the island ix by iz in its middle
     R.st       { t (seconds, below 0 before the horn), p: per seat { x, z, vx, vz, a (heading, 0 = away from +z), ph (0..1 of a stroke: 0 the blades go in, .5 they come out), k (how good this pull is), c (clean in a row), crab (till), q (how far round, radians), d (finished in, seconds; 0 not yet) } }
   What floats about is the same on every page: it is worked out from the race's own clock (vnAfloat).
   ============================================================ */
const VRG = Object.freeze({ ax: 15.2, az: 7.3, cz: -9.9, ix: 6.6, iz: 2.0, body: .62, beat: 1.05, win: .14, pull: 5.5, turn: 2.3, lead: 3.15, late: 22 });
const _vrgWrap = (d) => { while (d > Math.PI) d -= 6.2831853; while (d < -Math.PI) d += 6.2831853; return d; };
/** Where on the water: th round the island (PI / 2 is the start, in front), u from its shore (0) to the bank (1). */
const vnOnWater = (th, u) => ({ x: Math.cos(th) * (VRG.ix + (VRG.ax - VRG.ix) * u), z: VRG.cz + Math.sin(th) * (VRG.iz + (VRG.az - VRG.iz) * u) });
const _vrgTh = (x, z) => Math.atan2((z - VRG.cz) / (VRG.az * .5 + VRG.iz * .5), x / (VRG.ax * .5 + VRG.ix * .5));
/** Everything that floats about t seconds into the race: [{ k: 'cask' | 'duck' | 'swan', n, x, z, r, a (which way it swims) }]. */
function vnAfloat(t) {
  const L = []; for (let i = 0; i < 4; i++) { const p = vnOnWater([.35, -.95, -2.2, 2.55][i] + Math.sin(t * .13 + i) * .1, .5 + Math.sin(t * .29 + i * 2.1) * .3); L.push({ k: 'cask', n: i, x: p.x, z: p.z, r: .3, a: t * .2 + i }); }
  for (let i = 0; i < 5; i++) { const w = t / 9 - i * .055, f = ((w % 2) + 2) % 2, u = f < 1 ? f : 2 - f, p = vnOnWater(-1.5 + Math.sin(w * 3) * .03, .06 + u * .86); L.push({ k: 'duck', n: i, x: p.x, z: p.z, r: i ? .13 : .2, a: f < 1 ? Math.PI : 0 }); }
  { const s = Math.sin(t * .37), p = vnOnWater(-2.95 + s * .3, .56 + Math.sin(t * .51) * .22), q = vnOnWater(-2.95 + Math.sin(t * .37 + .04) * .3, .56 + Math.sin(t * .51 + .055) * .22); L.push({ k: 'swan', n: 0, x: p.x, z: p.z, r: .42, a: Math.atan2(q.x - p.x, q.z - p.z) }); } return L;
}
const _vrgOne = (N, n) => { const x = -1.5, z = VRG.cz + VRG.iz + .95 + (N > 1 ? n / (N - 1) : .5) * 3.4; return { x, z, vx: 0, vz: 0, a: Math.PI / 2, ph: 0, k: 1, nx: 0, c: 0, crab: 0, q: Math.PI / 2 - _vrgTh(x, z), th: _vrgTh(x, z), d: 0, duck: 0 }; };
const _vrgNew = (R) => ({ t: -VRG.lead, p: R.seats.map((s, n) => _vrgOne(R.seats.length, n)) });
/** A press: with the blades going in it is a clean pull; anywhere else it is a crab. Returns 1 clean, 0 a crab, -1 nothing. */
function vnPull(p, now) { if (now < p.crab) return -1; if (p.ph > 1 - VRG.win) { p.nx = 1; return 1; } if (p.ph < VRG.win) { if (p.k > 1) return -1; _vrgClean(p); return 1; } if (p.ph > .72) return -1; p.c = 0; p.k = .12; p.crab = now + 650; return 0; }
function _vrgClean(p) { p.c = Math.min(8, p.c + 1); p.k = 1.42 + p.c * .055; p.nx = 0; }
/** One boat, dt on: wx, wz where they want to go; s what floats about; more: how fresh the arms are (1). Returns { hit, by }. */
function vnRow(p, wx, wz, dt, now, L, more) {
  const w = Math.hypot(wx, wz), out = { hit: 0, by: '', dip: 0 }, sp = p.vx * Math.sin(p.a) + p.vz * Math.cos(p.a); if (w > .1) { const d = _vrgWrap(Math.atan2(wx, wz) - p.a), k = VRG.turn * (.62 + Math.min(1, Math.abs(sp) / 1.6) * .38); p.a = _vrgWrap(p.a + Math.max(-k * dt, Math.min(k * dt, d * (1 - Math.exp(-dt * 6))))); }
  const s = Math.sin(p.a), c = Math.cos(p.a); let f = sp, l = p.vx * c - p.vz * s;
  if (w > .1 && now >= p.crab) { const was = p.ph; p.ph += dt / VRG.beat; if (p.ph >= 1) { p.ph -= 1; if (p.nx) _vrgClean(p); else p.k = 1; out.dip = 1; } if (was < VRG.win && p.ph >= VRG.win && p.k <= 1) p.c = 0; if (p.ph < .5) f += VRG.pull * Math.sin(p.ph * 2 * Math.PI) * p.k * (more || 1) * dt; } else if (now >= p.crab && p.ph < .74) p.ph = Math.min(.74, p.ph + dt / VRG.beat);
  f -= (f * .5 + f * Math.abs(f) * .125) * dt * (now < p.crab ? 2.4 : 1); l *= Math.exp(-dt * 3.4); p.vx = s * f + c * l; p.vz = c * f - s * l; p.x += p.vx * dt; p.z += p.vz * dt;
  const push = (nx, nz, e) => { const q = p.vx * nx + p.vz * nz; if (q < 0) { out.hit = Math.max(out.hit, -q); p.vx -= nx * q * e; p.vz -= nz * q * e; } }, oval = (ax, az, side) => { const X = p.x / ax, Z = (p.z - VRG.cz) / az, r = Math.hypot(X, Z) || 1; if (side > 0 ? r <= 1 : r >= 1) return; p.x /= r; p.z = VRG.cz + (p.z - VRG.cz) / r; let nx = X / ax, nz = Z / az; const n = Math.hypot(nx, nz) || 1; push(-side * nx / n, -side * nz / n, 1.25); if (out.hit) out.by = side > 0 ? 'bank' : 'isle'; };
  oval(VRG.ax - VRG.body, VRG.az - VRG.body, 1); oval(VRG.ix + VRG.body, VRG.iz + VRG.body, -1);
  for (const o of L) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1, R = o.r + VRG.body * .8; if (d > R) continue; if (o.k === 'duck') { if (now > p.duck) { p.duck = now + 3000; p.vx *= .62; p.vz *= .62; out.by = 'duck'; } continue; } p.x = o.x + dx / d * R; p.z = o.z + dz / d * R; push(dx / d, dz / d, o.k === 'swan' ? 1.9 : 1.5); if (o.k === 'swan') { p.vx += dx / d * .9; p.vz += dz / d * .9; p.c = 0; } if (out.hit > .3 || o.k === 'swan') out.by = o.k; }
  const th = _vrgTh(p.x, p.z); p.q -= _vrgWrap(th - p.th); p.th = th; return out;
}
/** Where a villager points the bow: along the water, a bit further round, off what is in the way. */
function _vrgWant(R, n, L) {
  const p = R.st.p[n], lane = .3 + n * .13 + Math.sin(R.st.t * .21 + n * 2) * .1, q = vnOnWater(p.th - .42, lane); let x = q.x - p.x, z = q.z - p.z; const d = Math.hypot(x, z) || 1; x /= d; z /= d;
  for (const o of L.concat(R.st.p.filter(b => b !== p).map(b => ({ x: b.x, z: b.z, r: .5 })))) { const dx = o.x - p.x, dz = o.z - p.z, a = dx * x + dz * z; if (a < 0 || a > 2.9) continue; const s = dx * z - dz * x, r = o.r + 1.0; if (Math.abs(s) > r) continue; const k = (s > 0 ? -1 : 1) * (r - Math.abs(s)) * .55, tx = x + z * k, tz = z - x * k, m = Math.hypot(tx, tz) || 1; x = tx / m; z = tz / m; } return [x, z];
}
/** Everybody's boats, up to now. wish: where I want to go, when it is my own page's turn to row mine. */
function _vrgRun(R, wish) {
  const S = R.st, now = _vnNow(), dt = Math.min(.09, (now - (R.ran || now)) / 1000); R.ran = now; if (dt <= 0) return; const me = vnMe(R), host = !R.guest, was = S.t; S.t += dt;
  if (S.t < 0) { for (const p of S.p) { p.ph = ((S.t % 1) + 1) % 1; if (p.ph > .5 && p.ph < 1 - VRG.win) p.nx = 0; } if (Math.floor(was) !== Math.floor(S.t) && vnHere(R)) gardenSfx('vnwood', { k: .8 }); return; } if (was < 0) { for (const p of S.p) { p.ph = 0; if (p.nx) _vrgClean(p); } if (vnHere(R)) gardenSfx('vnhorn'); }
  const L = vnAfloat(S.t), first = Math.max(...S.p.map((p, n) => (R.seats[n].w >= 0 ? p.q : -9))); S.p.forEach((p, n) => {
    let o = null; const slip = S.p.some(b => b !== p && Math.hypot(b.x - p.x, b.z - p.z) < 2.6 && (b.x - p.x) * Math.sin(p.a) + (b.z - p.z) * Math.cos(p.a) > .8) ? 1.07 : 1;
    if (n === me) { if (!wish) return; const c0 = p.c; o = vnRow(p, p.d ? 0 : wish[0], p.d ? 0 : wish[1], dt, now, L, slip); if (o.by) _vrgOuch(R, p, o); if (o.dip && vnHere(R)) gardenSfx('vnoar', { k: p.k > 1 ? 1 : .5, c: p.c }); void c0; return; }
    if (host && R.seats[n].w < 0) { const w = p.d ? [0, 0] : _vrgWant(R, n, L), gap = p.q - first, sk = (R.sk || [])[n] || .5; o = vnRow(p, w[0], w[1], dt, now, L, slip * (.9 + sk * .1 - Math.max(-.1, Math.min(.12, gap * .06)))); if (o.dip && Math.random() < .28 + sk * .5) p.nx = 1; if (!p.nx && o.dip && Math.random() < .03) { p.crab = now + 650; p.c = 0; vnDirty(R); } if (o.by === 'swan' && vnHere(R)) gardenSfx('vnswan', { k: .4 }); return; }
    p.x += p.vx * dt; p.z += p.vz * dt; if (Math.hypot(p.vx, p.vz) > .5) p.ph = (p.ph + dt / VRG.beat) % 1;
  });
  for (let i = 0; i < S.p.length; i++) for (let j = i + 1; j < S.p.length; j++) { const a = S.p[i], b = S.p[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 1.15 || d < .001) continue; const k = (1.15 - d) / d * .5, v = (b.vx - a.vx) * dx / d + (b.vz - a.vz) * dz / d; for (const [q, n, s] of [[a, i, -1], [b, j, 1]]) if (n === me || host && R.seats[n].w < 0) { q.x += dx * k * s; q.z += dz * k * s; if (v < 0) { q.vx -= dx / d * v * s * .6; q.vz -= dz / d * v * s * .6; } if (n === me && v < -.7 && now > (R.knock || 0) && vnHere(R)) { R.knock = now + 500; gardenSfx('vnboard', { k: .6 }); } } }
}
function _vrgOuch(R, p, o) { const now = _vnNow(); if (now < (R.ouch || 0)) return; R.ouch = now + 700; R.said = { at: now, by: o.by }; if (!vnHere(R)) return; if (o.by === 'duck') gardenSfx('vnducks'); else if (o.by === 'swan') gardenSfx('vnswan', { k: 1 }); else if (o.hit > .5) gardenSfx('vnboard', { k: Math.min(.9, o.hit / 2.6) }); }
/** Laps done, and who is in front of whom now. */
const vnLap = (R, p) => Math.max(1, Math.min(R.u, Math.floor(p.q / 6.2831853) + 1));
function _vrgPlaces(R) { const S = R.st; if (!S) return R.seats.map(() => 0); const v = (p) => (p ? (p.d ? 1e6 - p.d : p.q) : -1e6); return R.seats.map((s, n) => S.p.filter((q) => v(q) > v(S.p[n]) + 1e-6).length); }
const _VRG_SAID = { duck: 'The ducks have noted your number.', swan: 'The swan was here first. The swan is always here first.', bank: 'That was the bank.', isle: 'That was the island. It has been there some time.', cask: 'Something that fell off somebody.' };
vnAdd('regatta', {
  setup(R) { R.st = _vrgNew(R); R.ran = 0; R.first = 0; R.sk = R.seats.map((q, n) => (gardenHash('row' + vnFolkId(R, n)) % 10) / 10); }, blank: (R) => _vrgNew(R),
  state(R) { const S = R.st, now = _vnNow(); return [S.t * 100, S.p.length, ...S.p.flatMap(p => [p.x * 1000, p.z * 1000, p.vx * 1000, p.vz * 1000, p.a * 1000, p.ph * 100 + (now < p.crab ? 200 : 0) + p.c * 400, p.q * 1000, p.d * 100])]; },
  read(R, b) {
    const S = R.st, me = vnMe(R), now = _vnNow(), N = b[1], T = b[0] / 100; if (Math.abs(T - S.t) > .35) S.t = T; else S.t += (T - S.t) * .1;
    for (let n = 0; n < N; n++) { const i = 2 + n * 8, p = S.p[n] || (S.p[n] = _vrgOne(N, n)), f = b[i + 5]; if (b[i + 7]) p.d = b[i + 7] / 100; if (n === me && R.rowing) continue; const X = b[i] / 1000, Z = b[i + 1] / 1000, k = Math.hypot(p.x - X, p.z - Z) > 1.8 ? 1 : .35; p.x += (X - p.x) * k; p.z += (Z - p.z) * k; p.vx = b[i + 2] / 1000; p.vz = b[i + 3] / 1000; p.a = _vrgWrap(p.a + _vrgWrap(b[i + 4] / 1000 - p.a) * .6); p.c = Math.floor(f / 400); p.crab = f % 400 >= 200 ? Math.max(p.crab, now + 180) : 0; const ph = (f % 200) / 100; let d = ph - p.ph; d -= Math.round(d); p.ph = (p.ph + d * .5 + 1) % 1; p.q = b[i + 6] / 1000; p.th = _vrgTh(p.x, p.z); } S.p.length = N;
  },
  act(R, s, k, a) {
    const S = R.st, p = S.p[s], now = _vnNow(); if (!p) return null;
    if (k === 'at') { p.x = a[0] / 1000; p.z = a[1] / 1000; p.vx = clamp0(a[2] / 1000, -7, 7); p.vz = clamp0(a[3] / 1000, -7, 7); p.a = a[4] / 1000; p.ph = (a[5] % 200) / 100 % 1; p.crab = a[5] % 400 >= 200 ? Math.max(p.crab, now + 200) : 0; p.c = Math.floor(a[5] / 400); const th = _vrgTh(p.x, p.z); p.q -= _vrgWrap(th - p.th); p.th = th; return { now: 1, quiet: 1 }; }
    if (k === 'home') { const t = a[0] / 100; if (p.d || p.q < R.u * 6.2831853 - .7 || Math.abs(t - S.t) > 1.5) return null; _vrgHome(R, s, t); return { now: 1 }; } return null;
  },
  tick(R) {
    const S = R.st, now = _vnNow(); _vrgRun(R, null); const far = R.u * 6.2831853; S.p.forEach((p, n) => { if (!p.d && p.q >= far + (R.seats[n].w > 0 ? .5 : 0)) _vrgHome(R, n, S.t); });
    if (R.first && (S.t - R.first > VRG.late || S.p.every((p, n) => p.d || R.seats[n].w < 0) && S.t - Math.max(...S.p.map((p, n) => (R.seats[n].w >= 0 ? p.d : 0))) > 2.6 && (S.p.every(p => p.d) || S.t - R.first > 7)) || S.t > 230) { const P = _vrgPlaces(R); R.seats.forEach((s, n) => { s.sc = R.seats.length - P[n]; }); vnEnd(R); return; }
    if (now - (R.told || 0) > 125) { R.told = now; vnDirty(R); }
  },
  places: _vrgPlaces, note: (R, s) => { const d = R.st && R.st.p[s] ? R.st.p[s].d : 0; return d ? Math.round(d / R.u * 10) / 10 : 0; }, stars: (R) => { const p = R.st && R.st.p[vnMe(R)]; if (!p || !p.d) return 0; const v = p.d / R.u; return v < 19 ? 3 : v < 22 ? 2 : 1; },
  over(R, me) { const S = R.st, P = _vrgPlaces(R), p = S.p[me]; if (!p || !p.d) return 'The race is over. You may still be out there.'; if (R.seats.length < 2) return `Round in ${p.d.toFixed(1)} seconds. The swan was second.`; return P[me] === 0 ? `First, in ${p.d.toFixed(1)} seconds.` : `${vnName(R, P.indexOf(0))} wins. You were ${['', 'second', 'third', 'fourth'][P[me]] || 'there'}.`; },
  frame(R, me, dt) { if (R.ph !== 'play' || !R.st || me < 0) return; _vrgMine(R, me, [(vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), (vnHeld('ArrowDown', 's') ? 1 : 0) - (vnHeld('ArrowUp', 'w') ? 1 : 0)]); void dt; },
  chip(R, n) { const p = R.st && R.st.p[n]; if (!p) return ''; if (p.d) return p.d.toFixed(1) + ' s'; if (R.ph === 'end') return 'still out there'; return `${vnLap(R, p)}/${R.u}`; },
  hud(R, me) {
    const S = R.st, p = S.p[me] || {}, now = _vnNow(), P = _vrgPlaces(R), q = R.said && now - R.said.at < 2200 ? _VRG_SAID[R.said.by] : ''; if (S.t < 0) return { say: S.t < -2 ? 'Hands on the oars.' : 'Wait for the horn...', keys: [['WASD', 'where to go'], ['Click', 'as the blades go in']] };
    const say = p.d ? 'Home. Wait for the others, or look as if you are.' : now < p.crab ? 'A crab. The oar disagrees with you.' : q || (p.c > 2 ? `${p.c} clean pulls in a row` : ''); return { say: `${_vrgClock(S.t)}${R.seats.length > 1 ? ' · ' + ['First', 'Second', 'Third', 'Fourth'][P[me]] : ''}${say ? ' · ' + say : ''}`, keys: [['WASD', 'where to go'], ['Click', 'as the blades go in']] };
  },
  key(R, me, k, down, rep) { if (k !== 'Space' && k !== 'Enter') return false; const p = R.st.p[me]; if (!down || rep || !p || p.d) return true; if (R.st.t < 0) { if (R.st.t > -.3) p.nx = 1; return true; } const v = vnPull(p, _vnNow()); if (v === 1) { R.clean = _vnNow(); gardenSfx('vnclean', { c: p.c }); } else if (v === 0) gardenSfx('vncrab'); return true; },
  mouse(R, me, t) { if (t !== 'down') return false; return this.key(R, me, 'Space', true, false); },
  /* (for trying it out) rows like a villager who has been practising */
  robot(R, s) { const S = R.st; if (!S || !S.p[s]) return; const p = S.p[s]; _vrgMine(R, s, _vrgWant(R, s, vnAfloat(S.t))); if (S.t > 0 && (p.ph > .9 || p.ph < .1) && p.k <= 1 && !p.nx) vnPull(p, _vnNow()); },
});
const _vrgClock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function _vrgHome(R, n, t) { const p = R.st.p[n]; p.d = Math.max(.01, t); if (!R.first) R.first = p.d; if (vnHere(R)) gardenSfx(n === vnMe(R) ? 'vnhorn' : 'vnbell', { k: .6 }); vnDirty(R); }
/** My own boat: rowed here, told to the host; and when I am round, I say when. */
function _vrgMine(R, me, w) {
  R.rowing = 1; _vrgRun(R, w); const S = R.st, p = S.p[me], now = _vnNow(); if (!p || S.t < 0) return; if (!p.d && R.guest && p.q >= R.u * 6.2831853 && now > (R.asked || 0)) { R.asked = now + 400; vnAct(R.i, 'home', [(R.homeAt || (R.homeAt = S.t)) * 100]); }
  if (R.guest && now - (R.told || 0) > 115) { R.told = now; vnAct(R.i, 'at', [p.x * 1000, p.z * 1000, p.vx * 1000, p.vz * 1000, p.a * 1000, p.ph * 100 + (now < p.crab ? 200 : 0) + p.c * 400]); }
}
_gsSfx.vnoar = (c, o, t, R, x) => { const k = x.k || .5; _gsHiss(c, o, t, { f: 900 + 200 * k, f2: 340, q: .7, a: .015, d: .3, peak: .07 * k }); _gsTone(c, o, t + .02, { type: 'triangle', f: 130, f2: 92, a: .004, d: .09, peak: .07 * k, lp: 500 }); };
_gsSfx.vnclean = (c, o, t, R, x) => { _gsPluck(c, o, t, [392, 440, 494, 523, 587, 659, 698, 784][Math.max(0, Math.min(7, (x.c || 1) - 1))], .05, .4, 0); };
_gsSfx.vncrab = (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 190, f2: 70, a: .002, d: .22, peak: .2, lp: 700 }); _gsHiss(c, o, t + .05, { f: 1500, f2: 500, q: .6, a: .02, d: .45, peak: .12 }); };
_gsSfx.vnhorn = (c, o, t) => { for (const [f, k] of [[233, .06], [349, .045], [466, .02]]) _gsTone(c, o, t, { type: 'sawtooth', f, f2: f * .985, a: .05, d: .85, peak: k, lp: 1100, q: .6 }); };
_gsSfx.vnducks = (c, o, t) => { for (let i = 0; i < 6; i++) _gsTone(c, o, t + i * .1 + (i % 2) * .03, { type: 'sawtooth', f: 520 - i * 18, f2: 330, a: .008, d: .09, peak: .045, lp: 1700, q: 3, pan: (i % 3 - 1) * .3 }); };
_gsSfx.vnswan = (c, o, t, R, x) => { const k = x.k || 1; _gsHiss(c, o, t, { type: 'highpass', f: 2600, q: .6, a: .05, d: .6, peak: .07 * k }); _gsTone(c, o, t + .28, { type: 'sawtooth', f: 310, f2: 250, a: .02, d: .3, peak: .06 * k, lp: 1300, q: 2 }); };
vnHall('regatta', { name: 'The Boathouse steps', w: 17, outdoor: true, bg: '#7f97a4', walk: { x0: -7.4, x1: 7.4, z0: -1.55, z1: -.35 }, units: [{ n: 1, g: 'regatta', x: 1.4, z: -1.2, tip: 'Take a boat out' }], say: 'The Boathouse steps. The boats are hired by the hour and returned by the current.', how: 'Go to the edge of the landing and click a boat. Life belts are for decoration.',
  frame(S) { const R = vnRound('regatta:1'); if (R && R.ph === 'play' && R.st && R.st.t > 0) { if (!S.tune) S.tune = _vnNow(); vnTune('regatta', 0, S.tune, .6); } else { S.tune = 0; vnTune(''); } }, left() { vnTune(''); } });
