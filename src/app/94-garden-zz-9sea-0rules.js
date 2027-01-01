/* ============================================================
   OUT ON THE WATER (FUN-ROADMAP Phase 4), the rules. Pure data and pure functions: nothing here touches the page at load, so
   tools/sea-sites.mjs runs this same file on any layout's json.

   WATER, READ FROM THE LAYOUT (never a named place):
     sea    the ocean (gardenIslandOceanContains)
     still  a freshwater basin of 120 cells or more that is no river (the Mere; not a garden pool or a tarn)
     river  a broad river reach (halfWidth 1.2 or more) downstream of its last white water
     fast   the same river upstream of white water (a reach that runs on to a weir)
     white  within 5 cells of falls (any thing whose kind calms the water), a weir, or a crossing that says weir
     ''     everything else: land, brooks and gorges (too narrow for a boat), small pools
   The open-sea edge is sea within 2 cells of the map's edge and more than 120 px from any coast: a band of swell, and the only place a
   keeled boat sails out. The boom is where still water meets fast water: a rope of floats across it.
   A layout needs no code change: a new lake of its own size is still water, a new weir makes white water by it.

     gardenSeaWaterClass(x, y)    'sea' | 'still' | 'river' | 'fast' | 'white' | '' (cells; cached by half cells, worked out when asked)
     gardenSeaOpenEdge(x, y)      in the swell band at the sea's edge
     gardenSeaBoomLine()          [[x, y], ...] the boom's line across each outlet (cells), or []
     gardenSeaWind(now?)          { from (degrees the wind comes from: 0 east, 90 south, 180 west, -90 north), k (.15-1), word, point, fog }
     gardenSeaGust(now?)          0..1, the gust on the water now; gardenSeaGustAt(ms) the same for any moment
     gardenSeaStage()             your little boat's stage (0 the wreck .. 3 the keel); gardenSeaLook() its colours, motif, flag, name
     gardenSeaWire()              the snapshot field `sea` (friends see your boat, its name, its ribbons)
     gardenSeaFacts()             ribbons' facts
   Sizes are in H, the player's height (GARDEN_H): rule 14.
   ============================================================ */
