/* ============================================================
   GROW SOMETHING NEW, wildflower patches (FUN-ROADMAP Phase 5, G2 "Wild ground"). Seed thrown on rough grass comes up as a patch of
   long grass and its own flowers: a faint scatter, a haze of green, leaf, then bloom. Patches spread a little each week, rest in
   winter, bring meadow butterflies, can be mown through with the shears and give a posy a day. Once a week a far corner of your own
   land fills by itself. The tables: 94-garden-grow-0wild.js.
     gardenGrowWildAt(x, y, m)       '' on rough grass a patch may take, else one plain line why not (read from the layout's cells and
                                     what stands there: rule 17, no place named)
     gardenGrowPatches(m)            the patches of the garden you stand in (your own from wd 'gw.md.<id>', a friend's from their
                                     snapshot's gw.md), each { u, cx, cy, R, k, st, look, cells, mown, by, self }
     gardenGrowSow(seed, o)          throw a packet's seed where you stand (Undo, as a seed); in a friend's garden live, the intent `sow`
     gardenGrowSowHere(m, id, fx, fy, by)  the one rule for where a throw goes (a patch it joins, or a new one): page and host alike
     gardenGrowWildTick(m)           (from gardenGrowTick) first blooms, spreading, the week's wild corner
     gardenGrowBugCtx / BugWeight / BugSpot   (H22) meadow butterflies come to a patch in bloom
   Saved: wd 'gw.md.<id>' { fx, fy (tenths), r, k [kinds], by ['' you | friend key | 'vale'], t, mw [day, [cells]], sp week spread,
   b first bloom day, sn seen (a wild corner) }, wd 'gw.wc.<week>', wd 'gw.py.<day>' (posies picked), ledger 'gw.<day>.*'.
   ============================================================ */
const _gwm = { cache: new Map(), cells: new Map(), aff: null, key: '', mow: null, tipT: 0, said: new Set() };
const GWM_GRID = 3;   // a patch's cells lie within 3 cells of its middle (a radius of 30 tenths at most)

/* ---------- the ground a patch may take ---------- */
function _gwmNearThings(x0, y0, x1, y1) {
  const out = []; let all = []; try { all = typeof gardenAffordThings === 'function' ? gardenAffordThings() : []; } catch (e) { all = []; }
  for (const o of all) { if (!o || o.src === 'painted') continue; const hw = (o.w || 1) / 2 + 0.4; if (o.x + hw < x0 || o.x - hw > x1 || o.y + 0.4 < y0 || o.y - (o.h || 1) - 0.4 > y1) continue; out.push(o); }
  return out;
}
function _gwmOverlap(things, x, y) { for (const o of things) { const hw = (o.w || 1) / 2 + 0.3; if (Math.abs(o.x - x) < hw && y > o.y - (o.h || 1) - 0.3 && y < o.y + 0.4) return true; } return false; }
function gardenGrowWildAt(x, y, m, near) {
  const cx = Math.floor(x), cy = Math.floor(y), W = GARDEN_WORLD;
  if (cx < 1 || cy < 1 || cx >= W.cols - 1 || cy >= W.rows - 1) return 'Off the edge of the garden.';
  let t = ''; try { t = gardenTerrainAt(cx + 0.5, cy + 0.5); } catch (e) { t = ''; }
  if (t === 'path') return 'That is a path. Wildflowers like rough grass: try off the path.';
  if (t === 'water' || t === 'deep' || t === 'shallows') return 'Too wet for wildflowers. Try the grass.';
  if (t === 'sand') return 'Wildflowers like rough grass, not sand.';
  if (t !== 'open-grass' && t !== 'slope' && t !== 'snow') return 'Wildflowers like rough grass. Try off the path.';
  const a = gardenAreaAt(cx, cy, m.visit ? undefined : m.level.level);
  if (a.startsWith('locked:')) return 'That land is not open yet.';
  if (a === 'lake' || a === 'pond') return 'Too wet for wildflowers. Try the grass.';
  let L = null; try { L = typeof gardenLandCell === 'function' ? gardenLandCell(cx, cy) : null; } catch (e) { L = null; }
  if (L && L.green && L.id !== 'lawn') return 'The green stays mown. Try the rough grass beyond it.';   // (a section of the mown green; the open lawn's row says green too)
  if (L && (L.trail || L.lane)) return 'That is a path. Wildflowers like rough grass: try off the path.';
  if (L && L.plot && (L.kind === 'glass' || ['veg', 'field'].includes(L.fam))) return 'That is a growing plot. Wildflowers like rough grass outside the beds.';
  if (!m.visit && typeof gardenDesignBedAt === 'function' && gardenDesignBedAt(cx, cy)) return 'That is a bed. Wildflowers like rough grass outside the beds.';
  const c = m.occ && m.occ.get(cx + ',' + cy); if (c && (c.plant || c.decor || c.ground)) return 'Something grows or stands there already.';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { let b = null; try { b = gardenIslandBaseCell(cx + dx, cy + dy); } catch (e) { b = null; } if (b && b.route) return 'Too close to the path. Wildflowers like rough grass a step off it.'; }
  if (_gwmOverlap(near || _gwmNearThings(cx - 1, cy - 1, cx + 2, cy + 2), cx + 0.5, cy + 0.6)) return 'Too close to something standing there.';
  return '';
}

