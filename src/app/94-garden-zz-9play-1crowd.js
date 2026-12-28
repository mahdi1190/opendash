/* ============================================================
   HIDE IN THE CROWD. One of you puts on somebody else's coat and does three small errands in a square full of people; the other has three
   accusations. The people of the square are the same on every screen (their two and a half minutes come from the round's number), they stop
   where people stop, and now and then they do something odd, as people do. Walking like one of them is the whole skill.
     CROWD        the rules          CROWD_DOES   what may be done at each kind of place: [the errand, the pose, what they say of it after]
     R.st         { n (which turn), f: 0 eyes shut 1 looking 2 it is out, at (the round's age when it began, ms), h (who hides: a seat), left (accusations),
                    did (errands done, bits), when [s], bad [cast numbers wrongly accused], why (how it ended: 1 caught 2 errands done 3 out of time 4 no accusations left),
                    b: the hider's body { x, y, yaw, sp, p (pose) }, w: the villager who watches { x, y, yaw, sp, sus }, t (whom they are after, -1) }
     crowdCast(R) { P: places, E: the three errands (kinds), L: legs per person, me: which of them is the hider }     made from the round's number and the turn
   Alone: a villager hides (they give themselves away: they never dawdle, and they watch you), then you hide from a villager who goes by what looks odd.
   ============================================================ */
