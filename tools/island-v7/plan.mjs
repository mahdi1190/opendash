// FLEETWATER VALE, LAYOUT 7: the one readable description of the country round the city (the city itself: city.mjs; the villages: villages.mjs).
// tools/make-island-v7.mjs turns it into assets/garden/island-v7.json (what the game reads) and island-v7-fields.bin (the baked land the 3D world reads).
// Cells: x runs west to east, y north to south, 256 x 256. Heights in units (a person is 1.25 tall; the sea is 0).
import * as C from './city.mjs';
/** A spot of the city plan, in cells of the map. */
export const city = (x, z) => { const [u, v] = C.bend(x, z); return [+u.toFixed(2), +(v / C.ZS).toFixed(2)]; };
export const START = city(126, 124.6);
export const SIZE = { cols: 256, rows: 256, roomX: 257 };
const ell = (cx, cy, rx, ry, n = 20, wob = .08, ph = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + wob * Math.sin(a * 3 + ph) + wob * .6 * Math.sin(a * 5 + ph * 2.3); return [+(cx + Math.cos(a) * rx * k).toFixed(2), +(cy + Math.sin(a) * ry * k).toFixed(2)]; });

/* ---------- the coast: the mainland runs on past the west and north edges; the city's quays are its south front ---------- */
export const COAST = [[-60, -60], [214, -60], [216, -10], [221, 4], [219, 14], [213, 20], [217, 27], [227, 33], [233, 44], [240, 58], [242, 74], [239, 90], [233, 100], [226, 106], [222, 113], [227, 121], [235, 131], [240, 146], [240, 162], [236, 178], [230, 192], [221, 203], [213, 210], [207, 213], [203, 207], [200.6, 203], [195.6, 203], [193.6, 210], [189, 213.6], [186.4, 218], [186.6, 225], [184, 229], [180, 228.4], [178.6, 223], [180, 217], [178.6, 211], [172, 205], [120, 200], [84, 205], [80, 211.4], [77, 219], [74.6, 228], [67, 234.6], [57, 233.6], [50, 227], [44, 218], [36, 215], [29, 221], [22, 231], [10, 238], [-60, 244]];
export const ISLES = [
  { id: 'two-coats', name: 'Two Coats', poly: ell(98, 241, 11.5, 7.5, 18, .1, 1), h: 1.3 },
  { id: 'abbey-mount', name: 'Saint Wenna’s Mount', poly: ell(143, 243, 12.6, 9.4, 22, .05, .7), h: 1.6 },
  { id: 'gull-skerry', name: 'Glass Skerry', poly: ell(206, 238, 10.5, 7, 16, .12, 2), h: 2 },
  { id: 'heron-isle', name: 'Heron Isle', poly: ell(238, 221, 10, 8, 18, .1, .4), h: 1.4 },
  { id: 'kettle-isle', name: 'The Kettle', poly: ell(247, 117, 6.6, 9, 18, .1, 1.2), h: 1.8 },
  { id: 'fulmar-stack', name: 'Fulmar Stack', poly: ell(243, 16, 8.4, 9, 16, .13, 2.4), h: 4.6 }];
/** Where the coast is a cliff ([x0, y0, x1, y1] boxes); everywhere else it is a beach. */
export const SEA_CLIFFS = [[212, -20, 233, 98], [233, 28, 246, 92], [178, 214, 190, 232], [62, 214, 82, 238], [8, 224, 34, 246], [194, 228, 220, 248], [232, 4, 254, 28]];

