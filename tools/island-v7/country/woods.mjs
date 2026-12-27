// THE GREAT FOREST and the woods down to the shore. Not one wood but several that dislike each other: a beech hall with a nave, a spruce dark with something laid for lunch in it,
// a birch edge towards the moor, old oaks by the charcoal yard, alders along the brook, yews round the chapel, pines on the last rocks. And in the far west a wall of trees, because even a map has to end somewhere.
const r2 = v => +v.toFixed(2), T = [], ell = (cx, cz, rx, rz, n = 16, w = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 1 + w * Math.sin(a * 3 + cx); return [r2(cx + Math.cos(a) * rx * k), r2(cz + Math.sin(a) * rz * k)]; });
/** A wood with clearings cut out of it: each hole is joined to the outline by a slit no wider than nothing. */
const cut = (poly, ...holes) => { let P = poly.map(p => [...p]); for (const h of holes) { let b = [1e9, 0, 0]; P.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j]; })); const [, i, j] = b; P = [...P.slice(0, i + 1), ...h.slice(j), ...h.slice(0, j + 1), ...P.slice(i)]; } return P; };
/** A belt along a line. */
const belt = (L, w) => { const side = s => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [r2(p[0] - (b[1] - a[1]) / d * w * s), r2(p[1] + (b[0] - a[0]) / d * w * s)]; }); return [...side(1), ...side(-1).reverse()]; };
/* ---------- the clearings, each with its purpose ---------- */
const LUNCH = ell(20.4, 123.4, 3.8, 3.2, 14, .08), DEER = [[35.6, 131.6], [39.4, 129.8], [44.6, 129.6], [47.4, 132], [47, 135.4], [43.6, 136.4], [38.6, 136], [35.8, 134.4]], KILN = ell(43.8, 143.6, 4.6, 3.6, 16, .06), NAVE = [[11.4, 135.4], [27.6, 134.8], [28, 148.6], [12, 148.8]], SPRING = ell(23.8, 136.8, 1.8, 1.5, 10), GIANT = [[62.4, 135.6], [75, 134.6], [75.6, 138.4], [63, 139.6]], MOOT = ell(77.6, 146.2, 4.2, 3.2, 14, .1), FOUR = ell(29.4, 132.6, 2.4, 2.2, 12);
export const STREAM = [[[23.8, 136.8], [23.4, 141], [21.4, 146], [20.2, 151], [19, 155], [17.6, 157.8]]];
export const PATHS = [
  { id: 'fw-ride', tier: 'lane', w: 2, line: [[30, 151.6], [30.8, 146], [28.9, 139], [29.4, 132.6], [36, 128.4], [43.6, 126.4], [50, 127.2]] },
  { id: 'fw-nave', tier: 'trail', w: 1.8, s: 'turf', line: [[9.2, 142.2], [18, 141.8], [29.4, 141.8]] },
  { id: 'fw-west', tier: 'trail', w: 1.6, line: [[29.4, 132.6], [22, 132], [14.6, 133], [9.6, 137.4], [9.2, 143], [10.6, 149.4], [12.4, 154.2]] },
  { id: 'fw-north', tier: 'trail', w: 1.5, line: [[14.6, 133], [9.8, 127], [10.2, 119.6], [16.6, 114.8], [25.6, 115.4], [31.4, 119.6], [33.4, 124.6], [36, 128.4]] },
  { id: 'fw-needle', tier: 'trail', w: 1.1, s: 'turf', line: [[25.6, 115.4], [25.4, 118.4], [22.6, 119], [16.2, 118.6], [14.6, 121.4], [16, 124], [19, 124.2]] },
  { id: 'fw-east', tier: 'trail', w: 1.6, line: [[30.4, 143.6], [36, 141.6], [41.6, 139.6], [48.4, 140.4], [54, 143.4], [58, 142.4]] },
  { id: 'fw-oaks', tier: 'trail', w: 1.6, line: [[48.4, 140.4], [49, 146], [46.4, 151], [49.4, 155.6], [52.6, 157.6]] },
  { id: 'fw-foot', tier: 'trail', w: 1.6, line: [[58, 142.4], [66, 140.8], [73.6, 140.4], [79.4, 142], [83.6, 146.6], [88, 151], [94, 153.6]] },
  { id: 'fw-moot', tier: 'trail', w: 1.4, line: [[79.4, 142], [77.6, 146], [74, 149], [70, 150.7]] }];
