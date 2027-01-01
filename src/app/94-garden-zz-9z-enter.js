/* ============================================================
   WHAT ENTER DOES, AND THE LINE THAT SAYS SO FIRST (29 Dec 2026).
     The order    A ride that stands open, a door or a shop comes before what can be done anywhere: a tree's moves, a nap, a hole in the ground. By kind only:
                  a place you face within GNE.far steps is offered from there, and Enter walks you to it. What you stand at and face (a trunk right before you) stays yours.
     The rides    One line for every one you walk aboard (R.floor): where it is, when it comes, when it leaves. Standing open, Enter walks you in by its nearest gate.
     The line     gardenEnterRow() is the row Enter would do now, once you have stayed by it for a moment and the pointer is on nothing; 94-garden-zz-7touch.js shows it.
     The doors    A street door you press on into takes you in, as a door inside a room does (94-garden-zz-7walkin.js): every kind, by the leaf that is drawn there. No key is needed.
     gardenDoorInto(dt)   that, each step of your own (94-garden-world-1map6.js); true: you are on your way in
     gardenAfoot()   both feet on the ground: not up on something, in the air, on a ride, in a boat
   ============================================================ */
const GNE = Object.freeze({ far: 6.6, face: .8, walk: 2.4, after: 350 });
/** What sends off a ride that waits for you. */
const GNE_GO = Object.freeze({ balloon: 'It goes up when you pull the burner', raft: 'It goes when somebody takes a paddle', ferry: 'It sets off with you', cart: 'It sets off with you', rowboat: 'It goes where you row it' });
const _gne = { key: '', at: 0, go: 0, say: '' };
function gardenAfoot() {
  return typeof _gw !== 'undefined' && _gw.on && !_gw.boat && !(typeof _tops !== 'undefined' && _tops.on) && !(typeof _lp !== 'undefined' && _lp.r) && !gardenRiding() && !gardenFloorOn() && !(typeof _m6 !== 'undefined' && _m6.ride);
}
/** Can be done anywhere: it gives way to a place. (A find under your spade, a hole you have begun: those are places.) */
const _gneSpare = (r) => r.src === 'tree' || r.spare || r.act === 'dig' && (r.pri || 0) < 0;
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

