/* ============================================================
   THE CARRIER'S CART AND THE FERRIES, under way (src/app/94-garden-world-1map6.js gardenRideGo): a pony, a two-wheeled cart and the carter
   on its front board, or a raft and its ferryman; and whoever is riding, you or a friend, sits on it.
     V.rideFloor(x, y, kind)    how high the floor under a rider's feet is
   ============================================================ */
{
const RD = V.rides = new Map(), CS = 1.3, BED = .49 * CS, DECK = .245 * 1.15, SEAT = .34;
V.rideFloor = (x, y, kind) => /^ferry/.test(kind) ? V.waterY(x, y) > V.height(x, y) + .04 ? V.waterY(x, y) + DECK : V.stand(x, y, 0) + DECK : V.stand(x, y, 0) + BED;
const wheels = (k) => { for (const s of [-1, 1]) k.group({ x: s * .56 }, () => { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.tube([[0, Math.cos(a) * .38, Math.sin(a) * .38], [0, Math.cos((a + b) / 2) * .384, Math.sin((a + b) / 2) * .384], [0, Math.cos(b) * .38, Math.sin(b) * .38]], .03, '#4a4f55', { seg: 5 }); k.tube([[0, 0, 0], [0, Math.cos(a) * .37, Math.sin(a) * .37]], .018, '#7c2f2c', { seg: 5 }); } k.ball(.06, '#646b70', { sx: 1.3 }); }); };
/** A flat cart with sides, two boards to sit on, and shafts to a pony. Front to +z, the rider's board at z = -.42. */
const body = (k) => {
  const O = ['#946a45', '#85603f', '#a27850', '#755236'], G = '#4b6b62', R = '#b5392c'; for (let i = 0; i < 6; i++) k.box(.155, .045, 1.5, O[i % 4], { x: -.4 + i * .16, y: .46, z: -.25, r: .008 });
  for (const s of [-1, 1]) { k.box(.05, .1, 1.52, '#7c2f2c', { x: s * .36, y: .37, z: -.25, r: .01 }); k.box(.04, .2, 1.5, G, { x: s * .47, y: .49, z: -.25, r: .01 }); for (const z of [-.95, -.5, -.05, .42]) k.box(.035, .3, .035, '#5d8076', { x: s * .47, y: .6, z, r: .006 }); k.tube([[s * .47, .92, -.98], [s * .475, .94, -.3], [s * .47, .92, .46]], .024, R, { seg: 6 }); k.tube([[s * .34, .42, .45], [s * .33, .44, .95], [s * .24, .43, 1.75]], [.032, .028, .02], '#7c2f2c', { seg: 6 }); }
  k.box(.94, .22, .04, G, { y: .49, z: -.99, r: .01 }); k.box(.9, .05, .26, O[1], { y: .49 + SEAT / CS - .05, z: -.42, r: .012 }); for (const s of [-1, 1]) k.box(.05, SEAT / CS - .05, .2, O[3], { x: s * .38, y: .485, z: -.42 }); k.box(.92, .05, .28, O[2], { y: .49 + SEAT / CS - .05, z: .3, r: .012 }); for (const s of [-1, 1]) k.box(.05, SEAT / CS - .05, .2, O[3], { x: s * .38, y: .485, z: .3 });
  k.tube([[-.6, .38, -.2], [.6, .38, -.2]], .03, '#4a4f55', { seg: 6 }); k.lump(.17, '#b99c6b', { x: -.22, y: .6, z: -.8, det: 2, lump: .2, sy: .9 }); k.lump(.14, '#8a7a5e', { x: .15, y: .57, z: -.82, det: 2, lump: .25 }); k.box(.3, .2, .24, O[0], { x: .24, y: .5, z: -.68, r: .012 }); k.lantern && k.lantern({ x: .5, y: .72, z: .5, s: .8 });
};
const harness = (k) => { k.tube([[-.2, .02, 0], [-.17, .2, .02], [0, .28, .03], [.17, .2, .02], [.2, .02, 0]], .03, '#5b3a28', { seg: 6 }); for (const s of [-1, 1]) k.ball(.035, '#c99a3f', { x: s * .2, y: .02 }); };
const deck = (k) => { V.MODELS['ferry-raft'](k, {}); k.box(.42, .3, .34, '#85603f', { x: 0, y: .22, r: .015 }); k.box(.46, .035, .38, '#a27850', { x: 0, y: .52, r: .01 }); k.tube([[-.2, .56, .1], [0, .57, 0], [.18, .56, -.1]], .012, '#c4a872', { seg: 5 }); };
const who = (seed, sp) => { try { return new Actor(V.folkSpec(sp, null, seed), 'soon'); } catch (e) { return null; } };
function make(kind) {
  const q = { kind, g: new THREE.Group(), yaw: null, roll: 0, gone: 0 }; if (/^ferry/.test(kind)) { const k = new Kit('ferry'); deck(k); const m = V.mesh(k); m.scale.setScalar(1.15); m.rotation.y = Math.PI / 2; q.g.add(m); q.man = who('ferryman', 'heron'); }
  else { const k = new Kit('carrier'), w = new Kit('carrierw'); body(k); wheels(w); const m = V.mesh(k); m.scale.setScalar(CS); q.g.add(m); q.w = V.mesh(w); q.w.scale.setScalar(CS); q.w.position.set(0, .4 * CS, -.25 * CS); q.g.add(q.w); q.pony = new V.Pet({ species: 'pony', name: 'carrier', size: 1.75 }); const h = new Kit('collar'); harness(h); q.h = V.mesh(h); q.h.scale.setScalar(1.15); q.g.add(q.h); q.man = who('carter', 'badger'); }
  S.actors.add(q.g); return q;
}
function drop(q) { S.actors.remove(q.g); q.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (q.pony) q.pony.remove(); if (q.man) q.man.remove ? q.man.remove() : S.actors.remove(q.man.root); }
function step(key, kind, x, y, dt, t) {
  let q = RD.get(key); if (q && q.kind !== kind) { drop(q); RD.delete(key); q = null; } if (!q) RD.set(key, q = make(kind)); const z = y * ZS, dx = q.x == null ? 0 : x - q.x, dz = q.x == null ? 0 : z - q.z, d = Math.hypot(dx, dz), sp = d / Math.max(dt, .001); q.sp = q.sp == null ? 0 : lerp(q.sp, Math.min(sp, 12), 1 - Math.exp(-dt * 8)); q.x = x; q.z = z;
  if (d > .004) { const w = Math.atan2(dx, dz); if (q.yaw == null) q.yaw = w; let e = w - q.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); q.yaw += e * (1 - Math.exp(-dt * 7)); } const yaw = q.yaw == null ? 0 : q.yaw, s = Math.sin(yaw), c = Math.cos(yaw), at = (f) => [x + s * f, z + c * f]; q.g.visible = q.yaw != null;
  if (/^ferry/.test(kind)) { const h = V.rideFloor(x, y, kind) - DECK; q.g.position.set(x, h + Math.sin(t * 1.7) * .012, z); q.g.rotation.set(Math.sin(t * 1.3) * .012, yaw, Math.sin(t * 1.1 + 1) * .016); if (q.man) { const [mx, mz] = at(-.85); q.man.set({ x: mx, y: mz / ZS, yaw, speed: 0, pose: 'idle', lift: 0, ground: h + DECK }); q.man.root.visible = q.g.visible; q.man.frame(dt, t); } if (q.sp > 1 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .28; const [bx, bz] = at(-1.4); if (V.waterY(bx, bz / ZS) > V.height(bx, bz / ZS)) V.ring(bx, bz, .24); } return q; }
  // the rider's board is a little behind the wheels: the cart hangs from the rider's own spot, tipped with the ground
  const F = .42 * CS, [px, pz] = at(F + 1.72), g0 = V.stand(x, y, 0), g1 = V.stand(px, pz / ZS, 0), pitch = q.pitch = lerp(q.pitch || 0, clamp(Math.atan2(g1 - g0, F + 1.72), -.4, .4), 1 - Math.exp(-dt * 8)), [cx, cz] = at(F); q.g.position.set(cx, g0 + Math.sin(pitch) * F + Math.abs(Math.sin(t * 9)) * .008 * Math.min(1, q.sp / 4), cz); q.g.rotation.set(-pitch, yaw, Math.sin(t * 7.3) * .007 * Math.min(1, q.sp / 4), 'YXZ'); q.w.rotation.x += q.sp * dt / (.4 * CS);
  q.pony.set({ x: px, y: pz / ZS, yaw, speed: q.sp * .55, pose: 'idle', lift: 0, ground: g1 }); q.pony.root.visible = q.g.visible; q.pony.frame(dt, t); q.pony.root.rotation.y = yaw; q.h.position.set(0, .5, 1.72 + .2); if (q.man) { const f = F + .3 * CS, [mx, mz] = at(f); q.man.set({ x: mx, y: mz / ZS, yaw, speed: 0, pose: 'sit', lift: 0, ground: g0 + BED + Math.sin(pitch) * f }); q.man.root.visible = q.g.visible; q.man.frame(dt, t); q.man.root.rotation.y = yaw; }
  if (q.sp > 2 && (q.nx = (q.nx || 0) - dt) < 0) { q.nx = .16; const [bx, bz] = at(-.1); V.fx(U.uSnow.value > .4 ? 'snow' : 'dust', { x: bx, y: g0 + .06, z: bz, n: 1, w: .7 }); } return q;
}
V.parts.push({ name: 'rides', build() { RD.clear(); }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !V.playing) return; const on = new Set(), B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null; if (B && B.cart) { on.add('me'); step('me', B.cart, _gw.px, _gw.py, dt, t); }
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) if (A.ride6 && !A.away) { on.add(k); step(k, A.ride6.kind, A.x, A.y, dt, t); } for (const [k, q] of RD) if (!on.has(k)) { drop(q); RD.delete(k); }
} });
}
