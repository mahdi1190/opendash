// THE GREAT GARDEN: a botanical garden laid out for a duke who wanted to be alone, and now open to everybody he was avoiding.
// One long axis (gate, court, palm house), one short axis (south gate, limes, fountain, cherries, bandstand), and round it all the Long Way Round, which finds the soft and wild parts.
const r2 = v => +v.toFixed(2), T = [], row = (k, a, b, n, s = [1]) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; T.push([k, r2(a[0] + (b[0] - a[0]) * t), r2(a[1] + (b[1] - a[1]) * t), s[i % s.length]]); } };
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ell = (cx, cz, rx, rz, n = 20) => Array.from({ length: n }, (_, i) => [r2(cx + Math.cos(i / n * 6.2832) * rx), r2(cz + Math.sin(i / n * 6.2832) * rz)]);
/* ---------- the maze: four round hedges, one way to the heart (49 steps of doubt), two honest dead ends and one dishonest gap ---------- */
const MZ = [17.2, 193], RING = [8.4, 6.4, 4.4, 2.4], pol = (r, d) => [r2(MZ[0] + Math.cos(d * Math.PI / 180) * r), r2(MZ[1] + Math.sin(d * Math.PI / 180) * r)];
const arc = (r, a, b) => { const n = Math.max(2, Math.round(Math.abs(b - a) * r / 57.3 / 1.1)); return Array.from({ length: n + 1 }, (_, i) => pol(r, a + (b - a) * i / n)); };
const gap = (r, w = 1.9) => w / r * 28.65, yew = line => ({ kind: 'yew-hedge', line });
const MAZE = [
  yew(arc(RING[0], gap(RING[0], 2.3), 360 - gap(RING[0], 2.3))),
  yew(arc(RING[1], 150 + gap(6.4), 250 - gap(6.4))), yew(arc(RING[1], 250 + gap(6.4), 510 - gap(6.4))),
  yew(arc(RING[2], 320 + gap(4.4), 680 - gap(4.4))), yew(arc(RING[3], 120 + gap(2.4), 480 - gap(2.4))),
  yew([pol(8.4, 200), pol(6.4, 200)]), yew([pol(6.4, 205), pol(4.4, 205)]), yew([pol(6.4, 292), pol(4.4, 292)]), yew([pol(4.4, 60), pol(2.4, 60)])];
export const GOALS = [['the heart of the maze', ...MZ]];
export const POOL = [ell(16.6, 160.8, 4.1, 3.5).map(([x, z], i) => [r2(x + Math.sin(i * 1.7) * .3), r2(z + Math.cos(i * 1.3) * .25)])], STREAM = [];
/* ---------- ways ---------- */
export const PATHS = [
  { id: 'gg-long-walk', tier: 'main', w: 3, s: 'gravel', line: [[46, 176], [42, 176], [37.6, 176]] },
  { id: 'gg-lime-walk', tier: 'lane', w: 2.4, s: 'gravel', line: [[30, 201.6], [30, 192], [30, 183.6]] },
  { id: 'gg-blossom-walk', tier: 'lane', w: 2.2, s: 'gravel', line: [[30, 168.4], [30, 163], [30, 157.6]] },
  { id: 'gg-round-east', tier: 'trail', w: 1.5, line: [[40, 176], [40.2, 171.6], [43, 167.6], [44.4, 162.6], [42.4, 157.4], [37.6, 154.8], [32, 155.2]] },
  { id: 'gg-round-west', tier: 'trail', w: 1.5, line: [[28, 155.2], [21, 154.4], [12.4, 154.2], [7.4, 157.2], [6.2, 162.6], [7.6, 168.6], [9.6, 173.6], [8, 179], [6.4, 186], [6.4, 194], [8.8, 201], [16.4, 203.6], [24, 203.2], [30, 201.6]] },
  { id: 'gg-pool-walk', tier: 'trail', w: 1.5, line: [[30, 166], [26, 166], [21.4, 166.6], [15.8, 166.6], [11, 166.2], [7, 166.4]] },
  { id: 'gg-maze-way', tier: 'trail', w: 1.4, line: [[30, 193], [27.4, 193], [24.6, 193]] },
  { id: 'gg-rose-walk', tier: 'trail', w: 1.5, s: 'gravel', line: [[40, 176], [40, 184], [40, 190]] },
  { id: 'gg-rose-cross', tier: 'trail', w: 1.4, s: 'gravel', line: [[30, 190], [35, 190], [40, 190]] },
  { id: 'gg-kitchen-walk', tier: 'trail', w: 1.5, s: 'gravel', line: [[40, 190], [40, 198], [40, 206], [38.6, 209.6], [37, 212.4]] }];
