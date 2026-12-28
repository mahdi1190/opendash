/* ============================================================
   THE INTERACTION SYSTEM (round 3, "player" branch): reads the tables in 94-garden-zz-7act-0table.js.
     gartActNearby()        the things in reach now, best first: [{key, act, name, x, y (the thing), stand {x, y}, deg, lift}]
     gartActRun(id, spot)   walk there (if it has a place) and do it; any movement key, a click on the ground or walking off ends it
     gartActStop()          end it now
     gartActBusy()          true while doing something (the walker's turn and stride stand aside)
     gartActLift()          how many px the figure is lifted (on a seat, a branch)
   A small prompt shows the nearest thing's action in plain words above it ("E  Sit on the bench"). E or Space, or a click on the prompt,
   does it. Friends see it: one gl:em ('act-<id>') when it starts, nothing per frame; walking away ends it on their screen too (their walk
   message stops any held move, as sitting always did). Reduced motion: every action jumps to its end pose and holds; nothing loops.
   The first time you do each one, a line goes in your journal (state disc['act.<id>']) and a small toast says so.
   ============================================================ */
const _ga = { wt: 0, cur: null, el: null, near: null, t: 0, list: null, listT: 0, trunkSig: '', trunks: [] };
const GA_REACH = 2.2;   // cells: how near a thing must be for its prompt
const GA_WIRE = 'act-';
function _gaMotion() { try { return typeof _gartMotionOk === 'function' ? _gartMotionOk() : gardenMotionOn(); } catch (e) { return true; } }
function gartActBusy() { return !!(_ga.cur && _ga.cur.doing); }
/** Sat on a seat whose front edge is inside its own footing (a bench): the walker leaves the feet where they are until you get up. */
function gartActSeatHeld() { const c = _ga.cur; return !!(c && c.doing && c.spot && c.spot.seated); }
/** Something of the world's you are using right now (the busker's fiddle is in your hands, not on its stool). */
function gartActInUse(id) { const c = _ga.cur; return !!(c && c.doing && c.spot && c.spot.src === id); }
function gartActLift() { return _ga.cur && _ga.cur.doing ? _ga.cur.lift || 0 : 0; }
/** Sat on a thing that the world draws as a picture of its own (a bench, a log, a stump): the depth (world px) the figure must be drawn
 *  above so it sits ON the seat, not behind its back rail. Any kind with a seat or an edge you sit on; null when nothing needs it. */
function gartActSeatDepth() {
  const c = _ga.cur; if (!c || !c.doing || !c.row.hold || !c.spot || !c.spot.seated || c.row.hideBehind || !c.spot.src) return null;
  return _gaSeatDepthOf(c.spot.src);
}
function _gaSeatDepthOf(src) {
  const rec = _gaRec(src); const d = rec && rec.root && rec.root.depth;
  if (Number.isFinite(d)) return d;
  // a seat a painter stands from its own foot (the old woodland's benches by the well, the fells' seats: no prop record): drawn in
  // the row of that foot, so a sitter is put just in front of it, on the seat, not behind its back rail (the owner: "sit behind the benches")
  try { const t = typeof gardenAffordThings === 'function' ? gardenAffordThings().find(q => q.id === src) : null; if (t && Number.isFinite(t.y) && /^painted:/.test(src)) { const W = GARDEN_WORLD; return W.sky + (t.y + 0.04) * W.cellH; } } catch (e) { /* none */ }
  return null;
}
/* ---------- what is in reach: every thing found where it stands, by its KIND (94-garden-zz-7act-0kinds.js, 0scan.js) ---------- */
function _gaCtx() {
  let m = null; try { m = gardenModel(); } catch (e) { m = null; }
  let night = null; try { night = typeof gardenIsNight === 'function' ? !!gardenIsNight() : null; } catch (e) { night = null; }
  return { season: (m && m.season) || '', level: m && m.level, night };
}
/** What a fixed thing's painter says about a move on its picture: GardenPaintedMarks.ART[id].use[act] = { stand: [x, y], spout: [x, y, landY] }
 *  in px from the picture's foot middle (the layout's x, y). Any painter, any kind; null when it says nothing. */
function _gaPainterUse(t, act) {
  if (GARDEN_MAP6) return null;   // (the new map's things are models, not those paintings)
  try { const A = t && t.static && typeof GardenPaintedMarks !== 'undefined' && GardenPaintedMarks && GardenPaintedMarks.ART ? GardenPaintedMarks.ART[t.id] : null, u = A && A.use && A.use[act]; return u && (Array.isArray(u.stand) || Array.isArray(u.spout)) ? u : null; } catch (e) { return null; }
}
function _gaStaticRows() {
  const out = [];
  if (typeof gardenAffordThings !== 'function') return out;
  // where it is really drawn: the native world's record of it (its painted bounds), else where the layout puts it
  let drawn = null; try { const w = window.GardenNative && GardenNative.world(), e = w && w.entities; drawn = e instanceof Map ? e : null; } catch (e) { drawn = null; }
  const W = GARDEN_WORLD, ctx = _gaCtx(), once = new Set();
  for (const t of gardenAffordThings()) {
    const K = t.kind && GARDEN_KINDS[t.kind]; if (!K || !K.acts) continue;
    if (t.season && ctx.season && t.season !== ctx.season) continue;
    let foot = { x: t.x, y: t.y }, top = null;
    if (t.static) {
      const rec = drawn && drawn.get('prop:' + t.id), painted = K.acts.some(a => a.pierEnd);
      if (drawn && drawn.size && !rec && !painted && !GARDEN_MAP6) continue;   // not drawn here (not built yet, or another painter's): nothing invisible can be used
      const b = rec && (rec.handle && rec.handle.useBounds || rec.bounds);   // (useBounds: a picture that reaches past where it is used, as a deep falls' prow)
      if (b && b.width) foot = { x: (b.x + b.width / 2) / W.cellW, y: b.height ? (b.y + b.height - W.sky) / W.cellH : t.y };
      if (b && b.height) top = (b.y - W.sky) / W.cellH;   // the drawn top: the prompt sits just above it
    } else if (t.src === 'thing') {
      if (K.place && K.art && t.drawn !== false && !GARDEN_MAP6 && !(typeof _GAW_ART !== 'undefined' && _GAW_ART[K.art])) continue;   // a kind nobody has drawn yet: nothing invisible can be used
      if (gartActHidden(t.id)) continue;
      const mv = gartActMovedTo(t.id); if (mv) foot = mv;   // a thing you carried off and set down is where you left it (this visit)
    }
    // a part (a ladder up a lighthouse) and its stand point are on the thing as its painter drew it (gardenAffordDrawnBase), the same place
    // the part is drawn; the rest on the drawn foot
    // (places to sit are spread over the seat as drawn: a log seat drawn a cell wide on a plan of nearly two put its two sitters out past
    // both its ends, sat on the grass beside it; any kind of seat whose picture is narrower than its plan)
    let sw = t.w; if (K.acts.some(a => a.seat != null && !a.at) && typeof gardenAffordDrawnBase === 'function') { try { const B = gardenAffordDrawnBase(t); if (B && B.from === 'drawn' && B.w > 0.3 && B.w < (t.w || K.w || 1) * 0.8) sw = B.w; } catch (e) { /* as planned */ } }
    const onFoot = gardenKindSpots({ kind: t.kind, x: foot.x, y: foot.y, w: sw, front: t.front, m6: t.m6 }), DB = t.static && K.acts.some(a => a.at) ? gardenAffordDrawnBase(t) : null, onDrawn = DB ? gardenKindSpots({ kind: t.kind, x: DB.x, y: DB.y, w: DB.w, front: t.front, m6: t.m6 }) : onFoot;
    // (a seat on a part of the drawing, the log against a stump: across as drawn, and down at the drawn foot, where the picture meets the ground)
    const onSeat = DB && K.acts.some(a => a.at && a.seat != null) ? gardenKindSpots({ kind: t.kind, x: DB.x, y: foot.y, w: DB.w, front: t.front, m6: t.m6 }) : null;
    onFoot.forEach((s0, i) => {
      const s = s0.at ? (s0.seat != null && onSeat ? onSeat[i] : onDrawn[i]) : s0;
      if (!gardenKindNeedsOk(s.needs, ctx)) return;
      if (s.pierEnd) {   // the end of the pier as far as it is built today (one for the whole pier, whichever of its boards is found)
        if (once.has('pier-end:' + s.act) || typeof _gardenPierDecksNow !== 'function') return; once.add('pier-end:' + s.act);
        const decks = _gardenPierDecksNow(), d = decks[decks.length - 1]; if (!d) return;
        out.push({ key: 'pier-end:' + s.act, act: s.act, name: s.name, x: d.x + d.w / 2, y: d.y + d.h, stand: { x: d.x + d.w / 2 + s0.stand.x - foot.x, y: d.y + d.h + s0.stand.y - foot.y }, deg: s.deg, lift: s.lift || 0, src: t.id, kind: t.kind });   // (a negative lift: over the edge)
        return;
      }
      // where you stand is open ground (a camera's posing spot that a re-laid quay put inside a bench is moved to the nearest clear ground
      // beside it, facing the same way; none within reach: that move is not offered there). Seats, edges and wading are on the thing on purpose.
      let stand = s.stand, spout = null;
      // a painter that says where a move is done on its own picture (ART[id].use[act]: px from its foot's middle) is believed over the
      // kind's rule of thumb: the pump square's iron pump stands at the right of its trough, so "a step left of the pump" put you at the
      // trough's far end, working nothing, with the water running from beside the column (the owner: "it looks weird")
      const U = _gaPainterUse(t, s.act);
      if (U && U.stand) stand = { x: t.x + U.stand[0] / W.cellW, y: t.y + U.stand[1] / W.cellH };
      if (U && U.spout) spout = { x: t.x + U.spout[0] / W.cellW, y: t.y + U.spout[1] / W.cellH, to: t.y + (U.spout[2] != null ? U.spout[2] : U.spout[1] + 16) / W.cellH };
      if (stand && !U && s.seat == null && !s.edge && !s.wade && !s.boat && typeof _gksSolidAt === 'function' && _gksSolidAt(stand.x, stand.y, t.id)) { stand = _gaClearStand(stand, t.id, foot); if (!stand) return; }
      if (s.boat && GARDEN_MAP6 && typeof gardenSeaHomes === 'function') {   // (your boat is the sea engine's: the oars are where she really lies, and not there at all while she is out or put ashore)
        const H = gardenSeaHomes().rowing; if (H && H.t.id === t.id) { if (!_gsea.boats.has(H.key)) out.push({ key: t.id + ':' + s.act, act: s.act, name: s.name, x: H.ashore.x + (H.rest.x - H.ashore.x) * .5, y: H.ashore.y + (H.rest.y - H.ashore.y) * .5, top: null, stand: { x: H.ashore.x, y: H.ashore.y }, deg: s.deg, lift: 0, src: t.id, kind: t.kind, boat: true, reach: 1.9, pri: 1 }); return; }
      }
      out.push({ key: t.id + ':' + s.act + (s.i ? ':' + s.i : ''), act: s.act, name: (t.src === 'decor' && t.name) || s.name, x: s.x, y: s.y, top: s.at ? null : top, stand, deg: s.deg, lift: _gaSeatLift(s), seated: s.seat != null || !!s.edge, src: t.id, kind: t.kind, boat: !!s.boat, reach: s.reach || 0, noProp: !!s.noProp, hop: !!s.hop, pri: s.pri || (K.fair ? 1.8 : s.boat ? 1.2 : 0), kick: s.kick || '', carry: s.carry || '', art: K.art || '', spout });
    });
  }
  return out;
}
/** The nearest open ground to a stand point that lies inside something solid, within 0.9 of a cell, or null: ring by ring outward, and on
 *  a ring the spot furthest from the thing itself (out past what is in the way, never squeezed in between), where the walker can stand. */
function _gaClearStand(st, self, foot) {
  const fx = foot ? foot.x : st.x, fy = foot ? foot.y : st.y;
  for (let r = 0.15; r <= 0.91; r += 0.15) {
    let best = null, bd = -1;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, qx = st.x + Math.cos(a) * r, qy = st.y + Math.sin(a) * r * 0.7; if (_gksSolidAt(qx, qy, self) || _gksSolidAt(qx - 0.12, qy, self) || _gksSolidAt(qx + 0.12, qy, self)) continue; if (typeof _gwFree === 'function' && !_gwFree(qx, qy)) continue; const d = Math.hypot(qx - fx, (qy - fy) * 1.3); if (d > bd) { bd = d; best = { x: Math.round(qx * 100) / 100, y: Math.round(qy * 100) / 100, moved: true }; } }
    if (best) return best;
  }
  return null;
}
/** A seat's height (a share of the figure's height above where the feet go) -> how far the seated figure is lifted, in px. */
function _gaSeatLift(o) {
  if (o && o.seat != null) { const S = typeof GW_SCALE === 'number' ? GW_SCALE : 0.592; return Math.max(0, Math.round(S * (70 * o.seat - GA_SEAT_HIP) * 10) / 10); }
  return (o && o.lift) || 0;
}
/** (decorations are found with everything else: _gaStaticRows) */
function _gaDecorRows() { return []; }
function _gaTreeRows(px, py) {
  try {
    const sig = typeof _gwTrunkSig === 'function' ? _gwTrunkSig() : '';
    if (sig !== _ga.trunkSig || !_ga.trunks.length) { _ga.trunkSig = sig; _ga.trunks = typeof _gwPaintedTrunks === 'function' ? _gwPaintedTrunks(gardenIslandData()) : []; }
  } catch (e) { return []; }
  const out = [];
  for (const b of _ga.trunks) {
    const fx = (b.x0 + b.x1) / 2, fy = b.y1; if (b.sp === 'water' || Math.abs(fx - px) > GA_REACH + 1 || Math.abs(fy - py) > GA_REACH + 1) continue;   // (a block of falling water shares the trunk list: not a tree)
    const kind = gardenKindOf({ tree: b.sp || '' }), K = GARDEN_KINDS[kind]; if (!K || !K.acts) continue;   // a tree's kind is what it is (its species), and each move asks its own trunk's size: never who drew it or where
    for (const o of K.acts) {
      if (o.big && b.x1 - b.x0 < o.big) continue; if (o.act === 'hide' && _ga.trunks.some(t => t !== b && t.y1 > fy + 0.3 && t.y1 < fy + 2.6 && Math.abs((t.x0 + t.x1) / 2 - fx - 0.15) < 1.4)) continue;   /* (round 4: not where another tree just in front would bury you in its leaves: you must be seen peeking) */
      const key = 'tree:' + fx.toFixed(1) + ',' + fy.toFixed(1) + ':' + o.act, stand = _gaTreeStand(key, b, o, fx, fy); if (!stand) continue;
      out.push({ key, act: o.act, name: o.name || K.name, x: fx, y: fy, stand, deg: o.deg, lift: 0, src: 'tree', seated: !!o.edge, tree: b, kind });
    }
  }
  return out;
}
/** Where a tree's move is done, from its own trunk's foot (any tree, any painter), or null where it cannot be done:
 *  a move at the trunk (climb, hide) is done right at the trunk, as drawn: you walk up to it and step on to it, so it is offered only
 *  where open ground comes within a step of that place (never a trunk inside a field you have not opened, nor one you reach only
 *  from a cell away: you climbed empty air beside the tree, sat on a "branch" at its foot). A nap is done on open grass beside it
 *  (its own side first, then the other, then further out), never over water, a jetty, a path or what blocks the feet: a sleeper
 *  lay with head and arm over the river and the body across a jetty. Kept per tree until what blocks the feet changes. */
