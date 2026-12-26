/* ============================================================
   FOLK TO PLAY WITH, the rest of Phase 3 (the p3folk plan): the rules. PURE: tables and small deciders, no page, no DOM, no clock of its
   own, nothing called at load, so tools can load it in node. It sorts after the folk3 rules and before every wonder file.

   WHAT THE FOLK DO ON A SPECIAL DAY IS DATA. The planner (94-garden-folk-0rules.js valeFolkPlanAll) asks folk3's valeWeekBlock for every
   villager's block, and valeWeekBlock asks valeP3Block first (hook H1). valeP3Block reads only the date and the day's THINGS: this lane's
   runtime (94-garden-wonder-p3folk-0base.js gardenP3Things) lays out, once a day, places of its own kinds for the folk (a seat at the harvest
   table, a warm spot by the midsummer fire, a place in the ring at a birthday party, a chore's site), each naming who it is for and in which
   blocks (`p3: { who, blocks, act, w, mix }`). The planner then books them like any bench (valeWeekAct -> valeP3Act, hook H2). Nothing names
   a place (rule 17): a layout with no plaza, no water or no house simply has no such things, and the day is an ordinary day.

     P3_POSES                 the poses this lane adds (VF3_POSE_CLS rows, hook H5; 94-garden-wonder-p3folk-0base.js adds them to the drive's cache)
     P3_ACTS                  what each kind of place of this lane is for: { act, clip, d: [min, max] minutes }
     valeP3Block(row, blk, ctx)   this villager's choices for a block on a special day, or null (their own routine and folk3's week stand)
     valeP3Act(id)            the activity row for a 'p3:<what>:<who>' id: a query for this lane's things by kind, like any bench
     P3_FAV / P3_BDAY / P3_KEEP / P3_BUILD_USE / P3_CHORES / P3_SWAP / P3_GAME_FOLK   the lane's tables
     p3MonthDay(iso) / p3DayNum(iso) / p3DaysTo(iso, md) / p3Weekday(iso)   date helpers
     p3RumourNext / p3RumourStage / p3RumourLive / p3RumourDue   the rumour mill: who carries it on, how far it has got
   ============================================================ */
/** The poses this lane adds (each also a VF3_POSE_CLS row, so the runner draws it and friends get it as the pose word). */
const P3_POSES = Object.freeze(['give', 'heave', 'turn', 'net', 'stack', 'sing', 'toast', 'tell', 'reach', 'hat', 'conduct', 'count2', 'jump', 'umbrella', 'angel', 'perch', 'curl', 'greet',
  'hatup', 'potted', 'reedup', 'brolly']);   // (the Moments book: a hat held up for a leaf, a flowerpot worn, a reed lifted for the frogs, an umbrella held over a friend)
