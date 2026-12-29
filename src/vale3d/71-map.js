/* ============================================================
   THE MAP'S OWN LIST, drawn. Every row of GardenIslandLayout.data.things (kind, x, y, turn, floor, id, name, size) stands here at the very
   spot your feet meet it; trees are drawn by 30-nature.js, everything else by its model (V.MODELS), only what is near being alive.
   The floors under and over the ground (data.layers) are shaped from the same patches the feet use: caves as rock troughs with
   their roof off, bridges, platforms and galleries by the ways' own models.
     keys: 'prop:' + id for what the game knows by name (data.static), 'map:' + id (or 'pt-' + the row's place in the list) for the rest
     V.stand(x, y, floor)     the height feet stand at: floor 0 the ground (with its bridges and piers), 1 below, 2 overhead; none: yours
   ============================================================ */
V.mapThings = true;
const MAP = V.map6 = { rows: null, on: new Map(), shapes: new Map(), at: null, under: null, over: null, floor: 0 };
const floorNow = () => (typeof gardenLayer === 'function' ? gardenLayer() : 0);
const LONG = /wall$|fence$|rail$/;   // what is laid in lengths, one meeting the next
/** One shape for every thing of the same kind and size (three hands of each); things with moving parts keep their own parts. */
function mapBuild(kind, o) {
  const mine = V.poolBuild && V.poolBuild(kind, o); if (mine) return mine;   // (street things are drawn in pages: 54-street-0pool.js)
  const parts = V.PARTS && V.PARTS[kind], v = seedOf(o.id) % 3, key = kind + '/' + (o.h ? o.h.toFixed(2) + (o.len || 0).toFixed(2) : '') + (o.w ? o.w.toFixed(LONG.test(kind) ? 2 : 1) : '') + '/' + (o.v == null ? '' : o.v) + '/' + v; if (parts) return build(kind, Object.assign({}, o, { seed: kind + v }));
  let q = MAP.shapes.get(key); if (!q) { const k = V.snowTop(V.make(kind, Object.assign({}, o, { seed: kind + v })), kind), m = V.mesh(k); m.userData.shared = true; m.geometry.userData.shared = true; q = { m, smoke: k.smoke, leaves: k.crowns && V.leavesOf(kind + v, k, m) }; MAP.shapes.set(key, q); } const g = new THREE.Group(), n = q.m.clone(); n.userData.shared = true; g.add(n); if (q.leaves) g.userData.leaves = q.leaves.map(m => { const c = m.clone(); c.customDepthMaterial = m.customDepthMaterial; c.userData.shared = true; return c; }); if (q.smoke) g.userData.smoke = q.smoke; return { g, parts: null };
}
/** A shape nothing in the world has worn for a while is let go, and its place in the page with it: it is made again (beside the page) when you come back. Looked at every few seconds. */
function shapesTidy() {
  const worn = new Set(); S.things.traverse(n => { if (n.geometry) worn.add(n.geometry); });
  for (const [key, q] of MAP.shapes) { const g = q.m.geometry; if (worn.has(g)) { q.idle = 0; continue; } if (!q.idle) { q.idle = V.t || .01; continue; } if (V.t - q.idle < 40) continue; MAP.shapes.delete(key); V.pageForget(g); g.userData.last = 1; g.dispose(); }
  V.pagesTidy();
}
/** The boards on legs that lie over a place (data.decks): how high, or null. */
const onBoards = (x, y) => { for (const d of GardenIslandLayout.data.decks || []) if (d.h > V.height(x, y) + .1 && V.inPoly(x, y, d.poly)) return d.h; return null; };
/** Where a thing's foot rests: a small one on the ground under it; a big one on its lowest corner, a little up; a length of wall or fence tilts with the hill. */
function seatOf(q) {
  if (!q.floor && q.K.cat !== 'line' && !/^(water|shore)$/.test(q.K.on) && V.markStep && !(V.street && V.street.K[q.kind] && V.street.K[q.kind].wall)) { const g = V.height(q.x, q.y), h = V.markStep(q.x, q.z, g); if (h != null && h > g + .03) { const a = -(q.turn || 0) * Math.PI / 180, c = Math.cos(a) * .85, s = Math.sin(a) * .85, f = q.foot, on = (u, v) => { const e = V.markStep(q.x + u * c + v * s, q.z - u * s + v * c, h); return e != null && Math.abs(e - h) < .05; }; if (on(f[0], f[2]) && on(f[1], f[2]) && on(f[0], f[3]) && on(f[1], f[3])) return { y: h, rz: 0 }; } }   // (on the floor of the landmark it stands in, not on the ground under that floor; all its feet have to be on it)
  if (q.floor) { const h = gardenGroundTop(q.x, q.y, q.floor); if (h != null) return { y: h, rz: 0 }; } if (/trapdoor|hatch/.test(q.kind)) { const h = V.stand(q.x, q.y, 0); if (h > V.height(q.x, q.y) + .1) return { y: h, rz: 0 }; } /* (let into a porch or a platform, not into the ground under it) */ const a = -(q.turn || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (lx, lz) => V.height(q.x + lx * c + lz * s, q.y + (-lx * s + lz * c) / ZS), f = q.foot, K = q.K;
  if (!/^(water|shore)$/.test(K.on)) { const h = onBoards(q.x, q.y); if (h != null) return { y: h, rz: 0 }; }   // (a jetty, a pier: on its boards, not on the bed of the sea under them)
  if (/^reeds|rush/.test(q.kind)) return { y: Math.max(V.height(q.x, q.y), V.waterY(q.x, q.y) - .22), rz: 0 };   // in the shallows, not on the bed of the deep
  if (K.on === 'water') return { y: Math.max(V.waterY(q.x, q.y), V.height(q.x, q.y)), rz: 0 };
  if (K.cat === 'line') { const w = (q.w || f[1] - f[0]) / 2, l = at(-w, 0), r = at(w, 0); return { y: (l + r) / 2 - .02, rz: Math.atan2(r - l, w * 2) }; }
  let lo = 1e9; for (const x of [f[0], 0, f[1]]) for (const z of [f[2], 0, f[3]]) lo = Math.min(lo, at(x * .92, z * .92));
  if (Math.max(f[1] - f[0], f[3] - f[2]) < 1.3) { const m = at((f[0] + f[1]) / 2, (f[2] + f[3]) / 2); return { y: m - clamp((m - lo) * .7, 0, .16), rz: 0 }; }   // (a small one: no leg in the air on a slope)
  if ((K.h || 1) < 1.5 && f[1] - f[0] > .8) { const w = (f[1] - f[0]) * .46, m = (f[0] + f[1]) / 2, l = Math.min(at(m - w, f[2] * .9), at(m - w, f[3] * .9)), r = Math.min(at(m + w, f[2] * .9), at(m + w, f[3] * .9)), rz = clamp(Math.atan2(r - l, w * 2), -.26, .26), y0 = (h, u) => h - Math.tan(rz) * u, p = y0(l, m - w), t = y0(r, m + w), up = Math.min(at(m, f[2] * .9), at(m, f[3] * .9)), dn = Math.max(at(m, f[2] * .9), at(m, f[3] * .9)); return { y: Math.min(p, t) + Math.min(.12, Math.abs(p - t) * .5 + (dn - up) * .3) + .02, rz: Math.abs(rz) < .01 ? 0 : rz }; }   // (a bench, a table: it leans a little with the hill, and all its feet touch)
  return { y: lo + clamp((at(0, f[3]) - lo) * .5, 0, .3), rz: 0 };
}
function mapRows() {
  const D = GardenIslandLayout.data, T = D.things, own = new Set([...D.static.map(p => p.id), ...(typeof gardenWaysGone === 'function' ? gardenWaysGone() : [])]), out = []; T.rows.forEach((r, i) => { const kind = T.kinds[r[0]], K = T.kind[kind]; if (gardenLooseOnMap(kind)) return; /* (loose: 79-zphys.js draws it) */ if (!K || V.grownKinds && V.grownKinds.has(kind) && !r[4] || K.cat === 'tree' && kind.startsWith('tree-') || own.has(r[5]) || !V.has(kind) && (K.cat === 'site' /* (a place, no thing: the town's wall draws its own gate there) */ || /^tree-/.test(kind))) return; const id = r[5] || 'pt-' + i, x = r[1], y = r[2]; out.push({ id, key: 'map:' + id, kind, x, y, z: y * ZS, turn: r[3] || 0, floor: r[4] || 0, name: r[6] || '', w: r[7] || 0, v: r[8], K, foot: K.foot, big: Math.max(K.foot[1] - K.foot[0], K.h || 1) }); }); if (V.wayRows) out.push(...V.wayRows(T));
  if (typeof gardenMore6 === 'function') for (const r of gardenMore6()) { if (!r.art || !V.has(r.art) || gardenLooseOnMap(r.art) || gardenLooseOnMap(r.kind)) continue; const f = r.foot || [-.5, .5, -.4, .4]; out.push({ id: r.id, key: 'map:' + r.id, kind: r.art, x: r.x, y: r.y, z: r.y * ZS, turn: r.turn || 0, floor: r.layer || 0, name: r.name || '', w: r.w || 0, v: r.v, K: { foot: f, h: r.h || 1, on: r.on6 }, foot: f, big: Math.max(f[1] - f[0], r.h || 1) }); }   // (laid beside the map's own list: assets/garden/vale-*.json, map 6)
  meet(out); return out;
}
/** Lengths of wall and fence that miss each other, or their gatepost, by less than anybody can pass: each is drawn on to where they meet. A ruin keeps its gaps. */
function meet(rows) {
  const L = rows.filter(q => q.K.cat === 'line' && !q.floor && !/ruin/.test(q.kind)).map(q => { const a = -q.turn * Math.PI / 180, w = q.w || q.foot[1] - q.foot[0]; return { q, w, ux: Math.cos(a), uz: -Math.sin(a), grow: [0, 0] }; }), P = rows.filter(q => q.kind === 'gatepost' && !q.floor), MOST = .75;
  const end = (l, d) => [l.q.x + l.ux * d * l.w / 2, l.q.z + l.uz * d * l.w / 2];
  for (const l of L) for (const [i, d] of [[0, -1], [1, 1]]) {
    const [x, z] = end(l, d), ux = l.ux * d, uz = l.uz * d; let best = MOST, by = 0;
    for (const m of L) { if (m === l) continue; const X = m.q.x - x, Z = m.q.z - z; if (Math.hypot(X, Z) > m.w / 2 + 1) continue;
      const s = Math.max(-m.w / 2, Math.min(m.w / 2, -(X * m.ux + Z * m.uz))), nx = X + m.ux * s, nz = Z + m.uz * s, far = Math.hypot(nx, nz); if (far >= best || nx * ux + nz * uz < -.05) continue;   /* (the nearest place of the other one) */
      const D = ux * m.uz - uz * m.ux, t = Math.abs(D) > .17 ? (X * m.uz - Z * m.ux) / D : (nx * ux + nz * uz) / (Math.abs(s) > m.w / 2 - .01 ? 2 : 1) + .03; best = far; by = Math.max(0, Math.min(MOST, t)); }   /* (to where the two lines cross; two in one line go half way each) */
    for (const p of P) { const X = p.x - x, Z = p.z - z, t = X * ux + Z * uz, off = Math.abs(X * uz - Z * ux); if (off < .3 && t > .1 && t < best) { best = t; by = t - .08; } }
    l.grow[i] = by > .02 ? by : 0; }
  for (const l of L) { const [a, b] = l.grow; if (!a && !b) continue; const q = l.q, s = (b - a) / 2; q.w = l.w + a + b; q.x += l.ux * s; q.z += l.uz * s; q.y = q.z / ZS; }
}
const marker = (o) => { const k = new Kit('marker'); k.cyl(.05, .06, .7, '#8a6b4c', { seg: 7 }); k.sign(.5, .3, '#c99a62', { y: .55 }); return { g: new THREE.Group().add(V.mesh(k)), parts: null }; };
/** A house whose roof is walked on is built to that very height (null: its own). */
V.roofOf = (id, base) => { if (!MAP.roofs) { MAP.roofs = new Map(); for (const P of GardenIslandLayout.data.layers[1].patches) for (const p of P.parts) if (p.on && p.kind === 'roof') MAP.roofs.set(p.on, p.h); } const h = MAP.roofs.get(id); return h == null ? undefined : h - base; };
/** One pier of the viaduct: as wide and deep as the box your feet meet, from the ground (or the river's bed) to the underside of the road. */
function pierRow(q) {
  const g = new THREE.Group(), base = V.height(q.x, q.y) - .5, up = (gardenGroundTop(q.x, q.y, 2) || base + 6) - .3, H = Math.max(1, up - base), k = new Kit(q.id), C = ['#a39a8a', '#948b7c', '#b0a795', '#8b8170'], f = q.foot, W = f[1] - f[0], D = f[3] - f[2], rows = Math.round(H / .34), rh = H / rows; k.box(W * .92, H, D * .92, '#6b6351', { lite: 1, vary: 0 });
  for (let j = 0; j < rows; j++) { const t = j / rows, s = 1.04 - .06 * t + (j > rows - 3 ? (j - rows + 3) * .045 : 0), w = W * s, d = D * s, sh = j % 2 ? .5 : 0; for (const [len, off, ry] of [[w, d / 2, 0], [d, w / 2, Math.PI / 2]]) for (const side of [-1, 1]) { const n = Math.max(2, Math.round(len / .52)); for (let i = 0; i < n + (sh ? 1 : 0); i++) { const a = Math.max(0, (i - sh) / n), b = Math.min(1, (i + 1 - sh) / n); if (b - a < .05) continue; const u = ((a + b) / 2 - .5) * len, o = side * (off - .07); k.box((b - a) * len - .014, rh - .014, .16, C[Math.floor(k.R() * 4)], { x: ry ? o : u, z: ry ? u : o, y: j * rh, ry, r: .025, lite: 1, vary: .08, shade: .1 }); } } }
  g.add(V.mesh(k, V.mats.over)); const it = placeItem(q.key, 'prop', q.id, g, q.x, q.y, { sig: 'm', ry: -q.turn * Math.PI / 180, y: base }); it.model = q.kind; it.floor = q.floor; it.name = q.name; g.visible = seen(q.floor);
}
function putRow(q) {
  const has = V.has(q.kind), o = { id: q.id }; if (q.w) { o.w = q.w; o.d = q.foot[3] - q.foot[2]; } if (q.v != null) o.v = q.v; if (q.name && V.streetHas && V.streetHas(q.kind)) o.name = q.name; const way = V.wayOf(q); if (way) Object.assign(o, way); if (q.kind === 'viaduct-arch') return pierRow(q); const b = has ? mapBuild(q.kind, o) : marker(o), at = seatOf(q); if (at.rz) b.g.children[0].rotation.z = at.rz; if (!has) (MAP.missing || (MAP.missing = new Set())).add(q.kind);
  const it = placeItem(q.key, 'prop', q.id, b.g, q.x, q.y, { sig: 'm', ry: -q.turn * Math.PI / 180, parts: b.parts, y: at.y }); it.model = q.kind; it.floor = q.floor; it.name = q.name; b.g.visible = seen(q.floor);
}
/** The light shape of a big thing far off (V.farForm, 91-cam.js). */
function putFar(q, make) { const g = make(q); if (!g) return putRow(q); const it = placeItem(q.key, 'prop', q.id, g, q.x, q.y, { sig: 'far', ry: -q.turn * Math.PI / 180, y: seatOf(q).y }); it.model = q.kind; it.floor = q.floor; it.name = q.name; g.visible = seen(q.floor); }
/* what you can see from the floor you are on: under the ground, only what is under it */
V.seesFloor = (f) => seen(f); const seen = (floor) => (MAP.floor === 1 ? floor === 1 : floor !== 1);
/** What the map stands near you is made (nearest first, a few milliseconds a frame); what is far behind you is let go. */
V.syncMap = function (force) {
  if (!MAP.rows) { MAP.rows = mapRows().filter(q => q.floor !== 1 || !_m6Data().under); MAP.grid = new Map(); for (const q of MAP.rows) { const k = (q.x >> 4) + ',' + (q.y >> 4); (MAP.grid.get(k) || MAP.grid.set(k, []).get(k)).push(q); } } const f = U.uFocus.value, fy = f.z / ZS, d = V.span(), turn = V.turnedBy(MAP.at ? MAP.at.turn : null); if (!force && MAP.at && Math.abs(MAP.at.x - f.x) + Math.abs(MAP.at.z - f.z) < 3 && Math.abs(MAP.at.d - d) < 3 && turn === MAP.at.turn && V.t - MAP.at.t < 4) return; MAP.at = { x: f.x, z: f.z, d, turn, t: V.t };
  const near = 30 + d * 1.1, keep = V.reachKeep(1, near), far = keep + 22, R = Math.ceil((far + 12) / 16), ci = f.x >> 4, cj = fy >> 4;
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) for (const q of MAP.grid.get(i + ',' + j) || []) { const l = Math.hypot(q.x - f.x, q.z - f.z), size = q.big > 2.2 ? 1.75 : q.big > .9 ? 1 : .8, reach = keep * size; const it = W3.items.get(q.key), ff = V.farForms[q.kind], sig = ff && l > V.FAR + (it && it.sig === 'far' ? -4 : 4) ? 'far' : 'm'; if (it ? it.sig !== sig && l < reach : l < near * size && V.near(q.x, q.z) < near * size) wantItem(q.key, sig, q.x, q.y, () => (sig === 'far' ? putFar(q, ff) : putRow(q))); else if (l > reach + 14 && W3.items.has(q.key) && !(V.using && [...V.using.values()].some(u => u.it.key === q.key))) dropItem(q.key); else if (l > reach + 14) QUEUE.delete(q.key); }
  for (const [k, it] of W3.items) if (k.startsWith('map:') && Math.hypot(it.x - f.x, it.y * ZS - f.z) > far * 1.75 + 30) dropItem(k);
};

