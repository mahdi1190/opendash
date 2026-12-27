#!/usr/bin/env node
// What is laid beside the map of layout 7 and is no part of its identity:   node tools/make-map7-extras.mjs     (run it after tools/make-island-v7.mjs)
//   assets/garden/floors-v7.json   the high floors as they are built (the gallery round the lamp, the porch of the treehouse): layout 6's, carried over
//                                  with the thing they belong to, wherever it stands and however it is turned now
//   assets/garden/vale-laid7.json  the playthings, stalls and moorings laid on layout 6 (rows `map: 6` in vale-*.json), each at the nearest fit place on layout 7
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = join(dirname(dirname(fileURLToPath(import.meta.url))), 'assets/garden'), read = f => JSON.parse(readFileSync(join(dir, f), 'utf8')), A = read('island-v6.json'), B = read('island-v7.json'), F = read('floors-v6.json'), r2 = v => +v.toFixed(2), ZS = .8;
const unpack = (s, n) => { const b = Buffer.from(s, 'base64'), a = new Uint8Array(n); let o = 0; for (let i = 0; i < b.length;) { const v = b[i++]; let c = b[i++]; if (c === 255) { c = b[i] | b[i + 1] << 8; i += 2; } else c++; a.fill(v, o, o + c); o += c; } return a; };
const N = B.world.cols, cell = Object.fromEntries(['terrain', 'route', 'routeHi', 'hold', 'static', 'staticHi', 'zone'].map(k => [k, unpack(B.cells[k], N * N)])), SN = B.walk.n, walk = unpack(B.walk.sdf, SN * SN), sdf = (x, y) => { const i = Math.floor(x * 2), j = Math.floor(y * 2); return i < 0 || j < 0 || i >= SN || j >= SN ? -9 : (walk[j * SN + i] - 128) / B.walk.k; };
/* ---- floors ---- */
const own = (D, id) => D.static.find(s => s.id === id), high = D => new Map(D.layers.flatMap(l => l.patches).map(p => [p.id, p])), a6 = high(A), b7 = high(B), out = { v: 1, why: 'Made by tools/make-map7-extras.mjs from floors-v6.json: high floors as they are built, carried to where their buildings stand on layout 7.', floors: {}, links: {}, things: {} };
for (const id of b7.keys()) {
  const P = F.floors[id], on = b7.get(id).parts[0].on; if (!P) continue; if (P === 'map' || typeof P === 'string') { out.floors[id] = P; continue; } const s = own(A, on), t = own(B, on), h = q => q.parts[0].h; if (!s || !t || !a6.get(id)) continue;
  const w = -((t.turn || 0) - (s.turn || 0)) * Math.PI / 180, c = Math.cos(w), n = Math.sin(w), up = h(b7.get(id)) - h(a6.get(id)), to = (x, y) => { const dx = x - s.cx, dz = (y - s.cy) * ZS; return [r2(t.cx + dx * c + dz * n), r2(t.cy + (-dx * n + dz * c) / ZS)]; };
  out.floors[id] = { ...P, parts: P.parts.map(p => ({ ...p, ...(p.line ? { line: p.line.map(q => [...to(q[0], q[1]), r2(q[2] + up)]) } : {}), ...(p.ring ? { ring: [...to(p.ring[0], p.ring[1]), ...p.ring.slice(2)] } : {}), ...(p.at ? { at: to(...p.at) } : {}), ...(p.box ? { box: [...to(p.box[0], p.box[1]), p.box[2], p.box[3], (p.box[4] || 0) + (t.turn || 0) - (s.turn || 0)] } : {}), ...(p.h != null ? { h: r2(p.h + up) } : {}) })) };
  const l = F.links[id]; if (l && l.b) out.links[id] = { ...l, b: to(...l.b) };
}
for (const l of B.links) if (F.links[l.id] && !out.links[l.id]) { const { a, b, ...o } = F.links[l.id]; void a; void b; if (Object.keys(o).length) out.links[l.id] = o; }
writeFileSync(join(dir, 'floors-v7.json'), JSON.stringify(out, null, 1) + '\n');
/* ---- rows ---- */
const rows = readdirSync(dir).filter(f => /^vale-.*\.json$/.test(f) && f !== 'vale-laid7.json').sort().flatMap(f => { const d = read(f); return (Array.isArray(d) ? d : d.things || []).filter(r => r.map === 6); });
const M = B.moves.find(m => m.from[0] === 6), near = M.sections.slice().map(([id, dx, dy]) => { const c = A.sectionCells[id]; return { x: c.reduce((q, p) => q + p[0], 0) / c.length, y: c.reduce((q, p) => q + p[1], 0) / c.length, dx, dy }; });
const taken = [], plots = new Set(Object.values(B.sectionCells).flat().map(c => c[1] * N + c[0])), T = B.things, bodies = T.rows.filter(r => !r[4] && T.kind[T.kinds[r[0]]].body !== 'none').map(r => ({ x: r[1], y: r[2], r: Math.min(3, Math.hypot(...T.kind[T.kinds[r[0]]].foot) / 2) }));
const wet = r => /seamark|canoe/.test(r.kind), shore = r => /slipway/.test(r.kind), at = (k, x, y) => cell[k][Math.floor(y) * N + Math.floor(x)];
const fit = (r, x, y) => { if (x < 2 || y < 2 || x > N - 2 || y > N - 2) return false; const f = r.foot || [-.6, .6, -.5, .5], R = Math.max(-f[0], f[1], -f[2], f[3]) + .35, t = at('terrain', x, y); if (taken.some(q => Math.hypot(q.x - x, (q.y - y) * ZS) < q.r + R + .4)) return false;
  if (/seamark/.test(r.kind)) return !t; if (/canoe/.test(r.kind)) return t === 2 && [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([a, b]) => sdf(x + a, y + b) > .5); if (shore(r)) return t === 3 && sdf(x, y) > .8 && [2, 3, 4].some(d => !at('terrain', x, y + d));
  if (t !== 1 && t !== 3 || sdf(x, y) < R || at('route', x, y) || at('routeHi', x, y) || at('hold', x, y) || at('static', x, y) || at('staticHi', x, y) || plots.has(Math.floor(y) * N + Math.floor(x))) return false; return !bodies.some(b => Math.hypot(b.x - x, (b.y - y) * ZS) < b.r + R); };