/** What each kind of place this lane lays out is for. act: the stand's act (the planner's query asks for it); clip: the pose there. */
const P3_ACTS = Object.freeze({
  fseat: Object.freeze({ act: 'sit', clip: 'sit', d: [70, 220] }),      // at the harvest supper's long table
  fwarm: Object.freeze({ act: 'warm', clip: 'warm', d: [40, 160] }),    // round the midsummer fire
  fbank: Object.freeze({ act: 'watch', clip: 'idle', d: [30, 120] }),   // on the bank on lantern night
  party: Object.freeze({ act: 'watch', clip: 'idle', d: [40, 140] }),   // in the ring at a birthday party, at dusk
  stroll: Object.freeze({ act: 'look', clip: 'idle', d: [12, 28] }),    // a stroll round your garden, stopped at something you made
  // at a chore's site, working (each chore's own pose: P3_CHORES)
  cwall: Object.freeze({ act: 'chore', clip: 'heave', d: [90, 300] }), cbrook: Object.freeze({ act: 'chore', clip: 'net', d: [90, 300] }),
  cpress: Object.freeze({ act: 'chore', clip: 'turn', d: [90, 300] }), clogs: Object.freeze({ act: 'chore', clip: 'stack', d: [90, 300] }),
});
/* ---------- dates (clock-ok: calendar arithmetic on ISO days, never the clock) ---------- */
function p3MonthDay(iso) { return String(iso || '').slice(5, 10); }
function p3DayNum(iso) { const t = Date.parse(String(iso || '').slice(0, 10) + 'T12:00:00Z'); return Number.isFinite(t) ? Math.floor(t / 86400000) : 0; }   // clock-ok: a day number from an ISO day
function p3Weekday(iso) { const t = Date.parse(String(iso || '').slice(0, 10) + 'T12:00:00Z'); return Number.isFinite(t) ? new Date(t).getUTCDay() : 0; }   // clock-ok: the weekday of an ISO day
/** Days from iso until the next `md` ('MM-DD'): 0 on the day itself, at most 365. */
function p3DaysTo(iso, md) {
  const s = String(iso || '').slice(0, 10), y = Number(s.slice(0, 4)); if (!y || !/^\d\d-\d\d$/.test(md)) return 999;
  const now = p3DayNum(s);
  for (const yy of [y, y + 1]) { const n = p3DayNum(yy + '-' + md); if (n >= now) return n - now; }
  return 999;
}
/** The day a keepsake build's or a stroll's weighting takes from (the same on every device). */
function p3Seed(a, b) { return typeof valeHash === 'function' ? valeHash(String(a) + '|' + String(b)) : 0; }
/* ---------- everyone's favourite dish (step 2): the dish's id in GP_DISHES; the words are in 94-garden-p3folk-1words.js ---------- */
const P3_FAV = Object.freeze({ pip: 'fish-pie', quince: 'custard', tam: 'big-stew', bramble: 'baked-fish', thistle: 'broth', wick: 'pancakes', angler: 'omelette', hollin: 'bread', perpetua: 'petal-salad' });
/* ---------- villager birthdays (step 5): fixed days (a birthday is no season, so the south keeps them); none in Thistle's winter sleep, none
   19-24 December or on 1 January (the winter's days), and never 3 October for the angler. wants: what makes the right present (a tag
   p3PresentTag reads); from: the friend who lets the hint slip the week before (alt: when that one is not in the vale). ---------- */
const P3_BDAY = Object.freeze({
  pip: Object.freeze({ d: '05-14', wants: 'fish', from: 'bramble' }),
  quince: Object.freeze({ d: '04-21', wants: 'flower', from: 'thistle' }),
  tam: Object.freeze({ d: '11-09', wants: 'stone', from: 'thistle' }),
  bramble: Object.freeze({ d: '02-23', wants: 'bug', from: 'pip' }),
  thistle: Object.freeze({ d: '08-30', wants: 'veg', from: 'tam' }),
  wick: Object.freeze({ d: '12-03', wants: 'bug', from: 'quince' }),
  angler: Object.freeze({ d: '07-19', wants: 'honey', from: 'hollin', alt: 'pip' }),
  hollin: Object.freeze({ d: '01-27', wants: 'seed', from: 'angler' }),
  perpetua: Object.freeze({ d: '06-06', wants: 'herb', from: 'quince' }),
});
/** Whose birthday it is on an ISO day ('' : nobody's). */
function p3BirthdayOn(iso) { const md = p3MonthDay(iso); for (const id of Object.keys(P3_BDAY)) if (P3_BDAY[id].d === md) return id; return ''; }
/** The tag an item answers to for a present (crops by their cooking tag, fish, bugs, honey, a good stone, a seed packet). */
function p3PresentTag(item, ingTag) {
  const s = String(item || '');
  if (s === 'honey') return 'honey';
  if (s === 'mat:stone') return 'stone';
  if (/^bug:/.test(s)) return 'bug';
  if (/^seed:/.test(s)) return 'seed';
  if (/^fish:/.test(s)) return 'fish';
  return ingTag || '';
}
/* ---------- friendship keepsakes (step 4): at each friendship step a villager brings something of theirs to your door. Step 3 stays
   folk's own WK_KEEPSAKE for the seven who have one (given in the talk); Hollin and Perpetua, whose talk never gives one, bring theirs too.
   Step 4 is a small build they really use (P3_BUILD_USE). Every id is a GARDEN_DECOR row (94-garden-0catalog.js). ---------- */
