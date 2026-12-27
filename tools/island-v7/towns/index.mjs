// Every town and village of the map that has a plan. The first city comes first; the others are the files of this folder (see TOWNS.md).
import { existsSync } from 'node:fs'; import * as CITY from '../city.mjs';
export const IDS = ['eastgate', 'orrinbridge', 'sandlings', 'wennaport', 'fleetsmouth', 'bellmere', 'oakhollow', 'abbotsmere', 'pomery', 'overfell', 'skarnfoot', 'vinery', 'tallowend'];
const only = process.env.V7_TOWNS ? process.env.V7_TOWNS.split(',') : null, list = [{ ...CITY, poly: CITY.CITY, zone: 0, first: true }];
for (const id of IDS) { const f = new URL('./' + id + '.mjs', import.meta.url); if ((only && !only.includes(id)) || !existsSync(f)) continue; try { const m = await import(f.href); list.push({ STREETS: [], PLACES: [], CHANNELS: [], ROWS: [], MARKS: [], EDGES: [], STAIRS: [], TREES: [], SPOTS: [], JOINS: [], ...m }); } catch (e) { console.warn('town ' + id + ' cannot be read yet: ' + e.message); } }
export const TOWNS = list;
/** Where the country's roads arrive, in units, with the height: used until a town has its own file. */
const GIVEN = {
  eastgate: { west: [230, 222.2, 2.6], north: [238, 187, 3.4], east: [278, 218, 3.4], south: [244, 241, 2] }, orrinbridge: { north: [312, 136, 4.5], west: [288, 165, 4], south: [318, 187, 2.8], east: [354, 160, 3.6] },
  sandlings: { north: [284, 228, 3], 'north-east': [300, 216, 2.8], west: [262, 243, 1.5], east: [314, 240, 1.6] }, wennaport: { west: [262, 283, 3.4], east: [300, 284, 3.4], south: [281, 289, 5] }, fleetsmouth: { west: [326, 240, 1.4] },
  bellmere: { south: [300, 134, 8.4], west: [273, 117, 6.6], east: [318, 114, 6] }, oakhollow: { south: [102.6, 191, 4.6], east: [119, 178.4, 4.6], 'north-west': [94, 167, 4.8] },
  abbotsmere: { north: [96, 212, 3.6], east: [108, 235, 3], west: [84, 231, 3.4], south: [92, 236, 3] }, pomery: { south: [240, 176, 9.4], north: [239, 154, 9.8], east: [254, 168, 9.6], west: [226, 163, 9.6] },
  overfell: { east: [224, 122.9, 13], west: [196, 120, 13.4], north: [208, 113, 13.8] }, skarnfoot: { south: [166, 108, 17], north: [166, 98, 18.2] }, vinery: { east: [42, 238, 4.6], south: [28, 244, 4] }, tallowend: { west: [238.2, 186.4, 3.4], east: [277.4, 177.6, 3.6], steps: [239.5, 177.2, 8.9] }, greatgarden: { east: [46, 176, 6], south: [30, 201.6, 6] } };
/** A town's join as a spot of the map, in cells: [x, y], with .h */
export const join = (town, id) => { const T = list.find(t => t.id === town), J = T && T.JOINS.find(j => j.id === id), g = GIVEN[town][id]; const [x, z] = J ? T.bend(...J.at) : g, p = [+x.toFixed(2), +(z / .8).toFixed(2)]; Object.defineProperty(p, 'h', { value: J ? T.height(...J.at) : g[2] }); JOINED.push(p); return p; };
export const JOINED = [];
