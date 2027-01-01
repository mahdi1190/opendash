/* ============================================================
   THE CARRIER'S CART AND THE CHAIN FERRIES: a pony, a two-wheeled cart and the carter on its front board, or a raft and its ferryman. Floors that move: what they
   do is in src/app/94-garden-ride-6shuttle.js, what of them one stands on is here, beside what is drawn. They lie where the map moors them, clear of any rails
   (gardenRideWay), a raft with a gangboard to the bank.
   (A friend with an older game still rides in the old way, A.ride6: they are drawn on a cart or a raft of their own.)
     V.rideFloor(x, y, kind, at)    how high the floor under a rider's feet is; at: where the ride is (_m6RideAt)
   ============================================================ */
{
const PI = Math.PI, RD = V.rides = new Map(), CS = 1.3, BED = .49 * CS, DECK = .245 * 1.15, SEAT = .34;
V.rideFloor = (x, y, kind) => /^ferry/.test(kind) ? V.waterY(x, y) > V.height(x, y) + .04 ? V.waterY(x, y) + DECK : V.stand(x, y, 0) + DECK : V.stand(x, y, 0) + BED; const onIt = V.rideFloor;
/** The gangboard from a raft at its mooring (c) to the first dry step towards the landing (l): how far from the raft's middle it begins and ends, and how high. */
const GANG = new Map(), EDGE = 1.3, dry = (x, y) => { const b = V.bridgeTop ? V.bridgeTop(x, y * ZS) : null, h = V.stand(x, y, 0); return b == null ? h : Math.max(h, b); };
const gang = (at) => { const k = [at.cx, at.cy, Math.round(at.lx), Math.round(at.ly)].join(); let g = GANG.get(k); if (g) return g; const dx = at.lx - at.cx, dz = (at.ly - at.cy) * ZS, L = Math.hypot(dx, dz) || 1, h0 = V.waterY(at.cx, at.cy) + DECK; let d = EDGE + .3, h = h0; for (; d < L; d += .06) { const x = at.cx + dx * d / L, y = at.cy + dz * d / L / ZS; h = dry(x, y); if (h > V.waterY(x, y) + .04 && Math.abs(dry(at.cx + dx * (d + .3) / L, at.cy + dz * (d + .3) / L / ZS) - h) < .3) break; } GANG.set(k, g = { x: at.cx, z: at.cy * ZS, ux: dx / L, uz: dz / L, d0: EDGE, d1: Math.min(d + .18, L), h0, h1: h }); return g; };
V.rideFloor = (x, y, kind, at) => { if (!at || !at.foot) return onIt(x, y, kind); const boat = /^ferry/.test(kind); if (!boat) { const d = Math.hypot(x - at.cx, (y - at.cy) * ZS); return dry(x, y) + BED * clamp((.75 - d) / .5, 0, 1); } const g = gang(at), d = Math.hypot(x - g.x, y * ZS - g.z); return d <= g.d0 ? g.h0 : d < g.d1 ? lerp(g.h0, g.h1, (d - g.d0) / (g.d1 - g.d0)) + .05 : dry(x, y); };
const wheels = (k) => { for (const s of [-1, 1]) k.group({ x: s * .56 }, () => { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.tube([[0, Math.cos(a) * .38, Math.sin(a) * .38], [0, Math.cos((a + b) / 2) * .384, Math.sin((a + b) / 2) * .384], [0, Math.cos(b) * .38, Math.sin(b) * .38]], .03, '#4a4f55', { seg: 5 }); k.tube([[0, 0, 0], [0, Math.cos(a) * .37, Math.sin(a) * .37]], .018, '#7c2f2c', { seg: 5 }); } k.ball(.06, '#646b70', { sx: 1.3 }); }); };
/** A flat cart with sides, two boards to sit on, and shafts to a pony. Front to +z, the rider's board at z = -.42. */
const body = (k) => {
  const O = ['#946a45', '#85603f', '#a27850', '#755236'], G = '#4b6b62', R = '#b5392c'; for (let i = 0; i < 6; i++) k.box(.155, .045, 1.5, O[i % 4], { x: -.4 + i * .16, y: .46, z: -.25, r: .008 });
  for (const s of [-1, 1]) { k.box(.05, .1, 1.52, '#7c2f2c', { x: s * .36, y: .37, z: -.25, r: .01 }); k.box(.04, .2, .98, G, { x: s * .47, y: .49, z: 0, r: .01 }); for (const z of [-.5, -.05, .42]) k.box(.035, .3, .035, '#5d8076', { x: s * .47, y: .6, z, r: .006 }); k.tube([[s * .47, .92, -.5], [s * .475, .94, -.1], [s * .47, .92, .46]], .024, R, { seg: 6 }); k.tube([[s * .34, .42, .45], [s * .33, .44, .95], [s * .24, .43, 1.75]], [.032, .028, .02], '#7c2f2c', { seg: 6 }); }
  k.box(.66, .035, .22, O[1], { y: .215, z: -1.1, r: .01 }); for (const s of [-1, 1]) { k.tube([[s * .28, .45, -.97], [s * .28, .24, -1.1]], .016, '#4a4f55', { seg: 5 }); k.box(.22, .035, .28, O[2], { x: s * .58, y: .215, z: -.78, r: .01 }); k.tube([[s * .44, .44, -.78], [s * .6, .24, -.78]], .016, '#4a4f55', { seg: 5 }); } k.box(.9, .05, .26, O[1], { y: .49 + SEAT / CS - .05, z: -.42, r: .012 }); for (const s of [-1, 1]) k.box(.05, SEAT / CS - .05, .2, O[3], { x: s * .38, y: .485, z: -.42 }); k.box(.92, .05, .28, O[2], { y: .49 + SEAT / CS - .05, z: .3, r: .012 }); for (const s of [-1, 1]) k.box(.05, SEAT / CS - .05, .2, O[3], { x: s * .38, y: .485, z: .3 });
  k.tube([[-.6, .38, -.2], [.6, .38, -.2]], .03, '#4a4f55', { seg: 6 }); k.lantern && k.lantern({ x: .5, y: .72, z: .5, s: .8 });
};
const harness = (k) => { k.tube([[-.2, .02, 0], [-.17, .2, .02], [0, .28, .03], [.17, .2, .02], [.2, .02, 0]], .03, '#5b3a28', { seg: 6 }); for (const s of [-1, 1]) k.ball(.035, '#c99a3f', { x: s * .2, y: .02 }); };
const deck = (k) => { V.MODELS['ferry-raft'](k, {}); for (const x of [-.42, .42]) k.box(.05, .27, .24, '#85603f', { x, y: .24, z: .6, r: .01 }); k.box(1.02, .04, .28, '#a27850', { x: 0, y: .5, z: .6, r: .012 }); };
const who = (seed, sp) => { try { return V.bodySame('ride', V.folkSpec(sp, null, seed)); } catch (e) { return null; } };
/* (one piece a picture: all of it at once held the picture up for as long as two others take. It comes into reach far off, long before anybody is at it.) */
function make(kind, x, z) {
  const q = { kind, g: new THREE.Group(), yaw: null, roll: 0, gone: 0 }, bit = (seed, fn) => { const k = new Kit(seed); fn(k); return k; }, put = (k, s) => { const m = V.mesh(k); m.scale.setScalar(s); q.g.add(m); return m; };
  V.rideKit.job(function* () { if (/^ferry/.test(kind)) { const k = bit('ferry', deck); yield; if (q.dead) return; put(k, 1.15).rotation.y = Math.PI / 2; yield; if (!q.dead) q.man = who('ferryman', 'heron'); }
  else { let k = bit('carrier', body); yield; if (q.dead) return; put(k, CS); yield; k = bit('carrierw', wheels); yield; if (q.dead) return; q.w = put(k, CS); q.w.position.set(0, .4 * CS, -.25 * CS); yield; k = bit('collar', harness); if (q.dead) return; q.h = put(k, 1.15); q.h.position.set(0, .5, 1.72 + .2); yield; if (q.dead) return; q.pony = new V.Pet({ species: 'pony', name: 'carrier', size: 1.75 }); q.man = who('carter', 'badger'); } }, x, z);
  S.actors.add(q.g); V.passes(q.g); return q;
}
/** The board itself, laid for as long as somebody walks over it. */
function board(q, at) { const on = at && at.foot && /^ferry/.test(q.kind); if (!on) { if (q.board) q.board.visible = false; return; } const g = gang(at), L = Math.hypot(g.d1 - g.d0 + .25, g.h1 - g.h0); if (!q.board || q.boardL !== L) { if (q.board) { q.g.remove(q.board); q.board.geometry && q.board.geometry.dispose(); } const k = new Kit('gangboard'); for (const s of [-1, 0, 1]) k.box(.2, .045, L, ['#85603f', '#946a45', '#755236'][s + 1], { x: s * .205, y: -.045, r: .008 }); for (let i = 1, n = Math.max(2, Math.round(L / .3)); i < n; i++) k.box(.56, .025, .04, '#5d4630', { y: 0, z: -L / 2 + L * i / n }); q.board = V.mesh(k); q.boardL = L; q.g.add(q.board); q.board.rotation.order = 'YXZ'; }
  const m = (g.d0 + g.d1 - .1) / 2, yaw = Math.atan2(g.ux, g.uz) - q.g.rotation.y, s = Math.sin(-q.g.rotation.y), c = Math.cos(-q.g.rotation.y), x = g.ux * m, z = g.uz * m; q.board.visible = true; q.board.position.set(x * c + z * s, (g.h0 + g.h1) / 2 + .045 - q.g.position.y, z * c - x * s); q.board.rotation.set(-Math.atan2(g.h1 - g.h0, g.d1 - g.d0 + .25), yaw, 0); }
