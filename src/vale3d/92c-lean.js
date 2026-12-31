/* ============================================================
   ONE WALK FOR A PICTURE. three.js goes down the whole scene three times for each picture: for the places of things, for the lens and for the sun, through every group, hidden limb and still
   thing. Here it is gone down once: places are brought up to date where something shows, and the lens and the sun are each handed a flat list of what they may draw. A block of the world
   (70-world.js) keeps its list from picture to picture until something in it changes (00-a-three.js says when).
   Nothing here may change a pixel: what is left out is what three.js would have passed by.
   V.lean = false: three.js walks by itself (to compare the two).
   ============================================================ */
{
V.lean = true; V.sunLane = true; V.flats = true; V.pre = -1;
const O = THREE.Object3D.prototype, plain = O.updateMatrixWorld, _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _b = new THREE.Box3(), _c = new THREE.Sphere(), seen = [], sun = [], NONE = [], OWNER = []; let mask = 1, on = false, stamp = 0, due = true;
const draws = (n) => n.isMesh === true || n.isLine === true || n.isPoints === true || n.isSprite === true, whole = (n) => n.isLOD === true || n.isGroup === true && n.renderOrder !== 0;   // (whole: three.js goes down it by itself)
/** Its own place, when it or what it hangs on has moved. */
function place(n, force) { if (n.matrixAutoUpdate) n.updateMatrix(); if (!n.matrixWorldNeedsUpdate && !force) return false; if (n.matrixWorldAutoUpdate) { if (n.parent) n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix); else n.matrixWorld.copy(n.matrix); } n.matrixWorldNeedsUpdate = false; return true; }
/** Is it in the picture? (three.js, asked again, takes the answer from here; a surface that is not to be seen is what is left of things drawn elsewhere) */
const put = (n) => { n._pre = stamp; if (n.material.visible === false && V.flats) return; if (!lane || !V.laneOf(n, sure)) seen.push(n); }, into = (n) => { if (n.frustumCulled === false ? !V.few || !empty(n) : n.intersectsFrustum(_f)) put(n); };
/* What is drawn many at once and says of itself that it is always in the picture, is it? None of it is there, or it is a handful and each stands well outside (a few steps to spare: wings, cloth). Once drawn, that is: its
   first picture gets the card ready for it. */
