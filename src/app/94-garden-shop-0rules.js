/* ============================================================
   THE SHOP, 1: what is on a shelf and what the keeper takes (the screen: 94-garden-shop-1screen.js). No price, no limit and no row of the ledger is made here: every ware asks the rules that were there
   (gardenPriceOf / gardenBuy / gardenSell / gardenCatchSell / gardenGearBuy / gardenLookBuy / the wardrobe), and Undo is theirs.

     shopWare(key, m)       one thing for sale: { key, name, line, pic (a 3D picture: FOUND.picture), svg(px), price (null: not for coins), cost [[item, n]] (what else it takes), why ('' or why not now),
                            deal, have, most (how many at once), verb, mine (yours already), run(n) -> {ok, msg}, undo() when Undo is not the garden's own }
     shopThing(item, m)     one thing in your bag: { key, name, line, pic, svg(px), n, home (how many of them are at home) }
     shopOf(o)              a seller: { id, kind, name, who (the keeper, or ''), rails: [{id, name, groups(m) -> [{name, keys}]}], pays(item, m) -> coins each (0: not taken), sell(item, n), wants (in words) }
     SHOP_SELLERS[kind]     where a new kind of seller is added: (o) -> the above. SHOP_WARES[first word of the key]: where a new kind of ware is.
   ============================================================ */
