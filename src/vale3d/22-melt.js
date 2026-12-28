/* ============================================================
   ONE RULE FOR EVERY CHANGE OF SHAPE: from the near form to the far one and back a thing melts, dot by dot, in a third of a second. Out of sight, far off or after a jump it changes at once.
     V.melt.mesh(a, b)          two meshes at one place: a goes, b comes (their material must be made with { melt: 'mesh' }, 00-core.js)
     V.melt.seen(x, y, z, r)    is it worth it? (in the picture, large enough, nobody has just jumped)
     V.melt.SEC, V.melt.k(t)    how long, and how far it is after t of it (0..1): for those who keep their own list (54-street-0pool.js, by the colour's fourth number)
     V.melt.end(mesh)           done with it, now
   In the shader vGo says it: 0 whole, k > 0 going (k of its dots are gone), -k coming (k of its dots are there). Two that change places use the same dots, so no hole shows.
   ============================================================ */
{
const SEC = .34, MOST = 5, RUN = [], SPARE = new Map(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere(), at = new THREE.Vector3(); let frAt = -1;
const M = V.melt = { SEC, runs: RUN, k: (t) => clamp(t, .01, .99) };
M.seen = (x, y, z, r) => { const C = S.cam, c = S.camera; if (!V.playing || V.frame < 90 || C.jump > V.t - .5) return false; if (frAt !== V.frame) { frAt = V.frame; fr.setFromProjectionMatrix(pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); } sp.center.set(x, y, z); sp.radius = r; return fr.intersectsSphere(sp) && r * c.projectionMatrix.elements[5] * (S.h || 720) / Math.max(1, sp.center.distanceTo(c.position)) > 12; };
/* a material of the same program with a uGo of its own, lent for as long as it takes */
const lend = (m) => { const L = SPARE.get(m) || SPARE.set(m, { n: 0, free: [] }).get(m); if (L.free.length) return L.free.pop(); if (L.n >= MOST * 2) return null; L.n++; return m.userData.melt(); };
const back = (m, q) => { const L = SPARE.get(m); if (L) L.free.push(q); };
const done = (i) => { const q = RUN[i]; RUN.splice(i, 1); q.a.visible = false; if (q.a.material === q.A) q.a.material = q.ma; if (q.b.material === q.B) q.b.material = q.mb; back(q.ma, q.A); back(q.mb, q.B); };
M.end = (m) => { for (let i = RUN.length - 1; i >= 0; i--) if (RUN[i].a === m || RUN[i].b === m) done(i); };
M.is = (m) => RUN.some(q => q.a === m || q.b === m);
M.mesh = (a, b) => {
  M.end(a); M.end(b); b.visible = true; a.visible = false; const g = b.geometry; if (!a.material.userData.melt || !b.material.userData.melt || RUN.length >= MOST) return; if (!g.boundingSphere) g.computeBoundingSphere(); const e = b.matrixWorld.elements; at.copy(g.boundingSphere.center).applyMatrix4(b.matrixWorld); if (!M.seen(at.x, at.y, at.z, g.boundingSphere.radius * Math.hypot(e[4], e[5], e[6]))) return;
  const ma = a.material, mb = b.material, A = lend(ma), B = A && lend(mb); if (!B) { if (A) back(ma, A); return; } a.visible = true; a.material = A; b.material = B; A.userData.go.value = .01; B.userData.go.value = -.01; RUN.push({ a, b, ma, mb, A, B, t: 0 });
};
V.parts.push({ name: 'melt', build() { RUN.length = 0; SPARE.clear(); }, frame(dt) { for (let i = RUN.length - 1; i >= 0; i--) { const q = RUN[i]; q.t += Math.min(dt, .1) / SEC; if (q.t >= 1) { done(i); continue; } q.A.userData.go.value = M.k(q.t); q.B.userData.go.value = -M.k(q.t); } } });
}
