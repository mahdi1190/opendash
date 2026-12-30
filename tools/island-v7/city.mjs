// THE CITY OF FLEETWATER, planned by hand. Everything here is in UNITS: x runs east, z runs south (z = cells * 0.8), heights above the sea.
// A block is one or more rows; a row is a four-cornered strip [front-left, front-right, back-right, back-left] (as seen from the street, facing the houses)
// cut into lots from left to right. Neighbours share their side walls exactly. tools/make-island-v7.mjs turns it into assets/garden/city-v7.json.
export const ZS = .8, id = 'fleetwater', name = 'Fleetwater', at = [126, 129];
/** Old towns are never square: the whole plan below is drawn straight and then bent by this gentle swell, so every street curves a little and every corner still meets. */
export const OFF = [40, 89.6];   // where the plan's own 0, 0 lies on the map (units)
export const bend = (x, z) => [OFF[0] + x + 1.7 * Math.sin(z / 14.5 + .9) + .4 * Math.sin(z / 6.7 + x / 30), OFF[1] + z + 1.5 * Math.sin(x / 16.5 + .4) + .4 * Math.sin(x / 7.1 + z / 33)];
export const unbend = (x, z) => { let u = x - OFF[0], v = z - OFF[1]; for (let i = 0; i < 12; i++) { const [a, b] = bend(u, v); u += x - a; v += z - b; } return [u, v]; };
/** How far the plan is turned at a place, in degrees (the way a landmark's turn is counted). */
export const swing = (x, z) => { const a = bend(x - 2, z), b = bend(x + 2, z), c = bend(x, z - 2), d = bend(x, z + 2); return (Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(d[0] - c[0], d[1] - c[1])) / 2 * 180 / Math.PI; };
/** A line or an outline, bent, with enough points to curve. */
export const bent = (p, closed = false, step = 3) => { const o = []; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / step)); for (let k = 0; k < n; k++) o.push(bend(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)); } if (!closed) o.push(bend(...p[p.length - 1])); return o; };
/** The old wall, north-west corner first, clockwise; it is open to the harbour. */
export const WALL = { w: 1.6, h: 5.5, line: [[82, 169], [82, 96], [178, 96], [178, 162.6]], gates: [
  { id: 'lake-gate', at: [130.5, 96], w: 4.6, dir: 'n' }, { id: 'west-gate', at: [82, 122.8], w: 4.6, dir: 'w' }, { id: 'east-gate', at: [178, 134], w: 4.6, dir: 'e' }, { id: 'postern', at: [82, 156], w: 2.6, dir: 'w' }],
  water: { id: 'water-gate', at: [153, 96], w: 6 }, towers: [[82, 96], [178, 96], [82, 109], [106, 96], [166, 96], [178, 115], [178, 152], [82, 140], [82, 169], [178, 162.6]], stairs: [[108.9, 98.6, 'e'], [176.2, 141, 's'], [84, 145.6, 's']] };
export const CITY = [[82, 96], [178, 96], [178, 170], [82, 170]];
export const SQUARE = [[112, 119], [140, 119], [140, 139], [112, 139]];
/** Water with straight stone sides: [id, polygon, level, bed depth]. */
export const CHANNELS = [
  { id: 'river-upper', of: 'river', level: 1.4, deep: 1.1, poly: [[150, 94.6], [156, 94.6], [156, 143.05], [150, 142.77]] },
  { id: 'river-lower', of: 'river', level: -.12, deep: 1.4, poly: [[150, 142.77], [156, 143.05], [156, 172], [150, 172]] },
  { id: 'canal', of: 'canal', level: -.12, deep: 1.2, poly: [[150.2, 145.5], [150.2, 150], [105.3, 150], [104.26, 150.14], [103.3, 150.54], [102.47, 151.17], [101.84, 152], [101.44, 152.96], [101.3, 154], [101.3, 172], [96.8, 172], [96.8, 154], [97.09, 151.8], [97.94, 149.75], [99.29, 147.99], [101.05, 146.64], [103.1, 145.79], [105.3, 145.5]] }];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * cl(t, 0, 1);
