/* ============================================================
   IN AND OUT OF YOUR OWN BOAT LIKE ANYTHING ELSE THAT CARRIES YOU: you jump into her, and out of her, wherever she is.

     in        come down on her out of a jump, or walk on into her from the planks: you are in your seat. A friend's boat with a seat free, one that was left, your own at her mooring.
     out       Space (or the button): on to the bank if there is one within a stride, else over the side. She stays where you leave her, afloat or ashore, for either of you.
     the oars  whoever is left in her when the one at the helm goes has the oars (the lowest slot of them). Nobody sits in a boat without a hand on her.

   Left afloat she is a landed boat (94-garden-zz-9sea-8beach.js): moored and beached, told in the same words ('bk' and her heading), so a friend on an older version sees her lie there too.
   By kind only: every boat of GARDEN_BOATS, on any water.
     gardenSeaJumpOut()   out of her, here        gardenSeaInto(B)   into a boat that was left        gardenSeaAfloatAt(B)   she lies on open water, not on a bank
   ============================================================ */
const GSHOP = Object.freeze({ side: .6, up: 1.1, press: .4, lost: 1300, wait: 5000, near: 2.6, home: 2.2 });
const _gshp = { t: 0, x: 0, y: 0, lost: 0, last: new Map(), homes: [] };
/** How far (x, y) is from her middle line, in world steps, and how wide she is there. */
function _gshpOff(T, bx, by, h, x, y) {
  const a = h * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - bx, dz = (y - by) * RIDE_ZS, hl = Math.max(.2, T.L * _gseaH() / GARDEN_WORLD.cellW * .5 - .3), q = Math.max(-hl, Math.min(hl, dx * c + dz * s)); return Math.hypot(dx - c * q, dz - s * q);
}
function gardenSeaAfloatAt(B) { const a = B.h * Math.PI / 180, hl = B.T.L * _gseaH() / GARDEN_WORLD.cellW * .45; return !!(gardenSeaWaterClass(B.x, B.y) && gardenSeaWaterClass(B.x + Math.cos(a) * hl, B.y + Math.sin(a) * hl)); }

/* ---------- in ---------- */
function gardenSeaInto(B) {
  if (!B || !B.beached || _gsea.me || _gsea.anim || !_gw.on) return false; if (!gardenSeaAfloatAt(B)) return gardenSeaPushOff(B.key); if (_gseaIceAt(B.x, B.y)) { _gseaSay('ice', 'She is frozen in until the thaw.', 4200, 3000); return true; }
  try { gartActStop(true); if (_ga.carry) gartActSetDown(); } catch (e) { /* fine */ } gardenHeightOutOfWater();
  B.moored = false; B.beached = false; B.landBy = null; B.mine = true; B.dropAt = 0; B.sail = B.type === 'dinghy' && (B.look.stage | 0) >= 2 && !gardenSeaWind().fog; B.crew.clear(); B.crew.set(_gseaSlot(), 0); B.helm = _gseaSlot(); if (_gbch.mine === B.key) _gbch.mine = '';
  _gsea.me = { boat: B, seat: 0 }; _gw.boat = true; _gw.path = []; _gw.then = null; _gw.reach = null; _gw.spd = 0; _gw.moving = false;
  _gsea.anim = { kind: 'in', t0: _gseaNow(), ms: _gseaMotion() ? 600 : 120, from: { x: _gw.px, y: _gw.py }, seat: _gseaSeatPoint(B, 0, { x: 0, y: 0 }), push: null }; _gbchSave(B);
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); gardenSfx('splash'); gartActDoingPush(true); } catch (e) { /* alone */ } _gseaHud(true); return true;
}
/** The boat that (x, y) is over or right beside, as what gets you into her; null: none. */
function _gshpAt(x, y, feet, more) {
  const V = window.Vale3D; if (!V || !V.waterY) return null; let best = null, bd = 1e9;
  const put = (T, bx, by, h, go) => { if (Math.abs(bx - x) + Math.abs(by - y) > 6) return; const d = _gshpOff(T, bx, by, h, x, y); if (d > GSHOP.side + more || d >= bd) return; const up = feet - V.waterY(bx, by); if (up > GSHOP.up + more || up < -.8) return; bd = d; best = { x: bx, y: by, go }; };
  for (const B of _gsea.boats.values()) { if (B.mine || B.legacy != null) continue; if (B.beached) put(B.T, B.x, B.y, B.h, () => gardenSeaInto(B)); else if (B.moored) { if (B.key === 'v' + _gseaSlot()) put(B.T, B.x, B.y, B.h, () => gardenSeaBoardOwn()); } else if (!B.dropAt && _gslFreeSeat(B, true) >= 0) put(B.T, B.x, B.y, B.h, () => gardenSeaClimbAboard(B, null)); }
  for (const [type, H] of Object.entries(gardenSeaHomes())) if (!_gsea.boats.has(H.key)) put(GARDEN_BOATS[type], H.rest.x, H.rest.y, H.rest.h, () => gardenSeaBoard(type));
  return best;
}
function _gshpIn(q) { const r = _lp.r; _lp.r = null; if (q.go()) { if (_tops) _tops.on = false; return true; } _lp.r = r; return false; }
/** Once a picture, on your feet or in the air. */
function _gshpFrame(dt) {
  if (_gsea.me || _gsea.anim || _gw.boat || _gw.px >= GARDEN_ROOM_X || _rideLayer() || _ride.on || gardenFloorOn() || _ga.cur || _ga.carry) { _gshp.t = 0; return; }
  const H = _flHop(); if (H) { _gshp.t = 0; if (H.vz < 0) { const q = _gshpAt(_gw.px, _gw.py, H.z, 0); if (q) _gshpIn(q); } return; } if (_lp.r) return;
  // (on foot: you press on into her and get no further)
  const kv = gardenKeyVec(), x = _gw.px, y = _gw.py, d = Math.hypot(x - _gshp.x, (y - _gshp.y) * RIDE_ZS); _gshp.x = x; _gshp.y = y; if (!kv || d > dt * .6) { _gshp.t = 0; return; } if ((_gshp.t += dt) < GSHOP.press) return; _gshp.t = 0;
  const q = _gshpAt(x + kv[0] * .35, y + kv[1] * .35 / RIDE_ZS, _flFeet(), .35); if (q) { const a = q.x - x, b = (q.y - y) * RIDE_ZS; if (a * kv[0] + b * kv[1] > .5 * Math.hypot(a, b)) _gshpIn(q); }
}

