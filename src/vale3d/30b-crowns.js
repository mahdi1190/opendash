/* ============================================================
   CROWNS. A crown is a few big masses of leaves, each a solid thing (assets/garden/models/crown.*, made by tools/blender/models/nature_crown.py): a round cloud of puffs, a pointed one, a
   fir's skirt, a willow's lock, a poplar's flame, a length of clipped hedge; and a cap of snow, a fruit. Which masses a tree has, how large and where, growTree says (30-nature.js: T.mass).
   All the masses of one sort in the vale are one call to the card, in four sizes by how far off they are; the season only changes their colours, or lets them go.
     V.masses(list, o)     the same as one geometry of its own, for a model (Kit.leaves), a pot plant, a tree that is shaken
     massMat(own)          what they are drawn with { mat, depth }; own: { value: row of kindRow } when the shape does not say it itself
   A mass is 12 numbers: x y z, sx sy sz, a turn (x y z w), which sort, a number of its own.
   ============================================================ */
const MASS = ['round', 'point', 'skirt', 'lock', 'flame', 'block', 'cap', 'ball'], MASS_N = 12, MASS_I = 24, MASS_LEAF = 6;   // (up to MASS_LEAF they are leaves)
const _massG = new Map();
/** One mass's shape in one of its four sizes: { P, N, U, S, I }. */
const massShape = (t, l) => { const k = t + '~' + l; let q = _massG.get(k); if (!q) { const m = V.sculpt('crown.' + MASS[t] + (l ? '~' + l : '')), p = m && m.parts[0]; _massG.set(k, q = p || { P: new Float32Array(9), N: new Float32Array(9), U: new Float32Array(6), S: new Float32Array(3), I: new Uint16Array(3) }); } return q; };

