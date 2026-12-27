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

/** An uneven oval: a drift of flowers, never a rectangle. */
const drift = (x, z, rx, rz, lean = 0) => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2, k = .78 + .4 * chance(x + i, z - i, 3), u = Math.cos(a) * rx * k, v = Math.sin(a) * rz * k, c = Math.cos(lean), s = Math.sin(lean); return [r2(x + u * c - v * s), r2(z + u * s + v * c)]; });

export const THINGS = [
  // 1. the tree line: a post that has given up being accurate, and a first bench for people who already regret it
  ['finger-post', 167.2, 94.2, 0, 'skarn-post-1', 'The Top@20|Cheese@270|Second Thoughts@180'], ['long-bench', 181.4, 92.2, 0], ['log-pile', 173.4, 91.4, 335],
  // 2. the loud meadow: the dairy, its pen and the bells
  ['long-bench', 150.2, 89.9, 0], ['churn-dasher', 144.9, 88.6, 0], ['crates-cheese', 150.8, 88.1, 0], ['handbells', 145.6, 90.2, 355], ['horse-trough', 141.6, 90.6, 330], ['bell', 153.8, 90.2, 20],
  ...along('rail-fence', 2, [[142.8, 86.4], [137.4, 85.6], [136, 88.6], [138.2, 91.6]]),
  // 3. the first hut
  ['tavern-table', 200.4, 75.6, 0], ['tavern-table', 200.6, 83.2, 90], ['log-pile', 206.6, 80, 90], ['menu-board', 200.9, 77.8, 90], ['coin-viewer', 205.4, 77.4, 90], ['finger-post', 197, 80, 0, 'skarn-post-2', 'The Top@270|The Ice Tarn@20|Soup@90'],
  // 4. the traverse: chains on the outside, and one bench where the short cut comes up
  ...along('bollard-chain', 2.2, [[180, 75], [170, 74.8], [159.6, 75.1]]), ...along('bollard-chain', 2.2, [[154.6, 75.1], [146, 74.6], [138, 73.4], [131, 71]]), ['long-bench', 160.4, 72.2, 0], ['cairn-small', 145, 71.9, 0], ['cairn-small', 172.6, 71.7, 0],
  // 5. the second hut
  ['tavern-table', 121.4, 69.2, 0], ['log-pile', 117.8, 62.9, 0], ['long-bench', 124.6, 69.2, 20], ['finger-post', 124.4, 66.4, 0, 'skarn-post-3', 'The Top, Apparently@60|Down@120|The Goat’s Opinion@340'],
  // 6. the long white bit: poles on the drop side, nothing else at all
  ...all('snow-pole', 0, [[133.6, 62.6], [139.6, 61.7], [145.6, 61.4], [151.6, 61.2], [157.6, 60.4], [163.6, 59.6], [169.6, 58.8]]),
  // 7. the shoulder: coffee, sledges and people telling each other how it went
  ['cafe-set', 178, 51, 0], ['cafe-set', 180.6, 50.4, 90], ['cafe-parasol', 178, 52.9, 0], ['cafe-set', 181, 52.4, 0], ['menu-board', 183.2, 51.2, 180], ['coin-viewer', 176.8, 52.6, 0], ['deckchair', 188.8, 50, 270], ['deckchair', 188.9, 51.2, 270], ['deckchair', 188.8, 52.4, 270], ['street-sledge', 183.2, 55.6, 20], ['street-sledge', 183.4, 56.8, 350],
  // 8. the ice tarn
  ['brazier', 215.4, 55.6, 0], ['long-bench', 217.4, 55.6, 0], ['log-pile', 209.4, 55.9, 60], ['long-bench', 209.4, 60.6, 270], ['finger-post', 208.6, 67.6, 0, 'skarn-post-4', 'Cold@0|Colder@90|Hot@20'],
  // 9. the last ridge: cairns, and the gloves
  ...all('cairn-small', 0, [[178.6, 45.2], [171.4, 47.8], [165.8, 45.6], [158.8, 49.4], [152.6, 45.4], [145.8, 47.4], [140.4, 42.6], [136.6, 41], [140.6, 37.4]]), ['bunting', 162.4, 47.4, 90], ['bunting', 149, 46.2, 80], ['bunting', 139, 40.8, 10],
  // 10. the top
  ['long-bench', 153, 37.1, 0], ['long-bench', 156.4, 33.6, 270],
  // the cable car and the end of the run
  ['tram-shelter', 183.2, 101, 0], ['menu-board', 188, 101.2, 0], ['street-sledge', 188.4, 102.4, 80], ['street-sledge', 188.5, 103.2, 95], ['finger-post', 181.4, 104.8, 0, 'skarn-post-5', 'Skarnfoot@270|Overfell@110|Up, Sitting@0'],
  ['haystack', 200.2, 99, 0], ['haystack', 207.2, 98.8, 0], ['haystack', 200.4, 101.4, 0], ['notice-frame', 207.6, 102, 300], ['long-bench', 201.4, 103.9, 180],
  ...wall([[189.8, 107], [193, 108.4], [199.6, 108.2], [204.2, 106.8]]),
  // the Long Spruces: the burners' clearing and the great larch
  ['campfire', 115.4, 100, 0], ['long-bench', 117.8, 99.4, 90], ['long-bench', 115, 98.2, 0], ['log-pile', 119.2, 98.6, 60], ['log-pile', 118.8, 97.2, 60], ['stump', 113.4, 98.8, 0], ['tree-bench', 100.4, 98, 0], ['finger-post', 107, 78.6, 0, 'skarn-post-6', 'The Goat’s Opinion@0|Everyone Else’s@110'], ['fallen-log', 94.6, 87.6, 40], ['mushroom-ring', 97, 102.6, 0],
  // the castle: somebody still weeds the ditch
  ['mossy-bench', 137.4, 139.2, 0], ['mossy-bench', 143.6, 139.2, 0], ['urn', 134.8, 138.4, 0], ['urn', 146.2, 138.6, 0], ['statue', 117.4, 131.4, 90, 'castle-back', 'Whoever This Was'], ['grave', 116.6, 134, 270], ['wheelbarrow', 131.2, 129.6, 40],
  ...along('ruin-wall', 2, [[120.4, 138], [126, 139], [130.6, 139.4]]), ...along('ruin-wall', 2, [[127.2, 134.6], [127.6, 136.6]]),
  // the moor: the fold, its walls, the hut on wheels, the stones that walk to the ring
  ...wall([[97.6, 124.8], [100.8, 124], [103.4, 125], [103.6, 127.2], [101, 128], [97.8, 127.2], [97, 125.8]], { gaps: [[102.4, 127.6, 1.2]] }), ['trough', 100, 125, 0], ...wall([[103.8, 125], [107.4, 124.4]]), ...wall([[96.8, 125.4], [92.2, 124.4]]),
  ['campfire', 108.4, 130.6, 0], ['long-bench', 108.4, 132, 180],
  ...all('standing-stone', 0, [[84.2, 121.2, 20], [82.4, 125.2, 60], [79.2, 127.4, 10], [76.8, 124.6, 75], [74.4, 129.8, 40], [73.6, 126.2, 15]]),
  // the falls, the breather, the rapids
  ...along('rail-fence', 2, [[190, 135.6], [189.4, 133.4]]), ['long-bench', 186.2, 134.4, 90], ['long-bench', 238, 102.4, 90], ['long-bench', 238.2, 104.6, 90], ['coin-viewer', 240.2, 103.4, 90], ['finger-post', 236, 105, 0, 'skarn-post-7', 'Lake Orrin@100|Overfell@220|A Sit Down@0'], ['long-bench', 233.8, 74.4, 0],
  // the in-bye walls of Overfell
  ...wall([[193.4, 111], [193, 115.4], [194, 118]]), ...wall([[225.4, 113], [228.6, 108], [228.4, 102.6]], { gaps: [[228.6, 107.4, 1.2]] }), ...wall([[228.4, 102.6], [221, 100.6], [213.6, 101.6]], { gaps: [[218, 101, 1.2]] })];

