/* ============================================================
   THE HORIZON: what lies beyond the edge of the land. Nothing here can be reached; all of it is there to be looked at.
     the far hills    wherever the land ends high, ranges go on from its very rim (its heights are read when the world is built, so a new map brings its own), three rows of them, each paler
     the far sea      wherever it ends in water, open sea to the horizon, on every side; islands in it, one with a light, and a few sails that everybody sees in the same place
   One cheap material for hills and islands, one for the sea. Drawn only while the lens looks level or up (SKY.frames). Before it: 88-sky.js (air, fog, clouds).
   ============================================================ */
{
const SKY = V.sky, V3 = (x, y, z) => new THREE.Vector3(x, y, z), C3 = (h) => new THREE.Color(h), H = SKY.far = { made: false };
const FU = { uFSun: { value: C3('#fff') }, uFSky: { value: C3('#fff') }, uFGnd: { value: C3('#fff') } };
SKY.farU = FU; const fogU = () => Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), U, FU);
const NOISE_J = (x, z, o) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += (noise(x * f, z * f) - .5) * 2 * a; f *= 2.07; a *= .5; } return s; };
const ridge = (x, z, o) => { let s = 0, a = .55, f = 1, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x * f + i * 17.3, z * f - i * 9.1) * 2 - 1); n *= n * w; w = clamp(n * 1.7, 0, 1); s += n * a; f *= 2.1; a *= .5; } return s; };
/* ---------- hills: grass low down, trees in folds, bare rock where it is steep, snow on the highest and everywhere in winter ---------- */
function hillMat() {
  return new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: fogU(), vertexShader: `attribute float aW; varying vec3 vP, vN; varying float vW;
    #include <fog_pars_vertex>
    void main(){ vP = position; vN = normal; vW = aW; vec4 mvPosition = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
    fragmentShader: `varying vec3 vP, vN; varying float vW; ${GLSL_COMMON}
    #include <fog_pars_fragment>
    uniform vec3 uFSun, uFSky, uFGnd, uGrassA, uGrassB, uDry; uniform float uAutumn;
    void main(){ vec3 n = normalize(vN); vec2 p = vP.xz; float a = n1(p * .011), b = n1(p * .043 + .3), c = n2(p * .06 + .7), up = n.y + (b - .5) * .20 + (c - .5) * .12;
      vec3 g = vec3(.94, .84, .92) * mix(uGrassB, uGrassA, smoothstep(.44, .56, a + (b - .5) * .5)); g = mix(g, uDry, smoothstep(.55, .85, b * .6 + a * .5) * .4); float hi = smoothstep(70., 135., vP.y + (a - .5) * 40.); g = mix(g, mix(uDry, vec3(.42,.40,.34), .5), hi * .7);
      float wood = smoothstep(.50, .58, a * .55 + n1(p * .021 + .5) * .45 + (c - .5) * .12) * smoothstep(.60, .74, up) * (1. - hi) * vW; float tr = n2(p * .16) * .6 + n2(p.yx * .29 + .2) * .4; vec3 wc = mix(vec3(.05,.20,.12), vec3(.12,.34,.13), smoothstep(.42, .58, tr)); wc = mix(wc, mix(vec3(.62,.24,.06), vec3(.72,.44,.10), a), uAutumn * smoothstep(.45, .6, n1(p * .05)) * .7); g = mix(g, wc, wood * .92);
      /* (its grain lies on the face as one looks at it: laid from above it would run down a steep one in streaks) */ float wx = smoothstep(.38, .62, abs(n.x) / (abs(n.x) + abs(n.z) + 1e-4)), bf = mix(n1(vP.xy * .043 + .3), n1(vP.zy * .043 + .3), wx), cf = mix(n2(vP.xy * .06 + .7), n2(vP.zy * .06 + .7), wx); float ly = vP.y + n1(p * .02) * 9.; float st = n1(vec2(ly * .055, a)) * .6 + n1(vec2(ly * .21, .4)) * .4; vec3 r = mix(vec3(.33,.32,.38), vec3(.58,.52,.46), smoothstep(.44, .54, st * .7 + bf * .35)); r *= .98 + .04 * cf; float rk = smoothstep(.70, .60, up); vec3 col = mix(g, r, rk);
      float cap = smoothstep(150., 205., vP.y + (b - .5) * 70. + (n.y - .7) * 60.), sn = max(cap, uSnow * .96) * smoothstep(.52, .58, up + (a - .5) * .22 + (b - .5) * .10 + cap * .08); sn *= 1. - wood * .45 * (1. - cap); col = mix(col, mix(vec3(.90,.94,1.), vec3(.56,.62,.74) * (.95 + .10 * b), cap * (1. - uSnow)), sn);
      float d0 = dot(n, uSunDir), d = (smoothstep(.05, .15, d0) * mix(.66, 1., smoothstep(.43, .57, d0))), h = .5 + .5 * n.y; vec3 li = uFSun * d * mix(1., .55 + .45 * cloudShade(p), 1. - uNight * .8) + mix(uFGnd, uFSky, h) * (.72 + .28 * vW); gl_FragColor = vec4(col * li, 1.);
      #include <fog_fragment>
    }` });
}
/* ---------- the open sea, all the way out ---------- */
function seaMat() {
  return new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: fogU(), vertexShader: `varying vec3 vP;
    #include <fog_pars_vertex>
    void main(){ vP = position; vec4 mvPosition = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vP; ${GLSL_COMMON} ${V.GLSL_SKY_ALL}
    #include <fog_pars_fragment>
    uniform vec3 uFSun, uFSky;
    void main(){ vec2 p = vP.xz; float dist = length(vP - cameraPosition), t = uTime * .02, fl = 1. / (1. + dist * .004); vec2 wp = vec2(n1(p * .0031), n1(p.yx * .0027 + .37)) - .5, wq = vec2(n1(p * .0113 + .2), n1(p.yx * .0101 + .6)) - .5; vec2 pb = p + wp * 130. + wq * 34., pr = mat2(.8, .6, -.6, .8) * pb, ps = mat2(.342, .940, -.940, .342) * (p - wp * 110. + wq.yx * 38.); vec2 w1 = vec2(n1(pr * .0187 + t), n1(ps * .0131 - t + .5)) - .5, w2 = vec2(n2(ps * .0113 - t * 1.6), n2(pr * .0079 + t * 1.4 + .3)) - .5;   // (bent, and no two of one length: no rows to see from a height)
      vec3 wn = normalize(vec3((w1.x * .5 + w2.x * .4) * fl, 1., (w1.y * .5 + w2.y * .4) * fl)), vd = normalize(cameraPosition - vP);
      float big = n1(pr * .0021 + t * .15) * .6 + n1(ps * .0047) * .4, sw = n1(ps * vec2(.0071, .0123) + vec2(t * .5, t)) * .6 + n1(pr * .0033 - t * .3) * .4; vec3 c = mix(vec3(.010,.17,.43), vec3(.014,.24,.52), smoothstep(.46, .54, big)) * (1. + .13 * smoothstep(.53, .57, sw) - .08 * smoothstep(.45, .41, sw)) * (uFSun * max(uSunDir.y, 0.) + uFSky) ; vec3 r = reflect(-vd, wn); r.y = abs(r.y); float fr = .02 + .98 * pow(1. - max(dot(vd, wn), 0.), 5.); c = mix(c, skyWater(r, .85), min(fr, .55));
      vec3 hv = normalize(vd + uSkOrb); float gl = pow(max(dot(wn, hv), 0.), 260.) * smoothstep(.40, .56, n2(pr * .045 + vec2(t * 2., -t)) * n2(ps * .037 - t * 1.7) * 2.); c += uSkOrbCol * gl * 2.2; c = mix(c, vec3(.8,.88,.92) * (uFSun * .5 + uFSky), smoothstep(.69, .71, n2(ps * vec2(.0091, .023) + vec2(t * .5, t * 1.4))) * smoothstep(.55, .66, sw) * .30 * fl * 1.4); gl_FragColor = vec4(c, 1.);
      #include <fog_fragment>
    }` });
}
/* ---------- the rim, walked once round: x, z, which way out, how high, land or sea ---------- */
let X0 = -20, X1 = 276, Z0 = -20 * ZS, Z1 = 276 * ZS;   // (the edges of the mapped land, read when the world is built)
function rim(step) {
  const P = [], add = (x, z) => { const ix = clamp(x, X0 + 110, X1 - 110), iz = clamp(z, Z0 + 95, Z1 - 95), dx = x - ix, dz = z - iz, l = Math.hypot(dx, dz) || 1, e = .06; P.push({ x, z, dx: dx / l, dz: dz / l, h: V.height(clamp(x, X0 + e, X1 - e), clamp(z, Z0 + e, Z1 - e) / ZS), m: 0 }); }, run = (a, b, f) => { const n = Math.round(Math.abs(b - a) / step); for (let i = 0; i < n; i++) f(lerp(a, b, i / n)); };
  run(X0, X1, x => add(x, Z0)); run(Z0, Z1, z => add(X1, z)); run(X1, X0, x => add(x, Z1)); run(Z1, Z0, z => add(X0, z)); P.push(Object.assign({}, P[0]));
  const n = P.length - 1, w = Math.round(26 / step), hi = P.map(p => sstep(1.2, 9, p.h)); for (let i = 0; i <= n; i++) { let s = 0, k = 0; for (let j = -w; j <= w; j++) { const g = 1 - Math.abs(j) / (w + 1); s += hi[((i + j) % n + n) % n] * g; k += g; } P[i].m = s / k; P[i].on = hi[i] > 0; } const w2 = Math.round(80 / step); for (let i = 0; i <= n; i++) { let s = 0; for (let j = -w2; j <= w2; j += 4) s += P[((i + j) % n + n) % n].m; P[i].M = s / (Math.floor(w2 / 2) + 1); } return P;
}
const ROWS = [-1.6, 0, 2, 5, 9, 14, 20, 27, 35, 44, 54, 65, 77, 90, 104, 120, 137, 155, 174, 194, 215, 238, 262, 288, 316, 346, 378, 412, 448, 486, 526, 568, 612, 660, 712, 770, 836];
/* how high the far land is, r out from a rim that is h high there; m = how much land there is on this side */
function rise(p, r, x, z) {
  const near = sstep(0, 60, r), wide = ridge(x * .0052 + 3.1, z * .0052 + 7.7, 5), mid = ridge(x * .0098 + 11, z * .0098 - 4, 5), soft = NOISE_J(x * .02, z * .02, 4);
  const one = Math.exp(-Math.pow((r - 125) / 62, 2)), two = Math.exp(-Math.pow((r - 330) / 110, 2)), three = Math.exp(-Math.pow((r - 640) / 150, 2)), base = lerp(p.h, 17, sstep(0, 85, r));
  let h = base + soft * 7 * near + one * (18 + 62 * mid) + two * (30 + 150 * wide) + three * (60 + 235 * wide); const edge = sstep(836, 700, r); h = h * edge - 12 * (1 - edge);
  const m = clamp(lerp(p.m, p.M, sstep(25, 260, r)) * 1.5 - .25 + NOISE_J(x * .008 + 5, z * .008, 3) * .5 * near - sstep(0, 700, r) * .12, 0, 1); return r < 1 ? p.h : lerp(-9, h, lerp(p.on ? 1 : 0, sstep(.12, .62, m), sstep(0, 26, r)));
}
function hillGeo(P, a, b) {
  const nr = ROWS.length, pos = [], w = [], ix = [], hs = []; for (let i = a; i <= b; i++) { const p = P[i]; for (let j = 0; j < nr; j++) { const r = ROWS[j], x = p.x + p.dx * r, z = p.z + p.dz * r, y = j === 0 ? p.h - .7 : rise(p, r, x, z); pos.push(x, y, z); hs.push(y); } }
  for (let i = 0; i <= b - a; i++) for (let j = 0; j < nr; j++) { const q = i * nr + j, y = hs[q]; let s = 0, n = 0; for (const [u, v] of [[-3, 0], [3, 0], [0, -2], [0, 2]]) { const g = i + u, k = j + v; if (g < 0 || k < 0 || g > b - a || k >= nr) continue; s += hs[g * nr + k]; n++; } w.push(clamp(1 - (s / n - y) * .035, 0, 1)); }
  for (let i = 0; i < b - a; i++) for (let j = 0; j < nr - 1; j++) { const o = i * nr + j, q = [o, o + 1, o + nr, o + nr + 1]; if (Math.max(...q.map(k => hs[k])) < -1.2) continue; ix.push(o, o + 1, o + nr, o + nr, o + 1, o + nr + 1); }
  if (!ix.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.setIndex(ix); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); } g.computeBoundingSphere(); return g;
}
function isle(R, cx, cz, rad, hgt) {
  const n = 40, pos = [], w = [], ix = [], hs = [], o1 = R() * 90, o2 = R() * 90, long = 1 + R() * .9, tn = R() * Math.PI, c = Math.cos(tn), s = Math.sin(tn), kx = (R() - .5) * .7; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, d = Math.hypot(u, v), sh = d + NOISE_J(u * 1.7 + o1, v * 1.7 + o2, 4) * .42, x0 = u * rad * long, z0 = v * rad, e = 1 - sh; let y = e <= 0 ? -5 : hgt * (sstep(0, .10, e) * .16 + Math.pow(sstep(.02, 1, e), 1.25) * (.40 + .95 * ridge(u * 1.25 + o1, v * 1.25 + o2, 5)) * (1 + u * kx)); hs.push(y); pos.push(cx + x0 * c - z0 * s, y, cz + x0 * s + z0 * c); w.push(1); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * (n + 1) + i, q = [o, o + 1, o + n + 1, o + n + 2]; if (Math.max(...q.map(k => hs[k])) < -.5) continue; ix.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.setIndex(ix); g.computeVertexNormals(); let bi = 0; hs.forEach((h, i) => { if (h > hs[bi]) bi = i; }); g.userData.top = [pos[bi * 3], hs[bi], pos[bi * 3 + 2]]; return g;
}
/* ---------- trees along the nearer slopes: small dark spires, one draw for all of them ---------- */
function treesMesh(P, mat0) {
  const R = rng('far-trees'), M = [], q = new THREE.Matrix4(), n = P.length - 1; for (let t = 0; t < 9000 && M.length < 1500; t++) { const p = P[Math.floor(R() * n)]; if (p.m < .75 || !p.on) continue; const r = 5 + Math.pow(R(), 1.5) * 175, j = (R() - .5) * 2.4, x = p.x + p.dx * r - p.dz * j, z = p.z + p.dz * r + p.dx * j, y = rise(p, r, x, z); if (y < 4) continue; const e = 2.2, sl = Math.hypot(rise(p, r + e, x + p.dx * e, z + p.dz * e) - y, 0) / e; if (sl > .8) continue; if (noise(x * .03 + 5, z * .03) + (R() - .5) * .3 < .47) continue; const s = 2.1 + R() * 2.6; q.makeScale(s * (.34 + R() * .12), s, s * .4); q.setPosition(x, y - .3, z); M.push(q.clone()); }
  if (!M.length) return null; const g = new THREE.BufferGeometry(), pos = [], ix = [], nor = []; for (const [y0, y1, r0] of [[.08, .62, 1], [.40, .84, .76], [.66, 1.08, .5]]) { const o = pos.length / 3; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; pos.push(Math.cos(a) * r0, y0, Math.sin(a) * r0); nor.push(Math.cos(a) * .8, .55, Math.sin(a) * .8); } pos.push(0, y1, 0); nor.push(0, 1, 0); for (let i = 0; i < 6; i++) ix.push(o + i, o + 6, o + (i + 1) % 6); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ix);
  const mat = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: mat0.uniforms, vertexShader: `varying vec3 vN, vP; varying float vY, vR;
    #include <fog_pars_vertex>
    void main(){ vec4 w = instanceMatrix * vec4(position, 1.); vP = w.xyz; vN = normal; vY = position.y; vR = fract(instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 1.3); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vN, vP; varying float vY, vR; ${GLSL_COMMON}
    #include <fog_pars_fragment>
    uniform vec3 uFSun, uFSky, uFGnd;
    void main(){ vec3 n = normalize(vN), c = mix(vec3(.05,.21,.12), vec3(.13,.36,.14), vR * .6 + vY * .35); c = mix(c, vec3(.9,.94,1.), uSnow * smoothstep(.35, .75, n.y + vR * .2) * .8); float d0 = dot(n, uSunDir); gl_FragColor = vec4(c * (uFSun * (smoothstep(.05, .15, d0) * mix(.66, 1., smoothstep(.43, .57, d0))) + mix(uFGnd, uFSky, .5 + .5 * n.y) * (.45 + .55 * vY)), 1.);
    #include <fog_fragment>
    }` });
  const m = new THREE.InstancedMesh(g, mat, M.length); M.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; return m;
}
/* ---------- a sail: a hull and two sheets of canvas that swell ---------- */
function sailGeo() {
  const pos = [], col = [], tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(...k); }, quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); }, wood = [.20, .10, .06], deck = [.42, .28, .16], can = [.92, .86, .74], red = [.62, .16, .11];
  const L = [[-3.2, .95, 0], [-2.2, .7, .78], [0, .62, 1.0], [2.2, .8, .62], [3.7, 1.25, 0]], K = [[-2.8, -.2, 0], [-2, -.2, .4], [0, -.2, .6], [2, -.2, .36], [3.0, -.2, 0]]; for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const f = (v) => [v[0], v[1], v[2] * s]; quad(f(K[i]), f(K[i + 1]), f(L[i + 1]), f(L[i]), wood); tri([0, .62, 0], f(L[i]), f(L[i + 1]), deck); }
  quad([-.05, .6, 0], [.07, .6, 0], [.05, 7.6, 0], [-.03, 7.6, 0], wood); const sheet = (A, B, C, k, b) => { const n = 5, at = (u, v) => { const p = [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * u + (C[i] - A[i]) * v); p[2] += b * Math.sin(Math.PI * Math.min(1, u + v * .5)) * Math.sin(Math.PI * (1 - v) * .8 + .3); return p; }; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { tri(at(i / n, j / n), at((i + 1) / n, j / n), at(i / n, (j + 1) / n), k); if (j < n - i - 1) tri(at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n), k); } };
  sheet([-.12, 1.3, 0], [-3.4, 1.6, 0], [-.10, 7.4, 0], can, .9); sheet([.16, 1.5, 0], [3.5, 1.5, 0], [.12, 6.7, 0], red, .7); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function build() {
  if (H.made) return; H.made = true; X0 = L0; X1 = L0 + LS; Z0 = L0 * ZS; Z1 = (L0 + LS) * ZS; const t0 = performance.now(), g0 = H.group = new THREE.Group(); S.scene.add(g0); g0.visible = false; const P = H.rim = rim(2.6), mat = hillMat(), n = P.length - 1, parts = 14, raw = (o) => { o.raycast = () => {}; o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; g0.add(o); return o; };
  for (let k = 0; k < parts; k++) { const g = hillGeo(P, Math.round(k * n / parts), Math.round((k + 1) * n / parts)); if (g) raw(new THREE.Mesh(g, mat)).renderOrder = 6; }
  { const T = treesMesh(P, mat); if (T) { H.trees = raw(T); T.renderOrder = 5; } }
  // the sea: out from the edge of the map on all sides, coarser and coarser
  { const rr = [-.5, 60, 160, 340, 700, 1250, 1640], st = Math.round(n / 96), pos = [], ix = []; let cols = 0; for (let i = 0; i <= n; i += st) { const p = P[Math.min(n, i)]; for (const r of rr) pos.push(p.x + p.dx * r, -.35, p.z + p.dz * r); cols++; } for (const r of rr) pos.push(P[0].x + P[0].dx * r, -.35, P[0].z + P[0].dz * r); cols++; for (let i = 0; i < cols - 1; i++) for (let j = 0; j < rr.length - 1; j++) { const o = i * rr.length + j; ix.push(o, o + 1, o + rr.length, o + rr.length, o + 1, o + rr.length + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeBoundingSphere(); H.sea = raw(new THREE.Mesh(g, seaMat())); H.sea.renderOrder = 7; }
  // where there is sea, islands: tried round the compass, kept where the rim beside them is water
  const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, seaAt = SKY.seaAt = (a) => { const x = Math.cos(a), z = Math.sin(a); let b = null, bd = -2; for (let i = 0; i < n; i += 4) { const p = P[i], l = Math.hypot(p.x - cx, p.z - cz), d = ((p.x - cx) * x + (p.z - cz) * z) / l; if (d > bd) { bd = d; b = p; } } return b.m < .04; }; const R = rng('isles-far'), at = []; H.isles = [];
  for (let t = 0; t < 400 && at.length < 8; t++) { const a = R() * TAU, big = at.length % 3 === 0, far = big ? 640 + R() * 260 : 330 + R() * 330; if (!seaAt(a) || !seaAt(a + .16) || !seaAt(a - .16) || at.some(q => Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))) < .26)) continue; at.push(a); const rad = big ? 95 + R() * 60 : 26 + R() * 34, g = isle(R, cx + Math.cos(a) * far, cz + Math.sin(a) * far, rad, big ? 78 + R() * 60 : 20 + R() * 26); raw(new THREE.Mesh(g, mat)).renderOrder = 6; H.isles.push({ top: g.userData.top, big, far }); }
  // a light on the nearest small one, and the sails
  const near = H.isles.filter(q => !q.big).sort((a, b) => a.far - b.far)[0], vm = H.vm = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: Object.assign(fogU()), vertexShader: `attribute vec3 color; varying vec3 vC, vN; 
    #include <fog_pars_vertex>
    void main(){ vC = color; vec4 p = vec4(position, 1.); vec3 n = normal;
    #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #endif
    vN = normalize(n); vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vC, vN; ${GLSL_COMMON}
    #include <fog_pars_fragment>
    uniform vec3 uFSun, uFSky, uFGnd; void main(){ vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); float d = dot(n, uSunDir); gl_FragColor = vec4(vC * (uFSun * (max(d, 0.) + .35 * max(-d, 0.)) + mix(uFGnd, uFSky, .5 + .5 * n.y)), 1.);
    #include <fog_fragment>
    }` });
  if (near) { const [x, y, z] = near.top, pos = [], col = [], ring = (r0, y0, r1, y1, k) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, p = (r, h, q) => [x + Math.cos(q) * r, y - 1 + h, z + Math.sin(q) * r]; pos.push(...p(r0, y0, a), ...p(r1, y1, a), ...p(r1, y1, b), ...p(r0, y0, a), ...p(r1, y1, b), ...p(r0, y0, b)); for (let c = 0; c < 6; c++) col.push(...k); } }; ring(1.7, 0, 1.45, 4, [.86, .84, .78]); ring(1.45, 4, 1.25, 7, [.60, .14, .10]); ring(1.25, 7, 1.1, 10, [.86, .84, .78]); ring(1.6, 10, 1.6, 10.3, [.2, .2, .22]); ring(.9, 10.3, .9, 11.8, [.95, .82, .5]); ring(1.3, 11.8, 0, 13.2, [.5, .13, .1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); raw(new THREE.Mesh(g, vm)).renderOrder = 5;
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uB: { value: 0 }, uAt: { value: V3(x, y + 10, z) } }, vertexShader: 'uniform vec3 uAt; varying vec2 vQ; void main(){ vQ = position.xy; vec4 p = viewMatrix * vec4(uAt, 1.); p.xy += position.xy * 26.; p.z += 4.; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 vQ; uniform float uB; void main(){ float r = length(vQ); gl_FragColor = vec4(vec3(1., .82, .5) * (exp(-r * r * 260.) * 5. + exp(-r * 7.) * .30) * uB * smoothstep(1., .6, r), 1.); }' }); H.lamp = raw(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sm)); H.lamp.frustumCulled = false; H.lamp.renderOrder = 4; }
  { const N = 5, m = H.sails = new THREE.InstancedMesh(sailGeo(), vm, N); m.frustumCulled = false; raw(m).renderOrder = 5; H.sail = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + R() * .6, r: 215 + i * 62 + R() * 40, v: (i % 2 ? 1 : -1) * (1.7 + R() * 1.4), s: 1 + R() * .5 })); }
  H.ms = performance.now() - t0;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3(), _s = V3();
function sails() {
  const T = SKY.clock.T, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2; H.sail.forEach((b, i) => { const a = (b.a + T * b.v / b.r) % TAU, on = SKY.seaAt(a) ? 1 : 0; b.k = b.k == null ? on : b.k + (on - b.k) * .02; _p.set(cx + Math.cos(a) * b.r, -.25 + Math.sin(T * .7 + i) * .12, cz + Math.sin(a) * b.r); _e.set(Math.sin(T * .6 + i * 2) * .05 + .07, -a + (b.v > 0 ? -Math.PI / 2 : Math.PI / 2), Math.sin(T * .8 + i) * .035); const s = b.s * 1.5 * sstep(.05, 1, b.k) + 1e-4; H.sails.setMatrixAt(i, _m.compose(_p, _q.setFromEuler(_e), _s.set(s, s, s))); }); H.sails.instanceMatrix.needsUpdate = true;
}
SKY.frames.push((on, top) => {
  if (!H.group) return; const show = on || (H.made && top > -.16 && !V.underground && U.uSkFog.value.w < .5); H.group.visible = show; if (!show && !(SKY.wreath && SKY.wreath.mesh)) return; const s = S.sun, h = S.hemi, k = 1 / Math.PI; FU.uFSun.value.copy(s.color).multiplyScalar(s.intensity * k); FU.uFSky.value.copy(h.color).multiplyScalar(h.intensity * k); FU.uFGnd.value.copy(h.groundColor).multiplyScalar(h.intensity * k); if (!show) return; if (H.trees) H.trees.visible = GFX.at !== 'low'; sails();
  if (H.lamp) { const t = (SKY.clock.T % 9) / 9, b = Math.max(Math.exp(-Math.pow((t - .2) * 26, 2)), Math.exp(-Math.pow((t - .32) * 26, 2))); H.lamp.visible = SKY.night > .3; H.lamp.material.uniforms.uB.value = (.12 + b) * SKY.night * (1 - .8 * SKY.wet); }
});
V.parts.push({ name: 'horizon', build() { H.made = false; H.group = H.lamp = H.trees = null; build(); H.group.visible = true; } });
}
