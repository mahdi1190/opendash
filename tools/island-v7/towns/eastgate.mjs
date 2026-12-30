// EASTGATE: the suburb outside Fleetwater's East Gate, grown round the old village of Millwater when the tram and then the railway came. Format: TOWNS.md.
// Tollgate Boulevard runs from the bridge over the mill race to the level crossing and on to the quarter beyond the line. North of it: the old green with its pond, the station,
// and above them the mill cottages and the brick terraces of Spindle Street. South of it: the tram depot, the works and the ground.
import { swell, terrace } from './kit.mjs';
export const id = 'eastgate', name = 'Eastgate', zone = 2, at = [246, 220];
/** This swell was chosen so that the four joins and the railway stay where the country expects them. */
export const { bend, unbend, swing, bent } = swell(.6, 13, 'eg4315');
export const poly = [[230, 186.6], [261.6, 186.6], [261.6, 200.6], [267.4, 200.6], [267.4, 202.4], [278.6, 202.4], [278.6, 226.8], [267.8, 226.8], [267, 225], [262.6, 226.4], [259, 226.4], [259, 241.4], [230, 241.4]];
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** Highest at the orchards and the railway, falling gently to the race in the west and the shore in the south. */
export function height(x, z) {
  const mid = mix(2.6, 3.1, (x - 231) / 24);
  if (z > 224 && x < 241.4) { const h = z < 236.5 ? mix(mid, 2.55, (z - 224) / 3) : mix(2.55, 2, (z - 236.5) / 4.5); return mix(h, mix(mid, 2, (z - 224) / 16.5), (x - 240.6) / .8); }   // the depot yard is level
  if (x > 267) return mix(3.2, 3.4, (x - 267) / 10);
  return z < 202 ? mix(3.2, 3.4, (202 - z) / 14) : z < 216 ? mix(mid, 3.2, (216 - z) / 14) : z > 224 ? mix(mid, mix(2, 2.5, (x - 246) / 13), (z - 224) / 16.5) : mix(mid, 3.2, (x - 258) / 8);
}
export const RAILWAY = { w: 5, line: [[269, 190], [265.5, 193], [264.5, 197], [264.5, 224], [266, 228], [270, 230.5]], crossing: [264.5, 220.1] };   // in map units
export const TRAM = { loop: { at: [235.9, 222], r: 4 }, line: [[230, 222.2], [231.9, 222]], depot: [[[233, 224.8], [233, 227.4]], [[237.8, 225.5], [237.8, 227.4]]] };   // the loop, how it is reached, and the two depot tracks
export const STREETS = [
  { id: 'eastgate-boulevard', name: 'Tollgate Boulevard', kind: 'main', w: 6.2, pave: 1.2, tram: 1, line: [[230, 222.2], [236, 221.8], [241, 221], [250, 220.4], [259, 220.2], [264.5, 220.1], [271, 219.6], [278, 218]] },
  { id: 'eastgate-green-street', name: 'Pippin Street', kind: 'street', w: 4.4, pave: .7, line: [[238, 187], [238, 201], [238, 209], [237.9, 217.8]] },
  { id: 'eastgate-spindle-street', name: 'Spindle Street', kind: 'street', w: 4.2, pave: .6, line: [[238, 194.7], [250, 194.7], [260, 194.7]] },
  { id: 'eastgate-beyond', name: 'Wrong Side Row', kind: 'lane', w: 3.2, pave: 0, line: [[269.4, 219.6], [269.4, 212], [269.4, 204]] },
  { id: 'eastgate-goose-lane', name: 'Goose Lane', kind: 'lane', w: 3.4, pave: 0, line: [[238, 207.5], [245, 207.5], [251.8, 207.6]] },
  { id: 'eastgate-shore-street', name: 'Low Tide Street', kind: 'street', w: 4.4, pave: .7, line: [[243, 221], [243, 230], [243.4, 236], [244, 241]] },
  { id: 'eastgate-coupling-lane', name: 'Coupling Lane', kind: 'lane', w: 3.6, pave: 0, line: [[243.3, 234.8], [253.2, 234.8]] }];
