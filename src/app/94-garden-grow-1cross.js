/* ============================================================
   GROW SOMETHING NEW, colours (FUN-ROADMAP Phase 5, G1 "Bees and colours"). Two flowers of one kind side by side, both in bloom
   and watered, may give a new bud overnight in a mix of their colours, now and then a surprise. Cuttings keep a colour; the pollen
   brush crosses two on purpose. The rules and tables: 94-garden-grow-0rules.js.

     gardenGrowHue(it, pl)            (hook H1) a model plant that the bees bred: it.hue (its colour), it.bred (its hue id)
     gardenGrowVisitPlants(plants, s) (H12) a friend's plants on a visit take the colours in their snapshot's gw.h
     gardenGrowSnapHues(plants, snap) (H8) the same for any snapshot drawn as a scene
     gardenGrowTick(m)                (H4) once a day after five in the morning: the night just gone is rolled once (wd 'gw.nt'),
                                      buds are set out, and a bred flower that has opened is found for good (disc 'hx.<plant>.<hue>')
     gardenGrowCutItem(pl, rnd, m)    (H2) a trim of a bred plant: its cutting ('cut:<plant>-<hue>'), the first time always
     gardenGrowPlantCut(item, x, y)   plant a cutting (Undo, as planting a seed)
     gardenGrowPlantBubble(p, m, items) (H21) a flower's bubble: its own name and a line about its neighbours, the brush
     gardenGrowSpotItems(cell, m)     (H21) cuttings in your bag that would grow on this spot
   Nothing here is stored but plant fields (xh hue, xd day bred, xf two vales, xk the friend's key, xl last night it gave a bud,
   xc its first cutting taken), wd 'gw.nt', 'gw.br.<day>' (brushed pairs), disc 'hx.<plant>.<hue>' and ledger lines 'gw.<day>.*'.
   What happens by itself is worked out, seeded by the day and the plants' uids, so two devices make the same bud.
   ============================================================ */
const _gwc = { dab: null, lastFound: '' };
/* plain words for a flower's own colour (its variant's nearest hue), so a bubble says "a red tulip beside a white one" */
const GWC_WORDS = Object.freeze({ scarlet: 'red', flame: 'orange', coral: 'coral', amber: 'orange', apricot: 'apricot', gold: 'yellow', butter: 'yellow', peach: 'peach', crimson: 'crimson', raspberry: 'raspberry', rose: 'pink', candy: 'pink', blush: 'pale pink', violet: 'purple', mauve: 'mauve', lilac: 'lilac', plum: 'plum', cornflower: 'blue', periwinkle: 'periwinkle', sky: 'sky blue', snow: 'white', cream: 'cream', mist: 'pale blue' });

/* ---------- hues on plants ---------- */
function gardenGrowHue(it, pl) {
  if (pl.sap && typeof gardenGrowSapItem === 'function') gardenGrowSapItem(it, pl, _gdToday());   // (G3) a sapling for a long job: its name, its blossom morning (94-garden-grow-8sapling.js)
  if (pl.mq === 1) it.mq = 1;   // (G2) a mystery seedling from the swap box: nameless until it flowers (94-garden-grow-4swap.js)
  const h = gardenGrowHueDef(pl.xh); if (!h || !gardenGrowCrossable(it.def)) return;
  it.hue = h.c; it.bred = h.id; if (pl.xf) it.xf = 1;
}
function _gwcHueRows(s) { const rows = s && s.gw && Array.isArray(s.gw.h) ? s.gw.h : null; return rows && rows.length ? new Map(rows.map(r => [r[0] + ',' + r[1], r[2]])) : null; }
function gardenGrowVisitPlants(plants, s) {
  if (typeof gardenGrowSapVisitPlants === 'function') gardenGrowSapVisitPlants(plants, s);   // (G3) the names they gave their trees
  const by = _gwcHueRows(s); if (!by) return;
  for (const p of plants) { const d = gardenGrowHueDef(by.get(p.x + ',' + p.y)); if (d && gardenGrowCrossable(p.def)) { p.hue = d.c; p.bred = d.id; } }
}
function gardenGrowSnapHues(plants, snap) {
  const by = _gwcHueRows(snap); if (!by) return;
  for (const p of plants) { const d = gardenGrowHueDef(by.get(p.x + ',' + p.y)); if (d && gardenGrowCrossable(gardenPlant(p.id))) p.hue = d.c; }
}
/** A plant's name as the player sees it: 'Blush tulip' for a bred one. */
function gardenGrowPlantName(p) { return p && p.bred ? gardenGrowName(p.def, p.bred) : p && p.def ? p.def.name : ''; }
/** 'a red tulip', 'a blush tulip': a flower by its colour, in a sentence. */
function _gwcSaid(p) {
  const n = String(p.def.name).toLowerCase().replace(/^the /, '');
  const w = p.bred ? gardenGrowHueDef(p.bred).name.toLowerCase() : GWC_WORDS[gardenGrowHueOf(p.def, p.variant, '')] || '';
  return _gdA((w ? w + ' ' : '') + n);
}
function _gwcHueOfPlant(p) { return p.bred || gardenGrowHueOf(p.def, p.variant, ''); }

