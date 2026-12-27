/* ============================================================
   WATER IN THE AIR, and what the frost makes of it.
     V.spray({ jets, feet, mist }) -> mesh     thrown and falling water. Every strand, bead and drop flies its own parabola in the shader: nothing to do each frame
        jets  [{ p: [x, y, z], v: [vx, vy, vz], to: the height it lands at, r: half its thickness at the mouth, n: how many loose drops, splash: how much it splashes (1), g }]
        feet  [{ p: [x, y, z], r: how wide, n: drops, up: how high they leap, mist: 0..1 }]     where a lot of water comes down (falls, weirs)
     V.jetOf(points, r)        the throw that goes through a drawn line (first and last point)
     V.sheetMat()              water running over an edge as a sheet: geometry with `run` (seconds of fall so far, how near its ragged edge 0..1) and `uv.x` across, in units
     V.froth(rx, rz, k, [dx, dz])  the white churned water where something falls into a pool, k how thick 0..1; it drifts off that way
     V.iceWork({ lips, falls, mounds, drift }) -> mesh     there only while it freezes
        lips [{ r, y, n, len } round | { pts, n, len }]  icicles under an edge;  falls [[x, y0, z, y1, r]] a frozen thread from y0 down to y1;  mounds [[x, y, z, r]];  drift [r, y] snow blown against a round wall
   Water that flies is not there while uIce > .55, ice is not there below it: the two change over by themselves.
   ============================================================ */
{
const G0 = 7;
V.jetOf = (pts, r) => { if (pts.jet) return Object.assign({ r }, pts.jet); const a = pts[0], b = pts[pts.length - 1], dy = a[1] - b[1], T = Math.max(.16, Math.sqrt(2 * Math.max(.02, dy) / G0) * .92); return { p: a, v: [(b[0] - a[0]) / T, -dy / T + .5 * G0 * T, (b[2] - a[2]) / T], to: b[1], r, T }; };
const timeOf = (j) => { const g = j.g || G0, d = j.p[1] - j.to; return j.T || (j.v[1] + Math.sqrt(Math.max(0, j.v[1] * j.v[1] + 2 * g * d))) / g; };
let mat = null;
const sprayMat = () => mat || (mat = patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'spray', noSnow: true, noPick: true, noRim: true, lampN: 'vec3(0., 1., 0.)', lampWrap: .9,
  vDecl: 'attribute vec4 aV, aK, aW; uniform float uIce; varying vec4 vJ; varying vec4 vT;',
  vWorld: `{ float kd = aK.x, T = aW.x, t = kd < .5 ? aK.z * T : fract(uTime / T + aW.z) * T, sc = length(v3m[0].xyz); vec3 lp = position + aV.xyz * t - vec3(0., .5 * aV.w * t * t, 0.), dv = aV.xyz - vec3(0., aV.w * t, 0.); vec3 pw = (v3m * vec4(lp, 1.)).xyz, dw = mat3(v3m) * dv; if (kd > .5) pw.xz += uWind * t * t * (kd > 2.5 ? .30 : .10); float sp = length(dw); dw /= sp + 1e-4; vec3 ey = cameraPosition - pw; float ed = length(ey); ey /= ed; float f = t / T, w = aW.y * sc, thin = ed * .00085;
    vec3 sd = cross(dw, ey); sd /= length(sd) + 1e-4;
    if (kd < .5) { w = max(w * (1. + 2.4 * f * f), thin * 1.6); pw += sd * aK.y * w; }
    else if (kd < 2.5) { float s = max(w, thin); pw += sd * aK.y * s + dw * aK.z * s * (1. + min(4., sp * .75)); }
    else { float s = w * (.45 + 1.1 * f); vec3 r3 = normalize(cross(vec3(0., 1., 0.), ey)); pw += (r3 * aK.y + cross(ey, r3) * aK.z) * s; }
    vJ = vec4(kd, aK.y, aK.z, aK.w); vT = vec4(t, T, kd > .5 && kd < 2.5 ? min(1., w / thin) : 1., f); v3w.xyz = uIce > .55 ? vec3(0.) : pw; v3n = vec3(0., 1., 0.); }`,
  fDecl: 'varying vec4 vJ; varying vec4 vT; float spS = 0., spM = 0.;',
  fColor: `{ float u = vJ.y, f = vT.w, a = 0., hi = 0.;
    if (vJ.x < .5) { /* the column leaves the mouth whole and glassy, then tears into strands and the strands into beads. What a piece looks like goes with the moment it left (uTime - t): so it flies, and stretches as it falls */
      float tau = uTime - vT.x, open = smoothstep(.05, .75, f), brk = mix(-.25, .66, smoothstep(.12, .85, f));
      for (int i = 0; i < 3; i++) { float s = vJ.w + float(i) * .371; vec2 q = vec2(tau * .62 + s * 7.3, s * 3.1 + vT.x * .10); float n = n1(q), m = n2(vec2(tau * .47 + s * 5.7, s * 1.9 + vT.x * .22));
        float c = (float(i - 1) * .42 + (n - .5) * 1.5) * open, h = mix(.86, .15 + .20 * n, open), x = (u - c) / h; float b = smoothstep(brk - .10, brk + .10, m + (i == 1 ? .10 : 0.)); float e = smoothstep(1., .72, abs(x)) * b; a = max(a, e * mix(.36, .62, open) * (1. - .35 * f)); hi = max(hi, e * (smoothstep(.34, .0, abs(x + .38)) * .9 + pow(abs(x), 3.) * .35 + open * .30)); }
      a *= smoothstep(0., .02, f) * (1. - smoothstep(.96, 1., f) * .5); }
    else if (vJ.x < 2.5) { float d = length(vJ.yz); a = smoothstep(1., .55, d) * vT.z * (vJ.x < 1.5 ? smoothstep(.12, .34, f) : 1.) * smoothstep(1., .80, f); hi = .35 + .65 * smoothstep(.7, .1, length(vJ.yz - vec2(-.25, .3))); a *= .82; }
    else { float d = length(vJ.yz), k = smoothstep(1., .05, d); a = k * k * (.45 + .9 * n1(vJ.yz * .13 + vec2(vJ.w, vJ.w * 3. - uTime * .03))) * smoothstep(0., .25, f) * smoothstep(1., .45, f) * .13; hi = .55; spM = a; }
    if (a < .012) discard; spS = hi; diffuseColor = vec4(mix(vec3(.50, .66, .72), vec3(.96, .985, 1.), clamp(hi, 0., 1.)), a); }`,
  fLight: `{ vec3 vd = normalize(cameraPosition - vWp); float back = pow(max(dot(-vd, uSunDir), 0.), 5.), day = 1. - uNight; outgoingLight += (uSunCol * back * .9 + uSkyCol * .16) * diffuseColor.rgb * mix(.55, 1., spS) * mix(1., .25, uNight);
    if (spM > 0.) { float c = dot(vd, uSunDir), k = (c - .737) / .034; if (k > 0. && k < 1.) outgoingLight += uSunCol * day * .42 * smoothstep(0., .2, k) * smoothstep(1., .8, k) * clamp(vec3(1.5 - abs(k * 4. - .4), 1.5 - abs(k * 4. - 1.9), 1.5 - abs(k * 4. - 3.2)), 0., 1.); } /* (with the sun behind you there is a bow in it) */ }` }));

