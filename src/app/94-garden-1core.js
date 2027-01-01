/* ============================================================
   GARDEN, the engine (2.18, agent 'garden-engine'): state, growth, care, the
   economy, actions with Undo, the 2.16 migration, snapshots, the tick.
   Catalogue and art contract: 94-garden-0catalog.js; design: docs/dev/GARDEN.md.

   state.garden (a UI key: saveUI, never an app undo step, the garden has its own
   Undo; synced: lib/sync/manifest.mjs and model.mjs '── garden ──'). Everything
   that can be is computed from the data on each device (coins from finished
   tasks, focus and streaks; every plant's stage from time and care); only choices
   and events are kept, each in its own map entry, so two devices add up.

   PUBLIC API (safe to call at any time; none of them throws):
     gardenEnsure()            set the garden up once (the 2.16 migration); true when it exists
     gardenModel(now?)         everything the renderer and the page need, memoised by the minute:
                               {now, today, season, tod, events, rain, level, areas, plants, decor, water,
                                wallet, visitors, blooms, occ, ...}
     gardenWallet()            {coins, xp, level, items: {itemId: n}, n: {planted, harvests, ...}}
     gardenWaterInfo()         {cap, left, used, raining}
     gardenSnapshot()          what a friend may see (docs/dev/GARDEN.md section 7)
     gardenDailyTasks() / gardenWeekQuests()   [{def, label, n, have, done, claimed}]
     gardenFacts()             the ribbons' facts
     actions (each returns {ok, msg} and offers Undo through a toast):
       gardenPlantAt(plantId, x, y, o), gardenWater(uid), gardenWaterAll(), gardenFeed(uid),
       gardenPrune(uid), gardenHarvest(uid), gardenHarvestAll(), gardenDig(uid), gardenMovePlant(uid, x, y),
       gardenPlaceDecor(decorId, x, y, r), gardenMoveDecor(uid, x, y), gardenRotateDecor(uid),
       gardenRemoveDecor(uid), gardenBuy(item, n), gardenSell(item, n), gardenMakeBouquet(stems),
       gardenCollect(uid) (compost, hive, wishing well), gardenUndo()
     gardenTick()              grants, ribbons, daily tasks, quests, discoveries, tidying (debounced, after
                               actions and paints); moments respect the Fun level
     document event 'opendash:garden' {kind, ...}
   Rules: calm (nothing dies, nothing is taken away), Undo not questions, the Fun level gates moments,
   nothing here calls Claude or reads friends' data.
   ============================================================ */
const _GD_H = 3600000, _GD_DAY = 86400000;
const _gd = { asked: 0, rev: 0, obj: null, memo: null, memoKey: '', wallet: null, walletKey: '', act: null, actKey: '', undo: [],
  tickT: 0, tickBusy: false, paintQ: 0, seenVisit: '', lastToastAt: 0 };

/* ---------- state ---------- */
const _GD_MAPS = ['dz', 'plants', 'decor', 'led', 'bank', 'wl', 'vd', 'disc', 'rib', 'dt', 'wq', 'gr', 'seen', 'prefs',
  'fl', 'bl', 'fd',   // 2.22: the fish log, the bug book, per-day fishing (94-garden-fish-2core.js)
  'sp', 'vl',   // every catch as a record, and the variants found (94-garden-fish-8spec.js)
  'gl', 'gq', 'gv', 'glt',
  'wd',
  'dr',  // (build phase 1) where carried things were set down, one row per thing (94-garden-build-0rules.js)
  'pk',  // (build2) which of your things are in which pocket slot, one row per slot (94-garden-build2-0rules.js)
  'mu',  // (build2) the museum, one row per exhibit (94-garden-build2-0museum.js)
  'wi'];  // the winter drop: blade lines on the ice and what is made in the snow, one map per kind (94-garden-zz-8winter-6wire.js)
  // what visitors did here, what is still to post to them, what you planted in friends' gardens, what they touched since the visit's copy (`glc`) (94-garden-live-*.js)
function _gdG() {
  if (typeof state === 'undefined' || !state) { const z = { v: 1 }; for (const k of _GD_MAPS) z[k] = {}; return z; }
  if (!state.garden || typeof state.garden !== 'object' || Array.isArray(state.garden)) state.garden = { v: 1 };
  const g = state.garden;
  // a newer copy from another tab or device replaces the object: forget what was worked out from the old one
  if (_gd.obj !== g) { _gd.obj = g; _gd.rev++; _gd.memoKey = ''; _gd.walletKey = ''; }
  else if (++_gd.asked & 63) return g;   // (asked hundreds of times a frame: its shelves are looked over every 64th time)
  for (const k of _GD_MAPS) if (!g[k] || typeof g[k] !== 'object' || Array.isArray(g[k])) g[k] = {};
  if (!g.v) g.v = 1;
  return g;
}
function _gdNow() { return (typeof Clock !== 'undefined' ? Clock.now() : Date.now()) + (typeof _ow !== 'undefined' ? _ow.skew : 0); }   // clock-ok: Node fallback. (in a friend's garden, live: their clock, 94-garden-live-8co.js)
function _gdToday() { return typeof todayStr === 'function' ? todayStr() : new Date().toISOString().slice(0, 10); }   // clock-ok: fallback
function _gdDayOf(ms) { return typeof Clock !== 'undefined' ? Clock.parts(ms).iso : new Date(ms).toISOString().slice(0, 10); }   // clock-ok: fallback
function _gdAddDays(iso, n) { return typeof Clock !== 'undefined' ? Clock.addDays(iso, n) : new Date(Date.parse(iso + 'T12:00:00Z') + n * _GD_DAY).toISOString().slice(0, 10); }   // clock-ok: UTC maths
function _gdDayMs(iso, min) { try { return Clock.at(iso, min || 0); } catch (e) { return Date.parse(iso + 'T00:00:00') + (min || 0) * 60000; } }
function _gdUid(p) { return (p || 'g') + Math.floor(_gdNow()).toString(36).slice(-6) + Math.floor(Math.random() * 1679616).toString(36).padStart(4, '0'); }
function _gdWeekFrom(iso) {
  if (typeof gameWeekFrom === 'function') { try { return gameWeekFrom(iso, typeof _gmWs === 'function' ? _gmWs() : 1); } catch (e) { /* below */ } }
  const d = new Date(iso + 'T12:00:00Z'), dow = (d.getUTCDay() + 6) % 7;   // clock-ok: ISO weekday maths
  return _gdAddDays(iso, -dow);
}
function _gdEmit(kind, detail) { try { document.dispatchEvent(new CustomEvent('opendash:garden', { detail: Object.assign({ kind }, detail || {}, { name: kind }) })); } catch (e) { /* old browser */ } }
function gardenFun() { try { return typeof memFunLevel === 'function' ? memFunLevel() : 'subtle'; } catch (e) { return 'subtle'; } }
let _gdMotion = true, _gdMotionAt = -1e9;
function gardenMotionOn() { const t = performance.now(); if (t - _gdMotionAt > 250) { _gdMotionAt = t; _gdMotion = !(window.Motion && Motion.prefersReduced && Motion.prefersReduced()) && gardenFun() !== 'off'; } return _gdMotion; }   // (asked by everything that moves: looked up four times a second)
function _gdSouth() { try { return gardenSouthern(typeof Clock !== 'undefined' ? Clock.zone() : ''); } catch (e) { return false; } }

/** Save, forget the memos, repaint what shows the garden. */
function _gdSave() {
  _gd.rev++; _gd.memoKey = ''; _gd.walletKey = '';
  // Gameplay changes need the normal short save delay, without an app undo step.
  if (typeof state !== 'undefined' && state) state._localDirty = true;
  if (typeof saveUI === 'function') saveUI();
  if (typeof schedulePersist === 'function') schedulePersist();
  gardenRepaintSoon();
}
/** Saved, with nothing on the stage to draw again (build phase 1: a carried thing set down is a sprite of its own, gardenDropShow). */
function _gdSaveQuiet() {
  _gd.rev++; _gd.memoKey = ''; _gd.walletKey = '';
  if (typeof state !== 'undefined' && state) state._localDirty = true;
  if (typeof saveUI === 'function') saveUI();
  if (typeof schedulePersist === 'function') schedulePersist();
}
function gardenRepaintSoon() {
  if (_gd.paintQ) return;
  // (build phase 1, speed) at the next frame, but in a task of its own after it: run inside the frame's own callback, the repaint and the
  // frame's drawing made one task of 60-75 ms on every put-down (a CPU profile, 21 Nov); apart, each is well under 50 ms
  _gd.paintQ = requestAnimationFrame(() => {
    setTimeout(() => {
      _gd.paintQ = 0;
      try { if (typeof _gdpRepaint === 'function') _gdpRepaint(); } catch (e) { console.error('[garden]', e); }
      try { if (typeof _hgdRepaint === 'function') _hgdRepaint(); } catch (e) { console.error('[garden]', e); }
    }, 0);
  });
}

/* ---------- the data: tasks and focus per day ---------- */
function _gdActKey() {
  if (_gd.actHeld) return _gd.actHeld;   // inside one gardenModel: the log cannot change, and the wallet asks for this per plant
  const log = (typeof state !== 'undefined' && state && state.completionLog) || {};
  let n = 0, mx = 0;
  for (const arr of Object.values(log)) if (Array.isArray(arr)) { n += arr.length; for (const t of arr) if (t > mx) mx = t; }
  const gr = typeof _gm !== 'undefined' && _gm ? _gm.rev : 0;
  return n + ':' + mx + ':' + gr + ':' + _gdToday();
}
/** {days: Map(day -> {n, ts (sorted), focusMin}), sorted days, cum: Map(day -> boost so far), total} */
function _gdAct() {
  const k = _gdActKey();
  if (_gd.act && _gd.actKey === k) return _gd.act;
  const days = new Map();
  const log = (typeof state !== 'undefined' && state && state.completionLog) || {};
  let total = 0;
  for (const arr of Object.values(log)) {
    if (!Array.isArray(arr)) continue;
    for (const t of arr) {
      const ts = Number(t); if (!isFinite(ts) || ts <= 0) continue;
      total++;
      const d = _gdDayOf(ts);
      let r = days.get(d); if (!r) days.set(d, r = { n: 0, ts: [], focusMin: 0 });
      r.n++; r.ts.push(ts);
    }
  }
  let fb = null;
  try { const s = typeof gameStats === 'function' ? gameStats() : null; fb = s && s.focus && s.focus.byDay; } catch (e) { fb = null; }
  if (fb) for (const [d, ms] of Object.entries(fb)) { let r = days.get(d); if (!r) days.set(d, r = { n: 0, ts: [], focusMin: 0 }); r.focusMin = Math.round((Number(ms) || 0) / 60000); }
  const sorted = [...days.keys()].sort();
  const cum = new Map(), cnt = new Map(); let acc = 0, done = 0;
  for (const d of sorted) { const r = days.get(d); r.ts.sort((a, b) => a - b); acc += _gdBoostOf(r.n, r.focusMin); cum.set(d, acc); done += r.n; cnt.set(d, done); }
  _gd.act = { days, sorted, cum, cnt, total };
  _gd.actKey = k;
  return _gd.act;
}
function _gdBoostOf(n, focusMin) { return Math.min(8, n) * 1.5 + Math.min(6, Math.floor((focusMin || 0) / 25)); }
/** The boost total up to and including day d (binary search over the days with data). */
function _gdCumAt(A, d) {
  let lo = 0, hi = A.sorted.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (A.sorted[m] <= d) { best = m; lo = m + 1; } else hi = m - 1; }
  return best < 0 ? 0 : A.cum.get(A.sorted[best]);
}
/** Activity hours (finished tasks and focus) between t0 and now. */
function _gdActivity(A, t0, now) {
  if (!(now > t0)) return 0;
  const d0 = _gdDayOf(t0), d1 = _gdDayOf(now);
  const r0 = A.days.get(d0);
  let first = 0;
  if (r0) { let n = 0; for (const ts of r0.ts) if (ts > t0 && ts <= now) n++; first = Math.min(8, n) * 1.5 + (d0 === d1 ? 0 : Math.min(6, Math.floor(r0.focusMin / 25))); }
  if (d1 <= d0) return first;
  return first + _gdCumAt(A, d1) - _gdCumAt(A, d0);
}
function _gdStreakAt(A, d) { let n = 0, c = d; while (A.days.has(c) && A.days.get(c).n > 0 && n < 400) { n++; c = _gdAddDays(c, -1); } return n; }
/* ---------- 2.18.1: what earned coins, per day (focus sessions and finished tasks; rules in 94-garden-0econ.js) ---------- */
function _gdEconFrom(g) { return (g && g.seen && g.seen.econ2) || '9999-12-31'; }
/** From the day the 2.18.1 rules began: earlier days keep the 2.18.0 amounts, so nobody loses coins. Set once, synced. */
function _gdEconMark() {
  const g = _gdG();
  if (!g.since || g.seen.econ2 || !gardenReady()) return;
  g.seen.econ2 = _gdToday(); _gd.walletKey = ''; _gd.memoKey = '';
  if (typeof saveUI === 'function') saveUI();
}
/** Map(day -> {sessions: [{ms}], done: [{first, gapMs, estimate, loggedMs}]}) */
function _gdEconInputs(A) {
  if (A.econIn) return A.econIn;
  const inp = new Map(), slot = (d) => { let r = inp.get(d); if (!r) inp.set(d, r = { sessions: [], done: [] }); return r; };
  const tasks = new Map();
  for (const t of ((typeof state !== 'undefined' && state && state.custom) || [])) if (t && t.id) tasks.set(t.id, t);
  let list = [];
  try { const st = typeof gameStats === 'function' ? gameStats() : null; list = (st && st.focus && st.focus.list) || []; } catch (e) { list = []; }
  const minMs = GARDEN_ECON.minSessionMin * 60000, byTask = new Map();
  for (const s of list) {
    if (!s || !(Number(s.ms) >= minMs) || !s.d) continue;
    slot(s.d).sessions.push({ ms: Number(s.ms) });
    if (s.t) { let a = byTask.get(s.t); if (!a) byTask.set(s.t, a = []); a.push({ d: s.d, ms: Number(s.ms) }); }
  }
  const log = (typeof state !== 'undefined' && state && state.completionLog) || {};
  for (const [id, arr] of Object.entries(log)) {
    if (!Array.isArray(arr)) continue;
    const t = tasks.get(id), rep = !!(t && t.recurrence && t.recurrence !== 'none');
    const tss = arr.map(Number).filter(x => isFinite(x) && x > 0).sort((a, b) => a - b), days = new Set();
    tss.forEach((ts, i) => {
      const day = _gdDayOf(ts), first = rep ? !days.has(day) : i === 0;
      days.add(day);
      let logged = 0;
      for (const x of byTask.get(id) || []) if (rep ? x.d === day : x.d <= day) logged += x.ms;
      slot(day).done.push({ first, gapMs: t && Number(t.createdAt) > 0 ? ts - Number(t.createdAt) : -1, estimate: t ? Number(t.estimate) || 0 : 0, loggedMs: logged });
    });
  }
  A.econIn = inp;
  return inp;
}

/* ---------- weather, rain, time of day ---------- */
const _GD_WET = new Set(['rain', 'drizzle', 'showers', 'thunder']);
/* The weather the garden goes by. A refresh that fails (the app replaces the weather with {ok: false}) does not make the sun move: the last good answer holds for a few hours. Without this the time of day jumped between the real sunset and the rough table in _gdTod each time a refresh failed or came back. */
const GD_SUN_KEY = 'opendash.garden.sun', GD_WX_HOLD = 3 * 3600000, GD_SUN_DAYS = 14;
function _gdWeather() {
  let w = null;
  try { w = typeof _bf !== 'undefined' && _bf && _bf.weather && _bf.weather.ok ? _bf.weather : null; } catch (e) { w = null; }
  const t = Date.now();   // clock-ok: how old an answer is
  if (w) { if (w !== _gd.wxLast) { _gd.wxLast = w; _gd.wxAt = t; _gdSunKeep(w); } return w; }
  return _gd.wxLast && t - _gd.wxAt < GD_WX_HOLD ? _gd.wxLast : null;
}
/* The last sunrise and sunset, kept on this device (never sent anywhere), so the garden opens in the right light before the weather has answered. A sun a few days old is out by minutes; the table by hours. */
function _gdSunKeep(w) {
  const t = w.today; if (!t || !t.sunrise || !t.sunset) return;
  _gd.sun = { up: String(t.sunrise), down: String(t.sunset), at: Date.now(), z: Clock.zone() };   // clock-ok: how old it is
  try { localStorage.setItem(GD_SUN_KEY, JSON.stringify(_gd.sun)); } catch (e) { /* private window: the table until the weather answers */ }
}
function _gdSunKept() {
  if (_gd.sun === undefined) { try { _gd.sun = JSON.parse(localStorage.getItem(GD_SUN_KEY) || 'null'); } catch (e) { _gd.sun = null; } }
  const s = _gd.sun;
  return s && s.z === Clock.zone() && Date.now() - s.at < GD_SUN_DAYS * 86400000 ? s : null;   // clock-ok: how old it is. (somewhere else, the kept sun is the wrong one)
}
/** The fallback shower: about one morning in five, the same on every device. */
function _gdShowerAt(iso) { const h = gardenHash('gd-rain|' + iso); return h % 5 === 0 ? _gdDayMs(iso, 6 * 60 + (h >> 8) % 50) : 0; }
/** The vale's snow at an ISO day and hour (h, 0..24), from its own calendar (GARDEN_WINTER, gardenSnowOf) and real snow (realNow: it snows
 *  now; real: a real spell [from day, to day, quarter-hour of its first flake]): { falling 0..1, lying 0..1, spell, first, day, src ('vale',
 *  'real' or ''), tomorrow (a spell starts tomorrow) }. Lying rises to a full cover over GARDEN_WINTER.lieMin from the first flake and melts
 *  through the thaw day. Pure. */
