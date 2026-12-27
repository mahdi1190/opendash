// THE FARM COUNTRY between Eastgate, Orrinbridge and Sandlings. One idea: it is a flag nobody has claimed. The big fields lie in broad stripes that all run
// from south-west to north-east, square to the eye of anybody on the mountain; the poplars run straight north and south, and four windmills argue about the wind.
// Units: x east, z south. The rows of the fields are cut out of simple polygons by `stripes`.
const r2 = v => Math.round(v * 100) / 100;
const cut = (poly, nx, nz, v, keep) => { const out = [], side = p => (p[0] * nx + p[1] * nz - v) * keep; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = side(p), b = side(q); if (a >= 0) out.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) out.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]); }); return out; };
/** A field cut into strips that run along `dir` (radians): list of [width, kind, tone], first strip to the north; .35 of bare earth between. */
const stripes = (poly, dir, list, gap = .35) => { const nx = -Math.sin(dir), nz = Math.cos(dir), V = poly.map(p => p[0] * nx + p[1] * nz), lo = Math.min(...V), sum = list.reduce((a, l) => a + l[0], 0), k = (Math.max(...V) - lo) / sum; let v = lo; return list.flatMap(([w, kind, tone, o]) => { const q = cut(cut(poly, nx, nz, v + gap / 2, 1), nx, nz, v + w * k - gap / 2, -1); v += w * k; return q.length > 2 ? [{ kind, poly: q.map(p => p.map(r2)), dir, ...(tone ? { tones: [].concat(tone) } : {}), ...o }] : []; }); };
const row = (kind, a, b, n, s = 1) => Array.from({ length: n }, (_, i) => [kind, r2(a[0] + (b[0] - a[0]) * i / (n - 1)), r2(a[1] + (b[1] - a[1]) * i / (n - 1)), r2(s * (.92 + .22 * Math.abs(Math.sin(i * 2.7 + a[0]))))]);
const ROAD = -.8, CLIFF = -.62;   // the two directions of the fields: along Orrin Road, and along the foot of the orchard cliff

export const PATHS = [
  { id: 'upper-hand-lane', tier: 'trail', w: 1.6, line: [[270.4, 178.3], [270.4, 175.4]] },
  { id: 'hop-lane', tier: 'trail', w: 1.7, line: [[315.4, 195.6], [320, 196.6], [323, 199.4], [322.8, 203], [321.2, 206.4]] },
  { id: 'station-mill-lane', tier: 'trail', w: 1.7, line: [[263, 237.6], [263, 241.4]] },
  { id: 'wrong-way-in', tier: 'trail', w: 1.3, line: [[350, 209.6], [349.4, 211], [349.25, 212.8]] },
  { id: 'wrong-way-out', tier: 'trail', w: 1.3, line: [[349.25, 222], [350.4, 223.9], [353.4, 223.4]] }];

export const PLACES = [
  { id: 'maze-floor', name: 'The Wrong Way Round', poly: [[341.2, 212.4], [352.7, 212.4], [352.7, 222.4], [341.2, 222.4]], floor: 'lawn', border: 0 },
  { id: 'upper-hand-yard', name: 'The Upper Hand’s yard', poly: [[267.4, 174.2], [273.4, 174.2], [273.4, 176], [267.4, 176.2]], floor: 'gravel', border: 0 },
  { id: 'second-wind-yard', name: 'Second Wind’s yard', poly: [[298.6, 206.3], [304.6, 206.3], [303.8, 208.9], [298.6, 208.9]], floor: 'gravel', border: 0 },
  { id: 'third-opinion-yard', name: 'Third Opinion’s yard', poly: [[323, 196.4], [325, 196.4], [325, 201.6], [323, 201.6]], floor: 'gravel', border: 0 },
  { id: 'platform-mill-yard', name: 'The Late Mill’s yard', poly: [[260.8, 236.7], [265.6, 236.7], [265.6, 238.8], [260.8, 238.8]], floor: 'gravel', border: 0 },
  { id: 'pickers-green', name: 'Pickers’ Green', poly: [[292, 210.8], [299, 210.8], [299, 212.4], [292, 212.4]], floor: 'lawn', border: 0 },
  { id: 'retirement', name: 'Early Retirement', poly: [[353, 219.6], [356.8, 219.6], [357.2, 225], [353, 225]], floor: 'lawn', border: 0 }];