V.spray = (o) => {
  const P = [], VV = [], K = [], W = [], I = [], R = rng('spray' + (o.seed || '') + (o.jets || []).length), B = new THREE.Box3(), v3 = new THREE.Vector3(); let n = 0;
  const quad = (p, v, g, kd, T, r, ph, sd) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...p); VV.push(...v, g); K.push(kd, a, b, sd); W.push(T, r, ph, 0); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  const burst = (p, m, r, up, sp) => { for (let i = 0; i < m; i++) { const a = R() * TAU, q = .35 + R() * .75, h = up * (.5 + R() * .7), T = 2 * h / G0 + .03, d = Math.sqrt(R()) * r; quad([p[0] + Math.cos(a) * d, p[1] + .01, p[2] + Math.sin(a) * d], [Math.cos(a) * sp * q, h, Math.sin(a) * sp * q], G0, 2, T * (1 + R() * .2), .0055 + R() * .0065, R(), R()); } }, cloud = (p, m, r, up) => { for (let i = 0; i < m; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r; quad([p[0] + Math.cos(a) * d, p[1] + .05 + r * .15, p[2] + Math.sin(a) * d], [Math.cos(a) * .10, up * (.5 + R()), Math.sin(a) * .10], 0, 3, 2.2 + R() * 2.2, r * (.7 + R() * .8), R(), R()); } };
  for (const j of o.jets || []) {
    const g = j.g || G0, T = timeOf(j), sd = R(), m = 14, r = j.r || .02, at = (t) => [j.p[0] + j.v[0] * t, j.p[1] + j.v[1] * t - .5 * g * t * t, j.p[2] + j.v[2] * t]; for (let i = 0; i <= m; i++) { B.expandByPoint(v3.set(...at(T * i / m))); for (const u of [-1, 1]) { P.push(...j.p); VV.push(...j.v, g); K.push(0, u, i / m, sd); W.push(T, r, 0, 0); } if (i) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; }
    const l = Math.hypot(...j.v) * .035 + .02; for (let i = 0, N = j.n == null ? 12 : j.n; i < N; i++) quad(j.p, [j.v[0] + (R() - .5) * l * 2, j.v[1] + (R() - .5) * l * 2, j.v[2] + (R() - .5) * l * 2], g, 1, T, .005 + R() * .007, R(), R());
    const e = at(T), s = j.splash == null ? 1 : j.splash; if (s) burst([e[0], j.to, e[2]], Math.round(8 * s), r * 1.6, .55 + .35 * s, .30); }
  for (const f of o.feet || []) { burst(f.p, f.n || 0, f.r, f.up || 1, f.out || .5); if (f.mist) cloud(f.p, Math.max(1, Math.round(f.mist * 6)), f.r, .16 + .2 * f.mist); B.expandByPoint(v3.set(...f.p)); }
  if (o.mist) for (const j of (o.jets || []).filter((_, i) => i % 3 === 0)) { const T = timeOf(j); cloud([j.p[0] + j.v[0] * T, j.to, j.p[2] + j.v[2] * T], 1, o.mist, .12); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); q.setAttribute('aV', new THREE.Float32BufferAttribute(VV, 4)); q.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); q.setAttribute('aW', new THREE.Float32BufferAttribute(W, 4)); q.setIndex(I); B.expandByScalar(.5); q.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); q.boundingBox = B;
  const M = new THREE.Mesh(q, sprayMat()); M.renderOrder = 4; M.castShadow = false; M.receiveShadow = true; M.userData.noTop = true; return M;
};

