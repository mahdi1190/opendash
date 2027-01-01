/* ============================================================
   CLIMBING. Space before anything taller than a step takes hold of it, and so does pushing straight at a real wall, standing quite still, for half a second (.7 when you came running). Running past
   something never does, and trees, posts, pillars, door frames, low rocks and the inside of a tower or a passage are taken hold of by Space alone (_clReal). On the wall the
   walking keys go up, down and along it, round its corners and out under its eaves; at the top you pull up and stand there; down at the ground you step off. Shift leaps up the
   wall (or the way you hold). Space always jumps off, and Ctrl or C lets go: after that nothing takes hold by itself until you have let go of the walking keys. Where there is
   no way on, you come down by yourself within a second. Low things you simply step or hop on to.
   Moving about up there costs breath, the ring beside you; standing anywhere gives it back. Out of breath you slip, softly.
   Nothing here knows a place: walls, trunks, posts and roofs are read from their own shapes and cliffs from the land (V.wall, src/vale3d/84d-climb.js).
   While it lasts it is one of the leaps (_lp.r with .cl, 94-garden-zz-7leap.js), so whatever waits for a leap to end waits for this too. Friends see it as
   a string of short pieces, kind 'climb' ('mv').
     gardenClimbing()   gardenStamina() 0..1   gardenClimbLetGo()   true when there was a wall to let go of
   ============================================================ */
