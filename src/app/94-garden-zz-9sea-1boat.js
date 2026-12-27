/* ============================================================
   OUT ON THE WATER, the boat engine (FUN-ROADMAP Phase 4). One engine, the boats as data (GARDEN_BOATS, 94-garden-zz-9sea-0rules.js):
   the rowing boat you buy, your little boat from the slipway, the canoe for two. Every boat belongs to a thing of a kind (its home: the
   moored boat by its post, a slipway, a canoe landing): nothing here names a place.

   IN A BOAT. _gw.boat stays true while you are aboard (every older guard keeps working: no prompts, pets wait, the fishing code's boat
   paths); _gw.px/py are your seat's point on the water. The walker is wrapped (the height file's pattern): the keys steer and pull, a
   click on the water rows or sails there (the rowing boat casts as it always did), the feet never move by themselves.
     the oars      left and right turn, up pulls, down backs water (the rowing boat 1.7 cells a second, the little boat 1.2)
     the sail      the wind (gardenSeaWind, the same for everyone) and the angle off it (gardenSeaPolar); into the wind she tacks by
                   herself, slowly; a gust (gardenSeaGust) fills the sail and she leaps; a friend on the sheet who trims as a gust comes
                   in makes her faster still
     the water     three probes along the hull (bow, middle, stern) in the boat's own class of water, round the shore as drawn, round
                   painted rocks (GardenPaintVale.seaRocks), moored boats, buoys and every other boat; fast and white water stop her with a
                   line, the swell band at the sea's edge stops a boat with no keel (rule 15: you see why)
   THE BOAT ON SCREEN. Her hull is painted (the painted props' brush) once per look at 24 headings, lazily, in two layers: what is
   behind the crew (the water round her, the hull, the inside, the far gunwale) and what is in front of them (the near topsides and
   gunwale). The figures sit between, posed seat by seat every frame. The oars, the mast, the sail and the pennant are drawn live.
   She is a water actor (reflection, wake rings) as the leaf boats are.
     gardenSeaBoard(type)        climb into your own boat of that type at its home (the rowing boat: H16 sends gardenBoatIn here)
     gardenSeaLeave()            bring her in: home by herself if she is far, then out on to the bank
     gardenSeaAboard()           the boat you are in, or null
     gardenSeaBoatOut(type)      is the boat of that home out on the water (anyone's)? The moored boat's painter asks (H14)
     gardenSeaRockAt(x, y)       inside a painted sea rock (H15)
   ============================================================ */
const _gsea = { me: null, boats: new Map(), anim: null, hud: null, hudSig: '', said: {}, tex: new Map(), texN: 0, probe: {}, pt: { x: 0, y: 0 }, homes: null, homesAt: 0, frameT: 0, lastLook: '', faceDeg: null, gustT: 0, paws: [] };
const GSEA_BUCKETS = 24;
const _gsea6 = () => typeof GARDEN_MAP6 !== 'undefined' && !!GARDEN_MAP6;
function _gseaH() { return (typeof GARDEN_H === 'number' ? GARDEN_H : 41.44) * (_gsea6() ? 1.3 : 1); }   // (the big map's people stand taller in their boats: every boat a little longer there)
/** The big map's sea is wide: every boat goes faster there. */
function _gseaPace(sailing) { return _gsea6() ? (sailing ? 1.6 : 1.45) : 1; }
function _gseaSQ() { return GARDEN_WORLD.cellH / GARDEN_WORLD.cellW; }
function _gseaNow() { return typeof performance !== 'undefined' ? performance.now() : 0; }
function _gseaMotion() { try { return typeof gardenMotionOn !== 'function' || gardenMotionOn(); } catch (e) { return true; } }
function _gseaSlot() { try { return typeof _gll !== 'undefined' && _gll.role === 'visit' && typeof _glv !== 'undefined' ? Number(_glv.w) || 0 : 0; } catch (e) { return 0; } }
function _gseaSay(key, text, ms, gap) { const now = _gseaNow(); if (now - (_gsea.said[key] || -1e9) < (gap == null ? 8000 : gap)) return; _gsea.said[key] = now; try { gardenMessage(text, { ms: ms || 4200 }); } catch (e) { /* no stage */ } }
function gardenSeaAboard() { return _gsea.me ? _gsea.me.boat : null; }
/** Our own wrap of a heading, -180..180 (the rules file's, here under a short name). */
const _gseaWr = (d) => gardenSeaWrap(d);

/* ---------- homes: found by kind, on any layout ---------- */
/** Every boat's home in this garden: { rowing: {...}, dinghy: {...} } with the thing, the pose she rests in, where she is brought in
 *  (dock, on the water), and where you step ashore. Made again every few seconds (the layout's things are read twice a second anyway). */
function gardenSeaHomes() {
  const now = _gseaNow(); if (_gsea.homes && now - _gsea.homesAt < (_gsea6() ? 900 : 3000)) return _gsea.homes;
  _gsea.homesAt = now; const out = {};
  let things = []; try { things = typeof gardenAffordThings === 'function' ? gardenAffordThings() : []; } catch (e) { things = []; }
  const W = GARDEN_WORLD;
  for (const [type, T] of Object.entries(GARDEN_BOATS)) {
    let t = null, td = 1e9; for (const q of things) if (q.kind === T.home) { const d = Math.hypot(q.x - _gw.px, q.y - _gw.py); if (d < td || !(d === d)) { td = d; t = q; } } if (!t) continue;   // (more than one landing: the nearest)
    const key = T.letter + (typeof gardenHash === 'function' ? gardenHash(String(t.id)) : 0).toString(36).slice(0, 4);
    if (T.home === 'boat') {   // the moored boat: she rides at her post, bow to the east as her painter draws her; you step out where you got in
      const out0 = typeof GARDEN_CATCH_CELLS !== 'undefined' && GARDEN_CATCH_CELLS.boatOut ? GARDEN_CATCH_CELLS.boatOut : { x: t.x + 1, y: t.y - 1.5 };
      const rest = { x: t.x + 0.02, y: t.y - 0.1, h: 0 };
      if (_gsea6() && typeof _gardenPierDecksNow === 'function') for (const p of _gardenPierDecksNow()) { const e = p.x + p.w + T.L * _gseaH() / W.cellW * .5 + .06; if (rest.y > p.y - .5 && rest.y < p.y + p.h + .5 && rest.x > p.x + p.w && rest.x < e) rest.x = e; }   // (her stern clear of the planks)
      let on = out0; if (_gsea6()) { if (!_gsea.bank || _gsea.bank.id !== t.id) _gsea.bank = { id: t.id, p: _gwNearestFreePt(rest.x, rest.y, 4) || out0 }; on = _gsea.bank.p; }   // (the nearest planks or bank to where she lies)
      out[type] = { type, key, t, rest, dock: { x: rest.x + 0.6, y: rest.y + 0.35, h: 0 }, ashore: { x: on.x, y: on.y }, front: 90 };
    } else if (T.home === 'slipway') {   // her cradle at the slipway's head (straddling the lip), afloat a little way down the ramp
      const fr = (t.front == null ? 90 : t.front) * Math.PI / 180, ux = Math.cos(fr), uy = Math.sin(fr), Lc = T.L * _gseaH() / W.cellW;
      const rest = { x: t.x + ux * 0.04, y: t.y + uy * 0.04, h: t.front == null ? 90 : t.front };
      const dock = { x: t.x + ux * (Lc * 0.5 + 0.9), y: t.y + uy * (Lc * 0.5 + 0.9), h: rest.h };
      const ashore = { x: t.x - ux * (Lc * 0.5 + 0.35) - uy * 0.9 * 0, y: t.y - uy * (Lc * 0.5 + 0.35) };
      out[type] = { type, key, t, rest, dock, ashore, front: rest.h };
    } else {   // a canoe landing: she lies along the end of its stage, afloat; out over the water is the thing's front
      const f0 = t.front == null ? 90 : t.front, fr = f0 * Math.PI / 180, ux = Math.cos(fr), uy = Math.sin(fr), h = _gseaWr(f0 + 90), rest = { x: t.x + ux * 2.1, y: t.y + uy * 2.1, h };
      out[type] = { type, key, t, rest, dock: { x: rest.x + ux, y: rest.y + uy, h }, ashore: { x: t.x - ux * 0.75, y: t.y - uy * 0.75 }, front: f0 };
    }
  }
  return (_gsea.homes = out);
}
/** Is the boat of a home out on the water (anyone's, on this screen)? */
function gardenSeaBoatOut(type) {
  const h = gardenSeaHomes()[type]; if (!h) return false;
  const B = _gsea.boats.get(h.key); return !!B && !B.dropAt && !B.moored;
}

/* ---------- the water a boat may be on ---------- */
/** A painted sea rock at (x, y)? (H15: the harbour's skerries and the Old Man push their [x, y, rx, ry] in cells.) */
function gardenSeaRockAt(x, y, pad) {
  const R = typeof GardenPaintVale !== 'undefined' && GardenPaintVale && GardenPaintVale.seaRocks; if (!R || !R.length) return false;
  const p = pad || 0;
  for (let i = 0; i < R.length; i++) { const r = R[i], dx = (x - r[0]) / (r[2] + p), dy = (y - r[1]) / (r[3] + p * 0.6); if (dx * dx + dy * dy < 1) return true; }
  return false;
}
/** Why a boat of type T may not have a probe at (x, y): '' when she may. own: the boat itself (other boats are gone round). */
function _gseaIceAt(x, y) { return typeof _GD_ICE !== 'undefined' && _GD_ICE.size > 0 && gardenIceAt(x, y); }
function _gseaWhyNot(T, x, y, own) {
  const W = GARDEN_WORLD; if (!(x > 0.05 && y > 0.05 && x < W.cols - 0.05 && y < W.rows - 0.05)) return 'swell';
  const c = gardenSeaWaterClass(x, y);
  if (!T.water.includes(c)) return c === 'fast' || c === 'white' ? 'fast' : 'shore';
  if (c === 'still' && _gsea6() && gardenMereLevel() && gardenMereBed(x, y) > 0 && !gardenMereWet(x, y)) return 'low';   // (the lake stands lower: its bed is bare here)
  if (_gseaIceAt(x, y)) return 'ice';
  try { if (typeof gardenPropWalk === 'function' && gardenPropWalk(Math.floor(x), Math.floor(y))) return 'shore'; } catch (e) { /* none */ }   // (a pier's deck)
  if (_gseaPlotAt(x, y)) return 'shore';   // (the next stretch of a pier, begun: its piles and rope)
  if (c === 'sea' && gardenSeaOpenEdge(x, y) && !(own && own.look && own.look.stage >= 3 && own.outOk)) return 'swell';
  if (c === 'sea') { let P = null; try { P = gardenWaterFootProbe(x, y, 0.3, 0.13, true, _gsea.probe); } catch (e) { P = null; } if (P && !P.free) return 'shore'; }
  if (gardenSeaRockAt(x, y, 0.2)) return 'rock';
  if (_gseaSolidAt(own, x, y)) return 'shore';   // (a post or pile standing in the water: away from her own home's)
  // the things afloat: the seamarks, the moored boats at their posts (when they are not out), every other boat in play
  const S = _gseaAfloat();
  for (let i = 0; i < S.length; i++) { const o = S[i]; if (o.key && own && o.key === own.key) continue; const dx = (x - o.x) / o.rx, dy = (y - o.y) / o.ry; if (dx * dx + dy * dy < 1) return 'boat'; }
  for (const B of _gsea.boats.values()) { if (B === own) continue; const a = B.h * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), dx = x - B.x, dy = y - B.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, hl = B.T.L * _gseaH() / W.cellW / 2 + 0.15, hb = B.T.B * _gseaH() / W.cellW / 2 + 0.12; if ((u / hl) ** 2 + (v / hb) ** 2 < 1) return 'boat'; }
  return '';
}
/** The marked-out site of the next stretch of a pier not built yet (its piles driven, a rope along their heads): the walked statics
 *  the game draws as such a plot (94-garden-native-world.js: a work not owned whose own first step is; none on a visit). Cached 2 s. */
function _gseaPlots() {
  const now = _gseaNow(); if (_gsea.plots && now - (_gsea.plotsAt || 0) < 2000) return _gsea.plots;
  _gsea.plotsAt = now; const out = [];
  try {
    if (!(typeof _gdv !== 'undefined' && _gdv && _gdv.on) && typeof gardenWorkOwned === 'function') for (const s of gardenIslandData().static || []) {
      if (!s.walk || !s.needs || gardenWorkOwned(s.needs)) continue;
      const def = typeof gardenGearDef === 'function' ? gardenGearDef(s.needs) : null; if (def && def.needs && !gardenWorkOwned(def.needs)) continue;
      out.push([s.x, s.y, s.x + s.w, s.y + s.h]);
    }
  } catch (e) { /* none */ }
  return (_gsea.plots = out);
}
function _gseaPlotAt(x, y) { const P = _gseaPlots(); for (let i = 0; i < P.length; i++) { const p = P[i]; if (x >= p[0] && x < p[2] && y >= p[1] && y < p[3]) return true; } return false; }
/** A solid thing (a pile, a post, a wreck) standing in the water at (x, y), the walking world's own boxes; within a stride or two of
 *  her home's rest (its post, her cradle) she is let be. */