/* ---------- a sheet over an edge ---------- */
let sheetM = null;
V.sheetMat = () => sheetM || (sheetM = patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'spsheet', noSnow: true, noPick: true, noRim: true, lampWrap: .8,
  vDecl: 'attribute vec2 run; varying vec3 vRn; uniform float uIce;', vBegin: 'vRn = vec3(uv.x, run); transformed += normal * sin(run.x * 14. - uTime * 9. + uv.x * 3.) * .012 * min(1., run.x * 4.) * (1. - uIce);', fDecl: 'varying vec3 vRn; uniform float uIce; float shW = 0.;',
  fColor: `{ float x = vRn.x, t = vRn.y, tau = uTime - t, fr = smoothstep(.45, .6, uIce); if (fr > .5) tau = 0.;
    /* long threads: narrow across, drawn out along the fall; they keep their place across and run with the water */
    float a = n1(vec2(x * .42 + sin(t * 2.) * .02, tau * .36)), b = n2(vec2(x * .21 + .3, tau * .20 + .1)), c = n2(vec2(x * .55, tau * .55 + x * .3)), thr = smoothstep(.40, .66, a * .45 + b * .35 + c * .28), late = smoothstep(.04, .5, t);
    float gap = smoothstep(mix(-.1, .44, late), mix(.05, .60, late), b * .55 + a * .55 + (1. - late) * .2), ed = smoothstep(0., .22, vRn.z + (c - .5) * .25); shW = mix(.10, .85, thr * (.35 + .65 * late)); diffuseColor.rgb = mix(vec3(.13, .29, .31), vec3(.80, .875, .90), shW); diffuseColor.a = ed * mix(.58, .92, thr) * mix(1., gap, .8);
    if (fr > .01) { float rib = n2(vec2(x * .30, t * .05)), ln = smoothstep(.35, .7, rib); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.42, .62, .72), vec3(.90, .95, .98), ln), fr); diffuseColor.a = mix(diffuseColor.a, ed * .93, fr); shW = mix(shW, .4, fr); } }`,
  fLight: '{ vec3 vd = normalize(cameraPosition - vWp); outgoingLight += diffuseColor.rgb * (uSkyCol * .06 + uSunCol * .7 * pow(max(dot(-vd, uSunDir), 0.), 4.)) * mix(1., .25, uNight) * (.4 + .6 * shW); }' }));

