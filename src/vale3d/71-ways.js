/* ============================================================
   THE WAYS BETWEEN FLOORS: where each one really stands, so you climb the ladder and not the air beside it.
     V.climbAt(link)  {hole | shaft | door, at, top, out, deep, yaw, secs, go}   asked by the game as you set off (94-garden-world-1map6.js, _m6Body)
       hole   down through a hatch, a well, a flight of steps, a cave mouth: in at `at`, `deep` under it, and the dark does the rest
       shaft  up a ladder, a rope or an outside stair: `at` its foot, `top` its head
       door   the stairs are inside: in at the building's own door, out at the top
   Read off the thing that carries the link's id; a building with stairs of its own by its nearest door on the ground. Nothing by name.
   ============================================================ */
{
const PI = Math.PI, _v = new THREE.Vector3(), HOLE = /hatch|trapdoor|well|steps|grand|mouth|adit|icehouse|lift/;
const linkOf = (id) => typeof gardenLinks === 'function' ? gardenLinks().find(l => l.id === id) : null;
const local = (it, x, z) => { it.node.updateWorldMatrix(true, false); _v.set(x, 0, z).applyMatrix4(it.node.matrixWorld); return [_v.x, _v.z / ZS]; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], (b[1] - a[1]) * ZS);
/** A ladder on the outside of a building's own model: [foot x, z, head x, z]. */
V.OUTSIDE = { 'watch-house': [1.42, .3, 1.2, .3], 'ld-treehouse': [.42, 1.36, .42, 1.2] };
const lidGo = (it) => { const L = (it.parts || []).filter(p => p.use); if (!L.length || !V.play) return; for (const p of L) p.node.traverse(n => { n.matrixAutoUpdate = true; }); const set = e => { for (const p of L) p.use(e, p.node, V.t); }; V.sfx && V.sfx('door', it.x, it.y * ZS); V.play([{ at: 0, d: .4, run: e => set(e) }, { at: 2.2, d: .5, run: e => set(1 - e) }], { key: 'lid:' + it.key }); };
V.climbAt = (l) => {
  const it = W3.items.get('map:' + l.id), K = it ? it.model : l.kind;
  if (it && HOLE.test(K)) { const drop = /hatch|trapdoor|well/.test(K), at = local(it, 0, /steps|grand/.test(K) ? -.3 : /mouth|adit|icehouse/.test(K) ? -.25 : 0); return { hole: 1, at, deep: drop ? 1.5 : /steps|grand/.test(K) ? .75 : 0, yaw: it.node.rotation.y + PI, secs: drop ? 2.3 : 1.7, go: () => lidGo(it) }; }
  if (it) { const o = wayOf({ id: l.id, kind: K, x: it.x, y: it.y }) || {}, H = o.h || 2; if (/stair/.test(K)) { const L = o.len || 2; return { shaft: 1, stair: 1, at: local(it, 0, L / 2), top: local(it, 0, -L / 2), secs: 1.1 + L * .4 }; } return { shaft: 1, at: local(it, 0, /rope/.test(K) ? .16 : .34), top: local(it, 0, /rope/.test(K) ? .08 : .06), yaw: it.node.rotation.y + PI, secs: 1.3 + H * .3 }; }
  if (/zip|ramp|rock/.test(l.kind)) return null;
  let own = null, bd = 4; for (const q of W3.items.values()) { const d = Math.hypot(q.x - l.b.x, (q.y - l.b.y) * ZS); if (d < bd && V.OUTSIDE[q.model || q.id]) { bd = d; own = q; } }
  if (own) { const q = V.OUTSIDE[own.model || own.id], at = local(own, q[0], q[1]), top = local(own, q[2], q[3]); return { shaft: 1, at, top, yaw: faceTo(at, top), secs: 2.4 }; }
  let d = null; bd = 5; for (const k in V.doors) { const q = V.doors[k], e = Math.hypot(q.at[0] - l.a.x, q.at[1] - l.a.y * ZS); if (e < bd && Math.abs(q.y - V.height(l.a.x, l.a.y)) < .8) { bd = e; d = q; } }
  if (!d) return null; const cell = V.verbs.cell, mid = [l.b.x, l.b.y];   // (the stairs inside come out through the floor up there)
  return { door: 1, mid, at: cell(d, -.5), out: cell(d, .6), secs: 3, go: (up) => V.play([{ at: up ? .2 : 1.7, d: 0, on: () => V.openDoor(d) }, { at: up ? 1.35 : 2.9, d: 0, on: () => V.shutDoor(d, {}) }], { key: 'way-door' }) };
};
/** How high and how long the thing that carries a way is built: from the ground it stands on to the floor it goes to. */
const wayOf = V.wayOf = (q) => { if (!/^(ladder|rope-drop|stair)/.test(q.kind)) return null; const l = linkOf(q.id); if (!l || l.b.layer !== 2) return null; const h = gardenGroundTop(l.b.x, l.b.y, 2); if (h == null) return null; const o = { h: Math.max(.6, h - V.height(q.x, q.y)) }; if (/stair/.test(q.kind)) o.len = Math.max(1.2, Math.hypot(l.a.x - l.b.x, (l.a.y - l.b.y) * ZS) - 1); return o; };
/** Ways the map gives no thing for: a ladder against a tower whose own door is out of reach, a rope down a drop. */
V.wayRows = (T) => { const have = new Set(T.rows.map(r => r[5]).filter(Boolean)), out = [], D = GardenIslandLayout.data; for (const l of D.links || gardenLinks()) { if (have.has(l.id) || l.b.layer !== 2) continue; const G = [l.a.x, l.a.y], B = [l.b.x, l.b.y], K = T.kind; let at = null, kind = 'ladder', yaw = faceTo(B, G);
    if (/rope/.test(l.kind)) { const hb = gardenGroundTop(B[0], B[1], 2), ha = V.height(G[0], G[1]); kind = 'rope-drop'; for (let t = .1; t < .95 && !at; t += .05) { const x = lerp(B[0], G[0], t), y = lerp(B[1], G[1], t); if (V.height(x, y) < ha + (hb - ha) * .35 && gardenGroundTop(x, y, 2) == null) at = [x, y]; } if (!at) at = [lerp(B[0], G[0], .5), lerp(B[1], G[1], .5)]; }
    else if (/stair/.test(l.kind)) { const r = T.rows.find(r => T.kinds[r[0]] === 'ld-folly' && Math.hypot(r[1] - B[0], (r[2] - B[1]) * ZS) < 2); if (!r) continue; const P = [r[1], r[2]]; yaw = faceTo(P, G); at = [P[0] + Math.sin(yaw) * 1.24, P[1] + Math.cos(yaw) * 1.24 / ZS]; } else continue;
    out.push({ id: l.id, key: 'map:' + l.id, kind, x: at[0], y: at[1], z: at[1] * ZS, turn: -yaw * 180 / PI, floor: 0, name: l.name, w: 0, v: 0, K: K[kind] || K.ladder, foot: (K[kind] || K.ladder).foot, big: 2 }); } return out; };
