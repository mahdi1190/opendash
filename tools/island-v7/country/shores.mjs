// THE SHORES: the delta, the beaches, the isles and the far side of Saint Wenna. One idea for each piece of coast and no more: reeds and an open window for looking at
// birds; a wreck; a cold beach; three nests; a ring of glass; a stone circle that cannot count; two lighthouses that do not speak. Between them grass and wind.
const r2 = v => Math.round(v * 100) / 100;
const row = (kind, a, b, n, s = 1) => Array.from({ length: n }, (_, i) => [kind, r2(a[0] + (b[0] - a[0]) * i / (n - 1)), r2(a[1] + (b[1] - a[1]) * i / (n - 1)), r2(s * (.86 + .28 * Math.abs(Math.sin(i * 2.9 + a[0]))))]);
const ring = (kind, x, z, r, n, ph = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + ph; return [kind, r2(x + Math.sin(a) * r), r2(z - Math.cos(a) * r), Math.round(((a * 180 / Math.PI) + 0) % 360)]; });
const HEATH = ['#8a4f7d', '#b07aa2', '#6f7f42'], MARRAM = ['#b9c07a', '#d6cf94', '#8fa065'], PASTURE = ['#c7c97a', '#f0ead2', '#9fb865'];

export const PATHS = [
  // the delta
  { id: 'hide-boards', tier: 'trail', w: 1.3, line: [[325, 239.6], [324, 236.6], [324.6, 233], [327, 230], [330.8, 227.9]], s: 'boards', steps: 1 },
  // the beach below the coast road, and the cold one on the far side
  { id: 'wreck-path', tier: 'trail', w: 1.4, line: [[246.8, 248.2], [247.2, 249.8], [246.6, 250.6]], s: 'sand' },
  { id: 'hut-walk', tier: 'trail', w: 1.4, line: [[253, 247.2], [253.6, 248.8], [257, 249.2], [260.4, 248.9]], s: 'sand' },
  { id: 'cold-side', tier: 'trail', w: 1.4, line: [[354.4, 204.6], [357, 208.2], [358.2, 212.4], [358.4, 217], [357.4, 226.4], [355, 230.6]], s: 'sand' },
  // the north-east cliffs
  { id: 'gale-walk', tier: 'trail', w: 1.4, line: [[361.8, 86.6], [364, 82], [366.6, 76.6], [365.4, 69], [363.2, 61.6], [361.8, 54], [357, 53.4], [349.4, 58.6]], s: 'turf' },
  // Saint Wenna: out to the west cliff and down to the seals; the circle; the other light; the graves
  { id: 'west-cliff', tier: 'trail', w: 1.4, line: [[246.6, 286.6], [242.4, 284.8], [242, 281], [245, 278.4], [249.6, 276.6], [253.4, 276.4], [255.4, 279.6], [255, 283.7]], s: 'turf', steps: 1 },
  { id: 'circle-path', tier: 'trail', w: 1.3, line: [[247.2, 290], [250.2, 289.6]], s: 'turf' },
  { id: 'other-light-path', tier: 'trail', w: 1.4, line: [[325.6, 285.2], [327, 284.6]], s: 'stony' },
  { id: 'grave-path', tier: 'trail', w: 1.3, line: [[291, 295.5], [291.2, 293.6]], s: 'gravel', steps: 1 }];

export const PLACES = [
  { id: 'quiet-deck', name: 'The Quiet Slot', poly: [[329.6, 228.8], [330.5, 227.2], [331.7, 227.9], [330.8, 229.5]], floor: 'boards', border: 0 },
  { id: 'the-huts-sand', name: 'The Quiet End', poly: [[251.4, 249.6], [261.6, 249.2], [261.6, 250.9], [251.4, 251.4]], floor: 'sand', border: 0 },
  { id: 'cold-sand', name: 'The Cold Side', poly: [[357.6, 212], [360.4, 212], [360.6, 216], [359, 222.6], [357, 228.4], [356.4, 226]], floor: 'sand', border: 0 },
  { id: 'dry-step', name: 'The Last Dry Step', poly: [[354.2, 229.8], [356, 229.4], [355.6, 231.4], [354.4, 231.4]], floor: 'sand', border: 0 },
  { id: 'circle-lawn', name: 'The Nine or Ten', poly: [[250, 289.4], [251.2, 286.8], [254, 285.8], [256.8, 286.8], [257.9, 289.4], [256.8, 292], [254, 293], [251.2, 292]], floor: 'lawn', border: 0 },
  { id: 'gale-seat', name: 'Hold Your Hat', poly: [[362.6, 59.4], [364.8, 59.6], [365.4, 62.6], [363.2, 63]], floor: 'gravel', border: 0 },
  { id: 'wenna-graves', name: 'The Good View', poly: [[288.6, 291.4], [294.6, 291.4], [294.6, 294], [288.6, 294]], floor: 'lawn', border: 0 },
  { id: 'nest-lawn', name: 'The Heronry', poly: [[357, 256.6], [360, 255.6], [364.4, 256], [366, 258.4], [363.4, 260], [358.4, 259.4]], floor: 'lawn', border: 0 }];

