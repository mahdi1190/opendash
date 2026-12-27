/* ============================================================
   WHAT MOVES BY ITSELF: the mill's wheel, the falls, the Great Oak's crown, the lighthouse beam, and smoke from every chimney
   that has a fire under it. Attached to kinds of model, so each works wherever the map puts one.
   ============================================================ */
{
const part = (id, fn) => { const old = V.PARTS[id]; V.PARTS[id] = (o) => (old ? old(o) : []).concat(fn(o)); };
/* The wheel turns while the water reaches it (the game says when), and takes a moment to start or stop. */
part('ld-mill', () => { let w = 0; return [{ mesh: V.millWheel(), at: V.MILL_WHEEL, frame(dt, t, n) { let on = true; try { if (typeof gardenMillTurning === 'function') on = gardenMillTurning(); } catch (e) { /* turning */ } w += ((on ? .55 : 0) - w) * Math.min(1, dt * .8); n.rotation.x -= w * dt; } }]; });
part('ld-falls', () => [{ mesh: V.fallsWater(), at: [0, 0, 0] }]);
part('ld-lighthouse', () => [{ mesh: V.lighthouseBeam(), at: [0, 0, 0], night: 1, spin: [0, .42, 0] }]);

/* ---------- smoke: one instanced cloud of soft puffs, shared by the chimneys near the camera ---------- */
const N = 14, MAX = 20; let mesh = null, at = null, next = 0, used = 0;
V.parts.push({ name: 'smoke', build() {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const ph = new Float32Array(N * MAX * 2); at = new THREE.InstancedBufferAttribute(new Float32Array(N * MAX * 3), 3); for (let i = 0; i < N * MAX; i++) { ph[i * 2] = (i % N) / N; ph[i * 2 + 1] = hash2(i, 7); } g.setAttribute('aAt', at); g.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 2)); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uWind: U.uWind, uGust: U.uGust, uNight: U.uNight }, vertexShader: `attribute vec3 aAt; attribute vec2 aPh; uniform float uTime, uGust; uniform vec2 uWind; varying vec2 vU; varying float vA, vS;
    void main(){ float a = fract(aPh.x + uTime * .11), r = aPh.y; vec3 p = aAt; p.y += a * 2.7; p.xz += uWind * (a * a * (1.1 + uGust)) + vec2(sin(a * 5. + r * 6.3 + uTime * .5), cos(a * 4. + r * 9.)) * .16 * a; float s = .16 + a * .62; vec4 e = viewMatrix * vec4(p, 1.); float c = cos(r * 6.3 + a), q = sin(r * 6.3 + a); e.xy += mat2(c, q, -q, c) * position.xy * s; vU = uv; vS = r; vA = smoothstep(0., .08, a) * pow(1. - a, 1.5); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `varying vec2 vU; varying float vA, vS; uniform float uNight; void main(){ vec2 q = vU * 2. - 1.; float d = length(q) + sin(atan(q.y, q.x) * 3. + vS * 9.) * .08; float a = smoothstep(1., .25, d) * vA * .5; if (a < .01) discard; gl_FragColor = vec4(mix(vec3(.80, .78, .77), vec3(.15, .17, .26), uNight) * (1. - .12 * q.y * -1.), a); }` });
  mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; S.scene.add(mesh); next = 0;
}, frame(dt, t) {
  if (!mesh || t < next) return; next = t + .5; mesh.visible = !V.underground; if (V.underground) return; const f = U.uFocus.value, L = [];
  for (const it of V.world.items.values()) { const s = it.node.userData.smoke; if (!s) continue; const d = Math.hypot(it.x - f.x, it.y * ZS - f.z); if (d < 34) L.push([d, it, s]); } if (V.citySmoke) for (const s of V.citySmoke(f.x, f.z, 40)) L.push([Math.hypot(s[0] - f.x, s[2] - f.z), null, s]); L.sort((a, b) => a[0] - b[0]);
  const v = new THREE.Vector3(), open = V.opened && V.opened.length; used = 0; for (const [, it, s] of L) { if (used >= MAX) break; const i = used; v.set(...s); if (it) v.applyMatrix4(it.node.matrixWorld); if (open && V.openAt(v.x, v.y, v.z)) continue; used++;   /* (a house that is open has no chimney) */ for (let j = 0; j < N; j++) at.setXYZ(i * N + j, v.x, v.y, v.z); } at.needsUpdate = true; mesh.geometry.instanceCount = used * N;
} });
}
