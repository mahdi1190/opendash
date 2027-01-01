/* ============================================================
   THE TRAVELLING FAIR, the rules (FUN-ROADMAP Phase 7, step 1, "The fair comes"). Pure: no page, no DOM, nothing called at load, so
   tools/fair-audit.mjs evaluates this file as it is (with the kinds file) on any layout.

   THE FAIR'S YEAR. Four times a year painted wagons bring the fair down the road for three days. Three visits are its own weekends,
   Friday to Sunday round a Saturday; the fourth comes FOR the vale's own Frost Fair (folk3: VALE_YEAR_ROW 'frost-fair', 19 to 21
   December), so midwinter has one fair, not two: the stalls and the brazier on the green, the boat's rides at the quay. South of the
   equator every visit is six months on, as the vale's festivals are. The dates miss the fishing festival (2nd Saturday), the bug-off
   (4th Saturday), the small days (94-garden-wonder-9days.js) and the cider fair (the story's: the last Saturday of September; south,
   March): the Goose fair is about three weeks after it and never in its week.

     FAIR_VISITS / FAIR_HOURS        the visits and the day's hours (minutes after midnight, the host's garden time)
     gardenFairDates(v, y, south)    {from, to} the open days of visit v in year y
     gardenFairPhase(iso, min, south) {v, vn, phase, day, t, from, to, eve, pack, poster} or null:
                                     phase 'poster' (a week before) | 'eve' (16:00 the day before: the boat comes in, then moored) |
                                     'open' (10:00 to 22:00) | 'night' (shut, lamps low) | 'pack' (07:00 to 11:00 the day after: packing,
                                     then the boat leaves). day: 0..2 the fair day (-1 the eve, 3 the packing). t: minutes into the phase
     gardenFairNext(iso, south)      every visit's next weekend, soonest first: [{v, vn, from, to, days}]
     fairVisitNo(iso, south)         the visit number (vn) of the fair on that day, or -1
     wdFairDay(m, id) / wdFairPoster(m, id)   the calendar of festivals the story asks for ('cider' is EXACTLY the Quince file's own rule,
                                     tools/fair-audit.mjs proves it for 2026 to 2032 in both hemispheres); a visit id answers for the fair
     FAIR_PIECES                     what the fair is made of, each a KIND (94-garden-zz-7act-0kinds.js), by priority
     gardenFairPlanGen(ctx) / gardenFairPlan(ctx)   lay the pieces out (rule 17: on `fair-ground` rows of the layout's data, else by
                                     terrain beside the walk up from the landing): a generator, stepped a few ms a frame by the page
     FAIR_GAMES, FAIR_PRIZES, FAIR_MEDALS, FAIR_SOUVENIRS, FAIR_CAPS, FAIR_FOLK, FAIR_WORDS
   STEP 2 ("The rest of the games, and friends"):
     FAIR_YARD_R / FAIR_YARD_FAR     how far round the fair a `spiral` piece (the yard, the Show) may stand; a far place for the picker
     _faSpiral(R) / _faMiddle / _faOpenTable   the yard's search: nearest first, a footprint's cells asked at once from a summed table
     FAIR_SHOW_CLASSES / FAIR_SHOW_HOURS / FAIR_SHOW_PRIZES / fairShowStage(P) / fairShowLuck / fairShowJudge(entries, vn)   the Vale Show
     FAIR_YEAR_EVENTS / FAIR_YEAR_KEEP / fairInviteId / fairInviteParse / FAIR_PAIR_KEEPS   the Year Wheel, invitations, keepsakes
     FAIR_LEGS / FAIR_TUG / FAIR_C4 / fairC4Board / fairC4Drop / fairC4Line   the three-legged race, tug of war, four in a row with a friend
   Nothing here reads story state, names a place or a cell, or knows about the old cider fair (section 11 of the plan).
   ============================================================ */
const FAIR_VISITS = Object.freeze([
  Object.freeze({ id: 'may', name: 'The May fair', short: 'the May fair', season: 'spring', mo: 5, nth: 1, show: false }),
  Object.freeze({ id: 'lammas', name: 'The Lammas fair', short: 'the Lammas fair', season: 'summer', mo: 8, nth: 1, show: true }),
  Object.freeze({ id: 'goose', name: 'The Goose fair', short: 'the Goose fair', season: 'autumn', mo: 10, nth: 3, show: true }),
  // (the boat comes for the vale's own Frost Fair: its dates are folk3's row, so the two can never drift apart)
  Object.freeze({ id: 'frost', name: 'The Frost Fair', short: 'the Frost Fair', season: 'winter', with: 'frost-fair', mo: 12, d: 19, len: 3, show: false }),
]);
const FAIR_VISIT = new Map(FAIR_VISITS.map(v => [v.id, v]));
/** Minutes after midnight: the boat is due at 16:00 the day before and moored by 18:00; open 10:00 to 22:00; packing from 07:00 the day
 *  after, the boat away from 09:00 and gone by 11:00. The poster goes up a week before the first day. */