function _gseaSolidAt(own, x, y) {
  if (typeof _gwSolidHit !== 'function') return false;
  if (own && own.type === 'canoe' && own.home) { const t = own.home.t, f = (own.home.front || 0) * Math.PI / 180, dx = x - t.x, dy = y - t.y, u = dx * Math.cos(f) + dy * Math.sin(f), v = -dx * Math.sin(f) + dy * Math.cos(f); if (u < 1.3 && Math.abs(v) < 0.8) return true; }   // (her own landing's stage)
  const r = own && own.home && own.home.rest; if (r && Math.hypot(x - r.x, y - r.y) < 1.8) return false;
  try { return _gwSolidHit(x, y, 0.06, 0.06); } catch (e) { return false; }
}
/** The things that stand in the water a boat goes round (cached for two seconds): seamarks, moored boats not out. */
function _gseaAfloat() {
  const now = _gseaNow(); if (_gsea.afloat && now - _gsea.afloatAt < 2000) return _gsea.afloat;
  _gsea.afloatAt = now; const out = [];
  try { for (const t of gardenAffordThings()) { if (t.kind === 'seamark') out.push({ x: t.x, y: t.y - 0.1, rx: 0.95, ry: 0.6 }); } } catch (e) { /* none */ }
  if (typeof gardenSeaAfloatExtra === 'function') { try { gardenSeaAfloatExtra(out); } catch (e) { /* none */ } }   // (step 2: the Mist Holm's jetty, out in the fog: 94-garden-zz-9sea-5isles.js)
  const H = gardenSeaHomes();
  for (const h of Object.values(H)) if (h.type === 'rowing' && !_gsea.boats.has(h.key)) out.push({ key: h.key, x: h.rest.x, y: h.rest.y, rx: 1.05, ry: 0.42 });
  return (_gsea.afloat = out);
}
/** Do all three probes of a boat at (x, y) heading h fit? Returns '' or the first reason. */
function _gseaFits(B, x, y, h) {
  const T = B.T, W = GARDEN_WORLD, a = h * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), hl = T.L * _gseaH() / W.cellW * 0.42;
  for (const k of [1, 0, -1]) { const why = _gseaWhyNot(T, x + ca * hl * k, y + sa * hl * k, B); if (why) return why; }
  // her sides against a pier's deck (the keel's probes let her topsides lie over its edge)
  if (typeof gardenPropWalk === 'function') { const hb = T.B * _gseaH() / W.cellW * 0.5 + 0.1; for (const s of [1, -1]) { const px = x - sa * hb * s, py = y + ca * hb * s; try { if (gardenPropWalk(Math.floor(px), Math.floor(py)) || _gseaPlotAt(px, py)) return 'shore'; } catch (e) { /* none */ } } }
  return '';
}

/* ---------- a boat in play ---------- */
/** { key, type, T, home, x, y, h, v, w, look, mine (you steer her), crew Map(slot -> seat), helm (slot), target, auto, anchored, sail } */
function _gseaBoatNew(type, home, look, o) {
  const T = GARDEN_BOATS[type], r = (o && o.at) || home.rest;
  const B = { key: (o && o.key) || home.key, type, T, home, x: r.x, y: r.y, h: r.h, v: 0, w: 0, look: Object.assign({ stage: 1, hull: 0, sail: 0, motif: 0, flag: 0, name: '' }, look || {}), mine: !!(o && o.mine), crew: new Map(), helm: o && o.helm != null ? o.helm : _gseaSlot(),
    target: null, then: null, auto: null, anchored: false, sail: type === 'dinghy' && !!(look && look.stage >= 2) && !gardenSeaWind().fog, tack: 0, tackT: 0, tackFrom: null, trimUntil: 0, trimK: 0, gustSeen: 0, bob: Math.random() * 6.28, row: 0, rowDip: false, spr: null, boom: 0, boomSide: 1, moving: false, at: _gseaNow() };
  _gsea.boats.set(B.key, B); _gsea.afloat = null;
  return B;
}
function _gseaBoatDrop(B) {
  if (!B) return;
  if (B.spr) { for (const S of [B.spr.back, B.spr.front]) { try { S.remove(); } catch (e) { /* gone */ } } B.spr = null; }
  _gsea.boats.delete(B.key); _gsea.afloat = null;
}
/** The look of your boat of a type: the rowing boat's own colours, your little boat's paint. */
function _gseaLookFor(type) {
  if (type === 'rowing') return { stage: 1, hull: -1, sail: 0, motif: 1, flag: 0, name: '' };
  if (typeof _gseaSlipState === 'function') { const S = _gseaSlipState(); if (S.visit && S.look) return Object.assign({}, S.look); }   // (on a visit: your friend's little boat, in their paint)
  return gardenSeaLook();
}
/** A seat's point on the water (cells), into out. */
function _gseaSeatPoint(B, i, out) {
  const s = B.T.seats[Math.max(0, Math.min(B.T.seats.length - 1, i))], u = s.at * B.T.L * _gseaH() / GARDEN_WORLD.cellW, a = B.h * Math.PI / 180;
  out.x = B.x + Math.cos(a) * u; out.y = B.y + Math.sin(a) * u; return out;
}
/** The way a heading in the water's plane is seen on the screen (degrees, 0 east, 90 down). */
function _gseaScreenDeg(h) { const a = h * Math.PI / 180; return Math.atan2(Math.sin(a) * GARDEN_WORLD.cellH, Math.cos(a) * GARDEN_WORLD.cellW) * 180 / Math.PI; }
/** Is the sail drawing (the little boat with her mast stepped and the sail up, and wind to sail by)? */
function _gseaSailing(B) { return B.type === 'dinghy' && B.look.stage >= 2 && B.sail && !B.anchored; }

/* ---------- boarding and leaving ---------- */
/** Into your own boat of this type, at its home. Returns true when you are on your way in. */
function gardenSeaBoard(type) {
  if (typeof _gw === 'undefined' || !_gw.on || _gsea.me || _gsea.anim) return false;
  const T = GARDEN_BOATS[type], home = gardenSeaHomes()[type]; if (!T || !home) return false;
  if (type === 'rowing' && typeof gardenHas === 'function' && gardenHas('gear:rowing-boat') < 1 && !_gseaVisitBoatsOk()) return false;
  if (type === 'dinghy' && typeof _gseaSlipState === 'function') { const S = _gseaSlipState(); if (S.stage < 1 || (S.visit && !S.live)) return false; }
  const other = _gsea.boats.get(home.key);
  if (other && !other.mine) { _gseaSay('out', 'Someone has her out on the water already.', 4200, 2000); return true; }
  if (_gseaIceAt(home.rest.x, home.rest.y)) { _gseaSay('ice', 'She is frozen in until the thaw. Something has been walking round her.', 5200, 3000); return true; }
  if (typeof gardenHeightReset === 'function' && (typeof gardenHeightSwimming === 'function' && gardenHeightSwimming())) return false;
  try { if (typeof gartActStop === 'function') gartActStop(true); if (typeof _ga !== 'undefined' && _ga.carry && typeof gartActSetDown === 'function') gartActSetDown(); } catch (e) { /* fine */ }
  const look = _gseaLookFor(type);
  const B = _gseaBoatNew(type, home, look, { mine: true });
  B.crew.set(_gseaSlot(), 0); B.helm = _gseaSlot();
  _gsea.me = { boat: B, seat: 0 };
  _gw.boat = true; _gw.path = []; _gw.then = null; _gw.reach = null; _gw.spd = 0; _gw.moving = false;
  const from = { x: _gw.px, y: _gw.py }, seat = _gseaSeatPoint(B, 0, { x: 0, y: 0 });
  if (type === 'dinghy') { const d = home.dock; _gsea.anim = { kind: 'launch', t0: _gseaNow(), ms: _gseaMotion() ? 1700 : 200, from, seat, a: { x: B.x, y: B.y }, b: { x: d.x, y: d.y } }; }
  else _gsea.anim = { kind: 'in', t0: _gseaNow(), ms: _gseaMotion() ? (type === 'canoe' ? 1500 : 650) : 150, from, seat, push: type === 'canoe' ? { a: { x: B.x, y: B.y }, b: { x: home.dock.x, y: home.dock.y } } : null };   // (a canoe is pushed off sideways, clear of the stage she must turn beside)
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); } catch (e) { /* the look waits */ }
  try { gardenSfx('splash'); } catch (e) { /* quiet */ }
  _gseaFirst(type === 'dinghy' ? 'launch' : 'row');
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gseaHud(true);
  if (type === 'dinghy' && look.stage >= 2 && !B.sail) _gseaSay('fog', gardenSeaWindWords(), 5200, 4000);   // (becalmed in the fog: she is rowed)
  if (!gpGet('sea.hint.' + type, 0)) { try { _gdG().seen['pl.sea.hint.' + type] = 1; _gseaSaveQuiet(); } catch (e) { /* fine */ } _gseaSay('hint', type === 'dinghy' && look.stage >= 2 ? 'Steer with the arrows or A and D. Click the water to sail there. Watch the pennant: it shows the wind.' : 'Row with the arrows: left and right turn, up pulls, down backs water. Or click the water to row there.', 7000, 0); }
  return true;
}
/** Saved without drawing the garden again (nothing on the stage changes: a journal line, a hint seen; a full repaint at the push-off
 *  was a long task of 130 ms). */
function _gseaSaveQuiet() { if (typeof _gdSaveQuiet === 'function') _gdSaveQuiet(); else _gdSave(); }
/** A move's first time, in your journal (as gartActRun's own first-time line, saved quietly). */
function _gseaFirst(id) {
  try { const row = GARDEN_ACTS[id], line = row && row.first; if (!line) return; const g = _gdG(); if (!g.disc || g.disc['act.' + id]) return; g.disc['act.' + id] = _gdToday(); _gseaSaveQuiet(); gardenToast('New in your journal: ' + line); } catch (e) { /* not ready */ }
}
/** Can a visitor take out the host's rowing boat? Only on a live visit (friends are trusted), when the host owns one. */
function _gseaVisitBoatsOk() {
  try { if (!(typeof gardenVisitOn === 'function' && gardenVisitOn()) || !(typeof _glvLive === 'function' && _glvLive())) return false; const s = typeof _glv !== 'undefined' && _glv.snap; return !!(s && Array.isArray(s.wk) && s.wk.includes('rowing-boat')); } catch (e) { return false; }
}
/** Bring her in: home by herself if she is far, then on to the bank. Crew: step ashore when she is by the bank. */
function gardenSeaLeave() {
  const M = _gsea.me; if (!M || _gsea.anim) return false;
  const B = M.boat;
  if (!B.mine) return _gseaStepAshore();
  const d = B.home.dock, far = Math.hypot(B.x - d.x, B.y - d.y);
  if (far > 1.1) { B.auto = 'home'; B.target = null; B.then = null; B.anchored = false; _gseaSay('home', B.type === 'dinghy' ? 'Taking her home.' : 'Rowing home.', 2600, 3000); _gseaHud(true); return true; }
  _gseaDock(B); return true;
}
/** At her dock: she goes back to rest (the rowing boat to her post, the little boat up the ramp on to her cradle), and everyone in her
 *  steps out on to the bank. */
