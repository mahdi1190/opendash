// BELLMERE: the spa town on the south-west shore of Lake Orrin. People come for the water and stay for the gossip. Format: TOWNS.md.
// One idea: open water in front. The avenue from the station brings you to the promenade, where the Grand Hotel and the Spa House stand side by side, facing the lake; the boathouses close its east end.
// Between them Second Helping Hill climbs from the steamer pier, crossing two lanes of chalets, each looking out over the roofs of the one below.
import { swell, terrace } from './kit.mjs';
export const id = 'bellmere', name = 'Bellmere', zone = 4, at = [295, 121];
/** This swell was chosen so that the three joins and the shore stay where the country expects them. */
export const { bend, unbend, swing, bent } = swell(.5, 9, 'bm4121');
/** Only the land: the pier and the jetty stand in the lake, outside this line. */
export const poly = [[272.8, 107.5], [318.6, 107.5], [318.6, 134.2], [272.8, 134.2]];
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** Level along the lake, then a steady climb south. The hotel and the Spa House stand on level ground cut into the hill (terrace walls behind them). */
export function height(x, z) {
  if (z < 111.4) return 6;
  if (z < 118.9 && ((x > 276.8 && x < 293.3) || (x > 297.3 && x < 306.7))) return 6.1;
  return 6 + 2.8 * (z - 111.4) / 22.6 - .35 * mix(1, 0, (Math.abs(x - 300) - 2) / 8) * mix(0, 1, (z - 119) / 14);
}
const h = (o = {}) => ({ look: 'alpine', ...o });
export const STREETS = [
  { id: 'bellmere-avenue', name: 'Avenue of Good Intentions', kind: 'main', w: 4.8, pave: 1, line: [[273, 117], [273.6, 112.8], [275, 109.5]] },
  { id: 'bellmere-promenade', name: 'The Promenade', kind: 'quay', w: 3.6, pave: 0, line: [[274, 109.5], [290, 109.5], [307.2, 109.5], [309.4, 111.6], [311.4, 113.3], [318, 114]] },
  { id: 'bellmere-hill', name: 'Second Helping Hill', kind: 'street', w: 4.2, pave: .7, line: [[300, 134], [299.8, 130.4], [296.6, 126.2], [295.3, 122], [295.3, 109.5]] },
  { id: 'bellmere-backstairs', name: 'Backstairs Lane', kind: 'lane', w: 3.4, pave: 0, line: [[273, 117], [273.7, 119.4], [276, 120.5], [295.3, 120.5], [316.6, 120.5]] },
  { id: 'bellmere-upper', name: 'Overlook Lane', kind: 'lane', w: 3.4, pave: 0, line: [[274, 127.7], [286, 127.7], [298, 127.7], [308, 127.7], [317, 127.7]] }];
export const PLACES = [
  { id: 'bellmere-rose-garden', name: 'The Rose Garden', poly: [[307, 112.8], [309.6, 114.9], [313.7, 115.7], [313.7, 118.6], [307, 118.6]], floor: 'lawn', border: 0 },
  { id: 'bellmere-chapel-yard', name: 'Chapel Yard', poly: [[313.7, 115.6], [318, 115.9], [318, 122], [313.7, 118.6]], floor: 'gravel', border: 0 },
  { id: 'bellmere-pier-place', name: 'The Pier Gate', poly: [[292.4, 107.7], [298.2, 107.7], [298.2, 111.3], [292.4, 111.3]], floor: 'flags', border: .3 },
  { id: 'bellmere-west-view', name: 'Regret Point', poly: [[273, 126], [274.6, 126], [274.6, 129.3], [273, 129.3]], floor: 'gravel', border: 0 },
  { id: 'bellmere-east-view', name: 'Relief Point', poly: [[316.6, 126], [318.2, 126], [318.2, 129.3], [316.6, 129.3]], floor: 'gravel', border: 0 },
  { id: 'bellmere-jetty', name: 'The Bathing Jetty', poly: [[301.3, 107.8], [301.3, 103.6], [300.2, 103.6], [300.2, 101.6], [303.8, 101.6], [303.8, 103.6], [302.7, 103.6], [302.7, 107.8]], floor: 'boards', border: 0 }];