const FAIR_HOURS = Object.freeze({ posterDays: 7, eve: 960, moored: 1080, open: 600, shut: 1320, pack: 420, packed: 540, gone: 660 });
/* ---------- days ---------- */
function _faIso(y, mo, d) { return String(y).padStart(4, '0') + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
function _faDow(y, mo, d) { return new Date(Date.UTC(y, mo - 1, d)).getUTCDay(); }   // clock-ok: the weekday of a calendar day
function _faAdd(iso, n) { const t = Date.parse(String(iso).slice(0, 10) + 'T12:00:00Z') + n * 86400000; return new Date(t).toISOString().slice(0, 10); }   // clock-ok: ISO day arithmetic
function _faDays(a, b) { return Math.round((Date.parse(String(b).slice(0, 10) + 'T12:00:00Z') - Date.parse(String(a).slice(0, 10) + 'T12:00:00Z')) / 86400000); }   // clock-ok: days from a to b
/** The open days of a visit in year y: {from, to} ISO days. South of the equator six months on (the vale's own rule). */
function gardenFairDates(v, y, south) {
  if (!v) return null;
  if (v.with) {
    // the vale's festival row, when it is loaded (the page always has it; the audit loads it too); else the same fixed dates
    try { if (typeof VALE_YEAR_ROW !== 'undefined' && VALE_YEAR_ROW.get(v.with) && typeof valeFestDates === 'function') return valeFestDates(VALE_YEAR_ROW.get(v.with), y, !!south); } catch (e) { /* the fixed dates below */ }
    const mo = south ? ((v.mo + 5) % 12) + 1 : v.mo, from = _faIso(y, mo, v.d);
    return { from, to: _faAdd(from, (v.len || 3) - 1) };
  }
  const mo = south ? ((v.mo + 5) % 12) + 1 : v.mo;
  let d = 1; while (_faDow(y, mo, d) !== 6) d++; d += 7 * ((v.nth || 1) - 1);
  const sat = _faIso(y, mo, d);
  return { from: _faAdd(sat, -1), to: _faAdd(sat, 1) };
}
/** The visit number: one for every visit since 2026 (it fits the snapshot's fa.v). */
function _faVn(v, from) { const i = FAIR_VISITS.indexOf(v), y = Number(String(from).slice(0, 4)); return Math.max(0, Math.min(9999, (y - 2026) * FAIR_VISITS.length + Math.max(0, i))); }
/** Every visit's weekend near a day (the year before, that year, the year after): [{v, vn, from, to, eve, pack, poster}]. */
function _faWindows(iso, south) {
  const s = String(iso || '').slice(0, 10), y = Number(s.slice(0, 4)), out = [];
  if (!y) return out;
  for (const v of FAIR_VISITS) for (const yy of [y - 1, y, y + 1]) {
    const D = gardenFairDates(v, yy, south); if (!D) continue;
    out.push({ v, vn: _faVn(v, D.from), from: D.from, to: D.to, eve: _faAdd(D.from, -1), pack: _faAdd(D.to, 1), poster: _faAdd(D.from, -FAIR_HOURS.posterDays) });
  }
  return out;
}
/** Where the fair is on a day at a minute (the host's garden time), or null. */
function gardenFairPhase(iso, min, south) {
  const s = String(iso || '').slice(0, 10), H = FAIR_HOURS; let mn = Number(min); if (!Number.isFinite(mn)) mn = 720;
  for (const w of _faWindows(s, south)) {
    if (s < w.poster || s > w.pack) continue;
    const base = { v: w.v, vn: w.vn, from: w.from, to: w.to, eve: w.eve, pack: w.pack, poster: w.poster };
    if (s < w.eve || (s === w.eve && mn < H.eve)) return Object.assign(base, { phase: 'poster', day: -2, t: Math.max(0, _faDays(w.poster, s) * 1440 + mn) });
    if (s === w.eve) return Object.assign(base, { phase: 'eve', day: -1, t: mn - H.eve });
    if (s === w.pack) {
      if (mn < H.pack) return Object.assign(base, { phase: 'night', day: _faDays(w.from, w.to), t: mn + 1440 - H.shut });
      if (mn < H.gone) return Object.assign(base, { phase: 'pack', day: _faDays(w.from, w.to) + 1, t: mn - H.pack });
      continue;   // (gone: maybe another visit's poster is up)
    }
    const day = _faDays(w.from, s);
    if (mn < H.open) return day === 0 ? Object.assign(base, { phase: 'eve', day: -1, t: mn + 1440 - H.eve }) : Object.assign(base, { phase: 'night', day: day - 1, t: mn + 1440 - H.shut });
    if (mn < H.shut) return Object.assign(base, { phase: 'open', day, t: mn - H.open });
    return Object.assign(base, { phase: 'night', day, t: mn - H.shut });
  }
  return null;
}
/** Every visit's next weekend, soonest first (one now counts with days 0). */
function gardenFairNext(iso, south) {
  const s = String(iso || '').slice(0, 10), best = new Map();
  for (const w of _faWindows(s, south)) { if (w.to < s) continue; const b = best.get(w.v.id); if (!b || w.from < b.from) best.set(w.v.id, w); }
  return [...best.values()].map(w => ({ v: w.v, vn: w.vn, from: w.from, to: w.to, days: Math.max(0, _faDays(s, w.from)) })).sort((a, b) => a.days - b.days || a.from.localeCompare(b.from));
}
function fairVisitNo(iso, south) { const P = gardenFairPhase(iso, 720, south); return P && (P.phase === 'open' || P.phase === 'night') ? P.vn : -1; }
/* ---------- the calendar of festivals the story asks for (94-garden-wonder-1tales2-quince.js calls these when they exist) ---------- */
/** The cider fair's day: EXACTLY _wqFairDate's rule (the last Saturday of September; March in the south), the south read from _gdSouth()
 *  as that file reads it, so the story's timing can never shift. */
function _faCiderDate(today) {
  const y = Number(String(today).slice(0, 4)), south = typeof _gdSouth === 'function' && _gdSouth(), mon = south ? 2 : 8;
  const last = new Date(Date.UTC(y, mon + 1, 0)), back = (last.getUTCDay() + 1) % 7;   // clock-ok: back to Saturday
  return new Date(Date.UTC(y, mon + 1, -back)).toISOString().slice(0, 10);   // clock-ok: a calendar day
}
function _faSouthOf(m) { try { const fa = m && m.visit && m.visit.snap && m.visit.snap.fa; if (fa && (fa.s === 0 || fa.s === 1)) return !!fa.s; } catch (e) { /* the model's */ } return !!(m && m.south); }
/** Is today a day of that festival? 'cider': the story's fair day; a visit id: Friday to Sunday of that visit. */
function wdFairDay(m, id) {
  const today = String(m && m.today || '').slice(0, 10); if (!today) return false;
  if (id === 'cider') return today === _faCiderDate(today);
  const v = FAIR_VISIT.get(id); if (!v) return false;
  for (const w of _faWindows(today, _faSouthOf(m))) if (w.v === v && today >= w.from && today <= w.to) return true;
  return false;
}
/** Is that festival's poster up today? 'cider': _wqPoster's window exactly (the first day of the month before, to the fair day); a
 *  visit id: a week before its first day to its last. */
function wdFairPoster(m, id) {
  const today = String(m && m.today || '').slice(0, 10); if (!today) return false;
  if (id === 'cider') { const f = _faCiderDate(today), d = _faDays(today, f); return d >= 0 && today >= f.slice(0, 5) + String(Number(f.slice(5, 7)) - 1).padStart(2, '0') + '-01'; }
  const v = FAIR_VISIT.get(id); if (!v) return false;
  for (const w of _faWindows(today, _faSouthOf(m))) if (w.v === v && today >= w.poster && today <= w.to) return true;
  return false;
}
/* ---------- the pieces: each a KIND (its footprint, acts and art are the kind's), laid out by priority. The index is the snapshot's
   piece number (fa.p): append only. 10 to 13, 15 and 16 are step 2's: the Vale Show's marquee (or its trestle tables when no marquee
   fits) at the Lammas and Goose fairs, and the fair's YARD, where the garden's quiet installations live all year: the marble workshop,
   the courtyard of borrowed shadows, the soap films and the agility ring. A `spiral` piece may stand off the fair grounds: when the
   grounds are full it takes the nearest open ground round the fair, out to FAIR_YARD_R cells (the 16 x 9 fair field the region
   redesign is asked for gives them a real place, with no code change). `yard`: the installation it is the home of (its own module
   draws it: 94-garden-wonder-e-bubbles.js, -f-marble.js, -g-shadows.js; 94-garden-zz-8fair-6yard.js hands it its place). ---------- */
const FAIR_PIECES = Object.freeze([
  Object.freeze({ id: 'booth', kind: 'games-booth', when: 'always', pri: 1, folk: 'burr' }),
  null,   // (1: the prize stall stands as the games booth's own prize shelf)
  Object.freeze({ id: 'carousel', kind: 'carousel', when: 'fair', pri: 3, folk: 'tumble' }),
  Object.freeze({ id: 'coconut', kind: 'coconut-shy', when: 'fair', pri: 4 }),
  Object.freeze({ id: 'bell', kind: 'strength-bell', when: 'fair', pri: 5 }),
  Object.freeze({ id: 'ducks', kind: 'duck-pond', when: 'fair', pri: 6 }),
  Object.freeze({ id: 'fortune', kind: 'fortune-tent', when: 'fair', pri: 7, aboard: true }),
  Object.freeze({ id: 'souvenir', kind: 'souvenir-stall', when: 'fair', pri: 8, aboard: true }),
  Object.freeze({ id: 'rings', kind: 'ring-toss', when: 'fair', pri: 9 }),
  Object.freeze({ id: 'band', kind: 'fair-organ', when: 'fair', pri: 13 }),
  // (step 2) placed after every piece of step 1, so step 1's places never move for them
  Object.freeze({ id: 'marquee', kind: 'show-marquee', when: 'show', pri: 12.5, spiral: true }),
  Object.freeze({ id: 'marble', kind: 'marble-run', when: 'always', pri: 14, spiral: true, yard: 'marble-workshop' }),
  Object.freeze({ id: 'shadow', kind: 'shadow-booth', when: 'always', pri: 15, spiral: true, yard: 'shadow-courtyard' }),
  Object.freeze({ id: 'bubbles', kind: 'bubble-stall', when: 'always', pri: 16, spiral: true, yard: 'soap-film' }),
  Object.freeze({ id: 'barge', kind: 'fair-barge', when: 'boat', pri: 0 }),
  Object.freeze({ id: 'agility', kind: 'agility-ring', when: 'always', pri: 17, spiral: true, play: 'agility' }),
  Object.freeze({ id: 'tables', kind: 'show-tables', when: 'show', pri: 19, spiral: true, instead: 'marquee' }),
  // (far: an installation with no room near the fair still needs a place for the picker, as it had before: the nearest open ground that
  // passes the same rules anywhere on the map, nearest the fair first. It is not at the fair: it waits in the picker, and nothing is drawn)
  Object.freeze({ id: 'marble-far', kind: 'marble-run', when: 'always', pri: 20, spiral: true, far: true, yard: 'marble-workshop', instead: 'marble' }),
  Object.freeze({ id: 'shadow-far', kind: 'shadow-booth', when: 'always', pri: 21, spiral: true, far: true, yard: 'shadow-courtyard', instead: 'shadow' }),
  Object.freeze({ id: 'bubbles-far', kind: 'bubble-stall', when: 'always', pri: 22, spiral: true, far: true, yard: 'soap-film', instead: 'bubbles' }),
]);
/** How far from the fair a `spiral` piece may stand (cells): beyond it, an installation stays in the activity picker as it was; a `far`
 *  piece looks out to FAIR_YARD_FAR (the whole map). */
const FAIR_YARD_R = 20, FAIR_YARD_FAR = 72;
const FAIR_PIECE = new Map(FAIR_PIECES.filter(Boolean).map(p => [p.id, p]));
function fairPieceNo(id) { return FAIR_PIECES.findIndex(p => p && p.id === id); }
/** How tall each piece's picture is, in cells above its foot (rule 12: a piece never stands inside another's picture; a door is never
 *  behind one). Sizes against H (GARDEN_H, 41.4 px; a cell row is 30 px): the carousel 3.7 H, the bell tower 4.4 H, stalls 2.3 H. */
const FAIR_RISE = Object.freeze({ 'games-booth': 3.4, 'prize-stall': 3.3, carousel: 5.2, 'coconut-shy': 3.4, 'strength-bell': 6.2, 'duck-pond': 3.1, 'fortune-tent': 3.7, 'souvenir-stall': 3.3, 'ring-toss': 2.1, 'fair-organ': 2.6,
  // (step 2) the Show's marquee 4.5 rows to its ridge, its trestles 2.8; the marble machine 5.8 (its rails and the lift's wheel), the
  // shadow court's lantern pole 5.6 above the court's back edge, the soap tray 1.4, the agility ring's posts and flags 1.6
  'show-marquee': 4.8, 'show-tables': 2.8, 'marble-run': 5.8, 'shadow-booth': 5.6, 'bubble-stall': 3, 'agility-ring': 1.6 });   // (the soap films' wands stand up from the tray: 3 rows)
const FAIR_GAP = 1.0;   // cells kept clear between pieces: a lane at least two figures wide
/** The plan, as a generator (the page steps it a few ms a frame; the audit runs it whole).
 *  ctx = { kinds (GARDEN_KINDS), grounds: [{ x, y (foot middle), w, h, pieces? [piece ids it takes] }], route: [{x, y}] (the walk up
 *          from the landing, when no ground row says where), want: [piece ids], fault(kind, x, y, w, h, placed) -> '' | why }
 *  Pieces go by priority; each takes the first spot its own fault rule accepts, packed along the back of its ground first (stand
 *  points face the lane in front), kept FAIR_GAP from the others and never inside another piece's picture. A piece with no spot is
 *  left out and said why: { rows: [{ id, kind, x, y, w, h }], left: [{ id, why }] }. */
function* gardenFairPlanGen(ctx) {
  // (step 2) the yard's pass alone, on a plan already made (ctx.base: the page makes the plan in two goes, so the fair itself never waits
  // for the yard's longer search)
  if (ctx.base) { const r = yield* _faPlanOnce(ctx, ctx.base.pack || 'left', true, ctx.base); return { rows: r.rows, left: r.left, pack: ctx.base.pack || 'left', score: ctx.base.score || 0, yard: true }; }
  // three ways of packing (from the ground's left end, its right end, its middle): the one that places most, the most wanted first
  let best = null;
  for (const pack of ['left', 'right', 'middle']) {
    const r = yield* _faPlanOnce(ctx, pack, false, null);
    const score = r.rows.reduce((s, q) => s + 40 - (FAIR_PIECE.get(q.id) || { pri: 20 }).pri, 0);
    if (!best || score > best.score) best = Object.assign(r, { score, pack });
    if (!r.left.length) break;
  }
  // (4.12) what found no room on its own ground is not left at home: it takes the nearest free ground round it that passes the same rules
  if (best && best.left.length) { const r = yield* _faPlanOnce(ctx, best.pack, 'rest', best); best.rows = r.rows; best.left = r.left; }
  // (step 2) then, once, on the packing chosen: the pieces that may stand off the grounds (the yard, the Show), round what stands
  if (best && !ctx.noSpiral) { const r = yield* _faPlanOnce(ctx, best.pack, true, best); best.rows = r.rows; best.left = r.left; best.yard = true; }
  return best;
}
/** (step 2) Which cells are open ground (ctx.cellOpen: the page's own test, or the audit's), as a summed table, so a footprint's cells are
 *  all asked at once: open(x0, y0, x1, y1). Built a few rows a step; null when the layout gives no test. */
function* _faOpenTable(ctx) {
  if (typeof ctx.cellOpen !== 'function' || !ctx.cols || !ctx.rows) return null;
  const cols = ctx.cols, rows = ctx.rows, C = cols + 1, T = new Int32Array(C * (rows + 1));
  for (let y = 0; y < rows; y++) {
    let run = 0;
    for (let x = 0; x < cols; x++) { run += ctx.cellOpen(x, y) ? 1 : 0; T[(y + 1) * C + x + 1] = T[y * C + x + 1] + run; }
    if (y % 2 === 1) yield;
  }
  return (x0, y0, x1, y1) => {
    const a = Math.max(0, Math.floor(x0)), b = Math.max(0, Math.floor(y0)), c = Math.min(cols, Math.ceil(x1)), d = Math.min(rows, Math.ceil(y1));
    if (c <= a || d <= b) return false;
    return T[d * C + c] - T[b * C + c] - T[d * C + a] + T[b * C + a] === (c - a) * (d - b);
  };
}
function* _faPlanOnce(ctx, pack, spiral, base) {
  const K = ctx.kinds || (typeof GARDEN_KINDS !== 'undefined' ? GARDEN_KINDS : {}), want = new Set(ctx.want || FAIR_PIECES.filter(p => p && p.when !== 'boat').map(p => p.id));
  const rows = base ? base.rows.filter(q => !(FAIR_PIECE.get(q.id) || {}).spiral) : [], rest = spiral === 'rest', left = base && !rest ? base.left.filter(l => !(FAIR_PIECE.get(l.id) || {}).spiral) : [], tally = new Map();
  const order = FAIR_PIECES.filter(p => p && want.has(p.id) && p.when !== 'boat' && (rest ? !p.spiral && !rows.some(q => q.id === p.id) : !!p.spiral === !!spiral)).sort((a, b) => a.pri - b.pri);
  // (step 2) the yard's search asks a whole footprint's cells at once first (a summed table of open cells), and only then the full rule
  if (spiral && ctx._open === undefined) ctx._open = yield* _faOpenTable(ctx);
  const open = spiral ? ctx._open : null;
  const r2 = (v) => Math.round(v * 20) / 20;
  // side by side, a lane between; one behind the other only when the back one stands clear above the front one's picture
  const clash = (k, x, y, w, h) => {
    const rise = FAIR_RISE[k] || 3;
    for (const q of rows) {
      if (Math.abs(q.x - x) - (q.w + w) / 2 >= FAIR_GAP) continue;
      const qFront = q.y >= y, frontY = qFront ? q.y : y, frontRise = qFront ? (FAIR_RISE[q.kind] || 3) : rise, backY = qFront ? y : q.y;
      if (backY > frontY - Math.max(frontRise, (qFront ? q.h : h) + 0.3) - 0.4) return 'by the ' + q.id;   // (a low ring is deeper than it is tall: nothing stands in it)
    }
    return '';
  };
  const grounds = (ctx.grounds || []).filter(g => g && Number.isFinite(g.x) && Number.isFinite(g.y) && g.w > 0 && g.h > 0);
  for (const P of order) {
    if (P.instead && rows.some(q => q.id === P.instead)) continue;   // (the Show's trestle tables stand only where its marquee found no room)
    const k = P.kind, D = K[k] || {}, w = Number(D.w) || 1.8, h = Number(D.h) || 1;
    const cands = [];
    if (P.far || rest) { /* (the far place, or what found no room: the grounds have been tried) */ }
    else if (grounds.length) {
      for (const g of grounds) {
        if (Array.isArray(g.pieces) && g.pieces.length && !g.pieces.includes(P.id)) continue;
        // feet inside the ground: the footprint and the stand row in front (0.9 of a cell) inside its box, every quarter of a cell
        const x0 = g.x - g.w / 2 + w / 2, x1 = g.x + g.w / 2 - w / 2, yb = g.y - g.h + h, yf = g.y - 0.9;
        for (let y = yb; y <= yf + 1e-6; y += 0.25) for (let x = x0; x <= x1 + 1e-6; x += 0.25) {
          // back first (the lane in front stays open), then across from one end (or the middle), so the ground fills without gaps
          const across = pack === 'left' ? x - x0 : pack === 'right' ? x1 - x : Math.abs(x - g.x);
          cands.push({ x: r2(x), y: r2(y), s: (y - yb) * 3 + across * 0.35 });
        }
      }
    } else if (Array.isArray(ctx.route) && ctx.route.length > 1) {
      // by terrain: open ground beside the walk up from the landing, nearest the landing first, then nearest the walk (the fault rule
      // keeps every piece off the walk itself, the paving and the plots)
      const R = ctx.route, seen = new Set(); let s = 0;
      for (let i = 0; i < R.length; i++) {
        if (i) s += Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y);
        if (s > 26) break;
        for (let dy = -5; dy <= 5; dy += 0.5) for (let dx = -6; dx <= 6; dx += 0.5) {
          const x = r2(R[i].x + dx), y = r2(R[i].y + dy), key = x + ',' + y; if (seen.has(key)) continue; seen.add(key);
          cands.push({ x, y, s: s * 0.6 + Math.hypot(dx, dy) });
        }
      }
    }
    // (step 2) a piece that may stand off the grounds: after them, the open ground round the fair, nearest first (the middle of what step
    // 1 placed, else of the grounds, else the landing's walk), out to FAIR_YARD_R cells; each place still passes the same fault rule
    if (P.spiral) { const mid = _faMiddle(rows, grounds, ctx.route); if (mid) for (const q of _faSpiral(P.far ? FAIR_YARD_FAR : FAIR_YARD_R)) if (!P.far || q[2] > FAIR_YARD_R) { const x = r2(Math.round(mid.x * 2) / 2 + q[0]), y = r2(Math.round(mid.y * 2) / 2 + q[1]); if (P.far || !ctx.climb || ctx.climb(mid.x, mid.y, x, y) < 2) cands.push({ x, y, s: 1000 + q[2] }); } }   // (near is near on foot: never down the cliff the fair looks over)
    if (rest) {
      const own = grounds.filter(g => !Array.isArray(g.pieces) || !g.pieces.length || g.pieces.includes(P.id)).map(g => ({ x: g.x, y: g.y - g.h / 2 })), mids = own.length ? own : [_faMiddle(rows, grounds, ctx.route)].filter(Boolean), had = new Set();
      for (const mid of mids) for (const q of _faSpiral(FAIR_YARD_FAR)) { const x = r2(Math.round(mid.x * 2) / 2 + q[0]), y = r2(Math.round(mid.y * 2) / 2 + q[1]), key = x + ',' + y; if (had.has(key)) continue; had.add(key); cands.push({ x, y, s: 1000 + q[2] }); }
    }
    if (Array.isArray(D.snap)) for (const c of cands) { c.x = Math.floor(c.x) + D.snap[0]; c.y = Math.floor(c.y) + D.snap[1]; }   // (a kind whose place must fall on a cell's middle)
    cands.sort((a, b) => a.s - b.s);
    let got = null, n = 0, skipped = 0;
    for (const c of cands) {
      // (the yard's spiral: a footprint not all on open cells is no place, asked at once from the table)
      if (open && c.s >= 1000 && !open(c.x - w / 2, c.y - h, c.x + w / 2, c.y)) { if (++skipped % 400 === 0) yield; continue; }
      if (++n % (spiral ? 5 : 20) === 0) yield;
      const why = clash(k, c.x, c.y, w, h) || (ctx.fault ? ctx.fault(k, c.x, c.y, w, h, rows) : '');
      if (!why) { got = c; break; }
      const key = P.id + ': ' + why.replace(/\d+(\.\d+)?/g, '#'); tally.set(key, (tally.get(key) || 0) + 1);
    }
    if (got) rows.push({ id: P.id, kind: k, x: got.x, y: got.y, w, h });
    else { const top = [...tally.entries()].filter(([key]) => key.startsWith(P.id + ':')).sort((a, b) => b[1] - a[1])[0]; left.push({ id: P.id, why: cands.length ? (top ? top[0].slice(P.id.length + 2) : 'no room') : 'no ground for it' }); }
    yield;
  }
  return { rows, left };
}
function gardenFairPlan(ctx) { const g = gardenFairPlanGen(ctx); let r; do { r = g.next(); } while (!r.done); return r.value; }
/** The fair's middle for the spiral: what step 1 placed (never a spiral piece: the yard must not drift after itself), else the grounds'
 *  middle, else the landing's walk. */
