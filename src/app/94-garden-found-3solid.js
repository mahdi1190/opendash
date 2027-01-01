/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 3: FEET. What is built joins the map's own list of what stands (94-garden-world-1map6.js), so walking, routes, folk, pets and loose things all go round it.
     foSolids(key, bodies | null)      the 3D side says what a row puts there: [{x, z, hx, hz, c, s, round, h}] in units; shape: 1 when its own model stops you already (the box is for the folk, pets and routes); quiet: a small thing in the street that comes and goes, the walking grid is left as it is
   Ponds shut the feet's map of the ground while they are there; a stream can be waded. The cells touched are worked out again a few at a time.
   ============================================================ */
const _fos = { by: new Map(), cells: new Set(), t: 0, ponds: new Map(), pd: 0, full: null, seen: null };
function _fosCells(b) { const W = GARDEN_WORLD; for (let y = Math.max(0, Math.floor(b.y0 - .8)); y <= Math.min(W.rows - 1, Math.floor(b.y1 + .8)); y++) for (let x = Math.max(0, Math.floor(b.x0 - .8)); x <= Math.min(W.cols - 1, Math.floor(b.x1 + .8)); x++) _fos.cells.add(y * W.cols + x); if (!_fos.t) _fos.t = setTimeout(_fosRun, 60); }
function _fosEach(b, f) { const W = GARDEN_WORLD; for (let y = Math.floor(b.y0 - .2); y <= Math.floor(b.y1 + .2); y++) for (let x = Math.floor(b.x0 - .2); x <= Math.floor(b.x1 + .2); x++) if (x >= 0 && y >= 0 && x < W.cols && y < W.rows) f(y * W.cols + x); }
function foSolids(key, bodies, quiet) {
  if (!GARDEN_MAP6) return; const L = _m6Data(), old = _fos.by.get(key); if (old) { for (const b of old) { _fosEach(b, i => { const l = L.at[0][i], n = l ? l.indexOf(b) : -1; if (n >= 0) { l.splice(n, 1); if (!l.length) delete L.at[0][i]; } }); const n = L.list[0].indexOf(b); if (n >= 0) L.list[0].splice(n, 1); if (!b.quiet) _fosCells(b); } _fos.by.delete(key); }
  if (!bodies || !bodies.length) return; const out = []; for (const q of bodies) { const b = Object.assign({ kind: 'built', id: 'fo.' + key }, q, { fo: 1 }), X = b.round ? Math.max(b.hx, b.hz) : Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), Z = b.round ? X : Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c); b.x0 = b.x - X; b.x1 = b.x + X; b.y0 = (b.z - Z) / .8; b.y1 = (b.z + Z) / .8; L.list[0].push(b); _fosEach(b, i => (L.at[0][i] || (L.at[0][i] = [])).push(b)); if (quiet) b.quiet = 1; else _fosCells(b); out.push(b); } _fos.by.set(key, out);
}
/** The walking grid's own answer for a few cells, again (what _m6Prepare does for all of them). */
function _fosRun() {
  _fos.t = 0; const g = _gw.grid; if (!_fos.cells.size) return; if (!g || g.sheet || !g.shoreCells || _gw.gridJob) { _fos.t = setTimeout(_fosRun, 400); return; }
  const W = GARDEN_WORLD, C = W.cols, F = _m6Data().sdf[0], off = [.5, .25, .75, .08, .92], ok = (x, y) => _m6GridFeet(g, x, y, M6_BODY.x, M6_BODY.y) && !_gwSolidHit(x, y, M6_BODY.x, M6_BODY.y), t0 = performance.now();
  for (const i of _fos.cells) { _fos.cells.delete(i); const x = i % C, y = (i - x) / C; g.anchors.delete(i); g[i] = 1; g.shoreCells[i] = 1; if (g.shoreEdgeClear) g.shoreEdgeClear.fill(0, i * 8, i * 8 + 8); if (!(_m6Sdf(F, x + .5, y + .5) < -.9 && !gardenPropWalk(x, y))) { if (ok(x + .5, y + .5)) g[i] = 0; else if (!g.hard[i]) s: for (const v of off) for (const u of off) if (ok(x + u, y + v)) { g[i] = 0; g.anchors.set(i, { x: x + u, y: y + v }); break s; } } if (performance.now() - t0 > 3) break; }
  g.probe = {}; g.contact = {}; if (g.fieldSteer) g.fieldSteer.clear(); _gw.reach = _gw.reachA = _gw.reachJob = null; if (typeof _gpxG !== 'undefined') { _gpxG.clear(); _gpxBegun.clear(); } if (_fos.cells.size) _fos.t = setTimeout(_fosRun, 20);
}
/* ---------- ponds ---------- */
/** The ponds there are, into the feet's map of the ground: inside the edge it is shut, just as the map's own water is. */
function _fosPonds() {
  _fos.pd = 0; if (!GARDEN_MAP6) return; const L = _m6Data(), want = new Map(); for (const k of foKeys('a.')) { const v = foGet(k), o = v && foArea(v); if (o && FO_AREA[o.kind] && FO_AREA[o.kind].as === 'dig') want.set(k, v); }
  if (_fos.L !== L) { _fos.L = L; _fos.full = L.full.slice(); _fos.ponds.clear(); } const box = [], Pof = (v) => { const V = window.Vale3D, P = foArea(v).pts.map(p => [p[0] / 100, p[1] / 100]); if (V && V.found && V.found.curve) { const Q = V.found.curve(P, true, true, .6); Q.pop(); return Q; } return P; }, bx = (P) => { const b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; for (const p of P) { b.x0 = Math.min(b.x0, p[0] - 1); b.y0 = Math.min(b.y0, p[1] - 1); b.x1 = Math.max(b.x1, p[0] + 1); b.y1 = Math.max(b.y1, p[1] + 1); } return b; };
  for (const [k, v] of _fos.ponds) if (want.get(k) !== v) { box.push(bx(Pof(v))); _fos.ponds.delete(k); } for (const [k, v] of want) if (!_fos.ponds.has(k)) { box.push(bx(Pof(v))); _fos.ponds.set(k, v); } if (!box.length) return;
  const all = [..._fos.ponds.values()].map(v => { const P = Pof(v); return { P, b: bx(P) }; }), now = L.sdf[0] !== L.full ? [L.full, L.sdf[0]] : [L.full];
  for (const b of box) { for (let j = Math.max(0, Math.floor(b.y0 * 2)); j <= Math.min(M6_N - 1, Math.ceil(b.y1 * 2)); j++) for (let i = Math.max(0, Math.floor(b.x0 * 2)); i <= Math.min(M6_N - 1, Math.ceil(b.x1 * 2)); i++) { const n = j * M6_N + i, x = (i + .5) / 2, y = (j + .5) / 2; let d = _fos.full[n]; for (const q of all) if (x > q.b.x0 && x < q.b.x1 && y > q.b.y0 && y < q.b.y1) d = Math.min(d, Math.max(0, Math.min(255, Math.round(128 + 60 * (foPolyDist(q.P, x, y) - .05))))); for (const F of now) F[n] = d; } _fosCells(b); }
}
foOn(ks => {
  const V = window.Vale3D; if (V && V.found && V.found.touch) { try { V.found.touch(ks.has('*') ? '*' : ks); } catch (e) { console.error('[found]', e); } }
  if (!_fos.pd && (ks.has('*') || [...ks].some(k => k[0] === 'a'))) _fos.pd = setTimeout(_fosPonds, 0);
});
/* ---------- trunks and bushes ---------- */
/** Every tree and bush the 3D side has set out, with its own thickness: sites [{x, z, ry, size, stretch, kind, age, v}]. The map's list knows only where a tree stands, not how old it is drawn,
 *  and of the scrub at the wood's edge, the hedges and the vines it knows nothing. What gives way (fern, heather, reeds) has no body. The same for everybody: it is counted out of the map alone. */