/* ---------- patches ---------- */
function _gwmRecs(m) {
  if (m.visit) {
    const rows = m.visit.snap && m.visit.snap.gw && Array.isArray(m.visit.snap.gw.md) ? m.visit.snap.gw.md : [];
    return rows.map(r => ({ u: r[0], fx: r[1], fy: r[2], r: r[3], k: r[4], st: r[5], mb: r[6], friend: true }));
  }
  const W = _gdG().wd, out = [];
  for (const k of Object.keys(W)) { if (!k.startsWith('gw.md.')) continue; const v = W[k]; if (v && typeof v === 'object' && Number.isFinite(v.fx) && Number.isFinite(v.fy) && Array.isArray(v.k) && v.k.length) out.push(Object.assign({ u: k.slice(6) }, v)); }
  return out;
}
/** Its cells, in the one order every screen agrees on (nearest the middle first, then by angle): mown bits and the snapshot use it. */
function _gwmCellsOf(cx, cy, R) {
  const out = [], bx = Math.floor(cx), by = Math.floor(cy);
  for (let dy = -GWM_GRID; dy <= GWM_GRID; dy++) for (let dx = -GWM_GRID; dx <= GWM_GRID; dx++) {
    const x = bx + dx, y = by + dy, d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d <= R + 0.05) out.push({ x, y, d, a: Math.atan2(y + 0.5 - cy, x + 0.5 - cx), code: (dx + GWM_GRID) * 7 + (dy + GWM_GRID) });
  }
  out.sort((p, q) => p.d - q.d || p.a - q.a);
  out.forEach((c, i) => { c.i = i; });
  return out;
}
function _gwmInSeason(id, m) { const d = gardenPlant(id); return !!d && (!Array.isArray(d.seasons) || !d.seasons.length || d.seasons.includes(m.season)); }
function _gwmKey(m) { return (m.visit ? 'v' + m.visit.key : 'o' + (typeof _gd !== 'undefined' ? _gd.rev : 0)) + '|' + m.today + '|' + m.season + '|' + Math.floor(m.now / 600000); }
function gardenGrowPatches(m) {
  if (!m || m.worldPending) return [];
  const key = _gwmKey(m), side = m.visit ? 'v' : 'o', hit = _gwm.cache.get(side);
  if (hit && hit.key === key) return hit.list;
  try { const A = typeof gardenAffordThings === 'function' ? gardenAffordThings() : null; if (A !== _gwm.aff) { _gwm.aff = A; _gwm.cells.clear(); } } catch (e) { /* the layout's things as they were */ }
  const out = [];
  for (const rec of _gwmRecs(m)) {
    const cx = rec.fx / 10, cy = rec.fy / 10, R = Math.max(0.4, Math.min(GROW_MEADOW.rMax, Number(rec.r) || GROW_MEADOW.r0) / 10);
    const kinds = rec.k.filter(id => gardenPlant(id)).slice(0, GROW_MEADOW.kinds); if (!kinds.length) continue;
    const S = rec.friend ? { st: rec.st, look: ['sown', 'sprout', 'leaf', 'bloom'][rec.st] || 'leaf' } : gardenGrowPatchStage(rec, { now: m.now, season: m.season, rainLast: m.rain && m.rain.last, inSeason: (id) => _gwmInSeason(id, m) });
    if (rec.friend && m.season === 'winter' && S.st > 0) S.look = 'rest'; else if (rec.friend && S.st === 2 && m.season === 'autumn') S.look = 'seed';
    // the cells it covers now: wild ground only (a thing put down later takes its cell out: nothing overlaps). The ground checks are
    // kept per patch until what stands in its box changes (a save, a new day, never redone for nothing: a garden of forty patches)
    const all = _gwmCellsOf(cx, cy, R);
    let occ = ''; for (const c of all) { const o = m.occ && m.occ.get(c.x + ',' + c.y); occ += o && (o.plant || o.decor || o.ground) ? '1' : '0'; }
    const ck = rec.u + '|' + rec.fx + ',' + rec.fy + ',' + R + '|' + occ + '|' + (m.visit ? 'v' : 'o') + (m.level ? m.level.level : '');
    let cells = _gwm.cells.get(ck);
    if (!cells) {
      const near = _gwmNearThings(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1);
      cells = all.filter(c => !gardenGrowWildAt(c.x + 0.5, c.y + 0.5, m, near));
      if (_gwm.cells.size > 160) _gwm.cells.clear();
      _gwm.cells.set(ck, cells);
    }
    if (!cells.length) continue;
    // mown cells: yours from the record, a friend's from the snapshot's bits (the first sixteen in the one order)
    const mown = new Set(), mw = rec.mw;
    if (Array.isArray(mw) && typeof mw[0] === 'string' && mw[0] >= _gdAddDays(m.today, -GROW_MEADOW.mowDays) && Array.isArray(mw[1])) { const codes = new Set(mw[1]); for (const c of all) if (codes.has(c.code)) mown.add(c.x + ',' + c.y); }
    if (Number.isInteger(rec.mb)) for (const c of all) if (c.i < 16 && (rec.mb >> c.i) & 1) mown.add(c.x + ',' + c.y);
    if (rec.friend && _gwm.vm && _gwm.vm.has(rec.u)) for (const o of _gwm.vm.get(rec.u)) if (o.G.on) for (const k of o.cells) mown.add(k);   // (what you mowed on this visit, before their copy says so)
    const by = Array.isArray(rec.by) ? rec.by : [];
    out.push({ u: rec.u, cx, cy, R, k: kinds, st: S.st, look: S.look, cells, all, mown, by, self: by.includes('vale'), rec: rec.friend ? null : rec, friend: !!rec.friend });
  }
  _gwm.cache.set(side, { key, list: out });
  return out;
}
/** The patch whose ground this point is on (a cell of it), or null. */
function gardenGrowPatchAt(m, x, y) {
  const cx = Math.floor(x), cy = Math.floor(y);
  for (const P of gardenGrowPatches(m)) { if (Math.abs(P.cx - x) > P.R + 1 || Math.abs(P.cy - y) > P.R + 1) continue; if (P.cells.some(c => c.x === cx && c.y === cy)) return P; }
  return null;
}
function _gwmName(ids) {
  const n = (id) => { const d = gardenPlant(id); return d ? String(d.name).toLowerCase().replace(/^the /, '') : 'wildflower'; };
  const names = ids.map(n);
  return names.length === 1 ? names[0] : names.length === 2 ? names[0] + ' and ' + names[1] : names[0] + ', ' + names[1] + ' and ' + names[2];
}
function _gwmPlural(id) { const d = gardenPlant(id), n = d ? String(d.name).toLowerCase().replace(/^the /, '') : 'wildflowers'; return GWB_MASS.includes(id) || /grass$|ley$/.test(n) ? n : _gdPluralName(n); }