const P3_KEEP = Object.freeze({
  tam: Object.freeze({ 1: 'p3-lucky-trowel', 2: 'p3-worm-jar', 4: 'p3-molehill-door' }),
  wick: Object.freeze({ 1: 'p3-spare-quill', 2: 'p3-star-chart', 4: 'p3-owl-perch' }),
  quince: Object.freeze({ 1: 'p3-honey-saying', 2: 'p3-bee-bath', 4: 'p3-bee-bole' }),
  pip: Object.freeze({ 1: 'p3-river-stone', 2: 'p3-paddle-post', 4: 'p3-otter-chute' }),
  bramble: Object.freeze({ 1: 'p3-compass-post', 2: 'p3-map-case', 4: 'p3-map-table' }),
  thistle: Object.freeze({ 1: 'p3-soup-ladle', 2: 'p3-frog-stone', 4: 'p3-leaf-house' }),
  angler: Object.freeze({ 1: 'p3-float-jar', 2: 'p3-net-hoop', 4: 'p3-rod-rest' }),
  hollin: Object.freeze({ 1: 'p3-chopping-block', 2: 'p3-wedge-and-maul', 3: 'p3-whittled-spoon', 4: 'p3-log-bench' }),
  perpetua: Object.freeze({ 1: 'p3-post-satchel', 2: 'p3-shell-planter', 3: 'p3-letter-rack', 4: 'p3-little-postbox' }),
});
/** The lowest friendship step above `had` that has a keepsake from this lane for this villager (0: none due). */
function p3KeepDue(id, heart, had) { const K = P3_KEEP[id]; if (!K) return 0; for (let h = (had | 0) + 1; h <= (heart | 0); h++) if (K[h]) return h; return 0; }
/** How each villager uses their build: its kind (GARDEN_KINDS row, 94-garden-zz-7act-0kinds.js), the blocks and seasons they go, the pose
 *  there (sit: on it, at the stand's seat height in H), where they stand relative to its drawn footprint (u: a share of its drawn width
 *  from its middle; dy: cells in front of its foot), the weight against their own routine, and whether it must stand by water. The
 *  runtime lays a place out by each one you put out (gardenP3Things), so the planner books it like any bench. */
const P3_BUILD_USE = Object.freeze({
  wick: Object.freeze({ kind: 'p3-perch', blocks: Object.freeze(['night', 'evening']), clip: 'sit', u: 0, dy: 0.04, seat: 2.15, w: 3, d: [40, 140] }),
  bramble: Object.freeze({ kind: 'p3-map-table', blocks: Object.freeze(['afternoon']), clip: 'read', u: 0, dy: 0.55, w: 3, d: [30, 90], dry: 1 }),
  hollin: Object.freeze({ kind: 'p3-log-bench', blocks: Object.freeze(['dawn']), clip: 'sit', u: -0.22, dy: 0.08, seat: 0.4, w: 4, d: [30, 90] }),
  thistle: Object.freeze({ kind: 'p3-leaf-house', blocks: Object.freeze(['afternoon']), seasons: Object.freeze(['autumn']), clip: 'curl', u: 0.62, dy: 0.18, w: 4, d: [40, 120] }),
  pip: Object.freeze({ kind: 'p3-chute', blocks: Object.freeze(['morning']), clip: 'jump', u: -0.6, dy: 0.1, w: 2, d: [15, 40], wet: 1 }),
  angler: Object.freeze({ kind: 'p3-rod-rest', blocks: Object.freeze(['dusk', 'evening']), clip: 'fish', u: 0.75, dy: 0.12, w: 3, d: [40, 120], wet: 1 }),
  quince: Object.freeze({ kind: 'p3-bee-bole', blocks: Object.freeze(['morning']), seasons: Object.freeze(['spring', 'summer']), clip: 'count2', u: 0.7, dy: 0.3, w: 3, d: [20, 60], dry: 1 }),
  tam: Object.freeze({ kind: 'p3-molehill', blocks: Object.freeze(['morning']), clip: 'dig', u: 0.62, dy: 0.12, w: 3, d: [20, 60] }),
  perpetua: Object.freeze({ kind: 'p3-postbox', blocks: Object.freeze(['morning', 'midday']), clip: 'idle', u: 0.7, dy: 0.2, w: 2, d: [6, 14] }),
});
/* ---------- seasonal chores you can join (step 8): who, when (season, weekdays 0 Sunday .. 6 Saturday, blocks), the pose they work in,
   what a round gives (each person's own computer, once a day a chore), and the first-time thing for your garden. alt: who does it when
   the first is not in the vale. ---------- */