const laid = [], lost = []; let far = 0;
for (const r of rows) {
  const s = near.map(q => ({ q, d: Math.hypot(q.x - r.x, q.y - r.y) })).sort((a, b) => a.d - b.d).slice(0, 3), k = s.reduce((a, b) => a + 1 / (b.d + 1), 0), gx = r.x + s.reduce((a, b) => a + b.q.dx / (b.d + 1), 0) / k, gy = r.y + s.reduce((a, b) => a + b.q.dy / (b.d + 1), 0) / k; let best = null;   // (it goes the way the gardens near it went)
  for (let d = 0; d <= 60 && !best; d += .5) { const n = Math.max(1, Math.round(d * 6.3)); for (let i = 0; i < n && !best; i++) { const a = i / n * 6.2832 + d, x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d; if (fit(r, x, y)) best = [x, y, d]; } }
  if (!best) { lost.push(r.id); continue; } far = Math.max(far, best[2]); const f = r.foot || [-.6, .6, -.5, .5]; taken.push({ x: best[0], y: best[1], r: Math.max(-f[0], f[1], -f[2], f[3]) }); laid.push({ ...r, map: 7, id: r.id.replace(/6-/, '7-'), x: r2(best[0]), y: r2(best[1]) });
}
writeFileSync(join(dir, 'vale-laid7.json'), JSON.stringify({ about: 'Made by tools/make-map7-extras.mjs: what was laid beside layout 6 (rows map: 6), at a fit place on layout 7. Rows of your own for layout 7 go in another vale-*.json with map: 7.', things: laid }, null, 1) + '\n');
console.log(`floors ${Object.keys(out.floors)}; ${laid.length} of ${rows.length} rows laid, furthest ${far} cells off${lost.length ? ', NO PLACE for ' + lost : ''}`); void wet;
