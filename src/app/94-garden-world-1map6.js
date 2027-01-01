/* ============================================================
   THE VALE OF LAYOUT 6, underfoot. The layout (assets/garden/island-v6.json, made by tools/make-island-v6.mjs) is the one truth: where the
   feet may go is a distance field for each floor (walk.sdf for the ground, layers[].sdf for under and overhead) and the list of everything
   that stands (things.rows), the same rows the 3D world draws. No painter registers anything that stops you here.

   FLOORS. 0 the ground, 1 under it, 2 overhead. Each is a walking map of its own of the same size, so somebody can pass under a bridge
   while a friend walks over it. LINKS join them (a stair, a ladder, a well, a cave mouth): you walk on to a stair and you are on the other
   floor; a ladder, a hatch, a rope, a lift or a stair behind a door takes you when you press on into it (_m6Into), or by its prompt. `one`: it opens from its far side first. `when`: only at low tide, or with the lake down.
   THE MERE. data.waterLevels are the five heights of the lake, full to drained: gardenMereSet(level) says where it stands, and the drowned
   lane and the lake bed can be walked as the water leaves them.
     gardenLayer(), gardenLayerOf(actor)     the floor you, or a friend, are on
     gardenGroundTop(x, y, layer)            the height of a floor there (null: the ground's own, which the 3D world knows)
     gardenLinks()                           every way between floors
     gardenMereLevel(), gardenMereWet(x, y, level), gardenMereWalk(x, y, level)
     gardenPlaceOfStory(id)                  { x, y, layer, r } of a place the story uses (data.storyPlaces)
   ============================================================ */
const GARDEN_MAP6 = GARDEN_WORLD.v >= 6;
const _m6 = { L: null, pl: 0, mere: 0, cur: null, near: null, off: null, push: null, said: {}, grids: [null, null, null], fine: [null, null, null], ride: null };
/** What is laid on this map beside its own list: every row marked with this map's number (`map: 7`) in assets/garden/vale-*.json: { map, id, x, y, kind? (what it does, GARDEN_KINDS),
 *  art? (the 3D model it stands as), turn? (degrees), layer?, foot? ([x0, x1, z0, z1] what feet walk round), name?, w?, v? }. Not part of the map's identity: a row added here moves nobody's garden. */
let _more6 = null;
function gardenMore6() { if (_more6) return _more6; let L = []; try { L = (window.GardenValeThings.things || []).filter(r => r && r.map === GARDEN_WORLD.map && r.id && Number.isFinite(r.x) && Number.isFinite(r.y)); } catch (e) { return []; } if (typeof gardenUnderDoors === 'function') L = L.concat(gardenUnderDoors()); return (_more6 = L); }
const M6_N = GARDEN_MAP6 ? gardenIslandData().walk.n : 512, M6_BODY = Object.freeze({ x: .16, y: .1 });
/** What the forest draws, not a model: 3D says how thick each one is (gardenGrown, 94-garden-found-3solid.js). */
const M6_GROWN = /^(great-oak|big-trunk|hedge|yew-hedge|gorse|bramble|rose-bed|yew-topiary|shrub|box-ball|box-cone|elder-bush|rose-bush|rhododendron|hydrangea|lilac|juniper-bush|topiary-ball)$/;
/** One body into the list of floor s, and into the cells it touches. */
function _m6Put(L, s, b) {
  const W = GARDEN_WORLD, X = b.round ? Math.max(b.hx, b.hz) : Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), Z = b.round ? X : Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c); b.x0 = b.x - X; b.x1 = b.x + X; b.y0 = (b.z - Z) / .8; b.y1 = (b.z + Z) / .8; L.list[s].push(b);
  for (let y = Math.floor(b.y0 - .2); y <= Math.floor(b.y1 + .2); y++) for (let x = Math.floor(b.x0 - .2); x <= Math.floor(b.x1 + .2); x++) if (x >= 0 && y >= 0 && x < W.cols && y < W.rows) { const i = y * W.cols + x; (L.at[s][i] || (L.at[s][i] = [])).push(b); }
}
function _m6Data() {
  if (_m6.L) return _m6.L;
  const real = window.GardenFeet7 && window.GardenFeet7.foot || {};   // (what each thing's model really stands on, where the map's own foot is off: tools/make-feet-v7.mjs)
  const D = gardenIslandData(), n = M6_N * M6_N, T = D.things, W = GARDEN_WORLD, gone = gardenWaysGone(), L = { D, sdf: [gardenIslandUnpack(D.walk.sdf, n)], h: [null], at: [[], [], []], list: [[], [], []], rows: T.rows };
  for (const l of D.layers) { L.sdf[l.sheet] = l.sdf ? gardenIslandUnpack(l.sdf, n) : new Uint8Array(n); L.h[l.sheet] = l.h ? gardenIslandUnpack(l.h, n) : new Uint8Array(n); }   // (an empty floor here is one with a file of its own)
  L.full = L.sdf[0]; L.base = L.full.slice();   // (base: as the map has it, no pond of yours and no tide in it)
  // everything that stands, as the round or turned box of its own model's foot; where that box does not fit what is drawn, the boxes measured from the model (GardenBodies7: tools/measure-bodies-v7.mjs)
  const own7 = W.map === 7 && window.GardenBodies7 ? window.GardenBodies7.kinds : {}, fitted = (kind, r, q) => own7['#' + r[5]] || own7[kind + '|' + ((q ? q.w : r[7]) || 0) + '|' + ((q ? q.v : r[8]) ?? '')] || own7[kind];
  const more = gardenMore6().filter(r => r.foot).map(r => [r.art || r.kind, r.x, r.y, r.turn || 0, r.layer || 0, r.id, '', 0, 0, 0, { foot: r.foot, body: r.body || (r.round ? 'round' : 'box'), w: r.w, v: r.v }]);
  for (const r of T.rows.concat(more)) { if (r[4] === 1 && typeof gardenUnder === 'function' && gardenUnder()) continue;
    const kind = r[10] ? r[0] : T.kinds[r[0]], K = r[10] || T.kind[kind], use = r[9] || 0, s = r[4] || 0; if (gardenLooseOnMap(kind)) continue; /* (loose: 94-garden-phys-1rules.js) */ if (!K || r[5] && gone.has(r[5])) continue; const fit = fitted(kind, r, r[10]); if (!fit && (K.body === 'none' && use !== 2 || !r[10] && real[kind] === 0)) continue;
    const len = r[7] && K.cat !== 'tree' ? r[7] : 0, foot = r[10] || real[kind] == null ? K.foot : real[kind], f = len ? [-len / 2, len / 2, K.foot[2], K.foot[3]] : foot, a = -(r[3] || 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), grow = !fit && (K.cat === 'tree' && /^tree-/.test(kind) || M6_GROWN.test(kind));
    for (const q of fit || [[(f[0] + f[1]) / 2, (f[2] + f[3]) / 2, (f[1] - f[0]) / 2, (f[3] - f[2]) / 2, K.h || 0, K.body === 'round' ? 1 : 0]]) {
      const b = { x: r[1] + q[0] * c + q[1] * sn, z: r[2] * .8 - q[0] * sn + q[1] * c, hx: q[2], hz: q[3], c, s: sn, round: !!q[5], h: q[4], kind, id: r[5] || '' }; if (grow) b.grow = 1; _m6Put(L, s, b);
    }
  }
  _m6Walls(L); const X = _m6Floors(), move = X.links || {}; L.high = _m6HighMake(L, X);
  L.links = D.links.filter(l => !gone.has(l.id)).map(l => { const o = Object.assign({}, l), m = move[l.id]; if (m) { if (m.ask) o.ask = 1; if (m.as) o.as = m.as; for (const e of ['a', 'b']) if (m[e]) o[e] = Object.assign({}, l[e], { x: m[e][0], y: m[e][1] }); } o.ends = [o.a, o.b]; return o; }); const U = typeof gardenUnder === 'function' ? gardenUnder() : null; if (U) _m6Under(L, U); return (_m6.L = L);
}
/** What stands as drawn and is on no list: the walls of shops and landmarks, bridge walls, terraces, pillars, measured from the drawn world itself (assets/garden/walls-v7.json, map 7 only).
 *  lines: [x, z, half its length, which way it runs (radians), how high], dots: [x, z, how high]; how high: 0 to the hip, 1 to the chin, 2 over your head. fill: [x, z, half wide, half deep], the dead corners behind them, where a leap would land you with no way out. */
