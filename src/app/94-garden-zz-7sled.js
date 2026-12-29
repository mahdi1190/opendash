/* ============================================================
   THE SLIDE. Ctrl or C at a sprint and you go down on your hip:
   a little faster than the run, and on the flat over in under a
   second (longer on snow, a long way on ice). On a slope you keep
   going and gather speed. WASD steer, pulling back brakes, Space
   hops, and Space again with a long way under you opens the
   umbrella. A dip throws you in the air, water splashes, and a
   tree is a tree. No prompt: the keys are in
   94-garden-zz-7crouch.js. While it lasts it is one of the leaps
   (_lp.r, kind 'sled', as older apps know it).
   FLAG RUNS: every day a few hills have pairs of little flags
   down them, the same on every screen. Slide through every pair
   in one go and it pays, and your best time is kept.
   src/vale3d/77-sled.js draws it.
   ============================================================ */
const SLED = Object.freeze({ g: 14, snow: .036, grass: .1, ice: .014, drag: .024, max: 12, turn: 2.5, push: 4.2, brake: 6.5, air: 12, hop: 3.3, say: .5, gate: 1.05, gap: 4.4, gates: 5, runs: 5, far: 26 });
/** The slide itself: how much faster than the run it starts, the extra hold of flat ground (grass; less on snow and ice),
 *  the pace it gives back to your feet at, the pause before the next one on the flat (ms), and px a second to units. */
