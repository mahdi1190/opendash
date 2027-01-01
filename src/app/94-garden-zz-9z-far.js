/* ============================================================
   CLICK IT, WHEREVER IT IS. A click always does something. What is in reach is 94-garden-zz-7touch.js; this is everything further off:
     the ground      you walk there (Shift and a click: you run); water you cannot walk on: to its edge, or you swim on if you swim
     a thing         you go and use it; a person: you go to them, wherever they walk, and talk; a house: to its door and in
     a ride          you go and get on: by its open gate if it stands, else to the stop where it comes soonest, and aboard when it is there
   What a far thing offers is asked as if you stood before it already (the rows of gartActNearby, from there), so whatever can be used near can be clicked from afar, with the same
   words, and a kind that is new needs nothing here. A key of your own, or another click, calls it off. Nobody is moved by anybody else's click.
     gardenFarLook(cx, cy)   what _gtoLook gives, for what is out of reach, or null        gardenFarGo(row)   go and do it
     gardenFarGround(ev)     a click that is on nothing                                     gardenFarFrame()   once a picture
   ============================================================ */
const FGO = Object.freeze({ rest: 110, every: 280, keep: 1600, person: 1.5, patience: 150, tries: 2 });
const _fgo = { key: '', at: 0, h: null, asked: 0, go: null, rested: 0 };
/** Nothing far is offered now: you are up, in, under way, or somebody talks to you. */
function _fgoNo() { return _gw.boat || _ride.on || gardenFloorOn() || !!_lp.r || !!(_tops && _tops.on) || !!(_ght.swim || _ght.climb || _ght.lv) || !!_ga.cur || !!_ga.carry || _gpx.hold || typeof _wd !== 'undefined' && !!_wd.talk || _gw.px >= GARDEN_ROOM_X; }
/** Somewhere to stand near (x, y), or null. */
const _fgoFree = (x, y, r) => (_gwFree(x, y) ? { x, y } : _gwNearestFreePt(x, y, r || 2.5));
/** Where you would stand to use it: a thing's own place, a house's door, else the side of it you come from. */
function _fgoStands(T) {
  const out = [], V = _gtoV(), put = (x, y, r) => { const p = _fgoFree(x, y, r); if (p) out.push(p); }; if (T.kind === 'lot') { const p = V.lotFront(T.id); if (p) put(p[0], p[1], 1.5); return out; }
  if (T.kind === 'item') { const p = gardenPropsNow().find(q => q.id === T.id); if (p) { const d = _gwPropApproachPoint(p); if (d) put(d.x, d.y, 2); } const b = T.box, x = Math.max(b.min.x - .55, Math.min(b.max.x + .55, _gw.px)), y = Math.max(b.min.z / RIDE_ZS - .7, Math.min(b.max.z / RIDE_ZS + .7, _gw.py)); put(x, y, 2.5); return out; }
  const dx = _gw.px - T.x, dy = _gw.py - T.y, l = Math.hypot(dx, dy) || 1; put(T.x + dx / l, T.y + dy / l, 2); return out;
}
/** Is what it says of this thing, and not of something else that happens to stand there? */
function _fgoIs(h, T) {
  const r = h.rows[0]; if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.y)) return true; if (T.kind === 'lot') return true; if (r.ride) return false; const b = T.box; if (b) return r.x > b.min.x - .9 && r.x < b.max.x + .9 && r.y * RIDE_ZS > b.min.z - 1 && r.y * RIDE_ZS < b.max.z + 1; return Math.hypot(r.x - T.x, (r.y - T.y) * RIDE_ZS) < 1.3;
}
/** What _gtoLook would say from there. Everything it touches is put back. */
function _fgoFrom(p, cx, cy, A) {
  const x = _gw.px, y = _gw.py, G = _gto.groups, N = _gto.near, T = _gto.tab, say = _gne.say, bug = _gw.hoverBug; let h = null;
  try { _gw.px = p.x; _gw.py = p.y; gardenTouchRows(gartActNearby()); h = _gtoLook(cx, cy); } finally { _gw.px = x; _gw.py = y; _gto.groups = G; _gto.near = N; _gto.tab = T; _gne.say = say; _gw.hoverBug = bug; }
  if (h && A && !_fgoIs(h, A)) h = null; return h && h.rows.length && !h.hold && !h.spot && h.key !== 'hands' && h.key !== 'up' && h.key !== 'down' ? h : null;
}
function gardenFarLook(cx, cy, press) {
  const V = _gtoV(), now = performance.now(), hit = _gto.hit; if (!V || !V.farUnder || !hit || _fgoNo()) return null; if (!press) { if (_fgo.mv !== _gto.moved) { _fgo.mv = _gto.moved; _fgo.rested = now; } if (now - _fgo.rested < FGO.rest) return null; if (now - _fgo.asked < FGO.every) return _fgo.h; }
  _fgo.asked = now; const b = _gw.box.getBoundingClientRect(), T = V.farUnder(cx - b.left, cy - b.top, hit), at = hit.at; let key = T ? T.key : '', stands = null;
  if (!T) { if (!at || at.far || typeof gardenWaterContainsPoint !== 'function' || !gardenWaterContainsPoint(at.x, at.y)) return (_fgo.h = null); key = 'water:' + Math.round(at.x) + ',' + Math.round(at.y); }
  if (key === _fgo.key && now - _fgo.at < FGO.keep) return _fgo.h; _fgo.key = key; _fgo.at = now; _fgo.h = null;
  if (T && T.kind === 'ride') { const R = T.R; if (R.shut && R.shut(_rideT(R, 0))) return null; return (_fgo.h = { key: 'far:' + key, th: V.rideThing ? V.rideThing(R, T.c) : null, rows: [{ key: 'far:' + key, act: 'way', now: 1, words: _gneIn(R), run: () => _gneBoard(R), icon: R.icon, _far: { key, T, R } }], cur: 'hand', far: 1 }); }
  stands = T ? _fgoStands(T) : [_gwNearestFreePt(at.x, at.y, 8)].filter(Boolean);
  for (const p of stands) { let h = null; try { h = _fgoFrom(p, cx, cy, T); } catch (e) { if (!_fgo.bad) { _fgo.bad = 1; console.error('[garden far]', key, e); } } if (!h) continue; _fgo.h = Object.assign({}, h, { far: 1, plant: null, rows: h.rows.map(r => Object.assign({}, r, { _far: { key: h.key, T, p, row: r } })) }); break; }
  return _fgo.h;
}