/* ---------- the floors under and over ---------- */
const lineOf = (l) => { const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], (l[i][1] - l[i - 1][1]) * ZS)); return { s, len: s[s.length - 1], at(d) { let i = 1; while (i < l.length - 1 && s[i] < d) i++; const t = clamp((d - s[i - 1]) / ((s[i] - s[i - 1]) || 1), 0, 1), a = l[i - 1], b = l[i]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) * ZS, lerp(a[2], b[2], t), Math.atan2(-(b[1] - a[1]) * ZS, b[0] - a[0])]; } }; };
/** A deck laid along a line: boards or flags across it, a kerb or rope down each side. */
function deckRun(k, p, stone) { const L1 = lineOf(p.line), w = p.w || 1.4, st = stone ? .5 : .24, n = Math.ceil(L1.len / st), cols = stone ? ['#a39a8a', '#948b7c', '#b0a795'] : ['#8f7452', '#7d6446', '#9d8160']; for (let i = 0; i < n; i++) { const [x, z, y, a] = L1.at((i + .5) * L1.len / n); k.box(L1.len / n * .97, stone ? .22 : .06, w * (stone ? 1.06 : 1 + (k.R() - .5) * .08), cols[Math.floor(k.R() * 3)], { x, z, y: y - (stone ? .22 : .06), ry: a, lite: 1, r: .02, vary: .08 }); if (stone) for (const s of [-1, 1]) { const o = w * .53 + .06; k.box(L1.len / n * .96, .34 + k.R() * .06, .2, cols[Math.floor(k.R() * 3)], { x: x + Math.sin(a) * o * s, z: z + Math.cos(a) * o * s, y: y - .1, ry: a, lite: 1, r: .04, vary: .1 }); } } return L1; }
/** The stone arches between the viaduct's piers: deep where they spring from a pier, thin at the crown. */
function archesUnder(k, p, L1) { const T = GardenIslandLayout.data.things, at = []; for (const r of T.rows) if (T.kinds[r[0]] === 'viaduct-arch') { let b = 0, bd = 1e9; for (let d = 0; d < L1.len; d += .25) { const [x, z] = L1.at(d), e = Math.hypot(x - r[1], z - r[2] * ZS); if (e < bd) { bd = e; b = d; } } if (bd < 1.5) at.push(b); } at.push(-.9, L1.len + .9); at.sort((a, b) => a - b); const n = Math.ceil(L1.len / .42), C = ['#8f8676', '#9c9383', '#857c6d']; for (let i = 0; i < n; i++) { const d = (i + .5) * L1.len / n, [x, z, y, a] = L1.at(d); let lo = -9, hi = 1e9; for (const q of at) { if (q <= d) lo = q; else if (q < hi) hi = q; } const s = Math.min(d - lo, hi - d) - .7, half = Math.min(4.2, Math.max(.6, (hi - lo) / 2 - .7)), t = clamp(s / half, 0, 1), dep = .3 + Math.min(2.1, half * .62) * (1 - Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)))); k.box(L1.len / n + .01, dep, (p.w || 1.6) * .9, C[Math.floor(k.R() * 3)], { x, z, y: y - .2 - dep, ry: a, lite: 1, vary: .05, r: .01 }); } }
/** A bridge or a run of boards from one end to the other. */
function board(add, p, id) { const kind = p.kind, a = p.line[0], b = p.line[p.line.length - 1], dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, len = Math.hypot(dx, dz), q = build(kind, { w: len, len, d: p.w || 1.2, seed: id + a[0], id }), pg = new THREE.Group(); q.g.rotation.z = Math.atan2(b[2] - a[2], len); pg.add(q.g); add(pg, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 * ZS, (a[2] + b[2]) / 2, Math.atan2(-dz, dx)); }
function overFloors() {
  const all = new THREE.Group(); let n0 = 0;
  for (const P of gardenHighParts()) for (const p of P.parts) { const kind = p.kind || P.look, at = p.at || p.box || p.line && p.line[p.line.length >> 1]; if (!at || p.bare) continue; V.wantItem('over:' + n0++, 1, at[0], at[1], () => { const g = overPart(P, p, kind); settle(g); all.add(g); }); }
  if (V.wayLines) V.wayLines(all); settle(all); return all;
}
const settle = (g) => g.traverse(n => { n.matrixAutoUpdate = false; if (n.isMesh && n.material === V.mats.solid) n.material = V.mats.over; });
/** One of them, made when it is its turn (nearest first, like everything that stands on the map). */
function overPart(P, p, kind) {
  const g = new THREE.Group(), add = (node, x, z, y, ry) => { node.position.set(x, y, z); node.rotation.y = ry || 0; node.updateMatrixWorld(true); g.add(node); };
  for (let once = 1; once; once = 0) {
    if (p.on && (kind === 'roof' || /lighthouse|tower|watch-house/.test(p.on))) continue;   // the roof is the house's own
    if (kind === 'platform') { const h = p.h - V.height(p.at[0], p.at[1]); add(build('platform', { w: p.rx * 2, d: p.ry * 2 * ZS, seed: P.id + p.at[0], id: P.id }).g, p.at[0], p.at[1] * ZS, p.h, 0); const k = new Kit('trunk' + p.at[0]); k.tube([[0, -h - .2, 0], [.08, -h * .5, .05], [0, 0, 0], [-.05, 1.9, .06]], [.62, .46, .42, .34], '#6b5640', { seg: 10, shade: .3 }); add(V.mesh(k), p.at[0], p.at[1] * ZS, p.h, 0); continue; }
    if (kind === 'rope-bridge') { board(add, p, P.id); continue; }
    const k = new Kit(P.id + kind); if (p.line) { const L1 = deckRun(k, p, kind === 'viaduct' || kind === 'ledge'); if (kind === 'viaduct') archesUnder(k, p, L1); } else if (p.box) { const [x, y, w, d, t] = p.box; k.group({ x, z: y * ZS, y: p.h, ry: -(t || 0) * Math.PI / 180 }, () => { const n = Math.max(2, Math.round(w / .24)); for (let i = 0; i < n; i++) k.box(w / n * .97, .06, d, ['#8f7452', '#7d6446', '#9d8160'][i % 3], { x: -w / 2 + (i + .5) * w / n, y: -.06, lite: 1, r: .015, vary: .08 }); }); } if (k.P.length) { const m = V.mesh(k); m.updateMatrixWorld(true); g.add(m); }
  } return g;
}
/** The floor under the ground, made a little at a time from a few seconds after you arrive, so going down is only a step. */
function digDown(ms) { if (MAP.dug) return; if (ms) { ms = V.mayTake('under', ms); if (!ms) return; } if (!MAP.dig) { MAP.under = new THREE.Group(); MAP.under.visible = false; MAP.dig = underFloor(MAP.under); } const t0 = performance.now(); while (performance.now() - t0 < ms) if (MAP.dig.next().value === 'idle') break; if (ms) V.took(t0); }
/** What a floor is lit and drawn as: under the ground the sky goes, and only your light and the lamps are left. */
function floorTo(f) { MAP.floor = f; const under = f === 1; if (under) { digDown(0); V.under.root = MAP.under; V.under.need(); } else if (MAP.under) V.under.leave(); if (MAP.under) { MAP.under.visible = under; if (under) S.scene.add(MAP.under); else MAP.under.removeFromParent(); } if (MAP.over) MAP.over.visible = !under; S.land.visible = !under; for (const it of W3.items.values()) it.node.visible = seen(it.floor || 0); for (const n of S.things.children) if (n.isInstancedMesh) n.userData.up = !under; V.underground = under; aboveOut(under); }
/** What belongs to nobody's list (signs, beds of flowers, birds) is out of sight as well while you are under the ground, and back when you come up. */
const ABOVE = new Set(); let aboveT = 0; function aboveOut(under) { if (!under) { for (const n of ABOVE) n.visible = true; ABOVE.clear(); return; } aboveT = V.t + .4; const f = U.uFocus.value, here = (p) => Math.abs(p.x - f.x) + Math.abs(p.z - f.z) < 8 && Math.abs(p.y - f.y) < 2, mine = new Set(); for (const it of W3.items.values()) mine.add(it.node); for (const n of S.things.children) if (n.visible && !n.isCell && !n.isInstancedMesh && !mine.has(n) && !here(n.position)) { n.visible = false; ABOVE.add(n); } }
/** Going under the ground or coming up out of it: the light goes for a moment as your head passes the edge. */
let dark = null;
function dip() { const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null, o = B && B.t != null && (B.from === 1 || B.to === 1) ? 1 - clamp((Math.abs(B.t - .5) - .03) / .17, 0, 1) : 0; if (!o && !dark) return; if (!dark || !dark.isConnected) { const at = S.r.domElement.parentNode; if (!at) return; dark = document.createElement('div'); dark.setAttribute('aria-hidden', 'true'); dark.style.cssText = 'position:absolute;inset:0;background:#07070c;pointer-events:none;opacity:0;z-index:1'; at.appendChild(dark); } const v = o.toFixed(2); if (dark.dataset.o !== v) { dark.dataset.o = v; dark.style.opacity = v; dark.style.display = o ? '' : 'none'; } }
V.parts.push({ name: 'map', build() { MAP.rows = null; MAP.at = null; MAP.tidyT = 0; MAP.floor = 0; MAP.under = null; MAP.dig = null; V.under.gone(); MAP.dug = false; MAP.over = overFloors(); S.scene.add(MAP.over); V.underground = false; }, frame() {
  if (!V.playing) return; if (!MAP.dug && V.frame > 240) digDown(1.5); const f = floorNow(); if (f !== MAP.floor) floorTo(f); V.syncMap(); if (V.t > (MAP.tidyT || 0)) { MAP.tidyT = V.t + 7; shapesTidy(); } dip(); if (MAP.floor === 1) { if (V.t > aboveT) aboveOut(true); for (const n of S.things.children) if (n.isInstancedMesh) n.visible = false; belowFrame(); }
} });
/* ---------- the height feet stand at ---------- */
const stand0 = (x, y) => { let h = V.height(x, y); for (const d of V.decksAt(x, y)) if (x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h) h = Math.max(h, d.top(x, y)); if (V.iceAt(x, y)) h = Math.max(h, V.waterY(x, y) + .012); return h; };
/** The height of somebody part way through a way between floors. */
const wayFloor = V.wayFloor = (B, x, y) => { const a = V.stand(B.a.x, B.a.y, B.from), b = V.stand(B.b.x, B.b.y, B.to); if (B.body) { const o = B.from ? a : b, h = B.body; return (h.u >= 1 ? o : lerp(stand0(x, y), o, h.u)) + h.s; } return lerp(a, b, B.q) + (B.zip ? -Math.sin(B.q * Math.PI) * .5 : 0); };
V.stand = (x, y, floor) => {
  if (floor == null) { const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null; if (B && Math.hypot(x - _gw.px, y - _gw.py) < .05) return B.cart ? V.rideFloor(x, y, B.cart) : wayFloor(B, x, y); floor = Math.hypot(x - _gw.px, y - _gw.py) < 1.5 ? floorNow() : 0; }
  if (floor) { const h = gardenGroundTop(x, y, floor); if (h != null) return h; } return stand0(x, y);
};
/* What you SEE underfoot lies here and there higher or lower than what the feet are told: a doorstep, the coping of a low wall, a plinth. The drawn body stands on what is drawn, the same for
   everybody (assets/garden/tread-v7.json, made by tools/make-tread-v7.mjs from the models themselves, every eighth of a step); what stops you, and how high the game thinks you are, stays as it is. */
