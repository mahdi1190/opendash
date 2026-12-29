/* ============================================================
   WHAT ENTER DOES, AND THE LINE THAT SAYS SO FIRST (29 Dec 2026).
     The order    A ride that stands open, a door or a shop comes before what can be done anywhere: a tree's moves, a nap, a hole in the ground. By kind only:
                  a place you face within GNE.far steps is offered from there, and Enter walks you to it. What you stand at and face (a trunk right before you) stays yours.
     The rides    One line for every one you walk aboard (R.floor): where it is, when it comes, when it leaves. Standing open, Enter walks you in by its nearest gate.
     The line     gardenEnterRow() is the row Enter would do now, once you have stayed by it for a moment and the pointer is on nothing; 94-garden-zz-7touch.js shows it.
     gardenAfoot()   both feet on the ground: not up on something, in the air, on a ride, in a boat
   ============================================================ */
const GNE = Object.freeze({ far: 6.6, face: .8, walk: 2.4, after: 350 });
/** What sends off a ride that waits for you. */
const GNE_GO = Object.freeze({ balloon: 'It goes up when you pull the burner', raft: 'It goes when somebody takes a paddle' });
const _gne = { key: '', at: 0, go: 0, say: '' };
function gardenAfoot() {
  return typeof _gw !== 'undefined' && _gw.on && !_gw.boat && !(typeof _tops !== 'undefined' && _tops.on) && !(typeof _lp !== 'undefined' && _lp.r) && !gardenRiding() && !gardenFloorOn() && !(typeof _m6 !== 'undefined' && _m6.ride);
}
/** Can be done anywhere: it gives way to a place. (A find under your spade, a hole you have begun: those are places.) */
const _gneSpare = (r) => r.src === 'tree' || r.act === 'dig' && (r.pri || 0) < 0;
/** How far a row is, and how squarely you face it (1: right before you). */
function _gneTo(r) {
  const dx = r.x - _gw.px, dy = r.y - _gw.py, d = Math.hypot(dx, dy), h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : null;
  return { d, f: h == null || d < .15 ? 1 : (Math.cos(h) * dx + Math.sin(h) * dy) / d };
}
/** The door or shop you face a few steps off, as a row that walks you there, or null. */
function _gneDoor() {
  if (typeof _gmv === 'undefined' || !Number.isFinite(_gmv.h) || _gw.px >= GARDEN_ROOM_X || _rideLayer()) return null;
  const a = _gmv.h * Math.PI / 180, x = _gw.px + Math.cos(a) * 3.7, y = _gw.py + Math.sin(a) * 3.7; let best = null, bd = 1e9;
  for (const r of gardenRoomActRows(x, y).concat(gardenVenueActRows(x, y), gardenPropActRows(x, y, []))) {
    if (r.kind !== 'room' && !r.open) continue; const t = _gneTo(r); if (t.d > GNE.far || t.f < GNE.face || t.d >= bd) continue; bd = t.d; best = r;
  }
  if (!best) return null; const r = best, at = r.stand || r;
  return Object.assign({}, r, { run: () => gardenWalkToPoint({ x: at.x, y: at.y }, () => { if (Math.hypot(r.x - _gw.px, r.y - _gw.py) < 2.6) gartActRun(r.act, r); }, { radius: 2.5 }) });
}

