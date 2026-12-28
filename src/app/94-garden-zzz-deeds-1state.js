/* ============================================================
   WHAT YOUR DAY DOES TO THE VALE, the page side.
     dwNow()          {F, S: what stands, left: parcels not opened yet, spot} or null (a friend's garden, the Fun level off, no garden yet)
     dwSpot()         where it all stands: {x, y, name, door}. Your largest town, else a house of your own, else your land, else the house you live in
     dwPlace(id, i)   the free place for one piece near there, kept while it stays free: {x, y, turn}
     dwOpen()         opens the next parcel
     dwGo(x, y)       opens the garden with you standing there
   The bodies: src/vale3d/57h-deeds.js. The rules and the privacy note: 94-garden-zzz-deeds-0rules.js.
   ============================================================ */
const _dw = { at: 0, now: null, spot: null, spotSig: '', spotAt: 0, slots: new Map(), had: null, day: '', carts: 0, sync: 0, bad: 0 };
const _dwMine = () => typeof _foRole === 'function' && _foRole() === 'own' && !gpVisiting();
function dwNow(fresh) {
  const t = performance.now(); if (!fresh && _dw.at && t - _dw.at < 3000) return _dw.now; _dw.at = t; _dw.now = null;
  try {
    if (!_dwMine() || !state.garden || !state.garden.since || gardenFun() === 'off') return null; if (typeof gardenAffordReady === 'function' && !gardenAffordReady(6)) { _dw.at = 0; return null; }   /* (what stands in the garden is being read a little at a time: all at once it stopped the page for most of a second) */ const F = dwFacts(); if (!F) return null; const spot = dwSpot(); if (!spot) return null;
    const S = dwStands(F), today = _gdToday(); let open = 0; for (let n = 1; n <= 5; n++) if (_dwOpened(today, n)) open++;
    _dw.now = { F, S, left: Math.max(0, S.parcels - open), spot, day: today };
  } catch (e) { if (!_dw.bad) { _dw.bad = 1; console.error('[deeds]', e); } } return _dw.now;
}
const _dwKey = (day, n) => 'dw.' + n + '.' + day, _dwOpened = (day, n) => { const g = _gdG(), k = _dwKey(day, n); return !!(g.led['plg.' + k] || g.seen['pl.gr.' + k]); };
/* ---------- where ---------- */
function dwSpot() {
  const t = performance.now(); if (_dw.spot && t - _dw.spotAt < 8000) return _dw.spot; _dw.spotAt = t; let r = null;
  const towns = foTowns().slice().sort((a, b) => b.people - a.people || b.houses.length - a.houses.length || (a.id < b.id ? -1 : 1))[0], hs = foKeys('h.').map(k => [k, foGet(k)]).filter(q => foHouseDone(q[1]) >= 1), own = hs.find(q => q[1].lk === 'u') || hs[0];
  if (towns) r = { x: towns.x, y: towns.y, name: towns.row.n, r0: 4.6, key: 's' + towns.id };
  else if (own) { const v = own[1], a = v.t * Math.PI / 180, f = v.d / 200 + 1.6; r = { x: v.x / 100 - Math.sin(a) * f, y: v.y / 100 + Math.cos(a) * f / .8, name: 'your house', r0: 1, key: own[0] }; }
  else { const l = foKeys('l.')[0]; if (l) { const T = foTiles(foGet(l)); let x = 0, y = 0; for (const q of T) { x += (q[0] + .5) * FO_TILE; y += (q[1] + .5) * FO_TILE; } if (T.length) r = { x: x / T.length, y: y / T.length, name: 'your land', r0: 1, key: l }; } }
  if (!r) { const H = gardenHouseMine(); if (H && H.door) { const X = H.door.x, Y = H.door.y, q = [[0, 1.9], [0, -1.9], [1.6, 0], [-1.6, 0]].find(d => !foCellWhat(X + d[0], Y + d[1]) && !foCellWhat(X + d[0] * 1.6, Y + d[1] * 1.6)) || [0, 1.9]; r = { x: X + q[0], y: Y + q[1], name: 'your door', r0: .9, key: 'home' }; } }
  if (!r) return (_dw.spot = null); const sig = r.key + '|' + Math.round(r.x * 10) + '|' + Math.round(r.y * 10); if (sig !== _dw.spotSig) { _dw.spotSig = sig; _dw.slots.clear(); _dw.sync++; } return (_dw.spot = r);
}
/** Is a piece w across free to stand here? Not on streets, houses, things, beds, plants, water or a slope. */
function dwFree(x, y, w, me) {
  const V = window.Vale3D; if (!V || !V.height) return false; const h0 = V.height(x, y);
  for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const px = x + a * w, py = y + b * w / .8; if (foCellWhat(px, py) || Math.abs(V.height(px, py) - h0) > .22 * Math.max(1, w)) return false; }
  if (foWayNear(x, y, w + .25)) return false; if (V.waterY && V.waterY(x, y) > h0 + .02) return false;
  const far = (px, py) => Math.hypot(px - x, (py - y) * .8), occ = gardenModel().occ; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (occ && occ.get(Math.floor(x + i * w) + ',' + Math.floor(y + j * w))) return false;
  for (const k of foKeys('t.')) { const p = foGet(k).split('|'), px = +p[1] / 100, py = +p[2] / 100, K = Math.abs(px - x) < 9 && Math.abs(py - y) < 10 && V.found.kindOf(p[0]); if (K && far(px, py) < w + Math.max(K.w, K.d) * .5 + .15) return false; }
  for (const k of foKeys('h.')) { const v = foGet(k); if (Math.abs(v.x / 100 - x) < 16 && Math.abs(v.y / 100 - y) < 18 && foPolyDist(foHousePoly(v), x, y) < w + 1.1) return false; }
  for (const k of foKeys('w.').concat(foKeys('a.'))) { const o = k[0] === 'w' ? foLine(foGet(k)) : foArea(foGet(k)); if (!o || Math.abs(o.pts[0][0] / 100 - x) > 40 || Math.abs(o.pts[0][1] / 100 - y) > 45) continue; const P = o.pts.map(p => [p[0] / 100, p[1] / 100]); if (k[0] === 'w') { const q = _foNearSeg(P, x, y); if (q && q.d < w + .3) return false; } else if (foPolyDist(P, x, y) < w) return false; }
  for (const [k, q] of _dw.slots) if (k !== me && q && far(q.x, q.y) < w + q.w + .2) return false;
  for (const s of _dwGrown()) if (s.on !== false && Math.hypot(s.x - x, s.z - y * .8) < w + Math.min(s.R || .5, 1.6) * .7) return false; return true;
}
/** The wild trees, hedges and bushes round the spot, asked for once in a while. */
function _dwGrown() { const P = _dw.spot, V = window.Vale3D, t = performance.now(); if (_dw.grown && _dw.grownKey === (P && P.key) && t - _dw.grownAt < 14000) return _dw.grown; _dw.grownAt = t; _dw.grownKey = P && P.key; return (_dw.grown = P && V && V.forest && V.forest.sites ? V.forest.sites.filter(s => Math.abs(s.x - P.x) < 18 && Math.abs(s.z / .8 - P.y) < 22) : []); }
/* piece: [how wide it is, the first ring it may stand on, which way it is looked for] */
const DW_PIECE = Object.freeze({ parcel: [.34, 0, .4], band: [1.35, 2.6, 2.1], tree: [1.7, 3.4, 5.4], board: [1.9, 2.8, 3.7], pennant: [1.7, 3, .9], lamp: [.22, 2, 0], doves: [.8, 2.2, 4.6] });
const _dwSeen = (P, x, y) => { if (P.key !== 'home' && !foLandAt(x, y)) return false; const H = foKeys('h.').map(foGet).filter(v => Math.abs(v.x / 100 - x) < 20 && Math.abs(v.y / 100 - y) < 22).map(foHousePoly); for (let i = 0; i <= 8; i++) { const a = P.x + (x - P.x) * i / 8, b = P.y + (y - P.y) * i / 8; if (P.key !== 'home' && H.some(q => foPolyDist(q, a, b) < .1) || i > 1 && foCellWhat(a, b) === 'house') return false; } return true; };
function dwPlace(id, i) {
  const key = id + (i || 0), have = _dw.slots.get(key); if (have !== undefined) return have; const P = dwSpot(), D = DW_PIECE[id]; if (!P || !D) return null; let out = null;
  for (let pass = 0; pass < 2 && !out; pass++) for (let ring = pass ? 0 : -3; ring < 9 && !out; ring++) for (let a = 0; a < 16; a++) {   // (first where you would look: on your own land, no house between it and the flag)
    const d = P.r0 + D[1] + ring * .9; if (d < 1.4 + D[0]) continue; const t = D[2] + (id === 'lamp' ? (i || 0) * .785 : (i || 0) * .5) + (a & 1 ? -1 : 1) * Math.ceil(a / 2) * .3, x = P.x + Math.sin(t) * d, y = P.y + Math.cos(t) * d / .8; if (!pass && !_dwSeen(P, x, y) || !dwFree(x, y, D[0], key)) continue; out = { x, y, w: D[0], turn: Math.round(Math.atan2(x - P.x, (P.y - y) * .8) * 180 / Math.PI) }; break; }
  _dw.slots.set(key, out); return out;
}
/** Every so often: does each piece still stand clear of what has been built since? */
function dwAgain() { let n = 0; for (const [k, q] of [..._dw.slots]) if (!q || !dwFree(q.x, q.y, q.w, k)) { _dw.slots.delete(k); n++; } if (n) _dw.sync++; return n; }
/* ---------- the parcels ---------- */
function dwOpen() {
  const N = dwNow(true); if (!N || !N.left) return false; let n = 1; while (n <= 5 && _dwOpened(N.day, n)) n++; const [what, words] = dwBox(N.day, n), items = Object.assign({}, what); let say = words;
  if (items.seed) { delete items.seed; const L = _gdSeedPool(p => p.rarity === 'common'), p = L.length ? L[gpDayHash('seed' + n, N.day) % L.length] : null; if (p) { items['seed:' + p.id] = 1; say = 'a packet of ' + p.name.toLowerCase() + ' seed'; } else items.fertiliser = 1; }
  if (!gpGrant(_dwKey(N.day, n), items)) return false; _dw.at = 0; _dw.sync++; gardenSfx('open'); gardenToast('In the parcel: ' + say + '.', { icon: 'package' }); gardenTickSoon(); if (typeof ulCount === 'function') ulCount('parcel'); return true;
}
/* ---------- things to do beside them ---------- */
const DW_BAND = Object.freeze(['They bow without stopping. It is the most professional thing about them.', '“This one is called ‘It Will Do’,” says the fiddle. It does.', 'They know four tunes. This is the fifth.', 'The drummer nods at you as one working person to another.']);
function dwRows() {
  const N = dwNow(); if (!N || typeof gardenLayer === 'function' && gardenLayer()) return []; const out = [], x = _gw.px, y = _gw.py, near = (q, r) => q && Math.hypot(q.x - x, (q.y - y) * .8) < r, row = (key, words, q, run) => out.push({ key: 'dw:' + key, src: 'dw:' + key, act: 'way', kind: 'dw-' + key, words, name: '', x: q.x, y: q.y, pri: 2.1, run: () => { run(); return true; } });
  if (N.left) for (let i = 0; i < N.left; i++) { const q = dwPlace('parcel', i); if (near(q, 1.5)) { row('parcel', N.left > 1 ? `Open a parcel (${N.left})` : 'Open the parcel', q, dwOpen); break; } }
  if (N.S.band) { const q = dwPlace('band'); if (near(q, 2.8)) row('band', 'Put a coin in the case', q, () => { if (gardenWallet().coins < 1) { gardenToast('You have no coin on you. They play on, louder.', { icon: 'music' }); return; } _foPurse(-1); gardenSfx('coin'); _dw.bow = performance.now(); gardenToast(DW_BAND[(Math.floor(performance.now() / 1000)) % DW_BAND.length], { icon: 'music' }); }); }
  if (N.S.tree) { const q = dwPlace('tree'); if (near(q, 1.9)) row('tree', 'Read the label', q, () => { const n = N.F.streak, next = DW_TREE.find(d => d > n); gardenToast(`${n === 1 ? 'Planted today' : n + ' days in a row'}, says the label.${next ? ` It will be bigger at ${next}.` : ' It has finished growing and is thinking.'}`, { icon: 'tree-pine' }); }); }
  if (N.S.board) { const q = dwPlace('board'); if (near(q, 2.4)) row('board', 'Read the board', q, () => gardenToast('“This week has been looked at in advance.” Underneath, smaller: “Do not let it notice.”', { icon: 'clipboard-list' })); }
  return out;
}
{ const near0 = gartActNearby; gartActNearby = function () { const L = near0.apply(this, arguments); if (typeof _gw === 'undefined' || !_gw.on || typeof gardenRiding === 'function' && gardenRiding()) return L; let mine = []; try { mine = dwRows(); } catch (e) { if (!_dw.bad) { _dw.bad = 1; console.error('[deeds]', e); } } return mine.length ? mine.concat(L) : L; }; }   // eslint-disable-line no-func-assign
/* ---------- go there ---------- */
/** The garden, with you standing at a place (cells). From Home, from the notice board, from the catalogue. */
function dwGo(x, y) {
  if (typeof gardenPopupClose === 'function') try { gardenPopupClose(); } catch (e) { /* none open */ } if (gpVisiting()) return; setView('garden'); const t0 = performance.now();
  const step = () => {
    if (state.view !== 'garden' && performance.now() - t0 > 1500) return; if (typeof _gw === 'undefined' || !_gw.on || !_gw.box || !_gw.box.isConnected || performance.now() - t0 < 250) { if (performance.now() - t0 < 60000) setTimeout(step, 200); return; }
    if (typeof _grm !== 'undefined' && _grm.on ) { gardenToast('Come outside first, and try again.', { icon: 'door-open' }); return; } if (typeof gardenRiding === 'function' && gardenRiding()) { gardenToast('You are on the move. Get off first, and try again.', { icon: 'train-front' }); return; }
    let at = { x, y }; try { if (!_gwFree(x, y)) { let b = null; for (let r = 1; r < 9 && !b; r += .7) for (let a = 0; a < 12 && !b; a++) { const px = x + Math.sin(a * .524) * r, py = y + Math.cos(a * .524) * r; if (_gwFree(px, py)) b = { x: px, y: py }; } if (b) at = b; } } catch (e) { /* as asked */ }
    try { if (typeof gardenDive === 'function') gardenDive(false); if (typeof gardenHeightOutOfWater === 'function') gardenHeightOutOfWater(); } catch (e) { /* dry already */ }
    gardenLayerGo(0, at.x, at.y); const V = window.Vale3D; if (V && V.stage && V.stage.cam) V.stage.cam.init = false;
  }; step();
}
/* ---------- the day goes on ---------- */
document.addEventListener('opendash:game', (e) => { const k = e.detail && e.detail.kind; if (k === 'level') { _dw.rockets = (_dw.rockets || 0) + 1; } _dw.at = 0; });
/** Something new since you looked: one quiet line for each kind a day, and the carter sets out if you are there to see him. */
function _dwTick() {
  if (document.hidden) return; const N = dwNow(); if (!N) return; const was = _dw.had, day = N.day; if (!was || _dw.day !== day) { _dw.had = N.S; _dw.day = day; _dw.sync++; return; }
  let more = 0; for (const D of DEEDS) if (N.S[D.id] !== was[D.id]) { more = 1; if (N.S[D.id] > was[D.id] && typeof _gw !== 'undefined' && _gw.on && state.view === 'garden') { if (D.id === 'parcels') _dw.carts += N.S.parcels - was.parcels; const k = 'dw.said.' + D.id; if (gpGet(k) !== day) { gpSet(k, day); gardenMessage(DW_SAY[D.id].replace('{at}', N.spot.name === 'your door' ? 'your door' : N.spot.name), { ambient: true, source: 'deed:' + D.id, icon: D.icon, ms: 7000 }); } } }
  if (more) { _dw.had = N.S; _dw.sync++; }
}
const DW_SAY = Object.freeze({ parcels: 'A carter is on his way to {at} with a parcel.', pennants: 'A new pennant is up at {at}.', band: 'There is music at {at}. Your list is empty and they have heard.', tree: 'The long tree at {at} has grown.', lamps: 'Another lantern is lit at {at}.', board: 'Somebody has painted a board for the week at {at}.', doves: 'Doves have come down at {at}.' });
setInterval(() => { try { _dwTick(); } catch (e) { if (!_dw.bad) { _dw.bad = 1; console.error('[deeds]', e); } } }, 3000);
setInterval(() => { if (typeof _gw === 'undefined' || !_gw.on || document.hidden || !_dw.slots.size || !_dwMine()) return; try { dwAgain(); } catch (e) { /* next time */ } }, 15000);
