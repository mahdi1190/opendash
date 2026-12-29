// THE GROUND LAID TO A LINE. A railway asks for more than a road: its rise is gentle, it stands level at its stations, and it meets every road at the road's own height. So first the line is given its
// heights (never steeper than RISE, as near to the land as that allows), and then the land comes to the line: a cutting where it lies lower, a bank where it lies higher. What the game runs its trains on
// (gardenRideTrack in src/app/94-garden-ride-0rules.js) is the very same curve, so the rail lies on its bed from end to end. tools/lines-check.mjs measures it.
import { readFileSync } from 'node:fs'; import { clamp, lerp, sstep } from './raster.mjs';
const RULES = new URL('../../src/app/94-garden-ride-0rules.js', import.meta.url), { gardenRideTrack } = (() => { const m = { exports: {} }; new Function('module', readFileSync(RULES, 'utf8'))(m); return m.exports; })();
export const LINE_FILES = [new URL('./lines.mjs', import.meta.url), new URL('./routes.mjs', import.meta.url), RULES], ZS = .8;
/** RISE: most it climbs in one unit; LEVEL: the same along a platform; HALF: how far a platform reaches; BED: level ground each side of the middle; SIDE: how steep the sides of a cutting or a bank are. */
const RISE = .092, LEVEL = .02, HALF = 9.6, BED = 1.55, BANK = .72;
/** line: [[x, y]...] cells; at(x, y): the land there now; stops: [[id, x, y]...]; roads: [[[x, y]...]...] what it meets on the level. -> { line: [[x, y, h]...] close enough for the game to draw the same curve, K } */
export function layLine(line, at, stops, roads) {
  const K = gardenRideTrack(line.map(p => [p[0], p[1]]), { ground: at, soft: 7, open: 1, level: 3 }), n = K.n, st = K.step, sm = (A, r) => A.map((_, i) => { const m = Math.min(r, i, n - 1 - i); let a = 0, w = 0; for (let k = -m; k <= m; k++) { const q = 1 - Math.abs(k) / (m + 1); a += A[i + k] * q; w += q; } return a / w; });
  const sT = stops.map(s => K.near(s[1], s[2] * ZS)), sS = sT.map(q => q.s), rise = (s) => Math.min(...sS.map(q => Math.abs(q - s))) < HALF ? LEVEL : RISE;
  /* a road it meets on the level is met at the road's height */
  const pins = []; for (const L of roads) for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], [bx, by] = L[i]; for (let k = 0; k < n - 4; k += 4) { const cx = K.X[k], cz = K.Z[k] / ZS, dx = K.X[k + 4] - cx, dz = K.Z[k + 4] / ZS - cz, q = (bx - ax) * dz - (by - ay) * dx; if (Math.abs(q) < 1e-6) continue; const u = ((cx - ax) * dz - (cz - ay) * dx) / q, w = ((cx - ax) * (by - ay) - (cz - ay) * (bx - ax)) / q; if (u >= 0 && u <= 1 && w >= 0 && w <= 1) pins.push((k + w * 4) * st); } }
  /* where it would climb too steeply the higher spot goes down and the lower one up, each by half, until it is gentle everywhere: what is cut away is what is banked up */
  const N = Math.round(K.len), q1 = K.len / N, h1 = Array.from({ length: N + 1 }, (_, i) => { const p = K.at(i * q1, {}); return at(p.x, p.z / ZS); }), most = h1.map((_, i) => rise((i - .5) * q1) * q1), held = h1.map((_, i) => pins.some(p => Math.abs(p - i * q1) < 1.2));
  for (let r = 0; r < 20000; r++) { let worst = 0; for (let j = 1; j <= N; j++) { const i = r & 1 ? N + 1 - j : j, v = h1[i] - h1[i - 1], o = Math.abs(v) - most[i]; if (o <= 1e-4) continue; worst = Math.max(worst, o); const A = held[i - 1], B = held[i], e = o * Math.sign(v) * (A !== B ? 1 : .5); if (!A || B) h1[i - 1] += e; if (!B || A) h1[i] -= e; } if (worst < 2e-3) break; }
  const h = sm(sm(Array.from({ length: n }, (_, i) => { const u = Math.min(N - 1e-6, i * st / q1), k = u | 0; return lerp(h1[k], h1[k + 1], u - k); }), 12), 12);
  const out = [], step = Math.max(1, Math.round(1.5 / st)); for (let i = 0; i < n; i += step) out.push(i); if (out[out.length - 1] !== n - 1) { if (n - 1 - out[out.length - 1] < step / 2) out.pop(); out.push(n - 1); }
  const pts = out.map(i => [+K.X[i].toFixed(3), +(K.Z[i] / ZS).toFixed(3), +h[i].toFixed(3)]); return { line: pts, K: gardenRideTrack(pts, { soft: 7, open: 1, level: 10 }), stops: sT.map(q => [q.s, Math.sign(q.side) || 1]) };
}
/** The land comes to the line: level under it, its sides sloping up or down to where the land was. free(k): whether this spot of ground may be moved. */
export function layGround(G, H, { K, stops }, HN, free) {
  const L = [], C = 4; for (let i = 0; i < K.n; i += C) L.push([K.X[i], K.Z[i] / ZS]); L.push([K.X[K.n - 1], K.Z[K.n - 1] / ZS]); let cut = 0, bank = 0, deep = 0, high = 0;
  G.line(L, 13, k => { const x = G.x(k % HN), y = G.x(k / HN | 0); if (!free(k)) return; const m = K.near(x, y * ZS), h = K.at(m.s, {}).h - .04, at = stops.find(q => Math.abs(q[0] - m.s) < HALF && q[1] * m.side > 0), past = m.s < .05 || m.s > K.len - .05, w = past ? .6 /* (beyond the buffers the bed is over) */ : BED + (at ? 1.75 * sstep(HALF, HALF - 1.5, Math.abs(at[0] - m.s)) : 0), e = Math.max(0, m.d - w), was = H[k]; H[k] = clamp(was, h - e * BANK, h + e * BANK); const d = H[k] - was; if (d < -.05) { cut++; deep = Math.max(deep, -d); } else if (d > .05) { bank++; high = Math.max(high, d); } });
  return { cut, bank, deep, high };
}
