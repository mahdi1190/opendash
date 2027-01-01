'use strict';
/* ============================================================
   A FRIEND ON THE MOVE. A step of a walk that is told as it goes says when it was made (t, ms on their own clock, from 0 to 99999) and how fast they were
   going (v, hundredths of a cell a second). Your page shows them as they were D ago, and between two words they walk on as they went.

   D follows the line, never a fixed wait: how late four words in five come, as the last two dozen did, and a hair more. What came late more than four seconds ago, or before they
   were put somewhere else, says nothing of the next walk (a line that was shut hands over a whole bunch at once, all late): of that only the best is kept, the two clocks' difference. The two clocks need not agree
   (only how late a word is beside the others counts). When D changes, their time runs a little faster or slower until it fits; nothing leaps.
   A word that comes later than D, or never, costs nothing while they go straight on; if they had turned or stopped meanwhile, what is wrong is taken
   back softly beside the walk, never by walking backwards.

     trkMine()                      once a picture: how fast you are going (gartMoveTell puts it into the word)
     trkTell(moving)                { t, v } for a step, { t } for a stop
     trkSaid(tell)                  it has gone out
     trkOff()                       how far you are now from where that word has you by now: the walk's next word goes out sooner when it is much
     trkHear(A, key, ev, x, y)      a word about A, in the measures of `key` ('w' the ground, or a floor that moves); h, sh (a floor with decks): how high the word has them, and this page
     trkRest(A, x, y)               their page says they stand there (the stop itself was lost)
     trkStep(A, dt, x, y, free)     where they are in this picture: { x, y, h, moving, back, done }, or null: not walking by this
   ============================================================ */
const TRK = Object.freeze({ keep: 24, most: .8, more: .035, wide: .45, hold: .7, fall: .16, tau: .13, far: 3, fresh: 4, calm: .1 });
const _trk = { x: 0, y: 0, at: 0, vx: 0, vy: 0, key: '', told: null, still: 0, since: 0 };
function _trkWhere() { const O = typeof gardenFloorOn === 'function' ? gardenFloorOn() : null; return O && !_ride.on ? { k: O.R.id + '_' + O.car + '_' + O.part, x: O.lx, y: O.lz } : { k: 'w', x: _gw.px, y: _gw.py }; }
function trkMine() {
  const t = gardenPicture(), q = _trkWhere(), dt = t - _trk.at; if (dt <= 0) return; _trk.still = _gw.moving ? 0 : _trk.still + 1; const dx = q.x - _trk.x, dy = q.y - _trk.y; if (_trk.still < 2 || Math.hypot(dx, dy) > .02) _trk.since = t; /* (put somewhere else while you stood: you stand there since now, and that word is newer than the last one) */ const same = q.k === _trk.key && dt < .4 && Math.hypot(dx, dy) < 60 * dt + .2, k = 1 - Math.exp(-dt * 40);
  if (same) { _trk.vx += (dx / dt - _trk.vx) * k; _trk.vy += (dy / dt - _trk.vy) * k; } else { _trk.vx = _trk.vy = 0; } _trk.x = q.x; _trk.y = q.y; _trk.at = t; _trk.key = q.k;
}
function trkTell(moving) {
  const n = (v) => Math.max(-6000, Math.min(6000, Math.round(v * 100))); return { t: Math.round((moving ? gardenPicture() : _trk.since) * 1000) % 100000, ...(moving ? { v: [n(_trk.vx), n(_trk.vy)] } : {}) };
}
/** (that word has gone out) */
function trkSaid(tell) { const q = _trkWhere(), v = tell && tell.kw === 1 && tell.v || [0, 0]; _trk.told = tell && tell.t != null ? { t: gardenPicture(), x: q.x, y: q.y, vx: v[0] / 100, vy: v[1] / 100, k: q.k } : null; }
function trkOff() { const S = _trk.told; if (!S || S.k !== _trk.key) return 9; const s = Math.min(TRK.hold, _trk.at - S.t); return Math.hypot(_trk.x - S.x - S.vx * s, _trk.y - S.y - S.vy * s); }

