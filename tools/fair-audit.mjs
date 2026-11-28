// Fair audit (a dev tool, not a test suite): the travelling fair on any layout (FUN-ROADMAP Phase 7; src/app/94-garden-zz-8fair-0rules.js).
//   1. the fair's calendar for 2026 to 2032, north and south, and the story's cider fair: wdFairDay / wdFairPoster for 'cider' against the
//      Quince file's own fallbacks (94-garden-wonder-1tales2-quince.js _wqFairDate, _wqPoster, _wqFairDay) on every day, both hemispheres;
//      and that no fair weekend lands in the cider fair's week, on a fishing festival Saturday or a bug-off
//   2. the fair laid out by the page's own planner (gardenFairPlan) with a fault rule on the layout's cells: each piece's place, or why it
//      was left out; the boat's mooring
//   3. a thumbnail (SVG) of the fair ground to C:/tmp/fair/
//
//   node tools/fair-audit.mjs                       this worktree's island-v5.json and assets/garden/vale-*.json
//   node tools/fair-audit.mjs --island path.json    any layout file (its own `things` and this worktree's vale files)
//   node tools/fair-audit.mjs --no-ground           ignore fair-ground rows: lay out by terrain from the landing
//   node tools/fair-audit.mjs --no-room             a layout with no room at all: every piece left out (the games stay in the menu)
//   options: --quiet, --out dir (default C:/tmp/fair)
// Walkability here is the layout's cell raster (the affordance audit's): the game's collision view (Shift+C) is the last word.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k);
const QUIET = has('--quiet'), NO_GROUND = has('--no-ground'), NO_ROOM = has('--no-room'), OUT = arg('--out', 'C:/tmp/fair');
const src = (p) => readFileSync(join(root, p), 'utf8');
const data = JSON.parse(arg('--island', '') ? readFileSync(arg('--island'), 'utf8') : src('assets/garden/island-v5.json'));
const faults = [];

/* ---------- the page's own files, evaluated as they are ---------- */
const ctx = { console, Math, Object, Array, Map, Set, Number, String, JSON, Infinity, NaN, isFinite, parseFloat, Date };
vm.createContext(ctx);
vm.runInContext(src('src/app/94-garden-zz-7act-0kinds.js') + '\n;this.K=GARDEN_KINDS;this.spots=gardenKindSpots;this.meet=gardenKindBoxesMeet;this.plot=gardenPlotNear;', ctx);
vm.runInContext(src('src/app/94-garden-folk3-2week.js'), ctx);   // (the Frost Fair's dates: VALE_YEAR_ROW, valeFestDates)
vm.runInContext(src('src/app/94-garden-zz-8fair-0rules.js') + '\n;this.R={FAIR_VISITS,FAIR_PIECES,FAIR_PIECE,FAIR_RISE,gardenFairDates,gardenFairPhase,gardenFairNext,wdFairDay,wdFairPoster,gardenFairPlan,fairPieceNo,FAIR_PRIZES,FAIR_SOUVENIRS,FAIR_YARD_R,_faMiddle,FAIR_SHOW_CLASSES,FAIR_SHOW_PRIZES,fairShowStage,fairShowJudge,FAIR_YEAR_EVENTS,FAIR_PAIR_KEEPS,fairInviteId,fairInviteParse,fairC4Drop,fairC4Line};', ctx);
const R = ctx.R;
// the Quince file's own fallbacks, exactly as written (the page has no calendar of festivals when these run)
const quince = src('src/app/94-garden-wonder-1tales2-quince.js');
const qa = quince.indexOf('function _wqFairDate'), qb = quince.indexOf('const _wqGentle');
const Q = { Math, Date, Number, String, Object };
vm.createContext(Q);
vm.runInContext('let SOUTH=false;function _gdSouth(){return SOUTH;}function _wdDaysBetween(a,b){const x=Date.parse(a+"T12:00:00Z"),y=Date.parse(b+"T12:00:00Z");return Number.isFinite(x)&&Number.isFinite(y)?Math.round((y-x)/86400000):0;}\n' + quince.slice(qa, qb) + '\n;this.date=_wqFairDate;this.poster=_wqPoster;this.day=_wqFairDay;this.set=(s)=>{SOUTH=s;};', Q);
vm.runInContext('var SOUTH_F=false;function _gdSouth(){return SOUTH_F;}this.setSouth=(s)=>{SOUTH_F=s;};', ctx);

