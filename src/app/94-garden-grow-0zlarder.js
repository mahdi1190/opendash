/* ============================================================
   GROW SOMETHING NEW, the larder and the long table (FUN-ROADMAP Phase 5, G3): the tables. PURE: plain data and pure functions, no
   page, no clock, no state. Sorts after 94-garden-grow-0rules.js (whose snapshot cleaner already knows G3's rows: sh shelves, ck casks,
   pc picnics laid out, tr named trees) and 94-garden-grow-0wild.js, before every file that reads it.
     GROW_SHELVES     which decorations are larder shelves, and how many jars each holds (by decoration id: any layout, rule 17)
     GROW_PRESERVES   the pot's Preserve side: jam, chutney, pickles, cordial; how long a jar takes to set
     GROW_CASK        the cider cask: what fills it, the card it shows over the weeks, what a jug gives
     GROW_RACKS       what dries on a rack (by decoration id), and how long
     GROW_TEAS        the pot's Tea side: each dried herb's cup and its small effect
     GROW_PICNIC      picnic places (by decoration id): how many dishes, where people sit (from the painter's own foot)
     GROW_DISH_TAGS   what a dish, jar, tea or honey tastes of (the villagers' tastes read these)
     GROW_TASTES      who likes what, and what they leave behind
     GROW_FEASTS      the pairs that make a feast
     GROW_SAPLING     saplings for long jobs: kinds, how work grows them, names
     gardenGrowPreserveOf(items, tagOf)   what a pot of these makes on the Preserve side: { kind, main, id, jars } or null
     gardenGrowJar(id)                    a jar id ('jam-plum', 'cider-fine', 'honey-clover') -> { id, kind, main, name, col, cap }
     gardenGrowCaskStage(days)            0 cloudy ... 4 a named vintage
     gardenGrowFeastOf(codes)             the feast two dishes on one rug make, or null
   ============================================================ */
const GROW_SHELVES = Object.freeze({ 'larder-shelf': 12 });
/* A shelf's jar spots, from the painter's own foot (units of the painting, 94-garden-native-painted-decor-9grow3.js): two boards of six. */
const GROW_SHELF_SPOTS = Object.freeze({ 'larder-shelf': Object.freeze({ boards: Object.freeze([-20, -43]), xs: Object.freeze([-31, -18.6, -6.2, 6.2, 18.6, 31]) }) });

const GROW_PRESERVES = Object.freeze({
  setH: 20, xp: 2,
  kinds: Object.freeze([
    Object.freeze({ id: 'jam', name: 'jam', plural: 'jam', need: Object.freeze({ fruit: 2, honey: 1 }), jars: 3, main: 'fruit', hint: 'Two of a fruit and a jar of honey' }),
    Object.freeze({ id: 'chutney', name: 'chutney', plural: 'chutney', need: Object.freeze({ fruit: 1, chut: 1 }), jars: 2, main: 'fruit', hint: 'A fruit and an onion, a tomato or a squash' }),
    Object.freeze({ id: 'pickle', name: 'pickles', plural: 'pickles', need: Object.freeze({ pick: 2 }), jars: 2, main: 'pick', hint: 'Two of onion, beetroot, cabbage, carrot or radish' }),
    Object.freeze({ id: 'cordial', name: 'cordial', plural: 'cordial', need: Object.freeze({ bloom: 3, honey: 1 }), jars: 2, main: 'bloom', hint: 'Three flowers or herbs and a jar of honey' }),
  ]),
  chut: Object.freeze(['onion', 'tomato', 'courgette', 'squash', 'pumpkin']),
  pick: Object.freeze(['onion', 'beetroot', 'cabbage', 'carrot', 'radish']),
});
/** What these ingredients make on the Preserve side. items: item codes ('crop:plum', 'honey:clover'); tagOf(item) -> a Set of tags it
 *  can stand for (fruit, honey, chut, pick, bloom). The first kind whose needs are met exactly, each item used once. */