function _gseaDock(B) {
  const M = _gsea.me; if (!M || M.boat !== B) return;
  B.v = 0; B.w = 0; B.auto = null; B.target = null;
  _gsea.anim = { kind: B.type === 'dinghy' ? 'haul' : 'out', t0: _gseaNow(), ms: _gseaMotion() ? (B.type === 'dinghy' ? 1500 : 700) : 150, a: { x: B.x, y: B.y, h: B.h }, b: B.home.rest };
  try { gardenSfx('splash'); } catch (e) { /* quiet */ }
}
/** Is there a bank to step on to from your seat? (looked at twice a second) */
function _gseaByBank() { const now = _gseaNow(); if (now - (_gsea.bankT || 0) > 500) { _gsea.bankT = now; _gsea.bankOk = !!_gseaShorePoint(_gw.px, _gw.py, 1.6); } return _gsea.bankOk; }
/** Crew stepping off: only by the bank (the nearest open ground within a stride and a half of the seat). */
function _gseaStepAshore() {
  const M = _gsea.me; if (!M) return false;
  const p = _gseaShorePoint(_gw.px, _gw.py, 1.6);
  if (!p) {   // (out on the water: over the side for a swim, as you can climb in from one)
    const w = typeof gardenHeightOverboard === 'function' ? gardenHeightOverboard(_gw.px, _gw.py) : null;
    if (!w) { _gseaSay('ashore', 'Wait till she is by the bank to step off.', 3600, 2500); return false; }
    _gsea.anim = { kind: 'ashore', swim: true, t0: _gseaNow(), ms: _gseaMotion() ? 620 : 120, from: { x: _gw.px, y: _gw.py }, to: w }; return true;
  }
  _gsea.anim = { kind: 'ashore', t0: _gseaNow(), ms: _gseaMotion() ? 520 : 120, from: { x: _gw.px, y: _gw.py }, to: p };
  return true;
}
/** The nearest point on land a figure can stand on, within R cells (walked from the boat's seat), or null. */
function _gseaShorePoint(x, y, R) {
  let best = null, bd = R;
  const free = _gsea.free0 || ((qx, qy) => !gardenWaterContainsPoint(qx, qy) && (!_gsea6() || _gwFree(qx, qy)));
  for (let r = 0.3; r <= R; r += 0.2) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, qx = x + Math.cos(a) * r, qy = y + Math.sin(a) * r * 0.8; if (gardenWaterContainsPoint(qx, qy) || gardenSeaWaterClass(qx, qy)) continue; let ok = false; try { ok = free(qx, qy); } catch (e) { ok = false; } if (ok && r < bd) { bd = r; best = { x: qx, y: qy }; } }
  return best;
}
/** Off the boat at once (the garden closed, a reset): standing where she is kept. */
function _gseaToShore(B) {
  const M = _gsea.me, wasMine = !!(B && B.mine); _gsea.me = null; _gsea.anim = null;
  if (B && B.mine) { B.mine = false; B.helm = null; B.crew.clear(); B.v = 0; B.w = 0; B.dropAt = _gseaNow() + 1200; } else if (B && M) B.crew.delete(_gseaSlot());   // (yours stays a moment at rest while her home's own picture comes back)
  if (typeof _gw !== 'undefined') { _gw.boat = false; const h = B && B.home; const p = wasMine && h ? h.ashore : _gseaShorePoint(_gw.px, _gw.py, 3) || (h && h.ashore); if (p) { _gw.px = p.x; _gw.py = p.y; } _gw.path = []; _gw.then = null; if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; } }
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); } catch (e) { /* the look waits */ }
  _gseaPoseReset();
  _gseaHud(true);
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  if (typeof gardenLiveWalked === 'function') try { _gsea.sending = true; gardenLiveWalked({ x: _gw.px, y: _gw.py }); } catch (e) { /* alone */ } finally { _gsea.sending = false; }
}
/** The boarding, launching, docking and stepping-ashore moves, a step at a time. */
function _gseaAnimStep() {
  const A = _gsea.anim, M = _gsea.me; if (!A) return;
  const k = Math.min(1, (_gseaNow() - A.t0) / A.ms), q = k * k * (3 - 2 * k);
  if (A.kind === 'in') {   // a step down into her at her post
    const B = M && M.boat; if (!B) { _gsea.anim = null; return; }
    _gseaSeatPoint(B, 0, A.seat);
    const P = A.push, k1 = P ? Math.min(1, k / 0.45) : k, q1 = k1 * k1 * (3 - 2 * k1);
    if (P && k > 0.45) { const s = (k - 0.45) / 0.55, e = s * s * (3 - 2 * s); B.x = P.a.x + (P.b.x - P.a.x) * e; B.y = P.a.y + (P.b.y - P.a.y) * e; }
    _gw.px = A.from.x + (A.seat.x - A.from.x) * q1; _gw.py = A.from.y + (A.seat.y - A.from.y) * q1;
    if (k >= 1) _gsea.anim = null;
  } else if (A.kind === 'launch') {   // a shove, and she slides down the ramp into the water with you at the helm
    const B = M && M.boat; if (!B) { _gsea.anim = null; return; }
    const s = Math.max(0, (k - 0.22) / 0.78), e = s * s * (3 - 2 * s);
    B.x = A.a.x + (A.b.x - A.a.x) * e; B.y = A.a.y + (A.b.y - A.a.y) * e; B.v = s > 0 && s < 1 ? 0.8 : 0;
    if (k < 0.22) { const p = _gseaSeatPoint(B, 0, A.seat), kk = k / 0.22; _gw.px = A.from.x + (p.x - A.from.x) * kk; _gw.py = A.from.y + (p.y - A.from.y) * kk; }
    else { const p = _gseaSeatPoint(B, M.seat, A.seat); _gw.px = p.x; _gw.py = p.y; }
    if (s > 0.15 && !A.splash) { A.splash = true; try { gardenSfx('splash'); const W = GARDEN_WORLD, wt = GardenNative.water(); if (wt && wt.effect) wt.effect('cast', B.x * W.cellW, W.sky + B.y * W.cellH, { scale: 0.9 }); } catch (e) { /* quiet */ } }
    if (k >= 1) { _gsea.anim = null; B.v = 0.25; }
  } else if (A.kind === 'out' || A.kind === 'haul') {   // back to rest: then everyone steps out on to the bank
    const B = M && M.boat; if (!B) { _gsea.anim = null; return; }
    const r = A.b, dh = _gseaWr(r.h - A.a.h);
    B.x = A.a.x + (r.x - A.a.x) * q; B.y = A.a.y + (r.y - A.a.y) * q; B.h = _gseaWr(A.a.h + dh * q);
    const p = _gseaSeatPoint(B, M.seat, _gsea.pt);
    if (k < 0.7) { _gw.px = p.x; _gw.py = p.y; }
    else { const kk = (k - 0.7) / 0.3, to = B.home.ashore; _gw.px = p.x + (to.x - p.x) * kk; _gw.py = p.y + (to.y - p.y) * kk; }
    if (k >= 1) { _gsea.anim = null; _gseaToShore(B); }
  } else if (A.kind === 'ashore') {
    _gw.px = A.from.x + (A.to.x - A.from.x) * q; _gw.py = A.from.y + (A.to.y - A.from.y) * q;
    if (k >= 1) { const B = M && M.boat; _gsea.anim = null; _gseaToShore(B); if (typeof _gw !== 'undefined') { const bank = { x: _gw.px, y: _gw.py }; _gw.px = A.to.x; _gw.py = A.to.y; if (A.swim) gardenHeightSwimHere(bank); } }
  }
  if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; }
}

/* ---------- the way there: round a pier's end, a point, a moored boat (a half-cell grid searched once for each order) ---------- */
const GSEA_ROUTE = Object.freeze({ step: 0.5, ring: 0.6, pad: 7, max: 9000, reach: 0.95, stuckMs: 1000, backS: 1.2 });
/** Room for her here (her beam round her middle): the water classes, a pier's deck, the swell band, rocks, the things afloat. Quick: not
 *  the shore's own foot probe (the controller's probes still have the last word). near: her own two ends of the way, the middle alone. */
function _gseaRoomAt(B, x, y, near) {
  const T = B.T, W = GARDEN_WORLD, out = B.look && B.look.stage >= 3 && B.outOk;
  const ok = (qx, qy) => {
    if (!(qx > 0.05 && qy > 0.05 && qx < W.cols - 0.05 && qy < W.rows - 0.05)) return false;
    const c = gardenSeaWaterClass(qx, qy); if (!T.water.includes(c)) return false;
    try { if (typeof gardenPropWalk === 'function' && gardenPropWalk(Math.floor(qx), Math.floor(qy))) return false; } catch (e) { /* none */ }
    if (_gseaPlotAt(qx, qy)) return false;
    if (c === 'sea' && !out && gardenSeaOpenEdge(qx, qy)) return false;
    return !gardenSeaRockAt(qx, qy, 0.25) && !_gseaSolidAt(B, qx, qy);
  };
  if (!ok(x, y)) return false;
  if (!near) { const r = GSEA_ROUTE.ring; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; if (!ok(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } }
  const S = _gseaAfloat(); for (let i = 0; i < S.length; i++) { const o = S[i]; if (o.key && o.key === B.key) continue; const dx = (x - o.x) / (o.rx + (near ? 0.2 : 0.55)), dy = (y - o.y) / (o.ry + (near ? 0.15 : 0.5)); if (dx * dx + dy * dy < 1) return false; }
  return true;
}
/** Her way to `to`: waypoints (cells), the last one `to` itself; null when there is none in reach (she then heads straight for it). */
function _gseaRoute(B, to) {
  const R = GSEA_ROUTE, st = R.step, inv = 1 / st, W = GARDEN_WORLD;
  const sx = Math.round(B.x * inv), sy = Math.round(B.y * inv), gx = Math.round(to.x * inv), gy = Math.round(to.y * inv);
  if (sx === gx && sy === gy) return [{ x: to.x, y: to.y }];
  const pad = R.pad * inv, x0 = Math.max(0, Math.min(sx, gx) - pad), x1 = Math.min(Math.floor(W.cols * inv) - 1, Math.max(sx, gx) + pad), y0 = Math.max(0, Math.min(sy, gy) - pad), y1 = Math.min(Math.floor(W.rows * inv) - 1, Math.max(sy, gy) + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, N = w * h; if (N <= 0 || N > 40000) return null;
  const room = new Int8Array(N), g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
  const key = (ix, iy) => (iy - y0) * w + (ix - x0);
  const free = (ix, iy) => {
    if (ix < x0 || iy < y0 || ix > x1 || iy > y1) return false;
    const k = key(ix, iy); if (room[k]) return room[k] > 0;
    const near = Math.hypot(ix - sx, iy - sy) * st < 1.5 || Math.hypot(ix - gx, iy - gy) * st < 1.5;
    room[k] = (ix === sx && iy === sy) || (ix === gx && iy === gy) || _gseaRoomAt(B, ix * st, iy * st, near) ? 1 : -1; return room[k] > 0;
  };
  // A*, a small binary heap of [f, k]
  const hf = [], hk = [], push = (f, k) => { let i = hf.length; hf.push(f); hk.push(k); while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hk[i] = hk[p]; i = p; } hf[i] = f; hk[i] = k; };
  const pop = () => { const k = hk[0], lf = hf.pop(), lk = hk.pop(); if (hf.length) { let i = 0; const n = hf.length; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i, mf = lf; if (a < n && hf[a] < mf) { m = a; mf = hf[a]; } if (b < n && hf[b] < mf) m = b; if (m === i) break; hf[i] = hf[m]; hk[i] = hk[m]; i = m; } hf[i] = lf; hk[i] = lk; } return k; };
  const hd = (ix, iy) => Math.hypot(ix - gx, iy - gy) * 1.4;   // (a greedy search: a little longer a way, found in far fewer steps; straightened after)
  const k0 = key(sx, sy), kg = key(gx, gy); g[k0] = 0; push(hd(sx, sy), k0);
  let n = 0, found = false;
  while (hf.length && n < R.max) {
    const k = pop(); if (shut[k]) continue; shut[k] = 1; n++;
    if (k === kg) { found = true; break; }
    const ix = x0 + k % w, iy = y0 + ((k / w) | 0);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const jx = ix + dx, jy = iy + dy;
      if (!free(jx, jy) || (dx && dy && (!free(ix + dx, iy) || !free(ix, iy + dy)))) continue;   // (no squeezing between two corners)
      const j = key(jx, jy); if (shut[j]) continue;
      const ng = g[k] + (dx && dy ? 1.4142 : 1); if (ng < g[j]) { g[j] = ng; from[j] = k; push(ng + hd(jx, jy), j); }
    }
  }
  if (!found) return null;
  const path = []; for (let k = kg; k >= 0; k = from[k]) { path.push([x0 + k % w, y0 + ((k / w) | 0)]); if (k === k0) break; }
  path.reverse();
  // straightened: from each corner to the farthest point she can see along clear water
  const los = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2); for (let i = 1; i < m; i++) if (!free(Math.round(a[0] + dx * i / m), Math.round(a[1] + dy * i / m))) return false; return true; };
  const out = []; let i = 0;
  while (i < path.length - 1) { let j = path.length - 1; while (j > i + 1 && !los(path[i], path[j])) j--; out.push({ x: path[j][0] * st, y: path[j][1] * st }); i = j; }
  if (out.length) { out[out.length - 1].x = to.x; out[out.length - 1].y = to.y; } else out.push({ x: to.x, y: to.y });
  return out;
}
/** The point she steers for now on her way to tgt (the route's next corner); a new route for a new order, and again when she is held up. */
function _gseaWay(B, tgt) {
  if (B.routeFor !== tgt) { let r = null; try { r = _gseaRoute(B, tgt); } catch (e) { r = null; } B.route = r; B.routeFor = tgt; B.routeI = 0; B.blockT = 0; }
  const R = B.route; if (!R || !R.length) return tgt;
  while (B.routeI < R.length - 1) {
    const a = R[B.routeI], b = R[B.routeI + 1];
    const da = Math.hypot(a.x - B.x, a.y - B.y), past = (B.x - a.x) * (b.x - a.x) + (B.y - a.y) * (b.y - a.y) > 0;
    if (da < GSEA_ROUTE.reach || (past && da < 2.5)) B.routeI++;   // (reached that corner, or just past it on the way to the next)
    else break;
  }
  return R[B.routeI];
}

