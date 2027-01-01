/* ============================================================
   THE TRAVELLING FAIR, in the world (FUN-ROADMAP Phase 7, step 1). The rules: 94-garden-zz-8fair-0rules.js; the drawings:
   -2art.js; the quick games: -3games.js; friends: -4live.js.

   WHERE. The host decides. A layout's `fair-ground` rows say where the fair may stand (rule 17: no place is named here); without them it
   stands by terrain beside the walk up from the landing (the thing of kind `pier` nearest the arrival point). The plan is worked out a few
   ms a frame, only while you stand still, and kept (wd['fa.plan']) so it is the same every time; a friend uses the host's plan from the
   snapshot (fa.p). Pieces that find no ground and may go aboard (Old Hepzie, the souvenirs) open on the showboat, moored by the landing,
   and are used from the pier beside it.
   WHEN. Four visits a year (FAIR_VISITS). The boat comes in at 16:00 the day before, moors at 18:00 with the crates; open 10:00 to 22:00
   for three days; packed from 07:00 the day after and away by 11:00. The games booth (with the prize shelf) stands all year: Burr minds
   it 10:00 to 20:00, its lamp lit after that.
   THE WALKER. Each piece is a thing of its kind for the act system (gardenFairPieces, joined to the found things the cheap way, like the
   decorations: 94-garden-zz-7act-0scan.js), and stops the feet along its drawn foot (gardenFairSolids, 94-garden-world-0walk.js). The
   set only changes twice a fair (the crates arrive, they leave) and only once you have stood still a moment, so no scan or rebuild ever
   lands mid-walk. Opening at 10:00 is a change of drawing, not of footprint.
   DRAWING. One sprite a piece (a carousel has its floor, column, roof and eight horses; the booth its back and front, Burr between),
   built one a frame when first needed, looks swapped (packed, up, lit at dusk, shut at night) by a compare. Moving parts move by
   transform only. Nothing runs when the garden is hidden or you are far off.
   SAVED (garden.wd, entry by entry): fa.plan, fa.at.<vn> (the day you first came), fa.rec.<game>, fa.yr.<year>.<game>, fa.hint.<vn>.<day>,
   fa.ride.<day>, fa.seen.<vn>, fa.go.<vn>.<game>.<day> (a go today), fa.l.<vn> (the eve's card came). Friends see gardenFairWire().
   ============================================================ */
