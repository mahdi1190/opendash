/* ============================================================
   THE WATER. One surface over every sea, river, canal and pool of the map, and what light does in it.
     It looks at the picture already drawn behind it (the bed, fish, legs, hulls, piles) and takes red out first, then green, by how much water the light came
     through; it bends that picture with its ripples; it mirrors the sky, and close to it the house fronts too. On "low" it is a plain tinted glass.
     V.flowAt(x, y)      which way a river runs there: [dx, dy] in cells a second (nought in still water)
     U.tWaPa             two leaves. WAVES(uv): one tile of ripples made here: r, g the slope, b the net of light it throws on a bed, a its height. STONES(uv): what each stone and pebble is
     GLSL_BED            bedCol(): what lies under water, for the ground itself (10-land.js calls it in one marked place)
     V.waterSky          the sky a mirror sees; if the sky has a skyAt() of its own (V.GLSL_SKY) that is used
   ============================================================ */
Object.assign(U, { tWaPa: { value: null }, tFlow: { value: null }, tSee: { value: null }, tSeeD: { value: null }, uSee: { value: new THREE.Vector4(0, 0, .5, 420) }, uSeeT: { value: new THREE.Vector2(1, 1) }, uSeePV: { value: new THREE.Matrix4() }, uRain: { value: 0 }, uUnder: { value: 0 }, uMurk: { value: 1 }, uMapN: { value: 1 / 256 } });
/** How many cells the map is across (its longer side): everything about water reads this, never a number. */
V.mapN = () => Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows);

