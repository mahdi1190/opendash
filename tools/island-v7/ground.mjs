// WHAT THE GROUND IS MADE OF: exact distances (in UNITS: x = cells, z = cells * .8) to every edge of paving and path, what each sample is laid with, which way its stones run, how trodden it is,
// the kerb lines, the coping of quays and the flights of steps. Pure functions of a list of ways and areas: the same for any plan (tools/island-v6 now, tools/island-v7 next). How to feed it: C:/tmp/v4/api-land.md.
import { clamp, lerp, sstep } from './raster.mjs';
export const ZS = .8, GK = 100, GR = 1.27;                          // distances are kept as bytes, 128 + units * 100
/** Four bits each: laid surfaces and loose ones. */
export const SURFACE = { none: 0, lawn: 1, setts: 2, earth: 3, grass: 4, rock: 5, turf: 6, shingle: 7, sand: 8, boards: 9, peat: 10, flags: 11, brick: 12, gravel: 13, cobble: 14, steps: 15 };
export const LAID = new Set(['setts', 'flags', 'brick', 'cobble', 'boards', 'steps']), GREEN = new Set(['lawn', 'grass', 'turf', 'none']);
const U = (L) => L.map(p => [p[0], p[1] * ZS]);
/** Half the width in units at each point of a line whose width was given in cells (a street running east-west is narrower in units than one running north-south). */
export function halfOf(line, w) { const L = U(line), n = L.length; return L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; return w / 2 * Math.hypot(nx, nz * ZS); }); }

/** Signed distance (units, - inside) from a closed polygon of unit points; also the way out of it. */
export function polySdf(P, x, z) { let b = 1e18, bx = 0, bz = 0, on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ex = P[j][0] - P[i][0], ez = P[j][1] - P[i][1], wx = x - P[i][0], wz = z - P[i][1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez || 1e-9), 0, 1), dx = wx - ex * t, dz = wz - ez * t, d = dx * dx + dz * dz; if (d < b) { b = d; bx = dx; bz = dz; } if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; } const d = Math.sqrt(b), s = on ? -1 : 1; return [d * s, d > 1e-6 ? bx / d * s : 0, d > 1e-6 ? bz / d * s : 0]; }
const ellSdf = (a, x, z) => { const dx = x - a.x, dz = z - a.y * ZS, rx = a.rx, rz = a.ry * ZS, q = Math.hypot(dx / rx, dz / rz), gx = dx / (rx * rx), gz = dz / (rz * rz), g = Math.hypot(gx, gz); if (q < 1e-4) return [-Math.min(rx, rz), 0, 0]; return [clamp((q - 1) * q / g, -Math.min(rx, rz), 99), gx / g, gz / g]; };
/** Any area: a polygon in cells ({poly}), or an ellipse ({x, y, rx, ry}). */
export const areaSdf = (a) => { if (!a.poly) return (x, z) => ellSdf(a, x, z); const P = U(a.poly), r = a.round || 0; return r ? (x, z) => { const q = polySdf(P, x, z); return q; } : (x, z) => polySdf(P, x, z); };
const areaBox = (a, m) => { if (!a.poly) return [a.x - a.rx - m, a.y * ZS - a.ry * ZS - m, a.x + a.rx + m, a.y * ZS + a.ry * ZS + m]; const P = U(a.poly), X = P.map(p => p[0]), Z = P.map(p => p[1]); return [Math.min(...X) - m, Math.min(...Z) - m, Math.max(...X) + m, Math.max(...Z) + m]; };

