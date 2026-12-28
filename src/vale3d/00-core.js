/* ============================================================
   VALE 3D: the garden drawn as a real 3D world.
   The game underneath (walking, collisions, villagers, friends, saves) is unchanged; this folder only draws it.
   Everything here runs inside one function, evaluated with three.js on first use (94-garden-vale3d.js).

   Space: one cell = 1 unit across (x) and ZS units deep (z = y * ZS). Heights are units. A grown-up is about 1.25 tall.
   A change of light, hour, weather or season is a change of uniforms: nothing is ever repainted.
   ============================================================ */
const V = window.Vale3D = { THREE, parts: [], frame: 0, t: 0, dt: 0, ends: new AbortController() };
/** Whatever this vale hangs on the page itself (a wrapped function of the game, a wall in its list, somebody it listens to) it takes down again when the garden closes: V.leave(() => ...).
    Else the page holds on to the closed garden with everything in it, and goes on calling it. (Listeners: { signal: V.ends.signal }.) */
V.leave = (f) => V.ends.signal.addEventListener('abort', () => { try { f(); } catch (e) { console.warn('[vale3d] leaving', e); } }, { once: true });
const ZS = V.ZS = 0.8;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;
/** Seeded random: rng('oak3') -> () => 0..1 */
function rng(seed) { let h = 2166136261; seed = String(seed); for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j), hash2(i + 1, j), a), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), a), b); }
function fbm(x, y, n) { let s = 0, a = .5, k = 0; for (let i = 0; i < (n || 4); i++) { s += noise(x, y) * a; k += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= .5; } return s / k; }
Object.assign(V, { clamp, lerp, sstep, rng, noise, fbm, hash2 });
/** Everything that builds a little each frame draws on one purse, so that five builders busy at once do not each take their fill of the same frame.
    const ms = V.mayTake('trees', 3); if (!ms) return; ... V.took(t0);   (one that got nothing for eight frames is let in all the same) */
const PURSE = { frame: -1, left: 0, hungry: new Map(), x: 1e9, z: 0, rush: 0 };
/* arrived somewhere far off (a ride, a door, a jump): for some seconds what stands there matters more than an even picture */
const purseful = () => { const f = U.uFocus.value, now = performance.now(), d = Math.hypot(f.x - PURSE.x, f.z - PURSE.z); PURSE.x = f.x; PURSE.z = f.z; if (d > 26) PURSE.rush = now + 6500; return now < PURSE.rush ? 15 : 4.5; };
/* Which way a corner looks, in a byte a side (a third of the room, on the card and off it), and back to three plain numbers for those who copy it. */
V.n8 = (N) => { const n = N.length / 3, a = new Int8Array(n * 4); for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) { let v = N[j] * 127; a[k] = v > 127 ? 127 : v < -127 ? -127 : v < 0 ? v - .5 : v + .5; v = N[j + 1] * 127; a[k + 1] = v > 127 ? 127 : v < -127 ? -127 : v < 0 ? v - .5 : v + .5; v = N[j + 2] * 127; a[k + 2] = v > 127 ? 127 : v < -127 ? -127 : v < 0 ? v - .5 : v + .5; } return a; };
V.n3 = (q) => { if (q.itemSize === 3 && !q.normalized && !q.isInterleavedBufferAttribute) return q.array; const n = q.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = q.getX(i); a[i * 3 + 1] = q.getY(i); a[i * 3 + 2] = q.getZ(i); } return a; };
V.rushing = () => performance.now() < PURSE.rush;
V.mayTake = (who, ms, wait) => { /* wait: after how many frames with nothing it is let in all the same, 8 when not said */ PURSE.who = who; if (!V.playing || V.covered) return ms; if (PURSE.frame !== V.frame) { PURSE.frame = V.frame; PURSE.left = purseful(); } if (PURSE.left > .4) { PURSE.hungry.delete(who); return Math.min(V.rushing() ? ms * 3 : ms, PURSE.left); } const n = (PURSE.hungry.get(who) || 0) + 1; PURSE.hungry.set(who, n); if (n < (wait || 8)) return 0; PURSE.hungry.delete(who); return Math.min(ms, wait ? 2 : 1); };
V.took = (t0) => { const d = performance.now() - t0, B = V.purse[PURSE.who] || (V.purse[PURSE.who] = [0, 0, 0]); PURSE.left -= d; B[0]++; B[1] += d; if (d > B[2]) B[2] = d; }; V.purse = {};   // (who: [turns, ms in all, the longest])
/** The dearest single things made so far, for whoever hunts a hitch: V.dear('name', ms). */
V.dearest = []; V.dear = (name, ms) => { if (ms < 14) return; const L = V.dearest; L.push([Math.round(ms), name]); if (L.length > 60) { L.sort((p, q) => q[0] - p[0]); L.length = 40; } };

