/* ============================================================
   GROW SOMETHING NEW, honey of the place (FUN-ROADMAP Phase 5, G1). A hive makes honey that tastes of what blooms in its reach:
   clover from the lawn, orchard blossom in spring, lime from lime trees in July, heather off the fells. The bees fly GROW_BEES.reach
   cells; what is in reach is tallied by source (GROW_FORAGE, 94-garden-grow-0rules.js) and named (gardenGrowHoneyOf).
     gardenGrowForage(h, m)          { tally, total, who } for a hive's footprint, cached by the garden's revision and the hive
     gardenGrowHiveInfo(d, m)        (H7) a hive decoration's collect row: the same two-day slot as ever, the honey it makes now
     gardenGrowHiveCollect(uid, m, info)  (H7) a jar of it: 'honey:<id>' (the honey library wd 'gw.hk.<id>', the hive's count wd 'gw.hv.<uid>')
     gardenGrowDecorBubble(d, m, items, ci)  (H21) a hive's bubble: what it is making and from what, and Look in on the bees
     gardenGrowActRows(px, py)       (H18) a hive's rows: Collect the honey, Look in on the bees (a faint ring shows how far they fly)
     gardenGrowItemName / ItemSvg    names and pictures for 'honey:<id>' and 'cut:<plant>-<hue>' (pockets, the market, parcels)
     gardenGrowSellPrice, HoneyHave, HoneyTake   (H6, H31) every honey sells, cooks and crafts as honey
     gardenGrowFolkTalk(row, F, S)   (H26) the beekeeper's word on each new honey you bottled; honey in the gift basket
     GROW_LETTERS                    (H25) the beekeeper's letters: a spare hive, then the pollen brush
   Rule 17: a hive is any decoration whose effect is `hive`, or any built land feature that gives honey; the land, landforms and
   trees in reach are read from the layout's own data (cells, section kinds, landform kinds, a plaza's lime tree), never by name and
   never from what happens to be painted near the camera, so every device (and the assistant's engine) makes the same honey.
   ============================================================ */
const _gwb = { f: new Map(), fRev: '', forms: null, formsId: null };
const GWB_MASS = Object.freeze(['clover', 'lavender', 'thyme', 'rosemary', 'sage', 'chives', 'chamomile', 'water-mint', 'bramble', 'cow-parsley', 'meadow-grass', 'four-leaf-clover', 'heather']);
const GWB_LAND_WORDS = Object.freeze({ meadow: 'the meadow', orchard: 'the orchard', wood: 'the woods', dell: 'the dell', reed: 'the reeds', pondedge: 'the pond', rock: 'the rocks', herb: 'the herb beds', green: 'the green', berry: 'the fruit beds', mountain: 'the fells', 'rock-wall': 'the rocks' });

