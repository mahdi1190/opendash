/* ============================================================
   SPACE: a JUMP. Up at once, a true arc, steered in the air, down on
   whatever is under you. Only when you press straight towards a
   thing and are close to it does it become something else: a leap
   over a low thing, a gap or a stream, a step off a bank, a dive
   into deep water (at a run; else you simply jump in). A wall is
   taken hold of (94-garden-zz-7climb.js), on a wall it leaps up or
   away, and in the air it opens the umbrella (94-garden-zz-7glide.js).
   Nothing here knows a place: it is all worked out from how high
   the ground and the things on it stand. Land that is not open yet
   is never entered, and wherever you land there is room to stand
   and the same way back.
   The body on the way is gardenLeapBody(); src/vale3d/75-live.js
   draws it for you and for your friends ('mv' in the live rules).
   ============================================================ */
const LEAP = Object.freeze({ reach: .55, reachRun: .95, over: 1.05, rail: 1.25, step: .45, gap: 2.4, gapRun: 3.7, drop: 3.2, dive: 6, far: 9 });
/** What is heard from friends: also what older apps still say. */
const LEAP_KINDS = Object.freeze(['hop', 'leap', 'vault', 'clamber', 'mantle', 'climb', 'descend', 'drop', 'dive', 'up', 'across', 'off', 'glide', 'sled', 'shin', 'on']);
/** The plain jump: how fast you leave the ground and how hard it calls you back (.53 up, .54 s on the level); how quickly you steer in the air. */
const HOP = Object.freeze({ v: 3.92, G: 14.5, T: .54, turn: 9, near: .16, most: 11 });   /* (most: nobody falls faster) */
/** The root of a fall of f, for its time; past ten it goes no faster, so there is time to open the umbrella. */
const _lpFall = f => f > 10 ? 3.162 + (f - 10) * .35 : Math.sqrt(Math.max(0, f));
const _lp = { r: null, carry: 0 };
/** How high the ground (or the boards, on another floor) is drawn here. */
function _lpH(x, y, s) { try { const V = window.Vale3D; if (V && V.stand && V.height) { const h = V.stand(x, y, s || 0); if (Number.isFinite(h)) return h; } } catch (e) { /* flat */ } return 0; }
/** How much water stands over the bed there: nobody dives head first into what comes to the knees. */
function _lpDeep(x, y) { try { const V = window.Vale3D; if (V && V.waterY && V.height) return V.waterY(x, y) - V.height(x, y); } catch (e) { /* flat */ } return 9; }
function _lpWater(x, y) { try { const V = window.Vale3D; if (V && V.waterY) return V.waterY(x, y); } catch (e) { /* flat */ } return -.3; }
/** The railing between you and the water, .95 or 0: a post of it within a step of where you would cross (its posts are in walls-v7.json, the bars between are not). */
function _lpRail(x0, y0, K) { const L = _m6Data(), W = GARDEN_WORLD; for (const d of [K.d0, (K.d0 + K.wetAt) / 2, K.wetAt]) { const x = x0 + K.ux * d, y = y0 + K.uz * d / .8; for (let j = Math.floor(y - 1.2); j <= y + 1.2; j++) for (let i = Math.floor(x - 1); i <= x + 1; i++) for (const b of L.at[0][j * W.cols + i] || []) if (b.kind === 'wall-drawn' && b.h && Math.hypot(b.x - x, b.z - y * .8) < .95 + (b.round ? 0 : b.hx) && _ghtDeck6(b.x, b.z / .8)) return .95; } return 0; }
/** Open water, seen from above: no boards over it here or a hand's breadth round it, by the rules and as they are drawn. */
function _lpOpen(x, y) { const w = _lpWater(x, y) + .05; for (const [a, b] of [[0, 0], [.25, 0], [-.25, 0], [0, .3], [0, -.3]]) if (_ghtDeck6(x + a, y + b) || _lpH(x + a, y + b, 0) > w) return false; return true; }
/** How high the top of the thing at p stands, 0 for none (94-garden-zz-7tops.js). */
function _tpH(p) { const F = _tpFoot(p.x, p.y); return F ? F.h : 0; }
/** Is there land at (x, y) that you may not enter yet? */
function _lpShut(x, y) { const z = _gi6At(gardenIslandCells6(), 'zone', x, y); return !!z && !_GD_LAND.has('zn-' + z); }
/** Room enough to stand and to walk off again. */
function _lpRoom(x, y) { let n = 0; for (let a = 0; a < 12; a++) { const r = a % 2 ? .55 : 1.1; if (_gwFree(x + Math.cos(a * Math.PI / 6) * r, y + Math.sin(a * Math.PI / 6) * r / .8)) n++; } return n >= 4; }
/** How high the eaves of the town house over (x, y) are, null where there is none: the walking map only knows that nobody walks there, not that a house stands on it. */
const _lpH_ = { C: null, at: null };
function _lpHouse(x, y) {
  let C = null; try { C = cityPlan(); } catch (e) { C = null; } if (!C || !C.lots) return null;
  if (_lpH_.C !== C) { _lpH_.C = C; const M = _lpH_.at = new Map(); for (const l of C.lots) { const P = l.poly; if (!P || P.length < 3) continue; const X = P.map(p => p[0]), Y = P.map(p => p[1]), q = { P, h: (l.h || 0) + (l.floors || 1) * 1.9 }; for (let j = Math.floor(Math.min(...Y) / 4); j <= Math.max(...Y) / 4; j++) for (let i = Math.floor(Math.min(...X) / 4); i <= Math.max(...X) / 4; i++) { const k = j * 256 + i; (M.get(k) || M.set(k, []).get(k)).push(q); } } }
  for (const q of _lpH_.at.get(Math.floor(y / 4) * 256 + Math.floor(x / 4)) || []) { const P = q.P; let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; if (on) return q.h; }
  return null;
}
/** What lies ahead of (x0, y0) along (ux, uz): the near edge of what is in the way, how high it stands, and the first ground beyond. */
function _lpLook(x0, y0, ux, uz, run, s) {
  const L = _m6Data(), W = GARDEN_WORLD, g0 = _lpH(x0, y0, s), reach = run ? LEAP.reachRun : LEAP.reach, K = { g0, ux, uz, d0: -1, d1: -1, top: g0, wet: 0, wetAt: -1, thing: false, rim: 0 /* how high what stands at the water's edge is */, tall: 0, g1: g0 };
  for (let d = .1; d <= LEAP.far; d += .1) {
    const x = x0 + ux * d, y = y0 + uz * d / .8; if (x < 1 || y < 1 || x > W.cols - 1 || y > W.rows - 1 || _lpShut(x, y)) break;
    if (_gwFree(x, y)) {
      if (K.d0 < 0) { if (d > reach) return K; continue; }
      const x2 = x + ux * .2, y2 = y + uz * .2 / .8, ok = _gwFree(x2, y2) && !_lpShut(x2, y2); if (!_lpRoom(ok ? x2 : x, ok ? y2 : y)) continue;
      K.d1 = ok ? d + .2 : d; K.x = ok ? x2 : x; K.y = ok ? y2 : y; K.g1 = _lpH(K.x, K.y, s); return K;
    }
    if (K.d0 < 0) K.d0 = d; if (!s) { if (_lpHouse(x, y) != null || _lpHouse(x - uz * .2, y + ux * .25) != null || _lpHouse(x + uz * .2, y - ux * .25) != null) { K.thing = true; K.tall = d; return K; } }   /* (a house, or its corner at your elbow) */
    const wet = !s && _ghtWet(x, y) && !_ghtDeck6(x, y), hit = _m6Hit(L, s, x, y, .1, .08), h = wet ? _lpWater(x, y) : _lpH(x, y, s);
    if (wet) { K.wet += .1; if (K.wetAt < 0) K.wetAt = d; }
    if (hit) { K.thing = true; const thin = Math.max(hit.hx, hit.hz) < .3, t = hit.h || (Math.min(hit.hx, hit.hz) < .5 ? 1 : 3); if (t > (thin ? LEAP.rail : LEAP.over)) { K.tall = d; return K; } K.top = Math.max(K.top, h + t); if (K.wetAt < 0) K.rim = Math.max(K.rim, h + t - g0); }
    else { if (!wet && _m6In(L, s, x, y) >= _m6Need(GW_FOOT.x, GW_FOOT.y)) { K.thing = true; K.top = Math.max(K.top, h + .9); } K.top = Math.max(K.top, h); }
  }
  return K;
}
/** What to do about it: {kind, x, y, d} or null when it cannot be crossed that way. */
function _lpChoose(K, x0, y0, run, s) {
  const to = kind => ({ kind, x: K.x, y: K.y, d: K.d1, h: K.top - K.g0 }), wide = K.d1 - K.d0, rise = K.g1 - K.g0, gap = run ? LEAP.gapRun : LEAP.gap, land = K.d1 > 0; if (K.tall && !(K.wetAt >= 0 && K.tall > K.wetAt + 1.4)) return null;
  if (K.wetAt >= 0) {
    if (land && wide <= gap && Math.abs(rise) <= 1.4 && K.top - Math.max(K.g0, K.g1) < .9) return to('leap');
    if (!run) return null; if (K.g0 - _lpWater(x0 + K.ux * K.wetAt, y0 + K.uz * K.wetAt / .8) > LEAP.dive || K.wetAt - K.d0 > 1.8 || K.rim > LEAP.rail) return null;
    // (all the way from the edge under an open sky: never through boards, nor under the next ones)
    const L = _m6Data(), out = .5 + Math.min(1.2, Math.max(0, K.g0 - _lpWater(x0 + K.ux * K.wetAt, y0 + K.uz * K.wetAt / .8)) * .32);   /* (the higher, the further out: clear of the edge on the way down) */
    let open = false; for (let d = K.wetAt + .1; d < K.wetAt + 2.9; d += .1) {
      const x = x0 + K.ux * d, y = y0 + K.uz * d / .8; if (_lpShut(x, y)) return null; if (!_lpOpen(x, y) || _m6Hit(L, 0, x, y, .1, .08)) { if (open || d > K.wetAt + .9) return null; continue; } open = true;
      if (d >= K.wetAt + out && _lpDeep(x, y) >= .7 && _ghtSwimFree(x, y) && _ghtSwimFree(x + K.ux * .7, y + K.uz * .7) && _lpOpen(x + K.ux * .4, y + K.uz * .4 / .8) && !_ghtHull(x, y, .3)) return { kind: 'dive', x, y, d, h: Math.max(K.rim, _lpRail(x0, y0, K)) };
    }
    return null;
  }
  if (!land) return null; const hump = K.top - Math.max(K.g0, K.g1); if (rise >= LEAP.step) return rise <= LEAP.over && hump < .4 && wide <= 2.8 ? to('hop') : null;
  if (rise <= -LEAP.step && !(K.thing && hump > .6)) return rise >= -LEAP.drop && wide <= 3 ? to('drop') : null; if (rise < -1.6) return null;
  return hump <= .5 && wide <= gap || hump <= LEAP.over && wide <= 2.4 ? to('leap') : null;
}
/** The way over what is ahead of (x, y), looking along (ux, uz): straight on first, then a little to either side; else a jump where you are. */
function gardenLeapPlan(x, y, ux, uz, run, going) {
  const s = gardenLayer(); let best = null, cost = 1e9; if (going) for (const a of [0, .22, -.22]) {
    const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uz * n, vz = ux * n + uz * c, K = _lpLook(x, y, vx, vz, run, s); if (K.d0 < 0) { if (!a) break; continue; }
    const P = _lpChoose(K, x, y, run, s); if (!P || !_lpClear(P, x, y)) continue; P.ux = vx; P.uz = vz; const k = P.d + Math.abs(a) * 4; if (k < cost) { cost = k; best = P; } if (!a) break;
  }
  return best || { kind: 'hop', x, y, d: 0, h: 0, ux, uz };
}
/* ---------- the plain jump ---------- */
/** What is under (x, y): the ground, the top of the thing that stands there, or the face of the water. */
const _LP_BY = [[.13, 0], [-.13, 0], [0, .13], [0, -.13]];
const _LP_WIRE = [[.13, 0], [0, .13], [.1, .1], [.1, -.1]];   /* (a wire, a rod: nothing on both sides of it; the corner of a thin roof has something on one) */
/** What bears whoever comes down at (x, y), feet at height z: the first thing drawn under them, whatever it is (a loose thing, a wall, a gate, a bridge, a roof, a piece of the street), though one can walk below it. { h } or null for the ground;
    bad: there is no room to stand on it; slide: [x, z] it is too steep, down along it that way. Boughs, bushes, wires and the points of posts are passed. `quick`: only how high. */