function gardenSnowAt(iso, h, south, realNow, real) {
  const G = GARDEN_WINTER, S = gardenSnowOf(iso, south), n = gardenDayNum(iso);
  let falling = 0, lying = 0, src = '';
  if (S.spell) {
    src = 'vale';
    for (const f of S.fall) if (h >= f[0] && h < f[1]) falling = Math.max(falling, f[2]);
    if (S.day === 0) { const a = S.fall.length ? S.fall[0][0] : 0; lying = Math.max(0, Math.min(1, (h - a) * 60 / G.lieMin)); }
    else if (S.thaw) lying = Math.max(0, Math.min(1, 1 - h / 22));
    else lying = 1;
  }
  if (realNow) { falling = Math.max(falling, 0.85); if (!src) src = 'real'; }
  if (Array.isArray(real) && real.length >= 2 && n >= real[0] && n <= real[1] + G.realLies) {
    const lr = n === real[0] ? Math.max(0, Math.min(1, (h - (Number(real[2]) || 0) / 4) * 60 / G.lieMin)) : n < real[1] + G.realLies ? 1 : Math.max(0, Math.min(1, 1 - h / 22));
    if (lr > lying) { lying = lr; if (!src) src = 'real'; }
  }
  const T = S.spell ? null : gardenSnowOf(gardenDayIso(n + 1), south);
  return { falling, lying, spell: S.spell, first: !!(S.spell && S.first), day: S.day, src, tomorrow: !!(T && T.spell && T.day === 0) };
}
/** Your vale's snow now (gardenSnowAt with your clock, your hemisphere and your weather). Real snow makes or stretches a real spell,
 *  kept in the garden (wd 'wn.real': [from day, to day, quarter-hour of the first flake]) so all your devices agree. */
function gardenSnowNow(nowArg) {
  const now = nowArg || _gdNow(), today = _gdDayOf(now), n = gardenDayNum(today);
  let h = 12; try { const p = Clock.parts(now); h = p.h + p.mi / 60; } catch (e) { const d = new Date(now); h = d.getHours() + d.getMinutes() / 60; }   // clock-ok: Node fallback
  const live = Math.abs(now - _gdNow()) < 2 * _GD_H, w = live ? _gdWeather() : null, realNow = !!(w && w.current && w.current.cond === 'snow');
  let real = null;
  try {
    const g = _gdG(); real = g.wd && Array.isArray(g.wd['wn.real']) ? g.wd['wn.real'] : null;
    if (realNow && g.since) {
      const q = Math.max(0, Math.min(95, Math.floor(h * 4)));
      if (!real || n > real[1] + GARDEN_WINTER.realLies) real = [n, n, q]; else if (real[1] < n) real = [real[0], n, real[2]]; else real = null;
      if (real) { g.wd['wn.real'] = real; if (typeof _wdSave === 'function') _wdSave(); }
      real = g.wd['wn.real'];
    }
  } catch (e) { real = null; }
  return gardenSnowAt(today, h, _gdSouth(), realNow, real);
}
/** A friend's vale's snow, on a visit: their calendar (their hemisphere: their season against the north's), their hour (s.tz), their real
 *  snow (their sky's snow in a fresh snapshot, and wi.sn, the real spell they kept). */
function gardenSnowVisit(s, now) {
  if (!s) return null;
  let iso, h;
  if (Number.isFinite(s.tz)) { const t = new Date(now + s.tz * 60000); iso = t.toISOString().slice(0, 10); h = t.getUTCHours() + t.getUTCMinutes() / 60; }   // clock-ok: their local day and hour, by their offset
  else { iso = _gdDayOf(now); try { const p = Clock.parts(now); h = p.h + p.mi / 60; } catch (e) { h = 12; } }
  const south = !!s.season && s.season !== gardenSeasonOf(iso, false), sn = s.wi && Array.isArray(s.wi.sn) ? [s.wi.sn[0], s.wi.sn[1], 0] : null;
  return gardenSnowAt(iso, h, south, s.wx === 2 && Math.abs(now - (Number(s.at) || 0)) < 40 * 60000, sn);
}
/** {now: raining, snow, last: when it last rained (ms, 0 = not in 3 days), label}
 *  `last` never goes backwards: the real weather's rows are today's only, so at midnight yesterday's rain was forgotten, plants
 *  went back a stage and watering then banked a drought that never was. It is the latest of today's wet hours, the gentle
 *  showers of the last three days (what a device without the weather goes by, so every device agrees) and the last wet time
 *  kept in the garden (seen.rainAt, written by gardenTick, synced). */
function _gdRain(now, snowNow) {
  // the weather the app has is for now: a time-lapse frame in the past uses the gentle showers instead
  const live = Math.abs(now - _gdNow()) < 2 * _GD_H;
  const w = live ? _gdWeather() : null, today = _gdDayOf(now), out = { now: false, snow: false, last: 0, label: '' };
  { const sn = snowNow || (typeof gardenSnowNow === 'function' ? gardenSnowNow(now) : null); if (sn && sn.falling > 0) { out.snow = true; out.label = 'Snow'; } }   // the vale's own snow falls too (GARDEN_WINTER)
  if (w) {
    const cur = w.current || {};
    if (_GD_WET.has(cur.cond)) { out.now = true; out.last = now; out.label = cur.label || 'Rain'; }
    if (cur.cond === 'snow') { out.snow = true; out.label = cur.label || 'Snow'; }
    const h = Clock.parts(now).h;
    for (const x of (Array.isArray(w.hourly) ? w.hourly : [])) {
      if (x && x.date === today && x.hour <= h && _GD_WET.has(x.cond)) { const t = _gdDayMs(today, x.hour * 60 + 30); if (t <= now && t > out.last) out.last = t; }
    }
  }
  for (let k = 0; k < 3; k++) {
    const d = _gdAddDays(today, -k), t = _gdShowerAt(d);
    if (t && t <= now) { if (t > out.last) out.last = t; if (!w && now - t < 50 * 60000) { out.now = true; out.label = 'A morning shower'; } break; }
  }
  let kept = 0; try { const g = _gdG(); kept = Number(g && g.seen && g.seen.rainAt) || 0; } catch (e) { kept = 0; }
  if (kept && kept <= now && kept > out.last) out.last = kept;
  return out;
}
/**
 * dawn / day / dusk / night from your clock (and sunrise / sunset from the weather when there is one).
 * o = {tz, sr, ss} (2.28): somebody else's garden. Their time zone's offset in minutes and, when they had one, their sunrise and sunset in minutes after
 * midnight; the hour is theirs, not yours, so a visit shows the light they have right now.
 */
function _gdTod(now, season, o) {
  const theirs = !!o && Number.isFinite(o.tz);
  let h;
  if (theirs) { const t = new Date(now + o.tz * 60000); h = t.getUTCHours() + t.getUTCMinutes() / 60; }   // clock-ok: their local hour, by their offset
  else { const p = Clock.parts(now); h = p.h + p.mi / 60; }
  const w = theirs ? null : _gdWeather();
  const hm = (s) => { const m = /(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? +m[1] + m[2] / 60 : NaN; };
  const kept = theirs || (w && w.today) ? null : _gdSunKept();
  let up = theirs && Number.isFinite(o.sr) ? o.sr / 60 : w && w.today ? hm(w.today.sunrise) : kept ? hm(kept.up) : NaN, down = theirs && Number.isFinite(o.ss) ? o.ss / 60 : w && w.today ? hm(w.today.sunset) : kept ? hm(kept.down) : NaN;
  if (!isFinite(up) || !isFinite(down)) { const t = { spring: [6.3, 19.6], summer: [5, 21.2], autumn: [7, 18], winter: [8, 16.2] }[season] || [7, 19]; up = t[0]; down = t[1]; }
  if (h >= up - 0.75 && h < up + 0.75) return 'dawn';
  if (h >= down - 0.75 && h < down + 0.75) return 'dusk';
  return h >= up && h < down ? 'day' : 'night';
}

/* ---------- the migration from 2.16 (and a first garden for someone new) ---------- */
const _GD_216_KINDS = ['tulip', 'daisy', 'sunflower', 'lavender', 'basil'];
/**
 * Is the state really loaded? The first paint uses this browser's cached copy before the file is read; a new browser's
 * cache is empty, and setting the garden up from that would start it from nothing (and could be saved over the real
 * history). So: once the file has been read (_lastSave), or after a few seconds when there is no server at all.
 */
function gardenReady() {
  if (typeof state === 'undefined' || !state) return false;
  if (state._lastSave) return true;
  if (typeof _serverAvailable !== 'undefined' && _serverAvailable) return false;   // the file is still being read
  if (!_gd.bootAt) _gd.bootAt = Date.now();   // clock-ok: a wait, not a date
  return Date.now() - _gd.bootAt > 5000;   // clock-ok: browser storage only: after the server probe has had its chance
}
/** Start your garden again, the way a new person starts (the owner, 1 Nov 2026). Everything in state.garden goes: land, plants, coins, level, books and the early gift's mark. Your pet and your tasks are not part of it. Returns a function that puts the old garden back, for as long as this page stays open. */
function gardenStartAgain() {
  const old = JSON.stringify(_gdG());
  state.garden = { v: 1 };
  gardenEnsure();
  _gdSave();
  return () => { state.garden = JSON.parse(old); _gdSave(); };
}
/** Set the garden up once. True when the garden exists (now or already). */
function gardenEnsure() {
  if (typeof state === 'undefined' || !state) return false;
  const g = _gdG();
  if (g.since) return true;
  if (!gardenReady()) {
    clearTimeout(_gd.readyT);
    _gd.readyT = setTimeout(() => { if (gardenEnsure() && /^(home|garden)/.test(String(state.view || '')) && typeof render === 'function') render(); }, 1500);
    return false;
  }
  const now = _gdNow(), today = _gdToday();
  let m = null;
  try { m = typeof memGardenModel === 'function' ? memGardenModel(14) : null; } catch (e) { m = null; }
  const total = m ? m.total || 0 : 0, streak = m ? m.streak || 0 : 0;
  g.since = today;
  g.seen.world = GARDEN_WORLD.v;   // (a new garden starts in this world: nothing to move over)
  if (GARDEN_WORLD.v >= 3) g.seen.worldLayout = GARDEN_WORLD.lh;
  try { if (typeof _gscPublishSoon === "function") _gscPublishSoon(4000); } catch (e) { /* the 5-minute check tells friends */ }
  // the old oak: back left of the front garden, at its 2.16 size (it keeps growing with every task)
  g.plants.heart = { p: 'heart-oak', x: GARDEN_LAND_HEART.x, y: GARDEN_LAND_HEART.y, t: now - 30 * _GD_DAY, w: now, v: 0 };
  // the last two weeks' plants, as 2.16 drew them, along the front of the bed
  const cells = [[15, 15], [16, 15], [17, 15], [18, 15], [19, 15], [20, 15], [18, 14], [19, 14], [20, 14]];   // (world cells: the cottage bed and the front of the front bed)
  const plots = m && Array.isArray(m.plots) ? m.plots.filter(p => p.n > 0).slice(-cells.length) : [];
  plots.forEach((pl, i) => {
    const id = _GD_216_KINDS[pl.kind % _GD_216_KINDS.length] || 'daisy', def = gardenPlant(id);
    const stage = pl.stage >= 3 ? 4 : pl.stage === 2 ? 3 : 1;
    const t = now - Math.ceil(gardenHoursFor(def, stage) / 0.8 + 1) * _GD_H;
    const c = gardenStarterCell(cells[i][0], cells[i][1], 'bed');
    g.plants['m' + (i + 1)] = { p: id, x: c.x, y: c.y, t, w: now, v: (gardenHash(pl.iso) % ((def.look.v || [0]).length)) };
  });
  if (!plots.length) {   // someone new: two sprouts to say hello
    const a = gardenStarterCell(18, 15, 'bed'), b = gardenStarterCell(20, 14, 'bed');
    g.plants.m1 = { p: 'daisy', x: a.x, y: a.y, t: now - 3 * _GD_H, w: now, v: 0 };
    g.plants.m2 = { p: 'sunflower', x: b.x, y: b.y, t: now - 4 * _GD_H, w: now, v: 0 };
  }
  // a few stones and a sign so it looks lived in (v3 cells by the arrival, moved onto this island; the bag keeps any that do not fit)
  { const lv = gardenLevelOf(0).level, fits = (id, c) => { const def = gardenDecor(id); return !!def && !gardenCellOk(def, c.x, c.y, lv, 'decor'); };
    // (v4: the mapped cells are a building's doorway, so the stones go on the green just above the arrival instead)
    const S = GARDEN_WORLD.start, stones = [28, 29, 30].map(x => gardenStarterCell(x, 14, 'start')), spare = [0, 1, 2, 3, 4, 5].map(i => ({ x: S.x + 2 + i, y: S.y - 1 }));
    // (v5: the old start cells fell on the village green, across its flower ring, and the sign stood against the notice board.
    // 2.74, the rebuilt village: a new garden's stones step from the end of the cottage path, past the corner of its own bed,
    // to the wishing well, and the sign stands at the bed's corner. Any that do not fit stay in the bag: never on the square.)
    const bed = GARDEN_WORLD.v >= 5 && GardenIslandLayout.data.anchors && GardenIslandLayout.data.anchors.bed;
    const six = GARDEN_WORLD.v >= 6, byBed = bed && six ? [1, 2, 3].map(i => ({ x: bed.x + i, y: bed.y - 1 })) : bed ? [{ x: bed.x + 1, y: bed.y - 1 }, { x: bed.x, y: bed.y - 1 }, { x: bed.x - 1, y: bed.y }] : null, signAt = bed ? { x: bed.x + (six ? 6 : 5), y: bed.y - 1 } : null;   // (one cell in from the bed's corner: the corner cell is half on the square's paving)
    const row = byBed ? byBed.filter(c => fits('stepping-stones', c)) : stones.every(c => fits('stepping-stones', c)) ? stones : spare.filter(c => fits('stepping-stones', c)).slice(0, 3);
    row.forEach((c, i) => { g.decor['p' + (28 + i)] = { d: 'stepping-stones', x: c.x, y: c.y, r: 0, v: 0, at: now }; });
    const c = signAt && fits('welcome-sign', signAt) ? signAt : gardenStarterCell(30, 13, 'start'); if (fits('welcome-sign', c)) g.decor.sign = { d: 'welcome-sign', x: c.x, y: c.y, r: 0, v: 0, at: now }; }
  const coins = 60 + Math.min(500, total) + 10 * Math.min(30, streak);
  const xp = Math.min(500, Math.round(total * 1.5));
  // the starter path and sign come with the grant, so your bag balances (placed = owned)
  g.led.mig = { d: today, k: 'mig', c: coins, x: xp, i: { 'seed:daisy': 2, 'seed:tulip': 2, 'seed:marigold': 1, 'seed:basil': 1, fertiliser: 2, 'decor:stepping-stones': 8, 'decor:welcome-sign': 1 }, n: 0 };
  g.disc['heart-oak'] = today;
  for (const pl of Object.values(g.plants)) if (!g.disc[pl.p]) g.disc[pl.p] = today;
  g.disc['stepping-stones'] = today; g.disc['welcome-sign'] = today;
  // the level you start at is not a level-up moment
  const plantsFound = Object.keys(g.disc).filter(id => gardenPlant(id)).length;
  g.seen.level = gardenLevelOf(xp + 10 * plantsFound).level;
  _gdSave();
  _gdEmit('setup', { coins, xp, total });
  return true;
}

/* ---------- growth of one plant ---------- */
/** The old oak's size from everything finished (up to a day, for the time-lapse). */
function _gdHeartLevel(A, upTo) {
  let total = A.total;
  if (upTo) { let lo = 0, hi = A.sorted.length - 1, best = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (A.sorted[mid] <= upTo) { best = mid; lo = mid + 1; } else hi = mid - 1; } total = best < 0 ? 0 : A.cnt.get(A.sorted[best]); }
  return [0, 10, 50, 150, 400, 1000, 2500].filter(x => total >= x).length - 1;
}
/** Sprinklers already in place at the latest 06:00 in this view of the garden. */
function _gdActiveSprinklers(g, now) {
  const rows = [];
  let time = 0;
  for (const d of Object.values(g.decor)) {
    const dd = d && gardenDecor(d.d); if (!dd || d._packed === 3 || !dd.effect || dd.effect.kind !== 'sprinkler') continue;
    if (!time) {
      const today = _gdDayOf(now);
      time = _gdDayMs(today, 360);
      if (time > now) time = _gdDayMs(_gdAddDays(today, -1), 360);
    }
    if ((d.at || 0) <= time) rows.push({ x: d.x, y: d.y, r: dd.effect.r || 1 });
  }
  return { rows, time };
}
function _gdSprinkled(ctx, pl, def) {
  const { rows, time } = ctx.sprinklers || (ctx.sprinklers = _gdActiveSprinklers(ctx.g, ctx.now));
  const fp = def.fp || 1;
  for (const d of rows) {
    if (pl.x + fp - 1 < d.x - d.r || pl.x > d.x + d.r || pl.y + fp - 1 < d.y - d.r || pl.y > d.y + d.r) continue;
    return Math.max(0, time);
  }
  return 0;
}
function _gdNearEffect(occDecor, x, y, fp, kind, r) {
  for (const d of occDecor) {
    if (!d.def.effect || d.def.effect.kind !== kind) continue;
    const rr = r == null ? (d.def.effect.r || 1) : r;
    if (x + fp - 1 >= d.x - rr && x <= d.x + (d.def.w || 1) - 1 + rr && y + fp - 1 >= d.y - rr && y <= d.y + (d.def.h || 1) - 1 + rr) return true;
  }
  return false;
}
/**
 * One plant's state now: {stage, hours, thirsty, dry, lastWater, ripe, overgrown, inSeason, nextIn (hours to the next
 * stage or ripeness), variant}. ctx {A, rain, season, events, now, decorList, g}.
 */