/* ---------- what is in reach ---------- */
function _gwbFormKinds() {
  let D = null; try { D = typeof gardenIslandData === 'function' ? gardenIslandData() : null; } catch (e) { D = null; }
  if (!D) return new Map();
  if (_gwb.formsId !== D) { _gwb.formsId = D; _gwb.forms = new Map((D.landforms || []).map(l => [l.id, l.kind])); }
  return _gwb.forms;
}
/** The tally of a hive's reach. h: { uid, x, y, w, h }. */
function gardenGrowForage(h, m) {
  const rev = (m.visit ? m.visit.key : String(typeof _gd !== 'undefined' ? _gd.rev : 0)) + '|' + m.season + '|' + m.today;
  if (_gwb.fRev !== rev) { _gwb.fRev = rev; _gwb.f.clear(); }
  const ck = h.uid + '|' + h.x + ',' + h.y; if (_gwb.f.has(ck)) return _gwb.f.get(ck);
  const F = GROW_FORAGE, R = GROW_BEES.reach, season = m.season, tally = {}, who = {};
  const add = (src, w, what) => { const s = gardenGrowSource(src); if (!s || !s.seasons.includes(season) || !(w > 0)) return; tally[src] = (tally[src] || 0) + w; if (what) who[what] = (who[what] || 0) + w; };
  const cx = h.x + (h.w || 1) / 2, cy = h.y + (h.h || 1) / 2, near = (x, y) => Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= R;
  for (const p of m.plants || []) {
    const fp = p.fp || 1; if (!near(p.x + fp / 2, p.y + fp / 2)) continue;
    const def = p.def, plural = GWB_MASS.includes(def.id) ? def.name.toLowerCase() : _gdPluralName(def.name.toLowerCase().replace(/^the /, '').replace(/ tree$/, ''));
    if (def.cat === 'tree') { if (season === 'spring' && p.stage >= 3 && F.blossom.includes(def.id)) add('blossom', F.w.tree, 'blossom on the fruit trees'); continue; }
    if (p.stage < 4) continue;
    const src = F.plants[def.id] || F.cats[def.cat]; if (src) add(src, F.w.plant * fp * fp, plural);
  }
  // the land: every second cell across the reach (its section's kind, its landform, open grass)
  let n = 0; const forms = _gwbFormKinds(), x0 = Math.ceil(cx - R), y0 = Math.ceil(cy - R);
  for (let y = y0; y <= cy + R && n < F.samples; y += 2) for (let x = x0 + ((y - y0) / 2 % 2); x <= cx + R && n < F.samples; x += 2) {
    n++;
    let c = null; try { c = gardenIslandBaseCell(x, y); } catch (e) { c = null; }
    if (!c || !c.land) continue;
    const fk = c.landformId ? forms.get(c.landformId) : '';
    if (fk && F.forms[fk]) { add(F.forms[fk], F.w.form, GWB_LAND_WORDS[fk] || ''); continue; }
    let L = null; try { L = typeof gardenLandCell === 'function' ? gardenLandCell(x, y) : null; } catch (e) { L = null; }
    const lk = L && L.kind, srcs = lk && F.land[lk];
    if (srcs) { for (const s of String(srcs).split('|')) add(s, F.w.land, GWB_LAND_WORDS[lk] || ''); continue; }
    if (!c.beach && !c.route && !c.solid && !c.staticId && !c.reservation && !(L && L.green) && !(m.occ && m.occ.get(x + ',' + y))) add(F.grass, F.w.grass, 'clover in the grass');
  }
  // trees the layout itself names (a plaza's lime tree: its data, not its picture), so every device makes the same honey
  try { const D = typeof gardenIslandData === 'function' ? gardenIslandData() : null; for (const pz of (D && D.presentation && D.presentation.plazas) || []) if (pz && pz.lime && Number.isFinite(pz.lime.x) && near(pz.lime.x, pz.lime.y)) add(F.species.lime || 'lime', F.w.species, 'the lime tree on the green'); } catch (e) { /* a layout with no green */ }
  const total = Object.values(tally).reduce((a, b) => a + b, 0);
  const out = { tally, total, who, honey: gardenGrowHoneyOf(tally) };
  _gwb.f.set(ck, out);
  return out;
}
/** 'clover in the grass and daisies': the two biggest reasons, in words. */
function _gwbWhy(F) {
  const all = Object.entries(F.who).sort((a, b) => b[1] - a[1]).map(r => r[0]).filter(Boolean), out = [], first = (w) => String(w).replace(/^the /, '').split(' ')[0];
  for (const w of all) { if (out.some(o => first(o) === first(w))) continue; out.push(w); if (out.length === 2) break; }   // (never "clover and clover in the grass")
  return out.join(' and ');
}

