// FLEETWATER VALE, LAYOUT 7: the one readable description of the country round the city (the city itself: city.mjs; the other towns and villages: towns/).
// tools/make-island-v7.mjs turns it into assets/garden/island-v7.json (what the game reads) and island-v7-fields.bin (the baked land the 3D world reads).
// Cells: x runs west to east, y north to south, 384 x 384. Heights in units (a person is 1.25 tall; the sea is 0).
import * as C from './city.mjs'; import { join, JOINED } from './towns/index.mjs'; import { PATHS } from './country/index.mjs';
/** A spot of the city plan, in cells of the map. */
export const city = (x, z) => { const [u, v] = C.bend(x, z); return [+u.toFixed(2), +(v / C.ZS).toFixed(2)]; };
export const START = city(126, 124.6);
export const SIZE = { cols: 384, rows: 384, roomX: 385 };
const ell = (cx, cy, rx, ry, n = 20, wob = .08, ph = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + wob * Math.sin(a * 3 + ph) + wob * .6 * Math.sin(a * 5 + ph * 2.3); return [+(cx + Math.cos(a) * rx * k).toFixed(2), +(cy + Math.sin(a) * ry * k).toFixed(2)]; });

/* ---------- the coast: the mainland runs on past the west and north edges; the city's quays are its south front ---------- */
export const COAST = [[-60, -60], [372, -60], [368, 10], [373, 40], [367, 70], [373, 96], [369, 120], [371, 146], [366, 168], [362, 190], [366, 206], [363, 224], [357, 240], [360, 256], [362, 268], [360, 282], [356, 292], [350, 301], [342, 308], [332, 311], [322, 308.4], [312, 309], [300, 311.4], [286, 312.6], [270, 313.6], [256, 316], [248, 315], [243, 319], [240.6, 315], [235.6, 315], [233.6, 322], [229, 325.6], [226.4, 330], [226.6, 337], [224, 341], [220, 340.4], [218.6, 335], [220, 329], [218.6, 323], [212, 317], [160, 312], [124, 317], [120, 323.4], [117, 331], [114.6, 340], [107, 346.6], [97, 345.6], [90, 339], [84, 330], [76, 327], [69, 333], [62, 343], [50, 350], [30, 346], [16, 352], [-60, 356]];
export const ISLES = [
  { id: 'two-coats', name: 'Two Coats', poly: ell(138, 353, 11.5, 7.5, 18, .1, 1), h: 1.3 },
  { id: 'abbey-mount', name: 'Saint Wenna’s Mount', poly: ell(183, 355, 12.6, 9.4, 22, .05, .7), h: 1.6 },
  { id: 'saint-wenna', name: 'Saint Wenna', poly: [[236, 354], [241, 346], [250, 341.6], [260, 340], [281, 340], [300, 340], [309, 337.4], [319, 340], [328, 347], [333, 357], [328, 367], [316, 373], [301, 377], [287, 374.6], [273, 378], [257, 375.6], [243, 369], [237, 362]], h: 3.4 },
  { id: 'gull-skerry', name: 'Glass Skerry', poly: ell(350, 346, 10.5, 7, 16, .12, 2), h: 2 },
  { id: 'heron-isle', name: 'Heron Isle', poly: ell(362, 322, 10, 7.6, 18, .1, .4), h: 1.4 },
  { id: 'fulmar-stack', name: 'Fulmar Stack', poly: ell(373, 250, 7.4, 8.4, 16, .12, 2.4), h: 4.6 }];
/** Where the coast is a cliff ([x0, y0, x1, y1] boxes); everywhere else it is a beach. */
export const SEA_CLIFFS = [[360, -20, 390, 104], [356, 196, 384, 262], [218, 326, 230, 344], [102, 326, 122, 350], [48, 336, 74, 358], [236, 361, 336, 384], [320, 338, 362, 360], [234, 344, 246, 372]];

/* ---------- the six lands (ids and gates are the game's own) ---------- */
export const REGIONS = [
  { id: 'home-island', zone: 0, level: 1, name: 'Fleetwater', theme: 'village', gateId: '', fromZone: 0, poly: [[138, 184], [160, 180], [180, 174.6], [186, 170.4], [198, 169.4], [205, 178], [205.6, 200], [203, 212], [203, 226.6], [221, 226.6], [221.6, 324], [228, 338], [230, 384], [122, 384], [119.6, 326], [117.6, 302], [118, 272], [120, 252], [119, 230], [119, 212], [126, 196]] },
  { id: 'west-woods', zone: 1, level: 3, name: 'Whispering woodland', theme: 'forest', gateId: 'island-woods', fromZone: 0, poly: [[-60, 170], [76, 170], [100, 174], [124, 180], [138, 184], [126, 196], [119, 212], [119, 230], [120, 252], [118, 272], [106, 267], [96, 263], [74, 265], [56, 262], [-60, 262]] },
  { id: 'east-mill', zone: 2, level: 6, name: 'The Orrin valley', theme: 'valley', gateId: 'island-mill', fromZone: 0, poly: [[203, 212], [205.6, 215], [216, 222], [236, 224.5], [254, 226], [266, 221], [278, 210], [288, 196], [286, 176], [288, 167], [318, 166.6], [344, 166], [384, 166], [384, 384], [230, 384], [228, 338], [221.6, 324], [221, 226.6], [203, 226.6]] },
  { id: 'southwest-ruins', zone: 3, level: 10, name: 'The old woodland', theme: 'ruin', gateId: 'island-ruins', fromZone: 1, poly: [[-60, 262], [56, 262], [74, 265], [96, 263], [106, 267], [118, 272], [117.6, 302], [119.6, 326], [122, 384], [-60, 384]] },
  { id: 'orchard-headland', zone: 4, level: 14, name: 'High orchard and Lake Orrin', theme: 'orchard', gateId: 'island-orchard', fromZone: 2, poly: [[198, 169.4], [210, 170.6], [230, 167], [250, 168], [257, 160], [258, 134], [256, 110], [258, 90], [268, 66], [300, 58], [340, 58], [384, 70], [384, 166], [344, 166], [318, 166.6], [288, 167], [286, 176], [288, 196], [278, 210], [266, 221], [254, 226], [236, 224.5], [216, 222], [205.6, 215], [203, 212], [205.6, 200], [205, 178]] },
  { id: 'north-headland', zone: 5, level: 18, name: 'Cloudbreak and the Skarn', theme: 'mountain', gateId: 'island-headland', fromZone: 4, poly: [[-60, -60], [384, -60], [384, 70], [340, 58], [300, 58], [268, 66], [258, 90], [256, 110], [258, 134], [257, 160], [250, 168], [230, 167], [210, 170.6], [198, 169.4], [186, 170.4], [180, 174.6], [160, 180], [138, 184], [124, 180], [100, 174], [76, 170], [-60, 170]] }];
