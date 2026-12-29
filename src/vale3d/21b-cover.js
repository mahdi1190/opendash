/* ---------- no snow under a roof: what a stall, a shelter or a bandstand of the map keeps dry ----------
   V.roofOf(item) -> { P, x0, x1, z0, z1, top } or null: the outline of its high part, from its own corners, once for each item. The towns tell their own (V.shelter, 21-detail.js, which lays both). */
{
const hull2 = (Q) => { Q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 1e-4) H.pop(); H.push(p); } H.pop(); return H; }; return half(Q).concat(half(Q.reverse())); }, OPEN = /rock|boulder|cliff|tree|hedge|topiary|bush|ladder|swing|stair|bridge|pergola|trellis/, HEAD = 1.12;
V.roofOf = (it) => {
  if (it.roof2 !== undefined) return it.roof2; it.roof2 = null; const b = it.box; if (!b || it.flat || !it.node || OPEN.test(it.model || '') || /^(cross|sea|plant)$/.test(it.kind) || b.max.y - b.min.y < HEAD + .1 || (b.max.x - b.min.x) * (b.max.z - b.min.z) > 90) return null;
  const Q = [], lo = b.min.y + HEAD, p3 = new THREE.Vector3(), n3 = new THREE.Vector3(), nm = new THREE.Matrix3(); let top = 1e9, tree = false;
  it.node.traverse(n => { const g = n.isMesh && !n.isInstancedMesh && n.geometry; if (!g || !g.attributes.position || !g.attributes.normal || n.material && (n.material.transparent || n.material.isShaderMaterial)) return; if (g.userData.crown) { tree = true; return; } nm.getNormalMatrix(n.matrixWorld); const p = g.attributes.position, m = g.attributes.normal, st = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += st) { p3.fromBufferAttribute(p, i).applyMatrix4(n.matrixWorld); if (p3.y < lo) continue; n3.fromBufferAttribute(m, i).applyMatrix3(nm).normalize(); if (Math.abs(n3.y) < .3) continue; Q.push([p3.x, p3.z]); if (n3.y > .5 && p3.y < top) top = p3.y; } });
  if (tree || Q.length < 4 || top > 1e8) return null; const H = hull2(Q); let ar = 0; for (let i = 0; i < H.length; i++) { const a = H[i], c = H[(i + 1) % H.length]; ar += a[0] * c[1] - c[0] * a[1]; } if (H.length < 3 || Math.abs(ar) / 2 < .7) return null;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of H) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return (it.roof2 = { P: H, x0, x1, z0, z1, top });
};
}