function _lpBear(x, y, z, quick) {
  const F = _tpFoot(x, y), A = F && F.h <= z + .35 ? F : null, V = window.Vale3D, S = V && V.solid; if (!S || !S.top || !V.wall || _lpShut(x, y)) return A; const g = _lpUnder(x, y), Z = y * .8; let top = z + .35;
  for (let n = 0; n < 8 && top - g > .35; n++) {
    let q = null; try { q = S.top(x, Z, top, g + .3); } catch (e) { return A; } if (!q || A && A.h >= q.h - .05) return A; if (q.in || q.it && (q.it.kind === 'tree' || V.soft && V.soft(q.it))) { top = q.h - .03; continue; }
    if (q.ny < .5) return { h: q.h, slide: [q.nx, q.nz] }; if (quick) return { h: q.h }; const up = Math.min(top, q.h + .26), U = V.wall.under(x, y, up, up - q.h + .45); /* (from a little above it: up a slope the next bit of roof is higher) */ if (!U) return { h: q.h, bad: 1 };
    if (U.pole || U.thin && (S.top(x, Z, q.h - .015, q.h - .13) || {}).in && _LP_WIRE.some(([a, b]) => !S.top(x + a, Z + b, q.h + .26, q.h - .3) && !S.top(x - a, Z - b, q.h + .26, q.h - .3))) { if (_LP_BY.some(([a, b]) => { const t = S.top(x + a, Z + b, q.h + 1.2, q.h + .2); return t && !t.in; })) return Math.hypot(q.nx, q.nz) > .2 ? { h: q.h, slide: [q.nx, q.nz] } : { h: q.h, bad: 1 }; /* (a face goes up right beside it: a ledge on something steep, no wire) */ top = q.h - .14; continue; } return U;
  } return A;
}
/** Open ground near (x, y) for whoever comes down from height z: it hangs together with the gate, and nothing drawn is between you and it. Never the floor inside a closed house. */
function _lpOut(x, y, z, far) {
  const W = window.Vale3D && Vale3D.wall; if (!W || typeof gardenReachableFromArrival !== 'function') return null;
  for (let r = .3; r <= far; r += .3) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), n = Math.sin(a), u = x + c * r, w = y + n * r / .8; if (!_gwFree(u, w) || _lpShut(u, w) || !gardenReachableFromArrival(Math.floor(u), Math.floor(w))) continue; const h = _lpH(u, w, 0); if (h > z + .3 || W.ray(x, z + .75, y * .8, c, 0, n, r)) continue; const B = _lpBear(u, w, z + .2); if (B && B.h > h + .35 || _lpHits(u, w, h, 0)) continue; return { x: u, y: w, h }; } return null;
}
/** Beside a ledge that has no room to stand: the nearest place on the same thing, or on the ground, that has. */
function _lpLedge(x, y, z) { for (const r of [.15, .3, .5, .8, 1.2]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = x + Math.cos(a) * r, w = y + Math.sin(a) * r / .8, T = _lpBear(u, w, z + (r > .3 ? .8 : 0)); if (T && !T.bad && !T.slide && Math.abs(T.h - z) < (r > .3 ? 1.3 : .5) && !_lpHits(u, w, T.h, 0) && !_clHollow(u, w, T.h)) return { x: u, y: w, h: T.h }; } return null; }
function _lpFloor(x, y, s, z) { if (!s && z != null) { const B = _lpBear(x, y, z); if (B && B.h > _lpUnder(x, y) + .3 && !(_gwFree(x, y) && _lpH(x, y, 0) <= z + .6 && _lpH(x, y, 0) >= B.h - .35)) return B.h; } if (_gwFree(x, y)) { const h = _lpH(x, y, s); if (s || z == null || h <= z + .6) return h; const T = _tpFoot(x, y); return T && T.h <= z + .35 ? T.h : _lpUnder(x, y); } const F = s ? null : _tpFoot(x, y); return F && (z == null || F.h <= z + .35) ? F.h : !s && _ghtWet(x, y) && !_ghtDeck6(x, y) ? _lpWater(x, y) - .1 : !s && z != null && _lpH(x, y, 0) > z + .6 ? _lpUnder(x, y) : _lpH(x, y, s); }
/** The bare ground or the water under boards that are over your head. */
function _lpUnder(x, y) { let h = -9; try { h = Vale3D.height(x, y); if (_ghtWet(x, y)) h = Math.max(h, _lpWater(x, y) - .1); } catch (e) { h = _lpH(x, y, 0); } return Math.min(h, _lpH(x, y, 0)); }
/** Where the body of a jump is: q.z high, over a floor at f. The legs come down for the ground as it comes near. */
function _lpHopBody(q, x, y, f, fast) { q.top = Math.max(q.top, q.z); const k = q.vz > 0 ? .38 * (1 - q.vz / HOP.v) : .38 + .42 * Math.max(0, Math.min(1, 1 - (q.z - f) / Math.max(.05, Math.min(.6, q.top - f)))); return { x, y, g: q.z, pose: fast ? 'leap' : 'jumpup', k: Math.max(0, k), yaw: null, hop: true }; }
/** You leave the ground now, as fast as you were going. */
function _lpHop(s) {
  const top = _tops.on, spd = (top ? _tops.spd : _gw.spd) || 0, kp = gardenKeyPx(), h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180, W = GARDEN_WORLD; let ux = Math.cos(h) * W.cellW, uy = Math.sin(h) * W.cellH / .8; if (kp) { ux = kp[0]; uy = kp[1]; } const l = Math.hypot(ux, uy) || 1, g = top ? _tops.g : gardenFloorOn() ? gardenFloorY() : _lpH(_gw.px, _gw.py, s);
  const R = { kind: 'hop', free: true, from: { x: _gw.px, y: _gw.py }, to: { x: _gw.px, y: _gw.py }, s, t: 0, T: HOP.T, d: 0, h: 0, g0: g, g1: g, yaw: null, z: g, vz: HOP.v, top: g, vx: ux / l * spd, vy: uy / l * spd, up: top, dry: { x: _gw.px, y: _gw.py } }; R.b = _lpHopBody(R, _gw.px, _gw.py, g, false); return R;
}
/** How high it is where a leap ends, for the friends' message: in twentieths of a unit, from ten below the sea up (n and ql together; nw 1 says that it is a height). Their screen would otherwise have to guess which of the things over that spot you stand on. */
const _lpTell = g => { const h = Math.max(0, Math.min(3999, Math.round((g + 10) * 20))); return { n: h % 1000, ql: Math.floor(h / 1000), nw: 1 }; }, _lpHigh = g => { const h = Math.max(0, Math.min(3999, Math.round(g * 20))); return { n: h % 1000, ql: Math.floor(h / 1000) }; } /* (the same for the pieces of a climb, a slide or a glide, from the sea up, as older apps read n) */, _lpHeard = ev => ((ev.n || 0) + (ev.ql || 0) * 1000) / 20, _lpTold = ev => ev.nw === 1 ? ((ev.n || 0) + (ev.ql || 0) * 1000) / 20 - 10 : null;
/** Would the chest or the head of somebody at (x, y), feet at height z, be in something there? */
function _lpHits(x, y, z, s) { const V = window.Vale3D, S = V && V.solid; return !s && !!(S && S.blocks) && !!S.blocks(x, y * .8, z + .34, z + 1.1, .1); }
/** Standing at (x, y) your chest would be in a shelf, a sill, a wall that leans: the nearest place where it is not, or null when all is well here (or nothing is near). */
function _lpBare(x, y, s) {
  if (s) return null; const h = _lpH(x, y, 0); if (!_lpHits(x, y, h, 0)) return null; const h9 = _lpHouse(x, y) != null, air = _lpSky(x, y, h); for (const r of [.15, .3, .5, .75, 1.05, 1.5]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = x + Math.cos(a) * r, w = y + Math.sin(a) * r / .8; if (!_gwFree(u, w) || _lpShut(u, w) || !h9 && _lpHouse(u, w) != null) continue; const k = _lpH(u, w, 0); if (Math.abs(k - h) < .6 && !_lpHits(u, w, k, 0) && _lpAway(u, w) && (!air || _lpAbroad(u, w, k))) return { x: u, y: w, h: k }; } return null;
}
/** The nearest open ground beside (x, y) where chest and head, feet at height z, are clear; null when there is none within half a step. */
function _lpBeside(x, y, z) { const h9 = _lpHouse(x, y) != null, air = _lpSky(x, y, z); for (const r of [.15, .3, .5]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = x + Math.cos(a) * r, w = y + Math.sin(a) * r / .8; if (_gwFree(u, w) && !_lpShut(u, w) && _lpH(u, w, 0) <= z + .1 && !_lpHits(u, w, z, 0) && (h9 || _lpHouse(u, w) == null) && (!air || _lpSky(u, w, z))) { const B = _lpBear(u, w, z); if (!(B && B.h > _lpH(u, w, 0) + .35)) return { x: u, y: w }; } } return null; }
/** One small step through the air: along the ground's own rules where there is ground, over a thing you are higher than, out over deep water if you press that way. */
function _lpAirStep(R, dx, dy, press) {
  const x0 = _gw.px, y0 = _gw.py, x = x0 + dx, y = y0 + dy, L = dx * dx + dy * dy * .64; if (gardenFloorOn()) return _gwMoveBy(dx, dy); if (_lpShut(x, y) || _lpHits(x, y, R.z, R.s) && !_lpHits(x0, y0, R.z, R.s)) return false;
  if (_gwFree(x0, y0)) { if (_gwMoveBy(dx, dy)) { const got = ((_gw.px - x0) * dx + (_gw.py - y0) * dy * .64) / L; if (got > .35 && _lpH(_gw.px, _gw.py, R.s) <= R.z + .3) return true; } }
  else if (_gwFree(x, y) && _lpH(x, y, R.s) <= R.z + .3 && R.z - _lpH(x, y, R.s) < TOPS.fall) { _gw.px = x; _gw.py = y; return true; }
  const X = _gw.px, Y = _gw.py; _gw.px = x0; _gw.py = y0; if (R.s) return false; const F = _lpBear(x, y, R.z, true) || _tpFoot(x, y); if (F ? F.h <= R.z + .06 : press && _lpOver(x, y, R.z) && _lpWetEnd(R, x, y)) { _gw.px = x; _gw.py = y; return true; }
  if (R.up && !F && press) { const l = Math.sqrt(L); for (let d = .1; d <= .9; d += .1) { const u = x0 + dx * d / l, w = y0 + dy * d / l; if (_gwFree(u, w) && _lpH(u, w, 0) <= R.z + .3 && _lpRoom(u, w)) { _gw.px = x; _gw.py = y; R.dry = { x: u, y: w }; return true; } if (_tpFoot(u, w)) break; } }   // (past the rim of what you jumped from, to the open ground close by)
  if (_gwFree(X, Y) && _lpH(X, Y, R.s) <= R.z + .3) { _gw.px = X; _gw.py = Y; return X !== x0 || Y !== y0; } return false;
}
/** Open water, or its very edge, with nothing standing there and no planks over it. */
function _lpOver(x, y, z) { if (_ghtDeck6(x, y) || _lpWater(x, y) >= z || _lpH(x, y, 0) > z) return false; const L = _m6Data(); return !_m6Hit(L, 0, x, y, .1, .08) && (_ghtWet(x, y) || _m6In(L, 0, x, y) < _m6Need(GW_FOOT.x, GW_FOOT.y)); }
/** Does this jump, going on as it goes, come down in water deep enough to swim in? */
function _lpWetEnd(R, x, y) { const W = GARDEN_WORLD, h = Math.max(0, R.z - _lpWater(x, y)), t = (R.vz + Math.sqrt(R.vz * R.vz + 2 * HOP.G * h)) / HOP.G; for (const k of [1, .8, .6, 0]) { const X = x + R.vx * t * k / W.cellW, Y = y + R.vy * t * k / W.cellH; if (_ghtSwimFree(X, Y) && _lpDeep(X, Y) >= .7 && _lpOpen(X, Y) && !_ghtHull(X, Y)) return true; } return false; }
function _lpHopFrame(R, dt) {
  dt = Math.min(dt, .05); R.dt = dt; R.t += dt / R.T; const W = GARDEN_WORLD, kp = gardenKeyPx(); let press = false;
  if (kp) { let ux = kp[0], uy = kp[1]; if (typeof gartMoveSteer === 'function') [ux, uy] = gartMoveSteer(ux, uy, dt); press = true; const run = _gw.keys.has('shift'), v = (run ? GW_SPEED.run : GW_SPEED.walk) * _gwWalkBonus(), k = 1 - Math.exp(-dt * HOP.turn); _gw.gait = run ? 'r' : 'w'; R.vx += (ux * v - R.vx) * k; R.vy += (uy * v - R.vy) * k; if (Math.abs(ux) > .3) _gw.face = ux > 0 ? 1 : -1; } else { const k = Math.exp(-dt * 1.2); R.vx *= k; R.vy *= k; }
  const v = Math.hypot(R.vx, R.vy); let moved = false; if (v > 3) { const st = v * dt * gardenPace(R.vx / v, R.vy / v), n = Math.max(1, Math.ceil(st / 5)); for (let i = 0; i < n; i++) { if (!_lpAirStep(R, R.vx / v * st / n / W.cellW, R.vy / v * st / n / W.cellH, press)) { R.vx *= .3; R.vy *= .3; break; } moved = true; } }
  _gw.moving = moved; const x = _gw.px, y = _gw.py, on = gardenFloorOn(), free = !!on || _gwFree(x, y), f = on ? gardenFloorY() : _lpFloor(x, y, R.s, R.z); /* (what stands high over you there is not under you) */ if (free && !on && (R.s || _lpH(x, y, 0) <= R.z + .6 && f <= _lpH(x, y, 0) + .4)) R.dry = { x, y }; R.to.x = x; R.to.y = y; const z0 = R.z; R.z += R.vz * dt - HOP.G * dt * dt / 2; R.vz = Math.max(-HOP.most, R.vz - HOP.G * dt); if (R.z > z0 && !on && _lpHits(x, y, R.z, R.s) && !_lpHits(x, y, z0, R.s)) { R.z = z0; R.vz = Math.min(0, R.vz); }   /* (your head meets an awning or a beam: down again) */
  if (R.z <= f && (R.vz < 0 || R.t > .25)) _lpHopLand(R, f, free, v); else { if (R.z < f) R.z = f; if (R.z < z0 && !on && !R.out && _lpHits(x, y, R.z, R.s) && !_lpHits(x, y, z0, R.s)) R.out = _lpBeside(x, y, R.z); if (R.out) { const dx = R.out.x - _gw.px, dy = R.out.y - _gw.py, l = Math.hypot(dx, dy * .8), k = l < .01 ? 1 : Math.min(1, dt * 4.5 / l); _gw.px += dx * k; _gw.py += dy * k; if (k === 1) R.out = null; }   /* (coming down on to a shelf or a rail with your chest: a little aside, past it) */ R.b = _lpHopBody(R, _gw.px, _gw.py, f, v > GW_SPEED.walk * 1.3); }
}
function _lpHopLand(R, f, free, v) {
  const B9 = R.s || gardenFloorOn() ? null : _lpBear(_gw.px, _gw.py, f); if (B9 && B9.h > _lpH(_gw.px, _gw.py, 0) + .35) { let to = B9;
    if (B9.slide) { const l = Math.hypot(B9.slide[0], B9.slide[1]) || 1, k = 2.6 * (R.dt || .016), u = _gw.px + B9.slide[0] / l * k, w = _gw.py + B9.slide[1] / l * k / .8; R.sl = (R.sl || 0) + (R.dt || .016); if (R.sl < 4 && !_lpShut(u, w) && !_lpHits(u, w, f, 0)) { _gw.px = u; _gw.py = w; R.z = f; R.vz = Math.max(R.vz, -3); R.b = _lpHopBody(R, u, w, f - .5, false); return; } }   /* (a spire, a steep roof: down along the outside of it) */
    if (B9.bad || B9.slide || _lpHits(_gw.px, _gw.py, B9.h, 0) || _clHollow(_gw.px, _gw.py, B9.h)) { to = _lpLedge(_gw.px, _gw.py, B9.h); if (to) { _gw.px = to.x; _gw.py = to.y; } else { const D = _lpOut(_gw.px, _gw.py, f, 3); if (D && _lpEase(f, D)) { _lp.carry = 0; return; } to = B9; } } if (to) { R.z = to.h; f = to.h; free = false; } }
  const x = _gw.px, y = _gw.py, F9 = R.s || free && _lpH(x, y, 0) <= f + .6 ? null : _lpBear(x, y, f), F = F9 && !F9.bad && !F9.slide && F9.h <= f + .35 && !_lpHits(x, y, F9.h, R.s) ? F9 : null; if (free && !F && !R.s && !gardenFloorOn() && _lpH(x, y, 0) > f + .6) free = false; /* (boards over your head are not where you land) */ R.z = f; _lp.r = null; _lp.carry = v; _gw.gq = null; _gw.reach = null; _gwSaveSoon();
  if (!free && !F) { if (_ghtWet(x, y) && _ghtSwimFree(x, y) && !_ghtHull(x, y, .1) && !(_ghtDeck6(x, y) && _lpH(x, y, 0) <= _lpH(R.dry.x, R.dry.y, 0) + .3) /* (never down through the boards you came from) */) { gardenTopLand({ kind: 'hop' }); gardenHeightSwimHere(R.dry); try { Vale3D.fx('splash', { x, y: _lpWater(x, y) + .05, z: y * .8, n: 16 }); } catch (e) { /* dry */ } return; } const air = !R.s && _lpSky(x, y, Math.max(f, R.top || f)); /* (you were above the roof, wherever you are now) */ const D = !R.s && !(_gwFree(R.dry.x, R.dry.y) && (!air || _lpAbroad(R.dry.x, R.dry.y, _lpH(R.dry.x, R.dry.y, 0)))) && _lpDown(x, y, f, air) || { x: R.dry.x, y: R.dry.y, h: _lpH(R.dry.x, R.dry.y, R.s) }; if (_lpEase(f, D)) { if (D.wet) _lp.r.wet = 1; return; } _gw.px = D.x; _gw.py = D.y; if (D.wet) { gardenTopLand({ kind: 'hop' }); gardenHeightSwimHere(D); return; } }
  const B = !F && !gardenFloorOn() ? _lpBare(_gw.px, _gw.py, R.s) : null; if (B && _lpEase(f, B)) return;
  gardenTopLand(F ? { kind: 'across', to: { x, y }, g1: F.h } : { kind: 'hop' }); if (F) _tops.spd = v; if (F || R.up) try { gardenLiveFx('mv', 'on', { x: Math.floor(x), y: Math.floor(y), pc: [Math.round(x * 10), Math.round(y * 10), 0], ...(F ? _lpTell(F.h) : {}) }); } catch (e) { /* alone */ }
  if (R.again != null && (R.t - R.again) * R.T < HOP.near && !_tops.awn) gardenLeapGo({ kind: 'hop', x: _gw.px, y: _gw.py, d: 0, h: 0 });   // (pressed again just before the ground: up again from it)
}
/** No footing here, and where you jumped from has gone on without you (a ferry's deck): the nearest place to stand, or to swim. */
function _lpDown(x, y, z, air) { let any = null; for (const r of [.2, .4, .7, 1, 1.4, 1.9, 2.5, 3.2, 4, 5, 6]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, u = x + Math.cos(a) * r, w = y + Math.sin(a) * r / .8; if (_lpShut(u, w)) continue; const S = _gwFree(u, w) ? { x: u, y: w, h: _lpH(u, w, 0) } : _ghtWet(u, w) && _ghtSwimFree(u, w) && !_ghtHull(u, w, .1) ? { x: u, y: w, h: _lpWater(u, w), wet: 1 } : null; if (!S) continue; if (!any) any = S; if (!air || S.wet && _lpSky(u, w, S.h) || !S.wet && S.h < z + .6 && _lpAbroad(u, w, S.h)) return S; } return any; }
/** Nothing over (x, y) but sky, boughs and wires, for feet at height h. */
function _lpSky(x, y, h) { const V = window.Vale3D, q = V && V.wall && V.wall.ray(x, h + 1.4, y * .8, 0, 1, 0, 40); return !q || !!(q.it && (q.it.kind === 'tree' || V.soft && V.soft(q.it))); }
/** Out of doors: under the sky, inside of nothing, and it hangs together with the gate. (The nearest free floor beside a wall can be the one behind it) */
function _lpAbroad(x, y, h) { return gardenReachableFromArrival(Math.floor(x), Math.floor(y)) && _lpSky(x, y, h) && !_netSkin(x, y, h); }
/** A dive that begins in the air (off a glide, a sled, a bicycle): no run to the edge. */
function _lpAir(R) { const dx = R.to.x - R.from.x, dy = R.to.y - R.from.y, d = R.d; let l = 0; for (let q = .05; q < d - .15; q += .05) { const h = _lpH(R.from.x + dx * q / d, R.from.y + dy * q / d, R.s); if (h > R.g0 - .6 && h < R.g0 + .6 && h > R.g1 + .5) l = q + .05; } R.air = 1; R.lip = l; R.rail = 0; R.gl = R.g0; R.a = 0; if (l) { const t = l / 5.5; R.T += t; R.a = t / R.T; } }   /* (still over the boards you go off: along them first) */
const _lpC = v => Math.max(0, Math.min(1, v)), _lpE = v => { v = _lpC(v); return v * v * (3 - 2 * v); };
/** The way itself, for whoever takes it: from `from` to `to` on floor s, over something `h` high. A friend's screen works out the same one. */
function _lpRide(kind, from, to, h, s, top, g9) {   /* (g9: the height they are known to stand at. A parapet is easily missed when looked for, and the leap then began at the water's bed) */
  if (kind === 'shin') { const U = _lpRide('up', to, from, h, s), R = { kind, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, s, t: 0, d: U.d, h, g0: U.g1, g1: U.g0, yaw: U.yaw, d0: U.d0, U, T: U.T * .72 }; return R; }   // (an older app's way down a wall: the way up, backwards)
  const dx = to.x - from.x, dz = (to.y - from.y) * .8, d = Math.hypot(dx, dz), R = { kind, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, s, t: 0, d, h, g0: g9 != null ? g9 : top && _tpH(from) || _lpH(from.x, from.y, s), g1: kind === 'dive' ? _lpWater(to.x, to.y) - .1 : (kind === 'up' || kind === 'across') && _tpH(to) || _lpH(to.x, to.y, s), yaw: d > .05 ? Math.atan2(dx, dz) : null, d0: d * .3 };
  for (let q = .1; q < d; q += .1) if (!_gwFree(from.x + dx * q / d, from.y + (to.y - from.y) * q / d)) { R.d0 = q; break; } R.d0 = Math.max(.1, Math.min(R.d0, d - .3));
  if (kind === 'up') { for (let q = .1; q < R.d0; q += .1) { const F = _tpFoot(from.x + dx * q / d, from.y + (to.y - from.y) * q / d); if (F && F.h > R.g0 + .3) { R.d0 = Math.max(.08, q); break; } } const r = R.g1 - R.g0; R.low = r < 1.3; R.T = R.low ? .46 + Math.max(0, r) * .2 : .14 + Math.max(0, r - .55) / 1.9 + .58; R.a = .14 / R.T; R.b = 1 - .58 / R.T; return R; }
  const fall = Math.max(0, R.g0 - R.g1);
  if (kind === 'dive') {   // (to the edge first, with your feet on it, and over the rail if there is one: only from there down)
    const at = q => [from.x + dx * q / d, from.y + (to.y - from.y) * q / d]; let l = 0; for (let q = .05; q < d - .45; q += .05) { const [x, y] = at(q), h = top ? _tpH({ x, y }) : _lpH(x, y, s); if (h > Math.max(R.g0 - .6, _lpWater(x, y) + .05) || !top && _m6Hit(_m6Data(), s, x, y, .02, .02)) l = q + .05; }
    R.lip = l; R.gl = Math.max(R.g0, l && !top ? _lpH(...at(Math.max(0, l - .1)), s) : R.g0) + (h > .3 ? h : 0); R.rail = h > .3 ? h : 0; R.T = .5 + _lpFall(R.gl - R.g1) * .2 + (d - l) * .06 + l / 4.6; R.a = (l / 4.6 + .06) / R.T; return R;
  }
  R.T = kind === 'across' ? .5 + d * .08 + fall * .06 : kind === 'off' ? .42 + Math.sqrt(fall) * .24 + d * .05 : kind === 'hop' ? d > .2 ? .5 + d * .06 : .55 : kind === 'leap' ? .5 + d * .09 : kind === 'drop' ? .5 + Math.sqrt(fall) * .2 + d * .04 : .6 + Math.sqrt(fall) * .2 + d * .03; return R;
}
/** The body, q done (R.cl: on a wall, 94-garden-zz-7climb.js): where, how high (g, the ground's own height), the pose and how far through it (k), and which way it looks. */
function gardenLeapBody(R, q) {
  if (R.free) return R.b;
  if (R.cl) return _clBody(R.cl, R.yaw); if (R.wall) return R.b9 || gardenClimbSeen(R, 0);
  if (R.U) { const b = gardenLeapBody(R.U, 1 - _lpC(q)); if (b.pose === 'climbup') b.pose = 'climbdown'; return b; }
  if (R.fly) return { x: R.fly.x, y: R.fly.y, g: R.fly.g, pose: 'glide', k: _lpC(1 - R.fly.near / 1.6), yaw: R.yaw }; if (R.sled) return { x: R.sled.x, y: R.sled.y, g: R.sled.g, pose: 'sledge', k: 0, yaw: R.yaw }; if (R.kind === 'glide' || R.kind === 'sled') { const u = Math.min(R.far || 1.35, q); if (R.mid && u < 1) { const M = R.mid, b = u < M.u, k = b ? u / M.u : (u - M.u) / (1 - M.u), A0 = b ? R.from : M, B0 = b ? M : R.to; return { x: A0.x + (B0.x - A0.x) * k, y: A0.y + (B0.y - A0.y) * k, g: R.g0 + (R.g1 - R.g0) * u, pose: R.kind === 'sled' ? 'sledge' : 'glide', k: 0, yaw: R.yaw }; } return { x: R.from.x + (R.to.x - R.from.x) * u, y: R.from.y + (R.to.y - R.from.y) * u, g: R.g0 + (R.g1 - R.g0) * Math.min(1.15, u), pose: R.kind === 'sled' ? 'sledge' : 'glide', k: 0, yaw: R.yaw }; }   // (the umbrella: 94-garden-zz-7glide.js)
  q = _lpC(q); const D = R.d, at = m => ({ x: R.from.x + (R.to.x - R.from.x) * (D ? m / D : 0), y: R.from.y + (R.to.y - R.from.y) * (D ? m / D : 0) }), k = R.kind; let m, g, pose, p = q, yaw = R.yaw;
  if (k === 'up' && !R.low) {
    const near = Math.max(0, R.d0 - .14), r = R.g1 - R.g0; if (q < R.a) { m = near * _lpE(q / R.a); g = R.g0; pose = 'idle'; } else if (q < R.b) { const u = _lpC((q - R.a) / (R.b - R.a)); m = near; g = R.g0 + Math.max(.1, r - .55) * u; pose = 'climbup'; } else { const u = _lpC((q - R.b) / (1 - R.b)); m = near + (D - near) * _lpE(u * 1.15); g = R.g1 - Math.min(.55, r - .1) * (1 - _lpE(u * 1.7)); pose = 'mantle'; p = u; }
  } else if (k === 'dive') {
    const l = R.lip || 0, a = R.a || .01; if (q < a) { const u = q / a, e = R.rail ? _lpE((u - .45) / .5) : 0; m = l * u; g = _lpC((R.gl - R.g0 - R.rail) * u) + R.g0 + R.rail * e; pose = e > 0 ? 'leap' : l > .3 && u < .7 && !R.air ? 'idle' : 'diving'; p = e > 0 ? e * .5 : .14 * u; }
    else { const u = _lpC((q - a) / (1 - a)), r = R.g1 - (R.gl == null ? R.g0 : R.gl); m = l + (D - l) * u; g = R.g1 - r + 1.5 * u - (1.5 - r) * u * u; pose = 'diving'; p = .14 + .86 * u; }
  } else {
    const a = k === 'drop' ? .1 : .06, z = .86, u = _lpC((q - a) / (z - a)); m = D * (k === 'hop' || k === 'leap' || k === 'up' || k === 'across' ? _lpC(q / z) : .12 * _lpC(q / a) * (a ? 1 : 0) + .88 * u); if (D < .05) m = 0;
    const half = (R.g0 + R.g1) / 2, arc = k === 'up' ? .22 + (R.g1 - R.g0) * .3 : k === 'across' ? .3 + D * .1 + Math.max(0, R.g1 - R.g0) * .35 : k === 'leap' ? Math.max(.34 + D * .07, R.g0 + R.h - half + .16) : k === 'hop' ? .5 + D * .05 : 0;
    const down = k === 'drop' || k === 'off' || k === 'across' && R.shut; if (down) { const r = R.g1 - R.g0, v = .9; g = R.g0 + v * u - (v - r) * u * u; } else g = R.g0 + (R.g1 - R.g0) * u + arc * 4 * u * (1 - u);
    pose = k === 'drop' || down && R.g0 - R.g1 > .5 ? 'dropdown' : D > .4 ? 'leap' : 'jumpup';
  }
  const o = Object.assign(at(m), { pose, k: _lpC(p), yaw }); if (k !== 'across') g = Math.max(g, _lpH(o.x, o.y, R.s));   /* (never through the ground, nor the boards over the water) */ o.g = g; return o;
}
/** The way of a plan P from `from`: where you stand and where it ends count as they are. */
function _lpRideOf(P, from, s) { const R = _lpRide(P.kind, from, P, P.h, s, _tops.on, _tops.on ? _tops.g : null); if (P.g1 != null) { R.g1 = P.g1; if (P.kind === 'up') { R.low = true; R.T = .4 + Math.max(0, R.g1 - R.g0) * .2; R.a = .14 / R.T; R.b = 1 - .58 / R.T; } else if (P.kind === 'across') R.T = .4 + P.d * .1 + Math.max(0, R.g0 - R.g1) * .1; } return R; }
/** From (x, y) you get away on foot: a good piece of ground hangs together with it, or a stair or the water leads off it. Remembered for a while, a quarter of a cell each. */
const _lpAw = { m: new Map(), t: 0 };
function _lpAway(x, y) {
  const s = gardenLayer(), now = performance.now(), Q = 4, i0 = Math.floor(x * Q), j0 = Math.floor(y * Q), k0 = s + '|' + i0 + ',' + j0; if (now - _lpAw.t > 2e4) { _lpAw.m.clear(); _lpAw.t = now; } if (_lpAw.m.has(k0)) return _lpAw.m.get(k0);
  const S = [[i0, j0]], had = new Set([i0 * 4096 + j0]), links = _m6Data().links; let ok = false; for (let n = 0; n < S.length && !ok; n++) { const [i, j] = S[n]; if (S.length > 340 || Math.abs(i - i0) > 22 || Math.abs(j - j0) > 22) { ok = true; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + a) * 4096 + j + b; if (had.has(k)) continue; had.add(k); const X = (i + a + .5) / Q, Y = (j + b + .5) / Q; if (_gwFree(X, Y)) S.push([i + a, j + b]); else if (!s && _ghtWet(X, Y) && !_ghtDeck6(X, Y) && _ghtSwimFree(X, Y)) { ok = true; break; } } }
  if (!ok) ok = links.some(l => [l.a, l.b].some(e => e.layer === s && S.some(([i, j]) => Math.hypot((i + .5) / Q - e.x, (j + .5) / Q - e.y) < .6))); _lpAw.m.set(k0, ok); return ok;
}
/** The free spot nearest to (x, y) that you can walk away from, or null. */
function gardenNearestAway(x, y, R) { const L = []; for (let j = -R; j <= R; j += .25) for (let i = -R; i <= R; i += .25) L.push([i, j, Math.hypot(i, j * .8)]); L.sort((a, b) => a[2] - b[2]); let n = 0; for (const [i, j] of L) if (_gwFree(x + i, y + j) && !_lpShut(x + i, y + j)) { if (_lpAway(x + i, y + j)) return { x: x + i, y: y + j }; if (++n > 24) break; } return null; }
/** What you did ends with your feet at height g where you are, and the place to stand is S { x, y, h, top }, a little way off: you come down on it, you are not simply there. False when it is as good as here. */
function _lpEase(g, S) {
  const from = { x: _gw.px, y: _gw.py }, d = Math.hypot(S.x - from.x, (S.y - from.y) * .8); if (d < .3 && Math.abs(g - S.h) < .35) return false; const kind = S.top ? 'across' : 'off', ride = P => { const R = _lpRide(kind, from, P, 0, 0, false); R.g0 = g; R.g1 = P.h; R.T = .16 + Math.hypot(P.x - from.x, (P.y - from.y) * .8) * .2 + _lpFall(g - P.h) * .22; return R; }, in9 = R => { let n = 0; for (let i = 1; i < 9; i++) { const b = gardenLeapBody(R, i / 9); if (_lpHits(b.x, b.y, b.g, R.s)) n++; } return n; }; let R = ride(S);
  let few = S.top || gardenLayer() ? 0 : in9(R); if (few) { const h9 = _lpHouse(S.x, S.y) != null, air = _lpSky(from.x, from.y, g); seek: for (const r of [.3, .6, 1, 1.5, 2.1]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = from.x + Math.cos(a) * r, y = from.y + Math.sin(a) * r / .8; if (!_gwFree(x, y) || _lpShut(x, y)) continue; const h = _lpH(x, y, 0); if (Math.abs(h - S.h) > 1.2 || h > g + .4 || _lpHits(x, y, h, 0) || !h9 && _lpHouse(x, y) != null || !_lpAway(x, y) || air && !_lpAbroad(x, y, h)) continue; const Q = ride({ x, y, h }), n = in9(Q); if (n < few) { few = n; R = Q; S = { x, y, h }; if (!n) break seek; } } }   /* (something is in the way of chest or head: down where the least is) */
  _lp.r = R; _gwEnsureLoop();
  try { gardenLiveFx('mv', kind, { x: Math.floor(from.x), y: Math.floor(from.y), pc: [Math.round(S.x * 10), Math.round(S.y * 10), 0], ..._lpTell(S.h) }); } catch (e) { /* alone */ } return true;
}
/** Is there room for the body (its chest and head: the legs are drawn up) all the way of plan P, from (x, y)? And does it end where you can walk on, not in a house, a hollow tower or a nook? What gives way, and what has no shape yet, is not in the way. */
function _lpClear(P, x, y) {
  const V = window.Vale3D, S = V && V.solid, s = gardenLayer(); if (!P || s || !S || !S.blocks || gardenFloorOn() || P.kind === 'hop' && !(P.h > .1)) return !!P; if (/^(hop|leap|drop|off)$/.test(P.kind) && (_lpHouse(P.x, P.y) != null && _lpHouse(x, y) == null || !_lpAway(P.x, P.y))) return false; if (P.kind !== 'dive' && _clW() && _clHollow(P.x, P.y, P.g1 != null ? P.g1 : /^(up|across)$/.test(P.kind) && _tpH(P) || _lpH(P.x, P.y, 0))) return false; const R = _lpRideOf(P, { x, y }, s), n = Math.max(5, Math.ceil((R.d || 0) / .16)); let was = null;
  for (let i = 1; i < n; i++) { const b = gardenLeapBody(R, i / n), z = b.y * .8, hit = S.blocks(b.x, z, b.g + .5, b.g + 1.02, .1); if (hit) return false; if (was && V.wall) { const dx = b.x - was[0], dy = b.g + .7 - was[1], dz = z - was[2], l = Math.hypot(dx, dy, dz); if (l > .01 && V.wall.ray(was[0], was[1], was[2], dx / l, dy / l, dz / l, l)) return false; } was = [b.x, b.g + .7, z]; } return !(was && P.kind === 'across' && _tpWall(was[0], was[2] / .8, was[1] - .7, P.x, P.y, R.g1));
}
/** Go: Space was pressed. False when Space has something else to do. */
/** Standing, with your face to something tall close by: Space takes hold of it. */
function _clStands(ux, uz) { if (!_clFree()) return false; const g = _tops.on ? _tops.g : _lpH(_gw.px, _gw.py, 0), q = _clAhead(_gw.px, _gw.py, g, ux, uz, .5); return !!q && _clHolds(q) && !!_clAhead(_gw.px, _gw.py, g + 1, ux, uz, .8); }
function gardenLeapKey(ev) {
  if (!GARDEN_MAP6 || !_gw.on) return false; if (_lp.r && _lp.r.net) return true;   /* (being put back out of a hole, 94-garden-zz-9y-net.js: that first) */
  if (_lp.r && _lp.r.free && !(ev && ev.repeat)) _lp.r.again = _lp.r.t; if (gardenGlideKey(ev)) return true;
  if (typeof gardenWorldCovered === 'function' && gardenWorldCovered() || typeof _gwFishBusy === 'function' && _gwFishBusy() || typeof gartActBusy === 'function' && gartActBusy()) return false;
  if (_ght.swim && !(ev && ev.repeat)) { const k = gardenKeyVec(), h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180; if (gardenClimbSwim(k ? k[0] : Math.cos(h), k ? k[1] : Math.sin(h))) return true; }   /* (in the water, before a wall: up it) */
  if (_ght.swim || _ght.lv || _ght.climb || _gw.boat || _m6.ride || _gw.px >= GARDEN_WORLD.roomX - 1 || typeof _wd !== 'undefined' && _wd.talk || typeof _dpt !== 'undefined' && _dpt && _dpt.hidden) return false;
  if (ev && ev.repeat) return true; if (_ride.on && !_ride.on.R.floor) { gardenRideKey(); return true; } if (_ride.on) gardenRideOff(); if (gardenFloorOn()) { gardenLeapGo({ kind: 'hop', x: _gw.px, y: _gw.py, d: 0, h: 0 }); return true; }   // (on something that carries you: up from its boards, and over its edge if you press that way)
  const keys = _gw.keys, kv = gardenKeyVec(), going = !!kv || !!(_gw.moving && (_gw.spd || 0) > 40); let ux, uz;
  if (kv) { ux = kv[0]; uz = kv[1]; } else { const h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180; ux = Math.cos(h); uz = Math.sin(h); } const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
  const run = going && (keys.has('shift') || (_gw.spd || 0) > GW_SPEED.walk * 1.25); if (run && gardenGlideEdge(ux, uz, 1.4)) return true; const P = gardenTopKey(ux, uz, run, going) || gardenLeapPlan(_gw.px, _gw.py, ux, uz, run, going); if (P.kind === 'hop' && (going ? P.d < .8 : _clStands(ux, uz)) && _clFree() && _clTry(_gw.px, _gw.py, _tops.on ? _tops.g : _lpH(_gw.px, _gw.py, 0), ux, uz, run ? 1 : going ? .75 : .5)) return true; if ((P.kind === 'hop' || P.kind === 'off') && going && !run && gardenGlideEdge(ux, uz, .8)) return true; if (P.kind === 'off' && _tops.on && _tops.g - _lpH(P.x, P.y, 0) < 2.4) { P.kind = 'hop'; P.h = 0; }   /* (off a low edge: the plain jump, out and down) */ { const q = going && !_cl.let && _clFree() ? _clAhead(_gw.px, _gw.py, _tops.on ? _tops.g : _lpH(_gw.px, _gw.py, 0), ux, uz, run ? 1.9 : 1.3) : null, l9 = q ? Math.hypot(q.nx, q.nz) || 1 : 1; _cl.aim = q && q.it && -(ux * q.nx + uz * q.nz) / l9 > CLIMB.straight ? q : null; } gardenLeapGo(P); return true;
}
function gardenLeapGo(P) {
  if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop();   // (sat down: up first)
  const s = gardenLayer(), from = { x: _gw.px, y: _gw.py }, R = _lp.r = P.kind === 'hop' && !(P.h > .1) ? _lpHop(s) : _lpRideOf(P, from, s); if (R.free) { const v = Math.hypot(R.vx, R.vy), q = v ? HOP.T * gardenPace(R.vx / v, R.vy / v) : 0; P.x = from.x + R.vx * q / GARDEN_WORLD.cellW; P.y = from.y + R.vy * q / GARDEN_WORLD.cellH; } _lp.carry = _gw.spd || 0; if (R.yaw == null) R.yaw = null;
  if (typeof _gaFace === 'function' && R.yaw != null) _gaFace(Math.atan2((P.y - from.y) * GARDEN_WORLD.cellH, (P.x - from.x) * GARDEN_WORLD.cellW) * 180 / Math.PI);
  _gw.path = []; _gw.then = null; _gw.hold = null; _gw.netting = null; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true; try { gardenSfx('hop'); } catch (e) { /* quiet */ } _gwEnsureLoop();
  try { gardenLiveFx('mv', P.kind, { x: Math.floor(from.x), y: Math.floor(from.y), pc: [Math.round(P.x * 10), Math.round(P.y * 10), 0], ...(/^(up|across|off|drop)$/.test(P.kind) ? _lpTell(R.g1) : { n: Math.max(0, Math.min(999, Math.round(P.h * 100))) }) }); } catch (e) { /* alone */ }
}
/** A step told while friend A is still on the wall, sliding or in the air comes after that: where it leads, kept for the end of it (F.next). */
const _lpAfter = A => { if (A.tx == null) return null; const n = A.way && A.way.length ? A.way[A.way.length - 1] : [A.tx, A.ty]; A.tx = null; A.way = null; return n; }, _lpOn = (A, n) => { if (n && Math.hypot(n[0] - A.x, n[1] - A.y) > .08) _gllWalkVia(A, null, n[0], n[1]); };
/** What is told piece by piece (a wall, a glide, a slide) ends with a word on the road that loses nothing: one packet gone, and it comes a second late, and all that while they hung there though they had walked off.
 * Their steps come by the quick road, and nobody takes one up there: two of them after the last piece, and it is over, at the place they walk. The late word is then no news (_lpOver). */
