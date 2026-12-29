/* ============================================================
   AN ANIMAL IS ONE DRAWING. A bird or a dog is a dozen pieces on its joints (body, neck, head, eyes, wings, legs), and each piece was drawn by itself, twice with its shadow: a few pigeons and a flock of
   sheep were two hundred of the square's seven hundred draws. Here the pieces are sewn into one body whose joints they stay.
     V.sew(root, mat, key)    every mesh of that stuff under root goes into one skinned mesh that hangs on root. The pieces stay in the tree and are moved, hidden and measured as ever, on the layer the lens does not
                         look at (V.PAGED, 22b-pages.js). What is of another stuff, or is hung on later (a hat, a lead), is drawn by itself as before. Gives back the body, or null when there is nothing to sew.
                         key: whoever has the same one has the very same pieces, and one shape does for all of them (their own pieces are shared too and stay as they are).
     V.twin(root)        the same tree once more, with the same shapes: { root, of(node) }
   ============================================================ */
{
const DONE = new Map(), _a = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), ID = new THREE.Matrix4();
/** Where every piece is now; a piece that is hidden, or hangs on something hidden, shrinks to nothing. */
function moved() {
  const B = this.bones, D = this.boneMatrices, I = this.boneInverses, root = this.root9; for (let i = 0; i < B.length; i++) { let on = true; for (let o = B[i]; o && o !== root; o = o.parent) if (!o.visible) { on = false; break; } if (on) _a.multiplyMatrices(B[i].matrixWorld, I[i]).toArray(D, i * 16); else { D.fill(0, i * 16, i * 16 + 16); D[i * 16 + 15] = 1; } }
  if (this.boneTexture !== null) this.boneTexture.needsUpdate = true;
}
const hang = (g, mat, root, bones, inv, cast) => { const m = new THREE.SkinnedMesh(g, mat), k = new THREE.Skeleton(bones, inv); k.root9 = root; k.update = moved; m.castShadow = cast; m.receiveShadow = true; m.name = 'sewn'; m.boundingSphere = g.boundingSphere.clone(); m.boundingSphere.radius *= 1.5; m.boundingBox = new THREE.Box3(); /* (empty: whoever measures the animal measures its pieces, not the pose it was sewn in) */ root.add(m); m.bind(k, ID); return m; };
const wordOf = (g) => Object.keys(g.attributes).sort().map(k => { const a = g.attributes[k]; return k + a.itemSize + (a.normalized ? 'n' : '') + a.array.constructor.name; }).join();
V.sew = (root, mat, key) => {
  mat = mat || mats.actor; root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), L = []; let word = '', nv = 0, ni = 0, cast = false;
  const walk = (o) => { for (const c of o.children) { if (c.isMesh && !c.isSkinnedMesh && !c.isInstancedMesh && !c.isBatchedMesh && c.material === mat && c.layers.mask === 1 && !c.renderOrder && !c.customDepthMaterial && c.geometry.index && c.geometry.attributes.position) { const w = wordOf(c.geometry), rel = new THREE.Matrix4().multiplyMatrices(back, c.matrixWorld), det = rel.determinant(); if (!word) word = w; if (w === word && Math.abs(det) > 1e-12 && L.length < 250) { L.push({ m: c, rel, flip: det < 0 }); nv += c.geometry.attributes.position.count; ni += c.geometry.index.count; if (c.castShadow) cast = true; } } walk(c); } };
  walk(root); if (L.length < 2) return null; const had = key && DONE.get(key); if (had && had.inv.length === L.length) { for (const q of L) q.m.layers.mask = V.PAGED; const s = hang(had.g, mat, root, L.map(q => q.m), had.inv, cast); s.userData.shared = true; return s; } const g = new THREE.BufferGeometry(), A0 = L[0].m.geometry.attributes, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), SI = new Uint8Array(nv * 4), SW = new Uint8Array(nv * 4);
  for (const k in A0) { const a = A0[k], T = new a.array.constructor(nv * a.itemSize); let at = 0; for (const q of L) { const b = q.m.geometry.attributes[k]; T.set(b.array.length === b.count * b.itemSize ? b.array : b.array.subarray(0, b.count * b.itemSize), at * a.itemSize); at += b.count; } g.setAttribute(k, new THREE.BufferAttribute(T, a.itemSize, a.normalized)); }
  const P = g.attributes.position, N = g.attributes.normal; let v0 = 0, i0 = 0; L.forEach((q, j) => {
    const G = q.m.geometry, n = G.attributes.position.count, X = G.index.array, c = G.index.count; _n.getNormalMatrix(q.rel); for (let i = v0; i < v0 + n; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(q.rel); P.setXYZ(i, _v.x, _v.y, _v.z); if (N) { _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); N.setXYZ(i, _v.x, _v.y, _v.z); } SI[i * 4] = j; SW[i * 4] = 255; }
    for (let i = 0; i < c; i += 3) { I[i0 + i] = X[i] + v0; I[i0 + i + 1] = X[i + (q.flip ? 2 : 1)] + v0; I[i0 + i + 2] = X[i + (q.flip ? 1 : 2)] + v0; } v0 += n; i0 += c;
    /* (of the piece itself only its corners are kept, to be touched and measured by) */ if (!key) for (const k in G.attributes) if (k !== 'position') G.deleteAttribute(k); q.m.layers.mask = V.PAGED;
  });
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, true)); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.sewn = 1;   // (89-ready.js: once the card has it, none of its lists is kept)
  const inv = L.map(q => q.rel.clone().invert()), s = hang(g, mat, root, L.map(q => q.m), inv, cast); if (key) { DONE.set(key, { g, inv }); s.userData.shared = true; } return s;
};
V.twin = (root) => {
  const M = new Map(), sewn = [], copy = (o) => { const n = o.isMesh ? new THREE.Mesh(o.geometry, o.material) : new THREE.Group(); M.set(o, n); n.name = o.name; n.position.copy(o.position); n.rotation.order = o.rotation.order; n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); n.visible = o.visible; n.castShadow = o.castShadow; n.receiveShadow = o.receiveShadow; n.renderOrder = o.renderOrder; n.layers.mask = o.layers.mask === V.PAGED ? V.PAGED : 1; Object.assign(n.userData, o.userData); if (o.isMesh) n.userData.shared = true; if (o.rest) n.rest = o.rest.clone(); for (const c of o.children) if (c.isSkinnedMesh) sewn.push([c, n]); else n.add(copy(c)); return n; };
  const r = copy(root); for (const [m, on] of sewn) { const s = hang(m.geometry, m.material, on, m.skeleton.bones.map(b => M.get(b)), m.skeleton.boneInverses, m.castShadow); s.userData.shared = true; M.set(m, s); } return { root: r, of: (o) => M.get(o) };
};
V.parts.push({ name: 'sewn', build() { DONE.clear(); } });
}
