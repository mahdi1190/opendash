/* ============================================================
   A FLOOR THAT MOVES. What carries you is ground that goes somewhere: you walk on to it, walk about, jump, sit, use things, and walk or jump off
   whenever you like, moving or not. Nothing holds you and no key is taken.

   A ride (94-garden-ride-1core.js) becomes a floor by saying what of it can be stood on:
     R.floor = [ for each part { rects: [[x0, x1, z0, z1, y, { gate: [nx, nz], open: 1 }], ...], hull: [hx, hz], top } ]
       rects   where the middle of a body may be, in the part's own measures (x its left, z forward, y above its foot); they touch or lie over one another
       gate    the side of that piece where you walk on and off;  open: over its edge you may jump (an open platform, a basket's rim), never through a wall
       sure    over that edge only with a jump taken while you press against it (high up nobody goes over by chance)
       rim     how far from the middle a round floor ends: past that you step off it, and on to it, anywhere
       up      [axis 0 x | 1 z, its height at the far side]: a gangway, a stair;  to: [x0, x1] its two sides at the far end: a bow
       side(z), slabs  (if there) half her width at z, where she is not a box; a deck over another one ([x0, x1, z0, z1, y]): nobody falls or jumps through it
       hull    half its width and length: nobody walks into it from outside;  top: how high it stands
       ok(R, car, T)  (if there) whether the gates are open now
   Where you are is kept in the floor's own measures (_fl.on.lx, lz) and is worked out into the world once a picture, with the floor's own place in that picture:
   you never slide on it. It is told to a friend in the same measures (gl:go fl: 'ride_car_part_lx_lz', hundredths), so you do not tremble on their screen either.
     gardenFloorOn()               null or { R, car, part, lx, lz, y }: what is under you
     gardenFloorMove(dx, dy)       your step, asked first by _gwMoveBy: true, false, or null: nothing to do with a floor
     gardenFloorY()                how high the floor under you is
     gardenFloorCarry(dt)          once a picture (gardenRidePicture)
     gardenFloorTell(fn, on)       fn(dx, dz, dh, turn): the lens and the body are carried along
     gardenFloorHear(A, ev)        a friend's step on one
   ============================================================ */
const _fl = { on: null, slip: null, near: [], tell: new Set(), y: 0, seat: null }, _flG = {}, _flP = {}, _flQ = {};
const gardenFloorOn = () => _fl.on, gardenFloorY = () => _fl.y;
function gardenFloorTell(fn, on) { if (on) _fl.tell.add(fn); else _fl.tell.delete(fn); }
/** (lx, ly, lz) of a part standing at g, in the world. */
function _flWorld(g, lx, ly, lz, out) { const c = Math.cos(g.yaw), s = Math.sin(g.yaw), p = g.pitch || 0, z = p ? lz * Math.cos(p) - ly * Math.sin(p) : lz; out.x = g.x + lx * c + z * s; out.z = g.z - lx * s + z * c; out.y = g.y + (p ? ly * Math.cos(p) + lz * Math.sin(p) : ly); return out; }
function _flLocal(g, x, z, out) { const c = Math.cos(g.yaw), s = Math.sin(g.yaw), dx = x - g.x, dz = z - g.z; out.x = dx * c - dz * s; out.z = dx * s + dz * c; return out; }
const _flPose = (R, car, part, out) => { const g = R.place(car, part, _rideT(R, car), out || {}); return g; };
const _flL = (r, z) => { const t = r[5] && r[5].to; return t ? r[0] + (t[0] - r[0]) * Math.max(0, Math.min(1, (z - r[2]) / (r[3] - r[2]))) : r[0]; }, _flR = (r, z) => { const t = r[5] && r[5].to; return t ? r[1] + (t[1] - r[1]) * Math.max(0, Math.min(1, (z - r[2]) / (r[3] - r[2]))) : r[1]; }, _flWide = (F, z) => (F.side ? F.side(z) : F.hull[0]);
/** A deck between the height you are at and one below it. */
const _flSlab = (F, x, z, h, y) => { if (F.slabs) for (const b of F.slabs) if (b[4] < h + .1 && b[4] > y + .42 && x > b[0] && x < b[1] && z > b[2] && z < b[3]) return true; return false; };
/** The piece of floor under (x, z), the highest of them, or null. */
function _flRect(F, x, z, m, L, h) { m = m || 0; let b = null, by = -1e9; for (const r of L || F.all || F.rects) if (z >= r[2] - m && z <= r[3] + m && x >= _flL(r, z) - m && x <= _flR(r, z) + m) { const y = _flAt(r, x, z); if (y > by && (h == null || y < h + .42)) { b = r; by = y; } } return b; }   // (h: how high your feet are: what is over that is another deck)
/** The piece a step leads to: never a drop. */
function _flNext(F, x, z, h) { const r = _flRect(F, x, z, 0, null, h); return r && h - _flAt(r, x, z) > .42 ? null : r; }
/** How high a piece is there: level, or rising along x or z ({ up: [axis 0 | 1, height at its far side] }: a gangway, a stair). */
function _flAt(r, x, z) { const u = r[5] && r[5].up; if (!u) return r[4]; const a = u[0] ? 2 : 0, k = ((u[0] ? z : x) - r[a]) / ((r[a + 1] - r[a]) || 1); return r[4] + (u[1] - r[4]) * Math.max(0, Math.min(1, k)); }
/** The nearest place on it to (x, z). */
function _flFit(F, x, z, L, h) { let b = null, bd = 1e9; for (const r of L || F.all || F.rects) { const Z = Math.max(r[2], Math.min(r[3], z)), X = Math.max(_flL(r, Z), Math.min(_flR(r, Z), x)), d = Math.hypot(X - x, Z - z) + (h != null && Math.abs(_flAt(r, X, Z) - h) > .42 ? 40 : 0); if (d < bd) { bd = d; b = [X, Z, r]; } } return b; }
const _flHop = () => typeof _lp !== 'undefined' && _lp.r && _lp.r.free ? _lp.r : null, _flFeet = () => { const h = _flHop(); return h ? h.z : _rideFeet(_gw.px, _gw.py * RIDE_ZS); };

