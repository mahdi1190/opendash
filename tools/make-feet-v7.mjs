#!/usr/bin/env node
// What the player's own feet need beside the map (assets/garden/feet-v7.json), kept out of island-v7.json so that no saved garden's world changes its name:
//   land   where the ground itself lets feet go with no building on it, as what it adds to walk.sdf (half cells, bytes): water, cliffs and the edge of the map only.
//          The buildings stop you by their own models then (src/vale3d/84aa-touch.js, src/app/94-garden-world-6feet.js).
//   foot   what each kind of thing really stands on, for the folk, pets, routes and pages without the 3D (tools/feet-measure.mjs measures the models).
//   node tools/make-feet-v7.mjs      (after tools/make-island-v7.mjs; about 20 seconds)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { inBox, ZS } from './island-v7/place.mjs'; import { buildMap, sheetGrid as g } from './island-v7/build.mjs'; import { pack, unpack, sdfByte } from './island-v7/emit.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url))), read = f => JSON.parse(readFileSync(join(root, f), 'utf8')), M = buildMap(read('assets/garden/island-v5.json'), read('assets/garden/island-v6.json')), { D } = M, { G } = D, SG = g.n;
/* what was shut only because nobody could get to it: under a thing that stands there, it is the thing that shuts it */
const under = new Uint8Array(D.block.length); for (const r of M.S.rows) { if (r.layer || r.k.body === 'none') continue; const b = r.box, R = Math.hypot(b.hx, b.hz) + 1; for (let j = Math.floor(G.px(b.z / ZS - R / ZS)); j <= G.px(b.z / ZS + R / ZS); j++) for (let i = Math.floor(G.px(b.x - R)); i <= G.px(b.x + R); i++) if (i >= 0 && j >= 0 && i < G.n && j < G.n && inBox(b, G.x(i), G.x(j), .6)) under[j * G.n + i] = 1; }
/* (and in a landmark, a bandstand or an open shed, whose own walls and rails are what stops you) */
for (const m of read('assets/garden/city-v7.json').marks) { if (!m.foot) continue; const t = -(m.turn || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), hx = m.foot[0] / 2 + .3, hz = m.foot[1] / 2 + .3, R = Math.hypot(hx, hz), X = m.at[0], Z = m.at[1] * ZS; for (let j = Math.floor(G.px((Z - R) / ZS)); j <= G.px((Z + R) / ZS); j++) for (let i = Math.floor(G.px(X - R)); i <= G.px(X + R); i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const dx = G.x(i) - X, dz = G.x(j) * ZS - Z; if (Math.abs(dx * c - dz * s) <= hx && Math.abs(dx * s + dz * c) <= hz) under[j * G.n + i] = 1; } }
const map = read('assets/garden/island-v7.json'), walk = unpack((map.data || map).walk.sdf, SG * SG), field = G.sdf(i => !(D.solid[i] && D.block[i] === D.solid[i] || D.block[i] === 5 && under[i] ? D.bare[i] : D.block[i])), more = new Uint8Array(SG * SG); let n = 0;
for (let j = 0; j < SG; j++) for (let i = 0; i < SG; i++) { const k = j * SG + i, v = sdfByte(G.at(field, g.x(i), g.x(j))) - walk[k]; if (v > 0) { more[k] = v; n++; } }
const at = join(root, 'tools/island-v7/feet-measured.json'), feet = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : {}, out = { v: 7, land: pack(more), foot: feet.foot || {} }, text = JSON.stringify(out) + '\n';
writeFileSync(join(root, 'assets/garden/feet-v7.json'), text); console.log(`feet-v7.json ${(text.length / 1024).toFixed(0)} KB: ${n} half cells under buildings, ${Object.keys(out.foot).length} kinds measured`);
