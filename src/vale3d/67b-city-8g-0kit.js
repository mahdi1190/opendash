{
/* ============================================================
   THE ROOM GAMES IN THE ROOMS: the thing you walk up to. C.station(id, row): id is the game's (roomGame, src/app/94-garden-zz-rgames-<name>.js).
     row = { size: [w, d, h], build(G), wall: true (it wants its back to the wall) }     G as for C.gadget (67b-city-6gadget.js): still(fn(k, o)), part(fn(k, o), { x, y, z, ry }), light([...]); build may return { frame(near, 0, dt, t) }, near: 1 while you stand at it
   Origin: the foot, in the middle; it faces +z. Units: 1 = 1.4 m, a person is 1.25, a counter .7. Keep it under 1.0 x .7 on the floor, or the small rooms have no place for it.
   It is put on floor that is left when the room is done (nothing is moved for it and no deal changes), where you can still get to everything (C.unreached) and to it.
   A game without a station of its own gets a little table with a card on it.
   ============================================================ */
const C = V.rooms3, RK = V.RK, IN = V.inside, BK = C.BK, ST = C.STATIONS = C.STATIONS || {};
C.station = (id, row) => { ST[id] = Object.assign({ id, size: [.6, .5, .8] }, row); };
const plain = { id: '', size: [.56, .42, .92], build(G) { G.still((k, o) => { for (const x of [-.22, .22]) for (const z of [-.15, .15]) k.box(.05, .64, .05, o.wood[0], { x, y: 0, z }); k.box(.56, .05, .42, o.wood[1] || o.wood[0], { y: .64, r: .012 }); k.mt = 'paper'; k.box(.24, .3, .012, '#efe3c4', { y: .69, z: -.05, rx: -.16 }); }); } };
const of = (id) => ST[id] || plain;
const boxes = (P) => { const out = []; for (const i of P.items) { const T = C.THINGS[i.t], at = C.place(P, i), sz = T ? T.size : [.3, .3, .3]; if (T && (T.flat || T.hang)) continue; const c = Math.abs(Math.cos(at.ry || 0)), s = Math.abs(Math.sin(at.ry || 0)), [w, d, h] = sz, q = i.s || 1; out.push({ x: at.x, y: at.y || 0, z: at.z + (T && T.wall ? d / 2 : 0), w: (w * c + d * s) / 2 * q, d: (w * s + d * c) / 2 * q, h: h * q }); }
  for (const g of P.gadgets || []) { const G = C.GADGETS[g.id]; if (G) out.push({ x: g.x, y: g.y || 0, z: g.z + (G.at === 'wall' ? G.size[1] / 2 : 0), w: G.size[0] / 2, d: G.size[1] / 2, h: G.size[2] }); } if (P.odd) out.push({ x: P.odd.x, y: P.odd.y, z: P.odd.z, w: P.odd.r + .02 + (P.odd.roam || 0), d: P.odd.r + .02, h: P.odd.h }); return out; };
/** Where it goes: { x, y, z, s (its size as a share), sx, sz (where you stand) }; null when there is no room for it at all. */
function placeStation(P, g) {
  const row = of(g.id), B = boxes(P), W = P.W, floorY = (x, z) => (C.floorY ? C.floorY(P, x, z) : 0), stands = Object.values(P.stands || {}), had = C.unreached ? C.unreached(P).length : 0; let seed = 7; for (const ch of P.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  for (const s of [1, .86, .74, .62]) {
    const [w, d, h] = row.size.map(v => v * s), L = []; if (h > P.H - .05) continue;
    for (let x = -W / 2 + .12 + w / 2; x <= W / 2 - .1 - w / 2; x += .06) for (const z of [BK + d / 2 + .05, -1.55, -1.3, -1.05, -.8, -.55, -.3, -.05, .2]) {
      if (z < BK + d / 2 + .04) continue; const y = floorY(x, z), back = z < BK + d / 2 + .2; if ([[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1]].some(([a, b]) => Math.abs(floorY(x + a * w / 2, z + b * d / 2) - y) > .004)) continue;
      if (B.some(b => Math.abs(b.x - x) < b.w + w / 2 + .03 && Math.abs(b.z - z) < b.d + d / 2 + .02 && b.y < y + h && b.y + b.h > y + .02)) continue; if (back && P.wins.some(q => Math.abs(q.x - x) < (q.w || .8) / 2 + w / 2 && y + h > q.y + .25)) continue;
      if (stands.some(q => Math.abs(q.X - x) < w / 2 + .2 && Math.abs(q.Z - z) < d / 2 + .16) || (P.uses || []).some(q => Math.abs(q.X - x) < w / 2 + .2 && Math.abs(q.Z - z) < d / 2 + .16)) continue; if (x - w / 2 < -W / 2 + 1.15 && Math.abs(z - C.DOORZ) < .72 + d / 2) continue;
      if ((P.ways || []).some(q => (q.wall === 'b' ? Math.abs(q.x - x) < .5 + w / 2 && z < BK + 1.05 + d / 2 : x + w / 2 > W / 2 - 1.0 && Math.abs(q.z - z) < .55 + d / 2))) continue;
      const fz = z + d / 2 + .24; if (B.some(b => b.y < y + .9 && b.y + b.h > y + .06 && Math.abs(b.x - x) < b.w + .12 && Math.abs(b.z - fz) < b.d + .1) || Math.abs(floorY(x, fz) - y) > .1) continue; const hidden = B.some(b => b.z > z + d / 2 && b.y < y + h * .8 && b.y + b.h > y + h * .75 && Math.abs(b.x - x) < b.w + w * .4);
      seed = (seed * 1103515245 + 12345) >>> 0; L.push([x, y, z, (seed >>> 8) % 100 / 100 * .5 + (back ? row.wall ? 1.4 : .7 : row.wall ? -.4 : 0) - (hidden ? 1.6 : 0) - (y + h > .95 && stands.some(q => z > q.Z && Math.abs(q.X - x) < w / 2 + .3) ? 1.2 : 0) - Math.abs(x) / W * .4 - (y > .01 ? .5 : 0)]);   // (not before the face of whoever stands at the counter)
    }
    L.sort((a, b) => b[3] - a[3]);
    for (const [x, y, z] of L.slice(0, 26)) { const p = C.toPx(P, x, z), b = [Math.round(p.x), Math.round(p.y), Math.round(w / 2 * 95 + 16), Math.round(d / 2 * 69 + 9), 1], sx = x, sz = z + d / 2 + .24, q = C.toPx(P, sx, sz); P.blocks.push(b); const bad = C.unreached ? C.unreached(P) : []; if (bad.length <= had && !(Math.abs(q.x - b[0]) < b[2] && Math.abs(q.y - b[1]) < b[3]) && canGet(P, q)) return { id: g.id, x, y, z, s, sx, sz, w, d, h }; P.blocks.pop(); }
  } return null;
}
/** Can you walk from the door to within reach of there? */
function canGet(P, to) {
  const N = 12, x0 = 40, x1 = Math.min(930, Math.round(C.toPx(P, P.W / 2 - .28, 0).x)), y0 = 412, y1 = 584, w = Math.floor((x1 - x0) / N) + 1, h = Math.floor((y1 - y0) / N) + 1, free = (i, j) => { const x = x0 + i * N, y = y0 + j * N; return !P.blocks.some(b => { const a = Math.abs(x - b[0]) / b[2], c = Math.abs(y - b[1]) / b[3]; return b[4] ? a < 1 && c < 1 : a * a + c * c < 1; }); }, sees = new Uint8Array(w * h), Q = [[Math.min(w - 1, Math.round((122 - x0) / N)), Math.min(h - 1, Math.round((540 - y0) / N))]]; sees[Q[0][1] * w + Q[0][0]] = 1;
  while (Q.length) { const [i, j] = Q.pop(); if (Math.hypot(x0 + i * N - to.x, y0 + j * N - to.y) < 34) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= w || v >= h || sees[v * w + u] || !free(u, v)) continue; if (C.canStep) { const p = C.toRoom(P, x0 + i * N, y0 + j * N), q = C.toRoom(P, x0 + u * N, y0 + v * N); if (!C.canStep(P, p.x, p.z, q.x, q.z)) continue; } sees[v * w + u] = 1; Q.push([u, v]); } } return false;
}
const planOf0 = C.planOf;
C.planOf = (spec) => { const P = planOf0(spec); try { const g = !spec.own && typeof roomGameAt === 'function' && roomGameAt(spec.id); if (g) P.station = placeStation(P, g); } catch (e) { console.error('[station]', spec.id, e); } return P; };

