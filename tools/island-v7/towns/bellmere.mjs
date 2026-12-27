// BELLMERE: the spa town on the south-west shore of Lake Orrin. People come for the water and stay for the gossip. Format: TOWNS.md.
// The avenue from the station meets the promenade at the lake; the Grand Hotel looks over its rose garden; two stone moles carry the boathouses and the baths, with the steam ferry between them.
import { swell, terrace } from './kit.mjs';
export const id = 'bellmere', name = 'Bellmere', zone = 4, at = [291, 120];
/** This swell was chosen so that the three joins stay where the country expects them. */
export const { bend, unbend, swing, bent } = swell(.7, 9, 'bm2202');
export const poly = [[273.2, 114], [273.6, 95], [287.6, 95], [287.6, 113.8], [288.8, 113.8], [288.8, 100], [292.2, 100], [292.2, 113.8], [294.2, 113.8], [294.2, 101.6], [308.6, 101.6], [308.6, 130.6], [273.2, 130.6]];
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** Level along the lake, then a steady climb south. The hotel stands on level ground cut into the hill, the chapel on a small rise of its own. */
export function height(x, z) {
  if (z < 118) return 6;
  if (x > 276.4 && x < 293.9 && z < 130.25) return mix(6, 7, (z - 118) / 4);
  if (x > 302.7) return z < 120.4 ? mix(6, 6.2, (z - 118) / 2.4) : z < 128.8 ? mix(6.2, 7.2, (z - 120.4) / 2.2) : mix(7.2, 7.6, (z - 128.8) / 1.5);
  return 6 + mix(2.9, 2.6, (x - 288) / 8) * (z - 118) / 12;
}
const A = { look: 'alpine' }, h = (o = {}) => ({ ...A, ...o });
export const STREETS = [
  { id: 'bellmere-avenue', name: 'Avenue of Good Intentions', kind: 'main', w: 5.4, pave: 1, line: [[274, 121], [276.8, 116.9], [278.4, 116]] },
  { id: 'bellmere-promenade', name: 'The Promenade', kind: 'quay', w: 3.6, pave: 0, line: [[277, 116], [290, 116], [303, 116], [305.6, 117.2], [308, 120]] },
  { id: 'bellmere-hill-street', name: 'Second Helping Hill', kind: 'street', w: 4.2, pave: .7, line: [[296, 130], [296, 123], [296, 116]] },
  { id: 'bellmere-boathouse-row', name: 'Boathouse Row', kind: 'lane', w: 4, pave: 0, line: [[280.7, 116], [280.7, 107], [280.7, 96.2]] }];
export const PLACES = [
  { id: 'bellmere-west-mole', name: 'The West Mole', poly: [[274, 95.4], [287.2, 95.4], [287.2, 114.4], [274, 114.4]], floor: 'setts', border: .6 },
  { id: 'bellmere-ferry-pier', name: 'The Ferry Pier', poly: [[289.1, 100.3], [291.9, 100.3], [291.9, 114.4], [289.1, 114.4]], floor: 'boards', border: 0 },
  { id: 'bellmere-baths-mole', name: 'The Baths Terrace', poly: [[294.5, 102], [308.3, 102], [308.3, 118], [306.5, 115.4], [304, 114.4], [294.5, 114.4]], floor: 'flags', border: .5 },
  { id: 'bellmere-rose-garden', name: 'The Rose Garden', poly: [[279.8, 118], [293.7, 118], [293.7, 122], [277.6, 122]], floor: 'lawn', border: 0 },
  { id: 'bellmere-hotel-path', name: 'The Rose Garden', poly: [[283.9, 117.8], [286.7, 117.8], [286.7, 122.1], [283.9, 122.1]], floor: 'gravel', border: 0 },
  { id: 'bellmere-chapel-green', name: 'Chapel Green', poly: [[302.7, 118.6], [304.6, 119], [306.4, 122], [308.2, 122.4], [308.2, 130], [302.7, 130]], floor: 'lawn', border: 0 }];
