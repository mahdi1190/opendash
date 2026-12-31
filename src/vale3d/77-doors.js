/* ============================================================
   DOORS, and everything else on a hinge or a slide. A model builds its door as it always did; while it is being built the leaf is
   noticed, taken out of the building's one mesh and hung on its own hinge, with a lit room behind it.
     V.doors['ld-mill']                     {at [x, z], n [x, z], yaw, w, h, y, kind, a (how far open), want}   (a second one: 'ld-mill:2')
     V.openDoor(d, how, {soft}) V.shutDoor(d, {slam}) V.rattle(d)
     V.goIn(d, {then, hold}) / V.comeOut(d, {to})  the whole of going in and coming out, with the camera (hold(): true while what is behind the door is not there yet)         V.peekIn(d, then)  a shop: open, light, bell
     k.part('lid', {x, y, z, axis: 'x', open: -1.2}, k => ...)  in a model: any part that moves (lid, drawer, curtain, gate, handle, bell)
     V.mover('decor:uid', 'lid')            that part, worked with the same openDoor / shutDoor
   ============================================================ */
V.doors = {}; V.movers = new Map();
{
const D0 = Kit.prototype.door, G0 = Kit.prototype.group, B0 = Kit.prototype.box, S0 = Kit.prototype.slab, pcs = k => k.pc ? k.pc.length : 0;
/* a cut: the pieces p0..p1, where they were before the model was bent, and the frame they hang in */
const note = (k, q) => V.asOne(k, () => noteIn(k, q));
function noteIn(k, q) { const v0 = k.pc[q.p0], v1 = q.p1 < k.pc.length ? k.pc[q.p1] : k.P.length / 3; if (!(v1 > v0)) return; q.v0 = v0; q.v1 = v1; q.old = Float32Array.from(k.P.slice(v0 * 3, v1 * 3)); (k.cuts || (k.cuts = [])).push(q); }
Kit.prototype.door = function (w, h, c, o) { const p0 = pcs(this), M = this.m.clone().multiply(this._mat(o || {})); D0.call(this, w, h, c, o); const p1 = pcs(this); if (p1 - p0 > 5) note(this, { name: 'leaf', p0: p0 + 3, p1: p1 - 1, M, w, h, z: .02, pz: .035, ajar: 0 }); return this; };
const shutVillage = (k) => { const q = k._vd; k._vd = null; q.p1 = pcs(k); note(k, q); };
Kit.prototype.slab = function (pts, d, c, o) { if (d === .05 && o && o.bevel === .008 && o.z === .06) { let w = 0, h = 0, lo = 1e9; for (const p of pts) { w = Math.max(w, Math.abs(p[0]) * 2); h = Math.max(h, p[1]); if (Math.abs(p[0]) > w * .49) lo = p[1] > .1 ? p[1] : lo; } this._vd = { name: 'leaf', p0: pcs(this), M: this.m.clone(), w, h, z: .06, pz: .078, ajar: 0, pts, depth: this.stack.length }; } return S0.call(this, pts, d, c, o); };
Kit.prototype.box = function (w, h, d, c, o) { if (o) { if (this._vd && d === .34 && o.z === .2 && o.y === -.03) shutVillage(this); if (h === .12 && d === .16 && o.r === .025 && o.z === .03) { B0.call(this, w, h, d, c, o); this._lint = pcs(this); this._lintY = o.y; return this; } } return B0.call(this, w, h, d, c, o); };
let making = '';                                                             // which model is being built
/* Doors built by hand, by the group they are made in: at {the group's own x, z, ry ...}; its width and height, which side it hangs on, how far it stands open. own: the group is centred on the door. */
const BY_HAND = VB.byHand = { 'ld-barn': [{ at: { x: -.76 }, w: .75, h: 1.34 }, { at: { x: .76 }, w: .75, h: 1.34, right: 1, ajar: .95 }], 'ld-tower': [{ at: { x: -.33, ry: -.5 }, w: .62, h: .92, ajar: .5 }], 'ld-treehouse': [{ at: { x: .1, ry: -.35 }, w: .41, h: .7, ajar: .35 }], 'lake-hall': [{ at: { x: -.39, z: .05 }, w: .39, h: .92, pz: .016 }, { at: { x: .39, z: .05 }, w: .39, h: .92, pz: .016, right: 1 }], 'ld-hut': [{ at: { x: .235, y: .01 }, w: .46, h: .44, right: 1 }, { at: { x: .24, ry: 2.4 }, w: .46, h: .4, right: 1, ajar: 2.4 }], 'ld-icehouse': [{ at: { z: .2 }, only: 1, own: 1, w: .62, h: .92, z: 0, pz: .13 }], 'ld-boathouse': [{ at: { x: -.7, ry: .35 }, w: .56, h: 1.0, ajar: Math.PI - .35 }, { at: { x: .7, ry: -.6 }, w: .56, h: 1.0, right: 1, ajar: Math.PI - .6 }] };
const byHand = (o) => { const L = BY_HAND[making]; if (!L || !o) return null; for (const q of L) { let ok = !q.only || Object.keys(o).length === 1; for (const n in q.at) if (!(Math.abs((o[n] || 0) - q.at[n]) < 1e-6)) ok = false; if (ok) return q; } return null; };
/** For a model whose door is a group of loose pieces: V.leafIn('ld-hut', {at: {x: .24, ry: -2.4}, w, h, right, ajar}). */
V.leafIn = (id, q) => { (BY_HAND[id] || (BY_HAND[id] = [])).push(q); };
Kit.prototype.group = function (o, fn) {
  const wild = this._lint && this._lint === pcs(this) && o && o.z === .03 && o.x < 0 && 'ry' in o && Object.keys(o).length === 3, hand = !wild && making ? byHand(o) : null, M = wild || hand ? this.m.clone() : null, p0 = pcs(this); this._lint = 0;
  G0.call(this, o, (k) => { fn(k); if (k._vd && k._vd.depth === k.stack.length) shutVillage(k); }); if (wild) note(this, { name: 'leaf', p0, p1: pcs(this), M, w: -o.x * 2, h: this._lintY || .8, z: .03, pz: .014, ajar: -o.ry });
  if (hand && !(this.cuts || []).some(q => q.hand === hand)) { const w = hand.w; M.multiply(this._mat(hand.own ? o : { x: o.x + (hand.right ? -w / 2 : w / 2), y: o.y, z: o.z })); note(this, { name: 'leaf', hand, p0, p1: pcs(this), M, w, h: hand.h, z: hand.z || 0, pz: hand.pz == null ? -.028 : hand.pz, ajar: hand.ajar || 0, right: hand.right }); } return this;
};
/** What fn builds moves by itself: o {x, y, z, rx, ry, rz} its hinge (or where it slides from), axis 'x' | 'y' | 'z' | 'slide', open (radians; along its own z for a slide). */
Kit.prototype.part = function (name, o, fn) { o = o || {}; const p0 = pcs(this), M = this.m.clone().multiply(this._mat(o)); this.group(o, fn); if (pcs(this) > p0) note(this, { name, p0, p1: pcs(this), M, axis: o.axis || 'y', open: o.open == null ? -1.4 : o.open, part: 1 }); return this; };
/* ---------- taking the parts out ---------- */
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Mx = new THREE.Matrix4(), Mi = new THREE.Matrix4(), Mg = new THREE.Matrix4();
/** Take the noted parts out of kit k: [{name, geo, pos, quat, w, h, ...}]. What is left builds as before. */
function cutOut(k) {
  if (!k.cuts) return null; const gone = new Uint8Array(k.I.length), out = []; for (const q of k.cuts) {
    const ids = Array.from({ length: q.p1 - q.p0 }, (_, i) => q.p0 + i), P = [], N = [], C = [], G = [], I = [], F = [], hx = (q.right ? .5 : -.5) * q.w; let sx = 1, sy = 1;
    { X.setFromMatrixColumn(q.M, 0); Y.setFromMatrixColumn(q.M, 1); sx = X.length(); sy = Y.length(); X.normalize(); Y.normalize(); // where the hinge went when the house was bent: the corners nearest to its foot and its head tell
      const at = (x, y, out) => { A.set(x, y, q.part ? 0 : q.z).applyMatrix4(q.M); let bd = 1e9, bi = 0; for (let i = 0; i < q.old.length; i += 3) { const d = (q.old[i] - A.x) ** 2 + (q.old[i + 1] - A.y) ** 2 + (q.old[i + 2] - A.z) ** 2; if (d < bd) { bd = d; bi = i; } } const v = q.v0 * 3 + bi; return out.set(A.x + k.P[v] - q.old[bi], A.y + k.P[v + 1] - q.old[bi + 1], A.z + k.P[v + 2] - q.old[bi + 2]); };
      if (q.part) at(0, 0, B); else { const top = at(hx, q.h * .75, new THREE.Vector3()); at(hx, 0, B); Y.copy(top).sub(B).normalize(); } }
    Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z).normalize(); Mx.makeBasis(X, Y, Z).setPosition(B); Mi.copy(Mx); if (q.ajar) Mi.multiply(Mg.makeRotationY(q.right ? q.ajar : -q.ajar)); Mi.invert(); const e = Mi.elements;
    for (const i of ids) { const v0 = k.pc[i], v1 = i + 1 < k.pc.length ? k.pc[i + 1] : k.P.length / 3, i0 = k.pi[i], i1 = i + 1 < k.pi.length ? k.pi[i + 1] : k.I.length, b = P.length / 3 - v0; for (let j = v0; j < v1; j++) { const x = k.P[j * 3], y = k.P[j * 3 + 1], z = k.P[j * 3 + 2], a = k.N[j * 3], c = k.N[j * 3 + 1], d = k.N[j * 3 + 2]; P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); N.push(e[0] * a + e[4] * c + e[8] * d, e[1] * a + e[5] * c + e[9] * d, e[2] * a + e[6] * c + e[10] * d); C.push(k.C[j * 3], k.C[j * 3 + 1], k.C[j * 3 + 2]); G.push(k.G[j]); if (k.S4) F.push(k.S4[j * 4] || 0, k.S4[j * 4 + 1] || 0, k.S4[j * 4 + 2] || 0, k.S4[j * 4 + 3] || 0); } for (let j = i0; j < i1; j++) if (!gone[j]) { I.push(k.I[j] + b); gone[j] = 1; } }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['glow', G, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); if (F.length) g.setAttribute('srf', new THREE.BufferAttribute(Int16Array.from(F, v => clamp(v, -32767, 32767)), 4, true)); g.setIndex(I); g.computeBoundingSphere();
    out.push({ name: q.name, geo: g, pos: B.clone(), quat: new THREE.Quaternion().setFromRotationMatrix(Mx), w: q.w * sx, h: q.h * sy, pz: (q.pz - q.z) * sx, pts: q.pts && q.pts.map(p => [p[0] * sx, p[1] * sy]), ajar: q.ajar || 0, axis: q.axis || 'y', open: q.open, part: q.part, right: q.right, noRoom: q.noRoom });
  } k.I = k.I.filter((_, i) => !gone[i]); k.cuts = null; return out;
}
VB.cutOut = cutOut; Promise.resolve().then(() => { VB.Door = Door; });
/** A kit with parts, made and hung: {g, parts: {lid: door}}. */
VB.hang = (key, fn, mat) => { const k = new Kit(key); fn(k); const C = cutOut(k) || [], g = new THREE.Group(), parts = {}; g.add(V.mesh(k, mat)); for (const c of C) { const d = parts[c.name] = new Door(c, null); g.add(d.node); } return { g, parts, settle() { g.updateMatrixWorld(true); for (const n in parts) parts[n].settle(); }, away() { if (g.parent) g.parent.remove(g); for (const n in parts) parts[n].gone = true; g.traverse(n => { if (n.geometry && !n.userData.shared) n.geometry.dispose(); }); } }; };