export const HILL = 7.4;
/** High Street's middle line: x at a given z. */
export const highX = z => z < 105 ? mix(130.5, 131.5, (z - 96) / 9) : mix(131.5, 137.1, (z - 105) / 14);
const highH = z => mix(6.2, 3.8, (z - 96) / 23);
/** The height of the paving anywhere inside the wall. */
export const height = (x, z) => cityH(x, z);
/** The stone edges of river and canal by their distance from the harbour: the canal lies across the slope, so both its banks stand on one level step, and the land falls before it and after it. */
const STEP = 3.1, edgeH = z => z < 143.4 ? mix(3.8, STEP, (z - 139) / 4.4) : z < 152.3 ? STEP : mix(STEP, 1.3, (z - 152.3) / 11);
export function cityH(x, z) {
  { const u = cl((89 - x) / 2.5, 0, 1) * cl((4.4 - Math.abs(z - 156)) / 1.8, 0, 1); if (u) { const h = inner(x, z); return h + (2.5 - h) * u; } }   // the postern's sill lies level
  return inner(x, z);
}
function inner(x, z) {
  const bank = z < 112 ? 4.5 : z < 131 ? mix(4.5, 3.8, (z - 112) / 19) : edgeH(z);   // the river walk: both banks alike
  if (x >= 156) return mix(bank, z < 140 ? 3.2 : mix(3.2, 1.3, (z - 140) / 23), (x - 160) / 15);              // Overwater falls gently from its bank to the east gate
  if (x >= 146.1) return bank;
  if (z >= 163) return 1.3;                                                                               // the quay
  const west = x < 112 ? mix(4.4, 3.8, (x - 84) / 28) : 3.8;
  if (x < 103 && z > 141.4) return mix(edgeH(Math.max(z, 143.4)), west, cl((99.8 - x) / 5, 0, 1) * cl((150.5 - z) / 6, 0, 1));      // North Bank comes down to the canal's corner, the makers' yards run down to the slips
  if (z >= 145.3 || z > 141.4 && x < 112.4) return edgeH(Math.max(z, 143.4));                                               // both banks of the canal, and the lower town
  if (z >= 139 && x >= 112.4 && x <= 121) return edgeH(z);                           // South Street coming down to its bridge
  if (z >= 119.2) return west;                                     // the square, West Street, the makers
  const hx = highX(z), hh = highH(z);
  if (x > hx + 3.2) return z < 107.7 ? 4.9 : z > 113.6 ? mix(hh, 3.8, .5) : mix(hh, 4.5, (x - hx - 3.2) / 10);   // Theatre Place
  if (x > hx - 3.4) return hh;                                                                             // High Street
  if (x > 113.2 && z > 108.5) return 3.8;                                                                  // the guildhall stands level with the square
  if (z < 108.6) return mix(HILL, highH(105), (x - 113) / (hx - 3.4 - 113));                               // Canons' Row climbs the hill
  if (z > 113 && x > 108.6) return mix(HILL, 3.9, (z - 113) / 6.2);                                        // under the Cathedral Steps
  return HILL;
}
/* ---------- streets: middle lines; w between house fronts; pave = flag pavement each side ---------- */
export const STREETS = [
  { id: 'high-street', name: 'High Street', kind: 'main', w: 6, pave: 1.05, line: [[130.5, 95], [130.5, 96], [131.5, 105], [135.1, 113.4], [137.1, 119]] },
  { id: 'west-street', name: 'West Street', kind: 'main', w: 6.5, pave: 1.1, line: [[112, 122.8], [98, 122.9], [82, 122.8], [81, 122.8]] },
  { id: 'east-street', name: 'East Street', kind: 'main', w: 6.8, pave: 1.15, line: [[140, 134.4], [148, 134], [158, 134], [178, 134], [179, 134]] },
  { id: 'south-street', name: 'Harbour Street', kind: 'main', w: 7, pave: 1.15, line: [[116.6, 139], [116.7, 147.7], [117.2, 156], [117.5, 163.4]] },
  { id: 'canons-row', name: 'Canons’ Row', kind: 'street', w: 4.6, pave: .8, line: [[131.4, 105.2], [122, 105.3], [110, 105.3], [84, 105.3]] },
  { id: 'theatre-place', name: 'Theatre Place', kind: 'street', w: 5.6, pave: .9, line: [[134.4, 110.6], [141, 110.6], [146, 110.6]] },
  { id: 'river-walk', name: 'River Walk', kind: 'street', w: 3.8, pave: 0, line: [[148.1, 98], [148.1, 134], [148.1, 163.4]] },
  { id: 'overwater-walk', name: 'Overwater', kind: 'street', w: 3.8, pave: 0, line: [[157.9, 98], [157.9, 134], [157.9, 163.4]] },
  { id: 'coopers-lane', name: 'Cooper’s Lane', kind: 'lane', w: 4.4, pave: 0, line: [[96.7, 122.9], [96.7, 134], [96.7, 143.5]] },
  { id: 'north-bank', name: 'North Bank', kind: 'lane', w: 3.8, pave: 0, line: [[84.6, 143.5], [96.7, 143.5], [104.6, 143.5], [113.2, 143.5]] },
  { id: 'south-bank', name: 'South Bank', kind: 'lane', w: 3.8, pave: 0, line: [[105.5, 152], [117, 152], [135, 152], [148.1, 152]] },
  { id: 'net-lane', name: 'Net Lane', kind: 'lane', w: 3.8, pave: 0, line: [[135, 152.1], [135, 163.4]] },
  { id: 'the-quay-road', name: 'The Quay', kind: 'quay', w: 6.6, pave: 0, line: [[104.4, 166.6], [120, 166.6], [148.1, 166.6]] }, { id: 'east-quay', name: 'East Quay', kind: 'quay', w: 6.4, pave: 0, line: [[157.9, 166.6], [176, 166.6]] },
  { id: 'lantern-row', name: 'Lantern Row', kind: 'lane', w: 4, pave: 0, line: [[158, 114], [175.4, 114]] }, { id: 'rope-row', name: 'Rope Row', kind: 'lane', w: 4, pave: 0, line: [[158, 152], [175.4, 152]] },
  { id: 'wall-lane', name: 'Wall Lane', kind: 'lane', w: 2, pave: 0, line: [[175.4, 98.4], [175.4, 134], [175.4, 163.4]] }, { id: 'smiths-way', name: 'Smiths’ Way', kind: 'lane', w: 2.9, pave: 0, line: [[102.62, 144], [100.28, 145.3], [98.19, 146.89], [96.6, 148.98], [95.59, 151.4], [95.25, 154], [95.25, 163.4]] }, /* (both strips along the canal's west arm are equally wide: it lies in the middle between the makers' yard and the houses) */ { id: 'canal-walk', name: 'Canal Walk', kind: 'lane', w: 2.9, pave: 0, line: [[105.3, 152], [104.74, 151.92], [104.08, 151.88], [103.57, 152.27], [103.18, 152.77], [102.93, 153.37], [102.85, 154], [102.85, 163.4]] }, { id: 'postern-lane', name: 'Postern Lane', kind: 'lane', w: 3.2, pave: 0, line: [[95.25, 156], [88, 156], [82, 156], [81, 156]] }];
