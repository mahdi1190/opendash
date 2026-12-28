/* ============================================================
   GARDEN, the land (the engine). Buying a feature, and what each one does; the things you find: the daily dig spot, forage, curios, the weekend cart.
   Tables: 94-garden-lands-0table.js; drawing: 94-garden-lands-2art.js; bubbles and the land office: 94-garden-lands-3page.js.

   Everything is kept the way the rest of the garden keeps it, so two devices add up and an older app is not upset:
     what you own        ledger items: 'land:<section>', 'feat:<feature>', 'cur:<curio>', 'sky:<star>', 'key:old'
     when you last did   one entry of g.seen each: 'ld.<feature>' = the day, week or season you last took from it. Not ledger keys: those fold into the bank after 40 days,
                         and a key that is gone would pay out twice.
   Every action returns {ok, msg} with one Undo, like the actions in 94-garden-1core.js. Nothing here is called on a visit: the page shows a friend's things read-only.
   Pure of the DOM: Node can evaluate it for the assistant (lib/agent-engine.mjs).
   ============================================================ */
const _GLD_DAY = 86400000;
function _gldKey(id) { return 'ld.' + id; }
function gardenLandOwnsFeature(id) { return gardenHas('feat:' + id) > 0; }
function _gldPay(label, msg, body, seen, icon) {
  const g = _gdG(), today = _gdToday(), lk = 'lc.' + today + '.' + _gdUid(''), rows = (seen || []).map(([k]) => ['seen', k]);
  const mark = _gdMark([['led', lk], ...rows]);
  g.led[lk] = Object.assign({ d: today, k: 'lc' }, body);
  for (const [k, v] of seen || []) { if (v === undefined) delete g.seen[k]; else g.seen[k] = v; }
  if (body.i && Object.keys(body.i).some(k => /^(cur|sky|key):/.test(k))) _gdEmit('landshow', {});   // a find that shows: friends in a live garden see it now
  return _gdDone(msg, label, mark, { icon: icon || 'sparkles' });
}
function _gldInt(seed, a, b) { return a + gardenHash(seed) % (b - a + 1); }

/* ---------- the land you have, as a snapshot says it ---------- */
/** What shows of your finds, whether you are at home or it came in a snapshot: {c: curio ids and the key, z: stars logged, r: garden stars}. For the drawings. */
function gardenLandShowMine(m) { return { c: GARDEN_LAND_CURIOS.filter(c => gardenHas('cur:' + c.id) > 0).map(c => c.id).concat(gardenHas('key:old') > 0 ? [GARDEN_LAND_KEY_ID] : []), z: GARDEN_LAND_SKY.filter(c => gardenHas('sky:' + c.id) > 0).map(c => c.id), r: gardenLandOwnsFeature('lf-stars') ? gardenLandStars(m).stars : 0 }; }
function gardenLandShowOf(snap) { return { c: (snap && snap.lc) || [], z: (snap && snap.lz) || [], r: (snap && snap.lr) || 0 }; }
/** For gardenSnapshot: {areas (at most 12, and a plot you own part of, so an older friend can walk on your plants), ls, lf, lc, lz, lr}. */
function gardenLandsWire(m) {
  const ls = [], lf = [], plots = new Set();
  for (const s of GARDEN_LAND_SECTIONS) if (gardenHas('land:' + s.id) > 0) { ls.push(s.id); plots.add(s.plot); }
  for (const f of GARDEN_LAND_FEATURES) if (f.x != null && gardenLandOwnsFeature(f.id)) lf.push(f.id);
  if (typeof gardenRewardTrailsWire === 'function') ls.push(...gardenRewardTrailsWire(m));   // a path opened early with pegs: friends see it open too
  const gates = (typeof GARDEN_ZONE_GATES !== 'undefined' ? GARDEN_ZONE_GATES : []).filter(g => gardenHas('gate:' + g.id) > 0).map(g => 'zn-' + g.n);   // gates opened with a find go first, so the 12-id cap never drops one: a friend sees them open (gardenLandsOfSnap)
  const areas = gates.concat(GARDEN_AREAS.filter(a => (a.buy ? plots.has(a.id) : m.areas.includes(a.id))).map(a => a.id)).slice(0, 12);   // the snapshot's cap (GARDEN_SCHEMA areas: 12): one more and a friend's app refuses the whole garden, live or saved. The plain areas past it come back from the level (gardenLandsOfSnap)
  const S = gardenLandShowMine(m);
  // ls: the snapshot's cap (GARDEN_SCHEMA ls: 130, as gardenLandsClean reads it): one id more and a friend's app refused the whole garden
  return { areas, ls: ls.slice(0, 130), lf, lc: S.c, lz: S.z, lr: S.r };
}

