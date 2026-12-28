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

/* ---------- your hands at a thing in the room: a lever pulled, a page turned, a plant watered ----------
   What it does to the thing goes its own way (one room for both: 94-garden-world-4rooms5both.js). This is that you are seen doing it. */
const GRM_HANDS = Object.freeze(new Set(['reach', 'pick', 'dig', 'water', 'hold']));
const _grmHands = (M, pose, ms) => { const at = performance.now(); if (!(M.em && M.em.hold)) M.em = { id: pose, at, till: at + ms, arms: true }; };
/** own: your own figure shows it from here (elsewhere it does already). */
function gardenRoomDo(pose, ms, own) {
  if (!_grm.on || !_grm.R || !_grm.me || !GRM_HANDS.has(pose)) return; const M = _grm.me; ms = Math.max(300, Math.min(6000, ms || 900)); if (own || _hsInside()) _grmHands(M, pose, ms);
  const q = _grmClamp(M.x, M.y); gardenLiveFx('hall', 'do', { i: _grm.R.id, v: pose, tt: Math.round(ms / 100), x: Math.round(q.x / GRM.U), y: Math.round(q.y / GRM.U) });
}
function gardenRoomDoIn(A, ev) { const Q = _grm.on && _grm.R && _grm.R.id === ev.i ? _grm.m.get(A.w) : null; if (Q && GRM_HANDS.has(ev.v)) _grmHands(Q, ev.v, Math.max(300, Math.min(6000, (ev.tt | 0) * 100))); }
/** Something in the room was pressed: a hand goes out to it, unless that is a person, a door, a seat (they have ways of their own) or a hall of games. */
function _grmReached(id) { const R = _grm.R; if (!R || R.play === 'venue' || /^(?:who|way|use|door|up|hall|home)(?:\b|:|-)/.test(String(id))) return; gardenRoomDo('reach', 900, true); }
