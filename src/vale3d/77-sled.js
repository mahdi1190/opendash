/* ============================================================
   THE SLIDE, drawn: the body lies the way the ground lies, snow,
   dust or leaves fly up behind, and the day's flags stand down
   their hills (the rules: src/app/94-garden-zz-7sled.js).
   ============================================================ */
const TILT = new Map();
/** Lay a sliding body along the slope: pitch by the ground ahead and behind, roll by the ground at each side and the lean of a turn. */
function layDown(a, F, dt) {
  const on = a.s.pose === 'sledge'; let q = TILT.get(a); if (!q) { if (!on) return; TILT.set(a, q = { p: 0, r: 0 }); } const o = a.root, x = o.position.x, y = o.position.z / ZS, w = a.yaw || 0, fx = Math.sin(w), fz = Math.cos(w), e = .42, H = (u, v) => V.stand(x + u, y + v / ZS, 0);
  let p = 0, r = 0; if (on) { if (F && F.air) p = clamp(-F.vs * .07, -.45, .55); else { p = -Math.atan2(H(fx * e, fz * e) - H(-fx * e, -fz * e), e * 2); r = -Math.atan2(H(fz * .22, -fx * .22) - H(-fz * .22, fx * .22), .44) * -.8; } r += F ? F.lean * .2 : 0; } const k = 1 - Math.exp(-dt * (F && F.air ? 4 : 11)); q.p += (clamp(p, -.9, .9) - q.p) * k; q.r += (clamp(r, -.6, .6) - q.r) * k;
  if (!on && Math.abs(q.p) + Math.abs(q.r) < .02) { TILT.delete(a); o.rotation.order = 'XYZ'; return; } o.rotation.order = 'YXZ'; o.rotation.x = q.p; o.rotation.z = q.r;
}
V.parts.push({ name: 'sled', spray: 0, frame(dt, t) {
  if (typeof LV === 'undefined' || typeof gardenSledding !== 'function') return; const F = gardenSledding(), snow = U.uSnow.value > .3; if (LV.me) layDown(LV.me, F, dt); for (const r of LV.friends.values()) layDown(r.a, null, dt); for (const a of TILT.keys()) if (!a.root.parent) TILT.delete(a);
  if ((this.spray -= dt) > 0) return; this.spray = .045; const puff = (a, v, brake, lean) => { const o = a.root.position, w = a.yaw || 0, s = Math.sin(w), c = Math.cos(w), side = (Math.random() < .5 ? -1 : 1) * .1; V.fx(snow ? 'snow' : Math.random() < .35 && _gsSurface(Math.floor(o.x), Math.floor(o.z / ZS)) === 'grass' ? 'leaf' : 'dust', { x: o.x - s * .3 + c * side, y: o.y + .05, z: o.z - c * .3 - s * side, n: brake ? 5 : Math.abs(lean) > .45 ? 4 : 2, up: .3 + v * .09, out: .25, dir: [-s * .5 + c * lean * -1.6, -c * .5 + s * lean * 1.6] }); };
  if (F && !F.air && F.v > 1.6 && LV.me) puff(LV.me, F.v, F.brake, F.lean); for (const r of LV.friends.values()) if (r.a.s.pose === 'sledge' && r.sp > 1.6 && r.a.root.visible) puff(r.a, r.sp, 0, 0);
} });
/* the flags: two hazel sticks, one red, one blue, each cloth blowing its own way; and where to start, a board with an arrow */
const STICK = k => { k.tube([[0, -.15, 0], [.008, .5, .004], [0, 1.02, 0]], .016, '#8a6a42', { seg: 6 }); k.ball(.022, '#d8b26a', { y: 1.03, seg: 7, rows: 5 }); }, CLOTHS = {}, cloth = (s) => { let m = CLOTHS[s]; if (!m) { const k = new BKit('sledcloth' + s); CLOTH(s < 0 ? '#c23a34' : '#3f78a8')(k); m = CLOTHS[s] = V.mesh(k, mats.actor); } return m.clone(); }, CLOTH = c => k => { const rows = []; for (let j = 0; j <= 3; j++) { const r = []; for (let i = 0; i <= 6; i++) { const u = i / 6; r.push([u * .4, (j / 3 - .5) * .26 * (1 - u * .8), Math.sin(u * 5) * .025 * u]); } rows.push(r); } k.grid(rows, c, { cen: () => [0, 0, -1], tex: 8, shade: .1 }); k.grid(rows.map(r => r.slice().reverse().map(p => [p[0], p[1], p[2] - .004])), c, { cen: () => [0, 0, 1], tex: 8, shade: .1 }); };
const BOARD = k => { k.tube([[0, -.15, 0], [.01, .5, 0], [0, .98, 0]], .028, '#7a5a38', { seg: 7 }); k.slab([[-.3, .62], [.16, .62], [.34, .76], [.16, .9], [-.3, .9], [-.24, .76]], .035, '#a9824f', { z: .02, bevel: .008 }); k.slab([[-.18, .74], [.1, .74], [.1, .7], [.2, .76], [.1, .82], [.1, .78], [-.18, .78]], .008, '#7c2f3a', { z: .058, bevel: .001 }); };
V.parts.push({ name: 'sledflags', on: new Map(), frame(dt, t) {
  if (typeof gardenSledRuns !== 'function') return; let L = []; try { L = gardenSledRuns(); } catch (e) { L = []; } const f = U.uFocus.value, seen = new Set(), w = U.uWind.value, blow = Math.atan2(-w.y, w.x || .001);
  for (const R of L) { if (R.done && !(typeof gardenSledding === 'function' && gardenSledding() && gardenSledding().run === R) || Math.hypot(R.x - f.x, R.y * ZS - f.z) > SLED.far + 14) continue; seen.add(R.key); let g = this.on.get(R.key);
    if (!g) { g = new THREE.Group(); g.userData.c = []; const put = (m, x, y, yaw) => { m.position.set(x, V.height(x, y), y * ZS); m.rotation.y = yaw || 0; g.add(m); return m; }; put(V.kitMesh('sledboard', BOARD), R.x - Math.sin(R.h) * .9, R.y + Math.cos(R.h) * .9 / ZS, -R.h); R.at.forEach(([x, y, u], i) => { for (const s of [-1, 1]) { const m = put(V.kitMesh('sledstick', STICK), x - Math.sin(u) * SLED.gate * s, y + Math.cos(u) * SLED.gate * s / ZS), c = cloth(s); c.position.y = .86; m.add(c); g.userData.c.push([c, i, 0, m]); } }); S.actors.add(g); this.on.set(R.key, g); }
    for (const q of g.userData.c) { const gone = gardenSledGate(R, q[1]); q[2] += ((gone ? 1 : 0) - q[2]) * Math.min(1, dt * 7); const n = q[3].position.x * 1.7; q[0].rotation.y = blow + Math.sin(t * 2.3 + n) * .22 + Math.sin(t * 7.1 + n * 2) * .08 + q[2] * 9 * Math.exp(-q[2] * 3); q[0].rotation.z = Math.sin(t * 5 + n) * .06; q[0].scale.setScalar(1 + q[2] * .35); q[3].rotation.z = Math.sin(t * 9 + n) * .02 + q[2] * Math.sin(t * 16) * .06; } }
  for (const [k, g] of this.on) if (!seen.has(k)) { S.actors.remove(g); this.on.delete(k); }
} });
