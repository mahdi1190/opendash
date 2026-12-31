/* ============================================================
   HOW GOOD THE PICTURE IS, and three things every material leans on:
     V.gfx      the player's graphics settings (Auto, Low, Medium, High, Ultra and separate switches), kept on this computer
     lamp map   the light of every lamp in the vale in one picture seen from above, so no lamp ever switches on as you walk up to it
     shadows    a smooth, still filter in place of the speckled one that comes with three.js
   Nothing here changes by itself with how near the camera is: a thing that looks one way close to looks that way further off.
   ============================================================ */
const GFX_SETS = {
  low: { res: .7, shadow: 1024, grass: .3, bloom: 1, msaa: 0, ao: 0, far: .8, ground: 0 },
  medium: { res: .85, shadow: 2048, grass: .6, bloom: 1, msaa: 2, ao: 0, far: 1, ground: 1 },
  high: { res: 1, shadow: 3072, grass: 1, bloom: 1, msaa: 4, ao: 0, far: 1, ground: 2 },
  ultra: { res: 1.25, shadow: 4096, grass: 1.7, bloom: 1, msaa: 4, ao: 0, far: 1.25, ground: 3 },
};
const GFX_ORDER = ['low', 'medium', 'high', 'ultra'], GFX_KEY = 'vale3d-graphics';
const GFX = V.gfx = { sets: GFX_SETS, order: GFX_ORDER, want: 'auto', at: 'high', own: {}, now: Object.assign({}, GFX_SETS.high), chip: '', slow: false, step: 0 };
/* Within a level, Auto draws a few pixels fewer in a heavy place and gives them back in a light one: small steps nobody sees, never two close together. */
const GFX_STEPS = [1, .92, .84, .77, .7, .64];
GFX.share = () => (GFX.want === 'auto' && GFX.own.res == null ? GFX_STEPS[GFX.step] : 1);
/** On Low a weak card is short of corners, not of dots: how near the finer forms begin and how far small things are strewn there (1 on every other level), a little less with each step Auto takes. */
GFX.lean = () => (GFX.at === 'low' ? Math.pow(GFX.share(), 1.4) : 1);
/* A new level is felt little by little: how far off things stand, how fine they are and how many there are goes over from the old level's number to the new one's in some seconds, so each comes in or goes at its own rim
   as when you walk, and nothing is switched in one picture. (up 10 s, down 4: a card that is late is helped soon; 2 after your own hand on the settings)
     GFX.mix([low, medium, high, ultra], plain)   the number for now (Low's a little less with each step Auto takes, unless plain)
     GFX.felt                                     changes while it goes over: whoever lays something out only now and then lays it again then
     GFX.aoK, GFX.fine                            how much of the soft corners there is, and how fine the dots are, the same way */
