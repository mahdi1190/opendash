/* ============================================================
   THE STAGE: renderer, camera, sun and the hour. V.start(host, box) -> V.render(now) each frame -> V.stop().
   ============================================================ */
const S = V.stage = { cam: { yaw: 0, dist: 15, want: 15, pitch: .86, x: 48, z: 43, y: 0, init: false } };
/* The light through the day: hour -> sun colour and strength, sky (from above), bounce (from below), fog, night. */
const DAY = [
  [0, '#8fa8ff', .85, '#27407f', '#1c2750', 1.05, '#16224a', 1], [4.6, '#8fa8ff', .8, '#2c4687', '#20294f', 1.05, '#1b2a55', 1], [6, '#ffb58a', 1.5, '#8fa0d8', '#6b5a70', 1.35, '#d9a9a0', .45],
  [7.6, '#ffd9a6', 2.6, '#a9cdf2', '#8f8a62', 1.5, '#cfdcec', 0], [12, '#fff3dc', 3.3, '#b4dcff', '#97a066', 1.55, '#bfe0f2', 0], [16, '#ffe7b8', 3.1, '#aed4fb', '#a0935f', 1.5, '#cfe0ea', 0],
  [18.2, '#ffa768', 2.5, '#b3a5d8', '#9a7360', 1.4, '#f0b79a', .15], [19.6, '#d98bb0', 1.1, '#6871bd', '#4c4568', 1.3, '#7a6aa5', .7], [21, '#93a9ff', .9, '#2e4a90', '#212c58', 1.1, '#1d2c5c', 1], [24, '#8fa8ff', .85, '#27407f', '#1c2750', 1.05, '#16224a', 1]];
const cA = new THREE.Color(), cB = new THREE.Color();
function lightAt(h, short) {
  // a winter evening comes earlier: the hours are bent about noon by how short the day is
  h = ((h % 24) + 24) % 24; const s = short || 0; h = h < 12 ? 12 - (12 - h) * (1 + s * .16) : 12 + (h - 12) * (1 + s * .3); h = clamp(h, 0, 23.99);
  let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] <= h) i++; const a = DAY[i], b = DAY[i + 1], t = sstep(0, 1, (h - a[0]) / (b[0] - a[0])), c = (k) => cA.set(a[k]).lerp(cB.set(b[k]), t).clone(), n = (k) => lerp(a[k], b[k], t);
  return { sun: c(1), sunI: n(2), sky: c(3), ground: c(4), hemiI: n(5), fog: c(6), night: n(7), h };
}
V.lightAt = lightAt;
const SEASON = {
  spring: { a: '#83c24a', b: '#549c3e', tip: '#cfe86f', dry: '#b9cf6a', leaf: 1, autumn: 0, blossom: 1 }, summer: { a: '#86ad45', b: '#4f8440', tip: '#cbd76a', dry: '#cdb566', leaf: 1, autumn: 0, blossom: 0 },
  autumn: { a: '#a3ab45', b: '#7a8e3a', tip: '#dcc65c', dry: '#d09a48', leaf: 1, autumn: 1, blossom: 0 }, winter: { a: '#8da866', b: '#6b8a57', tip: '#c2cf94', dry: '#b7a878', leaf: .0, autumn: 0, blossom: 0 } };
V.setSeason = (name) => { const s = SEASON[name] || SEASON.summer; U.uGrassA.value.set(s.a); U.uGrassB.value.set(s.b); U.uGrassTip.value.set(s.tip); U.uDry.value.set(s.dry); U.uLeaf.value = s.leaf; U.uAutumn.value = s.autumn; U.uBlossom.value = s.blossom; S.season = name; for (const p of V.parts) if (p.season) p.season(name); };

