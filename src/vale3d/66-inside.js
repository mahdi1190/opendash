/* ============================================================
   INDOORS: your own house in 3D. The game's room is the same room (its walking, using, moving things about and saving happen in
   94-garden-house-*.js, in room pixels: 960 x 600, the floor from y 400 at the back wall to 556 at the front); this shows it.
     V.inside.open(want) / sync(want) / frame(dt, t, live) / close()      V.inside.pick(sx, sy, carrying) -> {x, y, piece} in room pixels
     want: { key, slot, wall, floor, shell, pieces: [{ u, d, v, x, y, z, r, l, hp, w, h, span }] }     live: { me, others, carry, hour, short, tip }
   While it shows, the outdoor world waits exactly as it was; both share the renderer, the camera and the film finish.
   ============================================================ */
{
const PX = 95, RD = 4.4, FX = x => (x - 480) / PX, FZ = y => lerp(-RD / 2 + .3, RD / 2 - .42, (y - 400) / 156), BACK = -RD / 2;
const quads = {}; let floorNet = null;
const IN = V.inside = { on: false, items: new Map(), people: new Map(), last: null };
IN.at = (x, y) => ({ x: FX(x), y: 0, z: FZ(y) }); IN.px = (x, z) => ({ x: 480 + x * PX, y: 400 + (z - FZ(400)) / (FZ(556) - FZ(400)) * 156 });
const DOORC = ['#6a4a30', '#5c3f29', '#775539', '#64452c'];
const swap = () => { for (const k of ['scene', 'sun', 'hemi', 'actors']) { const q = S[k]; S[k] = IN.set[k]; IN.set[k] = q; } };
function stage() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d1712'); scene.fog = new THREE.Fog('#1d1712', 60, 160); const sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; const c = sun.shadow.camera; c.left = -6; c.right = 6; c.top = 4.5; c.bottom = -4.5; c.near = 1; c.far = 24; const hemi = new THREE.HemisphereLight('#fff', '#888', 1), actors = new THREE.Group(); scene.add(sun, sun.target, hemi, actors);
  IN.lamps = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ffc070', 0, 5, 1.6); scene.add(l); IN.lamps.push(l); } IN.things = new THREE.Group(); scene.add(IN.things); IN.set = { scene, sun, hemi, actors };
}
/** A door in the back wall, on its hinge, with its frame. */
function door(x0, x1, kind, o) {
  const X = (FX(x0) + FX(x1)) / 2, w = .82, h = 1.62, g = new THREE.Group(), k = new Kit('door' + kind + x0); g.position.set(X, 0, BACK + .03); if (kind !== 'hatch') { for (const s of [-1, 1]) k.box(.11, h + .06, .16, '#4d3422', { x: s * (w / 2 + .05), z: .04, r: .015 }); k.box(w + .34, .13, .2, '#5a3d28', { y: h + .02, z: .05, rz: .012, r: .015 }); k.box(w + .1, .03, .3, '#7b6a55', { y: 0, z: .12, r: .01 }); }
  if (kind === 'doorway') { k.box(w, h, .02, '#120d0a', { z: -.005, r: 0 }); k.box(w * .8, h * .55, .012, '#4a3018', { z: .003, y: .02, r: 0, glow: .35 }); }
  if (kind === 'ladder') { k.box(w, .1, .5, '#120d0a', { y: 2.3, z: .3 }); for (const s of [-.22, .22]) k.box(.06, 2.5, .06, DOORC[0], { x: s, z: .42, rx: -.13, r: .012 }); for (let i = 1; i < 9; i++) k.box(.42, .045, .05, DOORC[i % 4], { y: i * .27, z: .42 - i * .035, r: .012 }); }
  if (kind === 'hatch') { k.box(1.1, .02, .8, '#0f0b09', { y: .004, z: .55 }); for (const [x, z, a, b] of [[-.58, .55, .06, .9], [.58, .55, .06, .9], [0, .14, 1.2, .06], [0, .97, 1.2, .06]]) k.box(a, .07, b, '#6a4a30', { x, z, y: 0, r: .012 }); for (const s of [-.2, .2]) k.box(.05, .8, .05, DOORC[2], { x: s, z: .3, y: -.05, rx: -.1, r: .012 }); k.box(.4, .04, .05, DOORC[1], { y: .3, z: .27, r: .01 }); k.box(.4, .04, .05, DOORC[1], { y: .58, z: .24, r: .01 }); }
  g.add(V.mesh(k, mats.room)); if (kind === 'door') { const q = new Kit('leaf' + x0), hinge = new THREE.Group(); for (let i = 0; i < 5; i++) q.box(w / 5 - .008, h - .02 - (i === 2 ? .012 : 0), .05, DOORC[i % 4], { x: (i + .5) * w / 5, y: .02, r: .012 }); for (const y of [.28, 1.22]) { q.box(w * .8, .07, .016, '#33302e', { x: w * .42, y, z: .032, rz: .01, r: .006 }); } q.ball(.034, '#b8923e', { x: w - .09, y: .78, z: .06, seg: 9, rows: 7 }); q.box(.16, .13, .01, '#d8cba8', { x: w * .5, y: 1.0, z: .034, rz: -.07, r: .003 }); hinge.add(V.mesh(q, mats.room)); hinge.position.set(-w / 2, 0, .02); g.add(hinge); g.userData.leaf = hinge; } g.userData.at = [X, w, h, x0, x1, kind]; return g;
}
/** What a room of the house is made of, not hung anywhere yet. */
function shellOf(w) {
  const sh = w.shell, W = sh.window, ww = (W.x1 - W.x0) / PX, wh = (W.y1 - W.y0) / PX, H = sh.fire ? FX((sh.hearth.x0 + sh.hearth.x1) / 2) : 0, wd = 960 / PX;
  const kind = W.kind === 'round' ? 'round' : undefined, C = sh.ceil || [], sl = C.some(q => q[1] !== C[0][1]), hy = y => (400 - y) / PX, ceil = x => { const X = 480 + x * PX; for (let i = 1; i < C.length; i++) if (X <= C[i][0] || i === C.length - 1) return lerp(hy(C[i - 1][1]), hy(C[i][1]), clamp((X - C[i - 1][0]) / (C[i][0] - C[i - 1][0]), 0, 1)); return 2.4; }, own = V.homeShell && V.homeShell(w.slot), room = V.room({ own, step: false, ceil: sl ? ceil : null, breaks: sl ? C.map(q => clamp(FX(q[0]), -wd / 2, wd / 2)) : null, w: wd, d: RD, wall: w.wall, floor: w.floor, hearth: !!sh.fire, hearthX: H, win: [[FX((W.x0 + W.x1) / 2) / wd, (400 - W.y1) / PX, kind ? wh : ww * .9, wh, kind]] });
  const doors = [door(sh.door.x0, sh.door.x1, sh.hatch ? 'hatch' : 'door')]; if (sh.way) doors.push(door(sh.way.x0, sh.way.x1, sh.way.kind === 'door' ? 'door' : sh.way.kind)); for (const d of doors) room.add(d); return { key: w.key, room, doors, fire: room.getObjectByName('fire'), tall: own ? own.tall : sl ? Math.max(0, ...C.map(q => hy(q[1]) - 2.65)) : 0 };
}
const toss = (g) => g.traverse(m => { if (m.geometry) m.geometry.dispose(); });
function shell(w, A) { if (IN.room) { IN.set2.remove(IN.room); toss(IN.room); } A = A || shellOf(w); IN.doors = A.doors; IN.fire = A.fire; IN.set2.add(A.room); IN.room = A.room; IN.tall = A.tall; IN.key = A.key; }
/** A room of the house before you are in it (66b-inside-ahead.js): its walls, then its pieces one at a time, for IN.open to hang. */
IN.houseSp = { toss, dispose: toss };
IN.houseMake = function* (w, J) { const A = J.house = Object.assign(shellOf(w), { items: new Map(), things: new THREE.Group() }), g = new THREE.Group(); g.add(A.room, A.things); J.room = g; yield; for (const p of w.pieces) { if (p.hp !== 'string' && !V.has(p.d)) continue; let q; try { q = piece(p); } catch (e) { continue; } const it = { g: q.g, parts: q.parts, sig: sigOf(p) }; put(it, p); A.things.add(q.g); A.items.set(p.u, it); yield; } };
function piece(p) {
  const g = new THREE.Group(); if (p.hp === 'string') { const n = Math.max(5, Math.round(p.span / 22)), k = new Kit(p.u), pts = [], C = ['#ffd27a', '#e8735a', '#8fb7c9', '#b6c86a'], L = p.span / PX; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([q * L, -Math.sin(q * Math.PI) * .2, .06]); } k.tube(pts, .008, '#3c3a34', { seg: 4 }); pts.forEach((q, i) => k.ball(.032, C[i % 4], { x: q[0], y: q[1] - .04, z: q[2], seg: 7, rows: 5, glow: 1.2 })); g.add(V.mesh(k, mats.room)); return { g, parts: null }; }
  const o = { v: p.v, lit: !!p.l, seed: p.u, id: p.d, r: p.r }; g.add(V.mesh(V.make(p.d, o), mats.room)); let parts = null; const P = V.PARTS[p.d]; if (P) { try { parts = P(o).map(q => { const n = q.mesh.isObject3D ? q.mesh : V.mesh(q.mesh, mats.room); n.traverse(m => { if (m.isMesh && m.material === mats.solid) m.material = mats.room; }); n.position.set(...(q.at || [0, 0, 0])); g.add(n); return Object.assign({}, q, { node: n, r0: n.rotation.clone() }); }); } catch (e) { console.warn('[vale3d] ' + p.d, e); } } return { g, parts };
}
/** Where a piece stands: from its foot in room pixels. */
function put(it, p) {
  const g = it.g, s = V.HOME_SIZE && V.HOME_SIZE[p.d] || [p.w / PX, .4, p.h / PX]; g.scale.set(p.r ? -1 : 1, 1, 1); if (p.hp === 'wall') g.position.set(FX(p.x), Math.max(.1, (400 - p.y) / PX), BACK + .04); else if (p.hp === 'string') g.position.set(FX(p.x), (400 - p.y) / PX, BACK + .05); else if (p.hp === 'rug') g.position.set(FX(p.x), .012 + (seedOf(p.u) % 5) * .002, clamp(FZ(p.y) - s[1] / 2, BACK + s[1] / 2, RD / 2 - s[1] / 2)); else g.position.set(FX(p.x), (p.z || 0) / PX, Math.max(BACK + s[1] / 2 + .04, FZ(p.y) - ((p.z || 0) > 0 ? .16 : s[1] / 2))); g.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(g); it.p = p;
}
const sigOf = (p) => [p.d, p.v, p.l ? 1 : 0, p.r, p.span || 0].join();
IN.sync = function (w) {
  if (!IN.on) return; if (IN.key !== w.key) shell(w); const seen = new Set(); IN.want = w; for (const p of w.pieces) { if (p.hp !== 'string' && !V.has(p.d)) continue; seen.add(p.u); const sig = sigOf(p); let it = IN.items.get(p.u); if (it && it.sig !== sig) { drop(p.u); it = null; } if (!it) { let q; try { q = piece(p); } catch (e) { console.warn('[vale3d] ' + p.d, e); continue; } it = { g: q.g, parts: q.parts, sig }; IN.things.add(q.g); IN.items.set(p.u, it); } put(it, p); }
  for (const u of [...IN.items.keys()]) if (!seen.has(u)) drop(u); lamps(w);
};
function drop(u) { const it = IN.items.get(u); if (!it) return; IN.things.remove(it.g); it.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); IN.items.delete(u); }
function lamps(w) { const lit = w.pieces.filter(p => p.l && IN.items.has(p.u)); IN.lamps.forEach((l, i) => { const p = lit[i]; l.userData.on = !!p; if (p) { const b = IN.items.get(p.u).box; l.position.set((b.min.x + b.max.x) / 2, b.max.y + .05, (b.min.z + b.max.z) / 2 + .1); } }); }
/** Its stage, for whoever makes a room ahead (66b-inside-ahead.js); and your own body in it, before you are. */
IN.stage = () => { if (!IN.set) stage(); return IN.set; };
IN.bodyOf = function* (key, av) { if (IN.on || IN.people.has(key)) return; if (typeof gardenVenueWear === 'function') av = gardenVenueWear(key, av); let a = null; swap(); try { a = new Actor(V.personSpec(av || {}), true); } finally { swap(); } IN.people.set(key, { a, sig: JSON.stringify(av || 0), yaw: 0, sp: 0 }); while (a.building && !a.building.next().done) yield; a.building = null; };
/** Come in before it was whole: the rest at once. */
IN.bodyDone = () => { for (const r of IN.people.values()) { const a = r.a; while (a.building && !a.building.next().done); a.building = null; } };
IN.bodyOff = () => { if (IN.on) return; for (const r of IN.people.values()) r.a.remove(); IN.people.clear(); };
/* Where the garden was looked at from, kept while you are in: the rooms move the point everything is built round (U.uFocus) and the lens, and the first picture outside
   asks them before the camera has been set. Seen from the corner of the map all that stands about your door was let go and made anew. */