const WG = city(82, 122.8), EG = city(178, 134), WD = city(86, 122.8), ED = city(174, 134);
export const GATES = [   // the first two are the city's own gates: the arch is part of the wall
  { id: 'island-woods', name: 'The West Gate', n: 1, x: WG[0], y: WG[1], dx: -1, dy: 0, door: WD, district: 'west-woods', fromZone: 0, kind: 'city' },
  { id: 'island-mill', name: 'The East Gate', n: 2, x: EG[0], y: EG[1], dx: 1, dy: 0, door: ED, district: 'east-mill', fromZone: 0, kind: 'city' },
  { id: 'island-ruins', name: 'Ruined arch', n: 3, x: 96, y: 263, dx: 0, dy: 1, door: [96, 259], district: 'southwest-ruins', fromZone: 1, kind: 'ruined-arch' },
  { id: 'island-orchard', name: 'Orchard stair', n: 4, x: 240, y: 220, dx: 0, dy: -1, door: [239.6, 224], district: 'orchard-headland', fromZone: 2, kind: 'stair' },
  { id: 'island-headland', name: 'Cloudbreak pass', n: 5, x: 230, y: 167, dx: 0, dy: -1, door: [230, 171], district: 'north-headland', fromZone: 4, kind: 'pass' }];
/** The city's streets as the game's routes know them. */
export const STREET_WAYS = { 'west-street': 'west-lane', 'east-street': 'east-road', 'south-street': 'harbour-walk' };
/** Which way carries each gate. */
export const GATE_WAYS = { 'island-woods': 'west-lane', 'island-mill': 'east-road', 'island-ruins': 'arch-forecourt', 'island-orchard': 'stair-lane', 'island-headland': 'orchard-pass' };

/* ---------- height: soft country first, then ledges that rise sharply at their edge ---------- */
export const SOFT = [   // [height, polygon]: later ones win, then all of it is blurred wide so one runs into the next as a slope
  [3.2, [[-60, -60], [460, -60], [460, 460], [-60, 460]]],
  [6.6, [[-60, 160], [56, 160], [54, 212], [50, 262], [-60, 262]]], [4.8, [[56, 170], [138, 184], [128, 230], [100, 240], [58, 232]]], [4, [[58, 232], [100, 240], [124, 230], [124, 272], [56, 264]]],
  [3.4, [[-60, 262], [124, 264], [124, 302], [100, 312], [-60, 312]]], [2, [[60, 312], [124, 302], [124, 348], [60, 348]]], [8, [[-60, 258], [48, 258], [46, 284], [-60, 286]]], [5.8, [[-60, 286], [46, 284], [48, 296], [-60, 298]]], [4.2, [[-60, 298], [48, 296], [50, 330], [-60, 330]]],
  [3.3, [[128, 186], [194, 186], [206, 216], [206, 236], [124, 236], [124, 208]]], [4.6, [[120, 224], [166, 222], [178, 223], [184, 236], [120, 238]]],
  [2.9, [[216, 224], [300, 224], [300, 262], [216, 262]]], [2.5, [[216, 258], [250, 258], [246, 290], [216, 292]]], [3.2, [[246, 236], [300, 220], [300, 280], [246, 284]]], [1.8, [[216, 292], [300, 284], [300, 332], [216, 344]]],
  [4, [[276, 164], [366, 164], [366, 206], [276, 206]]], [3.2, [[282, 206], [366, 206], [366, 240], [290, 250]]], [2, [[296, 252], [366, 240], [366, 280], [300, 282]]], [.9, [[300, 268], [348, 264], [362, 290], [362, 330], [300, 330]]],
  [4.6, [[198, 186], [280, 186], [280, 224], [204, 222]]], [5.6, [[180, 164], [280, 164], [280, 190], [190, 190]]],
  [6.4, [[256, 60], [390, 60], [390, 164], [280, 164], [256, 166]]], [8.4, [[256, 40], [390, 40], [390, 66], [262, 72]]], [7.6, [[274, 146], [318, 146], [318, 164], [274, 166]]],
  [6.2, [[-60, -60], [258, -60], [256, 164], [180, 176], [100, 172], [-60, 172]]], [7.6, [[132, 52], [226, 52], [226, 142], [132, 142]]], [9.6, [[146, 60], [196, 60], [194, 132], [180, 137], [152, 137], [146, 124]]], [4.8, [[238, 100], [258, 100], [258, 166], [244, 166], [236, 142]]],
  [6, [[262, 354], [318, 352], [320, 366], [262, 368]]]];