export const MARKS = [
  ['windmill', 'mill-upper-hand', 270.4, 171.6, 0, 'The Upper Hand', [5, 5]],
  ['windmill', 'mill-second-wind', 301.6, 203.7, 0, 'Second Wind', [5, 5]],
  ['windmill', 'mill-third-opinion', 327.6, 199, 90, 'Third Opinion', [5, 5]],
  ['windmill', 'mill-late', 263.1, 234.1, 0, 'The Late Mill', [5, 5]]];

/* ---------- the maze: grown on hedges, so it only looks as if one could cheat. Grid of 5 x 4, walls as lines from knot to knot ---------- */
const MX = 341.2, MZ = 212.9, M = 2.3, knot = ([i, j]) => [r2(MX + i * M), r2(MZ + j * M)];
const wall = L => { const P = L.map(knot), w = .48, n = P.length, d = P.slice(1).map((p, i) => { const l = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); return [(p[0] - P[i][0]) / l, (p[1] - P[i][1]) / l]; });
  const off = s => P.map((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(n - 2, i)], turn = i && i < n - 1 && a !== b, e = i ? i === n - 1 ? 1 : 0 : -1; const x = -a[1] * s * w + (turn ? -b[1] * s * w : 0) + a[0] * e * w, z = a[0] * s * w + (turn ? b[0] * s * w : 0) + a[1] * e * w; return [r2(p[0] + x), r2(p[1] + z)]; });
  return [{ kind: 'sunflowers', poly: [...off(1), ...off(-1).reverse()], gap: .45 }, { kind: 'hedge', line: P }]; };
const MAZE = [[[4, 0], [5, 0], [5, 4], [4, 4]], [[3, 4], [0, 4], [0, 0], [3, 0], [3, 1], [1, 1], [1, 2]], [[5, 1], [4, 1], [4, 2], [2, 2], [2, 3]], [[0, 3], [1, 3]], [[3, 4], [3, 3], [4, 3]]].flatMap(wall);

export const PLANTS = [
  // the Long Field: from white to plum, a sunset one can walk through
  ...stripes([[300.8, 190.6], [315.4, 190.6], [313, 196.2], [306.4, 202.8], [304.9, 200.8], [300.8, 200.8]], ROAD, [[2.6, 'tulips', '#f6efe2'], [2.6, 'tulips', '#f2c53a'], [2.6, 'tulips', '#ee8a3c'], [2.8, 'tulips', '#d8323e'], [2.6, 'tulips', '#6e2a5a']]),
  // inside the railway's bend: the first colour from the train
  ...stripes([[268.2, 194.6], [272.6, 192.3], [276.2, 192.3], [276.4, 200.8], [268.2, 200.8]], ROAD, [[3, 'tulips', '#e86a94'], [2, 'tulips', '#f8dfe6'], [3, 'tulips', '#c43a6e'], [2, 'tulips', '#f8dfe6']]),
  // under the orchard cliff: bread and linen
  ...stripes([[274.6, 176], [274.6, 167.8], [280.8, 162.8], [286.6, 159.2], [286.8, 162.4], [282.4, 165.8], [279.4, 169.8], [277.2, 176]], CLIFF, [[2, 'flax'], [2.8, 'wheat'], [2, 'flax'], [2.8, 'barley']]),
  // the Upper Hand's lavender, and the long bed beside the foot path
  { kind: 'lavender', poly: [[261.8, 177.2], [263.6, 173.8], [266.6, 171.6], [266.6, 176.6]], dir: CLIFF }, { kind: 'lavender', poly: [[269.4, 182.4], [276, 181.4], [276, 185], [269.4, 186]] },
  // Tallow End's allotments: four thin strips between its last hedge and the lavender, which its people did not ask for
  ...stripes([[264.9, 182.6], [268.6, 182.2], [268.6, 187.2], [264.9, 187.4]], Math.PI / 2, [[1, 'cabbages'], [.7, 'barley'], [1, 'cabbages', '#7a5a86'], [.8, 'flax']], .3),
  // the Greengrocer's Strips, under the walls of Orrinbridge
  ...stripes([[282.4, 172.6], [287.4, 172.6], [287.4, 185.8], [282, 185.8]], 0, [[2.4, 'cabbages'], [2, 'flax'], [2.4, 'cabbages', '#7a5a86'], [2, 'barley'], [2.4, 'cabbages']]),
  // pick your own
  ...stripes([[292.4, 212.6], [299, 212.6], [299, 214.9], [292.4, 214.9]], Math.PI / 2, [[1, 'tulips', '#d8323e'], [1, 'tulips', '#f2c53a'], [1, 'tulips', '#f6efe2'], [1, 'tulips', '#6e2a5a']], .5),
  // blue down to the marsh; cabbages with a railway station
  ...stripes([[317.4, 198], [320.4, 198.8], [321.4, 200.6], [321, 203.6], [319.6, 205], [312.6, 203.6]], ROAD, [[2, 'flax'], [1.4, 'wheat'], [2, 'flax']]), { kind: 'cabbages', poly: [[266.8, 233], [269, 233], [269, 239], [266.8, 239]] },
  ...MAZE,
  { kind: 'meadow', poly: [[348.4, 191], [350.6, 191], [351.6, 199], [350.6, 205.6], [349, 205], [347, 199.6]] },
  // hedges: round the hay barn, along the Strips and the railway
  { kind: 'hedge', line: [[299.9, 190.4], [299.9, 200.6]] }, { kind: 'hedge', line: [[282.9, 171.6], [281.6, 176], [281.4, 186.8], [287.4, 187]] }, { kind: 'hedge', line: [[268.2, 201.5], [276.6, 201.5]] }, { kind: 'hedge', line: [[292, 215.2], [299.2, 215.2]] }, { kind: 'hedge', line: [[264.5, 181.8], [264.5, 187.6]] }];

