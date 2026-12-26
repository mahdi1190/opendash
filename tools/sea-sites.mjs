// Sea sites (a dev tool, not a test suite): the water classes of Phase 4 "Out on the water" (src/app/94-garden-zz-9sea-0rules.js),
// run on any island layout json, as the game runs them: sea, still, river, fast, white, the open-sea edge (the swell band) and the boom.
// Prints an ASCII map, proposes where a slipway, seamarks and landings could go (by kind and terrain, never by name), and with --check
// validates assets/garden/vale-sea.json: each row on the ground its kind needs, clear of paths, plots, buildings, the pier, the folk's
// homes, painted rocks and every other placed thing (common rule 12: nothing overlaps).
//
//   node tools/sea-sites.mjs                       the map and the proposals for this worktree's layout
//   node tools/sea-sites.mjs --check               ... and the placed rows checked (exit 1 on a fault)
//   node tools/sea-sites.mjs --island file.json    any layout
//   node tools/sea-sites.mjs --ref feat/x          a branch's layout (git show)
//   node tools/sea-sites.mjs --box 36,70,70,96     only this part of the map (x0,y0,x1,y1 cells), at half-cell steps
//   node tools/sea-sites.mjs --rocks rocks.json    painted sea rocks [[x, y, rx, ry], ...] (from the game: GardenPaintVale.seaRocks)
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const REF = arg('--ref', ''), CHECK = process.argv.includes('--check');
const readSrc = (p) => REF ? execFileSync('git', ['-C', root, 'show', `${REF}:${p}`], { encoding: 'utf8', maxBuffer: 64 << 20 }) : readFileSync(join(root, p), 'utf8');
const data = JSON.parse(arg('--island', '') ? readFileSync(arg('--island'), 'utf8') : readSrc('assets/garden/island-v5.json'));
const W = Object.assign({}, data.world);

/* the island model and the kinds, as the game has them */
const ctx = { GARDEN_WORLD: W, GardenIslandLayout: { data }, GardenIslandCanonicalLayout: { data }, _GD_LAND: new Set(), _GD_WORKS: new Map(), GARDEN_PROPS: [], GARDEN_LAND_THICKET: [], gardenArea: () => null, gardenWorkOwned: () => false, Math, Object, Array, Map, Set, Number, String, JSON, Infinity, NaN, isFinite, Uint8Array, Int8Array, Float32Array, Date, console };
ctx.gardenHash = (s) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
vm.createContext(ctx);
vm.runInContext(readSrc('src/app/94-garden-0island.js') + '\n;this.ocean=gardenIslandOceanContains;this.fresh=gardenIslandFreshwaterContains;this.cell=gardenIslandBaseCell;this.coast=gardenIslandCoastDistance;this.land=gardenIslandLandContains;', ctx);
vm.runInContext(readSrc('src/app/94-garden-zz-7act-0kinds.js') + '\n;this.K=GARDEN_KINDS;this.kindOf=gardenKindOf;this.snap=gardenKindSnap;this.plot=gardenPlotNear;', ctx);
vm.runInContext(readSrc('src/app/94-garden-zz-9sea-0rules.js') + '\n;this.S=GARDEN_SEA;this.model=gardenSeaWaterModel;this.classOf=gardenSeaClassOf;this.windAt=gardenSeaWindAt;', ctx);
const M = ctx.model(data, ctx.kindOf), env = { ocean: (x, y) => ctx.ocean(x, y), fresh: (x, y) => ctx.fresh(x, y) };
const memo = new Map(), cls = (x, y) => { const k = Math.round(x * 4) + ',' + Math.round(y * 4); if (!memo.has(k)) memo.set(k, ctx.classOf(M, x, y, env)); return memo.get(k); };
const coastPx = (x, y) => { try { return ctx.coast(x, y); } catch (e) { return 0; } };
const openEdge = (x, y) => { const e = ctx.S.edge; if (!(x < e || y < e || x > W.cols - e || y > W.rows - e)) return false; if (cls(Math.max(.01, Math.min(W.cols - .01, x)), Math.max(.01, Math.min(W.rows - .01, y))) !== 'sea') return false; return coastPx(x, y) > ctx.S.edgePx; };
const cell = (x, y) => { try { return ctx.cell(x, y); } catch (e) { return null; } };
const statById = new Map((data.static || []).map(r => [r.id, r]));
const inStatic = (x, y) => (data.static || []).find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) || null;