function _gaTreeStand(key, b, o, fx, fy) {
  const g = typeof _gwGridNow === 'function' ? _gwGridNow() : null, S = typeof _gw !== 'undefined' ? _gw.solids : null;
  if (_ga.standG !== g || _ga.standS !== S) { _ga.standG = g; _ga.standS = S; _ga.stands = new Map(); }
  const M = _ga.stands || (_ga.stands = new Map()); if (M.has(key)) return M.get(key);
  let out = null;
  try {
    const side = o.side ? o.side * (b.x1 - b.x0) / 2 : 0, at = (d) => ({ x: fx + side + d[0], y: fy + d[1] });
    if (o.act === 'nap') { for (const d of [o.stand].concat(o.alt || [])) { const p = at(d); if (_gaNapGround(p.x, p.y, b)) { out = p; break; } } }
    else {
      const p = at(o.stand);
      if (typeof _gwFree !== 'function' || _gwFree(p.x, p.y)) out = p;
      else if (typeof _gwNearestFreePt === 'function') { const f = _gwNearestFreePt(p.x, p.y, 0.5); if (f && Math.hypot(f.x - p.x, f.y - p.y) <= 0.5) out = o.edge ? p : f; }   // (at the trunk: you step from there on to it)
    }
  } catch (e) { out = null; }
  M.set(key, out); return out;
}
/** Somewhere a figure can lie with its feet at (x, y): the whole body (head to the west, a figure's height long) on open, dry, level
 *  ground: land, no water nor shore within half a cell, no path, jetty, bridge or what blocks the feet under it. Any kind, any place. */
function _gaNapGround(x, y, own) {
  if (typeof gardenIslandBaseCell !== 'function') return true;
  const L = _gaLieLen();
  for (let dx = 0.3; dx >= -L - 0.5; dx -= 0.3) for (const dy of [-0.35, 0, 0.35]) {
    const c = gardenIslandBaseCell(x + dx, y + dy); if (!c || !c.land || c.ocean || c.freshwater || c.beach || c.solid || c.route || c.gateId || c.staticId) return false;
  }
  if (typeof _gwFree === 'function') for (let dx = 0; dx >= -L; dx -= 0.4) if (!_gwFree(x + dx, y)) return false;
  // nor just behind another tree: its crown is drawn over the sleeper on a friend's screen (only your own screen fades it)
  for (const t of _ga.trunks || []) { if (t === own) continue; const tx = (t.x0 + t.x1) / 2, dy = t.y1 - y; if (dy > 0.15 && dy < 3.2 && tx > x - L - 1.3 && tx < x + 1.3) return false; }
  return true;
}
/** How long a lying figure is on the ground, in cells (its height as drawn). */
function _gaLieLen() { const W = GARDEN_WORLD, S = typeof GW_SCALE === 'number' ? GW_SCALE : 0.592; return Math.max(0.8, 74 * S / ((W && W.cellW) || 48)); }
/** The water's edge, read from the ground (GARDEN_TERRAIN): water within reach in front of you, out over the bank (you face it). */
function _gaWaterRows(px, py) {
  if (typeof gardenTerrainWaterAhead !== 'function') return [];
  // not by white water (anything whose kind calms the water round it: falls): no skimming, no ducks
  try { for (const t of gardenAffordThings()) { const K = GARDEN_KINDS[t.kind]; if (K && K.calmsWater && Math.hypot(px - t.x, (py - t.y) * 1.3) < Math.max(K.calmsWater, t.w || 1)) return []; } } catch (e) { /* none */ }
  const w = gardenTerrainWaterAhead(px, py); if (!w) return [];
  const W3 = (w.deep ? GARDEN_TERRAIN.deep.acts : []).concat(GARDEN_TERRAIN['water-edge'].acts), k = _ga.wt % W3.length;   // (deep water offers a swim first: then the ducks, then a skim, in turn)
  const rows = W3.slice(k).concat(W3.slice(0, k)).map(o => ({ key: 'water:' + o.act, act: o.act, name: o.name, x: w.x, y: w.y, stand: null, deg: w.deg, lift: 0, src: 'water' }));
  if (typeof gardenShoreWaterRows === 'function') { try { rows.push(...gardenShoreWaterRows(w, px, py)); } catch (e) { /* nothing more here */ } }   // a league throw on still water, a bottle thrown into the sea (94-garden-tide-6fun.js)
  return rows;
}
/** Is this place to sit (or to stand and do something held, like fishing from a bank) already someone else's? A friend in the garden
 *  standing or sitting on its stand point has it: one person to a place, whatever the thing or its kind. */
const GA_TAKEN_R = 0.34;   // cells: a friend's feet this near a place's stand point are on it
function gartActTaken(r) {
  const row = r && GARDEN_ACTS[r.act]; if (r && r.pair) return false;   // (a thing for two is offered only where there is room)
  if (!r || !r.stand || !(r.seated || r.noProp || (row && (row.hold || (row.then && GARDEN_ACTS[row.then] && GARDEN_ACTS[row.then].hold))))) return false;   // (a seat, a bank, a wall to lean on, a telescope's eyepiece; any place a move is held: a branch, behind a trunk)
  try {
    if (typeof _gll === 'undefined' || !_gll.actors || !_gll.actors.size) return false;
    for (const A of _gll.actors.values()) {
      if (!A || A.me || A.rm || A.away || !gardenFriendHere(A)) continue;
      // (a ladder or a stair is taken only by someone on it, climbing: a friend waiting at the top of the lighthouse or the treehouse
      // is held a few hundredths of a cell from its foot, and nobody could climb until they walked off. Someone up on a floor stands on
      // nothing of the ground below it.)
      if (r.way) { const C = A.ghtClimb && A.ghtClimb.w; if (C && C.i === r.way.i && C.lv && r.way.lv && C.lv.key === r.way.lv.key) return true; continue; }
      if (A.hLv && !r.onLevel) continue;
      const at = A.actAt || (A.moving || A.tx != null ? null : A);   // (the place they said they took, even while their figure walks there)
      if (at && Math.hypot(at.x - r.stand.x, (at.y - r.stand.y) * 1.3) < GA_TAKEN_R) return true;
    }
  } catch (e) { /* alone */ }
  return false;
}
/** A place to stand for a move that is not a seat, when a friend's figure is on it: the nearest spot beside it (a body's width off, on open
 *  ground, the same distance from the thing) that nobody is on. Any kind, any move; a seat's own places are kept by gartActTaken. */
function _gaStandClear(spot) {
  if (!spot || !spot.stand || spot.seated || spot.pair || typeof _gll === 'undefined' || !_gll.actors || !_gll.actors.size) return spot;
  const who = []; for (const A of _gll.actors.values()) { if (!A || A.me || A.rm || A.away || !gardenFriendHere(A)) continue; const at = A.actAt || A; if (Number.isFinite(at.x) && Number.isFinite(at.y)) who.push(at); }
  const busy = (x, y) => who.some(a => Math.hypot(a.x - x, (a.y - y) * 1.3) < 0.62);
  if (!busy(spot.stand.x, spot.stand.y)) return spot;
  for (const [dx, dy] of [[0.7, 0], [-0.7, 0], [0.6, 0.35], [-0.6, 0.35], [1.05, 0.1], [-1.05, 0.1], [0, 0.6]]) {
    const x = spot.stand.x + dx, y = spot.stand.y + dy;
    if (!busy(x, y) && (typeof _gwFree !== 'function' || _gwFree(x, y, 0.2))) return Object.assign({}, spot, { stand: { x, y } });
  }
  return spot;
}
/** Nothing free in reach, but a place right here that a friend is on (the stump's one seat): the words for that, else ''. */
function gartActTakenWords() {
  if (typeof _gw === 'undefined' || !_gw.on) return '';
  try {
    if (!_ga.list) { _ga.list = _gaStaticRows(); _ga.listT = performance.now(); }
    const px = _gw.px, py = _gw.py, d = (r) => Math.hypot(r.x - px, (r.y - py) * 1.3);
    const r = _ga.list.concat(_gaTreeRows(px, py)).filter(r => d(r) <= Math.max(GA_REACH, r.reach || 0) && !gartActHidden(r.src) && gartActTaken(r)).sort((a, b) => d(a) - d(b))[0];
    if (!r) return '';
    const row = GARDEN_ACTS[r.act];
    if (r.way) return 'Someone is on the ladder: wait for them to reach the top.';
    return row && row.seat == null && !r.seated ? 'Someone is already there.' : 'Someone is already sitting there.';
  } catch (e) { return ''; }
}
/** Everything in reach, the nearest first (things with a place before the water's edge). */
function gartActNearby() {
  if (typeof _gfg !== 'undefined' && _gfg.play) return [];   // (a game at the fair is on: its own strip says what to press)
  if (typeof _gw === 'undefined' || !_gw.on || _lp.r) return [];   // (in the air over something: 94-garden-zz-7leap.js)
  if (typeof _tops !== 'undefined' && _tops.on) return gardenTopRows();   // (up on something: 94-garden-zz-7tops.js)
  const now = performance.now();
  if (!_ga.list || now - _ga.listT > 2500) { _ga.list = _gaStaticRows(); _ga.listT = now; }
  const px = _gw.px, py = _gw.py, d = (r) => Math.hypot(r.x - px, (r.y - py) * 1.3);
  const rows = _ga.list.concat(_gaTreeRows(px, py)).filter(r => d(r) <= Math.max(GA_REACH, r.reach || 0) && !gartActHidden(r.src) && !gartActTaken(r));
  if (typeof gardenHouseActRows === 'function') rows.push(...gardenHouseActRows(px, py));   // your own house's door: E  Go in (94-garden-house-2room.js)
  if (typeof gardenLandActRows === 'function') rows.push(...gardenLandActRows(px, py)); if (typeof gardenPlotRows === 'function') rows.push(...gardenPlotRows(px, py));   /* a section for sale: its board (94-garden-lands-4signs.js) */
  if (typeof gardenRoomActRows === 'function') rows.push(...gardenRoomActRows(px, py));   // a way in to a side place beside you (94-garden-world-6doors.js)
  if (typeof gardenVenueActRows === 'function') rows.push(...gardenVenueActRows(px, py));   // a venue's door: the bowling, the tavern, the dance (94-garden-venue-3halls.js)
  if (typeof gardenFolkActRows === 'function') rows.push(...gardenFolkActRows(px, py));   // the vale's folk, wherever they are: talk to them, or knock (94-garden-wonder-0vale-folk.js)   // (a ball off rolling, a pile kicked apart: nothing to do there just now)
  if (typeof gardenSledRows === 'function') rows.push(...gardenSledRows(px, py));   // a slope under you: down it (94-garden-zz-7sled.js)
  if (typeof gardenPhysActRows === 'function') rows.push(...gardenPhysActRows(px, py));   // a ball, a crate, a barrel: kick it, pick it up (94-garden-phys-2world.js)
  if (typeof gardenTopWayRows === 'function') rows.push(...gardenTopWayRows(px, py));   // a drainpipe: up it (94-garden-zz-7tops.js)
  if (typeof gardenRestRows === 'function') gardenRestRows(rows, px, py);   // a seat is wherever you stop beside it (94-garden-zz-7rest.js)
  if (typeof gardenFriendActRows === 'function') rows.push(...gardenFriendActRows(px, py));   // a friend beside you: high five (94-garden-zz-7reach.js)
  if (typeof gardenGameActRows === 'function') rows.push(...gardenGameActRows(px, py));   // (folk3: a game's moves, Join in, the Games board: 94-garden-wonder-folk3-1games.js)
  if (typeof gardenPlayActRows === 'function') rows.push(...gardenPlayActRows(px, py).filter(r => !gartActTaken(r)));   // the things to play with (94-garden-zz-7act-5play.js)
  if (typeof gardenP3ActRows === 'function') rows.push(...gardenP3ActRows(px, py));   // (p3folk: sit with them at the supper, a parcel on your step, walk with someone, lend a hand: 94-garden-wonder-p3folk-0base.js)
  if (typeof gardenTideActRows === 'function') rows.push(...gardenTideActRows(px, py));   // the shore at low water: a glint to pick up, a stone to lift, a rock pool, the tide card, the shore's games (94-garden-tide-*.js)
  if (typeof gardenNightActRows === 'function') rows.push(...gardenNightActRows(px, py));
  if (typeof gardenFairActRows === 'function') rows.push(...gardenFairActRows(px, py));   // (p7fair) the fair folk: talk to Mrs Tumble, Burr (94-garden-zz-8fair-1core.js)   // after dark: a star stone, a mushroom, a moon drop to pick up (94-garden-zz-afterdark-1kit.js); such a row brings its own `run`
  if (typeof gardenP1ActRows === 'function') rows.push(...gardenP1ActRows(px, py));   // (p1pockets) today's odd thing, the notice boards' pinned note, the doorstep... (94-garden-p1pockets-1kit.js); each row brings its own `run`
  if (typeof gardenGrowActRows === 'function') rows.push(...gardenGrowActRows(px, py));   // (Phase 5) at a hive: collect the honey, look in on the bees (94-garden-grow-2bees.js); its rows bring their own `run`
  if (typeof gardenB2ActRows === 'function') { const own = gardenB2ActRows(px, py, rows); if (own) return own; }   // (build2) a chest in reach: open your storage (94-garden-zz-8build2-store.js)
  // where you would stand to do it counts: on the bell's spot the bell comes before the tree whose trunk is as near; and a tree offers each
  // of its moves where you would do it (in front of the trunk: climb; at its side: hide behind it; out under the crown: a nap)
  // (a thing with several places, each its own (a band's pitch: one instrument each, a long bench's seats): only where you would stand counts,
  // or every place is as near as the thing's middle and the first in the list was offered wherever you stood)
  const many = new Map(); for (const r of rows) if (r.stand && r.src) many.set(r.src, (many.get(r.src) || 0) + 1);
  const ds = (r) => !r.stand ? d(r) : r.src === 'tree' || many.get(r.src) > 1 ? Math.hypot(r.stand.x - px, (r.stand.y - py) * 1.3) : Math.min(d(r), Math.hypot(r.stand.x - px, (r.stand.y - py) * 1.3));   // (where you would stand to do it counts: on the bell's spot the bell comes before the tree whose trunk is as near)
  // (vale final fix 1, by kind) a big thing that answers from further off (its reach: the falls) is measured against that reach, and a
  // tree's moves give way to a made thing at about the same distance: trees stand everywhere, and their climb or nap took the prompt
  // from the falls' shower, the notices on a board and the camera's photo
  const dsr = (r) => r.reach > GA_REACH ? ds(r) * GA_REACH / r.reach : ds(r);
  // the way you face counts too: what you walked up to comes before what is at your back (walking up to a log seat by a fire offered
  // "Warm your hands" for the fire behind you; in front of a bench, a nap under the tree beside it). Up to a cell for a thing right behind.
  const h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : null;
  const back = (r) => { if (h == null) return 0; const p = r.stand && r.src === 'tree' ? r.stand : r, vx = p.x - px, vy = p.y - py, n = Math.hypot(vx, vy); if (n < 0.35) return 0; return (1 - (Math.cos(h) * vx + Math.sin(h) * vy) / n) * 0.75; };
  // and what is plainly behind you is not offered at all once you have turned your back on it (north of a log, facing north, it said
  // 'Sit on the log' for the log behind you): turn round and it is offered again. Right on top of it, or carrying, it still counts.
  // (which is done once, for every row there is, by gardenReachRank: 94-garden-zz-7reach.js)
  const score = new Map(); for (const r of rows) { r.sc = dsr(r) + (r.src === 'tree' ? 0.7 : 0) - (r.pri || 0) + back(r); score.set(r, r.sc); }
  // a friend's greeting waits: with a tool out, or with a bed, a stall, a door in front of you, E is for that, however close the friend stands (hold E: the greeting is there)
  if (rows.some(r => r.act === 'friend')) {
    const tool = typeof gardenB2RingTool === 'function' ? gardenB2RingTool() : 'hands', other = (r) => r.act !== 'friend' && r.act !== 'goose' && r.kind !== 'folk' && !r.folk;
    if (rows.some(r => other(r) && (tool !== 'hands' || Math.hypot(r.x - px, r.y - py) > .12 && back(r) < .75))) for (const r of rows) if (r.act === 'friend') { r.sc += 4; score.set(r, r.sc); }
  }
  rows.sort((a, b) => score.get(a) - score.get(b));   // (pri: a wall before the tree that grows against it)
  if (!rows.length) return _gaWaterRows(px, py); if (rows.every(r => r.stranger || r.act === 'friend' || r.src === 'rest')) rows.push(..._gaWaterRows(px, py));   // (neither somebody walking past nor a stone to sit on takes the water away from you)
  return rows;
}
/* ---------- the prompt ---------- */
function _gaPromptEl() {
  const box = _gw && _gw.box; if (!box) return null;
  if (_ga.el && _ga.el.isConnected && _ga.el.parentNode === box) return _ga.el;
  const el = document.createElement('button'); el.type = 'button'; el.className = 'ga-prompt'; el.hidden = true;
  // a click does it; a long press, or a press on the three dots, opens the ring of everything else here (94-garden-zz-7reach.js)
  let t = null, held = false; el.addEventListener('click', (ev) => { ev.stopPropagation(); if (held) { held = false; return; } if (ev.target.closest('.gr-more') && gardenReachRing(true)) return; if (_ga.near) gartActRun(_ga.near.act, _ga.near); });
  el.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); held = false; clearTimeout(t); t = setTimeout(() => { held = gardenReachRing(true); }, 380); }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(k, () => clearTimeout(t));
  box.appendChild(el); _ga.el = el; return el;
}
function _gaWords(r) { if (r.folk || r.b2 || r.house || r.run || r.tide) return r.words || ''; const row = GARDEN_ACTS[r.act]; if (!row) return ''; if (r.down) return 'Set it down'; if (r.boat && typeof gardenHas === 'function' && gardenHas('gear:rowing-boat') < 1) return 'Needs a rowing boat (the tackle shop)'; const v = row.verb; return /the |it$|a |under/.test(v) || !r.name ? v : r.act === 'sit' ? 'Sit on ' + r.name : v; }
/** Once a frame from the walker (cheap: looks round five times a second). */
function gartActFrame() {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  const now = performance.now();
  if (typeof gardenGrowFrame === 'function') gardenGrowFrame(now);   // (Phase 5) bees at the hives and round people, pollen (94-garden-grow-2bees-world.js; throttled inside)
  if (_ga.cur && _ga.cur.doing) {
    const cur = _ga.cur;
    if (!cur.H) { const inner = _gw.node && _gw.node.querySelector('.gd-pl-in'), k = (inner && inner._gplKey) || ''; if (k.startsWith('idle' + cur.wantDir) || now - cur.t0 > 600) { const gpl = _gaMyFigure(); if (gpl) { cur.playT = now; if (cur.row.fetch && _ga.fetch && _ga.fetch.cur === cur) { if (!_ga.fetch.playT) _ga.fetch.playT = now; if (typeof gartActDoingPush === 'function') gartActDoingPush(true); } } if (gpl) cur.H = gartActPlay(gpl, cur.id, { noProp: !!(cur.spot && cur.spot.noProp), skips: cur.skips, leaves: !!(cur.spot && cur.spot.kick === 'leaves'), tree: cur.spot && cur.spot.tree, at: cur.spot && cur.spot.stand }); } }
    _gaTick(now);
    if (cur.row.rubPet) _gaRubTick(cur);
    if (cur.row.fetch) _gaFetchDraw();
  }
  if (!_ga.carry) _gaCarriedSweep(false);
  try { const B = typeof _gh !== 'undefined' && _gh.bubble; if (B) { if (!B._gaP) B._gaP = { x: _gw.px, y: _gw.py }; else if (Math.hypot(_gw.px - B._gaP.x, _gw.py - B._gaP.y) > 2.5) gardenBubbleClose(); } } catch (e) { /* no bubble */ }   // (round 6: a place's bubble closes when you walk off, not at the far side of the vale)
  gardenReachFrame(now);
  if (now - _ga.t < (_ga.near ? 200 : 100)) { if (_ga.near && _ga.el && !_ga.el.hidden) _gaPlace(); return; }
  _ga.t = now;
  if (typeof gardenPairTick === 'function') { try { gardenPairTick(); } catch (e) { console.error('[pair]', e); } }
  const el = _gaPromptEl(); if (!el) return;
  const busy = (_ga.cur && _ga.cur.doing) || !!_bo.on || (typeof _wd !== 'undefined' && !!_wd.talk) || !!_gw.boat || (typeof _gwFishBusy === 'function' && _gwFishBusy()) || (typeof gardenDesignOn === 'function' && gardenDesignOn()) || (typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()) || (typeof gardenWorldCovered === 'function' && gardenWorldCovered());   // (a panel over the world: no prompt on top of it)
  const opts = busy ? [] : _ga.carry ? [{ key: 'carry-down', act: 'carry', name: '', x: _gw.px, y: _gw.py, down: true }] : _gaOptions(gardenReachRank(gartActNearby()));
  // one clear prompt: what you point at or face; everything else here is in the ring (94-garden-zz-7reach.js)
  if (_grx.ring) return;
  const near = gardenReachPick(opts);
  _ga.opts = opts;
  if (!near) { _ga.near = null; el.hidden = true; return; }
  // (the same thing can be somewhere else now: a basket a friend set down while this page was loading keeps its key, so the newest row is
  // always the prompt's, or it stayed over the old spot: critic, 21 Nov)
  const html = gardenReachHtml(near, opts), same = !!_ga.near && _ga.near.key === near.key && _ga.html === html, anew = !_ga.near || _ga.near.key !== near.key || el.hidden; _ga.near = near;
  if (!same) { _ga.html = html; el.innerHTML = html; el.setAttribute('aria-label', _gaWords(near) + ' (E' + (opts.length > 1 ? '; hold E for ' + (opts.length - 1) + ' more' : '') + ')'); }
  el.hidden = false; if (anew) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); } _gaPlace();
}
/** What is in reach, as choices: one per thing and move (the nearest of a bench's two places), the best first. */
const GA_CHOICES = 10;
function _gaOptions(rows) {
  const out = [], seen = new Set();
  // (one choice per thing you would read: two stretches of the same wall both said "Lean on the wall and look out", in the prompt and
  // again under it; the nearest of the same words is the one)
  for (const r of rows) { const k = (r.src || '') + '|' + r.act, w = _gaWords(r); if (seen.has(k) || seen.has('w:' + w)) continue; seen.add(k); seen.add('w:' + w); out.push(r); if (out.length >= GA_CHOICES) break; }
  return out;
}
/** How far over its foot a small thing's picture reaches, in cells, and a little gap: the 'Pick it up' prompt sits just over the thing as drawn
 *  (fix loop 1, 21 Nov 2026: a cell over its foot put it at the chest of whoever stood behind the basket, and it read as theirs). Measured
 *  once per kind of drawing from the picture itself (_GAW_ART, world px, drawn unscaled at the foot), so any carried kind is right. */