const GARDEN_SEA = Object.freeze({
  wireNew: false,          // the relay's next redeploy accepts act-helm, act-trim, act-paddle ...; until then the aliases go on the wire
  half: 2,                 // the class grid's steps per cell
  white: 5,                // cells of white water round falls and weirs
  stillMin: 120,           // a freshwater basin at least this big (wet cells) that is no river is still water
  riverMin: 1.2,           // a river line at least this half-wide carries boats
  edge: 2, edgePx: 120,    // the swell band: within this many cells of the map's edge, this far from any coast
  gust: Object.freeze({ slot: 10000, len: 3000, warn: 2000 }),
  polar: Object.freeze([[0, 0], [39.9, 0], [40, 0.55], [60, 0.55], [80, 1], [110, 1], [120, 0.95], [150, 0.95], [160, 0.8], [180, 0.8]]),
  sail: 2.8,               // cells a second, a good breeze on a reach
  trimAlone: 0.85, trimGood: 1.25, trimMs: 4000, trimWindow: 1200,
});
/* ---------- the boats: one engine, three boats as data (sizes in H; seats along the hull: a share of its length from the middle, + to the bow) ---------- */
const GARDEN_BOATS = Object.freeze({
  rowing: Object.freeze({ type: 'rowing', letter: 'r', name: 'the rowing boat', home: 'boat', needs: 'gear:rowing-boat', water: Object.freeze(['sea']),
    seats: Object.freeze([Object.freeze({ id: 'row', act: 'row', at: 0.02 }), Object.freeze({ id: 'bow', act: 'sit', at: 0.3, pet: true })]),
    drive: 'oars', speed: 1.7, back: 0.6, turn: 75, L: 2.2, B: 0.9, fb: 0.2, under: true }),
  dinghy: Object.freeze({ type: 'dinghy', letter: 'd', name: 'the little boat', home: 'slipway', water: Object.freeze(['sea']),
    seats: Object.freeze([Object.freeze({ id: 'helm', act: 'helm', at: -0.32 }), Object.freeze({ id: 'trim', act: 'trim', at: 0.02 }), Object.freeze({ id: 'bow', act: 'sit', at: 0.3, pet: true })]),
    drive: 'sail', oars: 1.2, back: 0.5, turn: 62, L: 2.4, B: 0.95, fb: 0.22, mast: 3.2, mastAt: 0.18, boom: 1.05 }),
  canoe: Object.freeze({ type: 'canoe', letter: 'c', name: 'the canoe', home: 'canoe-landing', water: Object.freeze(['still', 'river']),
    seats: Object.freeze([Object.freeze({ id: 'bow', act: 'paddle', at: 0.24 }), Object.freeze({ id: 'stern', act: 'paddle', at: -0.26 })]),
    drive: 'paddles', stroke: 0.55, alone: 0.6, turn: 40, L: 2.6, B: 0.6, fb: 0.14, under: true }),
});
const GARDEN_BOAT_BY_LETTER = Object.freeze({ r: 'rowing', d: 'dinghy', c: 'canoe' });
/* ---------- how your little boat may look: 4 of each free, the rest earned at sea (the isles, the regatta, the race home) ---------- */
const GARDEN_BOAT_LOOKS = Object.freeze({
  hull: Object.freeze([
    ['Tar black', '#2e3236', '#1c1f22', '#545a60'], ['Harbour blue', '#2f5f86', '#1e3f5c', '#5a8ab0'], ['Pillar red', '#a8382a', '#76241a', '#d0604a'], ['Sea green', '#3e7a62', '#285444', '#68a68a'],
    ['Seal grey', '#6e7478', '#4a5054', '#9aa2a6'], ['Lantern red', '#c0392b', '#80251c', '#e8685a'], ['Puffin orange', '#d8742c', '#9a4c18', '#f0a060'], ['Heather', '#7a5a8a', '#543c62', '#a888b6'],
    ['Buttercup', '#d8b438', '#9a7c1e', '#f0d878'], ['Sky', '#5a9ac8', '#3a6a92', '#8ac0e8'], ['Oak', '#8a6440', '#5e4228', '#b48a62'], ['Cream', '#e8dcc0', '#b8a888', '#fff4dc'],
    ['Plum', '#6a2e4a', '#481e32', '#94506e'], ['Moss', '#5e6e34', '#3e4a22', '#88985a'], ['Storm', '#3e4a5e', '#28303e', '#66748a'], ['Silver', '#a8b0b4', '#788084', '#d4dadc'],
  ].map(r => Object.freeze({ name: r[0], c: r[1], dk: r[2], lt: r[3] }))),
  sail: Object.freeze([
    ['Calico', '#f0e6cc'], ['Tan', '#c8865a'], ['White', '#f8f6f0'], ['Ochre', '#d8a040'],
    ['Seal grey', '#a8aeb0'], ['Lantern red', '#c84a3a'], ['Puffin orange', '#e88a3a'], ['Heather', '#a88abc'],
    ['Primrose', '#f0dc78'], ['Sky', '#9ac4e4'], ['Rust', '#a8582e'], ['Rose', '#e8a8a8'],
    ['Navy', '#3a4a6e'], ['Fern', '#8aae6a'], ['Racing stripe', '#f4f0e6'], ['Silver mist', '#cdd4d8'],
  ].map(r => Object.freeze({ name: r[0], c: r[1] }))),
  motif: Object.freeze(['Plain', 'Stripe', 'Patch', 'Sun', 'Seal', 'Puffin', 'Bee', 'Star'].map((name, i) => Object.freeze({ id: name.toLowerCase(), name, i }))),
  flag: Object.freeze([
    '#d8452a', '#2f6aa8', '#e8c43a', '#3e8a5a', '#f4f0e6', '#7a4a8a', '#e87a3a', '#2e3236', '#a8d0e8', '#c84a7a', '#8a6440', '#5aa89a', '#d8d0b8', '#4a5a8a', '#b8402a', '#f0a8c0',
  ]),
  free: 4,
});
/* ---------- mending her: each stage once, in order (costs in materials and coins; the keel waits for the open sea: step 2) ---------- */
const GARDEN_BOAT_STAGES = Object.freeze([
  Object.freeze({ n: 0, name: 'The old dinghy', says: 'Upside down on the slipway, weed on her keel. Pip thinks she would float, with work.' }),
  Object.freeze({ n: 1, name: 'Patch the hull', item: 'sea:stage1', level: 1, timber: 4, stone: 0, coins: 40, buy: 'a pot of pitch', first: 'Mended the old dinghy. She floats.',
    says: 'Patch the hull: 4 timber and a pot of pitch (40 coins).', done: 'She floats. Pip says she will want a mast one day.' }),
  Object.freeze({ n: 2, name: 'Mast and sail', item: 'sea:stage2', level: 4, timber: 3, stone: 0, coins: 60, buy: 'a length of sailcloth', first: 'Raised a sail on my own little boat.',
    says: 'Step a mast and bend on a sail: 3 timber and a length of sailcloth (60 coins).', done: 'Up goes the sail. Watch the pennant: it shows you the wind.' }),
  Object.freeze({ n: 3, name: 'A keel for the open sea', item: 'sea:stage3', level: 6, timber: 2, stone: 3, coins: 150, buy: 'iron fittings', first: 'Fitted a keel. She will take the open sea now.',
    says: 'A keel and iron fittings for the open sea: 3 stone, 2 timber and 150 coins.', done: 'She will take the open sea now. Sail out at a buoy, once you know what lies that way.' }),
]);
/* ---------- the isles past the edge of the map: places you sail out to at a seamark (a bell buoy), each a painted scene of its own
   (94-garden-zz-9sea-5isles.js, -6isleart.js). The vale's own sea and layout are untouched. A seamark row lists the isles that lie its way.
     page        its Field Journal page (the same id), kept by `by`; fish (room water rows), seen (birds and beasts), plant (a seed a visit day)
     keep        a keepsake found once; gift: what the sea leaves there each day (inside the day's materials); moor: the mooring's cost
     earn        what landing there earns for your little boat's paint (sea:paint:<part><n>)
     sil         its silhouette on a far view's horizon (94-garden-zz-9sea-4look.js) ---------- */