const CROWD = Object.freeze({ people: 15, ready: 6, turn: 150, show: 5, blame: 3, need: 3, hold: 3.2, reach: 1.05, near: 2.7, walk: 1.16, hurry: 2.05, clue: 7, watch: 8.5, rest: 22 });
/** Seconds before another errand can be done: straight from one to the next is how strangers walk. */
const _crRest = (R) => { const S = R.st; return S.did ? Math.max(0, Math.max(...S.when) + CROWD.rest - _crClock(R)) : 0; };
const CROWD_DOES = Object.freeze({
  read: ['Read the notice', 'readup', 'The notice has been read'], buy: ['Ask the price of something', 'reach', 'Something has been priced'], pump: ['Draw some water', 'pump', 'The pump has been used'], gaze: ['Look in at a window', 'peer', 'A window has been looked in at'],
  hear: ['Listen to the music', 'listen', 'Somebody has heard the music'], wait: ['Ask when the tram comes', 'look', 'Somebody has asked about the tram'], lean: ['Lean by a doorway', 'lean', 'A doorway has been leant at'], chat: ['Pass the time of day', 'talk', 'Somebody has passed the time of day'],
});
const CROWD_POSES = Object.freeze(['idle', 'look', 'talk', 'stretch', 'readup', 'reach', 'pump', 'peer', 'listen', 'lean', 'shrug', 'bow', 'think']);
const CROWD_ODD = Object.freeze(['look', 'stretch', 'think', 'peer', 'shrug', 'listen', 'point']);
const CROWD_NOT = Object.freeze(['“I came out for a cabbage.”', '“Do I look like anybody? I have spent years not looking like anybody.”', '“My mother warned me about this square.”', '“I am exactly who I was this morning, more is the pity.”', '“You are thinking of my brother. Everyone does.”', '“If I were pretending, I would have picked better shoes.”']);
/** Part of a walk, from a to b units along it. */
function _crCut(W, a, b) { const P = [], at = (d) => { let i = 1; while (i < W.P.length - 1 && W.P[i][2] < d) i++; const p = W.P[i - 1], q = W.P[i], n = q[2] - p[2] || 1, u = Math.max(0, Math.min(1, (d - p[2]) / n)); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }; P.push([...at(a), 0]); for (const p of W.P) if (p[2] > a + .05 && p[2] < b - .05) P.push([p[0], p[1], p[2] - a]); P.push([...at(b), b - a]); return { P, l: b - a }; }
function crowdPlaces(T) {
  if (T.crowd) return T.crowd; const by = {}; for (const p of T.posts) { const W = _ctyWalk(T.x, T.y, p.g[0], p.g[1], 0); if (!W || W.l > 30 || !playStand(p.x, p.y, .3) && ![0, 1.57, 3.14, 4.71].some(a => playStand(p.x + Math.cos(a) * .6, p.y + Math.sin(a) * .75, .4))) continue; (by[p.k] = by[p.k] || []).push(p); } const out = [], K = Object.keys(by).sort(); for (let n = 0; n < 6 && out.length < 16; n++) for (const k of K) { const p = by[k][n]; if (p && out.length < 16 && !out.some(q => _plD(q.x, q.y, p.x, p.y) < .85)) out.push({ k, x: p.x, y: p.y, fx: p.x + p.fx, fy: p.y + p.fz / .8 }); }
  return T.crowd = out;
}
const crowdCan = (T) => new Set(crowdPlaces(T).map(p => p.k)).size >= 3 && crowdPlaces(T).length >= 6;
function _crRoute(X, a, b, lane) { const k = a + '|' + b + '|' + lane; if (!X.ways.has(k)) { const p = X.P[a], q = X.P[b], W = _ctyWalk(p.x, p.y, q.x, q.y, lane); X.ways.set(k, W && W.l < 42 && W.P.length > 1 ? W : null); } return X.ways.get(k); }
/** The people of this turn. Only what is asked for is worked out, somebody at a time (`ms`: stop after so long). */
function crowdCast(R, ms) {
  const n = R.st.n; let X = R.cast; if (!X || X.n !== n) {
    const T = _plTownOf(R); if (!T) return null; const P = crowdPlaces(T), r = vnRand(R, 'crowd' + n), K = [...new Set(P.map(p => p.k))], E = []; while (E.length < CROWD.need && K.length) E.push(K.splice(Math.floor(r() * K.length), 1)[0]);
    X = R.cast = { n, T, P, E, L: [], N: Math.min(CROWD.people, Math.round(P.length * 1.4)), me: 0, from: Math.floor(r() * P.length), ways: new Map(), held: P.map(() => []), at: () => _crClock(R) }; X.me = Math.floor(r() * X.N);
  }
  const t0 = performance.now(); while (X.L.length < X.N) { X.L.push(X.L.length === X.me ? null : _crDay(R, X, X.L.length)); if (ms && performance.now() - t0 > ms) break; } return X;
}
/** What one of them does with their two and a half minutes. */
function _crDay(R, X, c) {
  const r = vnRand(R, 'cr' + X.n + '.' + c), P = X.P, L = [], end = CROWD.ready + CROWD.turn + CROWD.show + 20, pace = .86 + r() * .42, lane = r() < .7 ? .55 : -.5, free = (i, a, b) => !X.held[i].some(h => h[0] < b + 1.5 && h[1] > a - 1.5), odd = () => CROWD_ODD[Math.floor(r() * CROWD_ODD.length)];
  let i = Math.floor(r() * P.length), t = -r() * 12; for (let k = 0; k < 20 && !free(i, t, t + 14); k++) i = Math.floor(r() * P.length); const stay = (n) => { const p = P[i], e = t + n; X.held[i].push([t, e]); while (t < e - .5) { const q = Math.min(e, t + 4 + r() * 6), D = CROWD_DOES[p.k][1]; L.push({ t0: t, t1: q, x: p.x, y: p.y, fx: p.fx, fy: p.fy, pose: r() < .68 ? D : r() < .5 ? 'idle' : 'look', prop: '', seat: 0 }); t = q; } };
  stay(5 + r() * 13); while (t < end) {
    let j = -1, W = null; for (let k = 0; k < 14 && !W; k++) { const q = Math.floor(r() * P.length); if (q === i) continue; const w = _crRoute(X, i, q, lane); if (w && w.l > 1.5 && free(q, t + w.l / pace, t + w.l / pace + 12)) { j = q; W = w; } } if (!W) { stay(4 + r() * 5); continue; }
    const go = (w, v) => { L.push({ t0: t, t1: t + w.l / v, W: w, sp: v, prop: '' }); t += w.l / v; }, halt = (w, s) => { const p = w.P[w.P.length - 1], a = r() * 6.283; L.push({ t0: t, t1: t + s, x: p[0], y: p[1], fx: p[0] + Math.sin(a), fy: p[1] + Math.cos(a) / .8, pose: odd(), prop: '', seat: 0 }); t += s; }, z = r(), m = W.l * (.3 + r() * .4);
    if (W.l > 4 && z < .2) { const a = _crCut(W, 0, m); go(a, pace); halt(a, 1.5 + r() * 3.5); go(_crCut(W, m, W.l), pace); }   // stops in the middle of nowhere, for reasons of their own
    else if (W.l > 4 && z < .3) { const a = _crCut(W, 0, m); go(a, pace); halt(a, .8 + r()); const B = a.P.slice().reverse().map(p => [p[0], p[1], a.l - p[2]]); go({ P: B, l: a.l }, pace); stay(3 + r() * 5); continue; }   // forgot something
    else if (W.l > 4 && z < .4) { go(_crCut(W, 0, m), pace); go(_crCut(W, m, W.l), 1.85 + r() * .25); }   // late for something
    else go(W, pace); i = j; stay(5 + r() * 14);
  } return L;
}
/** Seconds since this turn began, on everybody's page. */
const _crClock = (R) => (R.st ? Math.max(0, (vnAge(R) - R.st.at) / 1000) : 0);
const _crLeft = (R) => Math.max(0, CROWD.ready + CROWD.turn - _crClock(R));
/** Where cast number c is now: { x, y, yaw }. */
function crowdAt(R, c) {
  const X = R.cast; if (!X) return null; if (c === X.me) return R.st.b; const L = X.L[c]; if (!L) return null; const s = _crClock(R); let g = null; for (const q of L) if (s >= q.t0 && s < q.t1) { g = q; break; } if (!g) return null; if (!g.W) return { x: g.x, y: g.y, sp: 0, yaw: Math.atan2(g.fx - g.x, (g.fy - g.y) * .8), p: g.pose };
  const P = g.W.P, d = (s - g.t0) * g.sp; let i = 1; while (i < P.length - 1 && P[i][2] < d) i++; const a = P[i - 1], b = P[i], u = Math.max(0, Math.min(1, (d - a[2]) / (b[2] - a[2] || 1))); return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, sp: g.sp, yaw: Math.atan2(b[0] - a[0], (b[1] - a[1]) * .8), p: 'idle' };
}
const _crId = (R, c) => 'k-' + R.r + '-' + R.st.n + '-' + c;
const _crHidMe = (R) => { const s = vnMe(R); return s >= 0 && R.st && R.st.h === s; };

