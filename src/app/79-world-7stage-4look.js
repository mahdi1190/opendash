/* ============================================================
   WORLD STAGE, the look: the light a painted scene is finished with on the graphics card (docs/dev/WORLD_LOOK.md).
   Private names: _wsl (pure part), _wsg (the stage). The pure part loads in Node; the rest is browser only.

   The bake paints every object flat in the light of its hour. This file adds what the air and a lens do to it, on the finished
   frame, as one filter on the stage's camera (Phaser 4.2.1 render nodes, no copy to the CPU):
     1. LIGHT   the frame at a quarter size: what is brighter than the threshold (rgb) and the plain brightness (alpha)
     2. GLOW    that picture halved three times and built up again (a dual-filter blur): a soft, wide glow from few samples
     3. SHAFTS  the sky's light smeared away from the sun, held back by everything that stands in front of the sky
     4. FINISH  the frame + glow + shafts + the sun's veil, the cloud shadows on the ground, local contrast, then the grade
                (exposure, contrast, a split tone, saturation), a soft vignette and a dither (no bands in the sky)
   and, between the world's own depths, banks of MIST: each lies behind what is nearer than it, people included.

   worldLookAt(L, own) is the whole art direction: a pure function of the light (the real sun, cloud, weather and season of the
   moment) and the scene's own `look` ({ glow: 1.2, mist: 0 ... } multiplies, `set: { ... }` replaces). No scene needs one.
   The governor (0core) takes it down with the frame rate: tier 1 without the shafts, tier 2 the grade alone, tier 3 nothing.
   ============================================================ */

