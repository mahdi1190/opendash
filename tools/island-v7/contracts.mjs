// THE CONTRACT OF EVERY KIND. A thing may stand on the map only if it proves here that it belongs there. One row a kind (a family is written sign-*); a kind without a row is a mistake.
// The maker (place.mjs, tidy.mjs) asks this table before it sets a thing down, and the strict check asks the same table of the world as it is drawn. No place and no name is known here, only kinds and terrain.
//   ids : stands on, most rise under its foot (units) : where it belongs (any one of these; a+b = both) : what its front looks at : the reason, one sentence
/* stands on   ground (earth, grass, sand) paving (streets, squares, paths) deck (boards, piers, bridges) floor (inside) water shore (at the edge, partly wet) rock (a steep face) wall (hung) air (hung across, or in a crown)
   belongs     the place words of World.is in where.mjs; by:x,y = close to a house of that trade or a landmark, building or thing with that word in its kind; owner = it is itself what others belong to;
               grows = nature; line = a length of a wall or fence that is closed from end to end; host = part of a house front; player = only players set it down, the map never does
   front       way (at the path or street) open (not at a wall; the room or the view) out (its back to the wall) water door (its door is reached from a way) - (it has no front) */
import { KINDS } from './kinds.mjs';
const TABLE = `
gas-lamp gas-lamp-twin street-lamp promenade-lamp ld-lamp ld-vlamp lamp-post gas-lamp-grand bridge-lamp : ground paving deck .25 : kerb square quay way door : - : a lamp lights the way, the square or the quay it stands by
wall-lamp lane-lamp-wire : wall 0 : wall host : out : a lamp on the house wall where the lane is too narrow for a post
street-name : wall 0 : wall host : out : the name of the street, on the wall at its end
wall-letter-box wall-clock hanging-sign sign-* : wall 0 : host by:any : out : it hangs on the front of the shop it speaks of
display-* awning window-box shutters balcony door-set drain-pipe cellar-doors hanging-basket : wall 0 : host : out : part of a house front
chimney-pots weathervane chimney-row : wall 0 : host : - : on the roof of a house
laundry-line bunting fairy-lights paper-lanterns string-lights : air 9 : host kerb square way : - : hung from wall to wall over the lane or the square
iron-bench stone-bench-long stone-bench bench-double long-bench ld-seat ld-vseat ld-vseat-1 ld-vseat-2 ld-vseat-3 ld-vseat-4 ld-vseat-7 : ground paving deck .33 : kerb square quay spot way camp view : open : a seat beside the way or round the square, with something before it to look at
mossy-bench driftwood-seat stone-seat : ground paving deck shore .33 : way view shore : open : an old seat where people stop for the view
log-seat ld-stump : ground .33 : camp way+wood seats+way by:hut,clamp,house,burner : open : a log to sit on by a fire, a hut or a woodland path
litter-bin : paving ground deck .2 : kerb square quay : - : a bin where people sit and eat
bollard-chain : paving ground deck .5 : kerb square quay way spot : - : a chain between posts, along a drop or an edge
bollard-iron bollard-stone bollard : paving ground deck .25 : kerb square quay way spot : - : posts that keep carts off the footway
quay-bollard mooring-post : paving deck ground .2 : quay shore : - : a boat is made fast to it
rope-coil lobster-pots fish-crates capstan net-poles crab-pots net-winch fish-scales old-anchor net-rack anchor harbour-pots harbour-net : paving deck ground .25 : quay yard by:netloft,fishmonger,cannery,boathouse,pier,oldangler : - : the fishermen's gear, on the quay where the boats come in
quay-crane dock-crane : paving deck .2 : quay : - : it lifts loads out of the boats
lifebuoy-post : paving deck ground .33 : quay shore : - : within reach of whoever falls in
lifeguard-chair : ground deck .4 : shore : open : it looks over the bathers
deckchair windbreak beach-things beach-parasol : ground deck .4 : shore spot : open : on the beach, in rows that look at the water
beach-hut : ground deck .4 : shore spot lawn : open : one of a row above the beach
menu-board : paving ground deck .2 : by:cafe,tea,tearoom,inn,tavern,chateau,teahouse,hut,chippy,icecream,cablestop,baths table stall : way : what there is to eat, before the tables
tavern-table tavern-barrel : ground paving deck .25 : table yard by:inn,tavern,brewery,winecellar,chateau : - : outside a house that serves drink
cafe-set cafe-parasol cafe-table cafe-chair : ground paving deck .2 : table by:cafe,tea,tearoom,nightcafe,hotel,teahouse,pavilion,chateau : - : outside a house that serves tea
planter-tub planter-long planter-box : ground paving deck .2 : door wall table square : - : beside a door or round a terrace
stall-* market-stall : paving ground .25 : square spot : open : a stall in the market row
craft-bench : paving ground .2 : square : open : the makers' stall on the market square
crates-* baskets barrels-stacked barrel crate-stack sacks crate parcel-chair : paving ground deck .25 : stall yard by:grocer,cooper,brewery,tavern,inn,mill,bakery,dairy,station,tramdepot,customs,winecellar,pressshed,barn,vinehut quay+kit : - : goods beside the stall or the door they were carried to
hand-cart sack-barrow wagon-loaded delivery-bike haycart yard-wain ld-cart cart : paving ground .33 : stall yard by:barn,stable,mill,customs,station,brewery,carpenter,tannery,winecellar,sawshed quay+kit : - : it waits where it is loaded
swap-box : paving ground .2 : kerb square way : way : seeds are left and taken by whoever comes past
pillar-box post-box letter-box : paving ground .2 : kerb square door : way : by the street, where letters are posted
notice-frame poster-column notice-board swap-box : paving ground deck .25 : kerb square door way+sight : way : it is read by those who pass
street-clock drinking-fountain news-kiosk flower-kiosk ice-cream-cart chestnut-barrow festival-stall : paving ground deck .25 : kerb square spot : way : on the pavement or the square, for those who pass
cab-stand cab-waiting tram-shelter tram-post : paving ground .25 : kerb square spot : way : where one waits for a ride
street-pump hand-pump ld-pump water-pump mark-street-pump : paving ground .2 : square kerb yard way by:hut,barn,stable,coldframe,palmhouse : - : water for the yard or the street
horse-trough trough yard-trough : paving ground .25 : yard square kerb by:barn,stable,inn,cabstand,dairyhut,shepherdshut,drywall : - : where the horses and the sheep drink
tree-grate tree-bench tree-guard : paving ground .25 : tree : - : round the foot of a tree in the pavement
games-table chess-table draughts-table : paving ground deck .2 : spot square : - : a table to play at, in the square
finger-post ld-finger milestone ld-mile signpost overfell-post : ground paving .33 : fork way : - : where a stranger must choose the way
buskers-pitch busker busker-pitch puppet-theatre puppet-booth barrel-organ : paving ground .2 : square spot : open : a show for the people in the square
music-stand piano gramophone : ground paving floor deck .2 : stage camp table by:music,dance,cabaret,theatre,bandstand : open : for the band, by the stage or the dance house
grave small-stone : ground .33 : church row : - : in the graveyard
standing-stone : ground rock .5 : ring church high+view : - : one of an old ring, or a mark on the skyline
cairn-small way-cairn ld-cairn snow-pole : ground rock .5 : high way : - : it shows the way over the hills in snow
swing see-saw roundabout rocking-horse maypole marble-run xylo-fence whirligig swing-seat play-chair : ground paving .25 : playspot play+way lawn : open : in the children's playground
skittles quoits hoop-toss coconut-shy ball : ground paving .25 : playspot by:inn,tavern,arcade,pavilion,helterskelter,bigwheel,carousel lawn : open : a game beside the inn, on the lawn or at the fair
tree-swing : ground .4 : undertree : open : it hangs from the bough of a tree
hammock : ground .5 : garden wood+way wood+lawn : open : slung on its posts in the shade
rowing-boat swan-boat pedalo boat : water 0 : by:boathouse,pier,jetty,mooring,lakehall,oldangler,lifeguard,bollard quay shore+spot : - : it is moored at a landing
toy-boat buoy ferry-raft seamark : water 0 : water : - : it floats
leaf-boat-dock : shore ground deck .33 : shore+way : water : a small landing where leaves are sent off
rope-swing : ground shore .5 : shore : water : on its own post, from the bank out over the water
lock-paddle : ground paving deck shore .25 : by:lock,weir,sluice : water : it lets the water through the gate
tide-post jetty-post : shore water ground deck 9 : quay shore by:pier : - : it shows how high the water stands
old-angler : shore deck paving ground .33 : quay shore : water : he fishes
boat-sand boat-hull ld-hull drift-pile ld-driftwood shell-heap : ground shore .5 : shore yard : - : what the water or a boatman left above the tide
telescope coin-viewer ld-toposcope periscope : ground paving deck rock .25 : view+way view+square view+quay by:hide,beacon : open : where the land falls away and there is something to see
tripod-camera camera-tripod camera-obscura : ground paving deck .25 : view+way view+quay view+square : open : somebody is taking a picture of the view
bell ld-bell handbells : ground paving deck .25 : church by:school,station,lighthouse,quay,boathouse,orchard,customs,barn,dairyhut orchard : open : it calls people to the chapel, the school or the boat
ships-bell : paving deck ground .25 : quay by:pier,boathouse,hard,steamer : open : it rings when the boat goes
bell-pull : ground paving wall .25 : door church by:posthouse,abbey,chapel : way : beside the door it rings behind
gong : ground paving .25 : by:temple,teahouse,maze hedge : open : it calls to tea, or out of the maze
mill-bell mill-hoist windlass crank-box millstone grindstone : ground paving deck .25 : by:mill,windmill,lock,smithy,mine : - : it belongs to the mill's work
kiln potters-wheel : ground paving .25 : by:pottery,glassworks,glasscone : - : in the potter's yard
loom spinning-wheel : paving ground floor deck .2 : by:weaver,tailor,clothhall : - : at the weaver's door
mangle washing-line : paving ground .3 : by:laundry,washhouse garden : - : for the washing, behind the house
anvil forge : paving ground .2 : by:smithy,smoke : - : the smith works outside in fine weather
printing-press : paving floor .2 : by:printer : - : at the printer's door
churn-dasher ld-churn : ground paving .25 : by:dairy,barn,dairyhut : - : where the milk comes in
cider-press ld-press ld-barrels barrel-roll crate-push : ground paving .3 : by:pressshed,winecellar,brewery,cooper,tavern,vinehut,quincehouse,barrels,press yard orchard : - : beside the press, the cellar or the cooper
ladder-carry ladder-leaning : ground .33 : field+tree orchard : - : left by the picker in the orchard
yard-sacks yard-barrels : ground paving .25 : yard by:mill,barn,stable,brewery,winecellar,pressshed,windmill,cottage : - : stores in the yard
chopping-block log-stack woodpile log-pile log : ground paving .33 : by:hut,barn,cottage,clamp,woodshed,sawshed,house,bothy,lodge,sauna,inn,burner,tallow,chalet camp : - : firewood, stacked where it is burnt
cold-frame work-bed water-butt compost-bin old-watering-can terracotta-pots flower-barrow : ground paving .25 : garden by:greenhouse,pottingshed,palmhouse field : - : the gardener's things, by the glass or the beds
wheelbarrow : ground paving .3 : garden field by:barn,stable,greenhouse,pottingshed,palmhouse : - : left where the gardener stopped
scarecrow : ground .4 : field : - : it keeps the birds off the crop
hop-poles bean-poles cabbage-row cloche-row corn-stook hay-rick haycock ld-hay hay-bale haystack : ground .5 : field row by:barn,stable,hopkiln,haystack,dairyhut : - : in the field where it grew
hen-coop feeding-table bird-bath bug-hotel pigeon-loft : ground .25 : garden shore by:barn,cottage : - : behind a cottage, for the birds and the beetles
beehive bee-skep ld-boles ld-bee-boles : ground .3 : field by:beekeeper,skep,boles,orchard garden orchard : - : by the blossom
hurdle : ground .4 : field by:barn,shepherdshut,drywall,trough : - : to pen the sheep
street-sledge : ground paving .33 : high+way by:sledgeshed,mountainhut,cablestop : - : for the run down
campfire : ground .25 : seats way shore camp : - : a ring of stones with seats round it
brazier brazier-street : paving ground deck .2 : seats+square seats+way by:mountainhut,nightcafe,watchhouse : - : warm hands for those who wait or watch
smoker : ground paving .25 : by:smokehouse,eelhouse,smoke : - : fish hang in it
stocks : paving ground .2 : square by:guildhall,castle : open : the old punishment, before the town hall
photo-board peep-box magic-lantern : paving ground deck .2 : square by:arcade,pavilion,pier,theatre,cinema : open : a penny's worth of fun on the front
candle-rack : ground paving floor .2 : by:chapel,church,abbey,cathedral : open : a light for somebody, at the chapel
confession-chair : ground paving .2 : by:chapel,abbey,labyrinth,maze hedge : open : a quiet seat to say it
wish-well ld-wish mark-well well statue ld-statue urn fountain : ground paving .25 : square garden+way by:abbey,temple,chapel,chateau,palmhouse,labyrinth,bandstand hedge way+sight row : open : the middle of a garden, a court or a square
sundial moon-dial rain-gauge weather-house wind-vane : ground paving .2 : square garden by:observatory,temple,abbey,palmhouse,chateau : open : where the sky can be read
orrery : ground paving .2 : by:observatory,school : open : it shows how the planets go, at the observatory
echo-stone speaking-tube : ground rock paving .4 : by:castleruin,abbey,arch,ruin,grotto,mine : open : where old walls throw a voice back
stone-chimes wind-harp : ground paving .25 : by:temple,teahouse,labyrinth : open : the wind plays it
wind-chimes : ground paving air .4 : undertree row by:teahouse,chapel,cottage,oldhouse door : - : hung in the tree by a door
ld-cross ld-frog ld-pippin ld-beacon ld-stones wishing-tree field-journal lake-board no-need-sign ld-cider-board bellmans-step : ground paving .4 : square way high : open : an old mark of the place, that people know and pass
flagpole : ground paving deck .25 : by:lighthouse,station,guildhall,customs,castle,observatory,boathouse,pavilion,school,beacon,mountainhut quay : - : it flies over a house of the town or the harbour
picnic-blanket : ground .33 : way lawn shore : - : somebody's lunch, a step from the path
typewriter dolls-house try-door mine-cart pull-chain lever lever-bank valve-wheel pressure-stone zip-line carter-post dumb-waiter snow-roller plank-carry lantern-carry stepping-drums loose-brick : ground 0 : player : - : a thing of a room, a story or a player, never set out on the open map
/* what others belong to */
post-office bakery inn schoolhouse cottage-tall cottage-long cottage-low net-loft ropewalk watch-house chapel-lych stable old-post-house hop-kiln dovecote-tower salt-hut cottage garden-shop tackle-shop land-office ld-lighthouse ld-barn ld-tower ld-chapel ld-oldhouse ld-quince-house ld-house ld-woodhut ld-smoke ld-icehouse ld-hut ld-bothy ld-folly ld-woodshed greenhouse potting-shed-big : ground paving 1.5 : owner : door : a house by the road, its door on a path
boat-shed eel-house lake-hall ld-boathouse ld-mill ld-hide : ground shore water paving deck 2 : owner : door : a house at the water's edge that needs the water
bandstand great-oak great-tree ld-treehouse ld-hollow ld-warren ld-ring ld-clamp ld-grotto ld-moor-gate ld-labyrinth ld-sunk ld-orchard-wall fk-burrow-* fk-holt-* burrow holt burrow-door holt-door soup-camp fair-ground sea-yard : ground paving rock 2 : owner : way : a landmark the country is known by, with a path to it
ld-falls : water shore rock 9 : owner : - : the water falls over the rock there
lamp-19 low-row-drowned hatch lane-gate drowned-lamp drowned-front : water shore any 9 : owner : - : what is left of the drowned lane
city-door : paving ground deck wall .3 : host : door : the door of a house of the town plan
gate-city gate-* : ground paving 9 : owner : way : where a road leaves the town, or meets the next land
mark-bridge-* mark-footbridge-* : water shore ground deck paving 9 : owner : - : it carries a street over the water
mark-lock mark-weir mark-water-gate : water shore ground paving 9 : owner : - : it holds the river's water, or lets it through
mark-pier-deck : water shore deck ground 9 : owner : - : the steamer lands there
mark-wall-tower mark-wall-stairs mark-gate-* city-wall : ground paving wall 9 : owner : - : a part of the town's wall: a tower, a way up, a gate for a road
stone-run : ground paving wall water shore 9 : owner : - : it holds a bank, a quay or a terrace
mark-stairs mark-court-arch : ground paving 9 : owner : - : a street climbs there, or goes through under the houses
mark-cathedral mark-church-* mark-chapel* mark-cloister mark-abbey-* mark-temple : ground paving 9 : owner : - : people pray there, or did
mark-guildhall mark-clock-tower mark-market-hall mark-cloth-hall mark-customs : ground paving 9 : owner : - : the town is run from there: law, time, trade, tolls
mark-theatre mark-bandstand mark-helter-skelter mark-big-wheel mark-carousel mark-pavilion mk2boards : ground paving deck shore 9 : owner : - : the town goes there of an evening
mark-baths mark-spa-house mark-steam-bath mark-sauna-hut mark-bathing-huts : ground paving shore deck water 9 : owner : - : people bathe there
mark-fountain mark-koi-basin mark-cross-rose : ground paving 9 : owner : - : a square or a court goes round it
mark-station mark-tram-depot mark-signal-box : ground paving 9 : owner : - : the line needs it
mark-glass-cone mark-tallow-works mark-tannery-sheds mark-saw-shed mark-press-shed mark-wine-cellar mark-dairy-hut mark-windmill mark-charcoal-clamp : ground paving 9 : owner : - : something is made there: glass, candles, leather, boards, wine, cheese, flour, charcoal
mark-lighthouse mark-boathouse mark-shipwreck : ground shore water paving deck 9 : owner : - : the sea or the lake put it there
mark-grand-hotel mark-chateau mark-tea-house mark-gate-lodge mark-palm-house : ground paving 9 : owner : - : a great house, or what belongs to its garden
mark-mountain-hut mark-shepherds-hut mark-vine-hut mark-deer-hide mark-sledge-shed mark-observatory mark-visitors-book : ground paving deck rock 9 : owner : - : somebody has a use for a roof, a lens or a book just there
mark-castle-ruin mark-lonely-arch mark-fallen-giant : ground paving rock 9 : owner : - : what is left of something old
/* ways between */
pier pier-2 pier-3 ld-bridge plank-bridge footbridge hump-bridge log-bridge stepping-stones clapper boardwalk culvert viaduct-arch rope-bridge platform slipway canoe-landing : water shore ground deck 9 : owner : - : it carries a way over the water
grand-stair stair-stone stair-wood ramp rock-step rope-drop well-ladder trapdoor cellar-hatch crypt-steps cave-mouth mine-adit icehouse-door bath-door stile kissing-gate roof-plank : ground paving rock deck wall water 9 : owner : way : a way up, down or in, with both its ends on foot
ladder lift-cage mine-prop rail-track stalagmite rock-pillar glow-moss ore-seam ossuary-shelf dp-hatch dp-steps dp-marker-stone pillar big-trunk : floor ground any 9 : owner : - : it belongs to a room under the ground, or carries the walk above
/* closed from end to end */
hedge yew-hedge dry-wall fence rail-fence ruin-wall iron-rail quay-wall promenade-rail gatepost box-hedge stone-wall picket-fence wattle-fence rw-fence-* iron-railings bamboo-screen dc-old-wall dc-crooked-fence dc-cottage-gate ld-field-wall rose-bed : ground paving deck 9 : line : - : it closes a garden, a field or an edge from end to end
/* nature */
tree-* : ground .75 : grows : - : a tree where its kind grows, clear of doors, ways and lines
gorse boulder cliff-rock rock-small moss-stones : ground rock 9 : grows : - : a rock or a gorse bush, set in the slope
reeds reeds-tall reed-bank : water shore 9 : grows : - : reeds in the shallows
fallen-log mushroom-ring fern-bank flower-patch stump bramble heather bracken shrub box-ball box-cone elder-bush rose-bush rhododendron hydrangea lilac juniper-bush yew-topiary butterfly-bush leaf-pile snow-heap : ground .8 : grows : - : it grows there
/* the players' own things: they stand in a player's garden, never on the map */
bench bistro-set dc-* vy-star-lantern lantern lantern-gourd moth-sheet star-lantern moon-lantern festive-lights solar-lights fire-pit toadstool-lamps rose-arch pergola gazebo potting-shed obelisk windmill weather-vane dovecote play-mill play-pz-stand play-coop spotter-frame rainbow-arch bird-feeder bird-box hedgehog-house stone-urn vg-hiding-hoop carved-pumpkin snowman gw-* painted-eggs crate-gift gravel-path brick-path flagstones mosaic-path rw-path-* rw-ground-* sprinkler mini-pond wishing-well logseat basket sign city-statue scaffold repair-heap : ground 0 : player : - : only a player sets it down`;
const FRONTS = new Set(['way', 'open', 'out', 'water', 'door', '-']), ON = new Set(['ground', 'paving', 'deck', 'floor', 'water', 'shore', 'rock', 'wall', 'air', 'any']), WORDS = new Set('kerb square lawn quay shore way fork door wall garden yard field orchard wood tree undertree view camp sight row kit hedge play playspot spot stage table stall seats church ring high water owner grows line host player'.split(' ')), EXACT = new Map(), FAMILY = [], BAD = [];
for (const l of TABLE.replace(/\/\*[^]*?\*\//g, '').trim().split('\n').filter(s => s.trim())) { const q = l.split(' : ').map(s => s.trim()), [ids, on, at, front, why] = q; if (q.length !== 5 || !FRONTS.has(front) || !why) { BAD.push(l.slice(0, 80)); continue; } const w = on.split(' '), slope = +w.pop(), a = at.split(' ');
  if (!(slope >= 0) || !w.every(v => ON.has(v))) BAD.push(ids.slice(0, 60) + ': stands on ' + on); for (const v of a.flatMap(v => v.split('+'))) if (!WORDS.has(v) && !/^by:[a-z,]+$/.test(v)) BAD.push(ids.slice(0, 60) + ': no such place word ' + v); const row = Object.freeze({ on: w, slope, at: a, front, why, made: !a.includes('grows'), join: a.includes('line') ? 'run' : '', door: front === 'door' ? 1 : 0, player: a.includes('player') ? 1 : 0, owner: a.includes('owner') ? 1 : 0, keep: 1 });
  for (const id of ids.split(/\s+/)) if (id.endsWith('*')) FAMILY.push([id.slice(0, -1), row]); else { if (EXACT.has(id)) BAD.push(id + ' has two rows'); EXACT.set(id, row); } }
FAMILY.sort((a, b) => b[0].length - a[0].length);
const table = t => new Map(t.trim().split('\n').map(l => l.split(':').map(v => v.trim())).flatMap(([w, k]) => w.split(' ').map(u => [u, k.split(' ')])));
/** What a trade sets out before its own door, and what stands by a landmark, the best first (street-things.mjs places it; what finds no room is left out). */
export const TRADE = table(`
  smithy: anvil grindstone
  pottery: kiln potters-wheel crates-pots
  weaver tailor: loom
  cooper: barrel-roll barrels-stacked
  brewery: barrels-stacked hand-cart
  printer: printing-press
  carpenter: log-pile hand-cart
  dairy: churn-dasher crates-cheese
  cheesemonger: crates-cheese
  laundry washhouse: mangle
  smokehouse: smoker fish-crates
  fishmonger cannery: fish-crates fish-scales
  net-loft: net-winch crab-pots
  boathouse: old-anchor crab-pots
  bait: crab-pots
  chandler: crates-parcels
  grocer: crates-vegetables sack-barrow
  bakery: baskets
  florist: crates-flowers
  bookshop: crates-books
  toyshop: rocking-horse
  inn: quoits horse-trough
  tavern: skittles
  arcade: peep-box hoop-toss
  cinema: magic-lantern
  dance: piano
  records: gramophone
  theatre cabaret: music-stand
  school: handbells
  wine: crates-wine
  beekeeper: beehive
  clockmaker: orrery
  gallery: photo-board`);
export const MARKS = table(`
  guildhall: stocks
  theatre: puppet-booth
  pavilion: photo-board coconut-shy
  helter-skelter: hoop-toss
  carousel: marble-run
  observatory: orrery telescope moon-dial
  temple: stone-chimes
  tea-house: gong wind-chimes
  press-shed: cider-press barrel-roll
  wine-cellar: barrels-stacked
  windmill: millstone yard-sacks
  chapel church-brick: bell candle-rack
  chapel-small: bell
  cloister: echo-stone
  castle-ruin: echo-stone
  lock: lock-paddle
  station customs: crates-parcels sack-barrow
  mountain-hut: log-pile
  dairy-hut: churn-dasher
  cloth-hall: spinning-wheel
  saw-shed: log-pile
  baths: mangle
  palm-house: wheelbarrow rain-gauge
  sledge-shed: street-sledge
  shepherds-hut: hurdle`);
const OWNERS = new Map(); for (const M of [TRADE, MARKS]) for (const [w, L] of M) for (const k of L) (OWNERS.get(k) || OWNERS.set(k, new Set()).get(k)).add(w.replace(/-/g, ''));
const ROW = new Map(), rowOf = kind => { const q = EXACT.get(kind) || (FAMILY.find(([p]) => kind.startsWith(p)) || [])[1] || null, own = OWNERS.get(kind); return q && own ? Object.freeze({ ...q, trade: [...own].join(','), at: [...q.at, 'by:' + [...own].join(',')] }) : q; };
/** The contract of a kind; null when it has none (then it may not stand on the map). */
export const contractOf = kind => { let q = ROW.get(kind); if (q === undefined) ROW.set(kind, q = rowOf(kind)); return q; };
/** Kinds nobody has written a row for: must be empty. */
export const kindsWithout = (ids = Object.keys(KINDS)) => ids.filter(k => !contractOf(k));
/** Rows that cannot be read, or name a kind twice: must be empty. */
export const badRows = () => BAD.concat([...OWNERS.keys()].filter(k => !KINDS[k] || contractOf(k).player).map(k => k + ' is set out, but is no kind the map may place'), [...EXACT.keys()].filter(k => !KINDS[k] && !/^mark-|^city-wall|^stone-run|^mk2boards|swap-box|fair-ground|sea-yard|seamark|slipway|canoe-landing/.test(k)).map(k => k + ' is no kind'));