function _gdPlantState(pl, def, ctx) {
  if (pl.sap && typeof gardenGrowSapState === 'function') { const s = gardenGrowSapState(pl, def, ctx); if (s) return s; }   // (Phase 5) a sapling for a long job grows as the job does (94-garden-grow-8sapling.js)
  const now = ctx.now, A = ctx.A;
  if (def.special === 'heart') {
    const lv = _gdHeartLevel(A, now < _gdNow() - _GD_H ? _gdDayOf(now) : '');
    return { stage: Math.min(4, 1 + lv), hours: 0, thirsty: false, dry: 0, lastWater: now, ripe: false, overgrown: false, inSeason: true, nextIn: null, variant: lv, heart: lv };
  }
  const t0 = Number(pl.t) || now;
  const inSeason = gardenLandAlways(pl.x, pl.y) || gardenInSeason(def, ctx.season) || (ctx.season === 'winter' && typeof gardenSetOn === 'function' && gardenSetOn('winter')) || _gdNearEffect(ctx.decorList, pl.x, pl.y, def.fp || 1, 'cold', 1);
  let sf = inSeason ? 1.3 : 0.8;
  if (ctx.events.includes('midsummer')) sf *= 1.25;
  sf *= (Number(pl.sp) || 1) * gardenLandGrow(pl.x, pl.y);   // (sp: the pace it was sown at, 94-garden-grow-f0pace.js) the kind of land it is in, a scarecrow nearby
  const lastWater = Math.max(Number(pl.w) || t0, ctx.rain.last || 0, _gdSprinkled(ctx, pl, def), gardenLandRillAt(pl, def.fp || 1, now));
  const dry = def.thirst ? Math.max(0, (now - lastWater) / _GD_H - def.thirst) : 0;
  const realH = Math.max(0, (now - t0) / _GD_H);
  const act = _gdActivity(A, t0, now);
  const eff = Math.max(0, realH - 0.5 * ((Number(pl.dh) || 0) + dry)) * sf + act + (Number(pl.fb) || 0);
  let stage = gardenStageAt(def, eff), ripe = false, nextIn = null;
  const y = def.yield, hv = pl.hv && pl.hv <= now ? pl.hv : 0;   // a harvest after `now` (the time-lapse) has not happened yet
  if (y && hv && stage >= 4) {
    const since = Math.max(0, (now - hv) / _GD_H - 0.5 * dry) * sf + _gdActivity(A, hv, now);
    ripe = since >= (y.regrow || 24);
    stage = ripe ? 4 : 3;
    if (!ripe) nextIn = Math.max(0.1, ((y.regrow || 24) - since) / sf);
  } else {
    ripe = !!y && stage >= 4;
    if (stage < 4) nextIn = Math.max(0.1, (gardenHoursFor(def, stage + 1) - eff) / sf);
  }
  if (def.special === 'rare-bloom' && stage >= 4) {
    const into = eff - gardenHoursFor(def, 4), cyc = 30 * 24;
    const open = (into % cyc) < 48;
    if (!open) { stage = 3; ripe = false; nextIn = (cyc - (into % cyc)) / sf; }
  }
  const lastTrim = Math.max(pl.pr && pl.pr <= now ? Number(pl.pr) : 0, hv, t0 + gardenHoursFor(def, 4) * _GD_H / sf);
  const overgrown = stage >= 4 && !['veg', 'water', 'succulent'].includes(def.cat) && now - lastTrim > 3 * _GD_DAY;
  return { stage, hours: eff, thirsty: dry > 0, dry, lastWater, ripe, overgrown, inSeason, nextIn, variant: Math.max(0, Math.min(7, Number(pl.v) || 0)) };
}

/* ---------- the wallet: coins, XP, items (everything summed, nothing double) ---------- */
function _gdAddItems(into, items, k) { if (!items) return; for (const [id, n] of Object.entries(items)) { const v = Number(n) || 0; if (v) into[id] = (into[id] || 0) + v * (k || 1); } }
const _GD_N_KINDS = { p: 'planted', h: 'harvests', q: 'bouquets', s: 'sold', f: 'fed', r: 'pruned', b: 'bought', w: 'wishes', cp: 'collected', hy: 'collected',
  fc: 'fished', bc: 'netted', od: 'traded', gv: 'gifted', cr: 'crafted' };   // 2.22: fish caught, bugs netted, orders filled, catches given
function _gdSeedPool(pred) { return GARDEN_PLANTS.filter(p => p.price > 0 && !p.unlock && pred(p)).map(p => p.id); }
/** A reward's items with its wildcards resolved ('seed:*' a common seed, 'seed:*rare' an uncommon or rare one, 'seed:*uncommon' an uncommon one), seeded. */
function _gdResolve(items, seed) {
  if (!items) return null;
  const out = {};
  for (const [k, n] of Object.entries(items)) {
    if (k === 'seed:*' || k === 'seed:*rare' || k === 'seed:*uncommon') {
      const pool = k === 'seed:*' ? _gdSeedPool(p => p.rarity === 'common' && p.lv <= 3) : k === 'seed:*uncommon' ? _gdSeedPool(p => p.rarity === 'uncommon') : _gdSeedPool(p => p.rarity === 'uncommon' || p.rarity === 'rare');
      const id = pool[gardenHash(seed + '|' + k) % pool.length];
      out['seed:' + id] = (out['seed:' + id] || 0) + n;
    } else out[k] = (out[k] || 0) + n;
  }
  return out;
}
/** Does a ledger row still hold a wildcard? (an order-board gift wrote 'seed:*uncommon' as it was, before _gdResolve knew it:
 *  the wallet and the fold resolve it by the row's own key, so it becomes the same real seed on every device, for good) */
function _gdWild(items) { if (!items || typeof items !== 'object') return false; for (const k in items) if (k.startsWith('seed:*')) return true; return false; }
/** A daily garden task pays half from the 2.18.1 day on (they are clicks). */
function gardenDailyCoins(def, day) { const ef = _gdEconFrom(_gdG()); return (day || _gdToday()) >= ef ? Math.max(1, Math.round(def.c * GARDEN_ECON.dailyShare)) : def.c; }
function _gdRewardOf(kind, id, key) {
  if (kind === 'dt') { const t = GARDEN_DAILY.find(x => x.id === id); return t ? { c: gardenDailyCoins(t, key), x: t.x, i: _gdResolve(t.i, 'dt|' + key + '|' + id) } : null; }
  if (kind === 'wq') { const t = GARDEN_QUESTS.find(x => x.id === id); return t ? { c: t.c, x: t.x, i: _gdResolve(t.i, 'wq|' + key + '|' + id) } : null; }
  if (kind === 'rib') { const r = GARDEN_RIBBONS.find(x => x.id === id); return r ? { c: r.reward.c || 0, x: 25, i: _gdResolve(r.reward.i, 'rib|' + id) } : null; }   // (resolved: the bug ribbons' 'seed:*rare' went into the bag as it was)
  return null;
}
/** Work coins earned under the original garden rules. */
function _gdLegacyWorkCoins(r, run) {
  const n = r ? r.n : 0, fm = r ? r.focusMin : 0;
  return Math.min(70, 4 * Math.min(n, 10) + Math.min(18, Math.floor(fm / 10)) + (n > 0 ? Math.min(10, run) : 0));
}
function _gdGameQuestsByDay() {
  const out = {};
  try {
    const q = state.game && state.game.quests;
    if (q && typeof q === 'object') for (const wk of Object.values(q)) { const done = wk && wk.done; if (done && typeof done === 'object') for (const [id, d] of Object.entries(done)) if (id !== 'all' && typeof d === 'string') out[d] = (out[d] || 0) + 1; }
  } catch (e) { /* no game */ }
  return out;
}
/** What is no longer in anyone's purse: a grant of these (an old ledger line, a gift written before the cut) adds nothing. */
const GARDEN_GONE_ITEMS = Object.freeze(['ticket', 'mat:peg', 'mat:reed']);
const GARDEN_WATER_FREE = 9999;
function gardenWallet() {
  const g = _gdG(), A = _gdAct();
  const key = _gd.rev + '|' + _gd.actKey + '|' + Object.keys(g.led).length + (g.inf === 1 ? '|i' : '');
  if (_gd.wallet && _gd.walletKey === key) return _gd.wallet;
  const items = {}, n = { planted: 0, harvests: 0, bouquets: 0, sold: 0, fed: 0, pruned: 0, bought: 0, wishes: 0, collected: 0, daily: 0, quests: 0, fished: 0, netted: 0, traded: 0, gifted: 0, crafted: 0 };
  let coins = 0, xp = 0, earned = 0, today = _gdToday();
  // earned from the data since the garden began (2.18.0 rules before the econ2 day, the time-based rules from it)
  let econToday = null;
  if (g.since) {
    const qd = _gdGameQuestsByDay(), ef = _gdEconFrom(g), EI = _gdEconInputs(A);
    let run = _gdStreakAt(A, _gdAddDays(g.since, -1)), run2 = 0;
    for (let d = g.since, i = 0; d <= today && i < 3000; d = _gdAddDays(d, 1), i++) {
      const r = A.days.get(d); run = r && r.n > 0 ? run + 1 : 0;
      let workCoins;
      if (d >= ef) {
        const t = gardenEconDay(Object.assign({ sessions: [], done: [] }, EI.get(d), { run: run2 + 1 }));
        run2 = t.base > 0 ? run2 + 1 : 0;
        workCoins = Math.max(d === ef ? _gdLegacyWorkCoins(r, run) : 0, t.coins);
        if (d === today) econToday = t;
        if (typeof gardenRewardWorkDay === 'function') _gdAddItems(items, gardenRewardWorkDay(EI.get(d), t, d));   // real work also earns pegs, timber, tickets (94-garden-rewards-0rules.js)
      } else workCoins = _gdLegacyWorkCoins(r, run);
      const c = workCoins + 25 * (qd[d] || 0);
      coins += c; earned += c;
    }
  }
  // the ledger and the bank
  const take = (e, seed) => {
    if (!e || typeof e !== 'object') return;
    coins += Number(e.c) || 0; xp += e.k === 'gl' && !e.ok ? 0 : Number(e.x) || 0;   // (a visit's record that has not been answered: its x is still a cell, not XP)
    _gdAddItems(items, _gdWild(e.i) ? _gdResolve(e.i, seed) : e.i);
    if (e.k === 'gl' && !e.ok) { coins += Number(e.hc) || 0; _gdAddItems(items, e.hi); }   // (asked of a friend's garden, not answered yet: held, so it is not spent twice; paid only when they say yes)
    if (e.k && _GD_N_KINDS[e.k]) n[_GD_N_KINDS[e.k]] += Number(e.n) || 0;
    if (e.nn && typeof e.nn === 'object') for (const [k, v] of Object.entries(e.nn)) if (k in n) n[k] += Number(v) || 0;
  };
  for (const [k, e] of Object.entries(g.led)) take(e, 'led|' + k);
  for (const [mo, e] of Object.entries(g.bank)) take(e, 'bank|' + mo);
  // rewards: daily tasks, quests, ribbons; grants; discoveries
  for (const [day, m] of Object.entries(g.dt)) if (m && typeof m === 'object') for (const id of Object.keys(m)) { const r = _gdRewardOf('dt', id, day); if (r) { coins += r.c; xp += r.x; _gdAddItems(items, r.i); n.daily++; } }
  for (const [wk, m] of Object.entries(g.wq)) if (m && typeof m === 'object') for (const id of Object.keys(m)) { const r = _gdRewardOf('wq', id, wk); if (r) { coins += r.c; xp += r.x; _gdAddItems(items, r.i); n.quests++; } }
  for (const id of Object.keys(g.rib)) { const r = _gdRewardOf('rib', id); if (r) { coins += r.c; xp += r.x; _gdAddItems(items, r.i); } }
  for (const key of Object.keys(g.gr)) { const m = /^(ach|ev):([a-z0-9-]+)/.exec(key); if (m && gardenPlant(m[2])) _gdAddItems(items, { ['seed:' + m[2]]: 1 }); }
  xp += 10 * Object.keys(g.disc).filter(id => gardenPlant(id) || gardenVisitor(id)).length;
  const kinds = Object.keys(g.fl).filter(id => gardenFishDef(id)).length + Object.keys(g.bl).filter(id => gardenBugDef(id)).length;
  xp += 8 * Math.min(kinds, 80) + 3 * Math.max(0, kinds - 80);   // 2.22: every new kind of fish or bug. Past the first 80 (all there were before the book of 300) each counts for less, so a long book is not a ladder of levels
  // decorations placed are not in your bag (never below none: a copy synced from elsewhere may lead the ledger)
  for (const d of Object.values(g.decor)) if (d && !d.own && gardenDecor(d.d)) items['decor:' + d.d] = (items['decor:' + d.d] || 0) - 1;   // (own: a friend's, from their bag: docs/dev/GARDEN_TOGETHER.md)
  _gd.rawPurse = { coins, items: Object.assign({}, items) };   // (before nothing is below nothing: 94-garden-grow-f0pace.js settles it once)
  for (const k of Object.keys(items)) if (items[k] < 0) items[k] = 0;
  for (const k of GARDEN_GONE_ITEMS) { const n = items[k] || 0; delete items[k]; const to = GARDEN_PURSE.into[k]; if (to && n > 0) items[to] = (items[to] || 0) + n; }   // the purse holds coins, timber and stone: reeds and pegs count as timber, tickets are no more (JOURNAL.md section 9)
  const lv = gardenLevelOf(xp);
  _gd.wallet = { coins: g.inf === 1 ? Infinity : Math.max(0, Math.round(coins)), xp: Math.max(0, xp), level: lv, items, n, earned, econToday: econToday || gardenEconDay({ sessions: [], done: [] }), econFrom: _gdEconFrom(g) };
  if (typeof gardenPaceWallet === 'function') gardenPaceWallet(_gd.wallet);   // (ALPHA_ALL: the endless stock)
  _gd.walletKey = key;
  return _gd.wallet;
}
/** What a purchase writes in the ledger: its price taken off, or nothing while the coins never run out. */
function _gdCost(n) { return _gdG().inf === 1 ? 0 : -n; }
function gardenHas(item) { const w = gardenWallet(); return Math.max(0, Math.floor(w.items[item] || 0)); }
function _gdOwnsTool(id) { return gardenHas('tool:' + id) > 0; }

/* ---------- water ---------- */
function gardenWaterInfo(model) {
  const g = _gdG(), now = _gdNow(), today = _gdDayOf(now);
  const used = Object.keys(g.wl[today] || {}).length;
  const rain = model ? model.rain : _gdRain(now);
  return { cap: GARDEN_WATER_FREE, bonus: 0, used, left: GARDEN_WATER_FREE, raining: !!rain.now, free: true };
}

/* ---------- the model ---------- */
function _gdAreasOpen(level) {
  // 2.23: land you bought is yours for good (its row is in your ledger as an item, 'land:<id>', so it syncs and banks like everything else)
  // the land's own items: the whole plots, the sections and what is built (94-garden-lands-0table.js says what that opens)
  const items = gardenWallet().items, own = [];
  for (const k of Object.keys(items)) if (items[k] > 0 && (k.startsWith('land:') || k.startsWith('feat:'))) own.push(k.slice(5)); else if (items[k] > 0 && k.startsWith('gate:')) own.push(k);   // (a gate opened with a find: 94-garden-lands-0gates.js)
  if (GARDEN_LAND_CURIOS.some(c => items['cur:' + c.id] > 0) || items['key:old'] > 0) own.push('finds');   // (the table they are laid out on)
  const openSet = gardenLandsOpen(level, own);
  if (!(typeof gardenVisitOn === 'function' && gardenVisitOn())) { gardenLandSet(openSet); gardenFeatureSet(gardenFeatureWire()); gardenSightSet(gardenSightWire()); if (typeof gardenDesignShow === 'function') gardenDesignShow(gardenDesignOwn(_gdG())); if (typeof GARDEN_WORKS !== 'undefined') gardenWorksSet(GARDEN_WORKS.filter(d => gardenHas('gear:' + d.id) > 0).map(d => d.id), _gdG()); }   // (on a visit the land on screen is your friend's)
  const base = GARDEN_AREAS.filter(a => !a.buy && level >= a.lv).map(a => a.id);
  return base.concat([...openSet].filter(id => !base.includes(id)));   // (the scene draws by these ids; a snapshot says it differently: gardenLandsWire)
}
function gardenModel(nowArg) {
  if (_gd.actHeld) return _gardenModel(nowArg);
  _gd.actHeld = _gdActKey();
  try { return _gardenModel(nowArg); } finally { _gd.actHeld = ''; }
}
function _gardenModel(nowArg) {
  const g = _gdG();
  if (!g.since) gardenEnsure();
  gardenWorldCheck();   // a save from the old world moves over, once (94-garden-lands-1core.js)
  if (!gardenWorldReady()) return gardenPendingModel(nowArg);
  _gdEconMark();
  const now = nowArg || _gdNow();
  const A = _gdAct();
  const w = _gdWeather();
  const key = [_gd.rev, Math.floor(now / 60000), _gd.actKey, w ? w.fetchedAt : '-', gardenFun()].join('|');
  if (!nowArg && _gd.memo && _gd.memoKey === key) return _gd.memo;
  const today = _gdDayOf(now), south = _gdSouth(), season = gardenSeasonOf(today, south), events = gardenEventsOn(today);
  const snow = gardenSnowNow(now), rain = _gdRain(now, snow), tod = _gdTod(now, season);
  const wallet = gardenWallet(), level = wallet.level.level;
  const decor = [];
  for (const [uid, d] of Object.entries(g.decor)) { const def = d && gardenDecor(d.d); if (!def || d._packed === 3 || !Number.isInteger(d.x) || !Number.isInteger(d.y)) continue; if (nowArg && uid.length > 4 && Number(d.at) > now) continue; decor.push({ uid, def, x: d.x, y: d.y, r: (Number(d.r) || 0) & 3, v: Math.max(0, Math.min(7, Number(d.v) || 0)), at: d.at || 0 }); }
  const ctx = { now, A, rain, season, events, decorList: decor, g };
  const plants = [];
  let blooms = 0, ripe = 0, thirsty = 0, trees = 0;
  const cats = {};
  for (const [uid, pl] of Object.entries(g.plants)) {
    const def = pl && gardenPlant(pl.p); if (!def || pl._packed === 3 || !Number.isInteger(pl.x) || !Number.isInteger(pl.y)) continue;
    const s = _gdPlantState(pl, def, ctx);
    if (nowArg && Number(pl.t) > now) continue;   // the time-lapse: not planted yet
    const it = Object.assign({ uid, def, x: pl.x, y: pl.y, fp: def.fp || 1, t: (gardenHash(uid) % 1000) / 1000, hc: pl.hc || 0, planted: Number(pl.t) || 0 }, s);
    if ((pl.xh || pl.mq === 1 || pl.sap) && typeof gardenGrowHue === 'function') gardenGrowHue(it, pl);   // (Phase 5) a colour the bees bred: it.hue, it.bred; a mystery seedling: it.mq; a sapling for a long job: it.sap, its name (94-garden-grow-1cross.js)
    plants.push(it);
    if (s.stage >= 4 && (def.cat === 'flower' || def.cat === 'wild' || def.cat === 'water' || def.cat === 'exotic')) blooms++;
    if (s.ripe) ripe++;
    if (s.thirsty) thirsty++;
    if (def.cat === 'tree' && s.stage >= 3) trees++;
    cats[def.cat] = (cats[def.cat] || 0) + 1;
  }
  // occupancy: 'x,y' -> {plant, decor, ground}
  const occ = new Map();
  const cell = (x, y) => { const k = x + ',' + y; let c = occ.get(k); if (!c) occ.set(k, c = {}); return c; };
  for (const p of plants) for (let dy = 0; dy < p.fp; dy++) for (let dx = 0; dx < p.fp; dx++) { const c = cell(p.x + dx, p.y + dy); if (!c.plant) c.plant = p.uid; }
  for (const d of decor) for (let dy = 0; dy < (d.def.h || 1); dy++) for (let dx = 0; dx < (d.def.w || 1); dx++) { const c = cell(d.x + dx, d.y + dy); if (d.def.layer === 'ground') { if (!c.ground) c.ground = d.uid; } else if (!c.decor) c.decor = d.uid; }
  const m = { now, today, season, south, tod, events, rain, level: wallet.level, areas: _gdAreasOpen(level), plants, decor, occ, blooms, ripe, thirsty, trees, cats,
    heart: _gdHeartLevel(A, nowArg ? today : ''), wallet, totalDone: A.total, works: GARDEN_WORKS.filter(d => Math.floor(wallet.items['gear:' + d.id] || 0) > 0).map(d => d.id), wv: Number(g.seen.world), lh: g.seen.worldLayout };
  m.water = gardenWaterInfo(m);
  m.visitors = _gdVisitorsNow(m);
  Object.defineProperty(m, 'snow', { value: snow, enumerable: false, configurable: true, writable: true });   // the vale's snow (gardenSnowNow): not part of what the world repaints by, so the cover rising each minute never repaints the garden
  if (!nowArg) { _gd.memo = m; _gd.memoKey = key; }
  return m;
}
/** The garden you are standing in: your own, or on a visit your friend's (94-garden-visit-0world.js). Your wallet, the shop and your own rewards always go by gardenModel(): they are yours wherever you stand. */
/** The season here and now: the garden's own (a friend's garden has theirs). */
function gardenSeasonNow() { const m = gardenHere(); return m && m.season || gardenSeasonOf(_gdToday(), false); }
function gardenHere(nowArg) { const v = typeof gardenVisitModel === 'function' ? gardenVisitModel() : null; return v || gardenModel(nowArg); }
function gardenPlantById(m, uid) { return m.plants.find(p => p.uid === uid) || null; }
function gardenDecorById(m, uid) { return m.decor.find(d => d.uid === uid) || null; }

