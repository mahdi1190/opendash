/* ============================================================
   TREAD: whoever walks through growing things moves them. Grass,
   flowers and leaves lean away from every pair of feet near you
   (friends, neighbours, pets) and spring back a moment after; a
   bush brushed past shakes, rustles and drops a leaf.
     U.uWalk    up to 8 places (x, foot height, z, how much), read by tread() in 00-core.js
     V.soft(it) a thing that gives way: nobody stands on top of it (84-tops.js)
   By kind, never by place.
   ============================================================ */
{
const SOFT = /^(gorse|bracken|bramble|heather|fern-bank|reeds|reeds-tall|reed-bank|flower-patch|rose-bed)$/, W = U.uWalk.value, trail = [], shook = new Map();
V.soft = (it) => !!it && (it.kind === 'plant' || SOFT.test(it.model || ''));
let near = [], nearAt = -9, last = null;
const others = () => { const f = U.uFocus.value, l = []; for (const [M, k] of [[LV.friends, 1], [LV.folk, 1], [LV.pets, .7], [LV.critters, .5]]) for (const r of M.values()) { const p = r && r.a && r.a.root && r.a.root.visible && r.a.root.position; if (p) { const d = Math.hypot(p.x - f.x, p.z - f.z); if (d < 16) l.push([d, p, k]); } } l.sort((a, b) => a[0] - b[0]); return l.slice(0, 4); };
/** A bush is brushed past: it leans the way they went and trembles still. */
function shake(it, dx, dz, mine) {
  const t = shook.get(it.key) || -9; if (V.t - t < .75 || it.node.userData.b0) return; shook.set(it.key, V.t); if (shook.size > 60) shook.delete(shook.keys().next().value);
  const l = Math.hypot(dx, dz) || 1, b = it.box, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, h = b.max.y - b.min.y, w = (b.max.x - b.min.x) * .4, wide = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), amt = wide > 2.6 ? .035 : .085;
  V.play([{ d: .9, ease: 'lin', on: () => { V.fx(U.uSnow.value > .3 ? 'snow' : 'leaf', { x, y: b.min.y + h * .8, z, n: mine ? 4 : 2, w, h: h * .3, up: .4, size: .035 }); if (mine) V.sfx('rustle', x, z); }, run: k => V.shift(it.node, { tip: [dz / l, -dx / l, -Math.sin(k * 19) * amt * (1 - k) * (1 - k)] }), off: () => { V.shift(it.node); delete it.node.userData.b0; } }], { key: 'brush:' + it.key });
}
function through(p, k, dx, dz) { for (const it of V.world.items.values()) { const b = it.box; if (!b || p.x < b.min.x - .12 || p.x > b.max.x + .12 || p.z < b.min.z - .12 || p.z > b.max.z + .12 || p.y > b.max.y || !SOFT.test(it.model || '')) continue; shake(it, dx, dz, k); } }
V.parts.push({ name: 'tread', frame(dt, t) {
  const me = LV.me && LV.me.root.position; if (!me || V.underground) { for (const w of W) w.w = 0; return; }
  W[0].set(me.x, me.y, me.z, 1);
  // where you have just been stays pressed a moment
  if (!last) last = me.clone(); const step = Math.hypot(me.x - last.x, me.z - last.z); if (step > .42) { if (step < 3) { trail.unshift({ x: last.x, y: last.y, z: last.z, t }); through(me, 1, me.x - last.x, me.z - last.z); } last.copy(me); if (trail.length > 3) trail.pop(); }
  for (let i = 0; i < 3; i++) { const q = trail[i], a = q ? 1 - (t - q.t) / 1.1 : 0; if (a > 0) W[1 + i].set(q.x, q.y, q.z, a * a * .8); else W[1 + i].w = 0; }
  if (t - nearAt > .25) { nearAt = t; const n = others(); for (const q of n) { const was = near.find(o => o[1] === q[1]); q[3] = was ? was[3] : { x: q[1].x, z: q[1].z }; const s = Math.hypot(q[1].x - q[3].x, q[1].z - q[3].z); if (s > .4) { if (s < 3 && q[2] >= .7) through(q[1], 0, q[1].x - q[3].x, q[1].z - q[3].z); q[3] = { x: q[1].x, z: q[1].z }; } } near = n; }
  for (let i = 0; i < 4; i++) { const q = near[i]; if (q) W[4 + i].set(q[1].x, q[1].y, q[1].z, q[2]); else W[4 + i].w = 0; }
} });
}
