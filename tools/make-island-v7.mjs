#!/usr/bin/env node
// Makes the vale's map (layout 7) from the description in tools/island-v7: plan.mjs (land, water, ways), city.mjs and towns/ (every town), things.mjs, country/ and layers.mjs (what stands there).
// Writes nothing while any hard rule is broken; prints each offender by id and place.   node tools/make-island-v7.mjs [--draw folder] [--force] (--force writes all the same: only while building)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { buildMap } from './island-v7/build.mjs'; import { rules, report } from './island-v7/rules.mjs'; import { emit } from './island-v7/emit.mjs'; import { emitCity } from './island-v7/cityemit.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url))), read = f => JSON.parse(readFileSync(join(root, 'assets/garden/' + f), 'utf8')), V5 = read('island-v5.json'), V6 = read('island-v6.json'), t = Date.now(), M = buildMap(V5, V6), force = process.argv.includes('--force');
const dr = process.argv.indexOf('--draw'); if (dr > 0) { const { drawMap } = await import('./island-v7/draw.mjs'); mkdirSync(process.argv[dr + 1], { recursive: true }); drawMap(M, process.argv[dr + 1]); }
const C = emitCity(M.D); for (const b of C.bad) console.log('city: ' + b);
if (report(rules(M, V5)) && !force) { console.log('Nothing written.'); process.exit(1); }
const { data, bin } = emit(M, V5, V6, C.city), json = JSON.stringify(data) + '\n', put = (f, d) => writeFileSync(join(root, 'assets/garden/' + f), d); put('island-v7.json', json); put('island-v7-fields.bin', bin); put('city-v7.json', JSON.stringify(C.city) + '\n');
// the saved-world identity follows the file
const sha = createHash('sha256').update(json).digest('hex'), pin = (f, re, to) => { const p = join(root, f), s = readFileSync(p, 'utf8'); if (!re.test(s)) { console.log('No identity to pin in ' + f + ' yet'); return; } writeFileSync(p, s.replace(re, to)); };
pin('lib/garden-island.mjs', /GARDEN_VALE_SHA256='[0-9a-f]{64}'(?=;?\/\*7\*\/)/, `GARDEN_VALE_SHA256='${sha}'`); pin('lib/garden-island-identity.mjs', /GARDEN_EXPANDED_WORLD=Object\.freeze\(\[7,'[0-9a-f]{24}'\]\)/, `GARDEN_EXPANDED_WORLD=Object.freeze([7,'${sha.slice(0, 24)}'])`);
console.log(`island-v7.json ${(json.length / 1024).toFixed(0)} KB, fields ${(bin.length / 1024).toFixed(0)} KB, city ${C.city.lots.length} lots in ${C.city.towns.length} towns, sha256 ${sha}, ${((Date.now() - t) / 1000).toFixed(1)} s`);
const sz = Object.entries(data).map(([k, v]) => [k, JSON.stringify(v).length]).sort((a, b) => b[1] - a[1]).slice(0, 9); console.log(sz.map(([k, v]) => k + ' ' + (v / 1024).toFixed(0)).join(', '));
