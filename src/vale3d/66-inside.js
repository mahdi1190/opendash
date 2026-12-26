/* ============================================================
   INDOORS: your own house in 3D. The game's room is the same room (its walking, using, moving things about and saving happen in
   94-garden-house-*.js, in room pixels: 960 x 600, the floor from y 400 at the back wall to 556 at the front); this shows it.
     V.inside.open(want) / sync(want) / frame(dt, t, live) / close()      V.inside.pick(sx, sy, carrying) -> {x, y, piece} in room pixels
     want: { key, slot, wall, floor, shell, pieces: [{ u, d, v, x, y, z, r, l, hp, w, h, span }] }     live: { me, others, carry, hour, short, tip }
   While it shows, the outdoor world waits exactly as it was; both share the renderer, the camera and the film finish.
   ============================================================ */
{
const PX = 95, RD = 4.4, FX = x => (x - 480) / PX, FZ = y => lerp(-RD / 2 + .3, RD / 2 - .42, (y - 400) / 156), BACK = -RD / 2;
const IN = V.inside = { on: false, items: new Map(), people: new Map(), last: null };
const DOORC = ['#6a4a30', '#5c3f29', '#775539', '#64452c'];
const swap = () => { for (const k of ['scene', 'sun', 'hemi', 'actors']) { const q = S[k]; S[k] = IN.set[k]; IN.set[k] = q; } };
function stage() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d1712'); scene.fog = new THREE.Fog('#1d1712', 60, 160); const sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; const c = sun.shadow.camera; c.left = -6; c.right = 6; c.top = 4.5; c.bottom = -4.5; c.near = 1; c.far = 24; const hemi = new THREE.HemisphereLight('#fff', '#888', 1), actors = new THREE.Group(); scene.add(sun, sun.target, hemi, actors);
  IN.lamps = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ffc070', 0, 5, 1.6); scene.add(l); IN.lamps.push(l); } IN.things = new THREE.Group(); scene.add(IN.things); IN.set = { scene, sun, hemi, actors };
}
/** A door in the back wall, on its hinge, with its frame. */
function door(x0, x1, kind, o) {
  const X = (FX(x0) + FX(x1)) / 2, w = .82, h = 1.62, g = new THREE.Group(), k = new Kit('door' + kind + x0); g.position.set(X, 0, BACK + .03); for (const s of [-1, 1]) k.box(.11, h + .06, .16, '#4d3422', { x: s * (w / 2 + .05), z: .04, r: .015 }); k.box(w + .34, .13, .2, '#5a3d28', { y: h + .02, z: .05, rz: .012, r: .015 }); k.box(w + .1, .03, .3, '#7b6a55', { y: 0, z: .12, r: .01 });
  if (kind === 'doorway') { k.box(w, h, .02, '#120d0a', { z: -.005, r: 0 }); k.box(w * .8, h * .55, .012, '#4a3018', { z: .003, y: .02, r: 0, glow: .35 }); }
  if (kind === 'ladder') { k.box(w, .1, .5, '#120d0a', { y: 2.3, z: .3 }); for (const s of [-.22, .22]) k.box(.06, 2.5, .06, DOORC[0], { x: s, z: .42, rx: -.13, r: .012 }); for (let i = 1; i < 9; i++) k.box(.42, .045, .05, DOORC[i % 4], { y: i * .27, z: .42 - i * .035, r: .012 }); }
  if (kind === 'hatch') { k.box(1.1, .02, .8, '#0f0b09', { y: .004, z: .55 }); for (const [x, z, a, b] of [[-.58, .55, .06, .9], [.58, .55, .06, .9], [0, .14, 1.2, .06], [0, .97, 1.2, .06]]) k.box(a, .07, b, '#6a4a30', { x, z, y: 0, r: .012 }); for (const s of [-.2, .2]) k.box(.05, .8, .05, DOORC[2], { x: s, z: .3, y: -.05, rx: -.1, r: .012 }); k.box(.4, .04, .05, DOORC[1], { y: .3, z: .27, r: .01 }); k.box(.4, .04, .05, DOORC[1], { y: .58, z: .24, r: .01 }); }
  g.add(V.mesh(k, mats.room)); if (kind === 'door') { const q = new Kit('leaf' + x0), hinge = new THREE.Group(); for (let i = 0; i < 5; i++) q.box(w / 5 - .008, h - .02 - (i === 2 ? .012 : 0), .05, DOORC[i % 4], { x: (i + .5) * w / 5, y: .02, r: .012 }); for (const y of [.28, 1.22]) { q.box(w * .8, .07, .016, '#33302e', { x: w * .42, y, z: .032, rz: .01, r: .006 }); } q.ball(.034, '#b8923e', { x: w - .09, y: .78, z: .06, seg: 9, rows: 7 }); q.box(.16, .13, .01, '#d8cba8', { x: w * .5, y: 1.0, z: .034, rz: -.07, r: .003 }); hinge.add(V.mesh(q, mats.room)); hinge.position.set(-w / 2, 0, .02); g.add(hinge); g.userData.leaf = hinge; } g.userData.at = [X, w, h, x0, x1, kind]; return g;
}
function shell(w) {
  if (IN.room) { IN.set2.remove(IN.room); IN.room.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } const sh = w.shell, W = sh.window, ww = (W.x1 - W.x0) / PX, wh = (W.y1 - W.y0) / PX, H = sh.fire ? FX((sh.hearth.x0 + sh.hearth.x1) / 2) : 0, wd = 960 / PX;
  const kind = W.kind === 'round' ? 'round' : undefined, room = V.room({ w: wd, d: RD, wall: w.wall, floor: w.floor, hearth: !!sh.fire, hearthX: H, win: [[FX((W.x0 + W.x1) / 2) / wd, (400 - W.y1) / PX, kind ? wh : ww * .9, wh, kind]] });
  IN.doors = [door(sh.door.x0, sh.door.x1, sh.hatch ? 'hatch' : 'door')]; if (sh.way) IN.doors.push(door(sh.way.x0, sh.way.x1, sh.way.kind === 'door' ? 'door' : sh.way.kind)); for (const d of IN.doors) room.add(d); IN.fire = room.getObjectByName('fire'); IN.set2.add(room); IN.room = room; IN.key = w.key;
}
function piece(p) {
  const g = new THREE.Group(); if (p.hp === 'string') { const n = Math.max(5, Math.round(p.span / 22)), k = new Kit(p.u), pts = [], C = ['#ffd27a', '#e8735a', '#8fb7c9', '#b6c86a'], L = p.span / PX; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([q * L, -Math.sin(q * Math.PI) * .2, .06]); } k.tube(pts, .008, '#3c3a34', { seg: 4 }); pts.forEach((q, i) => k.ball(.032, C[i % 4], { x: q[0], y: q[1] - .04, z: q[2], seg: 7, rows: 5, glow: 1.2 })); g.add(V.mesh(k, mats.room)); return { g, parts: null }; }
  const o = { v: p.v, lit: !!p.l, seed: p.u, id: p.d, r: p.r }; g.add(V.mesh(V.make(p.d, o), mats.room)); let parts = null; const P = V.PARTS[p.d]; if (P) { try { parts = P(o).map(q => { const n = q.mesh.isObject3D ? q.mesh : V.mesh(q.mesh, mats.room); n.traverse(m => { if (m.isMesh && m.material === mats.solid) m.material = mats.room; }); n.position.set(...(q.at || [0, 0, 0])); g.add(n); return Object.assign({}, q, { node: n, r0: n.rotation.clone() }); }); } catch (e) { console.warn('[vale3d] ' + p.d, e); } } return { g, parts };
}
/** Where a piece stands: from its foot in room pixels. */
function put(it, p) {
  const g = it.g, s = V.HOME_SIZE && V.HOME_SIZE[p.d] || [p.w / PX, .4, p.h / PX]; g.scale.set(p.r ? -1 : 1, 1, 1); if (p.hp === 'wall') g.position.set(FX(p.x), Math.max(.1, (400 - p.y) / PX), BACK + .04); else if (p.hp === 'string') g.position.set(FX(p.x), (400 - p.y) / PX, BACK + .05); else if (p.hp === 'rug') g.position.set(FX(p.x), .012 + (seedOf(p.u) % 5) * .002, clamp(FZ(p.y) - s[1] / 2, BACK + s[1] / 2, RD / 2 - s[1] / 2)); else g.position.set(FX(p.x), (p.z || 0) / PX, Math.max(BACK + s[1] / 2 + .04, FZ(p.y) - ((p.z || 0) > 0 ? .16 : s[1] / 2))); g.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(g); it.p = p;
}
IN.sync = function (w) {
  if (!IN.on) return; if (IN.key !== w.key) shell(w); const seen = new Set(); IN.want = w; for (const p of w.pieces) { if (p.hp !== 'string' && !V.has(p.d)) continue; seen.add(p.u); const sig = [p.d, p.v, p.l ? 1 : 0, p.r, p.span || 0].join(); let it = IN.items.get(p.u); if (it && it.sig !== sig) { drop(p.u); it = null; } if (!it) { let q; try { q = piece(p); } catch (e) { console.warn('[vale3d] ' + p.d, e); continue; } it = { g: q.g, parts: q.parts, sig }; IN.things.add(q.g); IN.items.set(p.u, it); } put(it, p); }
  for (const u of [...IN.items.keys()]) if (!seen.has(u)) drop(u); lamps(w);
};
function drop(u) { const it = IN.items.get(u); if (!it) return; IN.things.remove(it.g); it.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); IN.items.delete(u); }
function lamps(w) { const lit = w.pieces.filter(p => p.l && IN.items.has(p.u)); IN.lamps.forEach((l, i) => { const p = lit[i]; l.userData.on = !!p; if (p) { const b = IN.items.get(p.u).box; l.position.set((b.min.x + b.max.x) / 2, b.max.y + .05, (b.min.z + b.max.z) / 2 + .1); } }); }
IN.open = function (w) { if (IN.on) return; if (!IN.set) stage(); IN.set2 = IN.set.scene; IN.on = true; IN.key = ''; IN.cx = null; IN.opened = V.t || 0; swap(); U.uHole.value.set(0, 0, 0, 0); S.shadowed = false; IN.sync(w); };
IN.close = function () { if (!IN.on) return; for (const a of IN.people.values()) a.a.remove(); IN.people.clear(); for (const u of [...IN.items.keys()]) drop(u); if (IN.room) { IN.set2.remove(IN.room); IN.room = null; } IN.key = ''; IN.on = false; swap(); S.shadowed = false; };
function person(key, M, av, dt, t) {
  let r = IN.people.get(key); const sig = JSON.stringify(av || 0); if (r && r.sig !== sig) { r.a.remove(); r = null; } if (!r) { r = { a: new Actor(V.personSpec(av || {})), sig, yaw: 0, sp: 0 }; IN.people.set(key, r); } const x = FX(M.x), z = FZ(M.y); if (r.x == null) { r.x = x; r.z = z; } const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz); r.sp = lerp(r.sp, d / Math.max(dt, .001), 1 - Math.exp(-dt * 14)); if (d > .003) r.yaw = Math.atan2(dx, dz); r.x = x; r.z = z; r.a.set({ x, y: z / ZS, yaw: r.yaw, speed: r.sp, pose: M.pose ? V.poseName(M.pose) : 'idle', lift: 0, ground: 0 }); r.a.frame(dt, t); return r;
}
IN.frame = function (dt, t, live) {
  V.setLight(live.hour, live.short); if (IN.room) V.roomLight(IN.room, live.hour); const n = U.uNight.value; S.sun.position.set(-2.6, 7.2, 6.4); S.sun.target.position.set(.3, 0, -.4); S.sun.intensity = Math.max(S.sun.intensity * 1.35, .5); S.hemi.intensity = Math.max(S.hemi.intensity * 1.5, 1.15); S.sun.shadow.intensity = .8;
  const me = person('me', live.me, live.me.av, dt, t), seen = new Set(['me']); for (const o of live.others) { seen.add(o.key); person(o.key, o, o.av, dt, t); } for (const [k, r] of IN.people) if (!seen.has(k)) { r.a.remove(); IN.people.delete(k); }
  for (const it of [...IN.items.values(), { parts: IN.room && IN.room.userData.parts }]) if (it.parts) for (const p of it.parts) { const q = p.node; if (p.spin) { q.rotation.x += p.spin[0] * dt; q.rotation.y += p.spin[1] * dt; q.rotation.z += p.spin[2] * dt; } if (p.sway) { const a = p.axis || 'x'; q.rotation[a] = p.r0[a] + Math.sin(t * 1.6) * p.sway; } if (p.clock) q.rotation.z = -(p.clock === 'hour' ? live.hour / 12 : live.hour % 1) * TAU; if (p.frame) p.frame(dt, t, q); if (p.flicker) q.scale.y = 1 + Math.sin(t * 13) * .1; }
  if (live.carry) { const c = live.carry; if (!IN.held || IN.held.sig !== c.d + c.v) { if (IN.held) IN.things.remove(IN.held.g); try { IN.held = Object.assign(piece(c), { sig: c.d + c.v }); IN.things.add(IN.held.g); } catch (e) { IN.held = null; } } if (IN.held) { put(IN.held, c); IN.held.g.position.y += .1 + Math.sin(t * 4) * .02; } } else if (IN.held) { IN.things.remove(IN.held.g); IN.held = null; }
  const f = 1 + Math.sin(t * 8.3) * .08 + Math.sin(t * 19.7) * .05; if (IN.fire) IN.fire.intensity = lerp(3, 6.5, n) * f; IN.lamps.forEach((l, i) => { l.intensity = l.userData.on ? lerp(1.2, 4.6, n) * (1 + Math.sin(t * 9 + i * 2) * .05) : 0; });
  for (const d of IN.doors || []) if (d.userData.leaf) { const q = Math.abs(me.x - d.userData.at[0]) < .8 && me.z < BACK + .95 ? -1.25 : 0; d.userData.leaf.rotation.y += (q - d.userData.leaf.rotation.y) * (1 - Math.exp(-dt * 7)); }
  // the camera: the whole room when the window is wide enough, else along with you
  const as = S.w / S.h, tan = Math.tan(16 * Math.PI / 180), dist = clamp(5.35 / tan / as, 7.4, 11), half = dist * tan * as, room = Math.max(0, 5.35 - half), wx = clamp(me.x, -room, room) + clamp(me.x * .05, -.3, .3), ease = clamp((t - IN.opened) / 1.1, 0, 1), e = 1 - Math.pow(1 - ease, 3); IN.cx = IN.cx == null ? wx : lerp(IN.cx, wx, 1 - Math.exp(-dt * 4)); const D = dist - (1 - e) * 1.6; S.camera.position.set(IN.cx * .92, .75 + D * .46, D * .9); S.camera.lookAt(IN.cx, .82, -.35); S.camera.updateMatrixWorld(); U.uFocus.value.set(IN.cx, 0, 0);
};
IN.to = (x, y, h) => { v1.set(x, h, y).project(S.camera); return { x: (v1.x + 1) / 2 * S.w, y: (1 - v1.y) / 2 * S.h }; };
/** Over a spot of the room (its pixels), on the screen: a piece's own top when it is given. */
IN.over = function (x, y, u) { const it = u != null && IN.items.get(u); if (it) return IN.to((it.box.min.x + it.box.max.x) / 2, it.box.max.z, it.box.max.y + .12); return y < 400 ? IN.to(FX(x), BACK, Math.max((400 - y) / PX, y > 280 ? 1.75 : 0)) : IN.to(FX(x), FZ(y), 1.4); };
const plane = (n, c, R) => { const d = R.direction[n]; if (Math.abs(d) < 1e-6) return null; const q = (c - R.origin[n]) / d; return q > 0 ? R.at(q, new THREE.Vector3()) : null; };
IN.pick = function (sx, sy, carry) {
  nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const R = ray.ray, hit = new THREE.Vector3(), fl = plane('y', 0, R), wl = plane('z', BACK, R), px = x => clamp(480 + x * PX, 0, 960), floor = fl && fl.z > BACK && fl.z < RD / 2 + 1 ? { x: px(fl.x), y: 400 + (fl.z - (-RD / 2 + .3)) / (RD - .72) * 156, d: fl.distanceTo(R.origin) } : null, wall = wl ? { x: px(wl.x), y: clamp(400 - wl.y * PX, 0, 399), d: wl.distanceTo(R.origin) } : null;
  if (carry) return IN.last = Object.assign({ piece: null }, carry === 'wall' || carry === 'string' ? wall || floor : floor && floor.d < (wall ? wall.d : 1e9) ? floor : { x: wall ? wall.x : 480, y: 404 });
  let best = null, bd = 1e9; for (const it of IN.items.values()) { if (it.p.hp === 'rug') continue; if (!R.intersectBox(it.box, hit)) continue; const d = R.origin.distanceTo(hit); if (d < bd) { bd = d; best = it; } } if (!best && floor) for (const it of IN.items.values()) if (it.p.hp === 'rug' && fl.x > it.box.min.x && fl.x < it.box.max.x && fl.z > it.box.min.z && fl.z < it.box.max.z) best = it;
  if (best) { const p = best.p; return IN.last = { x: p.x, y: p.y - (p.z || 0) - (p.hp === 'rug' ? 4 : p.h / 2), piece: p.u }; }
  if (wall && (!floor || wall.d < floor.d || floor.y < 404)) { for (const d of IN.doors || []) { const [X, w, h, x0, x1] = d.userData.at; if (Math.abs(wl.x - X) < w / 2 + .1 && wl.y < h + .1) return IN.last = { x: (x0 + x1) / 2, y: 380, piece: null }; } return IN.last = { x: wall.x, y: wall.y, piece: null }; }
  return IN.last = floor ? { x: floor.x, y: floor.y, piece: null } : { x: 480, y: 480, piece: null };
};
}
