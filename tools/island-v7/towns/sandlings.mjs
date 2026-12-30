// SANDLINGS, the beach town. One idea: a quiet west end (station, bandstand, open sand, bathing huts) and a loud east end (houses on stilts over the beach, casino, dance hall), and between them a pier that turns left.
// Behind it, on the road from Orrinbridge, the Dry End: cottages, a crescent and a green the size of a towel, where the town goes when it has had enough of the sea.
// Why it is here: the railway wanted somewhere to stop. You step out of the station and there is the sea. The crescent is drawn by prom(x); every row, street and wall is measured from it, so nothing needs bending.
import { swell } from './kit.mjs';
export const id = 'sandlings', name = 'Sandlings', zone = 2, at = [288, 238];
export const { bend, unbend, swing, bent } = swell(0);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * cl(t), r2 = v => Math.round(v * 1000) / 1000;
/** The middle of the promenade: z at a given x. */
export const prom = x => 243 + .45 * Math.sin(cl((x - 262) / 34) * Math.PI) - 3 * Math.pow(cl((x - 291) / 23), 2);
const PW = 4.6, F = x => prom(x) - PW / 2, S = x => prom(x) + PW / 2, HB = x => F(x) - 4.2, HF = x => HB(x) - 4.4, high = x => HB(x) - 2.2;   // house fronts, sea wall, high street's south and north side and its middle
const along = (f, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [r2(x), r2(f(x))]; });
/* the pier: south two decks, an elbow, three decks east, a round head */
const PX = 286, P0 = S(PX), EL = [PX, P0 + 8 + 3.8], AX = EL[1], A0 = PX + 3.8, HEAD = [A0 + 12 + 8.4, AX], HR = 8.5;
const round = ([x, z], r, n = 16, o = 0) => Array.from({ length: n }, (_, i) => { const a = (i + o) / n * 2 * Math.PI; return [r2(x + r * Math.cos(a)), r2(z + r * Math.sin(a))]; });
const BX = 275.5, BW = 3.8, bastion = [[BX - BW, S(BX - BW)], [BX - BW, 248.6], [BX - 2.8, 250.4], [BX, 251.1], [BX + 2.8, 250.4], [BX + BW, 248.6], [BX + BW, S(BX + BW)]].map(p => p.map(r2));
/** The town's ground takes in the sand its houses stand over (sand gathers under a pier): the builder wants every house inside this line. */
export const poly = [[269.2, 226.8], [285.4, 226.8], [285.4, 215.6], [314.6, 215.6], [314.6, 247.6], [303, 250.6], [303, 253], [279, 253], [279, 251.4], [271.4, 251.4], [271.4, 246], [260.5, 246], [260.5, 240.4], [269.2, 240.4]];
const DECK0 = 293, DECK1 = 313.4, within = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** The bare ground: paving, then below the sea wall the sand, which runs out to the water under all the boards. */
export const ground = (x, z) => z < 228 && x > 285 ? mix(2.8, mix(1.5, 3, (F(x) - 228) / 12), (z - 216) / 12) : z <= S(x) + .05 ? mix(1.5, 3, (F(x) - z) / 12) : within(bastion, x, z) ? 1.5 : mix(1.05, 0, (z - S(x)) / (252 - S(x)));
/** What one walks on: the ground, or the boards 1.5 above the sea. */
export const height = (x, z) => z > S(x) + .05 && PLACES.some(p => p.floor === 'boards' && within(p.poly, x, z)) ? 1.5 : ground(x, z);
export const JOINS = [{ id: 'north', at: [284, 228], h: 3 }, { id: 'west', at: [262, 243], h: 1.5 }, { id: 'east', at: [314, 240], h: 1.6 }, { id: 'north-east', at: [300, 216], h: 2.8 }];
/** The track's strip and its last sleeper, for whoever lays the rails. */
export const RAIL = { line: [[270, 230.5], [281, 230.5]], buffers: [281, 230.5], strip: [270, 228, 283, 233] };
const CUT = 307.8;
export const STREETS = [
  { id: 'promenade', name: 'The Promenade', kind: 'main', w: PW, pave: 1, line: along(prom, 262, 314, 18) },
  { id: 'station-road', name: 'Station Road', kind: 'street', w: 4.2, pave: .7, line: [[285.3, 228], [285.6, 230.6], [285.9, 233.6], [285.9, prom(285.9)]] },
  { id: 'high-street', name: 'Candy Street', kind: 'street', w: 4.4, pave: .7, line: [[285.9, high(286)], ...along(high, 288.4, CUT, 7)] },
  { id: 'last-chance-cut', name: 'Last Chance Cut', kind: 'lane', w: 3.2, pave: 0, line: [[CUT, high(CUT)], [CUT, prom(CUT)]] },
  { id: 'orrin-road', name: 'Orrin Road', kind: 'street', w: 3.8, pave: .5, line: [[300, 216], [300.2, 219.4], [301, 221.2], [302.8, 222.1], [305.2, 222.6], [307, 224.3], [307.5, 226.6], [CUT, high(CUT)]] },
  { id: 'towel-row', name: 'Towel Row', kind: 'lane', w: 3.7, pave: 0, line: [[301.6, 222.1], [294, 222.15], [287, 222.1]] },
  { id: 'sandy-passage', name: 'Sandy Passage', kind: 'lane', w: 2.5, pave: 0, line: [[287, 222.1], [287, 227.6], [285.8, 230.8]] }];
