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