/* ---------- the map ---------- */
const box = (arg('--box', '') || '').split(',').map(Number);
const [bx0, by0, bx1, by1] = box.length === 4 && box.every(Number.isFinite) ? box : [0, 0, W.cols, W.rows];
const step = box.length === 4 ? 0.5 : 1;
const glyph = { sea: '~', still: 's', river: 'r', fast: 'f', white: 'w' };
const out = [];
out.push(`SEA SITES  ${data.id || '?'}  ${REF || '(worktree)'}   ~ sea   = swell band (open-sea edge)   s still   r river   f fast   w white   . land   # building   P walked deck (pier)   ' brook or small pool`);
for (let y = by0; y < by1; y += step) {
  let row = String(Math.floor(y)).padStart(3) + (step < 1 ? (y % 1 ? '.5' : '  ') : '') + ' ';
  for (let x = bx0; x < bx1; x += step) {
    const cx = x + step / 2, cy = y + step / 2, s = inStatic(cx, cy);
    if (s && s.walk) { row += 'P'; continue; }
    const c = cls(cx, cy);
    if (c === 'sea') row += openEdge(cx, cy) ? '=' : '~';
    else if (c) row += glyph[c];
    else if (env.fresh(cx, cy)) row += "'";
    else if (s && (s.col || 'full') === 'full') row += '#';
    else { const b = cell(cx, cy); row += b && b.land ? (b.route ? ':' : '.') : ' '; }
  }
  out.push(row);
}
console.log(out.join('\n'));

/* ---------- what the rules find ---------- */
const lines = [];
lines.push('', 'WHITE WATER (5 cells round each): ' + M.whites.map(w => w.map(v => +v.toFixed(1)).join(',')).join('  '));
for (const L of Object.values(M.lines)) lines.push(`  river line ${L.id}: halfWidth ${L.half}${L.half >= ctx.S.riverMin ? '' : ' (too narrow for boats)'}, ${L.line.length} points, white up to point ${L.last} of ${L.line.length - 1}`);
for (const b of M.basins) lines.push(`  basin ${b.id}: ${b.river ? 'river ' + b.river : b.area >= ctx.S.stillMin ? 'STILL (' + b.area + ' cells)' : 'small (' + b.area + ' cells)'}`);
console.log(lines.join('\n'));

