/* ============================================================
   MOVES INDOORS. A wave, a dance, a sit in any room: the figure that does it is the room's own (_grm.m, _ee.m and your own there), not
   the one outside. M.em is what somebody is doing: { id, at, till, arms }. arms: on the walk too, over whatever their legs do. One that
   lasts (sat down, kneeling) also goes with every word of where they are (n of 'hall'), so nobody can miss it for long.
   ============================================================ */
const GRM_HOLDS = Object.freeze({ 2: 'sit', 3: 'kneel', 4: 'playdead' });   // (n of a 'hall': 1 is crouched)
const _grmKeeper = () => _ee.on ? _ee : _grm.on ? _grm : null;
/** Somebody in this room does a move. */
function _grmMove(M, id) {
  const row = GART_EMOTES[id]; if (!M || !row) return false;
  const at = performance.now(); M.em = { id, at, till: row.hold ? Infinity : at + (row.ms || 1500), arms: GART_GESTURES.has(id), hold: !!row.hold }; return true;
}
/** What they are doing now, or null: it is over in its time, and at a step unless it is their arms alone. */
function gardenRoomMove(M) {
  const E = M && M.em; if (!E) return null;
  if (performance.now() > E.till || M.moving && !E.arms) { M.em = null; if (E.hold && M === (_grmKeeper() || {}).me) _grmTellPlace(M); return null; }
  return E;
}
function _grmTellPlace(M) { (_ee.on ? _eeSendAt : _grmSend)(M.tx == null ? M.x : M.tx, M.ty == null ? M.y : M.ty); }
/** How you are, for the word of where you are. */
function gardenRoomHow() {
  const P = _grmKeeper(), E = P && P.me && P.me.em; if (E && E.hold) for (const n in GRM_HOLDS) if (GRM_HOLDS[n] === E.id) return Number(n);
  return gardenCrouched() ? 1 : 0;
}
/** A friend's word of how they are. */
function gardenRoomHowIn(Q, n) {
  Q.low = n === 1; const id = GRM_HOLDS[n]; if (id) { if (!Q.em || Q.em.id !== id) _grmMove(Q, id); } else if (Q.em && Q.em.hold && performance.now() - Q.em.at > 700) Q.em = null;
}
/** You do a move in a room (gartEmoteRun, 97-pets-tricks-6emote.js). */
function gardenRoomEmote(id, quiet) {
  const P = _grmKeeper(), M = P && P.me; if (!M) return false;
  if (M.em && M.em.hold && M.em.id === id) { M.em = null; _grmTellPlace(M); return true; }   // (again: up)
  if (!GART_GESTURES.has(id)) { M.tx = M.ty = null; M.go = null; M.moving = false; if (gardenCrouched()) gardenStand(); }
  if (!_grmMove(M, id)) return false;
  if (!quiet) gardenLiveEmoted(id); if (M.em.hold) _grmTellPlace(M); return true;
}
/** A friend's move: true when they are in a room, whether you see them there or not (the figure outside is not theirs just now). */
function gardenRoomEmoteIn(A, ev) {
  if (!A || !A.rm && !_ee.on) return false; const P = _grmKeeper(), Q = P && P.m.get(A.w); if (Q) { _grmMove(Q, String(ev.e)); return true; } return !!A.rm;
}
