#!/usr/bin/env node
// The real feet of the map's things, from their models, into tools/island-v7/feet-measured.json (then: node tools/make-feet-v7.mjs).
//   node tools/feet-measure.mjs <measured.json>      the file: { out: { kind: { foot, body, got: [x0, x1, z0, z1] or null, r } } }, taken in the page (the part of each model between knee and head)
// A foot only ever becomes smaller here, or a hand's width larger: the map's ways were laid round the old ones.
import { readFileSync, writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url))), all = JSON.parse(readFileSync(process.argv[2], 'utf8')).out, foot = {}, r2 = v => +v.toFixed(2);
for (const [kind, q] of Object.entries(all)) {
  if (/^(viaduct|gate)-/.test(kind)) continue; const f = q.foot, g = q.got; if (!g) { foot[kind] = 0; continue; }
  const n = [Math.max(f[0] - .12, g[0]), Math.min(f[1] + .12, g[1]), Math.max(f[2] - .12, g[2]), Math.min(f[3] + .12, g[3])].map(r2); if (n[1] - n[0] < .08) { const m = (n[0] + n[1]) / 2; n[0] = r2(m - .04); n[1] = r2(m + .04); } if (n[3] - n[2] < .08) { const m = (n[2] + n[3]) / 2; n[2] = r2(m - .04); n[3] = r2(m + .04); }
  if (Math.max(...n.map((v, i) => Math.abs(v - f[i]))) > .08) foot[kind] = n;
}
writeFileSync(join(root, 'tools/island-v7/feet-measured.json'), JSON.stringify({ v: 7, foot }).replace(/("[a-z0-9-]+":(?:\[|0))/g, '\n$1') + '\n'); console.log(Object.keys(foot).length + ' kinds of ' + Object.keys(all).length + ' corrected');
