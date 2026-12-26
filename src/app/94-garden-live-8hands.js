/* ============================================================
   HAND IN HAND (3.1): two friends walking together. Whoever visits does the keeping up (their feet follow yours: _glv.follow), so it is
   the same whoever asked. It ends when either presses Let go, the one keeping up walks off on their own, or they are parted.
   On the wire: em { c: 'do', e: 'hand', to } takes a hand, em { c: 'do', e: 'unfollow', to } lets go; an older app ignores 'hand'.
   Every screen keeps the pairs ( _glHands ) and draws them holding hands when they stand close (src/vale3d/79-zhands.js).
   ============================================================ */
const _glHands = { pairs: [], far: 0 };
function _glHandsMe() { return typeof _gll !== 'undefined' && _gll.role === 'visit' ? _glv.w : 0; }
function _glHandsSend(o) { try { if (_gll.role === 'visit') _glvSend('em', o); else _glhSend('all', 'em', o); } catch (e) { /* alone */ } }
function gardenHandsWith(a, b) { return _glHands.pairs.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)); }
/** One hand each: taking a new one lets go of the last. */
function _glHandsSet(a, b) { _glHands.pairs = _glHands.pairs.filter(p => !p.includes(a) && !p.includes(b)); if (a != null && b != null) _glHands.pairs.push([a, b]); _glHands.far = 0; }
function _glHandsDrop(a) { const n = _glHands.pairs.length; _glHands.pairs = _glHands.pairs.filter(p => !p.includes(a)); return n !== _glHands.pairs.length; }
/** From the figure's menu: take their hand, or let go. */
function gardenHandsTake(A) {
  const me = _glHandsMe(); if (gardenHandsWith(me, A.w)) { gardenHandsSelf(); return; }
  _glHandsSet(me, A.w); _glHandsSend({ c: 'do', e: 'hand', to: A.w });
  if (_gll.role === 'visit') { _glv.follow = A.w; _glvFollowGo(A.x - .72, A.y + .04); } else gardenWalkToPoint({ x: A.x + .72, y: A.y }, null, { radius: 1.5 });
  try { gardenToast('Hand in hand with ' + (A.n || 'your friend') + '.', { icon: 'heart' }); } catch (e) { /* fine */ }
}
/** Where to walk beside someone going to `to`: an arm's length off their line, on whichever side of it you are already, a little ahead (their word took a moment to get here). */
function gardenHandsBeside(A, to) {
  const dx = to.x - A.x, dy = to.y - A.y, L = Math.hypot(dx, dy * .8); if (L < .25) return { x: to.x + (_gw.px < to.x ? -.62 : .62), y: to.y };
  const ux = dx / L, uz = dy * .8 / L, side = (_gw.px - A.x) * -uz + (_gw.py - A.y) * .8 * ux, k = Math.abs(side) > .12 ? Math.sign(side) : _glHands.side || 1; _glHands.side = k;
  for (const q of [k, -k]) { const x = to.x - uz * .62 * q + ux * .12, y = to.y + (ux * .62 * q + uz * .12) / .8; if (typeof _gwFree !== 'function' || _gwFree(x, y)) return { x, y }; }
  return { x: to.x - ux * .7, y: to.y - uz * .7 / .8 };
}
/** You let go (or walked off on your own). */
function gardenHandsSelf() { const me = _glHandsMe(); if (!_glHandsDrop(me)) return; if (_gll.role === 'visit') _glv.follow = null; _glHandsSend({ c: 'do', e: 'unfollow', to: 0 }); }
/** Someone else took a hand, or let go. */
function gardenHandsHeard(A, ev) {
  const me = _glHandsMe(); if (ev.e === 'unfollow') { if (_glHandsDrop(A.w) && _gll.role === 'visit' && _glv.follow === A.w) _glv.follow = null; return; }
  _glHandsSet(A.w, ev.to); if (ev.to !== me) return;
  if (_gll.role === 'visit') { _glv.follow = A.w; _glvFollowGo(A.x - .72, A.y + .04); }
  try { gardenToast((A.n || 'Your friend') + ' took your hand.' + (_gll.role === 'visit' ? ' You walk along with them: walk off yourself to let go.' : ''), { icon: 'heart' }); } catch (e) { /* fine */ }
}
/** Where a slot stands, for the drawing: 'me' or an actor. */
function gardenHandsPairs() { const me = _glHandsMe(); if (typeof _gll === 'undefined' || !_gll.role) { _glHands.pairs = []; return []; } return _glHands.pairs.filter(p => p.every(w => w === me || _gll.actors.has(w))).map(p => p.map(w => w === me ? 'me' : w)); }
