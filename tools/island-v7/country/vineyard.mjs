// THE VINEYARD OF SOURVIGNE: the chateau's own axis runs on, out of the front door, down the poplars, to a long table and the sea. Everything else is grapes, and what grapes make people do.
const r2 = v => +v.toFixed(2), T = [], box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ell = (cx, cz, rx, rz, n = 16) => Array.from({ length: n }, (_, i) => [r2(cx + Math.cos(i / n * 6.2832) * rx), r2(cz + Math.sin(i / n * 6.2832) * rz)]);
const vines = (dir, ...poly) => ({ kind: 'vines', poly, dir, gap: 1.9 }), NS = Math.PI / 2;
const row = (k, a, b, step, s) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / step); for (let i = 0; i <= n; i++) T.push([k, r2(a[0] + (b[0] - a[0]) * i / n), r2(a[1] + (b[1] - a[1]) * i / n), s[i % s.length]]); };
export const PATHS = [
  // the avenue goes on where the village stops
  { id: 'vy-avenue', tier: 'lane', w: 2.4, s: 'gravel', line: [[28, 251.2], [28, 257], [28, 263.4]] },
  { id: 'vy-cove-steps', tier: 'trail', w: 1.5, steps: 1, line: [[23.6, 266.4], [20.4, 268], [18.8, 270.8], [19.6, 274], [22.4, 276.4], [25.4, 276.3]] },
  { id: 'vy-shore', tier: 'trail', w: 1.4, s: 'sand', steps: 1, line: [[25.4, 276.3], [29.6, 275.3], [34, 275.8], [37.6, 276.4], [40.6, 274.8], [44.4, 270.8], [47, 265.6], [46.6, 261], [47, 257.8]] },
  // the balcony: along the back of the high field, then down the slope past the watcher
  { id: 'vy-balcony', tier: 'trail', w: 1.6, line: [[34.4, 210.4], [30, 213.4], [20, 214], [12.6, 214.2], [8.6, 216.6], [8.2, 222], [8.4, 228], [9, 233], [11, 236.8], [14.2, 238.1]] },
  // the pickers' track, through the low fields and back to the avenue
  { id: 'vy-pickers', tier: 'trail', w: 1.6, line: [[14.2, 238.4], [10.6, 241.6], [9.6, 246.6], [11.6, 252.4], [18, 255], [28, 255.4]] },
  { id: 'vy-yard-way', tier: 'lane', w: 2, line: [[36.4, 258.4], [36.8, 256], [36.8, 253.6]] }];
export const PLACES = [
  { id: 'vy-table', name: 'The Long Table', floor: 'gravel', border: .4, poly: [[22.6, 262.8], [33.4, 262.8], [33.8, 265.6], [32.6, 268.6], [28, 269.6], [23.4, 268.6], [22.2, 265.6]] },
  { id: 'vy-yard', name: 'The Treaders’ Yard', floor: 'gravel', border: .3, poly: [[32.8, 249.6], [41, 249.6], [41.2, 254.4], [32.8, 254.4]] },
  { id: 'vy-orchard', name: 'The Walled Orchard', floor: 'lawn', border: 0, poly: box(35.2, 261, 44.6, 269) },
  { id: 'vy-corner', name: 'The Second Opinion', floor: 'gravel', border: .3, poly: ell(8, 216.6, 2.5, 2.3) },
  { id: 'vy-cove', name: 'Corkscrew Cove', floor: 'sand', border: 0, poly: [[24.8, 275.7], [29.6, 274.6], [34, 275], [37, 275.7], [36.6, 277], [33.8, 276.6], [29.8, 276], [25.6, 277]] }];
export const MARKS = [
  ['press-shed', 'vy-press', 36.9, 247.6, 0, 'The Big Squeeze', [3.4, 2.6]],
  ['vine-hut', 'vy-hut', 15.6, 252, 0, 'The Pickers’ Hut', [2.6, 2.4]],
  ['vine-hut', 'vy-lookout', 5.6, 215.4, 300, 'The Watcher’s Hut', [2.6, 2.4]]];
export const PLANTS = [
  // the high field, on the plateau behind the chateau: long rows that run at the roofs and the sea
  vines(1.5, [10.2, 215.6], [20, 215.2], [29.6, 214.6], [33.6, 212.6], [37.6, 214.8], [42.4, 217.6], [45.6, 220.4], [40.2, 221.2], [35, 220.6], [21, 220.6], [14.4, 222.2], [10.6, 224.6]),
  // the lane's own two strips, on the slope that catches the morning
  vines(1.45, [45.4, 223], [48.2, 222.6], [48.6, 229], [48.4, 234.6], [45.6, 234.4]), vines(1.62, [51.4, 218.4], [55, 219.4], [54.4, 225], [54.4, 231], [55.2, 235.6], [51.6, 235]),
  // the west slope, under the watcher
  vines(1.42, [4.7, 219.4], [6.8, 219.4], [6.8, 228], [7.4, 233], [9.2, 237.2], [8.2, 240], [4.7, 240]),
  // the low patchwork, left and right of the avenue: no two fields agree which way is south
  vines(0, [13.4, 246.8], [24.6, 246.8], [24.6, 253.4], [18.6, 253.2], [18.6, 250], [13.6, 250]),
  vines(NS, [4.7, 243], [8.4, 243], [8, 247], [9.8, 252], [8.8, 256.4], [4.7, 256.4]),
  vines(-.06, [10.6, 254.4], [17.6, 256.8], [24.6, 257], [24.6, 261.4], [21.4, 263], [10.8, 263.4]),
  vines(NS, [43, 244.8], [47.4, 243.8], [47.2, 250], [48, 255.4], [43, 255.6]),
  { kind: 'lavender', poly: box(39.6, 246.4, 41.4, 249), dir: 0 }, { kind: 'lavender-row', line: [[23.4, 269.3], [28, 270.3], [32.6, 269.3]] },
  { kind: 'espalier', line: [[38.6, 261], [35.2, 261], [35.2, 269], [43.4, 269]] }, { kind: 'espalier', line: [[40.8, 261], [44.6, 261], [44.6, 266]] },
  { kind: 'meadow', poly: [[4, 260.4], [9.4, 260], [10, 265], [16.8, 265.6], [16.6, 269.4], [10, 271.6], [4.6, 269.6]] }];