const M6_WALL = Object.freeze({ h: [.95, 1.75, 3], th: .03, dot: .07 });
function _m6Walls(L) {
  const F = GARDEN_WORLD.map === 7 && window.GardenWalls7, W = GARDEN_WORLD; if (!F) return;
  const put = (x, z, hx, hz, c, s, h, round) => { const X = round ? hx : Math.abs(hx * c) + Math.abs(hz * s), Z = round ? hx : Math.abs(hx * s) + Math.abs(hz * c), b = { x, z, hx, hz, c, s, round: !!round, h: M6_WALL.h[h] || .95, kind: 'wall-drawn', id: '', x0: x - X, x1: x + X, y0: (z - Z) / .8, y1: (z + Z) / .8 }; L.list[0].push(b); for (let y = Math.floor(b.y0 - .2); y <= Math.floor(b.y1 + .2); y++) for (let i = Math.floor(b.x0 - .2); i <= Math.floor(b.x1 + .2); i++) if (i >= 0 && y >= 0 && i < W.cols && y < W.rows) { const k = y * W.cols + i; (L.at[0][k] || (L.at[0][k] = [])).push(b); } };
  for (const l of F.lines) put(l[0], l[1], l[2], M6_WALL.th, Math.cos(l[3]), -Math.sin(l[3]), l[4]); for (const d of F.dots) put(d[0], d[1], M6_WALL.dot, M6_WALL.dot, 1, 0, d[2], 1); for (const f of F.fill || []) put(f[0], f[1], f[2], f[3], 1, 0, 0);
}
/** Under the ground it is the designed rooms (94-garden-world-1map7under.js), not the map's own sheet: their walls, what stands in them, and their ways up. */
function _m6Under(L, U) {
  const W = GARDEN_WORLD; L.under = U; L.sdf[1] = new Uint8Array(M6_N * M6_N); L.h[1] = new Uint8Array(M6_N * M6_N); L.at[1] = []; L.list[1] = [];
  for (const p of U.pieces) { if (p.on || p.inwall || p.S[4] <= .07 || p.o.soft || p.y > gardenUnder().roomTop(p.room, p.x, p.z) + 1.2) continue; const b = p.box, X = b.round ? Math.max(b.hx, b.hz) : Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), Z = b.round ? X : Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c); b.x0 = b.x - X; b.x1 = b.x + X; b.y0 = (b.z - Z) / .8; b.y1 = (b.z + Z) / .8; L.list[1].push(b); for (let y = Math.floor(b.y0 - .3); y <= Math.floor(b.y1 + .3); y++) for (let x = Math.floor(b.x0 - .3); x <= Math.floor(b.x1 + .3); x++) if (x >= 0 && y >= 0 && x < W.cols && y < W.rows) { const i = y * W.cols + x; (L.at[1][i] || (L.at[1][i] = [])).push(b); } }
  L.links = L.links.filter(l => l.a.layer !== 1 && l.b.layer !== 1).concat(U.links.map(l => Object.assign({}, l, { ends: [l.a, l.b] })));
}
/** A field between its samples (cells to the edge of where you may go; under 0: not there). */
function _m6Sdf(F, x, y) {
  if (!F) return -1;   /* (a floor not laid out yet, the first moment after a reload: nobody walks there) */
  let u = x * 2 - .5, v = y * 2 - .5; if (u < 0 || v < 0 || u >= M6_N - 1 || v >= M6_N - 1) return -1; const i = u | 0, j = v | 0, k = j * M6_N + i; u -= i; v -= j;
  return ((F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + M6_N] * (1 - u) + F[k + M6_N + 1] * u) * v - 128) / 60;
}
/* ---------- the high floors as they are built (assets/garden/floors-v7.json): the boards, landings and galleries themselves, measured
   from the models, in place of the map's half-cell field of them. {floors: {patch id: {parts}|"map"}, links: {id: {a?, b?, ask?}}}
   A part: {line: [[x, y, h], ...], w}, {box: [x, y, w, d, turn], h}, {ring: [x, y, r0, r1], h}, {at, rx, ry, core, h}; bare: the model draws it. ---------- */