/** The steps between the ground and a way over it: flat stones let into the slope, lying where it lies. */
function rockStair(g, l) { const A = [l.a.x, V.height(l.a.x, l.a.y), l.a.y * ZS], B = [l.b.x, gardenGroundTop(l.b.x, l.b.y, 2), l.b.y * ZS], n = Math.max(2, Math.ceil(Math.abs(A[1] - B[1]) / .24), Math.ceil(Math.hypot(A[0] - B[0], A[2] - B[2]) / .42)), k = new Kit(l.id), ry = Math.atan2(B[0] - A[0], B[2] - A[2]); for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(A[0], B[0], t), z = lerp(A[2], B[2], t), y = Math.max(B[1], Math.min(Math.max(A[1], B[1]), V.height(x, z / ZS) + .06)) - (i % 2) * .014; k.box(1.15 + k.R() * .15, .3, .56, ['#8f8676', '#9c9383', '#857c6d'][i % 3], { x, y: y - .29, z, ry: ry + (k.R() - .5) * .12, r: .04, lite: 1, vary: .1 }); } g.add(V.mesh(k)); }
/** The wire of a zip line, hung as your hands go. */
V.wayLines = (g) => { for (const l of gardenLinks()) { if (l.kind === 'rock-step' && l.b.layer === 2) { rockStair(g, l); continue; } if (l.kind !== 'zip-line') continue; const A = [l.a.x, V.height(l.a.x, l.a.y), l.a.y * ZS], B = [l.b.x, gardenGroundTop(l.b.x, l.b.y, 2), l.b.y * ZS], k = new Kit(l.id), P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([lerp(A[0], B[0], t), lerp(A[1], B[1], t) - Math.sin(t * PI) * .5 + 1.5, lerp(A[2], B[2], t)]); }
    const dx = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[2] - A[2]), dz = (B[2] - A[2]) / Math.hypot(B[0] - A[0], B[2] - A[2]), end = [A[0] - dx * .7, A[1] + 1.35, A[2] - dz * .7], up = [B[0] + dx * .6, B[1] + 1.62, B[2] + dz * .6]; const kw = new Kit(l.id + 'w'); kw.tube([end, ...P, up], .014, '#4a4640', { seg: 5 }); g.add(V.mesh(kw, V.mats.wire)); k.tube([[end[0], A[1] - .3, end[2]], [end[0] + .03, A[1] + .8, end[2]], [end[0], A[1] + 1.55, end[2]]], [.1, .085, .075], '#6b5640', { seg: 8 }); k.tube([[up[0], B[1] - .1, up[2]], [up[0], B[1] + 1.8, up[2]]], [.085, .07], '#6b5640', { seg: 8 }); g.add(V.mesh(k)); } };
}
