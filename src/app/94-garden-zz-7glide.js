/* ============================================================
   THE UMBRELLA. Up on anything high, jump, and press Space again
   in the air: the umbrella opens and you glide. The arrows steer,
   Shift noses down and goes faster, Space shuts it and you drop.
   Warm air over a chimney carries you up; a tree top bounces you.
   You come down on whatever is below: grass, a roof, the sea.
   Running off a cliff with Space opens it at once; off a wall you
   are climbing, jump away from it first.
   Nothing here knows a place. While it lasts it is one of the
   leaps (_lp.r, kind 'glide', 94-garden-zz-7leap.js), so whatever
   waits for a leap to end waits for this too; friends see it as a
   string of short straight ones ('mv').
   FEATHERS ON THE WIND: every day a few lines of them hang off
   high places, in the same air on every screen. All of a line in
   one glide pays. src/vale3d/77-brolly.js draws both.
   ============================================================ */
const GLIDE = Object.freeze({ open: 1.05, v: 3.9, idle: 3.1, fast: 6, sink: .8, dive: 2.1, turn: 2.3, up: 2.1, warm: 1.7, warmTop: 7.5, say: .5, feathers: 5, step: 1.75, far: 24 });
const _glw = { list: [], day: '', t: -9, spots: new Map(), run: null, hintT: 0 };
Object.assign(_gsSfx, {
  brolly: (c, o, t, R) => { _gsHiss(c, o, t, { f: 420, f2: 1500, q: .7, a: .03, d: .2, peak: .16 }); _gsTone(c, o, t + .05, { f: 150, f2: 90, a: .006, d: .14, peak: .12 }); _gsHiss(c, o, t + .1, { f: 700, f2: 380, q: .5, a: .12, d: .9, peak: .05 }); },
  brollyshut: (c, o, t) => { _gsHiss(c, o, t, { f: 1300, f2: 420, q: .7, a: .02, d: .16, peak: .11 }); },
  updraft: (c, o, t) => { _gsHiss(c, o, t, { f: 320, f2: 900, q: .6, a: .35, d: 1.1, peak: .07 }); },
  feather: (c, o, t, R, x) => { const n = [659.3, 784, 880, 1046.5, 1318.5, 1568][Math.min(5, (x && x.k) || 0)]; _gsPluck(c, o, t, n, .05, .8); _gsPluck(c, o, t + .03, n * 2, .014, .5); },
});
/** What is below (x, y), and how high: water, a thing, or the ground. */
function _glBelow(x, y) { const F9 = _lp.r && _lp.r.fly, B9 = F9 ? _lpBear(x, y, F9.g + .1) : null;
  const V = window.Vale3D; let h = _lpH(x, y, 0), k = 'land'; if (_ghtWet(x, y) && !_gwFree(x, y) && (!_ghtDeck6(x, y) || h < _lpWater(x, y))) { h = Math.max(h, _lpWater(x, y)); k = 'wet'; } let t = null; if (F9) t = B9 ? B9.h : null; else try { t = V.topOf(x, y); } catch (e) { t = null; }
  if (t != null && t > h + .3) { h = t; k = 'top'; } return { h, k, T: B9 && !B9.bad && !B9.slide ? B9 : null };
}
/** Does a wall or anything else on the map's own list stand in the way at height g? */
function _glWall(x, y, g) { const b = _m6Hit(_m6Data(), 0, x, y, .06, .06); if (b && b.h && g < _lpH(x, y, 0) + b.h - .1) return true; const e = _lpHouse(x, y); return e != null && g < e - .4 && !_gwFree(x, y); }
const _glOut = (x, y) => x < 1.5 || y < 1.5 || x > GARDEN_WORLD.cols - 1.5 || y > GARDEN_WORLD.rows - 1.5 || _lpShut(x, y);
function gardenGliding() { return _lp.r && _lp.r.fly || null; }
/** Is there air enough under a body at height g, here or a step or two on the way (ux, uz)? 0: no. 1: here. 2: only ahead, and it wants a lift to reach it. */
function _glRoom(x, y, g, ux, uz) { if (g - _glBelow(x, y).h > GLIDE.open) return 1; for (const d of [.7, 1.3, 1.9, 2.5]) { const X = x + ux * d, Y = y + uz * d / .8, h = _glBelow(X, Y).h; if (h > g + .4) return 0; if (g - h > 1.5) return 2; } return 0; }
/** Open it: from (x, y) at height g, heading (ux, uz). */
function gardenGlideOpen(x, y, g, ux, uz, v) {
  const h = Math.atan2(uz, ux); if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop();
  _tops.on = false; _tops.to = null; _tops.after = null; _gw.path = []; _gw.then = null; _gw.hold = null; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true;
  const F = { x, y, g, h, v: Math.max(2, v || 3), vs: .5, t: 0, say: 0, d: 0, top: g, from: { x: _gwFree(_gw.px, _gw.py) ? _gw.px : x, y: _gwFree(_gw.px, _gw.py) ? _gw.py : y }, near: 9, warm: 0, hops: 0, got: new Set() };
  _lp.r = { kind: 'glide', fly: F, from: { x, y }, to: { x, y }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: g, g1: g, yaw: Math.atan2(ux, uz) }; try { gardenSfx('brolly'); } catch (e) { /* quiet */ } _gwEnsureLoop(); _glTell(F, 0); const G = _gdfG(); if (G && G.seen && !G.seen['gl.first']) { G.seen['gl.first'] = _gdfToday(); _gdqSay('The arrows steer. Shift goes faster, Space shuts it. Chimney smoke lifts you.', 'umbrella'); }
}
/** Space, with something already going on: open it, or shut it. True when it has been seen to. */
function gardenGlideKey(ev) {
  const R = _lp.r; if (!R) return false; if (R.sled) return gardenSledHop(ev); if (R.cl) return gardenClimbSpace(ev); if (R.fly) { if (!(ev && ev.repeat) && R.fly.t > (R.fly.auto ? 1.6 : .3)) _glShut(R.fly); return true; }
  if (gardenLayer() || !window.Vale3D || !Vale3D.topOf) return true; const b = gardenLeapBody(R, R.t), a = b.yaw == null ? R.yaw == null ? Math.PI / 2 - (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180 : R.yaw : b.yaw, room = _glRoom(b.x, b.y, b.g, Math.sin(a), Math.cos(a)); if (R.t * R.T < .07 || !room || _glOut(b.x, b.y)) return true;
  gardenGlideOpen(b.x, b.y, b.g, Math.sin(a), Math.cos(a), 3.4); if (room > 1) _lp.r.fly.vs = 2.4; return true;
}
/** From up here: the way to glide off, the way you face first, or null when there is no height in it. */
function gardenGlideWay() {
  if (!_tops.on || !window.Vale3D || !Vale3D.topOf || _tops.g - _lpH(_gw.px, _gw.py, 0) < 1.6) return null; const h = (typeof _gmv !== 'undefined' ? _gmv.h : 90) * Math.PI / 180, k = Math.round(_gw.px * 5) + ',' + Math.round(_gw.py * 5) + ',' + Math.round(h * 4); if (_glw.wayAt === k) return _glw.way; _glw.wayAt = k;
  for (let i = 0; i < 12; i++) { const a = h + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, u = Math.cos(a), w = Math.sin(a), g = _tops.g + .5; let ok = 0; for (const d of [.6, 1.2, 1.8, 2.4, 3]) { const X = _gw.px + u * d, Y = _gw.py + w * d / .8, q = _glOut(X, Y) ? 99 : _glBelow(X, Y).h; if (q > g + .2) { ok = 0; break; } if (g - q > 1.6) ok = 1; } if (ok) return _glw.way = [u, w]; } return _glw.way = null;
}
/** Space at a run with a long way down ahead: straight out on to the air. */
function gardenGlideEdge(ux, uz, near) {
  if (gardenLayer() || !window.Vale3D || !Vale3D.topOf) return false; const x = _gw.px, y = _gw.py, g = _tops.on ? _tops.g : _lpH(x, y, 0); for (const d of [.5, .8, 1.1, 1.4, 1.8, 2.3, 2.8]) { if (near && d > near) return false; const X = x + ux * d, Y = y + uz * d / .8; if (_glOut(X, Y)) return false; const q = _glBelow(X, Y).h; if (q > g + .3) return false; if (g - q > (d < 1.5 ? 1.9 : 2.3) && g - _glBelow(X + ux * .9, Y + uz * .9 / .8).h > 1.7) { gardenGlideOpen(x, y, g + .15, ux, uz, 4); _lp.r.fly.vs = 2.1; try { gardenSfx('hop'); } catch (e) { /* quiet */ } return true; } } return false;
}
/** Tell the others: where to, how high, and whether that is the end of it. */
function _glTell(F, end) { F.say = GLIDE.say; let q = end ? 0 : GLIDE.say * .9; if (q && F.v > .5) { const H = _glHit(F, F.h, F.v * q + .3); if (H) q = Math.max(0, (H.d - .3) / F.v); } const c = Math.cos(F.h) * F.v, s = Math.sin(F.h) * F.v; try { gardenLiveFx('mv', 'glide', { x: Math.floor(F.x), y: Math.floor(F.y), pc: [Math.round((F.x + c * q) * 10), Math.round((F.y + s * q / .8) * 10), end ? 1 : 0], ..._lpHigh(F.g + F.vs * q), ...(end === 2 ? { nw: 2 } : {}) }); } catch (e) { /* alone */ } }
/** The way on from the air: a leap with its own beginning. */
function _glOff(F, kind, x, y, h) {
  _lp.r = null; const R = _lp.r = _lpRide(kind, { x: F.x, y: F.y }, { x, y }, 0, 0, false); R.g0 = F.g; R.shut = 1; if (h != null) R.g1 = h; /* (a top: the height it was seen at, and the friend is told it) */ const fall = Math.max(0, F.g - R.g1); if (kind === 'dive') { R.T = .45 + _lpFall(fall) * .24; _lpAir(R); } else R.T = .3 + _lpFall(fall) * .26; if (R.yaw == null) R.yaw = Math.PI / 2 - F.h; R.after = F;
  try { gardenLiveFx('mv', kind, { x: Math.floor(F.x), y: Math.floor(F.y), pc: [Math.round(x * 10), Math.round(y * 10), 0], ...(h != null ? _lpTell(h) : {}) }); } catch (e) { /* alone */ }
}
/** Shut: down on to whatever is under you. */
function _glShut(F) {
  const c = Math.cos(F.h), s = Math.sin(F.h), dr = Math.min(1.6, .4 + Math.sqrt(Math.max(0, F.g - _glBelow(F.x, F.y).h)) * .35); let to = null;
  for (const d of [dr, dr * .6, .15, dr * 1.4, 0]) { const x = F.x + c * d, y = F.y + s * d / .8; if (_glOut(x, y)) continue; const B = _glBelow(x, y); if (B.h > F.g || _tpWall(F.x, F.y, F.g, x, y, F.g, .1) || _tpWall(F.x, F.y, F.g, x, y, B.h)) continue; if (B.k === 'top' ? B.T && !_clHollow(x, y, B.h) : B.k === 'wet' ? _ghtSwimFree(x, y) && _lpOpen(x, y) : _gwFree(x, y) && _lpRoom(x, y)) { to = B.k === 'top' ? ['across', x, y, B.h] : [B.k === 'wet' ? 'dive' : 'off', x, y]; break; } }
  if (!to) { const f = _lpOut(F.x, F.y, F.g, 3) || _gwNearestFreePt(F.x, F.y, 3); if (!f || _lpShut(f.x, f.y) || _lpH(f.x, f.y, 0) > F.g) return; to = ['off', f.x, f.y]; } try { gardenSfx('brollyshut'); } catch (e) { /* quiet */ } _glScore(F); _glOff(F, ...to);
}
/** Feet down. */
function _glLand(F, B) {
  const V = window.Vale3D, done = () => { _gw.gq = null; _gw.reach = null; _gwSaveSoon(); _glScore(F); try { gardenSfx('brollyshut'); } catch (e) { /* quiet */ } };
  if (B.k === 'top') { const T = B.T || _tpFoot(F.x, F.y); if (!T || _clHollow(F.x, F.y, T.h)) return false; _lp.r = null; _gw.px = F.x; _gw.py = F.y; _glTell(Object.assign(F, { g: T.h, vs: 0 }), 2); /* (2: up on something, at just this height: the friend looks for no roof of their own) */ gardenTopLand({ kind: 'across', to: { x: F.x, y: F.y }, g1: T.h }); done(); return true; }
  if (B.k === 'wet') { if (!_ghtSwimFree(F.x, F.y) || !_lpOpen(F.x, F.y)) return false; _lp.r = null; _gw.px = F.x; _gw.py = F.y; _glTell(F, 1); try { V.fx('splash', { x: F.x, y: B.h + .05, z: F.y * .8, n: 22 }); } catch (e) { /* dry */ } gardenHeightSwimHere(F.from); done(); return true; }
  if (!_gwFree(F.x, F.y) || !_lpRoom(F.x, F.y)) return false; _lp.r = null; _gw.px = F.x; _gw.py = F.y; _lp.carry = _gw.keys.size ? F.v * 24 : 0; _glTell(Object.assign(F, { g: B.h, vs: 0 }), 1); try { V.fx('dust', { x: F.x, y: B.h + .04, z: F.y * .8, n: 10, up: .5, out: .9, w: .2 }); gardenSfx('hop'); } catch (e) { /* clean */ } done(); return true;
}
/** A wall, a trunk or a cliff close before the glider on heading h, or null. */
function _glHit(F, h, far) { const W = _clW(); if (!W) return null; for (const u of [.6, .15]) { const q = W.ray(F.x, F.g + u, F.y * .8, Math.cos(h), 0, Math.sin(h), far); if (q && !q.back && Math.abs(q.ny) < CLIMB.flat) return q; } return null; }
/** Is something in the way up here? By the real shapes; without them, by the map's own list. */
function _glStop(F, h, far, x, y) { return _clW() ? !!_glHit(F, h, far) : _glWall(x, y, F.g); }
/** Steered into one you can hold: the umbrella shuts and you have hold of it. */
function _glHold(F, kv) {
  if (!kv || F.t < .4 || _cl.out || _cl.no || _cl.let) return false; const q = _glHit(F, Math.atan2(kv[1], kv[0]), .5); if (!q || !_clReal(q, F.x, F.y, F.g, kv[0], kv[1]) || _lpShut(q.x, q.z / .8)) return false;
  if (_clW().ray(q.x - q.nx * .15, F.g + 1.1, q.z - q.nz * .15, 0, -1, 0, .9)) return false;   /* (its top is right there: over it) */
  _glScore(F); _glTell(F, 1); try { gardenSfx('brollyshut'); } catch (e) { /* quiet */ } _gw.gq = null; _gw.reach = null; _gw.px = F.x; _gw.py = F.y; _clStart(q, F.x, F.y, F.g).from = { x: F.from.x, y: F.from.y }; return true;
}
/** Each frame of it. */
function gardenGlideFrame(dt) {
  const R = _lp.r, F = R.fly, V = window.Vale3D, W = GARDEN_WORLD, keys = _gw.keys; if (!V || !V.topOf || gardenLayer()) { _lp.r = null; const f = _gwNearestFreePt(F.x, F.y, 20); if (f) { _gw.px = f.x; _gw.py = f.y; } return; } dt = Math.min(dt, .05); F.t += dt;
  // steering: toward the way the keys point (or a place that was clicked), never on the spot
  const kv = gardenKeyVec(); let ux = 0, uz = 0, on = 0; if (kv) { F.aim = null; ux = kv[0]; uz = kv[1]; on = 1; } else if (F.aim) { ux = F.aim.x - F.x; uz = (F.aim.y - F.y) * .8; const l = Math.hypot(ux, uz); if (l < .5) { F.aim = null; F.want = 0; } else { ux /= l; uz /= l; on = 1; } }
  let turn = 0; if (on) { const a = Math.atan2(uz, ux) - F.h; turn = Math.atan2(Math.sin(a), Math.cos(a)); F.h += Math.max(-GLIDE.turn * dt, Math.min(GLIDE.turn * dt, turn)); } const fast = on && keys.has('shift'), tight = 1 - Math.min(.45, Math.abs(turn) * .22); F.v += ((fast ? GLIDE.fast : on ? GLIDE.v : GLIDE.idle) * tight - F.v) * (1 - Math.exp(-dt * 2.2));
  // up and down
  let warm = null; try { warm = V.warmAt(F.x, F.y * .8, F.g); } catch (e) { warm = null; } if (warm && !F.warm) { try { gardenSfx('updraft'); } catch (e) { /* quiet */ } } F.warm = warm || 0; const want = warm ? GLIDE.up * warm : fast ? -GLIDE.dive : -GLIDE.sink + Math.sin(F.t * 1.7) * .12; F.vs += (want - F.vs) * (1 - Math.exp(-dt * (warm ? 2.6 : 2))); F.g += F.vs * dt; F.top = Math.max(F.top, F.g);
  if (_glHold(F, kv)) return;
  // along: past whatever stands higher than you, or beside it
  const w = V.U.uWind.value, st = F.v * dt, wx = w.x * .16 * dt, wz = w.y * .16 * dt; let moved = false; for (const a of [0, .35, -.35, .8, -.8, 1.25, -1.25, 1.57, -1.57]) {
    const h = F.h + a, k = Math.max(.2, Math.cos(a)), x = F.x + Math.cos(h) * st * k + wx, y = F.y + (Math.sin(h) * st * k + wz) / .8, x2 = x + Math.cos(h) * .28, y2 = y + Math.sin(h) * .28 / .8; if (_glOut(x2, y2) || _glBelow(x2, y2).h > F.g + .3 || _glBelow(x, y).h > F.g + .3 || _glStop(F, h, .3 + st, x2, y2)) continue;
    F.d += Math.hypot(x - F.x, (y - F.y) * .8); F.x = x; F.y = y; if (a) { F.h += a * Math.min(1, dt * 5); F.v *= 1 - dt * 1.2; } moved = true; break;
  } if (!moved) { F.v *= 1 - Math.min(.9, dt * 6); F.h += dt * 2.6; }
  const B = _glBelow(F.x, F.y); F.near = F.g - B.h; R.yaw = Math.PI / 2 - F.h; _gw.px = F.x; _gw.py = F.y; _gw.moving = false; if (Math.abs(Math.cos(F.h)) > .3) _gw.face = Math.cos(F.h) > 0 ? 1 : -1; if (typeof _gaFace === 'function') _gaFace(Math.atan2(Math.sin(F.h) / .8 * W.cellH, Math.cos(F.h) * W.cellW) * 180 / Math.PI);
  _glFeathers(F); if ((F.say -= dt) <= 0) _glTell(F, 0);
  if (F.g <= B.h + .03) { F.g = B.h + .03; if (F.vs <= .1 && !_glLand(F, B)) { if (F.hops++ < 4) { F.vs = 2.6; try { V.fx(B.k === 'wet' ? 'splash' : 'leaf', { x: F.x, y: F.g, z: F.y * .8, n: 12 }); gardenSfx('hop'); } catch (e) { /* bare */ } } else { const f = _lpOut(F.x, F.y, F.g, 6) || _gwNearestFreePt(F.x, F.y, 9); if (f) { _glScore(F); _glOff(F, 'off', f.x, f.y); } } } }
}
/** How far it was. Your longest is kept, and the first few good ones pay. */
function _glScore(F) {
  const G = _gdfG(), d = Math.round(F.d); if (!G || !G.seen || F.done) return; F.done = 1; const best = parseInt(G.seen['gl.best'], 10) || 0; if (d <= best || d < 10) return; G.seen['gl.best'] = String(d).padStart(4, '0'); let c = 0; for (const [m, p] of [[20, 10], [40, 20], [80, 40], [150, 80]]) if (d >= m && !G.seen['gl.m' + m] && G.led && !G.led['glm.' + m]) { G.seen['gl.m' + m] = _gdfToday(); G.led['glm.' + m] = { d: _gdfToday(), k: 'dp', c: p, x: 4, n: 1 }; c += p; }
  _gdqSay(`${d} paces on the wind${best ? ', your longest yet' : ''}.${c ? ` +${c} coins.` : ''}`, 'umbrella'); try { _gdSave(); if (c) gardenSfx('buy'); } catch (e) { /* quiet */ }
}
/* ---------- feathers on the wind ---------- */
/** A line of feathers off a high spot: the first heading, by today's hash, with clear air all along it. */
function _glLine(it, day) {
  const k = it.key + '|' + day + '|' + it.sig; if (_glw.spots.has(k)) return _glw.spots.get(k); if (_glw.spots.size > 300) _glw.spots.clear(); let out = null; const s = _galSpot(it, day), base = s && _lpH(s.x, s.y, 0);
  if (s && s.h - base > 2.1) { const h0 = _gdqHash(k + 'w'); for (let i = 0; i < 16 && !out; i++) { const a = (h0 + i * 5) % 16 * Math.PI / 8, L = []; for (let n = 0; n < GLIDE.feathers; n++) { const d = 1.9 + n * GLIDE.step, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d / .8, g = s.h + .25 - d * GLIDE.sink / GLIDE.v; if (_glOut(x, y) || g - _glBelow(x, y).h < .25) break; L.push([x, y, g + .75]); } if (L.length === GLIDE.feathers) out = L; } }
  _glw.spots.set(k, out); return out;
}
/** Today's lines near you: [{ key, at: [[x, y, height]...] }]. One new thing looked at a time. */
function gardenFeathers(now) {
  const V = window.Vale3D; if (!V || !V.topOf || !V.world || gardenLayer()) return []; const day = _gdfToday(); if (_glw.day !== day) { _glw.day = day; _glw.spots.clear(); _glw.list = []; } if (now - _glw.t < .8) return _glw.list; _glw.t = now; const px = _gw.px, pz = _gw.py * .8, out = []; let fresh = 0;
  for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || !/^(prop|map)$/.test(it.kind) || b.max.y - b.min.y < 2.6 || (b.max.x - b.min.x) * (b.max.z - b.min.z) < 2.4 || b.min.x > px + GLIDE.far || b.max.x < px - GLIDE.far || b.min.z > pz + GLIDE.far || b.max.z < pz - GLIDE.far || _gdqDay01('feather|' + it.key) > .2 || _gdfTookToday('feather.' + it.key)) continue; if (!_glw.spots.has(it.key + '|' + day + '|' + it.sig) && fresh++) continue; const at = _glLine(it, day); if (at) out.push({ key: it.key, at }); }
  return _glw.list = out;
}
function _glFeathers(F) {
  for (const L of _glw.list) for (let i = 0; i < L.at.length; i++) { const [x, y, h] = L.at[i], k = L.key + ':' + i; if (F.got.has(k) || Math.hypot(x - F.x, (y - F.y) * .8) > .95 || Math.abs(h - F.g - .75) > 1.15) continue; F.got.add(k); let n = 0; for (let j = 0; j < L.at.length; j++) if (F.got.has(L.key + ':' + j)) n++; try { gardenSfx('feather', { k: n - 1 }); Vale3D.fx('spark', { x, y: h, z: y * .8, n: 7, c: ['#fff6d8', '#ffd98a', '#bfe2f0'] }); } catch (e) { /* quiet */ }
    if (n === L.at.length) { const c = 12 + _gdqHash(_gdfToday() + L.key) % 9; if (_gdfPayDay('feather.' + L.key, c, 3)) { _glw.list = _glw.list.filter(q => q !== L); _gdqSay(`Every feather in one glide. +${c} coins.`, 'feather'); try { _gdSave(); gardenSfx('sparkle'); } catch (e) { /* quiet */ } return; } } }
}
/** Has this feather been taken in the glide you are on? */
function gardenFeatherGone(key, i) { const F = gardenGliding(); return !!F && F.got.has(key + ':' + i); }
/** Once in a while, up high with air in front of you: how it is done. */
function gardenGlideHint() { const G = _gdfG(), t = performance.now(); if (!G || !G.seen || G.seen['gl.first'] || t - _glw.hintT < 60000 && _glw.hintT) return; if (_tops.g - _lpH(_gw.px, _gw.py, 0) < 2) return; _glw.hintT = t; _gdqSay('You have an umbrella. Jump off, and press Space again in the air.', 'umbrella'); }
/** A place clicked while you are in the air is where you steer for. */
if (typeof gardenWalkToPoint === 'function') { const _glWalk0 = gardenWalkToPoint; gardenWalkToPoint = function (pt, then, opts) { const F = gardenGliding(); if (F && pt && Number.isFinite(pt.x)) { F.aim = { x: pt.x, y: pt.y }; return true; } return _glWalk0(pt, then, opts); }; }   // eslint-disable-line no-func-assign
