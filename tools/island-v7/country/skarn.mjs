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
/** Short pieces set by hand along a line, a hand's breadth apart (for ledges too narrow for LINES). */
const strung = (kind, step, line) => { const out = []; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.floor(L / step)), t = (Math.round(Math.atan2(bz - az, bx - ax) * 180 / Math.PI) + 360) % 360; for (let q = 0; q < n; q++) out.push([kind, r2(ax + (bx - ax) * (q + .5) / n), r2(az + (bz - az) * (q + .5) / n), t]); } return out; };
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

/** Walls, rails and chains: [kind, line, options], as LINES in things.mjs but in units; gaps [[x, z, half]]. */
export const LINES = [
  // the dairy's pen; the chains of the traverse, on the side with the air
  ['rail-fence', [[143.2, 86.2], [138.6, 85.2], [136.8, 88.4], [139.4, 92.2]], {}],
  ['bollard-chain', [[188.6, 75.8], [185.3, 75.3], [181, 75], [175, 75], [168.7, 74.9], [163.4, 75.2]], { post: 'bollard-iron' }],
  // the cable lane between its walls, and the in-bye fields behind Overfell
  ['dry-wall', [[196, 108.2], [201.4, 107.8], [204.6, 106.4]], {}], ['dry-wall', [[196, 111], [194.4, 114.4], [194.2, 117.6]], {}], ['dry-wall', [[226, 113.4], [228.8, 108.4], [228.2, 102.8], [221, 100.8], [214, 101.6], [211.4, 104.8], [212.2, 109.4]], { gaps: [[218, 101, 1.4], [228.6, 106, 1.4]] }],
  // the fold: a round pen, two long arms that gather the sheep in, and a wall that goes on over the moor after the reason for it was forgotten
  ['dry-wall', [[98.2, 124.8], [100.4, 123.9], [102.8, 124.3], [104.2, 126], [103.4, 127.8]], {}], ['dry-wall', [[101, 128.2], [98.6, 127.6], [97.4, 126.2], [98.2, 124.8]], {}], ['dry-wall', [[104.4, 125.6], [107.4, 124.2]], {}], ['dry-wall', [[97, 126], [93.2, 124.6], [89.4, 121.6]], {}], ['dry-wall', [[111.2, 126.2], [115, 126.6], [119, 126.4]], {}],
  // the castle: what is left of its outer wall
  ['ruin-wall', [[127.6, 127.4], [127.4, 129.2]], { posts: false }], ['ruin-wall', [[127.3, 133.8], [128, 136.6]], { posts: false }], ['ruin-wall', [[135, 139.9], [146.4, 139.8]], { gaps: [[140.4, 139.9, 1.2]], posts: false }]
];

