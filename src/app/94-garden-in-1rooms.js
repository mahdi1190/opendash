/* ============================================================
   INSIDE EVERYTHING ELSE. The towns' houses have their rooms (94-garden-city-2rooms.js); this gives one to every other building with a door: landmarks, mills, huts, sheds, chapels.
   It goes by the KIND of the building, never by its name or its place, so a second one of the same kind, or one a player has put up, opens the same way.
     INR_KINDS[kind]     what is behind its door (see below)           inrAll()       every such building there is now: Map id -> row
     inrIs(id)           is this a room, a lot or a person of ours?    ids: 'shop-in-<building>', 'home-in-<building>', the person 'm-shop-in-<building>-0'
     inrDoorRows(x, y)   the prompts at their doors, side doors too    inrWhere(id)   where its keeper is now: by the shared clock and their own number, so both friends see the same
   A room is made when somebody comes in and forgotten with the others; before that it is only a row of words.
   ============================================================ */
/** { room: the lay of 67b-city-6halls.js or a way to live from 67b-city-3plans.js, use: a trade of CITY_SHOPS (what is sold), style, who: [their trade ...], h: [from, to] o'clock, home: 1 they live here, name: when the map has none, empty: what you think when nobody is there, size, ropes } */
const INR_KINDS = Object.freeze({
  'mark-cathedral': { room: 'in-nave', use: 'chapel', style: 'church', size: 2, who: ['verger', 'organist'], h: [7, 21], empty: 'Only the candles are awake. Your footsteps come back a moment after you make them.' },
  'mark-church-brick': { room: 'in-nave', use: 'chapel', style: 'brickchurch', size: 1, who: ['sexton'], h: [8, 20], empty: 'Brick all the way up, and a cold that has been here since it was built.' },
  'mark-chapel': { room: 'in-chapel', use: 'chapel', style: 'church', who: ['verger'], h: [8, 19], ropes: 1, name: 'The chapel', empty: 'Nobody. One of the candles has been lit all the same.' },
  'mark-chapel-small': { room: 'in-chapel', use: 'chapel', style: 'church', who: ['keeper of the chapel'], h: [9, 17], ropes: 1, name: 'The small chapel', empty: 'It smells of wax and wet stone. The rope is still warm, or you imagine it.' },
  'mark-clock-tower': { room: 'in-clockroom', use: 'clockmaker', style: 'workshop', who: ['keeper of the clock'], h: [7, 19], empty: 'It does not stop because nobody is here.' },
  'mark-baths': { room: 'in-baths', use: 'baths', style: 'bathhouse', who: ['bath attendant'], h: [7, 22], empty: 'Warm tiles, a tap that drips, no one.' },
  'mark-spa-house': { room: 'in-baths', use: 'spa', style: 'bathhouse', who: ['bath attendant'], h: [7, 21], empty: 'The water is warm. The towels are folded. It is a little like being waited for.' },
  'mark-steam-bath': { room: 'in-steam', use: 'baths', style: 'timber', who: ['keeper of the bath'], h: [8, 21], empty: 'Steam, and under the steam the sound of water making up its mind.' },
  'mark-sauna-hut': { room: 'in-sauna', use: 'baths', style: 'timber', who: [], empty: 'The stones are hot. Whoever lit them left the door on the latch.' },
  'mark-customs': { room: 'counter', use: 'customs', style: 'scholarly', who: ['customs officer'], h: [8, 19] },
  'mark-station': { room: 'in-waiting', use: 'station', style: 'plain', who: ['station master'], h: [5, 24], empty: 'The window is shut. The clock goes on, a minute behind the trains.' },
  'mark-tram-depot': { room: 'in-depot', use: 'smithy', style: 'workshop', who: ['tram fitter'], h: [6, 20], empty: 'Oil, iron, a jacket on a hook. They have gone out with one of the trams.' },
  'mark-signal-box': { room: 'in-signals', use: 'tram', style: 'timber', who: ['signalman'], h: [5, 24], empty: 'Twelve levers. You keep your hands in your pockets.' },
  'mark-lighthouse': { room: 'in-light', use: 'chandler', style: 'seafaring', who: ['lighthouse keeper'], h: [0, 24], bed: [8, 14], empty: 'The kettle is still warm.' },
  'mark-grand-hotel': { room: 'counter', use: 'hotel', style: 'grand', who: ['hotel porter'], h: [0, 24] },
  'mark-chateau': { room: 'salon', use: 'wine', style: 'grand', who: ['steward of the house', 'the owner’s sister'], h: [9, 23], empty: 'Everybody who has ever owned this looks down at you from the walls.' },
  'mark-wine-cellar': { room: 'in-cellar', use: 'wine', style: 'vault', who: ['cellarer'], h: [9, 19], empty: 'Dark, cool, and more bottles than anybody has counted twice with the same result.' },
  'mark-gate-lodge': { room: 'hallparlour', style: 'tidy', home: 1, who: ['lodge keeper'] },
  'mark-vine-hut': { room: 'in-hut', style: 'poor', who: [], name: 'The pickers’ hut', empty: 'A hut for the harvest. Somebody has left bread, and a knife to cut it.' },
  'mark-windmill': { room: 'in-mill', use: 'mill', style: 'timber', who: ['miller'], h: [6, 19], name: 'The mill', empty: 'Flour on everything, and the whole floor trembling a little.' },
  'mark-mountain-hut': { room: 'in-bunks', use: 'inn', style: 'poor', look: 'alpine', who: ['warden of the hut'], h: [6, 22], empty: 'The rule is on the wall: dry your socks, chop some wood, leave the door shut.' },
  'mark-dairy-hut': { room: 'in-dairy', use: 'dairy', style: 'timber', who: ['dairy keeper'], h: [5, 18], empty: 'A row of cheeses, getting older in peace.' },
  'mark-observatory': { room: 'in-stars', use: 'observatory', style: 'scholarly', who: ['keeper of the glass'], h: [16, 28], bed: [0, 0], empty: 'It points at a piece of sky that is not there until tonight.' },
  'mark-shepherds-hut': { room: 'in-hut', style: 'poor', home: 1, who: ['shepherd'] },
  'mark-bridge-covered': { shops: [['Umbrellas', 'hatter', 'umbrella mender', 'Forty umbrellas, all of them somebody else’s.'], ['Old Maps', 'bookshop', 'seller of old maps', 'Every map in here is wrong, and priced accordingly.'], ['Eels', 'fishmonger', 'eel seller', 'The bucket moves.'], ['Single Gloves', 'tailor', 'seller of single gloves', 'All left hands on this side. The right ones are at their other shop, which is closed.'], ['Ink', 'printer', 'ink maker', 'Eleven kinds of black.'], ['Tea', 'tea', 'tea seller', 'A kettle, very nearly singing.'], ['Buttons', 'tailor', 'button seller', 'Drawers to the ceiling. One is open. You do not touch it.'], ['Slow Clocks', 'clockmaker', 'mender of slow clocks', 'No two agree, and none of them mind.'], ['Alibis', 'pawn', 'seller of alibis', 'A card on the counter: “I was here the whole time.”'], ['Cheese', 'cheesemonger', 'cheese seller', 'You smell it before you see it.']], room: 'counter', style: 'plain', h: [9, 18] },
  'boat-shed': { room: 'in-boats', use: 'boathouse', style: 'workshop', who: ['boat builder'], h: [7, 18], name: 'The boat shed', empty: 'Shavings, varnish, half a boat.' },
  'salt-hut': { room: 'in-hut', style: 'seafaring', home: 1, who: ['shrimper'], name: 'The salt hut' },
  'eel-house': { room: 'in-eels', use: 'smokehouse', style: 'seafaring', who: ['eel smoker'], h: [6, 18], name: 'The eel house', empty: 'Smoke that has never entirely left.' },
  'low-row': { room: 'in-hut', style: 'poor', home: 1, who: ['mudlark', 'net mender'], name: 'Low Row' },
  'cottage-tall': { room: 'hallparlour', style: 'plain', home: 1, who: ['gardener'], name: 'The cottage' }, 'cottage-low': { room: 'hallparlour', style: 'plain', home: 1, who: ['smallholder', 'smallholder'], name: 'The low cottage' }, 'cottage-long': { room: 'hallparlour', style: 'plain', home: 1, who: ['smallholder', 'smallholder'], name: 'The long cottage' },
  'ld-house': { room: 'hallparlour', style: 'tidy', home: 1, who: ['toll keeper'] }, 'ld-oldhouse': { room: 'oneroom', style: 'poor', who: [], name: 'The old house', empty: 'Nobody has lived here for a long while. Somebody still sweeps.' }, 'ld-quince-house': { room: 'hallparlour', style: 'tidy', who: [], home: 1, name: 'The quince house' },
  'ld-woodhut': { room: 'in-hut', style: 'workshop', who: [], home: 1, name: 'The woodman’s hut', empty: 'An axe, dry wood, a chair with one good arm.' }, 'ld-bothy': { room: 'in-bunks', style: 'poor', who: [], name: 'The bothy', empty: 'For anybody the weather has caught. The last ones left you a candle.' },
  'ld-smoke': { room: 'counter', use: 'smithy', style: 'workshop', who: ['smith'], h: [7, 18], name: 'The old smithy' },
  'ld-hide': { room: 'in-hide', style: 'timber', who: [], name: 'The hide', empty: 'You sit still. After a while the reeds forget about you.' },
  'ld-grotto': { room: 'in-cave', style: 'rock', who: [], name: 'The grotto', words: 'Step in', empty: 'One drop, then a long wait, then another.' }, 'cave-mouth': { room: 'in-cave', style: 'rock', who: [], name: 'The cave', words: 'Go in, mind your head', empty: 'It goes no further than this. It sounds as if it did.' }, 'mine-adit': { room: 'in-adit', style: 'rock', who: [], name: 'The old adit', words: 'Go in, mind your head', empty: 'They left the truck where it stopped.' },
  'beach-hut': { room: 'in-beach', style: 'seafaring', who: [], name: 'The beach hut', empty: 'Sand in the corners, and two deckchairs that have heard everything.' },
  greenhouse: { room: 'in-glass', use: 'florist', style: 'glass', who: ['gardener under glass'], h: [7, 18], name: 'The glasshouse', empty: 'Warm, green, and dripping. Something in here is in flower and will not say what.' },
  'potting-shed-big': { room: 'in-potting', use: 'garden-shop', style: 'workshop', who: ['under-gardener'], h: [7, 17], name: 'The potting shed', empty: 'Pots inside pots inside pots.' }, 'potting-shed': 'potting-shed-big',
  stable: { room: 'in-stable', use: 'farm', style: 'timber', who: ['ostler'], h: [5, 20], name: 'The stable', empty: 'Straw, leather, and a warm smell where something large has been asleep.' },
  'hop-kiln': { room: 'in-hops', use: 'brewery', style: 'timber', who: ['hop dryer'], h: [6, 19], name: 'The hop kiln', empty: 'The whole floor is asleep under hops. You yawn.' },
});
/** What a kind the map has under another word is built as: its door is that one's. */
const INR_AS = Object.freeze({ 'low-row': 'cottage-low', 'eel-house': 'net-loft', 'salt-hut': 'boat-shed', 'potting-shed-big': 'potting-shed' });
const _inr = { all: null, C: null, D: null, near: null, homes: new Map(), ours: 0 };
const inrIs = (id) => typeof id === 'string' && /^(?:(?:m-)?(?:home|shop)-)?in-/.test(id), _inrKey = (id) => { const m = /^(?:m-)?(?:(?:home|shop)-)?(in-.+?)$/.exec(id); return m ? /^m-/.test(id) ? m[1].replace(/-\d$/, '') : m[1] : ''; };
const _inrKind = (k) => { const q = INR_KINDS[k]; return typeof q === 'string' ? INR_KINDS[q] : q || null; };
/** Every building that has an inside of ours: on the map, and put up by a player. */
function inrAll() {
  const C = cityPlan(), D = typeof gardenIslandData === 'function' ? gardenIslandData() : null; if (_inr.all && _inr.C === C && _inr.D === D) return _inr.all; const M = new Map(); _inr.C = C; _inr.D = D; _inr.near = null; _inr.homes.clear(); if (!C || !D) return _inr.all = M;
  const put = (id, kind, name, x, y, turn, ref, mark) => { const K = _inrKind(kind); if (K && Number.isFinite(x)) M.set(id, { id, kind, K, name: name || K.name || '', x, y, a: (turn || 0) * Math.PI / 180, ref, mark }); };
  for (const m of C.marks || []) { const K = _inrKind(m.kind); if (!K || !K.shops) { put('in-' + m.id, m.kind, m.name, m.at[0], m.at[1], m.turn, m.id, m); continue; }
    K.shops.forEach(([name, use, who, empty], i) => M.set('in-' + m.id + '-s' + i, { id: 'in-' + m.id + '-s' + i, kind: m.kind, K: { room: K.room, style: K.style, h: K.h, use, who: [who], empty }, name, x: m.at[0], y: m.at[1], a: (m.turn || 0) * Math.PI / 180, ref: m.id, mark: m, shop: i })); }   // (many little shops in one landmark: each has its own door, spec.shops)
  const T = D.things; if (T && T.rows) for (const r of T.rows) { const k = typeof r[0] === 'number' ? T.kinds[r[0]] : r[0]; if (!_inrKind(k) || r[4]) continue; put('in-' + (r[5] || k + '-' + Math.round(r[1] * 10) + '-' + Math.round(r[2] * 10)), k, r[6], r[1], r[2], r[3], r[5] || k, null); }
  if (typeof foKeys === 'function') for (const k of foKeys('t.')) { const s = foGet(k), o = s && _inrKind(String(s).split('|')[0].split(',')[0]) ? foThing(s) : null; if (o && _inrKind(o.kind)) put('in-' + k.replace('.', '_'), o.kind, '', o.x / 100, o.y / 100, o.turn, k, /^mark-/.test(o.kind) ? { kind: o.kind, id: k } : null); }
  return _inr.all = M;
}
/** The door as it is drawn: { x, y, nx, ny } in cells, the normal looking out; null until the 3D world is there to say. */
function _inrDoor(r) {
  if (r.door) return r.door; const V = typeof window !== 'undefined' && window.Vale3D; if (!V || !V.MARKS || !V.doorOf) return null; let p = null; if (r.mark) { const s = _inrSpec(r); p = s && (r.shop != null ? s.shops && s.shops[r.shop] : s.door || s.doors && s.doors[0]); if (!p) return null; } else { const q = V.doorOf(r.kind, {}) || INR_AS[r.kind] && V.doorOf(INR_AS[r.kind], {}); p = q ? [q.x, q.z] : null; if (!p) { const T = _inr.D.things, f = T.kind[r.kind] && T.kind[r.kind].foot; p = f ? [(f[0] + f[1]) / 2, f[3]] : [0, .6]; } }
  return r.door = _inrOut(r, p[0], p[1], p[2] || 0, p[3] == null ? 1 : p[3]);
}
const _inrSpec = (r) => { const V = window.Vale3D; return V.MARKS[V.markOf ? V.markOf(r.mark) : r.kind] || V.MARKS[r.kind]; };
/** A place on the building, and the way it looks, out in the garden: { x, y, nx, ny }. (A model is turned by minus its turn: rotation.y = -a.) */
const _inrOut = (r, u, w, nu, nw) => { const c = Math.cos(r.a), s = Math.sin(r.a); return { x: r.x + u * c - w * s, y: r.y + (w * c + u * s) / .8, nx: nu * c - nw * s, ny: nw * c + nu * s }; };
/** Its other doors at the ground (the side door of a church, the back of a station), as they were drawn: they lead to the same room. */
function inrMore(r) {
  if (!r.mark || r.shop != null) return []; const s = _inrSpec(r), L = s && s.leaves; if (!L || r.moreOf === L) return r.more || []; const m = _inrDoor(r), out = []; if (!m) return []; r.moreOf = L;
  for (const [x, y, z, nx, nz] of L) { if (y > 1.1 || y < -.6) continue; const d = _inrOut(r, x, z, nx, nz); if (Math.hypot(d.x - m.x, (d.y - m.y) * .8) > 1.5 && !out.some(q => Math.hypot(d.x - q.x, (d.y - q.y) * .8) < 1.2)) out.push(d); }
  return r.more = out;
}
/** The people who live there already have a door of their own to knock on (the vale's own folk): nobody is made for theirs. */
const _inrTheirs = (ref) => typeof VALE_FOLK !== 'undefined' && VALE_FOLK.some(f => (f.home && f.home.prefer || f.prefer || []).includes(ref));
/** The home or shop of a building, in the city's own shape. */
function inrHome(key) {
  const had = _inr.homes.get(key); if (had) return had; const r = inrAll().get(key); if (!r) return null; const K = r.K, door = _inrDoor(r); if (!door) return null; const shop = !!K.use, id = (shop ? 'shop-' : 'home-') + key, look = K.look || '', n = K.home && _inrTheirs(r.ref) ? 0 : K.who.length;
  const h = { id, lot: key, use: K.use || 'home', kind: shop ? 'shop' : 'house', n: 0, up: 0, door, tags: new Set(['village'].concat(look || [])), street: r.name, look, floors: 1, own: '', name: r.name, town: '', i: gardenHash(id) % 4999, who: Array.from({ length: n }, (_, k) => 'm-' + id + '-' + k), in: r, word: K.empty || '' }; _inr.homes.set(key, h); return h;
}
/** Where the keeper of one of them is: { room, stand, act }, or null while they are out. T: a cityClock(). */
function inrWhere(id, T) {
  const h = inrHome(_inrKey(id)); if (!h) return null; const K = h.in.K, k = +/(\d)$/.exec(id)[1], z = gardenHash(id) % 60 / 60, s = (T || cityClock()).s / 3600, at = (stand, act) => ({ id, room: h.id, stand, act }), slot = (gardenHash(id) + Math.floor(s * 1.5 + z)) % 5, m = (gardenHash(id) >> 4) % 2;
  if (!h.in.K.use) { if (s < 6.5 + z || s > 22.4 + z * .8) return at(k ? 'bed2' : 'bed', 'sleep'); if (s < 9 + z || s > 17 + z || s > 12 && s < 13.4 + z || (k && slot < 3)) return s < 8 || s > 12 && s < 12.6 || s > 18 && s < 18.8 ? at(k ? 'sit' : 'fire', k ? 'eat' : 'cook') : [at('easy', 'rest'), at('sit', 'read'), at('window', 'rest'), at('work', 'work'), at('sit', 'drink')][slot]; return null; }
  const [a, b] = K.h, on = b > 24 ? s >= a || s < b - 24 : s >= a && s < b; if (K.bed && K.bed[1] > K.bed[0] && s >= K.bed[0] && s < K.bed[1]) return at('bed', 'sleep'); if (!on) return null; if (k) return slot < 3 ? at(m ? 'work' : 'easy', 'work') : slot === 3 ? at('sit', 'read') : null;
  if (/^(counter|tavern)$/.test(K.room)) return at('counter', 'sell'); return slot === 4 ? at('sit', 'rest') : slot === 3 ? at('work', 'work') : at('counter', 'sell');
}
/** What its windows look out on, from where it stands: 0 houses, 1 hills and woods, 2 the water, 3 mountains. */
function _inrView(r) {
  if (r.view != null) return r.view; const V = window.Vale3D; let n = 0; for (const l of cityPlan().lots) if (Math.hypot(l.poly[0][0] - r.x, (l.poly[0][1] - r.y) * .8) < 17 && ++n > 2) return r.view = 0;
  let wet = 0; const h = V.height(r.x, r.y); for (let i = 0; i < 16; i++) for (const d of [9, 17]) { const a = i * Math.PI / 8, x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d / .8; if (V.waterY(x, y) > V.height(x, y) + .25) wet++; } return r.view = wet > 11 ? 2 : h > 11 ? 3 : 1;
}
/** The plan of one of these rooms, the same for everybody. */
function _inrPlan(id) {
  let P = _ctr.plans.get(id); if (P) return P; const C3 = window.Vale3D && Vale3D.rooms3, h = cityHome(id); if (!C3 || !C3.planOf || !h) return null; const K = h.in.K, who = h.who.map(cityResident).filter(Boolean), mine = !K.use && who.length ? _ctyMine(who[0], false).concat(...who.slice(1).map(q => _ctyMine(q, false).slice(0, 2))).slice(0, 8) : /^(counter|tavern)$/.test(K.room) && who.length ? _ctyMine(who[0], true) : [];
  P = C3.planOf({ id, seed: gardenHash('room|' + id), tpl: K.room, use: K.use && CITY_SHOPS[K.use] && CITY_SHOPS[K.use].like || K.use, style: K.style, up: 0, look: h.look, size: K.size, ropes: K.ropes, outside: 1, view: _inrView(h.in), bare: /^in-(?!hut|bunks)/.test(K.room) ? 1 : 0, pictures: /^in-(?!hut|bunks)/.test(K.room) ? 0 : undefined, belongings: mine.map(b => ({ at: b.at, model: b.model, v: b.v })) }); P.mine = mine; if (_ctr.plans.size > 24) _ctr.plans.delete(_ctr.plans.keys().next().value); _ctr.plans.set(id, P); return P;
}
/** The doors in reach, as rows for the prompt. */
function inrDoorRows(px, py) {
  if (!cityOn() || gardenLayer() || _gw.boat || _grm.on) return []; const all = inrAll(), out = []; if (!all.size) return out; if (!_inr.near) { _inr.near = new Map(); for (const r of all.values()) { const k = Math.floor(r.x / 16) + ',' + Math.floor(r.y / 16); (_inr.near.get(k) || _inr.near.set(k, []).get(k)).push(r); } }
  const cx = Math.floor(px / 16), cy = Math.floor(py / 16); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const r of _inr.near.get((cx + i) + ',' + (cy + j)) || []) {
    if (Math.abs(r.x - px) > 15 || Math.abs(r.y - py) > 19) continue; const h = inrHome(r.id); if (!h) continue; let p = null, q = 9, leaf = null; for (const D of [h.door, ...inrMore(r)]) { const e = _ctyDoorPt(D === h.door ? h : { lot: h.lot, use: h.use, door: D }), f = Math.min(Math.hypot(e[0] - px, e[1] - py), Math.hypot(D.x - px, D.y - py) + .3); if (f < q) { q = f; p = e; leaf = [D.x, D.y, D.nx, D.ny]; } } if (q > 2.6) continue; const R = cityRoomRow(h.id); if (!R) continue; const lives = !r.K.use && h.who.length;
    out.push({ act: 'room:' + R.id, key: 'room:' + R.id, id: 'room:' + R.id, src: r.ref, kind: 'room', x: p[0], y: p[1], leaf, stand: { x: p[0], y: p[1] }, pri: .45 + Math.max(0, Math.min(.8, (1.5 - q) * 1.5)), words: r.K.words || (lives ? 'Knock: ' + cityPlate(h) : 'Go in: ' + (r.name || R.name)), run: () => cityEnter(R) }); }
  return out;
}
/* ---------- the city's own questions, answered here when they are about one of ours ---------- */
/* eslint-disable no-func-assign */
Promise.resolve().then(function inrHooks() {
  if (typeof cityHomes !== 'function' || typeof gardenRoomActRows !== 'function') return;
  { const f = cityHome; cityHome = function (id) { return inrIs(id) ? inrHome(_inrKey(id)) : f(id); }; } { const f = cityLotRooms; cityLotRooms = function (lot) { if (!inrIs(lot)) return f(lot); const h = inrHome(lot); return h ? [h] : []; }; }
  { const f = _ctyMake; _ctyMake = function (id) { const r = f(id); if (r && inrIs(id) && !r.inr) { const h = inrHome(_inrKey(id)); r.inr = 1; r.trade = h.in.K.who[+id.slice(-1)] || r.trade; r.home.room = h.in.K.room; r.home.style = h.in.K.style; } return r; }; }
  { const f = cityAt; cityAt = function (id, T) { return inrIs(id) ? inrWhere(id, T) : f(id, T); }; } { const f = cityWhere; cityWhere = function (id) { return inrIs(id) ? inrWhere(id) : f(id); }; }
  { const f = cityIn; cityIn = function (room) { if (!inrIs(room)) return f(room); const h = cityHome(room); return h ? h.who.map(id => inrWhere(id)).filter(w => w && w.room === room) : []; }; }
  { const f = cityRoomPlan; cityRoomPlan = function (id) { return inrIs(id) ? _inrPlan(id) : f(id); }; } { const f = cityDoorRow; cityDoorRow = function (lot) { if (!inrIs(lot)) return f(lot); const h = inrHome(lot); return h ? cityRoomRow(h.id) : null; }; }
  { const f = cityRoomRow; cityRoomRow = function (id) { const R = f(id); if (R && inrIs(id) && !R.inr) { R.inr = 1; R.at = R.home.in.ref; R.name = R.home.name || R.name; } return R; }; }
  { const rows0 = gardenRoomActRows; gardenRoomActRows = function (px, py) { const L = rows0(px, py); try { L.push(...inrDoorRows(px, py)); } catch (e) { if (!_inr.bad) { _inr.bad = 1; console.error('[insides]', e); } } return L; }; }
  if (typeof foOn === 'function') foOn(ks => { if (ks.has('*') || [...ks].some(k => k[0] === 't' && k[1] === '.')) _inr.all = null; });
});
/* eslint-enable no-func-assign */
