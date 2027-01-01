/* ============================================================
   THE TOWN MAP, 3: the way there. On foot, and with anything that runs: the train, the trams, the steamer, the ferries, the cable car, the carters and the small boats.
     gardenMapWays(x, y)      a generator: works a little at a time and returns [{ secs, legs: [{ go: 'walk', to, secs, len } | { go: 'ride', g (gardenMapRides), i, k, wait, secs }], by: [kinds] }], the quickest first
     gardenMapGo(way, name)   sets off: walks to the stop, waits, gets on, gets off, walks on. Your own hand on the keys at any time puts the journey away.
     gardenMapTrip()          the journey you are on: { name, way, i, say } or null         gardenMapTripEnd(why)
   Nothing is teleported: you ride what your friends see you ride.
   ============================================================ */
const GTM_FEET = 3.3;   // units a second on foot, corners and all
const _gtw = { free: null, comp: null, walk: new Map(), trip: null, t: 0, chip: null };
/** The ground a foot may stand on, a cell each. */
function _gtmFree() {
  if (_gtw.free) return _gtw.free; const S = _m6Data().full, n = GARDEN_WORLD.cols, F = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = y * 2 * M6_N + x * 2; let c = 0; if (S[q] > 129) c++; if (S[q + 1] > 129) c++; if (S[q + M6_N] > 129) c++; if (S[q + M6_N + 1] > 129) c++; if (c > 1) F[y * n + x] = 1; } return (_gtw.free = F);
}
function _gtmFoot(x, y) { const F = _gtmFree(), n = GARDEN_WORLD.cols; let b = -1, d = 1e9; for (let r = 0; r < 12 && b < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = Math.floor(x) + i, Y = Math.floor(y) + j; if (X < 0 || Y < 0 || X >= n || Y >= n || !F[Y * n + X]) continue; const q = i * i + j * j; if (q < d) { d = q; b = Y * n + X; } } return b; }
/** How far every cell is on foot from a spot, in twentieths of a unit (0: cannot be reached; 1: here). */
function* _gtmFlood(from) {
  const F = _gtmFree(), n = GARDEN_WORLD.cols, D = new Int32Array(n * n); if (from < 0) return D; const B = Array.from({ length: 32 }, () => []); D[from] = 1; B[1].push(from); let left = 1, at = 1, k = 0; const S = [[1, 20], [-1, 20], [n, 16], [-n, 16], [n + 1, 26], [n - 1, 26], [-n + 1, 26], [-n - 1, 26]];
  while (left) { const L = B[at & 31]; while (L.length) { const c = L.pop(); left--; if (D[c] !== at) continue; for (const [o, w] of S) { const t = c + o; if (t < 0 || t >= n * n || !F[t] || Math.abs((t % n) - (c % n)) > 1) continue; if (w === 26 && (!F[c + (o > 0 ? n : -n)] || !F[c + ((o === n + 1 || o === -n + 1) ? 1 : -1)])) continue; const v = at + w; if (!D[t] || v < D[t]) { D[t] = v; B[v & 31].push(t); left++; } } if (++k % 3000 === 0) yield; } at++; } return D;
}
const _gtmSecs = (d) => d ? (d - 1) / 20 / GTM_FEET : Infinity;
const _gtmAllStops = (G) => { const N = []; for (const g of G) g.stops.forEach((s, i) => { const f = _gtmFoot(s.x, s.y); if (f >= 0) N.push({ g, i, s, f, key: g.id + '.' + i }); }); return N; };
/** How far it is on foot from each stop to each other one. Kept: the stops do not move. */
function* _gtmStops(N) { if (_gtw.stops !== N.length) { _gtw.stops = N.length; _gtw.walk.clear(); } for (const s of N) if (!_gtw.walk.has(s.key)) { const D = yield* _gtmFlood(s.f); _gtw.walk.set(s.key, new Map(N.map(n => [n.key, D[n.f]]))); } }
/** That is the long part of the first way anybody asks for, seconds of it: so it is done beforehand, two thousandths of a second at a time, once the garden has stood open for a while. */
let _gtmWarm = setInterval(() => {
  const V = window.Vale3D; if (!V || !V.playing || V.covered || V.t < 20 || document.hidden || typeof gardenReady !== 'function' || !gardenReady() || _gw.px >= GARDEN_WORLD.cols) return;
  try { const G = _gtw.warm || (_gtw.warm = _gtmStops(_gtmAllStops(gardenMapRides()))), t = performance.now(); do { if (G.next().done) { clearInterval(_gtmWarm); _gtmWarm = 0; _gtw.warm = null; return; } } while (performance.now() - t < 2); } catch (e) { clearInterval(_gtmWarm); _gtw.warm = null; console.warn('[the ways between the stops]', e); }
}, 70);
/** How long a cart or a chain ferry takes, with the moment before it sets off. */
const _gtmCross = (g) => { const R = gardenShuttle(g.id); return (R ? R.dur : _m6RideMid(g.r, false).T) + 2.5; };
function* gardenMapWays(x, y) {
  const G = gardenMapRides(), N = _gtmAllStops(G); const me = _gtmFoot(_gw.px, _gw.py), to = _gtmFoot(x, y); if (to < 0) return [];
  const A = yield* _gtmFlood(me), Z = yield* _gtmFlood(to); yield* _gtmStops(N);
  const clock = (R) => _rideT(R, 0), cart = new Map(), walk = (a, b) => _gtmSecs(_gtw.walk.get(a.key).get(b.key));
  const best = (use) => {   // the quickest way with these rides only
    const T = N.map(n => (use(n.g) ? _gtmSecs(A[n.f]) : Infinity)), from = N.map(() => null), done = N.map(() => false); let end = _gtmSecs(Z[me]), last = -1;
    for (;;) {
      let u = -1, b = end; for (let i = 0; i < N.length; i++) if (!done[i] && T[i] < b) { b = T[i]; u = i; } if (u < 0) break; done[u] = true; const n = N[u], t = T[u] + _gtmSecs(Z[n.f]); if (t < end) { end = t; last = u; }
      for (let v = 0; v < N.length; v++) {
        if (done[v] || v === u || !use(N[v].g)) continue; const m = N[v], w = T[u] + walk(n, m) + .5; if (w < T[v]) { T[v] = w; from[v] = { u, go: 'walk' }; } if (m.g !== n.g || m.s.id === n.s.id) continue; const far = Math.hypot(m.s.x - n.s.x, (m.s.y - n.s.y) * GTM_Z); let wait = 0, ride;
        if (n.g.r) { ride = cart.get(n.g.id); if (ride == null) cart.set(n.g.id, ride = _gtmCross(n.g)); ride += 4; } /* (and a moment to get on: nobody changes carts to save a second) */ else { const R = n.g.R, t0 = clock(R) + T[u]; wait = Math.max(0, R.due(n.i, t0)); ride = Math.max(far / 9, R.due(m.i, t0 + wait + 1.5) + 1.5); wait += 1; }
        if (T[u] + wait + ride < T[v]) { T[v] = T[u] + wait + ride; from[v] = { u, go: 'ride', wait, ride }; }
      }
    }
    if (!Number.isFinite(end)) return null; const legs = []; let v = last; if (v >= 0) legs.push({ go: 'walk', to: { x, y }, secs: _gtmSecs(Z[N[v].f]) }); else legs.push({ go: 'walk', to: { x, y }, secs: end });
    while (v >= 0) { const f = from[v], n = N[v]; if (!f) { legs.unshift({ go: 'walk', to: { x: n.s.x, y: n.s.y }, stop: n.s, secs: T[v] }); break; } if (f.go === 'walk') legs.unshift({ go: 'walk', to: { x: n.s.x, y: n.s.y }, stop: n.s, secs: walk(N[f.u], n) }); else legs.unshift({ go: 'ride', g: n.g, i: N[f.u].i, k: n.i, a: N[f.u].s, b: n.s, wait: f.wait, secs: f.ride }); v = f.u; }
    // two rides on one line one after the other are one ride
    for (let i = 1; i < legs.length; i++) if (legs[i].go === 'ride' && legs[i - 1].go === 'ride' && legs[i].g === legs[i - 1].g) { const p = legs[i - 1]; p.k = legs[i].k; p.b = legs[i].b; p.secs += legs[i].wait + legs[i].secs; legs.splice(i--, 1); }
    return { secs: end, legs, by: [...new Set(legs.filter(l => l.go === 'ride').map(l => l.g.kind))] };
  };
  const out = [], put = (w) => { if (w && !out.some(o => o.legs.map(l => l.go + (l.g ? l.g.id + l.b.id : '')).join() === w.legs.map(l => l.go + (l.g ? l.g.id + l.b.id : '')).join())) out.push(w); }; put(best(() => true)); yield; put(best(() => false)); yield; 
  // and one ride of each kind that saves you a good part of the walk, though your own feet may be quicker: a train is worth taking for itself
  const all = _gtmSecs(Z[me]); for (const k of new Set(G.map(g => g.kind))) {
    let b = null; for (const n of N) { if (n.g.kind !== k) continue; for (const m of N) { if (m.g !== n.g || m.s.id === n.s.id) continue; const a = _gtmSecs(A[n.f]), z = _gtmSecs(Z[m.f]); if (!(a + z < all * .7)) continue; let wait = 0, ride; if (n.g.r) ride = (cart.get(n.g.id) || _gtmCross(n.g)) + 1; else { const R = n.g.R, t0 = clock(R) + a; wait = Math.max(0, R.due(n.i, t0)) + 1; ride = Math.max(Math.hypot(m.s.x - n.s.x, (m.s.y - n.s.y) * GTM_Z) / 9, R.due(m.i, t0 + wait + 1.5) + 1.5); } const secs = a + wait + ride + z; if (!b || secs < b.secs) b = { secs, by: [k], legs: [{ go: 'walk', to: { x: n.s.x, y: n.s.y }, stop: n.s, secs: a }, { go: 'ride', g: n.g, i: n.i, k: m.i, a: n.s, b: m.s, wait, secs: ride }, { go: 'walk', to: { x, y }, secs: z }] }; } } put(b); yield;
  }
  out.sort((a, b) => a.secs - b.secs); const cap = out.length ? out[0].secs * 3 + 90 : 0; return out.filter(w => w.secs < cap || !w.by.length).slice(0, 5);
}
const gardenMapTime = (s) => { if (s < 15) return 'a few steps'; if (s < 95) return Math.round(s / 10) * 10 + ' seconds'; const m = Math.round(s / 30) / 2; return Math.floor(m) + (m % 1 ? ' and a half' : '') + ' minutes'; };
/** 'Walk to Market Square, tram to East Gate, then walk.' */
function gardenMapWaySay(w) {
  const L = [], verb = { train: 'train', tram: 'tram', steamer: 'steamer', ferry: 'ferry', cable: 'cable car', cart: 'carter', 'ferry-raft': 'boat' }; for (let i = 0; i < w.legs.length; i++) { const l = w.legs[i], end = i === w.legs.length - 1; if (l.go === 'walk') { if (l.secs < 6 && w.legs.length > 1) continue; L.push(end ? (w.legs.length > 1 ? 'walk the rest' : 'walk all the way') : 'walk to ' + _gtmStopAt(w.legs[i + 1])); } else L.push(l.g.kind === 'ferry-raft' ? 'cross over' : 'the ' + verb[l.g.kind] + ' to ' + (l.g.r ? gardenMapNear(l.b.x, l.b.y).replace(/^near /, '') : _gtmStopName(l.g, l.b))); }
  const s = L.length > 1 ? L.slice(0, -1).join(', ') + ', then ' + L[L.length - 1] : L[0] || 'You are there'; return s[0].toUpperCase() + s.slice(1);
}
const _gtmStopAt = (l) => (!l || l.go !== 'ride' ? 'the next stop' : l.g.r ? (l.g.kind === 'cart' ? 'the carter' : l.g.name) : _gtmStopName(l.g, l.a));