export const THINGS = [
  // 1. the tree line: a post that has given up being accurate, and a first bench for people who already regret it
  ['finger-post', 167.2, 94.2, 0, 'skarn-post-1', 'The Top@20|Cheese@270|Second Thoughts@180'], ['long-bench', 180.6, 92.2, 0], ['log-pile', 171.2, 91, 335],
  // 2. the loud meadow: the dairy, its pen and the bells
  ['long-bench', 150.2, 89.9, 0], ['churn-dasher', 144.7, 88.6, 0], ['crates-cheese', 150.8, 88.1, 0], ['handbells', 145.6, 90.2, 355], ['horse-trough', 141.4, 90, 330], ['bell', 153.8, 90.2, 20], ['haystack', 139.4, 87.2, 0],
  // 3. the first hut
  ['tavern-table', 198.2, 76.4, 0], ['tavern-table', 200.8, 76.4, 0], ['tavern-table', 201, 82.6, 0], ['log-pile', 197, 80.6, 90], ['menu-board', 201.1, 78.2, 90], ['coin-viewer', 196.6, 78.6, 270], ['finger-post', 199.6, 74.9, 0, 'skarn-post-2', 'The Top@270|The Ice Tarn@20|Soup@90'],
  // 4. the traverse: one bench where the short cut comes up
  ['long-bench', 165.6, 71.9, 0], ['cairn-small', 172.6, 71.7, 0], ['cairn-small', 159.6, 75.3, 0], ...strung('bollard-chain', 2.45, [[145.4, 74.2], [140.6, 73.75], [135.6, 72.75], [131, 71.5], [126.3, 70.1]]),
  // 5. the second hut
  ['tavern-table', 121.8, 69.2, 0], ['tavern-table', 125, 68.9, 0], ['log-pile', 121, 63.1, 0], ['long-bench', 127.2, 63.6, 335], ['finger-post', 125, 65.8, 0, 'skarn-post-3', 'The Top, Apparently@60|Down@120|The Goat’s Opinion@340'],
  // 6. the long white bit: poles on the drop side, nothing else at all
  ...all('snow-pole', 0, [[130.1, 62.8], [134.7, 61.8], [139.5, 61.5], [144.3, 61.3], [149.1, 60.9], [156.3, 60.1], [161, 57.7], [166, 57], [171, 56]]),
  // 7. the shoulder: coffee, sledges and people telling each other how it went
  ['cafe-set', 178.2, 50.9, 0], ['cafe-set', 180.6, 50.2, 90], ['cafe-parasol', 178.6, 52.8, 0], ['cafe-set', 181, 52.2, 0], ['menu-board', 183.2, 52.2, 0], ['coin-viewer', 176.8, 52.4, 0], ['deckchair', 188.4, 50.4, 90], ['deckchair', 188.5, 51.7, 80], ['street-sledge', 183.2, 55.7, 20], ['street-sledge', 184.2, 50.1, 70],
  // 8. the ice tarn
  ['brazier', 215.4, 55.7, 0], ['long-bench', 217.4, 55.9, 0], ['log-pile', 209.8, 57, 90], ['long-bench', 208.7, 60, 270], ['finger-post', 209.6, 66.4, 0, 'skarn-post-4', 'Cold@0|Colder@90|Hot@20'],
  // 9. the last ridge: cairns on both sides, and the gloves
  ...all('cairn-small', 0, [[179.8, 47.5], [173, 45.5], [167.7, 48.1], [160.9, 47], [155.2, 48.8], [149, 47.6], [143.1, 45.6], [137.4, 42.6], [141.6, 36.9]]), ['bunting', 164.4, 47.4, 85], ['bunting', 146, 45.6, 105], ['bunting', 138.4, 40.6, 25],
  // 10. the top
  ['long-bench', 153, 36.9, 0], ['long-bench', 156, 33, 270],
  // the cable car and the end of the run
  ['tram-shelter', 183.2, 101, 0], ['menu-board', 188, 101.2, 0], ['street-sledge', 188.2, 102.2, 80], ['finger-post', 181.4, 104.9, 0, 'skarn-post-5', 'Skarnfoot@270|Overfell@110|Up, Sitting@0'],
  ['haystack', 200.6, 98.6, 0], ['haystack', 206.8, 98.4, 0], ['haystack', 200.2, 101.2, 0], ['notice-frame', 207.4, 101.6, 300], ['long-bench', 200.6, 104.2, 180],
  // the Long Spruces: the burners' clearing, the great larch, the place where the wall begins
  ['campfire', 115.4, 100, 0], ['long-bench', 117.6, 99.8, 270], ['long-bench', 115, 98.4, 0], ['log-pile', 119.6, 98.6, 60], ['log-pile', 118.4, 96.8, 60], ['stump', 113.4, 98.8, 0], ['long-bench', 98.8, 100.2, 200], ['finger-post', 107.4, 80.9, 0, 'skarn-post-6', 'The Goat’s Opinion@0|Everyone Else’s@110'], ['mushroom-ring', 97, 103.4, 0],
  // the castle: somebody still weeds the ditch
  ['mossy-bench', 138.4, 138.9, 0], ['mossy-bench', 143, 138.9, 0], ['urn', 135.2, 138.8, 0], ['urn', 145.8, 138.8, 0], ['statue', 112.6, 131.4, 90, 'castle-back', 'Whoever This Was'], ['grave', 119.2, 135.2, 270], ['wheelbarrow', 131.4, 130.6, 40],
  // the moor: the fold's trough, the hut on wheels and its fire, the stones that walk to the ring
  ['trough', 100.6, 125.2, 340], ['campfire', 108.6, 130.4, 0], ['long-bench', 110.6, 131.2, 250],
  ...all('standing-stone', 0, [[79.6, 121.6, 20], [79.4, 126.4, 60], [77, 125, 10], [77, 129.6, 75], [74, 127, 40], [73.6, 131.2, 15]]),
  // the falls, the breather, the rapids
  ['long-bench', 186.4, 134.3, 270], ...strung('rail-fence', 2.3, [[184.6, 135.3], [189.2, 135.1]]), ['rail-fence', 189.4, 133.9, 90], ['long-bench', 197, 132.2, 90], ...strung('rail-fence', 2.3, [[195, 132.9], [199.8, 133]]), ['rail-fence', 239.9, 100.2, 75], ['rail-fence', 239.9, 102.6, 90], ['long-bench', 237.2, 102.6, 270], ['long-bench', 237.4, 104.6, 270], ['coin-viewer', 239, 101.9, 270], ['finger-post', 235.4, 106, 0, 'skarn-post-7', 'Lake Orrin@100|Overfell@220|A Sit Down@0'], ['long-bench', 232.6, 74.5, 180]];