function drop(q) { q.dead = 1; S.actors.remove(q.g); q.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (q.pony) q.pony.remove(); if (q.man) V.bodyRest(q.man); }
function step(key, kind, x, y, dt, t) {
  let q = RD.get(key); if (q && q.kind !== kind) { drop(q); RD.delete(key); q = null; } if (!q) RD.set(key, q = make(kind, x, y * ZS)); const z = y * ZS, dx = q.x == null ? 0 : x - q.x, dz = q.x == null ? 0 : z - q.z, d = Math.hypot(dx, dz), sp = d / Math.max(dt, .001); q.sp = q.sp == null ? 0 : lerp(q.sp, Math.min(sp, 12), 1 - Math.exp(-dt * 8)); q.x = x; q.z = z;
  if (d > .004) { const w = Math.atan2(dx, dz); if (q.yaw == null) q.yaw = w; let e = w - q.yaw;  e = Math.atan2(Math.sin(e), Math.cos(e)); q.yaw += e * (1 - Math.exp(-dt * 7)); } const yaw = q.yaw == null ? 0 : q.yaw, s = Math.sin(yaw), c = Math.cos(yaw), at = (f) => [x + s * f, z + c * f]; q.g.visible = true;
  if (/^ferry/.test(kind)) { const h = V.rideFloor(x, y, kind) - DECK; q.g.position.set(x, h + Math.sin(t * 1.7) * .012, z); q.g.rotation.set(Math.sin(t * 1.3) * .012, yaw, Math.sin(t * 1.1 + 1) * .016); if (q.man) { const [mx, mz] = at(-.85); q.man.set({ x: mx, y: mz / ZS, yaw, speed: 0, pose: 'idle', lift: 0, ground: h + DECK }); q.man.root.visible = q.g.visible; q.man.frame(dt, t); } if (q.sp > 1 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .28; const [bx, bz] = at(-1.4); if (V.waterY(bx, bz / ZS) > V.height(bx, bz / ZS)) V.ring(bx, bz, .24); } return q; }
  // the rider's board is a little behind the wheels: the cart hangs from the rider's own spot, tipped with the ground
  const F = .42 * CS, [px, pz] = at(F + 1.72), g0 = V.stand(x, y, 0), g1 = V.stand(px, pz / ZS, 0), pitch = q.pitch = lerp(q.pitch || 0, clamp(Math.atan2(g1 - g0, F + 1.72), -.4, .4), 1 - Math.exp(-dt * 8)), [cx, cz] = at(F); q.g.position.set(cx, g0 + Math.sin(pitch) * F + Math.abs(Math.sin(t * 9)) * .008 * Math.min(1, q.sp / 4), cz); q.g.rotation.set(-pitch, yaw, Math.sin(t * 7.3) * .007 * Math.min(1, q.sp / 4), 'YXZ'); if (q.w) q.w.rotation.x += q.sp * dt / (.4 * CS);
  if (q.pony) { q.pony.set({ x: px, y: pz / ZS, yaw, speed: q.sp * .55, pose: 'idle', lift: 0, ground: g1 }); q.pony.root.visible = q.g.visible; q.pony.frame(dt, t); q.pony.root.rotation.y = yaw; } if (q.man) { const f = F + .3 * CS, [mx, mz] = at(f); q.man.set({ x: mx, y: mz / ZS, yaw, speed: 0, pose: 'sit', lift: 0, ground: g0 + BED + Math.sin(pitch) * f }); q.man.root.visible = q.g.visible; q.man.frame(dt, t); q.man.root.rotation.y = yaw; }
  if (q.sp > 2 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .16; const [bx, bz] = at(-.1); V.fx(U.uSnow.value > .4 ? 'snow' : 'dust', { x: bx, y: g0 + .06, z: bz, n: 1, w: .7 }); } return q;
}
/** Under somebody who is riding, or at its place while they walk to it or away. */
function ride(key, kind, at, x, y, dt, t) { const w = at && at.foot; let q = RD.get(key); if (q && w === 2) { let e = at.yaw + Math.PI - q.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); q.yaw += clamp(e, -dt * 1.5, dt * 1.5); } /* (it comes about for the way back) */ if (w && !(q && q.yaw != null)) { q = step(key, kind, at.cx, at.cy, 0, t); q.yaw = at.yaw != null ? at.yaw : Math.atan2(at.cx - at.lx, (at.cy - at.ly) * ZS); } board(step(key, kind, w ? at.cx : x, w ? at.cy : y, dt, t), at); }
/* ---------- the floors: one ride for each row of the map (94-garden-ride-6shuttle.js) ---------- */
const sit = (L) => ({ n: L.length, at: (k, T, o) => Object.assign(o, { rx: 0, rz: 0, ry: 0, pose: 'sit' }, L[k]), off: [1, 0] }), SEATS = V.SEATS = V.SEATS || {}, UPON = .245 * 1.15 + .035, BOARD = .505 * CS;
SEATS.carrier = sit([{ x: .28, y: BED + SEAT, z: -.42 * CS }, { x: -.28, y: BED + SEAT, z: -.42 * CS }, { x: .3, y: BOARD, z: -1.2, ry: PI }, { x: -.3, y: BOARD, z: -1.2, ry: PI }]);   // (two on the board, two on the open back with their legs over it)
SEATS.raftbench = sit([{ x: .69, y: .62, z: .26, ry: -PI / 2 }, { x: .69, y: .62, z: -.26, ry: -PI / 2 }]);
const STEP = { gate: [0, -1], open: 1 }, CARTF = { rects: [[-.5, .5, -1.25, .12, BOARD, { open: 1 }], [-.5, .5, -.72, -.38, BED + SEAT, { open: 1 }], [-.42, .42, -1.6, -1.2, .32, STEP], [.46, .88, -1.2, -.84, .32, { gate: [1, 0] }], [-.88, -.46, -1.2, -.84, .32, { gate: [-1, 0] }]], hull: [.62, 1.35], top: 1.2, ok: (R, c, T) => R.state(c, T, _st).stop >= 0 };
const _st = {}, _ga = {}, LAND = new Map();
/** The gangboard of a raft that lies at landing i, as a piece of its floor. */
const plankOf = (at, g) => { const q = gang(at), y = q.h1 + .03 - g.y, to = Math.cos(Math.atan2(q.ux, q.uz) - g.yaw) > 0 ? 1 : -1; return to > 0 ? [-.3, .3, 1.15, q.d1 + .1, UPON, { up: [1, y], gate: [0, 1] }] : [-.3, .3, -q.d1 - .1, -1.15, y, { up: [1, UPON], gate: [0, -1] }]; };
const RAFTF = { rects: [[-.26, .8, -1.34, 1.34, UPON, { open: 1 }], [-.8, -.26, -1.34, -.66, UPON, { open: 1 }], [-.8, -.26, .66, 1.34, UPON, { open: 1 }], [.52, .8, -.56, .56, .62, { open: 1 }]], hull: [.98, 1.42], top: .95, ok: (R, c, T) => R.state(c, T, _st).stop >= 0,
  extra: (R, c, T, g) => { const s = R.state(c, T, _st); if (s.stop < 0 || s.left < .5 || s.stood < .5) return null; const L = LAND.get(R.id)[s.stop]; return L ? [plankOf(L, g), [-.8, .8, 1.2, 1.4, UPON, { gate: [0, 1], open: 1 }], [-.8, .8, -1.4, -1.2, UPON, { gate: [0, -1], open: 1 }]] : null; } };
