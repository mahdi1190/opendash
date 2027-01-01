/* ============================================================
   THE SHOP, 5: the one you keep yourselves (94-garden-found-9shop.js: the house, its customers, its till). The same screen: on the left what stands on your shelves, on the right your bag; what you put over there is for sale, what you take back is yours again.
   The three tabs are what you ask for it: cheap, fair, dear. The till is the first thing on the shelf.
     gardenOwnShopGo(house key)
   ============================================================ */
const _shoRow = (key) => foGet('k.' + key.slice(2)) || {}, _shoP = (r) => (r.p == null ? 1 : r.p), _shoAsk = (item, r) => Math.max(1, Math.round((gardenSellPrice(item) || 4) * FO_DEAR[_shoP(r)][1])), _SHO_MOST = 8;
const _shoPut = (key, q) => { const n = Object.assign({}, _shoRow(key), q); if (!n.g) delete n.g; const e = foEdit([['k.' + key.slice(2), n]], { sure: 1, noUndo: 1 }); if (!e.ok) _foDid(e); return !!e.ok; };
/** n more (or fewer) of a thing on the shelf, out of the bag or into it. */
function _shoMove(key, item, n) { const L = _fosGoods(_shoRow(key)), o = L.find(q => q[0] === item), on = o ? o[1] : 0; if (n > 0 && !o && L.length >= _SHO_MOST) return _gdNo('The shelves are full. Take something back first'); n = Math.max(-on, Math.min(n, gardenHas(item))); if (!n) return _gdNo('There is none left'); if (o) o[1] += n; else L.push([item, n]); if (!_shoPut(key, { g: _fosStr(L) })) return _gdNo('Not just now'); _ctyLedger({ i: { [item]: -n } }); return { ok: true, msg: '', undo: () => { const r = _shoMove(key, item, -n); return r.ok !== false; } }; }
SHOP_WARES.own = (item, m) => {
  const key = _vs.on && _vs.on.shop.house || _shoNow; if (!key) return null; const r = _shoRow(key);
  if (item === 'till') { const t = r.t | 0, c = r.c | 0; return { key: 'own:till', name: 'The till', pic: 'coin', svg: () => '', line: `${c === 1 ? 'One customer' : c + ' customers'} so far. ${t ? `There ${t === 1 ? 'is one coin' : 'are ' + _gdpNum(t) + ' coins'} in it.` : 'It is empty.'}`, price: null, free: t > 0, off: false, mine: false, have: t, most: 1, tag: t ? 'Yours' : 'Empty', verb: 'Empty the till', run: () => { const n = _shoRow(key).t | 0; if (!n || !_shoPut(key, { t: 0 })) return _gdNo('The till is empty'); _foPurse(n); return { ok: true, msg: '' }; } }; }
  const g = _fosGoods(r).find(q => q[0] === item); if (!g) return null; return { key: 'own:' + item, name: gardenB2Name(item), pic: shopPic(item), svg: _shpSvg(item), line: 'Anyone who comes in can have it for that.', ask: _shoAsk(item, r), price: null, free: true, have: g[1], most: g[1], many: g[1], verb: 'Take back', run: (n) => _shoMove(key, item, -(n || 1)) };
};
let _shoNow = '';
SHOP_SELLERS.own = (o) => { const key = _shoNow = o.house, v = foGet(key) || {}; return { kind: 'own', house: key, live: true, title: v.nm || 'Our shop', full: 'It goes on your shelf.', sellVerb: 'Put out', wants: 'anything somebody would buy',
  rails: FO_DEAR.map((d, i) => ({ id: 'p' + i, name: d[0], pick: () => { if (_shoP(_shoRow(key)) !== i) _shoPut(key, { p: i }); }, groups: () => [{ name: '', keys: ['own:till', ..._fosGoods(_shoRow(key)).map(q => 'own:' + q[0])] }] })),
  pays: (item) => (/^[a-z0-9:_-]+$/i.test(item) && shopOwnOrLent(item) && gardenSellPrice(item) > 0 ? _shoAsk(item, _shoRow(key)) : 0), sell: (item, n) => _shoMove(key, item, n) }; };
const shopOwnOrLent = (item) => gardenHas(item) > 0;
function gardenOwnShopGo(key) { const v = foGet(key); return v ? !!gardenShopOpen({ kind: 'own', house: key, name: v.nm || 'Our shop', rail: 'p' + _shoP(_shoRow(key)) }) : false; }
