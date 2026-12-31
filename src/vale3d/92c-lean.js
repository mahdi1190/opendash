/* ============================================================
   ONE WALK FOR A PICTURE. three.js goes down the whole scene three times for each picture: for the places of things, for the lens and for the sun, through every group, hidden limb and still
   thing. Here it is gone down once: places are brought up to date where something shows, and the lens and the sun are each handed a flat list of what they may draw. A block of the world
   (70-world.js) keeps its list from picture to picture until something in it changes (00-a-three.js says when).
   Nothing here may change a pixel: what is left out is what three.js would have passed by.
   V.lean = false: three.js walks by itself (to compare the two).
   ============================================================ */
{
V.lean = true; V.sunLane = true; V.pre = -1;
const O = THREE.Object3D.prototype, plain = O.updateMatrixWorld, _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _b = new THREE.Box3(), _c = new THREE.Sphere(), seen = [], sun = [], NONE = [], OWNER = []; let mask = 1, on = false, stamp = 0;
const draws = (n) => n.isMesh === true || n.isLine === true || n.isPoints === true || n.isSprite === true, whole = (n) => n.isLOD === true || n.isGroup === true && n.renderOrder !== 0;   // (whole: three.js goes down it by itself)
/** Its own place, when it or what it hangs on has moved. */
function place(n, force) { if (n.matrixAutoUpdate) n.updateMatrix(); if (!n.matrixWorldNeedsUpdate && !force) return false; if (n.matrixWorldAutoUpdate) { if (n.parent) n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix); else n.matrixWorld.copy(n.matrix); } n.matrixWorldNeedsUpdate = false; return true; }
/** Is it in the picture? (three.js, asked again, takes the answer from here) */
const into = (n) => { if (n.frustumCulled === false || n.intersectsFrustum(_f)) { n._pre = stamp; if (!lane || !V.laneOf(n)) seen.push(n); } };
/* (who draws something and holds something else too: what it holds is on the lists by itself, and three.js, handed the one, must not go down to the others) */
let lane = false; const alone = (L) => { for (let i = 0; i < L.length; i++) { const n = L[i]; if (n.children.length > 0 && draws(n)) { OWNER.push(n, n.children); n.children = NONE; } } }, together = () => { for (let i = 0; i < OWNER.length; i += 2) OWNER[i].children = OWNER[i + 1]; OWNER.length = 0; };
/* what the sun is handed: without those that go the short way (92g-lane.js), but for the one that brings them. */ 
const REST = []; const cast = (L, f) => { if (!lane || !V.sunLane) return L; REST.length = 0; V.laneSunBegin(); for (const n of L) if (!V.laneSun(n)) REST.push(n); const q = V.laneSunGo(f); if (q) REST.push(q); return REST; };
/** May n stand still for this picture? Only when it was not in the last one and lies too far off for its shadow to be missed. */
V.unseen = (n) => { if (!V.lean || !stamp || n._pre === stamp) return false; const e = n.matrixWorld.elements, c = S.camera.position; return (e[12] - c.x) ** 2 + (e[13] - c.y) ** 2 + (e[14] - c.z) ** 2 > 900; };
/** What n and all it holds put into the picture. (way: 0 places and lists, 1 the lists only, 2 the places only) */
function down(n, force, way) {
  if (n.isCell === true && way === 0 && !force) return cell(n);
  if (way !== 1) { if (n.updateMatrixWorld !== plain && n.isCell !== true) { n.updateMatrixWorld(force); if (way === 2 || n.actor && n.actor._out && V.rest) return; way = 1; } else force = place(n, force); }
  const L = n.children, k = L.length;
  if (way !== 2) {
    if (whole(n)) { seen.push(n); sun.push(n); if (way === 1) return; way = 2; }
    else if (draws(n)) { if (n.layers.mask & mask) { into(n); if (n.castShadow) sun.push(n); } }
    else if (n.isLight === true) seen.push(n);
  }
  for (let i = 0; i < k; i++) { const c = L[i]; if (c.visible) down(c, force, way); else if (force) c.matrixWorldNeedsUpdate = true; }   // (hidden: it hears that it moved when it is shown again)
}
/* a block's list: all it shows, those with a way of their own of keeping their place, what is drawn, what is handed over whole */
function write(q, F, n, way) {
  n._root = q; n.layers._root = q; if (!n.visible) return; if (n.updateMatrixWorld !== plain) F.odd.push(n); else F.all.push(n);
  if (way) { if (whole(n)) { F.whole.push(n); way = 0; } else if (draws(n)) { if (n.layers.mask & mask) F.draw.push(n); } else if (n.isLight === true) F.whole.push(n); }
  for (const c of n.children) write(q, F, c, way);
}
function cell(q) {
  if (place(q, false)) { down(q, true, 0); return; } let F = q._flat; if (!F || F.mask !== mask) { F = { mask, all: [], odd: [], draw: [], whole: [] }; for (const c of q.children) write(q, F, c, 1); q._flat = F; if (q.box.isEmpty()) V.sunStale(); else { q.box.getBoundingSphere(_c); V.sunStaleAt(_c.center.x, _c.center.y, _c.center.z, _c.radius); } }
  const A = F.all, D = F.draw; for (let i = 0; i < A.length; i++) { const n = A[i]; if (n.matrixAutoUpdate) n.updateMatrix(); if (n.matrixWorldNeedsUpdate) down(n, false, 2); } for (const n of F.odd) n.updateMatrixWorld(false);
  const near = q.box.isEmpty() || _f.intersectsBox(_b.copy(q.box).expandByScalar(2.5)); for (let i = 0; i < D.length; i++) { const n = D[i]; if (near) into(n); if (n.castShadow) sun.push(n); } for (const n of F.whole) { seen.push(n); sun.push(n); }
}
/* the sun's list in the order of what it is drawn with: every change from one to another costs more than the thing itself, and in the sun's map nobody sees who came first */
const kindOf = (n) => { const c = n.customDepthMaterial, m = n.material; return ((c ? c.id : m && !Array.isArray(m) && (m.alphaTest > 0 || m.alphaToCoverage || m.displacementMap) ? m.id : 0) * 4 + (m && m.side || 0)) * 8 + (n.isBatchedMesh === true ? 1 : n.isInstancedMesh === true ? 2 : n.isSkinnedMesh === true ? 4 : 0); }, byKind = (a, b) => a._kd - b._kd;
V.parts.push({ name: 'lean', build(S) {
  const r = S.r, render = r.render;
  r.render = function (sc, cam) {
    if (!on || !V.lean || sc !== S.scene || cam !== S.camera || !sc.matrixWorldAutoUpdate || sc.overrideMaterial) return render.call(r, sc, cam);
    on = false; stamp++; lane = V.lane && !!V.laneOf; if (lane) V.laneOver(); const was = sc.children, h = S.sun.shadow; seen.length = sun.length = 0; mask = cam.layers.mask; if (cam.parent === null) cam.updateMatrixWorld(); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth);
    const force = place(sc, false); for (let i = 0; i < was.length; i++) { const c = was[i]; if (c.visible) down(c, force, 0); else if (force) c.matrixWorldNeedsUpdate = true; }
    for (const q of sun) q._kd = kindOf(q); sun.sort(byKind); if (lane) { for (const q of V.laneGo(cam)) seen.push(q); } const n = seen.length, m = sun.length, get = h.getFrustum; alone(seen); alone(sun); V.sunList = sun; h.getFrustum = function (i) { const f = get.call(this, i); sc.children = cast(V.casters || sun, f); return f; }; sc.children = seen; sc.matrixWorldAutoUpdate = false; V.pre = stamp;
    try { render.call(r, sc, cam); } finally { V.pre = -1; together(); if (lane) V.laneOver(); REST.length = 0; V.sunList = V.casters = null; sc.children = was; sc.matrixWorldAutoUpdate = true; if (get === Object.getPrototypeOf(h).getFrustum) delete h.getFrustum; else h.getFrustum = get; for (let i = n; i < seen.length; i++) was.push(seen[i]); for (let i = m; i < sun.length; i++) was.push(sun[i]); /* (added while it was drawn) */ seen.length = sun.length = 0; }
  };
} });
/* The sun's map is read by its depth alone, yet three.js lays four bytes of colour beside each of its sixteen million dots: here it is one. (made by us, in three's own way, so that three.js finds it there) */
V.thinMap = () => {
  const r = S.r, h = S.sun.shadow, m = h.map; if (!S.shadowed || !h.mapSize || m && m.texture.format === THREE.RedFormat || r.shadowMap.type !== THREE.PCFShadowMap) return; if (m) { if (m.depthTexture) m.depthTexture.dispose(); m.dispose(); }
  const w = h.mapSize.x, t = h.map = V.sunMap(w); t.texture.name = 'sun.shadowMap'; h.camera.updateProjectionMatrix(); S.shadowed = false;
};
V.sunMap = (w) => {
  const r = S.r, t = new THREE.WebGLRenderTarget(w, w, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), d = t.depthTexture = new THREE.DepthTexture(w, w, THREE.UnsignedIntType); d.format = THREE.DepthFormat; d.compareFunction = r.state.buffers.depth.getReversed() ? THREE.GreaterEqualCompare : THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return t;
};
{ const now = V.stillNow, done = V.stillDone; V.stillNow = () => { now(); on = true; if (V.frame > 2) V.thinMap(); }; V.stillDone = () => { on = false; done(); }; }
}