/** One way's own field: for each sample near it f(index, distance to its edge, way out x, z, along, across, half width there). Along and across follow the bends, so stones laid by them do too. */
function wayField(G, way, reach, T, f) {
  const L = U(way.line), n = L.length, H = way.half, closed = Math.hypot(L[0][0] - L[n - 1][0], L[0][1] - L[n - 1][1]) < .01, N = [], S = [0]; if (n < 2) return;
  const seg = (i) => { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  for (let i = 0; i < n; i++) { const p = i ? seg(i - 1) : closed ? seg(n - 2) : seg(0), q = i < n - 1 ? seg(i) : closed ? seg(0) : seg(n - 2); let nx = -(p[1] + q[1]), nz = p[0] + q[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const c = Math.max(.5, nx * -p[1] + nz * p[0]); N.push([nx / c, nz / c]); if (i) S.push(S[i - 1] + p[2]); }
  const { D, Q } = T, seen = []; const flat = way.cap === 'flat' && !closed;
  for (let i = 0; i < n - 1; i++) { const [tx, tz, len] = seg(i), a = L[i], b = L[i + 1], r = Math.max(H[i], H[i + 1]) + reach, i0 = Math.max(0, Math.floor(G.px(Math.min(a[0], b[0]) - r))), i1 = Math.min(G.n - 1, Math.ceil(G.px(Math.max(a[0], b[0]) + r))), j0 = Math.max(0, Math.floor(G.px((Math.min(a[1], b[1]) - r) / ZS))), j1 = Math.min(G.n - 1, Math.ceil(G.px((Math.max(a[1], b[1]) + r) / ZS)));
    for (let j = j0; j <= j1; j++) { const z = G.x(j) * ZS; for (let c = i0; c <= i1; c++) { const x = G.x(c), wx = x - a[0], wz = z - a[1], al = wx * tx + wz * tz, t = clamp(al / len, 0, 1), fx = wx - tx * len * t, fz = wz - tz * len * t, d0 = Math.hypot(fx, fz), k = j * G.n + c; let d = d0 - lerp(H[i], H[i + 1], t), gx = fx / (d0 || 1), gz = fz / (d0 || 1);
      if (flat && (i === 0 && al < 0 || i === n - 2 && al > len)) { const over = al < 0 ? -al : al - len, la = Math.abs(-wx * tz + wz * tx) - H[i]; if (la <= 0 || over > la) { d = la > 0 ? Math.hypot(la, over) : over; gx = al < 0 ? -tx : tx; gz = al < 0 ? -tz : tz; } else d = Math.hypot(la, over); }
      if (d > reach) continue; if (D[k] === 1e9) seen.push(k); if (d >= D[k]) continue;
      // along and across, between the two mitres of this piece
      let la = -wx * tz + wz * tx, u = t; for (let q = 0; q < 3; q++) { const ax = a[0] + N[i][0] * la, az = a[1] + N[i][1] * la, bx = b[0] + N[i + 1][0] * la, bz = b[1] + N[i + 1][1] * la, ex = bx - ax, ez = bz - az, m = ex * ex + ez * ez || 1e-6; u = clamp(((x - ax) * ex + (z - az) * ez) / m, i ? 0 : -9, i < n - 2 ? 1 : 9); }
      D[k] = d; const q = k * 6; Q[q] = gx; Q[q + 1] = gz; Q[q + 2] = S[i] + u * len; Q[q + 3] = la; Q[q + 4] = lerp(H[i], H[i + 1], t); Q[q + 5] = Math.atan2(tz, tx); } } }
  for (const k of seen) { const q = k * 6; f(k, D[k], Q[q], Q[q + 1], Q[q + 2], Q[q + 3], Q[q + 4], Q[q + 5]); D[k] = 1e9; }
}
/** Two edges made one, with a rounded corner where they meet at an angle and no bulge where one runs on into the other. */
class Field { constructor(n) { this.d = new Float32Array(n).fill(9); this.gx = new Float32Array(n); this.gz = new Float32Array(n); }
  join(k, d, gx, gz, r) { const o = this.d[k]; if (o > 8.9) { this.d[k] = d; this.gx[k] = gx; this.gz[k] = gz; return; } const q = r * clamp(1 - (gx * this.gx[k] + gz * this.gz[k]), 0, 1), h = q > 1e-4 ? Math.max(q - Math.abs(o - d), 0) / q : 0; this.d[k] = Math.min(o, d) - h * h * q * .25; if (d < o) { this.gx[k] = gx; this.gz[k] = gz; } }
  cut(k, d) { if (d > this.d[k]) this.d[k] = d; } }

/**
 * bakeGround(G, plan) -> { hard, road, soft (units), kind, bond, run, side, turn, wear, raise, kerbs, copings }.
 *   plan.ways   [{ line: [[x, y] cells], half: [units at each point] | w: units, surface, pave: units of pavement each side (kerb face to house), foot: 1 = a footpath of its own (a doorstep, an alley): never part of the carriageway, kerb: 'raised' | 'flat' | false, rank, tread: 0..1, cap: 'flat'? }]
 *   plan.areas  [{ poly: [[x, y] cells] | x, y, rx, ry, surface, border: units, kerb, rank, tread, axis?: radians, foot?: 1, minus?: 1 (a lawn cut out of the paving), water?: 1 (with minus: a channel; its edge gets copings) }]
 *   plan.feet   [{ x, z, hx, hz, c, s }] footprints in units that get a gravel foot; plan.spots [{ x, y, r, a }] trodden places; plan.lines [{ line, w, a }] desire lines
 *   plan.skip(k) no kerb here (bridges); plan.water(k) distance in units to open water, for copings
 */
export function bakeGround(G, plan) {
  const n = G.n * G.n, hard = new Field(n), road = new Field(n), soft = new Field(n), wide = new Field(n), hk = new Uint8Array(n), sk = new Uint8Array(n), bond = new Uint8Array(n), run = new Uint16Array(n), side = new Uint16Array(n), turn = new Uint8Array(n), wear = new Float32Array(n), raise = new Uint8Array(n), wet = new Float32Array(n).fill(99), top = new Float32Array(n).fill(-1e9), sTop = new Float32Array(n).fill(1e9), T = { D: new Float32Array(n).fill(1e9), Q: new Float32Array(n * 6) }, R = 1.7; let ix = 0;
  const put = (k, d, gx, gz, s, t, a, w, half) => {
    const sf = SURFACE[w.surface] || 0;
    if (LAID.has(w.surface)) { const pv = w.pave || 0; hard.join(k, d, gx, gz, .45); if (!w.foot) road.join(k, d + pv, gx, gz, w.area ? .3 : .9); if (d < .45) { const rk = (d < 0 ? 100 : -d * 50) + (w.rank || 0) - (d < 0 ? 0 : 50); if (rk > top[k]) { top[k] = rk; hk[k] = sf; bond[k] = ix % 254 + 1; run[k] = Math.round((s + 64) * 128) & 65535; side[k] = Math.round(clamp(t, -200, 200) * 128) + 32768; turn[k] = Math.round(a / 6.283185 * 256) & 255; raise[k] = (w.kerb === 'raised' ? 2 : w.kerb === 'flat' ? 1 : 0) | (w.area ? 4 : 0) | (w.foot ? 8 : 0); } } }
    else if (!GREEN.has(w.surface)) { soft.join(k, d, gx, gz, .7); if (d < sTop[k] && d < .7) { sTop[k] = d; sk[k] = sf; } }
    else if (!w.area && d < .3 && !sk[k]) sk[k] = sf;
    if (!GREEN.has(w.surface)) wide.join(k, d, gx, gz, 2.4); const e = half ? clamp(-d / half, 0, 1) : clamp(-d / 1.2, 0, 1), tr = w.tread == null ? .6 : w.tread, v = d < 0 ? tr * lerp(.42, 1, sstep(.05, .62, e)) : tr * .42 * (1 - sstep(0, GREEN.has(w.surface) ? .3 : .6, d)); if (v > wear[k]) wear[k] = v;
  };
  for (const w of plan.ways) { ix++; const W = { ...w, half: w.half || w.line.map(() => w.w / 2) }; wayField(G, W, R, T, (k, d, gx, gz, s, t, h, a) => put(k, d, gx, gz, s, t, a, w, h)); }
  const each = (a, m, f) => { const [x0, z0, x1, z1] = areaBox(a, m), sdf = areaSdf(a); for (let j = Math.max(0, Math.floor(G.px(z0 / ZS))); j <= Math.min(G.n - 1, G.px(z1 / ZS) + 1); j++) for (let i = Math.max(0, Math.floor(G.px(x0))); i <= Math.min(G.n - 1, G.px(x1) + 1); i++) { const x = G.x(i), z = G.x(j) * ZS, [d, gx, gz] = sdf(x, z); if (d < m) f(j * G.n + i, d, gx, gz, x, z); } };
  for (const a of plan.areas) { ix++; if (a.minus) continue; const P = a.poly ? U(a.poly) : null, ang = a.axis != null ? a.axis : P ? Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) : 0, ox = P ? P[0][0] : a.x, oz = P ? P[0][1] : a.y * ZS, c = Math.cos(ang), s = Math.sin(ang), w = { ...a, pave: a.border || 0, area: 1 }; each(a, R, (k, d, gx, gz, x, z) => { const X = x - ox, Z = z - oz; put(k, d, gx, gz, X * c + Z * s, -X * s + Z * c, ang, w, 0); }); }
  for (const a of plan.areas) if (a.minus) each(a, 6, (k, d) => { if (a.water && d < wet[k]) wet[k] = d; hard.cut(k, -d); road.cut(k, -d + (a.border || .08)); soft.cut(k, -d); wide.cut(k, -d); wear[k] *= d < 0 ? .10 + .62 * sstep(-.55, 0, d) : 1; if (d < .1) sk[k] = a.water ? SURFACE.shingle : SURFACE[a.surface]; if (a.water && d < 0) { soft.d[k] = Math.min(soft.d[k], d); } });
  // corners people cut, doors and benches, lines worn over the grass
  for (let k = 0; k < n; k++) { if (hard.d[k] > 0 && soft.d[k] > 0) { const e = Math.min(hard.d[k], soft.d[k]), c = (e - wide.d[k]) * (1 - sstep(.25, .95, e)); if (c > .02) wear[k] = Math.max(wear[k], clamp(c * 2, 0, .7));   /* (only close to the way itself: what lies between two bends of a path is grass) */ } }
  const touch = (x, z, r, f) => { for (let j = Math.max(0, Math.floor(G.px((z - r) / ZS))); j <= Math.min(G.n - 1, G.px((z + r) / ZS) + 1); j++) for (let i = Math.max(0, Math.floor(G.px(x - r))); i <= Math.min(G.n - 1, G.px(x + r) + 1); i++) f(j * G.n + i, G.x(i) - x, G.x(j) * ZS - z); };
  for (const s of plan.spots || []) touch(s.x, s.y * ZS, s.r, (k, dx, dz) => { const v = s.a * (hard.d[k] > .1 ? .45 : 1) * (1 - sstep(.25, 1, Math.hypot(dx, dz) / s.r)); if (v > wear[k]) wear[k] = v; });
  for (const l of plan.lines || []) wayField(G, { line: l.line, half: l.line.map(() => (l.w || .5) / 2) }, .5, T, (k, d) => { const v = (l.a || .5) * (1 - sstep(-.15, .5, d)); if (v > wear[k]) wear[k] = v; });
  // the foot of a house: a hand's width of grit where nothing else is laid, so no wall rises out of a lawn
  for (const b of plan.feet || []) touch(b.x, b.z, Math.hypot(b.hx, b.hz) + 1.2, (k, dx, dz) => { const u = Math.abs(dx * b.c - dz * b.s) - b.hx, v = Math.abs(dx * b.s + dz * b.c) - b.hz, d = (u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)) - (b.m || .16); if (d < 1.1 && d < soft.d[k]) { soft.d[k] = d; if (d < .3) sk[k] = SURFACE[b.surface || 'gravel']; } });
  const kind = new Uint8Array(n); for (let k = 0; k < n; k++) kind[k] = hk[k] | sk[k] << 4;
  const out = { hard: hard.d, road: road.d, soft: soft.d, kind, bond, run, side, turn, wear, raise };
  out.kerbs = contour(G, road.d, k => (raise[k] & 3) && hard.d[k] < .02 && !(plan.skip && plan.skip(k)), k => raise[k] & 3); const open = (k) => Math.min(wet[k], plan.water ? plan.water(k) : 99); out.copings = contour(G, hard.d, k => hk[k] && open(k) < .75 && !(plan.skip && plan.skip(k)), () => 3); return out;
}