const _gfa = { P: null, plan: null, planKey: '', job: null, standSig: '', key: '', rows: [], solids: null, stillT: 0, S: new Map(), queue: [], looks: new Map(), moor: null, moorKey: '', folk: new Map(), glowIds: [], glowT: 0, tickT: 0, unfold: null, posters: new Map(), m: null, near: false, seen: '', visitKey: '' };
function _gfaM() { try { return gardenHere(); } catch (e) { return null; } }
function _gfaOn() { try { return typeof _wdOn !== 'function' || _wdOn('fair'); } catch (e) { return true; } }
/** The host's garden time: your own at home; on a visit the host's, from their snapshot's time zone. { iso, min, south } */
function _gfaNow(m) {
  const now = m && Number.isFinite(m.now) ? m.now : _gdNow();
  let iso = (m && m.today) || _gdToday(), min = 720;
  try {
    const tz = m && m.visit && m.visit.snap && Number.isInteger(m.visit.snap.tz) ? m.visit.snap.tz : null;
    if (tz != null) { const d = new Date(now + tz * 60000); iso = d.toISOString().slice(0, 10); min = d.getUTCHours() * 60 + d.getUTCMinutes(); }   // clock-ok: the host's wall clock from their offset
    else { const p = Clock.parts(now); min = p.h * 60 + p.mi; }
  } catch (e) { const d = new Date(now); min = d.getHours() * 60 + d.getMinutes(); }   // clock-ok: fallback
  return { iso, min, south: _faSouthOf(m) };
}
function gardenFairPhaseNow(m) { m = m || _gfaM(); if (!m) return null; const T = _gfaNow(m); return gardenFairPhase(T.iso, T.min, T.south); }
/* ---------- where: the grounds, the landing, the plan ---------- */
function _gfaThingsRaw() { try { return typeof gardenThingsPlaced === 'function' ? gardenThingsPlaced() : []; } catch (e) { return []; } }
function _gfaGrounds() {
  const out = [], found = typeof gardenAffordThings === 'function' ? gardenAffordThings() : [];
  for (const r of _gfaThingsRaw()) {
    if (!r || r.kind !== 'fair-ground') continue;
    let x = Number(r.x), y = Number(r.y);
    if (r.on) { const a = found.find(t => t.id === r.on && t.static); if (!a) continue; const at = Array.isArray(r.at) ? r.at : [0, 0]; x = a.x + (Number(at[0]) || 0); y = a.y + (Number(at[1]) || 0); }
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    try { if (typeof gardenAreaOpenAt === 'function' && !gardenAreaOpenAt(Math.floor(x), Math.floor(y - 1))) continue; } catch (e) { /* open */ }
    out.push({ id: r.id, x, y, w: Number(r.w) || GARDEN_KINDS['fair-ground'].w, h: Number(r.h) || GARDEN_KINDS['fair-ground'].h, pieces: Array.isArray(r.pieces) ? r.pieces.slice(0, 16) : null });
  }
  return out;
}
/** The landing: the thing of kind `pier` nearest the arrival point (its built deck, as far as it goes today). */
function _gfaLanding() {
  const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start;
  let best = null, bd = 1e9;
  for (const t of gardenAffordThings()) { if (t.kind !== 'pier' || !t.static) continue; const d = Math.hypot(t.x - st.x, t.y - st.y); if (d < bd) { bd = d; best = t; } }
  if (!best) return null;
  let box = { x0: best.x - (best.w || 1) / 2, x1: best.x + (best.w || 1) / 2, y0: best.y - (best.h || 1), y1: best.y };
  try { const d = typeof _gardenPierDecksNow === 'function' ? _gardenPierDecksNow()[0] : null; if (d && Math.abs(d.x + d.w / 2 - best.x) < 1.5) box = { x0: d.x, x1: d.x + d.w, y0: d.y, y1: d.y + d.h }; } catch (e) { /* the layout's */ }
  return { id: best.id, x: best.x, y: best.y, box };
}
function _gfaWalkPath(a, b) { try { return typeof _gwRoute === 'function' ? (_gwRoute(a, b) || []).map(p => ({ x: p.x, y: p.y })) : null; } catch (e) { return null; } }
/** What the fair's plan depends on: the layout, its fair grounds, the opened land and the pieces' sizes. */
function _gfaPlanKey() {
  let id = ''; try { id = gardenIslandData().id; } catch (e) { id = ''; }
  const g = _gfaGrounds().map(q => [q.id, q.x, q.y, q.w, q.h, (q.pieces || []).join('.')].join(',')).join(';');
  const sizes = FAIR_PIECES.filter(Boolean).map(p => { const K = GARDEN_KINDS[p.kind] || {}; return p.id + K.w + 'x' + K.h; }).join('');
  let h = 0; const s = 'r7|' + id + '|' + g + '|' + sizes;   // (r7: the plan's own rules, step 2's yard and Show, and what found no room on its ground; a new rule works every plan out again)
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
/** Doors (the layout's fixed things with one, the placed buildings): a piece's picture never stands in front of one. */
function _gfaDoors() {
  const out = [];
  try { for (const p of typeof gardenPropsNow === 'function' ? gardenPropsNow() : GARDEN_PROPS) if (p && p.door && Number.isFinite(p.door.x) && (p.col || 'full') === 'full') out.push({ x: p.door.x + 0.5, y: p.door.y + 0.5 }); } catch (e) { /* none */ }
  return out;
}
/** On the new map the routes are worked out once for the whole ground: where the fair's pieces have gone up or come down since, those few
 *  cells are worked out again (what _m6Prepare does, 94-garden-world-1map6.js), so a walk goes round a stall and never into its corner. */
function gardenFairRoutes(g, was, now) {
  if (!g || g.sheet || g.liquid || !g.shoreCells) return;
  const W = GARDEN_WORLD, C = W.cols, F = _m6Data().sdf[0], off = [0.5, 0.25, 0.75, 0.08, 0.92], cells = new Set(), mine = (S) => (S && S.list || []).filter(b => /^fair piece/.test(String(b.src)));
  const key = (b) => b.x0 + ',' + b.y0 + ',' + b.x1 + ',' + b.y1, a = mine(was), z = mine(now), ka = new Set(a.map(key)), kz = new Set(z.map(key));
  for (const b of a.filter(q => !kz.has(key(q))).concat(z.filter(q => !ka.has(key(q))))) for (let y = Math.max(0, Math.floor(b.y0 - 1)); y <= Math.min(W.rows - 1, Math.floor(b.y1 + 1)); y++) for (let x = Math.max(0, Math.floor(b.x0 - 1)); x <= Math.min(C - 1, Math.floor(b.x1 + 1)); x++) cells.add(y * C + x);
  if (!cells.size) return;
  const ok = (x, y) => _m6GridFeet(g, x, y, M6_BODY.x, M6_BODY.y) && !_gwSolidHit(x, y, M6_BODY.x, M6_BODY.y);
  for (const i of cells) {
    const x = i % C, y = (i - x) / C; g.anchors.delete(i); g[i] = 1; g.shoreCells[i] = 1; if (g.shoreEdgeClear) g.shoreEdgeClear.fill(0, i * 8, i * 8 + 8);
    if (_m6Sdf(F, x + 0.5, y + 0.5) < -0.9 && !gardenPropWalk(x, y)) continue;
    if (ok(x + 0.5, y + 0.5)) { g[i] = 0; continue; } if (g.hard[i]) continue;
    s: for (const v of off) for (const u of off) if (ok(x + u, y + v)) { g[i] = 0; g.anchors.set(i, { x: x + u, y: y + v }); break s; }
  }
  g.probe = {}; g.contact = {}; if (g.fieldSteer) g.fieldSteer.clear(); _gw.reach = _gw.reachA = _gw.reachJob = null;
}
/** On the new map: is this bit of ground open, clear of every wall, trunk and thing the map itself stands there? */
function _gfaOpen6(x, y) { if (typeof GARDEN_MAP6 === 'undefined' || !GARDEN_MAP6) return true; const L = _m6Data(); return _m6Sdf(L.sdf[0], x, y) >= 0.25 && !_m6Hit(L, 0, x, y, 0.3, 0.3); }
/** The page's own fault rule for a piece (the audit's twin is cell-raster only): '' or why not. */
function gardenFairFault(kind, x, y, w, h, rows, ctx) {
  const hw = w / 2, rise = FAIR_RISE[kind] || 3, st = ctx.start;
  if (Math.hypot(x - st.x, y - h / 2 - st.y) < 2 + hw) return 'by the arrival point';
  for (let qy = y - h + 0.15; qy <= y - 0.05 + 1e-6; qy += 0.45) for (let qx = x - hw + 0.1; qx <= x + hw - 0.1 + 1e-6; qx += 0.45) {
    let c = null; try { c = gardenIslandBaseCell(qx, qy); } catch (e) { c = null; }
    if (!c || !c.land) return 'off the land';
    if (!_gfaOpen6(qx, qy)) return 'on something that stands there';
    if (_gksWet(qx, qy)) return 'in the water';
    if (c.solid) return 'on rock or a wall';
    if (c.route) return 'on a path';
    if (c.staticId) { let s = null; try { s = (gardenIslandData().static || []).find(q => q.id === c.staticId); } catch (e) { s = null; } if (s && !s.walk) return 'on ' + c.staticId; }
    if (c.reservation === 'apron' || c.reservation === 'facade') return 'on a door’s apron';
    try { if (gardenPlotNear(gardenIslandData(), qx, qy, 0.45)) return 'on a garden plot'; } catch (e) { /* no plots */ }
    if (typeof _plStoneAt === 'function' && _plStoneAt(qx, qy)) return 'on paving';
    try { if (typeof gardenAreaOpenAt === 'function' && !gardenAreaOpenAt(Math.floor(qx), Math.floor(qy))) return 'on closed land'; } catch (e) { /* open */ }
  }
  // level ground: a tent does not stand half down a bank (the corners, the middle and where one stands before it, within half a step of each other)
  { const V = window.Vale3D; let lo = 1e9, hi = -1e9; for (const [u, v] of [[-hw, -h], [hw, -h], [0, -h / 2], [-hw, 0.6], [hw, 0.6]]) { const g = V && V.height ? V.height(x + u, y + v) : NaN; if (Number.isFinite(g)) { lo = Math.min(lo, g); hi = Math.max(hi, g); } } if (hi - lo > 0.6) return 'on a slope'; }
  for (const t of ctx.things) if (gardenKindBoxesMeet(x, y, w, h, t.x, t.y, t.w || 1, t.h || 1)) return 'on ' + t.id;
  // what stops the feet (a painted thing, a trunk, a wall), the fair's own pieces apart
  try {
    const S = _gw.solids, x0 = x - hw - 0.15, x1 = x + hw + 0.15, y0 = y - h - 0.15, y1 = y + 0.2;
    for (let gy = Math.floor(y0); gy <= Math.floor(y1); gy++) for (let gx = Math.floor(x0); gx <= Math.floor(x1); gx++) for (const r of S.at.get(gx + ',' + gy) || []) { if (/^fair piece/.test(String(r.src)) || /^decoration/.test(String(r.src))) continue; if (x1 > r.x0 && x0 < r.x1 && y1 > r.y0 && y0 < r.y1 && (!r.form || typeof _gwFormHitsBox !== 'function' || _gwFormHitsBox(r.form, x0, y0, x1, y1))) return 'on ' + (r.src || 'something solid'); }
  } catch (e) { /* no walker yet */ }
  for (const d of ctx.doors) if (Math.abs(d.x - x) < hw + 0.4 && d.y < y && d.y > y - rise - 0.3) return 'in front of a door';
  // never behind something drawn in front of it (a boathouse's picture hid a stall behind it), and never under a tree's crown (a trunk in
  // front, or just at its sides: the crown would cover it); a tree behind it, its crown over the piece's roof, is ordinary depth
  for (const b of ctx.pictures) if (b.y > y + 0.05 && x + hw > b.x0 && x - hw < b.x1 && y - h < b.y && y > b.top) return 'behind ' + b.id;
  for (const t of ctx.trunks) if (t.y > y + 0.1 && t.y < y + 3.2 && Math.abs(t.x - x) < hw + 1) return 'under a tree';
  // (in 3D a big tree further in front stands between you and the whole of a stall)
  if (GARDEN_WORLD.v >= 6 || typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6) for (const t of ctx.trunks) if (t.y > y && t.y < y + 4.4 && Math.abs(t.x - x) < hw * 0.5 + 0.45) return 'behind a tree';
  // (a tent with its name over the front: no lamp of the map right before the name)
  if (w > 4 && rise >= 3) for (const t of ctx.lamps || []) if (t[1] > y - 0.1 && t[1] < y + 3 && Math.abs(t[0] - x) < hw * 0.7) return 'behind a lamp';
  // (a tall piece, the bell's tower or the carousel's canopy, stands up into the crown of a tree just beside it: its scale was drawn over the leaves)
  if (rise >= 4) for (const t of ctx.trunks) if (Math.abs(t.y - y) <= 1.2 && Math.abs(t.x - x) < hw + 1.2) return 'against a tree';
  for (const q of rows) for (const sp of gardenKindSpots({ kind: q.kind, x: q.x, y: q.y, w: q.w })) if (Math.abs(sp.stand.x - x) < hw + 0.2 && sp.stand.y > y - h - 0.2 && sp.stand.y < y + 0.25) return 'where one stands for the ' + q.id;
  for (const sp of gardenKindSpots({ kind, x, y, w })) {
    if (typeof _gwFree === 'function' && !_gwFree(sp.stand.x, sp.stand.y)) return 'its standing spot is shut in';
    try { if (typeof gardenReachableFromArrival === 'function' && !gardenReachableFromArrival(Math.floor(sp.stand.x), Math.floor(sp.stand.y))) return 'its standing spot cannot be reached'; } catch (e) { /* no map */ }
    for (const q of rows) if (Math.abs(sp.stand.x - q.x) < q.w / 2 + 0.2 && sp.stand.y > q.y - q.h - 0.2 && sp.stand.y < q.y + 0.25) return 'its standing spot is on the ' + q.id;
  }
  return '';
}
/** The map's own lamps, [x, y] each. */
function _gfaLamps() { try { const T = gardenIslandData().things, K = T.kinds.map(k => /lamp/.test(Array.isArray(k) ? k[0] : k)); return T.rows.filter(r => K[r[0]] && !r[4]).map(r => [r[1], r[2]]); } catch (e) { return []; } }
function _gfaPlanCtx() {
  const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start;
  const things = gardenAffordThings().filter(t => t.src !== 'fair' && t.src !== 'decor' && !(GARDEN_KINDS[t.kind] && GARDEN_KINDS[t.kind].mark) && t.kind !== 'pier' && t.kind !== 'bridge');
  // what is drawn standing up (its picture's bounds, as the native world drew it) and the painted trees' trunks, near the fair's grounds
  const pictures = [], trunks = [], W = GARDEN_WORLD;
  try { const w = window.GardenNative && GardenNative.world(), E = w && w.entities instanceof Map ? w.entities : null; if (E) for (const t of things) { if (!t.static) continue; const rec = E.get('prop:' + t.id), b = rec && rec.bounds; if (!b || !b.height) continue; const top = (b.y - W.sky) / W.cellH; if (t.y - top < 1.2) continue; pictures.push({ id: t.id, x0: b.x / W.cellW, x1: (b.x + b.width) / W.cellW, y: t.y, top }); } } catch (e) { /* not drawn yet */ }
  try { if (typeof _gwPaintedTrunks === 'function') for (const b of _gwPaintedTrunks(gardenIslandData()) || []) { if (b.sp && typeof gardenTreeKind === 'function' && !gardenTreeKind(b.sp)) continue; trunks.push({ x: (b.x0 + b.x1) / 2, y: b.y1 }); } } catch (e) { /* none painted */ }
  for (const t of things) if (/^(tree|fruit-tree|standing-tree)$/.test(t.kind)) trunks.push({ x: t.x, y: t.y });   // (the vale painter's own trees, found by their painted foot)
  const c = { start: st, things, doors: _gfaDoors(), pictures, trunks, lamps: _gfaLamps() };
  const L = _gfaLanding(), grounds = _gfaGrounds();
  const route = !grounds.length && L ? _gfaWalkPath({ x: L.x, y: L.box.y0 - 0.6 }, st) : null;
  // (step 2) an installation of the yard must also pass its own module's check where it would stand (the marble's handles, the court's
  // lantern rails, the soap films' open ground): made once for the whole plan (94-garden-zz-8fair-6yard.js)
  let extra = {}; try { extra = typeof gardenFairYardChecks === 'function' ? gardenFairYardChecks() || {} : {}; } catch (e) { extra = {}; }
  // (the yard's search first asks whether a footprint's cells are all open ground: the same cell rules as gardenFairFault's, a cell at a time)
  let D = null; try { D = gardenIslandData(); } catch (e) { D = null; }
  const cellOpen = (x, y) => {
    const qx = x + 0.5, qy = y + 0.5; let cc = null; try { cc = gardenIslandBaseCell(qx, qy); } catch (e) { cc = null; }
    if (!cc || !cc.land || cc.solid || cc.route || _gksWet(qx, qy) || !_gfaOpen6(qx, qy)) return false;
    if (cc.reservation === 'apron' || cc.reservation === 'facade') return false;
    if (cc.staticId) { const s = (D && D.static || []).find(q => q.id === cc.staticId); if (s && !s.walk) return false; }
    try { if (gardenPlotNear(D, qx, qy, 0)) return false; } catch (e) { /* no plots */ }
    if (typeof _plStoneAt === 'function' && _plStoneAt(qx, qy)) return false;
    try { if (typeof gardenAreaOpenAt === 'function' && !gardenAreaOpenAt(x, y)) return false; } catch (e) { /* open */ }
    return true;
  };
  const climb = (x0, y0, x1, y1) => { const V = window.Vale3D, d = V && V.height ? Math.abs(V.height(x0, y0) - V.height(x1, y1)) : 0; return Number.isFinite(d) ? d : 0; };
  return { kinds: GARDEN_KINDS, grounds, route, cellOpen, climb, cols: GARDEN_WORLD.cols, rows: GARDEN_WORLD.rows, fault: (k, x, y, w, h, rows) => gardenFairFault(k, x, y, w, h, rows, c) || (extra[k] ? extra[k](x, y) : ''), debug: c };
}
/** Is the ground known as it really is: the walker's grid, and in the 3D world every tree and bush as thick as it has grown (a plan made before that stood a stall in a hedge). */
function _gfaGroundKnown() {
  if (typeof _gw === 'undefined' || !_gw.grid || !_gw.solids) return false;
  return !(GARDEN_WORLD.map === 7 && window.GardenBodies7 && window.GardenVale3D && GardenVale3D.wanted() && typeof _fos !== 'undefined' && !_fos.grew);
}
/** Once for each visit of the fair: does every piece of the kept plan still stand free? You may have built or planted there since. If not, it is laid out again. */
function _gfaStillFree(key) {
  const P = _gfa.P, ck = key + '|' + (P ? P.vn : ''); if (_gfa.freeKey === ck || _gfa.job || !_gfaGroundKnown() || (typeof gardenReachReady === 'function' && !gardenReachReady(3))) return true; _gfa.freeKey = ck;
  try { const c = _gfaPlanCtx(), rows = _gfa.plan.rows; for (const r of rows) { if ((FAIR_PIECE.get(r.id) || {}).spiral) continue; const why = gardenFairFault(r.kind, r.x, r.y, r.w, r.h, rows.filter(q => q !== r), c.debug); if (why) { console.info('[fair] laid out again: ' + r.id + ' ' + why); return false; } } } catch (e) { console.error('[fair] still free', e); }
  return true;
}
/** The plan in use: the host's (a visit: the snapshot's fa.p), else ours (worked out once a layout, saved). null while it is worked out. */
function _gfaPlanNow(m) {
  if (_gfa.devPlan && !(m && m.visit)) return _gfa.devPlan;   // (a sandbox's look: gardenFairDevPlace)
  if (m && m.visit) {
    const snap = m.visit.snap || {}, key = 'v' + (m.visit.fid || '') + '|' + JSON.stringify((snap.fa && snap.fa.p) || null);
    if (_gfa.planKey === key && _gfa.plan) return _gfa.plan;
    if (snap.fa && Array.isArray(snap.fa.p) && snap.fa.p.length) { _gfa.plan = _gfaRowsFrom(snap.fa.p); _gfa.planKey = key; _gfa.job = null; return _gfa.plan; }
    if (!_gfa.job || _gfa.job.key !== key) _gfaStartJob(key, false);   // (an older host says nothing: worked out here from the same layout and day)
    return _gfa.plan && _gfa.planKey === key ? _gfa.plan : null;
  }
  const key = _gfaPlanKey(), W = _wdG(), saved = W['fa.plan'];
  if (_gfa.planKey === key && _gfa.plan) { if (!_gfaStillFree(key)) { _gfa.plan = null; _gfa.planKey = ''; delete W['fa.plan']; _gfaStartJob(key, true); return null; } _gfaYardSoon(key); return _gfa.plan; }
  if (saved && saved.k === key && Array.isArray(saved.p)) { _gfa.plan = _gfaRowsFrom(saved.p); _gfa.plan.yard = !!saved.y; _gfa.plan.pack = saved.pk || 'left'; _gfa.planKey = key; _gfaYardSoon(key); return _gfa.plan; }
  if (!_gfa.job || _gfa.job.key !== key) _gfaStartJob(key, true);
  return null;
}
/** (step 2) The yard's pass, once the fair's own plan is made: the installations' places (a longer search, a few ms a frame). */
function _gfaYardSoon(key, save) {
  if (_gfa.plan && !_gfa.plan.yard && !_gfa.job && !_gfa.devPlan) _gfaStartJob(key, save !== false, { rows: _gfa.plan.rows.slice(), left: _gfa.plan.left.slice(), pack: _gfa.plan.pack || 'left' });
}
function _gfaRowsFrom(p) {
  const rows = [];
  for (const r of p) { const P = FAIR_PIECES[r[0]], K = P && GARDEN_KINDS[P.kind]; if (!P || !K || P.when === 'boat') continue; rows.push({ id: P.id, kind: P.kind, x: r[1] / 10, y: r[2] / 10, w: K.w, h: K.h }); }
  return { rows, left: FAIR_PIECES.filter(P => P && P.when !== 'boat' && !rows.some(q => q.id === P.id)).map(P => ({ id: P.id, why: 'not in the plan' })) };
}
function _gfaStartJob(key, save, base) {
  if (!_gfaGroundKnown()) return;   // (planned once the walker knows the ground)
  _gfa.job = { key, save, base: base || null, gen: null, t0: performance.now() };
}
/** A few ms of planning a frame, never while walking. Two goes: the fair's own pieces (quick: they stand at once), then the yard's
 *  installations and the Show round them (step 2: a longer search). */
function _gfaPlanStep(budget) {
  const J = _gfa.job; if (!J) return;
  if (typeof wdWalkingLately === 'function' && wdWalkingLately()) return;
  if (typeof gardenReachReady === 'function' && !gardenReachReady(budget)) return;   // (what can be reached from the gate is asked at every place tried: known first, a little at a time, or the first question works it all out in one picture, 137 ms)
  if (!J.gen) { try { J.gen = gardenFairPlanGen(Object.assign(_gfaPlanCtx(), J.base ? { base: J.base } : { noSpiral: true })); } catch (e) { console.error('[fair] plan', e); _gfa.job = null; return; } }
  const t0 = performance.now(); let r = null;
  try { do { r = J.gen.next(); } while (!r.done && performance.now() - t0 < budget); } catch (e) { console.error('[fair] plan', e); _gfa.job = null; return; }
  J.slices = (J.slices || 0) + 1;
  if (!r.done) return;
  _gfa.job = null; _gfa.plan = r.value; _gfa.planKey = J.key; _gfa.planMs = Math.round(performance.now() - J.t0); if (J.base) { _gfa.yardMs = _gfa.planMs; _gfa.yardSlices = J.slices; }
  if (J.save) { try { _wdG()['fa.plan'] = Object.assign({ k: J.key, p: r.value.rows.map(q => [fairPieceNo(q.id), Math.round(q.x * 10), Math.round(q.y * 10)]), pk: r.value.pack || 'left' }, r.value.yard ? { y: 1 } : {}); _wdSave(); } catch (e) { /* worked out again next time */ } }
  if (r.value.left.length) { try { console.info('[fair] ' + (J.base ? 'the yard: ' : '') + 'left out for want of ground: ' + r.value.left.map(l => l.id + ' (' + l.why + ')').join(', ')); } catch (e) { /* no console */ } }
  if (!r.value.yard) _gfaYardSoon(J.key, J.save);
}
/** Is the fair's ground known here, with its games booth? (the Play menu's "At the fair" group; otherwise the games stay in their groups) */
function gardenFairSiteReady(m) {
  m = m || _gfaM(); if (!m || !_gfaOn()) return false;
  const P = m.visit ? null : _gfa.plan;
  const plan = P || _gfaPlanNow(m) || (m.visit ? null : (() => { const s = _wdG()['fa.plan']; return s && Array.isArray(s.p) ? _gfaRowsFrom(s.p) : null; })());
  return !!(plan && plan.rows.some(r => r.id === 'booth'));
}
/* ---------- by road: where the vale's landing is a long way off (map 6) the fair comes with a road engine and two wagons, and stands them on
   open grass beside its own pieces. M.path: from the parking place out along the way to the arrival point, never a named place ---------- */
function _gfaRoadSpot() {
  const pl = _gfa.plan; if (!pl || !pl.rows.length) return null;
  const key = 'road|' + _gfa.planKey + '|' + pl.rows.length; if (_gfa.moorKey === key) return _gfa.moor;
  // (some fourteen hundred places are tried: a few milliseconds at a time, none until it is found; asked by several in one frame, it works for one)
  let J = _gfa.moorJob; if (!J || J.key !== key) { J = _gfa.moorJob = { key, at: 0, it: _gfaRoadSteps(pl) }; _gfa.moor = null; } const t0 = performance.now(); if (t0 - J.at < 8) return null;
  for (;;) { const q = J.it.next(); if (q.done) { _gfa.moorJob = null; _gfa.moorKey = key; return _gfa.moor = q.value || null; } if (performance.now() - t0 > 3) { J.at = performance.now(); return null; } }
}
function* _gfaRoadSteps(pl) {
  const bw = 6.6, bh = 1.6, c = _gfaPlanCtx(), mid = _faMiddle(pl.rows, c.grounds, null), st = c.debug.start; if (!mid) return null; yield;
  const cands = []; for (let dy = -16; dy <= 16; dy++) for (let dx = -20; dx <= 20; dx++) cands.push([Math.round(mid.x) + dx, Math.round(mid.y) + dy, Math.hypot(dx, dy * 1.2) + (dy > 0 ? 5 : 0)]);   // (behind the stalls sooner than before them)
  cands.sort((a, b) => a[2] - b[2]);
  const ok = (x, y) => {
    for (let qy = Math.floor(y - bh); qy <= Math.floor(y); qy++) for (let qx = Math.floor(x - bw / 2); qx <= Math.floor(x + bw / 2); qx++) if (!c.cellOpen(qx, qy) || (typeof _gwFree === 'function' && !_gwFree(qx + 0.5, qy + 0.5))) return false;
    for (const q of pl.rows) if (gardenKindBoxesMeet(x, y + 0.8, bw + 1, bh + 1.6, q.x, q.y + 0.9, q.w, q.h + 0.9)) return false;
    for (const t of c.debug.things) if (gardenKindBoxesMeet(x, y, bw, bh, t.x, t.y, t.w || 1, t.h || 1)) return false;
    return true;
  };
  let n = 0; for (const [x, y] of cands) {
    if (++n % 8 === 0) yield; if (!ok(x, y)) continue;
    const way = _gfaWalkPath({ x: x - bw / 2 - 0.4, y: y - 0.6 }, st); if (!way || way.length < 2) continue;
    const path = [{ x: x + 2.3, y: y - 0.8 }, { x: x - bw / 2 - 0.2, y: y - 0.8 }]; let len = 0; for (const q of way) { const e = path[path.length - 1]; len += Math.hypot(q.x - e.x, q.y - e.y); path.push({ x: q.x, y: q.y }); if (len > 46) break; }
    return { x, y, side: 'road', path, len: len + bw, landing: { id: 'road', box: { x0: x - bw / 2, x1: x + bw / 2, y0: y - bh, y1: y } }, gang: { x, y }, out: path[path.length - 1] };
  }
  return null;
}
/** The place u cells along the way out from the parking place. */
function gardenFairRoadAt(M, u, out) {
  const o = out || {}, L = M.path; let i = 1; u = Math.max(0, u); while (i < L.length - 1) { const d = Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y); if (u <= d) break; u -= d; i++; }
  const a = L[i - 1], b = L[i], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = Math.min(1, u / d); o.x = a.x + (b.x - a.x) * k; o.y = a.y + (b.y - a.y) * k; return o;
}
/* ---------- the boat: open water by the landing, as long as its footprint, over nothing ---------- */
function _gfaMooring(why) {
  if (GARDEN_WORLD.v >= 6) return _gfaRoadSpot();
  const L = _gfaLanding(); if (!L) return null;
  // what is drawn near the landing: only the drawn world knows (not drawn yet: asked again next time)
  let E = null; try { const w = window.GardenNative && GardenNative.world(); E = w && w.entities instanceof Map && w.entities.size ? w.entities : null; } catch (e) { E = null; }
  if (!E) return null;
  // (worked out again when what is drawn changes: the player may put a feeder or a lantern in the water by the landing)
  const key = L.id + '|' + [L.box.x0, L.box.x1, L.box.y0, L.box.y1].join(',') + '|' + E.size;
  if (_gfa.moorKey === key && !why) return _gfa.moor;
  _gfa.moorKey = key; _gfa.moor = null;
  const K = GARDEN_KINDS['fair-barge'], bw = K.w, bh = K.h, rise = 3.6, b = L.box, mid = (b.x0 + b.x1) / 2, W = GARDEN_WORLD;
  // the decks that are built (a longer pier you have not built yet is open water)
  const decks = []; try { for (const d of typeof _gardenPierDecksNow === 'function' ? _gardenPierDecksNow() : []) decks.push(d); for (const r of gardenIslandData().static || []) if (r.walk && (!r.needs || (typeof gardenWorkOwned === 'function' && gardenWorkOwned(r.needs)))) decks.push(r); } catch (e) { /* the landing's own */ }
  const things = gardenAffordThings().filter(t => t.src !== 'fair' && t.kind !== 'pier' && !(GARDEN_KINDS[t.kind] && GARDEN_KINDS[t.kind].mark));
  // the fishing spots: the ones drawn standing in the water (the sunken log, the old wreck) she keeps clear of; the flat ones (weed
  // under the water, the drop-off's darker water) she may float over, but never over the middle, where your float sits
  const flat = typeof _GCW_FLAT !== 'undefined' ? _GCW_FLAT : null, spots = [], marks = [];
  try { for (const s0 of typeof GARDEN_SPOTS !== 'undefined' ? GARDEN_SPOTS : []) { const s = typeof _gtIslandSpot === 'function' ? _gtIslandSpot(s0) : s0; if (!Number.isFinite(s.x) || Math.hypot(s.x - mid, s.y - b.y1) > 16) continue; if (flat && flat.has(s0.id)) marks.push({ x: s.x, y: s.y }); else spots.push({ x: s.x, y: s.y, r: (s.r || 1.5) * 0.8 }); } } catch (e) { /* no spots */ }
  // whatever is drawn near the landing's far end: the layout's things (a boathouse's slipway is part of its picture), the player's own
  // pieces in the water (a feeder's float and flag, a lantern); not the landing itself, nor the spots' own art (the rules above)
  const pics = [];
  for (const [id, rec] of E) {
    // (only the layout's things and the player's own pieces, read by their names before their drawn bounds: a world has thousands)
    if (!(id.startsWith('prop:') || id.startsWith('plot:')) || id === 'prop:' + L.id || id.startsWith('prop:ca-')) continue;
    const q = rec && rec.bounds; if (!q || !q.width) continue;
    const x0 = q.x / W.cellW, x1 = (q.x + q.width) / W.cellW, y0 = (q.y - W.sky) / W.cellH, y1 = (q.y + q.height - W.sky) / W.cellH;
    if (x1 < b.x0 - 9 || x0 > b.x1 + 9 || y1 < b.y0 || y0 > b.y1 + 12) continue;
    pics.push({ id, x0, x1, y0, y1 });
  }
  // (the cheap rules first; the water under her sampled once per point, shared between the places tried)
  const wetMemo = new Map(), wetAt = (qx, qy) => { const k = qx.toFixed(2) + ',' + qy.toFixed(2); let v = wetMemo.get(k); if (v === undefined) { v = !!_gksWet(qx, qy); wetMemo.set(k, v); } return v; };
  const fits = (x, y) => {
    if (y > W.rows - 0.6) return 'off the map';
    for (const s of spots) { const cx = Math.max(x - bw / 2, Math.min(x + bw / 2, s.x)), cy = Math.max(y - bh, Math.min(y, s.y)); if (Math.hypot(cx - s.x, (cy - s.y) * 1.3) < s.r + 0.2) return 'on a fishing spot'; }
    for (const s of marks) if (s.x > x - bw / 2 - 0.3 && s.x < x + bw / 2 + 0.3 && s.y > y - rise - 0.2 && s.y < y + 0.4) return 'over the middle of a fishing spot';
    for (const p of pics) if (x + bw / 2 + 0.1 > p.x0 && x - bw / 2 - 0.1 < p.x1 && y + 0.2 > p.y0 && y - rise < p.y1) return 'over ' + p.id;
    for (const t of things) if (gardenKindBoxesMeet(x, y, bw, bh, t.x, t.y, t.w || 1, t.h || 1)) return 'on ' + t.id;
    for (let qy = y - bh; qy <= y + 0.01; qy += 1) for (let qx = x - bw / 2; qx <= x + bw / 2 + 0.01; qx += bw / 4) {
      if (!wetAt(qx, qy)) return 'on land';
      for (const r of decks) if (qx >= r.x - 0.2 && qx < r.x + r.w + 0.2 && qy >= r.y && qy < r.y + r.h + 0.2) return 'on a deck';
    }
    return '';
  };
  // along each long side of the landing, from its far end (she may reach a little past it) back towards the shore (her gangway down to
  // it); then at anchor off its far end, far enough out that you, standing at the end, are not behind her (you call across the water)
  const cands = [];
  for (const [side, x] of [['e', b.x1 + bw / 2 + 0.3], ['w', b.x0 - bw / 2 - 0.3]]) for (let y = b.y1 + 0.2; y >= b.y0 + bh + 0.6; y -= 0.5) cands.push([x, y, side]);
  for (let y = b.y1 + rise + 0.6; y <= b.y1 + rise + 6.1; y += 0.5) for (const dx of [0, -1, 1, -2, 2, -3, 3, -4, 4]) cands.push([mid + dx, y, 's']);
  for (const [x, y, side] of cands) {
    const no = fits(x, y); if (why) why.push(side + ' ' + x.toFixed(1) + ',' + y.toFixed(1) + ': ' + (no || 'OK'));
    if (!no) { _gfa.moor = { x, y, side, landing: L, gang: side === 'e' ? { x: b.x1, y: y - bh / 2 } : side === 'w' ? { x: b.x0, y: y - bh / 2 } : { x: mid, y: b.y1 } }; break; }
  }
  // where she sails in from and out to: the open water beyond the landing's far end (the way it points out from the shore), off the map
  if (_gfa.moor) {
    const M = _gfa.moor, upright = b.y1 - b.y0 >= b.x1 - b.x0, wetAt = (qx, qy) => { try { return _gksWet(qx, qy); } catch (e) { return true; } };
    const dx = upright ? 0 : wetAt(b.x1 + 3, (b.y0 + b.y1) / 2) ? 1 : -1, dy = upright ? (wetAt(mid, b.y1 + 3) ? 1 : -1) : 0, aside = M.side === 'w' ? -1 : M.side === 'e' ? 1 : 0;
    M.out = { x: M.x + dx * 16 + (upright ? aside * 3 : 0), y: M.y + dy * 16 + (upright ? 0 : 3) };
  }
  return _gfa.moor;
}
/** The boat's place now (cells) and its look: sailing in on the eve, moored, sailing out after packing, or away (null). */
// (out: an object to fill, so the boat's frame makes nothing new; she comes in from the open water off the landing's far end, M.out, and
// leaves the same way)
function _gfaBoatAt(P, M, out) {
  if (!P || !M) return null;
  if (M.path) {   // (by road: u = how far out along the way she is)
    const o = out || {}, inn = P.phase === 'eve' && P.t < 120, off = P.phase === 'pack' && P.t >= 120; if (P.phase === 'poster') return null;
    o.u = inn ? M.len * (1 - _gfaEase(P.t / 120)) : off ? M.len * _gfaEase((P.t - 120) / 120) : 0; gardenFairRoadAt(M, o.u, o); o.sail = inn || off; o.lit = inn; if (!o.sail) { o.x = M.x; o.y = M.y; } return o;
  }
  const o = out || {}, fx = M.out ? M.out.x : GARDEN_WORLD.cols + 6, fy = M.out ? M.out.y : M.y + 5;
  if (P.phase === 'eve' && P.t < 120) { const k = _gfaEase(P.t / 120); o.x = fx + (M.x - fx) * k; o.y = fy + (M.y - fy) * k; o.sail = true; o.lit = true; return o; }
  if (P.phase === 'pack' && P.t >= 120) { const k = _gfaEase((P.t - 120) / 120); o.x = M.x + (fx - M.x) * k; o.y = M.y + (fy - M.y) * k; o.sail = true; o.lit = false; return o; }
  if (P.phase === 'eve' || P.phase === 'open' || P.phase === 'night' || P.phase === 'pack') { o.x = M.x; o.y = M.y; o.sail = false; o.lit = false; return o; }
  return null;
}
function _gfaEase(k) { const q = 1 - Math.max(0, Math.min(1, k)); return 1 - q * q; }
const _gfaBoatO = { x: 0, y: 0, sail: false, lit: false };
/* ---------- what stands now ---------- */
function _gfaStands(def, P) {
  if (!def) return false;
  if (def.when === 'always') return true;
  if (!P) return false;
  if (def.when === 'show' && !(P.v && P.v.show)) return false;   // (step 2: the Show's marquee, only at the Lammas and Goose fairs)
  if (P.phase === 'eve') return P.t >= 120;
  if (P.phase === 'open' || P.phase === 'night') return true;
  if (P.phase === 'pack') return P.t < 120;
  return false;
}
function _gfaLit(m) { return !!m && (m.tod === 'dusk' || m.tod === 'night' || m.tod === 'evening'); }
/** A piece's look now: packed (the crates), up (open by day), lit (open at dusk and after), shut (closed for the night). */
function _gfaLook(def, P, m) {
  if (def.when === 'always') return _gfaLit(m) ? 'lit' : 'up';
  if (!P || P.phase === 'eve' || P.phase === 'pack') return 'packed';
  if (P.phase === 'night') return 'shut';
  return _gfaLit(m) ? 'lit' : 'up';
}
/** The rows for the act system, as found things (src 'fair'): the published set, the same between the eve's arrival and the packing. */
function gardenFairPieces() { return _gfa.rows; }
function gardenFairKey() { return _gfa.key; }
/** The rows that should stand now, and the aboard pieces' counters on the boat (stand points on the landing beside it). */
function _gfaWant(m, P) {
  const plan = _gfaPlanNow(m); if (!plan || !_gfaOn()) return [];
  const out = [];
  for (const q of plan.rows) {
    const def = FAIR_PIECE.get(q.id); if (!_gfaStands(def, P) || def.far) continue;   // (a far place is the picker's: nothing of the fair stands there)
    const K = GARDEN_KINDS[q.kind]; out.push({ id: 'fair:' + q.id, piece: q.id, kind: q.kind, x: q.x, y: q.y, w: q.w, h: q.h, front: 90, src: 'fair', name: K ? K.name : q.kind });
  }
  // aboard: a piece left out on the ground opens on the moored boat (from 18:00 the eve to packing, while she is moored)
  const M = _gfaMooring(), B = _gfaBoatAt(P, M);
  if (M && B && !B.sail) {
    const aboard = FAIR_PIECES.filter(d => d && d.aboard && _gfaStands(d, P) && !plan.rows.some(q => q.id === d.id)), lb = M.landing.box;
    aboard.forEach((d, i) => {
      const K = GARDEN_KINDS[d.kind];
      if (M.side === 'road') { const n = aboard.length; out.push({ id: 'fair:' + d.id, piece: d.id, kind: d.kind, x: M.x - 1 + (i - (n - 1) / 2) * 1.4, y: M.y, w: 0.6, h: 0.3, front: 90, src: 'fair', name: K ? K.name : d.kind, aboard: true }); return; }
      if (M.side === 's') {
        // (she lies at anchor off the end: the counters' places to stand are side by side at the landing's end, facing her)
        // (close together at the middle of the end: its corners are where an angler stands to fish)
        const a = K && K.acts && K.acts[0], dy = a && a.stand ? a.stand[1] : 0.5, n = aboard.length, x = (lb.x0 + lb.x1) / 2 + (i - (n - 1) / 2) * Math.min(0.3, (lb.x1 - lb.x0) / Math.max(1, n));
        out.push({ id: 'fair:' + d.id, piece: d.id, kind: d.kind, x, y: lb.y1 - 0.35 + dy, w: 0.6, h: 0.3, front: 270, src: 'fair', name: K ? K.name : d.kind, aboard: true });
        return;
      }
      const sx = M.side === 'e' ? lb.x1 + 0.25 : lb.x0 - 0.25, y = M.y - 1.45 + i * 0.95;   // (its foot on the boat's end by the landing: its place to stand, in front of it, is on the landing)
      out.push({ id: 'fair:' + d.id, piece: d.id, kind: d.kind, x: sx, y, w: 0.8, h: 0.5, front: M.side === 'e' ? 180 : 0, src: 'fair', name: K ? K.name : d.kind, aboard: true });
    });
  }
  return out;
}
/** Publish the wanted set only when it changed and you have stood still a moment (the scan and the walker read it then: never mid-walk). */
function _gfaPublish(m, P) {
  const want = _gfaWant(m, P), sig = want.map(r => r.id + '@' + r.x + ',' + r.y).join('|') + (typeof gardenFairYardSig === 'function' ? gardenFairYardSig(m) : '');   // (step 2: a cover comes off at a garden level: what stops the feet changes)
  _gfa.standSig = sig;
  if (sig === _gfa.key) return;
  const walking = (typeof _gw !== 'undefined' && _gw.moving) || (typeof wdWalkingLately === 'function' && wdWalkingLately());
  if (walking) { _gfa.stillT = 0; return; }
  if (!_gfa.stillT) { _gfa.stillT = performance.now(); return; }
  if (performance.now() - _gfa.stillT < 400 && _gfa.key) return;
  _gfa.stillT = 0; _gfa.key = sig; _gfa.rows = want; _gfa.solids = null;
  try { if (typeof _gks !== 'undefined') _gks.rev = (_gks.rev || 0) + 1; if (typeof gardenAffordReset === 'function') _gks.t = 0; } catch (e) { /* the walker catches up */ }
}
/** What stops the feet: each standing ground piece along its drawn foot (its places to stand are in front, clear of it). */
function gardenFairSolids() {
  if (_gfa.solids) return _gfa.solids;
  const out = [];
  for (const r of _gfa.rows) {
    if (r.aboard) continue;
    const K = GARDEN_KINDS[r.kind];
    if (K && K.yard) { const b = typeof gardenFairYardSolid === 'function' ? gardenFairYardSolid(r) : null; if (b) out.push(b); continue; }   // (step 2: an installation under its cover)
    if (!K || K.solid !== 'block') continue;
    const inset = r.kind === 'carousel' ? 0.25 : 0.08;
    if (r.kind === 'carousel') { const R = r.w / 2, cy = r.y - r.h / 2; for (const [a, b] of [[1, 0.38], [0.92, 0.72], [0.7, 0.94]]) out.push({ x0: r.x - R * a, y0: cy - r.h / 2 * b, x1: r.x + R * a, y1: cy + r.h / 2 * b - 0.05, src: 'fair piece ' + r.kind + ' [fair:' + r.piece + ']' }); continue; }   // (round, as it is)
    out.push({ x0: r.x - r.w / 2 + inset, y0: r.y - r.h + 0.12, x1: r.x + r.w / 2 - inset, y1: r.y - 0.02, src: 'fair piece ' + r.kind + ' [fair:' + r.piece + ']' });
  }
  const M = _gfa.moor; if (M && M.path && _gfa.rows.some(r => (FAIR_PIECE.get(r.piece) || {}).when === 'fair')) out.push({ x0: M.x - 3, y0: M.y - 1.35, x1: M.x + 3, y1: M.y - 0.25, src: 'fair piece wagons [fair:wagons]' });
  _gfa.solids = out; return out;
}
/* ---------- sprites ---------- */
function _gfaSpr(key) { return _gfa.S.get(key) || null; }
function _gfaDrop(key) { const S = _gfa.S.get(key); if (S) { try { S.remove(); } catch (e) { /* gone */ } _gfa.S.delete(key); } }
function _gfaDown() { for (const S of _gfa.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _gfa.S.clear(); if (typeof _gfgRidersOff === 'function') _gfgRidersOff(); _gfa.queue = []; _gfa.looks.clear(); for (const id of _gfa.glowIds) wdGlowOff(id); _gfa.glowIds = []; for (const S of _gfa.posters.values()) { try { S.remove(); } catch (e) { /* gone */ } } _gfa.posters.clear(); }
/** Click on a piece: its nearest move. */
function _gfaClick(pid) {
  try {
    if (typeof gardenFairYardClick === 'function' && gardenFairYardClick(pid)) return;   // (step 2: an installation's cover)
    const rows = typeof _gaStaticRows === 'function' ? _gaStaticRows().filter(r => r.src === 'fair:' + pid) : [];
    if (!rows.length) return;
    const r = rows.sort((a, b) => Math.hypot(a.stand.x - _gw.px, a.stand.y - _gw.py) - Math.hypot(b.stand.x - _gw.px, b.stand.y - _gw.py))[0];
    gartActRun(r.act, r);
  } catch (e) { console.error('[fair] click', e); }
}
/** Bring the sprites in line with what stands and how it looks (a compare a tick; the building is one a frame: _gfaBuildOne). */
function _gfaSync(m, P) {
  const want = new Map(), rows = _gfa.rows;
  for (const r of rows) {
    if (r.aboard) continue;
    const def = FAIR_PIECE.get(r.piece), look = _gfaLook(def, P, m), parts = typeof gardenFairParts === 'function' ? gardenFairParts(r, look) : [];
    for (const p of parts) want.set(r.piece + ':' + p.part, { r, part: p, look });
  }
  // the boat
  const M = _gfaMooring(), B = _gfaBoatAt(P, M);
  if (B && M) want.set('boat:hull', { boat: true, M, look: B.sail ? 'sail' : (P.phase === 'open' ? (_gfaLit(m) ? 'lit' : 'up') : P.phase === 'night' ? 'shut' : 'packed') });
  for (const [k, S] of _gfa.S) if (!want.has(k)) _gfaDrop(k);
  _gfa.queue = [];
  for (const [k, o] of want) {
    const S = _gfa.S.get(k), lk = o.look + '|' + (o.part ? o.part.sig || '' : '') + (o.boat ? '|' + rows.filter(r => r.aboard).map(r => r.piece).join(',') : '');
    if (!S) { _gfa.queue.push([k, o, lk]); continue; }
    if (S._gfaLook !== lk) _gfa.queue.push([k, o, lk]);   // (a new look: drawn again in the queue's turn, one a frame)
  }
  // the 10:00 unfolding, near enough to see it: the pieces come up one after another, not all in one frame
  if (_gfa.unfold && performance.now() - _gfa.unfold.t0 < 30000) _gfa.queue.sort((a, b) => (a[1].r ? FAIR_PIECE.get(a[1].r.piece).pri : 0) - (b[1].r ? FAIR_PIECE.get(b[1].r.piece).pri : 0));
}
function _gfaBuildOne() {
  const job = _gfa.queue.shift(); if (!job) return;
  const [k, o, lk] = job;
  if (_gfa.unfold && performance.now() - _gfa.unfold.t0 < 30000 && performance.now() < _gfa.unfold.next) { _gfa.queue.unshift(job); return; }
  if (_gfa.unfold) _gfa.unfold.next = performance.now() + 1400;
  let S = _gfa.S.get(k);
  // (a moving sprite, the boat or a horse, is made again for a new look: a moving sprite's drawing is made once, and a later change to it
  // did not show in the sandbox; a standing one takes its new drawing in place)
  if (S && (o.boat || (o.part && o.part.update))) { _gfaDrop(k); S = null; }
  if (o.boat) {
    const svg = typeof gardenFairBoatSvg === 'function' ? gardenFairBoatSvg(o.look, _gfa.rows.filter(r => r.aboard).map(r => r.piece), o.M.side) : '';
    if (!S) { S = wdSprite({ id: 'gfa-boat', x: o.M.x, y: o.M.y, still: false, hit: 0, svg, lift: 0, update: _gfaBoatFrame }); _gfa.S.set(k, S); }
    else wdArt(S, svg);
    S._gfaLook = lk; return;
  }
  const r = o.r, p = o.part, svg = p.svg();
  if (!S) {
    S = wdSprite(Object.assign({ id: 'gfa-' + k, x: r.x + (p.dx || 0), y: r.y + (p.dy || 0), z: p.z != null ? r.y + p.z : null, still: !p.update, ground: false, hit: p.hit || 0, hitUp: p.hitUp || 0, svg, lift: p.lift || 0, update: p.update || (() => {}) },
      p.hit ? { label: p.label || (GARDEN_KINDS[r.kind] || {}).name || 'The fair', cursor: 'hand', onClick: () => _gfaClick(r.piece) } : {}));
    S._gfaPart = p.part; S._gfaRow = r; _gfa.S.set(k, S);
  } else wdArt(S, svg);
  S._gfaLook = lk;
}
/* ---------- the boat's frame: where it is now (the eve's sail-in, the sail-out), a slow bob; nothing per frame far off ---------- */
function _gfaBoatFrame(dt, S) {
  const P = _gfa.P, M = _gfa.moor, B = _gfaBoatAt(P, M, _gfaBoatO); if (!B) return;
  S.x = B.x; S.y = B.y;
  if (!_gfa.near && !B.sail) return;
  const t = performance.now() / 1000; S.lift = Math.round((Math.sin(t * 0.9) * 1.4 + 1.4) * 10) / 10;
}
/* ---------- night glows: the fair's lamps (at most 12, two new a tick) ---------- */
function _gfaGlows(m) {
  const lit = _gfaLit(m), P = _gfa.P;
  const want = [];
  if (lit && _gfaOn()) {
    for (const r of _gfa.rows) {
      if (r.aboard) continue;
      const def = FAIR_PIECE.get(r.piece), look = _gfaLook(def, P, m); if (look !== 'lit') continue;
      for (const g of (typeof gardenFairGlowsOf === 'function' ? gardenFairGlowsOf(r) : [])) want.push(g);
    }
    const M = _gfa.moor, B = _gfaBoatAt(P, M); if (B && M && !B.sail && typeof gardenFairGlowsOf === 'function') for (const g of gardenFairGlowsOf({ kind: 'fair-barge', x: M.x, y: M.y, piece: 'boat', side: M.side })) want.push(g);
  }
  const ids = []; let made = 0;
  for (const g of want.slice(0, 12)) { ids.push(g.id); const cur = typeof _wd !== 'undefined' && _wd.glows ? _wd.glows.get(g.id) : null; if (cur && cur.isConnected) continue; if (made >= 2) continue; made++; wdGlow(g.id, g.svg, g.x, g.y); }
  for (const id of _gfa.glowIds) if (!ids.includes(id)) wdGlowOff(id);
  _gfa.glowIds = ids;
}
/* ---------- the fair folk: Mrs Tumble by the carousel's step, Burr behind the booth's counter (Hepzie is drawn in her tent or cabin) ---------- */
function _gfaFolkWant(m, P) {
  const out = [], hour = _gfaNow(m).min / 60;
  for (const r of _gfa.rows) {
    if (r.aboard) continue;
    const def = FAIR_PIECE.get(r.piece); if (!def || !def.folk) continue;
    const F = FAIR_FOLK[def.folk]; if (!F) continue;
    const look = _gfaLook(def, P, m); if (look === 'packed' || look === 'shut') continue;
    if (hour < F.hours[0] || hour >= F.hours[1]) continue;
    const at = typeof gardenFairFolkSpot === 'function' ? gardenFairFolkSpot(def.folk, r) : null; if (!at) continue;
    out.push({ id: def.folk, x: at.x, y: at.y, z: at.z, lift: at.lift || 0, r });
  }
  return out;
}
function _gfaFolkSync(m, P) {
  const want = _gfaFolkWant(m, P), ids = new Set(want.map(f => f.id));
  for (const [id, S] of _gfa.folk) if (!ids.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _gfa.folk.delete(id); }
  for (const f of want) {
    let S = _gfa.folk.get(f.id);
    if (S && (Math.abs(S.x - f.x) > 0.01 || Math.abs(S.y - f.y) > 0.01)) { S.x = f.x; S.y = f.y; }
    if (S) continue;
    const svg = typeof gardenFairFolkSvg === 'function' ? gardenFairFolkSvg(f.id) : ''; if (!svg) continue;
    S = wdSprite({ id: 'gfa-folk-' + f.id, x: f.x, y: f.y, z: f.z != null ? f.z : null, still: false, ground: false, hit: 0.55, hitUp: 26, svg, lift: f.lift || 0, label: FAIR_FOLK[f.id].name + ', ' + FAIR_FOLK[f.id].who, cursor: 'hand', onClick: () => gardenFairTalk(f.id), update() { } });
    _gfa.folk.set(f.id, S);
  }
}
/** Talk to one of the fair folk (a click: gardenFairActRows). */
function gardenFairTalk(id) {
  const F = FAIR_FOLK[id]; if (!F) return false;
  const S = _gfa.folk.get(id), m = _gfaM(), art = typeof gardenFairFolkSvg === 'function' ? gardenFairFolkSvg(id, true) : '';
  const line = F.hello[(gardenHash(id + '|' + (m ? m.today : '')) + Math.floor(performance.now() / 60000)) % F.hello.length];
  const at = S ? { x: S.x, y: S.y } : { x: _gw.px, y: _gw.py };
  if (id === 'tumble') { const P = _gfa.P, last = P && P.phase === 'open' && P.t >= 690; wdTalk({ name: F.name, art, lines: [last ? (P.day >= 2 ? F.waltz : F.last) : line], at, actions: [{ label: 'What’s on?', primary: true, run: () => { wdTalkClose(true); gardenFairProgramme(); } }].concat(typeof gardenFairRaceActs === 'function' ? gardenFairRaceActs() : []), bye: 'Thank you' }); return true; }   // (step 2: the three-legged race, tug of war)
  if (id === 'burr') { wdTalk({ name: F.name, art, lines: [_gfa.P && _gfa.P.phase !== 'open' && _gfa.P.phase !== 'night' ? F.away : line], at, actions: [{ label: 'Sit down for a game', primary: true, run: () => { wdTalkClose(true); gardenFairWalkTo('games'); } }, { label: 'Today’s prize', run: () => { wdTalkClose(true); gardenFairWalkTo('prizes'); } }], bye: 'Bye, Burr' }); return true; }
  return false;
}
/** The rows of the fair folk (the act system's own rows: 94-garden-zz-7act-1core.js gartActNearby). */
function gardenFairActRows(px, py) {
  const out = [];
  for (const [id, S] of _gfa.folk) {
    const d = Math.hypot(S.x - px, (S.y - py) * 1.3); if (d > 1.6) continue;
    out.push({ key: 'fair-folk:' + id, act: 'fair', src: 'fair-folk:' + id, run: () => gardenFairTalk(id), words: 'Talk to ' + FAIR_FOLK[id].name, x: S.x, y: S.y, promptY: S.y - 2.1, pri: 0.4 });
  }
  if (typeof gardenFairYardActRows === 'function') { try { for (const r of gardenFairYardActRows(px, py)) out.push(r); } catch (e) { /* none */ } }   // (step 2: the card on an installation's cover)
  if (typeof gardenFairMoreActRows === 'function') { try { for (const r of gardenFairMoreActRows(px, py)) out.push(r); } catch (e) { /* none */ } }   // (step 2: the Show, the races, a friend at the booth)
  return out;
}
/* ---------- walking to the fair's things (the Play menu's "At the fair" cards, the programme's buttons) ---------- */
function _gfaRowOf(pid) { return _gfa.rows.find(r => r.piece === pid) || null; }
function gardenFairWalkTo(what) {
  try {
    if (typeof gardenFairYardGo === 'function' && gardenFairYardGo(what)) return true;   // (step 2: an installation of the yard: its own way in)
    const pid = what === 'games' || what === 'prizes' || what === 'four' || what === 'song' || what === 'map' || what === 'stall' ? 'booth' : what === 'show' ? (_gfaRowOf('marquee') ? 'marquee' : 'tables') : what;
    const rows = typeof _gaStaticRows === 'function' ? _gaStaticRows().filter(r => r.src === 'fair:' + pid) : [];
    const want = what === 'prizes' || what === 'stall' ? rows.find(r => r.act === 'prizes') : rows[0];
    const r = want || rows[0]; if (!r) { wdWhisper('That is not out just now. The fair’s programme on the notice board says when it comes.', 5000); return false; }
    if (typeof gardenPopupClose === 'function') gardenPopupClose();
    _gfa.after = what === 'four' || what === 'song' || what === 'map' ? what : '';
    return gardenWalkToPoint(r.stand, () => { try { gartActRun(r.act, r); } catch (e) { /* stand there */ } }, { radius: 1.6 });
  } catch (e) { console.error('[fair] walk', e); return false; }
}
/* ---------- using a piece (the act system calls this as the move starts: 94-garden-zz-7act-1core.js _gaStart) ---------- */
// (step 2) the later files' moves, by act: the agility ring, the Show's marquee (gardenFairUseAdd at their load); and their ticks and ends
const _gfaUses = new Map(), _gfaTicks = [], _gfaEnds = [];
function gardenFairUseAdd(act, fn) { _gfaUses.set(act, fn); }
function gardenFairTickAdd(fn, end) { _gfaTicks.push(fn); if (end) _gfaEnds.push(end); }
function gardenFairUse(cur, spot) {
  const pid = String(spot && spot.src || '').replace(/^fair:/, ''), act = cur && cur.id; if (!pid) return;
  const m = _gfaM(); if (!m) return;
  _gfaSeen(m);
  const more = _gfaUses.get(act); if (more) { try { more(cur, spot, pid, m); } catch (e) { console.error('[fair] ' + act, e); } return; }
  if (act === 'games') { if (typeof gardenFairBooth === 'function') gardenFairBooth(cur, spot); return; }
  if (act === 'prizes') { setTimeout(() => { try { if (typeof _gpStall === 'function') _gpStall(); } catch (e) { console.error('[fair] prizes', e); } }, 250); return; }
  if (act === 'fortune') { setTimeout(() => { if (typeof gardenFairFortune === 'function') gardenFairFortune(spot); }, 650); return; }
  if (act === 'souvenirs') { setTimeout(() => { if (typeof gardenFairSouvenirs === 'function') gardenFairSouvenirs(); }, 250); return; }
  if (typeof gardenFairPlay === 'function') gardenFairPlay(act, pid, cur, spot);
}
/** The first time you come to a fair (its stamp: fa.at.<vn>). */
function _gfaSeen(m) {
  const P = _gfa.P; if (!P || P.phase !== 'open' && P.phase !== 'night') return;
  const W = _wdG(), k = 'fa.at.' + P.vn; if (!W[k]) { W[k] = m.today; _wdSave(); }
}
/* ---------- the programme: what came, and a way to each ---------- */
function gardenFairProgramme() {
  const P = _gfa.P, v = P ? P.v : (gardenFairNext(_gfaNow(_gfaM()).iso, _gfaNow(_gfaM()).south)[0] || {}).v;
  const have = _gfa.rows.map(r => r.piece);
  const words = { carousel: ['The carousel', 'Free rides, three turns a go.'], coconut: ['The coconut shy', 'Three balls. Knock one down.'], bell: ['The strength bell', 'Swing the mallet. Ring the bell.'], ducks: ['Hook-a-duck', 'Everybody wins.'], rings: ['Ring-toss', 'Five rings. Ring a bottle.'], booth: ['The games booth', 'Four in a row (with your pet, or a friend on the far stool), the bird bells, the patchwork map, and the prize shelf.'], fortune: ['Old Hepzie', 'One true thing you have not found yet. Five coins.'], souvenir: ['The souvenir stall', 'Fair things for your garden.'], band: ['The band', 'Play along.'],
    marquee: ['The Vale Show', 'In the marquee: your best vegetable, fish, posy, bake and oddest find. Entries close on Sunday at noon; rosettes at four.'], tables: ['The Vale Show', 'On the trestle tables: your best vegetable, fish, posy, bake and oddest find. Entries close on Sunday at noon.'], agility: ['The agility ring', 'Your pet, a course, and three rosettes to win.'] };
  wdPage({ title: v ? v.name : 'The fair', text: [P && (P.phase === 'open' || P.phase === 'night') ? 'Open ten till ten. Everything that came down the road is here:' : 'The fair comes by road, at dusk. When it is here, this is what comes:'],
    after(el) {
      const list = _gdpEl('div', 'gfa-prog');
      for (const id of ['carousel', 'coconut', 'bell', 'ducks', 'rings', 'marquee', 'tables', 'booth', 'agility', 'fortune', 'souvenir', 'band']) {
        if (!have.includes(id)) continue;
        const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, words[id][0])); t.appendChild(_gdpEl('small', 'muted', words[id][1] + (_gfaRowOf(id) && _gfaRowOf(id).aboard ? ' At the wagons.' : ''))); row.appendChild(t);
        row.appendChild(uiButton({ label: 'Walk me there', icon: 'footprints', size: 'sm', run: () => { try { document.querySelector('.wd-pagedlg .dialog-close, .wd-pagedlg [aria-label="Close"]')?.click(); } catch (e) { /* closed */ } setTimeout(() => gardenFairWalkTo(id), 120); } }));
        list.appendChild(row);
      }
      if (!list.childElementCount) list.appendChild(_gdpEl('p', 'muted', 'Nothing is out just now.'));
      // (step 2) the fair's games with the folk and friends: the three-legged race, tug of war (94-garden-zz-8fair-7race.js)
      try { for (const a of typeof gardenFairRaceActs === 'function' ? gardenFairRaceActs() : []) { const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, a.label)); t.appendChild(_gdpEl('small', 'muted', a.label === 'Tug of war' ? 'You and your friends against three of the folk. Pull on the drum’s beat.' : 'Tied at the ankle with a partner. Left, right, left.')); row.appendChild(t); row.appendChild(uiButton({ label: 'Start', icon: 'flag', size: 'sm', run: () => { try { document.querySelector('.wd-pagedlg .dialog-close, .wd-pagedlg [aria-label="Close"]')?.click(); } catch (e) { /* closed */ } setTimeout(() => a.run(), 120); } })); list.appendChild(row); } } catch (e) { /* no games */ }
      // (step 2) the Vale Show's entries, from here too: where no marquee or table fits, this is the way in
      try { const S = typeof gardenFairShowNow === 'function' ? gardenFairShowNow() : null; if (S && S.stage !== 'early') { const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, 'The Vale Show')); t.appendChild(_gdpEl('small', 'muted', S.stage === 'entries' ? 'Enter your best: entries close on Sunday at noon.' : 'See the tables and the rosettes.')); row.appendChild(t); row.appendChild(uiButton({ label: S.stage === 'entries' ? 'Enter' : 'See', icon: 'award', size: 'sm', run: () => { try { document.querySelector('.wd-pagedlg .dialog-close, .wd-pagedlg [aria-label="Close"]')?.click(); } catch (e) { /* closed */ } setTimeout(() => gardenFairShowOpen(S.stage === 'entries' ? 'enter' : 'look'), 120); } })); list.appendChild(row); } } catch (e) { /* no Show */ }
      el.appendChild(list);
    } });
}
/* ---------- the poster on every notice board, the week before; the eve's card in the post; the notice board's card; the year ---------- */
function _gfaPosterUp(P) { return !!P && (P.phase === 'poster' || P.phase === 'eve' || P.phase === 'open' || P.phase === 'night'); }
function _gfaPosters(m, P) {
  const up = _gfaPosterUp(P) && _gfaOn(), want = new Map();
  if (up) for (const t of gardenAffordThings()) { if (t.kind !== 'notice-board') continue; want.set(t.id, t); }
  for (const [id, S] of _gfa.posters) if (!want.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _gfa.posters.delete(id); }
  for (const [id, t] of want) {
    if (_gfa.posters.has(id)) continue;
    let top = 1.6; try { const b = typeof gardenAffordDrawnBase === 'function' ? gardenAffordDrawnBase(t) : null; const w = window.GardenNative && GardenNative.world(), rec = w && w.entities instanceof Map ? w.entities.get('prop:' + t.id) : null; if (rec && rec.bounds && rec.bounds.height) top = rec.bounds.height / GARDEN_WORLD.cellH; void b; } catch (e) { /* a guess */ }
    const S = wdSprite({ id: 'gfa-poster-' + id, x: t.x + 0.18, y: t.y + 0.02, z: t.y + 0.04, still: true, hit: 0, svg: typeof gardenFairPosterSvg === 'function' ? gardenFairPosterSvg(top) : '', lift: 0, update() { } });
    _gfa.posters.set(id, S);
  }
}
/** Reading a notice board while the poster is up (the act system's read move): the programme. */
function gardenNoticeRead(spot) {
  const m = _gfaM(), P = _gfa.P || gardenFairPhaseNow(m); if (!_gfaPosterUp(P) || !_gfaOn()) return;
  setTimeout(() => { try { const W = FAIR_WORDS.poster(P.v), days = Math.max(0, Math.round((Date.parse(P.from + 'T12:00:00Z') - Date.parse(_gfaNow(m).iso + 'T12:00:00Z')) / 86400000));   // clock-ok: days to the fair
    wdPage({ title: W[0], text: [W[1], days ? `It comes in ${days === 1 ? 'one day' : days + ' days'}.` : P.phase === 'eve' ? 'The wagons come in tonight.' : 'It is here now.', W[2]], foot: 'Pinned to every notice board in the vale.' }); } catch (e) { console.error('[fair] poster', e); } }, 700);
}
/** The menu's Notice board: the fair's card (what is on, or when it comes). */
function gardenFairNoticeCards(cards, m) {
  if (typeof gardenFairHomeCards === 'function') { try { gardenFairHomeCards(cards, m); } catch (e) { /* none */ } }   // (step 2: going away? ask a friend to mind the garden: 94-garden-zz-8fair-8home.js)
  if (!_gfaOn() || typeof _gcpCard !== 'function') return;
  const T = _gfaNow(m), P = gardenFairPhase(T.iso, T.min, T.south), n = gardenFairNext(T.iso, T.south)[0];
  const C = _gcpCard(P && (P.phase === 'open' || P.phase === 'night') ? P.v.name + ' is here' : 'The travelling fair', 'tent');
  const p = (t) => C.appendChild(_gdpEl('p', 'gca-p', t));
  if (P && P.phase === 'open') p('Open now, till ten tonight, on the fair ground: rides, games and prizes.');
  else if (P && P.phase === 'night') p('Shut for the night. It opens again at ten in the morning.');
  else if (P && P.phase === 'eve') p('The fair’s wagons are due tonight. It opens at ten tomorrow.');
  else if (P && P.phase === 'pack') p('Packing up. The wagons leave this morning. The games booth stays.');
  else if (P && P.phase === 'poster' && n) p(`${n.v.name} comes by road in ${n.days === 1 ? 'one day' : n.days + ' days'}. Friday to Sunday, ten till ten.`);
  else if (n) p(`Next: ${n.v.name}, in ${n.days} days. The games booth is open all year.`);
  const f = _gdpEl('div', 'gd-card-f'); f.appendChild(_gdpBtn('The programme', { icon: 'list', run: () => gardenFairProgramme() })); if (gardenFairSiteReady(m)) f.appendChild(_gdpBtn('Walk to the games booth', { icon: 'footprints', run: () => gardenFairWalkTo('games') })); C.appendChild(f);
  cards.appendChild(C);
}
/** The Journal's "The year": each visit, with "in N days" inside a week (the Frost Fair's own row is folk3's; the boat's is said here). */
function gardenFairBoxRows(el, m) {
  if (!_gfaOn()) return;
  try {
    const T = _gfaNow(m);
    for (const x of gardenFairNext(T.iso, T.south)) {
      const d = _gdpEl('div', 'wd-yearrow' + (x.days === 0 ? ' is-now' : '')), dd = new Date(x.from + 'T12:00:00Z');   // clock-ok: a calendar day
      d.innerHTML = `<span class="wd-date" aria-hidden="true"><b>${dd.getUTCDate()}</b><small>${esc(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dd.getUTCMonth()])}</small></span>`;
      const went = !!_wdG()['fa.at.' + x.vn], t = _gdpEl('span', 'wd-letter-t');
      t.appendChild(_gdpEl('b', null, (x.v.with ? 'The fair’s wagons, for ' + x.v.short : x.v.name) + (x.days === 0 ? ': now' : x.days <= 7 ? `: in ${x.days === 1 ? 'one day' : x.days + ' days'}` : '')));
      t.appendChild(_gdpEl('small', 'muted', (x.v.with ? 'Rides and games on the fair ground while the Frost Fair is on.' : 'The travelling fair comes by road: rides, games and prizes, Friday to Sunday.') + (went ? ' You went.' : '')));
      d.appendChild(t); el.appendChild(d);
    }
  } catch (e) { /* later */ }
}
/** The eve's card, brought by the post (94-garden-wonder-2post.js reads these): due on the eve, read any time after. */
function _wdFairLetters(m) {
  if (!m || m.visit) return [];
  // (step 2) friends' cards for a day of the year come in the post too, whether or not the fair is switched on
  const more = typeof gardenFairInviteLetters === 'function' ? gardenFairInviteLetters(m) : [];
  if (!_gfaOn()) return more;
  const T = _gfaNow(m), P = gardenFairPhase(T.iso, T.min, T.south);
  if (!P || P.phase !== 'eve' && !(P.phase === 'poster' && T.iso === P.eve)) return more;
  return [_wdFairLetterRow(P.vn, P.v)].concat(more);
}
function _wdFairLetterRow(vn, v) { return { id: 'fair-' + vn, from: 'Perpetua', card: 'sea', text: FAIR_WORDS.eveCard(v), sign: 'Perpetua, Post', due: '' }; }
function _wdFairLettersHad() {
  const W = _wdG(), out = [];
  for (const k of Object.keys(W)) { const mm = /^l\.fair-(\d+)$/.exec(k); if (!mm) continue; const vn = Number(mm[1]), v = FAIR_VISITS[vn % FAIR_VISITS.length]; if (v) out.push(_wdFairLetterRow(vn, v)); }
  if (typeof gardenFairInviteLetters === 'function') { try { for (const r of gardenFairInviteLetters(null, true)) if (W['l.' + r.id]) out.push(r); } catch (e) { /* none */ } }   // (step 2: friends' cards, read)
  return out;
}
/* ---------- the mini map: a small striped tent where the fair stands ---------- */
function gardenFairMapMark(m) {
  if (!_gfaOn()) return '';
  const b = _gfa.rows.find(r => r.piece === 'carousel') || _gfa.rows.find(r => r.piece === 'booth'); if (!b) return '';
  const x = b.x, y = b.y - b.h / 2;
  return `<g class="gfa-mapmark" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-1.6 0.9L0 -1.5L1.6 0.9z" fill="#c8453a" stroke="#fff" stroke-width=".22"/><path d="M-0.55 0.9L0 -1.5L0.55 0.9z" fill="#f6ecd6"/><path d="M0 -1.5v-0.8l0.9 0.35z" fill="#f2c43a"/></g>`;
}
/* ---------- friends: what a friend sees (the snapshot's fa; the shape is GARDEN_SCHEMA's, lib/friends/garden.mjs) ---------- */
function gardenFairWire() {
  try {
    const W = _wdG(), out = {};
    if (_gdSouth()) out.s = 1;
    const plan = _gfa.plan || (W['fa.plan'] && Array.isArray(W['fa.plan'].p) ? _gfaRowsFrom(W['fa.plan'].p) : null);
    if (plan && plan.rows.length) out.p = plan.rows.slice(0, 16).map(q => [fairPieceNo(q.id), Math.round(q.x * 10), Math.round(q.y * 10)]);
    let v = -1; for (const k of Object.keys(W)) { const mm = /^fa\.at\.(\d+)$/.exec(k); if (mm) v = Math.max(v, Number(mm[1])); } if (v >= 0) out.v = Math.min(9999, v);
    const y = String(_gdToday()).slice(0, 4), r = [W['fa.yr.' + y + '.bell'], W['fa.yr.' + y + '.coconut'], W['fa.yr.' + y + '.ducks'], W['fa.yr.' + y + '.rings']].map(n => Math.max(0, Math.min(999, Math.floor(Number(n) || 0))));
    if (r.some(Boolean)) out.r = r;
    // (step 2) your Vale Show entries, this year's Year Wheel stamps (public events only)
    try { const sh = typeof gardenFairShowWire === 'function' ? gardenFairShowWire() : null; if (sh) out.sh = sh; } catch (e) { /* optional */ }
    try { const yw = typeof gardenFairYearWire === 'function' ? gardenFairYearWire() : 0; if (yw) out.yw = yw; } catch (e) { /* optional */ }
    return Object.keys(out).length ? out : null;
  } catch (e) { return null; }
}
/** Your friends' fair fields, as this page holds their gardens (each through gardenFairClean): [{ id, name, fa, at }]. (gtgFriends hands
 *  out only what friends share together, so the fair reads the snapshots itself: step 1's bests read a field that was never there.) */
