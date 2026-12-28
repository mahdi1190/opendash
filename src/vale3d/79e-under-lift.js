/* ============================================================
   THE LIFT: a cage that goes, with whoever is in it. How far a ride is, is asked of the way itself (gardenLiftAt(k) in 94-garden-world-1map6.js:
   k 0 on the open ground, 1 on the landing below), so your cage, a friend's and an empty one move by the same rule on every screen.
     Above it sinks into its shaft; below it comes down from the head of the frame. The engine's wheel turns while a cage does, and starting
     the engine by hand sends an empty cage up and brings it back.
   ============================================================ */
{
const D = GardenIslandLayout.data, LIFT = /^lift/, yawOf = (turn) => -(turn || 0) * Math.PI / 180;
const Lifts = () => gardenLinks().filter(l => LIFT.test(l.kind));
/** The frame the cage of this way hangs in, below: a piece of kind lift-shaft in the room it leads to. */
const frameOf = (l) => { const Q = gardenUnder(); return Q && Q.pieces.find(p => p.kind === 'lift-shaft' && p.room && p.room.id === l.under) || null; };
const climb0 = V.climbAt; V.climbAt = (l) => {
  if (!LIFT.test(l.kind)) return climb0(l); const T = D.things, r = T.rows.find(q => q[5] === l.id), f = frameOf(l); if (!r || !f) return climb0(l); const c = [r[1], r[2]], b = [f.x, f.z / ZS];
  return { lift: 1, cage: 1, at: c, mid: b, deep: 2.3, high: 1.05, yaw: yawOf(r[3]), yaw2: f.a, secs: 5.4, go: () => { const q = _m6.pl === 1 ? b : c; V.sfx && V.sfx('gate', q[0], q[1] * ZS); } };
};
/** Every ride on this way there is, yours and your friends': k of each. */
function* going(l) { const R = _m6.ride; if (R && R.link && R.link.id === l.id && R.m && R.m.cage) yield R.s0 === 0 ? Math.min(1, R.t) : 1 - Math.min(1, R.t); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) { const W = A.link6; if (W && W.link && W.link.id === l.id && W.m && W.m.cage) yield W.s0 === 0 ? Math.min(1, W.t) : 1 - Math.min(1, W.t); } }
const state = (l) => { let top = 0, bot = 0, on = false; for (const k of going(l)) { const q = gardenLiftAt(k); on = true; if (q.top > top) top = q.top; if (q.bot > bot) bot = q.bot; } return { top, bot, on }; };
V.PARTS['lift-shaft'] = () => { const g = V.mesh(V.make('lift-cage', {}, 1)), gate = V.PARTS['lift-cage']({}).find(p => p.name === 'gate'), box = new THREE.Group(); box.add(g); gate.mesh.position.set(...gate.at); box.add(gate.mesh); box.userData.gate = gate;
  const k = new Kit('liftrope'); k.cyl(.016, .016, 1, '#4b4640', { seg: 6, r: 0 }); return [{ mesh: box, at: [0, 0, 0], name: 'cage' }, { mesh: V.mesh(k), at: [0, 2.2, 0], name: 'rope' }]; };
/* above: the shaft under the cage */
{ const p0 = V.PARTS['lift-cage']; V.PARTS['lift-cage'] = (o) => { const L = p0(o), m = V.deep('well', .74, 0, [[-.53, -.53], [.53, -.53], [.53, .53], [-.53, .53]]), g = new THREE.Group(); m.rotation.x = -Math.PI / 2; g.add(m); return L.concat([{ mesh: g, at: [0, .03, 0], name: 'dark' }]); }; }
/** Up when somebody walks through it, down while the cage goes. */
const gateTo = (n, y) => { n.position.y = y; };
const was = new Map();
V.parts.push({ name: 'under-lift', build() { was.clear(); }, frame() {
  if (!V.playing || !gardenUnder()) return;
  for (const l of Lifts()) {
    const q = state(l), it = V.world.items.get('map:' + l.id);
    if (it && it.node && (q.top || was.get(it.node))) { was.set(it.node, q.top); if (!q.top) was.delete(it.node); for (const c of it.node.children) { const p = (it.parts || []).find(p => p.node === c); if (p && p.name === 'dark') continue; if (c.userData.liftY == null) c.userData.liftY = c.position.y; if (p && p.name === 'gate') continue; c.position.y = c.userData.liftY - q.top * 2.3; c.updateMatrix(); c.updateMatrixWorld(true); } }
    if (it && it.parts && gardenLayer() !== 1) { const g = it.parts.find(p => p.name === 'gate'); if (g && (q.on || g.node.userData.up)) { let open = 0; for (const k of going(l)) if (k < .13) open = Math.max(open, Math.sin(k / .13 * Math.PI)); g.node.userData.up = q.on; gateTo(g.node, .1 + open * .8 - q.top * 2.3); g.node.updateMatrix(); g.node.updateMatrixWorld(true); } }
    const f = frameOf(l), B = f && V.under.rooms.get(f.room.id); if (!B || !B.done || !B.group.visible) continue; const M = B.moving.find(m => m.p === f); if (!M) continue;
    let up = q.bot, eng = null; for (const m of B.moving) if (m.p.kind === 'winding-engine') eng = m.parts.find(p => p.name === 'wheel') || eng; if (eng && !q.on) { const p = eng.node.userData.p || 0; up = Math.max(up, sstep(.28, .5, p) * (1 - sstep(.72, .94, p))); }
    const cage = M.parts.find(p => p.name === 'cage').node, rope = M.parts.find(p => p.name === 'rope').node, y = up * 1.05, w = cage.userData.y == null ? y : cage.userData.y; cage.userData.y = y; cage.position.y = y; rope.position.y = y + 2.2; rope.scale.y = Math.max(.01, 3.05 - y - 2.2); if (eng) eng.node.userData.run = Math.abs(y - w) > 1e-4 || q.on;
    let open = 0; for (const k of going(l)) if (k > .87) open = Math.max(open, Math.sin((1 - k) / .13 * Math.PI)); gateTo(cage.userData.gate.mesh, .1 + open * .8);
  }
} });
}