export const LEDGES = [   // each lifts everything inside it by h, sharply (a cliff) unless `soft` cells wide
  { id: 'cloudbreak-scarp', h: 4.4, poly: [[86, 160], [102, 166], [120, 172], [136, 177], [148, 178.6], [156, 176.6], [164, 177.6], [176, 174], [184, 170.4], [190, 169], [198, 168], [212, 163.6], [224, 158], [235, 151], [243, 141], [240, 130], [246, 120], [243, 104], [250, 84], [262, 62], [270, -60], [68, -60], [76, 104], [70, 118], [77, 131], [73, 142], [77, 152]] },
  { id: 'high-tops', h: 3.2, poly: [[138, 138], [148, 143], [158, 140], [170, 139], [182, 142], [190, 136], [192, 120], [200, 90], [200, 60], [120, 60], [126, 122]] },
  { id: 'orchard-terrace', h: 2.8, poly: [[211, 215], [221, 219], [236, 221], [252, 221.4], [262, 215], [274, 204], [282, 197], [283, 180], [276, 168], [264, 156], [254, 151], [246, 157], [230, 162], [212, 168], [208.4, 176], [207, 188], [208.6, 203]] },
  { id: 'orchard-top', h: 2.2, poly: [[212, 190], [226, 191], [244, 190], [260, 188], [276, 186], [277, 176], [270, 168], [262, 158], [254, 153], [246, 157], [230, 160], [214, 172], [210, 182]] },
  { id: 'wenna-hills', h: 5.4, soft: 7, poly: [[258, 366], [268, 363], [284, 364.4], [300, 363.4], [314, 361], [320, 366], [312, 370], [300, 373], [286, 371], [272, 374], [260, 372]] },
  { id: 'wenna-down', h: 3.2, soft: 6, poly: ell(318, 357, 8, 8, 16, .06) },
  { id: 'castle-rock', h: 2.2, soft: .9, poly: [[134.4, 157.8], [149.6, 157.8], [150.8, 159], [150.8, 170], [149.6, 171.1], [134.4, 171.1], [133.2, 170], [133, 159]] },
  { id: 'chapel-knoll', h: 1.8, poly: ell(73, 288, 12, 9, 18, .06, 1) },
  { id: 'oak-rise', h: .7, soft: 3, poly: ell(102, 221, 7, 5.6, 16, .05) },
  { id: 'barrow', h: 1.8, soft: 2.6, poly: ell(108, 322, 6.4, 4.6, 14, .05) },
  { id: 'smugglers-head', h: 3.2, soft: 1.4, poly: [[102, 326], [112, 324], [118, 326], [116, 333], [113, 340], [106, 346], [98, 345], [97, 336]] },
  { id: 'lighthouse-rock', h: 1.9, soft: 1.6, poly: ell(222.6, 336.4, 4, 4, 14, .06) },
  { id: 'mount-1', h: 2.2, soft: 1.2, poly: ell(183, 354, 9.6, 6.8, 20, .04) }, { id: 'mount-2', h: 2.4, soft: 1, poly: ell(183, 353.4, 6.6, 4.6, 18, .04) }];
export const PEAKS = [   // single rocks you never stand on
  { id: 'moor-tor', poly: ell(56, 126, 12, 9, 18, .1, .9), h: 6 }, { id: 'fleet-pike', poly: ell(124, 156, 5, 3.8, 14, .14, 1.7), h: 4.2 }];
/** The ranges behind: seen from everywhere, never climbed. spine: [x, y, height]. */
export const RIDGES = [
  { id: 'old-man', name: 'The Old Man', spine: [[20, -10, 26], [44, 30, 30], [60, 72, 33], [64, 108, 25], [48, 134, 18]], reach: 52, base: 11.4, box: [-20, -20, 124, 176] },
  { id: 'the-sisters', name: 'The Three Sisters', spine: [[204, 58, 30], [232, 24, 33], [262, 22, 39], [290, 8, 29], [318, 18, 40], [340, 6, 30], [362, 14, 34], [384, 4, 26]], reach: 58, base: 9, box: [180, -20, 404, 84] }];
/** THE SKARN: the one mountain that is climbed on foot. spine: [x, y, height]; reach: how far its flanks run (cells); the path (way 'skarn-climb') bends the slope to itself. */
export const SKARN = { id: 'skarn', name: 'The Skarn', spine: [[92, 62, 27], [122, 50, 44], [152, 42, 65], [178, 54, 47], [202, 64, 31]], reach: 64, base: 13, box: [60, -20, 262, 124],
  climb: [[166, 122.5, 18.2], [176, 116, 20], [189, 109, 23], [200, 100, 26], [190, 93, 27.6], [174, 91.5, 30], [156, 92, 32.6], [138, 90, 35], [122, 83, 38], [132, 76.6, 40.4], [150, 75, 43], [168, 72, 45.4], [180, 68, 47], [186, 60, 49], [174, 58, 51.4], [160, 60, 53.6], [147, 57.6, 56], [138, 51.4, 58.2], [144, 46, 60.4], [152, 43.6, 62]],
  shelves: [['summit', 152, 43, 6, 62], ['low-hut', 201, 99, 5, 26], ['high-hut', 121, 83, 5.4, 38], ['shoulder', 183, 66, 7, 47.4], ['ice-tarn', 215, 74, 6.4, 24]] };