const _gaTops = new Map();
function _gaArtTop(art) {
  const W = GARDEN_WORLD, fb = 1.05;
  if (!art || typeof _GAW_ART === 'undefined' || !_GAW_ART[art]) return fb;
  if (_gaTops.has(art)) return _gaTops.get(art);
  let v = fb;
  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden');
    svg.innerHTML = '<g>' + _GAW_ART[art]({}, false, { art }) + '</g>'; document.body.appendChild(svg);
    const bb = svg.firstChild.getBBox(); svg.remove();
    if (bb && bb.height > 0) v = Math.max(0.3, (-bb.y + 7) / W.cellH);   // (its top, and 7 world px of air)
  } catch (e) { v = fb; }
  _gaTops.set(art, v); return v;
}
function _gaPlace() {
  const r = _ga.near, el = _ga.el; if (!r || !el) return;
  // (in 3D: straight up over the thing's own height, not further up the ground behind it)
  const s = window.GardenVale3D && GardenVale3D.on() ? GardenVale3D.over(r) : typeof _ghProject === 'function' ? _ghProject(r.x, r.promptY != null ? r.promptY : r.top != null ? Math.max(r.top + 0.55, r.y - 6) : r.src === 'tree' ? r.y - 3.2 : r.carry ? r.y - _gaArtTop(r.art) : r.y - 1.9) : null; if (!s) return; { const v = s.behind ? 'hidden' : ''; if (el._vis !== v) { el._vis = v; el.style.visibility = v; } if (s.behind) return; }   // (promptY: over a ladder's top, up on its floor)
  // never under the garden's own messages strip at the top (a welcome, a find): below it, and above the thing's foot at most
  // (n-move) the page's sizes are read at most every 600 ms (and when the prompt's words change), not every frame: reading them right after
  // the last frame moved the prompt forced the page to lay itself out again, 7-20 ms of every walking frame with a prompt showing
  const now = performance.now(), G = _ga.geo && now - _ga.geo.t < 600 && _ga.geo.key === r.key + '|' + (_ga.opts ? _ga.opts.length : 0) ? _ga.geo : null;
  const geo = G || (_ga.geo = { t: now, key: r.key + '|' + (_ga.opts ? _ga.opts.length : 0), floor: null });
  let y = s.y; try { if (geo.floor == null) { const m = _gw.box.querySelector('.gd-msgs'), mb = m && m.childElementCount ? m.getBoundingClientRect() : null, bb = mb ? _gw.box.getBoundingClientRect() : null; geo.floor = mb && mb.height ? mb.bottom - bb.top + 34 : 40; }  /* (no messages showing: nothing to read) */ const floor = geo.floor; if (y < floor) { const foot = _ghProject(r.x, r.y); y = Math.min(Math.max(y, floor), foot ? foot.y - 6 : y); } } catch (e) { /* as it was */ }
  // (polish: clear of the HUD and of a catch held up for a moment; the one placer for everything floating, 94-garden-polish-0float.js)
  if (typeof gardenFloatPrompt === 'function') { try { const P = gardenFloatPrompt(el, s.x, y, r, geo); if (P) { s.x = P.x; y = P.y; } } catch (e) { /* its own spot */ } }
  el.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
}
/** E or Space: the prompt's action, if one is showing. Returns true when it did something. */
function gartActInteract() {
  if (typeof gardenRideKey === 'function' && gardenRideKey()) return true;   // (on a train: off at the next stop)
  if (typeof gardenPhysHandsE === 'function' && gardenPhysHandsE()) return true;
  if (_ga.carry && !(_ga.cur && _ga.cur.doing)) { gartActSetDown(); return true; }
  if (_ga.cur && !_ga.cur.doing) { if (performance.now() - _ga.cur.at > 350) gardenActLeave(); return true; }   // (still on your way to it: E again is no second thing; a moment later it is 'no, leave it')
  if (_ga.cur && _ga.cur.doing) { if (_ga.cur.id === 'sit' && typeof p3FireKey === 'function' && p3FireKey()) return true; if (performance.now() - _ga.cur.t0 > 350) gardenActLeave(); return true; }   // (sat by the campfire with a marshmallow to toast: E toasts it, you stay sat)
  if (!(_ga.near && _ga.near.carry) && typeof gardenCarryLost === 'function' && gardenCarryLost()) return true;   // (build phase 1: a friend got it first)
  // (a thing a friend is carrying right beside you, with nothing nearer to do: who has it, in a line, and E does nothing else; the stall
  // or seat a step further on does not open in its place: critic, 21 Nov)
  if (!(_ga.near && _ga.near.carry) && typeof gardenCarryHeldNear === 'function') { const why = gardenCarryHeldNear(_ga.near && _ga.el && !_ga.el.hidden ? _ga.near : null); if (why) { try { gardenToast(why, { icon: 'hand' }); } catch (e) { /* fine */ } return true; } }
  if (!_ga.near || !_ga.el || _ga.el.hidden) { _ga.t = 0; try { gartActFrame(); } catch (e) { /* the next frame */ } }   // (E pressed as you walk up, in the moment before the prompt is drawn: look now, never "Nothing in reach")
  if (!_ga.near || !_ga.el || _ga.el.hidden) return false;
  const near = _ga.near, t0 = performance.now(), done = gartActRun(near.act, near); if (done !== false) setTimeout(() => { if (_grx.heard < t0) gardenSfx('tick', { k: .2 }); }, 90);   // (E is always heard: what has no sound of its own gets a small click)
  return done || !!near.carry;   // (a pick-up refused, someone has it: said in a line, and E does nothing else, never the stall beside it)
}
/* ---------- doing it ---------- */
const _GA_SEL = Object.freeze({ s: { root: '.gpl-root', up: '.gpl-up', head: '.gpl-hd', armL: '.gpl-af.gpl-b', armR: '.gpl-af.is-r', legL: '.gpl-lf.gpl-a', legR: '.gpl-lf.gpl-b', kneeL: '.gpl-kn.is-a', kneeR: '.gpl-kn.is-b' }, e: { root: '.gpl-root', up: '.gpl-up', head: '.gpl-hd', armL: '.gpl-as.gpl-a', armR: '.gpl-as.gpl-b', legL: '.gpl-lg.gpl-a', legR: '.gpl-lg.gpl-b', kneeL: '.gpl-kn.is-a', kneeR: '.gpl-kn.is-b' } });
const _gaComp = new Map();
const _GA_PARTS = Object.freeze(['root', 'up', 'head', 'armL', 'armR', 'legL', 'legR', 'kneeL', 'kneeR']);
function _gaCompileRow(row) {
  const out = [], N = (v) => Math.round(v * 1000) / 1000, E = typeof _PC_EASE !== 'undefined' ? _PC_EASE : {};
  for (const part of _GA_PARTS) {
    const keys = row[part]; if (!keys || typeof _pcTidy !== 'function') continue;
    const T = _pcTidy(keys);
    out.push([part, T.map((k, i) => { const P = k[1], s = P.s == null ? 1 : P.s, sx = (P.sx == null ? 1 : P.sx) * s, sy = (P.sy == null ? 1 : P.sy) * s; const f = { offset: k[0], transform: `translate(${N(P.x || 0)}px,${N(P.y || 0)}px) rotate(${N(P.r || 0)}deg) scale(${N(sx)},${N(sy)})` }; if (i < T.length - 1) f.easing = E[k[2] || 'io'] || E.io || 'ease-in-out'; return f; })]);
  }
  return out;
}
function _gaCompile(id, part, tracks) { const k = id + ':' + part; let c = _gaComp.get(k); if (!c) { c = _gaCompileRow(tracks); _gaComp.set(k, c); } return c; }
/** Play an action's tracks on a drawn figure (yours or a friend's). Returns {anims, props, stop()}. */
function gartActPlay(gpl, id, o) {
  o = o || {};
  const row = GARDEN_ACTS[id], H = { anims: [], panims: [], props: [], timers: [], t0: performance.now() }; if (!row || !gpl) return H;
  const motion = o.motion == null ? _gaMotion() : o.motion, sel = _GA_SEL[row.dir === 'e' || row.dir === 'w' ? 'e' : 's'];
  const play = (phase, tracks, loop) => {
    if (!tracks) return;
    const ms = loop ? tracks.ms || 2000 : row.ms;
    for (const [part, frames] of _gaCompile(id, phase, tracks)) for (const el of gpl.querySelectorAll(sel[part])) {
      try { const a = gardenVisualAnimate(el, frames, { duration: ms, iterations: loop ? Infinity : 1, fill: loop ? 'none' : 'forwards', easing: 'linear' }); if (!motion) { a.pause(); a.currentTime = loop ? 0 : ms; } H.anims.push(a); } catch (e) { /* an old browser stands still */ }
    }
  };
  play('enter', row.enter, false);
  const loopAt = row.music && row.loop && typeof gmLoopAt === 'function' ? gmLoopAt(row.ms, row.loop.ms || 2000) : row.ms;   // (an instrument: the loop starts on the tune's beat, so a bow stroke or a drum hit lands with the note, on every screen)
  if (row.loop && motion) H.timers.push(setTimeout(() => { for (const a of H.anims) { try { a.cancel(); } catch (e) { /* gone */ } } H.anims.length = 0; play('loop', row.loop, true); }, loopAt));
  else if (row.loop && !motion) { /* the end pose holds */ }
  // what it holds
  const prop = row.skim ? _gaSkimProp(o.skips || 3) : row.prop && !o.noProp && GA_PROPS[row.prop];
  if (row.glow) { try { const g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ga-prop ga-p-glow'); g.innerHTML = GA_PROPS.glow; gpl.appendChild(g); H.props.push(g); } catch (e) { /* no glow */ } }
  if (prop) {
    const root = row.propGround ? gpl : gpl.querySelector('.gpl-root') || gpl,   // (a ladder stays on the ground; a held thing moves with the body)
      g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'ga-prop ga-p-' + row.prop); g.innerHTML = prop;
    if (row.propBehind) root.insertBefore(g, root.firstChild); else root.appendChild(g);
    H.props.push(g);
    if (row.prop === 'ducks') _gaDucks(g, H, motion, row.ms);
    if (row.skim) _gaSkimFly(g, H, motion, row.ms, o.skips || 3);
    if (row.bow && motion) { const bw = g.querySelector('.ga-bow'); if (bw) H.timers.push(setTimeout(() => { try { H.panims.push(gardenVisualAnimate(bw, [{ offset: 0, transform: 'translate(4px,3px)' }, { offset: 0.5, transform: 'translate(-5px,-4px)', easing: 'ease-in-out' }, { offset: 1, transform: 'translate(4px,3px)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' })); } catch (e) { /* the bow rests */ } }, row.ms)); }   // the bow saws along its length, with the arm
    if (row.propMove && motion) for (const m of row.propMove) { const el = g.querySelector(m.sel); if (el) H.timers.push(setTimeout(() => { try { H.panims.push(gardenVisualAnimate(el, m.frames, { duration: m.ms, iterations: Infinity, easing: 'ease-in-out' })); } catch (e) { /* it rests */ } }, row.music && typeof gmLoopAt === 'function' ? gmLoopAt(row.ms, m.ms) : row.ms)); }   // a held thing's own parts (a squeezebox's bellows, a drum's tipper), in time with the arms
    if (row.prop === 'swimwater' && motion) { const wd = g.querySelector('.ga-wade'); if (wd) try { H.panims.push(gardenVisualAnimate(wd, [{ offset: 0, opacity: 0 }, { offset: 0.06, opacity: 1 }, { offset: 0.3, opacity: 1 }, { offset: 0.4, opacity: 0 }, { offset: 1, opacity: 0 }], { duration: row.ms, fill: 'forwards' })); } catch (e) { /* no wading ring */ } }
    if (row.prop === 'swimwater') { if (motion) { try { H.panims.push(gardenVisualAnimate(g.querySelector('.ga-swim') || g, [{ offset: 0, opacity: 0 }, { offset: 0.2, opacity: 0 }, { offset: 0.42, opacity: 1 }, { offset: 1, opacity: 1 }], { duration: row.ms, fill: 'forwards' })); } catch (e) { /* shows at once */ } } }
  }
  if (row.under && GA_PROPS[row.under]) { try { const root = gpl.querySelector('.gpl-root') || gpl, g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ga-prop ga-p-' + row.under); g.innerHTML = GA_PROPS[row.under]; root.insertBefore(g, root.firstChild); H.props.push(g); if (motion) H.panims.push(gardenVisualAnimate(g, [{ offset: 0, opacity: 0 }, { offset: 0.7, opacity: 0 }, { offset: 1, opacity: 1 }], { duration: row.ms, fill: 'forwards' })); } catch (e) { /* no shadow */ } }   // (something drawn under the body, in its own frame: a lying figure's shadow on the grass)
  if (row.kick && o.leaves) _gaLeafBurst(gpl, H, motion, row.ms);
  if (row.hideBehind && o.tree && o.at) _gaBarkFront(gpl, H, o.tree, o.at);
  H.stop = () => { for (const t of H.timers) clearTimeout(t); for (const a of H.anims.concat(H.panims)) { try { a.cancel(); } catch (e) { /* gone */ } } for (const g of H.props) { try { if (g.parentNode) g.parentNode.removeChild(g); if (g.destroy) g.destroy(); } catch (e) { /* gone */ } } H.anims.length = 0; H.props.length = 0; };
  return H;
}
function _gaFace(deg) {
  if (deg == null) return;
  if (typeof _gmv !== 'undefined') { _gmv.want = deg; _gmv.h = deg; const D = _gmvDrawing(deg); _gmv.sx = D.sx; _gmv.mirror = D.mirror; _gmv.face = D.mirror; }
  if (typeof _GPL !== 'undefined') _GPL.dir = (typeof _gmvDrawing === 'function' ? _gmvDrawing(deg).dir : 's');
  if (typeof _gw !== 'undefined') { const c = Math.cos(deg * Math.PI / 180); if (Math.abs(c) > 0.3) _gw.face = c > 0 ? 1 : -1; }
}
function _gaDirDeg(row, spot) { return spot && spot.deg != null ? spot.deg : row.dir === 'n' ? -90 : row.dir === 'e' ? 0 : row.dir === 'w' ? 180 : 90; }
function gartActRun(id, spot) {
  if (spot && spot.house) return typeof gardenHouseGo === 'function' && gardenHouseGo(spot);   // in at your house's door (94-garden-house-2room.js)
  if (spot && typeof spot.run === 'function') return spot.run(spot) !== false;   // a row that brings its own action (folk3: a game's own move: Found you!, Dig, Join in; after dark's pick-ups: 94-garden-zz-afterdark-1kit.js)
  if (spot && spot.folk) return typeof gardenFolkTalkTo === 'function' && gardenFolkTalkTo(spot.folk);   // one of the vale's folk (94-garden-wonder-0vale-folk.js)
  if (spot && spot.b2) return !!spot.b2(spot);   // (build2) a row of its own: open your storage at a chest
  if (spot && spot.tide) return typeof gardenTideRun === 'function' && gardenTideRun(spot);   // the shore (94-garden-tide-3comb.js): it walks there and does the move itself
  const row = GARDEN_ACTS[id]; if (!row || typeof _gw === 'undefined' || !_gw.on || _gw.boat) return false;   // (out on the water in your boat: the oars are your only move)
  gartActStop();
  if (spot && spot.boat) {   // the boat: your own rowing boat takes you out on the water (the boat game); without one, say where to get one
    const go = () => { if (GARDEN_MAP6 && typeof gardenSeaBoard === 'function' && gardenHas('gear:rowing-boat') > 0 && gardenSeaBoard('rowing')) { _gaFirst({ id, row }); return; } /* (E is the oars themselves; a click on her still asks: the water, or a friend) */ if (typeof gardenBoatAsk === 'function' && gardenBoatAsk()) { _gaFirst({ id, row }); return; } try { gardenToast('You need a rowing boat of your own. The tackle shop has one.'); } catch (e) { /* fine */ } };
    if (!gardenWalkToPoint(spot.stand, go, { radius: 1.6 })) go();
    return true;
  }
  if (spot && gartActTaken(spot)) { try { gardenToast(GARDEN_ACTS[spot.act] && GARDEN_ACTS[spot.act].seat == null && !spot.seated ? 'Someone is already there.' : 'Someone is already sitting there.'); } catch (e) { /* fine */ } return false; }   // (one person to a seat)
  if (row.carry && spot && spot.carry && typeof gardenCarryWhy === 'function') { const why = gardenCarryWhy(spot.src); if (why) { if (!(typeof gardenCarryLost === 'function' && gardenCarryLost())) try { gardenToast(why, { icon: 'hand' }); } catch (e) { /* fine */ } return false; } }   // (build phase 1: one person carries a thing at a time)
  spot = _gaStandClear(spot);   // (a move done standing, never on top of a friend: warming your hands at a fire stood you on a friend sat on the log)
  if (_ga.carry && !row.carry) gartActSetDown();   // (you put down what you carry to do something else)
  if (row.rubPet && typeof _ptwFree === 'function' && !_ptwFree(_gw.px + GA_RUB_AT[0], _gw.py + GA_RUB_AT[1])) { try { if (!_ga.quiet) gardenToast('Not here: your pet needs open ground beside you to roll over.'); } catch (e) { /* fine */ } return false; }   // (never on a wall, a step or a thing: pets do not stand on props)
  if (row.lying && !(spot && spot.stand) && !gartActGroundClear(_gw.px, _gw.py)) { try { gardenToast('Not here. Find some grass, or the beach, to lie down on.'); } catch (e) { /* fine */ } return false; }
  if (typeof gartEmoteStop === 'function') gartEmoteStop();
  const cur = _ga.cur = { id, row, spot: spot || null, doing: false, at: performance.now(), lift: row.seat != null ? _gaSeatLift(row) : spot && spot.lift ? spot.lift : 0, t0: 0, fxT: 0, fxI: 0 };
  const start = () => { if (_ga.cur !== cur) return; if (spot && spot.hop && !cur.back && typeof gardenLeapGo === 'function' && !_lp.r) { cur.back = { x: _gw.px, y: _gw.py }; gardenLeapGo({ kind: 'leap', x: spot.stand.x, y: spot.stand.y, h: 0 }); const wait = () => { if (_lp.r) { requestAnimationFrame(wait); return; } if (_ga.cur === cur) _gaStart(cur); }; wait(); return; } _gaStart(cur); };   // (hop: somewhere you cannot walk to, and back the same way)
  if (spot && spot.stand && !spot.seated && typeof _gwFree === 'function' && !_gwFree(spot.stand.x, spot.stand.y) && typeof _gwNearestFreePt === 'function') {   // a place you cannot stand on: the nearest place you can
    const f = _gwNearestFreePt(spot.stand.x, spot.stand.y, 2.6); if (f) { spot = Object.assign({}, spot, { stand: { x: f.x, y: f.y } }); cur.spot = spot; }
  }
  if (spot && spot.stand) {
    const W = GARDEN_WORLD, far = Math.hypot((spot.stand.x - _gw.px) * W.cellW, (spot.stand.y - _gw.py) * W.cellH);
    if (far < 14 || Math.hypot(spot.stand.x - _gw.px, spot.stand.y - _gw.py) < (spot.hop ? 3.4 : spot.seated ? 1.2 : 0.8)) start();   /* (a seat's front edge is inside the bench's own footing: you step back on to it from just in front) */
    else if (!gardenWalkToPoint(spot.seated && typeof _gwFree === 'function' && !_gwFree(spot.stand.x, spot.stand.y) && typeof _gwNearestFreePt === 'function' ? (_gwNearestFreePt(spot.stand.x, spot.stand.y + 0.3, 2.6) || spot.stand) : spot.stand, (ok) => { if (ok !== false) start(); }, { radius: spot.hop ? 2.8 : 1.6 })) { _ga.cur = null; try { gameDeny(null, { say: 'You cannot get there.' }); } catch (e) { /* fine */ } return false; }
  } else start();
  return true;
}
function _gaStart(cur) {
  const row = cur.row, spot = cur.spot;
  // on the spot: the feet go exactly where the thing wants them (a seat's front edge), the figure faces the right way, standing still
  if (spot && spot.stand && (row.hold || cur.lift || spot.noProp || Math.hypot(spot.stand.x - _gw.px, spot.stand.y - _gw.py) < 1.2)) { _gw.px = spot.stand.x; _gw.py = spot.stand.y; if (!cur.lift && !spot.seated && typeof _gwNearestFreePt === 'function') { const f = _gwNearestFreePt(_gw.px, _gw.py, 0.4); if (f && Math.hypot(f.x - _gw.px, f.y - _gw.py) < 0.4) { _gw.px = f.x; _gw.py = f.y; } }  /* (on its own feet: never inside what blocks walking, or the walker nudges you out and that ends it) */ if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; } }
  if (!(spot && spot.stand) && typeof _gwFree === 'function' && !_gwFree(_gw.px, _gw.py) && typeof _gwNearestFreePt === 'function') { const f = _gwNearestFreePt(_gw.px, _gw.py, 1); if (f) { _gw.px = f.x; _gw.py = f.y; if (typeof _GPL !== 'undefined') { _GPL.lastX = f.x; _GPL.lastY = f.y; } } }   // (round 4: on the spot, where the walker would nudge you anyway, so the nudge does not end it at once)
  _gw.path = []; _gw.then = null; _gw.spd = 0; _gw.moving = false;
  _gaFace(_gaDirDeg(row, spot));
  if (typeof _GPL !== 'undefined') { _GPL.pose = ''; _GPL.until = 0; }
  try { if (typeof _gwBody === 'function') _gwBody(); } catch (e) { /* no walker */ }
  cur.doing = true; cur.t0 = performance.now(); cur.x = _gw.px; cur.y = _gw.py;
  // the figure is redrawn for its new way round by the walker: gartActFrame plays on that drawing once it is showing
  cur.wantDir = row.dir === 'n' ? 'n' : row.dir === 'e' || row.dir === 'w' ? 'e' : 's';
  if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; }
  if (row.sound) { try { gardenSfx(row.sound); } catch (e) { /* no such sound: quiet */ } }
  if (row.skim) _gaSkim(cur);
  if (spot && spot.src === 'water') _ga.wt++;
  if (row.shake) _gaShake(cur);
  if (row.kick && spot) _gaKick(cur);
  if (row.carry && spot && spot.carry) _gaPick(cur);
  if (row.fetch) _gaFetch(cur);
  if (row.rubPet) { try { const P = typeof gpPetMe === 'function' ? gpPetMe() : null; if (P) { if (P.clipH) { try { P.clipH.stop(true); } catch (e) { /* gone */ } P.clipH = null; } if (typeof _plPropsDrop === 'function') _plPropsDrop(P); P.lifeCur = null; P.lifeHold = 0; P.busy = 0; P.cb = null; P.tx = null; P.perch = null; } } catch (e) { /* no pet */ } }   // (whatever row it was playing, it drops it and comes to your hand)
  // (2.74.2) told after the extras above, so the first whole state already has the stick's throw, the thing in your arms, the ball
  _gaTell(cur.id, spot && spot.stand ? _gw.px : null, spot && spot.stand ? _gw.py : null);
  if (row.use && typeof gardenLiveFx === 'function' && (row.use === 'bell' || row.use === 'wish')) { try { const on = spot && Number.isFinite(spot.x) && Number.isFinite(spot.y) ? spot : { x: _gw.px, y: _gw.py }; gardenLiveFx('use', row.use, { x: Math.floor(on.x), y: Math.floor(on.y) });   /* (at the thing itself: the wish shows over the well's mouth on their screen, not beside it) */ } catch (e) { /* alone */ } }
  if (row.music || row.prop === 'fiddle' || row.fiddle) { _gaResync(); if (typeof gardenMusicStart === 'function') gardenMusicStart(cur); }   // (an instrument: its place at the pitch is drawn empty, and you join the tune, 94-garden-zz-7act-3music.js)
  if (row.clouds) _gaSky(cur, true);
  if (row.play && typeof gardenPlayDid === 'function') gardenPlayDid(row.play);
  _gaFirst(cur);
  if (spot && String(spot.src || '').startsWith('fair:') && typeof gardenFairUse === 'function') { try { gardenFairUse(cur, spot); } catch (e) { console.error('[fair]', e); } }   // (p7fair) a piece of the travelling fair: its game, its ride, its stall (94-garden-zz-8fair-1core.js)
  if (cur.id === 'read' && spot && spot.kind === 'notice-board' && typeof gardenNoticeRead === 'function') { try { gardenNoticeRead(spot); } catch (e) { /* the notices as ever */ } }   // (p7fair) the fair's poster, the week before
  const over = () => { if (_ga.cur !== cur) return; if (row.play && typeof gardenPairAgain === 'function' && gardenPairAgain(cur)) { cur.endT = setTimeout(over, row.ms); return; } gartActStop(true); if (row.then && GARDEN_ACTS[row.then]) _gaThen(row.then, cur); };
  if (!row.hold) cur.endT = setTimeout(over, (_gaMotion() ? row.ms : 1200) + 60);
  if (row.nap) cur.endT = setTimeout(() => { if (_ga.cur === cur) { gartActStop(true); try { gardenToast('You wake up with a stretch.'); } catch (e) { /* fine */ } } }, row.nap);
  if (_ga.el) _ga.el.hidden = true;
  _grx.held = null;
}
/** One action straight into the next, in the same place (up the trunk, then turn and sit on the branch). */
function _gaThen(id, prev) {
  const row = GARDEN_ACTS[id], cur = _ga.cur = { id, row, spot: prev.spot ? Object.assign({}, prev.spot, { stand: { x: _gw.px, y: _gw.py }, deg: null }) : null, doing: false, at: performance.now(), lift: row.seat != null ? _gaSeatLift(row) : 0, t0: 0, fxT: 0, fxI: 0, chained: true };
  _gaStart(cur);
}
function _gaMyFigure() {
  const n = _gw && _gw.node; if (!n) return null;
  const inner = n.querySelector('.gd-pl-in'); const body = inner && inner._nativePlayerCurrent ? inner._nativePlayerCurrent.node : inner;
  return (body && body.querySelector('.gpl')) || n.querySelector('.gpl');
}
/** Things that happen in the world while you do it (splashes, a coin's glow, drips). Runs from gartActFrame. */
function _gaTick(now) {
  const cur = _ga.cur, fx = cur.row.fx; if (!fx || !window.GardenNativeActions || !_gaMotion()) return;
  const t = now - cur.t0, W = GARDEN_WORLD, deg = _gaDirDeg(cur.row, cur.spot) * Math.PI / 180;
  const sp = fx.spot && cur.spot && Number.isFinite(cur.spot.x) ? cur.spot : null;   // (fixed to the thing used: the pump's spout)
  if (sp && sp.spout) {   // (the spout its painter drew: the water falls from it into what is under it)
    const o = sp.spout, at2 = (k) => GardenNativeActions.effect(fx.kind, o.x * W.cellW, W.sky + o.to * W.cellH + k, { width: fx.width || 24, from: W.sky + o.y * W.cellH });
    if (fx.every) { if (t - cur.fxT > fx.every) { cur.fxT = t; at2(cur.fxI++ % 3); } }
    else if (fx.at && cur.fxI < fx.at.length && t > fx.at[cur.fxI] * cur.row.ms) { at2(cur.fxI); cur.fxI++; }
    return;
  }
  const sy = sp && fx.mouth != null && Number.isFinite(sp.top) && sp.top < sp.y ? sp.top + (sp.y - sp.top) * fx.mouth : sp ? sp.y + fx.spot[1] : 0;   // (into the thing as drawn: a well's mouth)
  const at = (k) => sp ? GardenNativeActions.effect(fx.kind, (sp.x + fx.spot[0]) * W.cellW, W.sky + sy * W.cellH + k, { width: fx.width || 24 }) : GardenNativeActions.effect(fx.kind, (_gw.px + Math.cos(deg) * 0.7) * W.cellW, W.sky + (_gw.py + Math.sin(deg) * 0.5 + (fx.dy || 0)) * W.cellH + k, { width: fx.width || 24 });
  if (fx.every) { if (t - cur.fxT > fx.every) { cur.fxT = t; at(cur.fxI++ % 3); } }
  else if (fx.at && cur.fxI < fx.at.length && t > fx.at[cur.fxI] * cur.row.ms) { at(cur.fxI); cur.fxI++; }
}
function gartActStop(done) {
  const cur = _ga.cur; if (!cur) return;
  _ga.cur = null; clearTimeout(cur.endT); if (cur.back) { const b = cur.back; setTimeout(() => { if (!_ga.cur && typeof _lp !== 'undefined' && !_lp.r && _gw.on && Math.hypot(b.x - _gw.px, b.y - _gw.py) < 6) gardenLeapGo({ kind: 'leap', x: b.x, y: b.y, h: 0 }); }, 0); }
  if (cur.row.clouds) _gaSky(cur, false);
  if (cur.row.fetch) _ga.fetch = null;
  if (cur.row.music || cur.row.prop === 'fiddle') { setTimeout(_gaResync, 0); if (typeof gardenMusicStop === 'function') gardenMusicStop(cur); }
  if (cur.row.rubPet) { try { const P = gpPetMe(); if (P && P.root && P.root._pcH && cur.rubH === P.root._pcH) petClipStop(P.root); } catch (e) { /* no pet */ } }
  if (cur.H && cur.H.stop) cur.H.stop();
  // a held move that ends where you stand (a nap's time is up, you stand up from a seat): friends hear at once, at the next quarter second,
  // not when the next "where I am" falls due (their copy of you lay asleep five seconds after you had stood up)
  if (cur.doing && cur.row.hold && typeof _gly !== 'undefined') _gly.atAt = 0;
  if (cur.row.after && done && window.GardenNativeActions && _gaMotion()) { const W = GARDEN_WORLD; for (let i = 0; i < 6; i++) setTimeout(() => { try { GardenNativeActions.effect('water', _gw.px * W.cellW, W.sky + _gw.py * W.cellH, { width: 16 }); } catch (e) { /* fine */ } }, i * 450); }
  if (cur.doing) { try { if (typeof _gwBody === 'function') _gwBody(); } catch (e) { /* fine */ } }
}
/** The walker moved: whatever you were doing ends (a seat, a lie-down). Walking up to the thing does not. */
function gartActMoved() { const cur = _ga.cur; if (cur && cur.doing && typeof _gw !== 'undefined' && Math.hypot(_gw.px - cur.x, _gw.py - cur.y) > 0.08) gartActStop(); }
/* ---------- the little extras ---------- */
function _gaSkim(cur) {
  const n = cur.skips || (cur.skips = (cur.spot && cur.spot.skips) || (typeof gardenGameSkips === 'function' && gardenGameSkips(cur)) || 1 + Math.floor(coRand('skim', Math.floor(gardenSeconds())) * 7)), deg = _gaDirDeg(cur.row, cur.spot) * Math.PI / 180;   // (spot.skips: a league throw says how it went, 94-garden-tide-b-skim.js; folk3: in a game of skimming, how well you timed it)
  coBoth('skim', [Math.min(20, n), Math.round(deg * 100), _gw.px.toFixed(1), _gw.py.toFixed(1)].join(',')); _gaSkimSeen(n, deg, _gw.px, _gw.py);
  if (cur.spot && typeof cur.spot.onSkips === 'function') { setTimeout(() => { try { cur.spot.onSkips(n); } catch (e) { console.error('[garden skim]', e); } }, 900 + n * 240 + 300); return; }   // (a league throw: the board says how it went)
  setTimeout(() => { try { gardenToast(n === 1 ? 'Plop. One skip.' : `${n} skips!`); } catch (e) { /* fine */ } try { const g = _gdG(); const best = Object.keys(g.disc).filter(k => k.startsWith('act.skim.')).map(k => Number(k.slice(9))).reduce((a, b) => Math.max(a, b), 0); if (n > best) { g.disc['act.skim.' + n] = _gdToday(); _gdSave(); if (best) gardenToast(`Your best yet: ${n} skips.`); } } catch (e) { /* fine */ } }, 900 + n * 240 + 300);
}
coBothOn('skim', (v) => { const a = v.split(',').map(Number); if (a.length === 4 && a.every(Number.isFinite) && a[0] > 0 && a[0] <= 20) _gaSkimSeen(a[0], a[1] / 100, a[2], a[3]); });   // (a friend counts the skips too)
function _gaSkimSeen(n, deg, px, py) {
  const W = GARDEN_WORLD;
  for (let i = 0; i < n; i++) setTimeout(() => {
    if (!window.GardenNativeActions) return;
    const d = 1.6 + i * 1.1 - i * i * 0.04, x = px + Math.cos(deg) * d, y = py + Math.sin(deg) * d * 0.7;
    try { if (typeof gardenWaterContainsPoint === 'function' && !gardenWaterContainsPoint(x, y)) return; GardenNativeActions.effect('water', x * W.cellW, W.sky + y * W.cellH, { width: 22 - i * 2 }); } catch (e) { /* fine */ }
  }, 900 + i * (260 - i * 18));
}
/** (round 6) What comes out of a shaken tree, as things of the world: leaves trembling round the crown's edge while you shake, more leaves
 * spinning down, and three apples that drop from the crown, bounce on the grass round your feet and lie there a while (then fade). */
function _gaShakeFall(b) {
  if (typeof gardenWorldAdd !== 'function') return;
  const W = GARDEN_WORLD, cx = (b.x0 + b.x1) / 2, cy = b.y1, t0 = performance.now(), A = typeof GARDEN_ACTOR_SCALE === 'number' ? GARDEN_ACTOR_SCALE : 1;
  const apple = `<g transform="scale(${A})"><ellipse cx="0" cy="0.8" rx="3.4" ry="1.1" fill="#1a1408" opacity="0.25"/><circle cx="0" cy="-2.6" r="2.9" fill="#d8452a" stroke="#7a1e10" stroke-width="0.5"/><ellipse cx="-1" cy="-3.6" rx="0.9" ry="0.6" fill="#ffd0b0" opacity="0.8"/><path d="M0 -5.4l0.6 -1.6" stroke="#4a3018" stroke-width="0.6"/><path d="M0.6 -6.4q2 -1 2.6 0.4q-1.6 0.6 -2.6 -0.4z" fill="#5a9a3a"/></g>`;
  const leaf = (c) => `<g transform="scale(${A})"><path d="M-2.6 0Q0 -2 2.6 0Q0 2 -2.6 0z" fill="${c}" stroke="#2f5a22" stroke-width="0.3"/></g>`;
  const items = [];
  for (let i = 0; i < 3; i++) items.push({ svg: apple, x0: cx + (i - 1) * 0.55 + 0.1, from: 58 + i * 7, to: cy + 0.25 + (i % 2) * 0.22, at: 260 + i * 330, fall: 520, stay: 9000, x1: cx + (i - 1) * 0.75 + 0.2 });
  for (let i = 0; i < 9; i++) items.push({ svg: leaf(i % 3 ? '#5a8a3a' : '#8ab84a'), x0: cx + (i - 4) * 0.28, from: 50 + (i * 13) % 26, to: cy + 0.1 + (i % 4) * 0.15, at: 120 + i * 140, fall: 1500 + (i % 3) * 300, stay: 1600, x1: cx + (i - 4) * 0.4 + Math.sin(i) * 0.4, leaf: true });
  for (const it of items) {
    try {
      gardenWorldAdd({ id: 'ga-shakefall', x: it.x0, y: it.to, z: it.to, lift: it.from, ground: false, svg: it.svg,
        update(dt, Sp) {
          const t = performance.now() - t0 - it.at;
          if (t > it.fall + it.stay) { Sp.remove(); return; }
          if (t < 0) { Sp.lift = 4000; return; }   // (not yet: out of sight above)
          const k = Math.min(1, t / it.fall);
          if (it.leaf) { Sp.x = it.x0 + (it.x1 - it.x0) * k + Math.sin(t / 160) * 0.12; Sp.lift = it.from * (1 - k); }
          else { const bounce = k < 1 ? 0 : Math.max(0, Math.sin(Math.min(1, (t - it.fall) / 360) * Math.PI)) * 5 * Math.max(0, 1 - (t - it.fall) / 360); Sp.x = it.x0 + (it.x1 - it.x0) * Math.min(1, t / (it.fall + 360)); Sp.lift = it.from * (1 - k * k) + bounce; }
          if (t > it.fall + it.stay - 400 && Sp.node) Sp.node.setAttribute('opacity', String(Math.max(0, (it.fall + it.stay - t) / 400).toFixed(2)));
        } });
    } catch (e) { /* a quiet shake */ }
  }
}
const GA_SHAKE_LUCK = Object.freeze([[0.62, 'An apple thumps down into the grass.'], [0.78, 'A bee comes out, cross, and buzzes off.'], [0.9, 'A little bird\'s nest is up there. You leave it be.'], [1, 'A coin drops out of the leaves! Somebody hid it there.']]);
coBothOn('shake', (v) => {   // (your friend shook it: the same things fall for you)
  const a = v.split(',').map(q => Number(q) / 100), L = GA_SHAKE_LUCK[a[0]]; if (a.length !== 4 || !a.every(Number.isFinite) || !L || typeof _gw === 'undefined' || Math.hypot(a[1] - _gw.px, a[3] - _gw.py) > 18 || Math.abs(a[2] - a[1]) > 12) return;
  if (_gaMotion()) _gaShakeFall({ x0: a[1], x1: a[2], y1: a[3] }); setTimeout(() => gardenToast(L[1]), 1300);
});
function _gaShake(cur) {
  const W = GARDEN_WORLD, b = cur.spot && cur.spot.tree;
  if (window.GardenNativeActions && b && _gaMotion()) for (let i = 0; i < 4; i++) setTimeout(() => { try { GardenNativeActions.effect('harvest', ((b.x0 + b.x1) / 2 + (i - 1.5) * 0.4) * W.cellW, W.sky + (b.y1 - 2.2) * W.cellH, { width: 40 }); } catch (e) { /* fine */ } }, 200 + i * 260);
  if (b && _gaMotion()) _gaShakeFall(b);
  const r = coRand('shake|' + Math.floor(_gw.px) + ',' + Math.floor(_gw.py), Math.floor(gardenSeconds() / 5)), luck = GA_SHAKE_LUCK.find(l => r <= l[0]); if (b) coBoth('shake', [GA_SHAKE_LUCK.indexOf(luck), b.x0, b.x1, b.y1].map(q => Math.round(q * 100)).join(','));
  setTimeout(() => { try { gardenToast(luck[1]); } catch (e) { /* fine */ } if (luck === GA_SHAKE_LUCK[1] && typeof gartEmoteRun === 'function') { try { gartEmoteRun('startled', { quiet: true }); } catch (e) { /* fine */ } } }, 1300);
}
/** The ducks swim in from further out (each from its own side), then dabble, tails up, where the crumbs fell. */
function _gaDucks(g, H, motion, ms) {
  // and fish: dark shapes come up under the crumbs and nose about
  g.querySelectorAll('.ga-fish').forEach((el, i) => { if (!motion) { el.setAttribute('opacity', '1'); return; } try { H.panims.push(gardenVisualAnimate(el, [{ offset: 0, opacity: 0 }, { offset: 0.2 + i * 0.08, opacity: 0 }, { offset: 0.4 + i * 0.08, opacity: 1 }, { offset: 1, opacity: 1 }], { duration: ms, fill: 'forwards' })); } catch (e) { el.setAttribute('opacity', '1'); } });
  const ducks = [...g.querySelectorAll('.ga-duck')];
  ducks.forEach((el, i) => {
    const tf = el.getAttribute('transform') || '', m = /translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)/.exec(tf), x = m ? Number(m[1]) : 0, y = m ? Number(m[2]) : 0, fx = x + (i - 1) * 70 + (i === 1 ? 30 : 0), fy = y - 60 - i * 12;
    if (!motion) return;
    try {
      H.panims.push(gardenVisualAnimate(el, [{ offset: 0, transform: `translate(${fx}px,${fy}px)`, opacity: 0 }, { offset: 0.08, transform: `translate(${fx}px,${fy}px)`, opacity: 1 }, { offset: 0.42 + i * 0.06, transform: `translate(${x}px,${y}px)`, opacity: 1, easing: 'ease-out' }, { offset: 1, transform: `translate(${x + (i - 1) * 4}px,${y + 3}px)`, opacity: 1 }], { duration: ms, fill: 'forwards', easing: 'linear' }));
      const h = el.querySelector('.ga-duck-h'); if (h) H.panims.push(gardenVisualAnimate(h, [{ offset: 0, transform: 'rotate(0deg)' }, { offset: 0.5 + i * 0.05, transform: 'rotate(0deg)' }, { offset: 0.6 + i * 0.05, transform: 'rotate(75deg)' }, { offset: 0.72 + i * 0.05, transform: 'rotate(0deg)' }, { offset: 0.84, transform: 'rotate(75deg)' }, { offset: 1, transform: 'rotate(0deg)' }], { duration: ms, fill: 'forwards' }));
    } catch (e) { /* they just sit there */ }
  });
}
/** Hiding (round 4): the trunk's own near side, solid bark drawn in front of your body from the ground to above your head, so most of
 * you is really behind it (the tree's picture fades as it always does when you are under its crown; this does not). Figure units. */