function gardenLeapWalked(A, ev) {
  const F = A.leap6; if (!F || !F.wall && F.kind !== 'glide' && F.kind !== 'sled' || F.last || ev.kw !== 1 || !Number.isInteger(ev.t) || !Number.isFinite(ev.x) || !Number.isFinite(ev.y)) return false; const W = F.w9, ms = W ? _trkWrap(ev.t - W.t) : 0;
  if (!W || ms <= 0) { if (!W) F.w9 = { t: ev.t, x: ev.x, y: ev.y }; return false; } if (ms < 80 || F.t * F.T < .25 || Math.hypot(ev.x - W.x, ev.y - W.y) < .1) return false;   // (a step from before the piece may still have been on its way)
  if (F.then) return false;
  const g = A.g6 != null ? A.g6 : F.g1, h = _lpH(ev.x, ev.y, 0), T = _tpAt(ev.x, ev.y, g + .3, 1.3), up = T && T.h > h + .3 && Math.abs(T.h - g) < 1.7 ? T.h : null; if (up == null && (_tpFoot(ev.x, ev.y) || { h }).h > h + .3 || _ghtWet(ev.x, ev.y)) return false;   // (a roof or water there, and not where they were: their own word says which)
  const e = F.wall ? up != null ? 'up' : g - h > 1.3 ? 'drop' : 'off' : F.kind, q = { c: 'mv', e, own: 1, late: 1, x: Math.floor(ev.x), y: Math.floor(ev.y), pc: [Math.round(ev.x * 10), Math.round(ev.y * 10), F.wall ? 0 : 1], ...(F.wall ? _lpTell(up ?? h) : { ..._lpHigh(up ?? h), ...(up != null ? { nw: 2 } : {}) }) }; A.offAt = performance.now(); A.offOf = F.wall ? 'climb' : F.kind; gardenLeapHeard(A, q); return true;
}
/** True: a word about what is over here already. */
function _lpOver(A, ev) {
  if (performance.now() - A.offAt > 6000) { A.offAt = 0; return false; } if (ev.e === A.offOf && !(ev.pc && ev.pc[2] === 1 && ev.e !== 'climb')) return true; A.offAt = 0; if (ev.e === A.offOf) return true; if (A.offOf !== 'climb' || !/^(off|drop|leap|up|across|mantle)$/.test(ev.e)) return false;
  const h = _lpTold(ev), at = A.leap6 ? A.leap6.g1 : A.top && A.topH != null ? A.topH : _lpH(A.x, A.y, 0); return !(h != null && /^(up|across|mantle)$/.test(ev.e) && Math.abs(h - at) > .9);   // (up on something this page did not know of: that is news)
}
/** True: it was held up so long that they are past it: they walk on the ground, away from where it leads (whoever begins a climb or a leap has come up to it). */
function _lpPast(A, ev) {
  if (A.leap6 || A.top || !/^(climb|glide|sled|off|drop|leap|shin)$/.test(ev.e) || !Array.isArray(ev.pc)) return false; const K = A.trk, a = K && K.on && K.key === 'w' && K.S.length ? K.S[K.S.length - 1] : null; if (!a || a.stop || performance.now() / 1000 - K.dt[K.dt.length - 1] > .3) return false;
  const dx = a.x - ev.pc[0] / 10, dy = a.y - ev.pc[1] / 10, d = Math.hypot(dx, dy), v = Math.hypot(a.vx, a.vy); return v > .5 && d > 1 && dx * a.vx + dy * a.vy > .5 * d * v;
}
/** Each frame: true while the leap has you. */
function gardenLeapFrame(dt) {
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) { const q = A.hop6; if (!q) continue; const h = Math.min(dt, .05), f = A.flo && A.flo.y != null ? A.flo.y : _lpFloor(A.x, A.y, A.pl || 0, q.z), v = A.flo ? A.flo.v * (A.moving ? 1 : 0) : Math.hypot(A.x - q.x, A.y - q.y) / Math.max(h, .004); q.v += (v - q.v) * .3; q.x = A.x; q.y = A.y; q.t += h; q.z += q.vz * h - HOP.G * h * h / 2; q.vz = Math.max(-HOP.most, q.vz - HOP.G * h); if (A.leap6 || q.t > 5 || q.z <= f && (q.vz < 0 || q.t > .14)) { A.hop6 = null; continue; } if (q.z < f) q.z = f; q.b = _lpHopBody(q, A.x, A.y, f, q.v > 4.1); }   /* (a friend's jump: only how high. Where they are comes from their steps, as always, so they can turn in the air here too) */
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) { const F = A.leap6; if (!F) continue; F.t += dt / F.T; if (F.wall) { const b = gardenClimbSeen(F, dt), n9 = _lpAfter(A); if (n9) (F.then || F).next = n9; A.x = b.x; A.y = b.y; A.g6 = b.g; A.gx = A.gy = undefined; A.moving = false; if (F.then && F.t >= 1) { const e = F.then; F.then = null; gardenLeapHeard(A, e); if (e.next && A.leap6) A.leap6.next = e.next; } else if (F.t >= 16) { A.leap6 = null; A.g6 = null; _lpOn(A, F.next); } continue; } if (F.kind === 'glide' || F.kind === 'sled') { const b = gardenLeapBody(F, F.t); if (F.kind === 'sled') b.g = Math.max(b.g, _lpH(b.x, b.y, 0)); F.next = _lpAfter(A) || F.next; A.x = b.x; A.y = b.y; A.g6 = b.g; A.gx = A.gy = undefined; A.moving = false; if (F.t >= (F.last ? 1 : 5)) { const q9 = !F.last && A.restSaid; A.leap6 = null; A.g6 = null; if (q9 && performance.now() - q9.t < 12000) _owRest(A, q9.x, q9.y); /* (a word of the slide heard after they had come to rest: they rest where they said) */ const h = _tpFoot(A.x, A.y); A.top = !!F.up9 || !!h && Math.abs(h.h - F.g1) < .8; A.topH = F.up9 ? F.g1 : null;   /* (they said that they stand on something: a parapet is too narrow to be found again from a rounded place) */ if (F.last) _lpOn(A, F.next); } continue; } const b = gardenLeapBody(F, F.t); F.next = _lpAfter(A) || F.next; A.x = b.x; A.y = b.y; A.gx = A.gy = undefined; A.moving = false; if (F.t >= 1) { A.leap6 = null; A.top = (F.kind === 'up' || F.kind === 'across') && F.g1 - _lpH(F.to.x, F.to.y, 0) > .2; A.topH = A.top ? F.g1 : null; A.x = F.to.x; A.y = F.to.y; if (F.kind === 'dive' && !A.ghtSwim && _ghtSwimFree(A.x, A.y)) { _ghtRemote(A, 'swim'); A.ghtSwim.dove = 1; }   /* (in the water from this picture on: their word for it comes a moment later, and until then they stood on the bed) */ _lpOn(A, F.next); } }   /* (a step they took while still landing here is taken after it, or they would stay where they came down) */
  const R = _lp.r; if (!R) return false; if (R.fly) { gardenGlideFrame(dt); return true; } if (R.cl) { gardenClimbFrame(dt); return true; } if (R.sled) { gardenSledFrame(dt); return true; } if (R.free) { _lpHopFrame(R, dt); return true; } R.t += dt / R.T; const b = gardenLeapBody(R, R.t); _gw.px = b.x; _gw.py = b.y; _gw.moving = false;
  if (R.t >= 1) { _lp.r = null; _gw.px = R.to.x; _gw.py = R.to.y; _gw.gq = null; _gw.reach = null; _gwSaveSoon(); gardenTopLand(R); if (R.slip && window.Vale3D && Vale3D.act) Vale3D.act('crouch', .55); if (R.kind === 'dive' || R.wet) gardenHeightSwimHere(R.after ? R.after.from : R.from); }
  return true;
}
/** How a body on its way over something is drawn: yours, or friend A's. Null when it is not. */
function gardenLeapNow(A) { const R = A ? A.leap6 : _lp.r; return R ? gardenLeapBody(R, R.t) : A && A.hop6 ? A.hop6.b : null; }
/** The pace you land with, when you are still holding the way you were going. */
function gardenLeapCarry() { const c = _lp.carry; if (_lp.r) return 0; _lp.carry = 0; return _gw.keys && _gw.keys.size ? c : 0; }
/** A friend jumped (their 'mv'). What older apps call vault, clamber, climb and so on is drawn as the nearest thing there still is. */
const LEAP_OLD = Object.freeze({ vault: 'leap', clamber: 'leap', climb: 'up', mantle: 'up', descend: 'shin' });
function _lpHaste(L) { const u = Math.max(.05, 1 - L.t), way = Math.hypot(L.to.x - L.from.x, (L.to.y - L.from.y) * .8, L.g1 - L.g0) * u; L.T = Math.min(L.T, Math.max(.04, way / 4.5) / u); }   // (its end is known: the rest of the piece as quick as anybody climbs, and none of it is waited out)
function gardenLeapHeard(A, ev) {
  if (A && !ev.own && (A.offAt && _lpOver(A, ev) || _lpPast(A, ev))) return;
  { const q = A && A.restSaid; if (q && (++q.n > 1 || Math.hypot(ev.x + .5 - q.x, ev.y + .5 - q.y) < 1.5)) { A.restSaid = null; clearTimeout(A.restL); } }   /* (off again from where they rested, or two words on: that rest is over. One word from elsewhere is a late one) */
  { const L = A && A.leap6, w = L && L.then; if (w) { L.then = null; gardenLeapHeard(A, w); } else if (L && L.wall && L.t < .95 && !ev.late && /^(off|across|up|mantle|dive|leap)$/.test(ev.e)) { L.then = Object.assign({}, ev, { late: 1 }); _lpHaste(L); return; } }   /* (to where they let go of the wall first, then down or over from there) */
  if (!A || !LEAP_KINDS.includes(ev.e) || !Array.isArray(ev.pc) || !Number.isFinite(A.x)) return; const to = { x: ev.pc[0] / 10, y: ev.pc[1] / 10 }; if (Math.hypot(to.x - A.x, to.y - A.y) > 14) { if (!Number.isFinite(ev.x) || !Number.isFinite(ev.y) || Math.hypot(to.x - ev.x, to.y - ev.y) > 14) return; A.x = ev.x + .5; A.y = ev.y + .5; A.way = null; A.tx = null; A.leap6 = null; A.g6 = ev.e === 'glide' || ev.e === 'sled' || ev.e === 'climb' && ev.pc[2] === 1 ? _lpHeard(ev) : null; }   // (their figure here had fallen far behind: it is put where they are)
  if ((A.swimming || A.ghtSwim) && ev.e !== 'dive' && typeof _ghtRemote === 'function') _ghtRemote(A, 'swimout');   /* (up a wall out of the water: no swimmer any more) */
  if (ev.e === 'on') { const q = A.hop6; A.top = !!ev.n; A.topH = _lpTold(ev); A.hop6 = null; if (A.top && Math.hypot(to.x - A.x, to.y - A.y) > 14) { A.x = to.x; A.y = to.y; A.tx = null; A.way = null; A.leap6 = null; A.g6 = null; return; } /* (their figure here had fallen far behind: it stands where they stand, it does not slide there) */ if (A.top && Math.hypot(to.x - A.x, to.y - A.y) < 4) { const R = _lpRide('across', { x: A.x, y: A.y }, to, 0, 0, true); if (A.topH != null) R.g1 = A.topH; if (q) R.g0 = q.z; R.T = .16 + Math.min(.3, R.d * .14); A.tx = null; A.way = null; A.leap6 = R; } return; }   // (landed on something: the rest of the way there, still in the same jump)
  if (A.sit) { A.sit = false; _gllEmoteStop(A); } const z6 = A.hop6 ? A.hop6.z : null; A.hop6 = null; if (ev.e === 'hop' && !(ev.n > 10)) { const z = _lpFloor(A.x, A.y, A.pl || 0), q = { z, vz: HOP.v, top: z, t: 0, x: A.x, y: A.y, v: 0 }; q.b = _lpHopBody(q, A.x, A.y, z, false); A.hop6 = q; return; } const wall = ev.e === 'climb' && ev.pc[2] === 1, up = A.top ? (h => h == null ? _tpFoot(A.x, A.y) : { h })(A.leap6 ? null : gardenTopFriend(A) ?? A.topH) : null, R = _lpRide(wall ? 'glide' : LEAP_OLD[ev.e] || ev.e, { x: A.x, y: A.y }, to, (ev.n || 0) / 100, A.pl || 0, !!A.top, up && !A.leap6 && A.g6 == null ? up.h : null);   /* (just past the edge of a roof you still leave from the roof, not from the street under it) */
  if (wall) { const L6 = A.leap6, b = L6 ? gardenLeapBody(L6, L6.t) : null; R.kind = 'climb'; R.wall = true; if (b) { R.from = { x: b.x, y: b.y }; R.H = L6.H; R.f8 = L6.f9; } R.g0 = b ? b.g : A.g6 != null ? A.g6 : up ? up.h : _lpH(A.x, A.y, 0); R.g1 = _lpHeard(ev); R.T = .5; A.top = false; if (R.yaw == null && L6) R.yaw = L6.yaw; } else if (ev.e === 'glide' || ev.e === 'sled') { const was = A.leap6 ? gardenLeapBody(A.leap6, A.leap6.t).g : A.g6 != null ? A.g6 : up ? up.h : _lpH(A.x, A.y, 0); R.g0 = was; R.g1 = _lpHeard(ev); R.T = ev.pc[2] ? .22 : .5; R.last = !!ev.pc[2]; R.up9 = ev.nw === 2; A.top = false; if (R.yaw == null) R.yaw = A.leap6 && A.leap6.yaw != null ? A.leap6.yaw : null; } else if (A.g6 != null) { R.g0 = A.g6; const fall = Math.max(0, R.g0 - R.g1); R.T = .3 + _lpFall(fall) * .26; R.shut = 1; if (R.kind === 'up') { R.low = true; R.T = .7; if (R.g1 < R.g0 - .6) R.g1 = R.g0 + .5; } A.g6 = null; if (R.lip != null) _lpAir(R); } else if (A.leap6 && !A.top) { const b = gardenLeapBody(A.leap6, A.leap6.t); if (b.g > R.g0 + .3) R.g0 = b.g; }   /* (in the middle of the last one still: on from there) */
  const h9 = _lpTold(ev), L9 = A.leap6; if (wall) { if (L9 && L9.wall) { R.T = Math.max(.12, Math.min(.5, L9.t * L9.T), Math.hypot(R.to.x - R.from.x, (R.to.y - R.from.y) * .8, R.g1 - R.g0) / 4.5); _clRound(R, L9.f9); }   /* (no quicker than anybody climbs, though two tellings come close together) */ } else if (h9 != null && ev.e !== 'glide' && ev.e !== 'sled') { if (Math.abs(R.g1 - h9) > .3) { if (R.kind === 'up') R.T = .4 + Math.max(0, h9 - R.g0) * .2; else if (R.kind === 'across') R.T = R.shut ? .3 + _lpFall(R.g0 - h9) * .26 : .4 + R.d * .1 + Math.max(0, R.g0 - h9) * .1; }   /* (the top of it was not known on this screen: the time goes by the told height too, as on theirs: _lpRideOf) */ R.g1 = h9; if (R.kind === 'up') { const r = h9 - R.g0; if (L9 && L9.wall && r > .5) { R.low = false; R.d0 = .14; R.T = .12 + (r - .5) * .4 + .5; R.a = .01; R.b = 1 - .5 / R.T; } else R.low = true; } }   /* (off a wall: up past its edge first, and only then over it) */
  if (z6 != null && z6 > R.g0) R.g0 = z6;   /* (they were in the air already) */
  if (ev.e === 'sled') _lpRound(R, L9);
  A.tx = null; A.way = null; A.leap6 = R; }   /* (a walk from before this is over; what is told from now on comes after it, though it all may arrive at once) */
