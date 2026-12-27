// The city plan as the game reads it (assets/garden/city-v7.json): everything bent, in cells, with heights. Not part of the world's identity.
import * as C from './city.mjs'; import { makeLots, check, markAt, hash } from './lots.mjs';
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, cell = (x, z) => [r3(x), r3(z / C.ZS)], B = (x, z) => cell(...C.bend(x, z));
export function emitCity(villages = null) {
  const lots = makeLots(), bad = check(lots), H = C.cityH;
  const line3 = (L, h) => C.bent(L).map(([x, z]) => [...cell(x, z), r2(h ?? H(...C.unbend(x, z)))]);
  const side = (L, kind) => { const S = C.bent(L); return S.map(([x, z]) => { const [u, v] = C.unbend(x, z); let h = -9; for (const [a, b] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (!C.CHANNELS.some(c => inP(c.poly, u + a, v + b)) && (kind !== 'quay' || C.PLACES.some(p => p.id.includes('quay') && inP(p.poly, u + a, v + b)))) h = Math.max(h, H(u + a, v + b)); return [...cell(x, z), r2(h < -5 ? 1.3 : h)]; }); };
  const inP = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const wallH = (x, z) => { let s = 0, n = 0; for (let a = -4; a <= 4; a += 2) for (const [u, v] of [[x + a, z], [x, z + a]]) { s += H(Math.max(84.5, Math.min(175.5, u)), Math.max(98.5, Math.min(162, v))); n++; } return s / n; };
  const wall = C.bent(C.WALL.line).map(([x, z]) => [...cell(x, z), r2(wallH(...C.unbend(x, z)))]);
  const lot = l => ({ id: l.id, block: l.block, poly: l.poly.map(p => cell(...p)), fronts: l.fronts, ...(l.backs.length ? { backs: l.backs } : {}), h: l.h, floors: l.floors, style: l.style, tone: l.tone, use: l.use, ...(l.name ? { name: l.name } : {}), ...(l.own ? { own: l.own } : {}), door: l.door, homes: l.homes, roof: l.roof, ...(Object.keys(l.opts).length ? { opts: l.opts } : {}) });
  const at = (x, z) => { const [u, v] = C.bend(x, z); return cell(u, v); };
  const out = { v: 7, zs: C.ZS, city: C.bent(C.CITY, true).map(p => cell(...p)),
    streets: C.STREETS.map(s => ({ id: s.id, name: s.name, kind: s.kind, w: s.w, pave: s.pave, line: line3(s.line) })),
    places: C.PLACES.map(p => ({ id: p.id, name: p.name, floor: p.floor, border: p.border, poly: C.bent(p.poly, true).map(q => cell(...q)), h: r2(H(...p.poly.reduce((a, q) => [a[0] + q[0] / p.poly.length, a[1] + q[1] / p.poly.length], [0, 0]))) })),
    channels: C.CHANNELS.map(c => ({ id: c.id, of: c.of, level: c.level, deep: c.deep, poly: C.bent(c.poly, true).map(q => cell(...q)) })),
    lots: lots.map(lot),
    marks: C.MARKS.map(m => { const [x, z, t] = markAt(m); return { id: m[1], kind: 'mark-' + m[0], name: m[5], at: cell(x, z), turn: r2((t % 360 + 360) % 360), foot: m[6], h: r2(H(...C.unbend(x, z))) }; }),
    walls: [{ id: 'city-wall', kind: 'city-wall', h: C.WALL.h, line: wall, gates: [...C.WALL.gates, C.WALL.water].map(g => ({ id: g.id, at: at(...g.at), w: g.w, dir: g.dir || 'n', turn: r2(({ n: 180, w: 90, e: 270, s: 0 })[g.dir || 'n'] + C.swing(...g.at)), h: r2(wallH(...g.at)) })), towers: C.WALL.towers.map(t => at(...t)), stairs: C.WALL.stairs.map(([x, z, d]) => ({ at: at(x, z), dir: d })) },
      ...C.EDGES.map(([kind, L], i) => ({ id: kind + '-' + (i + 1), kind, line: side(L, kind) }))],
    stairs: C.STAIRS.map(s => ({ id: s.id, from: [...at(...s.from), r2(s.id.startsWith('water') ? -.1 : H(...s.from))], to: [...at(...s.to), r2(H(...s.to))], w: s.w })),
    trees: C.TREES.map(([k, x, z]) => [k, ...at(x, z), r2(.85 + hash(k + x + z) * .35)]), spots: C.SPOTS.map(([id, kind, x, z, t, r]) => ({ id, kind, at: at(x, z), turn: r2((t + C.swing(x, z) + 360) % 360), r })) };
  if (villages) { out.lots.push(...villages.lots.map(lot)); out.streets.push(...villages.streets); out.villages = villages.list; }
  return { city: out, bad, lots };
}