/* ---------- on and off ---------- */
function gardenFloorGet(R, car, part, lx, lz, h) {
  const F = R.floor[part], r = _flRect(F, lx, lz, .02, null, h) || _flFit(F, lx, lz, null, h)[2], ry = _flAt(r, lx, lz), s = R.state(car, _rideT(R, car), {}); _fl.on = { R, car, part, lx, lz, t: 0, at: s.stop, x: _gw.px, z: _gw.py * RIDE_ZS, ry }; _fl.slip = null; _fl.seat = null;
  const g = _fl.g = _flPose(R, car, part, _flG), w = _flWorld(g, lx, ry, lz, _flP); _gw.px = _fl.on.x = w.x; _gw.py = w.z / RIDE_ZS; _fl.on.z = w.z; _fl.y = w.y; _fl.on.yaw = g.yaw; if (typeof _tops !== 'undefined') _tops.on = false; _gw.gq = null; _gw.reach = null; _gwEnsureLoop();
  const G = _gdfG(); if (G && G.seen && !G.seen['rd.walk']) { G.seen['rd.walk'] = _gdfToday(); try { gardenToast('Walk about on board as you like, and step or jump off whenever you want.', { icon: 'smile' }); } catch (e) { /* quiet */ } } return true;
}
/** You are off it, at (x, z), and go on as fast as it was going until your feet have caught up. */
function _flLeave(x, z, still) {
  const O = _fl.on; if (!O) return; _fl.on = null; _ride.keys.clear(); _fl.drop = _flHop() && _fl.y - _rideH(x, z) > 3.6 ? 1 : 0; _gw.px = x; _gw.py = z / RIDE_ZS; const v = Math.hypot(O.vx || 0, O.vz || 0); _fl.slip = !still && v > .5 ? { x: O.vx, z: O.vz } : null; _gw.gq = null; _gw.reach = null; _gw.frameGrid = null; _ridePay(O); _gwSaveSoon(); _rideHud();
}
/** May you stand where you step to? The place itself, else the nearest within a stride. In the air: wherever the jump goes, it comes down by its own rules. */
function _flGround(x, z) { if (_flHop() && (_rideLayer() !== 1 || _gwFree(x, z / RIDE_ZS))) return { x, y: z / RIDE_ZS };   /* (under the ground there is no swimming in a covered canal: on to its bank if that is near, else back aboard) */ const real = typeof gardenFeetOn === 'function' && gardenFeetOn(); if (real ? gardenFeetFree(x, z / RIDE_ZS, -.02) : _gwFree(x, z / RIDE_ZS)) return { x, y: z / RIDE_ZS }; const f = _gwNearestFreePt(x, z / RIDE_ZS, 2); return f && Math.hypot(f.x - x, f.y * RIDE_ZS - z) < 1.3 ? f : null; }

