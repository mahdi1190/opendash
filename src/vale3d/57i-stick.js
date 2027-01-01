/* The stick two pets race for (src/app/94-garden-live-7stick.js): out of the thrower's hand, through the air, in the grass, in the mouth of whichever was first, at the thrower's feet. */
{
const ST = new Map(), P = new THREE.Vector3(), wood = () => { const k = new Kit('stick'); k.tube([[-.13, 0, 0], [-.03, .008, .006], [.06, -.004, -.004], [.14, .006, 0]], [.013, .015, .013, .009], '#8a623c', { seg: 6 }); k.tube([[.04, 0, 0], [.075, .035, .01]], [.007, .004], '#9a7044', { seg: 5 }); return k; };
V.parts.push({ name: 'stick', build() { ST.clear(); }, frame() {
  if (typeof gardenSticks !== 'function') return; const L = gardenSticks(); if (!L.length && !ST.size) return; const seen = new Set();
  for (const s of L) {
    seen.add(s.id); let q = ST.get(s.id); if (!q) { q = { m: V.mesh(wood(), mats.actor || mats.solid), from: null, yaw: 0 }; q.m.raycast = () => {}; S.actors.add(q.m); ST.set(s.id, q); } const m = q.m, t = s.age;
    if (s.pet) { const r = [...LV.pets.values()].find(z => z.P === s.pet && z.a && z.a.root); if (r) { const o = r.a.root, y = o.rotation.y; m.position.set(o.position.x + Math.sin(y) * .24, o.position.y + .2, o.position.z + Math.cos(y) * .24); m.rotation.set(0, y, 0); } else m.position.set(s.pet.x, V.stand(s.pet.x, s.pet.y) + .2, s.pet.y * ZS); m.visible = true; q.from = m.position.clone(); continue; }
    if (s.home) { m.position.set(s.x, V.stand(s.x, s.y) + .02, s.y * ZS); m.rotation.set(0, .6, 0); continue; }
    const A = s.w === (_ow.role === 'guest' ? _glv.w || 0 : 0) ? LV.me : (LV.friends.get(s.w) || {}).a; if (t < .42) { if (A && A.J) { A.J.handR.getWorldPosition(m.position); q.from = m.position.clone(); m.rotation.set(0, 0, -.6); } m.visible = !!A; continue; }
    const k = Math.min(1, (t - .42) / .62), gx = s.x, gz = s.y * ZS, g = V.stand(s.x, s.y) + .02; if (!q.from) q.from = P.set(gx, g + 1, gz).clone(); m.visible = true; m.position.set(lerp(q.from.x, gx, k), lerp(q.from.y, g, k) + Math.sin(k * Math.PI) * 1.1, lerp(q.from.z, gz, k)); m.rotation.set(0, .5 + k * 2, k < 1 ? k * 15 : 0); if (k >= 1 && !q.hit) { q.hit = 1; V.fx('leaf', { x: gx, y: g + .05, z: gz, n: 4, w: .2, up: .6, size: .03 }); V.sfx('place', gx, gz); }
  }
  for (const [id, q] of ST) if (!seen.has(id)) { S.actors.remove(q.m); q.m.geometry.dispose(); ST.delete(id); }
} });
}
