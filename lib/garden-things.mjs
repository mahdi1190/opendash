// Things placed through layout data (20 Nov 2026): a ball, a log seat, a campfire, a telescope ... each a row of a KIND
// (src/app/94-garden-zz-7act-0kinds.js GARDEN_KINDS) that the game gives that kind's affordances, wherever it is put.
// Read from assets/garden/vale-things.json and from a `things` array in any region file (assets/garden/vale-<region>.json),
// so the layout's authors and painters place them, never code. Not part of the saved-world identity: moving a ball does
// not start anyone's garden again. A row: { id, kind, x, y (the foot's middle, cells) | on (a fixed thing's id) + at [dx, dy]
// (cells from that thing's foot middle), w?, h?, front? (the way its front faces, degrees: 90 = towards you), season?, level?, drawn? }.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const thingsRoot = dirname(dirname(fileURLToPath(import.meta.url)));
/** Every placed thing: the shared file first, then each region file's own rows (a region's row wins for the same id). */
export function loadGardenThings(root = thingsRoot) {
  const dir = join(root, 'assets/garden'), out = new Map(), from = [];
  const take = (file) => {
    let d; try { d = JSON.parse(readFileSync(join(dir, file), 'utf8')); } catch (e) { return; }
    const rows = Array.isArray(d) ? d : Array.isArray(d.things) ? d.things : null; if (!rows) return;
    from.push(file);
    for (const r of rows) if (r && typeof r.id === 'string' && typeof r.kind === 'string') out.set(r.id, Object.assign({}, r));
  };
  if (existsSync(join(dir, 'vale-things.json'))) take('vale-things.json');
  let files = []; try { files = readdirSync(dir).filter(f => /^vale-[a-z0-9-]+\.json$/.test(f) && f !== 'vale-things.json').sort(); } catch (e) { files = []; }
  for (const f of files) take(f);
  return { things: [...out.values()], from };
}
/** The high floors as they are built (assets/garden/floors-v7.json; read by src/app/94-garden-world-1map6.js). */
function gardenFloorsJson(root) { try { const d = JSON.parse(readFileSync(join(root, 'assets/garden/floors-v7.json'), 'utf8')); return JSON.stringify({ floors: d.floors || {}, links: d.links || {} }); } catch (e) { return 'null'; } }
/** What stands as drawn and is on no list (assets/garden/walls-v7.json, measured in the game by tools/measure-walls-v7.js): shop fronts, bridge walls, terraces, pillars. */
function gardenWallsJson(root) { try { const d = JSON.parse(readFileSync(join(root, 'assets/garden/walls-v7.json'), 'utf8')); return JSON.stringify({ lines: d.lines || [], dots: d.dots || [], fill: d.fill || [] }); } catch (e) { return 'null'; } }
/** What stops feet where the map's own box does not fit what is drawn (assets/garden/bodies-v7.json, measured by tools/measure-bodies-v7.mjs). kinds: things; grown: trunks and bushes. */
function gardenBodiesJson(root) { try { const d = JSON.parse(readFileSync(join(root, 'assets/garden/bodies-v7.json'), 'utf8')); return JSON.stringify({ kinds: d.kinds || {}, grown: d.grown || {} }); } catch (e) { return 'null'; } }
/** The island as the page gets it: things of its list moved a step to where they can be got at (floors-v7.json {things: {id: [x, y]}}). The file itself, and its fingerprint, stay as they are. */
export function gardenIslandMoved(island, root = thingsRoot) {
  let mv = null; try { mv = JSON.parse(readFileSync(join(root, 'assets/garden/floors-v7.json'), 'utf8')).things; } catch (e) { return island; } const T = island && island.data && island.data.things; if (!mv || !T || !T.rows) return island;
  return { ...island, data: { ...island.data, things: { ...T, rows: T.rows.map(r => (r[5] && mv[r[5]] ? [r[0], mv[r[5]][0], mv[r[5]][1], ...r.slice(3)] : r)) } } };
}
/** The city plan (assets/garden/city-v7.json, made by tools/make-city-v7.mjs): streets, house lots, walls, landmarks. */
function gardenCityJson(root) { try { return readFileSync(join(root, 'assets/garden/city-v7.json'), 'utf8').trim().replace(/</g, '\\u003c'); } catch (e) { return 'null'; } }
/** The rooms under the ground (assets/garden/under-v7.json) and how big what stands in them is (under-sizes.json, measured by tools/under-check.mjs). */
function gardenUnderJson(root) { try { const at = join(root, 'assets/garden'), d = JSON.parse(readFileSync(join(at, 'under-v7.json'), 'utf8')); d.sizes = JSON.parse(readFileSync(join(at, 'under-sizes.json'), 'utf8')); return `window.GardenUnder7=${JSON.stringify(d).replace(/</g, '\\u003c')};`; } catch (e) { return ''; } }
/** What stops feet, beside the map itself (assets/garden/feet-v7.json, made by tools/make-feet-v7.mjs; read by src/app/94-garden-world-1map6.js and -6feet.js). */
function gardenFeetJson(root) { try { return JSON.stringify(JSON.parse(readFileSync(join(root, 'assets/garden/feet-v7.json'), 'utf8'))).replace(/</g, '\\u003c'); } catch (e) { return 'null'; } }
/** Where the picture of the ground lies above or below the feet (assets/garden/tread-v7.json, made by tools/make-tread-v7.mjs; read by src/vale3d/71-map.js). */
function gardenTreadJson(root) { try { return JSON.stringify(JSON.parse(readFileSync(join(root, 'assets/garden/tread-v7.json'), 'utf8'))).replace(/</g, '\\u003c'); } catch (e) { return 'null'; } }
export function gardenThingsScript(root = thingsRoot) {
  const t = loadGardenThings(root);
  return `window.GardenCity7=${gardenCityJson(root)};${gardenUnderJson(root)}window.GardenFloors6=Object.freeze(${gardenFloorsJson(root)});window.GardenWalls7=${gardenWallsJson(root)};window.GardenFeet7=${gardenFeetJson(root)};window.GardenTread7=${gardenTreadJson(root)};window.GardenBodies7=${gardenBodiesJson(root)};window.GardenValeThings=Object.freeze({things:Object.freeze(${JSON.stringify(t.things)}.map(Object.freeze)),from:${JSON.stringify(t.from)}});`;
}
