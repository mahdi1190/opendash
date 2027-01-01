/* ============================================================
   BUILDING FOR TWO. (Multiplayer first, 2 Jan 2027.) Two in Build mode were two people who saw nothing of each other until a thing stood. Now:
     SEEN     the outline of what a friend holds lies on the ground where they hold it, with its name, moving as they move it (57j-hands.js in src/vale3d draws it).
     CARRIED  whoever draws a wall, a hedge, a path, a bed or a pond can have its far end carried: the friend comes by, takes it (E) and WALKS with it, as far as they like, out of the
              other's sight too. Either sets it: the builder by letting go, the friend by pressing E again. Laid so it counts for both.
     COUNTED  what the two of you build side by side is one job: every time both have added four more, both are paid (gardenWin 'build').
   WHO DECIDES: whoever holds the thing lays it, by the rules there are (94-garden-found-5place.js); the friend only says where its end is. Nothing here writes to a garden by itself.
     fb.<slot>   n: 1 something in hand, 2 a line or an area being drawn      v: <kind>|x,y|dx,dy|dx,dy...  (tenths of a cell; gone after 5 s)
     fe.<slot>   the far end of what <slot> is drawing is in the hands of n - 1                fn.<slot>  how much <slot> has built just now        fn.k  how often that was paid
     bo.fset.<slot>   the friend: set it here
   Less than three small words a second while an outline moves, none while it lies still but one each three seconds, and none at all with nobody within 60 cells.
     foTwoFrame(p) -> p     the ground under the pointer, or where the friend has carried the end to     foTwoHeld()  [{ w, name, draws, polys, x, y }] for the picture
     foTwoRows(px, py)      the prompt      foTwoKey()  E while you are in Build mode yourself      foTwoDid()  something of mine stands
   ============================================================ */
