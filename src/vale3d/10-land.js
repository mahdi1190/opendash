/* ============================================================
   THE LAND. One height field and two mask textures, worked out once from the authored layout (GardenIslandLayout), carry everything:
   the ground's shape and colours, where grass grows, how deep the water is and where it foams.
     V.height(x, y)      ground height at a cell point      V.waterY(x, y)   the water's surface there
   ============================================================ */
const L0 = -20, LS = 136, MN = 1024, HN = 544;                    // the mapped square in cells, mask pixels, height samples (4 a cell)
const L = V.land = { height: null, water: null, mask: null };
const mpx = (c) => (c - L0) / LS * MN;

/** Exact distance (in pixels) from every pixel to the nearest one where f is set (Felzenszwalb). */
function distField(src, N, inside) {
  const INF = 1e9, d = new Float32Array(N * N), f = new Float32Array(N), v = new Int32Array(N), z = new Float32Array(N + 1);
  for (let i = 0; i < d.length; i++) d[i] = (src[i] > 127) === inside ? 0 : INF;
  const pass = (off, step) => { for (let q = 0; q < N; q++) f[q] = d[off + q * step]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < N; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[off + q * step] = (q - p) * (q - p) + f[p]; } };
  for (let x = 0; x < N; x++) pass(x, N); for (let y = 0; y < N; y++) pass(y * N, 1);
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]); return d;
}
function raster(draw, blur) {
  const c = document.createElement('canvas'); c.width = c.height = MN; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, MN, MN); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; if (blur) g.filter = `blur(${blur}px)`;
  g.save(); g.scale(MN / LS, MN / LS); g.translate(-L0, -L0); draw(g); g.restore();
  const p = g.getImageData(0, 0, MN, MN).data, o = new Uint8ClampedArray(MN * MN); for (let i = 0; i < o.length; i++) o[i] = p[i * 4]; return o;
}
const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const sampler = (arr, N) => (x, y) => { let u = (x - L0) / LS * N - .5, v = (y - L0) / LS * N - .5; u = clamp(u, 0, N - 1.001); v = clamp(v, 0, N - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (arr[k] * (1 - a) + arr[k + 1] * a) * (1 - b) + (arr[k + N] * (1 - a) + arr[k + N + 1] * a) * b; };

const REGION_H = { 'home-island': .45, 'west-woods': 1.0, 'east-mill': .3, 'southwest-ruins': .85, 'orchard-headland': 2.0, 'north-headland': 4.4 };
const STONE = /stone|flags|main|plaza/;

function buildLand() {
  const D = GardenIslandLayout.data, P = D.presentation, t0 = performance.now(), M = {};
  // the vale carries on past its west and north edges as hills
  const beyond = (g) => { poly(g, [[-30, -30], [80, -30], [82, -6], [60, 1], [2, 2], [2, 74], [-6, 84], [-30, 90]]); g.fill(); };
  M.land = raster(g => { poly(g, D.coast.land[0] && D.coast.land[0].length === 2 && typeof D.coast.land[0][0] === 'number' ? D.coast.land : D.coast.land[0]); g.fill(); beyond(g); });
  M.fresh = raster(g => { for (const f of D.freshwater) if (f.boundary) { poly(g, f.boundary); g.fill(); g.lineWidth = .12; g.stroke(); } for (const k in P.rivers) { const r = P.rivers[k]; if (!r.line) continue; g.beginPath(); r.line.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = r.halfWidth * 2; g.stroke(); } });
  const route = (g, want) => { for (const r of D.routes) { const s = (r.surface || '') + ' ' + r.tier, stone = STONE.test(s) && !/earth|turf|peat|grass|shingle|stones|rock/.test(r.surface || ''); if (/grass|turf|boards|stones/.test(r.surface || '') ? want !== 'none' : stone !== (want === 'stone')) continue; const pts = r.points; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = Math.max(.7, (r.widthCells || 2) * .82); g.stroke(); } };
  M.earth = raster(g => route(g, 'earth'), 1.6); M.stone = raster(g => { route(g, 'stone'); for (const p of P.plazas) if (p.rx) { g.beginPath(); g.ellipse(p.x, p.y, p.rx + .6, p.ry + .5, 0, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; for (const p of P.plazas) if (p.lawn && p.lawn.length > 3) { poly(g, p.lawn); g.fill(); } }, 1.2);
  const regionOf = (id) => D.regions.find(r => r.id === id);
  M.forest = raster(g => { for (const id of ['west-woods', 'southwest-ruins']) for (const p of regionOf(id).polygons) { poly(g, p); g.fill(); } g.fillStyle = '#000'; for (const k in P.woodland.glades) { poly(g, P.woodland.glades[k]); g.fill(); } }, 9);
  M.moor = raster(g => { for (const p of regionOf('north-headland').polygons) { poly(g, p); g.fill(); } g.fillRect(-30, -30, 112, 31); }, 14);
  M.soil = raster(g => { for (const id in D.sectionCells) { const own = D.retainedSectionEntitlements.find(e => e.id === id); if (own && !/bed|veg|crop|plot|patch|row/.test((own.kind || '') + (own.fam || ''))) continue; for (const [x, y] of D.sectionCells[id]) g.fillRect(x + .02, y + .02, .96, .96); } }, 1.4);
  M.rock = raster(g => { for (const l of D.landforms) if (l.kind === 'mountain' || l.kind === 'rock-wall') { poly(g, l.polygon); g.fill(); } }, 5);
  M.peak = raster(g => { for (const l of D.landforms) if (l.kind === 'mountain') { poly(g, l.polygon); g.fill(); } });
  // region heights, blurred wide, so one country runs into the next as a slope
  const reg = raster(g => { g.fillStyle = 'rgb(22,22,22)'; g.fillRect(-40, -40, 200, 200); for (const r of D.regions) { const c = Math.round(REGION_H[r.id] * 50); g.fillStyle = `rgb(${c},${c},${c})`; g.strokeStyle = g.fillStyle; g.lineWidth = 1.2; for (const p of r.polygons) { poly(g, p); g.fill(); g.stroke(); } } g.fillStyle = 'rgb(220,220,220)'; g.fillRect(-40, -40, 130, 41); g.fillStyle = 'rgb(110,110,110)'; g.fillRect(-40, 2, 41, 72); }, 22);
  const k = LS / MN, seaD = distField(M.land, MN, false), landD = distField(M.land, MN, true), frD = distField(M.fresh, MN, true), frIn = distField(M.fresh, MN, false), pkIn = distField(M.peak, MN, false);
  const n = MN * MN, base = new Float32Array(n), H = new Float32Array(n);
  for (let j = 0; j < MN; j++) for (let i = 0; i < MN; i++) {
    const q = j * MN + i, x = L0 + (i + .5) * k, y = L0 + (j + .5) * k, sea = (seaD[q] - landD[q]) * k, fr = (frD[q] - frIn[q]) * k;     // + inland, + away from fresh water
    let b = reg[q] / 50 * sstep(.4, 7, sea); base[q] = b;
    const way = Math.max(M.earth[q], M.stone[q], M.soil[q]) / 255, open = (1 - way) * sstep(.3, 2.2, fr);
    let h = b + (fbm(x * .16, y * .16, 3) - .5) * .8 * open * sstep(2, 7, sea) + (noise(x * .55, y * .55) - .5) * .12 * open;
    if (pkIn[q] > 0) { const e = pkIn[q] * k; h += (1 - Math.exp(-e * .55)) * 4.6 * (.6 + .8 * fbm(x * .5, y * .5, 4)) + Math.min(1, e) * (fbm(x * 1.4, y * 1.4, 3) - .5) * 1.4; }
    const out = Math.max(-1 - x, -1 - y, 0); if (out > 0 && x < 88) h += Math.pow(out, 1.25) * .42 * (.5 + fbm(x * .12 + 5, y * .12, 4)) * sstep(0, 9, sea);
    if (sea < 2.6) h = lerp(-.3 + Math.max(-1, sea * .34) * (sea < 0 ? 1 : .2), h, sstep(.2, 2.6, sea));                         // the beach, and the sea bed falling away
    if (fr < .9) h = lerp(b - .28 - Math.min(.75, Math.max(0, -fr) * .55), h, sstep(-.05, .9, fr));                                    // banks and beds
    H[q] = h;
  }
  // down to the height grid
  const hg = new Float32Array(HN * HN), wg = new Float32Array(HN * HN), sH = sampler(H, MN), sB = sampler(base, MN);
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) { const x = L0 + (i + .5) * LS / HN, y = L0 + (j + .5) * LS / HN; hg[j * HN + i] = sH(x, y); wg[j * HN + i] = sB(x, y) - .2; }
  L.height = hg; L.water = wg; V.height = sampler(hg, HN); V.waterY = sampler(wg, HN); L.sea = sampler(seaD, MN); L.k = k; L.M = M;
  L.seaDist = (x, y) => (sampler(seaD, MN)(x, y) - sampler(landD, MN)(x, y)) * k; const sfd = sampler(frD, MN), sfi = sampler(frIn, MN); L.freshDist = (x, y) => (sfd(x, y) - sfi(x, y)) * k;
  const a = new Uint8Array(n * 4), c = new Uint8Array(n * 4);
  for (let q = 0; q < n; q++) { const z = q * 4, wd = Math.min((seaD[q] - landD[q]), (frD[q] - frIn[q])) * k;   // the distance to any water: 128 is the edge, 24 a cell
    a[z] = M.earth[q]; a[z + 1] = M.stone[q]; a[z + 2] = clamp(128 + wd * 24, 0, 255); a[z + 3] = M.soil[q];
    c[z] = M.forest[q]; c[z + 1] = M.moor[q]; c[z + 2] = M.rock[q]; c[z + 3] = clamp(128 + (seaD[q] - landD[q]) * k * 12, 0, 255); }
  const tex = (d) => { const t = new THREE.DataTexture(d, MN, MN); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  U.tMaskA.value = tex(a); U.tMaskB.value = tex(c); U.tNoise.value = noiseTexture();
  const hf = new Uint16Array(HN * HN * 4), half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < HN * HN; i++) { hf[i * 4] = half(hg[i]); hf[i * 4 + 1] = half(wg[i]); hf[i * 4 + 3] = half(1); }
  const ht = new THREE.DataTexture(hf, HN, HN, THREE.RGBAFormat, THREE.HalfFloatType); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true; U.tHeight.value = ht;
  U.uMap.value.set(L0, L0 * ZS, 1 / LS, 1 / (LS * ZS)); L.ms = performance.now() - t0;
}

/* The ground's colour, one function, used by the ground itself and by every blade of grass standing on it. */
const GLSL_GROUND = `
uniform sampler2D tHeight, tMaskA, tMaskB; uniform vec4 uMap; uniform vec3 uGrassA, uGrassB, uGrassTip, uDry; uniform float uAutumn;
vec2 mapUv(vec2 p){ return (p - uMap.xy) * uMap.zw; }
vec3 grassCol(vec2 p, vec4 b){
  float a = n1(p * .035), c = n2(p * .11), e = n1(p * .013 + .3);
  vec3 g = mix(uGrassB, uGrassA, smoothstep(.3, .7, a * .7 + c * .3)); g = mix(g, uGrassTip, smoothstep(.55, .9, e) * .35);
  g = mix(g, uDry, smoothstep(.56, .8, n1(p * .06 + .6)) * (.28 + b.g * .3));
  g = mix(g, uGrassB * vec3(.72, .8, .62), b.r * .55);
  return g;
}
vec4 groundCol(vec2 p, out float grass, out float rough){
  vec2 uv = mapUv(p); vec4 a = texture2D(tMaskA, uv), b = texture2D(tMaskB, uv);
  float nA = n2(p * .23), nB = n1(p * .19), wob = (nA - .5) * .55 + (nB - .5) * .35;
  float earth = smoothstep(.42, .58, a.r + wob), stone = smoothstep(.45, .55, a.g + wob * .45), soil = smoothstep(.4, .6, a.a + wob * .4);
  float wd = (a.b - .502) * 10.6, sea = (b.a - .502) * 21.2;
  vec3 g = grassCol(p, b); rough = 0.;
  float sand = 1. - smoothstep(1.1, 2.3, sea + wob * 1.6), bank = 1. - smoothstep(.05, .5, wd + wob * .5);
  vec3 dirt = mix(vec3(.62,.44,.27), vec3(.75,.56,.36), nB) * (.9 + .2 * nA); dirt = mix(dirt, dirt * vec3(.75,.72,.7), b.r * .6);
  float ped = smoothstep(.72, .8, n2(p * .41 + .2)); dirt = mix(dirt, vec3(.72,.66,.57), ped * .45);
  vec2 cp = p * vec2(.27, .3); float cell = texture2D(tNoise, cp).a, tone = texture2D(tNoise, floor(cp * 8. + .5) / 8. * .37).g;
  vec3 cob = mix(vec3(.41,.34,.26), mix(vec3(.66,.55,.41), vec3(.55,.5,.46), tone), smoothstep(.08, .3, cell)) * (.92 + .16 * nA);
  vec3 sandc = mix(vec3(.93,.82,.6), vec3(.98,.9,.71), nB); sandc = mix(sandc, vec3(.74,.62,.45), 1. - smoothstep(-.1, .55, sea));
  vec3 soilc = mix(vec3(.36,.24,.17), vec3(.47,.32,.22), nA); soilc *= .85 + .3 * smoothstep(.2, .8, fract(p.y * 2.5));
  vec3 rockc = mix(vec3(.5,.5,.53), vec3(.68,.66,.64), nB) * (.85 + .3 * nA);
  vec3 col = g; col = mix(col, mix(uGrassB * .7, vec3(.42,.33,.2), .5 + nB * .4), b.r * .34 * smoothstep(.45, .62, nA + .06));
  col = mix(col, rockc, smoothstep(.35, .7, b.b + wob)); col = mix(col, sandc, sand); col = mix(col, dirt * .78, bank * (1. - sand) * .85);
  col = mix(col, soilc, soil); col = mix(col, dirt, earth); col = mix(col, cob, stone);
  float edge = max(earth, stone); float lip = smoothstep(.2, .45, max(a.r, a.g) + wob) * (1. - edge); col *= 1. - lip * .14;
  grass = (1. - max(max(edge, soil), max(sand, bank))) * (1. - smoothstep(.3, .6, b.b + wob)); rough = 1. - grass;
  return vec4(col, max(edge, sand));
}`;
V.GLSL_GROUND = GLSL_GROUND;

function groundMesh(group) {
  const mat = patch(new THREE.MeshLambertMaterial(), { key: 'ground', noRim: true, noSnow: true, fDecl: GLSL_GROUND, fColor: `
    float gg, gr; vec4 gc = groundCol(vWp.xz, gg, gr); vec3 nn = normalize(vWn);
    float steep = smoothstep(.82, .62, nn.y); gc.rgb = mix(gc.rgb, mix(vec3(.47,.44,.42), vec3(.66,.62,.57), n1(vWp.xz * .3 + vWp.y * .2)) * (.85 + .3 * n2(vec2(vWp.x + vWp.z, vWp.y * 3.) * .2)), steep);
    float below = smoothstep(-.05, -.5, vWp.y - texture2D(tHeight, mapUv(vWp.xz)).g); gc.rgb *= mix(vec3(1.), vec3(.62,.8,.78), below);
    float thin = smoothstep(.62, .8, n1(vWp.xz * .11 + .7) * .6 + n2(vWp.xz * .17) * .4); float sn = uSnow * (1. - below) * smoothstep(.5, .85, nn.y) * (1. - thin * .55); vec3 snow = mix(vec3(.86,.91,.99), vec3(.97,.98,1.), n1(vWp.xz * .09)); snow *= .93 + .1 * n2(vWp.xz * .05); snow = mix(snow, mix(gc.rgb * .8, vec3(.72,.76,.84), .55), gc.a * .8);
    gc.rgb = mix(gc.rgb, snow, sn); gc.rgb *= 1. - uWet * .22 * (1. - sn); diffuseColor.rgb = gc.rgb;` });
  const C = 17, S = HN / 16;                                      // 16 by 16 pieces, each culled on its own
  const pos = new Float32Array((HN + 1) * (HN + 1) * 3), nor = new Float32Array(pos.length), at = (i, j) => V.height(L0 + i * LS / HN, L0 + j * LS / HN), st = LS / HN;
  for (let j = 0; j <= HN; j++) for (let i = 0; i <= HN; i++) { const q = (j * (HN + 1) + i) * 3; pos[q] = L0 + i * st; pos[q + 1] = at(i, j); pos[q + 2] = (L0 + j * st) * ZS; const dx = at(i - 1, j) - at(i + 1, j), dz = at(i, j - 1) - at(i, j + 1), nx = dx / (2 * st), nz = dz / (2 * st * ZS), l = Math.hypot(nx, 1, nz); nor[q] = nx / l; nor[q + 1] = 1 / l; nor[q + 2] = nz / l; }
  void C; const PA = new THREE.BufferAttribute(pos, 3), NA = new THREE.BufferAttribute(nor, 3);
  for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) {
    const ix = new Uint32Array(S * S * 6); let k = 0; for (let j = b * S; j < b * S + S; j++) for (let i = a * S; i < a * S + S; i++) { const p = j * (HN + 1) + i, q = p + HN + 1; ix[k++] = p; ix[k++] = q; ix[k++] = p + 1; ix[k++] = p + 1; ix[k++] = q; ix[k++] = q + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', PA); g.setAttribute('normal', NA); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const cx = L0 + (a + .5) * S * st, cz = (L0 + (b + .5) * S * st) * ZS; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, 3, cz), 11);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m);
  }
  L.mat = mat;
}

/* ---------- grass: blades in a patch that travels with you; each one looks up its own ground ---------- */
function grassMesh(group, count) {
  const g = new THREE.InstancedBufferGeometry(), R = rng('grass'), P = [], B = [], I = [];
  for (let b = 0; b < 5; b++) { const an = b / 5 * 6.283 + R() * .9, r = .03 + R() * .05, q = P.length / 3, h = .62 + R() * .5, ln = .16 + R() * .34; for (const [u, v] of [[-1, 0], [1, 0], [-.78, .45], [.78, .45], [0, 1]]) { P.push(u, v, 0); B.push(an, r, h, ln); } I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('blade', new THREE.BufferAttribute(new Float32Array(B), 4)); g.setIndex(I);
  const s = new Float32Array(count * 4); for (let i = 0; i < count; i++) { const cl = R(); s[i * 4] = R(); s[i * 4 + 1] = R(); s[i * 4 + 2] = R(); s[i * 4 + 3] = cl; } g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = count;
  const uArea = { value: new THREE.Vector2(46, 34) };
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, lights: true, fog: true, uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), U, { uArea }),
    vertexShader: `#include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      ${GLSL_COMMON}${GLSL_GROUND} attribute vec4 seed; attribute vec4 blade; uniform vec2 uArea; uniform vec3 uFocus; varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp;
      void main(){
        vec2 o = uFocus.xz + vec2(0., -uArea.y * .14), p = (seed.xy - .5) * uArea; p = o + mod(p - o + uArea * .5, uArea) - uArea * .5;
        float gr, ro; vec4 gc = groundCol(p, gr, ro); vec4 hw = texture2D(tHeight, mapUv(p)); vec4 mb = texture2D(tMaskB, mapUv(p));
        float tall = n1(p * .05 + .1), keep = step(.35 + seed.w * .5, gr) * step(hw.g - .02, hw.r); vec2 e = abs(p - o) / (uArea * .5); keep *= 1. - smoothstep(.86, 1., max(e.x, e.y));
        keep *= 1. - uSnow * step(.2, seed.z); float h = (.13 + .13 * seed.z + .3 * smoothstep(.5, .82, tall)) * blade.z * keep; float a = seed.w * 6.283 + blade.x; vec2 dir = vec2(cos(a), sin(a));
        float w = .013 + .008 * seed.z, k = position.y; vec3 wp = vec3(p.x + dir.x * blade.y, hw.r - .02, p.y + dir.y * blade.y);
        float gust = n1(p * .03 + uTime * .06 * uWind) - .35; vec2 bend = uWind * (gust * 1.5 * uGust + .1 * sin(uTime * 2.3 + seed.x * 40.)) + dir * blade.w * 2.2; vec2 away = p - uHead.xz; float nr = 1. - smoothstep(.1, .55, length(away)); bend += normalize(away + 1e-4) * nr * 1.4;
        wp.xz += vec2(dir.y, -dir.x) * position.x * w; wp.xz += bend * k * k * h * .9; wp.y += h * k * (1. - .35 * min(1., dot(bend, bend)));
        vec3 tip = mix(gc.rgb * 1.3 + vec3(.02,.03,.0), uGrassTip, .16 + .34 * seed.z); vC = mix(gc.rgb * .7, tip, k * (.75 + .25 * seed.y)); vC = mix(vC, vec3(.93,.96,1.), uSnow * smoothstep(.35, 1., k) * .8); vK = k; vWp = wp;
        vec3 transformedNormal = normalize(normalMatrix * vec3(0., 1., 0.)); vec4 worldPosition = vec4(wp, 1.);
        #include <shadowmap_vertex>
        vec4 mvPosition = viewMatrix * worldPosition; vVp = mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <packing>
      #include <fog_pars_fragment>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      ${GLSL_COMMON} varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp;
      void main(){ float sh = getShadowMask(); vec3 li = ambientLightColor;
        #if NUM_HEMI_LIGHTS > 0
          li += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 1.);
        #endif
        #if NUM_DIR_LIGHTS > 0
          vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); li += directionalLights[0].color * (max(dot(up, directionalLights[0].direction), 0.) * .92 + .12 * vK) * sh;
        #endif
        #if NUM_POINT_LIGHTS > 0
          for (int i = 0; i < NUM_POINT_LIGHTS; i++) { vec3 lp = pointLights[i].position - vVp; float ld = length(lp); li += pointLights[i].color * getDistanceAttenuation(ld, pointLights[i].distance, pointLights[i].decay) * (.35 + .65 * max(0., dot(normalize(lp), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)))); }
        #endif
        vec3 c = vC * li * RECIPROCAL_PI; c *= mix(1., .74 + .26 * cloudShade(vWp.xz), 1. - uNight); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; group.add(m); L.grass = m; L.grassArea = uArea; return m;
}

/* ---------- water ---------- */
function waterMesh(group) {
  const N = 272, st = LS / N, pos = [], ix = [], id = new Int32Array((N + 1) * (N + 1)).fill(-1);
  const wet = (i, j) => { const x = L0 + i * st, y = L0 + j * st; return Math.min(L.freshDist(x, y), L.seaDist(x, y)) < 1.1; };
  const vert = (i, j) => { const q = j * (N + 1) + i; if (id[q] < 0) { id[q] = pos.length / 3; const x = L0 + i * st, y = L0 + j * st; pos.push(x, V.waterY(x, y), y * ZS); } return id[q]; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (wet(i, j) || wet(i + 1, j) || wet(i, j + 1) || wet(i + 1, j + 1)) { const a = vert(i, j), b = vert(i, j + 1), c = vert(i + 1, j), d = vert(i + 1, j + 1); ix.push(a, b, c, c, b, d); }
  { const e = L0 + LS, far = 420, o = pos.length / 3, y0 = -.2, Z = (v) => v * ZS; pos.push(e, y0, Z(-far), far, y0, Z(-far), e, y0, Z(far), far, y0, Z(far), -far, y0, Z(e), e, y0, Z(e), -far, y0, Z(far)); ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3, o + 4, o + 6, o + 5, o + 5, o + 6, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const mat = patch(new THREE.MeshLambertMaterial({ transparent: true }), { key: 'water', noRim: true, noSnow: true, uniforms: { uIce: U.uIce }, vDecl: 'varying float vSea; uniform sampler2D tMaskB; uniform vec4 uMap;', vWorld: `vSea = 0.; v3w.y += (n1(v3w.xz * .02 + uTime * .02) - .5) * .06;`,
    fDecl: GLSL_GROUND + 'uniform float uIce; varying float vSea;', fColor: `
    vec2 p = vWp.xz, uv = mapUv(p); bool inMap = all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)));
    vec4 a = texture2D(tMaskA, uv), b = texture2D(tMaskB, uv); float d = inMap ? vWp.y - texture2D(tHeight, uv).r : 1.6, wd = inMap ? (a.b - .502) * 10.6 : -5., sea = inMap ? step(b.a, .5) : 1.;
    float t = uTime * .02; vec2 w1 = vec2(n1(p * .09 + t), n1(p * .09 - t + .5)) - .5, w2 = vec2(n2(p * .06 - t * 1.6), n2(p * .06 + t * 1.4 + .3)) - .5; vec3 wn = normalize(vec3(w1.x * .9 + w2.x * .5, 1., w1.y * .9 + w2.y * .5));
    vec3 shallow = mix(vec3(.45,.83,.76), vec3(.5,.87,.84), sea), deep = mix(vec3(.07,.36,.42), vec3(.05,.34,.52), sea); vec3 c = mix(shallow, deep, smoothstep(.0, sea > .5 ? 1.35 : .95, d + w1.x * .25));
    float ca = texture2D(tNoise, p * .11 + w1 * .16 + t * .5).a, cb = texture2D(tNoise, p * .13 - w2 * .2 - t * .4).a; float caus = pow(1. - min(ca, cb), 7.); c += caus * .22 * (1. - smoothstep(.2, 1.1, d));
    float line = wd * -1., f1 = smoothstep(mix(.055, .085, sea), .02, d + (n2(p * .22 + t) - .5) * .07) * mix(.55, .95, sea), wave = fract(line * .7 - uTime * .11 + n1(p * .05) * 1.6); float f2 = smoothstep(.1, .0, abs(wave - .5) - .02) * smoothstep(1.5, .2, line) * smoothstep(.35, .6, n2(p * .13 + t * .6)) * mix(.35, 1., sea);
    float foam = clamp(f1 + f2 * .8, 0., 1.) ; vec3 vd = normalize(cameraPosition - vWp); float fr = pow(1. - max(dot(vd, wn), 0.), 4.); c = mix(c, uSkyCol * 1.05, clamp(fr * .75 + .05, 0., .6));
    float sp = pow(max(dot(reflect(-uSunDir, wn), vd), 0.), 90.) * 1.6 * (1. - uNight * .6); float al = smoothstep(0., .03, d) * clamp(.42 + smoothstep(0., .5, d) * .55, 0., 1.);
    float ice = uIce * (1. - sea) * step(.5, b.a); if (ice > .5 && b.a > .56) { float cr = smoothstep(.05, .0, texture2D(tNoise, p * .05 + .13).a); c = mix(vec3(.74,.88,.95), vec3(.9,.96,1.), n1(p * .07)) - cr * .12; c = mix(c, vec3(.97), smoothstep(.5, .75, n1(p * .045 + .4)) * .7); foam *= .3; sp *= .4; al = .97; }
    diffuseColor = vec4(mix(c, vec3(1.), foam), max(al, foam) * smoothstep(-.004, .012, d));`, fLight: 'outgoingLight += uSunCol * sp * .8;' });
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; m.frustumCulled = false; group.add(m); L.waterMesh = m;
}
V.buildLand = function (group) { buildLand(); groundMesh(group); grassMesh(group, 78000); waterMesh(group); };