function _m6Floors() { try { return window.GardenFloors6 || {}; } catch (e) { return {}; } }
/** The ways taken out of the map since it was made (links: {id: {drop: 1}}): no way, no ladder, nothing in the road. Their rows stay in the list, for unnamed things are called by their place in it. */
function gardenWaysGone() { const X = _m6Floors().links || {}; return new Set(Object.keys(X).filter(k => X[k].drop)); }
/** Every overhead floor's parts, the built ones in place of the map's: what is drawn, and what is walked on. */
function gardenHighParts() { const F = _m6Floors().floors || {}; return gardenIslandData().layers.filter(l => l.sheet === 2).flatMap(l => l.patches).map(P => ({ id: P.id, look: P.look, parts: (F[P.id] && F[P.id].parts) || P.parts, built: !!F[P.id] })); }
function _m6HighMake(L, X) {
  if (!X.floors) return null; const at = new Map(), F = L.sdf[2], H = L.h[2]; if (!F) return null;
  const wipe = (x0, y0, x1, y1) => { for (let j = Math.max(0, Math.floor(y0 * 2)); j <= Math.min(M6_N - 1, Math.ceil(y1 * 2)); j++) for (let i = Math.max(0, Math.floor(x0 * 2)); i <= Math.min(M6_N - 1, Math.ceil(x1 * 2)); i++) { F[j * M6_N + i] = 0; H[j * M6_N + i] = 0; } };
  const put = (S, x0, y0, x1, y1) => { for (let j = Math.floor((y0 - 1) / 4); j <= Math.floor((y1 + 1) / 4); j++) for (let i = Math.floor((x0 - 1) / 4); i <= Math.floor((x1 + 1) / 4); i++) { const k = j * 1024 + i; (at.get(k) || at.set(k, []).get(k)).push(S); } };
  const reach = (p) => p.line ? [Math.min(...p.line.map(q => q[0])) - p.w / 2, Math.min(...p.line.map(q => q[1])) - p.w / 1.6, Math.max(...p.line.map(q => q[0])) + p.w / 2, Math.max(...p.line.map(q => q[1])) + p.w / 1.6] : p.at ? [p.at[0] - p.rx, p.at[1] - p.ry, p.at[0] + p.rx, p.at[1] + p.ry] : p.ring ? [p.ring[0] - p.ring[3], p.ring[1] - p.ring[3] / .8, p.ring[0] + p.ring[3], p.ring[1] + p.ring[3] / .8] : (() => { const r = Math.hypot(p.box[2], p.box[3]) / 2; return [p.box[0] - r, p.box[1] - r / .8, p.box[0] + r, p.box[1] + r / .8]; })();
  const all = gardenHighParts().filter(P => P.built);
  for (const l of L.D.layers) if (l.sheet === 2) for (const P of l.patches) if (X.floors[P.id]) for (const p of P.parts) { const b = reach(p); wipe(b[0] - .8, b[1] - .8, b[2] + .8, b[3] + .8); }
  for (const P of all) for (const p of P.parts) {
    const S = { p, k: p.line ? 0 : p.at ? 1 : p.ring ? 2 : 3 };
    if (p.line) { S.q = p.line.map(q => [q[0], q[1] * .8, q[2]]); let n = 0; S.s = S.q.map((q, i) => (n += i ? Math.hypot(q[0] - S.q[i - 1][0], q[1] - S.q[i - 1][1]) : 0)); S.len = n; S.sag = p.kind === 'rope-bridge' ? Math.min(.75, n * .055) : 0; S.up = p.up != null ? p.up : p.kind === 'rope-bridge' ? .035 : p.kind === 'roof-plank' ? .07 : 0; }
    else if (p.at) S.up = p.up != null ? p.up : .06; else S.up = p.up || 0;
    if (p.box) { const a = -(p.box[4] || 0) * Math.PI / 180; S.c = Math.cos(a); S.n = Math.sin(a); }
    const b = reach(p); put(S, b[0], b[1], b[2], b[3]);
  }
  return at;
}
const _m6Hi = { d: -9, h: 0 };
/** On the built floors at (x, y): how far inside the edge (under 0: off it) and how high, or null where none is near. */
function _m6HighAt(x, y) {
  const L = _m6.L, l = L && L.high && L.high.get(Math.floor(y / 4) * 1024 + Math.floor(x / 4)); if (!l) return null; const z = y * .8; let d = -9, h = 0, top = -99, near = 0;
  for (const S of l) {
    const p = S.p; let e = -9, t = 0;
    if (S.k === 0) { let bd = 1e9; for (let i = 1; i < S.q.length; i++) { const a = S.q[i - 1], b = S.q[i], dx = b[0] - a[0], dz = b[1] - a[1], n = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / n)), q = Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); if (q < bd) { bd = q; t = a[2] + (b[2] - a[2]) * u; const v = (S.s[i - 1] + (S.s[i] - S.s[i - 1]) * u) / (S.len || 1); t -= S.sag * 4 * v * (1 - v); } } e = p.w / 2 - bd; }
    else if (S.k === 1) { const u = (x - p.at[0]) / p.rx, v = (y - p.at[1]) / p.ry, r = Math.hypot(u, v), R = Math.hypot(x - p.at[0], z - p.at[1] * .8); e = Math.min((1 - r) * Math.min(p.rx, p.ry * .8), R - (p.core || 0)); t = p.h; }
    else if (S.k === 2) { const R = Math.hypot(x - p.ring[0], z - p.ring[1] * .8); e = Math.min(p.ring[3] - R, R - p.ring[2]); t = p.h; }
    else { const dx = x - p.box[0], dz = z - p.box[1] * .8; e = Math.min(p.box[2] / 2 - Math.abs(dx * S.c - dz * S.n), p.box[3] / 2 - Math.abs(dx * S.n + dz * S.c)); t = p.h; }
    t += S.up; if (e > d) { d = e; near = t; } if (e > 0 && t > top) top = t;
  }
  h = top > -99 ? top : near; if (d < -1.2) return null; _m6Hi.d = d; _m6Hi.h = h; return _m6Hi;
}
/** How far inside the edge of floor s: the map's field, or the built floor's own shape. */
function _m6In(L, s, x, y) { if (s === 1 && L.under) return gardenUnderIn(x, y); const d = _m6Sdf(L.sdf[s], x, y); if (s !== 2 || !L.high) return d; const o = _m6HighAt(x, y); return o ? Math.max(d, o.d) : d; }
/** Along the edge of a built floor: the step you asked for, less what would carry you off it, so a round gallery is walked round. */
function _m6RoundEdge(dx, dy) {
  if (_m6.pl !== 2) return null; const L = _m6Data(), need = _m6Need(GW_FOOT.x, GW_FOOT.y) + .004; let x = _gw.px + dx, y = _gw.py + dy; const o0 = _m6HighAt(x, y); if (!o0) return null; if (_m6In(L, 2, x, y) >= need) return null;
  for (let i = 0; i < 4; i++) { const d = _m6In(L, 2, x, y); if (d >= need) break; const E = .03, gx = _m6In(L, 2, x + E, y) - _m6In(L, 2, x - E, y), gz = _m6In(L, 2, x, y + E / .8) - _m6In(L, 2, x, y - E / .8), n = Math.hypot(gx, gz); if (n < 1e-6) return null; x += gx / n * (need - d + .002); y += gz / n * (need - d + .002) / .8; }
  if (!_gwFree(x, y)) return null; const mx = x - _gw.px, my = y - _gw.py; if (Math.hypot(mx, my * .8) > Math.hypot(dx, dy * .8) * 1.3 + .02 || mx * dx + my * dy * .64 < -1e-6) return null; return { x, y };
}
/** Do feet (half fx wide, fy deep, in cells) meet something that stands on floor s? */
function _m6Hit(L, s, x, y, fx, fy) {
  const W = GARDEN_WORLD, l = L.at[s][Math.floor(y) * W.cols + Math.floor(x)]; if (!l) return null; const z = y * .8, g = (fx + fy * .8) / 2 + .02;
  for (const b of l) { const dx = x - b.x, dz = z - b.z; if (b.round) { if (dx * dx + dz * dz < (Math.max(b.hx, b.hz) + g) ** 2) return b; } else if (Math.abs(dx * b.c - dz * b.s) < b.hx + g && Math.abs(dx * b.s + dz * b.c) < b.hz + g) return b; }
  return null;
}
function _m6Need(fx, fy) { return Math.max(fx, fy) * .9; }
function _m6Foot(L, s, x, y, fx, fy) { return _m6In(L, s, x, y) >= _m6Need(fx, fy) && !_m6Hit(L, s, x, y, fx, fy); }
/* ---------- the walking map the rest of the game asks (94-garden-world-0walk.js) ---------- */
/** Which cells of the ground your own garden shuts: land past a closed gate, a solid decoration, ground on a friend's lock. */
function _m6Shut(m) {
  const W = GARDEN_WORLD, c = gardenIslandCells6(), out = new Uint8Array(W.cols * W.rows), open = [true]; for (const r of c.regions.values()) open[r.zone] = !r.zone || _GD_LAND.has('zn-' + r.zone);
  for (let i = 0; i < out.length; i++) if (!open[c.zone[i]] && c.terrain[i]) out[i] = 1;
  // (the gate's own doorway belongs to neither side: you can walk up to it and look through)
  for (const g of c.D.gates) if (!open[g.n]) for (let y = g.y - 3; y <= g.y + 3; y++) for (let x = g.x - 3; x <= g.x + 3; x++) if (((x - g.x) * g.dx + (y - g.y) * g.dy) <= 0) out[y * W.cols + x] = 0;
  for (const d of m.decor) if (d.def && gardenDecorCol(d.def) === 'full' && !gardenFenceBand(d)) for (let y = d.y; y < d.y + (d.def.h || 1); y++) for (let x = d.x; x < d.x + (d.def.w || 1); x++) if (x >= 0 && y >= 0 && x < W.cols && y < W.rows) out[y * W.cols + x] = 2;
  return out;
}
function _m6Grid(m, s) {
  const n = GARDEN_WORLD.cols * GARDEN_WORLD.rows, g = new Uint8Array(n), none = new Uint8Array(n); g.six = true; g.sheet = s; g.hard = s ? none : _m6Shut(m); g.otherWater = none; g.waterCover = none; g.shore = null; g.otherShapes = null; g.model = m; g.anchors = new Map(); g.probe = {}; g.contact = {}; g.fieldSteer = new Set(); g.otherBuckets = new Map(); g.noShapes = [];
  return g;
}
/** The boxes of your own things: the trunk of a tree you planted, a small decoration, a fence. (What the map stands is in its own list.) */
function _m6OwnSolids(m, add) {
  for (const p of m.plants) { if (!gardenPlantBlocks(p)) continue; const fp = p.fp || 1, cx = p.x + fp / 2, foot = p.y + fp - .08, w = fp > 1 ? .5 : .4, d = fp > 1 ? .32 : .28; add(cx - w / 2, foot - d, cx + w / 2, foot, 'tree trunk: ' + ((p.def && p.def.name) || 'a planted tree')); }
  for (const dc of m.decor) { const def = dc.def; if (!def || def.layer === 'ground') continue; const b = gardenFenceBand(dc); if (b) { add(b.x0, b.y0, b.x1, b.y1, 'decoration: ' + (def.name || def.id)); continue; } if (gardenDecorCol(def) !== 'soft') continue; const long = def.id === 'planter-box', w = def.w || 1, h = def.h || 1, cx = dc.x + w / 2, foot = dc.y + h - .08, bw = long ? w - .04 : Math.min(w, 2) * .5, d = long ? .44 : .28 + (h > 1 ? .3 : 0); add(cx - bw / 2, foot - d, cx + bw / 2, foot, 'decoration: ' + (def.name || def.id)); }
}
/* ---------- the ice: the still waters in winter (94-garden-zz-2season.js says which cells), with a natural edge ---------- */
const _m6Ice = { sz: 0, D: null, f: null, gen: 0 };
/** The ice as a field of half cells (255 ice, 0 open), or null when nothing is frozen: walked on, and drawn, from the same one. */
function gardenIceField() {
  const sz = GARDEN_MAP6 && typeof _GD_ICE !== 'undefined' ? _GD_ICE.size : 0, D = gardenIslandData(); if (sz === _m6Ice.sz && D === _m6Ice.D) return _m6Ice.f; _m6Ice.sz = sz; _m6Ice.D = D; _m6Ice.gen++; if (!sz) return (_m6Ice.f = null);
  const N = M6_N * M6_N, f = new Uint8Array(N), seen = new Set(), now = new Map(), far = (px, py, x, y) => Math.hypot(Math.max(x - px, 0, px - x - 1), Math.max(y - py, 0, py - y - 1));
  for (const k of _GD_ICE) { const q = k.indexOf(','), cx = +k.slice(0, q), cy = +k.slice(q + 1); for (let j = cy * 2 - 2; j < cy * 2 + 4; j++) for (let i = cx * 2 - 2; i < cx * 2 + 4; i++) {
    const n = j * M6_N + i; if (i < 0 || j < 0 || i >= M6_N || j >= M6_N || seen.has(n)) continue; seen.add(n); const px = (i + .5) / 2, py = (j + .5) / 2, x0 = Math.floor(px), y0 = Math.floor(py); let ice = 9, open = 9;
    for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++) { if (_GD_ICE.has(x + ',' + y)) ice = Math.min(ice, far(px, py, x, y)); else if (gardenIslandFreshwaterCell(x, y)) open = Math.min(open, far(px, py, x, y)); }
    if (Math.min(ice, open) < .9) now.set(n, ice < open ? 1 : 0);   // (nearer the ice than any open water: up to the bank, not out over the stream)
  } }
  // its edge over open water worn round; the bank counts for neither, so the ice goes right up to it
  let V = now; for (let p = 0; p < 3; p++) { const out = new Map(); for (const n of V.keys()) { let a = 0, w = 0; for (const o of [0, 1, -1, M6_N, -M6_N, M6_N + 1, M6_N - 1, 1 - M6_N, -M6_N - 1]) { const v = V.get(n + o); if (v != null) { const q = o ? 1 : 2; a += v * q; w += q; } } out.set(n, a / w); } V = out; }
  for (const [n, v] of V) f[n] = Math.round(v * 255);
  for (const w of gardenStillWaters()) for (const [hx, hy] of w.holes) for (let j = hy * 2 - 2; j < hy * 2 + 4; j++) for (let i = hx * 2 - 2; i < hx * 2 + 4; i++) { const n = j * M6_N + i; if (n >= 0 && n < N) f[n] = Math.min(f[n], Math.round(Math.max(0, Math.min(1, (Math.hypot((i + .5) / 2 - hx - .5, (j + .5) / 2 - hy - .5) - .3) / .75)) * 255)); }
  return (_m6Ice.f = f);
}
/** Is (x, y) on the ice? */
function gardenIceOn6(x, y) { const F = gardenIceField(); if (!F) return false; const u = clamp6(x * 2 - .5), v = clamp6(y * 2 - .5), i = u | 0, j = v | 0, k = j * M6_N + i, a = u - i, b = v - j; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + M6_N] * (1 - a) + F[k + M6_N + 1] * a) * b > 127; }
/** Feet on the ice, or half on it and half on the bank. */
/** Any ice at all in the four dots round a point: most of the water has none, and that is quickly said. */
function _m6IceNear(F, x, y) { const i = clamp6(x * 2 - .5) | 0, j = clamp6(y * 2 - .5) | 0, k = j * M6_N + i; return F[k] || F[k + 1] || F[k + M6_N] || F[k + M6_N + 1]; }
function _m6OnIce(L, x, y, fx, fy) { const F = gardenIceField(); if (!F) return false; if (!F[clamp6(y * 2 | 0) * M6_N + clamp6(x * 2 | 0)] && !_m6IceNear(F, x, y) && _m6In(L, 0, x, y) <= 0) return false; const c = gardenIslandCells6(); for (const [u, v] of [[0, 0], [-fx, -fy], [fx, -fy], [-fx, fy], [fx, fy]]) { const X = x + u, Y = y + v, d = _m6In(L, 0, X, Y); if (d > 0) continue; if (!gardenIceOn6(X, Y) || d < -.6 && _gi6At(c, 'terrain', X, Y) !== 2) return false; } return true; }
/** May the feet stand here on this map's floor? The one test for walking, routes, folk and pets. */
function _m6GridFeet(g, x, y, fx, fy) {
  const W = GARDEN_WORLD, L = _m6Data(); if (g.liquid) return _m6Afloat(x, y, fx, fy);
  if (_m6In(L, g.sheet, x, y) < _m6Need(fx, fy) && !(g.sheet === 0 && (_m6OnPier(x, y, fx, fy) || _m6OnIce(L, x, y, fx, fy)))) return false; if (_m6Hit(L, g.sheet, x, y, fx, fy)) return false; if (g.sheet) return true;
  const h = g.hard; for (let cy = Math.floor(y - fy); cy <= Math.floor(y + fy); cy++) for (let cx = Math.floor(x - fx); cx <= Math.floor(x + fx); cx++) if (cx < 0 || cy < 0 || cx >= W.cols || cy >= W.rows || h[cy * W.cols + cx]) return false;
  return true;
}
/** The lengths of pier you have built since: a deck over the sea the map did not count. */
function _m6OnPier(x, y, fx, fy) { for (const p of _gardenPierDecksNow()) if (x - fx >= p.x && x + fx <= p.x + p.w && y - fy >= p.y - .4 && y + fy <= p.y + p.h) return true; return false; }
function _m6Afloat(x, y, fx, fy) { const c = gardenIslandCells6(); for (const [u, v] of [[0, 0], [-fx, 0], [fx, 0], [0, -fy], [0, fy]]) { const t = _gi6At(c, 'terrain', x + u, y + v); if (t !== 0 && t !== 2 || x + u < 0 || y + v < 0 || x + u >= c.C || y + v >= c.R || gardenPropWalk(Math.floor(x + u), Math.floor(y + v)) || _gi6At(c, 'route', x + u, y + v)) return false; } return true; }
/** Every cell of a floor: open, and where in it the feet can stand when its middle is not free. */
/** Where a thing you can walk on might lie over the water (a pier, a bridge, ice): 1 for every cell that is worth asking about. */
function _m6PropCells() {
  const C = GARDEN_WORLD.cols, R = GARDEN_WORLD.rows, a = new Uint8Array(C * R), put = (k) => { const q = k.indexOf(','), x = +k.slice(0, q), y = +k.slice(q + 1); if (x >= 0 && y >= 0 && x < C && y < R) a[y * C + x] = 1; };
  const box = (p) => { for (let y = Math.max(0, Math.floor(p.y)); y < Math.min(R, p.y + p.h); y++) for (let x = Math.max(0, Math.floor(p.x)); x < Math.min(C, p.x + p.w); x++) a[y * C + x] = 1; };
  for (const k of _GD_WALK_EXTRA.keys()) put(k); for (const k of _GD_ICE.keys()) put(k); gardenLandPropAt(0, 0); for (const k of _GLD_PROPS.at.keys()) put(k); for (const p of GARDEN_PROPS) box(p); if (_GD_WORKS_SIDE_READY) for (const p of _gardenPierDecksNow()) box(p); return a;
}
function* _m6Prepare(g) {
  const W = GARDEN_WORLD, C = W.cols, L = _m6Data(), off = g.sheet === 2 ? [.5, .25, .75, .08, .92, .37, .63] : [.5, .25, .75, .08, .92], edge = g.shoreCells = new Uint8Array(g.length); g.shoreEdgeClear = new Uint8Array(g.length * 8);
  const may = g.sheet || g.liquid ? null : _m6PropCells(), ok = (x, y) => _m6GridFeet(g, x, y, M6_BODY.x, M6_BODY.y) && (g.sheet || g.liquid || !_gwSolidHit(x, y, M6_BODY.x, M6_BODY.y));
  if (!g.sheet && !g.liquid && _gw.solids) for (const k of _gw.solids.at.keys()) { const q = k.indexOf(','), x = +k.slice(0, q), y = +k.slice(q + 1); if (x >= 0 && y >= 0 && x < C && y < W.rows) edge[y * C + x] = 1; }
  let dear = 0; for (let y = 0; y < W.rows; y++) { if (y) yield; for (let x = 0; x < C; x++) {
    const i = y * C + x, d = g.liquid ? 0 : _m6In(L, g.sheet, x + .5, y + .5); g[i] = 1; if (d < -.9 && (g.sheet || may && !may[i] || !gardenPropWalk(x, y))) continue; if (d < 1 || L.at[g.sheet][i]) edge[i] = 1; else if (!edge[i]) { if (!g.hard[i]) g[i] = 0; continue; }   // (well inside, nothing standing on it: the long question below has only one answer)
    if (!(++dear & 15)) yield;   // (a row through a town is as dear as fifty through a meadow)
    if (ok(x + .5, y + .5)) { g[i] = 0; continue; } if (g.hard[i] || g.liquid) continue;
    s: for (const v of off) for (const u of off) if (ok(x + u, y + v)) { g[i] = 0; g.anchors.set(i, { x: x + u, y: y + v }); break s; }
  } }
}
/** The walking map of the floor you are on (the ground's is the game's own grid). */
function _m6SheetGrid(s) {
  let g = _m6.grids[s]; const now = performance.now(); if (g && now - _m6.gridAt < 250) return g; _m6.gridAt = now;   // (asked many times a picture: the garden's own state is read again a few times a second)
  const m = gardenHere(); if (!g) { const J = _m6SheetJob(s); while (!J.it.next().done); g = _m6.grids[s] = J.g; _m6.sheetJob = null; } g.model = m; return g;
}
/** The walking map of another floor as far as it is worked out: begun, or gone on with. */
function _m6SheetJob(s) { const J = _m6.sheetJob; if (J && J.s === s && J.of === _m6.grids) return J; const g = _m6Grid(gardenHere(), s); return (_m6.sheetJob = { s, of: _m6.grids, g, it: _m6Prepare(g) }); }
/** Is the walking map of a floor below or above still to be worked out? Then ms of it are done now (0: only asked). Beside the pictures, so that the first step down a stair does not stand still for all of it (50 ms). */
function gardenSheetAhead(ms) {
  if (!GARDEN_MAP6 || !_gw.on || !_gw.grid || _gw.gridJob) return false; const G = _m6.grids, s = !G[1] ? 1 : !G[2] ? 2 : 0; if (!s) return false; if (!ms) return true;
  const J = _m6SheetJob(s), t0 = performance.now(); let q; do q = J.it.next(); while (!q.done && performance.now() - t0 < ms); if (q.done) { G[s] = J.g; _m6.sheetJob = null; } return true;
}
/* ---------- which floor ---------- */
function gardenLayer() { return GARDEN_MAP6 ? _m6.pl : 0; }
/** The same, by the name the play things ask for (94-garden-zz-7act-5play.js): 0 ground, 1 below, 2 overhead. */
function gardenLayerNow() { return gardenLayer(); }
function gardenLayerOf(A) { return A && A.pl === 1 || A && A.pl === 2 ? A.pl : 0; }
function gardenGroundTop(x, y, s) { if (!GARDEN_MAP6 || !s) return null; const L = _m6Data(); if (s === 1 && L.under) return gardenUnderTop(x, y); const H = L.h[s], F = L.sdf[s]; if (s === 2 && L.high) { const o = _m6HighAt(x, y); if (o && o.d > -.7) return o.h; } const u = clamp6(x * 2 - .5), v = clamp6(y * 2 - .5), i = u | 0, j = v | 0, k = j * M6_N + i, fu = u - i, fv = v - j; let a = 0, w = 0; for (const [q, t] of [[k, (1 - fu) * (1 - fv)], [k + 1, fu * (1 - fv)], [k + M6_N, (1 - fu) * fv], [k + M6_N + 1, fu * fv]]) if (H[q] && F[q] > 60) { a += H[q] * t; w += t; } return w > .001 ? a / w / 10 - 6 : null; }
function clamp6(v) { return v < 0 ? 0 : v > M6_N - 2 ? M6_N - 2 : v; }
function gardenLinks() { return GARDEN_MAP6 ? _m6Data().links : []; }
/** Put your feet on floor s at (x, y): a click's walk ends, the game's own grid is that floor's. */
function gardenLayerGo(s, x, y) {
  _m6.pl = s; _gw.px = x; _gw.py = y; _gw.path = []; _gw.then = null; _gw.goal = null; _gw.hold = null; _gw.gq = null; _gw.frameGrid = null; _gw.reach = null; _gw.spd = 0; _gwSaveSoon();
  try { document.dispatchEvent(new CustomEvent('opendash:garden', { detail: { kind: 'layer', layer: s, x, y } })); } catch (e) { /* old browser */ }
  if (typeof gardenLayerTell === 'function') try { gardenLayerTell(); } catch (e) { /* alone */ }
}
/* ---------- the ways between floors ---------- */
const M6_ASK = Object.freeze({ ladder: ['Climb the ladder', 'Climb down'], 'well-ladder': ['Climb down the well', 'Climb out'], 'cellar-hatch': ['Go down to the cellar', 'Go back up'], trapdoor: ['Lift the trapdoor', 'Climb back up'], 'lift-cage': ['Ride the lift down', 'Ride the lift up'], 'rope-drop': ['Climb the rope', 'Slide down the rope'], 'zip-line': ['Climb to the zip line', 'Ride the zip line'], 'rock-step': ['Step up on to the ledge', 'Step down'], 'icehouse-door': ['Go in', 'Go out'], 'mine-adit': ['Go into the mine', 'Go out into the light'], 'cave-mouth': ['Go into the dark', 'Go out into the light'], 'crypt-steps': ['Go down the steps', 'Go up the steps'], 'stair-stone': ['Climb the stair', 'Go down the stair'], 'stair-wood': ['Climb the stair', 'Go down the stair'], ramp: ['Walk up', 'Walk down'] });
function _m6LinkWhy(l, from) {
  const seen = (_gdG().wd || {})['m6.' + l.id]; if (l.one && !seen && from === 0) return l.kind === 'zip-line' ? 'The line only runs one way: down to here.' : 'It is shut from the other side. There must be another way round.';
  if (l.when === 'tide') { let t = null; try { t = typeof gardenTideNow === 'function' ? gardenTideNow() : null; } catch (e) { t = null; } if (from === 0 && t && !(t.low || t.level <= .35)) return 'The sea is over the steps. Come back at low water.'; }
  if (l.when === 'water2' && from === 0 && _m6.mere < 2) return 'Three steps, and then the water. There is a fourth one under it.';
  if (l.when === 'act4' && from === 0 && !_m6Act(4)) return 'Clem has the trap nailed down. The nails are new.';
  // you may walk beneath a region whose gate is shut, not come up inside it
  if (from) { const c = gardenIslandCells6(), z = _gi6At(c, 'zone', l.a.x, l.a.y); if (z && !_GD_LAND.has('zn-' + z)) { const r = c.regions.get(z); return `It is bolted above. ${r ? r.name : 'That land'} is not open yet.`; } }
  return '';
}
function _m6Act(n) { try { return typeof usAct === 'function' && usAct() >= n; } catch (e) { return false; } }
/** Take the way l from the floor you are on. */
const _m6Up = (s) => (s === 1 ? -1 : s === 2 ? 1 : 0), _m6Ease = (q) => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
/** A ladder, a rope, a hatch, a lift: over to it, straight up or down it, and off at the end (how far across, how far up or down, of a way that is q done). */
function _m6Side(R, q) { return R.up ? _m6Ease((q - .78) / .22) : _m6Ease(q / .22); }
function _m6Rise(R, q) { return Math.max(0, Math.min(1, R.up ? (q - .04) / .78 : (q - .18) / .78)); }
/** Where the way itself stands, when the 3D world knows: {hole|shaft|door, at, top, out, deep, yaw} (see V.climbAt). */
function _m6At(l) { try { return window.GardenVale3D && GardenVale3D.on && GardenVale3D.on() && window.Vale3D && Vale3D.climbAt ? Vale3D.climbAt(l) : null; } catch (e) { return null; } }
/** A lift, k of the way from the open ground (0) to the landing (1): how far the cage above has sunk (top) and the one below is up (bot), 0 to 1. */
function gardenLiftAt(k) { const e = (a, b) => _m6Ease((k - a) / (b - a)); return { top: e(.15, .48) * (1 - e(.6, .85)), bot: e(.15, .4) * (1 - e(.52, .85)) }; }
/** Your body on the way, q done: where, how far up from the ground's end to the other (u), how much below that (s), climbing or walking, seen or not. */
function _m6Body(R, q) {
  const m = R.m, P = (p, r, k) => ({ x: p[0] + (r[0] - p[0]) * k, y: p[1] + (r[1] - p[1]) * k }), G = R.s0 === 0 ? [R.from.x, R.from.y] : [R.to.x, R.to.y], O = R.s0 === 0 ? [R.to.x, R.to.y] : [R.from.x, R.from.y], k = R.s0 === 0 ? q : 1 - q, E = _m6Ease, c = v => Math.max(0, Math.min(1, v));   // k: 0 on the open ground, 1 at the other end
  if (m.cage) { const L = gardenLiftAt(k); if (k < .13) return Object.assign(P(G, m.at, E(k / .13)), { u: 0, s: .09 * E(k / .13), walk: true }); if (k < .5) return { x: m.at[0], y: m.at[1], u: 0, s: .09 - m.deep * L.top, climb: true, yaw: m.yaw }; if (k < .87) return { x: m.mid[0], y: m.mid[1], u: 1, s: .09 + m.high * L.bot, climb: true, yaw: m.yaw2 }; return Object.assign(P(m.mid, O, E((k - .87) / .13)), { u: 1, s: .09 * (1 - E((k - .87) / .13)), walk: true }); }
  if (m.hole) { if (k >= .5) return { x: O[0], y: O[1], u: 1, s: 0, walk: false }; const w = m.deep > 1 ? .2 : .42, a = P(G, m.at, E(k / w)), d = c((k - w) / (.5 - w)); return Object.assign(a, { u: 0, s: -m.deep * (m.deep > 1 ? d : c((k - .16) / .3)), walk: k < w, climb: m.deep > 1 && k >= w }); }
  if (m.shaft) { if (k < .2) return Object.assign(P(G, m.at, E(k / .2)), { u: 0, s: 0, walk: true }); if (k > .84) return Object.assign(P(m.top, O, E((k - .84) / .16)), { u: 1, s: 0, walk: true }); const u = (k - .2) / .64; return Object.assign(P(m.at, m.top, u), { u, s: 0, climb: !m.stair, walk: !!m.stair }); }
  if (k < .16) return Object.assign(P(G, m.out, E(k / .16)), { u: 0, s: 0, walk: true }); if (k < .36) return Object.assign(P(m.out, m.at, (k - .16) / .2), { u: 0, s: 0, walk: true }); if (k < .64) return { x: m.at[0] + (m.mid[0] - m.at[0]) * E((k - .36) / .28), y: m.at[1] + (m.mid[1] - m.at[1]) * E((k - .36) / .28), u: E((k - .36) / .28), s: 0, hide: true }; return Object.assign(P(m.mid, O, E((k - .82) / .18)), { u: 1, s: -1.1 * (1 - E((k - .64) / .18)), walk: k > .82 });
}
function gardenLinkGo(l) {
  if (!l || _m6.ride) return false; const from = _m6.pl, to = from === l.a.layer ? l.b : l.a, why = _m6LinkWhy(l, from); if (why) { if (typeof gardenToast === 'function') gardenToast(why, { icon: 'lock' }); return true; }
  if (l.one && from) { const g = _gdG(); if (!g.wd['m6.' + l.id]) { g.wd['m6.' + l.id] = 1; _gdSave(); if (l.kind !== 'zip-line' && typeof gardenToast === 'function') gardenToast(`Open from both sides now: ${l.name}.`, { icon: 'door-open' }); } }
  _m6.off = l.id; _m6.ride = _m6LinkRide(l, from, { x: _gw.px, y: _gw.py }); if (typeof _gaTell === 'function') _gaTell('way' + to.layer, _gw.px, _gw.py); _gw.path = []; return true;
}
/** Somebody at A on their way through l from floor `from`: you, or a friend seen from here. */
function _m6LinkRide(l, from, A) {
  const to = from === l.a.layer ? l.b : l.a, d = Math.hypot(to.x - A.x, (to.y - A.y) * .8), up = _m6Up(to.layer) > _m6Up(from), straight = /ladder|rope|trapdoor|hatch|lift/.test(l.kind);
  const R = { link: l, from: A, to, s0: from, s1: to.layer, t: 0, T: l.kind === 'zip-line' ? Math.max(1.4, d / 9) : /lift/.test(l.kind) ? 2.6 : /ladder|rope/.test(l.kind) ? 2.1 : straight ? 1.7 : .9, straight, pose: l.kind === 'zip-line' ? 'hang' : /ladder|rope|trapdoor|hatch/.test(l.kind) ? 'climb' : '', up, zip: l.kind === 'zip-line' }; R.m = R.zip ? null : _m6At(l); if (R.m) { R.T = R.m.secs || R.T; if (R.m.go) R.m.go(from === 0); } return R;
}
/** A friend set off from (x, y) for floor s: the way they took, climbed on this screen too. */
function gardenWayFriend(A, s, x, y) {
  let best = null, bd = 2.2; for (const l of _m6Data().links) for (const [e, o] of [[l.a, l.b], [l.b, l.a]]) { if (o.layer !== s || e.layer === s) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = [l, e.layer]; } }
  if (!best) return; A.link6 = _m6LinkRide(best[0], best[1], { x, y }); A.pl = best[1]; A.x = x; A.y = y; A.tx = null; A.way = null; A.moving = false;
}
/** Where a way being taken has got to, q done: {x, y}. */
function _m6WayAt(R, q) { if (R.m) return _m6Body(R, q); const e = R.straight ? _m6Side(R, q) : q * q * (3 - 2 * q); return { x: R.from.x + (R.to.x - R.from.x) * e, y: R.from.y + (R.to.y - R.from.y) * e }; }
/* ---------- walked into: a ladder, a hatch, a lift, a stair behind a door ---------- */
/** Which way you are pressing: your keys, or the finger or the button you hold. [x, z] of length 1, or null. */
function _m6Press() { const k = gardenKeyVec(); if (k) return k; const h = _gw.hold && _gw.hold.steer && _gw.holdU, W = GARDEN_WORLD; if (!h) return null; const x = h[0] / W.cellW, z = h[1] / W.cellH * .8, l = Math.hypot(x, z); return l ? [x / l, z / l] : null; }
/** Where the end e of the way l is walked into: { x, y, dx, dz (the way in, length 1), edge: 1 when you must be held up there by a wall or a railing first }. Kept a moment. */
function _m6Mouth(l, e) {
  const V = window.Vale3D, t = V ? V.t : 0, S = l.mouth6 || (l.mouth6 = {}), k = e === l.a ? 'a' : 'b', had = S[k]; if (had && t - had.t < 1 && t >= had.t) return had; const m = _m6At(l), o = e === l.a ? l.b : l.a, to = (x, y, u, v, edge) => { const dx = u - x, dz = (v - y) * .8, n = Math.hypot(dx, dz) || 1; return (S[k] = { t, x, y, dx: dx / n, dz: dz / n, edge }); };
  if (e.layer === 1) { const p = m && m.cage ? m.mid : [e.x, e.y]; return to(p[0], p[1], p[0], p[1], 0); }
  if (e.layer === 2) return m && m.shaft && !m.stair ? to(m.top[0], m.top[1], m.at[0], m.at[1], 0) : to(e.x, e.y, o.x, o.y, 1);
  return m && !m.door ? to(m.at[0], m.at[1], m.at[0], m.at[1], 0) : to(e.x, e.y, m && m.door ? m.at[0] : o.x, m && m.door ? m.at[1] : o.y, 1);
}
/** You press on into a way that is not simply walked on to: for a moment, straight at it, and then it takes you. True when it did. Passing by, or standing there after you came out of it, is not that: the keys were let go, or you have been a step away. */
const M6_IN = Object.freeze({ t: .16, held: .2, by: .85, r: .95, edge: 1.35 });
/** The way whose end or mouth on your floor is nearest: [the way, its end, its mouth]. (a hatch's mouth may be two steps from where you come out of it) */
function _m6Way(x, y) {
  const s = _m6.pl; let best = null, bd = M6_IN.edge; for (const l of _m6Data().links) { const e = l.a.layer === s ? l.a : l.b.layer === s ? l.b : null; if (!e || l.kind === 'zip-line') continue; const d = Math.hypot(e.x - x, (e.y - y) * .8); if (d > 3.6) continue; const q = _m6Mouth(l, e), k = Math.min(d, Math.hypot(q.x - x, (q.y - y) * .8)); if (k < bd) { bd = k; best = [l, e, q]; } } return best;
}
/** What a shut way has to say, once each time you come up to it. */
function _m6ShutWay(l) { if (!_m6LinkWhy(l, _m6.pl)) return false; if (_m6.said[l.id] !== _m6.pl) { _m6.said[l.id] = _m6.pl; gardenLinkGo(l); } return true; }
function _m6Into(dt) {
  const w = _m6.into || (_m6.into = { id: '', t: 0, x: 0, y: 0, free: '' }), p = _m6Press(), x = _gw.px, y = _gw.py, gone = p ? (x - w.x) * p[0] + (y - w.y) * .8 * p[1] : 0; w.x = x; w.y = y; _m6.aim = false; if (_m6.off && !p) w.free = _m6.off;
  if (!p || _gw.path.length || _lp.r || _tops.on && _tops.g - _lpH(x, y, 0) > 1.2 || _ght.swim || _gw.boat) { w.t = 0; return false; } const W = _m6Way(x, y); if (!W) { w.t = 0; return false; }
  const [l, e, q] = W, dot = p[0] * q.dx + p[1] * q.dz, de = Math.hypot(e.x - x, (e.y - y) * .8), held = gone < dt * .9, at = (u, v, r) => { const ux = u - x, uz = (v - y) * .8, d = Math.hypot(ux, uz); return d < r && (d < .12 || (p[0] * ux + p[1] * uz) / d > M6_IN.by); }; if (_m6.off === l.id && w.free !== l.id) { if (de > .6) w.free = l.id; w.t = 0; return false; }
  const open = e.layer === 0 && /^stair/.test(l.kind) && !_m6At(l) && de < .7 && dot > .7;   // (a stair with nothing behind its foot: nothing holds you up there, you would walk past it)
  const on = q.edge ? held && dot > .45 || open : e.layer === 2 ? at(q.x, q.y, M6_IN.r) && dot > .3 || held && dot > .7 : at(q.x, q.y, held ? M6_IN.edge : M6_IN.r) || held && !l.ask && at(e.x, e.y, M6_IN.r);
  if (!on || w.id !== l.id) { w.id = l.id; w.t = 0; if (!on) return false; } _m6.aim = true; if ((w.t += dt) < (q.edge ? M6_IN.held : M6_IN.t)) return false; w.t = 0;
  if (_m6ShutWay(l)) return _m6.aim = false; w.free = ''; if (!gardenLinkGo(l) || !_m6.ride) return false; if (_tops.on) _tops.on = false; return true;
}
function gardenMap6Frame(dt) {
  if (!GARDEN_MAP6 || !_gw.on) return false; gardenRideFriends(dt); if (typeof gardenRideFrame === 'function' && gardenRideFrame(dt)) return true; if (!_m6.ride && (_m6Into(dt) || gardenDoorInto(dt))) return true; if (gardenClimbTick(dt) || gardenLeapFrame(dt) || gardenTopFrame(dt)) return true; const R = _m6.ride;
  if (R) { R.t += (R.cart ? gardenCartStep(R, dt, 'w' + (_ow.role === 'guest' ? _glv.w : 0)) : dt) / R.T; if (_m6.ride !== R) return true; /* (stepped down from a cart that waits) */ const q = Math.min(1, R.t), e = R.straight ? _m6Side(R, q) : q * q * (3 - 2 * q); _gw.px = R.from.x + (R.to.x - R.from.x) * e; _gw.py = R.from.y + (R.to.y - R.from.y) * e; _gw.moving = !R.pose; if (R.m) { const B = _m6Body(R, q); _gw.px = B.x; _gw.py = B.y; _gw.moving = !!B.walk; } if (R.cart && R.mid) { const B = _m6RideAt(R.mid, R.T, q); _gw.px = B.x; _gw.py = B.y; _gw.moving = !!B.foot; R.at = B; } if (!R.turned && q >= .5) { R.turned = 1; _m6.pl = R.s1; _gw.gq = null; _gw.frameGrid = null; } if (q >= 1) { _m6.ride = null; gardenLayerGo(R.s1, R.to.x, R.to.y); } return true; }
  const L = _m6Data(), s = _m6.pl; let near = null, bd = 9; for (const l of L.links) { const e = l.a.layer === s ? l.a : l.b.layer === s ? l.b : null; if (!e) continue; const d = Math.hypot(e.x - _gw.px, (e.y - _gw.py) * .8); if (d < bd) { bd = d; near = l; } }
  _m6.near = bd < 1.35 ? near : null; if (bd > 4) _m6.said = {}; if (_m6.off && (!near || near.id !== _m6.off || bd > 1.1)) _m6.off = null;
  // a stair, a cave mouth, a ramp: walked on to, no question asked
  if (near && !near.ask && bd < .5 && _m6.off !== near.id && _gw.moving && /stair|mouth|adit|steps|ramp|rock-step|icehouse/.test(near.kind) || near && s === 1 && near.walk && bd < .7 && _m6.off !== near.id && _gw.moving) { if (!_m6ShutWay(near)) gardenLinkGo(near); }
  return false;
}
/** How far off the ground's own height a body is drawn while it changes floor: the 3D world asks (0..1 between the two floors). */
function gardenLayerBlend(A) { const R = A ? A.link6 : _m6.ride; if (!R) return null; const q = Math.min(1, R.t); return { from: R.s0, to: R.s1, q: R.zip ? q : R.straight ? _m6Rise(R, q) : q * q * (3 - 2 * q), t: q, a: R.from, b: R.to, pose: R.at && R.at.foot ? '' : R.pose, ride: R.at || null, rideId: R.id || '', rideBack: !!R.back, up: !!R.up, straight: !!R.straight, zip: !!R.zip, cart: R.cart || '', m: R.m || null, body: R.m ? _m6Body(R, q) : null }; }
/* ---------- carts, ferries: the quick ways about ---------- */
function gardenRides() { return GARDEN_MAP6 ? _m6Data().D.rides : []; }
/** The ride r taken towards b (back: towards a), by the way the map maker found for it (tools/island-v7/courses.mjs), so that it is the same way for everybody; from: where the rider stands.
    { mid: points a cell apart, T: seconds }; mid.foot: the steps to the cart or the mooring, and from it: [from x, y, seconds, to x, y, seconds]. The cart, the raft waits meanwhile. */
