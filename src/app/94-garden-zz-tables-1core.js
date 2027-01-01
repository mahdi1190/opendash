/* ============================================================
   TABLE GAMES (docs/dev/GARDEN_TABLES.md): sit down at a table with a friend who is in the garden, or call one of the vale's folk over, and
   play. The rules are 94-garden-zz-tables-0rules.js, the panel is 2ui.js, the table itself and what lies on it src/vale3d/79-zz-tables.js.

   A TABLE is one of three things, all played at the same way:
     port    a folding table you set out where you stand (Menu, Play, Games table). Gone when it is packed up or left empty; never saved.
     map     anything the map stands of kind 'games-table' (four stools). Nothing here names a place: add a row to the map and it works.
     stone   a 'draughts-table' the map already has (two stools). Its own moves (94-garden-zz-7act-6pair.js) are how you sit there.
   The garden's own computer (the HOST: you, when you are alone) keeps every table, deals, checks each move and plays for the villagers. A
   guest only asks (gl:fx c 'tg', e 'do') and is told the table as they may see it (e 'st'): their own cards, never anybody else's. So each
   state goes to each friend by itself, never to 'all'.
     _gt.T              Map id -> table {id, k, x, y, turn, seats: [null | {w: a person's slot} | {n: a villager's id}], ph: 'lobby' | 'play' | 'over',
                        game, s: the game's state (a guest's: only what they may see), order: [the seat of each player], round, wins, chips, bet, ok, hold, pay}
     gtDo(op)           anything anybody does to a table: ['put', x, y, turn], ['sit', id, seat], ['up', id], ['game', id, game], ['call', id, seat,
                        villager], ['bet', id, coins each], ['ok', id, coins each], ['ask', id, slot], ['send', id, seat], ['go', id], ['mv', id, n, move], ['off', id], ['pack', id]
     gardenTablesOpen() the way in from the menu: the nearest table with a free stool, or a new one, and you sit down
   Rewards: 2 XP for a day's first three wins (gpPay's own daily limit), and a villager likes you a little more, once a day. Coins change hands
   only when everybody at the table agreed to play for them (STAKES, below).
   ============================================================ */
const GT_SEAT_KINDS = Object.freeze(['games-seat-a', 'games-seat-b', 'games-seat-c', 'games-seat-d']);   // (south, east, north, west of the table; a letter each, so a friend's screen knows which stool: gl:dg u)
/** Where each stool is, in the table's own units (x right, z to the front), and which way its sitter faces: the model reads the same rows. */
const GT_SEAT_AT = Object.freeze([[0, .8, Math.PI], [.8, 0, -Math.PI / 2], [0, -.8, 0], [-.8, 0, Math.PI / 2]].map(r => Object.freeze(r)));
const GT_MAX = 3, GT_KEEP_MS = 90000, GT_KEEP_ALONE_MS = 15 * 60000, GT_EMPTY_MS = 4 * 60000, GT_CALL_FAR = 45;
for (const kind of GT_SEAT_KINDS) {
  if (!GARDEN_PLAY.has(kind)) GARDEN_PLAY.set(kind, Object.freeze({ kind, verb: 'Sit down for a game', sound: 'wood', ms: 4000, first: '' }));
  GARDEN_ACTS['p-' + kind] = Object.freeze({ verb: 'Sit down for a game', dir: 'n', ms: 4000, hold: true, sound: 'wood', first: '', play: kind, wire: 'look', enter: {} });
}
const _gt = { T: new Map(), n: 0, rev: 0, at: 0, me: null, want: null, minimised: false, rowsRev: -1, rows: [], baseRows: null, map: null, mapSrc: null, paid: new Set() };
const gtGuest = () => typeof _gflGuest === 'function' && _gflGuest();
const gtHosting = () => typeof _gflHost === 'function' && _gflHost();
const gtMySlot = () => (gtGuest() ? _gflMySlot() : 0);
const _gtSeatN = (T) => (T.k === 'stone' ? 2 : GT_SEATS);
/** A name for whoever is on a seat, as this screen says it. */
function gtName(q) {
  if (!q) return ''; if (q.n) { const r = VALE_FOLK_ROW.get(q.n); return r ? r.name : 'A villager'; }
  if (q.w === gtMySlot()) return 'You'; if (q.w === 0) { const H = typeof _gll !== 'undefined' && _gll.actors && _gll.actors.get(0); return H && H.n ? String(H.n).split(/\s+/)[0].slice(0, 16) : 'Your host'; }
  const A = typeof _gll !== 'undefined' && _gll.actors && _gll.actors.get(q.w); return A && A.n ? String(A.n).split(/\s+/)[0].slice(0, 16) : 'A friend';
}
const gtPlayerSeat = (T, p) => (T.order ? T.order[p] : null);
const gtPlayerOf = (T, seat) => (T.order ? T.order.indexOf(seat) : -1);
/** The words of what happened, with names in ({0} is a player): 'You' takes its own verbs. */
function gtWords(T, text) {
  const you = { has: 'have', is: 'are', takes: 'take', draws: 'draw', passes: 'pass', folds: 'fold', checks: 'check', calls: 'call', raises: 'raise', pushes: 'push', says: 'say', loses: 'lose', stands: 'stand', goes: 'go', knocks: 'knock', ends: 'end' };
  return String(text || '').replace(/\{@(\d+)\}/g, (all, w) => gtName({ w: Number(w) })).replace(/\{(\d)\}(’s)?( \w+)?/g, (all, p, own, verb) => { const q = T.seats[gtPlayerSeat(T, Number(p))], name = gtName(q); if (name !== 'You') return name + (own || '') + (verb || ''); if (own) return 'Your' + (verb || ''); const v = (verb || '').trim(); return 'You' + (v ? ' ' + (you[v] || v) : ''); }).replace(/([a-z] )You\b/g, '$1you').replace(/ and goes again/, (all, i, s) => (/^You\b/.test(s) ? ' and go again' : all));
}
/** The game as you may see it (at home the whole of it is here: other people's cards are turned over). */
const gtSeen = (T) => (!T || !T.s ? null : gtGuest() ? T.s : GT_GAME.get(T.game).view(T.s, gtMyPlayer(T)));
const gtMine = () => (_gt.me && _gt.T.get(_gt.me.id)) || null;
const gtMySeat = (T) => (T ? T.seats.findIndex(q => q && q.w === gtMySlot()) : -1);
const gtMyPlayer = (T) => { const s = gtMySeat(T); return s < 0 ? -1 : gtPlayerOf(T, s); };