/* ---------- visitors ---------- */
function _gdNeedsMet(v, m) {
  const n = v.needs || {};
  if (n.bloom && m.blooms < n.bloom) return false;
  if (n.ripe && m.ripe < n.ripe) return false;
  if (n.trees && m.trees < n.trees) return false;
  if (n.rain && !m.rain.now && !(m.rain.last && m.now - m.rain.last < 3 * _GD_H)) return false;
  if (n.area && !m.areas.includes(n.area)) return false;
  if (n.plants && !m.plants.some(p => n.plants.includes(p.def.id) && p.stage >= 2)) return false;
  if (n.cats) for (const [c, k] of Object.entries(n.cats)) if ((m.cats[c] || 0) < k) return false;
  if (n.decor && !m.decor.some(d => n.decor.includes(d.def.id))) return false;
  if (n.effect && !(m.decor.some(d => d.def.effect && d.def.effect.kind === n.effect) || (n.effect === 'pond' && m.areas.includes('pond')))) return false;
  return true;
}
function _gdSpotFor(v, m, rnd) {
  const pick = (list) => list.length ? list[Math.floor(rnd() * list.length)] : null;
  const W = GARDEN_WORLD;
  const freeLawn = () => { for (let i = 0; i < 30; i++) { const x = W.ox + Math.floor(rnd() * 28), y = W.oy + 5 + Math.floor(rnd() * 6); const c = m.occ.get(x + ',' + y); if (gardenAreaAt(x, y, m.level.level) === 'lawn' && (!c || (!c.plant && !c.decor))) return { x: x + 0.5, y: y + 0.7 }; } return { x: W.start.x + 0.5, y: W.start.y + 0.7 }; };
  const atPlant = (p) => p ? { x: p.x + p.fp / 2 + (rnd() - 0.5) * 0.4, y: p.y + p.fp - 0.25, lift: Math.max(0.4, (p.def.look.h || 0.7) * (p.stage / 4)) } : null;
  const atDecor = (d) => d ? { x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1) - 0.2, lift: Math.max(0.3, d.def.look.h || 0.6) } : null;
  switch (v.spot) {
    case 'flower': return atPlant(pick(m.plants.filter(p => p.stage >= 4 && ['flower', 'wild', 'water', 'exotic', 'herb'].includes(p.def.cat))));
    case 'plant': return atPlant(pick(m.plants.filter(p => p.stage >= 2 && p.def.cat !== 'tree')));
    case 'tree': return atPlant(pick(m.plants.filter(p => p.def.cat === 'tree' && p.stage >= 3)));
    case 'veg': { const p = pick(m.plants.filter(p2 => p2.def.cat === 'veg')); return p ? { x: p.x + 0.5, y: p.y + 0.9 } : freeLawn(); }
    case 'pond': {
      const md = pick(m.decor.filter(d => d.def.effect && d.def.effect.kind === 'pond'));
      if (m.areas.includes('pond') && (!md || rnd() < 0.7)) { const w = gardenArea('pond').water; return { x: w.x + 0.5 + rnd() * (w.w - 1), y: w.y + 0.6 + rnd() * (w.h - 1), water: true }; }
      return md ? { x: md.x + 1, y: md.y + 1.4, water: true } : null;
    }
    case 'decor': {
      const kinds = v.needs.decor || null;
      return atDecor(pick(m.decor.filter(d => (kinds ? kinds.includes(d.def.id) : d.def.effect && ['birds', 'hedge'].includes(d.def.effect.kind)))));
    }
    case 'light': return atDecor(pick(m.decor.filter(d => d.def.effect && d.def.effect.kind === 'light')));
    case 'seat': return atDecor(pick(m.decor.filter(d => d.def.effect && d.def.effect.kind === 'sit')));
    case 'meadow': { const a = gardenArea('meadow'); return m.areas.includes('meadow') ? { x: a.x + 0.5 + rnd() * (a.w - 1), y: a.y + 0.8 + rnd() * (a.h - 1) } : freeLawn(); }
    case 'sky': return { x: 2 + rnd() * (W.cols - 4), y: -1.5 - rnd() * 2, sky: true };
    default: return freeLawn();
  }
}
/** Who is in the garden now: the same for 20 minutes (seeded by the window), fewer at Subtle. */
function _gdVisitorsNow(m) {
  const fun = gardenFun();
  if (fun === 'off') return [];
  const win = Math.floor(m.now / (20 * 60000));
  const max = fun === 'full' ? 6 : 3, out = [];
  for (const v of GARDEN_VISITORS) {
    if (!v.when.tod.includes(m.tod) || !v.when.seasons.includes(m.season)) continue;
    if (!_gdNeedsMet(v, m)) continue;
    const rnd = gardenRand('gd-vis|' + win + '|' + v.id);
    const lucky = m.decor.some(d => d.def.effect && d.def.effect.kind === 'luck') ? 1.1 : 1;
    if (rnd() > v.chance * (fun === 'full' ? 1 : 0.75) * lucky) continue;
    const at = _gdSpotFor(v, m, rnd);
    if (!at) continue;
    out.push(Object.assign({ id: v.id, def: v, motion: v.motion, t: rnd() }, at));
  }
  // the rarest first, then a fair mix
  const rank = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
  out.sort((a, b) => rank[a.def.rarity] - rank[b.def.rarity]);
  return out.slice(0, max);
}

/* ---------- snapshots ---------- */
function gardenSnapshot() {
  try {
    if (!gardenWorldReady()) return null;
    const m = gardenModel();
    const plants = m.plants.slice(0, GARDEN_SNAPSHOT_MAX.plants).map(p => [p.def.id, p.x, p.y, p.stage, p.variant, (p.thirsty ? 1 : 0) | (p.overgrown ? 2 : 0) | (p.ripe ? 4 : 0)]);
    const decor = m.decor.slice(0, GARDEN_SNAPSHOT_MAX.decor).map(d => [d.def.id, d.x, d.y, d.r, d.v]);
    const out = { v: 1, wv: m.wv, lh: m.lh, cv: 1, lv: m.level.level, season: m.season, areas: m.areas.slice(), plants, decor, heart: m.heart, at: Math.floor(m.now) };
    { const L = gardenLandsWire(m); out.areas = L.areas; out.ls = L.ls; if (L.lf.length) out.lf = L.lf; if (L.lc.length) out.lc = L.lc; if (L.lz.length) out.lz = L.lz; if (L.lr) out.lr = L.lr; }   // the land: at most 12 plain areas for an older friend, the real answer beside them
    { const fp = gardenFeatureWire(); if (fp.length) out.fp = fp; }
    { const rp = gardenSightWire(); if (rp.length) out.rp = rp; }
    if (typeof GARDEN_WORKS !== 'undefined') { const wk = GARDEN_WORKS.filter(d => gardenHas('gear:' + d.id) > 0).map(d => d.id); if (wk.length) out.wk = wk; }   // 2.38: so a friend walks on your longer pier
    if (typeof gardenDesignWireSaved === 'function') { const dz = gardenDesignWireSaved(); if (dz) out.dz = dz; }   // what you drew, moved and made: never the draft you are still working on
    if (typeof gardenExploreIds === 'function' && typeof gpGet === 'function') { const ex = gardenExploreIds().filter(id => gpGet('explore.' + id)); if (ex.length) out.ex = ex.slice(0, 16); }   // 2.74.1: the trail puzzles solved here, so a friend's trail stop says so too (94-garden-wonder-h-trails.js)
    if (typeof gardenFolkSnap === 'function') { const fk = gardenFolkSnap(); if (fk && fk.length) out.fk = fk; }   // the vale's folk's homes (94-garden-wonder-0vale-folk.js): a visit sees who lives where
    if (typeof gardenTideWire === 'function') { const ti = gardenTideWire(); if (ti) out.ti = ti; }   // the strand (94-garden-tide-0rules.js): its own number, how rich its next low water is, the last storm, so a friend sees the same tide and finds
    try { const sea = typeof gardenSeaWire === 'function' ? gardenSeaWire() : null; if (sea) out.sea = sea; } catch (e) { /* optional */ }   // (Phase 4) your little boat, its look and name, and what you have done at sea (94-garden-zz-9sea-0rules.js)
    if (typeof GARDEN_GATE_ITEMS !== 'undefined') { const gk = Object.keys(GARDEN_GATE_ITEMS).filter(k => gardenHas('gk:' + k) > 0); if (gk.length) out.gk = gk.slice(0, 12); }   // 2.74.1: the gates' finds you hold, so a friend's gate sign says what yours does (94-garden-wonder-7gates.js)
    if (m.rain && (m.rain.snow || m.rain.now)) out.wx = m.rain.snow ? 2 : 1;   // 2.28: is it raining (1) or snowing (2) over your garden now? A visit has the same sky
    // 2.28: your time zone and your sunrise and sunset, so a friend who visits sees your sky as it is for you now (the offset tells them roughly where you are in the world)
    try {
      out.tz = Math.max(-840, Math.min(840, Math.round(Clock.offset(m.now))));
      const w = _gdWeather(), mn = (s) => { const x = /(\d{1,2}):(\d{2})/.exec(String(s || '')); return x ? +x[1] * 60 + +x[2] : NaN; };
      const kept = w && w.today ? null : _gdSunKept(), up = w && w.today ? mn(w.today.sunrise) : kept ? mn(kept.up) : NaN, dn = w && w.today ? mn(w.today.sunset) : kept ? mn(kept.down) : NaN;
      if (Number.isFinite(up) && Number.isFinite(dn) && up >= 0 && up < 1440 && dn >= 0 && dn < 1440) { out.sr = up; out.ss = dn; }
    } catch (e) { /* their own clock then */ }
    try { const sh = typeof gardenShowWire === 'function' ? gardenShowWire() : null; if (sh) out.sh = sh; } catch (e) { /* the showcase is optional */ }   // 2.22: the tank and the case
    try { const jn = typeof gardenJournalSnap === 'function' ? gardenJournalSnap() : null; if (jn) out.jn = jn; } catch (e) { /* the journal is optional */ }   // what friends may read of your Field Journal: caught ids and best sizes
    try { const sp = typeof gardenSpecWire === 'function' ? gardenSpecWire() : null; if (sp) out.sp = sp; } catch (e) { /* specimens are optional */ }   // your best few, for friends: ids and numbers, an older app drops the field
    try { const ca = typeof gardenCatchWire === 'function' ? gardenCatchWire() : null; if (ca) out.ca = ca; } catch (e) { /* the lake is optional */ }   // the lake: its hall, its rack, its records
    try { const tk = typeof petBookWire === 'function' ? petBookWire() : null; if (tk && tk.length) out.tk = tk; } catch (e) { /* tricks are optional */ }   // 2.23: ids of what your pet can do, for friends who visit
    try { const j = typeof gpJourney === 'function' ? gpJourney() : null; if (j && Number(j.back) > m.now) out.pa = Math.floor(j.back); } catch (e) { /* optional */ }   // their pet is away until then (94-garden-play-1pet.js): a time, so an old copy stops saying so by itself
    try { const rf = typeof gardenRoomsWire === 'function' ? gardenRoomsWire() : null; if (rf) out.rf = rf; } catch (e) { /* optional */ }   // what stands in your hidden rooms
    try { const hs = typeof gardenHouseWire === 'function' ? gardenHouseWire() : null; if (hs) out.hs = hs; } catch (e) { /* optional */ }   // your own house: its rooms and what stands in them (94-garden-house-6share.js)
    try { const bk = typeof gardenBuildWire === 'function' ? gardenBuildWire() : null; if (bk) out.bk = bk; } catch (e) { /* optional */ }   // how you have painted your buildings: ids and small numbers, an older app drops the field
    try { const wd = typeof gardenWonderWire === 'function' ? gardenWonderWire() : null; if (wd) out.wd = wd; } catch (e) { /* optional */ }   // the sky you have learned, your cairn (94-garden-wonder-*.js)
    try { const nt = typeof gardenNightWire === 'function' ? gardenNightWire() : null; if (nt) out.nt = nt; } catch (e) { /* optional */ }
    try { const fa = typeof gardenFairWire === 'function' ? gardenFairWire() : null; if (fa) out.fa = fa; } catch (e) { /* optional */ }   // (p7fair) the travelling fair: the plan, the last visit, this year's bests (94-garden-zz-8fair-1core.js)   // after dark: the last rain, your weather guess, lanterns and named stars (94-garden-zz-afterdark-*.js)
    try { const tg = typeof gardenTogetherWire === 'function' ? gardenTogetherWire() : null; if (tg) out.tg = tg; } catch (e) { /* optional */ }   // what you share with friends (94-garden-zz-*.js)
    try { const wi = typeof gardenWinterWire === 'function' ? gardenWinterWire() : null; if (wi) out.wi = wi; } catch (e) { /* optional */ }   // the winter drop: blade lines on the ice, a real snow spell, your skates (94-garden-zz-8winter-6wire.js)
    try { if (typeof gartMoveTell === 'function') { const t = gartMoveTell(); out.pf = [t.h, t.g]; } } catch (e) { /* optional */ }   // (move360) which way you face (sixteenths) and how you last walked: a friend who arrives sees you turned the right way
    try { const mu = typeof gardenMuseumWire === 'function' ? gardenMuseumWire() : null; if (mu) out.mu = mu; } catch (e) { /* optional */ }   // (build2) the museum: ids and numbers, no names (94-garden-build2-3museum.js)
    try { const p1 = typeof gardenP1Wire === 'function' ? gardenP1Wire() : null; if (p1) out.p1 = p1; } catch (e) { /* optional */ }   // (p1pockets) the odd thing, displays at home, tumblers, chimes, work beds, letters (94-garden-p1pockets-1kit.js)
    if (typeof gardenDropRows === 'function') out.dr = gardenDropRows(_gdG());   // (build phase 1) where carried things were set down: [[key, item, x tenths, y tenths]], always there (empty: all at home), so a friend knows this garden says it
    try { const dw = typeof gardenDepthWire === 'function' ? gardenDepthWire() : null; if (dw && dw.pw) out.pw = dw.pw; if (dw && dw.dp) out.dp = dw.dp; } catch (e) { /* optional */ }   // (the depth lane) where you are (up on a floor, beneath a bridge, in a tunnel), the tunnels' state: an older app drops both
    try { const gw = typeof gardenGrowWire === 'function' ? gardenGrowWire(m) : null; if (gw) out.gw = gw; } catch (e) { /* optional */ }   // (Phase 5) the colours your bees bred and what your hives make (94-garden-grow-9friends.js): an older app drops it
    return out;
  } catch (e) { console.error('[garden]', e); return null; }
}

