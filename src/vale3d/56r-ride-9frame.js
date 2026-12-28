/* ============================================================
   THE RIDES AND YOU: a body in its seat (yours, a friend's), the camera that comes along, and the rides other people model
   (the tram of 53-mark-8tram.js, by V.TRAMS and V.SEATS).
   ============================================================ */
{
/** The map's rides, with whatever a test lays over them (window.__rideData). */
RK.data = () => { const D = typeof gardenIslandData === 'function' ? gardenIslandData() : null; return gardenRideData(Object.assign({}, D, D && { presentation: D.presentation }, window.__rideData || {})); };
RK.roads = () => { const D = typeof gardenIslandData === 'function' ? gardenIslandData() || {} : {}, L = []; for (const r of D.routes || []) if (r.points && r.points.length > 1) L.push({ points: r.points, w: r.widthCells || r.w || 1.6 }); for (const C of [D.city, window.GardenCity7, V.city].concat(D.towns || [])) for (const r of C && C.streets || []) { const p = r.points || r.line || r.pts; if (p && p.length > 1) L.push({ points: p, w: r.w || r.widthCells || 2.4 }); } return L; };
const EM = new Set(['idle', 'walk', 'run', 'sit', 'ground', 'hang', 'jump', 'swim', 'skate']), _f = {};
function seat(a, s, M) {
  if (s.pose && s.pose !== a.rdP) { a.rdP = s.pose; if (!EM.has(s.pose) && V.POSES[s.pose]) a.gesture(s.pose); } const p = M.pose === 'stand' ? 'idle' : M.pose === 'hang' ? 'hang' : M.pose === 'jump' ? V.POSES.jump ? 'jump' : 'idle' : M.pose === 'paddle' ? RK.rafts && RK.rafts.some(l => l.R.pull) ? 'raftpaddle' : 'raftrest' : 'sit', low = M.pose === 'sit' || M.pose === 'paddle', g = low ? M.y - .345 : M.y; a.gy = g; a.rdM = M;
  _f.x = M.x; _f.y = M.z / ZS; _f.yaw = M.yaw; _f.speed = 0; _f.pose = p; _f.lift = 0; _f.ground = g; _f.look = s.look; _f.k = 0; if (M.pose === 'sit' && M.seated === undefined) M.seated = 1; return _f;
}
/** A friend's body: their seat, hopped into from where they stood. */
function friend(a, F) { const D = F.rd, R = _ride.rides.get(D.id); if (!R || D.car >= R.cars) return null; const M = a.rdMine || (a.rdMine = {}), q = gardenRideSeat(R, D.car, D.seat, M); if (!q) return null; if (a.rdD !== D) { if (!a.rdD || a.rdD.id !== D.id || a.rdD.seat !== D.seat) { const p = a.root.position; a.rdFrom = Math.hypot(p.x - M.x, p.z - M.z) < 7 ? [p.x, p.y, p.z] : null; a.rdAt = V.t; } a.rdD = D; } const u = (V.t - a.rdAt) / .55; if (a.rdFrom && u < 1) { const e = u * u * (3 - 2 * u); M.x = lerp(a.rdFrom[0], M.x, e); M.y = lerp(a.rdFrom[1], M.y, e) + Math.sin(u * Math.PI) * .24; M.z = lerp(a.rdFrom[2], M.z, e); if (u < .8) M.pose = 'jump'; } return M; }
const set0 = Actor.prototype.set, frame0 = Actor.prototype.frame;
Actor.prototype.set = function (s) { this.rdM = null; this.root.userData.body = 1; if (_ride.on && _ride.me && LV.me === this) s = seat(this, s, _ride.me); else if (this.rdF) { const M = this.rdF.rd ? friend(this, this.rdF) : null; if (M) s = seat(this, s, M); else this.rdD = null; } return set0.call(this, s); };
Actor.prototype.frame = function (dt, t) { frame0.call(this, dt, t); const M = this.rdM; if (M) { this.root.rotation.x = -(M.pitch || 0); this.root.rotation.z = M.roll || 0; this.root.rotation.order = 'YXZ'; } };

/* ---------- a tram drawn by somebody else ---------- */
/** What a thing does in one round, watched once: when it stands where. */
const watch = (at, per, find) => { const L = []; let on = null; for (let t = 0; t < per; t += .4) { const i = find(at(t)); if (i >= 0) { if (on && on.i === i) on.t1 = t + .4; else L.push(on = { i, t0: t, t1: t + .4 }); } else on = null; } return L; };
/** The car itself is built (nobody sits in one that is not to be seen yet). */
const built = (c) => !c.st || !c.st.m || [...c.st.m].some(Boolean);
function tram(T) {
  const S = T.stops.map(q => ({ id: q.id, name: q.name || String(q.id), x: q.x + 0, z: q.z + 0, leg: q.leg })), find = (q) => q.stop ? T.stops.findIndex(s => s === q.stop || s.id === q.stop.id && s.leg === q.stop.leg) : -1, L = watch((t) => T.way.at(t, {}), T.period, find), n = T.cars.length, P = T.period, md = (t) => ((t % P) + P) % P, name = T.D && T.D.name || 'the tram', _o = {};
  const nxt = (t) => { t = md(t); for (const v of L) if (v.t0 > t) return [v, v.t0 - t]; return [L[0], P - t + L[0].t0]; };
  return gardenRideAdd({ id: T.key.replace(/[^A-Za-z0-9-]/g, '-').slice(0, 24), kind: 'tram', name, Name: name[0].toUpperCase() + name.slice(1), icon: 'tram-front', cars: n, parts: [{ seats: 'tram', n: V.SEATS.tram.n, hx: .78, hz: 2.4 }], stops: S, reach: 2.7, /* (the far track too: from the shelter you walk round to it) */ wait: 4.2, solid: 1, lagOf: (c) => T.cars[c].lag, T, shut: () => T.cars.some(c => c.d < 8 && !built(c)),
    place(c, p, t, o) { const q = T.way.at(t + c * P / n, _o); o = o || {}; o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; o.pitch = -(q.pitch || 0); /* (the car is turned by it, a seat rises by it: the other way round) */ o.roll = 0; return o; },
    state(c, t, o) { const u = t + c * P / n, q = T.way.at(u, _o), i = find(q), w = nxt(u); o.stop = i; o.v = q.speed || 0; o.dir = q.dir || 1; o.left = i >= 0 ? q.wait || 0 : 0; o.stood = i >= 0 ? 1 : 0; o.next = w[0].i; o.togo = w[1]; return o; },
    next(i, tOf) { let b = null; for (let c = 0; c < n; c++) { const u = md(tOf(c) + c * P / n); for (const v of L) if (S[v.i].id === S[i].id) { const d = u < v.t0 ? v.t0 - u : u < v.t1 ? 0 : P - u + v.t0; if (!b || d < b.d) b = { d, c, i: v.i }; } } if (!b) return null;
      let to = ''; for (let k = 1; k <= S.length; k++) { const q = T.stops[(b.i + k) % S.length]; if (q.id !== S[i].id && q.name) to = q.name; if (q.end && to) break; } return { d: b.d, name: 'The ' + V.tramNo(b.c) + (to ? ' to ' + to.replace(/^The /, 'the ') : '') }; },
    due(i, t) { let b = 1e9; for (let c = 0; c < n; c++) { const u = md(t + c * P / n); for (const v of L) if (S[v.i].id === S[i].id) { const d = u < v.t0 ? v.t0 - u : u < v.t1 ? 0 : P - u + v.t0; if (d < b) b = d; } } return b; } });
}
let done = false, eye = null, tramT = 20;
/** On board the picture lies flatter, so there is something to see; whoever has turned it themselves keeps what they have. */
const PITCH = { cable: .2, balloon: .14, raft: .46, carousel: .3, wheel: .16, slide: .34, steamer: .28, ferry: .28 };
function view() { const C = S.cam, k = _ride.on && !_ride.on.leave ? _ride.on.R : null; if (k && eye !== k) { eye = k; if (C.wantPitch == null && V.lowOk()) V.camSet({ pitch: k.fairP = PITCH[k.kind] || .32 }); else k.fairP = null; } else if (!k && eye) { if (eye.fairP != null && C.wantPitch != null && Math.abs(C.wantPitch - eye.fairP) < .02) V.camSet({ pitch: null }); eye = null; } }
RK.parts.push({ name: 'riders', build() {
  if (done) return; done = true; const top0 = V.top; V.top = (x, y) => (_ride.on && _ride.me && Math.abs(x - _gw.px) < 1.5 && Math.abs(y - _gw.py) < 1.5 ? _ride.me.y - (_ride.me.pose === 'sit' ? .28 : 0) : top0(x, y));
}, frame() {
  view(); if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, F] of _gll.actors) { const r = LV.friends.get(k); if (r && r.a) r.a.rdF = F.rd ? F : null; }
  if (V.TRAMS && V.tramLine && (tramT -= 1) < 0 && V.height) { tramT = 90; for (const D of RK.data().trams) if (!V.TRAMS.has(D.id) && ![...V.TRAMS.values()].some(T => T.D && T.D.id === D.id)) try { V.tramLine(Object.assign({}, D, { stops: D.stops.map(s => [s.id, s.x, s.y, s.name]) }), { key: D.id }); } catch (e) { console.error('[tram]', e); } }
  if (V.TRAMS) { for (const T of V.TRAMS.values()) if (!T.ridden) { T.ridden = 1; try { T.R = tram(T); } catch (e) { console.error('[tram ride]', e); } } for (const R of _ride.rides.values()) { if (R.kind !== 'tram') continue; if (V.TRAMS.get(R.T.key) !== R.T) { gardenRideDrop(R.id); continue; } for (let c = 0; c < R.cars; c++) { const t = _rideT(R, c), q = R.place(c, 0, t, _f); const d = RK.far(q.x, q.z); if (d < 62 && built(R.T.cars[c])) { const s = R.state(c, t, _f), tr = Math.round((t - (s.stop >= 0 ? 0 : 0) + s.togo) / 1) , st = s.stop >= 0, key = R.trip || (R.trip = []); if (!key[c] || key[c].n !== s.next) key[c] = { n: s.next, k: Math.floor(tr / 5), was: key[c] ? key[c].k : 0, at: V.t }; const K = key[c]; void st; RK.sit(R, c, (k) => (V.t - K.at < 1 + 6 * hash2(k, 5) ? K.was : K.k), .4, d); } } } }
} });
}
