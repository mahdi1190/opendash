/* ============================================================
   DOWN THE HILL. On any slope worth it, E sits you on the sledge
   (a tea tray, when there is no snow) and off you go. The arrows
   steer, pulling back brakes, Space hops, and Space again with a
   long way under you opens the umbrella. A dip throws you in the
   air, the lake is a long slide when it is frozen and a splash
   when it is not, and a tree is a tree.
   Nothing here knows a place: it goes by how the ground lies.
   While it lasts it is one of the leaps (_lp.r, kind 'sled').
   FLAG RUNS: every day a few hills have pairs of little flags
   down them, the same on every screen. Through every pair in one
   go pays, and your best time is kept.
   src/vale3d/77-sled.js draws it.
   ============================================================ */
const SLED = Object.freeze({ g: 14, snow: .036, grass: .1, ice: .014, drag: .024, max: 12, turn: 2.5, push: 4.2, brake: 6.5, air: 12, hop: 3.3, say: .5, gate: 1.05, gap: 4.4, gates: 5, runs: 5, far: 26 });
const _sdl = { day: '', runs: null, t: 0, at: '', way: null, sfx: 0, job: null };
Object.assign(_gsSfx, {
  sledrun: (c, o, t, R, x) => { const k = Math.min(1, ((x && x.v) || 3) / 9), s = x && x.snow; _gsHiss(c, o, t, { f: (s ? 900 : 420) + k * 700, f2: (s ? 700 : 360) + k * 500, q: .5, a: .09, d: .34, peak: .018 + k * .05 }); if (!s) _gsTone(c, o, t + .03, { f: 130 + k * 60, f2: 110, a: .01, d: .07, peak: .03 + k * .03 }); },
  sledland: (c, o, t) => { _gsHiss(c, o, t, { f: 900, f2: 260, q: .6, a: .004, d: .24, peak: .15 }); _gsTone(c, o, t, { f: 120, f2: 62, a: .004, d: .14, peak: .16 }); },
  sledbonk: (c, o, t) => { _gsTone(c, o, t, { f: 520, f2: 480, a: .002, d: .5, peak: .1 }); _gsTone(c, o, t, { f: 1240, f2: 1180, a: .002, d: .3, peak: .045 }); _gsHiss(c, o, t, { f: 600, f2: 200, q: .6, a: .004, d: .3, peak: .14 }); },
  gate: (c, o, t, R, x) => { const n = [523.3, 587.3, 659.3, 784, 880, 1046.5][Math.min(5, (x && x.k) || 0)]; _gsPluck(c, o, t, n, .06, .5); _gsPluck(c, o, t + .06, n * 1.5, .03, .5); },
});
function gardenSledding() { return _lp.r && _lp.r.sled || null; }
const _sdH = (x, y) => _sdl.raw ? V3h(x, y) : _lpH(x, y, 0);
const _sdSnow = () => { try { return Vale3D.U.uSnow.value > .3; } catch (e) { return false; } };
const _sdIce = (x, y) => { try { return !!Vale3D.iceAt(x, y); } catch (e) { return false; } };
/** The way down from (x, y), and how steep: [ux, uz, slope]. */
function _sdFall(x, y) { const e = .8, gx = (_sdH(x - e, y) - _sdH(x + e, y)) / (2 * e), gz = (_sdH(x, y - e / .8) - _sdH(x, y + e / .8)) / (2 * e), s = Math.hypot(gx, gz); return s < .001 ? [0, 0, 0] : [gx / s, gz / s, s]; }
/** The run of it for one step: F { x, y, g, h, v, vs, air }, keys: a wanted heading or null, how hard to turn. Says what stopped it, or ''. */
function _sdStep(F, dt, want) {
  const c = Math.cos(F.h), s = Math.sin(F.h), e = .55, ice = _sdIce(F.x, F.y);
  if (!F.air) {
    const sl = (_sdH(F.x + c * e, F.y + s * e / .8) - _sdH(F.x - c * e, F.y - s * e / .8)) / (2 * e), mu = ice ? SLED.ice : F.snow ? SLED.snow : SLED.grass, k = Math.max(-1.1, Math.min(1.1, sl)); F.pt += (k - F.pt) * (1 - Math.exp(-dt * 9)); let a = -k * 1.75 * SLED.g / Math.sqrt(1 + k * k) - mu * SLED.g - SLED.drag * F.v * F.v, t = 0;
    if (want != null) { t = Math.atan2(Math.sin(want - F.h), Math.cos(want - F.h)); if (Math.abs(t) > 2.3) { a -= SLED.brake; F.brake = 1; t = 0; } else { F.brake = 0; a -= Math.abs(t) * .7; } } else { F.brake = 0; const f = _sdFall(F.x, F.y); if (f[2] > .03) { t = Math.atan2(f[1], f[0]) - F.h; t = Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, f[2] * 2.2); } }
    const m = SLED.turn * (1 - Math.min(.45, F.v * .045)) * dt, d = Math.max(-m, Math.min(m, t * dt * (want != null ? 6 : 2.4))); F.h += d; F.lean += (Math.max(-1, Math.min(1, d / dt / 2.2)) - F.lean) * (1 - Math.exp(-dt * 7)); F.v = Math.max(0, Math.min(SLED.max, F.v + a * dt)); F.sl = sl;
  } else { if (want != null) { const t = Math.atan2(Math.sin(want - F.h), Math.cos(want - F.h)); if (Math.abs(t) < 2.3) F.h += Math.max(-1, Math.min(1, t)) * dt * .9; } F.lean *= 1 - Math.min(1, dt * 3); }
  // along, and round the edge of whatever is in the way
  const st = F.v * dt; let ok = false; for (const a of [0, .3, -.3, .7, -.7, 1.1, -1.1]) {
    const h = F.h + a, k = Math.cos(a), x = F.x + Math.cos(h) * st * k, y = F.y + Math.sin(h) * st * k / .8, nx = x + Math.cos(h) * .22, ny = y + Math.sin(h) * .22 / .8; if (_glOut(nx, ny) || _glWall(nx, ny, F.g) || st > .1 && _glWall(F.x + (nx - F.x) * .5, F.y + (ny - F.y) * .5, F.g)) continue; const over = F.air && F.g > _glBelow(nx, ny).h + .15; if (!over && !_gwFree(nx, ny)) { if (_ghtWet(nx, ny) && !_ghtDeck6(nx, ny) && _ghtSwimFree(x + Math.cos(h) * .9, y + Math.sin(h) * .9 / .8) && _lpOpen(x + Math.cos(h) * 1.1, y + Math.sin(h) * 1.1 / .8)) { F.wx = x + Math.cos(h) * 1.1; F.wy = y + Math.sin(h) * 1.1 / .8; return 'wet'; } continue; }
    if (!over && _sdH(nx, ny) - F.g > .75) continue; F.d += Math.hypot(x - F.x, (y - F.y) * .8); F.x = x; F.y = y; if (a) { F.hit = Math.max(F.hit, F.v * Math.abs(Math.sin(a))); F.h += a * .5; F.v *= 1 - Math.min(.5, Math.abs(a) * .22); } ok = true; break;
  } if (!ok) return F.v > 3.4 ? 'bonk' : 'stop';
  // up and down: the ground carries you until it falls away faster than you do
  const g0 = _sdH(F.x, F.y); if (F.air) { F.at += dt; F.vs -= SLED.air * dt; F.g += F.vs * dt; if (F.g <= g0) { F.g = g0; F.air = 0; F.vs = 0; F.land = F.at; F.best = Math.max(F.best, F.at); F.at = 0; F.v *= .95; } }
  else { const vg = (g0 - F.g) / Math.max(.001, dt), fall = F.g + F.vs * dt - SLED.air * dt * dt / 2; if (F.v > 3.2 && fall > g0 + .012 + (F.v < 4.5 ? .02 : 0) && F.vs - vg > 1.1) { F.air = 1; F.at = 0; F.g = fall; F.vs -= SLED.air * dt; } else { F.vs += (vg - F.vs) * (1 - Math.exp(-dt * 16)); F.g = g0; } }
  if (F.v < .35 && !F.air && (F.brake || -(F.sl || 0) * SLED.g < .5)) { F.slow += dt; if (F.slow > .25) return 'stop'; } else if (F.v < .5 && !F.air) { if ((F.stuck = (F.stuck || 0) + dt) > 1) return 'stop'; } else F.slow = F.stuck = 0; return '';
}
const _sdNew = (x, y, h, v) => ({ x, y, g: _sdH(x, y), h, v, vs: 0, air: 0, at: 0, pt: 0, lean: 0, d: 0, t: 0, hit: 0, slow: 0, best: 0, land: 0, brake: 0, snow: _sdSnow(), say: 0, got: new Set(), run: null });
/** What a run from here would be like: { d, drop, L: [[x, y]...] }. */
function _sdTry(x, y, h, secs) { const F = _sdNew(x, y, h, SLED.push), g = F.g, L = []; let n = 0; for (let t = 0; t < secs; t += .06) { const r = _sdStep(F, .06, null); if (F.d >= n * .4) { n++; L.push([F.x, F.y, F.d]); } if (r || F.v < .8) { F.end = r; break; } } return { d: F.d, drop: g - F.g, L, end: F.end, F }; }
/** Sat down and pushed off, heading h. */
function gardenSledGo(h) {
  if (_lp.r || _tops.on) return false; if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop(); _gw.path = []; _gw.then = null; _gw.hold = null; _gw.netting = null; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true;
  const x = _gw.px, y = _gw.py, F = _sdNew(x, y, h, SLED.push); _lp.r = { kind: 'sled', sled: F, from: { x, y }, to: { x, y }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: F.g, g1: F.g, yaw: Math.PI / 2 - h }; try { gardenSfx('hop'); } catch (e) { /* quiet */ } _gwEnsureLoop(); _sdTell(F, 0);
  const R = (_sdl.runs || []).find(r => Math.hypot(r.x - x, (r.y - y) * .8) < 2.6 && !r.done); if (R) { F.run = R; F.h = h = R.h; } const G = _gdfG(); if (G && G.seen && !G.seen['sd.first']) { G.seen['sd.first'] = _gdfToday(); _gdqSay('The arrows steer. Pull back to brake. Space hops.', F.snow ? 'snowflake' : 'mountain'); } return true;
}
function _sdTell(F, end) { F.say = SLED.say; const q = end ? 0 : SLED.say * .9, c = Math.cos(F.h) * F.v, s = Math.sin(F.h) * F.v, x = F.x + c * q, y = F.y + s * q / .8; try { gardenLiveFx('mv', 'sled', { x: Math.floor(F.x), y: Math.floor(F.y), pc: [Math.round(x * 10), Math.round(y * 10), end ? 1 : 0], n: Math.max(0, Math.min(999, Math.round((F.air ? F.g + F.vs * q : _lpH(x, y, 0)) * 20))) }); } catch (e) { /* alone */ } }
/** Space: a hop, or with air enough under you, the umbrella. */
function gardenSledHop(ev) { const F = gardenSledding(); if (!F) return false; if (ev && ev.repeat) return true; if (F.air) { if (F.at > .12 && _glRoom(F.x, F.y, F.g, Math.cos(F.h), Math.sin(F.h)) === 1) { _sdScore(F); gardenGlideOpen(F.x, F.y, F.g, Math.cos(F.h), Math.sin(F.h), F.v); _lp.r.fly.vs = 1.6; } } else { F.air = 1; F.at = 0; F.vs = Math.max(0, F.vs) + SLED.hop; F.g += .03; try { gardenSfx('hop'); } catch (e) { /* quiet */ } } return true; }
/** It is over: stood up, in the water, or in a heap. */
function _sdEnd(F, how) {
  const V = window.Vale3D; _sdTell(F, 1); _sdScore(F); if (how === 'wet') { try { gardenSfx('hop'); } catch (e) { /* quiet */ } _glOff({ x: F.x, y: F.y, g: F.g, h: F.h, from: { x: F.x, y: F.y } }, 'dive', F.wx, F.wy); return; }
  _lp.r = null; const f = _gwFree(F.x, F.y) ? F : _gwNearestFreePt(F.x, F.y, 6) || F; _gw.px = f.x; _gw.py = f.y; _gw.gq = null; _gw.reach = null; _gwSaveSoon();
  if (how === 'bonk') { try { gardenSfx('sledbonk'); V.fx(F.snow ? 'snow' : 'leaf', { x: F.x, y: F.g + .3, z: F.y * .8, n: 26, up: 1.6, out: 1.4 }); V.shake(.03, .3); V.pose('me', 'playdead', 1.3); } catch (e) { /* unhurt */ } }
}
function gardenSledFrame(dt) {
  const R = _lp.r, F = R.sled, V = window.Vale3D, W = GARDEN_WORLD, keys = _gw.keys; if (!V || !V.stand || gardenLayer()) { _lp.r = null; return; } dt = Math.min(dt, .05); F.t += dt; const kv = gardenKeyVec(), want = kv ? Math.atan2(kv[1], kv[0]) : null, was = F.air; F.hit = 0; F.land = 0; F.snow = _sdSnow();
  const how = _sdStep(F, dt, want); R.yaw = Math.PI / 2 - F.h; _gw.px = F.x; _gw.py = F.y; _gw.moving = false; if (Math.abs(Math.cos(F.h)) > .3) _gw.face = Math.cos(F.h) > 0 ? 1 : -1; if (typeof _gaFace === 'function') _gaFace(Math.atan2(Math.sin(F.h) / .8 * W.cellH, Math.cos(F.h) * W.cellW) * 180 / Math.PI);
  if (was && !F.air) { try { if (F.land > .22) { gardenSfx('sledland'); V.fx(F.snow ? 'snow' : 'dust', { x: F.x, y: F.g + .05, z: F.y * .8, n: Math.min(24, 6 + Math.round(F.land * 22)), up: .9, out: 1.1 }); if (F.land > .5) V.shake(.012, .18); } } catch (e) { /* soft */ } }
  if (!F.air && (F.sfx = (F.sfx || 0) - dt) <= 0 && F.v > .8) { F.sfx = .2; try { gardenSfx('sledrun', { v: F.v, snow: F.snow }); } catch (e) { /* quiet */ } } _sdGates(F); if ((F.say -= dt) <= 0) _sdTell(F, 0); if (how) _sdEnd(F, how);
}
/** How far, how long in the air. Your longest is kept, and the first few good ones pay. */
function _sdScore(F) {
  const G = _gdfG(), d = Math.round(F.d); if (!G || !G.seen || F.done) return; F.done = 1; if (F.run && F.got.size && F.got.size < F.run.at.length) _gdqSay(`${F.got.size} of ${F.run.at.length} pairs of flags.`, 'flag'); const best = parseInt(G.seen['sd.best'], 10) || 0; if (d <= best || d < 12) return; G.seen['sd.best'] = String(d).padStart(4, '0'); let c = 0; for (const [m, p] of [[15, 10], [30, 20], [50, 40], [80, 80]]) if (d >= m && !G.seen['sd.m' + m] && G.led && !G.led['sdm.' + m]) { G.seen['sd.m' + m] = _gdfToday(); G.led['sdm.' + m] = { d: _gdfToday(), k: 'dp', c: p, x: 4, n: 1 }; c += p; }
  _gdqSay(`${d} paces on ${F.snow ? 'the sledge' : 'a tea tray'}${best ? ', your longest yet' : ''}.${c ? ` +${c} coins.` : ''}`, F.snow ? 'snowflake' : 'mountain'); try { _gdSave(); if (c) gardenSfx('buy'); } catch (e) { /* quiet */ }
}
/* ---------- the way down, offered ---------- */
/** From where you stand: the heading of a run worth sitting down for, or null. */
function gardenSledWay() {
  if (gardenLayer() || _tops.on || _lp.r || !window.Vale3D || !Vale3D.stand || _ght.swim || _gw.boat || _m6.ride || _gw.px >= GARDEN_WORLD.roomX - 1) return null; const t = performance.now(), k = Math.round(_gw.px * 2) + ',' + Math.round(_gw.py * 2); if (_sdl.at === k && t - _sdl.t < 4000) return _sdl.way; if (_gw.moving && t - _sdl.t < 220) return null; _sdl.at = k; _sdl.t = t; _sdl.way = null;
  const x = _gw.px, y = _gw.py, near = (_sdl.runs || []).find(r => !r.done && Math.hypot(r.x - x, (r.y - y) * .8) < 2.2); if (near) return _sdl.way = { h: near.h, run: near }; const f = _sdFall(x, y); if (f[2] < .16) return null; const h = Math.atan2(f[1], f[0]), q = _sdTry(x, y, h, 5); return _sdl.way = q.d > 8 && q.drop > 1.5 ? { h } : null;
}
function gardenSledRows(px, py) { const w = gardenSledWay(); if (!w) return []; const s = _sdSnow(); return [{ key: 'sled:go', act: 'move', words: w.run ? 'Race down the flags' : s ? 'Sledge down' : 'Slide down on a tray', icon: w.run ? 'flag' : s ? 'snowflake' : 'mountain', x: px + Math.cos(w.h) * (w.run ? .3 : 1.1), y: py + Math.sin(w.h) * (w.run ? .3 : 1.1) / 1.3, src: 'sled', run: () => gardenSledGo(w.h) }]; }
/* ---------- the flags ---------- */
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
    if (F.got.size === R.at.length) { const G = _gdfG(), t = Math.round(F.t * 10), best = parseInt(G && G.seen && G.seen['sd.time'], 10) || 0, rec = !best || t < best, c = 16 + _gdqHash(_sdl.day + R.key) % 10, paid = _gdfPayDay('sled.' + R.key, c, 3); if (rec && G && G.seen) G.seen['sd.time'] = String(t).padStart(4, '0'); R.done = true; _gdqSay(`Every flag, in ${(t / 10).toFixed(1)} seconds${rec && best ? ', your best' : ''}.${paid ? ` +${c} coins.` : ''}`, 'flag'); try { _gdSave(); gardenSfx('sparkle'); } catch (e) { /* quiet */ } } }
}
/** Has this pair been passed on the run you are on? */
function gardenSledGate(R, i) { const F = gardenSledding(); return !!F && F.run === R && F.got.has(i); }