const SLIDE = Object.freeze({ kick: 1.18, hold: 4, snow: .35, ice: .12, end: 2.9, rest: 700, px: 43 });
const _sdl = { day: '', runs: null, job: null, cool: 0 };
Object.assign(_gsSfx, {
  slide: (c, o, t, R, x) => { const k = Math.min(1, ((x && x.v) || 3) / 9), s = x && x.on, f = s === 'snow' ? 1500 : s === 'ice' ? 2600 : s === 'wood' ? 300 : s === 'grass' ? 620 : 900; _gsHiss(c, o, t, { f: f + k * 500, f2: f * .7 + k * 300, q: .5, a: .05, d: .3, peak: (s === 'ice' ? .012 : .02) + k * .045 }); if (s === 'wood') _gsTone(c, o, t + .02, { f: 120 + k * 50, f2: 100, a: .01, d: .08, peak: .05 }); },
  slideland: (c, o, t) => { _gsHiss(c, o, t, { f: 900, f2: 260, q: .6, a: .004, d: .24, peak: .15 }); _gsTone(c, o, t, { f: 120, f2: 62, a: .004, d: .14, peak: .16 }); },
  slidebonk: (c, o, t) => { _gsTone(c, o, t, { f: 520, f2: 480, a: .002, d: .5, peak: .1 }); _gsTone(c, o, t, { f: 1240, f2: 1180, a: .002, d: .3, peak: .045 }); _gsHiss(c, o, t, { f: 600, f2: 200, q: .6, a: .004, d: .3, peak: .14 }); },
  gate: (c, o, t, R, x) => { const n = [523.3, 587.3, 659.3, 784, 880, 1046.5][Math.min(5, (x && x.k) || 0)]; _gsPluck(c, o, t, n, .06, .5); _gsPluck(c, o, t + .06, n * 1.5, .03, .5); },
});
function gardenSledding() { return _lp.r && _lp.r.sled || null; }
const gardenSliding = () => !!gardenSledding();
const _sdH = (x, y) => _sdl.raw ? V3h(x, y) : _lpH(x, y, 0);
const _sdSnow = () => { try { return Vale3D.U.uSnow.value > .3; } catch (e) { return false; } };
const _sdIce = (x, y) => { try { return !!Vale3D.iceAt(x, y); } catch (e) { return false; } };
/** The way down from (x, y), and how steep: [ux, uz, slope]. */
function _sdFall(x, y) { const e = .8, gx = (_sdH(x - e, y) - _sdH(x + e, y)) / (2 * e), gz = (_sdH(x, y - e / .8) - _sdH(x, y + e / .8)) / (2 * e), s = Math.hypot(gx, gz); return s < .001 ? [0, 0, 0] : [gx / s, gz / s, s]; }
/** Would somebody lying on their hip at (x, y), g high, be in something there? */
function _sdHits(x, y, g) { const S = !_sdl.raw && window.Vale3D && Vale3D.solid; return !!(S && S.blocks) && !!S.blocks(x, y * .8, g + .32, g + .72, .1); }
/** The run of it for one step: F { x, y, g, h, v, vs, air }, keys: a wanted heading or null, how hard to turn. Says what stopped it, or ''. */
function _sdStep(F, dt, want) {
  const c = Math.cos(F.h), s = Math.sin(F.h), e = .55, ice = _sdIce(F.x, F.y);
  if (!F.air) {
    const sl = (_sdH(F.x + c * e, F.y + s * e / .8) - _sdH(F.x - c * e, F.y - s * e / .8)) / (2 * e), mu = ice ? SLED.ice : F.snow ? SLED.snow : SLED.grass, k = Math.max(-1.1, Math.min(1.1, sl)); F.pt += (k - F.pt) * (1 - Math.exp(-dt * 9)); let a = -k * 1.75 * SLED.g / Math.sqrt(1 + k * k) - mu * SLED.g - SLED.drag * F.v * F.v, t = 0;
    if (want != null) { t = Math.atan2(Math.sin(want - F.h), Math.cos(want - F.h)); if (Math.abs(t) > 2.3) { a -= SLED.brake; F.brake = 1; t = 0; } else { F.brake = 0; a -= Math.abs(t) * .7; } } else { F.brake = 0; const f = _sdFall(F.x, F.y); if (f[2] > .03) { t = Math.atan2(f[1], f[0]) - F.h; t = Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, f[2] * 2.2); } }
    if (F.slide && !_sdOnRun(F)) a -= SLIDE.hold * (ice ? SLIDE.ice : F.snow ? SLIDE.snow : 1) * (1 - Math.max(0, Math.min(1, -k / .12)));
    const m = SLED.turn * (1 - Math.min(.45, F.v * .045)) * dt, d = Math.max(-m, Math.min(m, t * dt * (want != null ? 6 : 2.4))); F.h += d; F.lean += (Math.max(-1, Math.min(1, d / dt / 2.2)) - F.lean) * (1 - Math.exp(-dt * 7)); F.v = Math.max(0, Math.min(SLED.max, F.v + a * dt)); F.sl = sl;
  } else { if (want != null) { const t = Math.atan2(Math.sin(want - F.h), Math.cos(want - F.h)); if (Math.abs(t) < 2.3) F.h += Math.max(-1, Math.min(1, t)) * dt * .9; } F.lean *= 1 - Math.min(1, dt * 3); }
  // along, and round the edge of whatever is in the way
  // (a live slide off a ledge: out into the air, not stopped at the lip)
  if (F.skip > 0) F.skip -= dt;
  if (F.slide && !F.air && F.v > 3 && _sdH(F.x + c * .7, F.y + s * .7 / .8) < F.g - .7) { F.air = 1; F.at = 0; F.vs = .6; }
  const st = F.v * dt; let ok = false; for (const a of F.slide ? [0, .3, -.3, .6, -.6] : [0, .3, -.3, .7, -.7, 1.1, -1.1]) {
    const h = F.h + a, k = Math.cos(a), x = F.x + Math.cos(h) * st * k, y = F.y + Math.sin(h) * st * k / .8, nx = x + Math.cos(h) * .22, ny = y + Math.sin(h) * .22 / .8; if (_glOut(nx, ny) || F.air && _glStop(F, h, .22 + st, nx, ny) || st > .1 && !F.air && !(F.skip > 0) && _gwFree(F.x, F.y) && !_gwFree(F.x + (nx - F.x) * .5, F.y + (ny - F.y) * .5)) continue; /* (a slow frame's long step: nothing between here and there either) */ const over = F.air && F.g > _glBelow(nx, ny).h + .15 || F.skip > 0 && _sdH(nx, ny) < F.g + .3; if (!over && !_gwFree(nx, ny)) { if (F.slide && !a) { const q = _sdOver(F, c, s); if (q) return q === 'wet' ? q : ''; } if (_ghtWet(nx, ny) && !_ghtDeck6(nx, ny) && _ghtSwimFree(x + Math.cos(h) * .9, y + Math.sin(h) * .9 / .8) && _lpOpen(x + Math.cos(h) * 1.1, y + Math.sin(h) * 1.1 / .8)) { F.wx = x + Math.cos(h) * 1.1; F.wy = y + Math.sin(h) * 1.1 / .8; return 'wet'; } continue; }
    if (!over && _sdH(nx, ny) - F.g > .75 || _sdHits(nx, ny, F.g) && !_sdHits(F.x, F.y, F.g)) continue; F.d += Math.hypot(x - F.x, (y - F.y) * .8); F.x = x; F.y = y; if (a) { F.hit = Math.max(F.hit, F.v * Math.abs(Math.sin(a))); F.h += a * .5; F.v *= 1 - Math.min(.5, Math.abs(a) * .22); } ok = true; break;
  } if (!ok) return F.v > 3.4 ? 'bonk' : 'stop';
  // up and down: the ground carries you until it falls away faster than you do
  const g0 = _sdH(F.x, F.y); if (F.air) { F.at += dt; F.vs -= SLED.air * dt; F.g += F.vs * dt; if (F.g <= g0) { F.g = g0; F.air = 0; F.vs = 0; F.land = F.at; F.best = Math.max(F.best, F.at); F.at = 0; F.v *= .95; } }
  else { const vg = (g0 - F.g) / Math.max(.001, dt), fall = F.g + F.vs * dt - SLED.air * dt * dt / 2; if (F.v > 3.2 && fall > g0 + .012 + (F.v < 4.5 ? .02 : 0) && F.vs - vg > 1.1) { F.air = 1; F.at = 0; F.g = fall; F.vs -= SLED.air * dt; } else { F.vs += (vg - F.vs) * (1 - Math.exp(-dt * 16)); F.g = g0; } }
  if (F.v < .35 && !F.air && (F.brake || -(F.sl || 0) * SLED.g < .5)) { F.slow += dt; if (F.slow > .25) return 'stop'; } else if (F.v < .5 && !F.air) { if ((F.stuck = (F.stuck || 0) + dt) > 1) return 'stop'; } else F.slow = F.stuck = 0; return '';
}
/** A live slide meets the edge of the ground, not a thing: into the water just beyond ('wet'), or off a drop with room to land ('off'). */
function _sdOver(F, c, s) {
  let top = F.g; for (let d = .4; d <= 2.6; d += .2) {
    const x = F.x + c * d, y = F.y + s * d / .8, h = _sdH(x, y); if (_glOut(x, y) || h > top + .25) return ''; top = Math.min(top, h);
    if (d < 2 && _ghtWet(x, y) && !_ghtDeck6(x, y) && _ghtSwimFree(x, y) && h < F.g - .1) { F.wx = x + c * .3; F.wy = y + s * .3 / .8; return 'wet'; }
    if (h < F.g - .7 && _gwFree(x, y)) { F.air = 1; F.at = 0; F.vs = 1.2; F.skip = d / Math.max(3, F.v) + .15; return 'off'; }
  }
  return '';
}
const _sdNew = (x, y, h, v) => ({ x, y, g: _sdH(x, y), h, v, vs: 0, air: 0, at: 0, pt: 0, lean: 0, d: 0, t: 0, hit: 0, slow: 0, best: 0, land: 0, brake: 0, snow: _sdSnow(), say: 0, got: new Set(), run: null });
/** What a run from here would be like: { d, drop, L: [[x, y]...] }. */
function _sdTry(x, y, h, secs) { const F = _sdNew(x, y, h, SLED.push), g = F.g, L = []; let n = 0; for (let t = 0; t < secs; t += .06) { const r = _sdStep(F, .06, null); if (F.d >= n * .4) { n++; L.push([F.x, F.y, F.d]); } if (r || F.v < .8) { F.end = r; break; } } return { d: F.d, drop: g - F.g, L, end: F.end, F }; }
/** Down you go, heading h at v units a second. */
function gardenSledGo(h, v) {
  if (_lp.r || _tops.on) return false; if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop(); _gw.path = []; _gw.then = null; _gw.hold = null; _gw.netting = null; _gw.glide = null; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true;
  const x = _gw.px, y = _gw.py, F = _sdNew(x, y, h, Math.min(SLED.max, v || SLED.push)); F.slide = 1; _lp.r = { kind: 'sled', sled: F, from: { x, y }, to: { x, y }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: F.g, g1: F.g, yaw: Math.PI / 2 - h }; try { gardenSfx('slideland'); } catch (e) { /* quiet */ } _gwEnsureLoop(); _sdTell(F, 0); return true;
}
/** Sprinting and you want down: true when the slide began. Just after one on the flat it waits a moment, so it is never quicker than running. */
function gardenSlideTry() {
  const k = _gw.keys, run = k.has('shift') && (k.has('up') || k.has('down') || k.has('left') || k.has('right'));
  if (!run || !_gw.moving || (_gw.spd || 0) < GW_SPEED.walk * 1.1 || gardenLayer() || _tops.on || _lp.r || !window.Vale3D || !Vale3D.stand || _ght.swim || _ght.climb || _gw.boat || _m6.ride || _gw.px >= GARDEN_WORLD.roomX - 1) return false;
  if (typeof _gwFishBusy === 'function' && _gwFishBusy() || typeof gartActBusy === 'function' && gartActBusy()) return false;
  const kv = gardenKeyVec(); if (!kv) return false; const h = Math.atan2(kv[1], kv[0]);
  if (performance.now() < _sdl.cool && _sdH(_gw.px + Math.cos(h) * .6, _gw.py + Math.sin(h) * .6 / .8) - _sdH(_gw.px, _gw.py) > -.06) return false;
  return gardenSledGo(h, _gw.spd / SLIDE.px * SLIDE.kick);
}
function _sdTell(F, end) {   /* (where you will be in half a second: the very slide run on ahead, with its bumps, its bends and its flight, so a friend's picture of you goes round what you go round) */
  F.say = SLED.say; F.told = [F.h, F.air, F.v]; F.since = 0; const P = Object.assign({}, F, { got: new Set(F.got) }), kv = end ? null : gardenKeyVec(), want = kv ? Math.atan2(kv[1], kv[0]) : null; if (!end) for (let q = 0; q < SLED.say * .9 && P.v > .3; q += .05) if (_sdStep(P, .05, want)) break;
  try { gardenLiveFx('mv', 'sled', { x: Math.floor(F.x), y: Math.floor(F.y), pc: [Math.round(P.x * 10), Math.round(P.y * 10), end ? 1 : 0], ..._lpHigh(P.g) }); } catch (e) { /* alone */ } }