/* ---------- the six lands (ids and gates are the game's own) ---------- */
export const REGIONS = [
  { id: 'home-island', zone: 0, level: 1, name: 'Fleetwater', theme: 'village', gateId: '', fromZone: 0, poly: [[98, 72], [120, 68], [140, 62.6], [146, 58.4], [158, 57.4], [165, 66], [165.6, 88], [163, 100], [163, 114.6], [181, 114.6], [181.6, 212], [188, 226], [190, 256], [82, 256], [79.6, 214], [77.6, 190], [78, 160], [80, 140], [79, 118], [79, 100], [86, 84]] },
  { id: 'west-woods', zone: 1, level: 3, name: 'Whispering woodland', theme: 'forest', gateId: 'island-woods', fromZone: 0, poly: [[-60, 58], [36, 58], [60, 62], [84, 68], [98, 72], [86, 84], [79, 100], [79, 118], [80, 140], [78, 160], [66, 155], [56, 151], [34, 153], [16, 150], [-60, 150]] },
  { id: 'east-mill', zone: 2, level: 6, name: 'Millwater valley', theme: 'valley', gateId: 'island-mill', fromZone: 0, poly: [[163, 100], [165.6, 103], [176, 110], [196, 112.5], [214, 114], [224, 111], [234, 104], [256, 104], [256, 256], [190, 256], [188, 226], [181.6, 212], [181, 114.6], [163, 114.6]] },
  { id: 'southwest-ruins', zone: 3, level: 10, name: 'The old woodland', theme: 'ruin', gateId: 'island-ruins', fromZone: 1, poly: [[-60, 150], [16, 150], [34, 153], [56, 151], [66, 155], [78, 160], [77.6, 190], [79.6, 214], [82, 256], [-60, 256]] },
  { id: 'orchard-headland', zone: 4, level: 14, name: 'High orchard', theme: 'orchard', gateId: 'island-orchard', fromZone: 2, poly: [[158, 57.4], [170, 58.6], [190, 55], [212, 56], [256, 54], [256, 104], [234, 104], [224, 111], [214, 114], [196, 112.5], [176, 110], [165.6, 103], [163, 100], [165.6, 88], [165, 66]] },
  { id: 'north-headland', zone: 5, level: 18, name: 'Cloudbreak mountains', theme: 'mountain', gateId: 'island-headland', fromZone: 4, poly: [[-60, -60], [256, -60], [256, 54], [212, 56], [190, 55], [170, 58.6], [158, 57.4], [146, 58.4], [140, 62.6], [120, 68], [98, 72], [84, 68], [60, 62], [36, 58], [-60, 58]] }];
const WG = city(82, 122.8), EG = city(178, 134), WD = city(86, 122.8), ED = city(174, 134);
export const GATES = [   // the first two are the city's own gates: the arch is part of the wall
  { id: 'island-woods', name: 'The West Gate', n: 1, x: WG[0], y: WG[1], dx: -1, dy: 0, door: WD, district: 'west-woods', fromZone: 0, kind: 'city' },
  { id: 'island-mill', name: 'The East Gate', n: 2, x: EG[0], y: EG[1], dx: 1, dy: 0, door: ED, district: 'east-mill', fromZone: 0, kind: 'city' },
  { id: 'island-ruins', name: 'Ruined arch', n: 3, x: 56, y: 151, dx: 0, dy: 1, door: [56, 147], district: 'southwest-ruins', fromZone: 1, kind: 'ruined-arch' },
  { id: 'island-orchard', name: 'Orchard stair', n: 4, x: 200, y: 112, dx: 0, dy: -1, door: [200, 116], district: 'orchard-headland', fromZone: 2, kind: 'stair' },
  { id: 'island-headland', name: 'Cloudbreak pass', n: 5, x: 190, y: 55, dx: 0, dy: -1, door: [190, 59], district: 'north-headland', fromZone: 4, kind: 'pass' }];
/** The city's streets as the game's routes know them. */
export const STREET_WAYS = { 'west-street': 'west-lane', 'east-street': 'east-road', 'south-street': 'harbour-walk' };
/** Which way carries each gate. */
export const GATE_WAYS = { 'island-woods': 'west-lane', 'island-mill': 'east-road', 'island-ruins': 'arch-forecourt', 'island-orchard': 'stair-lane', 'island-headland': 'orchard-pass' };

