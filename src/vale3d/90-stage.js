/* ============================================================
   THE STAGE: renderer, camera, sun and the hour. V.start(host, box) -> V.render(now) each frame -> V.stop().
   ============================================================ */
const S = V.stage = { cam: { yaw: 0, dist: 15, want: 15, pitch: .57, x: 48, z: 43, y: 0, init: false } };
/* The light through the day: hour -> sun colour and strength, sky (from above), bounce (from below), fog, night. */
const DAY = [
  [0, '#8fa9f5', 1.0, '#2b4488', '#1c2850', 1.1, '#101c42', 1], [4.4, '#8fa9f5', .95, '#30498c', '#222d58', 1.1, '#15224a', 1], [5.4, '#e08f8c', 1.3, '#6b7fc4', '#4a4058', 1.3, '#8f7f9c', .7], [6.4, '#ffa876', 2.4, '#8b9cd2', '#635057', 1.3, '#d9a893', .25],
  [7.8, '#ffcf94', 3.2, '#93b8e2', '#6d6a4c', 1.25, '#c3cfd8', 0], [12, '#fff0d2', 3.7, '#a3cbef', '#76804e', 1.25, '#b3d0de', 0], [16, '#ffdda2', 3.6, '#9cc0e8', '#7e754a', 1.22, '#cbd4d2', 0],
  [18, '#ffb469', 3.5, '#a4abd6', '#76604a', 1.35, '#e4b78c', .08], [19.2, '#ffa066', 2.6, '#8a9cca', '#5c5c60', 1.4, '#cf9a86', .4], [20.2, '#c29ca4', 1.4, '#5a76b6', '#3a4660', 1.35, '#5f6490', .8], [21.2, '#93a8f2', 1.05, '#30488e', '#202b56', 1.12, '#18254e', 1], [24, '#8fa9f5', 1.0, '#2b4488', '#1c2850', 1.1, '#101c42', 1]];
const cA = new THREE.Color(), cB = new THREE.Color();
function lightAt(h, short) {
  // a winter evening comes earlier: the hours are bent about noon by how short the day is
  h = ((h % 24) + 24) % 24; const s = short || 0; h = h < 12 ? 12 - (12 - h) * (1 + s * .16) : 12 + (h - 12) * (1 + s * .2); h = clamp(h, 0, 23.99);
  let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] <= h) i++; const a = DAY[i], b = DAY[i + 1], t = sstep(0, 1, (h - a[0]) / (b[0] - a[0])), c = (k) => cA.set(a[k]).lerp(cB.set(b[k]), t).clone(), n = (k) => lerp(a[k], b[k], t);
  return { sun: c(1), sunI: n(2), sky: c(3), ground: c(4), hemiI: n(5), fog: c(6), night: n(7), h };
}
V.lightAt = lightAt;
const SEASON = {
  spring: { a: '#74984a', b: '#456f3a', tip: '#aebb62', dry: '#a0a25e', leaf: 1, autumn: 0, blossom: 1 }, summer: { a: '#74904a', b: '#456539', tip: '#aaae62', dry: '#a8965e', leaf: 1, autumn: 0, blossom: 0 },
  autumn: { a: '#888746', b: '#616b38', tip: '#b99b54', dry: '#a5794a', leaf: 1, autumn: 1, blossom: 0 }, winter: { a: '#7f9058', b: '#5b7048', tip: '#aeb27c', dry: '#a08d60', leaf: .0, autumn: 0, blossom: 0 } };
V.setSeason = (name) => { const s = SEASON[name] || SEASON.summer; U.uGrassA.value.set(s.a); U.uGrassB.value.set(s.b); U.uGrassTip.value.set(s.tip); U.uDry.value.set(s.dry); U.uLeaf.value = s.leaf; U.uAutumn.value = s.autumn; U.uBlossom.value = s.blossom; S.season = name; for (const p of V.parts) if (p.season) p.season(name); };

/** The whole world made at once (V.start), or a little at a time, so that the page stays awake meanwhile (V.startSoon: null when it was given up on the way). A part's build may be a generator that stops now and then. */
V.start = function (host, opt) { for (const _ of startSteps(host, opt)); return S; };
V.startSoon = async function (host, opt, breathe) { V.covered = true; let t = performance.now(); for (const _ of startSteps(host, opt)) { if (performance.now() - t < 14) continue; await breathe(); if (V.ends.signal.aborted || !S.r) return null; t = performance.now(); } return S; };
/** The renderer, the empty scene and its light, and the level the picture will have. The page makes these as soon as this script is there, while the helpers still work out the land: so the card can
    begin with the two longest programs, the ground's, some seconds sooner (they are the last to be ready on a computer that opens the garden for the first time). */