/** What each stone, pebble and leaf is, on the same cells as the noise above: r, g two numbers of its own for every slab; b the same for every small thing, a how far inside that small thing (0 at its edge). */
function paveTexture() {
  const N = 512, d = new Uint8Array(N * N * 4), cells = (P, s, off) => { const pts = []; for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) pts.push([(i + .15 + hash2(i + off, j + 90) * .7) / P, (j + .15 + hash2(i + 50 + off, j) * .7) / P]); return (u, v) => { let a = 9, b = 9, id = 0; const ci = Math.floor(u * P), cj = Math.floor(v * P); for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) { const k = ((cj + j + P) % P) * P + (ci + i + P) % P, p = pts[k]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const q = Math.hypot(dx, dy) * P; if (q < a) { b = a; a = q; id = k; } else if (q < b) b = q; } return [id, b - a]; }; }, big = cells(8, 2, 0), small = cells(32, 1, 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N, v = (y + .5) / N, k = (y * N + x) * 4, [i] = big(u, v), [j, e] = small(u, v); d[k] = 255 * hash2(i, 3); d[k + 1] = 255 * hash2(i, 11); d[k + 2] = 255 * hash2(j, 5); d[k + 3] = 255 * clamp(e * 1.3, 0, 1); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** One tile of water: forty small waves that fit the tile, the slope they make, and where the sun's rays gather after them. */
function waterTexture() {
  const N = 256, M = N - 1, R = rng('water'), h = new Float32Array(N * N), sx = new Float32Array(N * N), sy = new Float32Array(N * N), sn = new Float32Array(N), d = new Uint8Array(N * N * 4), T = [];
  for (let i = 0; i < N; i++) sn[i] = Math.sin(i / N * TAU);
  for (let q = 0; q < 44; q++) { const k = 1.6 + 13 * Math.pow(R(), 1.7), a = R() * TAU, kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), l = Math.hypot(kx, ky); if (l < 1) continue; T.push([kx & M, ky & M, kx, ky, R() * N | 0, .9 / Math.pow(l, 1.35)]); }
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { let v = 0, x = 0, y = 0; for (let q = 0; q < T.length; q++) { const w = T[q], p = w[0] * i + w[1] * j + w[4], c = sn[p + 64 & M] * w[5]; v += sn[p & M] * w[5]; x += c * w[2]; y += c * w[3]; } h[k] = v; sx[k] = x; sy[k] = y; }
  // the rays: four from each spot, thrown sideways by the slope and counted where they land
  const L2 = new Float32Array(N * N), foc = 2.6; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, k1 = j * N + (i + 1 & M), k2 = (j + 1 & M) * N + i; for (let s = 0; s < 4; s++) { const a = (s & 1) * .5, b = (s >> 1) * .5, X = i + a - (sx[k] + (sx[k1] - sx[k]) * a + (sx[k2] - sx[k]) * b) * foc + N * 4, Y = j + b - (sy[k] + (sy[k1] - sy[k]) * a + (sy[k2] - sy[k]) * b) * foc + N * 4, x0 = X | 0, y0 = Y | 0, u = X - x0, v = Y - y0; L2[(y0 & M) * N + (x0 & M)] += (1 - u) * (1 - v); L2[(y0 & M) * N + (x0 + 1 & M)] += u * (1 - v); L2[(y0 + 1 & M) * N + (x0 & M)] += (1 - u) * v; L2[(y0 + 1 & M) * N + (x0 + 1 & M)] += u * v; } }
  for (let k = 0; k < N * N; k++) { d[k * 4] = clamp(128 + sx[k] * 21, 0, 255); d[k * 4 + 1] = clamp(128 + sy[k] * 21, 0, 255); d[k * 4 + 2] = clamp(L2[k] / 4 * 52, 0, 255); d[k * 4 + 3] = clamp(128 + h[k] * 44, 0, 255); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** The two above as the two leaves of one array: a shader may read sixteen pictures and the ground and the water need every one of them. Leaf 0 the waves, leaf 1 the stones, leaf 2 how the rivers run (over the whole map). */
function wavesPixels() {
  const N = 512, w = waterTexture(), p = paveTexture(), a = w.image.data, d = new Uint8Array(N * N * 12); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x - .5) / 2, v = (y - .5) / 2, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = ((j & 255) * 256 + (i & 255)) * 4, B = ((j & 255) * 256 + (i + 1 & 255)) * 4, C = ((j + 1 & 255) * 256 + (i & 255)) * 4, D = ((j + 1 & 255) * 256 + (i + 1 & 255)) * 4, o = (y * N + x) * 4; for (let c = 0; c < 4; c++) d[o + c] = (a[A + c] * (1 - fu) + a[B + c] * fu) * (1 - fv) + (a[C + c] * (1 - fu) + a[D + c] * fu) * fv + .5; }
  d.set(p.image.data, N * N * 4); w.dispose(); p.dispose(); return d;
}
function wavesAndStones() {
  const N = 512, t = new THREE.DataArrayTexture(V.baked('waves') || wavesPixels(), N, N, 3); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** A river that runs between quay walls is kept as an outline: its middle line, from the end further from the sea to the nearer one. Null when it is no longer than it is broad (a basin). */
function outlineRun(q, rows) {
  const P = q.poly || [], n = P.length; if (n < 6) return null; let A = 0, B = 1, m = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const l = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (l > m) { m = l; A = i; B = j; } }
  const side = (a, b, s) => { const o = [P[a]]; for (let i = a; i !== b;) { i = (i + s + n) % n; o.push(P[i]); } return o; }, N = Math.max(4, Math.ceil(m / 2)), even = (C) => { const at = [0]; for (let i = 1; i < C.length; i++) at.push(at[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const o = []; for (let k = 0, i = 0; k <= N; k++) { const w = at[at.length - 1] * k / N; while (i < C.length - 2 && at[i + 1] < w) i++; const u = clamp((w - at[i]) / ((at[i + 1] - at[i]) || 1), 0, 1); o.push([lerp(C[i][0], C[i + 1][0], u), lerp(C[i][1], C[i + 1][1], u)]); } return o; };
  const l = even(side(A, B, 1)), r = even(side(A, B, -1)), line = l.map((p, i) => [(p[0] + r[i][0]) / 2, (p[1] + r[i][1]) / 2]), w = l.reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0) / l.length; if (m < w * 3) return null;
  /* which end is upstream: where another river comes in, or not where one goes on; else the end further from the sea */
  const near = (p, z) => rows.reduce((b, r) => { const e = r.line && r.line.length && r.line[z ? r.line.length - 1 : 0]; return e ? Math.min(b, Math.hypot(e[0] - p[0], e[1] - p[1])) : b; }, 99), pull = (p) => { const i = near(p, 1), o = near(p, 0); return (i < 12 ? 12 - i : 0) - (o < 12 ? 12 - o : 0); }; let up = pull(line[0]) - pull(line[N]);
  if (Math.abs(up) < .5) { const C = V.mapN(), sea = (p) => { let b = 1e9; for (let y = 2; y < C; y += 4) for (let x = 2; x < C; x += 4) if (L.seaDist(x, y) < -1) b = Math.min(b, Math.hypot(x - p[0], y - p[1])); return b; }; up = sea(line[0]) - sea(line[N]); } if (up < 0) line.reverse(); return { line, halfWidth: w / 2 };
}
/** Which way every river runs, from the middle lines the map keeps: one small picture, a dot a cell (128 = still). */
function flowTexture() {
  const C = V.mapN(), fx = new Float32Array(C * C), fy = new Float32Array(C * C), best = new Float32Array(C * C).fill(9), D = GardenIslandLayout.data, rows = D.presentation && D.presentation.rivers || {};
  const runs = Object.values(rows); if (typeof GardenCity7 !== 'undefined' && GardenCity7) for (const q of GardenCity7.channels || []) if (q.of === 'river') { const r = outlineRun(q, Object.values(rows)); if (r) runs.push(r); }
  for (const r of runs) { const P = r.line || [], hw = Array.isArray(r.halfWidth) ? Math.max(...r.halfWidth) : r.halfWidth || 1, lv = Array.isArray(r.level) ? r.level : null; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, drop = lv ? Math.max(0, lv[Math.min(i, lv.length - 1)] - lv[Math.min(i + 1, lv.length - 1)]) : 0, sp = (r.still ? 0 : .42 + .5 / hw) + Math.min(1.1, drop * .8), R = hw + 1.4;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(C - 1, Math.max(ay, by) + R); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(C - 1, Math.max(ax, bx) + R); x++) { const px = x + .5 - ax, py = y + .5 - ay, u = clamp((px * dx + py * dy) / (l * l), 0, 1), e = Math.hypot(px - dx * u, py - dy * u) / R; if (e >= 1 || e >= best[y * C + x]) continue; best[y * C + x] = e; const k = sp * (1 - e * e * .6) * sstep(1, .72, e); fx[y * C + x] = dx / l * k; fy[y * C + x] = dy / l * k; } } }
  L.flow = [fx, fy]; L.flowN = C; U.uMapN.value = 1 / C; const d = new Uint8Array(C * C * 4); for (let k = 0; k < C * C; k++) { d[k * 4] = clamp(128 + fx[k] * 80, 0, 255); d[k * 4 + 1] = clamp(128 + fy[k] * ZS * 80, 0, 255); d[k * 4 + 3] = 255; } const t = new THREE.DataTexture(d, C, C); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
V.flowAt = (x, y) => { const C = L.flowN; if (!L.flow || x < 0 || y < 0 || x >= C || y >= C) return [0, 0]; const k = (y | 0) * C + (x | 0); return [L.flow[0][k], L.flow[1][k]]; };

