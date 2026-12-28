/* ============================================================
   A GAMES TABLE INDOORS: the seventeen table games (94-garden-zz-tables-1core.js) at a table that stands inside a venue's hall (94-garden-x-venue-3halls.js).
   A hall that has `tables: [[x, z], ...]` (its own units) has one at each. It is an ordinary table of kind 'map' whose place in the garden is nowhere (cells below 0), with the
   id 'vt-<hall>-<n>': so the host keeps it, deals and referees it, and friends are told of it, like any other. What is different indoors:
     where you sit     _vht.at = { id, seat }: your stool (the core asks gardenVenueStool() each tick); the hall draws you on it (gardenHallSeat, src/vale3d/59b-venue-0hall.js)
     who comes         the hall's regulars and whoever is out and about; they come over from the bar in a moment and never cross the garden for it
   ============================================================ */
const _vht = { at: null };
const _vhtId = (id) => /^vt-([a-z]+)-(\d)$/.exec(String(id || ''));
/** The hall you stand in, or ''. */
const _vhtHall = () => (typeof _grm !== 'undefined' && _grm.on && _vnh.hall || '');
/** The stool you are on, for the tables' core: { id, seat }, or null. */
function gardenVenueStool() { const m = _vht.at && _vhtId(_vht.at.id); if (m && m[1] !== _vhtHall()) _vht.at = null; return _vht.at; }
/** Where whoever holds this slot sits in a hall: { T, n (which table), seat } or null. */
function gardenHallSeat(use, slot) { for (const T of _gt.T.values()) { const m = _vhtId(T.id); if (!m || m[1] !== use) continue; const seat = T.seats.findIndex(q => q && q.w === slot); if (seat >= 0 && !T.away[seat]) return { T, n: Number(m[2]), seat }; } return null; }
{ /* eslint-disable no-func-assign */
  let had = null, all = null; const rows0 = _gtMapRows, sit0 = gtSit, keep0 = _gtKeepFolk, folk0 = gardenTableFolk, stop0 = gartActStop;
  _gtMapRows = function () { const L = rows0(); if (had === L) return all; had = L; all = L.slice(); let k = 0; for (const H of Object.values(VENUE_HALLS)) (H.tables || []).forEach((q, n) => { k++; all.push({ id: `vt-${H.use}-${n + 1}`, k: 'map', x: -200 - k * 9, y: -200, turn: 0, name: H.name }); }); return all; };
  /* (the panel's Get up, and leaving a hall) */
  gartActStop = function () { if (_vht.at) { _vht.at = null; _gt.at = 0; _vhtTick(); return; } return stop0.apply(this, arguments); };
  gtSit = function (id, seat) {
    const m = _vhtId(id); if (!m) return sit0(id, seat); const H = VENUE_HALLS[m[1]]; if (!H) return false;
    if (_vhtHall() !== m[1]) { if (typeof _grm !== 'undefined' && _grm.on) gardenToast(`That table is in ${H.name.replace(/^The /, 'the ')}.`); else { gardenRoomGo(H.room, true); gardenToast('It is the table with the board on it.'); } return true; }
    const L = _gt.T.get(id), me = gtMySlot(), free = (i) => !(L && L.seats[i]) || L.seats[i].w === me; let i = seat; if (i == null && L) { const k = gtMySeat(L); if (k >= 0) i = k; }
    if (i == null) { const t = H.tables[m[2] - 1], M = vnAt(H, _grm.me.x, _grm.me.y), q = [0, 1, 2, 3].filter(free).map(k => [Math.hypot(t[0] + GT_SEAT_AT[k][0] - M.x, t[1] + GT_SEAT_AT[k][1] - M.z), k]).sort((a, b) => a[0] - b[0])[0]; if (!q) { gardenToast('Every stool is taken.'); return false; } i = q[1]; } else if (!free(i)) return false;
    _vht.at = { id, seat: i }; _gt.at = 0; _vhtTick(); return true;
  };
  /** The hall's own people first (its `regulars`), then whoever is out in the town. */
  gardenTableFolk = function (T) {
    const m = T && _vhtId(T.id); if (!m) return folk0(T); const H = VENUE_HALLS[m[1]] || {}, busy = new Set([..._gt.T.values()].flatMap(q => q.seats.filter(s => s && s.n).map(s => s.n))); for (const R of _vn.on.values()) if (R.ph !== 'end') R.seats.forEach((s, n) => { if (s.w < 0) busy.add(vnFolkId(R, n)); });
    const L = (H.regulars || []).filter(v => !busy.has(v) && VALE_FOLK_ROW.get(v)).map((v, n) => ({ id: v, name: VALE_FOLK_ROW.get(v).name, d: n, out: true })), at = Object.assign({}, T, { x: _gw.px, y: _gw.py }); for (const r of folk0(at)) if (r.out && !busy.has(r.id) && !L.some(q => q.id === r.id)) L.push(r); return L.slice(0, 24);
  };
  _gtKeepFolk = function (T, now) {
    if (!_vhtId(T.id)) return keep0(T, now); T.seats.forEach((q) => { if (!q || !q.n || q.here) return; q.t0 = q.t0 || now; if (now - q.t0 < 2600) return; q.here = 1; T.say = ''; _gtTalk(T, q.n, 'come'); if (T.bet && _gtPurse(q.n) < T.bet) { T.bet = 0; T.ok = {}; _gtTalk(T, q.n, 'poor'); _gtSay(T, `${gtName(q)} cannot match that today, so this one is for fun.`); } try { gtSound('tap'); } catch (e) { /* quiet */ } _gtTell(T); });
  };
} /* eslint-enable no-func-assign */
/** The tables' own tick, kept going indoors as well (outdoors it hangs on the garden's prompt). */
function _vhtTick() { const now = performance.now(); if (now - _gt.at < 200) return; _gt.at = now; try { _gtTick(now); } catch (e) { console.error('[tables indoors]', e); } }
/** What stands at a hall's tables for the hand to use: rows for the room's spots. */
function vnTableSpots(H) { if (_vht.at) return []; return (H.tables || []).map(([x, z], n) => { const T = _gt.T.get(`vt-${H.use}-${n + 1}`), who = T && T.seats.find(q => q && q.w != null), full = T && T.seats.every(Boolean); return { id: 'vt:' + (n + 1), x, z, tip: full ? 'Every stool is taken' : who ? `Sit down with ${gtName(who)}` : 'Sit down for a game of something' }; }); }
function vnTableAct(H, id) { const m = /^vt:(\d)$/.exec(id); if (!m) return false; gtSit(`vt-${H.use}-${m[1]}`); return true; }