/* ---------- height: soft country first, then ledges that rise sharply at their edge ---------- */
export const SOFT = [   // [height, polygon]: later ones win, then all of it is blurred wide so one runs into the next as a slope
  [3.2, [[-60, -60], [320, -60], [320, 320], [-60, 320]]],
  [6.6, [[-60, 56], [16, 56], [14, 100], [10, 150], [-60, 150]]], [4.8, [[16, 58], [98, 72], [88, 118], [60, 128], [18, 120]]], [4, [[18, 120], [60, 128], [84, 118], [84, 160], [16, 152]]],
  [3.4, [[-60, 150], [84, 152], [84, 190], [60, 200], [-60, 200]]], [2, [[20, 200], [84, 190], [84, 236], [20, 236]]],
  [3.3, [[88, 74], [154, 74], [166, 104], [166, 124], [84, 124], [84, 96]]], [4.6, [[80, 112], [126, 110], [138, 111], [144, 124], [80, 126]]],
  [2.5, [[176, 112], [256, 112], [256, 150], [176, 150]]], [2.3, [[176, 146], [210, 146], [206, 178], [176, 180]]], [3.1, [[206, 124], [240, 124], [240, 176], [206, 172]]], [1, [[176, 180], [232, 176], [232, 220], [176, 232]]],
  [4.6, [[158, 74], [256, 74], [256, 112], [164, 110]]], [5.6, [[140, 52], [256, 52], [256, 78], [150, 78]]],
  [6.2, [[-60, -60], [256, -60], [256, 52], [140, 64], [60, 60], [-60, 60]]], [7.6, [[92, -60], [186, -60], [186, 30], [92, 30]]], [4.8, [[196, -60], [256, -60], [256, 54], [204, 54], [196, 30]]]];
export const LEDGES = [   // each lifts everything inside it by h, sharply (a cliff) unless `soft` cells wide
  { id: 'cloudbreak-scarp', h: 4.4, poly: [[46, 48], [62, 54], [80, 60], [96, 65], [108, 66.6], [116, 64.6], [124, 65.6], [136, 62], [144, 58.4], [150, 57], [158, 56], [172, 51.6], [184, 46], [195, 39], [203, 29], [200, 18], [206, 8], [203, -8], [208, -60], [28, -60], [36, -8], [30, 6], [37, 19], [33, 30], [37, 40]] },
  { id: 'high-tops', h: 3.2, poly: [[98, 26], [108, 31], [118, 28], [130, 27], [142, 30], [150, 24], [152, 8], [148, -60], [90, -60], [90, 10]] },
  { id: 'orchard-terrace', h: 2.8, poly: [[171, 103], [181, 107], [196, 107.5], [212, 108], [222, 102], [234, 92], [270, 88], [270, 14], [234, 32], [224, 41], [214, 39], [206, 45], [190, 50], [172, 56], [168.4, 64], [167, 76], [168.6, 91]] },
  { id: 'orchard-top', h: 2.2, poly: [[172, 78], [186, 82], [204, 81], [220, 76], [270, 74], [270, 14], [234, 32], [224, 41], [214, 39], [206, 45], [190, 48], [174, 60], [170, 70]] },
  { id: 'chapel-knoll', h: 1.8, poly: ell(33, 176, 12, 9, 18, .06, 1) },
  { id: 'oak-rise', h: .7, soft: 3, poly: ell(62, 109, 7, 5.6, 16, .05) },
  { id: 'barrow', h: 1.8, soft: 2.6, poly: ell(68, 210, 6.4, 4.6, 14, .05) },
  { id: 'smugglers-head', h: 3.2, soft: 1.4, poly: [[62, 214], [72, 212], [78, 214], [76, 221], [73, 228], [66, 234], [58, 233], [57, 224]] },
  { id: 'lighthouse-rock', h: 1.9, soft: 1.6, poly: ell(182.6, 224.4, 4, 4, 14, .06) },
  { id: 'mount-1', h: 2.2, soft: 1.2, poly: ell(143, 242, 9.6, 6.8, 20, .04) }, { id: 'mount-2', h: 2.4, soft: 1, poly: ell(143, 241.4, 6.6, 4.6, 18, .04) }];
