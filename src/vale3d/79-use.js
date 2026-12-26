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
  if (V.mapThings || typeof gardenPlayThings !== 'function') return; for (const t of gardenPlayThings()) { if (!V.has(t.kind)) continue; wantItem('play:' + t.id, t.kind + t.x + ',' + t.y + ',' + t.turn, t.x, t.y, () => { const q = build(t.kind, { v: t.v, seed: t.id, id: t.id }); const it = placeItem('play:' + t.id, 'prop', t.id, q.g, t.x, t.y, { sig: t.kind + t.x + ',' + t.y + ',' + t.turn, ry: -(t.turn || 0) * PI / 180, parts: q.parts }); it.model = t.kind; }); }
};
/* ---------- who is using what ---------- */
const USING = V.using = new Map(), HELD = new Map(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _r = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const itemOf = (t) => t && (W3.items.get('play:' + t.id) || W3.items.get('thing:' + t.id) || W3.items.get('map:' + t.id) || W3.items.get('prop:' + t.id));
function rest(it) { for (const p of it.parts || []) if (p.use && !p.m0) { p.node.traverse(n => { n.matrixAutoUpdate = true; }); p.node.updateMatrix(); p.m0 = p.node.matrix.clone(); } }
/** Someone sat on, or holding on to, a part that moves goes with it: their place on it at rest, carried by the part. */
function ride(it, u, a) {
  const part = (it.parts || []).find(p => p.name === u.ride) || null; it.node.updateWorldMatrix(true, false); _m.copy(it.node.matrixWorld); if (part) { part.node.updateMatrix(); _m.multiply(part.node.matrix).multiply(_i.copy(part.m0).invert()); }
  _m.multiply(_r.makeTranslation(u.stand[0], u.up || 0, u.stand[1])); _m.decompose(_p, _q0, _s); const hip = a.J.hip.position.y - .07; a.root.quaternion.copy(_q0).multiply(_qy.setFromAxisAngle(UP, u.face || 0)); _s.set(0, -hip, 0).applyQuaternion(a.root.quaternion); a.root.position.copy(_p).add(_s); a.yaw = Math.atan2(2 * (a.root.quaternion.w * a.root.quaternion.y), 1 - 2 * a.root.quaternion.y ** 2);
}
const _qy = new THREE.Quaternion();
function one(who, kind, x, y, t0, ms, a, t) {
  const now = performance.now(), k = clamp((now - t0) / ms, 0, 1); let r = USING.get(who); if (!r || r.kind !== kind || r.t0 !== t0) { const th = typeof gardenPlayNear === 'function' ? gardenPlayNear(kind, x, y) : null, it = itemOf(th); if (!it) return; r = { kind, t0, it }; USING.set(who, r); rest(it); }
  const it = r.it, u = V.USE && V.USE[kind]; r.on = t; for (const p of it.parts || []) if (p.use) { const h = p.hold ? (HELD.get(it.key) ? 1 - k : k) : k; p.use(h, p.node, t); } if (u && u.ride && a) ride(it, u, a);
}
function done(who, r) { USING.delete(who); let hold = false; for (const p of r.it.parts || []) if (p.use) { if (p.hold) hold = true; else p.use(1, p.node, V.t); } if (hold) HELD.set(r.it.key, !HELD.get(r.it.key)); if (who === 'me' && LV.me) { LV.me.root.quaternion.identity(); LV.me.root.rotation.set(0, LV.me.yaw || 0, 0); } }
V.parts.push({ name: 'use', build() { HELD.clear(); USING.clear(); }, frame(dt, t) {
  if (!V.playing || typeof _ga === 'undefined') return; if (t > (V.playT || 0)) { V.playT = t + 2; V.syncPlay(); }
  const c = _ga.cur; if (c && c.doing && c.row.play) one('me', c.row.play, c.x, c.y, c.t0, c.row.ms, LV.me, t);
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, F] of _gll.actors) { const id = F.actId || ''; if (id.slice(0, 2) !== 'p-' || !GARDEN_ACTS[id]) continue; const f = LV.friends.get(k); one(k, id.slice(2), F.x, F.y, F.actT0 || 0, GARDEN_ACTS[id].ms, f && f.a, t); }
  for (const [who, r] of USING) if (r.on !== t) done(who, r);
} });
/* a move with a thing takes its pose from the thing */
const name0 = V.poseName; V.poseName = (p) => { if (p && p.slice && p.slice(0, 2) === 'p-') { const u = V.USE && V.USE[p.slice(2)]; return u && POSES[u.pose] ? u.pose : 'reach'; } return name0(p); };
}