/* ---------- places ---------- */
export const PLACES = [
  { id: 'gg-court', name: 'The Court of Reasonable Flowers', floor: 'gravel', border: .4, poly: box(21, 168, 38, 184) },
  { id: 'gg-music', name: 'The Bandstand Round', floor: 'gravel', border: .3, poly: ell(30, 154.8, 3.6, 3.6) },
  { id: 'gg-tea-deck', name: 'The Tea Deck', floor: 'boards', border: 0, poly: box(20.4, 158.4, 22.6, 165.4) },
  { id: 'gg-temple-step', name: 'The Step', floor: 'flags', border: .3, poly: box(6.6, 159.2, 11.9, 164.2) },
  { id: 'gg-rose-round', name: 'The Rose Round', floor: 'gravel', border: .3, poly: ell(40, 190, 2, 2) },
  { id: 'gg-cedar-lawn', name: 'The Cedar Lawn', floor: 'lawn', border: 0, poly: [[32.4, 158.6], [37.4, 156.8], [41.4, 158.8], [43, 162.8], [41.4, 167], [39, 170.4], [38.6, 167.2], [32.4, 167.2]] },
  { id: 'gg-croquet', name: 'The Disputed Lawn', floor: 'lawn', border: .3, poly: box(11.6, 205.2, 25.6, 211) }];
export const MARKS = [
  ['gate-lodge', 'gg-lodge', 43.9, 171.5, 0, 'The Gate Lodge', [4, 3.6]], ['palm-house', 'gg-palms', 16.8, 176, 270, 'The Palm House', [14, 7]],
  ['fountain', 'gg-fountain', 30, 176, 0, 'The Duke’s Second Thought', [5, 5]], ['bandstand', 'gg-bandstand', 30, 154.8, 0, 'The Quiet Bandstand', [3.6, 3.6]],
  ['tea-house', 'gg-tea', 24.4, 161.8, 90, 'The Tepid Pavilion', [5, 3.6]], ['temple', 'gg-temple', 9.2, 161.7, 270, 'The Temple of Mild Regret', [4, 4]]];
