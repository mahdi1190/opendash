/* ============================================================
   THE LAND. The map maker bakes it (assets/garden/island-v7-fields.bin, four samples a cell): the ground's height, how far it is to a path,
   to water and to the sea, how high the water stands, and what is underfoot. Here those become one height texture and two mask textures,
   and the graphics card shapes the ground from them, so nothing is built corner by corner and the whole vale is ready in a blink.
     V.height(x, y)      ground height at a cell point      V.waterY(x, y)   the water's surface there
     V.maskAt(x, y)      { way, soil, forest, moor, rock, fresh, sea, hard, soft, road (units to those edges, - inside), wear, id (surface: 11 flags ...) } there
   The stuffs themselves are drawn by 11-surfaces.js; kerbs, gutters, steps and planks are 12-street.js; what a street is laid with comes from tools/island-v6/ground.mjs.
   ============================================================ */
let L0 = -20, LS = 296, HN = 1184;                                // the mapped square in cells, and its samples across
const L = V.land = { height: null, water: null };
const sampler = (arr, N) => (x, y) => { let u = (x - L0) / LS * N - .5, v = (y - L0) / LS * N - .5; u = clamp(u, 0, N - 1.001); v = clamp(v, 0, N - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (arr[k] * (1 - a) + arr[k + 1] * a) * (1 - b) + (arr[k + N] * (1 - a) + arr[k + N + 1] * a) * b; };
/** The baked file as arrays: { head, h16 (low plane, high plane), shore, level, surf, salt, hard, road, soft, wear, kind, bond, turn, raise, run, side, lines } (tools/island-v6/ground.mjs says what each is). Unpacked once, before the world starts. */
V.unpackLand = async function (buf) {
  const u8 = new Uint8Array(buf), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))), body = new Uint8Array(await new Response(new Blob([u8.subarray(4 + hl)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const F = { head }, n = head.n * head.n; let at = 0; for (const p of head.parts) { const l = head.sizes[p]; F[p] = body.subarray(at, at + l); at += l; } const N = head.n; for (const p of ['hard', 'road', 'soft', 'wear']) { const a = F[p]; for (let j = 0, k = 0; j < N; j++) { let v = 0; for (let i = 0; i < N; i++, k++) a[k] = v = v + a[k] & 255; } } for (const p of ['run', 'side']) { const a = F[p], o = new Uint16Array(n); for (let j = 0, k = 0; j < N; j++) { let v = 0; for (let i = 0; i < N; i++, k++) o[k] = v = v + a[k] + (a[n + k] << 8) & 65535; } F[p] = o; } if (F.levelHi) { const a = new Uint16Array(n); for (let k = 0; k < n; k++) a[k] = F.level[k] | F.levelHi[k] << 8; F.level = a; } V.fields = F; return F;
};
U.tLaid = { value: null }; U.uTrod = { value: 1 }; U.uPud = { value: 0 }; U.uRain = { value: 0 };
/** Which cells are dug beds: 1 each. */
function soilCells(C) {
  const D = GardenIslandLayout.data, soil = new Uint8Array(C * C); for (const id in D.sectionCells) { const own = D.retainedSectionEntitlements.find(e => e.id === id); if (own && !/bed|veg|crop|plot|patch|row/.test((own.kind || '') + (own.fam || ''))) continue; for (const [x, y] of D.sectionCells[id]) soil[y * C + x] = 1; } return soil;
}
/* The numbers of the land, all of them, from the baked file: { H, W, hf, a, c, q, lines }. It touches neither page nor card: a helper beside the page does it (09-work.js). */
function landSize(head) { HN = head.n; L0 = head.l0; LS = head.size; }
function landNumbers(F, zone, soil, country) {
  const { head } = F, n = head.n * head.n, N = head.n; landSize(head);
  const H = new Float32Array(n), W = new Float32Array(n), hf = new Float32Array(n * 4), gk = head.groundK || 100, lo = head.lo, k16 = head.span / 65535;
  for (let j = 0, q = 0; j < N; j++) { let v = 0; for (let i = 0; i < N; i++, q++) { v = v + F.h16[q] + (F.h16[n + q] << 8) & 65535; const h = lo + v * k16, lv = F.level[q]; let w = lv ? lv / 20 - 1 : -.2; if (F.shore[q] < 126 && w > h - .06) w = h - .1; H[q] = h; W[q] = w; hf[q * 4] = h; hf[q * 4 + 1] = w; hf[q * 4 + 2] = (F.road[q] - 128) / gk; hf[q * 4 + 3] = (F.hard[q] - 128) / gk; } }
  // where a stream drops from one level to the next its sheet lies on the rock all the way down (else it would sink through the lip in spikes)
  { const lv = F.level, R = 5; for (let j = R; j < N - R; j++) for (let i = R, q = j * N + R; i < N - R; i++, q++) { if (F.shore[q] < 124 || F.salt[q] < 128 || !lv[q]) continue; let a = lv[q], b = a; for (const o of [R, -R, R * N, -R * N, 2, -2, 2 * N, -2 * N]) { const l = lv[q + o]; if (l && F.shore[q + o] >= 124) { if (l < a) a = l; if (l > b) b = l; } } if (b - a < 6) continue; let w = Math.max(W[q], H[q] + .13); const low = a / 20 - 1, over = w - H[q]; if (w > low + .2 && over > .45) { const e = clamp((over - .45) / .5, 0, 1); w = Math.max(low, w + (H[q] + .13 - w) * e * e * (3 - 2 * e)); } if (Math.abs(w - W[q]) > .002) { W[q] = w; hf[q * 4 + 1] = w; } } }
  L.height = H; L.water = W; V.height = sampler(H, N); V.waterY = sampler(W, N);
  // which country a cell is in, softened, and where the beds are dug
  const C = Math.round(Math.sqrt(zone.length)), forest = new Float32Array(C * C), moor = new Float32Array(C * C), tmp = new Float32Array(C * C);
  for (let i = 0; i < C * C; i++) moor[i] = zone[i] === 5 ? 1 : 0;
  // a wood is where trees stand near each other, whatever the country is called: leaves lie under them, and a glade, a field or a vineyard is open grass (orchards and avenues count for little)
  { const R = 6, T = country.trees; for (let t = 0; t < T.length; t += 3) { const x = T[t], y = T[t + 1], w = T[t + 2]; for (let j = Math.max(0, Math.floor(y - R)); j <= Math.min(C - 1, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(C - 1, x + R); i++) { const d = Math.hypot(i + .5 - x, (j + .5 - y) * ZS); if (d < R - 1) forest[j * C + i] += w * (1 - d / (R - 1)); } } for (let i = 0; i < C * C; i++) forest[i] = sstep(.45, 1.35, forest[i]); }
  const soft = (a) => { for (let t = 0; t < 2; t++) for (const [s, o] of [[1, C], [C, 1]]) { for (let r = 0; r < C; r++) { let sum = a[r * o] * 5; for (let i = 1; i <= 4; i++) sum += a[r * o + i * s]; for (let i = 0; i < C; i++) { tmp[i] = sum / 9; sum += a[r * o + Math.min(C - 1, i + 5) * s] - a[r * o + Math.max(0, i - 4) * s]; } for (let i = 0; i < C; i++) a[r * o + i * s] = tmp[i]; } } }; soft(forest); soft(moor);
  const a = new Uint8Array(n * 4), c = new Uint8Array(n * 4), per = N / LS;
  for (let j = 0, q = 0; j < N; j++) { const cy = clamp(L0 + (j + .5) / per, 0, C - .01), v = clamp(cy - .5, 0, C - 1.01), jy = v | 0, fv = v - jy, row = (cy | 0) * C; for (let i = 0; i < N; i++, q++) {
    const cx = clamp(L0 + (i + .5) / per, 0, C - .01), u = clamp(cx - .5, 0, C - 1.01), ix = u | 0, fu = u - ix, k = jy * C + ix, z = q * 4, w0 = (1 - fu) * (1 - fv), w1 = fu * (1 - fv), w2 = (1 - fu) * fv, w3 = fu * fv, sf = F.surf[q]; a[z] = F.soft[q]; a[z + 1] = F.wear[q]; a[z + 2] = 256 - F.shore[q] > 255 ? 255 : 256 - F.shore[q]; a[z + 3] = soil[row + (cx | 0)] ? 255 : 0;
    c[z] = (forest[k] * w0 + forest[k + 1] * w1 + forest[k + C] * w2 + forest[k + C + 1] * w3) * 255; c[z + 1] = (moor[k] * w0 + moor[k + 1] * w1 + moor[k + C] * w2 + moor[k + C + 1] * w3) * 255; c[z + 2] = sf & 64 ? 150 : 0; c[z + 3] = F.salt[q]; } }
  // under a crop the ground is dug (no wild flowers between the rows); the crops themselves: 31-flora.js
  for (const { poly, v } of country.crops) { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), at = (v) => Math.round((v - L0) * per); for (let j = Math.max(0, at(Math.min(...ys)) - 1); j <= Math.min(N - 1, at(Math.max(...ys)) + 1); j++) for (let i = Math.max(0, at(Math.min(...xs)) - 1); i <= Math.min(N - 1, at(Math.max(...xs)) + 1); i++) { const x = L0 + (i + .5) / per, y = L0 + (j + .5) / per; if (V.inPoly(x, y, poly) || V.inPoly(x + .2, y, poly) || V.inPoly(x - .2, y, poly) || V.inPoly(x, y + .25, poly) || V.inPoly(x, y - .25, poly)) a[(j * N + i) * 4 + 3] = v; } }
  // whose stones lie where, and how far along and across that street: whole numbers, read by themselves (11-surfaces.js)
  const q = new Uint16Array(n * 4); for (let k = 0; k < n; k++) { q[k * 4] = F.kind[k] | F.bond[k] << 8; q[k * 4 + 1] = F.run[k]; q[k * 4 + 2] = F.side[k]; q[k * 4 + 3] = F.turn[k] | F.raise[k] << 8; }
  if (L.letDown) L.letDown(hf, F); return { H, W, hf, a, c, q, lines: L.lines };
}
function buildLand() {
  const F = V.fields; if (!F) throw new Error('The land has not been loaded.'); const t0 = performance.now(), N = F.head.n; landSize(F.head); let B = V.baked('land'); if (!B) { const zone = gardenIslandCells6().zone; B = landNumbers(F, zone, soilCells(Math.round(Math.sqrt(zone.length))), GardenVale3D.country()); } const { H, W, hf, a, c, q } = B;
  L.height = H; L.water = W; V.height = sampler(H, N); V.waterY = sampler(W, N); L.hf = hf; L.lines = B.lines;
  /* a piece of a picture may only be sent when the card has the whole of it: before that the piece would be all it ever gets, and the rest stays nought (a brown world) */
  const whole = (t) => { t.addUpdateRange = (start, count) => { const p = S.r && S.r.properties.get(t); if (p && p.__webglTexture) t.updateRanges.push({ start, count }); }; return t; };
  const tex = (d) => { const t = whole(new THREE.DataTexture(d, N, N)); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  U.tMaskA.value = tex(a); U.tMaskB.value = tex(c); U.tNoise.value = noiseTexture(); L.A = a; L.B = c;
  { const t = whole(new THREE.DataTexture(q, N, N, THREE.RGBAIntegerFormat, THREE.UnsignedShortType)); t.internalFormat = 'RGBA16UI'; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; U.tLaid.value = t; }
  const ht = L.tex = whole(new THREE.DataTexture(hf, N, N, THREE.RGBAFormat, THREE.FloatType)); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true; U.tHeight.value = ht;
  const sSalt = sampler(F.salt, N), sShore = sampler(F.shore, N); L.seaDist = (x, y) => (sSalt(x, y) - 128) / 12; L.shoreDist = (x, y) => (128 - sShore(x, y)) / 24; L.freshDist = (x, y) => { const d = L.shoreDist(x, y), s = L.seaDist(x, y); return d < s - .25 ? d : Math.max(d, s > 2 ? d : 4); };
  U.uMap.value.set(L0, L0 * ZS, 1 / LS, 1 / (LS * ZS)); L.ms = performance.now() - t0;
}
/** The masks at a cell point. */
V.maskAt = (x, y) => { const i = clamp((x - L0) / LS * HN | 0, 0, HN - 1), j = clamp((y - L0) / LS * HN | 0, 0, HN - 1), k = j * HN + i, z = k * 4, a = L.A, c = L.B, F = V.fields, hard = (F.hard[k] - 128) / 100, soft = (F.soft[k] - 128) / 100; return { way: clamp(.5 - Math.min(hard, soft) * 1.3, 0, 1), soil: a[z + 3] / 255, forest: c[z] / 255, moor: c[z + 1] / 255, rock: c[z + 2] / 255, fresh: L.freshDist(x, y), sea: L.seaDist(x, y), hard, soft, road: (F.road[k] - 128) / 100, wear: F.wear[k] / 255, id: hard < 0 ? F.kind[k] & 15 : F.kind[k] >> 4 }; };

/* ---------- how the ground looks ---------- */
/* What the ground, the grass and the crags share: where a place lies on the fields, the green of the grass there, bare rock. (The water reads the same fields: mapUv.) */
const GLSL_GROUND = `
uniform sampler2D tHeight, tMaskA, tMaskB; uniform vec4 uMap; uniform vec3 uGrassA, uGrassB, uGrassTip, uDry; uniform float uAutumn;
vec2 mapUv(vec2 p){ return (p - uMap.xy) * uMap.zw; }
vec3 grassCol(vec2 p, vec4 b){
  float a = n1(p * .021), c = n2(p * .057 + .31), e = n1(p * .0093 + .3), d = n1(p * .043 + .6);
  vec3 g = mix(uGrassB, uGrassA, smoothstep(.28, .72, a * .62 + c * .38)); g = mix(g, uGrassTip, smoothstep(.5, .9, e) * .30);
  g = mix(g, uDry, smoothstep(.50, .84, d) * (.26 + b.g * .38)); g = mix(g, uGrassB * vec3(.70, .78, .66), b.r * .6);
  return g;
}
vec3 rockCol(vec2 q, vec2 p, float h){
  float nA = n2(p * .23), nB = n1(p * .19), bed = floor(h + nB * .8), led = fract(h + nB * .8), sl = texture2D(tNoise, q * 1.3 + bed * .37).a, rt = fract(sin(bed * 12.9) * 43.7);
  vec3 c = mix(mix(vec3(.165,.160,.158), vec3(.225,.208,.185), rt), vec3(.285,.255,.212), nB) * (.68 + .5 * n2(p * .61 + .1)); c *= mix(.55, 1., smoothstep(.0, .12, sl)); c *= h == 0. ? 1. : mix(.6, 1., smoothstep(.0, .12, led)) * (1. - .22 * smoothstep(.8, 1., led));
  c = mix(c, vec3(.30,.27,.15), smoothstep(.62, .76, n2(p * .37 + .4)) * .35);
  return mix(c, vec3(.085,.105,.040) * (.8 + .5 * nA), smoothstep(.52, .70, n1(p * .15 + .2) + (.1 - sl) * .6 + (h == 0. ? 0. : (led - .75) * .3)) * .7);
}
/* how much grass stands at p (0..1), how trodden it is, and how far the nearest edge of paving or path is */
float grassAt(vec2 p, vec4 h, vec4 a, vec4 b, out float wear, out float edge){
  float soft = (a.r - .502) * 2.55, wob = (n2(p * .23) - .5) * .22 + (n1(p * .19) - .5) * .12, sea = (b.a - .502) * 21.2, wd = (a.b - .502) * 10.6, g; wear = a.g; edge = min(h.a, soft + wob);
  g = smoothstep(.0, .05, h.a) * smoothstep(-.13, .07, soft + wob) * (1. - smoothstep(.35, .6, a.a)) * smoothstep(1.4, 2.6, sea + wob * 4.) * smoothstep(.12, .5, wd + wob); return g * (1. - smoothstep(.30, .46, b.b + wob * .8 + (n2(p * .83 + .3) - .5) * .5));
}`;
V.GLSL_GROUND = GLSL_GROUND;
/* The ground itself, for its own pixels only. It fills gAlb (colour), gN (which way it faces), gH (how high in its own relief), gRough, and what the light needs to know. */
const GLSL_SURF = () => GLSL_SHEETS + `
precision highp usampler2D; uniform usampler2D tLaid; uniform float uTrod, uPud, uRain, uIce;
vec3 gAlb, gP, gN; float gSno, gH, gRough, gCav, gWear, gHard, gRoad, gLaid, gLoose, gStreet, gPor, gSnow, gPuddle, gFresh, gBed; vec2 gX, gY;
/* who went over the snow: here and there one short trail, a hare's leaps, a fox's straight line or a bird's little forks. xy: how it dips, z: how deep */
vec3 trails(vec2 p){ vec2 q = p / 9.5, ci = floor(q); vec3 h = fract(sin(vec3(dot(ci, vec2(12.9898, 78.233)), dot(ci, vec2(39.346, 11.135)), dot(ci, vec2(73.156, 52.235)))) * 43758.5453); if (h.x > .62) return vec3(0.); vec2 d = p - (ci + .5 + (h.yz - .5) * .16) * 9.5; float an = h.y * 6.283, c = cos(an), s = sin(an), L = 2.6 + 1.2 * h.z; d = vec2(c * d.x + s * d.y, -s * d.x + c * d.y); d.y += sin(d.x * .7 + h.z * 6.) * .28; if (abs(d.x) > L || abs(d.y) > .3) return vec3(0.);
  float k = 0.; vec2 e = vec2(0.); if (h.x < .24) { float st = .62; vec2 f = vec2((fract(d.x / st) - .5) * st, d.y); vec2 a = f - vec2(.10, .055 * sign(d.y)), b = f + vec2(f.x > -.12 ? .06 : .17, 0.); float ka = 1. - length(a / vec2(.095, .042)), kb = 1. - length(b / vec2(.045, .036)); k = max(ka, kb); e = ka > kb ? a : b; } else if (h.x < .46) { float st = .21, n = floor(d.x / st); vec2 f = vec2((fract(d.x / st) - .5) * st, d.y - (mod(n, 2.) - .5) * .06); k = 1. - length(f / vec2(.056, .042)); e = f; } else { float st = .115, n = floor(d.x / st); vec2 f = vec2((fract(d.x / st) - .5) * st, d.y - (mod(n, 2.) - .5) * .045); float w = .010 + .004 * abs(f.x); k = max(1. - abs(f.y) / w, 1. - abs(abs(f.y) + f.x - .012) / w) * step(abs(f.x), .038); e = f; }
  k = smoothstep(-.10, .45, k); vec2 g = vec2(c * e.x - s * e.y, s * e.x + c * e.y); return vec3(g * -9. * k, k); }
/* put a stuff over what is there: w how much of it shows */
void over(float w, vec3 c, float h, vec3 tilt, float ro){ gAlb = mix(gAlb, c, w); gH = mix(gH, h, w); gP = mix(gP, tilt, w); gRough = mix(gRough, ro, w); }
void sheet(int k, vec2 q, vec2 u, float turn, float s, out vec4 a, out vec4 b, out vec3 t){ mat2 m = mat2(u.x, -u.y, u.y, u.x) * s; lay(k, m * q + turn, m * gX, m * gY, a, b); t = vec3(u.x * b.r - u.y * b.g, 0., u.y * b.r + u.x * b.g); }
/* loose stuff: two different cuts of the same sheet, so it never shows its size */
void loose(int k, vec2 p, out vec4 a, out vec4 b, out vec3 t){ float n = smoothstep(.40, .60, n1(p * .083 + .17)); vec4 a2, b2; vec3 t2; a = vec4(0.); b = a; t = vec3(0.); if (n < .99) sheet(k, p, vec2(1., 0.), 0., 1., a, b, t); if (n > .01) { sheet(k, p, vec2(.7986, .6018), .37, .83, a2, b2, t2); a = mix(a, a2, n); b = mix(b, b2, n); t = mix(t, t2, n); } }
/* whose stones these are, and where on that street p lies: x along it, y across */
/* how near the foot of a wall or a post is: 1 against it, 0 from .62 on (21-detail.js) */
float footNear(vec2 p){ if (uFoot.w < .5) return 0.; vec2 u = (p - uFoot.xy) * uFoot.z, e = smoothstep(vec2(0.), vec2(.06), u) * smoothstep(vec2(0.), vec2(.06), 1. - u); return e.x * e.y <= 0. ? 0. : texture2D(tFoot, u).r * e.x * e.y; }
float gOwn; vec2 gSeamN;
void street(vec2 p, vec2 uv, out int hid, out int sid, out vec2 st, out vec2 u, out float seam, out bool area, out bool kerbed){
  vec2 q = uv * float(textureSize(tLaid, 0).x) - .5, f = fract(q); ivec2 o = ivec2(floor(q)); uvec4 T[4]; float w[4]; w[0] = (1. - f.x) * (1. - f.y); w[1] = f.x * (1. - f.y); w[2] = (1. - f.x) * f.y; w[3] = f.x * f.y;
  T[0] = texelFetch(tLaid, o, 0); T[1] = texelFetch(tLaid, o + ivec2(1, 0), 0); T[2] = texelFetch(tLaid, o + ivec2(0, 1), 0); T[3] = texelFetch(tLaid, o + ivec2(1, 1), 0);
  /* whose paving: a number for each, and a half for the other side of a mitre; e how far the next paving is (the map maker bakes it), so the line between two is a true line and not the edge of a sample */
  uint cl[4]; float e[4]; for (int i = 0; i < 4; i++) { uint c = T[i].r >> 8u; cl[i] = c > 0u ? c | (T[i].a >> 12u & 1u) << 8u : 0u; e[i] = .35 - float(T[i].a >> 13u) * .05; }
  int b = 0; sid = int(T[0].r >> 4u & 15u); seam = .35; gSeamN = vec2(0.);
  if (T[1].r >> 4u != T[0].r >> 4u || T[2].r >> 4u != T[0].r >> 4u || T[3].r >> 4u != T[0].r >> 4u || cl[1] != cl[0] || cl[2] != cl[0] || cl[3] != cl[0]) { float bw = -9., sw = 0.; sid = 0; for (int i = 0; i < 4; i++) { float s = 0., v = 0.; uint d = T[i].r >> 4u & 15u; for (int j = 0; j < 4; j++) { if (cl[j] > 0u) s += cl[j] == cl[i] ? w[j] * e[j] : -w[j] * e[j]; if ((T[j].r >> 4u & 15u) == d) v += w[j]; } if (cl[i] > 0u && s > bw) { bw = s; b = i; } if (d > 0u && v > sw) { sw = v; sid = int(d); } } }
  { float s[4], o = 0., k = 1e-4; for (int j = 0; j < 4; j++) if (cl[j] > 0u) { s[j] = cl[j] == cl[b] ? e[j] : -e[j]; o += w[j] * s[j]; k += w[j]; } o /= k; seam = max(o, 0.); if (seam < .16) { for (int j = 0; j < 4; j++) if (cl[j] == 0u) s[j] = o; gSeamN = vec2(mix(s[1] - s[0], s[3] - s[2], f.y), mix(s[2] - s[0], s[3] - s[1], f.x) * uMap.w / uMap.z); } }
  hid = int(T[b].r & 15u); area = (T[b].a >> 10u & 1u) > 0u; kerbed = (T[b].a >> 8u & 3u) == 2u; gOwn = fract(float(T[b].r >> 8u) * .6180340); st = vec2(0.); float k = 0.; vec2 cell = vec2(1. / uMap.z, 1. / uMap.w) / float(textureSize(tLaid, 0).x); u = vec2(1., 0.);
  for (int j = 0; j < 4; j++) if (cl[j] == cl[b]) { float an = float(T[j].a & 255u) * .0245436926, ds = float(int(T[j].g) - int(T[b].g)); if (ds > 32768.) ds -= 65536.; if (ds < -32768.) ds += 65536.; vec2 e = vec2(cos(an), sin(an)), d = (f - vec2(j & 1, j >> 1)) * cell; st += (w[j] + 1e-3) * vec2(ds * .0078125 + dot(d, e), (float(T[j].b) - 32768.) * .0078125 + dot(d, vec2(-e.y, e.x))); k += w[j] + 1e-3; if (j == b) u = e; }
  st /= k; st.x += float(T[b].g) * .0078125;
}
void groundSurf(vec3 wp, vec3 nn){ gSno = snowAt(wp) * (1. - sheltered(wp));
  vec2 p = wp.xz, uv = mapUv(p); gX = dFdx(p); gY = dFdy(p); vec2 gUp = vec2(dFdx(wp.y), dFdy(wp.y)); vec4 f = texture2D(tHeight, uv), A = texture2D(tMaskA, uv), B = texture2D(tMaskB, uv); vec4 a, b, a2, b2; vec3 t, t2;
  float far = max(length(gX), length(gY)), hard = f.a, road = f.b, soft = (A.r - .502) * 2.55, wh = max(fwidth(hard), 1e-4), wr = max(fwidth(road), 1e-4), m = n1(p * .19), g = n2(p * .23), big = n1(p * .035 + .2), sea = (B.a - .502) * 21.2, wd = (A.b - .502) * 10.6; gWear = A.g; gHard = hard; gRoad = road; gPor = 1.; gCav = 1.;
  float laid = clamp(.5 - hard / wh, 0., 1.), wob = (g - .5) * .22 + (m - .5) * .12, softE = soft + wob; gLoose = 0.; gStreet = 0.; gBed = 0.; gLaid = laid; gP = vec3(0.); gH = 0.; gRough = .95; gAlb = vec3(0.);
  bool buried = gSno > .97 && hard > .3 && soft > .5 && gWear < .06 && sea > 3. && B.r < .04 && B.b < .2 && A.a < .3 && nn.y > .95 && f.g < wp.y - .1 && f.r < wp.y + .5;   /* (deep snow out in the open: nothing of what lies under it is worked out) */
  if (buried) { gAlb = grassCol(p, B) * .8; gH = .45; }
  else if (laid < .999) {
    /* short grass and its thatch; thin and bruised where people cut across it, then bare */
    loose(${GROUND.id.turf}, p, a, b, t); vec3 gc = grassCol(p, B); gAlb = gc * dot(a.rgb, vec3(.33)) * 6.1 * (.90 + .20 * big); gAlb = mix(gAlb, gAlb * vec3(1.18, 1.06, .82), smoothstep(.45, .8, b.a) * .35); gH = a.a * .9; gP = t; gRough = b.b;
    /* never one green: tufts and hollows a stride apart, and clover, darker and cooler, in patches */
    float tuft = n2(p * .115 + .2), clover = smoothstep(.58, .68, n1(p * .07 + .77) + (tuft - .5) * .30); gAlb *= .74 + .34 * tuft + .18 * m; gAlb = mix(gAlb, gAlb * vec3(.70, .93, .88), clover * .7);
    /* beside a path the grass is short, dry and thin, and the path's edge is made of tufts and tongues of earth */
    float rag = 0., verge = 0., tuft2 = 0.; if (softE < .62) { vec4 q = texture2D(tNoise, p * .57 + .31); rag = (q.g - .5) * .30 + (gH - .45) * .30; verge = smoothstep(.62, .0, softE) * smoothstep(-.3, .1, softE); tuft2 = q.r; } gAlb = mix(gAlb, gAlb * vec3(1.22, 1.03, .74), verge * .6); float bare = smoothstep(.34, .78, gWear + wob * .9 + (a.a - .4) * -.35 + verge * (.16 + .34 * smoothstep(.45, .7, tuft2))), mud = 1. - smoothstep(.05, .55, wd + wob), wood = B.r * smoothstep(.30, .62, m * .5 + g * .5 + .08), aut = uAutumn * smoothstep(.56, .80, n1(p * .05 + .37) + B.r * .44);
    float lit = max(wood * mix(.36, .90, uAutumn), aut); lit *= 1. - bare * .6; if (lit > .01) { loose(${GROUND.id.litter}, p, a, b, t); float on = smoothstep(.0, .10, a.a - (1. - lit) * .85 - (n1(p * .11 + .21) * .6 + g * .4 - .5) * mix(1.7, .5, uAutumn)); vec3 lc = a.rgb * mix(vec3(1.), mix(vec3(1.50, 1.08, .60), vec3(1.20, .72, .50), fract(b.a * 5.)), uAutumn * .85); over(on, lc, a.a, t, b.b); gAlb *= 1. - .35 * lit * (1. - on); float mos = (smoothstep(.26, .48, n1(p * .11 + .3) * .7 + g * .3) * .84 + .2 * smoothstep(.02, .07, far)) * smoothstep(.08, .4, B.r) * (1. - .7 * uAutumn) * (1. - bare); gAlb = mix(gAlb, mix(gc * vec3(.66, .72, .50), mix(vec3(.050, .078, .022), vec3(.098, .128, .036), m), .55) * (.7 + .7 * gH), mos); }
    float path = 1. - smoothstep(-.09, .09, softE + rag), need = max(max(path, bare), mud * (1. - smoothstep(-.2, .6, -sea))); gLoose = path; vec3 turf0 = gAlb, turfT = gP; int hid, sid; vec2 st, u; float seam; bool area; sid = 3; if (path > .001) { bool kd; street(p, uv, hid, sid, st, u, seam, area, kd); }
    if (need > .001 && sea > -2.) {
      int k = sid == 13 ? ${GROUND.id.gravel} : sid == 7 ? ${GROUND.id.shingle} : sid == 8 ? ${GROUND.id.sand} : sid == 10 ? ${GROUND.id.soil} : ${GROUND.id.earth}; loose(k, p, a, b, t); vec3 c = a.rgb; float h = a.a, ro = b.b, in1 = clamp(-soft, 0., 1.27);
      if (sid == 5) { loose(${GROUND.id.gravel}, p, a2, b2, t2); float q = smoothstep(.40, .60, g * .5 + m * .5 + (a2.a - .5) * .3); c = mix(c, a2.rgb * .92, q); h = mix(h, a2.a, q); t = mix(t, t2, q); }
      if (sid == 3 && far < .05) { sheet(${GROUND.id.shingle}, p, vec2(.8, .6), .21, 1.15, a2, b2, t2); float q = smoothstep(.50, .62, a2.a) * smoothstep(.46, .66, n1(p * .16 + .52) * .6 + n2(p * .29) * .4) * smoothstep(.05, .035, far); c = mix(c, mix(a2.rgb, c, .35) * 1.05, q); h = mix(h, .55 + .45 * a2.a, q); t = mix(t, t2, q); }   /* (stones that the feet have laid bare, in some stretches) */
      /* a trodden middle: smoother and paler when dry, and stones pressed into it; the sides hold leaves and grass. A cart road has two ruts and a green back between them */
      float mid = smoothstep(.10, .55, in1); c *= mix(.86, 1.06, mid * gWear); c *= .84 + .32 * big; c = mix(c, c * vec3(.74, .72, .68), B.r * .55); if (sid == 10) c *= vec3(.95, .85, .78);
      if (sid == 13 && path > .5) { float rut = smoothstep(.17, .04, abs(in1 - .40)), back = smoothstep(.62, .86, in1 + wob * .8); h -= rut * .45; c = mix(c, c * vec3(.70, .66, .62), rut * .8); t *= 1. - rut * .55; float gr = back * smoothstep(.38, .55, n2(p * .31 + .2) + .1); c = mix(c, turf0 * 1.02, gr * .86); t = mix(t, turfT * 1.3, gr); h = mix(h, .7, gr * .6); }
      if (need > path) { float w2 = need * (1. - path); c = mix(c, c * vec3(.62, .60, .58), mud * (1. - path)); }
      float w = clamp(need + (h - gH) * .55 * need * (1. - need) * 4., 0., 1.); float lip = (1. - w) * smoothstep(.0, .5, need); gAlb *= 1. - .30 * lip; over(w, c, h, t, ro); gAlb *= 1. - .28 * smoothstep(-.055, .0, softE) * smoothstep(.05, .0, softE) * (1. - bare); }
    /* dug beds: ridge and furrow */
    float bed = smoothstep(.42, .58, A.a + wob * .25), dug = smoothstep(.735, .80, A.a), drk = (1. - smoothstep(.825, .985, A.a)) * bed * dug; gBed = bed * dug; if (bed > .001) {   /* (the mask: .59 and .73 a big field, dug and flat; a hoed cell from 1 dry to .82 dark and wet: 65g-grow-soil.js) */
      loose(${GROUND.id.soil}, p, a, b, t); float y = p.y * 2.5 + wob * .35, fur = mix(.5, .5 + .5 * cos(y * 6.2832), dug); vec3 c = a.rgb * mix(.62, 1.22, fur) * mix(vec3(1.), mix(vec3(1.42, 1.34, 1.24), vec3(.50, .46, .44), drk), dug); t.z += -sin(y * 6.2832) * .30 * dug; over(bed, c, a.a * .6 + fur * .4, t, mix(.95, .62, drk)); gLoose = max(gLoose, bed); gAlb *= 1. - .3 * bed * (1. - bed) * 4. * .6; }
    /* the mountain's bare shoulders: turf in the hollows, stone where it is worn away */
    float rk = B.b + wob * 1.1 + (n2(p * .83 + .3) - .5) * .5, rm = smoothstep(.44, .52, rk + (.45 - gH) * .16); if (rm > .001) { sheet(${GROUND.id.rock}, p, vec2(.9211, .3894), .2, .62, a, b, t); sheet(${GROUND.id.gravel}, p, vec2(1., 0.), 0., .8, a2, b2, t2); float s = smoothstep(.55, .72, n1(p * .09 + .5)); over(rm, mix(a.rgb * 1.08, a2.rgb * .85, s), mix(a.a, a2.a, s), mix(t * 1.1, t2, s), .9); gLoose = max(gLoose, rm * .5); }
    /* the shore: dry sand, a line of weed and pebbles where the tide turned, wet sand that shines */
    float sand = 1. - smoothstep(1.2, 2.5, sea + wob * 4. - (gH - .4) * .5); if (sand > .001) { loose(${GROUND.id.sand}, p, a, b, t); vec2 rq = p * vec2(.16, .62) + n1(p * .08) * .35; float r0 = n1(rq), dry = smoothstep(.05, .62, sea + (m - .5) * .5), line = smoothstep(.20, .02, abs(sea - .52 - (g - .5) * .5 - (m - .5) * .4)); vec3 c = a.rgb * (.92 + .16 * big), tt = t * (.5 + .5 * dry); tt += vec3(.10, 0., .34) * (r0 - n1(rq + vec2(.01, .02))) * 6. * dry; loose(${GROUND.id.shingle}, p, a2, b2, t2); float sh = max(smoothstep(.50, .66, n1(p * .06 + .8) + (g - .5) * .3) * smoothstep(-.3, .4, sea) * (1. - smoothstep(1.0, 1.7, sea)), line * .9); float on = smoothstep(.30, .55, a2.a * .8 + sh * .75 - .32) * step(.02, sh); c = mix(c, a2.rgb, on); c = mix(c, vec3(.055, .050, .028) * (.7 + .8 * g), line * smoothstep(.52, .64, n2(p * .47 + .7)) * .8); over(sand, c * mix(.50, 1., dry), mix(a.a * .4, a2.a, on), mix(tt, t2, on), mix(.34, b.b, dry)); gLoose = max(gLoose, sand * .6); }
    gAlb *= 1. - .42 * (1. - smoothstep(.0, .11, hard)) * (1. - laid);   /* (the shade in the crook of a pavement's edge) */
  }
  if (laid > .001) {
    int hid, sid; vec2 st, u; float seam; bool area, kerbed; street(p, uv, hid, sid, st, u, seam, area, kerbed); float pw = road - hard, inR = clamp(.5 - road / wr, 0., 1.) * smoothstep(.55, .8, nn.y); vec3 c; float h, ro, top; vec2 un = vec2(-u.y, u.x);
    int kr = hid == 11 ? ${GROUND.id.flags} : hid == 12 ? ${GROUND.id.brick} : hid == 14 ? ${GROUND.id.cobble} : hid == 9 ? ${GROUND.id.earth} : hid == 15 || !area && (!kerbed || gOwn < .45) ? ${GROUND.id.course} : ${GROUND.id.setts};   /* (fans in the squares and in every other street, straight rows elsewhere) */
    vec4 aR = vec4(0.), bR = aR, aP = aR, bP = aR; vec3 tR = vec3(0.), tP = tR; mat2 fr = mat2(un.x, u.x, un.y, u.y); vec2 q = st.yx, qx = fr * gX, qy = fr * gY;   /* (stones lie across the street: x across, y along) */
    if (inR > .001) { vec2 o = kr == ${GROUND.id.setts} ? vec2(.64, 0.) : vec2(0.); lay(kr, q + o, qx, qy, aR, bR); vec2 s = bR.rg; float gut = smoothstep(-.135 - wr, -.135 + wr, road) * step(.0, pw) * step(float(hid == 12), .5); if (gut > .001 && !area) { vec4 a3, b3; lay(${GROUND.id.course}, q.yx * vec2(.8, 1.), qx.yx * vec2(.8, 1.), qy.yx, a3, b3); aR = mix(aR, a3, gut); aR.rgb *= 1. - .22 * gut; bR = mix(bR, b3, gut); s = mix(s, b3.gr, gut); } tR = vec3(un.x * s.x + u.x * s.y, 0., un.y * s.x + u.y * s.y); }
    if (inR < .999) { bool kerb = pw >= .2 && !area && road < .15, edge = pw < .2 && pw > -.5 || kerb; if (edge) { float j = abs(fract(st.x / .64) - .5) * .64; sheet(${GROUND.id.flags}, p * 1.7 + floor(st.x / .64) * .61, vec2(1., 0.), 0., 1., aP, bP, tP); aP.rgb = (kerb ? vec3(.315, .298, .268) : vec3(.262, .246, .218)) * (.75 + .5 * aP.a) * (.88 + .24 * fract(sin(floor(st.x / .64) * 12.9) * 43.7)); float jn = area ? 1. : smoothstep(.0, .012 + far, .32 - j); if (kerb) jn *= smoothstep(.150, .138 - far, road); aP.rgb *= mix(.42, 1., jn); aP.a = .75 * jn; } else { lay(hid == 2 && !area && fract(gOwn * 7.) > .72 ? ${GROUND.id.brick} : ${GROUND.id.flags}, q, qx, qy, aP, bP); tP = vec3(un.x * bP.r + u.x * bP.g, 0., un.y * bP.r + u.y * bP.g); } }
    /* two pavings meet at a course of long stones set along the line between them; neither pattern bends to follow the other */
    float bord = hid == 9 ? 0. : 1. - smoothstep(.105 - far * .5, .105 + far * .5, seam); if (bord > .001) { float an = floor(atan(gSeamN.y, gSeamN.x) / .3927 + .5) * .3927; vec2 tn = vec2(-sin(an), cos(an)); if (tn.x + tn.y * .01 < 0.) tn = -tn; float al = dot(p, tn) / .46, id = floor(al), j = (.5 - abs(fract(al) - .5)) * .46; vec4 a3, b3; vec3 t3; sheet(${GROUND.id.flags}, p * 1.7 + id * .61, vec2(1., 0.), 0., 1., a3, b3, t3); a3.rgb = vec3(.285, .268, .238) * (.75 + .5 * a3.a) * (.86 + .28 * fract(sin(id * 12.9) * 43.7)); float jn = smoothstep(.0, .012 + far, j) * smoothstep(.0, .012 + far, abs(seam - .105) + far * .3); a3.rgb *= mix(.42, 1., jn); a3.a = .75 * jn; aR = mix(aR, a3, bord); bR = mix(bR, b3, bord); tR = mix(tR, t3 * .6, bord); aP = mix(aP, a3, bord); bP = mix(bP, b3, bord); tP = mix(tP, t3 * .6, bord); }
    vec4 aa = mix(aP, aR, inR), bb = mix(bP, bR, inR); t = mix(tP, tR, inR); c = aa.rgb; h = aa.a; ro = bb.b; top = smoothstep(.28, .5, h);
    /* every stone its own a little, drifting slowly from place to place; the middle of a street trodden smooth, its sides dirtier; big old stains */
    float nearby = 1. - smoothstep(.02, .07, far); vec2 nq = texture2D(tNoise, p * .013).rb; float t1 = mix(.5, abs(fract(bb.a + nq.x * 2.) * 2. - 1.), nearby), t2 = mix(.5, abs(fract(bb.a * 2. + nq.y * 2.) * 2. - 1.), nearby); c *= mix(.78, 1.22, t1) * mix(vec3(1.08, 1., .89), vec3(.96, 1., 1.05), t2);
    vec3 hue = mix(vec3(1.07, 1., .90), vec3(1.10, .965, .885), smoothstep(.3, .7, gOwn)); hue = mix(hue, vec3(.985, 1., .985), smoothstep(.44, .60, n1(p * .0041 + .13)) * .75); if (hid != 12) c *= hue * (.95 + .10 * fract(gOwn * 3.));   /* (each quarter has its own quarry, each street its own load) */
    c *= .82 + .22 * big; c *= .95 + .12 * m; float line = area ? smoothstep(.060, .0, abs(n1(p * .019 + .33) - .5)) : 0., walk = clamp(gWear * (.6 + .4 * inR) - (area ? .16 : 0.) + line * .40, 0., 1.1); c *= mix(.83, 1.11, walk); ro = mix(ro, ro * .80, walk * top); c = mix(c, c * vec3(.86, .82, .73), smoothstep(.45, .0, walk + g * .3) * .5);   /* (pale smooth lines where everybody goes) */
    float fk = footNear(p), dank = smoothstep(.15, .95, fk + (m - .5) * .8) * step(0., fk - .001); c = mix(c, c * vec3(.70, .74, .56), dank * .75); ro = mix(ro, ro * .86, dank);
    float gr = B.r * .5 + (1. - gWear) * .30 + fk * .40 - .22; c = mix(c, vec3(.108, .122, .050) * (.7 + .8 * g), smoothstep(.42, .60, gr + (m - .5) * .8) * (1. - top * (1. - .35 * fk)) * .8);   /* (a little moss, only between stones, only where nobody walks) */
    c *= 1. - .30 * smoothstep(-.030, .0, hard) * step(pw, 99.); float foot = smoothstep(-.10, -.01, road) * inR * step(.2, pw); c *= 1. - .35 * foot;
    gStreet = laid; gPor = mix(gPor, .55, laid); over(laid, c, h, t, ro); gCav = mix(1., mix(.70, 1., smoothstep(.10, .55, h)), laid);
  }
  /* the faces of hills and cliffs: beds of stone, one over another, seen square on from whichever side they face */
  vec2 pv = p + wp.y * vec2(.9, .7); float nW = nn.y; if (nn.y < .93 || gSno > .01) { vec2 e = vec2(uMap.z * .42, 0.), f2 = vec2(0., uMap.w * .42); vec2 dg = vec2(texture2D(tHeight, uv - e).r - texture2D(tHeight, uv + e).r, texture2D(tHeight, uv - f2).r - texture2D(tHeight, uv + f2).r) / .84; nW = mix(nn.y, 1. / sqrt(1. + dot(dg, dg)), .8); }   /* (what is uneven on a steep bank is so down its face too, or it runs down it in spikes) */ float sty = nW + (n2(pv * .3) - .5) * .12 + (n2(pv * 1.15 + .2) - .5) * .13 - (gH - .4) * .05, steep = smoothstep(.60, .54, sty) * (1. - laid); gAlb *= 1. - .30 * smoothstep(.70, .60, sty) * (1. - steep) * (1. - laid);
  if (steep > .001) { vec3 an = abs(nn); float wx = smoothstep(.35, .65, an.x / (an.x + an.z + 1e-4)); vec3 px3 = dFdx(wp), py3 = dFdy(wp); vec4 r1 = vec4(0.), s1 = r1; vec3 tt = vec3(0.); float ly = wp.y + (m - .5) * .5; if (wx < .99) { lay(${GROUND.id.rock}, vec2(wp.x, ly), vec2(px3.x, px3.y), vec2(py3.x, py3.y), a, b); r1 += a * (1. - wx); s1 += b * (1. - wx); tt += vec3(b.r, b.g, 0.) * (1. - wx); } if (wx > .01) { lay(${GROUND.id.rock}, vec2(wp.z + .7, ly), vec2(px3.z, px3.y), vec2(py3.z, py3.y), a, b); r1 += a * wx; s1 += b * wx; tt += vec3(0., b.g, b.r) * wx; }
    vec3 rc = r1.rgb * (.80 + .45 * n1(vec2(wp.x * .02 + wp.z * .02, wp.y * .30))) * (.85 + .3 * big); float mossy = smoothstep(.50, .66, n1(p * .15 + .2) + (r1.a - .5) * .35 + (nn.y - .3) * .5); rc = mix(rc, vec3(.080, .098, .040) * (.7 + .7 * g), mossy * .65 * (1. - gSno)); over(steep, rc, r1.a, tt * 1.25, .9); gCav = mix(gCav, mix(.45, 1., smoothstep(.08, .5, r1.a)), steep); gPor = mix(gPor, .7, steep); }
  /* where paving falls away steeply it is a wall of squared stone, not paving pulled down like dough */
  float drop = laid * smoothstep(.82, .72, nn.y); if (drop > .001) { bool ex = abs(nn.x) > abs(nn.z); vec2 wq = ex ? wp.zy : wp.xy, wx1 = vec2(ex ? gX.y : gX.x, gUp.x), wy1 = vec2(ex ? gY.y : gY.x, gUp.y); lay(${GROUND.id.flags}, wq, wx1, wy1, a, b); over(drop, a.rgb * (.74 + .22 * m), a.a, ex ? vec3(0., b.g, b.r) : vec3(b.r, b.g, 0.), .9); gCav = mix(gCav, mix(.62, 1., smoothstep(.08, .5, a.a)), drop); }
  /* BED UNDER WATER (team FISH; bedCol is in 10b-water.js): this one block */
  float bedD = f.g - wp.y, below = smoothstep(.05, .5, bedD); if (bedD > .0) gAlb = bedCol(wp.xz, gAlb, bedD, (texture2D(tMaskB, mapUv(wp.xz)).a - .502) * 21.2, 0., steep); if (below > .5) gP *= .4; float shoreD = bedD > -.4 && bedD < .02 && f.g < .6 ? smoothstep(-.20, -.05, bedD + (n1(wp.xz * .11) - .5) * .05) * smoothstep(-1.6, -.6, (texture2D(tMaskB, mapUv(wp.xz)).a - .502) * -21.2) * (1. - steep) * (1. - laid) : 0.; /* (sand the last wave has been over) */
  /* END BED */
  /* ---- wet: everything darkens, stone begins to shine; then water stands in the gutters, the ruts and the low places ---- */
  float dryU = 1. - below, damp0 = max(uWet, clamp(uPud * 2.1 - .20 - m * .55 - big * .50 + (1. - laid) * .12, 0., .92)), wet = damp0 * (.55 + .45 * gWear) * dryU,   /* (after the rain it dries in patches, over minutes, the sheltered stretches last) */ flat1 = smoothstep(.984, .996, nn.y), rutk = smoothstep(.17, .04, abs(clamp(-soft, 0., 1.27) - .40)) * gLoose; gAlb *= mix(1., mix(.72, .50, gPor), wet); gRough = mix(gRough, mix(.24, .74, smoothstep(.6, 1., gPor)), wet); if (shoreD > .01) { gAlb *= mix(vec3(1.), vec3(.60, .57, .54), shoreD); gRough = mix(gRough, .20, shoreD * .8); gP *= 1. - .6 * shoreD; }
  float gutw = smoothstep(-.17, -.05, road) * step(road, .0) * laid, lvl = uPud * .74 + gutw * .30 * uPud + rutk * .34 * uPud - gH * mix(.24, .42, laid) + (n1(p * .061 + .4) - .5) * 1.25 + (n1(p * .171 + .7) - .5) * mix(1.5, .7, laid) - mix(.72, .52, laid); lvl -= (1. - max(laid, gLoose)) * .16; gPuddle = smoothstep(.0, .07, lvl) * max(flat1, gutw * smoothstep(.93, .97, nn.y)) * dryU * step(.01, uPud) * (1. - gSno); float damp = smoothstep(-.22, .02, lvl) * flat1 * uPud * dryU; gAlb *= 1. - .22 * damp * (1. - gPuddle);
  if (gPuddle > .01) { vec3 rt = vec3(0.); if (uRain > .01 && far < .03) for (int i = 0; i < 2; i++) { vec2 rq = p * (2.6 + float(i) * .9) + float(i) * 7.3, ci = floor(rq), fi = fract(rq) - .5; float hh = fract(sin(dot(ci, vec2(12.9898, 78.233))) * 43758.5), tm = fract(uTime * 1.1 + hh), rd = length(fi + (vec2(hh, fract(hh * 57.)) - .5) * .4) - tm * .42; rt.xz += normalize(fi + 1e-4) * sin(rd * 62.) * smoothstep(.09, .0, abs(rd)) * (1. - tm) * .30 * uRain; } gAlb = mix(gAlb, gAlb * .55 + vec3(.004, .005, .005), gPuddle); gP = mix(gP, rt, gPuddle); gRough = mix(gRough, .05, gPuddle); gCav = mix(gCav, 1., gPuddle); }
  /* ---- snow: it fills the joints first and leaves the tops of the stones last; feet wear it off the streets and pack it on the paths; what is shovelled lies along the kerbs ---- */
  gSnow = 0.; gFresh = 0.; if (gSno > .004) {
    float lies = smoothstep(.34, .60, nW + (n1(pv * .42 + .3) - .5) * .18), patchy = (n1(p * .045 + .7) * .6 + n1(p * .13 + .1) * .4 - .5) * 2., dep = gSno * .10 * lies * (1. - below) + patchy * .055 * (1. - gSno * .85) - (1. - gSno) * .012, feet = smoothstep(.12, .85, gWear + (m - .5) * .25), cart = smoothstep(.10, .03, abs(abs(road + .62) - .0)) * laid;
    float clear = uTrod * max(laid * mix(.74, .985, clamp(feet + cart * .3, 0., 1.)), gLoose * smoothstep(.12, -.35, soft) * mix(.26, .72, feet)); clear = max(clear, max(uTrod * feet * .35 * (1. - laid), gBed * .80)); dep *= 1. - clear; float gap = smoothstep(.30, .52, n1(p * .06 + .2)), bank = smoothstep(.20, .02, abs(road + .05 + (m - .5) * .10)) * laid * step(-.5, road) * gap * uTrod * smoothstep(.35, .8, gSno); dep += bank * .07; dep += laid * smoothstep(-.34, -.02, hard) * gap * uTrod * gSno * .035; float fk = footNear(p); dep += gSno * fk * (.05 + .06 * m) * (1. - .5 * feet * uTrod);
    dep -= (1. - laid) * (B.r * .115 * smoothstep(.50, .68, n1(p * .10 + .62) * .7 + g * .3) + gLoose * uTrod * .034 * smoothstep(.40, .66, n1(p * .075 + .5) + (n2(p * .22 + .5) - .5) * .30) * smoothstep(-.12, -.46, soft));   /* (under the trees it lies thin, and here and there not at all) */
    float soil = gLoose * (1. - laid), rel = mix(.030, .020, laid) * (1. - .55 * soil), sn = smoothstep(.0, mix(.015, .034, soil), dep - gH * rel * (1. - .7 * steep) + (n2(pv * .5) - .5) * .010 * (1. - .75 * soil)); gSnow = sn; vec4 tr, tb; vec3 tt; loose(${GROUND.id.snow}, p, a, b, t); vec3 sc = a.rgb; float sr = b.b, press = clamp(max(laid, gLoose) * feet * uTrod * 1.3 + smoothstep(.45, .9, feet) * uTrod * .55, 0., 1.) * (1. - bank); float sh = a.a; vec3 st2 = t * 1.3; if (press > .01) { loose(${GROUND.id.trod}, p, tr, tb, tt); sc = mix(sc, tr.rgb, press); st2 = mix(st2, tt * .55, press); sr = mix(sr, tb.b, press); sh = mix(sh, tr.a, press); }
    if (fk > .01) st2 = mix(st2, st2 * .5 + vec3(footNear(p + vec2(.08, 0.)) - footNear(p - vec2(.08, 0.)), 0., footNear(p + vec2(0., .08)) - footNear(p - vec2(0., .08))) * 2.4, smoothstep(.0, .25, fk)); vec2 dq = p * vec2(.05, .11); float d0 = n1(dq), open = (1. - press) * (1. - laid); st2 += vec3((d0 - n1(dq + vec2(.006, 0.))) * 2.6, 0., (d0 - n1(dq + vec2(0., .013))) * 2.6) * 3.4 * open;
    /* the wind has combed it: long low waves, steep on the far side, only out in the open; and the hollows are bluer than the backs */
    { float out1 = open * (1. - B.r * .7) * smoothstep(.10, .02, far), hollow = smoothstep(.62, .34, d0); if (out1 > .01) { vec2 w = vec2(p.x * .80 + p.y * .60, p.y * .80 - p.x * .60); w.x += n1(p * .035) * 1.6; vec2 wq = w * vec2(.060, .015); float r0 = n2(wq), r1 = n2(wq + vec2(.010, 0.)), r2 = n2(wq + vec2(0., .006)), blown = smoothstep(.35, .65, n1(p * .021 + .45)); float dx = (r0 - r1) * 3.0, dz = (r0 - r2) * 1.6; dx += max(0., dx) * .8; st2 += vec3(dx * .80 - dz * .60, 0., dx * .60 + dz * .80) * out1 * blown; hollow = max(hollow, smoothstep(.5, .30, r0) * blown); } sc *= mix(vec3(1.), vec3(.855, .895, .945), hollow * open * .75);
      if (far < .035 && open > .3 && soft > .1) { vec3 tk = trails(p) * open * smoothstep(.035, .015, far); st2 += vec3(tk.x, 0., tk.y); sc *= mix(vec3(1.), vec3(.62, .70, .82), tk.z * .85); } }
    sc *= vec3(.955, .930, .900) * snowLit() * (1. - .20 * press * soil); gFresh = sn * open;
    /* half melted where it is thin on stone: grey slush and wet setts */
    float thinS = laid * uTrod * gSno * (1. - sn), slush = smoothstep(.0, .5, sn) * (1. - smoothstep(.5, 1., sn)) * max(laid, gLoose); gAlb *= 1. - .20 * thinS * smoothstep(.05, .5, gSno); gRough = mix(gRough, .34, thinS * .8); sc = mix(sc, vec3(.40, .42, .455), clamp(slush * .8 + laid * feet * uTrod * .35 * (1. - bank), 0., .85)); gAlb *= 1. - .25 * smoothstep(.02, .5, sn) * (1. - sn); over(sn, sc, sh, st2, sr); gCav = mix(gCav, 1., sn);
    /* ice: a skin on the gutters, the ruts and wherever a puddle would lie */
    float il = gutw * .55 + rutk * (.10 + .55 * smoothstep(.45, .62, n1(p * .17 + .3) * .6 + g * .4)) + (n1(p * .061 + .4) - .5) * 1.7 + (m - .5) * .4 + max(laid, gLoose) * .16 - .42 - gH * .12, ice = uIce * smoothstep(.45, .75, uTrod) * smoothstep(.0, .06, il) * flat1 * (1. - smoothstep(.55, .95, sn)) * max(laid, gLoose) * dryU; if (ice > .01) { float cr = smoothstep(.045, .0, texture2D(tNoise, p * .11 + .13).a) * .5 + smoothstep(.05, .0, texture2D(tNoise, p * .27 + .4).a) * .25; over(ice * .88, mix(vec3(.20, .245, .275), vec3(.55, .62, .67), cr + .35 * m), .5, vec3((g - .5) * .05, 0., (m - .5) * .05), .10); gCav = mix(gCav, 1., ice); gPuddle = max(gPuddle, ice * .55); }
  }
  gN = normalize(nn - gP * (1. - .35 * smoothstep(.02, .10, far))); gRough = max(gRough, min(.5, far * 6.) * .5);
}
/* the light it throws back: the sun's glint, the sky in a puddle, the lamps on wet stone */
vec3 groundShine(vec3 sunLit, vec3 wp){
  vec3 v = normalize(cameraPosition - wp), n = gN, o = vec3(0.); float gl = 1. - gRough; if (gl < .15) return o; float hard = mix(1., .30, smoothstep(.6, 1., gPor) * (1. - gPuddle)); float nv = max(dot(n, v), 0.), r2 = max(gRough * gRough, .004), F = .04 + .96 * gl * gl * pow(1. - nv, 5.); r2 *= r2;
  { vec3 h = normalize(v + uSunDir); float nh = max(dot(n, h), 0.), d = nh * nh * (r2 - 1.) + 1.; o += sunLit * min(r2 / (3.1416 * d * d + 1e-5), 14.) * F * 1.4 * hard; }
  /* new snow sparkles: single grains, each a mirror of its own, always about the same size in the picture */
  if (gFresh > .2) { float px = max(length(gX), length(gY)), z = exp2(floor(log2(.30 / max(px, .0005)))); vec2 q = wp.xz * z, c = floor(q); vec2 h2 = fract(sin(vec2(dot(c, vec2(12.9898, 78.233)), dot(c, vec2(39.346, 11.135)))) * 43758.5453); vec3 gn = normalize(vec3(h2.x - .5, .62, h2.y - .5)); float s = max(dot(gn, normalize(v + uSunDir)), 0.); s *= s; s *= s; s *= s; s *= s; s *= s; s *= s; s *= s; o += sunLit * s * 1.6 * gFresh * smoothstep(.45, .12, length(fract(q) - .5)) * smoothstep(.10, .03, px); }
  vec3 r = reflect(-v, n); float up = clamp(r.y, 0., 1.); vec3 sky = SKY_AT(r); o += sky * F * gl * gl * mix(.55 + 1.1 * uWet * gStreet * smoothstep(.35, .6, gH), 1., gPuddle);   /* (the crowns of wet stones hold the sky) */
  if (uLampOn > .004) { vec2 q = (wp.xz - uLampBox.xy) * uLampBox.zw; vec4 a = texture2D(tLampA, q); if (a.a > .004) { vec4 b = texture2D(tLampB, q) / a.a; vec3 l = vec3(b.x, b.z - wp.y, b.y), h; l = normalize(l); h = normalize(v + l); float nh = max(dot(n, h), 0.), d = nh * nh * (r2 - 1.) + 1.; o += lampSoft(a.rgb) * uLampOn * min(r2 / (3.1416 * d * d + 1e-5), 9.) * F * 1.6 * hard * hard * max(dot(n, l), 0.); } }
  return o;
}`;

const LAND_Y = 'uniform sampler2D tHeight; uniform vec4 uMap; float landY(vec2 p){ return texture2D(tHeight, (p - uMap.xy) * uMap.zw).r; }\n';
/** The ground's own material at one of four levels (Low draws one cut of each stuff and no shine). */
function groundMat(q, strip) {
  const sky = V.GLSL_SKY ? V.GLSL_SKY + '\n#define SKY_AT(r) skyAt(r)\n' : '\n#define SKY_AT(r) (mix(uSkyCol * .62 + uSunCol * .10, uSkyCol, clamp((r).y * 1.4, 0., 1.)) * mix(1., .35, uNight))\n';
  const m = patch(new THREE.MeshLambertMaterial(), { key: 'ground' + q + (strip ? 'k' : '') + (V.GLSL_SKY ? 's' : ''), noPick: true, noRim: true, noSnow: true, lampN: 'gN', lampWrap: .12, uniforms: { tLaid: U.tLaid, tSurfA: U.tSurfA, tSurfB: U.tSurfB, uTrod: U.uTrod, uPud: U.uPud, uRain: U.uRain, uIce: U.uIce }, vDecl: LAND_Y + (strip ? 'attribute float lift; uniform float uTrod;' : ''),
    vNormal: strip ? '' : 'vec2 gw = position.xz + modelMatrix[3].xz; objectNormal = normalize(vec3((landY(gw - vec2(.25, 0.)) - landY(gw + vec2(.25, 0.))) * 2., 1., (landY(gw - vec2(0., .2)) - landY(gw + vec2(0., .2))) * 2.5));', vBegin: strip ? 'transformed.y += lift * .075 * uTrod * smoothstep(.35, .8, uSnow) * smoothstep(.30, .52, n1(position.xz * .06 + .2)) * (.7 + .6 * n1(position.xz * .3));' : 'transformed.y = landY(position.xz + modelMatrix[3].xz) + position.y * 1.4;',
    fDecl: `\n#define GQ ${q}\n` + GLSL_GROUND + GLSL_BED + V.GLSL_FOOT + sky + GLSL_SURF(), fColor: 'groundSurf(vWp, normalize(vWn)); diffuseColor.rgb = gAlb * gCav * footShade(vWp.xz);', fNormal: 'normal = normalize((viewMatrix * vec4(gN, 0.)).xyz);', fLight: 'if (gSnow > .01) { float sl = dot(outgoingLight, vec3(.25, .60, .15)); outgoingLight = mix(outgoingLight, sl * vec3(.93, 1., 1.10), .52 * gSnow * (1. - uNight * .6)); }' /* (snow in the shade is grey with a little blue in it, not blue) */ + (q ? 'outgoingLight += groundShine(reflectedLight.directDiffuse * PI / max(diffuseColor.rgb, vec3(.02)), vWp);' : '') });
  return m;
}
function groundMesh(group) {
  let mat = groundMat(3); const cast = depthFor({ key: 'land', vDecl: LAND_Y, vBegin: 'transformed.y = landY(position.xz + modelMatrix[3].xz) + position.y * 1.4;' });
  // 16 by 16 pieces of one flat sheet, each lifted into its own hills by the card; the far ones coarser, with a hem hanging down so no crack shows
  const P = 16, side = LS / P, sheet = (n) => { const st = side / n, m = n + 3, pos = new Float32Array(m * m * 3), ix = new Uint32Array((m - 1) * (m - 1) * 6); let k = 0; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const q = (j * m + i) * 3, a = clamp(i - 1, 0, n), b = clamp(j - 1, 0, n); pos[q] = (a - n / 2) * st; pos[q + 1] = a !== i - 1 || b !== j - 1 ? -1 : 0; pos[q + 2] = (b - n / 2) * st * ZS; } for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const p = j * m + i, q = p + m; ix[k++] = p; ix[k++] = q; ix[k++] = p + 1; ix[k++] = p + 1; ix[k++] = q; ix[k++] = q + 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g; };
  const steps = HN / P; L.pieces = []; const step = HN / P; L.sheets = [1, 2, 4, 8].map(k => sheet(Math.round(steps / k)));   // (from the summit the far country is a few triangles a field)
  for (let b = 0; b < P; b++) for (let a = 0; a < P; a++) { let lo = 1e9, hi = -1e9; for (let j = b * step; j < (b + 1) * step; j += 5) for (let i = a * step; i < (a + 1) * step; i += 5) { const h = L.height[j * HN + i]; if (h < lo) lo = h; if (h > hi) hi = h; } const m = new THREE.Mesh(L.sheets[2], mat), x = L0 + (a + .5) * side, z = (L0 + (b + .5) * side) * ZS; m.position.set(x, 0, z); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 900;   /* (after everything that stands on it: what a house or a hedge hides is then never painted) */ m.userData.hilly = hi - lo > 1.6; m.userData.steep = 1 + Math.max(0, hi - lo - 3) * .06; m.customDepthMaterial = cast; group.add(m); L.pieces.push({ m, x, z, box: new THREE.Box3(new THREE.Vector3(x - side / 2 - .1, lo - 1.6, z - side * ZS / 2 - .1), new THREE.Vector3(x + side / 2 + .1, hi + .6, z + side * ZS / 2 + .1)) }); }
  L.mat = mat;
  /** How finely the ground is drawn: 0 Low, 1 Medium, 2 High, 3 Ultra. */
  L.groundSet = (q) => { V.paintSurfaces(S.r, [256, 512, 512, 1024][q]); if (L.groundQ === q) return; L.groundQ = q; const m = groundMat(q), k = groundMat(q, true), swap = () => { if (L.groundQ !== q) { m.dispose(); k.dispose(); return; } for (const p of L.pieces) { p.m.material = m; p.m.castShadow = q > 1 && p.m.userData.hilly; } mat.dispose(); mat = L.mat = m; const old = L.kerbMat; L.kerbMat = k; if (old) old.dispose(); };
    if (!V.readySoon || !(V.frame > 30)) { swap(); return; }   // (while you play, the old ground stays until the card has the new one's program)
    const seen = L.pieces[0].m, o = new THREE.Group(); for (const x of [m, k]) { const w = new THREE.Mesh(x === k && L.street && L.street.list[0] ? L.street.list[0].geometry : seen.geometry, x); w.receiveShadow = true; o.add(w); } const hill = q > 1 && L.pieces.find(p => p.m.userData.hilly); if (hill) { const w = new THREE.Mesh(hill.m.geometry, m); w.castShadow = w.receiveShadow = true; w.customDepthMaterial = hill.m.customDepthMaterial; o.add(w); } V.readyFor(o).then(ok => { if (ok) swap(); }); }; L.groundSet(GFX.now.ground == null ? 2 : GFX.now.ground);
}

/* ---------- grass: three patches, one inside the other, that travel with you; each blade has one place in the world and keeps it, however near or far the camera is and whichever way it looks ---------- */
/** Ground something stands on for a while (the fair): no blade grows through it. [middle x, z, half width, half depth, how far in front no bush or flower stands either], V.clearing(rows) sets them all. */
U.uClear = { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }; U.uClearN = { value: 0 }; V.clearings = [];
V.clearing = (rows) => { V.clearings = rows; U.uClearN.value = Math.min(16, rows.length); for (let i = 0; i < U.uClearN.value; i++) U.uClear.value[i].set(...rows[i]); if (V.strewAgain) V.strewAgain(); };
V.cleared = (x, z) => { for (const c of V.clearings) if (Math.abs(x - c[0]) < c[2] + (c[4] ? .45 : .12) && z > c[1] - c[3] - .12 && z < c[1] + c[3] + .12 + (c[4] || 0)) return true; return false; };
/** Hoed ground (65g-grow-soil.js): 'cell row * 1024 + cell' of each; nothing wild stands in it or leans over from its edge. */
V.hoed = new Set(); V.bared = (x, z) => { if (V.clearings.length && V.cleared(x, z)) return true; const H = V.hoed; if (!H.size) return false; const y = z / ZS, e = .22; return H.has(Math.floor(y) * 1024 + Math.floor(x)) || H.has(Math.floor(y + e) * 1024 + Math.floor(x + e)) || H.has(Math.floor(y - e) * 1024 + Math.floor(x - e)) || H.has(Math.floor(y + e) * 1024 + Math.floor(x - e)) || H.has(Math.floor(y - e) * 1024 + Math.floor(x + e)); };
const GRASS = [[20, 40000], [68, 44000], [138, 46000]];   // (across, clumps) from the feet outwards; the last one is of plain broad blades
function grassMesh(group) {
  const count = Math.ceil(46000 * 1.7), R = rng('grass'), geo = (far) => {
    const g = new THREE.InstancedBufferGeometry(), P = [], B = [], I = [], N = far ? 3 : 5; for (let b = 0; b < N; b++) { const an = b / N * 6.283 + R() * .9, r = (far ? .06 : .025) + R() * .055, q = P.length / 3, h = .62 + R() * .5, ln = .16 + R() * .34; for (const [u, v] of far ? [[-1, 0], [1, 0], [0, 1]] : [[-1, 0], [1, 0], [-.80, .45], [.80, .45], [0, 1]]) { P.push(u, v, 0); B.push(an, r, h, ln); } if (far) I.push(q, q + 1, q + 2); else I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('blade', new THREE.BufferAttribute(new Float32Array(B), 4)); g.setIndex(I); return g; };
  // the first few thousand cover the whole patch as evenly as all of them do, so fewer blades is a thinner meadow, never one with holes
  const s = new Float32Array(count * 4), a1 = .7548776662466927, a2 = .5698402909980532; for (let i = 0; i < count; i++) { const j = .55 / Math.sqrt(i + 60); s[i * 4] = ((.5 + a1 * (i + 1) + (R() - .5) * j) % 1 + 1) % 1; s[i * 4 + 1] = ((.5 + a2 * (i + 1) + (R() - .5) * j) % 1 + 1) % 1; s[i * 4 + 2] = R(); s[i * 4 + 3] = R(); }
  const uWide = L.grassWide = { value: 1 }; L.grass3 = []; const all = new THREE.InstancedBufferAttribute(s, 4);
  const make = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, lights: true, fog: true, uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), U, { uWide }),
    vertexShader: `#include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      ${GLSL_COMMON}${GLSL_GROUND}${GLSL_LAMP} uniform sampler2D tFoot; uniform vec4 uFoot; attribute vec4 seed; attribute vec4 blade; uniform vec2 uArea; uniform float uWide, uShow, uIn; varying vec3 vLamp; uniform vec3 uFocus; uniform vec2 uAhead; uniform vec4 uClear[16]; uniform int uClearN; varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp; varying vec3 vN;
      #define GONE { gl_Position = vec4(2., 2., 2., 1.); return; }
      void main(){
        vec2 fw = -vec2(viewMatrix[0][2], viewMatrix[2][2]); vec2 o = uFocus.xz + uAhead * uArea.y, p = (seed.xy - .5) * uArea; p = o + mod(p - o + uArea * .5, uArea) - uArea * .5;   /* (the patch lies mostly ahead of the lens, whichever way that is) */
        float rd = length(p - o) / (uArea.x * .5), near = (1. - smoothstep(.70 + .22 * seed.w, .78 + .22 * seed.w, rd)) * uShow; if (near < .01) GONE
        vec2 uv = mapUv(p); vec4 hw = texture2D(tHeight, uv); vec4 cq0 = projectionMatrix * viewMatrix * vec4(p.x, hw.r, p.y, 1.);
        if (hw.a < .02 || hw.r < hw.g - .02 || cq0.w < .2 || abs(cq0.x) > cq0.w * 1.04 + .7 || abs(cq0.y) > cq0.w * 1.04 + 1.2) GONE   /* (paved, under water, or off the picture) */
        { vec2 fu = (p - uFoot.xy) * uFoot.z; if (uFoot.w > .5 && fu.x > 0. && fu.y > 0. && fu.x < 1. && fu.y < 1. && textureLod(tFoot, fu, 0.).r > .97) GONE }   /* (under a house, or whatever else stands there) */
        float gSno = snowAt(vec3(p.x, hw.r, p.y)); float deep = step(.4 * smoothstep(.44, .64, n1(p * .06 + .3)), seed.z); if (gSno * deep > .985) GONE   /* (under the snow) */
        vec4 ma = texture2D(tMaskA, uv), mb = texture2D(tMaskB, uv); float wear, edge, gr = grassAt(p, hw, ma, mb, wear, edge); vec2 cc = p * .82 + (vec2(n1(p * .11), n1(p * .11 + .5)) - .5) * 2.2, ci = floor(cc); vec3 ch = fract(sin(vec3(dot(ci, vec2(12.9898, 78.233)), dot(ci, vec2(39.346, 11.135)), dot(ci, vec2(73.156, 52.235)))) * 43758.5453);
        float worn = smoothstep(.22, .72, wear), keep = step(.12 + seed.w * .7, gr * (1. - worn * .92) * (1. - mb.r * .40)) * near; if (keep < .01) GONE
        float ragC = uClearN > 0 ? .10 + smoothstep(.25, .75, n1(p * .23 + .4)) * 1.5 + seed.w * .7 : 0.; for (int i = 0; i < 16; i++) { if (i >= uClearN) break; vec2 cq = abs(p - uClear[i].xy) - uClear[i].zw; if (max(cq.x, cq.y) < 3.) keep *= step(ragC, max(max(cq.x, cq.y) * .8, length(max(cq, 0.)))) * step(0., max(cq.x, cq.y)); }
        /* mown by the streets, pasture further off, meadow where nobody goes; longer again right against an edge the scythe cannot reach */
        float mow = 1. - smoothstep(.5, 2.4, hw.a), tall = smoothstep(.44, .74, n1(p * .031 + .1) * .75 + n1(p * .09) * .25) * (1. - mow) * smoothstep(.1, 1., edge), lip = smoothstep(.20, .03, edge) * (1. - worn);
        keep *= 1. - gSno * deep; float h = (mix(.120, .074, mow) + .07 * seed.z + .27 * tall * (.55 + .45 * ch.x) + .07 * lip * (1. - gSno) + gSno * .10 * (1. - mow)) * mix(1., .5, worn) * blade.z * (.72 + .5 * ch.y) * keep; float an = seed.w * 6.283 + blade.x; vec2 dir = vec2(cos(an), sin(an)), lean = vec2(cos(ch.z * 6.283), sin(ch.z * 6.283)) * .55;
        float w = (.0072 + .0055 * seed.z + .004 * tall) * uWide * uIn, k = position.y; w = max(w, cq0.w / (projectionMatrix[1][1] * 860.));   /* (never thinner than a dot of the picture: a thinner one blinks when you walk) */ vec3 wp = vec3(p.x + dir.x * blade.y * (1. + tall), hw.r - .015, p.y + dir.y * blade.y * (1. + tall));
        float gust = n1(p * .03 + uTime * .06 * uWind) - .35; vec2 bend = uWind * (gust * 1.5 * uGust + .1 * sin(uTime * 2.3 + seed.x * 40.)) + dir * blade.w * 1.9 + lean * (.4 + tall); vec3 tr = tread(vec3(p.x, hw.r + .1, p.y), .6); bend += tr.xy * 1.4;
        wp.xz += vec2(dir.y, -dir.x) * position.x * w; wp.xz += bend * k * k * h * .9; wp.y += h * k * (1. - .35 * min(1., dot(bend, bend)));
        vec3 gc = grassCol(p, mb); gc *= .90 + .20 * n1(p * .035 + .2); gc = mix(gc, gc * mix(vec3(.84, .94, .92), vec3(1.16, 1.06, .82), ch.y), .7); gc = mix(gc, uDry * .80, max(worn * .55, tall * (.12 + .30 * k) * step(.45, seed.z)));
        vC = mix(gc * .50, mix(gc * 1.16, uGrassTip, (.10 + .22 * seed.z) * k), smoothstep(-.1, .75, k)); vC *= 1. + .20 * gust * tall; vC = mix(vC, mix(mix(uDry * .78, uDry * vec3(1.05, .92, .72), seed.w), vec3(.80, .81, .83), max(smoothstep(.55, 1.05, k + (seed.x - .5) * .5) * .8, .7 * smoothstep(.4, .0, k))), gSno * .9);
        /* far off a blade is hardly wider than a dot of the picture: there its dark root and its bright tip melt into the colour of the meadow, or it all glitters when you walk */
        float melt = smoothstep(.05, .30, cq0.w / (projectionMatrix[1][1] * 430.) / max(h, .06)); vC = mix(vC, mix(gc * .84, vec3(.62, .58, .50), gSno * .9), melt * .8); vK = mix(k, .62, melt * .85); vWp = wp; vLamp = lampLit(wp, vec3(0., 1., 0.), .6);
        vN = normalize(vec3((dir.y * position.x * .62 + bend.x * k * .7) * (1. - melt * .8), 1., (-dir.x * position.x * .62 + bend.y * k * .7) * (1. - melt * .8))); vec3 transformedNormal = normalize(normalMatrix * vec3(0., 1., 0.)); vec4 worldPosition = vec4(wp, 1.);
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
      ${GLSL_COMMON} varying vec3 vC; varying float vK; varying vec3 vWp; varying vec3 vVp; varying vec3 vLamp; varying vec3 vN;
      void main(){ float sh = getShadowMask(); vec3 li = ambientLightColor + vLamp, n = normalize(vN); float ao = mix(.62, 1., smoothstep(0., .5, vK));
        #if NUM_HEMI_LIGHTS > 0
          li += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 + .5 * n.y) * ao;
        #endif
        #if NUM_DIR_LIGHTS > 0
          vec3 ld = directionalLights[0].direction, up = normalize((viewMatrix * vec4(n, 0.)).xyz), vd = normalize(vVp); float thru = pow(max(dot(vd, ld), 0.), 3.); li += directionalLights[0].color * sh * (max(dot(up, ld), 0.) * mix(.80, 1., vK) + thru * .75 * vK);   /* (and the sun shining through the blades when you look towards it) */
        #endif
        #if NUM_POINT_LIGHTS > 0
          for (int i = 0; i < NUM_POINT_LIGHTS; i++) { vec3 lp = pointLights[i].position - vVp; float ld = length(lp); li += pointLights[i].color * getDistanceAttenuation(ld, pointLights[i].distance, pointLights[i].decay) * (.35 + .65 * max(0., dot(normalize(lp), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)))); }
        #endif
        vec3 c = vC * (1. - uWet * .22) * li * RECIPROCAL_PI; c *= mix(1., .74 + .26 * cloudShade(vWp.xz), 1. - uNight); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  GRASS.forEach(([w, n], i) => { const gg = geo(i === 2), mm = make(); gg.setAttribute('seed', all); mm.uniforms = Object.assign({}, mm.uniforms, { uArea: { value: new THREE.Vector2(w, w) }, uShow: { value: 1 }, uIn: { value: i === 2 ? 2.6 : i ? 1.25 : 1 } }); const m = new THREE.Mesh(gg, mm); m.frustumCulled = false; m.receiveShadow = true; m.userData.n = n; group.add(m); L.grass3.push(m); });
  /* in deep snow only the tallest four in ten can show at all: those same blades, by themselves, are all the card is given then */
  const few = [], upTo = new Uint32Array(count + 1); for (let i = 0; i < count; i++) { if (s[i * 4 + 2] < .4) few.push(s[i * 4], s[i * 4 + 1], s[i * 4 + 2], s[i * 4 + 3]); upTo[i + 1] = few.length / 4; } const tall = new THREE.InstancedBufferAttribute(new Float32Array(few), 4); L.grassDeep = false;
  L.grassSet = (k) => { for (const m of L.grass3) { const n = Math.min(count, Math.round(m.userData.n * k)); m.geometry.setAttribute('seed', L.grassDeep ? tall : all); m.geometry.instanceCount = L.grassDeep ? upTo[n] : n; } L.grassK = k; }; L.grassSet(GFX.now.grass);
}

/* the water itself: 10b-water.js */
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
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const p = j * N + i, w = L.mereW[p]; if (Math.abs(w - M.x) > .1) continue; const x = (i + .5) / k + L0, y = (j + .5) / k + L0, e = clamp(Math.min(x - q.x, q.z - x, y - q.y, q.w - y) / 3, 0, 1); W[p] = w - drop * e * e * (3 - 2 * e); L.hf[p * 4 + 1] = W[p]; } L.tex.needsUpdate = true;
}
/* What the weather leaves behind: puddles gather in a minute of rain and take eight to dry; new snow lies untouched while it falls, and is trodden and swept within a minute and a half after. */
function weather(dt) {
  const w = V.weather || '', ease = (u, to, s) => { const d = to - u.value; u.value += Math.sign(d) * Math.min(Math.abs(d), dt / s); }; if (L.wx == null) { L.wx = w; U.uRain.value = w === 'rain' ? 1 : 0; U.uPud.value = w === 'rain' ? .75 : 0; U.uTrod.value = w === 'snow' ? .45 : 1; }
  ease(U.uRain, w === 'rain' ? 1 : 0, 3); ease(U.uPud, w === 'rain' ? 1 : 0, w === 'rain' ? 60 : 480); ease(U.uTrod, w === 'snow' ? .3 : 1, w === 'snow' ? 60 : 90);
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4();
V.parts.push({ name: 'land', frame(dt) { if (!L.pieces || !S.camera) return; weather(Math.min(.1, dt || .016)); iceFrame(); mereFrame(Math.min(.1, dt || .016)); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse)); const f = U.uFocus.value, ey = S.camera.position, d0 = S.cam.dist, end = S.scene.fog.far + 6;
  // from further off the blades are a little broader, so a meadow keeps its cover; the closest patch lies down when its blades are too small to see
  { const deep = U.uSnow.value > .986; if (deep !== L.grassDeep) { L.grassDeep = deep; L.grassSet(L.grassK); } } L.grassWide.value = (1 + Math.max(0, d0 - 12) * .045) * (L.grassK < .5 ? 1.35 : 1); L.grass3[0].material.uniforms.uShow.value = 1 - sstep(17, 24, d0); L.grass3[0].visible = d0 < 24; for (const p of L.pieces) { const d = Math.hypot(Math.max(0, Math.abs(p.x - f.x) - 9), Math.max(0, Math.abs(p.z - f.z) - 7)), on = d < end && _fr.intersectsBox(p.box); p.m.visible = on; if (on) { const e = Math.hypot(Math.max(0, Math.abs(p.x - ey.x) - 9), Math.max(0, Math.abs(p.z - ey.z) - 7), Math.max(0, ey.y - p.box.max.y)) / p.m.userData.steep; p.m.geometry = L.sheets[e < 62 ? 0 : e < 120 ? 1 : e < 230 ? 2 : 3]; } } } });
