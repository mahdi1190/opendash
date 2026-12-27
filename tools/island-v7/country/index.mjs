// The gardens, fields, woods and wild places between the towns, each planned by hand in its own file of this folder (see COUNTRY.md). Units of the map: x east, z south (z = cells * 0.8).
import { existsSync } from 'node:fs'; import { ZS } from '../city.mjs';
export const IDS = ['greatgarden', 'vineyard', 'fields', 'lake', 'skarn', 'woods', 'shores', 'rides'];
const only = process.env.V7_COUNTRY ? process.env.V7_COUNTRY.split(',') : null, list = []; for (const id of IDS) { if (only && !only.includes(id)) continue; const f = new URL('./' + id + '.mjs', import.meta.url); if (!existsSync(f)) continue; try { const m = await import(f.href); list.push({ id, PATHS: [], PLACES: [], MARKS: [], THINGS: [], TREES: [], PLANTS: [], WOODS: [], SPOTS: [], ...m }); } catch (e) { console.warn('country ' + id + ' cannot be read yet: ' + e.message); } }
export const COUNTRY = list, cell = p => [+p[0].toFixed(2), +(p[1] / ZS).toFixed(2)];
/** Their paths as the plan's ways (cells). */
export const PATHS = list.flatMap(c => c.PATHS.map(p => ({ id: p.id, tier: p.tier || 'trail', w: p.w || 1.6, pts: p.line.map(cell), ...(p.closed ? { closed: 1 } : {}), ...(p.steps ? { steps: 1 } : {}), ...(p.s ? { s: p.s } : {}) })));
/** What of the planting stops the feet, and how thick it is (units). */
export const FIRM = { hedge: .6, 'yew-hedge': .45, espalier: .3 };