GFX.lv = null; GFX.lk = 1; GFX.felt = 0; GFX.aoK = 0; GFX.fine = 1;
GFX.mix = (a, plain) => { const l = GFX.lv == null ? GFX_ORDER.indexOf(GFX.at) : GFX.lv, i = Math.min(2, Math.floor(l)), x = i ? a[i] : a[0] * (plain ? 1 : GFX.lk); return x + (a[i + 1] - x) * (l - i); };
{ let l = 0, k = 1, hand = -99; const go = (x, to, d) => (x < to ? Math.min(to, x + d) : Math.max(to, x - d)); GFX.byHand = () => { hand = V.t; };
GFX.glide = (dt) => {
  const to = GFX_ORDER.indexOf(GFX.at), tk = GFX.at === 'low' ? GFX.lean() : k, ao = GFX.now.ao, now = GFX.lv == null || !V.playing || V.covered || V.frame < 90, h = V.t - hand < 6 && V.t >= hand;
  if (now) { l = to; k = tk; GFX.aoK = ao; GFX.fine = S.quality || 1; } else { l = go(l, to, dt * (h ? .8 : to > l ? .1 : .25)); k = go(k, tk, dt * .08); GFX.aoK = go(GFX.aoK, ao, dt * .5); GFX.fine = go(GFX.fine, S.quality || 1, dt * .1); }
  GFX.lv = l === to ? to : Math.round(l * 40) / 40; GFX.lk = k === tk ? k : Math.round(k * 50) / 50; GFX.felt = Math.round(GFX.lv * 20) + GFX.lk * .5;
  if (L.grassSet && GFX.grassWant != null && L.grassK !== GFX.grassWant) { const g = go(L.grassK, GFX.grassWant, .06); if (now || h) L.grassSet(GFX.grassWant); else if (V.t > (GFX.grassT || 0) || V.t < GFX.grassT - 2) { GFX.grassT = V.t + .5; L.grassSet(g); } }
}; }
GFX.load = () => { try { const q = JSON.parse(localStorage.getItem(GFX_KEY) || '{}'); if (q.want === 'auto' || GFX_SETS[q.want]) GFX.want = q.want; if (GFX_SETS[q.at] && q.v === 2) { GFX.found = q.at; if (q.step > 0) GFX.step = Math.min(GFX_STEPS.length - 1, q.step | 0); } if (q.own && typeof q.own === 'object') for (const k in q.own) if (k in GFX_SETS.high && typeof q.own[k] === 'number') GFX.own[k] = q.own[k]; } catch (e) { /* the usual ones */ } };
GFX.save = () => { try { localStorage.setItem(GFX_KEY, JSON.stringify({ v: 2, want: GFX.want, at: GFX.found, step: GFX.step, own: GFX.own })); } catch (e) { /* kept for this visit only */ } };
/** V.gfx.set({want: 'auto' | a name, own: {res, shadow, grass, bloom, msaa, ao}}): takes effect at once, and is remembered. */
GFX.set = (q) => { V.lighter = false; /* (your own hand) */ if (q.want) GFX.want = q.want; if (q.own) GFX.own = Object.assign({}, q.own); if (q.want === 'auto') { GFX.step = 0; GFX.fell = false; GFX.t0 = 0; GFX.bad = null; } GFX.at = GFX.want === 'auto' ? GFX.found || GFX.guess() : GFX.want; GFX.calm = 0; GFX.byHand(); GFX.save(); GFX.apply(); };
GFX.guess = () => (/swiftshader|basic render|llvmpipe/i.test(GFX.chip) ? 'low' : GFX.power ? GFX.power < 3 ? 'high' : GFX.power < 5 ? 'medium' : 'low' : /rtx|radeon (rx|pro)|geforce gtx 1[06]|arc\(?t?m?\)? a|apple m\d/i.test(GFX.chip) ? 'high' : GFX.slow ? 'low' : 'medium');
/** How strong the card is, tried out once on this computer (under the cover, a tenth of a second): ms for a million pixels of the kind of sum the ground is made of. A name says little: there are hundreds. */
GFX.trial = () => {
  const r = S.r, W = 640, H = 400, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }), px = new Uint16Array(4), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), D = new Uint8Array(256 * 256 * 4); for (let i = 0; i < D.length; i++) D[i] = (i * 2654435761 >>> 16) & 255;
  const t = new THREE.DataTexture(D, 256, 256); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: t }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float k; void main(){ vec3 c = vec3(k); vec2 p = u * 7.; for (int i = 0; i < 24; i++) { vec3 a = texture2D(t, p + c.xy * .1).rgb; c += a * a / (1. + dot(c, a)); p = p.yx * 1.31 + vec2(sin(c.z + p.x), .37); } gl_FragColor = vec4(c, 1.); }' }));
  const was = r.getRenderTarget(), once = (n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) { m.material.uniforms.k.value = i * .01; r.setRenderTarget(rt); r.render(m, cam); } r.readRenderTargetPixels(rt, 0, 0, 1, 1, px); return performance.now() - t0; };
  let ms = 0, n = 1; const T0 = performance.now(); once(1); const rest = Math.min(once(1), once(1)); for (; n < 400; n *= 3) { ms = once(n); if (ms > 18 || performance.now() - T0 > 160) break; } const best = Math.min(ms, performance.now() - T0 < 160 ? once(n) : ms); r.setRenderTarget(was);
  GFX.power = Math.max(.05, (best - rest * .5) / n / (W * H / 1e6)); GFX.trialMs = Math.round(performance.now() - T0); rt.dispose(); t.dispose(); m.geometry.dispose(); m.material.dispose(); return GFX.power;
};
/** What this level draws. V.lighter: the card let go twice within a minute (94-garden-vale3d.js), so for this once a smaller picture, coarser shadows and less grass, whatever is set; nothing of it is remembered. */
const gfxNow = () => { const n = Object.assign({}, GFX_SETS[GFX.at], GFX.own); if (V.lighter) { n.res = Math.min(n.res * .75, .75); n.shadow = Math.min(n.shadow, 1024); n.grass = Math.min(n.grass, .3); n.msaa = Math.min(n.msaa, 2); n.far = Math.min(n.far, .8); } return n; };
GFX.apply = () => {
  const n = GFX.now = gfxNow(); if (!S.r) return; S.quality = n.res * GFX.share(); const sh = S.sun.shadow; if (sh.mapSize.x !== n.shadow) { sh.mapSize.set(n.shadow, n.shadow); if (sh.map) { sh.map.dispose(); sh.map = null; } S.shadowed = false; } U.uMs.value = n.msaa; U.uTaps4.value = GFX.at === 'low' ? 1 : 0; GFX.grassWant = n.grass; if (L.groundSet) L.groundSet(n.ground); V.resize(); if (GFX.told) GFX.told();
};
/** Before anything is built: which level it will be, so that nothing is made twice. */
GFX.first = () => {
  GFX.load(); const g = S.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); GFX.chip = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); GFX.slow = /intel\(r\) (u?hd|iris)|intel.*uhd/i.test(GFX.chip); GFX.timer = g.getExtension('EXT_disjoint_timer_query_webgl2'); GFX.q = null; GFX.gpu = []; GFX.gap = []; GFX.calm = 0; GFX.t0 = 0; GFX.late = 0; if (GFX.want === 'auto' && !GFX.found) { try { GFX.trial(); } catch (e) { GFX.power = 0; } } GFX.at = GFX.want === 'auto' ? GFX.found || GFX.guess() : GFX.want;  GFX.now = gfxNow(); GFX.for = S.r;
};
GFX.start = () => { if (GFX.for !== S.r) GFX.first(); GFX.apply(); };
/* Auto: the card's own time for a picture is measured (where the browser tells it; else the time between two pictures, less what the game itself worked). Too long: a step fewer pixels, and when there are
   none left to give, a lower level. Room to spare for a good while: a step back, unless that very step was too much a minute ago. A level is only ever raised in the first half minute. */