const GARDEN_ISLES = Object.freeze([
  Object.freeze({ id: 'seal-skerry', name: 'The Seal Skerry', short: 'Seal Skerry', level: 6, from: 'south', by: 'pip', sil: 'skerry', scenes: Object.freeze(['seal-skerry']),
    fish: Object.freeze(['pollack', 'cuckoo-wrasse', 'thornback-ray']), seen: Object.freeze(['grey-seal', 'eider', 'oystercatcher', 'shag']), plant: 'thrift', keep: 'seal-stone',
    gift: Object.freeze({ 'mat:timber': 1 }), giftWords: 'a length of driftwood', moor: Object.freeze({ stone: 3, timber: 1, coins: 0 }), moorName: 'steps cut in the rock and a new ring', earn: Object.freeze({ h: 4, m: 4 }),
    line: 'A low black shelf of rock past the south buoy, all weed and barnacles, and the seals hauled out on it.', far: 'a dark line of rocks, with something like heads on it' }),
  Object.freeze({ id: 'lantern-rock', name: 'The Lantern Rock', short: 'Lantern Rock', level: 8, from: 'south', by: 'bramble', sil: 'light', scenes: Object.freeze(['lantern-rock']),
    fish: Object.freeze(['garfish', 'john-dory', 'ling']), seen: Object.freeze(['rock-pipit', 'purple-sandpiper', 'basking-seal']), plant: 'samphire', keep: 'lantern-plate',
    gift: Object.freeze({ 'mat:stone': 1 }), giftWords: 'a good flat stone', moor: Object.freeze({ stone: 2, timber: 2, coins: 30 }), moorName: 'new iron rungs and a ring', earn: Object.freeze({ h: 5, m: 7 }),
    line: 'A steep rock with a stubby iron sea-light on it, gone dark long ago, and rungs up its side.', far: 'a stubby tower on a rock' }),
  Object.freeze({ id: 'bird-stack', name: 'The Bird Stack', short: 'Bird Stack', level: 10, from: 'east', by: 'wick', sil: 'stack', scenes: Object.freeze(['bird-stack', 'bird-stack-top']),
    fish: Object.freeze(['sand-eel', 'saithe', 'tub-gurnard']), seen: Object.freeze(['puffin', 'guillemot', 'kittiwake', 'gannet']), plant: 'sea-campion', keep: 'kittiwake-feather',
    gift: Object.freeze({ 'mat:timber': 1 }), giftWords: 'a spar of old wreck timber', moor: Object.freeze({ stone: 1, timber: 3, coins: 0 }), moorName: 'a timber landing stage', earn: Object.freeze({ s: 6, m: 5 }),
    line: 'A sea stack seven times your height, white with birds, a landing ledge at its foot and a stair cut to its grassy top.', far: 'a tall stack of rock with birds wheeling over it' }),
  Object.freeze({ id: 'heather-holm', name: 'The Heather Holm', short: 'Heather Holm', level: 12, from: 'east', by: 'quince', sil: 'holm', scenes: Object.freeze(['heather-holm', 'heather-holm-hut']),
    fish: Object.freeze(['ferox-trout', 'corkwing-wrasse', 'tompot-blenny']), seen: Object.freeze(['stonechat', 'mountain-hare', 'heath-bee']), plant: 'bell-heather', keep: 'heather-honey',
    gift: Object.freeze({ 'mat:stone': 1 }), giftWords: 'a stone off the old wall', moor: Object.freeze({ stone: 4, timber: 0, coins: 0 }), moorName: 'the little stone jetty, mended', earn: Object.freeze({ s: 7, m: 6 }),
    line: 'A round green isle of heather with a spring, and a stone hut with a walled kitchen garden. Someone lives there.', far: 'a low green hump with a thread of smoke' }),
  Object.freeze({ id: 'mist-holm', name: 'The Mist Holm', short: 'Mist Holm', level: 1, from: 'fog', by: '', sil: 'mist', scenes: Object.freeze(['mist-holm']),
    fish: Object.freeze(['mist-eel']), seen: Object.freeze(['wren', 'goldcrest', 'grey-heron']), plant: 'mist-poppy', keep: 'weather-log',
    gift: Object.freeze({}), giftWords: '', moor: null, earn: Object.freeze({ s: 15 }),
    line: 'An isle that is only there in the fog: alders, a stone jetty, and a walled garden still in bloom.', far: 'nothing but the fog, and a horn answering' }),
]);
const GARDEN_ISLE_BY_ID = new Map(GARDEN_ISLES.map(r => [r.id, r]));
/** An isle's row by id ('seal-skerry'), or null. */
function gardenSeaIsle(id) { return GARDEN_ISLE_BY_ID.get(String(id || '').replace(/^isle-/, '')) || null; }
/* an isle's marks on your own device (sea.m.<id>): 1 seen from somewhere high, 2 landed, 4 mooring built, 8 its page full, 16 its small story done */
const GSEA_BIT = Object.freeze({ seen: 1, landed: 2, moor: 4, page: 8, story: 16 });
const GARDEN_SEA_POINTS = Object.freeze(['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']);