/* ---------- 1. the calendar ---------- */
const out = [];
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const addD = (s, n) => iso(Date.parse(s + 'T12:00:00Z') + n * 86400000);
const dow = (s) => new Date(s + 'T12:00:00Z').getUTCDay();
out.push(`FAIR AUDIT  ${data.id}  (${arg('--island', 'assets/garden/island-v5.json')})`);
out.push('', 'THE FAIR\'S YEAR (the open days; the boat comes in at 16:00 the day before and leaves the morning after)');
let ciderBad = 0, ciderDays = 0;
for (const south of [false, true]) {
  ctx.setSouth(south); Q.set(south);
  const rows = [];
  for (let y = 2026; y <= 2032; y++) for (const v of R.FAIR_VISITS) { const D = R.gardenFairDates(v, y, south); rows.push(`${v.id}:${D.from.slice(5)}..${D.to.slice(5)}`); }
  out.push(`  ${south ? 'south' : 'north'}: ` + rows.slice(0, 8).join('  ') + '  ... (' + rows.length + ' visits 2026-2032)');
  // the cider fair, every day of 2026..2032, against the Quince file's own rule
  for (let t = Date.UTC(2026, 0, 1); t <= Date.UTC(2032, 11, 31); t += 86400000) {
    const d = iso(t), m = { today: d, south }; ciderDays++;
    const a = R.wdFairDay(m, 'cider'), b = Q.day(m), c = R.wdFairPoster(m, 'cider'), e = Q.poster(m);
    if (a !== b || c !== e) { ciderBad++; if (ciderBad <= 5) faults.push(`cider ${south ? 'south' : 'north'} ${d}: wdFairDay ${a} vs ${b}, wdFairPoster ${c} vs ${e}`); }
  }
  // no fair weekend in the cider fair's week, on a fishing festival Saturday (2nd) or a bug-off (4th Saturday)
  for (let y = 2026; y <= 2032; y++) {
    const cider = Q.date(y + '-06-01');
    for (const v of R.FAIR_VISITS) {
      const D = R.gardenFairDates(v, y, south);
      for (let d = D.from; d <= D.to; d = addD(d, 1)) {
        const day = Number(d.slice(8)), nthSat = dow(d) === 6 ? Math.ceil(day / 7) : 0;
        if (Math.abs(Date.parse(d) - Date.parse(cider)) < 4 * 86400000) faults.push(`${v.id} ${y} (${south ? 'south' : 'north'}): ${d} is in the cider fair's week (${cider})`);
        if (nthSat === 2 || nthSat === 4) faults.push(`${v.id} ${y} (${south ? 'south' : 'north'}): ${d} is the ${nthSat === 2 ? 'fishing festival' : 'bug-off'} Saturday`);
      }
    }
  }
}
ctx.setSouth(false); Q.set(false);
out.push(`  the cider fair: ${ciderDays} days checked (both hemispheres), ${ciderBad ? ciderBad + ' DIFFER from the Quince rule' : 'every one matches the Quince rule'}`);
// the phases on one weekend, as a reader would follow them
{ const D = R.gardenFairDates(R.FAIR_VISITS[0], 2027, false), steps = [[addD(D.from, -7), 600], [addD(D.from, -1), 900], [addD(D.from, -1), 1000], [D.from, 300], [D.from, 660], [D.from, 1400], [D.to, 1330], [addD(D.to, 1), 480], [addD(D.to, 1), 600], [addD(D.to, 1), 700]];
  out.push('  ' + steps.map(([d, mn]) => { const P = R.gardenFairPhase(d, mn, false); return `${d.slice(5)} ${String(Math.floor(mn / 60)).padStart(2, '0')}:${String(mn % 60).padStart(2, '0')} ${P ? P.phase + (P.day >= 0 && P.phase !== 'pack' ? ' d' + P.day : '') : '-'}`; }).join(' | ')); }

