/* ============================================================
   OUT ON THE WATER, moving: every boat where the game has her (_gsea.boats), or resting at her home when nobody has her out; whoever is
   in her sat on her thwarts with their hands on what they hold; pets at the bow; wakes; the slipways, buoys and landings; the swell.
   Nothing here is told anything: it is all read, each frame, from 94-garden-zz-9sea-*.js. Models: 59-sea.js.
   ============================================================ */
if (typeof _gsea !== 'undefined') {
const PI = Math.PI, SEA = V.SEA, BO = SEA.boats = new Map(), PL = SEA.places = new Map(), GR = { t: 0, hop: 0 }, _p = new THREE.Vector3(), _q0 = new THREE.Quaternion(), _s0 = new THREE.Vector3(), _u = new THREE.Vector3(), _mm = new THREE.Matrix4();
const calm = () => VB.calm(), wY = (x, y) => V.waterY(x, y) - (U.uMere && U.uMere.value.y > 0 && gardenMereBed(x, y) > 0 ? U.uMere.value.y : 0),   // (the lake may stand lower)
  far = (x, y, r) => Math.hypot(x - U.uFocus.value.x, y * ZS - U.uFocus.value.z) > r + V.span();
(V.litOf = V.litOf || []).push((r) => { const h = Object.values(_gsea.homes || {}).find(h => h && h.t && (h.t.id === r.src || h.t.id === r.id)); if (!h) return null; let b = null, bd = 3.2; for (const q of BO.values()) { const d = Math.hypot(q.px - h.t.x, (q.py - h.t.y) * ZS); if (d < bd && q.b.root) { bd = d; b = q; } } return b ? V.nodeThing('boat:' + b.key, b.b.root) : null; });   // (a boat at its place: the boat herself, wherever she rides)
{ const f0 = V.standFor; V.standFor = (s) => { if (/^gsea-|^sea-(swell|boom)-/.test(String(s.id || ''))) { const root = new THREE.Group(); return { root, svg: s.svg, h: 0, draw(v) { this.svg = v; }, at() {}, remove() {} }; } return f0(s); }; }
{ const n0 = V.poseName, M = { helm: 'seasit', trim: 'seasit', paddle: 'seasit', mend: 'seamend', launch: 'sealaunch', lookout: 'lookout' }; V.poseName = (p) => (M[p] && POSES[M[p]] ? M[p] : n0(p)); }

/* ---------- the places ---------- */
const frontOf = (t) => (t.front == null ? 90 : t.front) * PI / 180, yawOf = (f) => Math.atan2(Math.cos(f), Math.sin(f) * ZS);   // (a model's +z turned to the way the thing faces)
function bank(t, back) { const f = frontOf(t), w = wY(t.x + Math.cos(f) * 1.5, t.y + Math.sin(f) * 1.5); return { w, h: clamp(V.height(t.x - Math.cos(f) * back, t.y - Math.sin(f) * back) - w, .12, 1.4) }; }
function places(t) {
  { const h = (_gsea.homes || {}).rowing, it = h && (W3.items.get('map:' + h.t.id) || W3.items.get('prop:' + h.t.id)); if (it) it.node.visible = false; }   // (the moored boat is drawn here, so that she can leave)
  const seen = new Set(); let L = []; try { L = gardenAffordThings(); } catch (e) { return; }
  for (const q of L) {
    const kind = q.kind; if (kind !== 'slipway' && kind !== 'seamark' && kind !== 'canoe-landing') continue; const key = 'sea:' + q.id; if (far(q.x, q.y, 46)) continue; seen.add(key); if (PL.has(key)) continue;
    const f = frontOf(q), P = { q, key, kind, f }, mark = kind === 'seamark', B = mark ? { w: wY(q.x, q.y), h: 0 } : bank(q, kind === 'slipway' ? 2.4 : 1); P.w = B.w; P.h = B.h; PL.set(key, P);   // (how she lies is known at once; what is to be seen comes from the building queue, nearest first and in slices)
    V.wantItem(key, 'sea', q.x, q.y, mark ? () => { const b = build('sea-buoy', { v: seedOf(q.id) & 1 }), bell = P.bell = V.mesh(SEA.bell()); bell.position.set(0, 1.36, 0); b.g.add(bell); P.it = placeItem(key, 'prop', q.id, b.g, q.x, q.y, { y: P.w, sig: 'sea', moves: true }); }
      : () => { const b = build(kind === 'slipway' ? 'sea-slipway' : 'sea-canoe-landing', { h: B.h }); if (kind === 'slipway') { P.cradle = V.mesh(SEA.cradle()); b.g.add(P.cradle); } P.it = placeItem(key, 'prop', q.id, b.g, q.x, q.y, { y: B.w, ry: yawOf(f), sig: 'sea' }); if (P.cradle) P.cradle.matrixAutoUpdate = true; });
  }
  for (const [k, P] of PL) if (!seen.has(k)) { QUEUE.delete(k); dropItem(k); PL.delete(k); }
}
/** How a boat lies on her slipway d world units from its lip: [height over the sea, pitch], or null once she floats. */
const ramp = (P, d) => (d < -1.3 ? P.h + .1 : lerp(P.h + .1, -.62, (d + 1.3) / 4));
function onSlip(P, d) { const y = ramp(P, d) + .3; return y < -.02 ? null : [Math.max(y, 0), sstep(-.02, .22, y) * Math.atan2(P.h + .72, 4)]; }

/* ---------- a wake: two arms and the churned water between, laid along where she has been ---------- */
const WN = 30, wakeM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
/* foam is lace: it tears into cells as it thins, and between them the water shows */
wakeM.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; s.uniforms.tNoise = U.tNoise; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vWk; void main() { vWk = position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vWk; uniform float uTime; uniform sampler2D tNoise; void main() {').replace('#include <opaque_fragment>', `float wk = diffuseColor.a; vec2 p = vWk.xz, lw = p + (vec2(texture2D(tNoise, p * .61 + .2).g, texture2D(tNoise, p.yx * .93 + .5).r) - .5) * .42 + sin(uTime * .8 + p.yx * 3.) * .012; float thk = texture2D(tNoise, p * .47 + .7).r, rd = abs(texture2D(tNoise, lw * .37 + .1).r * .65 + texture2D(tNoise, lw * .91).g * .35 - .5), cl = min(texture2D(tNoise, lw * .31).a, texture2D(tNoise, lw * .26 + .4).a * 1.2), fp = (1. - smoothstep(.02, .20 + .5 * thk, cl)) * .26 + (1. - smoothstep(0., .10 + .06 * thk, rd)) * .30 + texture2D(tNoise, p * .83).g * .55 - .04, D = min(.78, wk * 1.7);
    diffuseColor.a = smoothstep(1. - D, 1.5 - D, fp + .14) * min(1., wk * 5.) * .9 + wk * .10;
    #include <opaque_fragment>`); };
class Wake {   // (w: how broad she is; k: a great ship's is longer drawn and lasts longer)
  constructor(w, k) { this.w = w; this.k = k || 1; this.L = []; this.d = 0; const g = new THREE.BufferGeometry(), I = []; for (let a = 0; a < 3; a++) for (let i = 0; i < WN - 1; i++) { const q = (a * WN + i) * 3; for (const e of [0, 1]) I.push(q + e, q + e + 1, q + e + 3, q + e + 1, q + e + 4, q + e + 3); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WN * 27), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(WN * 36), 4)); g.setIndex(I); this.m = new THREE.Mesh(g, wakeM); this.m.frustumCulled = false; this.m.renderOrder = 3; S.actors.add(this.m); }
  frame(dt, x, z, dx, dz, sp, y, hl) {
    const L = this.L; const K = this.k; for (const p of L) p.a += dt / K; while (L.length && L[L.length - 1].a > 3.4) L.pop(); const h = L[0]; if (sp > .25 && (!h || Math.hypot(h.x - x, h.z - z) > .16 * K)) { L.unshift({ x, z, dx, dz, a: 0, s: Math.min(1, (sp - .2) / 1.6), n: [0, 1, 2].map(q => hash2(x * 4 + q * 31 | 0, z * 4 - q * 17 | 0)) }); if (L.length > WN - 1) L.length = WN - 1; }
    this.m.visible = L.length > 2; if (!this.m.visible) return; const P = this.m.geometry.attributes.position.array, C = this.m.geometry.attributes.color.array, day = 1 - U.uNight.value * .72;
    for (let i = 0; i < WN; i++) { const p = L[Math.min(i, L.length - 1)], dead = i >= L.length ? 0 : 1, u = p.a / 3.4, f = dead * p.s * (1 - u) * (1 - u); for (let a = 0; a < 3; a++) { const sd = a - 1, off = sd * (this.w * .62 + p.a * .34 * K), wd = a === 1 ? this.w * (.42 + p.a * .1) : (.07 + p.a * .1) * K, q = (a * WN + i) * 3, al = (a === 1 ? f * .34 * Math.min(1, p.a * 4) : f * .6) * (.55 + .45 * p.n[a]); for (const e of [0, 1, 2]) { const o = off + (e - 1) * wd, n = (q + e) * 3, m = (q + e) * 4, X = p.x - p.dz * o, Z = p.z + p.dx * o, rx = X - x, rz = Z - z, inn = rx * dx + rz * dz > -hl * .37 && Math.abs(rz * dx - rx * dz) < this.w * .5; P[n] = X; P[n + 1] = y + .022; P[n + 2] = Z;   // (never inside her own planks)
      C[m] = .92 * day; C[m + 1] = .97 * day; C[m + 2] = day; C[m + 3] = e === 1 && !inn ? al : 0; } } }
    this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.color.needsUpdate = true;
  }
  remove() { S.actors.remove(this.m); this.m.geometry.dispose(); }
}

V.Wake = Wake;
/* ---------- the boats ---------- */
let madeAt = -1;
function take(key, type, look, x, y, h) {
  let r = BO.get(key); const sig = V.SeaBoat.sig(type, look); if (r && r.b.sig !== sig) { const o = r; o.b.dispose(); r = Object.assign(o, { b: new V.SeaBoat(type, look) }); S.actors.add(r.b.root); }
  if (!r) { r = { key, type, b: new V.SeaBoat(type, look), px: x, py: y, ph: h, v: 0, w: 0, wake: null }; S.actors.add(r.b.root); BO.set(key, r); }
  return r;
}
const wrap = (d) => ((d + 540) % 360 + 360) % 360 - 180;
/** The line whoever is on seat i of boat B has out, or null: they put the oars down and hold a rod. */
const lineOf = (B, i) => { const M = _gsea.me; if (M && M.boat === B && M.seat === i) return _gw.fishing && _gw.fishing.state !== 'idle' && _gw.fishing.bx != null ? _gw.fishing : null; if (typeof _gll !== 'undefined' && _gll.actors) for (const F of _gll.actors.values()) if (F.sea && F.sea.key === B.key && (F.sea.seat || 0) === i) return F.fish && F.fish.bx != null ? F.fish : null; return null; };
/** One boat, this frame: B is the game's own (or null: she rests, H is her home). */
function boat(r, B, H, x, y, h, dt, t, wind, gust) {
  const a = h * PI / 180, dx = Math.cos(a), dz = Math.sin(a) * ZS, l = Math.hypot(dx, dz) || 1, st = r.st || (r.st = { pad: [0, 0] }); const jump = Math.hypot(x - r.px, y - r.py) > 3; const v0 = jump || dt <= 0 ? 0 : ((x - r.px) * Math.cos(a) + (y - r.py) * Math.sin(a)) / dt, w0 = jump || dt <= 0 ? 0 : wrap(h - r.ph) / dt; const k = 1 - Math.exp(-dt * 6); r.v += (clamp(v0, -4, 8) - r.v) * k; r.w += (clamp(w0, -120, 120) - r.w) * k; r.px = x; r.py = y; r.ph = h;
  const w = wY(x, y), P = r.type === 'dinghy' && H ? PL.get('sea:' + H.t.id) : null; let up = w, pitch = 0, dry = false, slip = null;
  if (P && P.kind === 'slipway') { const ux = Math.cos(P.f), uy = Math.sin(P.f), ex = x - P.q.x, ey = (y - P.q.y) * ZS, d = ex * ux + ey * uy, side = Math.abs(-ex * uy + ey * ux); if (side < 1.2 && d < 2.2) { slip = onSlip(P, d); if (slip) { up = P.w + slip[0]; pitch = -slip[1]; dry = slip[1] > .12; } } if (P.cradle) { const on = !!slip && dry; if (on) { const cz = Math.min(d, 1.3); P.cradle.position.set(0, ramp(P, cz) + .02, cz); P.cradle.rotation.set(Math.atan2(P.h + .72, 4), -PI / 2, 0, 'XYZ'); } } }
  { const on = B && B.beached ? 1 : 0; r.land = (r.land || 0) + (on - (r.land || 0)) * (1 - Math.exp(-dt * 3.2)); if (r.land > .01 && !slip) { const hl = r.b.G.L * .46, g = clamp(V.height(x + dx / l * hl, y + dz / l * hl / ZS) - w + .06, .05, .55); up += g * .5 * r.land; pitch += Math.atan2(g, hl * 1.7) * r.land; if (on) dry = true; } }   // (landed: her bow up on the bank, her stern afloat)
  const R = r.b.root; R.position.set(x, up, y * ZS); R.rotation.set(0, -Math.atan2(dz, dx), pitch); R.visible = !V.underground;
  const crew = B ? B.crew : null; let s0 = false, s1 = false; if (crew) for (const i of crew.values()) { if (i === 0) s0 = true; if (i === 1) s1 = true; }
  st.v = dry ? 0 : r.v; st.turn = dry ? 0 : r.w; st.rel = wrap(wind.from - h) * PI / 180; st.k = (wind.fog ? .12 : wind.k) * (1 + .45 * gust); st.up = !!(B && _gseaSailing(B) && !dry); st.row = r.type !== 'canoe' && s0 && !dry && _gseaSeatAct(B, 0) === 'row' && !lineOf(B, 0); st.pad[0] = r.type === 'canoe' && s0 && !lineOf(B, 0); st.pad[1] = r.type === 'canoe' && s1 && !lineOf(B, 1); st.crew = r.type === 'dinghy' && s1; st.trim = !!(B && _gseaNow() < (B.trimUntil || 0) - GARDEN_SEA.trimMs + 700); st.dry = dry; st.calm = calm(); st.swell = r.type === 'canoe' ? .35 : .55 + wind.k * .35 + (gardenSeaOpenEdge(x, y) ? 1.1 : 0);
  r.b.frame(dt, t, st); if (r.type === 'dinghy' && !r.b.look.stage) { r.b.tilt.rotation.set(PI + .06, 0, .02); r.b.tilt.position.y = .34; }
  if (st.calm) return; const near = !far(x, y, 12);
  if (!dry && B) { if (!r.wake) r.wake = new Wake(r.b.G.B * .8); r.wake.frame(dt, x - dx / l * r.b.G.L * .1, y * ZS - dz / l * r.b.G.L * .1, dx / l, dz / l, Math.abs(r.v), w, r.b.G.L); } else if (r.wake) { r.wake.remove(); r.wake = null; }
  if (r.b.dip && near) { const n = r.b.oars && st.row ? r.b.oars : null; if (n) for (const o of n) { o.updateWorldMatrix(true, false); _p.set(0, 0, 1.02).applyMatrix4(o.matrixWorld); V.ring(_p.x, _p.z, .1); V.fx('drop', { x: _p.x, y: w + .03, z: _p.z, n: 3, up: 1, out: .4 }); } else if (r.b.pads) r.b.pads.forEach((o, i) => { if (!st.pad[i]) return; o.updateWorldMatrix(true, false); _p.set(0, -1.15, 0).applyMatrix4(o.matrixWorld); V.ring(_p.x, _p.z, .09); V.fx('drop', { x: _p.x, y: w + .03, z: _p.z, n: 2, up: .9, out: .3 }); }); V.sfx('oar', x, y * ZS); } r.b.dip = 0;
  if (near && !dry && r.v > 1.9 && (r.sprayT = (r.sprayT || 0) - dt) < 0) { r.sprayT = .09 + Math.random() * .12; const f = r.b.G.L * .42; for (const s of [-1, 1]) V.fx('drop', { x: x + dx / l * f - dz / l * s * .16, y: w + .08, z: y * ZS + dz / l * f + dx / l * s * .16, n: 1 + (r.v > 3 ? 2 : 0), up: .7 + r.v * .2, out: .5, dir: [-dz / l * s * .5, dx / l * s * .5], size: .022 + r.v * .003 }); }
}
/** Sat on seat i of a boat: hips on the thwart, turned and heeled with her. */
function sit(a, r, i, act, F) {
  const n = r.b.seats[i]; if (!n || !a) return; a._sea = n; a._pose = { pose: a === LV.me && LV.busy && V.t < LV.busy.until && LV.busy.pose === 'holdup' ? 'seahold' : F ? 'seafish' : SEA.POSE[act] || 'seasit', until: V.t + .2 }; n.updateWorldMatrix(true, false); n.matrixWorld.decompose(_p, _q0, _s0); _u.set(0, -(a.J.hip.position.y * a.root.scale.y - .07), 0).applyQuaternion(_q0); a.root.quaternion.copy(_q0); a.root.position.copy(_p).add(_u); a._sy = a.root.position.y; _u.set(0, 0, 1).applyQuaternion(_q0); a.yaw = Math.atan2(_u.x, _u.z); if (F) { if (F.state !== a._fst) { a._fst = F.state; a._fishAt = V.t; } const w = wrap((Math.atan2(F.bx - _p.x, F.by * ZS - _p.z) - a.yaw) * 180 / PI) * PI / 180; a._fw = a._fw == null ? w : a._fw + wrap((w - a._fw) * 180 / PI) * PI / 180 * .12; const turn = a._fw - clamp(a._fw * .5, -.8, .8); a._ftw = a._fw - turn; a._ftk = Math.abs(Math.sin(turn)); a.root.quaternion.multiply(_q0.setFromAxisAngle(_u.set(0, 1, 0), turn)); a.yaw += turn; } else a._fst = a._fw = null; /* (round on the thwart towards the float) */ if (F && a._cord && a._cord.visible && a.held.R && V.rodTip) { const h = a.held.R; h.updateWorldMatrix(true, false); h.localToWorld(_u.set(V.rodTip[0], V.rodTip[1], V.rodTip[2])); a._cord.from(_u.x, _u.y, _u.z); } /* (the line was laid before the seat moved them: its end goes back on the rod's tip) */ a.gy = null; if (a === LV.me) { U.uHead.value.copy(a.root.position); U.uHead.value.y = _p.y + .12; }   // (from the thwart up: her own sides are never in the way)
}
/** A mallet in the hand while she is mended, and the chips that fly. */
function mending(a) { if (!a) return; const on = a.s.pose === 'seamend'; if (on && !a._mal) { if (!SEA.mallet) { const k = new Kit('mallet'); k.tube([[0, -.02, -.1], [0, -.02, .16]], .013, '#8a6844', { seg: 5 }); k.cyl(.05, .05, .14, '#6a4c30', { y: -.09, z: .17, seg: 9 }); SEA.mallet = V.mesh(k, mats.actor); SEA.mallet.userData.shared = true; } a._mal = SEA.mallet; a.hold('R', a._mal); } else if (!on && a._mal) { if (a.held.R === a._mal) a.hold('R', null); a._mal = null; LV.toolKey = null; } if (on) { const u = a.pt % .8; if (u > .3 && u < .36 && V.t - (GR.hit || 0) > .4) { GR.hit = V.t; a.J.handR.getWorldPosition(_p); V.fx('chip', { x: _p.x, y: _p.y, z: _p.z, n: 4 }); V.sfx('place', _p.x, _p.z); } } }
/** On the way in or out: a step over her side. k: 0 on the bank .. 1 in her. */
function step(a, r, i, k) { const n = r.b.seats[i]; if (!n) return; n.updateWorldMatrix(true, false); _p.setFromMatrixPosition(n.matrixWorld); const g = V.stand(_gw.px, _gw.py), bankY = Math.max(g, wY(_gw.px, _gw.py)); a.root.position.y = lerp(bankY, _p.y - .16, k) + Math.sin(k * PI) * .32; a.gy = null; }
function me(dt) {
  mending(LV.me);
  const M = _gsea.me, a = LV.me; if (!a) return; if (!M) { if (a._sea) { a._sea = null; a._pose = null; } return; } const r = BO.get(M.boat.key); if (!r) return; const A = _gsea.anim, k = A ? clamp((_gseaNow() - A.t0) / A.ms, 0, 1) : 1;
  if (A && A.kind === 'launch' && k < .22) { a._pose = { pose: 'sealaunch', until: V.t + .1 }; a.yaw = a.s.yaw = Math.atan2(r.b.root.position.x - a.root.position.x, r.b.root.position.z - a.root.position.z); if (k > .12) step(a, r, M.seat, (k - .12) / .1); return; }
  if (A && A.kind === 'in' && (!A.push || k < .45)) { step(a, r, M.seat, A.push ? k / .45 : k); return; } if (A && A.kind === 'ashore') { step(a, r, M.seat, 1 - k); return; } if (A && A.kind === 'land' && k > .62) { a._pose = null; step(a, r, M.seat, 1 - (k - .62) / .38); return; }
  if (A && A.kind === 'shove' && k < .42) { if (k < .16) { a._pose = { pose: 'sealaunch', until: V.t + .1 }; a.yaw = a.s.yaw = Math.atan2(r.b.root.position.x - a.root.position.x, r.b.root.position.z - a.root.position.z); } else step(a, r, M.seat, (k - .16) / .26); return; } if (A && (A.kind === 'out' || A.kind === 'haul') && k > .7) { a._pose = null; step(a, r, M.seat, 1 - (k - .7) / .3); return; }
  sit(a, r, M.seat, _gseaSeatAct(M.boat, M.seat), lineOf(M.boat, M.seat));
}
function crew() {
  if (typeof _gll === 'undefined' || !_gll.actors) return; for (const [k, F] of _gll.actors) { const f = LV.friends.get(k); if (!f) continue; const s = F.sea, r = s && BO.get(s.key), B = s && _gsea.boats.get(s.key); if (!r || !B || !f.a.J) { if (f.a._sea) { f.a._sea = null; f.a._pose = null; } continue; } sit(f.a, r, s.seat || 0, _gseaSeatAct(B, s.seat || 0), lineOf(B, s.seat || 0)); }
}
/** Pets at the bow: sat on the fore thwart, nose to the wind. */
function pets() {
  for (const q of LV.pets.values()) { const P = q.P; if (!P || !P._gspRiding) continue; let r = null, bd = 9; for (const c of BO.values()) { const d = Math.hypot(P.x - c.px, P.y - c.py); if (d < bd) { bd = d; r = c; } } if (!r) continue; const i = r.b.T.seats.findIndex(s => s.pet), n = r.b.seats[i < 0 ? 0 : i]; if (!n) continue; n.updateWorldMatrix(true, false); n.matrixWorld.decompose(_p, _q0, _s0); q.a.root.position.copy(_p); q.a.root.position.y += .01; q.a.root.quaternion.copy(_q0); }
}

/* ---------- the rope of floats, and the swell where the sea opens ---------- */
const EDGE = { t: 0, ropes: new Map(), at: [], m: null };
function edges(dt, t) {
  if ((EDGE.t -= dt) < 0) { EDGE.t = 1.3; let L = []; try { L = gardenSeaBoomLine(); } catch (e) { L = []; } L.forEach((l, i) => { const [a, b] = l, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, off = far(mx, my, 24); let m = EDGE.ropes.get(i); if (off) { if (m) { S.things.remove(m); m.geometry.dispose(); EDGE.ropes.delete(i); } return; } if (!m) { m = V.seaBoom([a[0] - mx, 0, (a[1] - my) * ZS], [b[0] - mx, 0, (b[1] - my) * ZS]); m.position.set(mx, wY(mx, my), my * ZS); m.userData.y = m.position.y; S.things.add(m); EDGE.ropes.set(i, m); } });
    EDGE.at = []; const W = GARDEN_WORLD, fx = U.uFocus.value.x, fy = U.uFocus.value.z / ZS; if (W.rows - fy < 32) for (let x = Math.floor((fx - 34) / 4) * 4; x < fx + 34; x += 4) if (x > 1 && x < W.cols - 1 && gardenSeaOpenEdge(x, W.rows - .6)) EDGE.at.push([x, W.rows, 0]); if (W.cols - fx < 40) for (let y = Math.floor((fy - 30) / 5) * 5; y < fy + 30; y += 5) if (y > 1 && y < W.rows - 1 && gardenSeaOpenEdge(W.cols - .6, y)) EDGE.at.push([W.cols, y, 1]); }
  for (const m of EDGE.ropes.values()) if (!calm()) m.position.y = m.userData.y + Math.sin(t * 1.4) * .012; if (!EDGE.at.length) { if (EDGE.m) EDGE.m.visible = false; return; }
  if (!EDGE.m) {   // one long wave, thinning to nothing at its edges, its crest breaking here and there
    const P = [], N = [], C = [], I = [], NX = 40, NZ = 12, cs = new THREE.Color('#2f86b4'), cf = new THREE.Color('#9fb4b8'), cd = new THREE.Color('#1d6b98'); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const v = j / NZ * 2 - 1, u = i / NX * 2 - 1, e = Math.pow(Math.max(0, 1 - u * u), 1.2), b = Math.exp(-Math.pow((v + .12) * 2.1, 2)) * e, n = fbm(i * .32 + 7, j * .5), f = e * sstep(.46, .66, n) * Math.exp(-Math.pow((v + .02 - n * .25) * 4.2, 2)), c = v > 0 ? cd : cs; P.push(u * 3, b * .26, v * 1.05 + u * u * .5); N.push(0, .9, (v + .12) * b * .9); C.push(lerp(c.r, cf.r, f), lerp(c.g, cf.g, f), lerp(c.b, cf.b, f), clamp(b * .10 + f * .55, 0, .6) * Math.min(1, (1 - Math.abs(v)) * 5)); if (i < NX && j < NZ) { const q = j * (NX + 1) + i; I.push(q, q + NX + 1, q + 1, q + 1, q + NX + 1, q + NX + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); EDGE.m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false }), 48); EDGE.m.frustumCulled = false; EDGE.m.renderOrder = 2; S.things.add(EDGE.m);
  }
  const I = EDGE.m; I.visible = !V.underground; let n = 0; for (const [x, y, e] of EDGE.at) { if (n >= 48) break; const s = hash2(x, y), p = ((calm() ? 0 : t * .085) + s) % 1, inn = lerp(-1.2, 2.6, p), h = Math.sin(p * PI); _u.set(e ? x - inn : x + s * 1.6, wY(Math.min(x, 255), Math.min(y, 255)) + .015, e ? y * ZS + s : y * ZS - inn); _q0.setFromAxisAngle(_p.set(0, 1, 0), e ? PI / 2 : 0); _s0.set(.8 + s * .4, Math.max(.01, h * (1 + s * .6)), 1); I.setMatrixAt(n++, _mm.compose(_u, _q0, _s0)); } I.count = n; I.instanceMatrix.needsUpdate = true;
}

