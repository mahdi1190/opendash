/* ============================================================
   THE SHOP, 3: the sellers who are not in a house: the weekend cart, the fair's souvenirs, its prize stall, the market under the town. The same screen (94-garden-shop-1screen.js), the same hands.
   What they have, what it costs and how often are where they were (gardenLandCart, FAIR_SOUVENIRS, GP_PRIZES, gardenUnderCurio); here they only become rails and wares.
     gardenStallGo(kind)    'cart' | 'fair' | 'prizes' | 'night': the screen, or a word why not        a new one: a row in SHOP_SELLERS and, where its price is its own, one in SHOP_WARES
   ============================================================ */
const _shsOwn = (key, item, m, o) => { const w = shopWare(item, m); return w ? Object.assign({}, w, { key, most: 1, why: '', deal: false }, o) : null; };
Object.assign(SHOP_WARES, {
  cart(item, m) { const r = (gardenLandCart(m) || []).find(x => x.key === item); return r ? _shsOwn('cart:' + item, item, m, { price: r.bought ? null : r.price, why: r.bought ? 'Sold, there was only the one' : '', run: () => gardenLandCartBuy(item) }) : null; },
  fair(item, m) {
    if (item === FAIR_TOFFEE.item) return _shsOwn('fair:' + item, item, m, { price: FAIR_TOFFEE.price, run: () => { const had = gardenHas(item); _gfgBuyToffee(); return gardenHas(item) > had ? { ok: true, msg: '' } : _gdNo('Not today'); } });
    return _shsOwn('fair:' + item, item, m, { run: () => { _gfg.buying = true; try { return gardenBuy(item); } finally { _gfg.buying = false; } } });
  },
  prize(id, m) {
    const k = 'pz.' + _gdToday(), took = gpGet(k); return _shsOwn('prize:' + id, 'decor:' + id, m, { price: null, cost: null, free: !took, mine: false, have: shopOwn('decor:' + id), why: took ? took === id ? 'Today’s prize' : 'Come back tomorrow for another' : '', verb: 'Take it', line: _shpDot((gardenDecor(id) || {}).blurb) + ' One prize a day is free.',
      run: () => { if (gpGet(k)) return _gdNo('One a day'); const r = gpSpend('a prize', { ['decor:' + id]: 1 }, `${gardenDecor(id).name}: it is in your bag`); gpSet(k, id); return Object.assign({}, r, { undo: () => { gardenUndo(); gpSet(k, ''); return true; } }); } });
  },
  night(item, m) { const q = gardenUnderCurio(); if (!q || q.item !== item) return null; const gone = _gdfTookToday('und.curio'); return _shsOwn('night:' + item, item, m, { price: gone ? null : q.price, why: gone ? 'Sold, it was the only one' : '', run: () => { _undBuy(q); return _gdfTookToday('und.curio') ? { ok: true, msg: '' } : _gdNo('Not tonight'); } }); },
});
const _shsRail = (name, keys) => [{ id: 'goods', name, groups: (m) => [{ name: '', keys: keys(m) }] }], _SHS_NO = { pays: () => 0, sell: () => _gdNo('They buy nothing here'), wants: '' };
Object.assign(SHOP_SELLERS, {
  cart: () => Object.assign({ kind: 'cart', title: 'The weekend cart', rails: _shsRail('The cart', (m) => (gardenLandCart(m) || []).map(r => 'cart:' + r.key)) }, _SHS_NO),
  fair: () => Object.assign({ kind: 'fair', title: 'Souvenirs', rails: _shsRail('Souvenirs', () => FAIR_SOUVENIRS.filter(id => gardenDecor(id)).map(id => 'fair:decor:' + id).concat('fair:' + FAIR_TOFFEE.item)) }, _SHS_NO),
  prizes: () => Object.assign({ kind: 'prizes', title: 'Prizes', rails: _shsRail('Prizes', () => GP_PRIZES.filter(([id]) => gardenDecor(id)).map(([id]) => 'prize:' + id)) }, _SHS_NO),
  night: () => ({ kind: 'night', title: 'The night market', rails: _shsRail('Tonight', () => { const q = gardenUnderCurio(); return q ? ['night:' + q.item] : []; }), pays: (item, m) => (/^(crop|honey|jar|bq)\b/.test(item) ? shopFetches(item, m) : 0), sell: _shpSell, wants: 'anything that has seen the sun' }),
});
function gardenStallGo(kind) {
  if (kind === 'fair' && !(_gfa.P && _gfa.P.phase === 'open')) { wdWhisper('The souvenir stall is shut just now. It opens at ten.', 4500); return false; }
  if (kind === 'cart' && !gardenLandCart(gardenModel())) { wdWhisper('The cart comes on Saturdays and Sundays.', 4500); return false; } return !!gardenShopOpen({ kind, name: SHOP_SELLERS[kind]().title });
}