/* ---------- 2. the layout: the cell model, the fault rule, the plan ---------- */
const W = Object.assign({}, data.world);
const isl = { GARDEN_WORLD: W, GardenIslandLayout: { data }, GardenIslandCanonicalLayout: { data }, _GD_LAND: new Set(), _GD_WORKS: new Map(), GARDEN_PROPS: [], GARDEN_LAND_THICKET: [], gardenArea: () => null, gardenWorkOwned: () => false, Math, Object, Array, Map, Set, Number, String, JSON, Infinity, NaN, isFinite, Uint8Array, Int8Array, Float32Array };
vm.createContext(isl);
vm.runInContext(src('src/app/94-garden-0island.js') + '\n;this.cell=gardenIslandBaseCell;this.land=gardenIslandLandContains;this.fresh=gardenIslandFreshwaterContains;', isl);
const cell = (x, y) => { try { return isl.cell(x, y); } catch (e) { return null; } };
let stoneAt = () => false;
try {
  isl.window = isl;
  vm.runInContext(src('src/app/94-garden-paint-ground-0kit.js'), isl);
  const pr = src('src/app/97-pets-tricks-7life-3props.js'), a = pr.indexOf('let _plStoneD'), b = pr.indexOf('\n/** Where the thing may lie');
  vm.runInContext(pr.slice(a, b) + '\n;this.stoneAt=_plStoneAt;', isl); stoneAt = (x, y) => { try { return !!isl.stoneAt(x, y); } catch (e) { return false; } };
} catch (e) { out.push('(paving not read: ' + e.message + ')'); }
const statById = new Map((data.static || []).map(r => [r.id, r]));
const walkOn = (data.static || []).filter(r => r.walk);
const wet = (x, y) => { try { return !isl.land(x, y) || isl.fresh(x, y); } catch (e) { const c = cell(x, y); return !c || !c.land || !!c.freshwater; } };
const blocks = (x, y) => {
  if (walkOn.some(r => x >= r.x && x < r.x + r.w && y >= r.y - 0.5 && y < r.y + r.h)) return false;
  const c = cell(x, y); if (!c) return true;
  if (wet(x, y) || c.solid) return true;
  if (c.staticId) { const s = statById.get(c.staticId); if (s && (s.col || 'full') === 'full' && !s.walk) return true; }
  return false;
};
const start = (data.anchors && data.anchors.start) || W.start || { x: 48, y: 54 };
const reach = new Uint8Array(W.cols * W.rows);
{ const q = [[Math.floor(start.x), Math.floor(start.y)]]; reach[q[0][1] * W.cols + q[0][0]] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W.cols || ny >= W.rows || reach[ny * W.cols + nx] || blocks(nx + 0.5, ny + 0.5)) continue; reach[ny * W.cols + nx] = 1; q.push([nx, ny]); } } }
const reachable = (x, y) => { const cx = Math.floor(x), cy = Math.floor(y); return cx >= 0 && cy >= 0 && cx < W.cols && cy < W.rows && !!reach[cy * W.cols + cx]; };
// what stands: the layout's fixed things, and the rows placed through layout data (the shared file first, then the region files)
const things = (data.static || []).map(r => ({ id: r.id, x: r.x + r.w / 2, y: r.y + r.h, w: r.w, h: r.h, door: r.door || null, col: r.col || 'full', tall: r.tall }));
const placed = new Map();
const files = readdirSync(join(root, 'assets/garden')).filter(f => /^vale-[a-z0-9-]+\.json$/.test(f)).sort((a, b) => (a === 'vale-things.json' ? -1 : b === 'vale-things.json' ? 1 : a.localeCompare(b)));
for (const f of files) { try { const d = JSON.parse(src('assets/garden/' + f)); for (const r of (Array.isArray(d) ? d : d.things) || []) if (r && r.id && r.kind) placed.set(r.id, r); } catch (e) { /* not json */ } }
for (const r of data.things || []) placed.set(r.id, r);
const grounds = [];
for (const r of placed.values()) {
  let x = Number(r.x), y = Number(r.y);
  if (r.on) { const a = things.find(t => t.id === r.on); if (!a) continue; x = a.x + ((r.at || [])[0] || 0); y = a.y + ((r.at || [])[1] || 0); }
  const K = ctx.K[r.kind]; if (!K) continue;
  if (r.kind === 'fair-ground') { grounds.push({ id: r.id, x, y, w: Number(r.w) || K.w, h: Number(r.h) || K.h, pieces: Array.isArray(r.pieces) ? r.pieces : null }); continue; }
  if (K.mark) continue;
  things.push({ id: r.id, x, y, w: Number(r.w) || K.w || 1, h: Number(r.h) || K.h || 1, placed: true });
}
// the landing: the pier (a thing of kind pier: by its word) nearest the arrival point; the way up from it
const pierRows = (data.static || []).filter(r => /pier|jetty|landing/.test(r.id) && r.walk && (r.level || 1) <= 1);
const landing = pierRows.map(r => ({ id: r.id, x: r.x + r.w / 2, y: r.y, r })).sort((a, b) => Math.hypot(a.x - start.x, a.y - start.y) - Math.hypot(b.x - start.x, b.y - start.y))[0] || null;
function routeFrom(a, b) {   // a walk over walkable cells from a to b (breadth first: the shortest in cells), as points
  const sx = Math.floor(a.x), sy = Math.floor(a.y), tx = Math.floor(b.x), ty = Math.floor(b.y), prev = new Int32Array(W.cols * W.rows).fill(-1), q = [sy * W.cols + sx]; prev[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W.cols, y = Math.floor(i / W.cols); if (x === tx && y === ty) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, j = ny * W.cols + nx; if (nx < 0 || ny < 0 || nx >= W.cols || ny >= W.rows || prev[j] >= 0 || (blocks(nx + 0.5, ny + 0.5) && !(nx === sx && ny === sy))) continue; prev[j] = i; q.push(j); } }
  const end = ty * W.cols + tx; if (prev[end] < 0) return null;
  const pts = []; for (let i = end; ; i = prev[i]) { pts.push({ x: i % W.cols + 0.5, y: Math.floor(i / W.cols) + 0.5 }); if (prev[i] === i) break; }
  return pts.reverse();
}
const route = landing ? routeFrom({ x: landing.x, y: landing.y - 1 }, start) : null;
const doors = (data.static || []).filter(r => r.door && (r.col || 'full') === 'full').map(r => ({ id: r.id, x: r.door.x + 0.5, y: r.door.y + 0.5 }));
const KS = ctx.K;
/** The cell-raster twin of the page's gardenFairFault (94-garden-zz-8fair-1core.js). */
function fault(kind, x, y, w, h, rows) {
  if (NO_ROOM) return 'no room on this layout';
  const hw = w / 2, rise = R.FAIR_RISE[kind] || 3;
  if (Math.hypot(x - start.x, y - h / 2 - start.y) < 2 + hw) return 'by the arrival point';
  for (let qy = y - h + 0.15; qy <= y - 0.05 + 1e-6; qy += 0.45) for (let qx = x - hw + 0.1; qx <= x + hw - 0.1 + 1e-6; qx += 0.45) {
    const c = cell(qx, qy); if (!c || !c.land) return 'off the land';
    if (wet(qx, qy)) return 'in the water';
    if (c.solid) return 'on rock or a wall';
    if (c.route) return 'on a path (' + c.route + ')';
    if (c.staticId) { const st = statById.get(c.staticId); if (st && !st.walk) return 'on ' + c.staticId; }
    if (c.reservation === 'apron' || c.reservation === 'facade') return 'on a door\'s apron';
    if (ctx.plot(data, qx, qy, 0.45)) return 'on a garden plot or its wall';
    if (stoneAt(qx, qy)) return 'on paving';
  }
  for (const t of things) if (ctx.meet(x, y, w, h, t.x, t.y, t.w || 1, t.h || 1)) return 'on ' + t.id;
  // its picture never covers a door behind it (rule 12; standing in front of a wall is ordinary depth)
  for (const d of doors) if (Math.abs(d.x - x) < hw + 0.4 && d.y < y && d.y > y - rise - 0.3) return 'in front of ' + d.id + '\'s door';
  // where you stand to use it: open ground you can walk to, clear of what is placed
  for (const sp of ctx.spots({ kind, x, y, w })) {
    if (blocks(sp.stand.x, sp.stand.y) || !reachable(sp.stand.x, sp.stand.y)) return 'its standing spot is shut in';
    const c = cell(sp.stand.x, sp.stand.y); if (c && c.staticId && !statById.get(c.staticId).walk) return 'its standing spot is on ' + c.staticId;
    for (const q of rows) if (Math.abs(sp.stand.x - q.x) < q.w / 2 + 0.2 && sp.stand.y > q.y - q.h - 0.2 && sp.stand.y < q.y + 0.25) return 'its standing spot is on the ' + q.id;
    for (const t of things) if (Math.abs(sp.stand.x - t.x) < (t.w || 1) / 2 && sp.stand.y > t.y - (t.h || 1) && sp.stand.y < t.y + 0.1) return 'its standing spot is on ' + t.id;
  }
  return yardExtra[kind] ? yardExtra[kind](x, y) : '';
}
/** (step 2) The raster twins of the yard's installations' own checks (94-garden-zz-8fair-6yard.js gardenFairYardChecks): the marble
 *  machine's five handles (GMAR_HANDLES at its scale) on open ground you can walk to; the court's lantern rails and the board on open
 *  ground; the soap films' room in front (five by three, two places may be shut). Not here: the drawn world behind the machine. */