/* ---------- the controller: your boat, each step ---------- */
function _gseaStep(dt) {
  const M = _gsea.me; if (!M) return;
  if (_gsea.anim) { _gseaAnimStep(); return; }
  const B = M.boat;
  if (!B.mine) { const p = _gseaSeatPoint(B, M.seat, _gsea.pt); _gw.px = p.x; _gw.py = p.y; return; }   // (crew: the wire moves her)
  const T = B.T, K = _gw.keys, fishing = typeof _gwFishBusy === 'function' && _gwFishBusy();
  const tk = fishing ? 0 : (K.has('right') ? 1 : 0) - (K.has('left') ? 1 : 0), fk = fishing ? 0 : (K.has('up') ? 1 : 0) - (K.has('down') ? 1 : 0);
  if (tk || fk) { B.target = null; B.then = null; B.auto = null; if (fk > 0) B.anchored = false; }
  const sailing = _gseaSailing(B);
  let wind = sailing ? gardenSeaWind() : null, wantW = tk * T.turn, wantV = 0;
  const pull = (T.drive === 'oars' ? T.speed : T.drive === 'paddles' ? 1.75 * (B.crew.size > 1 ? 1 : T.alone + 0.2) : T.oars || 1.2) * _gseaPace(false);   // (two paddles are faster than one)
  const tgtEnd = B.auto === 'home' ? B.home.dock : B.target, tgt = tgtEnd && !fishing ? _gseaWay(B, tgtEnd) : tgtEnd;   // (by her route: round whatever is in the way)
  if (tgt && !fishing) {
    const dx = tgt.x - B.x, dy = tgt.y - B.y, dist = Math.hypot(tgtEnd.x - B.x, tgtEnd.y - B.y), brg = Math.atan2(dy, dx) * 180 / Math.PI;
    const arrive = B.auto === 'home' ? 0.75 : 0.5;
    if (dist < arrive) {
      const then = B.then, home = B.auto === 'home'; B.target = null; B.then = null; B.auto = null; B.tack = 0; B.route = null; B.routeFor = null; B.blockT = 0;
      if (home) { _gseaDock(B); return; }
      if (typeof then === 'function') { try { then(true); } catch (e) { console.error('[garden sea]', e); } }
    } else {
      let want = brg;
      if (sailing) {   // into the wind's eye: she zigzags herself, close-hauled at fifty degrees, a tack every few cells or near a bank
        const off = _gseaWr(brg - wind.from);
        if (Math.abs(off) < 45 && !wind.fog && B.auto === 'home' && _gsea6()) { B.sail = false; B.tack = 0; _gseaSay('rowin', 'The wind is dead against you. Sail down, oars out.', 3600, 30000); _gseaHud(true); }   // (a long beat home on the big water would take minutes: she is rowed in)
        else if (Math.abs(off) < 45 && !wind.fog) {
          if (!B.tack) { B.tack = off >= 0 ? 1 : -1; B.tackFrom = { x: B.x, y: B.y }; const clear = (t) => !_gseaFits(B, B.x + Math.cos((wind.from + t * 50) * Math.PI / 180) * 1.4, B.y + Math.sin((wind.from + t * 50) * Math.PI / 180) * 1.4, wind.from + t * 50); if (!clear(B.tack) && clear(-B.tack)) B.tack = -B.tack;   /* (the first tack the one with water ahead) */ _gseaSay('tack', 'Tacking: into the wind is slow.', 3200, 30000); }
          want = wind.from + B.tack * 50;
          const run = B.tackFrom ? Math.hypot(B.x - B.tackFrom.x, B.y - B.tackFrom.y) : 0, ahead = _gseaFits(B, B.x + Math.cos(want * Math.PI / 180) * 1.4, B.y + Math.sin(want * Math.PI / 180) * 1.4, want);
          if (run > 4.5 + (gardenHash('tack|' + Math.round(B.x) + '|' + Math.round(B.y)) % 3) || (ahead && run > 0.8)) { B.tack = -B.tack; B.tackFrom = { x: B.x, y: B.y }; want = wind.from + B.tack * 50; }
        } else B.tack = 0;
      }
      const err = _gseaWr(want - B.h);
      wantW = Math.max(-T.turn, Math.min(T.turn, err * 2.4));
      if (!sailing) wantV = pull * Math.max(0.12, Math.cos(err * Math.PI / 180)) * Math.max(0.35, Math.min(1, dist / 1.4));
    }
  } else if (!sailing) wantV = fk > 0 ? pull : fk < 0 ? -(T.back || 0.5) : 0;
  if (sailing) {
    const off = Math.abs(_gseaWr(B.h - wind.from)), gust = gardenSeaGust();
    wantV = GARDEN_SEA.sail * _gseaPace(true) * gardenSeaPolar(off) * wind.k * (1 + 0.45 * gust) * _gseaTrimK(B, gust);
    if (fk < 0) wantV *= 0.3;   // (easing the sheet: she slows)
    else if (!tgt && fk <= 0) wantV = 0;   // (nobody sailing her: the sheet eased, she luffs and drifts to a stop)
    if (off < 40 && !tk && !tgt) wantW = (_gseaWr(B.h - wind.from) >= 0 ? 1 : -1) * 26;   // (in irons: she falls off the wind by herself)
    // the boom: sheeted in close-hauled, out on a run, always on the side away from the wind
    const side = _gseaWr(B.h - wind.from) >= 0 ? 1 : -1, boom = Math.max(6, Math.min(80, (off - 32) * 0.58));
    B.boomSide = side; B.boom += (boom - B.boom) * Math.min(1, dt * 2.2);
    if (gust > 0.6 && _gseaNow() - _gsea.gustT > 6000) { _gsea.gustT = _gseaNow(); try { gardenSfx('sailflap'); } catch (e) { /* quiet */ } }
  }
  // held up on her way (pressed a second against a bank, a corner, the near side of a pier: not merely slow, as turning under sail is):
  // she backs off a little, then finds her way again from there
  if (tgt && !fishing) { if ((B.blockT || 0) > GSEA_ROUTE.stuckMs / 1000 && !(B.backT > 0)) { B.backT = GSEA_ROUTE.backS; B.blockT = 0; } }
  else { B.blockT = 0; B.backT = 0; }
  if (B.backT > 0) { B.backT -= dt; wantV = -(T.back || 0.5); wantW = 0; if (B.backT <= 0) B.routeFor = null; }
  if (B.anchored) { wantV = 0; if (wind || (wind = gardenSeaWind())) wantW = Math.max(-10, Math.min(10, _gseaWr(wind.from - B.h) * 0.4)); }   // (at anchor she swings to face the wind)
  if (fishing) { wantV = 0; wantW = 0; }
  const wedged = _gseaFits(B, B.x, B.y, B.h);
  if (wedged) {   // (something came to her, or she was put here: back to where she last fitted, then on)
    if (!B.good) { search: for (let r = 0.15; r <= 1.8; r += 0.15) for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2, qx = B.x + Math.cos(q) * r, qy = B.y + Math.sin(q) * r; if (!_gseaFits(B, qx, qy, B.h)) { B.good = { x: qx, y: qy, h: B.h }; break search; } } }   // (never fitted here at all: the nearest place she does)
    const g = B.good; B.v = 0; B.w = 0;
    if (g) { const dx = g.x - B.x, dy = g.y - B.y, d = Math.hypot(dx, dy), k = d > 0.005 ? Math.min(1, 1.4 * dt / d) : 1; B.x += dx * k; B.y += dy * k; B.h = _gseaWr(B.h + _gseaWr(g.h - B.h) * k); }
    const p0 = _gseaSeatPoint(B, M.seat, _gsea.pt); _gw.px = p0.x; _gw.py = p0.y; return;
  }
  if (!B.good) B.good = { x: B.x, y: B.y, h: B.h }; else { B.good.x = B.x; B.good.y = B.y; B.good.h = B.h; }
  B.w += Math.max(-260 * dt, Math.min(260 * dt, wantW - B.w));
  const acc = sailing ? 0.75 : 1.35; B.v += Math.max(-1.7 * dt, Math.min(acc * dt, wantV - B.v));
  // turning: oars turn her on the spot; a sail needs way on her
  const dh = B.w * dt * (sailing ? Math.min(1, 0.3 + Math.abs(B.v) / 1.1) : 1);
  let blocked = false;
  if (Math.abs(dh) > 1e-4) { if (!_gseaFits(B, B.x, B.y, B.h + dh)) B.h = _gseaWr(B.h + dh); else { B.w = 0; blocked = true; } }
  // moving, in short steps; along a bank she slides, the way the leaf boats do
  let rest = B.v * dt; const n = Math.max(1, Math.ceil(Math.abs(rest) / 0.07)), st = rest / n;
  B.moving = false;
  for (let i = 0; i < n; i++) {
    const a = B.h * Math.PI / 180, nx = B.x + Math.cos(a) * st, ny = B.y + Math.sin(a) * st;
    const why = _gseaFits(B, nx, ny, B.h);
    if (!why) { B.x = nx; B.y = ny; B.moving = true; continue; }
    let slid = false;
    for (const turn of [25, -25, 50, -50]) { const b = (B.h + turn) * Math.PI / 180, sx = B.x + Math.cos(b) * st * 0.7, sy = B.y + Math.sin(b) * st * 0.7; if (tgt && Math.hypot(tgt.x - sx, tgt.y - sy) > Math.hypot(tgt.x - B.x, tgt.y - B.y)) continue;   /* (on her way somewhere she slides along a bank only the way that gets her nearer) */ if (!_gseaFits(B, sx, sy, B.h)) { B.x = sx; B.y = sy; const nh = _gseaWr(B.h + turn * 0.04); if (!_gseaFits(B, sx, sy, nh)) B.h = nh; slid = true; B.moving = true; break; } }
    if (!slid) { B.v *= -0.15; _gseaBump(B, why); blocked = true; break; }
  }
  B.blockT = blocked ? (B.blockT || 0) + dt : Math.max(0, (B.blockT || 0) - dt);
  const p = _gseaSeatPoint(B, M.seat, _gsea.pt); _gw.px = p.x; _gw.py = p.y;
}
/** She has stopped against something: say why, once in a while (rule 15). */
function _gseaBump(B, why) {
  if (why === 'fast') _gseaSay('fast', 'The water is too fast here. It runs on to the weir.', 4200, 9000);
  else if (why === 'ice') _gseaSay('ice', 'Ice from here. It will bear you, but not a boat.', 4200, 9000);
  else if (why === 'low') _gseaSay('low', 'Too shallow. There is a street under her.', 4200, 12000);
  else if (why === 'swell') _gseaSay('swell', B.look.stage >= 3 ? 'The open sea. Sail out at a buoy.' : 'The open sea. Too big a swell for a little boat. She will need a keel, and a sail to get anywhere.', 6000, 20000);
  else if (why === 'rock') _gseaSay('rock', 'Rocks. Go round them.', 2600, 9000);
  else if (_gseaNow() - (_gsea.bumpT || 0) > 900) { _gsea.bumpT = _gseaNow(); try { gardenSfx('plop'); } catch (e) { /* quiet */ } }
}
/** How the trim helps the sail now: alone a steady 0.85; with a friend on the sheet, more for a while after a good trim on a gust. */
function _gseaTrimK(B, gust) {
  const now = _gseaNow();
  if (now < B.trimUntil) return GARDEN_SEA.trimGood;
  return GARDEN_SEA.trimAlone;
}
/** A trim at this moment: good if a gust began within the trim window. Returns whether it was good. */
function gardenSeaTrimNow(B) {
  B = B || (_gsea.me && _gsea.me.boat); if (!B) return false;
  const w = gardenSeaWind(), local = w.local + (_gseaNow() - (_gseaWind.at || _gseaNow()));
  let good = false; for (let t = 0; t <= GARDEN_SEA.trimWindow; t += 100) if (gardenSeaGustAt(local - t) > 0 && gardenSeaGustAt(local - t - 100) === 0) { good = true; break; }
  if (!good && gardenSeaGustAt(local) > 0.3) good = true;
  if (good) { B.trimUntil = _gseaNow() + GARDEN_SEA.trimMs; try { gardenSfx('sailflap'); } catch (e) { /* quiet */ } }
  return good;
}

/* ---------- the hull, painted: per look and heading, two layers ---------- */
function _gseaShape(t) { return t >= 0.1 ? Math.pow(Math.max(0, 1 - ((t - 0.1) / 0.9) * ((t - 0.1) / 0.9)), 0.62) : 1 - 0.28 * Math.pow((0.1 - t) / 1.1, 1.6); }
/** Points [x, y] (world px round her middle at the waterline) of a ring round the hull: kl, kb its length and beam as a share of hers, z its height. */
function _gseaRing(T, a, kl, kb, z, n) {
  const H = _gseaH(), L = T.L * H, Bm = T.B * (T.type === 'canoe' ? 1 : 1) * H, SQ = _gseaSQ(), fx = Math.cos(a), fy = Math.sin(a), lx = fy, ly = -fx, out = [];
  const P = (u, v) => out.push([u * fx + v * lx, (u * fy + v * ly) * SQ - z]);
  for (let i = 0; i <= n; i++) { const t = -1 + 2 * i / n; P(t * L / 2 * kl, -_gseaShape(t) * Bm / 2 * kb); }
  for (let i = n - 1; i >= 1; i--) { const t = -1 + 2 * i / n; P(t * L / 2 * kl, _gseaShape(t) * Bm / 2 * kb); }
  return out;
}
/** A point of the hull's plane (u along her, + to the bow; v across, + to port) at height z, in world px round her middle. */
function _gseaP(T, a, u, v, z) { const SQ = _gseaSQ(), fx = Math.cos(a), fy = Math.sin(a); return [u * fx + v * fy, (u * fy - v * fx) * SQ - z]; }
/** The lower and upper chains of the convex hull of points (monotone chain), each from left to right. */
function _gseaChains(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) >= 0) lo.pop(); lo.push(q); }   // (screen y grows downwards: the lower chain turns the other way)
  for (const q of p) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return { lower: lo, upper: up };
}
const _gseaD = (pts, close) => { let s = ''; for (let i = 0; i < pts.length; i++) s += (i ? 'L' : 'M') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1); return s + (close ? 'Z' : ''); };
/** y on a chain (sorted by x) at x. */
function _gseaChainY(ch, x) { if (x <= ch[0][0]) return ch[0][1]; for (let i = 1; i < ch.length; i++) if (x <= ch[i][0]) { const a = ch[i - 1], b = ch[i], t = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * t; } return ch[ch.length - 1][1]; }
/** The colours of a look (the rowing boat: her own teal and white strake). */
function _gseaColours(type, look) {
  if (type === 'rowing' || look.hull < 0) return { c: '#3e6e74', dk: '#1e3438', lt: '#5e8e94', strake: '#f2ece0', inside: '#c49a66', floor: '#d6b07c', rim: '#c8a070' };
  const L = GARDEN_BOAT_LOOKS.hull[look.hull] || GARDEN_BOAT_LOOKS.hull[0];
  return { c: L.c, dk: L.dk, lt: L.lt, strake: look.motif === 1 ? '#f4f0e6' : '', inside: '#c09060', floor: '#d8b482', rim: '#c8a070' };
}
/** Paint one layer of a hull at heading a (radians) with the brush B. layer 'back': the water round her, the hull, inside, the far
 *  gunwale; 'front': the near topsides and gunwale (in front of whoever sits in her). */
