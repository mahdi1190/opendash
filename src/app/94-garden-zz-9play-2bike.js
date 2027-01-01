/* ============================================================
   BICYCLES. A rack stands beside the board in every town, there are always some in it. E takes one; the arrows or WASD steer and pedal, pulling back
   brakes, Shift stands on the pedals, Space rings the bell (people jump aside), E gets off. It has weight: it gathers way, leans into a turn, runs down
   a hill by itself and labours up one, shakes on cobbles. A friend can sit on the rack behind. Left somewhere, it stays there for whoever finds it.
     _lp.r = { kind: 'bike', bike: F }        while you ride it (the leaps' own way of having your body: 94-garden-zz-7leap.js)
     F { x, y, g, h (heading, x along, y down), v, vs (up), air, lean, cr (the crank's angle), rough, load, pal (slot of who sits behind), wob }
     _lp.r = { kind: 'bike', on: slot }       while you sit behind somebody
     A.bk                                     a friend's bicycle as it was last told, carried on between
     gardenBike() -> F or null    gardenBikeJolt(f) -> f(strength) hears every knock (the eggs in the basket)
   Told as 'pl' messages: bike [x*80, y*80, g*100, h*1000, v*100, lean*100, basket, who sits behind + 1], bell, off, hop (gets on behind: slot + 1, 0 off),
   push [which way * 1000, how hard 1 or 2] from whoever sits behind: feet on the road and weight in the bend (F.hp, for as long as it is said again).
   Left ones are rows of the garden's book, x.play.bk-<whose>: { x, y (tenths), h (hundredths), t (day) }.
   ============================================================ */