export const PLACES = [
  { id: 'fw-lunch', name: 'The Clearing That Was Laid For Seven', floor: 'lawn', border: 0, poly: LUNCH },
  { id: 'fw-deer', name: 'The Deer Lawn', floor: 'lawn', border: 0, poly: DEER },
  { id: 'fw-kiln', name: 'The Slow Fire', floor: 'gravel', border: 0, poly: ell(43.8, 143.4, 4, 2.8, 14, .06) },
  { id: 'fw-moot-ring', name: 'The Tuesday Moot', floor: 'lawn', border: 0, poly: MOOT }];
export const MARKS = [
  ['charcoal-clamp', 'fw-clamp', 42.2, 143.4, 270, 'The Slow Fire', [3, 3]], ['deer-hide', 'fw-hide', 41.4, 137, 0, 'The Hide', [2.6, 2]],
  ['fallen-giant', 'fw-giant', 68.8, 137.3, 356, 'The One That Sat Down', [11, 2.2]]];
export const PLANTS = [];
/* ---------- the nave: beeches of one mind ---------- */
for (const [z, s] of [[138.6, 1.42], [145.2, 1.42], [135.6, 1.2], [148.2, 1.2]]) for (let i = 0; i < 5; i++) { const x = r2(12.6 + i * 3.7 + (s < 1.3 ? 1.6 : 0)); T.push(['tree-beech', x, r2(z + ((i * 7) % 3 - 1) * .25), r2(s + ((i * 5) % 4 - 1.5) * .06)]); }
// round the lunch: spruces shoulder to shoulder, one gap
for (let i = 0; i < 13; i++) { const a = (i / 14) * 6.2832 + 3.5; T.push(['tree-spruce', r2(20.4 + Math.cos(a) * 5), r2(123.4 + Math.sin(a) * 4.2), r2(1.05 + (i * 5 % 4) * .1)]); }
// the birches that watch the deer; the oaks of the charcoal yard; the ring of the moot
T.push(['tree-birch', 36.6, 130, 1.1], ['tree-birch', 35.2, 130.6, .8], ['tree-birch', 35.6, 135.4, 1], ['tree-birch', 47.8, 130.2, 1.15], ['tree-birch', 48.6, 131.6, .85], ['tree-birch', 48.2, 133.4, 1], ['tree-oak', 43.2, 132.6, 1.35]);
T.push(['tree-oak', 38.4, 145.4, 1.4], ['tree-oak', 51.6, 146.6, 1.3], ['tree-oak', 44.6, 148.4, 1.2], ['tree-holly', 39.4, 147.8, 1]);
for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 + .45; T.push(['tree-lime', r2(77.6 + Math.cos(a) * 5), r2(146.2 + Math.sin(a) * 4), r2(1 + (i * 3 % 4) * .08)]); }
// at the spring, and at the four ways
T.push(['tree-alder', 25.4, 135.6, 1.1], ['tree-alder', 22.2, 135.4, .85], ['tree-holly', 31.8, 134.2, 1.1], ['tree-yew', 26.4, 130, 1.3]);
// the park between the Great Garden and the wood: five oaks with room to be difficult in
T.push(['tree-oak', 51.4, 183.4, 1.4], ['tree-oak', 57.4, 189.6, 1.15], ['tree-lime', 53, 196.8, 1.3], ['tree-oak', 57.2, 204.4, 1.45], ['tree-beech', 50.4, 207.6, 1.2], ['tree-thorn', 54, 211.4, 1]);
export const TREES = T;
/* ---------- the woods by rule ---------- */
const FERN = ['fern-bank', 'bracken', 'fallen-log', 'mushroom-ring'], HOLES = [LUNCH, SPRING, FOUR];
export const WOODS = [
  // the end of the map: a wall, dense and dark, all the way from the mountain to the sea
  { id: 'fw-wall-n', gap: 1.75, fill: 2.6, poly: [[1.3, 98], [34, 100], [35, 111], [26, 112.8], [15.6, 112.4], [8, 118], [7.4, 127.6], [6.6, 137], [6.8, 148], [1.3, 148]], mix: { 'tree-spruce': 6, 'tree-pine': 2, 'tree-holly': 1.4, 'tree-larch': 1 }, under: ['fern-bank', 'boulder'] },
  { id: 'fw-wall-s', gap: 1.65, fill: 2.6, poly: [[1.3, 148], [8, 148.4], [9.6, 152.4], [5.6, 156.6], [4.4, 162], [4.8, 168], [4.2, 176], [4.6, 186], [4.6, 198], [6.6, 205], [6.8, 212], [1.3, 214]], mix: { 'tree-spruce': 3, 'tree-beech': 3, 'tree-holly': 2, 'tree-oak': 1, 'tree-yew': 1 }, under: ['fern-bank'] },
  // the spruce dark
  { id: 'fw-dark', gap: 2.05, fill: 1.7, poly: cut([[11.4, 121], [17, 116.4], [25, 117], [30, 120.6], [32, 125.4], [33.6, 129], [28, 130.6], [15.4, 131.4], [11.4, 126.6]], ell(20.4, 123.4, 5.6, 4.8, 14)), mix: { 'tree-spruce': 9, 'tree-larch': 1 }, under: ['mushroom-ring', 'fallen-log', 'boulder'] },
  // beech round the nave, clean underfoot
  { id: 'fw-beech', gap: 2.6, fill: 1.1, poly: cut([[10.4, 138], [15, 134], [28, 133.6], [29.6, 139], [36.6, 142], [38.4, 146.8], [37, 150], [34.6, 149.6], [28, 152], [13, 152.6], [10.6, 146]], NAVE), mix: { 'tree-beech': 9, 'tree-holly': 1 }, under: ['fern-bank'] },
  // the birch edge
  { id: 'fw-birch', gap: 2.2, fill: .9, poly: cut([[33.4, 118], [38, 121], [44, 122.6], [52, 122.4], [56, 126], [55.4, 131], [57, 138.6], [51, 140.6], [48.6, 138.6], [37, 140], [30.6, 141], [30.4, 134]], ell(41.6, 133.4, 7, 5, 16)), mix: { 'tree-birch': 7, 'tree-rowan': 2, 'tree-hazel': 1.4, 'tree-larch': 1 }, under: ['bracken', 'heather', 'bramble'] },
  // the charcoal burner's oaks
  { id: 'fw-oak', gap: 2.5, fill: 1, poly: cut([[38, 141.6], [57.6, 141], [60, 150], [51.6, 156], [51, 163], [47.4, 160], [44.8, 153.6], [39, 150.4]], ell(43.8, 143.6, 5.6, 4.4, 16)), mix: { 'tree-oak': 5, 'tree-holly': 2, 'tree-hazel': 2, 'tree-birch': 1 }, under: [...FERN, 'bramble'] },
  // under the scarp, as far as the north ride
  { id: 'fw-scarpfoot', gap: 2.5, fill: .95, poly: cut([[57, 134.6], [70, 130.4], [80, 132], [96, 135.6], [122, 145], [132, 151], [124, 162], [114, 159.6], [98, 156], [88, 161], [79.6, 153.6], [70, 149], [60, 149]], GIANT, ell(77.6, 146.2, 6, 5, 14)), mix: { 'tree-oak': 3, 'tree-beech': 4, 'tree-hazel': 2, 'tree-birch': 1, 'tree-rowan': 1 }, under: [...FERN, 'boulder', 'rock-small'] },
  // the Whispering woodland proper: old oaks between the paths
  { id: 'fw-whisper', gap: 2.5, fill: .9, poly: [[54, 160], [68, 161.6], [73.6, 165], [76.4, 176], [79, 185.6], [84, 195], [95, 204], [82, 206], [70, 206.4], [60.6, 202], [60.4, 189], [54.6, 178]], mix: { 'tree-oak': 5, 'tree-beech': 3, 'tree-hazel': 2, 'tree-birch': 1, 'tree-holly': 1.4 }, under: [...FERN, 'bramble'] },
  { id: 'fw-meadow-side', gap: 2.6, fill: .85, poly: [[87, 186], [98, 193.6], [118, 192.6], [118.4, 203], [110, 206], [100, 200], [90, 196]], mix: { 'tree-oak': 3, 'tree-birch': 3, 'tree-lime': 1, 'tree-hazel': 1 }, under: ['bracken', 'bramble'] },
  // feet in the brook
  { id: 'fw-alders', gap: 1.9, fill: .8, poly: belt([[67, 157.6], [73, 159.6], [78.6, 164.6], [81, 171], [82, 178], [85, 185.6], [94, 194], [102, 198.6]], 2.6), mix: { 'tree-alder': 6, 'tree-willow': 1.4, 'tree-birch': 1 }, under: ['fern-bank'] },
  // the old wood: yews, and what yews are planted for
  { id: 'fw-yews', gap: 2.4, fill: .95, poly: [[58.6, 213], [72, 212], [84, 215.4], [84.6, 221], [70, 224], [63, 221.6], [55.4, 222.6], [55, 216]], mix: { 'tree-yew': 5, 'tree-oak': 2, 'tree-thorn': 1.4, 'tree-beech': 1, 'tree-dead': .6 }, under: ['fern-bank', 'grave', 'boulder', 'bramble'] },
  { id: 'fw-chapel', gap: 2.5, fill: .8, poly: [[58, 226], [66, 224], [78, 230], [82, 232.6], [90, 240], [90, 250], [80, 252], [74, 249], [64, 246.6], [59.4, 240], [57.4, 231]], mix: { 'tree-yew': 5, 'tree-oak': 2, 'tree-dead': 1, 'tree-holly': 2, 'tree-thorn': 1 }, under: ['fern-bank', 'grave', 'fallen-log', 'bracken'] },
  // the shore: oak gives up, pine does not
  { id: 'fw-shore', gap: 2.5, fill: .95, poly: [[51.6, 246], [58, 241], [66, 246.6], [76, 248], [78, 258], [73, 264], [66, 268], [58, 273.6], [50.4, 275], [49.4, 270], [51, 258]], mix: { 'tree-pine': 6, 'tree-thorn': 1.6, 'tree-oak': 1, 'tree-holly': 1 }, under: ['gorse', 'bracken', 'boulder'] },
  { id: 'fw-west-shore', gap: 1.8, fill: 2.4, poly: [[1.3, 258.6], [4, 258.8], [3.6, 270], [6, 272.6], [11, 272.6], [9, 276.4], [1.3, 278]], mix: { 'tree-pine': 6, 'tree-thorn': 1, 'tree-holly': 1 }, under: ['gorse', 'boulder'] }];