/** The lines where a field is nought, as chains of unit points an even step apart, the lower side on the left hand: [{ kind, pts: [[x, z]], closed }]. */
export function contour(G, F, ok, kindOf, step = .32) {
  const n = G.n, next = new Map(), at = new Map(), kd = new Map(), key = (k, v) => k * 2 + v, cross = (k, v) => { const o = v ? k + n : k + 1, a = F[k], b = F[o], t = a / (a - b), i = k % n, j = k / n | 0; return [G.x(i + (v ? 0 : t)), G.x(j + (v ? t : 0)) * ZS]; };
  for (let j = 1; j < n - 2; j++) for (let i = 1; i < n - 2; i++) { const k = j * n + i, a = F[k] < 0, b = F[k + 1] < 0, c = F[k + n + 1] < 0, d = F[k + n] < 0; const m = a | b << 1 | c << 2 | d << 3; if (!m || m === 15 || Math.abs(F[k]) > 2 || Math.abs(F[k + n + 1]) > 2 || Math.abs(F[k + 1]) > 2 || Math.abs(F[k + n]) > 2) continue; if (!ok(k) && !ok(k + 1) && !ok(k + n) && !ok(k + n + 1)) continue;
    const top = key(k, 0), left = key(k, 1), right = key(k + 1, 1), bot = key(k + n, 0), E = { 1: [[top, left]], 2: [[right, top]], 3: [[right, left]], 4: [[bot, right]], 5: [[top, left], [bot, right]], 6: [[bot, top]], 7: [[bot, left]], 8: [[left, bot]], 9: [[top, bot]], 10: [[left, bot], [right, top]], 11: [[right, bot]], 12: [[left, right]], 13: [[top, right]], 14: [[left, top]] }[m];
    for (const [p, q] of E) { next.set(p, q); for (const e of [p, q]) if (!at.has(e)) { at.set(e, cross(e >> 1, e & 1)); } kd.set(p, kindOf(k) || kindOf(k + 1) || kindOf(k + n) || kindOf(k + n + 1)); } }
  const back = new Set(next.values()), out = [], used = new Set(), walk = (s) => { const P = [], K = []; let e = s; while (e != null && !used.has(e)) { used.add(e); P.push(at.get(e)); K.push(kd.get(e) || K[K.length - 1] || 1); e = next.get(e); } return [P, K, e === s]; };
  const take = ([P, K, closed]) => { if (P.length < 3) return; const cut = []; for (let i = 1, from = 0; i <= K.length; i++) if (i === K.length || K[i] !== K[from]) { if (i < K.length && (i - from < 6 || K.length - i < 6)) { for (let q = from; q < i; q++) K[q] = K[i]; continue; } cut.push([from, i]); from = i; } if (cut.length > 1) { for (const [a, b] of cut) one(P.slice(a, Math.min(P.length, b + 1)), K.slice(a, b), false); if (closed) one([P[P.length - 1], P[0]], [K[0]], false); } else one(P, K, closed); };
  const one = (P, K, closed) => { if (P.length < 3) return; if (closed) P.push(P[0]); let sm = P; for (let t = 0; t < 2; t++) sm = sm.map((p, i) => i && i < sm.length - 1 ? [(sm[i - 1][0] + p[0] * 2 + sm[i + 1][0]) / 4, (sm[i - 1][1] + p[1] * 2 + sm[i + 1][1]) / 4] : p); if (closed) { const m = [(sm[1][0] + sm[sm.length - 2][0] + sm[0][0] * 2) / 4, (sm[1][1] + sm[sm.length - 2][1] + sm[0][1] * 2) / 4]; sm[0] = m; sm[sm.length - 1] = m; } let len = 0; const S = [0]; for (let i = 1; i < sm.length; i++) S.push(len += Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1])); if (len < .7) return; const m = Math.max(2, Math.round(len / step)), pts = []; let q = 0; for (let i = 0; i <= m; i++) { const s = len * i / m; while (q < S.length - 2 && S[q + 1] < s) q++; const u = clamp((s - S[q]) / (S[q + 1] - S[q] || 1), 0, 1); pts.push([lerp(sm[q][0], sm[q + 1][0], u), lerp(sm[q][1], sm[q + 1][1], u)]); } const c = {}; for (const v of K) c[v] = (c[v] || 0) + 1; out.push({ kind: +Object.keys(c).sort((a, b) => c[b] - c[a])[0], closed: closed ? 1 : 0, pts }); };
  for (const s of next.keys()) if (!back.has(s) && !used.has(s)) take(walk(s)); for (const s of next.keys()) if (!used.has(s)) take(walk(s)); return out;
}

