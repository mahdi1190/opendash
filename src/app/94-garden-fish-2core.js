/* ============================================================
   GARDEN, fishing and bug catching: THE ENGINE (2.22). Everything is kept in state.garden, in the garden's own
   ledger and maps, so it syncs, folds and undoes like the rest (94-garden-1core.js):

     state.garden.fl   {fishId: {n, b (best cm), q (best quality), d (first day), l (last day), g (came as a gift)}}
     state.garden.bl   {bugId: {n, d, l, g}}
     state.garden.fd   {day: {c (fish landed: past GARDEN_CATCH_ECON.xpFish they earn no XP; before 2.34, casts), k: [bug sightings already caught], mf, mb (market coins at full rate), o: {orderId: 1}}}
     state.garden.prefs.{rod, net, bait, bobber, show: {f: [fishIds], b: [bugIds]}, px, py}
     ledger kinds      fc (a fish caught), bc (a bug netted), ct (a cast's bait), od (an order filled), gv (a catch given),
                       gu (a catch unwrapped), plus b (buying gear) and s (selling) as before
     items             fish:<id>-<q>, bug:<id>, gear:<id>, bait:<id>

   What the page does with these (casting, the reel, the net, the pier) is 94-garden-fish-3game.js; the book, the tackle shop,
   the market and the showcase are 94-garden-fish-4page.js. Calm rules, as everywhere in the garden: nothing is lost, a fish
   that gets away costs only the cast, and the market never shuts (past its daily appetite it pays a fifth).
   ============================================================ */
function _gcFd(g, day) { day = day || _gdToday(); if (!g.fd[day] || typeof g.fd[day] !== 'object') g.fd[day] = {}; return g.fd[day]; }
function _gcRand() { return Math.random(); }   // clock-ok: luck at the water, not a date