export const TREES = [
  // the tree line above Skarnfoot: larches either side of the climb, closer on the right hand, open on the left where the meadow shows
  ...some('tree-larch', .75, 1.4, [[172.2, 97.2, 1.3], [175.4, 95.4], [178.2, 94, 1.45], [180.6, 95.2], [184.4, 91.6], [187.6, 90.2, 1.2], [190.2, 90.6], [178, 89.4], [182.8, 86.8, 1.1], [184, 84.4], [180.8, 87.6, .7], [192.6, 88.2, .9], [194.6, 87, 1.2]]),
  ...some('tree-spruce', .7, 1.4, [[182, 94, 1.3], [174, 97.4], [188.6, 92.8, 1.4], [186.8, 93.6, .8], [189.6, 95.2], [189.8, 98.4, 1.1], [180, 98]]),
  // the meadow: three clumps that make rooms of it, and one larch that would rather be alone
  ...group('tree-larch', 153.6, 83.4, [[0, 0, 1.45], [2, 1, 1], [-1.8, 1.1, 1.15], [.4, -2, .8], [2.6, -1.2, .65]]), ...group('tree-larch', 174.4, 85.2, [[0, 0, 1.3], [-2, -.6, .95], [1.4, -1.8, 1.05], [-.6, 1.8, .7]]), ...group('tree-spruce', 134, 88.6, [[0, 0, 1.5], [1.6, 1.8, 1.05], [-1.9, 1.2, 1.2], [-.8, -2, 1], [1.8, -1.6, .7, 'tree-larch'], [-3, 3.2, .85, 'tree-larch']]), ['tree-larch', 160.6, 90.2, 1.55], ...group('tree-birch', 144.6, 97.6, [[0, 0, 1.2], [1.4, .9, .9], [-1.1, 1.3, .75]]), ...group('tree-rowan', 150.8, 96.8, [[0, 0, 1.1], [1.2, 1.2, .75]]),
  // the first hut and below it: the last real trees
  ...group('tree-larch', 195.4, 84.4, [[0, 0, .8], [1.6, 1.4, .6]]), ['tree-larch', 198.4, 74.8, .7], ['tree-spruce', 206.8, 84.8, .75], ...some('tree-juniper', .7, 1.3, [[197.6, 75.6], [203.4, 74.8], [206.4, 78], [199.4, 84.6]]),
  // the traverse: mugo pines in mats under the chains, thick where the wall is, gone where the view is
  ...some('tree-mugo', .6, 1.5, [[188, 77], [185.4, 76.6], [182.8, 76], [180.4, 76.6], [178.2, 75.9], [176, 76.6], [173.6, 76], [171.6, 77], [169.4, 76.2], [152.2, 76.2], [150, 76.6], [148, 76], [145.4, 75.8], [143, 76.2], [140.8, 75.2], [138.6, 75], [134.4, 73.6], [181, 72], [178.4, 72.2], [176.4, 71.8], [169, 71.9], [166.6, 72.1], [152.4, 71.8], [150, 72], [141.6, 70.6], [138.8, 70.2], [127, 71.9], [124.4, 71], [122.4, 71.4], [116.6, 70.8], [114.8, 68.4], [128.6, 65.4], [130.6, 65.8]]),
  // the ice tarn: three bent larches and juniper, nothing taller
  ['tree-larch', 208.8, 53.6, .6], ['tree-larch', 210, 64, .7], ['tree-larch', 218.8, 53.8, .55], ...some('tree-juniper', .7, 1.2, [[206.4, 65], [212.8, 65.2], [205.4, 68.8]]), ...some('tree-mugo', .7, 1.3, [[207, 59.4], [221, 54.2], [213.4, 66.4]]),
  // the run: slalom posts that happen to be trees
  ...some('tree-spruce', .6, 1.3, [[213.6, 74.2, 1.1], [220.2, 76.6], [214.6, 78, .8], [210.4, 82, 1.2], [217.4, 82.6], [213, 88.2, 1.3], [205.8, 87.6, 1], [209, 92.8, 1.25], [201.4, 93.8, 1.35], [200.2, 91, .9], [207.6, 95.2, .8]]), ...some('tree-larch', .7, 1.3, [[219, 80], [208.4, 85, .7], [203.2, 90.2], [211, 91], [198.8, 94.4, 1.2]]),
  // the great larch of the Long Spruces, and a ring of quiet round it
  ['tree-larch', 100.4, 98, 1.6], ...group('tree-birch', 104.8, 94.6, [[0, 0, 1.1], [1, 1.4, .8], [-.6, 1.8, .7]]), ...group('tree-birch', 104, 114.6, [[0, 0, 1.25], [-1.6, .8, .9], [.4, 1.9, .75]]), ...group('tree-birch', 113.4, 116, [[0, 0, 1.1], [1.7, .5, .8], [.6, -1.6, .95]]),
  // the castle: yews that were a hedge once, an orchard nobody picked, thorns in its gaps
  ...some('tree-yew', .8, 1.3, [[138.2, 122.8, 1.1], [144.4, 122.9, 1.2], [149.8, 125.6, .9], [131.6, 124.4, 1.3], [131, 136.2, .8]]), ...some('tree-dead', .7, 1.2, [[134, 126, 1.1], [150.6, 132.8, .8], [119, 129, 1]]),
  ...some('tree-apple', .75, 1.4, [[125, 129.4], [121.4, 129.2], [117.6, 128.8], [125.2, 133.6, 1.4], [121.6, 133.8], [113.8, 129.4, 1.2], [122, 137], [118.4, 136.8], [113.6, 133.4]]), ...some('tree-pear', .8, 1.5, [[125.4, 137.2, 1.4], [118, 133.6, .8], [114.4, 137, 1.2], [110.8, 135.6]]), ...some('tree-thorn', .7, 1.2, [[123.2, 131.6, .7], [116, 131.2, .8], [111.6, 131.8], [128, 139.2, 1]]),
  // the moor: single trees that lean, a long way from each other
  ...some('tree-rowan', .7, 1.3, [[90.4, 121, 1.2], [94.8, 131.4], [106.6, 134.4, 1.1], [110.8, 123.8], [89, 127.6, .8], [115.6, 124.6, .9]]), ...some('tree-thorn', .7, 1.3, [[92.4, 128.8], [98.8, 132, 1.2], [84.6, 125, .9], [103.6, 120.4]]), ...group('tree-birch', 118.8, 122.4, [[0, 0, 1.2], [-1.6, -.4, .9], [.4, -1.7, .7]]),
  // the tarn and the falls: birches in threes, set so that the water shows between them
  ...group('tree-birch', 156.6, 117, [[0, 0, 1.25], [1.6, -.7, .9], [-1.2, .9, .75]]), ...group('tree-birch', 175.4, 129.8, [[0, 0, 1.2], [1.5, 1.2, .85], [-1.3, .9, .7]]), ...group('tree-rowan', 184.2, 118, [[0, 0, 1.2], [1.4, 1, .8]]), ...group('tree-birch', 160.8, 133.4, [[0, 0, 1.3], [1.9, .4, 1], [.6, -1.6, .8], [-1.5, .9, .7]]), ...some('tree-rowan', .7, 1.2, [[178, 136.2], [183.2, 136, 1.1], [167.6, 135.6], [196.4, 133, 1.1], [200.6, 132.4, .8], [156, 135.6, .9]]),
  // the pass road to the lake: rowans in pairs, the last pair frames the water
  ...some('tree-rowan', .8, 1.3, [[238.6, 108.6, 1.1], [238.8, 99.4, 1.25], [241.8, 107.8, 1.3], [242, 100.4, .9], [246.4, 107], [246.8, 102.8], [250.6, 106], [251, 102]]), ...group('tree-birch', 233.4, 101.6, [[0, 0, 1.2], [-1.3, 1.3, .8], [.2, -1.7, .9]]),
  // Overfell and the skylark ground: shelter at the back, open sky in the middle
  ...group('tree-birch', 224.4, 104.8, [[0, 0, 1.3], [1.6, .8, .95], [-.6, 1.8, .8]]), ...group('tree-rowan', 213, 108.6, [[0, 0, 1.2], [-1.5, .6, .8]]), ...some('tree-spruce', .8, 1.4, [[202, 128.6], [205.6, 129, 1.3], [209.6, 128.8], [213.2, 128.2, 1.35], [217, 128.4], [198.4, 128.4]]), ...some('tree-birch', .8, 1.2, [[194.6, 113.4], [195, 109.8, 1.1], [230.8, 118.8], [232.2, 121]])];