const yardExtra = {
  'marble-run': (x, y) => { for (const [dx, dy] of [[-2.48, 0.16], [2.48, 0.16], [-2, 0.88], [1.2, 0.88], [0, 0.88]]) if (blocks(x + dx, y + dy) || !reachable(x + dx, y + dy)) return 'no room at a handle'; return ''; },
  'shadow-booth': (x, y) => { const cy = y - 2.3, cw = W.cellW || 48, ch = W.cellH || 30; for (const [px, py] of [[-88, 10], [-86, -25], [-66, -25], [-46, -25], [-32, 2], [16, 13], [0, -23]]) { const qx = x + px / cw, qy = cy + py / ch; if (blocks(qx, qy) || !reachable(qx, qy)) return 'part of the court is not open ground'; } return ''; },
  'bubble-stall': (x, y) => { const sx = Math.floor(x) + 0.5, sy = Math.floor(y - 0.45) + 0.5; let shut = 0; for (let dy = 1; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) { const qx = sx + dx, qy = sy + dy * 0.8; if (blocks(qx, qy) || !reachable(qx, qy)) shut++; } return shut > 2 ? 'no room in front to spread out with the wands' : ''; },
};
// (step 2) the yard's search asks a footprint's cells at once first: open ground by the same cell rules as the fault's
const cellOpen = (x, y) => { if (NO_ROOM) return false; const qx = x + 0.5, qy = y + 0.5, c = cell(qx, qy); if (!c || !c.land || wet(qx, qy) || c.solid || c.route) return false; if (c.staticId) { const st = statById.get(c.staticId); if (st && !st.walk) return false; } if (c.reservation === 'apron' || c.reservation === 'facade') return false; if (ctx.plot(data, qx, qy, 0)) return false; if (stoneAt(qx, qy)) return false; return true; };
const plan = R.gardenFairPlan({ kinds: KS, grounds: NO_GROUND ? [] : grounds, route, routeHalf: 1, fault, cellOpen, cols: W.cols, rows: W.rows });
out.push('', `THE FAIR GROUND  ${NO_ROOM ? '(no room: every piece is left out)' : grounds.length && !NO_GROUND ? grounds.length + ' fair-ground rows: ' + grounds.map(g => `${g.id} ${g.w}x${g.h} at ${g.x},${g.y}${g.pieces ? ' (' + g.pieces.join(' ') + ')' : ''}`).join('; ') : 'no fair-ground rows: by terrain, beside the walk up from ' + (landing ? landing.id : 'nowhere (no landing)')}`);
for (const r of plan.rows) out.push(`  placed  ${r.id.padEnd(9)} ${r.kind.padEnd(15)} foot ${r.x.toFixed(2)},${r.y.toFixed(2)}  ${r.w}x${r.h}`);
const leftAt = out.length;   // (the left-out lines go here once the boat's mooring is known: the tent and the stall open aboard)
const placedIds = new Set(plan.rows.map(r => r.id));
const always = R.FAIR_PIECES.filter(p => p && p.when === 'always' && !p.spiral).map(p => p.id);
out.push(`  the games booth and the prize stall: ${always.every(id => placedIds.has(id)) ? 'at the fair (the Play menu shows them as "At the fair")' : 'NOT placed: the games stay in their old Play groups (the fallback)'}`);
// (step 2) the yard and the Show: on the grounds, else the nearest open ground round the fair (the game also runs each installation's own
// check: the marble machine's drawn surroundings and handles, the court's lantern rails, the soap films' room; the collision view and the
// sandbox are the last word)
{ const mid = R._faMiddle(plan.rows, NO_GROUND ? [] : grounds, route), what = { marble: 'the marble workshop', shadow: 'borrowed shadows', bubbles: 'the soap films', agility: 'the agility ring', marquee: 'the Show marquee', tables: 'the Show tables', 'marble-far': '  (far) marble', 'shadow-far': '  (far) shadows', 'bubbles-far': '  (far) soap films' };
  const fall = { marble: 'stays in the activity picker, at its far place', shadow: 'stays in the activity picker, at its far place', bubbles: 'stays in the activity picker, at its far place', agility: 'pet agility stays in the Pet group', marquee: 'the Show stands on trestle tables instead', tables: 'no Show tables either: the Show is judged from the notice board', 'marble-far': 'no place from the plan: when chosen, the module looks round the arrival point itself, as it always did', 'shadow-far': 'no place from the plan: when chosen, the module looks round the arrival point itself, as it always did', 'bubbles-far': 'no place from the plan: when chosen, the module looks round the arrival point itself, as it always did' };
  out.push(`  THE YARD (round the fair's middle ${mid ? mid.x.toFixed(1) + ',' + mid.y.toFixed(1) : '(none)'}, out to ${R.FAIR_YARD_R} cells)`);
  for (const p of R.FAIR_PIECES.filter(q => q && q.spiral)) {
    const r = plan.rows.find(q => q.id === p.id), l = plan.left.find(q => q.id === p.id);
    if (r) out.push(`    ${what[p.id].padEnd(20)} at ${r.x.toFixed(2)},${r.y.toFixed(2)} (${mid ? Math.hypot(r.x - mid.x, r.y - r.h / 2 - mid.y).toFixed(1) + ' cells from the middle' : ''})`);
    else if (p.instead && placedIds.has(p.instead)) out.push(`    ${what[p.id].padEnd(20)} not needed (${p.far ? 'it stands at the fair' : 'the marquee stands'})`);
    else out.push(`    ${what[p.id].padEnd(20)} LEFT OUT (${l ? l.why : 'not planned'}): ${fall[p.id]}`);
  } }