/** Where a way with steps is too steep to be a street: flights of real steps. at(x, y) = the height there (cells). -> [{ w, pts: [[x, y, h]], n }], each evenly graded, a landing between two. */
export function flights(way, at, o = {}) {
  const L = way.line, st = .15, P = []; let s0 = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], (b[1] - a[1]) * ZS); for (let s = s0; s < l; s += st) P.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l)]); s0 = (s0 + Math.ceil((l - s0) / st) * st) - l; } if (P.length < 8) return [];
  const H = P.map(p => at(p[0], p[1])), G2 = H.map((h, i) => { const a = Math.max(0, i - 3), b = Math.min(H.length - 1, i + 3); return (H[b] - H[a]) / ((b - a) * st); }), out = [], lim = o.grade || .2;
  for (let i = 0; i < P.length;) { if (Math.abs(G2[i]) < lim || o.skip && o.skip(...P[i])) { i++; continue; } const dir = Math.sign(G2[i]); let j = i; while (j < P.length - 1 && G2[j + 1] * dir > lim * .7 && !(o.skip && o.skip(...P[j + 1])) && (j - i) * st < 4.4) { let bad = 0; for (let q = i; q <= j; q += 2) bad = Math.max(bad, Math.abs(H[q] - lerp(H[i], H[j + 1], (q - i) / (j + 1 - i)))); if (bad > .13) break; j++; }
    const len = (j - i) * st, dh = H[j] - H[i]; if (len > .8 && Math.abs(dh) > .16) { const m = Math.max(2, Math.round(Math.max(Math.abs(dh) / .1, len / .4))), pts = []; for (let q = i; q < j; q += 2) pts.push([P[q][0], P[q][1], lerp(H[i], H[j], (q - i) / (j - i))]); pts.push([P[j][0], P[j][1], H[j]]); out.push({ w: way.w, n: m, pts }); i = j + 3; } else i = Math.max(i + 1, j); } return out;
}
/** The heights feet and wheels use: streets a kerb lower than their pavements with a slight crown, the ground under a flight just below its treads. Changes H. */
export function shapeGround(G, H, B, F, skip) {
  for (let k = 0; k < H.length; k++) { if (skip && skip(k) || !(B.raise[k] & 3) || B.road[k] > .14) continue; const e = sstep(.1, -.12, B.road[k]); H[k] += ((B.raise[k] & 3) === 2 ? -.045 : -.014) * e + ((B.raise[k] & 3) === 2 ? .024 : .012) * sstep(0, 1.1, -B.road[k]) * e; }
  for (const f of F) for (let i = 1; i < f.pts.length; i++) { const a = f.pts[i - 1], b = f.pts[i], half = f.half + .12; const x0 = Math.min(a[0], b[0]) - half - .6, x1 = Math.max(a[0], b[0]) + half + .6, y0 = Math.min(a[1], b[1]) - (half + .6) / ZS, y1 = Math.max(a[1], b[1]) + (half + .6) / ZS, dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, l2 = dx * dx + dz * dz || 1e-6; for (let j = Math.max(0, Math.floor(G.px(y0))); j <= Math.min(G.n - 1, G.px(y1)); j++) for (let c = Math.max(0, Math.floor(G.px(x0))); c <= Math.min(G.n - 1, G.px(x1)); c++) { const px = G.x(c) - a[0], pz = (G.x(j) - a[1]) * ZS, t = (px * dx + pz * dz) / l2; if (t < 0 && i > 1 || t > 1 && i < f.pts.length - 1 || t < -.0 || t > 1.0) continue; const d = Math.abs(-px * dz + pz * dx) / Math.sqrt(l2), k = j * G.n + c, h = lerp(a[2], b[2], t) - .11; H[k] = Math.min(H[k], lerp(h, H[k], sstep(half, half + .5, d))); } }
}

