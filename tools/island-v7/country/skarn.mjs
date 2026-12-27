// THE SKARN AND THE NORTH: the long way up in eight stages, the sledge run down, the castle nobody likes to stay in, the Long Spruces and the moor.
// Units of the map: x east, z south. The climb itself (way 'skarn-climb'), the shelves and the yards are in plan.mjs; this file is what one meets on the way.
const r2 = v => +v.toFixed(2);
/** A number between 0 and 1 that is always the same for the same spot. */
const chance = (x, z, n = 1) => { const s = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453; return s - Math.floor(s); };
const size = (x, z, lo, hi) => r2(lo + (hi - lo) * chance(x, z));
/** A group by hand: kind, middle, [[dx, dz, scale], ...]; the first is the tallest, the others lean on it. */
const group = (kind, x, z, list) => list.map(([dx, dz, s, k]) => [k || kind, r2(x + dx), r2(z + dz), s]);
/** Trees at given spots, ages mixed. */
const some = (kind, lo, hi, list) => list.map(([x, z, s]) => [kind, x, z, s || size(x, z, lo, hi)]);
/** Pieces of one kind along a line, each `len` long, standing along it. */
const along = (kind, len, line, o = {}) => { const out = []; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / len)), t = Math.round(Math.atan2(bz - az, bx - ax) * 180 / Math.PI); for (let q = 0; q < n; q++) { const x = ax + (bx - ax) * (q + .5) / n, z = az + (bz - az) * (q + .5) / n; if ((o.gaps || []).some(g => Math.hypot(g[0] - x, g[1] - z) < (g[2] || 1.3))) continue; out.push([kind, r2(x), r2(z), (t + 360) % 360]); } } return out; };
const wall = (line, o) => along('dry-wall', 2, line, o);
const all = (kind, turn, list) => list.map(([x, z, t]) => [kind, x, z, t ?? turn]);

export const PATHS = [
  // up from Skarnfoot: the dairy, the woods, the cable car
  { id: 'bell-path', tier: 'trail', w: 1.6, line: [[167.6, 96.6], [160, 94], [151.6, 92.4], [143, 93.6], [135.6, 98], [128.6, 102], [120, 103], [112, 101]], s: 'turf' },
  { id: 'cable-lane', tier: 'lane', w: 2, line: [[178, 102.6], [182.4, 103], [187.4, 103.8], [193, 106.6], [199.6, 106.4], [206, 104]], s: 'gravel' },
  // two harder ways for people who like using their hands
  { id: 'disputed-stair', tier: 'trail', w: 1.3, line: [[151.6, 92.4], [158, 87.6], [164.6, 84], [170, 80.4], [163, 77.6], [157.4, 73.7]], s: 'stony', steps: 1 },
  { id: 'goats-opinion', tier: 'trail', w: 1.3, line: [[105.6, 80.4], [103.6, 73], [105.4, 65], [110.6, 59], [117, 55.6], [123, 56.2], [125.6, 59.4], [124.4, 63], [121.8, 65.6]], s: 'stony', steps: 1 },
  // the ice tarn lies on a shelf above the end of the ice path
  { id: 'ice-stair', tier: 'trail', w: 1.4, line: [[210.4, 69.6], [208, 66.4], [207, 62.4], [208.6, 59.6]], s: 'stony', steps: 1 },
  // down again, sitting
  { id: 'sledge-run', tier: 'lane', w: 2.6, line: [[182.2, 54.2], [179, 58.4], [172, 60.4], [164, 61.6], [156, 63.6], [149.6, 65.4], [147.6, 68], [150.6, 69.8], [158, 68.8], [167, 66.6], [177, 65.4], [187, 64.8], [197, 65.4], [205, 67.2], [211.4, 68.6], [216.4, 71.6], [217.6, 77], [213.6, 83], [208, 88.6], [204.6, 94], [203.6, 99.6]], s: 'turf', steps: 1 },
  // the Long Spruces
  { id: 'spruce-round', tier: 'trail', w: 1.6, line: [[110, 120], [107.4, 111], [112, 101], [108.6, 91], [110.4, 84], [105.6, 80.4], [97, 82], [91, 89], [90.4, 98], [94.6, 107], [95.4, 115], [98, 122.4]], s: 'peat' },
  // round the castle, never quite touching it
  { id: 'castle-round', tier: 'trail', w: 1.4, line: [[141.6, 123.4], [135, 123.4], [130, 127], [129.4, 132.6], [133, 137.4], [140, 138.4], [147, 137.3]], s: 'turf' },
  // through the Cold Shelf Wood to the rapids
  { id: 'shelf-path', tier: 'trail', w: 1.5, line: [[221, 95.2], [223.6, 89], [230, 84.6], [233.6, 80], [234, 76.5]], s: 'peat' },
  // the moor
  { id: 'fold-path', tier: 'trail', w: 1.4, line: [[110, 120], [109, 126], [102.6, 129.4], [94, 127.4], [87, 123], [87, 116.8]], s: 'turf' }];