const _shpId = (key) => { const i = key.indexOf(':'); return i < 0 ? ['', key] : [key.slice(0, i), key.slice(i + 1)]; };
const _shpUp = (t) => { t = String(t || ''); return t ? t[0].toUpperCase() + t.slice(1) : t; };
const _shpDot = (t) => { t = String(t || '').trim(); return t && !/[.!?…]$/.test(t) ? t + '.' : t; };
/** The 3D picture of a thing by its key; '' when there is no model of it and its drawn icon has to do. */
function shopPic(key) {
  const [k, id] = _shpId(key), V = window.Vale3D; switch (k) {
    case 'seed': return 'plant:' + id; case 'decor': case 'craft': if (V && V.wareHas && V.wareHas('finish:' + id)) return 'finish:' + id; return V && V.has && !V.has(id) && !(V.street && V.street.K[id]) ? '' : id; case 'crop': return 'crop:' + id; case 'bug': return 'bug:' + id; case 'fish': { const f = gardenFishParse(key); return f ? 'fish:' + f.id : ''; }
    case 'honey': return 'honey'; case 'jar': return 'jar:jam'; case 'dish': return key; case 'wear': { const W = shopWear(id); return W ? key + (W.ck ? '.' + W.col : '') : ''; }
    case 'gear': { if (V && V.wareHas && V.wareHas('gear:' + id)) return 'gear:' + id; const d = gardenGearDef(id), t = d && ({ rod: 'rod', net: 'net' })[d.kind]; return t && V && V.tools && V.tools.includes(t) ? 'tool:' + t : ''; }
    case 'look': { const r = gardenLookDef(id); return r && V && V.tools ? 'tool:' + (r.kind === 'held' ? id : r.kind) : ''; }
    case '': return id === 'fertiliser' ? 'sack' : id === 'honey' || id === 'flour' || id === 'egg' ? id : id === 'coin' ? 'coin' : V && V.tools && V.tools.includes(id) ? 'tool:' + id : V && V.wareHas && V.wareHas('kit:' + id) ? 'kit:' + id : ''; default: return '';
  }
}
/** What opens what, worked out once for a whole shelf. */
const _shpU = { m: null, uc: null, t: 0 }; function _shpUc(m) { const t = performance.now(); if (_shpU.m !== m || t - _shpU.t > 1500) Object.assign(_shpU, { m, uc: gardenUnlockCtx(m), t }); return _shpU.uc; }
/** How many of a thing are really yours: what the open stock of the test version lends is not counted. */
function shopOwn(item) { const w = gardenWallet(), e = w.earnedOnly; return Math.max(0, Math.floor((e ? e.items[item] : w.items[item]) || 0)); }
const _shpSvg = (key) => (px) => { try { return key.startsWith('seed:') ? gardenIconSvg(key.slice(5), { px }) : gardenB2Svg(key, px) || _gdxItemIcon(key, px); } catch (e) { return ''; } };
const _shpPriced = (key, m, o) => { const p = gardenPriceOf(key, m, _shpUc(m)); return Object.assign({ key, pic: shopPic(key), svg: _shpSvg(key), price: p.price, why: p.price == null ? p.why || 'Not for sale' : p.why || '', deal: !!p.deal, have: shopOwn(key), most: 20, verb: 'Buy', run: (n) => gardenBuy(key, n) }, o); };
const SHOP_WARES = {
  seed(id, m) { const p = gardenPlant(id); if (!p) return null; const g = GARDEN_GROW[p.grow], h = g ? _gdHoursLabel(g[3] / 1.3) : '', sell = p.yield ? gardenSellPrice('crop:' + id, m) : 0; return _shpPriced('seed:' + id, m, { name: p.name + ' seeds', line: [_shpDot(p.blurb), p.special === 'heart' ? 'It grows with every task you finish.' : h ? `Grows in ${/^within/.test(h) ? h.replace(/^within /, '') : 'about ' + h}.` : '', sell ? `Each one sells for ${sell}.` : ''].filter(Boolean).join(' '), season: gardenInSeason(p, m.season) }); },
  decor(id, m) { const d = gardenDecor(id); if (!d) return null; const n = m.decor.reduce((a, x) => a + (x.def.id === id ? 1 : 0), 0); return _shpPriced('decor:' + id, m, { name: d.name, line: [_shpDot(String(d.blurb || '').replace(/^Home\. /, '')), _shpDot(_shpUp(_gdpEffectText(d))), n ? `${n} of them ${n > 1 ? 'stand' : 'stands'} in your garden.` : ''].filter(Boolean).join(' ') }); },
  tool(id, m) { const t = gardenTool(id); if (!t) return null; const one = t.kind !== 'consumable', p = gardenPriceOf(id, m, _shpUc(m)), mine = one && _gdOwnsTool(id); return { key: 'tool:' + id, name: t.name, line: _shpDot(t.blurb), pic: shopPic(id), svg: (px) => gardenIconSvg(id, { kind: 'tool', px }), price: mine ? null : p.price, why: mine ? '' : p.why || '', mine, have: one ? 0 : shopOwn(id), most: one ? 1 : 20, verb: 'Buy', run: (n) => gardenBuy(id, n) }; },
  gear(id, m) {
    const float = GARDEN_BOBBERS.find(b => b.id === id), d = float || gardenGearDef(id); if (!d) return null; const kind = float ? 'bobber' : d.kind, pack = d.pack || 0, item = float ? '' : kind === 'bait' ? 'bait:' + id : pack ? 'kit:' + id : 'gear:' + id, mine = float ? gardenBobberOwned(id) : kind === 'bait' ? !!d.own : !pack && gardenGearOwned(id), worn = mine && (float ? gardenBobber() : kind === 'rod' ? gardenRod() : kind === 'net' ? gardenNet() : kind === 'bait' ? gardenBait() : d.tackle && GARDEN_TACKLE_KINDS[kind] ? _gcaWorn(kind) : {}).id === id;
    const why = mine ? '' : float ? d.hint || 'Found while fishing' : d.ribbon ? 'A prize for a ribbon' : kind === 'bait' || d.tackle ? ((d.lv || 1) > m.level.level ? 'Garden level ' + d.lv : '') : gardenGearBuyInfo(id, m).why, use = mine && !worn && kind !== 'lake' && (float || GARDEN_TACKLE_KINDS[kind] || /^(rod|net|bait)$/.test(kind));
    return { key: 'gear:' + id, name: d.name, line: [_shpDot(d.blurb), d.good ? `Good for ${_shpDot(d.good)}` : '', pack > 1 ? `${pack} in a bag.` : ''].filter(Boolean).join(' '), pic: shopPic('gear:' + id), svg: (px) => (float ? gardenCatchSvg('bobber', id, px) : kind === 'lake' ? gardenWorkSvg(id, px) : d.tackle ? gardenTackleSvg(d, px) : gardenCatchSvg(kind, id, px)), price: mine || float ? null : d.price, why, mine, worn, have: item && (pack || kind === 'bait') && !d.own ? shopOwn(item) : 0, most: 1, verb: use ? 'Use this' : kind === 'lake' ? 'Have it built' : 'Buy', free: use, run: () => { const r = use ? gardenGearEquip(kind, id) : gardenGearBuy(id); if (d.tackle && typeof _gcaUseDirty === 'function') _gcaUseDirty(); return r; } };
  },
  look(id, m) { const r = gardenLookDef(id); if (!r) return null; const mine = gardenLookOwned(id), worn = gardenLookWorn(r.kind) === id, open = mine || gardenLookOpen(r, m), cost = Object.entries(r.cost).filter(([k]) => k !== 'c'); return { key: 'look:' + id, name: r.name, line: r.kind === 'held' ? 'You carry it in your hand as you walk. Friends see it.' : 'A new look for the one you use. Friends see it.', pic: '', svg: (px) => gardenLookSvg(id, px), price: mine ? null : r.cost.c || (cost.length ? null : 0), cost: mine ? [] : cost, why: open ? '' : r.how, mine, worn, have: 0, most: 1, verb: mine ? worn ? 'Put it away' : 'Carry it' : 'Take it', free: mine, run: () => (mine ? gardenLookWear(r.kind, worn ? '' : id) : gardenLookBuy(id)) }; },
  /** What you can have on. The plain things cost nothing and are yours everywhere, the special ones are bought once (94-garden-shop-0goods.js): you try them on, and go out in them. */
  wear(id) {
    const W = shopWear(id); if (!W) return null; const part = {}; if (W.e._c) { const [a, b] = W.e._c; Object.assign(part, { topCol: a, outerCol: a, dressCol: a, hatCol: a, bottomCol: b }); } for (const k in W.e) if (k[0] !== '_') part[k] = W.e[k]; if (part.top) { part.dress = 'none'; if (!part.pattern) part.pattern = 'none'; } if (W.ck) part[W.ck] = W.col;
    const o = W.part && pfPart(W.part).opts.find(x => x.id === W.opt), mine = !W.part || shopWearMine(W.part, W.opt), price = mine ? null : shopWearPrice(o) || null, can = profileUnlockCtx(), old = profileGet().avatar, lock = mine || price ? '' : o && o.won ? 'Won at a game in the garden' : profileLockOf(W.part, W.opt, Object.assign({}, can, { real: true })) || 'Not for sale', on = Object.entries(part).every(([k, v]) => old[k] === v);
    return { key: 'wear:' + id, name: W.name, line: price ? 'It goes straight on, and it stays yours.' : 'You keep it on when you leave.', pic: shopPic('wear:' + id), svg: null, price, why: lock, mine: !!W.part && mine, worn: on, have: 0, most: 1, verb: price ? 'Buy' : 'Wear it', free: mine, wear: part, ck: W.ck, col: W.col, off: on, run: () => { const was = Object.assign({}, old); if (price) { const r = shopWearBuy(W.part, W.opt); if (!r || r.ok === false) return r; } const c2 = profileUnlockCtx(); profileSet({ avatar: profileOutfitWear(old, Object.assign({}, old, part), (k, v) => !profileLockOf(k, v, c2)) }); return { ok: true, msg: '', undo: () => { if (price) gardenUndo(); profileSet({ avatar: was }); return true; } }; } };
  },
  /** Something to eat, and what the kitchen needs. */
  dish: (id, m) => _shpGood('dish:' + id, m), crop: (id, m) => _shpGood('crop:' + id, m), fish: (id, m) => _shpGood('fish:' + id, m), raw: (id, m) => _shpGood(id, m),
};
const _shpGood = (item, m) => { const p = shopGoodsPrice(item, m); return { key: item, name: gardenB2Name(item), line: shopGoodsLine(item, m), pic: shopPic(item), svg: _shpSvg(item), price: p || null, why: p ? '' : 'Not for sale', have: shopOwn(item), most: 20, verb: 'Buy', run: (n) => shopGoodsBuy(item, n) }; };
function shopWare(key, mArg) { let [k, id] = _shpId(key); if (!k && /^(egg|flour|honey)$/.test(id)) k = 'raw'; const f = SHOP_WARES[k]; try { return f ? f(id, mArg || gardenModel()) : null; } catch (e) { console.error('[shop] ' + key, e); return null; } }
/** One of the things you carry. */
function shopThing(item, n, home) { return { key: item, name: gardenB2Name(item), pic: shopPic(item), svg: _shpSvg(item), n, home: home || 0, use: shopUse(item) }; }
/** What you have with you and what is at home, by item: [{key, n, home, lent}]. What is no thing (a deed, a look, a skill) is in neither. lent: a stack of the test version's storeroom, as much as you like (only those in your pockets). */
function shopBag() {
  let v = null; try { v = gardenB2View(); } catch (e) { v = null; } const lent = typeof gardenPaceStock === 'function' ? gardenPaceStock() : null, by = new Map(), add = (i, n, k) => { const own = lent && lent[i] ? shopOwn(i) : n; if (!own && k === 'home') return; const q = by.get(i) || by.set(i, { key: i, n: 0, home: 0, lent: !own, own: lent && lent[i] ? own : 1e9 }).get(i); q[k] += own ? Math.min(n, q.own - q.n - q.home) : n; };
  if (v) { for (const e of v.slots) if (e && e.i) add(e.i, e.n, 'n'); for (const i in v.home || {}) if (v.home[i] > 0) add(i, v.home[i], 'home'); } else for (const [i, n] of Object.entries(gardenWallet().items)) if (n >= 1 && gardenB2Class(i)) add(i, Math.floor(n), 'n'); return [...by.values()];
}
/** What one of a thing fetches: a catch by the lake's own table, everything else by the market's. */
function shopFetches(item, m) { try { return /^(fish|bug):/.test(item) ? gardenCatchEach(item) || 0 : gardenSellPrice(item, m) || 0; } catch (e) { return 0; } }
const _shpSell = (item, n) => (/^(fish|bug):/.test(item) ? gardenCatchSell(item, n, { quiet: true }) : gardenSell(item, n, { quiet: true }));
const _SHP_TAG = { fruit: 'fruit', veg: 'vegetables', herb: 'herbs', flower: 'flowers', bug: 'bugs', fish: 'fish', honey: 'honey' };
const _shpWords = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
/* ---------- the shelves ---------- */
const _shpSort = (L) => L.sort((a, b) => { for (let i = 0; i < a[0].length; i++) if (a[0][i] !== b[0][i]) return a[0][i] < b[0][i] ? -1 : 1; return 0; }).map(q => q[1]);
/** Seeds or things for the garden, by their kinds: what can be had now; what comes later is the last shelf. */
function _shpStock(kind, m, q) {
  const uc = _shpUc(m), seeds = kind === 'seed', list = seeds ? GARDEN_PLANTS : GARDEN_DECOR, order = seeds ? GARDEN_CAT_ORDER : GARDEN_DECOR_CAT_ORDER, name = seeds ? GARDEN_CATS : GARDEN_DECOR_CATS, by = new Map(), later = [], T = q ? q.split(/\s+/) : null; const deal = seeds ? gardenDailyDeal(m.today) : '';
  for (const d of list) { if (!seeds && (d.craft || d.unlock && d.unlock.set) || seeds && d.unlock && d.unlock.find) continue; if (T) { const w = (d.name + ' ' + (d.blurb || '') + ' ' + (name[d.cat] ? name[d.cat].label : '')).toLowerCase(); if (!T.every(t => w.includes(t))) continue; } const lock = gardenLockOf(d, uc), row = [[seeds && !gardenInSeason(d, m.season) ? 1 : 0, d.price || 0, d.name], kind + ':' + d.id]; if (lock) later.push([[d.lv || 0, d.price || 0, d.name], row[1]]); else (by.get(d.cat) || by.set(d.cat, []).get(d.cat)).push(row); }
  const out = order.filter(c => by.has(c)).map(c => ({ name: name[c].label, keys: _shpSort(by.get(c)) })); if (deal && !T && by.size) out.unshift({ name: 'Half price today', keys: ['seed:' + deal] }); if (later.length) out.push({ name: 'Not yet', later: true, keys: _shpSort(later) }); return out;
}
/** Which trades dress you, and with which rails: by the trade, never by the shop. */
const SHOP_DRESS = Object.freeze({ tailor: [1, 2, 3, 4, 5, 6, 0], hatter: [0, 5], }), SHOP_BEST = Object.freeze({ tailor: ['outer', 'dress', 'top', 'scarf', 'glasses'], hatter: ['hat', 'glasses'] });
const SHOP_SELLERS = {
  /** A shop of the towns and the vale: o {use, name, who}. */
  town(o) {
    const S = CITY_SHOPS[o.use] || { sell: [], buy: [] }, W9 = shopGoodsOf(o.use) || {}, buy = (S.buy || []).concat((W9.takes || []).filter(t => !(S.buy || []).includes(t))), rails = [], D = SHOP_DRESS[o.use], fresh = (m) => [{ name: 'Fresh today', keys: W9.day ? shopToday(W9.day, o.use, m) : [] }, { name: 'To eat', keys: (W9.eat || []).map(d => 'dish:' + d) }, { name: W9.gear ? 'Bait' : 'For the kitchen', keys: W9.gear === 'bait' ? GARDEN_BAITS.map(b => 'gear:' + b.id) : (W9.raw || []).slice() }].filter(g => g.keys.length);
    if (D) { rails.push({ id: 'wear', name: 'To wear', free: true, groups: () => D.map(r => ({ name: VFT_RAIL[r].name, keys: VFT_RAIL[r].o.map((_, n) => n).filter(n => !/^(No hat|Nothing)/.test(VFT_RAIL[r].o[n][0])).map(n => `wear:${r}.${n}`) })) }); rails.push({ id: 'carry', name: 'To carry', groups: (m) => { const c = _gsCtx(m), a = [], b = []; for (const r of GARDEN_HELD) (gardenLookOwned(r.id) || gardenLookOpen(r, m, c) ? a : b).push('look:' + r.id); return [{ name: '', keys: a }, { name: 'Not yet', later: true, keys: b }].filter(g => g.keys.length); } }); }
    if (D) rails.splice(1, 0, { id: 'best', name: 'Special', groups: () => shopWearSpecial(SHOP_BEST[o.use] || []) });
    if (W9.day || W9.eat || W9.raw || W9.gear) rails.push({ id: 'fresh', name: W9.gear ? 'Bait' : 'Fresh', groups: fresh }); if (S.sell.length) { const seeds = S.sell.filter(k => k.startsWith('seed:')), rest = S.sell.filter(k => !k.startsWith('seed:')); rails.push({ id: 'goods', name: D || rest.length ? 'House' : 'Seeds', groups: () => [{ name: rest.length && seeds.length ? 'For the house' : '', keys: rest }, { name: rest.length ? 'Seeds' : '', keys: seeds }].filter(g => g.keys.length) }); }
    return { kind: 'town', rails, pays: (item, m) => (buy.some(t => _wkMatch(t, item)) ? shopFetches(item, m) : 0), sell: _shpSell, wants: buy.length ? _shpWords(buy.map(t => _SHP_TAG[t] || t)) : '' };
  },
  /** The garden's own shop: everything that grows or stands in a garden; it takes whatever the market takes. */
  garden() { return { kind: 'garden', find: true, rails: [{ id: 'seeds', name: 'Seeds', groups: (m, q) => _shpStock('seed', m, q) }, { id: 'things', name: 'For the garden', groups: (m, q) => _shpStock('decor', m, q) }, { id: 'tools', name: 'Tools', groups: (m, q) => [{ name: '', keys: GARDEN_TOOLS.filter(t => !t.noShop && t.kind !== 'can' && (!q || (t.name + ' ' + t.blurb).toLowerCase().includes(q))).map(t => 'tool:' + t.id) }] }], pays: shopFetches, sell: _shpSell, wants: 'what you grow, pick and catch' }; },
  /** Rods, lines, bait and nets; it takes fish and bugs. */
  tackle() {
    const keys = (L, m) => L.filter(d => !d.pierSide || gardenSidePierMechanicsReady(m) && (gardenGearOwned(d.id) || m.level.level >= d.lv && (!d.needs || gardenGearOwned(d.needs)))).map(d => 'gear:' + d.id), G = (L) => (m) => L.map(([name, T]) => ({ name, keys: keys(T, m) })).filter(g => g.keys.length);
    return { kind: 'tackle', rails: [{ id: 'rod', name: 'Rods', groups: G([['Rods', GARDEN_RODS], ['Reels', GARDEN_REELS], ['Lines', GARDEN_LINES], ['Hooks', GARDEN_HOOKS], ['Floats', GARDEN_BOBBERS]]) }, { id: 'bait', name: 'Bait', groups: G([['', GARDEN_BAITS]]) }, { id: 'net', name: 'Bugs', groups: G([['Nets', GARDEN_NETS], ['And', GARDEN_KIT]]) }, { id: 'work', name: 'Lake', groups: G([['', GARDEN_WORKS]]) }], pays: (item, m) => (/^(fish|bug):/.test(item) ? shopFetches(item, m) : 0), sell: _shpSell, wants: 'fish and bugs' };
  },
};
function shopOf(o) { const kind = o.kind || (o.use === 'garden-shop' ? 'garden' : o.use === 'tackle-shop' ? 'tackle' : 'town'), f = SHOP_SELLERS[kind]; if (!f) return null; return Object.assign({ id: o.id || kind, name: o.name || (kind === 'garden' ? 'The garden shop' : kind === 'tackle' ? 'The tackle shop' : 'The shop'), who: o.who || '' }, f(o)); }