/* ---------- a step ---------- */
function gardenFloorMove(dx, dy) {
  const O = _fl.on; if (!O) return _fl.near.length ? _flFrom(dx, dy) : null; if (_ride.on) return false;
  const F = O.R.floor[O.part], g = _fl.g, c = Math.cos(g.yaw), s = Math.sin(g.yaw), wz = dy * RIDE_ZS, lx = dx * c - wz * s, lz = dx * s + wz * c, n = Math.max(1, Math.ceil(Math.hypot(lx, lz) / .06)), H = _flHop(), open = !F.ok || F.ok(O.R, O.car, _rideT(O.R, O.car)); let moved = false;
  for (let i = 0; i < n; i++) {
    const x0 = O.lx, z0 = O.lz, x = x0 + lx / n, z = z0 + lz / n, r0 = _flRect(F, x0, z0, .02, null, O.ry), high = H ? H.z - _fl.y : 0; let r = _flRect(F, x, z, 0, null, O.ry); if (r) { const y = _flAt(r, x, z); if (O.ry - y > .42 && (!H || _flSlab(F, x, z, O.ry, y))) r = null; } if (r) { O.lx = x; O.lz = z; O.ry = _flAt(r, x, z); O.over = false; moved = true; continue; }
    const q = r0 && r0[5] || {}; let off = open && (q.rim ? Math.hypot(x, z) > q.rim - .1 && Math.hypot(x, z) > Math.hypot(x0, z0) : q.gate && (q.gate[0] ? (x - (q.gate[0] > 0 ? r0[1] : r0[0])) * q.gate[0] > 0 : (z - (q.gate[1] > 0 ? r0[3] : r0[2])) * q.gate[1] > 0));
    if (!H) { O.push = performance.now(); O.pushN = _fl.n; } else if (O.hop !== H) { O.hop = H; O.hopOut = (performance.now() - (O.push || -1e9) < 160 || _fl.n - O.pushN < 3 /* (on a slow page one picture lasts longer than that) */) && !!r0 && Math.min(x0 - r0[0], r0[1] - x0, z0 - r0[2], r0[3] - z0) < .08; } if (!off && H && (O.over || q.open && high > (F.slabs && _flSlab(F, x0, z0, 99, O.ry) ? .1 : .28) /* (under a deck there is only room for half a jump) */ && (!q.sure || O.hopOut))) { O.over = true; if (Math.abs(x) < _flWide(F, z) + .16 && Math.abs(z) < F.hull[1] + .16) { O.lx = x; O.lz = z; moved = true; continue; } off = true; }
    if (off) { const w = _flWorld(g, x, 0, z, _flQ), to = _flGround(w.x, w.z); if (to) { _flLeave(to.x, to.y * RIDE_ZS); return true; } }
    const rx = _flNext(F, x, z0, O.ry), rz = _flNext(F, x0, z, O.ry); if (rx && Math.abs(lx) > 1e-6) { O.lx = x; O.ry = _flAt(rx, x, z0); moved = moved || Math.abs(lx / n) > .002; } else if (rz && Math.abs(lz) > 1e-6) { O.lz = z; O.ry = _flAt(rz, x0, z); moved = moved || Math.abs(lz / n) > .002; }
    else { /* square into the end of a side: along it towards the way through, as round a door post */ const f = _flFit(F, x, z, null, O.ry), ex = f[0] - x0, ez = f[1] - z0, l = Math.hypot(ex, ez), st = Math.hypot(lx, lz) / n; if (l > .004 && l < st * 1.6) { O.lx = f[0]; O.lz = f[1]; O.ry = _flAt(f[2], f[0], f[1]); moved = true; } else { const w = _flBeside(F, x0, z0, lx, lz, O.ry); if (!w) break; const k = Math.min(st * .8, Math.abs(w)) * Math.sign(w); if (Math.abs(lx) > Math.abs(lz)) O.lz += k; else O.lx += k; const b = _flRect(F, O.lx, O.lz, .01, null, O.ry); if (b) O.ry = _flAt(b, O.lx, O.lz); moved = true; } }
  }
  _flStand(); return moved;
}
/** Pressing straight at the end of a bench with a way past it close by: how far to the side that way is, or 0. */
function _flBeside(F, x, z, dx, dz, h) {
  const ax = Math.abs(dx) > Math.abs(dz); if (Math.min(Math.abs(dx), Math.abs(dz)) > .5 * Math.max(Math.abs(dx), Math.abs(dz))) return 0; const e = Math.sign(ax ? dx : dz), ok = (o, f) => { const r = _flRect(F, ax ? x + e * f : x + o, ax ? z + o : z + e * f, 0, null, h); return r && Math.abs(_flAt(r, ax ? x + e * f : x + o, ax ? z + o : z + e * f) - h) < .42; };
  for (const s of [1, -1]) if (!ok(s * .04, 0) && !ok(s * .02, 0)) continue; else for (let o = .05; o < .75; o += .05) { if (!ok(s * o, 0)) break; if (ok(s * o, .12) && ok(s * o, .4)) { let b = s * (o + .03); if (!ok(b, .12)) b = s * o; const other = _flBesideNear(ok, -s, o); return other || b; } }
  return 0;
}
const _flBesideNear = (ok, s, m) => { for (let o = .05; o < m; o += .05) { if (!ok(s * o, 0)) return 0; if (ok(s * o, .12) && ok(s * o, .4)) return s * o; } return 0; };
/** What of it can be stood on now: its own pieces and those that are only there for a while. */
function _flAll(R, car, part, g) { const F = R.floor[part]; if (F.extra) { const M = F.extra(R, car, _rideT(R, car), g); F.all = M && M.length ? F.rects.concat(M) : null; } }
/** Where you are on it, in the world, with the floor as it is in this picture. */
function _flStand() { const O = _fl.on, w = _flWorld(_fl.g, O.lx, O.ry, O.lz, _flP); O.x = _gw.px = w.x; O.z = w.z; _gw.py = w.z / RIDE_ZS; _fl.y = w.y; }
/** Past its side altogether: off it. */
function _flOut(O) { const h = O.R.floor[O.part].hull; if (Math.abs(O.lx) < _flWide(O.R.floor[O.part], O.lz) + .15 && Math.abs(O.lz) < h[1] + .15) return false; const w = _flWorld(_fl.g, O.lx, 0, O.lz, _flQ), to = _flGround(w.x, w.z); if (!to) { _flLand(O, true); return false; } _flLeave(to.x, to.y * RIDE_ZS); return true; }
/** Come down on its rim out of a jump: back on the boards (whoever goes past the rim is off it before this). */
function _flLand(O, again) {
  const F = O.R.floor[O.part]; if (F.side && !again && Math.abs(O.lx) < _flWide(F, O.lz) - .12 && Math.abs(O.lz) < F.hull[1] - .3) { let b = null, bd = .7; for (const r of F.all || F.rects) { const Z = Math.max(r[2], Math.min(r[3], O.lz)), X = Math.max(_flL(r, Z), Math.min(_flR(r, Z), O.lx)), y = _flAt(r, X, Z), d = Math.hypot(X - O.lx, Z - O.lz); if (y < O.ry + .42 && d < bd && !(O.ry - y > .42 && _flSlab(F, O.lx, O.lz, O.ry, y))) { bd = d; b = [X, Z, y]; } } if (b) { O.lx = b[0]; O.lz = b[1]; O.ry = b[2]; O.over = false; return; } }
  const f = _flFit(O.R.floor[O.part], O.lx, O.lz, null, O.ry); O.over = false; const ex = O.lx - f[0], ez = O.lz - f[1], l = Math.hypot(ex, ez), h = O.R.floor[O.part].hull; if (l > .17 && !again) { if (Math.abs(ex) > Math.abs(ez)) O.lx = Math.sign(ex) * (_flWide(F, O.lz) + .16); else O.lz = Math.sign(ez) * (h[1] + .16); O.over = true; return; } if (l > .01) { O.lx += (f[0] - O.lx) * .999; O.lz += (f[1] - O.lz) * .999; O.ry = _flAt(f[2], f[0], f[1]); } }