export const PLACES = [
  { id: 'bell-yard', name: 'The Cheese Has Opinions', poly: [[144.6, 90.6], [151.4, 89.8], [152.4, 92], [145, 93]], floor: 'flags', border: .3 },
  { id: 'cable-yard', name: 'Cable Yard', poly: [[181.4, 100.2], [189, 100.2], [189, 104.4], [181.6, 104.2]], floor: 'gravel', border: .3 },
  { id: 'upper-crust', name: 'The Upper Crust', poly: [[176, 49.6], [182.6, 49], [183, 53.4], [177.4, 53.6]], floor: 'boards', border: 0 },
  { id: 'shoulder-snow', name: 'The Shoulder', poly: [[183, 49], [188.6, 48.8], [190, 52], [189.8, 54], [183, 54]], floor: 'gravel', border: 0 },
  { id: 'cold-comfort', name: 'Cold Comfort', poly: [[207.6, 57.4], [210, 55.4], [214.6, 55.2], [219.4, 55], [220.2, 57], [219.4, 58.4], [210.6, 59.4], [211.4, 61.4], [215.6, 61.8], [215.4, 62.4], [209.4, 62.4], [207.4, 61]], floor: 'gravel', border: 0 },
  { id: 'contested-finish', name: 'The Contested Finish', poly: [[199, 97], [208.4, 97], [209, 102.4], [205, 104.6], [199.4, 104.8]], floor: 'lawn', border: 0 },
  { id: 'slow-fire', name: 'The Slow Fire', poly: [[112.8, 98.6], [117.6, 97.8], [119.4, 100.8], [117, 102.2], [112.6, 101.8]], floor: 'gravel', border: 0 },
  { id: 'castle-terrace', name: 'The Unlikely Terrace', poly: [[134.6, 137.2], [146, 137.2], [146, 139.4], [135, 139.6]], floor: 'flags', border: .2 },
  { id: 'the-breather', name: 'The Breather', poly: [[236.4, 101.4], [240.6, 101], [240.8, 105.4], [236.6, 106.6]], floor: 'gravel', border: .2 },
  { id: 'white-noise', name: 'White Noise', poly: [[231.6, 73], [236.4, 74.2], [236.2, 76.8], [231.2, 75.4]], floor: 'gravel', border: 0 },
  { id: 'loud-side', name: 'The Loud Side', poly: [[185, 133], [189, 132.8], [189, 135.4], [185.4, 135.6]], floor: 'flags', border: .2 }];

export const MARKS = [
  ['dairy-hut', 'bell-dairy', 147.6, 87.4, 0, 'The Loud Dairy', [4.6, 3.6]],
  ['cable-station', 'cable-bottom', 185.4, 97.6, 0, 'Cable Car, Lower Station', [6, 5]],
  ['cable-pylon', 'cable-pylon-1', 185.7, 86.4, 0, 'Pylon One', [1.6, 1.6]],
  ['cable-pylon', 'cable-pylon-2', 186.2, 71.8, 0, 'Pylon Two', [1.6, 1.6]],
  ['cable-station', 'cable-top', 186.8, 55.7, 180, 'Cable Car, Upper Station', [6, 5]],
  ['mountain-hut', 'low-hut', 204, 81, 90, 'The First Excuse', [5, 4]],
  ['mountain-hut', 'high-hut', 118.2, 66.2, 270, 'Second Thoughts', [5, 4]],
  ['sauna-hut', 'ice-sauna', 212.2, 54.4, 0, 'The Hot Box', [3.6, 3]],
  ['observatory', 'skarn-observatory', 147.4, 31, 0, 'The Observatory', [6, 6]],
  ['visitors-book', 'summit-book', 155.4, 35.6, 90, 'The Visitors’ Book', [.8, .6]],
  ['castle-ruin', 'castle-ruin', 142, 131.7, 0, 'Castle Hollin', [14, 9]],
  ['lonely-arch', 'lonely-gate', 127.4, 131.4, 270, 'The Gate With No Business Here', [3, .8]],
  ['shepherds-hut', 'shepherds-hut', 105.4, 131, 180, 'The Hut on Wheels', [3, 2]]];

export const THINGS = [];
export const TREES = [];
export const PLANTS = [];
export const WOODS = [];
export const SPOTS = [];