/* ---------- each frame, after everyone has been put where they are ---------- */
V.parts.push({ name: 'sea', build() { for (const r of BO.values()) { r.b.dispose(); if (r.wake) r.wake.remove(); } BO.clear(); for (const k of PL.keys()) { QUEUE.delete(k); dropItem(k); } PL.clear(); }, frame(dt, t) {
  if (!V.playing || typeof _gw === 'undefined' || !W3.model) return; if (V.inside && V.inside.on) { for (const r of BO.values()) r.b.root.visible = false; return; } if ((GR.t -= dt) < 0) { GR.t = .8; places(t); }
  const wind = gardenSeaWind(), gust = gardenSeaGust(), seen = new Set(); let H = {}; try { H = gardenSeaHomes(); } catch (e) { H = {}; }
  for (const B of _gsea.boats.values()) { if (far(B.x, B.y, 40)) continue; seen.add(B.key); boat(take(B.key, B.type, B.look, B.x, B.y, B.h), B, B.home, B.x, B.y, B.h, dt, t, wind, gust); }
  // at home, when nobody has her out
  const rest = (type, h, look) => { if (!h || _gsea.boats.has(h.key) || far(h.rest.x, h.rest.y, 40)) return; seen.add(h.key); if (!BO.has(h.key) && !V.covered) { if (madeAt === V.frame) return; const ms = V.mayTake('boats', 4); if (!ms) return; madeAt = V.frame; if (!V.SeaBoat.soon(type, look, ms)) return; } /* (one boat at a time, her hull over some pictures) */ boat(take(h.key, type, look, h.rest.x, h.rest.y, h.rest.h), null, h, h.rest.x, h.rest.y, h.rest.h, dt, t, wind, 0); };
  if (H.rowing) rest('rowing', H.rowing, GR.rl || (GR.rl = _gseaLookFor('rowing'))); if (H.dinghy) { if (!GR.dl || t > GR.dt) { GR.dt = t + .7; const q = _gseaSlipState(), hold = typeof _gsy !== 'undefined' && _gsy.hold && performance.now() < _gsy.hold.until ? _gsy.hold.n : q.stage; GR.dl = Object.assign({}, q.look, { stage: hold }); } rest('dinghy', H.dinghy, GR.dl); }
  for (const P of PL.values()) { if (P.kind === 'canoe-landing') { const key = 'c' + gardenHash(String(P.q.id)).toString(36).slice(0, 4), f = P.f, x = P.q.x + Math.cos(f) * 2.1, y = P.q.y + Math.sin(f) * 2.1; if (gardenSeaWaterClass(x, y) && wY(x, y) > V.height(x, y)) rest('canoe', { key, t: P.q, rest: { x, y, h: wrap((P.q.front == null ? 90 : P.q.front) + 90) } }, GR.cl || (GR.cl = { stage: 1, hull: -1, sail: 0, motif: 0, flag: 0, name: '' })); }
    if (P.kind === 'seamark' && P.it) { const n = P.it.node, k = calm() ? 0 : 1; n.position.y = P.w + k * .05 * Math.sin(t * 1.1 + P.q.x); n.rotation.set(k * .09 * Math.sin(t * .95 + 1), n.rotation.y, k * .11 * Math.sin(t * 1.2)); P.bell.rotation.set(k * .3 * Math.sin(t * 1.9), 0, k * .4 * Math.sin(t * 2.2 + .6)); } }
  for (const [k, r] of BO) if (!seen.has(k)) { r.b.dispose(); if (r.wake) r.wake.remove(); BO.delete(k); }
  me(dt); crew(); pets(); edges(dt, t);
} });
}