const GLSL_WTEX = `
uniform mediump sampler2DArray tWaPa; uniform float uMapN;
#define WAVES(u) texture(tWaPa, vec3(u, 0.))
#define STONES(u) texture(tWaPa, vec3(u, 1.))
vec2 flowDir(vec2 p){ vec2 u = vec2(p.x, p.y * 1.25) * uMapN; vec2 f = (texture(tWaPa, vec3(u, 2.)).rg - .502) * 3.2; return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. || dot(f, f) < .0006 ? vec2(0.) : f; }
float caustic(vec2 p){ float t = uTime * .045; float a = WAVES(p * .135 + vec2(t, t * .6)).b, b = WAVES(p.yx * .118 + vec2(-t * .7, t * .85)).b; return min(a, b) * 4.9; }
`;
/** What lies on the bottom: sand that runs in ribs, further out green silt and dark weed; gravel where a river runs; mud and old leaves in a pool. And the net of light over it. */
const GLSL_BED = GLSL_WTEX + `
vec3 bedCol(vec2 p, vec3 land, float dep, float sea, float wd, float steep){
  float n = n2(p * .23), big = n1(p * .045 + .2), mid = n1(p * .13 + .6); vec2 sd = normalize(uSunDir.xz + vec2(1e-4)); vec2 fl = flowDir(p); float riv = smoothstep(.06, .3, length(fl)), salt = step(sea, .0);
  vec4 id = STONES(p * .3), ic = STONES(p * .40 + .3); float st = smoothstep(.16, .42, id.a), lit = st - smoothstep(.16, .42, STONES((p + sd * .06) * .3).a), pr = .06 + .42 * fract(ic.b * 53. + dot(floor(p * .4 + .3), vec2(.37, .61))) + .3 * smoothstep(.62, .40, n1(p * .19 + .37)), /* (the sheet comes round every two steps and a half: which pebbles lie bare changes from one to the next, and some places are swept clean) */ sc = smoothstep(pr, pr + .22, ic.a), lc = sc - smoothstep(pr, pr + .22, STONES((p + sd * .045) * .40 + .3).a);
  vec3 stone = mix(vec3(.27,.25,.22), vec3(.44,.41,.35), fract(id.b * 7.)); stone = mix(stone, vec3(.36,.27,.20), step(.72, fract(id.b * 31.)));
  float rib = n1(p * vec2(.10, .34) + mid * .22); rib = sin(rib * 46.) * .5 + .5; vec3 sand = mix(vec3(.50,.42,.28), vec3(.62,.53,.36), n * .6 + big * .4) * (.86 + .22 * rib * smoothstep(.1, .5, dep));
  vec3 silt = mix(vec3(.21,.23,.16), vec3(.30,.30,.20), n); vec3 c;
  if (salt > .5) { float off = -sea; c = mix(sand, silt, smoothstep(2.5, 9., off + (big - .5) * 5.) * .85); float weed = smoothstep(.50, .66, n1(p * .052 + .13) + (n - .5) * .22) * smoothstep(.5, 1.6, off); c = mix(c, vec3(.075,.105,.045) * (.7 + .7 * n), weed * .82); float on = step(.86, id.b) * st * smoothstep(.50, .60, mid + (big - .5) * .4) * (1. - weed); c = mix(c, mix(stone, c, .35) * (1. + lit * .9), on); }
  else {
    vec3 mud = mix(vec3(.17,.135,.085), vec3(.25,.21,.13), n * .7 + big * .3); float leaf = step(.90, ic.b) * sc * smoothstep(.45, .6, mid); mud = mix(mud, mix(vec3(.20,.115,.05), vec3(.26,.19,.075), fract(ic.b * 23.)), leaf * .7); mud = mix(mud, vec3(.12,.17,.06), smoothstep(.52, .72, mid + (n - .5) * .3) * .7); float on = step(.90, id.b) * st * smoothstep(.50, .62, n1(p * .083 + .29) + (n - .5) * .3); mud = mix(mud, mix(mud, stone, .42) * (1. + lit * .6), on); /* (half sunk in it, in drifts) */
    vec3 peb = mix(vec3(.23,.20,.15), vec3(.33,.295,.225), fract(ic.b * 11.)); peb = mix(peb, vec3(.35,.26,.18), step(.8, fract(ic.b * 37.))); vec3 grav = mix(vec3(.21,.18,.125), peb * (1. + clamp(lc, -.5, .5) * .9), sc * .9); grav = mix(grav, vec3(.30,.255,.17) * (.85 + .3 * n), smoothstep(.40, .62, big + (n - .5) * .3) * .75); grav = mix(grav, stone * .78 * (1. + lit * .8), step(.80, id.b) * st * smoothstep(.36, .52, n1(p * .083 + .29))); grav = mix(grav, vec3(.12,.16,.06), smoothstep(.58, .74, mid + (n - .5) * .3) * .55); c = mix(mud, grav, riv);
  }
  c = mix(land * vec3(.62,.60,.54), c, smoothstep(.03, .30, dep + (n - .5) * .16)); c = mix(c, land * vec3(.62,.66,.58), steep);
  float k = smoothstep(.02, .22, dep) * (1. - smoothstep(.9, 2.6, dep) * .75) * (1. - uNight * .75); c *= 1. + (caustic(p) - .62) * .95 * k;
  return c;
}`;