/* ---------- a hive's row: what it makes, when the next jar is ---------- */
function _gwbSlot(today) { return Math.floor(Date.parse(today + 'T12:00:00Z') / (2 * _GD_DAY)); }   // clock-ok: a two-day slot from the ISO day
function _gwbNextWords(today) { const d = Math.floor(Date.parse(today + 'T12:00:00Z') / _GD_DAY); return d % 2 ? 'Next jar tomorrow' : 'Next jar the day after tomorrow'; }   // clock-ok: whole days since 1970
/** A friend's hive on a visit: the honey their snapshot says it makes (gw.hv), by its cell. */
function _gwbFriendHive(m, d) { const s = m.visit && m.visit.snap, rows = s && s.gw && Array.isArray(s.gw.hv) ? s.gw.hv : []; const r = rows.find(q => q[0] === d.x && q[1] === d.y); return r ? { honey: r[2], jars: r[3] } : null; }
function gardenGrowHiveInfo(d, m) {
  if (!d || !d.def) return null;
  const h = { uid: d.uid, x: d.x, y: d.y, w: d.def.w || 1, h: d.def.h || 1, at: Number(d.at) || 0 };
  if (m.visit) {
    const fh = _gwbFriendHive(m, d), honey = fh ? fh.honey : gardenGrowForage(h, m).honey, H = gardenGrowHoney(honey) || gardenGrowHoney('garden');
    const live = !!m.visit.live && !!(m.visit.snap && m.visit.snap.gw);
    return { kind: 'hive', key: '', visit: true, ready: live, honey: H.id, label: live ? `Take a jar of ${H.name.toLowerCase()}` : `Making ${H.name.toLowerCase()}`, soon: live ? '' : `Making ${H.name.toLowerCase()}. Come when ${m.visit.name ? String(m.visit.name).split(/\s+/)[0] : 'they'} are here to share a jar.` };
  }
  const g = _gdG(), key = 'hy.' + _gwbSlot(m.today) + '.' + d.uid, got = !!g.led[key], bees = gardenGrowHiveReady(h, m.now);
  const F = gardenGrowForage(h, m), H = gardenGrowHoney(F.honey) || gardenGrowHoney('garden'), enough = F.total >= GROW_HONEY.min || m.blooms >= 3;
  const ready = !got && bees && enough;
  const soon = got ? _gwbNextWords(m.today) : !bees ? 'The bees are settling in: honey from tomorrow' : m.season === 'winter' ? 'The bees are resting for the winter' : 'The bees want flowers in bloom close by';
  return { kind: 'hive', key, ready, honey: H.id, forage: F, label: `Collect the ${H.name.toLowerCase()}`, soon };
}
function gardenGrowHiveCollect(uid, m, info) {
  const g = _gdG(), today = m.today, honey = info.honey && info.honey !== 'garden' ? info.honey : 'garden', H = gardenGrowHoney(honey) || gardenGrowHoney('garden');
  const item = honey === 'garden' ? 'honey' : 'honey:' + honey, hk = 'gw.hk.' + honey, hv = 'gw.hv.' + uid, xk = 'gw.' + today + '.hk.' + honey;
  const first = !g.wd[hk] && honey !== 'garden';
  const mark = _gdMark([['led', info.key], ['wd', hk], ['wd', hv], ['led', xk]]);
  g.led[info.key] = { d: today, k: 'hy', i: { [item]: 1 }, x: GROW_ECON.honey, n: 1 };
  const pk = g.wd[hk] && typeof g.wd[hk] === 'object' ? g.wd[hk] : null, pv = g.wd[hv] && typeof g.wd[hv] === 'object' ? g.wd[hv] : null;
  g.wd[hk] = { d: (pk && pk.d) || today, n: (pk ? Number(pk.n) || 0 : 0) + 1 };
  g.wd[hv] = { n: (pv ? Number(pv.n) || 0 : 0) + 1, k: honey };
  if (first) g.led[xk] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_ECON.newHoney), n: 1 };
  { const dc = gardenDecorById(m, uid); _gdEmit('collect', { kind: 'hive', what: 'hive', x: dc ? dc.x : null, y: dc ? dc.y : null }); if (dc) { gardenGrowDo('honey', 1300, { x: dc.x, y: dc.y }); gardenGoodsShare({ [item]: 1 }, dc.x, dc.y); } }
  try { if (typeof _gwHeldUp === 'function') _gwHeldUp(_gwbJarFrag(H), 1700); } catch (e) { /* only a flourish */ }
  if (first) _gdMoment({ kind: 'grow', icon: 'droplet', text: `New for your honey shelf: ${H.name.toLowerCase()}. ${H.taste.charAt(0).toUpperCase() + H.taste.slice(1)}.` });
  return _gdDone(`A jar of ${H.name.toLowerCase()}`, 'collecting', mark, { icon: 'droplet' });
}
/** Built land features that give honey (old straw skeps): the jar tastes of their reach too. (lands-1core hook) */
function gardenGrowFeatureHoney(f, body, bits, m) {
  if (!f || !body || !body.i || !body.i.honey || m.visit) return;
  const at = (typeof gardenFeatureWire === 'function' ? gardenFeatureWire() : []).find(r => r[0] === f.id); if (!at) return;
  const F = gardenGrowForage({ uid: 'lf.' + f.id, x: at[1], y: at[2], w: f.w || 1, h: f.h || 1 }, m), H = gardenGrowHoney(F.honey);
  if (!H || H.id === 'garden') return;
  const n = body.i.honey; delete body.i.honey; body.i['honey:' + H.id] = n;
  const g = _gdG(), hk = 'gw.hk.' + H.id, pk = g.wd[hk] && typeof g.wd[hk] === 'object' ? g.wd[hk] : null;
  g.wd[hk] = { d: (pk && pk.d) || m.today, n: (pk ? Number(pk.n) || 0 : 0) + n };
  const i = bits.indexOf('a jar of honey'); if (i >= 0) bits[i] = 'a jar of ' + H.name.toLowerCase();
}