/** Every number of a look, with what it means and its range (the studio's sliders are made from this table). */
const WORLD_LOOK_PARAMS = Object.freeze({
  exposure: [0.5, 1.8, 'Brightness'], contrast: [0, 1, 'Contrast'], saturation: [0, 1.8, 'Colour'], warmth: [-1, 1, 'Warm highlights'], cool: [0, 1, 'Cool shadows'],
  lift: [0, 0.2, 'Lifted shadows'], glow: [0, 1.5, 'Glow'], threshold: [0.2, 1, 'Glow from brightness'], shafts: [0, 1.5, 'Sun shafts'], veil: [0, 1, 'Sun haze'],
  mist: [0, 1, 'Mist'], clouds: [0, 0.6, 'Cloud shadows'], clarity: [0, 0.6, 'Local contrast'], vignette: [0, 0.8, 'Vignette'],
});
const _wslC = (v, a, b) => Math.max(a, Math.min(b, v));
const _wslS = (a, b, v) => { const k = _wslC((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const _wslHex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); const n = m ? parseInt(m[1], 16) : 0xffffff; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const _wslMix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** The look of a moment. L: the scene's light (sceneLightV2); own: the scene's `look`. -> every WORLD_LOOK_PARAMS number + sunCol, mistCol, hot, cold. */
function worldLookAt(L, own) {
  L = L || {};
  const alt = Number.isFinite(L.alt) ? L.alt : 30, cover = _wslC(L.cover || 0, 0, 1), dark = _wslC(L.dark || 0, 0, 1), wx = L.wx || {};
  const g = typeof sceneGradeAt === 'function' ? sceneGradeAt(L) : { golden: 0, dusk: 0 }, golden = g.golden, dusk = g.dusk, night = _wslS(0.35, 0.95, dark), day = (1 - night) * (1 - dusk);
  const wet = wx.rain || wx.snow || /rain|snow|fog|mist|drizzle|shower/.test(String(wx.kind || wx.cond || '')) ? 1 : 0, clear = 1 - _wslS(0.35, 0.85, cover);
  const hour = Number.isFinite(L.localHour) ? L.localHour : 12, early = alt > -4 && hour < 11 ? 1 - _wslS(8, 26, alt) : 0, low = 1 - _wslS(6, 34, Math.max(0, alt));
  const k = {
    exposure: 1.02 + 0.05 * golden * day + 0.55 * night + 0.25 * dusk, contrast: 0.42 * day * (0.55 + 0.45 * clear) + 0.16 * golden + 0.1 * night + 0.32 * dusk,
    saturation: 1.02 + 0.03 * clear * day - 0.04 * golden - 0.08 * wet + 0.1 * night, warmth: 0.16 * clear * day + 0.22 * golden + 0.25 * dusk + 0.55 * night - 0.1 * wet, cool: 0.3 * day + 0.45 * golden + 0.5 * dusk + 0.45 * night,
    lift: 0.012 * day + 0.03 * night + 0.02 * dusk + 0.03 * wet, glow: 0.3 * day + 0.12 * golden + 0.55 * dusk + 0.75 * night, threshold: 0.8 * (1 - night) + 0.5 * night + 0.06 * golden,
    shafts: alt > -1 ? (0.3 * low + 0.65 * golden + 0.12) * clear * (1 - night) : 0, veil: alt > -5 ? (0.12 + 0.3 * low + 0.3 * golden) * (0.35 + 0.65 * clear) * (1 - night) : 0,
    mist: _wslC(0.08 + 0.4 * early * (0.4 + 0.6 * clear) + 0.24 * golden + 0.3 * wet + 0.18 * dusk + 0.14 * night, 0, 1), clouds: 0.26 * day * (1 - wet) * _wslS(0.02, 0.2, cover) * (1 - _wslS(0.6, 0.85, cover)),
    clarity: 0.18 * day + 0.12 * golden + 0.1 * night, vignette: 0.16 + 0.1 * golden + 0.16 * night + 0.1 * dusk,
  };
  const warm = _wslHex(L.lowSun || '#ffe2b0'), haze = _wslHex(L.haze || '#c9dbe0');
  const o = own && typeof own === 'object' ? own : {}, set = o.set && typeof o.set === 'object' ? o.set : {}, out = {};
  for (const id of Object.keys(WORLD_LOOK_PARAMS)) {
    const R = WORLD_LOOK_PARAMS[id], v = Number.isFinite(set[id]) ? set[id] : k[id] * (Number.isFinite(o[id]) ? o[id] : 1);
    out[id] = Math.round(_wslC(v, R[0], R[1]) * 1e4) / 1e4;
  }
  out.sunCol = _wslMix([1, 0.96, 0.86], _wslMix(warm, [1, 0.72, 0.4], 0.4), _wslC(golden + dusk + 0.4 * low, 0, 1));
  out.mistCol = _wslMix(_wslMix(haze, [1, 1, 1], 0.25 * day), out.sunCol, 0.35 * golden);
  out.hot = _wslMix([1.06, 1.0, 0.9], [1.12, 0.98, 0.8], _wslC(golden + dusk * 0.6 + night, 0, 1));
  out.cold = _wslMix([0.93, 0.99, 1.1], [0.84, 0.97, 1.22], _wslC(night + dusk * 0.7 + golden * 0.3, 0, 1));
  return out;
}

/* ---------- the shaders ---------- */
const _WSG_LOOK_HEAD = '#pragma phaserTemplate(shaderName)\nprecision highp float;\nuniform sampler2D uMainSampler;\nvarying vec2 outTexCoord;\n#pragma phaserTemplate(fragmentHeader)\n';
const _WSG_LOOK_GLSL = {
  // 1. a quarter-size picture: rgb the light above the threshold (soft knee), a the plain brightness
  light: `uniform vec2 uPx; uniform float uThreshold;
void main() {
  vec3 c = vec3(0.0);
  c += texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, -1.0)).rgb; c += texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, -1.0)).rgb;
  c += texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, 1.0)).rgb; c += texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  float m = max(c.r, max(c.g, c.b)), k = smoothstep(uThreshold - 0.12, uThreshold + 0.22, m);
  gl_FragColor = vec4(c * k, dot(c, vec3(0.299, 0.587, 0.114)));
}`,
  // 2. the dual-filter blur, down and up
  down: `uniform vec2 uPx;
void main() {
  vec4 c = texture2D(uMainSampler, outTexCoord) * 4.0;
  c += texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, -1.0)); c += texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, -1.0));
  c += texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, 1.0)); c += texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, 1.0));
  gl_FragColor = c / 8.0;
}`,
  up: `uniform vec2 uPx; uniform sampler2D uOver; uniform float uKeep;
void main() {
  vec4 c = texture2D(uMainSampler, outTexCoord + uPx * vec2(-2.0, 0.0)) + texture2D(uMainSampler, outTexCoord + uPx * vec2(2.0, 0.0));
  c += texture2D(uMainSampler, outTexCoord + uPx * vec2(0.0, -2.0)) + texture2D(uMainSampler, outTexCoord + uPx * vec2(0.0, 2.0));
  c += 2.0 * (texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, 1.0)) + texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, 1.0)));
  c += 2.0 * (texture2D(uMainSampler, outTexCoord + uPx * vec2(-1.0, -1.0)) + texture2D(uMainSampler, outTexCoord + uPx * vec2(1.0, -1.0)));
  gl_FragColor = mix(c / 12.0, texture2D(uOver, outTexCoord), uKeep);
}`,
  // 3. the shafts: the open sky's light near the sun, smeared away from it (24 steps, jittered so no step shows)
  shafts: `uniform sampler2D uSky; uniform vec2 uSun; uniform float uAspect;
float open(vec2 p) {
  vec2 d = (p - uSun) * vec2(uAspect, 1.0);
  return texture2D(uSky, clamp(p, 0.002, 0.998)).r * exp(-dot(d, d) * 9.0);
}
void main() {
  vec2 to = (uSun - outTexCoord), step1 = to * min(1.0, 0.9 / max(0.001, length(to * vec2(uAspect, 1.0)))) / 24.0;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 p = outTexCoord + step1 * n;
  float s = 0.0, w = 1.0, W = 0.0;
  for (int i = 0; i < 24; i++) { s += open(p) * w; W += w; w *= 0.965; p += step1; }
  s /= W;
  gl_FragColor = vec4(s, s, s, 1.0);
}`,
  // 4. the finish
  finish: `uniform sampler2D uGlow; uniform sampler2D uShafts; uniform sampler2D uSky;
uniform vec4 uA;    // exposure, contrast, saturation, warmth
uniform vec4 uB;    // cool, lift, glow, shafts
uniform vec4 uC;    // veil, cloud shadows, clarity, vignette
uniform vec4 uGeo;  // the sun (uv), the horizon (uv, down), aspect
uniform vec3 uSunCol; uniform vec3 uHot; uniform vec3 uCold;
uniform vec3 uMove; // the clouds' drift (x, z), the whole look's strength
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec4 src = texture2D(uMainSampler, outTexCoord);
  vec3 c = src.rgb;
  vec4 glow = texture2D(uGlow, outTexCoord);
  float sky = texture2D(uSky, outTexCoord).r;
  // (the texture runs bottom up)
  float down = 1.0 - outTexCoord.y, d = down - uGeo.z;
  // the shadows of the clouds, lying on the ground in perspective (far off they run together, and the walls stay clear)
  if (uC.y > 0.001) {
    float dd = max(d, 0.06);
    vec2 q = vec2((outTexCoord.x - 0.5) * uGeo.w / dd, 1.0 / dd) * 0.23 + uMove.xy;
    float n = noise(q) * 0.65 + noise(q * 2.03 + 7.1) * 0.35;
    c *= 1.0 - uC.y * smoothstep(0.42, 0.66, n) * smoothstep(0.03, 0.2, d) * (1.0 - sky);
  }
  // local contrast: away from the soft picture's brightness (never on the open sky: no rim along a roof)
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c *= 1.0 + clamp((l - glow.a) * uC.z * 1.6, -0.22, 0.22) * (1.0 - sky);
  // the light in the air
  vec2 s = (outTexCoord - uGeo.xy) * vec2(uGeo.w, 1.0);
  float ray = texture2D(uShafts, outTexCoord).r, q2 = dot(s, s);
  float veil = (exp(-q2 * 4.5) * 0.24 + exp(-q2 * 60.0) * 0.3) * uC.x + ray * ray * uB.w * 0.62;
  c = 1.0 - (1.0 - clamp(c, 0.0, 1.0)) * (1.0 - clamp(uSunCol * veil, 0.0, 0.9));
  c = 1.0 - (1.0 - c) * (1.0 - clamp(glow.rgb * mix(vec3(1.0), uHot * uHot, uA.w) * uB.z, 0.0, 0.95));
  // the grade
  // (brighter without burning: the darks and middles rise, what is already bright keeps its colour)
  c = c * uA.x / (1.0 + c * (uA.x - 1.0));
  c = mix(c, c * c * (3.0 - 2.0 * min(c, 1.0)), uA.y);
  l = clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
  c = mix(vec3(l), c, uA.z);
  c *= mix(vec3(1.0), uCold, uB.x * (1.0 - smoothstep(0.05, 0.6, l)));
  c *= mix(vec3(1.0), uHot, uA.w * smoothstep(0.35, 0.95, l));
  c = c + uCold * uB.y * (1.0 - l);
  // a shoulder: the highlights roll off instead of clipping
  c = mix(c, 1.0 - exp(-(c - 0.8) / 0.2) * 0.2, step(0.8, c));
  vec2 v = (outTexCoord - 0.5) * vec2(1.0, 0.92);
  c *= 1.0 - uC.w * smoothstep(0.18, 0.62, dot(v, v) * 1.5);
  c = mix(src.rgb, c, uMove.z);
  c += (hash(gl_FragCoord.xy * 0.731) - 0.5) / 170.0;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`,
};

/* ---------- the filter ---------- */
/** The render nodes, made once per page from the loaded engine (a game's config takes the constructors: _wsgGame). */
let _wsgLookNodes = null;
function _wsgLookConfig(Ph) {
  if (_wsgLookNodes) return _wsgLookNodes;
  const N = Ph.Renderer && Ph.Renderer.WebGL && Ph.Renderer.WebGL.RenderNodes;
  if (!N || !N.BaseFilterShader || !N.BaseFilter) return {};
  const zero = new Ph.Geom.Rectangle();
  const pass = (key, tex, uni) => class extends N.BaseFilterShader {
    constructor(manager) { super('WorldLook-' + key, manager, null, _WSG_LOOK_HEAD + _WSG_LOOK_GLSL[key]); }
    setupTextures(c, t) { tex.forEach((k, i) => { t[i + 1] = c[k]; }); }
    setupUniforms(c) { const p = this.programManager; tex.forEach((k, i) => p.setUniform('u' + k[0].toUpperCase() + k.slice(1), i + 1)); const u = uni(c); for (const k in u) p.setUniform(k, u[k]); }
  };
  const nodes = {
    WorldLookLight: pass('light', [], c => ({ uPx: c.px, uThreshold: c.k.threshold })),
    WorldLookDown: pass('down', [], c => ({ uPx: c.px })),
    WorldLookUp: pass('up', ['over'], c => ({ uPx: c.px, uKeep: c.keep })),
    WorldLookShafts: pass('shafts', ['sky'], c => ({ uSun: c.sun, uAspect: c.aspect })),
    WorldLookFinish: pass('finish', ['glow', 'shafts', 'sky'], c => { const k = c.k; return { uA: [k.exposure, k.contrast, k.saturation, k.warmth], uB: [k.cool, k.lift, c.glowK * k.glow, c.shaftK * k.shafts],
      uC: [k.veil, k.clouds, c.glowK * k.clarity, k.vignette], uGeo: [c.sun[0], c.sun[1], c.horizon, c.aspect], uSunCol: k.sunCol, uHot: k.hot, uCold: k.cold, uMove: [c.drift[0], c.drift[1], c.strength] }; }),
    // the whole filter: input (the frame) -> output (the screen). Every step's picture goes back to the engine's pool
    WorldLook: class extends N.BaseFilter {
      constructor(manager) { super('WorldLook', manager); }
      run(c, input, output, padding) {
        this.onRunBegin(output);
        const M = this.manager, pool = M.renderer.drawingContextPool, W = input.width, H = input.height, held = [];
        const get = (n) => pool.get(Math.max(2, Math.round(W / n)), Math.max(2, Math.round(H / n)));
        const keep = (x) => { x.lock(this); held.push(x); return x; };
        const run = (node, from, n) => { from.lock(this); const to = M.getNode(node).run(c, from, get(n), zero); from.unlock(this); return keep(to); };
        const blank = c.blank;
        c.glow = blank; c.shafts = blank;
        if (c.glowK > 0.002) {
          c.px = [1 / W, 1 / H];
          const a = run('WorldLookLight', input, 4);
          const px = (x) => { c.px = [0.5 / x.width, 0.5 / x.height]; return x; };
          const b = run('WorldLookDown', px(a), 8), d = run('WorldLookDown', px(b), 16), e = run('WorldLookDown', px(d), 32);
          c.over = d.texture; c.keep = 0.35; const f = run('WorldLookUp', px(e), 16);
          c.over = b.texture; c.keep = 0.3; const g = run('WorldLookUp', px(f), 8);
          c.over = a.texture; c.keep = 0.22; c.glow = run('WorldLookUp', px(g), 4).texture;
        }
        if (c.shaftK * c.k.shafts > 0.002) {
          const s = run('WorldLookShafts', input, 4);
          c.px = [0.5 / s.width, 0.5 / s.height];
          c.shafts = run('WorldLookDown', s, 6).texture;
        }
        const out = M.getNode('WorldLookFinish').run(c, input, output, padding);
        for (const x of held) x.unlock(this, true);
        this.onRunEnd(out);
        return out;
      }
    },
  };
  _wsgLookNodes = nodes;
  return nodes;
}
/** Is the look on (Settings > Animations; the tools' window.__worldLook === false)? */
function worldLookOn() {
  try { if (window.__worldLook === false) return false; if (window.__sceneOpts && window.__sceneOpts.renderer) return window.__sceneOpts.look !== false; return typeof animLook !== 'function' || animLook().finish !== false; } catch (e) { return true; }
}
/** The filter on the stage's camera (the scene exists). A camera that cannot take it leaves the stage as it was. */
function _wsgLookInit(st) {
  st.look = null;
  try {
    if (!worldLookOn() || typeof Phaser === 'undefined' || !_wsgLookNodes) return;
    const cam = st.scene.cameras.main, c = new Phaser.Filters.Controller(cam, 'WorldLook');
    c.setPaddingOverride(0, 0, 0, 0);
    const T = _wsgTexUp(st, _wsgLookCanvas(2, 2, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 2, 2); }), 'fixed');
    Object.assign(c, { k: worldLookAt(null, null), blank: st.scene.textures.get(T.key).get().glTexture, sun: [0.5, 1], horizon: 0.5, aspect: 1.78, drift: [0, 0], strength: 1, glowK: 1, shaftK: 1 });
    c.sky = c.blank; c.glow = c.blank; c.shafts = c.blank; c.over = c.blank;
    cam.filters.external.add(c);
    st.look = { c, cam, env: null, k: null, key: '', mist: [] };
  } catch (e) { st.look = null; st.st.errors.push('look: ' + (e && e.message)); }
}
function _wsgLookCanvas(w, h, draw) { const c = _wsgCv(w, h); draw(c.getContext('2d')); return c; }
/**
 * The open sky of a bake: white where nothing stands before it, black elsewhere (an eighth of the frame; people are not in it). Drawn from the
 * bake's own bitmaps, once per bake.
 */