/* ---------- XP: at most GROW_ECON.xpDay a day from growing things ---------- */
function _gwcXp(g, day, want) {
  let used = 0; const pre = 'gw.' + day + '.';
  for (const k in g.led) if (k.startsWith(pre)) used += Number(g.led[k] && g.led[k].x) || 0;
  return Math.max(0, Math.min(want, GROW_ECON.xpDay - used));
}

/* ---------- the night ---------- */
/** Hives with bees in your own garden now: decorations of the effect `hive` put down a day ago or more, and built land features that give honey. */
function gardenGrowHivesOwn(m) {
  const out = [];
  for (const d of m.decor || []) if (d.def.effect && d.def.effect.kind === 'hive') out.push({ uid: d.uid, x: d.x, y: d.y, w: d.def.w || 1, h: d.def.h || 1, id: d.def.id, at: Number(d.at) || 0, kind: 'decor' });
  try {
    if (typeof gardenFeatureWire === 'function' && typeof gardenLandFeature === 'function' && !m.visit) for (const [id, x, y] of gardenFeatureWire()) { const f = gardenLandFeature(id); if (f && f.give && f.give.i && f.give.i.honey) out.push({ uid: 'lf.' + id, x, y, w: f.w || 1, h: f.h || 1, id, at: 0, kind: 'feature' }); }
  } catch (e) { /* no land features in this world */ }
  return out;
}
/** Does a hive have bees yet? (put down a day ago: the bees need a day to settle; an old one, a built one, always) */
function gardenGrowHiveReady(h, now) { return !h.at || h.uid.length <= 4 || now - h.at >= GROW_BEES.readyH * _GD_H; }
function _gwcInReach(h, x, y) { const cx = h.x + (h.w || 1) / 2, cy = h.y + (h.h || 1) / 2; return Math.max(Math.abs(cx - (x + 0.5)), Math.abs(cy - (y + 0.5))) <= GROW_BEES.reach; }
/** Focus minutes on a day (the game's own focus sessions): a small lift for the night after. */
function _gwcFocusMin(day) {
  try { const st = typeof gameStats === 'function' ? gameStats() : null, list = (st && st.focus && st.focus.list) || []; let ms = 0; for (const s of list) if (s && s.d === day) ms += Number(s.ms) || 0; return ms / 60000; } catch (e) { return 0; }
}
/** Plants a friend watered yesterday or today (a saved-copy watering, or one live in your garden): they count double tonight. */
function _gwcFriendWatered(g, days) {
  const out = new Set();
  for (const e of Object.values(g.led)) if (e && e.k === 'fw' && e.u && days.has(e.d)) out.add(e.u);
  for (const e of Object.values(g.gl || {})) if (e && e.t === 'water' && e.u && days.has(e.d) && !e.undone) out.add(e.u);
  return out;
}
/** Where a bud from these parents goes: a free cell next to both (next to `b` only, for a brushed or a pollen pair), chosen by hash. */
function _gwcBudCell(m, def, a, b, near, taken, seed) {
  const cand = [];
  const around = (p) => { const s = new Set(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) s.add((p.x + dx) + ',' + (p.y + dy)); return s; };
  const nb = around(b), na = near && a ? around(a) : null;
  for (const k of nb) if (!na || na.has(k)) cand.push(k);
  cand.sort((p, q) => gardenHash(seed + p) - gardenHash(seed + q));
  for (const k of cand) {
    if (taken.has(k)) continue;
    const [x, y] = k.split(',').map(Number);
    if (!_gdPlaceOk(m, def, x, y, 'plant')) return { x, y };
  }
  return null;
}
/** Roll the night just gone, once. -> { buds: [{uid, def, hue, near, a, b}], cuts: [{item, def, hue}] } or null (rolled already, too early). */
function _gwcNight(m) {
  const g = _gdG(), W = g.wd, today = m.today;
  if (W['gw.nt'] === today) return null;
  let hour = 12; try { hour = Clock.parts(m.now).h; } catch (e) { hour = new Date(m.now).getHours(); }   // clock-ok: Node has no Clock
  if (hour < GROW_CROSS.afterHour) return null;
  W['gw.nt'] = today;
  const yday = _gdAddDays(today, -1), days = new Set([yday, today]), C = GROW_CROSS;
  const own = m.plants.filter(p => !p.pend && gardenGrowCrossable(p.def));
  const byCell = new Map(); for (const p of own) byCell.set(p.x + ',' + p.y, p);
  const byUid = new Map(own.map(p => [p.uid, p]));
  const fresh = (p) => p.stage >= 4 && p.inSeason && m.now - (Number(p.lastWater) || 0) <= C.waterH * _GD_H;
  const rested = (p) => { const l = (g.plants[p.uid] || {}).xl; return !l || l < _gdAddDays(today, -C.restDays); };
  const hives = gardenGrowHivesOwn(m).filter(h => gardenGrowHiveReady(h, m.now)), beeSeason = GROW_BEES.seasons.includes(m.season);
  const hiveK = (p) => !hives.length ? C.noHive : beeSeason && hives.some(h => _gwcInReach(h, p.x, p.y)) ? C.hive : 1;
  const focusK = _gwcFocusMin(yday) >= C.focusMin ? C.focus : 1, friends = _gwcFriendWatered(g, days);
  const rolls = [];
  // neighbours: two of one kind in the eight cells round each other
  for (const a of own) {
    if (!fresh(a) || !rested(a)) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const b = byCell.get((a.x + dx) + ',' + (a.y + dy));
      if (!b || b.def.id !== a.def.id || !(a.uid < b.uid) || !fresh(b) || !rested(b)) continue;
      const k = Math.min(C.friendCap, 1 + (friends.has(a.uid) ? 1 : 0) + (friends.has(b.uid) ? 1 : 0));
      rolls.push({ a, b, near: true, chance: C.base * k * hiveK(a) * focusK * (typeof gardenSetOn === 'function' && gardenSetOn('pollen') ? 1.5 : 1), seed: 'gw-x|' + today + '|' + a.uid + '|' + b.uid });
    }
  }
  // brushed on purpose (any season, any distance the brush allows)
  for (const d of [yday, today]) for (const pr of Array.isArray(W['gw.br.' + d]) ? W['gw.br.' + d] : []) {
    const [ua, ub] = Array.isArray(pr) ? pr.slice().sort() : [], a = byUid.get(ua), b = byUid.get(ub);
    if (!a || !b || a.def.id !== b.def.id || a.stage < 4 || b.stage < 4 || !rested(a) || !rested(b)) continue;
    if (rolls.some(r => r.a === a && r.b === b)) { const r = rolls.find(q => q.a === a && q.b === b); r.chance = Math.max(r.chance, C.brushed); r.brushed = true; continue; }
    rolls.push({ a, b, near: Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1, brushed: true, chance: C.brushed, seed: 'gw-x|' + today + '|' + a.uid + '|' + b.uid });
  }
  // a friend's pollen the bees carried home: one of your flowers of that kind in a hive's reach (one try a friend a night)
  const pollen = new Map();
  for (const k of Object.keys(W)) {
    const mm = /^gw\.po\.([a-z0-9]{1,12})\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (!mm || mm[2] < _gdAddDays(today, -C.pollenDays)) continue;
    for (const r of Array.isArray(W[k]) ? W[k] : []) if (Array.isArray(r) && gardenPlant(r[0]) && gardenGrowHueDef(r[1])) { if (!pollen.has(mm[1])) pollen.set(mm[1], []); pollen.get(mm[1]).push(r); }
  }
  if (beeSeason && hives.length) for (const [fk, rows] of pollen) {
    const opts = [];
    for (const [pid, hue] of rows) for (const p of own) if (p.def.id === pid && fresh(p) && rested(p) && hives.some(h => _gwcInReach(h, p.x, p.y))) opts.push([p, hue]);
    if (!opts.length) continue;
    const [p, hue] = opts[gardenHash('gw-po|' + today + '|' + fk) % opts.length];
    rolls.push({ a: null, b: p, near: false, pollen: hue, fk, chance: C.pollen, seed: 'gw-x|' + today + '|' + fk + '|' + p.uid });
  }
  // roll them all, the luckiest first; a plant gives one bud a night at most
  for (const r of rolls) { r.rnd = gardenRand(r.seed); r.r = r.rnd(); }
  const wins = rolls.filter(r => r.r < r.chance).sort((p, q) => p.r - q.r);
  const used = new Set(), taken = new Set(), out = { buds: [], cuts: [] };
  for (const r of wins) {
    if (out.buds.length + out.cuts.length >= C.perNight) break;
    if ((r.a && used.has(r.a.uid)) || used.has(r.b.uid)) continue;
    const def = r.b.def, base = gardenGrowBaseHues(def);
    const hue = gardenGrowMix(r.pollen ? r.pollen : _gwcHueOfPlant(r.a), _gwcHueOfPlant(r.b), { rnd: r.rnd, friend: !!r.pollen, not: base });
    if (!hue || base.includes(hue)) continue;
    if (r.a) used.add(r.a.uid); used.add(r.b.uid);
    const hd = gardenGrowHueDef(hue), two = hd && hd.need === 'two';
    const uid = 'x' + (gardenHash(today + (r.a ? r.a.uid : r.fk) + r.b.uid) % 1e9).toString(36);
    for (const p of [r.a, r.b]) if (p && g.plants[p.uid]) g.plants[p.uid].xl = today;
    if (g.plants[uid]) continue;   // (another device rolled this night already: the same bud)
    const at = _gwcBudCell(m, def, r.a, r.b, r.near, taken, r.seed);
    if (!at) {   // no room: the bees left a cutting instead (nothing is ever lost)
      const item = 'cut:' + def.id + '-' + hue, lk = 'gw.' + today + '.c.' + uid;
      g.led[lk] = { d: today, k: 'gw', i: { [item]: 1 }, x: _gwcXp(g, today, GROW_ECON.bud), n: 1 };
      out.cuts.push({ item, def, hue });
      continue;
    }
    taken.add(at.x + ',' + at.y);
    const stage2 = gardenHoursFor(def, 2) / 1.3;
    g.plants[uid] = Object.assign({ p: def.id, x: at.x, y: at.y, t: m.now - stage2 * _GD_H, w: m.now, v: r.a ? r.a.variant : r.b.variant, xh: hue, xd: today }, two ? { xf: 1 } : {}, r.fk ? { xk: r.fk } : {});
    g.led['gw.' + today + '.b.' + uid] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_ECON.bud), n: 1 };
    out.buds.push({ uid, def, hue, near: r.near, a: r.a, b: r.b, pollen: !!r.pollen });
  }
  // forget old brushes and pollen
  for (const k of Object.keys(W)) {
    const b = /^gw\.br\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (b && b[1] < _gdAddDays(today, -7)) delete W[k];
    const p = /^gw\.po\.[a-z0-9]{1,12}\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (p && p[1] < _gdAddDays(today, -C.pollenDays)) delete W[k];
  }
  return out;
}
/** The tick (H4): the night, then any bred flower that has opened since. Saves and says so only when something happened. */
function gardenGrowTick(m) {
  if (!m || m.visit || m.worldPending || !Array.isArray(m.plants)) return;
  const g = _gdG(), today = m.today, moments = [];
  let changed = false;
  const night = _gwcNight(m);
  if (night) {
    changed = true;   // (the night is rolled once, even when nothing came of it)
    if (night.buds.length === 1) { const b = night.buds[0], n = b.def.name.toLowerCase().replace(/^the /, ''); moments.push({ kind: 'grow', icon: 'sprout', text: b.pollen ? `A new bud came up by your ${n} overnight. Your bees brought pollen home from a friend’s vale.` : b.near ? `A new bud came up between your ${_gdPluralName(n)} overnight.` : `A new bud came up by your ${n} overnight.` }); }
    else if (night.buds.length > 1) moments.push({ kind: 'grow', icon: 'sprout', text: `${night.buds.length} new buds came up in your beds overnight.` });
    for (const c of night.cuts) moments.push({ kind: 'grow', icon: 'scissors', text: `The bees left you a cutting: ${gardenGrowName(c.def, c.hue)}. There was no room for a new bud.` });
  }
  // a bred flower in bloom: its colour is found for good, the first time
  for (const p of m.plants) {
    if (!p.bred || p.stage < 4 || p.pend) continue;
    const key = 'hx.' + p.def.id + '.' + p.bred;
    if (g.disc[key]) continue;
    const hd = gardenGrowHueDef(p.bred), two = hd.need === 'two', anyBefore = Object.keys(g.disc).some(k => k.startsWith('hx.'));
    g.disc[key] = today; changed = true;
    const lk = 'gw.' + today + '.hx.' + p.def.id + '.' + p.bred;
    g.led[lk] = { d: today, k: 'gw', x: _gwcXp(g, today, two ? GROW_ECON.twoVale : GROW_ECON.colour), n: 1 };
    moments.push({ kind: 'grow', icon: 'flower', id: p.def.id, text: `${_gwcBang(gardenGrowName(p.def, p.bred))}${two ? ' A colour only two vales together could make.' : anyBefore ? '' : ' Your first new colour: it is on the Colours page of your Field Journal.'}` });
    _gwc.lastFound = key;
  }
  // (G2) wild ground: first blooms, spreading, the week's wild corner; the swap box's new packets; guests moving in (94-garden-grow-3meadow.js, -4swap.js, -5homes.js)
  for (const f of [typeof gardenGrowWildTick === 'function' ? gardenGrowWildTick : null, typeof gardenGrowSwapTick === 'function' ? gardenGrowSwapTick : null, typeof gardenGrowHomesTick === 'function' ? gardenGrowHomesTick : null,
    typeof gardenGrowLarderTick === 'function' ? gardenGrowLarderTick : null, typeof gardenGrowPicnicTick === 'function' ? gardenGrowPicnicTick : null, typeof gardenGrowSapTick === 'function' ? gardenGrowSapTick : null]) {   // (G3) jars set, picnics packed up, saplings (94-garden-grow-6larder.js, -7picnic.js, -8sapling.js)
    if (!f) continue;
    try { const r = f(m); if (r) { changed = true; moments.push(...(r.moments || [])); } } catch (e) { console.error('[garden grow] tick', e); }
  }
  if (!changed) return;
  _gdSave();
  for (const x of moments.slice(0, 3)) _gdMoment(x);
}
function _gwcBang(name) { return _gdA(name).replace(/^a/, 'A') + '!'; }
function _gdPluralName(n) { return /s$|sh$|ch$/.test(n) ? n + 'es' : /y$/.test(n) && !/[aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's'; }

/* ---------- cuttings ---------- */
function gardenGrowCutItem(pl, rnd, m) {
  if (!pl || !pl.xh || !gardenGrowCutParse(pl.p + '-' + pl.xh)) return '';
  const item = 'cut:' + pl.p + '-' + pl.xh;
  if (!pl.xc) { pl.xc = 1; return item; }   // the first trim of a new colour always gives one
  const k = typeof _gdOwnsTool === 'function' && _gdOwnsTool('golden-shears') ? GROW_CROSS.cutGolden : GROW_CROSS.cutAfter;
  return rnd() < k ? item : '';
}
/** Plant a cutting where a flower of its kind grows: it comes up in its colour. One step of Undo, as a seed. */
function gardenGrowPlantCut(item, x, y) {
  if (typeof gardenVisitOn === 'function' && gardenVisitOn()) return _gdNo('Plant cuttings at home. You can send one to a friend in a parcel.');
  const c = gardenGrowCutParse(String(item || '').replace(/^cut:/, '')); if (!c) return _gdNo('That cutting will not take');
  const key = 'cut:' + c.p + '-' + c.h;
  if (gardenHas(key) < 1) return _gdNo('No cutting of that left');
  const m = gardenModel(), why = _gdPlaceOk(m, c.def, x, y, 'plant'); if (why) return _gdNo(why);
  const g = _gdG(), uid = _gdUid('p'), day = m.today, lk = 'p.' + day + '.' + uid;
  const mark = _gdMark([['plants', uid], ['led', lk], ['disc', c.def.id]]);
  g.plants[uid] = { p: c.p, x, y, t: m.now - gardenHoursFor(c.def, 1) / 1.3 * _GD_H, w: m.now, v: 0, xh: c.h, xd: day, xc: 1 };
  g.led[lk] = { d: day, k: 'p', i: { [key]: -1 }, x: 2, n: 1 };
  if (!g.disc[c.def.id]) g.disc[c.def.id] = day;
  _gdEmit('plant', { id: c.p, x, y });
  return _gdDone(`Planted a ${gardenGrowName(c.def, c.h).toLowerCase()} cutting`, 'planting a cutting', mark, { icon: 'sprout' });
}
/** A cutting's picture: a sprig of the flower in its colour, wrapped in damp paper and tied. */
function gardenGrowCutSvg(item, px) {
  const c = gardenGrowCutParse(String(item || '').replace(/^cut:/, '')); px = px || 40;
  if (!c) return '';
  const h = gardenGrowHueDef(c.h), plant = typeof _gdArt === 'function' ? _gdArt(c.p, { kind: 'plant', stage: 4, size: 's', season: 'summer', tod: 'day', hue: h.c, t: 0.3 }) : '';
  return `<svg class="gd-ico gw-cut-ico" viewBox="-32 -62 64 68" width="${px}" height="${px}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="3" rx="17" ry="3.4" fill="#3a2a18" opacity=".22"/><g transform="translate(0 -8) scale(.62)">${plant}</g><path d="M-11 -10L11 -10L8 3Q0 6 -8 3Z" fill="#efe2c4"/><path d="M-11 -10L-8 3Q-5 4 -3 4L-6 -10Z" fill="#d8c8a4" opacity=".8"/><path d="M-10 -4Q0 -1 10 -4" stroke="#8a5a34" stroke-width="1.6" fill="none"/><circle cx="7" cy="-3" r="2.2" fill="${h.c}" stroke="#8a5a34" stroke-width=".7"/></svg>`;
}
/** Cuttings in your bag that would grow on this empty spot (the spot's bubble). */
function gardenGrowSpotItems(cell, m) { try { return _gwcSpotItems(cell, m); } catch (e) { console.error('[garden grow] spot', e); return []; } }
function _gwcSpotItems(cell, m) {
  if (!cell || m.visit) return [];
  const out = [];
  for (const [k, n] of Object.entries(m.wallet.items || {})) {
    if (!(n >= 1) || !k.startsWith('cut:')) continue;
    const c = gardenGrowCutParse(k.slice(4)); if (!c || _gdPlaceOk(m, c.def, cell.x, cell.y, 'plant')) continue;
    out.push({ svg: gardenGrowCutSvg(k, 34), n: Math.floor(n), label: `${gardenGrowName(c.def, c.h)} cutting`, run: (b) => { const r = gardenGrowPlantCut(k, cell.x, cell.y); if (r && !r.ok && typeof gameDenyOf === 'function') gameDenyOf(r, b); } });
    if (out.length >= 3) break;
  }
  // (G2) mystery packets that grow here, and wildflower seed for rough grass (94-garden-grow-4swap.js, -3meadow.js)
  for (const f of [typeof _gwtSpotItems === 'function' ? _gwtSpotItems : null, typeof _gwsSpotItems === 'function' ? _gwsSpotItems : null, typeof _gwmSpotItems === 'function' ? _gwmSpotItems : null]) {   /* (G3) a sapling for the long job, first */ if (!f || out.length >= 4) continue; try { out.push(...(f(cell, m) || []).slice(0, 4 - out.length)); } catch (e) { /* spot items are a nicety */ } }
  return out;
}

/* ---------- the pollen brush ---------- */
function _gwcHasBrush() { return typeof gardenHas === 'function' && gardenHas('tool:pollen-brush') > 0; }
function _gwcDabOk(p, m) { return (!m.visit || coLinked()) && p.stage >= 4 && gardenGrowCrossable(p.def); }
function gardenGrowDab(p) {
  _gwc.dab = { uid: p.uid, id: p.def.id, x: p.x, y: p.y, at: Date.now() };   // clock-ok: how long pollen stays on the brush
  gardenToast(`Pollen on the brush. Now brush it on another ${p.def.name.toLowerCase().replace(/^the /, '')} close by.`, { icon: 'paintbrush' });
  if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'brush', { p: p.def.id, x: p.x, y: p.y });
  gardenGrowDo('dab', 900, { x: p.x, y: p.y, quiet: true });
  return { ok: true, msg: '' };
}
/** Which pairs were brushed today: your own flowers, or (as you remember it) those of the garden you are in. */
const _gwcBrushKey = (day) => (_owAway() ? 'gw.brv.' : 'gw.br.') + day;
coBothOn('brush', (v, r) => {
  const q = String(v).split('.'), g = _gdG(), key = 'gw.br.' + _gdToday(); if (_owAway() || q.length !== 2 || !g.plants[q[0]] || !g.plants[q[1]]) return; const list = Array.isArray(g.wd[key]) ? g.wd[key].slice() : []; if (list.length >= GROW_CROSS.brushDay * 2 || list.some(o => o[0] === q[0] && o[1] === q[1])) return;
  list.push(q); g.wd[key] = list; _gdSave(); const A = _gll.actors.get(r.w); gardenToast(`${A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend'} brushed two of your flowers together. Look in the morning.`, { icon: 'paintbrush' });
});
function gardenGrowBrush(p) {
  const D = _gwc.dab, g = _gdG(), today = _gdToday(), away = _owAway(), key = _gwcBrushKey(today);
  if (!D || D.id !== p.def.id || D.uid === p.uid) return _gdNo('Dab pollen on another flower of this kind first');
  if (Math.hypot(D.x - p.x, D.y - p.y) > GROW_CROSS.brushR) return _gdNo('Too far from the first flower: the pollen would not last the walk');
  const list = Array.isArray(g.wd[key]) ? g.wd[key].slice() : [];
  if (list.length >= GROW_CROSS.brushDay) return _gdNo('Three pairs brushed today already: the bees can only see to so much');
  const pair = [D.uid, p.uid].sort();
  if (list.some(r => Array.isArray(r) && r[0] === pair[0] && r[1] === pair[1])) return _gdNo('Those two are brushed already');
  const mark = _gdMark([['wd', key]]);
  list.push(pair); g.wd[key] = list; _gwc.dab = null; if (away) coBoth('brush', pair.join('.'));   // (their flowers: their page writes it down for the night)
  if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'brush', { p: p.def.id, x: p.x, y: p.y });
  gardenGrowDo('brush', 1100, { x: p.x, y: p.y, quiet: true });
  return _gdDone('Brushed. Leave the rest to the night: look in the morning.', 'brushing pollen', mark, { icon: 'paintbrush' });
}
/** A flower's bubble (H21): its own name, a line about what may come of it, and the brush. -> { title?, hint? } */
function gardenGrowPlantBubble(p, m, items) { try { return _gwcPlantBubble(p, m, items); } catch (e) { console.error('[garden grow] bubble', e); return null; } }
function _gwcPlantBubble(p, m, items) {
  if (!p || !p.def || p.def.special) return null;
  if ((p.sap || p.sn) && typeof gardenGrowSapBubble === 'function') { const sb = gardenGrowSapBubble(p, m, items); if (sb) return sb; }   // (G3) a sapling, a named tree (94-garden-grow-8sapling.js)
  const out = {};
  if (p.mq && p.stage < 4) return { title: 'A mystery seedling', hint: 'No name on the packet. It will show you what it is when it flowers.' };   // (G2, the swap box)
  if (p.bred) {
    out.title = gardenGrowPlantName(p);
    const rec = !m.visit ? _gdG().plants[p.uid] : null, hd = gardenGrowHueDef(p.bred);
    if (rec && rec.xd) out.hint = rec.xk ? `Bred with pollen from ${_gwcFriendWhose(rec.xk)} vale, ${_gwcDay(rec.xd)}.` : `Your bees bred this colour, ${_gwcDay(rec.xd)}.`;
    else if (m.visit) out.hint = hd.need === 'two' ? 'A colour only two vales together can make.' : 'Their bees bred this colour.';
  }
  if (!gardenGrowCrossable(p.def)) return out.title || out.hint ? out : null;
  // a friend watered it: it counts double tonight
  if (!m.visit && !out.hint) { const g = _gdG(), days = new Set([m.today, _gdAddDays(m.today, -1)]); if (_gwcFriendWatered(g, days).has(p.uid)) out.hint = 'A friend watered this. The bees will be busy here tonight.'; }
  // neighbours of one kind: what the bees may do with them tonight
  if (!m.visit && !out.hint) {
    const nb = m.plants.filter(q => q !== p && q.def.id === p.def.id && Math.abs(q.x - p.x) <= 1 && Math.abs(q.y - p.y) <= 1);
    const other = nb.find(q => _gwcHueOfPlant(q) !== _gwcHueOfPlant(p)) || nb[0];
    if (other) {
      const both = p.stage >= 4 && other.stage >= 4, wet = (q) => m.now - (Number(q.lastWater) || 0) <= GROW_CROSS.waterH * _GD_H;
      const same = _gwcHueOfPlant(other) === _gwcHueOfPlant(p);
      out.hint = same ? `Neighbours: two of one colour. They rarely make a new one; another colour beside them would.`
        : !both ? `Neighbours: ${_gwcSaid(p)} beside ${_gwcSaid(other)}. Once both are in bloom, the bees may mix them.`
        : !(wet(p) && wet(other)) ? `Neighbours: ${_gwcSaid(p)} beside ${_gwcSaid(other)}. Water them both and the bees may mix them tonight.`
        : !p.inSeason ? `Neighbours: ${_gwcSaid(p)} beside ${_gwcSaid(other)}. Out of season: the brush can still cross them.`
        : `Neighbours: ${_gwcSaid(p)} beside ${_gwcSaid(other)}. The bees may mix them tonight.`;
    }
  }
  // the brush: dab one, brush another
  if (_gwcHasBrush() && _gwcDabOk(p, m)) {
    const D = _gwc.dab && Date.now() - _gwc.dab.at < GROW_CROSS.dabMs ? _gwc.dab : null;   // clock-ok: pollen keeps a while
    if (D && D.id === p.def.id && D.uid !== p.uid) items.unshift({ svg: _GWC_BRUSH_GLYPH, label: 'Brush it on: the bees will cross these two tonight', cls: 'is-go', run: (b) => { const r = gardenGrowBrush(p); if (r && !r.ok && typeof gameDenyOf === 'function') gameDenyOf(r, b); } });
    else items.push({ svg: _GWC_BRUSH_GLYPH, label: 'Dab pollen: then brush it on another of its kind', run: () => gardenGrowDab(p) });
  }
  return out.title || out.hint ? out : null;
}
/** "Sam's": the friend whose pollen it was, worked out on this device from the short key (the key never names anyone; nor does this leave the screen). */
function _gwcFriendWhose(fk) {
  try { for (const f of typeof _gscFriendList === 'function' ? _gscFriendList() : []) if (gardenHash('gw|' + f.id).toString(36) === fk) return _gscFirst(f.id) + '’s'; } catch (e) { /* a friend's */ }
  return 'a friend’s';
}
function _gwcDay(iso) { try { const d = new Date(String(iso) + 'T12:00:00'); return isNaN(d) ? String(iso) : d.toLocaleDateString(undefined, { day: 'numeric', month: 'long' }); } catch (e) { return String(iso); } }
const _GWC_BRUSH_GLYPH = '<svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><path d="M5.5 -9.5L9.5 -5.5L-1.5 5.5L-5.5 1.5Z" fill="#b8864a"/><path d="M5.5 -9.5L7.5 -7.5L-3.5 3.5L-5.5 1.5Z" fill="#d8a86a"/><path d="M-5.5 1.5L-1.5 5.5L-3 7.2Q-7.6 11 -10.4 10.4Q-11 7.6 -7.2 3Z" fill="#f2c84a"/><path d="M-7.6 4.6Q-9.4 7.6 -9.6 9.6" stroke="#c8902a" stroke-width="1" fill="none"/><circle cx="-8.4" cy="8.4" r="1.2" fill="#fff0a0"/></svg>';