/* ---------- sowing ---------- */
/** Where a throw at (fx, fy) (cells) of seed `id` goes: { join: rec } (a patch it lands in that has room for the kind), { make } (a new
 *  patch), or { why } (one plain line). The same rule on your page and on the host's page for a friend's throw. */
function gardenGrowSowHere(m, id, fx, fy, recs) {
  const def = gardenPlant(id); if (!def || !gardenGrowSowable(def)) return { why: 'That seed wants a bed, not rough grass.' };
  const why = gardenGrowWildAt(fx, fy, m); if (why) return { why };
  recs = recs || _gwmRecs(m);
  let best = null, bd = Infinity;
  for (const r of recs) { const d = Math.hypot(r.fx / 10 - fx, r.fy / 10 - fy), R = (Number(r.r) || GROW_MEADOW.r0) / 10; if (d <= R + 0.8 && d < bd) { bd = d; best = r; } }
  if (best) {
    if (best.k.includes(id)) return { why: `${_gwmPlural(id).charAt(0).toUpperCase() + _gwmPlural(id).slice(1)} are coming up here already.`, same: best };
    if (best.k.length >= GROW_MEADOW.kinds) return { why: 'Three kinds grow in this patch already. Try a little further off.' };
    return { join: best };
  }
  // a new patch: its ring may not lie over another patch's (nothing overlaps): close to one, the throw goes into it
  const r0 = GROW_MEADOW.r0 / 10;
  for (const r of recs) {
    const d = Math.hypot(r.fx / 10 - fx, r.fy / 10 - fy), R = (Number(r.r) || GROW_MEADOW.r0) / 10; if (d >= R + r0 - 0.6) continue;
    if (r.k.includes(id)) return { why: `${_gwmPlural(id).charAt(0).toUpperCase() + _gwmPlural(id).slice(1)} are coming up just there already.`, same: r };
    if (r.k.length >= GROW_MEADOW.kinds) return { why: 'Three kinds grow in the patch beside you already. Try a little further off.' };
    return { join: r };
  }
  if (recs.length >= GROW_MEADOW.max) return { why: 'That is plenty of wildflower patches for one garden. Let one go to grass first.' };
  return { make: { fx: Math.round(fx * 10), fy: Math.round(fy * 10) } };
}
/** Write a throw into the garden's records (your own page, or the host's for a friend). -> { u, rec, mark, joined } or { why }. */
function gardenGrowSowWrite(m, id, fx, fy, by, now) {
  const plan = gardenGrowSowHere(m, id, fx, fy);
  if (plan.why && !plan.join) return { why: plan.why };
  const g = _gdG();
  if (plan.join) {
    const u = plan.join.u, key = 'gw.md.' + u, mark = _gdMark([['wd', key]]), rec = Object.assign({}, g.wd[key]);
    rec.k = rec.k.concat([id]).slice(0, GROW_MEADOW.kinds); rec.by = (Array.isArray(rec.by) ? rec.by : ['']).concat([by || '']).slice(-6);
    g.wd[key] = rec;
    return { u, rec, mark, joined: true };
  }
  const u = 'm' + (gardenHash(id + '|' + plan.make.fx + '|' + plan.make.fy + '|' + now) % 2176782336).toString(36), key = 'gw.md.' + u, mark = _gdMark([['wd', key]]);
  const rec = { fx: plan.make.fx, fy: plan.make.fy, r: GROW_MEADOW.r0, k: [id], by: [by || ''], t: now };
  g.wd[key] = rec;
  return { u, rec, mark, joined: false };
}
/** Where a throw from your hand lands: a stride in front of you (on rough grass), else where you stand. */
function _gwmLanding(m) {
  const px = _gw.px, py = _gw.py, h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : (_gw.face > 0 ? 0 : Math.PI);
  const ahead = { x: px + Math.cos(h) * 0.9, y: py + Math.sin(h) * 0.7 };
  if (!gardenGrowWildAt(ahead.x, ahead.y, m)) return ahead;
  return { x: px, y: py - 0.2 };
}
function gardenGrowSow(id, o) {
  o = o || {};
  if (typeof _gw === 'undefined' || !_gw.on) return _gdNo('Open the garden first');
  const def = gardenPlant(id); if (!def || !gardenGrowSowable(def)) return _gdNo('That seed wants a bed, not rough grass');
  if (gardenHas('seed:' + id) < 1) return _gdNo(`No ${def.name.toLowerCase()} seed left: the shop has more`);
  const m = gardenHere(), at = o.at || _gwmLanding(m), fx = Math.round(at.x * 10) / 10, fy = Math.round(at.y * 10) / 10;
  const plan = gardenGrowSowHere(m, id, fx, fy);
  if (plan.why && !plan.join) return _gdNo(plan.why);
  if (m.visit) {
    if (!m.visit.live) return _gdNo(`Come when ${_gwfFirst(m)} is in their garden, and you can sow it together.`);
    if (!(m.visit.snap && m.visit.snap.gw && (m.visit.snap.gw.v || 1) >= 2)) return _gdNo(`${_gwfFirst(m)}’s Freeflo cannot take wildflower seed yet: once it is updated, you can.`);   // (gw.v 2: a garden that knows wild ground)
    _gwmThrow(at.x, at.y, def);
    const r = _gdvDo('sow', { p: id, fx: Math.round(fx * 10), fy: Math.round(fy * 10) }, 'seed:' + id);
    if (r && r.ok && typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'sow', { p: id, x: Math.floor(fx), y: Math.floor(fy) });   // (everyone there sees the throw)
    if (r && r.ok) gardenMessage(plan.join ? `Thrown in with ${_gdvFirst()}’s ${_gwmName(plan.join.k)}. A mixed patch, sown by two.` : 'Sown. Nothing shows yet: give it a few days, or a good rain.', { ambient: true, source: 'gw-sow', icon: 'sprout' });
    return r;
  }
  const w = gardenGrowSowWrite(m, id, fx, fy, '', m.now); if (w.why) return _gdNo(w.why);
  _gwmThrow(at.x, at.y, def);
  const g = _gdG(), today = m.today, lk = 'gw.' + today + '.sow.' + w.u + '.' + id, mk = _gdMark([['led', lk]]);
  g.led[lk] = { d: today, k: 'gw', i: { ['seed:' + id]: -1 }, x: _gwcXp(g, today, GROW_ECON.sow || GROW_MEADOW.xp.sow), n: 1 };
  if (!g.disc[id]) g.disc[id] = today;
  if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'sow', { p: id, x: Math.floor(fx), y: Math.floor(fy) });
  _gwm.cache.clear();
  const first = !g.seen['gw.sowed']; if (first) g.seen['gw.sowed'] = today;
  gardenMessage(w.joined ? `${def.name} thrown in with the ${_gwmName(w.rec.k.slice(0, -1))}. A mixed patch.` : first ? 'Sown. Nothing shows yet: in a few days, or after a good rain, it will come up green. In about a week, flowers.' : 'Sown. Nothing shows yet.', { ambient: true, source: 'gw-sow', icon: 'sprout' });
  return _gdDone(w.joined ? `${def.name} thrown into the patch` : `Scattered ${def.name.toLowerCase()} seed`, 'sowing wildflowers', w.mark.concat(mk), { icon: 'sprout', noPaint: true });
}
/** The throw: you reach and fling, a little spray of seed arcs out and settles where it lands. Pooled sprites, gone in a second. */
const _gwmSeeds = [];
function _gwmThrow(x, y, def, from) {
  if (!from) { gardenGrowDo('sow', 650, { x, y, id: def.id, quiet: true }); }
  if (!from || !from.quiet) { try { if (typeof gardenSfx === 'function') gardenSfx('plant'); } catch (e) { /* quiet */ } }
  if (typeof gardenWorldAdd !== 'function' || (typeof gardenFun === 'function' && gardenFun() === 'off')) return;
  const col = (def.look && (def.look.c2 && def.look.form === 'poppy' ? '#3a2a20' : '#d8c890')) || '#d8c890', F = from || { x: _gw.px, y: _gw.py, face: _gw.face }, sx = F.x + (F.face > 0 ? 0.25 : -0.25), sy = F.y;
  for (let i = 0; i < 9; i++) {
    let S = _gwmSeeds.find(q => !q.live);
    if (!S) { if (_gwmSeeds.length >= 18) break; S = gardenWorldAdd({ svg: '<g pointer-events="none"><ellipse rx="1.3" ry="0.9" fill="#e8dcb0"/><ellipse rx="0.7" ry="0.5" cx="-0.3" cy="-0.3" fill="#fff6d8" opacity=".7"/></g>', x: -99, y: -99, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' }, update: _gwmSeedStep }); _gwmSeeds.push(S); }
    const a = (i / 9 - 0.5) * 1.4, d = 0.35 + (i * 7 % 5) / 10;
    Object.assign(S, { live: true, t: -i * 0.035, dur: 0.5 + (i % 3) * 0.08, x0: sx, y0: sy, x1: x + Math.sin(a * 2.3) * d, y1: y + Math.cos(a * 1.7) * d * 0.5, x: sx, y: sy, lift: 26, col });
  }
}
function _gwmSeedStep(dt, S) {
  if (!S.live) return;
  S.t += dt; const k = Math.max(0, Math.min(1, S.t / S.dur));
  S.x = S.x0 + (S.x1 - S.x0) * k; S.y = S.y0 + (S.y1 - S.y0) * k; S.lift = Math.max(0, 26 * (1 - k) + Math.sin(k * Math.PI) * 14);
  if (S.t > S.dur + 0.5) { S.live = false; S.x = -99; S.y = -99; S.lift = 0; }
}

/* ---------- the prompt: a seed in your hands over rough grass, a posy in a patch in bloom ---------- */
/** (build2 hands, gardenB2HandRows) a seed that likes rough grass, held over rough grass: the prompt is "Scatter ... here". */
function gardenGrowHandRow(H, A) {
  try {
    const it = H && H.item;
    if (it && String(it).startsWith('sap:') && typeof gardenGrowSapHandRow === 'function') return gardenGrowSapHandRow(it);   /* (G3) a sapling in your hands: plant it here (94-garden-grow-8sapling.js) */
    if (!it || !String(it).startsWith('seed:') || typeof _gw === 'undefined' || !_gw.on) return null;
    const id = it.slice(5), def = gardenPlant(id); if (!def || !gardenGrowSowable(def)) return null;
    { const g = _gdG(); if (!g.seen['gw.tip.sow'] && !(typeof gardenVisitOn === 'function' && gardenVisitOn())) { g.seen['gw.tip.sow'] = _gdToday(); _gdSaveQuiet(); gardenMessage(`${def.name} likes rough grass too: click open grass off the paths to scatter it. In about a week, a wildflower patch.`, { ambient: true, source: 'gw-tip', icon: 'sprout', ms: 9000 }); } }   // (the first time a wildflower packet is in your hands)
    if (A && !A.why && !A.none) return null;   // (a bed it fits: it goes in the bed, as any seed)
    const m = gardenHere(), at = _gwmLanding(m); if (gardenGrowWildAt(at.x, at.y, m)) return null;
    return { key: 'gw:sow:' + id, src: 'gw:sow', act: 'gw', words: `Scatter ${def.name.toLowerCase()} seed here`, name: '', x: at.x, y: at.y, run: () => { const r = gardenGrowSow(id); if (r && !r.ok && r.msg) gardenMessage(r.msg.replace(/\.?$/, '.'), { ambient: true, source: 'gw-sow', icon: 'sprout' }); return true; } };
  } catch (e) { return null; }
}
/** (build2 hands, gardenB2Put) a click with such a seed in your hands over rough grass: it is scattered, not planted. */
function gardenGrowHandsPut() { try { const H = typeof gardenB2Held === 'function' ? gardenB2Held() : null, A = typeof _gb2h !== 'undefined' ? _gb2h : null; const row = gardenGrowHandRow(H, A); if (!row) return false; row.run(); return true; } catch (e) { return false; } }
/** A click on rough grass: the wildflower seed in your bag can be scattered there (the spot's bubble, gardenGrowSpotItems). */
function _gwmSpotItems(cell, m) {
  if (!cell || m.visit && !coLinked() || gardenGrowWildAt(cell.x + 0.5, cell.y + 0.5, m)) return [];
  const rows = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && k.startsWith('seed:') && gardenGrowSowable(gardenPlant(k.slice(5)))).sort((a, b) => b[1] - a[1]).slice(0, 2);
  return rows.map(([k, n]) => { const id = k.slice(5), def = gardenPlant(id); return { svg: typeof gardenIconSvg === 'function' ? gardenIconSvg(id, { kind: 'seed', px: 34 }) : '', n: Math.floor(n), label: `Scatter ${def.name.toLowerCase()} seed here: wildflowers like rough grass`, run: (b) => { const r = gardenGrowSow(id, { at: { x: cell.x + 0.5, y: cell.y + 0.6 } }); if (r && !r.ok && typeof gameDenyOf === 'function') gameDenyOf(r, b); } }; });
}
function _gwmActRows(px, py) {
  const m = gardenHere(); if (!m || m.visit && !coLinked()) return [];
  const P = gardenGrowPatchAt(m, px, py); if (!P || P.st < 3 || coFound('gpy.' + m.today + '.' + P.u, !!_gdG().led['gpy.' + m.today + '.' + P.u])) return [];
  const picked = _gdG().wd['gw.py.' + m.today];
  if (!m.visit && Array.isArray(picked) && picked.includes(P.u)) return [];
  return [{ key: 'gw:posy:' + P.u, src: 'gw:posy:' + P.u, act: 'gw', words: 'Pick a posy', x: px, y: py, pri: -0.4, run: () => { const r = gardenGrowPosy(P.u); if (r && r.msg) gardenMessage(r.msg.replace(/\.?$/, '.'), { ambient: true, source: 'gw-posy', icon: 'flower' }); return true; } }];
}
function gardenGrowPosy(u) {
  const m = gardenHere(), P = gardenGrowPatches(m).find(q => q.u === u), two = coLinked(); if (!P || P.st < 3) return _gdNo('Nothing in bloom here to pick');
  const g = _gdG(), today = m.today, pk = 'gw.py.' + today, list = Array.isArray(g.wd[pk]) ? g.wd[pk].slice() : [];
  if (!m.visit && list.includes(u) || coFound('gpy.' + today + '.' + u, !!g.led['gpy.' + today + '.' + u])) return _gdNo('You picked a posy here today. Leave some for the butterflies');
  const rnd = gardenRand('gw-posy|' + today + '|' + u), kinds = P.k.filter(id => _gwmInSeason(id, m) && gardenPlant(id).cat !== 'herb' && id !== 'meadow-grass'), items = {};
  const from = kinds.length ? kinds : P.k;
  for (let i = 0; i < GROW_MEADOW.posyN; i++) { const id = from[Math.floor(rnd() * from.length)]; items['crop:' + id] = (items['crop:' + id] || 0) + 1; }
  const lk = two ? 'gpy.' + today + '.' + u : 'gw.' + today + '.posy.' + u, mark = _gdMark([['wd', pk], ['led', lk]]);
  if (!m.visit) { list.push(u); g.wd[pk] = list; }
  g.led[lk] = { d: today, k: 'gw', i: items, x: _gwcXp(g, today, GROW_MEADOW.xp.posy), n: 1 };
  if (two) coFind(lk, null, { i: items, x: 1 });   // (one each: there are flowers enough for two)
  gardenGrowDo('posy', 760);
  const words = Object.entries(items).map(([k, n]) => `${n} ${n === 1 ? String(gardenPlant(k.slice(5)).name).toLowerCase() : _gwmPlural(k.slice(5))}`).join(' and ');
  return _gdDone(`A posy: ${words}${two ? ', and the same for your friend' : ''}. They make a bouquet at the market stall`, 'picking a posy', mark, { icon: 'flower' });
}

/* ---------- mowing: the shears out, walk through a patch ---------- */
function _gwmShears() {
  try { if (typeof gardenB2RingTool === 'function' && typeof gardenB2On === 'function' && gardenB2On()) return gardenB2RingTool() === 'shears'; } catch (e) { /* the page's own tool */ }
  try { return typeof _gdpTool === 'function' && _gdpTool() === 'trim'; } catch (e) { return false; }
}
function gardenGrowMowFrame(now) {
  if (now - (_gwm.mowAt || 0) < 110) return;
  _gwm.mowAt = now;
  const M = _gwm.mow;
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  if (!m || m.worldPending || (m.visit && !m.visit.live)) { if (M) _gwmMowEnd(); return; }
  const on = _gwmShears(), P = on ? gardenGrowPatchAt(m, _gw.px, _gw.py) : null;
  if (!P || P.st < 1) { if (M && now - M.last > 900) _gwmMowEnd(); return; }
  const cx = Math.floor(_gw.px), cy = Math.floor(_gw.py), ck = cx + ',' + cy;
  if (M && M.u !== P.u) _gwmMowEnd();
  if (!_gwm.mow) _gwm.mow = { u: P.u, cells: new Set(), last: now, m };
  const W = _gwm.mow; W.last = now;
  if (P.mown.has(ck) || W.cells.has(ck)) return;
  W.cells.add(ck);
  if (typeof gardenLiveFx === 'function' && now - (_gwm.told || 0) > 700) { _gwm.told = now; gardenLiveFx('grow', 'do', { p: 'mow', x: cx, y: cy }); }   // (a friend sees the scythe go)
  _gwmCuttings(_gw.px, _gw.py);
}
function _gwmMowEnd() {
  const W = _gwm.mow; _gwm.mow = null; if (!W || !W.cells.size) return;
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  const P = gardenGrowPatches(m).find(q => q.u === W.u); if (!P) return;
  const codes = P.all.filter(c => W.cells.has(c.x + ',' + c.y)).map(c => c.code); if (!codes.length) return;
  if (m.visit) {
    const bits = P.all.filter(c => c.i < 16 && W.cells.has(c.x + ',' + c.y)).reduce((b, c) => b | (1 << c.i), 0);
    if (bits && typeof _gdvDo === 'function' && m.visit.live && m.visit.snap && m.visit.snap.gw && (m.visit.snap.gw.v || 1) >= 2) { const r = _gdvDo('mow', { u: P.u, item: 'c' + bits.toString(36) }, ''); if (!_gwm.vm) _gwm.vm = new Map(); if (r && r.i) _gwm.vm.set(P.u, (_gwm.vm.get(P.u) || []).filter(o => o.G.on).concat({ G: gardenGuess(r.i, 'gw'), cells: W.cells })); _gwm.cache.clear(); }
    return;
  }
  gardenGrowMowWrite(P.u, codes, m.today);
  const g = _gdG(), lk = 'gw.' + m.today + '.mow';
  if (!g.led[lk]) g.led[lk] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_MEADOW.xp.mow), n: 1 };
  _gdSaveQuiet(); _gwm.cache.clear();
  if (!g.seen['gw.mowed']) { g.seen['gw.mowed'] = m.today; gardenMessage('A mown path through your meadow. It stays short for two weeks, then grows back.', { ambient: true, source: 'gw-mow', icon: 'scissors' }); }
}
/** OR these cells into a patch's mown path (your own page, or the host's for a friend). */
function gardenGrowMowWrite(u, codes, today) {
  const g = _gdG(), key = 'gw.md.' + u, rec = g.wd[key]; if (!rec || typeof rec !== 'object') return null;
  const mw = Array.isArray(rec.mw) && typeof rec.mw[0] === 'string' && rec.mw[0] >= _gdAddDays(today, -GROW_MEADOW.mowDays) && Array.isArray(rec.mw[1]) ? rec.mw[1] : [];
  const mark = _gdMark([['wd', key]]);
  g.wd[key] = Object.assign({}, rec, { mw: [today, [...new Set(mw.concat(codes))].filter(c => Number.isInteger(c) && c >= 0 && c < 49).slice(0, 49)] });
  return mark;
}
/** Cut stems and a little dust at your feet. */
const _gwmBits = [];
function _gwmCuttings(x, y) {
  if (typeof gardenWorldAdd !== 'function' || (typeof gardenFun === 'function' && gardenFun() === 'off')) return;
  for (let i = 0; i < 4; i++) {
    let S = _gwmBits.find(q => !q.live);
    if (!S) { if (_gwmBits.length >= 16) break; S = gardenWorldAdd({ svg: '<g pointer-events="none"><path d="M-2.4 0.4L2.4 -0.4" stroke="#8aa64e" stroke-width="1.2" stroke-linecap="round"/><path d="M-1 0.9L1.6 0.5" stroke="#c8c070" stroke-width="0.9" stroke-linecap="round" opacity=".8"/></g>', x: -99, y: -99, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' }, update: _gwmBitStep }); _gwmBits.push(S); }
    const a = (i / 4) * Math.PI * 2 + (x * 7 % 3);
    Object.assign(S, { live: true, t: 0, dur: 0.55 + i * 0.07, x0: x, y0: y + 0.05, x1: x + Math.cos(a) * 0.5, y1: y + 0.05 + Math.sin(a) * 0.25, x, y, lift: 3 });
  }
}
function _gwmBitStep(dt, S) {
  if (!S.live) return;
  S.t += dt; const k = Math.min(1, S.t / S.dur);
  S.x = S.x0 + (S.x1 - S.x0) * k; S.y = S.y0 + (S.y1 - S.y0) * k; S.lift = 3 + Math.sin(k * Math.PI) * 9;
  if (k >= 1) { S.live = false; S.x = -99; S.y = -99; }
}

/* ---------- by itself: first blooms, spreading, the week's wild corner ---------- */
function gardenGrowWildTick(m) {
  const g = _gdG(), W = g.wd, today = m.today, moments = []; let changed = false;
  const week = _gdWeekFrom(today), recs = _gwmRecs(m);
  for (const P of gardenGrowPatches(m)) {
    let rec = W['gw.md.' + P.u]; if (!rec) continue;
    // its first bloom: a moment, a little XP
    if (P.st === 3 && !rec.b) {
      W['gw.md.' + P.u] = rec = Object.assign({}, rec, { b: today }); changed = true;
      const lk = 'gw.' + today + '.bloom.' + P.u; g.led[lk] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_MEADOW.xp.bloom), n: 1 };
      const firstEver = !g.seen['gw.bloomed']; if (firstEver) g.seen['gw.bloomed'] = today;
      if (!P.self) moments.push({ kind: 'grow', icon: 'flower', text: firstEver ? `Your ${_gwmName(P.k)} patch is in bloom. Meadow butterflies come to a patch like this: some come nowhere else.` : `Your ${_gwmName(P.k)} patch is in bloom.` });
    }
    // once a week, a patch in bloom grows a ring wider, where the new ring is still rough grass
    if (P.st === 3 && rec.sp !== week && !P.friend) {
      const R = Number(rec.r) || GROW_MEADOW.r0, rnd = gardenRand('gw-sp|' + week + '|' + P.u);
      let r = R;
      if (rnd() < GROW_MEADOW.spread && R + GROW_MEADOW.grow <= GROW_MEADOW.rMax) {
        const R2 = (R + GROW_MEADOW.grow) / 10; let ok = 0;
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (!gardenGrowWildAt(P.cx + Math.cos(a) * R2, P.cy + Math.sin(a) * R2, m)) ok++; }
        const clear = recs.every(o => o.u === P.u || Math.hypot(o.fx / 10 - P.cx, o.fy / 10 - P.cy) >= R2 + (Number(o.r) || GROW_MEADOW.r0) / 10 - 0.4);
        if (ok >= 3 && clear) r = R + GROW_MEADOW.grow;
      }
      W['gw.md.' + P.u] = Object.assign({}, rec, { sp: week, r }); changed = true;
    }
  }
  // the week's wild corner: far from any path and anything built, in land of your own, a little patch nobody planted
  if (!W['gw.wc.' + week]) {
    W['gw.wc.' + week] = 'none'; changed = true;
    const selfs = recs.filter(r => Array.isArray(r.by) && r.by.includes('vale')).length;
    if (selfs < GROW_MEADOW.selfMax && recs.length < GROW_MEADOW.max) {
      const at = _gwmCornerSpot(m, week, recs);
      if (at) {
        const kinds = (GROW_MEADOW.corner.kinds[m.season] || GROW_MEADOW.corner.kinds.summer).filter(id => gardenPlant(id));
        const u = 'mw' + (gardenHash('gw-wc|' + week + '|' + g.since) % 2176782336).toString(36);
        if (kinds.length && !W['gw.md.' + u]) { W['gw.md.' + u] = { fx: Math.round(at.x * 10), fy: Math.round(at.y * 10), r: GROW_MEADOW.corner.r, k: kinds, by: ['vale'], t: m.now - 8 * _GD_DAY }; W['gw.wc.' + week] = u; }
      }
    }
  }
  // forget old posy days
  for (const k of Object.keys(W)) { const pm = /^gw\.py\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (pm && pm[1] < _gdAddDays(today, -3)) { delete W[k]; changed = true; } }
  if (changed) _gwm.cache.clear();
  return changed ? { moments } : null;
}
/** The far corners of the layout: land a few cells from every path, fixed thing, rock and reservation (worked out once a layout, from its
 *  own cells; the vale is busy, so three cells is far). A week's corner is the first of them, in that week's own seeded order, that is
 *  rough grass in land of yours, clear of the patches. */