export const TREES = [
  // 1. the tree line above Skarnfoot: closer on the right hand, open on the left where the meadow shows
  ...some('tree-larch', .75, 1.4, [[174.8, 95.9, 1.3], [178.8, 95.6, 1.1], [180.8, 93.4, 1.45], [187.4, 90.4, 1.25], [189.8, 89.2, .8], [192, 88, 1.1], [177.4, 88.8, 1.2], [180.4, 86.8, .8], [182.6, 87.8, .65], [174.6, 89.6, .7], [191.8, 82.8, .7], [194, 95.6, 1.2], [190.6, 93.2, 1]]),
  ...some('tree-spruce', .7, 1.4, [[179.4, 95.2, 1.2], [185, 91.6, 1.35], [183, 92.6, .75], [190, 96.6, 1.1], [180.6, 98.4, .9], [195.6, 92.6, 1.3], [198.8, 91, .9]]),
  // 2. the meadow: three clumps that make rooms of it, and one larch that would rather be alone
  ...group('tree-larch', 153.6, 85, [[0, 0, 1.45], [-.8, 2.3, 1], [-1.8, 1.1, 1.15], [.4, -1.8, .8], [3, -.8, .65]]), ...group('tree-larch', 174.4, 85.2, [[0, 0, 1.3], [-2, -.6, .95], [1.4, -1.8, 1.05], [-.6, 1.8, .7]]), ...group('tree-spruce', 133, 88.6, [[0, 0, 1.5], [1.6, 1.8, 1.05], [-1.9, 1.2, 1.2], [-.8, -2, 1], [1.8, -1.6, .7, 'tree-larch'], [-2, 3.6, .85, 'tree-larch']]), ['tree-larch', 163.4, 90.4, 1.55], ...group('tree-birch', 144.6, 97.6, [[0, 0, 1.2], [1.4, .9, .9], [-1.1, 1.3, .75]]), ...group('tree-rowan', 151.2, 97.4, [[0, 0, 1.1], [.6, 1.4, .75]]),
  // 3. round the first hut: the last real trees, and small
  ['tree-larch', 196.8, 75.2, .7], ['tree-larch', 202.2, 76.3, .6], ...some('tree-juniper', .7, 1.3, [[202.4, 75.6, 1.1], [198.4, 74.9, .8]]),
  // 4. the traverse: mugo mats against the wall, thick, gone where the view is
  ...some('tree-mugo', .6, 1.5, [[195.2, 74, 1.3], [194.1, 73.7, .7], [193.2, 73.5], [189.6, 72.4, .8], [182.6, 71.5, 1.4], [181.4, 71.3, .8], [180.4, 71.4, 1], [174.4, 71.3, 1.2], [173.6, 71, .7], [169.4, 71.4, 1.4], [168.2, 71.2, .8], [195.4, 78.2, 1.2], [192, 76.9, .8], [190.6, 76.4, 1.3], [142.4, 74.8], [146.8, 70.6], [155.2, 71.7, .9], [158.8, 66.2], [183.6, 67.2], [187, 67.1, 1.3], [188, 67.2, .7], [126.8, 65.6, .9], [128, 65.1, .6]]),
  // ... and in mats on the wall itself (needs tree-mugo to be a 'cliff' kind in kinds.mjs; refused until then, no harm done)
  ...some('tree-mugo', .7, 1.5, [[186.6, 77.4, 1.3], [185.4, 76.9, .8], [184.8, 78, 1], [178.6, 77.2, 1.4], [177.2, 77.8, .9], [173.6, 76.8, .7], [153.2, 77.2, 1.2], [151.8, 76.6, .8], [151.6, 78.2, 1.4], [150.2, 77.4, 1], [145.4, 78.4, 1.3], [144.2, 77.6, .8], [139.6, 76.4, 1], [138.4, 77.2, 1.4], [137.4, 76, .7], [130.6, 75.4, 1.2], [129.4, 74.6, .8], [122.4, 73.2, 1.1], [116.2, 70.6, 1.3], [115, 69.4, .8]]),
  // 8. the ice tarn: juniper and two bent larches, nothing taller
  ['tree-larch', 220.9, 59, .55], ['tree-larch', 219.4, 64.2, .7], ...some('tree-juniper', .7, 1.2, [[217.6, 63.9], [218.2, 64.4], [212.2, 64.6], [211.4, 65.4]]), ...some('tree-mugo', .7, 1.3, [[213.6, 63.6], [216.7, 63.6]]),
  // the run: slalom posts that happen to be trees
  ...some('tree-spruce', .6, 1.3, [[192.4, 67.4, .8], [195.4, 67.8, 1.1], [198, 68.2, .7], [203.6, 69.6, 1], [192.8, 62.7, .9], [214.1, 78.9, 1], [210.6, 81.8, 1], [208.3, 85.1, 1.2], [204.2, 89.9, 1.1], [201.8, 93.6, 1.35], [219.4, 85, 1.2], [212.8, 88.6, .9], [210, 91.4, 1.4], [208, 94.6, 1], [200.6, 96, .8]]), ...some('tree-larch', .7, 1.3, [[200.8, 68.9, .9], [206.6, 69.9, .7], [215.4, 88, 1.2], [211.4, 94.6, 1.1], [199.4, 92, 1.3], [203, 91, .7], [198.2, 95, 1.1]]),
  // the great larch of the Long Spruces, and a ring of quiet round it
  ['tree-larch', 100.4, 98, 1.6], ...group('tree-birch', 104.8, 94.6, [[0, 0, 1.1], [1, 1.4, .8], [-.6, 1.8, .7]]), ...group('tree-birch', 104, 114.2, [[0, 0, 1.25], [-1.6, .8, .9], [.4, 1.9, .75]]), ...group('tree-birch', 113.4, 115.4, [[0, 0, 1.1], [1.7, .5, .8], [.6, -1.6, .95]]), ...group('tree-birch', 126.4, 112.6, [[0, 0, 1.2], [1.6, .6, .9], [-1.1, 1.2, .7]]),
  // the castle: yews that were a hedge once, an orchard nobody picked, thorns in its gaps
  ...some('tree-yew', .8, 1.3, [[132.6, 120.4, 1.2], [128, 121.4, 1], [146.6, 124.2, 1.1], [132.8, 135.8, .9]]), ...some('tree-dead', .7, 1.2, [[134.4, 128.4, 1.1], [150.8, 126.4, .8], [119.6, 129.6, 1], [127.2, 137.6, .9]]),
  ...some('tree-apple', .75, 1.4, [[124.6, 129.2], [121.4, 128.5, .9], [116.4, 128.6], [124.8, 133.6, 1.4], [120.6, 133.4], [112.6, 128.2, 1.2], [122.6, 136.4], [116.2, 134.6]]), ...some('tree-pear', .8, 1.5, [[125.6, 136.2, 1.4], [116.4, 131.2, .8], [111, 133.8, 1.2]]), ...some('tree-thorn', .7, 1.2, [[122.8, 131.4, .7], [118.6, 131.6, .8], [130.4, 138.6, 1]]),
  // the moor: single trees that lean, a long way from each other
  ...some('tree-rowan', .7, 1.3, [[92.6, 118.2, .9], [105.8, 123.4, .8], [114, 121.6, 1.1], [89.4, 113.6, 1], [118.4, 119.6, .9]]), ...some('tree-thorn', .7, 1.3, [[84.2, 124.6, .9], [105.2, 117.8, .8], [101.8, 118.8, 1.1]]), ...group('tree-birch', 118.6, 123.2, [[0, 0, 1.2], [-1.6, -.4, .9], [.4, -1.7, .7]]),
  // the tarn, the scarp and the falls: birches in threes, set so that the water shows between them
  ...some('tree-birch', .7, 1.3, [[153, 116.4, 1.25], [154.6, 115.2, .9], [151.4, 115.2, .75], [172.6, 129.2, 1.2], [168.8, 129.5, .85], [165.2, 129.3, .7], [153.4, 128.4, 1], [150.8, 124.2, .8], [180.4, 117.2, .8]]), ...group('tree-birch', 161, 135, [[0, 0, 1.3], [1.9, .2, 1], [-1.5, .7, .7]]), ...some('tree-rowan', .7, 1.3, [[189.9, 118, 1.2], [195, 116.8, .8], [184.6, 119.2, 1], [188.6, 123.4, 1.1], [183.4, 125, .8], [173.6, 134.2, 1.1], [168.6, 140, .9], [180.6, 132, 1.2], [157.7, 140.4, .8], [193.6, 128.6, 1.1], [199.4, 132.6, 1.2]]),
  // the pass road to the lake: rowans in pairs, the last pair frames the water
  ...some('tree-rowan', .8, 1.3, [[238.4, 109, 1.1], [237.2, 98.8, 1.25], [244, 108.3, 1.2], [243.2, 103, 1], [249.6, 106.8, 1.1], [249.2, 102.4, 1.3], [255.8, 105.5, 1], [255.2, 101.2, 1.15]]), ...group('tree-birch', 235, 97, [[0, 0, 1.2], [1.3, -1.3, .8], [-1, -1.5, .9]]),
  // Overfell and the skylark ground: shelter at the back, open sky in the middle
  ...group('tree-birch', 224.4, 104.8, [[0, 0, 1.3], [1.6, .8, .95], [-.6, 1.8, .8]]), ...group('tree-rowan', 214.6, 107, [[0, 0, 1.2], [-1.5, .6, .8]]), ...some('tree-spruce', .8, 1.4, [[200.4, 127.8, 1.2], [203, 127.4], [205.8, 128, 1.4], [208.8, 127.6]]), ...some('tree-birch', .8, 1.2, [[192.6, 113.4], [198.4, 110.2, 1.1], [238.8, 113], [238.2, 116, 1.1]])];

