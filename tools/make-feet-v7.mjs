#!/usr/bin/env node
// What the player's own feet need beside the map (assets/garden/feet-v7.json), kept out of island-v7.json so that no saved garden's world changes its name:
//   land   where the ground itself lets feet go with no building on it, as what it adds to walk.sdf (half cells, bytes): water, cliffs and the edge of the map only.
//          The buildings stop you by their own models then (src/vale3d/84aa-touch.js, src/app/94-garden-world-6feet.js).
//   foot   what each kind of thing really stands on, for the folk, pets, routes and pages without the 3D (tools/feet-measure.mjs measures the models).
//   node tools/make-feet-v7.mjs      (after tools/make-island-v7.mjs; about 20 seconds)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { buildMap, sheetGrid as g } from './island-v7/build.mjs'; import { pack, unpack, sdfByte } from './island-v7/emit.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url))), read = f => JSON.parse(readFileSync(join(root, f), 'utf8')), M = buildMap(read('assets/garden/island-v5.json'), read('assets/garden/island-v6.json')), { D } = M, { G } = D, SG = g.n;
/* what was shut only because the folk cannot get to it (5: a nook behind a cart, a landing, a landmark's own floor) is open: your own feet are stopped there by what you see, and by nothing else */
/* a hedge (8) stops you by its own leaves, as thick as it is grown (gardenGrown, 94-garden-found-3solid.js); the folk keep further off */
/* the bank right under the edge of a way, of a walk of boards or a pier: what one sees there is the way, and it is no wall (how high one steps the game knows itself) */
const bare = D.bare.slice(); for (const w of D.ways) G.line(w.line, w.w / 2 + .45, k => { if (bare[k] === 2) bare[k] = 0; }); for (let k = 2 * G.n + 2; k < bare.length - 2 * G.n - 2; k++) if (D.deck[k]) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (bare[k + b * G.n + a] === 2) bare[k + b * G.n + a] = 0;
/* the mountain (3) begins where it rises, not on the grass before it: as far as the ground goes on as gently as a path from where one stands, it is ground */
{ const n = G.n, H = D.H, d = 2 * (G.x(1) - G.x(0)), soft = k => Math.hypot((H[k + 1] - H[k - 1]) / d, (H[k + n] - H[k - n]) / (d * .8)) < .7, on = new Uint8Array(n * n), Q = [], go = k => { const i = k % n; if (i > 1 && i < n - 2 && k > 2 * n && k < n * n - 2 * n && bare[k] === 3 && !on[k] && soft(k)) { on[k] = 1; Q.push(k); } };
  for (let k = 2 * n; k < n * n - 2 * n; k++) if (!D.block[k] && k % n > 1 && k % n < n - 2) for (const q of [k + 1, k - 1, k + n, k - n]) go(q); while (Q.length) { const k = Q.pop(); for (const q of [k + 1, k - 1, k + n, k - n]) go(q); }
  for (let k = 0; k < on.length; k++) if (on[k]) bare[k] = 0; }
const map = read('assets/garden/island-v7.json'), walk = unpack((map.data || map).walk.sdf, SG * SG), field = G.sdf(i => !(D.solid[i] && D.block[i] === D.solid[i] || D.block[i] === 5 || D.block[i] === 8 || D.block[i] === 2 || D.block[i] === 3 ? bare[i] : D.block[i])), more = new Uint8Array(SG * SG); let n = 0;
for (let j = 0; j < SG; j++) for (let i = 0; i < SG; i++) { const k = j * SG + i, v = sdfByte(G.at(field, g.x(i), g.x(j))) - walk[k]; if (v > 0) { more[k] = v; n++; } }
const at = join(root, 'tools/island-v7/feet-measured.json'), feet = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : {}, out = { v: 7, land: pack(more), foot: feet.foot || {} }, text = JSON.stringify(out) + '\n';
writeFileSync(join(root, 'assets/garden/feet-v7.json'), text); console.log(`feet-v7.json ${(text.length / 1024).toFixed(0)} KB: ${n} half cells under buildings, ${Object.keys(out.foot).length} kinds measured`);