/* ---------- out ---------- */
function gardenSeaJumpOut() {
  const M = _gsea.me; if (!M || _gsea.anim) return false; if (!_gseaStepAshore()) return false; const A = _gsea.anim, B = M.boat; if (A) { A.ms = Math.min(A.ms, 480); if (B.mine) A.leave = B; try { gardenSfx('hop'); } catch (e) { /* quiet */ } } return true;
}
if (typeof _gseaAnimStep === 'function') {
  const _gshpAnim0 = _gseaAnimStep;
  _gseaAnimStep = function () {   // eslint-disable-line no-func-assign
    const A = _gsea.anim, B = A && A.leave; if (!B) return _gshpAnim0(); const others = [...B.crew.keys()].filter(w => w !== _gseaSlot()); _gshpAnim0(); if (_gsea.anim === A) return;
    B.crew.delete(_gseaSlot()); if (others.length) { B.mine = false; B.helm = null; B.dropAt = _gseaNow() + GSHOP.wait; /* (theirs now: their word comes in a moment) */ return; } _gbchRest(B); _gbch.mine = B.key; _gbch.toldAt = 0; _gbchSave(B);
  };
}
if (typeof gardenLeapKey === 'function') { const f = gardenLeapKey; gardenLeapKey = function (ev) { if (_gsea.me) { if (typeof _gwFishBusy === 'function' && _gwFishBusy()) return false; if (!(ev && ev.repeat)) gardenSeaJumpOut(); return true; } return f(ev); }; }   // eslint-disable-line no-func-assign
if (typeof gardenSeaHudExtra === 'function') { const f = gardenSeaHudExtra; gardenSeaHudExtra = function (B, M) { const L = f(B, M); return B && M && B.mine && !_gsea.anim ? (L || []).concat([['jumpout', 'Jump out', 'footprints']]) : L; }; }   // eslint-disable-line no-func-assign
if (typeof gardenSeaHudAct === 'function') { const f = gardenSeaHudAct; gardenSeaHudAct = function (a) { if (a === 'jumpout') { gardenSeaJumpOut(); return true; } return f(a); }; }   // eslint-disable-line no-func-assign