const BIKE = Object.freeze({ v: 6.6, fast: 9.2, push: 3.4, stand: 5.2, brake: 7.5, roll: .3, drag: .011, g: 9, turn: 2.9, grip: 7.4, knock: 3.1, say: .24, seat: .6 });
const _bk = { left: new Map(), jolt: new Set(), say: 0, rows: 0, rough: new Map(), rack: new Map(), hint: null };
const gardenBike = () => (_lp.r && _lp.r.bike) || null;
const gardenBikeJolt = (f) => { _bk.jolt.add(f); return () => _bk.jolt.delete(f); };
/** How rough it is to ride on, 0 flags .. 1 cobbles, and how it drags: by what the ground is, in a town by the kind of its street or square. */
function gardenBikeGround(x, y) {
  const k = Math.floor(x * 1.5) * 4096 + Math.floor(y * 1.5), had = _bk.rough.get(k); if (had) return had; let r = null; if (_bk.rough.size > 3000) _bk.rough.clear(); const C = cityPlan(), inside = (P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  if (C) { for (const p of C.places || []) if (Math.abs(p.poly[0][0] - x) < 34 && Math.abs(p.poly[0][1] - y) < 40 && inside(p.poly)) { r = p.floor === 'flags' ? [.16, 0] : p.floor === 'lawn' ? [.35, .9] : [.8, .12]; break; } if (!r) for (const s of C.streets || []) { const w = (s.w || 2) / 2; for (let i = 1; i < s.line.length && !r; i++) { const a = s.line[i - 1], b = s.line[i], dx = b[0] - a[0], dz = (b[1] - a[1]) * .8, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * .8 * dz) / l)); if (Math.hypot(x - a[0] - dx * u, (y - a[1]) * .8 - dz * u) < w) r = s.kind === 'lane' || s.kind === 'quay' ? [.9, .12] : s.kind === 'main' ? [.3, 0] : [.55, .04]; } if (r) break; } }
  if (!r) { let s = ''; try { s = gardenBodySurface(x, y) || ''; } catch (e) { s = ''; } r = /stone|tile|cobble|rock|sett/.test(s) ? [.6, .08] : /sand|mud|shingle/.test(s) ? [.3, 2.4] : /wood|board|plank/.test(s) ? [.4, 0] : /path|earth|gravel|dirt/.test(s) ? [.35, .25] : [.45, .95]; } _bk.rough.set(k, r); return r;
}
const _bkNew = (x, y, h) => ({ x, y, g: _lpH(x, y, 0), h, v: 0, vs: 0, air: 0, lean: 0, cr: 0, cad: 0, rough: 0, load: 0, pal: -1, wob: 0, d: 0, t: 0, hit: 0, shake: 0, sl: 0 });
function _bkKnock(F, j) { if (j < .15) return; F.shake = Math.min(1, F.shake + j * .5); for (const f of _bk.jolt) { try { f(j); } catch (e) { console.error('[bike]', e); } } }
/** One step of it. want: the way the keys point (radians) or null. Says 'tip' for a fall, 'wet' for the water's edge. H(x, y) the ground, free(x, y) may a wheel be there. */
function _bkStep(F, dt, want, hard, H, free, wet) {
  const c = Math.cos(F.h), s = Math.sin(F.h), e = .5, G = gardenBikeGround(F.x, F.y), load = 1 + F.load * .05 + (F.pal >= 0 ? .32 : 0), snow = _sdSnow() ? .35 : 0, hp = F.pal >= 0 && F.hp && F.hp.till > F.t ? F.hp : null; F.rough = G[0]; F.hit = 0; F.t += dt; if (hp && want == null && Math.cos(hp.h - F.h) > .3) want = F.h;
  if (!F.air) {
    const sl = Math.max(-.7, Math.min(.7, (H(F.x + c * e, F.y + s * e / .8) - H(F.x - c * e, F.y - s * e / .8)) / (2 * e))); F.sl += (sl - F.sl) * (1 - Math.exp(-dt * 8)); let a = -F.sl * BIKE.g * .82 - (F.v > .02 ? BIKE.roll + G[1] + snow : 0) - BIKE.drag * F.v * F.v, t = 0; F.brake = 0; F.ped = 0;
    if (want != null) {
      t = Math.atan2(Math.sin(want - F.h), Math.cos(want - F.h)); if (Math.abs(t) > 2.45 && F.v > .7) { a -= BIKE.brake; F.brake = 1; t = 0; } else { const two = hp ? hp.hard ? 1.42 : 1.3 : 1, top = Math.min(10.6, (hard ? BIKE.fast : BIKE.v) / Math.sqrt(load) * (1 - Math.min(.45, G[1] * .25)) * two); if (F.v < top) { a += ((hard ? BIKE.stand : BIKE.push) + (hp ? hp.hard ? 4.2 : 3 : 0)) / load * (1 - Math.pow(F.v / top, 3)) + Math.max(0, F.sl) * (hard ? 3.4 : 2); F.ped = 1; } }
    }
    const m = Math.min(BIKE.turn, BIKE.grip / Math.max(1.2, F.v)) * (F.v < .4 ? .8 + F.v : 1) * (hp && t * Math.sin(hp.h - F.h) > .02 ? 1.4 : 1), w = Math.max(-m, Math.min(m, t * 5)); F.h += w * dt; F.w = w; const lean = Math.max(-.5, Math.min(.5, Math.atan(w * F.v / 9.4))); F.lean += (lean - F.lean) * (1 - Math.exp(-dt * 7)); F.v = Math.max(0, Math.min(11, F.v + a * dt)); if (F.v > 1 && Math.abs(w) > 1.6) F.v -= Math.abs(w) * .25 * dt * F.v * .4;
    F.wob = F.v < 1.4 && F.v > .05 ? Math.sin(F.t * 5.2) * .09 * (1 - F.v / 1.4) : 0;
  } else F.lean *= 1 - Math.min(1, dt * 2);
  const st = F.v * dt; if (st > 1e-5) {
    let ok = false; for (const a of [0, .25, -.25, .6, -.6, 1.05, -1.05]) {
      const h = F.h + a, k = Math.cos(a), x = F.x + Math.cos(h) * st * k, y = F.y + Math.sin(h) * st * k / .8, nx = x + Math.cos(h) * .34, ny = y + Math.sin(h) * .34 / .8; if (st > .1 && !(free(F.x + (nx - F.x) * .35, F.y + (ny - F.y) * .35) && free(F.x + (nx - F.x) * .68, F.y + (ny - F.y) * .68)) && free(F.x, F.y)) continue; /* (a wall between here and there) */ if (!free(nx, ny)) { if (!a && F.v > 3 && wet(nx, ny) && wet(F.wx = x + Math.cos(h) * 1.1, F.wy = y + Math.sin(h) * 1.1 / .8, 1)) return 'wet'; continue; } if (H(nx, ny) - F.g > .34) continue;
      F.d += Math.hypot(x - F.x, (y - F.y) * .8); F.x = x; F.y = y; if (a) { F.hit = F.v * Math.abs(Math.sin(a)); F.h += a * .6; F.v *= 1 - Math.min(.6, Math.abs(a) * .35); if (F.hit > 1.2) _bkKnock(F, F.hit * .22); } ok = true; break;
    } if (!ok) { const v = F.v; F.v = 0; if (v > 3.6) { _bkKnock(F, 2.4); return 'tip'; } if (v > 1) _bkKnock(F, v * .3); }
  }
  const g0 = H(F.x, F.y); if (F.air) { F.vs -= 11 * dt; F.g += F.vs * dt; if (F.g <= g0) { const v = -F.vs; F.g = g0; F.air = 0; F.vs = 0; F.land = v; _bkKnock(F, v * .32); if (v > 6.4) return 'tip'; } }
  else { const d = g0 - F.g; if (d < -.16 - F.v * dt * .75) { F.air = 1; F.vs = Math.max(0, F.sl * F.v * .8); } else { if (Math.abs(d) > .075 && Math.abs(d) > Math.abs(F.sl) * F.v * dt * 2.2 + .05) { _bkKnock(F, Math.abs(d) * (1.5 + F.v * .7)); F.v *= .94; } F.g += d * (1 - Math.exp(-dt * 22)); } }
  F.shake = Math.max(0, F.shake - dt * 2.4); if (F.rough > .5 && F.v > 3.4) { F.rat = (F.rat || 0) + (F.v - 3.1) * F.rough * dt * .32; if (F.rat > 1) { F.rat = 0; _bkKnock(F, .34); } } F.cad += ((F.ped ? Math.max(2.6, F.v * 1.75) : 0) - F.cad) * (1 - Math.exp(-dt * 6)); F.cr = (F.cr + F.cad * dt) % 6.28319; F.roll = ((F.roll || 0) + F.v * dt / .22) % 6.28319; return '';
}
/* ---------- getting on, getting off ---------- */
function gardenBikeGo(x, y, h, key) {
  if (_lp.r || typeof _tops !== 'undefined' && _tops.on) return false; if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop(); _gw.path = []; _gw.then = null; _gw.hold = null; _gw.netting = null; if (typeof _ga !== 'undefined' && _ga.el) _ga.el.hidden = true; const F = _bkNew(_gwFree(x, y) ? x : _gw.px, _gwFree(x, y) ? y : _gw.py, h); _lp.r = { kind: 'bike', bike: F, after: 1, from: { x: F.x, y: F.y }, to: { x: F.x, y: F.y }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: F.g, g1: F.g, yaw: Math.PI / 2 - h };
  if (key) { _bk.left.delete(key); try { civicAsk('play', 'bike', { k: key, x: 0 }); } catch (e) { /* it stays in the book until somebody tidies it */ } } gardenSfx('bkbell', { k: .5 }); try { gardenWalkedOnce(); } catch (e) { /* known */ } _gwEnsureLoop(); _bkTell(F); const W = _wdG(); W['bk.n'] = (Number(W['bk.n']) || 0) + 1; return true;
}
function _bkTell(F) { _bk.say = BIKE.say; playTell('bike', [F.x * 80, F.y * 80, F.g * 100, Math.atan2(Math.sin(F.h), Math.cos(F.h)) * 1000, F.v * 100, F.lean * 100, F.load, F.pal + 1]); }
function _bkOff(how) {
  const F = gardenBike(); if (!F) return; _lp.r = null; if (F.pal >= 0) playTell('hop', [0]); F.pal = -1; playTell('off', [how === 'tip' ? 1 : 0]); const side = [F.x - Math.sin(F.h) * .55, F.y + Math.cos(F.h) * .55 / .8], f = _gwFree(side[0], side[1]) ? { x: side[0], y: side[1] } : _gwFree(F.x, F.y) ? F : _gwNearestFreePt(F.x, F.y, 6) || F; if (how !== 'wet') { _gw.px = f.x; _gw.py = f.y; } _gw.gq = null; _gw.reach = null; _gwSaveSoon();
  const T = playTowns().find(t => { const r = _bkRack(t); return r && _plD(r.x, r.y, F.x, F.y) < 2.2; }); if (!T) { try { civicAsk('play', 'bike', { k: 'mine', x: Math.round(F.x * 10), y: Math.round(F.y * 10), h: Math.round(Math.atan2(Math.sin(F.h), Math.cos(F.h)) * 100), t: _gdToday() }); } catch (e) { /* nobody keeps books here */ } }
  if (how === 'tip') { gardenSfx('bkfall'); try { Vale3D.fx('dust', { x: F.x, y: F.g + .2, z: F.y * .8, n: 18, up: 1, out: 1 }); Vale3D.shake(.025, .3); Vale3D.pose('me', 'playdead', 1.5); } catch (e) { /* unhurt */ } } else gardenSfx('hop'); return F;
}
/** How much a rack at (x, y) is in people's way: it is 1.9 long along x, and one takes a bicycle from its +y side. On a wide square it goes to the edge; on a lane or on boards it stands along the edge,
 *  its back to the wall or the water, and leaves room to walk past; across a lane there is no worse place. */