export const CHANNELS = [];
const H = 'home', F = 'flats';
export const ROWS = [
  // the boathouses at the quiet end of the promenade, their slips straight into the lake
  terrace('bm-boat', [311.1, 111.2], [318, 111.3], 3.5, [[3.7, 'warehouse', 2, 'boathouse', 'Row & Regret', h()], [3.6, 'warehouse', 2, 'boathouse', 'The Swan Garage', h()]], { back: 'front' }),
  // Backstairs Lane: what the guests are not told about, and where they all end up
  terrace('bm-1w', [293.2, 122.3], [273.1, 122.3], 3.8, [[3.6, 'corner-turret', 3, 'casino', 'The Modest Flutter', h({ side: 1 })], [3.3, 'timber', 3, 'tearoom', 'Steeped', h({ homes: 2 })], [3.3, 'timber', 3, H, '', h({ passage: 1 })], [3.3, 'timber', 3, F, 'The Long Convalescence', h({ homes: 3 })], [3.3, 'timber', 3, 'herbalist', 'Nettle & Hush', h({ homes: 2 })], [3.4, 'plaster-arcade', 1, 'pavilion', 'The Winter Garden', h({ homes: 0 })]], { back: 'front' }),
  terrace('bm-1e', [317.9, 122.3], [298.9, 122.3], 3.8, [[3.8, 'timber', 3, H, 'Chalet Encore', h()], [3.8, 'timber', 3, 'gallery', 'Watered Colours', h({ homes: 2 })], [3.7, 'timber', 3, F, '', h({ homes: 2 })], [3.7, 'timber', 3, 'tearoom', 'The Second Scone', h({ homes: 2 })], [3.9, 'corner-turret', 3, 'apothecary', 'Dr Fennimore’s Salts', h({ side: 1, homes: 2 })]], { back: 'front' }),
  // Overlook Lane: the chalets with the best view in the valley, and they will tell you so
  terrace('bm-2w', [297.2, 129.5], [274.3, 129.5], 3.9, [[3.5, 'timber', 3, 'inn', 'The Dry Sauna', h({ side: 1 })], [3.4, 'timber', 3, H, 'Chalet Doubtful', h()], [3.4, 'timber', 3, H, 'Chalet Sans Regret', h()], [3.4, 'timber', 3, F, '', h({ homes: 2 })], [3.4, 'timber', 3, H, 'Dry Socks', h()], [3.4, 'timber', 3, H, 'Chalet Otherwise', h()], [3.4, 'timber', 2, 'beekeeper', 'Hum', h()]]),
  terrace('bm-2e', [317.9, 129.5], [302.3, 129.5], 3.9, [[3.9, 'timber', 3, H, 'Last Chalet', h()], [3.9, 'timber', 3, H, 'Last Chalet But One', h()], [3.9, 'timber', 3, F, '', h({ homes: 2 })], [3.9, 'timber', 3, 'bakery', 'The Forbidden Bun', h({ side: 1, homes: 2 })]])];
export const MARKS = [
  ['grand-hotel', 'grand-hotel', 285.2, 115, 180, 'The Grand Hotel Bellmere', [16, 7]], ['spa-house', 'bellmere-baths', 302, 115, 180, 'The Spa House', [9, 7]],
  ['chapel', 'bellmere-chapel', 316, 117.15, 90, 'The Chapel of Second Opinions', [3, 3.8]],
  ...[0, 1, 2].map(i => ['pier-deck', 'steamer-pier-' + (i + 1), 295.3, 105.5 - i * 4.06, 0, 'The Steamer Pier', [3.4, 4]])];
export const EDGES = [
  ['quay', [[272.8, 107.6], [293.6, 107.6]]], ['quay', [[297, 107.6], [301.3, 107.6]]], ['quay', [[302.7, 107.6], [318.6, 107.6]]],
  ['terrace', [[277, 113.4], [277, 118.7], [293.25, 118.7], [293.25, 113.4]]], ['terrace', [[297.35, 113.4], [297.35, 118.7], [306.65, 118.7], [306.65, 113.4]]],
  // the back of the town, held up over Orrinbridge: above the road down, and beside it
  ['terrace', [[302.31, 133.81], [307.69, 134.05], [312.87, 134.2], [316.03, 134.8], [316.46, 136.24], [319.44, 136.3]]], ['terrace', [[288.1, 135.62], [293.66, 135.45], [302.83, 135.8]]]];
export const STAIRS = [];
const run = (kind, a, b, n) => Array.from({ length: n }, (_, i) => [kind, a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
export const TREES = [...run('lime', [278.6, 108.4], [290.6, 108.4], 5), ['lime', 299.6, 108.4], ['lime', 305, 108.4], ['lime', 273.4, 110.2], ['birch', 308.4, 117.4]];
export const SPOTS = [
  ['bellmere-ferry', 'queue', 295.3, 98.4, 0, 1.1], ['bellmere-pier-gate', 'gate', 295.3, 108.4, 180, 1.2], ['bellmere-bathers', 'lookout', 302, 102.6, 0, .9], ['bellmere-bandstand', 'stage', 276.4, 108.8, 0, 1],
  ['bellmere-hotel-terrace', 'cafe', 281, 111.4, 180, .9], ['bellmere-roses', 'gathering', 311, 116.9, 0, 1.4], ['bellmere-west-lookout', 'lookout', 273.9, 127.7, 90, .9], ['bellmere-east-lookout', 'lookout', 317.3, 127.7, 270, .9],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 298.17, 119.75, 0, 0.8], ['bikes', 'bikes', 297.13, 123.17, 0, 1]];
export const JOINS = [{ id: 'west', at: [273, 117], h: 6.6 }, { id: 'south', at: [300, 134], h: 8.4 }, { id: 'east', at: [318, 114], h: 6 }];