const MASS_VD = (inst, dep) => `uniform highp sampler2D tKind; uniform vec3 uFocus; uniform float uCalm, uLeaf, uAutumn, uBlossom, uKind; attribute vec2 lob; ${inst ? 'attribute vec4 iA, iB, iC;' : 'attribute vec3 aP;'} attribute vec4 aO, aC, aK; ${dep ? '' : 'attribute float aS; varying vec4 vMs, vMt; varying vec3 vDp, vLt, vBl; varying float vMsn, vNr; varying vec3 vLp; uniform float uNearCut;'}
vec4 kindAt(int k, float s){ return texelFetch(tKind, ivec2(k, int(s + .5)), 0); }
float gustAt(vec2 p){ return smoothstep(.36, .74, n1(p * .012 - uWind * uTime * .03)); }
${GLSL_SWAY}`;
const MASS_VN = `objectNormal = normalize(vec3(iA.x, iB.x, iC.x) * normal.x / dot(vec3(iA.x, iB.x, iC.x), vec3(iA.x, iB.x, iC.x)) + vec3(iA.y, iB.y, iC.y) * normal.y / dot(vec3(iA.y, iB.y, iC.y), vec3(iA.y, iB.y, iC.y)) + vec3(iA.z, iB.z, iC.z) * normal.z / dot(vec3(iA.z, iB.z, iC.z), vec3(iA.z, iB.z, iC.z)));`;
const MASS_VB = `{ vec4 p4 = vec4(position, 1.); transformed = vec3(dot(iA, p4), dot(iB, p4), dot(iC, p4)); }`;
const MASS_VW = (inst, dep) => `
 { ${inst ? 'vec3 root = aO.xyz, mid = vec3(iA.w, iB.w, iC.w), cc = aC.xyz; float sc = 1., cr = aC.w, hT = aO.w;' : 'float sc = length(v3m[1].xyz); vec3 root = (v3m * vec4(aO.xyz, 1.)).xyz, mid = (v3m * vec4(aP, 1.)).xyz, cc = (v3m * vec4(aC.xyz, 1.)).xyz; float cr = aC.w * sc, hT = aO.w * sc;'}
  float kd = aK.x < -.5 ? uKind : aK.x, sort = floor(aK.w + .01), h1 = aK.z, own = fract(root.x * 3.17 + root.z * 1.73), ph = fract(root.x * .317 + root.z * .173) * 6.283, sn = snowAt(root + vec3(0., 1., 0.)); vec4 k0 = kindAt(0, kd), k1 = kindAt(1, kd), k4 = kindAt(4, kd);
  /* the masses of a tree that sheds go one after another, and its heaps of snow lie where they were; fruit hangs from the blossom's end till the leaves go */
  float leafy = max(k0.w, smoothstep(0., .22, uLeaf * 1.22 - h1)), there = sort < ${MASS_LEAF}. ? leafy : sort < ${MASS_LEAF + 1}. ? (1. - leafy) * smoothstep(.10 + .3 * h1, .5 + .4 * h1, sn) : leafy * smoothstep(.6, .2, uBlossom); v3w.xyz = mix(mid, v3w.xyz, there);${dep ? '' : ' vLp = v3w.xyz;'}
  float g = gustAt(root.xz * .4 + v3w.xz * .6); vec3 mv = swayTree(root, v3w.xyz, hT, ph, g) * k1.w; float cp = h1 * 6.283 + lob.y * 9.; if (sort < ${MASS_LEAF}.) mv += normalize(v3n + vec3(uWind.x, .3, uWind.y)) * lob.x * uCalm * k1.w * (.006 + .030 * g) * sin(uTime * (1.5 + h1) + cp + v3w.x * .8);
  if (v3w.y - root.y < 1.1) { vec3 tr = tread(v3w.xyz, .7); mv.xz += tr.xy * .16; mv.y -= min(1., tr.z) * .04; } v3w.xyz += mv;
  ${dep ? '' : `float bend = sort < 2. ? .34 : sort < 5. ? .2 : 0.; v3n = normalize(v3n + normalize(v3w.xyz - cc + vec3(0., cr * .1, 0.)) * bend * 1.4);
  float hh = clamp((v3w.y - root.y) / max(hT, .3), 0., 1.), up = v3n.y * .5 + .5, deepIn = length(v3w.xyz - cc) / max(cr, .1);
  vec3 dp = k0.rgb, lt = k1.rgb; float ever = k0.w, lush = uBlossom * (1. - ever); lt = mix(lt, lt * vec3(1.22, 1.16, .80), lush * .7); dp = mix(dp, mix(dp, lt, .35), lush * .6);
  { vec4 k2 = kindAt(2, kd), k3 = kindAt(3, kd); float turn = uAutumn * (1. - ever) * smoothstep(-.25, .12, own * .5 + h1 * .3 + hh * .2 - .12); vec3 f = mix(k2.rgb, k3.rgb, smoothstep(.45, .75, fract(own * 7.) * .75 + h1 * .3)); lt = mix(lt, f, turn); dp = mix(dp, f * f * .55 + f * vec3(.34, .20, .22), turn); }
  float tone = aK.y * (1. + .07 * (h1 - .5) + .08 * (own - .5)); vDp = dp * tone; vLt = lt * tone * vec3(1. + .10 * (own - .5), 1., 1. - .10 * (own - .5)); vBl = k4.rgb; if (sort > ${MASS_LEAF}.5) { vLt = k4.rgb; vDp = k4.rgb * .5; }
  float bl = k4.w <= 0. ? 0. : kindAt(5, kd).z > .5 ? max(uBlossom, uLeaf * (1. - uAutumn) * .9) * .42 * k4.w * smoothstep(-.35, .5, v3n.y) : uBlossom * k4.w * smoothstep(-.6, .1, v3n.y + (h1 - .3));
  vMs = vec4(lob, sort, bl); vMt = vec4(up * .42 + hh * .26 + clamp(deepIn, 0., 1.) * .16, aS * mix(.80, 1., smoothstep(.35, .9, deepIn)), h1, v3w.y - root.y); vMsn = sort < ${MASS_LEAF}. ? sn : 0.; vNr = distance(cameraPosition, mid) - (sort > 2.5 && sort < 3.5 ? 3.5 : 0.) - .35 * ${inst ? 'length(vec3(iA.x, iB.x, iC.x))' : '.3 * sc'};`} }`;
