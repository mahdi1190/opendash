/* ============================================================
   THE SHOP, 0: what each trade has on its shelf besides things for the house (94-garden-city-0solve.js CITY_SHOPS) and what clothes cost. By the trade, never by the shop: every shop of a trade has it.

     SHOP_GOODS[trade]      { eat: [dish ids], raw: ['egg', 'flour', 'honey'], day: 'fish' | 'crop' (fresh today: another choice every day, the same for everybody), gear: 'bait', takes: [tags it buys besides CITY_SHOPS' buy] }
     shopGoodsOf(use)       the same with what the trade is like (CITY_SHOPS[use].like), or null        shopToday(kind, use, m)   today's keys
     shopGoodsPrice(item, m) coins for one, 0: not sold by anybody        shopGoodsBuy(item, n)   one row of the ledger, one Undo
     shopWear(id)           a garment: 'rail.n' of VFT_RAIL or '<part>-<option>' of the wardrobe -> { name, e (the parts), kind, ck (its colour's part), col, part, opt }     shopWearCol(id, col)   hang it in another colour
     shopWearPrice(part, o) what a garment with a level costs; the plain ones are free, what must be earned (a prize, a badge, a set, a thing you make) is never sold
   PRICES. A day's work brings at most 120 coins, an evening of games together about the same. A bite costs 6 to 30, a garment 50 to 350. Nothing bought here can be sold again for more, nor made into something that can:
   dishes are never sold, raw things cost two and a half times what the market gives (your own stall can get 1.6 times that, twice on a fish day: 94-garden-grow-f8stall.js), and cut flowers are not for sale at all (a bouquet pays far more than its stems).
   ============================================================ */
