/* ============================================================
   FOLK TO PLAY WITH, step 1: the small days by kind and terrain (rule 17). The harvest supper, the midsummer fire and lantern night
   used named props (a notice board, a tripod, the pier: WD_AT in 94-garden-wonder-0kit.js) and a fixed corner when one was missing. Now
   each day's place is found on whatever layout is loaded, and the folk come to it:
     feast     the village plaza (gardenVillagePlaza, by data): a long table's foot found by folk3's own candidates and fit test (free
               ground, open land, off lanes, beds and doorways, clear of everything drawn), on the paving away from its middle first
     fire      a fire of any kind in open land within 20 cells of the plaza, nearest it; else open grass at the plaza's edge where the fire's
               ring fits, three cells from any door and two from any lane
     lanterns  after dark's own bank of still water nearest the arrival point (_adlSpot), else the walkable bank of still water nearest the
               plaza; the floats drift out along the bank's own normal, as far as the water goes
     wassail   your oldest planted tree (as before)
   A layout without the place simply does not show it (the Journal's year still lists the day).
   - gardenFestAt(kind, m)   { x, y, nx, ny, ... } | null (none) | undefined (still being worked out: a few ms a frame, never all at once)
   - the folk: up to five at the supper's back bench and its far end (the near end is yours), four round the fire (Pip jumps it once an
     evening), four on the bank on lantern night; Wassail: the folk walk to your tree at dusk and sing (a public moment, Quince leading)
   - joining them: E "Sit with them" / "Warm your hands with them" / "Watch with them": +1 friendship with each one there (once a day)
   Saved: p3fl.<id> (their festival line said today), p3fj.<day kind> (joined today), p3ws.<year> (the wassail moment seen).
   ============================================================ */