function _gseaPaintHull(B, T, look, a, layer) {
  const H = _gseaH(), fb = T.fb * H, C = _gseaColours(T.type, look), L = T.L * H, Bm = T.B * H;
  const G = _gseaRing(T, a, 1, 1, fb, 16), Wl = _gseaRing(T, a, 0.93, 0.84, 0, 16), gC = _gseaChains(G), sC = _gseaChains(G.concat(Wl));
  const cres = gC.lower.concat(sC.lower.slice().reverse());
  if (layer === 'back') {
    // the water round her: a dark contact, a lift of foam along her waterline
    const Wc = _gseaRing(T, a, 1.04, 1.12, -1.2, 14);
    B.f(_gseaD(Wc, true), 'rgba(12,34,48,.26)');
    B.s(_gseaD(_gseaChains(Wl).lower), '#eef8fa', 1.3, 0.5).s(_gseaD(_gseaChains(_gseaRing(T, a, 1.06, 1.2, -1.6, 14)).lower), '#ffffff', 0.7, 0.3);
    // the hull below the gunwale, then the inside: dark planking, the bottom boards lit, the thwarts
    const top = Math.min(...G.map(p => p[1])), bot = Math.max(...Wl.map(p => p[1]));
    B.f(_gseaD(sC.lower.concat(sC.upper.slice().reverse()), true), B.lin(0, top, 0, bot, [[0, C.lt], [0.45, C.c], [1, C.dk]]));
    B.f(_gseaD(G, true), C.inside);
    const F = _gseaRing(T, a, 0.82, 0.66, fb * 0.3, 14);
    B.f(_gseaD(F, true), C.floor);
    for (const v of [-0.22, 0, 0.22]) { const p0 = _gseaP(T, a, -L * 0.36, v * Bm, fb * 0.31), p1 = _gseaP(T, a, L * 0.36, v * Bm, fb * 0.31); B.s(`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`, '#a88056', 0.6, 0.7); }
    // shade under the far gunwale: the inside of the far topsides
    const far = gC.upper, farIn = far.map(p => [p[0] * 0.86, p[1] + fb * 0.55]);
    B.f(_gseaD(far.concat(farIn.slice().reverse()), true), 'rgba(60,36,18,.35)');
    // thwarts across her (the seats), and the stern sheets
    for (const s of T.seats) { const u = s.at * L, w = _gseaShape(s.at * 2) * Bm / 2 * 0.94, q = [_gseaP(T, a, u - H * 0.07, -w, fb * 0.62), _gseaP(T, a, u + H * 0.07, -w, fb * 0.62), _gseaP(T, a, u + H * 0.07, w, fb * 0.62), _gseaP(T, a, u - H * 0.07, w, fb * 0.62)]; B.f(_gseaD(q, true), '#c89a64').s(_gseaD([q[0], q[1]]), '#e8c890', 0.7, 0.9).s(_gseaD([q[3], q[2]]), '#8a6236', 0.6, 0.6); }
    if (T.type === 'dinghy') { const t0 = _gseaP(T, a, -L * 0.5, 0, fb * 1.05), t1 = _gseaP(T, a, -L * 0.2, 0, fb * 1.25); B.s(`M${t0[0].toFixed(1)} ${t0[1].toFixed(1)}L${t1[0].toFixed(1)} ${t1[1].toFixed(1)}`, '#6a4426', 2.2).s(`M${t0[0].toFixed(1)} ${(t0[1] - 0.6).toFixed(1)}L${t1[0].toFixed(1)} ${(t1[1] - 0.6).toFixed(1)}`, '#b08454', 0.7, 0.8); }   // the tiller, from the rudder head forward
    // the far gunwale
    B.s(_gseaD(far), '#7a5430', 2.2).s(_gseaD(far.map(p => [p[0], p[1] - 0.7])), '#d8b07e', 0.8, 0.8);
  } else {
    // the near topsides: painted planks lapped one over the next (clinker), a lit sheer strake, a dark band at the waterline
    const top = Math.min(...gC.lower.map(p => p[1])), bot = Math.max(...sC.lower.map(p => p[1]));
    B.f(_gseaD(cres, true), B.lin(0, top, 0, bot, [[0, C.lt], [0.35, C.c], [1, C.dk]]));
    const chain = (q) => gC.lower.map(p => [p[0], p[1] + (_gseaChainY(sC.lower, p[0]) - p[1]) * q]);
    if (C.strake) B.f(_gseaD(gC.lower.concat(chain(0.24).reverse()), true), C.strake, 0.95);
    for (const q of [0.3, 0.55, 0.78]) { const ch = chain(q); B.s(_gseaD(ch), C.dk, 0.8, 0.6).s(_gseaD(ch.map(p => [p[0], p[1] + 0.8])), C.lt, 0.5, 0.35); }
    B.s(_gseaD(sC.lower), '#1a1a16', 1.8, 0.55);
    // the motif on her near bow (the rowing boat has her white strake)
    if (T.type !== 'rowing' && look.motif >= 2) _gseaMotif(B, T, a, look, gC.lower, sC.lower);
    // the near gunwale, varnished, and the stem at her bow
    B.s(_gseaD(gC.lower), C.rim, 2.4).s(_gseaD(gC.lower.map(p => [p[0], p[1] - 0.8])), '#f4dcae', 0.8, 0.9);
    const bowG = _gseaP(T, a, L / 2, 0, fb), bowW = _gseaP(T, a, L / 2 * 0.93, 0, 0);
    if (bowG[1] > gC.lower[0][1] - 40) B.s(`M${bowG[0].toFixed(1)} ${bowG[1].toFixed(1)}L${bowW[0].toFixed(1)} ${bowW[1].toFixed(1)}`, '#3a2a1c', 1.4, 0.8);
  }
}
/** The motif painted on her near bow: a patch of new planks, the sun, a seal, a puffin, a bee or a star. */
function _gseaMotif(B, T, a, look, gLo, sLo) {
  const H = _gseaH(), L = T.L * H, mid = _gseaP(T, a, L * 0.24, 0, 0);
  // the near side's point nearest her bow third: the crescent's middle there
  let best = null, bd = 1e9; for (const p of gLo) { const d = Math.abs(p[0] - mid[0]); if (d < bd) { bd = d; best = p; } }
  if (!best) return;
  const x = best[0], y0 = best[1], y1 = _gseaChainY(sLo, x), h = y1 - y0; if (h < 4) return;
  const y = y0 + h * 0.5, s = Math.min(1, h / 9), fl = GARDEN_BOAT_LOOKS.flag[look.flag] || '#f4f0e6';
  const m = look.motif;
  if (m === 2) B.f(B.rr(x - 9 * s, y - h * 0.32, 18 * s, h * 0.64, 1), '#d8c49a', 0.85).s(`M${x - 9 * s} ${y}h${18 * s}`, '#8a6a44', 0.6, 0.7);
  else if (m === 3) { B.f(B.circ(x, y, 3.4 * s), '#f2c84a'); for (let i = 0; i < 8; i++) { const r = i / 8 * Math.PI * 2; B.s(`M${(x + Math.cos(r) * 4.4 * s).toFixed(1)} ${(y + Math.sin(r) * 4.4 * s).toFixed(1)}l${(Math.cos(r) * 2 * s).toFixed(1)} ${(Math.sin(r) * 2 * s).toFixed(1)}`, '#f2c84a', 0.9); } }
  else if (m === 4) B.f(`M${x - 6 * s} ${y + 1}q${2 * s} ${-4 * s} ${7 * s} ${-3 * s}q${4 * s} ${0.5 * s} ${5 * s} ${2 * s}l${-2 * s} ${2 * s}q${-6 * s} ${1 * s} ${-10 * s} ${-1 * s}z`, '#8e969a').f(B.circ(x + 4.4 * s, y - 2 * s, 0.6), '#1a1a1a');
  else if (m === 5) B.f(B.ell(x, y, 3.2 * s, 4 * s), '#1e1e22').f(B.ell(x + 0.6 * s, y + 0.6 * s, 2 * s, 2.8 * s), '#f4f0e6').f(`M${x + 2.6 * s} ${y - 1.6 * s}l${3 * s} ${0.8 * s}l${-3 * s} ${0.8 * s}z`, '#e8742c');
  else if (m === 6) B.f(B.ell(x, y, 3.4 * s, 2.4 * s), '#f2c040').s(`M${x - 1 * s} ${y - 2.4 * s}v${4.8 * s}M${x + 1.2 * s} ${y - 2.4 * s}v${4.8 * s}`, '#2a2010', 1).f(B.ell(x - 1 * s, y - 3.4 * s, 2 * s, 1.2 * s), '#e8f2f6', 0.8);
  else if (m === 7) { let d = ''; for (let i = 0; i < 10; i++) { const r = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 1.7 : 4; d += (i ? 'L' : 'M') + (x + Math.cos(r) * k * s).toFixed(1) + ' ' + (y + Math.sin(r) * k * s).toFixed(1); } B.f(d + 'Z', fl); }
}
/** The texture of a hull layer at a heading bucket, baked on first need (two a frame at most), kept in a small LRU (about 5 MB). */
function _gseaTex(B, bucket, layer) {
  const S = typeof GardenNative !== 'undefined' && GardenNative.scene && GardenNative.scene(), GP = window.GardenPaintedProps, K = GP && GP.kit; if (!S || !K) return null;
  const L = B.look, lk = B.type === 'rowing' ? 'row' : [L.hull, L.motif, L.flag].join('.'), key = 'gsea|' + B.type + '|' + lk + '|' + bucket + '|' + layer;
  const have = _gsea.tex.get(key); if (have) { have.t = _gseaNow(); _gsea.tex.delete(key); _gsea.tex.set(key, have); return have; }
  if (_gsea.texN >= 2) return null;   // (two new ones a frame at most: the rest next frame)
  const a = bucket / GSEA_BUCKETS * Math.PI * 2, T = B.T, G = _gseaRing(T, a, 1.08, 1.2, T.fb * _gseaH() + 2, 12).concat(_gseaRing(T, a, 1.1, 1.24, -3, 12));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of G) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const box = [Math.floor(x0 - 3), Math.floor(y0 - 3), Math.ceil(x1 + 3), Math.ceil(y1 + 4)];
  let full = null; try { full = K.bake(S, key, box, (Br) => _gseaPaintHull(Br, T, L, a, layer)); } catch (e) { full = null; }
  _gsea.texN++;
  if (!full) return null;
  const rec = { key: full, box, t: _gseaNow() };
  _gsea.tex.set(key, rec);
  // (the least used go, never one on screen now)
  if (_gsea.tex.size > 72) { for (const [k, r] of _gsea.tex) { if (_gsea.tex.size <= 64) break; let used = false; for (const b of _gsea.boats.values()) if (b.spr && (b.spr.texB === r.key || b.spr.texF === r.key)) used = true; if (used) continue; _gsea.tex.delete(k); try { S.textures.remove(r.key); } catch (e) { /* gone */ } } }
  return rec;
}