/* ---------- walked into: a street door ---------- */
/** How long you press, how squarely, how far before the leaf you may be held up, and a step away: from there the same door takes you again. Who slides along the wall faster than `slide` is running past, and must press much longer (by2). */
const GNE_IN = Object.freeze({ t: .2, by: .85, out: 1.3, past: .6, porch: 2.2, side: .12, away: 1.4, slow: .9, slide: 1.6, by2: .4 });
const _gneI = { x: 0, y: 0, t: 0, key: '', L: [], at: -9e9, off: null, fresh: false };
/** The leaves of a door's row that you are before: [x, z, nx, nz (out of the house), w, how far past it and how far before it you may be held up]. As drawn (V.doors: a house, a landmark with several, your own), else as the plan has it (the mouth of a porch, and the leaf at the back of it). */
function _gneLeaves(r) {
  const V = window.Vale3D, D = V && V.doors, id = String(r.src || '').replace(/^venue:/, ''), out = [], put = (d) => { if (Math.abs(d.y - V.height(d.at[0], d.at[1] / RIDE_ZS)) < .9) out.push([d.at[0], d.at[1], d.n[0], d.n[1], d.w || 1, GNE_IN.past]); };
  if (D && r.house) { const d = V.doorNear(r.x, r.y, 2); if (d) put(d); } else if (D && id) for (let k = 1; k < 9; k++) { const d = D[k > 1 ? id + ':' + k : id]; if (d && d.at && d.n) put(d); else if (k > 1) break; }
  if (!out.length && r.leaf) out.push([r.leaf[0], r.leaf[1] * RIDE_ZS, r.leaf[2], r.leaf[3], 1, GNE_IN.porch]); const px = r.stand ? r.stand.x : r.x, pz = (r.stand ? r.stand.y : r.y) * RIDE_ZS;
  for (const l of out) { let o = l[2] * (px - l[0]) + l[3] * (pz - l[1]); if (o < 0) { l[2] = -l[2]; l[3] = -l[3]; o = -o; } l.push(Math.min(2, Math.max(GNE_IN.out, o + .15))); } return out;   // (with steps or goods before it you stand further out)
}
function gardenDoorInto(dt) {
  const w = _gneI, p = _m6Press(), x = _gw.px, z = _gw.py * RIDE_ZS, mx = x - w.x, mz = z - w.y; w.x = x; w.y = z;
  if (w.fresh) { w.fresh = false; w.off = [x, z]; }   // (just come out: the key that took you to the door inside is still down, and that is no going back in)
  if (!p || w.off && Math.hypot(x - w.off[0], z - w.off[1]) > GNE_IN.away) w.off = null;
  if (!p || w.off || mx * p[0] + mz * p[1] > dt * 2 || _gw.path.length || _ride.on || _ght.swim || !gardenAfoot() || _rideLayer() || _gtoShut() || _gto.menu || _gtoMode() || _ga.cur || _ga.carry || x >= GARDEN_ROOM_X) { w.t = 0; return false; }
  const V = window.Vale3D, now = performance.now(); if (V && V.verbs && V.verbs.going) return false;
  if (now - w.at > 250) { w.at = now; w.L = []; for (const r of gardenRoomActRows(_gw.px, _gw.py).concat(gardenVenueActRows(_gw.px, _gw.py), gardenHouseActRows(_gw.px, _gw.py))) if ((r.kind === 'room' || r.house && !r.post) && r.words) for (const l of _gneLeaves(r)) w.L.push([r, l]); }
  let hit = null, bd = 9, go = 0; for (const q of w.L) {
    const l = q[1], ux = x - l[0], uz = z - l[1], o = ux * l[2] + uz * l[3], s = Math.abs(ux * l[3] - uz * l[2]); if (o > l[6] || o < -l[5] || s > l[4] / 2 + GNE_IN.side || -(p[0] * l[2] + p[1] * l[3]) < GNE_IN.by || -(mx * l[2] + mz * l[3]) > dt * GNE_IN.slow) continue; const d = Math.hypot(o, s); if (d < bd) { bd = d; hit = q[0]; go = Math.abs(mx * l[3] - mz * l[2]); }
  }
  if (!hit) { w.t = 0; return false; } _m6.aim = true; if (w.key !== hit.key) { w.key = hit.key; w.t = 0; } if ((w.t += go > dt * GNE_IN.slide ? dt * GNE_IN.by2 : dt) < GNE_IN.t) return false;
  w.t = 0; w.off = [x, z]; gartActRun(hit.act, hit); return !!(V && V.verbs && V.verbs.going);
}
if (typeof gardenRoomEnter === 'function') { const f = gardenRoomEnter; gardenRoomEnter = function (R) { const ok = f(R); if (ok !== false) _gneI.fresh = true; return ok; }; }   // eslint-disable-line no-func-assign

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
  if (R.wheels) return R.board(); if (R.hopIn && R.hopIn()) return true;
  const q = _gneGate(R); if (!q) return false; const n = ++_gne.go, p = _gwFree(q.out[0], q.out[1]) ? { x: q.out[0], y: q.out[1] } : _gwNearestFreePt(q.out[0], q.out[1], 1.6);
  /* (straight to it, or not at all: where the landing could not be reached the way led you off along the bank and the boat left without you) */
  let step = 2.4; if (p && Math.hypot(p.x - _gw.px, (p.y - _gw.py) * RIDE_ZS) > .3) { const ok = gardenWalkToPoint(p, null, { radius: 1 }); let l = 0, a = _gw.px, b = _gw.py; for (const w of _gw.path || []) { l += Math.hypot(w.x - a, (w.y - b) * RIDE_ZS); a = w.x; b = w.y; } if (ok === false || q.left < 1e5 && l > q.d * 1.8 + 2.5) { _gw.path = []; _gw.then = null; if (q.d > 3.4) { gardenToast('There is no way aboard from here', { icon: 'map-pin' }); return true; } step = 3.5; } }
  let x = 1e9, y = 0, still = 0, inn = false; const t = setInterval(() => {
    if (n !== _gne.go || _ride.on || gardenFloorOn() || !_gw.on || _gw.keys.size) { clearInterval(t); return; }
    still = Math.hypot(_gw.px - x, _gw.py - y) < .03 ? still + 1 : 0; x = _gw.px; y = _gw.py; if (still < 2 && _gw.path && _gw.path.length) return;
    const g = _gneGate(R); if (!g || g.d > step) { clearInterval(t); return; } if (!inn) { inn = true; still = 0; _gw.path = [{ x: g.inn[0], y: g.inn[1] }]; _gw.then = null; _gwEnsureLoop(); return; }
    clearInterval(t); _gw.path = []; gardenFloorGet(R, g.c, g.p, g.l[0], g.l[1], g.l[2]);
  }, 200); return true;
}
/** For how long one of its cars still stands at a stop. */
function _gneStands(R, i) { const S = {}; let b = 0; for (let c = 0; c < R.cars; c++) { const s = R.state(c, _rideT(R, c), S); if (s.stop === i) b = Math.max(b, s.left); } return b; }
/** Does a friend stand or sit on it? (Then you need not look at it: it is offered from a few steps off.) */
const _gneMate = (R) => { if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && (A.flo && A.flo.R === R || A.rd && A.rd.id === R.id)) return true; return false; };
const _gneIn = (R) => (R.fair && R.words ? R.words(0) : _gneOn(R));
const _gneOn = (R) => (R.wheels ? R.say() : /balloon|cable|rowboat/.test(R.kind) ? 'Get in ' : 'Get on ') + (R.name === 'the carter' ? 'the cart' : R.name);   // (the carter is who drives it)
/** One line for every ride you walk aboard whose stop, or whose side, you are at (off: or that you face from a few steps away). */
function _gneRides(off) {
  const out = []; if (_ride.on || gardenFloorOn() || !_ride.rides.size || _gw.px >= GARDEN_ROOM_X) return out; const x = _gw.px, z = _gw.py * RIDE_ZS, L = _rideLayer();
  for (const R of _ride.rides.values()) {
    if (R.wheels) { if ((R.layer || 0) === L) out.push(...R.offers()); continue; } if (!R.floor || (R.layer || 0) !== L || R.fair || R.open || gardenRests(R)) continue; const shut = !!R.shut && R.shut(_rideT(R, 0)); let i = R.stops.findIndex(q => Math.hypot(q.x - x, q.z - z) < (R.wait || 2.6)); const by = _fl.near.some(n => n.R === R), way = i < 0 && !by && (off || _gneMate(R)) && R.stops.some(q => Math.hypot(q.x - x, q.z - z) < GNE.far + 1.5); if (i < 0 && (shut || !by && !way)) continue;
    const row = (o) => out.push(Object.assign({ src: 'rdw:' + R.id, act: 'way', kind: R.kind, name: '', x: _gw.px, y: _gw.py - .4, ride: 1 }, o)), g = shut ? null : _gneGate(R); if (way) { if (!g) continue; const t = _gneTo({ x: g.out[0], y: g.out[1] }); if (t.d > GNE.far || t.f < GNE.face && !_gneMate(R)) continue; }
    if (g && g.left > g.d / GNE.walk + 1.2 && g.d < 9) { row({ key: 'rdg:' + R.id, first: 1, gd: g.d + (way ? 9 : 0), words: _gneIn(R) + (g.left > 1e5 ? '. ' + (GNE_GO[R.kind] || 'It waits for you') : ', it leaves ' + (g.left < 12 ? 'any moment now' : g.left < 95 ? `in ${Math.floor(g.left / 10) * 10} seconds` : _rideSoon(g.left))), run: () => _gneBoard(R) }); continue; }
    if (i < 0) continue; const N = _rideNext(R, i); row({ key: 'rdw:' + R.id, note: true, words: shut ? R.Name + (R.frozen && R.frozen() ? ' is frozen in. It goes again when the ice melts' : R.kind === 'balloon' ? ' is up. It comes down ' + _rideSoon(Math.max(2, N.d)) : ' is out. It comes back soon') : N.d < 1.5 ? N.name + ((b) => (b > 3 ? ' is here. Walk aboard' : b > 0 ? ' is just leaving' : ' is just coming. Wait here'))(_gneStands(R, i)) : N.name + (N.d < 9 ? ' is just coming' : ' comes ' + _rideSoon(N.d)) + '. Wait here', run: () => { gardenRideTimes(R, i); return true; } });
  }
  return out.length > 1 ? out.map((r, i) => [r.gd == null ? r.first ? 0 : 1e3 : r.gd, i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]) : out;   // (two boats of one kind side by side: the one you stand by, not the next one along)
}

