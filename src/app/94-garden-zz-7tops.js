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
const TOPS = Object.freeze({ low: .32, high: 5.2, reach: 1.15, gap: 2.7, gapRun: 3.9, rise: 1.9, fall: 14, stepUp: .24, stepOff: .62 });
const _tops = { on: false, g: 0, thin: false, spd: 0, edge: 0, after: null, to: null, x: 0, y: 0 };
function _tpFoot(x, y) { const V = window.Vale3D; if (!V || !V.footing || _lpShut(x, y)) return null; try { return V.footing(x, y); } catch (e) { return null; } }
/** The way up on to what is ahead of (x, y): the nearest top within reach, a little inside its edge. */
function gardenTopPlan(x, y, ux, uz, thick) {
  if (gardenLayer() || !window.Vale3D || !Vale3D.footing) return null; const g0 = _lpH(x, y, 0); let best = null, cost = 9;
  for (const a of [0, .25, -.25, .5, -.5]) {
    const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uz * n, vz = ux * n + uz * c, at = d => _tpFoot(x + vx * d, y + vz * d / .8);
    for (let d = .15; d <= TOPS.reach; d += .1) {
      const F = at(d); if (!F) continue; const rise = F.h - g0; if (rise < TOPS.low) continue; if (rise > TOPS.high) break; let q = d, G = F; for (const e of [.3, .22, .14, .07]) { const I = at(d + e); if (I && Math.abs(I.h - F.h) < .3) { q = d + e; G = I; break; } }
      if (thick && !(at(d + .22) && at(d + .34))) break; const k = d + Math.abs(a) * 1.6; if (k < cost) { cost = k; best = { kind: 'up', x: x + vx * q, y: y + vz * q / .8, d: q, h: G.h - g0, ux: vx, uz: vz }; } break;
    } if (best && !a) break;
  } return best;
}
/** From up here, looking along (ux, uz): the next thing to leap to, or the way down; `far` finds one from the middle of a wide roof. */
function _tpAhead(ux, uz, run, far) {
  const x0 = _gw.px, y0 = _gw.py, gap = far ? 7 : run ? TOPS.gapRun : TOPS.gap; let edge = 0, last = _tops.g, land = null;
  for (let d = .1; d <= gap + (edge ? 0 : 1.2); d += .1) {
    const x = x0 + ux * d, y = y0 + uz * d / .8; if (_lpShut(x, y)) break; const F = _tpFoot(x, y);
    if (!edge) { if (F && Math.abs(F.h - last) <= .3) { last = F.h; continue; } edge = d; }
    if (d - edge > gap) break;
    if (F && !far) { const r = F.h - _tops.g; if (r <= TOPS.rise && r >= -TOPS.fall && (r <= .7 || d < 1.4) && d > .3) { const I = _tpFoot(x + ux * .2, y + uz * .2 / .8), on = I && Math.abs(I.h - F.h) < .3; if (!(r < -1.6 && land)) return { kind: r > .9 ? 'up' : 'across', x: on ? x + ux * .2 : x, y: on ? y + uz * .2 / .8 : y, d: on ? d + .2 : d, h: r, ux, uz }; } }
    if (!land && !F && d > .25 && _tops.g - _lpH(x, y, 0) <= TOPS.fall) { if (_gwFree(x, y) && _lpRoom(x, y)) land = { kind: 'off', x, y, d, h: 0, ux, uz }; else if (_ghtWet(x, y) && !_ghtDeck6(x, y) && _ghtSwimFree(x, y) && _ghtSwimFree(x + ux * .6, y + uz * .6)) land = { kind: 'dive', x: x + ux * .3, y: y + uz * .3, d: d + .3, h: 0, ux, uz }; }
    if (land && (far || d - land.d > 1.3)) break;
  }
  return land || (edge ? null : { kind: 'across', x: x0 + ux * (run ? 1.9 : 1.1), y: y0 + uz * (run ? 1.9 : 1.1) / .8, d: run ? 1.9 : 1.1, h: 0, ux, uz });
}
/** Down from here, towards (ux, uz) as near as can be. */
function _tpDown(ux, uz) { let best = null, cost = 99; const a0 = Math.atan2(uz, ux); for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, P = _tpAhead(Math.cos(a), Math.sin(a), false, true); if (!P || P.kind !== 'off' && P.kind !== 'dive') continue; const k = P.d + Math.ceil(i / 2) * .3 + (P.kind === 'dive' ? 3 : 0); if (k < cost) { cost = k; best = P; } } return best; }
/** Space, when the tops have something to say: a plan, or null to leave it to the leaps. */
function gardenTopKey(ux, uz, run, going) {
  if (_tops.on) { for (const a of [0, .3, -.3, .6, -.6]) { const c = Math.cos(a), n = Math.sin(a), P = _tpAhead(ux * c - uz * n, ux * n + uz * c, run); if (P) return P; } const D = _tpDown(ux, uz); return D && D.d < 1.6 && D.ux * ux + D.uz * uz > 0 ? D : { kind: 'across', x: _gw.px, y: _gw.py, d: 0, h: 0, ux, uz }; }
  const U = gardenTopPlan(_gw.px, _gw.py, ux, uz, going); if (!U) return null; const P = gardenLeapPlan(_gw.px, _gw.py, ux, uz, run, going);
  if (P.kind === 'hop') return U; if (run && (P.kind === 'vault' || P.kind === 'leap')) return null; return P.kind === 'vault' || P.kind === 'clamber' ? U : P.d < U.d ? null : U;
}
/** The leap is over: are you up on something now? */
function gardenTopLand(R) {
  const up = R.kind === 'up' || R.kind === 'across'; _tops.on = up; _tops.edge = 0; _tops.to = null; if (up) { const F = _tpFoot(R.to.x, R.to.y); _tops.g = F ? F.h : R.g1; _tops.thin = !!(F && F.thin); _tops.x = R.to.x; _tops.y = R.to.y; _tops.spd = 0; _tpFirst(); }
  const go = _tops.after; if (go) { _tops.after = null; if (!up) setTimeout(go, 30); }
}
function _tpFirst() { try { if (typeof _gaFirst === 'function' && !_tops.told && GARDEN_ACTS['up-on']) { _tops.told = 1; _gaFirst({ id: 'up-on', row: GARDEN_ACTS['up-on'] }); } } catch (e) { /* no journal */ } }
/** Each frame up there: true while it has you. */
function gardenTopFrame(dt) {
  if (!_tops.on) return false; const W = GARDEN_WORLD, keys = _gw.keys; if (Math.hypot(_gw.px - _tops.x, _gw.py - _tops.y) > .7 || gardenLayer() || _gw.boat) { _tops.on = false; _tops.after = null; return false; }   // (taken somewhere else)
  const here = _tpFoot(_gw.px, _gw.py); if (!here) { const f = _gwNearestFreePt(_gw.px, _gw.py, 6); if (f) gardenLeapGo({ kind: 'off', x: f.x, y: f.y, d: 1, h: 0 }); else _tops.on = false; return true; }
  _tops.g = here.h; _tops.thin = here.thin; if (!_gw.keys.size) gardenGlideHint(); let dx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), dy = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0), ux = 0, uy = 0, want = 0; const busy = _gw.fishing && _gw.fishing.state !== 'idle' || typeof gartActBusy === 'function' && gartActBusy();
  if (busy) dx = dy = 0; if (dx || dy) { _tops.to = null; const l = Math.hypot(dx * W.cellW, dy * W.cellH); ux = dx * W.cellW / l; uy = dy * W.cellH / l; if (typeof gartMoveSteer === 'function') [ux, uy] = gartMoveSteer(ux, uy, dt); const run = keys.has('shift') && !here.thin; _gw.gait = run ? 'r' : 'w'; want = (run ? GW_SPEED.run * .92 : GW_SPEED.walk) * (here.thin ? .62 : 1); }
  else if (_tops.to) { const ex = (_tops.to.x - _gw.px) * W.cellW, ey = (_tops.to.y - _gw.py) * W.cellH, l = Math.hypot(ex, ey); if (l < 3) { const t = _tops.to; _tops.to = null; if (typeof t.then === 'function') t.then(true); } else { ux = ex / l; uy = ey / l; want = Math.min(GW_SPEED.walk, l * 6 + 20); _gw.gait = 'w'; } }
  _tops.spd = want ? _tops.spd + Math.max(-GW_ACC * dt * 1.4, Math.min(GW_ACC * dt, want - _tops.spd)) : 0; _gw.moving = false; _gw.path = [];
  if (_tops.spd > 3) {
    const st = _tops.spd * dt; let done = false; for (const a of [0, .4, -.4, .8, -.8, 1.15, -1.15]) {
      const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uy * n, vy = ux * n + uy * c, k = st * (a ? c : 1), x = _gw.px + vx * k / W.cellW, y = _gw.py + vy * k / W.cellH, F = _tpFoot(x, y), q = here.thin ? .05 : .13, l = Math.hypot(vx / W.cellW, vy / W.cellH * .8) || 1, A = F && _tpFoot(x + vx / W.cellW / l * q, y + vy / W.cellH / l * q); if (!F || !A || F.h - _tops.g > TOPS.stepUp || F.h - _tops.g < -TOPS.stepUp * 1.3) continue;
      _gw.px = x; _gw.py = y; _tops.g = F.h; _tops.thin = F.thin; done = true; break;
    }
    _gw.moving = done; if (done) { _tops.edge = 0; if (Math.abs(ux) > .3) _gw.face = ux > 0 ? 1 : -1; } else { _tops.edge += dt; _tops.spd = 0; if (_tops.edge > .14) { const l = Math.hypot(ux * W.cellH, uy * W.cellH) || 1, P = _tpAhead(ux * W.cellH / l, uy * W.cellH / l, false); if (P && (P.kind === 'off' && _tops.g - _lpH(P.x, P.y, 0) < TOPS.stepOff || P.kind === 'across' && Math.abs(P.h) < .45 && P.d < .7)) gardenLeapGo(P); else if (_tops.to) { const t = _tops.to; _tops.to = null; gardenTopWalk(t, t.then, t.opts); } } }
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
function gardenTopRows() { return [{ key: 'top:down', act: 'move', words: 'Get down', icon: 'arrow-down', x: _gw.px, y: _gw.py, src: 'top', run: () => { const h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180, P = _tpDown(Math.cos(h), Math.sin(h)); if (!P) return false; gardenLeapGo(P); return true; } }].concat(gardenGlideWay() ? [{ key: 'top:glide', act: 'move', words: 'Glide off', icon: 'umbrella', x: _gw.px, y: _gw.py, src: 'top', run: () => { const w = gardenGlideWay(); if (!w) return false; gardenGlideOpen(_gw.px, _gw.py, _tops.g + .15, w[0], w[1], 3.4); _lp.r.fly.vs = 2.2; return true; } }] : []); }
/** The height your feet are at while a thing, or the way to or from one, has them; else null. */
function gardenTopHeight() { if (_lp.r && (_tops.on || _lp.r.kind === 'up' || _lp.r.fly || _lp.r.sled || _lp.r.after)) return gardenLeapBody(_lp.r, _lp.r.t).g; return _tops.on ? _tops.g : null; }
/** A friend's feet: the height of the thing they stand on, or null. */
function gardenTopFriend(A) { if (!A.top || A.leap6) return null; const F = _tpFoot(A.x, A.y); return F ? F.h : null; }
/* in the air your friends have the leap itself ('mv'): no walk on top of it */
if (typeof gardenLiveWalked === 'function') { const _tpsWalked0 = gardenLiveWalked; gardenLiveWalked = function (pt) { if (_lp.r) return; return _tpsWalked0(pt); }; }   // eslint-disable-line no-func-assign
