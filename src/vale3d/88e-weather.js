/* ============================================================
   THE WEATHER THAT IS WORTH STOPPING FOR: fog that fills the low ground and leaves the tops standing in the sun, a thunderstorm, rime at dawn, and the low sun coming
   through a wood in bars. When there is fog or a storm the game already knows (gardenEventOn: from the day, the hour and the rain, the same for everybody); frost goes by the season and the
   day; lightning by the shared clock. Nothing is sent and nobody sees another sky than their friend.
     V.wx                 { fog, storm, frost, flash, shafts } 0..1, eased, as they stand in this picture
     V.wx.dev = {...}     holds any of them where it is put (for pictures)
     'opendash:thunder'   an event on the document when the thunder of a stroke arrives: detail { x, z, far (units), k (how loud, 0..1) }
   ============================================================ */
{
const SKY = V.sky, WX = V.wx = { fog: 0, storm: 0, frost: 0, flash: 0, shafts: 0, dev: null, set: 0 }, H = (a, b) => hash2(a % 4096, b), GREY = new THREE.Color(), PALE = new THREE.Color('#dfeaff');
Object.assign(U, { uFrost: { value: 0 } });
const clock = () => (V.shoals && V.shoals.now ? V.shoals.now() : V.t || 0), on = (id) => { try { return typeof gardenEventOn === 'function' && gardenEventOn(id); } catch (e) { return false; } };
/** What the day asks for. */
let askAt = -9, ask = { fog: 0, storm: 0, cold: 0 };
function asked() {
  const t = V.t || 0; if (Math.abs(t - askAt) < 2) return ask; askAt = t; let m = null; try { m = typeof gardenHere === 'function' ? gardenHere() : null; } catch (e) { m = null; }
  const se = m && m.season || S.season, day = m && m.today || '', h = typeof gardenHash === 'function' ? gardenHash('rime|' + day) : 1, wet = V.weather === 'rain';
  ask.fog = on('fog') && V.weather !== 'snow' ? 1 : 0; ask.storm = on('storm') && wet ? 1 : 0; ask.cold = wet || V.weather === 'snow' ? 0 : se === 'winter' ? 1 : se === 'autumn' && h % 3 === 0 ? .85 : se === 'spring' && h % 5 === 0 ? .7 : 0; return ask;
}
/* ---------- lightning: one chance in every seven seconds, and where, from the shared clock ---------- */
const EVERY = 7, bolt = { n: -1, heard: true };
function stroke(t) { const n = Math.floor(t / EVERY), hit = H(n, 71) < .42; if (!hit) return null; const at = n * EVERY + 1 + H(n, 72) * 4.5, W = GARDEN_WORLD; return { n, at, x: H(n, 73) * W.cols, y: H(n, 74) * W.rows, seen: H(n, 75) < .62, two: H(n, 76) < .5 }; }
const beat = (u) => (u < 0 || u > 1 ? 0 : Math.min(1, u * 30) * Math.exp(-u * 7));
let bm = null;
/** The stroke itself: one crooked line with a few that lose their way, two crossed ribbons each. */
function boltMesh() {
  if (bm) return bm; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 4 * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(60 * 4 * 2), 2)); const ix = []; for (let i = 0; i < 60; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); g.setIndex(ix);
  bm = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float k; void main(){ float d = abs(q.x); gl_FragColor = vec4((vec3(.62, .74, 1.) * pow(1. - d, 2.5) * .55 + vec3(1.) * smoothstep(.22, .06, d) * 3.) * k * q.y, 1.); }' })); bm.frustumCulled = false; bm.renderOrder = 3; bm.visible = false; S.scene.add(bm); return bm;
}
function drawBolt(q) {
  const P = bm.geometry.attributes.position, T = bm.geometry.attributes.uv, c = S.camera.position, z = q.y * ZS, g = Math.max(V.height(q.x, q.y), V.waterY(q.x, q.y)), top = g + 62; let n = 0; const R = rng('bolt ' + q.n), sx = c.z - z, sz = q.x - c.x, l = Math.hypot(sx, sz) || 1, far = l;
  const seg = (a, b, w, k) => { if (n >= 60) return; const o = n * 4, dx = sx / l * w, dz = sz / l * w; [[a, -1], [a, 1], [b, -1], [b, 1]].forEach(([p, s], i) => { P.setXYZ(o + i, p[0] + dx * s, p[1], p[2] + dz * s); T.setXY(o + i, s, k); }); n++; };
  const run = (p, len, w, k, lean, deep) => { let a = p.slice(); const m = Math.ceil(len / 3.4); for (let i = 0; i < m; i++) { const b = [a[0] + (R() - .5 + lean[0]) * 3.4, a[1] - len / m, a[2] + (R() - .5 + lean[1]) * 3.4]; seg(a, b, w, k); if (deep && R() < .2) run(b, 9 + R() * 12, w * .5, k * .5, [(R() - .5) * 1.8, (R() - .5) * 1.8], 0); a = b; } };
  run([q.x, top, z], top - g, .10 + far * .0042, 1, [0, 0], 1); bm.geometry.setDrawRange(0, n * 6); P.needsUpdate = T.needsUpdate = true;
}
function thunder(dt) {
  const M = boltMesh(), calm = VB.calm(); let f = 0; bm.visible = false; if (WX.storm > .3 && !V.underground) {
    const t = clock(); for (const q of [stroke(t), stroke(t - EVERY)]) { if (!q) continue; const e = t - q.at, F = U.uFocus.value, d = Math.hypot(q.x - F.x, q.y * ZS - F.z), near = 1 - .6 * sstep(40, 260, d); if (e >= 0 && e < 1.2) { f = Math.max(f, (beat(e) + (q.two ? .8 * beat(e - .42) : 0)) * near); if (q.seen && e < .34) { if (bolt.n !== q.n) { bolt.n = q.n; drawBolt(q); } M.visible = true; M.material.uniforms.k.value = (e < .06 ? 1 : 1 - (e - .06) / .28) * (calm ? .35 : 1) * WX.storm; } } const say = q.at + Math.min(6, .3 + d / 60); if (t >= say && t < say + .5 && WX.said !== q.n) { WX.said = q.n; document.dispatchEvent(new CustomEvent('opendash:thunder', { detail: { x: q.x, z: q.y * ZS, far: d, k: WX.storm * near } })); } }
  } WX.flash = f * WX.storm * (calm ? .22 : 1);
}
/* ---------- the light ---------- */
const light0 = V.skyLight, greyTo = (c, k, dim) => { const l = c.r * .25 + c.g * .6 + c.b * .15; c.lerp(GREY.setRGB(l * .97, l, l * 1.03), k).multiplyScalar(dim); };
V.skyLight = function (q, hour, short) {
  light0(q, hour, short); const f = WX.fog, s = WX.storm, L = WX.flash; SKY.fog = V.underground ? 0 : f; const day = 1 - q.night;
  if (f > .002) { for (const u of [U.uSkZen, U.uSkMid]) u.value.lerp(U.uSkHor.value, .62 * f); for (const u of [U.uSkZen, U.uSkMid, U.uSkHor, U.uSkAnti]) greyTo(u.value, .5 * f, 1 + .06 * f * day); S.sun.intensity *= 1 - .42 * f; S.hemi.intensity *= 1 + .12 * f * day; U.uCloud.value *= 1 - f; U.uSkStar.value *= 1 - .92 * f; U.uSunCol.value.multiplyScalar(1 - .35 * f); }
  if (s > .002) { for (const u of [U.uSkZen, U.uSkMid, U.uSkHor, U.uSkAnti]) { const c = u.value; c.multiplyScalar(1 - .40 * s); c.b *= 1 + .05 * s; c.g *= 1 + .03 * s; } SKY.cLit.multiplyScalar(1 - .35 * s); SKY.cShade.multiplyScalar(1 - .5 * s); S.sun.intensity *= 1 - .45 * s; S.hemi.intensity *= 1 - .30 * s * day; }
  if (L > .003) { S.hemi.intensity *= 1 + L * (1.3 + 2.2 * q.night); S.hemi.color.lerp(PALE, Math.min(.7, L)); for (const u of [U.uSkZen, U.uSkMid, U.uSkHor, U.uSkAnti]) { const c = u.value; c.r += .16 * L; c.g += .19 * L; c.b += .26 * L; } }
  if (f > .002 || s > .002 || L > .003) { S.scene.fog.color.copy(U.uSkHor.value); squeezed(S.scene.background.copy(U.uSkHor.value)); SKY.mark.copy(S.scene.fog.color); }
};
/* ---------- the low sun through a wood: long soft bars that lie the way the light goes, only among trees and only while the sun is low; thick ones in a mist ---------- */
let bars = null;
function shafts() {
  const N = 72, g = new THREE.InstancedBufferGeometry(), R = rng('bars'), s = new Float32Array(N * 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); for (let i = 0; i < N * 4; i++) s[i] = R(); g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
  bars = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: Object.assign({ uK: { value: 0 } }, U), vertexShader: `attribute vec4 seed; uniform vec3 uFocus, uSunDir; uniform vec2 uAhead; uniform vec4 uMap; uniform sampler2D tHeight, tMaskB, tNoise; uniform float uK, uTime; varying vec2 q; varying float a, sd;
    void main(){ vec2 A = vec2(30., 30.), o = uFocus.xz + uAhead * 11., p = seed.xy * A; p = o + mod(p - o + A * .5, A) - A * .5; vec2 uv = (p - uMap.xy) * uMap.zw; float wood = texture2D(tMaskB, uv).r, near = 1. - smoothstep(.6, 1., length(p - o) / 15.); a = uK * smoothstep(.34, .62, wood) * near; q = vec2(position.x, position.y); sd = seed.z; if (a < .004) { gl_Position = vec4(2., 2., 2., 1.); return; }
      vec3 foot = vec3(p.x, texture2D(tHeight, uv).r - .15, p.y), L = normalize(uSunDir), mid = foot + L * 4.; float len = 7. + 4. * seed.w; vec3 e = normalize(cross(L, normalize(cameraPosition - mid))); vec3 w = foot + L * len * position.y + e * position.x * (.22 + .62 * seed.z * seed.z) * (.8 + .4 * position.y);
      a *= (.55 + .45 * sin(uTime * (.13 + .1 * seed.w) + seed.x * 40.)) * smoothstep(2.2, 6., distance(cameraPosition, mid)) * (.30 + .90 * pow(max(dot(normalize(mid - cameraPosition), L), 0.), 2.)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `varying vec2 q; varying float a, sd; uniform vec3 uSunCol; uniform sampler2D tNoise; uniform float uTime; void main(){ float x = abs(q.x), e = (1. - x * x); e *= e; float n = texture2D(tNoise, vec2(q.x * .035 + sd * 7., q.y * .012 + uTime * .0015)).r; e *= .55 + .9 * smoothstep(.35, .7, n); e *= smoothstep(0., .22, q.y) * smoothstep(1., .45, q.y); gl_FragColor = vec4(uSunCol * vec3(1., .86, .62) * e * a * .30, 1.); }` })); bars.frustumCulled = false; bars.renderOrder = 4; bars.visible = false; S.scene.add(bars);
}
V.parts.push({ name: 'weather', build() { bm = null; bars = null; WX.set = 0; boltMesh(); shafts(); }, frame(dt) {
  dt = Math.min(.1, dt || .016); const w = asked(), D = WX.dev || {}, h = S.light ? S.light.h : 12, n = U.uNight.value, first = !WX.set; WX.set = 1; const to = (k, v, s) => { if (D[k] != null) v = D[k]; WX[k] = first || D[k] != null ? v : WX[k] + Math.sign(v - WX[k]) * Math.min(Math.abs(v - WX[k]), dt / s); };
  to('fog', w.fog, 40); to('storm', w.storm, 12); to('frost', w.cold * Math.max(sstep(2.5, 5.2, h) * (1 - sstep(7.6, 9.6, h)), .45 * sstep(21, 23.5, h), h < 2.5 ? .45 : 0), 30);
  const low = Math.max(sstep(5.7, 6.5, h) * (1 - sstep(8, 9.6, h)), sstep(16, 17.4, h) * (1 - sstep(18.7, 19.4, h))), clear = 1 - SKY.wet; to('shafts', V.underground ? 0 : low * clear * (1 - n) * (.75 + .6 * WX.fog), 6);
  SKY.haze = WX.fog * 11 + WX.storm * .5; U.uFrost.value = V.underground ? 0 : WX.frost; U.uGust.value = .5 + .75 * WX.storm - .4 * WX.fog; bars.material.uniforms.uK.value = WX.shafts; bars.visible = WX.shafts > .01; thunder(dt);
} });
}