function _faMiddle(rows, grounds, route) {
  const set = rows.filter(q => !(FAIR_PIECE.get(q.id) || {}).spiral).map(q => ({ x: q.x, y: q.y - q.h / 2 }));
  const use = set.length ? set : grounds.length ? grounds.map(g => ({ x: g.x, y: g.y - g.h / 2 })) : Array.isArray(route) && route.length ? [route[0]] : [];
  if (!use.length) return null;
  return { x: use.reduce((s, q) => s + q.x, 0) / use.length, y: use.reduce((s, q) => s + q.y, 0) / use.length };
}
/** The spiral's steps, nearest first: [dx, dy, distance] a cell apart within FAIR_YARD_R (rows count a little more: the land is drawn
 *  squashed), made once. */
const _faSpiralMemo = new Map();
function _faSpiral(R) {
  R = R || FAIR_YARD_R; if (_faSpiralMemo.has(R)) return _faSpiralMemo.get(R);
  const out = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx, dy * 1.25); if (d <= R) out.push([dx, dy, Math.round(d * 100) / 100]); }
  out.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]);
  _faSpiralMemo.set(R, out); return out;
}
/* ---------- the quick games (94-garden-zz-8fair-3games.js plays them in the world) ---------- */
const FAIR_GAMES = Object.freeze({
  coconut: Object.freeze({ name: 'The coconut shy', goes: 3, piece: 'coconut', how: 'Pick a coconut with the arrows, hold Space (or press and hold) and let go when the marker is in the gold.', win: 0.12, fall: 0.9, tiers: [0, 1, 2, 3] }),
  rings: Object.freeze({ name: 'Ring-toss', goes: 5, piece: 'rings', how: 'A ring swings over the bottles. Press Space (or tap) when it is over one.', tiers: [0, 1, 3, 5] }),
  ducks: Object.freeze({ name: 'Hook-a-duck', goes: 1, piece: 'ducks', how: 'The ducks bob round. Press Space (or tap) as one comes under your hook.' }),
  bell: Object.freeze({ name: 'The strength bell', goes: 1, piece: 'bell', how: 'A bar rises and falls. Press Space (or tap) at the very top to send the puck up.', words: ['Tickle', 'Tickle', 'Not bad', 'Not bad', 'Good', 'Good', 'Strong', 'Mighty', 'Mighty', 'Mighty', 'BELL!'] }),
  carousel: Object.freeze({ name: 'The carousel', turns: 3, turnMs: 15000, piece: 'carousel' }),
  fortune: Object.freeze({ name: 'Old Hepzie', cost: 5, piece: 'fortune' }),
});
/** The tier a go earned (0..3) from its result. */
function fairTier(game, n) {
  const g = FAIR_GAMES[game]; n = Number(n) || 0;
  if (game === 'coconut') return Math.max(0, Math.min(3, n));
  if (game === 'rings') return n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
  if (game === 'ducks') return n >= 6 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
  if (game === 'bell') return n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
  void g; return 0;
}
/** Today's sweet spot for a coconut (0.2..0.85 of the meter), the same on every screen: from the day and the coconut. */
function fairShySpot(seedHash, day, i) { const h = (Math.imul((Number(seedHash) || 7) ^ (Number(String(day).replace(/-/g, '')) || 1), 2654435761) + i * 40503) >>> 0; return 0.22 + ((h % 1000) / 1000) * 0.6; }
/** The bell's height from how near the top you pressed (0..1): round(10 x accuracy squared). */
function fairBellHeight(acc) { const a = Math.max(0, Math.min(1, Number(acc) || 0)); return Math.round(10 * a * a); }
/* ---------- prizes: a season set of four tiers for each visit, every year again, so nothing is ever lost (catalog rows: 94-garden-0catalog.js;
   painters: 94-garden-native-painted-decor-8fair.js) ---------- */
