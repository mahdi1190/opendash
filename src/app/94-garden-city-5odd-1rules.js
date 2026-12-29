/* ============================================================
   THE PEOPLE OF THE CITY, 5c: WHO GETS WHICH. Worked out once from the list of homes alone, so it is the same for everybody.
     cityOddOf(roomId)   { id, kind, name, habit, say, col, hue, size, seed } or null        cityOddAll(homes, M)   puts it on each entry of 5each's map
   A kind is the least used of what suits the room and of what no neighbour has (the same lot, and the three lots nearest); no two have a name,
   nor a (kind, habit, line) alike until a kind has had them all. A room of a written resident who keeps an animal already has none.
   The talk card is the rooms' own (wdTalk). What you do with it goes with the room for a while (coSet 'od.'), so a friend sees it done.
   ============================================================ */
const _cod = { M: null, H: null };
const _COD_FIT = { bakery: ['mouse', 'cat', 'sprite', 'hen'], fishmonger: ['cat', 'raven', 'frog'], tavern: ['dog', 'parrot', 'frog', 'cat', 'ghost'], inn: ['dog', 'cat', 'armchair', 'ghost', 'teapot'], cafe: ['teapot', 'cat', 'plant', 'parrot'], tea: ['teapot', 'mouse', 'cat'], tearoom: ['teapot', 'mouse', 'rabbit'], bookshop: ['owl', 'mouse', 'cat', 'snail', 'ghost'], library: ['owl', 'mouse', 'ghost'], antiques: ['armour', 'ghost', 'armchair', 'clockbird', 'puppet'], pawn: ['armour', 'raven', 'clockbird', 'puppet'], clockmaker: ['clockbird', 'automaton', 'mouse'], apothecary: ['frog', 'newt', 'moths', 'snail'], chemist: ['newt', 'frog', 'sprite'], herbalist: ['plant', 'snail', 'hedgehog', 'newt'], florist: ['plant', 'snail', 'hedgehog', 'rabbit'], 'garden-shop': ['plant', 'hedgehog', 'snail', 'hen'], tailor: ['puppet', 'moths', 'coatstand', 'mouse'], weaver: ['moths', 'mouse', 'puppet'], hatter: ['coatstand', 'moths', 'rabbit'], toyshop: ['puppet', 'clockbird', 'automaton', 'mouse'], music: ['clockbird', 'parrot', 'puppet', 'ghost'], records: ['parrot', 'cat', 'clockbird'], grocer: ['cat', 'mouse', 'hen', 'rabbit'], butcher: ['dog', 'cat', 'raven'], cheesemonger: ['mouse', 'cat'], dairy: ['cat', 'hen', 'mouse'], farm: ['hen', 'goose'], bait: ['frog', 'cat', 'newt'], chandler: ['cat', 'raven', 'newt'], smithy: ['newt', 'dog', 'automaton'], printer: ['mouse', 'automaton', 'raven'], post: ['raven', 'dog', 'goose'], school: ['rabbit', 'tortoise', 'owl', 'armour'], hotel: ['parrot', 'armchair', 'coatstand', 'armour'], barber: ['parrot', 'automaton'], bank: ['automaton', 'armour', 'raven'], cannery: ['cat', 'goose'], mill: ['cat', 'owl', 'mouse'], vet: ['dog', 'rabbit', 'hedgehog', 'tortoise'], hospital: ['plant', 'tortoise', 'ghost'], gallery: ['armour', 'ghost', 'raven', 'clockbird'] };
/** A written resident of this room who already has an animal among their things. */
const _codPet = (h) => h.who.concat(h.keeper || []).some(id => { const r = _cty.rows.get(id); return !!r && (r.belongings || []).some(b => /^(cat-bed|ct-birdcage|fishbowl)$/.test(b.model) || b.model === 'bowl-floor' && /rat|milk/i.test(b.name + b.says)); });
function _codRooms() {
  const H = cityHomes(), out = H.map(h => ({ id: h.id, lot: h.lot, use: h.kind === 'shop' ? h.use : '', door: h.door, pet: _codPet(h) })), L = new Map();
  for (const h of H) if (h.kind !== 'shop') (L.get(h.lot) || L.set(h.lot, []).get(h.lot)).push(h);
  for (const [lot, a] of L) if (a.length > 1) out.push({ id: 'stair-' + lot, lot, use: '', door: a[0].door, pet: false }); return out;
}
/** The rooms beside each: its own building and the three lots nearest. */
function* _codNear(R) {
  const lots = new Map(); for (const r of R) (lots.get(r.lot) || lots.set(r.lot, { x: r.door.x, y: r.door.y, rooms: [] }).get(r.lot)).rooms.push(r.id);
  const A = [...lots.entries()], N = new Map(); for (const r of R) N.set(r.id, new Set());
  for (const [lot, a] of A) { yield; const near = A.filter(q => q[0] !== lot).map(q => [(q[1].x - a.x) ** 2 + (q[1].y - a.y) ** 2, q[1]]).sort((p, q) => p[0] - q[0]).slice(0, 3); for (const id of a.rooms) { for (const o of a.rooms) if (o !== id) N.get(id).add(o); for (const [, b] of near) for (const o of b.rooms) { N.get(id).add(o); N.get(o).add(id); } } }
  return N;
}
function _codAll() { const H = cityHomes(); if (!H.length) return null; if (_cod.M && _cod.H === H) return _cod.M; for (const q of _codSteps(H)) void q; return _cod.M; }
/** One room or building further with every step: at once above, a little in every picture through cityEachSoon (94-garden-city-5each.js). */
function* _codSteps(H) {
  const R = _codRooms(); yield; const N = yield* _codNear(R), M = new Map(), used = {}, keys = new Set(), names = new Set(), kinds = Object.keys(CITY_ODD), at = (s) => gardenHash('odd|' + s);
  yield; const row = []; for (const q of R) if (!q.pet) { row.push([at(q.id), q]); if (row.length % 60 === 0) yield; }
  for (const [, r] of row.sort((a, b) => a[0] - b[0])) {
    yield;
    const no = new Set([...N.get(r.id)].map(o => M.has(o) && M.get(o).kind)); let L = (_COD_FIT[r.use] || []).filter(k => CITY_ODD[k] && !no.has(k)); const fit = !!L.length; if (!L.length) L = kinds.filter(k => !no.has(k)); if (!L.length) L = kinds.slice();
    const least = L.map(k => [used[k] || 0, at(r.id + k), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let kind = least[0][2];
    // a shop takes what suits it, unless that has had far more than its share: then anything that no neighbour has
    if (fit) { const floor = Math.min(...kinds.filter(k => !no.has(k)).map(k => used[k] || 0)); if ((used[kind] || 0) > floor + 6) kind = kinds.filter(k => !no.has(k)).map(k => [used[k] || 0, at(r.id + k), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]; }
    used[kind] = (used[kind] || 0) + 1; const K = CITY_ODD[kind], nh = K.habits.length, ns = K.say.length, z = at(r.id + '|w'); let habit = 0, say = 0, found = false;
    for (let i = 0; i < nh * ns && !found; i++) { const q = (z + i * 7) % (nh * ns); habit = q % nh; say = Math.floor(q / nh); found = !keys.has(kind + '.' + habit + '.' + say); }
    keys.add(kind + '.' + habit + '.' + say);
    let name = ''; for (let i = 0; i < 9000 && (!name || names.has(name)); i++) { const n = CITY_ODD_NAMES[(z + i) % CITY_ODD_NAMES.length]; name = i < CITY_ODD_NAMES.length ? n : n + ' ' + CITY_ODD_BYNAMES[(z + i * 3 + Math.floor(i / CITY_ODD_NAMES.length)) % CITY_ODD_BYNAMES.length]; }
    names.add(name); const q = at(r.id + '|c'); M.set(r.id, { id: r.id, kind, name, habit, say, col: q % K.col.length, hue: (q >>> 5) % 6, size: .9 + ((q >>> 9) % 23) / 100, seed: q % 9973 });
  }
  if (_cod.H !== H) { _cod.M = M; _cod.H = H; }   // (somebody may have wanted it at once meanwhile: the same, and theirs stays)
}
function cityOddOf(id) { const h = cityHome(id); if (h && h.lk) return null; const M = _codAll(); return M && M.get(id) || null; }
function cityOddAll(homes, M) { for (const h of homes) { const e = M.get(h.id); if (e) e.odd = cityOddOf(h.id); } }

/* ---------- in the room ---------- */
const _codKey = (R) => 'od.' + gardenHash(R.id).toString(36);
function _codState(R) { const r = coGet(_codKey(R)); return r ? { n: r.n, s: Math.max(0, (_gdNow() - r.at) / 1000) } : { n: 0, s: 999 }; }
function _codTalk(R, S) {
  const o = S.P && S.P.odd; if (!o) return; const K = CITY_ODD[o.kind], w = (t) => t.replace(/\{n\}/g, o.name).replace(/^([a-z])/, (m) => m.toUpperCase()), H = K.habits[o.habit]; S.look = 'odd';
  const T = wdTalk({ name: o.name, lines: [w(H[1]), w(H[2]), w(K.say[o.say])], actions: [{ label: K.act, primary: true, run: (T1) => { const n = (_codState(R).n + 1) % 100; coSet(_codKey(R), n, { ttl: 600 }); if (typeof _fxSound === 'function') _fxSound('pop'); T1.say(w(K.back[n % K.back.length]), []); } }], bye: 'Leave it be', closeQuiet: true, onClose: () => { if (S.look === 'odd') S.look = ''; } });
  if (!T) { S.look = ''; return; } T.el.classList.add('cty-look'); const nm = T.el.querySelector('.wd-talk-n'); if (nm) nm.append(' ', gpEl('span', 'cty-trade', K.word));
}
coOn('od', { ok: (k, q) => q.o === 'set' && q.n >= 0 && q.n < 100 && /^[a-z0-9]{1,8}$/.test(k), on: () => { if (_grm.on && _grm.R && _grm.R.city) _grmPaint(); } });
/* eslint-disable no-func-assign */
Promise.resolve().then(function cityOdds() {
  if (typeof CITY_PLAY === 'undefined') return; const P0 = CITY_PLAY, begin0 = P0.begin, spots0 = P0.spots, act0 = P0.act;
  P0.begin = function (R, S) { begin0.call(this, R, S); const live = S.city3 && S.city3(); if (live) live.odd = () => _codState(R); };
  P0.spots = function (R, S) { const out = spots0.call(this, R, S), C3 = window.Vale3D && Vale3D.rooms3, o = S.P && S.P.odd; if (o && C3 && !S.use) { const p = C3.toPx(S.P, o.x, o.z + .25); out.push({ id: 'odd', x: p.x, y: Math.max(p.y, 425), w: 54, h: 80, tip: 'Talk to ' + o.name, art: '' }); } return out; };
  P0.act = function (R, S, id) { if (String(id) === 'odd') return _codTalk(R, S); return act0.call(this, R, S, id); };
});