/* ---------- a thing that has not moved is not worked out again ---------- */
/* Thousands of things stand still. three.js makes each one's matrix, and that of all it holds, anew every frame; here it is made only when its place, turn or size has changed (or it was given to somebody else). */
/* (three.js is there once for the page, this vale is made anew each time the garden opens: whoever is told of new things is always the vale of now, not the first one) */
THREE.Object3D.prototype._vale = V;
if (!THREE.Object3D.prototype._still) {
  const O = THREE.Object3D.prototype, make = O.updateMatrix, add = O.add; O._still = true; O._mk = null;
  O.updateMatrix = function () {
    const p = this.position, q = this.quaternion, s = this.scale; let k = this._mk;
    if (k !== null && k[0] === p.x && k[1] === p.y && k[2] === p.z && k[3] === q._x && k[4] === q._y && k[5] === q._z && k[6] === q._w && k[7] === s.x && k[8] === s.y && k[9] === s.z && this.matrixAutoUpdate) return;
    if (k === null) k = this._mk = new Float64Array(10); k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z; make.call(this);
  };
  /* asked only upwards (where is this hand?), three.js counts the whole way up as done: what else hangs there must still hear that it moved */
  const up = O.updateWorldMatrix; O.updateWorldMatrix = function (a, b, f) { const moved = up.call(this, a, b, f); if (moved === true && b !== true) for (const c of this.children) c.matrixWorldNeedsUpdate = true; return moved; };
  O.add = function (...a) { for (const c of a) if (c && c.isObject3D) { c.matrixWorldNeedsUpdate = true; const F = O._vale.fresh; if (F) F.push(c); } const r = add.apply(this, a); if (this.isJoint === true) jointed(this); return r; };
  /* A person is one skin over some forty joints. The joints are only for moving it: where nothing hangs on them (a hat, a tool), the picture and the sun's pass them by. */
  const remove = O.remove, bare = (j) => { for (const c of j.children) if (c.isJoint !== true || c.visible) return false; return true; }, jointed = (j) => { while (j && j.isJoint === true) { const v = !bare(j); if (j.visible === v) return; j.visible = v; j = j.parent; } };
  O._bareJoint = bare;
  O.remove = function (...a) { const r = remove.apply(this, a); if (this.isJoint === true) jointed(this); return r; };
}
V.bareJoint = THREE.Object3D.prototype._bareJoint;

/* ---------- uniforms every material shares ---------- */
const U = V.U = {
  uTime: { value: 0 }, uSnow: { value: 0 }, uSnowLine: { value: new THREE.Vector2(26, 34) }, uWet: { value: 0 }, uFrost: { value: 0 }, uIce: { value: 0 }, tIce: { value: null }, uNight: { value: 0 }, uWind: { value: new THREE.Vector2(.8, .35) }, uGust: { value: .5 },
  uFocus: { value: new THREE.Vector3() }, uHead: { value: new THREE.Vector3(0, -99, 0) }, uWalk: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -99, 0, 0)) },
  uGrassA: { value: new THREE.Color('#6fae3f') }, uGrassB: { value: new THREE.Color('#4c8f39') }, uGrassTip: { value: new THREE.Color('#b9d95a') }, uDry: { value: new THREE.Color('#c9b45c') },
  uLeaf: { value: 1 }, uLeafTint: { value: new THREE.Color('#ffffff') }, uAutumn: { value: 0 }, uBlossom: { value: 0 },
  uSunCol: { value: new THREE.Color('#fff1d6') }, uSkyCol: { value: new THREE.Color('#9fd0f0') }, uSunDir: { value: new THREE.Vector3(.5, .8, .3) }, uCloud: { value: .35 },
  tHeight: { value: null }, tMaskA: { value: null }, tMaskB: { value: null }, tNoise: { value: null }, uPick: { value: new THREE.Vector4(0, -99, 0, 0) }, uPickB: { value: new THREE.Vector3() }, uPickF: { value: 0 }, uGone: { value: Array.from({ length: 20 }, () => new THREE.Vector4()) }, uMap: { value: new THREE.Vector4() },
};

