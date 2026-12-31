/* ============================================================
   WHO IS IN WHICH ROOM, the same on every page. It used to be told only in single words ('in', 'at', 'out' of gl:fx 'hall'), so one word lost or overtaken
   left somebody unseen in the street, or in a room they had long left. Now every change of place has a number that only goes up. The words carry it (tt), and
   it stands in the shared world as well (94-garden-live-8co.js), said at once and then again and again:
     in.<slot>    n: the number, v: '<room>,<x>,<y>' indoors (where you stand, steps of sixteen), '-,<x>,<y>' out of doors (where you came out); the stage is 'back'
   Whatever is heard with an older number is from before, and counts for nothing. So it does not matter which word is lost, late or first.
     gardenRoomCount(id, ahead)    I am in this room now ('' outside): the number that goes with it. ahead: only my hand is on its door yet
     gardenRoomSaid(A, id, n)      they said so: false when it is old
     gardenRoomTruth()             (twice a second) is what I said still so, and is everybody where they said?
   A friend with an older app says no numbers, and the old rules hold for them.
   ============================================================ */
const GRWH = Object.freeze({ again: [900, 2200, 4500], every: 10000, ttl: 60, ahead: 9000, old: 6000, row: /^(-|[A-Za-z0-9_-]{1,40}),(\d{1,4}(?:\.\d)?),(\d{1,4}(?:\.\d)?)$/ });
const _grwh = { id: '', n: 0, till: 0, at: 0, k: 0 };
/** Is n from before m? (they go round after a hundred days; a clock put back by more than ten minutes begins anew) */
const _grwhOld = (n, m) => m != null && n < m && m - n < GRWH.old;
function gardenRoomCount(id, ahead) {
  const W = _grwh, now = performance.now(); W.till = ahead ? now + GRWH.ahead : 0;
  if (W.id !== id || !W.n) { const n = Math.floor(Date.now() / 100) % 1e8; W.n = n === W.n || _grwhOld(n, W.n) ? W.n + 1 : n || 1; W.id = id; W.k = 0; _grwhSay(now); }   // clock-ok: a number that goes up, also over a reload
  return W.n;
}
function _grwhSay(now) {
  const W = _grwh; if (!coLinked()) return; W.at = now; W.k++; const M = _grm.on ? _grm.me : _ee.on ? _ee.me : null, c = (v, m) => Math.max(0, Math.min(m, Math.round(v))), p = W.id ? M ? [c(M.x / GRM.U, 59), c(M.y / GRM.U, 37)] : [0, 0] : [Math.max(0, _gw.px).toFixed(1), Math.max(0, _gw.py).toFixed(1)];
  coSet('in.' + (_gll.role === 'visit' ? _glv.w || 0 : 0), W.n, { v: (W.id || '-') + ',' + p.join(','), ttl: GRWH.ttl });
}
function gardenRoomSaid(A, id, n) {
  if (_grwhOld(n, A.inN)) return false; if (n === A.inN) return id === A.inR; A.inN = n; A.inR = id; _grwhPut(A); return true;
}
/** They are where they said, whatever this page thought. */
function _grwhPut(A) {
  const id = A.inR, Q = _grm.m.get(A.w); if (Q && !Q.off && !(_grm.on && _grm.R && _grm.R.id === id)) { const T = A.rmT; _grmOff(A); if (id) { clearTimeout(A.rmT); A.rmT = T && 0; } }   // (they have left the room I am in: seen to the door)
  if (id) { if (A.rm !== id || A.rmT) { clearTimeout(A.rmT); A.rmT = 0; A.rm = id; _grmShow(A, true); _grmChipCheck(); } } else if (A.rm && !A.rmT) _grmOff(A);
}
/** You come in: whoever said last that they are in here stands where they said, at once. Their next word may be seconds away on a bad line, and corrects it. */
function gardenRoomFill() {
  if (!_grm.on || !_grm.R || !_grm.me) return; const id = _grm.R.id;
  for (const A of _gll.actors.values()) { const v = A.inAt; if (A.me || !v || v.i !== id || A.rm !== id || A.rmT || A.ahd || A.inN != null && (A.inR !== id || v.tt !== A.inN) || _grm.m.has(A.w)) continue; const at = A.rmAt; gardenRoomHear(A, { ...v, e: 'at' }); A.rmAt = at; }   // (an old word stays old: rmAt)
}
/** A row of somebody's: the same as the word, should that not have come. */
function _grwhRow(A, r) {
  const m = r && GRWH.row.exec(r.v); if (!m || !A || A.me || r.n === A.inN || _grwhOld(r.n, A.inN)) return; const was = A.rm, x = Number(m[2]), y = Number(m[3]), first = A.inN == null;
  if (m[1] === 'back') { gardenRoomSaid(A, 'back', r.n); return; }
  if (m[1] !== '-') { gardenRoomHear(A, { c: 'hall', e: first && (x || y) ? 'at' : 'in', i: m[1], tt: r.n, ql: x || y ? undefined : 1, x: Math.min(59, Math.round(x)), y: Math.min(37, Math.round(y)) }); return; }   // (0,0: only their hand is on its door yet)
  if (was) gardenRoomHear(A, { c: 'hall', e: 'out', i: was, tt: r.n }); else gardenRoomSaid(A, '', r.n);
  if (was && !A.moving && !A.rd && !A.flo && x < GARDEN_WORLD.cols && y < GARDEN_WORLD.rows && Math.hypot(x - A.x, y - A.y) > 3) _owStandAt(A, x, y);   // (out by another door than they went in by)
}
function gardenRoomTruth() {
  if (typeof _gw === 'undefined' || !_gw.on) return; const W = _grwh, now = performance.now(), id = _grm.on && _grm.R ? _grm.R.id : _ee.on ? 'back' : W.till > now ? W.id : '';
  if (id !== W.id || !W.n) gardenRoomCount(id); if (!coLinked()) return; if (now - W.at > (GRWH.again[W.k - 1] || (W.k ? GRWH.every : 0))) _grwhSay(now);
  if (_gll.role === 'host') for (const [w] of coAll('in')) if (w !== '0' && !_gll.actors.has(Number(w))) coDel('in.' + w);   // (whoever comes next has that place at the table, not that room)
  for (const A of _gll.actors.values()) { if (A.me) continue; if (A.inN == null) _grwhRow(A, coGet('in.' + A.w)); else if (A.rm !== A.inR && !A.rmT || _grm.m.has(A.w) && !_grm.m.get(A.w).off && !(_grm.on && _grm.R && _grm.R.id === A.inR)) _grwhPut(A); }
}
coOn('in', {
  ok: (k, q, w) => { const h = coGet('in.' + k); return k === String(w) && (q.o === 'del' || GRWH.row.test(q.v || '') && !(h && _grwhOld(q.n, h.n))); },
  on(k, r, mine) { if (!mine && r) _grwhRow(_gll.actors.get(Number(k)), r); }, link() { _grwh.k = 0; _grwh.at = -1e9; }, ready() { _grwh.k = 0; _grwh.at = -1e9; },
});
if (typeof document !== 'undefined') setInterval(gardenRoomTruth, 500);