/* ---------- the tables there are ---------- */
/** The ones the map stands: kind 'games-table' (four stools) and 'draughts-table' (its own two). */
function _gtMapRows() {
  let D = null; try { D = gardenIslandData().things; } catch (e) { D = null; } if (_gt.map && _gt.mapSrc === D) return _gt.map; const out = [];
  if (D && D.rows) D.rows.forEach((r, n) => { const kind = D.kinds[r[0]]; if ((kind === 'games-table' || kind === 'draughts-table') && !(r[4] || 0)) out.push({ id: r[5] || 'pt-' + n, k: kind === 'games-table' ? 'map' : 'stone', x: r[1], y: r[2], turn: r[3] || 0, name: r[6] || '' }); });
  try { if (GARDEN_MAP6) for (const r of gardenMore6()) { const kind = r.art || r.kind; if ((kind === 'games-table' || kind === 'draughts-table') && !(r.layer || 0)) out.push({ id: r.id, k: kind === 'games-table' ? 'map' : 'stone', x: r.x, y: r.y, turn: r.turn || 0, name: r.name || '' }); } } catch (e) { /* the older maps */ }
  _gt.mapSrc = D; _gt.map = out; _gt.rev++; return out;
}
function _gtFresh(o) { return Object.assign({ seats: Array(o.k === 'stone' ? 2 : GT_SEATS).fill(null), ph: 'lobby', game: 'chess', s: null, order: null, round: 0, wins: {}, chips: null, say: '', bet: 0, ok: {}, hold: null, pay: null, gid: '', max: 0, away: {}, emptyAt: performance.now(), botAt: 0 }, o); }
/** The live table for an id: one of the map's is made the first time anybody sits there. */
function _gtOf(id) { const T = _gt.T.get(id); if (T) return T; const m = _gtMapRows().find(r => r.id === id); if (!m) return null; const N = _gtFresh({ id: m.id, k: m.k, x: m.x, y: m.y, turn: m.turn, game: m.k === 'stone' ? 'draughts' : 'chess' }); _gt.T.set(id, N); _gt.rev++; return N; }
/** Every table standing now, live or not: [{id, k, x, y, turn}]. */
function gardenTables() { const L = _gtMapRows().filter(r => !_gt.T.has(r.id)); return L.concat([..._gt.T.values()]); }
/** A stool in the garden's own cells, and the way its sitter faces. */
function _gtStool(T, seat) { const [sx, sz] = GT_SEAT_AT[seat], a = -(T.turn || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: T.x + sx * c + sz * s, y: T.y + (-sx * s + sz * c) / .8 }; }
const _gtSolid = (T) => ({ x0: T.x - 0.36, y0: T.y - 0.4, x1: T.x + 0.36, y1: T.y + 0.4, src: 'the games table' });
/* the stools are places to use like any other: a kind each, standing at the table */
{
  const things0 = gardenPlayThings, rows0 = gardenPlayActRows;
  gardenPlayThings = function () {   // eslint-disable-line no-func-assign
    const base = things0(); _gtMapRows(); if (_gt.rowsRev === _gt.rev && _gt.baseRows === base) return _gt.rows; _gt.rowsRev = _gt.rev; _gt.baseRows = base;
    _gt.rows = base.slice(); for (const T of gardenTables()) if (T.k !== 'stone') for (const kind of GT_SEAT_KINDS) _gt.rows.push({ id: T.id, kind, x: T.x, y: T.y, turn: T.turn || 0, layer: 0, name: '', v: 0 }); return _gt.rows;
  };
  gardenPlayActRows = function (px, py) {   // eslint-disable-line no-func-assign
    const best = new Map(), out = []; for (const r of rows0(px, py)) { const i = GT_SEAT_KINDS.indexOf(r.kind); if ((i >= 0 || r.kind === 'draughts-table') && r.stand && Math.hypot(r.stand.x - px, (r.stand.y - py) * .8) < .9) r.pri = Math.max(r.pri || 0, .7);   /* (you walked up to its stool: it comes before whoever happens to pass, and before the goose) */ if (i < 0) { out.push(r); continue; } const T = _gt.T.get(r.src), q = T && T.seats[i]; if (q && q.w !== gtMySlot()) continue; r.key = 'table:' + r.src + ':' + i; const d = Math.hypot(r.stand.x - px, r.stand.y - py), b = best.get(r.src); if (!b || d < b.d) best.set(r.src, { d, r }); }
    for (const b of best.values()) out.push(b.r); return out;   // (one line a table: the free stool nearest to you)
  };
  const did0 = gardenPlayDid; gardenPlayDid = function (kind) { if (!GT_SEAT_KINDS.includes(kind)) did0(kind); };   // eslint-disable-line no-func-assign
  if (typeof gardenKitSolids === 'function') { const solids0 = gardenKitSolids; gardenKitSolids = function () { const L = [..._gt.T.values()].filter(T => T.k === 'port'); return L.length ? solids0().concat(L.map(_gtSolid)) : solids0(); }; }   // eslint-disable-line no-func-assign
}
function _gtMoved() { _gt.rev++; _gt.baseRows = null; if (typeof _vkSolidsChanged === 'function') _vkSolidsChanged(); }

/* ---------- somewhere to set one out ---------- */
/** Open ground for a table near a point: the table itself and at least three of its stools clear. null when it is too crowded here. */
function _gtRoom(px, py) {
  const fs = _gw.folkSolid; _gw.folkSolid = false;
  try {
    const at = []; for (const d of [1.5, 2, 2.6, 3.3]) for (let k = 0; k < 12; k++) at.push([Math.cos(k * Math.PI / 6 + Math.PI / 2) * d, Math.sin(k * Math.PI / 6 + Math.PI / 2) * d * .9]);
    let best = null; for (const [dx, dy] of at) { const T = { x: Math.round((px + dx) * 10) / 10, y: Math.round((py + dy) * 10) / 10, turn: 0 }; if (!_gtRoomAt(T)) continue; const n = [0, 1, 2, 3].filter(i => { const p = _gtStool(T, i); return _gwFree(p.x, p.y); }).length; if (n < 3) continue; const v = n * 2 - Math.hypot(dx, dy); if (!best || v > best.v) best = { v, x: T.x, y: T.y }; }
    return best;
  } finally { _gw.folkSolid = fs; }
}
function _gtRoomAt(T) {
  for (const [dx, dy] of [[0, 0], [.4, 0], [-.4, 0], [0, .5], [0, -.5]]) if (!_gwFree(T.x + dx, T.y + dy, .1)) return false;
  return !gardenTables().some(q => Math.hypot(q.x - T.x, q.y - T.y) < 3);
}