/* ---------- the boat's sprites: hull layers, oars, mast, sail, pennant ---------- */
const _GSEA_OAR = '<path d="M0 -0.75L0.8 -0.55L0.8 0.55L0 0.75Z" fill="#7a5432"/><path d="M0.02 -0.3L0.8 -0.22" stroke="#b08454" stroke-width="0.4" opacity="0.8"/><path d="M0.76 -2.4Q1.03 -2 1.04 0Q1.03 2 0.76 2.4Z" fill="#a8804e"/><path d="M0.8 -1.6Q0.98 -1.3 0.99 0" stroke="#d8b07e" stroke-width="0.5" fill="none" opacity="0.8"/>';
function _gseaSpriteSvg(front) {
  return `<g class="gsea-bob"><g class="gsea-hull"><image class="gsea-img" href="" x="0" y="0" width="1" height="1"/></g>`
    + `<g class="gsea-oar" opacity="0">${_GSEA_OAR}</g>`
    + `<g class="gsea-rig" opacity="0"><path class="gsea-sail" d="M0 0" fill="#f0e6cc"/><path class="gsea-sailsh" d="M0 0" fill="#000" opacity="0.12"/><path class="gsea-motif" d="M0 0" fill="#d8452a" opacity="0.9"/><path class="gsea-boom" d="M0 0" stroke="#6a4426" stroke-width="1.8" fill="none" stroke-linecap="round"/><path class="gsea-mast" d="M0 0" stroke="#6e4c2c" stroke-width="2.2" fill="none" stroke-linecap="round"/><path class="gsea-mastlit" d="M0 0" stroke="#c8a070" stroke-width="0.7" fill="none" opacity="0.8"/>`
    + (front ? '' : '') + `<g class="gsea-pen"><path d="M0 -1.6L1 0L0 1.6Z" fill="#d8452a"/></g></g></g>`;
}
/** Make a boat's two sprites (behind and in front of her crew). */
function _gseaSprites(B) {
  if (B.spr || typeof gardenWorldAdd !== 'function') return B.spr;
  const mk = (front) => gardenWorldAdd({ id: 'gsea-' + B.key + (front ? '-f' : '-b'), svg: _gseaSpriteSvg(front), x: B.x, y: B.y, z: B.y, lift: 0, still: false });
  B.spr = { back: mk(false), front: mk(true), texB: '', texF: '', bucket: -1, nodes: null, rigSig: '', oarT: '', bobT: '', hullT: '' };
  return B.spr;
}
function _gseaNodes(S) {
  if (!S.node || !S.node.isConnected && !S.node._native) return null;
  let N = S._gseaN; if (N && N.root === S.node) return N;
  const q = (c) => S.node.querySelector(c);
  N = { root: S.node, bob: q('.gsea-bob'), hull: q('.gsea-hull'), img: q('.gsea-img'), oar: q('.gsea-oar'), rig: q('.gsea-rig'), sail: q('.gsea-sail'), sailsh: q('.gsea-sailsh'), motif: q('.gsea-motif'), boom: q('.gsea-boom'), mast: q('.gsea-mast'), mastlit: q('.gsea-mastlit'), pen: q('.gsea-pen'), a: {} };
  S._gseaN = N; return N;
}
const _gseaA = (N, el, k, name, v) => { if (el && N.a[k] !== v) { N.a[k] = v; el.setAttribute(name, v); } };
/** Each frame: the boat's sprites where she is, her hull at her heading, her oars, her rig. */
function _gseaDraw(B, dt) {
  if (window.GardenVale3D && GardenVale3D.on()) { B.z0 = B.y - 0.3; B.z1 = B.y + 0.3; if (B.spr) { for (const S of [B.spr.back, B.spr.front]) { try { S.remove(); } catch (e) { /* gone */ } } B.spr = null; } return; }   // (the 3D world has its own: src/vale3d/81-sea-moves.js)
  const S = _gseaSprites(B); if (!S) return;
  const W = GARDEN_WORLD, H = _gseaH(), T = B.T, SQ = _gseaSQ();
  // the depths: behind everyone aboard, in front of everyone aboard (her seats' rows), raised over her home's picture as she leaves it
  let lo = 1e9, hi = -1e9; const a = B.h * Math.PI / 180;
  for (const s of T.seats) { const dy = Math.sin(a) * s.at * T.L * H / W.cellW; lo = Math.min(lo, dy); hi = Math.max(hi, dy); }
  let lift = 0;
  if (B.home && B.home.t && Math.hypot(B.x - B.home.rest.x, B.y - B.home.rest.y) < (B.type === 'dinghy' ? 2.6 : 1.6)) lift = Math.max(0, B.home.t.y + 0.06 - (B.y + lo - 0.08));   // (over her home's own picture as she leaves it or comes in)
  // (to a twentieth of a cell: the layer is sorted again only when it really moves on the screen)
  const z0 = Math.floor((B.y + lo - 0.08 + lift) * 20) / 20, z1 = Math.ceil((B.y + hi + 0.08 + lift) * 20) / 20;
  B.z0 = z0; B.z1 = z1; B.zLift = lift;
  S.back.x = S.front.x = B.x; S.back.y = S.front.y = B.y; S.back.z = z0; S.front.z = z1;
  // the hull: the nearest of 24 headings, turned the last few degrees
  const deg = ((B.h % 360) + 360) % 360, bucket = Math.round(deg / (360 / GSEA_BUCKETS)) % GSEA_BUCKETS, res = _gseaScreenDeg(B.h) - _gseaScreenDeg(bucket * 360 / GSEA_BUCKETS);
  const NB = _gseaNodes(S.back), NF = _gseaNodes(S.front); if (!NB || !NF) return;
  if (S.bucket !== bucket || !S.texB || !S.texF) {
    const tb = _gseaTex(B, bucket, 'back'), tf = tb && _gseaTex(B, bucket, 'front');
    if (tb && tf) { S.bucket = bucket; S.texB = tb.key; S.texF = tf.key; for (const [N, t] of [[NB, tb], [NF, tf]]) { _gseaA(N, N.img, 'href', 'href', t.key); _gseaA(N, N.img, 'x', 'x', String(t.box[0])); _gseaA(N, N.img, 'y', 'y', String(t.box[1])); _gseaA(N, N.img, 'w', 'width', String(t.box[2] - t.box[0])); _gseaA(N, N.img, 'h', 'height', String(t.box[3] - t.box[1])); } }
  }
  const rr = Math.abs(_gseaWr(res)) < 9 ? _gseaWr(res) : 0, rt = rr ? `rotate(${rr.toFixed(1)})` : '';
  _gseaA(NB, NB.hull, 'rot', 'transform', rt); _gseaA(NF, NF.hull, 'rot', 'transform', rt);
  // a gentle bob on the water, more under way
  B.bob += dt * (_gseaMotion() ? 2.2 : 0);
  const by = _gseaMotion() ? Math.sin(B.bob) * (0.6 + Math.min(0.8, Math.abs(B.v) * 0.3)) : 0, bt = `translate(0 ${by.toFixed(1)})`;
  _gseaA(NB, NB.bob, 'bob', 'transform', bt); _gseaA(NF, NF.bob, 'bob', 'transform', bt);
  _gseaOars(B, NB, NF, dt);
  _gseaRig(B, NB, NF, dt);
}
/** The oars: from their rowlocks out to the water, swept fore and aft as she is rowed (the near one in front of the rower). */
function _gseaOars(B, NB, NF, dt) {
  const T = B.T, rowing = T.drive === 'oars' || (B.type === 'dinghy' && !_gseaSailing(B) && !B.anchored && B.look.stage >= 1);
  const on = rowing && !(B === (_gsea.me && _gsea.me.boat) && _gsea.anim && _gsea.anim.kind !== 'in');
  _gseaA(NB, NB.oar, 'oarOn', 'opacity', on ? '1' : '0'); _gseaA(NF, NF.oar, 'oarOn', 'opacity', on ? '1' : '0');
  if (!on) return;
  const H = _gseaH(), a = B.h * Math.PI / 180, fb = T.fb * H, len = 1.55 * H, lockU = 0.02 * T.L * H - 0.12 * H, half = _gseaShape(0.02 * 2) * T.B * H / 2;
  // a stroke every so far rowed: the drive with the blades in, the recovery with them up
  const sp = Math.abs(B.v), dir = B.v < -0.05 ? -1 : 1;
  if (_gseaMotion()) B.row = (B.row + dt * (sp > 0.08 ? 0.45 + sp * 0.35 : 0.0) * dir + 1) % 1;
  const ph = B.row, drive = ph < 0.55, k = drive ? ph / 0.55 : (ph - 0.55) / 0.45, sweep = sp > 0.08 ? (drive ? 34 - 68 * k : -34 + 68 * k) : 8, lift = sp > 0.08 ? (drive ? 0 : fb * 1.3 * Math.sin(k * Math.PI)) : fb * 0.55;
  if (sp > 0.08 && drive !== B.rowDip) { B.rowDip = drive; if (drive) _gseaDip(B, sweep); }
  const near = Math.cos(a) < 0 ? 1 : -1;   // (her port side, v > 0, faces the camera when she heads west of the north-south line)
  for (const side of [1, -1]) {
    const lock = _gseaP(T, a, lockU, side * half, fb), s = sweep * Math.PI / 180, ou = Math.sin(s) * len, ov = side * Math.cos(s) * len, end = _gseaP(T, a, lockU + ou, side * half + ov, lift);
    const vx = end[0] - lock[0], vy = end[1] - lock[1], l = Math.hypot(vx, vy) || 1, px = -vy / l, py = vx / l;
    const N = side === near ? NF : NB, tf = `matrix(${vx.toFixed(2)} ${vy.toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)} ${lock[0].toFixed(1)} ${lock[1].toFixed(1)})`;
    _gseaA(N, N.oar, 'oarTf', 'transform', tf);
  }
}
/** A blade's dip: a ring on the water there. */
function _gseaDip(B, sweep) {
  try {
    const wt = typeof GardenNative !== 'undefined' && GardenNative.water && GardenNative.water(); if (!wt || !wt.effect || !_gseaMotion()) return;
    const W = GARDEN_WORLD, T = B.T, H = _gseaH(), a = B.h * Math.PI / 180, half = T.B * H / 2;
    for (const side of [1, -1]) { const e = _gseaP(T, a, 0.02 * T.L * H + Math.sin(sweep * Math.PI / 180) * 1.5 * H, side * (half + 1.3 * H), 0); wt.effect('step', B.x * W.cellW + e[0], W.sky + B.y * W.cellH + e[1], { scale: 0.32 }); }
  } catch (e) { /* only water */ }
}
/** The mast, boom, sail and pennant of the little boat (stage 2): drawn again only when they change by a degree or two. */
function _gseaRig(B, NB, NF, dt) {
  const T = B.T, up = B.type === 'dinghy' && B.look.stage >= 2;
  if (!up) { _gseaA(NB, NB.rig, 'rigOn', 'opacity', '0'); _gseaA(NF, NF.rig, 'rigOn', 'opacity', '0'); return; }
  const H = _gseaH(), a = B.h * Math.PI / 180, fb = T.fb * H, mu = T.mastAt * T.L * H, mastH = T.mast * H, boomZ = fb + 0.42 * H, bl = T.boom * H;
  const sailing = _gseaSailing(B), w = gardenSeaWind(), off = Math.abs(_gseaWr(B.h - w.from));
  // a sail down (lowered, at anchor) is furled along the boom; in irons, or eased right off, it shakes
  const side = B.boomSide || 1, bang = sailing ? B.boom : 4, s = bang * Math.PI / 180;
  const M0 = _gseaP(T, a, mu, 0, fb * 0.4), Mb = _gseaP(T, a, mu, 0, boomZ), Mt = _gseaP(T, a, mu, 0, fb + mastH), Be = _gseaP(T, a, mu - Math.cos(s) * bl, side * Math.sin(s) * bl, boomZ);
  { const dxs = Be[0] - Mb[0]; if (Math.abs(dxs) < 16) Be[0] = Mb[0] + (dxs ? Math.sign(dxs) : -side) * 16; }   // (seen nearly edge-on the sail was a sliver: it keeps a little width)
  const front = Be[1] > M0[1] + 1.5, N = front ? NF : NB, O = front ? NB : NF;
  _gseaA(N, N.rig, 'rigOn', 'opacity', '1'); _gseaA(O, O.rig, 'rigOn', 'opacity', '0');
  const luff = sailing && (off < 40 || B.v < 0.12 && off < 60), full = sailing ? 1 : 0;
  const shake = luff && _gseaMotion() ? Math.sin(_gseaNow() / 70) * 3 : 0;
  const sig = [Math.round(B.h * 2), Math.round(bang), side, full, luff ? Math.round(shake) : 0, front ? 1 : 0, B.look.sail, B.look.motif].join(',');
  if (N.a.rigSig !== sig) {
    N.a.rigSig = sig;
    const f = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    _gseaA(N, N.mast, 'mastD', 'd', `M${f(M0)}L${f(Mt)}`); _gseaA(N, N.mastlit, 'mastlitD', 'd', `M${(M0[0] - 0.6).toFixed(1)} ${M0[1].toFixed(1)}L${(Mt[0] - 0.6).toFixed(1)} ${Mt[1].toFixed(1)}`);
    _gseaA(N, N.boom, 'boomD', 'd', `M${f(Mb)}L${f(Be)}`);
    const col = (GARDEN_BOAT_LOOKS.sail[B.look.sail] || GARDEN_BOAT_LOOKS.sail[0]).c;
    _gseaA(N, N.sail, 'sailFill', 'fill', col);
    if (full) {
      // the belly: the sail's middle blown out to leeward
      const bel = _gseaP(T, a, mu - Math.cos(s) * bl * 0.45, side * (Math.sin(s) * bl * 0.45 + (luff ? 0.04 : 0.16) * bl), boomZ + mastH * 0.32);
      const lee = [(Mt[0] + Be[0]) / 2 + (bel[0] - (Mt[0] + Be[0]) / 2) * 1.1 + shake, (Mt[1] + Be[1]) / 2 + (bel[1] - (Mt[1] + Be[1]) / 2) * 1.1];
      _gseaA(N, N.sail, 'sailD', 'd', `M${f(Mt)}L${f(Mb)}L${f(Be)}Q${f(lee)} ${f(Mt)}Z`);
      const sh = [(Mt[0] + Mb[0]) / 2, (Mt[1] + Mb[1]) / 2];
      _gseaA(N, N.sailsh, 'sailshD', 'd', `M${f(Mt)}L${f(sh)}L${f(Be)}Q${f(lee)} ${f(Mt)}Z`);
      // the motif on the sail: a band for a stripe, else a round mark at its middle
      const cx = (Mt[0] + Mb[0] + Be[0]) / 3, cy = (Mt[1] + Mb[1] + Be[1]) / 3, r = Math.max(2, Math.min(7, Math.abs(Be[0] - Mb[0]) * 0.16 + 2));
      const m = B.look.motif, fl = GARDEN_BOAT_LOOKS.flag[B.look.flag] || '#d8452a';
      _gseaA(N, N.motif, 'motifFill', 'fill', m === 1 ? fl : m === 3 ? '#f2c84a' : m === 4 ? '#8e969a' : m === 5 ? '#e8742c' : m === 6 ? '#f2c040' : fl);
      _gseaA(N, N.motif, 'motifD', 'd', m === 0 ? 'M0 0' : m === 1 ? `M${f([Mb[0] + (Mt[0] - Mb[0]) * 0.38, Mb[1] + (Mt[1] - Mb[1]) * 0.38])}L${f([Mb[0] + (Mt[0] - Mb[0]) * 0.5, Mb[1] + (Mt[1] - Mb[1]) * 0.5])}L${f([Be[0] + (Mt[0] - Be[0]) * 0.5, Be[1] + (Mt[1] - Be[1]) * 0.5])}L${f([Be[0] + (Mt[0] - Be[0]) * 0.38, Be[1] + (Mt[1] - Be[1]) * 0.38])}Z` : m === 7 ? (() => { let d = ''; for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(q) * k).toFixed(1) + ' ' + (cy + Math.sin(q) * k).toFixed(1); } return d + 'Z'; })() : `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${(r * 0.9).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${(r * 0.9).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`);
    } else {   // furled: a roll of sail along the boom
      const Bf = _gseaP(T, a, mu - bl * 0.96, side * bl * 0.06, boomZ + 1.6);
      _gseaA(N, N.sail, 'sailD', 'd', `M${f(Mb)}L${f(Bf)}L${(Bf[0]).toFixed(1)} ${(Bf[1] - 3.2).toFixed(1)}L${(Mb[0]).toFixed(1)} ${(Mb[1] - 4.4).toFixed(1)}Z`);
      _gseaA(N, N.sailsh, 'sailshD', 'd', 'M0 0'); _gseaA(N, N.motif, 'motifD', 'd', 'M0 0');
    }
  }
  // the pennant at the masthead streams downwind and flutters
  const to = (w.from + 180) * Math.PI / 180, sx = Math.cos(to), sy = Math.sin(to) * _gseaSQ(), l = Math.hypot(sx, sy) || 1, ang = Math.atan2(sy, sx) * 180 / Math.PI;
  const fl = _gseaMotion() ? 1 + Math.sin(_gseaNow() / 90 + B.bob) * 0.12 : 1, len = 9 + 4 * (w.fog ? 0 : w.k);
  const tf = `translate(${Mt[0].toFixed(1)} ${Mt[1].toFixed(1)}) rotate(${ang.toFixed(0)}) scale(${(len * fl * (0.5 + 0.5 * l)).toFixed(1)} ${(w.fog ? 0.9 : 1.4).toFixed(1)})`;
  _gseaA(N, N.pen, 'penTf', 'transform', tf);
  const pc = GARDEN_BOAT_LOOKS.flag[B.look.flag] || '#d8452a'; const pp = N.pen && N.pen.firstChild; if (pp) _gseaA(N, pp, 'penc', 'fill', pc);
}