/* ---------- squares and greens: polygons with their own floor ---------- */
export const PLACES = [
  { id: 'the-green', name: 'Market Square', poly: SQUARE, floor: 'setts', border: 1.3 },
  { id: 'cathedral-close', name: 'The Close', poly: [[84, 107.6], [112.8, 107.6], [112.8, 113], [108.6, 113], [108.6, 119.2], [84, 119.2]], floor: 'lawn', border: 0 },
  { id: 'close-steps-head', name: 'The Close', poly: [[108.4, 107.4], [112.8, 107.4], [112.8, 113], [108.4, 113]], floor: 'flags', border: .3 },
  { id: 'theatre-place-floor', name: 'Theatre Place', poly: [[136, 107.8], [146.1, 107.8], [146.1, 113.5], [138, 113.5]], floor: 'flags', border: .4 },
  { id: 'the-quay', name: 'The Quay', poly: [[101.5, 163.3], [149.9, 163.3], [149.9, 178], [139, 178], [139, 170], [117, 170], [117, 179.4], [101.5, 179.4]], floor: 'setts', border: .8 }, { id: 'east-quay-floor', name: 'East Quay', poly: [[156.1, 163.3], [176.4, 163.3], [176.4, 170], [156.1, 170]], floor: 'setts', border: .8 },
  { id: 'shipyard', name: 'The Shipyard', poly: [[83.7, 158], [96.6, 158], [96.6, 170], [83.7, 170]], floor: 'cobble', border: 0 }, { id: 'baths-garden', name: 'Baths Garden', poly: [[84, 126.2], [94.4, 126.2], [94.4, 128.4], [84, 128.4]], floor: 'flags', border: 0 }];
