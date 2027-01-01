// LAKE ORRIN. One idea: people come here to be improved, and the lake waits. The shore walk goes right round it like a sentence with commas: every two minutes a bay
// with a bench, and every bench frames one other thing (the temple, the steam, the pier, the wild rock). The town is trim, the west bank is reeds and boats,
// the north is dark pines over a rock wall, the east is grass and cold water.
const r2 = v => Math.round(v * 100) / 100;
const row = (kind, a, b, n, s = 1) => Array.from({ length: n }, (_, i) => [kind, r2(a[0] + (b[0] - a[0]) * i / (n - 1)), r2(a[1] + (b[1] - a[1]) * i / (n - 1)), r2(s * (.88 + .26 * Math.abs(Math.sin(i * 2.3 + a[0]))))]);

export const PATHS = [
  { id: 'boathouse-step', tier: 'trail', w: 1.5, line: [[266.4, 74], [267.2, 73.8]] },
  { id: 'little-orrin-landing', tier: 'trail', w: 1.4, line: [[264.4, 86.6], [267.4, 86.6]], s: 'gravel' }, { id: 'kettle-boat-path', tier: 'trail', w: 1.4, line: [[361.6, 80.2], [357.9, 80.2]], s: 'gravel' },
  { id: 'temple-path', tier: 'trail', w: 1.4, line: [[290.4, 76.4], [293.4, 76.6]], s: 'gravel' },
  { id: 'kettle-landing', tier: 'trail', w: 1.4, line: [[338.6, 79], [336.4, 78.8], [335.2, 79.2]], s: 'gravel' },
  { id: 'steam-path', tier: 'trail', w: 1.3, line: [[331.2, 83.8], [331.2, 82.6]], s: 'gravel' },
  { id: 'meadow-steps', tier: 'trail', w: 1.5, line: [[349.4, 110], [347.6, 107.6], [346.5, 105], [346.2, 103.7]] },
  
  { id: 'pine-stair', tier: 'trail', w: 1.4, line: [[314, 52], [313, 49.4], [310.4, 47.6]], steps: 1 },
  // the common between the hill village and the lake line: in from the village road, from the stop and from the cliff walk
  { id: 'common-west', tier: 'trail', w: 1.6, line: [[229.4, 130.3], [233.4, 130.6]] }, { id: 'common-east', tier: 'trail', w: 1.6, line: [[266.3, 133.4], [263.6, 134.5], [261.7, 134.5]] }, { id: 'common-south', tier: 'trail', w: 1.5, line: [[253.4, 141.7], [253.4, 139.8]] },
  { id: 'nursery-way', tier: 'trail', w: 1.4, line: [[239, 152.8], [242.6, 152.8]] }, { id: 'pear-way', tier: 'trail', w: 1.4, line: [[229.8, 135.9], [227.6, 135.5]] },
  { id: 'picnic-turn', tier: 'trail', w: 1.4, line: [[262.4, 111], [260, 112], [258.4, 113.6]] }];