const FAIR_PRIZES = Object.freeze({
  may: Object.freeze(['fair-windmill', 'fair-goldfish', 'fair-tent-mini', 'fair-horse']),
  lammas: Object.freeze(['fair-pinwheel', 'fair-fish-kite', 'fair-swingboat-mini', 'fair-coconut-trophy']),
  goose: Object.freeze(['fair-goose-vane', 'fair-toffee-cart', 'fair-helter-mini', 'fair-golden-goose']),
  frost: Object.freeze(['fair-snowglobe', 'fair-sledge-sign', 'fair-skate-stand', 'fair-frost-horse']),
});
const FAIR_MEDALS = Object.freeze({ bell: 'fair-bell-medal', ride: 'fair-ride-ribbon' });
/** The souvenir stall: coins your real work earned (the catalog rows carry the price and unlock.fair). dish: a toffee apple to eat. */
const FAIR_SOUVENIRS = Object.freeze(['fair-bunting', 'fair-lamps', 'fair-sign', 'fair-garden-tent', 'fair-horse-post']);
const FAIR_TOFFEE = Object.freeze({ item: 'dish:toffee-apple', price: 3, name: 'Toffee apple' });
/** Caps a runaway loop cannot pass (friends are trusted; these only keep the ledger tidy): per person per fair day. */
const FAIR_CAPS = Object.freeze({ prizePerGameDay: 1, xpPerGo: 1, ridesDay: 60, goesDay: 200, hintsDay: 1, claimsPerSec: 2, beatMs: 10000, shyResetMs: 20000, shyIdleMs: 60000 });
/* ---------- the fair folk: not villagers of the vale. Light words only: no pasts, nothing about the vale's history or the old fair ---------- */
const FAIR_FOLK = Object.freeze({
  tumble: Object.freeze({ name: 'Mrs Tumble', who: 'the showwoman', at: 'carousel', hours: [9.5, 22.5],
    hello: ['Roll up, roll up! The fair has come by road, and the road has nearly forgiven us.', 'Welcome, welcome! Mind the guy ropes. They mind you back.', 'Ah, a face I like. Rides are free, love. The smile is the fare.'],
    last: 'Last ride! Last ride of the night, and the horses are yawning!', waltz: 'Last waltz, my dears. Then the lamps go low and the horses sleep.',
    shut: 'We are shut, love. The horses are asleep, and so should I be.' }),
  burr: Object.freeze({ name: 'Burr', who: 'her son', at: 'booth', hours: [10, 20],
    hello: ['The games are all set out. Sit anywhere. Not that stool, it wobbles. Fine, that stool.', 'I mind the games. Mostly I mind the pieces. They roll off.', 'Four in a row is the best one. I lose at it a lot, so I would know.'],
    away: 'I’ll mind the games till they’re back. They always come back. The wagons know the way.',
    sulk: 'Your pet won again. It is very good. I am not cross. I am thinking.' }),
  hepzie: Object.freeze({ name: 'Old Hepzie', who: 'the fortune teller', at: 'fortune', hours: [10, 22],
    hello: ['Come in, dear, come in. I am a hundred and four. I remember the future.', 'Sit, dear. The glass is cloudy today. It is always cloudy. That is the fun of it.'],
    ask: 'Cross my palm, dear. Five coins, and I tell you one true thing you have not found yet.',
    none: 'The glass shows… you, already knowing everything there is to know here. How tiresome for the glass.',
    done: 'One fortune a day, dear. The glass gets tired. So do I. Come back tomorrow.' }),
});
const FAIR_WORDS = Object.freeze({
  poster: (v) => [`THE FAIR IS COMING`, `${v.name}: ${v.with ? 'the wagons come for it, with rides on the fair ground' : 'Friday to Sunday, ten till ten'}.`, 'The carousel, the coconut shy, hook-a-duck, the strength bell, Old Hepzie’s tent and the games booth. Free rides. Prizes for everyone who has a go.' + (v.show ? ' And the Vale Show in the marquee: bring your best vegetable.' : '')],
  eveCard: (v) => [`The fair’s wagons are due tonight, for ${v.short}. Mind the road.`, 'They come in slowly, at dusk. They always say it is the hill. I think it is the band.'],
});
/* ============================================================
   STEP 2, "The rest of the games, and friends" (still pure: the page's files and tools/fair-audit.mjs read these)
   ============================================================ */
