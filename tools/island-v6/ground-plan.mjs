// What today's vale is laid with: a surface, a pavement and a kerb for every way, place and doorstep of plan.mjs, as tools/island-v6/ground.mjs wants them. (A new plan says these itself, on each way and place.)
import { halfOf, bakeGround, flights, shapeGround, packGround, ZS } from './ground.mjs';
const FARM = new Set(['mill-lane', 'low-farm-yard', 'barn-lane', 'estuary-lane', 'field-track']), RUSTIC = new Set(['woods-lane', 'arch-forecourt', 'ruins-lane', 'ruin-court', 'orchard-pass', 'stair-lane', 'pass-summit', 'west-lane']);
const PLACE = { 'cider-yard': ['brick', .3], 'mill-yard-square': ['brick', .3], 'market-place': ['flags', .45], 'lower-square': ['setts', .5], 'the-quay': ['setts', .5], 'terrace-square': ['flags', .4], 'ruin-court-floor': ['flags', .3], 'chapel-yard': ['flags', .3], 'wick-stead': ['cobble', .2], 'lighthouse-yard': ['cobble', .2] }, WAS = { stone: 'setts', earth: 'earth', rock: 'rock', lawn: 'lawn', grass: 'grass', turf: 'turf', shingle: 'shingle' };
/** The ways, places, feet and trodden spots of the vale as bakeGround reads them. */
export function groundPlan(M) {
  const { D, S } = M, { G } = D, ways = D.ways.map(w => {
    const laid = !w.s && w.tier !== 'trail' || w.s === 'laid stone', surface = w.s && !laid ? { stony: 'rock' }[w.s] || w.s : w.tier === 'trail' && !FARM.has(w.id) ? 'earth' : FARM.has(w.id) ? 'gravel' : RUSTIC.has(w.id) ? 'cobble' : 'setts', main = w.tier === 'main' && !RUSTIC.has(w.id);
    return { id: w.id, line: w.line, half: halfOf(w.line, w.w), surface, pave: main ? .48 : .08, kerb: main ? 'raised' : surface === 'setts' ? 'flat' : false, rank: main ? 30 : surface === 'setts' ? 20 : 10, tread: main ? 1 : w.tier === 'lane' ? .85 : .62 }; });
  for (const s of S.spurs) ways.push({ id: 'spur', line: s.line, half: halfOf(s.line, s.w).map(h => h * .86), surface: 'flags', foot: 1, kerb: false, rank: 5, tread: .7, cap: 'flat' });
  const areas = D.plazas.map(p => { const q = PLACE[p.id], surface = q ? q[0] : WAS[p.surface] || 'earth'; return { id: p.id, x: p.x, y: p.y, rx: p.rx, ry: p.ry, surface, border: q ? q[1] : .1, kerb: q ? 'flat' : false, rank: 40, tread: q ? .8 : .7, ...(surface === 'lawn' ? { minus: 1, rx: p.rx * .97, ry: p.ry * .97, border: .1 } : {}) }; });
  const feet = [], spots = []; for (const r of S.rows) { if (r.layer || !r.box) continue; if (r.k.cat === 'building') feet.push({ x: r.box.x, z: r.box.z, hx: r.box.hx, hz: r.box.hz, c: r.box.c, s: r.box.s }); else if (/bench|stall|board|well|signpost|pump|seat/.test(r.kind) && r.k.cat !== 'tree') spots.push({ x: r.x, y: r.y, r: .5 + Math.hypot(r.box.hx, r.box.hz), a: .55 }); }
  for (const s of S.spurs) { const p = s.line[0]; spots.push({ x: p[0], y: p[1], r: 1, a: .8 }); }
  const near = new Uint8Array(G.n * G.n); for (const c of D.crossings) G.line(c.line, c.w / 2 + 1.2, k => { near[k] = 1; });
  return { ways, areas, feet, spots, lines: [], skip: k => near[k], water: k => Math.min(D.fd[k], D.sea[k]) };
}
/** Everything of the ground that goes into the .bin: { H: the heights to store, parts, sizes, flights }. */
export function groundOf(M) {
  const { D } = M, { G } = D, plan = groundPlan(M), B = bakeGround(G, plan), H = Float32Array.from(D.H), at = (x, y) => G.at(D.H, x, y), F = [];
  D.ways.forEach((w, i) => { if (w.steps) for (const f of flights(w, at, { skip: (x, y) => plan.skip(G.idx(x, y)) })) { const h = plan.ways[i].half; F.push({ ...f, half: Math.min(...h) - .04, laid: plan.ways[i].surface !== 'earth' ? 1 : 0 }); } });
  shapeGround(G, H, B, F, k => plan.skip(k) || D.deck[k]); const P = packGround(G, B, at), r = v => +v.toFixed(2);
  return { H, B, plan, ...P, planks: plan.ways.filter(w => w.surface === 'boards').map(w => ({ w: r(Math.max(...w.half) * 2), pts: w.line.map(p => p.map(r)) })), flights: F.map(f => ({ w: r(f.half * 2), n: f.n, laid: f.laid, pts: f.pts.map(p => p.map(r)) })) };
}
export { ZS };
