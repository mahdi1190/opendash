/* ============================================================
   THE TWO-MAN SAW, seen (the game of it: src/app/94-garden-zz-8saw.js). The saw hangs between the hands that hold it, so it is never beside them; the strokes go by the garden's own
   clock, so both screens show the same one. A tree that is down stands aside in the wood like one that made room for a house (FOUND.sawn, 57f-found-4build.js): no trunk, no shade, no body.
   What falls is a whole copy of it, over its own foot, away from the saw; then a stump and a stack of logs.
   ============================================================ */
{
const { sin, cos, PI } = Math, HALF = .64, down = new Map(), saws = new Map(), HP = PI / 2; let seen = null, late = 0;
/** One end of a saw. side: 0 or 1; they are half a stroke apart. Both hands on the one handle, the whole body going with it. */
const sawing = (side) => (A, t, a) => { const k = a.sawK == null ? .3 : a.sawK, c = cos(gardenSawPhase(side) * TAU) * k, z = .245 - c * .075; V.reach(A, a, 'R', [-.035, .2, z], -.35); V.reach(A, a, 'L', [.035, .235, z + .01], .35); A.tx = .36 - c * .2; A.hipX = -c * .03; A.hx = -.12 + c * .06; A.ty = (side ? -1 : 1) * .06 * c; A.lLx = -.62 - c * .1; A.sL = .78 + c * .12; A.lRx = .34 - c * .1; A.sR = .22 + (1 - c) * .1; };
V.pose('sawl', { still: 1, ex: 'effort', f: sawing(0) }); V.pose('sawr', { still: 1, ex: 'effort', f: sawing(1) });
const blade = () => { const k = new Kit('saw2'), top = [], low = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; top.push([u * HALF, .03 + .004 * (1 - u * u)]); } const n = 38; for (let i = 0; i <= n; i++) { const u = 1 - i / n * 2; low.push([u * HALF, -.035 - .035 * (1 - u * u) - (i % 2 ? .02 : 0)]); }
  k.group({ rx: HP }, () => k.slab(top.concat(low), .006, '#aab4ba', { bevel: 0 })); for (const s of [-1, 1]) { k.tube([[s * (HALF + .012), -.085, 0], [s * (HALF + .016), .03, 0], [s * (HALF + .012), .14, 0]], .017, '#a06a3c', { seg: 7 }); k.ball(.02, '#c98a4e', { x: s * (HALF + .012), y: .145, seg: 7, rows: 5 }); } return k; };