/* ---------- GLSL every material shares ---------- */
let GLSL_COMMON = `
uniform vec2 uSnowLine; uniform float uFrost, uTime, uSnow, uWet, uNight, uGust, uCloud; uniform vec2 uWind; uniform sampler2D tNoise; uniform vec3 uSunCol, uSkyCol, uSunDir, uHead; uniform vec4 uWalk[8];
vec3 tread(vec3 w, float r){ vec3 b = vec3(0.); vec2 o = abs(w.xz - uWalk[0].xz); if (max(o.x, o.y) > 16.) return b; for (int i = 0; i < 8; i++) { vec4 k = uWalk[i]; if (k.w <= 0. || abs(w.y - k.y - .4) > 1.1) continue; vec2 a = w.xz - k.xz; float d = length(a), n = (1. - smoothstep(r * .2, r, d)) * k.w; b.xy += a / (d + 1e-3) * n; b.z = max(b.z, n); } return b; }   // (which way growing things lean from the feet near them, and how much: 79-tread.js)
float n1(vec2 p){ return texture2D(tNoise, p).r; }
float n2(vec2 p){ return texture2D(tNoise, p).g; }
/* how bright snow is: little snow lies in strong sun (a thaw, a summit in July), and white stone would burn out there; in full winter the light itself is softer */
float snowLit(){ return mix(mix(.55, 1., smoothstep(0., .9, uSnow)), 1., uNight); }
/* rime: a white breath on everything that looks up, thickest on edges and grass, none under a roof of leaves worth speaking of */
float rimeAt(vec3 p){ return uFrost * (.45 + .55 * smoothstep(.30, .66, n1(p.xz * .043 + .2) * .6 + n2(p.xz * .37) * .4)); }
float snowAt(vec3 p){ return p.y < uSnowLine.x - 5. ? uSnow : max(uSnow, smoothstep(uSnowLine.x, uSnowLine.y, p.y + (texture2D(tNoise, p.xz * .012).r - .5) * 9.)); }   /* (high up it always lies) */
float cloudShade(vec2 p){ float c = texture2D(tNoise, p * .0075 + uTime * .0016 * uWind).b; return mix(1., smoothstep(.36, .6, c), uCloud); }
`;
V.GLSL = GLSL_COMMON;
/* the shade where things stand on the ground: footShade(vWp.xz) is 1 in the open and falls to about .5 against a wall or a post (deeper at the levels that have no soft corners: uFoot.w, 89b-grade.js; the picture behind it: 21-detail.js) */
U.tFoot = { value: null }; U.uFoot = { value: new THREE.Vector4() };
V.GLSL_FOOT = 'uniform sampler2D tFoot; uniform vec4 uFoot; float footShade(vec2 p){ vec2 u = (p - uFoot.xy) * uFoot.z, e = smoothstep(vec2(0.), vec2(.06), u) * smoothstep(vec2(0.), vec2(.06), 1. - u); if (uFoot.w < .5 || e.x * e.y <= 0.) return 1.; float k = texture2D(tFoot, u).r; return 1. - (.30 * k * k * k * k + .24 * k * k * k * k * k * k * k * k * k * k) * e.x * e.y * uFoot.w; }\n/* 1 where a roof, an awning or an arcade is over this place (V.shelter), 0 in the open */\nfloat sheltered(vec3 p){ if (uFoot.w < .5) return 0.; vec2 u = (p.xz - uFoot.xy) * uFoot.z; if (u.x <= 0. || u.y <= 0. || u.x >= 1. || u.y >= 1.) return 0.; float k = texture2D(tFoot, u).g; return k <= 0. ? 0. : smoothstep(.05, .35, k * 79.0 - 10. - p.y); }\n';