export const PLACES = [
  { id: 'eastgate-loop', name: 'Terminus Square', poly: [[230.8, 217.3], [240.8, 217.3], [240.8, 227.2], [230.8, 227.2]], floor: 'setts', border: .6 },
  { id: 'eastgate-station-square', name: 'Station Square', poly: [[248.8, 205.8], [254.8, 205.8], [254.8, 217.4], [248.8, 217.4]], floor: 'setts', border: .6 },
  { id: 'millwater-green', name: 'Millwater Green', poly: [[230.6, 201.2], [235.7, 201.2], [235.7, 208.8], [230.6, 208.8]], floor: 'lawn', border: 0 },
  { id: 'millwater-green-east', name: 'Millwater Green', poly: [[240.3, 201.2], [245.7, 201.2], [245.7, 205.7], [240.3, 205.7]], floor: 'lawn', border: 0 },
  { id: 'eastgate-brewery-garden', name: 'The Brewery Garden', poly: [[253, 227.6], [258.8, 227.6], [258.8, 230], [253, 230]], floor: 'gravel', border: 0 },
  { id: 'eastgate-ground', name: 'The Sidings Ground', poly: [[253, 230.2], [258.8, 230.2], [258.8, 236.7], [253, 236.7]], floor: 'lawn', border: 0 },
  { id: 'allotments', name: 'The Allotments', poly: [[230.6, 237.3], [237.1, 237.3], [237.1, 240.9], [230.6, 240.9]], floor: 'lawn', border: 0 },
  { id: 'eastgate-allotment-path', name: 'The Allotments', poly: [[230.6, 236.5], [241.2, 236.5], [241.3, 237.3], [230.6, 237.3]], floor: 'gravel', border: 0 },
  { id: 'eastgate-drying-green', name: 'The Drying Green', poly: [[258.7, 192.7], [261.2, 192.7], [261.2, 200.4], [258.7, 200.4]], floor: 'lawn', border: 0 },
  { id: 'eastgate-pump', name: 'The Pump', poly: [[267.8, 202.8], [271, 202.8], [271, 205.4], [267.8, 205.4]], floor: 'cobble', border: 0 },
  { id: 'eastgate-railway', name: 'The Railway', poly: [[262.05, 200.7], [267, 200.7], [267, 225], [262.05, 225]], floor: 'gravel', border: 0 }];
export const CHANNELS = [{ id: 'millwater-pond', of: 'canal', level: 2.5, deep: .9, poly: [[231.4, 202.4], [234.2, 202], [235, 203.4], [234.9, 206], [233.4, 207.4], [231.5, 206.8]] }];
const H = 'home', F = 'flats';
export const ROWS = [
  // the mill cottages, their backs to the race
  terrace('eg-mill', [235.6, 200.9], [235.6, 187.2], 4.9, [[3.4, 'timber', 2, 'weaver', 'Warp & Woe'], [3.4, 'timber', 2, H, 'Mill Cottage'], [3.4, 'timber', 2, H, 'Miller’s Regret'], [3.5, 'warehouse', 3, 'mill', 'Millwater Mill']], { back: 'front' }),
  // Spindle Street: brick terraces, front steps scrubbed on Saturdays
  terrace('eg-spn', [240.4, 192.5], [261, 192.5], 4.2, [[3.5, 'corner-turret', 3, 'dairy', 'The Upper Crust Dairy', { side: 1, homes: 2 }], [3.4, 'narrow', 3, H], [3.4, 'step-gable', 3, H], [3.4, 'narrow', 3, H], [3.4, 'step-gable', 3, F, '', { homes: 2 }], [3.5, 'step-gable', 3, 'candlemaker', 'Wick & Tired']]),
  terrace('eg-sps', [258.4, 196.9], [240.3, 196.9], 4, [[3.6, 'step-gable', 3, H], [3.6, 'narrow', 3, H], [3.6, 'step-gable', 3, F, '', { homes: 2 }], [3.6, 'narrow', 3, H], [3.7, 'brick-tall', 3, 'records', 'B Sides', { side: 1, homes: 2 }]]),
  // beyond the line: cheaper, louder, and proud of it
  terrace('eg-bey', [271, 203.1], [271, 215.8], 4.6, [[3.3, 'timber', 3, H], [3.3, 'narrow', 3, F, '', { homes: 2 }], [3.3, 'timber', 3, H], [3.4, 'corner-turret', 3, 'tattoo', 'Permanent Decisions', { side: 1, homes: 2 }]]),
  terrace('eg-bes', [277.5, 221.95], [268.1, 222.8], 3.6, [[3.2, 'brick-tall', 3, 'vet', 'The Second Opinion'], [3.2, 'shop-row', 3, 'pawn', 'Back by Friday', { homes: 2 }], [3.2, 'corner-turret', 3, 'tavern', 'The Late Express', { side: 1 }]]),
  // the old village: two houses that were here before anybody said "suburb"
  terrace('eg-old', [235.5, 217.1], [235.6, 209], 4.8, [[4.2, 'corner-turret', 3, 'cafe', 'The Last Stop', { side: 1, homes: 1 }], [3.9, 'timber', 2, 'inn', 'The Patient Goose', { terrace: 1 }]]),
  // the block between Pippin Street and the station
  terrace('eg-pip', [240.3, 209.3], [240.3, 217.5], 4.2, [[4.2, 'brick-tall', 3, 'school', 'Millwater Elementary'], [4, 'corner-turret', 4, 'grocer', 'Everything Else', { side: 1, homes: 2 }]]),
  terrace('eg-sta', [248.7, 217.4], [248.7, 209.5], 4.2, [[4.1, 'shop-row', 4, 'hotel', 'The Missed Connection', { side: 1 }], [4, 'narrow', 4, F, '', { homes: 3 }]]),
  // villas at the head of Station Square
  terrace('eg-villa', [246, 205.1], [254.2, 205.1], 4.2, [[4.3, 'stone-grand', 3, H, 'Villa Contretemps', { garden: 1 }], [4.2, 'plaster-arcade', 3, H, 'Villa Eventually', { garden: 1 }]]),
  // the boulevard, sunny shops under tall flats
  terrace('eg-boul', [259, 223.4], [245.3, 224], 4, [[3.5, 'brick-tall', 3, 'brewery', 'The Slow Train Brewery', { garden: 1 }], [3.4, 'shop-row', 4, 'florist', 'Platform Roses', { homes: 3 }], [3.4, 'bell-gable', 4, 'butcher', 'Chop & Change', { homes: 3 }], [3.5, 'corner-turret', 4, 'bakery', 'Crumb of Comfort', { side: 1, homes: 3 }]]),
  // Coupling Lane: the carriage works and the people who work there
  terrace('eg-works', [245.6, 232.8], [252.8, 232.8], 4.1, [[3.7, 'warehouse', 2, 'carpenter', 'The Carriage Works', { passage: 0 }], [3.5, 'step-gable', 3, 'tavern', 'The Loose Coupling', { side: 1 }]]),
  terrace('eg-coup', [258.8, 236.8], [246, 236.8], 4.1, [[3.4, 'narrow', 3, H], [3.4, 'step-gable', 3, F, '', { homes: 2 }], [3.4, 'narrow', 3, H], [3.4, 'step-gable', 3, F, '', { homes: 2 }]]),
  terrace('eg-shed', [241.7, 240.9], [241.3, 237.4], 3.8, [[3.5, 'timber', 2, 'beekeeper', 'Sting & Daughters']])];
