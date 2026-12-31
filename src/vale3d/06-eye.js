/* ============================================================
   WHAT IS WORTH DOING IN EVERY PICTURE. Most of what a picture's turn costs is a hundred small things asked again and again though the answer is the same.
     V.lean = true          false: everything as often as it can be (to compare the two)
     V.inEye(x, y, z, r)    was this ball in the last picture, or so near its rim that it may be in the next one?
     V.often(d)             a body so far from the lens: posed every so many pictures (near by in every one; some thirty times a second further off, however fast the pictures come)
     V.glided(q), V.glide(q, dt)   a body left out of some pictures: how fast it went when it was last worked out, and a picture in which it only goes on
     V.each(o, n)           true every n-th picture for this o; the work of many is spread over the pictures by itself
   Whoever leaves pictures out adds up the seconds and works with all of them the next time; what moves in sight goes on by its last speed meanwhile.
   ============================================================ */
V.lean = true;
{
const fr = new THREE.Frustum(), m = new THREE.Matrix4(), s = new THREE.Sphere(); let at = -1, no = 0;
V.inEye = (x, y, z, r) => { if (at !== V.frame) { at = V.frame; fr.setFromProjectionMatrix(m.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse)); } s.center.set(x, y, z); s.radius = r + 2.5; return fr.intersectsSphere(s); };
V.often = (d) => d < 11 ? 1 : d < 18 ? Math.max(1, Math.min(3, Math.round(22 / (S.pace || 16)))) : Math.max(2, Math.min(6, Math.round((d < 27 ? 36 : 48) / (S.pace || 16))));
V.glided = (q) => { const p = q.a.root.position, d = V.t - q.gt; if (d > 0 && d < .25) { q.gx = Math.max(-3, Math.min(3, (p.x - q.g0) / d)); q.gz = Math.max(-3, Math.min(3, (p.z - q.g1) / d)); } else q.gx = q.gz = 0; q.gt = V.t; q.g0 = p.x; q.g1 = p.z; };
V.glide = (q, dt) => { if ((q.gx || q.gz) && q.a.root.visible) { const p = q.a.root.position; p.x += q.gx * dt; p.z += q.gz * dt; } };
V.each = (o, n) => { if (!V.lean || n < 2) return true; if (o._each === undefined) o._each = no++; return (V.frame + o._each) % n === 0; };
}
