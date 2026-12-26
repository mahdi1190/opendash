/* ============================================================
   A WET SPONGE through the air (94-garden-wonder-p3folk-d-sponge.js): out of the thrower's hand in a wobbling arc, dripping all the way,
   and then: over the top, against the wood, or flat on a face, where it sticks a moment and slides off.
   ============================================================ */
const sponges = V.sponges = [];
const spongeModel = () => { const k = new Kit('sponge'); k.box(.17, .1, .12, '#e8c45a', { r: .03 }); for (const [x, y, z] of [[-.04, .052, .02], [.03, .052, -.03], [.055, .052, .035], [-.02, .0, .062], [.045, .015, .062]]) k.ball(.014, '#b98f33', { x, y, z }); return V.mesh(k, mats.actor); };
V.sponge = function (from, to, n) {
  if (VB.calm()) { V.fx('drop', { x: to.x, y: V.stand(to.x, to.y) + .9, z: to.y * ZS, n: 6, calm: 1 }); return; }
  const a = from.me ? LV.me : (LV.friends.get(from.w) || {}).a, x0 = from.x, z0 = from.y * ZS, x1 = to.x, z1 = to.y * ZS, d = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / d, uz = (z1 - z0) / d;
  if (a) { const pose = POSES.snowball ? 'snowball' : 'wave'; if (from.me) { V.act(pose, .9); if (V.face) V.face('me', to.x, to.y, .9); } else a._pose = { pose, until: V.t + .9 }; }
  const who = to.id === 'me' ? LV.me : to.w != null && LV.friends.get(to.w) ? LV.friends.get(to.w).a : (LV.folk.get(to.id) || {}).a, over = n === 0, reach = over ? d + 2.6 : d - .16, end = { x: x0 + ux * reach, z: z0 + uz * reach }, node = spongeModel(); node.visible = false; S.actors.add(node);
  const y0 = V.stand(x0, from.y) + 1.05, y1 = over ? V.stand(end.x, end.z / ZS) + .05 : V.stand(to.x, to.y) + (n === 2 ? .9 : .66); sponges.push({ node, t: -.26, T: .22 + reach * .07, x0, z0, y0, x1: end.x, z1: end.z, y1, n, ux, uz, who, hit: false, up: .55 + reach * .07 });
};
V.parts.push({ name: 'sponge', frame(dt) {
  for (let i = sponges.length - 1; i >= 0; i--) {
    const s = sponges[i], N = s.node; s.t += dt; if (s.t < 0) continue; N.visible = true; const q = Math.min(1, s.t / s.T);
    if (q < 1) { N.position.set(lerp(s.x0, s.x1, q), lerp(s.y0, s.y1, q) + Math.sin(q * Math.PI) * s.up, lerp(s.z0, s.z1, q)); N.rotation.set(s.t * 9, s.t * 5, s.t * 7); N.scale.set(1 + Math.sin(s.t * 30) * .1, 1 - Math.sin(s.t * 30) * .1, 1); if (Math.random() < .5) V.fx('drop', { x: N.position.x, y: N.position.y, z: N.position.z, n: 1, up: .1, out: .15 }); continue; }
    if (!s.hit) { s.hit = true; s.h = 0; if (s.who && s.n) s.who.flinch = V.t + .6; V.fx('splash', { x: s.x1, y: s.y1, z: s.z1, n: s.n === 2 ? 22 : 12, up: 1.6, out: 1.1, dir: [-s.ux * .5, -s.uz * .5] }); N.rotation.set(Math.PI / 2, 0, Math.atan2(s.ux, s.uz)); if (s.n === 2 && V.shake) V.shake(.02, .18); }
    s.h += dt; const stick = s.n === 2 ? .75 : s.n === 1 ? .12 : 0, g = Math.max(0, s.h - stick), fall = s.n ? g * g * 3.2 + (s.n === 2 ? Math.min(s.h, stick) * .06 : 0) : 0, floor = V.stand(s.x1, s.z1 / ZS) + .05; N.position.y = Math.max(floor, s.y1 - fall); N.scale.set(1.15, 1.15, s.h < .1 ? .5 : .8); if (s.n === 2 && s.h < stick && Math.random() < .3) V.fx('drop', { x: s.x1, y: s.y1 - .05, z: s.z1, n: 1, up: .05, out: .1 });
    if (s.h > 6) N.scale.multiplyScalar(Math.max(.01, 1 - (s.h - 6) * 2)); if (s.h > 6.5) { S.actors.remove(N); sponges.splice(i, 1); }
  }
} });