/** Are you heading for a way in (its gate's side g) or only going past? Past it runs along the side: nobody is taken aboard for that. */
const _flHeads = (g, dx, dz) => -(dx * g[0] + dz * g[1]) > .5 * Math.hypot(dx, dz);
/** Pressing against its side while it stands: along it to the nearest steps, as you would go yourself. */
function _flTo(N, F, f, t, st, mx, mz) {
  if (F.ok && !F.ok(N.R, N.car, _rideT(N.R, N.car)) || Math.abs(N.R.state(N.car, _rideT(N.R, N.car), _fl.sq || (_fl.sq = {})).v || 0) > 1.5) return; const side = Math.abs(t.x) > Math.abs(f.x) - .05 && Math.abs(f.x) >= _flWide(F, f.z); if (!_flHeads(side ? [Math.sign(f.x), 0] : [0, Math.sign(f.z)], mx, mz)) return; let b = null, bd = 2.6;
  for (const r of F.all || F.rects) { const g = r[5] && r[5].gate; if (!g || (side ? g[0] * f.x <= 0 : g[1] * f.z <= 0)) continue; const m = side ? (r[2] + r[3]) / 2 - f.z : (r[0] + r[1]) / 2 - f.x; if (Math.abs(m) < bd) { bd = Math.abs(m); b = m; } }
  if (b != null) { const go = Math.sign(b) * Math.min(Math.abs(b), st); if (side) t.z = f.z + go; else t.x = f.x + go; }
}
/** The way in right before your feet while you press towards it. Its side holds you a hand's breadth off, and one step in one picture is shorter than that (a slow walk, a quick screen): without this you stood before an open door for ever. */
function _flSill(F, x, z, dx, dz) { for (const r of F.all || F.rects) { const g = r[5] && r[5].gate; if (!g || !_flHeads(g, dx, dz)) continue; if (x > _flL(r, z) - .08 && x < _flR(r, z) + .08 && z > r[2] - .08 && z < r[3] + .08) return r; } return null; }
/** You walk somewhere (a click) and it only stands in the way: you go round it. Where you walk to is on it: that is how you get on. */
const _flPast = (N, F) => { const P = _gw.path; if (!P || !P.length || _gw.keys.size) return false; const e = P[P.length - 1], t = _flLocal(N.g, e.x, e.y * RIDE_ZS, {}); _fl.end = t; return !(Math.abs(t.x) < F.hull[0] + .05 && Math.abs(t.z) < F.hull[1] + .05) && !_flRect(F, t.x, t.z, .12); };   // (its gangway is a part of it)
/** Along its side to the end that is the shorter way round. */
function _flRound(F, f, t, st) { const e = _fl.end, side = Math.abs(f.x) >= _flWide(F, f.z) && Math.abs(f.z) < F.hull[1] + .13, k = side ? 'z' : 'x', m = (side ? F.hull[1] : F.hull[0]) + .2, up = Math.abs(m - f[k]) + Math.abs(m - e[k]), dn = Math.abs(-m - f[k]) + Math.abs(-m - e[k]); t[k] = f[k] + (up <= dn ? st : -st); }
/** From the ground: on to it by a gate or out of the air, never into its side. */
function _flFrom(dx, dy) {
  if (_fl.busy || _ride.on) return null; const x0 = _gw.px, z0 = _gw.py * RIDE_ZS; let x = x0 + dx, z = z0 + dy * RIDE_ZS, bent = false, feet = null; const H = _flHop();
  for (const N of _fl.near) {
    const F = N.R.floor[N.part], t = _flLocal(N.g, x, z, {}); if (Math.abs(t.x) > F.hull[0] + (F.extra ? 3 : .5) || Math.abs(t.z) > F.hull[1] + .5) continue; if (feet == null) feet = _flFeet(); _flAll(N.R, N.car, N.part, N.g); const past = !H && _flPast(N, F);   /* (a gangway reaches further out than her side) */ const r = _flRect(F, t.x, t.z, 0, null, feet - N.g.y + .3), q = _flLocal(N.g, x0, z0, {}), sx = t.x - q.x, sz = t.z - q.z;
    if (!past && r && (H || !(r[5] && r[5].gate) || _flHeads(r[5].gate, sx, sz))) { const ry = _flAt(r, t.x, t.z), y = _flWorld(N.g, t.x, ry, t.z, _flQ).y; if (r[5] && (r[5].gate || r[5].rim) && (!F.ok || F.ok(N.R, N.car, _rideT(N.R, N.car))) && y - feet < .66 && y - feet > -1.3 || H && (r[5] && (r[5].open || r[5].gate || r[5].rim)) && feet > y - .15) { gardenFloorGet(N.R, N.car, N.part, t.x, t.z, ry); return true; } }
    if (!past) { const k = _flSill(F, t.x, t.z, sx, sz); if (k && (!F.ok || F.ok(N.R, N.car, _rideT(N.R, N.car)))) { const X = Math.max(k[0], Math.min(k[1], t.x)), Z = Math.max(k[2], Math.min(k[3], t.z)), ry = _flAt(k, X, Z), y = _flWorld(N.g, X, ry, Z, _flQ).y; if (y - feet < .66 && y - feet > -1.3) { gardenFloorGet(N.R, N.car, N.part, X, Z, ry); return true; } } }
    const mx = _flWide(F, t.z) + .13, mz = F.hull[1] + .13; if (Math.abs(t.x) >= mx || Math.abs(t.z) >= mz || feet > N.g.y + F.top || feet < N.g.y - 1.1) continue; const f = _flLocal(N.g, x0, z0, _flQ); if (Math.abs(f.x) < mx - .02 && Math.abs(f.z) < mz - .02) continue;   // (it has come over where you stood: you are put aside, _rideAside)
    if (Math.abs(f.x) >= mx - .02 && !(Math.abs(f.z) >= mz - .02 && Math.abs(f.z) - mz > Math.abs(f.x) - mx)) t.x = Math.sign(f.x) * (mx + .002); else t.z = Math.sign(f.z) * (mz + .002); if (past) _flRound(F, f, t, Math.hypot(dx, dy * RIDE_ZS)); else _flTo(N, F, f, t, Math.hypot(dx, dy * RIDE_ZS), sx, sz); const w = _flWorld(Object.assign({}, N.g, { pitch: 0 }), t.x, 0, t.z, _flP); x = w.x; z = w.z; bent = true;
  }
  if (!bent) return null; _fl.busy = true; try { return Math.hypot(x - x0, z - z0) > 1e-4 && _gwMoveBy(x - x0, (z - z0) / RIDE_ZS); } finally { _fl.busy = false; }
}