function _m6RideMid(r, back, from) {
  const way = gardenRideWay(r).slice(), [ra, rb] = gardenRideEnds(r), boat = /^ferry/.test(r.kind); if (back) way.reverse(); const mid = [way[0]]; let len = 0, left = 1;
  for (let i = 1; i < way.length; i++) { let [x, y] = way[i - 1]; const dx = way[i][0] - x, dy = way[i][1] - y, d = Math.hypot(dx, dy); let at = 0; len += d; while (d - at >= left) { at += left; left = 1; mid.push([x + dx * at / d, y + dy * at / d]); } left -= d - at; }
  mid.push(way[way.length - 1]); const a = from || (back ? rb : ra), b = back ? ra : rb, e = way[way.length - 1], walk = (p, q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * .8) / 2.6; mid.foot = [a[0], a[1], walk(a, way[0]), b[0], b[1], walk(b, e)];
  return { mid, T: Math.max(4, len / (boat ? 5.5 : 8.5) + 1.2) + mid.foot[2] + mid.foot[5] };
}
/** Where a ride is after q (0..1) of its time: it sets off and pulls up gently, and keeps its pace between. */
function _m6RideAt(mid, T, q) {
  const F = mid.foot, A = mid[0], E = mid[mid.length - 1], t = q * T, w = T - F[5], yaw = (a, b) => Math.atan2(b[0] - a[0], (b[1] - a[1]) * .8); if (t < F[2]) { const f = t / F[2]; return { x: F[0] + (A[0] - F[0]) * f, y: F[1] + (A[1] - F[1]) * f, foot: 1, cx: A[0], cy: A[1], lx: F[0], ly: F[1], yaw: yaw(A, mid[1]) }; } if (t > w) { const f = Math.min(1, (t - w) / F[5]); return { x: E[0] + (F[3] - E[0]) * f, y: E[1] + (F[4] - E[1]) * f, foot: 2, cx: E[0], cy: E[1], lx: F[3], ly: F[4], yaw: yaw(mid[mid.length - 2], E) }; }
  T = w - F[2]; q = Math.max(0, Math.min(1, (t - F[2]) / T)); const k = Math.min(.45, 1.2 / T), e = q < k ? q * q / (2 * k * (1 - k)) : q > 1 - k ? 1 - (1 - q) * (1 - q) / (2 * k * (1 - k)) : (q - k / 2) / (1 - k), f = e * (mid.length - 1), i = Math.max(0, Math.min(mid.length - 2, Math.floor(f))); return { x: mid[i][0] + (mid[i + 1][0] - mid[i][0]) * (f - i), y: mid[i][1] + (mid[i + 1][1] - mid[i][1]) * (f - i), f }; }
