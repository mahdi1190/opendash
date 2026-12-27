/* ============================================================
   HOW GOOD THE PICTURE IS, and three things every material leans on:
     V.gfx      the player's graphics settings (Auto, Low, Medium, High, Ultra and separate switches), kept on this computer
     lamp map   the light of every lamp in the vale in one picture seen from above, so no lamp ever switches on as you walk up to it
     shadows    a smooth, still filter in place of the speckled one that comes with three.js
   Nothing here changes by itself with how near the camera is: a thing that looks one way close to looks that way further off.
   ============================================================ */
const GFX_SETS = {
  low: { res: .7, shadow: 1024, grass: .3, bloom: 1, msaa: 0, ao: 0, far: .8 },
  medium: { res: .85, shadow: 2048, grass: .6, bloom: 1, msaa: 2, ao: 0, far: 1 },
  high: { res: 1, shadow: 3072, grass: 1, bloom: 1, msaa: 4, ao: 1, far: 1 },
  ultra: { res: 1.25, shadow: 4096, grass: 1.7, bloom: 1, msaa: 4, ao: 1, far: 1.25 },
};
const GFX_ORDER = ['low', 'medium', 'high', 'ultra'], GFX_KEY = 'vale3d-graphics';
const GFX = V.gfx = { sets: GFX_SETS, order: GFX_ORDER, want: 'auto', at: 'high', own: {}, now: Object.assign({}, GFX_SETS.high), chip: '', slow: false };
GFX.load = () => { try { const q = JSON.parse(localStorage.getItem(GFX_KEY) || '{}'); if (q.want === 'auto' || GFX_SETS[q.want]) GFX.want = q.want; if (GFX_SETS[q.at]) GFX.found = q.at; if (q.own && typeof q.own === 'object') for (const k in q.own) if (k in GFX_SETS.high && typeof q.own[k] === 'number') GFX.own[k] = q.own[k]; } catch (e) { /* the usual ones */ } };
GFX.save = () => { try { localStorage.setItem(GFX_KEY, JSON.stringify({ want: GFX.want, at: GFX.found, own: GFX.own })); } catch (e) { /* kept for this visit only */ } };
/** V.gfx.set({want: 'auto' | a name, own: {res, shadow, grass, bloom, msaa, ao}}): takes effect at once, and is remembered. */
GFX.set = (q) => { if (q.want) GFX.want = q.want; if (q.own) GFX.own = Object.assign({}, q.own); GFX.at = GFX.want === 'auto' ? GFX.found || GFX.guess() : GFX.want; GFX.calm = 0; GFX.save(); GFX.apply(); };
GFX.guess = () => (/swiftshader|basic render|llvmpipe/i.test(GFX.chip) ? 'low' : /rtx|radeon (rx|pro)|geforce gtx 1[06]|arc\(?t?m?\)? a|apple m\d/i.test(GFX.chip) ? 'high' : 'medium');
GFX.apply = () => {
  const n = GFX.now = Object.assign({}, GFX_SETS[GFX.at], GFX.own); if (!S.r) return; S.quality = n.res; const sh = S.sun.shadow; if (sh.mapSize.x !== n.shadow) { sh.mapSize.set(n.shadow, n.shadow); if (sh.map) { sh.map.dispose(); sh.map = null; } S.shadowed = false; } U.uMs.value = n.msaa; if (L.grassSet) L.grassSet(n.grass); V.resize(); if (GFX.told) GFX.told();
};
GFX.start = () => {
  GFX.load(); const g = S.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); GFX.chip = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); GFX.slow = /intel\(r\) (u?hd|iris)|intel.*uhd/i.test(GFX.chip); GFX.timer = g.getExtension('EXT_disjoint_timer_query_webgl2'); GFX.q = null; GFX.gpu = []; GFX.gap = []; GFX.calm = 0; GFX.t0 = 0; GFX.at = GFX.want === 'auto' ? GFX.found || GFX.guess() : GFX.want; GFX.apply();
};
/* Auto: the card's own time for one picture is measured (where the browser tells it), and the level goes down when that is truly too long for this screen. It goes up only in the
   first half minute, one step at a time, so the picture never flickers between two looks while you play. */
