/* ============================================================
   OUT ON THE WATER (FUN-ROADMAP Phase 4, step 1): your pet rides at the bow (H20).
   You take your own boat out with your pet by you (a few cells off, and small enough for her: a pony waits on the bank): it hops in at
   the bow and rides there, bobbing with her, facing where she goes. Now and then it sits up with its ears in the wind (the pet-life row
   'boat-ride', 97-pets-tricks-7life-2rows.js, whose 'boatseat' need gardenSeaPetSeat now answers), asleep there at night. When you
   step ashore it hops out beside you. With someone in every seat it squeezes in at the very front.
   A friend's pet rides in their boat the same way on your screen, with nothing new on the wire: its place (gl:pp, as ever) is on the
   water by the boat its person is at the helm of, so it is at her bow.
     gardenSeaPetSeat(any)     true while your pet rides at the bow (any: a boat it could ride in is yours)
     gardenSeaPetAboard(P)     what the pet would rather be doing while you are out (94-garden-zz-9sea-1boat.js asks): stay where it rides
   Reduced motion (the garden's own still companion, no roaming pets): it waits on the bank by her home, as before.
   ============================================================ */
const _gsp = { r: null, trip: null, thinking: false, spots: [] };
/** Too big for a little boat (its picture's height in world px): a pony, a yeti. */
const GSEA_PET_MAX_H = 46;
/** Where a pet rides in B: {i (the seat), at (a share of her length from the middle)}, or null (no seat for a pet in her). */
function _gspSeatIn(B) {
  const S = B && B.T && B.T.seats; if (!S) return null;
  let p = -1; for (let i = 0; i < S.length; i++) if (S[i].pet) { p = i; break; }
  if (p < 0) return null;
  for (const s of B.crew.values()) if (s === p) return { i: p, at: Math.min(0.42, S[p].at + 0.12) };   // (someone sits at the bow: it squeezes in at the very front)
  return { i: p, at: S[p].at };
}
/** May this pet ride in B at all? */
function _gspFits(P, B) {
  if (!P || !B || !_gspSeatIn(B) || P.guide || P.fishingWatch) return false;
  try { if (typeof _ptwH === 'function' && _ptwH(P.look.species) > GSEA_PET_MAX_H) return false; } catch (e) { return false; }
  return true;
}
/** The point a share `at` of B's length from her middle (cells). */
function _gspPoint(B, at, out) {
  const u = at * B.T.L * _gseaH() / GARDEN_WORLD.cellW, a = B.h * Math.PI / 180;
  out.x = B.x + Math.cos(a) * u; out.y = B.y + Math.sin(a) * u; return out;
}
/** The row it is drawn in at `at`: between her two sprites, a hair in front of a figure on the same seat. */
function _gspZ(B, at) {
  if (B.z0 == null) return B.y;
  const dy = Math.sin(B.h * Math.PI / 180) * at * B.T.L * _gseaH() / GARDEN_WORLD.cellW;
  return Math.min(B.z1 - 0.012, Math.max(B.z0 + 0.012, B.y + dy + (B.zLift || 0) + 0.004));
}
/** How high it sits (px over its point): in the boat, its legs behind her near side, a small pet raised to look over it; with her bob. */
function _gspUp(P, B) {
  let vis = 18; try { vis = _ptwH(P.look.species) * 0.55; } catch (e) { /* a dog's size */ }
  const by = _gseaMotion() ? Math.sin(B.bob || 0) * (0.6 + Math.min(0.8, Math.abs(B.v || 0) * 0.3)) : 0;
  return Math.max(0, B.T.fb * _gseaH() - vis * 0.45) - by;
}
/** Beside you on the bank (the side it is on), or by her home's landing. */
function _gspLanding(P, R) {
  const side = P.x >= _gw.px ? 1 : -1;
  let f = null; try { if (typeof _gwNearestFreePt === 'function') f = _gwNearestFreePt(_gw.px + side * 0.8, _gw.py + 0.25, 2); } catch (e) { f = null; }
  if (f) return { x: f.x, y: f.y };
  const h = R.B && R.B.home && R.B.home.ashore; return h ? { x: h.x + 0.7, y: h.y + 0.3 } : { x: _gw.px - 0.8, y: _gw.py + 0.2 };
}
/** A hop of d cells: as long as its jump (the clip's own leap is the height; without it, an arc of ours). */
function _gspHop(P, d) {
  let ms = 0; try { const c = typeof petClipDef === 'function' ? petClipDef('jump') : null; ms = c && c.ms ? c.ms : 0; } catch (e) { ms = 0; }
  return { t0: _gseaNow(), from: { x: P.x, y: P.y }, ms: ms || Math.min(900, 320 + d * 140), arc: ms ? 0 : Math.min(26, 10 + d * 4) };
}
/** Your companion's ride this frame, or null: it hops in as you set off, rides, hops out when you are ashore. */
function _gspMine(P) {
  const M = _gsea.me, B = M && M.boat && M.boat.mine ? M.boat : null;
  let R = _gsp.r;
  if (R && R.P !== P) { if (B && R.B === B) R.P = P; else { _gsp.r = R = null; } }   // (its picture was made again)
  if (B) {
    if (R && R.B !== B) _gsp.r = R = null;
    if (!R) {
      if (_gsp.trip === B) return null;   // (this trip it stayed on the bank)
      _gsp.trip = B;
      if (!_gspFits(P, B) || Math.hypot(P.x - B.x, P.y - B.y) > 6) return null;
      const s = _gspSeatIn(B), to = _gspPoint(B, s.at, { x: 0, y: 0 }), d = Math.hypot(to.x - P.x, to.y - P.y);
      R = _gsp.r = { P, B, mine: true, hop: _gspHop(P, d) };
      P.lifeCur = null; P.busy = 0; P.cb = null; if (P.act) P.setAct('');
      try { P.clip('jump', R.hop.ms, () => { P.sit({ eyes: 'happy', mouth: 'open' }); P.busy = 0.6; }, { quiet: true }); } catch (e) { /* it hops all the same */ }
    }
    return R;
  }
  if (!R) return null;
  if (!R.out) {
    const to = _gspLanding(P, R), d = Math.hypot(to.x - P.x, to.y - P.y);
    R.out = Object.assign(_gspHop(P, d), { to });
    R.hop = null; P.busy = 0; P.cb = null; if (P.act) P.setAct('');
    try { P.clip('jump', R.out.ms, () => { P.sit(); P.busy = 0.8; }, { quiet: true }); } catch (e) { /* it hops all the same */ }
  }
  if (_gseaNow() - R.out.t0 >= R.out.ms) { _gspOff(P, R.out.to); _gsp.r = null; return null; }
  return R;
}
/** A friend's pet in their boat on this screen: its owner at her helm, its place on the water by her. */
function _gspTheirs(P) {
  const A = P._gspOwner, sea = A && A.sea, B = sea && _gsea.boats.get(sea.key);
  let ok = !!(B && !B.mine && B.helm === A.w && _gspFits(P, B));
  if (ok) { const f = typeof _gllPlaceFresh === 'function' ? _gllPlaceFresh(A.pf) : null; ok = !!f && Math.hypot(f.x - B.x, f.y - B.y) < 9 && typeof gardenWaterContainsPoint === 'function' && gardenWaterContainsPoint(f.x, f.y); }
  if (!ok) { if (P._gspR) { P._gspR = null; _gspOff(P, null); } return null; }
  if (!P._gspR || P._gspR.B !== B) P._gspR = { P, B, theirs: true };
  return P._gspR;
}
/** Off the boat: drawn as it always is again (its own row, no lift), standing at `to` when it is given. */
function _gspOff(P, to) {
  P.perch = null; P.tf = null; P.z = -1; P._gspZq = null; P._gspRiding = false;
  if (to) { P.x = to.x; P.y = to.y; }
  P.tx = null; P.arrive = null;
}
/** Hold it where the ride puts it this frame (before its own step draws it). Returns the row to draw it in. */
function _gspPin(P, R) {
  const now = _gseaNow(), B = R.B, s = _gspSeatIn(B) || { at: 0.3 }, seat = _gspPoint(B, s.at, { x: 0, y: 0 });
  let x = seat.x, y = seat.y, up = _gspUp(P, B), z = _gspZ(B, s.at), dir = null;
  const hop = R.out || R.hop;
  if (hop) {
    const k = Math.max(0, Math.min(1, (now - hop.t0) / hop.ms)), e = k * k * (3 - 2 * k), to = R.out ? R.out.to : seat;
    x = hop.from.x + (to.x - hop.from.x) * e; y = hop.from.y + (to.y - hop.from.y) * e;
    up = (R.out ? up * (1 - e) : up * e) + Math.sin(k * Math.PI) * hop.arc;
    if (R.out ? k > 0.5 : k < 0.5) z = y;   // (over the bank its own row; over her side, hers)
    if (Math.abs(to.x - hop.from.x) > 0.05) dir = to.x > hop.from.x ? 1 : -1;
    if (R.hop && k >= 1) R.hop = null;
  } else {
    const c = Math.cos(B.h * Math.PI / 180); if (Math.abs(c) > 0.25) dir = c > 0 ? 1 : -1;   // (facing where she goes; nearly up or down the screen, as it was)
  }
  P.x = x; P.y = y; P.tx = null; P.ty = null; P.arrive = null; P.run = false; P.seatSupport = null; P.stuck = 0;
  if (dir != null) P.dir = dir;
  P.perch = { x, y, dx: 0, up };
  P._gspRiding = !hop;
  if (P.pose === 'walk') P.sit();
  _gsp.spots.push(x, y);
  return z;
}
/** Into its row (only when it changes: a sort of the layer is once a frame at most however many ask). */
function _gspPlace(P, z) {
  const zq = Math.round(z * 400) / 400;
  if (P._gspZq === zq && P._gspPz === P.z) return;
  P._gspZq = zq; P._gspPz = P.z;
  try { if (P.node) { _ptwPlace(P.node, zq); P.node.setAttribute('data-z', (zq + 0.002).toFixed(3)); } } catch (e) { /* drawn where it is */ }
}
/** True while your pet rides at the bow (any: you have a boat it could ride in). H20: the pet-life engine's 'boatseat'. */
function gardenSeaPetSeat(any) {
  if (any) { try { return (typeof gardenHas === 'function' && gardenHas('gear:rowing-boat') > 0) || gardenSeaStage() >= 1; } catch (e) { return false; } }
  const R = _gsp.r; return !!(R && !R.hop && !R.out && R.P && R.P._gspRiding);
}
/** While you are out: the riding pet stays where it rides (anything that asks it to go somewhere is told "here"). */
function gardenSeaPetAboard(P) {
  const R = _gsp.r; if (!R || R.P !== P) return null;
  return { x: P.x, y: P.y, near: 999 };
}
/* its step: held at the bow, then drawn by its own step there (the perch lifts it; its limbs and clips as ever), then put in her row */
if (typeof _ptwStep === 'function') {
  const _gspStep0 = _ptwStep;
  _ptwStep = function (P, dt, t) {   // eslint-disable-line no-func-assign
    let R = null;
    try { R = P ? (P.me ? _gspMine(P) : P._gspOwner ? _gspTheirs(P) : null) : null; } catch (e) { R = null; }
    if (!R) return _gspStep0(P, dt, t);
    _gsp.spots.length = 0;
    const z = _gspPin(P, R);
    const out = _gspStep0(P, dt, t);
    _gspPlace(P, z);
    _gsp.spots.length = 0;
    return out;
  };
}
/* (a duck at the bow is not swimming: the water under its seat is not wet for it) */
if (typeof _ptwWet === 'function') {
  const _gspWet0 = _ptwWet;
  _ptwWet = function (x, y) {   // eslint-disable-line no-func-assign
    const S = _gsp.spots; for (let i = 0; i < S.length; i += 2) if (S[i] === x && S[i + 1] === y) return false;
    return _gspWet0(x, y);
  };
}
/* its thinking while it rides: sits, now and then one of the boat's rows (ears in the wind), asleep at night; nothing that walks */
if (typeof _ptwThink === 'function') {
  const _gspThink0 = _ptwThink;
  _ptwThink = function (P, W, dt) {   // eslint-disable-line no-func-assign
    const R = P && P.me ? _gsp.r : null;
    if (!R || R.P !== P) return _gspThink0(P, W, dt);
    try { if (typeof petLifeTick === 'function') petLifeTick(P, W, dt); } catch (e) { /* quiet */ }
    if (P.busy > 0) { P.busy -= dt; if (P.busy <= 0 && P.cb) { const c = P.cb; P.cb = null; c(); } if (P.busy > 0) return; }
    if (R.hop || R.out || P.wow) return;
    try { if (typeof _pl !== 'undefined' && _pl.q && _pl.q.length) _pl.q.length = 0; } catch (e) { /* none */ }   // (a reaction it would walk to: not from a boat)
    _gsp.thinking = true;
    try { if (typeof petLifeThink === 'function' && petLifeThink(P, W)) return; } catch (e) { /* quiet */ } finally { _gsp.thinking = false; }
    if (W && W.night && !(P.per && P.per.night)) { if (P.pose !== 'sleep') P.sleep(30); return; }
    if (P.pose !== 'sit' && P.pose !== 'sleep') P.sit({ eyes: 'open', mouth: 'open' });
    P.busy = 1.2 + Math.random() * 1.6;
  };
}
/* while it rides, only the rows that belong in a boat; and those play where it sits (it never comes to stand beside you on the water) */
if (typeof _plPickable === 'function') {
  const _gspPick0 = _plPickable;
  _plPickable = function (P, row, C) {   // eslint-disable-line no-func-assign
    if (_gsp.thinking && row && row.need !== 'boatseat') return false;
    return _gspPick0(P, row, C);
  };
}
if (typeof _plFar === 'function') {
  const _gspFar0 = _plFar;
  _plFar = function (P, tight) {   // eslint-disable-line no-func-assign
    if (P && P._gspRiding) return false;
    return _gspFar0(P, tight);
  };
}
/* a friend's pet knows whose it is (for its ride in their boat) */
if (typeof _gllPetStep === 'function') {
  const _gspLive0 = _gllPetStep;
  _gllPetStep = function (A, dt, svg) {   // eslint-disable-line no-func-assign
    if (A && A.pp) A.pp._gspOwner = A;
    return _gspLive0(A, dt, svg);
  };
}
/* the garden's own still companion (reduced motion, no roaming pets) waits on the bank by her home: it follows her landing, not you out
   over the water (it was put beside you, standing on the sea, once you were far off) */
if (typeof _gwPetFrame === 'function') {
  const _gspFollow0 = _gwPetFrame;
  _gwPetFrame = function (dt) {   // eslint-disable-line no-func-assign
    const M = _gsea.me, g = M && M.boat && M.boat.home && M.boat.home.ashore;
    if (!g || typeof _gw === 'undefined' || !_gw) return _gspFollow0(dt);
    const px = _gw.px, py = _gw.py; _gw.px = g.x; _gw.py = g.y;
    try { return _gspFollow0(dt); } finally { _gw.px = px; _gw.py = py; }
  };
}