/* ---------- churned water ---------- */
let frothM = null;
V.froth = (rx, rz, k, to) => {
  const P = [], N = [], F = [], I = [], sg = 36, m = 5; for (let j = 0; j <= m; j++) for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, v = j / m, q = .04 + v * .96; P.push(Math.cos(a) * rx * q + (to ? to[0] * v * v : 0), 0, Math.sin(a) * rz * q + (to ? to[1] * v * v : 0)); N.push(0, 1, 0); F.push(v, k == null ? 1 : k); if (i && j) { const d = j * (sg + 1) + i; I.push(d, d - sg - 2, d - 1, d, d - sg - 1, d - sg - 2); } }
  frothM = frothM || patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'froth', noSnow: true, noPick: true, noRim: true, vDecl: 'attribute vec2 aF; varying vec2 vF; varying vec2 vC; uniform float uIce;', vWorld: 'vF = aF; vC = v3m[3].xz; v3w.y += (n1(v3w.xz * .9 + uTime * .35) - .5) * .05 * (1. - aF.x) * aF.y; if (uIce > .55) v3w.xyz = vec3(0.);', fDecl: 'varying vec2 vF; varying vec2 vC;',
    fColor: `{ vec2 e = vWp.xz - vC, d = e / (length(e) + .05); e += (vec2(n2(vWp.xz * .71), n1(vWp.zx * .97 + .4)) - .5) * .34; float a1 = fract(uTime * .45), a2 = fract(uTime * .45 + .5); float x1 = n2(e * .34 - d * a1 * .22) * .6 + (1. - texture2D(tNoise, e * .55 - d * a1 * .36 + .3).a) * .55, x2 = n2(e * .34 - d * a2 * .22 + .41) * .6 + (1. - texture2D(tNoise, e * .55 - d * a2 * .36 + .71).a) * .55, x = mix(x1, x2, abs(a1 - .5) * 2.); float th = mix(.30, 1.02, pow(vF.x, .8)) + (1. - vF.y) * .22, a = smoothstep(th - .06, th + .14, x); if (a < .01) discard; diffuseColor = vec4(mix(vec3(.74, .87, .89), vec3(.97, .99, 1.), smoothstep(th, th + .3, x)) * vec3(.80, .90, 1.), a * .93 * smoothstep(1., .8, vF.x)); }`, fLight: 'outgoingLight += diffuseColor.rgb * uSkyCol * .08 * (1. - uNight * .7);' });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2)); g.setIndex(I); const M = new THREE.Mesh(g, frothM); M.renderOrder = 3; M.castShadow = false; M.receiveShadow = true; M.userData.noTop = true; return M;
};

/* ---------- ice ---------- */
let iceM = null;
const iceMat = () => iceM || (iceM = patch(new THREE.MeshLambertMaterial({ transparent: true, side: THREE.FrontSide }), { key: 'spice', noSnow: true, noPick: true, noRim: true, lampWrap: .8,
  vDecl: 'attribute float aS; uniform float uIce; varying float vS; varying vec3 vLo;', vWorld: 'vS = aS; vLo = position; if (uIce < .55) v3w.xyz = vec3(0.);', fDecl: 'varying float vS; varying vec3 vLo; float icW = 0.;',
  fColor: `{ vec3 n = normalize(vWn), vd = normalize(cameraPosition - vWp); float e = 1. - max(dot(n, vd), 0.), core = n2(vec2(vLo.x * .9 + vLo.z * .7, vLo.y * .16)), band = n1(vec2(vLo.x + vLo.z, vLo.y * 2.3) * .5); icW = clamp(vS + smoothstep(.45, .75, core) * .55 + smoothstep(.5, .8, band) * .25 + smoothstep(.45, .9, n.y + (core - .5) * .5) * snowAt(vWp), 0., 1.); diffuseColor.rgb = mix(mix(vec3(.30, .50, .60), vec3(.62, .80, .88), e), vec3(.93, .965, 1.), icW); diffuseColor.a = mix(mix(.62, .92, e), 1., icW); }`,
  fLight: `{ vec3 n = normalize(vWn), vd = normalize(cameraPosition - vWp); float fr = .05 + .75 * pow(1. - max(dot(n, vd), 0.), 4.), sp = pow(max(dot(reflect(-vd, n), uSunDir), 0.), 90.); outgoingLight += (uSkyCol * fr * .55 + uSunCol * (sp * 1.8 + .28 * pow(max(dot(-vd, uSunDir), 0.), 3.))) * (1. - vS) * mix(1., .3, uNight); }` }));
