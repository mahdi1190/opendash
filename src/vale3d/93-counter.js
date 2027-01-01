/* ============================================================
   THE COUNTER: what a shop (and every window of the kit) needs of the 3D garden.
     pictures   FOUND.picture(kind) knows every kind of thing that can be bought, sold or carried: V.wareModel(kind)
                'plant:<id>' as it stands  'crop:<id>' picked  'fish:<id>' 'bug:<id>'  'jar:<colour>' 'honey'  'sack'  'coin'  'tool:<id>'  'wear:<rail>.<n>' on a tailor's dummy
     V.table    the one thing you look at, large, turning on a little turntable, drawn over the finished picture in a place of the page:
                .show(kind, place) .wear(avatar, place) .off()   place() -> {x, y, w, h} in the stage's own pixels, asked every picture   .turn(radians) by hand
     V.keeperAt(id)   where somebody's head is on the screen {x, y, r}, or null        lens: C.leanTo knows 'shop:<id>' (the keeper behind their counter)
   Nothing here makes anything at once: models and programs wait for the builders' purse, so a shop opens without a stop.
   ============================================================ */
{
const C = V.rooms3, IN = V.inside;
/* ---------- the things themselves ---------- */
const GLASS = { honey: '#dc9a26', jam: '#8f2f3a', green: '#4d7a4e', dark: '#4a2f3a' };
const own = {
  crop: (id) => V.mesh(V.fruit(id)),
  seed: (id) => V.mesh(V.seedBag(id)),
  tool: (id) => { const t = V.tool && V.tool(id); return !t ? null : t.isObject3D ? t : V.mesh(t); },
  jar: (c) => { const k = new Kit('ware jar'), h = GLASS[c] || c || GLASS.honey; k.turn([[0, 0], [.07, 0], [.082, .014], [.084, .11], [.07, .135], [.058, .145]], h, { seg: 18 }); k.turn([[.064, .143], [.066, .146], [.066, .17], [.06, .176], [0, .177]], '#b98f3e', { seg: 18 }); k.box(.09, .062, .01, '#f4ead0', { y: .038, z: .08, r: .004 }); k.box(.06, .008, .004, h, { y: .07, z: .087, r: .001 }); k.box(.046, .006, .004, h, { y: .056, z: .087, r: .001 }); return V.mesh(k); },
  sack: () => { const k = new Kit('ware sack'); k.turn([[0, 0], [.11, .005], [.14, .06], [.135, .16], [.09, .215], [.05, .232], [.075, .262], [.06, .268], [0, .245]], '#c4a872', { seg: 14 }); k.turn([[.054, .224], [.06, .23], [.054, .238]], '#7a5a34', { seg: 12 }); k.ball(.045, '#5f7a3a', { y: .1, z: .126, sz: .2, seg: 9, rows: 6 }); return V.mesh(k); },
  coin: () => { const k = new Kit('ware coin'); k.cyl(.1, .1, .022, '#d9a531', { rx: Math.PI / 2, seg: 28, y: .1 }); k.cyl(.076, .076, .028, '#ffdb7d', { rx: Math.PI / 2, seg: 28, y: .1 }); return V.mesh(k); },
  /** What you can have on, on a tailor's dummy: nobody in particular. */
  wear: (q) => { const g = dummy(q); for (;;) { const r = g.next(); if (r.done) return r.value; } },
};
for (const k of ['fish', 'bug']) own[k] = (id) => { const g = V.thing(k, id); if (g.userData.card) { V.away(g); return null; } g.userData.keep = 1; return g; };   // (an icon on a card is no model: the page has that picture itself)
/** The same in steps, for what is long in the making. */
V.wareSteps = function* (kind) { if (!kind.startsWith('wear:')) return undefined; const m = yield* dummy(kind.slice(5)); if (!m) return null; const g = new THREE.Group(); g.add(m); g.userData.actor3 = m.userData.actor3; return g; };
V.wareModel = (kind) => { const i = kind.indexOf(':'), k = i < 0 ? kind : kind.slice(0, i), f = own[k]; if (!f || i < 0 && !/^(honey|sack|coin)$/.test(kind)) return kind === 'honey' ? own.jar('honey') : null; const m = f(kind.slice(i + 1)); if (!m) return null; const g = new THREE.Group(); g.add(m); if (m.userData.keep) g.userData.keep = 1; g.userData.actor3 = m.userData.actor3; return g; };
/* the dummy: a body of linen of which only what wears the thing is made; a hat and a pair of shoes need nobody */
const WEARS = { coat: /^(torso|arm|fore|cape|scarf)/, body: /^(torso|arm|fore|cape)/, dress: /^(torso|arm|fore|cape|skirt|hip)/, legs: /^(hip|leg|shin|skirt)/, bib: /^(torso|hip|leg|shin|skirt)/, feet: /^foot/, last: /^(torso|arm|fore|scarf)/, face: null, col: /^(torso|arm|fore|hip|leg|shin|skirt)/ };
function* dummy(q) {
  const [r, n, own9] = q.split('.'), R = typeof VFT_RAIL !== 'undefined' && VFT_RAIL[r], o = R && R.o[n]; if (!o) return null; const e = Object.assign({}, o[1]), c = e._own || (e._c && e._c[0]) || own9 || ({ hat: 'navy', coat: 'forest', body: 'burgundy', legs: 'charcoal', feet: 'chocolate', last: 'burgundy' })[R.k] || 'navy', base = { skin: '#d9cbb0', hair: 'none', brows: 'none', mouth: 'none', eyes: 'none', facial: 'none', marks: 'none', glasses: 'none', hat: 'none', top: 'shirt', topCol: 'cream', bottom: 'trousers', bottomCol: 'stone', shoes: 'shoe', shoesCol: 'black', outer: 'none', dress: 'none' };
  for (const k of ['topCol', 'outerCol', 'dressCol', 'hatCol', 'bottomCol', 'shoesCol', 'tieCol', 'scarfCol']) if (k.slice(0, -3) in e) base[k] = c; delete e._own; if (e._c) { base.topCol = e._c[0]; base.bottomCol = e._c[1]; delete e._c; } if (e.pattern) base.patCol = 'cream';
  const only = WEARS[e.glasses ? 'face' : e.dress ? 'dress' : e.bottom === 'dungarees' ? 'bib' : R.k], sp = V.personSpec(Object.assign(base, e), { id: 'dummy' }), st = sp.steps; sp.steps = function* (a, K) { yield* st.call(sp, a, K); if (only) for (const k in a.kits) if (!only.test(k)) delete a.kits[k]; };
  const a = new V.Actor(sp, true); while (!a.building.next().done) yield; a.building = null; if (a._hat) { const h = V.hatOf(a._hat); a.remove(); return h; } a.set({ x: 0, y: 0, yaw: 0, speed: 0, pose: 'idle', lift: 0 }); a.frame(.05, 0); a.root.position.set(0, 0, 0); a.root.rotation.set(0, .32, 0); a.mesh.boundingBox = null; const g = a.root; a.root.removeFromParent(); g.userData.actor3 = a; return g;
}
/* ---------- the turntable ---------- */
const T = V.table = { on: false, k: 0, yaw: .6, by: 0 }; let B = null, want = null, job = null, show = null;
const FS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', FF = 'uniform sampler2D t; uniform float k; varying vec2 v; void main(){ vec4 c = texture2D(t, v); vec3 q = c.a > .001 ? c.rgb / c.a : vec3(0.); q = mix(1.055 * pow(max(q, vec3(0.)), vec3(1. / 2.4)) - .055, q * 12.92, step(q, vec3(.0031308))); gl_FragColor = vec4(q * c.a, c.a) * k; }';
function stand() {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 80), a = new THREE.DirectionalLight('#fff2dc', 3.1), b = new THREE.HemisphereLight('#dfeaf6', '#8a7a62', 1.9); a.position.set(-3, 5, 4); s.add(a, b);   // (the lights of the little stage where the pictures are taken: the same programs serve)
  const k = new Kit('turntable'); k.turn([[0, 0], [1.03, 0], [1.045, .012], [1.045, .03], [1.02, .042]], '#17314f', { seg: 64 }); k.turn([[1.02, .042], [1.02, .06], [1, .07], [.96, .07]], '#9a6f24', { seg: 64 }); k.turn([[.96, .07], [.5, .07], [0, .07]], '#b5a684', { seg: 64 }); const disc = V.mesh(k); disc.receiveShadow = false; s.add(disc);
  const cv = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(20,24,40,.62)'); g.addColorStop(.55, 'rgba(20,24,40,.34)'); g.addColorStop(1, 'rgba(20,24,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; s.add(sh);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: FF, uniforms: { t: { value: null }, k: { value: 1 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })); quad.frustumCulled = false;
  return { s, c, disc, sh, quad, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), rt: null, w: 0, h: 0 };
}
const calm = () => typeof VB !== 'undefined' && VB.calm && VB.calm();
function onIt(fn) {
  const R = S.r, was = R.getRenderTarget(), col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), sn = U.uSnow.value, nt = U.uNight.value, auto = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate, tm = R.toneMapping, ac = R.autoClear;
  U.uSnow.value = 0; U.uNight.value = 0; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.toneMapping = THREE.NoToneMapping; R.autoClear = true; try { return fn(R); } finally { R.setRenderTarget(was); R.setClearColor(col, al); R.shadowMap.autoUpdate = auto; R.shadowMap.needsUpdate = nu; R.toneMapping = tm; R.autoClear = ac; U.uSnow.value = sn; U.uNight.value = nt; }
}
function drop(q) { if (!q) return; q.g.removeFromParent(); if (q.a) q.a.remove(); else if (!q.keep) q.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
/** Made a little at a time; then its programs; then it is there. */
function* making(w) {
  let g = null, a = null, keep = 0; if (w.av) { a = new V.Actor(V.personSpec(w.av), true); while (!a.building.next().done) yield; a.building = null; g = a.root; g.removeFromParent(); a.mesh.boundingBox = null; a.set({ x: 0, y: 0, yaw: 0, speed: 0, pose: 'idle', lift: 0 }); for (let i = 0; i < 12; i++) a.frame(.05, V.t - .6 + i * .05); g.position.set(0, 0, 0); } else { g = V.found.modelOf(w.kind); if (g) { keep = g.userData.keep; if (g.userData.actor3) a = g.userData.actor3; } }
  if (!g) return null; yield; const turn = new THREE.Group(); turn.add(g); turn.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); if (a) { c.x = c.z = 0; } const k = 1.6 / Math.max(.05, Math.hypot(z.x, z.z, z.y)); g.position.x -= c.x; g.position.z -= c.z; g.position.y -= b.min.y; turn.scale.setScalar(k); turn.position.y = 0; const q = { g: turn, a, keep, w, r: Math.max(.16, Math.hypot(z.x, z.z) / 2 * k), h: Math.max(.1, z.y * k), yaw: 0 }; if (a) q.r = Math.max(.3, q.r * .8); yield;
  B.s.add(turn); let P = onIt(R => { R.setRenderTarget(B.rt); R.compile(B.s, B.c); return R.info.programs.filter(p => !p.isReady()); }); turn.removeFromParent(); const t0 = performance.now(); while (P.length && performance.now() - t0 < 20000) { yield 1; P = P.filter(p => !p.isReady()); } return q;
}
T.show = (kind, place) => { if (T.on && want && want.kind === kind && !want.av) { T.place = place; return; } T.on = true; T.place = place; want = { kind }; job = null; };
T.wear = (av, place) => { const k = JSON.stringify(av); if (T.on && want && want.k === k) { T.place = place; return; } T.on = true; T.place = place; want = { av, k }; job = null; };
T.off = () => { T.on = false; want = null; job = null; };
T.turn = (a) => { T.by += a; }; T.ready = () => !!show && show.w === want; T.size = () => (show ? { r: show.r, h: show.h } : null);
function drawTable() {
  if (!T.on && !show) return; if (!B) { const ms = V.mayTake('turntable', 4); if (!ms) return; const t0 = performance.now(); B = stand(); V.took(t0); return; } const dt = V.dt || .016, R = S.r, p = T.place && T.place(); if (p && p.w > 8 && p.h > 8) T.at = p; const q = T.at; if (!q) return;
  const pr = Math.min(2, R.getPixelRatio() * 1.0), W = Math.min(1400, Math.round(q.w * pr)), H = Math.min(1400, Math.round(q.h * pr)); if (!B.rt || B.w !== W || B.h !== H) { if (B.rt) B.rt.dispose(); B.w = W; B.h = H; B.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace }); }
  if (want && (!show || show.w !== want)) { if (!job || job.w !== want) job = { w: want, g: making(want) }; const ms = V.mayTake('turntable', 4); if (ms && !job.bad) { const t0 = performance.now(); try { do { const s = job.g.next(); if (s.done) { if (s.value) { drop(show); show = s.value; T.in = V.t; T.yaw = .3; T.by = 0; } else { drop(show); show = null; job.bad = 1; } break; } if (s.value) break; } while (performance.now() - t0 < ms); } catch (e) { job.bad = 1; console.warn('[turntable]', want && (want.kind || 'you'), e); } V.took(t0); } }
  T.k = lerp(T.k, T.on && show ? 1 : 0, 1 - Math.exp(-dt * (T.on ? 14 : 20))); if (!T.on && T.k < .02) { drop(show); show = null; T.k = 0; return; } if (!show) return;
  const X = show, age = clamp((V.t - T.in) / .32, 0, 1), up = calm() ? 1 : 1 - Math.pow(1 - age, 3); T.yaw += calm() ? 0 : dt * .55; X.yaw = (X.a ? .12 + Math.sin((T.yaw - .3) * .8) * .62 : T.yaw) + T.by;   /* (you turn to and fro before the glass: one wants to see one's face) */  X.g.rotation.y = X.yaw; if (X.a && X.w.av) { X.a.set({ x: 0, y: 0, yaw: 0, speed: 0, pose: 'idle', lift: 0 }); X.a.frame(dt, V.t); X.a.root.position.set(0, 0, 0); }
  X.g.position.y = .08 * X.r + (1 - up) * .16; B.disc.scale.set(X.r * 1.16, X.r * 1.0, X.r * 1.16); B.disc.rotation.y = X.yaw; B.sh.position.y = .084 * X.r; B.sh.scale.setScalar(X.r * (X.a ? .9 : 1.08));
  const el = X.a ? .16 : .34, tan = Math.tan(12 * Math.PI / 180), as = W / H, R0 = X.r * 1.2, full = X.h * Math.cos(el) + 2 * R0 * Math.sin(el) + .08 * X.r, half = Math.max(full / 2, R0 / as) * 1.04, d = half / tan + R0, c = B.c; c.aspect = as; const ty = (half * .98 - R0 * Math.sin(el)) / Math.cos(el); c.position.set(0, ty + Math.sin(el) * d, Math.cos(el) * d); c.near = Math.max(.05, d - R0 * 3 - X.h); c.far = d + R0 * 4 + X.h; c.lookAt(0, ty, 0); c.updateProjectionMatrix();
  B.s.add(X.g); onIt(r => { r.setRenderTarget(B.rt); r.setClearColor('#000', 0); r.clear(); r.render(B.s, c); const Q = B.quad.material.uniforms; Q.t.value = B.rt.texture; Q.k.value = T.k; r.autoClear = false; r.setRenderTarget(null); const y = S.h - q.y - q.h, vp = new THREE.Vector4(); r.getViewport(vp); r.setViewport(q.x, y, q.w, q.h); r.render(B.quad, B.cam); r.setViewport(vp); });
}
/** Behind the cover of the opening garden: the little stage is put up and drawn once, unseen, or its first picture would be waited for before a counter. */
/* one thing of each way of being made: what is drawn with the same materials under these lights needs nothing new afterwards */
let first = 0; const FIRST = ['', 'you', 'plant:daisy', 'crop:apple', 'honey', 'bench', 'tool:can', 'fish:' + 0];
function prime() { const k = FIRST[first++]; if (!B) { B = stand(); B.w = B.h = 16; B.rt = new THREE.WebGLRenderTarget(16, 16, { samples: 4, colorSpace: THREE.SRGBColorSpace }); } let g = null, a = null; if (k === 'you') { a = new V.Actor(V.personSpec(typeof profileGet === 'function' ? profileGet().avatar : {})); a.frame(.05, 0); g = a.root; g.removeFromParent(); } else if (k) g = V.found.modelOf(k === 'fish:0' ? 'fish:' + GARDEN_FISH[0].id : k); if (g) { B.s.add(g); g.traverse(m => { m.frustumCulled = false; }); } B.c.position.set(0, 1, 5); B.c.lookAt(0, 0, 0); onIt(r => { r.setRenderTarget(B.rt); r.setClearColor('#000', 0); r.clear(); r.render(B.s, B.c); const Q = B.quad.material.uniforms, vp = new THREE.Vector4(); Q.t.value = B.rt.texture; Q.k.value = 0; r.autoClear = false; r.setRenderTarget(null); r.getViewport(vp); r.setViewport(0, 0, 16, 16); r.render(B.quad, B.cam); r.setViewport(vp); }); if (g) drop({ g, a, keep: g.userData.keep }); }
{ const present = V.present; V.present = function () { if (present() === true) return true; if (V.covered && first < FIRST.length) try { prime(); } catch (e) { console.warn('[turntable] first', FIRST[first - 1], e); } if (T.on || show) try { drawTable(); } catch (e) { if (!T.bad) { T.bad = 1; console.error('[garden 3D] turntable', e); } } return undefined; }; }
let hid = false;   /* (a shop opened where there is no counter: what you look at stands where you stand, so you step out of your own picture; your friends still see you) */
const alone = () => { const h = T.on && !IN.on && typeof _vs !== 'undefined' && !!_vs.on && !_vs.on.shop.who; if (h !== hid || h) { const m = typeof LV !== 'undefined' && LV.me; if (m && m.root) m.root.visible = !h; hid = h; } };
V.parts.push({ name: 'counter', frame: alone, build() { B = null; first = 0; show = null; job = null; T.on = false; T.k = 0; } });
/* ---------- the keeper ---------- */
const HP = new THREE.Vector3(), HQ = new THREE.Vector3();
const bodyOf = (id) => { const R = IN.folk3; return IN.on && R && R.get(id) || null; };
V.keeperAt = (id) => { const r = bodyOf(id); if (!r || !r.a.root.visible) return null; r.a.J.head.getWorldPosition(HP); r.a.root.getWorldPosition(HQ); HQ.y += V.headTop ? V.headTop(r.a) + .04 : 1.4; HP.y += .1; const p = HP.project(S.camera), x = (p.x + 1) / 2 * S.w, y = (1 - p.y) / 2 * S.h, q = HQ.project(S.camera); return { x, y, top: (1 - q.y) / 2 * S.h, r: Math.abs((1 - q.y) / 2 * S.h - y) }; };
/** The lens before a counter: the keeper in the middle of the picture, the counter at their belt, whatever shape the window has. side: how far to the left they stand (in halves of the picture). */
const lean0 = C.leanTo; C.leanTo = (R, key, t) => {
  if (!key || !key.startsWith('shop:')) return lean0(R, key, t); const r = R.people.get(key.slice(5)); if (!r) { R.lean = null; return; } const st = R.P.stands.counter, yw = clamp(Math.atan2(Math.sin(st ? st.yaw : 0), Math.cos(st ? st.yaw : 0)), -.95, .95), tan = Math.tan(17.5 * Math.PI / 180), d = clamp(.64 / ((V.table.side ? .46 : .74) * (V.table.room || .4) * 2 * tan * S.w / S.h), 3.25, 4.7), head = r.y0 == null || Math.abs(r.a.J.head.getWorldPosition(HP).y - r.y0) > .15 ? r.y0 = r.a.J.head.getWorldPosition(HP).y : r.y0, side = (V.table.side || 0) * (V.table.room || .4) * tan * d * S.w / S.h, x = (st ? st.X : r.x) + Math.cos(yw) * side, z = (st ? st.Z : r.z) - Math.sin(yw) * side;
  const p = R.leanK === key && R.lean ? R.lean.p : new THREE.Vector3(x, 0, z); p.set(lerp(p.x, x, .12), head + .1 - tan * d * .18, lerp(p.z, z, .12)); const d0 = R.leanK === key && R.lean ? R.lean.d : d; R.lean = { p, d: lerp(d0, d, .12), yaw: yw, pitch: .1 }; R.leanK = key;
};
}