function _gaBarkFront(gpl, H, b, at) {
  const S = typeof GW_SCALE === 'number' ? GW_SCALE : 0.592, W = GARDEN_WORLD, u = W.cellW / S, cx = ((b.x0 + b.x1) / 2 - at.x) * u, hw = Math.max(9, (b.x1 - b.x0) / 2 * u * 0.92), N = (v) => Math.round(v * 10) / 10;
  let g; try { g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); } catch (e) { return; }
  const L = cx - hw, R = cx + hw;
  g.setAttribute('class', 'ga-prop ga-bark');
  g.innerHTML = `<path d="M${N(L - 3)} 6Q${N(L)} 0 ${N(L + 1)} -8L${N(L + 2)} -96L${N(R - 1)} -96L${N(R)} -8Q${N(R + 1)} 0 ${N(R + 5)} 6z" fill="#6e4e32"/>`
    + `<path d="M${N(L + 2)} -96L${N(L + 1)} -8Q${N(L)} 0 ${N(L - 3)} 6L${N(L + hw * 0.7)} 6L${N(L + hw * 0.6)} -96z" fill="#5a3e26"/>`
    + `<path d="M${N(R - 4)} -96L${N(R - 3)} -8Q${N(R - 2)} 2 ${N(R + 2)} 6" stroke="#9a7650" stroke-width="2.2" fill="none" opacity="0.8"/>`
    + `<path d="M${N(cx - hw * 0.3)} -88q-1.5 18 0.5 34M${N(cx + hw * 0.25)} -70q1.2 16 -0.5 30M${N(cx - hw * 0.1)} -36q-1 12 0.8 22" stroke="#3e2a18" stroke-width="1" fill="none" opacity="0.6"/>`
    + `<path d="M${N(cx - hw * 0.6)} -60q3 -2 5 1" stroke="#3e2a18" stroke-width="1.1" fill="none" opacity="0.5"/><ellipse cx="${N(cx)}" cy="4" rx="${N(hw + 6)}" ry="3" fill="#1a1408" opacity="0.18"/>`;
  gpl.appendChild(g); H.props.push(g);
}
/** The leaf pile bursts (round 3: big enough to see): two dozen leaves fly up and out from where it lay, in front of your feet, turn over and
 * flutter down round you; they are drawn with the figure, so they are always in front of the grass. Reduced motion: none. */