/* ---------- planting ---------- */
const quarter = (sx, sz) => { const c = (dx, dz) => [r2(30 + sx * dx), r2(176 + sz * dz)]; return [c(1.9, 6.7), c(6.7, 6.7), c(6.7, 1.9), c(4.2, 1.9), c(3.7, 2.9), c(2.9, 3.7), c(1.9, 4.2)]; };
const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
export const PLANTS = [
  ...Q.map(([a, b], i) => ({ kind: 'parterre', poly: quarter(a, b), tones: i % 2 ? ['#b9485a', '#f1e6cf'] : ['#e8b23c', '#7b4b94'] })),
  // the gate's two yew arms: narrow first, then the whole court at once
  yew([[45, 178.3], [41.6, 178.3]]), yew([[38.4, 178.3], [38.4, 184]]), yew([[38.4, 173.7], [38.4, 168.2]]),
  { kind: 'bed', poly: box(41.6, 178.9, 45.4, 180.4) },
  ...MAZE,
  // the rose room: a yew wall with three doors
  yew([[39, 184.8], [34.6, 184.8], [34.6, 189]]), yew([[41, 184.8], [45.4, 184.8], [45.4, 195.2], [41, 195.2]]), yew([[39, 195.2], [34.6, 195.2], [34.6, 191]]),
  ...Q.map(([a, b]) => ({ kind: 'bed', edge: 'box', poly: [[40 + a * 1.5, 190 + b * 2.7], [40 + a * 1.5, 190 + b * 4], [40 + a * 4.2, 190 + b * 4], [40 + a * 4.2, 190 + b * 1.4], [40 + a * 2.6, 190 + b * 1.4]].map(p => p.map(r2)), tones: a * b > 0 ? ['#c43f52', '#e9a6ad'] : ['#f0dcc0', '#e2838f'] })),
  // the kitchen garden: pears held against their will
  { kind: 'espalier', line: [[38.8, 197], [34.6, 197], [34.6, 207.6], [37.4, 207.6]] }, { kind: 'espalier', line: [[41.2, 197], [45.4, 197], [45.4, 207.6], [41.2, 207.6]] },
  { kind: 'cabbages', poly: box(35.4, 198, 38.6, 200.2) }, { kind: 'bed', poly: box(35.4, 201, 38.6, 203) }, { kind: 'cabbages', poly: box(35.4, 203.8, 38, 206.6) },
  { kind: 'sunflowers', poly: box(43.4, 198, 44.6, 206.6) }, { kind: 'lavender', poly: box(41.4, 198, 42.6, 202) }, { kind: 'flax', poly: box(41.4, 203, 42.6, 206.6) },
  // tulips under the cherries, lavender along the limes
  { kind: 'tulips', poly: box(28.1, 158.8, 28.7, 165), tones: ['#f3d9e0', '#d9708c'] }, { kind: 'tulips', poly: box(31.3, 158.8, 31.9, 165), tones: ['#f3d9e0', '#d9708c'] },
  { kind: 'lavender-row', line: [[28.4, 185], [28.4, 191.6]] }, { kind: 'lavender-row', line: [[31.6, 185], [31.6, 188.8]] }, { kind: 'lavender-row', line: [[28.4, 194.4], [28.4, 200]] }, { kind: 'lavender-row', line: [[31.6, 191.2], [31.6, 200]] },
  // water's edge, dell floor, the long grass the gardener calls a policy
  { kind: 'reedbed', poly: [[12.6, 157.6], [14.6, 156.6], [15.6, 156.9], [13.4, 158.6], [12.4, 159.4]] }, { kind: 'meadow', poly: [[33.4, 152], [39, 152.4], [44, 155], [45.8, 160], [45.8, 166], [45.6, 160.8], [43.6, 156.4], [38, 153.6]] }, { kind: 'meadow', poly: box(9.6, 206, 11, 211.4) },
  // the outer hedge
  { kind: 'hedge', line: [[46.8, 173.6], [46.8, 166], [46.6, 159], [44, 154], [39, 151.4], [32.4, 150.8]] }, { kind: 'hedge', line: [[46.8, 178.4], [47, 190], [47, 200], [46.8, 208.8], [40.6, 209]] }, { kind: 'hedge', line: [[29.4, 205], [29, 211.8], [18, 212.2], [9.4, 212]] }];
