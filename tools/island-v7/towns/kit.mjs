// Tools for planning a town by hand. Everything is in UNITS of the map: x runs east, z runs south (z = cells y * 0.8). See TOWNS.md.
import { hash } from '../lots.mjs';
/** A gentle swell so streets curve a little: a = how far (units), l = how long a wave, seed. Returns { bend, unbend, swing, bent } for a town. a = 0: no bend. */
export function swell(a = 1.4, l = 15, seed = 0) {
  const p = [1, 2, 3, 4].map(i => hash('swell' + seed + i) * 6.283), bend = (x, z) => a ? [x + a * Math.sin(z / l + p[0]) + a * .24 * Math.sin(z / l * 2.2 + x / 30 + p[1]), z + a * .88 * Math.sin(x / l / 1.14 + p[2]) + a * .24 * Math.sin(x / l * 2.05 + z / 33 + p[3])] : [x, z];
  const unbend = (x, z) => { let u = x, v = z; for (let i = 0; i < 12; i++) { const [q, w] = bend(u, v); u += x - q; v += z - w; } return [u, v]; };
  const swing = (x, z) => { const A = bend(x - 2, z), B = bend(x + 2, z), C = bend(x, z - 2), D = bend(x, z + 2); return (Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(D[0] - C[0], D[1] - C[1])) / 2 * 180 / Math.PI; };
  const bent = (P, closed = false, step = 3) => { const o = []; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const A = P[i], B = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(A[0] - B[0], A[1] - B[1]) / step)); for (let k = 0; k < n; k++) o.push(bend(A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n)); } if (!closed) o.push(bend(...P[P.length - 1])); return o; };
  return { bend, unbend, swing, bent };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], len = a => Math.hypot(...a), unit = a => { const l = len(a); return [a[0] / l, a[1] / l]; }, cross = (a, b) => a[0] * b[1] - a[1] * b[0];
/** Order an outline so that, walking it, the inside is on the left as seen on the map (x right, z down): then every edge runs from front-left to front-right for somebody in the street. */
const turnRight = P => { let s = 0; for (let i = 0; i < P.length; i++) s += cross(P[i], P[(i + 1) % P.length]); return s < 0 ? P : P.slice().reverse(); };
/** A closed city block of terraces round a court. poly: 3 to 8 corners, convex, in any order (its edges are the house fronts). o: { deep: 4.6, pick(i, edge, corner) -> [width, style, floors, use, name, opts], open: [edge indexes left open (no houses)], deepAt } .
 *  Corner houses have two fronts; the others stand side by side with shared walls and a yard side. Returns ROWS. */
export function block(id, poly, o = {}) {
  const P = turnRight(poly), n = P.length, d = o.deep ?? 4.6, open = new Set(o.open || []), rows = [], inner = P.map((p, i) => { const a = unit(sub(p, P[(i + n - 1) % n])), b = unit(sub(P[(i + 1) % n], p)), na = [a[1], -a[0]], nb = [b[1], -b[0]], c = cross(a, b); void c; const A = add(p, na, d), B = add(p, nb, d), t = Math.abs(cross(a, b)) < 1e-3 ? 0 : cross(sub(B, A), b) / cross(a, b); return add(A, a, t); });
  // na must point inwards: check once and mirror if the outline ran the other way
  const mid = P.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]); if (len(sub(inner[0], mid)) > len(sub(P[0], mid))) throw new Error('block ' + id + ': outline is not convex or runs the wrong way');
  const cw = o.corner ?? d + .2, cornerOn = i => !open.has(i) && !open.has((i + n - 1) % n); let k = 0; const lot = (e, c) => o.pick(k++, e, c);
  for (let i = 0; i < n; i++) if (cornerOn(i)) { const p = P[i], a = unit(sub(p, P[(i + n - 1) % n])), b = unit(sub(P[(i + 1) % n], p)), l = lot(i, true); rows.push({ id: id + 'c' + i, poly: [add(p, a, -cw), p, add(p, b, cw), inner[i]], corner: true, list: [l] }); }
  for (let i = 0; i < n; i++) { if (open.has(i)) continue; const j = (i + 1) % n, a = P[i], b = P[j], u = unit(sub(b, a)), L = len(sub(b, a)), s0 = cornerOn(i) ? cw : 0, s1 = cornerOn(j) ? L - cw : L, w = s1 - s0; if (w < 2.8) continue; const m = Math.max(1, Math.round(w / (o.wide ?? 4.3))), list = Array.from({ length: m }, () => lot(i, false)), q0 = s0 ? inner[i] : add(a, [u[1], -u[0]], d), q1 = s1 < L ? inner[j] : add(b, [u[1], -u[0]], d); rows.push({ id: id + 'e' + i, q: [add(a, u, s0), add(a, u, s1), q1, q0], open: (s0 ? '' : 'l') + (s1 < L ? '' : 'r'), back: 'yard', list }); }
  return rows;
}
/** A free terrace: front from a to b as seen left to right from the street, houses `deep` units back. */
export const terrace = (id, a, b, deep, list, o = {}) => { const u = unit(sub(b, a)), n = [u[1], -u[0]]; return { id, q: [a, b, add(b, n, deep), add(a, n, deep)], open: o.open ?? 'lr', back: o.back ?? 'yard', list }; };
/** Choose houses by rule: styles, floors and homes from lists by hash; `uses` = [[use, name, extra opts], ...] are given out in order to the first lots asked for with `shop`. */
export function chooser(seed, { styles, floors = [2, 3], look, uses = [], every = 2, homes, wide = [3.8, 4.8] }) { let n = 0, u = 0; return (i, e, corner) => { const h = q => hash(seed + ':' + n + q); n++; const style = styles[Math.floor(h('s') * styles.length)], fl = floors[Math.floor(h('f') * floors.length)], shop = u < uses.length && (corner || n % every === 0) ? uses[u++] : null, w = wide[0] + (wide[1] - wide[0]) * h('w'), use = shop ? shop[0] : fl >= 4 ? 'flats' : 'home', op = { ...(look ? { look } : {}), ...(shop && shop[2] || {}) }; if (use === 'flats') op.homes = homes ?? fl - 1; return [w, style, fl, use, shop && shop[1], op]; }; }