/* ---------- theirs ---------- */
const _trkWrap = (v) => ((v + 50000) % 100000 + 100000) % 100000 - 50000;
/** How late a word is, beside the first one (seconds), and what D that asks for. */
function _trkLate(K, now, t, stop) {
  const m = now * 1000 - t; if (stop && K.base != null && K.stand === t) return _trkWrap(m - K.base) / 1000;   // (they still stand where they stood, and only turned: that word says since when, and is not late)
  K.stand = stop ? t : null; if (K.base == null) { K.base = m; K.d = []; K.dt = []; K.D = null; } let d = _trkWrap(m - K.base) / 1000; const lo = K.d.length ? Math.min(...K.d) : d;
  if (d < lo - 1.5 || d > lo + 8) { K.base = m; K.d = []; K.dt = []; K.D = null; K.S = []; K.on = false; K.till = null; d = 0; }   // (their page is another one now, with another clock: a new track, from where they stand here)
  K.d.push(d); K.dt.push(now); if (K.d.length > TRK.keep) { K.d.shift(); K.dt.shift(); } const best = Math.min(...K.d), L = K.d.filter((v, i) => now - K.dt[i] < TRK.fresh).sort((a, b) => a - b), few = L.length < 5; let q = L[Math.min(L.length - 1, Math.floor(L.length * TRK.most))]; if (few) q = Math.min(q, best + TRK.calm); K.want = Math.min(q, best + TRK.wide) + TRK.more + (few ? .03 : 0); if (K.D == null) K.D = K.want; return d;
}
/** They have been put somewhere else: how late the words were till now says nothing of the next walk. The best stays. */
function _trkAfresh(K) { const b = Math.min(...K.d); K.d = [b]; K.dt = [performance.now() / 1000]; K.want = b + TRK.more + .03; }
/** Where they were at T, by what has been said. */
function _trkAt(K, T, o) {
  const S = K.S, n = S.length, a = S[n - 1]; o.h = a.h == null ? null : a.h; if (T >= a.t) { const s = T - a.t, H = Math.max(.3, Math.min(TRK.hold, (K.gap || .25) * 2.5)) /* (two words missed, and they slow down) */, u = s < H ? s : H + TRK.fall * (1 - Math.exp(-(s - H) / TRK.fall)), w = s < H ? 1 : Math.exp(-(s - H) / TRK.fall); o.x = a.x + a.vx * u; o.y = a.y + a.vy * u; o.vx = a.vx * w; o.vy = a.vy * w; o.s = s; return o; }
  let i = n - 1; while (i > 0 && S[i].t > T) i--; const p = S[i], q = S[Math.min(i + 1, n - 1)]; o.s = 0; o.h = p.h == null || q.h == null || p === q ? p.h : p.h + (q.h - p.h) * Math.max(0, Math.min(1, (T - p.t) / (q.t - p.t))); if (p === q || T <= p.t) { o.x = p.x; o.y = p.y; o.vx = p.vx; o.vy = p.vy; return o; }
  const rest = !p.vx && !p.vy, t0 = rest ? Math.max(p.t, q.t - .12) : p.t, h = q.t - t0, u = Math.max(0, Math.min(1, (T - t0) / h)); if (rest || h > 1.2) { o.x = p.x + (q.x - p.x) * u; o.y = p.y + (q.y - p.y) * u; o.vx = u > 0 ? (q.x - p.x) / h : 0; o.vy = u > 0 ? (q.y - p.y) / h : 0; return o; }
  // (a stop is walked up to at the pace they had, not braked for)
  const ex = q.stop ? (q.x - p.x) / h : q.vx, ey = q.stop ? (q.y - p.y) / h : q.vy, u2 = u * u, u3 = u2 * u, a0 = 2 * u3 - 3 * u2 + 1, a1 = u3 - 2 * u2 + u, a2 = 3 * u2 - 2 * u3, a3 = u3 - u2, b0 = (6 * u2 - 6 * u) / h, b1 = 3 * u2 - 4 * u + 1, b3 = 3 * u2 - 2 * u;
  o.x = a0 * p.x + a1 * h * p.vx + a2 * q.x + a3 * h * ex; o.y = a0 * p.y + a1 * h * p.vy + a2 * q.y + a3 * h * ey; o.vx = b0 * (p.x - q.x) + b1 * p.vx + b3 * ex; o.vy = b0 * (p.y - q.y) + b1 * p.vy + b3 * ey; return o;
}
/** Where a friend has stopped, told in tenths: at the very edge of a quay that may lie just past it, where nobody can stand. The nearest spot within a foot's breadth where one can; else as told. */
function trkFoot(x, y) {
  if (x >= GARDEN_ROOM_X || typeof gardenFeetOn !== 'function' || !gardenFeetOn() || _wfLand(x, y)) return { x, y }; for (const r of [.04, .08, .12, .16]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r / .8; if (_wfLand(X, Y)) return { x: X, y: Y }; } return { x, y };
}
/** true: this word is walked here. x, y: where the word has them; sx, sy: where they stand on this page. */
function trkHear(A, key, ev, x, y, sx, sy, h, sh) {
  if (!Number.isInteger(ev.t) || ev.t < 0 || ev.t > 99999 || !Number.isFinite(x) || !Number.isFinite(y)) return false; const now = performance.now() / 1000, K = A.trk || (A.trk = { S: [], d: [], base: null, D: null, on: false, ex: 0, ey: 0, key: '' }), go = ev.kw === 1 && Array.isArray(ev.v) && ev.v.length === 2 && ev.v.every(Number.isFinite), B = K.b || (K.b = {});
  if (!go && ev.kw === 1) return false; if (!go && K.stand === ev.t && K.key === key && !K.on && Math.hypot(x - sx, y - sy) < .15) return true;   // (standing there still: nothing to walk)
  if (K.key !== key) { K.key = key; K.on = false; K.S = []; } const d = _trkLate(K, now, ev.t, !go), pic = gardenPicture(), row = { t: now - d, x, y, vx: go ? Math.max(-60, Math.min(60, ev.v[0] / 100)) : 0, vy: go ? Math.max(-60, Math.min(60, ev.v[1] / 100)) : 0, stop: !go, h: h == null ? null : h };   // (their time, on this page's clock, as if no word were ever late)
  if (K.till != null && row.t < K.till - .0005) return true; if (go && K.till != null && row.t - K.till < 1) K.gap = (K.gap || .25) + (row.t - K.till - (K.gap || .25)) * .2; K.till = row.t;   // (older than what is known already, a held word or one overtaken: it sets nobody walking)
  if (!K.on) { if (Math.hypot(x - sx, y - sy) > TRK.far) { _trkAfresh(K); return false; } K.S = [{ t: Math.min(row.t - .001, pic - K.D), x: sx, y: sy, vx: 0, vy: 0, stop: true, h: sh == null ? h == null ? null : h : sh }]; K.D = K.want; K.ex = K.ey = 0; K.on = true; K.x = sx; K.y = sy; K.mv = false; }
  const S = K.S, last = S[S.length - 1]; if (row.t <= last.t) row.t = last.t + .001;
  const T = pic - K.D; _trkAt(K, T, B); const ox = B.x, oy = B.y; S.push(row); while (S.length > 6 || S.length > 2 && S[1].t < T - 1) S.shift(); _trkAt(K, T, B); K.ex += ox - B.x; K.ey += oy - B.y; if (K.stuck) { K.ex = K.x - B.x; K.ey = K.y - B.y; K.stuck = false; } if (Math.hypot(K.ex, K.ey) > TRK.far) { K.on = false; _trkAfresh(K); return false; } return true;
}
/** One picture of it. free(x, y): may they stand there (asked only where they are walked on without a word). */
function trkStep(A, dt, sx, sy, free) {
  const K = A.trk; if (!K || !K.on) return null; if (!K.S.length) { K.on = false; return null; }   // (nothing known of them: they stand until the next word)
  if (Math.abs(sx - K.x) > 1e-6 || Math.abs(sy - K.y) > 1e-6) { K.on = false; return null; }   // (somebody else has put them somewhere)
  dt = Math.max(.001, Math.min(dt, .25)); K.D += Math.max(-dt * .12, Math.min(dt * .3, K.want - K.D)); const P = _trkAt(K, gardenPicture() - K.D, K.p || (K.p = {})), v = Math.hypot(P.vx, P.vy), e = Math.hypot(K.ex, K.ey), o = K.o || (K.o = {}); o.back = false;
  if (e > 0) {
    let k = 1 - Math.exp(-dt / TRK.tau), cx = -K.ex * k, cy = -K.ey * k; const most = (v > .3 ? Math.max(1.6, v * .8, e * 3) : e > .5 ? Math.max(3.1, e * 3) : 1.6) * dt, c = Math.hypot(cx, cy); if (c > most) { cx *= most / c; cy *= most / c; }
    if (v > .3) { const ux = P.vx / v, uy = P.vy / v, b = cx * ux + cy * uy, low = -v * .5 * dt; if (b < low) { cx += (low - b) * ux; cy += (low - b) * uy; } } else if (e < .5 && cx * (K.hx || 0) + cy * (K.hy || 0) < 0) { /* (a step back; further than that they turn round and walk) */ const c2 = Math.hypot(cx, cy), m = 1.1 * dt; if (c2 > m) { cx *= m / c2; cy *= m / c2; } o.back = true; }
    K.ex += cx; K.ey += cy; if (Math.hypot(K.ex, K.ey) < .004) K.ex = K.ey = 0;
  }
  let x = P.x + K.ex, y = P.y + K.ey; if (P.s > .05 && v > .1 && free && !free(x, y)) { x = K.x; y = K.y; K.stuck = true; }
  const dx = x - K.x, dy = y - K.y, sp = Math.hypot(dx, dy) / dt, S = K.S, a = S[S.length - 1]; if (v > .3) { K.hx = P.vx / v; K.hy = P.vy / v; } K.x = x; K.y = y; K.mv = !o.back && sp > (K.mv ? .15 : .4); o.x = x; o.y = y; o.h = P.h; o.moving = K.mv; o.done = a.stop && P.s > 0 && !K.ex && !K.ey; if (o.done) { K.on = false; o.moving = false; } return o;
}
/** They have stood at (x, y) for a while (their own page says so, and that word is not lost): true when their figure was still being walked on. */
function trkRest(A, x, y) {
  const K = A.trk; if (!K || !K.on || K.key !== 'w' || !K.S.length) return false; const S = K.S, a = S[S.length - 1], B = K.b || (K.b = {}), pic = gardenPicture(), T = pic - K.D; if (a.stop) return true; if (T - a.t < .4) return true;   // (steps are still coming: they have set off again)
  _trkAt(K, T, B); if (Math.hypot(x - B.x, y - B.y) > TRK.far * 2.5) { K.on = false; return false; } K.ex = K.x - x; K.ey = K.y - y; K.stuck = false; K.till = T; S.length = 0; S.push({ t: T - .002, x, y, vx: 0, vy: 0, stop: true }); return true;
}