/* ---------- water classes ---------- */
const _gseaW = { key: '', grid: null, cols: 0, rows: 0, D: null, basins: null, whites: null, lines: null, boom: null };
function _gseaInLoop(x, y, P) { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) || 1e-9) + a[0]) ins = !ins; } return ins; }
/** The layout's water, read once: basins with their boxes, the white-water points, each broad river line and its last white point. */
function gardenSeaWaterModel(D, kindOf) {
  const P = (D && D.presentation) || {}, basins = [], whites = [], lines = {};
  for (const f of (D && D.freshwater) || []) {
    const poly = Array.isArray(f.boundary) && f.boundary.length > 2 ? f.boundary : f.wet ? [[f.wet.x, f.wet.y], [f.wet.x + f.wet.w, f.wet.y], [f.wet.x + f.wet.w, f.wet.y + f.wet.h], [f.wet.x, f.wet.y + f.wet.h]] : null;
    if (!poly) continue;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    basins.push({ id: f.id, poly, box: [x0, y0, x1, y1], river: f.river || '', area: f.wet ? f.wet.w * f.wet.h : (x1 - x0) * (y1 - y0) });
  }
  if (Array.isArray(P.weir) && P.weir.length >= 2) whites.push([+P.weir[0], +P.weir[1]]);
  if (P.falls && Number.isFinite(P.falls.x)) whites.push([P.falls.x + (P.falls.w || 0) / 2, P.falls.y + (P.falls.h || 0)]);
  for (const c of P.crossings || []) if (/weir/i.test(String(c.id || '') + ' ' + String(c.along || '')) && Number.isFinite(c.x)) whites.push([c.x, c.y]);
  for (const s of (D && D.static) || []) { const k = typeof kindOf === 'function' ? kindOf({ id: s.id, kind: s.kind }) : (/falls/.test(String(s.id)) ? 'falls' : ''); if (k === 'falls') whites.push([s.x + (s.w || 1) / 2, s.y + (s.h || 1)]); }
  for (const [id, R] of Object.entries(P.rivers || {})) {
    if (!R || !Array.isArray(R.line) || R.line.length < 2) continue;
    let last = -1; R.line.forEach((p, i) => { for (const w of whites) if (Math.hypot(p[0] - w[0], p[1] - w[1]) <= GARDEN_SEA.white + (R.halfWidth || 0)) last = Math.max(last, i); });
    lines[id] = { id, line: R.line, half: Number(R.halfWidth) || 0, last };
  }
  return { basins, whites, lines };
}
/** The class of the water at (x, y), from the layout alone. env: { ocean(x, y), fresh(x, y) }: the island model's own tests. */
function gardenSeaClassOf(M, x, y, env) {
  if (env.ocean(x, y)) return 'sea';
  if (!env.fresh(x, y)) return '';
  for (const w of M.whites) if (Math.hypot(x - w[0], y - w[1]) <= GARDEN_SEA.white) return 'white';
  for (const b of M.basins) {
    if (x < b.box[0] || y < b.box[1] || x > b.box[2] || y > b.box[3] || !_gseaInLoop(x, y, b.poly)) continue;
    if (!b.river) return b.area >= GARDEN_SEA.stillMin || b.boats ? 'still' : '';
    const L = M.lines[b.river]; if (!L || L.half < GARDEN_SEA.riverMin) return '';
    let bi = 0, bd = 1e9; for (let i = 0; i < L.line.length; i++) { const p = L.line[i], d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (d < bd) { bd = d; bi = i; } }
    return bi > L.last ? 'river' : 'fast';
  }
  return '';
}
const _GSEA_CLS = ['', 'sea', 'still', 'river', 'fast', 'white'];
function _gseaWaterReady() {
  let D = null; try { D = gardenIslandData(); } catch (e) { D = null; }
  if (!D) return false;
  const key = (typeof GardenIslandLayout !== 'undefined' && GardenIslandLayout.fingerprint) || D.id || 'layout';
  if (_gseaW.key === key && _gseaW.grid) return true;
  const W = GARDEN_WORLD, n = GARDEN_SEA.half;
  _gseaW.key = key; _gseaW.D = D; _gseaW.cols = W.cols * n; _gseaW.rows = W.rows * n; _gseaW.grid = new Uint8Array(_gseaW.cols * _gseaW.rows); _gseaW.boom = null;
  const M = gardenSeaWaterModel(D, typeof gardenKindOf === 'function' ? gardenKindOf : null); _gseaW.basins = M.basins; _gseaW.whites = M.whites; _gseaW.lines = M.lines; _gseaW.M = M;
  return true;
}
const _GSEA_ENV = Object.freeze({ ocean: (x, y) => gardenIslandOceanContains(x, y), fresh: (x, y) => gardenIslandFreshwaterContains(x, y) });
/** The water's class at (x, y), cells. Worked out the first time a half cell is asked for, then kept (36 KB for the whole map). */
function gardenSeaWaterClass(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !_gseaWaterReady()) return '';
  const n = GARDEN_SEA.half, ix = Math.floor(x * n), iy = Math.floor(y * n);
  if (ix < 0 || iy < 0 || ix >= _gseaW.cols || iy >= _gseaW.rows) return '';
  const i = iy * _gseaW.cols + ix; let v = _gseaW.grid[i];
  if (!v) { let c = ''; try { c = gardenSeaClassOf(_gseaW.M, (ix + 0.5) / n, (iy + 0.5) / n, _GSEA_ENV); } catch (e) { c = ''; } v = _gseaW.grid[i] = Math.max(1, _GSEA_CLS.indexOf(c) + 1); }
  return _GSEA_CLS[v - 1] || '';
}
/** A boat's landing stands at (x, y): the pond it stands by is a water for her, however small it is. */
function gardenSeaLandingBy(x, y) {
  if (!_gseaWaterReady()) return; const n = GARDEN_SEA.half;
  for (const b of _gseaW.basins) {
    if (b.river || b.boats || b.area >= GARDEN_SEA.stillMin || x < b.box[0] - 1.5 || y < b.box[1] - 1.5 || x > b.box[2] + 1.5 || y > b.box[3] + 1.5) continue;
    let near = _gseaInLoop(x, y, b.poly); for (let i = 0; i < b.poly.length && !near; i++) { const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); near = Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y) < 1.5; } if (!near) continue;
    b.boats = 1; for (let iy = Math.max(0, Math.floor(b.box[1] * n)); iy <= b.box[3] * n && iy < _gseaW.rows; iy++) _gseaW.grid.fill(0, iy * _gseaW.cols + Math.max(0, Math.floor(b.box[0] * n)), iy * _gseaW.cols + Math.min(_gseaW.cols, Math.ceil(b.box[2] * n) + 1));
  }
}
/** In the swell band at the sea's edge (open sea within two cells of the map's edge, well out from every coast). */
function gardenSeaOpenEdge(x, y) {
  const W = GARDEN_WORLD, e = GARDEN_SEA.edge;
  if (!(x < e || y < e || x > W.cols - e || y > W.rows - e)) return false;
  if (gardenSeaWaterClass(Math.max(0.01, Math.min(W.cols - 0.01, x)), Math.max(0.01, Math.min(W.rows - 0.01, y))) !== 'sea') return false;
  try { return gardenIslandCoastDistance(x, y) > GARDEN_SEA.edgePx; } catch (e2) { return true; }
}
/** The boom's lines: where still water meets fast water (an outlet running on to a weir), each run of meeting half cells as a line across it (cells). */
function gardenSeaBoomLine() {
  if (!_gseaWaterReady()) return [];
  if (_gseaW.boom) return _gseaW.boom;
  const out = [], n = GARDEN_SEA.half, pts = [];
  for (const b of _gseaW.basins) {
    if (b.river || b.area < GARDEN_SEA.stillMin) continue;
    for (let iy = Math.floor(b.box[1] * n) - 2; iy <= Math.ceil(b.box[3] * n) + 2; iy++) for (let ix = Math.floor(b.box[0] * n) - 2; ix <= Math.ceil(b.box[2] * n) + 2; ix++) {
      const x = (ix + 0.5) / n, y = (iy + 0.5) / n; if (gardenSeaWaterClass(x, y) !== 'still') continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = gardenSeaWaterClass(x + dx / n, y + dy / n); if (c === 'fast') { pts.push([x + dx / n / 2, y + dy / n / 2]); break; } }   // (where it runs out to a weir; the falls' own white water is its foam)
    }
  }
  // gather the meeting points into runs (each outlet its own), each run a line from one end to the other along its long side
  const left = pts.slice();
  while (left.length) {
    const run = [left.pop()];
    for (let grew = true; grew;) { grew = false; for (let i = left.length - 1; i >= 0; i--) if (run.some(p => Math.hypot(p[0] - left[i][0], p[1] - left[i][1]) < 1.1)) { run.push(left.splice(i, 1)[0]); grew = true; } }
    if (run.length < 2) continue;
    let mx = 0, my = 0; for (const p of run) { mx += p[0]; my += p[1]; } mx /= run.length; my /= run.length;
    let sxx = 0, sxy = 0, syy = 0; for (const p of run) { const dx = p[0] - mx, dy = p[1] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
    const a = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(a), uy = Math.sin(a);
    let lo = 1e9, hi = -1e9; for (const p of run) { const t = (p[0] - mx) * ux + (p[1] - my) * uy; lo = Math.min(lo, t); hi = Math.max(hi, t); }
    out.push([[+(mx + ux * (lo - 0.35)).toFixed(2), +(my + uy * (lo - 0.35)).toFixed(2)], [+(mx + ux * (hi + 0.35)).toFixed(2), +(my + uy * (hi + 0.35)).toFixed(2)]]);
  }
  return (_gseaW.boom = out);
}