function gardenGrowPreserveOf(items, tagOf) {
  const list = (items || []).filter(Boolean); if (!list.length) return null;
  const tags = list.map(it => tagOf(it) || new Set());
  for (const K of GROW_PRESERVES.kinds) {
    const need = Object.entries(K.need), total = need.reduce((s, [, n]) => s + n, 0); if (total !== list.length) continue;
    const left = Object.fromEntries(need), use = new Array(list.length).fill('');
    const fit = (i) => { if (i >= list.length) return true; for (const t of Object.keys(left)) if (left[t] > 0 && tags[i].has(t)) { left[t]--; use[i] = t; if (fit(i + 1)) return true; left[t]++; } return false; };
    if (!fit(0)) continue;
    // the main ingredient: the one the kind is named for, the most of a kind (the first chosen on a tie)
    const mains = list.filter((it, i) => use[i] === K.main).map(it => String(it).replace(/^[a-z]+:/, ''));
    const count = new Map(); for (const m of mains) count.set(m, (count.get(m) || 0) + 1);
    let main = mains[0] || ''; for (const [k, n] of count) if (n > (count.get(main) || 0)) main = k;
    if (!/^[a-z0-9-]{1,30}$/.test(main)) continue;
    return { kind: K.id, def: K, main, id: K.id + '-' + main, jars: K.jars };
  }
  return null;
}

/* The cask: six apples make cider, six pears perry. Its chalked card changes over real weeks; it never goes off. */
const GROW_CASK = Object.freeze({
  need: 6, jugs: 3, xp: Object.freeze({ fill: 1, vintage: 10 }),
  fruits: Object.freeze({ apple: 'cider', pear: 'perry', grapevine: 'wine', barley: 'beer', rice: 'rice-wine', juniper: 'gin' }),   // (what it is known by -> what it becomes)
  /* what goes in, and how the garden speaks of it (4.0). cols: the five colours of its life. */
  brews: Object.freeze({
    apple: Object.freeze({ name: 'cider', need: Object.freeze({ apple: 6 }), says: 'six apples', first: 'cloudy juice' }),
    pear: Object.freeze({ name: 'perry', need: Object.freeze({ pear: 6 }), says: 'six pears', first: 'cloudy juice' }),
    grapevine: Object.freeze({ name: 'wine', need: Object.freeze({ grapevine: 6 }), says: 'six bunches of grapes', first: 'purple, sweet and up to nothing' }),
    barley: Object.freeze({ name: 'beer', need: Object.freeze({ barley: 4, hops: 2 }), says: 'four barley and two hops', first: 'warm, brown and bubbling' }),
    rice: Object.freeze({ name: 'rice wine', need: Object.freeze({ rice: 6 }), says: 'six rice', first: 'white as milk' }),
    juniper: Object.freeze({ name: 'gin', need: Object.freeze({ juniper: 3, barley: 3 }), says: 'three juniper and three barley', first: 'raw enough to clean the tap' }),
  }),
  stages: Object.freeze([
    Object.freeze({ d: 0, id: 'cloudy', card: 'Cloudy juice', word: 'cloudy' }),
    Object.freeze({ d: 3, id: 'green', card: 'Still green', word: 'young' }),
    Object.freeze({ d: 10, id: 'round', card: 'Coming round', word: 'coming round' }),
    Object.freeze({ d: 21, id: 'fine', card: 'Remarkable', word: 'remarkable' }),
    Object.freeze({ d: 42, id: 'vintage', card: 'A vintage', word: 'vintage' }),
  ]),
});
function gardenGrowCaskStage(days) { let s = 0; GROW_CASK.stages.forEach((r, i) => { if (days >= r.d) s = i; }); return s; }

/* The drying rack: herbs (and lavender, roses, chamomile) hung up are dry in half a day. */
const GROW_RACKS = Object.freeze({ 'herb-rack': 3 });
const GROW_DRY = Object.freeze({ h: 12, also: Object.freeze(['lavender', 'rose', 'water-mint', 'chamomile']), xp: 1 });
/* Teas: one to three dried herbs. Teas never matter much; they are a nice cup. fx: what the first herb with one does, for `min` minutes. */
const GROW_TEAS = Object.freeze({
  mint: Object.freeze({ fx: 'feet', min: 30, line: 'Light feet: you walk a little quicker for half an hour.' }),
  'water-mint': Object.freeze({ fx: 'feet', min: 30, line: 'Light feet: you walk a little quicker for half an hour.' }),
  chamomile: Object.freeze({ fx: 'pet', min: 20, line: 'Your pet curls up beside you for a while.' }),
  sage: Object.freeze({ fx: 'talk', min: 240, line: 'The next villager you talk to warms to you a little more.' }),
  rose: Object.freeze({ fx: 'bloom', min: 60, line: 'Flowers you water in the next hour grow a little faster.' }),
  lavender: Object.freeze({ fx: '', min: 0, line: 'A calm, purple sort of cup. That is all, and it is enough.' }),
  rosemary: Object.freeze({ fx: '', min: 0, line: 'Sharp and green. You feel you could remember anything.' }),
  thyme: Object.freeze({ fx: '', min: 0, line: 'Warm right through, like a coat on the inside.' }),
});
const GROW_TEA_PLAIN = 'A nice cup. Nothing more, nothing less.';