/* ---------- the host ---------- */
function _crTurn(R) {
  const S = R.st; S.f = 0; S.at = Math.round(vnAge(R)); S.h = (S.n + 1) % R.seats.length; S.left = CROWD.blame + Math.max(0, R.seats.length - 2); S.did = 0; S.when = [0, 0, 0]; S.bad = []; S.why = 0; S.by = -1; R.cast = null; R.ai = null; const X = crowdCast(R); const p = X.P[X.from]; S.b = { x: p.x, y: p.y, yaw: Math.atan2(p.fx - p.x, (p.fy - p.y) * .8), sp: 0, p: 0 };
  const w = X.P[(X.from + Math.ceil(X.P.length / 2)) % X.P.length]; S.w = { x: X.T.x, y: X.T.y, yaw: Math.atan2(w.x - X.T.x, w.y - X.T.y), sp: 0, sus: 0 }; S.t = -1; vnDirty(R);
}
function _crOver(R, why, by) {
  const S = R.st; if (S.f !== 1) return; S.f = 2; S.why = why; S.by = by == null ? -1 : by; S.end = _crClock(R); const hid = why === 2 || why === 4; R.seats.forEach((q, n) => { if (hid ? n === S.h : n !== S.h) q.sc++; }); vnDirty(R);
}
/** Going somewhere on foot, for a villager's body: B { x, y, yaw, sp }, along M.W. */
function _crStep(B, M, v, dt) { if (!M.W) { B.sp = 0; return true; } M.d = Math.min(M.W.l, (M.d || 0) + v * dt); const P = M.W.P; let i = 1; while (i < P.length - 1 && P[i][2] < M.d) i++; const a = P[i - 1], b = P[i], u = Math.max(0, Math.min(1, (M.d - a[2]) / (b[2] - a[2] || 1))); B.x = a[0] + (b[0] - a[0]) * u; B.y = a[1] + (b[1] - a[1]) * u; if (b[2] > a[2]) B.yaw = Math.atan2(b[0] - a[0], (b[1] - a[1]) * .8); B.sp = v; if (M.d >= M.W.l) { M.W = null; B.sp = 0; return true; } return false; }
const _crFace = (B, x, y) => { B.yaw = Math.atan2(x - B.x, (y - B.y) * .8); };
/** A villager in somebody else's coat. What gives them away: they go straight, they never dawdle where there is nothing to do, and they keep an eye on you. */
function _crHider(R, dt) {
  const S = R.st, X = R.cast, B = S.b, now = _crClock(R); let A = R.ai; if (!A) { const r = vnRand(R, 'ai' + S.n), pick = (k) => { const L = X.P.map((p, i) => i).filter(i => X.P[i].k === k); return L[Math.floor(r() * L.length)]; }; const todo = []; X.E.slice().sort(() => r() - .5).forEach(k => { for (let i = 1 + Math.floor(r() * 2); i > 0; i--) todo.push([Math.floor(r() * X.P.length), 0]); todo.push([pick(k), 1 + X.E.indexOf(k)]); }); A = R.ai = { r, todo, at: X.from, M: {}, till: now + 4 + r() * 5 }; }
  let foe = null, fd = 9; R.seats.forEach((q, n) => { if (n === S.h) return; const p = _crWho(R, n); if (p) { const d = _plD(p.x, p.y, B.x, B.y); if (d < fd) { fd = d; foe = p; } } });
  if (A.M.W) { if (_crStep(B, A.M, fd < 2.6 ? 1.75 : 1.3, dt)) { const p = X.P[A.at]; _crFace(B, p.fx, p.fy); A.till = now + (A.job ? CROWD.hold + .4 : 1.6 + A.r() * 2.6); B.p = A.job ? CROWD_POSES.indexOf(CROWD_DOES[p.k][1]) : 1; } else B.p = 0; return; }
  if (!A.job && foe && fd < 5.5) _crFace(B, foe.x, foe.y); if (now < A.till) return; if (A.job) { _crDid(R, A.job - 1); A.job = 0; if (S.f !== 1) return; }
  let q = A.todo.shift(); if (!q) { const k = X.E.findIndex((_, i) => !(S.did >> i & 1)); q = k < 0 ? [Math.floor(A.r() * X.P.length), 0] : [X.P.findIndex(p => p.k === X.E[k]), k + 1]; } if (q[0] === A.at) { A.job = q[1]; const p = X.P[A.at]; _crFace(B, p.fx, p.fy); B.p = q[1] ? CROWD_POSES.indexOf(CROWD_DOES[p.k][1]) : 0; A.till = now + CROWD.hold; return; }
  const W = _crRoute(X, A.at, q[0], 0) || _ctyLine([B.x, B.y], [X.P[q[0]].x, X.P[q[0]].y]); A.M = { W, d: 0 }; A.at = q[0]; A.job = q[1]; B.p = 0;
}
/** Where a player who is looking for somebody stands. */
function _crWho(R, n) { const q = R.seats[n]; if (!q) return null; if (q.w < 0) return R.st.w; if (q.w === vnSlot()) return { x: _gw.px, y: _gw.py }; const A = _gll.actors.get(q.w); return A && Number.isFinite(A.x) ? A : null; }
/** A villager who watches: goes about, looks at people, and adds up what is odd about one of them. */
function _crWatcher(R, dt) {
  const S = R.st, X = R.cast, B = S.w, H = S.b, now = _crClock(R); let A = R.ai; if (!A) A = R.ai = { r: vnRand(R, 'ai' + S.n), M: {}, till: 0, still: 0, false: 34 + vnRand(R, 'aif' + S.n)() * 14, was: H.yaw };
  const dx = H.x - B.x, dz = (H.y - B.y) * .8, d = Math.hypot(dx, dz); let a = Math.atan2(dx, dz) - B.yaw; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); const sees = d < 1.6 || d < CROWD.watch && a < 1.05, by = X.P.some(p => _plD(p.x, p.y, H.x, H.y) < 1.35); A.still = H.sp > .2 ? 0 : A.still + dt; let turn = Math.abs(Math.atan2(Math.sin(H.yaw - A.was), Math.cos(H.yaw - A.was))); A.was = H.yaw; let u = -4.2;
  if (sees) { if (H.sp > 1.5) u = 26; else if (H.sp < .2 && !by && A.still > 3) u = 9; else if (H.p && by && R.doing && now - R.doing < .6) u = 7; else if (H.sp > .3 && d < 3.4 && a < .7) u = 3; else u = -2; if (turn > 1.4 && H.sp > .3) S.w.sus += 9; } S.w.sus = Math.max(0, Math.min(100, S.w.sus + u * dt * (1.15 - Math.min(.35, d / 26))));
  if (S.w.sus >= 100) { _crBlame(R, X.me, R.seats.findIndex((q, n) => n !== S.h && q.w < 0)); return; }
  if (now - CROWD.ready > A.false) { A.false = now - CROWD.ready + 32 + A.r() * 16; if (S.w.sus < 55) { let c = -1, cd = 6; for (let i = 0; i < X.N; i++) if (i !== X.me && !S.bad.includes(i)) { const p = crowdAt(R, i), q = p && _plD(p.x, p.y, B.x, B.y); if (p && q < cd) { cd = q; c = i; } } if (c >= 0) { _crBlame(R, c, R.seats.findIndex((q, n) => n !== S.h && q.w < 0)); return; } } }
  if (A.M.W) { if (!_crStep(B, A.M, S.w.sus > 60 ? 1.5 : 1.05, dt)) return; A.till = now + 1.5 + A.r() * 3; }
  const on = S.w.sus > 45 ? H : S.t >= 0 ? crowdAt(R, S.t) : null; if (on) _crFace(B, on.x, on.y); if (now < A.till) return; S.t = Math.floor(A.r() * X.N); const p = S.w.sus > 45 ? H : crowdAt(R, S.t); if (!p) return; const W = _ctyWalk(B.x, B.y, p.x, p.y, 0); if (W && W.l > 3.2 && W.l < 40) A.M = { W: _crCut(W, 0, W.l - 2.4), d: 0 }; else A.till = now + 2;
}
function _crDid(R, k) { const S = R.st; if (S.f !== 1 || S.did >> k & 1 || _crRest(R) > .5) return; S.did |= 1 << k; S.when[k] = Math.round(_crClock(R)); vnDirty(R); if (S.did === (1 << CROWD.need) - 1) _crOver(R, 2); }
function _crBlame(R, c, by) { const S = R.st, X = R.cast; if (S.f !== 1 || !X || S.bad.includes(c)) return; if (c === X.me) { _crOver(R, 1, by); return; } S.bad.push(c); S.left--; vnDirty(R); if (S.left <= 0) _crOver(R, 4, by); }
vnAdd('crowd', {
  walk: true, team: true, hid: (R) => (R.st && R.st.f < 2 && R.seats[R.st.h] ? R.seats[R.st.h].w : -1) , late: true,
  setup(R) { R.turns = R.u > 1 ? Math.max(R.u, R.seats.length) : 1; R.st = { n: 0, at: 0, f: 0, h: 0, left: 3, did: 0, when: [0, 0, 0], bad: [], why: 0, by: -1, b: { x: 0, y: 0, yaw: 0, sp: 0, p: 0 }, w: { x: 0, y: 0, yaw: 0, sp: 0, sus: 0 }, t: -1 }; _crTurn(R); },
  blank: () => ({ n: -1, at: 0, f: 0, h: 0, left: 3, did: 0, when: [0, 0, 0], bad: [], why: 0, by: -1, b: { x: 0, y: 0, yaw: 0, sp: 0, p: 0 }, w: { x: 0, y: 0, yaw: 0, sp: 0, sus: 0 }, t: -1 }),
  state(R) { const S = R.st, b = S.b, w = S.w; return [S.n, S.f, Math.floor(S.at / 1000), S.at % 1000, S.h, S.left, S.did, S.why, S.by, S.t, ...S.when, b.x * 80, b.y * 80, b.yaw * 1000, b.sp * 100, b.p, w.x * 80, w.y * 80, w.yaw * 1000, w.sp * 100, w.sus, S.bad.length, ...S.bad]; },
  read(R, a) {
    const S = R.st, was = S.f, n = S.n, me = _crHidMe(R), bad = S.bad.length, did = S.did; S.n = a[0]; S.f = a[1]; S.at = a[2] * 1000 + a[3]; S.h = a[4]; S.left = a[5]; S.did = a[6]; S.why = a[7]; S.by = a[8]; S.t = a[9]; S.when = a.slice(10, 13); const cut = S.n !== n, set = (B, i) => { const x = a[i] / 80, y = a[i + 1] / 80, far = cut || !B.x || _plD(B.x, B.y, x, y) > 3; if (far) { B.x = x; B.y = y; } B.tx = x; B.ty = y; B.yaw = a[i + 2] / 1000; B.sp = a[i + 3] / 100; };
    if (!me || !_crHidMe(R) || cut) { set(S.b, 13); S.b.p = a[17]; } set(S.w, 18); S.w.sus = a[22]; S.bad = a.slice(24, 24 + a[23]); if (cut) R.cast = null; if (cut || was !== S.f || bad !== S.bad.length || did !== S.did) _crTold(R, cut, was, bad);
  },
  act(R, s, k, a) {
    const S = R.st, X = R.cast; if (!X) return null; if (k === 'at' && s === S.h) { if (S.f > 1 || !S.set && S.f === 0 && _plD(a[0] / 80, a[1] / 80, S.b.x, S.b.y) > 4) return null; const B = S.b; B.x = a[0] / 80; B.y = a[1] / 80; B.yaw = a[2] / 1000; B.sp = Math.max(0, Math.min(2.4, a[3] / 100)); B.p = Math.max(0, Math.min(CROWD_POSES.length - 1, a[4])); B.tx = B.x; B.ty = B.y; if (a[5]) R.doing = _crClock(R); return { now: 1, quiet: 1 }; }
    if (S.f !== 1) return null; if (k === 'did' && s === S.h) { const e = a[0]; if (!(e >= 0 && e < CROWD.need) || !X.P.some(p => p.k === X.E[e] && _plD(p.x, p.y, S.b.x, S.b.y) < CROWD.reach + .7)) return null; _crDid(R, e); return { now: 1 }; }
    if (k === 'who' && s !== S.h && a[0] >= 0 && a[0] < X.N) { if (_vnNow() < (R.pause || 0)) return null; R.pause = _vnNow() + 900; _crBlame(R, a[0], s); return { now: 1 }; } return null;
  },
  tick(R, dt) {
    const S = R.st, now = _crClock(R); if (!R.cast) crowdCast(R); const sig = S.n + '.' + S.f + '.' + S.bad.length + '.' + S.did; if (R.sig !== sig) { const w = (R.sig || '-1.0.0.0').split('.').map(Number); R.sig = sig; _crTold(R, w[0] !== S.n, w[1], w[2]); }
    if (S.f === 0 && now >= CROWD.ready) { S.f = 1; vnDirty(R); } if (S.f === 1) { if (R.seats[S.h].w < 0) _crHider(R, dt); else if (!R.seats.some((q, n) => n !== S.h && q.w >= 0)) _crWatcher(R, dt); if (S.f === 1 && now >= CROWD.ready + CROWD.turn) _crOver(R, 3); }
    if (S.f === 2 && now > S.end + CROWD.show) { const n = R.seats.length, top = Math.max(...R.seats.map(q => q.sc)); if (S.n + 1 >= R.turns || n === 2 && top > R.turns / 2) { vnEnd(R); return; } S.n++; _crTurn(R); }
    if (_vnNow() - (R.told || 0) > 130) { R.told = _vnNow(); vnDirty(R); }
  },
  places: (R) => { const m = Math.max(...R.seats.map(q => q.sc)); return R.seats.map(q => (q.sc === m ? 0 : R.seats.length - 1)); }, note: (R, s) => R.seats[s].sc,
  over(R, me) { const P = vnPlaces(R), sc = R.seats.map(q => q.sc); return P.filter(p => !p).length > 1 ? 'Even. Neither of you can be trusted.' : P[me] === 0 ? `You win, ${sc[me]} to ${Math.max(0, ...sc.filter((_, n) => n !== me))}.` : `${vnName(R, P.indexOf(0))} wins. The coat goes back to its owner.`; },
  hud(R, me) { return _crHud(R, me); },
  btn(R, me, n) { if (_crHidMe(R) && n >= 1 && n <= 3) { R.pose = [0, 1, 2, 3][n]; R.poseT = _vnNow() + 3200; } if (n === 9) _crAbove(R); if (n === 8) _crPoint(R, me); },
  key(R, me, k, down, rep) { if (R.ph !== 'play') return false; if (k === 'e' || k === 'Enter') { if (_crHidMe(R)) { R.hold = down; if (!down) R.holdAt = 0; } else if (down && !rep) _crPoint(R, me); return true; } return false; },
  mouse(R, me, t, ev) { if (_crHidMe(R) || R.st.f !== 1) return false; if (t === 'move') { R.mx = ev.clientX; R.my = ev.clientY; R.mt = _vnNow(); return false; } if (t !== 'down' || !R.above) return false; R.mx = ev.clientX; R.my = ev.clientY; R.mt = _vnNow(); _crAim(R); if (R.aim >= 0) { _crPoint(R, me); return true; } return false; },
  out(R, me, dt) { _crOut(R, me, dt); },
  close(R) { _crAbove(R, false); R.cast = null; },
  /* (for trying it out) */
  robot(R, s, now) { const S = R.st; if (!S || S.f !== 1 || !R.cast) return; if (S.h === s) { if (!R.bot) R.bot = {}; const X = R.cast, k = X.E.findIndex((_, i) => !(S.did >> i & 1)); if (k < 0) return; const p = X.P.find(q => q.k === X.E[k]), d = _plD(p.x, p.y, S.b.x, S.b.y) || .001; if (d > .4) { const m = Math.min(d, 1.1 * .016) / d; S.b.x += (p.x - S.b.x) * m; S.b.y += (p.y - S.b.y) * m; S.b.sp = 1.1; R.bot.t = now; } else if (now - R.bot.t > 3500) { R.bot.t = now; vnAct(R.i, 'did', [k]); } if (now - (R.bot.s || 0) > 125) { R.bot.s = now; vnAct(R.i, 'at', [S.b.x * 80, S.b.y * 80, S.b.yaw * 1000, S.b.sp * 100, 0, 0]); } } else if (_crClock(R) > 60 && now > (R.kk || 0)) { R.kk = now + 9000; const r = vnRand(R, 'bot' + s + Math.round(now)); vnAct(R.i, 'who', [r() < .3 ? R.cast.me : Math.floor(r() * R.cast.N)]); } },
});

