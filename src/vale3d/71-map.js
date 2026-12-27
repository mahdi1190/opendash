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
/** One shape for every thing of the same kind and size (three hands of each); things with moving parts keep their own parts. */
function mapBuild(kind, o) {
  const parts = V.PARTS && V.PARTS[kind], v = seedOf(o.id) % 3, key = kind + '/' + (o.h ? o.h.toFixed(2) + (o.len || 0).toFixed(2) : '') + (o.w ? o.w.toFixed(1) : '') + '/' + (o.v == null ? '' : o.v) + '/' + v; if (parts) return build(kind, Object.assign({}, o, { seed: kind + v }));
  let q = MAP.shapes.get(key); if (!q) { const k = V.make(kind, Object.assign({}, o, { seed: kind + v })), m = V.mesh(k); m.userData.shared = true; m.geometry.userData.shared = true; q = { m, smoke: k.smoke }; MAP.shapes.set(key, q); } const g = new THREE.Group(), n = q.m.clone(); n.userData.shared = true; g.add(n); if (q.smoke) g.userData.smoke = q.smoke; return { g, parts: null };
}
/** Where a thing's foot rests: a small one on the ground under it; a big one on its lowest corner, a little up; a length of wall or fence tilts with the hill. */
function seatOf(q) {
  if (q.floor) { const h = gardenGroundTop(q.x, q.y, q.floor); if (h != null) return { y: h, rz: 0 }; } const a = -(q.turn || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (lx, lz) => V.height(q.x + lx * c + lz * s, q.y + (-lx * s + lz * c) / ZS), f = q.foot, K = q.K;
  if (/^reeds|rush/.test(q.kind)) return { y: Math.max(V.height(q.x, q.y), V.waterY(q.x, q.y) - .22), rz: 0 };   // in the shallows, not on the bed of the deep
  if (K.on === 'water') return { y: Math.max(V.waterY(q.x, q.y), V.height(q.x, q.y)), rz: 0 };
  if (K.cat === 'line') { const w = (q.w || f[1] - f[0]) / 2, l = at(-w, 0), r = at(w, 0); return { y: (l + r) / 2 - .02, rz: Math.atan2(r - l, w * 2) }; }
  if (Math.max(f[1] - f[0], f[3] - f[2]) < 1.3) return { y: at((f[0] + f[1]) / 2, (f[2] + f[3]) / 2), rz: 0 }; let lo = 1e9; for (const x of [f[0], 0, f[1]]) for (const z of [f[2], 0, f[3]]) lo = Math.min(lo, at(x * .92, z * .92)); return { y: lo + clamp((at(0, f[3]) - lo) * .5, 0, .3), rz: 0 };
}
function mapRows() {
  const D = GardenIslandLayout.data, T = D.things, own = new Set(D.static.map(p => p.id)), out = []; T.rows.forEach((r, i) => { const kind = T.kinds[r[0]], K = T.kind[kind]; if (!K || K.cat === 'tree' && kind.startsWith('tree-') || own.has(r[5]) || !V.has(kind) && /^tree-/.test(kind)) return; const id = r[5] || 'pt-' + i, x = r[1], y = r[2]; out.push({ id, key: 'map:' + id, kind, x, y, z: y * ZS, turn: r[3] || 0, floor: r[4] || 0, name: r[6] || '', w: r[7] || 0, v: r[8], K, foot: K.foot, big: Math.max(K.foot[1] - K.foot[0], K.h || 1) }); }); if (V.wayRows) out.push(...V.wayRows(T));
  if (typeof gardenMore6 === 'function') for (const r of gardenMore6()) { if (!r.art || !V.has(r.art)) continue; const f = r.foot || [-.5, .5, -.4, .4]; out.push({ id: r.id, key: 'map:' + r.id, kind: r.art, x: r.x, y: r.y, z: r.y * ZS, turn: r.turn || 0, floor: r.layer || 0, name: r.name || '', w: r.w || 0, v: r.v, K: { foot: f, h: r.h || 1, on: r.on6 }, foot: f, big: Math.max(f[1] - f[0], r.h || 1) }); }   // (laid beside the map's own list: assets/garden/vale-*.json, map 6)
  return out;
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
  const has = V.has(q.kind), o = { id: q.id }; if (q.w) { o.w = q.w; o.d = q.foot[3] - q.foot[2]; } if (q.v != null) o.v = q.v; const way = V.wayOf(q); if (way) Object.assign(o, way); if (q.kind === 'viaduct-arch') return pierRow(q); const b = has ? mapBuild(q.kind, o) : marker(o), at = seatOf(q); if (at.rz) b.g.children[0].rotation.z = at.rz; if (!has) (MAP.missing || (MAP.missing = new Set())).add(q.kind);
  const it = placeItem(q.key, 'prop', q.id, b.g, q.x, q.y, { sig: 'm', ry: -q.turn * Math.PI / 180, parts: b.parts, y: at.y }); it.model = q.kind; it.floor = q.floor; it.name = q.name; b.g.visible = seen(q.floor);
}
/* what you can see from the floor you are on: under the ground, only what is under it */
V.seesFloor = (f) => seen(f); const seen = (floor) => (MAP.floor === 1 ? floor === 1 : floor !== 1);
/** What the map stands near you is made (nearest first, a few milliseconds a frame); what is far behind you is let go. */
V.syncMap = function (force) {
  if (!MAP.rows) { MAP.rows = mapRows(); MAP.grid = new Map(); for (const q of MAP.rows) { const k = (q.x >> 4) + ',' + (q.y >> 4); (MAP.grid.get(k) || MAP.grid.set(k, []).get(k)).push(q); } } const f = U.uFocus.value, fy = f.z / ZS, d = S.cam.dist; if (!force && MAP.at && Math.abs(MAP.at.x - f.x) + Math.abs(MAP.at.z - f.z) < 3 && Math.abs(MAP.at.d - d) < 3) return; MAP.at = { x: f.x, z: f.z, d };
  const near = 30 + d * 1.1, far = near + 22, R = Math.ceil((far + 12) / 16), ci = f.x >> 4, cj = fy >> 4;
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) for (const q of MAP.grid.get(i + ',' + j) || []) { const l = Math.hypot(q.x - f.x, q.z - f.z), reach = near * (q.big > 2.2 ? 1.75 : q.big > .9 ? 1 : .8); if (l < reach && !W3.items.has(q.key)) wantItem(q.key, 'm', q.x, q.y, () => putRow(q)); else if (l > reach + 14 && W3.items.has(q.key) && !(V.using && [...V.using.values()].some(u => u.it.key === q.key))) dropItem(q.key); else if (l > reach + 14) QUEUE.delete(q.key); }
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
/** A landing on a ridge: boards on two bearers, on short legs down to the tiles. */
function landing(add, p, id) { const [x, y, w, d, t] = p.box, k = new Kit(id + 'landing' + x), C = ['#8f7452', '#7d6446', '#9d8160', '#8a8172'], n = Math.max(3, Math.round(w / .19)); for (let i = 0; i < n; i++) k.box(w / n * .95, .055, d + (k.R() - .5) * .07, C[Math.floor(k.R() * 4)], { x: -w / 2 + (i + .5) * w / n, y: -.055, lite: 1, r: .012, vary: .08 }); for (const s of [-1, 1]) { k.box(w * .98, .09, .09, '#5c4a35', { y: -.145, z: s * d * .36, lite: 1, r: .01 }); for (const u of [-1, 1]) k.box(.08, 1.1, .08, '#6b563c', { x: u * w * .42, y: -1.2, z: s * d * .36, lite: 1, r: .01 }); } add(V.mesh(k), x, y * ZS, p.h, -(t || 0) * Math.PI / 180); }
function overFloors() {
  const g = new THREE.Group(), add = (node, x, z, y, ry) => { node.position.set(x, y, z); node.rotation.y = ry || 0; node.updateMatrixWorld(true); g.add(node); };
  for (const P of gardenHighParts()) for (const p of P.parts) { const kind = p.kind || P.look; try {
    if (p.bare) continue;
    if (kind === 'landing') { landing(add, p, P.id); continue; }
    if (kind === 'roof-plank' && p.line.length > 2) { for (let i = 1; i < p.line.length; i++) board(add, { kind, w: p.w, line: [p.line[i - 1], p.line[i]] }, P.id); continue; }
    if (p.on && (kind === 'roof' || /lighthouse|tower|watch-house/.test(p.on))) continue;   // the roof is the house's own
    if (kind === 'platform') { const h = p.h - V.height(p.at[0], p.at[1]); add(build('platform', { w: p.rx * 2, d: p.ry * 2 * ZS, seed: P.id + p.at[0], id: P.id }).g, p.at[0], p.at[1] * ZS, p.h, 0); const k = new Kit('trunk' + p.at[0]); k.tube([[0, -h - .2, 0], [.08, -h * .5, .05], [0, 0, 0], [-.05, 1.9, .06]], [.62, .46, .42, .34], '#6b5640', { seg: 10, shade: .3 }); add(V.mesh(k), p.at[0], p.at[1] * ZS, p.h, 0); continue; }
    if (kind === 'rope-bridge' || kind === 'roof-plank') { board(add, p, P.id); continue; }
    const k = new Kit(P.id + kind); if (p.line) { const L1 = deckRun(k, p, kind === 'viaduct' || kind === 'ledge'); if (kind === 'viaduct') archesUnder(k, p, L1); } else if (p.box) { const [x, y, w, d, t] = p.box; k.group({ x, z: y * ZS, y: p.h, ry: -(t || 0) * Math.PI / 180 }, () => { const n = Math.max(2, Math.round(w / .24)); for (let i = 0; i < n; i++) k.box(w / n * .97, .06, d, ['#8f7452', '#7d6446', '#9d8160'][i % 3], { x: -w / 2 + (i + .5) * w / n, y: -.06, lite: 1, r: .015, vary: .08 }); }); } if (k.P.length) { const m = V.mesh(k); m.updateMatrixWorld(true); g.add(m); }
  } catch (e) { console.warn('[vale3d] ' + P.id, e); } }
  if (V.wayLines) V.wayLines(g); g.traverse(n => { n.matrixAutoUpdate = false; if (n.isMesh && n.material === V.mats.solid) n.material = V.mats.over; }); return g;
}
/** What a floor is lit and drawn as: under the ground the sky goes, and only your light and the lamps are left. */
function floorTo(f) { MAP.floor = f; const under = f === 1; if (under && !MAP.under) { MAP.under = underFloor(); S.scene.add(MAP.under); } if (MAP.under) MAP.under.visible = under; if (MAP.over) MAP.over.visible = !under; S.land.visible = !under; for (const it of W3.items.values()) it.node.visible = seen(it.floor || 0); for (const n of S.things.children) if (n.isInstancedMesh) n.userData.up = !under; V.underground = under; }
/** Going under the ground or coming up out of it: the light goes for a moment as your head passes the edge. */
let dark = null;
function dip() { const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null, o = B && B.t != null && (B.from === 1 || B.to === 1) ? 1 - clamp((Math.abs(B.t - .5) - .03) / .17, 0, 1) : 0; if (!o && !dark) return; if (!dark || !dark.isConnected) { const at = S.r.domElement.parentNode; if (!at) return; dark = document.createElement('div'); dark.setAttribute('aria-hidden', 'true'); dark.style.cssText = 'position:absolute;inset:0;background:#07070c;pointer-events:none;opacity:0;z-index:1'; at.appendChild(dark); } const v = o.toFixed(2); if (dark.dataset.o !== v) { dark.dataset.o = v; dark.style.opacity = v; dark.style.display = o ? '' : 'none'; } }
/** Under a bridge, a gallery or the road on its arches: how open it stands over you, and which way the camera looks in. */
function openOver(f) {
  const O = U.uOver.value, c = S.camera.position, x = _gw.px, z = _gw.py * ZS; let dx = c.x - x, dz = c.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let on = 0;
  if (f === 0) for (let t = 0; t <= 8 && !on; t += .8) for (const s of [0, -1.4, 1.4]) { const h = gardenGroundTop(x + dx * t + dz * s, (z + dz * t - dx * s) / ZS, 2); if (h != null && h > V.height(x, _gw.py) + 1.2) { on = 1; break; } }
  O.x = x; O.y = z; O.z += (on - O.z) * Math.min(1, V.dt * 5); if (O.z < .01) O.z = 0; U.uOverD.value.set(dx * 7, dz * 7);
}
V.parts.push({ name: 'map', build() { MAP.rows = null; MAP.at = null; MAP.floor = 0; MAP.under = null; MAP.over = overFloors(); S.scene.add(MAP.over); V.underground = false; }, frame() {
  if (!V.playing) return; const f = floorNow(); if (f !== MAP.floor) floorTo(f); V.syncMap(); openOver(f); dip(); if (MAP.floor === 1) { for (const n of S.things.children) if (n.isInstancedMesh) n.visible = false; S.sun.intensity = 0; S.hemi.intensity = 1.7; S.hemi.color.set('#8d97b4'); S.hemi.groundColor.set('#5a4636'); belowFrame(); S.scene.background.set('#0b0b10'); S.scene.fog.color.set('#0b0b10'); S.scene.fog.near = S.cam.dist + 9; S.scene.fog.far = S.cam.dist + 30; U.uNight.value = 1; }
} });
/* ---------- the height feet stand at ---------- */
const stand0 = (x, y) => { let h = V.height(x, y); for (const d of V.decks) if (x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h) h = Math.max(h, d.top(x, y)); if (V.iceAt(x, y)) h = Math.max(h, V.waterY(x, y) + .012); return h; };
/** The height of somebody part way through a way between floors. */
const wayFloor = V.wayFloor = (B, x, y) => { const a = V.stand(B.a.x, B.a.y, B.from), b = V.stand(B.b.x, B.b.y, B.to); if (B.body) { const o = B.from ? a : b, h = B.body; return (h.u >= 1 ? o : lerp(stand0(x, y), o, h.u)) + h.s; } return lerp(a, b, B.q) + (B.zip ? -Math.sin(B.q * Math.PI) * .5 : 0); };
V.stand = (x, y, floor) => {
  if (floor == null) { const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null; if (B && Math.hypot(x - _gw.px, y - _gw.py) < .05) return B.cart ? V.rideFloor(x, y, B.cart) : wayFloor(B, x, y); floor = Math.hypot(x - _gw.px, y - _gw.py) < 1.5 ? floorNow() : 0; }
  if (floor) { const h = gardenGroundTop(x, y, floor); if (h != null) return h; } return stand0(x, y);
};
/** The height of your own floor here, for the camera and for what is written over a spot; and what a pointer meets (the floor, else the ground under it; below, the dark at your feet's level). */
let lastTop = 0;
const wetTop = (x, y) => { const h = stand0(x, y); return typeof _ghtWet === 'function' && _ghtWet(x, y) ? Math.max(h, V.waterY(x, y)) : h; };   // (over water: its face, not its bed)
V.top = (x, y) => { const f = floorNow(); if (!f) return wetTop(x, y); const B = typeof gardenLayerBlend === 'function' ? gardenLayerBlend() : null; if (B) return V.stand(_gw.px, _gw.py); const h = gardenGroundTop(x, y, f); if (h != null) return (lastTop = h); return f === 1 ? lastTop : wetTop(x, y); };
V.surf = (x, y) => { const f = floorNow(); if (f) { const h = gardenGroundTop(x, y, f); if (h != null) return h; if (f === 1) return lastTop; } return Math.max(V.height(x, y), V.waterY(x, y)); };
/** Which floor a friend or a pet is on, for its height (null: the ground). */
V.groundFor = (A) => { const l = typeof gardenLayerOf === 'function' ? gardenLayerOf(A) : 0; return V.stand(A.x, A.y, l); };

/* ---------- stand-ins: a kind of the map that has no model of its own yet looks like its nearest cousin (never a gap); a real model always wins ---------- */
{
const AS = { 'post-office': ['cottage-tall'], 'old-post-house': ['cottage-long'], 'low-row': ['drowned-front', { }], 'eel-house': ['net-loft'], 'salt-hut': ['boat-shed'], 'potting-shed-big': ['potting-shed'], 'hop-kiln': ['kiln', 1.9], 'dovecote-tower': ['dovecote', 1.9], 'long-bench': ['bench', 1.25], 'mossy-bench': ['stone-bench'], 'stone-seat': ['ld-seat'], 'crate-stack': ['harbour-pots'], 'reeds-tall': ['reeds', 1.35], 'rock-small': ['boulder', .55], 'small-stone': ['boulder', .35], 'cairn-small': ['way-cairn', .7], stump: ['ld-stump', .8], urn: ['stone-urn'], statue: ['ld-statue', .85], 'yew-topiary': ['topiary-peacock'], 'yew-hedge': ['hedge'], 'mill-bell': ['bell'], hatch: ['trapdoor'], 'lamp-19': ['street-lamp'], 'lane-gate': ['kissing-gate'], 'no-need-sign': ['sign'], 'overfell-post': ['finger-post'], 'bellmans-step': ['rock-step'], 'corn-stook': ['rw-orn-sheaf'], 'ruin-wall': ['dry-wall'], 'cloche-row': ['cold-frame'] };
for (const id in AS) if (!V.has(id)) { const [as, s] = AS[id]; if (V.has(as)) V.model(id, (k, o) => { const f = V.MODELS[as]; if (typeof s === 'number') k.group({ s }, () => f(k, o)); else f(k, o); }); }
const own = (id, fn) => { if (!V.has(id)) V.model(id, fn); }, pick = (k, a) => a[Math.floor(k.R() * a.length) % a.length];
/** A low wild bush: soft lumps, with small bright heads over them. */
const shrub = (w, d, h, leaf, bloom, n) => (k) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9); k.lump(h * (.42 + k.R() * .2), pick(k, leaf), { det: 1, lump: .5, x: Math.cos(a) * q * w * .36, z: Math.sin(a) * q * d * .36, y: h * (.3 + (1 - q) * .22), sy: .85, vary: .12, shade: .4 }); } for (let i = 0; i < (bloom ? n || 34 : 0); i++) { const a = k.R() * TAU, q = Math.sqrt(k.R()); k.ball(.035 + k.R() * .025, pick(k, bloom), { x: Math.cos(a) * q * w * .45, z: Math.sin(a) * q * d * .45, y: h * (.62 + (1 - q * q) * .4), seg: 5, rows: 4 }); } };
own('heather', shrub(1.8, 1.4, .4, ['#5b6b45', '#6d7a4e'], ['#a06ab8', '#b583c8', '#8c57a6'], 60)); own('gorse', shrub(1.2, .9, .8, ['#3f5f33', '#4f7238'], ['#f0c22e', '#e8b020'], 46)); own('bramble', shrub(1.6, 1, .8, ['#3c5a34', '#4d6b3a', '#5f4a3a'], ['#3a2440', '#7c2f3c'], 22)); own('flower-patch', shrub(1.6, 1.2, .3, ['#4f8a3d', '#68a04a'], ['#e8536b', '#ffcf3a', '#ffffff', '#8d7bea'], 54)); own('rose-bed', shrub(2, .8, .6, ['#3f6d38', '#4f8040'], ['#d8455a', '#f2a0b0', '#fff1e0'], 40));
/** Fronds that arch out of one heart. */
const fronds = (w, h, cols, hearts) => (k) => { for (let c = 0; c < hearts; c++) { const cx = (c / Math.max(1, hearts - 1) - .5) * w * .6, cz = (k.R() - .5) * .4; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + k.R() * .5, l = h * (.9 + k.R() * .5), C = Math.cos(a), S1 = Math.sin(a), rows = []; for (let j = 0; j <= 4; j++) { const t = j / 4, r = l * t, y = l * (1.25 * t - .95 * t * t), q = l * .15 * Math.sin(Math.PI * Math.min(1, t * .85 + .15)); rows.push([[cx + C * r - S1 * q, y - q * .4, cz + S1 * r + C * q], [cx + C * r, y, cz + S1 * r], [cx + C * r + S1 * q, y - q * .4, cz + S1 * r - C * q]]); } k.sheet(rows, pick(k, cols), { shade: .4 }); } } };
own('fern-bank', fronds(1.6, .55, ['#4f7434', '#64893e', '#7a9c48'], 3)); own('bracken', fronds(1.6, .65, ['#7c7a36', '#9a7a34', '#6c7f3a'], 3));
own('fallen-log', (k) => { k.tube([[-1.05, .22, 0], [-.3, .24, .04], [.5, .22, -.03], [1.05, .2, .02]], [.24, .25, .22, .19], '#6f5841', { seg: 10, shade: .35, vary: .06 }); for (const s of [-1, 1]) k.cyl(.16, .16, .02, '#c0a078', { x: s * 1.05, y: .21, rz: Math.PI / 2, seg: 10 }); k.tube([[.3, .4, 0], [.4, .62, .1], [.38, .78, .16]], [.07, .05, .02], '#6f5841', { seg: 5 }); for (let i = 0; i < 8; i++) k.lump(.1 + k.R() * .08, pick(k, ['#56682f', '#677739']), { det: 1, sy: .4, x: (k.R() - .5) * 1.8, y: .42, z: (k.R() - .5) * .2 }); });
own('mushroom-ring', (k) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k.R() * .2, r = .55 + k.R() * .1, h = .08 + k.R() * .09, x = Math.cos(a) * r, z = Math.sin(a) * r; k.cyl(.02, .025, h, '#efe5d0', { x, z, seg: 6 }); k.ball(.055 + k.R() * .03, i % 4 ? '#d9cdb4' : '#b5503c', { x, z, y: h, sy: .6, seg: 8, rows: 5 }); } });
own('snow-pole', (k) => { k.cyl(.035, .045, 1.8, '#c9b48a', { seg: 7 }); for (const y of [.7, 1.2, 1.62]) k.cyl(.042, .042, .13, '#a8402f', { y, seg: 7 }); });
const poles = (n, w, h, rope) => (k) => { for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * w; for (const s of [-1, 1]) k.tube([[x, 0, s * .2], [x + (k.R() - .5) * .04, h, -s * .04]], [.028, .02], '#a88a5c', { seg: 5 }); for (let j = 0; j < 8; j++) k.lump(.1 + k.R() * .06, pick(k, ['#5a8a3c', '#74a34c']), { det: 1, x: x + (k.R() - .5) * .16, y: h * (.12 + j * .1), z: (k.R() - .5) * .3 * (1 - j / 9), vary: .1 }); if (rope) for (let j = 0; j < 5; j++) k.ball(.035, '#b8c878', { x: x + (k.R() - .5) * .3, y: h * (.4 + k.R() * .5), z: (k.R() - .5) * .2, seg: 5, rows: 4 }); } k.tube([[-w / 2 - .06, h * .96, 0], [w / 2 + .06, h * .96, 0]], [.022, .022], '#a88a5c', { seg: 5 }); };
own('bean-poles', poles(4, 1.4, 1.75)); own('hop-poles', poles(3, 1.8, 2.35, 1));
}
/** Hanging from the zip line's bar, knees up a little into the wind. */
V.pose('hang', { still: 1, ex: 'joy', set: { air: 1, tx: -.12, lLx: -.7, lRx: -.45, sL: .9, sR: 1.1, L: [.1, .74, .05], R: [-.1, .74, .05], eL: .2, eR: -.2 }, f(A, t) { A.lLx += Math.sin(t * 5) * .12; A.lRx -= Math.sin(t * 5) * .12; A.gL = A.gR = 1; } });