const bay = (id, name, poly) => ({ id, name, poly, floor: 'gravel', border: 0 });
export const PLACES = [
  bay('lake-comma-1', 'The First Comma', [[265.2, 94.2], [267.6, 93.8], [267.6, 97.4], [264.8, 97.4]]),
  bay('boathouse-yard', 'The Boathouse Yard', [[266.8, 71.6], [268.2, 71.6], [268.2, 77.4], [266.8, 77.4]]),
  bay('lake-comma-2', 'The Second Comma', [[287.4, 57.2], [291.2, 56.2], [291.6, 57.8], [288.2, 58.9]]),
  bay('pine-look', 'The Pine Look', [[307.6, 45.8], [312.2, 45.6], [312.2, 48.2], [307.6, 48.4]]),
  bay('lake-comma-3', 'The Third Comma', [[333.6, 54.4], [337.2, 55.2], [336.6, 57], [333.2, 56.2]]),
  bay('little-orrin-hard', 'The Little Orrin Boat', [[266.4, 85.9], [268.4, 85.9], [268.4, 87.9], [266.4, 87.9]]), bay('kettle-steps', 'Undress Here', [[337.4, 78.1], [339.4, 78.1], [339.6, 79.6], [337.6, 80]]),
  bay('kettle-hard', 'The Kettle Boat', [[357.8, 78.6], [361.4, 78.6], [361.4, 81.6], [357.9, 81.6]]),
  { id: 'steam-terrace', name: 'The Boil', poly: [[327.7, 77.2], [329.4, 75.9], [332.6, 75.8], [334.2, 77.6], [334.2, 81.2], [333, 82.8], [329.6, 82.8], [328, 81.4]], floor: 'flags', border: .3 },
  { id: 'temple-lawn', name: 'The Lawn of Minor Doubts', poly: [[292.8, 73.4], [299.6, 73.4], [299.6, 79], [292.8, 79]], floor: 'lawn', border: 0 },
  { id: 'bathing-meadow', name: 'The Bathing Meadow', poly: [[339, 107.6], [347.6, 103.9], [352, 100], [355.2, 101.4], [353.4, 104.4], [346, 109.6], [339.6, 112]], floor: 'lawn', border: 0 },
  { id: 'picnic-lawn', name: 'The Long Lunch', poly: [[254.4, 112.4], [259.6, 112.4], [260.8, 114.4], [260.6, 118.4], [254.8, 118.2]], floor: 'lawn', border: 0 },
  // open and level on purpose: the travelling fair stands here (assets/garden/vale-fair.json), and on every other day there are games at its village end and the view over its edge
  { id: 'halfway-common', name: 'Halfway Common', poly: [[232.4, 129.4], [238, 128.9], [250, 128.7], [260.4, 129], [261, 132], [260.8, 140], [248, 140.3], [240.4, 140], [239.6, 138.4], [232.6, 137.4]], floor: 'lawn', border: 0 }];

export const MARKS = [
  ['boathouse', 'lake-boathouse', 270.2, 74.2, 90, 'Oars & Remorse', [5, 4]],
  ['temple', 'orrin-temple', 296.2, 76.4, 90, 'The Temple of Minor Doubts', [4, 4]],
  ['steam-bath', 'kettle-bath', 331, 78.6, 0, 'The Boil', [4.4, 3.6]],
  ['mountain-hut', 'angler-cabin', 351.9, 65.7, 218, 'Nothing Yet', [3.4, 2.8]]];

export const PLANTS = [
  // the reed bays of the west bank, and a fringe for the angler
  { kind: 'reedbed', poly: [[267.6, 98.4], [269.4, 98], [274.4, 103.4], [279.6, 105], [279, 106.4], [272.6, 105.6], [268.8, 102.4]] },
  { kind: 'reedbed', poly: [[267.4, 82.4], [270.9, 82], [270, 85], [267.6, 85]] }, { kind: 'reedbed', poly: [[267.4, 88.4], [269.6, 88.4], [269.6, 92.6], [267.6, 92.8]] },
  { kind: 'reedbed', poly: [[354.4, 70], [355.8, 71.6], [357, 76.4], [355.6, 76.6], [354.2, 72.6]] }, { kind: 'reedbed', poly: [[355.6, 88], [357.4, 88], [356.2, 94.4], [354.2, 97.2], [352.8, 96.6]] }, { kind: 'reedbed', poly: [[319.6, 107.2], [326.4, 107.4], [326.2, 109], [319.6, 108.6]] },
  // flowers: a bed for the temple, one for the steam, wild grass beside the mown
  { kind: 'lavender-row', line: [[293.4, 73.8], [299.2, 73.8]] }, { kind: 'lavender-row', line: [[293.4, 78.8], [299.2, 78.8]] },
  
  { kind: 'meadow', poly: [[356.4, 101], [358.2, 96.6], [359.4, 96.4], [358.6, 99.8], [357, 102.6], [353.6, 105.4], [350.4, 107.6], [350, 107]] }, 
  { kind: 'meadow', poly: [[273.8, 65.2], [281.4, 60.2], [282.6, 61.6], [275, 67.6]] }, { kind: 'hedge', line: [[253.8, 111.8], [253.8, 118.8], [260.6, 119]] }];