/* The very first time on a computer (and after every new version) the ground's fine program takes the card longer than all others together: many seconds before anything is seen. Then the garden opens on the
   plain ground, whose program is made in no time, and the fine one is laid as soon as the card has it. Which programs a card has made before is remembered by what is written in them. */
const groundKey = (q) => { const m = groundMat(q), L0 = THREE.ShaderLib.lambert, s = { uniforms: {}, vertexShader: L0.vertexShader, fragmentShader: L0.fragmentShader }; m.onBeforeCompile(s, S.r); m.dispose(); let h = 7; const t = s.vertexShader + s.fragmentShader; for (let i = 0; i < t.length; i++) h = Math.imul(h, 31) + t.charCodeAt(i) | 0; return q + ':' + h; };
const groundList = () => { try { const q = JSON.parse(localStorage.getItem('vale3d-ground') || '{}'); return q.chip === GFX.chip && Array.isArray(q.made) ? q.made : []; } catch (e) { return []; } }, groundWas = (q) => { try { return groundList().includes(groundKey(q)); } catch (e) { return true; } };
V.groundMade = (q) => { try { const k = groundKey(q), M = groundList().filter(x => x !== k); M.push(k); localStorage.setItem('vale3d-ground', JSON.stringify({ chip: GFX.chip, made: M.slice(-6) })); } catch (e) { /* asked again next time */ } };
V.parts.push({ name: 'ground later', frame() { if (V.groundPlain === 2 && V.playing && !V.covered && V.frame > 90 && L.groundSet) { V.groundPlain = 0; L.groundSet(GFX.now.ground == null ? 2 : GFX.now.ground); } } });
V.card = function (opt) {
  if (S.r) return; opt = opt || {}; const r = S.r = new THREE.WebGLRenderer({ antialias: false, depth: false, /* (only the finished picture is laid on the page: its edges were smoothed before) */ powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep }); r.debug.checkShaderErrors = false; for (const x of ['KHR_parallel_shader_compile', 'WEBGL_multi_draw', 'WEBGL_clip_cull_distance', 'EXT_texture_filter_anisotropic', 'OES_texture_float_linear']) r.extensions.has(x); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; S.shadowed = false; r.toneMappingExposure = 1.02;
  r.domElement.className = 'v3-canvas'; r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const sc = S.scene = new THREE.Scene(); sc.background = new THREE.Color('#bfe0f2'); sc.fog = new THREE.Fog('#bfe0f2', 34, 90);
  S.camera = new THREE.PerspectiveCamera(32, 1, .5, 420); { const c = S.camera, up = c.updateMatrixWorld; c.updateMatrixWorld = function (f) { up.call(this, f); this.matrixWorldInverse.elements[3] = HDR_MARK; }; }
  const sun = S.sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); S.shadowStep = -1; sun.shadow.bias = -.00021; sun.shadow.normalBias = .035; sun.shadow.radius = 2.6; const c = sun.shadow.camera; c.near = 1; c.far = 170; sc.add(sun, sun.target);
  S.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5); sc.add(S.hemi); S.glim = new THREE.PointLight('#ffb35c', 0, 5, 1.6); sc.add(S.glim);   /* (the one small light that goes where hands are at work, 76-verbs.js: here from the start, for every program is made for a number of lights) */ GFX.first();
  V.groundPlain = 0; if (!groundWas(GFX.now.ground == null ? 2 : GFX.now.ground)) V.groundPlain = 1;
  try {
    const q = V.groundPlain ? -1 : GFX.now.ground == null ? 2 : GFX.now.ground, g = new THREE.PlaneGeometry(1, 1), two = [groundMat(q), groundMat(q, true)].map(m => { const w = new THREE.Mesh(g, m); w.receiveShadow = true; return w; }), rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    r.setRenderTarget(rt); try { r.compile({ traverse: f => { for (const w of two) f(w); }, traverseVisible: () => {} }, S.camera, sc); } finally { r.setRenderTarget(null); rt.dispose(); }
  } catch (e) { console.warn('[vale3d] the ground ahead', e); }
};
function* startSteps(host, opt) {
  opt = opt || {}; V.card(opt); const sc = S.scene; host.appendChild(S.r.domElement); S.host = host;
  S.land = new THREE.Group(); sc.add(S.land); S.things = new THREE.Group(); sc.add(S.things); S.actors = new THREE.Group(); sc.add(S.actors);
  V.buildMs = {}; let t = performance.now(); const did = (n) => { const u = performance.now(); V.buildMs[n] = Math.round(u - t); t = u; };
  yield; V.buildLand(S.land); did('land'); yield; for (const p of V.parts) if (p.build) { t = performance.now(); const g = p.build(S); if (g && g[Symbol.iterator] && g.next) yield* g; did(p.name || 'part'); yield; } V.setSeason(opt.season || 'summer'); V.resize(); GFX.start();
};
V.resize = function () { const w = S.host.clientWidth || 1280, h = S.host.clientHeight || 720, full = Math.min(window.devicePixelRatio || 1, 2), px = full * (S.quality || 1); if (S.r.getPixelRatio() !== full || S.w !== w || S.h !== h) { S.r.setPixelRatio(full); S.r.setSize(w, h, false); } S.camera.aspect = w / h; S.camera.updateProjectionMatrix(); S.w = w; S.h = h; if (V.presentSize) V.presentSize(w * px, h * px); };
/** `room`: true indoors, where a room has a light of its own. */
V.setLight = function (hour, short, room) {
  const q = S.light = lightAt(hour, short), a = (q.h - 6) / 13 * Math.PI, moon = q.h > 12 ? sstep(19.4, 20.8, q.h) : 1 - sstep(4.5, 5.8, q.h), dir = U.uSunDir.value.set(-Math.cos(a) * .85, .35 + Math.max(-.12, Math.sin(a)) * .75, .42).normalize(); dir.lerp(_shD.set(.45, .8, .35).normalize(), moon).normalize(); if (V.underground && V.under) dir.copy(V.under.sun);   // (the sun goes over into the moon while the light is low)
  S.sun.color.copy(q.sun); S.sun.intensity = q.sunI * (1 - .45 * (S.gloom || 0)) * (1 - .34 * U.uSnow.value * (1 - q.night)); if (U.uSnow.value > .01) S.sun.color.lerp(cA.set('#e9effa'), .55 * U.uSnow.value * (1 - q.night) * (q.h > 8 && q.h < 16.5 ? 1 : .3)); S.hemi.color.copy(q.sky); S.hemi.groundColor.copy(q.ground); { const dy = 1 - q.night, sn = U.uSnow.value; S.hemi.intensity = q.hemiI * (1 + (.55 + .35 * sn) * dy); S.hemi.groundColor.lerp(cA.set(sn > .4 ? '#dfe6f2' : '#b9a68c'), dy * (sn > .4 ? .8 * sn : .45)); S.sun.intensity *= 1 + .2 * dy;
    // the open sky fills the shade by day, warm from below and hardly blue from above, so that nobody stands in the dark at noon; less over snow (it is bright enough) and less when the sun is low (there the long shadows are the picture)
    const lo = Math.max(sstep(16.8, 18.6, q.h), 1 - sstep(6.4, 8, q.h)), fill = room ? 0 : dy * (1 - .74 * sn) * (1 - .55 * lo); S.hemi.intensity *= 1 + 1.85 * fill; S.hemi.color.lerp(cA.set('#d3dcea'), .6 * fill); S.hemi.groundColor.lerp(cA.set('#cfae82'), .7 * fill); S.dayFill = fill; if (!room) { S.hemi.intensity *= 1 + .5 * q.night; S.sun.intensity *= 1 + .3 * q.night; } }   // (stone and snow throw light back up at the walls)
  S.scene.fog.color.copy(q.fog); squeezed(S.scene.background.copy(q.fog)); U.uSunCol.value.copy(q.sun).multiplyScalar(q.sunI / 3); U.uSkyCol.value.copy(q.sky); U.uNight.value = q.night; void dir;
  // the eye opens as the light goes: most at the two ends of the day, some at night
  const low = Math.max(sstep(16.8, 18.8, q.h) * (1 - sstep(19.8, 21.4, q.h)), sstep(4.6, 5.6, q.h) * (1 - sstep(6.6, 8.2, q.h))); S.r.toneMappingExposure = 1.02 * (1 + .62 * low + .42 * q.night * (1 - low) + .12 * (S.dayFill || 0)); if (V.skyLight) V.skyLight(q, hour, short); { const k = (.4 + .6 * U.uSnow.value) * (1 - q.night) * (q.h > 7 && q.h < 18 ? 1 : 0), u = U.uSunDir.value; if (k > .01) { u.y *= 1 - .36 * k; u.z *= 1 + .5 * k; u.normalize(); if (u.y < .28) { u.y = .28; u.normalize(); } } }   // (a winter sun stands lower, and looks the houses in the face)
  if (V.finishLight) V.finishLight(q, room);   // (the look of the hour: 89b-grade.js)
    // (the garden's sun, moon and air: 88-sky.js)
};
const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2();
/* (the camera itself: 91-cam.js; what it does about walls and houses: 92-cam-open.js) */
/* The sun's shadow picture covers a fixed square of the vale (four sizes, changed only by a big change of zoom or of height), laid on the sun's own grid and moved in whole steps of it: a shadow's edge stays put while you walk.
   The sun itself moves on in small ticks, so nothing crawls while you stand. */
