// ORRINBRIDGE, the second city: a merchant and craft town of dark brick on both banks of the Orrin. Units, see TOWNS.md.
// Why it is here: the road from the lake to the beach (north to south) meets the road from Fleetwater to the farms (west to east) at the only good crossing of the Orrin.
// The crossing became a market, the market got a cloth hall, the river got a lock and a mill, the railway came along the back; the quiet people moved over the water.
import { swell } from './kit.mjs';
export const id = 'orrinbridge', name = 'Orrinbridge', zone = 2, at = [321, 161];
export const poly = [[288, 136], [354, 136], [354, 187], [288, 187]];
/* The usual gentle swell, but it dies away towards the edges of the site and towards the railway: so the roads, the river mouths and the rails arrive exactly where the country has them, and the rails stay straight. */
const SW = swell(1.1, 14, 'orrin15'), soft = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const calm = (x, z) => soft((x - 294) / 16) * soft((354 - x) / 16) * soft((z - 136) / 10) * soft((187 - z) / 10);
export const bend = (x, z) => { const [a, b] = SW.bend(x, z), e = calm(x, z); return [x + (a - x) * e, z + (b - z) * e]; };
export const unbend = (x, z) => { let u = x, v = z; for (let i = 0; i < 14; i++) { const [a, b] = bend(u, v); u += x - a; v += z - b; } return [u, v]; };
export const swing = (x, z) => { const A = bend(x - 2, z), B = bend(x + 2, z), C = bend(x, z - 2), D = bend(x, z + 2); return (Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(D[0] - C[0], D[1] - C[1])) / 2 * 180 / Math.PI; };
export const bent = (P, closed = false, step = 3) => { const o = []; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const A = P[i], B = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(A[0] - B[0], A[1] - B[1]) / step)); for (let k = 0; k < n; k++) o.push(bend(A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n)); } if (!closed) o.push(bend(...P[P.length - 1])); return o; };
const along = (P, z) => { let i = 1; while (i < P.length - 1 && P[i][0] < z) i++; const [a, u] = P[i - 1], [b, v] = P[i], t = Math.max(0, Math.min(1, (z - a) / (b - a))); return u + (v - u) * t; }, mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/* ---------- the river: its west bank, x at a given z; the east bank lies 12 further ---------- */
const BANK = [[136, 320], [141, 320.5], [159.9, 322.4], [168.6, 323.4], [176, 323.7], [182, 324.5], [184.6, 325.6], [187, 327]];
const west = z => along(BANK, z), W = z => [west(z), z], E = z => [west(z) + 12, z];
/* The mill island: the lock runs down its west side, the weir its east side. */
const IW = 2.8, IE = 7.8, isl = (d, z) => [west(z) + d, z], ISLAND = [isl(5.2, 169.9), isl(IE, 171.6), isl(IE, 176), isl(IE, 180.6), isl(5.6, 182.8), isl(IW, 180.8), isl(IW, 179.6), isl(IW, 174.2), isl(IW, 171.6)];
export const CHANNELS = [
  { id: 'orrin-upper', of: 'river', level: 2, deep: 1.5, poly: [W(136), W(141), W(159.9), W(168.6), W(174.2), ISLAND[7], ISLAND[8], ISLAND[0], ISLAND[1], ISLAND[2], E(176.155), E(168.6), E(159.9), E(141), E(136)] },
  { id: 'orrin-lock', of: 'canal', level: 1.5, deep: 1.4, poly: [W(174.2), W(176), W(179.6), ISLAND[6], ISLAND[7]] },
  { id: 'orrin-lower', of: 'river', level: 1, deep: 1.4, poly: [W(179.6), W(182), W(184.6), W(187), E(187), E(184.6), E(182), E(176.155), ISLAND[2], ISLAND[3], ISLAND[4], ISLAND[5], ISLAND[6]] }];
