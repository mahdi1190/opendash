/* ============================================================
   THE OPENINGS: the day's first picture. A small diorama of a real place, filmed low and wide by one slow camera move.
     const o = V.opening(host, { ref, look }, { quality, manual })   -> { ready: Promise, play(), stop(), at(t), state }
   85a the stage: light, sky, ground, water, grass, lens    85b the kit: walls, windows, folk, birds    85c landmarks
   85d the lie of the land    85e the places                 Everything lives in OP; nothing here touches the garden.
   Space: 1 unit is about 1.4 m, the camera looks north (-z), water lies at y = 0, a grown-up is 1.25 tall.
   ============================================================ */
const OP = V.op = {};
{
const C3 = (h) => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
/* ---------- the light through a day (the hour is a storybook hour: 6.2 is sunrise, 19.2 is sunset wherever you are) ---------- */
const HOURS = [  // hour, zenith, middle, horizon, sun, strength, glow round it, sky light, ground light, their strength, cloud lit, cloud shade, night, height (degrees)
  [0, '#040b1c', '#0b1b36', '#1d3a5c', '#a4c2f4', 1.2, '#2a4a78', '#2a4a7c', '#0f1828', .95, '#41558a', '#101836', 1, 24],
  [5, '#0b1538', '#2a3768', '#8d6b8c', '#9db8ff', .9, '#7a4f70', '#3a4c88', '#1b1c34', .95, '#6e6590', '#1d2448', .9, 20],
  [6.3, '#33569c', '#a48fb4', '#ffb884', '#ffb272', 2.7, '#ff9a52', '#8d97cc', '#5c4a42', 1.0, '#ffcfa8', '#7c6d98', .16, 7],
  [8, '#2f70bd', '#8abce4', '#f6e2bf', '#ffdba8', 3.3, '#ffd296', '#a3c4ea', '#716a4a', 1.05, '#fff3df', '#93a9c8', 0, 21],
  [12, '#2268bd', '#74b3e6', '#d3e8f0', '#fff1d6', 3.6, '#fff0c8', '#aacdf0', '#767c4e', 1.12, '#ffffff', '#9fb6d0', 0, 44],
  [16, '#2f6fb8', '#8cbbe0', '#f4e0b8', '#ffdca0', 3.5, '#ffdf9e', '#a4c5ea', '#7d724a', 1.08, '#fff6e4', '#94a8c4', 0, 26],
  [18, '#2f66ae', '#a3aebc', '#fccd98', '#ffb060', 3.3, '#ffae5c', '#98a0cc', '#76583e', 1.0, '#ffdcae', '#8b7a98', .04, 11],
  [19.3, '#1f3f78', '#6f7098', '#f59a70', '#ff9058', 2.1, '#ff8248', '#6478b4', '#44384a', .98, '#ffab88', '#4c4a78', .5, 3.4],
  [20.4, '#0a1a3c', '#1f4470', '#5f6c8c', '#a4c2f4', 1, '#4f5a80', '#325288', '#182234', .98, '#53678c', '#15223e', .94, 20],
  [24, '#040b1c', '#0b1b36', '#1d3a5c', '#a4c2f4', 1.2, '#2a4a78', '#2a4a7c', '#0f1828', .95, '#41558a', '#101836', 1, 24]];
OP.lightAt = (h) => { h = ((h % 24) + 24) % 24; let i = 0; while (i < HOURS.length - 2 && HOURS[i + 1][0] <= h) i++; const a = HOURS[i], b = HOURS[i + 1], t = sstep(0, 1, (h - a[0]) / (b[0] - a[0])), o = {}, N = ['h', 'zen', 'mid', 'hor', 'sun', 'sunI', 'glow', 'hs', 'hg', 'hi', 'cl', 'cd', 'night', 'alt']; for (let k = 1; k < N.length; k++) o[N[k]] = typeof a[k] === 'string' ? C3(a[k]).lerp(C3(b[k]), t) : lerp(a[k], b[k], t); o.h = h; return o; };

const K = OP.U = Object.assign(U, {   // the openings' own dials, beside the ones every vale material shares
  oZen: { value: C3('#2268bd') }, oMid: { value: C3('#74b3e6') }, oHor: { value: C3('#d3e8f0') }, oGlow: { value: C3('#fff0c8') }, oCl: { value: C3('#fff') }, oCd: { value: C3('#9fb6d0') }, oOrb: { value: V3(0, .3, -1) }, oOrbCol: { value: C3('#fff') },
  oFog: { value: new THREE.Vector3(.006, .05, 1) }, oCloudy: { value: .45 }, oLit: { value: 0 }, oStar: { value: 0 }, oMoon: { value: 0 }, oBig: { value: 1 }, oAurora: { value: 0 }, oDark: { value: 0 }, oFlash: { value: 0 },
  oGreen: { value: 0 }, oShore: { value: -9 }, oShoreC: { value: C3('#b79a6c') }, oPath: { value: C3('#b79a6c') }, oPave: { value: C3('#a59c8c') }, oRock: { value: C3('#8d8a80') }, oRock2: { value: C3('#6d6a66') }, oSand: { value: C3('#e8d2a0') }, oCrop: { value: C3('#d9b95c') }, oDeep: { value: C3('#0e4a5c') }, oShal: { value: C3('#5fae9f') },
  oGround: { value: new THREE.Vector4(0, 0, 999, 0) },   // fields 0..1, paving kind (0 cobbles, 1 slabs, 2 plain), snow line, stripes
  oSea: { value: .3 }, oFlow: { value: new THREE.Vector2(.2, .1) }, tMirror: { value: null }, oMirror: { value: 1 }, oPx: { value: new THREE.Vector2(1, 1) },
});

/* ---------- the sky: one function, so the air over far hills is exactly the sky behind them ---------- */
const GLSL_SKY = `uniform vec3 oZen, oMid, oHor, oGlow, oCl, oCd, oOrb, oOrbCol, oFog; uniform float oBig, oCloudy, oStar, oMoon, oAurora, oDark, oFlash;
vec3 skyBase(vec3 d){ float u = max(d.y, 0.); vec3 c = mix(oHor, oMid, smoothstep(0., .2, u)); c = mix(c, oZen, smoothstep(.1, .72, u)); float s = max(dot(d, oOrb), 0.); c += oGlow * (pow(s, 5.) * .34 * (1. - u * .8) + pow(s, 40.) * .42); return mix(c, vec3(dot(c, vec3(.3,.5,.2))) * vec3(.78,.86,.96), oDark * .72) * (1. - oDark * .35) + oFlash * vec3(.5,.55,.75); }`;
const FOG_PARS = '#ifdef USE_FOG\n varying float vFogDepth; uniform vec3 fogColor; uniform float fogNear, fogFar;\n#endif', FOG = `\n#ifdef USE_FOG
  { vec3 fd = vWp - cameraPosition; float fl = length(fd); fd /= max(fl, .001); float f = 1. - exp(-pow(fl * oFog.x, 1.35)); f *= mix(.5, 1., exp(-max(vWp.y, 0.) * oFog.y)); gl_FragColor.rgb = mix(gl_FragColor.rgb, skyBase(normalize(vec3(fd.x, max(fd.y, .012), fd.z))) * oFog.z, clamp(f, 0., 1.)); }
#endif\n`;
OP.air = () => { const c = THREE.ShaderChunk; if (c.fog_fragment === FOG) return; c.fog_pars_fragment = FOG_PARS + '\n' + GLSL_SKY; c.fog_fragment = FOG; };   // (this copy of three.js is the openings' own)

function skyDome() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; ${GLSL_COMMON} ${GLSL_SKY}
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    const mat2 RA = mat2(.8, .6, -.6, .8), RB = mat2(.28, .96, -.96, .28);
    float cum(vec2 p){ vec2 q = RA * p, w = vec2(texture2D(tNoise, q * .11).b, texture2D(tNoise, q * .11 + .5).b) - .5; q += w * 1.2; vec2 r = RB * p + w; return texture2D(tNoise, q * .1).r * .62 + texture2D(tNoise, q * .33 + .1).a * .3 + texture2D(tNoise, r * .62 + .4).a * .2 + texture2D(tNoise, q * 1.35 + .7).a * .1 + texture2D(tNoise, r * 2.9).a * .05; }
    void main(){ vec3 d = normalize(vD); vec3 c = skyBase(d); float al = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), sd = max(dot(d, oOrb), 0.); vec3 lit = oCl * (1. - oDark * .5), dim = oCd * (1. - oDark * .42);
      if (oStar > .01 && d.y > 0.) { for (int i = 0; i < 2; i++) { float s = i == 0 ? 70. : 150.; vec2 g = vec2(az * s, d.y * s * 1.1), id = floor(g), f = fract(g) - .5; float r = h21(id + float(i) * 7.); if (r > .86) { vec2 o = vec2(h21(id + 3.), h21(id + 9.)) - .5; float b = smoothstep(.11 + (r - .86) * .5, 0., length(f - o * .7)); c += b * vec3(.8,.88,1.) * (.5 + .5 * sin(uTime * (1. + r * 3.) + r * 90.)) * oStar * (i == 0 ? 1.5 : .6) * smoothstep(0., .16, d.y); } } float mw = exp(-pow((d.y - .5 - d.x * .55) * 3.4, 2.)); c += mw * vec3(.16,.19,.34) * oStar * (.3 + texture2D(tNoise, vec2(az, d.y) * .35).r * .8) * .5; }
      if (oAurora > .01) { float w = texture2D(tNoise, vec2(az * .22 + uTime * .006, .3)).r * .32 + .2, y = d.y - w; float cur = texture2D(tNoise, vec2(az * 1.3 + uTime * .013, .61)).r; float a = smoothstep(0., .03, y) * exp(-max(y, 0.) * 6.) * (.3 + cur * 1.2); c += oAurora * a * mix(vec3(.12, .95, .5), vec3(.5, .25, .9), smoothstep(.05, .34, y)); }
      float disc = smoothstep(cos(.0205), cos(.0175), dot(d, oOrb)), mdisc = smoothstep(cos(.034 * oBig), cos(.034 * oBig - .002), dot(d, oOrb)); c += oOrbCol * disc * 9. * (1. - oMoon) * (1. - oDark); if (oMoon > .01) { vec3 rx = normalize(cross(vec3(0., 1., 0.), oOrb)); vec2 mq = vec2(dot(d, rx), d.y - oOrb.y) * 9. / oBig; float cr = texture2D(tNoise, mq * .5 + .4).r * .35 + .72; c = mix(c, vec3(1., .97, .86) * oOrbCol * 2.1 * cr, mdisc * oMoon * (1. - oDark)); c += oOrbCol * pow(sd, 260.) * .34 * oMoon; }
      // high thin streaks, then two banks of painted cumulus with sunlit crowns
      if (d.y > .015) { vec2 q = d.xz / (d.y + .16); float st = texture2D(tNoise, q * vec2(.045, .13) + uTime * .0007).b * .65 + texture2D(tNoise, q * vec2(.12, .34) + .4).r * .35; float a = smoothstep(.62 - oCloudy * .22, .86, st) * smoothstep(.02, .3, d.y) * (.42 + oCloudy * .3); c = mix(c, mix(lit, oHor + oGlow * .25, .3) , a * .8); }
      for (int i = 0; i < 4; i++) { float k = float(i), sc = 1.5 + k * .95, y0 = .5 - k * .135 - (i == 3 ? .02 : 0.), hg = (.27 - k * .055) * (.75 + oCloudy * .7); if (al < y0 - .03 || al > y0 + hg * 1.7) continue; vec2 q = vec2(az * sc + k * 3.7 + uTime * (.0035 - k * .0007), al * sc * 1.45 + k * 1.3); float up = (al - y0) / hg;
        float mass = texture2D(tNoise, vec2(q.x * .062 + k * .37, k * .23 + .1)).b * 1.25 - .1, D = cum(q), prof = smoothstep(-.05, .05, up + (D - .7) * .12) * (1. - smoothstep(.05, 1.25, up)); float f = D * .62 + mass * 1.15 - 1.06 + oCloudy * .34 + prof * .34 - (1. - prof) * .5 - k * .015; float a = smoothstep(0., .035 + .02 * k, f);
        if (a > .003) { vec2 sv = normalize(vec2(atan(oOrb.x, -oOrb.z) - az, asin(oOrb.y) - al + .16)); float form = (D - cum(q + sv * .075 * sc)) * 3.1, thick = smoothstep(0., .34, f); float lt = clamp(.56 + form + up * .5 - thick * .28, 0., 1.); lt = mix(lt, smoothstep(.25, .75, lt), .5); vec3 cc = mix(dim, lit, lt); cc += oGlow * pow(sd, 6.) * (1. - thick * .8) * .8; cc = mix(cc, skyBase(d), .1 + k * .13); c = mix(c, cc, a * (.97 - k * .06)); } }
      gl_FragColor = vec4(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); s.frustumCulled = false; s.renderOrder = 2 /* after everything solid, so only the sky you see is worked out */; return s;
}