/* ---------- the wind: the same for everyone, from the garden's own date and the half hour (a visit uses the host's day and zone) ---------- */
const _gseaWind = { at: 0, v: null };
function _gseaClock(nowArg) {
  let m = null; try { m = typeof gardenHere === 'function' ? gardenHere() : null; } catch (e) { m = null; }
  const now = Number.isFinite(nowArg) ? nowArg : m && Number.isFinite(m.now) ? m.now : Date.now();   // clock-ok: no garden yet
  let off = 0;
  try { const sv = m && m.visit && typeof _gdvSnap === 'function' ? _gdvSnap() : null; if (sv && Number.isFinite(sv.tz)) off = sv.tz; else if (typeof Clock !== 'undefined' && Clock.offset) off = Number(Clock.offset(now)) || 0; } catch (e) { off = 0; }
  let fog = false; try { fog = typeof gardenEventOn === 'function' && gardenEventOn('fog'); } catch (e) { fog = false; }
  return { now, local: now + off * 60000, season: (m && m.season) || 'summer', rain: !!(m && m.rain && m.rain.now), fog };
}
/** Pure: the wind at a local moment (ms in the garden's own zone): direction from a slow sum of waves (never more than 40 degrees in a half
 *  hour), strength by season, a little more in rain, almost nothing in fog. */