/* ---------- things ---------- */
export const THINGS = [
  // lunch: seven places, six chairs, nobody. It is dusted.
  ['tavern-table', 19.6, 123.4, 0], ['tavern-table', 21.6, 123.4, 0], ['gramophone', 23.2, 122, 300, 'fw-gramophone', 'It is playing something from before'],
  // the charcoal yard
  ['woodpile', 46.6, 142.2, 270], ['log-stack', 45.6, 145.2, 180], ['chopping-block', 44.8, 141.6, 0], ['wheelbarrow', 45, 143.4, 60], ['ld-woodhut', 40.2, 145.4, 300, 'fw-burner', 'The Burner’s Lean-to'], ['campfire', 46.6, 144, 0, 'fw-fire'],
  // seats: where one would sit anyway
  ['log-seat', 24.8, 138.4, 135], ['log-seat', 31.4, 131, 45], ['log-seat', 27.4, 131.2, 315], ['finger-post', 30.9, 133.6, 0, 'fw-post', 'The Hall@180|Lunch (no)@315|The moor@60|Out@0'], ['long-bench', 10.6, 140.6, 270], ['log-seat', 45.4, 131.6, 60], ['mossy-bench', 71, 141.8, 180], ['log-seat', 12.2, 118, 300], ['log-seat', 50.6, 149, 90],
  ['log-seat', 75.4, 144.6, 315], ['log-seat', 80, 145.2, 45], ['log-seat', 79.4, 148, 135], ['log-seat', 76, 148.2, 200], ['music-stand', 77.6, 147.2, 180, 'fw-moot-stand', 'The Minutes'],
  ['wind-chimes', 33.6, 126.4, 0, 'fw-chimes'], ['bug-hotel', 34.4, 139.8, 0], ['echo-stone', 19, 137.4, 0, 'fw-echo', 'The Hall Answers']];
export const SPOTS = [['fw-deer-view', 'lookout', 41.4, 135.4, 180, 1], ['fw-burner-spot', 'yard', 45.6, 143.6, 0, 1.2], ['fw-moot-spot', 'gathering', 77.8, 145.4, 0, 1.6], ['fw-climb', 'playground', 68.8, 139.6, 0, 1.4], ['fw-quiet', 'gathering', 20.6, 121.4, 0, 1]];