/* ---------- the ground: a fan of cells opening out from the camera, fine at your feet, broad on the horizon ---------- */
const GLSL_OG = `uniform float oGreen, oShore; uniform vec3 oShoreC, uGrassA, uGrassB, uGrassTip, uDry, oPath, oPave, oRock, oRock2, oSand, oCrop; uniform vec4 oGround;
vec2 hh(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec3 vor(vec2 p){ vec2 n = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = hh(n + g); float d = length(g + .15 + o * .7 - f); if (d < a) { b = a; a = d; id = o.x * .7 + o.y * .3; } else if (d < b) b = d; } return vec3(b - a, id, a); }
vec3 meadow(vec2 p){ float a = n1(p * .035), c = n2(p * .11), e = n1(p * .013 + .3); vec3 g = mix(uGrassB, uGrassA, smoothstep(.3, .7, a * .7 + c * .3)); g = mix(g, uGrassTip, smoothstep(.5, .9, e) * .4); return mix(g, uDry, smoothstep(.56, .8, n1(p * .06 + .6)) * .3); }`;
function groundMat() {
  return patch(new THREE.MeshLambertMaterial(), { key: 'o-ground', near: false, noRim: true, noSnow: true, vDecl: 'attribute vec4 lay; varying vec4 vLay;', vBegin: 'vLay = lay;', fDecl: GLSL_OG + 'varying vec4 vLay;', fColor: `
    vec2 p = vWp.xz; vec3 nn = normalize(vWn); float dist = length(vWp - cameraPosition), nA = n2(p * .23), nB = n1(p * .19), wob = (nA - .5) * .4 + (nB - .5) * .3, near = 1. - smoothstep(26., 70., dist);
    vec3 g = meadow(p);
    if (oGround.x > .01) { vec3 v = vor(p * .052 + (n1(p * .02) - .5) * .5); float far = smoothstep(16., 34., dist) * oGround.x; vec3 fc = v.y < .3 ? uGrassA : v.y < .5 ? mix(uGrassB, uGrassA, .4) : v.y < .66 ? oCrop : v.y < .82 ? mix(uDry, uGrassTip, .5) : mix(oPath, uGrassB, .35); float an = v.y * 20.; float ln = .5 + .5 * sin(dot(p, vec2(cos(an), sin(an))) * 5.); fc *= .93 + .1 * ln * (1. - smoothstep(40., 110., dist)); fc *= .9 + .2 * nB; g = mix(g, fc, far * .85); g = mix(g, uGrassB * .42, far * (1. - smoothstep(.03, .055 + dist * .0002, v.x)) * .8); }
    if (oGround.w > .01) g *= 1. + oGround.w * .13 * (smoothstep(-.1, .1, sin(p.x * 1.6 + p.y * .25)) - .5);
    float steep = smoothstep(.83 - oGreen, .6 - oGreen, nn.y + (n2(p * .13 + vWp.y * .1) - .5) * .22); float strat = n2(vec2((p.x + p.y) * .05, vWp.y * .32)) * .6 + n1(vec2((p.x - p.y) * .08, vWp.y * .11)) * .4; vec3 rk = mix(oRock2, oRock, smoothstep(.3, .68, strat)) * (.82 + .36 * n2(p * .3 + vWp.y * .27)); g = mix(g, rk, steep);
    if (oShore > -5.) { float sh = 1. - smoothstep(oShore - .1, oShore + .22, vWp.y + wob * .5); g = mix(g, oShoreC * (.88 + .16 * nA + .1 * n2(p * .9)) * mix(.72, 1., smoothstep(.02, .3, vWp.y)), sh); }
    vec3 dirt = oPath * (.86 + .2 * nA + .1 * n2(p * .7)); float rut = smoothstep(.35, .65, vLay.x + wob * .7); g = mix(g, dirt, rut);
    vec3 pv = oPave * (.9 + .2 * nB); if (vLay.y > .3) { if (oGround.y < .5) { vec3 v = vor(p * 3.7); float e = smoothstep(.02, .2, v.x); pv *= mix(1., mix(.74, .9 + v.y * .24, e), near); } else if (oGround.y < 1.5) { vec2 q = p * vec2(.95, 1.3); q.x += mod(floor(q.y), 2.) * .5; vec2 f = abs(fract(q) - .5), id = floor(q); float e = 1. - smoothstep(.455, .485, max(f.x, f.y)); pv *= mix(1., mix(.74, .88 + .24 * hh(id).x, e), near); } else pv *= .95 + .1 * n2(p * 1.1); } g = mix(g, pv, smoothstep(.42, .58, vLay.y + wob * .12));
    vec3 sn = oSand * (.92 + .16 * nB); sn *= .95 + .08 * sin(p.y * 3. + n1(p * .1) * 14. + p.x * .8); sn = mix(sn, sn * vec3(.6, .56, .55), 1. - smoothstep(.02, .34, vWp.y + wob * .15)); g = mix(g, sn, smoothstep(.4, .6, vLay.z + wob * .5));
    g = mix(g, mix(uGrassB * .5, oPath * .55, .45), vLay.w * .7); g *= mix(vec3(1.), vec3(.5, .74, .74), smoothstep(.02, -.7, vWp.y) * step(.001, oFog.x));
    float line = smoothstep(oGround.z - 7., oGround.z + 7., vWp.y + (n1(p * .02) - .5) * 26.) * smoothstep(.42, .72, nn.y + (n2(p * .06) - .5) * .3); float thin = smoothstep(.6, .8, n1(p * .11 + .7) * .6 + nA * .4); float s = max(line, uSnow * smoothstep(.5, .82, nn.y) * smoothstep(-.02, .1, vWp.y) * (1. - thin * .4)); s *= 1. - max(rut * .55, smoothstep(.4, .6, vLay.y) * .5) * step(line, .5); g = mix(g, mix(vec3(.8, .87, .97), vec3(.95, .97, 1.), nB), s);
    g *= 1. - uWet * .3 * (1. - s); diffuseColor.rgb = g;`, fLight: `{ float pud = uWet * smoothstep(.42, .58, vLay.y + vLay.x) * smoothstep(.42, .62, n1(vWp.xz * .09)); vec3 vd = normalize(vWp - cameraPosition); float fr = pow(1. - max(dot(-vd, normalize(vWn)), 0.), 3.); outgoingLight = mix(outgoingLight, skyBase(normalize(vec3(vd.x, abs(vd.y) + .05, vd.z))), (pud * .7 + uWet * .12 * vLay.y) * fr); }` });
}
/** The land under a scene: h(x, z) and lay(x, z, out[4]) sampled on a fan from (ox, oz). at(x, z) reads it back quickly. */
class Fan {
  constructor(L, ox, oz, q) {
    const NA = this.NA = Math.round(400 * q), NR = this.NR = Math.round(300 * q), A = this.A = 1.16, r0 = this.r0 = .9, r1 = 520; this.lg = Math.log(r1 / r0); this.ox = ox; this.oz = oz; this.L = L; const n = (NA + 1) * (NR + 1), P = this.P = new Float32Array(n * 3), Y = this.Y = new Float32Array(n), M = this.M = new Uint8Array(n * 4); this.row = 0; void n; void P; void Y; void M;
  }
  /** A few rows at a time, so the page never stalls. Returns true when finished. */
  step(ms) { const { NA, NR, A, r0, lg, L, P, Y, M } = this, t0 = performance.now(), o = [0, 0, 0, 0]; while (this.row <= NR) { const j = this.row, r = r0 * Math.exp(j / NR * lg); for (let i = 0; i <= NA; i++) { const a = (i / NA * 2 - 1) * A, x = this.ox + Math.sin(a) * r, z = this.oz - Math.cos(a) * r, k = j * (NA + 1) + i, y = L.h(x, z); P[k * 3] = x; P[k * 3 + 1] = Y[k] = y; P[k * 3 + 2] = z; o[0] = o[1] = o[2] = o[3] = 0; if (L.lay) L.lay(x, z, o, y); for (let c = 0; c < 4; c++) M[k * 4 + c] = clamp(o[c], 0, 1) * 255; } this.row++; if (performance.now() - t0 > ms) return this.row > NR; } return true; }
  ground(mat) {
    const { NA, NR, P } = this, W = NA + 1, N = new Float32Array(P.length), I = new Uint32Array(NA * NR * 6); let k = 0;
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const q = (j * W + i) * 3, a = (j * W + Math.max(0, i - 2)) * 3, b = (j * W + Math.min(NA, i + 2)) * 3, c = (Math.max(0, j - 2) * W + i) * 3, d = (Math.min(NR, j + 2) * W + i) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const l = Math.hypot(nx, ny, nz) || 1; N[q] = nx / l; N[q + 1] = ny / l; N[q + 2] = nz / l; }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * W + i, b = a + W; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; I[k++] = b; }
    this.pa = new THREE.BufferAttribute(P, 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', this.pa); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('lay', new THREE.BufferAttribute(this.M, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); this.N = N; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  water(mat) {   // the same cells wherever the bed is under water, laid flat, each corner knowing how deep it is
    const { NA, NR, P, Y } = this, W = NA + 1, Q = new Float32Array(P.length), D = new Float32Array(Y.length), I = []; for (let i = 0; i < Y.length; i++) { Q[i * 3] = P[i * 3]; Q[i * 3 + 2] = P[i * 3 + 2]; D[i] = -Y[i]; } for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * W + i, b = a + W; if (Y[a] < .06 || Y[a + 1] < .06 || Y[b] < .06 || Y[b + 1] < .06) I.push(a, a + 1, b, a + 1, b + 1, b); } if (!I.length) return null;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Q, 3)); g.setAttribute('deep', new THREE.BufferAttribute(D, 1)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 2; return m;
  }
  look(x, z) { const dx = x - this.ox, dz = this.oz - z, r = Math.hypot(dx, dz), a = Math.atan2(dx, dz), u = clamp((a / this.A * .5 + .5) * this.NA, 0, this.NA - .001), v = clamp(Math.log(Math.max(r, this.r0) / this.r0) / this.lg * this.NR, 0, this.NR - .001); this.i = u | 0; this.j = v | 0; this.fu = u - this.i; this.fv = v - this.j; return this.j * (this.NA + 1) + this.i; }
  at(x, z) { const k = this.look(x, z), W = this.NA + 1, Y = this.Y, a = this.fu, b = this.fv; return (Y[k] * (1 - a) + Y[k + 1] * a) * (1 - b) + (Y[k + W] * (1 - a) + Y[k + W + 1] * a) * b; }
  is(x, z, c) { return this.M[this.look(x, z) * 4 + c] / 255; }
  up(x, z) { return this.N[this.look(x, z) * 3 + 1]; }
}
OP.Fan = Fan;