function gardenGrown(sites) {
  const T = GARDEN_MAP6 && GARDEN_WORLD.map === 7 && window.GardenBodies7 && window.GardenBodies7.grown; if (!T) return 0; const L = _m6Data(), AGE = ['sapling', 'young', 'grown', 'old', 'giant'], C = GARDEN_WORLD.cols, was = new Map(), out = []; _fosFell.clear(); _fos.fellAt = null;
  const near = (b) => (was.get(Math.round(b.x) + ',' + Math.round(b.z)) || []).some(o => Math.abs(o.x - b.x) < .02 && Math.abs(o.z - b.z) < .02 && Math.abs(o.hx - b.hx) < .05 && Math.abs(o.hz - b.hz) < .05);
  const old = L.list[0].filter(b => b.grow); if (old.length) { const cells = new Set(); for (const b of old) { _fosEach(b, i => cells.add(i)); const k = Math.round(b.x) + ',' + Math.round(b.z); (was.get(k) || was.set(k, []).get(k)).push(b); } for (const i of cells) { const l = L.at[0][i] && L.at[0][i].filter(b => !b.grow); if (l && l.length) L.at[0][i] = l; else delete L.at[0][i]; } L.list[0] = L.list[0].filter(b => !b.grow); }
  for (const s of sites) { const t = T[s.kind]; if (!t || s.x < 0 || s.z < 0 || s.x >= C || s.z >= GARDEN_WORLD.rows * .8) continue; const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), k = s.size || 1, q = s.stretch || [1, 1, 1], b = { c, s: n, id: '', grow: 1 };
    if (typeof t[0] === 'number' && t.length === 5 && !t.low) { const r = t[Math.max(0, AGE.indexOf(s.age))] * k; Object.assign(b, { x: s.x, z: s.z, hx: r, hz: r, round: true, h: 3, kind: 'tree-' + s.kind }); }
    else if (typeof t[0] !== 'number') { const A = t[Math.max(0, AGE.indexOf(s.age))], m = A && A[(s.v || 0) % 4]; if (!m || m[3] * q[1] * k < .3) continue; const lx = m[0] * k, lz = m[1] * k, r = m[2] * k; Object.assign(b, { x: s.x + lx * c + lz * n, z: s.z - lx * n + lz * c, hx: r, hz: r, h: m[3] * q[1] * k, round: true, kind: 'bush-' + s.kind }); }   /* (a bush: by its age and which of its four shapes it has) */
    else { const lx = t[0] * q[0] * k, lz = t[1] * q[2] * k; Object.assign(b, { x: s.x + lx * c + lz * n, z: s.z - lx * n + lz * c, hx: t[2] * q[0] * k, hz: t[3] * q[2] * k, h: t[4] * q[1] * k, round: !!t[5], kind: 'bush-' + s.kind }); if (b.h < .3) continue; }
    _m6Put(L, 0, b); out.push(b); if (!near(b)) _fosCells(b); }
  const now = new Set(out.map(b => Math.round(b.x) + ',' + Math.round(b.z))); for (const [k, l] of was) if (!now.has(k)) for (const b of l) _fosCells(b); let k = out.length; for (const b of out) k = (k * 31 + Math.round(b.x * 20) + Math.round(b.z * 20) * 7) % 1e9; _fos.grew = k; return out.length;
}
/* ---------- wild trees that made room ---------- */
const _fosFell = new Map();   // the body of a tree that stands aside -> where it was
/** The same by the cells they stood in: cell -> bodies. */
function _fosFellAt() { if (_fos.fellAt) return _fos.fellAt; const M = _fos.fellAt = new Map(); for (const b of _fosFell.keys()) _fosEach(b, i => (M.get(i) || M.set(i, []).get(i)).push(b)); return M; }
/** The trees (their feet, [x, z] in units) that stand aside now: their trunks stop nobody. Those that are back stop you again. */
function foFelled(list) {
  if (!GARDEN_MAP6) return; _fos.fellAt = null; const L = _m6Data(), want = new Set(); for (const [x, z] of list) for (const b of L.at[0][Math.floor(z / .8) * GARDEN_WORLD.cols + Math.floor(x)] || []) if (/^(tree|bush|shrub|hedge|gorse|bramble)/.test(b.kind || '') && Math.hypot(b.x - x, b.z - z) < .4) want.add(b);
  for (const b of want) if (!_fosFell.has(b)) { _fosEach(b, i => { const l = L.at[0][i], n = l ? l.indexOf(b) : -1; if (n >= 0) { l.splice(n, 1); if (!l.length) delete L.at[0][i]; } }); _fosFell.set(b, 1); _fosCells(b); }
  const by = new Map(); for (const p of list) { const k = Math.floor(p[0]) + ',' + Math.floor(p[1]); (by.get(k) || by.set(k, []).get(k)).push(p); } const still = (b) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of by.get((Math.floor(b.x) + i) + ',' + (Math.floor(b.z) + j)) || []) if (Math.hypot(b.x - p[0], b.z - p[1]) < .45) return true; return false; };
  for (const b of [..._fosFell.keys()]) if (!want.has(b) && !still(b)) { _fosEach(b, i => (L.at[0][i] || (L.at[0][i] = [])).push(b)); _fosFell.delete(b); _fosCells(b); }
}