const P3_CHORES = Object.freeze({
  wall: Object.freeze({ id: 'wall', who: 'bramble', season: 'spring', days: Object.freeze([2, 5]), blocks: Object.freeze(['morning', 'afternoon']), pose: 'heave', gift: Object.freeze({ 'mat:stone': 2 }), first: 'p3-mason-stone', n: 5 }),
  brook: Object.freeze({ id: 'brook', who: 'pip', season: 'summer', days: Object.freeze([1, 4]), blocks: Object.freeze(['morning']), pose: 'net', gift: Object.freeze({ fertiliser: 1 }), first: 'p3-toy-duck', n: 8 }),
  press: Object.freeze({ id: 'press', who: 'quince', season: 'autumn', days: Object.freeze([1, 4]), blocks: Object.freeze(['afternoon']), pose: 'turn', gift: Object.freeze({ apples: 2 }), first: 'p3-cider-jug', n: 8 }),
  logs: Object.freeze({ id: 'logs', who: 'hollin', alt: Object.freeze(['tam', 'bramble']), season: 'winter', days: Object.freeze([2, 6]), blocks: Object.freeze(['morning']), pose: 'stack', gift: Object.freeze({ 'mat:timber': 2 }), first: 'p3-log-stack', n: 8 }),
});
const P3_CHORE_IDS = Object.freeze(Object.keys(P3_CHORES));
/** The chore on today for a season and weekday, or null. */
function p3ChoreToday(season, weekday) { for (const id of P3_CHORE_IDS) { const C = P3_CHORES[id]; if (C.season === season && C.days.includes(weekday)) return C; } return null; }
/** The engine's games this lane plays: the villager who does each chore (valeGamePlays asks this first, hook H6). */
const P3_GAME_FOLK = Object.freeze({
  bramble: Object.freeze({ wall: 1, logs: 1, fire: 1 }), pip: Object.freeze({ brook: 1, fire: 1 }), quince: Object.freeze({ press: 1, fire: 1 }), hollin: Object.freeze({ logs: 1, fire: 1 }), tam: Object.freeze({ logs: 1, fire: 1 }),
  thistle: Object.freeze({ fire: 1 }), wick: Object.freeze({ fire: 1 }), angler: Object.freeze({ fire: 1 }), perpetua: Object.freeze({ fire: 1 }),   // (campfire stories: anyone who is up sits by a fire)
});
/* ---------- swap-jobs day, 1 April (step 9): everyone does someone else's job, badly. Hollin is unswapped ("nobody wanted mine"). ---------- */
const P3_SWAP_DAY = '04-01';
const P3_SWAP = Object.freeze({ pip: 'bramble', bramble: 'pip', tam: 'quince', quince: 'tam', angler: 'perpetua', perpetua: 'angler', thistle: 'wick', wick: 'thistle' });
/** What each one carries on swap day: the other's thing (drawn by the prop hook from the day). */
const P3_SWAP_PROP = Object.freeze({ pip: 'maproll', bramble: 'rod', tam: 'jar', quince: 'spade', angler: 'satchel', perpetua: 'rod', thistle: 'lantern', wick: 'spoon' });
/* ---------- the rumour mill (step 3): what you did goes round the vale and comes back stranger. Told at a vale minute (day number * 1440 +
   the minute), it hops every P3_RUMOUR_HOP minutes to someone who gets on with the last one to carry it, at most P3_RUMOUR_MAX times, and
   after P3_RUMOUR_LIFE minutes it is old news. Only garden happenings travel (a fish, a bug, a find on the shore, a game won, the prize
   vegetable), never anything from the dashboard. ---------- */