function gardenSeaWindAt(local, season, rain, fog) {
  const N = local / 1800000, day = new Date(Math.floor(local / 86400000) * 86400000).toISOString().slice(0, 10), year = day.slice(0, 4);   // clock-ok: the garden's own day, for sums
  const h = (s) => (typeof gardenHash === 'function' ? gardenHash(s) : 0) / 4294967296;
  const base = 215 + h('wind|' + year) * 40, p1 = h('wind1|' + year) * 6.283, p2 = h('wind2|' + year) * 6.283, p3 = h('wind3|' + year) * 6.283;
  let from = base + 90 * Math.sin(6.283 * N / 37 + p1) + 60 * Math.sin(6.283 * N / 17 + p2) + 110 * Math.sin(6.283 * N / 432 + p3);
  from = ((from % 360) + 540) % 360 - 180;
  const sk = season === 'autumn' || season === 'winter' ? 0.8 : season === 'spring' ? 0.65 : 0.5;
  let k = sk + (h('windk|' + day + '|' + Math.floor(N)) - 0.5) * 0.16 + (rain ? 0.2 : 0);
  if (fog) k = 0.15;
  k = Math.max(0.15, Math.min(1, k));
  const point = GARDEN_SEA_POINTS[((Math.round((((from % 360) + 360) % 360) / 45) % 8) + 8) % 8];
  const word = fog ? 'none' : k < 0.42 ? 'light' : k < 0.72 ? 'fresh' : 'strong';
  return { from, k, word, point, fog: !!fog };
}
/** The wind now, for the garden you stand in (worked out at most twice a second). */
function gardenSeaWind(nowArg) {
  const t = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!Number.isFinite(nowArg) && _gseaWind.v && t - _gseaWind.at < 500) return _gseaWind.v;
  const C = _gseaClock(nowArg), v = gardenSeaWindAt(C.local, C.season, C.rain, C.fog);
  v.local = C.local;
  if (!Number.isFinite(nowArg)) { _gseaWind.v = v; _gseaWind.at = t; }
  return v;
}
/** The wind in words: "Wind from the west, fresh" (or no wind at all in fog). */
function gardenSeaWindWords(w) { w = w || gardenSeaWind(); return w.fog ? 'No wind in the fog. Row, or wait for it to lift.' : 'Wind from the ' + w.point + ', ' + w.word; }
/** A gust on the water at a local moment: one in about every two ten-second slots, three seconds long; 0..1. */
function gardenSeaGustAt(local) {
  const G = GARDEN_SEA.gust, slot = Math.floor(local / G.slot), h = typeof gardenHash === 'function' ? gardenHash('gust|' + slot) : 1;
  if (h % 2) return 0;
  const start = (h >>> 3) % (G.slot - G.len - 500), t = (local % G.slot) - start;
  if (t < 0 || t > G.len) return 0;
  return Math.min(1, t / 400, (G.len - t) / 600);
}
function gardenSeaGust() { const w = gardenSeaWind(); return w.fog ? 0 : gardenSeaGustAt(w.local + (performance.now() - _gseaWind.at)); }
/** How long until the next gust begins (ms, within 20 s), for its cat's paw on the water upwind; Infinity if none. */
function gardenSeaGustNext(local) {
  const G = GARDEN_SEA.gust;
  for (let s = Math.floor(local / G.slot); s <= Math.floor(local / G.slot) + 2; s++) { const h = typeof gardenHash === 'function' ? gardenHash('gust|' + s) : 1; if (h % 2) continue; const at = s * G.slot + (h >>> 3) % (G.slot - G.len - 500); if (at + G.len > local) return Math.max(0, at - local); }
  return Infinity;
}
/** How a sail draws at an angle off the wind (0 into it, 180 straight downwind). */
function gardenSeaPolar(off) {
  const a = Math.abs(off), P = GARDEN_SEA.polar;
  for (let i = 1; i < P.length; i++) if (a <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return x1 === x0 ? y1 : y0 + (y1 - y0) * (a - x0) / (x1 - x0); }
  return P[P.length - 1][1];
}
/** Degrees -180..180. */
function gardenSeaWrap(d) { return ((d % 360) + 540) % 360 - 180; }