/** It has come over where you are: out past the nearest side of its own hull, quicker than it comes. */
function _flAside(R, car, part, x, z, dt) {
  const F = R.floor[part], g = _flPose(R, car, part, _fl.as || (_fl.as = {})); if (Math.hypot(x - g.x, z - g.z) > F.hull[1] + 1) return false; const t = _flLocal(g, x, z, {}), mx = _flWide(F, t.z) + .14, mz = F.hull[1] + .14, ix = mx - Math.abs(t.x), iz = mz - Math.abs(t.z); if (ix <= .005 || iz <= .005) return false; const feet = _flFeet(); if (feet > g.y + F.top || feet < g.y - 1.1) return false;
  const st = dt * 6, sx = t.x < 0 ? -1 : 1, sz = t.z < 0 ? -1 : 1, flat = Object.assign({}, g, { pitch: 0 }), go = (a, b) => { const w = _flWorld(flat, a, 0, b, _flQ); if (!_gwFree(w.x, w.z / RIDE_ZS) && !(ix > .4 && iz > .4)) return false; _gw.px = w.x; _gw.py = w.z / RIDE_ZS; return true; };
  const X = () => go(t.x + sx * Math.min(ix, st), t.z), Z = () => go(t.x, t.z + sz * Math.min(iz, st)); return (iz < ix ? Z() || X() : X() || Z()) || go(t.x - sx * st, t.z);   // (a quay on that side: the other way)
}
/* ---------- once a picture ---------- */
/** The same ride, built a second time (a page just opened): whoever stands on it stands on the new one. */
function _flSame(o) { const R = _ride.rides.get(o.R.id); if (R && R !== o.R && R.floor && R.floor[o.part] && o.car < R.cars && (R.layer || 0) === (o.R.layer || 0)) o.R = R; return R === o.R; }
function gardenFloorCarry(dt) { _fl.n = (_fl.n || 0) + 1;
  const L = typeof _rideLayer === 'function' ? _rideLayer() : 0, O = _fl.on; let dx = 0, dz = 0, dh = 0, turn = 0, any = false; const wdt = Math.max(.001, _ride.adv || dt || .016);
  if (O) {
    if (!_flSame(O) || (O.R.layer || 0) !== L || Math.hypot(_gw.px - O.x, _gw.py * RIDE_ZS - O.z) > .4) { _fl.on = null; _rideHud(); }   // (it is gone, or something put you elsewhere: a door, a story, a map)
    else {
      const x = O.x, z = O.z, y = _fl.y; _fl.g = _flPose(O.R, O.car, O.part, _flG); _flAll(O.R, O.car, O.part, _fl.g); if (O.R.floor[O.part].extra && !O.over && !_flHop()) { const F = O.R.floor[O.part]; if (!_flRect(F, O.lx, O.lz, .03, null, O.ry)) { const f = _flFit(F, O.lx, O.lz, null, O.ry); const l = Math.hypot(f[0] - O.lx, f[1] - O.lz), k = l > .001 ? Math.min(1, dt * 3 / l) : 1; O.lx += (f[0] - O.lx) * k; O.lz += (f[1] - O.lz) * k; if (k === 1) O.ry = _flAt(f[2], f[0], f[1]); } } if (O.over) { const H = _flHop(); if (!H) _flLand(O); else if (H.vz < 0) { const f = _flFit(O.R.floor[O.part], O.lx, O.lz, null, O.ry), ex = f[0] - O.lx, ez = f[1] - O.lz, l = Math.hypot(ex, ez), k = l > .001 ? Math.min(1, dt * 2.6 / l) * (l > .17 ? -1 : 1) /* (more than half over it: over and down, never back through its side) */ : 0; O.lx += ex * k; O.lz += ez * k; } } if (O.over && _flOut(O)) return gardenFloorCarry(dt); _flStand(); dx = O.x - x; dz = O.z - z; dh = _fl.y - y; turn = Math.atan2(Math.sin(_fl.g.yaw - O.yaw), Math.cos(_fl.g.yaw - O.yaw)); O.yaw = _fl.g.yaw; O.t += dt; any = true;
      const k = Math.min(1, wdt * 12); O.vx = (O.vx || 0) + (dx / wdt - (O.vx || 0)) * k; O.vz = (O.vz || 0) + (dz / wdt - (O.vz || 0)) * k; const H = _flHop(); if (H) { H.z += dh; H.top += dh; H.g0 += dh; const F = O.R.floor[O.part]; if (F.slabs && H.vz > 0 && _flSlab(F, O.lx, O.lz, 99, O.ry) && H.z - _fl.y > .14) H.vz = 0; H.b = Object.assign({}, H.b, { x: _gw.px, y: _gw.py, g: H.z }); }
      if (turn && typeof _gmv !== 'undefined') { const d = turn * 180 / Math.PI; if (_gmv.h != null) _gmv.h -= d; if (_gmv.want != null) _gmv.want -= d; }
      const P = _gw.path; if (P && P.length) { if (_fl.path !== P) _flWay(P); for (const q of _fl.pts || []) if (q.l) { const w = _flWorld(_fl.g, q.l[0], 0, q.l[1], _flQ); q.x = w.x; q.y = w.z / RIDE_ZS; } } else _fl.path = null;
      if ((_ride.hudT -= dt) <= 0) { _ride.hudT = .2; _rideHud(); }
    }
  } else if (_ride.on && !_ride.on.leave && _ride.me && _ride.on.t > (_ride.on.hop || .5) && !(_ride.on.hopT && _ride.on.t - _ride.on.hopT < .6)) {   // (sat down: the seat's own place in this picture)
    const M = _ride.me, x = M.x, z = M.z, y = M.y, R = _ride.on.R; if (_ride.rides.get(R.id) === R && gardenRideSeat(R, _ride.on.car, _ride.on.seat, M)) { dx = M.x - x; dz = M.z - z; dh = M.y - y; if (Math.hypot(dx, dz) < 6) { any = true; _gw.px = M.x; _gw.py = M.z / RIDE_ZS; } }
  }
  // the ones close enough to step on to
  const N = _fl.near; let n = 0; gardenRideLeapt(_gw.px, _gw.py * RIDE_ZS); if (typeof _gw !== 'undefined' && _gw.on && _gw.px < GARDEN_ROOM_X) for (const R of _ride.rides.values()) { if (!R.floor || (R.layer || 0) !== L || gardenRests(R)) continue; for (let c = 0; c < R.cars; c++) for (let p = 0; p < R.floor.length; p++) { const F = R.floor[p]; if (!F || gardenRideYet(R.w9, c * 8 + p)) continue; const q = N[n] || (N[n] = { g: {} }); _flPose(R, c, p, q.g); const far = Math.hypot(q.g.x - _gw.px, q.g.z - _gw.py * RIDE_ZS) - F.hull[1] - 3; gardenRideGap(R, 'w9', c * 8 + p, far); if (far > 0) continue; q.R = R; q.car = c; q.part = p; n++; } } N.length = n;
  if (any) for (const f of _fl.tell) f(dx, dz, dh, turn);
}
/** Friends on theirs, each by themselves. */
function gardenFloorFriends(dt) { const wdt = Math.max(.001, _ride.adv || dt || .016); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.flo && A.flTold) { if (A.rd) A.flTold = null; else if (!A.away && !A.rm && !A.leap6 && _ride.rides.has(A.flTold.slice(0, A.flTold.indexOf('_')))) gardenFloorHear(A, { fl: A.flTold }); /* (they were on it when last heard, and it is here again) */ } else if (A.flo && !gardenRests(A)) try { _flFriend(A, wdt); } catch (e) { gardenFriendAfresh(A, gardenStumbles(A, e, 'friend on a floor')); } }
/** A click: to a place on board, or to the way out and on from there while it stands. */
function _flWay(P) {
  const O = _fl.on, F = O.R.floor[O.part], end = P[P.length - 1], t = _flLocal(_fl.g, end.x, end.y * RIDE_ZS, {}), v = Math.hypot(O.vx || 0, O.vz || 0); _fl.path = P; _fl.pts = [];
  if (Math.abs(t.x) < F.hull[0] + .1 && Math.abs(t.z) < F.hull[1] + .1) { const f = _flFit(F, t.x, t.z), q = { x: end.x, y: end.y, l: [f[0], f[1]] }, W = _flThrough(F, O.lx, O.lz, f[0], f[1]); P.length = 0; for (const w of W) { const e = { x: 0, y: 0, l: w }; P.push(e); _fl.pts.push(e); } P.push(q); _fl.pts.push(q); return; }
  if (v > .6) { P.length = 0; _gw.then = null; return; } let b = null, bd = 1e9; for (const r of F.all || F.rects) if (r[5] && r[5].gate) { const x = r[5].gate[0] ? (r[5].gate[0] > 0 ? r[1] : r[0]) : (r[0] + r[1]) / 2, z = r[5].gate[1] ? (r[5].gate[1] > 0 ? r[3] : r[2]) : (r[2] + r[3]) / 2, d = Math.hypot(x - t.x, z - t.z); if (d < bd) { bd = d; b = [x, z, r[5].gate]; } }
  if (!b) { P.length = 0; return; } const W = _flThrough(F, O.lx, O.lz, b[0], b[1]); W.push([b[0], b[1]]); W.push([b[0] + b[2][0] * .5, b[1] + b[2][1] * .5]); const pts = W.map(l => ({ x: 0, y: 0, l })); _fl.pts = pts; P.splice(0, P.length, ...pts, { x: end.x, y: end.y });
}
/** Round the corner between two pieces of floor: the middle of each piece on the way (never more than a handful). */
function _flThrough(F, x0, z0, x1, z1, L, h0, h1) {
  L = L || F.all || F.rects; const at = (x, z, h) => { const r = _flRect(F, x, z, .01, L, h), y = r && _flAt(r, x, z); return r && !(h - y > .42) ? y : null; }, clear = (ax, az, h, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .05) || 1; for (let i = 0; i <= n; i++) { h = at(ax + (bx - ax) * i / n, az + (bz - az) * i / n, h); if (h == null) return null; } return h; }, there = h => h != null && (h1 == null || Math.abs(h - h1) < .3); if (there(clear(x0, z0, h0, x1, z1))) return [];
  let M = L === F.rects ? F.mid : null; if (!M) { M = L.map(r => { const c = (r[2] + r[3]) / 2; return [(_flL(r, c) + _flR(r, c)) / 2, c]; }); L.forEach((a, i) => { for (const b of L.slice(i + 1)) { const z = [Math.max(a[2], b[2]), Math.min(a[3], b[3])], c = (z[0] + z[1]) / 2, x = [Math.max(_flL(a, c), _flL(b, c)), Math.min(_flR(a, c), _flR(b, c))]; if (x[0] <= x[1] + .001 && z[0] <= z[1] + .001) M.push([(x[0] + x[1]) / 2, c]); } }); if (L === F.rects) F.mid = M; }
  const Q = [[x0, z0, -1, h0]], seen = new Set(); for (let k = 0; k < Q.length && k < 80; k++) { const a = Q[k]; if (there(clear(a[0], a[1], a[3], x1, z1))) { const W = []; for (let q = a; q[2] >= 0; q = Q[q[2]]) W.unshift([q[0], q[1], q[3]]); return W; } M.forEach((m, i) => { if (seen.has(i)) return; const h = clear(a[0], a[1], a[3], m[0], m[1]); if (h != null) { if (h1 == null) seen.add(i); else { const u = i + ':' + Math.round(h * 2); if (seen.has(u)) return; seen.add(u); } Q.push([m[0], m[1], k, h]); } }); } return [];
}
/** After you have stepped or jumped off something that goes: your own steps, and what is left of its pace. */
function gardenFloorSlip(dt) {
  if (_fl.drop) { const H = _flHop(); if (!H || _fl.on) _fl.drop = 0; else if (H.vz < -4.6 && typeof gardenGlideOpen === 'function') { _fl.drop = 0; const vx = H.vx / 48 + (_fl.slip ? _fl.slip.x : 0), vz = H.vy / 37.5 + (_fl.slip ? _fl.slip.z : 0), l = Math.hypot(vx, vz); _fl.slip = null; gardenGlideOpen(_gw.px, _gw.py, H.z, l > .2 ? vx / l : 1, l > .2 ? vz / l : 0, 3.2); if (gardenGliding()) _lp.r.fly.auto = 1; /* (a Space that was meant to open it does not shut it) */ return; } }   // (out of a balloon: the umbrella opens by itself, nobody drops like a stone)
  const S = _fl.slip; if (!S) return; if (_fl.on || _ride.on) { _fl.slip = null; return; } const H = _flHop(), v = Math.hypot(S.x, S.z); if (v < .35) { _fl.slip = null; return; } dt = Math.min(dt, .05); const dx = S.x * dt, dy = S.z * dt / RIDE_ZS, x = _gw.px, y = _gw.py; const ok = H ? _lpAirStep(H, dx, dy, true) : _gwMoveBy(dx, dy), k = Math.exp(-dt * (H ? .35 : 4.6)); if (!_fl.slip) return; S.x *= k; S.z *= k; if (!ok || Math.hypot(_gw.px - x, (_gw.py - y) * RIDE_ZS) < v * dt * .3) { S.x *= .4; S.z *= .4; }
}