/* ---------- the order ---------- */
if (typeof gartActNearby === 'function') {
  const near0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const L = near0(); if (!GARDEN_MAP6 || typeof _gw === 'undefined' || !_gw.on || _gw.boat || _ride.on) return L;
    if (gardenFloorOn()) { _gne.say = ''; return L.filter(r => !_gneSpare(r) && r.kind !== 'room' && !r.open && r.src !== 'water'); }   // (on board: no trees, holes or doors going by; over the side you go with a jump)
    _gne.say = ''; if (!gardenAfoot()) return L;
    const under = L.find(r => !_gtoMove(r) && !r.note && r.act !== 'friend') /* (a friend beside you takes nothing away: the boat you both stand before is offered all the same) */, u = under && _gneSpare(under) && _gneTo(under), off = !under || u && !(u.d < 1.2 && u.f > .8), rides = _gneRides(off), told = rides.some(r => r.note), have = new Set(rides.map(r => r.src)), first = [], spare = []; for (const r of L) if (!have.has(r.src)) (_gneSpare(r) || told && r.src === 'water' ? spare : first).push(r);
    const go = rides.filter(r => !r.note), say = rides.filter(r => r.note); _gne.say = say.length && !go.length ? say[0].words : ''; const real = first.filter(r => !_gtoMove(r) && !r.note);
    const door = under && off && !go.length && !real.length ? _gneDoor() : null;
    // (a door you stand at, a person before you: those are nearer than a car some steps off)
    const close = go.length && real[0] && _gneTo(real[0]).d < 1.1 && _gneTo(real[0]).f > .5 && _gneGateFar(go[0], real[0].kind === 'rest' ? 2.6 : 1.6) && !_gneWaits(go[0]) ? 1 : 0;   // (a mere place to sit down, the edge of the quay: only where the boat is a few steps off)
    return (close ? [real[0]] : []).concat(go, close ? first.filter(r => r !== real[0]) : first, door ? [door] : [], say, spare);
  };
}
/** Your friend is aboard: then it comes before a seat or a thing half a step nearer. */
function _gneWaits(r) { const R = _ride.rides.get(r.key.slice(r.key.indexOf(':') + 1)); return !!R && _gneMate(R); }
function _gneGateFar(r, far) { const R = _ride.rides.get(r.key.slice(4)), g = R && _gneGate(R); return !g || g.d > far; }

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