/* Picnic places, by decoration id: [dishes, seats]. spots: where dishes stand on it, and where people sit, from the painter's own foot
   (dish spots in units of the painting; seats in cells from the footprint's foot middle: x across, y down, so any layout works). */
const GROW_PICNIC = Object.freeze({
  // seats: [dx, dy, face (1 right, -1 left), view ('e' side on, 'n' their back to you, facing the cloth), seat height in H (0: on the grass)]
  places: Object.freeze({
    'picnic-blanket': Object.freeze({ n: 3, k: 0.8, dish: Object.freeze([[-27, -8], [24, -7], [-4, -21]]), seats: Object.freeze([[-1.28, -0.32, 1, 'e', 0], [1.28, -0.32, -1, 'e', 0], [-0.46, 0.3, 1, 'n', 0], [0.46, 0.3, -1, 'n', 0]]) }),
    'dc-tea-table': Object.freeze({ n: 2, k: 0.55, dish: Object.freeze([[-12, -28], [11, -28]]), seats: Object.freeze([[-0.8, 0.06, 1, 'e', 0], [0.8, 0.06, -1, 'e', 0]]) }),
    'bistro-set': Object.freeze({ n: 2, k: 0.55, dish: Object.freeze([[-9, -33], [9, -33]]), seats: Object.freeze([[-0.6, 0.07, 1, 'e', 0.36], [0.6, 0.07, -1, 'e', 0.36]]) }),
    'long-table': Object.freeze({ n: 4, k: 0.78, dish: Object.freeze([[-46, -31.5], [-15, -31.5], [15, -31.5], [46, -31.5]]), seats: Object.freeze([[-1.0, 0.07, 1, 'n', 0.32], [1.0, 0.07, -1, 'n', 0.32], [-1.98, -0.28, 1, 'e', 0], [1.98, -0.28, -1, 'e', 0], [0.0, 0.07, 1, 'n', 0.32], [0.5, 0.07, -1, 'n', 0.32]]) }),
  }),
  arriveS: Object.freeze([30, 90]), stayS: Object.freeze([120, 240]), perPicnic: 2, keepH: 24, near: 30,
  xp: Object.freeze({ lay: 1, visit: 2, feast: 15 }),
});
/* What each thing on the table tastes of: dishes by id, then jars, teas and honey by their kind. */
const GROW_DISH_TAGS = Object.freeze({
  'fish-pie': ['fish', 'savoury'], 'fruit-pie': ['sweet', 'fruit'], 'honey-cake': ['sweet', 'honey'], pancakes: ['sweet'], bread: ['bread', 'savoury'],
  custard: ['sweet'], 'herb-omelette': ['herb', 'savoury'], omelette: ['savoury', 'veg'], 'fish-feast': ['fish'], 'baked-fish': ['fish', 'herb'],
  'fish-stew': ['fish', 'savoury'], compote: ['fruit', 'honey', 'sweet'], 'big-stew': ['veg', 'root', 'savoury'], soup: ['veg', 'root', 'savoury'],
  broth: ['herb', 'veg'], 'fruit-salad': ['fruit', 'sweet'], 'flower-tea': ['tea', 'sweet'], 'herb-tea': ['tea', 'herb'], 'petal-salad': ['sweet', 'herb'], mash: [],
  'j:jam': ['sweet', 'fruit'], 'j:chutney': ['savoury', 'fruit'], 'j:pickle': ['savoury', 'veg', 'root'], 'j:cordial': ['sweet'], 'j:cider': ['fruit'], 'j:perry': ['fruit'], 'j:wine': ['fruit'], 'j:beer': ['savoury', 'bread'], 'j:rice': ['sweet'], 'j:gin': ['herb'], 'j:honey': ['honey', 'sweet'],
  't:': ['tea', 'herb'], 'h:': ['honey', 'sweet'],
});
/* Who likes what (the villagers' ids, from the folk table), what they say when they sit down to it, and what they leave. Only those
   who live in the vale and are out of doors come (folk3's drive): a layout with other folk simply has no takers here. */