const _p3f = { key: '', job: null, done: false, at: {}, why: {}, ms: 0, S: new Map(), queue: [], jumpDay: '', wassail: '' };
/** The supper's guests, in the order they are asked (the far end goes to the last one asked); Hollin only where nobody minds. */
const P3_FEST_ORDER = Object.freeze(['thistle', 'pip', 'quince', 'bramble', 'tam', 'wick', 'angler', 'perpetua', 'hollin']);
/** A garden you only look at has no small days. One you are in with its owner has theirs, where their page put them (94-garden-zz-together-4days.js). */
function p3FestFar(m) { return !!(m && m.visit) && !(typeof tahDays === 'function' && tahDays()); }
const P3_FEST_JUMP = 'Pip takes a run at the fire and jumps it. His tail is fine. Mostly.';
/** Which of the small days is on today by its date (south of the equator six months on, as WD_DAYS has it). */
function _p3fDayOn(id, m) {
  if (m && m.visit && !p3FestFar(m)) return !!tahDayAt(TAH_DAY_OF[id]);   // (linked: the garden's own page says what is on)
  if (typeof WD_DAYS === 'undefined') return false;
  const r = WD_DAYS.find(x => x.id === id); if (!r) return false;
  const md = String(m.today).slice(5), south = !!m.south && !r.sky, from = typeof _wdMd === 'function' ? _wdMd(r.from, south) : r.from, to = typeof _wdMd === 'function' ? _wdMd(r.to, south) : r.to;
  return from <= to ? md >= from && md <= to : md >= from || md <= to;
}
function _p3fKinds(m) { const out = []; if (_p3fDayOn('supper', m)) out.push('feast'); if (_p3fDayOn('midfire', m)) out.push('fire'); if (_p3fDayOn('lanterns', m)) out.push('lanterns'); if (_p3fDayOn('wassail', m)) out.push('wassail'); return out; }
function _p3fKey(m) { let lid = ''; try { lid = gardenIslandData().id; } catch (e) { lid = ''; } return [m.today, lid, (m.areas || []).length, typeof _vk !== 'undefined' ? _vk.key : '', _p3f.force || ''].join('|'); }
/** A small day's place today: an object, null (none on this layout), or undefined (being worked out; ask again next second). */
function gardenFestAt(kind, m) {
  m = m || _p3M(); if (!m || p3FestFar(m)) return null; if (m.visit) return tahDayAt(kind);
  if (typeof _gw === 'undefined' || !_gw.solids || !_gw.grid) return undefined;   // (walking is not known yet)
  const key = _p3fKey(m);
  if (_p3f.key !== key) {
    const had = _p3fSolid(); _p3f.key = key; _p3f.done = false; _p3f.at = {}; _p3f.why = {}; _p3f.job = _p3fGen(m, _p3f.force ? ['feast', 'fire', 'lanterns', 'wassail'] : _p3fKinds(m)); _p3f.t0 = performance.now();
    if (had) p3SolidsChanged();   // (yesterday's table or fire no longer stops the feet)
  }
  if (!_p3f.done) return undefined;
  return _p3f.at[kind] || null;
}
/** A few ms a frame of looking (never while it would hold a frame up). */
function _p3fStep(budget) {
  const J = _p3f.job; if (!J) return;
  const t0 = performance.now(); let r = null;
  const fs = _gw.folkSolid; _gw.folkSolid = false;   // (the folk standing about do not count: the same place on every screen)
  try { do { r = J.next(); } while (!r.done && performance.now() - t0 < budget); } catch (e) { console.error('[p3folk] fest', e); r = { done: true }; }
  finally { _gw.folkSolid = fs; }
  if (!r.done) return;
  _p3f.job = null; _p3f.done = true; _p3f.ms = Math.round(performance.now() - _p3f.t0);
  if (Object.keys(_p3f.at).length) p3Changed();
  if (_p3fSolid()) p3SolidsChanged();   // (the table or our own fire stops the feet from now: walking reads the solids again)
}
/** Does today's small day stand anything that stops the feet (the harvest table, a fire of our own)? */
function _p3fSolid() { return !!(_p3f.done && (_p3f.at.feast || (_p3f.at.fire && _p3f.at.fire.own))); }
/** The squares a small day can be held on, nearest where you arrive first (the village's own plaza when the layout tells of no others). */
function _p3fPlazas(m) {
  const out = []; let D = null; try { D = gardenIslandData(); } catch (e) { D = null; }
  const L = ((D && D.presentation) || {}).plazas || [], st = (D && D.anchors && D.anchors.start) || GARDEN_WORLD.start;
  if (st) for (const pz of L) {
    if (!Number.isFinite(pz.rx) || pz.rx * (pz.ry || pz.rx) < 8 || Math.hypot(pz.x - st.x, pz.y - st.y) > 34 || !_vkOpen(pz.x, pz.y, m)) continue;
    const ring = []; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; ring.push({ x: pz.x + Math.cos(a) * pz.rx, y: pz.y + Math.sin(a) * (pz.ry || pz.rx) }); }
    out.push({ id: pz.id, x: pz.x, y: pz.y, cx: pz.x, cy: pz.y, ring, half: 1, lawn: Array.isArray(pz.lawn) && pz.lawn.length > 2 ? pz.lawn : null, shape: null, square: null, route: pz.route || '', d: Math.hypot(pz.x - st.x, pz.y - st.y) });
  }
  out.sort((a, b) => a.d - b.d);
  if (!out.length) { const P = typeof gardenVillagePlaza === 'function' ? gardenVillagePlaza() : null; if (P) out.push(P); }
  return out;
}
/** The square at the heart of things: the one nearest where you arrive (kept per layout and opened land). */
let _p3sq = { key: '', P: null };
function p3Square() {
  try { const D = gardenIslandData(), m = _p3M() || {}, key = (D && D.id) + '|' + (m.areas || []).length; if (_p3sq.key !== key) _p3sq = { key, P: _p3fPlazas(m)[0] || null }; return _p3sq.P; } catch (e) { return null; }
}
/** Look on each square in turn until every kind has its place. */
function* _p3fGen(m, kinds) {
  if (!kinds.length) return;
  yield;
  const L = _p3fPlazas(m);
  if (!L.length) { yield* _p3fGenOn(m, kinds, null); return; }
  for (let i = 0; i < L.length; i++) {
    const left = kinds.filter(k => !(k === 'feast' || k === 'fire' ? _p3f.at[k] : i)); if (!left.length) break;
    yield* _p3fGenOn(m, left, L[i]);
  }
  if (!kinds.some(k => (k === 'feast' || k === 'fire') && !_p3f.at[k])) return; const t0 = performance.now(); while (typeof playTowns === 'function' && window.Vale3D && !playTowns().length && performance.now() - t0 < 20000) yield;   // (the towns are worked out in the first seconds)
  const st = GARDEN_WORLD.start || { x: L[0].cx, y: L[0].cy }, T = typeof playTowns === 'function' ? playTowns().slice().sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y)) : [], own = typeof _vk !== 'undefined' && _vk.plan ? _vk.plan.pieces : [];
  for (const t of T.slice(0, 5)) {
    const need = kinds.filter(k => (k === 'feast' || k === 'fire') && !_p3f.at[k]); if (!need.length) break; if (!_vkOpen(t.x, t.y, m)) continue;
    const P = { id: 'town-' + t.i, x: t.x, y: t.y, cx: t.x, cy: t.y, half: 1, route: '', ring: Array.from({ length: 16 }, (_, k) => ({ x: t.x + Math.cos(k * Math.PI / 8) * 14, y: t.y + Math.sin(k * Math.PI / 8) * 16 })) }, ctx = _vkCtx(m, P); yield;
    if (need.includes('feast')) { const q = yield* _p3fPatch(P, ctx, 2.7, 1.7, 1.3, own); if (q) _p3f.at.feast = { x: q.x, y: q.y, w: 3.5 }; }
    if (need.includes('fire')) { const q = yield* _p3fPatch(P, ctx, 1.8, 1.8, 1.8, own); if (q) _p3f.at.fire = { x: q.x, y: q.y, own: 1 }; }
  }
}
/** No room where one would like it best (a town's square is all paving, doors and lanes): the nearest open patch round the middle of a town, level, wide enough to walk round, dry, off the lanes and rails and away from doors. */
function* _p3fPatch(P, ctx, hw, up, down, own) {
  const V = window.Vale3D, near = own.filter(q => q && Number.isFinite(q.x)), test = (x, y) => {
    if (typeof playRoom === 'function' && playRoom(x, y) < Math.min(hw, up + 0.6)) return false;   // (tram stops, stalls, a stage)
    if (ctx.doors.some(d => Math.hypot(d.x - x, d.y - y) < hw + 1.6) || near.some(q => Math.abs(q.x - x) < hw + 2.4 && Math.abs(q.y - y) < up + down + 1)) return false;
    if (ctx.routes.some(r => { if (r.ring) return false; const S = r.segs; for (let i = 0; i < S.length; i += 4) if (_vkSegD(x, y, S[i], S[i + 1], S[i + 2], S[i + 3]) < r.half + Math.min(hw, up) * 0.8) return true; return false; })) return false;
    if (V && V.height) { let lo = 1e9, hi = -1e9; for (let u = -hw - 0.8; u <= hw + 0.81; u += (hw + 0.8) / 3) for (let v = -up - 0.6; v <= down + 0.61; v += (up + down + 1.2) / 4) { const h = V.height(x + u, y + v); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 0.3) return false; }   // (nobody sets a table on a hillside)
    for (let u = -hw; u <= hw + 0.01; u += hw / 6) for (let v = -up; v <= down + 0.01; v += (up + down) / 7) if (!_gwFree(x + u, y + v) || _p3fWet(x + u, y + v) || typeof _plRails === 'function' && (_plRails(x + u, y + v) <= 0 || _plyMark(x + u, y + v) <= 0.3)) return false;
    return true;
  };
  let n = 0; for (let r = 2.4; r <= 20; r += 0.8) for (let k = 0, N = Math.round(r * 5); k < N; k++) {
    if (++n % 8 === 0) yield; const a = k / N * Math.PI * 2, x = Math.round((P.cx + Math.cos(a) * r) * 20) / 20, y = Math.round((P.cy + Math.sin(a) * r / 0.8) * 20) / 20;
    const was = _gw.folkSolid; _gw.folkSolid = null; let ok = false; try { ok = test(x, y); } finally { _gw.folkSolid = was; } if (ok) return { x, y };   // (whoever happens to stand there will step aside)
  }
  return null;
}
function* _p3fGenOn(m, kinds, P) {
  const ctx = P && typeof _vkCtx === 'function' ? _vkCtx(m, P) : null;
  yield;
  const own = (typeof _vk !== 'undefined' && _vk.plan ? _vk.plan.pieces : []).concat(_p3f.at.feast ? [{ kind: 'longtable', x: _p3f.at.feast.x, y: _p3f.at.feast.y }] : []);   // (today's kit counts: a market's stalls)
  if (kinds.includes('feast')) {
    if (!P || !ctx) _p3f.why.feast = 'no village plaza';
    else {
      // on the plaza's paving, away from its middle (its sundial, its cross), then its verge
      const C = _vkCands(P, 'longtable').map(c => ({ c, on: ctx.onPlaza(c.x, c.y - 0.5), d: Math.hypot(c.x - P.cx, (c.y - P.cy) * 1.2) }));
      C.sort((a, b) => ((b.on && b.d > 2.4) - (a.on && a.d > 2.4)) || a.d - b.d);
      let n = 0, why = new Map();
      for (const { c } of C) { if (++n % 10 === 0) yield; const w = _vkFits('longtable', c.x, c.y, ctx, own); if (!w) { _p3f.at.feast = { x: Math.round(c.x * 20) / 20, y: Math.round(c.y * 20) / 20, w: 3.5 }; break; } why.set(w, (why.get(w) || 0) + 1); }
      if (!_p3f.at.feast) _p3f.why.feast = [...why.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' x' + v).join(', ');
    }
  }
  if (kinds.includes('fire')) {
    let best = null, bd = 21;
    if (P) for (const t of ctx ? ctx.things : []) { if (t.kind !== 'fire' && t.kind !== 'campfire') continue; if (typeof _vkOpen === 'function' && !_vkOpen(t.x, t.y, m)) continue; const d = Math.hypot(t.x - P.cx, t.y - P.cy); if (d < bd) { bd = d; best = t; } }
    if (best) _p3f.at.fire = { x: best.x, y: best.y, thing: best.id };
    else if (!P || !ctx) _p3f.why.fire = 'no village plaza';
    else {
      const ringR = Math.max(...P.ring.map(p => Math.hypot(p.x - P.cx, p.y - P.cy)));
      const C = _vkCands(P, 'midfire').map(c => ({ c, d: Math.abs(Math.hypot(c.x - P.cx, (c.y - P.cy) * 1.2) - (ringR + 2.4)) })).sort((a, b) => a.d - b.d);
      let n = 0;
      for (const { c } of C) {
        if (++n % 10 === 0) yield;
        if (typeof gardenTerrainAt === 'function' && !/^(open-grass|snow)$/.test(gardenTerrainAt(c.x, c.y))) continue;
        if (ctx.doors.some(d => Math.hypot(d.x - c.x, d.y - c.y) < 3)) continue;
        if (ctx.routes.some(r => { const S = r.segs; for (let i = 0; i < S.length; i += 4) if (_vkSegD(c.x, c.y, S[i], S[i + 1], S[i + 2], S[i + 3]) < r.half + 2) return true; return false; })) continue;
        if (!_vkFits('midfire', c.x, c.y, ctx, own)) { _p3f.at.fire = { x: Math.round(c.x * 20) / 20, y: Math.round(c.y * 20) / 20, own: 1 }; break; }
      }
      if (!_p3f.at.fire) _p3f.why.fire = 'no open grass at the plaza’s edge with room';
    }
  }
  if (kinds.includes('lanterns')) {
    let s = null; try { s = typeof _adlSpot === 'function' ? _adlSpot() : null; } catch (e) { s = null; }
    if (s) _p3f.at.lanterns = { x: s.x, y: s.y, nx: s.nx, ny: s.ny, bx: s.bx, by: s.by };
    else {
      const c = P ? { x: P.cx, y: P.cy } : (GARDEN_WORLD.start ? { x: GARDEN_WORLD.start.x + 0.5, y: GARDEN_WORLD.start.y + 0.5 } : null);
      if (c) for (let r = 2; r <= 34 && !_p3f.at.lanterns; r += 1) { yield; for (let k = 0; k < r * 6; k++) { const a = k / (r * 6) * Math.PI * 2, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r * 0.8, b = _p3fBank(x, y); if (b) { _p3f.at.lanterns = b; break; } } }
      if (!_p3f.at.lanterns) _p3f.why.lanterns = 'no bank of still water';
    }
    const L = _p3f.at.lanterns; if (L) { let d = 0; for (let k = 1; k <= 18; k++) { if (!_p3fWet(L.x + L.nx * k * 0.5, L.y + L.ny * k * 0.5)) break; d = k * 0.5; } L.reach = d; }
  }
  if (kinds.includes('wassail')) {
    let t = null; for (const p of m.plants || []) if (p.def && p.def.cat === 'tree' && p.stage >= 2 && (!t || p.planted < t.planted)) t = p;
    if (t) _p3f.at.wassail = { x: t.x + t.fp / 2 - 0.5, y: t.y + t.fp + 0.2, tree: t.uid }; else _p3f.why.wassail = 'no tree of yours yet';
  }
}
function _p3fWet(x, y) { try { const t = gardenTerrainAt(x, y); return t === 'water' || t === 'deep'; } catch (e) { return false; } }
/** A walkable bank of still water at (x, y): water within a cell one way (never a river's moving water), the stand free. */
function _p3fBank(x, y) {
  if (_p3fWet(x, y) || !p3StandOk(x, y)) return null;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a);
    if (!_p3fWet(x + nx * 1.1, y + ny * 1.1) || !_p3fWet(x + nx * 2.2, y + ny * 2.2)) continue;
    if (typeof adStillAt === 'function' && !adStillAt(x + nx * 1.6, y + ny * 1.6)) continue;
    if (_p3fNearRiver(x, y, 2.5)) continue;
    return { x, y, nx, ny, bx: x - ny * 0.75, by: y + nx * 0.75 };
  }
  return null;
}
function _p3fNearRiver(x, y, r) {
  try { const R = (gardenIslandData().presentation || {}).rivers || {}; for (const rv of Array.isArray(R) ? R : Object.values(R)) { const pts = (rv && (rv.line || rv.points || rv.path)) || [], hw = Number(rv && rv.halfWidth) || 1; for (const p of pts) { const px = Array.isArray(p) ? p[0] : p.x, py = Array.isArray(p) ? p[1] : p.y; if (Math.hypot(px - x, py - y) < hw + r) return true; } } } catch (e) { return false; }
  return false;
}
/* ---------- the folk come (the planner's places: p3On things) ---------- */
/** Who is in the vale today (kept a few seconds: the prompt's rows ask several times a second). */
function _p3fRows(m) {
  const now = performance.now(), M = _p3f.rowsMemo; if (M && m && M.d === m.today && now - M.t < 3000) return M.v;
  let v = []; try { v = typeof _vfrRows === 'function' ? _vfrRows(m).filter(r => !r.story).map(r => r.id) : VALE_FOLK.filter(r => !r.story).map(r => r.id); } catch (e) { v = []; }
  _p3f.rowsMemo = { d: m && m.today, t: now, v };
  return v;
}
/** Pick up to n who get on with each other (valeGameFolkOk), in the order given, from those in the vale today. */
function _p3fPick(order, here, n, not) {
  const out = [];
  for (const id of order) { if (out.length >= n) break; if (!here.includes(id) || (not || []).includes(id)) continue; if (typeof valeGameFolkOk === 'function' && !valeGameFolkOk(out.concat(id))) continue; out.push(id); }
  return out;
}
p3On('things', (m) => {
  const out = [], here = _p3fRows(m);
  if (_p3fDayOn('supper', m)) {
    const a = gardenFestAt('feast', m);
    if (a) {
      const seats = VK_SPOTS.longtable.filter(s => s.k === 'seat'), who = _p3fPick(P3_FEST_ORDER, here, seats.length);
      who.forEach((id, i) => {
        // (side on, turned to their neighbours along the bench; the look's y is the stand's own, so they are drawn on the bench and behind the table)
        const s = seats[i], x = a.x + s.dx, y = a.y + s.dy, face = s.dx < -0.1 ? 0.7 : -0.7;
        out.push(p3Place('fs-' + id, 'fseat', id, x, y, { blocks: ['dusk', 'evening'], w: 12, seat: s.seat, look: { x: x + face, y } }));
      });
    }
  }
  if (_p3fDayOn('midfire', m)) {
    const a = gardenFestAt('fire', m);
    if (a) {
      const spots = VK_SPOTS.midfire.map(s => ({ x: a.x + s.dx, y: a.y + s.dy })).filter(p => p3StandOk(p.x, p.y));
      const who = _p3fPick(['pip', 'quince', 'tam', 'thistle', 'bramble', 'angler', 'wick', 'perpetua'], here, Math.min(4, spots.length));
      who.forEach((id, i) => out.push(p3Place('fw-' + id, 'fwarm', id, spots[i].x, spots[i].y, { blocks: ['dusk', 'evening', 'night'], w: 12, look: { x: a.x, y: a.y } })));
    }
  }
  if (_p3fDayOn('lanterns', m)) {
    const a = gardenFestAt('lanterns', m);
    if (a) {
      const tx = -a.ny, ty = a.nx, spots = [];
      for (const k of [1.3, -1.3, 2.5, -2.5, 3.6, -3.6]) { const x = a.x + tx * k - a.nx * 0.25, y = a.y + ty * k - a.ny * 0.25; if (p3StandOk(x, y) && !_p3fWet(x, y)) spots.push({ x, y }); if (spots.length >= 4) break; }
      const who = _p3fPick(['quince', 'pip', 'thistle', 'wick', 'bramble', 'tam', 'angler', 'perpetua'], here, spots.length);
      who.forEach((id, i) => out.push(p3Place('fb-' + id, 'fbank', id, spots[i].x, spots[i].y, { blocks: ['dusk', 'evening'], w: 12, look: { x: spots[i].x + a.nx * 3, y: spots[i].y + a.ny * 3 } })));
    }
  }
  return out;
});
/* ---------- painting: the long table and its back bench, the midsummer fire (lit from the upper left, a contact shadow and wear round
   every foot, rule 13; sizes against H: the table top 0.6 H, the bench seat 0.33 H, the fire's flames to 1 H) ---------- */