V.start = function (host, opt) {
  opt = opt || {}; const r = S.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
  r.domElement.className = 'v3-canvas'; r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; host.appendChild(r.domElement); S.host = host;
  const sc = S.scene = new THREE.Scene(); sc.background = new THREE.Color('#bfe0f2'); sc.fog = new THREE.Fog('#bfe0f2', 34, 90);
  S.camera = new THREE.PerspectiveCamera(32, 1, .5, 420);
  const sun = S.sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2; const c = sun.shadow.camera; c.near = 1; c.far = 90; sc.add(sun, sun.target);
  S.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5); sc.add(S.hemi);
  S.land = new THREE.Group(); sc.add(S.land); S.things = new THREE.Group(); sc.add(S.things); S.actors = new THREE.Group(); sc.add(S.actors);
  V.buildLand(S.land); for (const p of V.parts) if (p.build) p.build(S); V.setSeason(opt.season || 'summer'); V.resize(); return S;
};
V.resize = function () { const w = S.host.clientWidth || 1280, h = S.host.clientHeight || 720, px = Math.min(window.devicePixelRatio || 1, 2) * (S.quality || 1); S.r.setPixelRatio(px); S.r.setSize(w, h, false); S.camera.aspect = w / h; S.camera.updateProjectionMatrix(); S.w = w; S.h = h; };
V.setLight = function (hour, short) {
  const q = S.light = lightAt(hour, short), a = (q.h - 6) / 13 * Math.PI, day = q.h > 5.5 && q.h < 19.8, dir = day ? U.uSunDir.value.set(-Math.cos(a) * .85, .35 + Math.sin(a) * .75, .42).normalize() : U.uSunDir.value.set(.45, .8, .35).normalize();
  S.sun.color.copy(q.sun); S.sun.intensity = q.sunI * (1 - .45 * (S.gloom || 0)); S.hemi.color.copy(q.sky); S.hemi.groundColor.copy(q.ground); S.hemi.intensity = q.hemiI * (1 + .2 * U.uSnow.value * (1 - q.night)); S.scene.fog.color.copy(q.fog); S.scene.background.copy(q.fog); U.uSunCol.value.copy(q.sun).multiplyScalar(q.sunI / 3); U.uSkyCol.value.copy(q.sky); U.uNight.value = q.night; void dir;
};
const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2();
V.aim = function (x, y, dt, snap) {
  const c = S.cam, h = V.height(x, y), k = snap || !c.init ? 1 : 1 - Math.exp(-dt * 6); c.init = true; c.x = lerp(c.x, x, k); c.z = lerp(c.z, y * ZS, k); c.y = lerp(c.y, h, snap ? 1 : 1 - Math.exp(-dt * 3)); c.dist = lerp(c.dist, c.want, snap ? 1 : 1 - Math.exp(-dt * 8));
  const pitch = clamp(.53 + (c.dist - 7) * .017, .5, .98), cp = Math.cos(pitch), sp = Math.sin(pitch), ty = c.y + .75; S.camera.position.set(c.x + Math.sin(c.yaw) * cp * c.dist, ty + sp * c.dist, c.z + Math.cos(c.yaw) * cp * c.dist); S.camera.lookAt(c.x, ty, c.z); S.camera.updateMatrixWorld();
  U.uFocus.value.set(c.x, c.y, c.z); const e = 8 + c.dist * .85, sh = S.sun.shadow.camera, tx = 2 * e / 2048; sh.left = -e; sh.right = e; sh.top = e; sh.bottom = -e; sh.updateProjectionMatrix();
  S.sun.target.position.set(Math.round(c.x / tx) * tx, c.y, Math.round((c.z - 2) / tx) * tx); S.sun.position.copy(S.sun.target.position).addScaledVector(U.uSunDir.value, 45);
  S.scene.fog.near = c.dist + 18; S.scene.fog.far = c.dist + 95; const n = Math.max(30, c.dist * 2.6); L.grassArea.value.set(Math.min(64, n * Math.min(1.5, S.camera.aspect * .62)), n * .9);
};
/** Screen (canvas CSS pixels) -> the ground, in cells, by walking the ray down onto the height field. */
V.point = function (sx, sy) {
  nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const o = ray.ray.origin, d = ray.ray.direction; let t = Math.max(0, (o.y - 9) / -d.y), last = t; if (!(d.y < 0)) return null;
  for (let i = 0; i < 220; i++) { v0.copy(d).multiplyScalar(t).add(o); const gx = v0.x, gy = v0.z / ZS, g = Math.max(V.height(gx, gy), V.waterY(gx, gy)); if (v0.y <= g) { let a = last, b = t; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; v0.copy(d).multiplyScalar(m).add(o); const q = Math.max(V.height(v0.x, v0.z / ZS), V.waterY(v0.x, v0.z / ZS)); if (v0.y <= q) b = m; else a = m; } return { x: v0.x, y: v0.z / ZS }; } last = t; t += Math.max(.06, (v0.y - g) * .5); }
  return { x: v0.x, y: v0.z / ZS };
};
/** Cells (and a lift in units) -> canvas CSS pixels. */
V.project = function (x, y, lift) { v1.set(x, V.height(x, y) + (lift || 0), y * ZS).project(S.camera); return { x: (v1.x + 1) / 2 * S.w, y: (1 - v1.y) / 2 * S.h, behind: v1.z > 1 }; };
V.tick = function (now) { const t = now / 1000; V.dt = Math.min(.1, V.last ? t - V.last : .016); V.last = t; V.t = t; U.uTime.value = t % 4000; V.frame++; for (const p of V.parts) if (p.frame) p.frame(V.dt, t); };
V.draw = function () { S.r.render(S.scene, S.camera); };
V.stop = function () { if (!S.r) return; S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); S.r.dispose(); S.r.domElement.remove(); S.r = null; };