export const TREES = [
  // west: willows let their hair down between the reeds; the gaps are the views
  ['tree-willow', 267.8, 84.2, .8], ['tree-willow', 267.8, 99.6, 1.2], ['tree-willow', 270.8, 106.6, .9], ['tree-alder', 271.4, 68.4, .8], ['tree-alder', 272.8, 67.4, 1.1], ['tree-willow', 322.6, 109.6, 1.15],
  // north: a few great pines of their own on the rock, before the wood begins
  ['tree-pine', 294.6, 56.3, 1.3], ['tree-pine', 299.6, 55.3, 1.05], ['tree-pine', 301.8, 55.2, 1.45], ['tree-pine', 323, 55.1, 1.2], ['tree-pine', 325, 55.6, .85], ['tree-pine', 328.6, 55.4, 1.4],
  ['tree-birch', 283.4, 60.8, .9], ['tree-birch', 285, 60.2, 1.15], ['tree-birch', 284.2, 61.2, .7],
  // east: the angler's three alders, then nothing until the meadow's one lime
  ['tree-alder', 348.6, 61.9, .9], ['tree-alder', 354.4, 68.2, 1.1], ['tree-willow', 356.4, 73.6, .8], ['tree-lime', 353.4, 102.4, 1.3], ['tree-birch', 340, 109.4, 1], ['tree-birch', 340.6, 110.8, .75],
  // Little Orrin: four cypresses stand to attention, one willow does not
  ['tree-cypress', 292.8, 74.4, 1], ['tree-cypress', 299.6, 74.4, 1.05], ['tree-cypress', 292.8, 78.4, .95], ['tree-cypress', 300.1, 78.6, 1], ['tree-willow', 301.4, 77.2, .75],
  // the Kettle: birches in the steam, red maples where the bathers undress
  ['tree-acer', 328.4, 72.6, 1.1], ['tree-acer', 334.6, 73.6, .9], ['tree-birch', 338.9, 77.4, 1.1], ['tree-birch', 326.1, 83.8, .8], ['tree-pine', 331.4, 71.8, .8],
  // the long lunch, under limes
  ...row('tree-lime', [255.6, 113.6], [255.6, 117.4], 2, .95), ['tree-lime', 259.6, 117.6, .85],
  // Halfway Common: limes along its back, a pair where each road comes in, and never one on the grass
  ...row('tree-lime', [248.4, 143.6], [260.4, 143.6], 4, 1.05), ['tree-oak', 231.9, 139.6, 1.1], ['tree-lime', 231.9, 127.6, .9], ['tree-oak', 262.2, 127.4, .9], ['tree-birch', 262.3, 137.2, .85], ['tree-birch', 262.6, 138.6, 1],
  // the wide meadow over the river: one group of oaks, and room
  ['tree-oak', 345.6, 125.6, 1.45], ['tree-oak', 349.2, 127.4, 1.1], ['tree-oak', 347, 129.4, .85], ['tree-thorn', 341.4, 130, .9]];

export const WOODS = [
  { id: 'orrin-pines-west', poly: [[266, 60], [272, 54.6], [282, 51.6], [293, 49], [293, 41], [272, 42], [262, 52]], gap: 2.7, fill: .78, mix: { 'tree-pine': 6, 'tree-spruce': 3, 'tree-birch': 2, 'tree-rowan': 1 }, under: ['fern-bank', 'boulder', 'heather', 'fallen-log'] },
  { id: 'orrin-pines-middle', poly: [[296, 48.6], [306, 48], [306.6, 40], [296, 40]], gap: 2.8, fill: .8, mix: { 'tree-pine': 6, 'tree-spruce': 2, 'tree-rowan': 1 }, under: ['fern-bank', 'boulder', 'heather'] },
  { id: 'orrin-pines-east', poly: [[315, 48.4], [330, 49.4], [342, 52], [350, 54], [350, 44], [330, 40], [315, 40]], gap: 2.8, fill: .74, mix: { 'tree-pine': 6, 'tree-spruce': 2, 'tree-birch': 2 }, under: ['fern-bank', 'boulder', 'heather', 'fallen-log'] }];

