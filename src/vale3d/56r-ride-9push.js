/* ============================================================
   THE THINGS YOU PUSH ALONG, drawn: every hand cart, wheelbarrow, sack barrow and sledge of the map (94-garden-ride-7row.js: o.land). One has the handles and walks, the other sits in it; a friend may jump in
   while it goes. The shape is the one the street had there (54-street-3market.js, 54-street-5quay.js, 54-street-6old.js).
   ============================================================ */
{
const PI = Math.PI, HP = PI / 2, sin = Math.sin, cos = Math.cos, max = Math.max, ALL = [], _q = {}, _a = new THREE.Vector3(), _b = new THREE.Vector3();
/* walking behind the handles, or before it with a rope: the legs go, the hands stay */
const legs = (A, a) => { const w = (a.pt || 0) * 8.6, s = sin(w); A.lLx -= .55 * s; A.lRx += .55 * s; A.sL += .85 * max(0, cos(w)); A.sR += .85 * max(0, -cos(w)); A.tz += sin(w) * .03; }, hands = (A, a, y, z, w) => { V.reach(A, a, 'R', [-w, y, z], -.2); V.reach(A, a, 'L', [w, y, z], .2); A.gL = A.gR = 1; };
if (!V.POSES.barrow) { V.pose('barrow', { ex: 'open', set: { tx: .2, hx: -.1 }, f(A, t, a) { legs(A, a); hands(A, a, .3, .29, .16); } }); V.pose('barrowrest', { ex: 'calm', set: { tx: .1, hx: -.05 }, f(A, t, a) { hands(A, a, .27, .26, .16); } });
  V.pose('ropehaul', { ex: 'open', set: { tx: .24, hx: -.16 }, f(A, t, a) { legs(A, a); hands(A, a, .27, -.1, .13); } }); V.pose('roperest', { ex: 'calm', set: { tx: .04 }, f(A, t, a) { hands(A, a, .22, -.06, .13); } }); }
/* turn: what turns the shape so that it goes forward (+z); tail: where the one who pushes walks; held: how it tilts in their hands; sit: the other's place, by version; in: what you stand on when you have jumped in */
const KIND = {
  'hand-cart': { name: 'the handcart', go: 'Push ', turn: -HP, half: .4, long: .8, tail: 1.2, pace: 2.5, held: .03, sit: () => ({ x: 0, y: .56, z: .3 }), in: [-.24, .24, -.5, .6, .47] },
  wheelbarrow: { name: 'the wheelbarrow', go: 'Push ', turn: HP, half: .28, long: .5, tail: .84, pace: 2.7, held: -.13, sit: () => ({ x: 0, y: .46, z: .02 }), in: [-.15, .15, -.2, .26, .45] },
  'sack-barrow': { name: 'the sack barrow', go: 'Push ', turn: 0, half: .27, long: .34, tail: .5, pace: 2.6, held: .3, sit: (v) => (v ? { x: 0, y: .56, z: .14 } : { x: 0, y: .05, z: .22, pose: 'stand' }), in: [-.16, .16, -.02, .26, .05] },
  'street-sledge': { name: 'the sledge', go: 'Pull ', turn: 0, half: .22, long: .5, tail: -1.3, pace: 2.6, held: .02, rope: 1, sit: () => ({ x: 0, y: .19, z: -.14 }), in: [-.17, .17, -.4, .3, .19] },
};
const rope = (k) => k.tube([[0, 0, 0], [0, -.05, .5], [0, 0, 1]], .009, '#a58a5c', { seg: 5 });
let of = null;
function lay() {
  const T = typeof gardenIslandData === 'function' ? (gardenIslandData() || {}).things : null; if (!T || !T.rows || T === of) return; of = T; for (const l of ALL) { gardenRideDrop(l.R.id); for (const m of [l.m, l.line]) if (m) m.removeFromParent(); } ALL.length = 0; const ids = new Set();
  const put = (kind, x, y, turn, id, v) => {
    const M = KIND[kind]; if (!M || !gardenPushed(kind)) return; id = String(id).replace(/[^A-Za-z0-9]/g, '').slice(-8) + gardenHash(String(id)).toString(36); if (ids.has(id)) return; ids.add(id); /* (the same name on every page) */ const l = { kind, M, v, lie: { x: 1e9, y: 0, p: 0, t: -1 } }, high = (a, b) => V.stand(a, b / ZS, 0), s1 = M.sit(v);
    const deep = (a, b) => RK.wet(a, b / ZS) == null && RK.foot(a, b / ZS), key = 'rp9' + id; V.SEATS[key] = { n: 2, at: (j, t, o) => { const a = l.R, go = a && (a.pull || a.turn); Object.assign(o, { rx: 0, rz: 0, ry: 0 }, j ? s1 : { x: 0, y: 0, z: -M.tail }); o.pose = j ? s1.pose || 'sit' : M.rope ? (go ? 'ropehaul' : 'roperest') : go ? 'barrow' : 'barrowrest'; if (!j) { const q = l.lie; o.y = q.f - q.y - (-M.tail) * sin(q.p); o.rx = -q.p; } return o; }, off: [1, 0] };
    /* it lies on the ground under its two ends, and eases over a kerb; in somebody's hands it tilts a little */
    const lie = (g) => { const q = l.lie; if (q.x === g.x && q.z === g.z && q.w === g.yaw && V.t - q.t < .5 && V.t === q.t) return q.L; const s = sin(g.yaw) * M.long * .8, c = cos(g.yaw) * M.long * .8, a = high(g.x + s, g.z + c), b = high(g.x - s, g.z - c), y = (a + b) / 2, held = l.R && _rideCrew(l.R).some(u => u.seat === 0) ? M.held : 0, p = Math.atan2(a - b, M.long * 1.6) + held, f = high(g.x - sin(g.yaw) * M.tail, g.z - cos(g.yaw) * M.tail), far = Math.hypot(q.x - g.x, q.z - g.z) > 1.5, k = far ? 1 : 1 - Math.exp(-Math.min(.1, Math.max(0, V.t - q.t)) * 14); q.y += (y - q.y) * k; q.p += (p - q.p) * k; q.f = far || q.f == null ? f : q.f + (f - q.f) * k; q.x = g.x; q.z = g.z; q.w = g.yaw; q.t = V.t; (q.L || (q.L = []))[0] = q.y; q.L[1] = q.p; return q.L; };
    const r = M.in; l.R = gardenRideRow({ id, kind: 'push', land: 1, name: M.name, go: M.go, sit: 'Get in ' + M.name, home: { x, z: y * ZS, yaw: -turn * PI / 180 - M.turn }, seats: key, n: 2, half: M.half, long: M.long, tail: M.tail, pace: M.pace, spin: 3.4, deep, level: high, lie, bank: () => null, floor: { rects: [[r[0], r[1], r[2], r[3], r[4], { open: 1 }]], hull: [M.half + .02, M.long + .04], side: () => M.half + .02, top: .5 } }); l.R.icon = 'package'; l.R.look = kind; l.R.node = () => l.m; ALL.push(l);
  };
  T.rows.forEach((r, n) => { if (!r[4]) put(T.kinds[r[0]], r[1], r[2], r[3] || 0, r[5] || 'n' + n, r[8] || 0); }); if (typeof gardenMore6 === 'function') for (const r of gardenMore6()) if (!r.layer && KIND[r.art || r.kind]) put(r.art || r.kind, r.x, r.y, r.turn || 0, r.id, r.v || 0);
}
function made(l) { if (l.m || l.ask) return; l.ask = 1; const g = l.R.rows(); RK.job(() => { const m = V.mesh(V.make(l.kind, { v: l.v, id: l.R.id })); m.rotation.y = l.M.turn; m.castShadow = m.receiveShadow = true; l.m = new THREE.Group(); l.m.add(m); S.things.add(l.m); if (V.passes) V.passes(l.m); if (l.M.rope) { const k = RK.kit('sledgerope'); rope(k); l.line = RK.mesh(k, RK.dry()); S.things.add(l.line); } }, g.x, g.z); }
function run(l, dt) {
  const R = l.R, g = R.rows(), d = RK.far(g.x, g.z), on = d < 70; if (on) made(l); if (!l.m) { R.bumps.length = 0; return; } V.melt.show(l.m, on); if (l.line) l.line.visible = on && l.held; if (!on) { R.bumps.length = 0; return; }
  const q = R.place(0, 0, gardenRideClock(), _q), C = _rideCrew(R); RK.put(l.m, q); l.held = C.some(c => c.seat === 0);
  if (l.line) { if (l.held) { const s = gardenRideSeat(R, 0, 0, {}); _a.set(0, .24, .48).applyAxisAngle(V3Y, q.yaw); _a.x += q.x; _a.y += q.y; _a.z += q.z; _b.set(s.x - sin(s.yaw) * .1, s.y + .5, s.z - cos(s.yaw) * .1); const X = _b.x - _a.x, Y = _b.y - _a.y, Z = _b.z - _a.z, h = Math.hypot(X, Z), n = Math.hypot(h, Y); l.line.position.copy(_a); l.line.rotation.set(-Math.atan2(Y, h), Math.atan2(X, Z), 0, 'YXZ'); l.line.scale.set(1, 1, n); l.line.visible = true; } else l.line.visible = false; }
  for (const b of R.bumps.splice(0)) if (d < 30) gardenRideSfx('rdbump', q.x, q.z, 16); const v = Math.abs(g.v); if (v > .4 && d < 20 && (l.sf = (l.sf || 0) - dt * v) <= 0) { l.sf = 2.6; gardenRideSfx('rdcreak', q.x, q.z, 12); }
}
const V3Y = new THREE.Vector3(0, 1, 0);
RK.parts.push({ name: 'pushed things', build() { of = null; ALL.length = 0; }, frame(dt) { if (!of || V.frame % 90 === 37) lay(); RK.each(ALL, run, dt); } }); V.pushed = ALL;
}