function _gaLeafBurst(gpl, H, motion, ms) {
  if (!motion) return;
  let g; try { g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); } catch (e) { return; }
  const C = ['#c8642a', '#e0a038', '#a8441e', '#d8862e', '#b8742a', '#e8b848'], N = 26, x0 = 0, y0 = 22;
  g.setAttribute('class', 'ga-prop ga-leafburst');
  g.innerHTML = _GA_K(N, (i) => `<g class="ga-lf ga-lf-${i}" style="transform-origin:${x0}px ${y0}px" opacity="0"><ellipse cx="${x0}" cy="${y0}" rx="${3.4 + (i % 3) * 0.8}" ry="${1.8 + (i % 2) * 0.5}" fill="${C[i % C.length]}" stroke="#6a3010" stroke-width="0.35"/><path d="M${x0 - 2.6} ${y0}h5.2" stroke="#7a3a12" stroke-width="0.4" opacity="0.7"/></g>`).join('');
  gpl.appendChild(g);
  const t0 = 0.33, dur = ms * 2.6;
  setTimeout(() => { try { if (g.parentNode) g.parentNode.removeChild(g); if (g.destroy) g.destroy(); } catch (e) { /* gone */ } }, dur + 80);   // (it outlives the kick: the leaves are still coming down as you walk off)
  g.querySelectorAll('.ga-lf').forEach((el, i) => {
    const a = -Math.PI / 2 + (i / N - 0.5) * 2.6 + Math.sin(i * 7.3) * 0.25, d = 26 + (i * 37 % 40), up = 30 + (i * 53 % 36);
    const xt = Math.cos(a) * d * 1.5, yp = -up, yl = 4 + (i * 29 % 22), spin = (i % 2 ? 1 : -1) * (300 + i * 23);
    const k = (f) => t0 / 2.6 + f * (1 - t0 / 2.6);
    try { (gardenVisualAnimate(el, [{ offset: 0, opacity: 0, transform: 'translate(0px,0px) rotate(0deg)' }, { offset: k(0), opacity: 1, transform: 'translate(0px,0px) rotate(0deg)' },
      { offset: k(0.22), opacity: 1, transform: `translate(${xt * 0.6}px,${yp}px) rotate(${spin * 0.4}deg)`, easing: 'ease-out' },
      { offset: k(0.6), opacity: 1, transform: `translate(${xt * 0.85 + 6}px,${yp * 0.45}px) rotate(${spin * 0.8}deg)` },
      { offset: k(0.9), opacity: 1, transform: `translate(${xt - 4}px,${yl}px) rotate(${spin}deg) scale(1,0.6)` },
      { offset: 1, opacity: 0, transform: `translate(${xt - 4}px,${yl}px) rotate(${spin}deg) scale(1,0.6)` }], { duration: dur, fill: 'forwards', easing: 'linear' })); } catch (e) { /* no flight */ }
  });
}
/** The skimmed stone, big enough to follow: it leaves the hand, skips n times out over the water (each skip a ring that spreads), and sinks. */
function _gaSkimPts(n) { const out = []; let y = -40, x = 10; for (let i = 0; i < n; i++) { y -= 62 - i * 5; x += 6 - i * 3; out.push([x, y]); } return out; }
function _gaSkimProp(n) {
  const P = _gaSkimPts(n);
  return P.map(([x, y], i) => `<ellipse class="ga-skr ga-skr-${i}" style="transform-origin:${x}px ${y}px" cx="${x}" cy="${y}" rx="${14 - i}" ry="${4.4 - i * 0.3}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0"/>`).join('')
    + '<g class="ga-sks" opacity="0"><ellipse cx="0" cy="0" rx="4.4" ry="2.6" fill="#8a867c" stroke="#3a3830" stroke-width="0.8"/><ellipse cx="-1" cy="-0.8" rx="2" ry="1" fill="#c8c4b8"/></g>';
}
function _gaSkimFly(g, H, motion, ms, n) {
  if (!motion) return;
  const P = _gaSkimPts(n), st = g.querySelector('.ga-sks'), t0 = 0.36, span = 0.5;
  const ts = P.map((_, i) => t0 + span * (1 - Math.pow(0.72, i + 1)) / (1 - Math.pow(0.72, n)));
  const kf = [{ offset: 0, transform: 'translate(10px,-40px)', opacity: 0 }, { offset: t0, transform: 'translate(10px,-40px)', opacity: 1 }];
  let prev = [10, -40], pt = t0;
  P.forEach(([x, y], i) => { const mid = (pt + ts[i]) / 2, h = i === 0 ? 26 : 12 / (i + 1); kf.push({ offset: mid, transform: `translate(${(prev[0] + x) / 2}px,${(prev[1] + y) / 2 - h}px) scale(${1 - i * 0.08})`, opacity: 1 }, { offset: ts[i], transform: `translate(${x}px,${y}px) scale(${1 - i * 0.09})`, opacity: 1 }); prev = [x, y]; pt = ts[i]; });
  kf.push({ offset: Math.min(0.99, pt + 0.04), transform: `translate(${prev[0]}px,${prev[1] + 2}px) scale(0.5)`, opacity: 0 }, { offset: 1, transform: `translate(${prev[0]}px,${prev[1]}px)`, opacity: 0 });
  try { H.panims.push(gardenVisualAnimate(st, kf, { duration: ms, fill: 'forwards', easing: 'linear' })); } catch (e) { /* no flight */ }
  P.forEach((_, i) => { const r = g.querySelector('.ga-skr-' + i); if (!r) return; try { H.panims.push(gardenVisualAnimate(r, [{ offset: 0, opacity: 0, transform: 'scale(0.3)' }, { offset: ts[i], opacity: 0, transform: 'scale(0.3)' }, { offset: Math.min(0.995, ts[i] + 0.01), opacity: 0.9, transform: 'scale(0.4)' }, { offset: Math.min(1, ts[i] + 0.22), opacity: 0, transform: 'scale(1.5)' }, { offset: 1, opacity: 0, transform: 'scale(1.5)' }], { duration: ms, fill: 'forwards' })); } catch (e) { /* no ring */ } });
}
/* (the pump at work: its own painted picture stays as it is while you work it, 20 Nov: the owner, "it changes the pump". The water runs from
   its spout (the row's fx) and the figure works the handle; no second drawing of a pump is put in its place.) */
