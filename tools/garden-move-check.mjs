#!/usr/bin/env node
// Brings made-up and broken gardens of other maps onto this one (lib/garden-move.mjs): nothing you own may be missing, the server must take the result, an old
// page must not write the old garden back, and nothing may ever throw. All data here is made up.   node tools/garden-move-check.mjs
import { gardenIsland } from '../lib/garden-island.mjs'; import { gardenMoveToVale, gardenMoveLost } from '../lib/garden-move.mjs';
import { looked } from './looked.mjs'; import { fenceGardenUiWrite } from '../lib/garden-world-fence.mjs'; import { GARDEN_EXPANDED_WORLD, GARDEN_EARLIER_WORLDS } from '../lib/garden-island-identity.mjs';
const V = gardenIsland.data.world.v, lh = gardenIsland.fingerprint, now = [V, lh]; let bad = 0, n = 0; const no = (w, t) => { bad++; console.log('  WRONG: ' + w + ': ' + t); };
const make = (v, tag) => ({ v: 1, since: '2026-05-01', seen: { world: v, ...(tag ? { worldLayout: tag } : {}), fresh: 1 },
  plants: { heart: { p: 'heart-oak', x: 1, y: 1, t: 5 }, a: { p: 'daisy', x: 9, y: 9, t: 7, g: 3 }, b: { p: 'not-known-here', x: 2, y: 2 }, c: { p: 'tulip', x: 1, y: 1, _packed: 3 } }, decor: { d: { d: 'bench', x: 4, y: 4, r: 1 } },
  led: { l1: { d: '2026-05-02', k: 'b', c: 40, i: { 'land:lc-front-bed': 1 } } }, bank: {}, fl: { roach: { n: 3 } }, disc: { daisy: 1 }, house: { rooms: { hall: { paper: 'oak' } } }, dr: { hoe: { i: 'hoe', x: 15, y: 15 } }, wi: { sk: { k: '0,1,1' } },
  wd: { 'feature.place.well': [3, 5, 5], 'gw.md.m': { fx: 1, fy: 1 }, 'done.1': 1, 'fa.plan': 1 }, dz: { cur: 'a', lay: { a: { n: 'Mine', d: { p: [], g: [['grass', 9, 2]], m: [], c: [] }, island: [v, tag] } } } });
for (const [v, tag] of [[1, null], [2, null], ...GARDEN_EARLIER_WORLDS, [V, 'f'.repeat(24)]]) {
  n++; const g = make(v, tag), before = JSON.stringify(g), w = v + ' ' + tag, r = gardenMoveToVale(g, gardenIsland); if (!r) { no(w, 'did not move'); continue; } const b = r.garden;
  if (JSON.stringify(g) !== before) no(w, 'the old garden was written on'); if (JSON.stringify(gardenMoveToVale(JSON.parse(before), gardenIsland).garden) !== JSON.stringify(b)) no(w, 'a second device gets another garden');
  if (gardenMoveToVale(b, gardenIsland)) no(w, 'it would move twice'); const lost = gardenMoveLost(g, b); if (lost.length) no(w, 'lost ' + lost);
  if (r.counts.packed !== 3 || b.plants.a._packed !== 3 || b.plants.a.g !== 3 || b.plants.heart._packed || b.led.l1.c !== 40 || b.house.rooms.hall.paper !== 'oak' || b.wd['done.1'] !== 1 || Object.keys(b.wd).length !== 1 || Object.keys(b.dz.lay).length) no(w, JSON.stringify(b));
  const f = fenceGardenUiWrite({ garden: g }, { garden: b }, now, now); if (!f.moved) no(w, 'the server would not take it'); const h = fenceGardenUiWrite({ garden: b }, { garden: g }, tag ? [v, tag] : null, now); if (!h.held) no(w, 'an old page could write the old garden back');
}
const fresh = { since: '2026-12-28', seen: { world: V, worldLayout: lh }, plants: {} };
for (const g of [null, 7, 'x', [], {}, { seen: 1 }, { since: '', plants: 4 }, { since: '2026-01-01', seen: 'x', plants: [1, 2], decor: 'y', wd: 3, dz: { lay: 5 }, dr: 'q', wi: 8 }, { since: '2026-01-01', seen: { world: 5 }, plants: { a: null, b: 3 } }, { seen: { world: 5 }, plants: { a: { p: 'daisy' } } }]) {
  n++; let r; try { r = gardenMoveToVale(g, gardenIsland); } catch (e) { no('broken ' + JSON.stringify(g), 'threw ' + e.message); continue; } const next = r ? r.garden : fresh, f = fenceGardenUiWrite({ garden: g }, { garden: next }, now, now); if (f.held) no('broken ' + JSON.stringify(g), 'the server would not take the garden that replaces it');
}
if (gardenMoveToVale(fresh, gardenIsland)) no('fresh', 'a garden of this map was moved'); const later = make(V + 1, 'a'.repeat(24)); if (gardenMoveToVale(later, gardenIsland) || !fenceGardenUiWrite({ garden: later }, { garden: fresh }, now, now).held) no('later', 'a garden of a later version was touched');
looked(n, 'made-up gardens'); looked(GARDEN_EARLIER_WORLDS.length || Object.keys(GARDEN_EARLIER_WORLDS).length, 'earlier maps'); console.log(bad ? bad + ' WRONG' : 'all well'); process.exit(bad ? 1 : 0);