/* ---------- heights ---------- */
const MARKET = [[136, 4.5], [141, 4.35], [150, 4.1], [160, 3.75], [165, 3.6], [172, 3.35], [180, 3.05], [187, 2.8]], TRACK = [[136, 4.3], [165, 4], [180, 3.65], [187, 3.4]], EAST = [[136, 3.4], [150, 3.3], [160, 3.4], [165, 3.4], [172, 3.15], [180, 2.85], [187, 2.8]];
export const HILL = 5.7;
const onHill = (x, z) => x > 294.3 && x < 308.4 && z > 136.6 && z < 145.4;
export const height = (x, z) => {
  if (onHill(x, z)) return HILL;                                                                        // Saint Osk's stands on its rise
  if (z > 169.5 && z < 183 && x > west(z) + 2.8 && x < west(z) + 7.8) return 2.9;                        // the mill island
  if (x > west(z) + 6) return along(EAST, z) + mix(0, .2, (x - 337) / 12);                               // the east bank
  return mix(along(TRACK, z), along(MARKET, z), (x - 294) / 16);                                        // the west bank falls to the market and the river
};
/* ---------- streets ---------- */
export const STREETS = [
  { id: 'lake-road', name: 'Lake Road', kind: 'main', w: 5.8, pave: .9, line: [[312, 136], [312.3, 138.9], [312.9, 142]] },
  { id: 'station-road', name: 'Station Road', kind: 'main', w: 6.2, pave: 1, line: [[288, 165], [294, 165], [309.4, 165]] },
  { id: 'beach-road', name: 'Beach Road', kind: 'main', w: 5.8, pave: .9, line: [[316.4, 178.6], [317.5, 183], [318, 187]] },
  { id: 'bridge-street', name: 'Bridge Street', kind: 'main', w: 5.7, pave: .9, line: [[317, 164.2], [337, 164.2], [343, 163.7], [349, 161.9], [354, 160]] },
  { id: 'inkhorn-street', name: 'Inkhorn Street', kind: 'lane', w: 3.6, pave: 0, line: [[309.6, 151.65], [302, 151.65], [295.2, 151.65]] },
  { id: 'soot-alley', name: 'Soot Alley', kind: 'lane', w: 1.8, pave: 0, line: [[295.2, 151.65], [295.2, 158], [295.2, 163.6]] },
  { id: 'porters-lane', name: 'Porters’ Lane', kind: 'lane', w: 3.1, pave: 0, line: [[305.6, 180.6], [311, 180.6], [315.6, 180.6]] },
  { id: 'swan-bridge-road', name: 'Swan Bridge', kind: 'street', w: 4, pave: .5, line: [[312.4, 138.9], [320, 138.9], [334.5, 138.9]] },
  { id: 'swan-walk', name: 'Swan Walk', kind: 'quay', w: 3, pave: 0, line: [[333.8, 137], [334.4, 144], [335.2, 152], [335.8, 156], [338.2, 159.8], [338.4, 163.4]] },
  { id: 'swan-crescent', name: 'Swan Crescent', kind: 'street', w: 3.2, pave: .5, line: [[335.2, 142.7], [343.3, 142.7], [346.1, 143.8], [347.6, 146.7], [346.3, 149.7], [343.4, 150.9], [335.8, 150.9]] },
  { id: 'maltmans-lane', name: 'Maltman’s Lane', kind: 'lane', w: 3.2, pave: 0, line: [[340.6, 164.6], [341.2, 171], [341.3, 175], [341.8, 179], [342.6, 183], [343, 185.8]] },
  { id: 'first-light', name: 'First Light', kind: 'lane', w: 2.4, pave: 0, line: [[352.7, 161], [352.7, 172], [352.7, 186]] },
  { id: 'tun-lane', name: 'Tun Lane', kind: 'lane', w: 2.3, pave: 0, line: [[342.8, 185.8], [348, 185.8], [352.7, 185.8]] },
  { id: 'weir-walk', name: 'Weir Walk', kind: 'lane', w: 1.8, pave: 0, line: [[319.6, 172.6], [325, 172.7], [329, 172.4], [335.4, 170.2], [341, 170]] }];
