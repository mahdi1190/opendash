/* ============================================================
   THE RIDES: getting on, sitting, looking about, getting off.
   A ride is a row anybody can add (the 3D side adds them all, from the map's data):
     gardenRideAdd({ id, kind, name, icon, cars,
       parts: [{ seats: V.SEATS kind, n, hx, hz }],            // the coaches of one car: half sizes, for who is near it and what it pushes aside
       place(car, part, T, out) -> { x, y, z, yaw, pitch, roll },   // units; T = the ride's own seconds
       state(car, T, out) -> { stop, left, stood, next, togo, dir, v },
       due(stop, T) -> seconds until something stands there,
       stops: [{ id, name, x, z }],                           // where a person stands, units
       open: 1 (on and off at any time), watch: 1 (waits for whoever is in its way), solid: 1, own: {...} (a ride people steer: 94-garden-ride-2own.js) })
   What it is about to do is a function of gardenRideClock(), so nobody needs telling. Only WHO SITS WHERE goes over the wire, in the word
   the game already has for what somebody is doing (gl:dg): a = 'ride', u = 'rd_<ride>_<car>_<seat>_<more>'.
   ============================================================ */
const _ride = { rides: new Map(), on: null, ct: 0, cv: null, wire: '', near: null, hud: null, hudT: 0, seat: {}, st: {}, t: 0, aside: 0, first: false };
/** Everybody's seconds: the garden's shared clock, made even. One time for the whole picture (gardenPicture). It is put right by running a little faster or slower,
 *  never by a leap and never backwards; and after a picture that took long (the page was busy) it makes up the time in the next second, so nothing on rails jumps ahead. */
function gardenRideClock() {
  const now = gardenPicture(); if (now === _ride.ct && _ride.cv != null) return _ride.cv; const raw = gardenSeconds(), dt = Math.max(0, now - _ride.ct); _ride.ct = now; _ride.adv = 0;
  if (_ride.cv == null || dt > 5) return (_ride.cv = raw); _ride.cd = (_ride.cd || .016) + (Math.min(dt, .5) - (_ride.cd || .016)) * .15; const go = Math.min(dt, Math.max(.1, _ride.cd * 1.4)), e = raw - _ride.cv - go; if (Math.abs(e) > 3) return (_ride.cv = raw);
  return (_ride.cv += (_ride.adv = go + Math.max(-go * .35, Math.min(go * (.35 + Math.max(0, Math.min(1.2, (e - .3) * 1.6))), e * Math.min(1, go * 3)))));   // (a page that stood still for a second has it back in about a second, not in four)
}
/** How far that clock went on in this picture: whatever waits (a car behind somebody) waits by this, not by the page's own frame time, or it creeps to and fro where it stands. */
function gardenRideStep() { gardenRideClock(); return _ride.adv || 0; }
const _rideW = new Set();
/** fn(dt): the waiting of things on a line that somebody else runs (the trams), stepped with ours. */
function gardenRideWaits(fn, on) { if (on) _rideW.add(fn); else _rideW.delete(fn); }
/** Once in every picture, by whoever comes first (the walk or the 3D world): the clock goes on, whatever waits has waited, whoever stands on a moving floor has been
 *  carried. Only after this does anybody ask where a thing is. Asked again in the same picture it does nothing. */
function gardenRidePicture() {
  gardenRideClock(); if (_ride.pic === _ride.ct) return; _ride.pic = _ride.ct; const dt = _ride.adv || 0; if (typeof _gw === 'undefined') return;
  if (_ride.rides.size) _rideWatch(dt); for (const f of _rideW) try { f(dt); } catch (e) { if (!f.bad) { f.bad = 1; console.error('[ride]', e); } } if (typeof gardenFloorCarry === 'function') { try { gardenFloorCarry(dt); } catch (e) { if (gardenStumbles('floor', e, 'floor') > 1) { _fl.on = null; _fl.slip = null; } } gardenFloorFriends(dt); }
}
function gardenRideAdd(R) { R.lag = R.lag || Array(R.cars).fill(0); R.hold = Array(R.cars).fill(1); R.seats = R.parts.reduce((a, p) => { p.from = a; return a + p.n; }, 0); _ride.rides.set(R.id, R); return R; }
function gardenRideDrop(id) { if (_ride.on && _ride.on.R.id === id) _ride.on = null; _ride.rides.delete(id); }
function gardenRiding() { const O = _ride.on; return O && !O.leave ? { id: O.R.id, kind: O.R.kind, name: O.R.name, car: O.car, seat: O.seat } : null; }
function gardenRideOf(A) { return A && A.rd && _ride.rides.has(A.rd.id) ? A.rd : null; }
/** The ride's own time: the clock, less whatever it has waited for somebody in its way. */
/* How late a car is, because somebody stood on the rails, is one number for everybody, and ONE page decides it: the garden's own when its player is near,
   else the friend's who is (coDecides). It says so the moment the car begins to wait or goes on, and now and then between: 'rl.<car>', n the lateness
   in hundredths, v 'how free the brake is, what it is wanted to be, the clock'. The others work the same sum from that moment on, so what they see
   is where the car is now, not where it was when the word was sent. */