const med = (a, k) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * (k || .5))];
GFX.before = () => { GFX.b0 = performance.now(); if (GFX.want !== 'auto' && !GFX.watch || !GFX.timer || GFX.q || V.frame % 5) return; const g = S.r.getContext(); GFX.q = g.createQuery(); g.beginQuery(GFX.timer.TIME_ELAPSED_EXT, GFX.q); GFX.open = true; };
GFX.after = () => { GFX.work = performance.now() - GFX.b0; if (GFX.open) { S.r.getContext().endQuery(GFX.timer.TIME_ELAPSED_EXT); GFX.open = false; } };
GFX.pace = (ms) => {
  GFX.glide(Math.min(.1, ms / 1000));
  if (ms > 250 || !S.r) return; const g = S.r.getContext(); GFX.gap.push(ms); if (GFX.gap.length > 240) GFX.gap.shift();
  if (GFX.q && !GFX.open && g.getQueryParameter(GFX.q, g.QUERY_RESULT_AVAILABLE)) { if (!g.getParameter(GFX.timer.GPU_DISJOINT_EXT)) { GFX.gpu.push(g.getQueryParameter(GFX.q, g.QUERY_RESULT) / 1e6); if (GFX.gpu.length > 24) GFX.gpu.shift(); } g.deleteQuery(GFX.q); GFX.q = null; }
  if (GFX.want !== 'auto' || V.cine || (V.frame % 45)) return; GFX.t0 = GFX.t0 || V.t; if (V.t < (GFX.calm || GFX.t0 + 2) || GFX.gap.length < 60) return;
  const beat = Math.max(6, Math.min(17, med(GFX.gap, .08))), room = Math.min(16.7, Math.max(beat, 9)), card = GFX.gpu.length > 9 ? med(GFX.gpu, .6) : 0, gap = med(GFX.gap, .6), i = GFX_ORDER.indexOf(GFX.at), k = GFX.step, fixed = GFX.own.res != null, last = fixed ? 0 : GFX_STEPS.length - 1;
  /* without the card's own clock only a picture that is late while the game itself was quick says that the card is slow */
  /* (and it has to be the card that holds the picture up: where the game's own work or a busy computer takes longer, fewer dots win nothing and the picture was only made poorer) */
  const slow = card ? card > room * .92 && card > gap * .7 : gap > room * 1.5 && (GFX.work || 0) * 2.2 < gap, need = card ? card / (room * .8) : gap / room, now = GFX_STEPS[k];
  GFX.ms = card; GFX.late = slow ? (GFX.late || 0) + 1 : 0; let to = i, st = k;
  if (GFX.late >= 2) { GFX.bad = { at: i, k, t: V.t }; if (k < last) { st = k + 1; while (st < Math.min(last, k + 3) && (now / GFX_STEPS[st]) ** 2 < need) st++; } else if (i > 0) { to = i - 1; st = fixed ? 0 : 1; GFX.fell = true; } }
  else if (card && k > 0) { const up = card * (GFX_STEPS[k - 1] / now) ** 2, b = GFX.bad; if (up < room * .74 && !(b && b.at === i && k - 1 <= b.k && V.t - b.t < 60)) { GFX.good = (GFX.good || 0) + 1; if (GFX.good >= 6) st = k - 1; } else GFX.good = 0; }
  else if (card && card < room * .36 && V.t - GFX.t0 < 40 && !GFX.fell && i < 3) to = i + 1;
  if (to === i && st === k || V.lighter && (to > i || to === i && st < k)) return; GFX.good = GFX.late = 0; GFX.gpu = []; GFX.gap = []; GFX.calm = V.t + (to === i ? 2.5 : 5); GFX.step = st; if (to !== i) { GFX.at = GFX.found = GFX_ORDER[to]; GFX.save(); GFX.apply(); } else { GFX.found = GFX.at; GFX.save(); S.quality = GFX.now.res * GFX.share(); V.resize(); }
};