/* ---------- the room behind: not built, only drawn, but with depth: walls, boards, a lamp and a hearth that shift as you move ---------- */
const ROOM = { cosy: ['#ffd9a0', '#7d5638', '#b99a72'], cold: ['#a9c4e0', '#4a5660', '#7f8c94'], hall: ['#ffe2ae', '#6a4433', '#a35b45'], red: ['#ff7a4a', '#3f2620', '#6b3a2a'] };
function roomMat(d) { const R = ROOM[d.room] || ROOM.cosy; return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uS: { value: new THREE.Vector3(d.w, d.h, 1.7) }, uL: { value: new THREE.Color(R[0]) }, uF: { value: new THREE.Color(R[1]) }, uW: { value: new THREE.Color(R[2]) }, uOn: { value: 0 }, uNight: U.uNight, uTime: U.uTime }, vertexShader: 'varying vec3 vP, vD; void main(){ vP = position; vec3 c = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; vD = position - c; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 vP, vD; uniform vec3 uS, uL, uF, uW; uniform float uOn, uNight, uTime; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){ vec3 lo = vec3(-uS.x * .9, -.02, -uS.z), hi = vec3(uS.x * .9, uS.y * 1.3, 0.), d = normalize(vD), p = vec3(vP.xy, 0.); vec3 t3 = (mix(lo, hi, step(0., d)) - p) / (d + 1e-5); float t = min(t3.x, min(t3.y, t3.z)); vec3 q = p + d * max(t, 0.), n; vec3 c;
    if (t == t3.y && d.y < 0.) { n = vec3(0, 1, 0); float b = floor(q.x * 9.); c = uF * (.75 + .4 * hs(vec2(b, 3.))) * (1. - .5 * step(.93, fract(q.x * 9.))); float r = length((q.xz - vec2(0., -uS.z * .55)) * vec2(1. / (uS.x * .75), 2.2)); c = mix(c, vec3(.26, .07, .06) * (1. + .9 * step(.72, r)), step(r, .9)); }
    else if (t == t3.y) { n = vec3(0, -1, 0); c = uF * (.5 + .4 * step(.7, fract(q.z * 3.5))); }
    else if (t == t3.z) { n = vec3(0, 0, 1); vec2 u = vec2(q.x / uS.x, q.y / uS.y); c = uW * (.9 + .12 * step(.5, fract(u.x * 7.))); c = mix(c, uF * .8, step(u.y, .34)); vec2 m = abs(u - vec2(-.34, .66)); c = mix(c, uF * .45, step(max(m.x * 1.4, m.y), .15)); c = mix(c, vec3(.32, .42, .36), step(max(m.x * 1.4, m.y), .115)); vec2 f = u - vec2(.32, .0); float ar = step(abs(f.x), .22) * step(f.y, .34); c = mix(c, vec3(.05, .025, .02), ar); float fl = (sin(uTime * 9. + f.x * 22.) * .5 + sin(uTime * 13.) * .3) * .04; c += ar * vec3(4.2, 1.5, .35) * smoothstep(.24 + fl, 0., length(f * vec2(1.3, 1.))); }
    else { n = vec3(-sign(d.x), 0, 0); c = uW * .62; float sh = step(.93, fract(q.y / uS.y * 3.4)); c = mix(c, uF * .6, sh); float k = floor(q.z * 11.), hh = hs(vec2(k, floor(q.y / uS.y * 3.4))); c = mix(c, vec3(.5 * hh + .15, .2, .16 + .2 * (1. - hh)), step(fract(q.y / uS.y * 3.4), .2 + .45 * hh) * step(.25, hh) * (1. - sh)); }
    vec3 L = vec3(0., uS.y * 1.05, -uS.z * .6), v = L - q; float a = 1. / (.55 + dot(v, v) * 1.5), l = (.28 + .9 * max(0., dot(n, normalize(v)))) * a; vec3 col = c * uL * (.05 + l * .95) * mix(1., 1.35, uNight); vec2 bl = (p + d * ((L.z - p.z) / min(d.z, -1e-4))).xy - L.xy; if (t * -d.z > uS.z * .6) col += uL * 2.4 * smoothstep(.085, .03, length(bl)) + uL * .25 * smoothstep(.5, 0., length(bl)); gl_FragColor = vec4(col * uOn, 1.); }` }); }

/** What is drawn behind an open leaf asks the card for a program of its own: once for each picture, before the first door opens (66b-inside-ahead.js). */
let askedFor = null; V.behindSoon = () => { if (!S.r || askedFor === S.r || !V.readySoon) return; askedFor = S.r; V.readySoon(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), roomMat({ w: 1, h: 1 }))); };
/* ---------- a door ---------- */
const active = new Set(), wv = new THREE.Vector3(), wq = new THREE.Quaternion(), ax = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }, qq = new THREE.Quaternion();
class Door {
  constructor(c, it) { this.c = c; this.item = it; this.name = c.name; this.w = c.w; this.h = c.h; this.sg = c.right ? 1 : -1; this.a = this.rest = this.want = c.ajar; this.v = 0; this.rt = 0; this.kind = c.name === 'leaf' ? 'door' : c.name; this.max = c.part ? Math.abs(c.open) : c.max || Math.max(1.85, c.ajar); const n = this.node = new THREE.Mesh(c.geo, mats.solid); n.castShadow = n.receiveShadow = true; n.position.copy(c.pos); n.quaternion.copy(c.quat); this.turn(); }
  /** Where it is, once its building stands in the world. */
  settle() { const n = this.node; n.updateMatrix(); n.updateWorldMatrix(true, false); n.parent.getWorldQuaternion(wq).multiply(this.c.quat); wv.set(0, 0, 1).applyQuaternion(wq); const l = Math.hypot(wv.x, wv.z) || 1; this.n = [wv.x / l, wv.z / l]; this.yaw = Math.atan2(wv.x, wv.z); wv.set((this.c.right ? -1 : 1) * this.w / 2, 0, 0).applyQuaternion(this.c.quat).add(this.c.pos); n.parent.localToWorld(wv); this.at = [wv.x, wv.z]; this.y = wv.y; this.knob = [this.at[0] + this.n[1] * this.w * .3 * -this.sg, this.at[1] - this.n[0] * this.w * .3 * -this.sg]; }
  turn() { const c = this.c, n = this.node; if (c.axis === 'slide') { wv.set(0, 0, this.a * Math.sign(c.open || 1)).applyQuaternion(c.quat); n.position.copy(c.pos).add(wv); } else n.quaternion.copy(c.quat).multiply(qq.setFromAxisAngle(ax[c.axis] || ax.y, this.a * (c.part ? Math.sign(c.open || -1) : c.inw ? -this.sg : this.sg))); n.updateMatrix(); n.matrixWorldNeedsUpdate = true; if (n.parent && n.parent.parent) n.updateWorldMatrix(false, false); if (this.panel) { this.panel.visible = this.a > .015; this.panel.material.uniforms.uOn.value = Math.min(1, .25 + this.a * 1.1) * (this.dark ? .12 : 1); } }
  behind() { if (this.panel || this.c.part || this.c.noRoom) return; const c = this.c, w = this.w, h = this.h, s = new THREE.Shape((c.pts || [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]).map(p => new THREE.Vector2(p[0] * .985, p[1] * .985))), g = new THREE.ShapeGeometry(s, 8), p = this.panel = new THREE.Mesh(g, roomMat(this)); wv.set((c.right ? -1 : 1) * w / 2, 0, c.pz).applyQuaternion(c.quat); p.position.copy(c.pos).add(wv); p.quaternion.copy(c.quat); this.node.parent.add(p); p.updateMatrix(); p.matrixAutoUpdate = false; p.updateWorldMatrix(true, false); }
  frame(dt, t) {
    if (this.rt > 0) { this.rt -= dt; this.a = this.rest + Math.abs(Math.sin(t * 34)) * .045 * Math.min(1, this.rt * 4); if (this.rt <= 0) this.a = this.rest; this.turn(); return this.rt > 0; }
    const d = this.want - this.a, k = this.k || 34, c = this.dmp || (this.want > this.a ? 7.5 : 6); this.v += (d * k - this.v * c) * dt; if (this.gust) this.v += this.gust * dt; this.a += this.v * dt; if (this.a <= 0 && this.want < .02) { const hit = -this.v; this.a = 0; this.v = hit > .5 ? hit * .22 : 0; if (hit > .9) this.bang(Math.min(1, hit / 4)); } if (this.a > this.max * 1.07) { this.a = this.max * 1.07; this.v *= -.2; } this.turn(); if (this.spill) { this.spill.a = .55 * Math.min(1, this.a) * (.35 + .65 * U.uNight.value); this.spill.life = this.spill.max; if (U.uNight.value > .25 && this.a > .1) V.flare(this.at[0] + this.n[0] * .4, this.y + this.h * .6, this.at[1] + this.n[1] * .4, '#ffb060', 2.6 * Math.min(1, this.a) * U.uNight.value, 4.5); }
    if (Math.abs(this.v) < .01 && Math.abs(this.want - this.a) < .004) { this.a = this.want; this.v = 0; this.turn(); if (this.a <= .015 && this.spill) { this.spill.life = 0; this.spill = null; } return this.a > .1 && !this.c.part && this.want !== this.rest; } return true;
  }
  bang(p) { if (this.c.part && this.kind !== 'gate') { V.sfx('place', this.at[0], this.at[1]); return; } V.sfx(p > .5 ? 'place' : 'door', this.at[0], this.at[1]); V.fx('dust', { x: this.at[0] + this.n[0] * .1, y: this.y + .05, z: this.at[1] + this.n[1] * .1, n: 4 + p * 7 | 0, w: this.w, out: .5, size: .07 }); if (p > .55) V.fx('dust', { x: this.at[0] + this.n[0] * .12, y: this.y + this.h, z: this.at[1] + this.n[1] * .12, n: 5, w: this.w, up: .05, out: .15, size: .05 }); if (VB.isNear(this.at[0], this.at[1], 7)) V.shake(.012 + p * .02, .22); }
}
const live = d => typeof d === 'string' ? V.doors[d] : d;
const pair = (d) => d.id && V.doors[d.id + ':2'] && Math.hypot(V.doors[d.id + ':2'].at[0] - d.at[0], V.doors[d.id + ':2'].at[1] - d.at[1]) < 1.2 ? V.doors[d.id + ':2'] : null;
V.openDoor = (d, how, o) => { d = live(d); if (!d) return; o = o || {}; const p2 = pair(d); if (p2) V.openDoor(p2, how, { quiet: 1, soft: o.soft }); d.behind(); d.want = Math.max(d.rest, Math.min(d.max, how == null ? d.max * .92 : how)); d.k = o.soft ? 9 : 26; d.dmp = o.soft ? 5 : 7.5; d.rt = 0; if (!d.spill && !d.c.part && !d.c.noRoom && !d.dark && !VB.quiet) d.spill = V.mark('light', { x: d.at[0] + d.n[0] * 1.05, z: d.at[1] + d.n[1] * 1.05, size: 1.1, ry: d.yaw, c: '#ffb765', a: 0, life: 2 }); active.add(d); if (d.a < .1 && !o.quiet) { V.sfx(d.kind === 'gate' ? 'gate' : 'door', d.at[0], d.at[1]); V.fx('dust', { x: d.at[0] + d.n[0] * .1, y: d.y + .04, z: d.at[1] + d.n[1] * .1, n: 4, w: d.w, size: .05, a: .7 }); } };
V.shutDoor = (d, o) => { d = live(d); if (!d) return; o = o || {}; const p2 = pair(d); if (p2) V.shutDoor(p2, o); d.want = o.to != null ? o.to : d.rest && !o.slam ? d.rest : 0; d.gust = 0; d.k = o.slam ? 60 : o.soft ? 8 : 24; d.dmp = o.slam ? 3 : o.soft ? 5 : 4.6; active.add(d); };
/** At once, unseen. */
V.setDoor = (d, a) => { d = live(d); if (!d) return; d.behind(); d.a = d.want = a; d.v = 0; d.turn(); active.add(d); };
V.rattle = (d) => { d = live(d); if (!d) return; d.rt = .55; active.add(d); V.sfx('gate', d.at[0], d.at[1]); V.fx('dust', { x: d.at[0] + d.n[0] * .1, y: d.y + d.h * .9, z: d.at[1] + d.n[1] * .1, n: 4, w: d.w, up: 0, size: .04 }); };
V.mover = (key, name) => (V.movers.get(key) || []).find(d => d.name === name) || null;
/** The door nearest a point (cells) within r, if there is one. */
V.doorNear = (x, y, r) => { let b = null, bd = r || 1.6; for (const k in V.doors) { const d = V.doors[k], q = Math.hypot(d.at[0] - x, d.at[1] - y * ZS); if (q < bd) { bd = q; b = d; } } return b; };
VB.frames.push(function doors(dt, t) { for (const d of active) if (d.gone || !d.frame(dt, t)) active.delete(d); });

/* ---------- into the world: the leaves leave the mesh as each building is made ---------- */
const make0 = V.make; let taking = null, build0 = build, place0 = placeItem, drop0 = dropItem;
V.slicing9 = (L, id, o) => { const was = making; making = id; try { return V.sliceMake(L, id, o); } finally { making = was; } };
V.make = function (id, o, whole) { const was = making, L = V.slicing; making = id; let k; try { if (L && L.first && !whole && !V.sliceWhole.has(id)) { L.first = 0; k = V.sliceMake(L, id, o); } else k = make0(id, o); if (whole) return k; } finally { making = was; } if (taking) { const cuts = cutOut(k); if (cuts) taking.push(...cuts); } return k; };
build = function (id, o, mat) { const was = taking, Z = V.slicing; taking = Z && Z.mid && Z.cuts || []; let q, C; try { q = build0(id, o, mat); } finally { C = taking; if (Z) Z.cuts = Z.mid ? C : null; taking = was; } if (C.length) { q.g.userData.parts = C.map(c => { const d = new Door(c, null); q.g.add(d.node); d.model = id; d.room = /hall|museum|chapel/.test(id) ? 'hall' : /ice|sunk|tower/.test(id) ? 'cold' : /smoke|bothy/.test(id) ? 'red' : 'cosy'; return d; }); if (!(o && o.roof)) q.g.scale.y = grown(C); } return q; };
/** How much taller a building is made so that a grown person fits under its door. (One built to a set roof height is left alone.) */
function grown(C) { let h = 9; for (const c of C) if (c.name === 'leaf' && c.pos.y < .5) h = Math.min(h, c.h); return h < 1.18 ? clamp(1.18 / h, 1, 1.32) : 1; }
placeItem = function (key, kind, id, node, x, y, o) { const it = place0(key, kind, id, node, x, y, o), L = node.userData.parts; if (L) { let n = 0; V.movers.set(key, L); for (const d of L) { d.item = it; d.key = key; d.settle(); if (d.rest) { d.behind(); d.turn(); } if (d.name === 'leaf' || d.name === 'gate') { d.id = n++ ? id + ':' + n : id; V.doors[d.id] = d; } } } return it; };
VB.unhinge = (key) => { const L = V.movers.get(key); if (L) { for (const d of L) { d.gone = true; if (d.spill) d.spill.life = 0; if (d.panel) d.panel.material.dispose(); if (V.doors[d.id] === d) delete V.doors[d.id]; } V.movers.delete(key); } };
/** A building whose door is a live part of its own (55-ways.js) opens it the same way as the rest: its leaves, its room behind, and the springs from here. */
const NOTHING = () => { const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color']) g.setAttribute(n, new THREE.Float32BufferAttribute([], 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0); return g; };   /* (named lists, all empty: without them the card makes a program of its own, a second long, to draw nothing) */
class Leaves extends Door {
  constructor(p, it, key, id) { super({ name: 'leaf', geo: NOTHING(), pos: p.node.position.clone(), quat: new THREE.Quaternion(), w: 1, h: 1, ajar: 0, axis: 'y' }, it); this.p = p; this.key = key; this.id = id; this.max = 1.95; const N = p.node; N.traverse(n => { n.matrixAutoUpdate = true; }); N.updateWorldMatrix(true, true); const b = new THREE.Box3(), q = new THREE.Box3(), m = new THREE.Matrix4(), inv = new THREE.Matrix4().copy(N.matrixWorld).invert();
    N.traverse(n => { if (!n.isMesh) return; if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); b.union(q.copy(n.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, n.matrixWorld))); }); this.w = b.max.x - b.min.x; this.h = b.max.y; N.getWorldQuaternion(wq); wv.set(0, 0, 1).applyQuaternion(wq); const l = Math.hypot(wv.x, wv.z) || 1; this.n = [wv.x / l, wv.z / l]; this.yaw = Math.atan2(wv.x, wv.z); wv.set((b.min.x + b.max.x) / 2, 0, 0); N.localToWorld(wv); this.at = [wv.x, wv.z]; this.y = wv.y; this.knob = [this.at[0] + this.n[1] * this.w * .3, this.at[1] - this.n[0] * this.w * .3]; }
  turn() { if (this.p) this.p.use(clamp(this.a / this.max, 0, 1), this.p.node, V.t); }
  behind() {}
}
const place1 = placeItem; placeItem = function (key, kind, id, node, x, y, o) { const it = place1(key, kind, id, node, x, y, o), p = key.startsWith('prop:') && !V.movers.has(key) && (it.parts || []).find(q => q.name === 'door' && q.hold && q.use); if (p) { const d = new Leaves(p, it, key, id); V.movers.set(key, [d]); V.doors[id] = d; } return it; };
dropItem = function (key) { VB.unhinge(key); drop0(key); };

/* ---------- going in and coming out ---------- */
/** For somewhere to go in that has no door of its own (a hollow tree, a cave, steps down): the same moment without a leaf. */
V.wayIn = (x, y, o) => Object.assign({ way: true, at: [x, y * ZS - .35], n: [0, 1], yaw: 0, y: V.height(x, y), w: .6, h: .8, a: 0 }, o);
const cell = (d, f, s) => [d.at[0] + d.n[0] * f + d.n[1] * (s || 0), (d.at[1] + d.n[1] * f - d.n[0] * (s || 0)) / ZS];
VB.cell = cell;
/** The camera's own angles for looking at a door from a little to one side. */
const shotAt = (d, dist, pitch, off, h) => ({ x: d.at[0] + d.n[0] * .3, z: d.at[1] + d.n[1] * .3, h: d.y + (h || .62), yaw: d.yaw + (off || 0), pitch, dist });
V.goIn = (d, o) => {
  o = o || {}; const me = LV.me; VB.inside = null; const done = () => { VB.going = false; const go = () => { V.drive('me', null); if (me) me._pose = null; if (d && !d.way) { V.setDoor(d, d.rest); } VB.inside = { d }; if (o.then) o.then(); }; if (VB.calm() || !S.r) go(); else { VB.veil(.75); go(); } };
  /* (at the open door, looking in, until the room is there: a moment at most, and never a picture that stands still) */
  const end = () => { if (!o.hold || !o.hold()) { done(); return; } VB.going = V.doorWaits = true; const t0 = performance.now(), calm = VB.calm(); if (d && !calm) V.shot(shotAt(d, 2.1, .1, 0, .72), .2, true); const look = () => { if (V.ends.signal.aborted || !S.r) { VB.going = V.doorWaits = false; return; } if (o.hold() && performance.now() - t0 < 6000) { setTimeout(look, 25); return; } V.doorWaits = false; if (d && !calm) V.shotEnd(.5); done(); }; look(); };
  if (!d || !me || VB.calm()) { end(); return null; }
  VB.going = true; const a = [me.root.position.x, me.root.position.z / ZS], stand = cell(d, .62, -d.w * .16 * (d.sg || -1)), wall = cell(d, -.5), l = Math.hypot(stand[0] - a[0], (stand[1] - a[1]) * ZS), w = clamp(l / 3, .1, .7), back = Math.atan2(-d.n[0], -d.n[1]), side = clamp(Math.sin(S.cam.yaw - d.yaw), -.5, .5) || .34;
  return V.play([
    { cam: shotAt(d, 5.4, .3, side), at: 0, d: .8 }, V.stepWalk(me, a, stand, w, { at: 0, face: back }),
    { at: w, d: .3, on: () => { V.drive('me', { x: stand[0], y: stand[1], yaw: back, speed: 0 }); V.pose('me', 'reach', .5); } },
    d.way ? { at: w, d: 0, on: () => V.sfx('door') } : { at: w + .14, d: 0, on: () => V.openDoor(d) },
    { cam: shotAt(d, 2.1, .1, side * .15, .72), at: w + .34, d: .8 }, V.stepWalk(me, stand, wall, .62, { at: w + .42, face: back }), { at: w + 1.04, d: .06 } ], { hold: true, key: 'door', then: end });
};
V.comeOut = (d, o) => {
  o = o || {}; const me = LV.me; if (!d || !me || VB.calm()) return null; const from = cell(d, -.45), mid = cell(d, .75), to = o.to || [_gw.px, _gw.py], l = Math.hypot(to[0] - mid[0], (to[1] - mid[1]) * ZS), w = clamp(l / 2.4, .2, 1.1); if (!d.way) V.setDoor(d, d.max * .9); V.drive('me', { x: from[0], y: from[1], yaw: d.yaw, speed: 0 }); if (me) me.yaw = d.yaw; V.shot(shotAt(d, 4.2, .24, .42), 0); S.cam.yaw = S.cam.wantYaw = d.yaw + .3; /* (and there the lens stays: going back to where it was before would take it through the wall) */ VB.veil(.6, true); if (!d.way) { V.openDoor(d, null, { quiet: 1 }); }
  return V.play([{ at: 0, d: 0, run: () => 0, on: () => V.shot(shotAt(d, 5.2, .34, .3), 1.4) }, V.stepWalk(me, from, mid, .75, { at: .12, face: d.yaw }), V.stepWalk(me, mid, to, w, { at: .88 }), { at: 1.05, d: 0, on: () => { if (!d.way) V.shutDoor(d, {}); } }, { at: 1.0 + w * .6, free: 1.0 }, { at: 1.75, d: 0 }], { hold: true, key: 'door', then: () => { V.drive('me', null); const c = cell(d, 5); V.face('me', c[0], c[1], 20); if (!d.way) V.shutDoor(d, {}); V.shotEnd(.6); } });
};
/** A shop: the door gives, the light and the bell come out, then the counter (the game's own window) opens. */
V.peekIn = (d, then) => { if (!d || d.way || VB.calm()) { then(); return null; } let went = false; const go = () => { if (!went) { went = true; then(); } }; const p = V.play([{ at: 0, d: .3, on: () => V.pose('me', 'reach', .45) }, { at: .16, d: 0, on: () => V.openDoor(d, 1.25) }, { at: .2, fx: ['glint', { x: d.at[0], y: d.y + d.h + .05, z: d.at[1] + .1, n: 3 }] }, { at: .46, d: 0 }], { hold: true, key: 'door', then: go }); V.play([{ at: 2.6, d: 0, on: () => V.shutDoor(d, {}) }]); return p; };
/* back in the open air: you come out of the door you went in by */
VB.frames.push(function outAgain() { const q = VB.inside; if (!q || !q.seen || VB.going || GardenNative.inRoom()) return; VB.inside = null; if (q.d && !q.d.gone) V.comeOut(q.d); else VB.veil(.5, true); });

/* ---------- the poses of doing things ---------- */
Object.assign(POSES, {
  reach: { f: (A, t, a) => { const k = sstep(0, .22, a.pt); A.aRx -= 1.35 * k; A.fR -= .25 * k; A.aRz += .1 * k; A.ty -= .14 * k; A.tx += .1 * k; A.hx -= .05 * k; } },
  push: { f: (A, t) => { A.aLx -= 1.4; A.aRx -= 1.4; A.fL -= .2; A.fR -= .2; A.tx += .28; A.lLx += .3; A.lRx -= .3; A.hipY -= .03 + Math.sin(t * 9) * .008; } },
  hammer: { f: (A, t, a) => { const u = (t * 2.3 + a.seed) % 1, k = u < .62 ? sstep(0, .62, u) : 1 - sstep(.62, .74, u); A.aRx -= .5 + 1.9 * k; A.fR -= .5 + .6 * k; A.aLx -= .7; A.fL -= .5; A.tx += .32 - .22 * k; A.hx += .12; A.hipY -= .03; } },
  pull: { f: (A, t, a) => { const k = Math.sin(t * 8 + a.seed) * .5 + .5; A.aLx -= .8 - k * .4; A.aRx -= .8 - k * .4; A.fL -= .5 + k * .7; A.fR -= .5 + k * .7; A.tx += .42 - k * .6; A.lLx += .35; A.lRx -= .25; A.sL += .3; A.hipY -= .06; } },
  shaketree: { f: (A, t) => { const k = Math.sin(t * 17); A.aLx -= 1.3 + k * .16; A.aRx -= 1.3 + k * .16; A.fL -= .35; A.fR -= .35; A.tx += .16 + k * .07; A.lLx += .22; A.lRx -= .2; A.hipY -= .02; } },
  holdup: { f: (A, t, a) => { const k = E3(sstep(0, .3, a.pt)); A.aLx -= 2.75 * k; A.aRx -= 2.75 * k; A.aLz -= .18 * k; A.aRz += .18 * k; A.fL -= .3 * k; A.fR -= .3 * k; A.tx -= .1 * k; A.hx -= .22 * k; A.hipY += Math.abs(Math.sin(t * 5)) * .025 * k; } },
  pocket: { f: (A, t, a) => { const k = Math.sin(Math.min(1, a.pt / .4) * Math.PI); A.aRx -= .5 * k; A.fR -= 1.7 * k; A.aRz += .3 * k; A.hx += .25 * k; } },
  open: { f: (A, t, a) => { const k = sstep(0, .3, a.pt); A.aLx -= 1.0 * k; A.aRx -= 1.0 * k; A.fL -= .55 * k; A.fR -= .55 * k; A.tx += .3 * k; A.hx += .25 * k; A.lLx -= .3 * k; A.sL += .4 * k; A.lRx += .2 * k; A.sR += .3 * k; A.hipY -= .05 * k; } } });
function E3(k) { return V.ease.back(k); }
}
