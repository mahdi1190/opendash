/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 2: WHERE. What the map leaves free, and the world's own rules for every row (foCan). Host and visitor ask the same functions.
     foTileWhy(tx, ty)        '' | why a tile of 2 x 2 cells cannot be bought (sea, rock, street, house, steep ...); a patch already sold is foTileOwner's
     foTileOwner(tx, ty)      the patch id that holds it, or ''          foLandAt(x, y)     the same from cells
     foEstateOf(id)           {id, ids, name, tiles, box, row}: patches that touch are one estate            foEstates()     all of them
     foTilesFor(size, x, y)   the free tiles a patch of that size takes round (x, y), always one piece       foCan(rows)     '' | why not
   Friends are trusted: whose land it is never stops a friend. What stops anybody: the sea, rock, the map's streets and houses, and what already stands there.
   ============================================================ */
const _fog = { C: null, tile: null, lots: null, land: null, est: null };
const _fogV = () => { const V = typeof window !== 'undefined' && window.Vale3D; return V && V.height && V.land && V.land.height ? V : null; };
function _fogBase() {   // the map alone: made once
  const c = gardenIslandCells6(); if (!c) return null; if (_fog.C === c) return c; _fog.C = c; _fog.tile = new Map(); const at = new Map(), P = window.GardenCity7; for (const l of (P && P.lots) || []) { const xs = l.poly.map(p => p[0]), ys = l.poly.map(p => p[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; for (let y = Math.floor((b[1] - 2) / 4); y <= Math.floor((b[3] + 2) / 4); y++) for (let x = Math.floor((b[0] - 2) / 4); x <= Math.floor((b[2] + 2) / 4); x++) { const k = y * 1024 + x; (at.get(k) || at.set(k, []).get(k)).push(l.poly); } } _fog.lots = at; return c;
}
/** Distance in units from (x, y) to a polygon in cells, under 0 inside. */
function foPolyDist(P, x, y) { let d = 1e9, into = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1], dx = bx - ax, dz = (by - ay) * .8, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * .8 * dz) / (dx * dx + dz * dz || 1e-9))); d = Math.min(d, Math.hypot(x - ax - dx * t, (y - ay) * .8 - dz * t)); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) into = !into; } return into ? -d : d; }
/** How far from the nearest house of the map (units; 9: far). */
function foLotDist(x, y) { if (!_fogBase()) return 9; let d = 9; for (const P of _fog.lots.get(Math.floor(y / 4) * 1024 + Math.floor(x / 4)) || []) d = Math.min(d, foPolyDist(P, x, y)); return d; }
/** What a cell is for a builder: '' free, or 'sea', 'water', 'rock', 'way', 'house', 'thing'. */
/** The cells a railway or a tram runs over, 1.3 units each side of its middle. */
let _fogRails = null, _fogRailsFor = null;
function _fogRail(x, y) {
  const I = typeof gardenIslandData === 'function' ? gardenIslandData() : null; if (!I || typeof gardenRideData !== 'function') return false; if (_fogRailsFor !== I) { _fogRailsFor = I; _fogRails = new Set(); const D = gardenRideData(I); for (const r of D.rails.concat(D.trams)) for (let i = 1; i < r.line.length; i++) { const a = r.line[i - 1], b = r.line[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .4)); for (let q = 0; q <= n; q++) { const px = a[0] + (b[0] - a[0]) * q / n, py = a[1] + (b[1] - a[1]) * q / n; for (const [u, v] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.6], [0, -1.6], [.9, 1.1], [-.9, 1.1], [.9, -1.1], [-.9, -1.1]]) _fogRails.add(Math.floor(py + v) * 4096 + Math.floor(px + u)); } } }
  return _fogRails.has(Math.floor(y) * 4096 + Math.floor(x));
}
function foCellWhat(x, y) { const w = _fogCell(x, y); return !w && _fogRail(x, y) ? 'way' : w; }
function _fogCell(x, y) {
  const c = _fogBase(); if (!c) return 'sea'; x = Math.floor(x); y = Math.floor(y); if (x < 1 || y < 1 || x >= c.C - 1 || y >= c.R - 1) return 'sea'; const i = y * c.C + x, t = c.terrain[i]; if (t === 0) return 'sea'; if (t === 2) return 'water'; if (t === 4) return 'rock'; if (c.route[i]) return 'way'; if (foLotDist(x + .5, y + .5) < .2) return 'house'; if (c.hold && c.hold[i]) return 'thing'; return '';
}
const FO_WHY = Object.freeze({ sea: 'That is the sea.', water: 'That is water.', rock: 'That is bare rock.', way: 'A public way runs there.', house: 'A house stands there.', thing: 'Something of the island stands there.', steep: 'Too steep to build on.', sold: 'That is somebody’s land already.', plot: 'That is a garden plot. It has a sign of its own, and a price.', town: 'That is inside a town.', full: 'Something stands there already.', rail: 'The rails run there, and so does what comes along them.', door: 'That is somebody’s way in. Leave the door free.', big: 'That is too big for a public street. Put it on land of your own.' });
/** On ground that belongs to everybody: nothing on top of something else, nothing in front of a door, nothing the size of a cart. '' is yes. */
function _fogPublic(o, x, y, old) {
  if (!o.on && _fogRail(x, y)) return FO_WHY.rail; if (foLandAt(x, y) || o.on || o.h > 100) return ''; const V = _foV(), K = V && V.found.kindOf(o.kind), s = o.s / 100, r = K ? Math.min(.8, Math.min(K.w, K.d) * .5 * s) : .3; if (K && K.w * K.d * s * s > 4.6 && !/^tree-/.test(o.kind)) return FO_WHY.big;
  if (!old || Math.hypot(old.x - o.x, old.y - o.y) > 160) { if (!K || !K.wall) for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (!_gwFree(x + a, y + b / .8)) return FO_WHY.full; for (const k of foKeys('t.')) { const q = foGet(k).split('|', 3); if (Math.abs(q[1] - o.x) < 45 && Math.abs(q[2] - o.y) < 50) return FO_WHY.full; } }
  const C = typeof cityPlan === 'function' && cityPlan(); if (C && !(K && K.wall)) for (const l of C.lots) { const p = l.poly && l.poly[0]; if (!p || Math.abs(p[0] - x) > 22 || Math.abs(p[1] - y) > 24) continue; const d = cityDoorOf(l), u = (x - d.x) * d.nx + (y - d.y) * d.ny * .8, w = Math.abs((x - d.x) * d.ny * -1 + (y - d.y) * .8 * d.nx); if (u > -.3 && u < 1.5 && w < .55 + r) return FO_WHY.door; } return '';
}
/** A tree or a shed of the island (six tiles at most): it may stand on land you buy, and stays. A landmark may not. */
function _fogNook(tx, ty) { const thing = (x, y) => { let n = 0; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const s = foCellWhat(x * 2 + a, y * 2 + b); if (s === 'thing') n++; else if (s) return false; } return n > 2; }, seen = new Set([ty * 4096 + tx]), q = [[tx, ty]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + b) * 4096 + x + a; if (seen.has(k) || !thing(x + a, y + b)) continue; seen.add(k); if (seen.size > 6) return false; q.push([x + a, y + b]); } } return true; }
/** The vale's own garden plots (the ones with a sign and a price): they are bought at their sign, and no other purchase takes a corner of one. */
let _fogPlots = null; function _fogPlot(tx, ty) { if (!_fogPlots) { _fogPlots = new Set(); for (const s of GARDEN_LAND_SECTIONS) for (const c of s.cells || []) _fogPlots.add((c[1] >> 1) * 4096 + (c[0] >> 1)); } return _fogPlots.has(ty * 4096 + tx); }
function foTileWhy(tx, ty) {
  if (!_fogBase()) return 'sea'; const k = ty * 4096 + tx, V = _fogV(); let q = _fog.tile.get(k); if (q !== undefined && (q.v || !V)) return q.w; let w = '', soft = 0; for (let b = 0; b < 2 && !w; b++) for (let a = 0; a < 2 && !w; a++) { const s = foCellWhat(tx * 2 + a, ty * 2 + b); if (s === 'thing') soft++; else w = s; } if (!w && soft > 2 && !_fogNook(tx, ty)) w = 'thing'; if (!w && foLotDist(tx * 2 + 1, ty * 2 + 1) < 1.6) w = 'town'; if (!w && _fogPlot(tx, ty)) w = 'plot';
  if (!w && V) { let lo = 1e9, hi = -1e9; for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]]) { const h = V.found && V.found.base ? V.found.base(tx * 2 + a, ty * 2 + b) : V.height(tx * 2 + a, ty * 2 + b); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 1.15) w = 'steep'; } _fog.tile.set(k, { w, v: !!V }); return w;
}
/* ---------- whose ---------- */
function _fogLand() { if (_fog.land && _fog.landR === foRows()) return _fog.land; const M = _fog.land = new Map(); _fog.landR = foRows(); _fog.est = null; for (const k of foKeys('l.')) for (const t of foTiles(foGet(k))) M.set(t[1] * 4096 + t[0], k.slice(2)); return M; }
foOn(ks => { if (ks.has('*')) { _fog.land = _fog.est = null; return; } for (const k of ks) if (k[0] === 'l' || k[0] === 'e') { _fog.land = _fog.est = null; return; } });
function foTileOwner(tx, ty) { return _fogLand().get(ty * 4096 + tx) || ''; }
function foLandAt(x, y) { return foTileOwner(Math.floor(x / 2), Math.floor(y / 2)); }
function foEstates() {
  const M = _fogLand(); if (_fog.est) return _fog.est; const to = new Map(), find = (a) => { while (to.get(a) !== a) a = to.get(a); return a; }; for (const id of new Set(M.values())) to.set(id, id);
  for (const [k, id] of M) for (const n of [k + 1, k + 4096]) { const o = M.get(n); if (o && o !== id) { const a = find(id), b = find(o); if (a !== b) { if (a < b) to.set(b, a); else to.set(a, b); } } }
  const E = new Map(); for (const id of to.keys()) { const r = find(id); if (!E.has(r)) E.set(r, { id: r, ids: [], tiles: [], box: [1e9, 1e9, -1e9, -1e9] }); E.get(r).ids.push(id); } for (const [k, id] of M) { const e = E.get(find(id)), x = k % 4096, y = (k - x) / 4096; e.tiles.push([x, y]); e.box = [Math.min(e.box[0], x * 2), Math.min(e.box[1], y * 2), Math.max(e.box[2], x * 2 + 2), Math.max(e.box[3], y * 2 + 2)]; }
  for (const e of E.values()) { e.ids.sort(); e.row = e.ids.map(i => foGet('e.' + i)).find(Boolean) || null; e.name = (e.row && e.row.n) || foPlaceName(e.id); } return (_fog.est = [...E.values()]);
}
function foEstateOf(id) { return id ? foEstates().find(e => e.ids.includes(id)) || null : null; }
/** A name for land nobody has named yet: always the same for the same patch. */
function foPlaceName(id) { const A = ['Larks', 'Thistle', 'Copper', 'Quill', 'Fenn', 'Moss', 'Harrow', 'Plover', 'Sorrel', 'Tansy', 'Marl', 'Bracken', 'Linnet', 'Ember', 'Yarrow', 'Teasel', 'Cinder', 'Osier', 'Wren', 'Saffron'], B = ['acre', 'croft', 'field', 'holt', 'garth', 'combe', 'patch', 'rise', 'hollow', 'stead', 'leaze', 'end']; const h = foHash('land' + id); return A[h % A.length] + B[(h >>> 8) % B.length]; }
/** The tiles a new patch takes: a rounded piece round (x, y), only free ground, only what hangs together. {tiles, want, why: {steep: n, ...}} */
function foTilesFor(size, x, y) {
  const S = FO_SIZE[size]; if (!S) return null; const cx = x / 2 - .5, cy = y / 2 - .5, ok = new Map(), why = {}; let want = 0; for (let ty = Math.floor(cy - S.ry); ty <= Math.ceil(cy + S.ry); ty++) for (let tx = Math.floor(cx - S.rx); tx <= Math.ceil(cx + S.rx); tx++) { const u = Math.abs(tx - cx) / S.rx, v = Math.abs(ty - cy) / S.ry; if (u ** 3.4 + v ** 3.4 > 1) continue; want++; const w = foTileOwner(tx, ty) ? 'sold' : foTileWhy(tx, ty); if (w) why[w] = (why[w] || 0) + 1; else ok.set(ty * 4096 + tx, [tx, ty]); }
  let best = [], left = new Set(ok.keys()); while (left.size) { const k0 = left.values().next().value, q = [k0], got = []; left.delete(k0); while (q.length) { const k = q.pop(); got.push(ok.get(k)); for (const n of [k + 1, k - 1, k + 4096, k - 4096]) if (left.has(n)) { left.delete(n); q.push(n); } } if (got.length > best.length) best = got; } return { tiles: best, want, why };
}
/* ---------- the rules ---------- */
const _fogIn = (P, x, y) => foPolyDist(P, x, y) < 0, _fogMid = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
/** Do two four-cornered houses touch (with `gap` units between)? */
function foPolyMeet(A, B, gap) { for (const p of A) if (foPolyDist(B, p[0], p[1]) < gap) return true; for (const p of B) if (foPolyDist(A, p[0], p[1]) < gap) return true; const a = _fogMid(A), b = _fogMid(B); return _fogIn(B, a[0], a[1]) || _fogIn(A, b[0], b[1]); }
/** Points all over a four-cornered house, front and walls included. */
function _fogGrid(P) { const out = []; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const u = i / 4, v = j / 4, a = [P[0][0] + (P[1][0] - P[0][0]) * u, P[0][1] + (P[1][1] - P[0][1]) * u], b = [P[3][0] + (P[2][0] - P[3][0]) * u, P[3][1] + (P[2][1] - P[3][1]) * u]; out.push([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]); } return out; }
/** Why a house cannot stand there, or ''. skip: keys not to count (itself). */
/** The ground a landmark takes, as if it were a house. */
function foMarkRow(o) { const M = o && FO_MARK[o.kind]; return M ? { x: o.x, y: o.y, t: o.turn, w: Math.round(M.w * o.s), d: Math.round(M.d * o.s), pub: M.pub } : null; }
function foHouseWhy(h, skip) {
  const P = foHousePoly(h); let out = 0; for (const [x, y] of _fogGrid(P)) { const w = foCellWhat(x, y); if (w && w !== 'thing') return FO_WHY[w]; if (!h.pub && !foLandAt(x, y)) out++; } if (out > 2) return 'A house needs land of your own under all of it.'; for (const [x, y] of P) if (foLotDist(x, y) < .1) return FO_WHY.house;
  const r = Math.hypot(h.w, h.d) / 2; for (const k of foKeys('t.')) { const s = foGet(k); if (!s.startsWith('mark-') || skip && skip.has(k)) continue; const M = foMarkRow(foThing(s)); if (M && Math.hypot(M.x - h.x, (M.y - h.y) * .8) < r + Math.hypot(M.w, M.d) / 2 && foPolyMeet(P, foHousePoly(M), -.03)) return 'Something large stands there.'; }
  for (const k of foKeys('h.')) { if (skip && skip.has(k)) continue; const o = foGet(k); if (Math.hypot(o.x - h.x, (o.y - h.y) * .8) > r + Math.hypot(o.w, o.d) / 2) continue; if (foPolyMeet(P, foHousePoly(o), -.03)) return 'Another house stands there.'; }
  for (const k of foKeys('w.')) { if (skip && skip.has(k)) continue; const o = foLine(foGet(k)), T = o && FO_LINE[o.kind]; if (!T || T.cat !== 'street') continue; const w = (o.w || T.w[0] * 100) / 200; for (let i = 1; i < o.pts.length; i++) { const a = o.pts[i - 1], b = o.pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60)); for (let q = 0; q <= n; q++) if (foPolyDist(P, (a[0] + (b[0] - a[0]) * q / n) / 100, (a[1] + (b[1] - a[1]) * q / n) / 100) < w - .15) return 'That would stand in the street.'; } }
  const V = _fogV(); if (V) { let lo = 1e9, hi = -1e9; for (const [x, y] of P) { const g = V.height(x, y); lo = Math.min(lo, g); hi = Math.max(hi, g); } if (hi - lo > 2.6) return 'Too steep for a house. Level the ground a little first.'; } return '';
}
function _fogHouseAt(x, y, gone) { for (const k of foKeys('h.')) { if (gone.has(k)) continue; const o = foGet(k); if (Math.abs(o.x / 100 - x) < 12 && Math.abs(o.y / 100 - y) < 14 && _fogIn(foHousePoly(o), x, y)) return k; } return ''; }
function foCan(L) {
  if (!Array.isArray(L)) return 'That did not work.'; const gone = new Set(L.map(q => q[0])), mine = new Map(); if (!_fogBase()) return 'The map is not here yet.';
  for (const [k, v] of L) { if (v == null) { if (k[0] === 'l') { const T = foGet(k); if (T) for (const h of foKeys('h.')) if (!gone.has(h)) { const o = foGet(h); if (foLandAt(o.x / 100, o.y / 100) === k.slice(2)) return 'A house stands on it. Take the house down first.'; } } continue; }
    const p = k.split('.')[0]; if (p === 'l') { const id = k.slice(2), T = foTiles(v); for (const t of T) { const o = foTileOwner(t[0], t[1]), key = t[1] * 4096 + t[0]; if (o && o !== id && !gone.has('l.' + o) || mine.has(key)) return FO_WHY.sold; mine.set(key, 1); const w = foTileWhy(t[0], t[1]); if (w && !(foGet(k) && o === id)) return FO_WHY[w]; } }
    else if (p === 't') { const o = foThing(v), x = o.x / 100, y = o.y / 100, w = foCellWhat(x, y); if (FO_MARK[o.kind]) { const why = foHouseWhy(foMarkRow(o), gone); if (why) return why.replace('A house', 'This'); continue; } if (w === 'sea' && !/boat|buoy|float|lobster|jetty|post/.test(o.kind)) { if (foCellWhat(x, y + 1.5) === 'sea' && foCellWhat(x, y - 1.5) === 'sea') return FO_WHY.sea; } if (!o.on && !o.h && foLotDist(x, y) < -.25) return FO_WHY.house; if (!o.on && !o.h && _fogHouseAt(x, y, gone)) return FO_WHY.house; const old = foGet(k), pub = _fogPublic(o, x, y, old && foThing(old)); if (pub) return pub; }
    else if (p === 'w') { const o = foLine(v), T = FO_LINE[o.kind]; if (!T) return 'Nobody here knows how to make that.'; const wide = T.w ? (o.w || T.w[0] * 100) / 200 : .1; for (let i = 1; i < o.pts.length; i++) { const a = o.pts[i - 1], b = o.pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 70)); for (let q = 0; q <= n; q++) { const x = (a[0] + (b[0] - a[0]) * q / n) / 100, y = (a[1] + (b[1] - a[1]) * q / n) / 100; if (T.as === 'span') continue; const w = foCellWhat(x, y); if (w === 'sea' || w === 'rock' && T.as !== 'piece') return FO_WHY[w]; if (foLotDist(x, y) < wide * .8 - .05) return FO_WHY.house; if (T.cat === 'street' && _fogHouseAt(x, y, gone)) return FO_WHY.house; if (T.as === 'run' && w === 'way') return FO_WHY.way; } } }
    else if (p === 'a') { const o = foArea(v), T = FO_AREA[o.kind]; if (!T) return 'Nobody here knows how to make that.'; const P = o.pts.map(q => [q[0] / 100, q[1] / 100]), [mx, my] = _fogMid(P); for (const q of P.concat([[mx, my]])) { const w = foCellWhat(q[0], q[1]); if (w === 'sea' || w === 'rock') return FO_WHY[w]; if (T.as === 'dig' && (w === 'way' || w === 'house')) return FO_WHY[w]; if (foLotDist(q[0], q[1]) < 0) return FO_WHY.house; if (T.as === 'dig' && _fogHouseAt(q[0], q[1], gone)) return FO_WHY.house; } }
    else if (p === 'g') { const q = k.split('.'), bx = +q[1] * 8, by = +q[2] * 8, old = foGet(k) || {}; for (let i = 0; i < 64; i++) { const a = v.h ? v.h[i] : 'm', b = old.h ? old.h[i] : 'm'; if (a === b) continue; const w = foCellWhat(bx + (i & 7), by + (i >> 3)); if (w && w !== 'thing') return FO_WHY[w]; if (_fogHouseAt(bx + (i & 7) + .5, by + (i >> 3) + .5, gone)) return FO_WHY.house; } }
    else if (p === 'h') { const w = foHouseWhy(v, gone); if (w) return w; }
  } return '';
}