const _gwmFar = new Map(); let _gwmFarId = null;
function _gwmFarCells(F) {
  let D = null; try { D = typeof gardenIslandData === 'function' ? gardenIslandData() : null; } catch (e) { D = null; }
  if (_gwmFarId !== D) { _gwmFar.clear(); _gwmFarId = D; }
  if (_gwmFar.has(F)) return _gwmFar.get(F);
  const W = GARDEN_WORLD, bad = new Uint8Array(W.cols * W.rows), out = [];   // (a path or a built thing near: not far; water or a beach near is fine)
  for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols; x++) { let b = null; try { b = gardenIslandBaseCell(x, y); } catch (e) { b = null; } if (!b || b.route || b.staticId || b.solid || b.reservation) bad[y * W.cols + x] = 1; }
  for (let y = F; y < W.rows - F; y++) for (let x = F; x < W.cols - F; x++) {
    let far = true;
    for (let dy = -F; dy <= F && far; dy++) for (let dx = -F; dx <= F && far; dx++) if (bad[(y + dy) * W.cols + x + dx]) far = false;
    if (far) { let c = null; try { c = gardenIslandBaseCell(x, y); } catch (e) { c = null; } if (c && c.land && !c.beach && !c.freshwater && !c.ocean) out.push([x, y]); }   // (its own cell dry land)
  }
  _gwmFar.set(F, out);
  return out;
}
function _gwmCornerSpot(m, week, recs) {
  const g = _gdG(), seed = 'gw-wc|' + week + '|' + (g.since || '');
  for (const F of [GROW_MEADOW.corner.far, GROW_MEADOW.corner.far - 1]) {   // (three cells from it all, else two: the vale is busy)
  const order = _gwmFarCells(F).map(c => [gardenHash(seed + '|' + c[0] + ',' + c[1]), c]).sort((a, b) => a[0] - b[0]);
  for (const [, [x, y]] of order) {
    if (gardenGrowWildAt(x + 0.5, y + 0.5, m)) continue;
    if (recs.some(r => Math.hypot(r.fx / 10 - x - 0.5, r.fy / 10 - y - 0.5) < 5)) continue;
    // a little patch round it, most of it rough grass
    let ok = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!gardenGrowWildAt(x + dx + 0.5, y + dy + 0.5, m)) ok++;
    if (ok >= 3) return { x: x + 0.5, y: y + 0.5 };
  }
  }
  return null;
}
/** (from the grow frame) a wild corner seen for the first time: a line, and a little XP when you get there. */
function gardenGrowCornerFrame(m) {
  if (!m) return;
  // walking into a patch sown with a friend: who sowed it, once a visit to it
  try {
    const P = gardenGrowPatchAt(m, _gw.px, _gw.py), key = P ? (m.visit ? 'v' : 'o') + P.u : '';
    if (P && P.st >= 1 && !_gwm.said.has(key)) {
      _gwm.said.add(key);
      const friends = P.by.filter(b => b && b !== 'vale'), names = [...new Set(friends.map(fk => typeof _gwcFriendWhose === 'function' ? _gwcFriendWhose(fk).replace(/’s$/, '') : 'a friend'))];
      if (!m.visit && friends.length) gardenMessage(`${_gwmName(P.k).charAt(0).toUpperCase() + _gwmName(P.k).slice(1)}: sown by you and ${names.join(' and ')}.`, { ambient: true, source: 'gw-sown', icon: 'flower' });
      else if (m.visit) gardenMessage(`${_gwfFirst(m)}’s wildflowers: ${_gwmName(P.k)}.`, { ambient: true, source: 'gw-sown', icon: 'flower' });
    }
  } catch (e) { /* a line is a nicety */ }
  if (m.visit) return;
  for (const P of gardenGrowPatches(m)) {
    if (!P.self || !P.rec || P.rec.sn === 2) continue;
    const g = _gdG(), key = 'gw.md.' + P.u;
    if (!P.rec.sn && typeof _gwInView === 'function' && _gwInView(P.cx, P.cy, -1.5)) {
      g.wd[key] = Object.assign({}, g.wd[key], { sn: 1 }); _gdSaveQuiet(); _gwm.cache.clear();
      gardenMessage(`${_gwmPlural(P.k[0]).charAt(0).toUpperCase() + _gwmPlural(P.k[0]).slice(1)} have come up over there. Nobody planted them.`, { ambient: true, source: 'gw-corner', icon: 'flower' });
      return;
    }
    if (Math.hypot(P.cx - _gw.px, P.cy - _gw.py) < P.R + 1.2) {
      g.wd[key] = Object.assign({}, g.wd[key], { sn: 2 }); _gwm.cache.clear();
      const lk = 'gw.' + m.today + '.corner.' + P.u; g.led[lk] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_MEADOW.xp.corner), n: 1 };
      _gdSaveQuiet();
      return;
    }
  }
}