export const PLACES = [
  { id: 'railway', name: 'The Railway', poly: [[289, 136], [294, 136], [294, 187], [289, 187]], floor: 'gravel', border: 0 },
  { id: 'long-market', name: 'The Long Market', poly: [[309.1, 141.6], [315.8, 141], [317.9, 159.9], [318.4, 168.6], [319.3, 178.8], [312.4, 178.8], [312.4, 168.2], [309.1, 168.2]], floor: 'setts', border: .9 },
  { id: 'bridge-cross', name: 'Bridge Cross', poly: [[317.9, 159.9], [322.4, 159.9], [323.4, 168.7], [318.4, 168.7]], floor: 'flags', border: 0 },
  { id: 'bridge-end', name: 'Bridge End', poly: [[334.5, 159.9], [338, 158.6], [340.1, 161], [342.8, 167.1], [342.8, 168.8], [335.4, 168.8]], floor: 'setts', border: .4 },
  { id: 'station-square', name: 'Station Square', poly: [[301.2, 168.1], [306.8, 168.1], [306.8, 182.1], [301.2, 182.1]], floor: 'setts', border: .7 },
  { id: 'church-rise', name: 'Saint Osk’s Rise', poly: [[294.4, 136.7], [308.3, 136.7], [308.3, 145.3], [294.4, 145.3]], floor: 'flags', border: .4 },
  { id: 'north-foot', name: 'Swan Bridge Foot', poly: [[315.2, 136.6], [320, 136.6], [320.4, 140.9], [315.5, 140.9]], floor: 'setts', border: .4 },
  { id: 'lock-steps', name: 'Lock Steps', poly: [[318.5, 168.8], [323.3, 168.8], [323.5, 174], [319, 174]], floor: 'flags', border: .5 },
  { id: 'mill-island', name: 'Mill Island', poly: ISLAND, floor: 'cobble', border: .4 },
  { id: 'bridge-foot', name: 'Weir Foot', poly: [[335.5, 168.8], [339.6, 168.8], [339.6, 171.2], [335.6, 171.2]], floor: 'cobble', border: .3 },
  { id: 'swan-garden', name: 'Swan Garden', poly: [[337.8, 144.2], [343.4, 144.2], [345.1, 145], [345.8, 146.7], [345.1, 148.4], [343.4, 149.2], [337.8, 149.2]], floor: 'lawn', border: .3 },
  { id: 'tun-yard', name: 'Tun Yard', poly: [[336.7, 182.3], [340.6, 182.3], [341.2, 186.8], [339, 186.8], [337.7, 184.6]], floor: 'cobble', border: .3 }];