/* ---------- building ---------- */
function _gldFootprint(f) {
  if (f.does !== 'maze') { const out = []; for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) out.push([x, y]); return out; }
  const out = []; GARDEN_LAND_MAZE.forEach((row, dy) => { for (let dx = 0; dx < row.length; dx++) if (row[dx] !== '.') out.push([f.x + dx, f.y + dy]); });
  return out;
}
/** {def, built, why ('' = you can buy it now), cost, spot (what is in the way)}. */
function gardenLandFeatureInfo(id, mArg) {
  const def = gardenLandFeature(id); if (!def) return null;
  const m = mArg || gardenModel(), built = m.visit ? m.areas.includes(id) : gardenLandOwnsFeature(id);   // (on a friend's land: what their garden has; full co-op, 2.75)
  let why = '';
  if (!built) {
    const sec = def.sec ? gardenLandRow(def.sec) : null;
    if (def.prize) why = 'A prize: finish this part of the map in the book';
    else if (m.level.level < def.lv) why = `Opens at garden level ${def.lv}`;
    else if (sec && !m.areas.includes(sec.id)) why = sec.buy ? `Needs ${sec.name} (buy that land first)` : `Needs ${sec.name} to be open`;
  }
  let spot = '';
  if (GARDEN_WORLD.v < 3 && !built && def.x != null) for (const [x, y] of _gldFootprint(def)) { const c = m.occ.get(x + ',' + y); if (c && (c.plant || c.decor)) { const p = c.plant ? gardenPlantById(m, c.plant) : gardenDecorById(m, c.decor); spot = (p && p.def.name) || 'Something'; break; } }
  return { def, built, why, spot, cost: def.cost, afford: m.wallet.coins >= def.cost };
}
function gardenBuildFeature(id) {
  if (!gardenWorldReady()) return _gdNo('The garden update needs to finish before you can build anything');
  { const v = _gdvAsk('land', { id }); if (v) return v; }
  const info = gardenLandFeatureInfo(id); if (!info) return _gdNo('That is not something you can build');
  if (info.built) return _gdNo('You have that already');
  if (info.why) return _gdNo(info.why);
  if (info.spot) return _gdNo(`${info.spot} is in the way: move it first`);
  const m = gardenModel();
  const rq = typeof gardenRewardQuote === 'function' ? gardenRewardQuote(info.cost) : null, pay = rq ? rq.c : info.cost;   // (part paid in materials: 94-garden-rewards-0rules.js)
  if (m.wallet.coins < pay) return _gdNo(`That costs ${pay} coins: you have ${m.wallet.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]), d = info.def;
  _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(pay), x: 10, i: Object.assign({ ['feat:' + id]: 1 }, rq && rq.i), n: 1 };
  if (GARDEN_WORLD.v < 3) _gdEmit('land', { id, x: d.x == null ? 30 : d.x, y: d.y == null ? 11 : d.y, w: d.w || 3, h: d.h || 1 });
  const done = _gdDone(`${d.name}: done`, `building ${d.name.toLowerCase()}`, mark, { icon: d.icon });
  gardenModel();   // (it stands in the world from this moment)
  return done;
}
/** When the spring rill last watered this plant: this morning at 06:00, or yesterday's. 0 when it does not reach. */
function gardenLandRillAt(pl, fp, now) {
  if (!gardenLandOwnsFeature('lf-rill') || !gardenFeatureIsSetOut('lf-rill')) return 0;
  const f = gardenLandFeature('lf-rill');
  if (pl.x + fp - 1 < f.x - f.r || pl.x > f.x + f.r || pl.y + fp - 1 < f.y - f.r || pl.y > f.y + f.r) return 0;
  const today = _gdDayOf(now);
  let t = _gdDayMs(today, 360); if (t > now) t = _gdDayMs(_gdAddDays(today, -1), 360);
  return t;
}
/** How fast you walk, as a share of normal: the stout boots, and not on a friend's land any differently. */
function gardenLandWalkK() { return gardenLandOwnsFeature('lf-boots') ? 1.25 : 1; }   // (they are your boots: the same on a friend's land)

/* ---------- what comes round: a stone, a bin, a hive, the dew ---------- */
function _gldPeriod(per, m) {
  if (per === 'day') return m.today;
  if (per === '2day') return String(Math.floor(Date.parse(m.today + 'T12:00:00Z') / (2 * _GLD_DAY)));   // clock-ok: a two-day slot from the ISO day
  if (per === 'week') return _gdWeekFrom(m.today);
  return m.today.slice(0, 4) + '-' + m.season;
}
const _GLD_SOON = Object.freeze({ day: 'Come back tomorrow', '2day': 'More in a day or two', week: 'Back again next week', season: 'Back next season' });
const _GLD_TOD = Object.freeze({ dawn: 'Only at dawn: come back then', night: 'Only after dark: come back at night' });
/** {ready, label, soon} for a feature that gives something now and then. */
function gardenLandCollectInfo(f, m) {
  const g = _gdG(), p = _gldPeriod(f.per, m), got = g.seen[_gldKey(f.id)] === p, wrong = f.tod && m.tod !== f.tod;
  return { ready: !got && !wrong, period: p, label: f.verb, soon: got ? _GLD_SOON[f.per] : wrong ? _GLD_TOD[f.tod] : '' };
}
function gardenLandCollect(id) {
  { const v = _gdvAsk('collect', { uid: id }); if (v) return v; }
  const f = gardenLandFeature(id), m = gardenModel();
  if (!f || !f.per || !gardenLandOwnsFeature(id)) return _gdNo('Nothing to take');
  const info = gardenLandCollectInfo(f, m); if (!info.ready) return _gdNo(info.soon);
  const G = f.give || {}, body = {}, bits = [];
  if (G.coins) { body.c = _gldInt('lc|' + id + '|' + m.today, G.coins[0], G.coins[1]); bits.push(`${body.c} coins`); }
  if (G.x) body.x = G.x;
  if (G.i) { body.i = _gdResolve(G.i, 'lc|' + id + '|' + info.period); for (const k of Object.keys(body.i)) bits.push(_gldItemName(k)); }
  if (body.i && body.i.honey && typeof gardenGrowFeatureHoney === 'function') gardenGrowFeatureHoney(f, body, bits, m);   // (Phase 5) honey of the place, from what blooms in its reach (94-garden-grow-2bees.js)
  if (G.season) { const sid = GARDEN_LAND_SEASON_SEED[m.season]; body.i = { ['seed:' + sid]: 1 }; bits.push(_gldItemName('seed:' + sid)); }
  if (G.dew) bits.push(`${G.dew} more cans of water today`);
  if (G.x >= 50) bits.push(`${G.x} experience`);
  return _gldPay(f.name.toLowerCase(), bits.length ? `${f.name}: ${bits.join(', ')}` : f.name, body, [[_gldKey(id), info.period]], f.icon);
}
/** Full co-op (2.75): in a friend's garden, what they have built gives to you too, once a period like theirs, into YOUR bag (your own record of it, per friend and thing).
 *  Their garden is not touched: their own share of it is still theirs. What only waters their garden (dew) is not for you. */
function gardenLandCollectVisit(id, m) {
  const f = gardenLandFeature(id);
  if (!f || !f.per || !m || !m.visit || !m.areas.includes(id)) return _gdNo('Nothing to take');
  const g = _gdG(), key = _gldKey('v.' + String(m.visit.fid).slice(0, 8) + '.' + id), p = _gldPeriod(f.per, m);
  if (g.seen[key] === p) return _gdNo(_GLD_SOON[f.per]);
  if (f.tod && m.tod !== f.tod) return _gdNo(_GLD_TOD[f.tod]);
  const G = f.give || {}, body = {}, bits = [];
  if (G.coins) { body.c = _gldInt('lcv|' + id + '|' + m.today + '|' + m.visit.fid, G.coins[0], G.coins[1]); bits.push(`${body.c} coins`); }
  if (G.x) body.x = G.x;
  if (G.i) { body.i = _gdResolve(G.i, 'lcv|' + id + '|' + p); for (const k of Object.keys(body.i)) bits.push(_gldItemName(k)); }
  if (G.season) { const sid = GARDEN_LAND_SEASON_SEED[m.season]; body.i = { ['seed:' + sid]: 1 }; bits.push(_gldItemName('seed:' + sid)); }
  if (!bits.length && !body.x) return _gdNo(`${f.name} helps ${m.visit.name ? String(m.visit.name).split(/\s+/)[0] + '’s' : 'this'} garden itself`);
  return _gldPay(f.name.toLowerCase(), `${f.name}: ${bits.join(', ') || 'a little experience'}`, body, [[key, p]], f.icon);
}
function gardenLandCollectVisitInfo(f, m) {
  const key = _gldKey('v.' + String(m.visit.fid).slice(0, 8) + '.' + f.id), got = _gdG().seen[key] === _gldPeriod(f.per, m), wrong = f.tod && m.tod !== f.tod;
  return { ready: !got && !wrong, label: f.verb, soon: got ? _GLD_SOON[f.per] : wrong ? _GLD_TOD[f.tod] : '' };
}
function _gldItemName(k) {
  const [kind, id] = String(k).split(':');
  if (kind === 'seed') { const p = gardenPlant(id); return p ? `a ${p.name.toLowerCase()} seed` : 'a seed'; }
  if (kind === 'crop') { const p = gardenPlant(id); return p ? p.name.toLowerCase() : 'something'; }
  if (k === 'fertiliser') return 'a bag of compost';
  if (k === 'honey') return 'a jar of honey';
  if (kind === 'decor') { const d = gardenDecor(id); return d ? d.name.toLowerCase() : 'a decoration'; }
  return 'something';
}

/* ---------- things that turn one thing into another ---------- */
/** {state: 'empty' | 'busy' | 'ready', pay, left (hours), have (what you could put in: [[key, n]]), haveN}. */
function gardenLandMachineInfo(f, m) {
  const st = _gdG().seen['ldm.' + f.id];
  if (st && typeof st === 'object') { const left = (Number(st.at) + f.hours * 3600000 - m.now) / 3600000; return { state: left > 0 ? 'busy' : 'ready', pay: Number(st.pay) || 0, left }; }
  const have = Object.entries(m.wallet.items).filter(([k, n]) => { if (!k.startsWith('crop:') || n <= 0) return false; const p = gardenPlant(k.slice(5)); return p && p.cat === f.input && p.yield; }).sort((a, b) => b[1] - a[1]);
  return { state: 'empty', have, haveN: have.reduce((s, [, n]) => s + Math.floor(n), 0) };
}
function gardenLandMachineLoad(id) {
  { const v = _gdvAsk('take', { uid: id }); if (v) return v; }
  const f = gardenLandFeature(id), m = gardenModel(); if (!f || f.does !== 'machine' || !gardenLandOwnsFeature(id)) return _gdNo('Not here');
  const info = gardenLandMachineInfo(f, m);
  if (info.state !== 'empty') return _gdNo('It is busy');
  if (info.haveN < f.n) return _gdNo(`It needs ${f.n} ${f.input === 'fruit' ? 'pieces of fruit' : 'bunches of herbs'}: you have ${info.haveN}`);
  let need = f.n, pay = 0; const i = {};
  for (const [k, n] of info.have) { const take = Math.min(need, Math.floor(n)); if (take <= 0) continue; i[k] = -take; pay += take * gardenCropSellEach(gardenPlant(k.slice(5))); need -= take; if (!need) break; }
  pay = Math.ceil(pay * f.mult);
  if (typeof gardenLiveFx === 'function' && f.x != null) gardenLiveFx('use', 'machine', { x: f.x, y: f.y });
  return _gldPay(f.name.toLowerCase(), `${f.name}: on the go, ${pay} coins when it is done`, { i }, [['ldm.' + id, { at: Math.floor(m.now), pay }]], f.icon);
}
function gardenLandMachineTake(id) {
  { const v = _gdvAsk('take', { uid: id }); if (v) return v; }
  const f = gardenLandFeature(id), m = gardenModel(); if (!f || f.does !== 'machine') return _gdNo('Not here');
  const info = gardenLandMachineInfo(f, m);
  if (info.state !== 'ready') return _gdNo(info.state === 'busy' ? 'Not ready yet' : 'Nothing in it');
  return _gldPay(f.name.toLowerCase(), `${f.name}: ${info.pay} coins`, { c: info.pay, x: 4 }, [['ldm.' + id, undefined]], f.icon);
}
/** Five common seeds for a better one, once a day. */
function gardenLandSwapInfo(m) {
  const done = _gdG().seen[_gldKey('lf-swap')] === m.today;
  const have = Object.entries(m.wallet.items).filter(([k, n]) => { if (!k.startsWith('seed:') || n <= 0) return false; const p = gardenPlant(k.slice(5)); return p && p.rarity === 'common'; }).sort((a, b) => b[1] - a[1]);
  return { done, have, haveN: have.reduce((s, [, n]) => s + Math.floor(n), 0) };
}
function gardenLandSwap() {
  { const v = _gdvAsk('take', { uid: 'lf-swap' }); if (v) return v; }
  const m = gardenModel(), s = gardenLandSwapInfo(m);
  if (!gardenLandOwnsFeature('lf-swap')) return _gdNo('Not here');
  if (s.done) return _gdNo('One swap a day: come back tomorrow');
  if (s.haveN < 5) return _gdNo(`The shelf wants 5 common seeds: you have ${s.haveN}`);
  let need = 5; const i = {};
  for (const [k, n] of s.have) { const take = Math.min(need, Math.floor(n)); if (take <= 0) continue; i[k] = -take; need -= take; if (!need) break; }
  const got = _gdResolve({ 'seed:*rare': 1 }, 'swap|' + m.today);
  for (const [k, n] of Object.entries(got)) i[k] = (i[k] || 0) + n;
  return _gldPay('swapping seeds', `Seed swap: ${_gldItemName(Object.keys(got)[0])}`, { i, x: 3 }, [[_gldKey('lf-swap'), m.today]], 'sprout');
}
/** This week's request on the board: the same on every device. */
function gardenLandHelpInfo(m) {
  const wk = _gdWeekFrom(m.today), pool = GARDEN_PLANTS.filter(p => p.yield && p.price > 0 && !p.unlock && (p.lv || 1) <= m.level.level && ['veg', 'fruit', 'herb', 'flower'].includes(p.cat));
  const p = pool[gardenHash('ld-help|' + wk) % pool.length], n = 4 + gardenHash('ld-help-n|' + wk) % 4;
  const pay = Math.ceil(gardenCropSellEach(p) * n * 2.5) + 10;
  return { plant: p, n, pay, wk, done: _gdG().seen[_gldKey('lf-help')] === wk, have: Math.floor(m.wallet.items['crop:' + p.id] || 0) };
}
function gardenLandHelp() {
  { const v = _gdvAsk('take', { uid: 'lf-help' }); if (v) return v; }
  const m = gardenModel(), H = gardenLandHelpInfo(m);
  if (!gardenLandOwnsFeature('lf-help')) return _gdNo('Not here');
  if (H.done) return _gdNo('Done for this week: there will be a new note next week');
  if (H.have < H.n) return _gdNo(`Wanted: ${H.n} ${H.plant.name.toLowerCase()}. You have ${H.have}`);
  const i = { ['crop:' + H.plant.id]: -H.n }, curio = gardenHash('ld-help-c|' + H.wk) % 3 === 0 ? _gldNextCurio('help|' + H.wk) : null;
  if (curio) i['cur:' + curio.id] = 1;
  return _gldPay('helping out', `Thank you! ${H.pay} coins${curio ? ` and something odd: ${curio.name.toLowerCase()}` : ''}`, { c: H.pay, x: 20, i }, [[_gldKey('lf-help'), H.wk]], 'flag');
}

/* ---------- the savings oak: bury coins, and in a week they come back with a little more ---------- */
const GARDEN_LAND_OAK = Object.freeze({ days: 7, share: 0.12, sums: Object.freeze([50, 100, 200, 300]) });
function gardenLandOakInfo(m) {
  const st = _gdG().seen['ldo'];
  if (!st || typeof st !== 'object' || !(Number(st.c) > 0)) return { state: 'empty' };
  const left = (Number(st.at) + GARDEN_LAND_OAK.days * _GLD_DAY - m.now) / _GLD_DAY, c = Number(st.c), back = c + Math.round(c * GARDEN_LAND_OAK.share);
  return { state: left > 0 ? 'busy' : 'ready', c, back, left };
}
function gardenLandOakBury(sum) {
  { const v = _gdvAsk('take', { uid: 'lf-oak' }); if (v) return v; }
  const m = gardenModel(); sum = Math.floor(Number(sum) || 0);
  if (!gardenLandOwnsFeature('lf-oak')) return _gdNo('Not here');
  if (!GARDEN_LAND_OAK.sums.includes(sum)) return _gdNo('Not that much');
  if (gardenLandOakInfo(m).state !== 'empty') return _gdNo('There are coins under it already');
  if (m.wallet.coins < sum) return _gdNo(`You have ${m.wallet.coins} coins`);
  return _gldPay('burying coins', `${sum} coins under the oak. Back in a week, with a little more`, { c: _gdCost(sum) }, [['ldo', { c: sum, at: Math.floor(m.now) }]], 'coins');
}
/** Dig them up: with the extra after a week, or just what you put in before that (nothing is ever lost). */
function gardenLandOakDig() {
  { const v = _gdvAsk('take', { uid: 'lf-oak' }); if (v) return v; }
  const m = gardenModel(), O = gardenLandOakInfo(m);
  if (O.state === 'empty') return _gdNo('Nothing buried');
  const back = O.state === 'ready' ? O.back : O.c;
  return _gldPay('digging up coins', `${back} coins from under the oak`, { c: _gdG().inf === 1 ? 0 : back, x: O.state === 'ready' ? 5 : 0 }, [['ldo', undefined]], 'coins');
}

/* ---------- collections ---------- */
function gardenLandCurioCount() { return GARDEN_LAND_CURIOS.filter(c => gardenHas('cur:' + c.id) > 0).length; }
function gardenLandSkyCount() { return GARDEN_LAND_SKY.filter(c => gardenHas('sky:' + c.id) > 0).length; }
function _gldNextCurio(seed) { const left = GARDEN_LAND_CURIOS.filter(c => gardenHas('cur:' + c.id) < 1); return left.length ? left[gardenHash('ld-cur|' + seed) % left.length] : null; }
/** The next reward on a list of [count, coins] not yet paid: {n, c, key} or null. */
function _gldMilestone(name, count) {
  const seen = _gdG().seen;
  for (const [n, c] of GARDEN_LAND_MILESTONES[name]) if (count >= n && !seen['ldp.' + name + '.' + n]) return { n, c, key: 'ldp.' + name + '.' + n };
  return null;
}
function gardenLandMilestoneTake(name, count) {
  const ms = _gldMilestone(name, count); if (!ms) return _gdNo('Nothing to collect yet');
  return _gldPay('a reward', `${ms.c} coins`, { c: ms.c, x: 20 }, [[ms.key, _gdToday()]], 'star');
}
/** Tonight's stars: the same on every device. */
function gardenLandSkyTonight(m) { return GARDEN_LAND_SKY[gardenHash('ld-sky|' + m.today) % GARDEN_LAND_SKY.length]; }
function gardenLandSkyLog() {
  { const v = _gdvAsk('take', { uid: 'lf-observatory' }); if (v) return v; }
  const f = gardenLandFeature('lf-observatory'), m = gardenModel(), info = gardenLandCollectInfo(f, m);
  if (!gardenLandOwnsFeature(f.id)) return _gdNo('Not here');
  if (!info.ready) return _gdNo(info.soon);
  const s = gardenLandSkyTonight(m), fresh = gardenHas('sky:' + s.id) < 1;
  return _gldPay('logging the stars', fresh ? `New in your star book: ${s.name}` : `${s.name} again, clear as anything`, { i: fresh ? { ['sky:' + s.id]: 1 } : {}, x: fresh ? 25 : 5 }, [[_gldKey(f.id), info.period]], 'star');
}
/** Garden points and stars: land, what you built, how many kinds grow, what you have placed. */
function gardenLandStars(m) {
  const kinds = new Set(m.plants.map(p => p.def.id)).size, placed = m.decor.filter(d => d.def.layer !== 'ground').length;
  const land = GARDEN_LAND_SECTIONS.filter(s => m.areas.includes(s.id)).length, built = GARDEN_LAND_FEATURES.filter(f => gardenLandOwnsFeature(f.id)).length;
  const pts = land + built * 2 + Math.min(40, kinds) + Math.min(30, Math.floor(placed / 2)) + gardenLandCurioCount();
  const stars = GARDEN_LAND_STAR_AT.filter(n => pts >= n).length;
  return { pts, stars, next: GARDEN_LAND_STAR_AT[stars] || 0, land, built, kinds, placed };
}
/** The maze's chest: full once a week. */
function gardenLandChest() {
  { const v = _gdvAsk('take', { uid: 'lf-chest' }); if (v) return v; }
  const m = gardenModel(), wk = _gdWeekFrom(m.today);
  if (!gardenLandOwnsFeature('lf-maze')) return _gdNo('Not here');
  if (_gdG().seen[_gldKey('lf-chest')] === wk) return _gdNo('Empty for now: it fills up again next week');
  const c = _gldInt('ld-chest|' + wk, 60, 120), cur = _gldNextCurio('chest|' + wk), i = _gdResolve({ 'seed:*rare': 1 }, 'chest|' + wk);
  if (cur) i['cur:' + cur.id] = 1;
  return _gldPay('opening the chest', `In the chest: ${c} coins, ${_gldItemName(Object.keys(_gdResolve({ 'seed:*rare': 1 }, 'chest|' + wk))[0])}${cur ? ` and ${cur.name.toLowerCase()}` : ''}`, { c, x: 15, i }, [[_gldKey('lf-chest'), wk]], 'gift');
}

/* ---------- things you find ---------- */
/** Every cell a find could be on, in a fixed order (a day's spot does not move when you buy land elsewhere). */
const _GLD_FINDS = { cells: null };
function _gldFindCells(ms) {
  if (_GLD_FINDS.cells) return _GLD_FINDS.cells;
  const B = _GLD_FINDS.job || (_GLD_FINDS.job = { y: 0, out: [] }), out = B.out, t0 = performance.now();   // (ms: a part of it only; null until it is whole)
  for (; B.y < GARDEN_WORLD.rows; B.y++) { if (ms && performance.now() - t0 > ms) return null; const y = B.y; for (let x = 0; x < GARDEN_WORLD.cols; x++) { const c = gardenLandCell(x, y); if (c && !c.pool && !c.solid && c.fam !== 'pond' && !(c.lane && y === 19)) out.push([x, y]); } }
  _GLD_FINDS.job = null; return (_GLD_FINDS.cells = out);
}
function _gldSpotOk(m, x, y) { if (String(gardenAreaAt(x, y, m.level.level)).startsWith('locked:') || gardenIsWater(x, y) || gardenIceAt(x, y) || gardenPropAt(x, y)) return false; const c = m.occ.get(x + ',' + y); return !(c && (c.plant || c.decor)); }
/** Today's dig spot: {x, y}, or null once it is dug. */
function gardenLandDigSpot(m) {
  if (_gdG().seen[_gldKey('dig')] === m.today || m.visit) return null;
  const cells = _gldFindCells(), rnd = gardenRand('ld-dig|' + m.today); if (!cells || !cells.length) return null;
  for (let i = 0; i < 60; i++) { const [x, y] = cells[Math.floor(rnd() * cells.length)]; if (_gldSpotOk(m, x, y)) return { x, y }; }
  return null;
}
function gardenLandDig() {
  { const v = _gdvAsk('take', { uid: 'dig' }); if (v) return v; }
  const m = gardenModel(), g = _gdG();
  if (g.seen[_gldKey('dig')] === m.today) return _gdNo('Nothing more here today');
  const rnd = gardenRand('ld-dig-find|' + m.today), r = rnd(), seen = [[_gldKey('dig'), m.today]];
  // the old key: from level 12, in a week or two of digging, for the walled garden
  if (m.level.level >= 12 && gardenHas('key:old') < 1) {
    const tries = (Number(g.seen['ld.keyn']) || 0) + 1;
    if (tries >= 4 || gardenHash('ld-key|' + m.today) % 4 === 0) return _gldPay('digging', 'An old iron key! There is a walled garden on the grove side with a rusty gate', { i: { 'key:old': 1 }, x: 15 }, seen, 'gift');
    seen.push(['ld.keyn', tries]);
  }
  const cur = r < 0.3 ? _gldNextCurio('dig|' + m.today) : null;
  if (cur) return _gldPay('digging', `You dug up ${cur.name.toLowerCase()}. ${cur.blurb}`, { i: { ['cur:' + cur.id]: 1 }, x: 6 }, seen, 'gift');
  if (r < 0.55) { const i = _gdResolve({ 'seed:*': 1 }, 'dig|' + m.today); return _gldPay('digging', `You dug up ${_gldItemName(Object.keys(i)[0])}`, { i, x: 3 }, seen, 'sprout'); }
  if (r < 0.65) return _gldPay('digging', 'You dug up a bag of good compost', { i: { fertiliser: 1 }, x: 3 }, seen, 'gift');
  const c = 5 + Math.floor(rnd() * 11);
  return _gldPay('digging', `You dug up ${c} coins`, { c, x: 3 }, seen, 'coins');
}
/** Today's forage (two at most, only in wild land of your own): [{i, x, y, item, name}]. */
function gardenLandForageSpots(m) {
  if (m.visit || m.level.level < 3) return [];
  const F = GARDEN_LAND_FORAGE[m.season], wild = GARDEN_LAND_SECTIONS.filter(s => m.areas.includes(s.id) && GARDEN_LAND_WILD.includes(s.kind) && s.cells && s.cells.length); if (!wild.length || !F) return [];
  const st = _gdG().seen[_gldKey('forage')], taken = st && st.d === m.today ? st.n || [] : [], out = [];
  for (let i = 0; i < 2; i++) {
    if (taken.includes(i)) continue;
    const rnd = gardenRand('ld-forage|' + m.today + '|' + i), s = wild[Math.floor(rnd() * wild.length)];
    for (let t = 0; t < 8; t++) { const c = s.cells[Math.floor(rnd() * s.cells.length)]; if (!c) continue; const [x, y] = c; if (_gldSpotOk(m, x, y)) { out.push({ i, x, y, item: F.item, name: F.name }); break; } }
  }
  return out;
}
function gardenLandForage(i) {
  { const v = _gdvAsk('take', { uid: 'forage' }); if (v) return v; }
  const m = gardenModel(), spot = gardenLandForageSpots(m).find(s => s.i === i); if (!spot) return _gdNo('Gone: come back tomorrow');
  const st = _gdG().seen[_gldKey('forage')], taken = st && st.d === m.today ? st.n || [] : [], items = { [spot.item]: 1 };
  const cur = gardenHash('ld-forage-c|' + m.today + i) % 6 === 0 ? _gldNextCurio('forage|' + m.today + i) : null;
  if (cur) items['cur:' + cur.id] = 1;
  return _gldPay('foraging', `You found ${spot.name}${cur ? ` and ${cur.name.toLowerCase()}` : ''}`, { i: items, x: 2 }, [[_gldKey('forage'), { d: m.today, n: taken.concat(i) }]], 'leaf');
}
/** The weekend cart: Saturdays and Sundays from level 6, three seeds and a decoration you might not have reached yet. [{key, name, price, bought}], or null when it is not here. */
function gardenLandCart(m) {
  if (m.visit || m.level.level < 6) return null;
  const dow = new Date(m.today + 'T12:00:00Z').getUTCDay();   // clock-ok: the weekday of an ISO day
  if (dow !== 0 && dow !== 6) return null;
  const wk = _gdWeekFrom(m.today), lim = m.level.level + 5, st = _gdG().seen[_gldKey('cart')], bought = st && st.w === wk ? st.b || [] : [];
  const seeds = _gdSeedPool(p => (p.rarity === 'uncommon' || p.rarity === 'rare') && (p.lv || 1) <= lim), decs = GARDEN_DECOR.filter(d => d.price > 0 && !d.craft && !d.unlock && (d.lv || 1) <= lim);
  const out = [], used = new Set();
  for (let i = 0; i < 3 && seeds.length; i++) { const id = seeds[gardenHash('ld-cart|' + wk + '|' + i) % seeds.length]; if (used.has(id)) continue; used.add(id); const p = gardenPlant(id); out.push({ key: 'seed:' + id, name: p.name + ' seed', price: Math.ceil((p.price || 40) * 1.5), bought: bought.includes('seed:' + id) }); }
  if (decs.length) { const d = decs[gardenHash('ld-cart-d|' + wk) % decs.length]; out.push({ key: 'decor:' + d.id, name: d.name, price: Math.ceil(d.price * 1.2), bought: bought.includes('decor:' + d.id) }); }
  return out;
}
function gardenLandCartBuy(key) {
  { const v = _gdvAsk('take', { uid: 'cart' }); if (v) return v; }
  const m = gardenModel(), list = gardenLandCart(m); if (!list) return _gdNo('The cart comes at the weekend');
  const row = list.find(r => r.key === key); if (!row) return _gdNo('Not on the cart this week');
  if (row.bought) return _gdNo('One of each, and that one has gone');
  if (m.wallet.coins < row.price) return _gdNo(`That costs ${row.price} coins: you have ${m.wallet.coins}`);
  const wk = _gdWeekFrom(m.today), st = _gdG().seen[_gldKey('cart')], b = st && st.w === wk ? st.b || [] : [];
  return _gldPay('buying from the cart', `${row.name}: yours`, { c: _gdCost(row.price), i: { [key]: 1 } }, [[_gldKey('cart'), { w: wk, b: b.concat(key) }]], 'store');
}

/* ---------- level ups ---------- */
/** New level: the trails it opens, and one line about what you can now buy. */
function gardenLandsTick(was, lv, moments) {
  for (const z of GARDEN_ZONES) {
    const at = typeof gardenZoneOpenLv === 'function' ? gardenZoneOpenLv(z) : z.lv; if (!(at > was && at <= lv)) continue;
    const gate = typeof gardenGateOf === 'function' ? gardenGateOf(z.n) : null, rule = gate && gardenGateRule(gate);
    if (gate && gardenHas('gate:' + gate.id) > 0) continue;   // (opened already, with its find)
    const who = rule && typeof WD_FOLK_ROW !== 'undefined' && WD_FOLK_ROW.get(rule.who);
    const said = gate && typeof wdFolkGateHelpLine === 'function' ? wdFolkGateHelpLine(gate.id) : '';   // (the helper's own words: 94-garden-wonder-1kin.js)
    moments.push({ kind: 'area', text: who ? (said ? `${who.name}: “${said}” ${z.name} is open.` : `${who.name} ${rule.help}: ${z.name} is open`) : `A gate has opened: ${z.name.toLowerCase()}`, icon: 'map-pin', area: z.id });
  }
  const vale = GARDEN_WORLD.v >= 4 && Array.isArray(gardenIslandData().regions);   // (the vale has none of the old garden's trails: "Orchard steps is open" at level 5 named a path that is not there)
  if (!vale) for (const t of GARDEN_LAND_TRAILS) if (!t.zn && t.lv > was && t.lv <= lv) moments.push({ kind: 'area', text: `${t.name} is open`, icon: 'footprints', area: t.id });
  const n = GARDEN_LAND_SECTIONS.filter(s => s.buy && s.lv > was && s.lv <= lv).length + GARDEN_LAND_FEATURES.filter(f => f.lv > was && f.lv <= lv && !f.prize).length;
  if (n && !(typeof gardenAlphaAll === 'function' && gardenAlphaAll())) moments.push({ kind: 'grant', text: `${n} new thing${n === 1 ? '' : 's'} at the land office`, icon: 'map-pin' });
}

/* ---------- the map's small secrets ---------- */
function gardenLandEggs() { return GARDEN_LAND_SIGHTS.filter(d => d.egg); }
function gardenLandEggFound(id) { return !!_gdG().seen['lde.' + id]; }
function gardenLandEggCount() { return gardenLandEggs().filter(d => gardenLandEggFound(d.id)).length; }
function gardenLandEgg(id) {
  { const v = _gdvAsk('take', { uid: id }); if (v) return v; }
  const d = gardenLandSight(id), m = gardenModel(); if (!d || !d.egg) return _gdNo('Nothing here');
  if (gardenLandEggFound(id)) return _gdNo('You have had what was there');
  const E = d.egg;
  if (E.tod && m.tod !== E.tod) return _gdNo(E.soon || 'Not now');
  const body = {}; let msg = E.found;
  if (E.c) body.c = E.c; if (E.x) body.x = E.x;
  if (E.curio) { const cur = _gldNextCurio('egg|' + id); if (cur) { body.i = { ['cur:' + cur.id]: 1 }; msg += `: ${cur.name.toLowerCase()}.`; } else { body.c = 10; msg += ': ten coins.'; } }
  return _gldPay('a find', msg, body, [['lde.' + id, m.today]], 'sparkles');
}

/* ---------- a save from the old world ----------
   The owner, 1 Nov 2026: "because the game is in alpha, if it means destroying existing gardens, that is fine." The map changed, so a cell in an old save means nothing. Once, the first time a save from
   an older world is seen: everything planted goes back as its seed and everything placed back in the bag, land and buildings are paid back in coins, and what was in a kettle or under the oak is paid out.
   Coins, level, XP, the books, gear and everything that is not a position stay. A short note says so.
   Two devices: every refund has its own ledger key, the same on both, so doing it twice adds nothing, and `seen.world` and `seen.worldAt` sync. What another device's copy brings back later (a plant from
   before the move, by its date, or one on a cell where nothing can grow now) goes back to the bag the same way, by the same key. */
/* Starter cells (the oak, the first sprouts, the stones and sign, the early gift) were authored on the v3 island, whose bed
   starts at (15, 13) and whose arrival is (22, 17). gardenStarterCell moves one onto the island in use: a bed cell keeps its
   place in the bed (v4: + 25, + 35), anything else keeps its place from the arrival (v4: + 26, + 36, the same projection the
   node migration adapter uses for old saves, lib/garden-island-adapter.mjs). On the v3 island both offsets are zero. */
const _GD_STARTER_V3 = _gdF({ bed: _gdF({ x: 15, y: 13 }), start: _gdF({ x: 22, y: 17 }) });
function gardenStarterCell(x, y, from) {
  const A = GardenIslandLayout.data.anchors || {}, to = from === 'bed' ? A.bed : A.start, base = _GD_STARTER_V3[from === 'bed' ? 'bed' : 'start'];
  const p = to ? { x: x - base.x + to.x, y: y - base.y + to.y } : { x, y }, cells = GARDEN_WORLD.v >= 6 && from === 'bed' && GardenIslandLayout.data.sectionCells['lc-front-bed'];
  if (cells && !cells.some(c => c[0] === p.x && c[1] === p.y)) { const q = cells.filter(c => c[1] < p.y).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0]; if (q) return { x: q[0], y: q[1] }; }   // (the bed's corners are rounded off on map 6)
  return p;
}
const GARDEN_LAND_HEART = _gdF((GardenIslandLayout.data.anchors && GardenIslandLayout.data.anchors.heart) ? { x: GardenIslandLayout.data.anchors.heart.x, y: GardenIslandLayout.data.anchors.heart.y } : { x: 16, y: 13 });   // world cells: the old oak, at the back of the front bed (the island's own anchor)
function _gldBackToBag(g, uid, pl, today) {
  const def = gardenPlant(pl.p), key = 'wv2.p.' + uid;
  if (def && !g.led[key]) g.led[key] = { d: today, k: 'wv', i: { ['seed:' + def.id]: 1 } };
  delete g.plants[uid];
}
function gardenWorldReady() {
  const g = _gdG();
  if(GARDEN_WORLD.v<3||!g.since)return true;
  if(Number(g.seen.world)!==GARDEN_WORLD.v)return false;
  if(g.seen.worldLayout===GARDEN_WORLD.lh)return true;
  const mechanics=typeof GardenIslandLayout!=='undefined'&&GardenIslandLayout.data.mechanics;
  return GARDEN_WORLD.v===3&&GARDEN_WORLD.lh==='c34545b986e497d5d9df5d51'&&g.seen.worldLayout==='94f5b2dbe4dce765cafb2b40'&&mechanics?.revision===1&&mechanics.predecessorLayout==='94f5b2dbe4dce765cafb2b40'&&mechanics.contract==='optional-side-pier-walk-cover-v1';
}
/** A garden from an earlier map moves onto this one, once, with everything it holds (lib/garden-move.mjs, embedded with the layout):
 * a bed keeps its arrangement in its own section, and what finds no room waits whole in the bag. The same on every device, so two of
 * them agree. The server checks that nothing is missing and keeps a copy of the garden as it was. */
function gardenMoveHere() {
  // Only the page does this: Node readers (MCP, agents) never write the garden.
  if (typeof document === 'undefined' || typeof state === 'undefined' || !state || typeof window.gardenMoveToVale !== 'function') return false;
  const g = _gdG(); if (!g.since || gardenWorldReady() || _gd.movedFor === GARDEN_WORLD.lh && _gd.moves > 3) return false;   // (an earlier copy may come back, from another device or because the save was refused: then it moves again, a few times at most)
  _gd.movedFor = GARDEN_WORLD.lh; _gd.moves = (_gd.moves || 0) + 1; const old = [Number(g.seen.world) || 1, g.seen.worldLayout];
  const r = window.gardenMoveToVale(g, GardenIslandLayout, { plant: gardenPlant, decor: gardenDecor, feature: id => GARDEN_LAND_FEATURES.find(f => f.id === id) || GARDEN_PROPS.find(p => p.id === id) });
  if (!r) return false;
  state.garden = r.garden; _gdG(); _gd.undo = [];
  // you stand where you stood, on the same ground (underground, overhead or never saved: the start)
  let at = null; try { const q = typeof GW_POS_KEY !== 'undefined' && old[0] >= 3 && JSON.parse(localStorage.getItem(GW_POS_KEY + '.v' + old[0] + '.' + old[1]) || 'null'); if (q && !q.pl) at = r.to(q.x, q.y); } catch (e) { /* the start */ }
  if (!at) at = { x: GARDEN_WORLD.start.x + 0.5, y: GARDEN_WORLD.start.y + 0.5 };
  if (typeof _gw !== 'undefined') { _gw.placed = false; _gw.px = at.x; _gw.py = at.y; _gw.path = []; }
  if (typeof GW_POS_KEY !== 'undefined') { try { localStorage.removeItem(GW_POS_KEY); localStorage.setItem(GW_POS_KEY + '.v' + GARDEN_WORLD.v + '.' + GARDEN_WORLD.lh, JSON.stringify({ wv: GARDEN_WORLD.v, lh: GARDEN_WORLD.lh, x: at.x, y: at.y })); } catch (e) { /* private mode */ } }
  _gdSave(); if (typeof schedulePersist === 'function') schedulePersist(0);   // (at once: what is saved is the move itself, before anything is done in the garden)
  if (_gd.moves > 1 && /^garden/.test(String(state.view || '')) && typeof render === 'function') setTimeout(render, 0);
  gardenMoveNote();
  return true;
}
/** The garden is drawn and nothing is over it (the opening splash, a loading note): a note shown now is seen. */
function gardenShownNow() {
  const sp = typeof document !== 'undefined' && document.getElementById('od-splash'), covered = sp && sp.isConnected && !sp.classList.contains('is-out') && !sp.classList.contains('is-skip');
  return !covered && typeof GardenNative !== 'undefined' && !!(GardenNative.isReady ? GardenNative.isReady() : GardenNative.status().ready);
}
/** One short note per device, the first time it shows a garden that has moved here. */
function gardenMoveNote() {
  const g = _gdG(), key = 'gd-move-note:' + GARDEN_WORLD.v;
  if (_gd.moveNoted || typeof document === 'undefined' || !g.seen || !g.seen['world' + GARDEN_WORLD.v + '.from']) return;
  _gd.moveNoted = true;
  try { if (localStorage.getItem(key)) return; } catch (e) { /* private mode: once per page */ }
  // (marked as seen only once it is on screen: the move runs while the app is still starting, when the home page
  // asks the garden for its numbers, and a toast then had nowhere to go, so the note was used up unseen)
  const seen = () => { try { localStorage.setItem(key, '1'); } catch (e) { /* private mode */ } };
  // Over the garden when it is open (an app toast sits under the full-screen garden and is never seen); wait for the garden
  // to open, a few minutes at most; then the app's own toast, once the app can show one.
  const bag = Number((g.seen['world' + GARDEN_WORLD.v + '.counts'] || {}).packed) || 0;
  const msg = 'Fleetwater Vale is a much bigger place now. Your garden has moved with you, beds and all.' + (bag ? ` ${bag} thing${bag === 1 ? ' is' : 's are'} in your bag, waiting for a new spot.` : '');
  let tries = 0;
  const shown = gardenShownNow;
  const say = () => {
    // held over the garden's passing notes for twelve seconds (as a plain message the walking hint and the welcome replaced
    // it at once, so nobody saw it), and kept in the recent list
    if (shown() && typeof gardenMessageHold === 'function' && typeof _gmsgWhere === 'function' && _gmsgWhere()) {
      seen(); gardenMessageHold('garden-moved', msg, { urgent: true }); setTimeout(() => gardenMessageDrop('garden-moved'), 12000);
      if (typeof _toastRemember === 'function') _toastRemember(msg, '', 'sprout');
      return;
    }
    if (shown() && typeof gardenMessage === 'function' && gardenMessage(msg, { icon: 'sprout', ms: 12000, log: true })) { seen(); return; }
    if (++tries < 360) { setTimeout(say, 1000); return; }
    if (typeof toast === 'function' && document.getElementById('toast-host')) { seen(); toast(msg, { icon: 'sprout' }); }
  };
  say();
}
function gardenWorldCheck() {
  const g = _gdG(); if (!g.since) return;
  // Island relocation is an explicit backed-up migration. Neither the old
  // refund conversion nor its later worldAt deletion sweep may touch v3.
  // Layout 6: a garden saved on an earlier map moves here whole, once.
  if (GARDEN_WORLD.v >= 6 && !gardenWorldReady() && gardenReady()) gardenMoveHere();
  else if (GARDEN_WORLD.v >= 6 && g.seen['world' + GARDEN_WORLD.v + '.from']) gardenMoveNote();   // (it moved on another of your devices)
  if (GARDEN_WORLD.v >= 3) { _gd.worldPending = !gardenWorldReady(); return; }
  if ((Number(g.seen.world) || 1) >= GARDEN_WORLD.v) {
    // (keep it cheap: once per change to the garden)
    if (_gd.worldRev === _gd.rev || !g.seen.worldAt) return;
    _gd.worldRev = _gd.rev;
    const at = Number(g.seen.worldAt), today = _gdToday(); let n = 0;
    for (const [uid, pl] of Object.entries(g.plants)) {
      const def = pl && gardenPlant(pl.p); if (!def || def.special === 'heart') continue;
      const c = gardenLandCell(pl.x, pl.y);
      if (Number(pl.t) < at || (c && (c.solid || c.trail || c.lane || c.green))) { _gldBackToBag(g, uid, pl, today); n++; }
    }
    for (const [uid, d] of Object.entries(g.decor)) if (d && Number(d.at) < at) { delete g.decor[uid]; n++; }
    if (n) { _gd.rev++; _gd.memoKey = ''; _gd.walletKey = ''; if (typeof saveUI === 'function') saveUI(); }
    return;
  }
  if (!gardenReady()) return;
  const now = _gdNow(), today = _gdToday(), items = gardenWallet().items, inf = g.inf === 1;
  for (const [uid, pl] of Object.entries(g.plants)) {
    const def = pl && gardenPlant(pl.p);
    if (def && def.special === 'heart') { pl.x = GARDEN_LAND_HEART.x; pl.y = GARDEN_LAND_HEART.y; continue; }
    if (def) _gldBackToBag(g, uid, pl, today); else delete g.plants[uid];
  }
  for (const [uid, d] of Object.entries(g.decor)) {   // (what is placed comes off the bag's count by being placed: taking it up is all it takes)
    if (d && d.own && typeof _gdDecorBack === 'function') { try { _gdDecorBack(d, false); } catch (e) { /* it stays with you, then */ } }
    delete g.decor[uid];
  }
  for (const k of Object.keys(items)) {
    if (!(items[k] > 0)) continue;
    const land = k.startsWith('land:') ? gardenArea(k.slice(5)) : null, feat = k.startsWith('feat:') ? gardenLandFeature(k.slice(5)) : null;
    if (k.startsWith('land:')) g.led['wv2.land.' + k.slice(5)] = { d: today, k: 'wv', c: inf || !land ? 0 : (land.buy || 0) * items[k], i: { [k]: -items[k] } };
    else if (feat && feat.does !== 'boots') g.led['wv2.feat.' + feat.id] = { d: today, k: 'wv', c: inf ? 0 : feat.cost * items[k], i: { [k]: -items[k] } };   // (the boots are not on the map)
  }
  for (const k of Object.keys(g.seen)) if (k.startsWith('ldm.')) { const st = g.seen[k]; if (st && Number(st.pay) > 0) g.led['wv2.' + k] = { d: today, k: 'wv', c: Number(st.pay) }; delete g.seen[k]; }
  { const st = g.seen.ldo; if (st && Number(st.c) > 0) g.led['wv2.ldo'] = { d: today, k: 'wv', c: inf ? 0 : Number(st.c) }; delete g.seen.ldo; }
  g.seen.world = GARDEN_WORLD.v; g.seen.worldAt = Math.floor(now); g.seen.worldMoved = today;
  _gd.undo = []; _gd.rev++; _gd.memoKey = ''; _gd.walletKey = '';
  if (typeof _gw !== 'undefined') { _gw.placed = false; _gw.px = GARDEN_WORLD.start.x + 0.5; _gw.py = GARDEN_WORLD.start.y + 0.5; _gw.path = []; }
  if (typeof GW_POS_KEY !== 'undefined') { try { localStorage.removeItem(GW_POS_KEY); } catch (e) { /* private mode */ } }
  if (typeof saveUI === 'function') saveUI();
  gardenRepaintSoon();
}