export const PLANTS = [
  // the loud meadow in drifts, longest where the cows cannot be bothered to go
  { kind: 'meadow', poly: drift(166.4, 88.6, 5, 2.6, -.3) }, { kind: 'meadow', poly: drift(157.8, 97.4, 3.4, 1.6, .2) }, { kind: 'meadow', poly: drift(139.8, 82.6, 5, 2, .1) }, { kind: 'meadow', poly: drift(145, 82.2, 3, 1.4, -.2) }, { kind: 'alpine', poly: drift(176.6, 82.2, 4.4, 1.6, -.1) }, { kind: 'alpine', poly: drift(191.4, 79.6, 2.6, 1.2, -.4) },
  { kind: 'alpine', poly: drift(203.4, 85.6, 2.6, .9, 0) }, { kind: 'alpine', poly: drift(163.6, 71.9, 3, .8, 0) }, { kind: 'alpine', poly: drift(145.6, 70.9, 2.4, .7, .1) }, { kind: 'alpine', poly: drift(217, 64.6, 2.4, .8, .1) }, { kind: 'alpine', poly: drift(126.4, 69.4, 1.6, .8, .2) },
  // the ditch garden: two pale beds in the shadow of the rock; who weeds them is not discussed
  { kind: 'bed', poly: [[139.6, 124.6], [139.4, 126.3], [136, 127], [133.6, 129.2], [133.2, 132.2], [131.4, 132.2], [131.7, 128.2], [135.2, 125]], tones: ['#e9e4ee', '#c9bfd8', '#8f86a8'] }, { kind: 'bed', poly: [[143.4, 124.8], [147.6, 125.6], [151, 128], [152, 131], [150.6, 131.2], [149.4, 129], [146.8, 127.2], [143.4, 126.6]], tones: ['#e9e4ee', '#d8c4cc', '#6f7f8f'] },
  { kind: 'meadow', poly: drift(119.6, 131.4, 5, 1.2, 0) }, { kind: 'bed', poly: [[136.2, 136.4], [144.4, 136.5], [144.2, 137], [136.4, 137]], tones: ['#efe9dc', '#b9a9c9'] },
  // moor flowers: by the stones, by the fold, over the skylark ground
  { kind: 'meadow', poly: drift(77.6, 121.4, 3, 1.4, .4) }, { kind: 'meadow', poly: drift(93.4, 121, 2.6, 1, .3) }, { kind: 'meadow', poly: drift(216.4, 105.4, 4.6, 2, .2) }, { kind: 'meadow', poly: drift(224.6, 98.6, 3.6, 1.2, .1) }, { kind: 'meadow', poly: drift(229.4, 113.6, 2.2, 3, 0) }, { kind: 'meadow', poly: drift(103.6, 98.4, 2, 2.6, 0) }, { kind: 'meadow', poly: drift(96.4, 97.6, 2.2, 3, .2) },
  { kind: 'lavender-row', line: [[210.4, 101.4], [212.4, 103.6]] }];