GFX.fps = () => (GFX.gap && GFX.gap.length > 30 ? Math.round(1000 / (GFX.gap.reduce((s, v) => s + v, 0) / GFX.gap.length)) : 0);

/* ---------- the lamp map ---------- */
/* For each spot of ground: A = the light that reaches it (rgb) and its weight; B = the way to that light (east, south), how high the lamp hangs, how high above its own ground. Weighted sums,
   so where two lamps meet they mix. A wall or a person asks the same picture and works out its own share from where it stands and which way it faces. */
let LMN = 512; const LM = { a: null, b: null, A: null, B: null, box: null, todo: [] };
U.tLampA = { value: null }; U.tLampB = { value: null }; U.uLampBox = { value: new THREE.Vector4(0, 0, 1, 1) }; U.uLampOn = { value: 0 }; U.uCarry = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) };
const _lc = new THREE.Color(), _l0 = new THREE.Vector2(), _l1 = new THREE.Vector2(), _lb = new THREE.Box2();
/** The square of the picture a lamp reaches. */
function lampBox(q) { const R = q.reach * 1.25, x = (q.x - L0) / (LS / LMN), z = (q.y * ZS + .15 - L0 * ZS) / (LS * ZS / LMN), rx = R / (LS / LMN), rz = R / (LS * ZS / LMN); return [Math.max(0, Math.floor(x - rx)), Math.max(0, Math.floor(z - rz)), Math.min(LMN - 1, Math.ceil(x + rx)), Math.min(LMN - 1, Math.ceil(z + rz))]; }
/** A lamp that only goes along (a tram's, a train's, a boat's): out of the picture its light stays where it was laid and comes after when it can be seen; far off it is laid again after half a step of the map, not for a hair's breadth. */
const rides = (o, q, f) => { if (!V.lean || !(o.lit > .99) || o.lit !== q.lit || o.reach !== q.reach || o.c !== q.c || o.base !== q.base || V.underground) return false; const z = q.y * ZS, R = q.reach * 1.25, h = V.height(q.x, q.y), d = Math.abs(q.x - f.x) + Math.abs(z - f.z); return !V.inEye(q.x, h, z, R + 2) && !V.inEye(o.x, h, o.y * ZS, R + 2) || d > 40 && Math.abs(o.x - q.x) + Math.abs(z - o.y * ZS) < .3; };
const LFADE = 10;   // how many lamps may be coming up or going down at once: the nearest first, so dusk runs down the lanes instead of stopping the picture
const much = (b) => (b[2] - b[0] + 1) * (b[3] - b[1] + 1);
function lampMap(list, dt) {
  // a whole country of lamps is gone through every fourth frame after dark, and hardly ever while no lamp shows (the time that went by is kept, so they come up just as fast)
  if (LM.todo.length && LM.under === V.underground) layLamps(LM.rush-- > 0 ? 6 : 2);
  LM.dt = (LM.dt || 0) + dt; if (LM.a && LM.under === V.underground && (LM.tick = (LM.tick || 0) + 1) < (U.uLampOn.value > .004 || U.uNight.value > .02 ? 4 : 45)) return; LM.tick = 0; dt = Math.min(.12, LM.dt); LM.dt = 0;
  // each lamp comes up and goes down over a third of a second; only the squares round lamps that are changing are laid again
  const f = U.uFocus.value, first = !LM.a, now = first || LM.under !== V.underground; let turning = null, busy = 0;
  /* (what stands about you every time; the rest of the country every tenth time, or when you have gone some way) */ const full = now || !LM.near || LM.len !== list.length || ++LM.runs > 9 || Math.abs(f.x - LM.fx) + Math.abs(f.z - LM.fz) > 14; if (full) { LM.runs = 0; LM.len = list.length; LM.fx = f.x; LM.fz = f.z; LM.near = list.filter(q => Math.abs(q.x - f.x) + Math.abs(q.y * ZS - f.z) < 90 || q.lit > 0 && q.lit < 1); } if (!full) list = LM.near;
  for (const q of list) { const to = q.on && (q.floor === 1) === !!V.underground ? 1 : 0; if (q.lit == null) q.lit = now ? to : 0; if (q.lit === to) continue; if (now) { q.lit = to; continue; } if (q.lit > 0 && q.lit < 1) { busy++; q.lit = to > q.lit ? Math.min(to, q.lit + dt * 3) : Math.max(to, q.lit - dt * 3); } else (turning || (turning = [])).push(q); }
  if (turning && busy < LFADE) { const d = (q) => (q.x - f.x) ** 2 + (q.y * ZS - f.z) ** 2; if (turning.length > LFADE - busy) turning.sort((a, b) => d(a) - d(b)); for (const q of turning.slice(0, LFADE - busy)) q.lit = q.lit ? .97 : .03; }
  if (!LM.a) { LMN = Math.min(1024, Math.round(512 * LS / 296 / 32) * 32); const T = (n) => { const t = new THREE.DataTexture(new Uint16Array(LMN * LMN * 4), LMN, LMN, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return U[n].value = t; }; LM.a = T('tLampA'); LM.b = T('tLampB'); U.uLampBox.value.set(L0, L0 * ZS, 1 / LS, 1 / (LS * ZS)); LM.had = new Map(); LM.todo = []; }
  LM.under = V.underground; LM.turn = (LM.turn || 0) + 1; const had = LM.had, dirty = []; let gone = full ? had.size : 0;
  for (const q of list) { const o = q._lm && q._lm.of === had ? q._lm : null; if (o && full) gone--; if (o && o.lit === q.lit && Math.abs(o.x - q.x) < .02 && Math.abs(o.y - q.y) < .02 && Math.abs(o.h - q.h) < .02 && o.reach === q.reach && o.c === q.c && o.base === q.base || o && rides(o, q, f)) { o.turn = LM.turn; continue; } if (o && o.lit > .004) dirty.push(o.box); const box = lampBox(q); if (q.lit > .004) dirty.push(box); had.set(q, q._lm = { lit: q.lit, x: q.x, y: q.y, h: q.h, reach: q.reach, c: q.c, base: q.base, box, turn: LM.turn, of: had }); }
  if (gone > 0) for (const [q, o] of had) if (o.turn !== LM.turn) { had.delete(q); q._lm = null; if (o.lit > .004) dirty.push(o.box); }
  if (!dirty.length) return; dirty.push(...LM.todo);
  if (dirty.length > 40) { /* (so many: the tiles of the map they touch, each once) */ const T = new Set(); for (const [x0, y0, x1, y1] of dirty) for (let j = y0 >> 5; j <= y1 >> 5; j++) for (let i = x0 >> 5; i <= x1 >> 5; i++) T.add(j * 64 + i); dirty.length = 0; for (const k of T) dirty.push([(k & 63) << 5, (k >> 6) << 5, ((k & 63) << 5) + 31, ((k >> 6) << 5) + 31]); }
  else for (let again = true; again;) { again = false; for (let i = 0; i < dirty.length && !again; i++) for (let j = i + 1; j < dirty.length; j++) { const a = dirty[i], b = dirty[j]; if (a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]) { const u = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; if (much(u) > (much(a) + much(b)) * 1.05) continue; dirty[i] = u; dirty.splice(j, 1); again = true; break; } } }   // (one square for both only where that is less to lay: a street of lamps joined by their corners was half a town)
  LM.todo = dirty; LM.rush = now ? 20 : 0; layLamps(first ? 1e9 : now ? 6 : 2);   /* (going under the ground and coming up changes every lamp of the country: those about you first, in the dark of the stair) */
}
/** Lay the squares that wait, nearest first, for about ms: a street that lights up, or a quarter that comes into the lists as you walk, is a few pictures' work and never one long one. */
function layLamps(ms) {
  const t0 = performance.now(), had = LM.had, done = [], mid = (b) => (b[0] + b[2]) / 2 * LS / LMN + L0, far = (b) => Math.abs(mid(b) - U.uFocus.value.x) + Math.abs((b[1] + b[3]) / 2 * LS * ZS / LMN + L0 * ZS - U.uFocus.value.z);
  const sx = LS / LMN, sz = LS * ZS / LMN, z0 = L0 * ZS, H = THREE.DataUtils.toHalfFloat, a = LM.a.image.data, b = LM.b.image.data;
  while (LM.todo.length && (!done.length || performance.now() - t0 < ms)) {
    let at = 0; if (ms < 1e9) for (let i = 1, d = far(LM.todo[0]); i < LM.todo.length; i++) { const e = far(LM.todo[i]); if (e < d) { d = e; at = i; } } const box = LM.todo.splice(at, 1)[0], [x0, y0, x1, y1] = box;
    if (ms < 1e9 && much(box) > 1600) { if (x1 - x0 > y1 - y0) { const m = x0 + x1 >> 1; LM.todo.push([x0, y0, m, y1], [m + 1, y0, x1, y1]); } else { const m = y0 + y1 >> 1; LM.todo.push([x0, y0, x1, m], [x0, m + 1, x1, y1]); } continue; } done.push(box);
    const wide = x1 - x0 + 1, much4 = wide * (y1 - y0 + 1) * 4; if (!LM.A || LM.A.length < much4 || LM.A.length > 2e6 && much4 < 1e6) { LM.A = new Float32Array(Math.max(65536, much4)); LM.B = new Float32Array(LM.A.length); } else { LM.A.fill(0, 0, much4); LM.B.fill(0, 0, much4); } const { A, B } = LM;   // (a sheet to add up on, as big as the square being laid)
    for (const [q, o] of had) { const X = o.box; if (o.lit < .004 || X[0] > x1 || X[2] < x0 || X[1] > y1 || X[3] < y0) continue; _lc.set(q.c); const R = q.reach * 1.25, qz = q.y * ZS + .15, base = q.base == null ? V.height(q.x, q.y) : q.base, i0 = Math.max(x0, X[0]), i1 = Math.min(x1, X[2]), j0 = Math.max(y0, X[1]), j1 = Math.min(y1, X[3]);
      const cr = _lc.r, cg = _lc.g, cb = _lc.b, qh = q.h, hh = qh * qh, up = base + qh, R4 = 1 / (R * R * R * R), lit = 7.5 * q.lit * (q.k || 1), qx = q.x - L0; for (let j = j0; j <= j1; j++) { const dz = qz - (z0 + (j + .5) * sz), z2 = dz * dz + hh; for (let i = i0, k = ((j - y0) * wide + i0 - x0) * 4; i <= i1; i++, k += 4) { const dx = qx - (i + .5) * sx, d2 = dx * dx + z2, w0 = 1 - d2 * d2 * R4; if (w0 <= 0) continue; const w = lit * Math.pow(d2 > .05 ? d2 : .05, -.85) * w0 * w0; A[k] += cr * w; A[k + 1] += cg * w; A[k + 2] += cb * w; A[k + 3] += w; B[k] += dx * w; B[k + 1] += dz * w; B[k + 2] += up * w; B[k + 3] += qh * w; } } }
    for (let j = y0, k = 0; j <= y1; j++) for (let i = (j * LMN + x0) * 4, e = (j * LMN + x1 + 1) * 4; i < e; i++, k++) { a[i] = A[k] ? H(A[k]) : 0; b[i] = B[k] ? H(clamp(B[k], -60000, 60000)) : 0; }
  }
  /* (each square goes to the card in one piece, from a second hand on the same numbers: three.js would send it a row at a time, hundreds of them) */
  for (const t of [LM.a, LM.b]) { const p = S.r && S.r.properties.get(t); if (!p || !p.__webglTexture || p.__version !== t.version) { t.needsUpdate = true; continue; } const hand = t.hand || (t.hand = new THREE.DataTexture(t.image.data, LMN, LMN, t.format, t.type)); for (const [x0, y0, x1, y1] of done) S.r.copyTextureToTexture(hand, t, _lb.set(_l0.set(x0, y0), _l1.set(x1 + 1, y1 + 1)), _l0); }
}
const GLSL_LAMP = V.GLSL_LAMP = `
#ifdef TOON
#define LAMP_F(x) mix(max(0., x), toon(x), .7)
#else
#define LAMP_F(x) max(0., x)
#endif
uniform sampler2D tLampA, tLampB; uniform vec4 uLampBox, uCarry[4]; uniform float uLampOn;
vec3 carryLit(vec3 p, vec3 n, float wrap){ float s = 0.; for (int i = 0; i < 4; i++) { if (uCarry[i].w < .004) continue; vec3 l = uCarry[i].xyz - p; float d = dot(l, l) + .7; s += uCarry[i].w * pow(d, -.8) * (1. - smoothstep(16., 72., d)) * max(0., (dot(n, l) / sqrt(d) + wrap) / (1. + wrap)); } return vec3(1., .56, .26) * s; }
vec3 lampSoft(vec3 c){ float m = max(c.r, .001), o = max(0., m - 2.2); return c * ((min(m, 2.2) + o / (1. + o * .45)) / m); } /* two lamps and a lantern together are bright, never a white hole */
vec3 lampLit(vec3 p, vec3 n, float wrap){ vec3 mine = carryLit(p, n, max(wrap, .4)); if (uLampOn < .004) return lampSoft(mine); vec2 u = (p.xz - uLampBox.xy) * uLampBox.zw; vec4 a = texture2D(tLampA, u); if (a.a < .002) return lampSoft(mine); vec4 b = texture2D(tLampB, u) / a.a;
  vec3 l = vec3(b.x, b.z - p.y, b.y); float d0 = dot(b.xy, b.xy) + b.w * b.w, d1 = dot(l, l) + .12, up = min(pow(d0 / d1, .85), 3.5), f = LAMP_F((dot(n, l) / sqrt(d1) + wrap) / (1. + wrap)); return lampSoft(mine + a.rgb * up * f * uLampOn); }
`;

