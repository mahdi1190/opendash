/* ============================================================
   THE LANDMARKS' BOXES. A tower, a gate, a church, a length of city wall is for the lens what a house is (92-cam-open.js):
     V.camStands()        lays the boxes of every landmark that stands near (V.stands, spec.cam) with those of the houses, so all are treated alike
   Nothing is named here: whatever is built as a landmark is found by itself.
   ============================================================ */
{
const C = S.cam, own = new Map(), v = new THREE.Vector3();
/* ---------- the boxes ---------- */
const boxesOf = (st) => { const s = st.spec, o = st.o || {}, c = typeof s.cam === 'function' ? s.cam(o) : s.cam; if (c) return c; if (s.id === 'city-wall' || !s.foot || s.feet === 0 || (s.h || 0) <= 2.2) return []; const f = s.foot, B = st.box; if (B && Math.max(f[1] - f[0], f[3] - f[2]) < .35 * Math.max(B.max.x - B.min.x, B.max.z - B.min.z)) return []; /* (a long thing with next to no foot, rails with their wire: nothing the lens could stand in) */ return [[(f[0] + f[1]) / 2, 0, (f[2] + f[3]) / 2, (f[1] - f[0]) / 2, s.h * .8, (f[3] - f[2]) / 2]]; };
function rowsOf(st) {
  const e = st.node.matrixWorld.elements, W = (x, z) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]], s1 = Math.hypot(e[0], e[2]) || 1, y0 = e[13], P = st.o && st.o.P;
  if (st.spec.id === 'city-wall' && P) { const R = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l * 1.15, nz = (b[0] - a[0]) / l * 1.15, t = (a[1] + b[1]) / 2 + .5; R.push({ poly: [W(a[0] + nx, a[2] + nz), W(b[0] + nx, b[2] + nz), W(b[0] - nx, b[2] - nz), W(a[0] - nx, a[2] - nz)], y0: y0 + Math.min(a[3], a[4], b[3], b[4]), y1: y0 + t, top: y0 + t }); } return R; }
  return boxesOf(st).map(([x, a, z, hx, b, hz, ry]) => { const c = Math.cos(ry || 0), n = Math.sin(ry || 0); return { poly: [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, w]) => W(x + u * c + w * n, z - u * n + w * c)), y0: a > .5 ? y0 + a * s1 : Math.min(y0 + a * s1, V.height(W(x, z)[0], W(x, z)[1] / ZS)) /* (what stands on the ground goes down to it, on a slope too) */, y1: y0 + b * s1, top: y0 + b * s1, up: a > .5 }; });
}
V.camStands = () => {
  if (!V.stands) return; const f = U.uFocus.value, r = 34 + C.dist * 1.3, seen = new Set(); for (const st of V.stands) {
    if (!st.box || st.o && st.o.many || !st.node.parent || st.node.userData.noTop && !st.base || st.node.visible === false) continue; const e = st.node.matrixWorld.elements, b = st.box, big = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; if (Math.abs(e[12] + (st.spec.id === 'city-wall' ? (b.min.x + b.max.x) / 2 : 0) - f.x) > r + big || Math.abs(e[14] + (st.spec.id === 'city-wall' ? (b.min.z + b.max.z) / 2 : 0) - f.z) > r + big) continue;
    const id = 'st:' + (st.key || st.node.uuid); seen.add(id); const q = own.get(id), sig = e[12].toFixed(2) + e[13].toFixed(2) + e[14].toFixed(2) + e[0].toFixed(3); if (q && q.st === st && q.sig === sig) continue; const rows = rowsOf(st); own.set(id, { st, sig }); V.camBoxes.remove(id); if (!rows.length) continue;
    v.set((b.min.x + b.max.x) / 2, 0, (b.min.z + b.max.z) / 2).applyMatrix4(st.node.matrixWorld);
    V.camBoxes.add(id, rows, { st, box: [v.x, v.z] });
  }
  for (const id of [...own.keys()]) if (!seen.has(id)) { own.delete(id); V.camBoxes.remove(id); }
};
V.camStandsClear = () => { for (const id of own.keys()) V.camBoxes.remove(id); own.clear(); };
}