/* ---------- water: one river from the tarn to the sea, never broken ---------- */
export const POOLS = [
  { id: 'pond', name: 'The Mere', level: 1, at: 2.45, poly: [[141, 196], [146, 190.8], [154, 188.6], [163, 189.6], [171, 187.4], [180, 184.8], [188, 184], [194, 185.6], [197.6, 191], [198.4, 199], [196.6, 206], [190, 210.4], [183, 212], [176, 211.6], [170, 213], [161, 214], [152, 213], [144, 210], [139.6, 203]] },
  { id: 'high-water', name: 'High Water', level: 1, at: 4.3, poly: ell(193.6, 176, 6, 3.6, 18, .08, .8) },
  { id: 'tarn', name: 'Cloudbreak tarn', level: 18, poly: ell(166, 154, 10, 6, 18, .09, .7) },
  { id: 'lake-orrin', name: 'Lake Orrin', level: 14, at: 5.2, deep: 8.6, poly: [[272, 98], [274, 87], [283, 78], [298, 72.4], [314, 70], [332, 71.6], [346, 78], [355, 90], [357.4, 104], [354.6, 118], [347, 128.6], [336, 134.2], [324, 134.8], [310, 133.4], [296, 133.4], [284, 132.8], [274, 130], [268.6, 121], [269, 108]] },
  { id: 'ice-tarn', name: 'The ice tarn', level: 18, poly: ell(215, 74, 4.6, 3.4, 16, .08, .3) },
  { id: 'glass-pool', name: 'The Glass Pool', level: 3, poly: [[17.2, 196.6], [19.6, 197.6], [20.6, 200], [20.2, 203], [18.6, 205.2], [16, 205.4], [13.8, 204], [13.1, 201.2], [13.6, 198.4], [15.2, 196.8]] },
  { id: 'spring', name: 'The spring', level: 3, poly: ell(63, 195, 3.4, 2.4, 14, .08) },
  { id: 'allotment-pool', name: 'The monks’ pond', level: 10, poly: ell(102, 305, 7, 4.6, 16, .1, 1) },
  { id: 'orchard-pool', name: 'The cider pool', level: 14, poly: ell(255, 202, 5, 3.4, 16, .1, .4) },
  { id: 'orchard-dip', name: 'The dip', level: 14, poly: ell(218, 182, 4.4, 3, 16, .1, 2) },
  { id: 'marsh-1', name: 'Marsh water', level: 6, poly: ell(316, 261.4, 4.4, 2.2, 16, .16, .4) }, { id: 'marsh-2', name: 'Marsh water', level: 6, poly: ell(322, 264.4, 3, 2.2, 14, .16, 1.4) }, { id: 'marsh-3', name: 'Marsh water', level: 6, poly: ell(321, 273.6, 3.4, 2.4, 14, .14, 2) }];
export const RIVERS = [   // line: the middle; w: half width; the level only ever falls along it. Inside the wall the river runs in its stone channel (city.mjs).
  { id: 'gorge', w: 1.35, steep: 1, from: 'tarn', to: 'high-water', line: [[171, 157], [177, 161], [184, 162.4], [190, 164], [192.6, 168], [193.4, 170.4], [193.6, 173.6]], falls: { id: 'fleet-falls', at: 169.2 } },
  { id: 'hatch-race', w: .9, from: 'high-water', to: 'pond', line: [[193, 178.4], [192.2, 182], [192.6, 186.4]], fall: 1 },
  { id: 'river', w: 2.7, from: 'pond', to: 1.4, line: [[194.6, 207], [196.2, 213], [196.4, 219], [195.2, 225], city(153, 95.6)], weir: 217 },
  { id: 'brook', w: 1.05, from: 'spring', to: 'sea', line: [[64.6, 195], [72, 198], [78.6, 205], [81, 213], [82, 222], [85, 232], [94, 242.4], [105, 250], [109, 259], [108, 269], [108.6, 278], [111, 290], [116, 298], [115, 306], [110, 311.4], [98, 314], [90, 322], [82, 329], [77, 334]] },
  { id: 'glass-rill', w: .6, from: 6.4, to: 'glass-pool', line: [[23.8, 171], [23.4, 176.2], [21.4, 182.5], [20.2, 188.7], [19, 193.7], [18, 197.4]] },
  { id: 'skarn-water', name: 'The Skarn Water', w: 2.8 /* (a raft and a stroke of the paddle on either side) */, from: 'ice-tarn', to: 'lake-orrin', line: [[218, 75.4], [225, 80], [233, 86], [242, 89.6], [250, 95], [258, 98.6], [265, 100.4], [273, 101]], rapids: 1 },
  { id: 'orrin', name: 'The Orrin', w: 4.4, from: 'lake-orrin', to: 2, line: [[332, 131], [332, 139], [331, 147], [329.6, 156], [327.4, 163], [326, 171]], rapids: 1 },
  { id: 'orrin-lower', name: 'The Orrin', w: 5.4, from: 1, to: .1, line: [[333, 232.6], [337, 245], [337, 258], [333, 269], [328, 277]] },
  { id: 'delta-west', name: 'West mouth', w: 2.7, from: 'orrin-lower', to: 'sea', line: [[328, 277], [321.6, 287], [319, 298], [320, 313]] }, { id: 'delta-east', name: 'East mouth', w: 2.7, from: 'orrin-lower', to: 'sea', line: [[328, 277], [340, 282.6], [350, 289], [353.4, 296], [354, 304]] },
  { id: 'race', w: 1, from: 'pond', to: 'sea', line: [[196.6, 202], [201, 207], [205, 212.4], [208.6, 215.6], [212.4, 217.4], [213.6, 221], [216, 224.4], [221, 229], [225, 238], [226, 252], [226.4, 266], [226.6, 278], [227, 290], [229, 301], [234, 311], [238, 319]] }];
