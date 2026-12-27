/* ============================================================
   TREES THAT STEP ASIDE: a tree over you, before you or against the lens goes, whole, and comes back, whole. Which ones is settled here,
   once a frame, and each takes its moment to go: it is never left standing half dissolved. (The cut itself: WHOLE_V, 20-kit.js.)
   ============================================================ */
{
const N = U.uGone.value.length, now = new Map(), c = new THREE.Vector3(), h = new THREE.Vector3(), a = new THREE.Vector3(), l = new THREE.Vector3(), e = new THREE.Vector3(); let list = [], at = -1;
/** Every crown within reach: the wild ones, and those of things that stand in the world. */
const gather = () => {
  list = []; const f = U.uFocus.value, r = 9 + S.cam.dist * .9;
  for (const s of V.scatters) { const g = s.parts[s.parts.length - 1].geo, C = g && g.userData.crown; if (!C) continue; for (const q of s.sites) if (q.on && Math.abs(q.x - f.x) < r && Math.abs(q.z - f.z) < r) list.push({ x: q.m[12], y: q.m[13], z: q.m[14], s: Math.hypot(q.m[4], q.m[5], q.m[6]), C }); }
  for (const it of V.world.items.values()) { const n = it.node; if (!n || Math.abs(n.position.x - f.x) > r || Math.abs(n.position.z - f.z) > r) continue; if (it._crowns === undefined || it._crownN !== n) { it._crownN = n; it._crowns = null; n.traverse(m => { const C = m.isMesh && m.geometry.userData.crown; if (C && (!it._crowns || C[1] > it._crowns.C[1])) it._crowns = { m, C }; }); } const q = it._crowns; if (!q) continue; const w = q.m.matrixWorld.elements; list.push({ x: w[12], y: w[13], z: w[14], s: Math.hypot(w[4], w[5], w[6]), C: q.C }); }
};
/** Is it in the way? 0 no, 1 it hides you or hangs over you, 2 it is against the lens. on: it is already gone, and wants a little more room to come back. */
const inWay = (q, on) => {
  const R = q.C[1] * q.s, k = q.C[1] / q.C[2], m = on ? 1.12 : 1, P = S.camera.position; if (S.cam.low) { const dx = P.x - h.x, dz = P.z - h.z, L = Math.hypot(dx, dz) || 1, u = ((q.x - h.x) * dx + (q.z - h.z) * dz) / L; if (u > .3 && u < L + .4 && Math.abs((q.x - h.x) * dz - (q.z - h.z) * dx) / L < (.3 + .13 * R) * m) return 2; }   /* (along the street it is the trunk that stands before you: the tree goes, trunk and all) */ c.set(q.x, q.y + q.C[0] * q.s, q.z);
  a.subVectors(P, c); a.y *= k; if (a.length() < (R * 1.02 + U.uNearCut.value * .47 + .1) * m) return 2;
  a.subVectors(c, h); a.y *= k; if (!S.cam.low && a.length() < (R * 1.08 + .2) * m) return 1;
  l.subVectors(P, h); l.y *= k; l.normalize(); const t = a.dot(l); if (t < -R * .05) return 0; e.copy(a).addScaledVector(l, -t); return e.length() < (R * .92 + .25) * m ? 1 : 0;
};
V.parts.push({ name: 'fade', frame(dt) {
  const G = U.uGone.value; if (!V.playing || V.cine && V.cine !== VB.cine || V.underground || U.uHole.value.w <= 0 || (V.inside && V.inside.on)) { if (now.size) { now.clear(); for (const g of G) g.set(0, 0, 0, 0); } at = -1; return; }
  if ((at -= dt) < 0) { at = .25; gather(); }
  h.copy(U.uHead.value); h.y += .8; const up = dt * 4.2, seen = new Set();
  for (const q of list) { const id = q.x.toFixed(1) + ',' + q.z.toFixed(1), o = now.get(id), w = inWay(q, !!o); if (!w && !o) continue; if (!o && now.size >= N) continue; const r = o || { x: q.x, z: q.z, k: 0, l: 0 }; if (!o) now.set(id, r); seen.add(id); r.want = Math.max(r.want || 0, w); }
  let i = 0; for (const [id, r] of now) { const w = seen.has(id) ? r.want : 0; r.want = 0; r.k = clamp(r.k + (w ? up : -up), 0, 1); r.l = clamp(r.l + (w === 2 ? up : -up), 0, 1); if (r.k <= 0 && r.l <= 0) { now.delete(id); continue; } G[i++].set(r.x, r.z, r.k, r.l); }
  while (i < N) G[i++].set(0, 0, 0, 0);
} });
V.gone = now;
}