const TREAD = { at: null, by: null, n: 0, m: 0, w: 0 };
async function treadIn() {
  const D = window.GardenTread7; if (!D || TREAD.at) return; const a = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(D.lift), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const w = D.n + 15 >> 4, h = D.m + 15 >> 4, at = new Uint16Array(w * h), by = [new Uint8Array(256)]; for (let j = 0, k = 0; j < D.m; j++) for (let i = 0; i < D.n; i++, k++) { if (!a[k]) continue; const b = (j >> 4) * w + (i >> 4); if (!at[b]) { at[b] = by.length; by.push(new Uint8Array(256)); } by[at[b]][(j & 15) << 4 | i & 15] = a[k]; }
  TREAD.by = by; TREAD.n = D.n; TREAD.m = D.m; TREAD.w = w; TREAD.at = at; V.tread.on = true;
}
/** On a flight of steps the deck is each step as it is drawn: the list, an eighth of a step to a cell, would only blur its edges. */
let flights = null, flightsN = -1; const flightAt = (x, y, g) => { if (flightsN !== V.decks.length) { flightsN = V.decks.length; flights = new Map(); for (const d of V.decks) if (d.exact) for (let i = Math.floor(d.x / 8); i <= Math.floor((d.x + d.w) / 8); i++) for (let j = Math.floor(d.y / 8); j <= Math.floor((d.y + d.h) / 8); j++) { const k = i * 4096 + j; flights.has(k) ? flights.get(k).push(d) : flights.set(k, [d]); } } const L = flights.get(Math.floor(x / 8) * 4096 + Math.floor(y / 8)); if (L) for (const d of L) if (x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h && Math.abs(d.top(x, y) - g) < .002) return d; return null; }, stepped = (x, y, g) => !!flightAt(x, y, g);
/** The line of the flight under a body at height g, or null: whoever walks up it is carried along that line, and only their feet take the steps. */
V.flightLine = (x, y, g) => { const d = flightAt(x, y, g); return d ? d.line(x, y) : null; };
/** Where to draw somebody at a cell point: g is the height it is told (null: the ground there); up, how far it is off the ground already (a leap, a seat: then it stays as told). */
V.tread = (x, y, g, up) => {
  if (g == null) g = V.stand(x, y); if (!TREAD.at || up > .02) return g; const i = Math.round(x * 8), j = Math.round(y * ZS * 8); if (!(i >= 0 && j >= 0 && i < TREAD.n && j < TREAD.m)) return g;
  const v = TREAD.by[TREAD.at[(j >> 4) * TREAD.w + (i >> 4)]][(j & 15) << 4 | i & 15]; if (!v || Math.abs(g - stand0(x, y)) > .12 || stepped(x, y, g)) return g; return v === 255 ? V.height(x, y) : g + (v - 1) / 253 * 1.2 - .9;
};
treadIn().catch(e => console.error('[garden 3D] the tread', e));
/** The height of your own floor here, for the camera and for what is written over a spot; and what a pointer meets (the floor, else the ground under it; below, the dark at your feet's level). */
let lastTop = 0;
const wetTop = (x, y) => { const h = stand0(x, y); return typeof _ghtWet === 'function' && _ghtWet(x, y) ? Math.max(h, V.waterY(x, y)) : h; };   // (over water: its face, not its bed)
V.top = (x, y) => { const f = floorNow(); if (!f) return wetTop(x, y); const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null; if (B) return B.m && B.m.cage && B.body ? B.body.u ? V.stand(B.m.mid[0], B.m.mid[1], 1) : stand0(_gw.px, _gw.py) : V.stand(_gw.px, _gw.py); /* (a lift goes down; the eye stays with the shaft) */ const h = gardenGroundTop(x, y, f); if (h != null) return (lastTop = h); return f === 1 ? lastTop : wetTop(x, y); };
V.surf = (x, y) => { const f = floorNow(); if (f) { const h = gardenGroundTop(x, y, f); if (h != null) return h; if (f === 1) return lastTop; } return Math.max(V.height(x, y), V.waterY(x, y)); };
/** Which floor a friend or a pet is on, for its height (null: the ground). */
V.groundFor = (A) => { const l = typeof gardenLayerOf === 'function' ? gardenLayerOf(A) : 0; return V.stand(A.x, A.y, l); };