/** The mirror's sky, until the sky itself is asked. */
V.waterSky = () => V.GLSL_SKY ? V.GLSL_SKY + '\nvec3 waterSky(vec3 r){ return skyAt(normalize(vec3(r.x, max(r.y, .02), r.z))); }\n' : `
vec3 waterSky(vec3 r){ float up = clamp(r.y, 0., 1.); vec3 lo = mix(uSkyCol, vec3(1.), .35 * (1. - uNight)) * mix(.95, .7, uNight), hi = uSkyCol * mix(vec3(.55,.72,.95), vec3(.5,.55,.8), uNight); vec3 s = mix(lo, hi, smoothstep(.0, .8, up)); s += uSunCol * vec3(1.,.72,.5) * .30 * pow(clamp(dot(normalize(vec3(r.x, .05, r.z)), normalize(vec3(uSunDir.x, .05, uSunDir.z))), 0., 1.), 3.) * (1. - up) * (1. - uNight) * smoothstep(.9, .4, uSunDir.y);
  vec2 q = r.xz / (r.y + .35); float c = smoothstep(.42, .66, texture2D(tNoise, q * .075 + uTime * .0012 * uWind).b * .75 + texture2D(tNoise, q * .23).r * .25); return mix(s, mix(vec3(.95,.97,1.), uSkyCol, .25) * mix(1.05, .16, uNight), c * (.35 + .4 * uCloud)); }`;

