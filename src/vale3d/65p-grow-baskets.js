/* ============================================================
   BASKETS, SEEN (team GROW, Fleetwater 4.0; the rules and who carries what: src/app/94-garden-grow-f9together.js)
     on the ground or on somebody's arm, yours and your friends', with what is really in it lying on top
     from hand to hand, down to the ground and up again it travels; it never blinks from one place to the other
     what you pick with one on your arm flies into it, not into your pocket
     V.GROWDO basketdown, basketup, baskethand, baskettip
   ============================================================ */
{
const { sin, cos, PI, hypot } = Math, SIZE = 1.5, BK = new Map(), BK9 = { f: 0, L: [] } /* (whose they are, looked up every ninth picture) */, W = new THREE.Vector3(), Q = new THREE.Quaternion();
const basket = () => { const m = V.tool('basket'); m.scale.setScalar(SIZE); return m; };
/** What lies in it: up to eleven pieces, of each thing as many as its share, heaped towards the middle. */
function heap(t) {
  const all = t.reduce((a, q) => a + q[1], 0), L = [], g = new THREE.Group(); for (const [item, n] of t) for (let i = 0; i < Math.max(1, Math.min(n, Math.round(n / all * Math.min(11, all)))); i++) L.push(item);
  L.sort((a, b) => (gardenHash(a + L.length) % 7) - (gardenHash(b + L.length) % 7)); L.slice(0, 12).forEach((item, i) => { const o = V.goodOne(item), ring = i < 7 ? 1 : 2, a = i * 2.4, r = ring === 1 ? (i ? .05 : 0) : .026; o.scale.setScalar(.62); o.position.set(cos(a) * r, -.158 + (ring - 1) * .034 + (i % 3) * .006, sin(a) * r * .86); o.rotation.set((i % 3 - 1) * .3, a, (i % 2 ? .25 : -.2)); o.traverse(q => { if (q.isMesh) q.castShadow = false; }); g.add(o); }); return g;
}
const actorOf = (h) => h === 'me' ? LV.me : (LV.friends.get(h) || {}).a || null, handOf = (a) => () => { a.J.handL.getWorldPosition(W); return W; };
const letGo = (q) => { if (q.a && q.a.held && q.a.held.L === q.m) q.a.hold('L', null); q.a = null; q.m.removeFromParent(); };
function set(b, t) {
  let q = BK.get(b.id); if (!q) { const ms = V.mayTake ? V.mayTake('basket', 3) : 3; if (!ms) return; BK.set(b.id, q = { m: basket(), sig: '', a: null, h: null, fly: 0, root: new THREE.Group() }); q.m.userData.basket = 1; }
  q.seen = V.frame; const sig = b.t.map(x => x[0] + '*' + x[1]).join('|'); if (q.sig !== sig) { const ms = V.mayTake ? V.mayTake('basket', 4) : 4; if (ms) { const t0 = performance.now(), n = b.t.reduce((a, x) => a + x[1], 0); if (q.g) q.g.removeFromParent(); q.g = b.t.length ? heap(b.t) : null; if (q.g) q.m.add(q.g); if (q.sig && n > (q.n || 0)) q.bump = t; q.n = n; q.sig = sig; if (V.took) V.took(t0); } }
  const a = b.h === '' ? null : actorOf(b.h); if (b.h !== '' && !a) { if (q.a) letGo(q); q.m.visible = false; q.h = null; return; } q.m.visible = true;
  if (q.h !== b.h) {   /* from where it was to where it goes */
    if (q.h != null) { q.m.getWorldPosition(W); q.from = W.clone(); q.fly = t; } else q.fly = 0; letGo(q); q.h = b.h; q.a = null; S.actors.add(q.root); q.m.position.set(0, 0, 0); q.m.rotation.set(0, 0, 0); q.root.add(q.m);
  }
  const u = q.fly ? Math.min(1, (t - q.fly) / .42) : 1, up = .206 * SIZE;
  if (a) { if (u < 1) { handOf(a)(); q.root.position.lerpVectors(q.from, W, u * u * (3 - 2 * u)); q.root.position.y += sin(u * PI) * .12; } else { q.fly = 0; if (q.a !== a) { q.a = a; q.root.removeFromParent(); if (a.held.L && a.held.L !== q.m) a.hold('L', null); a.hold('L', q.m); } else if (!a.held.L) a.hold('L', q.m); } }
  else { const X = b.x, Z = b.y * ZS, Y = V.stand(b.x, b.y) + up; if (!q.root.parent) S.actors.add(q.root); if (u < 1) { q.root.position.lerpVectors(q.from, W.set(X, Y, Z), u * u * (3 - 2 * u)); q.root.position.y += sin(u * PI) * .1; } else { if (q.fly) { q.fly = 0; V.fx('dust', { x: X, y: Y - up + .03, z: Z, n: 4, w: .25, size: .05 }); } q.root.position.set(X, Y, Z); q.root.rotation.y = (gardenHash(b.id) % 60) / 10; } }
  const k = q.bump ? Math.min(1, (t - q.bump) / .3) : 1; if (q.g) q.g.position.y = k < 1 ? sin(k * PI) * .02 : 0; if (k >= 1) q.bump = 0;
}
/* a crop you pick goes into the basket on your arm */
{ let crop = false; const pocket0 = V.pocket, bag0 = V.toBag; V.pocket = (a) => { a = a || LV.me; return crop && a && a.held && a.held.L && a.held.L.userData.basket ? () => { a.J.handL.getWorldPosition(W); W.y -= .16; return W; } : pocket0(a); }; V.toBag = function (kind) { crop = kind === 'crop'; try { return bag0.apply(this, arguments); } finally { crop = false; } }; }
Object.assign(V.GROWDO, {
  basketdown: (c) => { c.pose('laydown', .6); return []; }, basketup: (c) => { c.pose('laydown', .5); return []; }, baskethand: (c) => { c.pose('reach', .8); return []; },
  baskettip: (c) => { c.pose('laydown', .9); if (!c.id) return []; return [0, 1, 2, 3, 4].map(i => V.fly(V.goodOne(c.id), () => { const h = c.hand('L'); h.y -= .1; return h; }, [c.x + (i - 2) * .22, c.g + .66, c.z - .5], { at: .2 + i * .07, d: .34, arc: .16, spin: 2 })); },
});
V.parts.push({ name: 'baskets', build() { for (const q of BK.values()) { letGo(q); q.root.removeFromParent(); } BK.clear(); },
  frame(dt, t) { if (typeof gcoBaskets !== 'function') return; try { const on = !V.underground, F = U.uHead.value; if (on) for (const b of !V.lean ? gcoBaskets() : BK9.f <= V.frame || BK9.f > V.frame + 9 ? (BK9.f = V.frame + 9, BK9.L = gcoBaskets()) : BK9.L) if (b.h !== '' || hypot(b.x - F.x, b.y * ZS - F.z) < 34) set(b, t); } catch (e) { if (!V.basketErr) { V.basketErr = 1; console.error('[garden baskets]', e); } }
    for (const [k, q] of BK) if (V.frame - q.seen > 2) { letGo(q); q.root.removeFromParent(); BK.delete(k); } } });
}