/* ---------- water: a true mirror, bent by ripples, clear at the edge and deep in the middle ---------- */
function waterMat() {
  return new THREE.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: `attribute float deep; varying float vD; varying vec3 vWp; ${GLSL_COMMON} uniform float oSea; void main(){ vD = deep; vec3 p = position; float s = oSea * smoothstep(.3, 4., deep); p.y += s * (.16 * sin(p.x * .22 + p.z * .3 + uTime * .9) + .1 * sin(p.x * -.35 + p.z * .52 + uTime * 1.3)); vWp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `#define USE_FOG 1
    varying float vD; varying vec3 vWp; ${GLSL_COMMON} ${GLSL_SKY} uniform sampler2D tMirror; uniform vec2 oPx, oFlow; uniform float oMirror, oSea, uIce; uniform vec3 oDeep, oShal;
    void main(){ vec2 p = vWp.xz; vec3 eye = cameraPosition - vWp; float dist = length(eye); vec3 v = eye / dist; float calm = 1. / (1. + dist * .03), t = uTime;
      vec2 w = (vec2(n1(p * .07 + oFlow * t * .05), n1(p * .07 - oFlow.yx * t * .04 + .5)) - .5) * .8 + (vec2(n2(p * .055 - oFlow * t * .09), n2(p * .055 + oFlow * t * .07 + .3)) - .5) * .9 + (vec2(n2(p * .19 + t * .012), n2(p * .19 - t * .014 + .6)) - .5) * .5; w *= mix(.35, 1.5, oSea); vec3 n = normalize(vec3(w.x * (.25 + calm * .5), 1., w.y * (.25 + calm * .5)));
      float fr = .035 + .965 * pow(1. - max(dot(v, n), 0.), 4.2); vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 sky = skyBase(r); vec2 uv = vec2(1. - gl_FragCoord.x * oPx.x, gl_FragCoord.y * oPx.y); vec3 mir = texture2D(tMirror, vec2(uv.x, uv.y) + w * vec2(.035, .075) * (.35 + calm)).rgb; mir = mix(mir, texture2D(tMirror, uv + w * vec2(.05, .13) * (.35 + calm)).rgb, .4); vec3 ref = mix(sky, mir, oMirror);
      float d = max(vD, 0.); vec3 lightIn = uSkyCol * .5 + uSunCol * .5 * max(uSunDir.y, .12); vec3 body = mix(oShal, oDeep, smoothstep(.1, 2.6, d + w.x * .4)) * (.24 + lightIn * .95) * (1. - oDark * .3); float cs = pow(1. - min(texture2D(tNoise, p * .16 + w * .05 + t * .006).a, texture2D(tNoise, p * .19 - w * .06 - t * .005).a), 7.); body += cs * uSunCol * .22 * (1. - smoothstep(.1, 1.2, d)) * (1. - uNight);
      vec3 c = mix(body, ref, clamp(fr * 1.05 + .05, 0., .96)); vec3 hv = normalize(v + uSunDir); float gl = pow(max(dot(normalize(vec3(n.x * 1.4, n.y, n.z * 1.4)), hv), 0.), 420.); c += uSunCol * gl * 6. * (1. - oDark);
      float sh = d + (n2(p * .2 + t * .01) - .5) * .12, wv = fract(d * .85 - t * .09 + n1(p * .04) * 2.); float foam = smoothstep(.11 + .05 * oSea, .015, sh) * (.35 + oSea * .6) + smoothstep(.12, 0., abs(wv - .5)) * smoothstep(1.7, .15, d) * smoothstep(.4, .62, n2(p * .11 + t * .008)) * oSea; foam += smoothstep(.72, .82, n2(p * .07 + t * .02) * .6 + n1(p * .11 - t * .015) * .4) * smoothstep(.55, 1., oSea) * smoothstep(1., 4., d) * calm * 2.; c = mix(c, (uSkyCol * .55 + uSunCol * .7) * vec3(.95, .98, 1.), clamp(foam, 0., 1.) * .85);
      float a = smoothstep(.0, .05, d) * clamp(.5 + d * 1.2 + fr, 0., 1.); if (uIce > .5) { float cr = smoothstep(.06, .0, texture2D(tNoise, p * .05).a); vec3 ic = mix(vec3(.66, .8, .9), vec3(.93, .97, 1.), smoothstep(.4, .7, n1(p * .05))) * (uSkyCol * .5 + uSunCol * .45) - cr * .05; c = mix(ic, ref, fr * .55); a = smoothstep(0., .02, d); }
      gl_FragColor = vec4(c, max(a, clamp(foam, 0., 1.) * smoothstep(-.02, .02, d))); ${FOG} }` });
}

/* ---------- grass: tufts sown only where the lens will see them ---------- */
function grassTuft() { const R = rng('tuft'), P = [], B = [], I = []; for (let b = 0; b < 6; b++) { const an = b / 6 * TAU + R(), r = .02 + R() * .07, q = P.length / 3, h = .6 + R() * .55, ln = .12 + R() * .4; for (const [u, v] of [[-1, 0], [1, 0], [-.74, .5], [.74, .5], [0, 1]]) { P.push(u, v, 0); B.push(an, r, h, ln); } I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('blade', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; }
function grassMat() {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, lights: true, uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights]), U), vertexShader: `#include <common>
    #include <shadowmap_pars_vertex>
    ${GLSL_COMMON} ${GLSL_OG} attribute vec4 blade, spot; attribute float tall; varying vec3 vC, vWp; varying float vK; void main(){ vec2 p = spot.xz; float a = spot.w * 6.283 + blade.x; vec2 dir = vec2(cos(a), sin(a)); float k = position.y, h = tall * blade.z, w = (.011 + .009 * fract(spot.w * 7.)) * (1. + tall); vec3 wp = vec3(p.x + dir.x * blade.y, spot.y - .02, p.y + dir.y * blade.y); float dist = length(wp - cameraPosition); w *= 1. + dist * .035;
      float gust = n1(p * .022 + uTime * .05 * uWind) - .3; vec2 bend = uWind * (gust * 1.7 * uGust + .1 * sin(uTime * 2.1 + spot.w * 40.)) + dir * blade.w * 1.7; wp.xz += vec2(dir.y, -dir.x) * position.x * w; wp.xz += bend * k * k * h * .8; wp.y += h * k * (1. - .3 * min(1., dot(bend, bend)));
      vec3 g = meadow(p); vC = mix(g * .52, mix(g * 1.25, uGrassTip * 1.1, .25 + .4 * fract(spot.w * 13.)), k); vC = mix(vC, vec3(.9, .94, 1.), uSnow * smoothstep(.3, 1., k) * .85); vK = k; vWp = wp; vec3 transformedNormal = normalize(normalMatrix * vec3(0., 1., 0.)); vec4 worldPosition = vec4(wp, 1.);
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix * viewMatrix * worldPosition; }`, fragmentShader: `#define USE_FOG 1
    #include <common>
    #include <packing>
    #include <lights_pars_begin>
    #include <shadowmap_pars_fragment>
    #include <shadowmask_pars_fragment>
    ${GLSL_COMMON} ${GLSL_SKY} varying vec3 vC, vWp; varying float vK; void main(){ float sh = getShadowMask(); vec3 vd = normalize(vWp - cameraPosition); float back = pow(max(dot(vd, uSunDir), 0.), 3.); vec3 li = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        li += hemisphereLights[0].skyColor;
      #endif
      #if NUM_DIR_LIGHTS > 0
        li += directionalLights[0].color * (max(uSunDir.y, .16) * .85 + .14 * vK + back * 1.7 * vK) * sh;
      #endif
      vec3 c = vC * li * RECIPROCAL_PI; c *= mix(1., .74 + .26 * cloudShade(vWp.xz), 1. - uNight); gl_FragColor = vec4(c, 1.); ${FOG} }` });
}

/* ---------- falling things: snow, rain, petals, leaves; sparks and fireflies ---------- */
function fallMesh() {
  const N = 1500, g = new THREE.InstancedBufferGeometry(), R = rng('fall'), s = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) s[i] = R(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
  const u = { oKind: { value: 0 }, oAmt: { value: 0 }, oC1: { value: C3('#fff') }, oC2: { value: C3('#fff') } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: Object.assign(u, U), vertexShader: `attribute vec4 seed; ${GLSL_COMMON} uniform float oKind, oAmt; varying vec2 vQ; varying float vA, vS; void main(){ float on = step(seed.w, oAmt), sp = oKind < .5 ? 1. + seed.z : oKind < 1.5 ? 15. : oKind < 2.5 ? .6 + seed.z * .5 : -.12; vec3 far = oKind > 2.5 ? vec3(34., 5., 34.) : vec3(38., 17., 38.), p = seed.xyz * far; p.y -= uTime * sp; p.xz += uWind * uTime * (oKind < .5 ? .7 : 1.1) + (oKind == 1. ? 0. : 1.) * vec2(sin(uTime * (1.1 + seed.w) + seed.x * 40.), cos(uTime * (.9 + seed.y) + seed.z * 40.)) * .6; vec3 o = cameraPosition - far * vec3(.5, oKind > 2.5 ? .7 : .42, .86); p = o + mod(p - o, far); vec4 mv = viewMatrix * vec4(p, 1.); float sz = (oKind < .5 ? .018 + seed.w * .03 : oKind < 1.5 ? .008 : oKind < 2.5 ? .045 + seed.w * .03 : .035) * on; vec2 q = position.xy; if (oKind > 1.5 && oKind < 2.5) { float a = uTime * (1. + seed.x * 2.) + seed.y * 6.; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; q.x *= .3 + .7 * abs(sin(uTime * 2. + seed.z * 9.)); } if (oKind > .5 && oKind < 1.5) q.y *= 34.; mv.xy += q * sz; vQ = position.xy; vA = smoothstep(-1.2, -3.4, mv.z) * (oKind > 2.5 ? pow(max(0., sin(uTime * (1. + seed.z) + seed.w * 50.)), 3.) : 1.); vS = seed.w * 7.; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vQ; varying float vA, vS; ${GLSL_COMMON} uniform float oKind; uniform vec3 oC1, oC2; void main(){ float d = length(vQ), a = oKind < .5 ? smoothstep(1., .3, d) * .9 : oKind < 1.5 ? smoothstep(1., 0., abs(vQ.x)) * .26 : oKind < 2.5 ? step(length(vec2(vQ.x, vQ.y * (1.4 + vQ.x * .5))), .82) : smoothstep(1., .1, d); if (a * vA < .02) discard; vec3 c = mix(oC1, oC2, fract(vS)); c *= oKind > 2.5 ? vec3(3.) : uSkyCol * .5 + uSunCol * .5 + .1; gl_FragColor = vec4(c, a * vA); }` })); m.frustumCulled = false; m.renderOrder = 6; m.userData.u = u; return m;
}

/* ---------- the lens: glow, sun shafts, a shallow focus, the grade ---------- */
const FS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
class Lens {
  constructor(r) { this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const tri = this.tri = new THREE.PlaneGeometry(2, 2), mk = (f, u) => { const m = new THREE.Mesh(tri, new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; return m; }, v = (value) => ({ value });
    this.down = mk('varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb; gl_FragColor = vec4(min(c * .25, vec3(12.)), 1.); }', { t: v(null), px: v(new THREE.Vector2()) });
    this.blur = mk('varying vec2 vUv; uniform sampler2D t; uniform vec2 d; uniform float cut; void main(){ vec3 c = texture2D(t, vUv).rgb * .227 + (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * .316 + (texture2D(t, vUv + d * 3.23).rgb + texture2D(t, vUv - d * 3.23).rgb) * .0703; if (cut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(cut, cut * 2.4, l); } gl_FragColor = vec4(c, 1.); }', { t: v(null), d: v(new THREE.Vector2()), cut: v(0) });
    this.rays = mk('varying vec2 vUv; uniform sampler2D t, z; uniform vec2 sun; void main(){ vec2 d = (sun - vUv) / 22.; vec2 p = vUv; vec3 s = vec3(0.); float w = 1.; for (int i = 0; i < 22; i++) { p += d; vec2 q = clamp(p, .002, .998); float sky = step(.99999, texture2D(z, q).r); vec3 c = min(texture2D(t, q).rgb, vec3(3.)); s += c * sky * w * smoothstep(.55, .05, length((q - sun) * vec2(1.7, 1.))); w *= .955; } gl_FragColor = vec4(s / 22., 1.); }', { t: v(null), z: v(null), sun: v(new THREE.Vector2()) });
    const F = this.F = { t: v(null), z: v(null), b: v(null), g1: v(null), g2: v(null), ry: v(null), uNight: U.uNight, uTime: U.uTime, rayI: v(0), rayC: v(C3('#fff')), focus: v(new THREE.Vector4(30, 60, .5, 320)), asp: v(1), fade: v(1), expo: v(1), mood: v(0), lo: v(C3('#0a1a30')), hi: v(C3('#fff2dc')), dof: v(1) };
    this.fin = mk(`varying vec2 vUv; uniform sampler2D t, z, b, g1, g2, ry; uniform float uNight, uTime, rayI, asp, fade, expo, mood, dof; uniform vec4 focus; uniform vec3 rayC, lo, hi; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 film(vec3 x){ x *= .78; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){ vec3 c = texture2D(t, vUv).rgb; if (dof > .01) { float zz = texture2D(z, vUv).r, n = focus.z, f = focus.w, d = n * f / (f - zz * (f - n)); float nearB = smoothstep(focus.x * .42, focus.x * .12, d), farB = smoothstep(focus.y, focus.y * 5., d) * .42; float edge = smoothstep(.33, .52, abs(vUv.y - .47)) * .28; c = mix(c, texture2D(b, vUv).rgb, clamp(max(max(nearB, farB), edge) * dof, 0., 1.)); }
        c += texture2D(g1, vUv).rgb * mix(.16, .5, uNight) + texture2D(g2, vUv).rgb * mix(.16, .55, uNight) + texture2D(ry, vUv).rgb * rayC * rayI; c *= expo; { float g = max(0., c.g - max(c.r, c.b)); c.r += g * .3; c.g -= g * .16; c.b += g * .06; } float l0 = max(c.r, max(c.g, c.b)); c = mix(film(c), film(vec3(l0)) * c / max(l0, .0001), .45);
        float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, mix(1.13, .74, mood)); c *= mix(vec3(1.), hi, smoothstep(.3, .95, l) * .8); c += lo * .07 * (1. - smoothstep(0., .5, l)); c = mix(c, c * c * (3. - 2. * c), .3 + .15 * mood);
        vec2 q = (vUv - .5) * vec2(min(1.25, asp * .62), 1.); c *= mix(mix(.62, .46, mood), 1., smoothstep(1., .3, length(q))); c *= fade; c = mix(c * 12.92, 1.055 * pow(max(c, vec3(.0001)), vec3(1. / 2.4)) - .055, step(.0031308, c)); gl_FragColor = vec4(c + (h(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * mix(.014, .036, mood), 1.); }`, F); }
  size(w, h, q) { if (this.w === w && this.h === h && this.q === q) return; this.free(); this.w = w; this.h = h; this.q = q; const big = w * h > 3.4e6, T = (k, o) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k)), Object.assign({ type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F', depthBuffer: false }, o)); this.rt = T(1, { samples: q > .8 && !big ? 4 : q > .5 ? 2 : 0, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.h1 = T(2); this.h2 = T(2); this.a = T(4); this.b = T(4); this.c = T(14); this.d = T(14); this.e = T(4); this.mir = T(q > .8 && !big ? 1.6 : q > .8 ? 2.2 : 2.6, { depthBuffer: true, samples: q > .8 ? 2 : 0 }); K.tMirror.value = this.mir.texture; K.oPx.value.set(1 / w, 1 / h); U.uRes.value.set(w, h); }
  free() { for (const k of ['rt', 'h1', 'h2', 'a', 'b', 'c', 'd', 'e', 'mir']) if (this[k]) { if (this[k].depthTexture) this[k].depthTexture.dispose(); this[k].dispose(); this[k] = null; } this.w = 0; }
  dispose() { this.free(); for (const m of [this.down, this.blur, this.rays, this.fin]) m.material.dispose(); this.tri.dispose(); }
  pass(m, to) { this.r.setRenderTarget(to); this.r.render(m, this.cam); }
  finish(cam, orb, on) {
    const r = this.r, F = this.F, D = this.down.material.uniforms, B = this.blur.material.uniforms, bl = (s, d, x, y, cut) => { B.t.value = s.texture; B.d.value.set(x / d.width, y / d.height); B.cut.value = cut || 0; this.pass(this.blur, d); }, dn = (s, d) => { D.t.value = s.texture; D.px.value.set(.5 / s.width, .5 / s.height); this.pass(this.down, d); };
    dn(this.rt, this.h1); if (on.dof) { bl(this.h1, this.h2, 1.5, 0); bl(this.h2, this.h1, 0, 1.5); } dn(this.h1, this.a); const s = this._s || (this._s = V3()); s.copy(orb).multiplyScalar(100).add(cam.position).project(cam); const seen = s.z < 1 && Math.abs(s.x) < 1.35 && Math.abs(s.y) < 1.4; F.rayI.value = seen && on.rays ? this.rayWant || 0 : 0; if (F.rayI.value > .01) { const Y = this.rays.material.uniforms; Y.t.value = this.a.texture; Y.z.value = this.rt.depthTexture; Y.sun.value.set(s.x * .5 + .5, s.y * .5 + .5); this.pass(this.rays, this.e); }
    bl(this.a, this.b, 1, 0, lerp(1.15, .5, U.uNight.value)); bl(this.b, this.a, 0, 1); bl(this.a, this.c, 1, 0); bl(this.c, this.d, 0, 1.6); bl(this.d, this.c, 1.9, 0); F.t.value = this.rt.texture; F.z.value = this.rt.depthTexture; F.b.value = this.h1.texture; F.g1.value = this.a.texture; F.g2.value = this.c.texture; F.ry.value = this.e.texture; F.dof.value = on.dof ? this.dofWant : 0; F.asp.value = this.w / this.h; this.pass(this.fin, null);
  }
}
OP.parts = { Fan, skyDome, groundMat, waterMat, grassTuft, grassMat, fallMesh, Lens };
OP.GLSL_SKY = GLSL_SKY; OP.C3 = C3; OP.V3 = V3;
}