const P3_RUMOUR_KINDS = Object.freeze(['fish', 'bug', 'dig', 'win', 'veg']);
const P3_RUMOUR_HOP = 90, P3_RUMOUR_MAX = 4, P3_RUMOUR_LIFE = 1440;
/** The next one to carry a rumour (r: { k, id, d, by, h: [carriers so far] }), from those in the vale today: someone 'close' with the last
 *  carrier first, else anyone 'warm' (never 'no' or 'cold'), in an order seeded by the rumour, so every device picks the same. '' : nobody. */
function p3RumourNext(r, here) {
  if (!r || !r.by || !Array.isArray(here)) return '';
  const chain = [r.by].concat(Array.isArray(r.h) ? r.h : []), last = chain[chain.length - 1];
  if (chain.length - 1 >= P3_RUMOUR_MAX) return '';
  const rel = (a, b) => (typeof valeFolkRel === 'function' ? valeFolkRel(a, b) : 'warm');
  const rank = (id) => p3Seed('p3rm|' + r.k + '|' + r.id + '|' + r.d + '|' + chain.length, id);
  const c = here.filter(id => !chain.includes(id)).map(id => ({ id, v: rel(last, id), s: rank(id) })).filter(o => o.v === 'close' || o.v === 'warm');
  c.sort((a, b) => ((a.v === 'close' ? 0 : 1) - (b.v === 'close' ? 0 : 1)) || (a.s - b.s));
  return c.length ? c[0].id : '';
}
/** How far it has gone: the stage (0 your own words, 1 to 3 stranger and stranger) and whether it is still news at this vale minute. */
function p3RumourStage(r) { return Math.min(3, Array.isArray(r && r.h) ? r.h.length : 0); }
function p3RumourLive(r, nowAbs) { return !!r && Number.isFinite(r.t) && nowAbs - r.t >= 0 && nowAbs - r.t <= P3_RUMOUR_LIFE; }
/** Hops due by now (a whole number: how many P3_RUMOUR_HOP spans since it was told, inside its life). */
function p3RumourDue(r, nowAbs) { if (!p3RumourLive(r, nowAbs)) return Math.min(P3_RUMOUR_MAX, Math.floor(P3_RUMOUR_LIFE / P3_RUMOUR_HOP)); return Math.min(P3_RUMOUR_MAX, Math.floor((nowAbs - r.t) / P3_RUMOUR_HOP)); }
/* ---------- the planner's hooks ---------- */
/** This lane's things in the day's list, read once per planner context: { byWho: Map(villager -> [things for them]) }. */
function _p3ThingsOf(ctx) {
  if (!ctx || !ctx.things) return null;
  if (ctx._p3k !== undefined) return ctx._p3k;
  const byWho = new Map();
  for (const t of ctx.things) {
    const P = t && t.p3; if (!P || !t.kit) continue;
    const who = Array.isArray(P.who) ? P.who : [P.who];
    for (const id of who) { if (!byWho.has(id)) byWho.set(id, []); byWho.get(id).push(t); }
  }
  ctx._p3k = { byWho };
  return ctx._p3k;
}
/** A villager's choices for a block on a special day (null: their own routine and folk3's week stand). In order: a folk3 kit out for
 *  this block (the market, the fair) always wins; asleep blocks are never touched; then a place of this lane laid out for them today (the
 *  supper, the fire, the bank, a birthday party, a chore, a stroll), their own birthday (at their door), swap-jobs day (the other's routine),
 *  and their keepsake build (a weighted choice among their own things). Pure: the date, the season, the weekday and the day's things. */