export const PLANTS = [
  // the loud meadow in drifts, longest where the cows cannot be bothered to go
  { kind: 'meadow', poly: drift(167.4, 88, 4.4, 2.6, -.3) }, { kind: 'meadow', poly: drift(157.6, 94.8, 2.6, .8, .1) }, { kind: 'meadow', poly: drift(141.6, 83.4, 5, 1.7, .1) }, { kind: 'meadow', poly: drift(138.6, 96.2, 1.6, 2.4, .6) }, { kind: 'alpine', poly: drift(177.4, 83, 3.6, 1.4, -.1) }, { kind: 'alpine', poly: drift(188.4, 81.6, 2.4, 1.2, -.4) },
  { kind: 'alpine', poly: drift(163.2, 71.9, 3, .6, 0) }, { kind: 'alpine', poly: drift(176.6, 71.7, 1.6, .5, 0) }, { kind: 'alpine', poly: drift(214.6, 63.9, 1.8, .6, .1) }, { kind: 'alpine', poly: drift(222.4, 67.6, 2, 1.2, .1) }, { kind: 'alpine', poly: drift(205.4, 69, 2, .8, .1) },
  // the ditch garden: two pale beds in the shadow of the rock; who weeds them is not discussed
  { kind: 'bed', poly: [[139.6, 124.6], [139.4, 126.3], [136, 127], [133.6, 129.2], [133.2, 132.2], [131.4, 132.2], [131.7, 128.2], [135.2, 125]], tones: ['#e9e4ee', '#c9bfd8', '#8f86a8'] }, { kind: 'bed', poly: [[143.4, 124.8], [147.6, 125.6], [151, 128], [152, 131], [150.6, 131.2], [149.4, 129], [146.8, 127.2], [143.4, 126.6]], tones: ['#e9e4ee', '#d8c4cc', '#6f7f8f'] },
  { kind: 'meadow', poly: drift(118.6, 131.4, 6, 1, 0) }, { kind: 'bed', poly: [[136.2, 136.2], [143.4, 136.6], [143, 137.1], [136.4, 137]], tones: ['#efe9dc', '#b9a9c9'] },
  // moor flowers: by the stones, by the fold, over the skylark ground; a glade each in the wood
  { kind: 'meadow', poly: drift(76.4, 120.6, 3.4, 1.4, .4) }, { kind: 'meadow', poly: drift(100.6, 120.4, 2.8, 1, -.2) }, { kind: 'meadow', poly: drift(217, 105, 3, 2, .2) }, { kind: 'meadow', poly: drift(224.4, 98.4, 3.6, 1.2, .1) }, { kind: 'meadow', poly: drift(231, 112, 1.8, 3, 0) }, { kind: 'meadow', poly: drift(103.8, 99.4, 1.6, 2.6, 0) }, { kind: 'meadow', poly: drift(97, 97, 1.8, 2.8, .2) }, { kind: 'meadow', poly: drift(226.6, 90.6, 2.4, 1.4, .5) }];

