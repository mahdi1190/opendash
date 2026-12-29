/* ============================================================
   WHAT THE PICTURE DOES NOT NEED. Nothing here may change a pixel; it only leaves out work nobody sees.
     1 A shadow falls away from the sun, down to the lowest water. If neither the thing nor any part of that way is in the picture, it is not drawn into the sun's map (V.swept).
     2 A body out of the picture (and its shadow too) keeps its place and its clock, but is not posed, its joints are not counted up and nobody walks through them.
       When it comes back it is posed before that same picture is made.
   V.rest = false: everything as if this file were not here (to compare the two).
   ============================================================ */
{
V.rest = true;
const _cam = new THREE.Frustum(), _sun = new THREE.Frustum(), _m = new THREE.Matrix4(), _d = new THREE.Vector3(0, 1, 0), _e = new THREE.Vector3(), _s = new THREE.Sphere(), O = THREE.Object3D.prototype, WAY = 2; let drawing = false, falls = false;
/** Could the shadow of what lies in this ball be in the picture? (WAY: the map serves the next frame as well, and the lens turns meanwhile) */
const swept = V.swept = (s) => {
  if (!falls) return true; const c = s.center, r = s.radius + WAY, l = (c.y + s.radius - Math.min(c.y - s.radius, 0) + 1) / _d.y; _e.copy(c).addScaledVector(_d, -l);
  for (const p of _cam.planes) if (p.distanceToPoint(c) < -r && p.distanceToPoint(_e) < -r) return false; return true;
};
const inSun = THREE.Frustum.prototype.intersectsObject, _b = new THREE.Sphere();
function casts(o) {
  if (!inSun.call(this, o)) return false; if (!drawing || !V.rest) return true; if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); _b.copy(o.boundingSphere); } else _b.copy(o.geometry.boundingSphere); return swept(_b.applyMatrix4(o.matrixWorld));
}
/** Down a body for the picture alone: what is hidden on it (another coat, a tool put away) is passed by, and hears that it moved when it is shown again. */
function shown(n, force) {
  if (n.matrixAutoUpdate) n.updateMatrix(); if (n.matrixWorldNeedsUpdate || force || n._late === true) { if (n.parent) n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix); else n.matrixWorld.copy(n.matrix); n.matrixWorldNeedsUpdate = false; if (n._late === true) n._late = false; force = true; }
  const L = n.children; for (let i = 0; i < L.length; i++) { const c = L[i]; if (c.visible === false && c.isJoint !== true) { if (force) c._late = true; } else if (c.updateMatrixWorld === O.updateMatrixWorld) shown(c, force); else c.updateMatrixWorld(force); }
}
/** Its own place only: what hangs below waits until it is wanted. */
function lazily(force) {
  const a = this.actor; if (drawing && V.rest && !a._out && force !== true) { const f = a._stale === true; a._stale = false; shown(this, f); return; } if (!a._out || force === true) { O.updateMatrixWorld.call(this, force === true || a._stale === true); a._stale = false; return; }
  if (this.matrixAutoUpdate) this.updateMatrix(); if (this.matrixWorldNeedsUpdate) { if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); else this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false; a._stale = true; }
}
const REACH = 3.2, _q = new THREE.Box3();
/** Just before the picture: who is in it? */
V.stillNow = () => {
  const c = S.camera, h = S.sun.shadow; _cam.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); _sun.setFromProjectionMatrix(_m.multiplyMatrices(h.camera.projectionMatrix, h.camera.matrixWorldInverse)); _d.copy(S.sun.position).sub(S.sun.target.position).normalize(); falls = V.rest && _d.y > .08 && !V.underground;
  const F = h.getFrustum(); if (F.intersectsObject !== casts) F.intersectsObject = casts; drawing = true; const me = V.live && V.live.me;
  if (falls) for (const q of V.world.cells.values()) if (q.visible && !q.box.isEmpty() && !_cam.intersectsBox(_q.copy(q.box).expandByScalar(2.5)) && !swept(q.box.getBoundingSphere(_s))) q.visible = false;
  for (const r of S.actors.children) {
    const a = r.actor; if (!a || a.building) continue; if (r.updateMatrixWorld !== lazily) r.updateMatrixWorld = lazily; let on = !V.rest || a === me; if (!on && r.visible) { _s.center.copy(r.position); _s.center.y += .7; _s.radius = REACH * Math.max(1, r.scale.x); on = _cam.intersectsSphere(_s) || _sun.intersectsSphere(_s) && swept(_s); }
    if (on !== !!a._out) continue; const hip = a.J.hip;
    if (on) { a._out = false; if (a.mesh) a.mesh.layers.mask = a._lay || 1; /* (0: it was still on its way to the card, 89-ready.js, when it left the picture. Put back as 0 it was never seen again) */ if (hip.isJoint) hip.visible = !(V.bareJoint && V.bareJoint(hip)); if (a._miss > 0) { const n = a.s.pose === a._was && a.s.speed > .1 === a._went ? 1 : 5, q = Math.min(.1, a._miss); a._miss = 0; for (let i = n - 1; i >= 0; i--) a.frame(q, V.t - i * q); } }
    else { a._out = true; a._miss = 0; a._was = a.s.pose; a._went = a.s.speed > .1; if (a.mesh) { a._lay = a.mesh.layers.mask; a.mesh.layers.mask = 0; } if (hip.isJoint) hip.visible = false; }
  }
};
V.stillDone = () => { drawing = false; };
/* (somebody carried by a ride, driven by a scene or turning to you is posed all the same: others read their hands) */
const frame0 = Actor.prototype.frame;
Actor.prototype.frame = function (dt, t) {
  if (this.building) { this._still = true; return; } this._still = false; if (!this._out || this.rdM || this._drive || this._turnTo || V.cine || !this.root.visible) return frame0.call(this, dt, t); this._still = true; this._miss += dt; const s = this.s, g = s.ground == null ? V.stand(s.x, s.y) : s.ground; this.gy = this.gy == null || Math.abs(this.gy - g) > 1.2 ? g : lerp(this.gy, g, 1 - Math.exp(-dt * 16));
  let d = s.yaw - (this.yaw == null ? s.yaw : this.yaw); d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw = (this.yaw == null ? s.yaw : this.yaw) + d * (1 - Math.exp(-dt * 11)); this.root.rotation.y = this.yaw; this.root.position.set(s.x, this.gy + (s.lift || 0), s.y * ZS);
};
/** How many bodies there are, and how many rest. */
V.resting = () => { let n = 0, o = 0; for (const r of S.actors.children) if (r.actor) { n++; if (r.actor._out) o++; } return [n, o]; };
}