/* ---------- seats on it ---------- */
/** The free seat you could sit down on from where you stand: { seat, d } */
function gardenFloorSeat() { const O = _fl.on; if (!O) return null; const R = O.R, W = gardenRideWho(R, O.car), P = R.parts[O.part], K = _rideSeats(P.seats); if (!K) return null; let b = null; for (let k = P.from; k < P.from + P.n; k++) { if (W.has(k)) continue; const s = K.at(k - P.from, 0, _ride.st); if (!s || !_rideSits(s.pose) || s.crew) continue; const d = Math.hypot(s.x - O.lx, s.z - O.lz) + (Math.abs(s.y - .36 - O.ry) > .6 ? 9 : 0) + (_ride.taken && _ride.taken(R, O.car, k) ? .4 : 0); if (d < .95 && (!b || d < b.d)) b = { seat: k, d }; } return b; }
/** Up from it: on your feet beside the seat, on the same floor. */
function gardenFloorRise(O) { const R = O.R, p = _ridePart(R, O.seat), K = _rideSeats(R.parts[p].seats), s = K.at(O.seat - R.parts[p].from, _rideT(R, O.car), {}), f = _flFit(R.floor[p], s.x, s.z, null, s.y - .36), t = O.t, at = O.at; _ride.on = null; _ride.me = null; _rideSay(); gardenFloorGet(R, O.car, p, f[0], f[1], s.y - .36); _fl.on.t = t; _fl.on.at = at; _fl.on.paid = O.paid; _rideHud(); return true; }