const GLSL_WATER = () => GLSL_OPEN + GLSL_WTEX + `
uniform sampler2D tSee, tSeeD, tFlow; uniform vec4 uSee; uniform vec2 uSeeT, uRes; uniform mat4 uSeePV; uniform float uIce, uRain, uMurk; varying float vSea;
vec3 wT = vec3(1.), wS = vec3(0.), wR = vec3(0.), wG = vec3(0.); float wF = 0.;
${V.waterSky()}
float seeZ(vec2 u){ float d = texture2D(tSeeD, u).x; return uSee.z * uSee.w / (uSee.w - d * (uSee.w - uSee.z)); }
/* two pictures of the same ripples taking turns, each carried off by the stream and then let go */
vec4 ripples(vec2 p, vec2 fl){ float t = uTime, a = fract(t * .4), b = fract(t * .4 + .5); vec2 d = vec2(t * .021, t * .013); return mix(WAVES((p - fl * (a - .5) * 2.5) * .19 + d), WAVES((p - fl * (b - .5) * 2.5) * .19 + d + .37), abs(a - .5) * 2.); }
/* rings where drops fall */
vec3 drops(vec2 p){ vec3 o = vec3(0.); for (int i = 0; i < 2; i++) { vec2 q = p * (i == 0 ? 1.7 : 2.6) + float(i) * 3.3, c = floor(q), f = fract(q) - .5; vec2 h = texture2D(tNoise, (c + .5) * .0371).rg * 7.3; float tt = uTime * 1.1 + h.x * 5., k = fract(tt); vec2 o2 = (fract(h + floor(tt) * vec2(.37, .71)) - .5) * .5; float l = length(f - o2), w = smoothstep(.09, .0, abs(l - k * .42)) * (1. - k) * step(l, .46); o += vec3((f - o2) / (l + .02) * w * sin((l - k * .42) * 34. + 1.57), w * smoothstep(.5, .0, k)); } return o; }
/* a ray over the water, stepped across the picture itself until it passes behind something: a front, a tree, a boat, lit windows */
vec4 mirror(vec3 p, vec3 r){ float t = .12, st = .22, hit = 0., t0 = 0.; vec2 u = vec2(0.); for (int i = 0; i < 18; i++) { vec4 c = uSeePV * vec4(p + r * t, 1.); if (c.w < .3) break; u = c.xy / c.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) break; float z = seeZ(u); if (c.w > z + .02 && c.w - z < .5 + st * 2.2) { hit = 1.; break; } t0 = t; t += st; st *= 1.23; }
  if (hit < .5) return vec4(0.); float lo = t0, hi = t; for (int i = 0; i < 5; i++) { float m = (lo + hi) * .5; vec4 c = uSeePV * vec4(p + r * m, 1.); u = c.xy / c.w * .5 + .5; if (c.w > seeZ(u)) hi = m; else lo = m; }
  vec2 e = min(u, 1. - u); return vec4(hdr(texture2D(tSee, u).rgb), smoothstep(0., .07, min(e.x, e.y)) * smoothstep(24., 10., t)); }
`;
const WATER_F = `
    vec2 p = vWp.xz, uv = mapUv(p); bool inMap = all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)));
    vec4 a = texture2D(tMaskA, uv), b = texture2D(tMaskB, uv); float d = inMap ? vWp.y - texture2D(tHeight, uv).r : 1.6, wd = inMap ? (a.b - .502) * 10.6 : -5., sea = inMap ? step(b.a, .5) : 1., line = -wd, off = inMap ? -(b.a - .502) * 21.2 : 10.; float rimS = 0.; if (inMap && sea > .5) { vec2 re = min(uv, 1. - uv); float e = min(re.x, re.y); rimS = max(smoothstep(.02, .004, e), smoothstep(.115, .012, e + (n1(p * .017) - .5) * .05) * smoothstep(1., 9., off)); d = mix(d, 1.6, rimS); wd = mix(wd, -5., rimS); line = -wd; off = mix(off, 10., rimS); } else if (!inMap) rimS = 1.; /* (at the map's rim the sea is already the sea beyond it: no seam) */
    vec3 gn = normalize(cross(dFdx(vWp), dFdy(vWp))); float fall = smoothstep(.22, .6, 1. - abs(gn.y)) * (1. - sea); vec2 fl = flowDir(p); float run = min(1.6, length(fl)); vec3 vv = cameraPosition - vWp; float far = length(vv); vec3 vd = vv / far;
    /* how rough it lies: a pool is a mirror, a river is combed by its stream, the open sea moves */
    float open = sea * smoothstep(1.2, 6., line), amp = mix(.09, .20, sea) + open * .34 + run * .13; amp *= .75 + .5 * uGust; amp += uRain * .06; amp *= mix(1., .55, smoothstep(14., 60., far)) * mix(1., .35, sea * smoothstep(60., 220., far));
    /* the open sea seen from a height: no layer keeps the noise tile's own rows. Each is bent, and turned its own way */
    vec2 q = p, q2 = p, q3 = p; if (sea > .5) { q = p + (n1(p * .0031) - .5) * vec2(74., -58.) + (n1(p.yx * .0113 + .31) - .5) * vec2(20., 26.); q2 = mat2(.819, .574, -.574, .819) * q; q3 = mat2(.454, -.891, .891, .454) * q; }
    vec4 r1 = ripples(p, fl); vec2 w1 = (r1.rg - .502) * 6.1; vec2 w2 = (WAVES((sea > .5 ? q2 : p.yx) * .47 + vec2(uTime * .031, -uTime * .023) - fl.yx * uTime * .05).gr - .502) * 6.1; vec2 w3 = ((WAVES(q * vec2(.032, .045) + vec2(uTime * .006, uTime * .011)).rg - .502) * .62 + (WAVES(q3 * .0187 - vec2(uTime * .004, uTime * .003)).rg - .502) * .62) * 6.1 * mix(1., .45, smoothstep(70., 260., far)); vec2 sl = (w1 * .60 + w2 * .20) * amp + w3 * open * .30;
    vec3 ring = vec3(0.); if (uRain > .01) { ring = drops(p) * uRain * smoothstep(40., 12., far); sl += ring.xy * .5; } vec3 wn = normalize(vec3(-sl.x * .42, 1., -sl.y * .42));
    /* what is behind the water, bent by the ripples */
    vec2 su = gl_FragCoord.xy / uRes; float zf = 1. / gl_FragCoord.w, zs = zf, dv = d, path = d * 1.5; if (uSee.x > .5) { float z0 = seeZ(su), dv0 = max(0., -vv.y * -1. * (z0 / zf - 1.)); vec2 u2 = su + wn.xz * uSeeT / zf * .26 * min(1., dv0 * 1.6); u2 = clamp(u2, vec2(.002), vec2(.998)); float z2 = seeZ(u2); if (z2 < zf + .01) { u2 = su; z2 = z0; } wS = hdr(texture2D(tSee, u2).rgb); zs = z2; path = far * (z2 / zf - 1.); dv = vv.y * (z0 / zf - 1.); path = min(path, 30.); path = path + min(vv.y * (z2 / zf - 1.), 6.) * .7; dv = max(dv, 0.); path = max(path, 0.); /* (at a leaf's edge what is behind can read nearer than the water itself: never less than none) */ } path += 11. * rimS * rimS; /* the sea deepens slowly towards the map's rim: no edge */
    vec3 K = mix(vec3(.96,.36,.44) + vec3(.1,.08,.25) * run, vec3(.80,.29,.19), sea) * uMurk * (1. + uRain * .5); K *= 1. + sea * smoothstep(3., 13., off) * 1.3; wT = exp(-K * path * .62);
    vec3 deep = mix(vec3(.034,.140,.118), vec3(.018,.138,.215), sea); deep = mix(deep, vec3(.010,.088,.180), sea * smoothstep(2., 14., off)); vec3 c = deep;
    if (sea > .5) { float sw = n1(q2 * vec2(.026, .047) + vec2(uTime * .018, uTime * .034)), sw2 = n1(q3 * vec2(.071, .104) - vec2(uTime * .022, -uTime * .042)), sw3 = n1(q * .0083 + .4), cr = mix(sw * .50 + sw2 * .28 + sw3 * .22, .5 + (sw3 - .5) * .5, smoothstep(90., 300., far)); c *= 1. + (cr - .5) * .9 * smoothstep(1., 6., off); c += vec3(.0,.05,.05) * smoothstep(.56, .74, cr) * smoothstep(1., 5., off); }
    /* foam: a soft hem where the water ends, a little wave that comes in on a beach, white horses far out; all of it lace */
    float lace = texture2D(tNoise, p * .33 + w1 * .012 - fl * uTime * .0).a, lac2 = texture2D(tNoise, p * .71 - w1 * .015 + .4).a, lc = 1. - smoothstep(.06, .52, min(lace, lac2 * 1.25)); float beach = 1. - smoothstep(.05, .45, d - (.42 + .42 * line));
    float hem = smoothstep(mix(.05, .085, sea), .0, dv + (n2(p * .4 + uTime * .02) - .5) * .05) * mix(.45, .85, sea), wv = fract(line * .62 - uTime * .085 + n1(p * .05) * 1.5), wash = smoothstep(.0, .06, wv) * smoothstep(.42, .06, wv) * smoothstep(1.7, .15, line) * step(.0, line) * smoothstep(.30, .56, n2(p * .09 + uTime * .008)) * sea * beach;
    float caps = sea * smoothstep(11., 28., line) * smoothstep(.60, .72, n2(q2 * vec2(.05, .12) + vec2(uTime * .016, uTime * .044))) * smoothstep(.55, .68, n1(q3 * vec2(.03, .055) + vec2(uTime * .018, uTime * .034))) * (.25 + .5 * uGust), rush = smoothstep(.75, 1.5, run) * smoothstep(.55, .8, r1.a) * .55;
    float foam = clamp(hem + max(wash * 1.15, max(caps, rush)) * (.25 + .9 * lc), 0., 1.) * (.88 + .12 * lc); foam = max(foam, ring.z * .35);
    if (fall > 0.) { float sx = abs(gn.x) > abs(gn.z) ? p.y : p.x, s1 = n2(vec2(sx * .55, vWp.y * .09 + uTime * .32)), s2 = n1(vec2(sx * .9 + .3, vWp.y * .16 + uTime * .5)); foam = mix(foam, smoothstep(.36, .74, s1 * .6 + s2 * .5) * .92, fall); c = mix(c, vec3(.18,.42,.44), fall * .8); wT = mix(wT, vec3(.10,.16,.17), fall); }
    /* the mirror */
    float nv = max(dot(vd, normalize(mix(vec3(0., 1., 0.), wn, .6))), 0.), fr = .035 + .90 * pow(1. - nv, 4.2); fr *= 1. - fall; vec3 rn = normalize(vec3(wn.x * .8, 1., wn.z * .8)), rd = reflect(-vd, rn); rd.y = abs(rd.y) + .01; wR = waterSky(normalize(rd)); if (uSee.y > .5 && fr > .05 && far < 46.) { vec4 m = mirror(vWp + vec3(0., .02, 0.), normalize(reflect(-vd, normalize(vec3(wn.x * .42, 1., wn.z * .42))))); wR = mix(wR, m.rgb, m.a); }
    float gl = max(dot(rd, uSunDir), 0.); wG = uSunCol * (pow(gl, 340.) * 2.4 + pow(gl, 40.) * .07) * (1. - uNight * .5) * (1. - fall);
    { /* sparks: small ones close by, wider apart far out where small ones would only be a grey haze */ float fz = smoothstep(9., 20., far), t0 = smoothstep(.98, 1.14, WAVES(mat2(.82, .57, -.57, .82) * p * vec2(1.9, 3.1) + uTime * .083).a * WAVES(mat2(.34, .94, -.94, .34) * p * vec2(1.43, 2.3) - uTime * .067 + .3).a * 1.75) * smoothstep(.5, .72, WAVES(mat2(.6, .8, -.8, .6) * p * .23 - uTime * .021).a) * smoothstep(.44, .62, WAVES(p.yx * .117 + uTime * .009).a) /* (four sheets turned against one another: no rows) */, t1 = smoothstep(.70, .86, WAVES(p * 1.05 + uTime * .06).a * WAVES(p * .87 - uTime * .052 + .3).a * 1.75), tw = mix(t0, t1, fz) * pow(max(dot(reflect(-uSunDir, vec3(0., 1., 0.)), vd), 0.), 14.); wG += uSunCol * tw * mix(.9, 1.3, uNight) * mix(.35, 1., sea) * smoothstep(.25, .9, d) * smoothstep(50., 20., far); }
    /* lamps lie on it in long broken streaks */
    if (uLampOn > .01) { vec2 lu = (p - uLampBox.xy) * uLampBox.zw; vec4 la = texture2D(tLampA, lu); if (la.a > .004) { vec4 lb = texture2D(tLampB, lu) / la.a; vec3 to = normalize(vec3(lb.x, lb.z - vWp.y, lb.y)), rs = normalize(reflect(-vd, normalize(vec3(-sl.x * .30, 1., -sl.y * .55)))); float s = max(dot(rs, to), 0.); vec3 lg = la.rgb * (pow(s, 80.) * 1.5 + pow(s, 16.) * .34 + pow(s, 4.) * .06) * uLampOn; wG += lg / (1. + .9 * max(lg.r, lg.g)); /* (many lamps together never burn out into a patch) */ } }
    for (int i = 0; i < 4; i++) { if (uCarry[i].w < .004) continue; vec3 l = uCarry[i].xyz - vWp; float q = dot(l, l), s = max(dot(normalize(reflect(-vd, normalize(vec3(-sl.x * .30, 1., -sl.y * .55)))), l / sqrt(q)), 0.); wG += vec3(1.,.56,.26) * uCarry[i].w * pow(q + .7, -.6) * pow(s, 40.) * .8 * step(q, 80.); }
    /* winter: clear dark ice with white cracks and drifts of snow, open where the stream runs; plates of slush along the shore */
    float ice = 0., iceV = texture2D(tFlow, vec2(p.x, p.y / .8) * uMapN).b; if (uIce > .01) { iceV += ((n1(p * .23) - .5) * .5 + (n2(p * .71) - .5) * .3) * iceV * (1. - iceV) * 3.2; ice = uIce * (1. - sea) * smoothstep(.45, .5, iceV) * (1. - fall);
      float ed = texture2D(tNoise, p * .26 + w3 * .004).a, id = STONES(p * .26).r, sl2 = uIce * smoothstep(.10, .26, ed) * step(.30, id) * max(sea * smoothstep(1.5, .5, line + (n1(p * .11) - .5) * 1.6), (1. - sea) * smoothstep(.10, .34, iceV) * (1. - ice));
      if (ice > .01) { float cr = smoothstep(.045, .0, texture2D(tNoise, p * .05 + n1(p * .3) * .02 + .13).a) + .5 * smoothstep(.03, .0, texture2D(tNoise, p * .13 + .4).a) * smoothstep(.4, .6, n1(p * .06)), dr = smoothstep(.50, .66, n1(p * .047 + .4) + (n2(p * .19) - .5) * .18), bub = smoothstep(.26, .42, STONES(p * .9).a) * step(.90, STONES(p * .9).b); float rim = smoothstep(.72, .50, iceV) * .55;
        float w = clamp(cr * .75 + dr * .94 + bub * .4 + rim, 0., .97); vec3 wh = mix(vec3(.72,.84,.93), vec3(.93,.96,1.), dr); wT = mix(wT, wT * vec3(.80,.90,.93) * (1. - w), ice); c = mix(c, mix(vec3(.07,.15,.19), wh, w), ice); foam *= 1. - ice; fr = mix(fr, fr * (1. - w) * .9, ice); wG *= 1. - ice * .6; gFlatIce = ice; gIceW = w; }
      if (sl2 > .01) { float w = sl2 * .86; c = mix(c, vec3(.80,.87,.92) * (.86 + .2 * n2(p * .6)), w); wT *= 1. - w; fr *= 1. - w; } }
    foam *= 1. - ice; float cover = foam; c = mix(c, vec3(.88,.93,.95), cover); wT *= 1. - cover; wF = fr * (1. - cover);
    float edge = smoothstep(-.004, .012, d); diffuseColor = vec4(c, edge);`;