/* ---------- my own page ---------- */
/** Something has changed: a word, a sound. */
function _crTold(R, cut, was, bad) {
  const S = R.st, me = vnMe(R); if (me < 0) return; if (cut) { R.led = -1; R.hold = false; R.holdAt = 0; R.pose = 0; _crAbove(R, false); return; } if (S.f === 1 && was === 0) gardenSfx('plbell'); if (S.bad.length > bad && S.f === 1) { gardenSfx('plwrong'); const c = S.bad[S.bad.length - 1]; R.not = [CROWD_NOT[(R.r + c) % CROWD_NOT.length], _vnNow() + 4200]; try { _crDo(R, c, 'shrug', 2.4); } catch (e) { /* far off */ } }
  if (S.f === 2 && was !== 2) { if (S.why === 2 && S.h === me) playCount('cr.hid'); else if (S.why === 1 && S.by === me) playCount('cr.found'); gardenSfx(S.why === 1 ? 'plfound' : S.why === 2 ? 'plaway' : 'plbell'); try { const V = window.Vale3D, b = S.b; V.fx('dust', { x: b.x, y: V.stand(b.x, b.y) + .5, z: b.y * .8, n: 22, up: .9, out: .9 }); V.fx('petal', { x: b.x, y: V.stand(b.x, b.y) + .9, z: b.y * .8, n: 12, c: ['#e9c46a', '#c4553c', '#f4e8cc'] }); } catch (e) { /* flat */ } _crAbove(R, false); if (R.seats[S.h].w < 0) _crDo(R, R.cast ? R.cast.me : 0, 'bow', 2.6); }
}
/** One of them does something for a moment, over whatever they were at. */
function _crDo(R, c, w, secs) { const V = window.Vale3D, r = V && V.street3 && V.street3.M.get(_crId(R, c)); if (r && r.a && r.a.gesture) r.a.gesture(w, secs); }
function _crOut(R, me, dt) {
  const S = R.st; if (R.ph !== 'play' || !S || S.n < 0) return; const X = crowdCast(R, 3); if (!X || X.L.length < X.N) return; const hid = S.h === me, now = _crClock(R);
  if (R.led !== S.n) { R.led = S.n; R.M = {}; if (hid) { const p = X.P[X.from]; playPut(p.x, p.y, 1.2); } else { playPut(X.T.x, X.T.y, CROWD.ready * .8); } }
  for (const B of [S.b, S.w]) if (R.guest && B.tx != null && !(hid && B === S.b)) { const k = 1 - Math.exp(-dt * 9), v = B.sp; B.tx += Math.sin(B.yaw) * v * dt; B.ty += Math.cos(B.yaw) * v * dt / .8; B.x += (B.tx - B.x) * k; B.y += (B.ty - B.y) * k; }
  if (S.f === 2) return; if (hid) _crBe(R, me, X, now, dt); else { playPace(R.M, 3.2, dt); _crAim(R); if (R.aim >= 0 && (R.ringT = (R.ringT || 0) - dt) <= 0) { R.ringT = .1; const p = crowdAt(R, R.aim); try { Vale3D.mark('ring', { x: p.x, z: p.y * .8, size: .42, c: '#f2c14e', a: .8, life: .16 }); } catch (e) { /* flat */ } } }
}
/** I am one of them. */
function _crBe(R, me, X, now, dt) {
  const S = R.st, B = S.b, M = playPace(R.M, _gw.keys.has('shift') ? CROWD.hurry : CROWD.walk, dt), T = _vnNow(); B.x = _gw.px; B.y = _gw.py; B.tx = B.x; B.ty = B.y; B.sp = M.sp > .22 ? M.sp : 0; if (M.yaw != null && B.sp) B.yaw = M.yaw; if (B.sp) { R.pose = 0; R.holdAt = 0; }
  const rest = _crRest(R); let e = -1, at = null, bd = CROWD.reach; X.E.forEach((k, i) => { if (rest || S.did >> i & 1) return; for (const p of X.P) if (p.k === k) { const d = _plD(p.x, p.y, B.x, B.y); if (d < bd) { bd = d; e = i; at = p; } } }); R.at = e; let doing = 0;
  if (R.hold && e >= 0 && !B.sp && S.f === 1) { if (!R.holdAt) R.holdAt = T; doing = 1; B.yaw = Math.atan2(at.fx - B.x, (at.fy - B.y) * .8); B.p = CROWD_POSES.indexOf(CROWD_DOES[at.k][1]); R.doing = now; if (T - R.holdAt > CROWD.hold * 1000) { R.holdAt = 0; R.hold = false; vnAct(R.i, 'did', [e]); gardenSfx('tab'); } } else { R.holdAt = 0; if (R.pose && T > R.poseT) R.pose = 0; B.p = R.pose || 0; }
  if ((R.markT = (R.markT || 0) - dt) <= 0) { R.markT = .5; try { X.E.forEach((k, i) => { if (rest || S.did >> i & 1) return; for (const p of X.P) if (p.k === k) Vale3D.mark('ring', { x: p.x, z: p.y * .8, size: .3, grow: .35, c: '#7fc4d6', a: .75, life: .62 }); }); Vale3D.mark('spot', { x: B.x, z: B.y * .8, size: .34, c: '#7fc4d6', a: .28, life: .55 }); } catch (e2) { /* flat */ } }
  if (R.guest && T - (R.told || 0) > 125) { R.told = T; vnAct(R.i, 'at', [B.x * 80, B.y * 80, B.yaw * 1000, B.sp * 100, B.p, doing]); }
}
/** Whom I am looking at: before me when I walk among them, under the pointer when I look down. */
function _crAim(R) {
  R.aim = -1; const X = R.cast, S = R.st, V = window.Vale3D; if (!X || S.f !== 1) return; let bd = R.above ? 46 : CROWD.near; const h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : null, box = R.above && V && V.project && _gw.box ? _gw.box.getBoundingClientRect() : null;
  for (let c = 0; c < X.N; c++) { if (S.bad.includes(c)) continue; const p = crowdAt(R, c); if (!p) continue; let d; if (R.above) { if (!box || !R.mt) continue; const q = V.project(p.x, p.y, .6); if (q.behind) continue; d = Math.hypot(q.x + box.left - R.mx, q.y + box.top - R.my); } else { const dx = p.x - _gw.px, dy = p.y - _gw.py; d = Math.hypot(dx, dy * .8); if (d > CROWD.near) continue; if (h != null && d > .5) d += (1 - (Math.cos(h) * dx + Math.sin(h) * dy) / (Math.hypot(dx, dy) || 1)) * .9; } if (d < bd) { bd = d; R.aim = c; } }
}
function _crPoint(R, me) { const S = R.st; if (S.f !== 1 || S.h === me || !(R.aim >= 0)) return; if (vnAct(R.i, 'who', [R.aim])) try { Vale3D.act('point', .9); } catch (e) { /* flat */ } }
/** Looking down on the square, or back among them. */
function _crAbove(R, on) { if (on == null) on = !R.above; if (!!R.above === !!on) return; R.above = on; try { const V = window.Vale3D; if (on) { const c = V.camNow ? V.stage.cam : V.stage.cam; R.camWas = c.want || c.dist; V.camSet({ pitch: 1.12, dist: 19 }); } else V.camSet({ pitch: null, dist: Math.min(14, R.camWas || 9) }); } catch (e) { /* flat */ } vnHud(); }
function _crHud(R, me) {
  const S = R.st, X = R.cast; if (!S || S.n < 0 || !X) return { say: 'The square fills up.' }; const now = _crClock(R), t = Math.ceil(_crLeft(R)), hid = S.h === me, who = vnName(R, S.h), clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  if (S.f === 2) return { say: S.why === 1 ? (hid ? `Found. ${S.by >= 0 ? vnName(R, S.by) : 'They'} knew by the walk.` : S.by === me ? `That was ${who}. Well spotted.` : `${vnName(R, S.by)} found ${who}.`) : S.why === 2 ? (hid ? 'All three errands, and nobody the wiser.' : `${who} did all three errands under your nose.`) : S.why === 3 ? (hid ? 'Out of time, with errands still to do.' : `Time. ${who} never finished.`) : hid ? 'They have accused enough people for one day.' : `No accusations left. ${who} walks off, whistling.` };
  if (hid) { if (S.f === 0) return { say: `You are one of them now. ${CROWD.need} errands in ${Math.round(CROWD.turn / 60 * 2) / 2} minutes, and nobody must notice.`, keys: [['WASD', 'walk as they walk'], ['Shift', 'hurry: people look']] };
    const L = X.E.map((k, i) => (S.did >> i & 1 ? '✓ ' : '') + CROWD_DOES[k][0].toLowerCase()).join(', '), ai = !R.seats.some((q, n) => n !== me && q.w >= 0), w = S.w.sus, eye = ai ? w > 78 ? ' They are nearly sure of you.' : w > 45 ? ' You are being looked at.' : w > 18 ? ' A glance your way.' : '' : '', k = R.holdAt ? ' ' + '●'.repeat(1 + Math.floor((_vnNow() - R.holdAt) / 800)) : '';
    return { say: `${clock}   ${L}.${eye}`, btns: [{ n: 1, key: '1', words: 'Look about', on: R.pose === 1 }, { n: 2, key: '2', words: 'Talk', on: R.pose === 2 }, { n: 3, key: '3', words: 'Stretch', on: R.pose === 3 }], keys: [R.at >= 0 ? ['Click', CROWD_DOES[X.E[R.at]][0] + ' (hold)' + k] : _crRest(R) ? [String(Math.ceil(_crRest(R))), 'Loiter first. Nobody does two errands in a row'] : ['Blue rings', 'where your errands are'], ['Shift', 'hurry']] }; }
  if (S.f === 0) return { say: `Eyes shut. ${who} is putting on somebody else’s coat.` }; const D = X.E.map((k, i) => (S.did >> i & 1 && now > S.when[i] + CROWD.clue ? CROWD_DOES[k][2] + '. ' : '')).join(''), n = D ? (D.match(/\. /g) || []).length : 0; if (n > (R.clues || 0) || R.cluesOf !== S.n) { if (R.cluesOf === S.n) gardenSfx('plbell'); R.clues = n; R.cluesOf = S.n; }
  const not = R.not && _vnNow() < R.not[1] ? R.not[0] + ' Not them. ' : ''; return { say: `${clock}   ${not || D || 'One of these people is ' + who + '.'}`, btns: [{ n: 8, key: 'E', words: 'It is you!', off: !(R.aim >= 0) }, { n: 9, key: 'F', words: R.above ? 'Walk among them' : 'Look from above', on: R.above }], keys: [[String(S.left), S.left === 1 ? 'accusation left' : 'accusations left'], R.above ? ['Click', 'accuse somebody'] : ['WASD', 'walk among them']] };
}