/* ---------- shadows: nine soft taps in a fixed square, the same for every picture, so an edge neither speckles nor crawls; it fades out before the shadow picture ends ---------- */
U.uMs = { value: 1 }; U.uTaps4 = { value: 0 }; U.uShIn = { value: 0 }; U.uShAt = { value: new THREE.Vector2() };   /* (on Low four taps, set between the nine: a little harder an edge, half the work; uShIn: how far inside the shadow picture's rim the shadows end, while its size changes, and uShAt: how far you are from its middle: 90-stage.js) */
(function () {
  const C = THREE.ShaderChunk, s = C.shadowmap_pars_fragment, i = s.indexOf('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'), a = s.lastIndexOf('vec2 texelSize', i), e = s.indexOf('* 0.2;', i); if (i < 0 || a < 0 || e < 0) return;
  C.shadowmap_pars_fragment = 'uniform float uTaps4, uShIn; uniform vec2 uShAt;\n' + s.slice(0, a) + `
    vec2 v3p = shadowRadius / shadowMapSize; float v3s = 0.; if ( uTaps4 > .5 ) v3s = 4. * ( texture( shadowMap, vec3( shadowCoord.xy + vec2( -.6, -.6 ) * v3p, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( .6, -.6 ) * v3p, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( -.6, .6 ) * v3p, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( .6, .6 ) * v3p, shadowCoord.z ) ) );
    else for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) v3s += float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) * texture( shadowMap, vec3( shadowCoord.xy + vec2( i, j ) * v3p, shadowCoord.z ) );
    vec2 v3c = shadowCoord.xy - uShAt, v3e = min( v3c, 1. - v3c ); shadow = mix( 1., smoothstep( .18, .82, v3s / 16. ), smoothstep( 0., .05, min( v3e.x, v3e.y ) - uShIn ) );` + s.slice(e + 6);
})();