export const PEAKS = [   // mountains: rock you never stand on, seen from everywhere
  { id: 'cloudbreak-west', poly: ell(60, 12, 17, 12, 20, .12, .5), h: 8 }, { id: 'old-man', poly: ell(96, 4, 12, 9, 18, .1, 2), h: 11 }, { id: 'cloudbreak', poly: ell(150, 4, 14, 10, 18, .12, 1.3), h: 13 },
  { id: 'the-sisters', poly: ell(178, 22, 9, 7, 16, .14, .2), h: 7 }, { id: 'moor-tor', poly: ell(22, 16, 13, 9, 18, .1, .9), h: 6 }, { id: 'fleet-pike', poly: ell(84, 44, 5, 3.8, 14, .14, 1.7), h: 4.2 }];

/* ---------- water: one river from the tarn to the sea, never broken ---------- */
export const POOLS = [
  { id: 'pond', name: 'The Mere', level: 1, at: 2.45, poly: [[101, 84], [106, 78.8], [114, 76.6], [123, 77.6], [131, 75.4], [140, 72.8], [148, 72], [154, 73.6], [157.6, 79], [158.4, 87], [156.6, 94], [150, 98.4], [143, 100], [136, 99.6], [130, 101], [121, 102], [112, 101], [104, 98], [99.6, 91]] },
  { id: 'high-water', name: 'High Water', level: 1, at: 4.3, poly: ell(153.6, 64, 6, 3.6, 18, .08, .8) },
  { id: 'tarn', name: 'Cloudbreak tarn', level: 18, poly: ell(126, 42, 10, 6, 18, .09, .7) },
  { id: 'spring', name: 'The spring', level: 3, poly: ell(23, 83, 3.4, 2.4, 14, .08) },
  { id: 'allotment-pool', name: 'The monks’ pond', level: 10, poly: ell(62, 193, 7, 4.6, 16, .1, 1) },
  { id: 'orchard-pool', name: 'The cider pool', level: 14, poly: ell(215, 90, 5, 3.4, 16, .1, .4) },
  { id: 'orchard-dip', name: 'The dip', level: 14, poly: ell(178, 70, 4.4, 3, 16, .1, 2) },
  { id: 'marsh-1', name: 'Marsh water', level: 6, poly: ell(207, 190, 5.4, 3.4, 16, .16, .4) }, { id: 'marsh-2', name: 'Marsh water', level: 6, poly: ell(219, 187, 4.2, 3, 14, .16, 1.4) }, { id: 'marsh-3', name: 'Marsh water', level: 6, poly: ell(211, 200, 4.6, 2.6, 14, .14, 2) }];
export const RIVERS = [   // line: the middle; w: half width; the level only ever falls along it. Inside the wall the river runs in its stone channel (city.mjs).
  { id: 'gorge', w: 1.35, steep: 1, from: 'tarn', to: 'high-water', line: [[131, 45], [137, 49], [144, 50.4], [150, 52], [152.6, 56], [153.4, 58.4], [153.6, 61.6]], falls: { id: 'fleet-falls', at: 57.2 } },
  { id: 'hatch-race', w: .9, from: 'high-water', to: 'pond', line: [[153, 66.4], [152.2, 70], [152.6, 74.4]], fall: 1 },
  { id: 'river', w: 2.7, from: 'pond', to: 1.4, line: [[154.6, 95], [156.2, 101], [156.4, 107], [155.2, 113], city(153, 95.6)], weir: 105 },
  { id: 'brook', w: 1.05, from: 'spring', to: 'sea', line: [[24.6, 83], [32, 86], [40, 93], [46, 101], [49, 110], [50, 120], [56, 130], [65, 138], [69, 147], [68, 157], [66, 168], [66, 180], [63, 192], [58, 202], [50, 210], [42, 217], [37, 222]] },
  { id: 'race', w: 1, from: 'pond', to: 'sea', line: [[156.6, 90], [161, 95], [165, 100.4], [168.6, 103.6], [172.4, 105.4], [173.6, 109], [176, 112.4], [182, 116.6], [186.4, 125], [186.6, 140], [186.8, 154], [187.4, 165], [189, 177], [192, 188], [196.4, 198], [198, 207]] }];