/** Wren's own small island, in the deep half: stepping stones at dawn and dusk. */
export const EYOT = { id: 'wrens-seat-isle', name: "Wren's Island", in: 'pond', poly: ell(155, 202, 3.6, 2.5, 16, .08), h: .55 };
/** Islands in fresh water. */
export const EYOTS = [EYOT, { id: 'kettle-isle', name: 'The Kettle', in: 'lake-orrin', poly: ell(332, 98.6, 8, 9.4, 18, .1, 1.2), h: 1.9 }, { id: 'little-orrin', name: 'Little Orrin', in: 'lake-orrin', poly: ell(296, 95.4, 7.4, 6, 18, .1, .3), h: 1.6 }, { id: 'goose-rock', name: 'Goose Rock', in: 'lake-orrin', poly: ell(311, 113, 3, 2.2, 14, .1, 2), h: .8 }];
/** The Mere's drowned half: a road and three houses under shallow water, bared as the story lets the water down. Levels are under the first (W0). */
export const MERE = { pool: 'pond', levels: [0, -.25, -.7, -1.05, -1.4], names: { W0: 0, W1: 1, W2: 2, W3: 4 }, wade: .32, west: 3.2, meadow: [[171, 172], [167, 196], [170, 206], [174, 222], [210, 222], [210, 172]], bed: 1.24, lane: { w: 2.2, bed: .82, dip: 1.06, dipAt: [179, 200], line: [[186, 214.6], [185.4, 211], [181, 206], [179, 200], [181, 193], [185.6, 187.6], [188.6, 182.4]] }, lamp: [179, 200], hatch: [192, 181.8], gate: [166.4, 216.2], start: START, box: [138, 182, 200, 216] };