/** Off the ground, on it again, round a corner or against something: that is told at once, not at the next half second. */
const _sdNews = (F) => !!F.told && F.since > .14 && (F.told[1] !== F.air || Math.abs(Math.atan2(Math.sin(F.h - F.told[0]), Math.cos(F.h - F.told[0]))) > .3 || F.v < F.told[2] * .55);
/** Space: a hop, or with air enough under you, the umbrella. */
function gardenSledHop(ev) { const F = gardenSledding(); if (!F) return false; if (ev && ev.repeat) return true; if (F.air) { if (F.at > .12 && _glRoom(F.x, F.y, F.g, Math.cos(F.h), Math.sin(F.h)) === 1) { _sdScore(F); gardenGlideOpen(F.x, F.y, F.g, Math.cos(F.h), Math.sin(F.h), F.v); _lp.r.fly.vs = 1.6; } } else { F.air = 1; F.at = 0; F.vs = Math.max(0, F.vs) + SLED.hop; F.g += .03; try { gardenSfx('hop'); } catch (e) { /* quiet */ } } return true; }
/** It is over: back on your feet (running on, if you still hold the way), crouched, or in the water. */
function _sdEnd(F, how) {
  const V = window.Vale3D; _sdTell(F, 1); _sdScore(F); if (how === 'wet') { try { gardenSfx('hop'); V.fx('splash', { x: F.x, y: F.g + .1, z: F.y * .8, n: 20 }); } catch (e) { /* quiet */ } _glOff({ x: F.x, y: F.y, g: F.g, h: F.h, from: { x: F.x, y: F.y } }, 'dive', F.wx, F.wy); return; }
  _lp.r = null; const room = _gwFree(F.x, F.y), f = room ? _lpBare(F.x, F.y, 0) || F : gardenNearestAway(F.x, F.y, 3) || _gwNearestFreePt(F.x, F.y, 6) || F; _gw.px = F.x; _gw.py = F.y; if (!_lpEase(F.g, { x: f.x, y: f.y, h: _sdH(f.x, f.y) })) { _gw.px = f.x; _gw.py = f.y; } _gw.gq = null; _gw.reach = null; _gwSaveSoon(); if ((F.sl || 0) > -.1) _sdl.cool = performance.now() + SLIDE.rest;
  const hard = how === 'bonk' && F.v > 7; gardenCrouch(!hard && (gardenCrouchHeld() || !room)); _lp.carry = how === 'bonk' || how === 'stop' && F.v < 1 || gardenCrouched() ? 0 : F.v * SLIDE.px; if (typeof _gmv !== 'undefined') _gmv.steer = null;
  if (how === 'bonk') { try { gardenSfx(hard ? 'slidebonk' : 'slideland'); V.fx(F.snow ? 'snow' : 'dust', { x: F.x, y: F.g + .3, z: F.y * .8, n: hard ? 26 : 8, up: hard ? 1.6 : .7, out: hard ? 1.4 : .7 }); if (hard) { V.shake(.03, .3); V.pose('me', 'playdead', 1.3); } } catch (e) { /* unhurt */ } }
}
/** What is under a slide: snow, ice, or what your feet would hear. */
function _sdSurface(F) { if (F.snow) return 'snow'; if (_sdIce(F.x, F.y)) return 'ice'; try { return _gsSurface(Math.floor(F.x), Math.floor(F.y)); } catch (e) { return 'grass'; } }
function gardenSledFrame(dt) {
  const R = _lp.r, F = R.sled, V = window.Vale3D, W = GARDEN_WORLD; if (!V || !V.stand || gardenLayer()) { _lp.r = null; return; } dt = Math.min(dt, .05); F.t += dt; const kv = gardenKeyVec(), want = kv ? Math.atan2(kv[1], kv[0]) : null, was = F.air; F.hit = 0; F.land = 0; F.snow = _sdSnow(); _sdRunOn(F);
  let how = ''; for (let i = 0, n = Math.max(1, Math.ceil(F.v * dt / .2)); i < n && !how; i++) how = _sdStep(F, dt / n, want);
  if (!how && !F.air && F.t > .3 && F.v < SLIDE.end && -(F.sl || 0) < .1 && !_sdOnRun(F)) how = 'done';
  R.yaw = Math.PI / 2 - F.h; _gw.px = F.x; _gw.py = F.y; _gw.moving = false; if (Math.abs(Math.cos(F.h)) > .3) _gw.face = Math.cos(F.h) > 0 ? 1 : -1; if (typeof _gaFace === 'function') _gaFace(Math.atan2(Math.sin(F.h) / .8 * W.cellH, Math.cos(F.h) * W.cellW) * 180 / Math.PI);
  if (was && !F.air) { try { if (F.land > .22) { gardenSfx('slideland'); V.fx(F.snow ? 'snow' : 'dust', { x: F.x, y: F.g + .05, z: F.y * .8, n: Math.min(24, 6 + Math.round(F.land * 22)), up: .9, out: 1.1 }); if (F.land > .5) V.shake(.012, .18); } } catch (e) { /* soft */ } }
  if (!F.air && (F.sfx = (F.sfx || 0) - dt) <= 0 && F.v > .8) { F.sfx = .2; try { gardenSfx('slide', { v: F.v, on: _sdSurface(F) }); } catch (e) { /* quiet */ } } _sdGates(F); F.since = (F.since || 0) + dt; if ((F.say -= dt) <= 0 || _sdNews(F)) _sdTell(F, 0); if (how) _sdEnd(F, how);
}
/** How far, how long in the air. Your longest is kept, and the first few good ones pay. */
function _sdScore(F) {
  const G = _gdfG(), d = Math.round(F.d); if (!G || !G.seen || F.done) return; F.done = 1; if (F.run && F.got.size && F.got.size < F.run.at.length) _gdqSay(`${F.got.size} of ${F.run.at.length} pairs of flags.`, 'flag'); const best = parseInt(G.seen['sd.best'], 10) || 0; if (d <= best || d < 12) return; G.seen['sd.best'] = String(d).padStart(4, '0'); let c = 0; for (const [m, p] of [[15, 10], [30, 20], [50, 40], [80, 80]]) if (d >= m && !G.seen['sd.m' + m] && G.led && !G.led['sdm.' + m]) { G.seen['sd.m' + m] = _gdfToday(); G.led['sdm.' + m] = { d: _gdfToday(), k: 'dp', c: p, x: 4, n: 1 }; c += p; }
  _gdqSay(`${d} paces in one slide${best ? ', your longest yet' : ''}.${c ? ` +${c} coins.` : ''}`, F.snow ? 'snowflake' : 'mountain'); try { _gdSave(); if (c) gardenSfx('buy'); } catch (e) { /* quiet */ }
}
/* ---------- the flags ---------- */
/** Sliding by the board at the top, or through the first pair: you are on that run. */
function _sdRunOn(F) {
  if (F.run) return; for (const r of _sdl.runs || []) { if (F.fin) return; const top = Math.hypot(r.x - F.x, (r.y - F.y) * .8) < 3, first = Math.hypot(r.at[0][0] - F.x, (r.at[0][1] - F.y) * .8) < SLED.gate; if (top || first) { F.run = r; F.t0 = F.t - (top ? 0 : SLED.gap / Math.max(3, F.v)); return; } }
}
/** Still among the flags: the next pair is not far. There the ground holds you no more than it must. */
function _sdOnRun(F) { const R = F.run; if (!R || F.fin) return false; const i = R.at.findIndex((_, j) => !F.got.has(j)); return i >= 0 && Math.hypot(R.at[i][0] - F.x, (R.at[i][1] - F.y) * .8) < SLED.gap * 1.6; }
/** Today's runs, found a little at a time: hills are tried in the day's own order until there are enough, far apart. */
function gardenSledRuns() {
  const V = window.Vale3D; if (!V || !V.stand || gardenLayer()) return _sdl.runs || []; const day = _gdfToday(); if (_sdl.day !== day) { _sdl.day = day; _sdl.runs = []; _sdl.job = { i: 0 }; } const J = _sdl.job; if (J) { const t = performance.now(), W = GARDEN_WORLD; while (J.i < 2600 && _sdl.runs.length < SLED.runs && performance.now() - t < 1.2) { const n = J.i++, x = 6 + _gdqHash(day + 'sx' + n) % 1e5 / 1e5 * (W.cols - 12), y = 6 + _gdqHash(day + 'sy' + n) % 1e5 / 1e5 * (W.rows - 12); _sdl.raw = 1; let R = null; try { R = _sdRun(x, y, n); } finally { _sdl.raw = 0; } if (R) _sdl.runs.push(R); } if (J.i >= 2600 || _sdl.runs.length >= SLED.runs) _sdl.job = null; }
  return _sdl.runs;
}
function _sdRun(x, y, n) {
  if (V3h(x, y) < 1.5 || _glOut(x, y) || !_gwFree(x, y) || _ghtWet(x, y)) return null; const f = _sdFall(x, y); if (f[2] < .24 || f[2] > .9 || _sdl.runs.some(r => Math.hypot(r.x - x, r.y - y) < 34)) return null; const h = Math.atan2(f[1], f[0]), q = _sdTry(x, y, h, 9), need = SLED.gap * (SLED.gates + .4); if (q.d < need || q.drop < 2.6) return null; const at = [];
  for (let i = 0; i < SLED.gates; i++) { const d = SLED.gap * (i + 1), k = q.L.findIndex(p => p[2] >= d); if (k < 1) return null; const a = q.L[k - 1], b = q.L[Math.min(q.L.length - 1, k + 1)], u = Math.atan2((b[1] - a[1]) * .8, b[0] - a[0]), o = ((_gdqHash(_sdl.day + n + 'g' + i) % 200) / 100 - 1) * .55, X = q.L[k][0] - Math.sin(u) * o, Y = q.L[k][1] + Math.cos(u) * o / .8; for (const s of [-1, 0, 1]) if (_ghtWet(X - Math.sin(u) * SLED.gate * s, Y + Math.cos(u) * SLED.gate * s / .8) || !_gwFree(X - Math.sin(u) * SLED.gate * s, Y + Math.cos(u) * SLED.gate * s / .8)) return null; at.push([X, Y, u]); }
  return { key: Math.round(x) + '.' + Math.round(y), x, y, h, at, done: _gdfTookToday('sled.' + Math.round(x) + '.' + Math.round(y)) };
}
const V3h = (x, y) => { try { return Vale3D.height(x, y); } catch (e) { return 0; } };
function _sdGates(F) {
  const R = F.run; if (!R) return; for (let i = 0; i < R.at.length; i++) { if (F.got.has(i)) continue; const [x, y, u] = R.at[i], dx = F.x - x, dz = (F.y - y) * .8, on = dx * Math.cos(u) + dz * Math.sin(u), off = -dx * Math.sin(u) + dz * Math.cos(u); if (Math.abs(on) > .4 || Math.abs(off) > SLED.gate + .12) continue; F.got.add(i); try { gardenSfx('gate', { k: F.got.size - 1 }); Vale3D.fx('spark', { x, y: F.g + .6, z: y * .8, n: 9, c: ['#fff6d8', '#e4574a', '#4d88b8'] }); } catch (e) { /* quiet */ }
    if (F.got.size === R.at.length) { const G = _gdfG(), t = Math.round((F.t - (F.t0 || 0)) * 10), best = parseInt(G && G.seen && G.seen['sd.time'], 10) || 0, rec = !best || t < best, c = 16 + _gdqHash(_sdl.day + R.key) % 10, paid = _gdfPayDay('sled.' + R.key, c, 3); if (rec && G && G.seen) G.seen['sd.time'] = String(t).padStart(4, '0'); F.fin = 1; R.done = true; _gdqSay(`Every flag, in ${(t / 10).toFixed(1)} seconds${rec && best ? ', your best' : ''}.${paid ? ` +${c} coins.` : ''}`, 'flag'); try { _gdSave(); gardenSfx('sparkle'); } catch (e) { /* quiet */ } } }
}
/** Has this pair been passed on the run you are on? */
function gardenSledGate(R, i) { const F = gardenSledding(); return !!F && F.run === R && F.got.has(i); }
