// tools/winter-audit.mjs - a dev tool for the winter drop (not a test): on the loaded layout (or a layout json given as the first argument)
// it prints the still waters that freeze in winter (gardenStillWaters, the game's own rule from 94-garden-zz-2season.js), their ice, the
// open water and the holes, whether each bears a skater (GARDEN_WINTER.stillMin), and where the winter's placed rows
// (assets/garden/vale-winter.json) lie: the bank a water-edge kind is laid on (gardenKindSnap), and what it would stand on.
// Usage: node tools/winter-audit.mjs [path/to/layout.json]
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gardenIsland } from '../lib/garden-island.mjs';
import { loadGardenThings } from '../lib/garden-things.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), APP = join(ROOT, 'src', 'app');
const read = (f) => readFileSync(join(APP, f), 'utf8');
const layout = process.argv[2] ? { ...gardenIsland, data: JSON.parse(readFileSync(process.argv[2], 'utf8')) } : gardenIsland;
// the still-water rule as the game has it: GTG_ICE, its cache and gardenStillWaters, cut from the season file (its other top-level code needs a page)
const season = read('94-garden-zz-2season.js'), a = season.indexOf('const GTG_ICE'), b = season.indexOf('function gardenIceSet');
if (a < 0 || b < a) { console.error('winter-audit: gardenStillWaters not found in 94-garden-zz-2season.js'); process.exit(1); }
const things = loadGardenThings(ROOT).things;
const src = ['94-garden-0catalog.js', '94-garden-0island.js', '94-garden-0shore.js', '94-garden-zz-7act-0kinds.js', '94-garden-zz-8winter-0rules.js'].map(read).join('\n') + '\n' + season.slice(a, b);
const R = new Function('GardenIslandLayout', 'window', `"use strict";\n${src}\nfunction gardenThingsPlaced() { return window.GardenValeThings.things; }\nreturn { GARDEN_WORLD, GARDEN_WINTER, gardenStillWaters, gardenIslandBaseCell, gardenIslandData, gardenKindSnap, GARDEN_KINDS, gardenIslandActive: typeof gardenIslandActive === 'function' ? gardenIslandActive : null };`)(layout, { GardenValeThings: { things } });
const D = R.gardenIslandData(), W = R.GARDEN_WORLD, G = R.GARDEN_WINTER;
console.log(`layout ${D.id} (${W.cols} x ${W.rows}); still water bears a skater from ${G.stillMin} frozen cells`);
const list = R.gardenStillWaters();
let total = 0;
for (const w of list) {
  total += w.ice.length;
  const open = w.cells.length - w.ice.length - w.holes.length;
  console.log(`  ${w.id.padEnd(16)} ${String(w.name).padEnd(22)} cells ${String(w.cells.length).padStart(4)}  ice ${String(w.ice.length).padStart(4)}  open ${String(open).padStart(3)}  holes ${w.holes.length}  ${w.ice.length >= G.stillMin ? 'bears skaters' : 'too small to skate (pets slide)'}`);
}
console.log(`ice cells in all: ${total} (the whole map is ${W.cols * W.rows})`);
const wet = (x, y) => { const c = R.gardenIslandBaseCell(x, y); return !!(c && (c.freshwater || c.ocean)); };
const winter = things.filter(t => /^gw-/.test(String(t.id)));
for (const t of winter) {
  const K = R.GARDEN_KINDS[t.kind]; if (!K) { console.log(`  row ${t.id}: kind ${t.kind} is not known`); continue; }
  let x = Number(t.x), y = Number(t.y), note = '';
  if (K.ground === 'water-edge') { const s = R.gardenKindSnap(t.kind, x, y, Number(t.w) || K.w, wet, t.front); if (!s) { console.log(`  row ${t.id}: no bank within 4 cells`); continue; } note = s.moved ? ` (laid on the bank at ${s.x}, ${s.y}, facing ${s.front})` : ` (on the bank, facing ${s.front})`; x = s.x; y = s.y; }
  const under = [], hw = (Number(t.w) || K.w || 1) / 2;
  for (const [px, py] of [[x, y - 0.1], [x - hw * 0.85, y - 0.1], [x + hw * 0.85, y - 0.1]]) { const c = R.gardenIslandBaseCell(px, py); if (!c || !c.land) under.push('off the land'); else { if (c.route) under.push('path ' + c.route); if (c.staticId) under.push('on ' + c.staticId); if (c.solid) under.push('rock or wall'); if (c.freshwater || c.ocean) under.push('water'); } }
  console.log(`  row ${t.id} (${t.kind}${t.season ? ', ' + t.season : ''}) at ${x}, ${y}${note}: ${under.length ? 'stands on ' + [...new Set(under)].join(', ') : 'clear ground'}`);
}