/* ---------- the crew, posed seat by seat (yours and friends' figures, any way round) ---------- */
/** Pose a figure's limbs for a seat: seated low in the boat, legs out of sight, the arms at the oars, the tiller, the sheet or at rest. */
function _gseaPoseBody(body, act, ph, B) {
  if (!body || typeof _gmvLimbs !== 'function' || typeof _gmvSet !== 'function') return false;
  const L = _gmvLimbs(body); if (!L.legA) return false;
  for (const pt of [L.legA, L.legB, L.kneeA, L.kneeB, L.armA, L.armB, L.up, L.root]) if (pt && pt.el.getAttribute('transform') !== (pt.tf || null)) pt.tf = null;   // (another writer since: ours goes on again)
  const side = L.side, nat = L.native, q = Math.sin(ph * Math.PI * 2);
  _gmvSet(L.root, 0, null, side ? 19 : 18, nat);
  _gmvSet(L.legA, side ? -86 : 0, side ? 1 : 0.16, 0, nat); _gmvSet(L.legB, side ? -80 : 0, side ? 1 : 0.16, 0, nat);
  _gmvSet(L.kneeA, side ? 92 : 0, side ? null : 1.9, 0, nat); _gmvSet(L.kneeB, side ? 86 : 0, side ? null : 1.9, 0, nat);   // (front on: the thighs come at you, the shins tuck under the thwart)
  if (act === 'row') { _gmvSet(L.up, side ? -8 * q : 0, side ? null : 1 - 0.03 * q, 0, nat); _gmvSet(L.armA, side ? -60 - 30 * q : 30 + 20 * q, side ? null : 0.85, 0, nat); _gmvSet(L.armB, side ? -60 - 30 * q : -30 - 20 * q, side ? null : 0.85, 0, nat); }
  else if (act === 'helm') { _gmvSet(L.up, side ? -3 : 0, null, 0, nat); _gmvSet(L.armA, side ? 34 : 20, side ? 0.9 : 0.9, 0, nat); _gmvSet(L.armB, side ? -36 + 4 * q : -30 + 3 * q, 0.9, 0, nat); }   // (the aft hand on the tiller)
  else if (act === 'trim') { const pull = B && _gseaNow() < (B.trimUntil || 0) - GARDEN_SEA.trimMs + 500 ? 1 : 0; _gmvSet(L.up, side ? 4 - pull * 6 : 0, null, 0, nat); _gmvSet(L.armA, side ? -70 + pull * 30 : 18 - pull * 8, side ? 0.82 : 0.66, 0, nat); _gmvSet(L.armB, side ? -62 + pull * 30 : -24 + pull * 8, side ? 0.82 : 0.66, 0, nat); }   // (the sheet in both hands in front of you)
  else { _gmvSet(L.up, 0, null, 0, nat); _gmvSet(L.armA, side ? -20 : 26, 0.86, 0, nat); _gmvSet(L.armB, side ? -10 : -26, 0.86, 0, nat); }
  return true;
}
function _gseaPoseReset() {
  try { const inner = _gw.node && _gw.node.querySelector('.gd-pl-in'), body = inner && (inner._nativePlayerCurrent ? inner._nativePlayerCurrent.node : inner.firstChild); if (body && typeof _gmvLimbs === 'function') { const L = _gmvLimbs(body); for (const p of [L.legA, L.legB, L.kneeA, L.kneeB, L.armA, L.armB, L.up, L.root]) _gmvSet(p, 0, null, 0, L.native); if (body._gmvOars) { try { if (body._gmvOars.parentNode) body._gmvOars.parentNode.removeChild(body._gmvOars); if (body._gmvOars.destroy) body._gmvOars.destroy(); } catch (e) { /* gone */ } body._gmvOars = null; } } } catch (e) { /* the next drawing is clean */ }
}
/** The act a seat is posed as. */
function _gseaSeatAct(B, i) { const s = B.T.seats[i]; if (!s) return 'sit'; if (s.act === 'row' || (B.type === 'dinghy' && i === 0 && !_gseaSailing(B) && B.look.stage < 2)) return 'row'; if (B.type === 'dinghy' && i === 0 && !_gseaSailing(B)) return 'row'; return s.act; }

/* ---------- the boat's corner: the wind, and what you can do ---------- */
function _gseaHud(force) {
  const box = typeof _gdgBox === 'function' ? _gdgBox() : null; if (!box) return;
  const M = _gsea.me;
  let el = _gsea.hud && _gsea.hud.isConnected && _gsea.hud.parentNode === box ? _gsea.hud : null;
  if (!M) { if (el) el.remove(); if (_gsea.hud && _gsea.hud !== el) _gsea.hud.remove(); _gsea.hud = null; _gsea.hudSig = ''; return; }
  if (!el) {
    el = document.createElement('div'); el.className = 'gsea-hud'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Your boat');
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    el.addEventListener('click', (ev) => { ev.stopPropagation(); const b = ev.target.closest('button[data-a]'); if (b && !b.disabled) _gseaHudDo(b.dataset.a); });
    box.appendChild(el); _gsea.hud = el; _gsea.hudSig = '';
  }
  const B = M.boat, sailing = B.type === 'dinghy' && B.look.stage >= 2, w = sailing ? gardenSeaWind() : null, mine = B.mine, seatAct = _gseaSeatAct(B, M.seat);
  const gust = sailing && !w.fog ? gardenSeaGust() : 0;
  const btns = [];
  if (mine && sailing) btns.push(B.anchored ? ['anchor', 'Up anchor', 'anchor'] : ['sail', B.sail ? 'Lower the sail' : 'Raise the sail', 'ship']);
  if (mine && B.type === 'dinghy') btns.push(B.anchored ? null : ['anchor', 'Drop anchor', 'anchor']);
  if (!mine && seatAct === 'trim') btns.push(['trim', gust > 0 ? 'Trim now!' : 'Trim', 'waves', gust > 0]);
  if (mine && typeof gardenSeaRaceButton === 'function') { const rb = gardenSeaRaceButton(); if (rb) btns.unshift(rb); }
  if (typeof gardenSeaHudExtra === 'function') { try { const ex = gardenSeaHudExtra(B, M); if (ex) for (let i = ex.length - 1; i >= 0; i--) btns.unshift(ex[i]); } catch (e) { /* none */ } }   // (step 2: sail out at a buoy, land at the Mist Holm: 94-garden-zz-9sea-5isles.js)
  btns.push(mine ? ['home', B.auto === 'home' ? 'Going home...' : 'Bring her in', 'house'] : ['ashore', _gseaByBank() ? 'Step ashore' : 'Go for a swim', _gseaByBank() ? 'footprints' : 'waves']);
  const sig = [sailing ? Math.round(w.from / 5) + w.word : '', btns.filter(Boolean).map(b => b.join(':')).join('|'), B.anchored ? 1 : 0].join('/');
  if (!force && sig === _gsea.hudSig) return;
  _gsea.hudSig = sig;
  let html = '';
  if (sailing) {
    const to = w.from + 180, ang = _gseaScreenDeg(to);
    html += `<div class="gsea-wind" title="${esc(gardenSeaWindWords(w))}"><svg viewBox="-12 -12 24 24" width="26" height="26" aria-hidden="true"><circle r="10.5" fill="none" stroke="currentColor" stroke-opacity=".3"/><g transform="rotate(${ang.toFixed(0)})"><path d="M-7 0H5M2 -3.4L6 0L2 3.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg><span>${esc(gardenSeaWindWords(w))}</span></div>`;
  }
  html += '<div class="gsea-btns">' + btns.filter(Boolean).map(b => `<button type="button" class="gsea-b${b[3] ? ' is-hot' : ''}" data-a="${b[0]}">${icon(b[2])}<span>${esc(b[1])}</span></button>`).join('') + '</div>';
  el.innerHTML = html;
}
function _gseaHudDo(a) {
  const M = _gsea.me; if (!M) return;
  const B = M.boat;
  if (a === 'home') { if (B.auto === 'home') { B.auto = null; _gseaHud(true); return; } gardenSeaLeave(); }
  else if (a === 'ashore') gardenSeaLeave();
  else if (a === 'sail') { B.sail = !B.sail; if (!B.sail) B.v *= 0.7; try { gardenSfx('sailflap'); } catch (e) { /* quiet */ } if (B.sail) { const w = gardenSeaWind(); if (w.fog) _gseaSay('fog', gardenSeaWindWords(w), 4200, 6000); else { try { _gaFirst({ id: 'helm', row: GARDEN_ACTS.helm }); } catch (e) { /* fine */ } } } }
  else if (a === 'anchor') { B.anchored = !B.anchored; B.target = null; B.auto = null; try { gardenSfx(B.anchored ? 'plop' : 'step'); } catch (e) { /* quiet */ } if (B.anchored) _gseaSay('anchor', 'At anchor. Click the water to cast a line.', 3600, 20000); }
  else if (a === 'trim') { _gseaCrewTrim(); }
  else if (a === 'race' && typeof gardenSeaRaceStart === 'function') gardenSeaRaceStart();
  else if (typeof gardenSeaHudAct === 'function' && gardenSeaHudAct(a)) return;
  _gseaHud(true);
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(false); } catch (e) { /* alone */ }
}
/** You, on the sheet in a friend's boat: a press (their screen judges it against the same gusts, from your press counter). */
function _gseaCrewTrim() {
  const M = _gsea.me; if (!M) return;
  M.presses = ((M.presses || 0) + 1) % 1296;
  const good = gardenSeaTrimNow(M.boat);
  _gseaFirst('trim');
  if (good) _gseaSay('trimgood', 'A good trim! She leaps.', 2200, 1500);
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
}

/* ---------- each frame: every boat drawn, the crew posed, your figure's facing, the corner ---------- */
function _gseaFrame() {
  const now = _gseaNow(), dt = Math.min(0.1, _gsea.frameT ? (now - _gsea.frameT) / 1000 : 0.016); _gsea.frameT = now; _gsea.texN = 0;
  if (!_gsea.boats.size && !_gsea.me) { if (now - (_gsea.idleAt || 0) > 2000) { _gsea.idleAt = now; try { if (typeof _gslMoored === 'function') _gslMoored(); } catch (e) { /* none moored */ } } return; }   // (nothing afloat: only a look, now and then, for a visitor's own boat to moor at the pier)
  if (typeof gardenSeaWireFrame === 'function') { try { gardenSeaWireFrame(dt); } catch (e) { console.error('[garden sea]', e); } }   // (friends' boats: 94-garden-zz-9sea-3live.js)
  for (const B of _gsea.boats.values()) _gseaDraw(B, dt);
  const M = _gsea.me;
  if (M) {
    const B = M.boat;
    // your figure faces her bow (an eighth at a time, as the drawings go)
    const sd = _gseaScreenDeg(B.h);
    if (_gsea.faceDeg == null || Math.abs(_gseaWr(sd - _gsea.faceDeg)) > 11) { _gsea.faceDeg = sd; try { if (typeof _gaFace === 'function') _gaFace(sd); } catch (e) { /* fine */ } }
    if (now - (_gsea.hudT || 0) > 250) { _gsea.hudT = now; _gseaHud(false); }
    _gseaPaws(B, dt);
  } else _gsea.faceDeg = null;
}
/** Cat's paws: a darker patch of ripples racing over the water upwind of you a moment before each gust reaches you (3 pooled pictures). */
function _gseaPaws(B, dt) {
  if (window.GardenVale3D && GardenVale3D.on()) return;
  const show = B.type === 'dinghy' && B.look.stage >= 2 && _gseaSailing(B) && _gseaMotion();
  const w = show ? gardenSeaWind() : null, local = w ? w.local + (_gseaNow() - (_gseaWind.at || _gseaNow())) : 0, next = w && !w.fog ? gardenSeaGustNext(local) : Infinity;
  const k = next <= GARDEN_SEA.gust.warn ? 1 - next / GARDEN_SEA.gust.warn : gardenSeaGustAt(local) > 0 ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    let P = _gsea.paws[i];
    if (k < 0 || !show) { if (P && P.on) { P.on = false; P.S.x = -50; P.S.y = -50; } continue; }
    if (!P) { if (typeof gardenWorldAdd !== 'function') return; const svg = '<g class="gsea-paw">' + Array.from({ length: 9 }, (_, j) => `<path d="M${(-26 + (j % 3) * 18 + (j * 7) % 9).toFixed(0)} ${(-6 + Math.floor(j / 3) * 6).toFixed(0)}q5 -2.4 10 0" stroke="#1c3c50" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/>`).join('') + '</g>'; P = _gsea.paws[i] = { S: gardenWorldAdd({ id: 'gsea-paw-' + i, svg, x: -50, y: -50, z: -50, lift: 0 }), on: false }; }
    P.on = true;
    const a = (w.from) * Math.PI / 180, d = 4.6 * (1 - Math.min(1, k)) + 0.4, spread = (i - 1) * 1.3;
    P.S.x = B.x + Math.cos(a) * d - Math.sin(a) * spread; P.S.y = B.y + Math.sin(a) * d + Math.cos(a) * spread; P.S.z = P.S.y - 1.2;
    if (P.S.node) { const op = String(Math.round(Math.max(0, Math.min(1, k * 1.3)) * 70) / 100); if (P.op !== op) { P.op = op; P.S.node.setAttribute('opacity', op); } }
  }
}

/* ---------- the walker, wrapped (the height file's pattern: 94-garden-zz-7act-3height.js) ---------- */
if (typeof _gwPushOut === 'function') {
  const _gseaPush0 = _gwPushOut;
  _gwPushOut = function (dt) {   // eslint-disable-line no-func-assign
    if (_gsea.me && typeof _gw !== 'undefined' && _gw.on) { try { _gseaStep(dt); } catch (e) { console.error('[garden sea]', e); } return false; }
    return _gseaPush0(dt);
  };
}
/* the walking world's grid while you are in a boat: the land's own. (The old lake boat's water-walking grid was built at every push-off,
   a long task of 90 ms, and it let anything that asks the grid, a pet following you, walk out on the water; she moves by her own probes.) */