/* ---------- the houses: [width share, style, floors, use, name, options] ---------- */
const H = 'home', F = 'flats';
export const ROWS = [
  // Canons' Row, under the north wall: quiet tall houses of the cathedral people
  { id: 'cr', q: [[84.2, 103], [107.8, 103], [107.8, 97.7], [84.2, 97.7]], open: 'r', list: [[5, 'stone-grand', 3, H, 'The Deanery', { garden: 1 }], [4.2, 'timber', 3, H, 'Kettle House', { id: 'ld-cottage-2' }], [4.6, 'brick-tall', 3, 'school', 'The Choir School', { id: 'schoolhouse' }], [4, 'narrow', 4, 'gallery', 'Dry Dock'], [5, 'plaster-arcade', 3, 'library', 'The Cathedral Library']] },
  { id: 'cn', q: [[110, 103], [128, 103], [127.2, 97.7], [110, 97.7]], open: 'lr', list: [[4.4, 'timber', 3, 'antiques', 'Formerly Of'], [4, 'narrow', 4, 'sweetshop', 'Humbug'], [4.6, 'step-gable', 3, 'clockmaker', 'Tock & Daughter'], [5, 'corner-turret', 3, 'garden-shop', 'The Garden Shop', { id: 'garden-shop', side: 1 }]] },
  // the square, east side: cafés with the river behind them
  { id: 'se', q: [[140.2, 118.9], [140.2, 130.5], [146, 130.5], [146, 118.9]], flip: 1, open: 'r', back: 'front', list: [[4, 'bell-gable', 4, 'cafe', 'The Quiet Spoon', { terrace: 1 }], [3.6, 'narrow', 5, 'tea', 'Lapsang & Sons'], [4.2, 'step-gable', 4, 'post', 'The Post Office', { id: 'post-office' }]] },
  { id: 'sn', q: [[138.2, 113.7], [140.2, 118.9], [146, 118.9], [146, 113.7]], flip: 1, open: 'l', back: 'front', list: [[5, 'corner-turret', 4, 'hotel', 'Hotel Meridian']] },
  // the square, south side: tall gables, their backs straight out of the canal
  { id: 'ss', q: [[140, 139], [121.2, 139], [121.2, 145.5], [140, 145.5]], open: 'r', back: 'canal', list: [[4, 'step-gable', 4, 'apothecary', 'Mortar & Vine'], [3.6, 'bell-gable', 5, 'bookshop', 'The Unfinished Shelf'], [4.4, 'step-gable', 4, 'bakery', 'Marigold’s Bakery', { id: 'bakery' }], [3, 'narrow', 5, 'hatter', 'Bracken, Hatter'], [4, 'corner-turret', 4, 'land-office', 'The Land Office', { id: 'land-office' }]] },
  { id: 'sx', q: [[146, 137.6], [140, 139], [140, 145.5], [146, 145.5]], open: 'l', back: 'canal', list: [[6, 'plaster-arcade', 4, 'wine', 'The Vintner’s House', { id: 'vintner' }]] },
  // the square, west side: an arcade you can walk under in the rain
  { id: 'sw', q: [[111.8, 141.4], [111.8, 126.2], [106.8, 126.2], [106.8, 141.4]], open: 'lr', back: 'yard', list: [[4, 'plaster-arcade', 3, 'cheesemonger', 'Rind', { arcade: 1 }], [3.6, 'plaster-arcade', 4, 'toyshop', 'Small Matters', { arcade: 1 }], [3.8, 'plaster-arcade', 4, 'tailor', 'Hem & Haw', { arcade: 1 }], [4, 'corner-turret', 4, 'inn', 'The Slug and Lantern', { id: 'inn', arcade: 1 }]] },
  { id: 'wn', q: [[106.8, 126.2], [99, 126.2], [99, 130.9], [106.8, 130.9]].map(p => p), open: 'r', back: 'yard', list: [[4, 'timber', 3, 'barber', 'Close Shave'], [4, 'timber', 3, 'pawn', 'Second Thoughts']] },
  { id: 'ws', q: [[99, 141.4], [106.8, 141.4], [106.8, 136.8], [99, 136.8]], open: 'l', back: 'yard', list: [[3.8, 'timber', 3, 'music', 'Loose Strings'], [4, 'brick-tall', 3, 'printer', 'The Fleet Echo']] },
  { id: 'ww', q: [[99, 130.9], [99, 136.8], [103.4, 136.8], [103.4, 130.9]], open: '', back: 'yard', list: [[5.9, 'timber', 3, 'cooper', 'Stave & Hoop', { passage: 1 }]] },
  // the makers by the shipyard
  { id: 'mk', q: [[93.7, 146.6], [84, 146.6], [84, 152.2], [93.7, 152.2]].map(p => p), open: 'l', list: [[4.8, 'warehouse', 2, 'smithy', 'The Smithy', { forge: 1 }], [4.8, 'brick-tall', 2, 'pottery', 'The Kiln House']] },
  // the lower town, between the canal and the quay: the Red Lamps, numbered doors along South Bank, the Watch two doors from the cabaret
  { id: 'l1n', q: [[113.4, 154.1], [104.4, 154.1], [104.4, 158.7], [113.6, 158.7]], open: 'lr', list: [[4.6, 'step-gable', 3, 'tavern', 'The Lucky Drowner'], [4.4, 'bell-gable', 3, 'red-house', 'No. 3']] },
  { id: 'l1s', q: [[104.4, 163.2], [113.9, 163.2], [113.6, 158.7], [104.4, 158.7]], open: 'lr', list: [[4.4, 'warehouse', 3, 'chandler', 'The Tackle Shop', { id: 'tackle-shop' }], [5, 'corner-turret', 3, 'fishmonger', 'Scales']] },
  { id: 'l2n', q: [[133, 154.1], [121, 154.1], [121.1, 158.7], [133, 158.7]], open: 'lr', list: [[3.8, 'bell-gable', 4, 'red-house', 'No. 9'], [3.6, 'narrow', 4, 'red-house', 'No. 7'], [4.6, 'step-gable', 3, 'red-house', 'No. 5']] },
  { id: 'l2s', q: [[121.2, 163.2], [133, 163.2], [133, 158.7], [121.1, 158.7]], open: 'lr', list: [[5.2, 'plaster-arcade', 3, 'cabaret', 'The Blue Heron'], [3.4, 'narrow', 4, 'pawn', 'Uncle Regret'], [3.2, 'bell-gable', 3, 'watch-house', 'The Watch House', { id: 'watch-house' }]] },
  { id: 'l3n', q: [[146, 154.1], [137, 154.1], [137, 158.7], [146, 158.7]], open: 'lr', list: [[4.6, 'step-gable', 4, 'red-house', 'No. 11'], [4.4, 'timber', 3, 'night-cafe', 'The Small Hours']] },
  { id: 'l3s', q: [[137, 163.2], [146, 163.2], [146, 158.7], [137, 158.7]], open: 'lr', list: [[5, 'warehouse', 3, 'net-loft', 'The Net Loft', { id: 'net-loft' }], [4, 'warehouse', 4, 'mission', 'Soup, Beds, No Sermon']] },
  // Overwater: the flats, round two courts
  { id: 'o1w', q: [[160, 98], [160, 112], [165, 112], [165, 98]], open: 'lr', back: 'yard', list: [[4.6, 'brick-tall', 5, F, 0, { homes: 4 }], [4.8, 'brick-tall', 5, F, 0, { homes: 4, passage: 1 }], [4.6, 'corner-turret', 5, 'grocer', 'Odds & Greens', { homes: 3 }]] },
  { id: 'o1s', q: [[165, 112], [174.4, 112], [174.4, 107.2], [165, 107.2]], open: 'r', back: 'yard', list: [[4.8, 'brick-tall', 4, F, 0, { homes: 3 }], [4.6, 'brick-tall', 5, F, 0, { homes: 4 }]] },
  { id: 'o1n', q: [[165, 102.6], [174.4, 102.6], [174.4, 98], [165, 98]], open: 'r', list: [[4.7, 'narrow', 4, H, 'Lantern House', { id: 'ld-cottage-1' }], [4.7, 'brick-tall', 4, F, 0, { homes: 3 }]] },
  { id: 'o2w', q: [[160, 116], [160, 130.5], [165, 130.5], [165, 116]], open: 'lr', back: 'yard', list: [[4.6, 'stone-grand', 5, F, 0, { homes: 4 }], [5, 'brick-tall', 5, F, 0, { homes: 4, passage: 1 }], [4.8, 'corner-turret', 5, 'bank', 'The Fleet Bank', { homes: 2 }]] },
  { id: 'o2n', q: [[174.4, 116], [165, 116], [165, 120.8], [174.4, 120.8]], open: 'l', back: 'yard', list: [[4.8, 'brick-tall', 4, F, 0, { homes: 3 }], [4.6, 'brick-tall', 4, F, 0, { homes: 3 }]] },
  { id: 'o2s', q: [[165, 130.5], [174.4, 130.5], [174.4, 125.7], [165, 125.7]], open: 'r', back: 'yard', list: [[4.6, 'shop-row', 4, 'florist', 'Late Bloomers', { homes: 2 }], [4.8, 'shop-row', 4, 'butcher', 'Cleaver & Kin', { homes: 2 }]] },
  { id: 'o3n', q: [[174.4, 137.6], [160, 137.6], [160, 142.8], [174.4, 142.8]], open: 'lr', list: [[4.8, 'shop-row', 4, 'hospital', 'The Cottage Hospital'], [4.6, 'brick-tall', 4, F, 0, { homes: 3 }], [5, 'corner-turret', 5, 'cinema', 'The Lantern Picture House']] },
  { id: 'o3s', q: [[160, 150], [174.4, 150], [174.4, 145], [160, 145]], open: 'lr', list: [[4.8, 'timber', 3, H, 'Quay House', { id: 'ld-cottage-4' }], [4.8, 'step-gable', 3, H], [4.8, 'timber', 3, F, 'Crooked House', { id: 'ld-cottage-3', homes: 2 }]] },
  { id: 'o4', q: [[160, 163.2], [173.8, 163.2], [173.8, 154.2], [160, 154.2]], open: 'lr', back: 'front', list: [[8, 'warehouse', 3, 'bowling', 'The Ninth Pin'], [6.4, 'warehouse', 3, 'arcade', 'Penny Arcadia']] }];