/* ---------- the rides you walk aboard ---------- */
/** The nearest open gate of a ride: { d, c, p, left, out: [x, y], inn: [x, y], l: [lx, lz, y] } or null. */
function _gneGate(R) {
  let best = null; const S = {}, G = {}, W = {}, x = _gw.px, z = _gw.py * RIDE_ZS, feet = _flFeet();
  for (let c = 0; c < R.cars; c++) {
    const T = _rideT(R, c), s = R.state(c, T, S); if (s.stop < 0 || !(s.left > 0)) continue; const left = s.left;
    for (let p = 0; p < R.floor.length; p++) {
      const F = R.floor[p]; if (!F || F.ok && !F.ok(R, c, T)) continue; _flPose(R, c, p, G); if (Math.hypot(G.x - x, G.z - z) > F.hull[1] + 9) continue; _flAll(R, c, p, G);
      for (const r of F.all || F.rects) {
        const g = r[5] && r[5].gate; if (!g) continue; const ex = g[0] ? (g[0] > 0 ? r[1] : r[0]) : (r[0] + r[1]) / 2, ez = g[1] ? (g[1] > 0 ? r[3] : r[2]) : (r[2] + r[3]) / 2, y = _flAt(r, ex, ez);
        const o = _flWorld(G, ex + g[0] * .35, y, ez + g[1] * .35, W), ox = o.x, oz = o.z, d = Math.hypot(ox - x, oz - z); if (best && d >= best.d || Math.abs(o.y - feet) > 1.3) continue;
        const i = _flWorld(G, ex - g[0] * .3, y, ez - g[1] * .3, W); best = { d, c, p, left, out: [ox, oz / RIDE_ZS], inn: [i.x, i.z / RIDE_ZS], l: [ex - g[0] * .3, ez - g[1] * .3, y] };
      }
    }
  }
  return best;
}
/** In by the gate on your own feet; whoever is held up on the last steps, whatever stands there, is set down inside. A key of your own calls it off. */
function _gneBoard(R) {
  const q = _gneGate(R); if (!q) return false; const n = ++_gne.go, p = _gwFree(q.out[0], q.out[1]) ? { x: q.out[0], y: q.out[1] } : _gwNearestFreePt(q.out[0], q.out[1], 1.6);
  if (p && Math.hypot(p.x - _gw.px, (p.y - _gw.py) * RIDE_ZS) > .3) gardenWalkToPoint(p, null, { radius: 1 });
  let x = 1e9, y = 0, still = 0, inn = false; const t = setInterval(() => {
    if (n !== _gne.go || _ride.on || gardenFloorOn() || !_gw.on || _gw.keys.size) { clearInterval(t); return; }
    still = Math.hypot(_gw.px - x, _gw.py - y) < .03 ? still + 1 : 0; x = _gw.px; y = _gw.py; if (still < 2 && _gw.path && _gw.path.length) return;
    const g = _gneGate(R); if (!g || g.d > 2.4) { clearInterval(t); return; } if (!inn) { inn = true; still = 0; _gw.path = [{ x: g.inn[0], y: g.inn[1] }]; _gw.then = null; _gwEnsureLoop(); return; }
    clearInterval(t); _gw.path = []; gardenFloorGet(R, g.c, g.p, g.l[0], g.l[1], g.l[2]);
  }, 200); return true;
}
/** For how long one of its cars still stands at a stop. */
function _gneStands(R, i) { const S = {}; let b = 0; for (let c = 0; c < R.cars; c++) { const s = R.state(c, _rideT(R, c), S); if (s.stop === i) b = Math.max(b, s.left); } return b; }
const _gneIn = (R) => (/balloon|cable/.test(R.kind) ? 'Get in ' : 'Get on ') + R.name;
/** One line for every ride you walk aboard whose stop, or whose side, you are at (off: or that you face from a few steps away). */
function _gneRides(off) {
  const out = []; if (_ride.on || gardenFloorOn() || !_ride.rides.size || _gw.px >= GARDEN_ROOM_X) return out; const x = _gw.px, z = _gw.py * RIDE_ZS, L = _rideLayer();
  for (const R of _ride.rides.values()) {
    if (!R.floor || (R.layer || 0) !== L || R.fair || R.open || gardenRests(R)) continue; const shut = !!R.shut && R.shut(_rideT(R, 0)); let i = R.stops.findIndex(q => Math.hypot(q.x - x, q.z - z) < (R.wait || 2.6)); const by = _fl.near.some(n => n.R === R), way = i < 0 && !by && off && R.stops.some(q => Math.hypot(q.x - x, q.z - z) < GNE.far + 1.5); if (i < 0 && (shut || !by && !way)) continue;
    const row = (o) => out.push(Object.assign({ src: 'rdw:' + R.id, act: 'way', kind: R.kind, name: '', x: _gw.px, y: _gw.py - .4, ride: 1 }, o)), g = shut ? null : _gneGate(R); if (way) { if (!g) continue; const t = _gneTo({ x: g.out[0], y: g.out[1] }); if (t.d > GNE.far || t.f < GNE.face) continue; }
    if (g && g.left > g.d / GNE.walk + 1.2 && g.d < 9) { row({ key: 'rdg:' + R.id, first: 1, words: _gneIn(R) + (g.left > 1e5 ? '. ' + (GNE_GO[R.kind] || 'It waits for you') : ', it leaves ' + (g.left < 12 ? 'any moment now' : g.left < 95 ? `in ${Math.floor(g.left / 10) * 10} seconds` : _rideSoon(g.left))), run: () => _gneBoard(R) }); continue; }
    if (i < 0) continue; const N = _rideNext(R, i); row({ key: 'rdw:' + R.id, note: true, words: shut ? R.Name + (R.frozen && R.frozen() ? ' is frozen in. It goes again when the ice melts' : R.kind === 'balloon' ? ' is up. It comes down ' + _rideSoon(Math.max(2, N.d)) : ' is out. It comes back soon') : N.d < 1.5 ? N.name + (_gneStands(R, i) > 3 ? ' is here. Walk aboard' : ' is just leaving') : N.name + (N.d < 9 ? ' is just coming' : ' comes ' + _rideSoon(N.d)) + '. Wait here', run: () => { gardenRideTimes(R, i); return true; } });
  }
  return out;
}

