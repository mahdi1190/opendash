/* ============================================================
   THE PIER STALLS: the coconut shy, hoopla and the high striker. One throw each in turn, everybody watches every throw.
   A throw is one path worked out from three numbers (which way, how high, how hard), so every page draws the very same flight:
     vnTossPath(g, up, a) -> { end (s), hit (what it struck, -1), at (when), pos(t) -> [x, y, z], pts }     x from the stall's middle, z of the hall
   R.st: { up (bits: what still stands), n: throws taken by each seat, last: points of the last one }      R.fx: { s, a, t, wait, P }
   ============================================================ */
const VST = Object.freeze({ g: 7.2, from: [.16, .98, -2.35], ring: .15, n: { shy: 5, hoopla: 5, striker: 3 } });
/* what stands on each stall: [x, y (its middle, or its top for a peg), z, radius, points, what] */
const VST_THINGS = {
  shy: [[-1.1, 1.36, -5.1, .125, 1, 'nut'], [-.55, 1.36, -5.1, .125, 1, 'nut'], [0, 1.36, -5.1, .125, 1, 'nut'], [.55, 1.36, -5.1, .125, 1, 'nut'], [1.1, 1.36, -5.1, .125, 1, 'nut'], [-.8, 1.78, -5.6, .11, 2, 'nut'], [.8, 1.78, -5.6, .11, 2, 'nut'], [0, 1.95, -5.6, .09, 5, 'gold']],
  hoopla: [[-.75, .92, -4.35, .035, 1, 'bottle'], [-.25, .92, -4.35, .035, 1, 'bottle'], [.25, .92, -4.35, .035, 1, 'bottle'], [.75, .92, -4.35, .035, 1, 'bottle'], [-.55, 1.02, -4.75, .05, 2, 'duck'], [0, 1.02, -4.75, .05, 2, 'duck'], [.55, 1.02, -4.75, .05, 2, 'duck'], [-.3, 1.16, -5.15, .06, 3, 'clock'], [.3, 1.16, -5.15, .06, 3, 'clock'], [0, 1.34, -5.5, .075, 6, 'goose']],
};
const vnTossVel = (g, a) => { const yaw = a[0] / 1000, el = a[1] / 1000, v = g === 'shy' ? 5.4 + a[2] * .042 : 2.7 + a[2] * .03; return [Math.sin(yaw) * Math.cos(el) * v, Math.sin(el) * v, -Math.cos(yaw) * Math.cos(el) * v]; };
function vnTossPath(g, up, a) {
  const V0 = vnTossVel(g, a), F = VST.from, T = VST_THINGS[g], G = VST.g, at = (t) => [F[0] + V0[0] * t, F[1] + V0[1] * t - G * t * t / 2, F[2] + V0[2] * t]; let hit = -1, end = 2.4, was = at(0), graze = -1;
  for (let i = 1; i <= 300; i++) {
    const t = i * .008, p = at(t); if (g === 'shy') { for (let n = 0; n < T.length; n++) if (up >> n & 1) { const d = Math.hypot(p[0] - T[n][0], p[1] - T[n][1], p[2] - T[n][2]); if (d < T[n][3] + .062) { hit = n; end = t; break; } } if (hit >= 0) break; if (p[2] < -6.15 || p[1] < .06) { end = t; break; } }
    else { for (let n = 0; n < T.length; n++) if (was[1] >= T[n][1] && p[1] < T[n][1]) { const d = Math.hypot(p[0] - T[n][0], p[2] - T[n][2]); if (d < VST.ring - T[n][3] + .012) { hit = n; break; } if (d < VST.ring + T[n][3] + .02 && graze < 0) graze = n; } if (hit >= 0 || p[1] < (p[2] < -4.05 && p[2] > -5.75 && Math.abs(p[0]) < 1.15 ? .74 + Math.max(0, (-4.55 - p[2]) * .42) : .03)) { end = t; break; } if (p[2] < -6.1) { end = t; break; } }
    was = p;
  } return { end, hit, graze, pos: at, V0, last: at(end) };
}
/** The high striker: how well the mallet came down, 0..100, from where the light was on the post. */
const vnStrike = (t) => { const u = (t / 620) % 2; return u < 1 ? u : 2 - u; };
const _vstAim = (R, me, dt) => {
  if (R.ph !== 'play' || R.s !== me || R.fx) { R.aim = null; return; } const g = R.g, A = R.aim || (R.aim = { x: 0, y: g === 'shy' ? .13 : .62, tx: null, ty: null, hold: 0, pw: 0, t: 0 }); A.t += dt; const ex = (vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), ey = (vnHeld('ArrowUp', 'w') ? 1 : 0) - (vnHeld('ArrowDown', 's') ? 1 : 0); if (ex || ey) A.tx = A.ty = null;
  if (A.tx != null) { const k = 1 - Math.exp(-dt * 12); A.x += (A.tx - A.x) * k; A.y += (A.ty - A.y) * k; } const top = g === 'shy' ? .5 : 1.0, low = g === 'shy' ? -.08 : .3; A.x = clamp0(A.x + ex * .34 * dt, -.5, .5); A.y = clamp0(A.y + ey * .34 * dt, low, top); if (A.hold) { const u = (_vnNow() - A.h0) / 1100; A.pw = 100 * (u % 2 < 1 ? u % 2 : 2 - u % 2); if (u > 6) _vstGo(R, A); }
  /* nobody's hand is quite still */ const w = g === 'shy' ? .011 : .008; A.wx = A.x + Math.sin(A.t * 1.7) * w + Math.sin(A.t * 2.9 + 1) * w * .5; A.wy = A.y + Math.sin(A.t * 2.1 + 2) * w * .8;
};
function _vstGo(R, A) { if (R.g === 'striker') { const q = vnStrike(_vnNow() - A.h0); vnAct(R.i, 'throw', [Math.round(q * 100)]); } else vnAct(R.i, 'throw', [A.wx * 1000, A.wy * 1000, A.pw]); R.aim = null; }
const _vstPts = (R, F) => (R.g === 'striker' ? F.a[0] >= 94 ? 15 : Math.round(F.a[0] / 10) : F.P.hit >= 0 ? VST_THINGS[R.g][F.P.hit][4] : 0);
const _vstFull = (g) => (g === 'striker' ? 0 : (1 << VST_THINGS[g].length) - 1);
const _vstGame = (g) => ({
  setup(R) { R.st = { up: _vstFull(g), n: R.seats.map(() => 0), last: 0 }; }, blank: (R) => ({ up: _vstFull(g), n: R.seats.map(() => 0), last: 0 }),
  state: (R) => [R.st.up, R.st.last, ...R.st.n], read(R, b) { R.st.up = b[0]; R.st.last = b[1]; R.st.n = b.slice(2, 2 + R.seats.length); R.aim = null; },
  act(R, s, k, a) {
    if (k !== 'throw') return null; const q = g === 'striker' ? [clamp0(a[0], 0, 100)] : [clamp0(a[0], -600, 600), clamp0(a[1], -200, 1200), clamp0(a[2], 0, 100)];
    return { a: q, wait: 0, then: () => { const S = R.st, F = R.fx, p = _vstPts(R, F); S.last = p; R.seats[s].sc += p; S.n[s]++; if (F.P && F.P.hit >= 0 && g === 'shy') { S.up &= ~(1 << F.P.hit); if (!S.up) S.up = _vstFull(g); } R.fx = null; const N = R.seats.length; for (let j = 1; j <= N; j++) if (S.n[(s + j) % N] < VST.n[g]) { vnNext(R, (s + j) % N); return; } vnEnd(R); } };
  },
  play(R, s, k, a) { const P = g === 'striker' ? null : vnTossPath(g, R.st.up, a); R.fx = { s, a, P, t0: _vnNow(), t: 0, wait: Math.round((g === 'striker' ? 2.5 : .5 + P.end + (P.hit >= 0 ? 1.5 : 1.1)) * 1000), n: 0 }; R.aim = null; if (vnHere(R)) { gardenSfx('swish', { at: g === 'striker' ? .15 : .28 }); if (g === 'striker') { gardenSfx('vnthud', { at: .5, k: .4 + a[0] / 160 }); if (a[0] >= 94) gardenSfx('vnding', { at: .95 }); else gardenSfx('vnrattle', { at: .55, k: a[0] / 100 }); } else { const t = .5 + P.end; if (P.hit >= 0) { gardenSfx(g === 'shy' ? 'vnnut' : 'vnhoop', { at: t }); if (VST_THINGS[g][P.hit][4] > 2) gardenSfx('vncheer', { at: t + .25, k: .8 }); } else gardenSfx(g === 'shy' ? 'vnthud' : 'vndie', { at: t, k: .5 }); } } },
  run(R) { const F = R.fx; if (F) F.t = (_vnNow() - F.t0) / 1000; }, frame(R, me, dt) { _vstAim(R, me, dt); if (R.fx) this.run(R); }, pause: 900,
  think(R, s) {
    const z = Math.random, w = () => (z() + z() + z() - 1.5) / 1.5, sk = .4 + (gardenHash(g + vnFolkId(R, s)) % 5) * .2; if (g === 'striker') return { k: 'throw', a: [Math.max(12, Math.min(100, 82 + w() * 26 * sk))] }; const T = VST_THINGS[g], L = T.map((q, n) => n).filter(n => R.st.up >> n & 1); let n = L[Math.floor(z() * L.length)]; if (T[n][4] > 2 && z() < .6) n = L[Math.floor(z() * L.length)]; const q = vnTossFor(g, T[n], 40 + z() * 35); return { k: 'throw', a: [q[0] + w() * 42 * sk, q[1] + w() * 46 * sk, q[2]] };
  },
  note: (R, s) => R.seats[s].sc,
  hud(R, me) {
    const S = R.st, F = R.fx; if (F) { if (F.t * 1000 < F.wait - 850) return { say: '' }; const p = _vstPts(R, F); if (g === 'striker') return { say: p >= 15 ? 'It rings!' : F.a[0] > 80 ? 'So nearly.' : F.a[0] > 45 ? 'A respectable tap.' : 'The post is unmoved.' }; return { say: p ? p === 1 ? 'One.' : p > 4 ? `${p}! Nobody ever gets that.` : `${p}.` : 'Wide.' }; }
    if (R.s !== me) return { say: vnName(R, R.s) + (g === 'striker' ? ' spits on both hands.' : ' takes aim.') }; const left = VST.n[g] - S.n[me], A = R.aim || {}, say = left === 1 ? 'Last one.' : left + ' left.'; return g === 'striker' ? { say, keys: A.hold ? [['Let go', 'when the light is at the top']] : [['Hold Space', 'lift the mallet']] } : { say, keys: A.hold ? [['Let go', 'throw']] : [['Mouse', 'or arrows: aim'], ['Hold Space', 'or the button: throw']] };
  },
  key(R, me, k, down, rep) { if (k !== 'Space' && k !== 'Enter' && k !== 'e') return false; const A = R.aim; if (R.s !== me || !A || R.fx) return true; if (down && !rep && !A.hold) { A.hold = 1; A.h0 = _vnNow(); } else if (!down && A.hold) _vstGo(R, A); return true; },
  mouse(R, me, t, ev) { const A = R.aim; if (R.s !== me || !A || R.fx) return false; if (t === 'move') { if (g !== 'striker') { const q = window.Vale3D && Vale3D.venueAim && Vale3D.venueAim(ev.clientX, ev.clientY); if (q) { A.tx = clamp0(q[0], -.5, .5); A.ty = q[1]; A.need = q[2]; } } return true; } if (t === 'down') { A.hold = 1; A.h0 = _vnNow(); return true; } if (t === 'up' && A.hold) { _vstGo(R, A); return true; } return false; },
});
/** The throw that would strike this thing with that much power (a villager's idea of it, before the hand shakes): from trying it. */
function vnTossFor(g, T, pw) { let best = null, bd = 9; const yaw = Math.atan2(T[0] - VST.from[0], -(T[2] - VST.from[2])); for (let e = g === 'shy' ? -.05 : .3; e < 1.05; e += .02) { const a = [yaw * 1000, e * 1000, pw], V0 = vnTossVel(g, a), t = (T[2] - VST.from[2]) / V0[2], y = VST.from[1] + V0[1] * t - VST.g * t * t / 2, d = Math.abs(y - T[1]) + (g === 'hoopla' && V0[1] - VST.g * t > -.4 ? .6 : 0); if (d < bd) { bd = d; best = a; } } if (bd > .12 && pw < 95) return vnTossFor(g, T, Math.min(100, pw + 12)); return best; }
for (const g of ['shy', 'hoopla', 'striker']) vnAdd(g, _vstGame(g));
_gsSfx.vnthud = (c, o, t, R, x) => { const k = x.k || .7; _gsTone(c, o, t, { type: 'triangle', f: 110, f2: 52, a: .002, d: .18, peak: .24 * k, lp: 420 }); _gsHiss(c, o, t, { type: 'lowpass', f: 500, q: .7, a: .001, d: .07, peak: .12 * k }); };
_gsSfx.vnding = (c, o, t) => { for (let i = 0; i < 3; i++) _gsBell(c, o, t + i * .16, 1174, .1 - i * .02, 1.4, 0); };
_gsSfx.vnrattle = (c, o, t, R, x) => { const n = 3 + Math.round((x.k || .5) * 9); for (let i = 0; i < n; i++) _gsTone(c, o, t + i * .045, { type: 'triangle', f: 500 + i * 60, a: .001, d: .03, peak: .04, lp: 3000 }); };
_gsSfx.vnnut = (c, o, t, R) => { _gsTone(c, o, t, { type: 'triangle', f: 420 + R() * 60, f2: 240, a: .001, d: .09, peak: .22, lp: 1500 }); _gsHiss(c, o, t, { f: 1200, q: .9, a: .001, d: .03, peak: .1 }); _gsSfx.vnthud(c, o, t + .5, R, { k: .4 }); };
_gsSfx.vnhoop = (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsTone(c, o, t + i * .07 - i * i * .004, { type: 'triangle', f: 760 + R() * 40, a: .001, d: .05, peak: .1 * (1 - i * .2), lp: 2600 }); _gsPluck(c, o, t + .1, 784, .04, .5, 0); };
vnHall('arcade', { name: 'Penny Arcadia', w: 14, walk: { x0: -6.4, x1: 6.4, z0: -1.9, z1: -.35 }, units: [{ n: 1, g: 'shy', x: -4.4, z: -1.5, tip: 'Try the coconuts' }, { n: 2, g: 'hoopla', x: 0, z: -1.5, tip: 'Throw a few hoops' }, { n: 3, g: 'striker', x: 4.3, z: -1.5, tip: 'Swing the mallet' }],
  say: 'Penny Arcadia. The coconuts are glued. The coconuts are not glued. Opinions differ.', how: 'Go up to a stall and press E.' });