if (typeof _gwGridNow === 'function') { const _gseaGridNow0 = _gwGridNow; _gwGridNow = function (groundOnly) { return _gseaGridNow0(groundOnly || !!_gsea.me); }; }   // eslint-disable-line no-func-assign
if (typeof _gwGrid === 'function') { const _gseaGrid0 = _gwGrid; _gwGrid = function (m, groundOnly) { return _gseaGrid0(m, groundOnly || !!_gsea.me); }; }   // eslint-disable-line no-func-assign
if (typeof _gwMoveBy === 'function') {
  const _gseaMove0 = _gwMoveBy;
  _gwMoveBy = function (dx, dy) { if (_gsea.me) return false; return _gseaMove0(dx, dy); };   // eslint-disable-line no-func-assign
}
if (typeof _gwFree === 'function') {
  const _gseaFree0 = _gwFree;
  _gsea.free0 = (x, y, m) => _gseaFree0(x, y, m);
  _gwFree = function (x, y, m) {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M) return _gseaFree0(x, y, m);
    return !_gseaWhyNot(M.boat.T, x, y, M.boat);   // (in a boat the water is where you may be: a cast from her, a spot to row to)
  };
}
if (typeof gardenWalkToPoint === 'function') {
  const _gseaWalk0 = gardenWalkToPoint;
  gardenWalkToPoint = function (pt, then, o) {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M) return _gseaWalk0(pt, then, o);
    if (_gsea.anim || !M.boat.mine || !pt) return false;
    return _gseaRowTo(M.boat, pt, then);
  };
}
/** Steer her to a point of her own water near pt (within two cells), then do then. */
function _gseaRowTo(B, pt, then) {
  let tgt = !_gseaWhyNot(B.T, pt.x, pt.y, B) ? { x: pt.x, y: pt.y } : null;
  if (!tgt) for (let r = 0.3; r <= 2.01 && !tgt; r += 0.3) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, qx = pt.x + Math.cos(a) * r, qy = pt.y + Math.sin(a) * r; if (!_gseaWhyNot(B.T, qx, qy, B)) { tgt = { x: qx, y: qy }; break; } }
  if (!tgt) return false;
  B.target = tgt; B.then = then || null; B.auto = null; B.tack = 0; B.anchored = false;
  return true;
}
if (typeof gardenWorldClick === 'function') {
  const _gseaClick0 = gardenWorldClick;
  gardenWorldClick = function (it, cell, ev, m) {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M || typeof _gw === 'undefined' || !_gw.on) return _gseaClick0(it, cell, ev, m);
    if (_gsea.anim) return true;
    const B = M.boat;
    if (typeof _gwFishBusy === 'function' && _gwFishBusy()) return _gseaClick0(it, cell, ev, m);   // (a line out: a click reels, as ever)
    const pt = (typeof _gwPointAt === 'function' && _gwPointAt(ev)) || (cell ? { x: cell.x + 0.5, y: cell.y + 0.5 } : null); if (!pt) return true;
    if (!B.mine) return true;   // (crew: the helm steers)
    const home = B.home, near = home && Math.hypot(pt.x - home.t.x, pt.y - (home.t.y - 0.3)) < 1.4;
    if (near) { gardenSeaLeave(); return true; }   // (a click on her home: bring her in)
    const wet = !_gseaWhyNot(B.T, pt.x, pt.y, B) || gardenWaterContainsPoint(pt.x, pt.y);
    if (wet && (B.type === 'rowing' || B.anchored)) return _gseaClick0(it, cell, ev, m);   // (the rowing boat, or at anchor: a click on the water casts, or rows to where a cast reaches)
    if (!_gseaRowTo(B, pt, null)) { try { gameDeny(null, { at: ev && ev.clientX != null ? { x: ev.clientX, y: ev.clientY } : null, say: 'She cannot go there.' }); } catch (e) { /* fine */ } }
    return true;
  };
}
if (typeof gartActInteract === 'function') {
  const _gseaE0 = gartActInteract;
  gartActInteract = function () {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M) return _gseaE0();
    if (_gsea.anim) return true;
    if (typeof _gwFishBusy === 'function' && _gwFishBusy()) return _gseaE0();
    const B = M.boat;
    if (!B.mine) { if (_gseaSeatAct(B, M.seat) === 'trim') _gseaCrewTrim(); else gardenSeaLeave(); return true; }   // (E on the sheet: a trim)
    if (Math.hypot(B.x - B.home.dock.x, B.y - B.home.dock.y) < 2.2) { gardenSeaLeave(); return true; }
    if (B.type === 'dinghy' && B.look.stage >= 2) { _gseaHudDo('sail'); return true; }
    gardenSeaLeave(); return true;
  };
}
if (typeof gardenWorldStop === 'function') {
  const _gseaStop0 = gardenWorldStop;
  gardenWorldStop = function (keepOn) {   // eslint-disable-line no-func-assign
    if (!keepOn) { if (_gsea.me) { try { _gseaToShore(_gsea.me.boat); } catch (e) { _gsea.me = null; } } for (const B of [..._gsea.boats.values()]) _gseaBoatDrop(B); for (const P of _gsea.paws) { try { P.S.remove(); } catch (e) { /* gone */ } } _gsea.paws = []; _gsea.homes = null; }
    return _gseaStop0(keepOn);
  };
}
if (typeof _gwSaveSoon === 'function') {   // (the place kept for next time is on the bank, never out on the water)
  const _gseaSave0 = _gwSaveSoon;
  _gwSaveSoon = function () {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M) return _gseaSave0();
    const g = M.boat.home && M.boat.home.ashore; if (!g) return;
    const x = _gw.px, y = _gw.py; _gw.px = g.x; _gw.py = g.y; try { return _gseaSave0(); } finally { _gw.px = x; _gw.py = y; }
  };
}
if (typeof gardenLifePetGoal === 'function') {   // (your pet waits on the bank by her home, unless it rides at her bow: 94-garden-zz-9sea-4pet.js)
  const _gseaPet0 = gardenLifePetGoal;
  gardenLifePetGoal = function (P, dt) {   // eslint-disable-line no-func-assign
    const M = _gsea.me;
    if (P && P.me && M && M.boat.home) { if (typeof gardenSeaPetAboard === 'function' && gardenSeaPetAboard(P)) return gardenSeaPetAboard(P); const g = M.boat.home.ashore; return { x: g.x + 0.7, y: g.y + 0.3, near: 0.6 }; }
    return _gseaPet0(P, dt);
  };
}
if (typeof gartActFrame === 'function') {
  const _gseaFrame0 = gartActFrame;
  gartActFrame = function () {   // eslint-disable-line no-func-assign
    try { _gseaFrame(); } catch (e) { console.error('[garden sea]', e); }
    return _gseaFrame0();
  };
}
/* The figure in a boat: drawn at her seat's depth (between her two layers), no standing reflection and no ground shadow under it. */
/** The row (cells) a figure in seat i of B is drawn in: its seat's own row, between her two layers. */
function gardenSeaSeatZ(B, i) {
  if (!B || B.z0 == null) return null;
  const s = B.T.seats[i] || B.T.seats[0], dy = Math.sin(B.h * Math.PI / 180) * s.at * B.T.L * _gseaH() / GARDEN_WORLD.cellW;
  return Math.min(B.z1 - 0.012, Math.max(B.z0 + 0.012, B.y + dy + (B.zLift || 0)));
}
if (typeof gardenHeightDepth === 'function') {
  const _gseaDepth0 = gardenHeightDepth;
  gardenHeightDepth = function () {   // eslint-disable-line no-func-assign
    const M = _gsea.me, z = M ? gardenSeaSeatZ(M.boat, M.seat) : null; if (z == null) return _gseaDepth0();
    return GARDEN_WORLD.sky + z * GARDEN_WORLD.cellH;
  };
}
if (typeof gardenHeightReflects === 'function') { const _gseaRef0 = gardenHeightReflects; gardenHeightReflects = function () { if (_gsea.me) return false; return _gseaRef0(); }; }   // eslint-disable-line no-func-assign
if (typeof gardenHeightShadowOn === 'function') { const _gseaSh0 = gardenHeightShadowOn; gardenHeightShadowOn = function () { if (_gsea.me) return false; return _gseaSh0(); }; }   // eslint-disable-line no-func-assign
/* The old hull over a figure's legs: only where the engine cannot draw boats (no painted world). An older friend's figure with a boat
   look is given a boat of its own on this screen (94-garden-zz-9sea-3live.js). */
if (typeof gardenBoatOnFigure === 'function') {
  const _gseaFig0 = gardenBoatOnFigure;
  gardenBoatOnFigure = function () { try { if (window.GardenNative && GardenNative.active() && GardenNative.scene()) return ''; } catch (e) { /* the old hull */ } return _gseaFig0(); };   // eslint-disable-line no-func-assign
}
if (typeof gardenBoatHud === 'function') {
  const _gseaOldHud0 = gardenBoatHud;
  gardenBoatHud = function () { if (_gsea.me) { const box = _gdgBox(); const h = box && box.querySelector('.gd-boathud'); if (h) h.remove(); return; } return _gseaOldHud0(); };   // eslint-disable-line no-func-assign
}
/* Rowing, as the walker has always posed it, now in her own boat: the old oars across the figure go (the boat's own are drawn), and
   any other seat is posed as that seat. */
if (typeof _gmvRow === 'function') {
  const _gseaRow0 = _gmvRow;
  _gmvRow = function (body, gw, motion) {   // eslint-disable-line no-func-assign
    const M = _gsea.me; if (!M) return _gseaRow0(body, gw, motion);
    const act = _gseaSeatAct(M.boat, M.seat);
    if (body && body._gmvOars && body._gmvOars.getAttribute('opacity') !== '0') body._gmvOars.setAttribute('opacity', '0');
    _gseaPoseBody(body, act, (M.boat.row || 0), M.boat);
  };
}
/* Swimmers go round painted rocks and boats afloat too (H15). */
if (typeof _ghtSwimFree === 'function') {
  const _gseaSwim0 = _ghtSwimFree;
  _ghtSwimFree = function (x, y) {   // eslint-disable-line no-func-assign
    if (!_gseaSwim0(x, y)) return false;
    if (gardenSeaRockAt(x, y, 0.1)) return false;
    for (const B of _gsea.boats.values()) { const a = B.h * Math.PI / 180, dx = x - B.x, dy = y - B.y, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a), hl = B.T.L * _gseaH() / GARDEN_WORLD.cellW / 2 + 0.1, hb = B.T.B * _gseaH() / GARDEN_WORLD.cellW / 2 + 0.1; if ((u / hl) ** 2 + (v / hb) ** 2 < 1) return false; }
    return true;
  };
}
/* Boats are water actors, as the leaf boats are: a reflection and wake rings, before the leaf boats (at most eight in all). */
if (typeof gardenLeafBoatWaterActors === 'function') {
  const _gseaWA0 = gardenLeafBoatWaterActors;
  gardenLeafBoatWaterActors = function () {   // eslint-disable-line no-func-assign
    const out = []; const W = GARDEN_WORLD;
    for (const B of _gsea.boats.values()) {
      const S = B.spr, N = S && S.back && _gseaNodes(S.back); if (!N || !N.hull || !N.hull.target) continue;
      out.push({ id: 'sea-boat:' + B.key, node: S.back.node, body: N.hull, x: B.x * W.cellW, y: W.sky + B.y * W.cellH, w: Math.round(B.T.L * _gseaH() * 0.8), h: 6, tall: Math.round(B.T.fb * _gseaH() + 6), moving: !!B.moving, captureKey: 'sea:' + B.key + ':' + S.bucket });
      if (out.length >= 4) break;
    }
    const rest = _gseaWA0(); for (const r of rest) { if (out.length >= 8) break; out.push(r); }
    return out;
  };
}
/* Sounds of the water (the music player is not touched): the creak and dip of an oar, a sail filling, a buoy's bell. */
if (typeof _gsSfx !== 'undefined' && typeof _gsTone === 'function' && typeof _gsHiss === 'function') {
  Object.assign(_gsSfx, {
    oar: (c, o, t) => { _gsHiss(c, o, t, { f: 900, f2: 420, q: 0.7, a: 0.02, d: 0.28, peak: 0.05 }); _gsTone(c, o, t + 0.02, { type: 'triangle', f: 210, f2: 180, d: 0.09, peak: 0.02, lp: 900 }); },
    sailflap: (c, o, t) => { _gsHiss(c, o, t, { type: 'lowpass', f: 1400, a: 0.004, d: 0.09, peak: 0.12 }); _gsHiss(c, o, t + 0.08, { type: 'lowpass', f: 900, a: 0.01, d: 0.22, peak: 0.06 }); },
    bell: (c, o, t) => { for (const [f, p, d] of [[880, 0.05, 1.6], [1320, 0.025, 1.1], [2093, 0.012, 0.6]]) _gsTone(c, o, t, { f, a: 0.004, d, peak: p }); },
  });
}
/* Your own figure's look without the old boat flag where the engine draws boats (boarding rebuilt every drawing of your figure, a long
   task, for a hull that is no longer drawn on it); friends still get the flag (gardenGearLook), so an older app draws you in a boat. */
function _gseaDrawsBoats() { try { return !!(window.GardenNative && GardenNative.active() && GardenNative.scene() && window.GardenPaintedProps); } catch (e) { return false; } }
if (typeof _gplMyGear === 'function') {
  const _gseaGear0 = _gplMyGear;
  _gplMyGear = function () {   // eslint-disable-line no-func-assign
    const g = _gseaGear0(); if (!g || !g.bt || !_gseaDrawsBoats()) return g;
    if (_gsea.gearSrc !== g) { _gsea.gearSrc = g; const o = Object.assign({}, g); delete o.bt; _gsea.gearOut = o; }
    return _gsea.gearOut;
  };
}