const _rlS = new Map(), RL_NEAR = 60, _rlNow = () => Math.floor(gardenSeconds() * 100) % 1e8;
/** Is it for this page to say what happens at (x, z)? The first of those within r units; nobody near: the garden's own page. */
function coDecides(x, z, r) {
  if (!coLinked()) return true; const me = _ow.role === 'guest' ? _glv.w : 0; let b = 99, n = _gw.px < GARDEN_ROOM_X && Math.hypot(_gw.px - x, _gw.py * RIDE_ZS - z) < r ? me : 99;
  for (const [w, A] of _gll.actors) if (w < b && w !== me && !A.away && !A.rm && Math.hypot(A.x - x, A.y * RIDE_ZS - z) < r) b = w; return n < 99 || b < 99 ? n < b : me === 0;
}
/** One step of a car's waiting. st: { lag, k (1 rolling, 0 stands) }; want: what k goes to; how: (st, want, dt), the car's own way of braking.
 *  Who waits for somebody on the rails tells the PLACE it must stop at (stop, a whole number the car's own wantOf(lag, stop, secondsAgo) understands; -1: none):
 *  one word is enough for every page to brake to the same spot by itself, and a word that comes late leaves nobody's car standing somewhere else. */
const _rlWant = (S, ago, of) => { if (S.stop >= 0 && of) S.want = of(S.lag, S.stop, ago); return S.want; };
function coLag(key, st, mine, want, how, dt, stop = -1, of = null) {
  if (!coLinked()) { how(st, want, dt); return want; } const k = 'rl.' + key, r = coGet(k), now = performance.now(); let S = _rlS.get(key);
  const first = !S; if (!S) { _rlS.set(key, S = { r: null, fresh: true, lag: _ow.role === 'guest' ? 0 : st.lag, k: 1, want: 1, said: 1, stop: -1, at: 0, mine, t0: now }); st.k = 1; }
  const heard = !!(r && r !== S.r && (!mine || S.fresh || (r.w || 0) !== (_ow.role === 'guest' ? _glv.w : 0) && S.k === 1 && S.want === 1)), lag0 = S.lag; if (heard) {
    const v = /^(\d{1,3}),(\d{1,3}),(\d{1,8})(?:,(\d{1,5}))?$/.exec(r.v || ''); S.lag = Math.max(0, r.n / 100); S.k = v ? Math.min(1, v[1] / 100) : 1; S.want = v ? Math.min(1, v[2] / 100) : 1; S.stop = v && v[4] ? +v[4] : -1; let age = v ? (_rlNow() - v[3]) / 100 : 0; if (age < -5e5) age += 1e6; age = Math.max(0, Math.min(9, age)); for (; age > .001; age -= .05) how(S, _rlWant(S, age, of), Math.min(.05, age));
  } S.r = r; S.fresh = false; const took = mine && !S.mine, left = !mine && S.mine; S.mine = mine;   // (whose word it is has changed hands: the last word of who had it counts even when it comes late, and who has it now says where they are)
  let moved = false; if (mine) { S.want = want; if (stop < 0 || S.stop < 0 ? stop !== S.stop : stop % 2 !== S.stop % 2 || Math.abs(stop - S.stop) > 3) { S.stop = stop; moved = true; } } else if (!r && S.want < 1) { S.want = 1; S.stop = -1; } if (took || mine && heard) S.tell = true; how(S, _rlWant(S, 0, of), dt);   // (whoever held it has gone: it rolls on)
  if (mine || left && S.busy) { const busy = S.k < 1 || S.want < 1 || S.lag > .02, step = S.tell = moved || S.tell || S.stop < 0 && (Math.abs(S.want - S.said) > .07 || (S.want === 1) !== (S.said === 1)); if (left || step && now - S.at > 60 || busy && now - S.at > (S.k < 1 ? 900 : 2500) || !busy && S.busy) { S.at = now; S.said = S.want; S.tell = false; coSet(k, Math.round(S.lag * 100), { v: Math.round(S.k * 100) + ',' + Math.round(S.want * 100) + ',' + _rlNow() + (S.stop < 0 ? '' : ',' + S.stop), ttl: busy ? 7 : 3 }); } S.busy = busy; }
  // (somebody who has just come has it at the first word, and so has a car too far off to be seen to leap: not after ten seconds of running after it)
  // what is seen runs after what is known: it stands still at most, or goes half as fast again, and changes from one to the other softly. Never back, never a leap
  const d = S.lag - st.lag, own = Math.max(-1, Math.min(1, S.lag - lag0)) / Math.max(dt, .001); st.k = S.k; const young = heard && S.t0 && now - S.t0 < 8000; if (young) S.t0 = 0; if (first || young || (st.d || 0) > 70 && Math.abs(d) > .4 || Math.abs(d) > 9 || !(dt > 0)) { st.lag = S.lag; st.r = 0; return S.want; }
  const go = Math.max(-.5, Math.min(1, (heard ? st.r || 0 : own) + Math.max(-.5, Math.min(.8, d * 1.8)))), was = st.r || 0; st.r = was + Math.max(-dt * 2.6, Math.min(dt * 2.6, go - was)); st.lag = Math.max(0, st.lag + st.r * dt); return S.want;
}
coOn('rl', { ok: (t, q) => q.o === 'set' && q.n >= 0 && q.n <= 200000 && /^\d{1,3},\d{1,3},\d{1,8}(,\d{1,5})?$/.test(q.v || ''), ready() { _rlS.clear(); }, link() { _rlS.clear(); } });
/** For somebody who has just come: every car that is late now. */
function _rlList() { const out = []; for (const R of _ride.rides.values()) if (R.watch) for (let c = 0; c < R.cars; c++) if (R.lag[c] > .2) out.push(['r-' + R.id + '-' + c, Math.round(R.lag[c] * 100), '']); const V = window.Vale3D; if (V && V.tramLags) out.push(...V.tramLags()); return out; }
coWorld('rl', { list: _rlList });
const _rideT = (R, car) => gardenRideClock() - (R.lagOf ? R.lagOf(car) : R.lag[car] || 0);
const _ridePart = (R, seat) => { let i = R.parts.length - 1; while (i && R.parts[i].from > seat) i--; return i; };
const _rideSeats = (kind) => { const V = window.Vale3D; return V && V.SEATS && V.SEATS[kind]; };
/** Where a seat is now: { x, y, z (units), yaw, pitch, roll, pose }; sit: y is the board you sit on, else what you stand on. */
function gardenRideSeat(R, car, seat, out) {
  out = out || {}; const T = _rideT(R, car), p = _ridePart(R, seat), P = R.parts[p], K = _rideSeats(P.seats), g = R.place(car, p, T, _ride.seat); if (!K || !g) return null; const s = K.at(seat - P.from, T, _ride.st), pi = g.pitch || 0, ro = g.roll || 0, cr = Math.cos(ro), sr = Math.sin(ro), cp = Math.cos(pi), sp = Math.sin(pi), cy = Math.cos(g.yaw), sy = Math.sin(g.yaw), x1 = s.x * cr - s.y * sr, y1 = s.x * sr + s.y * cr, y2 = y1 * cp + s.z * sp, z2 = -y1 * sp + s.z * cp;
  out.x = g.x + x1 * cy + z2 * sy; out.y = g.y + y2; out.z = g.z - x1 * sy + z2 * cy; out.yaw = g.yaw + (s.ry || 0); out.pose = s.pose || 'sit'; const c = Math.cos(s.ry || 0), q = Math.sin(s.ry || 0); out.pitch = pi * c + ro * q + (s.rx || 0); out.roll = ro * c - pi * q + (s.rz || 0); return out;
}
/** Who of your friends sits in this car: Map seat -> their figure's record. */
function gardenRideWho(R, car) { const M = new Map(); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A.rd && !A.rd.off && A.rd.id === R.id && A.rd.car === car && !A.away) M.set(A.rd.seat, A); return M; }
/** A seat to sit down on (not a strap to hang from). */
const _rideSits = (pose) => /^(sit|paddle|row|boat)/.test(pose);   /* (the oars, the pedals: 94-garden-ride-7row.js) */
/** The best free seat: beside a friend who is on already, else the nearest to you in that coach. */
function _rideFree(R, car, part, x, z, not) {
  const W = gardenRideWho(R, car), S = {}; let b = -1, bd = 1e9; const F = [...W.keys()].map(k => { const q = gardenRideSeat(R, car, k, {}); return q && [q.x, q.z]; }).filter(Boolean);
  for (let k = 0; k < R.seats; k++) { if (W.has(k) || k === not) continue; const q = gardenRideSeat(R, car, k, S); if (!q || R.floor && !_rideSits(q.pose)) continue; let d = Math.hypot(q.x - x, q.z - z) + (part != null && _ridePart(R, k) !== part ? 5 : 0) + (q.pose === 'hang' ? 1.2 : q.pose === 'stand' ? .6 : 0); for (const f of F) d -= Math.max(0, 3 - Math.hypot(q.x - f[0], q.z - f[1])); if (d < bd) { bd = d; b = k; } } return b;
}
/** How far (x, z) is outside a coach's sides (0: in it), and on which side. */
function _rideBox(R, car, part, x, z, T, out) { const g = R.place(car, part, T, _ride.seat), P = R.parts[part], dx = x - g.x, dz = z - g.z, c = Math.cos(g.yaw), s = Math.sin(g.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c, ox = Math.abs(lx) - P.hx, oz = Math.abs(lz) - P.hz; out.lx = lx; out.lz = lz; out.ox = ox; out.oz = oz; out.y = g.y; out.c = c; out.s = s; out.d = Math.hypot(Math.max(0, ox), Math.max(0, oz)); return out; }
/** How long that is, as you would say it at a stop. */
const _rideSoon = (s) => s < 1.5 ? 'is here' : s < 9 ? 'any moment now' : s < 50 ? `in ${Math.ceil(s / 10) * 10} seconds` : s < 95 ? 'in a minute' : `in ${Math.round(s / 60)} minutes`;
/** What comes next to a stop and when: a line with numbers and two ends says which (R.next), the others say their name. -> { d, words } */
function _rideNext(R, i) { const q = R.next ? R.next(i, (c) => _rideT(R, c)) : null, d = q ? q.d : R.due(i, _rideT(R, 0)), t = _rideSoon(d); return { d, name: q ? q.name : R.Name, words: (q ? q.name : R.Name) + (d < 1.5 ? ' ' : ', ') + t }; }
const _rideClock = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const _rideLayer = () => (typeof gardenLayer === 'function' ? gardenLayer() || 0 : 0);   // (a ride of the ground, or of the rooms under it: R.layer)
/** How high your body is for what comes past: on the water when you are in it, not on the bed far under it. */
const _rideFeet = (x, z) => { const h = _rideH(x, z); if (_rideLayer() === 1) return h; try { const w = Vale3D.waterY(x, z / RIDE_ZS); return Number.isFinite(w) && w - h > .6 ? w - .1 : h; } catch (e) { return h; } };
const _rideH = (x, z) => { try { return Vale3D.stand(x, z / RIDE_ZS, _rideLayer() === 1 ? 1 : 0); } catch (e) { return 0; } };

/* ---------- the prompts: one for the thing standing there, one for the time until it comes ---------- */
function gardenRideRows() {
  const out = []; if (_ride.on || !_ride.rides.size || !(window.GardenVale3D && GardenVale3D.on())) return out; if (gardenFloorOn()) { const O = gardenFloorOn(), q = gardenFloorSeat(); if (q) out.push({ key: 'rds:' + O.R.id, src: 'rds:' + O.R.id, act: 'way', kind: O.R.kind, words: O.R.sit || 'Sit down', name: '', x: _gw.px, y: _gw.py - .4, pri: 2, run: () => gardenRideOn(O.R, O.car, O.part, q.seat) }); return out; } const x = _gw.px, z = _gw.py * RIDE_ZS, S = {}, B = {}, h = _rideH(x, z);
  for (const R of _ride.rides.values()) {
    let best = null; if ((R.layer || 0) !== _rideLayer() || R.shut && R.shut()) continue; if (R.fair) { const q = R.floor ? R.F : R.stops[0]; if (Math.hypot(q.x - x, q.z - z) < (R.floor ? R.floor[0].hull[0] + 1.6 : R.wait || 2.6)) out.push({ key: 'rd:' + R.id, src: 'rd:' + R.id, act: 'way', kind: R.kind, words: _gneIn(R), name: '', x: _gw.px, y: _gw.py - .4, pri: 2.4, run: () => { gardenFairGo(R); return true; } }); continue; }   /* (a thing of the fair: one line, always the same; you get on as soon as a car stands there) */
    for (let c = 0; c < R.cars && !R.floor; c++) { const T = _rideT(R, c), s = R.state(c, T, S); if (!R.open && (s.stop < 0 || s.left < (R.hop || 1) || R.auto && s.stop)) continue; if (R.door) { const d = Math.hypot(R.door.x - x, R.door.z - z); if (d < R.door.r && (!best || s.left > best.left)) best = { d, c, p: 0, left: s.left }; continue; } for (let p = 0; p < R.parts.length; p++) { _rideBox(R, c, p, x, z, T, B); if (B.d < (R.reach || 1.5) && Math.abs(B.y - h) < 2.2 && (!best || B.d < best.d)) best = { d: B.d, c, p }; } }
    if (best) { const c = best.c, p = best.p; out.push({ key: 'rd:' + R.id, src: 'rd:' + R.id, act: 'way', kind: R.kind, words: R.words ? R.words(c) : 'Get on ' + R.name, name: '', x: _gw.px, y: _gw.py - .4, pri: 2.4, run: () => gardenRideOn(R, c, p) }); continue; }
    for (let i = 0; i < R.stops.length; i++) { const q = R.stops[i]; if (R.open || Math.hypot(q.x - x, q.z - z) > (R.wait || 2.6)) continue; out.push({ key: 'rdw:' + R.id, src: 'rdw:' + R.id, act: 'way', kind: R.kind, words: _rideNext(R, i).words, name: '', x: _gw.px, y: _gw.py - .4, pri: 1.2, note: true, /* only a notice: a boat's oars, a swim, a seat come before it (94-garden-zz-9map6.js) */ run: () => { gardenRideTimes(R, i); return true; } }); break; }
  } return out;
}
/** What the board at a stop says: where it goes from here and when it is there. */
function gardenRideTimes(R, i) { const seen = new Set([R.stops[i].name, '']), L = R.stops.map((s, k) => [s, k, R.due(k, _rideT(R, 0) + R.due(i, _rideT(R, 0)))]).sort((a, b) => a[2] - b[2]).filter(r => !seen.has(r[0].name) && seen.add(r[0].name)).slice(0, 4), N = _rideNext(R, i); try { gardenToast(`${R.stops[i].name}. ${N.words}.${L.length ? ' This line stops at ' + L.map(r => r[0].name).join(', ').replace(/, ([^,]+)$/, ' and $1') : ''}.`, { icon: R.icon || 'map-pin' }); } catch (e) { /* quiet */ } }

/* ---------- on and off ---------- */
function gardenRideOn(R, car, part, seat) {
  const FO = R.floor ? gardenFloorOn() : null; if (_ride.on || typeof _lp !== 'undefined' && _lp.r || typeof _m6 !== 'undefined' && _m6.ride || typeof _tops !== 'undefined' && _tops.on) return false; const x = _gw.px, z = _gw.py * RIDE_ZS, k = seat != null ? seat : _rideFree(R, car, part, x, z); if (k < 0) { gardenToast('Every seat is taken.', { icon: 'hand' }); return true; }
  try { if (typeof gartEmoteStop === 'function') gartEmoteStop(); if (_ga.cur && _ga.cur.doing) gartActStop(); } catch (e) { /* stood up */ } _gw.path = []; _gw.then = null; _gw.hold = null; _ga.near = null;
  const s = R.state(car, _rideT(R, car), {}); _ride.on = { R, car, seat: k, t: 0, from: { x, y: _rideH(x, z), z }, at: s.stop, hop: R.hop || .55, clash: 0, base: { x: _gw.px, y: _gw.py } }; if (FO) { _ride.on.at = FO.at; _ride.on.sat = 1; _ride.on.from.y = gardenFloorY(); _fl.on = null; } if (R.own && R.own.on) R.own.on(_ride.on); try { gardenSfx('rdstep'); } catch (e) { /* quiet */ } _gwEnsureLoop(); _rideSay(); gardenRideFrame(0);
  const G = _gdfG(); if (G && G.seen && !G.seen['rd.first'] && !R.own && !R.floor) { G.seen['rd.first'] = _gdfToday(); try { gardenToast('Look round as you like, and get off whenever you want.', { icon: 'smile' }); } catch (e) { /* quiet */ } } return true;
}
/** Where you would step down: beside your own seat, on the side the stop is. (R.land(me, out): a ride that goes up in the air says where one comes down from it: { x, z }.) */
function _rideStep(O) {
  if (O.R.land && _ride.me) { const l = O.R.land(_ride.me, {}), f = l && (_gwFree(l.x, l.z / RIDE_ZS) ? { x: l.x, y: l.z / RIDE_ZS } : _gwNearestFreePt(l.x, l.z / RIDE_ZS, 5)); if (f) return f; }
  const R = O.R, T = _rideT(R, O.car), p = _ridePart(R, O.seat), g = R.place(O.car, p, T, {}), s = R.state(O.car, T, {}), q = R.stops[s.stop], me = _ride.me || g, P = R.parts[p]; let x = me.x, z = me.z; const c = Math.cos(g.yaw), n = Math.sin(g.yaw), side = q ? Math.sign((q.x - g.x) * c - (q.z - g.z) * n) || 1 : Math.sign((me.x - g.x) * c - (me.z - g.z) * n) || 1, lx = (x - g.x) * c - (z - g.z) * n, w = side * (P.hx + (R.step || .55)) - lx; x += c * w; z -= n * w;
  const ok = (a, b) => _gwFree(a, b / RIDE_ZS); if (ok(x, z)) return { x, y: z / RIDE_ZS }; const f = _gwNearestFreePt(x, z / RIDE_ZS, 3); if (f && (!q || Math.hypot(f.x - q.x, f.y * RIDE_ZS - q.z) < Math.max(6, P.hz + 4))) return f; return q ? _gwNearestFreePt(q.x, q.z / RIDE_ZS, 6) || O.base : _gwNearestFreePt(x, z / RIDE_ZS, 8) || O.base;
}
function gardenRideOff(o) {
  const O = _ride.on; if (!O || O.leave) return false; if (O.R.stepOff && !(o && o.to)) { const to = O.R.stepOff(O); if (to) o = { to }; } if (O.R.floor && !(o && o.to)) return gardenFloorRise(O); const to = o && o.to || _rideStep(O), me = _ride.me || { x: _gw.px, y: 0, z: _gw.py * RIDE_ZS }; const from = { x: me.x, y: me.y, z: me.z };
  if (!(o && o.to) && _rideFly(O, from, to)) return true; O.leave = { t: 0, T: _rideDownT(from, to), from, to }; if (O.R.own && O.R.own.off) O.R.own.off(O); try { gardenSfx('rdstep'); } catch (e) { /* quiet */ } _ridePay(O); _rideSay(); _rideHud(); return true;
}
/** A ticket in the album: the first ride on each thing, and a coin or two a day for going somewhere. */
function _ridePay(O) {
  const R = O.R, G = _gdfG(); if (!G || !G.seen || O.t < 15 || O.paid) return; O.paid = 1; const s = R.state(O.car, _rideT(R, O.car), {}); if (!R.own && !R.open && s.stop === O.at && O.t < 40) return; const k = 'rd.' + R.kind, neu = !G.seen[k]; if (neu) G.seen[k] = _gdfToday(); const c = neu ? 20 : 6, paid = _gdfPayDay('ride.' + (neu ? 'new.' : '') + R.kind, c, 2), where = R.stops[s.stop];
  try { if (paid) { gardenToast(`${where && !R.open ? where.name + '. ' : ''}${neu ? 'A new ticket for your album: ' + R.name + '.' : 'Your ticket is stamped.'} +${c} coins.`, { icon: 'ticket' }); gardenSfx('buy'); _gdSave(); } } catch (e) { /* quiet */ }
}
/** Off from high up: out into the air under your umbrella, as over the rim of a balloon. */
function _rideFly(O, f, to) {
  if (_rideLayer() || typeof gardenGlideOpen !== 'function' || !window.Vale3D || !Vale3D.topOf || f.y - _rideH(to.x, to.y * RIDE_ZS) < 3.6) return false; let ux = to.x - f.x, uz = to.y * RIDE_ZS - f.z; const l = Math.hypot(ux, uz); if (l < .05) { ux = 0; uz = 1; } else { ux /= l; uz /= l; }
  _ridePay(O); try { gardenSfx('rdstep'); } catch (e) { /* quiet */ } _ride.on = null; _ride.me = null; _gw.px = f.x + ux * .5; _gw.py = (f.z + uz * .5) / RIDE_ZS; _gw.gq = null; _gw.reach = null; _gw.frameGrid = null; _rideSay(); _rideHud(); gardenGlideOpen(_gw.px, _gw.py, f.y, ux, uz, 2.4); return true;
}
/** A click, or the button: up and off, wherever it is. Nothing holds you. */
function gardenRideKey() {
  const O = _ride.on; if (!O) return false; if (O.leave) return true; gardenRideOff(); return true;
}

/** The way on to a seat q, u of it done (0 to 1), from where you stood; first: from the ground (a tower is gone into by its door). Yours and a friend's. */
function gardenRideHop(R, f, q, u, M, first) {
  const e = u * u * (3 - 2 * u), I = first && R.inside; if (I) { const a = Math.min(1, u / .35), b = Math.max(0, (u - .7) / .3), y = f.y + (q.y - f.y) * Math.max(0, Math.min(1, (u - .35) / .35)), x = u < .7 ? f.x + (I.x - f.x) * a : I.x + (q.x - I.x) * b, z = u < .7 ? f.z + (I.z - f.z) * a : I.z + (q.z - I.z) * b; M.x = x; M.y = y; M.z = z; M.pose = 'walk'; M.pitch = M.roll = 0; return M; }
  const x = f.x + (q.x - f.x) * e, z = f.z + (q.z - f.z) * e, y = f.y + (q.y - f.y) * e + Math.sin(u * Math.PI) * .24; M.x = x; M.y = y; M.z = z; if (u < .8) M.pose = 'jump'; return M;
}
/** The way down from it to a place on the ground. */
function gardenRideDown(f, to, u, M) {
  const e = u * u * (3 - 2 * u), z1 = to.y * RIDE_ZS, y1 = _rideH(to.x, z1); M.x = f.x + (to.x - f.x) * e; M.z = f.z + (z1 - f.z) * e; M.y = f.y + (y1 - f.y) * u * u + Math.sin(u * Math.PI) * .22; M.yaw = Math.atan2(to.x - f.x, z1 - f.z); M.pose = 'jump'; M.pitch = M.roll = 0; return M;
}
const _rideDownT = (f, to) => { const h = Math.abs(f.y - _rideH(to.x, to.y * RIDE_ZS)); return Math.max(.45, Math.min(.9, h * .35 + .35), Math.min(1.4, Math.sqrt(h / 9.5) + .25), Math.min(1.2, Math.hypot(to.x - f.x, to.y * RIDE_ZS - f.z) * .26)); };   // (as long as a fall from there, or a jump that far)

/* ---------- every frame, before the walker moves you ---------- */
function gardenRideFrame(dt) {
  try { return _rideFrame(dt); } catch (e) { if (gardenStumbles('ride', e, 'your ride') > 2 && _ride.on) { const M = _ride.me, O = _ride.on; _ride.on = null; _ride.me = null; const x = M && Number.isFinite(M.x) ? M.x : O.base ? O.base.x : _gw.px, z = M && Number.isFinite(M.z) ? M.z : _gw.py * RIDE_ZS, q = _gwNearestFreePt(x, z / RIDE_ZS, 8); if (q) { _gw.px = q.x; _gw.py = q.y; } } return false; }   // (what carries you is in trouble: you are off it, never held)
}
function _rideFrame(dt) {
  if (!_ride.rides.size || typeof _gw === 'undefined' || !_gw.on) { _ride.on = null; return false; } dt = Math.min(dt, .1); gardenRidePicture(); const O = _ride.on; if (!O) { if (!gardenFloorOn()) { _rideAside(dt); gardenFloorSlip(dt); } return false; } const R = O.R; if (!_ride.rides.has(R.id)) { _ride.on = null; return false; }
  _gw.path = []; _gw.then = null; _gw.hold = null; _gw.moving = false; _gw.spd = 0; O.t += dt; const M = _ride.me || (_ride.me = {});
  if (O.leave) {
    const L = O.leave; L.t += dt; const u = Math.min(1, L.t / L.T); gardenRideDown(L.from, L.to, u, M); _gw.px = M.x; _gw.py = M.z / RIDE_ZS;
    if (u >= 1) { _gw.px = L.to.x; _gw.py = L.to.y; _ride.on = null; _ride.me = null; _gw.gq = null; _gw.reach = null; _gw.frameGrid = null; if (typeof _gaFace === 'function') _gaFace(90 - M.yaw * 180 / Math.PI); _gwSaveSoon(); _rideHud(); } return true;
  }
  if (!O.trip && O.t > .3 && typeof gardenKeyVec === 'function') { const kv = !(R.own && R.own.steers && R.own.steers()) && gardenKeyVec(); if (!kv) O.loose = 1; else if (R.floor) { gardenRideOff(); return false; } else if (O.loose && O.t > O.hop + .2 && !(O.hopT && O.t - O.hopT < O.hop) && M.y - _rideFeet(M.x, M.z) < 1.3) { gardenRideOff(); return true; } }   // (you walk: up you get. From high up only by the button or a jump, so that nobody falls off by chance; and who steers with those keys goes on steering)
  if (R.own && R.own.frame) R.own.frame(O, dt); if (!_ride.on || O.leave) return true;
  // two friends in one seat: one of you moves over
  if (O.t > .6 && !O.leave) { const W = gardenRideWho(R, O.car); if (W.has(O.seat)) { if (!O.clash) O.clash = O.t + .3 + (typeof _gll !== 'undefined' && _gll.role === 'visit' ? _glv.w || 0 : 0) * .35; else if (O.t > O.clash) { const k = _rideFree(R, O.car, _ridePart(R, O.seat), M.x, M.z, O.seat); O.clash = 0; if (k >= 0) { O.seat = k; O.from = { x: M.x, y: M.y, z: M.z }; O.hopT = O.t; _rideSay(); } } } else O.clash = 0; }
  const q = gardenRideSeat(R, O.car, O.seat, M); if (!q) { _ride.on = null; return false; } const hop = O.t - (O.hopT || 0); if (hop < O.hop) { gardenRideHop(R, O.from, q, hop / O.hop, M, !O.hopT); M.moving = 1; } else M.moving = 0;
  _gw.px = M.x; _gw.py = M.z / RIDE_ZS; if (typeof _gaFace === 'function' && (O.faceT = (O.faceT || 0) - dt) < 0) { O.faceT = .25; _gaFace(90 - M.yaw * 180 / Math.PI); }
  const s = R.state(O.car, _rideT(R, O.car), _ride.st1 || (_ride.st1 = {})); if (R.auto) { if (s.stop < 0) O.went = 1; else if (O.went && (!s.stop || s.stood > .9)) { gardenRideOff(); return true; } } if ((_ride.hudT -= dt) <= 0) { _ride.hudT = .2; _rideHud(s); }
  return true;
}

/* ---------- nobody is run over: a thing on rails sees who stands before it, slows, rings, waits, and makes the time up ---------- */
const _rideSt = { lag: 0, k: 1 }, _rideHow = (s, want, dt) => { s.k += Math.max(-dt * 1.5, Math.min(dt * .5, want - s.k)); if (s.k < .02 && want === 0) s.k = 0; if (s.k > .998) s.k = 1; if (s.k < 1) s.lag += dt * (1 - s.k); else if (s.lag > 0) s.lag = Math.max(0, s.lag - dt * .2); };
function _rideWatch(dt) {
  if ((_ride.wt = (_ride.wt || 0) - dt) <= 0) { _ride.wt = .1; _ride.people = []; if (!_ride.on && !gardenFloorOn()) _ride.people.push([_gw.px, _gw.py * RIDE_ZS, 0]); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && !A.rm && !A.rd && !A.flo && Number.isFinite(A.x)) _ride.people.push([A.x, A.y * RIDE_ZS, 1]); }
  const S = {}, B = {}; for (const R of _ride.rides.values()) { if (gardenRests(R)) continue; try {
    if (R.own && R.own.tick) { try { R.own.tick(dt); } catch (e) { if (!R.bad) { R.bad = 1; console.error('[ride]', e); } } } if (!R.watch) continue; for (let c = 0; c < R.cars; c++) {
      const T = _rideT(R, c), s = R.state(c, T, S); let stopAt = 1e9; if (s.stop < 0) { const f = R.front(c, T, s.dir, _ride.fr || (_ride.fr = {})); for (const p of _ride.people) { const dx = p[0] - f.x, dz = p[1] - f.z; if (dx * dx + dz * dz > 900) continue; const a = R.ahead(c, T, s.dir, p[0], p[1]); if (a != null && a < stopAt) stopAt = a; } }
      const v = Math.abs(s.v), need = v * v / 3.2 + 1.6; let k = 1; if (stopAt < 1e8) k = Math.max(0, Math.min(1, (stopAt - 1.2) / Math.max(1, need))); const st = _rideSt; st.lag = R.lag[c]; st.k = R.hold[c]; k = coLag('r-' + R.id + '-' + c, st, coDecides(1e6, 1e6, 1), k, _rideHow, dt); R.lag[c] = st.lag; R.hold[c] = st.k;   // (everybody stands on every page: the garden's own decides)
      if (st.k < 1 && k < .6 && (R.bellT = (R.bellT || 0) - dt) <= 0) { R.bellT = 1.7; if (R.ring) R.ring(c); }
    } } catch (e) { gardenStumbles(R, e, 'ride ' + R.kind); } }
  void B;
}
/** What stands or rolls through where you are moves you aside; and if you stay on the rails before a waiting train, you are walked off them. */
function _rideAside(dt) {
  if (!_ride.rides.size) return; const B = _ride.bx || (_ride.bx = {}), x = _gw.px, z = _gw.py * RIDE_ZS; let blocked = false;
  for (const R of _ride.rides.values()) { if (!R.solid && !R.floor || R.fair || (R.layer || 0) !== _rideLayer()) continue; for (let c = 0; c < R.cars; c++) { const T = _rideT(R, c); for (let p = 0; p < R.parts.length; p++) { if (R.floor && R.floor[p] && (R.floor[p].side || !R.solid)) { if (gardenRideYet(R.w9, c * 8 + p)) continue; if (_flAside(R, c, p, x, z, dt)) return; continue; }   /* (a hull with a shape of its own; and every floor that comes in over you, whatever it is: inside a hull its walls hold nobody) */ if (gardenRideYet(R.w8, c * 8 + p)) continue; _rideBox(R, c, p, x, z, T, B); gardenRideGap(R, 'w8', c * 8 + p, Math.max(B.ox, B.oz)); if (B.ox > .16 || B.oz > .12 || Math.abs(B.y - _rideH(x, z)) > 1.4) continue; const m = Math.min(.16 - B.ox, dt * 5), sx = B.lx < 0 ? -1 : 1, nx = x + B.c * sx * m, nz = z - B.s * sx * m; if (B.ox > -.5 || B.oz > -.3) { if (_gwFree(nx, nz / RIDE_ZS)) { _gw.px = nx; _gw.py = nz / RIDE_ZS; } } else { _gw.px = nx; _gw.py = nz / RIDE_ZS; } return; } if (R.watch && R.hold[c] < .15 && R.ahead(c, T, R.state(c, T, _ride.st).dir, x, z) != null) { blocked = R; blocked.c0 = c; } } }
  if (!blocked) { _ride.aside = 0; return; } _ride.aside += dt; if (_ride.aside < 4) return; if (_ride.aside - dt < 4) { try { gardenToast(blocked.Name + ' would like to come past.', { icon: 'hand' }); } catch (e) { /* quiet */ } }
  const f = blocked.front(blocked.c0, _rideT(blocked, blocked.c0), 1, {}), c = Math.cos(f.yaw), s = Math.sin(f.yaw), side = ((x - f.x) * c - (z - f.z) * s) < 0 ? -1 : 1; for (const k of [side, -side]) { const nx = x + c * k * dt * 1.6, nz = z - s * k * dt * 1.6; if (_gwFree(nx, nz / RIDE_ZS)) { _gw.px = nx; _gw.py = nz / RIDE_ZS; break; } }
}