const FTW = Object.freeze({ every: 380, still: 3000, far: 60, near: 9, pts: 6, ttl: 5, each: 4, ttlN: 900 });
const _ftw = { at: 0, sig: '', end: -1, carried: -1, endT: 0 };
coOn('fb', { ok: (t, q, w) => t === String(w) && (q.o === 'del' || (q.n === 1 || q.n === 2) && /^[a-z0-9-]{0,24}\|-?\d+,-?\d+(\|-?\d+,-?\d+){2,7}$/.test(q.v || '')) });
coOn('fe', { ok: (t, q, w) => /^\d$/.test(t) && (q.o === 'del' || q.n === w + 1) });
coOn('fn', { ok: (t, q) => /^(\d|k)$/.test(t) && q.o === 'set' && q.n >= 0 && q.n < 9999 });
const _ftwA = (w) => { const A = _gll.actors.get(w); return A && !A.stale && !A.away && !A.rm && gardenFriendHere(A) ? A : null; };
const _ftwAny = () => { if (coLinked()) for (const w of _gll.actors.keys()) { const A = _ftwA(w); if (A && Math.hypot(A.x - _gw.px, A.y - _gw.py) < FTW.far) return true; } return false; };
/** The outline in few words: a shape of more than six corners is told by the box round it. */
function _ftwSay(M, kind) {
  let P = M && M.polys && M.polys[0] || M && M.cells && M.cells.length && [0].map(() => { const X = M.cells.map(c => c[0]), Y = M.cells.map(c => c[1]), a = Math.min(...X), b = Math.min(...Y), c = Math.max(...X) + 1, d = Math.max(...Y) + 1; return [[a, b], [c, b], [c, d], [a, d]]; })[0]; if (!P || P.length < 3) return '';
  if (P.length > FTW.pts) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), a = Math.min(...X), b = Math.min(...Y), c = Math.max(...X), d = Math.max(...Y); P = [[a, b], [c, b], [c, d], [a, d]]; }
  const I = P.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]), v = [String(kind || '').slice(0, 24).replace(/[^a-z0-9-]/g, ''), I[0].join(','), ...I.slice(1).map(p => (p[0] - I[0][0]) + ',' + (p[1] - I[0][1]))].join('|'); return v.length <= 80 ? v : '';
}
/** Once a picture while I build: my outline is told, and when a friend carries the end of what I draw, it is where they are. */
function foTwoFrame(V, p) {
  const T = _fob.tool, me = _gfsSlot(), now = performance.now(), X = T && FO_TOOLS[T.t], draws = !!(_fob.down && !_fob.down.took && X && X.drags && (_fob.down.a || _fob.down.c)); if (!coLinked()) { _ftw.carried = -1; return p; }
  const e = draws ? coGet('fe.' + me) : null, A = e && e.n !== me + 1 ? _ftwA(e.n - 1) : null; if (!draws && _ftw.carried >= 0) { _ftw.carried = -1; coDel('fe.' + me); }
  if (A) { if (_ftw.carried !== e.n - 1) { _ftw.carried = e.n - 1; _foHear(`${A.n || 'Your friend'} has the far end. Let go when it is where you both want it.`); gardenSfx('tab'); } } else _ftw.carried = -1;
  if (now - _ftw.at > FTW.every) {
    const v = T && _ftwAny() ? _ftwSay(V.found.marked('it'), T.kind) : '', s = v && (draws ? 2 : 1) + v;
    if (s !== _ftw.sig || s && now - _ftw.at > FTW.still) { _ftw.at = now; _ftw.sig = s; if (v) coSet('fb.' + me, draws ? 2 : 1, { v, ttl: FTW.ttl }); else coDel('fb.' + me); }
  }
  return foTwoAt(p);
}
/** Where the end is: under the pointer, or in the friend's hands. */
function foTwoAt(p) { const A = _ftw.carried >= 0 ? _ftwA(_ftw.carried) : null; return A ? { x: A.x, y: A.y } : p; }
function foTwoOff() { const me = _gfsSlot(); if (_ftw.sig) { _ftw.sig = ''; if (coLinked()) coDel('fb.' + me); } if (_ftw.carried >= 0) { _ftw.carried = -1; coDel('fe.' + me); } }
const _ftwName = (k) => { const q = k && foCatalogue().find(z => z.id === k); return q ? q.name.charAt(0).toLowerCase() + q.name.slice(1) : ''; };
/** What friends hold, for the picture and the prompt. */
function foTwoHeld() {
  const out = [], me = _gfsSlot(); if (!coLinked()) return out;
  for (const [t, r] of coAll('fb')) { const w = +t, A = w !== me && _ftwA(w); if (!A || !r.v) continue; const L = r.v.split('|'), a = L[1].split(',').map(Number), P = [[a[0] / 10, a[1] / 10], ...L.slice(2).map(q => { const d = q.split(',').map(Number); return [(a[0] + d[0]) / 10, (a[1] + d[1]) / 10]; })]; let x = 0, y = -1e9; for (const p of P) { x += p[0] / P.length; y = Math.max(y, p[1]); } out.push({ w, A, kind: L[0], draws: r.n === 2, polys: [P], x, y }); }
  return out;
}
/** The one whose line I could take the end of, or whose end I have. */
function _ftwNear() {
  const now = performance.now(); if (_ftw.end >= 0) { const r = coGet('fb.' + _ftw.end); if (r && r.n === 2 && _ftwA(_ftw.end)) _ftw.endT = now; else if (now - _ftw.endT > 1500) { _ftw.end = -1; return null; } return { w: _ftw.end, A: _gll.actors.get(_ftw.end), mine: true, x: _gw.px, y: _gw.py }; }
  if (_fob.on && _fob.tool) return null; let b = null, d = FTW.near; for (const H of foTwoHeld()) if (H.draws && !coGet('fe.' + H.w)) for (const p of H.polys[0]) { const q = Math.hypot(p[0] - _gw.px, (p[1] - _gw.py) * .8); if (q < d) { d = q; b = H; } } return b;
}
function _ftwAct() {
  const H = _ftwNear(); if (!H) return false; if (H.mine) { coBoth('fset', String(H.w)); _ftw.end = -1; gardenSfx('craft'); return true; }
  _ftw.end = H.w; _ftw.endT = performance.now(); coSet('fe.' + H.w, _gfsSlot() + 1, { ttl: 180 }); gardenSfx('tab'); return true;
}
function foTwoRows() {
  if (!coLinked() || _fob.on) return []; const H = _ftwNear(); if (!H || !H.A) return []; const n = H.A.n || 'your friend';
  return [{ key: 'ftw:' + H.w, src: 'ftw', act: 'build', words: H.mine ? 'Set it down here' : `Take the far end of ${n}’s ${_ftwName(H.kind) || 'work'}`, icon: 'hammer', name: 'the far end', x: _gw.px, y: _gw.py, pri: H.mine ? 3 : 1.5, run: _ftwAct }];
}
/** E in Build mode with nothing in hand. */
const foTwoKey = () => coLinked() && !_fob.tool && _ftwAct();
function foTwoHint() { if (!coLinked() || _fob.tool) return ''; const H = _ftwNear(); return !H || !H.A ? '' : H.mine ? 'Walk, and the end goes with you. E sets it down here.' : `E: take the far end of ${H.A.n || 'your friend'}’s ${_ftwName(H.kind) || 'work'}.`; }
coBothOn('fset', (v, r) => {
  if (+v !== _gfsSlot() || !_fob.on || !_fob.down || _ftw.carried !== r.w) return; const V = _foV(), T = _fob.tool, X = T && FO_TOOLS[T.t], A = _ftwA(r.w); if (!V || !X || !X.up || !A) return;
  X.point(V, _fob.sx, _fob.sy, { x: A.x, y: A.y }); X.up(V, true); _fob.down = null;
});
/** Something of mine stands. Carried by two it counts for both. Both four further: paid, both. */
function foTwoDid() {
  if (!coLinked()) return; const me = _gfsSlot(), c = _ftw.carried, now = {}; coSet('fn.' + me, now[me] = Math.min(9000, coNum('fn.' + me) + (c >= 0 ? 2 : 1)), { ttl: FTW.ttlN }); if (c >= 0) coSet('fn.' + c, now[c] = Math.min(9000, coNum('fn.' + c) + 2), { ttl: FTW.ttlN });
  const W = [..._gll.actors.keys()].filter(w => { const A = _ftwA(w); return A && Math.hypot(A.x - _gw.px, A.y - _gw.py) < FTW.far && coNum('fn.' + w) >= FTW.each; }); if (!W.length) return;
  const k = Math.floor(Math.min(coNum('fn.' + me), Math.max(...W.map(w => coNum('fn.' + w)))) / FTW.each); if (k > coNum('fn.k')) { coSet('fn.k', k, { ttl: FTW.ttlN }); gardenWin({ game: 'build', round: _gdUid('bd'), good: .8, won: true, with: W, tell: true }); }
}