/* ---------- proposals, by kind and terrain ---------- */
const wetMemo = new Map(), wetAny = (x, y) => { const k = Math.round(x * 20) + ',' + Math.round(y * 20); let v = wetMemo.get(k); if (v === undefined) { v = env.ocean(x, y) || env.fresh(x, y); wetMemo.set(k, v); } return v; };
const onShore = (x, y) => !wetAny(x, y) && [[0, .55], [0, -.55], [.55, 0], [-.55, 0]].some(([a, b]) => wetAny(x + a, y + b));
const boathouses = (data.static || []).filter(s => /boathouse/.test(s.id) || /boathouse/.test(String(s.kind || '')));
const props = [];
for (const bh of boathouses) {
  const cx = bh.x + bh.w / 2, cy = bh.y + bh.h, door = bh.door ? { x: bh.door.x + .5, y: bh.door.y + .5 } : { x: cx, y: cy + .5 };
  const cands = [];
  for (let dy = -4; dy <= 7; dy += .25) for (let dx = -7; dx <= 7; dx += .25) {
    if (!onShore(cx + dx, cy + dy)) continue;   // (only the bank's lip: the snap's own search round every point took minutes)
    const sn = ctx.snap('slipway', cx + dx, cy + dy, ctx.K.slipway ? ctx.K.slipway.w : 1.4, wetAny, null); if (!sn || sn.moved) continue;
    const fr = sn.front, ux = Math.round(Math.cos(fr * Math.PI / 180)), uy = Math.round(Math.sin(fr * Math.PI / 180));
    if (cls(sn.x + ux * 1.6, sn.y + uy * 1.6) !== 'sea') continue;
    const d = Math.hypot(sn.x - door.x, sn.y - door.y); if (d < 2) continue;
    cands.push({ x: sn.x, y: sn.y, front: fr, d });
  }
  cands.sort((a, b) => a.d - b.d);
  const seen = []; for (const c of cands) { if (seen.some(s => Math.hypot(s.x - c.x, s.y - c.y) < 1.5)) continue; seen.push(c); if (seen.length >= 5) break; }
  props.push(`slipway by ${bh.id}: ` + (seen.map(c => `${c.x},${c.y} facing ${c.front} (${c.d.toFixed(1)} from its door)`).join('; ') || 'no sea shore near it'));
}
{ // seamarks: the swell band's middle on each edge of the map that has one, and the band point nearest the biggest bay's mouth
  const edges = { south: [], east: [], north: [], west: [] };
  for (let x = 0.5; x < W.cols; x += 1) { if (openEdge(x, W.rows - .6)) edges.south.push([x, W.rows - 1.4]); if (openEdge(x, .6)) edges.north.push([x, 1.4]); }
  for (let y = 0.5; y < W.rows; y += 1) { if (openEdge(W.cols - .6, y)) edges.east.push([W.cols - 1.4, y]); if (openEdge(.6, y)) edges.west.push([1.4, y]); }
  for (const [k, pts] of Object.entries(edges)) if (pts.length) props.push(`seamark, ${k} edge: ${pts.length} cells of swell band, from ${pts[0].join(',')} to ${pts[pts.length - 1].join(',')}; its middle ${pts[Math.floor(pts.length / 2)].join(',')}`);
}
console.log('', 'PROPOSALS'); for (const p of props) console.log('  ' + p);