/* ---------- edges: bright snow beside a dark branch keeps its smooth edge only if the two are brought closer together before the card averages them. So whatever the garden's own camera sees is
   written squeezed (c / (1 + .6 max)), and the finish (80-air.js) opens it up again. The camera carries the sign for it: a speck in a corner of its matrix that is otherwise always nought.
   A light divided by nothing is no number at all, and the glow took such dots for the brightest thing there is: a tall white blaze out of a clear sky. Whatever is no number, or past anything a lamp gives, is a plain pale grey. ---------- */
const HDR_MARK = 1e-9, GLSL_SQUEEZE = '\nif ( viewMatrix[ 0 ][ 3 ] > 0. ) { if ( ! ( dot( abs( gl_FragColor.rgb ), vec3( 1. ) ) < 4e3 ) ) gl_FragColor.rgb = vec3( .4, .4, .44 ); gl_FragColor.rgb = max( gl_FragColor.rgb, vec3( 0. ) ); gl_FragColor.rgb /= 1. + .6 * max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ); }\n';
const GLSL_OPEN = 'vec3 hdr(vec3 c){ c = min(max(c, vec3(0.)), vec3(1.667)); return c / (1. - .6 * min(max(c.r, max(c.g, c.b)), 1.55)); }\n';
THREE.ShaderChunk.fog_fragment += GLSL_SQUEEZE;
{ const M = THREE.Material.prototype, X = THREE.ShaderMaterial.prototype, m = M.onBeforeCompile; V.leave(() => { M.onBeforeCompile = m; delete X.onBeforeCompile; }); }   /* (what is hung on every material here and in 88-sky.js knows this vale: it goes when the garden closes, or three.js keeps the closed one) */
THREE.ShaderMaterial.prototype.onBeforeCompile = function (sh) { if (sh.fragmentShader.includes('<fog_fragment>') || sh.fragmentShader.includes('viewMatrix[ 0 ][ 3 ]')) return; const i = sh.fragmentShader.lastIndexOf('}'); sh.fragmentShader = sh.fragmentShader.slice(0, i) + GLSL_SQUEEZE + sh.fragmentShader.slice(i); };
const squeezed = (c) => c.multiplyScalar(1 / (1 + .6 * Math.max(c.r, c.g, c.b)));