const MOOR = ['heather', 'heather', 'heather', 'gorse', 'boulder', 'rock-small', 'bracken'], WOOD = ['fern-bank', 'fern-bank', 'fallen-log', 'boulder', 'mushroom-ring', 'bramble'];
export const WOODS = [
  { id: 'long-spruces', gap: 2.35, fill: 1, poly: [[80, 80], [84, 68], [90, 66], [96, 70], [101, 74.6], [102, 79], [107, 82], [106, 90], [103, 93], [98.6, 92.6], [96, 96], [97, 101], [101.6, 103], [106, 101], [109, 102], [105.6, 112], [100, 114], [92, 113], [84, 111], [81, 96]], mix: { 'tree-spruce': 7, 'tree-larch': 2, 'tree-birch': 1 }, under: WOOD },
  { id: 'cliff-larches', gap: 2.1, fill: 1, poly: [[110, 78], [122, 79], [124.4, 88], [125.6, 99], [121, 98], [118, 95.6], [112, 96.6], [110, 91], [112, 84]], mix: { 'tree-larch': 6, 'tree-spruce': 3, 'tree-birch': 1 }, under: WOOD },
  { id: 'burners-wood', gap: 2.1, fill: 1, poly: [[111, 104], [122, 105], [130, 104.4], [135, 110], [128, 111], [116, 113], [108.6, 112]], mix: { 'tree-spruce': 4, 'tree-larch': 3, 'tree-birch': 3 }, under: WOOD },
  { id: 'terrace-rim', gap: 2.1, fill: 1, poly: [[126.6, 81], [131, 80.6], [134, 83], [131, 86], [131, 93], [133.4, 96.4], [128.4, 98.4]], mix: { 'tree-larch': 5, 'tree-spruce': 4 }, under: ['bracken', 'boulder', 'rock-small'] },
  { id: 'rim-south', gap: 2.1, fill: 1, poly: [[133, 101.6], [138, 99.4], [143, 102], [150, 103], [152, 107.6], [144.6, 108], [138, 106]], mix: { 'tree-larch': 3, 'tree-spruce': 3, 'tree-birch': 2, 'tree-rowan': 1 }, under: ['bracken', 'boulder', 'heather'] },
  { id: 'under-the-hut', gap: 2.1, fill: 1, poly: [[193, 90], [200, 88.4], [207, 84.6], [206, 88], [201.6, 92], [200, 95.6], [198, 101], [192.4, 102], [191.6, 97]], mix: { 'tree-spruce': 6, 'tree-larch': 3, 'tree-rowan': 1 }, under: WOOD },
  { id: 'cold-shelf', gap: 2.1, fill: 1, poly: [[212, 91.6], [218, 84], [223, 75], [230, 78.6], [238, 80], [246, 81], [244, 92], [238, 95], [231, 93.4], [226, 93], [221, 92.6]], mix: { 'tree-spruce': 6, 'tree-larch': 2, 'tree-birch': 2, 'tree-rowan': 1 }, under: WOOD },
  { id: 'orrin-foot', gap: 3, fill: .8, poly: [[246, 88], [254, 86.4], [259, 88], [260, 98], [247, 100.4], [245.6, 96]], mix: { 'tree-birch': 5, 'tree-alder': 3, 'tree-rowan': 2 }, under: ['bracken', 'fern-bank', 'boulder'] },
  { id: 'orrin-foot-south', gap: 3, fill: .8, poly: [[242, 111], [258, 108], [259, 118], [250, 124], [242, 122]], mix: { 'tree-birch': 4, 'tree-oak': 2, 'tree-rowan': 2 }, under: ['bracken', 'fern-bank', 'boulder'] },
  { id: 'heath-west', gap: 2.4, fill: .06, poly: [[84, 118], [98, 124], [112, 121], [120, 119], [119, 128], [110, 134], [98, 131], [87, 127]], mix: { 'tree-thorn': 1, 'tree-rowan': 1 }, under: MOOR },
  { id: 'heath-tarn', gap: 2.4, fill: .05, poly: [[150, 127], [160, 130], [176, 132], [188, 129], [190, 133], [172, 138], [158, 139.4], [148, 126]], mix: { 'tree-rowan': 2, 'tree-birch': 2 }, under: MOOR },
  { id: 'heath-skylark', gap: 2.6, fill: .04, poly: [[209, 98], [221, 97], [230, 99], [233, 107], [231, 115], [222, 111], [212, 109]], mix: { 'tree-rowan': 1, 'tree-thorn': 1 }, under: MOOR },
  { id: 'heath-orchard', gap: 2.4, fill: .02, poly: [[111, 127], [127, 128], [126, 137], [112, 135]], mix: { 'tree-thorn': 1 }, under: ['bramble', 'bramble', 'bracken', 'rock-small'] },
  { id: 'old-mans-hem', gap: 3, fill: .6, poly: [[60, 104], [66, 105], [74, 108], [75.6, 112], [68, 113], [60, 117]], mix: { 'tree-birch': 3, 'tree-spruce': 2, 'tree-rowan': 1 }, under: MOOR }];