/* ---------- the order ---------- */
if (typeof gartActNearby === 'function') {
  const near0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const L = near0(); if (!GARDEN_MAP6 || typeof _gw === 'undefined' || !_gw.on || _gw.boat || _ride.on) return L;
    if (gardenFloorOn()) { _gne.say = ''; return L.filter(r => !_gneSpare(r) && r.kind !== 'room' && !r.open && r.src !== 'water'); }   // (on board: no trees, holes or doors going by; over the side you go with a jump)
    _gne.say = ''; if (!gardenAfoot()) return L;
    const under = L.find(r => !_gtoMove(r) && !r.note), u = under && _gneSpare(under) && _gneTo(under), off = u && !(u.d < 1.2 && u.f > .8), rides = _gneRides(off), told = rides.some(r => r.note), have = new Set(rides.map(r => r.src)), first = [], spare = []; for (const r of L) if (!have.has(r.src)) (_gneSpare(r) || told && r.src === 'water' ? spare : first).push(r);
    const go = rides.filter(r => !r.note), say = rides.filter(r => r.note); _gne.say = say.length && !go.length ? say[0].words : ''; const real = first.filter(r => !_gtoMove(r) && !r.note);
    const door = off && !go.length && !real.length ? _gneDoor() : null;
    // (a door you stand at, a person before you: those are nearer than a car some steps off)
    const close = go.length && real[0] && _gneTo(real[0]).d < 1.1 && _gneTo(real[0]).f > .5 && _gneGateFar(go[0]) ? 1 : 0;
    return (close ? [real[0]] : []).concat(go, close ? first.filter(r => r !== real[0]) : first, door ? [door] : [], say, spare);
  };
}
function _gneGateFar(r) { const R = _ride.rides.get(r.key.slice(4)), g = R && _gneGate(R); return !g || g.d > 1.6; }

/* ---------- the line ---------- */
/** The row Enter does, once it has stayed the same for a moment; null while something else has the keys. */
function gardenEnterRow() {
  const r = _ga.near, now = performance.now(); if (!r || _gtoShut() || gardenTouchOff() || _gto.menu || _gh.bubble || _gtoMode() || _gtoTold() || _gw.boat || _ga.cur || _ga.carry) { _gne.key = ''; return null; }
  if (_gne.key !== r.key) { _gne.key = r.key; _gne.at = now; } return now - _gne.at < GNE.after ? null : r;
}
/** Its words; at a stop, with something else nearer (a bench, a person), when the ride comes is said as well. */
function gardenEnterWords(r) { const w = _gaWords(r); return _gne.say && !r.note && w ? w + '. ' + _gne.say.replace(/\. Wait here$/, '') : w; }
/** Does Enter do that row (a notice only tells; the rod and the net have Enter for themselves)? */
function gardenEnterKey(r) { if (r.note) return false; const t = typeof gardenB2RingTool === 'function' ? gardenB2RingTool() : 'hands'; return t !== 'rod' && t !== 'net'; }