/* ---------- going ---------- */
function gardenMapTrip() { return _gtw.trip; }
function gardenMapGo(way, name) { if (!way || !way.legs.length) return false; gardenMapTripEnd(); _gtw.trip = { way, name: name || 'there', i: 0, st: '', t: 0, tries: 0, say: '' }; _gtw.t = 0; if (!_gtw.tick) _gtw.tick = setInterval(_gtmTick, 200); _gtmTick(); return true; }
/** Works out the quickest way there in a moment's quiet and sets off. Walking off yourself meanwhile calls it back. */
function gardenMapSeek(x, y, name) {
  const G = gardenMapWays(x, y), px = _gw.px, py = _gw.py, my = _gtw.seek = {}; let told = performance.now() + 700; const step = () => { if (performance.now() > told && _gtw.seek === my) { told = Infinity; gardenToast('Looking for the quickest way.', { icon: 'footprints' }); } if (_gtw.seek !== my || Math.hypot(_gw.px - px, _gw.py - py) > 6) return; const t = performance.now(); try { for (;;) { const s = G.next(); if (s.done) { const W = s.value; if (W && W.length) gardenMapGo(W[0], name); else gardenToast('There is no way there on foot or by ride.', { icon: 'map-pin-off' }); return; } if (performance.now() - t > 5) break; } } catch (e) { console.error('[the way there]', e); return; } setTimeout(step, 4); }; step(); return true;
}
function gardenMapTripEnd(why) { const T = _gtw.trip; _gtw.trip = null; clearInterval(_gtw.tick); _gtw.tick = 0; _gtmChip(); if (T && why === 'stop') { _gw.path = []; _gw.then = null; } if (T && why === 'there') try { gardenToast(`Here you are: ${T.name}.`, { icon: 'map-pin' }); } catch (e) { /* quiet */ } _gtm.dirty = true; }
function _gtmTick() {
  const T = _gtw.trip; if (!T) return; if (typeof _gw === 'undefined' || !_gw.on) { gardenMapTripEnd(); return; } const L = T.way.legs[T.i]; if (!L) { gardenMapTripEnd('there'); return; } const next = () => { T.i++; T.st = ''; T.tries = 0; T.t = 0; }, now = performance.now(), keys = _gw.keys && _gw.keys.size;
  if (keys && !_ride.on && !_m6.ride && L.go === 'walk' && T.st) { gardenMapTripEnd(); return; }   // (you walk yourself: then you do)
  if (L.go === 'walk') {
    const d = Math.hypot(L.to.x - _gw.px, (L.to.y - _gw.py) * GTM_Z), on = T.way.legs[T.i + 1]; if (d < (on ? 1.6 : 1.3) || T.there) { T.there = false; if (d < 4) { next(); return; } }
    if (_ride.on || _m6.ride) { T.say = 'Getting off'; _gtmChip(); return; }
    if (!T.st) { T.st = 'go'; T.t = now; if (!gardenWalkToPoint({ x: L.to.x, y: L.to.y }, () => { if (_gtw.trip === T) T.there = true; }, { radius: 6 })) { gardenMapTripEnd(); gardenToast('There is no clear path from here.', { icon: 'map-pin-off' }); return; } }
    else if (!_gw.moving && !(_gw.path && _gw.path.length) && now - T.t > 1800) { if (d < 4) { next(); return; } if (++T.tries > 3) { gardenMapTripEnd(); return; } T.st = ''; }
    T.say = on ? 'Walking to ' + _gtmStopAt(on) : 'Walking there';
  } else if (L.g.r) {
    const R = gardenShuttle(L.g.id), O = _ride.on, S = {}; if (!R) { gardenMapTripEnd(); return; } const at = (c) => R.state(c, _rideT(R, c), S), to = L.b.id === 'b' ? 1 : 0; T.say = L.g.kind === 'cart' ? 'With the carter' : 'In the boat';   // (sat down on it like anybody; it sets off with you, and at the far end you get up)
    if (T.st === 'on') { if (!O) { next(); return; } if (!O.leave && at(O.car).stop === to && S.stood > .5 && O.t > 2) { const p = _rideStep(O); gardenRideOff({ to: p }); } }
    else if (!O) { let c = -1; for (let k = 0; k < R.cars; k++) if (at(k).stop === 1 - to && S.stood > 1) c = k; if (c < 0) { T.say = `Waiting for ${R.name}`; if (!T.t) T.t = now; else if (now - T.t > 60000) { gardenMapTripEnd(); return; } } else if (gardenRideOn(R, c, 0) && _ride.on) T.st = 'on'; else if (++T.tries > 5) { gardenMapTripEnd(); return; } }
  } else {
    const R = L.g.R, O = _ride.on; if (T.st === 'on') { if (!O) { if (Math.hypot(L.b.x - _gw.px, (L.b.y - _gw.py) * GTM_Z) < 14) next(); else gardenMapTripEnd(); return; } if (!O.leave) { const s = R.state(O.car, _rideT(R, O.car), {}); if (s.stop >= 0 && R.stops[s.stop] && R.stops[s.stop].id === L.b.id && O.t > 2 && s.left > .2) gardenRideOff(); } T.say = `On ${R.name}, off at ${_gtmStopName(L.g, L.b)}`; }
    else {
      const x = _gw.px, z = _gw.py * GTM_Z, B = {}; let got = null; for (let c = 0; c < R.cars && !got; c++) { const t = _rideT(R, c), s = R.state(c, t, {}); if (s.stop < 0 || s.left < 1.2 || !R.stops[s.stop] || R.stops[s.stop].id !== L.a.id) continue; let p = -1, b = 9; for (let q = 0; q < R.parts.length; q++) { if (R.parts[q].crew) continue; _rideBox(R, c, q, x, z, t, B); if (B.d < b) { b = B.d; p = q; } } if (p >= 0) got = [c, p]; }
      if (got) { if (gardenRideOn(R, got[0], got[1]) && _ride.on) T.st = 'on'; } else if (Math.hypot(L.a.x - x, (L.a.y - _gw.py) * GTM_Z) > 7) { gardenMapTripEnd(); return; } const d = R.due(L.i, _rideT(R, 0)); T.say = `Waiting for ${R.name}` + (d > 1.5 ? ', ' + _rideClock(d) : '');
    }
  } _gtmChip();
}
/** One small line on the screen while you are on your way, with a button to stop. */
function _gtmChip() {
  const box = typeof _ghBox === 'function' ? _ghBox() : document.querySelector('.gd-stagebox'), T = _gtw.trip; let el = _gtw.chip; if (!T || !box) { if (el) el.remove(); _gtw.chip = null; return; }
  if (!el || el.parentNode !== box) { if (el) el.remove(); el = _gtw.chip = document.createElement('div'); el.className = 'gtm-trip'; el.setAttribute('role', 'status'); el.innerHTML = `${icon('map-pin')}<span><b></b><i></i></span><button type="button" class="vf-btn is-plain">Stop</button>`; el.querySelector('button').addEventListener('click', (ev) => { ev.stopPropagation(); gardenMapTripEnd('stop'); _ghFocusStage(box); }); box.appendChild(el); }
  const b = el.querySelector('b'), i = el.querySelector('i'); if (b.textContent !== T.name) b.textContent = T.name; if (i.textContent !== T.say) i.textContent = T.say;
}