/* ---------- facts, ribbons, daily tasks, quests ---------- */
function _gdDayFacts(g, m, from, to) {
  const f = { watered: 0, harvests: 0, planted: 0, fed: 0, pruned: 0, bouquets: 0, sold: 0, tasks: 0, focusMin: 0, visitors: 0, visitorKinds: 0, decorated: 0, waterDays: 0, dailyDone: 0, fished: 0, netted: 0 };
  const A = _gdAct(), kinds = new Set();
  for (let d = from, i = 0; d <= to && i < 8; d = _gdAddDays(d, 1), i++) {
    const wn = Object.keys(g.wl[d] || {}).length;
    f.watered += wn; if (wn || (m.rain.last && _gdDayOf(m.rain.last) === d)) f.waterDays++;
    const r = A.days.get(d); if (r) { f.tasks += r.n; f.focusMin += r.focusMin; }
    for (const v of Object.keys(g.vd[d] || {})) kinds.add(v);
    if (g.vd[d]) f.visitors += Object.keys(g.vd[d]).length;
    f.dailyDone += Object.keys(g.dt[d] || {}).length;
  }
  f.visitorKinds = kinds.size;
  for (const e of Object.values(g.led)) {
    if (!e || !e.d || e.d < from || e.d > to) continue;
    const k = _GD_N_KINDS[e.k]; if (k && k in f) f[k] += Number(e.n) || 0;
  }
  for (const d of m.decor) if (d.at && _gdDayOf(d.at) >= from && _gdDayOf(d.at) <= to && d.uid.length > 4) f.decorated++;
  if (m.rain.now) f.watered = Math.max(f.watered, 99);   // the rain did it for you
  return f;
}
function _gdTaskRows(defs, f, doneMap, key) {
  return defs.map(t => {
    const want = t.n, have = Math.min(want, f[t.fact] || 0);
    return { def: t, id: t.id, label: t.label.replace('{n}', String(want)), n: want, have, done: have >= want, claimed: !!(doneMap && doneMap[t.id]), key, reward: _gdRewardOf(GARDEN_DAILY.includes(t) ? 'dt' : 'wq', t.id, key) };
  });
}
function gardenDailyTasks(mArg) {
  const g = _gdG(), m = mArg || gardenModel(), today = m.today;
  return _gdTaskRows(gardenPickDaily(today, m.level.level), _gdDayFacts(g, m, today, today), g.dt[today], today);
}
function gardenWeekQuests(mArg) {
  const g = _gdG(), m = mArg || gardenModel(), wk = _gdWeekFrom(m.today);
  // 2.23: one more for the time of year, as well as the week's three
  const seasonal = GARDEN_QUESTS.filter(q => q.season === m.season);
  return _gdTaskRows(gardenPickQuests(wk, m.level.level).concat(seasonal), _gdDayFacts(g, m, wk, m.today), g.wq[wk], wk);
}
function gardenFacts(mArg) {
  const g = _gdG(), m = mArg || gardenModel(), w = m.wallet;
  const disc = Object.keys(g.disc);
  const vis = disc.filter(id => gardenVisitor(id));
  let cat = null;   // 2.22: fishing and bug catching (94-garden-fish-2core.js)
  try { cat = typeof gardenCatchFacts === 'function' ? gardenCatchFacts(m) : null; } catch (e) { cat = null; }
  let soc = null;   // ── garden-social ── visits, waterings, gifts, signatures and hearts with friends (94-garden-social-1core.js)
  try { soc = typeof gardenSocialFacts === 'function' ? gardenSocialFacts() : null; } catch (e) { soc = null; }
  let rgn = null;   // a region's page finished (94-garden-regions-1core.js)
  try { rgn = typeof gardenRegionFacts === 'function' ? gardenRegionFacts() : null; } catch (e) { rgn = null; }
  let dep = null;   // (the depth lane) the bridges and piers you have swum under (94-garden-zz-8depth-1under.js)
  try { dep = typeof gardenDepthFacts === 'function' ? gardenDepthFacts() : null; } catch (e) { dep = null; }
  let hsf = null;   // your own house: rooms built, housewarmings, cosy stars (94-garden-house-4grow.js)
  try { hsf = typeof gardenHouseFacts === 'function' ? gardenHouseFacts() : null; } catch (e) { hsf = null; }
  let vf3 = null;   // (folk3) games with the vale's folk: wins and bests (94-garden-wonder-folk3-1games.js)
  try { vf3 = typeof gardenFolkFacts === 'function' ? gardenFolkFacts() : null; } catch (e) { vf3 = null; }

  let p1f = null;   // (p1pockets) things on show at home, odd things found, polished stones... (94-garden-p1pockets-1kit.js)
  try { p1f = typeof gardenP1Facts === 'function' ? gardenP1Facts() : null; } catch (e) { p1f = null; }
  let p3f = null;   // (p3folk) favourites found, keepsakes, birthdays, teas, walks, chores (94-garden-wonder-p3folk-0base.js)
  try { p3f = typeof gardenP3Facts === 'function' ? gardenP3Facts() : null; } catch (e) { p3f = null; }
  let sea = null;   // (Phase 4) out on the water: your little boat's stages, races home (94-garden-zz-9sea-0rules.js)
  try { sea = typeof gardenSeaFacts === 'function' ? gardenSeaFacts() : null; } catch (e) { sea = null; }
  let grw = null;   // (Phase 5) colours bred, two-vale colours, honey kinds (94-garden-grow-1cross.js)
  try { grw = typeof gardenGrowFacts === 'function' ? gardenGrowFacts(m) : null; } catch (e) { grw = null; }
  return {
    ...(p3f || {}),
    ...(sea || {}),
    ...(grw || {}),
    ...(dep || {}),
    ...(hsf || {}),
    ...(vf3 || {}),
    ...(p1f || {}),
    ...(rgn || {}),
    ...(soc || {}),
    ...(cat || {}),
    planted: w.n.planted, harvests: w.n.harvests, bouquets: w.n.bouquets, sold: w.n.sold, dailyDone: w.n.daily, crafted: w.n.crafted || 0,
    plantsFound: disc.filter(id => gardenPlant(id)).length, visitorsFound: vis.length,
    pondLife: ['frog', 'dragonfly', 'mallard'].filter(id => g.disc[id]).length,
    nightVisitors: vis.filter(id => !gardenVisitor(id).when.tod.includes('day')).length,
    seasons: GARDEN_SEASONS.filter(s => g.seen['season:' + s]).length,
    decorPlaced: m.decor.filter(d => d.def.layer !== 'ground').length,
    areas: GARDEN_AREAS.filter(a => m.areas.includes(a.id)).length, clover: (w.items.clover || 0) > 0 || !!g.disc['four-leaf-clover'] ? 1 : 0,
  };
}
function gardenRibbonRows(mArg) {
  const g = _gdG(), f = gardenFacts(mArg);
  return GARDEN_RIBBONS.map(r => ({ def: r, n: Math.min(r.of, f[r.fact] || 0), of: r.of, done: (f[r.fact] || 0) >= r.of, earned: g.rib[r.id] || '' }));
}
/** The unlock context for gardenLockOf (level, season, events, achievements, ribbons). */
function gardenUnlockCtx(mArg) {
  const g = _gdG(), m = mArg || gardenModel();
  let ach = [];
  try { ach = typeof achUnlockedIds === 'function' ? achUnlockedIds() : Object.keys((state.achievements && state.achievements.unlocked) || {}); } catch (e) { ach = []; }
  return { level: m.level.level, season: m.season, events: m.events, ach: new Set(ach), ribbons: new Set(Object.keys(g.rib)), fair: typeof gardenFairStallOpen === 'function' && gardenFairStallOpen() };   // (p7fair: the souvenir stall)
}

/* ---------- the tick: rewards, discoveries, tidying ---------- */
function gardenTickSoon(ms) { clearTimeout(_gd.tickT); _gd.tickT = setTimeout(() => { if (typeof _gw !== 'undefined' && _gw.on && window.GardenVale3D && GardenVale3D.covered()) { gardenTickSoon(700); return; } /* (not while the garden opens) */ try { gardenTick(); } catch (e) { console.error('[garden]', e); } }, ms == null ? 800 : ms); }
function gardenTick() {
  if (typeof state === 'undefined' || !state || !_gdG().since || _gd.tickBusy) return;
  _gd.tickBusy = true;
  try {
    const g = _gdG(), m = gardenModel(), today = m.today, moments = [];
    let changed = false;
    if (typeof gardenRewardTick === 'function') { try { gardenRewardTick(m); } catch (e) { console.error('[garden rewards]', e); } }   // small things for what you did today, and milestones
    if (typeof gardenGrowTick === 'function') { try { gardenGrowTick(m); if (typeof gardenPaceSettle === 'function') gardenPaceSettle(); } catch (e) { console.error('[garden grow]', e); } }   // (Phase 5) the night's new buds, and new colours in bloom (94-garden-grow-1cross.js)
    // the season you tended in (Four seasons)
    if (!g.seen['season:' + m.season] && (Object.keys(g.wl[today] || {}).length || Object.values(g.led).some(e => e && e.d === today && e.k !== 'mig'))) { g.seen['season:' + m.season] = today; changed = true; }
    // rare seeds for achievements and events: granted once, then in the shop
    const uc = gardenUnlockCtx(m);
    for (const p of GARDEN_PLANTS) {
      const u = p.unlock; if (!u) continue;
      if (u.ach && uc.ach.has(u.ach) && !g.gr['ach:' + p.id]) { g.gr['ach:' + p.id] = today; changed = true; moments.push({ kind: 'grant', text: `A rare seed for you: ${p.name}`, icon: 'sparkles', id: p.id }); }
      if (u.event && m.events.includes(u.event)) { const k = 'ev:' + p.id + ':' + today.slice(0, 4); if (!g.gr[k]) { g.gr[k] = today; changed = true; moments.push({ kind: 'grant', text: `${(GARDEN_EVENTS.find(e => e.id === u.event) || {}).label || 'An event'}: a free ${p.name} seed`, icon: 'gift', id: p.id }); } }
    }
    // daily tasks and the week's quests: paid once when done
    for (const t of gardenDailyTasks(m)) if (t.done && !t.claimed) { (g.dt[today] = g.dt[today] || {})[t.id] = today; changed = true; moments.push({ kind: 'daily', text: `Garden task done: ${t.label} · +${gardenDailyCoins(t.def)} coins`, icon: t.def.icon }); }
    const wk = _gdWeekFrom(today);
    for (const q of gardenWeekQuests(m)) if (q.done && !q.claimed) { (g.wq[wk] = g.wq[wk] || {})[q.id] = today; changed = true; moments.push({ kind: 'quest', text: `Garden quest complete: ${q.label} · +${q.def.c} coins`, icon: 'flag' }); }
    if (changed) { _gd.walletKey = ''; _gd.memoKey = ''; }
    // ribbons (after the rewards above, so their counts are in)
    const f = gardenFacts(gardenModel());
    for (const r of GARDEN_RIBBONS) if (!g.rib[r.id] && (f[r.fact] || 0) >= r.of) { g.rib[r.id] = today; changed = true; moments.push({ kind: 'ribbon', text: `Ribbon: ${r.label}`, icon: r.icon, ribbon: r.id }); }
    // level ups and new areas (each once, on any device)
    const lv = gardenWallet().level.level;
    if ((Number(g.seen.level) || 1) < lv) {
      const was = Number(g.seen.level) || 1; g.seen.level = lv; changed = true;
      moments.push({ kind: 'level', text: `Garden level ${lv}: ${gardenLevelOf(gardenWallet().xp).title}`, icon: 'sprout', level: lv });
      for (const a of GARDEN_AREAS) if (!a.buy && a.lv > was && a.lv <= lv) moments.push({ kind: 'area', text: `The ${a.name.toLowerCase()} ${/s$/.test(a.name) ? 'are' : 'is'} open`, icon: a.icon, area: a.id });
      gardenLandsTick(was, lv, moments);
    }
    // tidy: keep a week of per-day maps, fold old ledger entries by month
    if (g.seen.tidy !== today) { g.seen.tidy = today; changed = _gdTidy(g, today) || changed; }
    // the last time it rained, kept for good (once a wet hour at most): tomorrow's weather has no rows for today's rain
    if (m.rain && m.rain.last > (Number(g.seen.rainAt) || 0) && m.rain.last <= m.now) { g.seen.rainAt = m.rain.last; changed = true; }
    // several rare seeds at once (the first visit after an update): one line, not a queue of toasts
    const grants = moments.filter(x => x.kind === 'grant');
    if (grants.length > 2) { const names = grants.map(x => (gardenPlant(x.id) || {}).name).filter(Boolean); moments.splice(0, moments.length, { kind: 'grant', text: `Rare seeds for you: ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`, icon: 'sparkles' }, ...moments.filter(x => x.kind !== 'grant')); }
    if (changed) { _gdSave(); for (const x of moments) _gdMoment(x); }
  } finally { _gd.tickBusy = false; }
}
/** Visitors seen on a page or card that is on screen: the almanac and today's list. */
function gardenNoteVisitors(list) {
  if (!list || !list.length) return;
  const g = _gdG(), today = _gdToday();
  let changed = false;
  const fresh = [];
  for (const v of list) {
    const day = g.vd[today] || (g.vd[today] = {});
    if (!day[v.id]) { day[v.id] = 1; changed = true; }
    if (!g.disc[v.id]) { g.disc[v.id] = today; changed = true; fresh.push(v.def); }
  }
  if (changed) { _gdSave(); gardenTickSoon(); }
  for (const d of fresh.slice(0, 2)) _gdMoment({ kind: 'visitor', text: `New visitor: ${d.name}. ${d.blurb || ''}`.trim(), icon: 'binoculars', id: d.id });
}
/* Ledger lines that are read as "done once, for good" (a gift given once, a way opened for good) keep a mark in `seen`, which
   the 40-day fold below never touches: [line key's start, the mark's start] (the rest of the key is the same). gpGrant's
   'plg.' lines and their 'pl.gr.' marks (the starter kit, the alpha boost, every milestone); an orchard shortcut's 'sc.'. */
const _GD_ONCE_MARKS = Object.freeze([['plg.', 'pl.gr.'], ['sc.', 'sc.']]);
function _gdOnceMark(g, key, day) {
  if (!g || !g.seen || typeof key !== 'string') return false;
  for (const [line, mark] of _GD_ONCE_MARKS) if (key.startsWith(line) && key.length > line.length) { const k = mark + key.slice(line.length); if (g.seen[k]) return false; g.seen[k] = day || _gdToday(); return true; }
  return false;
}
function _gdTidy(g, today) {
  let changed = false;
  const keepFrom = _gdAddDays(today, -8);
  for (const k of ['wl', 'vd', 'fd']) for (const d of Object.keys(g[k])) if (d < keepFrom) { delete g[k][d]; changed = true; }
  const cut = _gdAddDays(today, -40);
  // daily tasks and weekly quests older than 40 days fold into the bank (their rewards and counts kept)
  const fold = (month, part) => { const b = g.bank[month] || (g.bank[month] = { c: 0, x: 0, i: {}, nn: {} }); b.c += part.c || 0; b.x += part.x || 0; _gdAddItems(b.i, part.i); if (part.nn) for (const [k, v] of Object.entries(part.nn)) b.nn[k] = (b.nn[k] || 0) + v; };
  for (const [day, mp] of Object.entries(g.dt)) {
    if (day >= cut) continue;
    for (const id of Object.keys(mp || {})) { const r = _gdRewardOf('dt', id, day); if (r) fold(day.slice(0, 7), { c: r.c, x: r.x, i: r.i, nn: { daily: 1 } }); }
    delete g.dt[day]; changed = true;
  }
  for (const [wk, mp] of Object.entries(g.wq)) {
    if (wk >= cut) continue;
    for (const id of Object.keys(mp || {})) { const r = _gdRewardOf('wq', id, wk); if (r) fold(wk.slice(0, 7), { c: r.c, x: r.x, i: r.i, nn: { quests: 1 } }); }
    delete g.wq[wk]; changed = true;
  }
  for (const [key, e] of Object.entries(g.led)) {
    if (!e || key === 'mig' || !e.d || e.d >= cut) continue;
    if ((key.startsWith('gl.o.') && (e.t === 'place' || !e.ok)) || (key.startsWith('gl.x.') && !e.ok) || (/^(gl\.t|vg)\./.test(key) && e.d >= _gdAddDays(today, -120))) continue;   // (a trade's hold is released or swapped by the host's word, never by age; the host's record of its decision is what answers a late "what became of it")   // still out in a friend's garden, or never answered: taking it back deletes this
    const nn = {}; if (e.k && _GD_N_KINDS[e.k]) nn[_GD_N_KINDS[e.k]] = Number(e.n) || 0;
    fold(e.d.slice(0, 7), { c: Number(e.c) || 0, x: Number(e.x) || 0, i: _gdWild(e.i) ? _gdResolve(e.i, 'led|' + key) : e.i, nn });   // (a wildcard folds as the seed the wallet showed for its row)
    _gdOnceMark(g, key, e.d);   // (a once-only line leaves its mark first: without it a boost was given again, and a shortcut shut again, 40 days on)
    delete g.led[key]; changed = true;
  }
  return changed;
}

/* ---------- facts that need the whole vale ----------
   Some facts for the ribbons and achievements can only be worked out by building every place in the vale (a fifth of a second).
   Away from the garden nothing about them changes, so the last answer stands: opening the app no longer stops for them. */
function gardenFactsKept(key) {
  if (String(state.view || '').startsWith('garden')) return null;
  try { return (JSON.parse(localStorage.getItem('freeflo-vale-facts') || '{}') || {})[key] || null; } catch (e) { return null; }
}
function gardenFactsKeep(key, f) {
  try { const all = JSON.parse(localStorage.getItem('freeflo-vale-facts') || '{}') || {}; const s = JSON.stringify(f); if (JSON.stringify(all[key]) !== s) { all[key] = f; localStorage.setItem('freeflo-vale-facts', JSON.stringify(all)); } } catch (e) { /* worked out again next time */ }
  return f;
}