/* ---------- into bytes ---------- */
const du8 = (A, n, W) => { const o = Buffer.alloc(n); let p = 0; for (let k = 0; k < n; k++) { const v = A(k); o[k] = (v - (k % W ? p : 0)) & 255; p = v; } return o; };
const du16 = (A, n, W) => { const o = Buffer.alloc(n * 2); let p = 0; for (let k = 0; k < n; k++) { const v = A[k], d = (v - (k % W ? p : 0)) & 65535; p = v; o[k] = d & 255; o[n + k] = d >> 8; } return o; };
/** The ground's parts of the .bin, in the order of GROUND_PARTS. at(x, y): height of the pavement (before shapeGround). */
export const LINE_AT = [192, 150];   // the kerbs' points are counted from here (whole numbers of 16 bits reach 327 units)
export const GROUND_PARTS = ['hard', 'road', 'soft', 'wear', 'kind', 'bond', 'turn', 'raise', 'run', 'side', 'lines'];
export function packGround(G, B, at) {
  const n = G.n * G.n, W = G.n, b = (F) => du8(k => clamp(Math.round(128 + F[k] * GK), 0, 255), n, W), raw = (A) => Buffer.from(A.buffer, A.byteOffset, n), near = (A) => { const o = new Uint8Array(n); for (let k = 0; k < n; k++) o[k] = B.hard[k] < .45 ? A[k] : 0; return raw(o); };
  const all = [...B.kerbs, ...(B.copings || [])], cnt = all.reduce((s, l) => s + 2 + l.pts.length * 3, 0), I = new Int16Array(cnt); let o = 0; for (const l of all) { I[o++] = l.pts.length; I[o++] = l.kind | l.closed << 4; for (const [x, z] of l.pts) { I[o++] = Math.round((x - LINE_AT[0]) * 100); I[o++] = Math.round((z - LINE_AT[1]) * 100); I[o++] = Math.round(at(x, z / ZS) * 500); } }
  const parts = [b(B.hard), b(B.road), b(B.soft), du8(k => clamp(Math.round(B.wear[k] * 51) * 5, 0, 255), n, W), raw(B.kind), near(B.bond), near(B.turn), near(B.raise), du16(B.run, n, W), du16(B.side, n, W), Buffer.from(I.buffer)];
  return { parts, sizes: Object.fromEntries(GROUND_PARTS.map((p, i) => [p, parts[i].length])) };
}