/** Wren's own small island, in the deep half: stepping stones at dawn and dusk. */
export const EYOT = { id: 'wrens-seat-isle', name: "Wren's Island", poly: ell(115, 90, 3.6, 2.5, 16, .08), h: .55 };
/** The Mere's drowned half: a road and three houses under shallow water, bared as the story lets the water down. Levels are under the first (W0). */
export const MERE = { pool: 'pond', levels: [0, -.25, -.7, -1.05, -1.4], names: { W0: 0, W1: 1, W2: 2, W3: 4 }, wade: .32, west: 3.2, meadow: [[131, 60], [127, 84], [130, 94], [134, 110], [170, 110], [170, 60]], bed: 1.24, lane: { w: 2.2, bed: .82, dip: 1.06, dipAt: [139, 88], line: [[146, 102.6], [145.4, 99], [141, 94], [139, 88], [141, 81], [145.6, 75.6], [148.6, 70.4]] }, lamp: [139, 88], hatch: [152, 69.8], gate: [126.4, 104.2], start: START, box: [98, 70, 160, 104] };

/* ---------- ways: every one is walked, graded and drawn; `s` its surface, w its width ---------- */
const R = (id, tier, w, pts, o = {}) => ({ id, tier, w, pts, ...o });
export const LG = city(130.5, 95.2), WO = city(80.8, 122.8), EO = city(179.2, 134), PO = city(80.8, 156), QE = city(177.4, 166.6);
export const WAYS = [
  // the lakeside: an avenue from the Lake Gate straight down to the water, a promenade, your garden lane, the walk right round the Mere
  R('lake-avenue', 'main', 4.4, [LG, [131.2, 112], [131, 106]]),
  R('lakeside-terrace', 'lane', 2.6, [[131, 106], [138, 105.4], [146, 104.4]]), R('shore-path', 'lane', 2, [[131, 106], [124, 105], [116, 105.2], [108, 104.6], [101, 103]]),
  R('garden-lane', 'lane', 2.2, [[131.3, 114.4], [122, 115.6], [112, 115.4], [102, 114], [94, 112.6], [87, 112]]), R('allotment-walk', 'trail', 1.6, [[87, 112], [88, 104], [92, 97.6], [96.4, 95]]), R('wood-gate-lane', 'lane', 2, [[87, 112], [79, 111.4], [71, 111]]), R('garden-steps', 'trail', 1.5, [[102, 114], [101.4, 108], [101, 103]]),
  R('lake-walk-west', 'trail', 1.6, [[101, 103], [96.4, 95], [97, 85], [102.6, 76.6], [111, 73], [120, 73.4]]), R('lake-walk-east', 'trail', 1.6, [[120, 73.4], [129, 71.6], [138, 68.8], [146, 68], [152, 69.8], [158.4, 71]]), R('the-minute', 'trail', 1.6, [[158.4, 71], [161.4, 78], [161.4, 86], [160.6, 95], [160, 103]]),
  R('outlet-way', 'lane', 2, [[146, 104.4], [153, 104], [160, 103]]), R('mill-approach', 'lane', 2, [[160, 103], [164.4, 107], [168, 112]]),
  // the coast: from the east quay round to the lighthouse and the valley's beach
  R('coast-walk', 'lane', 2, [QE, [182, 208.4], [189, 208], [196, 205.4], [203, 202]]), R('lighthouse-walk', 'lane', 2, [[182, 208.4], [183, 214], [183.4, 219.6], [182.8, 222.4]]),
  R('isle-ring', 'trail', 1.4, [[90, 239], [95, 236], [102, 236.4], [106, 240.4], [102, 245.4], [94, 245], [90, 239]], { closed: 1 }), R('skerry-path', 'trail', 1.4, [[199, 237], [204, 234.6], [211, 236], [212, 240.6], [205, 242], [199, 237]], { closed: 1 }), R('heron-ring', 'trail', 1.4, [[231, 220], [235, 216.6], [242, 218], [244, 223], [238, 226], [232, 224.6], [231, 220]], { closed: 1 }), R('kettle-path', 'trail', 1.4, [[242.4, 119], [244, 123], [248.4, 122.6], [250.4, 116], [247.6, 111.4], [243.4, 113], [242.4, 119]], { closed: 1 }), R('fulmar-path', 'trail', 1.4, [[236.6, 18], [240, 21.6], [246, 20], [248.6, 14], [244, 9.6], [238.6, 12], [236.6, 18]], { closed: 1, steps: 1 }),
  R('mount-road', 'lane', 1.9, [[143, 233.8], [136, 235.4], [133.6, 241], [137, 247.4], [145, 248.6], [151.4, 244], [149.4, 238.6], [143.6, 237.2]], { steps: 1 }),
  // the Whispering woodland: the west road, the foresters' hamlet round its oak, one long loop, the brook
  R('woods-lane', 'main', 2.8, [WO, [73, 152.4], [66, 148], [58.6, 142.6], [56, 142]]), R('oak-road', 'lane', 2.2, [[66, 148], [64.4, 138], [63.4, 128], [62.6, 121], [62, 115.4]]), R('arch-forecourt', 'lane', 2.4, [[56, 142], [56, 147], [56, 153]]), R('oak-ring', 'lane', 2, [[62, 115.4], [55.6, 113], [54.4, 108.6], [58, 104.4], [65, 104], [69.6, 107.6], [68.6, 112.8], [62, 115.4]], { closed: 1 }), R('oak-lane', 'lane', 2, [[69.6, 107.6], [71, 111]]),
  R('woodland-loop', 'trail', 1.7, [[58, 104.4], [54, 98], [48, 91], [39, 83], [30, 76.4], [20, 77], [12.6, 85], [12, 95], [15, 108], [24, 118.6], [35, 126], [45, 132.4], [52, 138], [56, 142]], { steps: 1 }), R('brook-walk', 'trail', 1.5, [[39, 83], [38, 95], [42, 106], [43.6, 118], [45, 132.4]]),
  R('spring-trail', 'trail', 1.5, [[30, 76.4], [29.6, 84], [25, 88.4], [17, 88.4], [12.6, 85]]), R('woodcutters-ride', 'trail', 1.6, [[24, 118.6], [22, 131], [30, 141], [43, 143.6], [56, 142]]), R('canopy-walk', 'trail', 1.5, [[65, 104], [70, 96], [76, 89], [86, 87.6], [97, 85]]), R('scarp-wood', 'trail', 1.5, [[86, 87.6], [87.4, 78], [88.4, 70], [81, 69.4], [74, 70]]), R('north-ride', 'trail', 1.5, [[48, 91], [54, 80], [64, 73], [74, 70]]),
  // the old woodland: Abbotsmere village between the ruined abbey and the monks' pond, the chapel, the maze, the cove
  R('ruins-lane', 'lane', 2.4, [[56, 153], [55, 160], [54, 167], [53, 173]]), R('ruin-court', 'lane', 2, [[45, 175], [48.6, 171.4], [53, 173], [57.4, 175.6], [56.4, 180.4], [51.6, 182], [46.4, 180.4], [45, 175]], { closed: 1 }), R('chapel-step', 'trail', 1.6, [[45, 175], [39, 176.4], [33.6, 180.6]], { steps: 1 }), R('chapel-back', 'trail', 1.5, [[33.6, 180.6], [33, 188], [36, 196]], { steps: 1 }),
  R('pond-walk', 'lane', 1.8, [[51.6, 182], [51.6, 190], [54, 198], [62, 200.6], [70.6, 198], [72, 190.6], [70, 184], [63, 181], [57.4, 175.6]]), R('postern-yard', 'lane', 2, [PO, [75.6, 193.4], [72, 190.6]]), R('barrow-path', 'trail', 1.5, [[70.6, 198], [73.6, 205], [73, 213], [69, 220], [62, 219.4], [57, 212], [54, 205], [54, 198]]),
  R('hollins-track', 'trail', 1.6, [[55, 160], [44, 159.6], [32, 161], [20, 164], [16, 175], [18, 187], [26, 194], [36, 196]]), R('cove-shore', 'trail', 1.6, [[36, 196], [38, 205], [42, 211.4], [48, 206], [54, 198]]), R('headland-loop', 'trail', 1.5, [[18, 187], [10, 195], [10, 210], [18, 217], [27, 210], [36, 196]]),
  // the Millwater valley: the east road to Millwater village, farms, the marsh, Fleetsmouth on the beach
  R('mill-lane', 'main', 2.8, [EO, [188, 166.4], [196, 164.4], [205, 162.4], [214, 162]]), R('green-lane', 'lane', 2.2, [[205, 162.4], [205.6, 168], [210, 171.4], [215.6, 168.6], [214, 162]]), R('stair-lane', 'lane', 2.3, [[196, 164.4], [195, 152], [196.6, 140], [198.6, 128], [200, 117], [200, 108], [200, 101]], { steps: 1 }),
  R('viaduct-foot', 'trail', 1.6, [[168, 112], [174, 113.4], [182, 121], [190, 126], [198.6, 128]]), R('field-track', 'trail', 1.8, [[196.6, 140], [207, 142], [218, 144.6], [228, 150], [231, 160], [226, 168.6], [215.6, 168.6]]), R('barn-lane', 'lane', 2, [[207, 142], [208.4, 152], [205, 162.4]]), R('scarp-foot', 'trail', 1.5, [[198.6, 128], [209, 122], [219, 123], [227, 129], [231, 139], [228, 150]]),
  R('estuary-lane', 'lane', 2.1, [[205.6, 168], [203.4, 176], [201, 185], [201.6, 194], [203, 202]]), R('marsh-boardwalk', 'trail', 1.5, [[201, 185], [207, 183.6], [214, 184.4], [216, 191.6], [213.6, 196], [207, 195.4], [201.6, 194]], { s: 'boards' }), R('valley-meadow', 'trail', 1.6, [[210, 171.4], [214.6, 178], [214, 184.4]]), R('east-shore', 'trail', 1.5, [[213.6, 196], [221, 193], [227, 183], [229, 173], [226, 168.6]]),
  // the High orchard: terraces, the cider square, the folly, the cliff walk
  R('orchard-rows', 'trail', 1.7, [[200, 101], [190, 100.6], [180, 100.6], [174, 96], [172, 88], [172, 81], [175, 75.6]], { steps: 1 }), R('cider-square', 'lane', 2.2, [[200, 101], [206, 97], [207, 90], [200, 87], [193, 90], [193, 97], [200, 101]], { closed: 1 }), R('mother-walk', 'trail', 1.6, [[207, 97], [217, 98], [226, 92.6], [232, 85], [236, 77], [234, 68], [229, 62]], { steps: 1 }), R('orchard-pass', 'lane', 2.1, [[200, 87], [199, 79], [196, 70], [191, 62], [190, 55], [189, 48], [184, 41.6]], { steps: 1 }), R('folly-trail', 'trail', 1.5, [[199, 79], [209, 73], [219, 68], [229, 62]]), R('ridge-path', 'trail', 1.5, [[196, 70], [185, 75], [175, 75.6]]), R('dip-path', 'trail', 1.4, [[185, 75], [185, 66], [191, 62]]), R('lakeside-steps', 'trail', 1.5, [[172, 88], [166.4, 87.4], [161.8, 87]], { steps: 1 }), R('cliff-walk', 'trail', 1.5, [[229, 62], [221, 57.6], [210, 60], [196, 70]]), R('cliff-steps', 'trail', 1.4, [[226, 92.6], [228.6, 99], [226.4, 104]], { steps: 1 }), R('east-beach', 'trail', 1.5, [[226.4, 104], [221, 111], [222.6, 119], [227, 129]], { s: 'sand' }), R('press-lane', 'trail', 1.5, [[193, 90], [184, 90.6], [178, 90.6], [172, 88]]),
  // Cloudbreak: the pass, the tarn, the tops, the moor
  R('pass-summit', 'main', 2, [[184, 41.6], [174, 39], [163, 37.6], [152, 38], [142, 41]], { s: 'laid stone' }), R('tarn-shore', 'trail', 1.5, [[142, 41], [139, 48], [131, 52], [124, 52], [116, 47.6], [112.6, 41], [116, 35.4], [125, 33.6], [135, 34.6], [142, 41]], { closed: 1 }), R('summit-tarn', 'lane', 1.6, [[135, 34.6], [137, 28.6], [131, 22], [126, 17]], { steps: 1, s: 'stony' }), R('summit-back', 'trail', 1.4, [[126, 17], [115, 18.6], [109, 25], [106.6, 33], [112.6, 41]], { steps: 1, s: 'stony' }),
  R('moor-trail', 'lane', 1.7, [[112.6, 41], [102, 40], [94, 35], [82, 34], [70, 38], [58, 41], [47, 34], [38, 30]], { s: 'peat' }), R('moor-loop', 'trail', 1.5, [[70, 38], [73, 48], [84, 52.6], [95, 55], [106, 59.6], [112, 61.4]], { s: 'peat' }), R('falls-top', 'trail', 1.5, [[131, 52], [139, 55], [147.4, 55]]), R('edge-link', 'trail', 1.5, [[112, 61.4], [112.4, 56], [116, 47.6]]), R('edge-walk', 'trail', 1.5, [[112, 61.4], [121, 61.4], [131, 59.6], [140, 56.4], [147.4, 55], [155, 52.4], [166, 47], [174, 39]], { s: 'turf' }), R('wick-yard', 'trail', 1.5, [[152, 38], [152.4, 46], [155, 52.4]]), R('skylark-path', 'trail', 1.5, [[163, 37.6], [163, 28], [166, 17], [178, 11], [190, 12], [196, 22], [194, 33], [184, 41.6]], { s: 'turf' }), R('cold-cove', 'trail', 1.4, [[196, 22], [204, 20.6], [210, 19.6]], { steps: 1 }), R('moor-end', 'trail', 1.5, [[38, 30], [28, 32], [18, 38], [10, 47], [17, 54], [30, 50], [40, 43], [47, 34]], { s: 'peat' }), R('drovers', 'trail', 1.4, [[17, 54], [18, 66], [20, 77]], { steps: 1 }), R('west-tops', 'trail', 1.4, [[82, 34], [84, 24], [80, 16], [78, 25], [70, 38]], { s: 'turf' })];
