/* ============================================================
   WHAT three.js LEARNS ONCE. three.js is there once for the page; the vale (00-core.js) is made anew each time the garden opens. So this file stands OUTSIDE the vale's own function
   (server/routes/garden-3d.mjs): were it inside, three.js would hold on to the first garden, with everything in it, for as long as the page is open. It may use nothing but THREE.
     THREE.Object3D.prototype._vale   the vale of now (00-core.js), or null: its list `fresh` is told of every new thing
   ============================================================ */
/* ---------- a thing that has not moved is not worked out again ---------- */
/* Thousands of things stand still. three.js makes each one's matrix, and that of all it holds, anew every frame; here it is made only when its place, turn or size has changed (or it was given to somebody else). */
if (!THREE.Object3D.prototype._still) {
  const O = THREE.Object3D.prototype, make = O.updateMatrix, add = O.add; O._still = true; O._mk = null;
  O.updateMatrix = function () {
    const p = this.position, q = this.quaternion, s = this.scale; let k = this._mk;
    if (k !== null && k[0] === p.x && k[1] === p.y && k[2] === p.z && k[3] === q._x && k[4] === q._y && k[5] === q._z && k[6] === q._w && k[7] === s.x && k[8] === s.y && k[9] === s.z && this.matrixAutoUpdate) return;
    if (k === null) k = this._mk = new Float64Array(10); k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z; make.call(this);
  };
  /* asked only upwards (where is this hand?), three.js counts the whole way up as done: what else hangs there must still hear that it moved */
  const up = O.updateWorldMatrix; O.updateWorldMatrix = function (a, b, f) { const moved = up.call(this, a, b, f); if (moved === true && b !== true) for (const c of this.children) c.matrixWorldNeedsUpdate = true; return moved; };
  O.add = function (...a) { for (const c of a) if (c && c.isObject3D) { c.matrixWorldNeedsUpdate = true; const F = O._vale && O._vale.fresh; if (F) F.push(c); } const r = add.apply(this, a); if (this.isJoint === true) jointed(this); return r; };
  /* A person is one skin over some forty joints. The joints are only for moving it: where nothing hangs on them (a hat, a tool), the picture and the sun's pass them by. */
  const remove = O.remove, bare = (j) => { for (const c of j.children) if (c.isJoint !== true || c.visible) return false; return true; }, jointed = (j) => { while (j && j.isJoint === true) { const v = !bare(j); if (j.visible === v) return; j.visible = v; j = j.parent; } };
  O._bareJoint = bare;
  O.remove = function (...a) { const r = remove.apply(this, a); if (this.isJoint === true) jointed(this); return r; };
}
/* ---------- who has to look again ---------- */
/* What stands in a block of the world (70-world.js) is written down once as a flat list (92c-lean.js) and read from there picture after picture. The list is thrown away (_flat) when something in it
   is shown or hidden, comes or goes, or changes the layer it lies on: each thing knows the block it was written down in (_root). */
if (!THREE.Object3D.prototype._told) {
  const O = THREE.Object3D.prototype, Y = THREE.Layers.prototype, add = O.add, remove = O.remove, again = (o) => { const q = o.isCell === true ? o : o._root; if (q) q._flat = null; }, told = (o) => { const q = o._root; if (q._flat) { if (q._off.length < 200) q._off.push(o); else q._flat = null; } }; O._told = true;   // (_off: who was shown or hidden since. Many are hidden and shown again before the next picture, and then nothing has changed)
  Object.defineProperty(O, 'visible', { configurable: true, get() { return this._vis; }, set(v) { if (this._vis === v) return; this._vis = v; if (this._root) told(this); } });
  Object.defineProperty(Y, 'mask', { configurable: true, get() { return this._msk; }, set(v) { if (this._msk === v) return; this._msk = v; if (this._own && this._own._root) told(this._own); } });
  THREE.Mesh.prototype.intersectsFrustum = function (f) { const v = O._vale; return v && v.pre > 0 && this._pre === v.pre || f.intersectsObject(this); };   // (asked once already for this very picture)
  O.add = function (...a) { const r = add.apply(this, a); again(this); return r; }; O.remove = function (...a) { const r = remove.apply(this, a); again(this); return r; };
}
/* ---------- a ray meets what lies in a page ---------- */
/* What was put in a page (22b-pages.js, V.PAGED: the same number) lies on a layer the lens does not look at. (Written there, inside the vale, it held on to the first garden of the page for good.) */
if (!THREE.Raycaster.prototype._paged) { const R = THREE.Raycaster.prototype; R._paged = 1; for (const k of ['intersectObject', 'intersectObjects']) { const f = R[k]; R[k] = function (...a) { this.layers.mask |= 1 << 30; return f.apply(this, a); }; } }
/* ---------- how big a shape is, read from its bare numbers ---------- */
/* three.js reads every corner through three calls; a landmark's hundred thousand corners took 12 ms of the picture it was first seen in. The same box and ball, without the calls. */
if (!THREE.BufferGeometry.prototype._bare) {
  const G = THREE.BufferGeometry.prototype, box = G.computeBoundingBox, ball = G.computeBoundingSphere; G._bare = true;
  const plain = (g) => { const p = g.attributes.position, m = g.morphAttributes.position; return p && p.isBufferAttribute && !p.isInterleavedBufferAttribute && p.itemSize === 3 && p.array instanceof Float32Array && p.count > 0 && !(m && m.length) ? p : null; };
  G.computeBoundingBox = function () {
    const p = plain(this); if (!p) return box.call(this); const a = p.array; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0, e = p.count * 3; i < e; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (!(x1 - x0 + y1 - y0 + z1 - z0 < Infinity)) return box.call(this); if (this.boundingBox === null) this.boundingBox = new THREE.Box3(); this.boundingBox.min.set(x0, y0, z0); this.boundingBox.max.set(x1, y1, z1);
  };
  G.computeBoundingSphere = function () {
    const p = plain(this); if (!p) return ball.call(this); const a = p.array, had = this.boundingBox; this.boundingBox = null; this.computeBoundingBox(); const b = this.boundingBox; this.boundingBox = had; if (!b) return ball.call(this);
    const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2; let r = 0; for (let i = 0, e = p.count * 3; i < e; i += 3) { const x = a[i] - cx, y = a[i + 1] - cy, z = a[i + 2] - cz, d = x * x + y * y + z * z; if (d > r) r = d; }
    if (this.boundingSphere === null) this.boundingSphere = new THREE.Sphere(); this.boundingSphere.center.set(cx, cy, cz); this.boundingSphere.radius = Math.sqrt(r);
  };
}