const SHOP_GOODS = Object.freeze({
  bakery: { eat: ['bread', 'fruit-pie', 'fish-pie', 'honey-cake', 'pancakes'], raw: ['flour'] }, cafe: { eat: ['honey-cake', 'pancakes', 'omelette', 'flower-tea', 'herb-tea'] }, tea: { eat: ['flower-tea', 'herb-tea', 'honey-cake', 'custard'] },
  inn: { eat: ['big-stew', 'fish-stew', 'fish-pie', 'soup'] }, tavern: { eat: ['big-stew', 'baked-fish', 'fish-pie'] }, hotel: { eat: ['fish-feast', 'herb-omelette', 'petal-salad'] }, sweetshop: { eat: ['toffee-apple', 'compote', 'custard', 'honey-cake'], raw: ['honey'] }, icecream: { eat: ['custard', 'compote', 'fruit-salad'] },
  chippy: { eat: ['baked-fish', 'fish-pie'], takes: ['fish'] }, fishmonger: { day: 'fish', eat: ['fish-feast'], takes: ['fish'] }, smokehouse: { day: 'fish', eat: ['baked-fish'], takes: ['fish'] }, bait: { gear: 'bait', takes: ['fish'] }, butcher: { eat: ['big-stew', 'broth'] },
  cheesemonger: { raw: ['egg'], eat: ['herb-omelette'] }, grocer: { day: 'crop', raw: ['egg', 'flour', 'honey'], takes: ['honey'] }, farm: { day: 'crop', raw: ['egg'] }, mill: { raw: ['flour'], eat: ['bread'] }, beekeeper: { raw: ['honey'], takes: ['honey'] },
  mission: {}, casino: {}, 'red-house': {}, 'soup-kitchen': { eat: ['soup', 'broth'] },
});
function shopGoodsOf(use) { const S = CITY_SHOPS[use]; return SHOP_GOODS[use] || S && S.like && SHOP_GOODS[S.like] || null; }
/** Fresh today: a handful, chosen by the day and the trade alone, so that two friends find the same on the slab. */
function shopToday(kind, use, m) {
  const L = kind === 'fish' ? GARDEN_FISH_ONLY.filter(f => /^(common|uncommon)$/.test(f.rarity)).map(f => gardenFishKey(f.id, 0)) : GARDEN_PLANTS.filter(p => /^(veg|fruit)$/.test(p.cat) && p.yield && !(p.unlock && p.unlock.find)).map(p => 'crop:' + p.id);
  const h = new Map(L.map(k => [k, gardenHash(m.today + '|' + use + '|' + k) >>> 0])); const now = (k) => (kind === 'fish' ? gardenFishDef(gardenFishParse(k).id).seasons.includes(m.season) ? 0 : 1 : 0);   // (what is in season first; the rest of the slab comes from further away)
  return L.sort((a, b) => now(a) - now(b) || h.get(a) - h.get(b) || (a < b ? -1 : 1)).slice(0, 6);
}
const _SHG_RAW = Object.freeze({ egg: 13, flour: 4 }), _SHG_IN = Object.freeze({ egg: 6, flour: 4, honey: 12, fruit: 5, veg: 4, herb: 3, flower: 3, fish: 12 });
function shopGoodsPrice(item, m) {
  const i = item.indexOf(':'), k = i < 0 ? item : item.slice(0, i), id = item.slice(i + 1);
  if (i > 0 && k === 'dish') { if (typeof FAIR_TOFFEE !== 'undefined' && FAIR_TOFFEE.item === item) return Math.max(6, FAIR_TOFFEE.price); const d = gpDish(id), n = d ? Object.entries(d.need) : []; return n.length ? n.reduce((a, [t, c]) => a + (_SHG_IN[t] || 5) * c, 3) : 0; }
  if (_SHG_RAW[item]) return _SHG_RAW[item]; if (item === 'honey' || k === 'crop' || k === 'fish') { const s = shopFetches(item, m); return s > 0 ? Math.ceil(s * 2.5) + 1 : 0; } return 0;
}
function shopGoodsBuy(item, n) {
  const m = gardenModel(), each = shopGoodsPrice(item, m); if (!each) return _gdNo('Not for sale'); n = Math.max(1, Math.min(20, Math.floor(n) || 1)); const cost = each * n, w = gardenWallet(); if (w.coins < cost) return _gdNo(`That costs ${cost} coins: you have ${w.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]), name = gardenB2Name(item); _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(cost), i: { [item]: n }, n }; _gdEmit('buy', { item, n }); return _gdDone(`Bought ${n > 1 ? n + ' × ' : ''}${name} for ${cost} coins`, 'buying', mark, { icon: 'shopping-bag' });
}
/** What you can do with it, in words. */
function shopGoodsLine(item, m) {
  if (item.startsWith('dish:')) { const d = gpDish(item.slice(5)); return d ? `${({ feet: 'Eat it and you walk faster for 15 minutes.', arm: 'Eat it for four more cans of water today.' })[d.fx] || ''} Or give it to your pet, or lay it on a picnic cloth.` : ''; }
  if (item === 'flour') return 'For the cooking pot: bread, pies, cakes and pancakes start with it.'; if (item === 'egg') return 'For the cooking pot: pancakes, omelettes and custard.'; if (item === 'honey') return 'For the cooking pot, for tea and for cakes.';
  if (item.startsWith('fish:')) { const f = gardenFishParse(item), d = f && gardenFishDef(f.id); return [d ? _shpDot(d.blurb) : '', 'Cook it, or keep it in a tank.'].filter(Boolean).join(' '); } return 'Cook it, put it up in jars, or give it to somebody who asks for it.';
}
/** Dishes can be eaten there and then: { label, run } for what is in your bag. */
function shopUse(item) { const d = item.startsWith('dish:') ? gpDish(item.slice(5)) : null; return d && d.fx !== 'pet' ? { label: 'Eat it', run: () => { if (gardenHas(item) < 1) return _gdNo('That was the last one'); _gpEat(d); return { ok: true, msg: '' }; } } : null; }

/* ---------- clothes ---------- */
const SHOP_WEAR_COLS = Object.freeze(['white', 'camel', 'chocolate', 'black', 'red', 'mustard', 'forest', 'sky', 'navy', 'plum']);   // (what a garment can be had in; its first colour is one of the rail's, below)
const _SHW_RAIL = Object.freeze({
  outer: ['navy', 'camel', 'yellow', 'red', 'chocolate', 'burgundy', 'forest', 'teal', 'plum'], top: ['white', 'sky', 'cream', 'charcoal', 'rust', 'navy', 'coral', 'sage', 'mustard', 'plum'], dress: ['emerald', 'red', 'cobalt', 'pink', 'mustard', 'plum'], bottom: ['charcoal', 'denim', 'camel', 'cobalt', 'burgundy', 'khaki', 'olive'],
  hat: ['charcoal', 'tweed', 'burgundy', 'oatmeal', 'mustard', 'forest', 'red', 'camel'], shoes: ['black', 'red', 'chocolate', 'tan', 'yellow', 'blush', 'camel', 'white'], tie: ['burgundy', 'navy'], scarf: ['emerald', 'mustard', 'red'],
});
const _SHW_KIND = Object.freeze({ hat: 'hat', outer: 'coat', dress: 'body', top: 'body', bottom: 'legs', shoes: 'feet' }), _shwCol = new Map();
function shopWearCol(id, col) { if (col) _shwCol.set(id, col); else if (id) _shwCol.delete(id); else _shwCol.clear(); }
function shopWear(id) {
  let name = '', e = null, kind = '', n = 0, part = '', opt = ''; const q = /^(\d+)\.(\d+)$/.exec(id);
  if (q) { const R = VFT_RAIL[+q[1]], o = R && R.o[+q[2]]; if (!o) return null; n = +q[2]; name = o[0]; e = Object.assign({}, o[1]); kind = R.k; n -= R.o.filter((x, i) => i < n && /^(No hat|Nothing)/.test(x[0])).length; }
  else { const i = id.indexOf('-'); part = id.slice(0, i); opt = id.slice(i + 1); const P = pfPart(part), L = P && P.opts || [], o = L.find(x => x.id === opt); if (!o) return null; n = L.filter(x => x.level).indexOf(o); name = o.label; e = { [part]: opt }; kind = _SHW_KIND[part] || 'last'; }
  const k = ['outer', 'dress', 'top', 'hat', 'bottom', 'shoes', 'tie', 'scarf'].find(x => x in e) || '', ck = k && !e._c ? k + 'Col' : '', rail = _SHW_RAIL[k], own = e._own || ''; delete e._own; return { id, name, e, kind, ck, part, opt, col: ck ? _shwCol.get(id) || own || rail[Math.max(0, n) % rail.length] : '' };
}
/** Only what opens with a level has a price: the higher, the dearer. */
function shopWearPrice(o) { return o && o.level ? Math.round((40 + o.level * 7.5) / 5) * 5 : 0; }
const shopWearKey = (part, opt) => 'wear:' + part + '-' + opt;
/** Bought, or truly earned by its level (the test version opens the whole wardrobe to everybody: that does not count as having it). */
function shopWearMine(part, opt) { return gardenHas(shopWearKey(part, opt)) > 0 || !profileLockOf(part, opt, Object.assign({}, profileUnlockCtx(), { real: true })); }
function shopWearBuy(part, opt) {
  const o = (pfPart(part) || { opts: [] }).opts.find(x => x.id === opt), cost = shopWearPrice(o), m = gardenModel(), w = gardenWallet(); if (!cost) return _gdNo('Not for sale'); if (w.coins < cost) return _gdNo(`That costs ${cost} coins: you have ${w.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]); _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(cost), i: { [shopWearKey(part, opt)]: 1 }, n: 1 }; return _gdDone(`${o.label}: it is yours`, 'buying ' + o.label.toLowerCase(), mark, { icon: 'shirt' });
}
/** The dearer clothes of some parts, and what can only be won: [{name, keys}]. */
function shopWearSpecial(parts) { const G = [], won = []; for (const p of parts) { const P = pfPart(p); if (!P || !P.opts) continue; const keys = P.opts.filter(o => shopWearPrice(o) && !o.ach && !o.season).map(o => shopWearKey(p, o.id)); if (keys.length) G.push({ name: P.label, keys }); for (const o of P.opts) if (o.won) won.push(shopWearKey(p, o.id)); } if (won.length) G.push({ name: 'Prizes, never sold', later: true, keys: won }); return G; }
