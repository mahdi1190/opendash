/* ============================================================
   PEBBLE PITS AGAINST A FRIEND. (Multiplayer first, 2 Jan 2027.) The same board as with the folk (94-garden-tide-c-pits.js). On bare ground beside your friend, or from the Games: they are
   asked by the one line there is, kneel down and it begins. Whoever asked begins. Each page plays by the rules; a move is one word in the round: m<number> = which pit.
   If one goes, one of the shore's folk sits down for them, so the game is played to its end.
     gardenPitsFriend()   ask, or sit down at the one that is on       gardenPitsName(G)   who sits across       gardenPitsSaid(G, i)   I have moved       gardenPitsPaid(G, won, draw)
   ============================================================ */
const gardenPitsName = (G) => (G.r ? withName(G.mate) : gardenShoreFolkName(G.who));
withOn('pits', { auto: false, name: () => 'pebble pits', ask: (r, who) => `${who} wants a game of pebble pits with you.`, open: (r) => _gtpfOpen(r) });
function gardenPitsFriend() { if (!withNear() || _gtp2.game) return false; const on = withFind('pits'); if (on) { withJoin(on, true).then(() => _gtpfOpen(on)); return true; } const r = withStart('pits'); return r ? _gtpfOpen(r) : false; }
function _gtpfOpen(r) {
  if (_gtp2.game && _gtp2.game.r === r) return true; if (_gtp2.game || !r.in) return false; const mine = r.by === _gfsSlot(), other = () => r.others().find(q => q.here && (q.st === 'in' || q.st === 'coming')), o = other();
  const G = _gtp2.game = { who: 'tam', r, mate: mine ? (o ? o.w : -1) : r.by, n: 0, b: gardenPitsNew(), turn: mine ? 0 : 1, busy: false, over: false, wait: mine && !(o && o.st === 'in'), rnd: gardenRand(gardenHash('pits|' + r.seed)), cols: _gtp2Colours(), sel: 0, hi: -1, msg: '' };
  const words = () => { G.msg = G.wait ? r.words() || 'Your friend has been asked.' : G.turn === 0 ? 'You begin: pick one of your pits.' : gardenPitsName(G) + ' begins.'; };
  const off = r.on((what, a) => {
    if (_gtp2.game !== G) return; const q = other();
    if (what === 'who') { if (G.wait && q) { G.mate = q.w; if (q.st === 'in') { G.wait = false; if (!r.start) r.go(0); } words(); _gtp2Draw(G); } else if (!G.wait && !G.over && G.r && !q) _gtpfGone(G); }
    if (what === 'set' && a === 'm' + (G.n + 1)) _gtpfNext(G);
  });
  if (_gtp2Bare(_gw.px, _gw.py)) { try { _gtp2.board = { x: _gw.px, y: _gw.py + .55 }; gartActRun('pits', { key: 'tide:pits', act: 'pits', name: 'pebble pits', x: _gw.px, y: _gw.py + .55, stand: { x: _gw.px, y: _gw.py }, noProp: true }); } catch (e) { /* the card is enough */ } }
  words(); gpStage('Pebble pits', (el) => { G.el = el; el.classList.add('gtp-panel'); _gtp2Draw(G); }, { onClose: () => { off(); if (r.in) { if (G.over) r.done(G.b[6]); r.leave(); } if (_gtp2.game === G) _gtp2.game = null; _gtp2.board = null; try { if (_ga.cur && _ga.cur.id === 'pits') gartActStop(true); } catch (e) { /* fine */ } } });
  setTimeout(() => _gtpfNext(G), 60); return true;
}
/** Their next move, if it has been said and the board is still. */
function _gtpfNext(G) { if (_gtp2.game !== G || !G.r || G.busy || G.over || G.turn !== 1) return; const m = G.r.got('m' + (G.n + 1)); if (m && m.w !== _gfsSlot() && m.n >= 0 && m.n < 6 && G.b[m.n + 7]) { G.n++; _gtp2Move(G, m.n + 7, 1); } }
function gardenPitsSaid(G, i) { if (G.r) { G.n++; G.r.put('m' + G.n, i); } }
function _gtpfGone(G) { const n = gardenPitsName(G); G.r = null; G.msg = `${n} had to go. ${gardenShoreFolkName(G.who)} sits down instead.`; _gtp2Draw(G); if (G.turn === 1 && !G.busy) _gtp2Think(G); }
function gardenPitsPaid(G, won, draw) {
  const me = G.b[6], them = G.b[13]; G.msg = `${draw ? 'A draw' : won ? 'You win' : gardenPitsName(G) + ' wins'}, ${me} to ${them}.`; _gtp2Draw(G); try { gpTone(won ? [523, 659, 784] : [392, 330], { len: .25 }); } catch (e) { /* quiet */ }
  gardenWin({ game: 'pits', round: G.r.id + '.' + G.r.tag, good: .5 + .5 * Math.min(1, me / 18), won, with: [G.mate] }); gardenShoreEmit('pits', { won, draw, who: 'friend' });
}
GT_ROW_SOURCES.push((px, py) => {
  if (_gtp2.game || !coLinked() || !_gtp2Bare(px, py)) return []; let b = null, d = GT_PITS.near; for (const A of _gll.actors.values()) if (!A.stale && !A.away && gardenFriendHere(A)) { const q = Math.hypot(A.x - px, (A.y - py) * .8); if (q < d) { d = q; b = A; } } if (!b) return [];
  const on = withFind('pits'); return [{ key: 'tide:pits:friend', act: 'pits', tide: { kind: 'pitsf' }, words: on && !on.in ? `Sit down to pebble pits with ${withName(b.w)}` : `Play pebble pits with ${withName(b.w)}`, name: 'pebble pits', x: px, y: py, stand: null, pri: on && !on.in ? 1.2 : -2.5 }];
});
GT_RUN.pitsf = () => gardenPitsFriend();
