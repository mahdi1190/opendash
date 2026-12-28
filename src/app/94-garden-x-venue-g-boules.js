/* ============================================================
   PETANQUE: steel balls, a little wooden one, a strip of gravel and very long arguments.
   Three balls each when two play, two each when three or four do. Whoever does not lie nearest throws next; when all are thrown, every ball nearer than anybody else's best counts one.
     vnBoulesFx(R) -> the throw being shown { t, q: { W, b: [balls], jack, ball }, end }     vnBoulesNear(balls, jack) -> [{ s, d, n }] nearest first
   R.st: { j: [x, z], b: [[seat, x, z], ...] (those that lie), n: balls left per seat, k: ends played }      units: the hall's, thrown from z -2.05 towards minus z
   ============================================================ */
const VPT = Object.freeze({ from: [.17, .6, -2.1], r: .058, jr: .034, half: 1.62, far: -11.0, wait: .55, most: 8 });
const _vpt = { still: null, dirt: { mu: .75, roll: 1, e: .55 } };
const _vptBalls = (n) => (n > 2 ? 2 : 3);
function _vptWorld(S, on) {
  if (!_vpt.still) _vpt.still = [gardenPhysStill({ x: -VPT.half - .06, z: -6.4, h0: -.2, h1: .13, hx: .06, hz: 4.8, c: 1, s: 0, e: .3, mu: .5 }), gardenPhysStill({ x: VPT.half + .06, z: -6.4, h0: -.2, h1: .13, hx: .06, hz: 4.8, c: 1, s: 0, e: .3, mu: .5 }), gardenPhysStill({ x: 0, z: VPT.far - .06, h0: -.2, h1: .16, hx: VPT.half + .1, hz: .06, c: 1, s: 0, e: .3, mu: .5 })];
  const W = gardenPhysWorld({ g: 9, mu: .75, ground: (x, z) => (Math.abs(x) > VPT.half + .1 || z < VPT.far - .1 ? -.02 : .003 * x * x), surface: () => _vpt.dirt, near: () => _vpt.still, on }), steel = { shape: 'ball', r: VPT.r, m: .72, bounce: .16, mu: .7, roll: 1.35 };
  const jack = W.body({ shape: 'ball', r: VPT.jr, m: .05, bounce: .3, mu: .6, roll: 1.1, x: S.j[0], z: S.j[1], h: VPT.jr + .003 * S.j[0] * S.j[0], rest: 1 }), b = S.b.map(([s, x, z]) => { const o = W.body(Object.assign({}, steel, { x, z, h: VPT.r + .003 * x * x, rest: 1 })); o.seat = s; return o; }); return { W, b, jack, steel };
}
const vnBoulesVel = (a) => { const y = a[0] / 1000, e = a[1] / 1000, v = 3.3 + a[2] * .045; return [Math.sin(y) * Math.cos(e) * v, Math.sin(e) * v, -Math.cos(y) * Math.cos(e) * v]; };
function _vptThrow(q, a, s) { const V0 = vnBoulesVel(a), o = q.W.body(Object.assign({}, q.steel, { x: VPT.from[0], h: VPT.from[1], z: VPT.from[2] })); o.seat = s; q.ball = o; q.b.push(o); q.W.throw(o, V0[0], V0[1], V0[2], 14, 0, 0); }
const _vptOut = (o) => Math.abs(o.x) > VPT.half + .05 || o.z < VPT.far - .05 || o.z > -2.6;
/** Where it comes down first: [x, z, s]. */
const vnBoulesLand = (a) => { const V0 = vnBoulesVel(a), t = (V0[1] + Math.sqrt(V0[1] * V0[1] + 18 * (VPT.from[1] - VPT.r))) / 9; return [VPT.from[0] + V0[0] * t, VPT.from[2] + V0[2] * t, t]; };
/** The power that comes down there with this loft (a full swing is 100). */
function vnBoulesPower(x, z, el) { const D = Math.hypot(x - VPT.from[0], z - VPT.from[2]); let lo = 0, hi = 100; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2, L = vnBoulesLand([0, el, m]); if (VPT.from[2] - L[1] < D) lo = m; else hi = m; } return (lo + hi) / 2; }
const vnBoulesNear = (b, j) => b.map((q, n) => ({ s: q[0], n, d: Math.hypot(q[1] - j[0], q[2] - j[1]) })).sort((x, y) => x.d - y.d);
/** Who counts, and how many: [seat, points, the balls]. */
function vnBoulesCount(b, j) { const L = vnBoulesNear(b, j); if (!L.length) return [-1, 0, []]; const s = L[0].s, o = L.findIndex(q => q.s !== s), n = o < 0 ? L.length : o; return [s, n, L.slice(0, n).map(q => q.n)]; }
const _vptLie = (q) => q.b.filter(o => !_vptOut(o)).map(o => [o.seat, o.x, o.z]);
function vnBoulesFx(R) { return R && R.fx && R.fx.t0 != null ? R.fx : null; }
function _vptStep(F) {
  const t = (_vnNow() - F.t0) / 1000; F.t = t; if (t < VPT.wait || F.end) return; if (!F.q) { F.q = _vptWorld(F.S, F.here ? (type, b, o) => { if (type !== 'hit') return; if (o.other && o.other.shape) gardenSfx('vnsteel', { k: Math.min(1, o.v / 3) }); else gardenSfx('vngravel', { k: Math.min(1, o.v / 4) }); } : null); _vptThrow(F.q, F.a, F.s); F.n = 0; }
  const want = Math.min(Math.floor((t - VPT.wait) * 120), VPT.most * 120), t1 = _vnNow(); while (F.n < want) { F.q.W.step(1 / 120); F.n++; if (F.n >= VPT.most * 120 || F.n > 60 && F.n % 12 === 0 && F.q.b.every(o => o.rest || _vptOut(o)) && F.q.jack.rest) { F.end = VPT.wait + F.n / 120; F.lie = _vptLie(F.q); F.j = _vptJack(F.q.jack); F.wait = (F.end + (F.last ? 3.4 : .9)) * 1000; if (F.last) F.count = vnBoulesCount(F.lie, F.j); if (F.here && F.count && F.count[1]) gardenSfx('vncheer', { k: .5 + F.count[1] * .15 }); break; } if (_vnNow() - t1 > 8) break; }
}
const _vptJack = (o) => [Math.max(-VPT.half, Math.min(VPT.half, o.x)), Math.max(VPT.far, Math.min(-3, o.z))];
const _vptNew = (R, first) => { const S = R.st; S.k++; S.b = []; S.j = [(Math.random() - .5) * 2, -6.2 - Math.random() * 3.1]; S.n = R.seats.map(() => _vptBalls(R.seats.length)); R.sFirst = first; };
/** Whose throw: the first ball is the last winner's, then whoever does not lie nearest, while they have any left. */
function _vptTurn(R, last) { const S = R.st, N = R.seats.length, L = vnBoulesNear(S.b, S.j), lead = L.length ? L[0].s : -1; for (let i = 1; i <= N; i++) { const s = (last + i) % N; if (s !== lead && S.n[s] > 0) return s; } return lead >= 0 && S.n[lead] > 0 ? lead : S.n.findIndex(n => n > 0); }
const _vptAim = (R, me, dt) => {
  if (R.ph !== 'play' || R.s !== me || R.fx) { R.aim = null; return; } const S = R.st; let A = R.aim; if (!A) { const L = R.loft || .72; A = R.aim = { x: Math.atan2(S.j[0] - VPT.from[0], VPT.from[2] - S.j[1]), el: L, tx: null, hold: 0, pw: 0, t: 0 }; A.x += .05; }
  A.t += dt; const ex = (vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), ey = (vnHeld('ArrowUp', 'w') ? 1 : 0) - (vnHeld('ArrowDown', 's') ? 1 : 0); if (ex) A.tx = null; if (A.tx != null) A.x += (A.tx - A.x) * (1 - Math.exp(-dt * 12)); A.x = clamp0(A.x + ex * .22 * dt, -.42, .42); A.el = R.loft = clamp0(A.el + ey * .5 * dt, .3, 1.15); if (A.hold) { const u = (_vnNow() - A.h0) / 1500; A.pw = 100 * (u % 2 < 1 ? u % 2 : 2 - u % 2); if (u > 6) _vptGo(R, A); } A.wx = A.x + Math.sin(A.t * 1.6) * .006 + Math.sin(A.t * 2.7 + 1) * .003; A.need = vnBoulesPower(S.j[0], S.j[1], A.el * 1000);
};
function _vptGo(R, A) { vnAct(R.i, 'throw', [A.wx * 1000, A.el * 1000, A.pw * 10]); R.aim = null; }
vnAdd('boules', {
  setup(R) { R.st = { j: [0, -8], b: [], n: [], k: 0 }; _vptNew(R, 0); }, blank: (R) => ({ j: [0, -8], b: [], n: R.seats.map(() => 0), k: 0 }),
  state: (R) => [R.st.k, R.st.j[0] * 1000, R.st.j[1] * 1000, ...R.st.n, ...R.st.b.flatMap(q => [q[0], q[1] * 1000, q[2] * 1000])], read(R, b) { const N = R.seats.length, S = R.st; S.k = b[0]; S.j = [b[1] / 1000, b[2] / 1000]; S.n = b.slice(3, 3 + N); S.b = []; for (let i = 3 + N; i + 2 < b.length; i += 3) S.b.push([b[i], b[i + 1] / 1000, b[i + 2] / 1000]); },
  act(R, s, k, a) {
    if (k !== 'throw' || !R.st.n[s]) return null; const last = R.st.n.reduce((x, y) => x + y, 0) === 1;
    return { a: [clamp0(a[0], -500, 500), clamp0(a[1], 200, 1250), clamp0(a[2], 0, 1000)], z: last ? 1 : 0, until: () => { _vptStep(R.fx); return R.fx.wait && R.fx.t * 1000 >= R.fx.wait; }, then: () => {
      const S = R.st, F = R.fx; S.b = F.lie; S.j = F.j; S.n[s]--; R.fx = null; if (!last) { vnNext(R, _vptTurn(R, s)); return; } const [w, p] = F.count; if (w >= 0) R.seats[w].sc += p; if (w >= 0 && R.seats[w].sc >= R.u || S.k >= 18) { vnEnd(R); return; } _vptNew(R, w); vnNext(R, w < 0 ? 0 : w); } };
  },
  play(R, s, k, a, z) { const S = R.st; R.fx = { s, a: [a[0], a[1], a[2] / 10], t0: _vnNow(), t: 0, n: 0, last: !!z, here: vnHere(R), S: { j: S.j.slice(), b: S.b.map(q => q.slice()) } }; R.aim = null; if (R.fx.here) gardenSfx('swish', { at: VPT.wait - .1, k: .6 }); },
  run(R) { if (R.fx) _vptStep(R.fx); }, frame(R, me, dt) { _vptAim(R, me, dt); }, pause: 1300,
  think(R, s) {
    const S = R.st, r = Math.random, w = () => (r() + r() + r() - 1.5) / 1.5, sk = .55 + (gardenHash('pt' + vnFolkId(R, s)) % 4) * .3; let best = null, bd = 99; for (let i = 0; i < 6; i++) { const el = 520 + r() * 420, back = .35 + (1.1 - el / 1000) * 1.1 + w() * .35, L = Math.hypot(S.j[0] - VPT.from[0], S.j[1] - VPT.from[2]), k = 1 - back / L, x = VPT.from[0] + (S.j[0] - VPT.from[0]) * k, z = VPT.from[2] + (S.j[1] - VPT.from[2]) * k, a = [Math.atan2(S.j[0] - VPT.from[0], VPT.from[2] - S.j[1]) * 1000 + w() * 14, el, vnBoulesPower(x, z, el)], q = _vptWorld(S, null); _vptThrow(q, a, s); q.W.run(6); const lie = _vptLie(q), j = _vptJack(q.jack), [c, p] = vnBoulesCount(lie, j), d = (_vptOut(q.ball) ? 3 : Math.hypot(q.ball.x - j[0], q.ball.z - j[1])) - (c === s ? p * .6 : -p * .4); if (d < bd) { bd = d; best = a; } }
    return { k: 'throw', a: [best[0] + w() * 16 * sk, best[1] + w() * 24 * sk, (best[2] + w() * 4.2 * sk) * 10] };
  },
  note: (R, s) => R.seats[s].sc, chip: (R, n) => `${R.seats[n].sc}`,
  hud(R, me) {
    const S = R.st, F = R.fx; if (F) { if (F.count) return { say: F.count[1] ? `${vnName(R, F.count[0])}: ${F.count[1] === 1 ? 'one point' : F.count[1] + ' points'}.` : 'Nothing. A silence.' }; if (F.end) { const L = vnBoulesNear(F.lie, F.j); return { say: L.length ? (L[0].s === F.s && L[0].n === F.lie.length - 1 ? 'That lies.' : vnName(R, L[0].s) + ' still nearest.') : 'Off the strip.' }; } return { say: '' }; }
    const L = vnBoulesNear(S.b, S.j), who = L.length ? (vnName(R, L[0].s) === 'You' ? 'You lie nearest.' : vnName(R, L[0].s) + ' lies nearest.') : 'A fresh jack.'; if (R.s !== me) return { say: who + ' ' + vnName(R, R.s) + ' to throw.' }; const A = R.aim || {}; return { say: `${who} ${S.n[me] === 1 ? 'Your last ball.' : S.n[me] + ' balls left.'}`, keys: A.hold ? [['Let go', 'when the arc is gold']] : [['Mouse', 'or A D: aim'], ['W S', 'high or low'], ['Hold click', 'throw']] };
  },
  key(R, me, k, down, rep) { if (k !== 'Space' && k !== 'Enter' && k !== 'e') return false; const A = R.aim; if (R.s !== me || !A || R.fx) return true; if (down && !rep && !A.hold) { A.hold = 1; A.h0 = _vnNow(); } else if (!down && A.hold) _vptGo(R, A); return true; },
  mouse(R, me, t, ev) { const A = R.aim; if (R.s !== me || !A || R.fx) return false; if (t === 'move') { const p = window.Vale3D && Vale3D.venuePoint && Vale3D.venuePoint(ev.clientX, ev.clientY, 0); if (p && p.z < -3) A.tx = clamp0(Math.atan2(p.x - VPT.from[0], VPT.from[2] - p.z), -.42, .42); return true; } if (t === 'wheel') { A.el = R.loft = clamp0(A.el - Math.sign(ev.deltaY) * .07, .3, 1.15); return true; } if (t === 'down') { A.hold = 1; A.h0 = _vnNow(); return true; } if (t === 'up' && A.hold) { _vptGo(R, A); return true; } return false; },
});
_gsSfx.vnsteel = (c, o, t, R, x) => { const k = x.k || .6; _gsTone(c, o, t, { type: 'triangle', f: 2480 + R() * 120, a: .001, d: .22, peak: .13 * k, lp: 7000 }); _gsTone(c, o, t, { type: 'triangle', f: 3710, a: .001, d: .12, peak: .06 * k, lp: 8000 }); _gsHiss(c, o, t, { f: 3000, q: 1, a: .001, d: .02, peak: .14 * k }); };
_gsSfx.vngravel = (c, o, t, R, x) => { const k = x.k || .6; _gsTone(c, o, t, { type: 'triangle', f: 96, f2: 60, a: .001, d: .1, peak: .2 * k, lp: 400 }); for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .02 + R() * .01, { f: 1500 + R() * 1400, q: 1.2, a: .001, d: .04, peak: .13 * k * (1 - i * .2) }); };
vnHall('boules', { name: 'The Gravel', w: 11, outdoor: true, bg: '#8fa7a0', walk: { x0: -4.6, x1: 4.6, z0: -3.2, z1: -.35 }, units: [{ n: 1, g: 'boules', x: 0, z: -1.7, tip: 'Take a ball' }], say: 'The Gravel. Please do not kick the small one.', how: 'Step up to the ring and click it.' });
