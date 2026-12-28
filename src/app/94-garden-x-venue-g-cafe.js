/* ============================================================
   THE QUIET SPOON: cook and serve, one to four of you at once, on your own feet. Guests sit down and think of something; you fetch, fry, pour, carry, clear away.
   Everybody walks as they always do; a click does the sensible thing at whatever you stand by. The host keeps the room; clocks run on every page by themselves.
     VCF.at      the places: { k: kind, x, z (where you stand) }, then the eight chairs (8 + n)
     things      1 tea 2 coffee 3 cake 4 batter 5 raw eggs 6 pancakes 7 fried eggs 8 burnt 9 dirty plate
   R.st: { T (s, how long it lasts), t, h: per seat [right, left], m: { machine: [thing, s] }, g: per chair { f (villager, -1 none), a, b (what they want; minus = has it), t (s in this mood), p: 0 nobody 1 waiting 2 eating 3 offended 4 a dirty plate },
           till, run, ok, lost, sv: per seat, how many plates }
   ============================================================ */
const VCF = Object.freeze({
  at: [{ k: 'tea', x: -5.0, z: -6.0 }, { k: 'coffee', x: -3.75, z: -6.0 }, { k: 'batter', x: -2.35, z: -6.0 }, { k: 'eggs', x: -1.2, z: -6.0 }, { k: 'pan', x: .1, z: -6.0 }, { k: 'pan', x: 1.3, z: -6.0 }, { k: 'cake', x: 2.75, z: -6.0 }, { k: 'sink', x: 4.4, z: -6.0 }],
  tables: [[-4.3, -3.35], [-1.45, -3.35], [1.45, -3.35], [4.3, -3.35]], side: .66, brew: { tea: 3, coffee: 2.4 }, fry: { 4: 5, 5: 3.6 }, burn: 7, eat: 6.5, huff: 2.4,
  time: { 1: 120, 2: 150, 3: 180 }, every: { 1: 7.4, 2: 5.6, 3: 4.6 }, calm: { 1: 46, 2: 40, 3: 36 }, two: { 1: .15, 2: .4, 3: .55 }, par: { 1: [25, 60, 95], 2: [40, 90, 140], 3: [45, 110, 165] },
  name: ['', 'tea', 'coffee', 'cake', 'batter', 'raw eggs', 'pancakes', 'fried eggs', 'something black', 'a dirty plate'], more: { 4: 6, 5: 7 },
});
const vcfChair = (n) => { const T = VCF.tables[n >> 1], s = n % 2 ? 1 : -1; return { x: T[0] + s * VCF.side, z: T[1], s }; };
/** Where a hand may reach: the nearest place that would do something for me, or the nearest of all. -> index or -1 */
function vcfNear(R, me, x, z) { let b = -1, bd = 9; const S = R.st; for (let i = 0; i < 16; i++) { const q = i < 8 ? VCF.at[i] : vcfChair(i - 8), d = Math.hypot(q.x - x, (q.z - z) * (i < 8 ? .9 : 1)); if (d > (i < 8 ? 1.0 : 1.15)) continue; const w = d - (vcfWhat(S, me, i) ? .7 : 0); if (w < bd) { bd = w; b = i; } } return b; }
/** What a click does there for this pair of hands: [verb, words, hand] or null. */
function vcfWhat(S, me, i) {
  const h = S.h[me]; if (!h) return null; const free = h[0] ? h[1] ? -1 : 1 : 0; if (i >= 8) { const g = S.g[i - 8]; if (g.p === 4) return free >= 0 ? ['clear', 'Clear the plate', free] : null; if (g.p !== 1) return null; for (const s of [0, 1]) if (h[s] && (g.a === h[s] || g.b === h[s])) return ['serve', 'Serve ' + VCF.name[h[s]], s]; return null; }
  const A = VCF.at[i], M = S.m[i]; if (A.k === 'tea' || A.k === 'coffee') { const it = A.k === 'tea' ? 1 : 2; if (!M[0]) return ['brew', A.k === 'tea' ? 'Put the kettle on' : 'Pull a coffee', 0]; return M[1] >= VCF.brew[A.k] && free >= 0 ? ['take', 'Take the ' + VCF.name[it], free] : null; }
  if (A.k === 'batter' || A.k === 'eggs' || A.k === 'cake') return free >= 0 ? ['take', A.k === 'cake' ? 'Cut some cake' : A.k === 'eggs' ? 'Take two eggs' : 'Take some batter', free] : null;
  if (A.k === 'pan') { if (!M[0]) { for (const s of [0, 1]) if (VCF.fry[h[s]]) return ['fry', h[s] === 4 ? 'Fry the pancakes' : 'Fry the eggs', s]; return null; } return (M[0] > 5 || M[1] >= VCF.fry[M[0]]) && free >= 0 ? ['take', M[1] > VCF.fry[M[0]] + VCF.burn ? 'Take it away, quickly' : 'Off the fire', free] : null; }
  if (A.k === 'sink') { for (const n of [9, 8, 4, 5, 6, 7, 3, 1, 2]) for (const s of [0, 1]) if (h[s] === n) return n > 7 ? ['wash', n === 9 ? 'Wash up' : 'Say no more about it', s] : ['bin', 'Throw it away', s]; } return null;
}
const _vcfPan = (M) => (M[1] >= VCF.fry[M[0]] + VCF.burn ? 8 : VCF.more[M[0]]);
const _vcfBlank = (R) => ({ T: VCF.time[R.u] || 120, t: 0, h: R.seats.map(() => [0, 0]), sv: R.seats.map(() => 0), m: { 0: [0, 0], 1: [0, 0], 4: [0, 0], 5: [0, 0] }, g: Array.from({ length: 8 }, () => ({ f: -1, a: 0, b: 0, t: 0, p: 0 })), till: 0, run: 0, ok: 0, lost: 0 });
/** The clocks, the same on every page. */
function _vcfClock(S, dt) { S.t += dt; for (const i in S.m) if (S.m[i][0]) S.m[i][1] += dt; for (const g of S.g) if (g.p) g.t += dt; }
const vcfCalm = (R, g) => VCF.calm[R.u] + (g.b ? 12 : 0);
const vcfStars = (R) => { const P = VCF.par[R.u], k = 1 + .55 * (R.seats.length - 1), S = R.st; return P.filter(p => S.till >= p * k).length; };
vnAdd('cafe', {
  walk: true, min: 1,
  setup(R) { R.st = _vcfBlank(R); R.next = 1.2; R.seen = []; }, blank: _vcfBlank, grow(R, s) { R.st.h[s] = [0, 0]; R.st.sv[s] = 0; }, shrink(R, s) { if (R.st) { R.st.h.splice(s, 1); R.st.sv.splice(s, 1); } },
  state(R) { const S = R.st; return [Math.round(S.t * 10), S.till, S.run, S.ok, S.lost, ...[0, 1, 4, 5].flatMap(i => [S.m[i][0], Math.min(9999, Math.round(S.m[i][1] * 10))]), ...S.g.flatMap(g => [g.f, g.a, g.b, Math.round(g.t * 10), g.p]), ...S.h.flat(), ...S.sv]; },
  read(R, b) { const S = R.st, n = R.seats.length; let i = 0; const was = S.till; S.t = b[i++] / 10; S.till = b[i++]; S.run = b[i++]; S.ok = b[i++]; S.lost = b[i++]; for (const m of [0, 1, 4, 5]) S.m[m] = [b[i++], b[i++] / 10]; for (const g of S.g) { g.f = b[i++]; g.a = b[i++]; g.b = b[i++]; g.t = b[i++] / 10; g.p = b[i++]; } S.h = R.seats.map(() => [b[i++], b[i++]]); S.sv = R.seats.map(() => b[i++]); if (S.till > was && R.lastTill != null) _vcfHeard(R, 'till'); R.lastTill = S.till; if (n) R.cl = _vnNow(); },
  act(R, s, k, a) {
    if (k !== 'use') return null; const S = R.st, i = a[0], w = i >= 0 && i < 16 ? vcfWhat(S, s, i) : null; if (!w || S.t > S.T) return null; const h = S.h[s], [v, , n] = w;
    if (v === 'brew') S.m[i] = [i + 1, 0]; else if (v === 'fry') { S.m[i] = [h[n], 0]; h[n] = 0; } else if (v === 'take') { const A = VCF.at[i]; if (A.k === 'pan') { h[n] = _vcfPan(S.m[i]); S.m[i] = [0, 0]; } else if (S.m[i]) { h[n] = i + 1; S.m[i] = [0, 0]; } else h[n] = { batter: 4, eggs: 5, cake: 3 }[A.k]; }
    else if (v === 'wash' || v === 'bin') h[n] = 0; else if (v === 'clear') { const g = S.g[i - 8]; Object.assign(g, { f: -1, a: 0, b: 0, t: 0, p: 0 }); h[n] = 9; }
    else if (v === 'serve') { const g = S.g[i - 8], it = h[n]; h[n] = 0; if (g.a === it) g.a = -it; else g.b = -it; S.sv[s]++; R.seats[s].sc = S.sv[s]; if (g.a <= 0 && g.b <= 0) { const left = 1 - g.t / vcfCalm(R, g), items = g.b ? 2 : 1; S.run++; S.ok++; const pay = 4 * items + Math.round(Math.max(0, left) * 4) + Math.min(4, S.run >> 2); S.till += pay; R.lastPay = pay; g.p = 2; g.t = 0; } else g.t = Math.max(0, g.t - 8); }
    _vcfHeard(R, v, i); return { now: 1 };
  },
  tick(R, dt) {
    const S = R.st; _vcfClock(S, dt); if (S.t >= S.T + 1.2) { R.x = 1; for (let s = 0; s < R.seats.length; s++) R.seats[s].x = S.till; vnEnd(R); return; } if (S.t >= S.T) return;
    for (const g of S.g) { if (g.p === 1 && g.t > vcfCalm(R, g)) { g.p = 3; g.t = 0; S.run = 0; S.lost++; vnDirty(R); _vcfHeard(R, 'huff'); } else if (g.p === 2 && g.t > VCF.eat) { g.p = 4; g.t = 0; g.f = -1; vnDirty(R); } else if (g.p === 3 && g.t > VCF.huff) { Object.assign(g, { f: -1, a: 0, b: 0, t: 0, p: 0 }); vnDirty(R); } }
    if (S.t > R.next && S.t < S.T - 16) { R.next = S.t + VCF.every[R.u] / (1 + .5 * (R.seats.length - 1)) * (.75 + Math.random() * .5) * (S.t < 15 ? .7 : 1); const free = S.g.map((g, n) => n).filter(n => !S.g[n].p); if (free.length) { const n = free[Math.floor(Math.random() * free.length)], L = vnHands(R).filter(f => !S.g.some(g => g.f === f) && !R.seen.includes(f)), z = Math.random; if (L.length) { const I = R.u === 1 ? [1, 2, 3, 6] : [1, 2, 3, 6, 7, 7], a = I[Math.floor(z() * I.length)]; let b = z() < VCF.two[R.u] ? I[Math.floor(z() * I.length)] : 0; if (b === a) b = a === 2 ? 3 : 2; Object.assign(S.g[n], { f: L[Math.floor(z() * L.length)], a, b, t: -1.6, p: 1 }); R.seen.push(S.g[n].f); if (R.seen.length > 4) R.seen.shift(); vnDirty(R); _vcfHeard(R, 'door'); } } }
  },
  /* every page: a guest's clocks run between the host's words */ frame(R, me, dt) { if (R.guest && R.ph === 'play' && R.st) _vcfClock(R.st, dt); if (R.ph === 'play' && typeof _grm !== 'undefined' && _grm.on) { const q = vnAt(VENUE_HALLS.cafe, _grm.me.x, _grm.me.y); R.near = me < 0 ? -1 : vcfNear(R, me, q.x, q.z); } },
  stars: vcfStars, note: (R) => R.st.till,
  hud(R, me) { const S = R.st, left = Math.max(0, Math.ceil(S.T - S.t)), w = R.near >= 0 ? vcfWhat(S, me, R.near) : null, m = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); return { say: `${m}   Till ${S.till}${S.run > 3 ? '   ' + S.run + ' in a row' : ''}`, keys: w ? [['Click', w[1]]] : [['WASD', 'walk'], ['Click', 'the counter, the tables']] }; },
  chip: (R, n) => R.st && R.st.sv[n] ? String(R.st.sv[n]) : '',
  over(R) { const S = R.st || {}, n = vcfStars(R); return ['The cat could have done better. The cat says so.', 'Fed, more or less.', 'A good service.', 'They are talking of nothing else.'][n] + ` ${S.till} in the till.`; },
  key(R, me, k, down, rep) { if (k !== 'e' && k !== 'Space' && k !== 'Enter') return false; if (down && !rep && R.near >= 0) { const w = vcfWhat(R.st, me, R.near); if (w) { vnAct(R.i, 'use', [R.near]); if (R.guest) _vcfHeard(R, w[0], R.near); R.did = _vnNow(); } else gardenSfx('vnscuff', { k: .4 }); } return true; },
  /* (for trying it out) one errand at a time, a second or so of walking between */
  robot(R, s, now) {
    const q = R.bots || (R.bots = {}), B = q[s] || (q[s] = { at: now + 800, i: -1 }); if (now < B.at) return; const S = R.st, h = S.h[s], go = (i) => { const p = i < 8 ? VCF.at[i] : vcfChair(i - 8), o = B.i < 0 ? { x: 0, z: -2 } : B.i < 8 ? VCF.at[B.i] : vcfChair(B.i - 8); B.i = i; const d = Math.hypot(p.x - o.x, p.z - o.z) / 3.4 * 1000 + 260; B.at = now + d; setTimeout(() => { if (R.ph === 'play') vnAct(R.i, 'use', [i]); }, d - 60); }, can = (i) => vcfWhat(S, s, i);
    for (let i = 8; i < 16; i++) { const w = can(i); if (w && w[0] === 'serve') return go(i); } if (h[0] === 8 || h[1] === 8 || h[0] === 9 && (h[1] === 9 || !S.g.some(g => g.p === 4)) || h[1] === 9) return go(7); for (const i of [4, 5]) { const w = can(i); if (w) return go(i); } const need = {}; for (const g of S.g) if (g.p === 1) for (const n of [g.a, g.b]) if (n > 0) need[n] = (need[n] || 0) + 1; for (const p of R.st.h) for (const n of p) if (n) need[VCF.more[n] || n] = (need[VCF.more[n] || n] || 0) - 1; for (const i of [4, 5]) if (S.m[i][0]) need[VCF.more[S.m[i][0]]] = (need[VCF.more[S.m[i][0]]] || 0) - 1;
    for (const [n, i] of [[6, 2], [7, 3]]) if (need[n] > 0 && can(i) && (!S.m[4][0] || !S.m[5][0])) return go(i); for (const [n, i] of [[1, 0], [2, 1]]) { const w = can(i); if (w && w[0] === 'brew' && need[n] > 0) return go(i); if (w && w[0] === 'take' && need[n] > 0) return go(i); } if (need[3] > 0 && can(6)) return go(6); for (let i = 8; i < 16; i++) { const w = can(i); if (w) return go(i); } if (h[0] === 4 || h[0] === 5) return go(7); B.at = now + 300;
  },
});
function _vcfHeard(R, v, i) { if (!vnHere(R)) return; const at = { brew: i === 1 ? 'vnsteam' : 'vnpour', fry: 'vnsizzle', take: 'vncup', clear: 'vnplates', wash: 'vnwash', bin: 'vnthud', serve: 'vncup', till: 'vntill', huff: 'vnhuff', door: 'vnbell' }[v]; if (at) gardenSfx(at, { k: .7 }); if (v === 'serve' && !R.guest && R.lastPay) { gardenSfx('vntill', { at: .12 }); R.lastPay = 0; } }
_gsSfx.vncup = (c, o, t, R) => { for (let i = 0; i < 2; i++) _gsTone(c, o, t + i * .05, { type: 'triangle', f: 1900 + R() * 500, a: .001, d: .06, peak: .05, lp: 5000 }); };
_gsSfx.vnplates = (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsTone(c, o, t + i * .045 + R() * .02, { type: 'triangle', f: 1300 + R() * 900, a: .001, d: .08, peak: .05, lp: 5200 }); };
_gsSfx.vnpour = (c, o, t) => { _gsHiss(c, o, t, { f: 900, q: 1.6, a: .15, d: .9, peak: .07 }); };
_gsSfx.vnsteam = (c, o, t) => { _gsHiss(c, o, t, { f: 4200, q: .8, a: .08, d: .7, peak: .06 }); _gsTone(c, o, t, { type: 'sawtooth', f: 90, a: .1, d: .6, peak: .03, lp: 300 }); };
_gsSfx.vnsizzle = (c, o, t, R) => { _gsHiss(c, o, t, { f: 5200, q: .6, a: .02, d: 1.3, peak: .07 }); for (let i = 0; i < 9; i++) _gsHiss(c, o, t + R() * 1.1, { f: 2600 + R() * 2600, q: 2, a: .001, d: .03, peak: .08 }); };
_gsSfx.vnwash = (c, o, t, R) => { for (let i = 0; i < 3; i++) _gsHiss(c, o, t + i * .14, { f: 1200 + R() * 500, q: 1.1, a: .04, d: .16, peak: .07 }); };
_gsSfx.vntill = (c, o, t) => { _gsBell(c, o, t, 1568, .07, .7, 0); _gsHiss(c, o, t + .05, { f: 3200, q: 1, a: .001, d: .05, peak: .06 }); };
_gsSfx.vnbell = (c, o, t) => { _gsBell(c, o, t, 2093, .035, .6, 0); _gsBell(c, o, t + .13, 1760, .03, .7, 0); };
_gsSfx.vnhuff = (c, o, t) => { _gsHiss(c, o, t, { type: 'lowpass', f: 700, q: .8, a: .05, d: .3, peak: .1 }); _gsTone(c, o, t + .3, { type: 'triangle', f: 196, f2: 147, a: .01, d: .3, peak: .1, lp: 900 }); };
vnHall('cafe', { name: 'The Quiet Spoon', w: 13, walk: { x0: -6.0, x1: 6.0, z0: -6.05, z1: -.35 }, tables: [[3.5, -1.3]], regulars: ['perpetua', 'avens', 'hollin', 'quince'], units: [{ n: 1, g: 'cafe', x: -.0, z: -5.6, tip: 'Tie on an apron' }],
  blocks: VCF.tables.map(([x, z]) => [x, z, .95, .5]), say: 'The Quiet Spoon. It has never been quiet, and the spoon is missing.', how: 'Go to the counter and click it.' });
