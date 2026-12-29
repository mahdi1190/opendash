/* ============================================================
   HOW BIG A THING LOOKS, in steps of a 48th of a cell: how far left, up, right and in front of the middle of its foot it reaches. For
   asking what would stand in front of what (setting out a sight, a mushroom behind a barn) and where on a thing its parts hang.
   ============================================================ */
const GARDEN_LOOK_BOX = Object.freeze({
  'old-angler': [-1,-1,1,1], 'lf-chest': [-20,-26,20,6],
  'ld-cairn': [-42,-96,46,12], 'ld-beacon': [-34,-134,36,10], 'ld-stones': [-112,-104,118,12], 'ld-grotto': [-82,-128,84,14], 'ld-ring': [-46,-70,48,6],
  'ld-warren': [-80,-46,82,4], 'ld-hut': [-86,-138,72,6], 'ld-orchard-wall': [-64,-72,66,6], 'ld-folly': [-52,-272,54,12], 'ld-treehouse': [-130,-262,126,14],
  'ld-clamp': [-52,-44,66,8], 'ld-barrels': [-42,-84,56,8], 'ld-bee-boles': [-100,-64,100,10], 'ld-press': [-26,-104,50,8], 'ld-bell': [-26,-92,26,8],
  'ld-cider-board': [-28,-66,28,8], 'ld-pippin': [-70,-116,76,12], 'ld-wish': [-36,-96,36,6], 'ld-sunk': [-56,-42,56,10], 'ld-cross': [-34,-120,36,6],
  'ld-sign-c': [-50,-100,50,6], 'ld-hull': [-60,-58,62,8], 'ld-mile': [-24,-56,66,8], 'ld-stump': [-84,-92,74,10], 'ld-hollow': [-104,-246,106,10],
  'ld-pump': [-66,-94,68,8], 'ld-statue': [-32,-118,58,6], 'ld-house': [-62,-140,64,8], 'ld-oldhouse': [-64,-146,64,8], 'ld-icehouse': [-96,-96,100,16],
  'ld-boles': [-70,-60,72,6], 'ld-driftwood': [-62,-108,62,8], 'ld-tower': [-92,-312,96,16], 'ld-labyrinth': [-74,-66,76,10], 'ld-barn': [-152,-176,152,10],
  'work:fish-feeder': [-26,-66,26,8], 'work:reed-beds': [-30,-40,30,8], 'work:fishing-station': [-26,-40,28,6], 'work:night-lantern': [-18,-96,18,6],
  'work:pier-2': [-10,-32,10,4], 'work:pier-3': [-6,-66,26,4], 'work:pool-stock': [-16,-24,16,4], 'plot:water': [-24,-50,26,8], 'plot:deck': [-30,-26,30,8],
  'plot:land': [-34,-30,36,10], 'plot:pier': [-76,-150,76,10], 'lf-well': [-36,-96,36,6], 'lf-rg-garden': [-20,-118,40,6], 'lf-rg-hill': [-20,-118,40,6],
  'lf-rg-lake': [-34,-92,34,6], 'lf-help': [-34,-92,34,6], 'lf-stars': [-34,-92,34,6], 'lf-rg-fields': [-30,-76,30,6], 'lf-rg-marsh': [-30,-100,30,6],
  'lf-rg-orchards': [-34,-76,36,6], 'lf-barrel': [-34,-90,30,6], 'lf-stone': [-26,-40,26,6], 'lf-dew': [-26,-36,26,6], 'lf-moon': [-26,-36,26,6],
  'lf-worms': [-46,-50,48,6], 'lf-scarecrow': [-46,-96,48,6], 'lf-arch': [-60,-104,60,8], 'lf-skeps': [-40,-62,42,6], 'lf-boots': [-40,-40,42,6],
  'lf-bandstand': [-62,-156,64,8], 'lf-kettle': [-46,-56,50,6], 'lf-rack': [-30,-74,30,6], 'lf-swap': [-40,-90,42,6], 'lf-rill': [-34,-26,34,12],
  'lf-museum': [-62,-150,64,8], 'lf-lookout': [-50,-236,52,8], 'lf-oak': [-74,-184,76,8], 'lf-observatory': [-60,-164,62,8], 'lf-circle': [-92,-112,94,16],
  'ld-lighthouse': [-46,-274,48,10], 'ld-chapel': [-112,-200,120,16], 'lf-windmill': [-56,-250,58,10], 'ld-mill': [-134,-224,92,18], 'ld-woodhut': [-70,-150,74,14],
  'ld-bothy': [-84,-186,84,16], 'ld-toposcope': [-24,-50,26,10], 'ld-moor-gate': [-24,-122,76,12], 'ld-boathouse': [-84,-190,86,12], 'ld-smoke': [-80,-156,82,6],
  'ld-hide': [-76,-100,80,6], 'post-box': [-18,-56,24,6], 'notice-board': [-56,-116,56,8], 'field-journal': [-26,-78,30,6], 'craft-bench': [-62,-120,62,10],
  sundial: [-24,-40,24,6], 'lake-board': [-26,-64,26,6], 'camera-tripod': [-22,-52,24,6], 'jetty-post': [-14,-36,16,6], smoker: [-30,-94,32,8], 'ld-churn': [-34,-56,34,6],
  'ld-frog': [-44,-54,46,10], 'ld-lamp-a': [-16,-92,18,6], 'ld-lamp-b': [-16,-92,18,6], 'lf-lamps': [-16,-92,18,6], 'ld-bench-a': [-44,-40,44,6],
  'ld-bench-b': [-44,-40,44,6], 'lf-post-lane': [-36,-88,38,6], 'lf-post-field': [-36,-88,38,6], 'lf-post-hill': [-36,-88,38,6], 'lf-post-marsh': [-36,-88,38,6],
  'lf-post-grove': [-36,-88,38,6], 'lf-fountain': [-54,-100,54,12], boat: [-42,-64,44,12], 'market-stall': [-62,-128,64,8], 'old-angler': [-34,-46,30,6],
});
/** The same, only how wide, by a thing's drawing (its art word) or its id. */
const GARDEN_LOOK_WIDE = Object.freeze({
  postbox: 25, lectern: 52, sundial: 48, tripod: 44, bench: 116, board: 112, lakeboard: 56, smoker: 60, post: 26, well: 80, sign: 72, fountain: 100, stonebench: 100,
  crooklamp: 60, solar: 40, picket: 56, wattle: 56, drywall: 56, railings: 56, birdbath: 48, urn: 36, cairn: 44, ruinarch: 104, logs: 52, hay: 52, hive: 40, gnome: 32,
  barrow: 60, butt: 32, feeder: 32, birdbox: 28, compost: 48, rosearch: 112, skep: 36, 'sight:mill': 216, 'sight:barn': 192, 'sight:smoke': 164, 'sight:hide': 144,
  'sight:churn': 60, 'sight:vseat': 96, 'sight:vlamp': 54, 'sight:boles': 164, 'sight:frogstone': 68, 'sight:vale-museum': 320, 'sight:swapbox': 40,
  'sight:prop-ld-woodbench-1': 96, 'sight:prop-ld-woodbench-2': 96, 'sight:prop-ld-woodbench-3': 96, 'sight:prop-ld-woodbench-4': 96, 'sight:prop-ld-bench-a': 96,
  'sight:prop-ld-wrenseat': 108, 'sight:prop-ld-stump': 148, 'sight:drift': 124, 'sight:prop-ld-oldhouse': 236, 'sight:prop-ld-house': 192, 'sight:prop-ld-woodshed': 180,
});
