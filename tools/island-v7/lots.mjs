// Cuts the rows of the city plan (city.mjs) into house lots that share their side walls exactly, and checks the plan: nothing may overlap, every door must open on to a street.
import * as CITY from './city.mjs';
export const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r3 = p => p.map(v => Math.round(v * 1000) / 1000), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const centre = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** Do two convex polygons overlap by more than `eps`? (separating axes) */
export const overlap = (p, q, eps = .02) => { let best = 1e9; for (const [a] of [[p], [q]]) for (let i = 0; i < a.length; i++) { const u = a[i], v = a[(i + 1) % a.length], n = [v[1] - u[1], u[0] - v[0]], l = Math.hypot(...n); if (l < 1e-6) continue; const pr = P => P.map(k => (k[0] * n[0] + k[1] * n[1]) / l), A = pr(p), B = pr(q), d = Math.min(Math.max(...A) - Math.min(...B), Math.max(...B) - Math.min(...A)); if (d <= eps) return 0; best = Math.min(best, d); } return best; };
const TONES = { 'warehouse': [5, 9, 7, 4], 'brick-tall': [5, 7, 9, 2, 11, 6], 'stone-grand': [1, 6, 10, 0], 'timber': [1, 6, 0, 2, 3, 11] }, ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
/** The lots of a town (an object like city.mjs: ROWS, bend, unbend, height). */
export function makeLots(C = CITY) {
  const rows = C.ROWS, high = C.height, B = C.bend;
  const out = [];
  for (const r of rows) {
    const q = r.q || r.poly, bow = (i, j, t) => { const a = q[i], b = q[j]; return B(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); }, sum = r.list.reduce((a, l) => a + l[0], 0); let at = 0, was = -1;
    r.list.forEach(([w, style, floors, use, name, o = {}], i) => {
      const a = at / sum, b = (at += w) / sum, poly = [bow(0, 1, a), bow(0, 1, b), bow(3, 2, b), bow(3, 2, a)].map(r3), id = r.id + '-' + String(i + 1).padStart(2, '0');
      const first = !i, last = i === r.list.length - 1, fronts = [0], backs = [];
      if (r.corner) fronts.push(1); if (last && r.open?.includes('r')) fronts.push(1); if (r.back === 'canal' || r.back === 'front') fronts.push(2); else if (r.back === 'yard') backs.push(2); if (first && r.open?.includes('l')) fronts.push(3);
      const pick = TONES[style] || ALL; let k = Math.floor(hash(id + 'tone') * pick.length), tone = pick[k]; if (tone === was) tone = pick[(k + 1) % pick.length]; was = tone;
      const W = len(poly[0], poly[1]), u = o.passage ? .28 : W < 4.1 ? (hash(id + 'door') < .5 ? .3 : .7) : use === 'home' ? (hash(id + 'door') < .5 ? .27 : .73) : .5, dp = lerp(poly[0], poly[1], u), dx = poly[1][0] - poly[0][0], dz = poly[1][1] - poly[0][1], l = Math.hypot(dx, dz), out1 = [dz / l, -dx / l];
      const c = centre(poly), s = (dp[0] + out1[0] - c[0]) ** 2 + (dp[1] + out1[1] - c[1]) ** 2 > (dp[0] - out1[0] - c[0]) ** 2 + (dp[1] - out1[1] - c[1]) ** 2 ? 1 : -1, step = [dp[0] + out1[0] * s * .9, dp[1] + out1[1] * s * .9];
      const { id: own, homes, ...opts } = { ...(C.LOOK ? { look: C.LOOK } : {}), ...o };
      out.push({ id, block: r.id, poly, fronts, backs, h: Math.round(high(...C.unbend(...step)) * 100) / 100, floors, style, tone, use, name: name || '', door: { e: 0, u }, homes: homes ?? (use === 'home' ? 1 : use === 'flats' ? 2 : 1), roof: { 'step-gable': 'gable-front', 'bell-gable': 'gable-front', timber: 'gable-front', narrow: 'gable-front', warehouse: 'gable-front', 'corner-turret': 'turret' }[style] || 'along', own: own || '', opts, doorAt: r3(dp), step: r3(step), wide: W, deep: len(lerp(poly[0], poly[1], .5), lerp(poly[3], poly[2], .5)) });
    });
  }
  /* no house stands into a tower, a gate or a landmark: its back (or the free end of its row) draws in until there is a hand's breadth between them */
  const T = C.WALL ? C.WALL.towers.map(p => { const [x, z] = B(...p); return [...Array(12)].map((_, i) => [x + Math.cos(i * Math.PI / 6) * 2.65, z + Math.sin(i * Math.PI / 6) * 2.65]); }).concat(C.WALL.gates.map(g => boxPoly(...B(...g.at), C.swing(...g.at) + (/^[ew]$/.test(g.dir || 'n') ? 90 : 0), 10.9, 5.3))) : [], near = [...T, ...[...(C.MARKS || []), ...(C.BRIDGES || [])].filter(m => m[6]).map(m => boxPoly(...markAt(m, C), m[6][0] + .9, m[6][1] + .9))];
  for (const l of out) for (const b of near) { if (!overlap(l.poly, b)) continue; const row = out.filter(q => q.block === l.block), ends = [2, ...(l === row[row.length - 1] ? [1] : []), ...(l === row[0] ? [3] : [])]; let best = null; for (const e of ends) for (let d = .1; d <= (best ? best.d - .05 : 1.25); d += .1) { const p = l.poly.map(q => [...q]), i = e, j = (e + 1) % 4, i0 = (i + 3) % 4, j0 = (j + 1) % 4; p[i] = lerp(l.poly[i], l.poly[i0], d / len(l.poly[i], l.poly[i0])); p[j] = lerp(l.poly[j], l.poly[j0], d / len(l.poly[j], l.poly[j0])); if (!overlap(p, b)) { best = { d, p }; break; } } if (best) { l.poly = best.p.map(r3); l.wide = len(l.poly[0], l.poly[1]); l.deep = len(lerp(l.poly[0], l.poly[1], .5), lerp(l.poly[3], l.poly[2], .5)); } }
  return out;
}
export const boxPoly = (x, z, t, w, d) => { const a = -t * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); };
export const markAt = (m, C = CITY) => [...C.bend(m[2], m[3]), m[4] + C.swing(m[2], m[3])];
export function check(lots, C = CITY, marks = C.MARKS || [], streets = (C.STREETS || []).map(s => ({ ...s, line: C.bent(s.line) })), channels = (C.CHANNELS || []).map(c => ({ ...c, poly: C.bent(c.poly, true) }))) {
  const bad = [], solids = [...lots.map(l => [l.id, l.poly]), ...marks.filter(m => m[6]).map(m => [m[1], boxPoly(...markAt(m, C), ...m[6])])];
  for (let i = 0; i < solids.length; i++) for (let j = 0; j < i; j++) { const d = overlap(solids[i][1], solids[j][1]); if (d > .02) bad.push(`overlap ${solids[j][0]} / ${solids[i][0]} by ${d.toFixed(2)}`); }
  for (const [id, p] of solids) for (const c of channels) { const wet = []; for (let t = 0; t <= 1; t += .1) for (let s = 0; s <= 1; s += .1) { const q = lerp(lerp(p[0], p[1], t), lerp(p[3], p[2], t), s); if (inside(c.poly, ...q) && s > .001 && s < .97) wet.push(q); } if (wet.length > 1) bad.push(`${id} stands in ${c.id} (${wet.length})`); }
  for (const l of lots) { for (const [id, p] of solids) if (id !== l.id && inside(p, ...l.step)) bad.push(`door of ${l.id} opens into ${id}`); if (channels.some(c => inside(c.poly, ...l.step))) bad.push(`door of ${l.id} opens into water`); if (l.wide < 2.9) bad.push(`${l.id} is only ${l.wide.toFixed(1)} wide`); }
  for (const s of streets) for (let i = 1; i < s.line.length; i++) { const a = s.line[i - 1], b = s.line[i], n = Math.ceil(len(a, b) / .5), nx = (b[1] - a[1]) / len(a, b), nz = -(b[0] - a[0]) / len(a, b); let hit = {}; for (let k = 0; k <= n; k++) { const q = lerp(a, b, k / n); for (const e of [-.46, 0, .46]) { const p = [q[0] + nx * s.w * e, q[1] + nz * s.w * e]; for (const [id, o] of solids) if (inside(o, ...p)) hit[id] = (hit[id] || 0) + 1; } } for (const id in hit) if (hit[id] > 2) bad.push(`${id} stands in ${s.id} (${hit[id]})`); }
  return bad;
}
