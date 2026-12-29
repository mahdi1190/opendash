#!/usr/bin/env node
/* What the towns really fill, measured from the models as the game stands them up (tools/world-stand.mjs), for the map maker: tools/island-v7/town-drawn.json
     drawn  what stands between the shin and the head: walls, parapets, railings, pillars (not steps, or what one gets up to by steps)        house  the inside of every house, by its own outline        any  whatever is drawn there, steps and low things too
   Both are bits on the land's own grid (Grid(L0, LS, HN) of land.mjs), deflated. Towns, walls and bridges do not move when the map is made again, so it is measured
   only after the plan of a town, a house's maker or a landmark has changed:
     node tools/world-check.mjs --rule joins (puts the world together), node tools/measure-town-v7.mjs, then the map (make-island-v7, make-map7-extras, make-feet-v7) */
import { readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { deflateRawSync } from 'node:zlib';
import { World } from './world-check.mjs'; import { ROOT, TMP, stamp } from './world-stand.mjs'; import { Grid } from './island-v7/raster.mjs'; import { L0, LS, HN } from './island-v7/land.mjs';
const W = new World(join(TMP, 'world-' + stamp())), G = new Grid(L0, LS, HN), ZS = .8, drawn = G.make(Uint8Array), tall = G.make(Uint32Array), house = G.make(Uint8Array), any = G.make(Uint8Array); let n = 0;
for (const p of W.pieces) {
  const turns = p.src === 'part' && !p.floor; /* (a carousel's floor, a wheel: they are in the way, though they are no wall) */ if (p.soft || p.cat === 'wall' || p.floor === 1 || !(p.src === 'lot' || p.src === 'stand' || turns || p.src === 'prop' && /^cross:/.test(p.key))) continue; n++; const P = p.soup.P;
  for (let o = p.n0 * 9; o < p.n1 * 9; o += 9) {
    const x0 = Math.min(P[o], P[o + 3], P[o + 6]), x1 = Math.max(P[o], P[o + 3], P[o + 6]), z0 = Math.min(P[o + 2], P[o + 5], P[o + 8]), z1 = Math.max(P[o + 2], P[o + 5], P[o + 8]), lo = Math.min(P[o + 1], P[o + 4], P[o + 7]), hi = Math.max(P[o + 1], P[o + 4], P[o + 7]), s0 = W.stand((x0 + x1) / 2, (z0 + z1) / 2);
    if (hi < s0 - 2 || lo > s0 + 3) continue; const m = Math.min(400, Math.max(1, Math.ceil(Math.max(x1 - x0, z1 - z0, hi - lo) / .09)));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v, x = P[o] * w + P[o + 3] * u + P[o + 6] * v, y = P[o + 1] * w + P[o + 4] * u + P[o + 7] * v, z = P[o + 2] * w + P[o + 5] * u + P[o + 8] * v, s = W.stand(x, z); const q = Math.round((y - s) * 10); if (q > 0 && q < 32) { const k = G.idx(x, z / ZS); if (!turns) tall[k] |= 2 ** q; else if (q < 18) any[k] = 1; } }
  }
  if (p.src === 'lot' && p.o && p.o.Q) G.poly(house, p.o.Q.map(([x, z]) => [x, z / ZS]), 1);
}
/* tall: what is drawn over the ground of each square, a bit for every tenth of a unit. Feet begin on free ground and go up a third of a unit at a time, wherever there is room for shin to head */
const free = (b, l) => { for (let q = l + 4; q <= l + 13 && q < 32; q++) if (b >>> q & 1) return false; return true; }, was = G.make(Uint32Array), Q = [];
for (let k = 0; k < tall.length; k++) if (tall[k] & 0x3fffc) any[k] = 1;
for (let k = 0; k < tall.length; k++) if (tall[k] && !free(tall[k], 0)) drawn[k] = 1;
for (let k = HN + 1; k < tall.length - HN - 1; k++) if (!drawn[k] && [1, -1, HN, -HN].some(d => drawn[k + d])) { was[k] |= 1; Q.push([k, 0]); }
/* (whoever keeps to the ground goes round a boat, a table or a plinth: higher than a step it is open only where feet are given a floor, and no more than a shoe's height under what is drawn) */
const floor = (k, m) => { if (m <= 3) return true; const x = G.x(k % HN), z = G.x(k / HN | 0) * ZS, d = W.deck(x, z); return d === d && d - W.ground(x, z) > m / 10 - .22; };
while (Q.length) { const [k, l] = Q.pop(); for (const d of [1, -1, HN, -HN]) { const q = k + d, b = tall[q]; if (q < HN || q >= tall.length - HN || !b) continue; for (let m = Math.max(1, l - 3); m <= Math.min(30, l + 3); m++) if ((b >>> m & 1) && !(b >>> (m + 1) & 1) && !(was[q] >>> m & 1) && free(b, m)) { was[q] |= 2 ** m; if (floor(q, m)) drawn[q] = 0; Q.push([q, m]); } } }
const bits = A => { const b = Buffer.alloc(A.length >> 3); let c = 0; for (let k = 0; k < A.length; k++) if (A[k]) { b[k >> 3] |= 1 << (k & 7); c++; } return [deflateRawSync(b, { level: 9 }).toString('base64'), c]; }, [d, a] = bits(drawn), [h, b] = bits(house), [e, c] = bits(any);
writeFileSync(join(ROOT, 'tools/island-v7/town-drawn.json'), JSON.stringify({ n: HN, l0: L0, size: LS, drawn: d, house: h, any: e }) + '\n'); console.log(`${n} pieces: ${a} squares drawn, ${b} inside houses, ${c} with anything on them, ${((d.length + h.length + e.length) / 1024).toFixed(0)} KB`);
/* The walls of assets/garden/walls-v7.json were measured in the running game once, and houses have moved since: of each line only what there is still something to see of stays (between shin and head, within a hand's breadth) */
{
  const f = join(ROOT, 'assets/garden/walls-v7.json'), L = JSON.parse(readFileSync(f, 'utf8')), S = .2, at = (x, z) => Math.floor(x / S) * 1e4 + Math.floor(z / S), by = new Set(), seen = new Set(), near = (I, x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (I.has(at(x + a * S, z + b * S))) return true; return false; }, along = ([x, z, h, a], t) => [x + Math.cos(a) * t, z - Math.sin(a) * t];
  for (const l of L.lines) for (let t = -l[2]; t <= l[2] + .001; t += Math.min(.1, l[2])) { const [x, z] = along(l, t); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) by.add(at(x + a * S, z + b * S)); }
  for (const p of W.pieces) { const P = p.soup.P; for (let o = p.n0 * 9; o < p.n1 * 9; o += 9) { const m = Math.min(300, Math.max(1, Math.ceil(Math.max(...[0, 1, 2].map(e => Math.max(Math.abs(P[o + e] - P[o + 3 + e]), Math.abs(P[o + e] - P[o + 6 + e]), Math.abs(P[o + 3 + e] - P[o + 6 + e])))) / .15))); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v, x = P[o] * w + P[o + 3] * u + P[o + 6] * v, z = P[o + 2] * w + P[o + 5] * u + P[o + 8] * v, k = at(x, z); if (!by.has(k) || seen.has(k)) continue; const y = P[o + 1] * w + P[o + 4] * u + P[o + 7] * v - W.stand(x, z); if (y > .2 && y < 2.5) seen.add(k); } } }
  const r = v => Math.round(v * 1e3) / 1e3, out = []; let gone = 0; for (const l of L.lines) { const n = Math.max(1, Math.round(l[2] * 2 / .1)), on = Array.from({ length: n + 1 }, (_, i) => near(seen, ...along(l, (i / n * 2 - 1) * l[2]))); if (on.every(Boolean)) { out.push(l); continue; } const runs = []; for (let i = 0; i <= n; i++) if (on[i]) { const q = runs[runs.length - 1]; if (q && i - q[1] <= 3) q[1] = i; else runs.push([i, i]); } let kept = 0; for (const [a, b] of runs) { if (b === a) continue; const t = ((a + b) / n - 1) * l[2], h = (b - a) / n * l[2], [x, z] = along(l, t); out.push([r(x), r(z), r(h), ...l.slice(3)]); kept += h * 2; } gone += l[2] * 2 - kept; }
  if (gone > .05) { console.log(`walls-v7.json: ${L.lines.length} lines, now ${out.length}; ${gone.toFixed(1)} of wall with nothing to see of it are gone`); L.lines = out; writeFileSync(f, JSON.stringify(L).replace(/\],\[/g, '],[') + '\n'); }
}