function gardenRideGo(r) {
  if (_m6.ride || _m6.pl) return false; const [ra, rb] = gardenRideEnds(r), near = Math.hypot(ra[0] - _gw.px, ra[1] - _gw.py) <= Math.hypot(rb[0] - _gw.px, rb[1] - _gw.py), to = near ? rb : ra, c = gardenIslandCells6(), z = _gi6At(c, 'zone', to[0], to[1]); if (z && !_GD_LAND.has('zn-' + z)) { gardenToast(`${c.regions.get(z).name} is not open yet.`, { icon: 'lock' }); return true; }
  const { mid, T } = _m6RideMid(r, !near, [_gw.px, _gw.py]); _m6.ride = { link: null, from: { x: _gw.px, y: _gw.py }, to: { x: to[0], y: to[1] }, s0: 0, s1: 0, t: 0, T, pose: 'sit', cart: r.kind, id: r.id, back: !near, mid, at: _m6RideAt(mid, T, 0) }; _gw.path = [];
  if (typeof _gaTell === 'function') _gaTell(/^ferry/.test(r.kind) ? 'ferry' : 'cart', to[0], to[1]); return true;
}
/** A friend set off for (x, y): the same ride, seen from here. */
function gardenRideFriend(A, kind, x, y) { const r = gardenRides().find(q => /^ferry/.test(q.kind) === (kind === 'ferry') && gardenRideEnds(q).some(e => Math.hypot(e[0] - x, e[1] - y) < 1.5)); if (!r) { if (A.ride6 && kind === 'cart') { A.ride6 = null; A.x = x; A.y = y; A.tx = null; A.way = null; } return; } /* (at neither end: that is where they stepped down) */ const [ra, rb] = gardenRideEnds(r), back = Math.hypot(ra[0] - x, ra[1] - y) < 1.5, m = _m6RideMid(r, back, Number.isFinite(A.x) && Math.hypot(A.x - (back ? rb : ra)[0], A.y - (back ? rb : ra)[1]) < 4 ? [A.x, A.y] : null); A.ride6 = { kind: r.kind, id: r.id, back, mid: m.mid, T: m.T, t: 0, at: _m6RideAt(m.mid, m.T, 0) }; A.pl = 0; A.tx = null; A.way = null; A.moving = false; }
function gardenRideFriends(dt) { if (typeof _gll === 'undefined' || !_gll.actors) return; for (const [w, A] of _gll.actors) { const W = A.link6; if (W) { W.t += dt / W.T; const p = _m6WayAt(W, Math.min(1, W.t)); A.x = p.x; A.y = p.y; if (W.t >= .5) A.pl = W.s1; if (W.t >= 1) { A.link6 = null; A.x = W.to.x; A.y = W.to.y; } } const R = A.ride6; if (!R) continue; R.t += gardenCartStep(R, dt, 'w' + w) / R.T; const p = _m6RideAt(R.mid, R.T, Math.min(1, R.t)); A.x = p.x; A.y = p.y; R.at = p; A.gx = A.gy = undefined; A.tx = null; A.way = null; A.moving = false; if (R.t >= 1) A.ride6 = null; } }
/* ---------- the Mere's five levels ---------- */
function gardenMereLevel() { return _m6.mere; }
function gardenMereWaterY(level) { const w = gardenIslandData().waterLevels; return w[Math.max(0, Math.min(w.length - 1, level == null ? _m6.mere : level))]; }
function _m6Bed() { if (_m6.bed) return _m6.bed; const M = gardenIslandData().mere; return (_m6.bed = gardenIslandUnpack(M.bed, M.box.w * M.box.h)); }
/** How deep the lake's bed lies under the full water here (cells), or 0 outside it. */
function gardenMereBed(x, y) { const M = gardenIslandData().mere, i = Math.floor(x * 2) - M.box.x, j = Math.floor(y * 2) - M.box.y; if (i < 0 || j < 0 || i >= M.box.w || j >= M.box.h) return 0; const v = _m6Bed()[j * M.box.w + i]; return v ? (v - 1) / M.bedK : 0; }
function gardenMereWet(x, y, level) { const w = gardenIslandData().waterLevels, b = gardenMereBed(x, y); return b > 0 && b > w[0] - gardenMereWaterY(level) + .01; }
/** May you stand on the bed here with the lake at this level (dry, or no deeper than you can wade)? */
function gardenMereWalk(x, y, level) { const M = gardenIslandData().mere, w = gardenIslandData().waterLevels, b = gardenMereBed(x, y); return b > 0 && b - (w[0] - gardenMereWaterY(level)) <= M.wade; }
/** The lake stands at this level now (the story says; 0 full to 4 drained): the feet's map of the ground follows. */
function gardenMereSet(level) {
  level = Math.max(0, Math.min(4, level | 0)); if (!GARDEN_MAP6 || level === _m6.mere) return; _m6.mere = level; const L = _m6Data(), M = L.D.mere;
  if (!level) L.sdf[0] = L.full; else { const a = L.full.slice(), s = gardenIslandUnpack(M.sdf[level], M.box.w * M.box.h); for (let j = 0; j < M.box.h; j++) a.set(s.subarray(j * M.box.w, (j + 1) * M.box.w), (M.box.y + j) * M6_N + M.box.x); L.sdf[0] = a; }
  _gw.grid = null; _gw.gridKey = ''; _gw.gq = null; _gw.routeSnapshot = null; _gw.frameGrid = null; _m6.grids = [null, null, null]; if (typeof _gd !== 'undefined') { _gd.rev++; _gd.memoKey = ''; }
}
function gardenPlaceOfStory(id) { const p = GARDEN_MAP6 && gardenIslandData().storyPlaces[id], R = GARDEN_MAP6 && typeof gardenUnder === 'function' && gardenUnder() ? gardenUnder().by.get(id) : null; if (R) return Object.assign({}, p, { id, name: p && p.name || R.name, x: R.c[0], y: R.c[1] / .8, layer: 1, r: Math.min(R.x1 - R.x0, R.z1 - R.z0) / 2 }); return p || null; }
