/* ============================================================
   THE NET. Whatever is wrong with a wall, a roof or the ground must not cost anybody anything: whoever is inside something solid, or came down into
   a hole there is no way out of, is put softly back on the nearest spot they stood on before, within about a second. No word is said; the place is
   written in the play log ('hole'), so that it gets mended.
   Looked at only after something else than walking brought you where you are (a jump, a fall, a climb, a step down too high to go back up, a ride):
   from there your own feet are tried outwards, a little at each picture, till they come to ground that hangs together with the gate, to water, a
   ladder or a door. So wherever you walked in, however narrow, a cave, a passage, a pen, it never does anything, nor while you climb, swim, glide,
   ride or are in a room. Everybody's own game does it for them, and tells it as a leap ('mv'), so friends see the same.
     gardenNetFrame(dt)   after each picture (src/vale3d/95-playlog.js)
   ============================================================ */
const NET = Object.freeze({ wait: .9, block: 1.2, tries: 3, step: .15, most: 5000, ms: 1, far: 14, goal: 2, trail: 30 });
const _net = { armed: true, job: null, hole: null, t: 0, in: 0, inT: 0, was: false, px: null, py: 0, g: 0, trail: [], fired: null };
/** Are you out of doors on your own two feet (or in the air by your own doing)? */
function _netMine() {
  return GARDEN_MAP6 && _gw.on && _gw.px < GARDEN_WORLD.roomX - 1 && gardenFeetOn() && !gardenLayer() && !gardenLayerBlend() && !(_ght.swim || _ght.lv || _ght.climb) && !_gw.boat && !_m6.ride && !_ride.on && !gardenFloorOn() && !gartActSeatHeld() && !(typeof _wd !== 'undefined' && _wd.talk);
}
/** Inside a shape that is only a skin: what is seen all round is seen from behind. */
const _netSkin = (x, y, h) => { const W = _clW(); let n = 0, m = 0; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = W.ray(x, h + .6, y * .8, Math.cos(a), 0, Math.sin(a), 5); if (q) q.in ? n++ : m++; } return n > 2 && n > m; };
/** Room round you as on a street: a slit between two walls has none. */
const _netRoom = (x, y) => { let n = 0; for (let i = 0; i < 8; i++) if (gardenFeetFree(x + Math.cos(i * Math.PI / 4) * .5, y + Math.sin(i * Math.PI / 4) * .5 / .8, -.03)) n++; return n > 6; };
/** From (x0, y0), feet at g0, as your own feet go: { open: by what } as soon as that leads somewhere, else { hollow (inside a skin), small (no room to turn round), ways (there is a jump or a climb out) } of the place. */
function* _netLook(x0, y0, g0, top) {
  while (!gardenReachReady(1)) yield; const S = NET.step, W = GARDEN_WORLD, hollow = _netSkin(x0, y0, g0), L = [[x0, y0, g0]]; let small = false;
  if (top) { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; if (!_clW().ray(x0, g0 + .55, y0 * .8, Math.cos(a), 0, Math.sin(a), 1.5)) return { open: 'side' }; } }   /* (on a roof or a wall top: an open side is a way off it) */
  else {
    const seen = new Set([0]), on = new Set([0]), B = [[[0, 0, g0]]], links = _m6Data().links, doors = _gw.doors || []; let n = 0, c = 0, far = 0; for (;;) {
      while (far >= 0 && !(B[far] && B[far].length)) far--; if (far < 0) break; const [i, j, h] = B[far].pop(), x = x0 + i * S, y = y0 + j * S / .8; if (++n > NET.most) return { open: 'wide' }; if (n % 40 === 0 && L.length < 6) L.push([x, y, h]);
      if (far * S >= NET.goal) { const cx = Math.floor(x), cy = Math.floor(y); if (gardenReachableFromArrival(cx, cy) && _gwFree0(x, y)) { const p = _gwCellPoint({ x: cx, y: cy }); if (Math.hypot(p.x - x, (p.y - y) * .8) < .35 && _netRoom(x, y) && !_netSkin(x, y, h)) return { open: 'way' }; } }
      if (links.some(l => [l.a, l.b].some(e => !e.layer && Math.hypot(e.x - x, (e.y - y) * .8) < .6)) || doors.some(d => Math.hypot(d.x - x, (d.y - y) * .8) < .5)) return { open: 'door' };
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        const I = i + a, J = j + b, k = I * 65536 + J; if (seen.has(k)) continue; const X = x0 + I * S, Y = y0 + J * S / .8; if (X < 1 || Y < 1 || X > W.cols - 1 || Y > W.rows - 1) { seen.add(k); continue; } if (++c % 12 === 0) yield;
        if (!gardenFeetFree(X, Y, -.03)) { seen.add(k); if (_ghtWet(X, Y) && !_ghtDeck6(X, Y) && _ghtSwimFree(X, Y)) return { open: 'water' }; continue; } const q = _wfFloor(X, Y); if (q - h > WF.step) continue; seen.add(k); on.add(k); const d = Math.round(Math.hypot(I, J)); (B[d] || (B[d] = [])).push([I, J, q]); if (d > far) far = d;
      }
    }
    let w = 0; for (const k of on) { let all = true; for (let a = -1; a < 2 && all; a++) for (let b = -1; b < 2; b++) if (!on.has(k + a * 65536 + b)) { all = false; break; } if (all) w++; } small = w * S * S < .8;
  }
  if (top || !hollow && !small) for (const [x, y, h] of L) for (let i = 0; i < 16; i++) {   /* (shut in: can it be jumped or climbed out of?) */
    yield; const a = i * Math.PI / 8, u = Math.cos(a), v = Math.sin(a); if (top) { const P = _tpAhead(u, v, false); if (P && P.kind !== 'across' && _lpClear(P, x, y)) return { hollow, ways: true }; } else { const P = gardenLeapPlan(x, y, u, v, true, true); if (P.kind !== 'hop' || P.d > .3) return { hollow, ways: true }; }
    const q = _clAhead(x, y, h, u, v, 1.2); if (q && !hollow && _clWay(q, h)) return { hollow, ways: true };
  }
  return { hollow, small, ways: false };
}
/** Where to: the nearest of the spots you stood on, as it is now; else the nearest ground that can be walked to from the gate. Not where it put you a moment ago. */
function _netTo(x, y) {
  const F = _net.fired, now = performance.now(), again = F && now - F.at < 9000, no = (u, w) => again && Math.hypot(u - F.x, (w - F.y) * .8) < 1, far = (u, w) => Math.hypot(u - x, (w - y) * .8); let best = null, bd = NET.far;
  if (!again || F.n < 2) for (const q of _net.trail) { const d = far(q.x, q.y); if (d >= bd || d < .3 || no(q.x, q.y) || again && q.top) continue; if (q.top) { const T = _tpAt(q.x, q.y, q.h, .3); if (!T) continue; } else if (!_gwFree(q.x, q.y) || Math.abs(_lpH(q.x, q.y, 0) - q.h) > .5 || _netSkin(q.x, q.y, q.h)) continue; bd = d; best = q; } if (best) return best;
  for (let r = .5; r < 24; r += .5) for (let i = 0, n = Math.ceil(r * 8); i < n; i++) { const a = i / n * 2 * Math.PI, u = x + Math.cos(a) * r, w = y + Math.sin(a) * r / .8, cx = Math.floor(u), cy = Math.floor(w); if (no(u, w) || !gardenReachableFromArrival(cx, cy)) continue; const p = _gwCellPoint({ x: cx, y: cy }); if (no(p.x, p.y) || far(p.x, p.y) < .3 || !_gwFree0(p.x, p.y) || !_gwFree(p.x, p.y)) continue; const h = _lpH(p.x, p.y, 0); if (!_netSkin(p.x, p.y, h) && !_lpHits(p.x, p.y, h, 0)) return { x: p.x, y: p.y, h }; } return null;
}
function _netOut(why, g) {
  const N = _net, from = { x: _gw.px, y: _gw.py }, S = _netTo(from.x, from.y); N.hole = N.job = null; N.t = N.in = 0; N.armed = true; if (!S) return false; const d = Math.hypot(S.x - from.x, (S.y - from.y) * .8), kind = S.top ? 'across' : 'off';
  gardenPlayNote('hole', { why, g: _plogR(g), tx: _plogR(S.x), ty: _plogR(S.y), th: _plogR(S.h) }); { const now = performance.now(), F = N.fired; N.fired = { x: S.x, y: S.y, at: now, n: F && now - F.at < 9000 ? F.n + 1 : 1 }; } _gw.path = []; _gw.then = null; _gw.hold = null; _wf.out = null; _tops.on = false; _tops.to = _tops.after = null;
  const R = _lpRide(kind, from, S, 0, 0, false); R.g0 = g; R.g1 = S.h; R.T = Math.min(1.1, .3 + d * .1 + Math.abs(S.h - g) * .06); R.net = true; _lp.r = R; _gwEnsureLoop();
  try { gardenLiveFx('mv', kind, { x: Math.floor(from.x), y: Math.floor(from.y), pc: [Math.round(S.x * 10), Math.round(S.y * 10), 0], ..._lpTell(S.h) }); } catch (e) { /* alone */ } return true;
}
/** A little more of the look round. */
function _netTry() {
  const N = _net; if (!N.job) return; const t0 = performance.now(); let q; do q = N.job.it.next(); while (!q.done && performance.now() - t0 < NET.ms); if (q.done) { const J = N.job; N.job = null; if (q.value.open) { N.hole = null; N.t = 0; } else N.hole = { x: J.x, y: J.y, g: J.g, r: 3, tries: N.hole ? N.hole.tries : 0, block: 0, top: J.top, hollow: q.value.hollow, small: q.value.small, ways: q.value.ways }; }
}
function gardenNetFrame(dt) {
  const N = _net; dt = Math.min(dt, .1); if (!_netMine()) { N.armed = true; N.hole = N.job = null; N.t = N.in = 0; N.px = null; return; }
  const R = _lp.r, x = _gw.px, y = _gw.py, near = o => Math.hypot(x - o.x, (y - o.y) * .8) < 1.2 && Math.abs(N.g - o.g) < .3;
  if (R && !R.free) { if (N.hole && !N.was) N.hole.tries++; N.was = true; N.air = 0; N.armed = true; N.in = 0; N.px = null; if (!R.cl) N.job = null; else { if (!R.cl.net9 && !N.hole && !N.job && Vale3D.solid.ready(x, y * .8, 7)) { R.cl.net9 = true; const g = _lpH(x, y, 0); N.job = { it: _netLook(x, y, g, false), x, y, g }; } _netTry(); } if (R.cl && N.hole && N.hole.hollow && (N.t += dt) > NET.wait * 1.5) _netOut('hollow', R.cl.h[1] - .5); return; }   /* (a wall, the umbrella, a sled or a leap has you: only on the inner side of a skin nobody climbs) */ N.was = false;
  if (!R) {
    const top = _tops.on, g = top ? _tops.g : _lpH(x, y, 0), d = N.px == null ? 0 : Math.hypot(x - N.px, (y - N.py) * .8); if (N.px != null && (d > 1.2 || N.g - g > WF.step)) N.armed = true; N.g = g; if (N.air) { N.air = 0; if (!(N.hole && near(N.hole) || N.job && near(N.job))) { N.armed = true; } } if (N.hole && !near(N.hole) && N.hole.r < Math.hypot(x - N.hole.x, (y - N.hole.y) * .8)) { N.hole = null; N.armed = true; }
    if (N.armed && Vale3D.solid.ready(x, y * .8, 7)) { N.armed = false; N.job = { it: _netLook(x, y, g, top), x, y, g, top }; }
    if ((N.inT -= dt) < 0) { N.inT = .25; const bad = !top && !_gwFree(x, y, -.06); N.in = bad ? N.in + .25 : 0; if (N.in >= 1) { _netOut('inside', g); return; } }
    if (N.hole) { const kv = gardenKeyVec(); N.hole.block = kv && d < dt * .25 ? N.hole.block + dt : Math.max(0, N.hole.block - dt); }
    else if (!N.armed && !N.job && !N.in) { const T = N.trail, q = T[T.length - 1]; if (!q || Math.hypot(x - q.x, (y - q.y) * .8) > .4) { T.push({ x, y, h: g, top }); if (T.length > NET.trail) T.shift(); } }
    N.px = x; N.py = y;
  } else { N.air = 1; N.px = null; }
  _netTry();
  if (!N.hole && !N.job && !N.armed) { N.t = 0; return; } N.t += dt; const H = N.hole; if (!H) return;
  const hard = !H.ways; if (hard && N.t > NET.wait || H.block > NET.block || H.tries >= NET.tries && !R) _netOut(H.hollow ? 'hollow' : H.small ? 'slit' : 'shut', R ? R.b.g : N.g);
}