const GROW_TASTES = Object.freeze({
  pip: Object.freeze({ likes: Object.freeze(['fish']), sit: 'Is that fish? It is. I am sitting down. I have sat down.', leave: 'seed', thanks: 'That was the best thing that has happened to me since the last best thing.' }),
  thistle: Object.freeze({ likes: Object.freeze(['sweet', 'herb']), sit: 'Oh, now. Something sweet, and laid out properly. I shall have a small piece. Then another small piece.', leave: 'jar', thanks: 'You lay a lovely table, dear. I shall tell the frogs.' }),
  quince: Object.freeze({ likes: Object.freeze(['honey', 'fruit']), sit: 'I smelled the honey from the lane. Bees are not the only ones.', leave: 'seed', thanks: 'Good honey, good company. The bees would approve, if they approved of anything.' }),
  bramble: Object.freeze({ likes: Object.freeze(['savoury', 'fish']), sit: 'Savoury. Good. A badger cannot live on cake, whatever anyone says.', leave: 'hint', thanks: 'I have eaten. I will now be quiet for an hour, out of respect.' }),
  tam: Object.freeze({ likes: Object.freeze(['root', 'veg']), sit: 'Soup. Roots. You know what a mole likes. I did not tell you. Somebody did.', leave: 'seed', thanks: 'That was dug up and cooked by somebody who meant it. I can tell.' }),
  wick: Object.freeze({ likes: Object.freeze(['tea']), tods: Object.freeze(['dusk', 'night']), sit: 'Tea, at this hour. You are a civilised sort of person. For a person.', leave: 'hint', thanks: 'Thank you for the tea. Owls do not often get asked.' }),
  hollin: Object.freeze({ likes: Object.freeze(['bread']), sit: 'Bread. I have walked a long way, and that is the right thing to find at the end of it.', leave: 'seed', thanks: 'I shall remember this table on the road.' }),
});
/* Recipe hints a villager leaves (a piece of paper weighed down with a stone). */
const GROW_HINTS = Object.freeze([
  'Two plums and a jar of honey make jam. Three jars, if you are careful.',
  'Six apples in the cask, and forget about it for a month. That is the whole secret.',
  'Four barley and two hops, and somebody to be patient with. That is beer.',
  'Six bunches of grapes. Do not look at it for a month. Wine is shy.',
  'Mint, hung up to dry, makes the kind of tea fish can smell.',
  'Soup and a small loaf on one cloth: a ploughman would cry.',
  'A pie and a jug of honey custard: that is a pudding supper, and nobody needs to know more.',
  'An onion and an apple, cooked down slow: chutney. It keeps till spring.',
  'Three flowers and a spoon of honey make a cordial. Elderflower if you have it. Lavender if you do not.',
]);
/* Feasts: two dishes on one place, laid by two cooks (you and a friend), or by you alone when the villager who loves the other half
   arrives and brings it. Ids from the cooking pot's dishes (94-garden-play-3cook.js). */