export const MARKS = [
  ['lighthouse', 'other-light', 329.2, 284.2, 90, 'The Other Light', [3.8, 3.8]],
  ['shipwreck', 'the-wreck', 243.7, 251.9, 290, 'The Punctual', [4, 2]]];

export const PLANTS = [
  // reeds: round the village on legs, along both mouths of the Orrin, about the marsh pools
  { kind: 'reedbed', poly: [[331.6, 227.4], [336.6, 226.4], [341.4, 229], [348.6, 231.6], [346, 231.7], [336.4, 231.6], [332.6, 230.6]] },
  { kind: 'reedbed', poly: [[326.2, 232.4], [329.4, 229.6], [331.4, 231.4], [327.6, 233]] }, { kind: 'reedbed', poly: [[322.2, 241.4], [324.2, 241.4], [326.6, 246.2], [322.4, 246.4]] },
  { kind: 'reedbed', poly: [[315.4, 224], [320.4, 222], [321, 224.6], [317.6, 228.4], [316.6, 233.6], [315.2, 233]] },
  { kind: 'reedbed', poly: [[310.4, 208.8], [313.2, 206.9], [316, 206.7], [318.4, 207.4], [318, 208.2], [313.4, 208]] }, { kind: 'reedbed', poly: [[316.6, 216.6], [319, 216.4], [318.2, 220.6], [320.6, 222], [318, 222.4], [315.8, 219.6]] },
  { kind: 'reedbed', poly: [[338.4, 217.6], [340.4, 215.2], [340.8, 218], [339, 221.4], [336, 221.6]] }, { kind: 'reedbed', poly: [[342, 223.6], [346, 225.2], [351, 228], [353.4, 230.6], [351.6, 230.6], [345.6, 227.2]] },
  // marram on the dunes
  { kind: 'meadow', poly: [[248.4, 249.2], [250.4, 248.8], [250.8, 251.4], [248.2, 251.6]], tones: MARRAM }, { kind: 'meadow', poly: [[262.4, 246.6], [268.4, 246.4], [268.4, 248.2], [262.4, 248.8]], tones: MARRAM },
  { kind: 'meadow', poly: [[354.8, 209.4], [356.6, 210], [357.2, 214], [356.6, 219], [355, 219], [355.4, 214]], tones: MARRAM }, { kind: 'meadow', poly: [[351.6, 226.4], [355.6, 225.6], [355.2, 229], [353.4, 230.6]], tones: MARRAM },
  // heather on the south side of Saint Wenna, and along the gale walk
  { kind: 'meadow', poly: [[247.6, 294.6], [258, 298], [270, 298.8], [277, 297.6], [276.6, 299], [270, 300.2], [257, 299], [247, 295.6]], tones: HEATH }, { kind: 'meadow', poly: [[284, 296.8], [296, 297], [308, 297.4], [306, 299], [296, 298.8], [287, 298.2]], tones: HEATH },
  { kind: 'meadow', poly: [[263, 291.4], [272, 291.6], [276.6, 293.4], [270, 295.6], [262, 294.6]], tones: HEATH },
  { kind: 'meadow', poly: [[365, 65.2], [367, 73], [367.8, 77.4], [368.8, 73], [367.4, 67], [365.8, 63.8]], tones: HEATH }, { kind: 'meadow', poly: [[239.6, 282.6], [241, 279], [243.8, 277.4], [241.2, 281], [241.4, 285]], tones: HEATH },
  // the sheep's side of the island
  { kind: 'meadow', poly: [[304, 285.6], [312, 285.2], [317.6, 284], [318.6, 287], [311, 289.6], [304.4, 290.2]], tones: PASTURE },
  // Glass Skerry and the Fulmar
  { kind: 'alpine', poly: [[370, 199.2], [371.6, 198], [373.4, 198.4], [375, 198.6], [376.2, 200], [375.2, 201.4], [373.4, 201.6], [372.6, 202.8], [370.8, 202.2], [370.4, 200.8]] }, { kind: 'meadow', poly: [[353.6, 252.8], [357, 251.8], [363, 251.6], [367.6, 252.8], [369.6, 255.2], [366.4, 253.8], [359, 252.6], [354.4, 255.6]], tones: MARRAM }];

