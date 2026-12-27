// What the whole country is laid with: every road, lane and trail of plan.mjs, every paved spot and doorstep, and the streets, squares, quays and stairs of all towns, as ground.mjs wants them.
import { halfOf, bakeGround, flights, shapeGround, packGround, ZS } from './ground.mjs'; import { groundFromCity } from './ground-city.mjs';
const SAME = new Set(['setts', 'flags', 'brick', 'cobble', 'boards', 'earth', 'gravel', 'peat', 'sand', 'shingle', 'rock', 'turf', 'grass', 'lawn']), WORD = { 'laid stone': 'setts', stone: 'setts', stony: 'rock' };
const say = (s, d) => WORD[s] || (SAME.has(s) ? s : d);
/** A high road is laid with setts between flat edging stones, a lane is rolled gravel, a trail is trodden earth, unless the plan says otherwise. */
export function groundPlan(M, C) {
  const { D, S } = M, { G } = D, ways = [];
  for (const w of D.ways) { if (w.city) continue; const surface = say(w.s, w.tier === 'main' ? 'setts' : w.tier === 'lane' ? 'gravel' : 'earth'), laid = /setts|flags|brick|cobble/.test(surface); ways.push({ id: w.id, of: w, line: w.line, half: halfOf(w.line, w.w), surface, pave: .08, kerb: laid ? 'flat' : false, rank: w.tier === 'main' ? 18 : 10, tread: w.tier === 'main' ? .9 : w.tier === 'lane' ? .8 : .6 }); }
  for (const s of S.spurs) ways.push({ id: 'spur', line: s.line, half: halfOf(s.line, s.w).map(h => h * .86), surface: 'flags', foot: 1, kerb: false, rank: 5, tread: .7, cap: 'flat' });
  const areas = D.plazas.map(p => { const surface = say(p.surface, 'earth'), laid = /setts|flags|brick|cobble/.test(surface); return { id: p.id, x: p.x, y: p.y, rx: p.rx, ry: p.ry, surface, border: laid ? .35 : .1, kerb: laid ? 'flat' : false, rank: 17, tread: laid ? .8 : .7, ...(surface === 'lawn' ? { minus: 1, rx: p.rx * .97, ry: p.ry * .97 } : {}) }; });
  const feet = [], spots = []; for (const r of S.rows) { if (r.layer || !r.box) continue; const k = G.idx(r.x, r.y); if (D.inCity[k]) continue; if (r.k.cat === 'building') feet.push({ x: r.box.x, z: r.box.z, hx: r.box.hx, hz: r.box.hz, c: r.box.c, s: r.box.s }); else if (/bench|stall|board|well|signpost|pump|seat/.test(r.kind) && r.k.cat !== 'tree') spots.push({ x: r.x, y: r.y, r: .5 + Math.hypot(r.box.hx, r.box.hz), a: .55 }); }
  for (const s of S.spurs) spots.push({ x: s.line[0][0], y: s.line[0][1], r: 1, a: .8 });
  const T = groundFromCity(C), near = new Uint8Array(G.n * G.n); for (const c of D.crossings) G.line(c.line, c.w / 2 + 1.2, k => { near[k] = 1; });
  return { ways: [...ways, ...T.ways], areas: [...areas, ...T.areas], feet, spots: [...spots, ...T.spots], lines: [], flights: T.flights, skip: k => near[k], water: k => Math.min(D.fd[k], D.sea[k]) };
}
/** Setts in fans belong on level ground: a street that climbs is laid in straight courses (10-land.js tells the two by the number of the bond). */
function straightUphill(plan, at) { const rows = []; for (let b = 1; b < 254; b++) if ((b + 1) * .6180340 % 1 < .42) rows.push(b); let q = 0; for (const w of plan.ways) { if (w.surface !== 'setts') continue; const L = w.line, P = []; let len = 0; for (let i = 0; i < L.length; i++) { if (i) len += Math.hypot(L[i][0] - L[i - 1][0], (L[i][1] - L[i - 1][1]) * ZS); P.push([len, at(L[i][0], L[i][1])]); } let g = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = P[j][0] - P[i][0]; if (d >= 1.5 || i === 0 && j === P.length - 1 && d > .5) { g = Math.max(g, Math.abs(P[j][1] - P[i][1]) / d); break; } } if (g > .05) w.bond = rows[q++ * 7 % rows.length]; } }
/** Everything of the ground that goes into the .bin: { H: the heights to store, parts, sizes, flights, planks }. The map's JSON must not depend on it. */
export function groundOf(M, C) {
  const { D } = M, { G } = D, plan = groundPlan(M, C), at = (x, y) => G.at(D.H, x, y); straightUphill(plan, at); const B = bakeGround(G, plan), H = Float32Array.from(D.H), F = [...plan.flights];
  for (const w of plan.ways) if (w.of && w.of.steps && w.of.s !== 'turf') for (const f of flights(w.of, at, { skip: (x, y) => plan.skip(G.idx(x, y)) || D.inCity[G.idx(x, y)] })) F.push({ ...f, half: Math.min(...w.half) - .04, laid: w.surface !== 'earth' ? 1 : 0 });
  shapeGround(G, H, B, F, k => plan.skip(k) || D.deck[k]); const P = packGround(G, B, at), r = v => +v.toFixed(2);
  return { H, B, plan, ...P, planks: plan.ways.filter(w => w.surface === 'boards' && !(w.of && /laid/.test(w.of.s || ''))).map(w => ({ w: r(Math.max(...w.half) * 2), pts: w.line.map(p => p.slice(0, 2).map(r)) })), flights: F.map(f => ({ w: r(f.half * 2), n: f.n, laid: f.laid, pts: f.pts.map(p => p.map(r)) })) };
}
export { ZS };