const SHADOW = [[22, 17], [31, 27], [48, 45], [76, 1e9]], _shR = new THREE.Vector3(), _shU = new THREE.Vector3(), _shD = new THREE.Vector3(), _shC = new THREE.Vector3();
V.sunShadow = sunShadow;
/* (seen from low down the near street fills the picture: the square is laid ahead of you and is one size up) */
function sunShadow(c, cut) {
  const lie = sstep(.5, .2, c.look == null ? .5 : c.look), ds = Math.max(c.dist, lie * 18.5);
  let i = S.shadowWant; if (!(i >= 0)) i = SHADOW.findIndex(q => ds <= q[1]); while (ds > SHADOW[i][1]) i++; while (i > 0 && ds < SHADOW[i - 1][1] * .86) i--; S.shadowWant = i;
  /* (nobody sees it change: how far the shadows reach grows and shrinks over a second, and the picture under them is the smallest that holds that much) */ const to = SHADOW[i][0], dt = Math.min(V.dt || .016, .1), R = S.shadowR = cut || !S.shadowR ? to : to > S.shadowR ? Math.min(to, S.shadowR * Math.exp(.6 * dt)) : Math.max(to, S.shadowR * Math.exp(-.5 * dt)); i = SHADOW.findIndex(q => q[0] >= R); const e = SHADOW[i][0], n = S.sun.shadow.mapSize.x, tx = 2 * e / n, sh = S.sun.shadow.camera;
  if (i !== S.shadowStep || S.shadowN !== n) { S.shadowStep = i; S.shadowN = n; sh.left = -e; sh.right = e; sh.top = e; sh.bottom = -e; sh.updateProjectionMatrix(); S.sun.shadow.radius = clamp(.036 / tx, 1, 1.6); S.shadowOf = sh; S.shadowed = false; } S.sun.shadow.normalBias = clamp(3.4 * R / n, .03, .07); S.shadowIn = (1 - R / e) / 2;
  _shD.copy(U.uSunDir.value); if (!S.sunAt || S.sunAt.angleTo(_shD) > .0025) S.sunAt = (S.sunAt || new THREE.Vector3()).copy(_shD); _shD.copy(S.sunAt); _shR.set(0, 1, 0).cross(_shD).normalize(); _shU.copy(_shD).cross(_shR); { const push = 2 + (R * .5 - 2) * lie; _shC.set(c.x + (c.fx || 0) * push, c.y, c.z + (c.fz == null ? -1 : c.fz) * push); }
  const a = _shC.dot(_shR), b = _shC.dot(_shU); _shC.addScaledVector(_shR, Math.round(a / tx) * tx - a).addScaledVector(_shU, Math.round(b / tx) * tx - b); S.sun.target.position.copy(_shC); S.sun.position.copy(_shC).addScaledVector(_shD, 90);
}
/** Cells (and a lift in units) -> canvas CSS pixels. */
V.project = function (x, y, lift) { v1.set(x, V.top(x, y) + (lift || 0), y * ZS).project(S.camera); return { x: (v1.x + 1) / 2 * S.w, y: (1 - v1.y) / 2 * S.h, behind: v1.z > 1 }; };
/* One clock for two (94-garden-live-8co.js): V.t runs on the seconds friends share, so a flag, a wave and an idle breath are at the same point on both screens. It never goes back by more than a moment (things wait on it); uTime always tells the shared time. */
let zero = null; const shared = () => { try { return typeof gardenSeconds === 'function' ? gardenSeconds() % 1e6 : performance.now() / 1000; } catch (e) { return performance.now() / 1000; } };
V.beat = (now) => { const t = now / 1000, was = V.last, w = shared(), z = w - performance.now() / 1000; V.dt = Math.max(0, Math.min(.1, was ? t - was : .016)); if (was && V.frame > 90) V.keepPace((t - was) * 1000); V.last = t; if (zero == null || z - zero > .5) zero = z; else if (z < zero && zero - z < 3) zero -= Math.min(zero - z, V.dt * .3); else if (z > zero) zero += Math.min(z - zero, V.dt * .3); V.t = t + zero; U.uTime.value = w % 4000; V.frame++; if (V.playing && typeof gardenRidePicture === 'function') gardenRidePicture(); /* (what runs on lines has its place before anybody looks) */ return V.t; };
V.slowest = { name: '', ms: 0 };   // the part that took longest in this picture, for the play log (95-playlog.js)
const beat = V.beat, part = (p) => { const t0 = performance.now(); try { p.frame(V.dt, V.t); } catch (e) { if (p.err !== e.message) { p.err = e.message; console.error('[garden 3D] ' + (p.name || 'part'), e); if (typeof gardenPlayNote === 'function') gardenPlayNote('error', { part: p.name || '#' + V.parts.indexOf(p), m: String(e.message).slice(0, 200), stack: String(e.stack || '').split('\n').slice(1).map(l => l.trim().replace(/https?:\S*\//g, '')).join(' | ').slice(0, 560) }); } } const ms = performance.now() - t0, W = V.slowest; if (ms > W.ms) { W.ms = ms; W.name = p.name || '#' + V.parts.indexOf(p); } };
V.tick = function (now) { beat(now); for (const p of V.parts) if (p.frame) part(p); };
/** The same, but the page may breathe between the parts: the first ones, under the cover, have much to make. */
V.tickSoon = async function (now, breathe) { beat(now); V.tickMs = {}; let t0 = performance.now(); for (const p of V.parts) if (p.frame) { const a = performance.now(); part(p); const b = performance.now(); if (b - a > 20) V.tickMs[p.name || V.parts.indexOf(p)] = Math.round(b - a); if (b - t0 < 14) continue; await breathe(); if (!S.r || V.ends.signal.aborted) return; t0 = performance.now(); } };   // (one part in trouble never stops the picture)
V.keepPace = (ms) => GFX.pace(ms);   // (05-gfx.js: only Auto ever changes the picture, and only when it is truly slow)
V.draw = function () { if (V.hold) return; if (V.beforeDraw) V.beforeDraw(); for (const p of V.looks) part(p); if (V.cullCells) V.cullCells(); if (V.readyPass) V.readyPass(); if (V.roomFirst && V.roomFirst()) return; V.melt.pass(); if (V.stillNow) V.stillNow(); V.pagesPass(); const sm = S.r.shadowMap; sm.autoUpdate = false; { const q = S.sun.shadow.camera; U.uShIn.value = q === S.shadowOf && q.right === SHADOW[S.shadowStep][0] ? S.shadowIn : 0; } /* (a room's or a hall's shadows go to the rim) */ S.pace = lerp(S.pace || 16, Math.min(50, (V.dt || .016) * 1000), .05); if (V.frame % 2 || !S.shadowed || S.pace > 11 && S.pace < 20 && GFX.at !== 'low' && GFX.at !== 'medium') { sm.needsUpdate = true; S.shadowed = true; } GFX.before(); if (V.skyWork) V.skyWork(); if (V.noStop) V.noStop(true); try { if (V.present && !S.plain) V.present(); else S.r.render(S.scene, S.camera); } finally { if (V.noStop) V.noStop(false); } V.melt.passed(); if (V.stillDone) V.stillDone(); GFX.after(); if (V.readyAfter) V.readyAfter(); };
V.stop = function () { V.ends.abort(); if (!S.r) return; if (V.dropSurfaces) V.dropSurfaces(); for (const k of ['tLaid', 'tHeight', 'tMaskA', 'tMaskB', 'tNoise', 'tIce', 'tLampA', 'tLampB']) if (U[k] && U[k].value) U[k].value.dispose(); S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); S.r.dispose(); S.r.forceContextLoss(); S.r.domElement.remove(); S.r = null; };
