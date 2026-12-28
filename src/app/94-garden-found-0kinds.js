/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 0: WHAT THERE IS. Tables only: lines, areas, brushes, houses' looks, and what stands in the catalogue. A new kind is one row.
   Prices are the full ones (foCost makes them small while everything is open from the start: ALPHA_ALL).
   ============================================================ */
/** Drawn along a line. as: 'piece' (lengths of a model, 57f-found-2rows.js), 'plant' (V.plantLine), 'way' (laid ground), 'run' (a stream), 'span' (hung from end to end). w: [usual, least, most] in units. price: for each unit of length. solid: half thickness that stops feet (0: step over). */
const FO_LINES = Object.freeze([
  { id: 'picket', name: 'Picket fence', cat: 'fence', as: 'piece', price: 4, h: .72, solid: .07 },
  { id: 'rail', name: 'Post and rail', cat: 'fence', as: 'piece', price: 3, h: .82, solid: .07 },
  { id: 'wattle', name: 'Wattle hurdles', cat: 'fence', as: 'piece', price: 4, h: .8, solid: .07 },
  { id: 'iron', name: 'Iron railings', cat: 'fence', as: 'piece', price: 9, h: .95, solid: .06 },
  { id: 'trellis', name: 'Trellis with roses', cat: 'fence', as: 'piece', price: 7, h: 1.35, solid: .07 },
  { id: 'rope', name: 'Posts and rope', cat: 'fence', as: 'piece', price: 2, h: .55, solid: 0 },
  { id: 'dry-wall', name: 'Dry stone wall', cat: 'fence', as: 'piece', price: 8, h: .78, solid: .2 },
  { id: 'brick-wall', name: 'Brick garden wall', cat: 'fence', as: 'piece', price: 11, h: 1.25, solid: .14 },
  { id: 'white-wall', name: 'White wall, tiled top', cat: 'fence', as: 'piece', price: 10, h: 1.15, solid: .14 },
  { id: 'hedge', name: 'Country hedge', cat: 'hedge', as: 'plant', price: 5, h: 1.1, solid: .28 },
  { id: 'box-hedge', name: 'Clipped box', cat: 'hedge', as: 'plant', price: 4, h: .45, solid: 0 },
  { id: 'yew-hedge', name: 'Tall yew hedge', cat: 'hedge', as: 'plant', price: 8, h: 1.8, solid: .33 },
  { id: 'lavender-row', name: 'Lavender', cat: 'hedge', as: 'plant', price: 3, h: .5, solid: 0 },
  { id: 'espalier', name: 'Trained pears', cat: 'hedge', as: 'plant', price: 7, h: 1.6, solid: .12 },
  { id: 'path-gravel', name: 'Gravel path', cat: 'path', as: 'way', price: 2, w: [1, .5, 2.4], way: { surface: 'gravel', tread: .55 } },
  { id: 'path-earth', name: 'Trodden path', cat: 'path', as: 'way', price: 1, w: [.8, .5, 2], way: { surface: 'earth', tread: .9 } },
  { id: 'path-flags', name: 'Flagstone path', cat: 'path', as: 'way', price: 5, w: [1, .5, 2.4], way: { surface: 'flags', tread: .4, foot: 1 } },
  { id: 'path-brick', name: 'Brick path', cat: 'path', as: 'way', price: 5, w: [.9, .5, 2.4], way: { surface: 'brick', tread: .4, foot: 1 } },
  { id: 'path-cobble', name: 'Cobbled path', cat: 'path', as: 'way', price: 4, w: [1, .5, 2.4], way: { surface: 'cobble', tread: .5, foot: 1 } },
  { id: 'path-boards', name: 'Boardwalk', cat: 'path', as: 'way', price: 4, w: [1.1, .6, 2], way: { surface: 'boards', tread: .3, foot: 1 } },
  { id: 'path-sand', name: 'Sandy path', cat: 'path', as: 'way', price: 1, w: [.9, .5, 2.4], way: { surface: 'sand', tread: .5 } },
  { id: 'street', name: 'Street', cat: 'street', as: 'way', price: 14, w: [4.4, 3.6, 6], way: { surface: 'setts', pave: .95, kerb: 'raised', rank: 2, tread: .5 }, lamp: 'gas-lamp', gap: 10.5, tree: '' },
  { id: 'avenue', name: 'Avenue with trees', cat: 'street', as: 'way', price: 20, w: [6.4, 5.4, 8], way: { surface: 'setts', pave: 1.5, kerb: 'raised', rank: 3, tread: .5 }, lamp: 'gas-lamp', gap: 12, tree: 'tree-lime' },
  { id: 'lane', name: 'Lane', cat: 'street', as: 'way', price: 9, w: [2.6, 2, 3.6], way: { surface: 'cobble', kerb: 'flat', rank: 1, tread: .55 }, lamp: 'street-lamp', gap: 11, tree: '' },
  { id: 'track', name: 'Country track', cat: 'street', as: 'way', price: 4, w: [2.2, 1.6, 3.4], way: { surface: 'earth', tread: .95 }, lamp: '', gap: 0, tree: '' },
  { id: 'stream', name: 'Stream', cat: 'water', as: 'run', price: 10, w: [1.5, .9, 3], depth: .42 },
  { id: 'fairy-lights', name: 'Fairy lights', cat: 'hang', as: 'span', price: 4, h: 2.4 },
  { id: 'bunting', name: 'Bunting', cat: 'hang', as: 'span', price: 3, h: 2.4 },
  { id: 'laundry-line', name: 'Washing line', cat: 'hang', as: 'span', price: 3, h: 2.4 },
]);
const FO_LINE = Object.freeze(Object.fromEntries(FO_LINES.map(q => [q.id, q])));
/** Drawn round. as: 'dig' (a pond), 'lay' (paving), 'grow' (V.planting), 'soil'. price: for each square unit. */
const FO_AREAS = Object.freeze([
  { id: 'pond', name: 'Pond', cat: 'water', as: 'dig', price: 2, depth: [.75, .3, 1.4] },
  { id: 'terrace', name: 'Stone terrace', cat: 'path', as: 'lay', price: 2, area: { surface: 'flags', border: .3, kerb: 'flat', rank: 2, tread: .3, foot: 1 } },
  { id: 'terrace-brick', name: 'Brick terrace', cat: 'path', as: 'lay', price: 2, area: { surface: 'brick', border: .25, kerb: 'flat', rank: 2, tread: .3, foot: 1 } },
  { id: 'yard', name: 'Gravel yard', cat: 'path', as: 'lay', price: 1, area: { surface: 'gravel', tread: .5 } },
  { id: 'square', name: 'Town square', cat: 'street', as: 'lay', price: 3, area: { surface: 'setts', border: 1, kerb: 'raised', rank: 4, tread: .45 } },
  { id: 'bed', name: 'Flower border', cat: 'grow', as: 'grow', price: 1 }, { id: 'meadow', name: 'Wild flower meadow', cat: 'grow', as: 'grow', price: 1 },
  { id: 'tulips', name: 'Tulips', cat: 'grow', as: 'grow', price: 1 }, { id: 'lavender', name: 'Lavender field', cat: 'grow', as: 'grow', price: 1 }, { id: 'sunflowers', name: 'Sunflowers', cat: 'grow', as: 'grow', price: 1 },
  { id: 'wheat', name: 'Wheat', cat: 'grow', as: 'grow', price: 1 }, { id: 'cabbages', name: 'Cabbages', cat: 'grow', as: 'grow', price: 1 }, { id: 'vines', name: 'Vineyard', cat: 'grow', as: 'grow', price: 2 }, { id: 'parterre', name: 'Box parterre', cat: 'grow', as: 'grow', price: 2 },
]);
const FO_AREA = Object.freeze(Object.fromEntries(FO_AREAS.map(q => [q.id, q])));
/** Brushes on the ground: a letter of a g row's p. */
const FO_PAINTS = Object.freeze([{ id: 'soil', c: 's', name: 'Dug soil' }, { id: 'gravel', c: 'g', name: 'Gravel' }, { id: 'sand', c: 'd', name: 'Sand' }, { id: 'earth', c: 'e', name: 'Bare earth' }, { id: 'shingle', c: 'k', name: 'Shingle' }, { id: 'grass', c: 'c', name: 'Grass over it' }]);
/** Landmarks (the makers' own kinds, 53-mark-*.js): w wide, d deep, on level ground of your own. pub: small enough for anybody's square. */
const FO_MARKS = Object.freeze([['mark-chapel-small', 'Wayside chapel', 3.3, 4.6, 700], ['mark-chapel', 'Chapel', 4.4, 6.2, 1100], ['mark-chapel-alpine', 'Mountain chapel', 3.2, 4.6, 900], ['mark-church-brick', 'Brick church', 8.6, 13.4, 4200], ['mark-windmill', 'Windmill', 5, 5, 1500], ['mark-windmill-lime', 'Limewashed mill', 5, 5, 1500], ['mark-windmill-tar', 'Tarred mill', 5, 5, 1500], ['mark-windmill-green', 'Green mill', 5, 5, 1500], ['mark-bandstand', 'Bandstand', 3.6, 3.6, 800, 1], ['mark-bandstand-small', 'Small bandstand', 2.6, 2.6, 550, 1], ['mark-market-hall', 'Market hall', 12, 8, 2600], ['mark-cloth-hall', 'Cloth hall', 10.8, 5.2, 3000], ['mark-school', 'School', 10, 7, 2200], ['mark-clock-tower', 'Clock tower', 4.5, 4.5, 2400], ['mark-fountain', 'Great fountain', 5, 5, 1200, 1], ['mark-well', 'Old well', 1.6, 1.6, 220, 1], ['mark-koi-basin', 'Water basin', 3.6, 2.2, 260, 1], ['mark-founder', 'Founder’s statue', 1.9, 1.9, 600, 1], ['mark-observatory', 'Observatory', 6.8, 6.8, 2400], ['mark-palm-house', 'Palm house', 14.2, 7.8, 3400], ['mark-carousel', 'Carousel', 5.4, 5.4, 1800], ['mark-helter-skelter', 'Helter-skelter', 4.4, 4.4, 1300], ['mark-lighthouse', 'Lighthouse', 3.8, 3.8, 2000], ['mark-castle-ruin', 'Castle ruin', 14, 9.8, 2800], ['mark-mountain-hut', 'Mountain hut', 5.6, 4.8, 900]].map(q => ({ id: q[0], name: q[1], w: q[2], d: q[3], price: q[4], pub: !!q[5] })));
const FO_MARK = Object.freeze(Object.fromEntries(FO_MARKS.map(q => [q.id, q])));
/** The chapters of the catalogue. Things sort themselves by their id (first match wins); what fits nowhere is 'More'. */
const FO_CHAPTERS = Object.freeze([
  { id: 'fav', name: 'Favourites', icon: 'star' }, { id: 'land', name: 'Land', icon: 'map' }, { id: 'house', name: 'Houses', icon: 'house' }, { id: 'mark', name: 'Landmarks', icon: 'landmark' }, { id: 'street', name: 'Streets', icon: 'route' }, { id: 'fence', name: 'Fences and hedges', icon: 'fence' }, { id: 'path', name: 'Paths and paving', icon: 'footprints' },
  { id: 'grow', name: 'Flowers and fields', icon: 'flower-2' }, { id: 'tree', name: 'Trees and shrubs', icon: 'tree-pine' }, { id: 'water', name: 'Water', icon: 'waves' }, { id: 'ground', name: 'Ground', icon: 'mountain' },
  { id: 'seat', name: 'Seats and tables', icon: 'armchair', re: /bench|chair|seat|table|sofa|hammock|swing|stool|cafe-|picnic|deckchair|tavern-|parasol/ }, { id: 'light', name: 'Lamps and lights', icon: 'lamp', re: /lamp|lantern|light|brazier|candle|campfire|fire-|torch|beacon/ },
  { id: 'market', name: 'Market and shops', icon: 'store', re: /^stall|market|crates|kiosk|^sign-|^display-|awning|menu|basket|barrel|sack|cart|wagon|crate|parcel|ice-cream|fish-/ }, { id: 'work', name: 'Yard and work', icon: 'hammer', re: /trough|pump|well|log|wheelbarrow|scaffold|ladder|hurdle|beehive|coop|kennel|shed|greenhouse|compost|butt|crane|bollard|rope|net-|lobster|anchor|capstan|tool|hay|scarecrow|mill/ },
  { id: 'hang', name: 'Hung up', icon: 'party-popper' }, { id: 'garden', name: 'Garden pieces', icon: 'flower', re: /planter|pot|urn|statue|sundial|fountain|bird|arch|pergola|gazebo|topiary|gnome|trellis|window-box|obelisk|bath|house|table|stone|sculpture|rose|bower|tub/ }, { id: 'town', name: 'Town pieces', icon: 'landmark', re: /post|clock|column|notice|street|tram|cab|statue|bin|name|finger|gate|flag|bridge|stage|bandstand|chess|busker|puppet|play|milestone|door-set|shutters|balcony|weathervane|chimney|drain|cellar/ }, { id: 'more', name: 'More', icon: 'sparkles' },
]);
const FO_TREES = Object.freeze([['tree-oak', 'Oak'], ['tree-beech', 'Beech'], ['tree-lime', 'Lime'], ['tree-birch', 'Birch'], ['tree-willow', 'Willow'], ['tree-alder', 'Alder'], ['tree-plane', 'Plane'], ['tree-maple', 'Maple'], ['tree-poplar', 'Poplar'], ['tree-cypress', 'Cypress'], ['tree-pine', 'Pine'], ['tree-larch', 'Larch'], ['tree-spruce', 'Spruce'], ['tree-cedar', 'Cedar'], ['tree-yew', 'Yew'], ['tree-holly', 'Holly'], ['tree-apple', 'Apple'], ['tree-pear', 'Pear'], ['tree-cherry', 'Cherry'], ['tree-magnolia', 'Magnolia'], ['tree-acer', 'Red maple'], ['tree-rowan', 'Rowan'], ['tree-thorn', 'Hawthorn'], ['tree-hazel', 'Hazel'], ['tree-palm', 'Palm'],
  ['shrub', 'Shrub'], ['box-ball', 'Box ball'], ['box-cone', 'Box cone'], ['elder-bush', 'Elder'], ['gorse', 'Gorse'], ['bramble', 'Bramble'], ['heather', 'Heather'], ['rose-bush', 'Rose bush'], ['rhododendron', 'Rhododendron'], ['hydrangea', 'Hydrangea'], ['lilac', 'Lilac'], ['juniper-bush', 'Juniper'], ['topiary-ball', 'Topiary ball']]);
