/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 10: HOW ONE BEGINS. Nobody should have to be told where the land is or what comes after it.
     foSales()          the boards "Land for sale" that stand now: [{id, x, y, turn, at: [x, y] (the middle of the piece), town}]. Beside every town, found from the map alone, so both of you see the same;
                        a board goes when somebody buys the ground under it
     foSaleCard(s)      what E opens at a board: the sizes that fit there, their price, one button
     foStep()           the next thing worth doing for your place, or null: {id, n, of, title, say, go()}     (from the rows, so it is the same for everybody here)
   The board itself: src/vale3d/57f-found-8sale.js. The strip with the next step stands over the shelf in build mode; What now? shows the same line.
   ============================================================ */
const _fos9 = { by: new Map(), box: new Map(), job: null, L: null, at: 0, card: null, step: '', el: null };
/** How much of a piece of this size is free on the map itself (nobody's rows asked): 0 to 1. The card at the board sells from .72 on. */
function _fosFits(size, x, y) { let n = 0, all = 0; const S = FO_SIZE[size], cx = x / 2 - .5, cy = y / 2 - .5; for (let ty = Math.floor(cy - S.ry); ty <= Math.ceil(cy + S.ry); ty++) for (let tx = Math.floor(cx - S.rx); tx <= Math.ceil(cx + S.rx); tx++) { const u = Math.abs(tx - cx) / S.rx, v = Math.abs(ty - cy) / S.ry; if (u ** 3.4 + v ** 3.4 > 1) continue; all++; if (!foTileWhy(tx, ty)) n++; } return n / all; }
/** Does something grow there in rows or beds (the map's own fields)? */
function _fosField(x, y) { const P = window.GardenCity7; for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 4], [0, -4]]) for (const p of (P && P.plants) || []) { if (!p.poly) continue; const b9 = (_fos9.box.get(p) || _fos9.box.set(p, [Math.min(...p.poly.map(q => q[0])), Math.min(...p.poly.map(q => q[1])), Math.max(...p.poly.map(q => q[0])), Math.max(...p.poly.map(q => q[1]))]).get(p)); if (x + a > b9[0] && x + a < b9[2] && y + b > b9[1] && y + b < b9[3] && foPolyDist(p.poly, x + a, y + b) < 0) return true; } return false; }
/** Nothing of the MAP stands there (what was put up since, a rope or a board or somebody's wall, is not asked: it is not the same for everybody at every moment). */
function _fosOpen(x, y) { const L = _m6Data(), z = y * .8; if (_m6Sdf(L.sdf[0], x, y) < .25 || _fogPlot(x >> 1, y >> 1)) return false; for (const b of L.at[0][Math.floor(y) * GARDEN_WORLD.cols + Math.floor(x)] || []) { if (b.fo) continue; const dx = x - b.x, dz = z - b.z; if (b.round ? Math.hypot(dx, dz) < Math.max(b.hx, b.hz) + .3 : Math.abs(dx * b.c - dz * b.s) < b.hx + .3 && Math.abs(dx * b.s + dz * b.c) < b.hz + .3) return false; } return true; }
/** The way in to a piece: on foot from its middle over open ground to the nearest public way (no wall, house, water, plot or step in the ground on it), at most 20 units off.
 *  The board's place on it, a step beside the way, and where the way is from there: [x, y, dx, dy, how far], or null. */
function _fosWay(x, y) {
  const c = _fogBase(), V = _fogV(), H = V ? (V.found && V.found.base || V.height) : () => 0, C = c.C, k0 = Math.floor(y) * C + Math.floor(x), was = new Map([[k0, -1]]), far = new Map([[k0, 0]]), Q = [[k0]], at = (k) => [k % C + .5, Math.floor(k / C) + .5];
  for (let d = 0; d < 100; d++) for (const k of Q[d] || []) {   // (rings a fifth of a unit wide: the shortest way first)
    if (far.get(k) !== d) continue; const [u, v] = at(k);
    if (c.route[k]) { const P = []; for (let q = k; q >= 0; q = was.get(q)) P.push(at(q)); for (let i = 1; i < P.length; i++) { const e = Math.hypot(P[i][0] - u, (P[i][1] - v) * .8); if (e > 4) break; if (e > 1.3 && !foCellWhat(...P[i]) && !foShared(...P[i])) return [P[i][0], P[i][1], (u - P[i][0]) / e, (v - P[i][1]) * .8 / e, d / 5]; } return null; }
    const h = H(u, v); for (const [a, b, w] of [[1, 0, 5], [-1, 0, 5], [0, 1, 4], [0, -1, 4]]) { const m = k + b * C + a, e = d + w; if (far.has(m) && far.get(m) <= e || /sea|water|rock|house/.test(foCellWhat(u + a, v + b)) || !_fosOpen(u + a, v + b) || Math.abs(H(u + a, v + b) - h) > .6) continue; far.set(m, e); was.set(m, k); (Q[e] || (Q[e] = [])).push(m); }
  } return null;
}
/** A town's boards, two at most: the whole country that is nearer to it than to any other town is looked over, a ring a step (a generator: the page gives it a few ms at a time).
 *  Near and free all over is best; a piece that lacks a corner is sold as the card sells it. Never in a field. */
