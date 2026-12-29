/* ============================================================
   THE FLOCKS, THE LAMB IN THE FOG AND THE HARBOUR'S SEAL, moving. The game (94-garden-zz-9sea-7fells.js, -5isles.js) says where each one is,
   as its flat sprites always did; here the sprites' places are kept, their pictures are not drawn, and real animals (58-beasts.js) stand there.
   A sheep's walk, turn and fright are read from how its place moves, so a friend's screen, the clock's wander and your own footsteps all work.
   One of them, always the same one, watches you.
   ============================================================ */
{
const AN = new Map(), GR = '#6d6a5e';
/* the sprites keep their places, and nothing flat is drawn for them */
{ const f0 = V.standFor; V.standFor = (s) => { if (/^gsf-|^gsi-harbour-seal$/.test(String(s.id || ''))) { const root = new THREE.Group(); return { root, svg: s.svg, h: 0, draw(v) { this.svg = v; }, at() {}, remove() {} }; } return f0(s); }; }
const soon = (o) => { const ms = V.mayTake('flock', 3); if (!ms) return false; const t0 = performance.now(), ok = V.Sheep.ahead(o, ms); V.took(t0); return ok; };
const near = (x, y, r) => Math.abs(x - U.uHead.value.x) < r && Math.abs(y * ZS - U.uHead.value.z) < r;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function put(key, make, ahead) { let q = AN.get(key); if (!q) { if (ahead && !soon(ahead)) return null; const b = make(); if (!b) return null; S.actors.add(b.root); AN.set(key, q = { b, x: null, y: 0, yaw: 0, v: 0, seen: 0, scare: 0 }); } q.seen = V.frame; return q; }
function walk(q, x, y, dt, t, o) {
  if (q.x == null) { q.x = x; q.y = y; q.yaw = (seedOf(o.id) % 63) / 10; } const dx = x - q.x, dy = (y - q.y) * ZS, d = Math.hypot(dx, dy); q.x = x; q.y = y; if (d > 3) q.v = 0; else q.v += ((dt > 0 ? d / dt : 0) - q.v) * (1 - Math.exp(-dt * 9));
  if (q.v > .05 && d > 1e-5) { const w = wrapA(Math.atan2(dx, dy) - q.yaw); q.yaw += w * (1 - Math.exp(-dt * (q.v > 1 ? 11 : 4.5))); }
  const px = U.uHead.value.x - x, pz = U.uHead.value.z - y * ZS, pd = Math.hypot(px, pz), to = wrapA(Math.atan2(px, pz) - q.yaw), stare = o.stare || pd < 3.4; q.scare = pd < 2 && q.v > .6 ? 1 : Math.max(0, q.scare - dt * .7);
  q.b.set({ speed: q.v, graze: !!o.graze && pd > 2.6 && !o.stare && q.scare <= 0, look: stare && Math.abs(to) < 2.2 ? to : 0, shiver: !!o.shiver }); if (q.scare > .98 && !q.cried) { q.cried = 1; V.fx('dust', { x, y: V.stand(x, y) + .05, z: y * ZS, n: 5, up: .5, out: .5 }); } if (!q.scare) q.cried = 0;
  const h = V.stand(x, y); q.b.root.position.set(x, h, y * ZS); q.b.root.rotation.y = q.yaw; const e = .28, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), a = V.stand(x + fx * e, y + fz * e / ZS), c = V.stand(x - fx * e, y - fz * e / ZS); q.pt = lerp(q.pt || 0, clamp(Math.atan2(c - a, e * 2), -.5, .5), 1 - Math.exp(-dt * 8)); q.b.root.rotation.order = 'YXZ'; q.b.root.rotation.x = q.pt; q.b.frame(dt, t);
}
const _at = { x: 0, y: 0 };
function sheep(dt, t) {
  if (typeof _gflk === 'undefined') return; const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), L = _gflk.garden ? _gflk.sheep.concat(_gflk.garden) : _gflk.sheep;
  for (const s of L) { if (!s.spr) continue; const x = s.spr.x, y = s.spr.y; if (!near(x, y, 26)) continue; const G = s === _gflk.garden, id = s.F.id + '|' + s.i, o9 = { seed: id, dark: s.dark, lamb: G, mark: seedOf(s.F.id) % 4, n: s.i + (seedOf(s.F.id) % 2) }, q = put('s:' + id, () => new V.Sheep(o9), o9); if (!q) continue; const p = _gflkSheepAt(s.F, s.i, now, _at); walk(q, x, y, dt, t, { id, graze: p.graze || G, stare: s.i === 1 && !G }); }
  const H = _gflk.hunt; if (H) for (const l of H.lambs) { if (l.spr && near(l.x, l.y, 26)) { const o9 = { seed: 'lamb' + l.n, lamb: true }, q = put('l:' + l.n, () => new V.Sheep(o9), o9); if (q) walk(q, l.x, l.y, dt, t, { id: 'lamb' + l.n, shiver: true, stare: true }); } if (l.rock && near(l.x, l.y, 30)) { const q = put('r:' + l.n, () => { const k = new Kit('lost' + l.n); k.lump(.52, GR, { det: 3, lump: .3, sx: 1.25, sy: .85, y: .22, shade: .4 }); k.lump(.24, '#7d7a6c', { det: 2, lump: .3, x: -.55, z: .12, y: .08 }); k.lump(.2, '#5d6b35', { det: 1, x: .1, y: .6, sx: 1.6, sy: .3, sz: 1.2 }); const root = new THREE.Group(); root.add(V.mesh(k.build(), mats.actor)); return { root, remove() { root.removeFromParent(); } }; }); q.b.root.position.set(l.x + .55, V.stand(l.x + .55, l.y + .12), (l.y - .5) * ZS); } }
  // in your arms: across the chest, legs hanging, looking back the way you came
  const C = _gflk.carry, a = LV.me; if (C && a) { const q = put('held', () => new V.Sheep({ seed: 'lamb' + C.L.n, lamb: true })); a._pose = { pose: 'carry', until: V.t + .15 }; hold(q, a, dt, t); }
  try { if (typeof _gll !== 'undefined' && _gflk.taken.size) for (const [n, w] of _gflk.taken) for (const [k, F] of _gll.actors) if (F.w === w || k === w) { const f = LV.friends.get(k), l = H && H.lambs.find(r => r.n === n); if (f && l && !l.home) { const q = put('held:' + k, () => new V.Sheep({ seed: 'lamb' + n, lamb: true })); f._pose = { pose: 'carry', until: V.t + .15 }; hold(q, f, dt, t); } } } catch (e) { /* alone */ }
}
function hold(q, a, dt, t) { const r = a.root, y = r.rotation.y, tall = a.tall || 1; q.b.set({ held: true, speed: 0, graze: false, look: Math.sin(t * .6) * .7, shiver: false }); q.b.root.rotation.order = 'YXZ'; q.b.root.rotation.set(0, y + Math.PI / 2, 0); q.b.root.position.set(r.position.x + Math.sin(y) * .235, r.position.y + .47 * tall + Math.sin(t * 2.2) * .004, r.position.z + Math.cos(y) * .235); q.b.root.scale.setScalar(.92); q.b.frame(dt, t); }
function seal(dt, t) {
  const s = typeof _gsiSeal !== 'undefined' && _gsiSeal.spr; if (!s || !near(s.x, s.y, 24)) return; const q = put('seal', () => new V.Seal({ c: 3, scar: true, seed: 'harbour' })), up = _gsiSeal.t % 26 < 18 ? 1 : 0, was = q.up; q.up = up; q.k = lerp(q.k == null ? up : q.k, up, 1 - Math.exp(-dt * 2.6)); const w = V.waterY(s.x, s.y), r = q.b.root, z = s.y * ZS;
  const yaw = Math.atan2(U.uHead.value.x - s.x, U.uHead.value.z - z); q.yaw += wrapA(yaw + Math.sin(t * .23) * .8 - q.yaw) * (1 - Math.exp(-dt * .8)); r.rotation.order = 'YXZ'; r.rotation.set(-.95, q.yaw, 0); r.position.set(s.x - Math.sin(q.yaw) * .1, w - .34 - (1 - q.k) * .75 + Math.sin(t * 1.4) * .022, z - Math.cos(q.yaw) * .1); r.visible = q.k > .03;
  q.b.set({ up: -1.6, look: wrapA(yaw - q.yaw), swim: 1 }); q.b.frame(dt, t); if (was != null && was !== up) { V.ring(s.x, z, .22); V.fx('drop', { x: s.x, y: w + .04, z, n: 6, up: .8, out: .5 }); } else if (up && Math.floor(t / 1.7) !== Math.floor((t - dt) / 1.7)) V.ring(s.x, z, .13);
}
V.parts.push({ name: 'flock', build() {}, frame(dt, t) { if (V.underground) { for (const q of AN.values()) q.b.root.visible = false; return; } sheep(dt, t); seal(dt, t); for (const [k, q] of AN) { if (V.frame - q.seen > 2) { q.b.remove(); AN.delete(k); } else if (k !== 'seal') q.b.root.visible = true; } } });
}