// the boat: the game's own search (94-garden-zz-8fair-1core.js _gfaMooring): open water along either side of the landing from its far
// end (a little past it) back to the shore, then at anchor off its end; clear of the built decks (a fresh garden: no longer pier yet),
// of what stands, of the fishing spots drawn standing in the water (the game's own spot places, 94-garden-fish-0tackle.js) and of the
// middle of the flat ones (94-garden-fish-9world.js _GCW_FLAT), where a float sits. (Not here: the drawn pictures, such as the player's
// own feeder or lantern in the water, which only the running game knows: it may choose another place than this.)
let mooring = null;
const spotsIn = (() => { try {
  const fish = { GARDEN_WORLD: W, gardenIslandActive: () => true, gardenIslandData: () => data, Math, Object, Array, Number, String };
  vm.createContext(fish);
  const t = src('src/app/94-garden-fish-0tackle.js'), a0 = t.indexOf('let _gtIslandCoastalMemo'), b0 = t.indexOf('const _GT_SPOT');
  vm.runInContext(t.slice(a0, b0) + '\n;this.spots=GARDEN_SPOTS;', fish);
  const fl = (src('src/app/94-garden-fish-9world.js').match(/const _GCW_FLAT = new Set\((\[[^\]]*\])\)/) || [])[1];
  const flat = new Set(fl ? JSON.parse(fl.replace(/'/g, '"')) : []);
  return fish.spots.map(q => Object.assign({ flat: flat.has(q.id) }, q));
} catch (e) { out.push('  (fishing spots not read: ' + e.message + ')'); return []; } })();
if (landing) {
  const L = landing.r, bw = KS['fair-barge'].w, bh = KS['fair-barge'].h, b = { x0: L.x, x1: L.x + L.w, y0: L.y, y1: L.y + L.h }, mid = (b.x0 + b.x1) / 2;
  const standing = things.filter(t => !/pier|jetty|landing/.test(t.id) || !statById.get(t.id).walk), built = walkOn.filter(r => !r.needs), rise = 3.6;
  const fits = (x, y) => {
    for (let qy = y - bh; qy <= y + 0.01; qy += 0.5) for (let qx = x - bw / 2; qx <= x + bw / 2 + 0.01; qx += 0.5) if (!wet(qx, qy) || built.some(r => qx >= r.x - 0.2 && qx < r.x + r.w + 0.2 && qy >= r.y && qy < r.y + r.h + 0.2)) return 'over ' + (wet(qx, qy) ? 'a deck' : 'land');
    const t = standing.find(t => ctx.meet(x, y, bw, bh, t.x, t.y, t.w || 1, t.h || 1)); if (t) return 'on ' + t.id;
    for (const q of spotsIn) {
      if (q.flat) { if (q.x > x - bw / 2 - 0.3 && q.x < x + bw / 2 + 0.3 && q.y > y - rise - 0.2 && q.y < y + 0.4) return 'over the middle of the ' + q.id; continue; }
      const cx = Math.max(x - bw / 2, Math.min(x + bw / 2, q.x)), cy = Math.max(y - bh, Math.min(y, q.y)); if (Math.hypot(cx - q.x, (cy - q.y) * 1.3) < (q.r || 1.5) * 0.8 + 0.2) return 'on the ' + q.id;
    }
    return '';
  };
  const cands = [];
  for (const [side, x] of [['e', b.x1 + bw / 2 + 0.3], ['w', b.x0 - bw / 2 - 0.3]]) for (let y = b.y1 + 0.2; y >= b.y0 + bh + 0.6; y -= 0.5) cands.push([x, y, side]);
  for (let y = b.y1 + rise + 0.6; y <= Math.min(b.y1 + rise + 6.1, W.rows - 0.6); y += 0.5) for (const dx of [0, -1, 1, -2, 2, -3, 3, -4, 4]) cands.push([mid + dx, y, 's']);
  for (const [x, y, side] of cands) if (!fits(x, y)) { mooring = { x, y, side }; break; }
}
out.splice(leftAt, 0, ...plan.left.map(l => R.FAIR_PIECE.get(l.id) && R.FAIR_PIECE.get(l.id).aboard && mooring ? `  ABOARD   ${l.id.padEnd(8)} (${/^by /.test(l.why) ? 'no room ' + l.why : l.why}): it opens on the showboat, from the ${mooring.side === 's' ? 'end of the ' : ''}${landing.id}` : `  LEFT OUT ${l.id.padEnd(8)} ${l.why}`));
out.push(`  the boat: ${mooring ? `${mooring.side === 's' ? 'at anchor' : 'moored'} at ${mooring.x.toFixed(1)},${mooring.y.toFixed(1)} ${mooring.side === 's' ? 'off the end of the ' + landing.id : 'on the ' + (mooring.side === 'e' ? 'east' : 'west') + ' side of the ' + landing.id}` : landing ? 'NO open water beside the ' + landing.id + ': the fair comes without its boat' : 'no landing on this layout'}`);
for (const l of plan.left) if (always.includes(l.id) && !NO_ROOM) faults.push(`${l.id} left out: ${l.why}`);

/* ---------- 3. a thumbnail of the fair ground ---------- */
try {
  mkdirSync(OUT, { recursive: true });
  const box = plan.rows.length || grounds.length ? [...plan.rows, ...grounds].reduce((b, r) => [Math.min(b[0], r.x - r.w / 2 - 4), Math.min(b[1], r.y - r.h - 6), Math.max(b[2], r.x + r.w / 2 + 4), Math.max(b[3], r.y + 5)], [1e9, 1e9, -1e9, -1e9]) : [start.x - 15, start.y - 10, start.x + 15, start.y + 10];
  const [bx0, by0, bx1, by1] = box.map(Math.floor), S = 14, cw = (bx1 - bx0) * S, ch = (by1 - by0) * S, P = (x, y) => [((x - bx0) * S).toFixed(1), ((y - by0) * S).toFixed(1)];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}"><rect width="${cw}" height="${ch}" fill="#7ea85a"/>`;
  for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
    const c = cell(x + 0.5, y + 0.5), [px, py] = P(x, y);
    const col = !c || wet(x + 0.5, y + 0.5) ? '#4f93c8' : c.solid ? '#7a7066' : c.staticId ? '#b08a6a' : c.route ? '#d8c8a0' : ctx.plot(data, x + 0.5, y + 0.5, 0) ? '#6a8a3a' : stoneAt(x + 0.5, y + 0.5) ? '#c8c0b0' : c.reservation ? '#9ab870' : c.beach ? '#e8d8a8' : null;
    if (col) svg += `<rect x="${px}" y="${py}" width="${S}" height="${S}" fill="${col}"/>`;
  }
  for (const g of NO_GROUND ? [] : grounds) { const [px, py] = P(g.x - g.w / 2, g.y - g.h); svg += `<rect x="${px}" y="${py}" width="${g.w * S}" height="${g.h * S}" fill="none" stroke="#fff" stroke-dasharray="4 3" stroke-width="1.5"/>`; }
  for (const r of plan.rows) {
    const [px, py] = P(r.x - r.w / 2, r.y - r.h), rise = R.FAIR_RISE[r.kind] || 3, [qx, qy] = P(r.x - r.w / 2, r.y - rise);
    svg += `<rect x="${qx}" y="${qy}" width="${r.w * S}" height="${(rise - r.h) * S}" fill="#c8453a" opacity="0.18"/><rect x="${px}" y="${py}" width="${r.w * S}" height="${r.h * S}" fill="#c8453a" opacity="0.75"/>`;
    for (const sp of ctx.spots({ kind: r.kind, x: r.x, y: r.y, w: r.w })) { const [sx, sy] = P(sp.stand.x, sp.stand.y); svg += `<circle cx="${sx}" cy="${sy}" r="3" fill="#fff"/>`; }
    const [tx, ty] = P(r.x, r.y - r.h / 2); svg += `<text x="${tx}" y="${ty}" font-size="10" text-anchor="middle" fill="#fff" font-family="sans-serif">${r.id}</text>`;
  }
  if (mooring) { const [px, py] = P(mooring.x - 3.5, mooring.y - 2); svg += `<rect x="${px}" y="${py}" width="${7 * S}" height="${2 * S}" fill="#6a3a5a" opacity="0.8"/>`; }
  { const [sx, sy] = P(start.x, start.y); svg += `<circle cx="${sx}" cy="${sy}" r="5" fill="#ffe066" stroke="#333"/>`; }
  svg += '</svg>';
  const file = join(OUT, `fair-${data.id}${NO_GROUND ? '-terrain' : ''}${NO_ROOM ? '-noroom' : ''}.svg`); writeFileSync(file, svg); out.push(`  thumbnail: ${file}`);
} catch (e) { out.push('  (no thumbnail: ' + e.message + ')'); }