/* ---------- made with the room ---------- */
const reach = (x, z) => { const m = IN.people && IN.people.get('me'); return m && Math.hypot(m.x - x, m.z - z) < 1.1 ? 1 : 0; };
const build0 = C.gadgetsBuild, frame0 = C.gadgetsFrame;
C.gadgetsBuild = function* (R) {
  yield* build0(R); const q = R.P.station; if (!q) return; yield; const row = of(q.id), root = new THREE.Group(), o = { wood: R.P.sty.wood, cloth: R.P.sty.cloth, cloth2: R.P.sty.cloth2, china: R.P.sty.china, stone: R.P.sty.stone }; root.position.set(q.x, q.y, q.z); root.scale.setScalar(q.s);
  const G = { R, P: R.P, o, sty: R.P.sty, root, still: (fn) => { const k = new C.Kit(R.P.id + 'rgs' + root.children.length); fn(k, o); root.add(C.mesh(k)); }, part: (fn, at) => { const k = new C.Kit(R.P.id + 'rg' + root.children.length); fn(k, o); const n = new THREE.Group(); n.add(C.mesh(k)); if (at) { n.position.set(at.x || 0, at.y || 0, at.z || 0); n.rotation.y = at.ry || 0; } root.add(n); return n; }, light: (l) => R.lights.push({ c: l[0], i: l[1], p: new THREE.Vector3(l[2], l[3], l[4]).multiplyScalar(q.s).add(root.position), r: l[5], ph: 3 }) };
  let live = null; try { live = row.build(G) || null; } catch (e) { console.error('[station] ' + q.id, e); } R.root.add(root); R.station = { q, root, live }; const p = C.toPx(R.P, q.sx, q.sz); R.hits.rgame = { id: 'rgame', x: p.x, y: Math.max(425, p.y), node: root, box: new THREE.Box3(new THREE.Vector3(q.x - q.w / 2, q.y, q.z - q.d / 2), new THREE.Vector3(q.x + q.w / 2, q.y + q.h, q.z + q.d / 2)) };
};
C.gadgetsFrame = (R, st, dt, t) => { frame0(R, st, dt, t); const e = R.station; if (e && !e.cut) { e.cut = 1; const x0 = e.q.x - e.q.w / 2, x1 = e.q.x + e.q.w / 2; for (const id in R.hits) if (id.startsWith('use:')) { const b = R.hits[id].box, m = (b.min.x + b.max.x) / 2; if (m < x0 && b.max.x > x0) b.max.x = x0; else if (m > x1 && b.min.x < x1) b.min.x = x1; } }   // (a fire's or a window's reach is wide: where it is in front of this, this is what you point at)
  if (e && e.live && e.live.frame && !e.bad) try { e.live.frame(reach(e.q.sx, e.q.sz), 0, dt, t); } catch (err) { e.bad = 1; console.error('[station] ' + e.q.id, err); } };