export const CHANNELS = [];
const H = 'home';
export const ROWS = [
  // Boathouse Row, out on the west mole: boats go in underneath at the back
  terrace('bm-west', [278.6, 114], [278.6, 96.4], 4.2, [[3.6, 'corner-turret', 3, 'casino', 'The Modest Flutter', h({ side: 1 })], [3.5, 'timber', 2, 'tearoom', 'Steeped', h({ terrace: 1 })], [3.5, 'timber', 2, H, 'Oar House', h()], [3.5, 'timber', 3, 'gallery', 'Watered Colours', h()], [3.5, 'warehouse', 2, 'boathouse', 'Row & Regret', h()]], { back: 'canal' }),
  terrace('bm-east', [282.8, 96.4], [282.8, 114], 4.2, [[3.5, 'warehouse', 2, 'boathouse', 'The Swan Garage', h()], [3.5, 'timber', 2, H, 'Dry Socks', h()], [3.5, 'timber', 3, 'flats', 'The Long Convalescence', h({ homes: 2 })], [3.5, 'timber', 3, 'apothecary', 'Dr Fennimore’s Salts', h()], [3.6, 'plaster-arcade', 3, 'tearoom', 'The Second Scone', h({ side: 1, terrace: 1 })]], { back: 'canal' }),
  // the chalets, one step up the hill after another
  terrace('bm-hill', [298.2, 118.3], [298.2, 130], 4.3, [[3.9, 'shop-row', 3, 'sweetshop', 'Doctor’s Orders', h({ side: 1, homes: 2 })], [3.9, 'timber', 3, H, 'Chalet Encore', h({ garden: 1 })], [3.9, 'timber', 3, H, 'Chalet Doubtful', h({ garden: 1 })]])];
export const MARKS = [
  ['grand-hotel', 'grand-hotel', 285.3, 126.2, 180, 'The Grand Hotel Bellmere', [17, 8]], ['baths', 'bellmere-baths', 301.4, 108.2, 0, 'The Spa House', [13, 11]],
  ['winter-garden', 'winter-garden', 290.6, 120, 180, 'The Winter Garden', [5, 3.4]], ['chapel', 'bellmere-chapel', 305.6, 126, 180, 'The Chapel of Saint Orrin', [4, 5.8]]];
export const EDGES = [
  ['quay', [[273.2, 114.2], [274, 114.2], [274, 95.4], [287.2, 95.4], [287.2, 114.2], [289.1, 114.2]]], ['quay', [[291.9, 114.2], [294.5, 114.2], [294.5, 102], [308.3, 102], [308.3, 118]]],
  ['terrace', [[276.4, 123.4], [276.4, 130.25], [293.9, 130.25], [293.9, 122.2]]], ['terrace', [[302.7, 122], [302.7, 130.4]]]];
export const STAIRS = [{ id: 'bellmere-chapel-steps', from: [305.6, 122.6], to: [305.6, 120.3], w: 1.8 }];
const run = (kind, a, b, n) => Array.from({ length: n }, (_, i) => [kind, a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
export const TREES = [['lime', 273.8, 118.2], ['lime', 275.4, 116], ['lime', 276.6, 121], ['lime', 278.4, 118.6], ...run('lime', [282, 118.6], [282, 121.2], 2), ['pine', 303.6, 129.2], ['birch', 303.8, 120.2], ['pine', 307.8, 129.4]];
export const SPOTS = [
  ['bellmere-ferry', 'queue', 290.5, 111, 0, 1.3], ['bellmere-pier-head', 'lookout', 290.5, 101.8, 0, 1.3], ['bellmere-mole-head', 'lookout', 280.7, 96.6, 0, 1.2], ['bellmere-bandstand', 'stage', 293.2, 116.2, 0, 1],
  ['bellmere-roses', 'gathering', 281, 120, 0, 1.6], ['bellmere-tea', 'cafe', 285, 115.2, 0, 1.2], ['bellmere-chapel-view', 'lookout', 304.4, 121.2, 0, 1.1]];
export const JOINS = [{ id: 'south', at: [296, 130], h: 8.6 }, { id: 'west', at: [274, 121], h: 6.6 }, { id: 'east', at: [308, 120], h: 6 }];
