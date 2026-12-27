/* ============================================================
   THE LAND. The map maker bakes it (assets/garden/island-v6-fields.bin, four samples a cell): the ground's height, how far it is to a path,
   to water and to the sea, how high the water stands, and what is underfoot. Here those become one height texture and two mask textures,
   and the graphics card shapes the ground from them, so nothing is built corner by corner and the whole vale is ready in a blink.
     V.height(x, y)      ground height at a cell point      V.waterY(x, y)   the water's surface there
     V.maskAt(x, y)      { way, soil, forest, moor, rock, fresh, sea } there
   ============================================================ */
let L0 = -20, LS = 296, HN = 1184;                                // the mapped square in cells, and its samples across
const L = V.land = { height: null, water: null };
const sampler = (arr, N) => (x, y) => { let u = (x - L0) / LS * N - .5, v = (y - L0) / LS * N - .5; u = clamp(u, 0, N - 1.001); v = clamp(v, 0, N - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (arr[k] * (1 - a) + arr[k + 1] * a) * (1 - b) + (arr[k + N] * (1 - a) + arr[k + N + 1] * a) * b; };
/** The baked file as arrays: { head, h16 (low plane, high plane), way, shore, level, surf, salt }. Unpacked once, before the world starts. */
V.unpackLand = async function (buf) {
  const u8 = new Uint8Array(buf), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))), body = new Uint8Array(await new Response(new Blob([u8.subarray(4 + hl)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const F = { head }, n = head.n * head.n; let at = 0; for (const p of head.parts) { const l = p === 'h16' ? n * 2 : n; F[p] = body.subarray(at, at + l); at += l; } V.fields = F; return F;
};
const PATH_STONE = 1 << 2, PATH_SOFT = 1 << 1 | 1 << 4;           // surfaces laid in stone; surfaces that stay green (lawn, grass)
function buildLand() {
  const F = V.fields; if (!F) throw new Error('The land has not been loaded.'); const t0 = performance.now(), D = GardenIslandLayout.data, { head } = F, n = head.n * head.n, N = head.n; HN = N; L0 = head.l0; LS = head.size;
  const H = new Float32Array(n), W = new Float32Array(n), half = THREE.DataUtils.toHalfFloat, hf = new Uint16Array(n * 4), one = half(1), lo = head.lo, k16 = head.span / 65535;
  const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer), hfOf = (v) => { f32[0] = v; const b = i32[0], e = (b >>> 23 & 255) - 112; return e <= 0 ? b >>> 16 & 32768 : b >>> 16 & 32768 | e << 10 | b >>> 13 & 1023; };
  for (let j = 0, q = 0; j < N; j++) { let v = 0; for (let i = 0; i < N; i++, q++) { v = v + F.h16[q] + (F.h16[n + q] << 8) & 65535; const h = lo + v * k16, lv = F.level[q]; let w = lv ? lv / 20 - 1 : -.2; if (F.shore[q] < 126 && w > h - .06) w = h - .1; H[q] = h; W[q] = w; hf[q * 4] = hfOf(h); hf[q * 4 + 1] = hfOf(w); hf[q * 4 + 3] = one; } }
  // where a stream drops from one level to the next its sheet lies on the rock all the way down (else it would sink through the lip in spikes)
  { const lv = F.level, R = 5; for (let j = R; j < N - R; j++) for (let i = R, q = j * N + R; i < N - R; i++, q++) { if (F.shore[q] < 124 || F.salt[q] < 128 || !lv[q]) continue; let a = lv[q], b = a; for (const o of [R, -R, R * N, -R * N, 2, -2, 2 * N, -2 * N]) { const l = lv[q + o]; if (l && F.shore[q + o] >= 124) { if (l < a) a = l; if (l > b) b = l; } } if (b - a < 6) continue; let w = Math.max(W[q], H[q] + .13); const low = a / 20 - 1, over = w - H[q]; if (w > low + .2 && over > .45) { const e = clamp((over - .45) / .5, 0, 1); w = Math.max(low, w + (H[q] + .13 - w) * e * e * (3 - 2 * e)); } if (Math.abs(w - W[q]) > .002) { W[q] = w; hf[q * 4 + 1] = hfOf(w); } } }
  L.height = H; L.water = W; V.height = sampler(H, N); V.waterY = sampler(W, N); L.hf = hf;
  // which country a cell is in, softened, and where the beds are dug
  const cell = gardenIslandCells6(), C = 256, forest = new Float32Array(C * C), moor = new Float32Array(C * C), soil = new Uint8Array(C * C), tmp = new Float32Array(C * C);
  for (let i = 0; i < C * C; i++) { const z = cell.zone[i]; forest[i] = z === 1 || z === 3 ? 1 : 0; moor[i] = z === 5 ? 1 : 0; }
  const soft = (a) => { for (let t = 0; t < 2; t++) for (const [s, o] of [[1, C], [C, 1]]) { for (let r = 0; r < C; r++) { let sum = a[r * o] * 5; for (let i = 1; i <= 4; i++) sum += a[r * o + i * s]; for (let i = 0; i < C; i++) { tmp[i] = sum / 9; sum += a[r * o + Math.min(C - 1, i + 5) * s] - a[r * o + Math.max(0, i - 4) * s]; } for (let i = 0; i < C; i++) a[r * o + i * s] = tmp[i]; } } }; soft(forest); soft(moor);
  for (const id in D.sectionCells) { const own = D.retainedSectionEntitlements.find(e => e.id === id); if (own && !/bed|veg|crop|plot|patch|row/.test((own.kind || '') + (own.fam || ''))) continue; for (const [x, y] of D.sectionCells[id]) soil[y * C + x] = 1; }
  const a = new Uint8Array(n * 4), c = new Uint8Array(n * 4), per = N / LS;
  for (let j = 0, q = 0; j < N; j++) { const cy = clamp(L0 + (j + .5) / per, 0, C - .01), v = clamp(cy - .5, 0, C - 1.01), jy = v | 0, fv = v - jy, row = (cy | 0) * C; for (let i = 0; i < N; i++, q++) {
    const cx = clamp(L0 + (i + .5) / per, 0, C - .01), u = clamp(cx - .5, 0, C - 1.01), ix = u | 0, fu = u - ix, k = jy * C + ix, z = q * 4, w0 = (1 - fu) * (1 - fv), w1 = fu * (1 - fv), w2 = (1 - fu) * fv, w3 = fu * fv, wd = (F.way[q] - 128) / 40, sf = F.surf[q], id = sf & 15; let m = sf & 16 ? 1 : wd > .5 ? 0 : wd < -.35 ? 1 : .5 - wd * 1.3; if (m > 1) m = 1; else if (m < 0) m = 0; if (PATH_SOFT >> id & 1) m *= .3;
    const st = PATH_STONE >> id & 1; a[z] = st ? 0 : m * 255; a[z + 1] = st ? m * 255 : 0; a[z + 2] = 256 - F.shore[q] > 255 ? 255 : 256 - F.shore[q]; a[z + 3] = soil[row + (cx | 0)] ? 255 : 0;
    c[z] = (forest[k] * w0 + forest[k + 1] * w1 + forest[k + C] * w2 + forest[k + C + 1] * w3) * 255; c[z + 1] = (moor[k] * w0 + moor[k + 1] * w1 + moor[k + C] * w2 + moor[k + C + 1] * w3) * 255; c[z + 2] = sf & 64 ? 150 : 0; c[z + 3] = F.salt[q]; } }
  const tex = (d) => { const t = new THREE.DataTexture(d, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  U.tMaskA.value = tex(a); U.tMaskB.value = tex(c); U.tNoise.value = noiseTexture(); (U.tPave = U.tPave || { value: null }).value = paveTexture(); L.A = a; L.B = c;
  const ht = L.tex = new THREE.DataTexture(hf, N, N, THREE.RGBAFormat, THREE.HalfFloatType); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true; U.tHeight.value = ht;
  const sSalt = sampler(F.salt, N), sShore = sampler(F.shore, N); L.seaDist = (x, y) => (sSalt(x, y) - 128) / 12; L.shoreDist = (x, y) => (128 - sShore(x, y)) / 24; L.freshDist = (x, y) => { const d = L.shoreDist(x, y), s = L.seaDist(x, y); return d < s - .25 ? d : Math.max(d, s > 2 ? d : 4); };
  U.uMap.value.set(L0, L0 * ZS, 1 / LS, 1 / (LS * ZS)); L.ms = performance.now() - t0;
}
/** The masks at a cell point. */
V.maskAt = (x, y) => { const i = clamp((x - L0) / LS * HN | 0, 0, HN - 1), j = clamp((y - L0) / LS * HN | 0, 0, HN - 1), z = (j * HN + i) * 4, a = L.A, c = L.B; return { way: Math.max(a[z], a[z + 1]) / 255, soil: a[z + 3] / 255, forest: c[z] / 255, moor: c[z + 1] / 255, rock: c[z + 2] / 255, fresh: L.freshDist(x, y), sea: L.seaDist(x, y) }; };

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
/* bare rock: big worn slabs with cracks between, each its own grey; lichen in blots, moss where it is damp. q: where on the slabs; h: how far up a face (its ledges) */
vec3 rockCol(vec2 q, vec2 p, float h){
  float nA = n2(p * .23), nB = n1(p * .19); q += (nA - .5) * .035; float slab = texture2D(tNoise, q).a, rt = texture2D(tNoise, floor(q * 8. + .5) / 8. * .53).g, led = fract(h + nB * .8);
  vec3 c = mix(vec3(.41,.39,.38), vec3(.68,.62,.54), clamp(nB * .5 + rt * .6 - .05, 0., 1.)) * (.82 + .28 * nA); c *= mix(.55, 1., smoothstep(.02, .14, slab)); c *= h == 0. ? 1. : mix(.68, 1.06, smoothstep(.0, .22, led)) * (1. - .16 * smoothstep(.75, 1., led));
  c = mix(c, vec3(.74,.68,.4), smoothstep(.64, .76, n2(p * .37 + .4)) * .5);
  return mix(c, vec3(.33,.42,.19) * (.8 + .4 * nA), smoothstep(.5, .68, n1(p * .15 + .2) + (.12 - slab) * .8 + (h == 0. ? 0. : (led - .75) * .35)) * .8);
}
float gEarth, gStone, gSand, gSoil, gJoint;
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
  float fur = abs(fract(p.y * 2.5 + wob * .6) - .5) * 2.; vec3 soilc = mix(vec3(.185,.115,.066), vec3(.29,.19,.115), nA); soilc *= .62 + .55 * smoothstep(.12, .85, fur); soilc = mix(soilc, vec3(.4,.29,.18), smoothstep(.72, .86, nA) * smoothstep(.5, .9, fur) * .5);
  vec3 rockc = rockCol(p * vec2(.085, .125), p, 0.);
  vec3 col = g; col = mix(col, mix(uGrassB * .7, vec3(.42,.33,.2), .5 + nB * .4), b.r * .34 * smoothstep(.45, .62, nA + .06));
  float rk = b.b + wob * .6 + (n2(p * .83 + .3) - .5) * .5, rm = smoothstep(.46, .56, rk); col *= 1. - .26 * smoothstep(.3, .46, rk) * (1. - rm); col = mix(col, rockc, rm); col = mix(col, sandc, sand); col = mix(col, dirt * .78, bank * (1. - sand) * .85);
  col = mix(col, soilc, soil); col = mix(col, dirt, earth); col = mix(col, cob, stone);
  float edge = max(earth, stone); float lip = smoothstep(.2, .45, max(a.r, a.g) + wob) * (1. - edge); col *= 1. - lip * .14;
  gEarth = earth * (1. - stone); gStone = stone; gSand = sand; gSoil = soil; gJoint = max(a.r, a.g);
  grass = (1. - max(max(edge, soil), max(sand, bank))) * (1. - smoothstep(.36, .5, rk)); rough = 1. - grass;
  return vec4(col, max(edge, sand));
}`;
V.GLSL_GROUND = GLSL_GROUND;
/* Close to: every slab its own stone with a lit and a shaded side, grit and pebbles on a beaten path, moss in the joints, fallen leaves. For the ground itself only, not for each blade. */
const GLSL_FINE = `
uniform sampler2D tPave;
float slabH(vec2 q){ return smoothstep(.03, .34, texture2D(tNoise, q).a); }
float gritH(vec2 q){ return smoothstep(.0, .5, texture2D(tPave, q).a) * step(.915, texture2D(tPave, q).b); }
vec3 groundFine(vec2 p, vec3 c, float forest){
  vec2 sd = normalize(uSunDir.xz + vec2(1e-4)); float n = n2(p * .23), big = n1(p * .07 + .2);
  if (gStone > .01) {
    vec2 q = p * vec2(.27, .3); float h = slabH(q), lit = h - slabH(q + sd * vec2(.27, .3) * .045); vec4 id = texture2D(tPave, q); float worn = smoothstep(.55, 1., gJoint);
    vec3 s = mix(vec3(.47,.42,.36), vec3(.70,.61,.48), id.r); s = mix(s, vec3(.47,.49,.51), step(.7, id.g) * .75); s = mix(s, vec3(.63,.47,.36), step(id.g, .14) * .6); s *= .86 + .28 * n2(p * .9 + id.rg * 3.); s *= mix(.80, .95, worn);
    float moss = smoothstep(.42, .62, big + n * .2 + forest * .22 + (1. - worn) * .3); vec3 j = mix(vec3(.30,.25,.19), vec3(.30,.37,.16), moss);
    s = mix(j, s, h); s = mix(s, vec3(.34,.41,.19) * (.8 + .4 * n), moss * (1. - smoothstep(.2, .62, texture2D(tNoise, q).a)) * .6); s *= 1. + clamp(lit, -.55, .5) * .62; c = mix(c, s, gStone);
  }
  if (gEarth > .01) {
    vec2 q = p * .42; float h = gritH(q), lit = h - gritH(q + sd * .42 * .03); vec4 id = texture2D(tPave, q); float mid = smoothstep(.6, 1., gJoint), w = n1(p * .16);
    vec3 e = mix(vec3(.42,.29,.18), vec3(.61,.45,.29), clamp(w * .75 + mid * .35, 0., 1.)); e *= .84 + .3 * n2(p * .7); e = mix(e, e * vec3(.78,.76,.74), forest * .6);
    float lump = n1(p * .34) - n1(p * .34 + sd * .02); e *= 1. + clamp(lump * 3.2, -.22, .22); e = mix(e, mix(vec3(.45,.41,.37), vec3(.66,.6,.5), fract(id.b * 7.)), h * .8); e *= 1. + clamp(lit, -.6, .5) * .55;
    e = mix(e, vec3(.33,.38,.16), smoothstep(.62, .75, n2(p * .31 + .6) + (1. - mid) * .16) * .55); c = mix(c, e, gEarth);
  }
  if (gSand > .01) { vec2 q = p * vec2(.16, .62) + n1(p * .08) * .35; float r = n1(q) - n1(q + sd * .02); c *= 1. + gSand * clamp(r * 2.6, -.13, .13); float sh = step(.955, texture2D(tPave, p * .3).b) * smoothstep(.2, .5, texture2D(tPave, p * .3).a); c = mix(c, mix(vec3(.98,.93,.86), vec3(.86,.62,.5), fract(texture2D(tPave, p * .3).b * 90.)), sh * gSand * .85); }
  if (gSoil > .01) c *= 1. + gSoil * clamp((n1(p * .5) - n1(p * .5 + sd * .02)) * 3., -.25, .25);
  float lf = uAutumn * (1. - gSand) * smoothstep(.42, .66, n1(p * .05 + .37) + forest * .2); if (lf > .01) { vec2 q = p * mat2(.8, .6, -.6, .8) * .33; vec4 id = texture2D(tPave, q); float on = smoothstep(.12, .24, id.a) * step(1. - lf * .55, id.b); float k = fract(id.b * 23.); vec3 l = k < .4 ? vec3(.72,.33,.10) : k < .7 ? vec3(.80,.55,.14) : vec3(.48,.20,.10); c = mix(c * (1. - .25 * smoothstep(.0, .12, id.a) * step(1. - lf * .55, id.b) * (1. - on)), l * (.8 + .4 * id.a), on * .92); }
  return c;
}`;

function groundMesh(group) {
  const mat = patch(new THREE.MeshLambertMaterial(), { key: 'ground', noPick: true, noRim: true, noSnow: true, vDecl: 'uniform sampler2D tHeight; uniform vec4 uMap; float landY(vec2 p){ return texture2D(tHeight, (p - uMap.xy) * uMap.zw).r; }\n',
    vNormal: 'vec2 gw = position.xz + modelMatrix[3].xz; objectNormal = normalize(vec3((landY(gw - vec2(.25, 0.)) - landY(gw + vec2(.25, 0.))) * 2., 1., (landY(gw - vec2(0., .2)) - landY(gw + vec2(0., .2))) * 2.5));', vBegin: 'transformed.y = landY(position.xz + modelMatrix[3].xz) + position.y * 1.4;', fDecl: GLSL_GROUND + GLSL_FINE + V.GLSL_FOOT, fColor: `
    float gg, gr; vec4 gc = groundCol(vWp.xz, gg, gr); vec3 nn = normalize(vWn); gc.rgb = groundFine(vWp.xz, gc.rgb, texture2D(tMaskB, mapUv(vWp.xz)).r);
    float sty = nn.y + (n2(vWp.xz * .3) - .5) * .12 + (n2(vWp.xz * 1.15 + .2) - .5) * .17 + (n1(vWp.xz * 3.1) - .5) * .06, steep = smoothstep(.57, .52, sty); gc.rgb *= 1. - .3 * smoothstep(.66, .57, sty) * (1. - steep) * (1. - uSnow); float ledge = 0.; if (steep > .001) { vec2 rq = vec2(vWp.x + vWp.y * .3, vWp.z - vWp.y * 1.2) * vec2(.095, .15); vec3 rc = rockCol(rq, vWp.xz + vWp.y * .5, vWp.y * 1.1 + .013); vec2 rl = vec2(uSunDir.x * .6, -1.) * .0075; float rh = slabH(rq) + .5 * slabH(rq * 2.3 + .31), up = rh - slabH(rq + rl) - .5 * slabH(rq * 2.3 + .31 + rl * 2.3); float band = n1(vec2(vWp.x * .02 + vWp.z * .02, vWp.y * .32)); rc *= mix(vec3(.78,.77,.80), vec3(1.12,1.07,.98), smoothstep(.34, .66, band)); rc *= 1. + clamp(up, -.8, .7) * .5; ledge = smoothstep(.12, .5, up) * steep; rc = mix(rc, rc * vec3(.80,.85,.95), uSnow * .8); gc.rgb = mix(gc.rgb, rc, steep); }
    float below = smoothstep(-.05, -.5, vWp.y - texture2D(tHeight, mapUv(vWp.xz)).g); gc.rgb *= mix(vec3(1.), vec3(.62,.8,.78), below);
    float thin = smoothstep(.62, .8, n1(vWp.xz * .11 + .7) * .6 + n2(vWp.xz * .17) * .4); float sn = uSnow * (1. - sheltered(vWp)) * (1. - below) * max(smoothstep(.40, .64, nn.y + (n2(vWp.xz * .3) - .5) * .12) * (1. - thin * .55), ledge * .92); vec3 snow = mix(vec3(.86,.91,.99), vec3(.97,.98,1.), n1(vWp.xz * .09)); snow *= .93 + .1 * n2(vWp.xz * .05); { vec2 sd = normalize(uSunDir.xz + vec2(1e-4)); float dr = n1(vWp.xz * vec2(.16, .3)) - n1((vWp.xz + sd * .09) * vec2(.16, .3)); snow *= 1. + clamp(dr * 3., -.1, .07); snow = mix(snow, snow * vec3(.86,.92,1.03), smoothstep(.0, -.03, dr) * .5); float gl = texture2D(tPave, vWp.xz * 1.7 + cameraPosition.xz * .012).b; snow += step(.985, gl) * .35 * (1. - uNight * .6) * smoothstep(26., 9., distance(cameraPosition, vWp)); } snow = mix(snow, mix(gc.rgb * .8, vec3(.72,.76,.84), .55), gc.a * .8);
    gc.rgb = mix(gc.rgb, snow, sn); gc.rgb *= 1. - uWet * .22 * (1. - sn); diffuseColor.rgb = gc.rgb * footShade(vWp.xz);` });
  // 16 by 16 pieces of one flat sheet, each lifted into its own hills by the card; the far ones coarser, with a hem hanging down so no crack shows
  const P = 16, side = LS / P, sheet = (n) => { const st = side / n, m = n + 3, pos = new Float32Array(m * m * 3), ix = new Uint32Array((m - 1) * (m - 1) * 6); let k = 0; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const q = (j * m + i) * 3, a = clamp(i - 1, 0, n), b = clamp(j - 1, 0, n); pos[q] = (a - n / 2) * st; pos[q + 1] = a !== i - 1 || b !== j - 1 ? -1 : 0; pos[q + 2] = (b - n / 2) * st * ZS; } for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const p = j * m + i, q = p + m; ix[k++] = p; ix[k++] = q; ix[k++] = p + 1; ix[k++] = p + 1; ix[k++] = q; ix[k++] = q + 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g; };
  const near = sheet(HN / P), mid = sheet(HN / P / 2); L.pieces = []; const step = HN / P;
  for (let b = 0; b < P; b++) for (let a = 0; a < P; a++) { let lo = 1e9, hi = -1e9; for (let j = b * step; j < (b + 1) * step; j += 5) for (let i = a * step; i < (a + 1) * step; i += 5) { const h = L.height[j * HN + i]; if (h < lo) lo = h; if (h > hi) hi = h; } const m = new THREE.Mesh(mid, mat), x = L0 + (a + .5) * side, z = (L0 + (b + .5) * side) * ZS; m.position.set(x, 0, z); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.receiveShadow = true; m.frustumCulled = false; group.add(m); L.pieces.push({ m, x, z, box: new THREE.Box3(new THREE.Vector3(x - side / 2 - .1, lo - 1.6, z - side * ZS / 2 - .1), new THREE.Vector3(x + side / 2 + .1, hi + .6, z + side * ZS / 2 + .1)) }); }
  L.sheets = [near, mid];
  L.mat = mat;
}

/* ---------- grass: three patches, one inside the other, that travel with you; each blade has one place in the world and keeps it, however near or far the camera is ---------- */
/** Ground something stands on for a while (the fair): no blade grows through it. [middle x, z, half width, half depth, how far in front no bush or flower stands either], V.clearing(rows) sets them all. */
U.uClear = { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }; U.uClearN = { value: 0 }; V.clearings = [];
V.clearing = (rows) => { V.clearings = rows; U.uClearN.value = Math.min(16, rows.length); for (let i = 0; i < U.uClearN.value; i++) U.uClear.value[i].set(...rows[i]); if (V.strewAgain) V.strewAgain(); };
V.cleared = (x, z) => { for (const c of V.clearings) if (Math.abs(x - c[0]) < c[2] + (c[4] ? .45 : .12) && z > c[1] - c[3] - .12 && z < c[1] + c[3] + .12 + (c[4] || 0)) return true; return false; };
const GRASS = [[36, 30, 38000], [66, 58, 44000], [132, 120, 48000]];   // (east, south, blades) from the feet outwards
function grassMesh(group) {
  const count = Math.ceil(48000 * 1.7);
  const g = new THREE.InstancedBufferGeometry(), R = rng('grass'), P = [], B = [], I = [];
  for (let b = 0; b < 5; b++) { const an = b / 5 * 6.283 + R() * .9, r = .03 + R() * .05, q = P.length / 3, h = .62 + R() * .5, ln = .16 + R() * .34; for (const [u, v] of [[-1, 0], [1, 0], [-.78, .45], [.78, .45], [0, 1]]) { P.push(u, v, 0); B.push(an, r, h, ln); } I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('blade', new THREE.BufferAttribute(new Float32Array(B), 4)); g.setIndex(I);
  const s = new Float32Array(count * 4); for (let i = 0; i < count; i++) { const cl = R(); s[i * 4] = R(); s[i * 4 + 1] = R(); s[i * 4 + 2] = R(); s[i * 4 + 3] = cl; } g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = count;
  const uWide = L.grassWide = { value: 1 }; L.grass3 = [];
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, lights: true, fog: true, uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), U, { uWide }),
    vertexShader: `#include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      ${GLSL_COMMON}${GLSL_GROUND}${GLSL_LAMP} attribute vec4 seed; attribute vec4 blade; uniform vec2 uArea; uniform float uWide, uShow; varying vec3 vLamp; uniform vec3 uFocus; uniform vec4 uClear[16]; uniform int uClearN; varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp;
      void main(){
        vec2 o = uFocus.xz + vec2(0., -uArea.y * .14), p = (seed.xy - .5) * uArea; p = o + mod(p - o + uArea * .5, uArea) - uArea * .5;
        vec4 hw = texture2D(tHeight, mapUv(p)); vec4 cq0 = projectionMatrix * viewMatrix * vec4(p.x, hw.r, p.y, 1.); vec2 e = abs(p - o) / (uArea * .5); float near = (1. - smoothstep(.72, 1., max(e.x, e.y))) * uShow;
        if (near < .01 || hw.r < hw.g - .02 || cq0.w < .2 || abs(cq0.x) > cq0.w * 1.04 + .7 || abs(cq0.y) > cq0.w * 1.04 + 1.2) { gl_Position = vec4(2., 2., 2., 1.); return; }   // (off the picture: nothing more is worked out)
        float deep = step(.4 * smoothstep(.55, .75, n1(p * .06 + .3)), seed.z); if (uSnow * deep > .985) { gl_Position = vec4(2., 2., 2., 1.); return; }   // (under the snow)
        float gr, ro; vec4 gc = groundCol(p, gr, ro); vec4 mb = texture2D(tMaskB, mapUv(p));
        float tall = n1(p * .05 + .1), keep = step(.35 + seed.w * .5, gr) * near;
        for (int i = 0; i < 16; i++) { if (i >= uClearN) break; vec2 cq = abs(p - uClear[i].xy) - uClear[i].zw; keep *= step(0., max(cq.x, cq.y)); }
        keep *= 1. - uSnow * deep; float h = (.13 + .13 * seed.z + .3 * smoothstep(.5, .82, tall)) * blade.z * keep; float a = seed.w * 6.283 + blade.x; vec2 dir = vec2(cos(a), sin(a));
        float w = (.013 + .008 * seed.z) * uWide, k = position.y; vec3 wp = vec3(p.x + dir.x * blade.y, hw.r - .02, p.y + dir.y * blade.y);
        float gust = n1(p * .03 + uTime * .06 * uWind) - .35; vec2 bend = uWind * (gust * 1.5 * uGust + .1 * sin(uTime * 2.3 + seed.x * 40.)) + dir * blade.w * 2.2; vec3 tr = tread(vec3(p.x, hw.r + .1, p.y), .6); bend += tr.xy * 1.4;
        wp.xz += vec2(dir.y, -dir.x) * position.x * w; wp.xz += bend * k * k * h * .9; wp.y += h * k * (1. - .35 * min(1., dot(bend, bend)));
        vec3 tip = mix(gc.rgb * 1.3 + vec3(.02,.03,.0), uGrassTip, .16 + .34 * seed.z); vC = mix(gc.rgb * .7, tip, k * (.75 + .25 * seed.y)); vC = mix(vC, mix(vec3(.62,.56,.42), vec3(.93,.96,1.), smoothstep(.2, .9, k)), uSnow * .85); vK = k; vWp = wp; vLamp = lampLit(wp, vec3(0., 1., 0.), .6);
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
      ${GLSL_COMMON} varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp; varying vec3 vLamp;
      void main(){ float sh = getShadowMask(); vec3 li = ambientLightColor + vLamp;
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
  GRASS.forEach(([w, d, n], i) => { const gg = i ? new THREE.InstancedBufferGeometry() : g; if (i) { gg.setIndex(g.index); for (const k of ['position', 'blade', 'seed']) gg.setAttribute(k, g.attributes[k]); } const mm = i ? mat.clone() : mat; mm.uniforms = Object.assign({}, mat.uniforms, { uArea: { value: new THREE.Vector2(w, d) }, uShow: { value: 1 } }); const m = new THREE.Mesh(gg, mm); m.frustumCulled = false; m.receiveShadow = true; m.userData.n = n; group.add(m); L.grass3.push(m); });
  /* in deep snow only the tallest four in ten can show at all: those same blades, by themselves, are all the card is given then */
  const few = [], upTo = new Uint32Array(count + 1); for (let i = 0; i < count; i++) { if (s[i * 4 + 2] < .4) few.push(s[i * 4], s[i * 4 + 1], s[i * 4 + 2], s[i * 4 + 3]); upTo[i + 1] = few.length / 4; } const all = g.attributes.seed, tall = new THREE.InstancedBufferAttribute(new Float32Array(few), 4); L.grassDeep = false;
  L.grassSet = (k) => { for (const m of L.grass3) { const n = Math.min(count, Math.round(m.userData.n * k)); m.geometry.setAttribute('seed', L.grassDeep ? tall : all); m.geometry.instanceCount = L.grassDeep ? upTo[n] : n; } L.grassK = k; }; L.grassSet(GFX.now.grass);
}

/* ---------- water ---------- */
function waterMesh(group) {
  // still, deep sea in big squares; near any shore two corners a cell, at the height the water stands there
  const N = LS * 2, T = 8, B = N / T, step = HN / N, PT = 8, tiles = Array.from({ length: PT * PT }, () => ({ pos: [], ix: [], id: new Map() })), wet = (i, j) => L.fieldShore[Math.min(HN - 1, j * step) * HN + Math.min(HN - 1, i * step)] > 101, deep = (i, j) => { const k = Math.min(HN - 1, j * step) * HN + Math.min(HN - 1, i * step); return V.fields.salt[k] < 80; }; L.fieldShore = V.fields.shore;
  const vert = (t, i, j) => { const q = j * (N + 1) + i; let v = t.id.get(q); if (v == null) { v = t.pos.length / 3; t.id.set(q, v); const x = L0 + i / 2, y = L0 + j / 2; t.pos.push(x, V.waterY(x, y), y * ZS); } return v; };
  for (let bj = 0; bj < B; bj++) for (let bi = 0; bi < B; bi++) { const i0 = bi * T, j0 = bj * T, t = tiles[Math.min(PT - 1, bj * PT / B | 0) * PT + Math.min(PT - 1, bi * PT / B | 0)]; let all = true; for (const [a, b] of [[0, 0], [T, 0], [0, T], [T, T], [T / 2, T / 2]]) if (!deep(i0 + a, j0 + b)) { all = false; break; }
    const put = (i, j, s) => {
      if (s === 1) { const c = [0, 1, 2, 3].map(q => V.waterY(L0 + (i + (q & 1)) / 2, L0 + (j + (q >> 1)) / 2)); if (Math.max(...c) - Math.min(...c) > .28 && !deep(i, j)) { const K = 5, o = t.pos.length / 3; for (let v = 0; v <= K; v++) for (let u = 0; u <= K; u++) { const x = L0 + (i + u / K) / 2, y = L0 + (j + v / K) / 2; t.pos.push(x, V.waterY(x, y), y * ZS); } for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const a = o + v * (K + 1) + u, b = a + K + 1; t.ix.push(a, b, a + 1, a + 1, b, b + 1); } return; } }   // a fall: finer, so its edge follows the rock
      const a = vert(t, i, j), b = vert(t, i, j + s), c = vert(t, i + s, j), d = vert(t, i + s, j + s); t.ix.push(a, b, c, c, b, d); }; if (all) { put(i0, j0, T); continue; } for (let j = j0; j < j0 + T; j++) for (let i = i0; i < i0 + T; i++) if (wet(i, j) || wet(i + 1, j) || wet(i, j + 1) || wet(i + 1, j + 1)) put(i, j, 1); }
  { const t = tiles[0].far = { pos: [], ix: [] }, a = L0, e = L0 + LS, f = 420, y = -.2, sq = (x0, y0, x1, y1) => { const o = t.pos.length / 3; t.pos.push(x0, y, y0 * ZS, x0, y, y1 * ZS, x1, y, y0 * ZS, x1, y, y1 * ZS); t.ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }; sq(e, -f, e + f, e + f); sq(-f, e, e, e + f); }
  const mat = patch(new THREE.MeshLambertMaterial({ transparent: true }), { key: 'water', noPick: true, noRim: true, noSnow: true, uniforms: { uIce: U.uIce, tIce: U.tIce, uMere: U.uMere, uMereBox: U.uMereBox }, vDecl: 'varying float vSea; uniform sampler2D tMaskB; uniform vec4 uMap, uMereBox; uniform vec2 uMere;', vWorld: `vSea = 0.; { vec2 mp = vec2(v3w.x, v3w.z / .8), me = min(mp - uMereBox.xy, uMereBox.zw - mp); v3w.y -= uMere.y * smoothstep(0., 3., min(me.x, me.y)) * step(abs(v3w.y - uMere.x), .1); } v3w.y += (n1(v3w.xz * .02 + uTime * .02) - .5) * .06;`,
    fDecl: GLSL_GROUND + 'uniform float uIce; uniform sampler2D tIce; varying float vSea;', fColor: `
    vec2 p = vWp.xz, uv = mapUv(p); bool inMap = all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)));
    vec4 a = texture2D(tMaskA, uv), b = texture2D(tMaskB, uv); float d = inMap ? vWp.y - texture2D(tHeight, uv).r : 1.6, wd = inMap ? (a.b - .502) * 10.6 : -5., sea = inMap ? step(b.a, .5) : 1.;
    float t = uTime * .02; vec2 w1 = vec2(n1(p * .09 + t), n1(p * .09 - t + .5)) - .5, w2 = vec2(n2(p * .06 - t * 1.6), n2(p * .06 + t * 1.4 + .3)) - .5; vec3 wn = normalize(vec3(w1.x * .9 + w2.x * .5, 1., w1.y * .9 + w2.y * .5));
    vec3 shallow = mix(vec3(.45,.83,.76), vec3(.5,.87,.84), sea), deep = mix(vec3(.07,.36,.42), vec3(.05,.34,.52), sea); vec3 c = mix(shallow, deep, smoothstep(.0, sea > .5 ? 1.35 : .95, d + w1.x * .25));
    float ca = texture2D(tNoise, p * .11 + w1 * .16 + t * .5).a, cb = texture2D(tNoise, p * .13 - w2 * .2 - t * .4).a; float caus = pow(1. - min(ca, cb), 7.); c += caus * .22 * (1. - smoothstep(.2, 1.1, d));
    if (sea > .5) { float off = inMap ? -(b.a - .502) * 21.2 : 10., sw = n1(p * vec2(.03, .055) + vec2(t * .9, t * 1.7)), sw2 = n1(p * vec2(.07, .11) - vec2(t * 1.1, -t * 2.1)), cr0 = sw * .65 + sw2 * .35; c = mix(c, vec3(.025,.20,.36), smoothstep(1.5, 9.5, off) * .62); c *= 1. + (cr0 - .5) * .75 * smoothstep(.5, 4., off); c += vec3(.05,.13,.13) * smoothstep(.58, .74, cr0) * smoothstep(1., 5., off); }
    float line = wd * -1., f1 = smoothstep(mix(.055, .085, sea), .02, d + (n2(p * .22 + t) - .5) * .07) * mix(.55, .95, sea), wave = fract(line * .7 - uTime * .11 + n1(p * .05) * 1.6); float f2 = smoothstep(.1, .0, abs(wave - .5) - .02) * smoothstep(1.5, .2, line) * smoothstep(.35, .6, n2(p * .13 + t * .6)) * mix(.35, 1., sea);
    float caps = sea * smoothstep(1.5, 4., line) * smoothstep(.60, .70, n2(p * vec2(.05, .12) + vec2(t * .8, t * 2.2))) * smoothstep(.56, .68, n1(p * vec2(.03, .055) + vec2(t * .9, t * 1.7))) * (.35 + .4 * uGust); float foam = clamp(f1 + f2 * .8 + caps * .7, 0., 1.) ; vec3 vd = normalize(cameraPosition - vWp); float fr = pow(1. - max(dot(vd, wn), 0.), 4.); c = mix(c, uSkyCol * 1.05, clamp(fr * .75 + .05, 0., .6));
    float sp = pow(max(dot(reflect(-uSunDir, wn), vd), 0.), 90.) * 1.6 * (1. - uNight * .6); { float gx = n2(p * .55 + vec2(t * 2.6, -t * 1.9)) * n2(p * .47 - vec2(t * 2.1, t * 2.8)), az = pow(max(dot(reflect(-uSunDir, vec3(0., 1., 0.)), vd), 0.), 5.); sp += smoothstep(.40, .52, gx) * az * mix(1.5, 1.1, uNight) * mix(.35, 1., sea) * smoothstep(.1, .5, d); } float al = smoothstep(0., .03, d) * clamp(.42 + smoothstep(0., .5, d) * .55, 0., 1.);
    { vec3 gn = normalize(cross(dFdx(vWp), dFdy(vWp))); float st = smoothstep(.22, .6, 1. - abs(gn.y)) * (1. - sea); if (st > 0.) { float sx = abs(gn.x) > abs(gn.z) ? p.y : p.x, s1 = n2(vec2(sx * .55, vWp.y * .09 + uTime * .32)), s2 = n1(vec2(sx * .9 + .3, vWp.y * .16 + uTime * .5)); foam = mix(foam, smoothstep(.38, .72, s1 * .6 + s2 * .5) * .9, st); c = mix(c, vec3(.42,.78,.82), st * .75); al = mix(al, .96, st); } }
    float iceV = texture2D(tIce, vec2(vWp.x, vWp.z / .8) / 256.).r; iceV += ((n1(p * .23) - .5) * .5 + (n2(p * .71) - .5) * .3) * iceV * (1. - iceV) * 4. * .8; float ice = uIce * (1. - sea) * max(smoothstep(.45, .5, iceV), .85 * smoothstep(.13, .07, d + (n1(p * .09) - .5) * .14) * step(.75, abs(normalize(cross(dFdx(vWp), dFdy(vWp))).y))); if (ice > .02) { vec3 c0 = c; float al0 = al, fo0 = foam, sp0 = sp; float cr = smoothstep(.05, .0, texture2D(tNoise, p * .05 + .13).a); c = mix(vec3(.74,.88,.95), vec3(.9,.96,1.), n1(p * .07)) - cr * .12; c = mix(c, vec3(.97), smoothstep(.5, .75, n1(p * .045 + .4)) * .7); foam *= .3; sp *= .4; al = .97; c = mix(c, vec3(.99), smoothstep(.62, .47, iceV) * step(.2, iceV) * .8); c = mix(c0, c, ice); al = mix(al0, al, ice); foam = mix(fo0, foam, ice); sp = mix(sp0, sp, ice); }
    diffuseColor = vec4(mix(c, vec3(1.), foam), max(al, foam) * smoothstep(-.004, .012, d));`, fLight: 'outgoingLight += uSunCol * sp * .8;' });
  L.water3 = []; for (const t of [...tiles, tiles[0].far]) { if (!t.ix.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(t.pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(t.ix); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; group.add(m); L.water3.push(m); }
}
V.buildLand = function (group) { const t = performance.now(); buildLand(); groundMesh(group); const t1 = performance.now(); grassMesh(group); waterMesh(group); L.ms = { fields: L.ms, all: performance.now() - t, water: performance.now() - t1 }; };
/* ---------- the lake the story lowers: its surface sinks (or fills) over a few seconds, and everything that asks how high the water stands is told ---------- */
U.uMere = { value: new THREE.Vector2(0, 0) }; U.uMereBox = { value: new THREE.Vector4(0, 0, 1, 1) };
/** The ice, drawn from the very field the feet go by (gardenIceField): asked each frame, sent to the card only when it changes. */
U.tIce.value = new THREE.DataTexture(new Uint8Array(4), 1, 1); U.tIce.value.needsUpdate = true;
function iceFrame() {
  if (typeof gardenIceField !== 'function') return; const f = gardenIceField(); if (f === L.iceF) return; L.iceF = f; U.tIce.value.dispose(); const n = f ? Math.sqrt(f.length) : 1, t = U.tIce.value = new THREE.DataTexture(f || new Uint8Array(1), n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
}
V.iceAt = (x, y) => U.uIce.value > .5 && typeof gardenIceOn6 === 'function' && gardenIceOn6(x, y);
function mereFrame(dt) {
  if (typeof gardenMereLevel !== 'function' || !GARDEN_MAP6) return; const lv = gardenMereLevel(), D = GardenIslandLayout.data, M = U.uMere.value; if (L.mereAt == null) { const b = D.mere.box; M.x = D.waterLevels[0]; U.uMereBox.value.set(b.x / 2, b.y / 2, (b.x + b.w) / 2, (b.y + b.h) / 2); L.mereAt = 0; }
  const drop = D.waterLevels[0] - gardenMereWaterY(lv); if (Math.abs(M.y - drop) > .002) M.y += Math.sign(drop - M.y) * Math.min(Math.abs(drop - M.y), dt * .35);
  if (lv === L.mereAt) return; L.mereAt = lv; const N = HN, q = U.uMereBox.value, k = N / LS, i0 = Math.floor((q.x - L0) * k), i1 = Math.ceil((q.z - L0) * k), j0 = Math.floor((q.y - L0) * k), j1 = Math.ceil((q.w - L0) * k), W = L.water; if (!L.mereW) L.mereW = W.slice();
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const p = j * N + i, w = L.mereW[p]; if (Math.abs(w - M.x) > .1) continue; const x = (i + .5) / k + L0, y = (j + .5) / k + L0, e = clamp(Math.min(x - q.x, q.z - x, y - q.y, q.w - y) / 3, 0, 1); W[p] = w - drop * e * e * (3 - 2 * e); L.hf[p * 4 + 1] = THREE.DataUtils.toHalfFloat(W[p]); } L.tex.needsUpdate = true;
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4();
V.parts.push({ name: 'land', frame(dt) { if (!L.pieces || !S.camera) return; iceFrame(); mereFrame(Math.min(.1, dt || .016)); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse)); const f = U.uFocus.value, d0 = S.cam.dist, end = S.scene.fog.far + 6;
  // from further off the blades are a little broader, so a meadow keeps its cover; the closest patch lies down when its blades are too small to see
  { const deep = U.uSnow.value > .986; if (deep !== L.grassDeep) { L.grassDeep = deep; L.grassSet(L.grassK); } } L.grassWide.value = (1 + Math.max(0, d0 - 12) * .045) * (L.grassK < .5 ? 1.35 : 1); L.grass3[0].material.uniforms.uShow.value = 1 - sstep(30, 40, d0); L.grass3[0].visible = d0 < 40; for (const p of L.pieces) { const d = Math.hypot(Math.max(0, Math.abs(p.x - f.x) - 9), Math.max(0, Math.abs(p.z - f.z) - 7)), on = d < end && _fr.intersectsBox(p.box); p.m.visible = on; if (on) p.m.geometry = L.sheets[d < 74 ? 0 : 1]; } } });