const _massMats = {};
/** own: a uniform with the row of the kind, for a shape that has it not written in its corners. */
function massMat(inst, own) {
  const key = 'mass' + (inst ? 'i' : ''), m = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), { key, noSnow: true, rim: .22, lampWrap: .6, uniforms: Object.assign({}, TREE_U, own ? { uKind: own } : null), vDecl: MASS_VD(inst, 0), vNormal: inst ? MASS_VN : '', vBegin: inst ? MASS_VB : '', vWorld: MASS_VW(inst, 0),
    fDecl: 'varying vec4 vMs, vMt; varying vec3 vDp, vLt, vBl; varying float vMsn, vNr; varying vec3 vLp; uniform float uAutumn;\n' + `/* a few painted leaves, each a pointed oval lying its own way, on whichever plane the leaves face: near by they give a crown its grain, further off they melt */
float leafDab(vec3 p, vec3 n){ vec3 a = abs(n); vec2 q = (a.y > max(a.x, a.z) ? p.xz : a.x > a.z ? p.zy : p.xy) * 3.4; float far = smoothstep(.30, .10, fwidth(q.x) + fwidth(q.y)); if (far <= 0.) return 0.; float r = floor(q.y); q.x += .5 * mod(r, 2.); vec2 i = floor(q), f = q - i - .5; vec3 h = fract(sin(vec3(dot(i, vec2(12.9898, 78.233)), dot(i, vec2(39.346, 11.135)), dot(i, vec2(73.156, 52.235)))) * 43758.5453); if (h.x > .62) return 0.; float w = (h.y - .5) * 2.2, c = cos(w), s = sin(w); f = mat2(c, s, -s, c) * f; float d = abs(f.x) - .20 * (1. - 5.6 * f.y * f.y), e = fwidth(f.x) * 1.2 + .01; return smoothstep(e, -e, d) * far; }
` + GLSL_HOLE, fColor: HOLE_TREE.replace('smoothstep(.45,', 'smoothstep(.84,').replace('float nd = 1. / gl_FragCoord.w', 'float nd = vNr').replace('smoothstep(nn * .55, nn, nd)', 'smoothstep(nn * .985, nn, nd)')   /* (right before the lens a mass goes as a whole, never sliced) */ + ` if (!gl_FrontFacing && abs(vMs.z - 3.) > .5) discard;   /* (a mass is solid: its inside is never seen, only a willow's locks have two sides) */
    { float u = vMs.x, own = vMs.y, sort = vMs.z, aa = fwidth(u) * 1.5 + .02; vec3 c;
      if (sort < ${MASS_LEAF - .5}) { float t = vMt.x + (u - .5) * .16 + (own - .5) * .035, e = fwidth(t) + .018, lf = sort < 2.5 || sort > 3.5 ? leafDab(vLp, normalize(vWn)) : 0.; t += lf * .075; c = mix(mix(vDp, vLt, .42), vLt, smoothstep(.60 - e, .60 + e, t)); c = mix(vDp, c, smoothstep(.36 - e, .36 + e, t)); c *= 1. + .05 * u + .045 * lf;
        if (vMs.w > .01 && fract(own * 7.77 + vMt.z) < vMs.w) { c = mix(vBl * vec3(.80, .70, .80), vBl, smoothstep(.40 - e, .40 + e, t)); c = mix(c, vec3(1.), .25 * smoothstep(.80 - aa, .84 + aa, u)); }
        c *= mix(vec3(.60, .66, .78), vec3(1.), vMt.y); if (vMsn > .01) { float s = normalize(vWn).y * .8 + (u - .5) * .30 + (own - .5) * .34, w = fwidth(s) + .02, on = smoothstep(-w, w, s - mix(1.1, .30, vMsn)); c = mix(c, mix(vec3(.66, .75, .92), vec3(.93, .96, 1.), smoothstep(.25, .75, normalize(vWn).y)) * snowLit(), on); } }
      else if (sort < ${MASS_LEAF + .5}) c = mix(vec3(.66, .75, .92), vec3(.93, .96, 1.), smoothstep(.0, .5, normalize(vWn).y)) * snowLit(); else { c = mix(vDp, vLt, smoothstep(-.25, .05, normalize(vWn).y)); }
      if (uFrost > .004 && vMsn < .5) c = mix(c, vec3(.80, .86, .90), rimeAt(vWp) * smoothstep(.2, .8, normalize(vWn).y) * .45 * step(.5, u)); diffuseColor.rgb = c; }`,
    fLight: `outgoingLight += diffuseColor.rgb * uSunCol * (.055 + .20 * pow(max(dot(normalize(vWp - cameraPosition), uSunDir), 0.), 3.)) * (1. - uNight) * step(vMs.z, ${MASS_LEAF - .5});` });   /* (against the sun a crown glows) */
  const base = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { base(sh, r); sh.vertexShader = sh.vertexShader.replace('vec4 worldPosition = v3w;', 'vec4 worldPosition = v3w; worldPosition.xyz += uSunDir * (.12 + ' + (inst ? 'aC.w' : 'aC.w * length(v3m[1].xyz)') + ' * .22);'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(vWn, 0.)).xyz); vec3 nonPerturbedNormal = normal;'); };
  m.customProgramCacheKey = () => 'v3-' + key; return m;
}
function massDepth(inst, own) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, TREE_U, own ? { uKind: own } : null); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON + MASS_VD(inst, 1)).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 objectNormal = normal;\n' + (inst ? MASS_VN + MASS_VB : ''))
    .replace('#include <project_vertex>', `\n#ifdef USE_INSTANCING\nmat4 v3m = modelMatrix * instanceMatrix;\n#else\nmat4 v3m = modelMatrix;\n#endif\nvec4 v3w = v3m * vec4(transformed, 1.); vec3 v3n = normalize(mat3(v3m) * objectNormal);\n${MASS_VW(inst, 1)}\nvec4 mvPosition = viewMatrix * v3w; gl_Position = projectionMatrix * mvPosition;`); };
  m.customProgramCacheKey = () => 'v3d-mass' + (inst ? 'i' : ''); return m;
}
/** For shapes of their own (V.masses): one pair for all that say their kind themselves, else one for each kind. */
const massOf = (row) => { const k = row == null ? -1 : row; let q = _massMats[k]; if (!q) { const u = row == null ? null : { value: row }; q = _massMats[k] = { mat: massMat(false, u), depth: massDepth(false, u) }; if (u) q.mat.userData.u = q.depth.userData.u = { uKind: u }; } return q; };