/* ---------- meadow butterflies (H22) ---------- */
function _gwmBlooming(m) { try { return gardenGrowPatches(m).filter(P => P.st === 3 && !P.friend); } catch (e) { return []; } }
function gardenGrowBugCtx(ctx, m) { const B = _gwmBlooming(m); ctx.grow = (what) => what === 'meadow' && B.length > 0; }
function gardenGrowBugWeight(b, m) {
  if (!b || !Array.isArray(b.hab) || !(b.hab.includes('lawn') || b.hab.includes('flower'))) return 1;
  if (!['butterfly', 'hopper', 'bee', 'moth'].includes(b.shape)) return 1;
  return _gwmBlooming(m).length ? 1.5 : 1;
}
/** A meadow butterfly (or now and then a lawn one) on a cell of a patch in bloom: the same on every screen of this garden. */
function gardenGrowBugSpot(b, m, rnd) {
  const need = b && b.needs && b.needs.grow === 'meadow';
  if (!need && !(b && Array.isArray(b.hab) && b.hab.includes('lawn'))) return null;
  const B = _gwmBlooming(m); if (!B.length) return null;
  if (!need && rnd() > 0.3) return null;
  const P = B[Math.floor(rnd() * B.length)], c = P.cells[Math.floor(rnd() * P.cells.length)];
  return c ? { x: c.x + 0.25 + rnd() * 0.5, y: c.y + 0.4 + rnd() * 0.4 } : null;
}
/** The snapshot's gw.md: your patches, [id, fx, fy, radius, kinds, stage, mown cells as bits of the one order], the nearest home first. */
function gardenGrowPatchWire(m) {
  try {
    const s = GARDEN_WORLD.start, list = gardenGrowPatches(m).filter(P => !P.friend).sort((a, b) => Math.hypot(a.cx - s.x, a.cy - s.y) - Math.hypot(b.cx - s.x, b.cy - s.y)).slice(0, 24);
    return list.map(P => [P.u, P.rec.fx, P.rec.fy, Math.max(4, Math.min(30, Math.round(P.R * 10))), P.k.slice(0, 3), P.st, P.all.filter(c => c.i < 16 && P.mown.has(c.x + ',' + c.y)).reduce((b, c) => b | (1 << c.i), 0)]);
  } catch (e) { return []; }
}
/** Facts for the ribbons: patches of yours in bloom now, wild corners found. */
function gardenGrowWildFacts(m) {
  const kept = gardenFactsKept('wild'); if (kept) return kept;
  let bloom = 0, corners = 0; try { for (const P of gardenGrowPatches(m)) { if (P.friend) continue; if (P.st === 3 && !P.self) bloom++; if (P.self && P.rec && P.rec.sn === 2) corners++; } } catch (e) { /* none */ }
  return gardenFactsKeep('wild', { gwPatches: bloom, gwCorners: corners });
}