/* ---------- trees ---------- */
for (const [x, Z] of [[25.3, [247, 249.8, 252.6, 258, 260.6]], [30.7, [247, 249.6, 259.4, 261.6]]]) Z.forEach((z, i) => T.push(['tree-poplar', x, z, [1.05, .94, 1.1, .98, 1.02][i]]));
// cypresses stand where a decision has to be made
T.push(['tree-cypress', 21.2, 263.6, 1.2], ['tree-cypress', 20.8, 265, .95], ['tree-cypress', 34.6, 262.4, 1.1], ['tree-cypress', 10.8, 218.9, 1.2], ['tree-cypress', 11, 212.7, 1], ['tree-cypress', 6.6, 241.4, 1.1], ['tree-cypress', 47.2, 240, 1.1], ['tree-cypress', 46.1, 241, .85], ['tree-cypress', 39.2, 256, 1.2]);
T.push(['tree-pine', 3.4, 212.8, 1.4], ['tree-pine', 16, 267.4, 1.35], ['tree-pine', 14.6, 270.6, 1.1], ['tree-pine', 16.4, 273, .8], ['tree-pine', 40.8, 270.6, 1.2], ['tree-pine', 43.4, 273.4, .9], ['tree-pine', 49.6, 268, 1.3]);
// the orchard: three rows, the middle one cherries, for the birds' sake
for (const [z, k, s] of [[263, 'tree-apple', [1, .85, 1.1]], [265.4, 'tree-cherry', [.9, 1.05]], [267.6, 'tree-pear', [1.05, .9, 1]]]) s.forEach((q, i) => T.push([k, r2((s.length === 3 ? 37 : 38.4) + i * 2.9), z, q]));
// a rose at the head of every third row: it falls ill first, which is what it is paid for
row('rose-bush', [12.2, 247.4], [12.2, 249.4], 1.9, [1]); row('rose-bush', [5.4, 257.2], [7.4, 257.2], 1.9, [1, .9]); row('rose-bush', [43.8, 256.3], [47.6, 256.3], 1.9, [1, .9]);
T.push(['gorse', 12.6, 272.4, 1], ['gorse', 14.6, 274.4, 1], ['gorse', 45.6, 273, 1]);
export const TREES = T, WOODS = [];
/* ---------- things ---------- */
export const THINGS = [
  // four tables that have been one table since the wedding
  ['tavern-table', 24.9, 266, 0], ['tavern-table', 26.95, 266, 0], ['tavern-table', 29.05, 266, 0], ['tavern-table', 31.1, 266, 0], ['menu-board', 26, 263.4, 180], ['ld-barrels', 32, 263.6, 0], ['gas-lamp', 23, 264.2, 0], ['gas-lamp', 33.2, 266.4, 0], ['gas-lamp', 38.6, 255.2, 0], ['telescope', 28, 268.9, 0, 'vy-telescope', 'The Sea, Closer'], ['long-bench', 25.2, 268.2, 0], ['long-bench', 30.8, 268.2, 0],
  // the yard: everything in the order in which a grape meets it
  ['yard-wain', 34.4, 253.4, 0], ['crates-fruit', 33.5, 251.8, 90], ['cider-press', 34.4, 250.4, 0, 'vy-cider-press'], ['barrel-roll', 39.4, 253.4, 90, 'vy-barrel-roll'], ['barrels-stacked', 39.6, 250.2, 0], ['tavern-barrel', 40.6, 251.8, 0],
  ['coin-viewer', 6.4, 217.8, 45, 'vy-viewer'], ['long-bench', 9.6, 217.8, 90], ['scarecrow', 24, 218, 0, 'vy-critic', 'The Critic'], ['scarecrow', 6.6, 250, 0],
  ['log-seat', 17.9, 252, 0], ['bee-skep', 43.8, 266.8, 90], ['bee-skep', 43.8, 265.6, 90], ['stone-bench-long', 36.3, 265.4, 270],
  // the cove: one boat, two chairs, one hut that is never in
  ['boat-sand', 35.6, 274.6, 10], ['driftwood-seat', 24.6, 274.8, 0], ['deckchair', 29.2, 273.7, 0], ['deckchair', 30.4, 273.7, 0], ['beach-hut', 38.2, 271.2, 10, 'vy-beach-hut', 'NOT IN'], ['campfire', 27, 274.7, 0, 'vy-fire'], ['rowing-boat', 30, 278.6, 80], ['cliff-rock', 18, 275.6, 30], ['boulder', 19.8, 276.6, 0], ['cliff-rock', 41.6, 276.4, 300], ['boulder', 43.3, 275.8, 0]];
export const SPOTS = [['vy-table-seats', 'tables', 28, 264.6, 0, 2.2], ['vy-sea-view', 'lookout', 28, 267.8, 0, 1.2], ['vy-treading', 'yard', 37, 251.8, 0, 1.8], ['vy-watch', 'lookout', 8, 216.6, 45, 1], ['vy-tasting-field', 'gathering', 22.4, 255.2, 0, 1], ['vy-cove-spot', 'gathering', 32.2, 275.4, 0, 1.4]];