/* ---------- the word to friends ---------- */
const _ride100 = (v) => Math.max(0, Math.round(v * 100)).toString(36);
/** On, another seat, off again (and where to: 'off' and the place): said in the same moment, not with the next look round. What a hand does with a burner or a paddle waits its turn. */
function _rideSay() {
  const O = _ride.on, now = O ? O.R.id + '_' + O.car + '_' + O.seat + (O.leave ? '_off' : '') : ''; _ride.wire = O ? ('rd_' + O.R.id + '_' + O.car + '_' + O.seat + '_' + (O.leave ? 'off' + _ride100(O.leave.to.x) + '-' + _ride100(O.leave.to.y) : O.R.own && O.R.own.wire ? O.R.own.wire(O) : '')).slice(0, 64) : '';
  if (now !== _ride.said) { _ride.said = now; if (O && typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* the next tick says it */ } }
}
/** (94-garden-zz-7act-3sync.js _gadBody asks) */
function gardenRideWire() { return _ride.on ? _ride.wire : ''; }
/** How long ago that began, in tenths of a second (it goes with it: a word that took its time is taken up where it has got to). */
function gardenRideWireAge() { const O = _ride.on; return !O ? 0 : Math.max(0, Math.min(6000, Math.round((O.leave ? O.leave.t : O.t - (O.hopT || 0)) * 10))); }
/** (94-garden-zz-7act-3sync.js gartActDoingIn asks) Their seat, taken out of what they say they are doing. */
function gardenRideHear(A, ev) {
  const m = ev && ev.a === 'ride' && typeof ev.u === 'string' && /^rd_([A-Za-z0-9-]{1,24})_(\d{1,2})_(\d{1,3})_([A-Za-z0-9-]*)$/.exec(ev.u); if (!m) { if (A.rd) { const d = A.rd; A.rdOff = performance.now(); A.rd = null; gardenFloorUp(A, d); } return ev; }
  const ago = performance.now() - (Number(ev.t) || 0) * 100, off = /^off([0-9a-z]{1,5})-([0-9a-z]{1,5})$/.exec(m[4]); if (off) {   // (on their way down: the seat is free from now on)
    const d = A.rd; if (d && !d.off && d.id === m[1]) { const to = { x: parseInt(off[1], 36) / 100, y: parseInt(off[2], 36) / 100 }; if (to.x < GARDEN_ROOM_X && to.y < GARDEN_WORLD.rows) d.off = { to, t0: ago }; } else if (!d) { /* down already */ } return Object.assign({}, ev, { a: undefined, u: undefined });
  }
  const d = { id: m[1], car: +m[2], seat: +m[3], more: m[4] }; if (!A.rd || A.rd.off || A.rd.id !== d.id || A.rd.car !== d.car || A.rd.seat !== d.seat) { d.t0 = ago; d.first = !A.rd || A.rd.off || A.rd.id !== d.id; } else { d.t0 = A.rd.t0; d.first = A.rd.first; } const R = _ride.rides.get(d.id); if (R && (d.car >= R.cars || d.seat >= R.seats)) return Object.assign({}, ev, { a: undefined, u: undefined }); A.rd = d; if (R && R.own && R.own.hear) R.own.hear(d, A); return Object.assign({}, ev, { a: undefined, u: undefined });
}