const OUT = { f: new THREE.Vector3(), p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 32, near: .5, on: false };
function leaveOut() { const c = S.camera; OUT.f.copy(U.uFocus.value); OUT.p.copy(c.position); OUT.q.copy(c.quaternion); OUT.fov = c.fov; OUT.near = c.near; OUT.on = true; }
function backOut() {
  if (!OUT.on) return; OUT.on = false; const c = S.camera, C = S.cam, f = U.uFocus.value; f.copy(OUT.f); c.position.copy(OUT.p); c.quaternion.copy(OUT.q); if (c.view) c.clearViewOffset(); c.fov = OUT.fov; c.near = OUT.near; c.updateProjectionMatrix();
  if (typeof _gw !== 'undefined' && Number.isFinite(_gw.px) && Number.isFinite(_gw.py)) { const x = _gw.px, z = _gw.py * ZS; if (Math.hypot(x - f.x, z - f.z) > 12) { const y = V.top ? V.top(x, _gw.py) : f.y; c.position.x += x - f.x; c.position.y += y - f.y; c.position.z += z - f.z; f.set(x, y, z); C.x = x; C.y = y; C.z = z; C.init = false; } }   /* (out by another way: there, at once) */
  c.updateMatrixWorld();
}
IN.open = function (w) { if (IN.on) return; const J = V.roomTake ? V.roomTake('hs-' + w.slot) : null, A = J && J.house; leaveOut(); if (!IN.set) stage(); IN.slot = w.slot; IN.first = true; IN.set2 = IN.set.scene; IN.on = true; IN.key = ''; IN.cx = null; IN.opened = V.t || 0; swap(); U.uHole.value.set(0, 0, 0, 0); S.shadowed = false; if (A && A.key === w.key) { shell(w, A); for (const [u, it] of A.items) { IN.things.add(it.g); IN.items.set(u, it); } } else if (A) toss(J.room); IN.sync(w); IN.bodyDone(); };
IN.close = function () { if (!IN.on) return; shutSpecial(); if (floorNet) floorNet.visible = false; for (const k in quads) quads[k].visible = false; if (IN.held) { IN.things.remove(IN.held.g); IN.held = null; } for (const [k, a] of IN.people) { reelIn(a); if (a.held) carried(a, null); bodyAway(k, a); } IN.people.clear(); for (const u of [...IN.items.keys()]) drop(u); if (IN.room) { IN.set2.remove(IN.room); IN.room = null; } IN.key = ''; IN.on = false; swap(); backOut(); S.shadowed = false; };
/** A friend arranging the house: the piece they have in hand, held up over their head, no wider than their arms. */
function carried(r, p) {
  const sig = p ? p.d + ',' + p.v : ''; if (r.held && r.held.sig !== sig) { IN.things.remove(r.held.g); r.held.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); r.held = null; } if (!p) return;
  if (!r.held) { let g = new THREE.Group(); try { if (p.hp !== 'string' && V.has(p.d)) g = piece(p).g; } catch (e) { console.warn('[vale3d] ' + p.d, e); } const b = new THREE.Box3().setFromObject(g), s = b.isEmpty() ? 1 : Math.min(1, .8 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z, .01)); g.scale.setScalar(s); r.held = { g, sig, foot: b.isEmpty() ? 0 : b.min.y * s }; IN.things.add(g); }
  const g = r.held.g, a = r.a.root; g.position.set(a.position.x, a.position.y + 1.96 - r.held.foot, a.position.z); g.rotation.y = r.yaw;
}
/* how high you sit on what you sit on (the top of the seat itself, not of its back) */
const SEAT = { 'hf-stool': .3, 'hf-ladder-chair': .335, 'hf-armchair': .35, 'hf-rocking-chair': .415, 'hf-settle': .41 };
/** Whoever calls makes room for you and your friends: nobody stands in anybody. */
function aside(r, dt) { let tx = 0, tz = 0; for (const [k, p] of IN.people) { if (p === r || k[0] === 'c' || !Number.isFinite(p.x)) continue; const ex = r.x - p.x, ez = r.z - p.z, e = Math.hypot(ex, ez), w = .72 - e; if (w <= 0) continue; const a = e < .05 ? r.yaw + Math.PI / 2 : Math.atan2(ex, ez); tx += Math.sin(a) * w; tz += Math.cos(a) * w; } const q = 1 - Math.exp(-dt * 9); r.ax = lerp(r.ax || 0, tx, q); r.az = lerp(r.az || 0, tz, q); }
/** Whoever goes out of the room: a friend's body is kept for where they come next (92c-nobody-unseen.js), all others are taken down. */
const bodyAway = (k, r) => { if (k[0] === 'f' && !r.folk) V.friendKeep(Number(k.slice(1)), { a: r.a, lookKey: r.sig }); else r.a.remove(); };
/** One in trouble never stops the others, and stands where they are all the same. */
function person(key, M, av, dt, t, sp) {
  if (!gardenRests('room body ' + key)) try { return someone(key, M, av, dt, t, sp); } catch (e) { gardenStumbles('room body ' + key, e, 'room body '); }
  let r = IN.people.get(key); if (!r) { r = { a: new Actor(V.personSpec({})), sig: '', yaw: 0, sp: 0 }; IN.people.set(key, r); } const q = sp ? sp.at(M.x, M.y, 0) : { x: FX(M.x), z: FZ(M.y) }; if (Number.isFinite(q.x + q.z)) { r.x = q.x; r.z = q.z; } if (r.x == null) { r.x = 0; r.z = 1; } V.standPlain(r, r.x, r.z / ZS, r.fy || 0, dt, t); return r;
}
function someone(key, M, av, dt, t, sp) {
  if (sp && typeof gardenVenueWear === 'function') av = gardenVenueWear(key, av);   // (on the tailor's box you wear what you picked)
  let r = IN.people.get(key); const sig = JSON.stringify(av || 0); if (r && r.sig !== sig) { reelIn(r); if (r.held) carried(r, null); bodyAway(key, r); r = null; } if (!r) { const had = key[0] === 'f' && V.friendBack(Number(key.slice(1)), sig); r = { a: M.folk && V.folkNew(M.folk) || had && had.a || new Actor(V.personSpec(av || {})), sig, yaw: 0, sp: 0 }; if (key[0] !== 'c') r.a.first = 1; IN.people.set(key, r); } let x = FX(M.x), z = FZ(M.y); const pl = sp && sp.place ? sp.place(key, M, r, dt) : null; if (sp) { const q = pl || sp.at(M.x, M.y, 0); x = q.x; z = q.z; } if (r.x == null) { r.x = x; r.z = z; } const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz); r.sp = lerp(r.sp, d / Math.max(dt, .001), 1 - Math.exp(-dt * 14)); if (pl && pl.yaw != null) r.yaw = pl.yaw; else if (d > .003) r.yaw = Math.atan2(dx, dz); else if (M.yaw != null) r.yaw = M.yaw; if (M.line && sp && d < .01) { const f = sp.at(M.line.x, M.line.y, 0); r.yaw = Math.atan2(f.x - x, f.z - z); } r.x = x; r.z = z; const on = M.on && IN.items.get(M.on); r.on = clamp((r.on || 0) + (on ? dt : -dt) * 2.2, 0, 1); if (on) r.seat = [on.g.position.x, on.g.position.z + .03, SEAT[on.p.d] || .34]; if (r.on && r.seat) { const e = r.on * r.on * (3 - 2 * r.on); x = lerp(x, r.seat[0], e); z = lerp(z, r.seat[1], e); } if (key[0] === 'c' && M.pose !== 'chair') { aside(r, dt); x += r.ax; z += r.az; } { const f = sp && sp.foot ? pl ? pl.fy || 0 : sp.foot(M.x, M.y) : 0; r.fy = r.fy == null || !sp ? f : lerp(r.fy, f, 1 - Math.exp(-dt * 16)); } r.a.set(Object.assign({ x, y: z / ZS, yaw: r.yaw, speed: r.sp, pose: M.held ? V.poseName('holdup') : M.pose && M.pose !== 'idle' ? V.poseName(M.pose) : M.em && !M.em.arms ? V.poseName(M.em.id) : (key === 'me' ? gardenCrouched() : M.low) ? 'low' : 'idle', lift: 0 }, pl && pl.set, { ground: r.fy + (pl && pl.set && pl.set.ground || 0) })); if (M.em && M.em.arms && r.emAt !== M.em.at) { r.emAt = M.em.at; r.a.gesture(V.poseName(M.em.id)); } r.a.root.visible = true; /* (a close look hides you afterwards, for as long as it lasts: 67b-city-4folk.js) */ r.a.frame(dt, t); if (on && r.a.J) r.a.root.position.y = (r.seat[2] + .045 - r.a.J.hip.position.y * r.a.root.scale.y) * r.on; if (M.held || r.held) carried(r, M.held); return r;
}
/** Build mode: the grid of the floor, the frame of what is in your hand or under the pointer; IN.spotOf() is where its words go. */
let spot = null;
function building(live) {
  const C = V.rooms3, it = live.build && (live.carry ? IN.held : IN.items.get(live.over)); spot = null; if (!C || !C.quad) return; for (const k in quads) quads[k].visible = false; if (floorNet) floorNet.visible = !!live.build; if (!live.build) return;
  if (!floorNet) { floorNet = C.floorNet(960 / PX, BACK, RD / 2, FZ(400)); IN.set2.add(floorNet); } const p = live.carry || live.ptr; if (p) floorNet.material.uniforms.uAt.value.set(FX(p.x), p.y < 400 ? BACK : FZ(p.y)); if (!it) return;
  const q = it.p, g = it.g.position, s = V.HOME_SIZE && V.HOME_SIZE[q.d] || [q.w / PX, .4, q.h / PX], up = q.hp === 'wall' || q.hp === 'string', w = q.hp === 'string' ? q.span / PX : s[0], h = q.hp === 'string' ? .34 : up ? s[2] : s[1], m = quads.at = C.quad(quads.at, IN.set2, w + .08, h + .08, live.carry ? live.carry.ok ? 'good' : 'bad' : 'look');
  if (q.hp === 'string') { m.rotation.set(0, 0, 0); m.position.set(g.x + w / 2, g.y - .13, g.z - .03); spot = [m.position.x, g.y - h, g.z]; } else if (up) { m.rotation.set(0, 0, 0); m.position.set(g.x, g.y + s[2] / 2, BACK + .02); spot = [g.x, g.y - .04, g.z]; } else { m.rotation.set(-Math.PI / 2, 0, 0); m.position.set(g.x, g.y + .015, g.z); spot = [g.x, g.y, g.z + h / 2]; }
}
IN.spotOf = () => spot && IN.to(spot[0], spot[2], spot[1]);
IN.frame = function (dt, t, live) {
  V.setLight(live.hour, live.short, true); if (IN.room) V.roomLight(IN.room, live.hour); const n = U.uNight.value; S.sun.position.set(-2.6, 7.2, 6.4); S.sun.target.position.set(.3, 0, -.4); S.sun.intensity = Math.max(S.sun.intensity * 1.35, .5); S.hemi.intensity = Math.max(S.hemi.intensity * 1.5, 1.15); S.sun.shadow.intensity = .8;
  const me = person('me', live.me, live.me.av, dt, t), seen = new Set(['me']); for (const o of live.others) { seen.add(o.key); person(o.key, o, o.av, dt, t); } for (const [k, r] of IN.people) if (!seen.has(k)) { reelIn(r); if (r.held) carried(r, null); IN.people.delete(k); bodyAway(k, r); }
  for (const it of [...IN.items.values(), { parts: IN.room && IN.room.userData.parts }]) if (it.parts) for (const p of it.parts) { const q = p.node; if (p.spin) { V.spinAt(q, p, t); } if (p.sway) { const a = p.axis || 'x'; q.rotation[a] = p.r0[a] + Math.sin(t * 1.6) * p.sway; } if (p.clock) q.rotation.z = -(p.clock === 'hour' ? live.hour / 12 : live.hour % 1) * TAU; if (p.frame) p.frame(dt, t, q); if (p.flicker) q.scale.y = 1 + Math.sin(t * 13) * .1; }
  if (live.carry) { const c = live.carry; if (!IN.held || IN.held.sig !== c.d + c.v) { if (IN.held) IN.things.remove(IN.held.g); try { IN.held = Object.assign(piece(c), { sig: c.d + c.v }); IN.things.add(IN.held.g); } catch (e) { IN.held = null; } } if (IN.held) { put(IN.held, c); V.found.through(IN.held.g, c.ok); } } else if (IN.held) { IN.things.remove(IN.held.g); IN.held = null; }
  building(live);
  const f = 1 + Math.sin(t * 8.3) * .08 + Math.sin(t * 19.7) * .05; if (IN.fire) IN.fire.intensity = lerp(3, 6.5, n) * f; IN.lamps.forEach((l, i) => { l.intensity = l.userData.on ? lerp(1.2, 4.6, n) * (1 + Math.sin(t * 9 + i * 2) * .05) : 0; });
  for (const d of IN.doors || []) if (d.userData.leaf) { let q = 0; for (const r of IN.people.values()) if (Math.abs(r.x - d.userData.at[0]) < .8 && r.z < BACK + .95) { q = -1.25; break; }   /* (for a friend and a caller as for you) */
    d.userData.leaf.rotation.y += (q - d.userData.leaf.rotation.y) * (1 - Math.exp(-dt * 7)); }
  // the camera: the whole room when the window is wide enough, else along with you
  const as = S.w / S.h, tan = Math.tan(16 * Math.PI / 180), dist = clamp(5.35 / tan / as, 7.4, 11), half = dist * tan * as, room = Math.max(0, 5.35 - half), wx = clamp(me.x, -room, room) + clamp(me.x * .05, -.3, .3), ease = clamp((t - IN.opened) / 1.1, 0, 1), e = 1 - Math.pow(1 - ease, 3); IN.cx = IN.cx == null ? wx : lerp(IN.cx, wx, 1 - Math.exp(-dt * 4)); const D = dist - (1 - e) * 1.6; const up = IN.up = lerp(IN.up || 0, live.build ? 1 : 0, 1 - Math.exp(-dt * 4)); S.camera.position.set(IN.cx * .92, .75 + D * .46 + up * .3, D * .9); S.camera.lookAt(IN.cx, .82 + (IN.tall || 0) * .32 - up * .95, -.35); S.camera.updateMatrixWorld(); U.uFocus.value.set(IN.cx, 0, 0); if (V.roomWindow) V.roomWindow(live.build ? null : me, IN.items, dt, t);
};
/* ---------- the other rooms: the hidden ones and the museum (67-rooms.js, 68-museum.js: one V.SPECIAL row each) ---------- */
/** want: { id, R, S }: opens that room (false when it has no 3D of its own). */
IN.openSpecial = function (w) {
  const A = V.roomTake ? V.roomTake(w.id) : null; let sp = A && A.sp; if (!sp) try { sp = V.special ? V.special(w.id, w.R) : V.SPECIAL && V.SPECIAL[w.id]; } catch (e) { sp = null; } if (!sp) return false; if (!IN.set) stage(); let room; try { room = A && A.room || sp.shell(); } catch (e) { console.error('[vale3d] room ' + w.id, e); return false; }
  leaveOut(); IN.first = true; IN.set2 = IN.set.scene; IN.on = true; IN.cx = null; IN.opened = V.t || 0; swap(); U.uHole.value.set(0, 0, 0, 0); S.shadowed = false; IN.set2.add(room); IN.sp = { id: w.id, sp, room, st: null, sig: '', next: 0, cast: null }; for (const l of IN.lamps) l.visible = false; IN.bodyDone(); return true;
};
function shutSpecial() { const q = IN.sp; if (!q) return; IN.sp = null; IN.set2.remove(q.room); try { q.sp.dispose(q.room); } catch (e) { console.warn('[vale3d] leaving ' + q.id, e); } for (const r of IN.people.values()) reelIn(r); for (const l of IN.lamps) l.visible = true; }
/** Takes somebody's float and line out of the room. */
function reelIn(r) { if (!r || !r.bob) return; IN.set2.remove(r.bob.g, r.bob.line); r.bob.line.geometry.dispose(); r.bob = null; }
/** A line out over a room's water, yours or a friend's: the float where the game says it is, and the line from the rod's tip. */
function roomLine(F, me, t) {
  if (!F) { if (me.bob) me.bob.g.visible = me.bob.line.visible = false; return; } if (!me.bob) { const k = new Kit('rbob'), g = new THREE.Group(); k.ball(.05, '#f7f1e4', { y: -.02 }); k.ball(.051, '#d8452e', { sy: .8 }); g.add(V.mesh(k, mats.room)); const line = V.cord(12); IN.set2.add(g, line); me.bob = { g, line }; }
  const B = me.bob, at = IN.sp.sp.at(F.x, F.y, 0), bite = /bite|hook|strike/.test(F.state) || F.nibble > 0; B.g.visible = B.line.visible = true; B.g.position.set(at.x, at.y - .02 + Math.sin(t * 2.4) * .012 - (bite ? .04 + Math.sin(t * 22) * .03 : 0), at.z); const tip = V.rodTip, h = me.a.held.R; if (tip && h) { v1.set(...(Array.isArray(tip) ? tip : [tip.x, tip.y, tip.z])); h.localToWorld(v1); } else { v1.copy(me.a.root.position); v1.y += 1.3; }
  B.line.lay(v1.x, v1.y, v1.z, at.x, B.g.position.y + .08, at.z, .18);
}
/** The rod in somebody's hand while their line is out, and the line itself. */
function hands(M, r, t) { if (!r) return; const tool = M.rod ? 'rod' : ''; if (r.tool !== tool) { r.tool = tool; let m = null; try { m = tool && V.tool ? V.tool(tool) : null; if (m && !m.isObject3D) m = V.mesh(m, mats.actor); } catch (e) { m = null; } r.a.hold('R', m); } roomLine(M.line, r, t); }
IN.frameSpecial = function (dt, t, live, w) {
  const Q = IN.sp, sp = Q.sp; if (t > Q.next || !Q.st) { Q.next = t + (Q.id === 'hothouse' ? 0 : .12); let st = null; try { st = sp.read(w.R, w.S); } catch (e) { st = Q.st; } if (st) { if (st !== Q.st) { let sig = ''; try { sig = JSON.stringify(st, (k, v) => v instanceof Set || v instanceof Map ? [...v].length + ':' + [...v.keys()].join() : typeof v === 'number' ? Math.round(v * 50) / 50 : v); } catch (e) { sig = String(t); } Q.st = st; if (sig !== Q.sig) { Q.sig = sig; sp.sync(Q.room, st); } } } } if (!Q.st) return;
  V.setLight(live.hour, live.short, true); const ud = Q.room.userData, dim = ud.mood && ud.mood.dim != null ? ud.mood.dim : 1; S.sun.position.set(-2.6, 7.2, 6.4); S.sun.target.position.set(.3, 0, -.4); S.sun.intensity = Math.max(S.sun.intensity * 1.35, .5) * dim; S.hemi.intensity = Math.max(S.hemi.intensity * 1.5, 1.15) * dim; S.sun.shadow.intensity = .8;
  const me = person('me', live.me, live.me.av, dt, t, sp), seen = new Set(['me']); for (const o of live.others) { seen.add(o.key); person(o.key, o, o.av, dt, t, sp); } for (const [k, r] of IN.people) if (!seen.has(k)) { reelIn(r); if (r.held) carried(r, null); IN.people.delete(k); bodyAway(k, r); }
  hands(live.me, me, t); for (const o of live.others) hands(o, IN.people.get(o.key), t); V.bodiesSoon(dt, 4);
  try { sp.frame(Q.room, Q.st, dt, t); } catch (e) { if (!Q.bad) { Q.bad = 1; console.error('[vale3d] room ' + Q.id, e); } } if (ud.parts) for (const p of ud.parts) if (p.flicker) p.node.scale.y = 1 + Math.sin(t * 13) * .1; if (sp.lit) sp.lit(Q.room, live, dt, t); else if (V.roomLight) V.roomLight(Q.room, live.hour); if (sp.view) { sp.view(Q.room, me, dt, t, 1 - Math.pow(1 - clamp((t - IN.opened) / 1.1, 0, 1), 3)); return; }
  if (sp.camera && sp.camera(Q.room, Q.st, me, dt, t)) return;   // (a venue hall holds its own camera: 59b-venue-0hall.js)
  const C = sp.cam || {}, as = S.w / S.h, tan = Math.tan(16 * Math.PI / 180), W = C.w || 5.35, dist = C.dist || clamp(W / tan / as, 7.4, 11), half = dist * tan * as, room = Math.max(0, W - half), wx = clamp(me.x, -room, room) + clamp(me.x * .05, -.3, .3), e = 1 - Math.pow(1 - clamp((t - IN.opened) / 1.1, 0, 1), 3); IN.cx = IN.cx == null ? wx : lerp(IN.cx, wx, 1 - Math.exp(-dt * 4)); const D = dist - (1 - e) * 1.6; S.camera.position.set(IN.cx * .92, (C.y == null ? .75 : C.y) + D * .46, D * .9 + .3); S.camera.lookAt(IN.cx, C.look == null ? .86 : C.look, -.3); S.camera.updateMatrixWorld(); U.uFocus.value.set(IN.cx, 0, 0);
};
/** Under the pointer in such a room, in its own pixels: a thing's own spot when it is on one. */
IN.pickSpecial = function (sx, sy) {
  const Q = IN.sp; nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const R = ray.ray, hit = new THREE.Vector3(); let best = null, bd = 1e9; try { for (const s of Q.sp.spots(Q.room, Q.st || {})) { if (String(s.id).startsWith('fu-') || !R.intersectBox(s.box, hit)) continue; const d = R.origin.distanceTo(hit); if (d < bd) { bd = d; best = s; } } } catch (e) { best = null; }
  if (best) return { x: best.x, y: best.id === 'door' || Q.id.startsWith('mu-') ? best.y : best.y - 8, id: best.id, thing: IN.thing(best) }; const f = Q.sp.floorHit ? Q.sp.floorHit(R) : plane('y', 0, R); if (f && f.z > -2.6 && f.z < 3) { const p = Q.sp.px(f.x, f.z); return { x: clamp(p.x, 0, 960), y: clamp(p.y, 0, 600), id: null }; } return { x: 480, y: 300, id: null };
};
/** Where a prompt for a spot hangs. */
IN.overSpecial = function (id, x, y) { const Q = IN.sp; let b = null; try { for (const s of Q.sp.spots(Q.room, Q.st || {})) if (String(s.id) === String(id) && !s.moving) { b = s.box; break; } } catch (e) { b = null; } if (b && !b.isEmpty()) return IN.to((b.min.x + b.max.x) / 2, b.max.z, Math.min((Q.sp.over || 2.3) + (Q.sp.floorHit ? Math.max(0, b.min.y) : 0), b.max.y + .12)); const p = Q.sp.at(x, y); return IN.to(p.x, p.z, p.y + .9); };
/** What the line goes round in here (V.light, 83-glow.js): a spot of a room with its own drawing, or a piece of your house by its id. */
IN.thing = (s) => { const it = typeof s === 'object' ? s && s.node && { g: s.node, box: s.box } : IN.items.get(s); return it && it.g && it.g.visible && it.box && !it.box.isEmpty() ? { key: 'in:' + (typeof s === 'object' ? s.id : s), kind: 'in', box: it.box, small: true, nodes(add) { add(it.g); } } : null; };
IN.thingAt = (id) => { const Q = IN.sp; if (!Q) return null; try { const s = Q.sp.spots(Q.room, Q.st || {}).find(q => String(q.id) === String(id)); return s ? IN.thing(s) : null; } catch (e) { return null; } };
IN.to = (x, y, h) => { v1.set(x, h, y).project(S.camera); return { x: (v1.x + 1) / 2 * S.w, y: (1 - v1.y) / 2 * S.h }; };
/** Over a spot of the room (its pixels), on the screen: a piece's own top when it is given. */
IN.over = function (x, y, u) { const it = u != null && IN.items.get(u); if (it) return IN.to((it.box.min.x + it.box.max.x) / 2, it.box.max.z, it.box.max.y + .12); return y < 400 ? IN.to(FX(x), BACK, Math.max((400 - y) / PX, y > 280 ? 1.75 : 0)) : IN.to(FX(x), FZ(y), 1.4); };
/** Never across your own face: a prompt that would hang there goes over your head instead. */
for (const n of ['over', 'overSpecial']) { const was = IN[n]; IN[n] = function (...a) { const q = was.apply(IN, a), me = typeof _grm !== 'undefined' && _grm.me; if (!q || !me || !IN.overHead) return q; const top = IN.overHead(me.x, me.y), foot = IN.sp ? (() => { const p = IN.sp.sp.at(me.x, me.y); return IN.to(p.x, p.z, p.y); })() : IN.to(FX(me.x), FZ(me.y), 0); if (Math.abs(q.x - top.x) < 125 && q.y > top.y && q.y < foot.y) q.y = top.y; return q; }; }
/** Over the head of somebody standing at x, y in this room. */
IN.overHead = function (x, y) { if (!IN.sp) return IN.to(FX(x), FZ(y), 1.5); const p = IN.sp.sp.at(x, y); return IN.to(p.x, p.z, p.y + 1.5); };
const plane = (n, c, R) => { const d = R.direction[n]; if (Math.abs(d) < 1e-6) return null; const q = (c - R.origin[n]) / d; return q > 0 ? R.at(q, new THREE.Vector3()) : null; };
IN.pick = function (sx, sy, carry) {
  nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const R = ray.ray, hit = new THREE.Vector3(), fl = plane('y', 0, R), wl = plane('z', BACK, R), px = x => clamp(480 + x * PX, 0, 960), floor = fl && fl.z > BACK && fl.z < RD / 2 + 1 ? { x: px(fl.x), y: 400 + (fl.z - (-RD / 2 + .3)) / (RD - .72) * 156, d: fl.distanceTo(R.origin) } : null, wall = wl ? { x: px(wl.x), y: clamp(400 - wl.y * PX, 0, 399), d: wl.distanceTo(R.origin) } : null;
  if (carry === 'top') { let b = null, bt = 1e9; for (const it of IN.items.values()) { const s = V.HOME_SIZE && V.HOME_SIZE[it.p.d]; if (!s || !s[3] || it.p.z > 0) continue; const q = plane('y', s[3], R); if (!q || Math.abs(q.x - it.g.position.x) > s[0] / 2 + .04 || Math.abs(q.z - it.g.position.z) > s[1] / 2 + .06) continue; const d = q.distanceTo(R.origin); if (d < bt) { bt = d; b = { x: px(q.x), y: it.p.y - 2, top: it.p.u, piece: null }; } } if (b) return IN.last = b; if (floor) floor.top = null; }
  if (carry) return IN.last = Object.assign({ piece: null }, carry === 'wall' || carry === 'string' ? wall || floor : floor && floor.d < (wall ? wall.d : 1e9) ? floor : { x: wall ? wall.x : 480, y: 404 });
  let best = null, bd = 1e9; for (const it of IN.items.values()) { if (it.p.hp === 'rug') continue; if (!R.intersectBox(it.box, hit)) continue; const d = R.origin.distanceTo(hit); if (d < bd) { bd = d; best = it; } } if (!best && floor) for (const it of IN.items.values()) if (it.p.hp === 'rug' && fl.x > it.box.min.x && fl.x < it.box.max.x && fl.z > it.box.min.z && fl.z < it.box.max.z) best = it;
  if (best) { const p = best.p; return IN.last = { x: p.x, y: p.y - (p.z || 0) - (p.hp === 'rug' ? 4 : p.h / 2), piece: p.u }; }
  if (wall && (!floor || wall.d < floor.d || floor.y < 404)) { for (const d of IN.doors || []) { const [X, w, h, x0, x1] = d.userData.at; if (Math.abs(wl.x - X) < w / 2 + .1 && wl.y < h + .1) return IN.last = { x: (x0 + x1) / 2, y: 380, piece: null }; } return IN.last = { x: wall.x, y: wall.y, piece: null }; }
  return IN.last = floor ? { x: floor.x, y: floor.y, piece: null } : { x: 480, y: 480, piece: null };
};
}
