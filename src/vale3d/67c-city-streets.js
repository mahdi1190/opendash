/* ============================================================
   THE PEOPLE IN THE STREETS. Who is out of doors, and where, comes from the day of the city (94-garden-city-4live.js): the same on every screen.
   Here they get bodies: the nearest are whole people (V.resident, at most one new one a frame, out of its own slice of time), all the others one
   instanced crowd of small simple figures in the same clothes' colours, drawn in one go.
     V.street3 = { M: who is about: id -> r, bodies, ms: what a frame of it costs }
   A walk is read from the clock, so nobody slides: the feet go as fast as the ground does. Somebody who is spoken to stands still and is late
   (r.lag) by as much; afterwards they step out a little until they are on time again. Out of a door and in at one: the door opens for them.
   ============================================================ */
{
const { clamp, lerp } = THREE.MathUtils, ZS_ = V.ZS || .8, X3 = V.street3 = { M: new Map(), pool: new Map(), bodies: 0, ms: 0, on: false, next: 0, far: 0 }, FARMAX = 90;
const LIM = { low: [6, 17, 30, 2], medium: [10, 22, 44, 4], high: [14, 26, 60, 6], ultra: [18, 32, 72, 8] };   // (whole bodies, how near they are, how far the crowd goes, shadows of whole bodies)
V.POSES.oversill = V.POSES.oversill || { still: 1, ex: 'calm', f(A, t, a) { A.tx = .46 + Math.sin(t * .8) * .015; V.reach(A, a, 'R', [-.13, .13, .3], -.7); V.reach(A, a, 'L', [.12, .13, .32], .7); A.hx = -.2 + Math.sin(t * .23) * .12; A.hy = Math.sin(t * .31 + a.seed) * .75; } };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (dt, k) => 1 - Math.exp(-dt * k);
/* ---------- what they carry: made once, a copy for each hand ---------- */
const PROTO = {}, made = (id, f) => { if (!PROTO[id]) { const k = new Kit('st-' + id); f(k); PROTO[id] = V.mesh(k, mats.actor); } return new THREE.Mesh(PROTO[id].geometry, PROTO[id].material); };
const PROP = {
  broom() { const m = made('broom', (k) => k.group({ rx: .2, rz: -.08 }, () => { k.tube([[0, .34, 0], [.004, -.3, .004], [0, -.72, 0]], [.0105, .0115, .012], '#8d6a40', { seg: 6 }); k.cyl(.03, .034, .05, '#6b4a2c', { y: -.76, seg: 8 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); k.tube([[Math.cos(a) * r * .024, -.74, Math.sin(a) * r * .02], [Math.cos(a) * r * .075, -.93, Math.sin(a) * r * .05]], [.006, .003], ['#b08d4e', '#9c7a40', '#c0a062'][i % 3], { seg: 4 }); } })); m.userData.hang = 1; return m; },
  sack() { const g = new THREE.Group(), m = made('sack', (k) => { k.lump(.17, '#a58d63', { det: 2, lump: .22, sx: .85, sy: 1.25, sz: .8, y: .04 }); k.lump(.05, '#94794f', { det: 1, y: .24, sy: .7 }); k.tube([[-.03, .2, .02], [0, .215, .035], [.03, .2, .02]], .008, '#5d4a30', { seg: 5 }); }); m.rotation.set(-.55, 0, .3); g.userData.worn = [{ m, j: 'torso', p: [-.085, .36, -.1], q: [-.6, .2, .35] }]; return g; },
  crate() { const g = new THREE.Group(), m = made('crate', (k) => { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { k.box(.34, .052, .012, '#a7834f', { y: -.08 + i * .062, z: s * .115, vary: .12 }); k.box(.012, .052, .22, '#9a7644', { x: s * .165, y: -.08 + i * .062, vary: .12 }); } k.box(.33, .012, .22, '#7d5e36', { y: -.085 }); for (let i = 0; i < 9; i++) k.lump(.045, ['#8a3b2a', '#6d7b3a', '#b0803a'][i % 3], { det: 1, x: (i % 3 - 1) * .095, z: (Math.floor(i / 3) - 1) * .065, y: .055 }); }); g.userData.worn = [{ m, j: 'torso', p: [0, .15, .27] }]; return g; },
  cup() { return V.tool('mug'); }, fiddle() { return V.tool('fiddle'); }, basket() { return V.tool('basket'); }, bucket() { return V.tool('bucket'); }, lantern() { return V.tool('lantern'); }, umbrella() { return V.tool('umbrella'); }, book() { return V.tool('book'); },
};
const POSE = { chairtalk: 'chair', fiddle: 'play', nod: 'idle', load: 'load' };
const drop = (r) => { if (r.a) { r.a.hold('R', null); r.hold = ''; } };
/* ---------- the far crowd: one shape, moved by the graphics card ---------- */
const FAR = {}; X3.crowd = FAR;
/** aS: [which part of the body: 0 trunk, 1 2 arms, 3 4 legs, 5 head; which colour: 0 skin 1 hair 2 upper 3 lower 4 shoes 5 hat; worn only by: 0 all, 1 skirts, 2 hats, 3 beasts' ears, 4 no skirt] */
function shape() {
  const k = new Kit('far-folk'), S = []; k.vary = 0; k.shade = 0; const part = (p, c, w, f) => { const n = k.P.length / 3; f(); for (let i = n; i < k.P.length / 3; i++) S.push(p, c, w); }, W = '#ffffff';
  part(0, 2, 0, () => k.turn([[0, .56], [.09, .56], [.098, .64], [.088, .74], [.108, .87], [.1, .93], [.045, .965], [0, .97]], W, { seg: 9, sz: .74 }));
  part(0, 3, 1, () => k.turn([[.02, .7], [.092, .7], [.125, .5], [.16, .2], [.15, .2], [.02, .5]], W, { seg: 10, sz: .85 }));
  part(0, 0, 0, () => k.cyl(.036, .036, .06, W, { y: .95, seg: 6, r: 0 }));
  for (const [p, s] of [[1, 1], [2, -1]]) { part(p, 2, 0, () => k.tube([[s * .115, .915, 0], [s * .15, .75, 0], [s * .158, .6, .015]], [.036, .032, .027], W, { seg: 6 })); part(p, 0, 0, () => k.ball(.03, W, { x: s * .158, y: .565, z: .02, seg: 5, rows: 4 })); }
  for (const [p, s] of [[3, 1], [4, -1]]) { part(p, 3, 0, () => k.tube([[s * .052, .6, 0], [s * .054, .32, .004], [s * .054, .29, .004], [s * .055, .07, -.004]], [.052, .042, .042, .036], W, { seg: 6 })); part(p, 4, 0, () => k.box(.07, .07, .17, W, { x: s * .055, y: 0, z: .035 })); }
  part(5, 0, 0, () => k.ball(.098, W, { y: 1.105, sy: 1.12, seg: 9, rows: 7 })); part(5, 1, 0, () => k.ball(.106, W, { y: 1.125, z: -.014, sy: 1.08, seg: 9, rows: 6 }));
  part(5, 0, 0, () => k.ball(.086, W, { y: 1.085, z: .034, sy: 1.05, sx: .95, seg: 8, rows: 6 }));
  part(5, 5, 2, () => k.turn([[0, 1.17], [.15, 1.17], [.15, 1.182], [.1, 1.19], [.092, 1.25], [.05, 1.28], [0, 1.28]], W, { seg: 9 }));
  part(5, 1, 3, () => { for (const s of [1, -1]) k.ball(.04, W, { x: s * .07, y: 1.23, sz: .5, sy: 1.5, seg: 5, rows: 4 }); k.ball(.045, W, { y: 1.07, z: .12, sz: 1.2, seg: 6, rows: 5 }); });
  const g = k.build(); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 3)); return g;
}
const DECL = 'attribute vec3 aS; attribute vec4 iA; attribute vec3 iC0, iC1, iC2, iC3, iC4, iC5;\n', MOVE = `
  { float fw = iA.w, sk = mod(fw, 2.), ht = mod(floor(fw / 2.), 2.), er = floor(fw / 4.); float sit = step(.5, iA.z) * step(iA.z, 1.5), busy = step(1.5, iA.z);
    bool gone = (aS.z > .5 && aS.z < 1.5 && (sk < .5 || sit > .5)) || (aS.z > 1.5 && aS.z < 2.5 && ht < .5) || (aS.z > 2.5 && aS.z < 3.5 && er < .5);
    vec3 q = transformed; float am = iA.y;
    if (aS.x > 2.5 && aS.x < 4.5) { float sd = aS.x < 3.5 ? 0. : 3.14159, sw = sin(iA.x + sd); float sm = am * (1. - .56 * sk); float hip = mix(-sw * .52 * sm, -1.45, sit), kn = mix(max(0., cos(iA.x + sd + .4)) * .85 * sm + .06, 1.4, sit); q.y -= .6; float kk = q.y + .3; if (kk < 0.) { float c = cos(kn), s = sin(kn); vec2 v = vec2(kk, q.z); q.y = -.3 + v.x * c - v.y * s; q.z = v.x * s + v.y * c; } { float c = cos(hip), s = sin(hip); vec2 v = q.yz; q.y = v.x * c - v.y * s; q.z = v.x * s + v.y * c; } q.y += .6; }
    else if (aS.x > .5 && aS.x < 2.5) { float sd = aS.x < 1.5 ? 3.14159 : 0.; float a = mix(-sin(iA.x + sd) * .5 * am - .06, -.75 + sin(iA.x * .8 + sd) * .12, max(sit, busy)); q.y -= .915; float c = cos(a), s = sin(a); vec2 v = q.yz; q.y = v.x * c - v.y * s; q.z = v.x * s + v.y * c; if (max(sit, busy) > .5) q.z += max(0., -.12 - q.y) * .5; q.y += .915; }
    q.y += abs(sin(iA.x)) * .012 * am; if (gone) q = vec3(0., .85, 0.); transformed = q;
    vec3 sc = aS.y < .5 ? iC0 : aS.y < 1.5 ? iC1 : aS.y < 2.5 ? iC2 : aS.y < 3.5 ? iC3 : aS.y < 4.5 ? iC4 : iC5; vColor.rgb *= sc; }
`;
function crowd() {
  const g = shape(), at = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(FARMAX * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; FAR.A = at('iA', 4); FAR.C = [0, 1, 2, 3, 4, 5].map(i => at('iC' + i, 3));
  const m = FAR.m = new THREE.InstancedMesh(g, patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'farfolk', folk: true, noSnow: true, rim: .3, vDecl: DECL, vBegin: MOVE }), FARMAX); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DECL).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVE.replace(/vec3 sc = [^}]*sc;/, '')); }; dm.customProgramCacheKey = () => 'farfolk-depth'; m.customDepthMaterial = dm; S.scene.add(m); FAR.who = new Array(FARMAX).fill('');
}
/* the colours somebody is known by from afar */
const _col = new THREE.Color(), hex = (tab, id, d) => { if (/^#/.test(id || '')) return id; try { const v = _PF_COLOUR_TABLES[tab][id]; return !v ? d : typeof v === 'string' ? v : v.hex || v.c || v.col || d; } catch (e) { return d; } };
function coat(look, seed) {
  const L = [], put = (h, k) => { _col.set(h); const q = k || 1; L.push([_col.r * q, _col.g * q, _col.b * q]); }, p = look && look.person; let f = 0;
  if (p) { const skirt = /midi|skirt|pleated/.test(p.bottom || '') || p.dress && p.dress !== 'none', hat = p.hat && p.hat !== 'none', out = p.outer && p.outer !== 'none'; put(hex('skin', p.skin, '#d9a888')); put(hex('hair', p.hairCol, '#4a3324')); put(out ? hex('cloth', p.outerCol, '#46505a') : hex('cloth', p.dressCol || p.topCol, '#8a8272'), .82); put(hex('cloth', p.dress && p.dress !== 'none' ? p.dressCol : p.bottomCol, '#4a463f'), .82); put(hex('cloth', p.shoesCol, '#3a2c22'), .8); put(hex('cloth', p.hatCol, '#4a4038'), .82); f = (skirt || p.outer === 'trench' ? 1 : 0) + (hat ? 2 : 0); if (p.hair === 'bald' || p.hair === 'norwood7') L[1] = L[0]; }
  else { const P = (V.FOLK_PAL || {})[look && look.animal] || { fur: '#8a7058', dark: '#4a3a2e' }, dress = /dress|apron/.test(look && look.style || ''); put(P.fur); put(P.fur, .92); put(look && look.main || '#5a5a50', .85); put(dress ? look.main || '#5a5a50' : look && look.legs || '#4c443a', .85); put(P.dark); put('#5a4a38'); f = (dress ? 1 : 0) + (look && look.hat && look.hat !== 'none' ? 2 : 0) + 4; } void seed; return { L, f };
}
/* ---------- where somebody is on their stretch of the day at second s ---------- */
function place(r, s) {
  if (r.fix) return r; const L = r.L; let i = r.i || 0; if (i >= L.length || s < L[i].t0) i = 0; while (i < L.length - 1 && L[i].t1 <= s) i++; if (i !== r.i) { r.i = i; r.k = 0; } const g = L[i]; if (g.room || s > g.t1 + .5) return null;
  if (!g.W) { r.x = g.x; r.y = g.y; r.sp = 0; if (g.fx != null) r.want = Math.atan2(g.fx - g.x, (g.fy - g.y) * ZS_); r.pose = g.pose || 'idle'; r.seat = g.seat || 0; r.prop = g.prop || ''; r.tight = g.tight; return g; }
  const P = g.W.P, d = clamp((s - g.t0) * g.sp, 0, g.W.l); let k = r.k || 0; if (k > P.length - 2 || P[k][2] > d) k = 0; while (k < P.length - 2 && P[k + 1][2] <= d) k++; r.k = k; const p = P[k], q = P[k + 1], n = q[2] - p[2], u = n > 1e-6 ? (d - p[2]) / n : 0; r.x = lerp(p[0], q[0], u); r.y = lerp(p[1], q[1], u); r.sp = g.sp; r.seat = 0; r.tight = 0; r.prop = g.prop || ''; r.pose = r.prop === 'sack' ? 'load' : r.prop === 'crate' ? 'carry' : 'idle';
  r.want = g.back ? Math.atan2(g.fx - q[0], (g.fy - q[1]) * ZS_) : n > 1e-6 ? Math.atan2(q[0] - p[0], (q[1] - p[1]) * ZS_) : r.want; return g;
}
/** The day's list of who is about, a few times a second. */
function roll(T, R) {
  const L = cityOut(_gw.px, _gw.py, R), n = ++X3.next; let made = 0; for (const q of L) {
    let r = X3.M.get(q.id); if (!r) { if (X3.M.size >= FARMAX + 18 || made > 14) continue; made++; const row = cityResident(q.id) || _ctyPassRow(q.id); r = { id: q.id, row, L: q.L, lag: 0, ox: 0, oz: 0, h: gardenHash(q.id), at: { id: q.id, x: q.x, y: q.y, act: q.act }, tall: 1 }; const C = coat(row.look, q.id); r.C = C.L; r.f = C.f; r.tall = row.look && row.look.tall || 1; if (!place(r, T.s)) continue; r.yaw = r.want || 0; r.fresh = 1;
      // just out of a door: they come through it
      const g = r.L[r.i]; if (g.W && T.s - g.t0 < 2.2 && q.d < 34) { const d = V.doorNear && V.doorNear(g.W.P[0][0], g.W.P[0][1], 2); if (d && !d.way) { r.lag = T.s - g.t0; r.go = { k: 0, from: 1, d, a: [d.at[0] - d.n[0] * .4, d.at[1] - d.n[1] * .4], b: [g.W.P[0][0], g.W.P[0][1] * ZS_] }; try { V.openDoor(d, 1.5, { quiet: 1 }); } catch (e) { /* a door of its own kind */ } } } X3.M.set(q.id, r); }
    r.n = n; r.d = q.d; r.act = q.act; r.at.act = q.act; if (q.L !== r.L && !r.lag) { r.L = q.L; r.i = 0; } }
  sills(n); for (const [id, r] of X3.M) if (r.n !== n && !r.go && !r.held && !(r.lag > 0)) gone(id, r);
}
/** Those who are at their window at home lean out of it, where the house has one that opens on the street. */
function sills(n) {
  if (!V.cityHouse) return; let m = 0; for (const [id, w] of _ctl.now) { if (!w || w.stand !== 'window' || !w.room || m > 3) continue; const h = cityHome(w.room); if (!h) continue; if (Math.hypot(h.door.x - _gw.px, (h.door.y - _gw.py) * ZS_) > 22) continue; const q = V.cityHouse(h.lot); if (!q || !q.sills || !q.sills.size) continue; let r = X3.M.get(id); if (r && !r.fix) continue;
    if (!r) { const L = [...q.sills.values()], s = L[gardenHash(id) % L.length]; if ([...X3.M.values()].some(o => o.fix === s)) continue; const row = cityResident(id); if (!row) continue; r = { id, row, fix: s, L: null, lag: 0, ox: 0, oz: 0, h: gardenHash(id), at: { id, x: s.x, y: s.z / ZS_, act: 'window', up: 1 }, sp: 0, seat: 0, tight: 1, prop: '', pose: 'oversill', x: s.x - s.nx * .2, y: (s.z - s.nz * .2) / ZS_, want: Math.atan2(s.nx, s.nz), hg: s.y - .72 }; const C = coat(row.look, id); r.C = C.L; r.f = C.f; r.tall = row.look && row.look.tall || 1; X3.M.set(id, r); } r.n = n; r.d = Math.hypot(r.x - _gw.px, (r.y - _gw.py) * ZS_); m++; }
}
function gone(id, r) { if (r.a) { drop(r); r.a.root.visible = false; X3.pool.set(id, r.a); r.a = null; if (X3.pool.size > 14) { const [k, a] = X3.pool.entries().next().value; X3.pool.delete(k); a.remove(); } } X3.M.delete(id); _ctl.shown.delete(id); }
function clear() { for (const [id, r] of X3.M) gone(id, r); if (FAR.m) FAR.m.count = 0; X3.on = false; X3.wait = 0; }
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(new THREE.Vector3(), 1.1), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** Seen from the camera, and not right before the lens. */
const seen = (r, h) => { _sp.center.set(r.X, h + .65, r.Z); return _fr.intersectsSphere(_sp); };
function frame(dt, t) {
  let on = false; try { on = V.playing && (!V.cine || V.verbs && V.cine === V.verbs.cine) && !V.underground && typeof cityOn === 'function' && cityOn() && !(typeof _grm !== 'undefined' && _grm.on) && !(typeof gardenLayer === 'function' && gardenLayer() === 1); } catch (e) { on = false; } if (!on || X3.off) { if (X3.on) clear(); return; }
  const c0 = performance.now(), lim = LIM[V.gfx.at] || LIM.high, T = cityClock(), cam = S.camera, hold = _ctr.hold && performance.now() < _ctr.hold.until ? _ctr.hold.id : '', px = _gw.px, pz = _gw.py * ZS_, wet = V.weather === 'rain' && U.uRain.value > .3; X3.on = true;
  X3.wait = (X3.wait || 0) - dt; if (X3.wait <= 0) { X3.wait = .35; roll(T, lim[2]); rank(lim); } _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); let n = 0, bodies = 0, sh = 0; const calm = typeof gardenMotionOn === 'function' && !gardenMotionOn();
  for (const [id, r] of X3.M) {
    const held = r.held = id === hold; if (held && !r.go) r.lag += dt; else if (r.lag > 0 && !r.go) r.lag = Math.max(0, r.lag - dt * (r.sp ? .3 : 2));
    if (r.go) { const G = r.go, w = Math.hypot(G.b[0] - G.a[0], G.b[1] - G.a[1]); G.k += dt * 1.15 / Math.max(.3, w); if (G.from) r.lag += dt; const k = Math.min(1, G.k); r.x = lerp(G.a[0], G.b[0], k); r.y = lerp(G.a[1], G.b[1], k) / ZS_; r.sp = 1.15; r.pose = 'idle'; r.want = Math.atan2(G.b[0] - G.a[0], G.b[1] - G.a[1]); if (G.k >= 1) { r.go = null; if (!G.from) { gone(id, r); continue; } } }
    else if (!held || r.sp == null) { const lx = r.x, ly = r.y; if (!place(r, T.s - r.lag)) { const c = _soft(id, T, r.lag); if (c && c !== r.L) { r.L = c; r.i = 0; if (place(r, T.s - r.lag)) continue; } r.x = lx; r.y = ly; const d = r.d < 30 && V.doorNear && V.doorNear(lx, ly, 2); if (d && !d.way) { r.go = { k: 0, d, a: [lx, ly * ZS_], b: [d.at[0] - d.n[0] * .4, d.at[1] - d.n[1] * .4] }; try { V.openDoor(d, 1.5, { quiet: 1 }); } catch (e) { /* as above */ } } else { gone(id, r); continue; } } }
    // out of one another's way, and out of yours: a step aside, never through a wall
    if (r.a && !r.seat && !r.tight && !r.go) { let tx = 0, tz = 0; const f = r.want || 0, sx = Math.cos(f), sz = -Math.sin(f), near = (ox, oz, w) => { const dx = ox - r.x, dz = oz - r.y * ZS_, q = Math.hypot(dx, dz); if (q > w || q < 1e-3) return; const side = dx * sx + dz * sz, k = (w - q) * (side > 0 ? -1 : 1); if (r.sp) { tx += sx * k; tz += sz * k; } else { tx -= dx / q * (w - q) * .7; tz -= dz / q * (w - q) * .7; } }; near(px, pz, .82); if (r.sp && !held) for (const o of X3.near) if (o !== r && !o.seat && o.X != null) near(o.X, o.Z, .56); const l = Math.hypot(tx, tz); if (l > .45) { tx *= .45 / l; tz *= .45 / l; } if (l > .01 && !_ctyFoot(r.x + tx, r.y + tz / ZS_)) tx = tz = 0; const k = ease(dt, 4.5); r.ox = lerp(r.ox, tx, k); r.oz = lerp(r.oz, tz, k); } else if (r.ox || r.oz) { const k = ease(dt, 6); r.ox = lerp(r.ox, 0, k); r.oz = lerp(r.oz, 0, k); }
    r.X = r.x + r.ox; r.Z = r.y * ZS_ + r.oz; const h = r.fix ? r.hg : r.hg == null || (V.frame + r.h) % (r.a ? 1 : 5) === 0 || r.fresh ? (r.hg = V.stand(r.X, r.Z / ZS_, 0)) : r.hg, vis = seen(r, h); r.at.x = r.X; r.at.y = r.Z / ZS_;
    const sp = held ? 0 : r.sp, dx = px - r.X, dz = pz - r.Z, dd = Math.hypot(dx, dz), up = Math.atan2(dx, dz);
    if (r.body && !r.a) { const p = X3.pool.get(id); if (p) { X3.pool.delete(id); r.a = p; p.root.visible = true; r.first = 1; } } else if (r.a && !r.body && !held) { drop(r); r.a.root.visible = false; X3.pool.set(id, r.a); r.a = null; }
    if (r.a) {
      bodies++; const a = r.a, cz = Math.hypot(cam.position.x - r.X, cam.position.z - r.Z), show = vis && (cz > .95 || cam.position.y > h + 1.9); a.root.visible = show; _ctl.shown.set(id, r.at); if (!show) { a.root.position.set(r.X, h, r.Z); r.first = 1; r.fresh = 0; continue; }
      if (dd > 15 && !r.first && (V.frame + r.h) % 2) { r.owe = (r.owe || 0) + dt; continue; } const D = dt + (r.owe || 0); r.owe = 0; let pose = POSE[r.pose] || r.pose, want = r.want || 0; if (pose === 'talk' && !held && r.pose !== r.was) r.talkT = t; const seated = r.seat > 0; let prop = r.prop; if (held) { if (!seated) want = up; if (!seated && !/sweep|carry|load/.test(pose)) pose = 'idle'; if (typeof citySpeaking === 'function' && citySpeaking() === id && t > (r.g || 0)) { r.g = t + 2.4 + Math.random() * 1.6; a.gesture('talk', 2.2); } } else if (r.pose === 'chairtalk' && t > (r.g || 0)) { r.g = t + 3 + r.h % 5; a.gesture('talk', 2.2); }
      if (wet && !prop && !seated && !r.tight) prop = 'umbrella'; if (r.pose === 'chairread') prop = 'book'; if (r.hold !== prop) { r.hold = prop; let m = null; try { m = prop && PROP[prop] ? PROP[prop]() : null; } catch (e) { m = null; } a.hold('R', m); if (m) m.traverse(o => { o.castShadow = true; }); }
      // a look at whoever comes close; some never look up
      let look = 0; if (dd < (held ? 9 : 2.9) && (held || r.h % 5 < 3 && !/chairread|gamesit|play|seamend|pump/.test(pose))) { const q = wrap(up - (a.yaw == null ? want : a.yaw)); if (Math.abs(q) < 1.8) look = clamp(q, -1.05, 1.05); } r.look = lerp(r.look || 0, look, ease(D, 3.5));
      if (r.first) a.yaw = r.yaw; a.set({ x: r.X, y: r.Z / ZS_, yaw: want, speed: sp, pose: V.POSES[pose] ? pose : 'idle', lift: 0, ground: h, look: r.look }); if (r.first) { a.gy = h; a.sp = sp; if (r.first && !sp) { a.frame(.1, t); a.frame(.1, t); a.frame(.1, t); } r.first = 0; } a.frame(calm ? D * .6 : D, t); r.yaw = a.yaw; r.fresh = 0;
      if (seated) { if (r.top == null) { r.top = r.seat; if (V.physTop) try { const B = gardenRestTop(r.X, r.Z, h + 1.05, 0) - h; if (B > .2 && B < .52) r.top = B; } catch (e) { /* as the table says */ } } const hip = a.J.hip.position.y * a.root.scale.y, to = r.top + .045 - hip; r.up = r.up == null ? to : lerp(r.up, to, ease(D, 5)); a.root.position.y = h + r.up; } else { r.top = null; if (r.up) { r.up = Math.abs(r.up) < .004 ? null : lerp(r.up, 0, ease(D, 7)); a.root.position.y = h + (r.up || 0); } }
      if (a.mesh) a.mesh.castShadow = sh++ < lim[3] || r.rank < lim[3];
    } else if (vis && n < FARMAX) {
      r.yaw = r.yaw == null ? r.want || 0 : r.yaw + wrap((r.want || 0) - r.yaw) * ease(dt, 8); r.ph = (r.ph == null ? r.h % 7 : r.ph) + dt * (sp ? sp * 5.1 / r.tall : 1.4); const s = r.tall * 1.03, seated = r.seat > 0; _q.setFromAxisAngle(UP, r.yaw); _m.compose(_p.set(r.X, h + (seated ? r.seat + .05 - .6 * s : 0), r.Z), _q, _s.set(s, s, s)); _m.toArray(FAR.m ? FAR.m.instanceMatrix.array : (crowd(), FAR.m.instanceMatrix.array), n * 16); const A = FAR.A.array; A[n * 4] = r.ph; A[n * 4 + 1] = sp ? 1 : 0; A[n * 4 + 2] = seated ? 1 : /talk|counter|reach|pump|sweep|play|carry|point|seamend/.test(r.pose) || r.prop === 'crate' ? 2 : 0; A[n * 4 + 3] = r.f; if (FAR.who[n] !== id) { FAR.who[n] = id; FAR.dirty = 1; for (let i = 0; i < 6; i++) { const q = r.C[i], B = FAR.C[i].array; B[n * 3] = q[0]; B[n * 3 + 1] = q[1]; B[n * 3 + 2] = q[2]; } } n++; if (r.d < 3) _ctl.shown.set(id, r.at); r.fresh = 0;
    }
  }
  X3.bodies = bodies; X3.far = n; if (FAR.m) { FAR.m.count = n; FAR.m.visible = n > 0; if (n) { FAR.m.instanceMatrix.needsUpdate = FAR.A.needsUpdate = true; if (FAR.dirty) { FAR.dirty = 0; for (const c of FAR.C) c.needsUpdate = true; } } } const ms = performance.now() - c0; X3.ms = lerp(X3.ms, ms, .05); X3.worst = Math.max((X3.worst || 0) * .999, ms);
}
const _soft = (id, T, lag) => { _ctl.soft = true; const job = _ctl.job; let c = null; try { c = cityLegs(id, Object.assign({}, T, { s: T.s - lag })); } catch (e) { c = null; } finally { _ctl.soft = false; _ctl.job = job; } return c && c.L; };
/** Who gets a whole body: the nearest, those who have one keeping it a little longer; whoever is spoken to always. */
function rank(lim) { const L = X3.near = []; for (const r of X3.M.values()) { r.rank = 99; r.body = false; r.d2 = Math.hypot(r.x - _gw.px, (r.y - _gw.py) * ZS_) - (r.a ? 2.5 : 0) - (r.held ? 99 : 0); if (r.d2 < lim[1]) L.push(r); } L.sort((a, b) => a.d2 - b.d2); L.length = Math.min(L.length, lim[0]); L.forEach((r, i) => { r.rank = i; r.body = true; }); }
/** The day itself is worked out here too, a little every picture: quickly while nobody is known yet, then just enough. */
function day() { if (!V.playing || typeof cityOn !== 'function' || !cityOn()) return; const ms = V.mayTake('city day', _ctl.cold !== false ? V.frame < 90 ? 14 : 3.4 : _ctl.job ? 1.2 : .5, _ctl.cold !== false ? 2 : 8); if (!ms) return; const t0 = performance.now(); cityTick(ms); const d = performance.now() - t0; if (d > (X3.slow || [0])[0]) X3.slow = [d, V.frame, _ctl.lastId || '']; V.took(t0); }
/** One new body at a time, a couple of thousandths of a second a picture; until it is there they are one of the crowd. */
function make() { if (!X3.make) { const r = X3.near.find(r => r.body && !r.a && !X3.pool.has(r.id)); if (r) X3.make = { id: r.id, g: V.residentSteps(r.row.look, r.id) }; } const m = X3.make; if (!m) return; const ms = V.mayTake('street folk', V.frame < 90 ? 12 : X3.bodies < 6 ? 4 : 1.6, 2); if (!ms) return; const t0 = performance.now(); try { do { const q = m.g.next(); if (q.done) { X3.make = null; const r = X3.M.get(m.id); if (r && r.body && !r.a) { r.a = q.value; r.first = 1; } else { q.value.root.visible = false; X3.pool.set(m.id, q.value); } break; } } while (performance.now() - t0 < ms); } catch (e) { X3.make = null; const r = X3.M.get(m.id); if (r) r.row = Object.assign({}, r.row, { look: { animal: 'dog' } }); console.warn('[street folk] a body', e); } V.took(t0); }
X3.near = []; V.parts.push({ name: 'street folk', frame(dt, t) { try { day(); make(); frame(dt, t); } catch (e) { if (!X3.bad) { X3.bad = 1; console.error('[street folk]', e); } } } });
}