/** A friend's slide between two tellings: not on past what stands behind the last place, and round a corner by way of the place told before. */
function _lpRound(R, was) { const W = typeof _clW === 'function' ? _clW() : null; if (!W) return; const see = (a, b, ga, gb, more) => { const x = b.x - a.x, y = gb - ga, z = (b.y - a.y) * .8, l = Math.hypot(x, y, z); if (l < .05) return 9; const H = W.ray(a.x, ga + .5, a.y * .8, x / l, y / l, z / l, l * more + .3); return H ? (H.d - .3) / l : 9; }, f = see(R.from, R.to, R.g0, R.g1, 1.35); if (f < 1 && was && was.kind === 'sled' && was.to) { const M = was.to, a = Math.hypot(M.x - R.from.x, (M.y - R.from.y) * .8), b = Math.hypot(R.to.x - M.x, (R.to.y - M.y) * .8); if (a > .2 && b > .2 && see(R.from, M, R.g0, was.g1, 1) >= 1 && see(M, R.to, was.g1, R.g1, 1) >= 1) R.mid = { x: M.x, y: M.y, u: a / (a + b) }; } R.far = Math.max(1, Math.min(1.35, f)); if (!R.mid) _lpAside(R); }
/** The straight piece runs a chest or a hip through something the slider went round: by way of a place beside its middle, the nearest that is clear. Once a telling. */
function _lpAside(R) {
  const S = Vale3D.solid, dx = R.to.x - R.from.x, dz = (R.to.y - R.from.y) * .8, l = Math.hypot(dx, dz); if (!S || !S.blocks || l < .3) return; const hit = (x, y, g) => !!S.blocks(x, y * .8, g + .32, g + .7, .12);
  const leg = (a, b, ga, gb) => { const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, (b.y - a.y) * .8) / .22)); for (let i = 1; i < n; i++) if (hit(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, ga + (gb - ga) * i / n)) return i / n; return 0; };
  const u = leg(R.from, R.to, R.g0, R.g1); if (!u) return; const at = Math.max(.25, Math.min(.75, u)), x = R.from.x + dx * at, z = R.from.y * .8 + dz * at, g = R.g0 + (R.g1 - R.g0) * at; for (const d of [.2, .4, .65, .95]) for (const s of [1, -1]) { const M = { x: x - dz / l * d * s, y: (z + dx / l * d * s) / .8, u: at }; if (!hit(M.x, M.y, g) && !leg(R.from, M, R.g0, g) && !leg(M, R.to, g, R.g1)) { R.mid = M; return; } }
}
