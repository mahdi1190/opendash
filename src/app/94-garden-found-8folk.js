/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 8: WHO LIVES THERE. The houses players put up get rooms, doors, people and days from the same engine as the island's own towns
   (94-garden-city-*.js), without disturbing anybody there: this file keeps a second set of its shelves (_fop.sets) and swaps them in while something of ours is asked for.
     foIn(f)              runs f() as if our houses were the city                 foIsOurs(id)       is this a house, room or person of ours?  (their lot is 'fo-h...')
     foLotId('h.x')       the lot of a house row        foLotKey(lot)  back again
     foHomes()            every home and shop of ours, in the city's own shape; h.v = the household's id, '' = nobody yet, h.house = the row's key
     foPlanChanged()      houses, streets or households are not what they were
   WHO lives there is a row: v.<id> {s, h: house, u: which floor's home, c: how many, n: family name ...}. No household, nobody home. A person is 'm-<home>.<household>-<n>', always the same one.
   ============================================================ */
const _fop = { on: false, C: null, at: 0, homes: [], sets: null, save: null };
const foLotId = (k) => 'fo-' + k.slice(2), foLotKey = (lot) => 'h.' + lot.slice(3), foIsOurs = (id) => typeof id === 'string' && /(^|-)fo-/.test(id);
const _FOP_CTY = ['rows', 'made', 'full', 'homes', 'byRoom', 'src', 'none'], _FOP_CTL = ['iso', 'plan', 'days', 'legs', 'G', 'routes', 'now', 'about', 'prow', 'pass', 'ids', 'i'], _FOP_CTR = ['rows', 'plans', 'doors', 'doorsOf'];
const _fopNew = () => ({ cty: { rows: new Map(), made: new Map(), full: new Map(), homes: null, byRoom: new Map(), src: null, none: null }, ctl: { iso: '', plan: null, days: new Map(), legs: new Map(), G: null, routes: new Map(), now: new Map(), about: new Map(), prow: new Map(), pass: null, ids: null, i: 0 }, ctr: { rows: new Map(), plans: new Map(), doors: null, doorsOf: null } });
const _fopGet = (o, L) => { const r = {}; for (const k of L) r[k] = o[k]; return r; };
function foIn(f) {
  if (_fop.on) return f(); if (!_fop.sets) _fop.sets = _fopNew(); const S = _fop.sets, was = { cty: _fopGet(_cty, _FOP_CTY), ctl: _fopGet(_ctl, _FOP_CTL), ctr: _fopGet(_ctr, _FOP_CTR) }; Object.assign(_cty, S.cty); Object.assign(_ctl, S.ctl); Object.assign(_ctr, S.ctr); _fop.on = true;
  try { return f(); } finally { S.cty = _fopGet(_cty, _FOP_CTY); S.ctl = _fopGet(_ctl, _FOP_CTL); S.ctr = _fopGet(_ctr, _FOP_CTR); Object.assign(_cty, was.cty); Object.assign(_ctl, was.ctl); Object.assign(_ctr, was.ctr); _fop.on = false; }
}
/* ---------- our plan: lots, streets and places from the rows ---------- */
function foPlanChanged() { _fop.C = null; }
/** How many households a house has room for. */
function foHomesOf(v) { return v.lk ? 0 : v.us && v.us !== 'home' ? (v.f > 1 ? 1 : 1) : v.f <= 2 ? 1 : Math.min(4, v.f - 1 + (v.w * v.d > 560000 ? 1 : 0)); }
function foPlan() {
  if (_fop.C) return _fop.C; const lots = [], streets = [], places = [], spots = [], live = foKeys('h.'); _fop.soon = 0;
  for (const k of live) { const v = foGet(k); if (foHouseDone(v) < 1) { _fop.soon = 1; continue; } const l = foHouseLot(k, v, 0), t = typeof foTownAt === 'function' ? foTownAt(v.x / 100, v.y / 100) : null; l.id = foLotId(k); l.key = k; l.row = v; l.town = t ? t.id : ''; l.homes = foHomesOf(v); lots.push(l); }
  for (const k of foKeys('w.')) { const o = foLine(foGet(k)), F = o && FO_LINE[o.kind]; if (!F || F.as !== 'way') continue; streets.push({ line: o.pts.map(p => [p[0] / 100, p[1] / 100]), w: (o.w || F.w[0] * 100) / 100, kind: F.cat === 'street' ? 'lane' : 'path', name: 'the ' + F.name.toLowerCase() }); }
  for (const k of foKeys('a.')) { const o = foArea(foGet(k)), F = o && FO_AREA[o.kind]; if (!F || F.as !== 'lay') continue; const P = o.pts.map(p => [p[0] / 100, p[1] / 100]); places.push({ poly: P, floor: 'setts', name: F.name }); if (o.kind === 'square') { const c = _fogMid(P); spots.push({ at: c, kind: 'gathering', r: Math.min(3, Math.sqrt(_foBig(P)) / 3), turn: 0 }); } }
  for (const k of foKeys('t.')) { const s = foGet(k); if (!/^(stall|bench|table|cafe|well|pump|fountain|picnic|bandstand|campfire|notice|mark-(bandstand|fountain|well|market|chapel|church|clock))/.test(s)) continue; const o = foThing(s); if (!o) continue; spots.push({ at: [o.x / 100, o.y / 100], kind: /^stall/.test(o.kind) ? 'market-row' : 'gathering', r: FO_MARK[o.kind] ? Math.max(FO_MARK[o.kind].w, FO_MARK[o.kind].d) / 2 + .9 : 1.3, turn: o.turn }); if (spots.length > 160) break; }
  for (const k of foKeys('s.')) { const r = foGet(k); spots.push({ at: [r.x / 100, r.y / 100], kind: 'gathering', r: 2.4, turn: 0 }); }
  _fop.v = (_fop.v || 0) + 1; _fop.C = { lots, streets, places, spots, channels: [], towns: [], v: _fop.v }; const S = _fop.sets || (_fop.sets = _fopNew()); S.ctl.days.clear(); S.ctl.legs.clear(); S.ctl.about.clear(); S.ctl.ids = null; S.ctl.pass = null; S.ctr.rows.clear(); S.ctr.plans.clear(); S.ctr.doors = null; return _fop.C;
}
/** The homes in the city's shape. The order never matters: a home's number comes from its name, so nobody becomes somebody else when a house is added. */
function _fopHomes() {
  const C = foPlan(); if (_cty.homes && _cty.src === C) return _cty.homes; _cty.src = C; _cty.byRoom.clear(); const out = [], by = new Map(); for (const k of foKeys('v.')) { const v = foGet(k); if (v.h) by.set(v.h + '|' + (v.u | 0), [k.slice(2), v]); }
  for (const l of C.lots) {
    const d = cityDoorOf(l), tags = new Set(['village']); if (l.opts.look) tags.add(l.opts.look); let st = ''; { let bd = 9; for (const s of C.streets) for (let i = 1; i < s.line.length; i++) { const q = _ctySegD(d.x, d.y, s.line[i - 1], s.line[i]); if (q < bd) { bd = q; st = s.name; } } } const home = l.use === 'home', n = l.homes, base = { lot: l.id, house: l.key, use: l.use, door: d, tags, street: st, look: l.opts.look || '', floors: l.floors, own: '', name: l.name || '', town: l.town, i: 0, who: [], v: '', lk: l.row.lk || '' };
    const seat = (h, vid, c) => { h.v = vid; for (let k = 0; k < Math.min(3, c || 1); k++) h.who.push('m-' + h.id + '.' + vid + '-' + k); }, put = (h) => { h.i = foHash(h.id + h.v) % 4999; out.push(h); _cty.byRoom.set(h.id, h); if (h.v) _cty.byRoom.set(h.id + '.' + h.v, h); return h; }, own = l.id.slice(3);
    if (home) { const N = l.row.lk ? l.floors : Math.max(1, n); for (let i = 0; i < N; i++) { const h = Object.assign({}, base, { who: [], id: 'home-' + l.id + (N > 1 ? '-' + (i + 1) : ''), kind: N > 1 ? 'flat' : 'house', n: N > 1 ? i + 1 : 0, up: N > 1 ? i / Math.max(1, N - 1) : 0 }), q = by.get(own + '|' + i); if (q) seat(h, q[0], q[1].c); put(h); } }
    else { const q = by.get(own + '|0'), s = Object.assign({}, base, { who: [], id: 'shop-' + l.id, kind: 'shop', n: 0, up: 0 }); if (q) seat(s, q[0], 1); put(s); if (l.floors > 1) { const h = Object.assign({}, base, { who: [], id: 'home-' + l.id + '-1', kind: 'over', n: 1, up: .8 }); if (q) { h.v = q[0]; h.keeper = s.who[0]; h.who.push(s.who[0]); } put(h); } }
  }
  _cty.homes = out; return out;
}
function foHomes() { return foIn(() => _fopHomes()); }
/** The people of one household: full rows. */
function foPeopleOf(vid) { const h = foHomes().find(q => q.v === vid && (q.kind !== 'over')); return h ? h.who.map(id => cityResident(id)).filter(Boolean) : []; }
/** Which household somebody belongs to. */
const foHouseholdOf = (id) => { const m = /\.([A-Za-z0-9_]+)-\d$/.exec(id || ''); return m && foIsOurs(id) ? m[1] : ''; };
/* ---------- the engine's own questions, answered from our shelves when they are about ours ---------- */
/* eslint-disable no-func-assign */
Promise.resolve().then(() => {
  if (typeof cityHomes !== 'function') return;
  { const f = cityPlan; cityPlan = function () { return _fop.on ? foPlan() : f(); }; } { const f = cityHomes; cityHomes = function () { return _fop.on ? _fopHomes() : f(); }; } { const f = cityOn; cityOn = function () { return _fop.on || f(); }; }
  const byId = { cityHome: [cityHome, f => { cityHome = f; }], cityLotRooms: [cityLotRooms, f => { cityLotRooms = f; }], cityResident: [cityResident, f => { cityResident = f; }], _ctyMake: [_ctyMake, f => { _ctyMake = f; }], cityRoomRow: [cityRoomRow, f => { cityRoomRow = f; }], cityKnock: [cityKnock, f => { cityKnock = f; }], cityDoorRow: [cityDoorRow, f => { cityDoorRow = f; }], cityIn: [cityIn, f => { cityIn = f; }], cityWhere: [cityWhere, f => { cityWhere = f; }], cityAt: [cityAt, f => { cityAt = f; }], cityMeet: [cityMeet, f => { cityMeet = f; }], _ctyHomeOf: [_ctyHomeOf, f => { _ctyHomeOf = f; }], _ctyShopOf: [_ctyShopOf, f => { _ctyShopOf = f; }], _ctyPassRow: [_ctyPassRow, f => { _ctyPassRow = f; }] };
  for (const k in byId) { const [f, set] = byId[k]; set(function (id) { return !_fop.on && foIsOurs(id) ? foIn(() => f.apply(this, arguments)) : f.apply(this, arguments); }); }
  { const f = _ctyWords; _ctyWords = function (r) { return r && foIsOurs(r.id) ? foIn(() => f.apply(this, arguments)) : f.apply(this, arguments); }; } { const f = cityPlate; cityPlate = function (h) { if (h && h.lk) { const r = foRoomRow(h.house, h.n); return r && r.n || (FO_ROOMS.find(q => q[0] === (r && r.k)) || FO_ROOMS[0])[1]; } return h && foIsOurs(h.id) ? foIn(() => f(h)) : f(h); }; } { const f = cityOpen; cityOpen = function (h) { return h && foIsOurs(h.id) ? !!(h.lk && h.kind === 'shop') || foIn(() => f(h)) : f(h); }; } { const f = cityBack; cityBack = function (R) { return R && foIsOurs(R.id) ? foIn(() => f(R)) : f(R); }; }
  { const f = cityRoomPlan; cityRoomPlan = function (id) { return foIsOurs(id) ? foIn(() => _ctr.plans.get(id) || foRoomPlan(id) || f(id)) : f(id); }; }
  { const f = cityOut; cityOut = function (x, y, r) { const L = f(x, y, r); if (_fop.on || !foKeys('v.').length) return L; const M = foIn(() => f(x, y, r)); return M.length ? L.concat(M).sort((a, b) => a.d - b.d) : L; }; }
  { const f = cityTick; cityTick = function (ms) { if (_fop.on) return f(ms); const any = foKeys('v.').length; f(any ? (ms || .4) * .7 : ms); if (any) foIn(() => f((ms || .4) * .45)); }; }
  { const f = cityDoorRows; cityDoorRows = function (px, py) { const L = f(px, py); if (_fop.on || !foKeys('h.').length || typeof _fob !== 'undefined' && _fob.on) return L; for (const q of foIn(() => f(px, py))) if (q.kind === 'room') { const R = cityRoomRow(q.id.slice(5)), h = R && R.home; if (h && h.lk) q.words = 'Go in: ' + (h.name || (h.use === 'home' ? 'your house' : 'your shop')); else if (h && !h.v) q.words = 'Look in: ' + (h.name || (h.use === 'home' ? 'an empty house' : 'an empty shop')); L.push(q); } return L; }; }
  { const f = _ctyStairWord, W9 = ['Your own hall. It smells of paint, and a little of you.', 'Nobody has left anything on the stairs. That will change.', 'A door for every room, and all of them yours.']; _ctyStairWord = function (R) { const v = R && foIsOurs(R.lot) && foGet(foLotKey(R.lot)); return v && v.lk ? W9[gardenHash(R.id + _gdToday()) % W9.length] : f(R); }; }   // eslint-disable-line no-func-assign
  { const f = cityDoorRow; cityDoorRow = function (lot) { if (!_fop.on && foIsOurs(lot)) { const r = foGet('r.' + lot.slice(3) + '.0'), v = foGet(foLotKey(lot)); if (v && v.lk && r && r.k === 'ours' && typeof gardenHouseRoomRow === 'function' && gardenHouseMine()) { const R = gardenHouseRoomRow('hs-0'); if (R) return R; } } return f(lot); }; }
  foOn(ks => { if (ks.has('*') || [...ks].some(k => 'hwavsr'.includes(k[0]) && k[1] === '.' || k[0] === 't' && /^t\./.test(k) && /^(stall|bench|table|cafe|well|pump|fountain|picnic|bandstand|campfire|notice)/.test(foGet(k) || 'stall'))) foPlanChanged(); }); setInterval(() => { if (_fop.soon) foPlanChanged(); }, 3000);
});
/* eslint-enable no-func-assign */
/* ---------- rooms ---------- */
const FO_ROOMS = Object.freeze([['oneroom', 'One room for everything'], ['hallparlour', 'Hall and parlour'], ['kitchen', 'A kitchen'], ['salon', 'A drawing room'], ['study', 'A study'], ['workshop', 'A workroom'], ['garret', 'Under the roof'], ['dormitory', 'Beds in a row']]);
const FO_MANNERS = Object.freeze([['tidy', 'Tidy'], ['plain', 'Plain'], ['poor', 'Bare'], ['scholarly', 'Full of books'], ['seafaring', 'Like a cabin'], ['grand', 'Grand'], ['workshop', 'Working'], ['foreign', 'From far away']]);
/** What a floor is before anybody has chosen: something to cook on below, a bed under the roof. By the number of floors. */
const FO_FLOORS = Object.freeze([['oneroom'], ['kitchen', 'garret'], ['kitchen', 'salon', 'garret'], ['kitchen', 'salon', 'study', 'garret'], ['kitchen', 'salon', 'study', 'dormitory', 'garret']]);
/** The row of a room of your own as it counts now. house: 'h.<id>', n: 0 (the only floor) | 1.. . A house that grew keeps its first room. */
function foRoomRow(house, n) { const id = house.slice(2), v = foGet(house), a = foGet('r.' + id + '.' + n), b = !a && n === 1 ? foGet('r.' + id + '.0') : null, r = a || (b && b.k !== 'ours' ? b : null), F = FO_FLOORS[Math.max(1, Math.min(5, v && v.f || 1)) - 1]; return Object.assign({ k: F[Math.min(F.length - 1, Math.max(0, n - 1))] }, r && r.k === 'ours' ? null : r); }
/** A room somebody has laid out (r.<house>.<n>), or an empty one: planned here; the lived-in ones the engine plans itself. */
function foRoomPlan(id) {
  const C3 = window.Vale3D && Vale3D.rooms3, h = /^stair-/.test(id) ? null : cityHome(id); if (!C3 || !h) return null; const own = h.lk && h.kind !== 'shop', row = own ? foRoomRow(h.house, h.n) : foGet('r.' + h.house.slice(2) + '.' + h.n); if (h.v && !row) return null; const who = h.who.map(q => cityResident(q)).filter(Boolean), things = who.length ? [].concat(...who.map(r => _ctyMine(r, h.kind === 'shop'))).slice(0, 9) : [], X = CITY_SHOPS[h.use] || {};
  const P = h.kind === 'shop' ? C3.planOf({ id, seed: gardenHash('room|' + id + (row && row.x || 0)), tpl: X.tpl || (_CTY_TAVERN[h.use] || _CTY_TAVERN[X.like] ? 'tavern' : 'counter'), use: X.like && !X.tpl ? X.like : h.use, style: row && row.w || X.style, up: 0, look: h.look, belongings: things.map(b => ({ at: b.at, model: b.model })), ways: cityLotRooms(h.lot).some(q => q.kind !== 'shop') ? [{ id: 'up', plate: 'Private' }] : [] }) : C3.planOf({ id, seed: gardenHash('room|' + id + (row && row.x || 0)), own: h.lk ? 1 : 0, set: h.lk && row && C3.setOf ? C3.setOf(row.i) : null, tpl: row && row.k || 'oneroom', style: row && row.w || 'plain', up: h.up || 0, look: h.look, belongings: things.map(b => ({ at: b.at, model: b.model, v: b.v })) });
  if (h.lk && row && h.kind !== 'shop' && C3.dress) C3.dress(P, row); P.mine = things; if (_ctr.plans.size > 24) _ctr.plans.delete(_ctr.plans.keys().next().value); _ctr.plans.set(id, P); return P;
}