const MOOR = ['heather', 'heather', 'heather', 'gorse', 'boulder', 'rock-small', 'bracken'], WOOD = ['fern-bank', 'fern-bank', 'fallen-log', 'boulder', 'mushroom-ring', 'bramble'];
export const WOODS = [
  { id: 'long-spruces', gap: 3, fill: .8, poly: [[82, 78], [94, 74], [103, 75], [107, 82], [106, 92], [110, 101], [105.6, 111], [100, 116], [92, 114], [84, 112], [82, 96]], mix: { 'tree-spruce': 7, 'tree-larch': 2, 'tree-birch': 1 }, under: WOOD },
  { id: 'cliff-larches', gap: 3, fill: .72, poly: [[109, 77], [122, 79], [125, 88], [126, 99], [118, 97], [112, 97], [110, 91], [112, 84]], mix: { 'tree-larch': 6, 'tree-spruce': 3, 'tree-birch': 1 }, under: WOOD },
  { id: 'burners-wood', gap: 3.2, fill: .66, poly: [[111, 104], [122, 105], [130, 104.4], [136, 111], [128, 114], [116, 114], [108.6, 112]], mix: { 'tree-spruce': 4, 'tree-larch': 3, 'tree-birch': 3 }, under: WOOD },
  { id: 'birch-edge', gap: 3.6, fill: .5, poly: [[84, 112], [94, 115], [108, 114], [122, 114.6], [134, 112.6], [140, 116], [122, 115.6], [110, 118.6], [98, 120.6], [88, 115.6]], mix: { 'tree-birch': 6, 'tree-rowan': 2, 'tree-hazel': 1 }, under: MOOR },
  { id: 'terrace-rim', gap: 3, fill: .66, poly: [[126.6, 81], [132, 80.6], [136, 82], [134, 92], [133.4, 97.4], [128.4, 98.4]], mix: { 'tree-larch': 5, 'tree-spruce': 4 }, under: ['bracken', 'boulder', 'rock-small'] },
  { id: 'rim-south', gap: 3.2, fill: .5, poly: [[133, 101.6], [140, 98], [150, 100], [152, 108], [144.6, 109], [138, 107]], mix: { 'tree-larch': 3, 'tree-spruce': 3, 'tree-birch': 2, 'tree-rowan': 1 }, under: ['bracken', 'boulder', 'heather'] },
  { id: 'under-the-hut', gap: 3, fill: .7, poly: [[193, 90], [200, 88.4], [207, 85], [211, 79], [213, 80], [207, 87], [202, 92], [200, 96], [194, 101], [191.6, 97]], mix: { 'tree-spruce': 6, 'tree-larch': 3, 'tree-rowan': 1 }, under: WOOD },
  { id: 'cold-shelf', gap: 3, fill: .72, poly: [[212, 91], [218, 83], [223, 74], [231, 79], [238, 80], [247, 82], [244, 92], [238, 96], [229, 93.6], [221, 92.6]], mix: { 'tree-spruce': 6, 'tree-larch': 2, 'tree-birch': 2, 'tree-rowan': 1 }, under: WOOD },
  { id: 'orrin-brink', gap: 3.6, fill: .5, poly: [[239, 95], [248, 90], [252, 96], [250, 101], [247, 110], [246, 119], [238, 119], [239, 110], [243, 101]], mix: { 'tree-birch': 4, 'tree-rowan': 3, 'tree-spruce': 1 }, under: ['bracken', 'boulder', 'gorse'] },
  { id: 'heath-west', gap: 2.6, fill: .05, poly: [[84, 118], [98, 124], [112, 121], [120, 119], [119, 128], [110, 134], [98, 131], [87, 127]], mix: { 'tree-thorn': 1, 'tree-rowan': 1 }, under: MOOR },
  { id: 'heath-tarn', gap: 2.6, fill: .05, poly: [[150, 127], [160, 130], [176, 132], [188, 129], [190, 133], [172, 138], [158, 139.4], [148, 126]], mix: { 'tree-rowan': 2, 'tree-birch': 2 }, under: MOOR },
  { id: 'heath-skylark', gap: 2.8, fill: .04, poly: [[209, 98], [221, 97], [230, 99], [233, 107], [231, 115], [222, 111], [212, 109]], mix: { 'tree-rowan': 1, 'tree-thorn': 1 }, under: MOOR },
  { id: 'scarp-foot-stones', gap: 3.6, fill: .3, poly: [[62, 106], [74, 108], [77, 113], [68, 113], [60, 118], [60, 108]], mix: { 'tree-birch': 3, 'tree-rowan': 1 }, under: MOOR }];