/* ---------- the houses ---------- */
const H = 'home', F = 'flats', B = { look: 'brickgothic' }, b = o => ({ look: 'brickgothic', ...o });
/* Swan Crescent: ten houses round a horseshoe that opens to the river; seen from the garden, left to right, starting at the river end of the north arm would run right to left, so we start at the south arm. */
const crescent = (() => { const cx = 343.4, cz = 146.7, r = 5.9, d = 3.95, x0 = 336.3, x1 = 337.3, P = [], add = (x, z, nx, nz) => P.push([[x, z], [x + nx * d, z + nz * d]]); add(x0, cz - r, 0, -1); add((x0 + cx) / 2, cz - r, 0, -1); for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + Math.PI * i / 6; add(cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)); } add((x1 + cx) / 2, cz + r, 0, 1); add(x1, cz + r, 0, 1); return P; })();
const CRES = [[1, 'corner-turret', 4, 'tearoom', 'The Second Cup', b({ side: 1, homes: 2, rolled: 1 })] /* (its side stands a cart's width from the bridge: no awning over that) */, [1, 'brick-tall', 3, H, 0, B], [1, 'bell-gable', 3, H, 'Mostly Harmony', B], [1, 'brick-tall', 4, F, 0, b({ homes: 3 })], [1, 'step-gable', 3, 'school', 'The Crescent School', B], [1, 'step-gable', 3, 'vet', 'Paws for Thought', B], [1, 'brick-tall', 4, F, 0, b({ homes: 3 })], [1, 'bell-gable', 3, H, 'Dunpractising', B], [1, 'brick-tall', 3, H, 0, B], [1, 'corner-turret', 4, F, 'Swan House', b({ homes: 3 })]];
/** A row whose front and back follow two lines, corner by corner (left to right as seen from the street): neighbours share their side walls. */
const chain = (id, back, P, list) => list.map((l, i) => ({ id: id + (i + 1), q: [P[i][0], P[i + 1][0], P[i + 1][1], P[i][1]], open: (i ? '' : 'l') + (i === list.length - 1 ? 'r' : ''), back, list: [l] }));
export const ROWS = [
  // Inkhorn Street, north side, against the church wall: printers by day, cellars by night
  { id: 'ob-ia', q: [[294.4, 149.8], [309, 149.8], [309, 145.7], [294.4, 145.7]], open: 'lr', back: 'yard', list: [[3.7, 'warehouse', 3, 'printer', 'The Orrin Regret', B], [3.4, 'narrow', 4, 'records', 'Scratch', B], [3.5, 'step-gable', 4, 'theatre', 'The Understudy', B], [3.9, 'corner-turret', 4, 'bookshop', 'Errata', b({ side: 1 })]] },
  { id: 'ob-ib', q: [[309, 153.5], [296.2, 153.5], [296.2, 157.6], [309, 157.6]], open: 'lr', list: [[3.1, 'step-gable', 5, 'tavern', 'The Widow and Orphan', b({ side: 1 })], [3.2, 'narrow', 4, 'music', 'The Low Note', B], [3.15, 'bell-gable', 4, H, 0, B], [3.1, 'warehouse', 3, 'printer', 'Posters While You Weep', B]] },
  { id: 'ob-is', q: [[296.2, 161.8], [309, 161.8], [309, 157.6], [296.2, 157.6]], open: 'lr', list: [[3.1, 'step-gable', 4, 'pawn', 'Left Luggage', B], [3, 'narrow', 4, 'tattoo', 'No Refunds', B], [3, 'bell-gable', 4, 'barber', 'A Little Off', B], [3.4, 'corner-turret', 5, 'bank', 'Orrin Mercantile', b({ side: 1 })]] },
  // the Long Market, river side: six merchants’ houses, their backs straight out of the water
  { id: 'ob-me', q: [[315.8, 141], [317.9, 159.9], W(159.9), W(141)], open: 'lr', back: 'front', list: [[3.4, 'warehouse', 5, 'tea', 'Steep', b({ side: 1 })], [3.2, 'step-gable', 5, 'cheesemonger', 'The Blue Vein', B], [3.1, 'timber', 4, 'hatter', 'Overhead', {}], [3.2, 'step-gable', 5, 'apothecary', 'Drops & Doubts', B], [3.1, 'warehouse', 5, 'tailor', 'Cut Twice', B], [3.2, 'timber', 4, 'inn', 'The Reluctant Ferryman', { side: 1, terrace: 1 }]] },
  // the south end of the market, river side, looking over the lock
  ...chain('ob-ms', 'front', [[[319, 174.2], W(174.2)], [[319.4, 177.2], W(177)], [[319.9, 180.1], W(179.6)], [[320.6, 183], W(182.4)], [[321.6, 186], W(185.4)]], [[1, 'step-gable', 4, 'tavern', 'The Dry Dog', b({ side: 1, terrace: 1 })], [1, 'warehouse', 5, 'dance', 'The Sack Floor', B], [1, 'narrow', 4, H, 'Ferry House', B], [1, 'timber', 3, 'smokehouse', 'Kipper & Sons', {}]]),
  // Station Square, south side
  { id: 'ob-sq', q: [[314.4, 182.2], [301.7, 182.2], [301.7, 186.2], [314.4, 186.2]], open: 'lr', back: 'yard', list: [[3.3, 'corner-turret', 4, 'sweetshop', 'Molar’s End', b({ side: 1 })], [3, 'narrow', 4, H, 0, B], [3, 'bell-gable', 4, 'post', 'Lost in Transit', B], [3.4, 'step-gable', 5, 'hotel', 'Hotel Terminus', B]] },
  // the mill island
  { id: 'ob-mill', q: [isl(7.5, 173.7), isl(4.2, 173.7), isl(4.2, 177.7), isl(7.5, 177.7)], flip: 1, open: 'lr', back: 'front', list: [[1, 'warehouse', 4, 'mill', 'The Daily Grind', B]] },
  // the new town
  ...chain('ob-c', 'yard', crescent, CRES),
  ...chain('ob-bn', 'yard', [[[340.1, 160.9], [340.1, 156.9]], [[343.4, 160.6], [343.3, 156.7]], [[346.6, 159.7], [346.4, 155.95]], [[349.7, 158.6], [349, 155.05]], [[352.8, 157.5], [351.9, 153.8]]], [[1, 'corner-turret', 5, 'bakery', 'Proof', b({ side: 1, homes: 3 })], [1, 'brick-tall', 5, F, 0, b({ homes: 4 })], [1, 'shop-row', 5, 'grocer', 'Needs Must', b({ homes: 3 })], [1, 'brick-tall', 5, F, 0, b({ homes: 4 })]]),
  { id: 'ob-bs', q: [[351.5, 164.5], [342.8, 167.1], [342.8, 171.3], [351.5, 171.3]], open: 'lr', back: 'yard', list: [[3.1, 'step-gable', 4, 'butcher', 'Offcuts', b({ side: 1 })], [3, 'narrow', 4, 'candlemaker', 'Wane', B], [3.2, 'corner-turret', 4, 'cinema', 'The Flea Pit', b({ side: 1 })]] },
  // the working bank: brewery, coopers and glass on the water, two workers’ rows back to back
  ...chain('ob-br', 'front', [[[339.4, 171.4], E(171.4)], [[339.5, 174.9], E(174.8)], [[339.8, 178.4], E(178.2)], [[340.6, 182.2], E(182)]], [[1, 'warehouse', 3, 'glassworks', 'Handle With Care', b({ forge: 1 })], [1, 'timber', 3, 'cooper', 'Bottomless', {}], [1, 'warehouse', 4, 'brewery', 'The Orrin Brewery', b({ side: 1 })]]),
  { id: 'ob-ww', q: [[343, 171.5], [344.4, 184.4], [348, 184.4], [347.2, 171.5]], open: 'r', list: [[3.1, 'step-gable', 3, 'tavern', 'The Dregs', B], [3.1, 'brick-tall', 3, H, 0, B], [3.2, 'timber', 3, 'carpenter', 'Knock on Wood', {}], [3.4, 'brick-tall', 3, H, 0, B]] },
  { id: 'ob-we', q: [[351.5, 184.4], [351.5, 171.5], [347.2, 171.5], [348, 184.4]], open: 'l', list: [[3.4, 'brick-tall', 3, H, 'Dawn End', B], [3.2, 'brick-tall', 3, H, 0, B], [3.1, 'brick-tall', 3, H, 0, B], [3.1, 'brick-tall', 3, F, 0, b({ homes: 2 })]] }];