export const SPOTS = [
  ['sk-meadow-gather', 'gathering', 156, 90.6, 0, 1.6], ['sk-dairy-tables', 'tables', 147.6, 91.4, 0, 1], ['sk-low-hut', 'tables', 199.4, 80.2, 90, 1.2], ['sk-chain-view', 'lookout', 158, 74.4, 0, .8], ['sk-high-hut', 'tables', 122.4, 67.6, 270, 1.1],
  ['sk-crust', 'cafe', 179.6, 51.6, 0, 1.6], ['sk-top-queue', 'queue', 186.8, 51.8, 180, 1], ['sk-run-start', 'gathering', 182.6, 53.4, 0, .9], ['sk-skate', 'playground', 215.6, 59, 0, 2], ['sk-sauna', 'gathering', 212.2, 56.5, 0, .7], ['sk-summit', 'lookout', 153, 35.4, 0, 1.2],
  ['sk-bottom-queue', 'queue', 185.4, 101.4, 0, 1.2], ['sk-finish', 'gathering', 204, 100.6, 0, 1.6], ['sk-burners', 'gathering', 115.4, 100.6, 0, 1.4], ['sk-castle-view', 'lookout', 140.4, 138.2, 0, 1], ['sk-castle-court', 'stage', 142, 131.6, 0, 1.6], ['sk-fold', 'yard', 100.8, 126.4, 0, 1.2], ['sk-breather', 'lookout', 238.6, 103.6, 270, 1], ['sk-falls', 'lookout', 187.8, 134.4, 270, .8], ['sk-rapids', 'lookout', 234.6, 74.8, 180, .9]];