/* ---------- landmarks and other single things: [kind, id, x, z, turn, name] turn 0 = front south, 90 = front west, 180 north, 270 east ---------- */
export const MARKS = [
  ['cathedral', 'cathedral', 97, 113.4, 270, 'Fleetwater Cathedral', [10, 22]], ['guildhall', 'guildhall', 119.9, 114.1, 0, 'The Guildhall', [15, 9]], ['clock-tower', 'clock-tower', 130.25, 116.5, 0, 'The Clock Tower', [4.5, 4.5]],
  ['theatre', 'theatre', 141, 102.9, 0, 'The Theatre', [10, 9.5]], ['baths', 'bath-house', 89.1, 134.9, 270, 'The Baths', [13, 11]], ['fountain', 'fountain-great', 126, 129, 0, 'The Fountain', [5.4, 5.4]],
  ['market-hall', 'market-hall', 109.6, 174, 0, 'The Fish Hall', [12, 8]], ['customs', 'customs-house', 144.4, 173.4, 0, 'The Customs House', [8, 7]]
  ];
/* ---------- edges of stone: [kind, line, closed] ; the terrace walls stand where the hill is cut ---------- */
export const EDGES = [
  ['terrace', [[84, 119.3], [96, 119.3], [108.6, 119.3], [108.6, 113.4]]], ['terrace', [[112.9, 119], [112.9, 108.5], [120, 108.5], [128, 108.5]]], ['terrace', [[135.6, 107.7], [135.2, 104], [134.6, 98.6], [134.5, 97]]],
  ['river', [[149.9, 97.4], [149.9, 120], [149.9, 145.3]]], ['river', [[149.9, 150.2], [149.9, 163], [149.9, 178]]], ['river', [[156.1, 170], [156.1, 143], [156.1, 97.4]]],
  ['canal', [[105.3, 150.1], [128, 150.1], [149.9, 150.1]]], ['canal', [[121.2, 145.4], [113, 145.4], [105.3, 145.4], [103.07, 145.69], [101, 146.55], [99.22, 147.92], [97.85, 149.7], [96.99, 151.77], [96.7, 154], [96.7, 170]]], ['canal', [[101.4, 179.4], [101.4, 154], [101.53, 152.99], [101.92, 152.05], [102.54, 151.24], [103.35, 150.62], [104.29, 150.23], [105.3, 150.1]]],
  ['quay', [[149.9, 178], [139, 178], [139, 170], [128, 170], [117, 170], [117, 179.4], [101.4, 179.4]]], ['quay', [[177.4, 168.2], [177.4, 170], [166, 170], [156.1, 170]]], ['quay', [[96.7, 170], [91, 170], [84.4, 170]]]];
