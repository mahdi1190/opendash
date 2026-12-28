/* ============================================================
   UP ON THINGS. Space in front of a wall, a table, a cart, a
   boulder or a cottage takes you up on to it; there you walk
   about as on any ground, arms out where it is narrow. Space
   again leaps to the next thing, or down (a roll out of a long
   drop, a dive if there is water). Walking off a low edge just
   steps down. At a run a low thing is still simply vaulted.
   Which things, and where on them: all of them, read from their
   own shapes (V.footing, src/vale3d/84-tops.js). Friends see it:
   'up', 'across' and 'off' join the other leaps ('mv').
   ============================================================ */
const TOPS = Object.freeze({ low: .32, high: 5.2, reach: .7, reachRun: .95, gap: 2.7, gapRun: 3.9, rise: 1.9, fall: 14, stepUp: .24, stepOff: .62, pipe: 17, awn: 5.4 });
const _tops = { on: false, g: 0, thin: false, spd: 0, edge: 0, after: null, to: null, x: 0, y: 0 };
function _tpFoot(x, y) { const V = window.Vale3D; if (!V || !V.footing || _lpShut(x, y)) return null; try { return V.footing(x, y); } catch (e) { return null; } }
/** The way up on to what is ahead of (x, y): the nearest top within reach, a little inside its edge. */
function gardenTopPlan(x, y, ux, uz, thick, run) {
  if (gardenLayer() || !window.Vale3D || !Vale3D.footing) return null; const g0 = _lpH(x, y, 0); let best = null, cost = 9; const W = _tpWay(x, y, .7, ux, uz); if (W) return W; const far = run ? TOPS.reachRun : TOPS.reach;
  for (const a of [0, .25, -.25]) {
    const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uz * n, vz = ux * n + uz * c, at = d => _tpFoot(x + vx * d, y + vz * d / .8);
    for (let d = .15; d <= far; d += .1) {
      const F = at(d); if (!F) continue; const rise = F.h - g0; if (rise < TOPS.low) continue; if (rise > TOPS.high) break; let q = d, G = F; for (const e of [.3, .22, .14, .07]) { const I = at(d + e); if (I && Math.abs(I.h - F.h) < .3) { q = d + e; G = I; break; } }
      if (thick && !(at(d + .22) && at(d + .34))) break; const k = d + Math.abs(a) * 1.6; if (k < cost) { cost = k; best = { kind: 'up', x: x + vx * q, y: y + vz * q / .8, d: q, h: G.h - g0, ux: vx, uz: vz }; } break;
    } if (best && !a) break;
  }
  if (best && best.h > 1.3 && !_lpSquare(a => { const c = Math.cos(a), n = Math.sin(a); return _lpEdge(x, y, ux * c - uz * n, ux * n + uz * c, 1.5); })) return null;   // (up a wall only when you face it)
  return best;
}
/** A drainpipe within r of (x, y), in front of you when you say which way you look: the way up it (from its foot). */
function _tpWay(x, y, r, ux, uz) {
  const V = window.Vale3D; if (!V || !V.climbWays || gardenLayer()) return null; let L = []; try { L = V.climbWays(x, y * .8, r); } catch (e) { return null; } for (const p of L) { if (ux != null && -(ux * p.nx + uz * p.nz) < .85) continue; const base = { x: p.x + p.nx * .34, y: (p.z + p.nz * .34) / .8 }, g = _lpH(base.x, base.y, 0), h = p.top - g; if (h < 1 || h > TOPS.pipe || !_gwFree(base.x, base.y)) continue; return { kind: 'up', x: p.in[0], y: p.in[1] / .8, d: Math.hypot(p.in[0] - base.x, p.in[1] - base.y * .8), h, ux: -p.nx, uz: -p.nz, base, pipe: p }; } return null;
}
/** Seen from the street, not through the house: the lens comes round, no further than it must. */
function _tpFace(p) { const V = window.Vale3D; if (!V || !V.camTurn) return; if (V.camWhole) V.camWhole(p.q && p.q.id, 9); const d = Math.atan2(p.nx, p.nz) - V.stage.cam.yaw, a = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(a) > 1.05) { V.camTurn(a - Math.sign(a) * .75, 0); if (V.camGentle) V.camGentle(1.4); } }
/** Up it: to its foot first, then hand over hand. */
function _tpClimb(P) { const go = () => { if (!_tops.on && !_lp.r && Math.hypot(_gw.px - P.base.x, (_gw.py - P.base.y) * .8) < .9) { _gw.px = P.base.x; _gw.py = P.base.y; _tpFace(P.pipe); gardenLeapGo(P); } }; if (Math.hypot(_gw.px - P.base.x, (_gw.py - P.base.y) * .8) < .3) go(); else if (!gardenWalkToPoint(P.base, go, { radius: .2 })) go(); return true; }
/** The offers that go with it: up from the street, and down again from the roof. */
function gardenTopWayRows(px, py) { const P = _tpWay(px, py, 1.15); return P ? [{ key: 'top:pipe', act: 'move', words: 'Climb the drainpipe', icon: 'arrow-up', x: P.pipe.x, y: P.pipe.z / .8, src: 'pipe', run: () => _tpClimb(P) }] : []; }
/** From up here, looking along (ux, uz): the next thing to leap to, or the way down; `far` finds one from the middle of a wide roof. */
function _tpAhead(ux, uz, run, far) {
  const x0 = _gw.px, y0 = _gw.py, gap = far ? 7 : run ? TOPS.gapRun : TOPS.gap; let edge = 0, last = _tops.g, land = null;
  for (let d = .1; d <= gap + (edge ? 0 : 1.2); d += .1) {
    const x = x0 + ux * d, y = y0 + uz * d / .8; if (_lpShut(x, y)) break; const F = _tpFoot(x, y);
    if (!edge) { if (F && Math.abs(F.h - last) <= .3) { last = F.h; continue; } edge = d; }
    if (d - edge > gap) break;
    if (F && !far) { const r = F.h - _tops.g; if (r <= (_tops.awn ? TOPS.awn : TOPS.rise) && r >= -TOPS.fall && (r <= .7 || d < 1.4) && d > .3) { const I = _tpFoot(x + ux * .2, y + uz * .2 / .8), on = I && Math.abs(I.h - F.h) < .3; if (!(r < -1.6 && land)) return { kind: r > .9 ? 'up' : 'across', x: on ? x + ux * .2 : x, y: on ? y + uz * .2 / .8 : y, d: on ? d + .2 : d, h: r, ux, uz }; } }
    if (!land && !F && d > .25 && _tops.g - _lpH(x, y, 0) <= TOPS.fall) { if (_gwFree(x, y) && _lpRoom(x, y)) land = { kind: 'off', x, y, d, h: 0, ux, uz }; else if (_ghtWet(x, y) && !_ghtDeck6(x, y) && _ghtSwimFree(x, y) && _ghtSwimFree(x + ux * .6, y + uz * .6) && _lpOpen(x, y) && _lpOpen(x + ux * .3, y + uz * .3)) land = { kind: 'dive', x: x + ux * .3, y: y + uz * .3, d: d + .3, h: 0, ux, uz }; }
    if (land && (far || d - land.d > 1.3)) break;
  }
  return land || (edge ? null : { kind: 'across', x: x0 + ux * (run ? 1.9 : 1.1), y: y0 + uz * (run ? 1.9 : 1.1) / .8, d: run ? 1.9 : 1.1, h: 0, ux, uz });
}
/** Down from here, towards (ux, uz) as near as can be. */
function _tpDown(ux, uz) { let best = null, cost = 99; const a0 = Math.atan2(uz, ux); for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, P = _tpAhead(Math.cos(a), Math.sin(a), false, true); if (!P || P.kind !== 'off' && P.kind !== 'dive') continue; const k = P.d + Math.ceil(i / 2) * .3 + (P.kind === 'dive' ? 3 : 0); if (k < cost) { cost = k; best = P; } } return best; }
/** Space, when the tops have something to say: a plan, or null to leave it to the leaps. */
function gardenTopKey(ux, uz, run, going) {
  if (_tops.on) { const hop = { kind: 'hop', x: _gw.px, y: _gw.py, d: 0, h: 0, ux, uz }; if (!going) return hop; { let e = 0, h = _tops.g; const n = run ? 1.1 : .7; for (let d = .1; d <= n && !e; d += .1) { const F = _tpFoot(_gw.px + ux * d, _gw.py + uz * d / .8); if (!F || Math.abs(F.h - h) > .3) e = d; else h = F.h; } if (!e) return hop; }   /* (the edge is not near: a plain jump up here too) */
    for (const a of [0, .3, -.3]) { const c = Math.cos(a), n = Math.sin(a), P = _tpAhead(ux * c - uz * n, ux * n + uz * c, run); if (P) return P; } const D = _tpDown(ux, uz); return D && D.d < 1.6 && D.ux * ux + D.uz * uz > .7 ? D : hop; }
  if (!going) return null; const U = gardenTopPlan(_gw.px, _gw.py, ux, uz, going, run); if (!U) return null; const P = gardenLeapPlan(_gw.px, _gw.py, ux, uz, run, going);
  if (P.kind === 'hop') return U; if (run && (P.kind === 'vault' || P.kind === 'leap')) return null; return P.kind === 'vault' || P.kind === 'clamber' ? U : P.d < U.d ? null : U;
}
/** The leap is over: are you up on something now? */
function gardenTopLand(R) {
  const up = R.kind === 'up' || R.kind === 'across'; _tops.on = up; _tops.edge = 0; _tops.to = null; if (up) { const F = _tpFoot(R.to.x, R.to.y); _tops.g = F ? F.h : R.g1; _tops.thin = !!(F && F.thin); _tops.x = R.to.x; _tops.y = R.to.y; _tops.spd = 0; _tpFirst(); }
  if (up && _tops.on) { const F = _tpFoot(_gw.px, _gw.py); if (F && F.awn && R.kind !== 'hop') gardenAwnBounce(); }
  const go = _tops.after; if (go) { _tops.after = null; if (!up) setTimeout(go, 30); }
}
/** Cloth gives and throws you up again: once, where you land. Hold a way and press Space there, and it carries you as high as the eaves. */
function gardenAwnBounce() { const now = performance.now(); _tops.awn = true; if (now - (_tops.bounced || 0) < 1400) return; _tops.bounced = now; try { gardenSfx('swing'); } catch (e) { /* quiet */ } setTimeout(() => { if (_tops.on && !_lp.r) gardenLeapGo({ kind: 'across', x: _gw.px, y: _gw.py, d: 0, h: 0 }); }, 20); }
function _tpFirst() { try { if (typeof _gaFirst === 'function' && !_tops.told && GARDEN_ACTS['up-on']) { _tops.told = 1; _gaFirst({ id: 'up-on', row: GARDEN_ACTS['up-on'] }); } } catch (e) { /* no journal */ } }
/** Each frame up there: true while it has you. */
function gardenTopFrame(dt) {
  if (!_tops.on) return false; const W = GARDEN_WORLD, keys = _gw.keys; if (Math.hypot(_gw.px - _tops.x, _gw.py - _tops.y) > .7 || gardenLayer() || _gw.boat) { _tops.on = false; _tops.after = null; return false; }   // (taken somewhere else)
  const here = _tpFoot(_gw.px, _gw.py); if (!here) { const f = _gwNearestFreePt(_gw.px, _gw.py, 6); if (f) gardenLeapGo({ kind: 'off', x: f.x, y: f.y, d: 1, h: 0 }); else _tops.on = false; return true; }
  _tops.g = here.h; _tops.thin = here.thin; _tops.awn = !!here.awn; if (!_gw.keys.size) gardenGlideHint(); let dx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), dy = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0), ux = 0, uy = 0, want = 0; const busy = _gw.fishing && _gw.fishing.state !== 'idle' || typeof gartActBusy === 'function' && gartActBusy();
  if (busy) dx = dy = 0; if (dx || dy) { _tops.to = null; { const g = gardenKeyPx(); ux = g[0]; uy = g[1]; } if (typeof gartMoveSteer === 'function') [ux, uy] = gartMoveSteer(ux, uy, dt); const run = keys.has('shift') && !here.thin; _gw.gait = run ? 'r' : 'w'; want = (run ? GW_SPEED.run * .92 : GW_SPEED.walk) * (here.thin ? .62 : 1); if (here.roof > .25) { const l = Math.hypot(ux / W.cellW, uy / W.cellH * .8) || 1, up = (ux / W.cellW * here.gx + uy / W.cellH * .8 * here.gz) / l; want *= up > 0 ? 1 - Math.min(.5, up * .42) : run ? 1 + Math.min(.55, -up * .5) : 1; } }
  else if (_tops.to) { const ex = (_tops.to.x - _gw.px) * W.cellW, ey = (_tops.to.y - _gw.py) * W.cellH, l = Math.hypot(ex, ey); if (l < 3) { const t = _tops.to; _tops.to = null; if (typeof t.then === 'function') t.then(true); } else { ux = ex / l; uy = ey / l; want = Math.min(GW_SPEED.walk, l * 6 + 20); _gw.gait = 'w'; } }
  _tops.spd = want ? _tops.spd + Math.max(-GW_ACC * dt * 1.4, Math.min(GW_ACC * dt, want - _tops.spd)) : 0; _gw.moving = false; _gw.path = [];
  if (_tops.spd > 3) {
    const st = _tops.spd * dt, tall = TOPS.stepUp + (here.roof || 0) * st / 34; let done = false; for (const a of [0, .4, -.4, .8, -.8, 1.15, -1.15]) {
      const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uy * n, vy = ux * n + uy * c, k = st * (a ? c : 1), x = _gw.px + vx * k / W.cellW, y = _gw.py + vy * k / W.cellH, F = _tpFoot(x, y), q = here.thin ? .05 : .13, l = Math.hypot(vx / W.cellW, vy / W.cellH * .8) || 1, A = F && _tpFoot(x + vx / W.cellW / l * q, y + vy / W.cellH / l * q); if (!F || !A || F.h - _tops.g > tall || F.h - _tops.g < -tall * 1.3) continue;
      _gw.px = x; _gw.py = y; _tops.g = F.h; _tops.thin = F.thin; done = true; break;
    }
    _gw.moving = done; if (done) { _tops.edge = 0; if (Math.abs(ux) > .3) _gw.face = ux > 0 ? 1 : -1; } else { _tops.edge += dt; _tops.spd = 0; if (_tops.edge > .14) { const l = Math.hypot(ux * W.cellH, uy * W.cellH) || 1, P = _tpAhead(ux * W.cellH / l, uy * W.cellH / l, false); if (P && (P.kind === 'off' && _tops.g - _lpH(P.x, P.y, 0) < TOPS.stepOff || P.kind === 'across' && Math.abs(P.h) < (here.roof ? .95 : .45) && P.d < .9 || P.kind === 'up' && here.roof && P.h < 1.3 && P.d < .7)) gardenLeapGo(P); else if (_tops.to) { const t = _tops.to; _tops.to = null; gardenTopWalk(t, t.then, t.opts); } } }
  } else _tops.edge = 0;
  _tops.x = _gw.px; _tops.y = _gw.py; _lp.carry = _tops.spd; return true;
}
/** Told to walk somewhere while up here: along the top if it leads there, else down and then on. True when it is being seen to. */
function gardenTopWalk(pt, then, opts) {
  if (!_tops.on) return false; const F = _tpFoot(pt.x, pt.y), dx = pt.x - _gw.px, dy = pt.y - _gw.py, L = Math.hypot(dx, dy * .8) || .01;
  if (F && !_gwFree(pt.x, pt.y)) { let h = _tops.g, ok = true; for (let d = .1; d < L; d += .1) { const q = _tpFoot(_gw.px + dx * d / L, _gw.py + dy * d / L); if (!q || Math.abs(q.h - h) > .3) { ok = false; break; } h = q.h; } if (ok) { _tops.to = { x: pt.x, y: pt.y, then, opts }; _gwEnsureLoop(); return true; } }
  let P = _tpDown(dx / L, dy * .8 / L); if (!P) { const f = _gwNearestFreePt(_gw.px, _gw.py, 8); if (!f) return false; P = { kind: 'off', x: f.x, y: f.y, d: 1, h: 0 }; } _tops.after = () => { if (!_tops.on) gardenWalkToPoint(pt, then, opts); }; gardenLeapGo(P); return true;
}
/** The one prompt up here. */
function gardenTopRows() { return (typeof gardenRoofRunRows === 'function' ? gardenRoofRunRows() : []).concat([{ key: 'top:down', act: 'move', words: 'Get down', icon: 'arrow-down', x: _gw.px, y: _gw.py, src: 'top', run: () => { const h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180, P = _tpDown(Math.cos(h), Math.sin(h)); if (!P) return false; gardenLeapGo(P); return true; } }]).concat(_tpPipeDown()).concat(gardenGlideWay() ? [{ key: 'top:glide', act: 'move', words: 'Glide off', icon: 'umbrella', x: _gw.px, y: _gw.py, src: 'top', run: () => { const w = gardenGlideWay(); if (!w) return false; gardenGlideOpen(_gw.px, _gw.py, _tops.g + .15, w[0], w[1], 3.4); _lp.r.fly.vs = 2.2; return true; } }] : []); }
function _tpPipeDown() { const P = _tpWay(_gw.px, _gw.py, 3.2); if (!P || Math.abs(P.g || 0) > 90) return []; const F = _tpFoot(P.x, P.y); if (!F || Math.abs(F.h - _tops.g) > 1.6) return []; return [{ key: 'top:shin', act: 'move', words: 'Climb down the pipe', icon: 'arrow-down', x: P.pipe.x, y: P.pipe.z / .8, src: 'top', run: () => { const go = () => { if (_tops.on && !_lp.r && Math.hypot(_gw.px - P.x, (_gw.py - P.y) * .8) < 1.4 && (_tpFace(P.pipe), true)) gardenLeapGo({ kind: 'shin', x: P.base.x, y: P.base.y, d: P.d, h: 0 }); }; if (Math.hypot(_gw.px - P.x, (_gw.py - P.y) * .8) < .35) go(); else { _tops.to = { x: P.x, y: P.y, then: go }; _gwEnsureLoop(); setTimeout(() => { if (_tops.on && _tops.to && _tops.to.then === go) { _tops.to = null; go(); } }, 1600); } return true; } }]; }
/** The height your feet are at while a thing, or the way to or from one, has them; else null. */
const _tpAsk = { r: null, t: -1, g: 0, busy: false };
function gardenTopHeight() {
  const R = _lp.r; if (!R || !(_tops.on || R.kind === 'up' || R.fly || R.sled || R.after)) return _tops.on ? _tops.g : null; if (R.free) return R.b.g; if (_tpAsk.busy) return null; if (!R.fly && !R.sled && _tpAsk.r === R && _tpAsk.t === R.t) return _tpAsk.g;
  _tpAsk.busy = true; try { _tpAsk.g = gardenLeapBody(R, R.t).g; _tpAsk.r = R; _tpAsk.t = R.t; } finally { _tpAsk.busy = false; } return _tpAsk.g;   // (the body asks the ground, and the ground asks here how high you are: asked from inside, the ground alone answers. Without that it went round until the stack was full, a quarter of a second in every picture of a climb)
}
/** A friend's feet: the height of the thing they stand on, or null. */
function gardenTopFriend(A) { if (!A.top || A.leap6) return null; const F = _tpFoot(A.x, A.y); return F ? F.h : null; }
/* in a leap with a set way your friends have the leap itself ('mv'): no walk on top of it. A plain jump is steered, so its steps go out as ever */
if (typeof gardenLiveWalked === 'function') { const _tpsWalked0 = gardenLiveWalked; gardenLiveWalked = function (pt) { if (_lp.r && !_lp.r.free) return; return _tpsWalked0(pt); }; }   // eslint-disable-line no-func-assign