/* ---------- --check: the placed rows of vale-sea.json ---------- */
if (CHECK) {
  const faults = [], file = 'assets/garden/vale-sea.json';
  let rows = []; try { const d = JSON.parse(readSrc(file)); rows = d.things || []; } catch (e) { faults.push(file + ': not readable (' + e.message + ')'); }
  // every other placed thing, and the folk's homes, from the other region files
  const others = [];
  try { for (const f of execFileSync('git', ['-C', root, 'ls-files', 'assets/garden'], { encoding: 'utf8' }).split(/\r?\n/).filter(f => /vale-[a-z0-9-]+\.json$/.test(f) && !/vale-sea\.json$/.test(f))) { try { const d = JSON.parse(readSrc(f)); for (const r of d.things || (Array.isArray(d) ? d : [])) if (r && r.id) others.push(r); } catch (e) { /* not json */ } } } catch (e) { /* no git */ }
  const where = (r) => { if (r.on) { const a = statById.get(r.on); if (!a) return null; const at = r.at || [0, 0]; return { x: a.x + a.w / 2 + at[0], y: a.y + a.h + at[1] }; } return Number.isFinite(r.x) ? { x: r.x, y: r.y } : null; };
  const rocks = []; if (data.presentation && data.presentation.oldwood && Array.isArray(data.presentation.oldwood.oldMan)) rocks.push([data.presentation.oldwood.oldMan[0], data.presentation.oldwood.oldMan[1] + .9, 1.6, .7, 'the Old Man']);
  if (arg('--rocks', '') && existsSync(arg('--rocks'))) for (const r of JSON.parse(readFileSync(arg('--rocks'), 'utf8'))) rocks.push([r[0], r[1], r[2], r[3], 'a painted rock']);
  const pierIds = (data.static || []).filter(s => s.walk);
  for (const r of rows) {
    const K = ctx.K[r.kind]; if (!K) { faults.push(`${r.id}: kind ${r.kind} is not in GARDEN_KINDS`); continue; }
    let p = where(r); if (!p) { faults.push(`${r.id}: its anchor ${r.on} is not in this layout`); continue; }
    if (K.ground === 'water-edge') {
      const sn = ctx.snap(r.kind, p.x, p.y, Number(r.w) || K.w, wetAny, r.front); if (!sn) { faults.push(`${r.id}: no water edge within 4 cells of ${p.x},${p.y}`); continue; }
      if (sn.moved) faults.push(`${r.id}: the game moves it ${Math.hypot(sn.x - p.x, sn.y - p.y).toFixed(1)} cells to the water's edge at ${sn.x},${sn.y} (put the row there)`);
      p = { x: sn.x, y: sn.y }; const fr = sn.front, ux = Math.round(Math.cos(fr * Math.PI / 180)), uy = Math.round(Math.sin(fr * Math.PI / 180));
      const want = K.boat === 'canoe' ? ['still', 'river'] : ['sea'];
      if (!want.includes(cls(p.x + ux * 1.6, p.y + uy * 1.6))) faults.push(`${r.id}: the water in front of it is ${cls(p.x + ux * 1.6, p.y + uy * 1.6) || 'no boat water'}, not ${want.join(' or ')}`);
      // its head (the cradle, up the bank behind the lip) and its ramp (down into the water in front): across its width, (-uy, ux)
      const at = (k, s) => ({ x: p.x + ux * k - uy * s, y: p.y + uy * k + ux * s });
      head: for (let k = -1.0; k <= -0.1; k += .3) for (const s of [-.6, 0, .6]) { const q = at(k, s), c = cell(q.x, q.y); if (c && c.route) { faults.push(`${r.id}: its head lies on the path ${c.route} at ${q.x.toFixed(1)},${q.y.toFixed(1)}`); break head; } if (ctx.plot(data, q.x, q.y, .3)) { faults.push(`${r.id}: its head lies on a garden plot`); break head; } const st = inStatic(q.x, q.y); if (st && ((st.col || 'full') === 'full' || st.walk)) { faults.push(`${r.id}: its head lies on ${st.id}`); break head; } if (wetAny(q.x, q.y)) { faults.push(`${r.id}: its head at ${q.x.toFixed(1)},${q.y.toFixed(1)} is in the water`); break head; } }
      ramp: for (let k = 0.2; k <= 2.6; k += .4) for (const s of [-.7, 0, .7]) { const q = at(k, s), pi = pierIds.find(o => q.x >= o.x - .3 && q.x < o.x + o.w + .3 && q.y >= o.y - .3 && q.y < o.y + o.h + .3); if (pi) { faults.push(`${r.id}: its ramp runs into ${pi.id}`); break ramp; } }
    } else if (K.ground === 'open-sea') {
      if (cls(p.x, p.y) !== 'sea') faults.push(`${r.id}: ${p.x},${p.y} is not sea`);
      else if (!openEdge(p.x, p.y)) faults.push(`${r.id}: ${p.x},${p.y} is sea but not the open-sea edge (within ${ctx.S.edge} cells of the map's edge, ${ctx.S.edgePx} px from every coast)`);
      for (const q of pierIds) if (Math.hypot(p.x - (q.x + q.w / 2), p.y - (q.y + q.h)) < 3) faults.push(`${r.id}: within 3 cells of the end of ${q.id}`);
    }
    for (const rk of rocks) if (Math.hypot((p.x - rk[0]) / (rk[2] + 1.5), (p.y - rk[1]) / (rk[3] + 1.2)) < 1) faults.push(`${r.id}: by ${rk[4]} at ${rk[0]},${rk[1]}`);
    for (const o of rows.concat(others)) { if (o.id === r.id) continue; const q = where(o); if (q && Math.hypot(q.x - p.x, q.y - p.y) < 2) faults.push(`${r.id}: within 2 cells of ${o.id}`); }
    for (const s of data.static || []) { if (!s.door || s.walk) continue; const d = Math.hypot(s.door.x + .5 - p.x, s.door.y + .5 - p.y); if (d < 2 && K.ground === 'water-edge') faults.push(`${r.id}: within 2 cells of ${s.id}'s door`); }
    console.log(`  ${r.id.padEnd(18)} ${r.kind.padEnd(14)} at ${p.x.toFixed(2)},${p.y.toFixed(2)}  water there / in front: ${cls(p.x, p.y) || 'land'}`);
  }
  console.log('', 'CHECK ' + file + ': ' + (faults.length ? faults.length + ' fault(s)' : 'no faults')); for (const f of faults) console.log('  ' + f);
  if (faults.length) process.exitCode = 1;
}
