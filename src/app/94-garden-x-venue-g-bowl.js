/* ============================================================
   BOWLING: ten pins that fall by the garden's own physics (94-garden-phys-0sim.js), a ball that hooks, and the real way of counting.
   Lane frame: x across (0 the middle, the gutters past .5), z along (foul line -5.05, head pin -13); the same numbers the hall draws in, beside its lane's own x.
   A throw on the wire is five whole numbers [x mm, aim mm, power 0..100, spin -100..100, wobble]; everyone rolls the same ball, and the host's pins are the last word.
     vnBowlScore(rolls, frames) -> { f: [{ r: [..], sum, done }], total, over }     vnBowlFx(R) -> the throw being shown: { t, W, ball, pins, phase }
   ============================================================ */
const VBOWL = Object.freeze({ foul: -5.05, head: -13, row: .245, gap: .283, r: .1, run: 1.28, most: 5.2, sweep: 1.7, pinH: .352 });
const _VB_PROF = [[0, .026], [.12, .0442], [.3, .0559], [.5, .0455], [.7, .0221], [.85, .0299], [1, .0156]];
const _vb = { walls: null, oil: { mu: .05, roll: 1, e: .9 }, dry: { mu: .32, roll: 1, e: .9 }, deck: { mu: .45, roll: 1, e: .8 }, gut: { mu: .4, roll: 1.6, e: .2 } };
/** Where pin n (0 the head pin, then row by row) stands. */
const vnPinAt = (n) => { let r = 0, i = n; while (i > r) { i -= r + 1; r++; } return { x: (i - r / 2) * VBOWL.gap, z: VBOWL.head - r * VBOWL.row }; };
function _vbWorld(up, on) {
  if (!_vb.walls) _vb.walls = [-1, 1].flatMap(s => [gardenPhysStill({ x: s * .72, z: -13.55, h0: -.4, h1: 1.2, hx: .05, hz: 1.05, c: 1, s: 0, e: .35, mu: .4 }), gardenPhysStill({ x: s * .72, z: -8.8, h0: -.4, h1: .04, hx: .05, hz: 3.8, c: 1, s: 0, e: .1, mu: .3 })]).concat([gardenPhysStill({ x: 0, z: -14.8, h0: -.6, h1: 1.2, hx: .9, hz: .1, c: 1, s: 0, e: .04, mu: .8 })]);
  const W = gardenPhysWorld({ g: 9, ground: (x, z) => (z < -14.2 ? -.42 : Math.abs(x) > .5 && Math.abs(x) < .68 ? -.13 : 0), surface: (x, z) => (Math.abs(x) > .5 ? _vb.gut : z > -10.2 ? _vb.oil : z > -12.75 ? _vb.dry : _vb.deck), near: () => _vb.walls, on }), pins = [];
  for (let n = 0; n < 10; n++) { if (!(up >> n & 1)) { pins.push(null); continue; } const p = vnPinAt(n); pins.push(W.body({ shape: 'cyl', prof: _VB_PROF, hy: VBOWL.pinH / 2, m: 1.5, h: VBOWL.pinH / 2, x: p.x, z: p.z, bounce: .45, mu: .4, roll: .6, rest: 1 })); }
  const ball = W.body({ shape: 'ball', r: VBOWL.r, m: 6.5, x: 0, h: VBOWL.r, z: VBOWL.foul, roll: .05, mu: .5, bounce: .1 }); return { W, pins, ball };
}
function _vbThrow(q, a) { const x = a[0] / 1000, v = 4.7 + 3.1 * a[2] / 100, dx = (a[1] + a[4] - a[0]) / 1000 / (VBOWL.foul - VBOWL.head); q.ball.x = x; q.W.throw(q.ball, dx * v, 0, -v, -v / VBOWL.r * .35, 0, -a[3] / 100 * 15); }
const _vbDown = (p) => !p || p.down || p.h < .1 || Math.abs(p.x) > .52 || p.z < -14.1;
/** The balls rolled so far, frame by frame, counted the way the board on the wall counts them. */
function vnBowlScore(rolls, frames) {
  const f = []; let i = 0, sum = 0, open = true; for (let n = 0; n < frames; n++) {
    const last = n === frames - 1, a = rolls[i], b = rolls[i + 1], c = rolls[i + 2], o = { r: [], sum: null, done: false }; if (a == null) { f.push(o); open = false; continue; }
    if (last) { o.r = rolls.slice(i, i + 3); o.done = a === 10 || a + (b == null ? -99 : b) === 10 ? c != null : b != null; if (o.done && open) sum = o.sum = sum + o.r.reduce((x, y) => x + y, 0); else open = false; }
    else if (a === 10) { o.r = [10]; o.done = true; if (open && b != null && c != null) sum = o.sum = sum + 10 + b + c; else open = false; i++; }
    else { o.r = b == null ? [a] : [a, b]; o.done = b != null; const sp = o.done && a + b === 10; if (o.done && open && (!sp || c != null)) sum = o.sum = sum + a + b + (sp ? c : 0); else open = false; i += o.done ? 2 : 1; }
    f.push(o);
  } let pins = 0; for (const r of rolls) pins += r; return { f, total: sum, pins, over: f[frames - 1].done };
}
const _vbFrame = (S) => { const n = S.f.findIndex(q => !q.done); return n < 0 ? S.f.length : n; };
function vnBowlFx(R) { return R && R.fx && R.fx.t0 != null ? R.fx : null; }
/** The throw goes on: whole steps up to now (so everyone's ball is where everyone's ball is, and a slow frame loses nothing). */
function vnBowlStep(F) {
  const t = (_vnNow() - F.t0) / 1000; F.t = t; if (t < VBOWL.run) return; if (!F.q) { F.q = _vbWorld(F.up, F.here ? (type, b, o) => _vbHear(F, type, b, o) : null); _vbThrow(F.q, F.a); F.n = 0; if (F.here) gardenSfx('vnroll', { k: 8 / (4.7 + 3.1 * F.a[2] / 100) }); } if (F.end != null) return;
  const want = Math.min(Math.floor((t - VBOWL.run) * 120), VBOWL.most * 120), t1 = _vnNow(); while (F.n < want) { F.q.W.step(1 / 120); F.n++; if (F.q.ball.z < -12.8 && !F.at) F.at = F.n; const s = F.n / 120; if (F.n >= VBOWL.most * 120 || F.at && F.n > F.at + 200 && F.n % 12 === 0 && F.q.pins.every(p => !p || p.rest || _vbDown(p)) || F.q.ball.z > -12.8 && s > 3.4) { F.end = VBOWL.run + s; let d = 0; F.q.pins.forEach((p, n) => { if (p && _vbDown(p)) d |= 1 << n; }); F.down = d; F.wait = (F.end + VBOWL.sweep) * 1000; if (F.here) _vbCheer(F); break; } if (_vnNow() - t1 > 8) break; }
}
function _vbHear(F, type, b, o) { if (type !== 'hit') return; const pin = b !== F.q.ball, ball = o.other === F.q.ball; if (pin && (ball || o.other && o.other.shape === 'cyl')) gardenSfx('vnpin', { k: Math.min(1, o.v / 5) }); else if (!pin && !o.other && Math.abs(b.x) > .5) gardenSfx('vngut'); }
function _vbCheer(F) { let n = 0; for (let i = 0; i < 10; i++) if (F.down >> i & 1) n++; F.took = n; const all = (F.up & ~F.down) === 0; F.big = all ? (F.up === 1023 ? 'strike' : 'spare') : F.up === 1023 && !n ? 'gutter' : ''; if (all) gardenSfx('vncheer', { k: F.up === 1023 ? 1 : .6 }); else if (!n) gardenSfx('vnoh'); }
vnAdd('bowl', {
  setup(R) { R.st = { up: 1023, k: 0, rolls: R.seats.map(() => []), last: -1 }; }, blank: (R) => ({ up: 1023, k: 0, rolls: R.seats.map(() => []), last: -1 }),
  state(R) { const S = R.st, b = [S.up, S.k, S.last]; for (const L of S.rolls) for (let i = 0; i < 21; i += 3) b.push([0, 1, 2].reduce((v, j) => v + (L[i + j] == null ? 15 : L[i + j]) * Math.pow(16, j), 0)); return b; },
  read(R, b) { const S = R.st; S.up = b[0]; S.k = b[1]; S.last = b[2]; S.rolls = R.seats.map((s, n) => { const L = []; for (let i = 0; i < 7; i++) { const v = b[3 + n * 7 + i]; for (let j = 0; j < 3; j++) { const r = Math.floor(v / Math.pow(16, j)) % 16; if (r < 15) L.push(r); } } return L; }); R.aim = null; },
  act(R, s, k, a) {
    if (k !== 'throw' || a.length < 5) return null; const q = [clamp0(a[0], -400, 400), clamp0(a[1], -900, 900), clamp0(a[2], 0, 100), clamp0(a[3], -100, 100), clamp0(a[4], -200, 200)];
    return { a: q, until: () => { vnBowlStep(R.fx); return R.fx.wait && R.fx.t * 1000 >= R.fx.wait; }, then: () => {
      const S = R.st, F = R.fx, L = S.rolls[s]; let n = 0; for (let i = 0; i < 10; i++) if (F.down >> i & 1) n++; L.push(n); S.up &= ~F.down; S.last = n; const sc = vnBowlScore(L, R.u), last = sc.f.length - 1, was = _vbFrame(vnBowlScore(L.slice(0, -1), R.u)); R.seats[s].sc = sc.total || 0; const done = sc.f[was].done; S.k++;
      R.fx = null; if (done) { S.up = 1023; S.k = 0; const nx = _vbNext(R, s); if (nx < 0) { vnEnd(R); return; } vnNext(R, nx); } else { if (!S.up) S.up = 1023; void last; vnNext(R, s); } } };
  },
  play(R, s, k, a) { R.fx = { s, a, t0: _vnNow(), t: 0, up: R.st.up, q: null, n: 0, at: 0, end: null, wait: 0, here: vnHere(R) }; R.aim = null; },
  think(R, s) {
    const S = R.st, z = Math.random, g = () => (z() + z() + z() - 1.5) / 1.5, skill = .05 + (gardenHash('bowl' + vnFolkId(R, s)) % 5) * .035; let aim = .085; if (S.up !== 1023) { let sx = 0, sw = 0; for (let n = 0; n < 10; n++) if (S.up >> n & 1) { const p = vnPinAt(n), w = 1 / (1 + (VBOWL.head - p.z) * 5); sx += p.x * w; sw += w; } aim = sx / sw; } const side = z() < .5 ? -1 : 1; if (S.up === 1023) aim *= side; const x = g() * .05 - aim * .4; return { k: 'throw', a: [x * 1000, (aim + g() * skill * 1.6) * 1000, 48 + g() * 22 + 8, g() * 16, 0] };
  }, pause: 1100,
  run(R) { vnBowlStep(R.fx); }, frame(R, me, dt) { _vbAim(R, me, dt); },
  note: (R, s) => R.seats[s].sc, chip: (R, n) => { const S = vnBowlScore(R.st.rolls[n] || [], R.u); return S.over ? S.total : (S.total || 0) + (S.pins ? '' : ''); },
  hud(R, me) {
    const S = R.st, F = vnBowlFx(R); if (F) { if (F.big && F.end) return { say: F.big === 'strike' ? 'STRIKE!' : F.big === 'spare' ? 'Spare!' : 'In the gutter.' }; return { say: F.end && F.took != null ? (F.took === 1 ? 'One pin.' : F.took + ' pins.') : '' }; }
    if (R.s !== me) return { say: vnName(R, R.s) + (R.seats[R.s].w < 0 ? ' chalks a thumb and looks at the pins.' : ' is up.') }; const A = R.aim || {}, left = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => S.up >> n & 1).length;
    return { say: S.k && S.up !== 1023 ? left + (left === 1 ? ' pin' : ' pins') + ' left. One more ball.' : '', keys: A.hold ? [['A D', 'spin'], ['Let go', 'throw']] : [['A D', 'step across'], ['← →', 'or the mouse: aim'], ['Hold click', 'swing']] };
  },
  key(R, me, k, down, rep) { if (k !== 'Space' && k !== 'Enter' && k !== 'e') return false; const A = R.aim; if (R.s !== me || !A || R.fx) return true; if (down && !rep && !A.hold) { A.hold = 1; A.h0 = _vnNow(); gardenSfx('swish'); } else if (!down && A.hold) _vbGo(R, A); return true; },
  mouse(R, me, t, ev) { const A = R.aim; if (R.s !== me || !A || R.fx) return false; if (t === 'move') { if (A.hold) { A.spin = clamp0((ev.clientX - A.mx) / 1.6, -100, 100); return true; } const p = window.Vale3D && Vale3D.venuePoint(ev.clientX, ev.clientY); if (p) { const H = vnLane(R), z = Math.min(-6.2, p.z), f = (VBOWL.foul - VBOWL.head) / (VBOWL.foul - z); A.to = clamp0(A.x + (p.x - H.x - A.x) * f, -.9, .9); } return true; } if (t === 'down') { A.hold = 1; A.h0 = _vnNow(); A.mx = ev.clientX; gardenSfx('swish'); return true; } if (t === 'up' && A.hold) { _vbGo(R, A); return true; } if (t === 'wheel') { A.x = clamp0(A.x + (ev.deltaY > 0 ? .04 : -.04), -.4, .4); return true; } return false; },
});
/** The first stretch of the way the ball would take, for the marks on the boards. */
function vnBowlGuide(A) { const now = _vnNow(), key = [A.x, A.aim, A.spin, A.hold ? A.pw : 60].map(n => Math.round(n * 50)).join(); if (A.g && (A.gk === key || now - A.ga < 90)) return A.g; A.gk = key; A.ga = now; const q = _vbWorld(0, null), out = []; _vbThrow(q, [A.x * 1000, A.aim * 1000, A.hold ? A.pw : 60, A.spin, 0]); let at = -5.5; for (let i = 0; i < 260 && at > -10.4; i++) { q.W.step(1 / 120); if (q.ball.z < at) { out.push([q.ball.x, q.ball.z]); at -= .55; } } return A.g = out; }
const clamp0 = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
/** Is this round in the hall I am standing in (so I hear it)? */
const vnHere = (R) => !!(_vnh.hall && R.i.startsWith(_vnh.hall + ':'));
const vnLane = (R) => _vnUnit(VENUE_HALLS.bowling, R.i) || { x: 0 };
function _vbNext(R, s) { const n = R.seats.length; for (let j = 1; j <= n; j++) { const q = (s + j) % n; if (!vnBowlScore(R.st.rolls[q], R.u).over) { const f = Math.min(...R.seats.map((_, m) => _vbFrame(vnBowlScore(R.st.rolls[m], R.u)))); for (let m = 0; m < n; m++) { const p = (s + 1 + m) % n; if (_vbFrame(vnBowlScore(R.st.rolls[p], R.u)) === f && f < R.u) return p; } return q; } } return -1; }
/** My turn: where I stand, where I look, how far back the ball is. */
function _vbAim(R, me, dt) {
  if (R.ph !== 'play' || R.s !== me || R.fx) { R.aim = null; return; } const A = R.aim || (R.aim = { x: 0, aim: 0, to: null, spin: 0, pw: 0, hold: 0, t: 0 }), d = (vnHeld('d') ? 1 : 0) - (vnHeld('a') ? 1 : 0), e = (vnHeld('ArrowRight') ? 1 : 0) - (vnHeld('ArrowLeft') ? 1 : 0); A.t += dt;
  if (A.hold) { const u = (_vnNow() - A.h0) / 1500; const w = (u - 1) % 2; A.pw = clamp0(100 * (u < 1 ? u : 1 - .75 * (w < 1 ? w : 2 - w)), 0, 100); if (d || e) A.spin = clamp0(A.spin + (d || e) * 130 * dt, -100, 100); if (u > 5) _vbGo(R, A); }
  else { A.x = clamp0(A.x + d * .55 * dt, -.4, .4); if (e) { A.to = null; A.aim = clamp0(A.aim + e * .5 * dt, -.9, .9); } if (A.to != null) A.aim += (A.to - A.aim) * (1 - Math.exp(-dt * 12)); }
}
function _vbGo(R, A) { const over = Math.max(0, A.pw - 88) / 12, g = (Math.random() + Math.random() - 1); const a = [A.x * 1000, A.aim * 1000, A.pw, A.spin, g * (12 + over * 150)]; R.aim = null; vnAct(R.i, 'throw', a); }
/* the sounds of it */
_gsSfx.vnroll = (c, o, t, R, x) => { const d = Math.max(.6, x.k || 1.4); _gsHiss(c, o, t, { type: 'lowpass', f: 210, f2: 420, q: .9, a: .1, d: d * 1.05, peak: .2 }); _gsTone(c, o, t, { type: 'triangle', f: 58, f2: 74, a: .06, d: d * 1.02, peak: .07, lp: 260 }); };
_gsSfx.vnpin = (c, o, t, R, x) => { const k = .35 + (x.k || .4) * .65; for (let i = 0; i < 2; i++) { const f = 620 + R() * 520; _gsTone(c, o, t + i * .012, { type: 'triangle', f, f2: f * .82, a: .001, d: .055 + R() * .04, peak: .11 * k, lp: 3600 }); } _gsHiss(c, o, t, { f: 1500 + R() * 900, q: 1.1, a: .001, d: .035, peak: .1 * k }); };
_gsSfx.vngut = (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 120, f2: 70, a: .003, d: .16, peak: .14, lp: 500 }); };
_gsSfx.vncheer = (c, o, t, R, x) => { const k = x.k || 1; for (let i = 0; i < 16 * k; i++) _gsHiss(c, o, t + .05 + R() * .9, { f: 900 + R() * 900, q: 1.4, a: .002, d: .04, peak: .05 }); [392, 523, 659, 784].slice(0, k > .8 ? 4 : 3).forEach((f, i) => _gsPluck(c, o, t + i * .09, f, .05, .7, 0)); };
_gsSfx.vnoh = (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 300, f2: 190, a: .04, d: .5, peak: .04, lp: 900 }); _gsTone(c, o, t + .02, { type: 'triangle', f: 240, f2: 150, a: .05, d: .5, peak: .03, lp: 800 }); };
vnHall('bowling', { name: 'The Ninth Pin', w: 13, walk: { x0: -6, x1: 6, z0: -4.4, z1: -.4 }, blocks: [[4.9, -1.7, .75, 1.7]], units: ['one', 'two', 'three', 'four'].map((w, i) => ({ n: i + 1, g: 'bowl', x: -4.2 + i * 2.1, z: -3.5, tip: 'Bowl on lane ' + w })),
  say: 'The Ninth Pin. Four lanes, waxed on Tuesdays. The tenth pin was found in the river in 1871 and put back without comment.', how: 'Go up to a lane and click it. The shoes find you.' });