V.iceWork = (o) => {
  const P = [], N = [], A = [], I = [], R = rng('ice' + (o.seed || ''));
  /* a stick of ice from (x, y, z), h long (down when it is less than nothing), r0 thick at its root, r1 at its end; it ripples, and leans a little */
  const stick = (x, y, z, h, r0, r1, rows, sg, end) => { const b = P.length / 3, lx = (R() - .5) * .06 * h, lz = (R() - .5) * .06 * h, ph = R() * 9, s = h < 0 ? -1 : 1; for (let j = 0; j <= rows; j++) { const v = j / rows, r = (j === rows && end !== 1 ? 0 : 1) * (lerp(r0, r1, Math.pow(v, .7)) * (1 + .16 * Math.sin(v * Math.abs(h) * 46 + ph) + .10 * Math.sin(v * Math.abs(h) * 19 + ph * 2))); for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, c = Math.cos(a), q = Math.sin(a), k = 1 + .14 * Math.sin(a * 3 + ph + v * 3); P.push(x + lx * v * v + c * r * k, y + h * v, z + lz * v * v + q * r * k); N.push(c, -s * -.18, q); A.push(0); if (i && j) { const d = b + j * (sg + 1) + i; if (s > 0) I.push(d, d - sg - 2, d - 1, d, d - sg - 1, d - sg - 2); else I.push(d, d - 1, d - sg - 2, d, d - sg - 2, d - sg - 1); } } } };
  const row = (at, n, len) => { for (let i = 0; i < n; i++) { const [x, y, z] = at((i + R() * .7) / n), q = R(), l = len * (.18 + .82 * q * q); stick(x, y + .01, z, -l, .010 + l * .055, .003, 6, 6); } };
  for (const l of o.lips || []) row(l.pts ? (u) => { const f = u * (l.pts.length - 1), i = Math.min(l.pts.length - 2, f | 0), a = l.pts[i], b = l.pts[i + 1], t = f - i; return [0, 1, 2].map(k => lerp(a[k], b[k], t)); } : (u) => [Math.cos(u * TAU) * l.r, l.y, Math.sin(u * TAU) * l.r], l.n, l.len);
  const mound = (x, y, z, r) => { const b = P.length / 3, m = 5, sg = 14, ph = R() * 9; for (let j = 0; j <= m; j++) { const v = j / m, a0 = v * Math.PI / 2; for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, q = r * Math.cos(a0) * (1 + .16 * Math.sin(a * 3 + ph) + .08 * Math.sin(a * 7 + ph * 3)), c = Math.cos(a), s = Math.sin(a); P.push(x + c * q, y - .01 + Math.sin(a0) * r * .62, z + s * q); N.push(c * Math.cos(a0) * .8, .35 + Math.sin(a0), s * Math.cos(a0) * .8); A.push(.15 + .35 * v); if (i && j) { const d = b + j * (sg + 1) + i; I.push(d, d - sg - 2, d - 1, d, d - sg - 1, d - sg - 2); } } } };
  for (const [x, y0, z, y1, r] of o.falls || []) { const h = y0 - y1; stick(x, y0, z, -h * .56, r * 1.15, r * .45, 12, 8, 1); stick(x, y1, z, h * .46, r * 1.5, r * .45, 10, 8, 1); mound(x, y1, z, r * 3.4); for (let i = 0; i < 4; i++) { const a = R() * TAU; stick(x + Math.cos(a) * r * 1.5, y0 + .01, z + Math.sin(a) * r * 1.5, -h * (.12 + R() * .3), r * .5, .003, 7, 6); } }
  for (const [x, y, z, r] of o.mounds || []) mound(x, y, z, r);
  if (o.drift) { const [r, y] = o.drift, b = P.length / 3, sg = 56, S = [[0, .075], [.07, .068], [.15, .04], [.24, .012], [.33, -.012]]; for (let j = 0; j < 5; j++) for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, w = (r / 2) * (.75 + .5 * noise(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7 + 5)) * (.55 + .45 * Math.sin(a + 2.2)), q = r - S[j][0] * w - .002; P.push(Math.cos(a) * q, y + S[j][1] * (.6 + w * .7), Math.sin(a) * q); N.push(-Math.cos(a) * .35 * (j > 0 ? 1 : 0), 1, -Math.sin(a) * .35 * (j > 0 ? 1 : 0)); A.push(1); if (i && j) { const d = b + j * (sg + 1) + i; I.push(d, d - 1, d - sg - 2, d, d - sg - 2, d - sg - 1); } } }
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; if ((uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); const m = new THREE.Mesh(g, iceMat()); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 3; m.userData.noTop = true; m.frustumCulled = true; return m;
};
}
