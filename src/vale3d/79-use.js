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
P0('ring', { d: 1.3, ex: 'effort', k: [[0, { R: [-.05, .5, .22], tx: 0, hx: -.2 }], [.45, { R: [-.07, .22, .22], tx: .14, hx: 0, lLx: -.12, lRx: -.12, sL: .24, sR: .24 }], [1, { R: [-.05, .5, .22], tx: 0, hx: -.2, lLx: 0, lRx: 0, sL: 0, sR: 0 }]] });

/* ---------- the things to play with that the map stands about, where the map helper's own list does not already draw them ---------- */
V.syncPlay = function () {
  if (V.mapThings || typeof gardenPlayThings !== 'function') return; const here = new Set(); for (const t of gardenPlayThings()) { if (!V.has(t.kind)) continue; here.add('play:' + t.id); wantItem('play:' + t.id, t.kind + t.x + ',' + t.y + ',' + t.turn, t.x, t.y, () => { const q = build(t.kind, { v: t.v, seed: t.id, id: t.id }); const it = placeItem('play:' + t.id, 'prop', t.id, q.g, t.x, t.y, { sig: t.kind + t.x + ',' + t.y + ',' + t.turn, ry: -(t.turn || 0) * PI / 180, parts: q.parts }); it.model = t.kind; }); }
  for (const k of [...W3.items.keys(), ...W3.queue.keys()]) if (k.startsWith('play:') && !here.has(k)) { W3.queue.delete(k); dropItem(k); HELD.delete(k); }
};
/* ---------- who is using what ---------- */
const USING = V.using = new Map(), HELD = new Map(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _r = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const itemOf = (t) => t && (W3.items.get('play:' + t.id) || W3.items.get('thing:' + t.id) || W3.items.get('map:' + t.id) || W3.items.get('prop:' + t.id));
function rest(it) { for (const p of it.parts || []) if (!p.m0 && (p.use || p.name)) { p.node.traverse(n => { n.matrixAutoUpdate = true; }); p.node.updateMatrix(); p.m0 = p.node.matrix.clone(); } }
/** Someone sat on, or holding on to, a part that moves goes with it: their place on it at rest, carried by the part. */
function ride(it, u, a) {
  const part = (it.parts || []).find(p => p.name === u.ride) || null; it.node.updateWorldMatrix(true, false); _m.copy(it.node.matrixWorld); if (part) { part.node.updateMatrix(); _m.multiply(part.node.matrix).multiply(_i.copy(part.m0).invert()); }
  _m.multiply(_r.makeTranslation(u.stand[0], u.up || 0, u.stand[1])); _m.decompose(_p, _q0, _s); const hip = u.pose === 'sit' ? a.J.hip.position.y - .07 : 0; a.root.quaternion.copy(_q0).multiply(_qy.setFromAxisAngle(UP, u.face || 0)); _s.set(0, -hip, 0).applyQuaternion(a.root.quaternion); a.root.position.copy(_p).add(_s); _s.set(0, 0, 1).applyQuaternion(a.root.quaternion); a.yaw = Math.atan2(_s.x, _s.z);
}
const _qy = new THREE.Quaternion();
function one(who, kind, x, y, t0, ms, a, t) {
  const now = performance.now(), k = clamp((now - t0) / ms, 0, 1); let r = USING.get(who); if (!r || r.kind !== kind || r.t0 !== t0) { const th = typeof gardenPlayNear === 'function' ? gardenPlayNear(kind, x, y) : null, it = itemOf(th); if (r) done(who, r); if (!it) return; r = { kind, t0, it, a }; USING.set(who, r); rest(it); }
  if (W3.items.get(r.it.key) !== r.it) { const n = W3.items.get(r.it.key); if (!n) { r.on = t; return; } r.it = n; rest(n); } // (it was rebuilt under you)
  const it = r.it, u = V.USE && V.USE[kind]; r.on = t; for (const p of it.parts || []) if (p.use) { const h = p.hold ? (HELD.get(it.key) ? 1 - k : k) : k; p.use(h, p.node, t); } if (u && a) { if (u.ride || u.pose === 'sit' && u.up != null) ride(it, u, a); else a._turnTo = { yaw: 0, until: 0 }, turned(who, kind, it, u, a, k); if (!r.b0) r.b0 = [it.node.position.x, it.node.position.y, it.node.position.z]; stir(who, r, it, u, a, k); }
}
/** Whoever stands at a thing looks at it, or the way they are going over it. */
function turned(who, kind, it, u, a, k) { const w = it.node.rotation.y + (u.face || 0), p = a.root.position; let flip = 0; if (u.over) { const c = Math.cos(it.node.rotation.y), s = Math.sin(it.node.rotation.y), side = q => Math.hypot(it.node.position.x + q[0] * c + q[1] * s - p.x, it.node.position.z - q[0] * s + q[1] * c - p.z); const r = USING.get(who); if (r.flip == null) r.flip = side(u.over) < side(u.stand); flip = r.flip ? PI : 0; } a._turnTo = { yaw: w + flip, until: V.t + .25 }; }
/** What the thing itself does besides its own parts: rolls on ahead of you, comes up in your hands, takes what you throw; and a stile takes you over. */
const _o = new THREE.Vector3(), _ax = { x: new THREE.Vector3(1, 0, 0), z: new THREE.Vector3(0, 0, 1) }, _tq = new THREE.Quaternion();
function stir(who, r, it, u, a, k) {
  const n = it.node, yaw = n.rotation.y + (u.face || 0), fx = Math.sin(yaw), fz = Math.cos(yaw), go = Math.sin(k * PI);
  if (u.over) { const c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), at = q => [n.position.x + q[0] * c + q[1] * s, n.position.z - q[0] * s + q[1] * c], A = at(r.flip ? u.over : u.stand), B = at(r.flip ? u.stand : u.over), e = sstep(.12, .9, k); a.root.position.x = lerp(A[0], B[0], e); a.root.position.z = lerp(A[1], B[1], e); a.root.position.y = V.stand(a.root.position.x, a.root.position.z / ZS) + (u.pose === 'climb' ? .42 * Math.sin(e * PI) : 0); return; }
  if (u.roll) { const d = go * (u.axis === 'z' ? .55 : .7), R = u.roll; n.position.set(r.b0[0] + fx * d, r.b0[1], r.b0[2] + fz * d); if (u.pose !== 'pull') { _tq.setFromAxisAngle(_o.set(fz, 0, -fx), d / R); n.quaternion.setFromAxisAngle(UP, r.ry == null ? r.ry = n.rotation.y : r.ry); n.quaternion.premultiply(_tq); _o.set(0, R, 0).applyQuaternion(_tq); n.position.x -= _o.x; n.position.y += R - _o.y; n.position.z -= _o.z; } n.updateMatrix(); n.updateMatrixWorld(true); if (u.pose !== 'push' || u.axis) { a.root.position.x += fx * d; a.root.position.z += fz * d; } return; }
  if (u.carry) { n.position.y = r.b0[1] + sstep(.15, .45, k) * (1 - sstep(.75, 1, k)) * .5; n.updateMatrix(); n.updateMatrixWorld(true); return; }
  if (u.throws && V.fly && !r.thrown && k > .3) { r.thrown = 1; const kit = new Kit('throw'); if (kind0(r) === 'quoits') for (let i = 0; i < 10; i++) kit.ball(.024, '#c9a04e', { x: Math.cos(i * TAU / 10) * .12, z: Math.sin(i * TAU / 10) * .12 }); else kit.ball(kind0(r) === 'skittles' ? .11 : .065, kind0(r) === 'skittles' ? '#6b3f2a' : '#d8b26a', {}); const m = V.mesh(kit, mats.actor), low = kind0(r) !== 'coconut-shy', p = a.root.position, to = [n.position.x, n.position.y + (low ? .12 : .95), n.position.z]; V.play([V.fly(m, [p.x + fx * .25, p.y + (kind0(r) === 'skittles' ? .15 : .85), p.z + fz * .25], to, { d: .55, arc: kind0(r) === 'skittles' ? 0 : .6, spin: 9, end: () => { V.away(m); m.geometry.dispose(); V.fx('dust', { x: to[0], y: to[1], z: to[2], n: 5, size: .06 }); V.sfx('place', to[0], to[2]); } })]); }
}
const kind0 = r => r.kind;
function done(who, r) { USING.delete(who); { const u = V.USE && V.USE[r.kind]; if (who === 'me' && u && u.over && r.flip != null && performance.now() - r.t0 > 700) { const n = r.it.node, q = r.flip ? u.stand : u.over, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), x = n.position.x + q[0] * c + q[1] * s, y = (n.position.z - q[0] * s + q[1] * c) / ZS; if (_gwFree(x, y)) { _gw.px = x; _gw.py = y; } } } if (r.b0 && (r.ry != null || r.kind)) { const n = r.it.node; n.position.set(r.b0[0], r.b0[1], r.b0[2]); if (r.ry != null) n.rotation.set(0, r.ry, 0); n.updateMatrix(); n.updateMatrixWorld(true); } let hold = false; for (const p of r.it.parts || []) if (p.use) { if (p.hold) hold = true; else p.use(1, p.node, V.t); } if (hold) HELD.set(r.it.key, !HELD.get(r.it.key)); if (r.a) r.a.root.rotation.set(0, r.a.yaw || 0, 0); }
V.parts.push({ name: 'use', build() { HELD.clear(); USING.clear(); }, frame(dt, t) {
  if (!V.playing || typeof _ga === 'undefined') return; if (t > (V.playT || 0)) { V.playT = t + 2; V.syncPlay(); }
  const c = _ga.cur; if (c && c.doing && c.row.play) one('me', c.row.play, c.x, c.y, c.t0, c.row.ms, LV.me, t);
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, F] of _gll.actors) { const id = F.actId || ''; if (id.slice(0, 2) !== 'p-' || !GARDEN_ACTS[id]) continue; const f = LV.friends.get(k); one(k, id.slice(2), F.x, F.y, F.actT0 || 0, GARDEN_ACTS[id].ms, f && f.a, t); }
  for (const [id, r] of LV.folk) if (r.turnT0) one('npc:' + id, r.word.slice(2), r.at[0], r.at[1], r.turnT0, r.turnMs, r.a, t);
  for (const [who, r] of USING) if (r.on !== t) done(who, r);
} });
/** A villager working a thing: go after go at it, with a breath (and a look round) between. True while a go is on. The same on every screen near enough. */
V.npcTurn = (id, r, x, y) => {
  r.turnT0 = 0; const kind = r.word.slice(2), row = typeof GARDEN_ACTS !== 'undefined' && GARDEN_ACTS['p-' + kind]; if (!row || !W3.items.size) return false;
  for (const u of USING.values()) if (u.kind === kind && u.a !== r.a && Math.hypot(u.it.node.position.x - x, u.it.node.position.z / ZS - y) < 2.2) return false;   // (somebody is having a go: they wait their turn)
  const u = V.USE && V.USE[kind], sat = u && (u.ride || u.pose === 'sit'), gap = sat ? 0 : 1400 + (id.length * 733) % 2200, len = row.ms + gap, now = performance.now(), n = Math.floor(now / len); if (now - n * len > row.ms) return false;
  r.turnT0 = n * len; r.turnMs = row.ms; return true;
};
/* a move with a thing takes its pose from the thing */
const name0 = V.poseName; V.poseName = (p) => { if (p && p.slice && p.slice(0, 2) === 'p-') { const u = V.USE && V.USE[p.slice(2)]; return u && POSES[u.pose] ? u.pose : 'reach'; } return name0(p); };
}