function* _fosTown(t) {
  const far = (o, x, y) => Math.hypot(o.at[0] - x, (o.at[1] - y) * .8), others = _ulTowns().filter(o => o !== t), L = [], seen = new Set(), out = [];
  for (let r = 12; r < 64; r += 2) { for (let i = 0, n = Math.round(r * 3); i < n; i++) {
    if (!(i % 8)) yield; const a = i / n * 6.2832, x = Math.round((t.at[0] + Math.cos(a) * r) / 2) * 2, y = Math.round((t.at[1] + Math.sin(a) * r / .8) / 2) * 2, k = y * 1024 + x; if (seen.has(k)) continue; seen.add(k); if (x < 12 || y < 14 || x > GARDEN_WORLD.cols - 12 || y > GARDEN_WORLD.rows - 14 || foTileWhy(x >> 1, y >> 1)) continue;
    const d = far(t, x, y), f = _fosFits('cottage', x, y); if (f < .8 || others.some(o => far(o, x, y) < d) || _fosField(x, y)) continue; L.push([d + (1 - f) * 60, x, y, f]);
  } }
  L.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); yield;
  for (const [, x, y, f] of L) {
    if (out.length > 1) break; if (out.length && f < 1 || out.some(q => Math.hypot(q.at[0] - x, (q.at[1] - y) * .8) < 26)) continue; const w = _fosWay(x, y); if (!w) continue;
    yield; out.push({ id: 'sale-' + t.id + '-' + out.length, x: w[0], y: w[1], turn: _foDirTurn(w[2], w[3]), at: [x, y], town: t.name });
  } return out;
}
const _fosFree = (s) => { for (let j = -2; j <= 2; j += 2) for (let i = -2; i <= 2; i += 2) if (foLandAt(s.at[0] + i, s.at[1] + j)) return false; return !foLandAt(s.x, s.y); };
function foSales() { if (_fos9.L && performance.now() - _fos9.at < 700) return _fos9.L; const L = [], all = []; for (const t of _ulTowns()) for (const s of _fos9.by.get(t.id) || []) { if (all.some(q => Math.hypot(q.at[0] - s.at[0], (q.at[1] - s.at[1]) * .8) < 20)) continue; /* (two towns never sell the same field; in the towns' own order, so both of you see the same one) */ all.push(s); if (_fosFree(s)) L.push(s); } _fos9.at = performance.now(); return (_fos9.L = L); }
foOn(() => { _fos9.L = null; });
/* One town at a time, the nearest first, while you walk: two ms at a time, never longer. */
setInterval(() => { try { if (!_gw.on || !_fogV() || !_fogBase()) return; let J = _fos9.job; if (!J) { let b = null, bd = 120; for (const t of _ulTowns()) { if (_fos9.by.has(t.id)) continue; const d = Math.hypot(t.at[0] - _gw.px, (t.at[1] - _gw.py) * .8); if (d < bd) { bd = d; b = t; } } if (!b) return; J = _fos9.job = { id: b.id, it: _fosTown(b) }; } const t0 = performance.now(); let q; do q = J.it.next(); while (!q.done && performance.now() - t0 < 2); if (q.done) { _fos9.by.set(J.id, q.value); _fos9.job = _fos9.L = null; } } catch (e) { _fos9.job = null; if (!_fos9.bad) { _fos9.bad = 1; console.error('[land for sale]', e); } } }, 120);
/** Turn the view so that you look at a place over your own shoulder: it lies above the shelf, not behind it. */
function _fosFace(V, x, y) { const dx = x - _gw.px, dz = (y - _gw.py) * .8, d = Math.hypot(dx, dz); if (d < 1.5 || !V.camSet) return; V.camSet({ yaw: Math.atan2(-dx, -dz), pitch: .82 }); }
/* ---------- the card at a board ---------- */
function foSaleCard(s, size) {
  if (_foRole() === 'look') { gardenToast('You are only looking. Come back when your friend is in.', { icon: 'eye' }); return; } if (!_fob.on) foBuild(true); if (!_fob.on) return; foPickTool(null); const V = _foV(); if (V) for (const p of FO_PLANS) V.found.picture('house:' + p.id, () => {}); /* (the next shelf is ready when you get there) */ const F = FO_SIZES.map(z => { const t = foTilesFor(z.id, s.at[0], s.at[1]); return { z, t, ok: t.tiles.length >= t.want * .72, price: Math.max(1, foCost(Math.round(z.price * t.tiles.length / t.want))) }; }).filter(q => q.ok); if (!F.length) return;
  _fosFace(V, s.at[0], s.at[1]); let now = F.find(q => q.z.id === size) || F[Math.min(1, F.length - 1)]; const c = _fos9.card = foCard('fo-sale'), shut = () => { V.found.drape('land', null); V.found.drape('landf', null); }; c.setAttribute('aria-label', 'Land for sale'); const rm = c.remove.bind(c); c.remove = () => { shut(); rm(); };
  const draw = () => {
    for (const n of [...c.children]) if (!n.classList.contains('fo-x')) n.remove(); V.found.drape('land', V.found.edgeOf(now.t.tiles).map(q => { const p = V.found.soft(q, true, 2); return { line: p.concat([p[0]]), w: .2 }; }), { c: V.found.toneOf('good'), a: .95 }); V.found.drape('landf', [{ tiles: now.t.tiles }], { c: V.found.toneOf('good'), a: .2 });
    c.append(_foE('h2', '', 'Land for sale'), _foE('p', '', `Near ${s.town}, with the road at the gate. Build on it, plant it, or begin a town. Friends can build here with you.`)); const g = _foE('div', 'fo-sizes'); for (const q of F) { const b = _foE('button', 'fo-size' + (q === now ? ' is-on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', String(q === now)); b.append(_foE('b', '', q.z.name), _foE('span', '', q.price + (q.price === 1 ? ' coin' : ' coins')), _foE('small', '', q.z.say)); b.addEventListener('click', () => { now = q; gardenSfx('tab'); draw(); }); g.appendChild(b); } c.appendChild(g);
    const row = _foE('div', 'fo-row'); row.append(_foBtn('Buy the ' + now.z.name.toLowerCase(), 'check', buy, 'fo-go')); c.appendChild(row);
  }, buy = () => {
    const t = foTilesFor(now.z.id, s.at[0], s.at[1]), id = foUid('l'), l = Object.assign(foLandOf(t.tiles), { k: now.z.id, d: _gdToday(), p: now.price }); if (foMe() !== 'host') l.b = foMe(); const r = foEdit([['l.' + id, l]], { label: now.z.name.toLowerCase(), cost: now.price }); if (!r.ok) { gardenSfx('cant'); _foHear(r.msg, true); return; }
    c.remove(); gardenSfx('buy'); const e = foEstateOf(id); _foHear(`The land is yours. For now it is called ${e.name}.`); const n = foStep(); if (n && n.id === 'house') n.go(); else foDeed(e.id);
  }; draw(); gardenSfx('open'); const go = c.querySelector('.fo-go'); if (go) go.focus({ preventScroll: true });
}
document.addEventListener('opendash:found-build', ev => { if (!ev.detail.on && _fos9.card) { _fos9.card.remove(); _fos9.card = null; } });
/* ---------- what comes next ---------- */
const _fosWays = () => foKeys('w.').some(k => { const o = foLine(foGet(k)), F = o && FO_LINE[o.kind]; return F && F.as === 'way' && F.cat !== 'street' && !/-e\d+$/.test(k); }), _fosThings = (re) => foKeys('t.').some(k => re.test(String(foGet(k)).split('|', 1)[0])), _fosStreet = () => foKeys('w.').some(k => { const o = foLine(foGet(k)), F = o && FO_LINE[o.kind]; return F && F.cat === 'street'; });
const _fosPick = (ch, tool) => { if (!_fob.on) foBuild(true); if (!_fob.on) return; _fob.ch = ch; _fob.q = ''; if (_fob.search) _fob.search.value = ''; if (tool) foPickTool(tool); _foShelf(); };
const FO_STEPS = Object.freeze([
  { id: 'land', title: 'Choose a piece of land', say: 'Green on the ground means it can be yours.', done: () => foKeys('l.').length > 0, go: () => _fosPick('land', { t: 'land', kind: 'plot' }) },
  { id: 'house', title: 'Put up your house', say: 'Eight to begin from. Walls, roof and colours change on the card.', done: () => foKeys('h.').length > 0, go: () => _fosPick('house', { t: 'house', kind: 'cottage' }) },
  { id: 'tree', title: 'Plant a tree', say: 'It will be taller than the house one day.', done: () => _fosThings(/^tree-/), go: () => _fosPick('tree', { t: 'thing', kind: 'tree-apple' }) },
  { id: 'lamp', title: 'Put a lamp by the door', say: 'It lights itself at dusk.', done: () => _fosThings(/lamp|lantern/), go: () => _fosPick('light', null) },
  { id: 'path', title: 'Lay a path', say: 'Press and draw it. It follows the ground.', done: _fosWays, go: () => _fosPick('path', { t: 'line', kind: 'path-gravel' }) },
  { id: 'street', title: 'Lay a street', say: 'Then one button lines it with houses.', done: _fosStreet, go: () => _fosPick('street', { t: 'line', kind: 'lane' }) },
  { id: 'flag', title: 'Raise a flag', say: 'Give the place a name and people will come and live here.', done: () => foKeys('s.').length > 0, go: () => { const e = foEstates().slice().sort((a, b) => b.tiles.length - a.tiles.length)[0]; if (!_fob.on) foBuild(true); if (e) foDeed(e.id); } },
  { id: 'folk', title: 'Make room for the first family', say: 'A finished house that is nobody’s, a lamp and a tree. Then they come and look.', done: () => foKeys('v.').length > 0, go: () => _fosPick('house', { t: 'house', kind: 'timber' }) },
]);
function foStep() { const i = FO_STEPS.findIndex(s => !s.done()); return i < 0 ? null : Object.assign({ n: i + 1, of: FO_STEPS.length }, FO_STEPS[i]); }
function _fosStrip() {
  if (!_fob.on || !_fob.el || !_fob.opts) { _fos9.el = null; return; } const s = _foPref().noSteps ? null : foStep(), busy = !!(_fob.tool || _fob.sel), key = s && !busy ? s.id : ''; if (_fos9.el && !_fos9.el.isConnected) { _fos9.el = null; _fos9.step = ''; } if (key === _fos9.step) return; if (_fos9.el) { _fos9.el.remove(); _fos9.el = null; } _fos9.step = key; if (!key) return;
  _fos9.el = _foE('div', 'fo-next', null, [_foE('span', 'fo-nt', null, [_foE('b', '', s.title + '. '), _foE('span', '', s.say)]), _foBtn('Go', 'arrow-right', () => s.go(), 'fo-go'), _foBtn('', 'x', () => { _foPref().noSteps = 1; _foKeep(); _fosStrip(); }, 'fo-ic', 'Do not show me what comes next')]); _fob.el.insertBefore(_fos9.el, _fob.hint);
}
setInterval(() => { try { _fosStrip(); } catch (e) { if (!_fos9.bad2) { _fos9.bad2 = 1; console.error('[found steps]', e); } } }, 250);
Promise.resolve().then(() => {
  /* eslint-disable no-func-assign */
  if (typeof gardenRoomActRows === 'function') { const f = gardenRoomActRows; gardenRoomActRows = function (px, py) { const L = f(px, py); if (_fob.on || _fop.on) return L; for (const s of foSales()) if (Math.hypot(s.x - px, (s.y - py) * .8) < 1.8) L.push({ act: 'fo:' + s.id, key: 'fo:' + s.id, id: 'fo:' + s.id, src: s.id, kind: 'town', x: s.x, y: s.y, stand: { x: px, y: py }, pri: .6, words: 'Look at the land for sale', run: () => foSaleCard(s) }); return L; }; }
  /* eslint-enable no-func-assign */
  if (typeof nowAdd === 'function') nowAdd('land', (C) => {
    const s = foStep(); if (!s) return []; if (s.id === 'land') { const q = C.near(foSales())[0]; return [q ? { k: 'fo:land', kind: 'land', icon: 'sprout', title: 'Buy a piece of land', why: `There is a board up near ${q.town}: a cottage garden for ${foCost(FO_SIZE.cottage.price)} coins. What becomes of it is up to you.`, x: q.x, y: q.y, top: 1, two: 1 } : { k: 'fo:land', kind: 'land', icon: 'sprout', title: 'Buy a piece of land', why: 'Anywhere that is nobody’s. Point at it, and it is yours.', top: 1, two: 1, act: 'Choose it', run: s.go }]; }
    const e = foEstates().slice().sort((a, b) => _nowFar(a.box[0], a.box[1]) - _nowFar(b.box[0], b.box[1]))[0]; if (!e) return []; const x = (e.box[0] + e.box[2]) / 2, y = (e.box[1] + e.box[3]) / 2, near = _nowFar(x, y) < 14; return [Object.assign({ k: 'fo:' + s.id, kind: 'land', icon: 'hammer', title: s.title, why: `${e.name}. ${s.say}`, top: s.n < 6 ? 1 : 0, two: 1 }, near ? { act: 'Build', run: s.go } : { x, y })];
  });
});