/* ---------- the villagers ---------- */
/** Who could come over: [{id, name, d: how far in cells, out: out and about (else at home)}], the nearest first. [] on a visit: the host calls them. */
function gardenTableFolk(T) {
  if (typeof _vfr === 'undefined' || !_vfr.on || !T) return []; const busy = new Set([..._gt.T.values()].flatMap(q => q.seats.filter(s => s && s.n).map(s => s.n)));
  return (_vfr.list || []).filter(V => V.x != null && !busy.has(V.id) && !V.drive && !V.hold && !V.visit && V.entry && !V.entry.offmap).map(V => ({ id: V.id, name: V.row.name, d: Math.hypot(V.x - T.x, V.y - T.y), out: !V.inside && V.entry.act !== 'sleep' })).filter(r => r.d < GT_CALL_FAR || r.out).sort((a, b) => (a.out === b.out ? a.d - b.d : a.out ? -1 : 1)).slice(0, 24);
}
/** Something they say at the table, in their own words (0folk.js). */
function _gtTalk(T, id, k) { const line = gtFolkLine(id, k === 'bed' ? 'come' : k); if (line) { T.talk = [id, line]; T.talkAt = T.n || 0; } }
/** Whoever is called does not have to cross the vale: they step out a few paces from the table, on the side they would have come from, where the way to the stool is clear. */
function _gtBringNear(T, V, at) {
  const a = Math.atan2(V.y - T.y, V.x - T.x), clear = (x, y) => { for (let k = 0; k < 9; k++) { const f = k / 10; if (!_gwFree(x + (at.x - x) * f, y + (at.y - y) * f)) return false; } return x > 2 && y > 2 && x < GARDEN_WORLD.cols - 2 && y < GARDEN_WORLD.rows - 2; };
  for (const d of [5, 4, 3, 6]) for (const da of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, Math.PI]) { const x = at.x + Math.cos(a + da) * d, y = at.y + Math.sin(a + da) * d; if (clear(x, y) && Math.hypot(x - _gw.px, y - _gw.py) > 1.2) { _vfrHide(V); V.x = x; V.y = y; return; } }
  _vfrHide(V); V.x = at.x; V.y = at.y;   // (hemmed in on every side: straight to the stool)
}
/** A villager is on their way to a stool, or on it: this keeps them there while the table wants them. */
function _gtKeepFolk(T, now) {
  T.seats.forEach((q, i) => {
    if (!q || !q.n) return; const V = _vfr.on && _vfr.V.get(q.n); if (!V || !V.entry || V.entry.offmap) { _gtStandUp(T, i); return; } if (V.drive || V.hold) return;   // (off for a game, or stopped to talk: they come back to the stool after)
    const v = V.visit, s = _gtStool(T, i);
    if (!v || v.table !== T.id) {
      const at = T.k === 'stone' ? _gtStoneStand(T, i) : _gwFree(s.x, s.y) ? s : _gwNearestFreePt(s.x, s.y, 2); if (!at) { _gtStandUp(T, i); return; }
      if (Math.hypot(V.x - T.x, V.y - T.y) > 6) _gtBringNear(T, V, at);
      V.inside = false; V.mark = false; V.path = null; V.pathFor = ''; V.arrived = false; V.greet = null; V.noWay = false;
      V.visit = { at, until: now + 60000, pair: T.id, table: T.id, kind: 'games-table', word: T.k === 'stone' ? (i ? 'p2-' : 'p-') + 'draughts-table' : 'p-' + GT_SEAT_KINDS[i] }; q.t0 = q.t0 || now;
      return;
    }
    v.until = now + 60000; const d = Math.hypot(V.x - v.at.x, V.y - v.at.y);
    if (!v.arr && now - (q.t0 || now) > 15000) { _vfrHide(V); V.x = v.at.x; V.y = v.at.y; V.path = null; }   // (they were a few steps away: something is in the way, so they are simply there)
    if (!v.arr && now - (q.t0 || now) > 75000) { _gtSay(T, `${V.row.name} cannot find a way over.`); _gtStandUp(T, i); return; }
    const here = !!v.arr && d < .5; if (here && !q.here) { q.here = 1; T.say = ''; _gtTalk(T, q.n, 'come'); if (T.bet && _gtPurse(q.n) < T.bet) { T.bet = 0; T.ok = {}; _gtTalk(T, q.n, 'poor'); _gtSay(T, `${V.row.name} cannot match that today, so this one is for fun.`); } try { gtSound('tap'); } catch (e) { /* quiet */ } _gtTell(T); }
  });
}
function _gtStoneStand(T, i) { const s = _gapStand({ kind: 'draughts-table', x: T.x, y: T.y, turn: T.turn }, null, null, i === 1); return _gwFree(s.x, s.y) ? { x: s.x, y: s.y } : _gwNearestFreePt(s.x, s.y, 2.5); }
function _gtFree(id) { const V = typeof _vfr !== 'undefined' && _vfr.V && _vfr.V.get(id); if (V && V.visit && V.visit.table) { V.visit = null; V.mark = false; V.drawn = ''; V.arrived = false; V.path = null; V.pathFor = ''; } }

/* ---------- STAKES: playing for coins ----------
   Only games of people against people (never blackjack: that is against the house). Everybody puts in the same, everybody has to agree, and the
   winner takes the pot; a draw gives it back. Poker: a hundred acorns are the stake, and each hand ends with coins for acorns.
   The host says who put in what (T.hold, by player) and who gets what (T.pay, by seat); each computer moves only its own coins, as ONE line in the garden's
   ledger for each game (pl.tg.<game>): the stake taken when it is dealt, turned into what the game came to when it ends. Getting up or calling it off loses the stake to the rest.
   When somebody's line drops or the page is closed it was never played: everybody's line goes to nothing. A villager risks what is in their purse for the day, and the village
   together loses no more than GT_VILLAGE_DAY to you in a day (coins are for work done: docs/dev/GARDEN.md section 6). */
const GT_BETS = Object.freeze([0, 20, 40, 100, 200]), GT_VILLAGE_DAY = 200;
const _gtCoins = () => { try { return Math.floor(gardenWallet().coins) || 0; } catch (e) { return 0; } };
const _gtCanBet = (T) => { const G = GT_GAME.get(T.game); return !!G && G.min >= 2 && !G.solo; };
/** What a villager still has to play with today. */
function _gtPurse(id) { const v = String(gpGet('tgp.' + id, '')).split('|'); return v[0] === _gdToday() ? Number(v[1]) || 0 : gtPurse(id); }
function _gtPurseAdd(id, n) { gpSet('tgp.' + id, _gdToday() + '|' + Math.max(0, _gtPurse(id) + n)); }
const _gtVillageLost = () => { const v = String(gpGet('tgv', '')).split('|'); return v[0] === _gdToday() ? Number(v[1]) || 0 : 0; };
/** The most anybody here can play for: what the poorest villager at the table has left. */
function _gtMaxBet(T) { if (gtGuest()) return T.max || 0; const F = T.seats.filter(q => q && q.n); return !F.length ? 200 : _gtVillageLost() >= GT_VILLAGE_DAY ? 0 : Math.min(200, ...F.map(q => _gtPurse(q.n))); }
/** Everything the panel needs to know about the stake. agreed: by seat; ready: nobody else is still to agree. */
function gtStakes(T) {
  const can = _gtCanBet(T), coins = _gtCoins(), me = gtMySeat(T), who = _gtWho(T, me), max = can ? _gtMaxBet(T) : 0, F = T.seats.filter(q => q && q.n), agreed = T.seats.map((q, i) => !!q && (q.n ? true : !!T.ok[i])), wait = T.bet ? who.filter(i => i !== me && T.seats[i].w != null && !T.ok[i]) : [];
  const no = (n) => (n > coins ? `You have ${_gdpNum(coins)} coins` : n > max ? !gtGuest() && _gtVillageLost() >= GT_VILLAGE_DAY ? 'The village has lost enough coins to you for one day' : F.length === 1 ? `${gtName(F[0])} will not play for that much today` : 'Somebody here will not play for that much today' : '');
  return { can, bet: T.bet, coins, pot: T.hold && T.ph !== 'lobby' ? T.hold.reduce((a, b) => a + b, 0) : T.bet * who.length, options: can ? GT_BETS.map(n => ({ n, ok: !no(n), why: no(n) })) : [], agreed, mine: !!T.ok[me], ready: !wait.length, why: wait.length ? `Waiting for ${gtName(T.seats[wait[0]])} to agree` : '' };
}
/** The host: who gets what, by player. */
function _gtPayOut(T, by) { T.pay = T.seats.map(() => 0); T.order.forEach((i, p) => { T.pay[i] = by[p]; const q = T.seats[i]; if (q && q.n) _gtPurseAdd(q.n, by[p]); }); }
/** The host: a game that stops before its end. `quit`: the seat that gave up (their coins go to the others), or -1 (everybody has theirs back). Poker's pot goes back as the hand was before it. */
function _gtEndEarly(T, quit, gone) {
  if (!T.hold || !T.order || T.pay) return; const p = T.order.indexOf(quit), rest = T.order.map((_, k) => k).filter(k => k !== p && T.hold[k] > 0), share = p >= 0 && rest.length ? Math.floor(T.hold[p] / rest.length) : 0;
  _gtPayOut(T, T.hold.map((h, k) => (p < 0 ? h : k === p ? 0 : h + (rest.includes(k) ? share : 0)))); if (gone && gone.n) _gtPurseAdd(gone.n, T.hold[T.order.findIndex(i => !T.seats[i])] || 0); _gtSettle(T); T.hold = null; T.ok = {}; T.bet = 0; T.chips = null;
}
/** This computer's own coins, for the game at a table: one ledger line, written again as the game goes. */
/** The game this browser has coins in, kept in case the page is closed in the middle (this browser's own: another device must not call it off). */
function _gtMark(k) { try { if (k) localStorage.setItem('freeflo-table-stake', k); else localStorage.removeItem('freeflo-table-stake'); } catch (e) { /* private window */ } }
const _gtOpen = new Map();   // game -> {key, hold, table, folk, seat}
function _gtCoinLine(o, c) { const g = _gdG(); g.led[o.key] = { d: o.day, k: 'pl', c, n: 1, w: 'table' }; _gdSave(); if (typeof gardenTickSoon === 'function') gardenTickSoon(); }
function _gtSettle(T) {
  if (T.ph === 'play' && !T.hold) T.won = undefined; if (!T.gid) return; let o = _gtOpen.get(T.gid); const seat = gtMySeat(T);
  if (!o && T.ph === 'play' && T.hold && !T.pay) { const p = gtMyPlayer(T), n = p < 0 ? 0 : T.hold[p]; if (!n) return; o = { key: 'pl.tg.' + T.gid, day: _gdToday(), hold: n, table: T.id, seat, folk: T.seats.some(q => q && q.n) }; _gtOpen.set(T.gid, o); T.won = undefined; _gtMark(o.key); _gtCoinLine(o, -n); try { gtSound('coins'); } catch (e) { /* quiet */ } return; }
  if (!o || !T.pay || o.done) return; o.done = 1; const c = (T.pay[o.seat] || 0) - o.hold; T.won = c; _gtMark(''); _gtCoinLine(o, c); if (c > 0) try { gtSound('coins'); } catch (e) { /* quiet */ } if (o.folk && !gtGuest()) gpSet('tgv', _gdToday() + '|' + (_gtVillageLost() + c));
}
/** Stakes of games that are no more (the page was closed, the host went): back as if never put in. */
function _gtVoid() {
  if (!_gt.voided) { _gt.voided = 1; let k = ''; try { k = localStorage.getItem('freeflo-table-stake') || ''; } catch (x) { /* none kept */ } const e = k && _gdG().led[k]; if (k) { if (e) e.c = 0; _gtMark(''); gardenToast('Your last game never finished, so your coins are back.'); } }
  for (const [gid, o] of _gtOpen) if (!o.done) { const T = _gt.T.get(o.table); if (T && T.gid === gid) continue; o.done = 1; _gtMark(''); _gtCoinLine(o, 0); gardenToast('The game was cut short. Your coins are back.'); }
}

