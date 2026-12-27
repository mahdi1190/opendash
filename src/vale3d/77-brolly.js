/* ============================================================
   UNDER THE UMBRELLA: the big parrot-headed umbrella you and your
   friends glide on, the warm air over a chimney, and the feathers
   on the wind (the rules: src/app/94-garden-zz-7glide.js).
   ============================================================ */
/** How strong the warm air is at (x, z), g high: 0..1, over anything that smokes. */
V.warmAt = (x, z, g) => {
  let best = 0; for (const it of W3.items.values()) { const s = it.node.userData.smoke; if (!s || Math.abs(it.x - x) > 9 || Math.abs(it.y * ZS - z) > 9) continue; _bw.set(...s).applyMatrix4(it.node.matrixWorld); const h = g - _bw.y, d = Math.hypot(_bw.x - x, _bw.z - z), r = 1.5 + Math.max(0, h) * .1; if (h < -1.4 || h > 7.5 || d > r) continue; best = Math.max(best, (1 - sstep(r * .6, r, d)) * (1 - sstep(4.5, 7.5, h))); } return best;
};
const _bw = new THREE.Vector3(), _bx = new THREE.Vector3(), _bq = new THREE.Quaternion(), BRO = new Map(), BROC = [['#7c2f3a', '#a8494a'], ['#2f5a66', '#4d8288'], ['#6a4a86', '#8f6cab'], ['#9a6a22', '#c79338']];
/** The canopy opens by itself (its own group), so it can bloom, belly and shiver. */
function brolly(n) {
  const [c0, c1] = BROC[n % BROC.length], g = new THREE.Group(), top = new THREE.Group(), H = .92, R = .6, st = new BKit('brolly-stick'), k = new BKit('brolly-top' + n);
  st.tube([[0, -.1, 0], [0, .3, .003], [0, H, 0]], .011, '#4a3626', { seg: 7 }); st.tube([[0, -.09, 0], [0, -.15, .004], [0, -.185, .03], [0, -.17, .06]], [.0125, .015, .017, .019], '#c98a2e', { seg: 9 }); st.ball(.027, '#c98a2e', { y: -.158, z: .07, seg: 10, rows: 8 }); st.cone(.0125, .04, '#8f2f28', { y: -.158, z: .092, rx: 1.75, seg: 7 }); st.lump(.013, '#3f7a4a', { y: -.13, z: .058, sy: 1.5, det: 1, lump: .2 }); for (const s of [-1, 1]) st.ball(.0052, '#1c1614', { x: s * .021, y: -.15, z: .078, seg: 6, rows: 5 });
  const rib = (a, t) => { const r = R * Math.sin(t * 1.3) / Math.sin(1.3), y = -.3 * (1 - Math.cos(t * 1.3)) / (1 - Math.cos(1.3)); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU, rows = []; for (let j = 0; j <= 6; j++) { const t = j / 6, r = []; for (let h = 0; h <= 5; h++) { const u = h / 5, p = rib(lerp(a0, a1, u), t), q = 1 - .1 * Math.sin(u * Math.PI) * t; r.push([p[0] * q, p[1] + Math.sin(u * Math.PI) * .035 * t * t, p[2] * q]); } rows.push(r); }
    k.grid(rows, i % 2 ? c0 : c1, { cen: () => [0, -.6, 0], tex: 8, shade: .14, vary: 0 }); k.tube([rib(a0, 0), rib(a0, .35), rib(a0, .7), rib(a0, 1.02)], .0045, '#3a3530', { seg: 4 }); const e = rib(a0, 1.03); k.ball(.0095, '#c9a24a', { x: e[0], y: e[1], z: e[2], seg: 6, rows: 5 }); const m = rib(a0, .5); k.tube([[0, -.34, 0], [m[0], m[1] - .006, m[2]]], .003, '#3a3530', { seg: 3 }); }
  k.cone(.014, .085, '#c9a24a', { y: 0, seg: 8 }); const a = V.mesh(st, mats.actor), b = V.mesh(k, mats.two || mats.actor); if (!mats.two) { b.material = mats.actor.clone(); b.material.onBeforeCompile = mats.actor.onBeforeCompile; b.material.customProgramCacheKey = mats.actor.customProgramCacheKey; b.material.side = THREE.DoubleSide; } top.position.y = H; top.add(b); g.add(a, top); g.userData.top = top; return g;
}
function brollyFor(a, n, dt, t) {
  let B = BRO.get(a); const on = a.s.pose === 'glide' && a.root.parent; if (!B) { if (!on) return; BRO.set(a, B = { m: brolly(n), k: 0, v: 0, roll: 0 }); } if (on && !B.m.parent) { S.actors.add(B.m); B.k = .02; B.v = 0; }
  B.v += ((on ? 1 : 0) - B.k) * dt * 190 - B.v * dt * 13; B.k = clamp(B.k + B.v * dt, 0, 1.25); if (!on && B.k < .12) { B.m.removeFromParent(); BRO.delete(a); return; }
  a.J.handR.updateWorldMatrix(true, false); _bw.set(0, -.045, .002).applyMatrix4(a.J.handR.matrixWorld); B.m.position.copy(_bw); B.roll = lerp(B.roll, clamp((a.tr || 0) * .16, -.42, .42), 1 - Math.exp(-dt * 6)); B.m.rotation.set(.1 + Math.sin(t * 2.1) * .035, a.yaw || 0, -B.roll * .8 + Math.sin(t * 1.3) * .04, 'YXZ'); B.m.quaternion.premultiply(_bq.setFromAxisAngle(_bx.set(Math.cos(S.cam.yaw), 0, -Math.sin(S.cam.yaw)), -.24));   /* (leant back from the eye, so a face is seen under it) */ const T = B.m.userData.top, o = B.k, w = 1 + Math.sin(t * 9) * .012; T.scale.set((.16 + .84 * o) * w, 2.1 - 1.1 * Math.min(1.1, o), (.16 + .84 * o) * w); B.m.scale.setScalar(a.o.tall || 1);
}
V.parts.push({ name: 'brolly', streak: 0, frame(dt, t) {
  if (typeof LV === 'undefined') return; if (LV.me) brollyFor(LV.me, 0, dt, t); let n = 1; for (const r of LV.friends.values()) brollyFor(r.a, n++, dt, t); for (const [a, B] of BRO) if (!a.root.parent) { B.m.removeFromParent(); BRO.delete(a); }
  const F = typeof gardenGliding === 'function' ? gardenGliding() : null; if (F && (this.streak -= dt) <= 0) { this.streak = F.warm ? .06 : .16; const c = Math.cos(F.h), s = Math.sin(F.h), q = (Math.random() - .5) * 1.6; if (F.warm) V.fx('steam', { x: F.x + q * .6, y: F.g - .5, z: F.y * ZS + (Math.random() - .5), n: 1, vy: 2.4, size: .1, a: .5 }); else V.fx('steam', { x: F.x - c * .3 - s * q, y: F.g + .3 + Math.random() * 1.1, z: F.y * ZS - s * .3 + c * q, n: 1, dir: [-c * 1.4, -s * 1.4], size: .028, life: .5, a: .5 }); }
} });
/* the feathers: gilt at the edges, turning on nothing, each a little lower than the last */
const FEATHER = k => { k.slab([[0, -.02], [.05, .06], [.075, .18], [.05, .3], [.008, .4], [-.03, .3], [-.05, .18], [-.04, .06]], .01, '#f4ecd8', { bevel: .003 }); k.slab([[.02, .24], [.052, .28], [.008, .405], [-.032, .29]], .013, '#d8a83a', { bevel: .003 }); k.tube([[0, -.1, 0], [.004, .1, .009], [.01, .37, .005]], .006, '#b8a27a', { seg: 5 }); };
V.parts.push({ name: 'feathers', on: new Map(), frame(dt, t) {
  if (typeof gardenFeathers !== 'function') return; let L = []; try { L = gardenFeathers(t); } catch (e) { L = []; } const seen = new Set();
  for (const l of L) l.at.forEach(([x, y, h], i) => { const key = l.key + ':' + i; seen.add(key); let m = this.on.get(key); if (!m) { m = V.kitMesh('windfeather', FEATHER); m.scale.setScalar(.01); S.actors.add(m); this.on.set(key, m); } const gone = gardenFeatherGone(l.key, i), s = m.scale.x + ((gone ? .001 : 1.25) - m.scale.x) * Math.min(1, dt * (gone ? 14 : 5)), q = t * 1.3 + i * .9; m.scale.setScalar(s); m.visible = s > .02; m.position.set(x + Math.sin(q) * .05, h - .15 + Math.sin(q * 1.5) * .07, y * ZS); m.rotation.set(.35, q, .5 + Math.sin(q * .8) * .25); if (!gone && Math.random() < dt * .7) V.fx('glint', { x: x + (Math.random() - .5) * .2, y: h + Math.random() * .2, z: y * ZS, n: 1 }); });
  for (const [k, m] of this.on) if (!seen.has(k)) { S.actors.remove(m); this.on.delete(k); }
} });