export const MARKS = [
  ['station', 'orrinbridge-station', 297.6, 177.2, 270, 'Orrinbridge Station', [16, 7]], ['church-brick', 'saint-osk', 301, 140.9, 270, 'Saint Osk’s', [7.9, 13]],
  ['cloth-hall', 'cloth-hall', 309.6, 173.4, 270, 'The Cloth Hall', [10.8, 5.2]], ['glass-cone', 'glass-cone', west(180) + 5.6, 179.8, 90, 'The Ember', [3.4, 3.4]], ['bandstand', 'swan-bandstand', 341.2, 146.7, 270, 'The Bandstand', [2.6, 2.6]]];
/* What stands over or in the water: the same format as MARKS, kept apart because the checker (rightly) lets nothing in MARKS stand in the river or in a street. */
export const BRIDGES = [
  ['bridge-covered', 'covered-bridge', 328.1, 164.2, 0, 'The Covered Bridge', [18, 8.4]], ['bridge-wide', 'swan-bridge', 326.2, 138.9, 0, 'Swan Bridge', [15.4, 4.4]],
  ['lock', 'orrin-lock', west(177) + 1.5, 176.9, -5.3, 'The Lock', [2.4, 5.2]], ['footbridge-iron', 'lock-bridge', 325, 172.7, 0, 'Lock Bridge', [4.4, 1.6]], ['footbridge-iron', 'weir-bridge', 333.4, 171, -18, 'Weir Bridge', [5.8, 1.6]], ['weir', 'orrin-weir', west(176) + 9.8, 176, 0, 'The Weir', [4, 1.4]]];