export const TREES = [
  // the delta: willows and dead wood
  ['tree-willow', 326.9, 228.1, 1.05], ['tree-willow', 342.4, 230.6, .85], ['tree-dead', 334.4, 229.2, .9], ['tree-willow', 314.6, 221.4, 1.2], ['tree-alder', 316.4, 226, .9], ['tree-willow', 324, 213.6, .8], ['tree-willow', 311.6, 206.6, .95], ['tree-dead', 317, 212.2, .8],
  ['tree-willow', 343.8, 208.6, 1.2], ['tree-willow', 343.3, 205.2, .8],
  // three nests on Heron Isle, in three dead pines, with a landlord
  ['tree-dead', 359.4, 256.8, 1.5], ['tree-dead', 362, 258.6, 1.3], ['tree-dead', 363.4, 256.6, 1.55], ['tree-pine', 370, 257.6, 1.2],
  // one pine on Glass Skerry, bent; one on the wreck beach
  ['tree-pine', 345.5, 276.4, 1.05], ['tree-pine', 241.8, 246.8, 1.2], ['tree-pine', 240, 245.4, .9], ['tree-thorn', 248.4, 245, .9],
  // the north-east: birches and thorn, all leaning, none complaining
  ['tree-birch', 360.4, 58.8, .9], ['tree-birch', 359, 57.2, 1.15], ['tree-thorn', 364, 92.4, .8], ['tree-rowan', 364, 100.6, .9], ['tree-birch', 359.8, 114, .9], ['tree-birch', 359, 116, 1.2], ['tree-birch', 360.4, 117.6, .75], ['tree-thorn', 360.4, 136.4, .9], ['tree-thorn', 356.8, 147, .7],
  // Saint Wenna: pines behind the graves and at the turn of the road, thorns along the walls
  ['tree-yew', 295.6, 292.2, .8], ['tree-pine', 249.8, 280.4, 1.2], ['tree-pine', 251.4, 281.4, .9], ['tree-pine', 248.6, 281.8, 1.05], ['tree-thorn', 307, 281.2, .9], ['tree-thorn', 304.6, 275.2, .75], ['tree-pine', 316.8, 291.4, 1], ['tree-pine', 318.6, 289.8, 1.3], ['tree-pine', 315, 289.8, .8], ['tree-rowan', 260.6, 293.4, .8]];

export const WOODS = [
  { id: 'gale-birches', poly: [[363.6, 104], [365, 104], [365, 126], [364.4, 126]], gap: 3.4, fill: .4, mix: { 'tree-birch': 3, 'tree-rowan': 1, 'tree-thorn': 2 }, under: ['bracken', 'gorse', 'heather'] }];