function gardenFairFriends() {
  const out = [];
  try {
    const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (!d || !d.gardens || typeof _gscFriendList !== 'function') return out;
    for (const f of _gscFriendList()) { const g = d.gardens[f.id], fa = g && g.snap ? gardenFairClean(g.snap.fa) : null; if (fa) out.push({ id: f.id, name: typeof _gscFirst === 'function' ? _gscFirst(f.id) : 'A friend', fa, at: g.at || 0, snap: g.snap }); }
  } catch (e) { /* none */ }
  return out;
}
/** A friend's bests this year, from their snapshot: [{ name, bell, coconut, ducks, rings }]. */
function gardenFairFriendBests() {
  const out = [];
  try { for (const f of gardenFairFriends()) { const fa = f.fa; if (!Array.isArray(fa.r)) continue; out.push({ name: f.name || 'A friend', bell: fa.r[0] || 0, coconut: fa.r[1] || 0, ducks: fa.r[2] || 0, rings: fa.r[3] || 0 }); } } catch (e) { /* none */ }
  return out;
}
/* ---------- the Play menu: "At the fair" (94-garden-play-0kit.js asks) ---------- */
function gardenFairPlayCard(r, m) {
  m = m || _gfaM();
  // (step 2) an installation of the yard, the agility ring: theirs to say
  if (typeof gardenFairYardCard === 'function') { const y = gardenFairYardCard(r, m); if (y) return y; }
  const here = gardenFairSiteReady(m);
  return { here, where: here ? (r.id === 'stall' ? 'At the games booth’s prize shelf, on the fair ground · Walk there' : 'At the fair’s games booth, on the fair ground · Walk there') : '' };
}
/* ---------- the module ---------- */
function _gfaTick(m) {
  const P = gardenFairPhaseNow(m); const was = _gfa.P; _gfa.P = P;
  // (a new visit, a new garden: start again)
  const vk = m.visit ? 'v' + (m.visit.fid || '') : 'me'; if (vk !== _gfa.visitKey) { _gfa.visitKey = vk; _gfaDown(); _gfa.key = ''; _gfa.rows = []; _gfa.plan = null; _gfa.planKey = ''; _gfa.job = null; }
  if (!_gfaOn()) { if (typeof _gfoStop === 'function') _gfoStop(); if (_gfa.S.size || _gfa.rows.length) { _gfaDown(); _gfa.rows = []; _gfa.key = ''; _gfa.solids = null; try { _gks.rev = (_gks.rev || 0) + 1; } catch (e) { /* fine */ } } return; }
  _gfaPublish(m, P);
  const near = _gfa.rows.some(r => Math.hypot(r.x - _gw.px, r.y - _gw.py) < 24) || (_gfa.moor && Math.hypot(_gfa.moor.x - _gw.px, _gfa.moor.y - _gw.py) < 24);
  _gfa.near = near;
  // opening time while you are near: the unfolding
  if (was && P && was.phase !== 'open' && P.phase === 'open' && near && !m.visit) { _gfa.unfold = { t0: performance.now(), next: 0 }; const W = _wdG(); if (!W['fa.seen.' + P.vn]) { W['fa.seen.' + P.vn] = m.today; _wdSave(); } }
  _gfaSync(m, P);
  _gfaFolkSync(m, P);
  _gfaPosters(m, P);
  if (performance.now() - _gfa.glowT > 1000) { _gfa.glowT = performance.now(); _gfaGlows(m); }
  if (typeof gardenFairGamesTick === 'function') gardenFairGamesTick(m, P);
  if (typeof gardenFairLiveTick === 'function') gardenFairLiveTick(m, P);
  if (typeof gardenFairOrganTick === 'function') gardenFairOrganTick();
  // (step 2) the yard's installations, the Show, the year's stamps, the races, a friend at the booth: each its own file's tick
  for (const fn of _gfaTicks) { try { fn(m, P); } catch (e) { console.error('[fair]', e); } }
  _gfaTidy(m);
}
/** A tidy pass, once a day: fa.*.<day> keys older than 60 days go (fa.at, fa.rec and the plan stay). */
function _gfaTidy(m) {
  if (m.visit || _gfa.tidied === m.today) return; _gfa.tidied = m.today;
  const W = _wdG(), cut = _gdAddDays(m.today, -60); let n = 0;
  for (const k of Object.keys(W)) { if (!k.startsWith('fa.') || /^fa\.(at|rec|plan|yr)\./.test(k) || k === 'fa.plan') continue; const mm = /(\d{4}-\d{2}-\d{2})$/.exec(k); if (mm && mm[1] < cut) { delete W[k]; n++; } }
  if (n) _wdSave();
}
wdMod({
  id: 'fair', pref: 'fair', visit: true,
  begin() { _gfa.key = ''; _gfa.rows = []; _gfa.solids = null; _gfa.stillT = 0; _gfa.looks.clear(); },
  frame(dt) {
    if (_gfa.job) { _gfaPlanStep(6); return; }
    if (_gfa.queue.length && !(typeof wdWalkingLately === 'function' && wdWalkingLately() && _gfa.S.size > 2)) { try { _gfaBuildOne(); } catch (e) { console.error('[fair] build', e); _gfa.queue.shift(); } }
    if (_gfa.near && typeof gardenFairFrame === 'function') gardenFairFrame(dt);
  },
  tick(m) { try { _gfaTick(m); } catch (e) { console.error('[fair]', e); } },
  end() { _gfaDown(); for (const S of _gfa.folk.values()) { try { S.remove(); } catch (e) { /* gone */ } } _gfa.folk.clear(); if (_gfa.rows.length) { _gfa.rows = []; _gfa.key = ''; _gfa.solids = null; try { _gks.rev = (_gks.rev || 0) + 1; } catch (e) { /* fine */ } } if (typeof gardenFairGamesEnd === 'function') gardenFairGamesEnd(); if (typeof _gfoStop === 'function') _gfoStop(); for (const fn of _gfaEnds) { try { fn(); } catch (e) { /* fine */ } } },
});
/** Console only (a sandbox's look at a piece this layout has no room for): stand it at x, y for this visit, never saved, and clear any piece
 *  it would stand on. No id: back to the real plan. */