export const EDGES = [
  ['river', [W(136), W(141), W(159.9), W(168.6), W(176), W(182), W(184.6), W(187)]], ['river', [E(136), E(141), E(159.9), E(168.6), E(176), E(182), E(184.6), E(187)]], ['river', [...ISLAND, ISLAND[0]]],
  ['terrace', [[308.4, 145.4], [308.4, 136.6], [294.3, 136.6], [294.3, 145.4], [308.4, 145.4]]]];
export const STAIRS = [{ id: 'saint-osk-steps', from: [311, 141], to: [308.3, 141], w: 4 }];
const run = (kind, a, c, n) => Array.from({ length: n }, (_, i) => [kind, a[0] + (c[0] - a[0]) * (n > 1 ? i / (n - 1) : 0), a[1] + (c[1] - a[1]) * (n > 1 ? i / (n - 1) : 0)]);
export const TREES = [...run('plane', [333.3, 143], [334.4, 156], 4), ['lime', 338.7, 145.3], ['lime', 338.7, 148.1], ['lime', 344, 146.7], ['willow', 329.2, 171], ['lime', 303, 170.6], ['lime', 303, 179], ['oak', 340.1, 185.2], ['apple', 352.2, 138.2], ['apple', 350.4, 137.4]];
export const SPOTS = [
  ['ob-stalls-n', 'market-row', 311.9, 148, 90, 2.6], ['ob-stalls-m', 'market-row', 312.8, 156, 90, 3.2], ['ob-stalls-s', 'market-row', 315.2, 173, 90, 2.6], ['ob-night-market', 'market-row', 304.4, 174.8, 90, 2.4], ['ob-cafe-ferryman', 'cafe', 316, 158.4, 90, 1.6], ['ob-busker-cross', 'busker', 316.6, 166.8, 270, 1.2],
  ['ob-lock-tables', 'tables', 321.2, 171, 0, 1.8], ['ob-lock-look', 'lookout', 322.4, 173.2, 270, 1], ['ob-weir-look', 'lookout', 337, 170, 90, 1], ['ob-ink-queue', 'queue', 302.8, 150.6, 0, 1.4], ['ob-church', 'gathering', 312, 143.6, 270, 1.6], ['ob-cabs', 'queue', 302.4, 176, 270, 1.4],
  ['ob-band', 'stage', 341.2, 146.7, 270, 1.4], ['ob-tun-yard', 'yard', 339, 183.6, 0, 1.6], ['ob-tun-crane', 'crane', 338.3, 183.6, 90, 1], ['ob-swan-moor', 'moor', 332.8, 150, 90, 1.6], ['ob-lock-moor', 'moor', 326.7, 184.2, 270, 1.2],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 313.25, 161.02, 0, 0.8], ['bikes', 'bikes', 303.61, 167.1, 0, 1]];
export const JOINS = [{ id: 'north', at: [312, 136], h: 4.5 }, { id: 'west', at: [288, 165], h: 4 }, { id: 'south', at: [318, 187], h: 2.8 }, { id: 'east', at: [354, 160], h: 3.6 }];
