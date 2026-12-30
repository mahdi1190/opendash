/* ============================================================
   THE SKY. One dome for every hour and every weather, the same for everybody in the vale at the same moment.
     the air        skyAir(d): what colour the air is that way. The dome is made of it, and far land melts into exactly it (the fog of every material below)
     the clouds     painted ones: heaps of round puffs with a flat foot, in three clean tones, here and there a curl; they turn slowly round the sky, grow and go. Worked out a small square
                    at a time into a picture of the sky; their shadows drift over the land
     the lights     the sun, the real moon with its phase and its seas, 6200 stars, the wandering planets, the Milky Way, falling stars, the comet, the vale lights
   A star has its place for good (right ascension and declination); one matrix turns them all with the hour and the day of the year, so each season has its own.
   The sun rises in the east (+x), stands highest in the south (+z), and sets in the west.
     V.sky.want()   is any sky in the picture? When not, nothing here is drawn or worked out.     GLSL for other shaders: V.GLSL_SKY (skyAir, skyAt, skyWater, skyLift)
   The far land and sea: 88b. Lines between stars, the telescope and looking up: 88c. The stars, planets and the sky's clock: src/app/94-garden-zz-sky-0data.js
   ============================================================ */
let GLSL_SKYLIB = '';
{
const C3 = (h) => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180;
const SKY = V.sky = { sun: { dir: V3(1, 0, 0), up: 0, k: 1 }, moon: { dir: V3(0, 1, 0), up: 0, k: 1, age: 14 }, real: V3(0, -1, 0), cover: .4, wet: 0, snow: 0, gazing: null, seen: false, fast: 0, clock: null, frames: [], colours: {} };

/* ---------- the air through the day (the bent hour of V.lightAt: 6 is sunrise, 19 sunset): overhead, middle, horizon, round the sun and how much, the horizon opposite, clouds lit and in shade ---------- */
const AIRS = [
  [0, '#0b1a4a', '#1b3a86', '#3764b0', '#4a74c0', .30, '#305aa4', '#7f9be0', '#23397c'],
  [4.2, '#0c1c4c', '#1f3f8a', '#446cb4', '#5a7cc4', .35, '#3860a8', '#7f9be0', '#253a7c'],
  [5.1, '#1c3a8a', '#5a72c8', '#c493c4', '#ff9c8c', .75, '#6f7cc8', '#c49cd0', '#4450a0'],
  [5.8, '#2a62be', '#7ea0e4', '#ffb8a4', '#ff9c70', 1.0, '#a4a8e4', '#ffc4ac', '#8078c0'],
  [6.6, '#2c70d0', '#7ebcf0', '#ffd8b4', '#ffb878', 1.0, '#b8c4ee', '#ffe2c0', '#9c98d8'],
  [8, '#2470d6', '#62b4f2', '#d8ecf0', '#ffe0ac', .75, '#b4def2', '#fff4e2', '#a4bcec'],
  [10, '#1a6ad8', '#48acf2', '#b2e6f8', '#fff0cc', .5, '#a4dcf4', '#fffcf6', '#a8c6f0'],
  [13, '#1768da', '#40a8f2', '#a8e4f8', '#fff4dc', .45, '#9cdaf4', '#ffffff', '#a8c8f2'],
  [16, '#1f6cd6', '#58b0f0', '#cdeaf0', '#ffe4b0', .65, '#a8dcf2', '#fff6e4', '#a8bcec'],
  [17.6, '#2a66c8', '#7cb0ec', '#ffdcac', '#ffc47c', .9, '#acbcea', '#ffe4bc', '#a094d4'],
  [18.7, '#2c50ac', '#7c84d4', '#ffb088', '#ff9450', 1.15, '#9c94d4', '#ffb890', '#7c68b8'],
  [19.4, '#203c90', '#5a66bc', '#e88c98', '#ff8458', 1.0, '#7470bc', '#ec94a4', '#5450a0'],
  [20.3, '#12246a', '#2c4aa0', '#8070b8', '#c07490', .65, '#4458a4', '#8488cc', '#303c88'],
  [21.4, '#0c1c50', '#1e3e8c', '#3c68b4', '#5074c0', .35, '#345ea8', '#7f9be0', '#253a80'],
  [24, '#0b1a4a', '#1b3a86', '#3764b0', '#4a74c0', .30, '#305aa4', '#7f9be0', '#23397c']];
const NAMES = ['h', 'zen', 'mid', 'hor', 'glow', 'gk', 'anti', 'lit', 'shade'], cA2 = C3('#fff');
function airAt(h) { let i = 0; while (i < AIRS.length - 2 && AIRS[i + 1][0] <= h) i++; const a = AIRS[i], b = AIRS[i + 1], t = sstep(0, 1, (h - a[0]) / (b[0] - a[0])), o = SKY.colours; for (let k = 1; k < NAMES.length; k++) { const n = NAMES[k]; if (typeof a[k] === 'number') o[n] = lerp(a[k], b[k], t); else (o[n] || (o[n] = C3('#000'))).set(a[k]).lerp(cA2.set(b[k]), t); } return o; }

Object.assign(U, {
  uSkZen: { value: C3('#1f5fb2') }, uSkMid: { value: C3('#6ba8de') }, uSkHor: { value: C3('#cbe2ee') }, uSkAnti: { value: C3('#c8e0ee') }, uSkGlow: { value: C3('#fff') }, uSkSun: { value: V3(0, 1, 0) }, uSkMoon: { value: V3(0, -1, 0) }, uSkMoonCol: { value: C3('#000') },
  uSkFog: { value: new THREE.Vector4(.0035, .011, 6, 1) },                 // how thick, how fast it thins with height, where it starts, 1 = plain fog of one colour
  uSky: { value: new THREE.Matrix3() }, uSkyT: { value: new THREE.Matrix3() },   // stars -> the world, and back
  tSkWx: { value: null }, uSkWind: { value: new THREE.Vector4(0, 0, 1 / 1100, .6) }, uSkWarm: { value: V3(0, 1, 0) },
  tSkA: { value: null }, tSkB: { value: null }, uSkMix: { value: new THREE.Vector4(0, 0, 1, 1) }, uSkDrift: { value: new THREE.Vector4() },   // two pictures of the clouds, how far from one to the other, and how far each has drifted since it was made
  tSkStars: { value: null }, uSkStar: { value: 0 }, uSkLift: { value: 0 }, uSkAurora: { value: 0 }, tMoon: { value: null }, uMoon: { value: new THREE.Vector4(.027, 1, 0, 1) }, uSkTrue: { value: V3(0, -1, 0) }, uSkPole: { value: V3(0, .707, -.707) }, uSkOrb: { value: V3(0, 1, 0) }, uSkOrbCol: { value: C3('#fff') },
});
/* ---------- GLSL: the air, and everything a mirror shows ---------- */
GLSL_SKYLIB = `
#ifndef VALE_SKY
#define VALE_SKY
uniform vec3 uSkZen, uSkMid, uSkHor, uSkAnti, uSkGlow, uSkSun, uSkMoon, uSkMoonCol, uSkOrb, uSkOrbCol;
vec3 skyAir(vec3 d){ float u = max(d.y, 0.); vec3 c = mix(uSkHor, uSkMid, smoothstep(0., .24, u)); c = mix(c, uSkZen, smoothstep(.06, .8, u));
  float s = max(dot(d, uSkSun), 0.), m = max(dot(d, uSkMoon), 0.), low = exp(-u * 5.5), away = .5 - .5 * dot(normalize(d.xz + vec2(1e-4, 0.)), normalize(uSkSun.xz + vec2(1e-4, 0.)));
  c = mix(c, uSkAnti, away * away * low * .85); float s2 = s * s, s4 = s2 * s2; c += uSkGlow * (s4 * (.05 + .30 * low) + s4 * s4 * s4 * .20 + pow(s, 90.) * .35); float m2 = m * m; m2 *= m2; m2 *= m2; return c + uSkMoonCol * (m2 * .05 + m2 * m2 * m2 * .13 + pow(m, 420.) * .42); }
#endif
`;
V.GLSL_SKY = V.GLSL_SKY_ALL = GLSL_SKYLIB + `
#ifndef VALE_SKY2
#define VALE_SKY2
uniform sampler2D tSkA, tSkB, tSkStars; uniform vec4 uSkMix, uSkDrift; uniform mat3 uSkyT; uniform float uSkStar, uSkLift;
vec2 skUv(vec3 d){ float e = asin(clamp(d.y, 0., 1.)) * .6366198; return .5 + normalize(d.xz + 1e-6) * (1. - pow(e, .72)) * .497; }
vec3 skBack(vec3 d, vec2 w){ float c = cos(w.x), s = sin(w.x); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }   /* (the whole sky of clouds turns about the vale) */
vec4 skyClouds(vec3 d){ if (d.y < .004) return vec4(0., 0., 0., 1.); vec4 a = texture2D(tSkA, skUv(skBack(d, uSkDrift.xy))), b = texture2D(tSkB, skUv(skBack(d, uSkDrift.zw))); return mix(a, b, uSkMix.x); }
vec2 skStarUv(vec3 w){ vec3 q = uSkyT * w; float r = acos(clamp(q.z, -1., 1.)) * .4092556; return .5 + normalize(q.xy + 1e-6) * min(r, 1.) * .5; }
vec3 skyAt(vec3 d){ d.y = max(d.y, .001); vec3 c = skyAir(d); if (uSkStar > .01) c += texture2D(tSkStars, skStarUv(d)).rgb * uSkStar; c += uSkMoonCol * smoothstep(.9994, .9997, dot(d, uSkMoon)) * 5. + uSkGlow * smoothstep(.9994, .9998, dot(d, uSkSun)) * 8.; vec4 k = skyClouds(d); return c * k.a + k.rgb; }
vec3 skyWater(vec3 d, float rough){ d.y = max(d.y, .001); vec3 c = skyAir(d); float still = 1. - rough; if (uSkStar * still > .01) c += texture2D(tSkStars, skStarUv(d)).rgb * uSkStar * still; vec4 k = skyClouds(d); c = c * k.a + k.rgb; float s = max(dot(normalize(vec3(d.x, d.y * mix(1., .34, rough), d.z)), normalize(vec3(uSkMoon.x, uSkMoon.y * mix(1., .34, rough), uSkMoon.z))), 0.); return c + uSkMoonCol * k.a * (pow(s, mix(2600., 160., rough)) * mix(4., 1.1, rough)); }
vec3 skyLift(vec3 d){ float a = uSkLift, s = sin(a), c = cos(a); return vec3(d.x, d.y * c - d.z * s, d.y * s + d.z * c); }
#endif
`;
/* ---------- the fog of every material: far things go over into the very sky behind them, low ground first, high ground last ---------- */
{ const c = THREE.ShaderChunk;
  c.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogRay;\n#endif'; c.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogRay = ( vec4( mvPosition.xyz, 0. ) * viewMatrix ).xyz;\n#endif';
  c.fog_pars_fragment = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogRay; uniform vec3 fogColor; uniform vec4 uSkFog;\n #ifdef FOG_EXP2\n  uniform float fogDensity;\n #else\n  uniform float fogNear, fogFar;\n #endif\n#endif\n' + GLSL_SKYLIB;
  c.fog_fragment = `
#ifdef USE_FOG
  { float fl = length( vFogRay ), ff; vec3 fc; if ( uSkFog.w > .5 ) { ff = smoothstep( fogNear, fogFar, vFogDepth ); fc = fogColor; } else { vec3 fd = vFogRay / max( fl, .001 ); float y0 = max( cameraPosition.y, 0. ) * uSkFog.y, y1 = max( cameraPosition.y + vFogRay.y, 0. ) * uSkFog.y, dy = y1 - y0, thin = abs( dy ) < .02 ? exp( - y0 ) : ( exp( - y0 ) - exp( - y1 ) ) / dy; ff = 1. - exp( - pow( max( fl - uSkFog.z, 0. ) * uSkFog.x * ( .12 + .88 * thin ), 1.3 ) ); fc = skyAir( normalize( vec3( fd.x, max( fd.y, .004 ), fd.z ) ) ); }
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fc, clamp( ff, 0., 1. ) ); }
#endif
` + GLSL_SQUEEZE;
  const give = (sh) => { for (const k in U) if (k.startsWith('uSk') && !sh.uniforms[k]) sh.uniforms[k] = U[k]; }; THREE.Material.prototype.onBeforeCompile = function (sh) { give(sh); };
  const was = THREE.ShaderMaterial.prototype.onBeforeCompile; THREE.ShaderMaterial.prototype.onBeforeCompile = function (sh) { if (/<fog_(pars_)?fragment>/.test(sh.fragmentShader)) give(sh); was.call(this, sh); }; }
/* the shadows on the land are those of the clouds above it: one picture of where they stand, moving with the wind, laid over along the light */
GLSL_COMMON = V.GLSL = GLSL_COMMON.replace(/float cloudShade\(vec2 p\)\{[^\n]*\}/, 'uniform sampler2D tSkWx; uniform vec4 uSkWind; float cloudShade(vec2 p){ float c = texture2D(tSkWx, (p + uSkWind.xy) * uSkWind.z).r; return mix(1., 1. - smoothstep(uSkWind.w, uSkWind.w + .2, c), uCloud); }');

/* ---------- things the card paints for itself, once ---------- */
const Q = { cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo: null, mesh: null, sc: null };
function bake(rt, mat, layer) { const r = S.r, was = r.getRenderTarget(), ac = r.autoClear, tm = r.toneMapping; if (!Q.mesh) { Q.geo = new THREE.PlaneGeometry(2, 2); Q.mesh = new THREE.Mesh(Q.geo, mat); Q.mesh.frustumCulled = false; Q.sc = new THREE.Scene(); Q.sc.add(Q.mesh); } Q.mesh.material = mat; r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(rt, layer || 0); r.render(Q.sc, Q.cam); r.setRenderTarget(was); r.autoClear = ac; r.toneMapping = tm; }
SKY.bake = bake;
/* Their programs are long ones: each is asked for at once and made to one side, and the picture is painted when its program is there. */
const JOBS = [];
function bakeSoon(rt, m, go) {
  JOBS.push({ m, go: go || (() => bake(rt, m)), t: performance.now() }); if (!Q.mesh) { Q.geo = new THREE.PlaneGeometry(2, 2); Q.mesh = new THREE.Mesh(Q.geo, m); Q.mesh.frustumCulled = false; Q.sc = new THREE.Scene(); Q.sc.add(Q.mesh); } Q.mesh.material = m;
  const r = S.r, was = r.getRenderTarget(), tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(rt); r.compile(Q.sc, Q.cam); r.setRenderTarget(was); r.toneMapping = tm;
}
/** Paint what can be painted now (one thing, or all that is ready). True when nothing is left: by day the stars and the moon may come later. */
V.skyIn = (all) => { while (JOBS.length) { const j = JOBS[0], p = S.r.properties.get(j.m).currentProgram; if (p && performance.now() - j.t < 60000 && (!p.isReady() || !p.met && V.cardFree && !V.cardFree())) break; JOBS.shift(); j.go(); if (!all) break; } return G.ready && (!JOBS.length || U.uNight.value < .2); };
const paint = (f, u) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: f, uniforms: u || {}, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const flat = (n, o) => { const t = new THREE.WebGLRenderTarget(n, n, Object.assign({ depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o)); t.texture.colorSpace = THREE.NoColorSpace; return t; };
const NOISE = `
uvec3 pcg(uvec3 v){ v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 h3(ivec3 p, int f){ p = ((p % f) + f) % f; return vec3(pcg(uvec3(p) + uvec3(uint(f) * 57u, 11u, 7u)) >> 8u) / 16777216.; }
float grad(vec3 p, int f){ p *= float(f); ivec3 i = ivec3(floor(p)); vec3 u = fract(p), w = u * u * u * (u * (u * 6. - 15.) + 10.); float s = 0.; for (int k = 0; k < 8; k++) { ivec3 o = ivec3(k & 1, (k >> 1) & 1, (k >> 2) & 1); vec3 g = normalize(h3(i + o, f) * 2. - 1.), m = mix(1. - w, w, vec3(o)); s += dot(g, u - vec3(o)) * m.x * m.y * m.z; } return s; }
float cell(vec3 p, int f){ p *= float(f); ivec3 i = ivec3(floor(p)); vec3 u = fract(p); float d = 9.; for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec3 o = ivec3(x, y, z); vec3 q = vec3(o) + h3(i + o, f) - u; d = min(d, dot(q, q)); } return 1. - clamp(sqrt(d), 0., 1.); }
float fgrad(vec3 p, int f){ float s = 0., a = .55; for (int i = 0; i < 5; i++) { s += grad(p, f) * a; f *= 2; a *= .52; } return s; }
float fcell(vec3 p, int f){ return cell(p, f) * .625 + cell(p, f * 2) * .25 + cell(p, f * 4) * .125; }
`;
const TOP = 340, TILE = 1100, NC = 26, TURN = .0011;   // how high the clouds are for their shadows, how far until the shadows come again, how many heaps at most, how fast they go round (a turn in an hour and a half)
const CLOUD = `varying vec2 vUv; ${GLSL_SKYLIB} uniform sampler2D tWx; uniform vec4 uHeap[${NC}]; uniform float uRot, uIce2, uWet, uFine; uniform vec3 uL, uLit, uShade, uEdge;
  float hh(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
  vec3 turn(vec3 d, float a){ float c = cos(a), s = sin(a); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }
  /* one heap: p from its middle, 1 to either side of it; its puffs are laid one over another like cut paper, each with its own light */
  vec4 heap(vec2 p, float sd, vec3 L, float aa){
    float cov = 0., w = .05 + aa, foot = smoothstep(-aa, aa, p.y + .055 + .018 * sin(p.x * 11. + sd)); if (foot < .004) return vec4(0.); vec3 c = uLit;
    for (int j = 0; j < 11; j++) { float a = hh(sd + float(j) * 1.7), b = hh(sd + float(j) * 3.1 + 5.), x, y, r; if (j < 4) { x = (a - .5) * .95; r = .14 + .13 * b; y = .16 + .30 * (1. - abs(x) * 1.5) * hh(sd + float(j) * 7.3); } else { int q = j - 4; float t = (float(q % 2 == 0 ? q / 2 : 6 - q / 2) + .5) / 7. * 2. - 1.; x = t * .80 + (a - .5) * .14; float e = 1. - t * t; r = .13 + .20 * e * (.7 + .6 * b); y = r * .45; }   /* (the top ones first, the outer ones next, the middle in front) */
      vec2 v = p - vec2(x, y); float l = length(v); if (l > r + aa) continue; vec2 bv = v / r; float k = smoothstep(r + aa, r - aa, l), g = dot(vec3(bv, sqrt(max(0., 1. - dot(bv, bv)))), L) * .85 + p.y * .40 - .14; vec3 k3 = mix(uShade, mix(uShade, uLit, .62), smoothstep(.10 - w, .10 + w, g)); k3 = mix(k3, uLit, smoothstep(.36 - w, .36 + w, g));
      if (uFine > .5 && a > .46) { float rr = length(bv), an = atan(bv.y, bv.x) * .1592, q = abs(fract(rr * 1.55 + (a > .73 ? an : -an) + a * 7.) - .5); k3 = mix(k3, mix(uShade, uLit, .42), smoothstep(.12, .07, q / (.35 + rr)) * smoothstep(.10, .22, rr) * smoothstep(.86, .70, rr) * .5); }   /* a curl, drawn with a brush */
      c = mix(c, k3, k); cov = max(cov, k); }
    cov *= foot;
    return vec4(c, cov); }
  void main(){ vec2 q = (vUv - .5) / .497; float r = length(q); if (r >= 1.) { gl_FragColor = vec4(0., 0., 0., 1.); return; } float el = pow(1. - r, 1. / .72) * 1.5707963; vec3 d = vec3(q / max(r, 1e-5) * cos(el), sin(el)).xzy, air = skyAir(d), D = turn(d, uRot), S0 = turn(uL, uRot), C = vec3(0.); float T = 1., mu = max(dot(d, uL), 0.), fw = pow(mu, 8.) * .30 + pow(mu, 60.) * .6;
    /* high up, a few long strokes of the brush */
    if (uWet < .9) { vec2 g = D.xz / (D.y + .22); g = vec2(g.x * .8 + g.y * .6, g.y * .8 - g.x * .6); float a = texture2D(tWx, g * vec2(.060, .42) + .2 + .05 * sin(g.x * 1.3)).b, f = texture2D(tWx, g * .05 + .6).r, k = smoothstep(.60, .70, a) * smoothstep(.45, .60, f) * smoothstep(.08, .30, d.y) * uIce2 * (1. - uWet) * .7; C = mix(air, uLit, .8) * k; T = 1. - k; }
    for (int i = 0; i < ${NC}; i++) { vec4 h = uHeap[i]; if (h.z < .01) continue; float ce = cos(h.y); vec3 c = vec3(ce * sin(h.x), sin(h.y), ce * cos(h.x)); float m = dot(D, c); if (m < cos(h.z * 1.2)) continue; vec3 e1 = normalize(vec3(c.z, 0., -c.x)), e2 = cross(c, e1); vec2 p = vec2(dot(D, e1), dot(D, e2)) / (m * h.z); if (abs(p.x) > 1.1 || p.y < -.12 || p.y > .85) continue;
      vec3 L = normalize(vec3(dot(S0, e1) * .34, max(dot(S0, e2), 0.) * .5, -dot(S0, c) * .4) + vec3(0., .62, .52));   /* (always a little from above: a low sun would cut every puff into a sickle) */  vec4 k = heap(p, h.w, L, .0045 / h.z); if (k.a < .004) continue; k.rgb += uEdge * fw; k.rgb = mix(k.rgb, air, .34 * smoothstep(.22, .02, h.y + p.y * h.z)); C = mix(C, k.rgb, k.a); T *= 1. - k.a; }
    /* rain and snow: one closed ceiling of scalloped rows, one over another */
    if (uWet > .01) { float az = atan(D.x, D.z), y = pow(el, .75) * 5.5, row = 0., f = 0.; for (int i = 0; i < 2; i++) { row = floor(y); f = y + (i == 0 ? 0. : .0); float n = 5. + floor(hh(row + 3.) * 4.), u = az * n * .5 + hh(row) * 6.; y = pow(el, .75) * 5.5 + .42 * (1. - abs(sin(u))) - .2; } row = floor(y); f = y - row; float t = .30 + .34 * hh(row * 1.7 + 2.) + .22 * smoothstep(.10, .0, f) + .10 * f; vec3 c = mix(uShade, uLit, t); float a = uWet * smoothstep(.0, .10, d.y); C = mix(C, c, a); T *= 1. - a; }
    float hz = smoothstep(.0, .025, d.y); C *= hz; T = mix(1., T, hz); gl_FragColor = vec4(C, T); }`;
/** Where every heap stands (it has a life of some minutes: it swells, stays and thins away, and then another comes somewhere else), the same for everybody at the same moment. */
const HEAPS = Array.from({ length: NC }, () => new THREE.Vector4()), fr1 = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
function heaps(T) {
  const A = []; for (let i = 0; i < NC; i++) { const P = 420 + fr1(i + .3) * 360, ph = T / P + i * .618, n = Math.floor(ph) % 9973, f = ph - Math.floor(ph), s = i * 31.7 + n * 7.13, bank = i < 9, on = sstep(-.12, .10, SKY.cover * 1.35 - fr1(i * 5.1 + 2) * .95), env = sstep(0, .14, f) * (1 - sstep(.86, 1, f)) * on; A.push([(i * 2.39996 + fr1(s) * .9) % TAU, bank ? .015 + fr1(s + 1) * .07 : .15 + Math.pow(fr1(s + 1), 1.4) * .62, (bank ? .13 + fr1(s + 2) * .13 : .13 + fr1(s + 2) * .20) * Math.sqrt(env), fr1(s + 3) * 90 + 1]); }
  A.sort((a, b) => a[1] - b[1]).forEach((a, i) => HEAPS[i].set(...a));
}
const G = SKY.gpu = { ready: false };
function makeOnce() {
  JOBS.length = 0; const half = { type: THREE.HalfFloatType };
  // where the clouds stand: r how much there, g how tall they grow, b the high streaks
  G.wx = flat(512, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
  bakeSoon(G.wx, paint(NOISE + `varying vec2 vUv; void main(){ vec3 p = vec3(vUv, .37); float a = fgrad(p, 3) * 1.05 + .5, w = fcell(p, 5), r = clamp(mix(a, a * .55 + w * .62, .6), 0., 1.); r = smoothstep(.16, .92, r); float g = clamp(fgrad(p + .3, 4) * 1.4 + .5, 0., 1.); vec3 q = p + .06 * vec3(grad(p, 7), grad(p + .5, 7), 0.); float b = clamp(fgrad(q, 9) * 1.5 + .5, 0., 1.); gl_FragColor = vec4(r, g, b, 1.); }`)); U.tSkWx.value = G.wx.texture;
  cloudsSoon();
  // the Milky Way, and (in 88c) bright stars and lines: the whole of the sky you can ever see from here, laid flat round the pole
  G.milk = flat(1536, half); bakeSoon(G.milk, paint(NOISE + `varying vec2 vUv; const float RP = 3.14159265;
    float nz(vec3 p, int o){ float s = 0., a = .5; p = p * .5 + .5; int f = 3; for (int i = 0; i < 7; i++) { if (i >= o) break; s += grad(p * .7, f) * a; f *= 2; a *= .56; } return s; }
    void main(){ vec2 q = (vUv - .5) * 2.; float r = length(q); if (r > 1.) { gl_FragColor = vec4(0.); return; } float th = r / .4092556 * .5 * 2.; th = r / .4092556; vec2 e = q / max(r, 1e-5); vec3 d = vec3(e * sin(th), cos(th));
      vec3 gp = normalize(vec3(-.8677, -.1981, .4560)), gc = normalize(vec3(-.0549, -.8734, -.4838)); float b = asin(clamp(dot(d, gp), -1., 1.)), l = atan(dot(d, cross(gp, gc)), dot(d, gc));
      b += nz(d + 3., 3) * .16; float core = exp(-l * l * .55), cyg = exp(-pow(l - 1.35, 2.) * 1.6), w = .115 + .10 * core + .04 * cyg; float band = exp(-b * b / (w * w)), wide = exp(-b * b / (w * w * 7.)); float n1 = nz(d, 7), n2 = nz(d * 1.9 + 5., 7);
      float b2 = b + nz(d * 1.3 + 4., 6) * .20, lane = exp(-b2 * b2 / .0007) * (core + cyg * .9 + .35), fil = pow(clamp(1. - abs(nz(d * 2.1 + 9., 7)) * 5.5, 0., 1.), 1.6), f2 = clamp(.5 + nz(d * 3.4 + 1., 6) * 2.4, 0., 1.); float dust = clamp(lane * 1.15 * (.35 + fil * .5 + f2 * .6) + fil * f2 * .7 * band, 0., 1.); float a = band * (.55 + 1.05 * core + .6 * cyg) * clamp(.85 + n1 * 5.5, .12, 2.4) + wide * .16; a = max(a, 0.) * (1. - dust * .88); float gr = smoothstep(.10, .62, n2 + .25) * band * .4;
      vec3 c = mix(vec3(.55, .68, 1.), vec3(1., .82, .62), clamp(core * .85 + band * .12 - .1, 0., 1.)) * (a + gr) * (1. - .55 * core); c += vec3(.85, .30, .38) * smoothstep(.30, .55, nz(d * 3.1 + 2., 4) + .12) * band * .16 * (1. - dust); gl_FragColor = vec4(c, dust * band); }`));
  // the moon: its dark seas, its rays and its holes, as a flat round face; alpha = how high the ground stands
  G.moon = flat(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); bakeSoon(G.moon, paint(NOISE + `varying vec2 vUv;
    float fb(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += grad(fract(p), 4) * a; p = p * 2.03 + .13; a *= .52; } return s; }
    vec4 holes(vec3 n, float f, float dn, float sd){ vec3 g = n * f + sd; ivec3 c = ivec3(floor(g)); vec4 o = vec4(0.); for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec3 i = c + ivec3(x, y, z); vec3 h = h3(i + 512, 1024), k = h3(i + 700, 1024); if (k.x > dn) continue; vec3 q = vec3(i) + .2 + h * .6; float R = mix(.16, .46, k.y * k.y), e = length(g - q) / R; if (e > 2.4) continue; float w = smoothstep(1., .55, e), rim = exp(-pow((e - 1.) * 5., 2.)), pk = exp(-e * e * 60.) * step(.6, k.z); o.x += (rim * .55 - w * .9 + pk * .5) * R / f * 9.; o.y += rim * .5 * k.z + exp(-max(e - 1., 0.) * 2.6) * step(1., e) * k.z * .5 - w * .12; } return o; }
    void main(){ vec2 q = (vUv - .5) * 2.04; float r2 = dot(q, q); vec3 n = vec3(q, sqrt(max(0., 1. - r2))); float sea = 0.; vec4 M[9]; M[0] = vec4(-.38, .46, .36, 1.); M[1] = vec4(.16, .44, .22, 1.); M[2] = vec4(.36, .20, .22, 1.); M[3] = vec4(.60, .28, .14, 1.); M[4] = vec4(.52, -.04, .20, .9); M[5] = vec4(-.62, .10, .36, .95); M[6] = vec4(-.22, -.30, .22, .8); M[7] = vec4(-.48, -.36, .15, .9); M[8] = vec4(.36, -.22, .13, .8); float wb = fb(n * .5 + .31) * .55; for (int i = 0; i < 9; i++) sea = max(sea, smoothstep(1.18, .72, length(q - M[i].xy) / M[i].z * (1. + fb(n * .8 + float(i) * .17) * .9) + wb * 1.5) * M[i].w);
      vec4 a = holes(n, 3.2, .42, 7.), b = holes(n, 7., .55, 21.), c = holes(n, 15., .6, 43.), e = holes(n, 34., .6, 5.); float quiet = 1. - sea * .75; float hgt = a.x * quiet + b.x * quiet * .9 + c.x * mix(.9, .5, sea) + e.x * .8 + fb(n * 1.7) * .05; float al = .60 + fb(n * .9 + .2) * .20 - sea * .33 + (a.y * .20 + b.y * .16) * quiet + c.y * .10 + e.y * .07;
      vec2 ty = vec2(-.10, -.70), cp = vec2(-.33, .16); for (int i = 0; i < 2; i++) { vec2 v = q - (i == 0 ? ty : cp); float rr = length(v), an = atan(v.y, v.x); float ray = pow(max(0., .5 + .5 * sin(an * 7. + sin(an * 3.) * 2.4)), 5.) + .7 * pow(max(0., .5 + .5 * sin(an * 13. + 1.)), 9.); al += ray * exp(-rr * (i == 0 ? 1.7 : 5.)) * (i == 0 ? .24 : .15) * smoothstep(.03, .09, rr) + smoothstep(.10, .03, rr) * .18; hgt += (exp(-pow((rr - .055) * 60., 2.)) * .05 - smoothstep(.05, .035, rr) * .05); }
      vec3 col = mix(vec3(1., .965, .90), vec3(.84, .88, .96), sea * .8) * clamp(al, .08, 1.2); gl_FragColor = vec4(col, hgt); }`)); U.tMoon.value = G.moon.texture;
  G.star = flat(1024, half); U.tSkStars.value = G.star.texture; G.starDirty = true;
}
function cloudsSoon() {
  G.cl = paint(CLOUD, Object.assign({ tWx: { value: G.wx.texture }, uHeap: { value: HEAPS }, uRot: { value: 0 }, uIce2: { value: .6 }, uWet: { value: 0 }, uFine: { value: 1 }, uL: { value: V3(0, 1, 0) }, uLit: { value: C3('#fff') }, uShade: { value: C3('#89a') }, uEdge: { value: C3('#000') } }, U));
  cloudSize(); bakeSoon(G.cs[0], G.cl, () => { G.ready = true; tiles(DIV * DIV, SKY.clock.T); });
}
function cloudSize() { const n = { low: 640, medium: 1024, high: 1536, ultra: 2048 }[GFX.at] || 1024; if (G.cn === n) return; if (G.cs) for (const c of G.cs) c.dispose(); G.cn = n; G.cs = [0, 1, 2].map(() => { const t = flat(n, { type: THREE.HalfFloatType }); t.scissorTest = true; return t; }); G.at = 0; G.full = 0; G.born = [0, 0, 0]; G.cur = 0; }
/* One picture of the clouds is always being made, a few squares a frame, while the two before it are shown, one going over into the other, each moved along with the wind since it was made. */
const DIV = 8, wind = new THREE.Vector2(2.3, .9), _o = new THREE.Vector2();
function cloudOff(T, out) { return out.set(-wind.x * T, -wind.y * T); }
function cloudUniforms(T) { const u = G.cl.uniforms; heaps(T); u.uRot.value = T * TURN % TAU; u.uIce2.value = lerp(.62, .22, SKY.night || 0); u.uWet.value = SKY.wet; u.uL.value.copy(SKY.lightUp); u.uLit.value.copy(SKY.cLit); u.uShade.value.copy(SKY.cShade); u.uEdge.value.copy(SKY.cEdge); u.uFine.value = GFX.at === 'low' ? 0 : 1; }
function tiles(n, T) {
  const s = G.cn / DIV; while (n-- > 0) { if (G.at === 0) { cloudUniforms(T); G.born[G.cur] = T; } const k = G.at, rt = G.cs[G.cur]; rt.scissor.set((k % DIV) * s, Math.floor(k / DIV) * s, s, s); bake(rt, G.cl); if (++G.at >= DIV * DIV) { G.at = 0; G.full++; G.b = G.cur; G.a = (G.cur + 2) % 3; if (G.full === 1) G.a = G.b; G.cur = (G.cur + 1) % 3; G.done = V.t; U.tSkA.value = G.cs[G.a].texture; U.tSkB.value = G.cs[G.b].texture; } }
}
SKY.tiles = tiles;

/* ---------- the dome ---------- */
function domeMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: Object.assign({ tMilk: { value: G.milk.texture }, uMilk: { value: 0 }, uDisc: { value: 1 }, uLens: { value: 1 } }, U), vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; ${GLSL_COMMON} ${V.GLSL_SKY_ALL} uniform sampler2D tMilk, tMoon; uniform vec4 uMoon; uniform vec3 uSkTrue, uSkPole; uniform float uMilk, uDisc, uSkAurora, uLens;
    vec4 textureLod0(vec2 p){ return textureLod(tNoise, p, 0.); }
    vec3 aurora(vec3 d){ if (d.y < .03) return vec3(0.); vec3 s = vec3(0.); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 18; i++) { float f = (float(i) + j) / 18., h = 1. + f * f * 1.5; vec2 p = d.xz / (d.y + .16) * h * .55; p.y += .55; float w = textureLod0(p * vec2(.05, .03) + uTime * .0021).b - .5, v = textureLod0(p.yx * vec2(.07, .04) - uTime * .0014).b - .5; float x = p.y * 1.25 + w * 2.6 + v * 1.2; float c = pow(max(0., 1. - abs(fract(x * .5) - .5) * 5.), 3.) , r = .35 + .9 * textureLod0(vec2(p.x * .55 + w * .8, .3 + uTime * .006)).r * textureLod0(vec2(p.x * .09, uTime * .004)).b * 2.; vec3 k = mix(vec3(.10, .95, .48), vec3(.42, .22, .95), smoothstep(.18, .85, f)); s += c * r * k * exp(-f * 2.4) * (f < .08 ? f * 12. : 1.); } return s * .115 * smoothstep(.03, .22, d.y); }
    void main(){ vec3 d = normalize(vD); vec3 c = skyAir(d);
      if (uMilk > .004) { vec4 m = texture2D(tMilk, skStarUv(d)); vec3 g = m.rgb * (.76 + .48 * n1(skStarUv(d) * 9.)); c = c * (1. - m.a * .35 * uMilk) + g * uMilk * .15 * smoothstep(.05, .62, d.y); }
      if (uSkAurora > .004) c += aurora(d) * uSkAurora;
      float cm = dot(d, uSkMoon), cr = cos(uMoon.x); if (cm > cr) { vec3 e1 = normalize(cross(uSkPole, uSkMoon)), e2 = cross(uSkMoon, e1); vec2 q = vec2(-dot(d, e1), dot(d, e2)) / sin(uMoon.x); float rr = dot(q, q), nz = sqrt(max(0., 1. - rr)); vec2 uv = q / 2.04 + .5; vec4 t = texture2D(tMoon, uv); float px = 1.6 / 1024.; float hx = texture2D(tMoon, uv + vec2(px, 0.)).a - texture2D(tMoon, uv - vec2(px, 0.)).a, hy = texture2D(tMoon, uv + vec2(0., px)).a - texture2D(tMoon, uv - vec2(0., px)).a; vec2 b = vec2(hx, hy) * 5.5; vec3 n = normalize(-e1 * (q.x - b.x) + e2 * (q.y - b.y) - uSkMoon * nz), n0 = -e1 * q.x + e2 * q.y - uSkMoon * nz; float l = dot(n, uSkTrue), l0 = dot(n0, uSkTrue), li = smoothstep(-.02, .22, l) * smoothstep(-.10, .08, l0) * (.72 + .28 * sqrt(max(l0, 0.)));
        float ed = smoothstep(1., 1. - max(.012, fwidth(rr) * 1.4), rr); vec3 lit = t.rgb * mix(vec3(1.), uSkMoonCol / max(max(uSkMoonCol.r, max(uSkMoonCol.g, uSkMoonCol.b)), 1e-3), uMoon.z); c = mix(mix(c, c * .55 + vec3(.010, .013, .022) * t.rgb, uNight), c, 1. - ed * uMoon.w) + lit * li * ed * uMoon.w * mix(.42, uMoon.y, uNight); }
      /* the sun: one clean round light and a thin ring about it */
      float cs = dot(d, uSkSun), sa = acos(clamp(cs, -1., 1.)), fs = fwidth(sa) + .0006, su = smoothstep(.031 + fs, .031 - fs, sa) * uDisc; c = mix(c, uSkGlow * 5. + vec3(1.2, 1.1, .8), su) + uSkGlow * uDisc * (.20 * smoothstep(.054 + fs, .054 - fs, sa) + .10 * smoothstep(.086 + fs, .086 - fs, sa));
      vec4 k = skyClouds(d); if (k.a < .999) { float a2 = smoothstep(.22, .78, k.a); k = vec4(k.rgb * min((1. - a2) / max(1. - k.a, .02), 1.6), a2); } c = c * k.a + k.rgb; gl_FragColor = vec4(c, 1.); }` });
}
/* ---------- the stars: points whose size and colour are their own; low ones flicker, high ones hardly ---------- */
function starMesh() {
  const D = typeof gardenSkyStars === 'function' ? gardenSkyStars() : null, R = rng('faint'), P = [], A = [], put = (ra, dec, mag, ci) => { const c = Math.cos(dec); P.push(c * Math.cos(ra), c * Math.sin(ra), Math.sin(dec)); A.push(mag, ci, R(), 0); }; if (D) for (const s of D) put(s[0] * RAD, s[1] * RAD, s[2], s[3]); SKY.nBright = P.length / 3;
  const gp = V3(-.8677, -.1981, .4560); for (let i = 0; i < 9500;) { const z = R() * 2 - 1, a = R() * TAU, c = Math.sqrt(1 - z * z), x = c * Math.cos(a), y = c * Math.sin(a), b = Math.abs(x * gp.x + y * gp.y + z * gp.z); if (R() > .22 + .78 * Math.exp(-b * b * 18)) continue; if (z < -.72) continue; P.push(x, y, z); A.push(5.1 + Math.pow(R(), .55) * 2.3, R() < .12 ? R() * .3 + .7 : .1 + R() * .5, R(), 1); i++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 4)); const u = { uZoom: { value: 1 }, uPx: { value: 1 }, uTw: { value: 1 }, uHalf: { value: 1 }, uLim: { value: 6.6 }, uSoft: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, fog: false, blending: THREE.AdditiveBlending, uniforms: Object.assign(u, U), vertexShader: `attribute vec4 aS; ${V.GLSL_SKY_ALL} uniform mat3 uSky; uniform float uTime, uZoom, uPx, uTw, uLim, uSoft; uniform vec4 uMoon; varying vec3 vC; varying float vX, vF;
      vec3 hue(float t){ return t < .3 ? mix(vec3(.62,.75,1.), vec3(.82,.90,1.), t / .3) : t < .55 ? mix(vec3(.82,.90,1.), vec3(1.,.98,.92), (t - .3) / .25) : t < .8 ? mix(vec3(1.,.98,.92), vec3(1.,.80,.52), (t - .55) / .25) : mix(vec3(1.,.80,.52), vec3(1.,.50,.32), (t - .8) / .2); }
      void main(){ vec3 d = uSky * position; float al = d.y; if (al < -.01 || dot(d, uSkMoon) > cos(uMoon.x * 1.02) || aS.x > uLim) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
        float ex = .32 / max(al + .06, .06) - .3, mag = aS.x + ex * .42, br = pow(2.512, 2.2 - mag); float s = (1.5 + 3.5 * pow(br, .42)) * uPx * uZoom, k = min(1., br * 3.2 + .20); if (s < 1.5) { k *= s * s / 2.25; s = 1.5; }
        float low = mix(.10, .55, exp(-max(al, 0.) * 5.)), w = 3.1 + aS.z * 6., tw = sin(uTime * w + aS.z * 91.) * sin(uTime * (w * .63 + 1.7) + aS.z * 37.); float f = 1. + uTw * low * tw * 1.5; vec3 c = hue(aS.y); c += uTw * low * .5 * vec3(sin(uTime * w * 1.7 + aS.z * 50.), 0., sin(uTime * w * 1.9 + aS.z * 20.)) * step(aS.x, 3.5);
        vec4 cl = skyClouds(d); float vis = cl.a * cl.a * smoothstep(.0, .12, al) * uSkStar * smoothstep(uLim, uLim - 1.2, aS.x); vC = max(c, 0.) * k * f * vis * (1.05 + 1.6 * smoothstep(3., 0., mag)) * mix(1., .34, uSoft); vX = smoothstep(2.0, .6, mag); vF = 1. / s; gl_PointSize = s * (vX > .01 ? 3.4 : 1.9) * (1. + uSoft * 2.); vX = vX * 1.; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.); gl_Position = p.xyww; gl_Position.z *= .999999; }`,
    fragmentShader: `varying vec3 vC; varying float vX, vF; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = length(q); if (r > 1.) discard; float big = step(.01, vX), w = mix(1.9, 3.4, big); r *= w; float a = exp(-r * r * 1.9) * 1.25 + exp(-r * 2.1) * .16 * big; if (big > .5) { vec2 c = abs(q) * w; a += vX * .34 * (exp(-c.x * 9.) * exp(-c.y * 1.5) + exp(-c.y * 9.) * exp(-c.x * 1.5)); } a *= 1. - smoothstep(.75, 1., length(q)); gl_FragColor = vec4(vC * a, 1.); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = -20; return p;
}
/* ---------- falling stars and the comet: long soft cards laid along the sky ---------- */
const FALL = SKY.fall = Array.from({ length: 5 }, () => ({ t: 9, d: 1, a: V3(0, 1, 0), b: V3(0, 1, 0), k: 0, big: 0 }));
function fallMesh() {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new THREE.InstancedBufferAttribute(new Float32Array(24), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(24), 4); g.setAttribute('iA', A); g.setAttribute('iB', B); g.instanceCount = 6;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 iA, iB; ${V.GLSL_SKY_ALL} varying vec2 vQ; varying float vK, vT; void main(){ vec3 d = normalize(mix(iA.xyz, iB.xyz, position.x)), s = normalize(cross(iB.xyz - iA.xyz, d)); vT = iB.w; float w = vT > .5 ? mix(.004, .034, position.x) : .0042 * iA.w; vQ = position.xy; vK = vT > .5 ? iA.w : 1.; vK *= skyClouds(d).a * uSkStar * smoothstep(.0, .1, d.y); if (iA.w <= 0.) vK = 0.; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d + s * position.y * w, 1.); gl_Position = p.xyww; gl_Position.z *= .999998; }`,
    fragmentShader: `varying vec2 vQ; varying float vK, vT; void main(){ float x = vQ.x, y = abs(vQ.y); vec3 c; if (vT > .5) { float h = exp(-(x * x * 900. + y * y * 9.)) * 2.6; float tail = exp(-x * 3.2) * exp(-y * y * 5.) * smoothstep(0., .02, x) * .55, ion = exp(-pow((vQ.y - .35) * 6., 2.)) * exp(-x * 2.4) * .22; c = vec3(1., .96, .86) * h + vec3(.95, .92, .82) * tail + vec3(.45, .68, 1.) * ion; } else { float a = pow(x, 2.6) * exp(-y * y * 7. / max(x, .08)); c = mix(vec3(.55, .8, 1.), vec3(1., .98, .9), x) * a * 2.4 + vec3(1.) * exp(-(pow((1. - x) * 40., 2.) + y * y * 5.)) * 2.4; } gl_FragColor = vec4(c * vK, 1.); }` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = -18; q.userData = { A, B }; return q;
}
const _t1 = V3(), _t2 = V3(), _t3 = V3();
/** A falling star somewhere in what you see. o: { az, alt } in radians to say where, big: a bright slow one. The same call on two computers gives two different ones unless seed is given. */
SKY.meteor = function (o) { o = o || {}; const f = FALL.find(q => q.t >= q.d); if (!f || !S.camera) return null; const R = o.seed != null ? rng('met' + o.seed) : Math.random; let az = o.az, alt = o.alt; if (az == null) { S.camera.getWorldDirection(_t1); const a0 = Math.atan2(_t1.x, -_t1.z), e0 = Math.asin(clamp(_t1.y, -1, 1)), w = S.camera.fov * RAD; az = a0 + (R() - .5) * w * 1.1 / Math.max(.3, Math.cos(Math.min(e0, 1.3))); alt = clamp(e0 + (R() - .1) * w * .5, .3, 1.45); }
  const len = (o.big ? .5 : .2 + R() * .22), an = -.6 - R() * .9, si = R() < .5 ? -1 : 1; f.a.set(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)); _t2.set(0, 1, 0).cross(f.a).normalize(); _t3.copy(f.a).cross(_t2).normalize(); f.b.copy(f.a).addScaledVector(_t2, Math.cos(an) * si * len).addScaledVector(_t3, Math.sin(an) * len * .8).normalize(); f.t = 0; f.d = o.big ? 1.5 : .55 + R() * .5; f.k = o.big ? 1.7 : .6 + R() * .5; return f; };

/* ---------- where everything stands now ---------- */
const LAT = 45 * RAD, sl = Math.sin(LAT), cl = Math.cos(LAT);
/** Stars to the world, for a sidereal hour (0..24): x east, y up, z south. */
function skyMatrix(lst, m) { const a = lst * 15 * RAD, c = Math.cos(a), s = Math.sin(a); /* east = (-s, c, 0), up = (cl c, cl s, sl), south = (sl c, sl s, -cl) in the stars' own axes */ return m.set(-s, c, 0, cl * c, cl * s, sl, sl * c, sl * s, -cl); }
SKY.lst = 0; SKY.toWorld = (ra, dec, out) => { const c = Math.cos(dec); return out.set(c * Math.cos(ra), c * Math.sin(ra), Math.sin(dec)).applyMatrix3(U.uSky.value); };
/** A direction in the world -> the stars' own axes. */
SKY.toStars = (d, out) => out.copy(d).applyMatrix3(U.uSkyT.value);
const clockNow = () => { let c = null; try { c = typeof gardenSkyClock === 'function' ? gardenSkyClock() : null; } catch (e) { c = null; } return c || { n: 100, hour: 12, age: 14, T: V.t || 0, south: false, aurora: 0, comet: 0, shower: 0, tint: null, cover: .4 }; };
SKY.lightUp = V3(0, 1, 0); SKY.cLit = C3('#fff'); SKY.cShade = C3('#99a'); SKY.cEdge = C3('#000'); SKY.cMoon = C3('#dfe6ff');
const lum = (c) => c.r * .25 + c.g * .6 + c.b * .15, grey = (c, l, t) => c.lerp(cA2.setRGB(l * .90, l * .985, l * 1.10), t), NDEF = V3(-.32, .82, .47).normalize(), _d = V3(), _n = V3(), _m = V3();
/** Called at the end of V.setLight: the sun, the moon, the light they give, and the colours of the air. */
V.skyLight = function (q, hour) {
  const K = SKY.clock = clockNow(), h = q.h, ov = V.hour != null; let H = ov ? hour : K.hour; H += SKY.fast; const n = (SKY.dev && SKY.dev.n != null ? SKY.dev.n : K.n) + (H - 12) / 24, lst = ((H + 12 + n * 24 / 365.2422 + (K.south ? 12 : 0)) % 24 + 24) % 24; SKY.lst = lst; SKY.n = n; skyMatrix(lst, U.uSky.value); U.uSkyT.value.copy(U.uSky.value).transpose(); U.uSkPole.value.set(0, sl, -cl);
  // the sun: the vale's own easy arc, so its days are as long as its light says
  const day = h >= 6 && h <= 19, a = day ? (h - 6) / 13 * Math.PI : Math.PI + ((h > 12 ? h - 19 : h + 5) / 11) * Math.PI, sa = Math.sin(a), sun = SKY.sun.dir.set(Math.cos(a) * .92, sa * (day ? .9 : .75), day ? .40 : .40 - .8 * -sa).normalize(); SKY.sun.up = sstep(-.03, .05, sun.y);
  // the moon: the real one's age, so a full one comes up as the sun goes down
  const ra = (n / 365.2422 * 24 + 24 * K.age / 29.530588853 + (K.south ? 12 : 0)) * 15 * RAD, dec = 20 * RAD * Math.sin(ra), moon = SKY.moon.dir; SKY.toWorld(ra, dec, moon); SKY.moon.age = K.age; SKY.moon.k = (1 - Math.cos(TAU * K.age / 29.530588853)) / 2; SKY.moon.up = sstep(-.02, .06, moon.y);
  { const rs = (n / 365.2422 * 24 + (K.south ? 12 : 0)) * 15 * RAD; SKY.toWorld(rs, 0, SKY.real); const el = TAU * K.age / 29.530588853; _d.copy(U.uSkPole.value).cross(moon).normalize(); /* toward the sun along the sky: west of a waning moon's left, by the moon's own angle */ U.uSkTrue.value.copy(moon).multiplyScalar(-Math.cos(Math.PI - el) * 1).addScaledVector(_d, Math.sin(el) * -1).normalize(); }
  const dv = SKY.dev || 0, w0 = dv.wet != null ? dv.wet : S.gloom ? 1 : 0, sn = dv.snow != null ? dv.snow : V.weather === 'snow' ? 1 : 0, dt = SKY.first ? Math.min(.1, V.dt || .016) : 9; SKY.first = 1; const ease = (v, to, r) => v + (to - v) * (1 - Math.exp(-dt * r)); SKY.wet = ease(SKY.wet, Math.max(w0, sn), .5); SKY.snow = ease(SKY.snow, sn, .5); const night = q.night; SKY.cover = ease(SKY.cover, lerp(SKY.coverWant != null ? SKY.coverWant : K.cover, .9, SKY.wet) - (SKY.coverWant != null ? 0 : night * .14 * (1 - SKY.wet)), .4);
  // the light on the land: from the sun, never too flat; at night from the moon if it is up
  const nk = h > 12 ? sstep(19.5, 20.9, h) : 1 - sstep(4.4, 5.7, h), mk = sstep(-.02, .22, moon.y) * sstep(.04, .3, SKY.moon.k); _n.copy(sun); _n.y = Math.sqrt(Math.max(sun.y, 0) ** 2 + .075); _n.normalize(); _m.copy(moon); _m.y = Math.max(_m.y, .5); _m.normalize(); _d.copy(NDEF).lerp(_m, mk * .999).normalize(); const dir = U.uSunDir.value.copy(_n).lerp(_d, nk); if (dir.lengthSq() < .01) dir.copy(NDEF); if (dir.y < .28) dir.y = .28; dir.normalize();
  if (q.night > .02) S.sun.intensity *= lerp(1, .82 + .42 * mk * SKY.moon.k, q.night);
  // the colours of the air, and what the weather does to them
  const C = airAt(h), W = SKY.wet, l = lum(C.mid) * lerp(.74, 1.02, SKY.snow) + .004; for (const [k, m, t] of [['zen', .70, .93], ['mid', .90, .94], ['hor', 1.08, .90], ['anti', 1.06, .92], ['lit', 1.35, .9], ['shade', .62, .8]]) grey(C[k], l * m, W * t);
  U.uSkZen.value.copy(C.zen); U.uSkMid.value.copy(C.mid); U.uSkHor.value.copy(C.hor); U.uSkAnti.value.copy(C.anti); U.uSkGlow.value.copy(C.glow).multiplyScalar(C.gk * (1 - .93 * W) * (h > 5 && h < 20.6 ? 1 : .0) * sstep(-.42, -.05, sun.y)); U.uSkSun.value.copy(sun);
  const mb = SKY.moon.up * night * (1 - .96 * W) * (.12 + .88 * SKY.moon.k); SKY.cMoon.set('#cfdcff'); if (K.tint) SKY.cMoon.lerp(cA2.set(K.tint), .7); U.uSkMoon.value.copy(moon); U.uSkMoonCol.value.copy(SKY.cMoon).multiplyScalar(mb * .34); U.uMoon.value.set(.027, 2.6, K.tint ? .7 : 0, SKY.moon.up * (1 - .98 * W)); U.uSkStar.value = sstep(.55, .98, night) * (1 - .97 * W) * (SKY.eyes || 1);
  SKY.lightUp.copy(night > .5 ? _d : sun); if (SKY.lightUp.y < .05) SKY.lightUp.y = .05; SKY.lightUp.normalize(); SKY.cLit.copy(C.lit).multiplyScalar(lerp(1.12, .20 + .55 * mk * SKY.moon.k, night)); SKY.cShade.copy(C.shade).multiplyScalar(lerp(.80, .62, night)); SKY.cEdge.copy(C.glow).multiplyScalar(C.gk * 1.7 * (1 - night) * (1 - W)); if (night > .5) SKY.cEdge.copy(SKY.cMoon).multiplyScalar(.55 * mb);
  U.uCloud.value = (1 - W * .9) * .9; const cs = 1 - SKY.cover, wx = U.uSkWind.value; cloudOff(K.T, _o); const sh = TOP + 20, ly = Math.max(dir.y, .3); wx.set(((_o.x - (L0 + LS / 2) + dir.x / ly * sh) % TILE), ((_o.y - (L0 + LS / 2) * ZS + dir.z / ly * sh) % TILE), 1 / TILE, clamp(cs + .02, 0, .98));
  S.scene.fog.color.copy(C.hor); squeezed(S.scene.background.copy(C.hor)); (SKY.mark || (SKY.mark = C3('#000'))).copy(S.scene.fog.color); SKY.night = night; U.uSkAurora.value = ease(U.uSkAurora.value, K.aurora && night > .5 ? 1 - W : 0, .5);
  U.uSkOrb.value.copy(night > .5 ? moon : sun); U.uSkOrbCol.value.copy(night > .5 ? U.uSkMoonCol.value : U.uSkGlow.value);
  if (SKY.onLight) SKY.onLight(q, night, W);
};
/** Is any of the sky in the picture? (the top edge of the lens, a little under level because far hills stand up into it) */
SKY.top = () => { const c = S.camera, e = c.matrixWorld.elements, up = Math.asin(clamp(-e[9], -1, 1)); return up + Math.atan(Math.tan(c.fov * RAD / 2) * Math.hypot(1, c.aspect * Math.max(0, Math.sin(Math.abs(Math.asin(clamp(-e[9], -1, 1))))))); };
SKY.want = () => SKY.seen;

/* ---------- before every picture ---------- */
const HOME = { sc: null };
function before() {
  const F = S.scene.fog, plain = S.scene !== HOME.sc || V.underground || !SKY.mark || !F || Math.abs(F.color.r - SKY.mark.r) + Math.abs(F.color.g - SKY.mark.g) + Math.abs(F.color.b - SKY.mark.b) > 1e-4; U.uSkFog.value.w = plain ? 1 : 0; if (S.scene !== HOME.sc || !G.ready) return;
  const top = SKY.top(), on = !V.underground && !plain && top > -.055; SKY.seen = on; const c = S.camera, W = SKY.wet, hz = SKY.haze || 0;
  // how thick the air is: a clear day shows the far hills, rain and snow close in, dawn is milky
  U.uSkFog.value.x = lerp(.0021, lerp(.0062, .0100, SKY.snow), W) * (1 + hz) * (1 + .25 * (SKY.night || 0)); U.uSkFog.value.y = lerp(.017, .007, W) * (1 + (SKY.low || 0));   /* (a morning fog lies in the valleys, and a peak looks out over it) */ U.uSkFog.value.z = 24 - (SKY.near || 0);
  if (!plain) { const down = -(top - .02), hgt = Math.max(1, c.position.y + 4), reach = down > .02 ? hgt / Math.tan(down) * 1.25 : 1e4; F.far = clamp(reach, F.far, W > .7 ? 260 : 460); }
  for (const f of SKY.frames) f(on, top);
  D.dome.visible = on; D.stars.visible = on && U.uSkStar.value > .01; D.fall.visible = D.stars.visible && D.live; if (!on) return;
  const K = SKY.clock, span = Math.max(.3, V.t - (G.done || 0)), per = G.per || 1.1; if (G.lastDone !== G.done) { if (G.lastDone) G.per = clamp(G.done - G.lastDone, .1, 3); G.lastDone = G.done; } U.uSkMix.value.x = G.a === G.b ? 1 : clamp(span / per, 0, 1); for (const [i, k] of [[0, G.a], [2, G.b]]) { U.uSkDrift.value.setComponent(i, (K.T - G.born[k]) * TURN); }
  const dm = D.dome.material.uniforms, mw = U.uSkStar.value * (1 - .45 * SKY.moon.k * SKY.moon.up); dm.uMilk.value = mw; U.uMoon.value.y = lerp(.5, 1.7, sstep(4, 40, c.fov)); dm.uDisc.value = sstep(-.03, .0, SKY.sun.dir.y) * (1 - SKY.wet);
  const u = D.stars.material.uniforms, tn = Math.tan(c.fov * RAD / 2); u.uPx.value = Math.max(.72, U.uRes ? U.uRes.value.y / 1000 : 1); u.uZoom.value = clamp(Math.pow(.32 / tn, .32), .8, 2.6); u.uTw.value = SKY.calm() ? 0 : 1; u.uLim.value = clamp(7. + (.45 - tn) * 1.6, 6.7, 7.6) - .4 * SKY.moon.k * SKY.moon.up + (GFX.at === 'low' ? -.5 : 0); u.uSoft.value = SKY.blur || 0;
}
/* The clouds' share of the work, inside the frame the card's clock measures. One small square a frame; a whole new sky at once only when the last one is long out of date (you look up for the first time in a while). */
V.skyWork = function () {
  if (JOBS.length) V.skyIn();
  if (!SKY.seen || !G.ready) return; cloudSize(); const T = SKY.clock.T; if (!G.full) { G.at = 0; tiles(DIV * DIV, T); G.owe = 0; return; } const old = Math.abs(T - G.born[G.b]) > 9 || SKY.hurry > V.t; if (old && !G.old) { G.at = 0; } G.old = old; const f0 = G.full;
  if (old || SKY.turn) tiles(old ? 16 : 4, T); else { G.owe = Math.min(2, (G.owe || 0) + (V.dt || .016) * 60); while (G.owe >= 1) { G.owe--; tiles(1, T); } } if (old && G.full !== f0) { G.a = G.b; U.tSkA.value = U.tSkB.value; }
};
SKY.calm = () => { try { return !!(V.calm && V.calm()) || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off'; } catch (e) { return false; } };
const D = SKY.D = {};
function fallFrame(dt) { const A = D.fall.userData.A, B = D.fall.userData.B; let live = 0; FALL.forEach((f, i) => { if (f.t < f.d) f.t += dt; const k = f.t / f.d; if (k >= 1) { A.setW(i, 0); return; } live = 1; const h = Math.min(1, k * 1.25), t = Math.max(0, h - .55 * Math.sin(Math.min(1, k * 1.6) * Math.PI * .5)); _t1.copy(f.a).lerp(f.b, t).normalize(); _t2.copy(f.a).lerp(f.b, h + .001).normalize(); A.setXYZW(i, _t1.x, _t1.y, _t1.z, f.k * (1 - sstep(.65, 1, k))); B.setXYZW(i, _t2.x, _t2.y, _t2.z, 0); });
  const c = SKY.clock && SKY.clock.comet || 0; if (c > .01 && SKY.night > .4) { live = 1; SKY.toWorld((SKY.clock.cra || 120) * RAD, 52 * RAD, _t1); _t2.copy(_t1).addScaledVector(_t3.copy(SKY.real).negate(), .32 + .2 * c); _t2.normalize(); A.setXYZW(5, _t1.x, _t1.y, _t1.z, c * .9 + .2); B.setXYZW(5, _t2.x, _t2.y, _t2.z, 1); SKY.comet = _t1.clone(); } else A.setW(5, 0); A.needsUpdate = B.needsUpdate = true; D.live = !!live; }
V.parts.push({ name: 'sky', build(S1) {
  G.ready = false; G.cn = 0; Q.mesh = null; HOME.sc = S1.scene; S1.camera.far = 1700; S1.camera.updateProjectionMatrix(); makeOnce(); V.setLight(V.hour == null ? 13 : V.hour, 0);
  D.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), domeMat()); D.dome.frustumCulled = false; D.dome.renderOrder = 1000; D.stars = starMesh(); D.fall = fallMesh(); for (const o of [D.dome, D.stars, D.fall]) { o.raycast = () => {}; o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; S1.scene.add(o); }
  U.tSkA.value = G.cs[0].texture; U.tSkB.value = G.cs[0].texture; G.a = G.b = 0;
}, frame(dt) { fallFrame(dt); const K = SKY.clock; if (SKY.night > .6) { const n = Math.floor(gardenSeconds() / 3); if (n !== SKY.nextFall) { SKY.nextFall = n; if (coRand('meteor', n) < (K && K.shower ? .5 : .16)) { if (K && K.shower ? SKY.seen : SKY.gazing || SKY.seen) SKY.meteor({ seed: n, az: (coRand('maz', n) - .5) * 3.4, alt: .35 + coRand('malt', n) * .8 }); } } }   /* (one sky: the same star falls for both of you) */ } });
V.beforeDraw = before;
}