/* ---------- your little boat ---------- */
function gardenSeaStage() {
  try { for (let n = 3; n >= 1; n--) if (gardenHas('sea:stage' + n) > 0) return n; } catch (e) { /* none */ }
  return 0;
}
function gardenSeaLook() {
  let p = {}; try { p = (_gdG().prefs || {}).boat || {}; } catch (e) { p = {}; }
  const n = (v, hi) => (Number.isInteger(v) && v >= 0 && v <= hi ? v : 0);
  const name = typeof p.n === 'string' ? p.n.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18) : '';
  return { stage: gardenSeaStage(), hull: n(p.h, 15), sail: n(p.s, 15), motif: n(p.m, 7), flag: n(p.f, 15), name };
}
/** Is a colour, motif or flag yours to use? The first few of each are free; the rest are earned (sea:paint:<part><n> in the wallet). */
function gardenSeaLookOpen(part, i) { if (i < GARDEN_BOAT_LOOKS.free) return true; try { return gardenHas('sea:paint:' + part + i) > 0; } catch (e) { return false; } }
/** A mark that changes nothing on the stage (seen, a count, a list for the map): kept without drawing the garden again (a full repaint is
 *  a long task). */
function gardenSeaSet(k, v) { try { _gdG().seen['pl.' + k] = v; if (typeof _gdSaveQuiet === 'function') _gdSaveQuiet(); else _gdSave(); } catch (e) { /* not ready */ } }
/** An isle's marks on your own device (bits of GSEA_BIT), 0 when none. */
function gardenSeaIsleBits(id) { let b = 0; try { b = Number(gpGet('sea.m.' + String(id), 0)) | 0; if (typeof gardenHas === 'function' && gardenHas('sea:moor:' + String(id)) > 0) b |= GSEA_BIT.moor; } catch (e) { b = 0; } return b; }   // (a mooring is a thing you built: its ledger line, so Undo takes it back too)
/** Set a mark on an isle (your own device; never on a visit's saved copy). Returns true when it is new. */
coBothOn('isle', (k) => { const m = /^(\d{1,4}),(.+)$/.exec(k); if (m) gardenSeaIsleMark(m[2], Number(m[1]), true); });   // (an isle a friend has found is found by you both)
function gardenSeaIsleMark(id, bit, told) {
  const now = gardenSeaIsleBits(id); if (now & bit) return false;
  try { if (!coHere() && bit !== GSEA_BIT.seen && bit !== GSEA_BIT.landed) return false; if (!told) coBoth('isle', bit + ',' + id); gardenSeaSet('sea.m.' + String(id), (Number(gpGet('sea.m.' + String(id), 0)) | 0) | bit); return true; } catch (e) { return false; }
}
/** The isles a seamark's row lists (its own layout row: the things scanner keeps only the fields every thing has). Cached 4 s. */
const _gseaIslesOf = { at: 0, m: new Map() };
function gardenSeaIslesOf(t) {
  if (!t) return [];
  if (Array.isArray(t.isles)) return t.isles;
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (now - _gseaIslesOf.at > 4000) { _gseaIslesOf.at = now; _gseaIslesOf.m.clear(); try { for (const r of (typeof gardenThingsPlaced === 'function' ? gardenThingsPlaced() : [])) if (r && r.id && Array.isArray(r.isles)) _gseaIslesOf.m.set(r.id, r.isles.filter(id => GARDEN_ISLE_BY_ID.has(id))); } catch (e) { /* none */ } }
  return _gseaIslesOf.m.get(t.id) || [];
}
/** Is an isle's Field Journal page open (H11): once you have landed there. */
function gardenSeaIsleKnown(pageId) { const I = gardenSeaIsle(pageId); return !!I && (gardenSeaIsleBits(I.id) & GSEA_BIT.landed) > 0; }
/** Has it been seen from somewhere high (or landed)? */
function gardenSeaIsleSeen(id) { return (gardenSeaIsleBits(id) & (GSEA_BIT.seen | GSEA_BIT.landed)) > 0; }

