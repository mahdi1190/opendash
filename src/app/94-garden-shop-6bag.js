/* ============================================================
   YOUR BAG, and your storage at home: the shop's own screen (94-garden-shop-1screen.js), so the same hands everywhere.
   The bag alone: it hangs on the right, what you look at stands beside it, and the world with you and your friend in it keeps the whole left (vale3d/93-counter.js moves the picture over). Three rails: what you carry, your tackle, what you can walk about with.
   At a chest: on the left what is at home, on the right the bag. A click on a thing and all of it goes across.
   What can be done with a thing are the rows of GB2_SLOT_ACTS (94-garden-build2-1pockets.js), as before: the first is the brass button, and a click on the thing, or pulling it out of the bag, does the same. Pulled onto your friend: theirs.
     gardenBagOpen({store, rail})     gardenBagOn()          _gh.bag and _gb2.panel say what is open, as they always did: gardenB2Pockets calls _bagSync
   ============================================================ */
function gardenBagOn() { return !!(_vs.on && _vs.on.shop.bag && !_vs.on.shop.show); }   // (show: the shelves of games and prizes hang in the bag's place)
/** Asked by the page whenever the bag may have changed, opened or closed. false: this is not ours (Build's panel). */
function _bagSync(box) {
  const S = gardenBagOn() ? _vs.on : null; if (_gh.bag && _gb2.panel === 'build') { if (S) _bagShut(S); return false; } if (!_gh.bag) { if (S) _bagShut(S); _gb2.panel = 'pockets'; _gb2.at = null; return !box.querySelector(':scope > .gd-bagpop'); }
  const store = _gb2.panel === 'store'; if (S && !!S.shop.store === store) { if (S.bagV !== gardenB2View()) gardenShopRefresh(); return true; } if (!gardenBagOpen({ store })) { _gh.bag = false; return true; } return true;
}
function _bagShut(S) { S.o.onClose = null; gardenShopClose(true); _gb2.fresh.clear(); }
function gardenBagOpen(o) {
  o = o || {}; try { gardenBubbleClose(); } catch (e) { /* fine */ } const S = gardenShopOpen({ kind: o.store ? 'store' : 'bag', rail: o.rail || '', onClose: () => { _gb2.fresh.clear(); _gb2.panel = 'pockets'; _gb2.at = null; _gh.bag = false; _gh.bar = ''; const b = _ghBox(); if (b) _ghBar(b, gardenHere()); } }); if (!S) return null; _gh.bag = true; return S;
}
/* ---------- what is in it ---------- */
const _bagKept = (key) => (key.startsWith('kept:') ? _gb2RecOf(gardenB2View().slots.find(e => e && e.u === key.slice(5)) || _bagHomeKept(key.slice(5))) : null), _bagHomeKept = (uid) => { const r = _gb2Kept0().rows.find(q => q.uid === uid); return r ? { u: uid, m: r.kind === 'plant' ? 'plants' : 'decor' } : null; };
const _bagKeptPic = (R) => shopPic((R.kind === 'plant' ? 'plant:' : 'decor:') + R.it.def.id);
const _BAG_WAIT = 30;
/** What is in your pockets, each sort once however many pockets it fills. */
function _bagRows(v) {
  const by = new Map(), hand = _gb2HandItem(); v.slots.forEach((e, s) => { if (!e) return; const k = e.u ? 'kept:' + e.u : e.i; let q = by.get(k); if (!q) by.set(k, q = { key: k, n: 0, home: 0, at: 0, e, s, lent: !gardenB2Mine(e, v.w) }); q.n += e.n || 1; }); for (const q of by.values()) { q.at = v.home[q.key] || 0; q.tag = q.key === hand ? 'In hand' : _gb2.fresh.has(q.key) ? 'New' : ''; } return [...by.values()];
}
const _bagTab = (key) => { const r = key.startsWith('kept:') ? null : gardenB2Class(key); return r ? r.tab : 'kept'; };
function _bagByTab(L) { const G = GB2_TABS.map(t => ({ name: t.name, keys: L.filter(q => _bagTab(q.key) === t.id).map(q => q.key) })); G.push({ name: 'Kept whole', keys: L.filter(q => _bagTab(q.key) === 'kept').map(q => q.key) }); return G.filter(g => g.keys.length); }
function _bagGroups(S) {
  const v = S.bagV = gardenB2View(); if (S.capE) S.capE.textContent = v.free > 3 ? '' : v.free ? `Room for ${v.free} more` : 'Full'; if (S.rail && S.rail.wares) { const W = S.rail.wares(S.m); S.have = new Map(); for (const g of W) g.keys = g.keys.filter(k => { const w = shopWare(k, S.m); if (!w || !w.mine && !w.have) return false; S.have.set(k, { key: k, n: w.have || 1, home: 0, at: 0, tag: w.worn ? 'In use' : '', ware: w }); return true; }); return W.filter(g => g.keys.length); }
  const L = _bagRows(v), R = S.rank, got = (q) => _gb2.got.get(q.key) || 0; if (!R.size) L.slice().sort((a, b) => got(b) - got(a) || a.s - b.s).forEach((q, i) => R.set(q.key, i)); else for (const q of L) if (!R.has(q.key)) R.set(q.key, --S.late); L.sort((a, b) => R.get(a.key) - R.get(b.key)); S.have = new Map(L.map(q => [q.key, q]));
  const mine = L.filter(q => !q.lent), lent = L.filter(q => q.lent), fresh = S.shop.store ? [] : mine.filter(q => _gb2.fresh.has(q.key)), rest = mine.filter(q => !fresh.includes(q)), G = []; if (fresh.length) G.push({ name: 'New', keys: fresh.map(q => q.key) }); const T = _bagByTab(rest); if (T.length > 1 && rest.length > 6 || fresh.length) G.push(...T); else if (rest.length) G.push({ name: '', keys: rest.map(q => q.key) }); if (lent.length) G.push({ name: 'From the storeroom', keys: lent.map(q => q.key) });
  if (!S.shop.store && !S.m.visit) { const inPk = new Set(v.slots.filter(e => e && e.u).map(e => e.u)), K = _gb2Kept0().rows.filter(r => !inPk.has(r.uid)).sort((a, b) => (a.kind === 'plant' ? 0 : 1) - (b.kind === 'plant' ? 0 : 1)), top = K.slice(0, _BAG_WAIT); for (const r of top) S.have.set('kept:' + r.uid, { key: 'kept:' + r.uid, n: 1, home: 0, at: 0, tag: '' }); if (top.length) G.unshift({ name: K.length > top.length ? `Waiting for a new spot, and ${K.length - top.length} more` : 'Waiting for a new spot', keys: top.map(r => 'kept:' + r.uid) }); }   // (what came whole from an old map, or was sent home whole: first of all, so that nobody thinks it lost. The next ones come as these go out)
  return G;
}
function _bagThing(key, q) { const R = _bagKept(key); if (R) return { key, name: R.name, pic: _bagKeptPic(R), svg: R.svg, n: 1, home: 0 }; if (q && q.ware) return { key, name: q.ware.name, pic: q.ware.pic, svg: q.ware.svg, n: q.n, home: 0 }; return shopThing(key, q ? q.n : 0, 0); }
/** The pictures of what lies in it are taken before it is opened, a few at a time behind everything else; the menu's own too. */
let _bagAheadKey = ''; setInterval(() => {
  const V = window.Vale3D, F = V && V.found; if (!F || !F.ahead || !V.playing || V.covered || V.t < 6 || document.hidden || gardenShopOn() || !gardenB2On()) return; const v = gardenB2View(), K = [...new Set(v.slots.filter(Boolean).map(e => (e.u ? 'kept:' + e.u : e.i)))], key = K.join(); if (key === _bagAheadKey) return; const first = !_bagAheadKey; _bagAheadKey = key;
  if (first) for (const k of GH_PICS) _faceLater(() => F.ahead([k])); for (const k of K) _faceLater(() => { const t = _bagThing(k, null); if (t && t.pic) F.ahead([t.pic]); });
}, 2500);
/* ---------- what you can do with it ---------- */
/** [{id, label, run(n), main, each (sold for, so held: more), out (the bag closes first)}], the one you most likely want first. */
function _bagActs(S, key) {
  const q = S.have.get(key); if (!q) return []; if (q.ware) { const w = q.ware; return w.free && !w.off ? [{ id: 'use', label: w.verb, main: 1, run: () => w.run(1) }] : []; } const v = gardenB2View(), s = v.slots.findIndex(e => e && (e.u ? 'kept:' + e.u : e.i) === key), e = v.slots[s] || (key.startsWith('kept:') ? _bagHomeKept(key.slice(5)) : null); if (!e) return []; if (s < 0) return _gb2RecActs(e, null).filter(r => r.id === 'hold').map(r => ({ id: r.id, label: r.label, main: 1, out: 1, run: r.run }));
  if (e.u) return _gb2RecActs(e, s).map((r, i) => ({ id: r.id, label: r.label, main: !i, out: !i, run: r.run })); const c = gardenB2SlotCtx(e, false), t = shopUse(key), L = t ? [{ id: 'eat', label: t.label, main: 1, run: () => t.run() }] : [];
  for (const r of gardenB2SlotActs(e, c)) { if (r.id === 'home') { L.push({ id: 'home', label: 'Send home', run: () => _bagPut(key) }); continue; } if (r.id === 'sell') { L.push({ id: 'sell', label: 'Sell', each: _gb2SellEach(e, c), run: (n) => _shpSell(key, n || 1) }); continue; } let label = r.id; try { label = r.label(e, c); } catch (x) { /* its id */ } L.push({ id: r.id, label, main: !!r.go && !L.some(a => a.main), out: !!r.go, run: () => { _gb2.useSlot = s; try { return r.run(e, c, s) || { ok: true }; } finally { _gb2.useSlot = null; } } }); }
  const at = { sell: 1, home: 9 }; return L.sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0) || (at[a.id] || 5) - (at[b.id] || 5));
}
function _bagCard(S, L, C, row) {
  const q = S.have.get(L.key), b = S.tiles.bag.get(L.key), t = L.t = b ? b._thing : _bagThing(L.key, q), R = _bagKept(L.key), w = q && q.ware || (R ? null : shopWare(L.key, S.m)), A = L.acts = _bagActs(S, L.key); let line = R ? R.sub + '.' : w ? w.line : ''; if (/^(Anyone|You keep it on)/.test(line)) line = '';
  const st = R ? '' : _gb2Stars(L.key); if (st) line = [`A ${['', 'good', 'fine', 'splendid'][st.length] || 'good'} one.`, line].filter(Boolean).join(' '); if (q && !q.ware && !R) line = [line, q.lent ? 'As many as you like.' : q.at ? `${q.at} more at home.` : ''].filter(Boolean).join(' '); C.append(faceEl('h3', '', t.name)); if (line) C.append(faceEl('p', '', q ? line : 'That was the last one.'));
  if (S.shop.store) { if (q && !q.lent) { const g = L.btn = faceButton(q.n > 1 ? 'Put them away' : 'Put it away', { cls: 'vs-go' }); g._hold = { side: 'bag', key: L.key }; row.appendChild(g); } return; }
  const show = (a) => { const g = faceButton(a.label, { plain: !a.main, cls: 'vs-go' }); if (a.each) { g.appendChild(faceEl('i', 'vf-coin')); g._sum = faceEl('span', 'vs-sum', _gdpNum(a.each)); g.appendChild(g._sum); } g._hold = { side: 'bag', key: L.key, act: a.id }; if (a.main) L.btn = g; row.appendChild(g); }, few = A.length > 3 && !S.more ? A.slice(0, 2) : A; few.forEach(show);
  if (few.length < A.length) { row.appendChild(faceButton('More', { plain: true, run: () => { S.more = true; _vsCard(S); } })); }
}
/** n of it, or all of it, home. */
function _bagPut(key) { const v = gardenB2View(), old = v.slots.slice(), slots = old.map(e => (e && (e.u ? 'kept:' + e.u : e.i) === key ? null : e)); if (!_gb2Write(slots)) return _gdNo('That is not in your bag'); _gb2HandCheck(); return { ok: true, msg: '', undo: () => { _gb2Write(old); return true; } }; }
/** Done with a thing of the bag. act: which; none: the brass one. n: how many were counted. */
function _bagDo(S, key, n, act, H) {
  const mate = H && H.drag && _bagMateAt(H.cx, H.cy); if (mate) { _vsbHand(S, mate, key, key); return; } const A = _bagActs(S, key), a = act ? A.find(q => q.id === act) : A.find(q => q.main); if (!a) { if (H && H.drag) _vsNo(S, S.tiles.bag.get(key)); return; }
  if (a.out) { gardenShopClose(true); const r = a.run(1); if (r && r.ok === false) gardenToast(r.msg || 'Not just now.', { icon: 'hand' }); return; }
  const top0 = _gd.undo[_gd.undo.length - 1], was = S.m.wallet.coins, b = S.tiles.bag.get(key), r0 = (b && b.isConnected ? b : S.stand).getBoundingClientRect(), r = a.run(n || 1); if (_vs.on !== S) return; if (r && r.ok === false) { _vsSay(S, r.msg || 'Not just now.'); _vsNo(S, b); return; } try { _gb2Watch(); } catch (e) { /* the next second */ }
  const top = _gd.undo[_gd.undo.length - 1]; if (r && r.undo) S.undo.push({ run: r.undo, u: null }); else if (top && top !== top0) S.undo.push({ u: top, run: () => gardenUndo() }); S.m = gardenModel(); const d = S.m.wallet.coins - was; if (d > 0) { const k = Math.min(6, 1 + Math.floor(Math.log2(d))); gardenSfx('vfcoins', { n: k }); faceFly(faceEl('i', 'vf-coin'), r0, S.purse.querySelector('.vf-coin').getBoundingClientRect(), { n: k, size: 22, ms: 470, end: .9 }); S.purse.set(S.m.wallet.coins); } else gardenSfx(a.id === 'use' ? 'vfbrass' : 'vfpaper'); if (r && r.msg && a.id !== 'sell') _vsSay(S, r.msg);
  _bagAgain(S, key);
}
/** Laid out anew; what you looked at is gone: the next one. */
function _bagAgain(S, key) { const K = [...S.tiles.bag.keys()], i = K.indexOf(key); _vsBag(!!(S.rail && S.rail.wares)); _vsTags(S); if (S.look && S.look.side === 'bag' && !S.have.has(S.look.key)) { const k = K.slice(i + 1).concat(K.slice(0, i).reverse()).find(q => S.have.has(q)); S.look = null; if (k) { _vsLook('bag', k, 'fresh'); return; } const V = _vsV(); if (V && V.table) V.table.off(); _vsCard(S); return; } if (S.look) _vsLook(S.look.side, S.look.key, 'fresh'); }
/* ---------- a friend close by ---------- */
/** Who is near enough to be handed something. */
function bagMates() { if (!_vsbAny()) return []; const out = []; for (const [w, A] of _gll.actors) { if (A.me || A.away || !Number.isFinite(A.x)) continue; const d = Math.hypot(A.x - _gw.px, A.y - _gw.py); if (d < 14) out.push({ A, w, d }); } return out.sort((a, b) => a.d - b.d); }
function _bagMateRect(A) { const p = _ghProject(A.x, A.y), b = _gw.box && _gw.box.getBoundingClientRect(); return p && !p.behind && b ? { left: b.left + p.x - 45, top: b.top + p.y - 150, width: 90, height: 160 } : null; }
function _bagMateAt(x, y) { for (const q of bagMates()) { const r = _bagMateRect(q.A); if (r && x > r.left - 30 && x < r.left + r.width + 30 && y > r.top - 40 && y < r.top + r.height + 40) return q.A; } return null; }
/* ---------- the two of them for the screen ---------- */
const _bagAll = { id: 'all', name: 'Bag', groups: () => [] };
const _bagTackle = { id: 'tackle', name: 'Tackle', groups: () => [], wares: () => [['Rods', GARDEN_RODS], ['Reels', GARDEN_REELS], ['Lines', GARDEN_LINES], ['Hooks', GARDEN_HOOKS], ['Floats', GARDEN_BOBBERS], ['Bait', GARDEN_BAITS], ['Nets', GARDEN_NETS]].map(([name, L]) => ({ name, keys: L.map(d => 'gear:' + d.id) })) };
const _bagCarry = { id: 'carry', name: 'To carry', groups: () => [], wares: () => [{ name: '', keys: GARDEN_HELD.filter(r => gardenLookOwned(r.id)).map(r => 'look:' + r.id) }] };
const _bagBase = { bag: true, live: true, pays: () => 0, wants: 'x', bagGroups: _bagGroups, thing: _bagThing, card: _bagCard, name: 'Your bag' };
SHOP_SELLERS.bag = () => Object.assign({ kind: 'bag', solo: true, rails: [_bagAll, _bagTackle].concat(GARDEN_HELD.some(r => gardenLookOwned(r.id)) ? [_bagCarry] : []), sell: () => _gdNo('') }, _bagBase);
/** What is at home, by its kinds; what was kept whole with its growth goes straight out into the garden from here, as it did. */
SHOP_SELLERS.store = () => { const v = gardenB2View(), kept = _gb2Kept0().rows.length, on = (t) => Object.keys(v.home).some(k => _bagTab(k) === t), T = GB2_TABS.filter(t => on(t.id)); return Object.assign({ kind: 'store', store: true, find: Object.keys(v.home).length > 24, rails: (T.length ? T : GB2_TABS.slice(0, 1)).map(t => ({ id: t.id, name: t.name, groups: (m, q) => [{ name: '', keys: _gb2HomeList(gardenB2View(), t.id).filter(r => !q || r.name.toLowerCase().includes(q)).map(r => 'home:' + r.k) }].filter(g => g.keys.length) })).concat(kept ? [{ id: 'kept', name: 'Plants', groups: () => [{ name: '', keys: _gb2Kept0().rows.filter(r => !gardenB2View().slots.some(e => e && e.u === r.uid)).map(r => 'home:kept:' + r.uid) }] }] : []), sell: (key) => _bagPut(key) }, _bagBase, { name: 'At home' }); };
SHOP_WARES.home = (key) => {
  if (key.startsWith('kept:')) { const R = _bagKept(key); return R ? { key: 'home:' + key, name: R.name, line: R.sub + '.', pic: _bagKeptPic(R), svg: R.svg, price: null, free: true, tag: ' ', have: 0, most: 1, verb: 'Take it with you', run: () => { const old = gardenB2View().slots.slice(), r = _gb2PutOut(R.kind, key.slice(5)); return r.ok ? { ok: true, msg: '', undo: () => { _gb2Write(old); return true; } } : r; } } : null; }
  const n = gardenB2View().home[key] || 0; if (!n) return null; const w = shopWare(key, gardenModel()), t = shopThing(key, n, 0); return { key: 'home:' + key, name: t.name, line: w ? w.line : '', pic: t.pic, svg: t.svg, price: null, free: true, have: n, most: 1, tag: ' ', verb: n > 1 ? 'Take some with you' : 'Take it with you', run: () => { const old = gardenB2View().slots.slice(), r = gardenB2Take(key); return r.ok ? { ok: true, msg: r.msg, undo: () => { _gb2Write(old); return true; } } : r; } };
};