export const PLACES = [
  { id: 'the-towel', name: 'The Towel', poly: [[302, 224.1], [304.2, 224.4], [305.3, 225.7], [305.5, 227.8], [302, 227.8]], floor: 'lawn', border: .3 },
  { id: 'station-forecourt', name: 'Arrivals', poly: [[270.2, 238], [283.5, 238], [283.5, F(283.5)], [277, F(277)], [270.2, F(270.2)]], floor: 'flags', border: .4 },
  { id: 'bandstand-garden', name: 'The Bandstand Garden', poly: bastion, floor: 'lawn', border: .7 },
  { id: 'the-boards', name: 'The Boards', poly: [...along(S, DECK0 - .3, DECK1 + .2, 7), [DECK1 + .2, S(DECK1) + 5], [303, S(303) + 5], [DECK0 - .3, S(DECK0) + 5]], floor: 'boards', border: .2 },
  { id: 'pier-street', name: 'Pier Street', poly: [[PX - 6.6, S(PX - 6.6)], [PX + 6.6, S(PX + 6.6)], [PX + 6.6, P0 + 8], [PX - 6.6, P0 + 8]], floor: 'boards', border: .2 },
  { id: 'the-elbow', name: 'The Elbow', poly: round(EL, 4.1, 8, .5), floor: 'boards', border: .3 },
  { id: 'the-arm', name: 'The Arm', poly: [[A0 - .4, AX - 6.5], [A0 + 12, AX - 6.5], [A0 + 12, AX + 2.6], [A0 - .4, AX + 2.6]], floor: 'boards', border: .2 },
  { id: 'pier-head', name: 'The Funfair', poly: round(HEAD, HR, 20), floor: 'boards', border: .4 }];