/* ---------- the catalog: every prize and souvenir has a row ---------- */
{ const cat = src('src/app/94-garden-0catalog.js'), ids = [].concat(...Object.values(R.FAIR_PRIZES), R.FAIR_SOUVENIRS, ['fair-bell-medal', 'fair-ride-ribbon'], R.FAIR_SHOW_PRIZES.rosettes, Object.values(R.FAIR_PAIR_KEEPS), ['fair-race-ribbon', 'fair-tug-knot', 'fair-year-wheel']);
  const missing = ids.filter(id => !cat.includes(`_gD('${id}'`)); if (missing.length) faults.push('catalog rows missing: ' + missing.join(', '));
  let paint = ''; for (const f of ['src/app/94-garden-native-painted-decor-8fair.js', 'src/app/94-garden-native-painted-decor-8fair2.js']) { try { paint += src(f); } catch (e) { /* not there */ } }
  const unpainted = ids.filter(id => !paint.includes(`'${id}'`)); if (unpainted.length) faults.push('no painter for: ' + unpainted.join(', '));
  out.push('', `PRIZES AND SOUVENIRS: ${ids.length} rows, ${ids.length - missing.length} in the catalog, ${ids.length - unpainted.length} painted`); }

out.push('', 'FAULTS'); for (const f of faults) out.push('  ' + f); if (!faults.length) out.push('  none');
console.log(QUIET ? out.filter(l => !/^ {2}placed/.test(l)).join('\n') : out.join('\n'));
process.exitCode = faults.length ? 1 : 0;