function _bkInWay(G, x, y) {
  const run = (i, j) => { let d = .9; while (d < 4.2 && G.open(x + i * d, y + j * d / .8)) d += .3; return d; }, l = run(-1, 0), r = run(1, 0), b = run(0, -1), f = run(0, 1);
  return (l + r < 8 && Math.max(l, r) < 2.1 ? 14 : 0) + (b + f < 8 && Math.min(b, f) > 1.3 ? 6 : 0) + (f < 2 ? 5 : 0) + (b > 1.3 ? 4 : 0);   // (and it keeps its back to something: never the middle of a square)
}
/** The rack: open ground a few steps from the board. */
function _bkRack(T) { if (_bk.rack.has(T.id) && _bk.of === _play.C) return _bk.rack.get(T.id); if (_bk.of !== _play.C) { _bk.rack.clear(); _bk.of = _play.C; } const G = _ctyGraph(), own = _plSpot(cityPlan(), 'bikes', T.x, T.y); let b = own ? { x: own.at[0], y: own.at[1] } : null, bd = 1e9; if (!own) for (let n = 0; n < 200; n++) { const u = n * 2.4, r = 3.2 + n * .035, x = T.bx + Math.cos(u) * r, y = T.by + Math.sin(u) * r / .8; if (bd <= r) break; if (![0, 1, 2, 3, 4, 5].every(i => G.open(x + Math.cos(i * 1.05) * .85, y + Math.sin(i * 1.05) * .85 / .8, .2)) || T.posts.some(p => _plD(p.x, p.y, x, y) < 1.2)) continue; const q = r + (playRoom(x, y) < 1 ? 9 : 0) + ([[-.8, 1.3], [.8, 1.3], [0, 2.1]].every(([i, j]) => G.open(x + i, y + j / .8, .35) && playRoom(x + i, y + j / .8) > -.4) ? 0 : 7); if (q >= bd) continue; const w = q + _bkInWay(G, x, y); if (w < bd) { bd = w; b = { x, y }; } } _bk.rack.set(T.id, b); return b; }
/** Is there a bicycle to get on here? (the rows below) */
function _bkHere(px, py) { return _bkRows(px, py).length > 0; }
const _bkRows = (px, py) => {
  const out = []; if (_lp.r || playRound() && !VENUE_GAMES[playRound().g].bike) return out; const row = (id, x, y, words, run, pri, at) => out.push({ act: id, key: id, id, src: id, kind: 'room', x, y, stand: at || { x, y }, pri: pri || 7, words, run });
  for (const T of playTowns()) { if (Math.abs(T.bx - px) > 40 || Math.abs(T.by - py) > 40) continue; const r = _bkRack(T);   /* (a town's plan may stand its rack a street from its board) */ if (r && _plD(px, py, Math.max(r.x - .9, Math.min(r.x + .9, px)), r.y) < 1.8) row('bike-rack:' + T.i, r.x, r.y, 'Take a bicycle', () => gardenBikeGo(px, py, Math.atan2((py - r.y) * .8, px - r.x) || 1.57), 7, { x: px, y: py }); }
  for (const [k, b] of _bk.left) if (_plD(px, py, b.x, b.y) < 1.3) row('bike-left:' + k, b.x, b.y, 'Take the bicycle', () => gardenBikeGo(b.x, b.y, b.h, k), 1.4);
  if (typeof _gll !== 'undefined') for (const [w, A] of _gll.actors) { const F = A.bk; if (!F || F.pal >= 0 || F.v > 1.2 || _plD(px, py, F.x, F.y) > 1.6) continue; row('bike-on:' + w, F.x, F.y, `Sit behind ${A.n || 'your friend'}`, () => _bkBehind(w), 12);   /* a friend who waits for you comes before the rack, the talk and the fireworks */
    } return out;
};
playRows(_bkRows);
function _bkBehind(w) { const A = _gll.actors.get(w); if (!A || !A.bk || _lp.r) return; _gw.path = []; _gw.then = null; _lp.r = { kind: 'bike', on: w, after: 1, from: { x: _gw.px, y: _gw.py }, to: { x: _gw.px, y: _gw.py }, s: 0, t: 0, T: 1, d: 0, h: 0, g0: 0, g1: 0, yaw: 0 }; A.bk.pal = vnSlot(); playTell('hop', [w + 1]); gardenSfx('hop'); _gwEnsureLoop(); }
function _bkDown(silent) { const R = _lp.r; if (!R || R.on == null) return; const A = _gll.actors.get(R.on); if (A && A.bk && A.bk.pal === vnSlot()) A.bk.pal = -1; _lp.r = null; if (!silent) playTell('hop', [0]); const f = _gwFree(_gw.px, _gw.py) ? { x: _gw.px, y: _gw.py } : _gwNearestFreePt(_gw.px, _gw.py, 6); if (f) { _gw.px = f.x; _gw.py = f.y; } _gw.gq = null; _gw.reach = null; _gwSaveSoon(); gardenSfx('hop'); }
/* ---------- the body on it ---------- */
const _bkBody = (F, back) => { const b = back ? .47 : 0; return { x: F.x - Math.cos(F.h) * b, y: F.y - Math.sin(F.h) * b / .8, g: F.g, pose: back ? 'cycleback' : F.v < .12 && !F.ped ? 'cyclestand' : 'cycle', k: 0, yaw: Math.PI / 2 - F.h }; };
{ /* eslint-disable no-func-assign */
  const b0 = gardenLeapBody; gardenLeapBody = function (R, q) { if (R.kind !== 'bike') return b0(R, q); if (R.bike) return _bkBody(R.bike); const A = _gll.actors.get(R.on); return A && A.bk ? _bkBody(A.bk, 1) : { x: _gw.px, y: _gw.py, g: _lpH(_gw.px, _gw.py, 0), pose: 'idle', k: 0, yaw: R.yaw }; };
  const n0 = gardenLeapNow; gardenLeapNow = function (A) { if (A) { if (A.bk) return _bkBody(A.bk); if (A.bkOn != null) { const F = _bkOf(A.bkOn); if (F) return _bkBody(F, 1); } } return n0(A); };
  const f0 = gardenLeapFrame; gardenLeapFrame = function (dt) { const R = _lp.r; if (R && R.kind === 'bike') { _lp.r = null; try { f0(dt); } finally { _lp.r = R; } if (R.bike) _bkFrame(R, dt); else _bkBehindFrame(R); return true; } return f0(dt); };
  /* eslint-enable no-func-assign */ }