export const TREES = [
  // the poplars: one straight stroke from the cliff to the crossroads, one across it under the walls of Orrinbridge
  ...row('tree-poplar', [276.4, 180.2], [276.9, 186.8], 4), ...row('tree-poplar', [277.3, 192.2], [277.7, 199], 4),
  ...row('tree-poplar', [294.4, 189], [315.2, 189], 9), ...row('tree-poplar', [228.9, 189.4], [229, 214.6], 11),
  // an oak for the hay barn, thorns in the hedges, willows for the river mill
  ['tree-oak', 296.4, 204.6, .95], ['tree-thorn', 299.9, 190, .8], ['tree-willow', 329, 193.6, 1.1], ['tree-willow', 327.4, 204.4, .8], ['tree-alder', 326.6, 189.2, .9],
  ...row('tree-cherry', [348.7, 192.6], [349.6, 203.6], 5, .8), ['tree-apple', 260.9, 239.7, .7], ['tree-oak', 356.6, 172.4, .7], ['tree-thorn', 356.2, 166.4, .9]];

export const THINGS = [
  // the hop garden, dressed like a very thin orchard
  ...[189.4, 191.2, 193].flatMap((z, j) => [321.6, 324, 326.4].slice(0, j ? 3 : 2).map(x => ['hop-poles', r2(x - .6), z, 0])),
  ['iron-bench', 267.6, 175.2, 0], ['yard-sacks', 273.7, 172.6, 90], ['millstone', 298.2, 205.6, 90], ['yard-sacks', 304.9, 205.4, 90], ['hand-cart', 299.6, 208, 80], ['yard-barrels', 325.6, 195.6, 0], ['stone-bench', 326.4, 202.6, 0, null, 'The Second Opinion'],  ['wheelbarrow', 266.1, 238.4, 0],
  // the pickers' stall
  ['stall-flowers', 295.6, 211.8, 180, 'pickers-stall', 'Pick Your Own, Pay Your Own'], ['crates-flowers', 297.6, 211.8, 180], ['baskets', 293.4, 211.8, 180], ['menu-board', 291.8, 211.2, 180],
  // rewards of the maze: a gong at the wrong end, a bench at the other wrong end
  ['gong', 347, 214.1, 180, 'maze-gong', 'The Gong of Defeat'], ['iron-bench', 351.8, 216.4, 90, 'maze-bench', 'Sit Down and Think'],
  // the scarecrow took early retirement: his back to the field, his face to the sea
  ['scarecrow', 356.2, 221.4, 270, 'retired-scarecrow', 'The Scarecrow, Retired'], ['deckchair', 356.2, 223, 270], ['deckchair', 354.6, 220.4, 270],
  ['long-bench', 269.4, 180.4, 180, null, 'The Colour Bench']];

export const SPOTS = [
  ['pickers', 'market-row', 295.6, 210.8, 0, 1.4], ['maze-mouth', 'gathering', 349.8, 210.4, 0, 1.2], ['upper-hand-view', 'lookout', 268.4, 175.4, 0, 1], ['second-wind-sacks', 'yard', 301.6, 207.4, 0, 1.4], ['hop-pickers', 'yard', 321, 195.4, 0, 1.2], ['late-mill-wait', 'tables', 263, 238.4, 0, 1], ['retired-view', 'lookout', 355.4, 222.4, 270, 1.2]];