/** The corners and triangles of the water, piece by piece: the still sea round the map comes last. */
function waterTiles() {
  // still, deep sea in big squares; near any shore two corners a cell, at the height the water stands there
  const N = LS * 2, T = 8, B = N / T, step = HN / N, PT = 8, tiles = Array.from({ length: PT * PT }, () => ({ pos: [], ix: [], id: new Map() })), wet = (i, j) => L.fieldShore[Math.min(HN - 1, j * step) * HN + Math.min(HN - 1, i * step)] > 101, deep = (i, j) => { const k = Math.min(HN - 1, j * step) * HN + Math.min(HN - 1, i * step); return V.fields.salt[k] < 80; }; L.fieldShore = V.fields.shore;
  const vert = (t, i, j) => { const q = j * (N + 1) + i; let v = t.id.get(q); if (v == null) { v = t.pos.length / 3; t.id.set(q, v); const x = L0 + i / 2, y = L0 + j / 2; t.pos.push(x, V.waterY(x, y), y * ZS); } return v; };
  const flat = (bi, bj) => { if (bi < 0 || bj < 0 || bi >= B || bj >= B) return true; for (const [a, b] of [[0, 0], [T, 0], [0, T], [T, T], [T / 2, T / 2]]) if (!deep(bi * T + a, bj * T + b)) return false; return true; };
  for (let bj = 0; bj < B; bj++) for (let bi = 0; bi < B; bi++) { const i0 = bi * T, j0 = bj * T, t = tiles[Math.min(PT - 1, bj * PT / B | 0) * PT + Math.min(PT - 1, bi * PT / B | 0)]; let all = true; for (const [a, b] of [[0, 0], [T, 0], [0, T], [T, T], [T / 2, T / 2]]) if (!deep(i0 + a, j0 + b)) { all = false; break; }
    const put = (i, j, s) => {
      if (s === 1) { const c = [0, 1, 2, 3].map(q => V.waterY(L0 + (i + (q & 1)) / 2, L0 + (j + (q >> 1)) / 2)); if (Math.max(...c) - Math.min(...c) > .28 && !deep(i, j)) { const K = 5, o = t.pos.length / 3; for (let v = 0; v <= K; v++) for (let u = 0; u <= K; u++) { const x = L0 + (i + u / K) / 2, y = L0 + (j + v / K) / 2; t.pos.push(x, V.waterY(x, y), y * ZS); } for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const a = o + v * (K + 1) + u, b = a + K + 1; t.ix.push(a, b, a + 1, a + 1, b, b + 1); } return; } }   // a fall: finer, so its edge follows the rock
      const a = vert(t, i, j), b = vert(t, i, j + s), c = vert(t, i + s, j), d = vert(t, i + s, j + s); t.ix.push(a, b, c, c, b, d); }; if (all) { if (flat(bi - 1, bj) && flat(bi + 1, bj) && flat(bi, bj - 1) && flat(bi, bj + 1)) { put(i0, j0, T); continue; } const m = vert(t, i0 + T / 2, j0 + T / 2), rim = [], big = (a, b) => flat(a, b) && flat(a - 1, b) && flat(a + 1, b) && flat(a, b - 1) && flat(a, b + 1), st = (a, b) => (big(a, b) ? T : 1); for (let q = 0, s = st(bi, bj - 1); q < T; q += s) rim.push([q, 0]); for (let q = 0, s = st(bi + 1, bj); q < T; q += s) rim.push([T, q]); for (let q = T, s = st(bi, bj + 1); q > 0; q -= s) rim.push([q, T]); for (let q = T, s = st(bi - 1, bj); q > 0; q -= s) rim.push([0, q]); rim.forEach((q, k) => { const n = rim[(k + 1) % rim.length]; t.ix.push(m, vert(t, i0 + n[0], j0 + n[1]), vert(t, i0 + q[0], j0 + q[1])); }); continue; }   // (beside finer water it is a fan, corner to corner with it: no crack)
     for (let j = j0; j < j0 + T; j++) for (let i = i0; i < i0 + T; i++) if (wet(i, j) || wet(i + 1, j) || wet(i, j + 1) || wet(i + 1, j + 1)) put(i, j, 1); }
  { const t = tiles[0].far = { pos: [], ix: [] }, a = L0, e = L0 + LS, f = 420, y = -.2, sq = (x0, y0, x1, y1) => { const o = t.pos.length / 3; t.pos.push(x0, y, y0 * ZS, x0, y, y1 * ZS, x1, y, y0 * ZS, x1, y, y1 * ZS); t.ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }; sq(e - .6, -f, e + f, e + f); sq(-f, e - .6, e, e + f); } /* (a little under its neighbour: no hairline between them) */
  return [...tiles, tiles[0].far].filter(t => t.ix.length).map(t => ({ pos: new Float32Array(t.pos), ix: new Uint32Array(t.ix) }));
}
function waterMesh(group) {
  const tiles = V.baked('water') || waterTiles();
  if (!U.tWaPa.value) U.tWaPa.value = wavesAndStones(); if (U.tFlow.value) U.tFlow.value.dispose(); U.tFlow.value = flowTexture(); L.iceIn = null; flowLeaf();
  const mat = patch(new THREE.MeshLambertMaterial({ transparent: true }), { key: 'water', noPick: true, noRim: true, noSnow: true, vDecl: 'varying float vSea; uniform sampler2D tMaskB; uniform vec4 uMap, uMereBox; uniform vec2 uMere;', vWorld: `vSea = 0.; { vec2 mp = vec2(v3w.x, v3w.z / .8), me = min(mp - uMereBox.xy, uMereBox.zw - mp); v3w.y -= uMere.y * smoothstep(0., 3., min(me.x, me.y)) * step(abs(v3w.y - uMere.x), .1); } v3w.y += (n1(v3w.xz * .02 + uTime * .02) - .5) * .06;`,
    fDecl: GLSL_GROUND + 'float gFlatIce = 0., gIceW = 0.;' + GLSL_WATER(), fColor: WATER_F, fLight: `if (uSee.x < .5) wT = pow(wT, vec3(1.45)) * .93; outgoingLight = outgoingLight * (vec3(1.) - wT) * (1. - wF) + wR * wF + wG;
      if (uSee.x < .5) { float lo = clamp(1. - dot(wT, vec3(.3,.4,.3)) * (1. - wF) + dot(wG, vec3(.3)), .06, 1.); outgoingLight /= lo; diffuseColor.a *= lo; wT *= 0.; }   /* low: no picture behind to look into, so what it adds (mirror, glints, tint) is laid over by its own weight */` });
  // the picture behind goes in after the haze: it already has its own
  const first = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { first(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `vec3 hz0 = vec3(0.);
    if (uSee.x > .5) { vec4 keep0 = gl_FragColor; gl_FragColor = vec4(0., 0., 0., 1.);
      #include <fog_fragment>
      hz0 = hdr(gl_FragColor.rgb); gl_FragColor = keep0; }   /* what the haze alone adds here: the picture behind has that in it already */
    #include <fog_fragment>
    if (uSee.x > .5) { vec3 q = hdr(gl_FragColor.rgb), s = wS;
      s = max(vec3(0.), s - hz0);
      q += s * wT * (1. - wF); gl_FragColor.rgb = q / (1. + .6 * max(q.r, max(q.g, q.b))); }`); };
  L.waterMat = mat; L.water3 = []; for (const t of tiles) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(t.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(t.pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(new THREE.BufferAttribute(t.ix, 1)); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; m.onBeforeRender = seeThrough; group.add(m); L.water3.push(m); }
}
/* The first piece of water of a picture takes a copy of what is drawn so far: colour and depth go from the many-sample buffer into the picture's own textures, which nothing is
   writing to just then. With no many-sample buffer (low), or in any other picture (a portal, a photo), the water stays a plain tint. */
let _seeAt = -1;
function seeThrough(r) {
  const rt = AIR.rt, q = U.uSee.value; if (!rt || r.getRenderTarget() !== rt || !rt.samples) { q.x = q.y = 0; return; } if (_seeAt === V.frame) return; _seeAt = V.frame;
  const P = r.properties.get(rt), g = r.getContext(), ms = P.__webglMultisampledFramebuffer, one = P.__webglFramebuffer; if (!ms || !one || Array.isArray(one)) { q.x = q.y = 0; return; }
  g.bindFramebuffer(g.READ_FRAMEBUFFER, ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, one); g.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, rt.width, rt.height, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, ms);
  const C = S.camera, ty = Math.tan(C.fov * Math.PI / 360); q.set(1, GFX.now.ao > 0 ? 1 : 0, C.near, C.far); U.tSee.value = rt.texture; U.tSeeD.value = rt.depthTexture; U.uSeeT.value.set(.5 / (ty * C.aspect), .5 / ty); U.uSeePV.value.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse);
}
/** The flow picture laid over the array's third leaf. */
function flowLeaf() { const t = U.tWaPa.value, N = t.image.width, d = t.image.data, C = L.flowN, f = U.tFlow.value.image.data, at = N * N * 8, m = (v) => clamp(v, 0, C - 1); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * C - .5, v = (y + .5) / N * C - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = at + (y * N + x) * 4; for (let c = 0; c < 2; c++) { const q = (I, J) => f[(m(J) * C + m(I)) * 4 + c]; d[o + c] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b + .5; } d[o + 3] = 255; } t.needsUpdate = true; }
/** Where the ice bears (10-land.js keeps it) rides in the flow picture's spare colour. */
function iceIntoFlow() { const f = L.iceF || null, t = U.tFlow.value; if (!t || L.iceIn === f) return; L.iceIn = f; const C = L.flowN, n = f ? Math.sqrt(f.length) | 0 : 0, d = t.image.data; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) d[(y * C + x) * 4 + 2] = n ? f[Math.min(n - 1, y * n / C | 0) * n + Math.min(n - 1, x * n / C | 0)] : 0; t.needsUpdate = true; }
V.parts.push({ name: 'water', frame(dt) { iceIntoFlow(); U.uRain.value += ((V.weather === 'rain' && !V.underground ? 1 : 0) - U.uRain.value) * Math.min(1, dt * .8); } });