function valeP3Block(row, blk, ctx) {
  if (!row || !ctx) return null;
  const own = (typeof VALE_ROUTINES !== 'undefined' && VALE_ROUTINES[row.routine] && VALE_ROUTINES[row.routine][blk]) || [];
  if (own.length && own.every(c => c[0] === 'sleep')) return null;   // (asleep: a night owl by day, anyone at night)
  if (typeof _vyKitOf === 'function') { const K = _vyKitOf(ctx); if (K && K.row && K.row.blocks.includes(blk)) return null; }   // (folk3's market or fair has this block)
  const awake = own.filter(c => c[0] !== 'sleep');
  // a place laid out for them today, in this block (the highest `pri` first)
  const T = _p3ThingsOf(ctx), mine = T && T.byWho.get(row.id);
  const md = p3MonthDay(ctx.day), away = !!(ctx.away && ctx.away.has && ctx.away.has(row.id));
  // their birthday: by their door all morning, afternoon and dusk, greeting callers (the party comes to them at dusk)
  const B = P3_BDAY[row.id];
  if (B && B.d === md && !away && ctx.home && (blk === 'morning' || blk === 'afternoon' || blk === 'dusk')) return [['p3:bday:' + row.id, 10]];
  if (mine && mine.length) {
    let best = null;
    for (const t of mine) {
      const P = t.p3; if (!P.blocks || !P.blocks.includes(blk) || !P.act) continue;
      if (P.seasons && !P.seasons.includes(ctx.season)) continue;
      if (P.dry && ctx.rain) continue;
      if (!best || (P.pri || 0) > (best.p3.pri || 0)) best = t;
    }
    if (best) { const P = best.p3, out = [[P.act, P.w || 10]]; return P.mix ? out.concat(awake) : out; }
  }
  // swap-jobs day: the other's round, found near their own home (Hollin keeps his own)
  if (md === P3_SWAP_DAY && P3_SWAP[row.id]) {
    const other = typeof VALE_FOLK_ROW !== 'undefined' ? VALE_FOLK_ROW.get(P3_SWAP[row.id]) : null;
    const theirs = other && VALE_ROUTINES[other.routine] && VALE_ROUTINES[other.routine][blk];
    const ok = (theirs || []).filter(c => c[0] !== 'sleep' && c[0] !== 'home');
    if (ok.length) return ok;
  }
  return null;
}
/** The activity row for one of this lane's ids (the planner asks for ids it does not know: hook H2). Each asks for this lane's things by
 *  kind (one thing a person, so the booking puts one villager on each), or for a keepsake build by its kind, like any bench. */
function valeP3Act(id) {
  const s = String(id || '');
  let m = /^p3:([a-z]+):([a-z]+)$/.exec(s);
  if (m) {
    if (m[1] === 'bday') return { q: { home: true, porch: true }, d: [60, 300], clip: 'greet' };   // (their own door: the planner's porch stand)
    if (m[1] === 'bu') { const U = P3_BUILD_USE[m[2]]; return U ? { q: { kinds: ['p3-bu-' + m[2]], acts: ['use'] }, d: U.d.slice(), clip: U.clip } : null; }   // (their keepsake build)
    const A = P3_ACTS[m[1]]; if (!A) return null;
    return { q: { kinds: ['p3-' + m[1] + '-' + m[2]], acts: [A.act] }, d: A.d.slice(), clip: A.clip };
  }
  return null;
}