const CLIMB = Object.freeze({
  hold: .2, grab: .5, ran: .7, high: 1.35, straight: .866, tired: .8, reach: .62, hop: 1.02, lip: 1.2,               // how long you push to step or hop on to it, and to take hold (and when you came running); how high it must go to be held without Space, and how straight you push (30 degrees); how long you hang there getting nowhere; how far you reach; what is only a hop; the widest eaves
  head: .72,                                              // the crown over the hips, as it is drawn (.70 for every build)
  off: .2, up: 1.5, side: 1.35, down: 2,                 // the hips from the wall; the pace each way, units a second
  drainUp: .112, drainSide: .07, drainDown: .04,           // breath a second, moving. Holding still costs none
  leap: .13, leapUp: 1.2, leapT: .42,                      // a leap: its breath, how far, how long
  rest: .5, wait: .35, again: .35, low: .3,                // breath a second when you stand; after how long; how much before you can hold on again; when the ring turns red
  flat: .72, under: -.62, say: .5,                         // too flat to hang on, too far under; how often friends are told
});
const _cl = { st: 1, out: false, rest: 9, push: 0, still: 0, sx: 0, sy: 0, ran: 0, pace: 0, let: false, aim: null, px: 0, py: 0, no: 0, el: null, shown: false, full: 9 };
function gardenClimbing() { return !!(_lp.r && _lp.r.cl); }
function gardenStamina() { return _cl.st; }
/** Off the wall, down to whatever is below. */
function gardenClimbLetGo() { const C = _lp.r && _lp.r.cl; if (!C || C.over || C.down) return false; _clDrop(C, false); return true; }
const _clW = () => { const V = window.Vale3D; return V && V.wall && V.solid ? V.wall : null; };
/** Which way is right (as somebody facing the wall sees it) and which way is up along it. */
function _clAxes(n, was) { const l = Math.hypot(n[0], n[2]); let r = l > .15 ? [n[2] / l, 0, -n[0] / l] : was || [1, 0, 0]; return [r, [-r[1] * n[2] + r[2] * n[1], -r[2] * n[0] + r[0] * n[2], -r[0] * n[1] + r[1] * n[0]]]; }
const _clHolds = q => !!q && !q.back && q.ny < CLIMB.flat && q.ny > CLIMB.under;
/** Inside the shell of a tower, where nobody is meant to be: the walls all round, or the roof overhead, are seen from within. */
const _clHollow = (x, y, h) => { const W = _clW(); let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = W.ray(x, h + .7, y * .8, a, 0, b, 5); if (q && q.back) n++; } if (n > 1) return true; const q = n && W.ray(x, h + .7, y * .8, 0, 1, 0, 9); return !!(q && q.back); };
/** Would somebody standing at (x, y) with their feet at h have room, and be able to walk on from there? wall: [nx, nz] of the one you climb: a mere sill, with more wall over it, is passed by. { kind: 'top' | 'land' | 'deck' (a gallery or a bridge, a floor of its own), x, y, h } or null. */
function _clStand(x, y, h, wall) {
  if (_lpShut(x, y) || x < 1.5 || y < 1.5 || x > GARDEN_WORLD.cols - 1.5 || y > GARDEN_WORLD.rows - 1.5) return null; const g = _lpH(x, y, 0); if (_clHollow(x, y, h)) return null;
  if (Math.abs(g - h) < .4 && _gwFree(x, y) && _lpRoom(x, y)) return { kind: 'land', x, y, h: g }; const D = gardenGroundTop(x, y, 2); if (D != null && Math.abs(D - h) < .45) return _m6GridFeet({ sheet: 2 }, x, y, M6_BODY.x, M6_BODY.y) ? { kind: 'deck', x, y, h: D } : null; const F = _tpAt(x, y, h, .4); if (!F || wall && _clHolds(_clW().ray(x, F.h + .8, y * .8, -wall[0], 0, -wall[1], .38)) || !F.bough && Vale3D.solid.blocks(x, y * .8, F.h + .34, F.h + 1.05, .1)) return null; return { kind: 'top', x, y, h: F.h, thin: F.thin };
}
/** A sill is passed by, up or down, until you are nearly out of breath: then it is a rest. */
const _clSill = (nx, nz) => { const l = Math.hypot(nx, nz) || 1; return _cl.st < CLIMB.low ? null : [nx / l, nz / l]; };
/** Is that the way in? A door is walked through, not climbed. */
function _clDoor(q, g, wide) {
  if (q.y > g + 1.35) return false; const D = []; if (q.it && q.it.lot && Vale3D.cityDoor) { const d = Vale3D.cityDoor(q.it.lot.id); if (d) D.push(d); } if (!q.it || !q.it.lot) { if (!_gw.doors && typeof _gwDoorSteer === 'function') _gwDoorSteer(0, -1); D.push(...(_gw.doors || [])); } return D.some(d => Math.hypot(d.x - q.x, (d.y - q.z / .8) * .8) < (wide || .62));
}
/* ---------- taking hold ---------- */
const _clFree = () => GARDEN_MAP6 && _gw.on && !gardenLayer() && _clW() && !(_ght.swim || _ght.lv || _ght.climb || _gw.boat || _m6.ride || _gw.px >= GARDEN_WORLD.roomX - 1 || _gw.netting) && !(_gw.fishing && _gw.fishing.state !== 'idle') && !(typeof _wd !== 'undefined' && _wd.talk) && !(typeof gartActBusy === 'function' && gartActBusy()) && !(typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing) && !(typeof gardenSliding === 'function' && gardenSliding());
/** The wall before a body at (x, y), feet at g, that pushes along (ux, uz). */
function _clAhead(x, y, g, ux, uz, reach) {
  const W = _clW(); let best = null; for (const h of [.5, .75, .98, .28]) for (const a of [0, .32, -.32]) { const c = Math.cos(a), s = Math.sin(a), vx = ux * c - uz * s, vz = ux * s + uz * c, q = W.ray(x, g + h, y * .8, vx, 0, vz, reach); if (!q || q.back || q.ny > CLIMB.flat || q.ny < -.3) continue; const l = Math.hypot(q.nx, q.nz) || 1; if (-(ux * q.nx + uz * q.nz) / l < .6) continue; if (!best || q.d < best.d - .08) best = q; } return best;
}
/** Is q, before a body at (x, y) with the feet at g, a real wall that somebody pushes straight at? Taller than you, a stride broad, no trunk and no low rock, no door beside it, and you are out in the open before it: no roof over you (more than eaves), no wall at your back, not walls all round. */
function _clReal(q, x, y, g, ux, uz) {
  const W = _clW(), z = y * .8, l = Math.hypot(q.nx, q.nz) || 1, nx = q.nx / l, nz = q.nz / l, tree = it => it.kind === 'tree', kind = q.it ? q.it.kind : ''; if (-(ux * nx + uz * nz) < CLIMB.straight || kind === 'tree' || !_clHolds(q)) return false;
  if (!W.ray(q.x + nx * .3, g + (kind === 'rock' ? 2.6 : CLIMB.high), q.z + nz * .3, -nx, 0, -nz, .8, tree)) return false;
  const at = s => { const f = W.ray(q.x + nx * .35 - nz * s, g + .8, q.z + nz * .35 + nx * s, -nx, 0, -nz, .8, tree); return !!f && f.nx * nx + f.nz * nz > .8; }; let wide = 1; for (const s of [1, -1]) if (at(s * .5)) { wide++; if (at(s)) wide++; } if (wide < 3) return false;
  if (_gw.doors || typeof _gwDoorSteer === 'function') { if (_clDoor({ x: q.x, y: g + .8, z: q.z, it: q.it }, g, 1)) return false; }
  if (W.ray(q.x + nx * 1.05, g + .9, q.z + nz * 1.05, 0, 1, 0, 7, tree)) return false; if (W.ray(x, g + .8, z, nx, 0, nz, 1.6, tree)) return false;
  for (const s of [1, -1]) for (const o of [.45, .8, 1.15]) { const ax = -nz * s, az = nx * s; if (W.ray(x, g + .5, z, ax, 0, az, o + .15, tree)) break; if (!W.ray(x + ax * o, g + .5, z + az * o, -nx, 0, -nz, q.d + 1.8, tree) && !W.ray(x + ax * (o + .2), g + .5, z + az * (o + .2), -nx, 0, -nz, q.d + 1.8, tree)) return false; }   /* (the end of a wall in your way, with the way on right beside it: past it, not up it) */
  let n = 0; for (let i = 0; i < 8; i++) if (W.ray(x, g + .8, z, Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4), 4.2, tree)) n++; return n < 7;
}
/** The edge of a quay, a platform or a terrace right before you, higher than a step and with nothing but its floor to be seen of it: a hop up on to it. */
function _clEdge(x, y, g, ux, uz) {
  for (const d of [.3, .42, .56]) { const X = x + ux * d, Y = y + uz * d / .8, k = _wfFloor(X, Y); if (!(k - g > WF.step && k - g <= CLIMB.hop) || _lpShut(X, Y) || !_gwFree(X, Y)) continue; const P = { kind: 'hop', x: X, y: Y, d, h: k - g }; if (!_lpClear(P, x, y)) continue; gardenLeapGo(P); return true; } return false;
}
/** On your way somewhere you clicked, the same edge: up on to it, and the walk goes on from there. */
function gardenPathHop(ux, uz) { if (!_clFree() || _lp.r || _tops.on) return false; const w = _gw.path, t = _gw.then, x = _gw.px, y = _gw.py; if (!_clEdge(x, y, _lpH(x, y, 0), ux, uz)) return false; _gw.path = w; _gw.then = t; _gw.replan = true; return true; }
/** You push along (ux, uz) and do not get on: up on to it, over it, or hold of it. only: no Space, just walking; for so long you have stood still and pushed (then hold of a real wall, and of nothing else). True when something came of it. */
function _clTry(x, y, g, ux, uz, reach, only) {
  const W = _clW(), z = y * .8, q = _clAhead(x, y, g, ux, uz, reach || CLIMB.reach); if (!q) return _clEdge(x, y, g, ux, uz); if (_clDoor(q, g) || _lpShut(q.x, q.z / .8)) return false; const l0 = _m6.near; if (l0 && /ladder|rope/.test(l0.kind) && _m6.off !== l0.id && typeof gardenLinkGo === 'function') { const e = l0.a.layer ? l0.b : l0.a; if (e.layer === 0 && Math.hypot(e.x - x, (e.y - y) * .8) < 1) return _m6ShutWay(l0) || gardenLinkGo(l0); }
  const l = Math.hypot(q.nx, q.nz) || 1, nx = -q.nx / l, nz = -q.nz / l, near = Math.max(.05, (q.x - x) * nx + (q.z - z) * nz); let top = null;
  if (!W.ray(x, g + CLIMB.hop + .2, z, nx, 0, nz, near + .3)) for (const d of [.1, .22, .36, .5]) {   /* (low: is there a place on it, or beyond it?) */
    const X = x + nx * (near + d), Z = z + nz * (near + d), T = W.ray(X, g + CLIMB.hop + .2, Z, 0, -1, 0, CLIMB.hop + .1); if (!T || T.ny < .5 || T.y - g > CLIMB.hop) continue; top = Math.max(top == null ? -9 : top, T.y - g); if (T.y - g < .16) continue; const S = _clStand(X, Z / .8, T.y); const P = S && S.kind !== 'deck' && { kind: S.kind === 'top' ? 'up' : 'hop', x: S.x, y: S.y, d: near + d, h: S.h - g, g1: S.h }; if (P && _lpClear(P, x, y)) { gardenLeapGo(P); return true; }
  }
  if (top != null && top > .16) for (let d = near + .3; d < near + 1.7; d += .15) { const X = x + nx * d, Y = y + nz * d / .8; if (_gwFree(X, Y) && _lpRoom(X, Y) && !_lpShut(X, Y) && Math.abs(_lpH(X, Y, 0) - g) < 1 && _lpClear({ kind: 'leap', x: X, y: Y, d, h: top }, x, y)) { gardenLeapGo({ kind: 'leap', x: X, y: Y, d, h: top }); return true; } }
  if (_cl.out || only != null && (only < (_cl.ran ? CLIMB.ran : CLIMB.grab) || !_clReal(q, x, y, g, ux, uz))) return false; if (!_clWay(q, g)) return false; _clStart(q, x, y, g); return true;
}
/** No brink, but a slope too steep to walk down that you could have climbed up: round to face it, and down it on hands and feet. */
function _clLean(x, y, g, ux, uz) {
  if (_cl.out) return false; const W = _clW(), z = y * .8; for (const d of [.6, .8, 1, 1.2, 1.4]) { const X = x + ux * d, Z = z + uz * d, q = W.ray(X, g + .35, Z, 0, -1, 0, 2.2); if (!q || !_clHolds(q) || q.y > g - .4 || q.nx * ux + q.nz * uz < .5 || _gwFree(X, Z / .8) || _lpShut(X, Z / .8) || _ghtWet(X, Z / .8) || !_clRoom(q) || W.ray(x, g + .7, z, ux, 0, uz, d + .3)) continue; const e = d * .5, f = W.ray(x + ux * e, g + .5, z + uz * e, 0, -1, 0, 1.4), b = [x + ux * e, f ? Math.min(g + .4, f.y + .34) : g, z + uz * e], t = [q.x + q.nx * CLIMB.off - b[0], q.y + q.ny * CLIMB.off - b[1], q.z + q.nz * CLIMB.off - b[2]], l = Math.hypot(t[0], t[1], t[2]); if (W.ray(b[0], b[1], b[2], t[0] / l, t[1] / l, t[2] / l, l)) continue; const C = _clStart(q, x, y, g); C.p = [q.x, q.y, q.z]; C.brink = true; C.g0 = g; C.down = { t: 0, lean: Math.max(.45, l * .75), low: b[1], a: [x, g, z], b: [b[0], b[2]], e: [x + ux * .2, g, z + uz * .2] }; return true; } return false;
}
/** Out over the brink that you walk toward, slowly: round to face it, and hang there. */
function _clBrink(x, y, g, ux, uz) {
  const W = _clW(), z = y * .8, at = d => W.ray(x + ux * d, g + .35, z + uz * d, 0, -1, 0, 1.5), wet = d => { const X = x + ux * d, Y = y + uz * d / .8; return _lpShut(X, Y) || _ghtWet(X, Y) && !_ghtDeck6(X, Y); }; if (_cl.out) return false; let e = -1, last = g; for (let d = .1; d <= 1.1; d += .1) { const q = at(d); if (!q || q.y < last - .4 || q.y < g - .8) { e = d; break; } if (q.y > last + .35) return false; last = q.y; }
  if (e < 0 || wet(e + .3) || wet(e + .8)) return false; const X = x + ux * (e + .14), Z = z + uz * (e + .14), f = W.ray(X, g + .3, Z, 0, -1, 0, 60); if (f && f.y > g - 1.05 || W.ray(x, g + .7, z, ux, 0, uz, e + .4)) return false;
  for (const h of [.5, .7, .95, 1.2, 1.5, -1]) { const q = W.ray(X + ux * .16, g - Math.abs(h), Z + uz * .16, -ux, 0, -uz, 1.75); if (!_clHolds(q) || !_clRoom(q)) continue; const n = [q.nx, q.ny, q.nz], u = _clAxes(n)[1], p = [0, 1, 2].map(i => [q.x, q.y, q.z][i] + n[i] * CLIMB.off); if (h > 0 && (!_clSee([X + ux * .1, g, Z + uz * .1], p) || W.ray(p[0], p[1], p[2], u[0], u[1], u[2], CLIMB.head, it => it.kind === 'tree'))) continue; const C = _clStart(q, x, y, g); if (h > 0) C.p = [q.x, q.y, q.z];   /* (room for your head too, under eaves; nowhere: from the edge itself) */ C.brink = true; C.g0 = g; C.down = { t: 0, a: [x, g, z], b: [X + ux * .1, Z + uz * .1], e: [X - ux * .16, last, Z - uz * .16] }; return true; } return false;
}
/** Down from a brink you push at: straight over it, else a little to one side (a bank seldom falls away just the way you look). */
function _clBank(x, y, g, ux, uz, run) { for (const a of [0, .45, -.45, .9, -.9]) { const c = Math.cos(a), s = Math.sin(a), u = ux * c - uz * s, v = ux * s + uz * c; if (!run && _clBrink(x, y, g, u, v) || _clLean(x, y, g, u, v)) return true; } return false; }
/** Hold of it at q, from (x, y) with the feet at g. */
function _clStart(q, x, y, g) {
  if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop(); const ok = _gwFree(x, y); _tops.on = false; _tops.to = null; _tops.after = null; _gw.path = []; _gw.then = null; _gw.hold = _gw.hold && _gw.hold.steer ? _gw.hold : null; _gw.netting = null; _gw.moving = false; _cl.push = _cl.still = 0; _cl.let = false; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true;
  const n = [q.nx, q.ny, q.nz], C = { p: [q.x, Math.max(q.y, g + .62), q.z], n, N: n.slice(), h: [x, g + .64, y * .8], v: [0, 0, 0], H: {}, it: q.it, sh: true, sg: 0, go: 0, side: 0, t: 0, say: 0, leap: null, over: null, down: null, k0: _clSig(), from: ok ? { x, y } : { x: _cl.px, y: _cl.py } };
  _lp.r = { kind: 'climb', cl: C, from: { x, y }, to: { x, y }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: g, g1: g, yaw: Math.atan2(-n[0], -n[2]) }; try { gardenSfx('hop'); } catch (e) { /* quiet */ } _gwEnsureLoop(); return C;
}
/** Is there room for a body before the wall at q? (Not in the slit between two houses. A wire or a branch is no wall.) */
const _clRoom = q => { let n = 0; for (const h of [0, .4, -.3]) if (_clW().ray(q.x + q.nx * .22, q.y + q.ny * .22 + h, q.z + q.nz * .22, q.nx, q.ny, q.nz, .33)) n++; return n < 2; };
/* ---------- moving on it ---------- */
/** One small step: du up the wall, ds to the right along it. 0: no way on; 1: moved; 2: over the top, or the like. */
function _clStep(C, du, ds) {
  const W = _clW(), p = C.p, n = C.n, [r, u] = _clAxes(n, C.r), D = [u[0] * du + r[0] * ds, u[1] * du + r[1] * ds, u[2] * du + r[2] * ds], L = Math.hypot(D[0], D[1], D[2]); C.r = r; if (L < 1e-5) return 1; const e = [D[0] / L, D[1] / L, D[2] / L], up = du > Math.abs(ds) * .6, dn = -du > Math.abs(ds) * .6, tree = it => it.kind === 'tree';
  const take = q => { if (!_clRoom(q) && _clRoom({ x: p[0], y: p[1], z: p[2], nx: n[0], ny: n[1], nz: n[2] })) return 0; C.p = [q.x, q.y, q.z]; C.n = [q.nx, q.ny, q.nz]; C.it = q.it; return 1; }, S = [p[0] + D[0], p[1] + D[1], p[2] + D[2]]; if (_lpShut(S[0] + n[0] * .2, (S[2] + n[2] * .2) / .8)) return 0;
  // what the leading end of the body meets
  for (const h of up ? [.6] : dn ? [] : [0, .42, -.3]) { const q = W.ray(p[0] + n[0] * .17 + u[0] * h, p[1] + n[1] * .17 + u[1] * h, p[2] + n[2] * .17 + u[2] * h, e[0], e[1], e[2], L + (up ? .1 : .2), tree); if (!q || q.nx * n[0] + q.ny * n[1] + q.nz * n[2] > .75) continue; if (up) { if (q.ny < -.25) { const k = _clLip(C, q); if (k !== 3) return k; } continue; } if (h) { if (q.nx * e[0] + q.ny * e[1] + q.nz * e[2] < -.6 && !W.ray(p[0] + n[0] * .17, p[1] + n[1] * .17, p[2] + n[2] * .17, e[0], e[1], e[2], L + .32, tree)) return 0; continue; } return _clHolds(q) ? take(q) : 0; }
  if (up && _clTop(C, u)) return 2;
  // on, and hold of what is there
  const f = W.ray(S[0] + n[0] * .04, S[1] + n[1] * .04, S[2] + n[2] * .04, n[0], n[1], n[2], .46), out = f ? f.d * .7 : .42;
  for (const [a, b] of [[0, 0], [.07, 0], [-.07, 0], [0, .08], [0, -.08]]) { const q = W.ray(S[0] + r[0] * a + u[0] * b + n[0] * out, S[1] + r[1] * a + u[1] * b + n[1] * out, S[2] + r[2] * a + u[2] * b + n[2] * out, -n[0], -n[1], -n[2], out + .4); if (_clHolds(q)) { if (!take(q)) return 0; if (a || b) { C.p[0] -= r[0] * a + u[0] * b; C.p[1] -= r[1] * a + u[1] * b; C.p[2] -= r[2] * a + u[2] * b; } return 1; } }
  // nothing there: round the corner
  for (const d of [.1, .22, .38]) { const q = W.ray(S[0] - n[0] * d + e[0] * .03, S[1] - n[1] * d + e[1] * .03, S[2] - n[2] * d + e[2] * .03, -e[0], -e[1], -e[2], L + .5); if (_clHolds(q) && q.nx * e[0] + q.ny * e[1] + q.nz * e[2] > .25) return take(q); } return 0;
}
/** A hold you have just swung to and had to give up again (your head would not fit there) is not tried a second time, until you have got on or gone sideways: you hang still under it, and do not bob. */
const _clTried = (C, q) => !!C.tried && C.tried.some(t => Math.hypot(t[0] - q.x, t[1] - q.y, t[2] - q.z) < .22), _clTry9 = (C, q, up) => { const L = C.tried || (C.tried = []); L.up = Math.sign(up); L.push([q.x, q.y, q.z]); if (L.length > 8) L.shift(); };
/** Nothing more under the hands that way: the next thing within an arm's reach a little higher (or lower), whichever way it faces: the next bough, the trunk below the fork. */
function _clSeek(C, up) {
  const W = _clW(), h = C.h; let best = null, k = 9; for (const v of [.3, .5, .7]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = W.ray(h[0], h[1] + v * Math.sign(up), h[2], Math.sin(a), 0, Math.cos(a), .85); if (!_clHolds(q) || (q.y - C.p[1]) * Math.sign(up) < .16 || q.d < .1 || q.nx * C.n[0] + q.nz * C.n[2] < -.3 && q.d > .5 || !_clRoom(q) || _clTried(C, q)) continue; if (q.d + v * .4 < k && !W.ray(h[0], h[1], h[2], 0, Math.sign(up), 0, v) && (up < 0 || [CLIMB.off, CLIMB.off + .3].every(o => { const m = [q.x + q.nx * o, q.y + q.ny * o, q.z + q.nz * o]; return _clFits(m, m, [q.nx, q.ny, q.nz], C.r, true, true); })) && _clSee(h, [q.x + q.nx * CLIMB.off, q.y + q.ny * CLIMB.off, q.z + q.nz * CLIMB.off])) { k = q.d + v * .4; best = q; } }
  if (!best) return false; _clTry9(C, best, up); const q = best, e = [q.x + q.nx * CLIMB.off, q.y + q.ny * CLIMB.off, q.z + q.nz * CLIMB.off]; C.p = [q.x, q.y, q.z]; C.n = [q.nx, q.ny, q.nz]; C.it = q.it; C.leap = null; C.swing = { t: 0, T: .3, P: [h.slice(), [(h[0] + e[0]) / 2 + C.N[0] * .1, (h[1] + e[1]) / 2, (h[2] + e[2]) / 2 + C.N[2] * .1], e] }; return true;
}
/** Something stands out in the way, over you or under you (a sill, a beam, an awning): round it. Along the wall to where the way is open again, if that is near (once at each height); else out, past it and in again, as far as an arm reaches. */
function _clPast(C, up) {
  const W = _clW(), h = C.h, n = C.N, [r, u] = _clAxes(n, C.r), sg = Math.sign(up), at = (a, b, c) => [0, 1, 2].map(i => h[i] + r[i] * a + u[i] * b + n[i] * c), wall = (p, l) => W.ray(p[0], p[1], p[2], -n[0], -n[1], -n[2], l);
  if (C.past == null || Math.abs(h[1] - C.past) > .35) { const no = [false, false]; for (let d = .15; d < 1.1; d += .15) for (const s of [1, -1]) { const w = s > 0 ? 0 : 1, a = at(s * d, 0, 0); if (no[w]) continue; if (!_clSee(at(s * (d - .15), 0, 0), a) || !_clHolds(wall(a, .65)) || _lpShut(a[0], a[2] / .8)) { no[w] = true; continue; } const b = at(s * d, sg * .45, 0); if (!_clFits(a, b, n, r, up > 0, true) || !_clHolds(wall(b, .65))) continue; C.slip = { s, d: d + .06 }; C.past = h[1]; return true; } }
  for (const k of [.25, .45, .7]) { const a = at(0, 0, k); if (!_clSee(h, a)) return false; for (const v of [.6, .9, 1.2]) {
    const b = at(0, sg * v, k); if (!_clSee(a, b)) continue; const q = wall(b, k + .45); if (!_clHolds(q) || (q.y - C.p[1]) * sg < .3 || !_clRoom(q) || _clTried(C, q)) continue; const e = [q.x + q.nx * CLIMB.off, q.y + q.ny * CLIMB.off, q.z + q.nz * CLIMB.off], m = at(0, sg * v * .45, k * 2), P = [h.slice(), m, e]; let was = h, ok = true; for (let i = 1; i < 7 && ok; i++) { const t = i / 6, p = [0, 1, 2].map(j => (1 - t) * (1 - t) * h[j] + 2 * t * (1 - t) * m[j] + t * t * e[j]); ok = _clFits(was, p, n, r, i > 2, true, i > 4 ? [q.nx, q.ny, q.nz] : null); was = p; } if (!ok) continue; _clTry9(C, q, up);
    C.p = [q.x, q.y, q.z]; C.n = [q.nx, q.ny, q.nz]; C.it = q.it; C.leap = null; C.past = null; C.swing = { t: 0, T: .3 + k * .5 + v * .15, P, mid: true, down: sg < 0 }; return true; } } return false;
}
/** Taking hold at q, is there a way up from there, or a little to one side of it? Under a low sill, in a nook, nobody takes hold only to let go again. */
function _clWay(q, g) { const n = [q.nx, q.ny, q.nz], [r, u] = _clAxes(n, null), y = Math.max(q.y, g + .62), h = [q.x + n[0] * CLIMB.off, y + n[1] * CLIMB.off, q.z + n[2] * CLIMB.off]; for (const d of [0, .3, -.3, .6, -.6]) { const a = h.map((p, i) => p + r[i] * d), b = a.map((p, i) => p + u[i] * .25); if (d && !_clSee(h, a)) continue; if (_clFits(a, b, n, r, true, true, n)) return true; } return false; }
/** Hands over the top? Then up on to it, where there is room for feet. */
function _clTop(C, u) {
  const W = _clW(), p = C.p, n = C.n, l = Math.hypot(n[0], n[2]), nx = l > .2 ? n[0] / l : C.N[0], nz = l > .2 ? n[2] / l : C.N[2], o = [p[0] + n[0] * .17 + u[0] * .62, p[1] + n[1] * .17 + u[1] * .62, p[2] + n[2] * .17 + u[2] * .62];
  if (n[1] > .58) { const S = _clStand(p[0], p[2] / .8, p[1]); if (S && _clOver(C, S, 0, nx, nz)) return true; } if (W.ray(o[0], o[1], o[2], -n[0], -n[1], -n[2], .5)) return false; const y0 = o[1] + .25;
  for (const d of [.16, .3, .46, .65, .9, 1.2]) { const X = p[0] - nx * d, Z = p[2] - nz * d; if (W.ray(o[0], y0, o[2], -nx, 0, -nz, d + .2)) break; const k = Vale3D.solid.perch(X, Z, y0, p[1] - .2), q = k == null ? W.ray(X, y0, Z, 0, -1, 0, 1.15) : { y: k, ny: 1 }; if (!q || q.ny < .3) continue; const S = _clStand(X, Z / .8, q.y, _clSill(nx, nz)); if (S && _clOver(C, S, 0, nx, nz)) return true; } return false;
}
/** Under something that stands out over your hands: out to its edge and up over it, or hold of its face. 3: it is only a ledge as deep as a hand, and the body goes over it as it is. */
function _clLip(C, s) {
  const W = _clW(), p = C.p, l = Math.hypot(C.n[0], C.n[2]) || 1, nx = C.n[0] / l, nz = C.n[2] / l; let hs = s.y; for (let k = .1; k <= CLIMB.lip; k += .1) {
    const X = p[0] + nx * k, Z = p[2] + nz * k, a = W.ray(X, s.y - .12, Z, 0, 1, 0, 1.25); if (a && a.y - hs < .75) { hs = Math.max(hs, a.y); continue; } if (W.ray(C.h[0], s.y - .35, C.h[2], nx, 0, nz, Math.max(.05, k - .05))) return 0;
    for (const d of [.16, .3, .46, .65, .9]) { const x = X - nx * (d + .06), z = Z - nz * (d + .06), q = W.ray(x, hs + 1.1, z, 0, -1, 0, 1.3); if (!q || q.ny < .3) continue; const S = _clStand(x, z / .8, q.y, _clSill(nx, nz)); if (S && _clOver(C, S, k, nx, nz)) return 2; }
    if (k < .36) return 3; for (const h of [.1, .25, .45, .02]) { const q = W.ray(X + nx * .3, hs + h, Z + nz * .3, -nx, 0, -nz, .6); if (_clHolds(q) && _clSee(C.h, [X + nx * .22, Math.max(C.h[1], q.y - .5), Z + nz * .22]) && _clSee([X + nx * .22, Math.max(C.h[1], q.y - .5), Z + nz * .22], [q.x + q.nx * CLIMB.off, q.y + q.ny * CLIMB.off, q.z + q.nz * CLIMB.off])) { C.p = [q.x, q.y, q.z]; C.n = [q.nx, q.ny, q.nz]; C.it = q.it; C.leap = null; C.swing = { t: 0, T: .3 + k * .45, P: [C.h.slice(), [X + nx * .22, Math.max(C.h[1], q.y - .5), Z + nz * .22], [q.x + q.nx * CLIMB.off, q.y + q.ny * CLIMB.off, q.z + q.nz * CLIMB.off]] }; return 2; } } return 0;
  } return 0;
}
/** Nothing between a and b: the hips can go that way. */
function _clSee(a, b) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z); return !(l >= .02 && l < 99) || !_clW().ray(a[0], a[1], a[2], x / l, y / l, z / l, l); }
/** The way up over the edge to where S says: out past the eaves (k of them) first. False when something is in the way of it. */
function _clOver(C, S, k, nx, nz) {
  const p = C.p, W = _clW(), m = [p[0] + nx * (k + .2), 0, p[2] + nz * (k + .2)], hi = S.h + .55; if (!_clSee(C.h, [m[0], Math.max(C.h[1], S.h - .95), m[2]]) || !_clSee([m[0], Math.max(C.h[1], S.h - .95), m[2]], [m[0], hi, m[2]]) || !_clSee([m[0], hi, m[2]], [S.x, hi, S.y * .8])) return false;
  const E = W.ray(p[0] + nx * (k - .1), S.h + .7, p[2] + nz * (k - .1), 0, -1, 0, 1.5), y = E ? Math.min(E.y, S.h + .2) : S.h, x1 = p[0] + nx * (k + .2), z1 = p[2] + nz * (k + .2), y1 = Math.max(C.h[1], y - .95); C.leap = null; C.n = [nx, 0, nz];
  C.over = { S, t: 0, P: [C.h.slice(), [x1, y1, z1], [x1, S.h - .02, z1]], a: Math.max(k ? .14 + k * .42 : .02, Math.hypot(x1 - C.h[0], y1 - C.h[1], z1 - C.h[2]) / 3.2), b: .16 + Math.max(0, S.h - y1) * .4, c: .5, e: [p[0] + nx * (k - .04), y + .02, p[2] + nz * (k - .04)] }; return true;
}
/** The nearest spot to stand on about this high, or null: the height is asked first (cheap), the feet last; and not again until you have come a little further. */
function _clNear(C, x, y, g, any) {
  const w = C.near9; if (!any && w && Math.hypot(x - w[0], y - w[1], g - w[2]) < .15) return null; for (const r of [.15, .4, .65, .95, 1.25]) for (let i = 0; i < 8; i++) { const a = (i + (r > .5 ? .5 : 0)) * Math.PI / 4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (Math.abs(_lpH(X, Y, 0) - g) < .55 && !_lpShut(X, Y) && _gwFree(X, Y)) { C.near9 = null; return { x: X, y: Y }; } } C.near9 = [x, y, g]; return null;
}
/** The feet are at the ground, or at something to stand on. any: you cannot get on down from here, so a mere sill will do. (What reaches out past your feet is no sill: that is a floor.) */
function _clFoot(C, any) {
  const h = C.h, y = h[2] / .8, W = _clW(), g0 = h[1] - .5, U = W.ray(h[0], any ? h[1] : g0 + .4, h[2], 0, -1, 0, any ? .62 : .52), g = any && U ? Math.max(g0, U.y) : g0; if (!any && U) { const q = W.ray(h[0] + C.N[0] * .25, g + .4, h[2] + C.N[2] * .25, 0, -1, 0, .52); any = !!q && q.ny > .5 && Math.abs(q.y - U.y) < .1; } let S = U && U.ny > .5 && !(U.it && U.it.kind === 'tree') && !(C.g0 != null && U.y > C.g0 - .5) ? _clStand(h[0], y, U.y, !any && C.from && g - _lpH(h[0], y, 0) > .6 ? _clSill(C.N[0], C.N[2]) : null) : null; if (!S && _ghtWet(h[0], y) && !_ghtDeck6(h[0], y) && g < _lpWater(h[0], y) + .05 && _ghtSwimFree(h[0], y)) { _lp.r = null; _gw.px = h[0]; _gw.py = y; gardenHeightSwimHere(C.from); return true; }
  if (!S && U) { const f = _clNear(C, h[0], y, g, any); if (f) S = { kind: 'land', x: f.x, y: f.y, h: _lpH(f.x, f.y, 0) }; } if (!S) return false; if (S.kind !== 'deck') { _gw.px = h[0]; _gw.py = y; if (_lpEase(g, { x: S.x, y: S.y, h: S.h, top: S.kind === 'top' })) { _cl.no = .3; _cl.push = 0; return true; } } _clTell(C, S, true); _clEnd(S); return true;
}
function _clEnd(S) {
  if (S.kind === 'deck') { _lp.r = null; _cl.no = .3; _cl.push = 0; _tops.after = null; gardenLayerGo(2, S.x, S.y); return; } _lp.r = null; _lp.carry = 0; _gw.px = S.x; _gw.py = S.y; _gw.spd = 0; _gw.gq = null; _gw.reach = null; _cl.no = .3; _cl.push = 0; _cl.px = S.x; _cl.py = S.y; if (S.kind === 'top') gardenTopLand({ kind: 'up', to: { x: S.x, y: S.y }, g1: S.h }); else { const go = _tops.after; _tops.after = null; if (go) setTimeout(go, 30); } _gwSaveSoon();
}
/** Off it: let go, slipped (both: straight down) or jumped (away from it). */
function _clDrop(C, jump) {
  const W = _clW(), h = C.h, g = h[1] - .5, l = Math.hypot(C.N[0], C.N[2]) || 1, nx = C.N[0] / l, nz = C.N[2] / l, y = h[2] / .8; let to = null, any = null, few = 99; _cl.no = .8; _cl.let = true; _cl.still = 0;
  const ride = ([kind, X, Y, hh]) => { const R = _lpRide(kind, { x: h[0], y }, { x: X, y: Y }, 0, 0, false); R.g0 = g; if (hh != null) R.g1 = hh; R.T = (jump ? .42 : .3) + _lpFall(g - R.g1) * .27; if (R.lip != null) _lpAir(R); return R; };
  /* nothing in the way of chest and head all the way down: else a little further out, over the awning and not through it */
  const good = q => { const R = ride(q); let n = 0; for (let i = 1; i < 12; i++) { const b = gardenLeapBody(R, i / 12); if (_lpHits(b.x, b.y, b.g, 0)) n++; } if (n < few) { few = n; any = q; } if (n) return false; to = q; return true; };
  for (const d of jump ? [1.5, 1.15, .8, .45] : [.25, .45, .1, .65, .8, 1, 1.2, 1.5]) {
    if (W.ray(h[0], h[1], h[2], nx, 0, nz, d + .15)) continue; const X = h[0] + nx * d, Z = h[2] + nz * d, Y = Z / .8; if (_lpShut(X, Y)) continue; const G = _lpH(X, Y, 0), s = Vale3D.solid.top(X, Z, g + .2, Math.min(G, g) - .1); if (s && s.h > G + .3) { const S = _clStand(X, Y, s.h); if (S && S.kind !== 'deck') { if (good([S.kind === 'top' ? 'across' : 'off', X, Y, S.h])) break; } continue; }
    if (_ghtWet(X, Y) && !_ghtDeck6(X, Y) && !_gwFree(X, Y)) { if (_ghtSwimFree(X, Y) && _lpOpen(X, Y) && !_ghtHull(X, Y) && good(['dive', X, Y])) break; continue; } if (G <= g + .1 && _gwFree(X, Y) && _lpRoom(X, Y) && good(['off', X, Y, G])) break;
  }
  to = to || any; if (!to) { const f = gardenNearestAway(h[0] + nx * .4, y + nz * .5, 3) || _gwNearestFreePt(h[0] + nx * .4, y + nz * .5, 6) || C.from; to = ['off', f.x, f.y, _lpH(f.x, f.y, 0)]; } const [kind, X, Y] = to, R = _lp.r = ride(to), fall = Math.max(0, g - R.g1); R.after = { from: C.from }; R.slip = !jump && fall > 2.4; R.yaw = jump ? Math.atan2(nx, nz) : Math.atan2(-nx, -nz); if (jump) { if (typeof _gaFace === 'function') _gaFace(Math.atan2(nz / .8 * GARDEN_WORLD.cellH, nx * GARDEN_WORLD.cellW) * 180 / Math.PI); }
  C.told = 0; _clTell(C);   /* (where you let go, and only then the way down: 94-garden-zz-7leap.js, F.then) */
  try { gardenSfx('hop'); gardenLiveFx('mv', kind, { x: Math.floor(h[0]), y: Math.floor(y), pc: [Math.round(X * 10), Math.round(Y * 10), 0], ...(kind === 'dive' ? {} : _lpTell(R.g1)) }); } catch (e) { /* alone */ }
}
/** Space on the wall: off it, away from it, at once, whichever way you hold. (The very end of a pull up is as good as standing there.) */
function gardenClimbSpace(ev) {
  const C = _lp.r.cl; if (ev && ev.repeat || C.over && C.over.t > C.over.a + C.over.b) return true; C.over = C.down = C.swing = null; _clDrop(C, true); return true;
}
/** Shift, pressed anew on the wall: a leap up it, or the way you hold. */
function _clLeap(C, up, side) {
  _cl.st = Math.max(0, _cl.st - CLIMB.leap); _cl.rest = 0; const l = Math.hypot(up, side) || 1; C.leap = { t: 0, u: up || side ? up / l : 1, s: side / l }; try { gardenSfx('hop'); } catch (e) { /* quiet */ }
}
/** The walking keys that are down. (Those you came to the wall with mean up it, whichever they are, until you let go of them.) */
const _clSig = () => ['up', 'down', 'left', 'right'].filter(k => _gw.keys.has(k)).join();
/** What the keys (or a finger held on the picture) ask of the wall: [up, to the right as you face it]. */
function _clKeys(C) {
  const k = _gw.keys; if (C.brink) { if (gardenKeyVec()) return [-1, 0]; C.brink = false; } if (C.k0) { if (_clSig() === C.k0) return [1, 0]; C.k0 = ''; if (typeof _gcam !== 'undefined') { _gcam.keep = false; _gcam.held = ''; } } let up = (k.has('up') ? 1 : 0) - (k.has('down') ? 1 : 0), s = (k.has('right') ? 1 : 0) - (k.has('left') ? 1 : 0); if (!up && !s && _gw.hold && _gw.hold.steer) { const b = _gw.box && _gw.box.getBoundingClientRect(), m = _clW().beside(0, .8); if (b && m) { const dx = _gw.hold.cx - b.left - m.x, dy = m.y - (_gw.hold.cy - b.top), l = Math.hypot(dx, dy); if (l > 30) { up = Math.abs(dy) > l * .4 ? Math.sign(dy) : 0; s = Math.abs(dx) > l * .4 ? Math.sign(dx) : 0; } } }
  /* (a key held keeps its way, though the picture comes round) */
  const r = _clAxes(C.n, C.r)[0], a = Vale3D.stage.cam.yaw, c = Math.cos(a) * r[0] - Math.sin(a) * r[2]; if (!C.sg || !(s && C.was) && Math.abs(c) > .3) C.sg = c < 0 ? -1 : 1; C.was = s; return [up, s * C.sg];
}
/** From hips at a to hips at b: nothing between them, and (head) nothing in the head at b that was not in it at a; going up, nothing at all. Boughs give way, and the face you are just coming on to (on) is no hindrance: you lean back with it. */
function _clFits(a, b, n, r, head, up, on) {
  const W = _clW(), tree = it => it.kind === 'tree', x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z); if (l > .004 && W.ray(a[0], a[1], a[2], x / l, y / l, z / l, l + .04, tree)) return false; if (!head) return true;
  const u = _clAxes(n, r)[1], hit = h => { const q = W.ray(h[0], h[1], h[2], u[0], u[1], u[2], CLIMB.head, tree); return !!q && !(on && q.ny > CLIMB.under && q.nx * on[0] + q.ny * on[1] + q.nz * on[2] > .75); }; return !hit(b) || !up && !!hit(a);
}
/** Where the body looks for what stands out of the wall (a sill, a ledge), [up, along]: from the hips to the head, and ahead of them the way they go. */
const _CL_LOOK = Object.freeze({ up: [[.06, 0], [.4, 0], [.74, 0]], down: [[.3, 0], [-.1, 0], [-.35, 0]], side: [[.3, 0], [.06, .1], [.06, .32], [.4, .3]] });
/** Each frame on the wall. */
function gardenClimbFrame(dt) {
  const R = _lp.r, C = R.cl, W = _clW(), V = window.Vale3D; _cl.held = !!C.brink; dt = Math.min(dt, .05); C.t += dt; _gw.moving = false; if (!W || gardenLayer()) { _clEnd({ kind: 'land', x: C.from.x, y: C.from.y }); return; }
  const O = C.over; let v = [0, 0, 0], edge = null; if (O) {   /* pulling up: out, up, and a knee over it */
    O.t += dt; const [A, B, D] = O.P, t = O.t, E = _lpE; if (t < O.a) { const k = E(t / O.a); C.h = A.map((q, i) => q + (B[i] - q) * k); } else if (t < O.a + O.b) { const k = E((t - O.a) / O.b); C.h = B.map((q, i) => q + (D[i] - q) * k); } else if (t >= O.a + O.b + O.c) { _clTell(C, O.S); _clEnd(O.S); return; } else { const k = (t - O.a - O.b) / O.c, m = E(k * 1.15), S = O.S; O.k = k; C.h = [D[0] + (S.x - D[0]) * m, S.h + .5 - .55 * (1 - E(k * 1.7)), D[2] + (S.y * .8 - D[2]) * m]; }
    v = [0, 1, 0]; const r = _clAxes(C.n, C.r)[0]; edge = [[O.e[0] - r[0] * .16, O.e[1], O.e[2] - r[2] * .16], [O.e[0] + r[0] * .16, O.e[1], O.e[2] + r[2] * .16]];
  } else if (C.down) {   /* over the brink: down on to a knee, out, and hang */
    const D = C.down, a = .34, b = D.lean || .42, low = D.lean ? D.low : D.a[1]; D.t += dt; const q = C.p, to = [q[0] + C.n[0] * CLIMB.off, q[1] + C.n[1] * CLIMB.off, q[2] + C.n[2] * CLIMB.off]; if (D.t < a) { const k = _lpE(D.t / a); D.k = 1 - k; C.h = [D.a[0] + (D.b[0] - D.a[0]) * k, D.a[1] + .5 + (low - D.a[1] - .5) * k, D.a[2] + (D.b[1] - D.a[2]) * k]; } else { const k = _lpE((D.t - a) / b), o = D.lean ? k : k * k; D.k = null; C.h = [D.b[0] + (to[0] - D.b[0]) * o, low + (to[1] - low) * k, D.b[1] + (to[2] - D.b[1]) * o]; if (D.t >= a + b) { C.down = null; C.say = 0; } } const r = _clAxes(C.n, C.r)[0]; edge = [[D.e[0] - r[0] * .16, D.e[1], D.e[2] - r[2] * .16], [D.e[0] + r[0] * .16, D.e[1], D.e[2] + r[2] * .16]]; v = [0, -1, 0];
  } else if (C.swing) {   /* out from under it and on to its face */
    const Q = C.swing, [A, B, D] = Q.P; Q.t += dt / Q.T; const k = _lpE(Q.t); C.h = A.map((q, i) => (1 - k) * (1 - k) * q + 2 * k * (1 - k) * B[i] + k * k * D[i]); for (let i = 0; i < 3; i++) C.N[i] += (C.n[i] - C.N[i]) * Math.min(1, dt * 10); if (Q.mid && Q.t >= .5) { Q.mid = false; C.say = 0; } if (Q.t >= 1) C.swing = null; v = [0, Q.down ? -1 : 1, 0];   /* (friends are told the outermost place too, or they would cut through what you go round) */
  } else {
    const [up, side] = _clKeys(C), sh = _gw.keys.has('shift'); if (sh && !C.sh && (!C.leap || C.leap.t >= .7) && !_cl.out) _clLeap(C, up, side); C.sh = sh; const l = Math.hypot(up, side) || 1, J = C.leap, tired = _cl.st < CLIMB.low ? .82 : 1; let vu = up / l * (up > 0 ? CLIMB.up : CLIMB.down) * tired, vs = side / l * CLIMB.side * tired; if (J) { J.t += dt / CLIMB.leapT; const s = Math.max(0, 1 - J.t) * 2 * CLIMB.leapUp / CLIMB.leapT; vu = J.u * s; vs = J.s * s; if (J.t >= 1) C.leap = null; } if (C.slip) { if (!up || side || J) C.slip = null; else { vu = 0; vs = C.slip.s * CLIMB.side * .85 * tired; } }
    const was = C.p, had = [C.p, C.n, C.it], h0 = C.h.slice(), st0 = _cl.st, len = Math.hypot(vu, vs) * dt, N = Math.max(1, Math.ceil(len / .06)); let got = 0; if (C.ceil && (side || up <= 0 || Math.hypot(C.p[0] - C.ceil[0], C.p[2] - C.ceil[2]) > .15)) C.ceil = null; const low = C.ceil && C.p[1] > C.ceil[1] - .03; for (let i = 0; i < N && len && !low; i++) { const a = vu * dt / N, b = vs * dt / N; got = _clStep(C, a, b); if (!got && a && b) got = _clStep(C, a, 0) || _clStep(C, 0, b); if (got !== 1) break; } if (C.over || C.swing || _lp.r !== R) return;
    v = [(C.p[0] - was[0]) / dt, (C.p[1] - was[1]) / dt, (C.p[2] - was[2]) / dt]; let moved = got === 1 && len > 0; const sp = Math.hypot(v[0], v[1], v[2]); if (sp > 4) v = v.map(q => q / sp * 1.5); C.go = moved ? Math.sign(vu) : 0; C.side = moved && !vu ? Math.sign(vs) : 0; if (len && !moved) C.leap = null; if (C.slip && ((C.slip.d -= sp * dt) <= 0 || !moved)) C.slip = null;
    if (moved && !J) { _cl.st -= dt * (up > 0 ? CLIMB.drainUp : up < 0 ? CLIMB.drainDown : CLIMB.drainSide); _cl.rest = 0; } if (_cl.st <= 0) { _cl.st = 0; _cl.out = true; if (!C.leap) { _clDrop(C, false); return; } }
    // the hips keep their place before it; chest and head keep clear of what stands out
    const kn = 1 - Math.exp(-dt * 12), NN = C.N, N0 = NN.slice(); for (let i = 0; i < 3; i++) NN[i] += (C.n[i] - NN[i]) * kn; const nl = Math.hypot(NN[0], NN[1], NN[2]) || 1; for (let i = 0; i < 3; i++) NN[i] /= nl; const [rr, U] = _clAxes(NN, C.r); let more = 0; for (const [h, e] of up < 0 ? _CL_LOOK.down : side ? _CL_LOOK.side : _CL_LOOK.up) { const s = e * Math.sign(vs), q = W.ray(C.p[0] + NN[0] * .6 + U[0] * h + rr[0] * s, C.p[1] + NN[1] * .6 + U[1] * h + rr[1] * s, C.p[2] + NN[2] * .6 + U[2] * h + rr[2] * s, -NN[0], -NN[1], -NN[2], .6); if (q) more = Math.max(more, .6 - q.d); } C.more = (C.more || 0) + (Math.min(.34, more) - (C.more || 0)) * kn;
    const o = CLIMB.off + C.more, kh = 1 - Math.exp(-dt * (C.t < .3 ? 12 : 22)); for (let i = 0; i < 3; i++) C.h[i] += (C.p[i] + NN[i] * o - C.h[i]) * kh;
    if (moved && !_clFits(h0, C.h, NN, C.r, vu >= 0, vu > 0, C.n)) { [C.p, C.n, C.it] = had; _cl.st = st0; moved = false; C.leap = null; C.go = C.side = 0; v = [0, 0, 0]; for (let i = 0; i < 3; i++) NN[i] = N0[i]; for (let i = 0; i < 3; i++) C.h[i] = h0[i] + (C.p[i] + NN[i] * o - h0[i]) * kh; } if (!moved && !_clFits(h0, C.h, NN, C.r, false)) C.h = h0; if (!moved && up >= 0) { const w = _clAxes(NN, C.r)[1], q = W.ray(C.h[0], C.h[1], C.h[2], w[0], w[1], w[2], CLIMB.head - .02, it => it.kind === 'tree'); if (q && q.nx * w[0] + q.ny * w[1] + q.nz * w[2] < -.25) _clStep(C, -Math.min(dt * 1.6, CLIMB.head - .01 - q.d), 0), C.ceil = C.p.slice(); }   /* (your head has come up against it: you give way downwards till it is clear, and stay there while you only push up) */   /* (an awning, a beam, a sill over you: there you stop, you do not go on up through it) */
    if (C.go < 0 && C.t > .25 && _clFoot(C)) return; C.tired = moved || !up || J ? 0 : (C.tired || 0) + dt; if (up > 0 && C.tired > CLIMB.tired && C.h[1] - .5 - _lpH(C.h[0], C.h[2] / .8, 0) < 1) { _clDrop(C, false); _cl.held = true; return; }   /* (no way up from down here: you let go, and are not pulled back on until you press again) */
    { const a = C.on9; if (up <= 0 || J || !a || Math.hypot(C.h[0] - a[0], C.h[1] - a[1], C.h[2] - a[2]) > .15) { C.on9 = C.h.slice(); C.on9T = 0; } else if ((C.on9T += dt) > .75) { _clDrop(C, false); return; } }   /* (up and up, and you get nowhere: a ledge, a ceiling, an eave with no way round it. Down you come) */
    if (C.tried && (side || up && Math.sign(up) !== C.tried.up || C.h[1] * C.tried.up > C.tried[C.tried.length - 1][1] * C.tried.up + .3)) C.tried = null; C.stuck = up && !moved ? (C.stuck || 0) + dt : 0; if (C.stuck > .25) { C.stuck = 0; if (_clSeek(C, up) || _clPast(C, up) || up > 0) return; if (_clFoot(C, true)) return; if ((C.low9 = Math.abs(C.h[1] - (C.at9 == null ? 99 : C.at9)) < .2 ? C.low9 + 1 : 1) > 2) { _clDrop(C, false); return; } C.at9 = C.h[1];   /* (down, and still something under you: you let go, and come down past it) */ if (C.h[1] - .5 - _lpH(C.h[0], C.h[2] / .8, 0) < .5) { _clDrop(C, false); return; } }
  }
  { const n = C.over || C.down ? C.n : C.N, [r, u] = _clAxes(n, C.r); W.holds(C.H, { h: C.h, n, l: [-r[0], -r[1], -r[2]], u, v, off: CLIMB.off + (C.more || 0), edge }, dt); C.lean = Math.max(-.45, Math.min(1.05, Math.asin(Math.max(-1, Math.min(1, n[1]))))); R.yaw = Math.atan2(-n[0], -n[2]); }
  _gw.px = C.h[0]; _gw.py = C.h[2] / .8; if (Math.abs(C.n[0]) > .3) _gw.face = C.n[0] < 0 ? 1 : -1; _clCam(C, V); { const m = C.toldN || (C.toldN = C.N.slice()); if (C.t - (C.told || 0) > .14 && (m[0] * C.N[0] + m[1] * C.N[1] + m[2] * C.N[2] < .82 || !!C.swing !== !!C.toldS)) C.say = 0; } if ((C.say -= dt) <= 0) { C.toldN = C.N.slice(); C.toldS = !!C.swing; _clTell(C); }   /* (round a corner, or swung to the next hold: told at once, so nobody sees you cut through it) */
}
/** The picture comes round behind you when it would look through the wall, and never against your own hand: only while you hang there and ask nothing. With a key held it stays as it is, or the key would lead another way at the top. But you backed up on to it, the wall between you and the lens: then it comes round at once, and the key you hold goes on meaning the way it meant (_gcam.keep), up here and on the top, until you let go of it. */
function _clCam(C, V) { const c = V.stage.cam, held = !!C.k0 && _clSig() === C.k0; if (V.camLed() && !held) C.led = C.t; if (!V.camTurn || C.t < .15 || !held && C.t - (C.led || 0) < .5 || V.t - (c.turned || -9) < 1.4 || V.t - (c.wallTurn || -9) < 4 || typeof _gcam !== 'undefined' && _gcam.drag) return; const d = Math.atan2(C.N[0], C.N[2]) - c.yaw, a = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(C.N[0], C.N[2]) < .35 || Math.abs(a) < (held ? 1.9 : 1.1)) return; { const l = Math.hypot(C.N[0], C.N[2]); if (_clW().ray(C.h[0] + C.N[0] / l * .2, C.h[1] + .5, C.h[2] + C.N[2] / l * .2, C.N[0] / l, 0, C.N[2] / l, 3.5, it => it.kind === 'tree')) { c.wallTurn = V.t - 3; return; } }   /* (no room behind you, a gap between two houses: the picture stays where it is; asked again in a second) */
  c.wallTurn = V.t; const on = () => !!_lp.r && _lp.r.cl === C; if (held) { if (typeof _gcam !== 'undefined') _gcam.keep = true; c.wantYaw = c.yaw + a - Math.sign(a) * .6; V.camGentle(2, on, 2.4, true); return; } V.camTurn(a - Math.sign(a) * .6, 0); if (V.camGentle) V.camGentle(1.3, on); }   /* (off this wall it stops; from wall to wall it does not swing there and back) */