/** Paved and trodden places outside the city: [id, x, y, rx, ry, surface]. */
export const PLAZAS = [['terrace-square', 131, 106, 5, 2.4, 'stone'], ['mill-yard-square', 168, 112.4, 3, 1.8, 'stone'], ['great-oak-clearing', 62, 109.4, 6.4, 4.2, 'lawn'], ['woodpile-yard', 25, 121, 3.2, 2.2, 'earth'], ['hatch-bank', 153.4, 70.2, 3, 1.6, 'grass'], ['ruin-court-floor', 51.4, 176.6, 5, 4, 'stone'], ['chapel-yard', 33.6, 181, 3.4, 1.9, 'stone'], ['millwater-green', 210, 166.4, 4.2, 3, 'lawn'], ['fleetsmouth-hard', 203, 202, 3.6, 2, 'shingle'], ['cider-yard', 200, 94, 6.2, 5, 'stone'], ['folly-lawn', 229, 63, 3.6, 2.6, 'grass'], ['summit-cairn', 126, 16.6, 4, 2.8, 'rock'], ['cloudbreak-col', 184, 42, 3.6, 2.4, 'turf'], ['wick-stead', 152, 39, 3.4, 2.4, 'stone'], ['falls-top-rock', 147, 54.8, 2.4, 1.6, 'rock'], ['edge-seat', 112, 61, 2.4, 1.6, 'turf'], ['moor-stones', 30, 46, 4.6, 3.4, 'turf'], ['cove-shingle', 211, 19.6, 2.4, 2, 'shingle'], ['lighthouse-yard', 182.8, 222.8, 2.2, 1.5, 'stone'], ['mount-hard', 143, 233.6, 2.6, 1.6, 'stone']];
export { ell };
