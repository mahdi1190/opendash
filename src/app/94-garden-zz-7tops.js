/* ============================================================
   UP ON THINGS. A low thing you walk into is hopped on to, a high
   one is climbed (94-garden-zz-7climb.js); up there you walk about
   as on any ground, arms out where it is narrow. Space leaps to the
   next thing, or down (a roll out of a long drop, a dive if there is
   water). Walking off a low edge just steps down, off a high one
   you turn round and hang from it; at a run you leap.
   Which things, and where on them: all of them, read from their
   own shapes (V.footing, src/vale3d/84-tops.js). Friends see it:
   'up', 'across' and 'off' join the other leaps ('mv').
   ============================================================ */
const TOPS = Object.freeze({ low: .32, high: 1.25, reach: 1.15, gap: 2.7, gapRun: 3.9, rise: 1.25, fall: 14, stepUp: .24, stepOff: .62, stepDown: 1.6, awn: 5.4 });
const _tops = { on: false, g: 0, thin: false, spd: 0, edge: 0, after: null, to: null, x: 0, y: 0 };
function _tpFoot(x, y) { const V = window.Vale3D; if (!V || !V.footing || _lpShut(x, y)) return null; try { return V.footing(x, y); } catch (e) { return null; } }
/** The same for feet at height g: what bears them there, though something else hangs over it (a gallery under the eaves), and what V.footing leaves out (the head of a tree, a boulder). */
function _tpAt(x, y, g, tol) { const F = _tpFoot(x, y); tol = tol || .55; if (F && Math.abs(F.h - g) <= tol) return F; const W = window.Vale3D && Vale3D.wall; if (!W || _lpShut(x, y)) return F && F.h < g ? F : null; const U = W.under(x, y, g + tol, tol + .9); return U && Math.abs(U.h - g) <= tol + .1 ? U : F && F.h < g ? F : null; }
/** Does something drawn stand between the chest over (x0, y0) and the one over (x1, y1), feet at g and h? A chimney, a parapet, a gable: nobody goes through its side, on foot, in a leap or under the umbrella. (From inside of it you may come out; boughs and cloth give way.) */
function _tpWall(x0, y0, g, x1, y1, h, more) {
  const W = _clW(); if (!W) return false; const dx = x1 - x0, dy = h - g, dz = (y1 - y0) * .8, l = Math.hypot(dx, dy, dz); if (l < .002) return false; const q = W.ray(x0, g + .7, y0 * .8, dx / l, dy / l, dz / l, l + (more || 0), it => it.kind === 'tree' || !!(Vale3D.soft && Vale3D.soft(it))); return !!q && !q.back && !!q.it;
}
/** Up on to what is ahead of (x, y), when it is low enough to hop: the nearest top within reach, a little inside its edge. */
function gardenTopPlan(x, y, ux, uz, thick) {
  if (gardenLayer() || !window.Vale3D || !Vale3D.footing) return null; const g0 = _lpH(x, y, 0); let best = null, cost = 9;
  for (const a of [0, .25, -.25, .5, -.5]) {
    const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uz * n, vz = ux * n + uz * c, at = d => _tpFoot(x + vx * d, y + vz * d / .8);
    for (let d = .15; d <= TOPS.reach; d += .1) {
      const F = at(d); if (!F) continue; const rise = F.h - g0; if (rise < TOPS.low) continue; if (rise > TOPS.high) break; let q = d, G = F; for (const e of [.3, .22, .14, .07]) { const I = at(d + e); if (I && Math.abs(I.h - F.h) < .3) { q = d + e; G = I; break; } }
      if (thick && !(at(d + .22) && at(d + .34))) break; const k = d + Math.abs(a) * 1.6; if (k < cost && _lpClear({ kind: 'up', x: x + vx * q, y: y + vz * q / .8, d: q, h: G.h - g0 }, x, y)) { cost = k; best = { kind: 'up', x: x + vx * q, y: y + vz * q / .8, d: q, h: G.h - g0, ux: vx, uz: vz }; } break;
    } if (best && !a) break;
  } return best;
}
/** From up here, looking along (ux, uz): the next thing to leap to, or the way down; `far` finds one from the middle of a wide roof. */
function _tpAhead(ux, uz, run, far) {
  const x0 = _gw.px, y0 = _gw.py, gap = far ? 7 : run ? TOPS.gapRun : TOPS.gap, W = window.Vale3D && Vale3D.wall, wall = [.75, 1.6].map(h => W && !_tops.awn ? W.ray(x0, _tops.g + h, y0 * .8, ux, 0, uz, gap + 1.2) : null), most = wall[0] && wall[1] ? Math.max(wall[0].d, wall[1].d - .6) : 99; let edge = 0, last = _tops.g, land = null;
  for (let d = .1; d <= gap + (edge ? 0 : 1.2); d += .1) {
    const x = x0 + ux * d, y = y0 + uz * d / .8; if (_lpShut(x, y)) break; const z9 = _tops.g + (_tops.awn ? TOPS.awn : TOPS.rise) - .35, F = _lpBear(x, y, z9);
    if (F && (F.bad || F.slide)) { if (!edge) edge = d; if (d - edge > gap || d > most) break; continue; }   /* (nothing to stand on, but no way down through it either) */
    if (!edge) { if (F && Math.abs(F.h - last) <= .3) { last = F.h; continue; } edge = d; }
    if (d - edge > gap || d > most) break;   /* (never through a trunk or a wall) */
    if (F && !far) { const r = F.h - _tops.g; if (r <= (_tops.awn ? TOPS.awn : TOPS.rise) && r >= -TOPS.fall && (r <= .7 || d < 1.4) && d > .3) { const I = _lpBear(x + ux * .2, y + uz * .2 / .8, z9), on = I && !I.bad && !I.slide && Math.abs(I.h - F.h) < .3; if (!(r < -1.6 && land)) return { kind: 'across', x: on ? x + ux * .2 : x, y: on ? y + uz * .2 / .8 : y, d: on ? d + .2 : d, h: r, ux, uz }; } }
    if (!land && !F && d > .25 && _tops.g - _lpH(x, y, 0) <= TOPS.fall) { if (_gwFree(x, y) && _lpRoom(x, y)) land = { kind: 'off', x, y, d, h: 0, ux, uz }; else if (_ghtWet(x, y) && !_ghtDeck6(x, y) && _ghtSwimFree(x, y) && _ghtSwimFree(x + ux * .6, y + uz * .6) && _lpOpen(x, y) && _lpOpen(x + ux * .3, y + uz * .3)) land = { kind: 'dive', x: x + ux * .3, y: y + uz * .3, d: d + .3, h: 0, ux, uz }; }
    if (land && (far || d - land.d > 1.3)) break;
  }
  return land || (edge ? null : { kind: 'across', x: x0 + ux * (run ? 1.9 : 1.1), y: y0 + uz * (run ? 1.9 : 1.1) / .8, d: run ? 1.9 : 1.1, h: 0, ux, uz });
}
/** Down from here, towards (ux, uz) as near as can be. */
function _tpDown(ux, uz) { let best = null, cost = 99; const a0 = Math.atan2(uz, ux); for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, P = _tpAhead(Math.cos(a), Math.sin(a), false, true); if (!P || P.kind !== 'off' && P.kind !== 'dive') continue; const k = P.d + Math.ceil(i / 2) * .3 + (P.kind === 'dive' ? 3 : 0); if (k < cost) { cost = k; best = P; } } return best; }
/** Space, when the tops have something to say: a plan, or null to leave it to the leaps. */
function gardenTopKey(ux, uz, run, going) {
  if (_tops.on) { const hop = { kind: 'hop', x: _gw.px, y: _gw.py, d: 0, h: 0, ux, uz }; if (!going) return hop; { let e = 0, h = _tops.g; const n = run ? 1.1 : .7; for (let d = .1; d <= n && !e; d += .1) { const F = _tpAt(_gw.px + ux * d, _gw.py + uz * d / .8, h); if (!F || Math.abs(F.h - h) > .3) e = d; else h = F.h; } if (!e) return hop; }   /* (the edge is not near: a plain jump up here too) */
    for (const a of [0, .3, -.3]) { const c = Math.cos(a), n = Math.sin(a), P = _tpAhead(ux * c - uz * n, ux * n + uz * c, run); if (P && _lpClear(P, _gw.px, _gw.py)) return P; } const D = _tpDown(ux, uz); return D && D.d < 1.6 && D.ux * ux + D.uz * uz > .7 ? D : hop; }
  if (!going) return null; const U = gardenTopPlan(_gw.px, _gw.py, ux, uz, going); if (!U) return null; const P = gardenLeapPlan(_gw.px, _gw.py, ux, uz, run, going); return P.kind === 'hop' ? P.h ? P : U : run && P.kind === 'leap' || P.d < U.d ? null : U;
}
/** The leap is over: are you up on something now? */
function gardenTopLand(R) {
  const up = R.kind === 'up' || R.kind === 'across'; _tops.on = up; _tops.edge = 0; _tops.to = null; if (up) { const F = _tpAt(R.to.x, R.to.y, R.g1); _tops.g = F ? F.h : R.g1; _tops.thin = !!(F && F.thin); _tops.x = R.to.x; _tops.y = R.to.y; _tops.spd = 0; _tpFirst(); }
  if (up && _tops.on) { const F = _tpAt(_gw.px, _gw.py, _tops.g); if (F && F.awn && R.kind !== 'hop') gardenAwnBounce(); }
  const go = _tops.after; if (go) { _tops.after = null; if (!up) setTimeout(go, 30); }
}
/** Cloth gives and throws you up again: once, where you land. Hold a way and press Space there, and it carries you as high as the eaves. */
function gardenAwnBounce() { const now = performance.now(); _tops.awn = true; if (now - (_tops.bounced || 0) < 1400) return; _tops.bounced = now; try { gardenSfx('swing'); } catch (e) { /* quiet */ } setTimeout(() => { if (_tops.on && !_lp.r) gardenLeapGo({ kind: 'across', x: _gw.px, y: _gw.py, d: 0, h: 0 }); }, 20); }
function _tpFirst() { try { if (typeof _gaFirst === 'function' && !_tops.told && GARDEN_ACTS['up-on']) { _tops.told = 1; _gaFirst({ id: 'up-on', row: GARDEN_ACTS['up-on'] }); } } catch (e) { /* no journal */ } }
/** Each frame up there: true while it has you. */
function gardenTopFrame(dt) {
  if (!_tops.on) return false; const W = GARDEN_WORLD, keys = _gw.keys; if (Math.hypot(_gw.px - _tops.x, _gw.py - _tops.y) > .7 || gardenLayer() || _gw.boat) { _tops.on = false; _tops.after = null; return false; }   // (taken somewhere else)
  const here = _tpAt(_gw.px, _gw.py, _tops.g); if (!here) { const f = _lpOut(_gw.px, _gw.py, _tops.g, 6) || _gwNearestFreePt(_gw.px, _gw.py, 6); if (f) gardenLeapGo({ kind: 'off', x: f.x, y: f.y, d: 1, h: 0 }); else _tops.on = false; return true; } if (_tops.g - here.h > .6 && !_lp.r && _lpEase(_tops.g, { x: _gw.px, y: _gw.py, h: here.h, top: true })) return true;   /* (what bore you is gone, and there is a roof further down: you fall on to it, you are not simply there) */
  _tops.g = here.h; _tops.thin = here.thin; _tops.awn = !!here.awn; if (!_gw.keys.size) gardenGlideHint(); let dx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), dy = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0), ux = 0, uy = 0, want = 0; const busy = _gw.fishing && _gw.fishing.state !== 'idle' || typeof gartActBusy === 'function' && gartActBusy();
  if (busy) dx = dy = 0; if (dx || dy) { _tops.to = null; { const g = gardenKeyPx(); ux = g[0]; uy = g[1]; } if (typeof gartMoveSteer === 'function') [ux, uy] = gartMoveSteer(ux, uy, dt); const run = keys.has('shift') && !here.thin; _gw.gait = run ? 'r' : 'w'; want = (run ? GW_SPEED.run * .92 : GW_SPEED.walk) * (here.thin ? .62 : 1); if (here.roof > .25) { const l = Math.hypot(ux / W.cellW, uy / W.cellH * .8) || 1, up = (ux / W.cellW * here.gx + uy / W.cellH * .8 * here.gz) / l; want *= up > 0 ? 1 - Math.min(.5, up * .42) : run ? 1 + Math.min(.55, -up * .5) : 1; } }
  else if (_tops.to) { const ex = (_tops.to.x - _gw.px) * W.cellW, ey = (_tops.to.y - _gw.py) * W.cellH, l = Math.hypot(ex, ey); if (l < 3) { const t = _tops.to; _tops.to = null; if (typeof t.then === 'function') t.then(true); } else { ux = ex / l; uy = ey / l; want = Math.min(GW_SPEED.walk, l * 6 + 20); _gw.gait = 'w'; } }
  _tops.spd = want ? _tops.spd + Math.max(-GW_ACC * dt * 1.4, Math.min(GW_ACC * dt, want - _tops.spd)) : 0; _gw.moving = false; _gw.path = [];
  if (_tops.spd > 3) {
    const st = _tops.spd * dt, tall = TOPS.stepUp + Math.min(1.7, here.roof || 0) * st / 34;   /* (at the end of a gable the slope reads as a wall: that is no step) */ let done = false; for (const a of [0, .4, -.4, .8, -.8, 1.15, -1.15]) {
      const c = Math.cos(a), n = Math.sin(a), vx = ux * c - uy * n, vy = ux * n + uy * c, k = st * (a ? c : 1), x = _gw.px + vx * k / W.cellW, y = _gw.py + vy * k / W.cellH, F = _tpAt(x, y, _tops.g), q = here.thin ? .05 : .13, l = Math.hypot(vx / W.cellW, vy / W.cellH * .8) || 1, A = F && _tpAt(x + vx / W.cellW / l * q, y + vy / W.cellH / l * q, F.h); if (!F || !A || F.h - _tops.g > tall || F.h - _tops.g < -tall * 1.3 || _tpWall(_gw.px, _gw.py, _tops.g, x, y, F.h, .1)) continue;
      _gw.px = x; _gw.py = y; _tops.g = F.h; _tops.thin = F.thin; done = true; break;
    }
    _gw.moving = done; if (done) { _tops.edge = _tops.wait = 0; if (Math.abs(ux) > .3) _gw.face = ux > 0 ? 1 : -1; } else { _tops.edge += dt; _tops.wait = (_tops.wait || 0) + dt; _tops.spd = 0; if (_tops.edge > .14) { const l = Math.hypot(ux * W.cellH, uy * W.cellH) || 1, S = _tpStep(ux * W.cellH / l, uy * W.cellH / l), P = S || _tpAhead(ux * W.cellH / l, uy * W.cellH / l, false); if (S) gardenLeapGo(S); else if (P && _lpClear(P, _gw.px, _gw.py) && (P.kind === 'off' && _tops.g - _lpH(P.x, P.y, 0) < TOPS.stepOff || P.kind === 'across' && P.h < (here.roof ? .95 : .45) && P.h > -1.05 && P.d < .9 || P.kind === 'across' && here.roof && P.h > 0 && P.d < .7)) gardenLeapGo(P); else if (_tops.edge > .22 && (dx || dy) && (_tpEdge(ux * W.cellH / l, uy * W.cellH / l, keys.has('shift')) || _tpLow(ux * W.cellH / l, uy * W.cellH / l))) { /* a wall, a brink, a leap */ } else if (_tops.to) { const t = _tops.to; _tops.to = null; gardenTopWalk(t, t.then, t.opts); } } }
  } else if (!want) _tops.edge = _tops.wait = 0;
  _tops.x = _gw.px; _tops.y = _gw.py; _lp.carry = _tops.spd; return true;
}
/** A step down on to the next thing, though something else hangs over it: off a balustrade on to its gallery. */
function _tpStep(ux, uz) {
  const W = window.Vale3D && Vale3D.wall, x0 = _gw.px, y0 = _gw.py, g = _tops.g; if (!W) return null; for (const d of [.25, .38, .52, .68]) { const x = x0 + ux * d, y = y0 + uz * d / .8; if (_lpShut(x, y)) return null; const U = W.under(x, y, g + .35, 1.5); if (!U || U.thin || Math.abs(U.h - g) < .05 || g - U.h > 1.1) continue; if (W.ray(x0, g + .75, y0 * .8, ux, 0, uz, d + .1) || _clHollow(x, y, U.h)) return null; return { kind: 'across', x, y, d, h: U.h - g, g1: U.h, ux, uz }; } return null;
}
/** An edge too low to hang from: down it goes, a little to one side if something stands right ahead. (What you were hopped on to by walking, you come off by walking.) */
function _tpLow(ux, uz) {
  for (const a of [0, .35, -.35, .7, -.7]) { const c = Math.cos(a), n = Math.sin(a), P = _tpAhead(ux * c - uz * n, ux * n + uz * c, false); if (P && P.kind === 'off' && P.d < 1.6 && _tops.g - _lpH(P.x, P.y, 0) < TOPS.stepDown && _lpClear(P, _gw.px, _gw.py)) { gardenLeapGo(P); return true; } } return false;
}
/** Pushing on where there is no more to walk on: hold of a wall, a leap off at a run, or round and over the edge. */
function _tpEdge(ux, uz, run) {
  if (_cl.no || !_clW()) return false; const x = _gw.px, y = _gw.py, g = _tops.g, still = _cl.let ? 0 : _tops.wait || 0; if (_clTry(x, y, g, ux, uz, 0, still)) return true; if (run) { const P = _tpAhead(ux, uz, true); if (P && (P.kind !== 'across' || P.d > .6) && _lpClear(P, x, y)) { gardenLeapGo(P); return true; } return false; } if (still >= CLIMB.grab) { if (_clBrink(x, y, g, ux, uz)) return true; for (const a of [0, .35, -.35, .7, -.7]) { const c = Math.cos(a), n = Math.sin(a), P = _tpAhead(ux * c - uz * n, ux * n + uz * c, false); if (P && P.kind === 'dive' && _lpClear(P, x, y)) { gardenLeapGo(P); return true; } } }   /* (over water nobody turns round to climb down: who goes on pushing jumps in, from a parapet as from a quay) */ _tops.edge = .1; return false;
}
/** Told to walk somewhere while up here: along the top if it leads there, else down and then on. True when it is being seen to. */
function gardenTopWalk(pt, then, opts) {
  if (!_tops.on) return false; const F = _tpFoot(pt.x, pt.y), dx = pt.x - _gw.px, dy = pt.y - _gw.py, L = Math.hypot(dx, dy * .8) || .01;
  if (F && !_gwFree(pt.x, pt.y)) { let h = _tops.g, ok = true; for (let d = .1; d < L; d += .1) { const q = _tpFoot(_gw.px + dx * d / L, _gw.py + dy * d / L); if (!q || Math.abs(q.h - h) > .3) { ok = false; break; } h = q.h; } if (ok) { _tops.to = { x: pt.x, y: pt.y, then, opts }; _gwEnsureLoop(); return true; } }
  let P = _tpDown(dx / L, dy * .8 / L); if (!P) { const f = _lpOut(_gw.px, _gw.py, _tops.g, 8) || _gwNearestFreePt(_gw.px, _gw.py, 8); if (!f) return false; P = { kind: 'off', x: f.x, y: f.y, d: 1, h: 0 }; } _tops.after = () => { if (!_tops.on) gardenWalkToPoint(pt, then, opts); }; gardenLeapGo(P); return true;
}
/** What there is to do up here. */
function gardenTopRows() { return (typeof gardenRoofRunRows === 'function' ? gardenRoofRunRows() : []).concat(gardenGlideWay() ? [{ key: 'top:glide', act: 'move', words: 'Glide off', icon: 'umbrella', x: _gw.px, y: _gw.py, src: 'top', run: () => { const w = gardenGlideWay(); if (!w) return false; gardenGlideOpen(_gw.px, _gw.py, _tops.g + .15, w[0], w[1], 3.4); _lp.r.fly.vs = 2.2; return true; } }] : []); }
/** The height your feet are at while a thing, or the way to or from one, has them; else null. */
function gardenTopHeight() { const R = _lp.r; if (R && (_tops.on || R.kind === 'up' || R.fly || R.sled || R.cl || R.after)) { if (R.free) return R.b.g; if (R.fly || R.sled) return (R.fly || R.sled).g; if (R.cl) return R.cl.h[1] - .5; if (R.gAt !== R.t) { R.gAt = R.t; if (R.gH == null) R.gH = R.g0; R.gH = gardenLeapBody(R, R.t).g; } return R.gH; } return _tops.on ? _tops.g : null; }   // (once for each moment of a leap: the body asks the floor, and the floors of the landmarks ask for the body's height. Asked afresh every time, that went round until the stack was full, many times a frame)
/** A friend's feet: the height of the thing they stand on, or null. */
function gardenTopFriend(A) {
  if (!A.top || A.leap6) return null; if (A.top9 && A.top9.x === A.x && A.top9.y === A.y && A.top9.h0 === A.topH) return A.top9.h; let F = A.topH != null ? _tpAt(A.x, A.y, A.topH) : _tpFoot(A.x, A.y); if (A.topH != null && (!F || F.h < A.topH - .6)) for (let i = 0, d9 = .5; i < 8; i++) { const a = i * Math.PI / 4, q = _tpAt(A.x + Math.cos(a) * .22, A.y + Math.sin(a) * .22 / .8, A.topH), d = q ? Math.abs(q.h - A.topH) : 9; if (d < d9) { d9 = d; F = q; } }   /* (the one nearest to the height they told: the first one found was the post beside the rail they stood on) */ if (A.topH != null && (!F || F.h < A.topH - .6)) { const so = Vale3D.solid; if (so && so.ready && !so.ready(A.x, A.y * .8, 1)) { A.lost9 = 0; return A.topH; } /* (what they stand on is not made on this screen yet: they are where they say) */ const now = performance.now(); if (!A.lost9) A.lost9 = now; if (now - A.lost9 < 1200) return A.topH; if (!F || _gwFree(A.x, A.y)) { A.top = false; A.topH = null; A.lost9 = 0; return null; } } A.lost9 = 0;   /* (only just past the edge: still up there, till they tell where they went; if nothing comes they are on the ground) */ /* (told to a tenth of a cell: just past the edge is still on it) */ if (F && A.topH != null) A.topH = F.h; const h = F ? F.h : null; A.top9 = { x: A.x, y: A.y, h, h0: A.topH }; return h;   /* (the floor they came down on, though a roof hangs over it) */
}
/* in the air your friends have the leap itself ('mv'): no walk on top of it */
if (typeof gardenLiveWalked === 'function') { const _tpsWalked0 = gardenLiveWalked; gardenLiveWalked = function (pt) { if (_lp.r && !_lp.r.free) return; return _tpsWalked0(pt); }; }   // eslint-disable-line no-func-assign