/** How the body is drawn there. */
function _clBody(C, yaw) { const o = C.over && C.over.k != null, d = C.down && C.down.k != null; return { x: C.h[0], y: C.h[2] / .8, g: C.h[1] - .5, pose: o || d ? 'mantle' : 'climbwall', k: o ? _lpC(C.over.k) : d ? _lpC(C.down.k) : 0, yaw, grip: { p: C.H.p, n: C.H.n, lean: C.lean || 0, go: C.go, side: C.side } }; }
/* ---------- friends ---------- */
/** Told in short straight pieces (the last number 1 says so); S: where it ends. An older app shows somebody at the foot of it, and then the whole way up. */
function _clTell(C, S, foot) {
  const h = C.h, q = CLIMB.say * .9, x = S ? S.x : h[0], y = S ? S.y : h[2] / .8; w = C.toldH, far = !w || Math.hypot(h[0] - w[0], h[1] - w[1], h[2] - w[2]) > .08, on = C.go || C.side || C.leap || C.down || C.swing; C.say = on || far ? CLIMB.say : 1.2; if (!S && C.told && !(on || C.over) && C.still && !far && C.t - C.told < 5) return; C.still = !on; C.told = C.t; C.toldH = h.slice(); void q;   /* (far: wherever you have come to, by a swing or over a brink too, that is told) */
  try { gardenLiveFx('mv', S ? S.kind === 'top' ? 'up' : foot ? 'off' : 'mantle' : 'climb', { x: Math.floor(h[0]), y: Math.floor(h[2] / .8), pc: [Math.round(x * 10), Math.round(y * 10), S ? 0 : 1], ...(S ? _lpTell(S.h) : _lpHigh(h[1] - .5)) }); } catch (e) { /* alone */ }
}
/** Where a friend is at u of the way between two tellings: [x, height of the feet, y]. Straight, or, where that would cut a corner off, by way of a place outside it (_clRound). */
function _clAt(F, u) { const f = F.from, t = F.to, m = F.m3; if (!m) return [f.x + (t.x - f.x) * u, F.g0 + (F.g1 - F.g0) * u, f.y + (t.y - f.y) * u]; const k = u < m[3] ? u / m[3] : (u - m[3]) / (1 - m[3]); return u < m[3] ? [f.x + (m[0] - f.x) * k, F.g0 + (m[1] - F.g0) * k, f.y + (m[2] - f.y) * k] : [m[0] + (t.x - m[0]) * k, m[1] + (F.g1 - m[1]) * k, m[2] + (t.y - m[2]) * k]; }
/** Once a telling: does the hip's way from one place to the next go through a corner? Then round it, on the side the walls face. was: the face they were on. */
function _clRound(F, was) {
  const W = _clW(); if (!W) return; const a = [F.from.x, F.g0 + .5, F.from.y * .8], b = [F.to.x, F.g1 + .5, F.to.y * .8], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (l < .08 || l > 4 || _clSee(a, b)) return;
  const f = F.f9 || (F.f9 = W.face(F.to.x, F.to.y, F.g1, F.yaw)), n = [0, 1, 2].map(i => (was ? was.n[i] : 0) + (f ? f.n[i] : 0)), L = Math.hypot(n[0], n[1], n[2]); if (L < .3) return; for (const k of [.15, .3, .5, .75]) for (const v of [.5, .2, .8]) { const m = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * v + n[i] / L * k); if (!_clSee(a, m) || !_clSee(m, b)) continue; const p = Math.hypot(m[0] - a[0], m[1] - a[1], m[2] - a[2]), q = Math.hypot(b[0] - m[0], b[1] - m[1], b[2] - m[2]); F.m3 = [m[0], m[1] - .5, m[2] / .8, p / (p + q)]; return; }
}
/** A friend on a wall: the holds are found on this screen's own wall. */
function gardenClimbSeen(F, dt) {
  const W = _clW(), u = F.t < 1.1 ? F.t : Math.max(1, 2.2 - F.t) /* (a little on past the end, till the next piece comes; none comes: back to it) */, [x, g, y] = _clAt(F, u), B = F.b9 || (F.b9 = {}); if (!W) return Object.assign(B, { x, y, g, pose: 'climbup', k: 0, yaw: F.yaw }); if (!F.f9 && F.f8) { const m = F.f8.n, q = W.ray(F.to.x, F.g1 + .5, F.to.y * .8, -m[0], -m[1], -m[2], .34); if (q && q.nx * m[0] + q.ny * m[1] + q.nz * m[2] > .97) F.f9 = F.f8; }   /* (still the same wall as at the telling before) */
  if (!F.f9) F.f9 = W.face(F.to.x, F.to.y, F.g1, F.yaw) || { yaw: F.yaw || 0, n: [-Math.sin(F.yaw || 0), 0, -Math.cos(F.yaw || 0)] };
  const n = F.f9.n, l = Math.hypot(n[0], n[2]), [r, U] = _clAxes(l > .1 ? n : [0, 0, 1]), h = [x, g + .5, y * .8], go = F.t < 1.1, v = go ? [(F.to.x - F.from.x) / F.T, (F.g1 - F.g0) / F.T, (F.to.y - F.from.y) * .8 / F.T] : [0, 0, 0];
  /* (told in straight pieces, to a tenth of a cell: what the wall has between them, a sill, a pillar, a corner, the hips go round, as theirs do) */
  const outs = F.outs || (F.outs = []), still = Math.abs(F.to.x - F.from.x) + Math.abs(F.to.y - F.from.y) + Math.abs(F.g1 - F.g0) < .06, out = i => {
    if (still) i = 0; if (outs[i] != null) return outs[i]; const q9 = _clAt(F, i / 4), X = q9[0], Y = q9[1] + .5, Z = q9[2] * .8; let o = 0;
    for (const e of [0, .3, -.22]) { const q = W.ray(X + n[0] * .5 + U[0] * e, Y + n[1] * .5 + U[1] * e, Z + n[2] * .5 + U[2] * e, -n[0], -n[1], -n[2], .5 + CLIMB.off), m = q ? .5 + CLIMB.off - q.d : 0; if (m > o && m < .4 && (m < .06 || !W.ray(X + U[0] * e, Y + U[1] * e, Z + U[2] * e, n[0], n[1], n[2], .5))) o = m; } return outs[i] = o; };
  { const k = Math.max(0, Math.min(3.999, u * 4)), i = k | 0, a = out(i), q = a + (out(i + 1) - a) * (k - i), o = F.o9 = F.o9 == null || !dt ? q : F.o9 + Math.max(-1.5 * dt, Math.min(1.5 * dt, q - F.o9)); for (let c = 0; c < 3; c++) h[c] += n[c] * o; }   /* looked up once a telling; what stands before them, a beam, the wall across, is no reason */
  F.H = F.H || {}; W.holds(F.H, { h, n, l: [-r[0], 0, -r[2]], u: U, v, off: CLIMB.off }, dt); F.yaw = F.f9.yaw;
  return Object.assign(B, { x: h[0], y: h[2] / .8, g: h[1] - .5, pose: 'climbwall', k: 0, yaw: F.yaw, grip: { p: F.H.p, n: F.H.n, lean: Math.max(-.45, Math.min(1.05, Math.asin(n[1]))), go: Math.sign(v[1]), side: 0 } });
}
/* ---------- each frame, on the ground too ---------- */
/** At the edge of the ice that bears, pushing on: the skin beyond it looks like ice and holds nobody. On to the bank when it is a stride away, else through it and into the water: nothing holds you on the ice. */
function _clThin(x, y, ux, uz) {
  if (typeof gardenIceOn6 !== 'function' || !gardenIceOn6(x, y)) return false; for (let d = .3; d < 2.2; d += .15) { const X = x + ux * d, Y = y + uz * d / .8; if (_lpShut(X, Y)) return false; if (_gwFree(X, Y)) { const P = { kind: 'leap', x: X, y: Y, d, h: 0 }; if (d < .45 || !_lpClear(P, x, y)) continue; gardenLeapGo(P); return true; } if (_ghtSwimFree(X, Y) && _ghtSwimFree(X + ux * .3, Y + uz * .3) && _lpOpen(X, Y)) { gardenLeapGo({ kind: 'dive', x: X + ux * .2, y: Y + uz * .2 / .8, d: d + .2, h: 0 }); return true; } } return false;
}
/** Out of the water up a wall too high to scramble on to (a canal's side, a pier, the foot of a house): hold of it at the water's edge, when you swim at it and go on pushing, or with Space. No water holds you for good. True when you are on it. */
function gardenClimbSwim(ux, uz) {
  const S = _ght.swim, V = window.Vale3D; if (!S || !S.on || S.out || !_clW() || !V.waterY || _cl.out || _lp.r) return false; const x = _gw.px, y = _gw.py, l = Math.hypot(ux, uz) || 1, g = V.waterY(x, y) - .3; _ght.swim = null; const free = _clFree(); _ght.swim = S; if (!free) return false;
  const q = _clAhead(x, y, g, ux / l, uz / l, 1); if (!q || q.it && q.it.kind === 'tree' || !_clHolds(q) || !_clRoom(q) || _lpShut(q.x, q.z / .8) || !_clWay(q, g)) return false; gardenHeightOutOfWater(); _clStart(q, x, y, g).from = { x: S.from.x, y: S.from.y }; return true;
}
/** Straight at a real wall you stay before it: the step from (x0, y0) to (x, y) that would only slip along it is not taken (gardenFeetMove). Round a post, a pillar or a trunk you slip by. */
function gardenClimbStay(x0, y0, x, y, ux, uz) {
  const C = _cl, a = (x - x0) * ux + (y - y0) * .8 * uz; if (Math.abs((x - x0) * uz - (y - y0) * .8 * ux) <= a * .25 || !gardenKeyVec() || C.no || C.held || _m6.aim || _lp.r || _tops.on || !_clFree()) return false;
  const g = _lpH(x0, y0, 0), q = _clW().ray(x0, g + .7, y0 * .8, ux, 0, uz, CLIMB.reach); return !!q && _clReal(q, x0, y0, g, ux, uz);
}
/** Breath, the ring, and whether you are pushing at something. True when it took you. */
function gardenClimbTick(dt) {
  const C = _cl; C.no = Math.max(0, C.no - dt); if (!_lp.r) { C.rest += dt; if (C.rest > CLIMB.wait && C.st < 1) C.st = Math.min(1, C.st + CLIMB.rest * dt); } if (C.out && C.st >= CLIMB.again) C.out = false; _clRing(dt);
  let x = _gw.px, y = _gw.py; const R = _lp.r, kv = gardenKeyVec(), far = Math.hypot(x - C.px, y - C.py) > .8, px = far ? x : C.px, py = far ? y : C.py; /* (put somewhere else meanwhile, by a ride or a door: that was no step, and nobody is put back there) */ let along = kv ? (x - px) * kv[0] + (y - py) * .8 * kv[1] : 0; C.px = x; C.py = y; if (!kv) { C.held = C.let = false; C.ran = C.pace = 0; } C.pace += (Math.hypot(x - px, (y - py) * .8) / Math.max(dt, .001) - C.pace) * Math.min(1, dt * 6); if (!kv || C.no || C.held || _m6.aim || !_clFree()) { C.push = C.still = 0; return false; }   /* (held: the key that took you over the brink and down is still pressed) */
  if (R) { if (C.let || !/^(hop|leap)$/.test(R.kind) || R.t < .15 || R.t > .92 || R.cl || R.net || C.out) { C.push = 0; return false; } const b = gardenLeapBody(R, R.t), q = _clAhead(b.x, b.y, b.g, kv[0], kv[1], .42); if (!q || !(C.aim && q.it === C.aim.it && _clHolds(q) && !_clDoor(q, b.g) || _clReal(q, b.x, b.y, b.g, kv[0], kv[1])) || _lpShut(q.x, q.z / .8)) { C.push = 0; return false; } if ((C.push += dt) < .09) return false; if (_clW().ray(q.x - q.nx * .15, b.g + 1.1, q.z - q.nz * .15, 0, -1, 0, .9) || !_clWay(q, b.g)) return false; _clStart(q, b.x, b.y, b.g); return true; }   /* (jumped at a real wall, or with Space at the very thing before you: straight on to it, unless the top of it is what you are coming down on) */
  if (_tops.on) return false; const g = _lpH(x, y, 0);
  if (C.pace > 3.8 || along > dt * 1.15 && _gw.keys.has('shift')) C.ran = 1; if (C.let || Math.hypot(x - C.sx, (y - C.sy) * .8) > .03) { C.sx = x; C.sy = y; C.still = 0; } else C.still += dt;   /* (quite still: creeping along it does not count) */ if (along > dt * 1.15) { C.push = 0; return false; } if ((C.push += dt) < CLIMB.hold) return false; C.push = CLIMB.hold * .5; if (_clTry(x, y, g, kv[0], kv[1], 0, C.still)) return true; const stay = C.still >= CLIMB.grab; if (C.still > 1.2) C.ran = 0; if (_gw.keys.has('shift')) { const P = gardenLeapPlan(x, y, kv[0], kv[1], true, true); if (P.kind === 'drop' || P.kind === 'leap') { /* (its way is clear: gardenLeapPlan) */ gardenLeapGo(P); return true; } return stay && (_clBank(x, y, g, kv[0], kv[1], true) || _clThin(x, y, kv[0], kv[1])); } return stay && (_clBank(x, y, g, kv[0], kv[1]) || _clThin(x, y, kv[0], kv[1]));   /* (over a brink too: only who stands at it and goes on pushing) */
}
/** The ring beside you: only while there is something to say. */
function _clRing(dt) {
  const C = _cl, low = C.out || C.st < CLIMB.low; C.full = C.st >= .999 ? C.full + dt : 0; const show = C.full < .45 && _gw.on && !!_clW(); if (!show) { if (C.shown) { C.shown = false; if (C.el) C.el.classList.remove('is-on'); } return; }
  const host = _gw.box; if (!host) return; if (!C.el || !C.el.isConnected || C.el.parentNode !== host) { if (C.el) C.el.remove(); C.el = document.createElement('div'); C.el.className = 'gd-breath'; C.el.setAttribute('aria-hidden', 'true'); C.el.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5" pathLength="1"/></svg>'; host.appendChild(C.el); C.arc = C.el.querySelectorAll('circle')[1]; C.at = ''; }
  const p = _clW().beside(.55, 1.05); if (p) C.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; const k = C.st.toFixed(3) + (low ? 'l' : ''); if (C.at !== k) { C.at = k; C.arc.style.strokeDasharray = `${C.st.toFixed(3)} 2`; C.el.classList.toggle('is-low', low); } if (!C.shown) { C.shown = true; C.el.classList.add('is-on'); }
}