/* ---------- fog, the Mist Holm ---------- */
/** Fog on the water now, in the garden you stand in (the same for everyone: the dawn and dusk fog events of gardenCatchEventsAt). */
function gardenSeaFogOn() { try { return typeof gardenEventOn === 'function' && gardenEventOn('fog'); } catch (e) { return false; } }
/** Will there be fog at dawn tomorrow (the same rule, a day on)? For the notice board's line and the angler's evening word. */
function gardenSeaFogTomorrow(mArg) {
  try {
    const m = mArg || gardenHere(), iso = new Date(Date.parse(m.today + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10);   // clock-ok: tomorrow's garden day, from today's
    const season = m.season || 'summer';
    return gardenHash('ev|' + iso) % (season === 'autumn' || season === 'winter' ? 2 : 4) === 0;
  } catch (e) { return false; }
}
/** Where the Mist Holm's answering horn is today (cells): deep sea inside the map, well out from every coast, clear of piers, buoys and
 *  painted rocks, picked from the day's hash so every screen agrees. Null on a layout with no such water. Cached for the day. */
const _gseaHolm = { key: '', p: null };
function gardenSeaHolmPoint(mArg) {
  let iso = ''; try { iso = (mArg || gardenHere()).today || ''; } catch (e) { iso = ''; }
  let D = null; try { D = gardenIslandData(); } catch (e) { D = null; }
  const key = iso + '|' + ((D && D.id) || '');
  if (_gseaHolm.key === key) return _gseaHolm.p;
  _gseaHolm.key = key; _gseaHolm.p = null;
  if (!D) return null;
  const W = GARDEN_WORLD, pts = [];
  let marks = []; try { marks = typeof gardenAffordThings === 'function' ? gardenAffordThings().filter(t => t.kind === 'seamark' || t.kind === 'pier' || t.kind === 'boat' || t.kind === 'slipway') : []; } catch (e) { marks = []; }
  for (let y = 6; y < W.rows - 4; y += 2) for (let x = 6; x < W.cols - 4; x += 2) {
    if (gardenSeaWaterClass(x, y) !== 'sea' || gardenSeaOpenEdge(x, y)) continue;
    let far = 0; try { far = gardenIslandCoastDistance(x, y); } catch (e) { far = 0; }
    if (far < 150) continue;
    if (marks.some(t => Math.hypot(t.x - x, t.y - y) < 8)) continue;
    pts.push({ x, y });
  }
  if (pts.length) _gseaHolm.p = pts[gardenHash('holm|' + iso) % pts.length];
  return _gseaHolm.p;
}

/** What friends see (the snapshot's `sea`): your little boat's stage and look and the name you gave it, its ribbons, the isles (seen,
 *  landed, moorings, pages, stories), the Mist Holm's log pages, lambs brought home. Ids and small numbers. */
function gardenSeaWire() {
  const L = gardenSeaLook(), out = {};
  if (L.stage >= 1) { out.b = [L.stage, L.hull, L.sail, L.motif, L.flag]; if (L.name) out.n = L.name; }
  try { const rb = Number(gpGet('sea.rb', 0)) || 0; if (rb > 0) out.rb = Math.min(99, rb); } catch (e) { /* none */ }
  const m = []; for (const I of GARDEN_ISLES) { const b = gardenSeaIsleBits(I.id) & 255; if (b) m.push([I.id, b]); } if (m.length) out.m = m.slice(0, 8);
  try { const w = Number(gpGet('sea.holm.w', 0)) | 0; if (w > 0) out.w = Math.min(7, w); const l = Number(gpGet('sea.lambs', 0)) | 0; if (l > 0) out.l = Math.min(999, l); } catch (e) { /* none */ }
  return Object.keys(out).length ? out : null;
}
/** The ribbons' facts. */
function gardenSeaFacts() {
  const out = { seaStage: gardenSeaStage() };
  out.seaSail = out.seaStage >= 2 ? 1 : 0;
  try { out.seaRaceWon = Number(gpGet('sea.raceWon', 0)) || 0; out.seaRaced = Number(gpGet('sea.raced', 0)) || 0; } catch (e) { out.seaRaceWon = out.seaRaced = 0; }
  let seen = 0, landed = 0; for (const I of GARDEN_ISLES) { if (I.from === 'fog') continue; const b = gardenSeaIsleBits(I.id); if (b & (GSEA_BIT.seen | GSEA_BIT.landed)) seen++; if (b & GSEA_BIT.landed) landed++; }
  out.seaIslesSeen = seen; out.seaLanded = landed;
  try { out.seaViews = Number(gpGet('sea.views', 0)) | 0; out.seaHolmLog = Number(gpGet('sea.holm.w', 0)) | 0; out.seaLambs = Number(gpGet('sea.lambs', 0)) | 0; } catch (e) { out.seaViews = out.seaHolmLog = out.seaLambs = 0; }
  return out;
}