/* ---------- the word to friends ---------- */
/** What goes with a step (gartMoveTell): the floor you are on and where on it. */
function gardenFloorWire() { const O = _fl.on; if (!O || _ride.on) return ''; return O.R.id + '_' + O.car + '_' + O.part + '_' + Math.round(O.lx * 100) + '_' + Math.round(O.lz * 100) + (O.R.floor[O.part].decks ? '_' + Math.max(0, Math.round(O.ry * 10)) : ''); }
/** (it has gone out) */
function gardenFloorSaid() { const O = _fl.on; if (O && !_ride.on) { O.sx = O.lx; O.sz = O.lz; _fl.told = true; } }
/** How far you have gone since that was last said, in cells: on a floor by its own measures, and far when you have just come or gone. */
function gardenFloorFar(world) { const O = _fl.on; if (!O || _ride.on) { if (_fl.told) { if (_ride.on) return 0; _fl.told = false; return 9; } return world; } return O.sx == null ? 9 : Math.hypot(O.lx - O.sx, O.lz - O.sz); }
/** A friend has stood up on it: on their feet beside the seat, before their first step is heard. */
function gardenFloorUp(A, d) { const R = _ride.rides.get(d.id); if (!R || !R.floor || A.flo) return; const p = _ridePart(R, d.seat), F = R.floor[p], K = F && _rideSeats(R.parts[p].seats); if (!K || d.car >= R.cars) return; const s = K.at(d.seat - R.parts[p].from, _rideT(R, d.car), {}), t = _flFit(F, s.x, s.z, null, s.y - .36); A.flo = { R, car: d.car, part: p, lx: t[0], lz: t[1], tx: t[0], tz: t[1], v: 1, at: performance.now(), g: _flPose(R, d.car, p, {}) }; A.tx = A.ty = null; A.way = null; }
/** A friend's step. True: it was on a floor, and is dealt with. */
function gardenFloorHear(A, ev) {
  const m = typeof ev.fl === 'string' && /^([A-Za-z0-9-]{1,24})_(\d{1,2})_(\d)_(-?\d{1,4})_(-?\d{1,4})(?:_(\d{1,3}))?$/.exec(ev.fl), R = m && _ride.rides.get(m[1]); if (!R || !R.floor || +m[2] >= R.cars || !R.floor[+m[3]]) { A.flTold = m && !R ? ev.fl : null; if (A.flo) { A.flo = null; A.moving = false; } return false; }
  const car = +m[2], part = +m[3], F = R.floor[part], tx = Math.max(-F.hull[0] - .4, Math.min(F.hull[0] + .4, m[4] / 100)), tz = Math.max(-F.hull[1] - .4, Math.min(F.hull[1] + .4, m[5] / 100)), o = A.flo, now = performance.now(); if (typeof gartMoveTold === 'function') gartMoveTold(A, ev);
  if (o && o.R === R && o.car === car && o.part === part) { const gap = Math.max(60, Math.min(600, now - o.at)) / 1000; o.v = Math.max(.6, Math.min(7, Math.hypot(tx - o.lx, tz - o.lz) / gap)); o.tx = tx; o.tz = tz; o.at = now; }
  else { const g = _flPose(R, car, part, {}), l = _flLocal(g, A.x, A.y * RIDE_ZS, {}), far = Math.hypot(l.x - tx, l.z - tz) > 3; A.flo = { R, car, part, lx: far ? tx : l.x, lz: far ? tz : l.z, tx, tz, v: 4, at: now, g }; if (A.sit || A.actId) { A.sit = false; _gllEmoteStop(A); } }
  A.flTold = ev.fl; const f = A.flo; if (m[6] != null) f.h = m[6] / 10; const on = typeof trkHear === 'function' && trkHear(A, m[1] + '_' + car + '_' + part, ev, tx, tz, f.lx, f.lz, m[6] != null ? m[6] / 10 : null, f.ry); if (!on && A.trk) A.trk.on = false;   // (as on the ground: 94-garden-live-1track.js)
  A.tx = A.ty = null; A.way = null; A.drift = null; A.stationaryPosition = null; A.goLater = null; if (A.then) A.then = null; return true;
}
function _flFriend(A, dt) {
  const o = A.flo; if (!_flSame(o) || A.away || A.rm) { A.flo = null; return; } if (A.rd) { A.flo = null; return; } const yaw = o.g.yaw, g = _flPose(o.R, o.car, o.part, o.g), turn = Math.atan2(Math.sin(g.yaw - yaw), Math.cos(g.yaw - yaw)); if (turn) { o.turn = (o.turn || 0) + turn; if (A.hd != null) A.hd -= turn * 180 / Math.PI; } const K = A.trk && A.trk.on && A.trk.key === o.R.id + '_' + o.car + '_' + o.part ? trkStep(A, dt, o.lx, o.lz, (x, z) => !!_flRect(o.R.floor[o.part], x, z, .04)) : null, dx = (K ? K.x : o.tx) - o.lx, dz = (K ? K.y : o.tz) - o.lz, d = Math.hypot(dx, dz), st = K ? d : Math.min(d, Math.max(o.v, d * 4) * dt); if (K) { o.lx = K.x; o.lz = K.y; } else if (d > 1e-4) { o.lx += dx / d * st; o.lz += dz / d * st; }
  // (how high they are on it is told with the place and goes along the same track: the piece under them at that height, or that height itself; never the highest deck over that spot)
  const F = o.R.floor[o.part]; _flAll(o.R, o.car, o.part, g); const th = F.decks ? K && K.h != null ? K.h : o.h != null ? o.h : null : null, r = _flRect(F, o.lx, o.lz, .06, null, th), f = r || _flFit(F, o.lx, o.lz, null, th)[2], py = _flAt(f, o.lx, o.lz), fy = th != null && Math.abs(py - th) > .42 ? th : py; o.ry = o.ry == null ? fy : o.ry + (fy - o.ry) * Math.min(1, dt * 14); const w = _flWorld(g, o.lx, o.ry, o.lz, _flQ); /* (added up, not set: the game may take two steps between two pictures, and a figure that was carried for only one of them falls behind a fast tram) */ if (o.wx == null) o.dx = o.dz = 0; else { o.dx = (o.dx || 0) + w.x - A.x; o.dz = (o.dz || 0) + w.z - A.y * RIDE_ZS; } const own = st / Math.max(dt, .004); o.ux = d > 1e-4 ? dx / d * st : 0; o.uz = d > 1e-4 ? dz / d * st : 0; { const c = Math.cos(g.yaw), s = Math.sin(g.yaw), sx = o.ux * c + o.uz * s, sz = -o.ux * s + o.uz * c; o.dx -= sx; o.dz -= sz; } o.wx = w.x; A.x = w.x; A.y = w.z / RIDE_ZS; o.y = w.y; const on = own > .35; if (on !== A.moving) { A.moving = on; A.key = ''; }
}
/* Something to steer or pull on board has keys of its own (R.steer: { key: what }), beside those you walk with: nothing is taken from you. */
if (typeof document !== 'undefined' && document.addEventListener) for (const w of ['keydown', 'keyup']) document.addEventListener(w, (ev) => { const O = _fl.on, S = O && O.R.steer, k = S && typeof ev.key === 'string' && S[ev.key.toLowerCase()]; if (!k) return; if (w === 'keyup') { _ride.keys.delete(k); return; } if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || ev.target && ev.target.isContentEditable) return; ev.preventDefault(); ev.stopPropagation(); _ride.keys.add(k); }, true);