/* ---------- the hive's bubble and its rows ---------- */
function gardenGrowDecorBubble(d, m, items, ci) { try { return _gwbDecorBubble(d, m, items, ci); } catch (e) { console.error('[garden grow] hive bubble', e); return null; } }
function _gwbDecorBubble(d, m, items, ci) {
  if (d && typeof gardenGrowLarderBubble === 'function' && !(d.def.effect && d.def.effect.kind === 'hive')) { const lb = gardenGrowLarderBubble(d, m, items); if (lb) return lb; }   // (G3) a shelf, a cask, a rack (94-garden-grow-6larder.js)
  if (d && typeof gardenGrowPicnicOf === 'function' && gardenGrowPicnicOf(d.def) && (!m.visit || m.visit.live)) { items.unshift({ ic: 'utensils', label: m.visit ? 'Lay a dish beside theirs' : 'Lay out a picnic', cls: 'is-go', run: () => gardenGrowPicnicOpen(d) }); return null; }   // (G3) a picnic place
  if (!d || !d.def.effect || d.def.effect.kind !== 'hive') return null;
  const info = ci && ci.kind === 'hive' ? ci : gardenGrowHiveInfo(d, m); if (!info) return null;
  const H = gardenGrowHoney(info.honey) || gardenGrowHoney('garden');
  items.push({ ic: 'eye', label: 'Look in on the bees: see how far they fly', run: () => gardenGrowLookIn(d) });
  if (m.visit) { const fh = _gwbFriendHive(m, d); return { hint: `${H.name}: ${H.taste}.${fh && fh.jars ? ` ${fh.jars} jar${fh.jars === 1 ? '' : 's'} so far.` : ''}` }; }
  const why = info.forage ? _gwbWhy(info.forage) : '';
  const bits = [H.id === 'garden' ? (why ? `Making garden honey: ${why} in reach.` : 'Making garden honey: a bit of whatever is out.') : `Making ${H.name.toLowerCase()}: ${why || 'what blooms close by'} in reach.`];
  if (!info.ready) bits.push(info.soon + '.'); else bits.push('A jar is ready.');
  if (_gwcFocusMin(_gdAddDays(m.today, -1)) >= GROW_CROSS.focusMin) bits.push('The bees were busy yesterday.');
  const pv = _gdG().wd['gw.hv.' + d.uid]; if (pv && pv.n) bits.push(`${pv.n} jar${pv.n === 1 ? '' : 's'} from this hive so far.`);
  return { hint: bits.join(' ') };
}
/** Look in on the bees: you reach in and lift the lid (the pick pose), a low hum, the hive's bubble, and the reach ring for a few seconds. */
function gardenGrowLookIn(d) {
  gardenGrowDo('hive', 1300, { x: d.x, y: d.y });
  try { if (typeof wdSound === 'function') wdSound([[110, 0.9, 'sine', 0.03], [165, 0.7, 'triangle', 0.015, 0.1]]); } catch (e) { /* no sound */ }
  if (typeof gardenGrowReachRing === 'function') gardenGrowReachRing(d.x + (d.def.w || 1) / 2, d.y + (d.def.h || 1) / 2);
  return true;
}
/** Hives near you: collect, or look in. */
function gardenGrowActRows(px, py) {
  let out = [];
  if (typeof gardenFarmRows === 'function') { try { const f = gardenFarmRows(px, py); if (f.length && gardenFarmTool() !== 'hands') return f; out = f; } catch (e) { console.error('[garden farm] rows', e); } }   // (4.0) the hoe, the seeds, the can and the shears in your hand
  if (typeof gardenCrossRows === 'function') { try { const pick = out.some(r => /^farm:Pick/.test(r.key)); out = out.concat(gardenCrossRows(px, py).filter(r => r.brush || !pick)); } catch (e) { console.error('[garden cross] rows', e); } }   // (4.0) the pollen brush
  if (typeof gardenBugRows === 'function') { try { out = out.concat(gardenBugRows(px, py)); } catch (e) { console.error('[garden bugs] rows', e); } }   // (4.0) a stone to look under
  if (typeof gardenDigRows === 'function' && !/^(till|seeds|can|shears)$/.test(typeof gardenFarmTool === 'function' ? gardenFarmTool() : '')) {   /* (a molehill in the bed: with the can in your hand a click never digs) */ try { out = out.concat(gardenDigRows()); } catch (e) { console.error('[garden dig] rows', e); } }   // (4.0) somewhere to dig
  if (typeof gardenBeastRows === 'function') { try { const b = gardenBeastRows(px, py); if (b.length && b[0].key === 'beast:milk') return b; out = out.concat(b); } catch (e) { console.error('[garden beasts] rows', e); } }   // (4.0) hens, goats and cows
  if (typeof gardenWorkRows === 'function') { try { const G = gardenWorkRows(px, py); if (G.length && out.length && gardenFarmTool() !== 'hands' || out.some(r => /^dig/.test(r.src || r.key))) for (const r of G) r.pri = -2; /* (she waits while you work: what is in front of your tool comes first) */ out = out.concat(G); } catch (e) { console.error('[garden work] rows', e); } }   // (4.0) the goose with a parcel
  if (typeof gardenStallRows === 'function') { try { out = out.concat(gardenStallRows(px, py)); } catch (e) { console.error('[garden stall] rows', e); } }   // (4.0) your farm stall
  if (typeof gcoRows === 'function') { try { out = out.concat(gcoRows(px, py)); } catch (e) { console.error('[garden goods] rows', e); } }   // (4.0) baskets
  const farm = out; try { out = farm.concat(_gwbActRows(px, py)); } catch (e) { console.error('[garden grow] rows', e); out = []; }
  // (G2) a posy from a patch in bloom, the seed swap box, a peep into a nest box (94-garden-grow-3meadow.js, -4swap.js, -5homes.js)
  for (const f of [typeof _gwmActRows === 'function' ? _gwmActRows : null, typeof _gwsActRows === 'function' ? _gwsActRows : null, typeof _gwhActRows === 'function' ? _gwhActRows : null,
    typeof _gwlActRows === 'function' ? _gwlActRows : null, typeof _gwpActRows === 'function' ? _gwpActRows : null, typeof _gwtActRows === 'function' ? _gwtActRows : null]) {   /* (G3) a larder shelf, a cask, a rack, a picnic, a name plate */ if (!f) continue; try { out = out.concat(f(px, py) || []); } catch (e) { if (!gardenGrowActRows.said) { gardenGrowActRows.said = 1; console.error('[garden grow] rows', e); } } }
  return out;
}
function _gwbActRows(px, py) {
  if (typeof _gw === 'undefined' || !_gw.on) return [];
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  const out = [];
  for (const d of m.decor || []) {
    if (!d.def.effect || d.def.effect.kind !== 'hive') continue;
    const x = d.x + (d.def.w || 1) / 2, y = d.y + (d.def.h || 1);
    if (Math.hypot(x - px, (y - py) * 1.3) > 1.6) continue;
    const info = gardenGrowHiveInfo(d, m);
    if (info && info.ready) out.push({ key: 'gw:hive:' + d.uid, src: 'gw:hive:' + d.uid, act: 'gw', words: info.label, x, y, pri: 1.2, run: () => { const r = gardenCollect(d.uid); if (r && !r.ok && r.msg) gardenToast(r.msg, { icon: 'droplet' }); return true; } });
    out.push({ key: 'gw:look:' + d.uid, src: 'gw:look:' + d.uid, act: 'gw', words: 'Look in on the bees', x, y, pri: info && info.ready ? 0.6 : 0.9, run: () => { gardenGrowLookIn(d); try { gardenDecorBubble(d, m); } catch (e) { /* the bubble is a nicety */ } return true; } });
  }
  return out;
}

