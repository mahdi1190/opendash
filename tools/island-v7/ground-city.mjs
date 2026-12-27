// The city plan (city-v7.json: streets, places, channels, lots, stairs) as input for ground.mjs. Merge what this gives with the country's own ways: { ways, areas, spots, flights }.
import { ZS, polySdf } from './ground.mjs';
const U = (P) => P.map(p => [p[0], p[1] * ZS]), len = (a, b) => Math.hypot(b[0] - a[0], (b[1] - a[1]) * ZS);
/** Cobbles inside the walls wherever nothing better lies; carriageway and flag pavements for each street; squares with a border; water cut out with a coped edge; stairs as real steps. */
export function groundFromCity(C) {
  const ways = [], areas = [], spots = [], flights = [], inside = (P, p) => polySdf(U(P), p[0], p[1] * ZS)[0] < 0, FLOOR = { setts: 'setts', flags: 'flags', cobble: 'cobble', gravel: 'gravel', brick: 'brick', earth: 'earth', boards: 'boards', sand: 'sand' };
  if (C.city && C.city.length > 3) areas.push({ id: 'city', poly: C.city.map(p => [p[0], p[1]]), surface: 'cobble', foot: 1, kerb: false, rank: 1, tread: .45 });
  const poles = [...C.places.map(p => p.poly)];
  // what a street without a floor of its own is laid with: by the look of the houses along it (brick towns lay brick, the hills split stone into flags, a seaside town likes its brick too); main streets keep their setts
  const LAY = { brickgothic: 'brick', seaside: 'brick', alpine: 'flags', abbey: 'flags' }, lotAt = (C.lots || []).filter(l => l.poly).map(l => ({ x: l.poly.reduce((s, p) => s + p[0], 0) / l.poly.length, y: l.poly.reduce((s, p) => s + p[1], 0) / l.poly.length, k: (l.opts && l.opts.look) || (/brick/.test(l.style || '') ? 'brick-tall' : '') }));
  const floorOf = (s) => { if (s.floor) return s.floor; const own = s.kind === 'lane' ? 'cobble' : 'setts'; if (s.kind === 'main') return own; const n = {}; for (const q of lotAt) for (let i = 1; i < s.line.length; i++) { if (near(s.line[i - 1], s.line[i], [q.x, q.y]) < s.w * .5 + 5) { n[q.k] = (n[q.k] || 0) + 1; break; } } const k = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1))[0]; return k === 'brick-tall' ? (s.kind === 'lane' ? 'brick' : own) : LAY[k] || (s.kind === 'street' && !s.pave ? 'flags' : own); };
  for (const s of C.streets) {
    let L = s.line.map(p => [p[0], p[1]]); const grow = (L) => { const a = L[1], b = L[0], l = len(a, b) || 1, far = Math.max(1.4, s.w * .5 + .6), e = [b[0] + (b[0] - a[0]) / l * far, b[1] + (b[1] - a[1]) / l * far]; if (poles.some(P => inside(P, e)) || C.streets.some(o => o !== s && o.line.some((q, i) => i && near(o.line[i - 1], q, e) < o.w * .3))) L.unshift(e); return L; };   // (a street opens into its square: no kerb across its mouth)
    L = grow(L); L = grow(L.reverse()).reverse(); const pv = s.pave || 0;
    ways.push({ id: s.id, line: L, half: L.map(() => s.w / 2), surface: floorOf(s), pave: pv || .08, kerb: pv ? 'raised' : 'flat', rank: s.kind === 'main' ? 30 : s.kind === 'quay' ? 25 : s.kind === 'street' ? 20 : 12, tread: s.kind === 'main' ? 1 : s.kind === 'lane' ? .7 : .85 }); }
  for (const p of C.places) if (p.floor === 'lawn') areas.push({ id: p.id, poly: p.poly.map(q => [q[0], q[1]]), surface: 'lawn', minus: 1, border: .3, rank: 5 }); else areas.push({ id: p.id, poly: p.poly.map(q => [q[0], q[1]]), surface: FLOOR[p.floor] || 'setts', border: p.border || 0, kerb: p.border ? 'flat' : false, rank: 40, tread: .85 });
  for (const c of C.channels || []) areas.push({ id: c.id, poly: c.poly.map(q => [q[0], q[1]]), surface: 'none', minus: 1, water: 1, border: .5 });
  for (const l of C.lots || []) { if (!l.door) continue; const a = l.poly[l.door.e], b = l.poly[(l.door.e + 1) % l.poly.length], u = l.door.u; spots.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, r: 1.3, a: .85 }); }
  for (const s of C.spots || []) if (/market|cafe|gather|yard|queue/.test(s.kind)) spots.push({ x: s.at[0], y: s.at[1], r: s.r, a: .8 });
  for (const s of C.stairs || []) { if (/water/.test(s.id)) continue; const dh = Math.abs(s.to[2] - s.from[2]), n = Math.max(2, Math.round(dh / .092)); flights.push({ id: s.id, w: s.w, half: s.w / 2, n, laid: 1, pts: [s.from.slice(0, 3), s.to.slice(0, 3)] }); }
  return { ways, areas, spots, flights };
}
function near(a, b, p) { const dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, x = p[0] - a[0], z = (p[1] - a[1]) * ZS, t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - dx * t, z - dz * t); }