/** A small stable hash (the same on every screen and in node). */
function _faHash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/* ---------- the Vale Show (94-garden-zz-8fair-6show.js), at the Lammas and Goose fairs. Entries are taken at the marquee from the fair's
   opening until its Sunday at noon; the judges walk the tables at three; rosettes and coins at four. Each person's tables hold their own
   entries and their friends' (the snapshots' fa.sh), so each circle sees its own placings, and every screen in a circle works them out
   the same (fairShowJudge). An entry is shown, never taken: it stays yours. ---------- */
const FAIR_SHOW_CLASSES = Object.freeze([
  Object.freeze({ id: 'veg', name: 'The heaviest vegetable', short: 'Heaviest vegetable', from: 'veg', blurb: 'Your prize vegetable, weighed on the day.' }),
  Object.freeze({ id: 'fish', name: 'The longest fish', short: 'Longest fish', from: 'spec', blurb: 'One of your best specimens, laid out on ice.' }),
  Object.freeze({ id: 'posy', name: 'The brightest posy', short: 'Brightest posy', from: 'bq', blurb: 'A bouquet you made from your own flowers.' }),
  Object.freeze({ id: 'bake', name: 'The best bake', short: 'Best bake', from: 'dish', blurb: 'Something you cooked, on a plate with a doily.' }),
  Object.freeze({ id: 'odd', name: 'The oddest find', short: 'Oddest find', from: 'line', blurb: 'Something your line brought up that was not a fish.' }),
  Object.freeze({ id: 'luck', name: 'The oddest carrot', short: 'Oddest carrot', from: 'root', luck: true, blurb: 'Any root you grew. The judges never agree on this one, so anybody can win it.' }),
]);
const FAIR_SHOW_CLASS = new Map(FAIR_SHOW_CLASSES.map(c => [c.id, c]));
/** Minutes after ten on the fair's last day: entries close at noon, the judges walk at three (twenty seconds' walk), rosettes at four. */
const FAIR_SHOW_HOURS = Object.freeze({ close: 120, judge: 300, walk: 20, prizes: 360 });
/** By place (1st, 2nd, 3rd, highly commended): the coins (the festival weigh-in's own tiers) and the rosette, given once a Show each. */
const FAIR_SHOW_PRIZES = Object.freeze({ coins: Object.freeze([50, 25, 10, 0]), rosettes: Object.freeze(['fair-rosette-1', 'fair-rosette-2', 'fair-rosette-3', 'fair-rosette-hc']), words: Object.freeze(['The red rosette', 'The blue rosette', 'The yellow rosette', 'Highly commended']) });   // (by colour: the story keeps a FIRST ribbon of its own, so the fair never names one)
/** Where a Show is, from the fair's phase (gardenFairPhase): '' (no Show), 'early' (the boat is in, the marquee not open), 'entries',
 *  'closed' (entries in, the judges not yet round), 'walk' (the judges walk the tables), 'judged' (the cards are being written),
 *  'results' (the rosettes are out: till the packing). */