export const STAIRS = [
  { id: 'cathedral-steps', from: [110.8, 119.2], to: [110.8, 113], w: 3.8 }, { id: 'theatre-steps', from: [138.6, 109.4], to: [134.8, 107.9], w: 2.6 },
  { id: 'water-steps-1', from: [123.6, 171.4], to: [123.6, 170], w: 2.2 }, { id: 'water-steps-2', from: [132.4, 171.4], to: [132.4, 170], w: 2.2 }];
/* ---------- street trees, by the pair along their street: [kind, x, z] ---------- */
const run = (kind, a, b, n) => Array.from({ length: n }, (_, i) => [kind, a[0] + (b[0] - a[0]) * (n > 1 ? i / (n - 1) : 0), a[1] + (b[1] - a[1]) * (n > 1 ? i / (n - 1) : 0)]);
/** Rows of street trees: [kind, units between two, [from, to], ...]. The step is even for the whole row; where it begins is fitted to the doors (build.mjs); two rows of one entry are a pair, tree opposite tree (the two banks of the river, the same distance from the middle of the water, 153). */
export const AVENUES = [['rowan', 20, [[148.9, 98.6], [148.9, 162]], [[157.1, 98.6], [157.1, 162]]], ['yew', 4.9, [[84.9, 108.6], [84.9, 118.4]]]];
export const TREES = [['lime', 124.07, 136.6, .8], ['lime', 135.53, 136.6, .8], ['oak', 169.7, 104.9], ['lime', 169.7, 123.2], ['apple', 105.1, 135]];
/* ---------- named spots for stalls, cafés, players, buskers: [id, kind, x, z, turn, radius] ---------- */
/* 'line': things side by side on one line, the same step between them, all with the same face: [..., half its length, 0, [kinds, null = a place left free], step] */
export const SPOTS = [
  // Market Square: everything lies on the fountain's two axes. The stalls stand in one row south of it (its ends are the town's own stall and bench), players west of it, the tables under the trees before the south houses
  ['stalls-s', 'market-row', 126, 134.2, 0, 5.4], ['green-south', 'line', 129.8, 136.6, 180, 8.8, 0, ['gas-lamp', null, 'games-table', 'gas-lamp', 'chess-table', null, 'gas-lamp'], 2.865], ['green-west', 'line', 114.5, 134, 270, 2.8, 0, ['gas-lamp', 'news-kiosk', 'gas-lamp'], 2.4], ['green-north', 'line', 121.1, 120.2, 0, 7.6, 0, ['gas-lamp', null, null, null, null, 'gas-lamp'], 3],
  ['cafe-square', 'line', 137.9, 123.3, 90, 2, 0, ['cafe-parasol', 'cafe-parasol'], 2.2], ['tea-square', 'line', 135.8, 123.3, 90, 2, 0, ['cafe-set', 'cafe-set'], 2.2],
  // the town's board has the rail of the undercroft's stair at its back and is read from the south; the bicycles stand at the end of the stalls' row
  ['town-board', 'board', 116.3, 130.75, 0, .8], ['town-bikes', 'bikes', 136.6, 134.9, 0, 1],
  ['busker', 'busker', 119.6, 131.6, 0, 1.4], ['stage-door', 'queue', 143.2, 109.4, 0, 2.4],
  // the courts: a tree in the middle with a seat round it, the pump and the trough side by side
  ['well-yard', 'line', 105.1, 132.6, 90, 1.4, 0, ['street-pump', 'horse-trough'], 1.5], ['court-1', 'line', 167, 104.9, 0, 1.4, 0, ['street-pump', 'horse-trough'], 1.5], ['court-2', 'line', 167, 123.2, 0, 1.4, 0, ['street-pump', 'horse-trough'], 1.5], ['baths-seats', 'line', 89.2, 127.4, 180, 4.6, 0, ['planter-tub', 'iron-bench', 'planter-tub', 'iron-bench', 'planter-tub'], 2],
  // the quay: the edge keeps its own even step (forEdge); behind it one line for work, and one row of seats that look down the water stairs
  ['fish-market', 'market-row', 109.6, 174, 0, 5], ['quay-inn', 'line', 112, 165.8, 0, 2.7, 0, ['tavern-table', 'tavern-table', 'tavern-table'], 1.9], ['quay-seats', 'line', 128, 166.2, 0, 4.4, 0, ['stone-bench-long', null, 'stone-bench-long'], 4.4], ['quay-work', 'line', 141.225, 167.4, 180, 5, 0, ['fish-crates', 'lobster-pots', null, null, null, 'crates-parcels'], 1.95], ['pier-root', 'gate', 128, 169.4, 0, 2.2],
  ['east-crane', 'line', 166.4, 167.4, 180, 5, 0, ['crates-parcels', 'quay-crane', 'capstan'], 2.2], ['east-seats', 'line', 172.6, 166.2, 0, 1, 0, ['stone-bench-long'], 2], ['slip', 'line', 92.9, 160.4, 0, 1.6, 0, ['capstan', 'old-anchor'], 2.8]];