/* ---------- the streets show them ---------- */
{ /* eslint-disable no-func-assign */
  const out0 = cityOut; cityOut = function (x, y, r) {
    const L = out0.apply(this, arguments); let R = null; for (const q of _vn.on.values()) if (q.g === 'crowd' && q.ph === 'play' && q.st && q.st.n >= 0) { R = q; break; } _ctl.mine = R && R.cast && R.st.h === vnMe(R) ? _crId(R, R.cast.me) : null; if (!R) return L; const T = _plTownOf(R); if (!T || _plD(x, y, T.x, T.y) > r + PLAY.r) return L; const X = crowdCast(R, 2), S = R.st; if (!X) return L; if (!X.rows) X.rows = new Map();
    const keep = L.filter(q => _plD(q.x, q.y, T.x, T.y) > PLAY.r + 4 || q.seat || /^(keeps a stall|plays|busks)/.test(q.act || '') || q.L && q.L.some(g => g.seat)), row = (c, id, body) => { let q = X.rows.get(id); if (!q) { let g; if (body) { g = [{ t0: 0, t1: 1e9, x: 0, y: 0, pose: 'idle' }]; g.clock = X.at; g.body = body; } else { g = X.L[c]; if (!g) return null; g.clock = X.at; } q = { id, L: g, x: 0, y: 0, act: 'is out' }; X.rows.set(id, q); } return q; };
    const put = (q, p) => { if (!q || !p) return; q.x = p.x; q.y = p.y; q.d = _plD(p.x, p.y, x, y); if (q.d < r + 6) keep.push(q); }, follow = (B, words) => (g) => { g.i = 0; g.x = B().x; g.y = B().y; g.sp = B().sp > .22 ? B().sp : 0; g.want = B().yaw; g.pose = g.sp ? 'idle' : words(B()); g.seat = 0; g.prop = ''; g.tight = 1; };
    for (let c = 0; c < X.N; c++) { if (c === X.me) { if (S.f < 2 || R.seats[S.h] && R.seats[S.h].w < 0) put(row(c, _crId(R, c), follow(() => R.st.b, (b) => CROWD_POSES[b.p] || 'idle')), S.b); } else put(row(c, _crId(R, c)), crowdAt(R, c)); }
    if (R.seats[S.h] && R.seats[S.h].w >= 0 && !R.seats.some((q, n) => n !== S.h && q.w >= 0)) { const id = 'k-watch-' + R.r; if (!_ctl.prow.has(id)) { const w = _ctyPassRow(id); w.look = Object.assign({}, w.look, { animal: undefined, person: { skin: 's3', eyes: 'focused', eyeCol: 'dark', brows: 'straight', mouth: 'neutral', marks: 'none', hair: 'bun', hairCol: 'h5', build: 'average', top: 'shirt', topCol: 'cream', outer: 'trench', outerCol: 'crimson', bottom: 'trousers', bottomCol: 'black', shoes: 'boot', shoesCol: 'black', hat: 'fedora', hatCol: 'crimson' } }); } put(row(-1, id, follow(() => R.st.w, () => 'look')), S.w); }
    return keep.sort((a, b) => a.d - b.d);
  };
  /* eslint-enable no-func-assign */ }
playAdd('crowd', { words: 'Hide in the crowd', on: crowdCan, run: (T) => playPick(T, 'crowd') });