/* ---------- who has the oars, and a boat just left ---------- */
/* The helm has got out and you sit in her still: you stay where you are and she is yours to steer (it put everybody ashore). On the bank, hauled up, all get out as before. */
if (typeof _gslUnhear === 'function') {
  const _gshpUnhear0 = _gslUnhear;
  _gslUnhear = function (A) {   // eslint-disable-line no-func-assign
    const B = A && A.sea && _gsea.boats.get(A.sea.key), M = _gsea.me; if (B && !B.mine && B.legacy == null && B.helm === A.w && M && M.boat === B && !_gsea.anim && gardenSeaAfloatAt(B)) { B.helm = null; _gshp.lost = 1; } return _gshpUnhear0(A);
  };
}
if (typeof gardenSeaWireFrame === 'function') {
  const _gshpWire0 = gardenSeaWireFrame;
  gardenSeaWireFrame = function (dt) {   // eslint-disable-line no-func-assign
    const now = _gseaNow(), M = _gsea.me, L = typeof _gll !== 'undefined' && _gll.actors, last = _gshp.last;
    if (M && !M.boat.mine && !_gsea.anim && L) {
      const B = M.boat, at = B.helm == null ? null : L.get(B.helm); if (at && at.sea && at.sea.key === B.key && at.sea.seat === 0) _gshp.lost = 0; else if (!_gshp.lost) _gshp.lost = now; else if (now - _gshp.lost > GSHOP.lost) {
        let low = _gseaSlot(); for (const w of B.crew.keys()) { const A = L.get(w); if (A && A.sea && A.sea.key === B.key) low = Math.min(low, w); }
        if (low === _gseaSlot()) { _gshp.lost = 0; if (B.helm != null) B.crew.delete(B.helm); B.crew.set(low, 0); B.helm = low; B.mine = true; B.dropAt = 0; B.wx = B.wy = B.wh = null; B.auto = null; B.target = null; B.then = null; B.anchored = false; M.seat = 0; _gseaSay('oars', 'You have her now: the keys steer.', 4200, 0); _gseaHud(true); try { _gad.sig = ''; gartActDoingPush(true); } catch (e) { /* alone */ } }
      }
    } else _gshp.lost = 0;
    for (const B of _gsea.boats.values()) if (!B.mine && !B.moored && !B.dropAt && B.helm != null) last.set(B.key, B.helm);
    _gshpWire0(dt);
    // (the last one has gone over her side out there: she lies where she was; where exactly, they say as soon as they stand)
    for (const B of _gsea.boats.values()) if (B.dropAt && !B.mine && !B.moored && B.legacy == null && last.has(B.key) && L && L.has(last.get(B.key)) && ![...B.crew.keys()].some(w => { const A = L.get(w); return A && A.sea && A.sea.key === B.key; }) && B.home && Math.hypot(B.x - B.home.dock.x, B.y - B.home.dock.y) > GSHOP.home && !(M && M.boat === B)) { const w = last.get(B.key); last.delete(B.key); _gbchRest(B); B.landBy = w; B.landAt = now; }
  };
}
if (typeof gartActFrame === 'function') { const f = gartActFrame; let at = 0; gartActFrame = function () { const now = _gseaNow(), dt = Math.min(.1, (now - at) / 1000); at = now; if (GARDEN_MAP6 && _gw.on) try { _gshpFrame(dt); } catch (e) { if (!_gshp.bad) { _gshp.bad = 1; console.error('[garden sea hop]', e); } } return f(); }; }   // eslint-disable-line no-func-assign

/* ---------- the words beside one that floats ---------- */
if (typeof gartActNearby === 'function') {
  const f = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    let L = f(); if (_gsea.me || !_gw.on) return L; for (const B of _gsea.boats.values()) { if (!B.beached || !gardenSeaAfloatAt(B)) continue; const off = 'sea-off:' + B.key, has = L.find(r => r.key === off), near = _gshpOff(B.T, B.x, B.y, B.h, _gw.px, _gw.py) < GSHOP.near * .7; if (has) { has.words = 'Get in the boat'; has.run = () => gardenSeaInto(B); } else if (near) L = [{ key: off, act: 'sit', name: 'the boat', x: B.x, y: B.y, stand: null, deg: null, lift: 0, src: 'sea:' + B.key, wet: true, words: 'Get in the boat', run: () => gardenSeaInto(B) }].concat(L); } return L;
  };
}