/** The long harvest table: two trestles, boards under a white cloth with its folds, and on it what you grew this year, loaves, a jug, two
 *  candles (lit at dusk). About 3.5 cells wide. */
function gardenFestTableSvg(m, lit) {
  const A = GART, r = A.rng('p3ft'), wood = _vkTone('#8a6a46'), cloth = ['#f4ecda', '#d8ccb2', '#fffaf0', '#b8aa8e'], W = 82, top = -26;
  let s = _vkFoot(W * 2.05, 'p3ft', true);
  for (const x of [-W + 14, W - 14]) s += A.P(wood[3], A.rect(x - 5, top + 6, 3.4, -top - 6), 0.9) + A.P(wood[1], A.rect(x + 1.6, top + 6, 3.4, -top - 6)) + A.P(wood[0], A.rect(x + 1.6, top + 6, 2, -top - 6)) + A.S(wood[1], 2.6, `M${x - 8} 0L${x + 8} ${top + 8}M${x + 8} 0L${x - 8} ${top + 8}`, 0.8);
  s += A.P(wood[1], A.rrect(-W, top, W * 2, 7, 1.6)) + A.P(wood[0], A.rrect(-W, top, W * 2 - 6, 5.6, 1.6));
  // the cloth: over the top and hanging at the front in soft folds, darker into them, lit along its top edge
  s += A.P(cloth[1], `M${-W - 2} ${top - 2}H${W + 2}L${W} ${top + 14}Q${W * 0.5} ${top + 17} 0 ${top + 14}Q${-W * 0.5} ${top + 17} ${-W} ${top + 14}Z`);
  s += A.P(cloth[0], `M${-W - 2} ${top - 2}H${W - 4}L${W - 6} ${top + 12}Q${W * 0.5} ${top + 15} 0 ${top + 12}Q${-W * 0.5} ${top + 15} ${-W} ${top + 12}Z`);
  for (let i = 0; i < 9; i++) { const x = -W + 12 + i * 18 + (r() - 0.5) * 4; s += A.S(cloth[3], 0.9, `M${x.toFixed(1)} ${top + 1}q1 7 -0.6 ${12 + r() * 2}`, 0.35); }
  s += A.P(cloth[2], A.rect(-W - 2, top - 2.4, W * 1.2, 1.8), 0.7);
  // on it: plates, what you grew, two loaves, a jug, two candles
  for (let i = 0; i < 6; i++) { const x = -W + 18 + i * 26; s += A.P('#c8d4dc', A.ell(x, top - 2, 6, 1.6)) + A.P('#e8eef2', A.ell(x, top - 2.4, 5, 1.2)); }
  const grown = typeof _wdHarvestTop === 'function' && m ? _wdHarvestTop(m) : [];
  grown.slice(0, 4).forEach((g, i) => { try { s += `<g transform="translate(${-48 + i * 30} ${top - 20})">${gardenIconSvg(g.id, { kind: 'plant', stage: 4, px: 20 })}</g>`; } catch (e) { /* no picture */ } });
  if (!grown.length) for (const [x, c] of [[-40, '#d8453a'], [-30, '#e8a028'], [34, '#8fb04a']]) s += A.P(A.mix(c, '#2c3424', 0.3), A.circ(x + 0.6, top - 5, 4.4)) + A.P(c, A.circ(x, top - 5.6, 4)) + A.P('#ffffff', A.circ(x - 1.4, top - 7, 1.2), 0.5);
  for (const x of [-12, 58]) s += A.P('#9a6430', A.ell(x, top - 4, 9, 4.6)) + A.P('#c8883e', A.ell(x - 1, top - 5, 8, 3.6)) + A.S('#e8b878', 0.7, `M${x - 5} ${top - 6.4}l2 -1.6M${x - 1} ${top - 7}l2 -1.6M${x + 3} ${top - 6.6}l2 -1.6`, 0.8);
  s += A.P('#3f6a8a', A.rrect(14, top - 16, 9, 14, 3)) + A.P('#5a8aaa', A.rrect(14.6, top - 15, 4.4, 12, 2.2), 0.8) + A.S('#3f6a8a', 1.4, `M23 ${top - 12}q5 1 0 6`);
  for (const x of [-64, 72]) { s += A.P('#c8b890', A.rrect(x - 2.4, top - 4, 4.8, 2.4, 1)) + A.P('#f4f0e6', A.rect(x - 1, top - 14, 2, 10)); if (lit) s += `<g class="gl-glow-soft">${A.P('#ffb23a', A.ell(x, top - 16.4, 1.4, 2.4))}${A.P('#fff2c0', A.ell(x, top - 16, 0.7, 1.2))}</g>`; }
  return s;
}
/** The back bench, a sprite of its own just behind the folk sat on it: a long plank seat on stout legs (seat 0.25 H). */
function gardenFestBenchSvg() {
  const A = GART, wood = _vkTone('#7a5a3a'), W = 74, seat = -10;
  let s = A.shadow(W * 0.95, 4) + A.P('#7a6244', A.ell(0, 1, W * 0.8, 2.2), 0.18);
  for (const x of [-W + 8, -6, W - 10]) s += A.P(wood[1], A.rect(x, seat + 3, 4, -seat - 3)) + A.P(wood[0], A.rect(x, seat + 3, 2.4, -seat - 3));
  s += A.P(wood[1], A.rrect(-W, seat, W * 2, 5, 1.4)) + A.P(wood[0], A.rrect(-W, seat, W * 2 - 4, 3.8, 1.4)) + A.P(wood[2], A.rect(-W, seat, W * 2, 1.2), 0.7);
  return s;
}
/** A stool at the table's near end, for you. */
function _p3fStoolSvg() { const A = GART, wood = _vkTone('#8a6a46'); return A.shadow(10, 2.4) + A.S(wood[1], 2, 'M-5 0L-3 -11M5 0L3 -11') + A.P(wood[1], A.rrect(-7, -14, 14, 4, 1.4)) + A.P(wood[0], A.rrect(-7, -14, 12, 3, 1.4)) + A.P(wood[2], A.rect(-7, -14, 14, 1), 0.7); }
/** The midsummer fire: a ring of stones on an ash circle in the trodden grass, crossed logs, flames (CSS glow), sparks rising. */
function gardenFestFireSvg() {
  const A = GART, r = A.rng('p3mf');
  let s = A.shadow(30, 6) + A.P('#6a5a48', A.ell(0, 0, 28, 7), 0.45) + A.P('#4a4038', A.ell(0, -0.6, 21, 5), 0.6) + A.P('#2e2a26', A.ell(0, -0.8, 15, 3.6), 0.6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 22, y = Math.sin(a) * 5.6 - 1, c = ['#9a948a', '#a8a090', '#8a847a'][i % 3]; s += A.P(A.mix(c, '#2a2a2a', 0.35), A.ell(x + 0.6, y + 0.8, 4.6, 2.8)) + A.P(c, A.ell(x, y, 4.4, 2.6)) + A.P('#e8e2d4', A.ell(x - 1.2, y - 0.8, 1.6, 0.8), 0.5); }
  s += A.S('#4a3020', 5, 'M-14 -2L12 -12M-12 -12L14 -2') + A.S('#7a5232', 2, 'M-14 -3L12 -13M-12 -13L14 -3', 0.7) + A.P('#c8a070', A.ell(13, -12.5, 2.4, 2.8)) + A.P('#c8a070', A.ell(14.5, -2.5, 2.4, 2.8));
  s += `<g class="gl-glow-soft">${A.P('#c8401e', A.ell(0, -6, 12, 3.4))}${A.P('#e8602a', 'M-12 -6C-15 -20 -5 -26 -4 -40C3 -30 7 -36 9 -44C13 -32 15 -20 11 -6z')}${A.P('#ffb23a', 'M-7 -6C-8 -15 -1 -19 0 -29C5 -22 7 -18 6 -6z')}${A.P('#fff2c0', A.ell(0, -11, 3, 4.4), 0.9)}</g>`;
  for (let i = 0; i < 4; i++) s += A.P('#ffd27a', A.circ((r() - 0.5) * 16, -46 - r() * 14, 0.9), 0.8);
  return s;
}
/* ---------- the sprites: built one a frame when you are near, freed when the day's hours are over ---------- */
function _p3fWant(m) {
  const want = new Map(); if (!m || p3FestFar(m)) return want;
  const lit = m.tod === 'dusk' || m.tod === 'night' || m.tod === 'evening';
  if (_p3fDayOn('supper', m)) { const a = gardenFestAt('feast', m); if (a) { want.set('bench', { x: a.x, y: a.y - 0.74, svg: () => gardenFestBenchSvg() }); for (const s of [-1, 1]) want.set('stool' + s, { x: a.x + s * 2.15, y: a.y - 0.22, svg: () => _p3fStoolSvg() }); } }
  // (the table's candles lit at dusk: its sprite is the small day's own, 94-garden-wonder-9days.js)
  if (_p3fDayOn('supper', m) && typeof _wdy !== 'undefined') { const S = _wdy.up.get('supper'); if (S && S.remove && S._p3lit !== lit) { S._p3lit = lit; try { wdArt(S, gardenFestTableSvg(m, lit)); } catch (e) { /* drawn as it was */ } } }
  return want;
}
function _p3fUp(m) {
  const want = _p3fWant(m);
  for (const [k, S] of _p3f.S) if (!want.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p3f.S.delete(k); }
  _p3f.queue = [...want.entries()].filter(([k]) => !_p3f.S.has(k));
}
function _p3fBuildOne() {
  const job = _p3f.queue.shift(); if (!job) return;
  const [k, o] = job; if (_p3f.S.has(k)) return;
  try { _p3f.S.set(k, wdSprite({ id: 'p3f-' + k, x: o.x, y: o.y, still: true, ground: true, hit: 0, svg: o.svg(), lift: 0, update() { } })); } catch (e) { /* no stage */ }
}
/* ---------- joining them, and their words for the day ---------- */
/** Who of the folk is at their place by a festival's anchor now (arrived, out, within r). */
function _p3fFolkAt(x, y, r) { const out = []; if (_p3.m && _p3.m.visit) { for (const V of _vfg.V.values()) if (V.S && V.a !== 'walk' && V.a !== 'run' && Math.hypot(V.x - x, V.y - y) <= r) out.push(V.id); return out; } try { for (const V of _vfr.list || []) { if (!V.S || V.inside || V.drive || !V.arrived || !V.entry || !/^p3:f/.test(String(V.entry.act || ''))) continue; if (Math.hypot(V.x - x, V.y - y) <= r) out.push(V.id); } } catch (e) { /* none */ } return out; }
function _p3fJoin(what, a, m) {
  const near = _p3fFolkAt(a.x, a.y, 5), W = _p3W(), k = 'p3fj.' + what;
  const L = P3_FEST_JOIN[what] || [], line = L[p3Seed(what, m.today + (W[k + '.n'] || 0)) % Math.max(1, L.length)] || '';
  W[k + '.n'] = (Number(W[k + '.n']) || 0) + 1;
  const ups = [];
  for (const id of near) { const u = p3Friend(id, 1, 'fest.' + what + '.' + id); if (u && u.length) ups.push(u[0]); }
  if (W[k] !== m.today && near.length) { W[k] = m.today; _p3Save(); }
  try { wdAmbient(line + (near.length ? ` (${near.length === 1 ? p3Name(near[0]) + ' is' : 'they are'} a little fonder of you.)` : ''), 6200, 'folk'); } catch (e) { /* quiet */ }
  if (ups.length) setTimeout(() => p3Ambient(ups[0], 7000), 2600);
}
p3On('rows', (px, py) => {
  const m = _p3.m; if (!m || p3FestFar(m) || !m.visit && (typeof _vfr === 'undefined' || !_vfr.on)) return [];
  const out = [], eve = m.tod === 'dusk' || m.tod === 'evening' || m.tod === 'night';
  if (eve && _p3fDayOn('supper', m)) { const a = gardenFestAt('feast', m); if (a && Math.hypot(a.x - 2.15 - px, (a.y - 0.2 - py) * 1.3) < 2) out.push({ key: 'p3f-sit', act: 'p3', src: 'p3f:feast', run: () => { try { gartActRun('sit', { act: 'sit', kind: 'seat', name: 'the stool', x: a.x - 2.15, y: a.y - 0.2, stand: { x: a.x - 2.15, y: a.y - 0.2 }, deg: 0, seated: true }); } catch (e) { /* standing is enough */ } setTimeout(() => _p3fJoin('supper', a, m), 1200); }, words: 'Sit with them', x: a.x - 2.15, y: a.y, promptY: a.y - 2, pri: 0.85 }); }
  if (eve && _p3fDayOn('midfire', m)) { const a = gardenFestAt('fire', m); if (a && Math.hypot(a.x - px, (a.y - py) * 1.3) < 2.4) out.push({ key: 'p3f-warm', act: 'p3', src: 'p3f:fire', run: () => { const stand = [[0, 1.15], [-1.4, 0.7], [1.4, 0.7]].map(([dx, dy]) => ({ x: a.x + dx, y: a.y + dy })).find(p => p3StandOk(p.x, p.y)) || { x: px, y: py }; try { gartActRun('warm', { act: 'warm', kind: 'fire', name: 'the fire', x: a.x, y: a.y, stand, deg: -90 }); } catch (e) { /* standing */ } setTimeout(() => _p3fJoin('midfire', a, m), 1200); }, words: 'Warm your hands with them', x: a.x, y: a.y, promptY: a.y - 2.6, pri: 0.8 }); }
  if (eve && _p3fDayOn('lanterns', m)) { const a = gardenFestAt('lanterns', m); if (a && Math.hypot(a.x - px, (a.y - py) * 1.3) < 2.2 && _p3fFolkAt(a.x, a.y, 5).length) out.push({ key: 'p3f-bank', act: 'p3', src: 'p3f:bank', run: () => _p3fJoin('lanterns', a, m), words: 'Watch with them', x: a.x, y: a.y, promptY: a.y - 2, pri: 0.5 }); }
  return out;
});
p3On('talk', (row, F, m, lines) => {
  if (m.visit) return;
  const W = _p3W(), k = 'p3fl.' + row.id; if (W[k] === m.today) return;
  for (const [day, words] of Object.entries(P3_FEST_LINES)) { if (!_p3fDayOn(day, m) || !words[row.id]) continue; lines.push(words[row.id]); W[k] = m.today; _p3Save(); return; }
});
/** The tree has been sung to: once a year for each who was there, more for singing it with somebody. */
function _p3fWassailed() { const W = _p3W(), k = 'p3ws.' + String(_p3Today()).slice(0, 4); if (W[k]) return; W[k] = _p3Today(); _p3Save(); p3Xp('wassail', coLinked() ? 3 : 1); }
coBothOn('wassail', (v) => { if (v === 'sung') _p3fWassailed(); });
/** Wassail at dusk (whichever of you has come to the tree): the folk come to your oldest tree and sing (once a day, when you are near it and nothing else is on). */
function _p3fWassailTick(m) {
  if (m.visit || m.tod !== 'dusk' || !_p3fDayOn('wassail', m) || _p3f.wassail === m.today || performance.now() - (_p3f.wassailT || 0) < 20000) return;
  const a = gardenFestAt('wassail', m); if (!a || typeof _gw === 'undefined' || ![{ x: _gw.px, y: _gw.py }, ...(coLinked() ? _gll.actors.values() : [])].some(q => !q.away && !q.rm && Math.hypot(q.x - a.x, q.y - a.y) <= 9) || p3Busy() || p3Walking()) return;
  _p3f.wassailT = performance.now();   // (nobody free to lead it just now: asked again in a little while)
  const ok = p3Moment('p3-wassail', { stage: { x: a.x, y: a.y, w: 1.2, h: 3 }, replay: true, public: true }, { id: 'p3-wassail' });
  if (ok) { _p3f.wassail = m.today; _p3fWassailed(); coBoth('wassail', 'sung'); }
}
/** Pip jumps the midsummer fire once an evening, while you are there to see it (a short run across it, a hop, a cheer). */
function _p3fJumpTick(m) {
  if (m.visit || _p3f.jumpDay === m.today || !(m.tod === 'dusk' || m.tod === 'evening') || !_p3fDayOn('midfire', m)) return;
  const a = gardenFestAt('fire', m), V = p3V('pip'); if (!a || !V || !V.arrived || !V.entry || !/^p3:fwarm/.test(String(V.entry.act || '')) || V.drive) return;
  if (typeof _gw === 'undefined' || Math.hypot(_gw.px - a.x, _gw.py - a.y) > 10 || p3Busy()) return;
  const to = { x: a.x + (a.x - V.x), y: V.y }; if (!p3StandOk(to.x, to.y)) return;
  _p3f.jumpDay = m.today;
  gardenFolkDrive('pip', { path: [{ x: a.x, y: V.y }, to], gait: 'r', by: 'fest', noTalk: true, pass: true, then: () => { gardenFolkPose('pip', 'jump', { x: a.x, y: a.y }); try { _glFx(a.x, a.y - 1, 'sparkle', { lift: 30 }); } catch (e) { /* quiet */ } setTimeout(() => { try { gardenFolkPose('pip', 'cheer', 1); } catch (e) { /* fine */ } setTimeout(() => gardenFolkRelease('pip', 'fest'), 1800); }, 1100); } });
  p3Ambient(P3_FEST_JUMP, 6000);
}
p3On('tick', (m) => {
  if (m.visit) { if (_p3f.S.size || !p3FestFar(m)) _p3fUp(m); return; }
  if (!(typeof gardenFolkLive === 'function' && gardenFolkLive())) { if (_p3f.S.size) { for (const S of _p3f.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3f.S.clear(); } return; }
  gardenFestAt('feast', m);   // (starts the day's look, if it is not done)
  _p3fUp(m);
  _p3fWassailTick(m); _p3fJumpTick(m);
});
p3On('frame', () => { if (_p3f.job) { _p3fStep(p3Walking() ? 2 : 4); return; } if (_p3f.queue.length && !p3Walking()) { try { _p3fBuildOne(); } catch (e) { _p3f.queue.shift(); } } });
p3On('end', () => { for (const S of _p3f.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3f.S.clear(); _p3f.queue = []; _p3f.job = null; _p3f.key = ''; });
p3On('solids', () => {
  const m = _p3.m, out = []; if (!m || p3FestFar(m)) return out; const at = m.visit ? { feast: tahDayAt('feast'), fire: tahDayAt('fire') } : _p3f.done ? _p3f.at : {};
  if (_p3fDayOn('supper', m) && at.feast) { const a = at.feast; out.push({ x0: a.x - 1.7, y0: a.y - 0.4, x1: a.x + 1.7, y1: a.y + 0.04, src: 'the harvest table' }); }
  if (_p3fDayOn('midfire', m) && at.fire && at.fire.own) { const a = at.fire; out.push({ x0: a.x - 0.5, y0: a.y - 0.3, x1: a.x + 0.5, y1: a.y + 0.08, src: 'the midsummer fire' }); }
  return out;
});
p3On('events', () => [{ id: 'supper', name: 'The harvest supper', from: '09-22', to: '09-28', kind: 'small' }, { id: 'midfire', name: 'The midsummer fire', from: '06-20', to: '06-24', kind: 'small' }, { id: 'lanterns', name: 'Lantern night', from: '11-01', to: '11-07', kind: 'small' }, { id: 'wassail', name: 'Wassail', from: '01-05', to: '01-06', kind: 'small' }]);
p3On('dev', (force) => {
  if (force === 'all') { _p3f.force = 'all'; _p3f.key = ''; }
  const m = _p3M(), out = {}; for (const k of ['feast', 'fire', 'lanterns', 'wassail']) { const a = gardenFestAt(k, m); out[k] = a === undefined ? 'working it out' : a ? Object.fromEntries(Object.entries(a).map(([kk, v]) => [kk, typeof v === 'number' ? +v.toFixed(2) : v])) : ('none: ' + (_p3f.why[k] || 'not today')); }
  out.ms = _p3f.ms; out.plaza = typeof gardenVillagePlaza === 'function' && gardenVillagePlaza() ? gardenVillagePlaza().id : null;
  return JSON.stringify(out);
}, 'fest');
