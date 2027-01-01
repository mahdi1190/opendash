/* ============================================================
   USING THINGS: whoever plays with a thing (you, a friend) is seen doing it, and the thing moves in their hands.
   Read every frame from the game's own state, never told: the move ('p-<kind>'), when it began and where they stand, so a friend who
   arrives half way through sees the crane half way round. The rules, words and rewards are in 94-garden-zz-7act-5play.js.
     V.USE[kind] = { secs, pose, stand, face, ride?, up? }     V.PARTS[kind] -> parts with use(p, node, t)       (53-play-a.js, 54-play-b.js)
   ============================================================ */
{
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
/* ---------- the working poses the things ask for ---------- */
const P0 = (id, o) => { if (!POSES[id]) pose(id, o); };
P0('push', { d: 1.1, ex: 'effort', k: [[0, { tx: .3, R: [-.08, .3, .24], L: [.08, .28, .24], lLx: -.45, sL: .5, lRx: .3, sR: .2, hx: -.15 }], [.5, { tx: .5, R: [-.08, .3, .35], L: [.08, .28, .35], lLx: -.65, sL: .7, lRx: .5, sR: .15 }], [1, { tx: .3, R: [-.08, .3, .24], L: [.08, .28, .24], lLx: -.45, sL: .5, lRx: .3, sR: .2 }]] });
P0('pull', { d: 1.2, ex: 'effort', k: [[0, { tx: .16, R: [-.04, .46, .28], L: [.04, .38, .28], lLx: -.3, sL: .3, lRx: .15, sR: .15, hx: -.1 }], [.55, { tx: -.24, R: [-.06, .18, .18], L: [.05, .12, .18], lLx: -.55, sL: .5, lRx: -.1, sR: .5, hx: .1 }], [1, { tx: .16, R: [-.04, .46, .28], L: [.04, .38, .28], lLx: -.3, sL: .3, lRx: .15, sR: .15, hx: -.1 }]] });
P0('crank', { ex: 'effort', set: { tx: .2, lLx: -.3, sL: .35, lRx: .12, sR: .18 }, f(A, t, a) { const q = a.pt * 4.2, y = .22 + cos(q) * .12, z = .28 + sin(q) * .06; reach(A, a, 'R', [-.05, y, z], -.3); reach(A, a, 'L', [.07, y - .05, z - .02], .35); A.tx += -cos(q) * .1; A.hx = -.06 + cos(q) * .06; A.tz = sin(q) * .05; A.gL = A.gR = 1; } });
P0('reach', { d: 2.2, once: 1, k: [[0, { R: [-.08, .2, .16], tx: .05 }], [.3, { R: [-.05, .4, .36], tx: .2, hx: .02 }], [.72, { R: [-.05, .39, .36], tx: .2 }], [1, { R: [-.09, .2, .16], tx: .05, hx: 0 }]], f(A, t) { A.wR = .2 + sin(t * 3) * .1; } });
/* head and hands through the holes, waiting for whatever comes: looks left, looks right, blows a hair out of the eyes, and flinches when it lands (a.flinch) */
P0('stocked', { ex: 'wary', set: { tx: .9, hx: -.8, lLx: -.5, lRx: -.5, sL: .7, sR: .7 }, R0: [-.58, .43, .05], L0: [.58, .43, .05], f(A, t, a) { const fl = a.flinch && V.t < a.flinch ? (a.flinch - V.t) / .6 : 0; reach(A, a, 'R', POSES.stocked.R0, -.2); reach(A, a, 'L', POSES.stocked.L0, .2); A.hy = sin(t * .7) * .5 * (1 - fl); A.hz = sin(t * .45) * .12 + fl * .3; A.hx += fl * .4; A.wR = .3 + sin(t * 2.1) * .25; A.wL = -.3 + sin(t * 2.6 + 1) * .25; A.gL = A.gR = fl ? 1 : .2; } });
P0('ring', { d: 1.3, ex: 'effort', k: [[0, { R: [-.05, .5, .22], tx: 0, hx: -.2 }], [.45, { R: [-.07, .22, .22], tx: .14, hx: 0, lLx: -.12, lRx: -.12, sL: .24, sR: .24 }], [1, { R: [-.05, .5, .22], tx: 0, hx: -.2, lLx: 0, lRx: 0, sL: 0, sR: 0 }]] });

/* a kick, a throw, a bowl, timed by the thing itself: a.kk is how far from their own moment they are (-1 to 1, 0 the moment it leaves) */
const hump = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
P0('kick', { ex: 'smile', f(A, t, a) { const x = a.kk == null ? 1 : a.kk, b = hump(x, -.2, .13), h = hump(x, .05, .11); A.lRx += .75 * b - 1.2 * h; A.sR += 1.0 * b + .1 * h; A.lLx -= .1 * h; A.sL += .25 * (b + h); A.tx += .12 * b - .12 * h; A.ty += .35 * b - .3 * h; reach(A, a, 'L', [.16 + .05 * h, .16 + .2 * h, .08 + .14 * h], .3); reach(A, a, 'R', [-.17, .14 + .1 * b, -.1 * h + .06], -.3); A.hx += .16 * (1 - Math.min(1, Math.abs(x) * 1.6)); } });
P0('toss', { ex: 'effort', f(A, t, a) { const x = a.kk == null ? 1 : a.kk, b = sstep(-.55, -.2, x) * (1 - sstep(-.16, .02, x)), h = sstep(-.16, .02, x) * (1 - sstep(.12, .4, x)), y = lerp(lerp(.16, .46, b), .36, h), z = lerp(lerp(.12, -.14, b), .36, h); reach(A, a, 'R', [-.14 - .1 * b + .08 * h, y, z], -.4 * b); reach(A, a, 'L', [.13, .18 + .14 * b, .12 + .14 * b], .3); A.ty += -.6 * b + .45 * h; A.tx += -.14 * b + .24 * h; A.lLx -= .5 * Math.max(b * .6, h); A.sL += .45 * h; A.lRx += .22 * h; A.sR += .2 * h; } });
P0('bowl', { ex: 'effort', f(A, t, a) { const x = a.kk == null ? 1 : a.kk, b = sstep(-.6, -.24, x) * (1 - sstep(-.2, .0, x)), h = sstep(-.2, .0, x) * (1 - sstep(.14, .45, x)), d = Math.max(b * .6, h); reach(A, a, 'R', [-.15, lerp(.14, .02, d), lerp(lerp(.1, -.3, b), .36, h)], -.2); reach(A, a, 'L', [.18, .2 + .06 * h, .02], .4); A.tx += .5 * d; A.hx -= .3 * d; A.lLx -= .9 * d; A.sL += 1.05 * d; A.lRx += .45 * d; A.sR += .5 * d; } });
P0('high5', { quick: 22, d: 1.05, once: 1, ex: 'smile', k: [[0, { R: [-.12, .2, .12], L: [.12, .14, .06], tx: 0 }], [.28, { R: [-.2, .56, -.04], ty: -.4, tx: -.08, lLx: -.2, sL: .2 }], [.42, { R: [-.05, .62, .3], ty: .3, tx: .1, lLx: -.35, sL: .3, lRx: .15 }], [.62, { R: [-.04, .6, .27], ty: .2 }], [1, { R: [-.12, .2, .12], ty: 0, tx: 0, lLx: 0, sL: 0, lRx: 0 }]] });
/** Two hands meeting: both turn to each other, both arms go up, and it lands. a, b: 'me' or a friend's slot. */
V.high5 = (a, b) => {
  const body = q => q === 'me' ? LV.me : (LV.friends.get(q) || {}).a, A = body(a), B = body(b); if (!A || !B) return; const p = A.root.position, q = B.root.position;
  V.face(A, q.x, q.z / ZS, 1.3); V.face(B, p.x, p.z / ZS, 1.3); V.pose(A, 'high5', 1.1); V.pose(B, 'high5', 1.1);
  V.play([{ at: .44, d: 0, on: () => { const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2; V.fx('glint', { x, y: Math.max(p.y, q.y) + 1.15, z, n: 9, w: .3, h: .25 }); V.sfx('pat', x, z); V.shake(.012, .16); } }]);
};

/* ---------- the things to play with that the map stands about, where the map helper's own list does not already draw them ---------- */
V.syncPlay = function () {
  if (V.mapThings || typeof gardenPlayThings !== 'function') return; const here = new Set(); for (const t of gardenPlayThings()) { if (t.placed || !V.has(t.kind)) continue; here.add('play:' + t.id); wantItem('play:' + t.id, t.kind + t.x + ',' + t.y + ',' + t.turn, t.x, t.y, () => { const q = build(t.kind, { v: t.v, seed: t.id, id: t.id }); const it = placeItem('play:' + t.id, 'prop', t.id, q.g, t.x, t.y, { sig: t.kind + t.x + ',' + t.y + ',' + t.turn, ry: -(t.turn || 0) * PI / 180, parts: q.parts }); it.model = t.kind; }); }
  for (const k of [...W3.items.keys(), ...W3.queue.keys()]) if (k.startsWith('play:') && !here.has(k)) { W3.queue.delete(k); dropItem(k); }
};
/* ---------- the second place at a thing for two (94-garden-zz-7act-6pair.js) ---------- */
/* stand, face, pose, ride, up as in V.USE; shift: where the first one budges up to while there are two; hide: a part that makes room */
for (const [k, o, m] of [
  ['see-saw', { stand: [1.0, 0], face: -PI / 2, pose: 'sit', ride: 'plank', up: .4, hide: 'tenant' }],
  ['swing', { stand: [0, -.95], face: 0, pose: 'push', alt: [0, .95] }], ['tree-swing', { stand: [.14, -.9], face: 0, pose: 'push', alt: [.14, .95] }],
  ['roundabout', { stand: [0, -.55], face: PI, pose: 'sit', ride: 'wheel', up: .35 }],
  ['draughts-table', { stand: [-.48, -.04], face: PI / 2, pose: 'sit', up: .32, legs: [.35, .2] }, { up: .36, legs: [.35, .2] }],
  ['rowing-boat', { stand: [-.03, .45], face: PI, pose: 'sit', ride: 'boat', up: .18 }], ['swan-boat', { stand: [-.18, -.22], face: 0, pose: 'sit', ride: 'boat', up: .22 }],
  ['cart', { stand: [.23, -.2], face: 0, pose: 'sit', up: .86, shift: [-.23, -.2] }],
  ['piano', { stand: [.27, .64], face: PI, pose: 'sit', up: .4, shift: [-.27, .64] }], ['photo-board', { stand: [.3, -.3], face: 0, pose: 'look', fix: 1 }, { fix: 1, stand: [-.34, -.3] }],
  ['brazier', { stand: [0, -.6], face: 0, pose: 'reach' }], ['mine-cart', { stand: [0, -.12], face: 0, pose: 'sit', ride: 'tub', up: .64 }],
  ['handbells', { stand: [.4, .5], face: PI, pose: 'ring', shift: [-.35, .5] }],
  // (turns: first one, then the other, and what they throw goes between them)
  ['ball', { stand: [0, -2.35], face: 0, pose: 'kick', turns: 1 }, { pose: 'kick' }], ['quoits', { stand: [.75, 1.95], face: PI + .2, pose: 'toss', turns: 1 }, { pose: 'toss' }],
  ['coconut-shy', { stand: [.8, 2.2], face: PI + .2, pose: 'toss', turns: 1 }, { pose: 'toss' }], ['skittles', { stand: [.75, 1.9], face: PI + .15, pose: 'bowl', turns: 1 }, { pose: 'bowl' }],
  ['barrel-organ', { stand: [-.15, 1.35], face: PI, pose: 'dance' }], ['gramophone', { stand: [-.65, 1.0], face: PI, pose: 'dance' }],
]) if (V.USE && V.USE[k]) Object.assign(V.USE[k], m, { pair: o });
/* ---------- who is using what ---------- */
const USING = V.using = new Map(), HELD = new Map(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _r = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** The thing you ride at this moment (a horse of the carousel, a wheel, a snail), or null: the camera must not draw in for it (92-cam-open.js, 92d-cam-cover.js). */
V.riding = () => { const r = USING.get('me'), u0 = r && V.USE && V.USE[r.kind], u = u0 && (r.two ? u0.pair || u0 : u0.solo && !other(r) ? u0.solo : u0); return u && u.ride ? r.it : null; };   // (by your own part in it: whoever pushes the swing or the tub walks behind it and does not ride)
const itemOf = (t) => t && (W3.items.get('play:' + t.id) || W3.items.get('thing:' + t.id) || W3.items.get('map:' + t.id) || W3.items.get('prop:' + t.id) || t.placed && W3.items.get('found:' + t.id) || t.under && V.under && V.under.item && V.under.item(t));
function rest(it) { for (const p of it.parts || []) if (!p.m0 && (p.use || p.name)) { p.node.traverse(n => { n.matrixAutoUpdate = true; }); p.node.updateMatrix(); p.m0 = p.node.matrix.clone(); } }
/** Someone sat on, or holding on to, a part that moves goes with it: their place on it at rest, carried by the part. */
function ride(it, u, a) {
  const part = u.ride && (it.parts || []).find(p => p.name === u.ride) || null; it.node.updateWorldMatrix(true, false); _m.copy(it.node.matrixWorld); if (part) { part.node.updateMatrix(); _m.multiply(part.node.matrix).multiply(_i.copy(part.m0).invert()); }
  _m.multiply(_r.makeTranslation(u.stand[0], u.up || 0, u.stand[1])); _m.decompose(_p, _q0, _s); const hip = u.pose === 'sit' && a.J.hip ? a.J.hip.position.y - .07 : 0; a.root.quaternion.copy(_q0).multiply(_qy.setFromAxisAngle(UP, u.face || 0)); _s.set(0, -hip, 0).applyQuaternion(a.root.quaternion); a.root.position.copy(_p).add(_s); _s.set(0, 0, 1).applyQuaternion(a.root.quaternion); a.yaw = Math.atan2(_s.x, _s.z);
}
const _qy = new THREE.Quaternion();
/** How many places at a thing are taken, and its own time while anybody is on it: a thing for two goes round without a break. */
const other = (r) => { for (const q of USING.values()) if (q !== r && q.it === r.it && !q.two !== !r.two) return q; return null; };
function clock(it, ms, t, late) {
  // (its rhythm is the common clock's: who comes to it late begins there, and who began it is there within a go or so, a little faster or slower)
  const goal = (gardenSeconds() * 1000 / ms + coRand('duo', it.key)) % 1, dt = it.duoT == null || t - it.duoT > .5 ? 0 : t - it.duoT; if (it.duoK == null) it.duoK = late ? goal : it.duo0 || 0; else if (dt) { const e = goal - it.duoK, w = e - Math.round(e); it.duoK = (it.duoK + dt * 1000 / ms * (1 + clamp(w * 4, -.3, .3)) + 1) % 1; }
  it.duoT = t; it.duoMs = ms; return it.duoK;
}
/* ---------- what stays as it is put: a lever, a hatch, a board. One state for both of you (coSet 'hd.<thing>'), told to whoever comes later ---------- */
const HD_KEEP = 6 * 3600, hdKey = (it) => coFindKey(String(it.key).replace(/^(?:play|thing|map|prop):/, '')), hdHas = (it) => (it.parts || []).some(p => p.hold && p.use);
coOn('hd', { ok: (k, q) => q.o === 'set' && (q.n === 0 || q.n === 1) && !q.v });
/** Is it thrown? For a breath after somebody's go their own hands are believed, then the word both have. */
function held(it) { const k = hdKey(it), h = HELD.get(k); if (h && performance.now() - h.at < 2500) return h.v; return coNum('hd.' + k) === 1; }
let hdT = 0; const hdGo = new Set();
function hdFrame(dt, t) {
  if (t > hdT || t < hdT - 2) { hdT = t + .5; hdGo.clear(); for (const it of W3.items.values()) if (it.parts && it.parts.length && hdHas(it)) { const w = held(it) ? 1 : 0; if (it.hd == null) { it.hd = w; if (w) { rest(it); for (const p of it.parts) if (p.hold && p.use) p.use(1, p.node, t); } } else if (it.hd !== w) hdGo.add(it); } }
  for (const it of hdGo) { if ([...USING.values()].some(r => r.it === it)) continue; const w = held(it) ? 1 : 0; rest(it); it.hd = w > it.hd ? Math.min(w, it.hd + dt * 2.5) : Math.max(w, it.hd - dt * 2.5); for (const p of it.parts) if (p.hold && p.use) p.use(it.hd, p.node, t); if (it.hd === w) hdGo.delete(it); }
}
/** On to a swing or a seat and off it again, or drawn up to a handle: whatever would put the body somewhere else from one picture to the next is walked off in a quarter of a second
 *  or more, by how far it is, and it sets off and arrives softly. Turned over with the thing (a hammock, a swing) it comes upright in the same time. Yours, your friends' and the villagers'. */
const SEATED = /^(sit|dangle|lie|nap|perch)/, LIMBS = ['torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'], SOFT = new Map(), _sq = new THREE.Quaternion(), _sr = new THREE.Quaternion(), ONE = new THREE.Quaternion();
function soft(who, a, t) {
  if (!a || !a.root) return; if (a.root.rotation.order !== 'YXZ') a.root.rotation.reorder('YXZ');   // (turned by a quaternion, the yaw must stay a yaw: read the other way it comes back as three half turns)
  const p = a.root.position, q = a.root.quaternion, use = USING.get(who) || null, on = use || (a.s && SEATED.test(a.s.pose || '') ? 'seat' : null); let s = SOFT.get(who);   // (a bench, a wall, a bed: down on to it and up from it the same way)
  if (!s || s.a !== a || t - s.t > .5) { s = { a, t, on, at: -9, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, D: [0, 0, 0], T0: -9, d: .3, q: q.clone(), Q: new THREE.Quaternion(), turn: 0 }; SOFT.set(who, s); return; }
  const dt = Math.max(.001, t - s.t), ch = s.on !== on, u = t > s.T0 + s.d ? 0 : 1 - sstep(0, s.d, t - s.T0), ex = s.x + s.vx * dt, ey = s.y + s.vy * dt, ez = s.z + s.vz * dt, jx = ex - p.x, jy = ey - p.y, jz = ez - p.z, j = Math.hypot(jx, jy, jz); let D = s.D; const own = [p.x, p.y, p.z];
  /* (let go of it: arms, back and knees come away from where they were, they are not elsewhere at once) */
  if (a.J && a.J.torso && a.J.legL) { const L = s.L || (s.L = LIMBS.map(() => new THREE.Quaternion())); if (s.use && !use) s.off = t - dt * .5; if (use) s.off = 0; s.use = use; const H = a.J.hip.position; if (use) { LIMBS.forEach((n, i) => L[i].copy(a.J[n].quaternion)); s.hy = H.y; } else if (s.off) { const w = 1 - sstep(0, .32, t - s.off); if (w > 0) { LIMBS.forEach((n, i) => a.J[n].quaternion.slerp(L[i], w)); H.y += (s.hy - H.y) * w; } else s.off = 0; } }
  if (ch) { s.at = t; s.on = on; } const near = t - s.at < .6 || use;
  if (near && j > (ch ? .04 : .09) && j < 3.2) { s.D = D = [D[0] * u + jx, clamp(D[1] * u + jy, -1.3, 1.3), D[2] * u + jz]; s.T0 = t - dt * .5; s.d = clamp(.24 + Math.hypot(D[0], D[1], D[2]) * .24, .24, .75); s.vx = s.vy = s.vz = 0; }
  else { const e = 1 - Math.exp(-dt * 20); s.vx += ((own[0] - s.x) / dt - s.vx) * e; s.vy += ((own[1] - s.y) / dt - s.vy) * e; s.vz += ((own[2] - s.z) / dt - s.vz) * e; }
  if (near && s.q.angleTo(q) > .3) { _sr.copy(ONE).slerp(s.Q, s.turn ? 1 - sstep(0, s.turnD, t - s.turn) : 0); s.Q.copy(_sq.copy(q).invert().multiply(s.q)).multiply(_sr); s.turn = t - dt * .5; s.turnD = .34; }
  s.q.copy(q); s.x = own[0]; s.y = own[1]; s.z = own[2]; s.t = t;
  const k = t > s.T0 + s.d ? 0 : 1 - sstep(0, s.d, t - s.T0); if (k > 0) { p.x += D[0] * k; p.y += D[1] * k + Math.sin(k * PI) * Math.min(.07, Math.hypot(D[0], D[2]) * .1); p.z += D[2] * k; }
  if (s.turn) { const w = 1 - sstep(0, s.turnD, t - s.turn); if (w > 0) q.multiply(_sr.copy(ONE).slerp(s.Q, w)); else s.turn = 0; }
}
const LEFT = new Set();   // (left by the last of them: it swings on to the end of its go by itself)
function one(who, kind, x, y, t0, ms, a, t, two) {
  const now = performance.now(), duo = V.USE && V.USE[kind] && V.USE[kind].pair; let k = clamp((now - t0) / ms, 0, 1), r = USING.get(who); if (!r || r.kind !== kind || r.two !== !!two || !duo && r.t0 !== t0) { const th = typeof gardenPlayNear === 'function' ? gardenPlayNear(kind, x, y) : null, it = itemOf(th); if (r) done(who, r); if (!it) return; r = { kind, t0, it, a, two: !!two }; USING.set(who, r); rest(it); }
  if (!r.it.under && W3.items.get(r.it.key) !== r.it) { const n = W3.items.get(r.it.key); if (!n) { r.on = t; return; } r.it = n; rest(n); } // (it was rebuilt under you)
  const it = r.it; let u = V.USE && V.USE[kind]; r.on = t; r.a = a || r.a;
  if (duo) { LEFT.delete(it); const b = other(r); if (duo.turns) { it.duo0 = .82; k = clock(it, b ? ms * 2 : ms, t, now - t0 > 900); r.c = k; const own = k - (r.two ? .5 : 0); if (a) a.kk = b ? (own - Math.round(own)) * 2 : own - Math.round(own); if (b) k = k * 2 % 1; } else k = clock(it, ms, t, now - t0 > 900); if (!r.two && !b && u.solo && now - t0 > 620) { u = u.solo; V.pose(who === 'me' ? 'me' : a, 'sit', .16); } else if (r.two) { u = duo; if (duo.hide) for (const p of it.parts || []) if (p.name === duo.hide) p.node.visible = false; } else if (b && duo.shift) { r.sh = r.sh || Object.assign({}, u, { stand: duo.shift }); u = r.sh; } if (a && !(u.ride || u.up != null) && (u.fix || r.two || u === r.sh)) { const n = it.node, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), far = p => Math.hypot(n.position.x + p[0] * c + p[1] * s - x, (n.position.z - p[0] * s + p[1] * c) / ZS - y); if (u.alt && far(u.alt) < far(u.stand)) u = u.other || (u.other = Object.assign({}, u, { stand: u.alt, alt: null, face: (u.face || 0) + PI })); const q = u.stand; a.root.position.x = n.position.x + q[0] * c + q[1] * s; a.root.position.z = n.position.z - q[0] * s + q[1] * c; } } for (const p of it.parts || []) if (p.use) { let h = k; if (p.hold) { if (r.h0 == null) r.h0 = held(it); r.k = k; const q = String(who).startsWith('npc:') ? 1 - Math.abs(1 - 2 * k) : k; /* (a villager puts it back as it was) */ it.hd = h = r.h0 ? 1 - q : q; } p.use(h, p.node, t); } if (u && a) { if (u.ride || u.pose === 'sit' && u.up != null) ride(it, u, a); else a._turnTo = { yaw: 0, until: 0 }, turned(who, kind, it, u, a, k); if (!r.b0) r.b0 = [it.node.position.x, it.node.position.y, it.node.position.z]; stir(who, r, it, u, a, k); hands(r, it, u, a, k, t, ms, now - t0); if (u.legs) legs(a, u.legs, sstep(0, 260, now - t0)); }
}
/* A thing nobody has said the handle of: whoever pushes, turns, pulls or reaches feels for it, once, as they begin: what is before their chest within a step (the goods on top of a counter, else its front). */
const TOUCH = { reach: 1, crank: 2, push: 2, pull: 2, lift: 2, writeon: 1 }, _ray = new THREE.Raycaster(), _fo = new THREE.Vector3(), _fd = new THREE.Vector3();
function feel(it, a, n, x0, z0, yaw) {
  const p = { x: x0, y: V.stand(x0, z0 / ZS), z: z0 }, big = a.root.scale.y || 1, fx = Math.sin(yaw), fz = Math.cos(yaw), hit = (x, y, z, dx, dy, dz, far) => { _ray.set(_fo.set(x, y, z), _fd.set(dx, dy, dz)); _ray.near = 0; _ray.far = far; let b = null; for (const h of _ray.intersectObject(it.node, true)) if (h.object.visible && (!b || h.distance < b.distance)) b = h; return b; };
  let b = null; for (const y of [.62, .5, .78, .36]) { const h = hit(p.x, p.y + y * big, p.z, fx, -.08, fz, 1.25); if (h && (!b || h.distance < b.distance - .12)) b = h; } if (!b || b.distance > .85) return null; const d = b.distance, T = b.point.clone(); if (n === 1 && d < .62) { const h = hit(p.x + fx * (d + .1), p.y + 1.15 * big, p.z + fz * (d + .1), 0, -1, 0, .95 * big); if (h && h.point.y - p.y > .3 * big) T.copy(h.point).y += .015; }
  const sx = -fz, sz = fx, at = (s, w) => { _fo.copy(T); _fo.x += sx * w; _fo.z += sz * w; it.node.updateWorldMatrix(true, false); it.node.worldToLocal(_fo); return { s, stay: 1, p: [_fo.x, _fo.y, _fo.z], k: n === 1 ? [.12, .86] : [0, 1] }; }; return n === 1 ? [at('R', .05)] : [at('R', .08), at('L', -.08)];
}
/** Their hands go to what they are holding, a breath after they start, and let go a breath before they stop. */
function hands(r, it, u, a, k, t, ms, gone) { const G = V.GRIP && V.GRIP[r.kind], U0 = V.USE[r.kind], duo = U0.pair, on = sstep(0, 260, gone) * (duo ? 1 : 1 - sstep(ms - 220, ms, gone)), n = it.node, p = a.root.position, sat = !!(u.ride || u.pose === 'sit' && u.up != null); a.gripSecs = ms / 1000;
  // the very spot it was made to be worked from, whatever the ground plan let their feet get to
  if (!sat && !u.over && !u.roll && !(duo && duo.turns)) { const y0 = r.ry == null ? n.rotation.y : r.ry, c = Math.cos(y0), s = Math.sin(y0), b = r.b0 || [n.position.x, 0, n.position.z]; let q = u.stand;
    if (u.round) { const w = (it.parts || []).find(o => o.name === u.round.on), e = w ? w.node.rotation.y + u.round.a : 0; q = [Math.sin(e) * u.round.r, Math.cos(e) * u.round.r]; a.root.rotation.y = a.yaw = y0 + e + u.round.dir * PI / 2; a._turnTo = { yaw: a.yaw, until: V.t + .2 }; }
    const x = b[0] + q[0] * c + q[1] * s, z = b[2] - q[0] * s + q[1] * c, d = Math.hypot(x - p.x, z - p.z); if (d > .02 && d < (u.round ? 3 : 1.15)) { const h0 = V.stand(p.x, p.z / ZS), h1 = V.stand(x, z / ZS); p.x += (x - p.x) * on; p.z += (z - p.z) * on; if (Math.abs(h1 - h0) < .45) p.y += (h1 - h0) * on; } if (u.deck) p.y += (n.position.y + u.deck - p.y) * on; }   // (deck: how high the boards are you work it from)
  if (!G && !r.two && !sat && TOUCH[u.pose] && !u.over && !u.roll && !u.throws && !u.carry && a.J && a.m) { if (r.auto === undefined) { const n = it.node, y0 = n.rotation.y, c = Math.cos(y0), s = Math.sin(y0), b = r.b0 || [n.position.x, 0, n.position.z], x = b[0] + u.stand[0] * c + u.stand[1] * s, z = b[2] - u.stand[0] * s + u.stand[1] * c, by = Math.hypot(x - p.x, z - p.z) < 1.15; r.auto = feel(it, a, TOUCH[u.pose], by ? x : p.x, by ? z : p.z, y0 + (u.face || 0)); } if (r.auto) V.grasp(a, it, r.auto, k, t, on, false); return; }
  if (!G || !r.two && G[0] && G[0].sat && !sat) return; if (r.g0 == null) r.g0 = t; V.grasp(a, it, r.two ? G.pair || (sat && !U0.ride ? G : null) : G, k, t, on * sstep(-.02, .26, t - r.g0), sat); }
/** Where their legs go when the thing is in the way of them: the knees apart (astride a horse), the shins drawn back (a table on one foot). */
function legs(a, L, w) { const J = a.J; if (!J || !J.legL) return; J.legL.rotation.z += L[0] * w; J.legR.rotation.z -= L[0] * w; J.shinL.rotation.x += L[1] * w; J.shinR.rotation.x += L[1] * w; J.footL.rotation.x -= L[1] * w; J.footR.rotation.x -= L[1] * w; }
/** Whoever stands at a thing looks at it, or the way they are going over it. */
function turned(who, kind, it, u, a, k) { const w = it.node.rotation.y + (u.face || 0), p = a.root.position; let flip = 0; if (u.over) { const c = Math.cos(it.node.rotation.y), s = Math.sin(it.node.rotation.y), side = q => Math.hypot(it.node.position.x + q[0] * c + q[1] * s - p.x, it.node.position.z - q[0] * s + q[1] * c - p.z); const r = USING.get(who); if (r.flip == null) r.flip = side(u.over) < side(u.stand); flip = r.flip ? PI : 0; } a._turnTo = { yaw: w + flip, until: V.t + .25 }; }
/** What the thing itself does besides its own parts: rolls on ahead of you, comes up in your hands, takes what you throw; and a stile takes you over. */
const _o = new THREE.Vector3(), _ax = { x: new THREE.Vector3(1, 0, 0), z: new THREE.Vector3(0, 0, 1) }, _tq = new THREE.Quaternion();
function stir(who, r, it, u, a, k) {
  const n = it.node, yaw = n.rotation.y + (u.face || 0), fx = Math.sin(yaw), fz = Math.cos(yaw), go = Math.sin(k * PI);
  if (u.over) { const c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), at = q => [n.position.x + q[0] * c + q[1] * s, n.position.z - q[0] * s + q[1] * c], A = at(r.flip ? u.over : u.stand), B = at(r.flip ? u.stand : u.over), e = sstep(.12, .9, k); a.root.position.x = lerp(A[0], B[0], e); a.root.position.z = lerp(A[1], B[1], e); a.root.position.y = V.stand(a.root.position.x, a.root.position.z / ZS) + (u.pose === 'climb' ? .42 * Math.sin(e * PI) : 0); return; }
  const duo = V.USE[r.kind].pair; if (duo && duo.turns) {
    if (!it.b0) it.b0 = [n.position.x, n.position.y, n.position.z, n.rotation.y]; const b = other(r), was = r.kk0, now = a.kk; r.kk0 = now; const mine = was != null && was < 0 && now >= 0 && now < .5;
    if (u.roll || r.two && V.USE[r.kind].roll) { if (r.two && b) return; const R = V.USE[r.kind].roll, c = r.c, y0 = it.b0[3] + V.USE[r.kind].face + (r.two ? PI : 0), dx = Math.sin(y0), dz = Math.cos(y0), out = q => 1 - (1 - q) * (1 - q), q = b ? c < .5 ? out(c * 2) : 1 - out(c * 2 - 1) : c < .45 ? out(c / .45) : 1 - sstep(.45, 1, c), d = q * (b ? 1.85 : 1.2), h = b ? Math.sin(((c * 2) % 1) * PI) * .16 : 0;
      n.position.set(it.b0[0] + dx * d, it.b0[1] + h + (V.stand(it.b0[0] + dx * d, (it.b0[2] + dz * d) / ZS) - V.stand(it.b0[0], it.b0[2] / ZS)), it.b0[2] + dz * d); _tq.setFromAxisAngle(_o.set(dz, 0, -dx), d / R); n.quaternion.setFromAxisAngle(UP, it.b0[3]).premultiply(_tq); _o.set(0, R, 0).applyQuaternion(_tq); n.position.x -= _o.x; n.position.y += R - _o.y; n.position.z -= _o.z; n.updateMatrix(); n.updateMatrixWorld(true); return; }
    if (mine && V.USE[r.kind].throws && r.kind !== 'skittles') r.thrown = 0; else return; k = 1;
  }
  if (u.roll) { const d = go * (u.axis === 'z' ? .55 : .7), R = u.roll; n.position.set(r.b0[0] + fx * d, r.b0[1], r.b0[2] + fz * d); if (u.pose !== 'pull') { _tq.setFromAxisAngle(_o.set(fz, 0, -fx), d / R); n.quaternion.setFromAxisAngle(UP, r.ry == null ? r.ry = n.rotation.y : r.ry); n.quaternion.premultiply(_tq); _o.set(0, R, 0).applyQuaternion(_tq); n.position.x -= _o.x; n.position.y += R - _o.y; n.position.z -= _o.z; } n.updateMatrix(); n.updateMatrixWorld(true); if (u.pose !== 'push' || u.axis) { a.root.position.x += fx * d; a.root.position.z += fz * d; } return; }
  if (u.carry) { n.position.y = r.b0[1] + sstep(.15, .45, k) * (1 - sstep(.75, 1, k)) * .5; n.updateMatrix(); n.updateMatrixWorld(true); return; }
  if (u.throws && V.fly && !r.thrown && k > .3) { r.thrown = 1; const kit = new Kit('throw'); if (kind0(r) === 'quoits') for (let i = 0; i < 10; i++) kit.ball(.024, '#c9a04e', { x: Math.cos(i * TAU / 10) * .12, z: Math.sin(i * TAU / 10) * .12 }); else kit.ball(kind0(r) === 'skittles' ? .11 : .065, kind0(r) === 'skittles' ? '#6b3f2a' : '#d8b26a', {}); const m = V.mesh(kit, mats.actor), low = kind0(r) !== 'coconut-shy', p = a.root.position, to = [n.position.x, n.position.y + (low ? .12 : .95), n.position.z]; V.play([V.fly(m, [p.x + fx * .25, p.y + (kind0(r) === 'skittles' ? .15 : .85), p.z + fz * .25], to, { d: .55, arc: kind0(r) === 'skittles' ? 0 : .6, spin: 9, end: () => { V.away(m); m.geometry.dispose(); V.fx('dust', { x: to[0], y: to[1], z: to[2], n: 5, size: .06 }); V.sfx('place', to[0], to[2]); } })]); }
}
const kind0 = r => r.kind;
const it0 = (r) => !r.it.under && W3.items.get(r.it.key) === r.it;
function done(who, r) { USING.delete(who); if (V.USE && V.USE[r.kind] && V.USE[r.kind].pair) { const u = r.two && V.USE[r.kind].pair; if (u && u.hide) for (const p of r.it.parts || []) if (p.name === u.hide) p.node.visible = true; if (r.a) r.a.root.rotation.set(0, r.a.yaw || 0, 0); for (const q of USING.values()) if (q.it === r.it) return; if (r.it.b0) { const n = r.it.node, b = r.it.b0; n.position.set(b[0], b[1], b[2]); n.rotation.set(0, b[3], 0); n.updateMatrix(); n.updateMatrixWorld(true); r.it.b0 = null; } LEFT.add(r.it); return; } { const u = V.USE && V.USE[r.kind]; if (who === 'me' && u && u.over && r.flip != null && performance.now() - r.t0 > 700) { const n = r.it.node, q = r.flip ? u.stand : u.over, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), x = n.position.x + q[0] * c + q[1] * s, y = (n.position.z - q[0] * s + q[1] * c) / ZS; if (_gwFree(x, y)) { _gw.px = x; _gw.py = y; } } } if (r.b0 && (r.ry != null || r.kind)) { const n = r.it.node; n.position.set(r.b0[0], r.b0[1], r.b0[2]); if (r.ry != null) n.rotation.set(0, r.ry, 0); n.updateMatrix(); n.updateMatrixWorld(true); } let hold = false; for (const p of r.it.parts || []) if (p.use) { if (p.hold) hold = true; else p.use(1, p.node, V.t); } if (hold && r.h0 != null) { const v = !String(who).startsWith('npc:') && r.k >= .5 ? !r.h0 : r.h0; /* (let go of half way: it falls to the nearer side) */ HELD.set(hdKey(r.it), { v, at: performance.now() }); if (who === 'me' && v !== r.h0) coSet('hd.' + hdKey(r.it), v ? 1 : 0, { ttl: HD_KEEP }); if (it0(r)) { hdGo.add(r.it); hdT = V.t + .5; } else for (const p of r.it.parts) if (p.hold && p.use) p.use(v ? 1 : 0, p.node, V.t); } if (r.a) r.a.root.rotation.set(0, r.a.yaw || 0, 0); }
V.parts.push({ name: 'use', build() { HELD.clear(); USING.clear(); }, frame(dt, t) {
  if (!V.playing || typeof _ga === 'undefined') return; if (t > (V.playT || 0)) { V.playT = t + 2; V.syncPlay(); }
  const c = _ga.cur; if (c && c.doing && c.row.play) one('me', c.row.play, c.x, c.y, c.t0, c.row.ms, LV.me, t, c.row.two);
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, F] of _gll.actors) { const id = F.actId || '', R = id && GARDEN_ACTS[id]; if (!R || !R.play) continue; const f = LV.friends.get(k); one(k, R.play, F.x, F.y, F.actT0 || 0, R.ms, f && f.a, t, R.two); }
  for (const [id, r] of LV.folk) if (r.turnT0) one('npc:' + id, r.turnKind, r.at[0], r.at[1], r.turnT0, r.turnMs, r.a, t, r.turnTwo);
  for (const [who, r] of USING) if (r.on !== t) done(who, r);
  soft('me', LV.me, t); for (const [k, f] of LV.friends) soft(k, f && f.a, t); for (const [id, f] of LV.folk) if (f.a && !f.a.off) soft('npc:' + id, f.a, t);
  // (a villager gives you room: whoever you would be standing inside of steps half a pace aside, on your screen only)
  if (LV.me) for (const r of LV.folk.values()) { if (!r.a || !r.a.root) continue; const p = r.a.root.position, q = LV.me.root.position; let dx = p.x - q.x, dz = p.z - q.z; const d = Math.hypot(dx, dz), S0 = r.shy || (r.shy = [0, 0]), in1 = d < .56 && Math.abs(p.y - q.y) < .6 && !r.turnT0; if (in1) { if (d < .05) { dx = Math.cos(LV.me.yaw || 0); dz = -Math.sin(LV.me.yaw || 0); } const l = Math.hypot(dx, dz) || 1, w = .56 - d; r.shyTo = [dx / l * w, dz / l * w]; } const to = in1 ? r.shyTo : [0, 0], e = 1 - Math.exp(-dt * 5); S0[0] += (to[0] - S0[0]) * e; S0[1] += (to[1] - S0[1]) * e; p.x += S0[0]; p.z += S0[1]; }
  hdFrame(dt, t);
  for (const it of LEFT) { const was = it.duoK || 0, k = it.under || W3.items.get(it.key) === it ? clock(it, it.duoMs || 3000, t) : -1, end = k < was; for (const p of it.parts || []) if (p.use && p.node) p.use(end ? 1 : k, p.node, t); if (end) { LEFT.delete(it); it.duoK = it.duoT = null; } }
} });
/** A villager working a thing: go after go at it, with a breath (and a look round) between. True while a go is on. The same on every screen near enough. */
V.npcTurn = (id, r, x, y) => {
  r.turnT0 = 0; const row = typeof GARDEN_ACTS !== 'undefined' && GARDEN_ACTS[r.word], kind = row && row.play, duo = kind && V.USE && V.USE[kind] && V.USE[kind].pair; r.turnKind = kind; r.turnTwo = !!(row && row.two); if (!row || !W3.items.size) return false;
  for (const u of USING.values()) if (u.kind === kind && u.a !== r.a && (!duo || u.two === r.turnTwo) && Math.hypot(u.it.node.position.x - x, u.it.node.position.z / ZS - y) < 2.2) return false;   // (somebody is having a go: they wait their turn)
  if (duo) { r.turnT0 = 1; r.turnMs = row.ms; return true; }
  const u = V.USE && V.USE[kind], sat = u && (u.ride || u.pose === 'sit'), gap = sat ? 0 : 1400 + (id.length * 733) % 2200, len = row.ms + gap, now = gardenSeconds() * 1000, n = Math.floor(now / len); if (now - n * len > row.ms) return false;   // (by the common clock: the same go on every screen)
  const g = n + kind; if (r.turnG !== g) { r.turnG = g; r.turnG0 = performance.now() - (now - n * len); } r.turnT0 = r.turnG0; r.turnMs = row.ms; return true;
};
/* a move with a thing takes its pose from the thing */
const name0 = V.poseName; V.poseName = (p) => { if (p && p.slice && /^p2?-/.test(p)) { const two = p[1] === '2', u0 = V.USE && V.USE[p.slice(two ? 3 : 2)], u = two && u0 && u0.pair || u0; return u && POSES[u.pose] ? u.pose : 'reach'; } return name0(p); };
}