export const MARKS = [
  ['station', 'eastgate-station', 258.2, 208.9, 90, 'Eastgate Station', [16, 7]], ['tram-depot', 'tram-depot', 235.4, 231.9, 180, 'The Tram Depot', [10, 9]],
  ['signal-box', 'eastgate-signal-box', 260.7, 224.9, 270, 'The Signal Box', [2.6, 1.6]]];
export const EDGES = [['canal', [[231.4, 202.4], [234.2, 202], [235, 203.4], [234.9, 206], [233.4, 207.4], [231.5, 206.8], [231.4, 202.4]]]];
export const STAIRS = [];
const run = (kind, a, b, n) => Array.from({ length: n }, (_, i) => [kind, a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
export const TREES = [['willow', 231.2, 201.9], ['plane', 272.4, 216.9], ['birch', 260.2, 199.4], ['apple', 277, 207], ['apple', 277, 212.4], ...run('plane', [246.6, 222.6], [257.6, 222.3], 4), ...run('plane', [250, 217.9], [260, 217.8], 4), ['lime', 235.9, 222], ['oak', 243.2, 202.2], ['willow', 231.2, 208], ['willow', 235.2, 201.8], ['lime', 250, 214], ['lime', 250, 210.4], ['apple', 231.4, 240.2], ['apple', 236.2, 240.2]];
export const SPOTS = [
  ['eastgate-washing', 'yard', 260, 196.4, 0, 1.2], ['eastgate-pump-talk', 'gathering', 269.4, 204, 0, 1.1],
  ['eastgate-tram-stop', 'queue', 239.8, 226.1, 0, .9], ['eastgate-cafe', 'cafe', 231.8, 219, 0, .8], ['eastgate-goose', 'tables', 241.1, 203.6, 0, 1.1, 'boules'], ['eastgate-swings', 'playground', 243.7, 203.6, 0, 2],
  ['eastgate-stalls', 'market-row', 252, 212.4, 90, 2.4], ['eastgate-busker', 'busker', 253.6, 216.4, 0, .9], ['eastgate-football', 'playground', 255.9, 232.2, 0, 1.9, 'football'], ['eastgate-bowls', 'playground', 255.9, 235.4, 0, 1.2, 'boules'], ['eastgate-brewery-tables', 'tables', 255.6, 228.8, 0, 1.1],
  ['eastgate-crossing', 'gate', 264.5, 220.1, 270, 2.4], ['eastgate-allotments', 'yard', 233.8, 238.8, 0, 2],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 250.34, 206.13, 0, 0.8], ['bikes', 'bikes', 241.79, 202.83, 0, 1]];
export const JOINS = [{ id: 'west', at: [230, 222.2], h: 2.6 }, { id: 'north', at: [238, 187], h: 3.4 }, { id: 'east', at: [278, 218], h: 3.4 }, { id: 'south', at: [244, 241], h: 2 }];