/** Masses as one geometry. L: Float32Array of 12 a mass; o: { row, lod, H (how high it all is), crown: [x, y, z, r], tint, fruit } */
V.masses = (L, o) => {
  o = o || {}; const n = L.length / MASS_N, S1 = []; let nv = 0, ni = 0; for (let i = 0; i < n; i++) { const t = L[i * MASS_N + 10] | 0, q = massShape(t, o.lodOf ? o.lodOf(L[i * MASS_N + 3]) : o.lod || 0); S1.push(q); nv += q.P.length / 3; ni += q.I.length; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), Q = new Float32Array(nv * 2), A = new Float32Array(nv), aP = new Float32Array(nv * 3), aO = new Float32Array(nv * 4), aC = new Float32Array(nv * 4), aK = new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), w = new THREE.Vector3(), C = o.crown || [0, .5, 0, 1]; let v = 0, e = 0;
  for (let i = 0; i < n; i++) { const a = i * MASS_N, q = S1[i], k = q.P.length / 3; m.compose(_p.set(L[a], L[a + 1], L[a + 2]), _q.set(L[a + 6], L[a + 7], L[a + 8], L[a + 9]), _s.set(L[a + 3], L[a + 4], L[a + 5])); nm.getNormalMatrix(m); for (let j = 0; j < q.I.length; j++) I[e++] = q.I[j] + v;
    for (let j = 0; j < k; j++, v++) { w.fromArray(q.P, j * 3).applyMatrix4(m).toArray(P, v * 3); w.fromArray(q.N, j * 3).applyMatrix3(nm).normalize().toArray(N, v * 3); if (q.U) { Q[v * 2] = q.U[j * 2]; Q[v * 2 + 1] = q.U[j * 2 + 1]; } A[v] = q.S[j]; aP[v * 3] = L[a]; aP[v * 3 + 1] = L[a + 1]; aP[v * 3 + 2] = L[a + 2]; aO[v * 4 + 3] = o.H || C[1] + C[3]; aC.set(C, v * 4); aK[v * 4] = L[a + 10] > MASS_LEAF && o.fruit != null ? o.fruit : o.row == null ? -1 : o.row; aK[v * 4 + 1] = o.tint || 1; aK[v * 4 + 2] = L[a + 11]; aK[v * 4 + 3] = L[a + 10]; } }
  const g = new THREE.BufferGeometry(), put = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); put('position', P, 3); put('normal', N, 3); put('lob', Q, 2); put('aS', A, 1); put('aP', aP, 3); put('aO', aO, 4); put('aC', aC, 4); put('aK', aK, 4); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.boundingSphere.radius += .3; return g;
};
/** The colour of a kind's fruit, as a kind of its own; which mass a model's crown of that kind is made of. */
const fruitRow = (o) => { const c = o.fruit || '#d8402e'; return kindRow({ deep: c, light: c, bloom: c, sway: o.sway, ever: o.ever }); }, massFor = (kind) => { const o = SPECIES[TREE_AS[kind] || kind], t = o && o.mass || 0; return t < 2 ? t : t === 2 ? 1 : 0; };
/** Leaves over balls [[x, y, z, r], ...] for a model. sort: which mass. */
const massOfBalls = (balls, seed, sort) => { const R = rng('b' + seed), L = new Float32Array(balls.length * MASS_N), e = new THREE.Euler(), q = new THREE.Quaternion(), C = [0, 0, 0, 0]; let w = 0; for (const b of balls) { for (let i = 0; i < 3; i++) C[i] += b[i] * b[3]; w += b[3]; } for (let i = 0; i < 3; i++) C[i] /= w || 1; let hi = 0; for (const b of balls) { C[3] = Math.max(C[3], Math.hypot(b[0] - C[0], b[1] - C[1], b[2] - C[2]) + b[3]); hi = Math.max(hi, b[1] + b[3]); }
  balls.forEach((b, i) => { q.setFromEuler(e.set((R() - .5) * .5, R() * TAU, (R() - .5) * .5)); L.set([b[0], b[1], b[2], b[3] * 1.06, b[3] * (.96 + R() * .08), b[3] * 1.06, q.x, q.y, q.z, q.w, sort || 0, R() * .8], i * MASS_N); }); return V.masses(L, { crown: C, H: Math.max(hi, .5), lodOf: (r) => r > .26 ? 0 : r > .07 ? 1 : 2 }); };