export const THINGS = [
  // the commas: a bench, a post, one thing to use
  ['stone-bench-long', 266.4, 94.8, 270, null, 'A Bench, Facing Facts'],
  ['iron-bench', 289.8, 57, 0], ['telescope', 288.4, 58.1, 0, 'temple-glass', 'The Temple, Closer'], ['iron-bench', 335.2, 55.4, 0], ['ld-mile', 336.6, 55.9, 0],
  ['long-bench', 309, 46.4, 0], ['long-bench', 311, 46.4, 0], ['ld-toposcope', 310, 47.6, 0, 'pine-toposcope', 'What You Are Looking At'],
  // the boathouse
  ['pier-3', 273.4, 72.2, 270], ['rowing-boat', 274.6, 74.6, 90], ['rowing-boat', 274.4, 76.8, 80], ['old-anchor', 267.2, 77, 90], ['lifebuoy-post', 268.6, 71, 90],
  // the ferries
  ['pier-3', 269.6, 86.9, 270], ['ships-bell', 266.2, 85.6, 180, 'little-orrin-bell', 'Ring for the Boat'], ['ships-bell', 359.8, 81.4, 0, 'kettle-bell', 'Ring for the Kettle Boat'], ['iron-bench', 359.8, 78.9, 0], ['pier-3', 356.6, 80.2, 90],
  // Little Orrin, the Kettle: undress, simmer, regret nothing
  ['stone-bench', 297.8, 79.2, 0], ['urn', 293.4, 75.4, 0], ['urn', 293.4, 77.4, 0],
  ['beach-hut', 336.3, 76.8, 90, null, 'Hut of Dignity'], ['beach-hut', 327.1, 76, 330, null, 'Hut of Haste'], ['brazier-street', 333.4, 82.2, 0], ['stone-bench', 329.2, 81.9, 0], ['lifebuoy-post', 337.8, 81.6, 90],
  // the bathing meadow
  ['pier-2', 346.2, 102.3, 180], ['beach-hut', 342.4, 109.6, 160, null, 'Changed'], ['beach-hut', 344.4, 108.8, 158, null, 'Changed Utterly'],  ['deckchair', 342.2, 106.9, 160], ['deckchair', 343.4, 106.5, 160], ['picnic-blanket', 350.6, 104.2, 60], ['lifebuoy-post', 344.6, 104.9, 180], ['pedalo', 343, 102.6, 160], ['pedalo', 341.2, 103.3, 160],
  // the angler, who has not had a bite since the spring of some year or other
  ['old-angler', 353.5, 69.3, 45], ['fish-crates', 349.4, 63.2, 30], ['log-pile', 350.6, 62.4, 30],
  // Halfway Common: the games at the village end, two benches for the view over the edge, one bench to watch from
  ['maypole', 234.9, 135, 0, 'common-maypole'], ['quoits', 236.4, 136.9, 90], ['bench-double', 236, 132.9, 90], ['long-bench', 243, 129.3, 180], ['long-bench', 253, 129.1, 180],
  // the long lunch
  ['picnic-blanket', 257.4, 114.4, 20], ['tavern-table', 257.6, 116.4, 0], ['hammock', 255.6, 115.5, 90]];

export const SPOTS = [
  ['lake-first-look', 'lookout', 266, 96, 270, 1], ['boathouse-hire', 'moor', 274.6, 75.6, 90, 1.4], ['boathouse-yard-spot', 'yard', 267.5, 74.4, 90, 1.2], ['pine-lookout', 'lookout', 310, 47, 0, 1.2], ['temple-doubters', 'gathering', 297.4, 74.6, 0, 1.2], ['kettle-bathers', 'gathering', 332.6, 81.8, 0, 1.2], ['meadow-bathers', 'gathering', 348.6, 106.6, 0, 1.6], ['meadow-games', 'playground', 350, 107, 0, 1.4, 'football'], ['kettle-queue', 'gathering', 359.6, 80, 90, 1], ['long-lunch', 'tables', 257.6, 115.4, 0, 1.4, 'boules']];