const FO_TREE = Object.freeze(Object.fromEntries(FO_TREES));
/** Houses: what the kit can do. key: the word of a LOT; the names are for people. */
const FO_LOOKS = Object.freeze({
  st: [['timber', 'Timber frame'], ['step-gable', 'Stepped gable'], ['bell-gable', 'Bell gable'], ['narrow', 'Narrow, big windows'], ['plaster-arcade', 'Painted plaster'], ['stone-grand', 'Cut stone'], ['brick-tall', 'Brick, tall windows'], ['shop-row', 'Shop front'], ['corner-turret', 'Corner turret'], ['warehouse', 'Warehouse']],
  ro: [['along', 'Eaves to the front'], ['gable-front', 'Gable to the front']],
  look: [['', 'Fleetwater'], ['orchard', 'Orchard country'], ['seaside', 'Seaside pastel'], ['island', 'White island'], ['alpine', 'Mountain wood'], ['mill', 'Thatch and brick'], ['abbey', 'Old abbey stone'], ['forest', 'Forest logs'], ['brickgothic', 'Dark brick gothic']],
  us: [['home', 'A home'], ['bakery', 'Bakery'], ['cafe', 'Café'], ['tavern', 'Tavern'], ['florist', 'Flower shop'], ['bookshop', 'Bookshop'], ['grocer', 'Grocer'], ['tailor', 'Tailor'], ['toyshop', 'Toyshop'], ['pottery', 'Pottery'], ['smithy', 'Smithy'], ['cooper', 'Cooper'], ['carpenter', 'Carpenter'], ['apothecary', 'Apothecary'], ['wine', 'Wine shop'], ['cheesemonger', 'Cheesemonger'], ['fishmonger', 'Fishmonger'], ['butcher', 'Butcher'], ['clockmaker', 'Clockmaker'], ['inn', 'Inn'], ['tearoom', 'Tea room'], ['brewery', 'Brewery'], ['school', 'School'], ['post', 'Post office'], ['library', 'Library'], ['clinic', 'Clinic']],
  /* some are the kit's own words (opts), the others change the style (own) */
  op: [['garden', 'Climbing plants'], ['boxes', 'Window boxes'], ['shutters', 'Shutters'], ['balcony', 'Balcony'], ['bay', 'Bay windows'], ['arcade', 'Arcade'], ['passage', 'Way through'], ['quoins', 'Stone corners'], ['hoist', 'Hoist beam'], ['stilts', 'On stilts']],
});
/** Colours of one's own, each behind an 'x' in a house's op ('cw=xa85c44'). i: its place in a tone row of the kit; roof: the roof. */
const FO_WEAR = Object.freeze([
  { id: 'cw', name: 'Walls', i: 0, c: ['cfc6b2', 'c9b48a', 'b98a5a', 'a0523f', '8f4a3c', '9db4ae', '8fa07c', '7f94a8', 'c2a598', 'b9b0a0', '5f6a66', '4e4a4c'] },
  { id: 'cd', name: 'Door', i: 5, c: ['2f5a66', '8a3a30', '2f5a4a', 'a8772e', '3a4a6a', '6a3a4a', '4a3426', 'c0b69c', '1f2426'] },
  { id: 'cs', name: 'Shutters', i: 4, c: ['4f6a4a', '8a3a30', '3a6480', '7a5a2e', '5f7f88', 'c4beae', '6a3a5a', '33383a'] },
  { id: 'cf', name: 'Window frames', i: 3, c: ['cfcbbf', 'b9b2a0', '4a5a50', '56302a', '3f5a6a', '2b2d2e'] },
  { id: 'cr', name: 'Roof', roof: 1, c: ['955238', '7b4030', '5c6470', '4e4a4c', '6e665a', '8c7d5e', '5f5c4a', '3f5a52'] },
]);
const FO_OWN = Object.freeze({ boxes: { flow: 1 }, shutters: { shut: 1 }, balcony: { balc: 1, iron: 1 }, bay: { bay: 1 }, quoins: { quoin: 1 }, hoist: { hoist: 1 } });
/** Ready-made houses to begin from: size in units, floors, look. */
const FO_PLANS = Object.freeze([
  { id: 'cottage', name: 'Cottage', w: 5.6, d: 4.4, f: 1, st: 'plaster-arcade', lo: 'mill', ro: 'along', tn: 2, op: 'garden', price: 320 },
  { id: 'timber', name: 'Timber house', w: 5.4, d: 5.4, f: 2, st: 'timber', ro: 'gable-front', tn: 4, op: 'boxes', price: 520 },
  { id: 'town', name: 'Town house', w: 4.8, d: 6, f: 3, st: 'step-gable', ro: 'gable-front', tn: 1, op: 'boxes,shutters', price: 760 },
  { id: 'villa', name: 'Villa', w: 8, d: 6.4, f: 2, st: 'stone-grand', ro: 'along', tn: 7, op: 'balcony,bay', price: 980 },
  { id: 'shop', name: 'Corner shop', w: 5.6, d: 5.6, f: 2, st: 'shop-row', ro: 'along', tn: 3, us: 'grocer', op: 'boxes', price: 690 },
  { id: 'workshop', name: 'Workshop', w: 6.4, d: 5.2, f: 1, st: 'timber', lo: 'orchard', ro: 'along', tn: 5, us: 'smithy', op: '', price: 460 },
  { id: 'farm', name: 'Farmhouse', w: 7.6, d: 5.2, f: 2, st: 'plaster-arcade', lo: 'abbey', ro: 'along', tn: 6, op: 'garden', price: 820 },
  { id: 'warehouse', name: 'Warehouse', w: 7, d: 8, f: 4, st: 'warehouse', ro: 'gable-front', tn: 0, op: 'hoist', price: 1200 },
]);