/* ---------- the referee (the host's computer) ---------- */
function _gtSay(T, text) { T.say = text; }
/** `lost`: they went (the line dropped, the page closed) and did not choose to. */
function _gtStandUp(T, i, lost) {
  const q = T.seats[i]; if (!q) return; if (q.n) _gtFree(q.n); T.seats[i] = null; delete T.away[i];
  delete T.ok[i]; if (T.ph !== 'lobby' && gtPlayerOf(T, i) >= 0) { if (T.ph === 'play') { _gtSay(T, `${q.n ? gtName(q) : `{@${q.w}}`} ${lost ? 'lost touch' : 'got up'}. The game is off.${T.hold ? lost || q.n ? ' Everybody has their coins back.' : ' The stake goes to the rest.' : ''}`); _gtEndEarly(T, lost || q.n ? -1 : i, q); } T.ph = 'lobby'; T.s = null; T.order = null; T.chips = null; T.round = 0; }
  _gtTell(T);
}
/** The players: whoever sits at the table, in order round it, a different one first each round. More than the game takes: whoever began it plays (`by`: their seat), then the other people, then the folk. */
function _gtWho(T, by) { const G = GT_GAME.get(T.game), rank = (i) => (i === by ? 0 : T.seats[i].n ? 2 : 1); return T.seats.map((q, i) => (q && !(q.n && !q.here) ? i : -1)).filter(i => i >= 0).sort((a, b) => rank(a) - rank(b) || a - b).slice(0, G.max).sort((a, b) => a - b); }
function _gtDeal(T, by) {
  const G = GT_GAME.get(T.game); if (!G) return false; const L = _gtWho(T, by); if (L.length < G.min) return false; if (T.bet && !_gtCanBet(T)) T.bet = 0;
  const same = T.last && T.last.join() === L.join() && T.lastGame === T.game; if (!same) { T.round = 0; T.chips = null; T.first = Math.max(0, L.indexOf(by)); }
  T.last = L; T.lastGame = T.game; const cards = !!G.chips;
  // (white goes round in turn; with acorns the seats stay as they are and the button moves, so everybody's pile stays theirs)
  const order = cards ? L : L.map((_, i) => L[(i + T.round + T.first) % L.length]); if (cards && T.chips && (G.solo ? T.chips.every(c => c < 5) : T.chips.filter(c => c > 0).length < 2)) T.chips = null;
  const put = order.map((_, p) => (!T.bet ? 0 : cards && T.chips ? Math.floor(T.chips[p] * T.bet / 100) : T.bet));
  if (T.bet) {   // (everybody has to have agreed, and to have it)
    T.ok[by] = 1; const wait = L.find(i => T.seats[i].w != null && !T.ok[i]); if (wait != null) { _gtSay(T, `Ready to play for ${T.bet} coins each. Waiting for {@${T.seats[wait].w}} to agree.`); _gtTell(T); return false; }
    const F = order.map((i, p) => [T.seats[i], put[p]]).filter(([q]) => q.n), poor = F.find(([q, n]) => _gtPurse(q.n) < n) || (!T.chips && _gtVillageLost() >= GT_VILLAGE_DAY && F[0]);
    if (poor) { T.bet = 0; T.ok = {}; T.chips = null; _gtTalk(T, poor[0].n, 'poor'); _gtSay(T, `${gtName(poor[0])} is done with coins for today. The next one is for fun.`); _gtTell(T); return false; }
  }
  T.order = order; T.hold = T.pay = null; T.gid = ''; if (T.bet) { T.hold = put; T.gid = Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36);   /* clock-ok: only unique */ order.forEach((i, p) => { const q = T.seats[i]; if (q.n) _gtPurseAdd(q.n, -put[p]); }); }
  T.s = G.make(L.length, Math.random, { chips: T.chips || undefined, round: T.round }); T.ph = 'play'; T.round++; T.n = (T.n || 0) + 1; T.botAt = 0; T.talk = null; T.mover = null; _gtSay(T, T.s.say ? T.s.say : 'A new game.');
  const v = L.find(i => T.seats[i].n); if (v != null && Math.random() < .5) _gtTalk(T, T.seats[v].n, 'start'); if (G.result(T.s)) _gtOver(T); return true;
}
function _gtOver(T) {
  const G = GT_GAME.get(T.game), r = G.result(T.s); if (!r) return false; T.ph = 'over'; if (T.s.chips) T.chips = T.s.chips.slice(); if (!T.chips || T.chips.filter(c => c > 0).length < 2) T.ok = {};   // (hand after hand of poker is one agreement)
  if (T.hold) { const pot = T.hold.reduce((a, b) => a + b, 0), n = r.win.length; _gtPayOut(T, T.order.map((_, p) => (T.chips && G.chips ? Math.floor(T.chips[p] * T.bet / 100) : !n ? T.hold[p] : r.win.includes(p) ? Math.floor(pot / n) : 0))); }
  for (const p of r.win) { const q = T.seats[T.order[p]], k = q && (q.n || 'w' + q.w); if (k) T.wins[k] = (T.wins[k] || 0) + 1; }
  const f = T.order.map((s, p) => [T.seats[s], p]).filter(([q]) => q && q.n); if (f.length) { const [q, p] = f[Math.floor(Math.random() * f.length)]; _gtTalk(T, q.n, !r.win.length ? 'draw' : r.win.includes(p) ? 'win' : 'lose'); }
  // the folk you played like you a little more, once a day each (your own garden's folk)
  if (T.seats.some(q => q && q.w === (typeof _glv !== 'undefined' && gpVisiting() ? _glv.w : 0)) && f.length && coHere()) { try { const W = _wdG(), day = _wdToday(); for (const [q] of f) if (W['gt.' + q.n] !== day) { W['gt.' + q.n] = day; _wkAdd(q.n, 1); } _wdSave(); } catch (e) { /* friendship is a nicety here */ } }
  return true;
}
/** One move, whoever's: false when it is not their go or not a move. */
function _gtPlay(T, seat, mv) { const G = GT_GAME.get(T.game); if (T.ph !== 'play' || !G) return false; const p = gtPlayerOf(T, seat); if (p < 0 || G.turn(T.s) !== p || !G.play(T.s, String(mv), Math.random)) return false; T.n++; T.mover = seat; if (T.talk && T.n - T.talkAt > 3) T.talk = null; _gtSay(T, T.s.say || ''); T.botAt = 0; _gtOver(T); return true; }
/** Somebody does something to a table. `w`: whose slot. Everything here is checked again, wherever it came from. */
function _gtApply(w, op) {
  if (!Array.isArray(op)) return; const [what, id] = op, now = performance.now(), int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (what === 'put') {
    const [, x, y, t] = op; if (![x, y].every(Number.isFinite) || !int(t, 0, 359) || x < 1 || y < 1 || x > GARDEN_WORLD.cols - 1 || y > GARDEN_WORLD.rows - 1) return;
    const had = [..._gt.T.values()].find(T => T.k === 'port' && T.by === w && Math.hypot(T.x - x, T.y - y) < .3); if (had) { _gtTell(had, w || null); return; }   // (asked twice)
    const own = [..._gt.T.values()].filter(T => T.k === 'port'), idle = own.filter(T => !T.seats.some(Boolean)); if (own.length >= GT_MAX) { if (!idle.length) { if (w === 0) gardenToast('There are three tables out already.'); return; } _gtPack(idle[0]); }
    if (!_gtRoomAt({ x, y, turn: t })) { if (w === 0) gardenToast('There is no room for a table there.'); return; }
    const T = _gtFresh({ id: 'gt-' + (++_gt.n) + '-' + Math.floor(Math.random() * 46656).toString(36), k: 'port', x, y, turn: t, by: w }); _gt.T.set(T.id, T); _gtMoved(); try { gardenSfx('place'); } catch (e) { /* quiet */ } _gtTell(T); return;
  }
  const T = typeof id === 'string' && _gtOf(id); if (!T) { const A = w && typeof id === 'string' && /^gt-/.test(id) && _gll.actors && _gll.actors.get(w); if (A && A.f) _gtSend(A.f, 'gone', id, []); return; } const mine = T.seats.findIndex(q => q && q.w === w), n = _gtSeatN(T);
  if (what === 'sit') {
    const i = op[2]; if (!int(i, 0, n - 1)) return; const q = T.seats[i]; if (q && q.w !== w) return;
    for (const O of _gt.T.values()) { const k = O.seats.findIndex(s => s && s.w === w); if (k >= 0 && (O !== T || k !== i)) _gtStandUp(O, k); }
    T.seats[i] = { w }; delete T.away[i]; T.emptyAt = 0; _gtTell(T);
    if (T.k === 'stone' && T.ph === 'lobby' && !T.seats[1 - i]) { const F = gardenTableFolk(T).find(r => r.out && r.d < 2.4); if (F) _gtApply(w, ['call', T.id, 1 - i, F.id]); }   // (two stools, and somebody stands at the other one: they sit down with you)
    return;
  }
  if (what === 'up') { if (mine < 0) return; if (T.ph === 'play' && gtPlayerOf(T, mine) >= 0 && op[2] !== 1) { T.away[mine] = now; _gtTell(T); } else _gtStandUp(T, mine); return; }
  if (what === 'pack' && (mine >= 0 || T.by === w)) { if (T.k === 'port' && !T.seats.some(q => q && q.w != null && q.w !== w)) _gtPack(T); return; }   // (whoever set it down may take it up again, though the word that they got up came first)
  if (mine < 0) return;   // (the rest is for whoever is sat there)
  if (what === 'game') { const G = GT_GAME.get(op[2]); if (!G || T.ph === 'play' || G.min > n) return; T.game = G.id; T.ph = 'lobby'; T.s = null; T.order = null; T.chips = null; T.round = 0; T.say = ''; T.hold = null; T.ok = {}; if (!_gtCanBet(T)) T.bet = 0; else if (T.bet) T.ok[mine] = 1; _gtTell(T); return; }
  if (what === 'call') { const i = op[2], v = String(op[3] || ''); if (!int(i, 0, n - 1) || T.seats[i] || T.ph === 'play') return; const row = gardenTableFolk(T).find(r => r.id === v); if (!row) { const r = VALE_FOLK_ROW.get(v); if (r) { _gtSay(T, `${r.name} cannot come just now.`); _gtTell(T); } return; } T.seats[i] = { n: v, here: 0, bed: row.out ? 0 : 1, t0: now }; _gtSay(T, `${row.name} is on the way over.`); _gtTell(T); return; }
  if (what === 'bet') { const n = op[2]; if (T.ph === 'play' || !GT_BETS.includes(n) || n && (!_gtCanBet(T) || n > _gtMaxBet(T)) || n === T.bet && T.ok[mine]) return; if (n !== T.bet) { T.chips = null; T.ok = {}; } T.bet = n; if (n) T.ok[mine] = 1; const v = n && T.seats.find(q => q && q.n && q.here); if (v) _gtTalk(T, v.n, 'bet'); _gtSay(T, n ? `{@${w}} put forward ${n} coins each.` : 'Just for fun, then.'); _gtTell(T); return; }
  if (what === 'ok') { if (T.ph !== 'play' && T.bet && op[2] === T.bet) { T.ok[mine] = 1; _gtSay(T, `{@${w}} agreed to ${T.bet} coins each.`); _gtTell(T); } return; }
  if (what === 'send') { const i = op[2]; if (int(i, 0, n - 1) && T.seats[i] && T.seats[i].n && T.ph !== 'play') _gtStandUp(T, i); return; }
  if (what === 'ask') { const to = op[2]; if (!int(to, 0, GL_PEOPLE) || to === w) return; if (to === 0) _gtAsked(T.id, w, T.game); else { const A = _gll.actors && _gll.actors.get(to); if (A && A.f) _gtSend(A.f, 'call', T.id, { w, g: T.game }); } return; }
  if (what === 'go') { if (T.ph !== 'play' && _gtDeal(T, mine)) _gtTell(T); return; }
  if (what === 'mv') { if (op[2] === T.n && _gtPlay(T, mine, op[3])) _gtTell(T); else if (w) _gtTell(T, w); return; }
  if (what === 'off') { if (T.ph === 'play' && (gtPlayerOf(T, mine) >= 0 || T.order.every(i => T.seats[i] && T.seats[i].n))) { const pl = gtPlayerOf(T, mine) >= 0; _gtSay(T, `{@${w}} called it off.${T.hold && pl ? ' The stake goes to the rest.' : ''}`); _gtEndEarly(T, pl ? mine : -1); T.ph = 'lobby'; T.s = null; T.order = null; _gtTell(T); } return; }
}
function _gtPack(T) { T.seats.forEach(q => { if (q && q.n) _gtFree(q.n); }); _gt.T.delete(T.id); _gtMoved(); if (gtHosting() && _glhAnyone()) for (const A of _gll.actors.values()) if (A && !A.me && A.f) _gtSend(A.f, 'gone', T.id, []); _gtChanged(T); }
/** What anybody here does goes through this: at home it is done now; on a visit the host is asked. */
function gtDo(op) {
  if (op[0] === 'bet' || op[0] === 'ok' || op[0] === 'go') { const T = _gt.T.get(op[1]), on = T && op[0] === 'go' && T.ph === 'over' && T.s && T.s.chips && T.s.chips.filter(c => c > 0).length > 1, n = T && (op[0] === 'bet' ? op[2] : on ? 0 : T.bet), have = _gtCoins(); if (n && have < n) { gardenToast(`You have ${_gdpNum(have)} coins. That needs ${n}.`); return; } }
  if (gtGuest()) { if (op[0] !== 'ask' && op[0] !== 'sit' && op[0] !== 'up') { const T = _gt.T.get(op[1]); _gt.ask = { op, n: T ? T.n : 0, say: T ? T.say : '', t: performance.now(), k: 0 }; } _gtAskOut(op); } else _gtApply(0, op);
}
function _gtAskOut(op) { try { gardenLiveFx('tg', 'do', { gs: _gtText(op) }); } catch (e) { /* alone */ } }
/** A word to the host can be lost: what you did is said again until the table shows it (sitting down and getting up have their own, in _gtTick). Each may arrive twice: a move carries its number, a table is not set down twice in one place. */
const _GT_DONE = { mv: (T, o, A) => T.n !== A.n || T.ph !== 'play', game: (T, o) => T.game === o[2], call: (T, o, A) => !!T.seats[o[2]] || T.say !== A.say, bet: (T, o) => T.bet === o[2], ok: (T) => !!T.ok[gtMySeat(T)] || T.ph === 'play', go: (T, o, A) => T.ph === 'play' || T.say !== A.say, send: (T, o) => !T.seats[o[2]], off: (T) => T.ph !== 'play', pack: () => false };
function _gtAskSeen(id, T) { const A = _gt.ask; if (!A) return; const [what, to] = A.op; if (what === 'put' ? T && T.k === 'port' && Math.hypot(T.x - to, T.y - A.op[2]) < .3 : to === id && (!T || !_GT_DONE[what] || _GT_DONE[what](T, A.op, A))) _gt.ask = null; }
function _gtAskAgain(now) { const A = _gt.ask; if (!A || now - A.t < 1600) return; if (A.k >= 6) { _gt.ask = null; return; } A.k++; A.t = now; _gtAskOut(A.op); }