/* ---------- going ---------- */
function _fgoDeny(say) { gameDeny(null, { at: { x: _gto.x, y: _gto.y }, say }); }
/** On the way to (x, y). False when there is no way. */
function _fgoWalk(x, y, r) { const ok = gardenWalkToPoint({ x, y }, null, { radius: r || 3 }); if (ok === false) return false; const V = _gtoV(), g = _gw.goal; if (V && V.goMark && g) V.goMark(g.x, g.y); return true; }
function gardenFarGo(row) {
  const f = row._far, go = { f, row, t0: performance.now(), at: 0, tries: 0, ride: f.R || null }; _fgo.go = null; _fgo.key = ''; if (f.R && f.R.wheels) { if (!f.R.board()) _fgoDeny('You cannot get there.'); return; } if (f.R) { _fgo.go = go; _fgoRide(go, performance.now()); return; }
  if (!_fgoWalk(f.p.x, f.p.y)) { _fgoDeny('You cannot get there.'); return; } go.x = f.p.x; go.y = f.p.y; _fgo.go = go;
}
/** There: the same thing's row, as it is now that you stand before it. */
function _fgoThere(go) {
  _fgo.go = null; const row = go.f.row; gardenTouchRows(gartActNearby()); const g = _gto.groups.find(q => q.key === go.f.key), w = _gaWords(row), r = g ? g.rows.find(q => q.act === row.act && _gaWords(q) === w) || g.rows[0] : row.now || row.run ? row : null; if (r) _gtoDo(r);
}
/** To the ride's gate if one is open, else to the stop where it is soonest to be had; aboard as soon as it stands. */
function _fgoRide(go, now) {
  const R = go.ride; if (gardenFloorOn() || _ride.on || _ride.rides.get(R.id) !== R) { _fgo.go = null; return; } if (R.fair) { _fgoFair(go, now); return; } const g = _gneGate(R);
  if (g && g.left > .4) { if (g.d < 3.2) { if (go.boards > 2) { _fgo.go = null; return; } if (!go.on || now - go.on > 3500) { go.on = now; go.boards = (go.boards || 0) + 1; _gneBoard(R); } return; } if (g.left > g.d / GNE.walk + .5 && (!go.x || Math.hypot(go.x - g.out[0], go.y - g.out[1]) > .8 || !_gw.path.length)) { if (go.tries++ < 6 && _fgoWalk(g.out[0], g.out[1], 1.5)) { go.x = g.out[0]; go.y = g.out[1]; return; } } }
  if (go.stop != null) return; let b = -1, bd = 1e9; R.stops.forEach((q, i) => { const d = Math.hypot(q.x - _gw.px, q.z - _gw.py * RIDE_ZS) / GNE.walk, t = Math.max(d, _rideNext(R, i).d) + d * .2; if (t < bd && _fgoFree(q.x, q.z / RIDE_ZS, 2)) { bd = t; b = i; } });
  if (b < 0 || !_fgoWalk(R.stops[b].x, R.stops[b].z / RIDE_ZS, 2)) { _fgo.go = null; _fgoDeny('There is no way aboard from here.'); return; } go.stop = b; go.x = R.stops[b].x; go.y = R.stops[b].z / RIDE_ZS;
}
/** On to a thing of the fair, from its foot or from anywhere. */
function gardenFairGo(R) { gardenFarGo({ key: 'far:ride:' + R.id + ':0', act: 'way', _far: { key: 'far:ride:' + R.id + ':0', T: null, R } }); }
/** To the foot of a thing at the fair, and on to it as soon as a car (a mat, the whole round of it) stands there with room. */
function _fgoFair(go, now) {
  const R = go.ride, S = {}, rim = R.floor ? R.floor[0].hull[0] : 0, walk = () => {   /* (a round floor is stepped on from any side: the nearest one you can get to) */
    if (!rim) return _fgoWalk(R.stops[0].x, R.stops[0].z / RIDE_ZS, 2); const L = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = R.F.x + Math.sin(a) * (rim + .75), y = (R.F.z + Math.cos(a) * (rim + .75)) / RIDE_ZS; if (_gwFree(x, y)) L.push([x, y, Math.hypot(x - _gw.px, (y - _gw.py) * RIDE_ZS)]); } L.sort((a, b) => a[2] - b[2]); return L.some(p => _fgoWalk(p[0], p[1], .5)); };
  const d = rim ? Math.hypot(R.F.x - _gw.px, R.F.z - _gw.py * RIDE_ZS) - rim : Math.hypot(R.stops[0].x - _gw.px, R.stops[0].z - _gw.py * RIDE_ZS);
  if (go.stop == null) { if (d > 1 && !walk()) { _fgo.go = null; _fgoDeny('You cannot get there.'); return; } go.stop = 0; return; }
  if (_gw.path.length || _lp.r) return; if (d > R.door.r - .2 && !go.inn) { if (++go.tries > 4 || !walk()) _fgo.go = null; return; } if (!go.wait) { go.wait = 1; go.t0 = now + 60000; const N = _rideNext(R, 0); if (N.d > 4) gardenToast(N.words + '. You get on when it stands.', { icon: R.icon }); }   /* (they come round in a minute; a key calls it off) */
  for (let c = 0; c < R.cars; c++) {
    const T = _rideT(R, c), s = R.state(c, T, S); if (s.stop !== 0 || s.left < Math.max(1, R.hop || 1) || _rideFree(R, c, 0, _gw.px, _gw.py * RIDE_ZS) < 0) continue; if (!R.floor) { _fgo.go = null; gardenRideOn(R, c, 0); return; }
    const g = R.place(c, 0, T, {}), x = _gw.px - g.x, z = _gw.py * RIDE_ZS - g.z, l = Math.hypot(x, z) || 1, r = R.floor[0].hull[0] * .74, k = Math.cos(g.yaw), n = Math.sin(g.yaw), wx = x / l * r, wz = z / l * r; if (!go.inn) { go.inn = 1; _gw.path = [{ x: g.x + wx, y: (g.z + wz) / RIDE_ZS }]; _gw.then = null; _gwEnsureLoop(); return; }
    _fgo.go = null; _gw.path = []; gardenFloorGet(R, c, 0, wx * k - wz * n, wx * n + wz * k, R.floor[0].rects[0][4]); return;
  }
}
function gardenFarFrame() {
  const go = _fgo.go; if (!go) return; const now = performance.now(), T = go.f.T;
  if (_gw.keys.size || _gw.hold || _gw.boat || !_gw.on || _ga.cur || _ght.climb || now - go.t0 > FGO.patience * 1000 || _gw.px >= GARDEN_ROOM_X || typeof _wd !== 'undefined' && _wd.talk) { _fgo.go = null; return; }
  if (now - go.at < 200) return; go.at = now; if (go.ride) { _fgoRide(go, now); return; }
  if (T && T.who) { const q = T.who(); if (!q) { _fgo.go = null; return; } if (Math.hypot(q.x - _gw.px, (q.y - _gw.py) * RIDE_ZS) < FGO.person) { _gw.path = []; _gw.then = null; _fgoThere(go); return; } if (Math.hypot(q.x - go.x, (q.y - go.y) * RIDE_ZS) > 1.9 || !_gw.path.length && !_lp.r) { const p = _fgoFree(q.x + Math.sign(_gw.px - q.x) * .7, q.y, 2); if (!p || ++go.tries > 60 || gardenWalkToPoint(p, null, { radius: 2 }) === false) { _fgo.go = null; return; } go.x = p.x; go.y = p.y; } return; }
  if (Math.hypot(go.x - _gw.px, (go.y - _gw.py) * RIDE_ZS) < .7 && !_gw.path.length) { _fgoThere(go); return; }
  if (!_gw.path.length && !_lp.r && !_ght.swim) { if (++go.tries > FGO.tries * 4) { const near = Math.hypot(go.x - _gw.px, (go.y - _gw.py) * RIDE_ZS) < 2; _fgo.go = null; if (near) _fgoThere(go); } else if (go.tries % 4 === 0) _fgoWalk(go.x, go.y); }
}
/** On nothing: there you go. Whatever you were sitting or dancing at ends, as it does with a key. */
function gardenFarGround(ev) {
  _fgo.go = null; if (!_gw.on || _ght.climb || !GARDEN_MAP6 || _gw.boat) return; if (_ride.on) { const R = gardenRowing(), p = R && _gwPointAt(ev); if (p && !p.sky && Number.isFinite(p.x)) { const V = _gtoV(); R.aim(p.x, p.y * RIDE_ZS, gardenWaterContainsPoint(p.x, p.y) ? null : () => { if (!_ride.on && _gw.on && !_gw.keys.size) _fgoWalk(p.x, p.y, 8); }); if (V && V.goMark) V.goMark(p.x, p.y); } return; }   /* (from your oars: she goes there; ashore: to the bank, out, and there) */ const at = _gwPointAt(ev), V = _gtoV(); if (!at || at.sky || !Number.isFinite(at.x)) return; let x = at.x, y = at.y;
  if (V && V.farUnder && _gto.hit && !gardenFloorOn()) { const b = _gw.box.getBoundingClientRect(), T = V.farUnder(ev.clientX - b.left, ev.clientY - b.top, _gto.hit), p = T && T.kind !== 'ride' ? T.kind === 'lot' ? T : _fgoStands(T).pop() : null; if (p) { x = p.x; y = p.y; } }   // (on a wall or a thing with no use: up to it, not to the ground behind it)
  const walk = () => { if (!_fgoWalk(x, y, 8)) _fgoDeny(_ght.swim ? 'You cannot swim there.' : 'You cannot get there.'); }, c = _ga.cur; if (c && c.doing) { gartActStop(); if (c.back) { setTimeout(walk, 1000); return; } } if (typeof _pe !== 'undefined' && _pe.hold) gartEmoteStop(); walk();
}