const GROW_FEASTS = Object.freeze([
  Object.freeze({ id: 'ploughman', name: 'Ploughman’s supper', a: 'soup', b: 'bread', line: 'Soup and a loaf, and nobody in a hurry.' }),
  Object.freeze({ id: 'tea', name: 'Afternoon tea', a: 'honey-cake', b: 'flower-tea', line: 'Cake, tea, and a long afternoon.' }),
  Object.freeze({ id: 'pudding', name: 'Pudding supper', a: 'fruit-pie', b: 'custard', line: 'Pie and custard. Supper was only an excuse.' }),
  Object.freeze({ id: 'harvest', name: 'Harvest supper', a: 'big-stew', b: 'bread', line: 'A very big stew, a loaf, and everyone who helped.' }),
  Object.freeze({ id: 'shore', name: 'Shore lunch', a: 'fish-feast', b: 'fruit-salad', line: 'Fish from the water, fruit from the trees.' }),
]);
/** The feast on a place with these item codes ('d_soup', ...), or null. */
function gardenGrowFeastOf(codes) {
  const ds = new Set((codes || []).filter(c => /^d_/.test(String(c))).map(c => String(c).slice(2)));
  return GROW_FEASTS.find(F => ds.has(F.a) && ds.has(F.b)) || null;
}
/** What a laid item tastes of: 'd_soup', 'j_jam-plum', 't_mint', 'h_clover'. */
function gardenGrowTagsOf(code) {
  const s = String(code || ''), k = s.charAt(0), id = s.slice(2);
  if (k === 'd') return GROW_DISH_TAGS[id] || [];
  if (k === 'j') return GROW_DISH_TAGS['j:' + id.split('-')[0]] || [];
  if (k === 't') return GROW_DISH_TAGS['t:'];
  if (k === 'h') return GROW_DISH_TAGS['h:'];
  return [];
}

/* Saplings for long jobs: a task on the dashboard with three or more steps (the game's own boss rule) sends a sapling; each step ticked
   and focus time on it grows it; done, it blossoms and you name it. The garden keeps only a number made from the task (never its words). */
const GROW_SAPLING = Object.freeze({
  species: Object.freeze(['apple', 'pear', 'plum', 'cherry']), max: 3, focusMin: 360, stage3: 0.34, blossomDays: 3, nameMax: 24,
  xp: Object.freeze({ planted: 2, named: 20 }),
  words: Object.freeze(['The Patient', 'Steady', 'Long Light', 'Quiet', 'First Light', 'Good Weather', 'The Late', 'Kept Promise']),
});
/** The eight names offered for a tree of this kind: 'The Patient Pear', 'Steady Pear', ... */
function gardenGrowTreeNames(sp) { const n = { apple: 'Apple', pear: 'Pear', plum: 'Plum', cherry: 'Cherry' }[sp] || 'Tree'; return GROW_SAPLING.words.map(w => w + ' ' + n); }

const GROW_LARDER_XP = Object.freeze({ dry: 1, tea: 0, jarGift: 1 });
/** A jar id -> what it is: { id, kind, main, name ('Plum jam'), short, col (what is in it), cap (its cloth), clear (how much light
 *  comes through) }. honey-<honey id>, cider-<stage>, perry-<stage>, <preserve>-<plant>. nm: a named tree's variety ('Patient Pear'). */
const GROW_JAR_LOOK = Object.freeze({
  jam: Object.freeze({ deep: -0.18, sat: 1.12, clear: 0.42 }), chutney: Object.freeze({ deep: -0.35, sat: 0.8, clear: 0.18, brown: 0.45 }),
  pickle: Object.freeze({ deep: 0, sat: 1, clear: 0.7, brine: 1 }), cordial: Object.freeze({ deep: 0.25, sat: 0.9, clear: 0.85 }),
  cider: Object.freeze({ clear: 0.6 }), perry: Object.freeze({ clear: 0.7 }), wine: Object.freeze({ clear: 0.4 }), beer: Object.freeze({ clear: 0.55 }), 'rice-wine': Object.freeze({ clear: 0.8 }), gin: Object.freeze({ clear: 0.95 }), honey: Object.freeze({ clear: 0.55 }),
});
const GROW_CIDER_COL = Object.freeze({ cloudy: '#e8d27a', green: '#d8cc6a', round: '#e0b04a', fine: '#d8962e', vintage: '#c07a22' });
const GROW_PERRY_COL = Object.freeze({ cloudy: '#e8e2a0', green: '#dcdc8a', round: '#e4d472', fine: '#dcc054', vintage: '#cfa83c' });
const GROW_BREW_COL = Object.freeze({ cider: GROW_CIDER_COL, perry: GROW_PERRY_COL,
  wine: Object.freeze({ cloudy: '#a85a7a', green: '#963a5c', round: '#84284a', fine: '#6e1c3a', vintage: '#5a1a2c' }), beer: Object.freeze({ cloudy: '#c89a52', green: '#c08838', round: '#b0702a', fine: '#9a5820', vintage: '#7a401c' }),
  'rice-wine': Object.freeze({ cloudy: '#f0ece0', green: '#ece6cc', round: '#e8dfb4', fine: '#e2d49a', vintage: '#d8c280' }), gin: Object.freeze({ cloudy: '#dce6e0', green: '#d4e4dc', round: '#cfe2de', fine: '#c8e0e2', vintage: '#c4d8c0' }) });