const _bkOf = (w) => { if (w === vnSlot()) return gardenBike(); const A = _gll.actors.get(w); return A && A.bk || null; };
const _bkFree = (x, y) => !_glOut(x, y) && _gwFree(x, y), _bkH = (x, y) => _lpH(x, y, 0), _bkWet = (x, y, in_) => _ghtWet(x, y) && !_ghtDeck6(x, y) && (!in_ || _ghtSwimFree(x, y) && _lpOpen(x, y));
function _bkFrame(R, dt) {
  const F = R.bike; dt = Math.min(dt, .05); if (!window.Vale3D || !Vale3D.stand || gardenLayer()) { _bkOff(); return; } const kv = gardenKeyVec(), want = kv ? Math.atan2(kv[1], kv[0]) : null, how = _bkStep(F, dt, want, _gw.keys.has('shift'), _bkH, _bkFree, _bkWet); R.yaw = Math.PI / 2 - F.h; _gw.px = F.x; _gw.py = F.y; _gw.moving = false; if (Math.abs(Math.cos(F.h)) > .3) _gw.face = Math.cos(F.h) > 0 ? 1 : -1; if (typeof _gaFace === 'function') { const W = GARDEN_WORLD; _gaFace(Math.atan2(Math.sin(F.h) / .8 * W.cellH, Math.cos(F.h) * W.cellW) * 180 / Math.PI); }
  _bkMiles(F.v * dt, F.pal >= 0);
  if ((F.sfx = (F.sfx || 0) - dt) <= 0 && F.v > .7) { F.sfx = F.ped ? Math.max(.17, .5 / (1 + F.v * .3)) : Math.max(.055, .34 / F.v); if (F.air) F.sfx = .2; else { gardenSfx(F.ped ? 'bkchain' : 'bktick', { k: Math.min(1, F.v / 6) }); if (F.rough > .5) gardenSfx('bkrattle', { k: Math.min(1, F.v / 6) * F.rough }); } } if (F.land) { if (F.land > 1.5) gardenSfx('bkland', { k: Math.min(1, F.land / 6) }); F.land = 0; }
  if (F.v > 3 && !F.air) _bkFolk(F); if ((_bk.say -= dt) <= 0) _bkTell(F); if (how === 'tip') _bkOff('tip'); else if (how === 'wet') { const f = _bkOff('wet'); try { _glOff({ x: f.x, y: f.y, g: f.g, h: f.h, from: { x: f.x, y: f.y } }, 'dive', f.wx, f.wy); } catch (e) { /* dry */ } }
}
/** How far by bicycle, in metres (1.4 to a unit), written down every fifty. */
function _bkMiles(u, two) { _bk.m = (_bk.m || 0) + u * 1.4; if (two) _bk.m2 = (_bk.m2 || 0) + u * 1.4; if (_bk.m < 50) return; playCount('bk.m', _bk.m); _bk.m = 0; if (_bk.m2) playCount('bk.two', _bk.m2); _bk.m2 = 0; }
function _bkBehindFrame(R) { const A = _gll.actors.get(R.on); if (!A || !A.bk) { _bkDown(); return; } const kv = gardenKeyVec(), now = _vnNow(), hard = _gw.keys.has('shift') ? 2 : 1, on = kv ? Math.atan2(kv[1], kv[0]) : null; if (on != null && (now - (R.pushT || 0) > 260 || R.pushH != null && Math.abs(Math.sin(on - R.pushH)) > .3 && now - R.pushT > 90)) { R.pushT = now; R.pushH = on; playTell('push', [on * 1000, hard]); } if (on != null) A.bk.pushN = performance.now() + 400; const b = _bkBody(A.bk, 1), way = Math.hypot(b.x - _gw.px, (b.y - _gw.py) * .8); if (way < 2) _bkMiles(way, true); R.yaw = b.yaw; _gw.px = b.x; _gw.py = b.y; _gw.moving = false; }
/* ---------- the people in the way ---------- */
/** Those in front of a bicycle at F, near side first: f(id, r, along, aside). */
function _bkAhead(F, far, wide, f) { const V = window.Vale3D, M = V && V.street3 && V.street3.M; if (!M) return; const c = Math.cos(F.h), s = Math.sin(F.h); for (const [id, r] of M) { if (r.fix || r.X == null) continue; const dx = r.X - F.x, dz = r.Z - F.y * .8, on = dx * c + dz * s, off = -dx * s + dz * c; if (on > -.2 && on < far && Math.abs(off) < wide) f(id, r, on, off); } }
function _bkShoo(F) { _bkAhead(F, 3.5 + F.v * 1.15, .95, (id, r, on, off) => { if (r.seat) return; const k = (off < 0 ? -1 : 1) * (1.05 - Math.min(.9, Math.abs(off))), t = Vale3D.t; r.shoo = [-Math.sin(F.h) * k, Math.cos(F.h) * k, t + 1.5]; if (r.a && r.a.gesture) r.a.gesture('jump', .55); }); }
function _bkFolk(F) { _bkAhead(F, .55, .34, (id, r, on, off) => { const t = Vale3D.t; if (r.bkT > t) return; r.bkT = t + 4; const k = off < 0 ? -.7 : .7; r.shoo = [-Math.sin(F.h) * k, Math.cos(F.h) * k, t + 2]; F.v *= .42; _bkKnock(F, .9); gardenSfx('bkoi'); if (r.a && r.a.gesture) r.a.gesture('argue', 1.8); _bk.bumped = (_bk.bumped || 0) + 1; }); }
function _bkRing(F) { if ((_bk.rang || 0) > _vnNow()) return; _bk.rang = _vnNow() + 420; gardenSfx('bkbell'); _bkShoo(F); playTell('bell', []); }
/* ---------- the friends' ---------- */
Object.assign(_play.on, {
  bike(w, a) { const A = _gll.actors.get(w); if (!A || a.length < 8) return; const x = a[0] / 80, y = a[1] / 80, F = A.bk || (A.bk = _bkNew(x, y, a[3] / 1000)); F.tx = x; F.ty = y; F.tg = a[2] / 100; F.th = a[3] / 1000; F.v = Math.max(0, Math.min(11, a[4] / 100)); F.tl = Math.max(-.6, Math.min(.6, a[5] / 100)); F.load = Math.max(0, Math.min(12, a[6])); if (a[7] - 1 !== vnSlot() || _lp.r && _lp.r.on === w) F.pal = a[7] - 1; F.at = _vnNow(); if (_plD(F.x, F.y, x, y) > 4) { F.x = x; F.y = y; F.g = F.tg; F.h = F.th; } },
  bell(w) { const F = _bkOf(w); if (!F) return; const d = _plD(F.x, F.y, _gw.px, _gw.py); if (d < 26) gardenSfx('bkbell', { k: 1 / (1 + d * .16) }); _bkShoo(F); },
  push(w, a) { const B = _gll.actors.get(w), on = B && B.bkOn != null ? _bkOf(B.bkOn) : null; if (on) on.pushN = performance.now() + 700; const F = gardenBike(); if (!F || F.pal !== w || a.length < 2) return; F.hp = { h: a[0] / 1000, hard: a[1] > 1, till: F.t + .7 }; if (!_bk.shoved) { _bk.shoved = 1; const A = _gll.actors.get(w); gardenToast((A && A.n || 'Your friend') + ' is pushing with both feet. Two go faster than one.', { icon: 'bike' }); } },
  off(w, a) { const A = _gll.actors.get(w); if (!A || !A.bk) return; const F = A.bk; A.bk = null; if (_lp.r && _lp.r.on === w) _bkDown(true); for (const B of _gll.actors.values()) if (B.bkOn === w) B.bkOn = null; if (a[0]) { const d = _plD(F.x, F.y, _gw.px, _gw.py); if (d < 26) gardenSfx('bkfall', { k: 1 / (1 + d * .16) }); } },
  hop(w, a) { const A = _gll.actors.get(w); if (!A) return; if (A.bkOn != null) { const F = _bkOf(A.bkOn); if (F && F.pal === w) F.pal = -1; } A.bkOn = null; if (a[0] > 0) { const F = _bkOf(a[0] - 1); if (F && (F.pal < 0 || F.pal === w)) { F.pal = w; A.bkOn = a[0] - 1; } } if (_lp.r && _lp.r.on === w) _bkDown(true); },
});
playEach((dt) => {
  if (typeof _gll !== 'undefined') for (const [w, A] of _gll.actors) {
    const F = A.bk; if (F) { if (_vnNow() - F.at > (_lp.r && _lp.r.on === w ? 9000 : 3500) || A.away) { A.bk = null; const g = F.went; if (g && g[2] === F.at && !A.away && Math.hypot(g[0] - A.x, g[1] - A.y) > .3) { if (Math.hypot(g[0] - A.x, g[1] - A.y) > 5) _owStandAt(A, g[0], g[1]); else _gllWalkVia(A, null, g[0], g[1]); } continue; }   /* (nothing more of the bicycle, and a step told since: that is where they are) */ F.tx += Math.cos(F.th) * F.v * dt; F.ty += Math.sin(F.th) * F.v * dt / .8; const k = 1 - Math.exp(-dt * 8); F.x += (F.tx - F.x) * k; F.y += (F.ty - F.y) * k; F.g += (F.tg - F.g) * k; F.h += Math.atan2(Math.sin(F.th - F.h), Math.cos(F.th - F.h)) * k; F.lean += ((F.tl || 0) - F.lean) * k; F.rough = gardenBikeGround(F.x, F.y)[0]; F.ped = F.v > .4; F.cad += ((F.ped ? Math.max(2.6, F.v * 1.75) : 0) - F.cad) * k; F.cr = (F.cr + F.cad * dt) % 6.28319; F.roll = ((F.roll || 0) + F.v * dt / .22) % 6.28319; A.x = F.x; A.y = F.y; A.tx = null; A.way = null; A.gx = A.gy = undefined; A.moving = false; A.leap6 = null; }
    else if (A.bkOn != null) { const G = _bkOf(A.bkOn); if (!G) A.bkOn = null; else { const b = _bkBody(G, 1); A.x = b.x; A.y = b.y; A.tx = null; A.way = null; A.moving = false; A.leap6 = null; } }
  }
  if ((_bk.rows -= dt) <= 0) { _bk.rows = 1; _bkRead(); } _bkHint();
});
/* ---------- the ones left about: rows of the garden's book ---------- */
function _bkRead() { if (typeof civicKeys !== 'function') return; const seen = new Set(); try { for (const k of civicKeys('x.play.bk-')) { const v = civicGet(k); if (!v || !v.x) continue; const id = k.slice(10); seen.add(id); const h = _bk.left.get(id); if (!h || h.x !== v.x / 10 || h.y !== v.y / 10) _bk.left.set(id, { x: v.x / 10, y: v.y / 10, h: (v.h || 0) / 100 }); } } catch (e) { return; } for (const k of _bk.left.keys()) if (!seen.has(k)) _bk.left.delete(k); }
if (typeof civicOn === 'function') civicOn('play', (verb, v, tag) => {
  if (verb !== 'bike' || !v || typeof _cvRole === 'function' && _cvRole() !== 'own') return; const own = String(tag || 'host').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'host'; if (!v.x) { const k = String(v.k || '').replace(/[^a-z0-9]/g, '').slice(0, 16); if (k) civicPut('x.play.bk-' + k, null); return; } const n = (q, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(q) || 0)));
  civicPut('x.play.bk-' + own, { x: n(v.x, 1, GARDEN_WORLD.cols * 10), y: n(v.y, 1, GARDEN_WORLD.rows * 10), h: n(v.h, -315, 315), t: _gdToday() });
});
/* ---------- the keys ---------- */
window.addEventListener('keydown', (ev) => {
  const R = _lp.r; if (!R || R.kind !== 'bike' || ev.ctrlKey || ev.metaKey || ev.altKey || _vnTyping(ev.target) || typeof _gw === 'undefined' || !_gw.on) return; const k = ev.key === ' ' ? ' ' : ev.key.toLowerCase(); if (k !== ' ' && k !== 'e') return; ev.preventDefault(); ev.stopImmediatePropagation(); if (ev.repeat) return;
  if (k === ' ') { const F = R.bike || _bkOf(R.on); if (F) _bkRing(F); } else if (R.bike) { if (_bk.stop && _bk.stop(R.bike)) return; if (R.bike.v > 3.2) { _bk.slow = 1; return; } _bkOff(); } else _bkDown();
}, true);
/** The keys, along the bottom, while no game's strip is there. */
function _bkHint() { const R = _lp.r && _lp.r.kind === 'bike' && !vnBusy() && !_vnh.pick ? _lp.r : null; let h = _bk.hint; if (!R) { if (h) { h.remove(); _bk.hint = null; } return; } const box = _vnHost(); if (!box || h && h.isConnected) return; if (h) h.remove(); h = _bk.hint = document.createElement('div'); h.className = 'vn-hud'; const K = (k, w) => `<span class="vn-k"><kbd>${k}</kbd>${w}</span>`; h.innerHTML = `<div class="vn-keys">${R.bike ? K('WASD', 'steer and pedal') + K('Shift', 'stand on the pedals') : K('WASD', 'push with your feet, lean into the bend')}${K('Space', 'ring the bell')}<button type="button" class="vn-b">Get off</button></div>`; h.addEventListener('pointerdown', (ev) => ev.stopPropagation()); h.querySelector('button').onclick = (ev) => { ev.stopPropagation(); gardenUse(true); }; box.appendChild(h); }
playEach(() => { const F = gardenBike(); if (!F) { _bk.slow = 0; return; } if (_bk.slow) { F.v = Math.max(0, F.v - .16); if (F.v < 1.2) { _bk.slow = 0; _bkOff(); } } });
Object.assign(_gsSfx, {
  bkbell: (c, o, t, R, x) => { const k = (x && x.k) || 1; for (const d of [0, .11, .3, .4]) { _gsBell(c, o, t + d, 1865, .075 * k, .5, 0); _gsTone(c, o, t + d, { type: 'triangle', f: 3730, a: .001, d: .16, peak: .02 * k, lp: 7000 }); } },
  bktick: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'bandpass', f: 3600, q: 2, a: .001, d: .012, peak: .02 + .012 * ((x && x.k) || 0) }); },
  bkchain: (c, o, t, R, x) => { const k = (x && x.k) || .4; _gsHiss(c, o, t, { type: 'bandpass', f: 1500 + k * 500, q: 1, a: .03, d: .14, peak: .012 + k * .014 }); _gsTone(c, o, t, { type: 'triangle', f: 96, f2: 84, a: .02, d: .1, peak: .012, lp: 300 }); },
  bkrattle: (c, o, t, R, x) => { const k = (x && x.k) || .5; for (let i = 0; i < 3; i++) { _gsHiss(c, o, t + i * .045, { type: 'bandpass', f: 700 + i * 260, q: 1.4, a: .001, d: .03, peak: .035 * k }); _gsTone(c, o, t + i * .05, { type: 'triangle', f: 240 + i * 70, a: .001, d: .03, peak: .02 * k, lp: 1600 }); } },
  bkland: (c, o, t, R, x) => { const k = (x && x.k) || .5; _gsTone(c, o, t, { type: 'triangle', f: 130, f2: 66, a: .002, d: .16, peak: .2 * k, lp: 600 }); _gsHiss(c, o, t, { type: 'bandpass', f: 1200, q: .8, a: .001, d: .12, peak: .09 * k }); _gsBell(c, o, t + .02, 1865, .02 * k, .3, 0); },
  bkfall: (c, o, t, R, x) => { const k = (x && x.k) || 1; for (const [d, f] of [[0, 210], [.09, 330], [.17, 180]]) { _gsTone(c, o, t + d, { type: 'triangle', f, f2: f * .6, a: .001, d: .2, peak: .16 * k, lp: 1800 }); _gsHiss(c, o, t + d, { type: 'bandpass', f: 1500, q: .7, a: .001, d: .11, peak: .1 * k }); } _gsBell(c, o, t + .1, 1865, .05 * k, .8, 0); },
  bkoi: (c, o, t) => { _gsTone(c, o, t, { type: 'sawtooth', f: 250, f2: 330, a: .02, d: .13, peak: .07, lp: 1100 }); _gsTone(c, o, t + .13, { type: 'sawtooth', f: 330, f2: 220, a: .02, d: .22, peak: .07, lp: 1500 }); },
});