/* ---------- facts (H5): what the ribbons count ---------- */
function gardenGrowFacts(m) {
  const g = _gdG();
  let colours = 0, two = 0, honey = 0;
  for (const k of Object.keys(g.disc)) { const mm = /^hx\.[a-z0-9-]+\.([a-z]+)$/.exec(k); if (!mm) continue; colours++; const h = gardenGrowHueDef(mm[1]); if (h && h.need === 'two') two++; }
  for (const k of Object.keys(g.wd)) if (/^gw\.hk\.[a-z-]+$/.test(k) && k !== 'gw.hk.garden') honey++;
  const out = { gwColours: colours, gwTwoVale: two, gwHoney: honey };
  // (G2) patches in bloom, wild corners found, swaps, guests and first flights (94-garden-grow-3meadow.js, -4swap.js, -5homes.js)
  for (const f of [typeof gardenGrowWildFacts === 'function' ? gardenGrowWildFacts : null, typeof gardenGrowSwapFacts === 'function' ? gardenGrowSwapFacts : null, typeof gardenGrowHomesFacts === 'function' ? gardenGrowHomesFacts : null,
    typeof gardenGrowLarderFacts === 'function' ? gardenGrowLarderFacts : null, typeof gardenGrowPicnicFacts === 'function' ? gardenGrowPicnicFacts : null, typeof gardenGrowSapFacts === 'function' ? gardenGrowSapFacts : null]) { if (!f) continue;   /* (G3) jars on show, vintages, feasts, named trees */ try { Object.assign(out, f(m) || {}); } catch (e) { /* a fact for later */ } }
  return out;
}