/* ---------- gear ---------- */
function gardenGearOwned(id) {
  const d = gardenGearDef(id); if (!d) return false;
  return !!d.own || gardenHas('gear:' + id) > 0 || d.kind === 'lake' && /^pier-\d$/.test(id) && GARDEN_WORLD.v >= 6;   // (the big map's pier is built already)
}
function gardenGearBest(list) { let best = list[0]; for (const d of list) if (gardenGearOwned(d.id) && d.tier > best.tier) best = d; return best; }
function _gcPick(kind, list, pref) { const p = pref && list.find(d => d.id === pref); return p && gardenGearOwned(p.id) ? p : gardenGearBest(list); }
function gardenRod() { return _gcPick('rod', GARDEN_RODS, _gdG().prefs.rod); }
function gardenNet() { return _gcPick('net', GARDEN_NETS, _gdG().prefs.net); }
/** The bait you carry: the chosen one if you have some left, else the free worms. */
function gardenBait() {
  const id = _gdG().prefs.bait, d = id && GARDEN_BAITS.find(b => b.id === id);
  return d && (d.own || gardenHas('bait:' + d.id) > 0) ? d : GARDEN_BAITS[0];
}
function gardenBobberOwned(id) {
  const b = GARDEN_BOBBERS.find(x => x.id === id); if (!b) return false;
  if (b.unlock === 'start') return true;
  const [k, n] = b.unlock.split(':'), f = _gcFacts(), need = Number(n) || 0;
  return k === 'fish' ? f.fished >= need : k === 'species' ? f.fishSpecies >= need : k === 'rare' ? f.rareFish >= need : false;
}
function gardenBobber() { const id = _gdG().prefs.bobber, b = GARDEN_BOBBERS.find(x => x.id === id); return b && gardenBobberOwned(b.id) ? b : GARDEN_BOBBERS[0]; }
function gardenGearEquip(kind, id) {
  const g = _gdG();
  if (kind === 'bobber' ? !gardenBobberOwned(id) : !gardenGearOwned(id)) return _gdNo('You do not have that yet');
  if (g.prefs[kind] === id) return { ok: true, msg: '' };
  g.prefs[kind] = id; _gdSave(); _gdEmit('gear', { kind, id });
  return { ok: true, msg: '' };
}
/** Buy a rod or a net (once), or a pack of bait. */
function gardenGearBuy(id) {
  const d = gardenGearDef(id); if (!d) return _gdNo('Unknown gear');
  if (d.tackle && typeof gardenTackleBuy === 'function') return gardenTackleBuy(d);   // reels, lines, hooks and the bug kit: 94-garden-fish-8catch.js
  const m = gardenModel(), w = m.wallet;
  if (d.pierSide && !gardenSidePierMechanicsReady(m)) return _gdNo('Update your garden before building a side pier.');
  if (d.kind === 'bait') {
    if (d.own) return _gdNo('You always have those');
    if ((d.lv || 1) > m.level.level) return _gdNo('Garden level ' + d.lv);
    if (w.coins < d.price) return _gdNo(`That costs ${d.price} coins: you have ${w.coins}`);
    const lk = 'b.' + m.today + '.' + _gdUid('');
    const mark = _gdMark([['led', lk]]);
    _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(d.price), i: { ['bait:' + id]: d.pack || 1 }, n: 1 };
    _gdEmit('buy', { item: 'bait:' + id, n: d.pack || 1 });
    return _gdDone(`Bought ${d.pack || 1} × ${d.name.toLowerCase()} for ${d.price} coins`, 'buying bait', mark, { icon: 'shopping-bag' });
  }
  if (gardenGearOwned(id)) return _gdNo('Yours already');
  if (d.ribbon) { const r = GARDEN_RIBBONS.find(x => x.id === d.ribbon); return _gdNo('A prize for the ribbon “' + (r ? r.label : d.ribbon) + '”'); }
  if ((d.lv || 1) > m.level.level) return _gdNo('Garden level ' + d.lv);
  const list = d.kind === 'rod' ? GARDEN_RODS : GARDEN_NETS, prev = d.kind === 'lake' ? (d.needs ? gardenGearDef(d.needs) : null) : list.find(x => x.tier === d.tier - 1);
  if (prev && !gardenGearOwned(prev.id)) return _gdNo('Needs the ' + prev.name.toLowerCase() + ' first');
  if (w.coins < d.price) return _gdNo(`That costs ${d.price} coins: you have ${w.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk]]);
  _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(d.price), i: { ['gear:' + id]: 1 }, n: 1 };
  const g = _gdG(); if (d.kind !== 'lake') g.prefs[d.kind] = id;     // the new one goes straight in your hand
  _gdEmit('buy', { item: 'gear:' + id, n: 1 });
  return _gdDone(`Bought the ${d.name.toLowerCase()} for ${d.price} coins`, 'buying a ' + d.kind, mark, { icon: 'shopping-bag' });
}

/** Read-only removal preflight: deferred Undo retains its ledger rows, resources and stack entry. */
function _gcPierSegmentHits(rects, ax, ay, bx, by, fx, fy) {
  if (![ax, ay, bx, by].every(Number.isFinite)) return false;
  for (const r of rects) {
    let lo = 0, hi = 1, clear = false;
    for (const [a, b, min, max] of [[ax, bx, r.x - fx, r.x + r.w + fx], [ay, by, r.y - fy, r.y + r.h + fy]]) {
      const d = b - a;
      if (!d) { if (a <= min || a >= max) { clear = true; break; } }
      else { const t0 = (min - a) / d, t1 = (max - a) / d; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1)); if (lo > hi) { clear = true; break; } }
    }
    if (!clear && lo <= hi) return true;
  }
  return false;
}
function _gcPierWayHits(rects, x, y, points, fx, fy) {
  if (_gcPierSegmentHits(rects, x, y, x, y, fx, fy)) return true;
  for (const p of points || []) { const px = Array.isArray(p) ? p[0] : p.x, py = Array.isArray(p) ? p[1] : p.y; if (_gcPierSegmentHits(rects, x, y, px, py, fx, fy)) return true; x = px; y = py; }
  return false;
}
function gardenPierUndoWhy(u, g) {
  if (!gardenSidePierMechanicsReady(g)) return '';
  const ids = ['pier-west', 'pier-west-2', 'pier-east', 'pier-east-2'], delta = new Map(), restore = new Map();
  for (const row of u.mark) if (row[0] === 'led' || row[0] === 'bank') { const key = row[0] + '\0' + row[1]; if (!restore.has(key)) restore.set(key, row); }
  for (const [map, id, old] of restore.values()) {
    const current = g[map] && g[map][id];
    for (const work of ids) { const item = 'gear:' + work, change = (Number(old && old.i && old.i[item]) || 0) - (Number(current && current.i && current.i[item]) || 0); if (change) delta.set(work, (delta.get(work) || 0) + change); }
  }
  if (!delta.size) return '';
  const items = gardenWallet().items, owned = (id, change) => Math.floor(Math.max(0, (Number(items['gear:' + id]) || 0) + (change || 0))) > 0;
  const before = ids.filter(id => owned(id)), after = ids.filter(id => owned(id, delta.get(id))), remaining = gardenPierDecks(after, g), lost = [];
  for (const p of gardenPierDecks(before, g)) {
    if (p.side === 'south') continue;
    const next = remaining.find(q => q.id === p.id);
    if (!next) lost.push(p);
    else if (next.x > p.x) lost.push({ x: p.x, y: p.y, w: next.x - p.x, h: p.h });
    else if (next.x + next.w < p.x + p.w) lost.push({ x: next.x + next.w, y: p.y, w: p.x + p.w - next.x - next.w, h: p.h });
  }
  if (!lost.length) return '';
  if (typeof _gw === 'undefined' || !_gw.on || typeof gardenVisitOn === 'function' && gardenVisitOn()) return 'Open your own garden and step ashore before undoing this pier.';
  const hosting = typeof _glh !== 'undefined' && _glh.on && typeof _gll !== 'undefined' && _gll.role === 'host';
  if (!hosting && typeof _gll !== 'undefined' && _gll.view && _gll.view.host && _gll.view.host.here) return 'Undo this pier in the tab hosting your garden, after everyone has stepped ashore.';
  const foot = typeof GW_FOOT !== 'undefined' ? GW_FOOT : { x: .2, y: .12 }, why = 'Step off the part of the pier being removed, and let visitors and pets step clear, before undoing it.';
  if (_gcPierWayHits(lost, _gw.px, _gw.py, _gw.path, foot.x, foot.y)) return why;
  if (_gw.pet && _gcPierWayHits(lost, _gw.pet.x, _gw.pet.y, null, .14, .14)) return why;
  if (typeof _ptw !== 'undefined' && _ptw.on) for (const p of _ptw.pets) if (!(typeof _ptwGone === 'function' && _ptwGone(p)) && _gcPierWayHits(lost, p.x, p.y, p.tx == null ? null : [[p.tx, p.ty]], .14, .14)) return why;
  if (hosting) for (const a of _gll.actors.values()) {
    const points = a.tx == null ? null : [[a.tx, a.ty], ...(a.way || [])];
    if (_gcPierWayHits(lost, a.x, a.y, points, foot.x, foot.y) || a.pet && _gcPierWayHits(lost, a.petX, a.petY, null, .14, .14)) return why;
  }
  return '';
}

/* ---------- casts ---------- */
function gardenCastsInfo() {
  // (contests) in a fishing contest a cast uses no bait and keeps no fish (94-garden-live-7contest.js). There is no daily count of casts since 2.34: what limits you is the fish you can see
  return { free: typeof gardenContestLive === 'function' && !!gardenContestLive('fish') };
}

/**
 * Cast: nothing is spent and nothing is decided; what bites is whichever fish in the water comes to the float (94-garden-fish-6school.js, gardenFishBite).
 * Returns {ok, zone, strike, bar, line, tier, qmax, baitDef, x, y, contest} or {ok: false, msg}.
 */
function gardenFishPlan(x, y) {
  const m = gardenModel(), zone = gardenWaterZone(x, y);
  if (!zone) return _gdNo('Nothing to fish in there');
  { const no = gardenWaterNo(x, y, gardenHere()); if (no) return _gdNo(no); }
  const contest = gardenCastsInfo(m).free;
  const rod = gardenRod(), bait = contest ? GARDEN_BAITS[0] : gardenBait(), station = gardenWorkOwned('fishing-station');
  // chum goes in with the cast: it is spent whether or not anything comes
  if (!contest && bait.st.chum) { const today = _gdToday(); _gdG().led['ct.' + today + '.' + _gdUid('')] = { d: today, k: 'ct', i: { ['bait:' + bait.id]: -1 }, n: 1 }; _gdSave(); }
  const out = { ok: true, zone, strike: GARDEN_CATCH_ECON.strike + rod.st.react + (station ? 0.3 : 0), bar: rod.st.bar + (station ? 0.05 : 0), line: rod.st.line, spent: !!bait.st.chum, tier: rod.tier, qmax: rod.st.q, baitDef: bait, x, y, contest };
  return typeof gardenTacklePlan === 'function' ? gardenTacklePlan(out) : out;   // what your reel, line and hook do
}
/** That very fish has bitten your line: the plan gets it, and a piece of bait is eaten (a cast that nothing took costs nothing). */
function gardenFishBite(plan, f) {
  plan.id = f.id; plan.def = f.def; plan.beh = f.def.beh; plan.cm = f.cm; plan.z = f.z || 0; plan.at = { x: f.x, y: f.y };
  // how hard: the kind of fish, then how big this one is for its kind (a giant of its kind fights up to 2 points harder), and a weak rod feels it more
  const span = Math.max(1, f.def.cm[1] - f.def.cm[0]), size = Math.max(0, Math.min(1, (f.cm - f.def.cm[0]) / span));
  plan.diff = f.def.diff ? Math.min(12, f.def.diff + size * 2) : 0;
  if (typeof gardenVariantBite === 'function') gardenVariantBite(plan, f);   // (a rare one fights harder, and the reel's words give it away)
  plan.line = plan.line * (1 + 0.1 * Math.max(0, plan.diff - (plan.tier || 1) * 2.2));
  const bait = plan.baitDef;
  if (plan.contest || !bait || bait.own || plan.spent) return;
  plan.spent = true;
  const today = _gdToday();
  _gdG().led['ct.' + today + '.' + _gdUid('')] = { d: today, k: 'ct', i: { ['bait:' + bait.id]: -1 }, n: 1 };
  _gdSave();
}
const _GC_XP = { common: 1, uncommon: 2, rare: 4, epic: 7, legendary: 12 };
/** A fish is landed: add it to the bag and the log. res {perfect}. Returns {ok, def, cm, q, isNew, record, coins?, items?}. */
function gardenCatchFish(plan, res) {
  res = res || {};
  const g = _gdG(), m = gardenModel(), def = plan.def || gardenFishDef(plan.id);
  if (!def) return _gdNo('That one got away');
  const today = m.today, rnd = _gcRand;
  const perfect = !!res.perfect;
  let q = 0;
  if (def.cat === 'fish') {
    if (perfect) q = Math.min(plan.qmax || 1, 1 + (rnd() < 0.35 ? 1 : 0) + (rnd() < 0.08 ? 1 : 0) + (plan.hookQ || 0));
    else q = rnd() < 0.12 + 0.06 * (plan.tier || 1) ? Math.min(plan.qmax || 1, 1) : 0;
    if (res.net) q = Math.min(Math.max(1, plan.qmax || 1), q + 1);   // (a friend had the net under it: 94-garden-fish-9net.js)
    if (res.q != null) q = res.q;   // (the very fish a friend and you landed together)
  }
  const vd = plan.v && typeof gardenVariantFor === 'function' ? gardenVariantFor('fish', def, plan.v) : null, cmr = vd ? gardenVariantCmRange(def, vd.id) : def.cm;
  const cm = def.cat === 'fish' ? Math.max(cmr[0], Math.min(cmr[1], Math.round(Number(plan.cm) || def.cm[0]))) : 0;   // the size of the very fish you saw (a host's number is kept to what that kind can be)
  const key = gardenFishKey(def.id, q);
  const out = { ok: true, def, cm, q, perfect, isNew: false, record: false, v: vd ? vd.id : '' };
  if (plan.contest) return Object.assign(out, { contest: true });   // (contests) let go again: a contest fish is points and a story, never an item, a coin or a record
  const fdDay = _gcFd(g, today), landed = Number(fdDay.c) || 0;
  fdDay.c = landed + 1;
  const entry = { d: today, k: 'fc', n: 1, x: def.cat === 'fish' && landed < GARDEN_CATCH_ECON.xpFish ? (_GC_XP[def.rarity] || 1) + (perfect ? 1 : 0) : 0, i: {} };   // fishing has no limit; levelling from it has
  if (def.opens) {
    if (def.id === 'coin-purse') { out.coins = 20 + Math.floor(rnd() * 60); entry.c = out.coins; }
    else if (def.id === 'message-bottle') { const lk0 = _gdUid(''); out.items = _gdResolve({ 'seed:*rare': 1 }, 'bottle|' + lk0); entry.i = Object.assign({}, out.items); entry.c = 10; }
  } else entry.i[key] = 1;
  const lk = 'fc.' + today + '.' + _gdUid('');
  g.led[lk] = entry;
  const rec = g.fl[def.id];
  if (!rec) { g.fl[def.id] = { n: 1, b: cm, q, d: today, l: today }; out.isNew = true; }
  else { rec.n = (Number(rec.n) || 0) + 1; rec.l = today; if (cm > (Number(rec.b) || 0)) { rec.b = cm; out.record = def.cat === 'fish'; } if (q > (Number(rec.q) || 0)) rec.q = q; }
  if (def.cat === 'fish' && typeof gardenSpecAdd === 'function') out.spec = gardenSpecAdd('fish', def, { v: out.v, cm, q, z: plan.zone, day: today });   // this very fish, for your records (94-garden-fish-8spec.js)
  if (typeof gardenCatchAfter === 'function') gardenCatchAfter(def, out, plan);   // the rack, the records, the angler, the run of catches: 94-garden-fish-8catch.js
  _gdSave(); gardenTickSoon(); _gdEmit('catch', { kind: 'fish', id: def.id, cm, q, isNew: out.isNew });
  return out;
}

/* ---------- bugs ---------- */
function _gcWindow(now) { return Math.floor(now / 1200000); }   // 20 minutes: the same bugs on every device
/**
 * The bugs about right now (not yet caught): [{key, id, x, y (cells), hab}]. Seeded by the 20-minute window, so a reload shows
 * the same ones; a caught one stays gone until the window turns over. Where they live follows what you have grown.
 */
/* A few existing bare-ground hunters also use the island's upper sand.
 * This only chooses a home for an already eligible bug, within its old cap. */
const _GC_SHORE = new Set(['sand-hopper', 'sea-slater']);
const _GC_BEACH_GROUND = new Set(['black-ant', 'red-ant', 'ground-beetle', 'rove-beetle', ..._GC_SHORE]);   // (the vale's two shore bugs live on the strand, as their clues say, not on any lawn)
const _gcBeachHabitat = { revision: null, allowed: null, points: [] };
function _gcBeachCells() {
  if (typeof gardenIslandActive !== 'function' || !gardenIslandActive()) return null;
  const revision = gardenIslandGeometry().revision; if (_gcBeachHabitat.revision === revision) return _gcBeachHabitat;
  const W = GARDEN_WORLD, allowed = new Uint8Array(W.cols * W.rows), candidates = [];
  for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols; x++) {
    const cell = gardenIslandBaseCell(x, y); if (!cell.land || !cell.beach || cell.reserved) continue;
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy++) for (let dx = -1; dx <= 1; dx++) { const near = gardenIslandBaseCell(x + dx, y + dy); if (near && near.reserved) { clear = false; break; } }
    if (!clear) continue;
    allowed[y * W.cols + x] = 1;
    if (gardenIslandCoastDistance(x + .5, y + .5) >= 16) candidates.push({ x: x + .5, y: y + .5, order: gardenHash('upper-beach|' + revision + '|' + x + ',' + y) });
  }
  candidates.sort((a, b) => a.order - b.order || a.y - b.y || a.x - b.x);
  const points = [];
  for (const p of candidates) if (points.every(q => Math.hypot((p.x - q.x) * W.cellW, (p.y - q.y) * W.cellH) >= 128)) points.push({ x: p.x, y: p.y });
  _gcBeachHabitat.revision = revision; _gcBeachHabitat.allowed = allowed; _gcBeachHabitat.points = points;
  return _gcBeachHabitat;
}
function gardenBugBeachCell(x, y) { const cells = _gcBeachCells(), W = GARDEN_WORLD; x = Math.floor(x); y = Math.floor(y); return !!(cells && x >= 0 && y >= 0 && x < W.cols && y < W.rows && cells.allowed[y * W.cols + x]); }
function _gcBeachBugSpot(def, m, rnd, existing) {
  if (!_GC_BEACH_GROUND.has(def.id) || def.rest !== 'crawl' || m.rain.now || m.rain.snow) return null;
  const beach = _gcBeachCells(); if (!beach || !beach.points.length) return null;
  const W = GARDEN_WORLD, start = Math.floor(rnd() * beach.points.length), props = gardenPropsNow();
  for (let i = 0; i < beach.points.length; i++) {
    const p = beach.points[(start + i) % beach.points.length], x = Math.floor(p.x), y = Math.floor(p.y);
    if (m.occ.has(x + ',' + y) || gardenPropAt(x, y) || gardenIsWater(x, y) || gardenAreaAt(x, y, m.level.level).startsWith('locked:')) continue;
    if (props.some(prop => prop.door && Math.hypot((p.x - prop.door.x - .5) * W.cellW, (p.y - prop.door.y - .5) * W.cellH) < 96)) continue;
    if (existing.some(other => other && Math.hypot((p.x - other.x) * W.cellW, (p.y - other.y) * W.cellH) < 128)) continue;
    return { x: p.x, y: p.y, beach: true };
  }
  return null;
}
const _gcIslandGround = { revision: '', rows: [] };
function _gcIslandBugSpot(hab, m, rnd, free) {
  const revision = gardenIslandGeometry().revision;
  if (_gcIslandGround.revision !== revision) {
    const W = GARDEN_WORLD, rows = [];
    for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols; x++) { const base = gardenIslandBaseCell(x, y); if (base.land && !base.solid && !base.reserved && !base.beach && !base.freshwater) rows.push({ x, y, zone: base.regionZone }); }
    _gcIslandGround.rows = rows; _gcIslandGround.revision = revision;
  }
  if (hab === 'water') {
    const pools = gardenIslandData().freshwater.filter(pool => !gardenZoneLockOf(pool.wet.x + pool.wet.w / 2, pool.wet.y + pool.wet.h / 2, m.areas));
    if (!pools.length) return null;
    for (let n = 0; n < 16; n++) { const pool = pools[Math.floor(rnd() * pools.length)], x = pool.wet.x + rnd() * pool.wet.w, y = pool.wet.y + rnd() * pool.wet.h; if (gardenIslandFreshwaterCell(x, y) && !gardenWaterNo(x, y, m)) return { x, y }; }
    return null;
  }
  const rows = _gcIslandGround.rows.filter(point => hab === 'woods' ? point.zone === 1 : hab === 'lawn' ? point.zone === 0 : true);
  for (let n = 0; n < 24 && rows.length; n++) { const point = rows[Math.floor(rnd() * rows.length)]; if (free(point.x, point.y) && !gardenAreaAt(point.x, point.y, m.level.level).startsWith('locked:')) return { x: point.x + .5, y: point.y + .5 }; }
  return null;
}
const GARDEN_BUGS_MAX = 6;   // the most at once, in a big, late garden. The owner, 1 Nov 2026: start with very few, and more as the garden grows, but never many
function gardenBugsNow(mArg) {
  let out = _gcBugsBase(mArg);
  if (typeof gardenContestBugsNow === 'function') { const extra = gardenContestBugsNow(mArg || gardenModel()); if (extra.length) out = out.concat(extra); }   // (contests) a bug contest shows a bug every few seconds, the same on every screen
  if (typeof gardenNightBugsNow === 'function') { const nb = gardenNightBugsNow(mArg || gardenModel()); if (nb.length) out = out.concat(nb); }   // after dark: moths on a moth sheet, the same on every screen (94-garden-zz-afterdark-4moths.js)
  return out;
}
function _gcBugsBase(mArg) {
  if (typeof gardenWildOn === 'function' && gardenWildOn()) return gardenWildBugs(mArg);   // (4.0) each where it lives, near you (94-garden-grow-f3bugs.js)
  const m = mArg || gardenModel(), g = _gdG(), W = GARDEN_WORLD;
  if (gardenFun() === 'off') return [];
  const win = _gcWindow(m.now), rnd = gardenRand('gd-bugs|' + win);
  const caught = new Set((g.fd[m.today] && g.fd[m.today].k) || []);
  const blooms = m.plants.filter(p => p.stage >= 3 && ['flower', 'wild', 'exotic', 'herb'].includes(p.def.cat));
  const trees = m.plants.filter(p => p.def.cat === 'tree' && p.stage >= 3);
  const lights = m.decor.filter(d => d.def.effect && d.def.effect.kind === 'light');
  const hotels = m.decor.filter(d => d.def.effect && d.def.effect.kind === 'bugs').length;
  const woods = GARDEN_WORLD.v >= 4 ? m.areas.includes('zn-1') : m.areas.includes('woods'), wet = !!m.rain.now;
  const island = typeof gardenIslandActive === 'function' && gardenIslandActive();
  const free = (x, y) => !m.occ.has(x + ',' + y) && !gardenPropAt(x, y) && !gardenIsWater(x, y) && !gardenAreaAt(x, y, m.level.level).startsWith('locked:') && (!island || !gardenIslandBaseCell(x, y)?.beach), onFlower = new Set();
  const spot = (hab) => {
    if (W.v >= 4 && ['water', 'woods', 'ground', 'lawn'].includes(hab)) return _gcIslandBugSpot(hab, m, rnd, free);
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    switch (hab) {
      case 'flower': { if (!blooms.length) return null; const p = pick(blooms); if (onFlower.has(p.uid)) return null; onFlower.add(p.uid); return { x: p.x + 0.5 + (rnd() - 0.5) * 0.5, y: p.y + 0.6 }; }   // one to a flower: a single daisy with three bees on it is a crowd
      case 'tree': { if (!trees.length) return null; const p = pick(trees); return { x: p.x + 0.9, y: p.y + 1.2 }; }
      case 'light': { if (!lights.length && typeof gardenLanternHere === 'function') { const l = gardenLanternHere(rnd); if (l) return l; } if (lights.length) { const d = pick(lights); return { x: d.x + 0.5, y: d.y + 0.5 }; } return woods ? spot('woods') : null; }
      case 'water': { const lake = rnd() < 0.7 || !m.areas.includes('pond'); return lake ? { x: W.ox + 1 + rnd() * 26, y: 21.2 + rnd() * 0.5 } : { x: 35 + rnd() * 4, y: 9.4 + rnd() }; }
      case 'woods': { if (!woods) return null; for (let i = 0; i < 12; i++) { const x = 20 + Math.floor(rnd() * 8), y = Math.floor(rnd() * 11); if (free(x, y) && !gardenAreaAt(x, y, m.level.level).startsWith('locked:')) return { x: x + 0.5, y: y + 0.5 }; } return null; }
      case 'ground': { for (let i = 0; i < 16; i++) { const x = Math.floor(rnd() * W.cols), y = Math.floor(rnd() * 19); const a = gardenAreaAt(x, y, m.level.level); if (!a.startsWith('locked:') && free(x, y)) return { x: x + 0.5, y: y + 0.5 }; } return null; }
      default: { for (let i = 0; i < 16; i++) { const x = W.ox + Math.floor(rnd() * 28), y = W.oy + 3 + Math.floor(rnd() * 8); if (free(x, y) && gardenAreaAt(x, y, m.level.level) === 'lawn') return { x: x + 0.5, y: y + 0.5 }; } return null; }   // lawn
    }
  };
  const habOk = (h) => h === 'flower' ? blooms.length > 0 : h === 'tree' ? trees.length > 0 : h === 'woods' ? woods : h === 'light' ? lights.length > 0 || woods : true;
  const ctx = { level: m.level.level, tod: m.tod, season: m.season, rain: wet, moon: gardenMoonPhase(m.today), decor: (id) => m.decor.some(d => d.def.id === id), plant: (id) => blooms.some(p => p.def.id === id), caught: (id) => !!g.bl[id] };
  if (typeof gardenPlaceHas === 'function') ctx.home = gardenPlaceHas;
  if (typeof gardenEventOn === 'function') ctx.event = gardenEventOn;
  if (typeof gardenGrowBugCtx === 'function') { try { gardenGrowBugCtx(ctx, m); } catch (e) { /* no meadow */ } }   // (Phase 5) ctx.grow('meadow'): a wildflower patch of yours in bloom (94-garden-grow-3meadow.js)
  const rg = gardenRegionBugs(m, habOk);   // where each kind lives: only what lives on open land (94-garden-regions-1core.js)
  const pool = GARDEN_BUGS.filter(b => gardenBugFits(b, ctx) && rg.ok(b));
  if (!pool.length) return [];
  // flowers bring them, up to what a garden of this level holds: 2 at the start, one more every 5 levels. A bug hotel adds one of its own
  const cap = Math.min(GARDEN_BUGS_MAX, 2 + Math.floor(m.level.level / 5) + Math.min(2, hotels));
  // one more for each region you have opened: the vale's bugs are spread over all its pages, and with two for the whole vale a player in the village saw none for long stretches
  const zones = island ? m.areas.filter(a => /^zn-\d+$/.test(a)).length : (woods ? 1 : 0);
  const n = Math.max(1, Math.min(cap, 1 + Math.floor(blooms.length / 8) + Math.floor(trees.length / 6) + zones + (m.tod === 'night' ? -1 : 0) + (wet ? -1 : 0))) * (GARDEN_MAP6 ? 4 : 1);   // (the big map holds four times the ground: as many to a field as before, spread out)
  const weights = pool.map(b => gardenBugWeight(b, ctx) * (typeof gardenBugHabitat === 'function' ? gardenBugHabitat(b, m) : 1) * (typeof gardenB2BugWeight === 'function' ? gardenB2BugWeight(b.id) : 1) * (typeof gardenGrowBugWeight === 'function' ? gardenGrowBugWeight(b, m) : 1));   // (habitats you built: a kind comes more often, never more bugs; Phase 5: lawn and flower kinds a little more by a patch in bloom)
  rg.even(pool, weights);
  const out = []; let beachUsed = false;
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    let r = rnd() * weights.reduce((a, b) => a + b, 0), k = 0;
    for (; k < pool.length - 1; k++) { r -= weights[k]; if (r <= 0) break; }
    const b = pool[k], habs = b.hab.filter(habOk), hab = habs[Math.floor(rnd() * habs.length)] || b.hab[0], want = b.needs && b.needs.plant ? blooms.find(p => p.def.id === b.needs.plant) : null;
    const shore = _GC_SHORE.has(b.id), beach = (!beachUsed || shore) && hab === 'ground' && !want && !rg.away(b) ? _gcBeachBugSpot(b, m, rnd, out) : null;
    const gs = !beach && !want && typeof gardenGrowBugSpot === 'function' ? gardenGrowBugSpot(b, m, rnd) : null;   // (Phase 5) on a wildflower patch in bloom (94-garden-grow-3meadow.js)
    const s = beach || gs || (want ? { x: want.x + 0.5, y: want.y + 0.6 } : rg.away(b) ? rg.cell(b, rnd, free) : spot(hab));
    if (shore && !beach) continue;   // (a shore bug is on the strand or not out at all)
    if (beach) beachUsed = true;
    if (!s) continue;
    const key = win + '.' + out.length;
    if (caught.has(key)) { out.push(null); continue; }   // keeps the numbering stable when one is caught
    const vb = typeof gardenSpecBugV === 'function' ? gardenSpecBugV(key, hab, m) : '';   // the same on every screen, like the bug itself
    out.push(Object.assign({ key, id: b.id, x: s.x, y: s.y, hab, t: rnd() }, beach ? { beach: true } : {}, vb ? { v: vb } : {}));
  }
  const kept = out.filter(Boolean);
  return typeof gardenSugarBug === 'function' ? gardenSugarBug(kept, m) : kept;   // (a tree you painted: the one that came to it, in place of another)
}
/* Netted by either of you: gone from this garden, and in both journals and both bags. */
coFindOn('bk.', { ttl: () => 7200, k: 'bc', had: (k) => ((_gdG().fd[_gdToday()] || {}).k || []).includes(k.slice(3)), list: () => ((_gdG().fd[_gdToday()] || {}).k || []).concat([...(typeof _gw !== 'undefined' && _gw.goneKeys || [])]).map(k => 'bk.' + k),
  give(k, own, E) { const g = _gdG(), day = _gdToday(), fd = _gcFd(g, day), key = k.slice(3), it = Object.keys(E.i)[0] || '', def = it.startsWith('bug:') ? gardenBugDef(it.slice(4)) : null; if (typeof _gllBugGone === 'function') _gllBugGone(key); if (Array.isArray(fd.k) && fd.k.includes(key)) return false; fd.k = (Array.isArray(fd.k) ? fd.k : []).concat(key).slice(-60); if (!def) return; g.led['bc.' + day + '.' + _gdUid('')] = { d: day, k: 'bc', n: 1, x: E.x, i: { [gardenBugKey(def.id)]: 1 } }; const rec = g.bl[def.id]; if (rec) { rec.n = (Number(rec.n) || 0) + 1; rec.l = day; } else g.bl[def.id] = { n: 1, d: day, l: day }; } });
/** A bug is netted. Returns {ok, def, isNew}. */
function gardenCatchBug(actor) {
  const def = actor && gardenBugDef(actor.id); if (!def) return _gdNo('It got away');
  if (/^c[0-9a-z]{6,24}\.\d+$/.test(String(actor.key))) return { ok: true, def, isNew: false, contest: true };   // (contests) a contest bug is let go again: points, never an item
  const g = _gdG(), today = _gdToday(), fd = _gcFd(g, today);
  if (Array.isArray(fd.k) ? fd.k.includes(actor.key) : false) return _gdNo('It has gone');
  fd.k = (Array.isArray(fd.k) ? fd.k : []).concat(actor.key).slice(-60);
  coFind('bk.' + actor.key, null, { x: _GC_XP[def.rarity] || 1, i: { [gardenBugKey(def.id)]: 1 } });
  g.led['bc.' + today + '.' + _gdUid('')] = { d: today, k: 'bc', n: 1, x: _GC_XP[def.rarity] || 1, i: { [gardenBugKey(def.id)]: 1 } };
  const rec = g.bl[def.id];
  let isNew = false;
  if (!rec) { g.bl[def.id] = { n: 1, d: today, l: today }; isNew = true; } else { rec.n = (Number(rec.n) || 0) + 1; rec.l = today; }
  const vb = actor.v && typeof gardenVariantFor === 'function' ? gardenVariantFor('bug', def, actor.v) : null;
  const spec = typeof gardenSpecAdd === 'function' ? gardenSpecAdd('bug', def, { v: vb ? vb.id : '', q: gardenSpecBugQ(Math.random, gardenNet().tier), z: actor.hab, day: today }) : null;
  if (typeof gardenCatchAfterBug === 'function') gardenCatchAfterBug(def, isNew);
  _gdSave(); gardenTickSoon(); _gdEmit('catch', { kind: 'bug', id: def.id, isNew });
  return { ok: true, def, isNew, v: vb ? vb.id : '', spec };
}

/* ---------- the bag, the market and the order board ---------- */
/** What you carry: {fish: [{id, q, n, def}], bugs: [{id, n, def}], finds...}, newest kinds last, grouped. */
function gardenCatchBag() {
  const items = gardenWallet().items, fish = [], bugs = [];
  for (const [k, v] of Object.entries(items)) {
    const n = Math.floor(v); if (n < 1) continue;
    const fp = gardenFishParse(k);
    if (fp) { fish.push({ id: fp.id, q: fp.q, n, def: gardenFishDef(fp.id), key: k }); continue; }
    if (k.startsWith('bug:')) { const d = gardenBugDef(k.slice(4)); if (d) bugs.push({ id: d.id, n, def: d, key: k }); }
  }
  const order = (x) => GARDEN_FISH.findIndex(f => f.id === x.id);
  fish.sort((a, b) => order(a) - order(b) || b.q - a.q);
  bugs.sort((a, b) => GARDEN_BUGS.indexOf(a.def) - GARDEN_BUGS.indexOf(b.def));
  return { fish, bugs, nFish: fish.reduce((a, x) => a + x.n, 0), nBugs: bugs.reduce((a, x) => a + x.n, 0) };
}
/** One piece's price at the market (a fish is priced as one of middling size). */
function gardenCatchEach(item) {
  const fp = gardenFishParse(item);
  if (fp) { const d = gardenFishDef(fp.id); return gardenFishValue(fp.id, d.cat === 'fish' ? Math.round((d.cm[0] + d.cm[1]) / 2) : 0, fp.q); }
  if (String(item).startsWith('bug:')) return gardenBugValue(String(item).slice(4));
  return 0;
}
function gardenMarketInfo(mArg) {
  const m = mArg || gardenModel(), fd = _gdG().fd[m.today] || {}, E = GARDEN_CATCH_ECON;
  return { fishLeft: Math.max(0, E.marketFish - (Number(fd.mf) || 0)), bugsLeft: Math.max(0, E.marketBugs - (Number(fd.mb) || 0)), fishCap: E.marketFish, bugCap: E.marketBugs };
}
/** Sell n of a fish or bug. Full price while the market has appetite today, a fifth after. */
function gardenCatchSell(item, n, o) {
  o = o || {};
  const have = gardenHas(item);
  if (have < 1) return _gdNo('Nothing to sell');
  n = Math.max(1, Math.min(have, Math.floor(Number(n) || 1)));
  const each = gardenCatchEach(item);
  if (!each) return _gdNo('The market does not buy that');
  const m = gardenModel(), g = _gdG(), isBug = String(item).startsWith('bug:'), E = GARDEN_CATCH_ECON;
  const cap = isBug ? E.marketBugs : E.marketFish, field = isBug ? 'mb' : 'mf';
  const day = g.fd[m.today] && typeof g.fd[m.today] === 'object' ? g.fd[m.today] : null, used = Number(day && day[field]) || 0;
  const sx = typeof gardenSpecSellExtra === 'function' ? gardenSpecSellExtra(item, n, each) : { extra: 0, keys: [] };   // a variant sells for more, and the daily limit below still rules it
  const total = each * n + sx.extra, full = Math.max(0, Math.min(total, cap - used)), coins = Math.round(full + (total - full) * E.afterCap);
  const lk = 's.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk], ['fd', m.today], ...sx.keys.map(k => ['sp', k])]);
  if (sx.keys.length) gardenSpecMarkSold(sx.keys);   // (it left your bag; your records keep it)
  g.led[lk] = { d: m.today, k: 's', c: coins, i: { [item]: -n }, n };
  _gcFd(g, m.today)[field] = used + full;
  _gdEmit('sell', { item, n });
  return _gdDone(o.quiet ? '' : `Sold ${n} for ${coins} coins${full < total ? ' (the market has had its fill for today)' : ''}`, 'selling', mark, { icon: 'coins', quiet: o.quiet });
}
/** Sell all your fish (or all your bugs), keeping the best `keep` of each kind (the stars stay with you). Most valuable first, so the market's appetite goes on them. */
function gardenCatchSellAll(kind, keep) {
  const bag = gardenCatchBag(), isBug = kind === 'bug', kept = Math.max(0, Math.floor(Number(keep)) || 0);
  const by = new Map();
  for (const r of (isBug ? bag.bugs : bag.fish)) { if (!by.has(r.id)) by.set(r.id, []); by.get(r.id).push(r); }
  const sell = [];
  for (const list of by.values()) {
    list.sort((a, b) => (b.q || 0) - (a.q || 0));
    let hold = kept;
    for (const r of list) { const k = Math.min(hold, r.n); hold -= k; if (r.n - k > 0) sell.push({ key: r.key, n: r.n - k, each: gardenCatchEach(r.key) }); }
  }
  if (!sell.length) return _gdNo(isBug ? 'No spare bugs to sell' : 'No spare fish to sell');
  sell.sort((a, b) => b.each - a.each);
  const m = gardenModel(), g = _gdG(), E = GARDEN_CATCH_ECON, field = isBug ? 'mb' : 'mf', cap = isBug ? E.marketBugs : E.marketFish;
  const day = g.fd[m.today] && typeof g.fd[m.today] === 'object' ? g.fd[m.today] : null;
  let used = Number(day && day[field]) || 0, coins = 0, count = 0;
  const items = {}, soldKeys = [];
  for (const r of sell) {
    const sx = typeof gardenSpecSellExtra === 'function' ? gardenSpecSellExtra(r.key, r.n, r.each) : { extra: 0, keys: [] };
    soldKeys.push(...sx.keys);
    const total = r.each * r.n + sx.extra, full = Math.max(0, Math.min(total, cap - used));
    coins += Math.round(full + (total - full) * E.afterCap); used += full; count += r.n; items[r.key] = -r.n;
  }
  const lk = 's.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk], ['fd', m.today], ...soldKeys.map(k => ['sp', k])]);
  if (soldKeys.length) gardenSpecMarkSold(soldKeys);
  g.led[lk] = { d: m.today, k: 's', c: coins, i: items, n: count };
  _gcFd(g, m.today)[field] = used;
  _gdEmit('sell', { item: kind, n: count });
  return _gdDone(`Sold ${count} for ${coins} coins`, 'selling', mark, { icon: 'coins' });
}
function gardenOrdersNow(mArg) {
  const m = mArg || gardenModel(), fd = _gdG().fd[m.today] || {}, done = fd.o || {};
  const bag = gardenCatchBag();
  return gardenTradesFor(m.today, m.level.level).map(o => {
    const have = o.kind === 'bug' ? (bag.bugs.find(x => x.id === o.want) || { n: 0 }).n : bag.fish.filter(x => x.id === o.want).reduce((a, x) => a + x.n, 0);
    return Object.assign({}, o, { done: !!done[o.id], have, ok: have >= o.n, def: o.kind === 'bug' ? gardenBugDef(o.want) : gardenFishDef(o.want), reward: _gdResolve(o.i, 'ord|' + m.today + '|' + o.id) });
  });
}
function gardenOrderDo(id) {
  const m = gardenModel(), g = _gdG(), o = gardenOrdersNow(m).find(x => x.id === id);
  if (!o) return _gdNo('That order is not on the board today');
  if (o.done) return _gdNo('Already done today');
  if (!o.ok) return _gdNo(`Needs ${o.n} × ${o.def.name.toLowerCase()}`);
  const take = {};
  if (o.kind === 'bug') take['bug:' + o.want] = -o.n;
  else {
    let need = o.n;
    for (const r of gardenCatchBag().fish.filter(x => x.id === o.want).sort((a, b) => a.q - b.q)) { const k = Math.min(need, r.n); if (k > 0) { take[r.key] = -k; need -= k; } if (!need) break; }
  }
  const lk = 'od.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk], ['fd', m.today]]);
  const items = Object.assign({}, take); for (const [k, v] of Object.entries(o.reward || {})) items[k] = (items[k] || 0) + v;
  g.led[lk] = { d: m.today, k: 'od', c: o.c, x: 6, i: items, n: 1 };
  const fd = _gcFd(g, m.today); fd.o = Object.assign({}, fd.o || {}, { [id]: 1 });
  _gdEmit('order', { id });
  return _gdDone(`${o.who} was delighted: +${o.c} coins`, 'filling an order', mark, { icon: 'handshake' });
}

/* ---------- the showcase: your best of each kind goes in the tank and the case ---------- */
function gardenShowGet() {
  const p = _gdG().prefs.show, E = GARDEN_CATCH_ECON, g = _gdG();
  const f = Array.isArray(p && p.f) ? p.f.filter(id => g.fl[id] && gardenFishDef(id) && gardenFishDef(id).cat === 'fish').slice(0, E.showFish) : [];
  const b = Array.isArray(p && p.b) ? p.b.filter(id => g.bl[id] && gardenBugDef(id)).slice(0, E.showBugs) : [];
  return { f, b };
}
function gardenShowToggle(kind, id) {
  const g = _gdG(), E = GARDEN_CATCH_ECON, cur = gardenShowGet(), key = kind === 'bug' ? 'b' : 'f', max = kind === 'bug' ? E.showBugs : E.showFish;
  const list = cur[key].slice(), at = list.indexOf(id);
  if (at >= 0) list.splice(at, 1);
  else { if (kind === 'bug' ? !g.bl[id] : !g.fl[id]) return _gdNo('You have not caught that yet'); if (list.length >= max) return _gdNo(kind === 'bug' ? `The case holds ${max} bugs: take one out first.` : `The tank holds ${max} fish: take one out first.`); list.push(id); }
  g.prefs.show = Object.assign({}, cur, { [key]: list });
  _gdSave(); _gdEmit('show', { kind, id });
  return { ok: true, on: at < 0, msg: '' };
}
/** Your showcase with sizes from the log, or from the very one you chose: {f: [[id, q, cm, variant?]], b: [id], bv: [variant or '']}. */
function gardenShowEntries() {
  const g = _gdG(), s = gardenShowGet(), one = (k, id) => (typeof gardenSpecShown === 'function' ? gardenSpecShown(k, id) : null);
  const f = s.f.map(id => {
    const r = one('fish', id), row = [id, Math.max(0, Math.min(3, Number(r && r.pinned ? r.q : g.fl[id].q) || 0)), Math.max(1, Math.min(400, Math.round(Number(r && r.pinned ? r.c : g.fl[id].b) || 1)))];
    if (r && r.v) row.push(r.v);
    return row;
  });
  return { f, b: s.b.slice(), bv: s.b.map(id => { const r = one('bug', id); return (r && r.v) || ''; }) };
}
/** What goes to friends with the garden's snapshot (gardenSnapshot): the showcase and your gear, or null when there is nothing. */
function gardenShowWire() {
  const e = gardenShowEntries(), rod = gardenRod().tier, net = gardenNet().tier;
  if (!e.f.length && !e.b.length && rod < 2 && net < 2) return null;
  const out = { f: e.f.map(r => r.slice(0, 3)), b: e.b, rod, net };
  if (e.f.some(r => r[3])) out.fv = e.f.map(r => r[3] || '-');   // (a list of its own: an older app's rows stay as they were, and it drops this)
  if (e.bv.some(Boolean)) out.bv = e.bv.map(v => v || '-');
  return out;
}

/* ---------- facts, for ribbons, daily tasks and the bobbers ---------- */
/** How many catches you have given to friends (parcels leave the bag as 'gs' ledger entries with fish: or bug: items). */
function _gcGiftCount(g) {
  let n = 0;
  for (const e of Object.values(g.led)) if (e && e.k === 'gs' && e.i && Object.keys(e.i).some(k => k.startsWith('fish:') || k.startsWith('bug:'))) n += Number(e.n) || 1;
  for (const e of Object.values(g.bank)) if (e && e.nn && e.nn.gifted) n += Number(e.nn.gifted) || 0;
  return n;
}
/** A friend's parcel of a fish or a bug was unwrapped: it joins your book too (so you can trade to fill the gaps). */
function gardenCatchReceived(k, item) {
  const g = _gdG(), today = _gdToday();
  if (k === 'fish') {
    const m = /^([a-z0-9-]+)-([0-3])$/.exec(String(item)), d = m && gardenFishDef(m[1]); if (!d) return;
    const q = Number(m[2]), r = g.fl[d.id];
    if (!r) g.fl[d.id] = { n: 0, b: Math.round((d.cm[0] + d.cm[1]) / 2), q, d: today, l: today, g: 1 };
    else if (q > (Number(r.q) || 0)) r.q = q;
  } else if (k === 'bug') {
    const d = gardenBugDef(item); if (!d) return;
    if (!g.bl[d.id]) g.bl[d.id] = { n: 0, d: today, l: today, g: 1 };
  }
}
function _gcFacts() {
  const g = _gdG(), w = gardenWallet();
  const fish = Object.keys(g.fl).map(gardenFishDef).filter(d => d && d.cat === 'fish');
  const bugs = Object.keys(g.bl).filter(id => gardenBugDef(id));
  const big = Object.keys(g.fl).some(id => { const d = gardenFishDef(id); return d && d.cat === 'fish' && (Number(g.fl[id].b) || 0) >= 100; });
  return {
    fished: w.n.fished, fishSpecies: fish.length, rareFish: fish.filter(d => ['rare', 'epic', 'legendary'].includes(d.rarity)).length, bigFish: big ? 1 : 0,
    netted: w.n.netted, bugSpecies: bugs.length, rareBugs: bugs.filter(id => ['rare', 'epic', 'legendary'].includes(gardenBugDef(id).rarity)).length,
    ordersDone: w.n.traded, catchGifts: _gcGiftCount(g), showcased: gardenShowGet().f.length + gardenShowGet().b.length,
  };
}
function gardenCatchFacts() { return _gcFacts(); }