/* ---------- honey and cuttings as things: names, pictures, prices ---------- */
function gardenGrowItemName(item) {
  const s = String(item || '');
  const hid = gardenGrowHoneyItem(s); if (hid && s !== 'honey') { const H = gardenGrowHoney(hid); return H ? 'Jar of ' + H.name.toLowerCase() : 'Jar of honey'; }
  if (s.startsWith('cut:')) { const c = gardenGrowCutParse(s.slice(4)); return c ? gardenGrowName(c.def, c.h) + ' cutting' : 'A cutting'; }
  if (typeof gardenDigItemName === 'function') { const n = gardenDigItemName(s); if (n) return n; }   // (4.0) a piece of something old (94-garden-grow-f5dig.js)
  if (typeof gardenBeastItemName === 'function') { const n = gardenBeastItemName(s); if (n) return n; }   // (4.0) milk and cheese (94-garden-grow-f7beasts.js)
  if (s.startsWith('myst:')) return 'Mystery seed packet';   // (G2, the swap box: no name on it until it flowers)
  if (typeof gardenGrowLarderItemName === 'function') { const n = gardenGrowLarderItemName(s); if (n) return n; }   // (G3) a jar, dried herbs, a tea
  if (typeof gardenGrowSapItemName === 'function') { const n = gardenGrowSapItemName(s); if (n) return n; }   // (G3) a sapling for the long job
  return '';
}
function gardenGrowItemSvg(item, px) {
  const s = String(item || '');
  const hid = gardenGrowHoneyItem(s); if (hid && s !== 'honey') return gardenGrowJarSvg(hid, px);
  if (/^re?[pl]:/.test(s) && typeof gardenDigSvg === 'function') { const v = gardenDigSvg(s, px); if (v) return v; }   // (4.0)
  if (/^(milk|cheese):/.test(s) && typeof gardenBeastItemSvg === 'function') { const v = gardenBeastItemSvg(s, px); if (v) return v; }   // (4.0)
  if (s.startsWith('cut:')) return gardenGrowCutSvg(s, px);
  if (s.startsWith('myst:') && typeof _gwsMystSvg === 'function') return _gwsMystSvg(px);
  if (typeof gardenGrowLarderItemSvg === 'function') { const v = gardenGrowLarderItemSvg(s, px); if (v) return v; }   // (G3)
  if (typeof gardenGrowSapItemSvg === 'function') { const v = gardenGrowSapItemSvg(s, px); if (v) return v; }
  return '';
}
/** A jar of honey as art (64-unit box, its foot at 0): a glass jar, the honey's own colour lit from the upper left, a gingham cap, a label. */
function _gwbJarFrag(H, grey) {
  const c = grey ? '#cfc6b2' : H.col, deep = grey ? '#b4aa94' : _gwbShade(c, -0.28), lite = grey ? '#e0d8c6' : _gwbShade(c, 0.3), cap = grey ? '#bdb4a2' : '#c8403a', cap2 = grey ? '#d8d0c0' : '#f4ece0';
  const band = grey ? '#a89e88' : _gwbShade(c, -0.42);
  return `<ellipse cx="0" cy="-1" rx="15" ry="3" fill="#3a2a18" opacity=".2"/>`
    + `<path d="M-12 -32Q-15 -30 -15 -24V-7Q-15 -2 -10 -2H10Q15 -2 15 -7V-24Q15 -30 12 -32Z" fill="${c}"/>`
    + `<path d="M4 -32H12Q15 -30 15 -24V-7Q15 -2 10 -2H5Q9 -5 9 -10V-26Q9 -31 4 -32Z" fill="${deep}" opacity=".75"/>`
    + `<path d="M-12 -31Q-14 -29 -14 -24V-10Q-12 -22 -8 -30Z" fill="${lite}" opacity=".8"/>`
    + `<rect x="-11" y="-21" width="22" height="11" rx="1.6" fill="#f6efdc"/><rect x="-11" y="-21" width="22" height="2.4" fill="${band}" opacity=".85"/><path d="M-6 -14.5h12M-4 -12h8" stroke="${band}" stroke-width="1.1" opacity=".7"/>`
    + `<path d="M-14 -33Q-16 -38 -10 -40H10Q16 -38 14 -33Q0 -30 -14 -33Z" fill="${cap}"/><path d="M-10 -40h4v7h-4zM-2 -40h4v7h-4zM6 -40h4v7h-4z" fill="${cap2}" opacity=".55"/>`
    + `<path d="M-13 -33.5Q0 -31 13 -33.5" stroke="#8a5a34" stroke-width="1.3" fill="none"/><ellipse cx="-9" cy="-26" rx="1.6" ry="4" fill="#ffffff" opacity=".4"/>`;
}
function _gwbShade(hex, f) { const n = parseInt(String(hex).slice(1), 16) || 0, t = f < 0 ? 0 : 255, p = Math.abs(f); const ch = (v) => Math.round((t - v) * p + v); return '#' + ((1 << 24) + (ch(n >> 16) << 16) + (ch((n >> 8) & 255) << 8) + ch(n & 255)).toString(16).slice(1); }
function gardenGrowJarSvg(id, px, grey) {
  const H = gardenGrowHoney(id) || (gardenGrowSource(id) ? gardenGrowHoney(id) : null) || gardenGrowHoney('garden');
  return `<svg class="gd-ico gw-jar-ico" viewBox="-20 -44 40 46" width="${px || 40}" height="${px || 40}" aria-hidden="true" focusable="false">${_gwbJarFrag(H, grey)}</svg>`;
}
function gardenGrowSellPrice(item, m, boost) { if (typeof gardenBeastItemPrice === 'function') { const b = gardenBeastItemPrice(item); if (b) return Math.round(b * (boost || 1)); } const hid = gardenGrowHoneyItem(item); if (!hid && typeof gardenGrowLarderSellPrice === 'function') return gardenGrowLarderSellPrice(item, m, boost); return hid && String(item) !== 'honey' ? Math.round(GROW_ECON.sell * (boost || 1)) : 0; }   // (G3: a jar, at what went in and a tenth)
/** Every honey counts as honey at the crafting bench: how many jars of any kind. */
function gardenGrowHoneyHave(items) { let n = 0; for (const [k, v] of Object.entries(items || gardenWallet().items)) if (gardenGrowHoneyItem(k)) n += Math.max(0, Math.floor(Number(v) || 0)); return n; }
/** Take n jars: plain honey first, then the kinds you have most of. */
function gardenGrowHoneyTake(n, items, out) {
  items = items || gardenWallet().items;
  const rows = Object.entries(items).filter(([k, v]) => gardenGrowHoneyItem(k) && v >= 1).sort((a, b) => (a[0] === 'honey' ? -1 : b[0] === 'honey' ? 1 : b[1] - a[1]));
  let left = n;
  for (const [k, v] of rows) { if (left <= 0) break; const t = Math.min(Math.floor(v), left); out[k] = (out[k] || 0) - t; left -= t; }
  if (left > 0) out.honey = (out.honey || 0) - left;   // (more than you have: the check before this said no)
}
/** A thing for the villagers' gift basket (honey, any kind): { name, art }, or null. */
function gardenGrowGiftArt(item) {
  const hid = gardenGrowHoneyItem(item); if (!hid) return typeof gardenGrowLarderGiftArt === 'function' ? gardenGrowLarderGiftArt(item) : null;   // (G3) a jar of jam, chutney, pickles, cordial
  const H = gardenGrowHoney(hid) || gardenGrowHoney('garden');
  return { name: 'Jar of ' + H.name.toLowerCase(), art: gardenGrowJarSvg(hid, 28) };
}
// what goes in pockets (build2): every honey with the food, cuttings with the seeds
if (typeof gardenB2PocketAdd === 'function') {
  gardenB2PocketAdd({ c: 'gw-honey', re: /^honey:[a-z-]{3,25}$/, tab: 'food', stack: 30 });
  gardenB2PocketAdd({ c: 'gw-cut', re: /^cut:[a-z0-9-]{3,64}$/, tab: 'seeds', stack: 10 });
  gardenB2PocketAdd({ c: 'gw-myst', re: /^myst:[a-z0-9-]{3,64}$/, tab: 'seeds', stack: 10 });   // (G2) a mystery packet from the swap box
}