function gardenFairDevPlace(id, x, y) {
  if (!id) { _gfa.devPlan = null; _gfa.key = ''; return 'cleared'; }
  const P = FAIR_PIECE.get(id), K = P && GARDEN_KINDS[P.kind], base = _gfa.devPlan || _gfa.plan; if (!K || !base) return 'no plan yet';
  const nx = +x, ny = +y, hit = (r) => Math.abs(r.x - nx) < (r.w + K.w) / 2 + 0.5 && r.y > ny - K.h - 0.5 && r.y - r.h < ny + 0.5;
  _gfa.devPlan = { rows: base.rows.filter(r => r.id !== id && !hit(r)).concat([{ id, kind: P.kind, x: nx, y: ny, w: K.w, h: K.h }]), left: base.left.filter(l => l.id !== id) };
  _gfa.key = ''; return 'placed';
}
/** Console only (and the sandbox check): every place the boat was tried and why each was refused. */
function gardenFairMoorWhy() { const why = []; _gfaMooring(why); return why.join(' | '); }
/** Console only (and the sandbox check): the plan, what stands, the phase. */
function gardenFairDev() {
  const m = _gfaM(), P = gardenFairPhaseNow(m), plan = _gfa.plan;
  return JSON.stringify({ phase: P ? [P.v.id, P.vn, P.phase, P.day, P.t] : null, plan: plan ? plan.rows.map(r => [r.id, r.x, r.y]) : null, left: plan ? plan.left : null, ms: _gfa.planMs, job: !!_gfa.job, rows: _gfa.rows.map(r => r.piece + (r.aboard ? '*' : '')), sprites: _gfa.S.size, queue: _gfa.queue.length, moor: _gfa.moor ? [_gfa.moor.x, _gfa.moor.y, _gfa.moor.side] : null, folk: [..._gfa.folk.keys()], glows: _gfa.glowIds.length });
}