/* ---------- moments (the Fun level gates them) ---------- */
/** The first sentence of a note; somebody's words keep their full stop and closing mark. */
function _gdFirstSaid(text) { const t = String(text).split('. ')[0]; return t.includes('“') && !t.includes('”') ? t + '.”' : t; }
function _gdMoment(x) {
  _gdEmit(x.kind, x);
  try { if (x.kind === 'level' && x.level && typeof gardenLiveCheer === 'function') gardenLiveCheer('level', x.level); } catch (e) { /* only a cheer */ }   // 2.29.0: the others in a live garden see it
  const fun = gardenFun();
  if (fun === 'off') return;
  if (fun === 'subtle' && x.kind === 'daily') return;   // Subtle: the page shows the tick, no toast
  try { if (typeof gameAward === 'function' && ['level', 'ribbon', 'quest', 'area'].includes(x.kind)) gameAward({ kind: 'garden', key: x.kind + ':' + (x.level || x.ribbon || x.area || _gdToday()), label: x.text, quiet: fun !== 'full' }); } catch (e) { /* the game is a bonus */ }
  const now = Date.now();   // clock-ok: spacing toasts, not a date
  const wait = Math.max(0, _gd.lastToastAt + 1400 - now);
  _gd.lastToastAt = now + wait;
  setTimeout(() => {
    try {
      if (x.kind === 'ribbon' && _gdOnPage() && typeof _gmsgWhere === 'function' && typeof gardenMessage === 'function') {
        const view = _gmsgWhere(), card = view && view.querySelector('.gd-catchcard:not(.is-out)'), text = card && card.querySelector('.gd-cc-txt');
        if (card && text) {
          const rect = card.getBoundingClientRect(), style = getComputedStyle(card), px = Math.max(0, Math.min(innerWidth - 1, rect.left + rect.width / 2)), py = Math.max(0, Math.min(innerHeight - 1, rect.top + rect.height / 2));
          const top = document.elementFromPoint(px, py);
          // The entrance starts at opacity zero: its current hit surface still
          // owns this presentation, without waiting for the animation to end.
          if (card.isConnected && rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight && style.display !== 'none' && style.visibility !== 'hidden' && top && card.contains(top)) {
            const key = String(x.ribbon || x.text), existing = [...text.querySelectorAll('em[data-catch-ribbon]')].find(el => el.dataset.catchRibbon === key), line = existing || document.createElement('em');
            line.dataset.catchRibbon = key; line.textContent = String(x.text);
            if (!existing) text.appendChild(line);
            // This earned ribbon belongs with the visible catch. Keep its full
            // receipt in Recent without another message or burst between them.
            gardenMessage(x.text, { ambient: true, source: 'catch-ribbon:' + key, icon: x.icon || 'award' });
            return;
          }
        }
      }
      const away = state.view !== 'garden' && !String(state.view || '').startsWith('garden:');
      if (_gdOnPage() && typeof _gdgNote === 'function') _gdgNote(_gdFirstSaid(x.text), icon(x.icon || 'sprout'));   // in the garden, a note in the sky, not a toast
      else if (typeof toast === 'function') gardenToast(x.text, { icon: x.icon || 'sprout', kind: x.kind === 'level' || x.kind === 'ribbon' ? 'ok' : '', action: away ? { label: 'Open the garden', run: () => setView(x.kind === 'ribbon' ? 'garden:almanac' : 'garden') } : undefined });
      if (fun === 'full' && (x.kind === 'level' || x.kind === 'ribbon') && typeof _gdpBurst === 'function') _gdpBurst(x.kind);
    } catch (e) { /* the toast host is gone */ }
  }, wait);
}

/* ---------- Undo ---------- */
/** Record the current values of the paths an action will change: [['plants', uid], ['led', key], ...]. */
function _gdMark(paths) {
  const g = _gdG();
  return paths.map(([k, id]) => [k, id, g[k] && Object.prototype.hasOwnProperty.call(g[k], id) ? JSON.parse(JSON.stringify(g[k][id])) : undefined]);
}
function _gdPushUndo(label, mark) {
  const paths = new Map(); for (const [k, id] of mark) paths.set(k + '\0' + id, [k, id]);
  _gd.undo.push({ label, mark, after: _gdMark([...paths.values()]), at: _gdNow() });
  if (_gd.undo.length > 40) _gd.undo.shift();
}
function gardenCanUndo() { return _gd.undo.length > (typeof gardenVisitUndoFloor === 'function' ? gardenVisitUndoFloor() : 0) || (typeof gardenVisitCanUndo === 'function' && gardenVisitCanUndo()); }
/** Undo steps that would bring back this record or this queued post are over: it has moved on, and bringing it back would make two. */
function _gdUndoDrop(map, id) {
  const before = _gd.undo.length;
  _gd.undo = _gd.undo.filter(u => !u.mark.some(r => r[0] === map && r[1] === id));
  if (_gd.undo.length !== before) gardenRepaintSoon();
}
function _gdUndoSame(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every(k => Object.prototype.hasOwnProperty.call(b, k) && _gdUndoSame(a[k], b[k]));
}
/** Only this step's rows may roll back. A visitor or another synced copy can
 * change them or fill a former footprint without adding to this Undo stack. */
function _gdUndoWhy(u, g) {
  for (const [k, id, expected] of u.after || []) {
    const current = g[k] && g[k][id], value = current === undefined ? undefined : JSON.parse(JSON.stringify(current));
    if (!_gdUndoSame(expected, value)) return 'That changed after this step. It cannot be undone now.';
  }
  if (typeof gardenPierUndoWhy === 'function') { const why = gardenPierUndoWhy(u, g); if (why) return why; }
  const restore = new Map(), changed = { plants: new Set(), decor: new Set() }, spatial = [];
  for (const row of u.mark) {
    const [k, id] = row; if (!changed[k]) continue;
    const key = k + '\0' + id; if (!restore.has(key)) restore.set(key, row);
  }
  for (const row of restore.values()) {
    const [k, id, old] = row, current = g[k] && g[k][id], identity = k === 'plants' ? 'p' : 'd';
    if (!old && !current || old && current && old.x === current.x && old.y === current.y && old[identity] === current[identity]) continue;
    changed[k].add(id); spatial.push(row);
  }
  if (!spatial.length) return '';
  const m = gardenModel(), occ = new Map();
  for (const [cell, occupied] of m.occ) {
    const c = { ...occupied };
    if (changed.plants.has(c.plant)) delete c.plant;
    if (changed.decor.has(c.decor)) delete c.decor;
    if (changed.decor.has(c.ground)) delete c.ground;
    occ.set(cell, c);
  }
  const view = { ...m, occ };
  for (const [k, id, old] of spatial) {
    if (!old) continue;
    const def = k === 'plants' ? gardenPlant(old.p) : gardenDecor(old.d); if (!def) continue;
    const kind = k === 'plants' ? 'plant' : 'decor', why = _gdPlaceOk(view, def, old.x, old.y, kind, undefined, { back: true });
    if (why) return 'Cannot undo here: ' + why + '.';
    const w = kind === 'plant' ? def.fp || 1 : def.w || 1, h = kind === 'plant' ? def.fp || 1 : def.h || 1, layer = kind === 'plant' ? 'plant' : def.layer === 'ground' ? 'ground' : 'decor';
    for (let y = old.y; y < old.y + h; y++) for (let x = old.x; x < old.x + w; x++) { const key = x + ',' + y; let c = occ.get(key); if (!c) occ.set(key, c = {}); c[layer] = id; }
  }
  return '';
}
function gardenUndo() {
  // (build phase 1) on a friend's garden: what you put down there goes back into your bag (94-garden-visit-0world.js)
  if (typeof gardenVisitCanUndo === 'function' && gardenVisitCanUndo()) return gardenVisitUndo();
  const u = _gd.undo.length > (typeof gardenVisitUndoFloor === 'function' ? gardenVisitUndoFloor() : 0) && _gd.undo[_gd.undo.length - 1];
  if (!u) { if (typeof toast === 'function') gardenToast(typeof gardenVisitOn === 'function' && gardenVisitOn() ? 'Nothing of yours to take back here yet.' : 'Nothing to undo in the garden.', { icon: 'undo-2' }); return false; }
  const g = _gdG();
  const why = _gdUndoWhy(u, g); if (why) { if (typeof toast === 'function') gardenToast(why, { icon: 'undo-2' }); return false; }
  _gd.undo.pop();
  // (build phase 1) a step made by gardenDo goes back by its inverse op, through the same rules file (94-garden-build-1do.js)
  if (u.inv && typeof _gbdUndoApply === 'function') _gbdUndoApply(u, g);
  // newest first, so a path marked twice ends at its oldest value
  else for (const [k, id, old] of u.mark.slice().reverse()) { if (!g[k]) g[k] = {}; if (old === undefined) delete g[k][id]; else g[k][id] = old; }
  _gdSave();
  if (typeof toast === 'function' && !_gdOnPage()) gardenToast(`Undone: ${u.label}`, { icon: 'undo-2' });
  return true;
}
function _gdDone(msg, label, mark, o) {
  o = o || {};
  _gdPushUndo(label, mark);
  if (o.noPaint) _gdSaveQuiet(); else { _gdSave(); gardenTickSoon(); }   // (noPaint: what changed draws itself, a carried thing set down)
  // 2.23: on the garden itself the world answers (a sparkle, a number) and the Undo pill stays by the hotbar; a toast is for the palette and Home
  if (msg && !o.quiet && typeof toast === 'function' && !_gdOnPage()) {
    const u = _gd.undo[_gd.undo.length - 1];
    gardenToast(msg, { icon: o.icon || 'sprout', timeout: 5000, action: { label: 'Undo', run: () => { if (_gd.undo[_gd.undo.length - 1] === u) gardenUndo(); else if (typeof toast === 'function') gardenToast('That has moved on: other garden changes came after it.', { icon: 'undo-2' }); } } });
  }
  return { ok: true, msg };
}
function _gdNo(msg) { return { ok: false, msg }; }
/* ---------- a friend's things in your garden (docs/dev/GARDEN_TOGETHER.md section 7), whoever picks or puts away: you, or the assistant ---------- */
const GD_POST_HOLD_MS = 6000;   // your own pick or put-away waits this long before it is posted (Undo takes it out of the queue); then it goes, and so does the Undo step
function _gdPostsSoon() { if (typeof gardenLivePostsSoon === 'function') gardenLivePostsSoon(); }
/**
 * A friend's share of what was just picked: out of `items`, queued in the same save. The id says which pick of which plant, so it can only arrive once
 * however often it is made. What cannot travel (a four-leaf clover) stays here. -> rows for the Undo mark.
 */
function _gdCropShare(rec, uid, items, hold) {
  if (!rec || !rec.by || !rec.gi) return [];
  const share = typeof gardenLiveShareOf === 'function' ? gardenLiveShareOf(rec.by) : 'keeper';
  if (share === 'owner') return [];
  const post = [];
  for (const k of Object.keys(items)) {
    if (!/^(crop|seed):/.test(k) || (typeof glPostItemOk === 'function' ? !glPostItemOk(k) : !k.startsWith('crop:'))) continue;
    const n = items[k], theirs = share === 'split' ? Math.ceil(n / 2) : n;
    if (theirs > 0) post.push([k, Math.min(99, theirs)]);
    if (n - theirs > 0) items[k] = n - theirs; else delete items[k];
  }
  if (!post.length) return [];
  const id = 'c' + uid + '-' + (Number(rec.hc) || 0), rows = _gdMark([['gq', id]]);
  _gdG().gq[id] = { to: rec.by, why: 'crop', i: rec.gi, items: post, at: _gdNow(), ...(hold ? { hold: _gdNow() + GD_POST_HOLD_MS } : {}) };
  _gdPostsSoon();
  return rows;
}
/** A friend's decoration leaves your garden: it goes back to their bag by post, once. -> rows for the Undo mark. */
function _gdDecorBack(rec, hold) {
  if (!rec || !rec.own || !rec.gi) return [];
  const id = 'b' + rec.gi + '0', rows = _gdMark([['gq', id]]);
  _gdG().gq[id] = { to: rec.own, why: 'back', i: rec.gi, at: _gdNow(), ...(hold ? { hold: _gdNow() + GD_POST_HOLD_MS } : {}) };
  _gdPostsSoon();
  return rows;
}
/** You did something final to a record visitors have touched: their lines about it can no longer be undone, and Put my garden back leaves it alone. -> rows for the Undo mark. */
function _gdLiveTouched(uid) {
  const g = _gdG(), rows = [];
  for (const [k, e] of Object.entries(g.gl)) if (e && e.u === uid && !e.undone && !e.over) { rows.push(['gl', k, JSON.parse(JSON.stringify(e))]); e.over = 'own'; }
  if (g.glc && g.glt[uid] !== '!') { rows.push(..._gdMark([['glt', uid]])); g.glt[uid] = '!'; }
  return rows;
}
function _gdOnPage() { return typeof _gdp !== 'undefined' && !!_gdp.root && _gdp.root.isConnected && (state.view === 'garden' || (typeof gardenVisitOn === 'function' && gardenVisitOn())); }
/** On a visit every garden action is a request to the garden's owner, or waits for them: it never writes your own garden (94-garden-visit-0world.js). Null: no visit, carry on. */
function _gdvAsk(t, a) { return typeof gardenVisitAct === 'function' ? gardenVisitAct(t, a) : null; }
function _gdLed(k, body) { const key = k + '.' + _gdToday() + '.' + _gdUid(''); _gdG().led[key] = Object.assign({ d: _gdToday(), k }, body); return key; }

/* ---------- actions ---------- */
function _gdCellFree(m, x, y, w, h, ignore) {
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
    const c = m.occ.get((x + dx) + ',' + (y + dy));
    if (!c) continue;
    if (c.plant && c.plant !== ignore) return 'Something is already growing there';
    if (c.decor && c.decor !== ignore) return 'There is a decoration there';
  }
  return '';
}
function _gdPlaceOk(m, def, x, y, kind, ignore, o) {   // o.back: putting something back where it was (an Undo): only what is there now counts
  if (m.worldPending) return 'The garden update needs to finish before you can place anything';
  if (m.visit && m.visit.no[kind === 'decor' ? 'decor' : 'plant']) return m.visit.no[kind === 'decor' ? 'decor' : 'plant'];   // your level there does not reach this: the ghost goes red
  const why = gardenCellOk(def, x, y, m.level.level, kind);
  if (why) return why;
  const w = kind === 'decor' ? def.w || 1 : def.fp || 1, h = kind === 'decor' ? def.h || 1 : def.fp || 1;
  if (kind === 'decor' && def.layer === 'ground') {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) { const c = m.occ.get((x + dx) + ',' + (y + dy)); if (c && ((c.ground && c.ground !== ignore) || c.plant)) return c.plant ? 'Something is growing there' : 'There is a path there already'; }
    return '';
  }
  if (kind !== 'decor') for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) { const c = m.occ.get((x + dx) + ',' + (y + dy)); if (c && c.ground && c.ground !== ignore) return 'That is a path: plants go in the beds'; }
  return _gdCellFree(m, x, y, w, h, ignore) || (kind === 'decor' && !(o && o.back) && typeof gardenDecor === 'function' && gardenDecor(def.id) ? _gdClearOfThings(m, x, y, w, h) : '');
}
/** Rule 12, nothing overlaps (fix loop 1, 21 Nov 2026: a lantern put down on the signpost's foot had its head drawn over the post). A thing
 *  you put down keeps clear, by footprint, of what already stands in the vale:
 *   - every standing object of the layout (any kind: a signpost, a stall, a cottage, a lamp): one square round its footprint, and the
 *     squares its picture rises over behind it (its height, from the layout's own `tall`), so nothing stands on its foot, on its door step
 *     or hidden behind it;
 *   - anything the walker is stopped by that is not one of your own decorations (a painted bench or tree trunk, a log seat, a wall);
 *   - anything lying about that can be picked up (a basket, a log), where it lies now or at its own place.
 *  Read from the layout and the walking data only, so any layout works with no change here (rule 17). '' or a plain reason. */
