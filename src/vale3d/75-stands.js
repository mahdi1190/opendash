/* ============================================================
   WHAT THE GAME STILL HANDS OVER AS A DRAWING, stood up as the real thing: callers and travellers as figures, market stalls, gnomes, benches.
     V.standFor(sprite) -> {root, svg, draw, at, remove, frame?}, the same shape as a Card, or null: then it stays a card (small finds, notes, prints)
   A caller is known by its look ({kind, fur, coat, ...}), a set piece by what it is; never by where it stands.
   ============================================================ */
{
const TAU = Math.PI * 2, PI = Math.PI, OAKS = ['#6b4a30', '#7d5a3b', '#5a3d28'];
const own = {
  lantern(k, i) { const c = ['#d8352a', '#f2c43a', '#e8806a', '#f4e4a8'][i % 4]; k.tube([[0, -.1, 0], [.02, .9, 0], [-.01, 1.55, 0]], [.045, .036, .028], OAKS[0], { seg: 7 }); k.tube([[-.01, 1.5, 0], [.12, 1.66, 0], [.3, 1.6, 0]], .018, '#3a3632', { seg: 5 }); k.ball(.14, c, { x: .3, y: 1.38, sy: 1.12, glow: 1, seg: 12, rows: 9 }); for (const y of [1.23, 1.53]) k.cyl(.05, .05, .03, '#2a2622', { x: .3, y, seg: 8 }); k.tube([[.3, 1.22, 0], [.3, 1.08, .01]], .014, c, { seg: 4 }); },
  table(k) { for (const s of [-1, 1]) for (const z of [-.26, .26]) k.box(.07, .56, .07, OAKS[2], { x: s * .5, z, r: .015 }); for (let i = 0; i < 5; i++) k.box(1.24, .05, .135, OAKS[i % 3], { y: .56, z: -.28 + i * .14, r: .012, lite: 1, vary: .1 }); for (let i = 0; i < 6; i++) k.box(.15, .012, .11, ['#eadfc2', '#c9584a', '#7f9aa3'][i % 3], { x: -.42 + i * .16, y: .615 + (i % 2) * .008, z: (i % 3 - 1) * .12, ry: i * .7, r: .004 }); k.lantern({ x: .46, y: .61, z: -.1 }); },
};
/** Bunting from post to post, sagging a little. */
function bunting(k, dx, dz, i) { const L = Math.hypot(dx, dz), n = Math.max(6, Math.round(L / .28)), P = [], C = ['#c8442e', '#e8dcbd', '#d9a92c', '#4a7a86', '#6f8a3a'], ry = -Math.atan2(dz, dx); for (let q = 0; q <= n; q++) { const t = q / n; P.push([dx * t, 1.5 - Math.sin(t * PI) * .3, dz * t]); } k.tube(P, .009, '#d8c9a0', { seg: 4 }); for (let q = 1; q < n; q++) k.group({ x: P[q][0], y: P[q][1], z: P[q][2], ry }, () => k.slab([[-.075, 0], [.075, 0], [.005, -.17]], .012, C[(q + i) % 5], { bevel: 0 })); }
const STALLS = { honey: 6, maps: 7, stones: 8, cakes: 9, stamps: 0, cards: 10 };
/** What set piece a sprite is: [model, options, scale, turn] */
function pieceOf(s) {
  const id = String(s.id || ''), q = s._vk; if (q) { if (q.back) return 'none'; if (q.bunting) { const [a, b] = q.bunting, l = a.x <= b.x ? a : b, r = l === a ? b : a, k = new Kit('bunting' + q.i); bunting(k, r.x - l.x, (r.y - l.y) * ZS, q.i); return { mesh: V.mesh(k), x: l.x + .3, y: l.y }; } const kd = q.q && q.q.kind; if (kd === 'stall') { const G = typeof VALE_STALLS !== 'undefined' && VALE_STALLS[q.q.look]; return ['festival-stall', { v: STALLS[G && G.goods] || 0 }]; } if (kd === 'brazier') return ['brazier', {}]; if (own[kd]) { const k = new Kit(kd + q.i); own[kd](k, q.i); return { mesh: V.mesh(k) }; } return null; }
  if (id === 'tg-gn-out') { const k = new Kit('gnome-plinth'); k.box(.34, .1, .3, '#a8a498', { r: .02 }); return { mesh: V.mesh(k) }; } if (/^tg-gn-/.test(id)) return ['gnome', { v: (s.gnv != null ? s.gnv : seedOf(id)) % 4 }, .62]; if (id === 'wd-bench') return ['bench', {}]; if (id === 'tg-eve') { const k = new Kit('eve'); own.lantern(k, 3); return { mesh: V.mesh(k) }; } if (id === 'gld-cart') return ['haycart', {}, .8]; if (id === 'wd-rug') return ['picnic-blanket', { v: 1 }]; if (id === 'wd-early-gift') return ['crate-gift', {}, .8]; return null;
}
class Stand {
  constructor(s, p) { this.svg = s.svg; this.root = new THREE.Group(); this.h = .8; if (p === 'none') { S.actors.add(this.root); return; } const g = p.mesh || build(p[0], Object.assign({ seed: s.gnv != null ? 'gnome' + s.gnv : s.id /* (one gnome has another name on each page: it is seeded by whose it is) */, id: s.id }, p[1])).g; this.off = p.mesh && p.x != null ? [p.x, p.y] : null; if (p[2]) g.scale.setScalar(p[2]); g.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); this.root.add(g); this.h = clamp(new THREE.Box3().setFromObject(g).max.y, .3, 2); this.root.userData.solid = 'set'; S.actors.add(this.root); }
  draw(svg) { this.svg = svg; }
  at(x, y, lift) { if (this.off) [x, y] = this.off; this.root.position.set(x, V.stand(x, y, 0) + (lift || 0) * LIFT, y * ZS); }
  remove() { S.actors.remove(this.root); this.root.traverse(n => { if (n.geometry && !n.userData.shared) n.geometry.dispose(); }); }
}
/** Somebody who has come by: a body of their own kind, in their own colours. */
class Caller {
  constructor(s, look) { this.svg = s.svg; const sp = V.FOLK && V.FOLK[look.id], c = {}; if (look.fur) c.fur = look.fur; if (look.coat) c.coat = look.coat; if (look.hatc) c.trim = look.hatc; if (look.hat && look.hat !== 'none') c.hat = look.hat; if (look.prop === 'bag') c.prop = 'basket'; this.a = sp ? (sp.make ? sp.make() : new Actor(sp, 'soon')) : new Actor(V.folkSpec(({ stoat: 'otter', weasel: 'otter' })[look.kind] || look.kind || 'fox', c, look.id || s.id), 'soon'); this.root = this.a.root; this.h = 1.1; this.r = {}; }
  draw(svg) { this.svg = svg; }
  at(x, y) { this.p = [x, y]; }
  frame(dt, t) { if (!this.p) return; const [x, y] = this.p, r = motion(this.r, x, y, dt); if (r.sp < .15) { const dx = _gw.px - x, dz = (_gw.py - y) * ZS; if (Math.hypot(dx, dz) < 3.5) r.yaw = Math.atan2(dx, dz); } this.a.set({ x, y, yaw: r.yaw, speed: r.sp, pose: 'idle' }); this.a.frame(dt, t); }
  remove() { this.a.remove(); }
}
V.standFor = (s) => { try { const look = s.look || (s.row && s.row.kind && s.row.fur ? s.row : null); if (look) return new Caller(s, look); const p = pieceOf(s); return p ? new Stand(s, p) : null; } catch (e) { console.warn('[vale3d] ' + s.id, e); return null; } };
}