/** The masses of all the trees that stand in the world: rows of numbers, a call for each sort and size. The Forest (30-nature.js) says which trees, every frame. */
class Crowns {
  constructor(group) {
    this.mat = massMat(true); this.dep = massDepth(true); const run = (t, l, cap, shade) => { const q = massShape(t, l), g = new THREE.InstancedBufferGeometry(), b = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * MASS_I), MASS_I); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.BufferAttribute(q.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q.N, 3)); g.setAttribute('lob', new THREE.BufferAttribute(q.U, 2)); g.setAttribute('aS', new THREE.BufferAttribute(q.S, 1)); g.setIndex(new THREE.BufferAttribute(q.I, 1));
      ['iA', 'iB', 'iC', 'aO', 'aC', 'aK'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); g.instanceCount = 0; const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.receiveShadow = true; m.raycast = () => {}; m.renderOrder = -1; m.userData.noTop = true; const r = { m, g, b, t, l, cap, n: 0, a: b.array }; if (shade) { m.castShadow = true; m.customDepthMaterial = this.dep; m.onBeforeShadow = () => { g.instanceCount = r.n; }; m.onAfterShadow = () => { g.instanceCount = 0; }; } m.visible = false; group.add(m); return r; };
    this.run = run; this.R = [0, 1, 2, 3, 4].map(() => MASS.map(() => null));   /* (4: the third size once more, for the trees counted every frame) */
    this.Z = MASS.flatMap(() => [null, null]);
  }
  at(l, t) { return this.R[l][t] || (this.R[l][t] = this.run(t, l === 4 ? 2 : l, 256)); }
  shade(t, l) { const i = t * 2 + l - 2; return this.Z[i] || (this.Z[i] = this.run(t, l, 256, 1)); }
  /** The rows of one tree, kept with it: [sort, how many, the numbers] of each sort it has. */
  rows(s) {
    const T = s.q.T, L = T.mass, n = L.length / MASS_N, by = new Map(), M = new THREE.Matrix4().fromArray(s.m), m = new THREE.Matrix4(), k = s.size, c = _p.set(T.heart[0], T.heart[1], T.heart[2]).applyMatrix4(M).toArray(), H = (T.crown[0] + T.crown[2]) * k; for (let i = 0; i < n; i++) { const t = L[i * MASS_N + 10] | 0; (by.get(t) || by.set(t, []).get(t)).push(i); }
    return [...by].map(([t, X]) => { const A = new Float32Array(X.length * MASS_I); X.forEach((i, j) => { const a = i * MASS_N, o = j * MASS_I; m.compose(_p.set(L[a], L[a + 1], L[a + 2]), _q.set(L[a + 6], L[a + 7], L[a + 8], L[a + 9]), _s.set(L[a + 3], L[a + 4], L[a + 5])).premultiply(M); const e = m.elements; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) A[o + r * 4 + q] = e[q * 4 + r]; A.set([s.x, s.y, s.z, H, c[0], c[1], c[2], T.heart[3] * k, t > MASS_LEAF ? fruitRow(s.q.o) : s.q.row, s.tint, L[a + 11], t], o + 12); }); return [t, X.length, A]; });
  }
  put(l, s, bare, snow, shade) { const R = s.rows || (s.rows = this.rows(s)); for (const [t, n, A] of R) { if (t < MASS_LEAF ? bare : t === MASS_LEAF ? !bare || !snow || l === 3 : bare || l > 1 || shade) continue; const r = shade ? this.shade(t, l) : this.at(l, t); if (r.n + n > r.cap) this.grow(r, r.n + n); r.a.set(A, r.n * MASS_I); r.n += n; } }
  grow(r, n) { let c = r.cap; while (c < n) c *= 2; const a = new Float32Array(c * MASS_I), b = new THREE.InstancedInterleavedBuffer(a, MASS_I); a.set(r.a); b.setUsage(THREE.DynamicDrawUsage); const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'lob', 'aS']) g.setAttribute(k, r.g.getAttribute(k)); g.setIndex(r.g.index); g.instanceCount = 0; ['iA', 'iB', 'iC', 'aO', 'aC', 'aK'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); { const b0 = r.g; for (const k of ['iA', 'iB', 'iC', 'aO', 'aC', 'aK']) b0.deleteAttribute(k); } r.g = r.m.geometry = g; r.b = b; r.a = a; r.cap = c; if (r.m.castShadow) { r.m.onBeforeShadow = () => { g.instanceCount = r.n; }; r.m.onAfterShadow = () => { g.instanceCount = 0; }; } }
  clear(L) { for (const r of L) if (r) r.n = 0; }
  send(L) { for (const r of L) { if (!r) continue; r.b.clearUpdateRanges(); if (r.n) { r.b.addUpdateRange(0, r.n * MASS_I); r.b.needsUpdate = true; } r.g.instanceCount = r.m.castShadow ? 0 : r.n; r.m.visible = r.n > 0 && !V.underground; } }
  show(on) { for (const L of [...this.R, this.Z]) for (const r of L) if (r) r.m.visible = r.n > 0 && on; }
}