function fairShowStage(P) {
  if (!P || !P.v || !P.v.show) return '';
  if (P.phase === 'poster') return '';
  if (P.phase === 'eve') return 'early';
  const last = 2, H = FAIR_SHOW_HOURS;
  if (P.phase === 'pack') return 'results';
  if (P.phase === 'night') return P.day >= last ? 'results' : 'entries';
  if (P.phase !== 'open') return '';
  if (P.day < last || P.t < H.close) return 'entries';
  if (P.t < H.judge) return 'closed';
  if (P.t < H.judge + 1) return 'walk';
  if (P.t < H.prizes) return 'judged';
  return 'results';
}
/** The oddest carrot's score: the same for that root, that Show and that grower on every screen (a newcomer can win). */
function fairShowLuck(showVn, item, who) { return 1 + _faHash('luck|' + showVn + '|' + item + '|' + who) % 999; }
/** The judging. entries: [{ who (a friend id, or 'me'), name, cls, item, n (the score: bigger is better) }]. Returns { [class]: [{ ...entry,
 *  rank, place (1..3, 4 highly commended for the next two, 0 none) }] }: ties broken by a hash of the Show, so it is the same everywhere. */
function fairShowJudge(entries, showVn) {
  const out = {};
  for (const C of FAIR_SHOW_CLASSES) {
    const list = (entries || []).filter(e => e && e.cls === C.id && Number(e.n) > 0)
      .map(e => Object.assign({}, e, { n: Math.floor(Number(e.n)), tie: _faHash('tie|' + showVn + '|' + C.id + '|' + e.who + '|' + e.item) }))
      .sort((a, b) => b.n - a.n || a.tie - b.tie || String(a.who).localeCompare(String(b.who)));
    list.forEach((e, k) => { e.rank = k + 1; e.place = k < 3 ? k + 1 : k < 5 ? 4 : 0; });
    out[C.id] = list;
  }
  return out;
}
/* ---------- the Year Wheel (94-garden-zz-8fair-7year.js): the year's public events, each one bit of the snapshot's fa.yw (append only).
   src 'fair' a visit of the fair, 'show' its Vale Show, 'day' a small day (94-garden-wonder-9days.js WD_DAYS), 'fest' a festival of the
   vale (94-garden-folk3-2week.js VALE_YEAR_ROWS). Never welcome home, nothing private. ---------- */