const GD_PUT_GAP = 1;
function _gdClearOfThings(m, x, y, w, h) {
  const x1 = x + w, y1 = y + h, G = GD_PUT_GAP, the = (n) => { const w2 = _gdPutName({ name: n || 'something' }); return w2.charAt(0).toUpperCase() + w2.slice(1); };
  for (const p of typeof gardenPropsNow === 'function' ? gardenPropsNow() : []) {
    if (!p || p.walk || p.art === 'turf' || p.kind === 'ld-turf' || (p.needs && !gardenWorkOwned(p.needs))) continue;
    const pw = p.w || 1, ph = p.h || 1, rise = Math.max(ph, Math.ceil(Number(p.tall) || ph));   // (its picture over the squares behind it)
    if (x < p.x + pw + G && x1 > p.x - G && y < p.y + ph + G && y1 > p.y + ph - rise - G) return `Too close to ${_gdPutName(p)}: leave a step round it`;
  }
  const S = typeof _gw !== 'undefined' && _gw.solids;
  if (S && S.list) for (const r of S.list) {
    if (/^decoration:/.test(r.src || '')) continue;   // (your own decorations: their squares, above)
    if (r.x0 < x1 && r.x1 > x && r.y0 < y1 && r.y1 > y) { const n = String(r.src || '').replace(/^(small prop|tree trunk|placed [\w-]+|decoration): ?/, '').replace(/ ?\[.*\]$/, '').replace(/ ?[(,].*$/, '').trim(); const w = n ? _gdPutName({ name: n }) : 'something'; return w.charAt(0).toUpperCase() + w.slice(1) + ' is in the way'; }
  }
  try {
    const near = (tx, ty) => tx > x - 0.3 && tx < x1 + 0.3 && ty > y - 0.2 && ty < y1 + 0.5;
    if (typeof _gbdThings === 'function') for (const t of _gbdThings().values()) {
      const at = typeof gardenDropAt === 'function' ? gardenDropAt(t.id) : null, held = typeof _gbdHolder === 'function' && !!_gbdHolder(t.id);   // (in somebody's arms: not lying there)
      const tx = at ? at.x : t.x, ty = at ? at.y : t.y; if (!held && near(tx, ty)) { const K = GARDEN_KINDS[t.kind]; return `${the(K && K.name)} is lying there: pick it up first`; }
    }
  } catch (e) { /* no things to carry in this layout */ }
  return '';
}
/** 'the signpost', 'the market stall', 'Fleet Falls' (a name of its own keeps its capitals). */
function _gdPutName(p) {
  const n = String((p && p.name) || 'that');
  if (/^(The|An|A) /.test(n)) return 'the ' + n.replace(/^(The|An|A) /, '');
  return /^[A-Z][^A-Z]*$/.test(n) ? 'the ' + n.charAt(0).toLowerCase() + n.slice(1) : n;
}
/** Plant a seed from your bag. o {quiet, variant}. */
function gardenPlantAt(plantId, x, y, o) {
  o = o || {};
  { const v = _gdvAsk('plant', { id: plantId, x, y }); if (v) return v; }
  const def = gardenPlant(plantId); if (!def) return _gdNo('Unknown seed');
  // (build phase 1) one op through the rules file (94-garden-build-0rules.js): checked, applied once, Undo by its inverse
  const g = _gdG(), uid = _gdUid('p'), now = _gdNow(), day = _gdToday();
  const variants = (def.look.v || []).length || 1, fresh = !g.disc[def.id];
  const r = gardenDo({ o: 'plant', i: 'seed:' + def.id, x, y, u: uid, v: o.variant != null ? o.variant : gardenHash(uid) % variants, lk: 'p.' + day + '.' + uid, at: now, day },
    { msg: o.quiet ? '' : `Planted ${_gdA(def.name)}${fresh ? ' · new in your almanac' : ''}`, label: `planting ${def.name}`, icon: 'sprout' });
  if (r.ok) _gdEmit('plant', { id: def.id, x, y });
  return r;
}
function _gdA(name) { return (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name.toLowerCase().replace(/^the /, ''); }
/** Water one plant (o.quiet: part of a sweep). */
function gardenWater(uid, o) {
  o = o || {};
  { const v = _gdvAsk('water', { uid }); if (v) return v; }
  const m = gardenModel(), p = gardenPlantById(m, uid);
  if (!p) return _gdNo('Nothing to water there');
  // (build phase 1) one op through the rules file: the can, the rain and thirst are its check (gardenOpWorld waterWhy)
  const r = gardenDo({ o: 'water', u: uid, dry: p.dry, at: m.now, day: m.today }, { msg: o.quiet ? '' : `Watered the ${p.def.name.toLowerCase().replace(/^the /, '')}`, label: 'watering', icon: 'droplet', quiet: o.quiet });
  if (r.ok) _gdEmit('water', { uid, x: p.x, y: p.y, fp: p.fp });
  return r;
}
/** Water every plant that wants it (the thirstiest first), as far as the can goes. */
function gardenWaterAll(o) {
  o = o || {};
  { const v = _gdvAsk('waterAll', {}); if (v) return v; }
  const m = gardenModel();
  if (m.rain.now) return _gdNo('The rain is watering everything for you');
  const want = m.plants.filter(p => p.def.thirst && p.def.special !== 'heart' && (p.thirsty || (m.now - p.lastWater) / _GD_H >= Math.min(8, p.def.thirst / 2)))
    .sort((a, b) => b.dry - a.dry || a.lastWater - b.lastWater);
  if (!want.length) return _gdNo('Everything has had a drink');
  const left = m.water.left; if (left < 1) return _gdNo('The can is empty: it refills tomorrow, and with every task you finish');
  const g = _gdG(), today = m.today, list = want.slice(0, left);
  const mark = _gdMark([['wl', today], ...list.map(p => ['plants', p.uid])]);
  for (const p of list) { const pl = g.plants[p.uid]; pl.dh = Math.round(((Number(pl.dh) || 0) + p.dry) * 10) / 10; pl.w = m.now; (g.wl[today] = g.wl[today] || {})[p.uid] = 1; }
  _gdEmit('water', { n: list.length, cells: list.map(p => [p.x, p.y, p.fp]) });
  const more = want.length - list.length;
  return _gdDone(`Watered ${list.length} plant${list.length === 1 ? '' : 's'}${more ? ` · ${more} more when the can refills` : ''}`, 'watering', mark, { icon: 'droplets', quiet: o.quiet });
}
function gardenFeed(uid) {
  { const v = _gdvAsk('feed', { uid }); if (v) return v; }
  const m = gardenModel(), p = gardenPlantById(m, uid);
  if (!p) return _gdNo('Nothing to feed there');
  if (p.def.special === 'heart') return _gdNo('The old oak grows with your work, not with feed');
  if (gardenHas('fertiliser') < 1) return _gdNo('No compost: put weeds and leaves in a compost bin');
  const g = _gdG(), pl = g.plants[uid];
  if (pl.f && _gdDayOf(pl.f) === m.today) return _gdNo('Fed today already: tomorrow it can have more');
  if (p.stage >= 4 && !p.def.yield) return _gdNo('Fully grown: save the feed for something younger');
  const lk = 'f.' + m.today + '.' + uid;
  const mark = _gdMark([['plants', uid], ['led', lk]]);
  pl.f = m.now; pl.fb = (Number(pl.fb) || 0) + 12;
  g.led[lk] = { d: m.today, k: 'f', i: { fertiliser: -1 }, x: 1, n: 1 };
  { const q = gardenPlantById(m, uid); _gdEmit('feed', { uid, x: q ? q.x : 0, y: q ? q.y : 0, fp: q ? q.fp : 1 }); }
  return _gdDone(`Fed the ${p.def.name.toLowerCase().replace(/^the /, '')}: half a day’s growth`, 'feeding', mark, { icon: 'flask-conical' });
}
function gardenPrune(uid) {
  { const v = _gdvAsk('weed', { uid }); if (v) return v; }
  const m = gardenModel(), p = gardenPlantById(m, uid);
  if (!p) return _gdNo('Nothing to trim there');
  if (p.stage < 3) return _gdNo('Too young for a trim');
  const g = _gdG(), pl = g.plants[uid];
  if (pl.pr && m.now - pl.pr < 20 * _GD_H) return _gdNo('Trimmed today already');
  const rnd = gardenRand('gd-prune|' + uid + '|' + m.today);
  const luck = m.decor.some(d => d.def.effect && d.def.effect.kind === 'luck') ? 0.05 : 0;
  const cut = p.def.price > 0 && !p.def.unlock && rnd() < (_gdOwnsTool('golden-shears') ? 0.5 : 0.25) + luck;
  const lk = 'r.' + m.today + '.' + uid;
  const mark = _gdMark([['plants', uid], ['led', lk]]);
  pl.pr = m.now;
  const gcut = pl.xh && typeof gardenGrowCutItem === 'function' ? gardenGrowCutItem(pl, rnd, m) : '';   // (Phase 5) a bred colour's cutting, the first trim always (94-garden-grow-1cross.js)
  g.led[lk] = { d: m.today, k: 'r', x: 2, n: 1, i: gcut ? { [gcut]: 1 } : cut ? { ['seed:' + p.def.id]: 1 } : undefined };
  _gdEmit('prune', { uid, id: p.def.id, x: p.x, y: p.y, fp: p.fp });
  return _gdDone(gcut ? `A tidy trim, and a cutting: ${typeof gardenGrowItemName === 'function' ? gardenGrowItemName(gcut) : 'a cutting'}` : cut ? `A tidy trim, and a cutting: +1 ${p.def.name} seed` : `A tidy trim for the ${p.def.name.toLowerCase().replace(/^the /, '')}`, 'trimming', mark, { icon: 'scissors' });
}
/** Harvest one plant: its crop into your basket. */
function gardenHarvest(uid) {
  { const v = _gdvAsk('harvest', { uid }); if (v) return v; }
  const m = gardenModel(), p = gardenPlantById(m, uid);
  if (!p) return _gdNo('Nothing to harvest there');
  if (!p.def.yield) return _gdNo(`${p.def.name} is grown for its looks`);
  if (!p.ripe) return _gdNo(p.nextIn ? `Not ready yet: about ${_gdHoursLabel(p.nextIn)}` : 'Not ready yet');
  const r = _gdHarvestOne(m, p);
  _gdEmit('harvest', { id: p.def.id, n: r.n, x: p.x, y: p.y, fp: p.fp, gold: !!r.gold });
  return _gdDone(`Picked ${r.n} ${r.what}${r.extra}`, 'harvesting', r.mark, { icon: 'shopping-basket' });
}
/** Every ripe plant at once: one save, one Undo. */
function gardenHarvestAll() {
  { const v = _gdvAsk('harvestAll', {}); if (v) return v; }
  const m = gardenModel(), ready = m.plants.filter(p => p.ripe && p.def.yield);
  if (!ready.length) return _gdNo('Nothing is ready to pick yet');
  const marks = [], cells = [];
  let items = 0, extra = '';
  for (const p of ready) { const r = _gdHarvestOne(m, p); marks.push(...r.mark); cells.push([p.x, p.y, p.fp, p.def.id, !!r.gold]); items += r.n; if (r.extra && !extra) extra = r.extra; }
  _gdEmit('harvest', { n: items, plants: ready.length, cells });
  return _gdDone(`Harvested ${ready.length} plant${ready.length === 1 ? '' : 's'}: ${items} into your basket${extra}`, 'the harvest', marks, { icon: 'shopping-basket' });
}
/** o.visitor: a visitor picks (their share posts at once, no Undo of yours applies, and 94-garden-live-3host.js keeps the diary). */
function _gdHarvestOne(m, p, o) {
  const g = _gdG(), y = p.def.yield, uid = p.uid, visitor = !!(o && o.visitor);
  const rnd = gardenRand('gd-harvest|' + uid + '|' + (p.hc || 0) + '|' + m.today);
  let n = y.n[0] + Math.floor(rnd() * (y.n[1] - y.n[0] + 1));
  if (_gdNearEffect(m.decor, p.x, p.y, p.fp, 'scare', 2) && rnd() < 0.5) n++;
  const soilMark = typeof gardenSoilHarvest === 'function' ? _gdMark([['wd', _gsoKey(p.x, p.y)]]) : [], soil = typeof gardenSoilHarvest === 'function' ? gardenSoilHarvest(m, p, gardenRand('gd-soil|' + uid + '|' + (p.hc || 0) + '|' + m.today)) : null; if (soil) n += soil.more;   // (rich, clean ground gives more: 94-garden-grow-f1soil.js)
  const items = { ['crop:' + p.def.id]: n };
  const luck = m.decor.some(d => d.def.effect && d.def.effect.kind === 'luck') ? 0.02 : 0;
  let extra = '';
  if ((p.def.cat === 'wild' || p.def.cat === 'flower') && rnd() < 0.01 + luck + (m.plants.some(q => q.def.id === 'four-leaf-clover') ? 0.02 : 0)) { items['seed:four-leaf-clover'] = 1; items.clover = 1; extra = ' · and a four-leaf clover!'; }
  else if (rnd() < 0.04 + luck) { const pool = _gdSeedPool(q => q.rarity === 'uncommon' || q.rarity === 'rare'); const id = pool[Math.floor(rnd() * pool.length)]; items['seed:' + id] = 1; extra = ` · a ${gardenPlant(id).name} seed fell out`; }
  // 2.18.1: now and then a golden harvest, double (a small surprise; seeded so every device agrees)
  const gold = gardenRand('gd-gold|' + uid + '|' + (p.hc || 0) + '|' + m.today)() < 0.06 + (soil ? soil.gold : 0);
  if (gold) { items['crop:' + p.def.id] = n * 2; n *= 2; extra += ' · a golden harvest, double!'; }
  const lk = 'h.' + m.today + '.' + uid + '.' + (p.hc || 0);
  const mark = _gdMark([['plants', uid], ['led', lk], ['disc', 'four-leaf-clover']]); mark.push(...soilMark);
  mark.push(..._gdCropShare(g.plants[uid], uid, items, !visitor));   // a friend planted it: their share goes by post
  gardenPickShare(p, items, visitor ? o.by || '?' : '');   // (a friend at work beside you has the same: 94-garden-grow-f10hands.js)
  if (typeof gcoPicked === 'function') mark.push(...gcoPicked(visitor ? o.by || '?' : '', items));   // (4.0) a basket on the picker's arm: 94-garden-grow-f9together.js
  if (!visitor) mark.push(..._gdLiveTouched(uid));
  g.led[lk] = { d: m.today, k: 'h', i: items, x: 3, n: 1 };
  if (items.clover && !g.disc['four-leaf-clover']) g.disc['four-leaf-clover'] = m.today;
  const pl = g.plants[uid];
  if (y.regrow > 0) { pl.hv = m.now; pl.hc = (Number(pl.hc) || 0) + 1; }
  else delete g.plants[uid];
  const what = y.item || (p.def.cat === 'flower' || p.def.cat === 'wild' || p.def.cat === 'water' ? `${p.def.name.toLowerCase()} stems` : p.def.name.toLowerCase());
  return { mark, n, extra, what, gold };
}
function gardenDig(uid) {
  { const v = _gdvAsk('dig', { uid }); if (v) return v; }
  const m = gardenModel(), p = gardenPlantById(m, uid);
  if (!p) return _gdNo('Nothing to dig up there');
  const r = gardenDo({ o: 'dig', u: uid }, { pre: () => _gdLiveTouched(uid), msg: `Dug up the ${p.def.name.toLowerCase().replace(/^the /, '')}`, label: 'digging up', icon: 'shovel' });   // (build phase 1: one op; a friend's diary lines about it are closed with it)
  if (r.ok) _gdEmit('dig', { uid, id: p.def.id, x: p.x, y: p.y, fp: p.fp });
  return r;
}
function gardenMovePlant(uid, x, y) {
  { const v = _gdvAsk('move', { uid, x, y }); if (v) return v; }
  const m = gardenModel(), p = gardenPlacementItem(m, 'plant', uid);
  if (!p) return _gdNo('Nothing to move');
  if (!p.packed && p.x === x && p.y === y) return { ok: true, msg: '' };
  const r = gardenDo({ o: 'move', u: uid, m: 'plants', x, y }, { pre: () => _gdLiveTouched(uid), msg: `Moved the ${p.def.name.toLowerCase().replace(/^the /, '')}`, label: 'moving', icon: 'move' });   // (build phase 1: one op through the rules file, Undo by its inverse)
  if (r.ok) _gdEmit('move', { uid, id: p.def.id, type: 'plant', x: p.x, y: p.y, tx: x, ty: y, fp: p.fp });
  return r;
}
function gardenPlaceDecor(decorId, x, y, r) {
  { const v = _gdvAsk('place', { id: decorId, x, y, r }); if (v) return v; }
  const def = gardenDecor(decorId); if (!def) return _gdNo('Unknown decoration');
  const uid = _gdUid('d');
  const out = gardenDo({ o: 'put', i: 'decor:' + def.id, x, y, r: def.rot ? ((Number(r) || 0) & 3) : 0, u: uid }, { msg: `Placed ${_gdA(def.name)}`, label: 'placing ' + def.name.toLowerCase(), icon: 'armchair' });   // (build phase 1: one op through the rules file)
  if (out.ok) _gdEmit('decor', { uid, id: def.id, x, y });
  return out;
}
function gardenMoveDecor(uid, x, y) {
  { const v = _gdvAsk('move', { uid, x, y }); if (v) return v; }
  const m = gardenModel(), d = gardenPlacementItem(m, 'decor', uid);
  if (!d) return _gdNo('Nothing to move');
  if (!d.packed && d.x === x && d.y === y) return { ok: true, msg: '' };
  const r = gardenDo({ o: 'move', u: uid, m: 'decor', x, y }, { pre: () => _gdLiveTouched(uid), label: 'moving ' + d.def.name.toLowerCase(), quiet: true });   // (build phase 1: one op)
  if (r.ok) _gdEmit('move', { uid, id: d.def.id, type: 'decor', x: d.x, y: d.y, tx: x, ty: y });
  return r;
}
function gardenRotateDecor(uid) {
  { const v = _gdvAsk('turn', { uid }); if (v) return v; }
  const m = gardenModel(), d = gardenDecorById(m, uid);
  if (!d) return _gdNo('Nothing to turn');
  return gardenDo({ o: 'turn', u: uid }, { pre: () => _gdLiveTouched(uid), label: 'turning ' + d.def.name.toLowerCase(), quiet: true });   // (build phase 1: one op through the rules file)
}
/** Next style of a decoration (v styles). */
function gardenStyleDecor(uid) {
  { const v = _gdvAsk('turn', { uid, style: true }); if (v) return v; }
  const m = gardenModel(), d = gardenDecorById(m, uid);
  if (!d || !(d.def.v > 1)) return _gdNo('Only one style');
  return gardenDo({ o: 'turn', u: uid, s: true }, { pre: () => _gdLiveTouched(uid), label: 'restyling ' + d.def.name.toLowerCase(), quiet: true });   // (build phase 1: one op)
}
function gardenRemoveDecor(uid) {
  { const v = _gdvAsk('take', { uid }); if (v) return v; }
  const m = gardenModel(), d = gardenDecorById(m, uid);
  if (!d) return _gdNo('Nothing to put away');
  const r = gardenDo({ o: 'lift', u: uid }, { pre: () => [..._gdDecorBack(_gdG().decor[uid], true), ..._gdLiveTouched(uid)], msg: `Put the ${d.def.name.toLowerCase()} back in your bag`, label: 'putting away', icon: 'package' });   // a friend's goes back to them (build phase 1: one op)
  if (r.ok) _gdEmit('take', { uid, id: d.def.id, x: d.x, y: d.y });
  return r;
}
/** The price of something in the shop (null = not for sale now) and why not. */
function gardenPriceOf(item, mArg, ucArg) {   // (ucArg: one gardenUnlockCtx for a whole shelf)
  const m = mArg || gardenModel(), uc = ucArg || gardenUnlockCtx(m);
  const [kind, id] = String(item).includes(':') ? String(item).split(':') : ['tool', String(item)];
  if (kind === 'seed') {
    const p = gardenPlant(id); if (!p) return { price: null, why: 'Unknown' };
    // rare seeds (an achievement, a ribbon or an event) are sold once unlocked; found ones never are
    if (p.unlock && p.unlock.find && !(typeof gardenAlphaAll === 'function' && gardenAlphaAll())) return { price: null, why: gardenLockOf(p, uc) };
    const why = gardenLockOf(p, uc);
    const base = p.price || ({ rare: 40, epic: 60, legendary: 120 }[p.rarity] || 40);
    const deal = gardenDailyDeal(m.today);
    const now = typeof gardenPacePrice === 'function' ? gardenPacePrice('seed', id, base) : base;
    return { price: deal === p.id ? Math.max(1, Math.round(now / 2)) : now, why, deal: deal === p.id };
  }
  if (kind === 'decor') { const d = gardenDecor(id); if (!d) return { price: null, why: 'Unknown' }; if (d.craft) return { price: null, why: 'Made at the crafting bench' }; if (d.unlock && d.unlock.set) return { price: null, why: 'Comes with a full set in the museum' }; if (d.unlock && d.unlock.won) return { price: null, why: 'Won at a game' }; return { price: typeof gardenPacePrice === 'function' ? gardenPacePrice('decor', id, d.price) : d.price, why: gardenLockOf(d, uc) }; }
  const t = gardenTool(id); if (!t) return { price: null, why: 'Unknown' };
  // (what the shop never shows is not sold anywhere, the assistant's shop too: compost is made in the bin, and watering is free now)
  if (t.noShop) return { price: null, why: 'Made in the compost bin, never sold' };
  if (t.kind === 'can') return { price: null, why: 'Watering is free now: the cans are not sold' };
  if (t.kind !== 'consumable' && _gdOwnsTool(t.id)) return { price: null, why: 'Yours already' };
  if (t.needs && !_gdOwnsTool(t.needs)) return { price: t.price, why: 'Needs the ' + gardenTool(t.needs).name.toLowerCase() };
  return { price: t.price, why: (t.lv || 1) > m.level.level ? 'Garden level ' + t.lv : '' };
}
/** Today's deal: one seed at half price, the same on every device. */
function gardenDailyDeal(iso) {
  const pool = GARDEN_PLANTS.filter(p => p.price > 0 && !p.unlock && p.rarity !== 'common');
  return pool[gardenHash('gd-deal|' + iso) % pool.length].id;
}
/** A section for sale: {def, owned, cost, lvOk, afford, reach (its path is open), keyOk}. Null: it is not sold (the old garden's are free, at their level). */
function gardenLandInfo(id, m) {
  if (!gardenWorldReady()) return null;
  const def = gardenArea(id); if (!def || !def.buy || !def.plot || def.relayoutEmpty) return null;
  m = m || gardenModel(); const all = typeof gardenAlphaAll === 'function' && gardenAlphaAll();   // (ALPHA_ALL: every deed can be had from the first minute)
  if (m.visit) {   // full co-op (2.75): a friend's land as their garden has it, and YOUR coins (a visit's wallet is the visitor's): you buy it for them
    const keys = (m.visit.snap && m.visit.snap.lc) || [], key = !def.needs || (typeof GARDEN_LAND_KEY_ID !== 'undefined' && def.needs === 'key:old' && keys.includes(GARDEN_LAND_KEY_ID));
    return { def, owned: m.areas.includes(id), cost: def.buy, lvOk: all || m.level.level >= def.lv, afford: m.wallet.coins >= def.buy, reach: all || (!def.zn || m.areas.includes('zn-' + def.zn)) && (!def.via || m.areas.includes(def.via)), keyOk: all || key, visit: true };
  }
  const owned = gardenHas('land:' + id) > 0;
  return { def, owned, cost: def.buy, lvOk: all || m.level.level >= def.lv - (typeof gardenRewardEarly === 'function' ? gardenRewardEarly(def) : 0), afford: m.wallet.coins >= def.buy, reach: all || (!def.zn || m.areas.includes('zn-' + def.zn)) && (!def.via || m.areas.includes(def.via)), keyOk: all || !def.needs || gardenHas(def.needs) > 0 };
}
/** Buy a section with coins. One Undo; what grows on it stays where it is. */
function gardenBuyLand(id) {
  { const v = _gdvAsk('land', { id }); if (v) return v; }
  const info = gardenLandInfo(id); if (!info) return _gdNo(gardenArea(id) && gardenArea(id).buy ? 'That is sold in small sections now: pick one at the land office' : 'That land is not for sale');
  if (info.owned) return _gdNo('That land is already yours');
  if (!info.lvOk) return _gdNo(`${info.def.name} opens at garden level ${info.def.lv}`);
  if (!info.reach) return _gdNo(`The path to ${info.def.name} is not open yet`);
  if (!info.keyOk) return _gdNo(`${info.def.name} has a rusty gate: you need the old key. Keep digging`);
  const m = gardenModel();
  const rq = typeof gardenRewardQuote === 'function' ? gardenRewardQuote(info.cost) : null, pay = rq ? rq.c : info.cost;   // (part paid in materials: 94-garden-rewards-0rules.js)
  if (m.wallet.coins < pay) return _gdNo(`That costs ${pay} coins: you have ${m.wallet.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]);
  _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(pay), x: 5, i: Object.assign({ ['land:' + id]: 1 }, rq && rq.i), n: 1 };
  _gdEmit('land', { id, x: info.def.x, y: info.def.y, w: info.def.w, h: info.def.h });
  const done = _gdDone(`${info.def.name} is yours`, `buying ${info.def.name.toLowerCase()}`, mark, { icon: 'trees' });
  gardenModel();   // (the land on screen, and what you can walk on, are yours from this moment)
  return done;
}
function gardenBuy(item, n) {
  if (!gardenWorldReady()) return _gdNo('The garden update needs to finish before you can buy anything');
  n = Math.max(1, Math.min(20, Math.floor(Number(n) || 1)));
  item = String(item).replace(/^tool:/, '');   // ('tool:hose', as the bag spells it, is the hose: one, by its own name)
  const m = gardenModel(), pr = gardenPriceOf(item, m);
  if (pr.price == null) return _gdNo(pr.why || 'Not for sale');
  if (pr.why) return _gdNo(pr.why);
  const isTool = !String(item).includes(':');
  const key = isTool ? (item === 'fertiliser' ? 'fertiliser' : 'tool:' + item) : String(item);
  if (isTool && item !== 'fertiliser') n = 1;
  const cost = pr.price * n, w = gardenWallet();
  if (w.coins < cost) return _gdNo(`That costs ${cost} coins: you have ${w.coins}`);
  const lk = 'b.' + m.today + '.' + _gdUid('');
  const id = key.split(':')[1] || key;
  const mark = _gdMark([['led', lk], ['disc', id]]);
  const g = _gdG();
  g.led[lk] = { d: m.today, k: 'b', c: _gdCost(cost), i: { [key]: n }, n };
  if (key.startsWith('decor:') && !g.disc[id]) g.disc[id] = m.today;
  const name = key.startsWith('seed:') ? gardenPlant(id).name + ' seed' + (n > 1 ? 's' : '') : key.startsWith('decor:') ? gardenDecor(id).name : gardenTool(item).name;
  _gdEmit('buy', { item: key, n });
  return _gdDone(`Bought ${n > 1 ? n + ' ' : ''}${name} for ${cost} coins`, 'buying', mark, { icon: 'shopping-bag' });
}
/** What the market pays for one picked crop, before a festival's boost. Seed prices doubled in 2.18.1 and the crops did not, so a radish, a carrot
 *  or a melon sold for less than its seed and growing food lost coins. Now a crop that is lifted at harvest pays its seed back with a little over
 *  (about 1.2 times, on an average harvest), and one that is picked again and again pays its seed back over about three pickings. A crop that
 *  already sold for more keeps its price. Nothing is stored: past sales keep what they paid. */
const GARDEN_CROP_FLOOR = Object.freeze({ lifted: 1.2, picked: 0.35 });
function gardenCropSellEach(p) {
  const y = p && p.yield; if (!y) return 0;
  const base = Number(y.sell) || 0, price = Number(p.price) || 0; if (!price) return base;
  const avg = (y.n[0] + y.n[1]) / 2 || 1, share = y.regrow > 0 ? GARDEN_CROP_FLOOR.picked : GARDEN_CROP_FLOOR.lifted;
  return Math.max(base, Math.ceil(price * share / avg));
}
/** What the market pays for one of an item (0 = it does not buy it). */
function gardenSellPrice(item, mArg) {
  const m = mArg || gardenModel(), [kind, id] = String(item).split(':');
  if (kind === 'craft') return typeof gardenCraftSellPrice === 'function' ? gardenCraftSellPrice(id, m) : 0;
  const boost = m.events.includes('harvest-home') ? 1.2 : 1;
  if (kind === 'crop') { const p = gardenPlant(id); return p && p.yield ? Math.max(1, Math.round(gardenCropSellEach(p) * boost)) : 0; }
  if (kind === 'bq') { const b = GARDEN_BOUQUETS.find(x => x.id === id); return b ? Math.round((b.bonus + b.n * 3) * boost) : 0; }
  if (kind === 'decor') { const d = gardenDecor(id); return d ? Math.floor(d.price / 2) : 0; }
  if (item === 'honey') return Math.round(12 * boost);
  if (typeof gardenGrowSellPrice === 'function') { const p = gardenGrowSellPrice(item, m, boost); if (p) return p; }   // (Phase 5) every kind of honey (94-garden-grow-2bees.js)
  return 0;
}
function gardenSell(item, n, o) {
  o = o || {};
  if (String(item).startsWith('craft:') && typeof gardenCraftSell === 'function') return gardenCraftSell(item, n, o);   // 2.23: a little, and not much of it (94-garden-craft-0rules.js)
  if (String(item).startsWith('jar:') && typeof gardenGrowJarSell === 'function') return gardenGrowJarSell(item, n, o);   // (Phase 5) a jar: what went in and a tenth, inside the same daily cap (94-garden-grow-6larder.js)
  const have = gardenHas(item);
  n = Math.max(1, Math.min(have, Math.floor(Number(n) || 1)));
  if (have < 1) return _gdNo('Nothing to sell');
  const m = gardenModel(), each = gardenSellPrice(item, m);
  if (!each) return _gdNo('The market does not buy that');
  const lk = 's.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk]]);
  _gdG().led[lk] = { d: m.today, k: 's', c: each * n, i: { [item]: -n }, n };
  _gdEmit('sell', { item, n });
  return _gdDone(o.quiet ? '' : `Sold ${n} for ${each * n} coins`, 'selling', mark, { icon: 'coins', quiet: o.quiet });
}
/** Make a bouquet from cut flowers in your basket: stems [{id}] (crop ids are plant ids). */
function gardenMakeBouquet(stems) {
  const list = (stems || []).filter(s => s && gardenPlant(s.id));
  const need = {};
  for (const s of list) need[s.id] = (need[s.id] || 0) + 1;
  for (const [id, k] of Object.entries(need)) if (gardenHas('crop:' + id) < k) return _gdNo(`Not enough ${gardenPlant(id).name.toLowerCase()} in your basket`);
  const b = gardenBouquetOf(list.map(s => ({ id: s.id, variant: 0 })));
  if (!b) return _gdNo('A bouquet needs at least three stems');
  const m = gardenModel(), lk = 'q.' + m.today + '.' + _gdUid('');
  const items = {}; for (const [id, k] of Object.entries(need)) items['crop:' + id] = -k;
  items['bq:' + b.id] = 1;
  const mark = _gdMark([['led', lk]]);
  _gdG().led[lk] = { d: m.today, k: 'q', i: items, x: 5, n: 1 };
  _gdEmit('bouquet', { id: b.id, stems: list.length });
  return Object.assign(_gdDone(`Made a ${b.name.toLowerCase()}`, 'the bouquet', mark, { icon: 'flower' }), { bouquet: b });
}
/** Send a bouquet as a gift (agent fun): a guarded hook. Returns true when a dialog opened. */
function gardenBouquetGift(bouquetId) {
  try {
    if (typeof funGiftDialog !== 'function') return false;
    const types = typeof FUN_GIFT_TYPES !== 'undefined' ? FUN_GIFT_TYPES : [];
    if (types.includes('bouquet')) { funGiftDialog(null, { t: 'bouquet', item: bouquetId }); return true; }
    const sticker = /rose/.test(bouquetId) ? 'blossom' : /sunflower/.test(bouquetId) ? 'sunflower' : /wild|pond/.test(bouquetId) ? 'plant' : 'sunflower';
    funGiftDialog(null, { t: 'sticker', item: sticker });
    return true;
  } catch (e) { return false; }
}
/** Collect from a decoration: the compost bin (fertiliser, daily), the beehive (honey, every two days while three
 * flowers bloom), the wishing well (a coin in, sometimes a seed back, daily). */
function gardenCollectInfo(uid, mArg) {
  const m = mArg || gardenModel(), d = gardenDecorById(m, uid), g = _gdG();
  if (d && d.def.effect && d.def.effect.kind === 'hive' && typeof gardenGrowHiveInfo === 'function') return gardenGrowHiveInfo(d, m);   // (Phase 5) honey of the place, and a friend's hive shares a jar when they are there (94-garden-grow-2bees.js)
  if (!d || !d.def.effect || m.visit) return null;   // (a friend's hive is theirs)
  const k = d.def.effect.kind;
  if (k === 'compost') { const key = 'cp.' + m.today + '.' + uid; return { kind: k, key, ready: !g.led[key], label: 'Take the compost', soon: 'More compost tomorrow' }; }
  if (k === 'hive') {
    const slot = Math.floor(Date.parse(m.today + 'T12:00:00Z') / (2 * _GD_DAY)), key = 'hy.' + slot + '.' + uid;   // clock-ok: a two-day slot from the ISO day
    return { kind: k, key, ready: !g.led[key] && m.blooms >= 3, label: 'Collect the honey', soon: m.blooms < 3 ? 'The bees want three flowers in bloom' : 'More honey in a day or two' };
  }
  if (k === 'coop') { const key = 'eg.' + m.today + '.' + uid; return { kind: k, key, ready: !g.led[key], label: 'Collect the eggs', soon: 'More eggs tomorrow' }; }
  if (k === 'wish') { const key = 'wi.' + m.today; return { kind: k, key, ready: !g.led[key], label: 'Make a wish (1 coin)', soon: 'One wish a day' }; }
  return null;
}
function gardenCollect(uid) {
  { const v = _gdvAsk('collect', { uid }); if (v) return v; }
  const m = gardenModel(), info = gardenCollectInfo(uid, m);
  if (!info) return _gdNo('Nothing to collect');
  if (!info.ready) return _gdNo(info.soon);
  if (info.kind === 'hive' && typeof gardenGrowHiveCollect === 'function') return gardenGrowHiveCollect(uid, m, info);   // (Phase 5) a jar of the honey it makes now (94-garden-grow-2bees.js)
  const g = _gdG(), mark = _gdMark([['led', info.key]]);
  let msg = '';
  if (info.kind === 'compost') { g.led[info.key] = { d: m.today, k: 'cp', i: { fertiliser: 1 }, n: 1 }; msg = 'A bag of compost from the bin'; }
  else if (info.kind === 'coop') { g.led[info.key] = { d: m.today, k: 'pl', i: { egg: 2 }, x: 1, n: 1 }; msg = 'Two eggs, still warm'; }
  else if (info.kind === 'hive') { g.led[info.key] = { d: m.today, k: 'hy', i: { honey: 1 }, x: 2, n: 1 }; msg = 'A jar of honey from the hive'; }
  else {
    if (gardenWallet().coins < 1) return _gdNo('A wish costs one coin');
    const rnd = gardenRand('gd-wish|' + m.today), r = rnd();
    let items = {}, c = -1;
    if (r < 0.03) { const pool = _gdSeedPool(p => p.rarity === 'rare'); const id = pool[Math.floor(rnd() * pool.length)]; items['seed:' + id] = 1; msg = `A wish comes true: a ${gardenPlant(id).name} seed`; }
    else if (r < 0.15) { const pool = _gdSeedPool(p => p.rarity === 'uncommon'); const id = pool[Math.floor(rnd() * pool.length)]; items['seed:' + id] = 1; msg = `Up comes a ${gardenPlant(id).name} seed`; }
    else if (r < 0.5) { const pool = _gdSeedPool(p => p.rarity === 'common'); const id = pool[Math.floor(rnd() * pool.length)]; items['seed:' + id] = 1; msg = `Up comes a ${gardenPlant(id).name} seed`; }
    else { const back = 5 + Math.floor(rnd() * 16); c += back; msg = `Splash. ${back} coins come back up`; }
    g.led[info.key] = { d: m.today, k: 'w', c, i: items, n: 1 };
  }
  { const dc = gardenDecorById(m, uid); if (dc && info.kind === 'coop') gardenGoodsShare({ egg: 2 }, dc.x, dc.y); _gdEmit('collect', { kind: info.kind, what: info.kind, x: dc ? dc.x : null, y: dc ? dc.y : null }); }
  return _gdDone(msg, 'collecting', mark, { icon: info.kind === 'wish' ? 'sparkles' : info.kind === 'hive' ? 'hexagon' : 'recycle' });
}
function _gdHoursLabel(h) {
  if (h < 1) return 'within the hour';
  if (h < 20) return Math.round(h) + ' hour' + (Math.round(h) === 1 ? '' : 's');
  const d = Math.round(h / 24); return d + ' day' + (d === 1 ? '' : 's');
}

/* ---------- window.OpenDashGarden ---------- */
if (typeof window !== 'undefined') {
  window.OpenDashGarden = Object.freeze({
    snapshot: () => gardenSnapshot(),
    render: (el, snap, o) => (typeof gardenRender === 'function' ? gardenRender(el, snap, o) : null),
    wallet: () => { try { return gardenWallet(); } catch (e) { return null; } },
    stats: () => { try { const m = gardenModel(); return { level: m.level, plants: m.plants.length, blooms: m.blooms, ripe: m.ripe, thirsty: m.thirsty, visitors: m.visitors.map(v => v.id), season: m.season }; } catch (e) { return null; } },
    open: (tab) => { if (typeof setView === 'function') setView(tab ? 'garden:' + tab : 'garden'); },
    water: () => gardenWaterAll(), harvest: () => gardenHarvestAll(),
  });
}
/* A task finished: the garden grows (repaint), the water can fills, today's tasks may be done. */
if (typeof document !== 'undefined') {
  document.addEventListener('opendash:game', (e) => {
    const k = e && e.detail && e.detail.kind;
    if (k === 'award' || k === 'focus' || k === 'quest' || k === 'level') { _gd.memoKey = ''; _gd.walletKey = ''; gardenRepaintSoon(); gardenTickSoon(1500); }
  });
}