/* ---------- the beekeeper ---------- */
/** Her word on each kind you have bottled since you last spoke (two at a time). */
function gardenGrowFolkTalk(row, F, S) {
  const warm = row && typeof gardenGrowTeaTalk === 'function' && gardenGrowTeaTalk(row) ? { lines: ['You smell of sage. Good for the chest, sage. Come and sit a minute.'] } : null;   // (G3) sage tea: this talk warms them a little more, once
  if (!row || row.id !== GROW_HONEY.talker) return warm;
  const W = _gdG().wd, told = Array.isArray(W['gw.qt']) ? W['gw.qt'] : [];
  const kinds = Object.keys(W).map(k => /^gw\.hk\.([a-z-]{3,25})$/.exec(k)).filter(Boolean).map(mm => mm[1]).filter(id => id !== 'garden' && !told.includes(id) && gardenGrowHoney(id)).slice(0, 2);
  if (!kinds.length) return null;
  W['gw.qt'] = told.concat(kinds).slice(-80);
  return { lines: kinds.map(id => gardenGrowHoney(id).line) };
}
function _gwbNoHive() {
  try {
    const m = gardenModel(); if (m.level.level < 6) return false;
    if (m.decor.some(d => d.def.effect && d.def.effect.kind === 'hive')) return false;
    if (gardenHas('decor:beehive') > 0 || gardenHas('decor:bee-skep') > 0) return false;
    return !gardenGrowHivesOwn(m).length;
  } catch (e) { return false; }
}
function _gwbHasColour() { try { return Object.keys(_gdG().disc).some(k => k.startsWith('hx.')); } catch (e) { return false; } }
const GROW_LETTERS = Object.freeze([
  { id: 'gw-hive', from: 'Quince', if: () => _gwbNoHive(), grow: 'hive', text: ['I have a spare hive. Bees need someone. You will do.', 'Put it where things flower and leave the bees to it. Whatever they visit, the honey tastes of. Clover tastes of clover. Lime trees in July taste of July.', 'I have left it by your gate. It is not heavy. Bees are mostly air and opinions.'], sign: 'Quince' },
  { id: 'gw-shelf', from: 'Mother Thistle', if: () => typeof gardenGrowCookedOnce === 'function' && gardenGrowCookedOnce(), grow: 'shelf', text: ['Dear,', 'I hear you have been cooking. Good. A kitchen that cooks wants a larder, and a larder wants a shelf, so here is one I was not using.', 'Put it against a wall or a fence: jars like something at their back, same as anybody. Jam sets overnight under a cloth. Do not peek. Well. Peek a little.'], sign: 'Mother Thistle' },   // (G3, the larder)
  { id: 'gw-brush', from: 'Quince', if: () => _gwbHasColour(), after: 'post', days: 0, text: ['So the bees have been mixing your flowers. They do that, if you let two of a kind stand together.', 'Here is a trick my mother used: an old shaving brush. Dab one flower, brush it on another of its kind, and those two cross that very night, near or far, summer or winter. It is in your pockets now.', 'Do not tell the bees. They like to think it was their idea.'], sign: 'Q.' },
]);
function gardenGrowLetterGift(r) { return r && r.grow === 'hive' ? 'decor:beehive' : r && r.grow === 'shelf' ? 'decor:larder-shelf' : r && r.grow === 'sap' && /^[a-z0-9]{1,12}$/.test(String(r.sap || '')) ? 'sap:' + r.sap : ''; }   // (G3: Thistle's shelf, Tam's sapling)
function gardenGrowItemWords(item) { if (item === 'decor:beehive') return 'a spare beehive (Quince left it by your gate)'; if (item === 'decor:larder-shelf') return 'a larder shelf (it is in your bag: put it against a wall)'; if (/^sap:/.test(String(item))) return 'a sapling in a little pot (plant it where trees grow)'; const n = gardenGrowItemName(item); return n ? n.toLowerCase() : ''; }