/* ---------- trees ---------- */
row('tree-lime', [27.1, 186.4], [27.1, 200], 5, [1, .92, 1.08, .96, 1.02]); row('tree-lime', [33, 186.4], [33, 200], 5, [.95, 1.05, .9, 1.02, .98]);
row('tree-cherry', [27.3, 158.6], [27.3, 166], 3, [1.05, .9, 1.1]); row('tree-cherry', [32.9, 158.6], [32.9, 166], 3, [.95, 1.12, .92]);
T.push(['tree-cedar', 37.6, 162.4, 1.45], ['tree-magnolia', 18.2, 192.2, 1.1]);
for (const [a, b] of Q) for (const [x, z] of [[6, 6], [2.6, 6], [6, 2.6]]) T.push([x === 6 && z === 6 ? 'box-cone' : 'box-ball', r2(30 + a * x), r2(176 + b * z), 1]);
// round the pool: red maples in uneven company, two willows
T.push(['tree-willow', 19.4, 156.6, 1.1], ['tree-willow', 11.2, 157.4, .8], ['tree-acer', 13.4, 165.2, 1.3], ['tree-acer', 14.8, 165.5, .9], ['tree-acer', 18.8, 165.2, 1.15], ['tree-acer', 12.8, 156, 1], ['tree-acer', 22.4, 156.8, 1.35], ['tree-acer', 23.6, 157.6, .85], ['hydrangea', 19.8, 157.8, 1], ['hydrangea', 21.6, 157.4, 1]);
// the rhododendron dell, between the glass and the wild wall
for (const [x, z, s] of [[11.4, 169, 1.3], [12.2, 170.2, 1], [11.2, 170.6, 1.1], [5.2, 168.4, 1.2], [5.6, 170, 1.4], [6.6, 171.4, 1], [11.8, 173, 1.2], [12.2, 174.4, .9], [6.4, 174.6, 1.3], [5.4, 176, 1.1], [6.2, 177.4, .9], [11, 176.6, 1.4], [12, 178, 1], [10.6, 178, 1.1], [4.8, 181, 1.2], [4.6, 183, 1], [9.6, 183.8, 1.2], [8.8, 185, .9]]) T.push(['rhododendron', x, z, s]);
T.push(['tree-magnolia', 9.4, 170.6, 1.1], ['tree-magnolia', 7.8, 175.8, .85], ['tree-spruce', 4, 172.4, 1.2], ['tree-spruce', 3.6, 178.4, 1.35], ['tree-beech', 4, 164.4, 1.3], ['tree-holly', 4.4, 186.4, 1], ['tree-holly', 4, 189, 1.2], ['tree-oak', 3.8, 193.4, 1.3], ['tree-yew', 5.4, 198.6, 1.1], ['tree-maple', 6.4, 203.2, 1.2]);
// specimens along the eastern way, each with its own opinion of the climate
T.push(['tree-larch', 45.2, 168.4, 1], ['tree-birch', 40.6, 153.8, 1.1], ['tree-birch', 41.8, 154.6, .85], ['tree-birch', 40.4, 155.2, .7], ['tree-maple', 35.4, 153, 1.2], ['tree-rowan', 45.4, 157.8, 1], ['tree-magnolia', 42.4, 164.6, .9]);
T.push(['tree-apple', 44, 211, 1], ['tree-pear', 41, 211.6, .9], ['tree-oak', 27.6, 208.2, 1.25], ['lilac', 45.4, 182.4, 1], ['lilac', 44.4, 183, .9], ['lilac', 35.4, 183.4, 1]);
export const TREES = T;
export const WOODS = [];
/* ---------- things ---------- */
export const THINGS = [
  ['gatepost', 45.6, 174.1, 0], ['gatepost', 45.6, 177.9, 0], ['menu-board', 41.4, 173.8, 0], ['notice-frame', 39.2, 178.6, 90, 'gg-rules', 'Please do not improve the flowers'],
  ['stone-bench-long', 22, 170.8, 270], ['stone-bench-long', 22, 181.2, 270], ['stone-bench-long', 37.4, 170.8, 90], ['stone-bench-long', 37.4, 181.2, 90],
  ['urn', 21.6, 173.6, 0], ['urn', 21.6, 178.4, 0], ['urn', 28.4, 168.6, 0], ['urn', 31.6, 168.6, 0], ['urn', 28.4, 183.4, 0], ['urn', 31.6, 183.4, 0], ['flower-kiosk', 35.4, 182.9, 180, 'gg-kiosk', 'Cut Remarks'],
  ['confession-chair', 16.2, 193.6, 300, 'gg-heart', 'The Complaints Desk'],
  ['cafe-parasol', 21.4, 159.4, 0], ['cafe-set', 21.4, 164.4, 0],
  ['long-bench', 34.6, 158.8, 330], ['long-bench', 42.2, 168.9, 45], ['long-bench', 5.4, 188, 270], ['long-bench', 14, 167.9, 180],
  ['ld-grotto', 11.2, 181.4, 90, 'gg-grotto', 'The Grotto of Damp'],
  ['moon-dial', 40, 190, 0, 'gg-moondial', 'The Moon Dial'], ['stone-bench-long', 44.6, 190, 90],
  ['hand-pump', 41.5, 208.3, 90, 'gg-pump'], ['cold-frame', 36, 208.6, 0], ['compost-bin', 43.8, 208.3, 0], ['beehive', 35.4, 201.9, 90],
  ['quoits', 13.4, 206.4, 0, 'gg-quoits'], ['skittles', 22.6, 208, 0, 'gg-skittles'], ['long-bench', 17, 211.4, 180], ['long-bench', 20, 211.4, 180], ['hammock', 26.4, 205.4, 0, 'gg-hammock']];
export const SPOTS = [['gg-band', 'stage', 30, 157, 0, 1.6], ['gg-tea-tables', 'cafe', 21.5, 161.8, 90, 1.6], ['gg-court-meet', 'gathering', 34.6, 176, 90, 1.4], ['gg-view', 'lookout', 23, 176, 270, 1.1], ['gg-croquet-game', 'playground', 17.6, 208, 0, 2.4], ['gg-picnic', 'tables', 34.6, 163.4, 90, 1.6]];