/** What is left standing: bark round the foot, a pale face with its rings, and the lip where the last of it tore. */
const stump = (r, pale) => { const k = new Kit('sawstump'), b = pale ? '#cfc8ba' : '#6a5240', h = .2; k.tube([[0, -.12, 0], [0, .02, 0], [0, h, 0], [0, h + .002, 0]], [r * 1.5, r * 1.16, r, .01], b, { seg: 12 });   /* (drawn in at the top, or it gets a dome) */ k.cyl(r * .99, r * .99, .012, '#dcb984', { y: h - .004, seg: 14 }); k.cyl(r * .62, r * .62, .006, '#c79f67', { y: h + .006, seg: 12 }); k.cyl(r * .54, r * .54, .006, '#dcb984', { y: h + .009, seg: 12 }); k.cyl(r * .2, r * .2, .006, '#b98d55', { y: h + .012, seg: 9 }); k.slab([[-r * .7, 0], [-r * .4, .05], [-r * .15, .02], [r * .2, .075], [r * .5, .02], [r * .7, 0]], .02, '#e2c492', { y: h, z: -r * .9, bevel: 0 }); return k; };
const siteAt = (x, y) => { let b = null, bd = .7; for (const s of V.forest.sites) { const d = Math.hypot(s.x - x, s.z - y * ZS); if (d < bd && !(s.q && s.q.o && s.q.o.low)) { bd = d; b = s; } } return b; };
/** The stump and the logs where a tree was. */
function leave(q) {
  if (q.left || !down.has(q.id)) return; q.left = true; const s = q.s, r = Math.max(.1, Math.min(.3, q.w * .42)), g = V.height(q.x, q.y), m = V.mesh(stump(r, /birch/.test(s.kind || '')), mats.actor || mats.solid); m.position.set(q.x, g, q.y * ZS); m.rotation.y = Math.atan2(-q.dir[0], -q.dir[1]); m.raycast = () => {}; S.things.add(m); q.stump = m;
}
function stack(q) { if (q.logs || !down.has(q.id)) return; const x = q.x + q.dir[0] * 1.55 + q.dir[1] * .3, y = q.y + q.dir[1] * 1.55 / ZS + q.dir[0] * .3; q.logs = V.streetAdd('log-pile', { x, y: V.height(x, y) - .02, z: y * ZS, v: Math.round(q.x * 7) % 3, ry: Math.atan2(q.dir[0], q.dir[1]) + HP + .2, s: .72, id: 'sawn' + q.id }) || true; }
function aside(q) { const s = q.s; FOUND.sawn.add(s); s.on = false; V.forest.dirty = true; FOUND.clear(); }
function fall(q) {
  const s = q.s, n = new THREE.Group(), near = V.playing && Math.hypot(q.x - U.uFocus.value.x, q.y * ZS - U.uFocus.value.z) < 42; let parts = null; if (near) try { parts = s.set.whole(); } catch (e) { parts = null; }
  if (!parts) { aside(q); leave(q); stack(q); return; }
  for (const p of parts) { const m = new THREE.Mesh(p.geo, p.mat); if (p.depth) m.customDepthMaterial = p.depth; m.castShadow = m.receiveShadow = true; m.raycast = () => {}; m.userData.shared = true; n.add(m); } new THREE.Matrix4().fromArray(s.m).decompose(n.position, n.quaternion, n.scale); S.things.add(n); aside(q); leave(q);
  const X = q.x, Z = q.y * ZS, g = n.position.y, h = s.H + (s.cy - s.y), [dx, dz] = q.dir, T = [dz, -dx], leafy = U.uSnow.value > .35 ? 'snow' : S.season === 'winter' ? null : 'leaf', puff = (x, z, c) => { V.fx('dust', { x, y: V.height(x, z / ZS) + .1, z, n: 7, w: h * .3, size: .16 }); if (leafy) V.fx(leafy, { x, y: V.height(x, z / ZS) + .4, z, n: c, w: h * .45, up: 1.6, out: 1.1 }); }, tip = (a) => V.shift(n, { y: .18 * Math.min(1, a * 2), tip: [T[0], T[1], a] }), flat = Math.atan2(V.height(X + dx * h * .7, (Z + dz * h * .7) / ZS) - g, h * .7), end = PI / 2 - .07 - flat;
  V.play([
    { d: .75, ease: 'lin', on: () => V.sfx('timber', X, Z), run: (k) => tip(k * k * .07 + sin(k * 34) * .006), off: () => V.fx('chip', { x: X, y: g + .3, z: Z, n: 10 }) },
    { d: 1.25, ease: 'in3', run: (k) => tip(.07 + k * (end - .07)), off: () => { V.sfx('thump', X, Z); V.shake(.05, .4); for (const f of [.35, .65, .95]) puff(X + dx * h * f, Z + dz * h * f, 12); } },
    { d: .5, ease: 'lin', run: (k) => tip(end - Math.abs(sin(k * PI * 1.6)) * .06 * (1 - k)) },
    { d: .6, at: '+.9', ease: 'in', on: () => puff(X + dx * 1.5, Z + dz * 1.5, 6), run: (k) => V.shift(n, { y: .18 - k * .5, tip: [T[0], T[1], end], s: 1 - k * .9 }), off: () => stack(q) },
  ], { key: 'sawn:' + q.id, then: () => { S.things.remove(n); stack(q); } });
}
function grown(q) { FOUND.sawn.delete(q.s); if (q.stump) { q.stump.removeFromParent(); q.stump.geometry.dispose(); } if (q.logs && q.logs.drop) q.logs.drop(); FOUND.clear(); }
function felled() {
  const L = gardenSawFelled(); if (L === seen && V.t < late || !V.forest.sites.length) return; seen = L; late = 1e9; const now = new Set(L.map(q => q.id)); for (const [id, q] of down) if (!now.has(id)) { down.delete(id); grown(q); }
  for (const f of L) { if (down.has(f.id)) continue; const s = siteAt(f.x, f.y); if (!s) { late = V.t + 2; continue; } const q = { ...f, s, x: s.x, y: s.z / ZS, w: Math.max(.24, Math.min(.7, (s.q && s.q.T && s.q.T.low) || .4)) }; const T = typeof _sawTree === 'function' ? _sawTree(f.id) : null; if (T) q.w = T.w; down.set(f.id, q); if (f.ago < 4) fall(q); else { aside(q); leave(q); stack(q); } }
}
const P = new THREE.Vector3(), Q = new THREE.Vector3(), mid = (a, out) => { a.J.handR.getWorldPosition(out); a.J.handL.getWorldPosition(Q); return out.add(Q).multiplyScalar(.5); }, A1 = new THREE.Vector3(), B1 = new THREE.Vector3();
function works() {
  const L = gardenSawWork(), have = new Set(); for (const w of L) {
    const ends = []; for (const e of w.ends) { const a = e.me ? LV.me : (LV.friends.get(e.w) || {}).a; if (!a || !a.J) continue; const on = w.pull < 2.1 ? 1 : .3; a.sawK = a.sawK == null ? on : lerp(a.sawK, on, 1 - Math.exp(-V.dt * 5)); if (e.me) { LV.busy = { pose: e.side ? 'sawr' : 'sawl', until: V.t + .3 }; V.face('me', w.x, w.y, .3); } ends.push(a); } if (!ends.length) continue;
    have.add(w.id); let m = saws.get(w.id); if (!m) { m = { m: V.mesh(blade(), mats.actor || mats.solid), due: 0 }; m.m.raycast = () => {}; S.actors.add(m.m); saws.set(w.id, m); }
    mid(ends[0], A1); if (ends[1]) mid(ends[1], B1); else { const y = A1.y; P.set(w.x, y, w.y * ZS).sub(A1).setY(0).normalize(); B1.copy(A1).addScaledVector(P, HALF * 2); } const dx = B1.x - A1.x, dz = B1.z - A1.z, l = Math.hypot(dx, dz) || 1; m.m.position.copy(A1).add(B1).multiplyScalar(.5); m.m.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(B1.y - A1.y, l), 'YXZ'); m.m.scale.x = ends[1] ? clamp(l / (HALF * 2), .8, 1.35) : 1;
    if (w.pull < .5 && m.bite !== (m.bite = Math.round((V.t - w.pull) * 4))) { if (V.t > m.due) { m.due = V.t + .45; V.sfx('saw', w.x, w.y * ZS); for (const s of [-1, 1]) V.fx('chip', { x: w.x + dx / l * s * w.w * .6, y: m.m.position.y, z: w.y * ZS + dz / l * s * w.w * .6, n: 6, size: .018, up: .5, out: .5, c: ['#ecd3a0', '#d9b67a', '#f4e3bd'] }); } }
  }
  for (const [id, m] of saws) if (!have.has(id)) { S.actors.remove(m.m); m.m.geometry.dispose(); saws.delete(id); }
}
V.parts.push({ name: 'two-man saw', build() { down.clear(); saws.clear(); seen = null; late = 0; FOUND.sawn = new Set(); }, frame() { if (!V.forest || typeof gardenSawFelled !== 'function') return; felled(); works(); } });
}