const FAIR_YEAR_EVENTS = Object.freeze([
  Object.freeze({ id: 'fair-may', src: 'fair', ref: 'may' }), Object.freeze({ id: 'fair-lammas', src: 'fair', ref: 'lammas' }),
  Object.freeze({ id: 'fair-goose', src: 'fair', ref: 'goose' }), Object.freeze({ id: 'fair-frost', src: 'fair', ref: 'frost' }),
  Object.freeze({ id: 'show-lammas', src: 'show', ref: 'lammas' }), Object.freeze({ id: 'show-goose', src: 'show', ref: 'goose' }),
  Object.freeze({ id: 'wassail', src: 'day', ref: 'wassail' }), Object.freeze({ id: 'midfire', src: 'day', ref: 'midfire' }),
  Object.freeze({ id: 'august-stars', src: 'day', ref: 'august-stars' }), Object.freeze({ id: 'supper', src: 'day', ref: 'supper' }),
  Object.freeze({ id: 'lanterns', src: 'day', ref: 'lanterns' }), Object.freeze({ id: 'december-stars', src: 'day', ref: 'december-stars' }),
  Object.freeze({ id: 'frost-fair', src: 'fest', ref: 'frost-fair' }),
]);
/** Stamps in a year that give the painted year wheel, once. */
const FAIR_YEAR_KEEP = 4;
/** An invitation's id on the wire (the social act `invite`'s p): an event and its year ('fair-may-2027'), or 'mind-garden'. */
function fairInviteId(eventId, year) { return eventId === 'mind-garden' ? eventId : String(eventId) + '-' + String(year).slice(0, 4); }
function fairInviteParse(p) {
  const s = String(p || ''); if (s === 'mind-garden') return { ev: 'mind-garden', year: 0 };
  const m = /^([a-z][a-z0-9-]{1,24})-(\d{4})$/.exec(s); if (!m) return null;
  const ev = FAIR_YEAR_EVENTS.find(e => e.id === m[1]); return ev ? { ev: ev.id, year: Number(m[2]), row: ev } : null;
}
/** The keepsake two friends both get when both went to a fair one of them invited the other to. */
const FAIR_PAIR_KEEPS = Object.freeze({ may: 'fair-pair-may', lammas: 'fair-pair-lammas', goose: 'fair-pair-goose', frost: 'fair-pair-frost' });
/* ---------- the fair's games with others (94-garden-zz-8fair-7race.js): built on the vale's own games (folk3's engine, VALE_GAMES) ---------- */
/** The three-legged race: two of you tied at the ankle, along the longest straight run of sand or open grass near the fair. A step counts
 *  when the taps go left, right, left... and each lands within `tap` seconds of your partner's matching tap; out of step, you tumble. */