/* ---------- in the rooms that are not the city's (cellars, hothouses): RG_HIDDEN has the place ---------- */
if (RK && RK.lodge) {
  const lodge0 = RK.lodge, lframe0 = RK.lodgeFrame;
  RK.lodge = (G, D) => {
    lodge0(G, D); const g = typeof roomGameAt === 'function' && roomGameAt(G.id), at = g && RG_HIDDEN[G.id]; if (!at) return; const row = of(g.id), root = new THREE.Group(), py = at[1] - 34, FZ = (y) => -1.9 + 3.68 * (y - D.floor.y0) / (D.floor.y1 - D.floor.y0), o = { wood: ['#7a5232', '#93683f', '#5c3c24'], cloth: '#8a4a3a', cloth2: '#c8a86a', china: '#dfe4e0', stone: '#8d8578' };
    root.position.set(RK.FX(at[0]), G.y(at[0], py), FZ(py)); G.root.add(root); const S = { q: { x: RK.FX(at[0]), z: FZ(at[1]) }, root }, kit = (fn, n) => { const k = new C.Kit(G.id + n); fn(k, o); return C.mesh(k); };
    try { S.live = row.build({ R: null, P: null, o, sty: o, root, still: (fn) => root.add(kit(fn, 'rgs' + root.children.length)), part: (fn, a) => { const n = new THREE.Group(); n.add(kit(fn, 'rg' + root.children.length)); if (a) { n.position.set(a.x || 0, a.y || 0, a.z || 0); n.rotation.y = a.ry || 0; } root.add(n); return n; }, light: () => {} }); } catch (e) { console.error('[station] ' + g.id, e); } G.station = S; G.hit('rgame', root, at[0], at[1], .05); G.lodgers.push('rgame');
  };
  RK.lodgeFrame = (G, dt, t) => { lframe0(G, dt, t); const e = G.station; if (e && e.live && e.live.frame && !e.bad) try { e.live.frame(reach(e.q.x, e.q.z), 0, dt, t); } catch (err) { e.bad = 1; console.error('[station]', err); } };
}
}