V.few = true; const empty = (n) => {
  const g = n.geometry, many = n.isInstancedMesh === true; if (!many && g.isInstancedBufferGeometry !== true) return false; if (n._once !== true) { n._once = true; return false; } const k = many ? n.count : g.instanceCount; if (k === 0) return true; if (!many || k > 24 || n.material.isShaderMaterial === true || n.onBeforeRender !== O.onBeforeRender) return false;
  if (g.boundingSphere === null) g.computeBoundingSphere(); const c = g.boundingSphere.center, A = n.instanceMatrix.array, W = n.matrixWorld.elements, far = g.boundingSphere.radius * n.matrixWorld.getMaxScaleOnAxis();
  for (let i = 0, j = 0; i < k; i++, j += 16) { const x = A[j] * c.x + A[j + 4] * c.y + A[j + 8] * c.z + A[j + 12], y = A[j + 1] * c.x + A[j + 5] * c.y + A[j + 9] * c.z + A[j + 13], z = A[j + 2] * c.x + A[j + 6] * c.y + A[j + 10] * c.z + A[j + 14], s = Math.sqrt(Math.max(A[j] * A[j] + A[j + 1] * A[j + 1] + A[j + 2] * A[j + 2], A[j + 4] * A[j + 4] + A[j + 5] * A[j + 5] + A[j + 6] * A[j + 6], A[j + 8] * A[j + 8] + A[j + 9] * A[j + 9] + A[j + 10] * A[j + 10])); if (!out(W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14], far * s + 3)) return false; }
  return true;
};
/* (who draws something and holds something else too: what it holds is on the lists by itself, and three.js, handed the one, must not go down to the others) */
let lane = false, sure = false; const alone = (L) => { for (let i = 0; i < L.length; i++) { const n = L[i]; if (n.children.length > 0 && draws(n)) { OWNER.push(n, n.children); n.children = NONE; } } }, together = () => { for (let i = 0; i < OWNER.length; i += 2) OWNER[i].children = OWNER[i + 1]; OWNER.length = 0; };
/* what the sun is handed: without those that go the short way (92g-lane.js), but for the one that brings them. */ 
const REST = []; const cast = (L, f) => { for (const q of L) q._kd = kindOf(q); L.sort(byKind); if (!lane || !V.sunLane) return L; REST.length = 0; V.laneSunBegin(); for (const n of L) if (!V.laneSun(n)) REST.push(n); const q = V.laneSunGo(f); if (q) REST.push(q); return REST; };
/** May n stand still for this picture? Only when it was not in the last one and lies too far off for its shadow to be missed. */
V.unseen = (n) => { if (!V.lean || !stamp || n._pre === stamp) return false; const e = n.matrixWorld.elements, c = S.camera.position; return (e[12] - c.x) ** 2 + (e[13] - c.y) ** 2 + (e[14] - c.z) ** 2 > 900; };
/** What n and all it holds put into the picture. (way: 0 places and lists, 1 the lists only, 2 the places only) */
function down(n, force, way) {
  if (way === 0 && !force && (n.isCell === true || V.flats && n.isGroup === true && level(n))) return cell(n);
  if (way === 0 && !force && n.actor !== undefined && V.flats && n.actor._still === true && glide(n)) return;
  if (way !== 1) { if (n.updateMatrixWorld !== plain && n.isCell !== true) { n.updateMatrixWorld(force); if (way === 2 || n.actor && n.actor._out && V.rest) return; if (n.actor && V.flats && often(n)) return body(n); way = 1; } else force = place(n, force); }
  const L = n.children, k = L.length;
  if (way !== 2) {
    if (whole(n)) { seen.push(n); if (due) sun.push(n); if (way === 1) return; way = 2; }
    else if (draws(n)) { if (n.layers.mask & mask) { into(n); if (due && n.castShadow) sun.push(n); } }
    else if (n.isLight === true) seen.push(n);
  }
  for (let i = 0; i < k; i++) { const c = L[i]; if (c.visible) down(c, force, way); else if (force) c.matrixWorldNeedsUpdate = true; }   // (hidden: it hears that it moved when it is shown again)
}
/* a block's list: all it shows, those with a way of their own of keeping their place, what is drawn, what is handed over whole */
function write(q, F, n, way) {
  n._root = q; n.layers._own = n; n._flat = null; n._wv = n.visible; n._wm = n.layers.mask; if (!n.visible) { F.hid.push(n); return; } if (n.updateMatrixWorld !== plain) F.odd.push(n); else F.all.push(n);
  if (way) { if (whole(n)) { F.whole.push(n); way = 0; } else if (draws(n)) { if (n.layers.mask & mask) F.draw.push(n); } else if (n.isLight === true) F.whole.push(n); }
  for (const c of n.children) write(q, F, c, way);
}
/* Any other group is written down in the same way, unless it is one that people and things come to and go from, somebody's body, or one that keeps changing (_busy: it is gone down as ever for a while). */
const level = (n) => { if (n._level === undefined) { n._level = n !== S.things && n !== S.actors && n.actor === undefined && n.children.length > 0; } return n._level && often(n) && n.renderOrder === 0 && n.updateMatrixWorld === plain && n.actor === undefined; };
/* where the drawn ones of a list are, each a ball: as long as nothing in the list moves the balls stay, and who is out of the picture is passed by with one look at them (NaN: it is asked itself) */
function balls(F) {
  const D = F.draw; if (!F.at) { F.at = new Float64Array(D.length * 4); F.g = new Array(D.length); } F.ok = true; F.age = stamp + 60 + D.length % 8;
  for (let i = 0; i < D.length; i++) { const n = D[i], g = n.geometry; F.g[i] = g; if (n.frustumCulled === false || n.isMesh !== true || n.isInstancedMesh === true || n.isBatchedMesh === true || n.boundingSphere !== undefined || !g) { F.at[i * 4 + 3] = NaN; continue; } if (g.boundingSphere === null) g.computeBoundingSphere(); _c.copy(g.boundingSphere).applyMatrix4(n.matrixWorld); F.at[i * 4] = _c.center.x; F.at[i * 4 + 1] = _c.center.y; F.at[i * 4 + 2] = _c.center.z; F.at[i * 4 + 3] = _c.radius; }
}
const PL = new Float64Array(24), planes = () => { for (let i = 0; i < 6; i++) { const p = _f.planes[i]; PL[i * 4] = p.normal.x; PL[i * 4 + 1] = p.normal.y; PL[i * 4 + 2] = p.normal.z; PL[i * 4 + 3] = p.constant; } }, out = (x, y, z, r) => { for (let i = 0; i < 24; i += 4) if (PL[i] * x + PL[i + 1] * y + PL[i + 2] * z + PL[i + 3] < -r) return true; return false; };
let lists = 0;
/* (one whose list is thrown away again and again is gone down as ever for a while) */
const often = (q) => { if (q._made === undefined) { q._made = 0; q._madeAt = stamp; q._busy = 0; } return q._busy < stamp; }, made = (q) => { if (++q._made > 40) { if (stamp - q._madeAt < 50) q._busy = stamp + 300; q._made = 0; q._madeAt = stamp; } };
const list = (q) => { const F = { mask, all: [], odd: [], draw: [], whole: [], hid: [], at: null, g: null, ok: false, age: 0, calm: 0, no: lists++ }; for (const c of q.children) write(q, F, c, 1); q._root = q; q.layers._own = q; q._wv = q.visible; q._wm = q.layers.mask; if (q._off) q._off.length = 0; else q._off = []; return q._flat = F; };
/** Is the list still true? (whoever was shown or hidden since may be again as it was) */
const holds = (q, F) => { if (!F || F.mask !== mask) return false; const L = q._off; if (L.length) { for (const n of L) if (n._root === q && (n.visible !== n._wv || n.layers.mask !== n._wm)) return false; L.length = 0; } return true; };
const show = (F) => { for (const n of F.draw) { into(n); if (due && n.castShadow) sun.push(n); } for (const n of F.whole) { seen.push(n); if (due) sun.push(n); } };
/** Somebody's body, its joints already in their places: what is drawn of it is known as long as nothing on it is put on, off or away. */
function body(q) { let F = q._flat; if (!holds(q, F)) { F = list(q); made(q); F.slides = F.whole.length === 0 && F.odd.every(n => n.isSkinnedMesh === true); F.stay = true; } if (F.stay) { F.stay = false; for (const n of F.odd) n._stay = false; } F.last = stamp; show(F); }
/** Somebody some way off who only walks on in this picture (92b-still.js poses them in every second or third): what is drawn of them is carried along as it stands, and their joints are counted up when they are posed again. */
const _w0 = new THREE.Matrix4(), _w1 = new THREE.Matrix4();
function glide(q) {
  const F = q._flat, a = q.actor; if (!F || F.slides !== true || F.last !== stamp - 1 || a._out || !V.rest || q._busy >= stamp || !holds(q, F)) return false; _w0.copy(q.matrixWorld); const f = q.matrixWorldNeedsUpdate; if (q.matrixAutoUpdate) q.updateMatrix(); if (f) return false; F.last = stamp; if (!q.matrixWorldNeedsUpdate) { show(F); return true; }
  q.matrixWorld.multiplyMatrices(q.parent.matrixWorld, q.matrix); q.matrixWorldNeedsUpdate = false; a._stale = true; if (Math.abs(_w0.determinant()) < 1e-9) return false; _w1.copy(_w0).invert().premultiply(q.matrixWorld); for (const n of F.draw) n.matrixWorld.premultiply(_w1); if (!F.stay) { F.stay = true; for (const n of F.odd) n._stay = true; } show(F); return true;
}
function cell(q) {
  const gone = place(q, false); let F = q._flat; if (gone && q.isCell === true) { if (F) { F.ok = false; F.calm = 0; } down(q, true, 0); return; }
  const back = q.isCell === true && q._at !== stamp - 1; q._at = stamp; if (back || !holds(q, F)) { if (!back || !holds(q, F)) F = list(q); if (q.isCell !== true) made(q); else if (q.box.isEmpty()) V.sunStale(); else { q.box.getBoundingSphere(_c); V.sunStaleAt(_c.center.x, _c.center.y, _c.center.z, _c.radius); } }
  if (gone) { for (const n of F.all) place(n, true); for (const n of F.odd) n.updateMatrixWorld(true); for (const n of F.hid) n.matrixWorldNeedsUpdate = true; F.ok = false; F.calm = 0; show(F); return; }   // (it goes somewhere with all it holds)
  /* (where nothing has moved for a second or more, it is asked in every other picture only) */
  const A = F.all, D = F.draw; if (F.calm < 90 || (stamp + F.no) % (F.calm < 240 ? 2 : 3) === 0) { let moved = false; for (let i = 0; i < A.length; i++) { const n = A[i]; if (n.matrixAutoUpdate) n.updateMatrix(); if (n.matrixWorldNeedsUpdate) { down(n, false, 2); moved = true; } } for (const n of F.odd) { n.updateMatrixWorld(false); moved = true; } if (moved) { F.ok = false; F.calm = 0; } else F.calm++; }
  const near = q.isCell !== true || q.box.isEmpty() || _f.intersectsBox(_b.copy(q.box).expandByScalar(2.5));
  if (near && F.calm > 2) { sure = F.calm > 90; if (!F.ok || F.age < stamp) balls(F); const B = F.at, G = F.g; for (let i = 0, k = 0; i < D.length; i++, k += 4) { const n = D[i], w = B[k + 3]; if (w !== w || n.geometry !== G[i]) into(n); else if (!out(B[k], B[k + 1], B[k + 2], w)) put(n); if (due && n.castShadow) sun.push(n); } sure = false; }
  else for (let i = 0; i < D.length; i++) { const n = D[i]; if (near) into(n); if (due && n.castShadow) sun.push(n); } for (const n of F.whole) { seen.push(n); if (due) sun.push(n); }
}
/* the sun's list in the order of what it is drawn with: every change from one to another costs more than the thing itself, and in the sun's map nobody sees who came first */
const kindOf = (n) => { const c = n.customDepthMaterial, m = n.material; return ((c ? c.id : m && !Array.isArray(m) && (m.alphaTest > 0 || m.alphaToCoverage || m.displacementMap) ? m.id : 0) * 4 + (m && m.side || 0)) * 8 + (n.isBatchedMesh === true ? 1 : n.isInstancedMesh === true ? 2 : n.isSkinnedMesh === true ? 4 : 0); }, byKind = (a, b) => a._kd - b._kd;
V.parts.push({ name: 'lean', build(S) {
  const r = S.r, render = r.render;
  r.render = function (sc, cam) {
    if (!on || !V.lean || sc !== S.scene || cam !== S.camera || !sc.matrixWorldAutoUpdate || sc.overrideMaterial) return render.call(r, sc, cam);
    on = false; stamp++; lane = V.lane && !!V.laneOf; if (lane) V.laneOver(); const was = sc.children, h = S.sun.shadow; seen.length = sun.length = 0; mask = cam.layers.mask; if (cam.parent === null) cam.updateMatrixWorld(); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth); planes(); due = r.shadowMap.autoUpdate || r.shadowMap.needsUpdate;   // (due: does the sun draw in this picture?)
    const force = place(sc, false); for (let i = 0; i < was.length; i++) { const c = was[i]; if (c.visible) down(c, force, 0); else if (force) c.matrixWorldNeedsUpdate = true; }
    if (lane) { for (const q of V.laneGo(cam)) seen.push(q); } const n = seen.length, m = sun.length, get = h.getFrustum; alone(seen); alone(sun); V.sunList = sun; h.getFrustum = function (i) { const f = get.call(this, i); sc.children = cast(V.casters || sun, f); return f; }; sc.children = seen; sc.matrixWorldAutoUpdate = false; V.pre = stamp;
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