function gardenGrowBrewKey(what) { return Object.keys(GROW_CASK.fruits).find(k => GROW_CASK.fruits[k] === what) || 'apple'; }
const GROW_CAPS = Object.freeze(['#c8403a', '#3a6fc4', '#3f8f5a', '#e8a628', '#a8508a', '#f4ece0']);
function _gwzShade(hex, f) { const n = parseInt(String(hex || '#888888').slice(1), 16) || 0, t = f < 0 ? 0 : 255, p = Math.abs(f); const ch = (v) => Math.round((t - v) * p + v); return '#' + ((1 << 24) + (ch(n >> 16) << 16) + (ch((n >> 8) & 255) << 8) + ch(n & 255)).toString(16).slice(1); }
function _gwzMix(a, b, t) { const A = parseInt(String(a).slice(1), 16) || 0, B = parseInt(String(b).slice(1), 16) || 0; let o = 0; for (const sh of [16, 8, 0]) o |= Math.round(((A >> sh) & 255) * (1 - t) + ((B >> sh) & 255) * t) << sh; return '#' + o.toString(16).padStart(6, '0'); }
function gardenGrowJar(id, nm) {
  const s = String(id || ''), mm = /^(jam|chutney|pickle|cordial|cider|perry|wine|beer|rice-wine|gin|honey)-([a-z0-9-]{1,40})$/.exec(s); if (!mm) return null;
  const kind = mm[1], main = mm[2], L = GROW_JAR_LOOK[kind] || {}, cap = GROW_CAPS[(typeof gardenHash === 'function' ? gardenHash(s) : s.length) % GROW_CAPS.length];
  const cap1 = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  if (kind === 'honey') {
    const H = typeof gardenGrowHoney === 'function' ? gardenGrowHoney(main) : null; if (!H) return null;
    return { id: s, kind, main, name: H.name.charAt(0).toUpperCase() + H.name.slice(1), short: H.short || 'Honey', col: H.col, cap: '#c8403a', clear: L.clear, item: main === 'garden' ? 'honey' : 'honey:' + main };
  }
  if (GROW_BREW_COL[kind]) {
    const st = GROW_CASK.stages.find(r => r.id === main); if (!st) return null;
    const what = GROW_CASK.brews[gardenGrowBrewKey(kind)].name, col = GROW_BREW_COL[kind][main];
    return { id: s, kind, main, stage: st.id, name: (main === 'vintage' ? 'Vintage ' : main === 'cloudy' ? 'Cloudy ' : cap1(st.word) + ' ') + what, short: cap1(what), col, cap: '#8a5a34', clear: L.clear * (main === 'cloudy' ? 0.5 : 1), cork: 1 };
  }
  const def = typeof gardenPlant === 'function' ? gardenPlant(main) : null; if (!def) return null;
  const base = (def.look && (def.look.c || (def.look.v && def.look.v[0]))) || (def.cat === 'herb' ? '#5e9a4a' : '#b8862e');
  let col = L.deep ? _gwzShade(base, L.deep) : base;
  if (kind === 'jam') col = _gwzMix(col, '#c8762a', def.cat === 'tree' || def.cat === 'fruit' ? 0.2 : 0.1);   // (cooked down: warmer than the raw fruit, as jam is)
  if (L.brown) col = _gwzMix(col, '#7a4a22', L.brown);
  if (L.brine) col = _gwzMix(base, '#e8e4b8', 0.25);
  const plant = String(def.name).replace(/ (tree|bush|plant|vine)$/i, '').toLowerCase(), named = nm ? String(nm).replace(/^The /, '') : '';
  const nameOf = { jam: `${cap1(named || plant)} jam`, chutney: `${cap1(named || plant)} chutney`, pickle: `Pickled ${named || plant}`, cordial: `${cap1(named || plant)} cordial` }[kind];
  return { id: s, kind, main, name: nameOf, short: cap1(kind === 'pickle' ? 'pickles' : kind), col, base, cap, clear: L.clear };
}
