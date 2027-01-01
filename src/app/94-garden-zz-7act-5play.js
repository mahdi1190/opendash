/* ============================================================
   THINGS TO PLAY WITH: the hundred or so kinds the vale is dotted with (a swing, a bell, a crane, a door that rattles). One line each.
     kind | words for the prompt | sound | secs | the line in your journal the first time
   A row here becomes a move (GARDEN_ACTS['p-<kind>']) that friends see like any other, and is offered wherever the map stands one of that
   kind (gardenIslandData().things). How it looks while it is used is the 3D model's own business (V.USE and V.PARTS, src/vale3d/53, 54, 79):
   where the feet go, which pose, which part moves. Nothing here names a place.
     gardenPlayActRows(px, py)   the ones in reach, for the prompt        gardenPlayNear(kind, x, y)   the one somebody is using
   Every first go earns a little; after that, each kind once a day.
   ============================================================ */
const GARDEN_PLAY_ROWS = Object.freeze(`
swing|Have a swing|swing|6|Went on the swing. Somebody has mended that rope with a dressing gown cord.
tree-swing|Swing from the bough|swing|6|Swung out from the bough and back again, on purpose.
see-saw|Sit on the see-saw|wood|6|Sat on the see-saw. It works better with two. It works with one, which is worse.
roundabout|Give it a push|wood|5|Pushed the roundabout and held on.
rocking-horse|Ride the horse|wood|5|Rode the rocking horse. One eye is worn smooth, as if by a thumb.
bell|Ring the bell|bell|3|Rang the bell. Three curtains moved.
ships-bell|Ring the ship’s bell|bell|2.6|Rang the ship’s bell. There is a name filed off the rim.
bell-pull|Pull the bell rope|bell|1.8|Pulled the tasselled rope. Something answered, a long way in.
handbells|Play the handbells|bell|4|Played the handbells. The fourth one is not where the tune needs it.
hand-pump|Work the pump|water|4|Worked the pump until it ran clear. It took longer than it should.
dock-crane|Work the crane|strain|6|Swung the harbour crane right round and lifted nothing, beautifully.
mill-hoist|Haul up the sack|strain|4.5|Hauled a sack up to the loft door. It was the right weight for flour.
windlass|Turn the windlass|strain|4|Turned the windlass. Something down there is on the other end of the rope.
lever|Throw the lever|gate|1.6|Threw the lever. Somewhere, something else moved.
lever-bank|Pull a signal lever|gate|2.4|Pulled a signal lever. The label had been scratched out.
valve-wheel|Turn the wheel|strain|3|Turned the red wheel. The pipes talked about it for a while.
crank-box|Wind the handle|drag|4|Wound the handle of a box that would not say what it was winding.
pull-chain|Pull the chain|gate|1.6|Pulled the chain. It came back up by itself, as though someone had it.
pressure-stone|Stand on the loose stone|drag|1.6|Stood on a stone that sank a little under one foot.
ferry-raft|Work the ferry|strain|7|Wound the chain ferry along by hand.
rowing-boat|Sit in the boat|splash|5|Sat in somebody’s rowing boat. The oars were dry and the seat was not.
swan-boat|Pedal the swan|splash|6|Pedalled the swan. It has been given a new eye, and it looks at you.
toy-boat|Tug the string|splash|3|Tugged a little carved boat along on its string.
zip-line|Hold on and jump|swing|4|Went down the long rope with both feet off the ground.
rope-swing|Swing out over the water|swing|5|Swung out over the water and remembered to come back.
cart|Sit up on the cart|wood|4|Sat up on the carter’s bench. The pony was not consulted.
carter-post|Turn the board|wood|2|Turned the carter’s board. One of the places on it is not on the map.
mine-cart|Ride the tub|strain|5|Rode in an iron tub, knees up.
lift-cage|Work the cage|strain|5|Worked the cage up and down. The chain counts under its breath.
dumb-waiter|Send up the shelf|wood|3|Sent the little shelf up. It came back with a saucer on it.
flagpole|Run up the flag|swing|4|Ran the flag up. It has been darned more than it has been flown.
piano|Play the piano|bell|6|Played the piano somebody left out under a tarpaulin. The low notes are better than you.
barrel-organ|Turn the organ’s handle|bell|6|Turned the organ, and a very small audience turned to look.
music-stand|Turn the page|path|1.8|Turned the page on the music stand. Someone has written “slower” and underlined it.
gong|Hit the gong|bell|3.5|Hit the gong. It was a tea tray, and it was magnificent.
xylo-fence|Run a stick along the fence|wood|3|Ran a stick along the fence and it played most of a tune.
stone-chimes|Tap the ringing stones|bell|3.5|Tapped the ringing stones. The smallest is the loudest.
loom|Weave a row|wood|4|Wove a row of somebody else’s cloth. The pattern has a mistake in it, repeated carefully.
spinning-wheel|Spin some wool|drag|4|Spun a little wool, mostly lumps.
kiln|Look in the kiln|gate|3|Opened the kiln on a shelf of cups. One cup had two handles and no bottom.
potters-wheel|Throw a pot|drag|5|Threw a pot. It threw one back.
forge|Work the bellows|strain|4|Worked the bellows until the coals went white.
anvil|Hit the anvil|strike|2.6|Hit the anvil. It rang like a bell that had been in a fight.
grindstone|Sharpen something|drag|3.5|Put an edge on a spoon.
churn-dasher|Churn the butter|splash|4|Churned for a while. It is butter if you believe in it.
cider-press|Turn the press|strain|4|Turned the cider press and felt it give.
printing-press|Pull a sheet|craft|3.5|Pulled a sheet off the press. MISSING, it says, and then the ink ran out.
mangle|Turn the mangle|strain|3.5|Put a glove through the mangle. Only one was on the line.
telescope|Look through it|tick|6|Looked through the telescope. A window across the water went dark.
coin-viewer|Look through the owl|tick|5|Looked through the iron owl at a view of the sea and somebody’s back.
periscope|Look through the pipe|tick|5|Looked through a pipe in the ground at a room I have never been in.
camera-obscura|Go and look at the table|tick|6|Watched the whole village walk about on a table, very small, not knowing.
magic-lantern|Show the slides|tick|5|Showed the lantern slides. The last slot is empty and the box says five.
peep-box|Look in the peep box|tick|4|Looked in the box. It was a room. There was a smaller box in it.
speaking-tube|Speak into the tube|open|3|Spoke into the brass tube. A polite cough came back.
wish-well|Lower the bucket|water|5|Let the bucket down and counted. The rope ran out first.
crate-push|Push the crate|drag|2.4|Pushed a crate. There were clean boards under it.
barrel-roll|Roll the barrel|drag|2.6|Rolled a barrel. It had opinions about where.
snow-roller|Push the roller|drag|3|Pushed the stone roller and flattened some grass that had it coming.
ladder-carry|Try the ladder|wood|2|Tried the ladder. It is the right length for one particular window.
plank-carry|Lift the plank|wood|2|Lifted the plank. It has been a bridge before.
lantern-carry|Look at the lantern|tick|2|Took a lantern down off its hook. Still warm.
ball|Kick the ball|pat|1.4|Kicked a patched old ball a very satisfying distance.
coconut-shy|Throw a ball|swing|3|Knocked a wooden face off its post. It was a good likeness of the mayor.
quoits|Throw a ring|swing|2.6|Got a ring over the pin, eventually.
skittles|Bowl at the skittles|drag|4|Bowled at nine carved villagers. There is a tenth place in the row.
draughts-table|Make a move|wood|3|Made a move in somebody’s game. Next time, they had answered it.
marble-run|Drop a marble|tick|5|Dropped a marble in at the top and walked down with it.
stocks|Try the stocks|wood|16|Put my hands through the stocks for a photograph. Nobody came with a camera.
photo-board|Put your face through|shutter|4|Put my face through the hole and was married for a moment.
tripod-camera|Take a picture|shutter|3|Went under the cloth. Upside down, the village looks more honest.
scarecrow|Straighten its coat|grass|2.6|Straightened the scarecrow’s coat. It is a better coat than mine. It has a ticket in the pocket.
puppet-booth|Work the puppets|swing|5|Worked the puppets. They know a play I do not.
wishing-tree|Tie on a ribbon|grass|3|Tied a ribbon on the thorn. The labels are mostly the same name.
letter-box|Look in the letter box|gate|2|Lifted the flap. Dark, and a smell of old paper.
pigeon-loft|Open the shutters|gate|3|Opened the loft and stood in the noise of it.
feeding-table|Put out some seed|sand|2.4|Put out seed. The bravest one is always the thinnest.
hen-coop|Slide the hatch|wood|2.6|Slid the hatch. One hen looked at me, then behind me.
trough|Wash your hands|water|3|Washed my hands in the trough. It is colder than the brook.
moon-dial|Set the moon dial|drag|2.6|Set the dial by the moon. It says it is later than I think.
rain-gauge|Read the gauge|tick|2|Read the gauge. Somebody has kept a tally on the post, and stopped on one day.
weather-house|Tap the little house|tick|3|Tapped it. The little man went in and the little woman came out. They are never out together.
orrery|Turn the planets|tick|5|Turned the brass planets and made it next week.
fish-scales|Try the scales|tick|2.6|Tried the scales. They weigh a little light, and have for years.
net-winch|Wind in the net|strain|4|Wound in a net. Weed, a boot, and a long quiet.
crab-pots|Look in the pots|wood|2.6|Looked in the crab pots. A crab looked back and drew its own conclusions.
tide-post|Read the marks|tick|2.4|Read the flood marks on the post. One is higher than all the rest, with no date.
lock-paddle|Wind the paddle|strain|4|Wound the paddle up and heard the water change its mind.
stile|Climb over|step|2|Went over the stile.
kissing-gate|Go through the gate|gate|2.4|Went through the kissing gate. No takers.
try-door|Try the door|door|2.2|Tried a door that had no business being there.
cellar-hatch|Lift the flaps|door|3|Lifted the cellar flaps. Steps, and a smell of apples and cold.
loose-brick|Slide out the brick|drag|2.6|Slid out a loose brick. Someone has used the hole, and often.
echo-stone|Call through the stone|open|3|Called through the holed stone. It said it back in a slightly different order.
candle-rack|Light a candle|tick|2.6|Lit a candle beside the others. Somebody keeps coming back to the end one.
confession-chair|Sit in the chair|wood|6|Sat in the tall chair and found I was speaking quietly.
gramophone|Wind it up|tick|6|Wound up the gramophone. It played the same four bars and thought about them.
typewriter|Press a key|tick|2.4|Pressed a key on the typewriter. The line already on the paper is not finished.
dolls-house|Open the front|wood|4|Opened the dolls’ house. It is the village. Every house has its people but one.
brazier|Warm your hands|pat|4|Warmed my hands at the brazier with nobody in particular.
brazier-street|Warm your hands|pat|5|Warmed my hands in the street. Everybody round the fire was looking at the same window.
street-pump|Work the pump|water|4|Worked the street pump. Somebody had tied a name to the handle and somebody else had crossed it out.
pillar-box|Post a letter|open|2|Posted a letter I do not remember writing. It had the right stamp.
wall-letter-box|Post a letter|open|2|Posted a letter in the wall. It did not sound as if it landed.
chess-table|Play a move|wood|7|Played one move of a game that was already going. It was, I think, my turn.
buskers-pitch|Drop a coin in the hat|tick|3|Dropped a coin in the hat. The tune changed to one I used to know.
puppet-theatre|Watch the show|tick|7|Watched the puppets. The small one looked at the audience and lost its place.
quay-crane|Turn the crane|strain|5|Turned the quay crane. The crate came up lighter than it went down.
capstan|Push the capstan|strain|5|Walked the capstan round. The rope goes into the water and does not come out.
ice-cream-cart|Buy an ice cream|tick|3|Bought an ice cream. He asked if I wanted my usual.
news-kiosk|Read the front page|path|4|Read the front page at the kiosk. It was tomorrow’s, and nothing had happened.
flower-kiosk|Smell the flowers|grass|3|Smelt the flowers at the kiosk. The lilies were for somebody. The card was blank.
stall-fruit|Choose an apple|pat|3|Chose an apple. He put back the one next to it and wiped his hand.
stall-vegetables|Weigh a cabbage|wood|3|Weighed a cabbage in my hands. It was about the weight of a head, which nobody mentioned.
stall-fish|Look a fish in the eye|water|3|Looked a fish in the eye. It gave a fair account of itself.
stall-bread|Smell the bread|pat|3|Smelt the bread. For a moment it was some other kitchen.
stall-cheese|Try a corner of cheese|pat|3|Tried the cheese. It has been in a cave longer than some people have been here.
stall-flowers|Smell the flowers|grass|3|Smelt the flowers on the market. Two bunches had been ordered for the same funeral.
stall-cloth|Feel the cloth|path|3|Felt the cloth between finger and thumb, like someone who knows about cloth.
stall-pots|Tap a jug|bell|3|Tapped a jug. It rang true. The one beside it did not.
stall-books|Open a book|path|3|Opened a book at the stall. My name was on the flyleaf, in a hand that was nearly mine.
stall-toys|Spin a top|tick|3|Spun a top. It stopped pointing at the same person twice.
stall-nuts|Warm your hands on a paper of nuts|pat|3|Bought hot chestnuts. Eleven good, one not.
stall-sausages|Have a sausage in a bun|pat|3|Had a sausage in a bun, standing up, like everybody happy.
stall-wine|Have a mug of hot wine|splash|3|Had a mug of hot wine. The mug has to go back. They were firm about the mug.
stall-sweets|Buy a twist of sweets|path|3|Bought a twist of sweets. She counted them out and then took one back.
`.trim().split('\n').map(l => { const [kind, verb, sound, secs, first] = l.split('|'); return Object.freeze({ kind, verb, sound, ms: Math.round(Number(secs) * 1000), first }); }));
const GARDEN_PLAY = new Map(GARDEN_PLAY_ROWS.map(r => [r.kind, r]));
for (const r of GARDEN_PLAY_ROWS) GARDEN_ACTS['p-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: r.ms, sound: r.sound, first: r.first, play: r.kind, wire: 'look', enter: {} });   // (wire: what friends' computers are told it is by name; which thing it is goes beside it, gl:dg u)
/** Where the feet go and which way they face, from the model's own table: local [x, z] in units and a yaw, 0 toward the front. */
function _gapUse(kind) { const V = window.Vale3D, u = V && V.USE && V.USE[kind]; return u || null; }
const _gap = { data: null, list: [] };
/** Every thing to play with that the map stands on the ground, once. */
function gardenPlayThings() {
  let D = null; try { D = gardenIslandData(); } catch (e) { return []; } const T = D && D.things; if (!T || !T.rows) return [];
  if (_gap.data === T) return _gap.list; _gap.data = T; _gap.list = [];
  T.rows.forEach((r, n) => { const kind = T.kinds[r[0]]; if (GARDEN_PLAY.has(kind)) _gap.list.push({ id: r[5] || 'pt-' + n, kind, x: r[1], y: r[2], turn: r[3] || 0, layer: r[4] || 0, name: r[6] || '', v: r[8] || 0 }); });
  if (typeof gardenMore6 === 'function' && typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6) for (const r of gardenMore6()) if (GARDEN_PLAY.has(r.art || r.kind)) _gap.list.push({ id: r.id, kind: r.art || r.kind, x: r.x, y: r.y, turn: r.turn || 0, layer: r.layer || 0, name: r.name || '', v: r.v || 0 });
  return _gap.list;
}
/** The floor you are on: 0 the ground, 1 below, 2 overhead (the new map's walk says; the ground until it does). */
function _gapLayer() { try { return typeof gardenLayerNow === 'function' ? gardenLayerNow() || 0 : 0; } catch (e) { return 0; } }
function _gapStand(t, px, py, two) {
  let u = _gapUse(t.kind); if (two && u && u.pair) u = u.pair; const a = -(t.turn || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = ([sx, sz]) => ({ x: t.x + sx * c + sz * s, y: t.y + (-sx * s + sz * c) / .8 }); let p = at(u && u.stand || [0, .7]), yaw = (u && u.face != null ? u.face : Math.PI) + a, to = null;
  if (u && u.alt && !_gwFree(p.x, p.y)) { const q = at(u.alt); if (_gwFree(q.x, q.y)) { p = q; yaw += Math.PI; } }   // (a wall behind it: from the other side)
  if (u && u.over) { to = at(u.over); if (px != null && Math.hypot(to.x - px, to.y - py) < Math.hypot(p.x - px, p.y - py)) { const q = p; p = to; to = q; yaw += Math.PI; } }   // (something you go over: from whichever side you are on)
  return { x: p.x, y: p.y, deg: 90 - yaw * 180 / Math.PI, to };
}
function gardenPlayActRows(px, py) {
  const out = [], L = _gapLayer();
  for (const t of gardenPlayThings()) {
    if (t.layer !== L || Math.abs(t.x - px) > 3 || Math.abs(t.y - py) > 3 || gardenLooseOnMap(t.kind) || gardenRowed(t.kind)) continue;   // (a ball is loose: 94-garden-phys-2world.js)
    const pair = typeof GARDEN_PAIR !== 'undefined' && GARDEN_PAIR.has(t.kind), on = pair ? _gapOn(t) : null; if (on && on.a && on.b) continue; const two = !!(on && on.a);   // (a thing for two: whoever comes second has the other place)
    const s = _gapStand(t, px, py, two), d = Math.min(Math.hypot(t.x - px, t.y - py), Math.hypot(s.x - px, s.y - py)); if (d > GA_REACH) continue;
    const u0 = _gapUse(t.kind), u = two && u0 && u0.pair || u0; out.push({ key: 'play:' + t.id, pair, act: (two ? 'p2-' : 'p-') + t.kind, name: t.name, x: t.x, y: t.y, stand: { x: s.x, y: s.y }, deg: s.deg, lift: 0, seated: !!(u && (u.ride || u.up || u.over)), src: t.id, kind: t.kind, play: t, over: s.to, pri: two ? 1.2 : 0 });   // (your friend is at it: the other place comes before a passer-by who stands as near)
  }
  return out;
}
/** The nearest thing of a kind to a pair of feet: what a friend is using, found from where they stand. */
function gardenPlayNear(kind, x, y) { let b = null, bd = 3.2; for (const t of gardenPlayThings()) { if (t.kind !== kind) continue; const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; b = t; } } return b; }
/** A first go is worth something; then each kind once a day, inside the day's usual limits. */
function gardenPlayDid(kind) {
  try { if (!coHere()) return; const g = _gdG(), new1 = !g.disc['act.p-' + kind]; _grGive('play.' + kind, new1 ? { x: 6, [gardenHash(kind) % 2 ? 'mat:timber' : 'mat:stone']: 1 } : { x: 2 }); } catch (e) { /* not ready */ }
}
