/* ============================================================
   TABLE GAMES: STOCKFISH. The villagers' chess is played by Stockfish (vendor/stockfish, GPL-3.0: a separate program that only ever hears a
   position and answers with a move, over its own text protocol, UCI). It runs in a worker of its own, from this computer's server
   (server/routes/garden-chess.mjs); nothing goes online. Started the first time a villager plays chess, put away after ten quiet minutes.
     gtFishMove(s, skill) -> Promise of a move in the rules' own form ('52-36', '12-4q'), or null when it could not answer: the game's own ai()
                          plays that one instead. s: the chess state of 0rules.js. skill: a villager's, 1 to 10 (0folk.js).
   The weakest Stockfish still beats most people who only know how the pieces move, so the lowest skills now and then play the game's own simple move instead.
   ============================================================ */
const _gtElo = (n, ms) => Object.freeze({ set: ['Skill Level value 20', 'UCI_LimitStrength value true', 'UCI_Elo value ' + n], go: 'movetime ' + ms });
const _gtNew = (own) => Object.freeze({ own, set: ['Skill Level value 0', 'UCI_LimitStrength value false'], go: 'depth 1' });   // own: how often it is the simple move
const GT_FISH_LV = Object.freeze([_gtNew(0.6), _gtNew(0.3), _gtNew(0), _gtElo(1320, 200), _gtElo(1500, 250), _gtElo(1700, 300), _gtElo(1900, 350), _gtElo(2200, 450), _gtElo(2600, 700),
  Object.freeze({ set: ['Skill Level value 20', 'UCI_LimitStrength value false'], go: 'movetime 1200' })]);
const _gtFish = { w: null, up: null, ask: null, q: Promise.resolve(), idleT: 0, off: 0 };
/** The position as every chess program writes it (FEN). */
function gtFen(s) {
  let out = ''; for (let r = 0; r < 8; r++) out += (r ? '/' : '') + s.b.slice(r * 8, r * 8 + 8).replace(/\.+/g, m => m.length);
  return `${out} ${s.t ? 'b' : 'w'} ${s.c || '-'} ${s.ep >= 0 ? _gtSq(s.ep) : '-'} ${s.h || 0} 1`;
}
const _gtFromSq = (q) => (8 - Number(q[1])) * 8 + 'abcdefgh'.indexOf(q[0]);
function _gtFishStop() { if (_gtFish.w) _gtFish.w.terminate(); clearTimeout(_gtFish.idleT); _gtFish.w = _gtFish.up = null; if (_gtFish.ask) { const f = _gtFish.ask; _gtFish.ask = null; f(null); } }
function _gtFishUp() {
  if (_gtFish.up) return _gtFish.up;
  return (_gtFish.up = new Promise((res) => {
    let w; const no = () => { clearTimeout(t); _gtFish.off = performance.now() + 60000; _gtFishStop(); res(false); }, t = setTimeout(no, 15000);   // (tried again in a minute)
    try { w = _gtFish.w = new Worker('/garden-chess.js'); } catch (e) { no(); return; }
    w.onerror = (e) => { console.warn('[tables] Stockfish did not start', e.message || ''); no(); };
    w.onmessage = (e) => { const line = String(e.data); if (line === 'uciok') w.postMessage('isready'); else if (line === 'readyok') { clearTimeout(t); res(true); } else if (line.startsWith('bestmove') && _gtFish.ask) { const f = _gtFish.ask; _gtFish.ask = null; f(line.split(' ')[1] || ''); } };
    w.postMessage('uci');
  }));
}
function gtFishMove(s, skill) {
  const row = GT_FISH_LV[Math.max(1, Math.min(10, skill | 0)) - 1]; if (row.own && Math.random() < row.own) return Promise.resolve(GT_GAME.get('chess').ai(_gtCopy(s), s.t, 0, Math.random));
  const fen = gtFen(s);   // (the position is taken now: the table may have moved on by the time its turn comes)
  const one = async () => {
    if (performance.now() < _gtFish.off || !(await _gtFishUp()) || !_gtFish.w) return null; const w = _gtFish.w;
    const a = await new Promise((res) => { const t = setTimeout(_gtFishStop, 8000); _gtFish.ask = (v) => { clearTimeout(t); res(v); }; for (const o of row.set) w.postMessage('setoption name ' + o); w.postMessage('position fen ' + fen); w.postMessage('go ' + row.go); });
    clearTimeout(_gtFish.idleT); _gtFish.idleT = setTimeout(_gtFishStop, 600000);
    return /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(a || '') ? _gtFromSq(a) + '-' + _gtFromSq(a.slice(2)) + (a[4] || '') : null;
  };
  return (_gtFish.q = _gtFish.q.then(one).catch((e) => { console.warn('[tables] Stockfish', e); return null; }));   // (one position at a time: there may be two boards going)
}