/* ---------- ways: every one is walked, graded and drawn; `s` its surface, w its width ---------- */
const R = (id, tier, w, pts, o = {}) => ({ id, tier, w, pts, ...o });
export const LG = city(130.5, 95.2), WO = city(80.8, 122.8), EO = city(179.2, 134), PO = city(80.8, 156), QE = city(177.4, 166.6);
export const WAYS = [
  // the lakeside: an avenue from the Lake Gate straight down to the water, a promenade, your garden lane, the walk right round the Mere
  R('lake-avenue', 'main', 4.6, [LG, [171.2, 224], [171, 218]]),
  R('lakeside-terrace', 'lane', 2.6, [[171, 218], [178, 217.4], [186, 216.4]]), R('shore-path', 'lane', 2, [[171, 218], [164, 217], [156, 217.2], [148, 216.6], [141, 215]]),
  R('garden-lane', 'lane', 2.2, [[171.3, 226.4], [162, 227.6], [152, 227.4], [142, 226], [134, 224.6], [127, 224]]), R('allotment-walk', 'trail', 1.6, [[127, 224], [128, 216], [132, 209.6], [136.4, 207]]), R('wood-gate-lane', 'lane', 2.2, [[127, 224], [123, 223.4], join('oakhollow', 'east')]), R('garden-steps', 'trail', 1.5, [[142, 226], [141.4, 220], [141, 215]]),
  R('lake-walk-west', 'trail', 1.6, [[141, 215], [136.4, 207], [137, 197], [142.6, 188.6], [151, 185], [160, 185.4]]), R('lake-walk-east', 'trail', 1.6, [[160, 185.4], [169, 183.6], [178, 180.8], [186, 180], [192, 181.8], [198.4, 183]]), R('the-minute', 'trail', 1.6, [[198.4, 183], [201.4, 190], [201.4, 198], [200.6, 207], [200, 215]]),
  R('outlet-way', 'lane', 2, [[186, 216.4], [193, 216], [200, 215]]), R('mill-approach', 'lane', 2, [[200, 215], [203.4, 219.4], [206.4, 225]]),
  // the coast: from the east quay round to the lighthouse and the valley's beach
  R('coast-walk', 'lane', 2, [QE, [222, 320.4], [229, 320], [232.4, 316.8], [233.7, 314.4], [237.4, 313.4], [241, 312.8], [245, 310.6]]), R('lighthouse-walk', 'lane', 2, [[222, 320.4], [223, 326], [223.4, 331.6], [222.8, 334.4]]),
  R('isle-ring', 'trail', 1.4, [[130, 351], [135, 348], [142, 348.4], [146, 352.4], [142, 357.4], [134, 357], [130, 351]], { closed: 1 }), R('skerry-path', 'trail', 1.4, [[343, 345], [348, 342.6], [355, 344], [356, 348.6], [349, 350], [343, 345]], { closed: 1 }), R('heron-ring', 'trail', 1.4, [[355, 321], [359, 317.8], [366, 319], [368, 324], [362, 326.8], [356, 325.4], [355, 321]], { closed: 1 }), R('kettle-path', 'trail', 1.4, [[327, 100.6], [328.6, 104.6], [333, 104.4], [335.4, 98.6], [333, 93.2], [328.6, 94.6], [327, 100.6]], { closed: 1 }), R('fulmar-path', 'trail', 1.4, [[368, 251.6], [371, 255], [376, 253.6], [378, 248], [374, 243.6], [369.4, 246], [368, 251.6]], { closed: 1, steps: 1 }), R('fulmar-landing', 'trail', 1.4, [[371, 255], [370.4, 257], [372.4, 258.2], [372.4, 258.6]], { steps: 1, foot: .36 }),
  R('mount-road', 'lane', 1.9, [[183, 345.8], [176, 347.4], [173.6, 353], [177, 359.4], [185, 360.6], [191.4, 356], [189.4, 350.6], [183.6, 349.2]], { steps: 1 }),
  // the Whispering woodland: the west road, the foresters' hamlet round its oak, one long loop, the brook
  R('woods-lane', 'main', 2.8, [WO, [113, 264.4], [106, 260], [98.6, 254.6], [96, 254]]), R('oak-road', 'lane', 2.2, [[106, 260], [104.4, 250], join('oakhollow', 'south')]), R('arch-forecourt', 'lane', 2.4, [[96, 254], [96, 259], [96, 265]]), 
  R('woodland-loop', 'trail', 1.7, [join('oakhollow', 'north-west'), [92, 204], [88, 203], [79, 195], [70, 188.4], [60, 189], [52.6, 197], [52, 207], [55, 220], [64, 230.6], [75, 238], [85, 244.4], [92, 250], [96, 254]], { steps: 1 }), R('brook-walk', 'trail', 1.5, [[79, 195], [74.6, 206], [77, 218], [79.6, 230], [85, 244.4]]),
  R('spring-trail', 'trail', 1.5, [[70, 188.4], [69.6, 196], [65, 200.4], [57, 200.4], [52.6, 197]]), R('woodcutters-ride', 'trail', 1.6, [[64, 230.6], [62, 243], [70, 253], [83, 255.6], [96, 254]]), R('canopy-walk', 'trail', 1.5, [[123, 223.4], [120, 212], [117, 203], [126, 199.6], [137, 197]]), R('scarp-wood', 'trail', 1.5, [[126, 199.6], [127.4, 190], [128.4, 182], [121, 181.4], [114, 182]]), R('north-ride', 'trail', 1.5, [[88, 203], [94, 192], [104, 185], [114, 182]]),
  // the old woodland: Abbotsmere village between the ruined abbey and the monks' pond, the chapel, the maze, the cove
  R('ruins-lane', 'lane', 2.4, [[96, 265], join('abbotsmere', 'north')]), R('chapel-step', 'trail', 1.6, [join('abbotsmere', 'west'), [79, 288.4], [73.6, 292.6]], { steps: 1 }), R('chapel-back', 'trail', 1.5, [[73.6, 292.6], [73, 300], [76, 308]], { steps: 1 }),
  R('pond-walk', 'lane', 1.8, [join('abbotsmere', 'south'), [91.6, 302], [94, 310], [97.6, 311.3], [101, 310.8], [104.5, 309.7], [108, 308.2], [110.6, 306], [112, 302.6], [111, 297], join('abbotsmere', 'east')]), R('postern-yard', 'lane', 3.2, [PO, [115.6, 305.4], [112, 302.6]]), R('barrow-path', 'trail', 1.5, [[111.4, 306.6], [111.2, 311], [113.6, 317], [113, 325], [109, 332], [102, 331.4], [97, 324], [94, 317], [94, 310]]),
  R('hollins-track', 'trail', 1.6, [[79, 288.4], [73, 282.6], [65, 278], [57, 281], [56, 288], [58, 299], [66, 306], [76, 308]]), R('cove-shore', 'trail', 1.6, [[76, 308], [78, 317], [82, 323.4], [88, 318], [94, 310]]), R('headland-loop', 'trail', 1.5, [[58, 299], [50, 307], [50, 322], [58, 329], [67, 322], [76, 308]]),
  // the Millwater valley: the east road to Millwater village, farms, the marsh, Fleetsmouth on the beach
  R('mill-lane', 'main', 6.2, [EO, [220.2, 277.3], [226.7, 277.6], join('eastgate', 'west')]) /* (the tram runs in it: on the tram's own middle line, as wide as the streets at both its ends) */, R('tallow-gap', 'lane', 2, [join('eastgate', 'north'), join('tallowend', 'west')]), R('tallow-field', 'trail', 1.8, [join('tallowend', 'east'), [279, 222]]), R('stair-lane', 'lane', 2.3, [join('tallowend', 'steps'), join('pomery', 'south')], { steps: 1 }),
  
  R('marsh-boardwalk', 'trail', 1.5, [[308, 255], [314, 256], [321, 258], [327, 262], [326, 269], [319, 268.6], [312, 265.4], [306, 264.4], [302, 262]], { s: 'boards' }), 
  // the High orchard: terraces, the cider square, the folly, the cliff walk
  R('orchard-rows', 'trail', 1.7, [join('pomery', 'west'), [220, 209], [214, 208], [212, 200], [212, 193], [215, 187.6]], { steps: 1 }), R('mother-walk', 'trail', 1.6, [join('pomery', 'east'), [259, 208.6], [266, 203], [272, 196], [275, 188], [274, 180], [269, 174]], { steps: 1 }), R('orchard-pass', 'lane', 2.1, [join('pomery', 'north'), [239, 189], [236, 182], [231, 174], [230, 167], [229, 160], join('overfell', 'east')], { steps: 1 }), R('folly-trail', 'trail', 1.5, [[239, 189], [249, 185], [259, 180], [269, 174]]), R('ridge-path', 'trail', 1.5, [[236, 182], [225, 187], [215, 187.6]]), R('dip-path', 'trail', 1.4, [[225, 187], [225, 178], [231, 174]]), R('lakeside-steps', 'trail', 1.5, [[212, 200], [206.4, 199.4], [201.8, 199]], { steps: 1 }), R('cliff-walk', 'trail', 1.5, [[269, 174], [262, 177], [251, 177.2], [243, 179.4], [236, 182]]), 
  // Cloudbreak: the pass, the tarn, the tops, the moor
  R('pass-summit', 'main', 2, [join('overfell', 'west'), [192, 150], [182, 153]], { s: 'laid stone' }), R('tarn-shore', 'trail', 1.5, [[182, 153], [179, 160], [171, 164], [164, 164], [156, 159.6], [152.6, 153], [156, 147.4], [165, 145.6], [175, 146.6], [182, 153]], { closed: 1 }), R('summit-tarn', 'lane', 1.6, [[175, 146.6], [177, 141], [171, 138.4], [167, 137.8], join('skarnfoot', 'south')], { steps: 1, s: 'stony' }), R('summit-back', 'trail', 1.4, [[167, 137.8], [158, 138.4], [150, 138.4], [146.6, 145], [152.6, 153]], { steps: 1, s: 'stony' }),
  // the wide west: the Great Garden and the vineyards
  R('garden-road', 'lane', 2, [[52, 207], [49, 213], join('greatgarden', 'east')]), R('garden-south', 'lane', 2, [join('greatgarden', 'south'), [31, 260], [40, 268], [48, 276], [50, 286], [50, 296]]), R('vine-road', 'lane', 2.2, [[58, 299], [50, 296], join('vinery', 'east')]), R('cellar-road', 'lane', 2, [join('vinery', 'south'), [28, 314], [36, 323], [50, 322]]),
  // the east road: from the suburb through the tulip fields to Orrinbridge, down to the beach, round the marsh
  R('millers-road', 'main', 2.8, [join('eastgate', 'east'), [281, 266], [281, 257], [280.6, 246], [279.6, 234], [279, 222], [282, 212], join('orrinbridge', 'west')]), R('beach-road', 'main', 2.6, [[281, 266], [282.6, 276], join('sandlings', 'north')]), R('orrin-road', 'lane', 2.4, [join('orrinbridge', 'south'), [315, 246], [308, 255], [302, 262], join('sandlings', 'north-east')]), R('tulip-walk', 'trail', 1.8, [[281, 257], [290, 262], [302, 262]]), R('mill-loop', 'trail', 1.7, [[280.6, 246], [287, 245], [292, 250], [290, 262]]),
  R('beach-walk', 'lane', 2, [[245, 310.6], [253, 309], join('sandlings', 'west')]), R('suburb-shore', 'lane', 2, [join('eastgate', 'south'), [245, 310.6]]), R('delta-road', 'lane', 2, [join('sandlings', 'east'), [320, 300], join('fleetsmouth', 'west')], { s: 'boards' }),
  R('east-bank', 'lane', 1.9, [join('orrinbridge', 'east'), [359, 204], [359, 214], [354, 226], [352, 240], [355, 254], [350, 262], [344.6, 250], [346, 236], [348, 222], [350, 210], join('orrinbridge', 'east')]), R('head-road', 'trail', 1.6, [[359, 204], [361.4, 188], [363, 174], [363, 156], [361.6, 141], [356, 131]]),
  // Lake Orrin: the way right round it, the road to the spa, the station
  R('spa-road', 'main', 2.6, [join('orrinbridge', 'north'), join('bellmere', 'south')]), R('station-avenue', 'lane', 2.6, [join('bellmere', 'west'), [269, 146.6], [264.6, 147.4], [264.4, 151]], { foot: 7.62 /* (level with the platform beside it) */ }), R('spa-stair', 'trail', 1.6, [[264.4, 151], [262.4, 158], [266, 166], [269, 174]], { steps: 1 }),
  R('lake-west', 'lane', 1.9, [[264.4, 151], [262.8, 144], [262, 135], [263, 126], [264, 116], [264.4, 107], [266, 94], [271, 82], [280, 73.6]]), R('lake-north', 'trail', 1.7, [[280, 73.6], [296, 67.6], [314, 65], [333, 66.6], [349, 73], [359.4, 87]]), R('lake-east', 'trail', 1.7, [[359.4, 87], [362, 104], [361, 120], [356, 131], [345, 140], [332, 143.6], [322.6, 142.6], join('bellmere', 'east')]), R('rapids-path', 'trail', 1.6, [[264.4, 107], [254, 104.6], [244, 99], [234, 95.6], [224, 88.6], [215, 81]], { steps: 1 }),
  // the big island: the ring road over the down and the cliffs
  R('wenna-west', 'lane', 1.9, [join('wennaport', 'west'), [252, 355], [246, 359], [249, 366], [259, 370.6], [270, 371.6], [280, 369.4]], { steps: 1 }), R('wenna-spine', 'lane', 1.8, [join('wennaport', 'south'), [281, 365], [280, 369.4]], { steps: 1 }), R('wenna-east', 'lane', 1.9, [join('wennaport', 'east'), [309, 354], [318, 352], [326, 357], [320, 365], [308, 370], [294, 369.4], [280, 369.4]], { steps: 1 }),
  // THE SKARN: the long way up
  R('skarn-climb', 'lane', 1.7, [join('skarnfoot', 'north'), ...SKARN.climb.slice(1, -1).map(p => [p[0], p[1]]), [152, 43.6]], { s: 'stony' }), R('ice-path', 'trail', 1.5, [[200, 100], [208, 92], [212, 84], [215, 81]], { s: 'stony', steps: 1 }),
  // the west moor
  R('castle-way', 'trail', 1.6, [[152, 173.4], [148, 174], [143.35, 174], [143.35, 168], [142, 164], [141, 160], [142, 152]], { steps: 1, fix: [[143.35, 169.6, 12.7], [141, 159.4, 12.7]] /* (the sills of its two gates: a flight begins at the court's height) */ }), R('moor-trail', 'lane', 1.7, [[152.6, 153], [142, 152], [134, 147], [122, 146], [110, 150], [98, 153], [87, 146], [78, 142]], { s: 'peat' }), R('falls-path', 'trail', 1.4, [[185.6, 180.2], [186.6, 177.4], [188, 174.8]]), R('falls-top', 'trail', 1.5, [[171, 164], [179, 167], [187.4, 167]]), R('edge-link', 'trail', 1.5, [[152, 173.4], [152.4, 168], [156, 159.6]]), R('edge-walk', 'trail', 1.5, [[152, 173.4], [161, 173.4], [171, 171.6], [180, 168.4], [187.4, 167], [193, 163.6], [198, 163], [207, 162.4], [215, 160.4], [221, 157.4], join('overfell', 'east')], { s: 'turf' }), R('wick-yard', 'trail', 1.5, [[192, 150], [190.4, 155], [190.8, 160], [193, 163.6]]), R('skylark-path', 'trail', 1.5, [join('overfell', 'north'), [206, 130], [211, 122], [221, 119], [231, 122], [236, 134], [234, 145], join('overfell', 'east')], { s: 'turf' }), R('cold-cove', 'trail', 1.4, [[236, 134], [244, 132], [252, 130], [263, 127]], { steps: 1 }), R('moor-end', 'trail', 1.5, [[78, 142], [68, 144], [58, 150], [50, 159], [57, 166], [70, 162], [80, 155], [87, 146]], { s: 'peat' }), R('drovers', 'trail', 1.4, [[57, 166], [58, 178], [60, 189]], { steps: 1 }), ];
