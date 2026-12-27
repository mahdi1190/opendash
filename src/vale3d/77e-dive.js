/* ============================================================
   UNDER THE WATER, seen: the lens goes under with you. The far water closes to blue, the light comes down in moving shafts, the surface shimmers overhead, bubbles rise from
   whoever dives, and what lies on the bed today glints (94-garden-zz-9sea-9dive.js). Any water, by its depth. V.divedBy(F) is how far under a figure is; V.diving is 0..1 for the lens.
   ============================================================ */
{
const PI = Math.PI, DV = V.dive = { k: 0, finds: new Map(), t: 0, fog: null }, tmp = new THREE.Vector3(), M = new THREE.Matrix4(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
V.diving = 0;
V.divedBy = (F) => { try { return gardenDiveDepth(F || null); } catch (e) { return 0; } };
const COL = { sea: new THREE.Color('#1c6f86'), still: new THREE.Color('#2f6a5c'), night: new THREE.Color('#071a28') }, col = new THREE.Color(), was = new THREE.Color(), wasB = new THREE.Color();
/* the surface from below: a bright window straight above, dark and mirrored to the sides, all of it moving */
const roofM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uNight: U.uNight, uFar: { value: new THREE.Color() }, uK: { value: 0 }, uCam: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uTime, uNight, uK; uniform vec3 uFar, uCam; varying vec3 vP;
    float wv(vec2 p){ vec2 q = p; float s = 0., a = 1.; for (int i = 0; i < 4; i++) { q += vec2(sin(q.y * 1.7 + uTime * 1.1), cos(q.x * 1.5 - uTime * .9)) * .45; s += a * (1. - abs(sin(q.x * 1.3 + q.y))); a *= .55; q *= 1.7; } return s * .45; }
    void main(){ vec3 d = vP - uCam; float l = length(d), up = d.y / max(l, .001), w = wv(vP.xz * 1.6), win = smoothstep(.46, .8, up + (w - .5) * .22); vec3 sky = mix(vec3(.78, .93, .95), vec3(.10, .16, .26), uNight), c = mix(uFar * 1.15, sky, win * .8); c += pow(w, 6.) * vec3(.5, .55, .5) * (1. - uNight * .85) * (.35 + win); float f = exp(-l * .13); gl_FragColor = vec4(mix(uFar, c, f), uK);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
/* shafts of light: a few long leaning cards round the lens, brighter by day */
const rayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uA: { value: 0 } },
  vertexShader: 'varying vec2 vQ; varying float vS; void main(){ vQ = uv; vS = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform float uTime, uA; varying vec2 vQ; varying float vS; void main(){ float x = abs(vQ.x - .5) * 2., a = pow(1. - x, 2.) * smoothstep(0., .5, vQ.y) * smoothstep(1., .86, vQ.y); a *= .5 + .5 * sin(uTime * .7 + vS); gl_FragColor = vec4(vec3(.72, .95, .92) * a * uA, a * uA); }' });