export const CHANNELS = [];
const H = 'home', L = { look: 'seaside' }, o = (x = {}) => ({ ...L, ...x });
/** A row between two lines that follow the crescent. south: 1 = it looks to the south. */
const strip = (id, a, b, front, back, south, open, list, more = {}) => ({ id, q: south ? [[a, front(a)], [b, front(b)], [b, back(b)], [a, back(a)]] : [[b, front(b)], [a, front(a)], [a, back(a)], [b, back(b)]], open, back: 'yard', list, ...more });
const sum = l => l.reduce((a, q) => a + q[0], 0), run = (id, a, b, front, back, south, list, more, cut = 2) => { const T = sum(list), out = []; let x = south ? a : b; for (let i = 0; i < list.length; i += cut) { const part = list.slice(i, i + cut), w = sum(part) / T * (b - a), y = south ? x + w : x - w; out.push(strip(id + (i / cut + 1), Math.min(x, y), Math.max(x, y), front, back, south, (i ? '' : 'l') + (i + cut >= list.length ? 'r' : ''), part, more)); x = y; } return out; };
const CRES = [[302.2, 220.2], [305.4, 220.2], [308.3, 221.5], [309.5, 224.4], [309.5, 227.9]], CRESB = [[302.2, 216.3], [306.4, 216.3], [312.6, 216.8], [313.6, 223.9], [313.6, 227.9]];
export const ROWS = [
  // the crescent: hotels with their faces to the sea and a second face to Candy Street
  ...run('cr', 288.3, 306.1, F, HB, 1, [[4.2, 'corner-turret', 4, 'hotel', 'The Grand Adequate', o({ side: 1, terrace: 1 })], [3.4, 'narrow', 4, H, 'Seaview (Partial)', o({ homes: 2 })], [3.5, 'stone-grand', 4, 'casino', 'The House Always', o()], [3.4, 'bell-gable', 4, 'flats', 'Vacancies', o({ homes: 3 })], [3.5, 'plaster-arcade', 3, 'dance', 'The Palais de Damp', o()]], { back: 'front' }),
  strip('lr', 309.5, 313.2, F, HB, 1, 'lr', [[3.7, 'corner-turret', 3, 'inn', 'The Last Resort', o({ side: 1 })]], { back: 'front' }),
  // Candy Street, north side: where the people of the town buy things that are not shaped like fish
  ...run('cs', 288.3, 305.5, HF, x => Math.max(228, HF(x) - 4.4), 1, [[3.5, 'shop-row', 3, 'sweetshop', 'Rock Bottom', o({ homes: 2 })], [3.4, 'narrow', 3, 'records', 'Side B', o()], [3.4, 'bell-gable', 2, H, 'Limpet Cottage', o()], [3.4, 'timber', 2, H, 'Crab Apple', o()], [3.5, 'narrow', 2, H, 'Dry Socks', o()]]),
  // the Dry End. Towel Row, north side: four narrow cottages; south side: back to back with Candy Street
  strip('tn', 286.1, 298.2, () => 220.2, () => 216.3, 1, 'lr', [[3, 'bell-gable', 2, H, 'Sock Drawer', o({ garden: 1 })], [3, 'timber', 2, H, 'Two Up, One Damp', o()], [3, 'bell-gable', 2, H, 'Mind the Cat', o()], [3.1, 'timber', 2, 'grocer', 'Tins & Tides', o({ side: 1 })]]),
  strip('ts', 288.35, 301.7, () => 224, () => 227.9, 0, 'lr', [[3.4, 'shop-row', 2, 'laundry', 'The Spin Cycle', o({ side: 1 })], [3.3, 'timber', 2, H, 'Pegs', o()], [3.3, 'bell-gable', 2, H, 'Nearly Beach House', o()], [3.3, 'timber', 2, H, 'The Other Pellows', o()]]),
  // Towel Crescent, bending round the green
  ...[[[3.2, 'plaster-arcade', 3, 'school', 'Miss Fathom’s School of Swimming', o({ side: 1 })]], [[3.2, 'bell-gable', 3, H, 'Mrs Pellow’s, No Sand Indoors', o({ homes: 3 })]], [[3.1, 'narrow', 3, H, 'Dunroamin’ Again', o({ homes: 2 })]], [[3.5, 'bell-gable', 3, H, 'Full Board, Half Smile', o({ homes: 3 })]]].map((list, i) => ({ id: 'tc' + (i + 1), q: [CRES[i], CRES[i + 1], CRESB[i + 1], CRESB[i]], open: i ? i === 3 ? 'r' : '' : 'l', back: 'yard', list })),
  // it closes Candy Street
  { id: 'ce', q: [[309.6, 228.3], [309.6, 232.4], [313.6, 232.4], [313.6, 228.3]], open: 'lr', back: 'yard', list: [[4.1, 'step-gable', 3, 'cinema', 'The Tidal Picture House', o()]] },
  // the loud end: painted houses on legs over the sand, doors to the promenade, back decks to the waves
  ...run('bd', DECK0, DECK1, S, x => S(x) + 4, 0, [[3.4, 'timber', 1, 'surf', 'Mostly Paddling', o({ stilts: 1 })], [3.4, 'timber', 2, 'bait', 'Worm & Daughters', o({ stilts: 1 })], [3.4, 'timber', 2, 'tattoo', 'Mother Won’t Mind', o({ stilts: 1 })], [3.4, 'timber', 1, 'icecream', 'Drip', o({ stilts: 1, terrace: 1 })], [3.4, 'timber', 2, 'chippy', 'Batter Late', o({ stilts: 1, terrace: 1 })], [3.4, 'timber', 2, 'cafe', 'Sand in Everything', o({ stilts: 1, terrace: 1 })]], { back: 'front' }),
  // booths of the pier: two each side of Pier Street, three along the Arm
  { id: 'pw', q: [[PX - 3.45, P0 + 7.8], [PX - 3.45, P0 + .8], [PX - 6.45, P0 + .8], [PX - 6.45, P0 + 7.8]], open: 'lr', back: 'front', list: [[3.5, 'timber', 1, 'toyshop', 'Buckets & Regrets', o({ stilts: 1, homes: 0 })], [3.5, 'timber', 1, 'post', 'Wish You Were', o({ stilts: 1, homes: 0 })]] },
  { id: 'pe', q: [[PX + 3.45, P0 + .8], [PX + 3.45, P0 + 7.8], [PX + 6.45, P0 + 7.8], [PX + 6.45, P0 + .8]], open: 'lr', back: 'front', list: [[3.5, 'timber', 1, 'hatter', 'Hats, Lost and Found', o({ stilts: 1, homes: 0 })], [3.5, 'timber', 1, 'music', 'The Organ Grinder’s Union', o({ stilts: 1, homes: 0 })]] },
  { id: 'pa', q: [[A0 + 3.2, AX - 3.45], [A0 + 12, AX - 3.45], [A0 + 12, AX - 6.45], [A0 + 3.2, AX - 6.45]], open: 'lr', back: 'front', list: [[2.94, 'timber', 1, 'herbalist', 'Madame Probably', o({ stilts: 1, homes: 0 })], [2.94, 'timber', 1, 'arcade', 'Two Left Claws', o({ stilts: 1, homes: 0 })], [2.94, 'timber', 1, 'gallery', 'Heads Through Holes', o({ stilts: 1, homes: 0 })]] }];