/* ---------- stand-ins: a kind of the map that has no model of its own yet looks like its nearest cousin (never a gap); a real model always wins ---------- */
{
const AS = { 'post-office': ['cottage-tall'], 'old-post-house': ['cottage-long'], 'low-row': ['cottage-low'], 'eel-house': ['net-loft'], 'salt-hut': ['boat-shed'], 'potting-shed-big': ['potting-shed', 1.55], 'dovecote-tower': ['dovecote', 1.9], 'long-bench': ['bench', 1.25], 'mossy-bench': ['stone-bench'], 'stone-seat': ['ld-seat'], 'crate-stack': ['harbour-pots'], 'reeds-tall': ['reeds', 1.35], 'rock-small': ['boulder', .55], 'small-stone': ['boulder', .35], 'cairn-small': ['way-cairn', .7], stump: ['ld-stump', .8], urn: ['stone-urn'], statue: ['ld-statue', .85], 'yew-topiary': ['topiary-peacock'], 'yew-hedge': ['hedge'], 'mill-bell': ['bell'], hatch: ['trapdoor'], 'lamp-19': ['street-lamp'], 'lane-gate': ['kissing-gate'], 'no-need-sign': ['sign'], 'overfell-post': ['finger-post'], 'bellmans-step': ['rock-step'], 'corn-stook': ['rw-orn-sheaf'], 'ruin-wall': ['dry-wall'], 'cloche-row': ['cold-frame'], 'shell-heap': ['dc-shell-pile'] };
V.likeOf = (id) => AS[id] && AS[id][0];
/** What stands in for another has its door and its moving parts as well: without them there was a hole where the door is. */
function standIn(id, as, s) { const d = V.DOORS[as], p = V.PARTS[as]; if (d && !V.DOORS[id]) V.DOORS[id] = s === 1 ? d : { x: d.x * s, z: d.z * s, y: (d.y || 0) * s, w: d.w * s, h: d.h * s }; if (p && !V.PARTS[id]) V.PARTS[id] = s === 1 ? p : (o) => p(o).map(q => { const g = new THREE.Group(), at = q.at || [0, 0, 0]; g.add(q.mesh); g.scale.setScalar(s); return Object.assign({}, q, { mesh: g, at: at.map(v => v * s), use: undefined, frame: undefined }); }); }
for (const id in AS) if (!V.has(id)) { const [as, s] = AS[id]; if (V.has(as)) V.model(id, (k, o) => { const f = V.MODELS[as]; if (typeof s === 'number') k.group({ s }, () => f(k, o)); else f(k, o); }); standIn(id, as, typeof s === 'number' ? s : 1); }
const own = (id, fn) => { if (!V.has(id)) V.model(id, fn); }, pick = (k, a) => a[Math.floor(k.R() * a.length) % a.length];
/** A low wild bush: a dark heart, a coat of real leaves over it, and flowers in clusters where the light falls. w, d, h: its size; leaf, bloom: [deep, light, autumn]; o.fl: how thick with flowers, o.size: how big one is. */
const LEAFY = new Map(), shrub = (id, w, d, h, leaf, bloom, o) => {
  if (V.has(id)) return; o = o || {}; const R = rng('shrub' + id), B = [], n = Math.max(3, Math.round(w * d * 4.2)); for (let i = 0; i < n; i++) { const a = i * 2.4 + R() * .5, q = Math.sqrt((i + .3) / n), r = h * (.52 - q * .14) * (.9 + R() * .25); B.push([Math.cos(a) * q * (w / 2 - r * .7), h * (.52 - q * .2), Math.sin(a) * q * (d / 2 - r * .7), Math.max(.13, r)]); }
  V.model(id, (k) => { for (const [x, y, z, r] of B) k.lump(r * .74, leaf[0], { det: 1, lump: .3, x, y, z, sy: .9, vary: .08, shade: .5 }); });
  V.PARTS[id] = () => { let q = LEAFY.get(id); if (!q) {
    const coat = leafMat(V.leafTex(o.leaf || 'round'), { deep: leaf[0], light: leaf[1], fall: leaf[2], fall2: leaf[3], ever: 1, sway: .5 }), heads = bloom.map((c) => leafMat(V.leafTex('round'), { deep: c[0], light: c[1], ever: 1, sway: .5 })); q = [[V.crownGeo(B, o.per || 520, o.card || .1, id), coat]]; bloom.forEach((c, i) => { const F = B.filter((b, j) => bloom.length === 1 || j % bloom.length === i).map(b => [b[0], b[1] + .02, b[2], b[3] * 1.12]); if (F.length) q.push([V.crownGeo(F, (o.fl || 150) * (bloom.length > 1 ? 1.4 : 1), o.size || .045, id + 'f' + i), heads[i]]); }); LEAFY.set(id, q); }
    return q.map(([g, m]) => { const n2 = new THREE.Mesh(g, m.mat); n2.customDepthMaterial = m.depth; n2.castShadow = n2.receiveShadow = true; n2.userData.shared = true; return { mesh: n2, at: [0, 0, 0] }; }); };
};
shrub('heather', 1.8, 1.4, .46, ['#3c4a2c', '#74834a', '#7a6a40', '#6b5a3a'], [['#6d3f86', '#c08ad4']], { leaf: 'needle', card: .09, fl: 420, size: .05 }); shrub('gorse', 1.2, .9, .95, ['#24401f', '#5d7d38', '#4f6a30', '#45602c'], [['#c98a12', '#ffd84a']], { leaf: 'needle', card: .12, fl: 190, size: .048 }); shrub('bramble', 1.6, 1, .85, ['#2f4a2a', '#6f8a44', '#a8542e', '#7c3a34'], [['#2a1a34', '#5a3450']], { fl: 60, size: .034 }); shrub('flower-patch', 1.6, 1.2, .36, ['#35612c', '#7fae4c', '#8a9a44', '#7c8a3c'], [['#b8304a', '#ff7a8c'], ['#d99a18', '#ffe06a'], ['#cfc4b0', '#ffffff'], ['#5c4ab8', '#a99cf4']], { card: .08, fl: 150, size: .055 }); shrub('rose-bed', 2, .8, .66, ['#28502a', '#5f9048', '#8a7a3c', '#7c6a34'], [['#8c1c34', '#ea5a70'], ['#c96a80', '#ffc4d0'], ['#d8c4a8', '#fff4e4']], { fl: 74, size: .075 });
/** Fronds that arch out of one heart. */
const fronds = (w, h, cols, hearts) => (k) => { for (let c = 0; c < hearts; c++) { const cx = (c / Math.max(1, hearts - 1) - .5) * w * .6, cz = (k.R() - .5) * .4; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + k.R() * .5, l = h * (.9 + k.R() * .5), C = Math.cos(a), S1 = Math.sin(a), rows = []; for (let j = 0; j <= 4; j++) { const t = j / 4, r = l * t, y = l * (1.25 * t - .95 * t * t), q = l * .15 * Math.sin(Math.PI * Math.min(1, t * .85 + .15)); rows.push([[cx + C * r - S1 * q, y - q * .4, cz + S1 * r + C * q], [cx + C * r, y, cz + S1 * r], [cx + C * r + S1 * q, y - q * .4, cz + S1 * r - C * q]]); } k.sheet(rows, pick(k, cols), { shade: .4 }); } } };
own('fern-bank', fronds(1.6, .55, ['#4f7434', '#64893e', '#7a9c48'], 3)); own('bracken', fronds(1.6, .65, ['#7c7a36', '#9a7a34', '#6c7f3a'], 3));
own('fallen-log', (k) => { k.tube([[-1.05, .22, 0], [-.3, .24, .04], [.5, .22, -.03], [1.05, .2, .02]], [.24, .25, .22, .19], '#6f5841', { seg: 10, shade: .35, vary: .06 }); for (const s of [-1, 1]) k.cyl(.16, .16, .02, '#c0a078', { x: s * 1.05, y: .21, rz: Math.PI / 2, seg: 10 }); k.tube([[.3, .4, 0], [.4, .62, .1], [.38, .78, .16]], [.07, .05, .02], '#6f5841', { seg: 5 }); for (let i = 0; i < 8; i++) k.lump(.1 + k.R() * .08, pick(k, ['#56682f', '#677739']), { det: 1, sy: .4, x: (k.R() - .5) * 1.8, y: .42, z: (k.R() - .5) * .2 }); });
own('drift-pile', (k, o) => k.group({ s: .85 }, () => V.MODELS['fallen-log'](k, o)));
/* railings as long as the map says, in panels of about one */
own('iron-rail', (k, o) => { const w = o.w || 2, n = Math.max(1, Math.round(w)); for (let i = 0; i < n; i++) k.group({ x: (i - (n - 1) / 2) * w / n, sx: w / n }, () => V.MODELS['iron-railings'](k, { d: .14 })); });
own('mushroom-ring', (k) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k.R() * .2, r = .55 + k.R() * .1, h = .08 + k.R() * .09, x = Math.cos(a) * r, z = Math.sin(a) * r; k.cyl(.02, .025, h, '#efe5d0', { x, z, seg: 6 }); k.ball(.055 + k.R() * .03, i % 4 ? '#d9cdb4' : '#b5503c', { x, z, y: h, sy: .6, seg: 8, rows: 5 }); } });
own('snow-pole', (k) => { k.cyl(.035, .045, 1.8, '#c9b48a', { seg: 7 }); for (const y of [.7, 1.2, 1.62]) k.cyl(.042, .042, .13, '#a8402f', { y, seg: 7 }); });
const poles = (n, w, h, rope) => (k) => { const L = []; for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * w; for (const s of [-1, 1]) k.tube([[x, 0, s * .2], [x + (k.R() - .5) * .04, h, -s * .04]], [.028, .02], '#a88a5c', { seg: 5 }); for (let j = 0, m = Math.round(h * 26); j < m; j++) { const t = (j + k.R()) / m, a = j * 2.4 + k.R(), r = .05 + .11 * Math.sin(Math.PI * Math.min(1, .25 + t * .8)), c = Math.cos(a), s = Math.sin(a); L.push([x + c * r, .1 + t * (h - .12), (j % 2 ? 1 : -1) * .2 * (1 - t) * .8 + s * r, .125 * (.75 + k.R() * .5), c, -.15 + k.R() * .5, s, c, .35, s]); } } V.sprigs(k, L, { leaf: 'vine', deep: rope ? '#304d1f' : '#2c5222', light: rope ? '#8fa650' : '#7ba548', fall: rope ? '#b8a048' : '#a8963c', fall2: '#8a7a3a', marc: -1, sway: .4 }); k.tube([[-w / 2 - .06, h * .96, 0], [w / 2 + .06, h * .96, 0]], [.022, .022], '#a88a5c', { seg: 5 }); };
own('bean-poles', poles(4, 1.4, 1.75)); own('hop-poles', poles(3, 1.8, 2.35, 1));
}
/** Hanging from the zip line's bar, knees up a little into the wind. */
V.pose('hang', { still: 1, ex: 'joy', set: { air: 1, tx: -.12, lLx: -.7, lRx: -.45, sL: .9, sR: 1.1, L: [.1, .74, .05], R: [-.1, .74, .05], eL: .2, eR: -.2 }, f(A, t) { A.lLx += Math.sin(t * 5) * .12; A.lRx -= Math.sin(t * 5) * .12; A.gL = A.gR = 1; } });
