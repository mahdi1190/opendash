/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 10: HOW ONE BEGINS. Nobody should have to be told where the land is or what comes after it.
     foSales()          the boards "Land for sale" that stand now: [{id, x, y, turn, at: [x, y] (the middle of the piece), town}]. Beside every town, found from the map alone, so both of you see the same;
                        a board goes when somebody buys the ground under it
     foSaleCard(s)      what E opens at a board: the sizes that fit there, their price, one button
     foStep()           the next thing worth doing for your place, or null: {id, n, of, title, say, go()}     (from the rows, so it is the same for everybody here)
   The board itself: src/vale3d/57f-found-8sale.js. The strip with the next step stands over the shelf in build mode; What now? shows the same line.
   ============================================================ */
const _fos9 = { by: new Map(), L: null, at: 0, card: null, step: '', el: null };
/** Is all of a piece of this size free on the map itself (nobody's rows asked)? */
function _fosFits(size, x, y) { const S = FO_SIZE[size], cx = x / 2 - .5, cy = y / 2 - .5; for (let ty = Math.floor(cy - S.ry); ty <= Math.ceil(cy + S.ry); ty++) for (let tx = Math.floor(cx - S.rx); tx <= Math.ceil(cx + S.rx); tx++) { const u = Math.abs(tx - cx) / S.rx, v = Math.abs(ty - cy) / S.ry; if (u ** 3.4 + v ** 3.4 <= 1 && foTileWhy(tx, ty)) return false; } return true; }
/** The public way nearest a piece, looked for along eight lines: [x, y, dx, dy, how far]. */
function _fosWay(x, y) { const c = _fogBase(); let b = null; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, dx = Math.cos(a), dy = Math.sin(a); for (let r = 6; r < 15 && !(b && r >= b[4]); r += .5) { const u = Math.floor(x + dx * r), v = Math.floor(y + dy * r / .8); if (u < 1 || v < 1 || u >= c.C || v >= c.R) break; if (c.route[v * c.C + u]) { b = [x + dx * r, y + dy * r / .8, dx, dy, r]; break; } } } return b; }
function _fosTown(t) {
  const far = (o, x, y) => Math.hypot(o.at[0] - x, (o.at[1] - y) * .8), near = (x, y) => { const d = far(t, x, y); return _ulTowns().some(o => o !== t && far(o, x, y) < d); }, out = []; for (let r = 14; r < 64 && out.length < 2; r += 3) for (let i = 0, n = Math.round(r * .9), o = gardenHash('sale' + t.id) % n; i < n && out.length < 2; i++) {
    const a = (i + o) / n * 6.2832, x = Math.round((t.at[0] + Math.cos(a) * r) / 2) * 2, y = Math.round((t.at[1] + Math.sin(a) * r / .8) / 2) * 2; if (x < 12 || y < 14 || x > GARDEN_WORLD.cols - 12 || y > GARDEN_WORLD.rows - 14 || foTileWhy(x >> 1, y >> 1) || near(x, y) || out.some(q => Math.hypot(q.at[0] - x, (q.at[1] - y) * .8) < 26) || !_fosFits('cottage', x, y)) continue;
    const w = _fosWay(x, y); if (!w) continue; let s = null; for (let k = 1; k < 3.2 && !s; k += .4) { const px = w[0] - w[2] * k, py = w[1] - w[3] * k / .8; if (!foCellWhat(px, py)) s = [px, py]; } if (!s) continue; out.push({ id: 'sale-' + t.id + '-' + out.length, x: s[0], y: s[1], turn: _foDirTurn(w[2], w[3]), at: [x, y], town: t.name });
  } return out;
}
const _fosFree = (s) => { for (let j = -2; j <= 2; j += 2) for (let i = -2; i <= 2; i += 2) if (foLandAt(s.at[0] + i, s.at[1] + j)) return false; return !foLandAt(s.x, s.y); };
function foSales() { if (_fos9.L && performance.now() - _fos9.at < 700) return _fos9.L; const L = []; for (const q of _fos9.by.values()) for (const s of q) if (_fosFree(s)) L.push(s); _fos9.at = performance.now(); return (_fos9.L = L); }
foOn(() => { _fos9.L = null; });
/* One town at a time, the nearest first, while you walk: a fraction of a moment each. */
setInterval(() => { try { if (!_gw.on || !_fogV() || !_fogBase()) return; let b = null, bd = 120; for (const t of _ulTowns()) { if (_fos9.by.has(t.id)) continue; const d = Math.hypot(t.at[0] - _gw.px, (t.at[1] - _gw.py) * .8); if (d < bd) { bd = d; b = t; } } if (b) { _fos9.by.set(b.id, _fosTown(b)); _fos9.L = null; } } catch (e) { if (!_fos9.bad) { _fos9.bad = 1; console.error('[land for sale]', e); } } }, 900);
/** Turn the view so that you look at a place over your own shoulder: it lies above the shelf, not behind it. */
function _fosFace(V, x, y) { const dx = x - _gw.px, dz = (y - _gw.py) * .8, d = Math.hypot(dx, dz); if (d < 1.5 || !V.camSet) return; V.camSet({ yaw: Math.atan2(-dx, -dz), pitch: .82 }); }
/* ---------- the card at a board ---------- */
function foSaleCard(s, size) {
  if (_foRole() === 'look') { gardenToast('You are only looking. Come back when your friend is in.', { icon: 'eye' }); return; } if (!_fob.on) foBuild(true); if (!_fob.on) return; foPickTool(null); const V = _foV(); if (V) for (const p of FO_PLANS) V.found.picture('house:' + p.id, () => {}); /* (the next shelf is ready when you get there) */ const F = FO_SIZES.map(z => { const t = foTilesFor(z.id, s.at[0], s.at[1]); return { z, t, ok: t.tiles.length >= t.want * .72, price: Math.max(1, foCost(Math.round(z.price * t.tiles.length / t.want))) }; }).filter(q => q.ok); if (!F.length) return;
  _fosFace(V, s.at[0], s.at[1]); let now = F.find(q => q.z.id === size) || F[Math.min(1, F.length - 1)]; const c = _fos9.card = foCard('fo-sale'), shut = () => { V.found.drape('land', null); V.found.drape('landf', null); }; c.setAttribute('aria-label', 'Land for sale'); const rm = c.remove.bind(c); c.remove = () => { shut(); rm(); };
  const draw = () => {
    for (const n of [...c.children]) if (!n.classList.contains('fo-x')) n.remove(); V.found.drape('land', V.found.edgeOf(now.t.tiles).map(q => { const p = V.found.soft(q, true, 2); return { line: p.concat([p[0]]), w: .2 }; }), { c: '#ffe09a', a: .95 }); V.found.drape('landf', [{ tiles: now.t.tiles }], { c: '#f4e6a0', a: .2 });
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
  { id: 'land', title: 'Choose a piece of land', say: 'Gold on the ground means it can be yours.', done: () => foKeys('l.').length > 0, go: () => _fosPick('land', { t: 'land', kind: 'plot' }) },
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
  const d = _fos9.el = _foE('div', 'fo-next'), dots = _foE('span', 'fo-dots'); dots.setAttribute('aria-label', `Step ${s.n} of ${s.of}`); for (let i = 1; i <= s.of; i++) dots.appendChild(_foE('i', i < s.n ? 'is-done' : i === s.n ? 'is-now' : '')); d.append(dots, _foE('span', 'fo-nt', null, [_foE('b', '', s.title), _foE('small', '', s.say)]), _foBtn('Let’s do it', 'arrow-right', () => s.go(), 'fo-go'), _foBtn('', 'x', () => { _foPref().noSteps = 1; _foKeep(); _fosStrip(); }, 'fo-ic', 'Do not show me what comes next')); _fob.el.insertBefore(d, _fob.hint);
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