/** What the helpers beside the page have made already (09-work.js), handed over once; null when they have not, and then it is made here. */
V.baked = (k) => { const W = V.helpers && V.helpers.got, v = W && W.get(k); if (v) W.delete(k); return v || null; };
/** A tiling noise texture: r coarse value noise, g fine, b soft clouds, a cells (voronoi edge). */
function noisePixels() {
  const N = 256, d = new Uint8Array(N * N * 4), P = 8, pts = [];
  const tn = (x, y, f) => { const w = (i) => ((i % f) + f) % f, i = Math.floor(x * f), j = Math.floor(y * f), u = x * f - i, v = y * f - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => hash2(w(p) + f * 31, w(q) + f * 17); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
  for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) pts.push([(i + .15 + hash2(i, j + 90) * .7) / P, (j + .15 + hash2(i + 50, j) * .7) / P]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, k = (y * N + x) * 4; let a = 9, b = 9; const ci = Math.floor(u * P), cj = Math.floor(v * P);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = pts[((cj + j + P) % P) * P + (ci + i + P) % P]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const q = Math.hypot(dx, dy) * P; if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    d[k] = 255 * (tn(u, v, 4) * .5 + tn(u, v, 8) * .3 + tn(u, v, 16) * .2); d[k + 1] = 255 * (tn(u, v, 32) * .55 + tn(u, v, 64) * .45);
    d[k + 2] = 255 * (tn(u, v, 3) * .6 + tn(u, v, 6) * .28 + tn(u, v, 12) * .12); d[k + 3] = 255 * clamp((b - a) * 1.6, 0, 1);
  }
  return d;
}
function noiseTexture() {
  const N = 256, d = V.baked('noise') || noisePixels(), t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/** Patch a built-in material: shared uniforms, world position, and the vale's finishing touches (rim light, snow on top, cloud shadows). */
let _patchId = 0;
/* houses that open for the camera (92-cam-open.js; a landmark is cut by itself instead, o.mark, 92-cam-cap.js): x = the lot's number (-1: none), and with it goes whatever has no number of its own and stands in the turned box uOpenB, w its turn: signs, lamps, awnings, tubs on the wall, y = everything over this height goes (the cut comes down from the roof and goes up again as one level line: never a grain of dots), z = how far down it is */
U.uOpen = { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }; U.uOpenB = { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }; U.uOpenN = { value: 0 };
/* an opened house on a hillside: the ground inside its walls lies down under its floor while you look in (92-cam-open.js, 10-land.js): x z of the middle, half sizes | y of the floor, turn */
U.uSink = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }; U.uSinkB = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }; U.uSinkN = { value: 0 };
V.GLSL_SINK = 'uniform vec4 uSink[4], uSinkB[4]; uniform int uSinkN; float sunk(float y, vec2 p){ for (int i = 0; i < 4; i++) { if (i >= uSinkN) break; vec2 d = p - uSink[i].xy; float c = cos(uSinkB[i].y), s = sin(uSinkB[i].y); if (abs(d.x * c - d.y * s) < uSink[i].z && abs(d.x * s + d.y * c) < uSink[i].w) y = min(y, uSinkB[i].x); } return y; }\n';
/* which way the picture looks along the ground, and by what share of its own depth a patch that travels with you (grass, snow, fireflies) is laid ahead of you */
U.uAhead = { value: new THREE.Vector2(0, -.14) };
/* what is strewn about grows out of the ground at the rim of its reach (V.strew sets aReach; o.edge: the material knows it): it never stands there all at once */
U.uGo = { value: 0 };
U.uFace = { value: new THREE.Vector2(0, -1) };
const EDGE_V = 'attribute float aReach; uniform vec2 uFace; uniform vec3 uFocus;\n', EDGE_W = 'if (aReach > 0.) { vec2 ed = v3m[3].xz - uFocus.xz; float ea = dot(ed, uFace), eb = dot(ed, ed) - ea * ea; if (ea > 0.) v3w.xyz = mix(v3m[3].xyz, v3w.xyz, 1. - smoothstep(aReach * .72 - 1., aReach - 2., sqrt(ea * ea + max(eb, 0.) * .6))); }\n';
const OPEN_V = 'attribute float lot; varying vec2 vOpen; uniform vec4 uOpen[12], uOpenB[12]; uniform int uOpenN;\n', OPEN_W = 'vOpen = vec2(0.); for (int oi = 0; oi < 12; oi++) { if (oi >= uOpenN) break; vec4 oq = uOpen[oi]; if (oq.x > 0. && abs(lot - oq.x) < .5) vOpen = oq.yz; else if (oq.x < 0. || lot < .5) { vec2 od = v3w.xz - uOpenB[oi].xy; float oc = cos(oq.w), os = sin(oq.w); if (abs(od.x * oc - od.y * os) < uOpenB[oi].z && abs(od.x * os + od.y * oc) < uOpenB[oi].w && oq.z > vOpen.y) vOpen = oq.yz; } } if (lot > .5 && vOpen.y == 0.) vOpen.x = -99.;\n', OPEN_F = 'if (vOpen.y > .003) { float oe = vWp.y - vOpen.x; v3Cut = min(v3Cut, clamp(.5 - oe * gl_FragCoord.w * 700., 0., 1.)); if (v3Cut < .02) discard; if (vOpen.y < .995 && oe > -.05) v3Edge = 1.; }\n';
function patch(mat, o) {
  o = o || {}; const cuts = /V3_CUT/.test(o.fDecl || ''), folk = o.folk && !cuts && !mat.transparent, melts = !!(folk || o.melt), id = 'v3-' + (o.key || ++_patchId);
  if (o.edge) mat.userData.edge = true;
  if (o.melt === 'mesh') mat.userData.melt = () => { const go = { value: 0 }, m = patch(mat.clone(), Object.assign({}, o, { uniforms: Object.assign({}, o.uniforms, { uGo: go }) })); m.userData.go = go; return m; };   /* (22-melt.js) */
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON + 'varying vec3 vWp; varying vec3 vWn;\n' + (cuts ? OPEN_V : '') + (o.edge ? EDGE_V : '') + (melts ? 'varying float vGo;' + (o.melt === 'mesh' ? 'uniform float uGo;\n' : folk ? 'attribute float aGo;\n' : '\n') : '') + (o.vDecl || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vNormal || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vBegin || ''))
      .replace('#include <project_vertex>', `
        #ifdef USE_INSTANCING
          mat4 v3m = modelMatrix * instanceMatrix;
        #elif defined(USE_BATCHING)
          mat4 v3m = modelMatrix * batchingMatrix;
        #else
          mat4 v3m = modelMatrix;
        #endif
        vec4 v3w = v3m * vec4(transformed, 1.); vec3 v3n = normalize(mat3(v3m) * objectNormal);
        ${o.vWorld || ''}
        ${o.edge ? EDGE_W : ''}${o.melt === 'batch' ? '\n#ifdef USE_BATCHING_COLOR\nvGo = vColor.a - 1.; vColor.a = 1.;\n#else\nvGo = 0.;\n#endif\n' : melts ? `vGo = ${o.go || (o.melt ? 'uGo' : 'aGo')};` : ''}
        ${cuts ? (o.mark ? 'vOpen = vec2(0.);' : OPEN_W) : ''}
        vWp = v3w.xyz; vWn = v3n; vec4 mvPosition = viewMatrix * v3w; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = v3w;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON + (o.noLamp ? '' : V.GLSL_LAMP) + (o.noPick ? '' : 'uniform vec4 uPick; uniform vec3 uPickB; uniform float uPickF;\n') + 'varying vec3 vWp; varying vec3 vWn;\n' + (cuts ? 'varying vec2 vOpen;\n' : '') + (melts ? 'varying float vGo;\n' : '') + (folk ? 'uniform float uNearCut, uMs;\n' : '') + (o.fDecl || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (cuts ? OPEN_F : '') + (o.fColor || '') + (o.noSnow ? '' : `
        { float s3 = smoothstep(.35, .75, normalize(vWn).y + (n1(vWp.xz * .21) - .5) * .7) * snowAt(vWp); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93,.96,1.) * snowLit(), s3 * ${(o.snow == null ? .95 : o.snow).toFixed(2)}); if (uFrost > .004) { float fz = rimeAt(vWp) * smoothstep(.15, .85, normalize(vWn).y) * (.55 + .45 * smoothstep(.35, .65, n2(vWp.xz * 1.7 + vWp.y))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80,.84,.87), fz * .50 * ${(o.snow == null ? .95 : o.snow).toFixed(2)}); } }`))
      .replace('#include <lights_fragment_begin>', o.outdoor ? THREE.ShaderChunk.lights_fragment_begin.replace('#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )', '#if 0') : '#include <lights_fragment_begin>')   /* (outdoor: a room's lamp throws no shadow on it. Its shadow picture would be one texture more than the card allows, and the ground would be gone) */
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fNormal || '')).replace('#include <lights_phong_fragment>', '#include <lights_phong_fragment>\n' + (o.fMat || ''))
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        #ifdef V3_CUT
          if (v3Near < .995) { if (uMs > .5) { diffuseColor.a *= v3Near; if (diffuseColor.a < .06) discard; } else if (v3Near < .5) discard; }
          if (v3Cut < .995) { float ck = ign(gl_FragCoord.xy); if (uMs > .5) { diffuseColor.a *= clamp(v3Cut + (ck - .5) * .6 / uMs, 0., 1.); if (diffuseColor.a < .06) discard; } else if (ck + .002 > v3Cut) discard; }
        #endif
        ${melts ? 'if (vGo != 0.) { float gi = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (vGo > 0. ? gi < vGo : gi >= -vGo) discard; }' : ''} ${folk ? 'if (uNearCut > 0.) { float nn = clamp(uNearCut * .25, .5, 1.6), nk = smoothstep(nn * .5, nn, 1. / gl_FragCoord.w); if (nk < .995) { if (uMs > .5) { diffuseColor.a *= nk; if (diffuseColor.a < .06) discard; } else if (nk < .5) discard; } }' : ''}`)
      .replace('#include <opaque_fragment>', (o.noLamp ? '' : `outgoingLight += diffuseColor.rgb * RECIPROCAL_PI * lampLit(vWp, ${o.lampN || (mat.side === THREE.DoubleSide ? 'normalize(vWn) * (gl_FrontFacing ? 1. : -1.)' : 'normalize(vWn)')}, ${(o.lampWrap == null ? .3 : o.lampWrap).toFixed(2)});\n`) + (o.fLight || '') + (o.noRim ? '' : `
        { vec3 vd = normalize(cameraPosition - vWp); float rim = pow(1. - max(dot(vd, normalize(vWn)), 0.), 3.); outgoingLight += diffuseColor.rgb * uSkyCol * rim * ${(o.rim == null ? .35 : o.rim).toFixed(2)} * (1. - uNight * .7); }`) + `
        outgoingLight *= mix(1., .74 + .26 * cloudShade(vWp.xz), 1. - uNight);
        ${o.noPick ? '' : `if (uPick.w > .003) { vec3 pq = abs(vWp - uPick.xyz) - uPickB; vec2 pe = (vWp.xz - uPick.xz) / max(uPickB.xz, vec2(.01)); pe *= pe; float pin = smoothstep(0., .16, -max(pq.x, max(pq.y, pq.z))) * smoothstep(1.14, .98, sqrt(sqrt(dot(pe, pe)))) * (uPickB.y < .12 ? 1. : 1. - smoothstep(.70, .94, normalize(vWn).y) * smoothstep(.30, .14, vWp.y - uPick.y + uPickB.y))${o.folk ? ' * uPickF' : ''}; if (pin > 0.) { float pf = 1. - abs(dot(normalize(cameraPosition - vWp), normalize(vWn))); outgoingLight = outgoingLight * (1. + .22 * uPick.w * pin) + vec3(1., .66, .24) * pin * (pow(pf, 2.2) * .95 + .045) * uPick.w; } }`}
        ${cuts ? 'if (v3Edge > 0.) outgoingLight = mix(outgoingLight, vec3(1., .93, .8) * (dot(outgoingLight, vec3(.45)) + .06), .7 * v3Edge);' : ''}
        #include <opaque_fragment>`);
  };
  if (!mat.transparent && cuts || folk) mat.alphaToCoverage = true; mat.customProgramCacheKey = () => id; return mat;
}
V.patch = patch;
/** Depth material for alpha-cut, waving things, so their shadows match. */
function depthFor(o) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: o.alphaTest || 0, map: o.map || null, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_COMMON + (o.vDecl || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 objectNormal = vec3(normal);\n' + (o.vBegin || ''))
      .replace('#include <project_vertex>', `
        #ifdef USE_INSTANCING
          mat4 v3m = modelMatrix * instanceMatrix;
        #elif defined(USE_BATCHING)
          mat4 v3m = modelMatrix * batchingMatrix;
        #else
          mat4 v3m = modelMatrix;
        #endif
        vec4 v3w = v3m * vec4(transformed, 1.); vec3 v3n = vec3(0.,1.,0.);
        ${o.vWorld || ''}
        vec4 mvPosition = viewMatrix * v3w; gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => 'v3d-' + (o.key || 'x'); return m;
}
V.depthFor = depthFor;
