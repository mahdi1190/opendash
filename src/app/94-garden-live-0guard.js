'use strict';
/* ============================================================
   ONE IN TROUBLE NEVER STOPS THE OTHERS. Whatever goes through many of a kind in a picture (friends, folk, pets, sprites, rides) tries each by itself.
   Who fails is said once in the play log (what kind, the error; never a name), is begun afresh by whoever looks after it, and is tried again: at once
   the first time, then after a rest that grows to four seconds. Nothing is given up for good and nothing is written sixty times a second.

     gardenRests(key)                   it failed a moment ago and is let be in this picture
     gardenStumbles(key, e, what)       it has failed: how many times in a row (ten good seconds, and it counts from one again)
     gardenFriendAfresh(A, n)           a friend's figure from where their own page last had them
   ============================================================ */
const _gOne = new Map(), _gOneSaid = new Set();
function gardenRests(key) { if (!_gOne.size) return false; const q = _gOne.get(key); return !!q && performance.now() < q.till; }
function gardenStumbles(key, e, what) {
  const now = performance.now(), m = String(e && e.message || e).slice(0, 200), say = what + '|' + m; let q = _gOne.get(key); if (!q || now - q.at > 10000) { if (_gOne.size > 200) _gOne.clear(); _gOne.set(key, q = { n: 0 }); }
  q.n++; q.at = now; q.till = q.n < 2 ? 0 : now + Math.min(4000, 250 * 4 ** (q.n - 2));
  if (!_gOneSaid.has(say) && _gOneSaid.size < 60) { _gOneSaid.add(say); console.error('[garden] ' + what, e); try { gardenPlayNote('error', { part: what, m, stack: String(e && e.stack || '').split('\n').slice(1).map(l => l.trim().replace(/https?:\S*\//g, '')).join(' | ').slice(0, 500) }); } catch (x) { /* the log can wait */ } }
  return q.n;
}
function gardenFriendAfresh(A, n) {
  const K = A.trk, o = A.flo, S = K && K.S && K.S.length ? K.S[K.S.length - 1] : null, W = A.way && A.way.length ? A.way[A.way.length - 1] : null, to = S && K.key === 'w' ? [S.x, S.y] : W || (A.tx != null ? [A.tx, A.ty] : null);
  A.trk = null; A.drift = null; A.tx = A.ty = null; A.way = null; A.pace = 0; A.near = false; A.moving = false; A.key = ''; A.stationaryPosition = null;
  if (!o && to && Number.isFinite(to[0]) && Number.isFinite(to[1])) { A.x = to[0]; A.y = to[1]; }
  A.flo = null; if (n >= 2) A.flTold = null; if (o && n < 2 && _ride.rides.has(o.R.id)) try { const x = Number.isFinite(o.tx) ? o.tx : 0, z = Number.isFinite(o.tz) ? o.tz : 0; A.flo = { R: o.R, car: o.car, part: o.part, lx: x, lz: z, tx: x, tz: z, v: 1, at: performance.now(), g: _flPose(o.R, o.car, o.part, {}), h: o.h }; } catch (e) { A.flo = null; }
  if (n > 2) A.leap6 = A.hop6 = A.link6 = null;   // (still in trouble: whatever else moves them)
  const th = A.then; A.then = null; if (th) try { th(); } catch (e) { console.error('[garden-live]', e); }   // (what they were on their way to do, they do)
}