ROWS.find(r => r.id === 'cs3').back = 'front';   // the green lies behind it
export const MARKS = [
  ['station', 'sandlings-station', BX + .3, 235.5, 0, 'Sandlings Station', [10.4, 4.8]], ['bandstand', 'bandstand', BX, 248.1, 0, 'The Bandstand', [3.6, 3.6]],
  ...[0, 1].map(i => ['pier-deck', 'pier-s' + (i + 1), PX, P0 + 2 + i * 4, 0, 'Sandlings Pier', [5, 4]]), ...[0, 1, 2].map(i => ['pier-deck', 'pier-e' + (i + 1), A0 + 2 + i * 4, AX, 90, 'The Arm', [5, 4]]),
  ['helter-skelter', 'helter-skelter', EL[0], EL[1] + .7, 180, 'The Helter-Skelter', [4.4, 4.4]], ['big-wheel', 'big-wheel', HEAD[0] - 1.6, HEAD[1] - 5.9, 0, 'The Slow Wheel', [5.2, 3]], ['carousel', 'carousel', HEAD[0] - 2.4, HEAD[1] + 4.7, 0, 'The Carousel', [5.4, 5.4]], ['pavilion', 'pavilion', HEAD[0] + 4, HEAD[1] - .2, 90, 'The Pavilion', [8, 7]]];
export const EDGES = [['quay', along(S, 261, BX - BW, 4)], ['quay', bastion], ['quay', along(S, BX + BW, 314, 12)]];
const step = (x, w = 2) => ({ id: 'sand-steps-' + Math.round(x), from: [x, S(x) + 1.3], to: [x, S(x)], w });
export const STAIRS = [step(264), step(268.2, 1.6)];
export const TREES = [262.8, 266.4, 270].map(x => ['palm', x, r2(S(x) - .5)]).concat([[BX - 2.9, 246.6], [BX + 2.9, 246.6], [271.2, 239.3], [282.7, 239.3]].map(p => ['palm', ...p]), [['apple', 303.5, 226.5]]);
export const SPOTS = [
  ['huts-west', 'huts', 265.6, 249.4, 180, 3.6], ['beach-games', 'playground', 270, 253, 0, 1.6, 'football'], ['band', 'stage', BX, 248.1, 180, 1.8], ['arrivals', 'cafe', 280.8, 239.5, 0, 1.3], ['pier-gate', 'gate', PX, P0 - .6, 180, 2], ['donkeys', 'yard', 277.6, 253.6, 0, 1.4],
  ['candy-stalls', 'market-row', 297, r2(high(297)), 0, 2], ['prom-busker', 'busker', 291.6, r2(prom(291.6) + 1.4), 0, 1], ['wheel-queue', 'queue', HEAD[0] - 1.6, HEAD[1] - 3.4, 0, 1], ['head-stalls', 'tables', HEAD[0] - 5.4, HEAD[1], 90, 1.4], ['pier-lookout', 'lookout', HEAD[0] + 2.4, HEAD[1] + 6.4, 0, 1.4], ['elbow-anglers', 'lookout', PX - 3, EL[1] + 1.4, 90, 1], ['towel-green', 'gathering', 304.2, 225.4, 0, .9], ['washing-lines', 'yard', 294, 222.1, 0, 1.2], ['bench-prom', 'lookout', 281.6, r2(S(281.6) - .7), 0, .8],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 296.3, 232.64, 0, 0.8], ['bikes', 'bikes', 302.85, 232.48, 0, 1]];
