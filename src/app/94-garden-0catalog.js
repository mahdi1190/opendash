/* ============================================================
   GARDEN, the catalogue (2.18, agent 'garden-engine'). PURE: tables and small
   functions only; nothing is drawn at load and nothing here touches the DOM or
   the state, so Node can evaluate it the way lib/profile-avatar.mjs evaluates
   the avatar kit (a server-side friends layer may reuse gardenSnapshotClean).
   User request, 24 Oct 2026: "make the garden feature way way better with far
   more things, make the garden feature like a game so more interactable etc,
   more plants, more everything".

   EVERY ID IS STABLE AND UNIQUE ACROSS ALL TABLES (plants, decorations,
   visitors, tiles, areas, tools, bouquets). Ids are saved in the state, synced
   between your devices and sent to friends inside a garden snapshot: never
   rename or reuse one; retire an id by leaving it in place with `retired: 1`.

     GARDEN_WORLD                 the grid: 20 x 11 cells, cell 48 x 30 px on screen, art unit 64 per cell
     GARDEN_RARITY                common / uncommon / rare / epic / legendary {label, colour, weight}
     GARDEN_SEASONS               spring / summer / autumn / winter
     GARDEN_GROW                  growth speeds: the effective hours to reach stage 1..4
     GARDEN_CATS                  plant categories {label, icon, areas, stages: names of stages 0..4, verb}
     GARDEN_PLANTS                149 plants (see the row helper _gP below for every field)
     GARDEN_DECOR                 74 decorations (paths, fences, seats, water, lights, structures, ornaments,
                                  planters, wildlife homes, seasonal) with their effects
     GARDEN_VISITORS              29 visitors (insects, birds, mammals, pond life) and when they come
     GARDEN_TILES                 ground tiles (the areas' grounds and the pond water)
     GARDEN_AREAS                 the areas and the lawn: where they are, their level, what grows there (the four plots you could buy are split into sections: 94-garden-lands-0table.js)
     GARDEN_TOOLS                 watering cans, the hose, golden shears, fertiliser
     GARDEN_BOUQUETS              bouquet styles (which flowers make which bouquet)
     GARDEN_LEVELS                level titles; gardenLevelOf(xp) -> {level, into, need, pct, title}
     GARDEN_RIBBONS               the garden's own achievements (facts from gardenFacts in 94-garden-1core.js)
     GARDEN_DAILY / GARDEN_QUESTS daily garden tasks and weekly garden quests (picked by date)
     GARDEN_EVENTS                seasonal garden events (Trick or treat matches agent fun's window)

   Helpers: gardenPlant(id), gardenDecor(id), gardenVisitor(id), gardenTile(id), gardenArea(id), gardenTool(id),
   gardenStageAt(def, hours), gardenStageName(def, stage), gardenLockOf(def, ctx), gardenAreaAt(x, y, level),
   gardenCellOk(def, x, y, level), gardenLevelOf(xp), gardenPickDaily(iso, level), gardenPickQuests(weekFrom, level),
   gardenBouquetOf(flowers), gardenHash(s), gardenRand(seed), gardenArtBox(kind, id), gardenSnapshotClean(raw).

   THE ART CONTRACT (agent 'garden-art' implements it, the engine calls it):
     gardenArt(id, o) -> an SVG FRAGMENT string ('<g>…</g>', no outer <svg>), or '' / null to fall back.
       o {kind: 'plant'|'decor'|'visitor'|'tile'|'crop'|'seed'|'tool'|'bouquet',
          stage 0..4 (plants; 0 = just planted), season 'spring'|'summer'|'autumn'|'winter',
          variant 0..7 (a colour variant: look.v[variant], or a decoration's style), size 's'|'m'|'l'
          (detail: 's' on the small Home card, 'l' for close-ups and photos), t 0..1 (a stable per-instance
          phase: small differences so two roses are not twins), tod 'dawn'|'day'|'dusk'|'night',
          r 0..3 (decorations: facing; fences 0/2 run left-right, 1/3 front-back), thirsty (droop a little),
          overgrown (wild, wants a trim), ripe (fruit or flowers ready), silhouette (almanac: one flat colour),
          uid (a safe id prefix for any <defs> ids)}
       Coordinates: (0, 0) is the ground anchor at the bottom centre of the footprint. One cell is 64 units
       wide; a footprint of w x h cells spans x -32w..32w; the art grows UP (negative y) to about
       -64 * look.h for plants and may dip to +8 for shadows.
       Explicit colours only (no CSS variables, no external references, no <image>, no text, no scripts):
       the photo mode turns the whole garden into a PNG through a canvas. Deterministic: the same inputs
       give the same string (the engine caches it). Animation is by class names only, the engine's CSS
       runs them and stops them for reduced motion and Fun level Off: gda-sway (a plant moves from its
       base), gda-flutter (wings), gda-glow (lights and glowing plants at night), gda-ripple (water),
       gda-flicker (flames), gda-spin (pinwheels, windmills), gda-bob (floating, bobbing), gda-blink.
     Until agent 'garden-art' lands, the engine draws gardenArtPlaceholder(id, o) (94-garden-2art.js).
   ============================================================ */
function _gdF(o) { return Object.freeze(o); }
function _gdRows(list) { return Object.freeze(list.map(r => Object.freeze(r))); }
/* Rows the garden designer can move: the list is fixed, a row's x, y and door are not (gardenDesignShow, 94-garden-design-0rules.js). */
function _gdMovable(list) { return Object.freeze(list); }

/* ---------- the world ---------- */
/* 2.22: the garden grew. The first 20 x 11 cells are exactly where they were (every saved x, y stays valid); the Wild
   woods run down the east side (x 20..27) and the Lake lies along the south (y 11..17) with its pier and tackle shop. */
/* The world, version 2 (the owner, 1 Nov 2026: "the main bit is the center of the world, expand in all directions"). The old garden is in the middle, its old x, y now at x + ox, y + oy; land goes off north, east, west and,
   round the lake, south (94-garden-lands-0table.js). The wire carries cells 0..63, so it can grow to 64 x 64. v: a save or a snapshot from another world is moved over, or not drawn (94-garden-lands-1core.js). */
/* Cells from this column on are not on the map: they are the waters inside the hidden rooms (94-garden-world-4rooms3water.js). They fit what the fish list and a cast already carry (x to 63, y to 31). */
const GARDEN_ROOM_X = GardenIslandLayout.data.world.roomX;
const GARDEN_WORLD = _gdF(Object.assign({}, GardenIslandLayout.data.world, { start: _gdF(Object.assign({}, GardenIslandLayout.data.world.start)), lh: GardenIslandLayout.fingerprint }));

const GARDEN_RARITY = _gdF({
  common: _gdF({ label: 'Common', col: '#7c8b6f', weight: 60 }),
  uncommon: _gdF({ label: 'Uncommon', col: '#3f8f5a', weight: 25 }),
  rare: _gdF({ label: 'Rare', col: '#3a6fc4', weight: 10 }),
  epic: _gdF({ label: 'Epic', col: '#8a4fc9', weight: 4 }),
  legendary: _gdF({ label: 'Legendary', col: '#c98a12', weight: 1 }),
});
const GARDEN_SEASONS = _gdF(['spring', 'summer', 'autumn', 'winter']);
const GARDEN_SEASON_LABEL = _gdF({ spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' });
/* Growth: effective hours (time, activity and care; 94-garden-1core.js) to reach stages 1, 2, 3, 4. */
const GARDEN_GROW = _gdF({
  quick: _gdF([2, 6, 12, 20]), fast: _gdF([3, 10, 22, 36]), medium: _gdF([6, 18, 40, 64]),
  slow: _gdF([10, 30, 72, 120]), tree: _gdF([24, 96, 240, 480]), ancient: _gdF([48, 192, 480, 960]),
});
const GARDEN_CATS = _gdF({
  flower: _gdF({ label: 'Flowers', one: 'flower', icon: 'flower-2', areas: _gdF(['bed', 'meadow', 'greenhouse']), stages: _gdF(['Seed', 'Sprout', 'Leafy', 'In bud', 'In bloom']), verb: 'Cut flowers' }),
  wild: _gdF({ label: 'Wildflowers', one: 'wildflower', icon: 'flower', areas: _gdF(['meadow', 'bed', 'orchard']), stages: _gdF(['Seed', 'Sprout', 'Leafy', 'In bud', 'In bloom']), verb: 'Pick' }),
  herb: _gdF({ label: 'Herbs', one: 'herb', icon: 'leaf', areas: _gdF(['bed', 'veg', 'greenhouse']), stages: _gdF(['Seed', 'Sprout', 'Small', 'Bushy', 'Ready to pick']), verb: 'Pick' }),
  veg: _gdF({ label: 'Vegetables', one: 'vegetable', icon: 'carrot', areas: _gdF(['veg', 'greenhouse']), stages: _gdF(['Seed', 'Sprout', 'Leafy', 'Growing', 'Ready']), verb: 'Harvest' }),
  fruit: _gdF({ label: 'Fruit', one: 'fruit bush', icon: 'cherry', areas: _gdF(['veg', 'orchard', 'bed']), stages: _gdF(['Seed', 'Sprout', 'Young bush', 'Flowering', 'Fruiting']), verb: 'Pick' }),
  tree: _gdF({ label: 'Trees', one: 'tree', icon: 'trees', areas: _gdF(['orchard', 'bed', 'meadow']), stages: _gdF(['Seed', 'Seedling', 'Sapling', 'Young tree', 'Mature']), verb: 'Pick' }),
  succulent: _gdF({ label: 'Succulents', one: 'succulent', icon: 'sprout', areas: _gdF(['greenhouse', 'bed']), stages: _gdF(['Cutting', 'Rooting', 'Small', 'Plump', 'Flowering']), verb: 'Pick' }),
  water: _gdF({ label: 'Pond plants', one: 'pond plant', icon: 'waves', areas: _gdF(['pond']), stages: _gdF(['Seed', 'Shoot', 'Floating', 'In bud', 'In flower']), verb: 'Cut' }),
  exotic: _gdF({ label: 'Exotics', one: 'exotic', icon: 'palmtree', areas: _gdF(['greenhouse']), stages: _gdF(['Seed', 'Sprout', 'Leafy', 'In bud', 'In flower']), verb: 'Pick' }),
});
const GARDEN_CAT_ORDER = _gdF(['flower', 'wild', 'herb', 'veg', 'fruit', 'tree', 'succulent', 'water', 'exotic']);

/* ---------- plants ----------
   _gP(id, name, cat, rarity, grow, seasons, look, more):
     seasons   when it is in season ('all' = always): growth x1.3 and the best colour; out of season it still
               grows (x0.8), only slower. In the greenhouse everything is in season.
     look      {form, c, c2, leaf, h, v}: the art's palette and shape hints (form is one of the forms listed in
               docs/dev/GARDEN.md section 4; h is the mature height in cells; v the colour variants)
     more      yield: {n: [min, max], regrow: hours (0 = the plant is lifted), sell: coins each, item?: label}
               price: seed price in coins (0 = never sold), lv: garden level to buy it, unlock: {season | event |
               ach | ribbon | find} (find = found only: wishes, cuttings, lucky finds), thirst: hours before it
               wants water (default 24; 0 = never: pond plants), fp: footprint 1 or 2 (2 x 2 cells), areas:
               override the category's areas, attracts: visitor ids, night: opens only at night, glow: glows
               after dark, special: engine rules ('heart' = grows with every task you ever finished), blurb. */
/* 2.18.1: prices about 2x for cheap things up to 3x for dear ones (the early curve stays smooth: a first daisy is 6). */
function _gdUp(p) { p = Number(p) || 0; if (p <= 0) return 0; if (p <= 6) return Math.ceil(p * 2); if (p <= 40) return Math.round(p * 2.5); return Math.round(p * 3); }
function _gP(id, name, cat, rarity, grow, seasons, look, more) {
  const m = more || {};
  const r = Object.assign({ id, name, cat, rarity, grow, seasons: seasons === 'all' ? GARDEN_SEASONS : _gdF(seasons), look: _gdF(Object.assign({ h: 0.7 }, look)) }, m);
  if (r.price === undefined) r.price = { common: 5, uncommon: 14, rare: 36, epic: 90, legendary: 0 }[rarity] + (grow === 'slow' ? 3 : grow === 'tree' ? 12 : grow === 'ancient' ? 30 : 0);
  r.price = _gdUp(r.price);
  if (r.lv === undefined) r.lv = 1;
  if (r.thirst === undefined) r.thirst = cat === 'water' ? 0 : cat === 'succulent' ? 96 : cat === 'tree' ? 48 : cat === 'herb' ? 30 : 24;
  if (r.fp === undefined) r.fp = 1;
  if (r.yield) r.yield = _gdF(Object.assign({ n: [1, 2], regrow: 24, sell: 3 }, r.yield));
  if (r.attracts) r.attracts = _gdF(r.attracts);
  if (r.areas) r.areas = _gdF(r.areas);
  if (r.unlock) r.unlock = _gdF(r.unlock);
  return r;
}
const _G_CUT = (sell, regrow) => ({ n: [1, 3], regrow: regrow || 36, sell: sell || 3 });
const GARDEN_PLANTS = _gdRows([
  /* flowers */
  _gP('daisy', 'Daisy', 'flower', 'common', 'quick', ['spring', 'summer'], { form: 'daisy', c: '#fbfbf6', c2: '#f4c430', leaf: '#5a9e4b', h: 0.45 }, { yield: _G_CUT(2, 24), price: 3, attracts: ['honeybee', 'cabbage-white'], blurb: 'Cheerful and tough: it comes back after every mow.' }),
  _gP('tulip', 'Tulip', 'flower', 'common', 'fast', ['spring'], { form: 'cup', c: '#e0393e', leaf: '#4f8f4a', h: 0.8, v: ['#e0393e', '#f6c445', '#f28cb1', '#8e5bc8', '#f7f3ee', '#ef7a2f'] }, { yield: _G_CUT(3, 48), price: 4, blurb: 'One bulb, one perfect cup of colour.' }),
  _gP('daffodil', 'Daffodil', 'flower', 'common', 'fast', ['spring'], { form: 'trumpet', c: '#f7d33c', c2: '#f39c12', leaf: '#5d9a4a', h: 0.8, v: ['#f7d33c', '#fbf3c8', '#f9e27a'] }, { yield: _G_CUT(3, 48), price: 4, blurb: 'The first trumpet of spring.' }),
  _gP('sunflower', 'Sunflower', 'flower', 'common', 'medium', ['summer'], { form: 'sunflower', c: '#f6b40e', c2: '#6b3e1e', leaf: '#4e8f3a', h: 2.1, v: ['#f6b40e', '#d9671c', '#f3d34a'] }, { yield: { n: [1, 1], regrow: 72, sell: 6 }, attracts: ['honeybee', 'goldfinch'], blurb: 'Taller than you by August, and always facing the sun.' }),
  _gP('lavender', 'Lavender', 'flower', 'common', 'medium', ['summer'], { form: 'spike', c: '#9b7fd1', leaf: '#8aa58a', h: 0.8, v: ['#9b7fd1', '#c7b6ee', '#f2f0f7'] }, { yield: _G_CUT(4, 48), thirst: 40, attracts: ['honeybee', 'bumblebee', 'peacock-butterfly'], blurb: 'The bees will thank you. So will your nose.' }),
  _gP('poppy', 'Poppy', 'flower', 'common', 'fast', ['summer'], { form: 'poppy', c: '#e23d28', c2: '#1d1d1d', leaf: '#6a9c52', h: 0.9, v: ['#e23d28', '#f5a3b5', '#f39c12', '#f6f0e8'] }, { yield: _G_CUT(3, 48), lv: 2, blurb: 'Paper-thin petals that last a single, glorious day each.' }),
  _gP('cornflower', 'Cornflower', 'flower', 'common', 'fast', ['summer'], { form: 'star', c: '#4a6fe3', leaf: '#7a9e6a', h: 0.8, v: ['#4a6fe3', '#e78ab3', '#f6f3f7'] }, { yield: _G_CUT(3, 36), lv: 2, attracts: ['bumblebee'], blurb: 'The bluest blue in the garden.' }),
  _gP('marigold', 'Marigold', 'flower', 'common', 'quick', ['summer', 'autumn'], { form: 'pompom', c: '#f39c12', c2: '#c0561a', leaf: '#4f8a3a', h: 0.55, v: ['#f39c12', '#f6d13a', '#c0561a'] }, { yield: _G_CUT(2, 24), price: 3, attracts: ['ladybird'], blurb: 'Bright, easy and loved by ladybirds.' }),
  _gP('pansy', 'Pansy', 'flower', 'common', 'fast', ['winter', 'spring'], { form: 'pansy', c: '#6c4bb5', c2: '#f7d33c', leaf: '#4e8a46', h: 0.4, v: ['#6c4bb5', '#f6c445', '#e9eefc', '#ef7a2f', '#a2234b'] }, { yield: _G_CUT(2, 36), lv: 2, blurb: 'A little face that cheers up the coldest morning.' }),
  _gP('snowdrop', 'Snowdrop', 'flower', 'common', 'fast', ['winter'], { form: 'bell', c: '#fbfdff', c2: '#7cbf6a', leaf: '#5f9a6a', h: 0.42 }, { yield: _G_CUT(2, 48), unlock: { season: 'winter' }, blurb: 'Nods through the frost: the year is turning.' }),
  _gP('crocus', 'Crocus', 'flower', 'common', 'quick', ['winter', 'spring'], { form: 'goblet', c: '#a678de', c2: '#f39c12', leaf: '#6b9e5a', h: 0.35, v: ['#a678de', '#f6c445', '#f4f1f7'] }, { yield: _G_CUT(2, 36), lv: 2, attracts: ['bumblebee'], blurb: 'A cup of gold or purple poking through the lawn.' }),
  _gP('bluebell', 'Bluebell', 'flower', 'uncommon', 'medium', ['spring'], { form: 'bell-arch', c: '#5b6fd6', leaf: '#4f8a4a', h: 0.6 }, { yield: _G_CUT(4, 48), lv: 3, blurb: 'A blue haze under the trees in May.' }),
  _gP('foxglove', 'Foxglove', 'flower', 'uncommon', 'slow', ['summer'], { form: 'spike-bell', c: '#c45fa0', c2: '#f4e4ef', leaf: '#6b8e5a', h: 1.6, v: ['#c45fa0', '#f4e4ef', '#f0c8de'] }, { yield: _G_CUT(5, 72), lv: 4, attracts: ['bumblebee'], blurb: 'Tall spires of speckled bells: bumblebee heaven.' }),
  _gP('hollyhock', 'Hollyhock', 'flower', 'uncommon', 'slow', ['summer'], { form: 'spike-cup', c: '#f08fb0', leaf: '#5d8f4a', h: 2.0, v: ['#f08fb0', '#8e1d3c', '#f7eedc', '#f6c445'] }, { yield: _G_CUT(5, 72), lv: 5, blurb: 'A cottage garden classic that leans on the fence.' }),
  _gP('peony', 'Peony', 'flower', 'uncommon', 'medium', ['spring', 'summer'], { form: 'peony', c: '#f4a6c0', leaf: '#4f7f46', h: 0.9, v: ['#f4a6c0', '#d12b5c', '#fbf3f0'] }, { yield: _G_CUT(6, 72), lv: 4, blurb: 'Fat buds that burst into a ruffled bowl.' }),
  _gP('rose', 'Rose', 'flower', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'rose', c: '#d2283c', leaf: '#3f7a3e', h: 1.0, v: ['#d2283c', '#f29bb6', '#fbf5ee', '#f6c445', '#f5a676', '#7b1a3a'] }, { yield: _G_CUT(6, 48), thirst: 20, lv: 3, attracts: ['ladybird'], blurb: 'Every garden wants one. Every bouquet too.' }),
  _gP('dahlia', 'Dahlia', 'flower', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'dahlia', c: '#e0566e', leaf: '#3f6f3a', h: 1.1, v: ['#e0566e', '#f39c12', '#8e1d3c', '#f7d6e6', '#f6c445'] }, { yield: _G_CUT(6, 48), lv: 4, blurb: 'Geometry you can grow: petals in perfect spirals.' }),
  _gP('chrysanthemum', 'Chrysanthemum', 'flower', 'uncommon', 'medium', ['autumn'], { form: 'pompom', c: '#e9893a', c2: '#b9471a', leaf: '#4c7a3e', h: 0.8, v: ['#e9893a', '#f4d35e', '#b33c5a', '#f7f1e3'] }, { yield: _G_CUT(5, 48), lv: 5, unlock: { season: 'autumn' }, blurb: 'Autumn’s pompoms, in every sunset colour.' }),
  _gP('sweet-pea', 'Sweet pea', 'flower', 'uncommon', 'medium', ['summer'], { form: 'climber', c: '#d58ae0', leaf: '#77a85a', h: 1.4, v: ['#d58ae0', '#f39bb6', '#fbf7fb', '#7b5ad8'] }, { yield: _G_CUT(5, 24), lv: 4, blurb: 'The more you pick, the more it flowers.' }),
  _gP('hydrangea', 'Hydrangea', 'flower', 'uncommon', 'slow', ['summer'], { form: 'mophead', c: '#7aa2e8', leaf: '#3f7a46', h: 1.1, v: ['#7aa2e8', '#f19ac0', '#f4f6f2', '#9b7fd1'] }, { yield: _G_CUT(6, 72), lv: 6, thirst: 18, blurb: 'Big round heads of blue or pink, depending on the soil’s mood.' }),
  _gP('iris', 'Iris', 'flower', 'uncommon', 'medium', ['spring', 'summer'], { form: 'iris', c: '#5d4fc4', c2: '#f7d33c', leaf: '#5a8f6a', h: 1.0, v: ['#5d4fc4', '#f7f1fa', '#f0b43c', '#3b2a6e'] }, { yield: _G_CUT(5, 48), lv: 3, blurb: 'Sword leaves and a flower like a flag.' }),
  _gP('lily', 'Lily', 'flower', 'uncommon', 'medium', ['summer'], { form: 'lily', c: '#fbe0e6', c2: '#e85d75', leaf: '#4f8a4a', h: 1.2, v: ['#fbe0e6', '#f39c12', '#fdf8f2', '#d93a4a'] }, { yield: _G_CUT(6, 72), lv: 5, blurb: 'A star-shaped trumpet that scents the whole evening.' }),
  _gP('forget-me-not', 'Forget-me-not', 'flower', 'common', 'quick', ['spring'], { form: 'cluster', c: '#7fb3f0', c2: '#f7e15b', leaf: '#5a9a5a', h: 0.35 }, { yield: _G_CUT(2, 24), lv: 2, blurb: 'Tiny sky-blue clouds along the path.' }),
  _gP('cosmos', 'Cosmos', 'flower', 'common', 'fast', ['summer', 'autumn'], { form: 'daisy-tall', c: '#f29ac4', c2: '#f4c430', leaf: '#6fae5a', h: 1.2, v: ['#f29ac4', '#fbf6f8', '#c2185b', '#f39c12'] }, { yield: _G_CUT(3, 24), lv: 2, attracts: ['honeybee', 'red-admiral'], blurb: 'Feathery leaves and flowers that dance in a breeze.' }),
  _gP('zinnia', 'Zinnia', 'flower', 'common', 'fast', ['summer'], { form: 'dahlia', c: '#ff6f3c', leaf: '#4f8f3a', h: 0.8, v: ['#ff6f3c', '#f43f7a', '#f6c445', '#b23ad8'] }, { yield: _G_CUT(3, 24), lv: 3, attracts: ['peacock-butterfly'], blurb: 'Bold, bright and butterfly-approved.' }),
  _gP('snapdragon', 'Snapdragon', 'flower', 'common', 'fast', ['summer'], { form: 'spike-cup', c: '#f6c445', leaf: '#5a8f4a', h: 0.9, v: ['#f6c445', '#e2507a', '#f7f3ee', '#d9581f'] }, { yield: _G_CUT(3, 36), lv: 3, attracts: ['bumblebee'], blurb: 'Squeeze a flower and it opens its mouth.' }),
  _gP('michaelmas-daisy', 'Michaelmas daisy', 'flower', 'common', 'medium', ['autumn'], { form: 'daisy-cloud', c: '#9d7be0', c2: '#f4c430', leaf: '#5a7f4a', h: 0.9 }, { yield: _G_CUT(3, 36), lv: 3, unlock: { season: 'autumn' }, attracts: ['red-admiral'], blurb: 'A cloud of little purple stars at the end of the year.' }),
  _gP('hosta', 'Hosta', 'flower', 'common', 'fast', ['spring', 'summer'], { form: 'hosta', c: '#c9b8ec', leaf: '#4f8a64', h: 0.55, v: ['#4f8a64', '#8fb86a', '#6a8fa8'] }, { lv: 3, thirst: 20, attracts: ['snail'], blurb: 'Grown for its leaves: cool and calm in the shade.' }),
  _gP('christmas-rose', 'Christmas rose', 'flower', 'rare', 'slow', ['winter'], { form: 'flat', c: '#f5f0f7', c2: '#c7d36b', leaf: '#335f3e', h: 0.55, v: ['#f5f0f7', '#d998b8', '#5b2440'] }, { yield: _G_CUT(8, 72), lv: 6, unlock: { season: 'winter' }, blurb: 'Flowers in the snow, when nothing else dares.' }),
  _gP('camellia', 'Camellia', 'flower', 'rare', 'slow', ['winter', 'spring'], { form: 'rose-bush', c: '#e14b6b', leaf: '#2f5f3a', h: 1.3, v: ['#e14b6b', '#f8d2dc', '#fbf6f2'] }, { yield: _G_CUT(8, 72), lv: 8, blurb: 'Glossy leaves and perfect roses in late winter.' }),
  _gP('golden-sunflower', 'Golden sunflower', 'flower', 'legendary', 'medium', ['summer'], { form: 'sunflower', c: '#ffd34d', c2: '#a8641a', leaf: '#5d9a3a', h: 2.3 }, { yield: { n: [1, 1], regrow: 72, sell: 40 }, price: 0, unlock: { ach: 'streak-30' }, glow: 1, attracts: ['honeybee', 'goldfinch'], blurb: 'Earned with a month in a row. It shimmers when the sun hits it.' }),
  _gP('rainbow-tulip', 'Rainbow tulip', 'flower', 'epic', 'fast', ['spring'], { form: 'cup', c: '#e0393e', c2: '#4a6fe3', mix: ['#e0393e', '#f6c445', '#4a6fe3', '#8e5bc8', '#f28a1a', '#4fae5a'], leaf: '#4f8f4a', h: 0.85 }, { yield: _G_CUT(20, 48), price: 0, unlock: { ach: 'quest-perfect' }, blurb: 'Every colour at once: a perfect quest week grows one.' }),
  _gP('frost-rose', 'Frost rose', 'flower', 'epic', 'slow', ['winter'], { form: 'rose', c: '#cfe6fb', c2: '#ffffff', leaf: '#5f8fa0', h: 1.0 }, { yield: _G_CUT(22, 72), price: 0, unlock: { event: 'winter-lights' }, glow: 1, blurb: 'Icy petals that sparkle under the winter lights.' }),
  _gP('sunrise-rose', 'Sunrise rose', 'flower', 'epic', 'medium', ['all'], { form: 'rose', c: '#f7a24a', c2: '#f26b7a', leaf: '#3f7a3e', h: 1.0 }, { yield: _G_CUT(20, 48), price: 0, unlock: { ach: 'early-bird' }, blurb: 'For people who get things done before breakfast.' }),
  /* wildflowers */
  _gP('buttercup', 'Buttercup', 'wild', 'common', 'quick', ['spring', 'summer'], { form: 'cup-small', c: '#f7d417', leaf: '#5f9e4a', h: 0.45 }, { yield: _G_CUT(1, 24), price: 2, blurb: 'Hold one under your chin: do you like butter?' }),
  _gP('clover', 'Clover', 'wild', 'common', 'quick', 'all', { form: 'clover', c: '#e8a7c8', leaf: '#5b9c4a', h: 0.3, v: ['#e8a7c8', '#f6f3f0'] }, { yield: _G_CUT(1, 24), price: 2, thirst: 36, attracts: ['honeybee', 'bumblebee', 'rabbit'], blurb: 'The bees’ favourite snack, right in the lawn.' }),
  _gP('cowslip', 'Cowslip', 'wild', 'common', 'fast', ['spring'], { form: 'bell-cluster', c: '#f2cf3a', leaf: '#6b9e5a', h: 0.5 }, { yield: _G_CUT(2, 36), lv: 2, blurb: 'Nodding golden bells in the long grass.' }),
  _gP('oxeye-daisy', 'Oxeye daisy', 'wild', 'common', 'fast', ['summer'], { form: 'daisy-tall', c: '#fcfcf7', c2: '#f4c430', leaf: '#5a8f4a', h: 0.9 }, { yield: _G_CUT(2, 24), lv: 2, attracts: ['honeybee'], blurb: 'Moon daisies, glowing in the summer dusk.' }),
  _gP('red-campion', 'Red campion', 'wild', 'common', 'fast', ['spring', 'summer'], { form: 'star-small', c: '#e05a8a', leaf: '#5f8a4a', h: 0.8 }, { yield: _G_CUT(2, 36), lv: 3, blurb: 'Bright pink stars along every hedgerow.' }),
  _gP('cow-parsley', 'Cow parsley', 'wild', 'common', 'fast', ['spring'], { form: 'umbel', c: '#fbfbf2', leaf: '#6fae5a', h: 1.2 }, { yield: _G_CUT(2, 36), lv: 3, attracts: ['honeybee'], blurb: 'Queen Anne’s lace: froth along the lanes in May.' }),
  _gP('harebell', 'Harebell', 'wild', 'uncommon', 'medium', ['summer'], { form: 'bell-arch', c: '#8aa0e8', leaf: '#7a9e6a', h: 0.55 }, { yield: _G_CUT(4, 48), lv: 5, blurb: 'Delicate blue bells on stems as thin as hair.' }),
  _gP('bee-orchid', 'Bee orchid', 'wild', 'rare', 'slow', ['summer'], { form: 'orchid-spike', c: '#d79ad6', c2: '#7a4a2a', leaf: '#6a8f5a', h: 0.6 }, { yield: _G_CUT(12, 96), lv: 12, areas: ['meadow'], attracts: ['bumblebee'], blurb: 'A flower that dresses up as a bee. Only in the meadow.' }),
  _gP('primrose', 'Primrose', 'wild', 'common', 'quick', ['spring'], { form: 'flat', c: '#f8e58c', c2: '#f39c12', leaf: '#5a9a4a', h: 0.3, v: ['#f8e58c', '#e78ab3', '#f6f3ee'] }, { yield: _G_CUT(2, 36), blurb: 'The very first flower, as its name says.' }),
  _gP('thistle', 'Thistle', 'wild', 'common', 'medium', ['summer'], { form: 'thistle', c: '#a65fc6', leaf: '#7f9a7a', h: 1.1 }, { yield: _G_CUT(2, 48), lv: 4, thirst: 40, attracts: ['goldfinch', 'bumblebee'], blurb: 'Prickly, purple and the goldfinches’ favourite.' }),
  _gP('meadow-grass', 'Meadow grass', 'wild', 'common', 'quick', 'all', { form: 'grass', c: '#d4c27a', leaf: '#8aae5a', h: 0.9 }, { price: 1, thirst: 48, attracts: ['cabbage-white'], blurb: 'Long grass that ripples like water in the wind.' }),
  _gP('fern', 'Fern', 'wild', 'common', 'fast', 'all', { form: 'fern', leaf: '#3f8f4a', h: 0.7 }, { lv: 3, thirst: 20, attracts: ['snail'], blurb: 'Unfurls like a green question mark in the shade.' }),
  _gP('four-leaf-clover', 'Four-leaf clover', 'wild', 'epic', 'fast', 'all', { form: 'clover', c: '#4fb36a', leaf: '#2f8f4a', h: 0.32 }, { price: 0, unlock: { find: 1 }, thirst: 36, blurb: 'Found, never bought. Gardens with one find rare seeds more often.' }),
  /* (Phase 4) found only out on the isles (94-garden-zz-9sea-5isles.js): a seed a visit day, never sold */
  _gP('thrift', 'Thrift', 'wild', 'uncommon', 'medium', ['spring', 'summer'], { form: 'pompom', c: '#ec8ab4', c2: '#c8588a', leaf: '#6a8a5a', h: 0.32 }, { yield: _G_CUT(4, 48), price: 0, unlock: { find: 1 }, thirst: 48, attracts: ['bumblebee'], blurb: 'Sea pinks: a cushion of grassy leaves and pink pompoms. From the Seal Skerry.' }),
  _gP('samphire', 'Rock samphire', 'herb', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'frilly', c: '#c8d870', leaf: '#7aa05a', h: 0.4 }, { yield: { n: [2, 3], regrow: 36, sell: 5 }, price: 0, unlock: { find: 1 }, thirst: 60, blurb: 'Salty, green and crisp, from a crack in the Lantern Rock.' }),
  _gP('sea-campion', 'Sea campion', 'wild', 'uncommon', 'fast', ['spring', 'summer'], { form: 'star-small', c: '#f6f4ec', leaf: '#8aa88a', h: 0.4 }, { yield: _G_CUT(4, 36), price: 0, unlock: { find: 1 }, thirst: 48, blurb: 'White papery flowers in a blue-green cushion, from the top of the Bird Stack.' }),
  _gP('bell-heather', 'Bell heather', 'wild', 'uncommon', 'slow', ['summer', 'autumn'], { form: 'needle-bush', c: '#a8488a', leaf: '#4a6a3a', h: 0.5 }, { yield: _G_CUT(5, 48), price: 0, unlock: { find: 1 }, thirst: 60, attracts: ['honeybee', 'bumblebee'], blurb: 'Purple bells the bees cannot leave alone, from the Heather Holm.' }),
  _gP('mist-poppy', 'Mist poppy', 'flower', 'rare', 'fast', ['spring', 'summer', 'autumn'], { form: 'poppy', c: '#dfe4ea', c2: '#6a7a88', leaf: '#8a9aa0', h: 0.8 }, { yield: _G_CUT(10, 48), price: 0, unlock: { find: 1 }, blurb: 'Petals the colour of the fog, from the Mist Holm. Its flowers open widest on a misty morning.' }),
  /* herbs */
  _gP('basil', 'Basil', 'herb', 'common', 'fast', ['summer'], { form: 'leafy', leaf: '#3f9b3a', h: 0.5, v: ['#3f9b3a', '#5b2a5e'] }, { yield: { n: [2, 3], regrow: 24, sell: 3 }, blurb: 'Pinch the tops and it grows bushier.' }),
  _gP('mint', 'Mint', 'herb', 'common', 'quick', ['spring', 'summer'], { form: 'leafy', leaf: '#4fb36a', h: 0.45 }, { yield: { n: [2, 4], regrow: 18, sell: 2 }, price: 3, blurb: 'Grows like it has somewhere to be.' }),
  _gP('rosemary', 'Rosemary', 'herb', 'common', 'medium', 'all', { form: 'needle-bush', c: '#7aa0d8', leaf: '#5b7f5a', h: 0.8 }, { yield: { n: [2, 3], regrow: 36, sell: 3 }, thirst: 48, attracts: ['honeybee'], blurb: 'Evergreen, fragrant and in flower in winter.' }),
  _gP('thyme', 'Thyme', 'herb', 'common', 'fast', 'all', { form: 'mat', c: '#c49ad8', leaf: '#6f8f5a', h: 0.28 }, { yield: { n: [2, 3], regrow: 24, sell: 2 }, thirst: 48, attracts: ['honeybee'], blurb: 'A carpet of tiny leaves between the stones.' }),
  _gP('sage', 'Sage', 'herb', 'common', 'medium', ['summer'], { form: 'leafy-soft', c: '#9b7fd1', leaf: '#8fa58a', h: 0.6 }, { yield: { n: [2, 3], regrow: 30, sell: 3 }, lv: 2, blurb: 'Velvety grey leaves you want to stroke.' }),
  _gP('parsley', 'Parsley', 'herb', 'common', 'fast', 'all', { form: 'frilly', leaf: '#3c8f3c', h: 0.4 }, { yield: { n: [2, 3], regrow: 24, sell: 2 }, blurb: 'Curly, bright and on every plate.' }),
  _gP('chives', 'Chives', 'herb', 'common', 'quick', ['spring', 'summer'], { form: 'grass-flower', c: '#b77fd1', leaf: '#4f9e4a', h: 0.55 }, { yield: { n: [2, 3], regrow: 18, sell: 2 }, lv: 2, attracts: ['bumblebee'], blurb: 'Snip the leaves, leave the purple pompoms for the bees.' }),
  _gP('chamomile', 'Chamomile', 'herb', 'uncommon', 'fast', ['summer'], { form: 'daisy-small', c: '#fcfcf5', c2: '#f4c430', leaf: '#8aae5a', h: 0.45 }, { yield: { n: [2, 4], regrow: 24, sell: 4 }, lv: 3, blurb: 'Tiny daisies that become a sleepy cup of tea.' }),
  _gP('coriander', 'Coriander', 'herb', 'common', 'quick', ['spring', 'autumn'], { form: 'frilly', leaf: '#5aa64a', h: 0.45 }, { yield: { n: [2, 3], regrow: 24, sell: 2 }, lv: 2, blurb: 'Loved or not, it grows quickly either way.' }),
  /* vegetables */
  _gP('radish', 'Radish', 'veg', 'common', 'quick', ['spring', 'autumn'], { form: 'root', c: '#e0465a', leaf: '#4f9e4a', h: 0.35 }, { yield: { n: [1, 2], regrow: 0, sell: 3 }, price: 3, blurb: 'Seed to plate in no time at all.' }),
  _gP('carrot', 'Carrot', 'veg', 'common', 'fast', ['spring', 'summer', 'autumn'], { form: 'root-frilly', c: '#f28a1a', leaf: '#4fa64a', h: 0.45, v: ['#f28a1a', '#7b2a6e', '#f6d13a'] }, { yield: { n: [1, 2], regrow: 0, sell: 4 }, attracts: ['rabbit'], blurb: 'Feathery tops above, an orange surprise below.' }),
  _gP('lettuce', 'Lettuce', 'veg', 'common', 'fast', ['spring', 'summer'], { form: 'head', c: '#8bc34a', leaf: '#6fae3a', h: 0.35, v: ['#8bc34a', '#a33a4a'] }, { yield: { n: [1, 1], regrow: 0, sell: 4 }, thirst: 18, attracts: ['rabbit', 'snail'], blurb: 'Crisp, quick and a magnet for snails.' }),
  _gP('potato', 'Potato', 'veg', 'common', 'medium', ['spring', 'summer'], { form: 'bushy', c: '#c9a26a', c2: '#f4f0f7', leaf: '#4f7f3a', h: 0.6 }, { yield: { n: [2, 4], regrow: 0, sell: 3 }, blurb: 'Dig in: there are always more than you expect.' }),
  _gP('tomato', 'Tomato', 'veg', 'common', 'medium', ['summer'], { form: 'vine-fruit', c: '#e0392b', leaf: '#3f7a3a', h: 1.2, v: ['#e0392b', '#f6c445', '#f28a1a', '#6a2a2e'] }, { yield: { n: [2, 4], regrow: 36, sell: 4 }, thirst: 20, blurb: 'Warm from the vine is the only way.' }),
  _gP('pea', 'Pea', 'veg', 'common', 'fast', ['spring', 'summer'], { form: 'vine-pod', c: '#7cc35a', c2: '#f7f5f0', leaf: '#5aa64a', h: 1.0 }, { yield: { n: [2, 4], regrow: 24, sell: 2 }, blurb: 'Pods that pop, peas that never make it to the kitchen.' }),
  _gP('runner-bean', 'Runner bean', 'veg', 'common', 'medium', ['summer'], { form: 'pole', c: '#e2442b', c2: '#5d9e3c', leaf: '#4f8f3a', h: 1.8 }, { yield: { n: [2, 5], regrow: 24, sell: 2 }, lv: 2, blurb: 'Scarlet flowers up a wigwam of canes.' }),
  _gP('courgette', 'Courgette', 'veg', 'common', 'medium', ['summer'], { form: 'sprawl', c: '#2f7a31', c2: '#f7c331', leaf: '#4f8f3a', h: 0.6 }, { yield: { n: [1, 3], regrow: 30, sell: 3 }, lv: 2, blurb: 'Blink and it is a marrow.' }),
  _gP('pumpkin', 'Pumpkin', 'veg', 'uncommon', 'slow', ['autumn'], { form: 'pumpkin', c: '#ef7f1a', c2: '#f7c331', leaf: '#4f8f3a', h: 0.7, v: ['#ef7f1a', '#f2efe3', '#6f8f6a'] }, { yield: { n: [1, 1], regrow: 0, sell: 22 }, lv: 3, thirst: 20, blurb: 'Grow one big enough to sit on.' }),
  _gP('lantern-pumpkin', 'Lantern pumpkin', 'veg', 'epic', 'slow', ['autumn'], { form: 'pumpkin', c: '#f26a12', c2: '#ffd34d', leaf: '#3f7a3a', h: 0.75 }, { yield: { n: [1, 1], regrow: 0, sell: 45 }, price: 0, unlock: { event: 'halloween' }, glow: 1, blurb: 'Grows with a grin. Glows after dark during Trick or treat.' }),
  _gP('beetroot', 'Beetroot', 'veg', 'common', 'fast', ['summer', 'autumn'], { form: 'root', c: '#8e1d4c', leaf: '#5a8f3a', h: 0.45 }, { yield: { n: [1, 2], regrow: 0, sell: 3 }, lv: 2, blurb: 'Ruby roots with red-veined leaves.' }),
  _gP('onion', 'Onion', 'veg', 'common', 'medium', ['spring', 'summer'], { form: 'bulb', c: '#d9a066', leaf: '#6fae6a', h: 0.5, v: ['#d9a066', '#8e2a4c', '#f4efe2'] }, { yield: { n: [1, 2], regrow: 0, sell: 3 }, lv: 2, blurb: 'Layers upon layers, swelling in the sun.' }),
  _gP('garlic', 'Garlic', 'veg', 'common', 'slow', ['autumn', 'winter'], { form: 'bulb', c: '#f2ece0', leaf: '#7aae6a', h: 0.55 }, { yield: { n: [1, 3], regrow: 0, sell: 4 }, lv: 3, blurb: 'Plant a clove in autumn, lift a whole head in summer.' }),
  _gP('sweetcorn', 'Sweetcorn', 'veg', 'uncommon', 'slow', ['summer'], { form: 'stalk', c: '#f5d76e', c2: '#c9a26a', leaf: '#6fae4a', h: 2.0 }, { yield: { n: [1, 2], regrow: 48, sell: 6 }, lv: 4, blurb: 'Tall rustling stalks with golden cobs.' }),
  _gP('cabbage', 'Cabbage', 'veg', 'common', 'medium', ['autumn', 'winter'], { form: 'head', c: '#7da35b', leaf: '#5f8f4a', h: 0.45, v: ['#7da35b', '#7a3a7a'] }, { yield: { n: [1, 1], regrow: 0, sell: 5 }, lv: 3, attracts: ['cabbage-white'], blurb: 'Round and proud, with dew in its leaves.' }),
  _gP('kale', 'Kale', 'veg', 'common', 'medium', ['autumn', 'winter'], { form: 'frilly-tall', leaf: '#4b6d4a', h: 0.7, v: ['#4b6d4a', '#5e3a6a'] }, { yield: { n: [2, 3], regrow: 30, sell: 3 }, lv: 3, blurb: 'Gets sweeter after a frost.' }),
  _gP('leek', 'Leek', 'veg', 'common', 'slow', ['autumn', 'winter'], { form: 'leek', c: '#f1efe2', leaf: '#5f8f7a', h: 0.8 }, { yield: { n: [1, 1], regrow: 0, sell: 5 }, lv: 4, blurb: 'Stands tall through the winter.' }),
  _gP('chilli', 'Chilli', 'veg', 'uncommon', 'medium', ['summer'], { form: 'bush-fruit', c: '#d7261e', leaf: '#3f7a3a', h: 0.7, v: ['#d7261e', '#4f9e3a', '#f6c445', '#f28a1a'] }, { yield: { n: [2, 4], regrow: 36, sell: 5 }, lv: 5, blurb: 'Little lanterns of heat.' }),
  _gP('aubergine', 'Aubergine', 'veg', 'uncommon', 'slow', ['summer'], { form: 'bush-fruit', c: '#4a2a5e', c2: '#a68ad8', leaf: '#4f7a4a', h: 0.8 }, { yield: { n: [1, 2], regrow: 48, sell: 6 }, lv: 6, blurb: 'Glossy purple fruit under velvet leaves.' }),
  _gP('broccoli', 'Broccoli', 'veg', 'common', 'medium', ['spring', 'autumn'], { form: 'floret', c: '#3f7d3a', leaf: '#6a9a8a', h: 0.6 }, { yield: { n: [1, 1], regrow: 0, sell: 4 }, lv: 3, blurb: 'A tiny tree you can eat.' }),
  _gP('parsnip', 'Parsnip', 'veg', 'common', 'slow', ['autumn', 'winter'], { form: 'root-frilly', c: '#efe3c2', leaf: '#6fa64a', h: 0.5 }, { yield: { n: [1, 2], regrow: 0, sell: 4 }, lv: 4, blurb: 'Pale, sweet and best after the first frost.' }),
  _gP('squash', 'Butternut squash', 'veg', 'uncommon', 'slow', ['autumn'], { form: 'pumpkin', c: '#e8b46a', c2: '#f7c331', leaf: '#4f8f3a', h: 0.6 }, { yield: { n: [1, 2], regrow: 0, sell: 9 }, lv: 6, blurb: 'Keeps all winter on a sunny windowsill.' }),
  /* fruit */
  _gP('strawberry', 'Strawberry', 'fruit', 'common', 'fast', ['summer'], { form: 'low-fruit', c: '#e2273b', c2: '#fbfbf6', leaf: '#4f8f3a', h: 0.35 }, { yield: { n: [2, 4], regrow: 24, sell: 3 }, lv: 2, blurb: 'Pick them warm. Eat one on the way in.' }),
  _gP('raspberry', 'Raspberry', 'fruit', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'cane', c: '#d62e5b', leaf: '#5a8f4a', h: 1.2, v: ['#d62e5b', '#f6c445'] }, { yield: { n: [3, 5], regrow: 30, sell: 3 }, lv: 4, blurb: 'Canes heavy with soft red jewels.' }),
  _gP('blueberry', 'Blueberry', 'fruit', 'uncommon', 'medium', ['summer'], { form: 'berry-bush', c: '#4b5fb3', leaf: '#3f7a4a', h: 0.9 }, { yield: { n: [3, 5], regrow: 36, sell: 3 }, lv: 4, attracts: ['blackbird'], blurb: 'Dusty blue berries, and red leaves in autumn.' }),
  _gP('blackcurrant', 'Blackcurrant', 'fruit', 'common', 'medium', ['summer'], { form: 'berry-bush', c: '#2b2140', leaf: '#4f7f3a', h: 0.9 }, { yield: { n: [3, 5], regrow: 36, sell: 2 }, lv: 3, blurb: 'Strings of glossy black berries.' }),
  _gP('gooseberry', 'Gooseberry', 'fruit', 'common', 'medium', ['summer'], { form: 'berry-bush', c: '#a7c957', leaf: '#5a8f3a', h: 0.8, v: ['#a7c957', '#a3243a'] }, { yield: { n: [3, 5], regrow: 36, sell: 2 }, lv: 3, blurb: 'Hairy, tart and wonderful in a crumble.' }),
  _gP('rhubarb', 'Rhubarb', 'fruit', 'common', 'medium', ['spring'], { form: 'big-leaf', c: '#d04a5c', leaf: '#5c8f3a', h: 0.8 }, { yield: { n: [2, 3], regrow: 48, sell: 3 }, lv: 3, blurb: 'Pink stalks under umbrella leaves.' }),
  _gP('bramble', 'Bramble', 'fruit', 'common', 'medium', ['autumn'], { form: 'bramble', c: '#2a1f3d', c2: '#f7f0f4', leaf: '#3f6f3a', h: 1.0 }, { yield: { n: [3, 6], regrow: 36, sell: 2 }, lv: 3, attracts: ['red-admiral', 'blackbird'], blurb: 'Blackberrying season: purple fingers guaranteed.' }),
  _gP('grapevine', 'Grapevine', 'fruit', 'rare', 'slow', ['autumn'], { form: 'vine-grape', c: '#6d3a8c', leaf: '#5a8f3a', h: 1.4, v: ['#6d3a8c', '#b9cf5a'] }, { yield: { n: [2, 4], regrow: 72, sell: 9 }, lv: 8, blurb: 'Bunches of grapes on a sunny wall.' }),
  _gP('melon', 'Melon', 'fruit', 'rare', 'slow', ['summer'], { form: 'melon', c: '#f2c66b', c2: '#9fc35a', leaf: '#4f8f3a', h: 0.5 }, { yield: { n: [1, 1], regrow: 0, sell: 18 }, lv: 9, areas: ['greenhouse'], thirst: 18, blurb: 'Only in the greenhouse: a sweet, netted globe.' }),
  /* trees */
  _gP('heart-oak', 'The old oak', 'tree', 'legendary', 'ancient', 'all', { form: 'oak', c: '#8b5a2b', c2: '#c9a26a', leaf: '#4f8a3a', h: 3.4 }, { price: 0, unlock: { find: 1 }, fp: 2, special: 'heart', thirst: 0, attracts: ['tawny-owl', 'squirrel', 'wood-pigeon'], blurb: 'Your garden’s heart: it grows with everything you have ever finished.' }),
  _gP('apple', 'Apple tree', 'tree', 'uncommon', 'tree', ['spring', 'autumn'], { form: 'fruit-tree', c: '#d8343c', c2: '#f7d6e0', leaf: '#4f8f3a', h: 2.8, v: ['#d8343c', '#9fc35a', '#f2b33a'] }, { yield: { n: [3, 6], regrow: 72, sell: 3 }, fp: 2, lv: 5, attracts: ['blackbird', 'red-admiral'], blurb: 'Pink blossom in spring, apples by autumn.' }),
  _gP('pear', 'Pear tree', 'tree', 'uncommon', 'tree', ['spring', 'autumn'], { form: 'fruit-tree-tall', c: '#c9d14f', c2: '#fbf7f2', leaf: '#4f8a3a', h: 3.0 }, { yield: { n: [3, 5], regrow: 72, sell: 3 }, fp: 2, lv: 6, blurb: 'White blossom and buttery pears.' }),
  _gP('cherry', 'Cherry tree', 'tree', 'uncommon', 'tree', ['spring', 'summer'], { form: 'fruit-tree', c: '#a3172f', c2: '#f8c6d6', leaf: '#3f7a3a', h: 2.7 }, { yield: { n: [4, 8], regrow: 72, sell: 2 }, fp: 2, lv: 6, attracts: ['blackbird'], blurb: 'Race the blackbirds to the cherries.' }),
  _gP('plum', 'Plum tree', 'tree', 'uncommon', 'tree', ['spring', 'summer'], { form: 'fruit-tree', c: '#6b2d5c', c2: '#fbf3f6', leaf: '#4f7f3a', h: 2.6 }, { yield: { n: [3, 6], regrow: 72, sell: 3 }, fp: 2, lv: 7, attracts: ['red-admiral'], blurb: 'Dusky plums, a whole tree at once.' }),
  _gP('fig', 'Fig tree', 'tree', 'rare', 'tree', ['summer'], { form: 'fig', c: '#5c3a5e', leaf: '#4e7d3a', h: 2.0 }, { yield: { n: [2, 4], regrow: 72, sell: 6 }, lv: 8, blurb: 'Big hand-shaped leaves and honey-sweet figs.' }),
  _gP('lemon', 'Lemon tree', 'tree', 'rare', 'slow', 'all', { form: 'potted-tree', c: '#f6e049', c2: '#fbfbf6', leaf: '#3f7a3a', h: 1.6 }, { yield: { n: [2, 3], regrow: 72, sell: 6 }, lv: 9, areas: ['greenhouse', 'bed'], blurb: 'Flowers and fruit at the same time, all year.' }),
  _gP('olive', 'Olive tree', 'tree', 'rare', 'tree', 'all', { form: 'olive', c: '#5b6b2f', leaf: '#8a9a7a', h: 2.0 }, { yield: { n: [3, 6], regrow: 96, sell: 4 }, lv: 9, thirst: 96, blurb: 'Silver leaves and centuries of patience.' }),
  _gP('silver-birch', 'Silver birch', 'tree', 'common', 'tree', 'all', { form: 'birch', c: '#f1efe6', leaf: '#9cc55a', h: 3.0 }, { lv: 5, attracts: ['blue-tit'], blurb: 'White bark that glows in winter light.' }),
  _gP('maple', 'Maple', 'tree', 'uncommon', 'tree', ['autumn'], { form: 'round-tree', c: '#d9462b', leaf: '#4f8f3a', h: 3.0 }, { fp: 2, lv: 6, attracts: ['squirrel'], blurb: 'Green all summer, then fireworks in October.' }),
  _gP('japanese-maple', 'Japanese maple', 'tree', 'rare', 'tree', ['spring', 'autumn'], { form: 'lace-tree', c: '#b8283a', leaf: '#8f2a3a', h: 1.8, v: ['#b8283a', '#6fae4a'] }, { lv: 10, blurb: 'Lace-fine leaves the colour of wine.' }),
  _gP('willow', 'Weeping willow', 'tree', 'rare', 'ancient', 'all', { form: 'weeping', leaf: '#9cbf5a', c: '#7a5a3a', h: 3.2 }, { fp: 2, lv: 7, areas: ['pond', 'orchard', 'meadow'], thirst: 30, attracts: ['kingfisher'], blurb: 'Trails its fingers in the water. Happiest by the pond.' }),
  _gP('magnolia', 'Magnolia', 'tree', 'rare', 'tree', ['spring'], { form: 'blossom-tree', c: '#f6dce6', c2: '#c4507a', leaf: '#4f7f3a', h: 2.6 }, { fp: 2, lv: 10, blurb: 'Tulip-shaped flowers on bare branches.' }),
  _gP('sakura', 'Cherry blossom', 'tree', 'epic', 'tree', ['spring'], { form: 'blossom-tree', c: '#f7b6cc', c2: '#fbe3ec', leaf: '#5a8f4a', h: 2.8 }, { fp: 2, price: 0, unlock: { event: 'spring-bloom' }, blurb: 'A cloud of pink petals for a few precious weeks.' }),
  _gP('holly', 'Holly', 'tree', 'uncommon', 'slow', ['winter'], { form: 'cone-tree', c: '#d0202b', leaf: '#1f5b34', h: 1.6 }, { yield: { n: [2, 4], regrow: 72, sell: 3, item: 'holly sprigs' }, lv: 6, attracts: ['robin'], blurb: 'Red berries for the robins, and for the door.' }),
  _gP('hazel', 'Hazel', 'tree', 'common', 'tree', ['autumn'], { form: 'bush-tree', c: '#a8743a', c2: '#e8d36a', leaf: '#5f8f3a', h: 2.0 }, { yield: { n: [3, 6], regrow: 96, sell: 2, item: 'hazelnuts' }, lv: 5, attracts: ['squirrel'], blurb: 'Catkins in February, nuts for the squirrels in autumn.' }),
  _gP('fir', 'Fir tree', 'tree', 'uncommon', 'tree', ['winter'], { form: 'conifer', leaf: '#2d5a3c', c: '#e2442b', h: 2.6 }, { lv: 5, thirst: 72, attracts: ['blue-tit'], blurb: 'Evergreen. In December it puts on lights.' }),
  _gP('bonsai', 'Bonsai', 'tree', 'epic', 'ancient', 'all', { form: 'bonsai', c: '#5a3a2a', leaf: '#3f7a3a', h: 0.8 }, { price: 0, unlock: { ach: 'focus-hours-10' }, areas: ['greenhouse', 'bed'], blurb: 'Ten focused hours earn you a tiny, ancient tree.' }),
  /* succulents */
  _gP('aloe', 'Aloe vera', 'succulent', 'common', 'medium', 'all', { form: 'aloe', c: '#f28a3a', leaf: '#6aa57a', h: 0.6 }, { lv: 9, blurb: 'Plump spears full of soothing gel.' }),
  _gP('echeveria', 'Echeveria', 'succulent', 'common', 'medium', 'all', { form: 'rosette', c: '#e8a0a8', leaf: '#9fc3b0', h: 0.3, v: ['#9fc3b0', '#c3a6d8', '#b7d38a'] }, { lv: 2, blurb: 'A stone rose, blushing at the tips.' }),
  _gP('jade', 'Jade plant', 'succulent', 'common', 'slow', 'all', { form: 'jade', c: '#f7f0f4', leaf: '#4f8f5a', h: 0.7 }, { lv: 9, blurb: 'The money tree: lucky, they say.' }),
  _gP('barrel-cactus', 'Barrel cactus', 'succulent', 'uncommon', 'slow', 'all', { form: 'barrel', c: '#f05a7e', leaf: '#5a8f5a', h: 0.5 }, { lv: 9, thirst: 168, blurb: 'Round, spiny and crowned with flowers.' }),
  _gP('prickly-pear', 'Prickly pear', 'succulent', 'uncommon', 'slow', ['summer'], { form: 'pads', c: '#f4c430', c2: '#c2185b', leaf: '#6a9f5a', h: 0.9 }, { yield: { n: [1, 3], regrow: 72, sell: 6 }, lv: 10, thirst: 168, blurb: 'Paddles stacked on paddles, with jewel fruit.' }),
  _gP('saguaro', 'Saguaro', 'succulent', 'rare', 'ancient', 'all', { form: 'saguaro', c: '#fbfbf6', leaf: '#5f8f5a', h: 1.8 }, { lv: 11, areas: ['greenhouse'], thirst: 240, blurb: 'Arms up, as if it just finished something big.' }),
  _gP('string-of-pearls', 'String of pearls', 'succulent', 'uncommon', 'medium', 'all', { form: 'trailing', leaf: '#7fbf7a', h: 0.5 }, { lv: 9, blurb: 'Beads of green spilling over the pot.' }),
  _gP('zebra-haworthia', 'Zebra plant', 'succulent', 'common', 'slow', 'all', { form: 'spiky-rosette', c: '#f4f6f2', leaf: '#3f6e4a', h: 0.35 }, { lv: 9, blurb: 'Striped like a little zebra. Very hard to upset.' }),
  /* pond plants */
  _gP('water-lily', 'Water lily', 'water', 'uncommon', 'medium', ['summer'], { form: 'lily-pad', c: '#f7c5d8', c2: '#f6c445', leaf: '#3f8f5a', h: 0.3, v: ['#f7c5d8', '#fbfbf6', '#f6d34a', '#e0566e'] }, { yield: _G_CUT(6, 48), lv: 7, attracts: ['frog', 'dragonfly'], blurb: 'A frog’s favourite seat.' }),
  _gP('lotus', 'Lotus', 'water', 'rare', 'slow', ['summer'], { form: 'lotus', c: '#f49ac1', c2: '#f6d34a', leaf: '#4f9f6a', h: 0.9 }, { yield: _G_CUT(12, 72), lv: 9, attracts: ['dragonfly'], blurb: 'Rises clean from the mud, every single morning.' }),
  _gP('bulrush', 'Bulrush', 'water', 'common', 'fast', 'all', { form: 'reed', c: '#7a4b2a', leaf: '#7a9f4a', h: 1.4 }, { lv: 7, attracts: ['dragonfly', 'mallard'], blurb: 'Velvet sausages on sticks, rustling at the edge.' }),
  _gP('yellow-flag', 'Yellow flag iris', 'water', 'common', 'medium', ['spring', 'summer'], { form: 'iris', c: '#f5d02c', c2: '#7a4a2a', leaf: '#5a8f6a', h: 1.1 }, { yield: _G_CUT(4, 48), lv: 7, blurb: 'Golden flags waving at the water’s edge.' }),
  _gP('marsh-marigold', 'Marsh marigold', 'water', 'common', 'fast', ['spring'], { form: 'cup-small', c: '#f6c90e', leaf: '#3f7f4a', h: 0.4 }, { yield: _G_CUT(3, 36), lv: 7, blurb: 'Kingcups: gold coins in the shallows.' }),
  _gP('water-mint', 'Water mint', 'water', 'common', 'quick', 'all', { form: 'leafy', c: '#c7a6e0', leaf: '#4f9f6a', h: 0.35 }, { yield: { n: [2, 3], regrow: 18, sell: 2 }, lv: 7, blurb: 'Brush past it and the whole pond smells of mint.' }),
  _gP('papyrus', 'Papyrus', 'water', 'rare', 'medium', 'all', { form: 'papyrus', leaf: '#6fae4a', h: 1.6 }, { lv: 10, blurb: 'Green fireworks on tall stems.' }),
  _gP('pickerel-weed', 'Pickerel weed', 'water', 'uncommon', 'medium', ['summer'], { form: 'spike', c: '#6c7fd8', leaf: '#4f8f5a', h: 0.8 }, { yield: _G_CUT(4, 48), lv: 8, attracts: ['dragonfly', 'bumblebee'], blurb: 'Blue spikes above glossy hearts.' }),
  /* exotics */
  _gP('orchid', 'Moth orchid', 'exotic', 'rare', 'slow', 'all', { form: 'orchid', c: '#f2a7d8', c2: '#c4507a', leaf: '#3f7a4a', h: 0.8, v: ['#f2a7d8', '#fbfbf6', '#9b5bc8', '#f6d34a'] }, { yield: _G_CUT(14, 96), lv: 9, blurb: 'A spray of moths that never fly away.' }),
  _gP('bird-of-paradise', 'Bird of paradise', 'exotic', 'rare', 'slow', 'all', { form: 'bird-paradise', c: '#f68b1f', c2: '#3b5bdb', leaf: '#3f7a5a', h: 1.4 }, { yield: _G_CUT(16, 96), lv: 10, blurb: 'A flower that looks like a bird about to sing.' }),
  _gP('venus-flytrap', 'Venus flytrap', 'exotic', 'rare', 'medium', 'all', { form: 'flytrap', c: '#d94a3a', leaf: '#7fbf4a', h: 0.35 }, { lv: 9, thirst: 18, blurb: 'Snaps shut on anything that tickles it.' }),
  _gP('pitcher-plant', 'Pitcher plant', 'exotic', 'rare', 'slow', 'all', { form: 'pitcher', c: '#a3243a', c2: '#9fc35a', leaf: '#6f9f4a', h: 0.8 }, { lv: 11, blurb: 'Little jugs with lids, waiting for a visitor.' }),
  _gP('passion-flower', 'Passion flower', 'exotic', 'rare', 'slow', ['summer'], { form: 'passion', c: '#8f7be8', c2: '#f7f5f0', leaf: '#4f8f3a', h: 1.3 }, { yield: { n: [1, 3], regrow: 72, sell: 8, item: 'passion fruit' }, lv: 10, blurb: 'A flower like a clock face, then a fruit full of sunshine.' }),
  _gP('hibiscus', 'Hibiscus', 'exotic', 'uncommon', 'medium', 'all', { form: 'hibiscus', c: '#e8344e', c2: '#f6d34a', leaf: '#3f7a3a', h: 1.1, v: ['#e8344e', '#f39c12', '#f7c5d8', '#f6d34a'] }, { yield: _G_CUT(8, 48), lv: 9, blurb: 'Big tropical trumpets, one day each.' }),
  _gP('banana', 'Banana plant', 'exotic', 'rare', 'slow', 'all', { form: 'banana', c: '#f6e049', leaf: '#5aae4a', h: 2.2 }, { yield: { n: [3, 6], regrow: 120, sell: 5 }, lv: 11, thirst: 18, blurb: 'Leaves like flags, and a bunch of your own bananas.' }),
  _gP('moonflower', 'Moonflower', 'exotic', 'epic', 'medium', ['summer'], { form: 'moon-trumpet', c: '#f5f7ff', c2: '#d9e4ff', leaf: '#3f7a4a', h: 1.2 }, { yield: _G_CUT(20, 48), price: 0, unlock: { ach: 'night-owl' }, night: 1, glow: 1, attracts: ['moth'], blurb: 'For night owls: it opens only after dark, and glows.' }),
  _gP('glowcap', 'Glowcaps', 'exotic', 'epic', 'fast', ['autumn'], { form: 'mushroom', c: '#7ef0d0', c2: '#f4f0e6', leaf: '#6a5a4a', h: 0.35 }, { price: 0, unlock: { ribbon: 'night-garden' }, glow: 1, thirst: 18, areas: ['greenhouse', 'orchard', 'meadow'], blurb: 'A ring of mushrooms that glows softly at dusk.' }),
  _gP('titan-arum', 'Titan arum', 'exotic', 'legendary', 'ancient', 'all', { form: 'titan', c: '#7a1a3a', c2: '#e6d36a', leaf: '#4f7f3a', h: 2.4 }, { price: 0, unlock: { ribbon: 'master-gardener' }, special: 'rare-bloom', blurb: 'Blooms for two days every few weeks. People travel to see it.' }),
  /* after dark (94-garden-zz-afterdark-*.js): found, never sold */
  _gP('starbloom', 'Starbloom', 'flower', 'epic', 'medium', 'all', { form: 'star', c: '#d8c8ff', c2: '#fff4c8', leaf: '#4a6a5a', h: 0.8, v: ['#d8c8ff', '#c8d8ff', '#f4e0ff'] }, { yield: _G_CUT(14, 48), price: 0, unlock: { find: 1 }, night: 1, glow: 1, attracts: ['moth'], blurb: 'It grows where a star fell. From a seed of it, it grows in your own beds too, and glows all night.' }),
  /* (p1pockets) grown only in the work bed (94-garden-p1pockets-8workbed.js): its oldest blooms go to seed on a Monday. Found, never sold */
  _gP('quiet-poppy', 'Quiet poppy', 'flower', 'rare', 'medium', 'all', { form: 'poppy', c: '#d8889a', c2: '#3a2a3a', leaf: '#6a8c5a', h: 0.8, v: ['#d8889a', '#f0c8d0', '#b8687a'] }, { yield: _G_CUT(8, 48), price: 0, unlock: { find: 1 }, attracts: ['bumblebee'], blurb: 'A soft pink poppy that only grows from the work bed’s seed. It nods, and says nothing.' }),
  _gP('hush-aster', 'Hush aster', 'flower', 'rare', 'medium', 'all', { form: 'star', c: '#8a8ad8', c2: '#f4d060', leaf: '#5a7a5a', h: 0.75, v: ['#8a8ad8', '#b8a8e8', '#6a7ac8'] }, { yield: _G_CUT(8, 48), price: 0, unlock: { find: 1 }, attracts: ['peacock-butterfly'], blurb: 'Lavender-blue stars on a quiet stem. Grown from the work bed’s seed, nowhere else.' }),
  _gP('lamplight-daisy', 'Lamplight daisy', 'flower', 'rare', 'medium', 'all', { form: 'daisy', c: '#f8e8a8', c2: '#e8a030', leaf: '#5a8a4a', h: 0.6, v: ['#f8e8a8', '#fff4d0', '#f0d080'] }, { yield: _G_CUT(8, 48), price: 0, unlock: { find: 1 }, glow: 1, attracts: ['moth'], blurb: 'A daisy the colour of a lit window. It comes only from the work bed, and it glows a little after dark.' }),
  _gP('field-mushroom', 'Field mushroom', 'veg', 'uncommon', 'fast', ['summer', 'autumn'], { form: 'mushroom', c: '#f2eadc', c2: '#a87a6a', leaf: '#6a5a4a', h: 0.3 }, { yield: { n: [1, 2], regrow: 0, sell: 4 }, price: 0, unlock: { find: 1 }, blurb: 'Under the trees the morning after rain. For the pot.' }),
  /* Fields, high ground, wet ground, under glass (team GROW, 4.0). soil: the ground it loves (gardenSoilKind); field: 1 = a whole field of it looks right. Prices and levels: GARDEN_PACE. */
  _gP('wheat', 'Wheat', 'veg', 'common', 'medium', ['summer', 'autumn'], { form: 'grass', c: '#dcb255', leaf: '#7f9a4a', h: 0.9 }, { yield: { n: [2, 4], regrow: 0, sell: 3 }, price: 3, soil: 'loam', field: 1, thirst: 40, blurb: 'Green all spring, then one morning the whole field is gold.' }),
  _gP('barley', 'Winter barley', 'veg', 'common', 'medium', ['winter', 'spring', 'summer'], { form: 'grass', c: '#e3cd8a', leaf: '#8aa35a', h: 0.8 }, { yield: { n: [2, 4], regrow: 0, sell: 3 }, price: 3, soil: 'loam', field: 1, thirst: 44, blurb: 'Stands through the snow, bows its whiskers when it is ready. For beer.' }),
  _gP('rice', 'Rice', 'veg', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'grass', c: '#d8c06a', leaf: '#6fa04a', h: 0.65 }, { yield: { n: [3, 5], regrow: 0, sell: 4 }, soil: 'delta', field: 1, thirst: 14, blurb: 'Wants its feet wet. The low ground by the river is made for it.' }),
  _gP('hops', 'Hops', 'veg', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'pole', c: '#b9cf7a', c2: '#b9cf7a', leaf: '#4f8a3a', h: 2.1 }, { yield: { n: [3, 6], regrow: 48, sell: 4 }, soil: 'loam', field: 1, blurb: 'Climbs a hand a day. The cones smell green, bitter and slightly of sleep.' }),
  _gP('flax', 'Flax', 'veg', 'uncommon', 'fast', ['spring', 'summer'], { form: 'star-small', c: '#7aa6e6', c2: '#c9a45a', leaf: '#7fa06a', h: 0.7, v: ['#7aa6e6', '#f2f4f8'] }, { yield: { n: [2, 3], regrow: 0, sell: 5 }, soil: 'loam', field: 1, attracts: ['honeybee'], blurb: 'A blue field in the morning. By evening the petals are on the ground.' }),
  _gP('asparagus', 'Asparagus', 'veg', 'uncommon', 'slow', ['spring', 'summer'], { form: 'leek', c: '#efe8d0', leaf: '#86a85a', h: 0.55 }, { yield: { n: [3, 5], regrow: 40, sell: 5 }, soil: 'sand', blurb: 'Comes up overnight. Miss a day and it is a fern.' }),
  _gP('sea-kale', 'Sea kale', 'veg', 'uncommon', 'medium', ['winter', 'spring', 'summer'], { form: 'head', c: '#a9bcb4', leaf: '#7f9fa0', h: 0.5 }, { yield: { n: [1, 3], regrow: 48, sell: 6 }, soil: 'sand', thirst: 60, blurb: 'Grows where the salt wind kills everything else, and flowers about it.' }),
  _gP('watercress', 'Watercress', 'veg', 'common', 'quick', 'all', { form: 'mat', c: '#fbfbf4', leaf: '#3f8a4a', h: 0.25 }, { yield: { n: [2, 4], regrow: 16, sell: 2 }, soil: 'delta', field: 1, thirst: 14, blurb: 'Peppery, and cold as the stream. Even in January.' }),
  _gP('velvet-shank', 'Velvet shank', 'veg', 'uncommon', 'fast', ['autumn', 'winter'], { form: 'mushroom', c: '#e08a2e', c2: '#5a3a2a', leaf: '#6a5a4a', h: 0.35 }, { yield: { n: [2, 4], regrow: 36, sell: 5 }, soil: 'woodland', thirst: 60, blurb: 'The mushroom that waits for the frost. It thaws, and carries on.' }),
  _gP('wild-garlic', 'Wild garlic', 'herb', 'common', 'fast', ['winter', 'spring'], { form: 'umbel', c: '#fbfcf6', leaf: '#4a8f4a', h: 0.4 }, { yield: { n: [2, 3], regrow: 30, sell: 2 }, soil: 'woodland', field: 1, attracts: ['bumblebee'], blurb: 'You smell the wood before you see it.' }),
  _gP('saffron', 'Saffron', 'herb', 'rare', 'slow', ['autumn', 'winter'], { form: 'goblet', c: '#8f6ad0', c2: '#e2501e', leaf: '#5f8a5a', h: 0.3 }, { yield: { n: [1, 2], regrow: 72, sell: 24 }, soil: 'slope', field: 1, thirst: 60, attracts: ['honeybee'], blurb: 'Three red threads in each flower, worth more than the field they stand in.' }),
  _gP('edelweiss', 'Edelweiss', 'wild', 'rare', 'medium', ['summer', 'autumn'], { form: 'star', c: '#f1efe2', c2: '#e6cf6a', leaf: '#93a68c', h: 0.35 }, { yield: _G_CUT(12, 72), soil: 'alpine', thirst: 72, blurb: 'Wears a wool coat all summer. Sensible, up there.' }),
  _gP('gentian', 'Gentian', 'wild', 'rare', 'medium', ['spring', 'summer'], { form: 'trumpet', c: '#2f4fc8', c2: '#1f2f86', leaf: '#4f8a5a', h: 0.28, v: ['#2f4fc8', '#5a7ae0', '#f0f2fb'] }, { yield: _G_CUT(9, 60), soil: 'alpine', thirst: 48, attracts: ['bumblebee'], blurb: 'The bluest thing on the mountain, sky included.' }),
  _gP('arnica', 'Arnica', 'herb', 'uncommon', 'medium', ['summer'], { form: 'daisy', c: '#f2b01e', c2: '#d98a12', leaf: '#6a9a4a', h: 0.55 }, { yield: { n: [1, 3], regrow: 48, sell: 6 }, soil: 'alpine', thirst: 48, attracts: ['honeybee'], blurb: 'For bruises, and for the walk back down.' }),
  _gP('bilberry', 'Bilberry', 'fruit', 'uncommon', 'medium', ['summer', 'autumn'], { form: 'berry-bush', c: '#3a3f78', leaf: '#5a9048', h: 0.35 }, { yield: { n: [2, 4], regrow: 48, sell: 5 }, soil: 'alpine', field: 1, blurb: 'Low, dark and worth kneeling for. Nobody comes home with clean hands.' }),
  _gP('juniper', 'Juniper', 'fruit', 'uncommon', 'slow', ['autumn', 'winter'], { form: 'needle-bush', c: '#3f5480', leaf: '#5f8878', h: 0.7 }, { yield: { n: [2, 4], regrow: 60, sell: 6 }, soil: 'alpine', thirst: 96, attracts: ['robin'], blurb: 'Two winters to ripen a berry. It is in no hurry, and neither is gin.' }),
  _gP('pineapple', 'Pineapple', 'exotic', 'rare', 'slow', 'all', { form: 'spiky-rosette', c: '#d99a2e', c2: '#7a5a2a', leaf: '#5f8f7a', h: 0.8 }, { yield: { n: [1, 1], regrow: 96, sell: 18 }, thirst: 60, blurb: 'One plant, one fruit, one very proud gardener.' }),
  _gP('coffee', 'Coffee', 'exotic', 'rare', 'slow', 'all', { form: 'berry-bush', c: '#b8262a', c2: '#fbf8f0', leaf: '#2f6a3a', h: 1.1 }, { yield: { n: [3, 6], regrow: 72, sell: 7 }, thirst: 24, blurb: 'Flowers like jasmine, berries like cherries, and then it keeps you up.' }),
]);
const _GD_PLANT = new Map(GARDEN_PLANTS.map(p => [p.id, p]));

/* ---------- decorations ----------
   _gD(id, name, cat, more): w, h (footprint, default 1 x 1), layer 'ground' (paths: under everything, no plants on
   top) or 'object', price, lv, unlock {season | event | ach | ribbon | find}, rot (can face 4 ways), v (styles),
   effect {kind, ...} (94-garden-1core.js applies it), areas (only there), look {c, c2, h}, blurb. */
function _gD(id, name, cat, more) {
  const r = Object.assign({ id, name, cat, w: 1, h: 1, layer: 'object', price: 10, lv: 1 }, more || {});
  r.price = _gdUp(r.price);
  r.look = _gdF(Object.assign({ h: 0.6 }, r.look || {}));
  if (r.effect) r.effect = _gdF(r.effect);
  if (r.unlock) r.unlock = _gdF(r.unlock);
  if (r.areas) r.areas = _gdF(r.areas);
  return r;
}
/** Things for indoors (your own house, 94-garden-house-*.js): [id, name, price, more] rows of cat 'home'. */
function _gdHouseRows(rows) { return rows.map(([id, name, price, more]) => _gD(id, name, 'home', Object.assign({ indoor: 1, price }, more))); }
const GARDEN_DECOR_CATS = _gdF({
  path: _gdF({ label: 'Paths', icon: 'footprints' }), fence: _gdF({ label: 'Fences and hedges', icon: 'fence' }),
  seat: _gdF({ label: 'Seats', icon: 'armchair' }), water: _gdF({ label: 'Water', icon: 'droplets' }),
  light: _gdF({ label: 'Lights', icon: 'lamp' }), structure: _gdF({ label: 'Structures', icon: 'warehouse' }),
  wildlife: _gdF({ label: 'Wildlife homes', icon: 'bird' }), ornament: _gdF({ label: 'Ornaments', icon: 'sparkles' }),
  planter: _gdF({ label: 'Pots and planters', icon: 'flower-2' }), seasonal: _gdF({ label: 'Seasonal', icon: 'calendar-heart' }),
  angling: _gdF({ label: 'Angling and bugs', icon: 'fish' }),
  home: _gdF({ label: 'Home', icon: 'armchair' }),   // for indoors, your own house (94-garden-house-*.js)
});
const GARDEN_DECOR_CAT_ORDER = _gdF(['path', 'fence', 'seat', 'water', 'light', 'structure', 'wildlife', 'angling', 'ornament', 'planter', 'seasonal', 'home']);
const GARDEN_DECOR = _gdRows([
  /* paths (ground layer) */
  _gD('stepping-stones', 'Stepping stones', 'path', { layer: 'ground', price: 2, look: { c: '#b9b2a4', c2: '#8f877a', h: 0 }, blurb: 'Hop from one to the next.' }),
  _gD('gravel-path', 'Gravel path', 'path', { layer: 'ground', price: 1, look: { c: '#d6cdb8', c2: '#b0a58c', h: 0 }, blurb: 'Crunches nicely underfoot.' }),
  _gD('brick-path', 'Brick path', 'path', { layer: 'ground', price: 3, lv: 2, look: { c: '#b5573a', c2: '#8a3f2a', h: 0 }, v: 2, blurb: 'Herringbone or basket weave.' }),
  _gD('flagstones', 'Flagstones', 'path', { layer: 'ground', price: 3, lv: 3, look: { c: '#c7c2b8', c2: '#9d968a', h: 0 }, blurb: 'Big calm slabs of stone.' }),
  _gD('moss-stones', 'Mossy stones', 'path', { layer: 'ground', price: 4, lv: 8, look: { c: '#a9a99a', c2: '#6f9a4a', h: 0 }, blurb: 'Old stones with green velvet in the cracks.' }),
  _gD('boardwalk', 'Boardwalk', 'path', { layer: 'ground', price: 4, lv: 7, look: { c: '#a87c4f', c2: '#7a5636', h: 0 }, rot: 1, blurb: 'Walk right over the water.' }),
  _gD('mosaic-path', 'Mosaic tiles', 'path', { layer: 'ground', price: 8, lv: 12, look: { c: '#3a7fc4', c2: '#f2b33a', h: 0 }, v: 3, blurb: 'Tiny tiles, hand set, in a sunburst.' }),
  /* fences and hedges */
  _gD('picket-fence', 'Picket fence', 'fence', { price: 4, rot: 1, look: { c: '#f4f1ea', c2: '#cfc8b8', h: 0.55 }, v: 3, blurb: 'White, blue or sage: a cottage classic.' }),
  _gD('wattle-fence', 'Woven willow fence', 'fence', { price: 5, lv: 3, rot: 1, look: { c: '#9a7448', c2: '#6f5232', h: 0.55 }, blurb: 'Hand-woven hazel and willow.' }),
  _gD('box-hedge', 'Box hedge', 'fence', { price: 6, lv: 2, rot: 1, look: { c: '#3f7a3a', c2: '#2f5f2e', h: 0.5 }, effect: { kind: 'hedge' }, attracts: ['wren'], blurb: 'Neat and green. A wren may move in.' }),
  _gD('stone-wall', 'Dry stone wall', 'fence', { price: 6, lv: 5, rot: 1, look: { c: '#b0a898', c2: '#8a8274', h: 0.45 }, blurb: 'Not a drop of mortar, and it will outlast us all.' }),
  _gD('iron-railings', 'Iron railings', 'fence', { price: 8, lv: 8, rot: 1, look: { c: '#2f3438', c2: '#5a6066', h: 0.7 }, blurb: 'Curly tops and a fresh coat of paint.' }),
  _gD('bamboo-screen', 'Bamboo screen', 'fence', { price: 7, lv: 10, rot: 1, look: { c: '#c9b36a', c2: '#8f7a3a', h: 0.85 }, blurb: 'A rustling wall for a quiet corner.' }),
  /* seats */
  _gD('bench', 'Garden bench', 'seat', { w: 2, price: 30, rot: 1, look: { c: '#9a6a3a', c2: '#6f4a28', h: 0.6 }, v: 3, effect: { kind: 'sit' }, blurb: 'Sit a while. Everything here can wait.' }),
  _gD('stone-bench', 'Stone bench', 'seat', { w: 2, price: 45, lv: 6, rot: 1, look: { c: '#c7c2b8', c2: '#9d968a', h: 0.5 }, effect: { kind: 'sit' }, blurb: 'Warm from the sun by afternoon.' }),
  _gD('swing-seat', 'Swing seat', 'seat', { w: 2, price: 90, lv: 8, look: { c: '#f4f1ea', c2: '#7a9fb8', h: 1.3 }, effect: { kind: 'sit' }, blurb: 'Rock gently. Think of nothing.' }),
  _gD('hammock', 'Hammock', 'seat', { w: 2, price: 70, lv: 10, look: { c: '#e8b46a', c2: '#c4507a', h: 0.9 }, v: 3, effect: { kind: 'sit' }, blurb: 'For long summer afternoons.' }),
  _gD('deckchair', 'Deckchair', 'seat', { price: 18, lv: 3, rot: 1, look: { c: '#e04a3a', c2: '#f4f1ea', h: 0.6 }, v: 4, effect: { kind: 'sit' }, blurb: 'Striped like a seaside holiday.' }),
  _gD('picnic-blanket', 'Picnic blanket', 'seat', { w: 2, price: 15, lv: 4, look: { c: '#d83a3a', c2: '#f4f1ea', h: 0.1 }, v: 3, effect: { kind: 'sit' }, blurb: 'Gingham, sandwiches, no plans.' }),
  _gD('bistro-set', 'Bistro table and chairs', 'seat', { w: 2, price: 55, lv: 5, look: { c: '#3f6fa8', c2: '#2f3438', h: 0.7 }, v: 3, effect: { kind: 'sit' }, blurb: 'Coffee for two among the flowers.' }),
  /* water */
  _gD('bird-bath', 'Bird bath', 'water', { price: 30, lv: 2, look: { c: '#c7c2b8', c2: '#7fb3d8', h: 0.75 }, effect: { kind: 'birds' }, blurb: 'Splashing robins guaranteed.' }),
  _gD('fountain', 'Tiered fountain', 'water', { w: 2, h: 2, price: 160, lv: 9, look: { c: '#d3cec4', c2: '#7fb3d8', h: 1.4 }, effect: { kind: 'birds' }, blurb: 'The sound of water in the middle of everything.' }),
  _gD('water-pump', 'Water pump', 'water', { price: 40, lv: 4, look: { c: '#3f6f5a', c2: '#2f3438', h: 0.9 }, effect: { kind: 'can', n: 2 }, blurb: 'An old cast-iron pump: two more cans a day.' }),
  _gD('water-butt', 'Water butt', 'water', { price: 35, lv: 3, look: { c: '#4f6f3a', c2: '#3a4f2a', h: 0.8 }, effect: { kind: 'can', n: 4 }, blurb: 'Catches the rain: four more cans a day.' }),
  _gD('sprinkler', 'Sprinkler', 'water', { price: 50, lv: 5, look: { c: '#e8c33a', c2: '#7fb3d8', h: 0.35 }, effect: { kind: 'sprinkler', r: 1 }, blurb: 'Waters the eight cells around it every morning.' }),
  _gD('mini-pond', 'Little pond', 'water', { w: 2, h: 2, price: 80, lv: 4, look: { c: '#5f9fc4', c2: '#a9a99a', h: 0.1 }, effect: { kind: 'pond' }, attracts: ['frog', 'dragonfly'], blurb: 'Small, but the frogs do not mind.' }),
  _gD('wishing-well', 'Wishing well', 'water', { w: 2, h: 2, price: 150, lv: 11, look: { c: '#a9a29a', c2: '#8a5a3a', h: 1.4 }, effect: { kind: 'wish' }, blurb: 'Toss a coin once a day. Sometimes a seed comes back up.' }),
  /* lights */
  _gD('lantern', 'Lantern', 'light', { price: 20, lv: 3, look: { c: '#2f3438', c2: '#ffd36a', h: 0.8 }, v: 2, effect: { kind: 'light' }, blurb: 'A warm glow by the path at dusk.' }),
  _gD('string-lights', 'String lights', 'light', { w: 2, price: 35, lv: 4, look: { c: '#3a3a3a', c2: '#ffe08a', h: 1.2 }, v: 3, effect: { kind: 'light' }, blurb: 'Fairy lights strung between two posts.' }),
  _gD('solar-lights', 'Solar stake lights', 'light', { price: 12, lv: 2, look: { c: '#3a3f44', c2: '#e8f4ff', h: 0.35 }, effect: { kind: 'light' }, blurb: 'Soak up the sun, glow all night.' }),
  _gD('fire-pit', 'Fire pit', 'light', { w: 2, h: 2, price: 70, lv: 7, look: { c: '#5a5f64', c2: '#ff8a3a', h: 0.4 }, effect: { kind: 'light' }, blurb: 'Crackle, glow and marshmallows.' }),
  _gD('toadstool-lamps', 'Toadstool lamps', 'light', { price: 30, lv: 9, look: { c: '#e04a3a', c2: '#fff1c8', h: 0.4 }, effect: { kind: 'light' }, blurb: 'Red caps with white spots, lit from inside.' }),
  _gD('paper-lanterns', 'Paper lanterns', 'light', { w: 2, price: 50, lv: 12, look: { c: '#f2a7c8', c2: '#ffd36a', h: 1.3 }, v: 3, effect: { kind: 'light' }, blurb: 'Soft round moons hung on a line.' }),
  /* structures */
  _gD('rose-arch', 'Rose arch', 'structure', { w: 2, price: 70, lv: 5, look: { c: '#f4f1ea', c2: '#d2283c', h: 1.7 }, v: 3, blurb: 'Walk under roses every day.' }),
  _gD('pergola', 'Pergola', 'structure', { w: 2, h: 2, price: 140, lv: 9, look: { c: '#a87c4f', c2: '#6fae4a', h: 1.8 }, blurb: 'Dappled shade under trailing vines.' }),
  _gD('gazebo', 'Gazebo', 'structure', { w: 2, h: 2, price: 260, lv: 13, look: { c: '#f4f1ea', c2: '#5a7f9a', h: 2.0 }, effect: { kind: 'sit' }, blurb: 'Tea in the rain, dry and happy.' }),
  _gD('potting-shed', 'Potting shed', 'structure', { w: 2, h: 2, price: 180, lv: 6, look: { c: '#6f8f6a', c2: '#a87c4f', h: 1.6 }, v: 3, effect: { kind: 'shed' }, blurb: 'Seed trays, string and a radio. Seeds keep sprouting in here.' }),
  _gD('cold-frame', 'Cold frame', 'structure', { w: 2, price: 60, lv: 6, look: { c: '#a87c4f', c2: '#cfe6f2', h: 0.45 }, effect: { kind: 'cold', r: 1 }, blurb: 'Plants beside it grow as if it were their season.' }),
  _gD('obelisk', 'Plant obelisk', 'structure', { price: 20, lv: 4, look: { c: '#3f5a4a', c2: '#2f3438', h: 1.4 }, blurb: 'Something for the sweet peas to climb.' }),
  _gD('windmill', 'Garden windmill', 'structure', { price: 30, lv: 4, look: { c: '#f4f1ea', c2: '#d83a3a', h: 1.2 }, v: 2, blurb: 'Turns with every breath of wind.' }),
  _gD('weather-vane', 'Weather vane', 'structure', { price: 45, lv: 8, look: { c: '#2f3438', c2: '#c98a12', h: 1.5 }, blurb: 'A cockerel that always knows where the wind is.' }),
  _gD('sundial', 'Sundial', 'structure', { price: 60, lv: 7, look: { c: '#c7c2b8', c2: '#c98a12', h: 0.7 }, blurb: 'Counts only the sunny hours.' }),
  _gD('dovecote', 'Dovecote', 'structure', { price: 200, lv: 14, look: { c: '#f4f1ea', c2: '#7a5636', h: 1.8 }, attracts: ['wood-pigeon'], blurb: 'A tower of little doors, and soft cooing.' }),
  _gD('wheelbarrow', 'Wheelbarrow', 'structure', { price: 25, lv: 2, rot: 1, look: { c: '#3f7a5a', c2: '#a87c4f', h: 0.5 }, v: 2, blurb: 'Full of flowers, for once.' }),
  /* wildlife homes */
  _gD('bird-feeder', 'Bird feeder', 'wildlife', { price: 20, lv: 2, look: { c: '#a87c4f', c2: '#e8c33a', h: 1.1 }, effect: { kind: 'birds' }, blurb: 'Seeds and suet: the robins will visit.' }),
  _gD('bird-box', 'Bird box', 'wildlife', { price: 25, lv: 3, look: { c: '#8a6a4a', c2: '#3f6f5a', h: 1.2 }, effect: { kind: 'birds' }, attracts: ['blue-tit', 'wren'], blurb: 'A blue tit family may move in.' }),
  _gD('bug-hotel', 'Bug hotel', 'wildlife', { price: 30, lv: 4, look: { c: '#a87c4f', c2: '#c9a26a', h: 0.9 }, effect: { kind: 'bugs' }, attracts: ['ladybird', 'honeybee'], blurb: 'Five stars from the ladybirds.' }),
  _gD('hedgehog-house', 'Hedgehog house', 'wildlife', { price: 35, lv: 5, look: { c: '#7a5636', c2: '#c9a26a', h: 0.45 }, effect: { kind: 'hedgehog' }, attracts: ['hedgehog'], blurb: 'A snug dome for a prickly guest.' }),
  _gD('beehive', 'Beehive', 'wildlife', { price: 90, lv: 6, look: { c: '#f4f1ea', c2: '#e8c33a', h: 0.9 }, effect: { kind: 'hive' }, attracts: ['honeybee'], blurb: 'Honey every two days while three flowers bloom.' }),
  _gD('compost-bin', 'Compost bin', 'wildlife', { price: 40, lv: 3, look: { c: '#3f5a3a', c2: '#6f5232', h: 0.8 }, effect: { kind: 'compost' }, attracts: ['blackbird'], blurb: 'Peelings in, compost out: one a day.' }),
  /* 2.22: angling and bug catching: these show what you have caught (94-garden-fish-1world.js) */
  _gD('aquarium', 'Aquarium', 'angling', { w: 2, price: 90, lv: 2, look: { c: '#7fb8d8', c2: '#4a8ab0', h: 1.1 }, effect: { kind: 'show', what: 'fish' }, blurb: 'Your best catches, swimming. Friends see it when they visit.' }),
  _gD('bug-case', 'Bug case', 'angling', { price: 60, lv: 2, look: { c: '#a87c4f', c2: '#efe3c4', h: 1.0 }, effect: { kind: 'show', what: 'bugs' }, blurb: 'Nine of your bugs, pinned under glass.' }),
  _gD('trophy-board', 'Trophy board', 'angling', { w: 2, price: 75, lv: 3, look: { c: '#8a5a34', c2: '#e8c24a', h: 1.0 }, effect: { kind: 'show', what: 'trophy' }, blurb: 'Your three biggest fish, mounted with brass plates.' }),
  _gD('fish-weathervane', 'Fish weathervane', 'angling', { price: 40, lv: 3, look: { c: '#7a8288', c2: '#e8a83a', h: 1.4 }, blurb: 'Always points at the best fishing.' }),
  _gD('bait-bucket', 'Bait bucket', 'angling', { price: 12, lv: 1, look: { c: '#7a8288', c2: '#2f6a98', h: 0.5 }, blurb: 'A bucket with a minnow that is not going anywhere.' }),
  /* ornaments */
  _gD('gnome', 'Garden gnome', 'ornament', { price: 25, lv: 2, look: { c: '#d83a3a', c2: '#3f6fa8', h: 0.6 }, v: 4, effect: { kind: 'luck' }, blurb: 'Waving, fishing, napping or reading. Gnomes bring luck.' }),
  _gD('scarecrow', 'Scarecrow', 'ornament', { price: 40, lv: 3, look: { c: '#c9a26a', c2: '#3f6fa8', h: 1.5 }, effect: { kind: 'scare', r: 2 }, blurb: 'Guards the veg patch: a little extra at harvest nearby.' }),
  _gD('stone-frog', 'Stone frog', 'ornament', { price: 18, lv: 3, look: { c: '#8a9a7a', c2: '#5f6f4f', h: 0.3 }, blurb: 'Never hops, always smiles.' }),
  _gD('stone-owl', 'Stone owl', 'ornament', { price: 28, lv: 6, look: { c: '#a9a29a', c2: '#7a7268', h: 0.6 }, blurb: 'Watches the garden all night.' }),
  _gD('flamingo', 'Pink flamingo', 'ornament', { price: 22, lv: 5, look: { c: '#f27aa8', c2: '#2f3438', h: 0.9 }, blurb: 'Gloriously out of place.' }),
  _gD('topiary-peacock', 'Topiary peacock', 'ornament', { price: 120, lv: 10, look: { c: '#3f7a3a', c2: '#2f5f2e', h: 1.3 }, blurb: 'Years of careful snipping, in one proud bird.' }),
  _gD('hare-statue', 'Stone hare', 'ornament', { price: 150, lv: 12, look: { c: '#c7c2b8', c2: '#9d968a', h: 1.0 }, blurb: 'Gazing at the moon, whatever the hour.' }),
  _gD('gazing-ball', 'Gazing ball', 'ornament', { price: 50, lv: 8, look: { c: '#5aa0d8', c2: '#c7c2b8', h: 0.7 }, v: 3, blurb: 'The whole garden, curved into one shiny ball.' }),
  _gD('wind-chimes', 'Wind chimes', 'ornament', { price: 25, lv: 5, look: { c: '#c98a12', c2: '#a87c4f', h: 1.3 }, blurb: 'The breeze, made audible.' }),
  _gD('signpost', 'Signpost', 'ornament', { price: 10, rot: 1, look: { c: '#a87c4f', c2: '#f4f1ea', h: 1.1 }, blurb: 'This way to the vegetables.' }),
  _gD('welcome-sign', 'Welcome sign', 'ornament', { price: 12, lv: 2, look: { c: '#a87c4f', c2: '#f2a7c8', h: 0.8 }, blurb: 'A little hand-painted hello.' }),
  _gD('letterbox', 'Letterbox post', 'ornament', { price: 20, lv: 4, look: { c: '#d83a3a', c2: '#2f3438', h: 1.0 }, v: 3, blurb: 'For seed catalogues and postcards.' }),
  /* pots and planters */
  _gD('terracotta-pots', 'Terracotta pots', 'planter', { price: 8, look: { c: '#c8693a', c2: '#e88a5a', h: 0.45 }, v: 3, blurb: 'A cluster of pots with herbs spilling out.' }),
  _gD('hanging-basket', 'Hanging basket', 'planter', { price: 22, lv: 4, look: { c: '#2f3438', c2: '#f27aa8', h: 1.4 }, v: 3, blurb: 'Trailing petunias on a bracket.' }),
  _gD('planter-box', 'Wooden planter', 'planter', { w: 2, price: 18, lv: 3, look: { c: '#a87c4f', c2: '#f6c445', h: 0.5 }, v: 3, blurb: 'A long box of bright bedding plants.' }),
  _gD('old-watering-can', 'Old watering can', 'planter', { price: 10, lv: 2, look: { c: '#7a9a8a', c2: '#f6c445', h: 0.45 }, blurb: 'Retired, now full of marigolds.' }),
  _gD('stone-urn', 'Stone urn', 'planter', { price: 60, lv: 9, look: { c: '#c7c2b8', c2: '#9b7fd1', h: 1.0 }, blurb: 'Grand enough for a stately home.' }),
  /* seasonal */
  _gD('carved-pumpkin', 'Jack-o’-lantern', 'seasonal', { price: 10, unlock: { event: 'halloween' }, look: { c: '#ef7f1a', c2: '#ffd36a', h: 0.45 }, v: 3, effect: { kind: 'light' }, blurb: 'A friendly grin, lit from inside.' }),
  _gD('leaf-pile', 'Leaf pile', 'seasonal', { price: 5, unlock: { season: 'autumn' }, look: { c: '#d9671c', c2: '#a8432a', h: 0.3 }, effect: { kind: 'hedgehog' }, attracts: ['hedgehog'], blurb: 'Jump in it. A hedgehog may sleep in it.' }),
  _gD('hay-bale', 'Hay bale', 'seasonal', { price: 12, unlock: { event: 'harvest-home' }, look: { c: '#e8c96a', c2: '#c9a24a', h: 0.5 }, blurb: 'Harvest home: a seat that smells of summer.' }),
  _gD('snowman', 'Snowman', 'seasonal', { price: 10, unlock: { season: 'winter' }, look: { c: '#fbfdff', c2: '#ef7f1a', h: 1.0 }, v: 3, blurb: 'Carrot nose, coal buttons, a borrowed scarf.' }),
  _gD('festive-lights', 'Festive lights', 'seasonal', { w: 2, price: 30, unlock: { event: 'winter-lights' }, look: { c: '#2f5f2e', c2: '#ffd36a', h: 1.2 }, v: 2, effect: { kind: 'light' }, blurb: 'A twinkling garland for the darkest weeks.' }),
  // the winter drop's keepsakes (94-garden-zz-8winter-*.js): found, never sold; painted in 94-garden-native-painted-decor-8winter.js
  _gD('gw-skate-rack', 'Skate rack', 'seasonal', { price: 0, unlock: { find: 1 }, look: { c: '#7a5634', c2: '#cfd8de', h: 1.0 }, blurb: 'Four figures on the ice: a rack for your skates by the door.' }),
  _gD('gw-ice-lantern', 'Ice lantern', 'seasonal', { price: 0, unlock: { find: 1 }, look: { c: '#dceef6', c2: '#ffd36a', h: 0.55 }, effect: { kind: 'light' }, blurb: 'A circle for two, skated hand in hand. It glows at night.' }),
  _gD('gw-frost-window', 'Frost window', 'seasonal', { price: 0, unlock: { find: 1 }, look: { c: '#e6f2f8', c2: '#8a6a44', h: 1.1 }, blurb: 'Twelve snowflakes caught on a mitten, set in a little window frame.' }),
  _gD('gw-twin-flakes', 'Twin flakes', 'seasonal', { price: 0, unlock: { find: 1 }, look: { c: '#f4fafc', c2: '#6a8aa8', h: 0.7 }, blurb: 'Two snowflakes exactly alike, caught by two friends at once.' }),
  _gD('bunting', 'Bunting', 'seasonal', { w: 2, price: 15, unlock: { season: 'summer' }, look: { c: '#d83a3a', c2: '#3a6fc4', h: 1.3 }, v: 2, blurb: 'Little flags for a summer fete.' }),
  _gD('painted-eggs', 'Painted eggs', 'seasonal', { price: 10, unlock: { event: 'spring-bloom' }, look: { c: '#f2a7c8', c2: '#7fb3f0', h: 0.25 }, blurb: 'Hidden in the grass for someone to find.' }),
  // 2.40: play (docs/dev/HUNDRED_PLAY.md). Won or given, never sold, except the coop. They travel as any decoration does, so friends see them.
  _gD('play-coop', 'Hen coop', 'wildlife', { price: 60, lv: 3, w: 2, effect: { kind: 'coop' }, look: { c: '#b5763e', c2: '#d8453a', h: 1, parts: [['box', { w: 62, h: 28, y: -8 }], ['block', { y: -38, w: 72, h: 8, c: '#d8453a' }], ['block', { y: -46, w: 48, h: 8, c: '#d8453a' }], ['box', { x: -14, w: 14, h: 16, y: -8, c: '#3a2c20' }], ['orb', { x: 16, y: -24, r: 5, c: '#f4e6b0' }], ['post', { x: -26, w: 4, h: 8 }], ['post', { x: 26, w: 4, h: 8 }]] }, blurb: 'Hens potter about wherever it stands, and there are eggs each morning.' }),
  _gD('farm-stall', 'Farm stall', 'wildlife', { price: 140, lv: 3, w: 2, effect: { kind: 'stall4' }, look: { c: '#a8573f', c2: '#e0d2ae', h: 2 }, blurb: 'Put out what you grew. People come by, say what they think, and pay. Some of them mean it.' }),
  // (4.0) what a full set in the museum gives you to set out (unlock.set, 94-garden-grow-g3sets.js): never sold, never handed out. Drawn in src/vale3d/65q-grow-gifts.js
  _gD('set-moth-lamp', 'Moth lamp', 'ornament', { price: 0, unlock: { set: 'lamp' }, effect: { kind: 'light' }, look: { c: '#8a6042', c2: '#ffd36a', h: 1.6, parts: [['post', { x: -10, w: 5, h: 58 }], ['block', { x: 0, y: -58, w: 24, h: 4 }], ['orb', { x: 9, y: -34, r: 9, c: '#ffd36a' }]] }, blurb: 'Light it and they come: the large ones first, then the ones with opinions.' }),
  _gD('set-bee-house', 'House for lone bees', 'ornament', { price: 0, unlock: { set: 'pollen' }, look: { c: '#a07045', c2: '#a8573f', h: 1.3, parts: [['box', { w: 34, h: 40, y: -4 }], ['block', { y: -44, w: 42, h: 9, c: '#a8573f' }], ['orb', { x: -8, y: -26, r: 6, c: '#cfae72' }], ['orb', { x: 7, y: -26, r: 6, c: '#cfae72' }], ['orb', { x: 0, y: -10, r: 6, c: '#cfae72' }]] }, blurb: 'Reeds, drilled logs, no landlord. Not every bee wants a queen.' }),
  _gD('set-worm-jar', 'The worm jar', 'ornament', { price: 0, unlock: { set: 'weeds' }, look: { c: '#6b4a30', c2: '#b9945e', h: 1.1, parts: [['stone', { w: 34 }], ['box', { w: 24, h: 26, y: -14 }], ['block', { y: -24, w: 24, h: 5, c: '#b9945e' }], ['block', { y: -40, w: 18, h: 5, c: '#c79a3c' }]] }, blurb: 'Earth behind glass. They do not know you are looking. Or they do, and go on anyway.' }),
  _gD('set-pond-tub', 'Pond in a tub', 'ornament', { price: 0, unlock: { set: 'wet' }, look: { c: '#8a6042', c2: '#6fa8b0', h: 0.6, parts: [['box', { w: 40, h: 22, y: 0 }], ['block', { y: -22, w: 40, h: 5, c: '#6fa8b0' }], ['orb', { x: 7, y: -25, r: 4, c: '#f3eee4' }]] }, blurb: 'Half a barrel, a lily, and three skaters who think it is the sea.' }),
  _gD('set-fish-globe', 'Goldfish globe', 'ornament', { price: 0, unlock: { set: 'beasts' }, look: { c: '#424a52', c2: '#a9d0d6', h: 1.1, parts: [['post', { x: -8, w: 3, h: 26 }], ['post', { x: 8, w: 3, h: 26 }], ['orb', { y: -24, r: 14, c: '#a9d0d6' }], ['orb', { x: 2, y: -32, r: 4, c: '#e8843c' }]] }, blurb: 'He goes round. Every time he is pleased to see the castle.' }),
  _gD('set-fish-sign', 'Fishmonger’s board', 'ornament', { price: 0, unlock: { set: 'fishday' }, look: { c: '#8a6042', c2: '#2f4f58', h: 1.7, parts: [['post', { x: -16, w: 5, h: 64 }], ['block', { x: 0, y: -58, w: 36, h: 4 }], ['block', { x: 3, y: -34, w: 28, h: 18, c: '#2f4f58' }], ['orb', { x: 3, y: -39, r: 5, c: '#d98a4a' }]] }, blurb: 'Swimming this morning. It looks best beside your stall, and it is nearly always true.' }),
  _gD('set-chime', 'Rubbish chime', 'ornament', { price: 0, unlock: { set: 'shine' }, w: 1, look: { c: '#a89a86', c2: '#4f8f80', h: 1.6, parts: [['post', { x: -18, w: 5, h: 58 }], ['post', { x: 18, w: 5, h: 58 }], ['block', { y: -58, w: 44, h: 5 }], ['orb', { x: -7, y: -30, r: 6, c: '#4f8f80' }], ['orb', { x: 6, y: -26, r: 5, c: '#93999a' }]] }, blurb: 'A tin, a boot, a float, a bottle. In a wind it is nearly a tune.' }),
  _gD('set-gold-jug', 'The mended jug', 'ornament', { price: 0, unlock: { set: 'brush' }, look: { c: '#aaa194', c2: '#7f9aa0', h: 1.3, parts: [['box', { w: 28, h: 24, y: 0 }], ['orb', { y: -24, r: 11, c: '#7f9aa0' }], ['block', { y: -44, w: 10, h: 5, c: '#7f9aa0' }], ['block', { x: 1, y: -34, w: 14, h: 2, c: '#e8b63a' }]] }, blurb: 'It was in eleven pieces. Now it is worth more, and it knows.' }),
  // (4.12) what the games give you to set out (unlock.won: the prize's id, 94-garden-win-2prizes.js): never sold, never handed out. Drawn in src/vale3d/65r-win-prizes.js
  _gD('won-snail', 'Rocking snail', 'ornament', { price: 0, unlock: { won: 'rocking-snail' }, w: 2, look: { c: '#b98a52', c2: '#8fa06a', h: 1.1, parts: [['block', { y: 0, w: 52, h: 5 }], ['orb', { x: -6, y: -26, r: 18 }], ['orb', { x: 20, y: -22, r: 8, c: '#8fa06a' }]] }, blurb: 'One sits on the neck, one on the house. It has never been anywhere and it is never late.' }),
  _gD('won-hand-chair', 'The winning hand', 'seat', { price: 0, unlock: { won: 'hand-chair' }, rot: 1, effect: { kind: 'sit' }, look: { c: '#a8744a', c2: '#f3ecdc', h: 1.4, parts: [['box', { w: 30, h: 20 }], ['block', { x: -9, y: -20, w: 6, h: 26 }], ['block', { x: -2, y: -20, w: 6, h: 30 }], ['block', { x: 5, y: -20, w: 6, h: 27 }]] }, blurb: 'It holds you the way you held those cards: as if nothing were the matter.' }),
  _gD('won-moon-lamp', 'Moon on a hook', 'light', { price: 0, unlock: { won: 'moon-lamp' }, effect: { kind: 'light' }, look: { c: '#5a4636', c2: '#ffe2a0', h: 2, parts: [['post', { x: -12, w: 5, h: 66 }], ['orb', { x: 8, y: -42, r: 12, c: '#ffe2a0' }]] }, blurb: 'The smaller one. It is asleep, so it does not mind being borrowed.' }),
  _gD('won-rockets', 'Crate of rockets', 'ornament', { price: 0, unlock: { won: 'rocket-crate' }, look: { c: '#a07a4c', c2: '#c0392f', h: 1, parts: [['box', { w: 34, h: 22 }], ['block', { x: -8, y: -22, w: 6, h: 18, c: '#c0392f' }], ['block', { x: 3, y: -22, w: 6, h: 22, c: '#2f5a7a' }]] }, blurb: 'You let them off, and there are as many as before. Nobody has asked the crate about it.' }),
  _gD('won-frogs', 'Clockwork trio', 'ornament', { price: 0, unlock: { won: 'frog-trio' }, look: { c: '#b5452f', c2: '#6f9a4a', h: 0.9, parts: [['box', { w: 38, h: 14 }], ['orb', { x: -11, y: -20, r: 7, c: '#6f9a4a' }], ['orb', { x: 1, y: -22, r: 7, c: '#6f9a4a' }], ['orb', { x: 12, y: -20, r: 7, c: '#6f9a4a' }]] }, blurb: 'Wind them up. They know one tune, and the one in the middle thinks it is about him.' }),
  _gD('won-duck', 'The golden duck', 'ornament', { price: 0, unlock: { won: 'golden-duck' }, look: { c: '#e2b13c', c2: '#6a2f3a', h: 0.8, parts: [['box', { w: 26, h: 10, c: '#6a2f3a' }], ['orb', { y: -19, r: 11 }], ['orb', { x: 6, y: -32, r: 7 }]] }, blurb: 'Solid gold, they say. Press it and you will hear how solid.' }),
  _gD('won-carousel', 'Carousel for two', 'ornament', { price: 0, unlock: { won: 'fair-carousel' }, w: 3, look: { c: '#b5392c', c2: '#efe6d0', h: 2.3, parts: [['block', { w: 72, h: 6, c: '#8a6042' }], ['post', { w: 5, h: 50, c: '#efe6d0' }], ['block', { y: -50, w: 74, h: 12 }], ['orb', { x: -20, y: -18, r: 9, c: '#f3eee2' }], ['orb', { x: 20, y: -18, r: 9, c: '#e8a79a' }]] }, blurb: 'All of the fair that would go through the gate. The goose bites, but only the rest of the world.' }),
  _gD('won-bell', 'Strength tester', 'ornament', { price: 0, unlock: { won: 'little-bell' }, look: { c: '#b5392c', c2: '#e2b13c', h: 2.2, parts: [['block', { w: 24, h: 5, c: '#8a6042' }], ['block', { y: -5, w: 10, h: 56, c: '#efe6d0' }], ['orb', { y: -64, r: 7, c: '#e2b13c' }]] }, blurb: 'It has been set up so that you win. Nobody needs to know.' }),
  _gD('won-birds', 'Two on a branch', 'ornament', { price: 0, unlock: { won: 'two-birds' }, look: { c: '#3f7f9a', c2: '#d9762f', h: 1.4, parts: [['post', { w: 4, h: 36, c: '#a07045' }], ['orb', { x: -7, y: -42, r: 7 }], ['orb', { x: 7, y: -42, r: 7, c: '#d9762f' }]] }, blurb: 'Whistle and they answer. One begins, the other knows better.' }),
  _gD('won-board-bench', 'Bench with a board', 'seat', { price: 0, unlock: { won: 'board-bench' }, w: 2, rot: 1, effect: { kind: 'sit' }, look: { c: '#a07045', c2: '#ecd9ac', h: 0.9, parts: [['block', { w: 50, h: 14 }], ['block', { y: -14, w: 14, h: 4, c: '#ecd9ac' }], ['block', { y: -18, w: 48, h: 12 }]] }, blurb: 'The game on it has been going on for years. It is somebody’s turn.' }),
  _gD('won-plane', 'Paper aeroplane', 'ornament', { price: 0, unlock: { won: 'paper-plane' }, w: 2, look: { c: '#f7f3e6', c2: '#b5392c', h: 0.9, parts: [['block', { w: 26, h: 5, c: '#8a6042' }], ['post', { y: -5, w: 6, h: 14, c: '#424a52' }], ['block', { y: -19, w: 56, h: 6 }]] }, blurb: 'Folded from one sheet. Somebody has marked it seven out of ten and written nothing else.' }),
  _gD('won-moon-swing', 'The moon, to swing in', 'ornament', { price: 0, unlock: { won: 'moon-swing' }, w: 3, look: { c: '#ffe6ac', c2: '#34416b', h: 2.7, parts: [['post', { x: -30, w: 5, h: 66, c: '#34416b' }], ['post', { x: 30, w: 5, h: 66, c: '#34416b' }], ['block', { y: -64, w: 66, h: 4, c: '#34416b' }], ['orb', { y: -20, r: 15 }]] }, blurb: 'It comes down when everything in the house has been done. There is room for two, and it is asleep.' }),
  _gD('won-piano', 'A piano for feet', 'ornament', { price: 0, unlock: { won: 'foot-piano' }, w: 3, look: { c: '#f4efe2', c2: '#241f22', h: 0.2, parts: [['block', { w: 74, h: 6 }], ['block', { y: -6, w: 74, h: 3, c: '#241f22' }]] }, blurb: 'Ten keys, size forty-two. It only plays the one tune, but it plays it whatever you do.' }),
  _gD('won-dice', 'A pair of dice', 'seat', { price: 0, unlock: { won: 'dice-seats' }, w: 2, rot: 1, effect: { kind: 'sit' }, look: { c: '#efe6d0', c2: '#a8332a', h: 0.5, parts: [['box', { x: -14, w: 22, h: 16 }], ['box', { x: 14, w: 22, h: 16, c: '#a8332a' }]] }, blurb: 'Two seats. Whoever gets up first has to say what they threw.' }),
  _gD('won-cat', 'Somebody else’s cat', 'ornament', { price: 0, unlock: { won: 'hearth-cat' }, look: { c: '#c9813f', c2: '#7d3b46', h: 0.5, parts: [['block', { w: 34, h: 8, c: '#7d3b46' }], ['orb', { y: -12, r: 11 }], ['orb', { x: 9, y: -14, r: 7 }]] }, blurb: 'It came in when the fire was going and has not mentioned leaving.' }),
  _gD('won-tins', 'Two tins and a string', 'ornament', { price: 0, unlock: { won: 'tin-line' }, w: 3, look: { c: '#c9692c', c2: '#3f7f8a', h: 1.2, parts: [['post', { x: -26, w: 4, h: 30, c: '#a07045' }], ['post', { x: 26, w: 4, h: 30, c: '#a07045' }], ['orb', { x: -26, y: -33, r: 5 }], ['orb', { x: 26, y: -33, r: 5, c: '#3f7f8a' }]] }, blurb: 'You could also just talk. But then there would be no string.' }),
  _gD('won-breaths', 'Nine breaths', 'ornament', { price: 0, unlock: { won: 'glass-breaths' }, look: { c: '#6fb7c4', c2: '#e2a33c', h: 1.8, parts: [['post', { w: 4, h: 46, c: '#a07045' }], ['orb', { x: -14, y: -32, r: 5 }], ['orb', { x: 0, y: -28, r: 5, c: '#c9584a' }], ['orb', { x: 14, y: -34, r: 5, c: '#e2a33c' }]] }, blurb: 'Somebody ran out of breath nine times, and this is where it went.' }),
  _gD('won-clock', 'Clock with a goose in it', 'ornament', { price: 0, unlock: { won: 'goose-clock' }, look: { c: '#7a4a2c', c2: '#5f8048', h: 2, parts: [['post', { w: 5, h: 24, c: '#a07045' }], ['box', { y: -24, w: 20, h: 22 }], ['block', { y: -46, w: 28, h: 8, c: '#5f8048' }]] }, blurb: 'A cuckoo was ordered. The goose had already moved in.' }),
  _gD('won-cheese', 'A fair cut', 'seat', { price: 0, unlock: { won: 'cheese-seat' }, rot: 1, effect: { kind: 'sit' }, look: { c: '#f0c552', c2: '#e2ac38', h: 0.5, parts: [['block', { w: 34, h: 15 }], ['block', { y: -12, w: 34, h: 3, c: '#e2ac38' }]] }, blurb: 'Exactly half a hundredweight, less one slice. The mouse says it was like that.' }),
  _gD('won-vase', 'A vase that has been through it', 'ornament', { price: 0, unlock: { won: 'gold-vase' }, look: { c: '#eef0ea', c2: '#f0b92e', h: 1.3, parts: [['orb', { y: -16, r: 12 }], ['post', { y: -26, w: 7, h: 10 }], ['orb', { y: -44, r: 7, c: '#e07a5a' }]] }, blurb: 'Broken once, by a tram. The gold is the good part.' }),
  _gD('won-pot', 'A pot that came out large', 'ornament', { price: 0, unlock: { won: 'big-pot' }, look: { c: '#c07a4e', c2: '#4f8a86', h: 0.8, parts: [['orb', { y: -15, r: 16 }], ['block', { y: -28, w: 24, h: 4, c: '#4f8a86' }]] }, blurb: 'The clay had its own plans. There is room in it for one, if one is not proud.' }),
  _gD('won-tube', 'Express post, to here', 'ornament', { price: 0, unlock: { won: 'tube-post' }, look: { c: '#c79a3c', c2: '#8f2f28', h: 1.5, parts: [['box', { x: -12, w: 10, h: 18, c: '#8f2f28' }], ['post', { x: -12, y: -18, w: 5, h: 26 }], ['post', { x: 12, y: -16, w: 5, h: 28 }], ['block', { y: -44, w: 28, h: 5 }]] }, blurb: 'You send it, and you get it. Nobody has ever complained about the service.' }),
  _gD('won-safe', 'The manager’s safe', 'ornament', { price: 0, unlock: { won: 'lunch-safe' }, look: { c: '#4f6a5f', c2: '#e2b13c', h: 0.8, parts: [['box', { w: 26, h: 26 }], ['orb', { y: -13, r: 5, c: '#e2b13c' }]] }, blurb: 'Four wheels, three numbers, one sandwich.' }),
  _gD('won-sign', 'A sign for your door', 'ornament', { price: 0, unlock: { won: 'door-sign' }, look: { c: '#2f5f5a', c2: '#f3e6c0', h: 1.4, parts: [['post', { x: -8, w: 4, h: 40, c: '#a07045' }], ['block', { x: 5, y: -24, w: 20, h: 12 }]] }, blurb: 'In on one side, out on the other. It turns three times to make up its mind.' }),
  _gD('won-carpet', 'A carpet with opinions', 'ornament', { price: 0, unlock: { won: 'fly-carpet' }, w: 2, look: { c: '#8f2f3a', c2: '#e2b13c', h: 0.7, parts: [['block', { y: -12, w: 50, h: 5 }], ['block', { y: -17, w: 44, h: 2, c: '#e2b13c' }]] }, blurb: 'You wove it yourselves. It has looked at the ground and decided against it.' }),
  _gD('goat-shed', 'Goat shed', 'wildlife', { price: 180, lv: 5, w: 2, effect: { kind: 'beasts', of: 'goat' }, look: { c: '#8f6b46', c2: '#6f8a45', h: 1 }, blurb: 'Two goats come with it. Turf on the roof, teeth marks on the door.' }),
  _gD('cow-byre', 'Cow byre', 'wildlife', { price: 420, lv: 9, w: 3, h: 2, effect: { kind: 'beasts', of: 'cow' }, look: { c: '#a59b89', c2: '#5c6268', h: 1.6 }, blurb: 'Two cows come with it. Feed them, brush them, milk them in time, and make cheese.' }),
  _gD('play-pot', 'Cooking pot', 'ornament', { craft: 1, price: 0, effect: { kind: 'play', game: 'cook' }, look: { c: '#3a3f46', c2: '#e8843c', h: 0.7, parts: [['stone', { x: -12, w: 12 }], ['stone', { x: 12, w: 12 }], ['orb', { y: -22, r: 15 }], ['block', { y: -35, w: 34, h: 4 }], ['orb', { y: -8, r: 5, c: '#e8843c' }]] }, blurb: 'Put in what you like, and see what comes out.' }),
  _gD('play-mill', 'The old mill', 'structure', { craft: 1, price: 0, w: 2, effect: { kind: 'play', game: 'mill' }, look: { c: '#a89a84', c2: '#6a4a2c', h: 2 }, blurb: 'A ruin, for now. It mends as you bring it what it needs.' }),
  _gD('play-jar', 'Marble jar', 'ornament', { craft: 1, price: 0, effect: { kind: 'play', game: 'marbles' }, look: { c: '#cfe6ee', c2: '#e8843c', h: 0.7 }, blurb: 'It fills up with every lost marble you find.' }),
  _gD('play-chair', 'The old gardener\u2019s chair', 'seat', { craft: 1, price: 0, effect: { kind: 'sit' }, look: { c: '#8a5e36', c2: '#d8b070', h: 0.9, parts: [['post', { x: -12, w: 4, h: 16 }], ['post', { x: 12, w: 4, h: 16 }], ['block', { y: -16, w: 30, h: 5, c: '#d8b070' }], ['post', { x: -13, w: 4, h: 46 }], ['post', { x: 13, w: 4, h: 46 }], ['block', { y: -44, w: 30, h: 5 }], ['block', { y: -34, w: 30, h: 4 }]] }, blurb: 'Worn smooth by somebody who sat here a long time, looking at all this.' }),
  _gD('play-fos-raptor', 'Raptor skeleton', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#ece3cf', c2: '#7a6a54', h: 1.2 }, blurb: 'Dug up piece by piece. It looks hungry, but it was a long time ago.' }),
  _gD('play-fos-turtle', 'Giant turtle fossil', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#ece3cf', c2: '#7a6a54', h: 0.8 }, blurb: 'It was slow then, too.' }),
  ...[['jug', 'Wedding jug', '#b0693a', '#f0dcb4', 'Two hares, mended.'], ['bowl', 'Ferryman’s bowl', '#6d4a2c', '#a97b48', 'Eleven crossings and one more.'], ['jar', 'Wine jar', '#c08a5c', '#8d5a38', 'It came a long way by sea and a short way by spade.'], ['lamp', 'Lamp with a face', '#c97f4e', '#f0c98f', 'Constance. She waits up.'], ['mask', 'Laughing mask', '#e2d3b8', '#a8432f', 'Walk past it slowly.'], ['march', 'Boundary stone', '#8d8b86', '#55534f', 'It points both ways.'], ['stag', 'The great stag', '#e3d5b4', '#bfa77c', 'Mind your hat.'], ['bear', 'Cave bear', '#d8c49c', '#a98f63', 'Kinder than it looks, now.'], ['bell', 'Ship’s bell', '#6f8f78', '#c79a4b', 'Good Intentions, it says.'], ['hare', 'Floor with a hare', '#d9cdb4', '#8e4a35', 'It still wants the apple.'], ['tune', 'Music box', '#7a3f2c', '#d6ac57', 'Eight bars, and then you think of the ninth.'], ['queen', 'The small queen', '#cfc3a6', '#5f8f8a', 'One eyebrow up, for ever.']].map(r => _gD('relic-' + r[0], r[1], 'ornament', { craft: 1, price: 0, look: { c: r[2], c2: r[3], h: 1.2 }, blurb: r[4] + ' You dug it up and put it together.' })),
  _gD('play-fos-mammoth', 'Mammoth skeleton', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#ece3cf', c2: '#7a6a54', h: 1.7 }, blurb: 'It took a lot of digging. Worth every tap.' }),
  _gD('play-ros-bronze', 'Bronze rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8803c', h: 0.9, parts: [['post', { w: 4, h: 34 }], ['orb', { y: -44, r: 13, c: '#c8803c' }], ['orb', { y: -44, r: 6, c: '#f4e6d0' }]] }, blurb: 'Won by a pet, on a course, in front of nobody at all.' }),
  _gD('play-ros-silver', 'Silver rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8d0d8', h: 0.9, parts: [['post', { w: 4, h: 34 }], ['orb', { y: -44, r: 14, c: '#aeb8c2' }], ['orb', { y: -44, r: 7, c: '#f4f6f8' }]] }, blurb: 'A clean round, or very nearly.' }),
  _gD('play-ros-gold', 'Gold rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#f2c21e', h: 1, parts: [['post', { w: 4, h: 40 }], ['orb', { y: -52, r: 15, c: '#f2c21e' }], ['orb', { y: -52, r: 8, c: '#fff4c8' }]] }, blurb: 'The best in the garden. Possibly the only one in the garden.' }),
  // souvenirs: what a pet brings home the first time it goes somewhere
  _gD('play-sv-sea', 'Seashell', 'ornament', { craft: 1, price: 0, look: { c: '#f0c8b0', c2: '#e88a8a', h: 0.6, parts: [['orb',{y:-10,r:12}],['orb',{y:-16,r:6,c:'#e88a8a'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-harbour', 'Little anchor', 'ornament', { craft: 1, price: 0, look: { c: '#5a6a78', c2: '#c8453a', h: 0.6, parts: [['post',{w:5,h:30}],['block',{y:-6,w:30,h:5}],['orb',{y:-34,r:5,c:'#c8453a'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-market', 'Market basket', 'ornament', { craft: 1, price: 0, look: { c: '#b08a58', c2: '#7fbf5a', h: 0.6, parts: [['box',{w:30,h:16}],['orb',{x:-7,y:-20,r:6,c:'#7fbf5a'}],['orb',{x:7,y:-20,r:6,c:'#d8453a'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-farm', 'Tiny haystack', 'ornament', { craft: 1, price: 0, look: { c: '#e0c060', c2: '#b89038', h: 0.6, parts: [['orb',{y:-12,r:17}],['orb',{y:-26,r:11,c:'#b89038'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-hills', 'Painted stone', 'ornament', { craft: 1, price: 0, look: { c: '#9aa6ae', c2: '#5a8fe0', h: 0.6, parts: [['stone',{w:26}],['orb',{y:-12,r:6,c:'#5a8fe0'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-island', 'Coconut', 'ornament', { craft: 1, price: 0, look: { c: '#6a4a2c', c2: '#f4ead8', h: 0.6, parts: [['orb',{y:-12,r:13}],['orb',{x:-3,y:-16,r:3,c:'#f4ead8'}],['orb',{x:4,y:-16,r:3,c:'#f4ead8'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-forest', 'Giant pine cone', 'ornament', { craft: 1, price: 0, look: { c: '#7a5230', c2: '#4a3220', h: 0.6, parts: [['orb',{y:-10,r:12}],['orb',{y:-22,r:9,c:'#4a3220'}],['orb',{y:-31,r:5}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-mountain', 'Summit flag', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#d8405a', h: 0.6, parts: [['stone',{w:24}],['post',{w:4,h:44}],['flag',{x:2,y:-42,w:20,h:11,clip:'flutter',c:'#d8405a'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-castle', 'Toy castle', 'ornament', { craft: 1, price: 0, look: { c: '#b9b2a4', c2: '#5a78c8', h: 0.6, parts: [['box',{w:34,h:22}],['post',{x:-15,w:9,h:32}],['post',{x:15,w:9,h:32}],['block',{y:-24,w:12,h:5,c:'#5a78c8'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-fair', 'Fairground balloon', 'ornament', { craft: 1, price: 0, look: { c: '#d8405a', c2: '#f2c21e', h: 0.6, parts: [['post',{w:2,h:30}],['orb',{y:-42,r:14}],['orb',{y:-42,r:6,c:'#f2c21e'}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-station', 'Station lamp', 'ornament', { craft: 1, price: 0, look: { c: '#3a4048', c2: '#ffe08a', h: 0.6, parts: [['post',{w:4,h:42}],['lantern',{y:-42,r:8}]] }, blurb: 'Brought home from a journey.' }),
  _gD('play-sv-snow', 'Snow globe', 'ornament', { craft: 1, price: 0, look: { c: '#cfe6f4', c2: '#ffffff', h: 0.6, parts: [['box',{w:24,h:7,c:'#6a4a2c'}],['orb',{y:-20,r:14}],['orb',{y:-14,r:5,c:'#ffffff'}]] }, blurb: 'Brought home from a journey.' }),
  // the prize stall: tickets only
  _gD('play-pz-gnome', 'Fishing gnome', 'ornament', { craft: 1, price: 0, look: { c: '#3a6aa8', c2: '#d8453a', h: 0.7, parts: [['orb', { y: -10, r: 11 }], ['orb', { y: -24, r: 8, c: '#f4d8b8' }], ['orb', { y: -20, r: 7, c: '#f4f2e8' }], ['post', { y: -30, w: 12, h: 13, c: '#d8453a' }], ['post', { y: -42, w: 6, h: 7, c: '#d8453a' }]] }, blurb: 'He has never caught anything. He has never stopped trying.' }),
  _gD('play-pz-flamingo', 'Plastic flamingo', 'ornament', { craft: 1, price: 0, look: { c: '#f08ab0', c2: '#2a2622', h: 1, parts: [['post', { w: 2, h: 26, c: '#2a2622' }], ['orb', { y: -32, r: 12 }], ['post', { x: 9, y: -36, w: 4, h: 18 }], ['orb', { x: 9, y: -56, r: 5 }]] }, blurb: 'The height of taste.' }),
  _gD('play-pz-trophy', 'Big silly trophy', 'ornament', { craft: 1, price: 0, look: { c: '#f2c21e', c2: '#7a5a3a', h: 1, parts: [['box', { w: 24, h: 10, c: '#7a5a3a' }], ['post', { y: -10, w: 6, h: 14 }], ['orb', { y: -36, r: 15 }], ['orb', { x: -16, y: -38, r: 5 }], ['orb', { x: 16, y: -38, r: 5 }]] }, blurb: 'For being you, it says. It really does.' }),
  _gD('play-pz-balloon', 'Balloon on a string', 'ornament', { craft: 1, price: 0, look: { c: '#5a8fe0', c2: '#ffffff', h: 1.3, parts: [['post', { w: 1, h: 52, c: '#8a8a8a' }], ['orb', { y: -66, r: 15, clip: 'bob' }]] }, blurb: 'It never goes down. Nobody can say why.' }),
  _gD('play-pz-marble', 'Giant marble', 'ornament', { craft: 1, price: 0, look: { c: '#3aa8c8', c2: '#f4f6f8', h: 0.7, parts: [['orb', { y: -18, r: 18 }], ['orb', { x: -5, y: -24, r: 5, c: '#f4f6f8' }]] }, blurb: 'Somebody, somewhere, lost this too.' }),
  _gD('play-pz-stand', 'Tiny bandstand', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#f4f2e8', c2: '#c8453a', h: 1.4, parts: [['box', { w: 70, h: 7 }], ['post', { x: -28, y: -7, w: 4, h: 42 }], ['post', { x: 28, y: -7, w: 4, h: 42 }], ['post', { y: -7, w: 4, h: 42 }], ['block', { y: -48, w: 78, h: 7, c: '#c8453a' }], ['block', { y: -55, w: 50, h: 7, c: '#c8453a' }]] }, blurb: 'Big enough for one very small band.' }),
  // (folk3) won playing games with the vale's folk (VALE_PRIZES, 94-garden-folk3-0rules.js): never sold; painted in 94-garden-native-painted-decor-8games.js
  _gD('vg-race-pennant', 'Race pennant', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8402a', h: 1.6, parts: [['post', { w: 3, h: 66 }], ['flag', { x: 2, y: -64, w: 30, h: 12, clip: 'flutter', c: '#c8402a' }]] }, blurb: 'Your first race won with the vale’s folk. It flaps when you run past.' }),
  _gD('vg-ribbon-rack', 'Ribbon rack', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#e8b830', h: 1.2, parts: [['post', { x: -18, w: 4, h: 48 }], ['post', { x: 18, w: 4, h: 48 }], ['block', { y: -46, w: 42, h: 4 }], ['orb', { x: -10, y: -36, r: 4, c: '#c8402a' }], ['orb', { y: -36, r: 4, c: '#3a7ab8' }], ['orb', { x: 10, y: -36, r: 4, c: '#e8b830' }]] }, blurb: 'Three races won. Somewhere by your door for the ribbons.' }),
  _gD('vg-podium', 'Race podium', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#b8875a', c2: '#e8b830', h: 0.9, parts: [['box', { x: -26, w: 24, h: 24 }], ['box', { w: 28, h: 36 }], ['box', { x: 26, w: 24, h: 18 }]] }, blurb: 'Six races won. First, second and third. Pip says the middle one is his.' }),
  _gD('vg-race-cup', 'Race cup', 'ornament', { craft: 1, price: 0, look: { c: '#b8c0c8', c2: '#a8a090', h: 0.8, parts: [['box', { w: 22, h: 10, c: '#a8a090' }], ['orb', { y: -26, r: 10 }]] }, blurb: 'Twelve races won. The cup is silver. Silver-coloured, Bramble says.' }),
  _gD('vg-seek-lantern', 'Seeker’s lantern', 'ornament', { craft: 1, price: 0, look: { c: '#4a4e52', c2: '#ffd56a', h: 1.6, parts: [['post', { w: 3, h: 66 }], ['lantern', { x: 12, y: -54, r: 6 }]] }, blurb: 'For finding everyone at hide and seek. It lights up at dusk, for finding things in the dark.' }),
  _gD('vg-ready-board', '“Ready or not” board', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#efe4c6', h: 1.1, parts: [['post', { x: -18, w: 3, h: 32 }], ['post', { x: 18, w: 3, h: 32 }], ['block', { y: -34, w: 48, h: 20 }]] }, blurb: 'Three games of hide and seek won. Coming, ready or not!' }),
  _gD('vg-hiding-hoop', 'Hiding hoop', 'planter', { craft: 1, price: 0, look: { c: '#5e8a44', c2: '#9a6a44', h: 1, parts: [['orb', { x: -16, y: -18, r: 10 }], ['orb', { x: 16, y: -18, r: 10 }], ['orb', { y: -36, r: 12 }]] }, blurb: 'Six games of hide and seek won. A clipped hoop, just right to crouch behind.' }),
  _gD('vg-stone-cairn', 'Skimming cairn', 'ornament', { craft: 1, price: 0, look: { c: '#8a929a', c2: '#a8a090', h: 0.5, parts: [['stone', { w: 26 }], ['stone', { y: -8, w: 18 }], ['stone', { y: -15, w: 11 }]] }, blurb: 'A throw of five skips. Flat stones, saved for a good day.' }),
  _gD('vg-tally-board', 'Tally board', 'ornament', { craft: 1, price: 0, look: { c: '#3c4a44', c2: '#8a6a46', h: 1, parts: [['post', { w: 3, h: 30 }], ['block', { y: -36, w: 30, h: 20 }]] }, blurb: 'A throw of eight skips. Chalk marks for every skip since.' }),
  _gD('vg-twelve-stone', 'The one that went twelve', 'ornament', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#8a929a', h: 0.6, parts: [['box', { w: 22, h: 12 }], ['stone', { y: -14, w: 18 }]] }, blurb: 'Twelve skips! The very stone, on a plinth, where it can rest.' }),
  _gD('vg-treasure-chest', 'Little tin chest', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8a050', h: 0.45, parts: [['box', { w: 24, h: 14 }]] }, blurb: 'Your first treasure hunt won. Tam says it was empty when he found it.' }),
  _gD('vg-map-post', 'Bramble’s map post', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#efe2c0', h: 1.3, parts: [['post', { w: 4, h: 32 }], ['block', { y: -46, w: 42, h: 28 }]] }, blurb: 'Three treasure hunts won. One of the corners is wrong. Not the crosses.' }),
  _gD('vg-x-stone', 'X marks the spot', 'ornament', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#6a6458', h: 0.25, parts: [['stone', { w: 30 }]] }, blurb: 'Six treasure hunts won. A flat stone with an X on it, for the lawn.' }),
  // (folk3) the vale's year and its story: the Frost Fair's one thing (taking part, once a year) and what a whole era of the vale's story gives (94-garden-folk3-2week.js, -3story.js); painted in 94-garden-native-painted-decor-8year.js
  _gD('vy-star-lantern', 'Frost Fair lantern', 'light', { craft: 1, price: 0, effect: { kind: 'light' }, look: { c: '#3a3a42', c2: '#f2d06a', h: 1.7, parts: [['post', { w: 3, h: 80 }], ['lantern', { x: 14, y: -66, r: 7 }]] }, blurb: 'From the Frost Fair. A paper star on a crook, lit from inside. It glows all winter.' }),
  _gD('vy-two-waters-stone', 'The two-waters stone', 'ornament', { craft: 1, price: 0, look: { c: '#9a9488', c2: '#6a8a4a', h: 1.1, parts: [['stone', { w: 22 }], ['stone', { y: -16, w: 16 }], ['stone', { y: -30, w: 10 }]] }, blurb: 'The vale’s oldest story, carved in a standing stone: two streams coming down to meet as one.' }),
  _gD('vy-millstone-seat', 'Millstone seat', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#9a9488', c2: '#868070', h: 0.45, parts: [['box', { x: -26, w: 16, h: 12 }], ['box', { x: 26, w: 16, h: 12 }], ['stone', { y: -14, w: 80 }]] }, blurb: 'From the mill years: an old millstone on two blocks, worn smooth where people have sat.' }),
  // (p3folk) keepsakes the vale's folk bring to your door as you become friends (P3_KEEP, 94-garden-p3folk-0rules.js), the small builds they
  // use, and what the chores, birthdays and swap day give: never sold; painted in 94-garden-native-painted-decor-8p3folk.js
  _gD('p3-lucky-trowel', 'Tam’s lucky trowel', 'ornament', { craft: 1, price: 0, look: { c: '#a8442e', c2: '#8a929a', h: 0.5, parts: [['stone', { w: 24 }], ['post', { w: 3, h: 22, c: '#a8442e' }]] }, blurb: 'He has another one. It is luckier. Do not tell this one.' }),
  _gD('p3-worm-jar', 'A jar of worms', 'wildlife', { craft: 1, price: 0, look: { c: '#c8dce0', c2: '#4a3220', h: 0.45, parts: [['stone', { w: 26 }], ['box', { y: -4, w: 14, h: 18 }]] }, blurb: 'From Tam, for your beds. Good workers. Better than him, he says.' }),
  _gD('p3-spare-quill', 'Wick’s spare quill', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#e8dcc0', h: 0.6, parts: [['box', { w: 18, h: 16 }], ['post', { x: 4, y: -16, w: 2, h: 20, c: '#e8dcc0' }]] }, blurb: 'In an inkpot on a stump. Write something down that is true.' }),
  _gD('p3-star-chart', 'A star chart', 'ornament', { craft: 1, price: 0, look: { c: '#1e2a48', c2: '#fff4c8', h: 0.9, parts: [['post', { w: 3, h: 20 }], ['block', { y: -44, w: 30, h: 24 }]] }, blurb: 'The stars over your roof, from Wick. Drawn upside down: that is how they look to him.' }),
  _gD('p3-owl-perch', 'The owl perch', 'wildlife', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#6a5a48', h: 1.8, parts: [['post', { w: 5, h: 88 }], ['block', { y: -92, w: 44, h: 5 }]] }, blurb: 'Wick made it, for himself mostly. Some nights he sits on it and watches your garden sleep.' }),
  _gD('p3-honey-saying', 'Honey with a saying', 'ornament', { craft: 1, price: 0, look: { c: '#e8a028', c2: '#f4ecd8', h: 0.7, parts: [['post', { w: 3, h: 24 }], ['block', { y: -26, w: 24, h: 4 }], ['orb', { y: -32, r: 6 }]] }, blurb: '“A slow bee is a fat bee.” Quince made it up. It is true now.' }),
  _gD('p3-bee-bath', 'A bee bath', 'wildlife', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#78a4ae', h: 0.45, parts: [['post', { w: 10, h: 14 }], ['stone', { y: -16, w: 36 }]] }, blurb: 'A shallow dish with stones in, so the bees can drink and not drown. From Quince.' }),
  _gD('p3-bee-bole', 'The bee bole', 'wildlife', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#b8904a', h: 1.2, parts: [['box', { w: 36, h: 56 }], ['orb', { y: -24, r: 8, c: '#b8904a' }]] }, blurb: 'A little stone house in a wall, for a skep. Quince comes by on spring and summer mornings to count them.' }),
  _gD('p3-river-stone', 'A river stone', 'ornament', { craft: 1, price: 0, look: { c: '#7a8a92', c2: '#5e7a40', h: 0.3, parts: [['stone', { w: 24 }]] }, blurb: 'From Pip. It has been all the way down the river. Twice. Once by accident.' }),
  _gD('p3-paddle-post', 'Pip’s paddle post', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#3f7fa8', h: 1.3, parts: [['post', { w: 4, h: 64 }], ['flag', { x: 2, y: -56, w: 28, h: 12, c: '#3f7fa8' }]] }, blurb: 'Carved by Pip. It points at the river. It will always point at the river. That is the point.' }),
  _gD('p3-otter-chute', 'The otter chute', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#8a6a46', c2: '#b8a07a', h: 1, parts: [['post', { x: -30, w: 3, h: 48 }], ['block', { y: -30, w: 70, h: 4 }]] }, blurb: 'A wooden slide for sliding into the water. Pip uses it some mornings. Put it by the water.' }),
  _gD('p3-compass-post', 'Bramble’s compass post', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#f4ecd8', h: 1, parts: [['post', { w: 4, h: 40 }], ['orb', { y: -44, r: 11, c: '#f4ecd8' }]] }, blurb: 'It points north. North is that way. He checked it twice.' }),
  _gD('p3-map-case', 'A map case', 'ornament', { craft: 1, price: 0, look: { c: '#7a4a2a', c2: '#efe4c4', h: 0.6, parts: [['post', { w: 3, h: 18 }], ['block', { y: -28, w: 30, h: 10 }]] }, blurb: 'For your maps. You will have maps. Everyone ends up with maps, says Bramble.' }),
  _gD('p3-map-table', 'Bramble’s map table', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#8a6a46', c2: '#efe4c4', h: 0.75, parts: [['post', { x: -44, w: 6, h: 32 }], ['post', { x: 44, w: 6, h: 32 }], ['block', { y: -38, w: 112, h: 7 }]] }, blurb: 'He comes by in the afternoons and pins up what he has drawn of your garden. Read it: one corner is wrong.' }),
  _gD('p3-soup-ladle', 'Thistle’s second-best ladle', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#c8c8c0', h: 0.8, parts: [['post', { w: 3, h: 40 }], ['orb', { x: 8, y: -14, r: 5, c: '#c8c8c0' }]] }, blurb: 'The best one she keeps for soup.' }),
  _gD('p3-frog-stone', 'A frog stone', 'wildlife', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#5a9a3a', h: 0.4, parts: [['stone', { w: 30 }], ['orb', { y: -14, r: 5, c: '#5a9a3a' }]] }, blurb: 'For the frogs to sit on. They will find it. They find everything.' }),
  _gD('p3-leaf-house', 'The leaf house', 'wildlife', { craft: 1, price: 0, look: { c: '#c45a26', c2: '#8a4a1e', h: 0.8, parts: [['bush', { y: -18, w: 52, h: 34, c: '#c45a26' }]] }, blurb: 'A little house of leaves. Mother Thistle naps in it if she is passing on an autumn afternoon.' }),
  _gD('p3-float-jar', 'A jar of floats', 'angling', { craft: 1, price: 0, look: { c: '#c8442e', c2: '#f4ecd8', h: 0.5, parts: [['box', { w: 24, h: 9 }], ['box', { y: -9, w: 14, h: 16, c: '#c8dce0' }]] }, blurb: 'Old ones from the angler. They still float. That is all a float has to do.' }),
  _gD('p3-net-hoop', 'A net hoop', 'angling', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#e8e0cc', h: 1, parts: [['post', { w: 3, h: 30 }], ['orb', { y: -42, r: 13, c: '#e8e0cc' }]] }, blurb: 'For drying a net, or for looking through. Both are useful, the angler says.' }),
  _gD('p3-rod-rest', 'The angler’s rod rest', 'angling', { craft: 1, price: 0, look: { c: '#6e4c2a', c2: '#5a6a5a', h: 0.6, parts: [['post', { w: 3, h: 22 }], ['post', { x: 12, y: -10, w: 2, h: 30 }]] }, blurb: 'By the water. He fishes beside it some evenings, if you do not mind the company.' }),
  _gD('p3-chopping-block', 'Hollin’s chopping block', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8a878', h: 0.4, parts: [['box', { w: 28, h: 16 }]] }, blurb: 'Good wood. It will outlast us both.' }),
  _gD('p3-wedge-and-maul', 'Wedge and maul', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#4a4e52', h: 0.6, parts: [['box', { x: -4, w: 18, h: 10 }], ['post', { x: 4, w: 3, h: 30 }]] }, blurb: 'For splitting logs, from Hollin. You will want logs, come winter.' }),
  _gD('p3-whittled-spoon', 'A whittled spoon', 'ornament', { craft: 1, price: 0, look: { c: '#c8a878', c2: '#8a6a46', h: 0.6, parts: [['post', { w: 3, h: 20 }], ['block', { y: -22, w: 18, h: 3 }]] }, blurb: 'Hollin whittled it. It is only a spoon, he says.' }),
  _gD('p3-log-bench', 'Hollin’s log bench', 'seat', { craft: 1, price: 0, w: 2, effect: { kind: 'sit' }, look: { c: '#7a5a3a', c2: '#c8a878', h: 0.42, parts: [['box', { x: -34, w: 14, h: 11 }], ['box', { x: 34, w: 14, h: 11 }], ['block', { y: -20, w: 108, h: 8 }]] }, blurb: 'Logs, split and pegged. He sits on it some dawns. So can you.' }),
  _gD('p3-post-satchel', 'An old post satchel', 'ornament', { craft: 1, price: 0, look: { c: '#a8763e', c2: '#f4ecd8', h: 0.8, parts: [['post', { w: 4, h: 40 }], ['box', { y: -6, w: 20, h: 15 }]] }, blurb: 'Perpetua’s old one. It has carried more letters than you have had hot dinners.' }),
  _gD('p3-shell-planter', 'A shell planter', 'planter', { craft: 1, price: 0, look: { c: '#c8883e', c2: '#e8607a', h: 0.5, parts: [['orb', { y: -10, r: 16 }], ['bush', { x: 6, y: -22, w: 16, clip: 'sway', c: '#5e8a44' }]] }, blurb: 'Perpetua grew out of it. Put something slow in it.' }),
  _gD('p3-letter-rack', 'A letter rack', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#f4ecd8', h: 0.8, parts: [['post', { w: 4, h: 26 }], ['block', { y: -34, w: 26, h: 10 }]] }, blurb: 'For the letters Perpetua brings you. She brings them slowly, so you have time to read each one.' }),
  _gD('p3-little-postbox', 'A little post box', 'ornament', { craft: 1, price: 0, look: { c: '#c8442e', c2: '#e8b830', h: 1, parts: [['post', { w: 4, h: 28 }], ['box', { y: -26, w: 20, h: 22 }]] }, blurb: 'Your very own. Perpetua puts your letters in it, so you know where they are.' }),
  _gD('p3-molehill-door', 'Tam’s molehill door', 'wildlife', { craft: 1, price: 0, look: { c: '#6a4a30', c2: '#7a9a4a', h: 0.5, parts: [['bush', { y: -8, w: 52, h: 22, c: '#6a4a30' }], ['orb', { x: 2, y: -7, r: 8, c: '#7a9a4a' }]] }, blurb: 'A little round door in a molehill, for Tam. He comes up beside it some mornings.' }),
  _gD('p3-birthday-bunting', 'Birthday bunting', 'seasonal', { craft: 1, price: 0, w: 3, look: { c: '#7a5a3a', c2: '#d8352a', h: 1.8, parts: [['post', { x: -86, w: 4, h: 88 }], ['post', { x: 86, w: 4, h: 88 }], ['flag', { x: -80, y: -84, w: 160, h: 12, c: '#d8352a' }]] }, blurb: 'A string of bunting on two posts, for helping put a villager’s up on their birthday.' }),
  _gD('p3-party-lanterns', 'Party lanterns', 'seasonal', { craft: 1, price: 0, w: 3, effect: { kind: 'light' }, look: { c: '#7a5a3a', c2: '#f2d06a', h: 1.8, parts: [['post', { x: -86, w: 4, h: 88 }], ['post', { x: 86, w: 4, h: 88 }], ['lantern', { y: -70, r: 6 }]] }, blurb: 'From your own birthday in the vale: paper lanterns on a string, lit at dusk.' }),
  _gD('p3-mason-stone', 'A mason’s stone', 'ornament', { craft: 1, price: 0, look: { c: '#a8a090', c2: '#6a6458', h: 0.5, parts: [['box', { w: 26, h: 22 }]] }, blurb: 'Left over from mending the wall with Bramble, with a mason’s mark on it.' }),
  _gD('p3-toy-duck', 'A toy duck', 'ornament', { craft: 1, price: 0, look: { c: '#f2c43a', c2: '#e8602a', h: 0.25, parts: [['orb', { y: -5, r: 8 }], ['orb', { x: 5, y: -11, r: 4 }]] }, blurb: 'It floated down the brook while you were clearing it with Pip. Nobody has claimed it.' }),
  _gD('p3-cider-jug', 'A cider jug', 'ornament', { craft: 1, price: 0, look: { c: '#a86a3e', c2: '#e8d8b0', h: 0.4, parts: [['orb', { y: -9, r: 8 }], ['post', { y: -16, w: 6, h: 6 }]] }, blurb: 'From pressing apples with Quince. Empty. It smells of autumn.' }),
  _gD('p3-log-stack', 'A log stack', 'ornament', { craft: 1, price: 0, look: { c: '#c8a878', c2: '#7a5a3a', h: 0.9, parts: [['box', { w: 54, h: 40 }]] }, blurb: 'Stacked with Hollin. It leans. All good stacks lean.' }),
  _gD('p3-odd-job-sign', 'An odd-job sign', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#f4ecd8', h: 1.1, parts: [['post', { w: 4, h: 46 }], ['block', { y: -50, w: 48, h: 24 }]] }, blurb: '“Back in five minutes. Gone fishing. Signed, the post.” From swap-jobs day.' }),
  // (p3folk, builder 2) what campfire stories and friend treasure give: a toasting fork (your first golden marshmallow), a story stone (five
  // tales round a fire), a carved fireside bench (ten tales: a seat of its own kind) and the treasure tin (dug up for good, its lid scratched)
  _gD('p3-toasting-fork', 'A toasting fork', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#f2e6c8', h: 0.8, parts: [['post', { w: 3, h: 38 }], ['orb', { y: -40, r: 4, c: '#f2e6c8' }]] }, blurb: 'For marshmallows. Yours came out golden the first time. Pip has never managed it.' }),
  _gD('p3-story-stone', 'A story stone', 'ornament', { craft: 1, price: 0, look: { c: '#9a948a', c2: '#c8a050', h: 0.6, parts: [['stone', { w: 30 }], ['stone', { y: -14, w: 20 }]] }, blurb: 'Five tales told round a fire. Someone has scratched a little flame on it.' }),
  _gD('p3-fireside-bench', 'A carved fireside bench', 'seat', { craft: 1, price: 0, w: 2, effect: { kind: 'sit' }, look: { c: '#7a5a3a', c2: '#c8a878', h: 0.45, parts: [['box', { x: -34, w: 14, h: 12 }], ['box', { x: 34, w: 14, h: 12 }], ['block', { y: -22, w: 96, h: 9 }]] }, blurb: 'A log bench with tales carved down its side. Ten of them, so far.' }),
  _gD('p3-treasure-tin', 'A treasure tin', 'ornament', { craft: 1, price: 0, look: { c: '#8a929a', c2: '#c8a050', h: 0.35, parts: [['stone', { w: 26 }], ['box', { y: -10, w: 18, h: 9, c: '#8a929a' }]] }, blurb: 'The tin your friends dug up, and buried again, and dug up. Their names are scratched on the lid.' }),
  // (p7fair) the travelling fair's prizes (94-garden-zz-8fair-*.js): a season set of four tiers for each visit, won at its quick games, once a
  // game a fair day; two medals; never sold (craft: 1). Painted in 94-garden-native-painted-decor-8fair.js
  _gD('fair-windmill', 'Paper windmill', 'ornament', { craft: 1, price: 0, look: { c: '#c8453a', c2: '#f2c43a', h: 0.9 }, blurb: 'From the May fair. It turns in the smallest breeze, and in no breeze at all if you blow.' }),
  _gD('fair-goldfish', 'Goldfish in a bowl', 'ornament', { craft: 1, price: 0, look: { c: '#cfe6ee', c2: '#f08a2a', h: 0.6 }, blurb: 'From the May fair. He goes round and round. He seems to like it.' }),
  _gD('fair-tent-mini', 'Little striped tent', 'ornament', { craft: 1, price: 0, look: { c: '#c8453a', c2: '#f6ecd6', h: 0.8 }, blurb: 'From the May fair. Big enough for a beetle’s circus.' }),
  _gD('fair-horse', 'Carousel horse on a post', 'ornament', { craft: 1, price: 0, look: { c: '#f4ecdc', c2: '#c8453a', h: 1.4 }, blurb: 'From the May fair, the top shelf. It still goes up and down in the wind.' }),
  _gD('fair-pinwheel', 'Pinwheel', 'ornament', { craft: 1, price: 0, look: { c: '#3a7656', c2: '#e2b03a', h: 0.9 }, blurb: 'From the Lammas fair. A summer’s worth of spinning.' }),
  _gD('fair-fish-kite', 'Fish kite on a pole', 'ornament', { craft: 1, price: 0, look: { c: '#f08a2a', c2: '#3f7fa8', h: 1.4 }, blurb: 'From the Lammas fair. It swims in the air when the wind is up.' }),
  _gD('fair-swingboat-mini', 'Little swingboat', 'ornament', { craft: 1, price: 0, look: { c: '#2f8a8a', c2: '#e2b03a', h: 1 }, blurb: 'From the Lammas fair. It rocks if you touch it, and sometimes when you don’t.' }),
  _gD('fair-coconut-trophy', 'Coconut trophy', 'ornament', { craft: 1, price: 0, look: { c: '#e2b03a', c2: '#5a3a1e', h: 1 }, blurb: 'From the Lammas fair, the top shelf. A golden cup with a coconut in it, for no reason anyone can give.' }),
  _gD('fair-goose-vane', 'Goose weathervane', 'ornament', { craft: 1, price: 0, look: { c: '#3a3a40', c2: '#f4f0e6', h: 1.5 }, blurb: 'From the Goose fair. It points where the wind is going, and honks in spirit.' }),
  _gD('fair-toffee-cart', 'Toffee cart', 'ornament', { craft: 1, price: 0, look: { c: '#c8453a', c2: '#a8742a', h: 0.8 }, blurb: 'From the Goose fair. Empty. It still smells of toffee.' }),
  _gD('fair-helter-mini', 'Little helter-skelter', 'ornament', { craft: 1, price: 0, look: { c: '#f6ecd6', c2: '#c8453a', h: 1.5 }, blurb: 'From the Goose fair. The slide goes round it four times. Marbles love it.' }),
  _gD('fair-golden-goose', 'Golden goose', 'ornament', { craft: 1, price: 0, look: { c: '#e2b03a', c2: '#f4dc8a', h: 0.9 }, blurb: 'From the Goose fair, the top shelf. It does not lay anything. It has done enough.' }),
  _gD('fair-snowglobe', 'Snow globe', 'ornament', { craft: 1, price: 0, look: { c: '#cfe6ee', c2: '#f4f6f8', h: 0.6 }, blurb: 'From the wagons at the Frost Fair. Inside, it snows on a tiny quay.' }),
  _gD('fair-sledge-sign', 'Sledging sign', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#c8453a', h: 1.1 }, blurb: 'From the wagons at the Frost Fair. It points downhill, which is the right way.' }),
  _gD('fair-skate-stand', 'Pair of skates on a stand', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#c8d0d8', h: 0.9 }, blurb: 'From the wagons at the Frost Fair. For a pond, when it freezes. Carefully.' }),
  _gD('fair-frost-horse', 'Frost horse', 'ornament', { craft: 1, price: 0, look: { c: '#e8f0f6', c2: '#9ac0d8', h: 1.4 }, blurb: 'From the wagons at the Frost Fair, the top shelf. A carousel horse in winter white and silver.' }),
  _gD('fair-bell-medal', 'Strength bell medal', 'ornament', { craft: 1, price: 0, look: { c: '#e2b03a', c2: '#c8453a', h: 0.9 }, blurb: 'You rang the bell at the fair. Half the vale looked round.' }),
  _gD('fair-ride-ribbon', 'Carousel ribbon', 'ornament', { craft: 1, price: 0, look: { c: '#c8453a', c2: '#e2b03a', h: 0.8 }, blurb: 'For the first ride on the carousel with a friend on the next horse.' }),
  // the souvenir stall's things: coins your real work earned, and only at the stall while the fair is open (unlock.fair: gardenLockOf)
  _gD('fair-bunting', 'Fair bunting', 'ornament', { price: 40, unlock: { fair: 1 }, w: 2, look: { c: '#c8453a', c2: '#e2b03a', h: 1.1 }, blurb: 'A string of the fair’s own flags between two posts. Every day is a little bit fair day.' }),
  _gD('fair-lamps', 'Fair lamps', 'light', { price: 80, unlock: { fair: 1 }, effect: { kind: 'light' }, look: { c: '#3a3a40', c2: '#ffe28a', h: 1.6 }, blurb: 'A post of round fair bulbs that come on at dusk.' }),
  _gD('fair-sign', 'Fair sign', 'ornament', { price: 60, unlock: { fair: 1 }, look: { c: '#8a6a46', c2: '#f6ecd6', h: 1.2 }, blurb: 'A painted sign on two posts: Fair Days, with a gold star at each end.' }),
  _gD('fair-garden-tent', 'Striped garden tent', 'structure', { price: 120, unlock: { fair: 1 }, w: 2, h: 1, look: { c: '#c8453a', c2: '#f6ecd6', h: 1.6 }, blurb: 'A little striped tent of your own, flag on top.' }),
  _gD('fair-horse-post', 'Galloper on a post', 'ornament', { price: 150, unlock: { fair: 1 }, look: { c: '#f4ecdc', c2: '#2f4a6a', h: 1.5 }, blurb: 'A painted horse from an old carousel, on a striped post.' }),
  // (p7fair step 2) the Vale Show's rosettes (once a Show each, with their coins), the three-legged race's ribbon and the tug-of-war knot
  // (once a fair), the keepsakes two friends both get when both went to a fair one invited the other to, and the painted year wheel (four
  // stamps in a year). Never sold. Painted in 94-garden-native-painted-decor-8fair2.js
  _gD('fair-rosette-1', 'Vale Show red rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#c8453a', h: 1.1 }, blurb: 'The red rosette: the best in its class at the Vale Show. The judges wrote “firm” on the card, and meant it kindly.' }),
  _gD('fair-rosette-2', 'Vale Show blue rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#3f6ab0', h: 1 }, blurb: 'The blue rosette, next to the best at the Vale Show. Only just. The judges argued about it all through tea.' }),
  _gD('fair-rosette-3', 'Vale Show yellow rosette', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#e2b03a', h: 1 }, blurb: 'The yellow rosette from the Vale Show, out of everyone you know.' }),
  _gD('fair-rosette-hc', 'Highly commended', 'ornament', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#3a7656', h: 0.9 }, blurb: 'Highly commended at the Vale Show. A green card. The best colour, Thistle says.' }),
  _gD('fair-race-ribbon', 'Three-legged race ribbon', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#c8453a', h: 1 }, blurb: 'From the three-legged race at the fair, with the scarf you were tied with still knotted round the post.' }),
  _gD('fair-tug-knot', 'Tug-of-war knot', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#c8b48a', h: 0.8 }, blurb: 'The knot from the middle of the tug-of-war rope, on a stump. It has been in a lot of straw.' }),
  _gD('fair-pair-may', 'May fair keepsake', 'ornament', { craft: 1, price: 0, look: { c: '#3a7656', c2: '#e86a8a', h: 0.9 }, blurb: 'One of a pair of carousel tokens from the May fair. Your friend has the other one.' }),
  _gD('fair-pair-lammas', 'Lammas fair keepsake', 'ornament', { craft: 1, price: 0, look: { c: '#e2b03a', c2: '#c8453a', h: 0.9 }, blurb: 'One of a pair of carousel tokens from the Lammas fair. Your friend has the other one.' }),
  _gD('fair-pair-goose', 'Goose fair keepsake', 'ornament', { craft: 1, price: 0, look: { c: '#a8582a', c2: '#f4f0e6', h: 0.9 }, blurb: 'One of a pair of carousel tokens from the Goose fair. Your friend has the other one.' }),
  _gD('fair-pair-frost', 'Frost Fair keepsake', 'ornament', { craft: 1, price: 0, look: { c: '#9ac0d8', c2: '#f4f6f8', h: 0.9 }, blurb: 'One of a pair of carousel tokens from the wagons at the Frost Fair. Your friend has the other one.' }),
  _gD('fair-year-wheel', 'The year wheel', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a46', c2: '#e2b03a', h: 1.4 }, blurb: 'A painted wheel of the year on a post: a stamp on it for everything you went to. Four or more, and it was a good year.' }),
  // 2.23: made at the crafting bench (94-garden-craft-0rules.js), never sold: craft: 1 keeps them out of the shop, price 0 means the market pays nothing for them
  _gD('flower-barrow', 'Flower barrow', 'planter', { craft: 1, price: 0, w: 2, look: { c: '#a86a3a', c2: '#e87a9a', h: 0.7, parts: [['box', { w: 40, h: 18, y: -6 }], ['post', { x: -24, w: 4, h: 10, y: 0 }], ['orb', { x: 16, r: 6, y: 2, c: '#3a3a3a' }], ['bush', { x: -8, y: -22, w: 20, clip: 'sway' }], ['bush', { x: 10, y: -22, w: 16, clip: 'sway' }]] }, blurb: 'Parked for good.' }),
  _gD('herb-rack', 'Drying rack', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a44', c2: '#7aa45a', h: 0.9, parts: [['post', { x: -16, w: 4, h: 44 }], ['post', { x: 16, w: 4, h: 44 }], ['block', { y: -42, w: 42, h: 4 }], ['bush', { x: -9, y: -20, w: 11, h: 18, clip: 'sway' }], ['bush', { x: 9, y: -20, w: 11, h: 18, clip: 'sway' }]] }, blurb: 'Hang it, forget it, cook with it.' }),
  _gD('apple-crate', 'Apple crate', 'ornament', { craft: 1, price: 0, look: { c: '#b08a58', c2: '#d8453a', h: 0.5, parts: [['box', { w: 34, h: 18 }], ['orb', { x: -9, y: -15, r: 6 }], ['orb', { x: 3, y: -16, r: 6 }], ['orb', { x: 11, y: -14, r: 5 }]] }, blurb: 'Help yourself.' }),
  _gD('lantern-gourd', 'Gourd lantern', 'light', { craft: 1, price: 0, effect: { kind: 'light' }, look: { c: '#e88a3c', c2: '#ffd070', h: 0.7, parts: [['post', { w: 4, h: 26 }], ['lantern', { y: -26, r: 9 }]] }, blurb: 'A soft orange glow, and a slightly smug face.' }),
  _gD('driftwood-seat', 'Driftwood seat', 'seat', { craft: 1, price: 0, w: 2, effect: { kind: 'sit' }, look: { c: '#b8a58a', c2: '#8a7a60', h: 0.5, parts: [['block', { w: 54, h: 9, y: -10 }], ['stone', { x: -18, w: 14 }], ['stone', { x: 18, w: 14 }]] }, blurb: 'It came a long way to be sat on.' }),
  _gD('bee-skep', 'Straw skep', 'wildlife', { craft: 1, price: 0, look: { c: '#d8b060', c2: '#8a6a3a', h: 0.7, parts: [['post', { w: 7, h: 16 }], ['block', { y: -16, w: 28, h: 4 }], ['orb', { y: -18, r: 14 }], ['orb', { y: -34, r: 8 }]] }, blurb: 'Bees approve of the thatch.' }),
  _gD('fish-flag', 'Fish flag', 'angling', { craft: 1, price: 0, look: { c: '#4a7ab0', c2: '#f4ead8', h: 1.1, parts: [['post', { w: 4, h: 62 }], ['flag', { x: 2, y: -60, w: 24, h: 12, clip: 'flutter' }]] }, blurb: 'It tells the wind which way the fish went.' }),
  /* the catching overhaul: bugs come to these (effect.what: their shape), and what the lake gives you. Drawn by gartDefine in 94-garden-fish-9world.js */
  _gD('log-pile', 'Log pile', 'wildlife', { price: 30, lv: 3, look: { c: '#7a5636', c2: '#a87c4f', h: 0.5 }, effect: { kind: 'habitat', what: ['beetle', 'stag', 'ladybird', 'spider', 'snail'] }, blurb: 'Beetles move in. So do things that eat beetles.' }),
  _gD('butterfly-bush', 'Butterfly bush', 'wildlife', { price: 45, lv: 4, look: { c: '#5a8a4a', c2: '#a86ad8', h: 1.1 }, effect: { kind: 'habitat', what: ['butterfly', 'bee'] }, blurb: 'Long purple spikes. Butterflies come from all over.' }),
  // (2.76) the moth sheet is after dark's now, with the night things further down (it was here too, and the shop showed it twice); it still draws moths, fireflies and cicadas (its habitat)
  _gD('firefly-jar', 'Firefly jar', 'angling', { craft: 1, price: 0, look: { c: '#d8ecd8', c2: '#ffe25a', h: 0.7 }, blurb: 'Dark all day. At dusk it wakes up.' }),
  _gD('boot-planter', 'Boot planter', 'angling', { craft: 1, price: 0, look: { c: '#7a5a3a', c2: '#e8607a', h: 0.8 }, blurb: 'Somebody lost this. Now it has daisies.' }),
  _gD('can-chimes', 'Tin can chimes', 'angling', { craft: 1, price: 0, look: { c: '#b8bcc0', c2: '#6a4426', h: 1.3 }, blurb: 'They clink in the wind. Not badly.' }),
  _gD('sea-chest', 'Sunken chest', 'angling', { craft: 1, price: 0, look: { c: '#7a4a2a', c2: '#e8c24a', h: 0.6 }, blurb: 'You read the map, and you found it.' }),
  _gD('ship-wheel', 'Ship’s wheel', 'angling', { craft: 1, price: 0, look: { c: '#7a4a2a', c2: '#c8a23a', h: 1.2 }, blurb: 'From the old wreck, by way of a second map.' }),
  _gD('figurehead', 'Figurehead', 'angling', { craft: 1, price: 0, look: { c: '#c8a46a', c2: '#3f6f8a', h: 1.5 }, blurb: 'She has looked out over this lake a long time.' }),
  _gD('rosette-stand', 'Festival rosette', 'angling', { craft: 1, price: 0, look: { c: '#d8452a', c2: '#e8c24a', h: 1 }, blurb: 'Weighed in, and judged. Friends can see the ribbon.' }),
  _gD('thing-cast', 'Plaster footprint', 'angling', { craft: 1, price: 0, w: 2, look: { c: '#e8e4d8', c2: '#3f6f8a', h: 0.5 }, blurb: 'Five sightings, and this washed up. Nobody can say what made it.' }),
  _gD('legend-plaque', 'Legend plaque', 'angling', { craft: 1, price: 0, look: { c: '#6a4a2e', c2: '#e8c24a', h: 1.1 }, blurb: 'The old angler carved it himself. All four.' }),
  // the shore's games (94-garden-tide-7castle.js to -d-spot.js): won, never sold; painted in 94-garden-native-painted-decor-9shore.js
  _gD('shore-rosette', 'Shore rosette', 'ornament', { craft: 1, price: 0, look: { c: '#3a8ab0', c2: '#e8c24a', h: 1, parts: [['post', { w: 4, h: 36 }], ['orb', { y: -46, r: 13, c: '#3a8ab0' }], ['orb', { y: -46, r: 6, c: '#f4e6d0' }]] }, blurb: 'Won on the sand: a flag on a sandcastle, or a crab over the line first.' }),
  _gD('crab-cup', 'Crab race cup', 'ornament', { craft: 1, price: 0, look: { c: '#c8d0d8', c2: '#c8563a', h: 0.9, parts: [['box', { w: 22, h: 8, c: '#8a6a4a' }], ['post', { y: -8, w: 6, h: 10 }], ['orb', { y: -30, r: 12 }], ['orb', { y: -44, r: 5, c: '#c8563a' }]] }, blurb: 'Five races won at the rock pools. The crab on top thinks it won them all.' }),
  _gD('bottle-rack', 'Bottle rack', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a44', c2: '#8ec4b0', h: 0.8, parts: [['box', { w: 40, h: 26 }], ['orb', { x: -10, y: -20, r: 5, c: '#8ec4b0' }], ['orb', { x: 2, y: -20, r: 5, c: '#7aa0c8' }], ['orb', { x: 12, y: -20, r: 5, c: '#e4eeee' }]] }, blurb: 'For the bottles the sea brought you, notes and all.' }),
  _gD('skim-stone', 'Pip’s champion stone', 'ornament', { craft: 1, price: 0, look: { c: '#6a7480', c2: '#e8c24a', h: 0.6, parts: [['box', { w: 24, h: 8, c: '#8a6a4a' }], ['stone', { y: -8, w: 22 }]] }, blurb: 'The flattest stone in the vale. Pip will want it back next month.' }),
  _gD('pits-board', 'Pebble pits board', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#8a6a44', c2: '#9a968c', h: 0.3, parts: [['box', { w: 60, h: 10 }]] }, blurb: 'Carved for whoever beat every one of the folk at pebble pits.' }),
  _gD('spotter-frame', 'Group photo frame', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#a87c4f', c2: '#f4e6c8', h: 1.6, parts: [['post', { x: -20, w: 4, h: 60 }], ['post', { x: 20, w: 4, h: 60 }], ['block', { y: -60, w: 50, h: 5 }], ['block', { y: -20, w: 50, h: 5 }]] }, blurb: 'A whole spotter card, done together. Stand behind it with your friends for a photo.' }),
  /* rewards: made at the builder's yard from materials (94-garden-rewards-0rules.js, GR_DESIGN; docs/dev/REWARDS.md). Ids are stable. Paths, fences and ground are drawn in 94-garden-rewards-1art.js */
  _gD('rw-path-bark', 'Bark path', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#8a6642', c2: '#6a4c30', h: 0 }, blurb: 'Soft underfoot, and it smells of the woods.' }),
  _gD('rw-path-cobble', 'Cobbles', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#b5ad9e', c2: '#857d70', h: 0 }, blurb: 'Round stones, laid one at a time.' }),
  _gD('rw-path-sleeper', 'Old sleepers', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#6f5035', c2: '#6f6650', h: 0 }, blurb: 'Thick old beams set in the ground.' }),
  _gD('rw-path-shell', 'Shell path', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#e9e2d2', c2: '#d8cdb8', h: 0 }, blurb: 'Crushed shell from the lake shore.' }),
  _gD('rw-fence-hurdle', 'Hazel hurdle', 'fence', { craft: 1, price: 0, rot: 1, look: { c: '#9a7a4e', c2: '#6a4e2e', h: 0.55 }, blurb: 'A woven panel you could carry under one arm.' }),
  _gD('rw-fence-kerb', 'Stone kerb', 'fence', { craft: 1, price: 0, rot: 1, look: { c: '#a39b8c', c2: '#6f685c', h: 0.2 }, blurb: 'A low line of stones, to say where things stop.' }),
  _gD('rw-fence-rope', 'Rope and posts', 'fence', { craft: 1, price: 0, rot: 1, look: { c: '#7a5a3a', c2: '#d8c48e', h: 0.55 }, blurb: 'Like the way down to a harbour.' }),
  _gD('rw-ground-bark', 'Bark chips', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#7a5636', c2: '#5e4128', h: 0 }, blurb: 'Dark ground for under the shrubs.' }),
  _gD('rw-ground-clover', 'Clover lawn', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#6f9f4e', c2: '#5b8a3e', h: 0 }, blurb: 'Soft green, with a few white flowers.' }),
  _gD('rw-ground-moss', 'Moss', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#58803f', c2: '#476b32', h: 0 }, blurb: 'Deep, quiet green.' }),
  _gD('rw-ground-sand', 'Pale sand', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#e4d6ae', c2: '#d3c294', h: 0 }, blurb: 'A little of the seaside.' }),
  _gD('rw-ground-slate', 'Slate chips', 'path', { craft: 1, price: 0, layer: 'ground', look: { c: '#6c7480', c2: '#59616c', h: 0 }, blurb: 'Blue-grey, and smart with anything green.' }),
  _gD('rw-orn-logs', 'Log stack', 'ornament', { craft: 1, price: 0, look: { c: '#8a6642', c2: '#d8bd8e', h: 0.5, parts: [['block', { w: 40, h: 8 }], ['block', { y: -8, w: 34, h: 8, c: '#a87c4f' }], ['block', { y: -16, w: 24, h: 8 }], ['orb', { x: 18, y: -1, r: 3, c: '#d8bd8e' }], ['orb', { x: 15, y: -9, r: 3, c: '#d8bd8e' }]] }, blurb: 'Good timber, kept dry.' }),
  _gD('rw-orn-marker', 'Way marker', 'ornament', { craft: 1, price: 0, look: { c: '#8a6642', c2: '#d8453a', h: 0.9, parts: [['post', { h: 44, w: 7 }], ['flag', { x: 2, y: -42, w: 18, h: 9, c: '#d8453a' }], ['stone', { x: -9, w: 12 }], ['stone', { x: 9, w: 10 }]] }, blurb: 'It marks the way, and that you came this far.' }),
  _gD('rw-orn-cairn', 'Little cairn', 'ornament', { craft: 1, price: 0, look: { c: '#a39b8c', c2: '#c4bdae', h: 0.6, parts: [['stone', { w: 28 }], ['stone', { y: -9, w: 20 }], ['stone', { y: -16, w: 14 }], ['stone', { y: -21, w: 9 }]] }, blurb: 'Nobody can walk past without adding one in their head.' }),
  _gD('rw-orn-sheaf', 'Reed sheaves', 'ornament', { craft: 1, price: 0, look: { c: '#b9a860', c2: '#7a5636', h: 0.8, parts: [['post', { x: -11, h: 34, w: 8 }], ['post', { x: 0, h: 42, w: 9 }], ['post', { x: 11, h: 32, w: 8 }], ['block', { y: -12, w: 34, h: 4, c: '#7a5636' }]] }, blurb: 'Tied up and left to dry, from the edge of the lake.' }),
  _gD('rw-orn-urn', 'Stone urn', 'ornament', { craft: 1, price: 0, look: { c: '#b5ad9e', c2: '#3f7a3a', h: 0.9, parts: [['block', { w: 24, h: 6 }], ['post', { y: -6, w: 8, h: 8 }], ['pot', { y: -14, w: 28, h: 18 }], ['bush', { y: -32, w: 22, h: 14 }]] }, blurb: 'For someone with a lot of land and something to say about it.' }),
  _gD('rw-yard', 'Builder’s stack', 'ornament', { craft: 1, price: 0, w: 2, look: { c: '#8a6642', c2: '#a39b8c', h: 0.6, parts: [['block', { x: -18, w: 34, h: 8 }], ['block', { x: -18, y: -8, w: 26, h: 8, c: '#a87c4f' }], ['stone', { x: 14, w: 22 }], ['stone', { x: 22, y: -8, w: 12 }], ['post', { x: 30, h: 22, w: 4, c: '#c9a26a' }], ['post', { x: 36, h: 18, w: 4, c: '#c9a26a' }]] }, blurb: 'Your timber, stone and pegs, stacked by the path.' }),
  /* themed (drawn in 94-garden-style-3decor.js). Those with craft: 1 are made at the yard (GR_DESIGN). */
  _gD('dc-beach-hut', 'Beach hut', 'structure', { price: 70, lv: 8, look: { c: '#3a8ac4', c2: '#fbf5ec', h: 1.4 }, blurb: 'Seaside. Room inside for one deckchair and a lot of sand.' }),
  _gD('dc-lighthouse', 'Little lighthouse', 'structure', { price: 110, lv: 14, effect: { kind: 'light' }, look: { c: '#fbf5ec', c2: '#d8352a', h: 1.8 }, blurb: 'Seaside. It turns its light on the neighbours after dark.' }),
  _gD('dc-anchor', 'Old anchor', 'ornament', { price: 24, lv: 5, look: { c: '#4a525c', c2: '#d8c48e', h: 1 }, blurb: 'Seaside. It has stopped going anywhere.' }),
  _gD('dc-lobster-pots', 'Lobster pots', 'angling', { price: 18, lv: 4, look: { c: '#c8a46a', c2: '#8a6642', h: 0.8 }, blurb: 'Seaside. A stack of them, and one red float.' }),
  _gD('dc-buoy', 'Striped buoy', 'ornament', { price: 12, lv: 3, look: { c: '#d8352a', c2: '#fbf5ec', h: 0.8 }, blurb: 'Seaside. Washed up, and rather pleased about it.' }),
  _gD('dc-sandcastle', 'Sandcastle', 'ornament', { price: 10, unlock: { season: 'summer' }, look: { c: '#e4d6ae', c2: '#d8452a', h: 0.8 }, blurb: 'Seaside. With a flag on top, to show who is in charge.' }),
  _gD('dc-shell-pile', 'Heap of shells', 'ornament', { craft: 1, price: 0, look: { c: '#f0d8c0', c2: '#e8b8b0', h: 0.4 }, blurb: 'Seaside. Each one picked up and carried home.' }),
  _gD('dc-net-rack', 'Drying nets', 'angling', { craft: 1, price: 0, w: 2, look: { c: '#7a5a3a', c2: '#c8b68a', h: 1 }, blurb: 'Seaside. Hung out with their corks, smelling of harbour.' }),
  _gD('dc-milk-churns', 'Milk churns', 'ornament', { price: 16, lv: 3, look: { c: '#b8c0c6', c2: '#8a9298', h: 0.7 }, blurb: 'Cottage. Waiting at the gate for a cart that has stopped coming.' }),
  _gD('dc-washing-line', 'Washing line', 'structure', { w: 2, price: 22, lv: 4, look: { c: '#7a5a3a', c2: '#e8607a', h: 1.1 }, blurb: 'Cottage. Friends can see your socks.' }),
  _gD('dc-clay-oven', 'Clay oven', 'structure', { price: 40, lv: 7, effect: { kind: 'light' }, look: { c: '#c8855a', c2: '#a39b8c', h: 0.9 }, blurb: 'Cottage. It glows at dusk and smells of bread.' }),
  _gD('dc-cottage-gate', 'Cottage gate', 'fence', { craft: 1, price: 0, rot: 1, col: 'none', look: { c: '#efe8d8', c2: '#6a4a2a', h: 0.8 }, blurb: 'Cottage. White pickets, and it never quite shuts.' }),
  /* your own house (94-garden-house-*.js): things for indoors. indoor: never set out in the garden. hp: where it goes (floor, wall,
     rug, top: a small thing on a table or the floor), hw/hd/hh: width, depth on the floor and height in room px (the player is about
     72 tall indoors), top: a surface small things stand on, fk: what it does, lit: a light you switch, rot: it can face the other way */
  ..._gdHouseRows([
    ['hf-cottage-bed', 'Cottage bed', 85, { dye: 1, hp: 'floor', hw: 154, hd: 38, hh: 67, fk: 'bed', look: { c: '#9a6a3c', c2: '#c8584a' }, blurb: 'Home. A wooden bed with a patchwork quilt, still warm from the morning.' }],
    ['hf-brass-bed', 'Brass bed', 130, { lv: 8, dye: 1, hp: 'floor', hw: 149, hd: 38, hh: 79, fk: 'bed', look: { c: '#d8b45a', c2: '#e8eef4' }, blurb: 'Home. Brass rails, a white quilt, and a squeak only on the left.' }],
    ['hf-stool', 'Three-legged stool', 12, { hp: 'floor', hw: 28, hd: 13, hh: 26, fk: 'seat', look: { c: '#a87c4f', c2: '#6f4a28' }, blurb: 'Home. Never wobbles, whatever the floor.' }],
    ['hf-ladder-chair', 'Ladder-back chair', 24, { hp: 'floor', hw: 34, hd: 18, hh: 74, fk: 'seat', rot: 1, look: { c: '#8a5a32', c2: '#d8c08a' }, blurb: 'Home. A rush seat and a back like a little ladder.' }],
    ['hf-armchair', 'Fireside armchair', 65, { dye: 1, hp: 'floor', hw: 67, hd: 30, hh: 72, fk: 'seat', rot: 1, look: { c: '#7a3a3a', c2: '#d8b888' }, blurb: 'Home. Deep, worn, and shaped to whoever sat in it last.' }],
    ['hf-rocking-chair', 'Rocking chair', 60, { lv: 4, hp: 'floor', hw: 49, hd: 25, hh: 79, fk: 'seat', rot: 1, look: { c: '#6a4426', c2: '#e8d8b0' }, blurb: 'Home. It rocks a little on its own when the door is opened.' }],
    ['hf-settle', 'Oak settle', 70, { lv: 6, dye: 1, hp: 'floor', hw: 108, hd: 25, hh: 85, fk: 'seat', look: { c: '#6a4a2a', c2: '#a8603a' }, blurb: 'Home. A high-backed bench that keeps the draught off.' }],
    ['hf-kitchen-table', 'Scrubbed kitchen table', 50, { hp: 'floor', hw: 118, hd: 33, hh: 48, top: _gdF({ h: 48, w: 108 }), fk: 'table', look: { c: '#c8a878', c2: '#8a6a40' }, blurb: 'Home. Pale with scrubbing. Things can stand on it.' }],
    ['hf-tea-table', 'Round tea table', 36, { lv: 2, hp: 'floor', hw: 52, hd: 21, hh: 44, top: _gdF({ h: 44, w: 46 }), fk: 'table', look: { c: '#8a5a32', c2: '#f4ecd8' }, blurb: 'Home. Just big enough for a pot and two cups.' }],
    ['hf-oak-chest', 'Oak chest', 40, { hp: 'floor', hw: 71, hd: 25, hh: 41, top: _gdF({ h: 41, w: 61 }), fk: 'store', look: { c: '#7a5432', c2: '#d8b45a' }, blurb: 'Home. Your cottage chest: everything for indoors is kept in it.' }],
    ['hf-dresser', 'Kitchen dresser', 80, { hp: 'floor', hw: 93, hd: 23, hh: 125, fk: 'store', look: { c: '#5a7a8a', c2: '#f4f0e6' }, blurb: 'Home. Plates on the rack, and a drawer that sticks.' }],
    ['hf-bookcase', 'Bookcase', 70, { lv: 5, hp: 'floor', hw: 75, hd: 21, hh: 131, fk: 'books', look: { c: '#6a4426', c2: '#a83a3a' }, blurb: 'Home. Almanacs, seed lists and a very long novel.' }],
    ['hf-geranium', 'Geranium on a stand', 28, { hp: 'floor', hw: 38, hd: 16, hh: 71, fk: 'plant', look: { c: '#7a5432', c2: '#e04a4a' }, blurb: 'Home. Red as a pillar box, and it wants the light.' }],
    ['hf-standard-lamp', 'Standard lamp', 45, { lv: 3, hp: 'floor', hw: 39, hd: 18, hh: 116, fk: 'light', lit: 1, look: { c: '#6a5038', c2: '#f0d8a0' }, blurb: 'Home. A tall lamp with a fringed shade. Click it to switch it on.' }],
    ['hf-candlestick', 'Brass candlestick', 12, { hp: 'top', hw: 13, hd: 8, hh: 28, fk: 'light', lit: 1, look: { c: '#d8b45a', c2: '#f4ecd8' }, blurb: 'Home. One candle in a brass holder. Stands on a table or on the floor.' }],
    ['hf-oil-lamp', 'Oil lamp', 28, { lv: 2, hp: 'top', hw: 20, hd: 10, hh: 38, fk: 'light', lit: 1, look: { c: '#3a6a5a', c2: '#fff0c0' }, blurb: 'Home. A glass chimney and a warm, steady flame.' }],
    ['hf-fern-pot', 'Fern in a pot', 16, { hp: 'top', hw: 33, hd: 11, hh: 38, fk: 'plant', look: { c: '#b86a44', c2: '#4f8f46' }, blurb: 'Home. Happy anywhere a little out of the sun.' }],
    ['hf-rag-rug', 'Rag rug', 20, { dye: 1, hp: 'rug', hw: 108, hd: 34, hh: 5, fk: 'rug', look: { c: '#a8604a', c2: '#c8b078' }, blurb: 'Home. Made from old shirts. Chairs and tables can stand on it.' }],
    ['hf-braided-rug', 'Braided oval rug', 36, { lv: 2, dye: 1, hp: 'rug', hw: 123, hd: 41, hh: 5, fk: 'rug', look: { c: '#5a7a9a', c2: '#e8c070' }, blurb: 'Home. Round and round, in blue and honey.' }],
    ['hf-wall-shelf', 'Wall shelf with jars', 24, { hp: 'wall', hw: 82, hd: 0, hh: 34, fk: 'shelf', look: { c: '#8a5a32', c2: '#e8b84a' }, blurb: 'Home. Jam, pickles and one jar nobody can open.' }],
    ['hf-picture', 'A painted picture', 32, { hp: 'wall', hw: 54, hd: 0, hh: 44, fk: 'picture', v: 3, look: { c: '#c8a050', c2: '#6a9ac8' }, blurb: 'Home. The hills, the falls or the quay, in a gilt frame.' }],
    // (p3folk) for knowing what everyone in the vale loves to eat: never sold; painted in 94-garden-native-painted-decor-8p3folk.js
    ['hf-p3-plate-rack', 'Plate rack of the vale', 0, { craft: 1, hp: 'wall', hw: 92, hd: 0, hh: 56, fk: 'shelf', look: { c: '#8a5a32', c2: '#f4ecd8' }, blurb: 'Home. Nine plates, one for each of the vale’s folk, in their colours. You know what they all love to eat.' }],
    // (p3folk) the Moments book's pictures: a framed pressing of five flowers for every five pages; painted in 94-garden-native-painted-decor-8p3folk.js
    ['hf-p3-moments-1', 'Pressed flowers, framed', 0, { craft: 1, hp: 'wall', hw: 60, hd: 0, hh: 48, fk: 'picture', look: { c: '#c8a050', c2: '#e8dcc8' }, blurb: 'Home. Five flowers pressed in the Moments book, in a frame: a maple leaf, a forget-me-not, a moon daisy, a marsh marigold and a dandelion clock.' }],
    ['hf-p3-moments-2', 'More pressed flowers, framed', 0, { craft: 1, hp: 'wall', hw: 60, hd: 0, hh: 48, fk: 'picture', look: { c: '#8a6a44', c2: '#ece4d4' }, blurb: 'Home. Five more from the Moments book: apple blossom, clover, a buttercup, a violet and a snowdrop.' }],
    ['hf-mirror', 'Little mirror', 36, { lv: 3, hp: 'wall', hw: 38, hd: 0, hh: 49, fk: 'picture', look: { c: '#d8b45a', c2: '#cfe4ec' }, blurb: 'Home. Just right for checking your hat on the way out.' }],
    ['hf-wall-clock', 'Wall clock', 45, { lv: 5, hp: 'wall', hw: 41, hd: 0, hh: 54, fk: 'clock', look: { c: '#6a4426', c2: '#f4ecd8' }, blurb: 'Home. It keeps the real time, and ticks.' }],
    ['hf-fairy-lights', 'Fairy lights', 35, { lv: 2, hp: 'string', hw: 140, hd: 0, hh: 30, fk: 'lights', look: { c: '#2e3a2a', c2: '#ffd86a' }, blurb: 'Home. A reel of little lights: pin one end up, walk, pin the other. They come on by themselves at dusk.' }],
    ['hf-guest-book', 'Guest book on a stand', 30, { hp: 'floor', hw: 30, hd: 14, hh: 58, fk: 'guestbook', look: { c: '#6a4426', c2: '#f4ecd8' }, blurb: 'Home. An open book on a little stand: friends who come in write a line in it.' }],
    ['hf-dye-pot', 'Dye pot', 40, { lv: 2, hp: 'floor', hw: 46, hd: 20, hh: 46, fk: 'dye', look: { c: '#b87333', c2: '#3f6ea8' }, blurb: 'Home. A copper pot on a trivet: boil a crop in it and dip your rugs, quilts and cushions.' }],
    ['hf-banner', 'Your banner, framed', 0, { craft: 1, hp: 'wall', hw: 42, hd: 0, hh: 58, fk: 'banner', look: { c: '#f4ecd8', c2: '#c8402e' }, blurb: 'Home. Your own banner, the one that flies outside, on a little pole for the wall.' }],
    // finishes: pressed on to a room's walls or floor; the old one goes back in your things (limewash and bare boards are always yours)
    ['hfw-limewash', 'Limewash', 0, { finish: 'wall', craft: 1, look: { c: '#efe6d2', c2: '#d8ccb0' }, blurb: 'Home. Plain chalky white, the way the cottage began.' }],
    ['hfw-rose-sprig', 'Rose sprig paper', 40, { finish: 'wall', look: { c: '#f2e6d4', c2: '#d86a7a' }, blurb: 'Home. Little pink roses on cream, for the walls.' }],
    ['hfw-sage-stripe', 'Sage stripe paper', 40, { lv: 2, finish: 'wall', look: { c: '#c8d4b0', c2: '#8aa07a' }, blurb: 'Home. Soft green stripes, for the walls.' }],
    ['hfw-matchboard', 'Painted matchboard', 46, { lv: 3, finish: 'wall', look: { c: '#9ab8b4', c2: '#6a8a86' }, blurb: 'Home. Boarding painted duck-egg blue, waist high and up.' }],
    ['hfw-willow-tile', 'Willow pattern tiles', 55, { lv: 5, finish: 'wall', look: { c: '#f4f6f8', c2: '#3a64a8' }, blurb: 'Home. Blue and white tiles, each with its own little scene.' }],
    ['hfw-night-stars', 'Night sky paper', 55, { lv: 7, finish: 'wall', look: { c: '#243a6a', c2: '#f4d878' }, blurb: 'Home. Deep blue with gold stars, for the walls.' }],
    ['hff-boards', 'Bare boards', 0, { finish: 'floor', craft: 1, look: { c: '#9a6a3c', c2: '#6a4426' }, blurb: 'Home. Old oak boards, worn pale where people walk.' }],
    ['hff-flags', 'Flagstone floor', 40, { finish: 'floor', look: { c: '#a8a296', c2: '#6e6a60' }, blurb: 'Home. Big cool slabs of stone, laid with care.' }],
    ['hff-red-tiles', 'Red quarry tiles', 40, { lv: 2, finish: 'floor', look: { c: '#b8583a', c2: '#7a3424' }, blurb: 'Home. Warm red tiles that shine when they are swept.' }],
    ['hff-rush-matting', 'Rush matting', 30, { lv: 3, finish: 'floor', look: { c: '#c8b078', c2: '#9a8050' }, blurb: 'Home. Woven rushes, soft underfoot and smelling of summer.' }],
    ['hff-chequer', 'Chequered tiles', 50, { lv: 6, finish: 'floor', look: { c: '#f0ece4', c2: '#2e3440' }, blurb: 'Home. Black and white, like a very tidy board game.' }],
  ]),
  _gD('dc-tea-table', 'Tea table', 'seat', { price: 20, lv: 4, look: { c: '#fbf5ec', c2: '#3a8ac4', h: 0.8 }, blurb: 'Cottage. The pot is still warm.' }),
  _gD('dc-sleeping-cat', 'Sleeping cat', 'ornament', { price: 30, lv: 6, look: { c: '#e8903a', c2: '#fbf5ec', h: 0.4 }, blurb: 'Cottage. Made of stone, painted ginger, and just as hard to move.' }),
  _gD('dc-lavender-tub', 'Lavender tub', 'planter', { craft: 1, price: 0, look: { c: '#a87c4f', c2: '#8a6ac8', h: 0.8 }, blurb: 'Cottage. A half barrel of purple.' }),
  _gD('dc-gravestone', 'Mossy gravestone', 'ornament', { price: 14, unlock: { season: 'autumn' }, look: { c: '#a39b8c', c2: '#5a8a4a', h: 0.7 }, blurb: 'Spooky. Nobody can read the name now.' }),
  _gD('dc-crooked-fence', 'Crooked railings', 'fence', { price: 4, rot: 1, unlock: { season: 'autumn' }, look: { c: '#3a3a42', c2: '#22222a', h: 0.7 }, blurb: 'Spooky. Every spike leans its own way.' }),
  _gD('dc-cauldron', 'Bubbling cauldron', 'ornament', { price: 45, unlock: { season: 'autumn' }, effect: { kind: 'light' }, look: { c: '#2a2a32', c2: '#7ae84a', h: 0.8 }, blurb: 'Spooky. Soup, most likely.' }),
  _gD('dc-raven-post', 'Raven on a post', 'ornament', { price: 20, lv: 5, look: { c: '#54392a', c2: '#22222a', h: 1.1 }, blurb: 'Spooky. It watches you dig.' }),
  _gD('dc-sheet-ghost', 'Sheet ghost', 'seasonal', { price: 15, unlock: { event: 'halloween' }, look: { c: '#f6f6fb', c2: '#1a1a22', h: 1 }, blurb: 'Spooky. Somebody will want that sheet back.' }),
  _gD('dc-dead-tree', 'Dead tree', 'ornament', { craft: 1, price: 0, look: { c: '#3a2a22', c2: '#22222a', h: 1.6 }, blurb: 'Spooky. With a crow who has opinions.' }),
  _gD('dc-pumpkin-stack', 'Pumpkin stack', 'seasonal', { price: 22, unlock: { season: 'autumn' }, effect: { kind: 'light' }, look: { c: '#e87a1a', c2: '#ffd36a', h: 0.8 }, blurb: 'Spooky. Three grins, lit at dusk.' }),
  _gD('dc-fir-tree', 'Decorated fir', 'seasonal', { price: 40, unlock: { season: 'winter' }, effect: { kind: 'light' }, look: { c: '#3a7a42', c2: '#d8352a', h: 1.5 }, blurb: 'Festive. It twinkles after dark.' }),
  _gD('dc-gift-pile', 'Pile of presents', 'seasonal', { price: 16, unlock: { season: 'winter' }, look: { c: '#d8352a', c2: '#f2c432', h: 0.6 }, blurb: 'Festive. All empty, so nobody tell anyone.' }),
  _gD('dc-candy-cane', 'Giant candy cane', 'seasonal', { price: 12, unlock: { season: 'winter' }, look: { c: '#fbf5ec', c2: '#d8352a', h: 0.9 }, blurb: 'Festive. Taller than is sensible.' }),
  _gD('dc-maypole', 'Maypole', 'seasonal', { price: 35, unlock: { season: 'spring' }, look: { c: '#c8a46a', c2: '#d8352a', h: 1.8 }, blurb: 'Festive. Ribbons all round, and nobody knows the steps.' }),
  _gD('dc-bell-arch', 'Bell arch', 'seasonal', { w: 2, price: 45, unlock: { season: 'winter' }, look: { c: '#3f6a3a', c2: '#e0b43a', h: 1.4 }, blurb: 'Festive. Evergreen, holly and a bell that swings.' }),
  _gD('dc-snow-globe', 'Snow globe', 'ornament', { price: 30, lv: 6, look: { c: '#cfe8f2', c2: '#6a4426', h: 0.9 }, blurb: 'Festive. A very small winter, any time of year.' }),
  _gD('dc-carousel-horse', 'Carousel horse', 'ornament', { price: 60, lv: 10, look: { c: '#fbf5ec', c2: '#d8352a', h: 1.1 }, blurb: 'Festive. It came off a fair and did not go back.' }),
  _gD('dc-broken-column', 'Broken column', 'ornament', { craft: 1, price: 0, look: { c: '#a39b8c', c2: '#5a8a4a', h: 1.2 }, blurb: 'Ruins. Holding up nothing, beautifully.' }),
  _gD('dc-ruin-arch', 'Ruined arch', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#a39b8c', c2: '#5a8a4a', h: 1.4 }, blurb: 'Ruins. All that is left of somewhere grand.' }),
  _gD('dc-stone-head', 'Giant stone head', 'ornament', { craft: 1, price: 0, look: { c: '#a39b8c', c2: '#5a8a4a', h: 1 }, blurb: 'Ruins. The rest of him is under your lawn.' }),
  _gD('dc-old-wall', 'Tumbled wall', 'fence', { craft: 1, price: 0, rot: 1, look: { c: '#a39b8c', c2: '#5a8a4a', h: 0.7 }, blurb: 'Ruins. Stones that were once a wall, and still mostly remember.' }),
  _gD('dc-fallen-capital', 'Fallen capital', 'ornament', { price: 26, lv: 6, look: { c: '#a39b8c', c2: '#c4bdae', h: 0.5 }, blurb: 'Ruins. Good for sitting on and feeling thoughtful.' }),
  _gD('dc-mossy-steps', 'Steps to nowhere', 'ornament', { price: 20, lv: 5, look: { c: '#a39b8c', c2: '#5a8a4a', h: 0.5 }, blurb: 'Ruins. Three steps up, then you have to come down.' }),
  _gD('dc-stone-lion', 'Worn stone lion', 'ornament', { craft: 1, price: 0, look: { c: '#a39b8c', c2: '#c4bdae', h: 0.9 }, blurb: 'Ruins. His nose has been patted away.' }),
  _gD('rose-arch', 'Rose arch', 'structure', { craft: 1, price: 0, w: 2, look: { c: '#7a5a3a', c2: '#d8405a', h: 1.4, parts: [['post', { x: -24, w: 5, h: 72 }], ['post', { x: 24, w: 5, h: 72 }], ['block', { y: -70, w: 58, h: 6 }], ['bush', { x: -24, y: -22, w: 14, h: 30, clip: 'sway' }], ['bush', { x: 24, y: -22, w: 14, h: 30, clip: 'sway' }], ['bush', { y: -74, w: 40, h: 16, clip: 'sway' }]] }, blurb: 'Left by a friend, with a note.' }),
  // (build2) home storage: every chest of the kind `chest` opens the same storage (94-garden-build2-1pockets.js). The first one is a gift
  _gD('storage-chest', 'Storage chest', 'ornament', { price: 40, look: { c: '#8a5a34', c2: '#b8862e', h: 0.6 }, blurb: 'Your storage at home. Open it to take things from your pockets or put them away. Every chest opens the same storage.' }),
  /* (p1pockets) displays for your house (94-garden-p1pockets-5home.js): your own catches and finds on show, each with its plaque. fk says
     what it holds: tank (fish, and shore things in its gravel), terrarium (bugs), cabinet and curios (finds), trophy (your heaviest fish, by itself) */
  ..._gdHouseRows([
    ['hf-fish-bowl', 'Fish bowl', 30, { hp: 'top', hw: 34, hd: 12, hh: 36, fk: 'tank', look: { c: '#cfe8ec', c2: '#e8903a' }, blurb: 'Home. A round glass bowl for one fish of your own, on a table or a shelf.' }],
    ['hf-tank-long', 'Long fish tank', 90, { hp: 'floor', hw: 128, hd: 26, hh: 98, fk: 'tank', look: { c: '#6a4a2e', c2: '#8cc6c0' }, blurb: 'Home. A long tank on a wooden stand: four of your fish, and shells from the beach in its gravel.' }],
    ['hf-tank-wall', 'Wall of water', 180, { lv: 8, hp: 'floor', hw: 236, hd: 30, hh: 150, fk: 'tank', look: { c: '#3a3a40', c2: '#5f97ae' }, blurb: 'Home. A great tank the width of a wall: eight fish and the sea floor at their feet. It needs a long wall.' }],
    ['hf-terrarium', 'Terrarium', 45, { hp: 'top', hw: 46, hd: 16, hh: 42, fk: 'terrarium', look: { c: '#7a5432', c2: '#6aa058' }, blurb: 'Home. A little glass house of moss and twigs for three of your bugs.' }],
    ['hf-glass-cabinet', 'Glass cabinet', 80, { hp: 'floor', hw: 78, hd: 24, hh: 132, fk: 'cabinet', look: { c: '#6a4426', c2: '#e8f4f2' }, blurb: 'Home. Glass on three sides and four lit shelves: fossils, curios, shells and stones on show.' }],
    ['hf-curio-shelf', 'Curio shelf', 35, { hp: 'wall', hw: 96, hd: 0, hh: 46, fk: 'curios', look: { c: '#8a5a32', c2: '#d8b45a' }, blurb: 'Home. A little shelf for four small finds, and the first coin you ever earned, framed.' }],
    ['hf-trophy-wall', 'Trophy wall', 60, { lv: 4, hp: 'wall', hw: 156, hd: 0, hh: 64, fk: 'trophy', look: { c: '#6a4426', c2: '#d8b45a' }, blurb: 'Home. Your three heaviest fish, each on a board with a brass plate of its weight. It keeps itself up to date.' }],
  ]),
  /* (p1pockets) small delights, placed by you like any decoration; any thing of their kind does what its kind does (94-garden-p1pockets-7tumble.js,
     -7chime.js, -8workbed.js; painted in 94-garden-native-painted-decor-9p1.js). The first of each comes as a present (the doorstep, Tam's letter) */
  _gD('pebble-tumbler', 'Pebble tumbler', 'ornament', { price: 45, lv: 3, col: 'full', look: { c: '#8a6a46', c2: '#9aa2a6', h: 0.75 }, blurb: 'A wooden drum on a trestle. River pebbles in, a day of turning, and out they come polished, with whatever was hidden inside them showing.' }),
  _gD('chime-hoop', 'Chime hoop', 'ornament', { price: 30, lv: 2, look: { c: '#3a3e40', c2: '#b08c5e', h: 1.8 }, blurb: 'An iron arm on an oak post, with a wooden hoop. Thread on what you find, shells, sea glass, stones, and it rings when the real wind blows.' }),
  _gD('work-bed', 'Work bed', 'planter', { w: 2, craft: 1, price: 0, col: 'full', look: { c: '#8a6a46', c2: '#d8708a', h: 0.45 }, blurb: 'A little raised bed of twelve squares. It looks after itself while you are busy elsewhere, and flowers in the colours you choose.' }),
  /* after dark (94-garden-zz-afterdark-*.js), painted in 94-garden-native-painted-decor-afterdark.js */
  _gD('moth-sheet', 'Moth sheet', 'light', { w: 1, price: 7, lv: 3, glow: 1, look: { c: '#f6f2e8', c2: '#ffd36a', h: 1.8 }, effect: { kind: 'play', game: 'moth-sheet' }, habitat: _gdF(['moth', 'firefly', 'cicada']), blurb: 'A white sheet and a lantern. On a warm night the moths come to it, a few at first, then more.' }),
  _gD('weathervane', 'Weathervane', 'ornament', { price: 6, lv: 2, look: { c: '#2f3438', c2: '#c8a24a', h: 2 }, effect: { kind: 'play', game: 'weather-vane' }, blurb: 'A cockerel on a post. Tell it what tomorrow will be, and find out if you were right.' }),
  _gD('star-lantern', 'Star lantern', 'light', { craft: 1, price: 0, look: { c: '#2f3438', c2: '#d8c8ff', h: 1.6 }, effect: { kind: 'light' }, blurb: 'A stone from a fallen star, in a lantern. It glows all night.' }),
  _gD('moon-lantern', 'Moon lantern', 'light', { craft: 1, price: 0, look: { c: '#2f3438', c2: '#e8eefc', h: 1.6 }, effect: { kind: 'light' }, blurb: 'For three named moons seen: a little moon of your own on a crook.' }),
  _gD('moon-dial', 'Moon dial', 'ornament', { craft: 1, price: 0, look: { c: '#b4b0a6', c2: '#c8a05a', h: 0.95 }, effect: { kind: 'play', game: 'ad-moons' }, blurb: 'For twelve named moons. The moon’s eight shapes, and which one is next.' }),
  _gD('rainbow-arch', 'Rainbow arch', 'structure', { craft: 1, price: 0, w: 2, col: 'none', look: { c: '#f6f2e6', c2: '#e8504e', h: 2.2 }, blurb: 'Seven scales from where the rainbow really touched the ground.' }),
  _gD('bandstand', 'Bandstand', 'structure', { craft: 1, price: 0, w: 3, h: 2, col: 'full', glow: 1, look: { c: '#f4efe2', c2: '#3e6a52', h: 3 }, blurb: 'For the night all four places at a band’s pitch were played at once. Bunting, and lanterns that light at dusk.' }),
  /* (Phase 5) grow something new, painted in 94-garden-native-painted-decor-9grow.js */
  _gD('colour-frame', 'Colour chart', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a44', c2: '#e8608a', h: 1 }, blurb: 'Ten colours your bees bred, painted on a board by the beds: everyone who walks by can see them.' }),
  /* (Phase 5, wild ground) painted in 94-garden-native-painted-zgrow.js; who moves in: 94-garden-grow-5homes.js; the swap box: 94-garden-grow-4swap.js */
  _gD('bat-box', 'Bat box', 'wildlife', { price: 30, lv: 5, look: { c: '#6e5236', c2: '#3a2c20', h: 2 }, effect: { kind: 'bats' }, attracts: ['bat'], blurb: 'A box high on a post. At dusk a pipistrelle drops out and loops over the garden.' }),
  _gD('swap-box', 'Seed swap box', 'ornament', { price: 20, lv: 2, look: { c: '#8a6a44', c2: '#d8c890', h: 1.2 }, effect: { kind: 'swap' }, blurb: 'Leave a packet, take a packet. Every swap box opens the same box of seeds.' }),
  _gD('wild-sign', 'Wild corner sign', 'ornament', { craft: 1, price: 0, look: { c: '#8a6a44', c2: '#e23d28', h: 1 }, blurb: 'Painted by Quince: let it grow. For the Wild Corners page, full.' }),
  /* (Phase 5, the larder and the long table) painted in 94-garden-native-painted-decor-9grow3.js; what they hold: 94-garden-grow-6larder.js, -7picnic.js, -8sapling.js */
  _gD('larder-shelf', 'Larder shelf', 'structure', { w: 2, price: 50, lv: 3, col: 'full', look: { c: '#8a6a44', c2: '#5e6870', h: 1.3 }, effect: { kind: 'larder' }, blurb: 'Two boards for jars under a little slate roof. Jam sets on it overnight; twelve jars, by colour.' }),
  _gD('cider-cask', 'Cask', 'structure', { price: 70, lv: 8, col: 'full', look: { c: '#8a6a44', c2: '#c8a24a', h: 0.75 }, effect: { kind: 'cask' }, blurb: 'Cider, perry, wine, beer, rice wine or gin: it depends what you grew. The card on it says when. It never goes off.' }),
  _gD('long-table', 'Long table', 'seat', { craft: 1, price: 0, w: 3, look: { c: '#b89870', c2: '#c8403a', h: 0.6 }, effect: { kind: 'sit' }, blurb: 'For your first feast. Four dishes along a gingham runner, benches for six.' }),
  _gD('name-plate', 'Tree name plate', 'ornament', { craft: 1, price: 0, col: 'none', look: { c: '#8a6a44', c2: '#f2e8cc', h: 0.5 }, blurb: 'The name you gave a tree, at its foot.' }),
]);
const _GD_DECOR = new Map(GARDEN_DECOR.map(d => [d.id, d]));

/* ---------- visitors ----------
   when {tod: ['dawn','day','dusk','night'], seasons}, needs (all must hold): {bloom: flowers in bloom, plants: [ids]
   (any of them in the garden), cats: {cat: n}, decor: [ids] (any), effect: decoration effect kind (any), area: an
   open area, ripe: plants with fruit or flowers ready, trees: grown trees, rain, level}, chance per 20-minute
   window (deterministic by the window, so a visitor stays put across re-renders), spot: where it shows up,
   motion: the engine's animation for it. */
function _gV(id, name, kind, rarity, when, needs, more) {
  return Object.assign({ id, name, kind, rarity, when: _gdF(Object.assign({ tod: ['dawn', 'day', 'dusk'], seasons: GARDEN_SEASONS }, when)), needs: _gdF(needs || {}), chance: 0.5, spot: 'lawn', motion: 'sit' }, more || {});
}
const _G_WARM = ['spring', 'summer', 'autumn'];
const GARDEN_VISITORS = _gdRows([
  _gV('honeybee', 'Honeybee', 'insect', 'common', { tod: ['day'], seasons: _G_WARM }, { bloom: 2 }, { chance: 0.9, spot: 'flower', motion: 'buzz', look: { c: '#f2b01e', c2: '#2a2a2a' }, blurb: 'Busy, busy: there are flowers out.' }),
  _gV('bumblebee', 'Bumblebee', 'insect', 'common', { tod: ['day'], seasons: ['spring', 'summer'] }, { bloom: 3 }, { chance: 0.7, spot: 'flower', motion: 'buzz', look: { c: '#f2c43a', c2: '#2a2a2a' }, blurb: 'Round, furry and not in any hurry.' }),
  _gV('cabbage-white', 'Cabbage white', 'insect', 'common', { tod: ['day'], seasons: ['spring', 'summer'] }, { bloom: 1 }, { chance: 0.6, spot: 'flower', motion: 'flutter', look: { c: '#f7f5ee', c2: '#3a3a3a' }, blurb: 'A white butterfly with an eye on the cabbages.' }),
  _gV('peacock-butterfly', 'Peacock butterfly', 'insect', 'uncommon', { tod: ['day'], seasons: ['summer'] }, { bloom: 4 }, { chance: 0.45, spot: 'flower', motion: 'flutter', look: { c: '#b83a2a', c2: '#3a4fa8' }, blurb: 'Eyes on its wings to startle the birds.' }),
  _gV('red-admiral', 'Red admiral', 'insect', 'uncommon', { tod: ['day'], seasons: ['summer', 'autumn'] }, { bloom: 6 }, { chance: 0.4, spot: 'flower', motion: 'flutter', look: { c: '#2a2a2a', c2: '#e2442b' }, blurb: 'Loves late flowers and fallen fruit.' }),
  _gV('ladybird', 'Ladybird', 'insect', 'common', { tod: ['day'], seasons: _G_WARM }, { plants: ['rose', 'marigold', 'basil', 'mint', 'thyme'] }, { chance: 0.6, spot: 'plant', motion: 'crawl', look: { c: '#d8202b', c2: '#1a1a1a' }, blurb: 'Seven spots and a big appetite for aphids.' }),
  _gV('dragonfly', 'Dragonfly', 'insect', 'uncommon', { tod: ['day'], seasons: ['summer'] }, { effect: 'pond' }, { chance: 0.6, spot: 'pond', motion: 'dart', look: { c: '#3ab4c4', c2: '#cfeff4' }, blurb: 'A flash of blue over the water.' }),
  _gV('firefly', 'Glow-worms', 'insect', 'rare', { tod: ['night'], seasons: ['summer'] }, { cats: { wild: 3 } }, { chance: 0.5, spot: 'meadow', motion: 'glow', look: { c: '#d8ff7a', c2: '#3a3a2a' }, blurb: 'Tiny green lights in the long grass on warm nights.' }),
  _gV('moth', 'Moth', 'insect', 'common', { tod: ['dusk', 'night'], seasons: _G_WARM }, { effect: 'light' }, { chance: 0.7, spot: 'light', motion: 'flutter', look: { c: '#c9b89a', c2: '#8a7a5a' }, blurb: 'Drawn to the lanterns like a little ghost.' }),
  _gV('snail', 'Snail', 'mollusc', 'common', { tod: ['dawn', 'day', 'dusk', 'night'] }, { rain: 1 }, { chance: 0.8, spot: 'plant', motion: 'crawl', look: { c: '#c9a26a', c2: '#8a8a7a' }, blurb: 'Out for a slow wander after the rain.' }),
  _gV('robin', 'Robin', 'bird', 'common', {}, { effect: 'birds' }, { chance: 0.75, spot: 'decor', motion: 'hop', look: { c: '#e2662b', c2: '#8a6a4a' }, blurb: 'Follows you round the garden, just in case you dig up a worm.' }),
  _gV('blue-tit', 'Blue tit', 'bird', 'common', { tod: ['day'] }, { decor: ['bird-feeder', 'bird-box'] }, { chance: 0.6, spot: 'decor', motion: 'hop', look: { c: '#4a8fd8', c2: '#f2d33a' }, blurb: 'Acrobatics at the feeder.' }),
  _gV('blackbird', 'Blackbird', 'bird', 'common', { tod: ['dawn', 'day', 'dusk'] }, { ripe: 1 }, { chance: 0.6, spot: 'lawn', motion: 'hop', look: { c: '#1f1f1f', c2: '#f2a02b' }, blurb: 'Sings the evening in, and eats the berries.' }),
  _gV('wren', 'Wren', 'bird', 'uncommon', { tod: ['day'] }, { decor: ['box-hedge', 'bird-box'] }, { chance: 0.4, spot: 'decor', motion: 'hop', look: { c: '#8a5a3a', c2: '#c9a26a' }, blurb: 'Tiny, loud and very proud of its hedge.' }),
  _gV('goldfinch', 'Goldfinch', 'bird', 'uncommon', { tod: ['day'], seasons: ['summer', 'autumn'] }, { plants: ['sunflower', 'thistle', 'golden-sunflower'], ripe: 1 }, { chance: 0.5, spot: 'flower', motion: 'hop', look: { c: '#e2b02b', c2: '#d83a3a' }, blurb: 'A charm of goldfinches on the seed heads.' }),
  _gV('wood-pigeon', 'Wood pigeon', 'bird', 'common', { tod: ['day'] }, { trees: 1 }, { chance: 0.5, spot: 'lawn', motion: 'walk', look: { c: '#9aa0aa', c2: '#d8b8c8' }, blurb: 'Coos the same five notes all morning.' }),
  _gV('tawny-owl', 'Tawny owl', 'bird', 'rare', { tod: ['night'] }, { trees: 2 }, { chance: 0.45, spot: 'tree', motion: 'sit', look: { c: '#8a6a4a', c2: '#e2c48a' }, blurb: 'Too-wit, too-woo from the big tree.' }),
  _gV('grey-heron', 'Grey heron', 'bird', 'rare', { tod: ['dawn'] }, { area: 'pond', cats: { water: 3 } }, { chance: 0.5, spot: 'pond', motion: 'sit', look: { c: '#b8bec4', c2: '#3a3a3a' }, blurb: 'Stands perfectly still at the pond at first light.' }),
  _gV('kingfisher', 'Kingfisher', 'bird', 'epic', { tod: ['day'], seasons: _G_WARM }, { area: 'pond', plants: ['willow', 'bulrush'] }, { chance: 0.25, spot: 'pond', motion: 'dart', look: { c: '#1f8fd8', c2: '#f28a2b' }, blurb: 'A blue spark that is gone before you can point.' }),
  _gV('mallard', 'Mallard', 'bird', 'uncommon', { tod: ['dawn', 'day', 'dusk'] }, { area: 'pond' }, { chance: 0.6, spot: 'pond', motion: 'swim', look: { c: '#2f8f4a', c2: '#a87c4f' }, blurb: 'Paddles about as if it owns the pond. It does.' }),
  _gV('frog', 'Frog', 'amphibian', 'common', { tod: ['dawn', 'day', 'dusk', 'night'], seasons: _G_WARM }, { effect: 'pond' }, { chance: 0.75, spot: 'pond', motion: 'hop', look: { c: '#5f9f3a', c2: '#d8c86a' }, blurb: 'Sitting on a lily pad, as frogs should.' }),
  _gV('newt', 'Newt', 'amphibian', 'uncommon', { tod: ['dusk', 'night'], seasons: ['spring', 'summer'] }, { area: 'pond' }, { chance: 0.35, spot: 'pond', motion: 'crawl', look: { c: '#8a6a3a', c2: '#f28a2b' }, blurb: 'An orange belly and a very small dragon’s face.' }),
  _gV('hedgehog', 'Hedgehog', 'mammal', 'uncommon', { tod: ['dusk', 'night'], seasons: _G_WARM }, { effect: 'hedgehog' }, { chance: 0.6, spot: 'lawn', motion: 'walk', look: { c: '#8a6a4a', c2: '#c9a26a' }, blurb: 'Snuffles across the lawn on its nightly rounds.' }),
  _gV('fox', 'Fox', 'mammal', 'rare', { tod: ['dusk', 'night'] }, { area: 'orchard' }, { chance: 0.3, spot: 'lawn', motion: 'walk', look: { c: '#d8642b', c2: '#f7f1ea' }, blurb: 'Trots through the orchard as if on business.' }),
  _gV('squirrel', 'Squirrel', 'mammal', 'common', { tod: ['day'] }, { trees: 1 }, { chance: 0.55, spot: 'tree', motion: 'hop', look: { c: '#a8643a', c2: '#e8c8a8' }, blurb: 'Burying nuts it will never find again.' }),
  _gV('rabbit', 'Rabbit', 'mammal', 'uncommon', { tod: ['dawn', 'dusk'] }, { plants: ['lettuce', 'carrot', 'clover'] }, { chance: 0.45, spot: 'veg', motion: 'hop', look: { c: '#b89a7a', c2: '#f7f1ea' }, blurb: 'Eyeing up the lettuces. Just looking, it says.' }),
  _gV('roe-deer', 'Roe deer', 'mammal', 'epic', { tod: ['dawn'] }, { area: 'meadow', trees: 3 }, { chance: 0.25, spot: 'meadow', motion: 'sit', look: { c: '#a8743a', c2: '#f7f1ea' }, blurb: 'At the edge of the meadow, for a moment, at dawn.' }),
  _gV('pipistrelle', 'Pipistrelle bat', 'mammal', 'uncommon', { tod: ['dusk', 'night'], seasons: ['summer', 'autumn'] }, { effect: 'light' }, { chance: 0.45, spot: 'sky', motion: 'dart', look: { c: '#4a3a3a', c2: '#8a6a6a' }, blurb: 'Swoops after the moths the lights bring in.' }),
  _gV('garden-cat', 'Next door’s cat', 'mammal', 'uncommon', { tod: ['day'] }, { effect: 'sit' }, { chance: 0.35, spot: 'seat', motion: 'sit', look: { c: '#e8a05a', c2: '#f7f1ea' }, blurb: 'Asleep on your bench. It visits everyone’s garden.' }),
]);
const _GD_VISITOR = new Map(GARDEN_VISITORS.map(v => [v.id, v]));

/* ---------- ground tiles ---------- */
const GARDEN_TILES = _gdRows([
  { id: 'grass', name: 'Lawn', c: '#8cc25a', c2: '#7ab04a', winter: '#a9b98a', autumn: '#9ab45a' },
  { id: 'soil', name: 'Flower bed', c: '#8a5a3a', c2: '#74482c', winter: '#7a5a46', autumn: '#8a5a3a' },
  { id: 'tilled', name: 'Veg rows', c: '#7a4a2e', c2: '#5f3822', winter: '#6f4f3e', autumn: '#7a4a2e' },
  { id: 'orchard-grass', name: 'Orchard grass', c: '#9ac46a', c2: '#86b058', winter: '#aab88e', autumn: '#b4b45a' },
  { id: 'long-grass', name: 'Meadow', c: '#a8c86a', c2: '#c4cf7a', winter: '#b4b896', autumn: '#c4b46a' },
  { id: 'pond-water', name: 'Water', c: '#5f9fc4', c2: '#4f8ab0', winter: '#a9cbe0', autumn: '#5f8fb0' },
  { id: 'pond-edge', name: 'Pond edge', c: '#9aa88a', c2: '#7a8a6a', winter: '#b0b8a6', autumn: '#9a9a7a' },
  { id: 'glasshouse', name: 'Greenhouse floor', c: '#c9b8a0', c2: '#b0a088', winter: '#c9b8a0', autumn: '#c9b8a0' },
  { id: 'wild-ground', name: 'Wild ground', c: '#9aa86a', c2: '#88965a', winter: '#aab096', autumn: '#a8a466' },
  { id: 'sand', name: 'Lake shore', c: '#e3d3a2', c2: '#cdbb86', winter: '#d9d4c0', autumn: '#dccb98' },
  { id: 'lake-water', name: 'Lake water', c: '#4f93be', c2: '#3a7aa6', winter: '#9fc4dc', autumn: '#4a85a8' },
  { id: 'forest', name: 'Woodland floor', c: '#6f9a4a', c2: '#5a8239', winter: '#9aa68a', autumn: '#a08a46' },
]);
const _GD_TILE = new Map(GARDEN_TILES.map(t => [t.id, t]));

/* ---------- areas ----------
   x, y, w, h in cells (the world is 20 x 11; y grows towards you). lv = garden level that opens it. cats = the plant
   categories that grow there; water = the pond's water cells (only pond plants), the rest of the pond is its edge
   (flowers, wildflowers and the willow). The lawn is every cell no area claims: decorations only. */
/** On map 6 an old area is where its first section lies, and the pond's water is the Mere off the reed bank. */
function _gdAreaHere(a) {
  if (GARDEN_WORLD.v < 6 || a.buy || a.fishing) return a; const D = GardenIslandLayout.data, c = D.sectionCells[{ bed: 'lc-front-bed', veg: 'lc-salad-patch', orchard: 'lc-old-apple', pond: 'lc-pond', greenhouse: 'lc-glasshouse', meadow: 'lc-poppy-bank', woods: 'lc-old-logs' }[a.id]]; if (!c || !c.length) return a;
  const X = c.map(q => q[0]), Y = c.map(q => q[1]), x = Math.min(...X), y = Math.min(...Y), out = Object.assign({}, a, { x, y, w: Math.max(...X) - x + 1, h: Math.max(...Y) - y + 1 }), reeds = a.water && D.static.find(r => r.id === 'reed-bank');
  return reeds ? Object.assign(out, { water: _gdF({ x: Math.round(reeds.cx) - 7, y: Math.round(reeds.cy) - 6, w: 8, h: 4 }) }) : out;
}
const GARDEN_AREAS = _gdRows([
  // the old garden's areas are families of small sections now (94-garden-lands-0table.js, `fam`): x, y, w, h say roughly where, for what looks for a spot. The pond and the greenhouse are drawn in theirs.
  { id: 'bed', name: 'Front garden', lv: 1, x: 15, y: 13, w: 7, h: 4, tile: 'soil', cats: _gdF(['flower', 'wild', 'herb', 'fruit', 'tree', 'succulent']), icon: 'flower-2', blurb: 'Where it all starts: flowers, herbs and the old oak.' },
  { id: 'veg', name: 'Veg patch', lv: 3, x: 12, y: 12, w: 3, h: 7, tile: 'tilled', cats: _gdF(['veg', 'herb', 'fruit']), icon: 'carrot', blurb: 'Rows of good things to eat.' },
  { id: 'orchard', name: 'Orchard', lv: 5, x: 12, y: 8, w: 10, h: 4, tile: 'orchard-grass', cats: _gdF(['tree', 'fruit', 'wild']), icon: 'trees', blurb: 'Fruit trees, long grass and fallen apples.' },
  { id: 'pond', name: 'Pond', lv: 7, x: 34, y: 8, w: 6, h: 4, tile: 'pond-edge', water: _gdF({ x: 35, y: 9, w: 4, h: 2 }), cats: _gdF(['water', 'flower', 'wild', 'tree']), icon: 'waves', blurb: 'Water lilies, reeds and a frog or two.' },
  { id: 'greenhouse', name: 'Greenhouse', lv: 9, x: 35, y: 14, w: 4, h: 3, tile: 'glasshouse', cats: _gdF(['exotic', 'succulent', 'veg', 'flower', 'herb', 'fruit', 'tree']), always: 1, icon: 'warehouse', blurb: 'Always summer inside: exotics, succulents and anything out of season.' },
  { id: 'meadow', name: 'Flower meadow', lv: 12, x: 23, y: 8, w: 11, h: 3, tile: 'long-grass', cats: _gdF(['wild', 'flower', 'tree']), icon: 'flower', blurb: 'Let it go wild: poppies, clover and the rarest orchid.' },
  { id: 'woods', name: 'Wild woods', lv: 4, x: 29, y: 12, w: 11, h: 7, tile: 'forest', cats: _gdF(['tree', 'wild', 'fruit', 'herb']), icon: 'trees', bugs: 1, blurb: 'Tall trees, logs and mushrooms: the best place to catch bugs.' },
  { id: 'lake', name: 'The sea', lv: 1, x: 0, y: 0, w: GARDEN_WORLD.cols, h: GARDEN_WORLD.rows, tile: 'sand', water: _gdF({ x: 0, y: 0, w: GARDEN_WORLD.cols, h: GARDEN_WORLD.rows }), cats: _gdF([]), icon: 'fish', fishing: 1, blurb: 'Cast a line from the beach or the pier. Deeper water, better fish.' },
  // the four old plots, by name only: land is sold in sections now. buy: what one cost, to give it back to someone who had one. At most 12 rows: a friend's snapshot carries the open ones and the friends' schema checks that list's length.
  { id: 'hill', name: 'The north hill', lv: 2, buy: 150, look: 'meadow', x: 0, y: 0, w: 0, h: 0, tile: 'long-grass', cats: _gdF(['wild', 'flower', 'tree', 'herb']), icon: 'flower', blurb: 'Meadows and stones, up behind the village.' },
  { id: 'field', name: 'The west fields', lv: 3, buy: 300, look: 'veg', x: 0, y: 0, w: 0, h: 0, tile: 'tilled', cats: _gdF(['veg', 'herb', 'fruit']), icon: 'carrot', blurb: 'Long rows of good dark soil.' },
  { id: 'grove', name: 'The east orchards', lv: 5, buy: 500, look: 'orchard', x: 0, y: 0, w: 0, h: 0, tile: 'orchard-grass', cats: _gdF(['tree', 'fruit', 'wild', 'flower']), icon: 'trees', blurb: 'Fruit trees going up the valley.' },
  { id: 'marsh', name: 'The south marsh', lv: 7, buy: 800, look: 'pond', x: 0, y: 0, w: 0, h: 0, tile: 'pond-edge', cats: _gdF(['water', 'flower', 'wild', 'tree']), icon: 'waves', blurb: 'Reeds and still water, round the far side of the lake.' },
].map(_gdAreaHere));
/* The land you own, kept here so gardenAreaAt stays a plain lookup: 94-garden-1core.js fills it from your wallet (items 'land:<id>'). Empty in Node, where nothing asks by level. */
/** A set of cells that knows when it last changed, so a reader can keep what it worked out (its signature is asked for at every water question: in a frozen winter that was thousands of names read again each time). */
class _GdCells extends Set {
  rev = 0;
  add(v) { if (!super.has(v)) this.rev++; return super.add(v); }
  delete(v) { const on = super.delete(v); if (on) this.rev++; return on; }
  clear() { if (this.size) this.rev++; super.clear(); }
}
const _GD_LAND = new _GdCells();
function gardenLandSet(ids) { _GD_LAND.clear(); for (const id of ids || []) _GD_LAND.add(id); if (typeof gardenLandPropsReset === 'function') gardenLandPropsReset(); }
/* What has been built for the lake in the garden on screen (GARDEN_WORKS): yours, or on a visit your friend's (the snapshot's `wk`). */
const _GD_WORKS = new _GdCells();
let _GD_WORKS_SIDE_READY = false, _GD_WORKS_REV = 0, _GD_PIER_DECKS = null, _GD_PIER_SIGNATURE = '';
function gardenWorksSet(ids, source) {
  const next = new Set(ids || []), ready = gardenSidePierMechanicsReady(source);
  if (ready === _GD_WORKS_SIDE_READY && next.size === _GD_WORKS.size && [...next].every(id => _GD_WORKS.has(id))) return;
  _GD_WORKS.clear(); for (const id of next) _GD_WORKS.add(id);
  _GD_WORKS_SIDE_READY = ready; _GD_WORKS_REV++; _GD_PIER_DECKS = null; _GD_PIER_SIGNATURE = '';
}
function gardenWorkOwned(id, works) { return works === undefined ? _GD_WORKS.has(id) : Array.isArray(works) ? works.includes(id) : works instanceof Set ? works.has(id) : false; }
/** How many cells the main pier has grown (resident, or explicitly displayed works). */
// (village fix round 3: the lengths come from the layout's own pier pieces, so a longer first pier grows on by its pieces)
function gardenPierMore(works) { const len = (id, d) => { try { const q = typeof gardenIslandActive === 'function' && gardenIslandActive() ? gardenIslandData().static.find(r => r.id === id) : null; return q && q.h > 0 ? q.h : d; } catch (e) { return d; } }; return gardenWorkOwned('pier-3', works) ? len('pier-2', 4) + len('pier-3', 4) : gardenWorkOwned('pier-2', works) ? len('pier-2', 4) : 0; }
/* Fixed things in the world (not in your bag, not movable): the pier you walk out on, the tackle shop. x, y, w, h in cells.
   walk: you can stand on it; door: the cell you stand on to knock; act: what the page does when you get there.
   col (2.28.1, what it does to your feet): 'full' (the default: its whole footprint is a wall: a shop, a stall, the bench), 'soft' (a small box at its base:
   a lectern, a post box, you slip past) or 'none' (you walk through it: a post at the water's edge, reeds, the boat on the water). A walk prop is 'none'. */
const GARDEN_PROPS = _gdMovable([
  { id: 'pier', name: 'The pier', x: 24, y: 20, w: 2, h: 5, walk: 1, blurb: 'Walk out over the water: the fish are bigger past the end of it.' },
  // what you can build on to it (GARDEN_WORKS): no kind, so nothing of their own is drawn: gardenPierGround draws the whole length
  { id: 'pier-2', name: 'The pier', x: 24, y: 25, w: 2, h: 4, walk: 1, needs: 'pier-2', blurb: 'New planks towards the bigger fish.' },
  { id: 'pier-3', name: 'The pier', x: 24, y: 29, w: 2, h: 4, walk: 1, needs: 'pier-3', blurb: 'All the way out, to where the fins are.' },
  // 2.22: the menus are in the world. Walk up and click a building (you go to its door and it opens): act is the page it opens,
  // kind the way it is drawn, tall how many rows its art stands above its footprint (that is where a click counts).
  { id: 'market-stall', name: 'Market stall', x: 12, y: 19, w: 2, h: 1, door: _gdF({ x: 13, y: 20 }), act: 'basket', kind: 'stall', tall: 2, blurb: 'Sell what you have picked, and make bouquets.' },
  { id: 'garden-shop', name: 'Garden shop', x: 18, y: 19, w: 3, h: 1, door: _gdF({ x: 19, y: 20 }), act: 'shop', kind: 'shop', tall: 2.8, blurb: 'Seeds, decorations and tools.' },
  { id: 'notice-board', name: 'Notice board', x: 22, y: 19, w: 2, h: 1, door: _gdF({ x: 23, y: 20 }), act: 'almanac', kind: 'board', tall: 1.9, blurb: 'Everything you have found, and your ribbons.' },
  { id: 'field-journal', name: 'Field journal', x: 33, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 33, y: 20 }), act: 'journal', kind: 'lectern', tall: 1.4, blurb: 'Your fish book, bug book and showcase.' },
  { id: 'camera-tripod', name: 'Camera', x: 27, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 27, y: 20 }), act: 'photo', kind: 'tripod', tall: 1.6, blurb: 'Take a picture of your garden.' },
  { id: 'tackle-shop', name: 'Tackle shop', x: 29, y: 19, w: 3, h: 1, door: _gdF({ x: 30, y: 20 }), act: 'tackle', kind: 'tackle', tall: 3, blurb: 'Rods, nets, bait and the fish market.' },
  { id: 'post-box', name: 'Post box', x: 32, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 32, y: 20 }), act: 'friends', kind: 'postbox', tall: 1.5, blurb: 'Friends’ gardens, parcels and your guestbook.' },
  { id: 'craft-bench', name: 'Crafting bench', x: 15, y: 19, w: 2, h: 1, door: _gdF({ x: 15, y: 20 }), act: 'craft', kind: 'bench', tall: 1.5, verb: 'make something', blurb: 'Turn what you grow, catch and find into hats, collars, decorations and treats.' },
  { id: 'sundial', name: 'Sundial', x: 38, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 38, y: 20 }), act: 'timelapse', kind: 'sundial', tall: 1.4, blurb: 'Watch your garden’s story as a time-lapse.' },
  // the catching overhaul: drawn by gardenCatchPropArt, opened through _gwOpenProp (94-garden-fish-9world.js). `needs` keeps one that is not built from taking a click
  { id: 'lake-hall', name: 'The lake hall', kind: 'hall', x: 34, y: 19, w: 3, h: 1, door: _gdF({ x: 35, y: 20 }), act: 'hall', tall: 3, blurb: 'Give one of each fish and bug. It grows as you do.' },
  { id: 'lake-board', name: 'The lake board', kind: 'lakeboard', x: 39, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 39, y: 20 }), act: 'lake', tall: 1.8, blurb: 'The forecast, who is wanted this week, and the lake records.' },
  { id: 'old-angler', name: 'The old angler', kind: 'angler', x: 26, y: 20, w: 1, h: 1, col: 'none', door: _gdF({ x: 27, y: 20 }), act: 'angler', tall: 1.4, blurb: 'Has fished here longer than anybody can remember.' },
  { id: 'smoker', name: 'Smoker', kind: 'smoker', x: 11, y: 19, w: 1, h: 1, col: 'soft', door: _gdF({ x: 11, y: 20 }), act: 'smoker', needs: 'smoker', tall: 1.5, blurb: 'Fish go in. Hours later, something wonderful comes out.' },
  { id: 'jetty-post', name: 'Mooring post', x: 16, y: 20, w: 1, h: 1, walk: 0, col: 'none', tall: 1, blurb: 'A rope, a post and a very patient rowing boat.' },
  // the rowing boat is drawn by gardenWorldProps (key 'boat'); clicking it opens the trip to a friend's garden. x and w are fractions on
  // purpose: its box is the boat's own width, so the water beside it still casts a line.
  { id: 'boat', name: 'Rowing boat', kind: 'boat', x: 16.65, y: 21, w: 1.25, h: 1, walk: 0, col: 'none', door: _gdF({ x: 17, y: 20 }), act: 'sail', verb: 'climb in', tall: 0.5, blurb: 'Row over to a friend’s garden.' },
  { id: 'reed-bank', name: 'Reeds', kind: 'reeds', x: 34, y: 20, w: 3, h: 1, walk: 0, col: 'none', tall: 0.4, blurb: 'Dragonflies like it here.' },
].map(gardenIslandStaticRow));
const GARDEN_LAWN = _gdF({ id: 'lawn', name: 'Lawn', lv: 1, tile: 'grass', cats: _gdF([]), icon: 'fence', blurb: 'Room for paths, seats and everything else.' });
const _GD_AREA = new Map(GARDEN_AREAS.map(a => [a.id, a]));

/* ---------- tools, bouquets, levels ---------- */
const GARDEN_TOOLS = _gdRows(([
  { id: 'can-2', name: 'Bigger watering can', kind: 'can', n: 4, price: 60, lv: 3, icon: 'droplet', blurb: 'Four more cans of water every day.' },
  { id: 'can-3', name: 'Copper watering can', kind: 'can', n: 4, price: 150, lv: 7, needs: 'can-2', icon: 'droplets', blurb: 'Four more again, and it shines.' },
  { id: 'can-4', name: 'Golden watering can', kind: 'can', n: 6, price: 400, lv: 12, needs: 'can-3', icon: 'droplets', blurb: 'The finest can there is: six more a day.' },
  { id: 'hose', name: 'Garden hose', kind: 'hose', price: 120, lv: 6, icon: 'waves', blurb: 'Water a whole row with one click.' },
  { id: 'golden-shears', name: 'Golden shears', kind: 'shears', price: 200, lv: 10, icon: 'scissors', blurb: 'Pruning finds a cutting twice as often.' },
  { id: 'fertiliser', name: 'Compost', kind: 'consumable', price: 6, lv: 1, icon: 'flask-conical', noShop: 1, blurb: 'Weeds and leaves from the compost bin. A feed gives a plant half a day’s growth.' },   // (made, never sold: JOURNAL.md section 9)
  // (build2) bigger pockets (94-garden-build2-0rules.js GB2_SIZE): worked out from what you own
  { id: 'satchel', name: 'Satchel', kind: 'bag', price: 300, lv: 12, icon: 'package', blurb: 'Ten more pockets: 30 in all, so fewer walks home.' },
  { id: 'big-bag', name: 'Big bag', kind: 'bag', price: 600, lv: 20, needs: 'satchel', icon: 'package', blurb: 'Ten more again: 40 pockets in all.' },
  // (Phase 5) given with your first new colour (the ribbon gw-first-colour), never sold: 94-garden-grow-1cross.js
  { id: 'pollen-brush', name: 'Pollen brush', kind: 'brush', price: 0, lv: 1, noShop: 1, icon: 'paintbrush', blurb: 'Dab one flower, brush another. The bees take it from there.' },
]).map(x => Object.assign({}, x, { price: _gdUp(x.price) })));
const _GD_TOOL = new Map(GARDEN_TOOLS.map(t => [t.id, t]));
/* Bouquets: the first style whose rule the chosen flowers meet (gardenBouquetOf). n = how many stems at least. */
const GARDEN_BOUQUETS = _gdRows([
  { id: 'rose-bouquet', name: 'Bouquet of roses', n: 5, rule: 'all:rose,frost-rose,sunrise-rose', bonus: 30 },
  { id: 'sunflower-bunch', name: 'Sunflower bunch', n: 3, rule: 'all:sunflower,golden-sunflower', bonus: 25 },
  { id: 'wildflower-posy', name: 'Wildflower posy', n: 3, rule: 'cat:wild', bonus: 12 },
  { id: 'winter-wreath', name: 'Winter wreath', n: 4, rule: 'has:holly', bonus: 28 },
  { id: 'pond-posy', name: 'Water garden posy', n: 3, rule: 'cat:water', bonus: 24 },
  { id: 'rainbow-bouquet', name: 'Rainbow bouquet', n: 6, rule: 'colours:5', bonus: 40 },
  { id: 'grand-bouquet', name: 'Grand bouquet', n: 9, rule: 'any', bonus: 35 },
  { id: 'hand-tied', name: 'Hand-tied bunch', n: 5, rule: 'any', bonus: 18 },
  { id: 'posy', name: 'Posy', n: 3, rule: 'any', bonus: 8 },
]);
const GARDEN_LEVEL_TITLES = _gdF(['Seedling', 'Sprout', 'Weekend gardener', 'Keen gardener', 'Green fingers', 'Allotment regular', 'Pond keeper',
  'Head gardener', 'Glasshouse keeper', 'Garden designer', 'Plantsperson', 'Meadow maker', 'Botanist', 'Master gardener', 'Garden legend']);
/* Level L needs 25 * L * (L - 1) XP in total: 2 at 50, 3 at 150, 5 at 500, 7 at 1,050, 9 at 1,800, 12 at 3,300. */
function gardenLevelOf(xp) {
  xp = Math.max(0, Math.floor(Number(xp) || 0));
  let lv = 1;
  while (lv < 99 && xp >= 25 * (lv + 1) * lv) lv++;
  const base = 25 * lv * (lv - 1), next = 25 * (lv + 1) * lv;
  const title = GARDEN_LEVEL_TITLES[Math.min(lv, GARDEN_LEVEL_TITLES.length) - 1] + (lv > GARDEN_LEVEL_TITLES.length ? ' ' + (lv - GARDEN_LEVEL_TITLES.length + 1) : '');
  return { level: lv, xp, into: xp - base, need: next - base, pct: (xp - base) / (next - base), title, next: next };
}

/* ---------- ribbons (the garden's achievements; facts from gardenFacts, 94-garden-1core.js) ---------- */
const GARDEN_RIBBONS = _gdRows([
  // (Phase 4) out on the water (94-garden-zz-9sea-*.js): your own little boat under sail, the race home with a friend
  { id: 'sea-under-sail', label: 'Under sail', hint: 'Mend the old dinghy on the slipway and raise a sail on her.', icon: 'ship', fact: 'seaSail', of: 1, reward: { c: 40 } },
  { id: 'sea-first-quay', label: 'First to the quay', hint: 'Win a race home to the pier against a friend in their own boat.', icon: 'flag', fact: 'seaRaceWon', of: 1, reward: { c: 30 } },
  { id: 'sea-good-race', label: 'A good race', hint: 'Race a friend home to the pier, boat against boat.', icon: 'waves', fact: 'seaRaced', of: 1, reward: { i: { 'mat:timber': 2 } } },
  // (Phase 4, step 2) looking out from up high, the isles, the fog, the lambs
  { id: 'sea-view-top', label: 'A view from the top', hint: 'Look out from five high places: a gallery, a tower, a treehouse, a lookout, a telescope.', icon: 'binoculars', fact: 'seaViews', of: 5, reward: { c: 50 } },
  { id: 'sea-seen-all', label: 'Seen them all', hint: 'Spot all four isles out at sea, from somewhere high.', icon: 'map', fact: 'seaIslesSeen', of: 4, reward: { c: 40 } },
  { id: 'sea-knows-fog', label: 'Knows the fog', hint: 'Find all seven loose pages of the Mist Holm’s weather log.', icon: 'cloud', fact: 'seaHolmLog', of: 7, reward: { c: 60 } },
  { id: 'sea-shepherd', label: 'Good shepherd', hint: 'Bring five lost lambs home through the fog.', icon: 'heart', fact: 'seaLambs', of: 5, reward: { c: 50 } },
  // a region's page finished (94-garden-regions-1core.js)
  { id: 'region-garden', label: 'Knows the garden', hint: 'Find everything that lives in the main garden.', icon: 'flower-2', fact: 'rg-garden', of: 1, reward: { c: 100 } },
  { id: 'region-lake', label: 'Knows the lake', hint: 'Find everything that lives in the lake.', icon: 'fish', fact: 'rg-lake', of: 1, reward: { c: 150 } },
  { id: 'region-hill', label: 'Knows the hill', hint: 'Find everything that lives on the north hill.', icon: 'flower', fact: 'rg-hill', of: 1, reward: { c: 150 } },
  { id: 'region-orchards', label: 'Knows the orchards', hint: 'Find everything that lives in the east orchards.', icon: 'trees', fact: 'rg-orchards', of: 1, reward: { c: 150 } },
  { id: 'region-fields', label: 'Knows the fields', hint: 'Find everything that lives in the west fields.', icon: 'carrot', fact: 'rg-fields', of: 1, reward: { c: 150 } },
  { id: 'region-marsh', label: 'Knows the marsh', hint: 'Find everything that lives in the south marsh.', icon: 'waves', fact: 'rg-marsh', of: 1, reward: { c: 150 } },
  { id: 'first-sprout', label: 'First sprout', hint: 'Plant your first seed.', icon: 'sprout', fact: 'planted', of: 1, reward: { c: 15 } },
  { id: 'green-fingers', label: 'Green fingers', hint: 'Plant 25 seeds.', icon: 'hand', fact: 'planted', of: 25, reward: { c: 40, i: { 'seed:peony': 2 } } },
  { id: 'master-gardener', label: 'Master gardener', hint: 'Plant 150 seeds.', icon: 'crown', fact: 'planted', of: 150, reward: { c: 150, i: { 'seed:titan-arum': 1 } } },
  { id: 'first-harvest', label: 'First basket', hint: 'Harvest 10 times.', icon: 'shopping-basket', fact: 'harvests', of: 10, reward: { c: 25, i: { fertiliser: 3 } } },
  { id: 'harvest-festival', label: 'Harvest festival', hint: 'Harvest 100 times.', icon: 'wheat', fact: 'harvests', of: 100, reward: { c: 120, i: { 'decor:hay-bale': 1 } } },
  { id: 'florist', label: 'Florist', hint: 'Make a bouquet.', icon: 'flower', fact: 'bouquets', of: 1, reward: { c: 20 } },
  { id: 'flower-shop', label: 'Flower shop', hint: 'Make 15 bouquets.', icon: 'store', fact: 'bouquets', of: 15, reward: { c: 100, i: { 'seed:camellia': 2 } } },
  { id: 'botanist', label: 'Botanist', hint: 'Discover 25 plants.', icon: 'book-open', fact: 'plantsFound', of: 25, reward: { c: 60, i: { 'seed:orchid': 1 } } },
  { id: 'encyclopaedia', label: 'Walking encyclopaedia', hint: 'Discover 75 plants.', icon: 'library', fact: 'plantsFound', of: 75, reward: { c: 200 } },
  { id: 'wildlife-friendly', label: 'Wildlife friendly', hint: 'Spot 5 kinds of visitor.', icon: 'bird', fact: 'visitorsFound', of: 5, reward: { c: 40, i: { 'decor:bug-hotel': 1 } } },
  { id: 'nature-reserve', label: 'Nature reserve', hint: 'Spot 18 kinds of visitor.', icon: 'binoculars', fact: 'visitorsFound', of: 18, reward: { c: 150, i: { 'decor:hare-statue': 1 } } },
  { id: 'pond-life', label: 'Pond life', hint: 'Spot a frog, a dragonfly and a duck.', icon: 'waves', fact: 'pondLife', of: 3, reward: { c: 60, i: { 'seed:lotus': 1 } } },
  // your own house (94-garden-house-*.js): rewards are things for the house, never coins
  { id: 'house-roof', label: 'A roof of your own', hint: 'Move into your own cottage.', icon: 'house', fact: 'hsHome', of: 1, reward: { i: { 'mat:timber': 2 } } },
  { id: 'house-open', label: 'Open house', hint: 'Have a housewarming.', icon: 'party-popper', fact: 'hsWarm', of: 1, reward: { i: { 'decor:hf-tea-table': 1 } } },
  { id: 'house-rooms', label: 'Room to breathe', hint: 'Build two rooms on your cottage.', icon: 'hammer', fact: 'hsRooms', of: 2, reward: { i: { 'decor:hf-rocking-chair': 1 } } },
  { id: 'house-whole', label: 'A house, really', hint: 'Build every room your cottage can have.', icon: 'house', fact: 'hsRooms', of: 3, reward: { i: { 'decor:hf-brass-bed': 1 } } },
  { id: 'house-snug', label: 'Snug', hint: 'Earn five cosy stars at a housewarming.', icon: 'star', fact: 'hsStars', of: 5, reward: { i: { 'decor:hf-standard-lamp': 1 } } },
  { id: 'house-banner', label: 'Flying the flag', hint: 'Make your own banner.', icon: 'flag', fact: 'hsBanner', of: 1, reward: { i: { 'mat:stone': 2 } } },
  { id: 'house-dyer', label: 'Dyed in the wool', hint: 'Dye three things in your house.', icon: 'palette', fact: 'hsDyed', of: 3, reward: { i: { 'decor:hf-braided-rug': 1 } } },
  // (p1pockets) things on show at home, and today's odd things (94-garden-p1pockets-1kit.js gardenP1Facts)
  { id: 'home-museum', label: 'A home museum', hint: 'Put ten things on show in your house.', icon: 'landmark', fact: 'p1OnShow', of: 10, reward: { i: { 'decor:hf-tank-wall': 1 } } },
  { id: 'odd-one-out', label: 'Odd one out', hint: 'Find 25 different odd things around the vale.', icon: 'search', fact: 'p1Odd', of: 25, reward: { c: 120, i: { 'decor:driftwood-seat': 1 } } },
  // (p1pockets) the small delights: polished stones, a chime in tune, letters from the vale's folk (94-garden-p1pockets-1kit.js gardenP1Facts)
  { id: 'polished', label: 'Polished', hint: 'Tumble every kind of polished stone.', icon: 'gem', fact: 'p1Stones', of: 6, reward: { i: { 'decor:hare-statue': 1 } } },
  { id: 'in-tune', label: 'In tune', hint: 'Hang a chime that rings all five notes.', icon: 'music', fact: 'p1Tune', of: 5, reward: { i: { 'decor:wind-chimes': 1 } } },
  { id: 'pen-friend', label: 'Pen friend', hint: 'Get a letter back from five of the vale’s folk.', icon: 'mail', fact: 'p1Pen', of: 5, reward: { c: 60, i: { 'decor:hf-wall-clock': 1 } } },
  { id: 'night-garden', label: 'Night garden', hint: 'Spot 3 visitors that only come out at night.', icon: 'moon', fact: 'nightVisitors', of: 3, reward: { c: 50, i: { 'seed:glowcap': 2 } } },
  { id: 'four-seasons', label: 'Four seasons', hint: 'Tend your garden in all four seasons.', icon: 'calendar-range', fact: 'seasons', of: 4, reward: { c: 120, i: { 'seed:sakura': 1 } } },
  { id: 'decorator', label: 'Decorator', hint: 'Place 12 decorations.', icon: 'paintbrush', fact: 'decorPlaced', of: 12, reward: { c: 50, i: { 'decor:gazing-ball': 1 } } },
  { id: 'every-corner', label: 'Every corner', hint: 'Open every area of the garden.', icon: 'map', fact: 'areas', of: 8, reward: { c: 200, i: { 'decor:fountain': 1 } } },
  { id: 'daily-gardener', label: 'Daily gardener', hint: 'Finish 30 daily garden tasks.', icon: 'calendar-check', fact: 'dailyDone', of: 30, reward: { c: 80, i: { 'tool:golden-shears': 1 } } },
  { id: 'market-stall', label: 'Market stall', hint: 'Sell 50 things at the market.', icon: 'coins', fact: 'sold', of: 50, reward: { c: 60 } },
  { id: 'lucky', label: 'Lucky find', hint: 'Find a four-leaf clover.', icon: 'clover', fact: 'clover', of: 1, reward: { c: 77 } },
  // 2.22: fishing and bug catching (facts from gardenCatchFacts, 94-garden-fish-2core.js)
  { id: 'first-catch', label: 'First catch', hint: 'Land your first fish.', icon: 'fish', fact: 'fished', of: 1, reward: { c: 15, i: { 'bait:dough': 5 } } },
  { id: 'angler', label: 'Angler', hint: 'Catch 25 fish.', icon: 'fish', fact: 'fished', of: 25, reward: { c: 50, i: { 'bait:maggot': 5 } } },
  { id: 'fish-log-10', label: 'Fish log', hint: 'Catch 10 kinds of fish.', icon: 'book-open', fact: 'fishSpecies', of: 10, reward: { c: 70, i: { 'bait:glow-lure': 3 } } },
  { id: 'rare-catch', label: 'Rare catch', hint: 'Catch 3 rare fish.', icon: 'sparkles', fact: 'rareFish', of: 3, reward: { c: 90, i: { 'bait:golden-fly': 2 } } },
  { id: 'big-one', label: 'The big one', hint: 'Land a fish a metre long.', icon: 'ruler', fact: 'bigFish', of: 1, reward: { c: 80, i: { 'decor:trophy-board': 1 } } },
  { id: 'master-angler', label: 'Master angler', hint: 'Catch 28 kinds of fish. The golden rod is yours.', icon: 'crown', fact: 'fishSpecies', of: 28, reward: { c: 250, i: { 'gear:rod-5': 1 } } },
  { id: 'fish-log-60', label: 'Keen naturalist', hint: 'Catch 60 kinds of fish.', icon: 'book-open', fact: 'fishSpecies', of: 60, reward: { c: 150, i: { 'bait:golden-fly': 2 } } },
  { id: 'fish-log-120', label: 'Fish scholar', hint: 'Catch 120 kinds of fish.', icon: 'library', fact: 'fishSpecies', of: 120, reward: { c: 250, i: { 'bait:golden-fly': 3 } } },
  { id: 'fish-log-200', label: 'Keeper of the lake', hint: 'Catch 200 kinds of fish.', icon: 'crown', fact: 'fishSpecies', of: 200, reward: { c: 400, i: { 'bait:golden-fly': 5 } } },
  { id: 'rare-catch-30', label: 'Rare company', hint: 'Catch 30 kinds of rare fish.', icon: 'sparkles', fact: 'rareFish', of: 30, reward: { c: 200, i: { 'bait:glow-lure': 6 } } },
  { id: 'first-bug', label: 'First bug', hint: 'Net your first bug.', icon: 'bug', fact: 'netted', of: 1, reward: { c: 15, i: { 'decor:bug-case': 1 } } },
  { id: 'bug-catcher', label: 'Bug catcher', hint: 'Net 25 bugs.', icon: 'bug', fact: 'netted', of: 25, reward: { c: 50, i: { 'decor:bug-hotel': 1 } } },
  { id: 'butterfly-book', label: 'Bug book', hint: 'Net 12 kinds of bug.', icon: 'book-open', fact: 'bugSpecies', of: 12, reward: { c: 70, i: { 'seed:*rare': 1 } } },
  { id: 'entomologist', label: 'Entomologist', hint: 'Net 24 kinds of bug. The golden net is yours.', icon: 'crown', fact: 'bugSpecies', of: 24, reward: { c: 250, i: { 'gear:net-4': 1 } } },
  { id: 'bug-log-60', label: 'Bug spotter', hint: 'Net 60 kinds of bug.', icon: 'book-open', fact: 'bugSpecies', of: 60, reward: { c: 150, i: { 'seed:*rare': 1 } } },
  { id: 'bug-log-120', label: 'Bug scholar', hint: 'Net 120 kinds of bug.', icon: 'library', fact: 'bugSpecies', of: 120, reward: { c: 250, i: { 'seed:*rare': 2 } } },
  { id: 'bug-log-200', label: 'Keeper of the meadow', hint: 'Net 200 kinds of bug.', icon: 'crown', fact: 'bugSpecies', of: 200, reward: { c: 400, i: { 'seed:*rare': 3 } } },
  { id: 'market-trader', label: 'Market trader', hint: 'Fill 10 orders on the board.', icon: 'handshake', fact: 'ordersDone', of: 10, reward: { c: 80, i: { 'decor:fish-weathervane': 1 } } },
  { id: 'show-off', label: 'Show-off', hint: 'Put 6 catches in your showcase.', icon: 'trophy', fact: 'showcased', of: 6, reward: { c: 60 } },
  { id: 'fish-for-friends', label: 'Fish for friends', hint: 'Give 5 catches to friends.', icon: 'gift', fact: 'catchGifts', of: 5, reward: { c: 70, i: { 'bait:dough': 10 } } },
  // ── garden-social ── (2.18) gardens with friends: the facts come from gardenSocialFacts() (94-garden-social-1core.js)
  { id: 'garden-tourist', label: 'Garden tourist', hint: "Visit friends' gardens on 7 different days.", icon: 'footprints', fact: 'gardenVisits', of: 7, reward: { c: 40, i: { 'seed:sweet-pea': 2 } } },
  { id: 'good-neighbour', label: 'Good neighbour', hint: "Water 10 plants in friends' gardens.", icon: 'droplets', fact: 'friendWaters', of: 10, reward: { c: 50, i: { 'decor:old-watering-can': 1 } } },
  { id: 'kind-words', label: 'Kind words', hint: 'Sign 5 guestbooks.', icon: 'feather', fact: 'guestbookSigned', of: 5, reward: { c: 40, i: { 'decor:letterbox': 1 } } },
  { id: 'generous-gardener', label: 'Generous gardener', hint: "Leave 5 gifts in friends' gardens.", icon: 'gift', fact: 'giftsGiven', of: 5, reward: { c: 60, i: { 'seed:camellia': 1 } } },
  { id: 'much-loved', label: 'Much loved', hint: 'Get 10 hearts from friends for your garden.', icon: 'heart', fact: 'heartsReceived', of: 10, reward: { c: 77, i: { 'decor:wind-chimes': 1 } } },
  // ── end garden-social ──
  // (the depth lane) under things: facts from gardenDepthFacts() (94-garden-zz-8depth-1under.js), counted from the layout's own bridges and piers
  { id: 'under-every-bridge', label: 'Under every bridge', hint: 'Swim under every bridge and pier you can reach.', icon: 'waves', fact: 'underAll', of: 1, reward: { c: 120 } },
  // (the depth lane) the ways underground (94-garden-zz-8depth-3tunnel.js), counted from the layout's own tunnels
  { id: 'down-below', label: 'Down below', hint: 'Find a way underground and come out again.', icon: 'lamp', fact: 'tunnelsSeen', of: 1, reward: { c: 40, i: { 'mat:stone': 4 } } },
  { id: 'knows-the-way-under', label: 'Knows the way under', hint: 'Explore every way underground in the vale.', icon: 'map', fact: 'tunnelsAll', of: 1, reward: { c: 150, i: { 'mat:timber': 6 } } },
  // (the depth lane) what lives and lies underneath, and the secret ways (94-garden-zz-8depth-5life.js, 6finds.js, 7secret.js)
  { id: 'life-below', label: 'Life below', hint: 'Watch every creature that lives under the bridges, piers and hills.', icon: 'bug', fact: 'lifeBelowAll', of: 1, reward: { c: 80, i: { 'decor:log-pile': 1 } } },
  { id: 'finders-keepers', label: 'Finders keepers', hint: 'Find 8 things under the bridges and down below.', icon: 'gem', fact: 'depthFinds', of: 8, reward: { c: 60, i: { 'decor:sea-chest': 1 } } },
  { id: 'secret-way', label: 'A secret way', hint: 'Find a way underground that everyone forgot.', icon: 'key-round', fact: 'secretWays', of: 1, reward: { c: 50, i: { 'mat:stone': 6 } } },
  // (folk3) games with the vale's folk: the facts come from gardenFolkFacts() (94-garden-wonder-folk3-1games.js)
  { id: 'fleet-of-foot', label: 'Fleet of foot', hint: 'Win 5 races with the vale’s folk.', icon: 'flag', fact: 'vgRace', of: 5, reward: { c: 40 } },
  { id: 'seeker', label: 'Seeker', hint: 'Find everyone in 5 games of hide and seek.', icon: 'eye', fact: 'vgSeek', of: 5, reward: { c: 40 } },
  { id: 'seven-skips', label: 'Seven skips', hint: 'Skim a stone seven times in a game with the folk.', icon: 'waves', fact: 'vgSkip', of: 7, reward: { c: 30 } },
  { id: 'treasure-hunter', label: 'Treasure hunter', hint: 'Win 3 treasure hunts.', icon: 'map', fact: 'vgHunt', of: 3, reward: { c: 40 } },
  // (folk3) the vale's year and its story: the facts come from gardenFolkFacts() too
  { id: 'fair-goer', label: 'Fair-goer', hint: 'Go to the Frost Fair on the green.', icon: 'sparkles', fact: 'vyFest', of: 1, reward: { c: 60 } },
  { id: 'vale-historian', label: 'Vale historian', hint: 'Find 10 pieces of the vale’s story (in your journal).', icon: 'scroll-text', fact: 'vhist', of: 10, reward: { c: 80 } },
  // (p3folk) living with the folk: the facts come from gardenP3Facts() (94-garden-wonder-p3folk-0base.js)
  { id: 'cook-for-the-vale', label: 'Cook for the vale', hint: 'Find everyone’s favourite dish.', icon: 'utensils', fact: 'p3Fav', of: 9, reward: { c: 40 } },
  { id: 'kept-close', label: 'Kept close', hint: 'Be given 10 keepsakes by the vale’s folk.', icon: 'gift', fact: 'p3Keep', of: 10, reward: { c: 40 } },
  { id: 'many-happy-returns', label: 'Many happy returns', hint: 'Go to 3 birthday parties in the vale.', icon: 'cake', fact: 'p3Bday', of: 3, reward: { c: 30 } },
  { id: 'open-house', label: 'Open house', hint: 'Have 5 of the folk round for tea.', icon: 'coffee', fact: 'p3Tea', of: 5, reward: { c: 40 } },
  { id: 'good-company', label: 'Good company', hint: 'Walk along with 5 of the folk.', icon: 'footprints', fact: 'p3Walk', of: 5, reward: { c: 30 } },
  { id: 'willing-hands', label: 'Willing hands', hint: 'Lend a hand with all four seasonal chores.', icon: 'hand-helping', fact: 'p3Chore', of: 4, reward: { c: 40 } },
  { id: 'talk-of-the-vale', label: 'Talk of the vale', hint: 'Tell one of the folk your news, and let it go all the way round the vale.', icon: 'message-circle', fact: 'p3Rumour', of: 1, reward: { c: 30 } },
  { id: 'fireside', label: 'Fireside', hint: 'Hear 10 tales round a campfire.', icon: 'flame', fact: 'p3Tales', of: 10, reward: { c: 40 } },
  { id: 'buried-treasure', label: 'Buried treasure', hint: 'Have friends find your buried tins 3 times.', icon: 'shovel', fact: 'p3Tin', of: 3, reward: { c: 30 } },
  { id: 'moments-book', label: 'Moments', hint: 'Fill the first ten pages of the Moments book.', icon: 'flower-2', fact: 'p3Moments', of: 10, reward: { c: 40 } },
  // (Phase 5) grow something new: the facts come from gardenGrowFacts() (94-garden-grow-1cross.js); they give things, not coins
  { id: 'gw-first-colour', label: 'A colour of your own', hint: 'Grow a flower in a colour your bees bred.', icon: 'flower', fact: 'gwColours', of: 1, reward: { i: { 'tool:pollen-brush': 1 } } },
  { id: 'gw-colours-10', label: 'Painter’s eye', hint: 'Grow ten new colours.', icon: 'palette', fact: 'gwColours', of: 10, reward: { i: { 'decor:colour-frame': 1 } } },
  { id: 'gw-two-vales', label: 'Two vales, one flower', hint: 'Grow a colour only two vales together can make.', icon: 'sparkles', fact: 'gwTwoVale', of: 1, reward: { i: { 'seed:*rare': 1 } } },
  { id: 'gw-honey-5', label: 'Honey taster', hint: 'Bottle five kinds of honey.', icon: 'droplet', fact: 'gwHoney', of: 5, reward: { i: { 'decor:bee-skep': 1 } } },
  { id: 'gw-honey-20', label: 'Honey library', hint: 'Bottle twenty kinds of honey.', icon: 'library', fact: 'gwHoney', of: 20, reward: { i: { 'tool:can-4': 1 } } },
  // (Phase 5, wild ground) facts from gardenGrowWildFacts, gardenGrowSwapFacts, gardenGrowHomesFacts (94-garden-grow-3meadow.js, -4swap.js, -5homes.js)
  { id: 'gw-meadow-3', label: 'Let it grow', hint: 'Have three wildflower patches in bloom at once.', icon: 'flower-2', fact: 'gwPatches', of: 3, reward: { i: { 'decor:butterfly-bush': 1 } } },
  { id: 'gw-swap-10', label: 'Seed swapper', hint: 'Swap ten packets at a seed swap box.', icon: 'repeat', fact: 'gwSwaps', of: 10, reward: { i: { 'seed:*rare': 1 } } },
  { id: 'gw-guests-3', label: 'Open house', hint: 'Have three kinds of guest move into homes you put up.', icon: 'house', fact: 'gwGuests', of: 3, reward: { i: { 'decor:bird-box': 1 } } },
  { id: 'gw-first-flight', label: 'First flight', hint: 'See blue tits fledge from your bird box.', icon: 'feather', fact: 'gwFledged', of: 1, reward: { i: { 'decor:hedgehog-house': 1 } } },
  // (Phase 5, the larder and the long table) facts from gardenGrowLarderFacts, gardenGrowPicnicFacts, gardenGrowSapFacts (94-garden-grow-6larder.js, -7picnic.js, -8sapling.js)
  { id: 'gw-larder-12', label: 'A full larder', hint: 'Have twelve jars on show on your larder shelves.', icon: 'archive', fact: 'gwJars', of: 12, reward: { i: { 'decor:larder-shelf': 1 } } },
  { id: 'gw-vintage', label: 'A good year', hint: 'Draw a vintage from a cider cask.', icon: 'award', fact: 'gwVintage', of: 1, reward: { i: { 'decor:cider-cask': 1 } } },
  { id: 'gw-feast', label: 'Two cooks', hint: 'Have a feast at a picnic: two halves, two cooks.', icon: 'utensils', fact: 'gwFeasts', of: 1, reward: { i: { 'decor:long-table': 1 } } },
  { id: 'gw-named-tree', label: 'The long job', hint: 'Name a tree you grew for a long job.', icon: 'flower-2', fact: 'gwTrees', of: 1, reward: { i: { 'seed:cherry': 1 } } },
]);

/* ---------- daily garden tasks and weekly garden quests ----------
   Picked the same on every device from the day (or the week) and the garden level; progress is worked out from what
   happened (94-garden-1core.js gardenDailyTasks). Done ones pay out once: their key is the day and the task id. */
const GARDEN_DAILY = _gdRows([
  { id: 'water-3', label: 'Water {n} plants', n: 3, fact: 'watered', c: 10, x: 10, icon: 'droplet' },
  { id: 'water-5', label: 'Water {n} plants', n: 5, fact: 'watered', c: 14, x: 12, icon: 'droplets', lv: 3 },
  { id: 'harvest-1', label: 'Harvest something', n: 1, fact: 'harvests', c: 12, x: 10, icon: 'shopping-basket' },
  { id: 'harvest-3', label: 'Harvest {n} times', n: 3, fact: 'harvests', c: 18, x: 14, icon: 'shopping-basket', lv: 4 },
  { id: 'plant-1', label: 'Plant a seed', n: 1, fact: 'planted', c: 10, x: 8, icon: 'sprout' },
  { id: 'plant-3', label: 'Plant {n} seeds', n: 3, fact: 'planted', c: 15, x: 12, icon: 'sprout', lv: 2 },
  { id: 'tasks-2', label: 'Finish {n} tasks', n: 2, fact: 'tasks', c: 15, x: 12, icon: 'circle-check', i: { 'seed:*': 1 } },
  { id: 'tasks-4', label: 'Finish {n} tasks', n: 4, fact: 'tasks', c: 22, x: 16, icon: 'list-checks', lv: 3 },
  { id: 'focus-25', label: 'Focus for {n} minutes', n: 25, fact: 'focusMin', c: 15, x: 12, icon: 'timer' },
  { id: 'feed-1', label: 'Feed a plant', n: 1, fact: 'fed', c: 8, x: 8, icon: 'flask-conical', lv: 2 },
  { id: 'prune-1', label: 'Give a plant a trim', n: 1, fact: 'pruned', c: 8, x: 8, icon: 'scissors', lv: 3 },
  { id: 'visitor-1', label: 'Spot a visitor', n: 1, fact: 'visitors', c: 8, x: 8, icon: 'bird' },
  { id: 'decorate-1', label: 'Place or move a decoration', n: 1, fact: 'decorated', c: 8, x: 6, icon: 'armchair', lv: 2 },
  { id: 'bouquet-1', label: 'Make a bouquet', n: 1, fact: 'bouquets', c: 15, x: 12, icon: 'flower', lv: 4 },
  { id: 'sell-3', label: 'Sell {n} things at the market', n: 3, fact: 'sold', c: 10, x: 8, icon: 'coins', lv: 3 },
  { id: 'fish-1', label: 'Catch a fish', n: 1, fact: 'fished', c: 10, x: 8, icon: 'fish' },
  { id: 'fish-3', label: 'Catch {n} fish', n: 3, fact: 'fished', c: 16, x: 12, icon: 'fish', lv: 3 },
  { id: 'bug-1', label: 'Net a bug', n: 1, fact: 'netted', c: 10, x: 8, icon: 'bug' },
  { id: 'bug-3', label: 'Net {n} bugs', n: 3, fact: 'netted', c: 16, x: 12, icon: 'bug', lv: 3 },
]);
const GARDEN_QUESTS = _gdRows([
  // 2.23: a task for the time of year (always offered that season, one a week, paid once a week like the others)
  { id: 'qs-spring', season: 'spring', label: 'Spring: plant {n} seeds', n: 6, fact: 'planted', c: 40, x: 30, icon: 'sprout', i: { fertiliser: 1 } },
  { id: 'qs-summer', season: 'summer', label: 'Summer: water on {n} days', n: 4, fact: 'waterDays', c: 40, x: 30, icon: 'droplets', i: { fertiliser: 1 } },
  { id: 'qs-autumn', season: 'autumn', label: 'Autumn: bring in {n} harvests', n: 8, fact: 'harvests', c: 40, x: 30, icon: 'shopping-basket', i: { fertiliser: 1 } },
  { id: 'qs-winter', season: 'winter', label: 'Winter: trim back {n} plants', n: 3, fact: 'pruned', c: 40, x: 30, icon: 'scissors', i: { fertiliser: 1 } },
  { id: 'q-harvest-15', label: 'Harvest {n} times this week', n: 15, fact: 'harvests', c: 70, x: 50, icon: 'shopping-basket', i: { 'seed:*rare': 1 } },
  { id: 'q-plant-10', label: 'Plant {n} seeds this week', n: 10, fact: 'planted', c: 60, x: 45, icon: 'sprout', i: { fertiliser: 3 } },
  { id: 'q-visitors-4', label: 'Spot {n} kinds of visitor this week', n: 4, fact: 'visitorKinds', c: 60, x: 45, icon: 'binoculars', i: { 'seed:*rare': 1 } },
  { id: 'q-bouquets-2', label: 'Make {n} bouquets this week', n: 2, fact: 'bouquets', c: 60, x: 45, icon: 'flower', lv: 4 },
  { id: 'q-tasks-15', label: 'Finish {n} tasks this week', n: 15, fact: 'tasks', c: 80, x: 50, icon: 'list-checks', i: { 'seed:*rare': 1 } },
  { id: 'q-focus-180', label: 'Focus for {n} minutes this week', n: 180, fact: 'focusMin', c: 70, x: 50, icon: 'timer' },
  { id: 'q-water-days-5', label: 'Water the garden on {n} days', n: 5, fact: 'waterDays', c: 60, x: 45, icon: 'droplets' },
  { id: 'q-sell-20', label: 'Sell {n} things at the market', n: 20, fact: 'sold', c: 50, x: 40, icon: 'coins', lv: 3 },
  { id: 'q-daily-10', label: 'Finish {n} daily garden tasks', n: 10, fact: 'dailyDone', c: 70, x: 50, icon: 'calendar-check', i: { 'seed:*rare': 1 } },
  { id: 'q-fish-12', label: 'Catch {n} fish this week', n: 12, fact: 'fished', c: 60, x: 45, icon: 'fish', i: { 'bait:maggot': 5 } },
  { id: 'q-bug-10', label: 'Net {n} bugs this week', n: 10, fact: 'netted', c: 60, x: 45, icon: 'bug', i: { 'bait:dough': 5 } },
]);

/* ---------- seasonal garden events (month-day windows; Trick or treat matches agent fun's FUN_EVENTS) ---------- */
const GARDEN_EVENTS = _gdRows([
  { id: 'halloween', label: 'Trick or treat', from: '10-15', to: '11-05', icon: 'moon', blurb: 'Lantern pumpkins and jack-o’-lanterns: the garden glows after dark.' },
  { id: 'harvest-home', label: 'Harvest home', from: '09-15', to: '10-14', icon: 'wheat', blurb: 'Market prices are up a fifth, and hay bales are in the shop.' },
  { id: 'winter-lights', label: 'Winter lights', from: '12-01', to: '01-06', icon: 'sparkles', blurb: 'Frost roses and festive lights for the darkest weeks.' },
  { id: 'spring-bloom', label: 'Spring bloom', from: '03-20', to: '04-30', icon: 'flower-2', blurb: 'Cherry blossom seeds and painted eggs in the shop.' },
  { id: 'midsummer', label: 'Midsummer', from: '06-14', to: '06-28', icon: 'sun', blurb: 'Long days: plants grow a quarter faster.' },
]);

/* ---------- lookups ---------- */
function gardenPlant(id) { return _GD_PLANT.get(String(id)) || null; }
function gardenDecor(id) { return _GD_DECOR.get(String(id)) || null; }
function gardenVisitor(id) { return _GD_VISITOR.get(String(id)) || null; }
function gardenTile(id) { return _GD_TILE.get(String(id)) || null; }
function gardenArea(id) { return id === 'lawn' ? GARDEN_LAWN : (_GD_AREA.get(String(id)) || null); }
function gardenTool(id) { return _GD_TOOL.get(String(id)) || null; }

/* ---------- small pure helpers ---------- */
function gardenHash(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** A seeded random number generator (mulberry32): the same seed gives the same numbers on every device. */
function gardenRand(seed) {
  let a = (typeof seed === 'number' ? seed : gardenHash(seed)) >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const _GD_SOUTH_ZONES = /^(Australia\/|Pacific\/(Auckland|Chatham|Fiji|Tongatapu)|America\/(Argentina|Sao_Paulo|Santiago|Montevideo|Asuncion|La_Paz|Lima)|Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Maseru|Mbabane)|Antarctica\/)/;
/** Is this time zone south of the equator (the seasons swap)? */
function gardenSouthern(zone) { return _GD_SOUTH_ZONES.test(String(zone || '')); }
/** The season of an ISO day: meteorological (spring Mar-May...), swapped in the southern hemisphere. */
function gardenSeasonOf(iso, south) {
  const m = Number(String(iso || '').slice(5, 7)) || 1;
  const s = m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3;
  return GARDEN_SEASONS[south ? (s + 2) % 4 : s];
}
/* ---------- the winter drop (94-garden-zz-8winter-*.js): the vale's own snow calendar, the same days for every vale in a hemisphere ----------
   All dates live here: moving one is a one-row change. Month-days are for the north; south of the equator each moves six months (firstFoot
   stays in January). first: the first snow day (the first `weekday` on or after `from`), its falls [[from hour, to hour, strength]], the days
   it lies; spells: later spells, each seeded inside its window (days: [fewest, most]); fallHours: a seeded spell's first day falls in one of
   these; realLies: days real snow lies after its last snowy hour; lieMin: minutes from the first flake to a full cover. Pure: the page, the
   server and the agent engine share it. */
const GARDEN_WINTER = _gdF({
  first: _gdF({ from: '12-10', weekday: 6, fall: _gdF([_gdF([7.5, 11, 1]), _gdF([11, 14, 0.35])]), days: 4 }),
  spells: _gdF([_gdF({ from: '12-20', to: '12-27', days: _gdF([2, 3]) }), _gdF({ from: '01-05', to: '01-25', days: _gdF([3, 3]) }), _gdF({ from: '02-01', to: '02-20', days: _gdF([2, 2]) })]),
  fallHours: _gdF([_gdF([7, 11]), _gdF([15, 19])]),
  realLies: 2, lieMin: 90,
  windows: _gdF({ from: '12-10', nights: 12, keepTo: '01-06' }),
  party: _gdF({ night: 12, until: 21 }),
  bonfire: _gdF({ weekday: 0, until: 23 }),
  firstFoot: _gdF({ from: '01-01', to: '01-07', calendar: 1 }),
  stillMin: 12, fallsOpen: 3, inflowOpen: 1,
});
/** An ISO day as a day number (days since 1970), and back. */
function gardenDayNum(iso) { const t = Date.parse(String(iso || '').slice(0, 10) + 'T12:00:00Z'); return Number.isFinite(t) ? Math.floor(t / 864e5) : 0; }   // clock-ok: the number of an ISO day (as houseDayNum and _gtDayNo)
function gardenDayIso(n) { return new Date(Math.round(n) * 864e5).toISOString().slice(0, 10); }   // clock-ok: the ISO day of a day number
function _gwiMd(md, south) { if (!south) return md; const mo = Number(md.slice(0, 2)), n = ((mo + 5) % 12) + 1; return String(n).padStart(2, '0') + md.slice(2); }
const _gwiSpells = new Map();
/** The snow spells of one winter (W: the year its first snow falls in), in day numbers: [{ id, from, to (the last day it lies), thaw (the
 *  day it melts), fall: [[h0, h1, strength]] (the first day's falls), first }]. Seeded by the year and the hemisphere only. */
function gardenSnowSpells(W, south) {
  const key = W + (south ? 's' : 'n'); if (_gwiSpells.has(key)) return _gwiSpells.get(key);
  const G = GARDEN_WINTER, day = (md) => { const s = _gwiMd(md, south), mo = Number(s.slice(0, 2)); return gardenDayNum((!south && mo <= 2 ? W + 1 : W) + '-' + s); };
  const out = [];
  let d0 = day(G.first.from); for (let i = 0; i < 7 && new Date(d0 * 864e5).getUTCDay() !== G.first.weekday; i++) d0++;   // clock-ok: the weekday of a day number
  out.push(_gdF({ id: key + '-0', from: d0, to: d0 + G.first.days - 1, thaw: d0 + G.first.days, fall: G.first.fall, first: true }));
  G.spells.forEach((s, i) => {
    const r = gardenRand('vale-snow|' + W + '|' + (south ? 's' : 'n') + '|' + i), a = day(s.from), b = day(s.to), n = s.days[0] + Math.floor(r() * (s.days[1] - s.days[0] + 1));
    let from = a + Math.floor(r() * Math.max(1, b - a - n + 2)); const prev = out[out.length - 1]; if (from <= prev.thaw) from = prev.thaw + 1;
    const fh = G.fallHours[Math.floor(r() * G.fallHours.length)], h0 = Math.round((fh[0] + r() * (fh[1] - fh[0] - 1.5)) * 4) / 4, len = Math.round((1.5 + r() * 2) * 4) / 4, st = Math.round((0.6 + r() * 0.4) * 100) / 100;
    out.push(_gdF({ id: key + '-' + (i + 1), from, to: from + n - 1, thaw: from + n, fall: _gdF([_gdF([h0, h0 + len, st]), _gdF([h0 + len, h0 + len + 1.5, 0.3])]), first: false }));
  });
  const list = _gdF(out); _gwiSpells.set(key, list); return list;
}
/** The vale's snow on an ISO day (its own hemisphere's calendar): { spell (or null), fall: [[h0, h1, strength]] falling that day, first (the
 *  winter's first snow), day (0 the day it came), thaw (the day it melts) }. The same answer on every device and for every friend. */
function gardenSnowOf(iso, south) {
  const n = gardenDayNum(iso), y = Number(String(iso || '').slice(0, 4)), mo = Number(String(iso || '').slice(5, 7));
  const W = south ? (mo >= 5 && mo <= 9 ? y : null) : (mo >= 11 ? y : mo <= 3 ? y - 1 : null), none = { spell: null, fall: [], first: false, day: -1, thaw: false };
  if (W == null || !y) return none;
  for (const s of gardenSnowSpells(W, south)) if (n >= s.from && n <= s.thaw) return { spell: s, fall: n === s.from ? s.fall : [], first: s.first, day: n - s.from, thaw: n === s.thaw };
  return none;
}
/** The garden events running on a day (ids). */
function gardenEventsOn(iso) {
  const md = String(iso || '').slice(5, 10);
  return GARDEN_EVENTS.filter(e => (e.from <= e.to ? md >= e.from && md <= e.to : md >= e.from || md <= e.to)).map(e => e.id);
}
function gardenInSeason(def, season) { return !!def && Array.isArray(def.seasons) && def.seasons.includes(season); }
/** The stage (0..4) a plant reaches after `hours` of effective growth. */
function gardenStageAt(def, hours) {
  const g = GARDEN_GROW[(def && def.grow) || 'medium'] || GARDEN_GROW.medium;
  let s = 0; for (let i = 0; i < 4; i++) if (hours >= g[i]) s = i + 1;
  return s;
}
/** Hours of effective growth a plant needs to reach a stage. */
function gardenHoursFor(def, stage) {
  const g = GARDEN_GROW[(def && def.grow) || 'medium'] || GARDEN_GROW.medium;
  return stage <= 0 ? 0 : g[Math.min(4, stage) - 1];
}
function gardenStageName(def, stage) {
  const c = GARDEN_CATS[(def && def.cat) || 'flower'] || GARDEN_CATS.flower;
  if (def && def.yield && stage >= 4 && (def.cat === 'tree' || def.cat === 'fruit')) return 'Ready to pick';
  return c.stages[Math.max(0, Math.min(4, stage | 0))];
}
/**
 * Why something cannot be bought or used now ('' = it can). ctx {level, season, events: [ids], ach: Set|[] of
 * achievement ids, ribbons: Set|[] of ribbon ids}. `find` items are never sold: they say how they are found.
 */
function gardenLockOf(def, ctx) {
  if (!def) return 'Unknown';
  if (typeof gardenAlphaAll === 'function' && gardenAlphaAll() && def.special !== 'heart' && !(ctx && ctx.real)) return '';   // (ALPHA_ALL, 94-garden-grow-f0pace.js: everything from the first minute)
  ctx = ctx || {};
  const has = (s, id) => !!s && (s instanceof Set ? s.has(id) : Array.isArray(s) ? s.includes(id) : !!s[id]);
  const u = def.unlock || null;
  if (u && u.find) return def.special === 'heart' ? 'Grows from your garden’s history' : 'Found, not sold';
  if (u && u.won) return 'Won at a game';
  if (u && u.ach && !has(ctx.ach, u.ach)) return 'Earn an achievement';
  if (u && u.ribbon && !has(ctx.ribbons, u.ribbon)) { const r = GARDEN_RIBBONS.find(x => x.id === u.ribbon); return 'Ribbon: ' + (r ? r.label : u.ribbon); }
  if (u && u.event && !(ctx.events || []).includes(u.event)) { const e = GARDEN_EVENTS.find(x => x.id === u.event); return 'Event: ' + (e ? e.label : u.event); }
  if (u && u.season && ctx.season !== u.season) return GARDEN_SEASON_LABEL[u.season] + ' only';
  if (u && u.fair && !ctx.fair) return 'Sold at the travelling fair’s souvenir stall';   // (p7fair: 94-garden-zz-8fair-3games.js)
  if ((def.lv || 1) > (ctx.level || 1)) return 'Garden level ' + def.lv;
  return '';
}
/** The area a cell belongs to ('lawn' when no area claims it, or the area is not open yet at that level). */
function gardenAreaAt(x, y, level) {
  if (level != null && GARDEN_WORLD.v >= 4) { const locked = gardenZoneLockAt(x, y); if (locked) return 'locked:' + locked; }
  if (gardenIslandOceanCell(x, y)) return level != null && y >= gardenLakeOpenTo() && !gardenPropWalk(x, y) ? 'locked:' + gardenLakeZoneOfRow(y).id : 'lake';
  // the world is one map (94-garden-lands-0table.js). A trail, the lane and the mown green are lawn to everything else: you walk there, nothing grows there. The thicket is locked for good.
  if (typeof gardenLandCell === 'function') {
    const c = gardenLandCell(x, y);
    if (c && c.id === 'lawn') { const bed = level != null && typeof gardenDesignBedAt === 'function' ? gardenDesignBedAt(x, y) : ''; return bed || 'lawn'; }
    if (c) { if (c.lane) { const zl = level != null ? gardenZoneLockAt(x, y) : ''; return zl ? 'locked:' + zl : 'lawn'; } if (c.solid) return 'locked:' + c.id; if (level != null && !_GD_LAND.has(c.id)) return 'locked:' + (c.zn && !_GD_LAND.has('zn-' + c.zn) ? 'zn-' + c.zn : c.id); if (c.trail && level != null) { const zl = gardenZoneLockAt(x, y); if (zl) return 'locked:' + zl; } if (c.green && level != null && typeof gardenDesignBedAt === 'function') { const b = gardenDesignBedAt(x, y); if (b) return b; } return c.trail || c.green ? 'lawn' : c.id; }   // (a bed plotted on the green grows like that area: the designer)
  }

  for (const a of GARDEN_AREAS) if (x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h) return level == null || (a.buy ? _GD_LAND.has(a.id) : (level || 1) >= a.lv) ? a.id : 'locked:' + a.id;
  return 'lawn';
}
/** Is this cell open water (the pond's or the lake's)? A pier stands over water but is not water to walk on. */
function gardenIsWater(x, y) {
  if (gardenIslandOceanCell(x, y) || gardenIslandFreshwaterCell(x, y)) return !gardenPropWalk(x, y);
  if (typeof gardenLandWaterAt === 'function') { const q = gardenLandWaterAt(x, y); if (q !== null) return q && !gardenPropWalk(x, y); }
  for (const a of GARDEN_AREAS) { const w = a.water; if (w && x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h) return !gardenPropWalk(x, y); }
  return false;
}
/** Which water a cell is: '' (not water), 'pond', or the lake's depth: 'shallow', 'mid', 'deep' (by rows from the shore). */
function gardenWaterZone(x, y) {
  if (x >= GARDEN_ROOM_X) return 'pond';   // a room's water
  const islandZone = gardenIslandWaterZone(x, y); if (islandZone) return islandZone;
  if (typeof gardenLandWaterAt === 'function') { const q = gardenLandWaterAt(x, y); if (q !== null) return q ? 'pond' : ''; }
  for (const a of GARDEN_AREAS) {
    const w = a.water; if (!w || x < w.x || x >= w.x + w.w || y < w.y || y >= w.y + w.h) continue;
    if (!a.fishing) return 'pond';
    if (typeof gardenLakeGeometry === 'function' && !gardenLakeGeometry().cellContains(x, y)) return '';
    const d = y - w.y;
    return d <= 1 ? 'shallow' : d <= 3 ? 'mid' : 'deep';
  }
  return '';
}
/** The fixed prop covering a cell (the pier, the tackle shop...), or null. */
function gardenPropAt(x, y) {
  if (typeof gardenLandPropAt === 'function') { const q = gardenLandPropAt(x, y); if (q) return q; }
  for (const p of GARDEN_PROPS) if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h && (!p.needs || _GD_WORKS.has(p.needs))) return p;
  if (_GD_WORKS_SIDE_READY) { const decks = _gardenPierDecksNow(); for (let i = 1; i < decks.length; i++) { const p = decks[i]; if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return p; } }
  return null;
}
/** What a prop does to your feet: 'full', 'soft' or 'none' (see the table). */
function gardenPropCol(p) {
  // The labyrinth is a spiral worn into level turf. Its reserved placement
  // stays intact, but that reservation must not become an invisible wall.
  if (!p || p.art === 'turf' || p.kind === 'ld-turf') return 'none';
  // The ring of old trees: a small block at the stone in its middle, like a lectern, not a slab four cells long.
  if (p.id === 'ld-ring') return 'soft';
  return p.col === 'none' || p.col === 'soft' || p.col === 'full' ? p.col : p.walk ? 'none' : 'full';
}
/** The fixed east-bank mill presents its wheel to the river on its left. */
function gardenPropMirrorX(p) {
  if (!p || p.id !== 'ld-mill' || typeof GardenIslandLayout === 'undefined') return false;
  const data = GardenIslandLayout.data, fixed = data && data.version === 5 && data.static.find(row => row.id === p.id);
  return !!(fixed && fixed.x === 72 && fixed.y === 63 && p.x === fixed.x && p.y === fixed.y && p.w === fixed.w && p.h === fixed.h);
}
/** Walkable prop cell (the pier boards)? */
/* Cells over water you can stand on with no prop: the island, always; the stones and the moon road while they are open (94-garden-wonder-4isle.js). */
const _GD_WALK_EXTRA = new _GdCells();
const _GD_ICE = new _GdCells();   // the lake while it is frozen (94-garden-zz-2season.js): you can stand on it, nothing can be built on it
function gardenIceAt(x, y) { const cx = Math.floor(x), cy = Math.floor(y); return _GD_ICE.has(cx + ',' + cy) && (!gardenIslandOceanCell(cx, cy) || gardenLakeGeometry().cellContains(cx, cy)); }
function gardenPropWalk(x, y) { if (_GD_WALK_EXTRA.has(x + ',' + y) || _GD_ICE.has(x + ',' + y) && gardenIceAt(x, y)) return true; const p = gardenPropAt(x, y); return !!(p && p.walk); }
/** Can this plant (or decoration) go at x, y (its top-left cell) at this level? '' = yes, else why not (one short line). */
function gardenCellOk(def, x, y, level, kind) {
  if (kind === 'decor' && def && def.indoor) return 'That goes inside your house';   // (94-garden-house-*.js: furniture and finishes are for indoors)
  const W = GARDEN_WORLD;
  const fw = kind === 'decor' ? def.w || 1 : def.fp || 1, fh = kind === 'decor' ? def.h || 1 : def.fp || 1;
  if (x < 0 || y < 0 || x + fw > W.cols || y + fh > W.rows) return 'Off the edge of the garden';
  for (let dy = 0; dy < fh; dy++) for (let dx = 0; dx < fw; dx++) { const why = gardenIslandPlacementWhy(def, x + dx, y + dy, kind); if (why) return why; const pr = gardenPropAt(x + dx, y + dy); if (pr) return `${pr.name} is there`; }
  if (kind !== 'decor' && def.cat !== 'water' && typeof gardenSoilTilled === 'function') { let all = true; for (let dy = 0; dy < fh && all; dy++) for (let dx = 0; dx < fw; dx++) if (!gardenSoilTilled(x + dx, y + dy)) { all = false; break; } if (all) return ''; }   // (hoed ground takes any seed, wherever it is: 94-garden-grow-f1soil.js)
  let area = null;
  for (let dy = 0; dy < fh; dy++) for (let dx = 0; dx < fw; dx++) {
    const a = gardenAreaAt(x + dx, y + dy, level);
    if (_GD_ICE.has((x + dx) + ',' + (y + dy))) return 'That is ice, and it will not last';
    if (a.startsWith('locked:')) { const ar = gardenArea(a.slice(7)), zn = /^zn-(\d+)$/.exec(ar.id || ''), lv = zn && typeof gardenZoneOpenLv === 'function' ? gardenZoneOpenLv(Number(zn[1])) : ar.lv; return ar.solid ? 'Too thick to do anything with' : ar.buy ? `${ar.name}: buy this land first` : `${ar.name} opens at garden level ${lv}`; }   // (a zone behind a gate opens by itself only its margin past the zone's level: the level the gate says)
    if (typeof gardenLandPathAt === 'function' && gardenLandPathAt(x + dx, y + dy) && !(kind === 'decor' && def.layer === 'ground')) return kind === 'decor' ? 'Keep the path clear' : 'That is a path: plants go in the beds';
    if (kind !== 'decor') {
      if (area && a !== area && !gardenIslandPlantAreasCompatible(def, area, a)) return 'Straddles two areas';
      area = a;
      const water = gardenIsWater(x + dx, y + dy);
      if (def.cat === 'water' && !water) return 'Pond plants grow in the water';
      if (def.cat !== 'water' && water) return 'Only pond plants grow in the water';
    } else if (gardenIsWater(x + dx, y + dy) && !(def.id === 'boardwalk')) return 'Not in the water (a boardwalk can go there)';
  }
  if (kind === 'decor') { if (def.areas && !def.areas.includes(area)) return 'Not here'; return ''; }
  const ar = gardenArea(area);
  const ok = def.areas ? def.areas.includes((ar && ar.fam) || area) : ar && ar.cats.includes(def.cat);   // (a section counts as the old area it is part of: only the meadow grows a bee orchid)
  if (!ok) {
    const where = (def.areas || (GARDEN_CATS[def.cat] || {}).areas || []).map(id => gardenArea(id)).filter(Boolean).map(a2 => a2.name.toLowerCase());
    return area === 'lawn' ? 'Plants grow in the beds, not the lawn' : `${def.name} grows in the ${where.slice(0, 2).join(' or ')}`;
  }
  return '';
}
/** The daily garden tasks for a day: 3, the same on every device (the level only widens the pool). */
function gardenPickDaily(iso, level) {
  const pool = GARDEN_DAILY.filter(t => (t.lv || 1) <= (level || 1));
  const rnd = gardenRand('gd-daily|' + iso), out = [], fams = new Set();
  const left = pool.slice();
  while (out.length < 3 && left.length) {
    const t = left.splice(Math.floor(rnd() * left.length), 1)[0];
    const fam = t.fact; if (fams.has(fam)) continue;
    fams.add(fam); out.push(t);
  }
  return out;
}
/** The weekly garden quests for the week starting weekFrom: 3, the same on every device. */
function gardenPickQuests(weekFrom, level) {
  const pool = GARDEN_QUESTS.filter(t => !t.season && (t.lv || 1) <= (level || 1));
  const rnd = gardenRand('gd-quest|' + weekFrom), left = pool.slice(), out = [];
  while (out.length < 3 && left.length) out.push(left.splice(Math.floor(rnd() * left.length), 1)[0]);
  return out;
}
/** The bouquet a set of stems makes: flowers [{id, variant}] -> a GARDEN_BOUQUETS row (or null under 3 stems). */
function gardenBouquetOf(flowers) {
  const list = (flowers || []).filter(f => f && gardenPlant(f.id));
  if (list.length < 3) return null;
  for (const b of GARDEN_BOUQUETS) {
    if (list.length < b.n) continue;
    const [k, arg] = b.rule.split(':');
    const ids = list.map(f => f.id);
    if (k === 'any') return b;
    if (k === 'all' && ids.every(id => arg.split(',').includes(id))) return b;
    if (k === 'has' && ids.some(id => arg.split(',').includes(id))) return b;
    if (k === 'cat' && ids.every(id => gardenPlant(id).cat === arg)) return b;
    if (k === 'colours') { const cols = new Set(list.map(f => { const p = gardenPlant(f.id); return (p.look.v && p.look.v[f.variant | 0]) || p.look.c; })); if (cols.size >= Number(arg)) return b; }
  }
  return null;
}
/**
 * The box an art fragment is drawn in, in art units (anchor at the bottom centre): {x, y, w, h} for a viewBox.
 * Plants: the footprint's width and look.h cells of height (+ a margin); decorations: their footprint and look.h;
 * visitors, crops, seeds, tools and bouquets: one unit cell; tiles: one cell seen from above (64 x 40).
 */
function gardenArtBox(kind, id) {
  const U = 64;
  if (kind === 'plant') { const p = gardenPlant(id), fp = (p && p.fp) || 1, h = Math.max(0.5, (p && p.look.h) || 0.7); return { x: -U / 2 * fp - 6, y: -U * h - 14, w: U * fp + 12, h: U * h + 22 }; }
  // integrate 2.18 (agent garden-art's note): a flat decoration fills its footprint's depth (40 art units a row, like the
  // tiles), so a 2 x 2 pond reaches about -72; the box is at least that tall or the shop's icon cuts its far edge off
  if (kind === 'decor') { const d = gardenDecor(id), w = (d && d.w) || 1, fh = (d && d.h) || 1, up = Math.max(U * Math.max(0.45, (d && d.look.h) || 0.6), 40 * fh - 4); return { x: -U / 2 * w - 6, y: -up - 16, w: U * w + 12, h: up + 24 }; }
  if (kind === 'tile') return { x: -U / 2, y: -40, w: U, h: 40 };
  return { x: -U / 2, y: -U + 4, w: U, h: U };
}

/* ---------- snapshots (what a friend may see of your garden; agent 'garden-social' sends them) ----------
   {v, lv, season, areas: [open area ids], plants: [[id, x, y, stage, variant, flags]], decor: [[id, x, y, r, variant]],
    heart: 0..6 (the old oak's size), at}. flags: 1 thirsty, 2 overgrown, 4 ripe. Ids only from these tables, numbers
   only within bounds: no names, no text, no times beyond `at`. gardenSnapshotClean drops anything else. */
/** Is a snapshot from this world? One from another means nothing on this map, cell for cell. */
function gardenSnapSameWorld(snap) {
 if(!snap||(Number(snap.wv)||1)!==GARDEN_WORLD.v)return false;
 if(GARDEN_WORLD.v<3||snap.lh===GARDEN_WORLD.lh)return true;
 const mechanics=typeof GardenIslandLayout!=='undefined'&&GardenIslandLayout.data.mechanics;
 return GARDEN_WORLD.lh==='c34545b986e497d5d9df5d51'&&snap.lh==='94f5b2dbe4dce765cafb2b40'&&mechanics?.revision===1&&mechanics.predecessorLayout==='94f5b2dbe4dce765cafb2b40'&&mechanics.contract==='optional-side-pier-walk-cover-v1';
}
const GARDEN_SNAPSHOT_MAX = _gdF({ plants: 400, decor: 300, bytes: 24000 });
function gardenSnapshotClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const W = GARDEN_WORLD, int = (v, lo, hi) => { const n = Number(v); return Number.isInteger(n) && n >= lo && n <= hi ? n : null; };
  const out = { v: 1, wv: int(raw.wv, 1, 9) || 1, cv: int(raw.cv, 0, 9) || 0, lv: int(raw.lv, 1, 99) || 1, season: GARDEN_SEASONS.includes(raw.season) ? raw.season : 'summer', areas: [], plants: [], decor: [], heart: int(raw.heart, 0, 6) || 0, at: int(raw.at, 0, 8.64e15) || 0 };
  if (typeof raw.lh === 'string' && /^[0-9a-f]{24}$/.test(raw.lh)) out.lh = raw.lh;
  { const pa = Number(raw.pa); if (Number.isInteger(pa) && pa > 0 && pa < 1e14) out.pa = pa; }   // their pet is away until then: 94-garden-play-1pet.js
  { const wx = int(raw.wx, 1, 2); if (wx) out.wx = wx; }   // 2.28: their rain (1) or snow (2) now
  if (Array.isArray(raw.fk)) { const fk = raw.fk.filter(r => Array.isArray(r) && r.length === 3 && typeof r[0] === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(r[0]) && typeof r[1] === 'string' && /^[a-z][a-z0-9:,-]{0,40}$/.test(r[1]) && Number.isInteger(r[2]) && r[2] >= 0 && r[2] <= 99999).slice(0, 32).map(r => [r[0], r[1], r[2]]); if (fk.length) out.fk = fk; }   // the vale's folk: who lives in which home, and the day they moved in (ids and a day number only; 94-garden-wonder-0vale-folk.js)
  if (Array.isArray(raw.gk)) { const gk = [...new Set(raw.gk.filter(k => typeof k === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(k)))].slice(0, 12); if (gk.length) out.gk = gk; }   // 2.74.1: the gates' finds the owner holds: short ids only (the page reads them against GARDEN_GATE_ITEMS, gardenGateHere); an older app drops it
  if (Array.isArray(raw.ex)) { const ex = [...new Set(raw.ex.filter(k => typeof k === 'string' && /^ld-[a-z0-9-]{1,24}$/.test(k)))].slice(0, 16); if (ex.length) out.ex = ex; }   // 2.74.1: the trail puzzles solved in this garden (gardenExploreKnown on a visit); an older app drops it
  { const ac = raw.ac; if (Array.isArray(ac) && ac.length === 2 && Number.isSafeInteger(ac[0]) && ac[0] >= 0 && ac[0] <= 8.64e15 && (ac[1] === 0 || ac[1] === 1)) out.ac = [ac[0], ac[1]]; }   // optional live ambient phase and canonical running state
  { const tz = int(raw.tz, -840, 840), sr = int(raw.sr, 0, 1439), ss = int(raw.ss, 0, 1439); if (tz !== null) { out.tz = tz; if (sr !== null && ss !== null) { out.sr = sr; out.ss = ss; } } }   // 2.28: their time zone, so a visit has their light
  if (Array.isArray(raw.areas)) for (const a of raw.areas.slice(0, 12)) if (_GD_AREA.has(a) && !out.areas.includes(a)) out.areas.push(a);
  if (raw.wd && typeof raw.wd === 'object') { const wd = {}; if (Array.isArray(raw.wd.sk)) wd.sk = raw.wd.sk.slice(0, 24).filter(x => typeof x === 'string' && /^[a-z0-9-]{1,32}$/.test(x)); if (Number.isInteger(raw.wd.st) && raw.wd.st > 0) wd.st = Math.min(999, raw.wd.st); if (raw.wd.w === 1) wd.w = 1; if (Number.isInteger(raw.wd.f) && raw.wd.f > 0) wd.f = Math.min(99, raw.wd.f); if (Number.isInteger(raw.wd.el) && raw.wd.el > 0 && raw.wd.el <= 15) wd.el = raw.wd.el; if (Array.isArray(raw.wd.sc) && raw.wd.sc.length === 9 && raw.wd.sc.every((n, i) => Number.isInteger(n) && n >= 0 && n <= [2, 2, 4, 7, 4, 7, 4, 7, 1][i])) wd.sc = raw.wd.sc.slice(); out.wd = wd; }   // docs/dev/HUNDRED_WORLD.md
  if (out.wd && Array.isArray(raw.wd.sa) && raw.wd.sa.length === 2 && raw.wd.sa.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i ? W.rows : W.cols) * 100)) out.wd.sa = raw.wd.sa.slice();   // the host courtyard's physical anchor
  if (out.wd && Number.isInteger(raw.wd.aw) && raw.wd.aw >= 0 && raw.wd.aw <= 6) out.wd.aw = raw.wd.aw;   // one owner-selected optional world activity; zero keeps the garden clear
  if (out.wd && Array.isArray(raw.wd.gb)) { const gb = raw.wd.gb.filter(r => Array.isArray(r) && r.length === 3 && typeof r[0] === 'string' && /^[a-z][a-z0-9-]{0,15}$/.test(r[0]) && Number.isInteger(r[1]) && r[1] >= 0 && r[1] <= 9999 && Number.isInteger(r[2]) && r[2] >= 0 && r[2] <= 999).slice(0, 6); if (gb.length) out.wd.gb = gb; }   // (folk3) games with the folk: [game, best, wins], for a friend's Games board

  if (out.wd && typeof gardenP3Clean === 'function') gardenP3Clean(raw.wd, out.wd);   // (p3folk) ft, fl, bd, rm, hr, ro: 94-garden-p3folk-3wire.js (the friends server loads it too)
  if (Array.isArray(raw.wk)) out.wk = raw.wk.slice(0, 13).filter(x => typeof x === 'string' && /^[a-z0-9-]{1,32}$/.test(x));   // 2.38: what they have built for the lake (ids; one this version does not know is ignored)
  if (Array.isArray(raw.bk)) { const bk = raw.bk.slice(0, 12).filter(r => Array.isArray(r) && r.length === 8 && typeof r[0] === 'string' && /^[a-z0-9-]{1,32}$/.test(r[0]) && r.slice(1).every(n => Number.isInteger(n) && n >= 0 && n <= 31)); if (bk.length) out.bk = bk; }   // how they have painted their buildings, by building id; a number this version does not know draws as built
  if (Array.isArray(raw.pf) && raw.pf.length === 2 && int(raw.pf[0], 0, 15) !== null && ['w', 'r', 'c'].includes(raw.pf[1])) out.pf = [raw.pf[0], raw.pf[1]];   // (move360) which way the gardener faces, in sixteenths, and how they last walked
  if (typeof gardenDepthClean === 'function') gardenDepthClean(raw, out);   // (the depth lane) pw: where the gardener is (a floor, beneath a bridge, a tunnel); dp: the tunnels' state (94-garden-zz-8depth-0rules.js)
  if (Array.isArray(raw.tk)) out.tk = raw.tk.slice(0, 24).filter(x => typeof x === 'string' && /^[a-z0-9-]{1,32}$/.test(x));   // 2.23: ids of tricks; the page ignores any it does not know
  if (Array.isArray(raw.dr)) {   // (build phase 1) where carried things were set down, one row per thing (94-garden-build-0rules.js gardenDropClean says the same)
    const seen = new Set(); out.dr = [];
    for (const r of raw.dr.slice(0, 40)) { if (!Array.isArray(r) || r.length !== 4 || typeof r[0] !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(r[0]) || seen.has(r[0]) || r[1] !== 'thing:' + r[0]) continue; const x = int(r[2], 0, W.cols * 10), y = int(r[3], 0, W.rows * 10); if (x === null || y === null) continue; seen.add(r[0]); out.dr.push([r[0], r[1], x, y]); }
  }
  if (Array.isArray(raw.plants)) for (const p of raw.plants.slice(0, GARDEN_SNAPSHOT_MAX.plants)) {
    if (!Array.isArray(p) || !_GD_PLANT.has(p[0])) continue;
    const x = int(p[1], 0, W.cols - 1), y = int(p[2], 0, W.rows - 1);
    if (x === null || y === null) continue;
    out.plants.push([p[0], x, y, int(p[3], 0, 4) || 0, int(p[4], 0, 7) || 0, int(p[5], 0, 15) || 0]);
  }
  if (Array.isArray(raw.decor)) for (const d of raw.decor.slice(0, GARDEN_SNAPSHOT_MAX.decor)) {
    if (!Array.isArray(d) || !_GD_DECOR.has(d[0])) continue;
    const x = int(d[1], 0, W.cols - 1), y = int(d[2], 0, W.rows - 1);
    if (x === null || y === null) continue;
    out.decor.push([d[0], x, y, int(d[3], 0, 3) || 0, int(d[4], 0, 7) || 0]);
  }
  // 2.22: the showcase (the tank and the bug case): ids from the fish and bug tables, sizes in bounds (94-garden-fish-0catalog.js)
  if (typeof gardenLandsClean === 'function') gardenLandsClean(raw, out);   // the sections and features they have (94-garden-lands-0table.js); an older app drops these
  if (Array.isArray(raw.fp) && typeof gardenLandFeature === 'function') {
    const seen = new Set(), fp = [];
    for (const row of raw.fp.slice(0, GARDEN_LAND_FEATURES.length)) {
      if (!Array.isArray(row) || row.length !== 3 || seen.has(row[0])) continue;
      const f = gardenLandFeature(row[0]), x = int(row[1], 0, W.cols - 1), y = int(row[2], 0, W.rows - 1);
      if (!f || !(out.lf || []).includes(f.id) || x === null || y === null || x + (f.w || 1) > W.cols || y + (f.h || 1) > W.rows) continue;
      seen.add(f.id); fp.push([f.id, x, y]);
    }
    if (fp.length) out.fp = fp;
  }
  if (out.wv >= 3 && typeof gardenSightPlacementsClean === 'function') { const rp = gardenSightPlacementsClean(raw.rp); if (rp.length) out.rp = rp; }
  if (raw.sh && typeof gardenShowClean === 'function') { const sh = gardenShowClean(raw.sh); if (sh) out.sh = sh; }
  if (raw.sp && typeof gardenSpecClean === 'function') { const sp = gardenSpecClean(raw.sp); if (sp) out.sp = sp; }   // their best specimens (94-garden-fish-0variants.js)
  if (raw.jn && typeof gardenJournalSnapClean === 'function') { const jn = gardenJournalSnapClean(raw.jn); if (jn) out.jn = jn; }   // what they have caught for the Field Journal: vale ids, best sizes (94-garden-fish-0catalog.js)
  if (raw.ca && typeof gardenCatchWireClean === 'function') { const ca = gardenCatchWireClean(raw.ca); if (ca) out.ca = ca; }   // the lake: what it shows to friends
  if (raw.mu && typeof gardenMuseumClean === 'function') { const mu = gardenMuseumClean(raw.mu); if (mu) out.mu = mu; }   // (build2) their museum: ids and sizes (94-garden-build2-0museum.js)
  if (raw.p1 && typeof gardenP1Clean === 'function') { const p1 = gardenP1Clean(raw.p1); if (p1) out.p1 = p1; }   // (p1pockets) the odd thing, their displays, tumblers, chimes, work beds, letters: numbers and ids (94-garden-p1pockets-0rules.js)
  { const tg = gardenTogetherClean(raw.tg); if (tg) out.tg = tg; }   // 94-garden-zz-*.js: ids and numbers only
  { const fa = gardenFairClean(raw.fa); if (fa) out.fa = fa; }   // (p7fair) the travelling fair: the host's plan, the last visit, this year's bests; ids and numbers
  { const ti = gardenTideSnapClean(raw.ti); if (ti) out.ti = ti; }   // the strand (94-garden-tide-0rules.js): numbers and ids only; an older app drops it
  { const wi = gardenWinterClean(raw.wi); if (wi) out.wi = wi; }   // the winter drop (94-garden-zz-8winter-*.js): blade lines on the ice, what was made in the snow; numbers and ids only, an older app drops it
  { const sea = gardenSeaSnapClean(raw.sea); if (sea) out.sea = sea; }   // (Phase 4) out on the water (94-garden-zz-9sea-0rules.js gardenSeaWire): the little boat, isles, the hide, the regatta, lambs, the Holm, the ship's crates; an older app drops it
  if (raw.rf && typeof raw.rf === 'object' && !Array.isArray(raw.rf)) {   // what they have put in their hidden rooms: {room: [[decor, x, y]]} (94-garden-world-4rooms2.js); an older app drops it
    const rf = {};
    for (const [k, l] of Object.entries(raw.rf).slice(0, 8)) { if (!/^[a-z0-9-]{1,24}$/.test(k) || !Array.isArray(l)) continue; const r = []; for (const d of l.slice(0, 12)) { if (!Array.isArray(d) || !_GD_DECOR.has(d[0])) continue; const x = int(d[1], 0, 960), y = int(d[2], 0, 600); if (x !== null && y !== null) r.push([d[0], x, y]); } if (r.length) rf[k] = r; }
    if (Object.keys(rf).length) out.rf = rf;
  }
  if (raw.hs && typeof raw.hs === 'object' && !Array.isArray(raw.hs) && typeof raw.hs.h === 'string' && /^[a-z][a-z0-9:,-]{0,40}$/.test(raw.hs.h)) {   // their own house (94-garden-house-0rules.js houseWire): the home's id, its rooms' finishes and the pieces in them; ids and numbers only. An older app drops it
    const H = raw.hs, hs = { h: H.h, k: typeof H.k === 'string' && /^[a-z]{1,16}$/.test(H.k) ? H.k : 'cottage', l: typeof H.l === 'string' && /^[a-z]{1,16}$/.test(H.l) ? H.l : 'thatch', r: [], f: [] };
    const fin = (v, k) => typeof v === 'string' && _GD_DECOR.has(v) && _GD_DECOR.get(v).finish === k ? v : '-', slots = new Set(), uids = new Set();
    if (Array.isArray(H.r)) for (const r of H.r.slice(0, 8)) { if (!Array.isArray(r)) continue; const s = int(r[0], 0, 7), st = int(r[1], 0, 3); if (s === null || st === null || slots.has(s)) continue; slots.add(s); hs.r.push([s, st, fin(r[2], 'wall'), fin(r[3], 'floor'), int(r[4], 0, 255) || 0]); }
    if (Array.isArray(H.f)) for (const f of H.f.slice(0, 72)) {
      if (!Array.isArray(f) || typeof f[0] !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(f[0]) || uids.has(f[0])) continue;
      const d = _GD_DECOR.get(f[1]), s = int(f[2], 0, 7), x = int(f[3], 0, 960), y = int(f[4], 0, 640), z = int(f[5], 0, 300);
      if (!d || !d.indoor || d.finish || s === null || x === null || y === null || z === null) continue;
      uids.add(f[0]); hs.f.push([f[0], f[1], s, x, y, z, int(f[6], 0, 3) || 0, int(f[7], 0, 7) || 0, int(f[8], 0, 3) || 0]);
    }
    // the builders' jar, the housewarming, the guest room's friend (only the name they show), their banner, cosy stars, helpers' handprints
    if (Array.isArray(H.j) && int(H.j[0], 1, 7) !== null) hs.j = [int(H.j[0], 1, 7), int(H.j[1], 0, 99999) || 0, int(H.j[2], 0, 999) || 0, int(H.j[3], 0, 999) || 0];
    if (Array.isArray(H.w) && int(H.w[0], 1, 7) !== null && int(H.w[1], 1, 99999) !== null) hs.w = [int(H.w[0], 1, 7), int(H.w[1], 1, 99999), int(H.w[2], 0, 9999) || 0];
    if (Array.isArray(H.g) && int(H.g[0], 1, 7) !== null && typeof H.g[1] === 'string') { const n = typeof gsocText === 'function' ? gsocText(H.g[1]) : ''; if (n) hs.g = [int(H.g[0], 1, 7), n.slice(0, 22)]; }
    if (typeof H.b === 'string' && /^[0-9ab]{48}$/.test(H.b)) hs.b = H.b;
    if (int(H.s, 1, 5) !== null) hs.s = int(H.s, 1, 5);
    if (Array.isArray(H.p)) { const p = []; for (const h of H.p.slice(0, 12)) if (Array.isArray(h) && typeof h[0] === 'string' && /^[A-Z?]$/.test(h[0]) && int(h[1], 0, 15) !== null && int(h[2], 0, 7) !== null) p.push([h[0], int(h[1], 0, 15), int(h[2], 0, 7)]); if (p.length) hs.p = p; }
    out.hs = hs;
  }
  if (raw.dz && typeof gardenDesignClean === 'function') { const dz = gardenDesignClean(raw.dz); if (dz) out.dz = dz; }   // their garden design (94-garden-design-0rules.js); an older app drops the field
  if (raw.nt && typeof raw.nt === 'object' && !Array.isArray(raw.nt)) {   // after dark (94-garden-zz-afterdark-1kit.js gardenNightWire, the same bounds): the last rain day, lanterns floated, stars named together, the weathervane's guess
    const nt = {}, n = raw.nt, iv = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    if (iv(n.w, 0, 99999)) nt.w = n.w;
    if (Array.isArray(n.l)) { const l = n.l.slice(0, 5).filter(r => Array.isArray(r) && iv(r[0], 0, 7) && iv(r[1], 0, 3) && iv(r[2], 0, 99999)).map(r => r.slice(0, 3)); if (l.length) nt.l = l; }
    if (Array.isArray(n.s)) { const s = n.s.slice(0, 12).filter(r => Array.isArray(r) && typeof r[0] === 'string' && /^[a-z0-9-]{1,32}$/.test(r[0]) && iv(r[1], 0, 15) && iv(r[2], 0, 63) && iv(r[3], 0, 63) && typeof r[4] === 'string' && /^[0-9a-z]{1,14}$/.test(r[4])).map(r => r.slice(0, 5)); if (s.length) nt.s = s; }
    if (Array.isArray(n.g) && iv(n.g[0], 0, 99999) && iv(n.g[1], 0, 3)) nt.g = [n.g[0], n.g[1]];
    if (Array.isArray(n.c)) { const c = n.c.slice(0, 12).filter(r => Array.isArray(r) && typeof r[0] === 'string' && /^[a-z0-9]{1,14}$/.test(r[0]) && typeof r[1] === 'string' && r[1] && Array.from(r[1]).length <= 22 && iv(r[2], 0, 7) && iv(r[3], 0, 99999) && typeof r[4] === 'string' && /^([0-9a-z]{4}){1,24}$/.test(r[4])).map(r => r.slice(0, 5)); if (c.length) nt.c = c; }   // constellations drawn by hand (94-garden-zz-sky-1core.js gardenSkyRow, which cleans the name again before it is shown)
    if (Object.keys(nt).length) out.nt = nt;
  }
  if (raw.gw && typeof gardenGrowClean === 'function') { const gw = gardenGrowClean(raw.gw); if (gw) out.gw = gw; }   // (Phase 5, grow something new: 94-garden-grow-0rules.js) bred colours, hives and their honey, and what later steps add; ids and numbers only, an older app drops it
  return out;
}
/** What a garden tells friends about its strand (94-garden-tide-0rules.js gardenTideWire): sd the strand's own number (the same glints on
 *  every screen), r how rich its next low water is, s the day (since 1970) of its last storm, c its sandcastles [uid, x tenths, y tenths,
 *  look, built minute]. Numbers and ids, each in bounds; anything else is dropped. Pure: the server evaluates this file. */
function gardenTideSnapClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null), out = {};
  const sd = int(raw.sd, 0, 9999); if (sd === null) return null; out.sd = sd;
  const r = int(raw.r, 0, 3); if (r) out.r = r;
  const s = int(raw.s, 0, 99999); if (s !== null) out.s = s;
  if (Array.isArray(raw.c)) { const c = raw.c.slice(0, 6).filter(q => Array.isArray(q) && q.length === 5 && typeof q[0] === 'string' && /^[a-z0-9-]{1,32}$/.test(q[0]) && int(q[1], 0, GARDEN_WORLD.cols * 10) !== null && int(q[2], 0, GARDEN_WORLD.rows * 10) !== null && int(q[3], 0, 1048575) !== null && int(q[4], 0, 99999999) !== null).map(q => q.slice(0, 5)); if (c.length) out.c = c; }
  // the shore's games (94-garden-tide-6castle.js to -d-spot.js): bottles thrown [pair mark, day, three lines of the book (99 none), a tucked find (99 none)],
  // this week's spotter stamps [week, ids], the month's best league throw [month, score], lost things given back in a friend's vale [pair mark, day]
  const mark = v => typeof v === 'string' && /^[a-z0-9]{1,24}$/.test(v);
  if (Array.isArray(raw.b)) { const b = raw.b.slice(0, 3).filter(q => Array.isArray(q) && q.length === 6 && mark(q[0]) && int(q[1], 0, 99999) !== null && [2, 3, 4, 5].every(i => int(q[i], 0, 99) !== null)).map(q => q.slice(0, 6)); if (b.length) out.b = b; }
  if (Array.isArray(raw.sp) && raw.sp.length === 2 && int(raw.sp[0], 0, 9999) !== null && Array.isArray(raw.sp[1])) { const ids = raw.sp[1].slice(0, 9).filter(v => typeof v === 'string' && /^[a-z0-9-]{1,24}$/.test(v)); out.sp = [raw.sp[0], ids]; }
  if (Array.isArray(raw.sk) && raw.sk.length === 2 && int(raw.sk[0], 0, 9999) !== null && int(raw.sk[1], 0, 999) !== null) out.sk = [raw.sk[0], raw.sk[1]];
  if (Array.isArray(raw.lf)) { const lf = raw.lf.slice(0, 3).filter(q => Array.isArray(q) && q.length === 2 && mark(q[0]) && int(q[1], 0, 99999) !== null).map(q => q.slice(0, 2)); if (lf.length) out.lf = lf; }
  return out;
}
/** (Phase 4) What a garden tells friends about its boats and the sea (94-garden-zz-9sea-0rules.js gardenSeaWire): b your little boat
 *  [stage 0-3, hull 0-15, sail 0-15, motif 0-7, flag 0-15], n the name you gave her (one capped line, drawn with textContent), m isles
 *  [[id, bits]] (1 seen, 2 landed, 4 mooring, 8 page full, 16 story done), h the bird hide open, r this week's best regatta run [week,
 *  tenths, 16 points in tenths of a cell], rb regatta ribbons, l lambs brought home, w Mist Holm log pages, sh the ship's crates on the
 *  quay. Never where a boat is, who is aboard or anything about a countdown. Pure: the server evaluates this file. */
function gardenSeaSnapClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null), sid = (v) => typeof v === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(v), o = {};
  if (Array.isArray(raw.b) && raw.b.length === 5 && raw.b.every(n => int(n, 0, 15) !== null) && raw.b[0] <= 3 && raw.b[3] <= 7) o.b = raw.b.slice();
  if (typeof raw.n === 'string') { const n = raw.n.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18); if (n) o.n = n; }
  if (Array.isArray(raw.m)) { const m = raw.m.filter(r => Array.isArray(r) && r.length === 2 && sid(r[0]) && int(r[1], 0, 255) !== null).slice(0, 8).map(r => [r[0], r[1]]); if (m.length) o.m = m; }
  if (raw.h === 1) o.h = 1;
  if (Array.isArray(raw.r) && raw.r.length === 3 && int(raw.r[0], 0, 99999) !== null && int(raw.r[1], 0, 36000) !== null && Array.isArray(raw.r[2]) && raw.r[2].length <= 32 && raw.r[2].every(n => int(n, 0, 960) !== null)) o.r = [raw.r[0], raw.r[1], raw.r[2].slice()];
  for (const [k, hi] of [['rb', 99], ['l', 999], ['w', 7], ['sh', 1]]) { const v = int(raw[k], 0, hi); if (v) o[k] = v; }
  return Object.keys(o).length ? o : null;
}
/** (p7fair) What a garden tells friends about the travelling fair (94-garden-zz-8fair-1core.js gardenFairWire; GARDEN_SCHEMA's `fa`): s the
 *  host's hemisphere, p the plan [[piece, x tenths, y tenths]], v the last visit, r this year's bests [bell, coconuts, ducks, rings]; and
 *  step 2's and 3's fields (sh, yw, dy, fi, ig, cn). Ids and numbers, each in bounds; null when empty. Pure: the server evaluates this file. */
function gardenFairClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const W = GARDEN_WORLD, int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null), id = (v) => typeof v === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(v), out = {};
  if (raw.s === 1) out.s = 1; else if (raw.s === 0) out.s = 0;
  if (Array.isArray(raw.p)) { const p = raw.p.slice(0, 16).filter(r => Array.isArray(r) && int(r[0], 0, 31) !== null && int(r[1], 0, W.cols * 10) !== null && int(r[2], 0, W.rows * 10) !== null).map(r => r.slice(0, 3)); if (p.length) out.p = p; }
  if (int(raw.v, 0, 9999) !== null) out.v = raw.v;
  if (Array.isArray(raw.r) && raw.r.length <= 4 && raw.r.every(n => int(n, 0, 999) !== null)) out.r = raw.r.slice(0, 4);
  if (Array.isArray(raw.sh)) { const sh = raw.sh.slice(0, 8).filter(r => Array.isArray(r) && id(r[0]) && typeof r[1] === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(r[1]) && int(r[2], 0, 99999) !== null).map(r => r.slice(0, 3)); if (sh.length) out.sh = sh; }   // (the server's own id rule: a colon refuses a whole snapshot)
  if (int(raw.yw, 0, 16777215) !== null) out.yw = raw.yw;
  if (Array.isArray(raw.dy) && int(raw.dy[0], 0, 99999) !== null && int(raw.dy[1], 0, 999) !== null && int(raw.dy[2], 0, 999) !== null && int(raw.dy[3], 0, 99) !== null && typeof raw.dy[4] === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw.dy[4])) out.dy = raw.dy.slice(0, 5);
  if (Array.isArray(raw.fi)) { const fi = raw.fi.slice(0, 12).filter(r => Array.isArray(r) && id(r[0]) && int(r[1], 0, 99999) !== null).map(r => r.slice(0, 2)); if (fi.length) out.fi = fi; }
  if (int(raw.ig, 0, 99999) !== null) out.ig = raw.ig;
  if (Array.isArray(raw.cn) && int(raw.cn[0], 0, 999) !== null && int(raw.cn[1], 0, 99) !== null) out.cn = raw.cn.slice(0, 2);
  return Object.keys(out).length ? out : null;
}
/** What a garden tells friends about what you share (docs/dev/GARDEN_TOGETHER.md section 24). Ids and numbers, every one in bounds; anything else is dropped. */
function gardenTogetherClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = (v) => typeof v === 'string' && /^[a-z0-9-]{1,32}$/.test(v), int = (v, hi) => (Number.isInteger(v) && v >= 0 && v <= hi ? v : null), out = {};
  if (id(raw.k)) out.k = raw.k;
  if (Array.isArray(raw.pj)) { const pj = raw.pj.slice(0, 3).filter(r => Array.isArray(r) && id(r[0]) && id(r[1]) && [2, 3, 4].every(i => int(r[i], 9999) !== null) && int(r[5], 1000) !== null).map(r => r.slice(0, 6)); if (pj.length) out.pj = pj; }
  if (id(raw.gn)) out.gn = raw.gn;
  if (Array.isArray(raw.gs)) { const gs = raw.gs.slice(0, 4).filter(v => int(v, 9999) !== null); if (gs.length) out.gs = gs; }
  if (int(raw.gb, 99)) out.gb = raw.gb;
  if (Array.isArray(raw.pv) && [[0, 2], [1, 99999], [2, 99999]].every(([i, hi]) => int(raw.pv[i], hi) !== null)) out.pv = raw.pv.slice(0, 3);
  if (Array.isArray(raw.bt)) { const bt = raw.bt.slice(0, 3).filter(r => Array.isArray(r) && id(r[0]) && int(r[1], 99) !== null && int(r[2], 99999) !== null).map(r => r.slice(0, 3)); if (bt.length) out.bt = bt; }
  if (int(raw.bw, 9)) out.bw = raw.bw;
  if (raw.ev === 1) out.ev = 1;
  return Object.keys(out).length ? out : null;
}
/** What a garden tells friends about its winter (94-garden-zz-8winter-6wire.js gardenWinterWire): sn a real snow spell [from day, to day, 1];
 *  k the gardener has skates; sk blade lines on the ice [[body, x0, y0, dx, dy, ...]] in tenths of a cell (at most 12 lines, 300 points);
 *  sf snow-folk, fw snow-wall cells, sj jumps, sl the gardener's sledge, sb best sledge times, bf this week's fire, ff first-footed this year.
 *  Numbers and table ids, each in bounds; anything else is dropped. Pure: the server evaluates this file. */
const GARDEN_WINTER_SNAP = _gdF({ strokes: 12, points: 300, perStroke: 160, folk: 8, walls: 48, jumps: 4, best: 6 });
function gardenWinterClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const W = GARDEN_WORLD, L = GARDEN_WINTER_SNAP, int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null), out = {};
  const tup = (a, R) => Array.isArray(a) && a.length === R.length && R.every(([lo, hi], i) => int(a[i], lo, hi) !== null);
  if (tup(raw.sn, [[0, 99999], [0, 99999], [1, 1]]) && raw.sn[1] >= raw.sn[0]) out.sn = raw.sn.slice(0, 3);
  if (raw.k === 1) out.k = 1;
  if (Array.isArray(raw.sk)) {
    let pts = 0; const sk = [];
    for (const s of raw.sk.slice(0, L.strokes)) {
      if (!Array.isArray(s) || s.length < 5 || s.length > L.perStroke || s.length % 2 !== 1 || int(s[0], 0, 15) === null || int(s[1], 0, W.cols * 10) === null || int(s[2], 0, W.rows * 10) === null || !s.every(v => int(v, -9999, 9999) !== null)) continue;
      const n = (s.length - 1) / 2; if (pts + n > L.points) break; pts += n; sk.push(s.slice());
    }
    if (sk.length) out.sk = sk;
  }
  if (Array.isArray(raw.sf)) { const R = [[0, W.cols * 10], [0, W.rows * 10], [0, 3], [2, 3], [0, 4], [0, 99], [0, 99], [0, 99], [0, 4], [0, 1]], sf = raw.sf.slice(0, L.folk).filter(r => tup(r, R)).map(r => r.slice()); if (sf.length) out.sf = sf; }
  if (Array.isArray(raw.fw)) { const fw = [...new Set(raw.fw.slice(0, L.walls).filter(v => int(v, 0, W.cols * W.rows - 1) !== null))]; if (fw.length) out.fw = fw; }
  if (Array.isArray(raw.sj)) { const sj = raw.sj.slice(0, L.jumps).filter(r => tup(r, [[0, W.cols * 10], [0, W.rows * 10], [0, 7]])).map(r => r.slice()); if (sj.length) out.sj = sj; }
  if (tup(raw.sl, [[0, 7], [0, 1]])) out.sl = raw.sl.slice();
  if (Array.isArray(raw.sb)) { const sb = raw.sb.slice(0, L.best).filter(r => Array.isArray(r) && r.length === 2 && typeof r[0] === 'string' && /^[a-z0-9-]{1,32}$/.test(r[0]) && int(r[1], 0, 9999) !== null).map(r => r.slice()); if (sb.length) out.sb = sb; }
  if (tup(raw.bf, [[0, 99999], [0, 12]])) out.bf = raw.bf.slice();
  if (tup(raw.ff, [[2026, 2100], [1, 1]])) out.ff = raw.ff.slice();
  return Object.keys(out).length ? out : null;
}
