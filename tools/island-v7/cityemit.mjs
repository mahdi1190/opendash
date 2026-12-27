// The plans of all towns as the game reads them (assets/garden/city-v7.json): everything bent, in cells, with heights. Not part of the world's identity.
import { TOWNS } from './towns/index.mjs'; import { COUNTRY } from './country/index.mjs'; import { ZS } from './city.mjs'; import { makeLots, check, markAt, hash } from './lots.mjs';
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, cell = (x, z) => [r3(x), r3(z / ZS)];
const inP = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
function emitTown(C) {
  const lots = makeLots(C), bad = check(lots, C).map(b => C.id + ': ' + b), H = C.height, pre = C.first ? '' : C.id + '-', id = s => C.first || s.startsWith(pre) ? s : pre + s, t = C.first ? {} : { town: C.id }, mid = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
  const line3 = (L, h) => C.bent(L).map(([x, z]) => [...cell(x, z), r2(h ?? H(...C.unbend(x, z)))]), at = (x, z) => cell(...C.bend(x, z));
  const side = (L, kind) => C.bent(L).map(([x, z]) => { const [u, v] = C.unbend(x, z); let h = -9; for (const [a, b] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4], ...(kind === 'terrace' && L.slice(1, -1).some(q => Math.hypot(q[0] - u, q[1] - v) < .3) ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [])]) if (!C.CHANNELS.some(c => inP(c.poly, u + a, v + b)) && (kind !== 'quay' || C.PLACES.some(p => p.id.includes('quay') && inP(p.poly, u + a, v + b)))) h = Math.max(h, H(u + a, v + b)); return [...cell(x, z), r2(h < -5 ? 1.3 : h)]; });
  const wallH = (x, z) => { let s = 0, n = 0; for (let a = -4; a <= 4; a += 2) for (const [u, v] of [[x + a, z], [x, z + a]]) { s += H(Math.max(84.5, Math.min(175.5, u)), Math.max(98.5, Math.min(162, v))); n++; } return s / n; };
  const mark = m => { const [x, z, a] = markAt(m, C); return { id: id(m[1]), kind: 'mark-' + m[0], name: m[5], at: cell(x, z), turn: r2((a % 360 + 360) % 360), foot: m[6], h: r2(H(...C.unbend(x, z))), ...(m[7] || {}), ...t }; };
  const walls = C.EDGES.map(([kind, L, o], i) => ({ id: pre + kind + '-' + (i + 1), kind, line: side(L, kind), ...(o || {}), ...t }));
  if (C.WALL) walls.unshift({ id: 'city-wall', kind: 'city-wall', h: C.WALL.h, line: C.bent(C.WALL.line).map(([x, z]) => [...cell(x, z), r2(wallH(...C.unbend(x, z)))]), gates: [...C.WALL.gates, C.WALL.water].map(g => ({ id: g.id, at: at(...g.at), w: g.w, dir: g.dir || 'n', turn: r2(({ n: 180, w: 90, e: 270, s: 0 })[g.dir || 'n'] + C.swing(...g.at)), h: r2(wallH(...g.at)) })), towers: C.WALL.towers.map(q => at(...q)), stairs: C.WALL.stairs.map(([x, z, d]) => ({ at: at(x, z), dir: d })) });
  return { bad, lots, out: {
    towns: [{ id: C.id, name: C.name, zone: C.zone, at: at(...C.at), poly: C.bent(C.poly, true).map(p => cell(...p)) }],
    streets: C.STREETS.map(s => ({ id: id(s.id), name: s.name, kind: s.kind, w: s.w, pave: s.pave, ...(s.floor ? { floor: s.floor } : {}), ...(s.tram ? { tram: 1 } : {}), line: line3(s.line), ...t })),
    places: C.PLACES.map(p => ({ id: id(p.id), name: p.name, floor: p.floor, border: p.border, ...(p.floor === 'boards' && C.ground ? { legs: 1 } : {}), poly: C.bent(p.poly, true).map(q => cell(...q)), h: r2(H(...mid(p.poly))), ...t })),
    channels: C.CHANNELS.map(c => ({ id: id(c.id), of: c.of, level: c.level, deep: c.deep, poly: C.bent(c.poly, true).map(q => cell(...q)), ...t })),
    lots: lots.map(l => ({ id: id(l.id), block: id(l.block), poly: l.poly.map(p => cell(...p)), fronts: l.fronts, ...(l.backs.length ? { backs: l.backs } : {}), h: l.h, floors: l.floors, style: l.style, tone: l.tone, use: l.use, ...(l.name ? { name: l.name } : {}), ...(l.own ? { own: l.own } : {}), door: l.door, homes: l.homes, roof: l.roof, ...(Object.keys(l.opts).length ? { opts: l.opts } : {}), ...t })),
    marks: [...C.MARKS, ...(C.BRIDGES || [])].filter(m => !/^(great-oak|maypole)$/.test(m[0])).map(mark), walls,
    stairs: C.STAIRS.map(s => ({ id: id(s.id), from: [...at(...s.from), r2(s.id.startsWith('water') ? -.1 : H(...s.from))], to: [...at(...s.to), r2(H(...s.to))], w: s.w, ...t })),
    trees: C.TREES.map(([k, x, z]) => [k, ...at(x, z), r2(.85 + hash(k + x + z) * .35)]), spots: C.SPOTS.map(([i, kind, x, z, a, r, play]) => ({ id: id(i), kind, at: at(x, z), turn: r2(((a || 0) + C.swing(x, z) + 360) % 360), r, ...(play ? { play } : {}), ...t })) } };
}
export function emitCity(D = null) {
  const all = TOWNS.map(emitTown), out = { v: 7, zs: ZS, city: TOWNS[0].bent(TOWNS[0].CITY, true).map(p => cell(...p)) };
  for (const k of Object.keys(all[0].out)) out[k] = all.flatMap(a => a.out[k]);
  const hAt = (x, z) => D ? r2(D.G.at(D.H, x, z / ZS)) : 0; out.plants = [];
  for (const c of COUNTRY) { out.plants.push(...c.PLANTS.map((p, i) => ({ id: c.id + '-' + (i + 1), ...p, ...(p.line ? { line: p.line.map(q => cell(...q)) } : { poly: p.poly.map(q => cell(...q)) }) }))); out.places.push(...c.PLACES.map(p => ({ id: p.id, name: p.name, floor: p.floor, border: p.border, country: 1, ...(p.bare ? { bare: 1 } : {}), poly: p.poly.map(q => cell(...q)), h: hAt(...p.poly.reduce((a, q) => [a[0] + q[0] / p.poly.length, a[1] + q[1] / p.poly.length], [0, 0])) }))); out.marks.push(...c.MARKS.map(m => ({ id: m[1], kind: 'mark-' + m[0], name: m[5], at: cell(m[2], m[3]), turn: m[4], foot: m[6], h: hAt(m[2], m[3]), ...(m[7] || {}) }))); out.spots.push(...c.SPOTS.map(([id, kind, x, z, a, r, play]) => ({ id, kind, at: cell(x, z), turn: a || 0, r, ...(play ? { play } : {}) }))); }
  const seen = new Set(), bad = all.flatMap(a => a.bad); for (const l of out.lots) { if (seen.has(l.id)) bad.push('two lots are called ' + l.id); seen.add(l.id); }
  return { city: out, bad, lots: all.flatMap(a => a.lots) };
}