WAYS.push(...PATHS);
/** Paved and trodden places outside the city: [id, x, y, rx, ry, surface]. */
export const PLAZAS = [['terrace-square', 171, 218, 5, 2.4, 'stone', 1 /* four-cornered */], ['mill-yard-square', 207, 225, 3, 1.8, 'stone', 1], ['woodpile-yard', 65, 233, 3.2, 2.2, 'earth'], ['hatch-bank', 193.4, 182.2, 3, 1.6, 'grass'], ['chapel-yard', 73.6, 293, 3.4, 1.9, 'stone'], ['folly-lawn', 269, 175, 3.6, 2.6, 'grass'], ['cloudbreak-col', 224, 154, 3, 2, 'turf'], ['falls-top-rock', 187, 166.8, 2.4, 1.6, 'rock'], ['edge-seat', 152, 173, 2.4, 1.6, 'turf'], ['moor-stones', 70, 158, 4.6, 3.4, 'turf'], ['lighthouse-yard', 222.8, 334.8, 2.2, 1.5, 'stone'], ['mount-hard', 183, 345.6, 2.6, 1.6, 'stone'],
  ['castle-court', 142, 164.6, 5, 3.4, 'stone'], ['spa-station', 264.1, 151.8, 2.3, 2.9, 'stone'], ['summit-cairn', 152, 43, 3.6, 2.8, 'rock'], ['low-hut-yard', 201, 99, 3.6, 2.6, 'rock'], ['high-hut-yard', 121, 83, 3.8, 2.8, 'rock'], ['shoulder-yard', 183, 65.6, 5.6, 4, 'rock'], ['ice-shore', 215, 80, 2.8, 1.6, 'rock'], ['tulip-green', 281, 252, 3, 2.4, 'grass'], ['wenna-beacon', 280, 369.4, 3.4, 2.4, 'turf'], ['east-head', 356, 253, 3, 2.4, 'turf'], ['lake-landing', 280, 73.6, 3, 2, 'shingle']];
/** The railway's middle line (outside the towns it lies on its own bank): stations stand beside it. */
export { RAIL } from './routes.mjs';
export { ell, JOINED };