const FAIR_LEGS = Object.freeze({ minLen: 10, maxLen: 18, tap: 0.35, beat: 0.62, stride: 0.42, tumbleMs: 1300, folkPace: [0.92, 1.06] });
/** Tug of war: you (and friends) against three of the vale's folk; pull on the drum's beat (2 a second, within `window` seconds of it);
 *  best of three pulls, each won when the knot crosses a mark `mark` cells from the middle. */
const FAIR_TUG = Object.freeze({ beat: 0.5, window: 0.14, rounds: 3, mark: 1.1, pull: 0.09, folkPull: 0.055, slip: 0.012, roundMs: 22000 });
/** Four in a row against a friend at the booth's two stools: the host keeps the board (a string of 42: 0 empty, 1 the host's side, 2 the
 *  guest's), whose turn, and who won. */
const FAIR_C4 = Object.freeze({ W: 7, H: 6 });
function fairC4Board(s) { const t = String(s || ''); return /^[0-2]{42}$/.test(t) ? t : '0'.repeat(42); }
function fairC4Drop(s, col) { const b = fairC4Board(s); if (!(col >= 0 && col < 7)) return -1; for (let r = 5; r >= 0; r--) if (b[r * 7 + col] === '0') return r; return -1; }
/** The winning line through (r, c) ([[r, c] x 4]), or null. */
function fairC4Line(s, r, c) {
  const b = fairC4Board(s), v = b[r * 7 + c]; if (v === '0') return null;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [[r, c]];
    for (const sgn of [1, -1]) { let y = r + dr * sgn, x = c + dc * sgn; while (y >= 0 && y < 6 && x >= 0 && x < 7 && b[y * 7 + x] === v) { cells.push([y, x]); y += dr * sgn; x += dc * sgn; } }
    if (cells.length >= 4) return cells;
  }
  return null;
}
