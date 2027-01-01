/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 9: A SHOP YOU KEEP YOURSELF. A house with a trade and the word 'us' (who has it): its shelves are filled from your bag, you set the price, the town buys.
     gardenOwnShopGo(house key)     its shelves, its price, its till, on the shops' own screen (94-garden-shop-4own.js)          row k.<house> {p: 0 cheap, 1 fair, 2 dear; t: coins in the till; c: customers so far; g: 'item=n,item=n'}
   Customers come from who lives within reach and who passes: more in a larger and happier town, fewer when it is dear. The page of the garden's owner counts them.
   ============================================================ */
const FO_DEAR = Object.freeze([['Cheap', .95, 1.5], ['Fair', 1.3, 1], ['Dear', 1.8, .5]]), _fosh = { bad: 0 }, _fosAt = (key) => typeof _vs !== 'undefined' && _vs.on && _vs.on.shop.house === key;
const _fosGoods = (r) => String(r && r.g || '').split(',').filter(Boolean).map(q => { const [i, n] = q.split('='); return [i, +n || 1]; }), _fosStr = (L) => L.filter(q => q[1] > 0).map(q => q[0] + '=' + q[1]).join(',');
/** Now and then somebody buys something. */
function _fosTick() {
  if (_foRole() !== 'own' || document.hidden || typeof _gw === 'undefined' || !_gw.on) return; const h = cityClock().s / 3600; if (h < 7.5 || h > 19) return; for (const key of foKeys('k.')) { const r = foGet(key), v = foGet('h.' + key.slice(2)); if (!v || !v.lk) continue; const G = _fosGoods(r); if (!G.length) continue; const t = foTownAt(v.x / 100, v.y / 100), P = FO_DEAR[r.p == null ? 1 : r.p], come = (.18 + (t ? Math.min(1, t.people / 30) * (t.mood / 70) : 0)) * P[2]; if (Math.random() > come) continue; const i = Math.floor(Math.random() * G.length), pay = Math.max(1, Math.round((gardenSellPrice(G[i][0]) || 4) * P[1])); G[i][1]--;   // random-ok: who comes through the door
    const n = Object.assign({}, r, { t: Math.min(999999, (r.t || 0) + pay), c: Math.min(99999, (r.c || 0) + 1), g: _fosStr(G) }); if (!n.g) delete n.g; foEdit([[key, n]], { sure: 1, noUndo: 1 }); if (_fosAt('h.' + key.slice(2))) { gardenSfx('buy'); gardenShopRefresh(); } }
}
/* Whoever of the two sold, bought, filled a shelf or named the price: an open card shows it as it is now. */
if (typeof foOn === 'function') foOn(ks => { const S = typeof _vs !== 'undefined' && _vs.on; if (S && S.shop.house && (ks.has('*') || ks.has('k.' + S.shop.house.slice(2)))) gardenShopRefresh(); });
setInterval(() => { try { _fosTick(); } catch (e) { if (!_fosh.bad) { _fosh.bad = 1; console.error('[found shop]', e); } } }, 15000);
Promise.resolve().then(() => { if (typeof cityDoorRows !== 'function') return; const f = cityDoorRows; cityDoorRows = function (px, py) { const L = f(px, py); if (_fop.on) return L; for (const q of L.slice()) if (q.src && foIsOurs(q.src) && q.kind === 'room') { const key = foLotKey(q.src), v = foGet(key); if (v && v.lk && v.us && v.us !== 'home') L.push(Object.assign({}, q, { act: 'shop:' + key, key: 'shop:' + key, id: 'shop:' + key, pri: .4, words: 'Fill the shelves', run: () => gardenOwnShopGo(key) })); } return L; }; });   // eslint-disable-line no-func-assign