const med = (a, k) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * (k || .5))];
GFX.before = () => { if (GFX.want !== 'auto' && !GFX.watch || !GFX.timer || GFX.q || V.frame % 6) return; const g = S.r.getContext(); GFX.q = g.createQuery(); g.beginQuery(GFX.timer.TIME_ELAPSED_EXT, GFX.q); GFX.open = true; };
GFX.after = () => { if (GFX.open) { S.r.getContext().endQuery(GFX.timer.TIME_ELAPSED_EXT); GFX.open = false; } };
GFX.pace = (ms) => {
  if (ms > 250 || !S.r) return; const g = S.r.getContext(); GFX.gap.push(ms); if (GFX.gap.length > 240) GFX.gap.shift();
  if (GFX.q && !GFX.open && g.getQueryParameter(GFX.q, g.QUERY_RESULT_AVAILABLE)) { if (!g.getParameter(GFX.timer.GPU_DISJOINT_EXT)) { GFX.gpu.push(g.getQueryParameter(GFX.q, g.QUERY_RESULT) / 1e6); if (GFX.gpu.length > 30) GFX.gpu.shift(); } g.deleteQuery(GFX.q); GFX.q = null; }
  if (GFX.want !== 'auto' || V.cine || (V.frame % 60)) return; GFX.t0 = GFX.t0 || V.t; if (V.t < (GFX.calm || GFX.t0 + 2) || GFX.gap.length < 120) return;
  const beat = Math.max(6, Math.min(17, med(GFX.gap, .08))), room = Math.min(16.7, Math.max(beat, 9)), card = GFX.gpu.length > 12 ? med(GFX.gpu, .6) : 0, i = GFX_ORDER.indexOf(GFX.at), slow = card ? card > room * .95 : med(GFX.gap, .6) > room * 1.5, easy = card && card < room * .36 && V.t - GFX.t0 < 40 && !GFX.fell;
  GFX.ms = card; GFX.late = slow ? (GFX.late || 0) + 1 : 0; const to = GFX.late >= 3 && i > 0 ? i - 1 : easy && i < 3 ? i + 1 : i; if (to === i) return; if (to < i) GFX.fell = true; GFX.at = GFX.found = GFX_ORDER[to]; GFX.late = 0; GFX.gpu = []; GFX.gap = []; GFX.calm = V.t + 5; GFX.save(); GFX.apply();
};

GFX.fps = () => (GFX.gap && GFX.gap.length > 30 ? Math.round(1000 / (GFX.gap.reduce((s, v) => s + v, 0) / GFX.gap.length)) : 0);

/* ---------- the lamp map ---------- */
/* For each spot of ground: A = the light that reaches it (rgb) and its weight; B = the way to that light (east, south), how high the lamp hangs, how high above its own ground. Weighted sums,
   so where two lamps meet they mix. A wall or a person asks the same picture and works out its own share from where it stands and which way it faces. */
