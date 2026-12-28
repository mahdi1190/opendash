/* ============================================================
   THE SEA AGAINST WHAT DOES NOT GIVE WAY: where a wave meets a quay, a harbour wall or the foot of a cliff it goes up in spray and falls back.
     V.swell.sites      how many such places are near the lens now
   Found by the terrain alone: sea, and close behind it ground that stands well over it. When and how high is worked out in the shader from the same clock and the same
   lines as the water itself (surfAt in 10b-water.js), so two people see one and the same wave break. One mesh, one draw, nothing to do from frame to frame.
   ============================================================ */
{
const SW = V.swell = { sites: 0 }, T = 12, REACH = 2, PER = 60, MAX = 90, tiles = new Map(); let mesh = null, geo = null, at = '';
/** The places of one square of the map: [x, y, z, out x, out z, how open it lies, how high the wall is]. */
function look(i, j) {
  const out = [], R = rng('swell' + i + ',' + j), C = GARDEN_WORLD.cols, N = GARDEN_WORLD.rows; for (let b = 0; b < 14; b++) for (let a = 0; a < 14; a++) {
    const x = (i + (a + R()) / 14) * T, y = (j + (b + R()) / 14) * T, k = R(); if (x < 3 || y < 3 || x > C - 3 || y > N - 3) continue; const s = L.seaDist(x, y); if (s > -.05 || s < -.95) continue;
    let gx = L.seaDist(x + .6, y) - L.seaDist(x - .6, y), gz = (L.seaDist(x, y + .6) - L.seaDist(x, y - .6)) / ZS; const l = Math.hypot(gx, gz); if (l < .25) continue; gx /= l; gz /= l;
    const w = V.waterY(x, y); let up = 0, d = 0; for (d = .3; d < 1.1; d += .2) { up = V.height(x + gx * d, y + gz * d / ZS) - w; if (up > .5) break; } if (up < .5) continue; d = Math.max(0, d - .22);
    const px = x + gx * d, py = y + gz * d / ZS; let far = 0; for (const q of [3, 6, 9]) if (L.seaDist(px - gx * q, py - gz * q / ZS) < -1.2) far++; if (!far || out.some(o => Math.hypot(o[0] - px, o[2] - py * ZS) < .75)) continue;
    out.push([px, w, py * ZS, -gx, -gz, [0, .22, .5, 1][far] * (.7 + .6 * k), Math.min(up, 3)]); } return out;
}
function make() {
  const P = [], K = [], I = [], R = rng('swelldrops'); for (let q = 0; q < PER; q++) { const mist = q >= PER - 6; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(a, b, mist ? 1 : 0); K.push(q / PER, (q * .618) % 1, (q * .381 + .3) % 1, .5 + .5 * ((q * .7549) % 1)); } const n = q * 4; I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); geo.setIndex(I);
  for (const n of ['aP', 'aO']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, b); } geo.instanceCount = 0;
  mesh = new THREE.Mesh(geo, patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'swell', noSnow: true, noPick: true, noRim: true, lampN: 'vec3(0., 1., 0.)', lampWrap: .9,
    vDecl: 'attribute vec4 aK, aP, aO; varying vec4 vS;',
    vWorld: `{ vec2 sp = aP.xz; float ph = uTime * .115 + (n1(sp * .021) + n1(sp.yx * .0083 + .4)) * 1.6, n = floor(ph), k = .50 + .75 * fract(sin(n * 12.9898) * 43758.5453), age = (ph - n) / .115 - aK.y * .28, ms = position.z, pw = aP.w * k * (.65 + .55 * min(uGust, 1.3)) * smoothstep(.10, .34, aP.w * k * (.65 + .55 * uGust));
      float up = (1.5 + 2.6 * pw) * sqrt(pw) * (.55 + .75 * aK.w), G = 7., L = ms > .5 ? 2.1 + aK.z : 2. * up / G + .05, f = age / L; vec2 side = vec2(-aO.y, aO.x);
      vec3 o = vec3(aP.x, aP.y + .06, aP.z); o.xz += side * (fract(aK.x * 7.31) - .5) * 1.3; vec2 go = aO.xy * (.10 + .75 * aK.z) * (.5 + .6 * pw) + side * (fract(aK.x * 3.77 + aK.y) - .5) * 1.1; float t = max(age, 0.); o.xz += (go + uWind * (ms > .5 ? .5 : .12)) * t; o.y += ms > .5 ? up * .20 * (1. - exp(-t * 2.2)) : up * t - .5 * G * t * t;
      vec3 ey = cameraPosition - o; float ed = length(ey); ey /= ed; vec3 r3 = normalize(cross(vec3(0., 1., 0.), ey)), u3 = cross(ey, r3); float w = ms > .5 ? (.24 + .85 * f) * (.4 + .8 * pw) : max((.0045 + .012 * aK.z * aK.z * (.4 + .6 * pw)) * (1. - .3 * f), ed * .0007), st = ms > .5 ? 1. : 1. + 2.6 * clamp(abs(up - G * t) * .3, 0., 1.);
      bool off = age < 0. || f > 1. || pw < .02 || ed > 34.; v3w.xyz = off ? vec3(0., -900., 0.) : o + r3 * position.x * w + u3 * position.y * w * st; v3n = vec3(0., 1., 0.); vS = vec4(position.xy, ms, clamp(f, 0., 1.)); }`,
    fDecl: 'varying vec4 vS; float swH = 0.;',
    fColor: `{ float d = length(vS.xy), a = 0.; if (vS.z > .5) { float k = smoothstep(1., .05, d); a = k * k * smoothstep(.30, .75, n1(vS.xy * .16 + vWp.xz * .11 + uTime * .01) * .7 + n2(vS.xy * .07 + vWp.xy * .09) * .45) * smoothstep(3., 7., distance(cameraPosition, vWp)) * smoothstep(0., .10, vS.w) * smoothstep(1., .25, vS.w) * .17; swH = .6; } else { a = smoothstep(1., .5, d) * smoothstep(1., .75, vS.w) * .72; swH = .4 + .6 * smoothstep(.7, .1, d); } if (a < .012) discard; diffuseColor = vec4(mix(vec3(.62, .75, .80), vec3(.95, .98, 1.), swH), a); }`,
    fLight: '{ vec3 vd = normalize(cameraPosition - vWp); outgoingLight += (uSunCol * pow(max(dot(-vd, uSunDir), 0.), 5.) * .7 + uSkyCol * .14) * diffuseColor.rgb * mix(1., .25, uNight); }' })); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.castShadow = false; mesh.userData.noTop = true;
}
V.parts.push({ name: 'swell', build() { tiles.clear(); at = ''; if (!mesh) make(); S.scene.add(mesh); geo.instanceCount = 0; }, frame() {
  if (!mesh || (V.frame & 7) !== 5 && !SW.wait) return; mesh.visible = !V.underground && SW.sites > 0; const F = U.uFocus.value, ci = Math.floor(F.x / T), cj = Math.floor(F.z / ZS / T), key = ci + ',' + cj; let miss = null, n = 0;
  if (key !== at || SW.wait) { const all = []; for (let j = cj - REACH; j <= cj + REACH; j++) for (let i = ci - REACH; i <= ci + REACH; i++) { const k = i + ',' + j; let q = tiles.get(k); if (!q) { if (miss) continue; miss = 1; tiles.set(k, q = look(i, j)); n++; continue; } all.push(...q); } SW.wait = !!miss; if (miss) return; at = key; if (tiles.size > 90) tiles.clear();
    all.sort((a, b) => Math.hypot(a[0] - F.x, a[2] - F.z) - Math.hypot(b[0] - F.x, b[2] - F.z)); const m = Math.min(MAX, all.length), p = geo.attributes.aP, o = geo.attributes.aO; for (let i = 0; i < m; i++) { const q = all[i]; p.setXYZW(i, q[0], q[1], q[2], q[5]); o.setXYZW(i, q[3], q[4], q[6], 0); } p.needsUpdate = o.needsUpdate = true; geo.instanceCount = SW.sites = m; } } });
}
