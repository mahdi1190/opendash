#!/usr/bin/env node
/* FACES THE RIGHT WAY OUT: a triangle is drawn from one side only. Where its winding says the other side than its own corners (the normals), it is not there for who looks at it, and one sees into the
   thing from behind (the ridge tiles of every house were so, for weeks). Counted by kind on the world as it is drawn: how much of it is turned in, with a place to go and look.
   node tools/faces-check.mjs [--dir a built world] [--least .02] [--all] [--json f]     (a few seconds, after tools/world-check.mjs has put the world together) */
import { looked, ownWorld } from './looked.mjs'; import fs from 'node:fs'; import { TMP, stamp, readWorld } from './world-stand.mjs';
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; }, least = +(arg('least') || .02), W = readWorld(ownWorld(TMP, stamp, arg('dir'))), K = new Map(); let all = 0;
for (const p of W.pieces) { const P = p.soup.P, E = p.soup.E, k = (p.src || '') + ' ' + p.kind; let q = K.get(k); if (!q) K.set(k, q = { kind: p.kind, src: p.src, n: 0, bad: 0, area: 0, turned: 0, at: null, worst: 0 }); let mine = 0;
  for (let t = p.n0; t < p.n1; t++) { const o = t * 9, ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2], a = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; if (!(E[t] & 1)) continue; all++; q.n++; q.area += a; if (E[t] & 4) { q.bad++; q.turned += a; mine += a; } }
  if (mine > q.worst) { q.worst = mine; q.at = p.id + ' ' + p.x.toFixed(1) + ',' + (p.z / .8).toFixed(1); } }
const L = [...K.values()].filter(q => q.turned > least).sort((a, b) => b.turned - a.turned); looked(W.pieces.length, 'things that stand on the map'); looked(all, 'faces'); process.exitCode = L.length ? 1 : 0;
console.log(L.length + ' kinds with faces turned in'); for (const q of L.slice(0, process.argv.includes('--all') ? 1e9 : 40)) console.log('  ' + q.kind.padEnd(26) + String(q.src).padEnd(9) + ('turned in ' + q.turned.toFixed(2)).padEnd(20) + (100 * q.turned / q.area).toFixed(1).padStart(5) + '%  ' + String(q.bad).padStart(6) + ' faces   most at ' + q.at);
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(L));