function _wsgLookSky(env, S) {
  const out = env.out, W = Math.max(8, Math.round(out.W / 8)), H = Math.max(8, Math.round(out.H / 8)), c = _wsgCv(W, H), g = c.getContext('2d', { willReadFrequently: true });
  g.scale(W / out.W, H / out.H);
  for (const q of out.groups || []) if (q.c) g.drawImage(q.c, q.x || 0, q.y || 0, q.w || q.c.width, q.h || q.c.height);
  for (const o of (S && S.chunks) || []) if (o.c) g.drawImage(o.c, o.x, o.y);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  // clear of the ground: below the horizon nothing is sky (a pond's surface is baked apart from its bed)
  const cam = env.cam || (S && S.cam), hz = cam && Number.isFinite(cam.horizon) ? cam.horizon : 560, y = (hz * out.vs + out.oy) * H / out.H;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, Math.max(0, y), W, H);
  return c;
}
/** A bank of mist: soft puffs, thickest a little above the ground, gone at the top (white; the look tints it). Made once per game. */
function _wsgLookMistTex(st) {
  if (st.lookMist) return st.lookMist;
  const W = 512, H = 128, c = _wsgLookCanvas(W, H, (g) => {
    const r = _wslRnd(97);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = H * (0.45 + 0.5 * r()), R = 26 + r() * 60, a = 0.05 + 0.12 * r();
      for (const dx of [-W, 0, W]) { const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, R); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + dx - R, y - R, 2 * R, 2 * R); }
    }
    g.globalCompositeOperation = 'destination-in';
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.35, 'rgba(0,0,0,.4)'); v.addColorStop(0.8, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  });
  return (st.lookMist = _wsgTexUp(st, c, 'fixed'));
}
function _wslRnd(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const _WSG_LOOK_MIST_Z = [150, 70, 34, 18];   // the banks' distances (m), far to near
/** The banks of mist in the depth order: each just before the first thing nearer than it. order: P.order with its depths. */
function _wsgLookMist(st, env, S, P, t) {
  const X = st.look;
  if (!X || !X.k || st.gov.tier >= 3) { if (X) for (const i of X.mist) i.setVisible(false); return; }
  const k = X.k.mist * (X.c.strength || 0), cam = env.cam || S.cam, out = env.out, tx = k > 0.01 && cam && Number.isFinite(cam.horizon) ? _wsgLookMistTex(st) : null;
  if (!tx) { for (const i of X.mist) i.setVisible(false); return; }
  const zOf = (it) => { const r = it.ref; if (!r) return null; const z = it.kind === 'chunk' ? r.z0 : r.z != null ? r.z : r.ent && r.ent.z; return Number.isFinite(z) ? z : it.kind === 'chunk' ? Infinity : null; };
  const at = _WSG_LOOK_MIST_Z.map(() => -1);
  P.order.forEach((it, i) => { const z = zOf(it); if (z == null) return; _WSG_LOOK_MIST_Z.forEach((m, j) => { if (at[j] < 0 && z < m) at[j] = i; }); });
  const n = X.k.mistCol.map(v => Math.round(_wslC(v, 0, 1) * 255)), col = (n[0] << 16) | (n[1] << 8) | n[2];
  _WSG_LOOK_MIST_Z.forEach((z, j) => {
    let img = X.mist[j];
    if (!img) img = X.mist[j] = st.scene.add.image(0, 0, tx.key).setOrigin(0, 1);
    const f = cam.f || 800, yg = cam.horizon + f * (cam.eye || 1.6) / z, tall = Math.max(26, f * (z > 60 ? 13 : 4.5) / z);
    // its foot a little below the ground line at that distance: the bank lies on the ground, never cut along a line
    const y = (yg + tall * 0.2) * out.vs + out.oy, h = tall * 1.2 * out.vs, w = out.W * (1.5 + 0.25 * j);
    img.setVisible(at[j] >= 0); if (at[j] < 0) return;
    img.setPosition(-(w - out.W) * (0.5 + 0.5 * Math.sin(t * (0.011 + 0.004 * j) + j * 1.9)), y).setDisplaySize(w, h).setTint(col).setAlpha(_wslC(k * [0.95, 0.8, 0.6, 0.42][j], 0, 1)).setDepth(WSG_D_ORDER + at[j] - 0.5);
  });
}
/** Each frame: the look of the light now, eased (a new light, a governor step and the first moment never switch it). */
function _wsgLookFrame(st, env, t, warming) {
  const X = st.look;
  if (!X) return;
  const c = X.c, S = env._wfr, out = env.out, L = env.Lnow || env.L || out.L || {};
  if (X.env !== env) {
    X.env = env;
    try {
      const sky = _wsgTexUp(st, _wsgLookSky(env, S), 'static'), old = X.sky;
      if (sky) { sky.refs++; c.sky = st.scene.textures.get(sky.key).get().glTexture; X.sky = sky; if (old) { old.refs--; _wsgTexDrop(st, old); } }
    } catch (e) { st.st.errors.push('look sky: ' + (e && e.message)); }
  }
  if (X.own === undefined) { X.own = null; try { const l = worldHostLive(st.data.id); X.own = (l && l.spec && l.spec.look) || null; } catch (e) { /* no look of its own */ } }
  const own = Object.assign({}, X.own, typeof window !== 'undefined' && window.__worldLook), want = worldLookAt(L, own);
  const now = _wsgNow(), dt = X.at ? Math.min(0.1, (now - X.at) / 1000) : 0, e = !st.shown || st.forceT != null || !X.k ? 1 : 1 - Math.exp(-dt / 0.35);
  X.at = now;
  if (!X.k) X.k = want;
  else for (const id in want) X.k[id] = Array.isArray(want[id]) ? _wslMix(X.k[id], want[id], e) : X.k[id] + (want[id] - X.k[id]) * e;
  c.k = X.k;
  const tier = st.gov.tier, go = (from, to) => (Math.abs(to - from) < 0.004 ? to : from + (to - from) * e);
  c.glowK = go(c.glowK, tier >= 2 ? 0 : 1); c.shaftK = go(c.shaftK, tier >= 1 ? 0 : 1);
  // the light comes up over the first second and a half: the kept still under the stage is the plain picture
  if (st.shown && !X.t0) X.t0 = now;
  const up = st.forceT != null || (st.o && st.o.still) || (typeof window !== 'undefined' && window.__sceneOpts) ? 1 : X.t0 ? _wslS(0, 1500, now - X.t0) : warming ? 1 : 0;
  X.tier = X.tier == null ? 1 : go(X.tier, tier >= 3 ? 0 : 1);
  c.strength = up * X.tier;
  c.active = X.tier > 0 || warming;
  const vs = out.vs, sun = L.sun || {}, cam = env.cam || (S && S.cam), hz = cam && Number.isFinite(cam.horizon) ? cam.horizon : 560;
  c.aspect = out.W / Math.max(1, out.H);
  // the sun behind the viewer sends nothing into the frame
  const front = Math.abs(sun.rel || 0) < 100, sx = ((Number.isFinite(sun.x) ? sun.x : 800) * vs + out.ox) / out.W, sy = ((Number.isFinite(sun.y) ? sun.y : 0) * vs + out.oy) / out.H;
  c.sun = front ? [_wslC(sx, -0.6, 1.6), 1 - _wslC(sy, -0.7, 1)] : [sx > 0.5 ? 3 : -2, 1.5];
  c.horizon = (hz * vs + out.oy) / out.H;
  const wind = 0.012 + 0.012 * (Number.isFinite(L.wind) ? L.wind : 1);
  c.drift = [(t * wind) % 512, (t * wind * 0.35) % 512];
}
/** Tools and the studio: the look now, by stage. */
function worldLookNow() { const st = _wsgLive.find(s => s.look && s.shown && !s.fell); return st ? Object.assign({ strength: st.look.c.strength }, st.look.k) : null; }
