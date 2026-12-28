/* ============================================================
   TREES THAT STEP ASIDE: the crown of a tree over you, before you or against the lens sinks away from its top down to where you look over it, with all that hangs on it, and grows up again.
   The trunk, the lowest boughs and the shadow stay. Which trees and how far is settled here, once a frame. (The sinking itself: WHOLE_V, 20-kit.js.)
     V.gone   what is sunk now: { x, z, y (over this height all is gone), hung, R }      a tree of the wood that carries things (lights, baubles): site.hung = true
   ============================================================ */
{
const N = U.uGone.value.length, now = new Map(), c = new THREE.Vector3(), h = new THREE.Vector3(), a = new THREE.Vector3(), l = new THREE.Vector3(), e = new THREE.Vector3(); const last = new THREE.Vector3(), lead = new THREE.Vector3(), eye = new THREE.Vector3(); let list = [], at = -1, along = 0;
/** Every crown within reach: the wild ones, and those of things that stand in the world. */
const gather = () => {
  list = []; const f = U.uFocus.value, r = 9 + S.cam.dist * .9;
  for (const s of V.scatters) { const g = s.parts[s.parts.length - 1].geo, C = g && g.userData.crown; if (!C) continue; for (const q of s.sites) if (q.on && Math.abs(q.x - f.x) < r && Math.abs(q.z - f.z) < r) list.push({ x: q.m[12], y: q.m[13], z: q.m[14], s: Math.hypot(q.m[4], q.m[5], q.m[6]), C, hung: !!q.hung }); }
  for (const it of V.world.items.values()) { const n = it.node; if (!n || Math.abs(n.position.x - f.x) > r || Math.abs(n.position.z - f.z) > r) continue; if (it._crowns === undefined || it._crownN !== n) { it._crownN = n; it._crowns = null; let more = false; n.traverse(m => { if (!m.isMesh) return; const C = m.geometry.userData.crown; if (!C) more = true; else if (!it._crowns || C[1] > it._crowns.C[1]) it._crowns = { m, C }; }); if (it._crowns) it._crowns.hung = more; } const q = it._crowns; if (!q) continue; const w = q.m.matrixWorld.elements; list.push({ x: w[12], y: w[13], z: w[14], s: Math.hypot(w[4], w[5], w[6]), C: q.C, hung: q.hung }); }
};
/** Is it in the way? 0 no, 1 it hides you or hangs over you, 2 it is against the lens. on: it is already gone, and wants a little more room to come back. */
const inWay = (q, on) => {
  along = -1; const R = q.C[1] * q.s, k = q.C[1] / q.C[2], m = on ? 1.3 : .94, P = eye; if (S.cam.low) { const dx = P.x - h.x, dz = P.z - h.z, L = Math.hypot(dx, dz) || 1, u = ((q.x - h.x) * dx + (q.z - h.z) * dz) / L; if (u > .3 && u < L + .4 && Math.abs((q.x - h.x) * dz - (q.z - h.z) * dx) / L < (.3 + .13 * R) * m) return 2; }   /* (along the street it is the trunk that stands before you: the tree goes, trunk and all) */ c.set(q.x, q.y + q.C[0] * q.s, q.z);
  a.subVectors(P, c); a.y *= k; if (a.length() < (R * 1.02 + U.uNearCut.value * .47 + .1) * m) return 2;
  a.subVectors(c, h); a.y *= k; if ((!S.cam.low || S.cam.wallK > .2) && a.length() < (R * 1.08 + .2) * m) return 1;
  l.subVectors(P, h); l.y *= k; l.normalize(); const t = a.dot(l); if (t < -R * .05) return 0; along = t; e.copy(a).addScaledVector(l, -t); return e.length() < (R * .92 + .25) * m ? 1 : 0;
};
V.parts.push({ name: 'fade', frame(dt) {
  const G = U.uGone.value; if (!V.playing || V.cine && V.cine !== VB.cine || V.underground || U.uHole.value.w <= 0 || (V.inside && V.inside.on)) { if (now.size) { now.clear(); for (const g of G) g.set(0, 0, 0, 0); } at = -1; return; }
  if ((at -= dt) < 0) { at = .25; gather(); }
  /* It is looked at from where you and the lens will be in a third of a second: so a crown can go down gently and is out of the way in time. */
  { const q = U.uHead.value, k = 1 - Math.exp(-dt * 6), x = dt > 0 ? (q.x - last.x) / dt : 0, z = dt > 0 ? (q.z - last.z) / dt : 0, far = Math.hypot(x, z) > 14; lead.x += ((far ? 0 : x) - lead.x) * k; lead.z += ((far ? 0 : z) - lead.z) * k; last.copy(q); } eye.copy(S.camera.position).addScaledVector(lead, .33);
  h.copy(U.uHead.value).addScaledVector(lead, .33); h.y += .8; const up = dt * 1.5, seen = new Set(), E = S.camera.matrixWorldInverse.elements, pm = S.camera.projectionMatrix.elements;
  if (now.size >= N) { let o = null; for (const q of now) if (q[1].rest && (!o || q[1].rest < o[1].rest)) o = q; if (o) now.delete(o[0]); }   /* (all places taken: the one that has waited longest gives its own up) */
  for (const q of list) { const id = q.x.toFixed(1) + ',' + q.z.toFixed(1), o = now.get(id), w = inWay(q, !!o); if (!w && !o) continue; if (!o && now.size >= N) continue; const R = q.C[1] * q.s, r = o || { x: q.x, z: q.z, k: 0, y: 0, to: null, top: q.y + (q.C[0] + q.C[2]) * q.s + .4, R, hung: q.hung }; if (!o) now.set(id, r); if (!w) continue; seen.add(id); r.rest = 0; r.near = w === 2;
    // how far down: to where the line from your knees to the lens goes over it; against the lens, trunk and all
    const P = eye, slope = Math.max(0, P.y - h.y) / (Math.hypot(P.x - h.x, P.z - h.z) || 1), mid = (q.x - h.x) * (P.x - h.x) + (q.z - h.z) * (P.z - h.z) > 0, foot = Math.min(q.y + q.C[3] * q.s, mid ? Math.max(q.y + Math.min(.8, q.C[3]) * q.s, h.y - .5 + Math.max(0, Math.hypot(q.x - h.x, q.z - h.z) - 1.5) * slope) : 1e9), /* (an old giant's trunk too, when it stands between) */ far = w === 1 && along > 0 ? Math.max(0, Math.hypot(q.x - h.x, q.z - h.z) - R) : 0, up1 = h.y - .5 + far * slope; let to = w === 2 && q.C[3] <= 1 ? q.y - .5 : Math.max(foot, h.y > q.y + 2.4 ? h.y + .1 : -1e9, w === 1 ? up1 : -1e9); const under = Math.hypot(P.x - q.x, P.z - q.z) < R + 1 ? P.y - U.uNearCut.value * .3 - 1.4 : 1e9; to = to > under ? under < q.y + .8 * q.s ? q.y - .5 : under : to; /* (no bough stays so near the lens that it would be sliced) */ r.to = r.to == null ? to : lerp(r.to, to, 1 - Math.exp(-dt * 8)); }
  let i = 0; for (const [id, r] of now) {
    /* It does not grow again behind your back's first step: it stays down while you may turn round to it, then comes back at once if nobody sees it, else slowly. */
    const on = seen.has(id); let back = 0; if (!on) { if (!r.rest) r.rest = V.t || .001; const y = r.top - r.R, vz = -(E[2] * r.x + E[6] * y + E[10] * r.z + E[14]), vx = E[0] * r.x + E[4] * y + E[8] * r.z + E[12], out = vz < -r.R || Math.abs(vx) * pm[0] > Math.max(vz, 0) + r.R * 1.6 * pm[0], far = Math.hypot(r.x - h.x, r.z - h.z) > 60; back = out || far ? dt * 3 : V.t - r.rest > 5 ? dt * .4 : 0; }
    r.k = clamp(r.k + (on ? r.near ? up * 2.2 : up : -back), 0, 1); if (r.k <= 0) { now.delete(id); continue; } r.y = lerp(r.top, r.to, V.ease.io(r.k)); G[i++].set(r.x, r.z, r.y, 1); }
  while (i < N) G[i++].set(0, 0, 0, 0);
} });
V.gone = now;
}