let laid = null, ALL = [], near = [], nearT = 0;
function lay() {
  const L = typeof gardenRides === 'function' && typeof gardenRideShuttle === 'function' ? gardenRides() : []; if (L === laid) return; laid = L; for (const R of ALL) gardenRideDrop(R.id); ALL = []; LAND.clear(); const F = _m6Data().base;
  for (const r of L) try {
    const way = gardenRideWay(r), E = gardenRideEnds(r), boat = /^ferry/.test(r.kind); if (!way || way.length < 2) continue; const W = [way[0], way[way.length - 1]], back = [way[1], way[way.length - 2]];
    const at = E.map((l, i) => ({ cx: W[i][0], cy: W[i][1], lx: l[0], ly: l[1] })), lie = at.map((a, i) => { const y = Math.atan2(a.lx - a.cx, (a.ly - a.cy) * ZS), w = Math.atan2((back[i][0] - W[i][0]) * (i ? -1 : 1), (back[i][1] - W[i][1]) * ZS * (i ? -1 : 1)); return Math.cos(y - w) < 0 ? y + PI : y; });
    const names = E.map((e, i) => { const q = typeof gardenMapNear === 'function' ? gardenMapNear(e[0], e[1]).replace(/^near /, '') : ''; return q || ['this side', 'the other side'][i]; }); if (names[0] === names[1]) { names[0] = boat ? 'The near bank' : 'This end'; names[1] = boat ? 'The far bank' : 'The other end'; }
    const R = gardenRideShuttle({ id: r.id, name: r.name || (boat ? 'the ferry' : 'the carter'), names: names.map(n => n[0].toUpperCase() + n.slice(1)), kind: r.kind, row: r, way, ends: E, ground: (x, y) => dry(x, y), y: (x, z) => { const y = z / ZS, w = V.waterY(x, y); return w > V.height(x, y) + .04 ? w : V.stand(x, y, 0); }, lie, fore: .42 * CS, apart: boat ? 1.35 : .95, half: boat ? 1 : .75, room: boat ? null : (x, y) => _m6Sdf(F, x, y),
      parts: boat ? [{ seats: 'raftbench', n: 2, hx: .98, hz: 1.42 }] : [{ seats: 'carrier', n: 4, hx: .62, hz: 1.35 }], floor: [boat ? RAFTF : CARTF] }); LAND.set(R.id, boat ? at : [null, null]); ALL.push(R);
  } catch (e) { console.error('[ride]', r && r.id, e); }
}
/** One of them as it is in this picture. */
function show(R, c, T, dt, t) {
  if (!R.node) R.node = (i) => { const o = RD.get(R.id + '/' + i); return o && o.g; };
  const key = R.id + '/' + c, g = R.place(c, 0, T, _ga), s = R.state(c, T, _st), kind = R.look; let q = RD.get(key); if (!q) RD.set(key, q = make(kind, g.x, g.z)); const d = q.x == null ? 0 : Math.hypot(g.x - q.x, g.z - q.z), y = g.z / ZS, sn = Math.sin(g.yaw), cs = Math.cos(g.yaw); q.x = g.x; q.z = g.z; q.sp = s.v; q.g.visible = true; q.g.position.set(g.x, g.y, g.z); q.g.rotation.set(-(g.pitch || 0), g.yaw, g.roll || 0, 'YXZ'); const was = q.stop; q.stop = s.stop;
  if (was >= 0 && s.stop < 0 && typeof gardenRideSfx === 'function') gardenRideSfx('rdbell', g.x, g.z, 26, { n: 1 });
  if (/^ferry/.test(kind)) {
    const L = s.stop >= 0 && s.left > .4 && s.stood > .4 ? LAND.get(R.id)[s.stop] : null; board(q, L ? { cx: L.cx, cy: L.cy, lx: L.lx, ly: L.ly, foot: 1 } : null);
    if (q.man) { const to = g.man || 1; q.mz = q.mz == null ? -to * .98 : q.mz + clamp(-to * .98 - q.mz, -dt * 1.2, dt * 1.2); const go = Math.abs(q.mz + to * .98) > .02, x = g.x - cs * .54 + sn * q.mz, z = g.z + sn * .54 + cs * q.mz; q.man.set({ x, y: z / ZS, yaw: g.yaw + (to < 0 ? PI : 0) + (go ? PI : 0), speed: go ? 1.1 : 0, pose: go ? undefined : s.stop < 0 ? 'heave' : 'idle', lift: 0, ground: g.y + UPON }); q.man.root.visible = true; q.man.frame(dt, t); }
    if (s.v > 1 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .28; const b = -1.4 * s.dir, bx = g.x + sn * b, bz = g.z + cs * b; if (V.waterY(bx, bz / ZS) > V.height(bx, bz / ZS)) V.ring(bx, bz, .24); } return;
  }
  if (q.w) q.w.rotation.x += d / (.4 * CS); const px = g.x + sn * 1.72, pz = g.z + cs * 1.72, gy = V.stand(px, pz / ZS, 0);
  if (q.pony) { q.pony.set({ x: px, y: pz / ZS, yaw: g.yaw, speed: g.turning ? 1.1 : s.v * .55, pose: 'idle', lift: 0, ground: gy }); q.pony.root.visible = true; q.pony.frame(dt, t); q.pony.root.rotation.y = g.yaw; } if (q.man) { const f = .3 * CS; q.man.set({ x: g.x + sn * f, y: (g.z + cs * f) / ZS, yaw: g.yaw, speed: 0, pose: 'sit', lift: 0, ground: g.y + BED + Math.sin(g.pitch || 0) * f }); q.man.root.visible = true; q.man.frame(dt, t); q.man.root.rotation.y = g.yaw; }
  if (s.v > 2 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .16; const bx = g.x - sn * .65, bz = g.z - cs * .65; V.fx(U.uSnow.value > .4 ? 'snow' : 'dust', { x: bx, y: g.y + .06, z: bz, n: 1, w: .7 }); }
}
/* the nearest of them are drawn; one you stand on always */
const SEE = 78, MOST = 6;
function shuttles(dt, t, on) {
  lay(); if (!ALL.length) return; const f = U.uFocus.value; if ((nearT -= dt) <= 0) { nearT = .4; const N = []; if (!V.underground) for (const R of ALL) for (let c = 0; c < R.cars; c++) { const g = R.place(c, 0, _rideT(R, c), _ga), key = R.id + '/' + c, d = Math.hypot(g.x - f.x, g.z - f.z) - (RD.has(key) ? 10 : 0); if (d < SEE) N.push([d, R, c, key]); } near = N.sort((a, b) => a[0] - b[0]).slice(0, MOST); }
  for (const [, R, c, key] of near) { if (_ride.rides.get(R.id) !== R) continue; on.add(key); show(R, c, _rideT(R, c), dt, t); }
}
V.shuttles = () => ALL;
V.parts.push({ name: 'rides', build() { RD.clear(); GANG.clear(); laid = null; ALL = []; near = []; nearT = 0; }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !V.playing) return; const on = new Set();
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) if (A.ride6 && !A.away) { on.add(k); const R = A.ride6; ride(k, R.kind, R.at, A.x, A.y, dt, t); } shuttles(dt, t, on); for (const [k, q] of RD) if (!on.has(k)) { drop(q); RD.delete(k); }
} });
}