const LMN = 512, LM = { a: null, b: null, sig: '', A: new Float32Array(LMN * LMN * 4), B: new Float32Array(LMN * LMN * 4), box: null };
U.tLampA = { value: null }; U.tLampB = { value: null }; U.uLampBox = { value: new THREE.Vector4(0, 0, 1, 1) }; U.uLampOn = { value: 0 }; U.uCarry = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) };
const _lc = new THREE.Color();
function lampMap(list, dt) {
  // each lamp comes up and goes down over a third of a second; the picture is laid again only while one of them is changing
  let turn = 0; for (const q of list) { const to = q.on && (q.floor === 1) === !!V.underground ? 1 : 0; if (q.lit == null) q.lit = V.t < 3 ? to : 0; if (q.lit !== to) { q.lit = to > q.lit ? Math.min(to, q.lit + dt * 3) : Math.max(to, q.lit - dt * 3); turn = 1; } }
  const sig = list.length + '|' + LM.under + '|' + list.reduce((s, q) => s + q.x * 3 + q.y * 7 + q.h, 0).toFixed(2); if (!turn && sig === LM.sig) return; LM.sig = sig; LM.under = V.underground;
  if (!LM.a) { const T = (n) => { const t = new THREE.DataTexture(new Uint16Array(LMN * LMN * 4), LMN, LMN, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return U[n].value = t; }; LM.a = T('tLampA'); LM.b = T('tLampB'); U.uLampBox.value.set(L0, L0 * ZS, 1 / LS, 1 / (LS * ZS)); }
  const { A, B } = LM, sx = LS / LMN, sz = LS * ZS / LMN, z0 = L0 * ZS; A.fill(0); B.fill(0);
  for (const q of list) { if (q.lit < .004) continue; _lc.set(q.c); const R = q.reach * 1.25, qz = q.y * ZS + .15, base = q.base == null ? V.height(q.x, q.y) : q.base, i0 = Math.max(0, Math.floor((q.x - R - L0) / sx)), i1 = Math.min(LMN - 1, Math.ceil((q.x + R - L0) / sx)), j0 = Math.max(0, Math.floor((qz - R - z0) / sz)), j1 = Math.min(LMN - 1, Math.ceil((qz + R - z0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = q.x - (L0 + (i + .5) * sx), dz = qz - (z0 + (j + .5) * sz), d2 = dx * dx + dz * dz + q.h * q.h, w0 = 1 - (d2 / (R * R)) ** 2; if (w0 <= 0) continue; const w = 7.5 * q.lit * (q.k || 1) * Math.pow(Math.max(d2, .05), -.85) * w0 * w0, k = (j * LMN + i) * 4; A[k] += _lc.r * w; A[k + 1] += _lc.g * w; A[k + 2] += _lc.b * w; A[k + 3] += w; B[k] += dx * w; B[k + 1] += dz * w; B[k + 2] += (base + q.h) * w; B[k + 3] += q.h * w; } }
  const H = THREE.DataUtils.toHalfFloat, a = LM.a.image.data, b = LM.b.image.data; for (let i = 0; i < A.length; i++) { a[i] = A[i] ? H(A[i]) : 0; b[i] = B[i] ? H(clamp(B[i], -60000, 60000)) : 0; } LM.a.needsUpdate = LM.b.needsUpdate = true;
}
const GLSL_LAMP = V.GLSL_LAMP = `
uniform sampler2D tLampA, tLampB; uniform vec4 uLampBox, uCarry[4]; uniform float uLampOn;
vec3 carryLit(vec3 p, vec3 n, float wrap){ float s = 0.; for (int i = 0; i < 4; i++) { if (uCarry[i].w < .004) continue; vec3 l = uCarry[i].xyz - p; float d = dot(l, l) + .7; s += uCarry[i].w * pow(d, -.8) * (1. - smoothstep(16., 72., d)) * max(0., (dot(n, l) / sqrt(d) + wrap) / (1. + wrap)); } return vec3(1., .56, .26) * s; }
vec3 lampSoft(vec3 c){ float m = max(c.r, .001), o = max(0., m - 2.2); return c * ((min(m, 2.2) + o / (1. + o * .45)) / m); } /* two lamps and a lantern together are bright, never a white hole */
vec3 lampLit(vec3 p, vec3 n, float wrap){ vec3 mine = carryLit(p, n, max(wrap, .4)); if (uLampOn < .004) return lampSoft(mine); vec2 u = (p.xz - uLampBox.xy) * uLampBox.zw; vec4 a = texture2D(tLampA, u); if (a.a < .002) return lampSoft(mine); vec4 b = texture2D(tLampB, u) / a.a;
  vec3 l = vec3(b.x, b.z - p.y, b.y); float d0 = dot(b.xy, b.xy) + b.w * b.w, d1 = dot(l, l) + .12, up = min(pow(d0 / d1, .85), 3.5), f = max(0., (dot(n, l) / sqrt(d1) + wrap) / (1. + wrap)); return lampSoft(mine + a.rgb * up * f * uLampOn); }
`;

/* ---------- shadows: nine soft taps in a fixed square, the same for every picture, so an edge neither speckles nor crawls; it fades out before the shadow picture ends ---------- */
U.uMs = { value: 1 };
(function () {
  const C = THREE.ShaderChunk, s = C.shadowmap_pars_fragment, i = s.indexOf('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'), a = s.lastIndexOf('vec2 texelSize', i), e = s.indexOf('* 0.2;', i); if (i < 0 || a < 0 || e < 0) return;
  C.shadowmap_pars_fragment = s.slice(0, a) + `
    vec2 v3p = shadowRadius / shadowMapSize; float v3s = 0.; for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) v3s += float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) * texture( shadowMap, vec3( shadowCoord.xy + vec2( i, j ) * v3p, shadowCoord.z ) );
    vec2 v3e = min( shadowCoord.xy, 1. - shadowCoord.xy ); shadow = mix( 1., v3s / 16., smoothstep( 0., .05, min( v3e.x, v3e.y ) ) );` + s.slice(e + 6);
})();

/* ---------- edges: bright snow beside a dark branch keeps its smooth edge only if the two are brought closer together before the card averages them. So whatever the garden's own camera sees is
   written squeezed (c / (1 + .6 max)), and the finish (80-air.js) opens it up again. The camera carries the sign for it: a speck in a corner of its matrix that is otherwise always nought. ---------- */
const HDR_MARK = 1e-9, GLSL_SQUEEZE = '\nif ( viewMatrix[ 0 ][ 3 ] > 0. ) { gl_FragColor.rgb = max( gl_FragColor.rgb, vec3( 0. ) ); gl_FragColor.rgb /= 1. + .6 * max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ); }\n';
const GLSL_OPEN = 'vec3 hdr(vec3 c){ return c / (1. - .6 * min(max(c.r, max(c.g, c.b)), 1.55)); }\n';
THREE.ShaderChunk.fog_fragment += GLSL_SQUEEZE;
THREE.ShaderMaterial.prototype.onBeforeCompile = function (sh) { if (sh.fragmentShader.includes('<fog_fragment>') || sh.fragmentShader.includes('viewMatrix[ 0 ][ 3 ]')) return; const i = sh.fragmentShader.lastIndexOf('}'); sh.fragmentShader = sh.fragmentShader.slice(0, i) + GLSL_SQUEEZE + sh.fragmentShader.slice(i); };
const squeezed = (c) => c.multiplyScalar(1 / (1 + .6 * Math.max(c.r, c.g, c.b)));