/** A run of dry wall: pieces of 2 units from a to b. */
const wall = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor((L + .3) / 2.3)), t = Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); return Array.from({ length: n }, (_, i) => ['dry-wall', r2(a[0] + (b[0] - a[0]) * (i + .5) / n), r2(a[1] + (b[1] - a[1]) * (i + .5) / n), (t + 360) % 360]); };
export const THINGS = [
  // the hide: a wall with a slot in it, and silence
  ['ld-hide', 332.3, 226.4, 190, 'delta-hide', 'The Quiet Slot'], ['long-bench', 328.4, 231, 30, null, 'Whisper Bench'], ['jetty-post', 324.4, 228.4, 0],
  // the quiet end: huts, and a lifeguard who can swim, he says
  ['beach-hut', 254.6, 250.2, 0, null, 'Nap'], ['beach-hut', 256.6, 250.1, 0, null, 'Elsewhere'], ['beach-hut', 258.6, 250, 0, null, 'Not In'], ['beach-hut', 260.6, 249.9, 0, null, 'Gin'],
  ['lifeguard-chair', 251.2, 250.9, 0, 'west-lifeguard', 'The Lifeguard Post'], ['lifebuoy-post', 252.6, 250.8, 0], ['drift-pile', 247, 251.2, 20], ['deckchair', 257.7, 251.7, 0],
  // the cold side
  ['windbreak', 359, 213.6, 270], ['beach-things', 359.6, 215.4, 280], ['driftwood-seat', 358, 221.4, 280, null, 'Seat, Delivered by Sea'], ['drift-pile', 353.4, 229.2, 40], ['coin-viewer', 355.2, 230.8, 45, 'mouth-viewer', 'Fleetsmouth, for a Coin'], ['lifeguard-chair', 359.6, 218.4, 270, 'cold-lifeguard', 'The Colder Lifeguard Post'],
  // the gale walk
  ['stone-bench', 364, 61, 270, null, 'Hold Your Hat'], ['wind-chimes', 364.4, 62.4, 0], ['ld-cairn', 366.2, 80.6, 0], ['stone-bench', 363.6, 95.6, 270], ['stone-bench', 364.6, 117.6, 270, null, 'A Bench for Two Gulls'], ['gorse', 363.6, 98, 0], ['gorse', 364.7, 88.9, 0], ['gorse', 364, 121.9, 0],
  // Heron Isle; Glass Skerry; the Fulmar
  ['pier-2', 352.6, 257, 90], ['feeding-table', 357.8, 258.2, 0, null, 'Herons Only'],
  ...ring('wind-chimes', 349.4, 277, 1.5, 6), ['shell-heap', 349.4, 277, 0, 'glass-heap', 'What the Bottles Became'],
  ['stone-bench', 375, 197.3, 200],
  // the circle: nine, or ten
  ...ring('standing-stone', 254, 289.4, 3.1, 9, .2), ['standing-stone', 259.8, 288, 30, 'tenth-stone', 'The Tenth, Possibly'], ['long-bench', 249.2, 287.4, 240],
  // seal cove
  ['stone-bench', 252, 275.2, 180, null, 'Do Not Clap'], ['boulder', 250, 274.9, 20], ['boulder', 256.3, 273.6, 70], ['rock-small', 254.6, 273.6, 0], ['boat-hull', 258.6, 273.8, 200], ['boulder', 257, 275, 130],
  // the graves: the best view on the island, wasted
  ...[289.4, 290.4, 292.4, 293.4].flatMap((x, i) => [['grave', x, 292, 180], ...(i !== 1 ? [['grave', x, 293.2, 180]] : [])]), ['stone-bench', 296.6, 293.6, 180, null, 'Visitors, Living'],
  // the sheep walls
  ...wall([303.4, 280.3], [303.4, 273.4]), ...wall([304.4, 281], [312, 279.4]), ...wall([314.4, 279], [320, 277.4]), ...wall([311.8, 278.6], [311.8, 274]), ['trough', 306.6, 279, 0], ['hurdle', 313.2, 279.2, 170],
  // the other light
  ['stone-bench', 326.4, 281.8, 60], ['bell', 327.4, 287, 90, 'other-bell', 'The Last Word']];

export const SPOTS = [
  ['bird-hide', 'lookout', 331.2, 228.6, 20, 1], ['wreck-divers', 'gathering', 245.6, 251.4, 90, 1.2], ['quiet-huts', 'gathering', 257.4, 251.2, 0, 1.6], ['cold-bathers', 'gathering', 358.6, 220, 270, 1.2], ['gale-look', 'lookout', 363.8, 61.8, 270, 1], ['circle-count', 'gathering', 254, 289.4, 0, 1.6], ['seal-watch', 'lookout', 252.6, 274.4, 180, 1.2], ['good-view', 'lookout', 291.4, 292.8, 180, 1], ['other-light-look', 'lookout', 326.6, 283, 270, 1], ['heron-watch', 'lookout', 358, 259.4, 0, 1]];