/* ---------- round 2: the things the world now has ---------- */
const _gaMoved = new Map(), _gaHide = new Map();
/** A thing of 94-garden-zz-7act-2world.js that is out of sight now (carried, or kicked away for a moment). */
function gartActHidden(id) { const t = _gaHide.get(id); return t != null && (t === Infinity || performance.now() < t); }
/** Being carried: not drawn on the ground at all. */
function gartActCarried(id) { return _gaHide.get(id) === Infinity; }
/** Where a carried thing was set down (this visit), or null. */
function gartActMovedTo(id) {
  // (build phase 1) where it lies is saved, for everyone (94-garden-build-1do.js): a garden on this version says so; an older host's garden
  // keeps what friends set down for the visit only, as before
  if (typeof gardenDropKnown === 'function' && gardenDropKnown()) return gardenDropAt(id);
  return _gaMoved.get(id) || null;
}
/** Draw the world again now: something an act changes in a drawing (an instrument in someone's hands, a thing in use) is not in the garden's
 *  model, so the drawing revision below is part of both repaint keys (94-garden-native-runtime.js, 94-garden-native-world.js); without it the
 *  repaint was skipped until the next minute. The model is passed, never nothing (a sync with no model reached the life layer as undefined). */
function _gaResync() {
  gardenActDrawRev.n = (gardenActDrawRev.n || 0) + 1;
  // a whole repaint is 60-80 ms: never while you walk (a friend taking up an instrument as you pass); it waits until you stop, once
  const walking = typeof _gw !== 'undefined' && !!(_gw.moving || (_gw.path && _gw.path.length) || (_gw.keys && _gw.keys.size));
  clearTimeout(_gaResync.t); if (walking) { _gaResync.t = setTimeout(() => { gardenActDrawRev.n--; _gaResync(); }, 300); return; }
  try { if (typeof GardenNative !== 'undefined' && GardenNative.sync && typeof gardenHere === 'function') GardenNative.sync(gardenHere()); } catch (e) { /* next paint */ }
}
function gardenActDrawRev() { return gardenActDrawRev.n || 0; }
function _gaRec(id) { try { const w = GardenNative.world(), e = w && w.entities; return e instanceof Map ? e.get('prop:' + id) : null; } catch (e) { return null; } }
function _gaShow(id, on) { const rec = _gaRec(id); if (rec && rec.root && rec.root.setAlpha) rec.root.setAlpha(on ? 1 : 0); }
/** The ball flies off the foot and rolls back to its place; the leaves burst and settle back slowly. */
function _gaKick(cur) { _gaKickAt(cur.spot, _gaDirDeg(cur.row, cur.spot)); }
/** (2.74.1) The kick itself, on any screen: the ball goes the way the kicker faces, the same distance everywhere, so both screens show it land in the same place. */
function _gaKickAt(sp, deg) {
  if (!sp) return;
  const W = GARDEN_WORLD, id = sp.src, leaves = sp.kick === 'leaves', side = Math.cos((Number(deg) || 0) * Math.PI / 180) < -0.2 ? -1 : 1, lean = Math.sin((Number(deg) || 0) * Math.PI / 180);
  setTimeout(() => {
    if (leaves) { _gaHide.set(id, performance.now() + 20000); _gaShow(id, false); if (window.GardenNativeActions) for (let i = 0; i < 5; i++) setTimeout(() => { try { GardenNativeActions.effect(i % 2 ? 'harvest' : 'plant', (sp.x + (i - 2) * 0.3) * W.cellW, W.sky + sp.y * W.cellH, { width: 40 }); } catch (e) { /* fine */ } }, i * 90); setTimeout(() => { _gaHide.delete(id); _gaShow(id, true); }, 20000); return; }
    _gaHide.set(id, performance.now() + 4200); _gaShow(id, false);
    // the ball's flight: a native sprite of its own, from the world drawing
    try {
      const rec = _gaRec(id); if (!rec || !rec.root) return;
      const r = rec.root, x0 = r.x, y0 = r.y, dx = side * 46, dy = 10 + 6 * lean, sc = r.scene;
      r.setAlpha(1); _gaHide.set(id, performance.now() + 4200);
      if (sc && sc.tweens && _gaMotion()) {
        sc.tweens.add({ targets: r, x: x0 + dx, duration: 900, ease: 'Quad.out' });
        sc.tweens.add({ targets: r, y: { from: y0, to: y0 + dy }, duration: 900, ease: 'Bounce.out', onComplete: () => sc.tweens.add({ targets: r, x: x0, y: y0, delay: 1600, duration: 1500, ease: 'Sine.inOut', onComplete: () => _gaHide.delete(id) }) });
      } else _gaHide.delete(id);
    } catch (e) { _gaHide.delete(id); _gaShow(id, true); }
  }, 450);
}
/** Pick it up: it leaves the ground and is in your hands until you set it down (E). */
function _gaPick(cur) {
  const sp = cur.spot;
  // (build phase 1) picking it up is a saved op: at home it no longer lies anywhere; on a visit the host decides who got it first
  if (typeof gardenCarryGrab === 'function') { const why = gardenCarryGrab(sp.src); if (why) { try { gardenToast(why, { icon: 'hand' }); } catch (e) { /* fine */ } return; } }
  _ga.carry = { id: sp.src, art: sp.art };
  setTimeout(() => { const d = _ga.down && _ga.down.get(sp.src); if (d) { try { d.remove(); } catch (e) { /* gone */ } _ga.down.delete(sp.src); } }, 380);
  setTimeout(() => { _gaHide.set(sp.src, Infinity); _gaShow(sp.src, false); _ga.list = null; }, 380);
}
const _GA_CARRY_SVG = Object.freeze({
  basket: '<g transform="translate(0 -30)"><path d="M-8 -9H8L6.2 0H-6.2z" fill="#c8924a" stroke="#6a4218" stroke-width="0.7"/><path d="M-7 -5.6H7M-6.6 -2.6H6.6" stroke="#8a5a2a" stroke-width="0.6"/><circle cx="-3" cy="-10" r="2.4" fill="#d8452a"/><circle cx="2" cy="-10.4" r="2.4" fill="#7ac24a"/></g>',
  log: '<g transform="translate(0 -32)"><path d="M-14 -1Q-15 -8 -11 -8L11 -8Q15 -8 14 -1Q0 1 -14 -1z" fill="#7a5432" stroke="#3a2818" stroke-width="0.7"/><ellipse cx="12" cy="-4.4" rx="3" ry="3.6" fill="#c8a070" stroke="#6a4a2a" stroke-width="0.6"/></g>',
});
/** Once a walker frame while carrying: the thing in both hands, arms round it (from the moves frame). */
function gartActCarryFrame(body, L, art) {
  const c = art ? { art } : _ga.carry; if (!c || !body) return;   // (art: a friend's figure carrying, 94-garden-zz-7act-3sync.js)
  if (!body._gaCarry || !body._gaCarry.parentNode) {
    const up = body.querySelector('.gpl-up') || body; let g;
    try { g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(body) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ga-prop ga-carried'); g.innerHTML = _GA_CARRY_SVG[c.art] || _GA_CARRY_SVG.basket; up.appendChild(g); body._gaCarry = g; } catch (e) { return; }
  }
  if (L && L.armA && L.armB) { const side = L.side; _gmvSet(L.armA, side ? -50 : -20, side ? 1 : 0.8, 0, L.native); _gmvSet(L.armB, side ? -60 : 20, side ? 1 : 0.8, 0, L.native); }
}
/** Nothing is drawn in your hands unless you carry something (round 4): every .ga-carried in every drawing of you (the walker keeps one per
 * pose and way round, and puts them back), removed; run on setting down and every half second while your hands are empty. */
function _gaCarriedSweep(now) {
  const t = performance.now(); if (!now && t - (_ga.sweepT || 0) < 500) return; _ga.sweepT = t;
  if (_ga.carry && !now) return;
  const roots = new Set(); try { if (_gw.node) roots.add(_gw.node); const inner = _gw.node && _gw.node.querySelector('.gd-pl-in'); if (inner) { roots.add(inner); const C = inner._nativePlayerBodies; if (C) for (const v of (C instanceof Map ? C.values() : Object.values(C))) { const n = v && (v.node || v); if (n && n.querySelectorAll) roots.add(n); } if (inner._nativePlayerCurrent && inner._nativePlayerCurrent.node) roots.add(inner._nativePlayerCurrent.node); } } catch (e) { /* what is there */ }
  for (const r of roots) { let list = []; try { list = [...r.querySelectorAll('.ga-carried')]; } catch (e) { list = []; } for (const n of list) { try { if (n.parentNode) n.parentNode.removeChild(n); if (n.destroy) n.destroy(); } catch (e) { /* gone */ } } try { if (r._gaCarry) r._gaCarry = null; } catch (e) { /* fine */ } }
  try { for (const b of (_gw.node ? _gw.node.querySelectorAll('.gpl') : [])) if (b.parentNode && b.parentNode._gaCarry) b.parentNode._gaCarry = null; } catch (e) { /* fine */ }
}
/** A thing you set down: drawn at its new place as a sprite of the world (sorted by its foot like everything else), with the same picture. */
function _gaSetDownDraw(id, x, y) {
  if (typeof gardenWorldAdd !== 'function' || typeof _GAW_ART === 'undefined') return;
  const t = gardenAffordThings().find(q => q.id === id), K = t && GARDEN_KINDS[t.kind], row = K ? { art: K.art } : null; if (!row || !_GAW_ART[row.art]) return;
  _ga.down = _ga.down || new Map();
  const old = _ga.down.get(id); if (old) { try { old.remove(); } catch (e) { /* gone */ } }
  try { _ga.down.set(id, gardenWorldAdd({ id: 'ga-down-' + id, x, y, z: y, lift: 0, ground: false, svg: _GAW_ART[row.art]({}, false, row), update(dt, Sp) {
    if (!_ga.down || _ga.down.get(id) !== Sp) { Sp.remove(); return; }
    // (build phase 1, build-PLAN 3.2) set down on a visit and not yet agreed by the host: a pending copy, see-through with a soft shimmer
    const pend = typeof _gbd !== 'undefined' && _gbd.pend.has(id), op = pend ? (0.6 + 0.1 * Math.sin(performance.now() / 160)).toFixed(2) : '1';
    if (Sp.node && Sp._op !== op) { Sp._op = op; try { Sp.node.setAttribute('opacity', op); } catch (e) { /* the next frame */ } }
  } })); } catch (e) { /* drawn on the next paint */ }
}
/** E while carrying: set it down at your feet, just in front. It stays there, for everyone, until someone picks it up again. */
function gartActSetDown() {
  const c = _ga.carry; if (!c) return false;
  const W = GARDEN_WORLD, deg = (typeof gartMoveFacingDeg === 'function' ? gartMoveFacingDeg() : 90) * Math.PI / 180;
  // facing away from the camera, in front of you is behind your own figure (it seemed to vanish: critic, 21 Nov): then it goes down beside
  // you, on the side you lean to, at your feet
  const away = Math.sin(deg) < -0.35, side = Math.cos(deg) < -0.1 ? -1 : 1;
  const x0 = away ? _gw.px + side * 0.62 : _gw.px + Math.cos(deg) * 0.5, y0 = away ? _gw.py + 0.08 : _gw.py + Math.sin(deg) * 0.55 + 0.05, clear = typeof _gwFree !== 'function' || _gwFree(x0, y0, 0.15);
  let x = clear ? x0 : _gw.px, y = clear ? y0 : _gw.py + 0.08;   // (never into a post or a wall: at your feet then)
  // (build phase 1) its whole foot on open ground, nudged up to a cell to the nearest spot that is (rule 12: never half into a wall or a hedge);
  // nowhere near: you keep it, and are told so
  if (typeof gardenCarryRoom === 'function') { const r = gardenCarryRoom(c.id, x, y); if (!r || r.hidden) { try { gardenToast(r ? 'Not here: the building would hide it. Put it down out in the open.' : 'There is no room to put it down here. Try a more open spot.', { icon: 'hand' }); } catch (e) { /* fine */ } return true; } x = r.x; y = r.y; }
  _ga.carry = null;
  _gaHide.delete(c.id);
  // (round 6) where you set it down it is a thing of the world of its own, at its new place with its contact shadow (the still picture stays
  // hidden: moving the world's own record left it drawn nowhere), until you pick it up again
  // (build phase 1) and it stays there, saved, for everyone: a drop op (94-garden-build-1do.js), with Undo; an older host's garden, this visit only
  if (typeof gardenDropKnown === 'function' && gardenDropKnown()) gardenCarrySet(c.id, x, y);
  else { _gaMoved.set(c.id, { x, y }); _gaShow(c.id, false); _gaSetDownDraw(c.id, x, y); }
  _gaCarriedSweep(true);
  try { if (typeof _gwBody === 'function') _gwBody(); } catch (e) { /* fine */ }
  try { if (window.GardenNativeActions) GardenNativeActions.effect('place', x * W.cellW, W.sky + y * W.cellH, { width: 24 }); } catch (e) { /* fine */ }
  _ga.list = null; return true;
}
/** Throw a stick (round 4): it flies out in front and lies in the grass; your pet waits for it to land, runs for it, picks it up (the stick
 * is then in its mouth) and trots back to drop it at your feet; the throw lasts until it is back (or 14 s for a pet that will not fetch). */
const GA_STICK_LAND = 0.76;   // when the stick lands, a share of the throw (the stickfly prop's flight)
function _gaFetch(cur) {
  const deg = _gaDirDeg(cur.row, cur.spot) * Math.PI / 180, x = _gw.px + Math.cos(deg) * 1.1 + 1.5, y = _gw.py + Math.sin(deg) * 0.6 + 0.1;   // (round 5: a shorter throw, so you see it land, picked up and brought back)   // (round 4: out to one side in front, near enough to see it land, fetched and brought back)
  _ga.fetch = { x, y, phase: 'wait', t0: performance.now(), cur };
  setTimeout(() => { if (_ga.cur === cur) gartActStop(true); }, 14000);   // a pet that will not fetch: the throw still ends
}
const _GA_MOUTH_STICK = '<g class="ga-mstick"><path d="M-11 0.6L11 -0.6" stroke="#5a3a1e" stroke-width="2.6" stroke-linecap="round"/><path d="M-11 0.6L11 -0.6" stroke="#9a7044" stroke-width="1.1" stroke-linecap="round"/><path d="M5 -0.4l3 -3.4" stroke="#7a5432" stroke-width="1.1" stroke-linecap="round"/></g>';
/** The stick in the pet's mouth on the way back: drawn with your figure, at the pet's head (figure units: world px / GW_SCALE). */
function _gaFetchDraw() {
  const f = _ga.fetch, cur = f && f.cur; if (!f || !cur || !cur.H) return;
  const gpl = _gaMyFigure(); if (!gpl) return;
  if (!f.mouth || !f.mouth.parentNode) {   // one stick, drawn with your figure: in your hand, flying, in the grass, in the pet's mouth
    try { const g = typeof gardenSceneElement === 'function' && gardenVisualIsNative(gpl) ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ga-prop ga-p-mouth'); g.innerHTML = _GA_MOUTH_STICK; gpl.appendChild(g); f.mouth = g; cur.H.props.push(g); f.flip = _gaFigureFlip(gpl); if (!f.playT) f.playT = performance.now(); } catch (e) { return; }
  }
  const S = typeof GW_SCALE === 'number' ? GW_SCALE : 0.592, W = GARDEN_WORLD, flip = f.flip || 1, ms = cur.row.ms, t = (performance.now() - f.playT) / ms;
  const U = (wx, wy) => [(wx - _gw.px) * W.cellW / S * flip, (wy - _gw.py) * W.cellH / S];   // cells -> the figure's units
  let x, y, r = 0;
  // (round 5) once it leaves your hand the stick is a thing of the world, not of your figure: drawn with the figure it was cut off by the
  // figure's own frame, so it vanished in the air and was never seen in the grass. Flying and lying, it is its own sprite; in your hand and in the pet's mouth, part of you.
  const loose = (f.phase === 'wait' || f.phase === 'out') && (!_gaMotion() || t >= 0.32);
  if (loose && !f.spr && typeof gardenWorldAdd === 'function') {
    const A = typeof GARDEN_ACTOR_SCALE === 'number' ? GARDEN_ACTOR_SCALE : 1;
    try {
      f.spr = gardenWorldAdd({ id: 'ga-stick', x: f.x, y: f.y, z: f.y, lift: 0, ground: false, svg: `<g transform="scale(${A})">${_GA_MOUTH_STICK}</g>`,
        update(dt, Sp) {
          if (_ga.fetch !== f || f.phase === 'back' || f.phase === 'home') { f.spr = null; Sp.remove(); return; }
          const tt = (performance.now() - f.playT) / ms, R0 = 0.32, k = !_gaMotion() ? 1 : Math.max(0, Math.min(1, (tt - R0) / (GA_STICK_LAND - R0)));
          const hx = _gw.px + 8 * S / W.cellW * flip, hy = _gw.py + 0.02;
          Sp.x = hx + (f.x - hx) * k; Sp.y = hy + (f.y - hy) * k; Sp.z = Sp.y + 0.02;
          Sp.lift = k >= 1 ? 1 : (72 * S) * (1 - k) + 90 * S * Math.sin(Math.PI * k);
        } });
    } catch (e) { f.spr = null; }
  }
  try { f.mouth.setAttribute('opacity', (loose && f.spr) || f.phase === 'home' ? '0' : '1'); } catch (e) { /* fine */ }
  if (f.phase === 'back' || f.phase === 'home') {
    let P = null; try { P = gpPetMe(); } catch (e) { P = null; } if (!P) return;
    const face = (P.visualFace != null ? P.visualFace : P.dir) < 0 ? -1 : 1, sat = f.phase === 'home', q = U(P.x, P.y);
    x = q[0] + face * (sat ? 4 : 7) * flip; y = q[1] - (sat ? 22 : 15);
  } else {
    const R = 0.32, L = GA_STICK_LAND, hand = [8, -72], land = U(f.x, f.y);
    if (!_gaMotion() || t >= L) { x = land[0]; y = land[1] - 1.5; r = 8; }
    else if (t < R) { const k = t / R; x = hand[0] + 10 + 4 * Math.sin(k * Math.PI / 2); y = hand[1] + 26 - 22 * k; r = -30 - 50 * k; }   // (back over the shoulder as the arm winds up)
    else { const k = (t - R) / (L - R); x = hand[0] + (land[0] - hand[0]) * k; y = hand[1] + (land[1] - hand[1]) * k - 90 * Math.sin(Math.PI * k); r = -100 + 760 * k; }
  }
  try { f.mouth.setAttribute('transform', `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}) rotate(${Math.round(r)})`); } catch (e) { /* gone */ }
}
/** The stick the pet brought back, lying in the grass at your feet (a thing of the world, with a shadow) until you throw it again or for 20 s. */
function _gaStickDropped(x, y) {
  if (typeof gardenWorldAdd !== 'function') return;
  try { if (_ga.stickDown) _ga.stickDown.remove(); } catch (e) { /* gone */ }
  const A = typeof GARDEN_ACTOR_SCALE === 'number' ? GARDEN_ACTOR_SCALE : 1, t0 = performance.now();
  try { _ga.stickDown = gardenWorldAdd({ id: 'ga-stick-down', x, y, z: y, lift: 0, ground: false, svg: `<g transform="scale(${A})"><ellipse cx="0" cy="1.4" rx="12" ry="1.8" fill="#1a1408" opacity="0.22"/><g transform="translate(0 -0.6) rotate(-6)">${_GA_MOUTH_STICK}</g></g>`, update(dt, Sp) { if (_ga.stickDown !== Sp || performance.now() - t0 > 20000 || (_ga.fetch && _ga.fetch.phase !== 'home')) { if (_ga.stickDown === Sp) _ga.stickDown = null; Sp.remove(); } } }); } catch (e) { /* no stick */ }
}
function _gaFetchGoal(P) {
  const f = _ga.fetch; if (!f || !P || !P.me) return null;
  if (f.phase === 'wait') { if (f.playT && performance.now() > f.playT + (_gaMotion() ? f.cur.row.ms * GA_STICK_LAND : 0)) { f.phase = 'out'; try { if (window.GardenNativeActions) GardenNativeActions.effect('lift', f.x * GARDEN_WORLD.cellW, GARDEN_WORLD.sky + f.y * GARDEN_WORLD.cellH, { width: 18 }); } catch (e) { /* fine */ } } return { x: P.x, y: P.y, near: 10 }; }
  if (f.phase === 'out') {
    if (Math.hypot(P.x - f.x, P.y - f.y) < 0.22) {   // got it: off the grass and into its mouth
      f.phase = 'back';
      try { gardenToast('Got it!'); } catch (e) { /* fine */ }
    }
    return { x: f.x, y: f.y, near: 0.08, run: true };
  }
  if (f.phase === 'back' && Math.hypot(P.x - (_gw.px + 0.5), (P.y - (_gw.py + 0.22)) * 1.3) < 0.2) {   // at your feet: it drops the stick and sits, pleased with itself
    f.phase = 'home'; const cur = f.cur;
    _gaStickDropped(_gw.px + 0.3, _gw.py + 0.12);   // (round 6: dropped on the grass at your feet, and it stays there a while)
    try { if (P.root && typeof petClipRun === 'function' && typeof petClipDef === 'function' && petClipDef('petted')) petClipRun(P.root, 'petted'); } catch (e) { /* it just sits */ }
    try { gardenToast('Good fetch!'); } catch (e) { /* fine */ }
    setTimeout(() => { if (_ga.fetch === f) _ga.fetch = null; if (_ga.cur === cur) gartActStop(true); }, 1400);
  }
  if (f.phase === 'home') return null;
  return { x: _gw.px + 0.5, y: _gw.py + 0.22, near: 0.08, run: true };   // (round 6: right up to your feet, a step off them)
}
/** Is the figure drawn mirrored (its x axis runs right to left on screen)? -1 then, else 1. */
function _gaFigureFlip(gpl) {
  try { let n = gpl; for (let i = 0; i < 6 && n; i++, n = n.parentNode) { const t = n.getAttribute && n.getAttribute('transform'); if (t && /scale\(\s*-1/.test(t)) return -1; } } catch (e) { /* as drawn */ }
  return 1;
}
/** Belly rubs: once your pet is at your hand, it rolls on to its back and kicks its legs: the one belly-rub clip, l-belly
 * (97-pets-tricks-7life-0clips.js), the same one the pet's own game plays, again and again while you rub. */
function _gaBellyClip() { try { return typeof petClipDef === 'function' && petClipDef('l-belly') ? 'l-belly' : null; } catch (e) { return null; } }
/** Where the pet lies for a belly rub (cells from your feet): beside your knee, in front of your hand, a touch behind you so your hand is over its tummy. */
const GA_RUB_AT = [0.78, 0.02];   // (round 6: right under the reaching hand; 20 Nov: the bigger pets of feat/pets-life lay over the kneeling figure at 0.4, so a body length on: its tummy under the palm, its back clear of your knee)
function _gaRubTick(cur) {
  let P = null; try { P = typeof gpPetMe === 'function' ? gpPetMe() : null; } catch (e) { P = null; }
  if (!P || !P.root || (P.root._pcH && P.root._pcH === cur.rubH) || (cur.rubT && performance.now() - cur.rubT < 6100)) return;
  if (Math.hypot(P.x - (_gw.px + GA_RUB_AT[0]), (P.y - (_gw.py + GA_RUB_AT[1])) * 1.4) > 0.22) return;   // (still on its way)
  if (P.root._pcH && typeof petClipStop === 'function') petClipStop(P.root);   // (whatever it was doing: it rolls over for you)
  const id = _gaBellyClip() || 'rollover'; P.dir = -1; P.tx = null; cur.rubT = performance.now();
  P.lifeGoal = false;
  try { if (typeof P.clip === 'function') P.clip(id); else petClipRun(P.root, id); cur.rubH = P.root && P.root._pcH; } catch (e) { /* it just sits */ }   // (the pets' own runner: it draws the pose the clip needs, holds the pet still for it, and friends see it)
}
/* (2, 3) lying: cloud shadows go over; at night now and then a shooting star; a nap lets the light run on a little faster for a moment */
function _gaSky(cur, on) {
  const box = _gw && _gw.box; if (!box) return;
  let el = box.querySelector('.ga-sky');
  if (!on) { if (el) el.remove(); clearInterval(_ga.skyT); clearTimeout(_ga.skyT0); clearTimeout(_ga.skyNapT); return; }   // (the first star and the nap's line too: got up within 1.8 s, they still came)
  if (!_gaMotion()) return;
  if (!el) { el = document.createElement('div'); el.className = 'ga-sky'; el.setAttribute('aria-hidden', 'true'); box.appendChild(el); }
  let tod = 'day'; try { tod = gardenModel().tod; } catch (e) { /* day */ }
  const night = tod === 'night';
  el.innerHTML = (night ? '' : '<i class="ga-cloud c1"></i><i class="ga-cloud c2"></i><i class="ga-cloud c3"></i>') + (cur.row.nap ? '<i class="ga-lapse"></i>' : '');
  if (cur.row.nap) el.classList.add('is-nap'); else el.classList.remove('is-nap');
  clearInterval(_ga.skyT); clearTimeout(_ga.skyT0); clearTimeout(_ga.skyNapT);
  if (night) {
    let seen = 0;
    const star = () => { const s = document.createElement('i'); s.className = 'ga-star'; s.style.left = (15 + Math.random() * 60) + '%'; s.style.top = (6 + Math.random() * 24) + '%'; el.appendChild(s); setTimeout(() => s.remove(), 1600); if (!seen++) { try { gardenToast('A shooting star! Make a wish.'); } catch (e) { /* fine */ } try { const g = _gdG(); if (!g.disc['act.star']) { g.disc['act.star'] = _gdToday(); _gdSave(); } } catch (e) { /* fine */ } } };
    _ga.skyT0 = setTimeout(star, 1800); _ga.skyT = setInterval(star, 6000);
  }
  if (cur.row.nap) _ga.skyNapT = setTimeout(() => { try { gardenToast('The shadows move round while you doze.'); } catch (e) { /* fine */ } }, 1800);
}
/** Lying down needs clear ground: grass, sand or snow, not a path, a plaza, a building's apron or a thing. */
function gartActGroundClear(x, y) {
  if (typeof gardenRestGround === 'function') { const q = gardenRestGround(x, y); if (q != null) return q; }   // (any level, open ground: 94-garden-zz-7rest.js)
  try {
    for (const [dx, dy] of [[0, 0], [-0.6, 0], [0.6, 0], [-1.1, 0], [1.1, 0]]) {
      const c = gardenIslandBaseCell(x + dx, y + dy); if (!c || !c.land || c.ocean || c.freshwater || c.solid || c.route || c.reservation || c.staticId || c.district === 'garden-core') return false;   /* (your own beds: soil, not somewhere to lie) */
    }
    for (const p of (gardenIslandData().presentation || {}).plazas || []) if (p.rx && ((x - p.x) / (p.rx + 0.6)) ** 2 + ((y - p.y) / ((p.ry || p.rx) + 0.6)) ** 2 < 1) return false;
    const near = (_ga.list || []).some(r => Math.hypot(r.x - x, (r.y - y) * 1.3) < 1.4); if (near) return false;
    // nor just behind anything that stands (a big oak drawn as a sight, a house, a wall, a fence): whatever's foot is a little south of you
    // is drawn over you lying there, so a friend saw only an arm and a head poking out past its side. Read from what blocks the feet, any kind.
    { const S = _gw.solids; if (S && S.at) for (let cy = Math.floor(y); cy <= Math.floor(y + 3); cy++) for (let cx = Math.floor(x - 2); cx <= Math.floor(x + 1); cx++) for (const r of S.at.get(cx + ',' + cy) || []) { if (r.form) continue; const dy = r.y1 - y; if (dy > -0.1 && dy < 3 && x > r.x0 - 1.5 && x < r.x1 + 0.6) return false; } }
    // never under a tree's crown (a tree just south of you is drawn over you): open sky, so you are seen and can see the clouds
    let T = _ga.trunks; if (!T || !T.length) { try { T = _ga.trunks = typeof _gwPaintedTrunks === 'function' ? _gwPaintedTrunks(gardenIslandData()) : []; } catch (e) { T = []; } }
    for (const b of T || []) { const fx = (b.x0 + b.x1) / 2, dy = b.y1 - y; if (dy > -0.3 && dy < 5.5 && Math.abs(fx - x) < 2.8) return false; }
    // nor across a shrub or any planted thing that stands up (they are drawn over whoever lies by them): world px -> cells
    try { const W = GARDEN_WORLD, tall = window.GardenNativePainted && GardenNativePainted.tall ? GardenNativePainted.tall() : []; for (const t of tall) { const tx = t.x / W.cellW, ty = (t.y - W.sky) / W.cellH, hw = (t.w || 30) / 2 / W.cellW; if (Math.abs(tx - x) < hw + 1.3 && ty - y > -0.5 && ty - y < Math.max(0.6, t.h / W.cellH)) return false; } } catch (e) { /* no planting list: the trunks are enough */ }
  } catch (e) { return true; }
  return true;
}
/** The first time: a line in your journal and a toast. */
function _gaFirst(cur) {
  const line = cur.row.first; if (!line) return;
  try {
    const g = _gdG(); if (g.disc['act.' + cur.id]) return;
    g.disc['act.' + cur.id] = _gdToday(); _gdSave();
    gardenToast('New in your journal: ' + line);
  } catch (e) { /* not ready */ }
}
/** The things you have done, for the journal: [{id, line, day}]. */
function gartActDiary() { try { const g = _gdG(); return Object.keys(GARDEN_ACTS).filter(id => g.disc['act.' + id] && GARDEN_ACTS[id].first).map(id => ({ id, line: GARDEN_ACTS[id].first, day: g.disc['act.' + id] })); } catch (e) { return []; } }
/* ---------- friends: what they see you do (and you see them) ---------- */
/** One gl:em when it starts: the action's id, and where (a seat, a ladder) so their copy of you walks there first and does it in the same place. */
function _gaTell(id, x, y) {
  if (typeof gartActDoingPush === 'function') gartActDoingPush(true);   // (2.74.1) the whole state first: a newer app draws from it and ignores the one-off below
  const body = { c: 'em', e: GA_WIRE + id };
  if (x != null && Number.isFinite(x) && Number.isFinite(y)) { body.x = Math.round(x * 100) / 100; body.y = Math.round(y * 100) / 100; }
  try {
    if (typeof _gll === 'undefined') return;
    // (where you are now is said by the move itself: the walk's own "I am here" must not follow it a moment later, or their copy of you
    // takes one step off the seat and the move is wiped. A visitor sat on a bench was seen by the host standing in front of it: the em
    // said 42.97, the next "go" said 43.0 (a tenth of a cell, rounded) and the step stopped the sit. Any move, either way round.)
    const t = Date.now();   // clock-ok: spacing messages
    if (_gll.role === 'visit') { if (typeof _glvLive === 'function' && _glvLive()) { clearTimeout(_glv.goT); _glv.goX = _gw.px; _glv.goY = _gw.py; _glv.lastGo = _glv.goAt = t; _glvSend('em', body); } }
    else if (typeof _glh !== 'undefined' && _glh.on && typeof _glhAnyone === 'function' && _glhAnyone()) { _glh.goX = _gw.px; _glh.goY = _gw.py; _glh.lastGo = t; _glhSend('all', 'em', body); }
  } catch (e) { /* alone */ }
}
function gartActRemote(A, id, off) {
  const row = GARDEN_ACTS[id]; if (!row || !A || !A.root) return false;
  off = Math.max(0, Number(off) || 0);   // (2.74.1) how far into it they are: a late arrival, a redrawn figure, joins it there (a held pose at its end)
  A.actId = id; A.actT0 = performance.now() - off;
  if (typeof _gllEmoteStop === 'function') _gllEmoteStop(A);
  // just arrived from walking there: they stand still now, or the walk's last moment repaints the figure and wipes the move off it (a
  // climb up a tree was never seen, only the sit on the branch that is held and so put back)
  if (A.tx == null) { A.stopAt = 0; A.moving = false; }
  A.dir = row.dir === 'n' ? 'n' : row.dir === 'e' || row.dir === 'w' ? 'e' : 's'; A.pose = ''; A.key = '';
  if (A.actDeg != null && typeof _gmvDrawing === 'function') { const D = _gmvDrawing(A.actDeg); A.dir = D.dir; if (D.dir === 'e') A.face = D.mirror; if (A.gm) A.gm.h = A.actDeg; }   // (2.74.1) facing as they face (gl:dg d)
  if (typeof _gllPaint === 'function') { A.actPainting = true; try { _gllPaint(A); } finally { A.actPainting = false; } }   // (2.74.1: this new drawing is the one the move goes on, so the redraw hook must not start it again: it restarted every frame)
  const gpl = A.root.querySelector('.gpl'); if (!gpl) return false;
  // the place they do it, found from where they are, by its kind: a seat (lifted to its height and drawn on it), a tree (its bark in front
  // of them when they hide), the same spot as on their own screen
  let near = null; try { const at = (r) => r.act === id && r.stand && Math.hypot(r.stand.x - A.x, r.stand.y - A.y) < 0.6; near = (_ga.list || _gaStaticRows()).concat(_gaDecorRows()).filter(at)[0] || _gaTreeRows(A.x, A.y).filter(at).sort((a, b) => Math.hypot(a.stand.x - A.x, a.stand.y - A.y) - Math.hypot(b.stand.x - A.x, b.stand.y - A.y))[0] || null; } catch (e) { near = null; }
  const H = gartActPlay(gpl, id, { motion: typeof _gllReduced === 'function' ? !_gllReduced() : true, tree: near && near.tree, at: null });   // (a friend behind a trunk is drawn in the tree's own row, so its real trunk is in front of them: no second, painted-on trunk)
  if (row.kick && off < 400 && A.kickT0 !== Math.round(A.actT0)) { A.kickT0 = Math.round(A.actT0); try { const sp = _gaStaticRows().concat(_gaDecorRows()).filter(q => q.act === id && q.stand && Math.hypot(q.stand.x - A.x, q.stand.y - A.y) < 1.2).sort((p, q) => Math.hypot(p.stand.x - A.x, p.stand.y - A.y) - Math.hypot(q.stand.x - A.x, q.stand.y - A.y))[0]; if (sp) _gaKickAt(sp, A.actDeg != null ? A.actDeg : 90); } catch (e) { /* the ball stays */ } }   // (2.74.1) the ball flies on their screen too
  if (row.rubPet && typeof gartActRubCopy === 'function') gartActRubCopy(A, id);   // (2.74.1) their pet on its back at their hand, on my screen too
  if (off > 0) for (const an of H.anims.concat(H.panims)) { try { an.currentTime = Math.min(off, Math.max(0, row.ms - 1)); } catch (e) { /* from the start */ } }
  // on a seat (or over the pier's edge) their figure is lifted as yours is: the same spot, found from where they are
  let lift = row.seat != null ? _gaSeatLift(row) : near ? near.lift || 0 : 0;
  // sat on a thing the world draws as its own picture: their figure is drawn on it, not behind its back rail (the sprite's z, in cells)
  const sd = row.hold && near && near.seated && near.src && !row.hideBehind ? _gaSeatDepthOf(near.src) : null;
  if (sd != null) { const W = GARDEN_WORLD, z = (sd - W.sky) / W.cellH + 0.01; A.seatZ = z; const undo = H.stop; H.stop = () => { undo(); if (A.seatZ === z) A.seatZ = null; }; }
  // up in a tree (any move that is aloft: the climb, the branch): drawn in front of the crowns round them, as you see yourself (your own
  // screen fades a crown you are behind); a friend sat on a branch was lost behind the crown of the next tree a cell in front
  if (row.aloft && sd == null) { const z = A.y + 1.6; A.seatZ = z; const undo = H.stop; H.stop = () => { undo(); if (A.seatZ === z) A.seatZ = null; }; }
  if (lift && A.bob) { const bt = `translate(0 ${-lift})`; A.actLift = lift; A.bob.setAttribute('transform', bt); A.bobT = bt; const undo = H.stop; H.stop = () => { undo(); A.actLift = 0; if (A.bob && A.bobT === bt) { A.bob.setAttribute('transform', ''); A.bobT = ''; } }; }
  const tag = A.root.querySelector('.gll-name');
  if (tag && (row.lying || lift)) { const y0 = tag.getAttribute('y'), y1 = row.lying ? String(Math.round(-26 * GARDEN_ACTOR_SCALE)) : String(Number(y0) - lift); tag.setAttribute('y', y1); const undo = H.stop; H.stop = () => { undo(); if (tag.getAttribute('y') === y1) tag.setAttribute('y', y0); }; }
  A.actHold = row.hold ? id : ''; { const undo = H.stop; H.stop = () => { A.actHold = ''; undo(); }; }
  A.anims = H.anims.concat(H.panims); A.actUndo = H.stop; A.sit = !!row.hold; A.hold = '';
  if (!row.hold) A.animT = setTimeout(() => { if (typeof _gllEmoteStop === 'function') _gllEmoteStop(A); if (A.actId === id) A.actId = ''; if (A.dgNext && typeof gartActDoingNext === 'function') gartActDoingNext(A); }, Math.max(60, row.ms + 60 - off));   // (2.74.1: and what they went on to, after it)
  return true;
}
/* ---------- the pet comes and joins in ---------- */
if (typeof gardenLifePetGoal === 'function') {
  const _gaPetGoal0 = gardenLifePetGoal;
  gardenLifePetGoal = function (P, dt) {   // eslint-disable-line no-func-assign
    const fg = _gaFetchGoal(P); if (fg) return fg;
    const cur = _ga.cur;
    if (cur && cur.doing && cur.row.rubPet && P && P.me) { if (P.root && P.root._pcH) return null; return { x: _gw.px + GA_RUB_AT[0], y: _gw.py + GA_RUB_AT[1], near: 0.08 }; }   // (on its back: no goal, so the pets' own clip runs its course; _gaRubTick clears lifeGoal first so nothing sits it up)   // (right in front of your hand: _gaRubTick rolls it over)
    if (cur && cur.doing && P && P.me && !cur.row.fetch) {   // (every action: the pet waits beside you on open ground)
      // beside you on open ground, never up on a thing (a pump, a bench, a wall): the walker's own map says what is solid
      const ok = (x, y) => (typeof _ptwFree !== 'function' || _ptwFree(x, y)) && (typeof _gwFree !== 'function' || _gwFree(x, y, 0.2)) && !(_ga.list || []).some(r => r.act !== 'sit' && Math.hypot(r.x - x, (r.y - y) * 1.3) < 0.7);
      for (const [dx, dy] of [[1.25, -0.05], [-1.25, -0.05], [1.35, 0.45], [-1.35, 0.45], [1.7, 0.1], [-1.7, 0.1], [0, 1.2]])   /* (a pet's width clear of you, a hair behind your row: it sat right in front of you on a bench, at the pump, and hid you) */ if (ok(_gw.px + dx, _gw.py + dy)) return { x: _gw.px + dx, y: _gw.py + dy, near: 10 };
    }
    return _gaPetGoal0(P, dt);
  };
}
/* ---------- the moves wheel: the ground actions are on it too ---------- */
const GART_ACT_WHEEL = Object.freeze({ lookup: { name: 'Look up', icon: 'star' }, lie: { name: 'Lie down', icon: 'cloud' }, nap: { name: 'Nap', icon: 'moon' }, throwstick: { name: 'Throw a stick', icon: 'paw-print', pet: true }, rub: { name: 'Belly rub', icon: 'heart', pet: true }, laugh: { name: 'Laugh', icon: 'smile' }, angel: { name: 'Snow angel', icon: 'snowflake', winter: true }, mitten: { name: 'Hold out your mitten', icon: 'snowflake', snowing: true } });   // (mitten: the winter drop, only while snow falls: 94-garden-zz-8winter-2snow.js)
/** A click on a fixed thing with no door: do its first action (a bench: sit on it). */
function gartActForProp(p) {
  if (!p || p.act) return false;
  const spot = _gaStaticRows().find(r => r.src === p.id); return !!spot && gartActRun(spot.act, spot);
}