/* ---------- the strip at the foot of the picture while you ride ---------- */
function _rideHud(s) {
  const O = _ride.on || gardenFloorOn(), box = _gw && _gw.box; let el = _ride.hud; if (!O || O.leave || !box) { if (el) el.hidden = true; return; }
  if (!el || el.parentNode !== box) { el = _ride.hud = document.createElement('div'); el.className = 'grd-bar'; el.setAttribute('role', 'group'); el.innerHTML = '<div class="grd-t"><b></b><span></span></div><div class="grd-own"></div><button type="button" class="grd-off"><span></span></button>'; el.addEventListener('pointerdown', (ev) => ev.stopPropagation()); el.addEventListener('click', (ev) => { ev.stopPropagation(); if (ev.target.closest('.grd-off')) gardenRideKey(); }); box.appendChild(el); }
  el.hidden = false; const R = O.R, set = (q, w) => { const n = el.querySelector(q); if (n.textContent !== w) n.textContent = w; }; const H = R.own && R.own.hud ? R.own.hud(O) : null; if (H) { set('.grd-t b', H.a); set('.grd-t span', H.b); set('.grd-off span', H.off); const own = el.querySelector('.grd-own'), k = R.kind + (H.keys ? H.keys.length : ''); if (own.dataset.k !== k) { own.dataset.k = k; own.innerHTML = H.keys ? H.keys.map(r => `<button type="button" data-k="${r[0]}" aria-label="${r[2]}">${r[1]}</button>`).join('') : ''; for (const b of own.children) { const n = b.dataset.k, on = (v) => (ev) => { ev.preventDefault(); ev.stopPropagation(); v ? _ride.keys.add(n) : _ride.keys.delete(n); b.classList.toggle('is-on', v); }; b.addEventListener('pointerdown', on(true)); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, on(false)); } } el.querySelector('.grd-off').hidden = !H.off; return; }
  { const own = el.querySelector('.grd-own'); if (own.dataset.k) { own.dataset.k = ''; own.innerHTML = ''; } } el.querySelector('.grd-off').hidden = !!R.floor; el.classList.remove('is-want'); s = s || R.state(O.car, _rideT(R, O.car), {}); set('.grd-t b', R.Name);
  set('.grd-off span', 'Get off'); if (R.open) { set('.grd-t span', R.about || ''); return; } const at = s.stop >= 0 ? R.stops[s.stop] : null, nx = R.stops[s.next]; const up = (n) => n[0].toUpperCase() + n.slice(1); if (R.fair) { set('.grd-t span', R.floor ? (at ? `Round again in ${_rideClock(s.left)}` : `Standing still in ${_rideClock(s.togo)}`) : R.auto ? (s.stop === 0 ? 'Hold on to the mat' : s.stop ? 'Down!' : 'Round and round') : at ? `Off we go in ${_rideClock(s.left)}` : `Back on the ground in ${_rideClock(s.togo)}`); return; } set('.grd-t span', at ? `${up(at.name)}. Off again in ${_rideClock(s.left)}` : nx ? `${up(nx.name)} in ${_rideClock(s.togo)}` : '');
}
_ride.keys = new Set();