/* ---------- the wire ---------- */
/** JSON in plain letters only (what the wire allows). */
const _gtText = (o) => JSON.stringify(o).replace(/[^\x20-\x7e]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
function _gtSend(fid, e, id, o) { const body = { c: 'tg', e, i: id, gs: _gtText(o) }; if (glFxOk(body)) { console.warn('[tables] not sent', e, body.gs.length); return; } try { _glhSend(fid, 'fx', body); } catch (err) { /* alone */ } }
/** A Go board for the wire: four points a letter, or a full one would not fit beside the rest. */
const _gtPack4 = (b) => (b || '').replace(/[.xo]{1,4}/g, q => String.fromCharCode(38 + [...q.padEnd(4, '.')].reduce((n, c) => n * 3 + '.xo'.indexOf(c), 0)).replace('\\', '~'));
const _gtOpen4 = (t, n) => [...String(t || '').replace(/~/g, '\\')].map(c => { let v = c.charCodeAt(0) - 38, q = ''; if (!(v >= 0 && v < 81)) v = 0; for (let k = 0; k < 4; k++) { q = '.xo'[v % 3] + q; v = Math.floor(v / 3); } return q; }).join('').slice(0, n).padEnd(n, '.');
/** The table as slot w may see it. */
function _gtWire(T, w) {
  const G = GT_GAME.get(T.game), seat = T.seats.findIndex(q => q && q.w === w), o = { k: T.k, x: T.x, y: T.y, t: T.turn, q: T.seats.map(q => (!q ? -1 : q.n ? [q.n, q.here ? 1 : 0] : q.w)), p: T.ph, g: T.game, n: T.n || 0 };
  if (_gtCanBet(T)) { o.u = _gtMaxBet(T); if (T.bet) o.b = T.bet; const j = Object.keys(T.ok).map(Number); if (j.length) o.j = j; if (T.hold) o.d = T.hold; if (T.pay) o.r = T.pay; if (T.gid) o.e = T.gid; }
  if (T.order) o.o = T.order; if (T.s) o.s = G.view(T.s, seat < 0 ? -1 : gtPlayerOf(T, seat)); if (o.s && o.s.say) { o.s = Object.assign({}, o.s); delete o.s.say; } if (o.s && o.s.z) o.s = Object.assign({}, o.s, { b: _gtPack4(o.s.b), own: o.s.own ? _gtPack4(o.s.own) : null }); if (T.say) o.m = T.say; if (T.talk) o.h = T.talk; if (T.mover != null) o.v = T.mover; const a = Object.keys(T.away).map(Number); if (a.length) o.a = a;
  o.c = T.seats.map(q => (q && T.wins[q.n || 'w' + q.w]) || 0); return o;
}
/** Tell a table to every friend here (or one), each what they may see; and to this screen. */
function _gtTell(T, only) { T.toldAt = performance.now(); if (gtHosting() && _glhAnyone()) for (const [w, A] of _gll.actors) if (w !== 0 && A && !A.me && A.f && (only == null || only === w)) _gtSend(A.f, 'st', T.id, _gtWire(T, w)); _gtChanged(T); }
/** The host hears a guest (94-garden-live-4fx.js). */
function gardenTablesHeard(A, ev) { if (!A || !gtHosting() || ev.e !== 'do' || A.w === 0) return; let op = null; try { op = JSON.parse(ev.gs); } catch (e) { return; } try { _gtApply(A.w, op); } catch (e) { console.error('[tables]', e); } }
/** A guest hears the host (94-garden-live-2visit.js). Whatever does not fit is dropped: the next one comes right. */
function gardenTablesGuest(ev) {
  if (!gtGuest()) return; const id = String(ev.i || ''); let o = null; try { o = JSON.parse(ev.gs); } catch (e) { return; } if (!id || !o) return;
  if (ev.e === 'gone') { const T = _gt.T.get(id); _gtAskSeen(id, null); if (T) { _gt.T.delete(id); _gtMoved(); _gtChanged(T); } return; }
  if (ev.e === 'call') { _gtAsked(id, Number(o.w) || 0, String(o.g || '')); return; }
  const G = GT_GAME.get(o.g); if (ev.e !== 'st' || !G || !['port', 'map', 'stone'].includes(o.k) || !Number.isFinite(o.x) || !Number.isFinite(o.y) || !Array.isArray(o.q) || o.q.length > GT_SEATS || !['lobby', 'play', 'over'].includes(o.p)) return;
  if (o.s && !(Array.isArray(o.o) && o.o.every(i => Number.isInteger(i) && i >= 0 && i < GT_SEATS))) return;
  if (o.s && 'go' + o.s.z === G.id) { const n = o.s.z * o.s.z; o.s.b = _gtOpen4(o.s.b, n); if (o.s.own) o.s.own = _gtOpen4(o.s.own, n); }
  const was = _gt.T.get(id), T = was || _gtFresh({ id, k: o.k, x: o.x, y: o.y, turn: Number(o.t) || 0 }), text = (v) => (typeof v === 'string' ? v.slice(0, 160) : '');
  const coin = (v) => (Number.isInteger(v) && v >= 0 && v <= 4000 ? v : 0), coins = (v) => (Array.isArray(v) && v.length <= GT_SEATS ? v.map(coin) : null); Object.assign(T, { heardAt: performance.now(), bet: GT_BETS.includes(o.b) ? o.b : 0, max: coin(o.u), ok: Object.fromEntries((Array.isArray(o.j) ? o.j : []).map(i => [Number(i), 1])), hold: coins(o.d), pay: coins(o.r), gid: typeof o.e === 'string' ? o.e.slice(0, 24) : '' }); T.seats = Array.from({ length: _gtSeatN(o) }, (_, i) => { const q = o.q[i]; return Array.isArray(q) ? (VALE_FOLK_ROW.has(q[0]) ? { n: q[0], here: q[1] ? 1 : 0 } : null) : Number.isInteger(q) && q >= 0 && q <= GL_PEOPLE ? { w: q } : null; });
  Object.assign(T, { game: G.id, ph: o.p, s: o.s || null, order: o.s ? o.o : null, n: Number(o.n) || 0, mover: Number.isInteger(o.v) ? o.v : null, away: Object.fromEntries((Array.isArray(o.a) ? o.a : []).map(i => [Number(i), 1])), talk: Array.isArray(o.h) && VALE_FOLK_ROW.has(o.h[0]) ? [o.h[0], text(o.h[1])] : null });
  if (T.say !== text(o.m)) T.say = text(o.m); T.wins = {}; T.seats.forEach((q, i) => { if (q && o.c && o.c[i]) T.wins[q.n || 'w' + q.w] = Number(o.c[i]) || 0; });
  if (!was) { _gt.T.set(id, T); _gtMoved(); } _gtAskSeen(id, T); _gtChanged(T);
}
/** A friend asks you to come and play. */
function _gtAsked(id, w, game) { const G = GT_GAME.get(game), T = _gt.T.get(id); if (!T) return; gardenToast(`${gtName({ w })} would like a game${G ? ' of ' + (/^[A-Z]/.test(G.name) ? G.name.toLowerCase() : G.name) : ''} with you.`, { icon: 'gamepad-2', timeout: 14000, action: { label: 'Go and sit down', run: () => gtSit(id) } }); }

/* ---------- sitting down ---------- */
/** Walk to a stool and sit on it: the one asked for, or the free one nearest to you. */
function gtSit(id, seat) {
  const T = gardenTables().find(q => q.id === id); if (!T) return false; const L = _gt.T.get(id), free = (i) => !(L && L.seats[i]) || L.seats[i].w === gtMySlot(); let i = seat;
  if (i == null && L) { const k = gtMySeat(L); if (k >= 0) i = k; }
  if (T.k === 'stone') { i = i == null ? (free(0) ? 0 : 1) : i; if (!free(i)) return false; const t = { id: T.id, kind: 'draughts-table', x: T.x, y: T.y, turn: T.turn || 0, layer: 0, name: T.name || '' }, s = _gapStand(t, _gw.px, _gw.py, i === 1), act = (i ? 'p2-' : 'p-') + 'draughts-table'; return gartActRun(act, { key: 'play:' + T.id, pair: true, act, name: t.name, x: T.x, y: T.y, stand: { x: s.x, y: s.y }, deg: s.deg, lift: 0, seated: true, src: T.id, kind: t.kind, play: t }); }
  if (i == null) { const all = [0, 1, 2, 3].filter(free).map(k => { const p = _gtStool(T, k); return [Math.hypot(p.x - _gw.px, p.y - _gw.py) + (_gwFree(p.x, p.y) ? 0 : 4), k]; }).sort((a, b) => a[0] - b[0]); if (!all.length) { gardenToast('Every stool is taken.'); return false; } i = all[0][1]; }
  const p = _gtStool(T, i), kind = GT_SEAT_KINDS[i], act = 'p-' + kind, deg = 90 - (GT_SEAT_AT[i][2] - (T.turn || 0) * Math.PI / 180) * 180 / Math.PI;
  return gartActRun(act, { key: 'table:' + T.id + ':' + i, act, name: '', x: T.x, y: T.y, stand: p, deg, lift: 0, seated: true, src: T.id, kind, play: { id: T.id, kind, x: T.x, y: T.y, turn: T.turn || 0, layer: 0 } });
}
/** The menu's way in: your own table if you are at one, one close by with a stool free, else a new one set out beside you. */
function gardenTablesOpen(game) {
  if (typeof gardenPopupClose === 'function') gardenPopupClose(); if (typeof _gw === 'undefined' || !_gw.on) { gardenToast('Go out into the garden first.'); return; }
  _gt.minimised = false; _gt.wantGame = game && GT_GAME.has(game) ? game : ''; const at = gtMine(); if (at) { if (_gt.wantGame) { gtDo(['game', at.id, _gt.wantGame]); _gt.wantGame = ''; } if (typeof gtPaint === 'function') gtPaint(); return; }
  const near = gardenTables().filter(T => { const L = _gt.T.get(T.id); return Math.hypot(T.x - _gw.px, T.y - _gw.py) < 9 && !(L && (L.ph === 'play' || L.seats.every(Boolean))) && (T.k !== 'stone' || !game); }).sort((a, b) => Math.hypot(a.x - _gw.px, a.y - _gw.py) - Math.hypot(b.x - _gw.px, b.y - _gw.py))[0];
  if (near && gtSit(near.id)) return;
  let why = ''; try { if (_gw.boat || typeof _ght !== 'undefined' && _ght.swim) why = 'Not on the water. The pieces float off.'; else if (window.GardenNative && GardenNative.inRoom && GardenNative.inRoom() || _gapLayer() !== 0) why = 'There is no room for a table in here. Try outside.'; } catch (e) { why = ''; }
  const r = why ? null : _gtRoom(_gw.px, _gw.py); if (!r) { gardenToast(why || 'It is too crowded here for a table. Find some open ground.'); return; }
  _gt.want = { x: r.x, y: r.y, until: performance.now() + 6000 }; gtDo(['put', r.x, r.y, 0]);
}
/** How a villager's skill (1 to 10, theirs for good: 0folk.js) goes into a game's own ai(), which knows three ways to play: between two of them they are now the one, now the other. */
const _gtAiLv = (id, game) => { const v = (gtSkill(id, game) - 1) / 9 * 2, n = Math.floor(v); return Math.min(2, n + (Math.random() < v - n ? 1 : 0)); };
/** One of the folk's go: a think, then a move. Chess is Stockfish (1fish.js), which answers in its own time; the rest is each game's own ai(). */
function _gtFolkTurn(T, now) {
  const G = GT_GAME.get(T.game), p = G.turn(T.s), q = p >= 0 && T.seats[T.order[p]]; if (!q || !q.n || !q.here || Object.keys(T.away).length) { T.botAt = 0; return; }
  if (!T.botAt) { T.botAt = now + 700 + Math.random() * 1100; T.fish = null; if (T.game === 'chess' || G.think) { const F = T.fish = { mv: undefined }; (G.think ? G.think(_gtCopy(T.s), p, gtSkill(q.n, T.game)) : gtFishMove(T.s, gtSkill(q.n, T.game))).then(mv => { F.mv = mv; }); } return; }   // (it thinks while the villager does)
  if (now < T.botAt || T.fish && T.fish.mv === undefined) return;
  let mv = T.fish && T.fish.mv; T.fish = null; if (!mv) { try { mv = G.ai(_gtCopy(G.view(T.s, p)), p, _gtAiLv(q.n, T.game), Math.random); } catch (e) { console.error('[tables] ' + T.game, e); } }
  if (!_gtPlay(T, T.order[p], mv)) { const L = G.legal(T.s); _gtPlay(T, T.order[p], L[Math.floor(Math.random() * L.length)]); } _gtTell(T);
}
/* ---------- each tick, five times a second ---------- */
function _gtTick(now) {
  const guest = gtGuest(), side = guest ? 'v' + (_glv.fid || '') : 'h'; if (_gt.side !== side) { _gt.side = side; const L = [..._gt.T.values()]; for (const T of L) T.seats.forEach(q => { if (q && q.n) _gtFree(q.n); }); _gt.T.clear(); _gt.me = null; _gt.want = null; _gt.ask = null; _gt.minimised = false; _gtMoved(); if (typeof gtPaint === 'function') gtPaint(); }   // (somebody else's garden: their tables, not yours)
  // a table you asked for is standing: sit down at it
  if (_gt.want) { if (now > _gt.want.until) _gt.want = null; else { const T = [..._gt.T.values()].find(q => q.k === 'port' && Math.hypot(q.x - _gt.want.x, q.y - _gt.want.y) < .3); if (T) { _gt.want = null; gtSit(T.id); } } }
  // the stool you are on, from what your body is doing
  const c = _ga.cur, row = c && c.doing && c.row.play, k = row ? GT_SEAT_KINDS.indexOf(row) : -1, hall = typeof gardenVenueStool === 'function' ? gardenVenueStool() : null, at = hall ? hall : k >= 0 && c.spot ? { id: c.spot.src, seat: k } : row === 'draughts-table' && c.spot && c.spot.play ? { id: c.spot.play.id, seat: c.row.two ? 1 : 0 } : null;
  const me = _gt.me; if ((me && me.id + me.seat) !== (at && at.id + at.seat)) {
    if (me && _gt.T.has(me.id) && !(at && at.id === me.id)) gtDo(['up', me.id]); _gt.me = at; if (at) { _gt.meAt = now; _gt.minimised = false; gtDo(['sit', at.id, at.seat]); if (_gt.wantGame) { gtDo(['game', at.id, _gt.wantGame]); _gt.wantGame = ''; } } _gtChanged(null);
  } else if (at) { const T = _gt.T.get(at.id), q = T && T.seats[at.seat]; if (T && q && (q.n || q.w !== gtMySlot())) { gartActStop(true); gardenToast('Somebody has that stool.'); } else if (guest && (!T || !q) && now - _gt.meAt > 2500) { _gt.meAt = now; gtDo(['sit', at.id, at.seat]); } }   // (a guest's word was lost on the way: said again)
  if (guest && !at && now - (_gt.upAt || 0) > 2500) for (const T of _gt.T.values()) { const i = T.seats.findIndex(q => q && q.w === gtMySlot()); if (i >= 0 && !T.away[i]) { _gt.upAt = now; gtDo(['up', T.id]); break; } }   // (you stood up and the host has you sat there still: said again)
  if (guest) { _gtAskAgain(now); for (const T of [..._gt.T.values()]) if (T.heardAt && now - T.heardAt > 40000) { _gt.T.delete(T.id); _gtMoved(); _gtChanged(T); } _gtVoid(); return; }   // (a host says every table again each ten seconds: silence means it is gone)
  _gtVoid();
  for (const T of [..._gt.T.values()]) {
    T.seats.forEach((q, i) => { if (q && q.w > 0 && !(gtHosting() && _gll.actors.has(q.w))) _gtStandUp(T, i, true); });   // (gone home, or the line dropped)
    for (const i of Object.keys(T.away)) if (now - T.away[i] > (T.seats.some((q, j) => q && q.w != null && j !== Number(i)) ? GT_KEEP_MS : GT_KEEP_ALONE_MS)) _gtStandUp(T, Number(i));
    // (a villager who came over to a stone table by themselves is at your game)
    if (T.k === 'stone' && _vfr.on) for (const V of _vfr.list || []) { const v = V.visit; if (v && v.pair === T.id && v.arr && !v.table) { const i = /^p2/.test(v.word) ? 1 : 0; if (!T.seats[i] && T.seats.some(q => q && q.w != null)) { v.table = T.id; T.seats[i] = { n: V.id, here: 1, t0: now }; _gtTell(T); } } }
    _gtKeepFolk(T, now);
    const people = T.seats.some(q => q && q.w != null); if (people) T.emptyAt = 0; else { if (!T.emptyAt) T.emptyAt = now; T.seats.forEach((q, i) => { if (q && now - T.emptyAt > 6000) _gtStandUp(T, i); }); if (now - T.emptyAt > GT_EMPTY_MS) { if (T.k === 'port') _gtPack(T); else if (!T.seats.some(Boolean)) _gt.T.delete(T.id); continue; } }
    // whose go it is, if it is one of the folk: a think, then a move
    if (T.ph === 'play') _gtFolkTurn(T, now);
    if (gtHosting() && now - (T.toldAt || 0) > (T.ph === 'play' ? 4000 : 10000) && _glhAnyone()) _gtTell(T);
  }
}
{ const frame0 = gartActFrame; gartActFrame = function () { frame0.apply(this, arguments); const now = performance.now(); if (now - _gt.at < 200) return; _gt.at = now; try { _gtTick(now); } catch (e) { console.error('[tables]', e); } }; }   // eslint-disable-line no-func-assign
/** Something about a table changed on this screen. */
function _gtChanged(T) {
  if (T) { T.v = (T.v || 0) + 1; _gtSettle(T); } const at = gtMine(); if (T && at === T && T.ph === 'over' && T.s) _gtPay(T); if (T && at === T && T.n !== _gt.heard) { _gt.heard = T.n; if (T.ph !== 'lobby') { try { gtMoveSound(T, !!_gtu.drop && _gtu.drop.id === T.id && T.n === _gtu.drop.n + 1); } catch (e) { /* quiet */ } } }
  if (typeof gtPaint === 'function') { try { gtPaint(); } catch (e) { console.error('[tables] panel', e); } }
}
/** The end of a game, on your own computer: each pays only themselves. */
function _gtPay(T) {
  const key = T.id + '|' + T.n; if (_gt.paid.has(key)) return; _gt.paid.add(key); const r = GT_GAME.get(T.game).result(T.s), p = gtMyPlayer(T); if (!r || p < 0) return; T.xp = 0;
  gpSet('tg.' + T.game + '.n', Number(gpGet('tg.' + T.game + '.n', 0)) + 1); const won = r.win.includes(p), pals = T.order.map(i => T.seats[i]).filter((q, k) => q && !q.n && k !== p && Number.isInteger(q.w)).map(q => q.w); gardenWin({ game: 'table-' + T.game, round: T.id + '.' + (T.gid || '') + '.' + T.n, good: won ? 1 : pals.length ? .5 : r.win.length ? .15 : .5, won, with: pals }); if (!won) { if (r.win.length) gtSound('lose'); return; } gpSet('tg.' + T.game + '.w', Number(gpGet('tg.' + T.game + '.w', 0)) + 1);
  gtSound('win');
}
gardenPlayAdd({ id: 'tables', name: 'Games table', icon: 'table-2', group: 'games', blurb: 'Chess, checkers, cards and more. Sit down with a friend, or call a villager over.',
  status: () => { let w = 0; for (const g of GT_GAMES) w += Number(gpGet('tg.' + g.id + '.w', 0)) || 0; return w ? `${w} ${w === 1 ? 'game' : 'games'} won` : `${GT_GAMES.length} games`; }, open: () => gardenTablesOpen() });