/* bubbles: from mouths, a string now and then */
const NB = 64, B = []; let bub = null, roof = null, rays = null, glint = null;
function bubble(x, y, z, n, w) { for (let i = 0; i < n; i++) { if (B.length >= NB) B.shift(); B.push({ x: x + (Math.random() - .5) * w, y: y + Math.random() * w * .6, z: z + (Math.random() - .5) * w, r: .012 + Math.random() * .026, p: Math.random() * 6, v: .5 + Math.random() * .4 }); } }
V.bubbles = bubble;
V.diveFound = (f) => { const x = f.x, z = f.y * ZS, y = V.height(f.x, f.y) + .1; bubble(x, y, z, 7, .25); V.fx('glint', { x, y: y + .1, z, n: 8, w: .3, up: .5 }); DV.t = 0; };
function lay() {   // what lies on the bed near you today
  let L = []; try { const x = _gw.px, y = _gw.py; if (typeof _ght !== 'undefined' && _ght.swim) L = gardenDiveFinds(x, y, 11); } catch (e) { L = []; } const seen = new Set(L.map(f => f.key));
  for (const [k, n] of DV.finds) if (!seen.has(k)) { S.things.remove(n); DV.finds.delete(k); }
  for (const f of L) { if (DV.finds.has(f.key)) continue; const g = V.mesh(DV.kit[/glass/.test(f.id) ? 1 : 0]); g.position.set(f.x, V.height(f.x, f.y) + .02, f.y * ZS); g.rotation.y = f.x * 7; S.things.add(g); DV.finds.set(f.key, g); }
}
V.parts.push({ name: 'dive', build() {
  roof = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-PI / 2), roofM); roof.renderOrder = 3; rays = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), rayM, 14); rays.renderOrder = 5; for (const m of [roof, rays]) { m.frustumCulled = false; m.visible = false; S.actors.add(m); }
  bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: '#dff6fa', emissive: '#7fb8c4', emissiveIntensity: .35, transparent: true, opacity: .55, depthWrite: false }), NB); bub.frustumCulled = false; bub.count = 0; bub.renderOrder = 4; S.actors.add(bub); DV.finds.clear();
  if (!DV.kit) { const a = new Kit('dv-shell'), b = new Kit('dv-glass'), P = [[0, 0]]; for (let i = 0; i <= 11; i++) { const q = -1.2 + i / 11 * 2.4; P.push([Math.sin(q) * .12 * (1 + (i % 2) * .06), .05 + Math.cos(q) * .12]); } a.group({ y: .03 }, () => { a.slab(P, .03, '#f0d2c0', { rx: -PI / 2 + .3, bevel: .008 }); a.ball(.03, '#fff3ea', { x: .02, y: .045, z: -.06, seg: 8, rows: 6 }); }); b.lump(.075, '#7ad0b4', { y: .035, det: 2, lump: .2, sy: .55 }); b.lump(.045, '#bfe6ea', { x: .11, z: .05, y: .02, det: 1, lump: .2, sy: .6 }); DV.kit = [a, b]; }
}, frame(dt, t) {
  if (!V.playing || typeof _gw === 'undefined') return; const me = V.divedBy(null), sw = typeof _ght !== 'undefined' && _ght.swim;
  if ((DV.t -= dt) < 0) { DV.t = 1.1; if (sw || DV.finds.size) lay(); }
  if (sw && DV.finds.size && !VB.calm() && Math.random() < dt * 1.4) { const L = [...DV.finds.values()], n = L[Math.random() * L.length | 0]; V.fx('glint', { x: n.position.x, y: n.position.y + .1, z: n.position.z, n: 1, w: .2 }); }
  // friends' depth follows their word, as yours does your key
  if (typeof _gll !== 'undefined' && _gll.actors) for (const F of _gll.actors.values()) { if (F.me) continue; const to = F.dive && F.swimming ? Math.max(0, V.waterY(F.x, F.y) - V.height(F.x, F.y) - .42) : 0; F.diveD = (F.diveD || 0) + clamp(to - (F.diveD || 0), -1.7 * dt, 1.05 * dt); if (F.diveD > .3 && Math.random() < dt * 2.2) { const r = LV.friends.get([..._gll.actors].find(q => q[1] === F)[0]); if (r && r.a && r.a.J) { r.a.J.head.getWorldPosition(tmp); bubble(tmp.x, tmp.y + .1, tmp.z, 2, .1); } } }
  if (me > .3 && LV.me && LV.me.J && Math.random() < dt * 2.4) { LV.me.J.head.getWorldPosition(tmp); bubble(tmp.x, tmp.y + .12, tmp.z, 1 + (Math.random() * 3 | 0), .1); }
  let n = 0; for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; b.y += b.v * dt; b.x += Math.sin(t * 6 + b.p) * dt * .09; b.r *= 1 + dt * .12; const w = V.waterY(b.x, b.z / ZS); if (b.y > w - .02) { if (Math.random() < .25) V.ring(b.x, b.z, .04); B.splice(i, 1); continue; } M.makeScale(b.r, b.r, b.r).setPosition(b.x, b.y, b.z); bub.setMatrixAt(n++, M); } bub.count = n; if (n) bub.instanceMatrix.needsUpdate = true;
  DV.k += ((me > .32 ? 1 : 0) - DV.k) * (1 - Math.exp(-dt * 5)); if (DV.k < .004) DV.k = 0; V.diving = DV.k;
} });
/** Set just before the picture is drawn, put back just after: the lens under the surface, the water's own colour far off. */
function under() {
  const a = LV.me, C = S.camera; if (!a) return null; const p = a.root.position, w = V.waterY(p.x, p.z / ZS), k = DV.k, e = k * k * (3 - 2 * k), yaw = S.cam.yaw, D = clamp(S.cam.dist * .42, 3.2, 5.2); let ex = 0, ez = 0, ey = 0;
  for (let d = D; d > 1.2; d -= .4) { ex = p.x + Math.sin(yaw) * d; ez = p.z + Math.cos(yaw) * d; ey = Math.min(w - .16, p.y + .55 + d * .16); if (V.waterY(ex, ez / ZS) > -5 && V.height(ex, ez / ZS) < ey - .22) break; }
  tmp.set(ex, ey, ez); C.position.lerp(tmp, e); C.lookAt(tmp.set(p.x - Math.sin(yaw) * .8 * e, lerp(S.cam.y + .75, p.y + .28, e), p.z - Math.cos(yaw) * .8 * e)); C.updateMatrixWorld(); if (C.position.y > w - .05) return null;
  const salt = L.seaDist ? L.seaDist(p.x, p.z / ZS) < 0 : true, deep = clamp((w - C.position.y) / 6, 0, 1); col.copy(salt ? COL.sea : COL.still).lerp(COL.night, U.uNight.value * .86).multiplyScalar(1 - deep * .5); const f = S.scene.fog, bg = S.scene.background, keep = { n: f.near, f: f.far };
  was.copy(f.color); f.color.copy(col); f.near = .6; f.far = salt ? 21 : 15; if (bg && bg.isColor) { wasB.copy(bg); if (typeof squeezed === 'function') squeezed(bg.copy(col)); else bg.copy(col); }
  roof.visible = rays.visible = true; roof.position.set(C.position.x, w - .01, C.position.z); roofM.uniforms.uFar.value.copy(col); roofM.uniforms.uK.value = 1; roofM.uniforms.uCam.value.copy(C.position); for (const m of L.water3 || []) { m._dv = m.visible; m.visible = false; }
  rayM.uniforms.uA.value = .20 * (1 - U.uNight.value * .9) * (1 - deep * .5); for (let i = 0; i < 14; i++) { const gx = Math.floor(C.position.x / 5) + (i % 4) - 1.5, gz = Math.floor(C.position.z / 5) + (i / 4 | 0) - 1.5, h = hash2(gx * 1.3, gz * 1.7), x = (gx + h) * 5, z = (gz + hash2(gz, gx)) * 5; M.makeRotationY(yaw); M.multiply(hideTilt.makeRotationZ(.28)); M.scale(tmp.set(.5 + h * .9, 7, 1)); M.setPosition(x, w - 3.2, z); rays.setMatrixAt(i, M); } rays.instanceMatrix.needsUpdate = true;
  return () => { f.color.copy(was); f.near = keep.n; f.far = keep.f; if (bg && bg.isColor) bg.copy(wasB); roof.visible = rays.visible = false; for (const m of L.water3 || []) m.visible = m._dv; };
}
const hideTilt = new THREE.Matrix4(); void hide;
let wrapped = false; VB.frames.push(() => { if (wrapped) return; wrapped = true; const draw = V.draw; V.draw = function () { if (V.hold || DV.k <= 0 || V.underground || V.inside && V.inside.on || V.cine) return draw(); const back = under(); try { return draw(); } finally { if (back) back(); } }; });
}
