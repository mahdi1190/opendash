/* ============================================================
   FOUR IN A ROW WITH A FRIEND, at the fair's games booth (FUN-ROADMAP Phase 7, step 2). The booth's two stools face across the one
   table: sit down with a friend in the garden too, and Burr offers "Four in a row with Sam". When you have both said yes the board
   comes up on both screens. The HOST keeps the board, whose turn it is and who won (the fair's own fx, lib/friends/live.mjs keeps their
   fields: c4 a guest's column, 7 sat down, 8 stood up; f4 the host's board, its state and who plays which side), so two screens can
   never disagree; a guest only says which column. The pieces are the pet game's (red for the garden's owner, gold for the guest), and
   the guest goes first. One who is not playing (a third friend) watches the same board.
   Rewards on each person's own computer: 2 XP for the day's first three wins, and on a fair day Burr's booth prize, once a day (the same
   ledger line as a win against your pet). Friends are trusted: no checks between you, only the board's own rules.
   ============================================================ */
const _gf4 = { board: '', state: 0, sides: [], game: 0, ready: new Map(), dlg: null, el: null, sentAt: 0, paid: new Set(), toldAt: 0, seen: '' };
function _gf4Host() { return typeof _gflHost === 'function' && _gflHost(); }
function _gf4Guest() { return typeof _gflGuest === 'function' && _gflGuest(); }
function _gf4Me() { return typeof _gflMySlot === 'function' ? _gflMySlot() : 0; }
function _gf4Name(w) { try { if (w === _gf4Me()) return 'You'; const A = _gll.actors && _gll.actors.get(w); if (A && A.n) return String(A.n).split(/\s+/)[0].slice(0, 16); } catch (e) { /* alone */ } return w === 0 ? 'Your host' : 'Your friend'; }
/** The other player who could sit across the table: for the host, the first friend in the garden; for a guest, the host. */
function _gf4Other() {
  try {
    if (_gf4Host()) { for (const [w, A] of _gll.actors) if (w !== 0 && A && !A.me) return w; return null; }
    if (_gf4Guest()) return 0;
  } catch (e) { /* alone */ }
  return null;
}
/** Burr's offer at the booth (94-garden-zz-8fair-3games.js gardenFairBooth asks), or null when nobody could play you. */
function gardenFairBoothFriend(spot) {
  const w = _gf4Other(); if (w == null) return null;
  const name = _gf4Name(w), waiting = _gf4.ready.has(w);
  return { label: 'Four in a row with ' + name, line: waiting ? `${name} is waiting at the other stool. The board is set. Red or gold? You get gold if you are the guest. Those are the rules. I made them.` : `${name} is about! Four in a row across the table? I hold the board. I am very fair. Mostly.`, run: () => _gf4Want(spot) };
}
/* ---------- the host's board ---------- */
function _gf4Sides() { return [..._gf4.ready.entries()].map(([w, side]) => [w, side, 0]).slice(0, 2); }
function _gf4Send(force) {
  if (!_gf4Host() || !(typeof _glhAnyone === 'function' && _glhAnyone())) return;
  const body = { c: 'fair', e: 'f4', i: 'g' + (_gf4.game % 46656).toString(36), v: fairC4Board(_gf4.board), n: _gf4.state, l: _gf4Sides() };
  const sig = JSON.stringify(body); if (!force && sig === _gf4.seen && performance.now() - _gf4.sentAt < FAIR_CAPS.beatMs) return;
  _gf4.seen = sig; _gf4.sentAt = performance.now();
  try { if (glFxOk(body)) return; _glhSend('all', 'fx', body); } catch (e) { /* alone */ }
}
/** Both sides ready and no game on: a fresh board, the guest first. */
function _gf4Try() {
  if (!_gf4Host()) return;
  const sides = [..._gf4.ready.values()];
  if (_gf4.state === 1 || _gf4.state === 2) return;
  if (sides.includes(1) && sides.includes(2)) { _gf4.game++; _gf4.board = '0'.repeat(42); _gf4.state = 2; _gf4.line = null; }
  else if (_gf4.state < 3) _gf4.state = 0;
  _gf4Send(true); _gf4Paint();
}
function _gf4Drop(side, col) {
  const r = fairC4Drop(_gf4.board, col); if (r < 0) return false;
  const b = fairC4Board(_gf4.board).split(''); b[r * 7 + col] = String(side); _gf4.board = b.join('');
  const line = fairC4Line(_gf4.board, r, col);
  if (line) { _gf4.state = side === 1 ? 3 : 4; _gf4.line = line; }
  else if (!_gf4.board.includes('0')) _gf4.state = 5;
  else _gf4.state = side === 1 ? 2 : 1;
  try { gpTone([side === 1 ? 440 : 523], { len: 0.09, vol: 0.03 }); } catch (e) { /* quiet */ }
  return true;
}
/** A guest's move, heard by the host (94-garden-zz-8fair-4live.js): sat down, stood up, or a column. */
function gardenFairC4Heard(A, n) {
  if (!A) return;
  const w = A.w;
  if (n === 7) { if (![..._gf4.ready.values()].includes(2) || _gf4.ready.get(w) === 2) { _gf4.ready.set(w, 2); if (!_gf4.ready.has(0)) _gf4Tell(w); } _gf4Try(); return; }
  if (n === 8) { if (_gf4.ready.has(w)) { _gf4.ready.delete(w); if (_gf4.state === 1 || _gf4.state === 2) { _gf4.state = 0; _gf4Say(`${_gf4Name(w)} stood up. The game is off.`); } _gf4Try(); } return; }
  if (n >= 0 && n <= 6 && _gf4.state === 2 && _gf4.ready.get(w) === 2) { if (_gf4Drop(2, n)) { _gf4After(); _gf4Send(true); _gf4Paint(); } }
}
/** The host's own move. */
function _gf4Move(col) {
  if (_gf4Host()) { if (_gf4.state !== 1 || _gf4.ready.get(0) !== 1) return; if (_gf4Drop(1, col)) { _gf4After(); _gf4Send(true); _gf4Paint(); } return; }
  if (_gf4Guest()) { if (_gf4.state !== 2 || _gf4Side() !== 2) return; _gf4.pendingCol = col; _gf4Paint(); try { gardenLiveFx('fair', 'c4', { i: 'booth', n: col }); } catch (e) { /* alone */ } }
}
/** A friend waiting at the table, told once (a toast that walks you there). */
function _gf4Tell(w) {
  if (performance.now() - _gf4.toldAt < 20000 || _gf4.dlg) return; _gf4.toldAt = performance.now();
  try { gardenToast(`${_gf4Name(w)} has sat down at the fair’s games booth for four in a row.`, { icon: 'gamepad-2', timeout: 9000, action: { label: 'Sit down', run: () => gardenFairWalkTo('games') } }); } catch (e) { /* quiet */ }
}
/* ---------- a guest hears the board ---------- */
function gardenFairF4Guest(ev) {
  const was = _gf4.state, me = _gf4Me();
  _gf4.board = fairC4Board(ev.v); _gf4.state = Number(ev.n) || 0; _gf4.sides = Array.isArray(ev.l) ? ev.l : []; _gf4.gameId = ev.i || '';
  _gf4.pendingCol = null;
  _gf4.ready = new Map(_gf4.sides.map(r => [r[0], r[1]]));
  // (sat at the board and not on the host's list, or got up and still on it: your word was lost, so it is said again)
  if (!!_gf4.dlg !== _gf4.ready.has(me) && !(_gf4.dlg && [..._gf4.ready.values()].includes(2)) && performance.now() - (_gf4.askAt || 0) > 4000) { _gf4.askAt = performance.now(); try { gardenLiveFx('fair', 'c4', { i: 'booth', n: _gf4.dlg ? 7 : 8 }); } catch (e) { /* alone */ } }
  // the winning line, worked out here from the board (the host sends only the board)
  _gf4.line = null; if (_gf4.state === 3 || _gf4.state === 4) { for (let r = 0; r < 6 && !_gf4.line; r++) for (let c = 0; c < 7 && !_gf4.line; c++) { const L = fairC4Line(_gf4.board, r, c); if (L && _gf4.board[r * 7 + c] === String(_gf4.state === 3 ? 1 : 2)) _gf4.line = L; } }
  if (was !== _gf4.state) { _gf4After(); if (_gf4.state === 0 && _gf4.ready.has(0) && !_gf4.ready.has(me) && !_gf4.dlg) _gf4Tell(0); }
  _gf4Paint();
}
function _gf4Side() { const r = (_gf4.sides || []).find(q => q[0] === _gf4Me()); return _gf4Host() ? (_gf4.ready.get(0) || 0) : r ? r[1] : 0; }
/* ---------- the end of a game: each pays only themselves ---------- */
function _gf4After() {
  if (_gf4.state < 3) return;
  const key = (_gf4Host() ? 'h' + _gf4.game : _gf4.gameId || 'x') + '|' + _gf4.state; if (_gf4.paid.has(key)) return; _gf4.paid.add(key);
  const mine = _gf4Side(), won = (_gf4.state === 3 && mine === 1) || (_gf4.state === 4 && mine === 2), lost = (_gf4.state === 3 && mine === 2) || (_gf4.state === 4 && mine === 1);
  if (mine && _gf4.state <= 5) gardenWin({ game: 'fair-four', round: 'four.' + (gardenHash(fairC4Board(_gf4.board)) >>> 0).toString(36) + '.' + (_gf4Host() ? (_gf4.game % 46656).toString(36) : String(_gf4.gameId || '').slice(1)), good: won ? 1 : lost ? .5 : .75, won, with: [_gf4Host() ? [..._gf4.ready.keys()].find(w => w !== 0) : 0].filter(Number.isInteger) });
  const other = _gf4Name(_gf4Host() ? [..._gf4.ready.keys()].find(w => w !== 0) : 0);
  if (won) {
    const m = gardenHere(), day = m.today, n = Number(gpGet('f4f.' + day, 0)) + 1; gpSet('f4f.' + day, n); gpSet('f4fw', Number(gpGet('f4fw', 0)) + 1);
    const P = _gfa.P, set = P ? FAIR_PRIZES[P.v.id] || FAIR_PRIZES.may : null;
    if (P && (P.phase === 'open' || P.phase === 'night') && set && typeof _gfgPrizeOnce === 'function') _gfgPrizeOnce('fair.' + P.vn + '.booth-four.' + day, set[1], 'A fair prize from Burr’s booth');
    _gf4Say(`Four in a row! You beat ${other}.`);
    try { gpTone([523, 659, 784]); } catch (e) { /* quiet */ }
  } else if (lost) { gpSet('f4fl', Number(gpGet('f4fl', 0)) + 1); _gf4Say(`${other} gets four in a row. Burr says it was very close. Burr says that every time.`); }
  else if (_gf4.state === 5) _gf4Say('The board is full and nobody has four. Burr calls it a draw, and a very tidy one.');
}
/* ---------- the board on screen (the pet game's own look) ---------- */
function _gf4Say(t) { const el = _gf4.el && _gf4.el.querySelector('.gp-4say'); if (el) el.textContent = t; _gf4.said = t; }
function _gf4Want(spot) {
  if (_gf4Host()) { _gf4.ready.set(0, 1); _gf4Try(); }
  else if (_gf4Guest()) { try { gardenLiveFx('fair', 'c4', { i: 'booth', n: 7 }); } catch (e) { /* alone */ } }
  else return;
  _gf4Open(spot);
}
function _gf4Open() {
  if (_gf4.dlg) { _gf4Paint(); return; }
  const other = _gf4Other(), name = other == null ? 'a friend' : _gf4Name(other);
  _gf4.said = '';
  _gf4.dlg = gpStage('Four in a row with ' + name, (el) => {
    _gf4.el = el;
    const top = gpEl('div', 'gp-4top'); top.innerHTML = `<span class="gfa-4who" aria-hidden="true"></span><p class="gp-4say" role="status"></p>`;
    const board = gpEl('div', 'gp-4board gfa-4board'); board.setAttribute('role', 'grid'); board.setAttribute('aria-label', 'The board');
    const foot = gpEl('div', 'gfa-4foot');
    el.append(top, board, foot);
    _gf4Paint();
  }, { size: 'md', onClose: () => _gf4Leave() });
}
function _gf4Paint() {
  const el = _gf4.el; if (!el || !el.isConnected) return;
  const board = el.querySelector('.gfa-4board'), foot = el.querySelector('.gfa-4foot'), side = _gf4Side(), st = _gf4.state, b = fairC4Board(_gf4.board);
  const other = _gf4Other(), name = other == null ? 'Your friend' : _gf4Name(other);
  const myTurn = (st === 1 && side === 1) || (st === 2 && side === 2);
  if (!_gf4.said || st < 3) _gf4Say(st === 0 ? (side ? `Waiting for ${name} to sit down at the other stool.` : 'A game is about to start.') : st === 1 || st === 2 ? (myTurn ? (_gf4.pendingCol != null ? 'You drop it in…' : 'Your turn. ' + (side === 1 ? 'You are red.' : 'You are gold.')) : side ? `${name}’s turn. Burr is watching the board very closely.` : `${st === 1 ? 'Red' : 'Gold'} to play.`) : _gf4.said);
  const who = el.querySelector('.gfa-4who'); if (who) who.innerHTML = side ? `<i class="gp-4d is-${side}" aria-hidden="true"></i>` : '';
  if (board) {
    board.textContent = '';
    for (let c = 0; c < 7; c++) {
      const col = gpEl('button', 'gp-4col'); col.type = 'button'; col.disabled = !myTurn || _gf4.pendingCol != null || fairC4Drop(b, c) < 0; col.setAttribute('aria-label', `Column ${c + 1}`);
      for (let r = 0; r < 6; r++) { const v = b[r * 7 + c], win = _gf4.line && _gf4.line.some(([y, x]) => y === r && x === c); col.appendChild(gpEl('i', 'gp-4d' + (v !== '0' ? ' is-' + v : '') + (win ? ' is-win' : ''))); }
      col.onclick = () => _gf4Move(c);
      board.appendChild(col);
    }
  }
  if (foot) {
    foot.textContent = '';
    if (st >= 3) foot.appendChild(uiButton({ label: 'Play again', icon: 'rotate-cw', size: 'sm', run: () => { _gf4.said = ''; if (_gf4Host()) { _gf4.state = 0; _gf4.ready.set(0, 1); _gf4Try(); } else { try { gardenLiveFx('fair', 'c4', { i: 'booth', n: 7 }); } catch (e) { /* alone */ } } } }));
  }
}
function _gf4Leave() {
  _gf4.dlg = null; _gf4.el = null;
  if (_gf4Host()) { _gf4.ready.delete(0); if (_gf4.state === 1 || _gf4.state === 2) _gf4.state = 0; _gf4Try(); }
  else if (_gf4Guest()) { try { gardenLiveFx('fair', 'c4', { i: 'booth', n: 8 }); } catch (e) { /* alone */ } }
  try { if (_ga.cur && _ga.cur.id === 'games') gartActStop(true); } catch (e) { /* fine */ }
}
/* ---------- each tick (the fair's): the host's beat; a friend who left gets up ---------- */
gardenFairTickAdd(() => {
  if (!_gf4Host()) { if (!_gf4Guest() && _gf4.dlg) { try { if (typeof _gf4.dlg === 'function') _gf4.dlg(); } catch (e) { /* gone */ } } return; }
  let changed = false;
  for (const w of [..._gf4.ready.keys()]) if (w !== 0 && !(_gll.actors && _gll.actors.has(w))) { _gf4.ready.delete(w); changed = true; }
  if (changed && (_gf4.state === 1 || _gf4.state === 2)) { _gf4.state = 0; _gf4Say('Your friend has gone home. The game is off.'); }
  if (changed) _gf4Try();
  else if (_gf4.ready.size) _gf4Send(false);
}, () => { _gf4.ready.clear(); _gf4.state = 0; _gf4.board = ''; if (_gf4.dlg) { try { if (typeof _gf4.dlg === 'function') _gf4.dlg(); } catch (e) { /* gone */ } } });