export const SPOTS = [
  ['sk-meadow-gather', 'gathering', 156, 90.6, 0, 1.6], ['sk-dairy-tables', 'tables', 147.6, 91.4, 0, 1], ['sk-low-hut', 'tables', 200.4, 81.6, 90, 1.2], ['sk-chain-view', 'lookout', 158, 74.4, 0, .8], ['sk-high-hut', 'tables', 122.4, 67.6, 270, 1.1],
  ['sk-crust', 'cafe', 179.6, 51.6, 0, 1.6], ['sk-top-queue', 'queue', 186.8, 51.8, 180, 1], ['sk-run-start', 'gathering', 182.8, 53.6, 0, .9], ['sk-skate', 'playground', 215, 59, 0, 2], ['sk-sauna', 'gathering', 212.2, 56.6, 0, .8], ['sk-summit', 'lookout', 153, 35.6, 0, 1.2],
  ['sk-bottom-queue', 'queue', 185.4, 101.4, 0, 1.2], ['sk-finish', 'gathering', 204.4, 101, 0, 1.6], ['sk-burners', 'gathering', 115.4, 100.4, 0, 1.4], ['sk-castle-view', 'lookout', 140.4, 138.4, 0, 1], ['sk-castle-court', 'stage', 142, 131.6, 0, 1.6], ['sk-fold', 'yard', 100.2, 126.2, 0, 1.2], ['sk-breather', 'lookout', 239.2, 103.4, 270, 1], ['sk-falls', 'lookout', 188, 134.4, 270, .8], ['sk-rapids', 'lookout', 233.8, 73.8, 180, .9]];
