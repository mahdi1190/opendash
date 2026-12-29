/* Works out which try of its plan is the best for every room of the city, and writes it down: src/vale3d/67b-city-3tries.js. The game then plans a room once, at the same cost for every room, and the
   same for everybody. Run it after a change to how rooms are planned (67b-city-3*.js, 67b-city-1things.js) or to who lives where; a room whose recipe has changed is not in the file by its new key and is tried in the game.
     node tools/make-room-tries.mjs            writes the file (half a minute)
       --check   writes nothing; exit code 1 when the file is not what it would write */
import fs from 'node:fs'; import path from 'node:path'; import { insides, ROOT } from './inside-stand.mjs';
const F = path.join(ROOT, 'src/vale3d/67b-city-3tries.js'), G = insides(); await new Promise(r => setTimeout(r, 50)); const { V, run } = G, C = V.rooms3, by = new Map(); let n = 0;
C.TRIES = null; C.planOf = (spec) => { by.set(C.planKey(spec), C.planTry(spec)); n++; return {}; };
const H = run('cityHomes()'), ids = H.map(h => h.id); for (const lot of new Set(H.map(h => h.lot))) if (run('cityRoomRow')('stair-' + lot)) ids.push('stair-' + lot); for (const r of run('[...inrAll().values()]')) { const h = run('inrHome')(r.id); if (h) ids.push(h.id); }
for (const id of ids) try { run('cityRoomPlan')(id); } catch (e) { console.log('not planned: ' + id + ' ' + e.message); }
const groups = []; for (const [k, i] of by) (groups[i] = groups[i] || []).push(k); const out = `/* MADE BY node tools/make-room-tries.mjs, not by hand: which try of its plan is the best for a room, by all it is made from (C.planKey). Read by C.planOf in 67b-city-3plans.js. */\n{\n  const M = V.rooms3.TRIES = new Map();\n${groups.map((L, i) => L ? `  for (const k of '${L.sort().join(' ')}'.split(' ')) M.set(k, ${i});\n` : '').join('')}}\n`;
const same = fs.existsSync(F) && fs.readFileSync(F, 'utf8') === out; console.log(`${ids.length} rooms, ${n} worked out, ${by.size} recipes; tries ${groups.map((L, i) => i + ': ' + (L ? L.length : 0)).join(', ')}; ${same ? 'the file stands' : process.argv.includes('--check') ? 'THE FILE IS OLD: node tools/make-room-tries.mjs' : 'written'}`);
if (!same) { if (process.argv.includes('--check')) process.exit(1); fs.writeFileSync(F, out); }
