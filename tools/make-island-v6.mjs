#!/usr/bin/env node
// Makes the vale's map (layout 6) from the description in tools/island-v6/plan.mjs, things.mjs and layers.mjs.
// Writes nothing while any hard rule is broken; prints each offender by id and place.   node tools/make-island-v6.mjs [--draw folder]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { buildMap } from './island-v6/build.mjs'; import { rules, report } from './island-v6/rules.mjs'; import { emit } from './island-v6/emit.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url))), V5 = JSON.parse(readFileSync(join(root, 'assets/garden/island-v5.json'), 'utf8')), t = Date.now(), M = buildMap(V5);
if (report(rules(M, V5))) { console.log('Nothing written.'); process.exit(1); }
const { data, bin } = emit(M, V5), json = JSON.stringify(data) + '\n'; writeFileSync(join(root, 'assets/garden/island-v6.json'), json); writeFileSync(join(root, 'assets/garden/island-v6-fields.bin'), bin);
// the saved-world identity follows the file
const sha = createHash('sha256').update(json).digest('hex'), pin = (f, re, to) => { const p = join(root, f), s = readFileSync(p, 'utf8'); if (!re.test(s)) throw new Error('No identity to pin in ' + f); writeFileSync(p, s.replace(re, to)); };
pin('lib/garden-island.mjs', /GARDEN_VALE_SHA256='[0-9a-f]{64}'/, `GARDEN_VALE_SHA256='${sha}'`); pin('lib/garden-island-identity.mjs', /GARDEN_EXPANDED_WORLD=Object\.freeze\(\[6,'[0-9a-f]{24}'\]\)/, `GARDEN_EXPANDED_WORLD=Object.freeze([6,'${sha.slice(0, 24)}'])`);
console.log(`island-v6.json ${(json.length / 1024).toFixed(0)} KB, fields ${(bin.length / 1024).toFixed(0)} KB, sha256 ${sha}, ${((Date.now() - t) / 1000).toFixed(1)} s`);
const sz = Object.entries(data).map(([k, v]) => [k, JSON.stringify(v).length]).sort((a, b) => b[1] - a[1]).slice(0, 9); console.log(sz.map(([k, v]) => k + ' ' + (v / 1024).toFixed(0)).join(', '));
const dr = process.argv.indexOf('--draw'); if (dr > 0) { const { drawMap } = await import('./island-v6/draw.mjs'); mkdirSync(process.argv[dr + 1], { recursive: true }); drawMap(M, process.argv[dr + 1]); }
