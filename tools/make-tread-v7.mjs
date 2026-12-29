#!/usr/bin/env node
// Where what you SEE underfoot lies higher or lower than what your feet are told (assets/garden/tread-v7.json): a doorstep, the coping of a wall, a plinth, a rug of planks, a floor drawn
// a hand under its own height. What stops you stays as it is; only the drawn body goes by this (V.tread, src/vale3d/71-map.js), the same for everybody, for it comes from the map alone.
//   node tools/make-tread-v7.mjs     after anything that stands on the map has changed (tools/world-check.mjs, rule ground, says when). About a minute.
//   lift   every eighth of a step, 1..254: (lift + .9) / 1.2; 0: as told; 255: nothing is laid here after all, the bare ground.   Laid over the feet's height without it (V.stand).
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { ROOT } from './world-stand.mjs';
export const FILE = path.join(ROOT, 'assets/garden/tread-v7.json'), KNEE = .24, HEAD = .98, LOW = -.88, DROP = -9;
/* a thing one treads on: it stands still, is hard, and is not a leaf, a lamp on a wall or a toy one pushes along */
const treads = p => !p.soft && !p.leafy && !p.loose && p.cat !== 'wall';
const blocks = p => !p.soft && p.cat !== 'wall';
/** Every eighth of a step: S what the feet are told, P the highest thing drawn there that a foot steps on, free: may your feet be there at all. */
export function tread(W) {
  const G = W.G, N = G.N, M = G.M, n = N * M, S = new Float32Array(n), P = new Float32Array(n).fill(-1e6), who = new Uint16Array(n), shut = new Uint8Array(n), free = new Uint8Array(n);
  for (let k = 0; k < n; k++) { const d = G.D[k]; S[k] = d > G.H[k] ? d : G.H[k]; const g = G.V ? G.V[k] : G.H[k]; if (g <= S[k] + KNEE) P[k] = g; }
  for (const p of W.pieces) { const up = treads(p), on = blocks(p); if (!up && !on) continue; const A = p.soup.P, b = p.box; if (b[5] < 0) continue;
    for (let t = p.n0; t < p.n1; t++) { const o = t * 9, ax = A[o] * 8, ay = A[o + 1], az = A[o + 2] * 8, bx = A[o + 3] * 8, by = A[o + 4], bz = A[o + 5] * 8, cx = A[o + 6] * 8, cy = A[o + 7], cz = A[o + 8] * 8, x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .001)), x1 = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx) + .001)), z0 = Math.max(0, Math.ceil(Math.min(az, bz, cz) - .001)), z1 = Math.min(M - 1, Math.floor(Math.max(az, bz, cz) + .001)), lo = Math.min(ay, by, cy), hi = Math.max(ay, by, cy);
      const q = Math.min(M - 1, Math.max(0, Math.round(az))) * N + Math.min(N - 1, Math.max(0, Math.round(ax))); if (lo > S[q] + 6 || hi < S[q] - 6) continue;
      const D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(D) > .002) for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const u = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / D, v = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / D; if (u < -.002 || v < -.002 || u + v > 1.002) continue; const y = ay + (by - ay) * u + (cy - ay) * v, k = j * N + i, h = y - S[k]; if (h > KNEE) { if (on && h < HEAD) shut[k] = 1; } else if (up && y > P[k]) { P[k] = y; who[k] = p.i + 1; } }
      /* what stands upright: its outline, where it passes between knee and head */
      if (!on || hi - lo < .02) continue; for (const [px, py, pz, qx, qy, qz] of [[ax, ay, az, bx, by, bz], [bx, by, bz, cx, cy, cz], [cx, cy, cz, ax, ay, az]]) { const m = Math.min(60, Math.ceil(Math.max(Math.abs(qx - px), Math.abs(qz - pz), Math.abs(qy - py) * 5))); for (let s = 0; s <= m; s++) { const u = s / (m || 1), i = Math.round(px + (qx - px) * u), j = Math.round(pz + (qz - pz) * u); if (i < 0 || j < 0 || i >= N || j >= M) continue; const h = py + (qy - py) * u - S[j * N + i]; if (h > KNEE && h < HEAD) shut[j * N + i] = 1; } } } }
  for (let j = 1; j < M - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!(W.free(i / 8, j / 8) & 2) || G.W[k] > S[k] + .02) continue; if (shut[k] | shut[k - 1] | shut[k + 1] | shut[k - N] | shut[k + N]) continue; free[k] = 1; }
  /* only where somebody can walk to: all that hangs together with a good piece of ground (not the closed inside of a house) */
  const at = new Int32Array(n), Q = new Int32Array(n); let id = 0; for (let k0 = 0; k0 < n; k0++) { if (!free[k0] || at[k0]) continue; let a = 0, b = 0; Q[b++] = k0; at[k0] = ++id; while (a < b) { const k = Q[a++]; for (const m of [k - 1, k + 1, k - N, k + N]) if (m >= 0 && m < n && free[m] && !at[m]) { at[m] = id; Q[b++] = m; } } if (b < 6000) for (let i = 0; i < b; i++) free[Q[i]] = 0; }
  return { N, M, S, P, who, free, shut, W };
}
/** The lift itself: of steps, copings and floors all of it, of loose things only what is broad enough for a foot (three by three points, .25), and over a crack between two boards the boards. */
export function lifts(T) {
  const { N, M, S, P, who, W } = T, G = W.G, built = k => { const p = who[k] && W.pieces[who[k] - 1]; return p && p.src !== 'row' && p.src !== 'prop'; }, n = N * M, R = new Float32Array(n), up = new Uint8Array(n), F = new Float32Array(n); for (let k = 0; k < n; k++) { const e = P[k] - S[k]; R[k] = P[k] < -1e5 ? 0 : e; }
  for (let j = 1; j < M - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; let m = 1e9; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) m = Math.min(m, R[k + b * N + a]); if (built(k) && R[k] > .035 && Math.max(R[k - 1], R[k + 1], R[k - N], R[k + N], R[k - N - 1], R[k - N + 1], R[k + N - 1], R[k + N + 1]) > .035) up[k] = 1; if (m > .035) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) up[k + b * N + a] = 1; }
  for (let j = 1; j < M - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i, e = R[k]; if (e > .035) { if (up[k]) F[k] = e; } else if (e < -.045 && !(!who[k] && G.H[k] < G.W[k])) { /* (over open water one stays up: between two stepping stones) */ let m = e; for (const d of [1, N, N + 1, N - 1]) m = Math.max(m, Math.min(0, R[k - d], R[k + d])); if (m < -.045) F[k] = m > LOW ? m : G.H[k] >= G.W[k] ? DROP : 0; } }
  return F;
}
export const pack = (F, free) => { const b = Buffer.alloc(F.length); for (let k = 0; k < F.length; k++) if (F[k] && free[k]) b[k] = F[k] === DROP ? 255 : Math.max(1, Math.min(254, Math.round((F[k] + .9) / 1.2 * 253) + 1)); return zlib.deflateRawSync(b, { level: 9 }).toString('base64'); };
export const unpack = (t, n) => { const b = zlib.inflateRawSync(Buffer.from(t, 'base64')), F = new Float32Array(n); for (let k = 0; k < n; k++) if (b[k]) F[k] = b[k] === 255 ? DROP : (b[k] - 1) / 253 * 1.2 - .9; return F; };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  import('./world-check.mjs').then(async ({ World, together }) => { const W = new World(await together()), T = tread(W), F = lifts(T), text = JSON.stringify({ v: 7, n: T.N, m: T.M, lift: pack(F, T.free) }) + '\n'; let up = 0, down = 0; for (let k = 0; k < F.length; k++) if (T.free[k]) { if (F[k] > 0) up++; else if (F[k] < 0) down++; }
  /* (a height on the edge between two steps of the scale may fall either way: such a hair is no change, the file stays as it is) */
  { let old = null; try { const d = JSON.parse(fs.readFileSync(FILE)); if (d.n === T.N && d.m === T.M) old = unpack(d.lift, d.n * d.m); } catch (e) { /* none yet */ } if (old) { const now = unpack(JSON.parse(text).lift, T.N * T.M); if (now.reduce((c, v, k) => c + (Math.abs(v - old[k]) > .01), 0) < 20) { console.log('tread-v7.json stands: nothing moved'); return; } } }
  fs.writeFileSync(FILE, text); console.log(`tread-v7.json ${(text.length / 1024).toFixed(0)} KB: ${up} points higher than the feet were told, ${down} lower`); });
}
