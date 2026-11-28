/* ============================================================
   PHASE 1: WRITING BACK, WITH A FIND TUCKED IN (FUN-ROADMAP theme H). Letters came in; now you can write out.

   Where: E "Write a letter" at any thing of the kind `postbox` (on any layout), and at your own mailbox by your door.
   The card: choose who (the folk you have met, or a friend), choose a card (P1_CARDS: a sentence with gaps) and fill the gaps from word
   tiles (P1_TILES) of things you have really caught, found or seen, places of the vale and a short list of feelings. Never free text.
   Tuck something in if you like (a flower you grew, a bouquet, a shell, a pebble, a polished stone, a seed): it leaves your pockets.
   Perpetua takes it, slowly ("I'll take it. Don't expect miracles.").
   The reply: one or two days later in your mailbox (or, with no home yet, waiting at the post box), in that villager's own voice,
   answering what you said (it names your find and your place and answers your feeling), with their own opinion (Tam likes things from
   underground, Pip water and fish, Quince flowers and bees, Bramble things out of place, Mother Thistle frogs and the sea, Wick stars and
   night things, Hollin the woods, the old angler big fish, Perpetua anything slow). A tucked thing they like brings a better envelope.
   One letter to each villager a day. Neighbours' notes: nothing of the story's heavy threads, ever.
   To friends: the same card; it goes in your snapshot (p1.lt: a pair mark only the two of you can tell, the day, the card, the tiles, the
   tuck) and the next day it is in their mailbox, with your tucked find (P1_TUCKS), given once. Numbers only on the wire.
   In a friend's vale, their post box lets you write to their folk too; the reply comes to your own mailbox ("Tam, from Sam's vale").
   SAVES: g.wd 'p1.ls.<id>' { w (who), d (sent), due, c (card), t [tiles], k (tucked), v (whose vale), r (replied), h (held at the post
   box) }, 'p1.lw.<who>' (the last day you wrote to them), 'p1.lf.<friend>.<day>' [card, t1, t2, t3, tuck], 'p1.lr.<friend>.<day>'
   (a friend's letter received), 'p1.lk.<who>' (their first reply: the cards), ledger lines.
   ============================================================ */
const P1LT = Object.freeze({ none: 999, reach: 1.6, keep: 40 });
// the cards: append only (the number goes to friends). Each gap is filled from tiles of its kind
const P1_CARDS = Object.freeze([
  Object.freeze({ t: 'I found {thing} {place}, and I am {feel}.', gaps: Object.freeze(['thing', 'place', 'feel']), k: 'found' }),
  Object.freeze({ t: 'Guess what I caught: {catch}! I was {feel}.', gaps: Object.freeze(['catch', 'feel']), k: 'caught' }),
  Object.freeze({ t: 'There is {thing} in my garden now. Come and see it when you are passing.', gaps: Object.freeze(['thing']), k: 'garden' }),
  Object.freeze({ t: 'I went {place} today, and came home {feel}.', gaps: Object.freeze(['place', 'feel']), k: 'went' }),
  Object.freeze({ t: 'Today I am {feel}. I found {thing}, and it made my day.', gaps: Object.freeze(['feel', 'thing']), k: 'day' }),
  Object.freeze({ t: 'A question for you: have you ever seen {thing} {place}?', gaps: Object.freeze(['thing', 'place']), k: 'ask' }),
  Object.freeze({ t: 'I have been thinking about going {place}. Shall we go one day?', gaps: Object.freeze(['place']), k: 'think' }),
  Object.freeze({ t: 'Thank you for being a good neighbour. I am {feel}, and I wanted you to know.', gaps: Object.freeze(['feel']), k: 'thanks' }),
]);
// the word tiles: append only. [kind, words, what you need to have done for it to be offered, what it is (for who likes it)]
const _p1T = (kind, w, gate, cat) => Object.freeze({ kind, w, gate, cat: cat || '' });
const P1_TILES = Object.freeze([
  _p1T('catch', 'a fish', 'fish:*', 'water'), _p1T('catch', 'a minnow', 'fish:minnow', 'water'), _p1T('catch', 'a stickleback', 'fish:stickleback', 'water'), _p1T('catch', 'a roach', 'fish:roach', 'water'),
  _p1T('catch', 'a perch', 'fish:perch', 'water'), _p1T('catch', 'a rudd', 'fish:rudd', 'water'), _p1T('catch', 'a bream', 'fish:bream', 'water'), _p1T('catch', 'a chub', 'fish:chub', 'water'),
  _p1T('catch', 'a carp', 'fish:carp', 'water'), _p1T('catch', 'a tench', 'fish:tench', 'water'), _p1T('catch', 'a barbel', 'fish:barbel', 'water'), _p1T('catch', 'a brown trout', 'fish:brown-trout', 'water'),
  _p1T('catch', 'an eel', 'fish:eel', 'water'), _p1T('catch', 'a grayling', 'fish:grayling', 'water'), _p1T('catch', 'a pike', 'fish:pike', 'big'), _p1T('catch', 'a zander', 'fish:zander', 'big'),
  _p1T('catch', 'a catfish', 'fish:catfish', 'big'), _p1T('catch', 'a dace', 'fish:dace', 'water'), _p1T('catch', 'a salmon', 'fish:atlantic-salmon', 'big'), _p1T('catch', 'an arctic char', 'fish:arctic-char', 'water'),
  _p1T('catch', 'a butterfly', 'bug:butterfly', 'flowers'), _p1T('catch', 'a moth', 'bug:moth', 'night'), _p1T('catch', 'a beetle', 'bug:beetle', 'bugs'), _p1T('catch', 'a bumblebee', 'bug:bee', 'flowers'),
  _p1T('catch', 'a dragonfly', 'bug:dragonfly', 'water'), _p1T('catch', 'a snail', 'bug:snail', 'slow'), _p1T('catch', 'a ladybird', 'bug:ladybird', 'bugs'),
  _p1T('thing', 'a shell', 'td:shell', 'sea'), _p1T('thing', 'some sea glass', 'td:glass', 'sea'), _p1T('thing', 'a bit of driftwood', 'td:wood', 'sea'), _p1T('thing', 'a smooth stone', 'td:stone', 'under'),
  _p1T('thing', 'a holey stone', 'td:pebble-holed', 'under'), _p1T('thing', 'a fossil', 'fos:*', 'under'), _p1T('thing', 'an old coin', 'cur:farthing', 'under'), _p1T('thing', 'a little bell', 'cur:bell', 'odd'),
  _p1T('thing', 'a horseshoe', 'cur:horseshoe', 'under'), _p1T('thing', 'a clay pipe', 'cur:clay-pipe', 'under'), _p1T('thing', 'an arrowhead', 'cur:arrowhead', 'under'), _p1T('thing', 'a polished stone', 'ts:*', 'under'),
  _p1T('thing', 'a piece of Fleetstone', 'ts:fleetstone', 'under'), _p1T('thing', 'a river pebble', 'pb:*', 'water'), _p1T('thing', 'a teacup up a tree', 'odd:teacup', 'odd'), _p1T('thing', 'a boot on a roof', 'odd:boot', 'odd'),
  _p1T('thing', 'a rubber duck', 'odd:duck', 'odd'), _p1T('thing', 'a hedgehog in my boots', 'door:boots', 'woods'), _p1T('thing', 'a jar of honey', 'door:honey', 'flowers'), _p1T('thing', 'a feather', 'door:feather', 'woods'),
  _p1T('thing', 'a four-leaf clover', 'clover', 'garden'), _p1T('thing', 'a ripe apple', 'crop:apple', 'garden'), _p1T('thing', 'a sunflower', 'crop:sunflower', 'flowers'), _p1T('thing', 'a pumpkin', 'crop:pumpkin', 'garden'),
  _p1T('thing', 'a robin', 'always', 'woods'), _p1T('thing', 'a rainbow', 'always', 'sky'), _p1T('thing', 'a frog', 'always', 'frogs'), _p1T('thing', 'a very big snail', 'always', 'slow'),
  _p1T('thing', 'the first frost', 'winter', 'sky'), _p1T('thing', 'a conker', 'autumn', 'woods'), _p1T('thing', 'a shooting star', 'night', 'night'),
  _p1T('place', 'by the river', 'always', 'water'), _p1T('place', 'at the mill', 'always', 'odd'), _p1T('place', 'on the beach', 'td:shell', 'sea'), _p1T('place', 'in the woods', 'always', 'woods'),
  _p1T('place', 'by the lake', 'always', 'water'), _p1T('place', 'in my garden', 'always', 'garden'), _p1T('place', 'at the falls', 'always', 'water'), _p1T('place', 'up on the fell', 'always', 'sky'),
  _p1T('place', 'in the village', 'always', 'odd'), _p1T('place', 'on the pier', 'always', 'water'), _p1T('place', 'in the orchard', 'always', 'flowers'), _p1T('place', 'under the old oak', 'always', 'woods'),
  _p1T('place', 'by the pond', 'always', 'frogs'), _p1T('place', 'at the museum', 'museum', 'under'), _p1T('place', 'in the rock pools', 'td:shell', 'sea'), _p1T('place', 'at the post box', 'always', 'slow'),
  _p1T('feel', 'very happy', 'always', 'up'), _p1T('feel', 'a bit muddy', 'always', 'wet'), _p1T('feel', 'over the moon', 'always', 'up'), _p1T('feel', 'quite sleepy', 'always', 'tired'),
  _p1T('feel', 'very proud', 'always', 'up'), _p1T('feel', 'soaked through', 'always', 'wet'), _p1T('feel', 'pleased as punch', 'always', 'up'), _p1T('feel', 'a little lonely', 'always', 'low'),
  _p1T('feel', 'full of cake', 'always', 'tired'), _p1T('feel', 'tired but happy', 'always', 'tired'), _p1T('feel', 'all of a flutter', 'always', 'up'), _p1T('feel', 'as calm as a pond', 'always', 'tired'),
]);
// what may be tucked in a letter to a friend: append only (the number goes on the wire)
const P1_TUCKS = Object.freeze([
  ...['river', 'agate', 'fossil-shell', 'rose-quartz', 'gold-vein', 'fleetstone'].map(id => 'ts:' + id), 'pb:river',
  ...['cockle', 'cockle-pink', 'whelk', 'whelk-white', 'limpet', 'limpet-blue', 'mussel', 'razor', 'periwinkle', 'periwinkle-yellow', 'periwinkle-orange', 'topshell', 'topshell-grey', 'scallop', 'scallop-queen', 'scallop-white', 'tellin', 'tellin-gold', 'oyster', 'cowrie', 'cowrie-spotted', 'auger', 'necklace', 'slipper', 'trough', 'otter-shell', 'urchin', 'sand-dollar', 'cuttlebone', 'mermaid-purse', 'crab-shell', 'glass-green', 'glass-brown', 'glass-clear', 'glass-blue', 'glass-red', 'driftwood', 'driftwood-twist', 'driftwood-knot', 'driftwood-root', 'slate', 'pebble-banded', 'pebble-green', 'pebble-holed'].map(id => 'sh:' + id),
  ...['daisy', 'tulip', 'daffodil', 'sunflower', 'lavender', 'poppy', 'cornflower', 'marigold', 'pansy', 'snowdrop', 'crocus', 'bluebell', 'foxglove', 'sweet-pea', 'cosmos', 'forget-me-not', 'primrose'].map(id => 'seed:' + id),
]);
/* ---------- the folk's replies, in their own voices ---------- */
// likes: what they love hearing about (a tile's `cat`); tuck: the kinds of thing they love to find in an envelope; love / meh: about your
// thing ({x} is it, {X} with a capital); place: about a place; feel: an answer to how you are; gift / best: what is in their envelope
const P1_REPLY = Object.freeze({
  tam: { hi: 'Dear neighbour,', sign: 'Tam (below)', likes: ['under'], tuck: ['ts', 'pb', 'fos', 'cur'], love: ['{X}! Now that is something. Things that come out of the ground are the best kind of thing. I have said this before and I will say it again.', 'You found {x}. Good. Was it dirty? The good ones are always dirty first.'], meh: ['{X}. That is an above-ground sort of thing. Each to their own.', '{X}. I see. I would have dug for something, but I am me.'], place: 'I have been under {p}. Most places have an under, if you look.', feel: { up: 'Good. Pleased for you. Do not let it go to your head: heads are for keeping things in.', wet: 'Mud is only ground that has had a drink. Nothing to worry about.', tired: 'A burrow is the best place to sleep. I am not offering mine.', low: 'I am often a little lonely. Then I dig, and it helps. You could dig.' }, tuckLove: 'And you sent {k}! That is on my shelf now, with my best stones. It looks at home.', tuckMeh: 'Thank you for {k}. That is somewhere safe now. I will remember where, probably.', gift: { 'mat:stone': 1 }, best: { 'mat:stone': 2, 'ts:river': 1 }, deco: 'stone-frog' },
  pip: { hi: 'Hello hello!', sign: 'Pip', likes: ['water', 'big', 'sea'], tuck: ['sh', 'pb', 'fish'], love: ['{X}!!! I am so jealous I fell in the river. On purpose, but still.', '{X}! You are getting good at this. Soon you will be nearly as good as me.'], meh: ['{X}. That is nice. It is not a fish, but it is nice.', '{X}, well done! Next time, a fish.'], place: '{P}! I swim past there all the time. Wave next time.', feel: { up: 'That is the best news. I did a somersault.', wet: 'Wet is the best way to be! Everyone should be wet more.', tired: 'Have a nap on a warm rock. That is what I do. Then a swim.', low: 'Come down to the river and we will skim stones until you feel better. It always works.' }, tuckLove: 'You sent {k}! That is tied to my raft now, for luck.', tuckMeh: 'Thank you for {k}! I will try not to drop that in the river.', gift: { 'pb:river': 1, 'seed:cornflower': 1 }, best: { 'pb:river': 2, fertiliser: 1 }, deco: 'bird-bath' },
  quince: { hi: 'Hello neighbour!', sign: 'Quince', likes: ['flowers', 'garden'], tuck: ['crop', 'bq', 'seed'], love: ['{X}! Oh, how lovely. I read your letter out loud to the bees, and they hummed.', '{X}! That is the nicest thing anyone has written to me all week.'], meh: ['{X}! Goodness. I would not know what to do with that, but you clearly do.', '{X}. How interesting! Is it pretty? Tell me it is pretty.'], place: '{P} is lovely this time of year. Every time of year, really.', feel: { up: 'I am so glad. Put a flower in a jar on your table: it makes a good day better.', wet: 'Take your boots off at the door! And then have a cup of something hot.', tired: 'Camomile tea, and bed early. That is the cure for everything.', low: 'Come round for a cup of tea any time. I mean that. The kettle is always on.' }, tuckLove: 'And you sent {k}! That is going in a jar on my windowsill, where everyone can see.', tuckMeh: 'Thank you for {k}! I shall find a nice place for that.', gift: { 'seed:sweet-pea': 1, 'seed:daisy': 1 }, best: { honey: 1, 'seed:lavender': 2 }, deco: 'hanging-basket' },
  bramble: { hi: 'Re: your letter.', sign: 'B.', likes: ['odd', 'under'], tuck: ['cur', 'ts'], love: ['{X}. I have made a note of it. Then I made a note of the note. It is that sort of find.', '{X}. Out of place, and found by you. I approve of both.'], meh: ['{X}. Noted.', '{X}. I have written it in my book under “Other”.'], place: '{P}: I have it on my map. My map is better than {p}, but only slightly.', feel: { up: 'Good. Keep it up. Write it down, so you remember how.', wet: 'Wipe your feet.', tired: 'Sleep. Then make a list. In that order.', low: 'Everyone is, now and then. I am, on Thursdays. It passes.' }, tuckLove: 'You sent {k}. That has been labelled and put in my cabinet. It has a number.', tuckMeh: 'You sent {k}. I am not sure what that is for. It is in a drawer marked “Unsure”.', gift: { 'mat:timber': 1 }, best: { 'mat:timber': 2, c: 10 }, deco: 'dc-milk-churns' },
  thistle: { hi: 'Dear,', sign: 'Mother Thistle', likes: ['frogs', 'sea', 'garden'], tuck: ['sh', 'crop', 'seed'], love: ['{X}! Oh, I do love to hear it. I told the frogs, and they were very impressed, in their way.', '{X}. That has warmed me right through, dear. Better than soup, and I make good soup.'], meh: ['{X}! Well I never. You do find things.', '{X}. Fancy that. You must show me one day.'], place: '{P}, was it? I used to go {p} when I was a young hedgehog. It has not changed a bit, I expect.', feel: { up: 'That is what I like to hear. A happy gardener grows happy things.', wet: 'Get yourself dry, dear, and something warm inside you. Soup, ideally.', tired: 'Early to bed. I mean it. I shall know if you have not.', low: 'Never you mind, dear. There is always somebody who is glad you are here. I am, for one.' }, tuckLove: 'And you sent {k}! That is going on the mantelpiece, next to the clock.', tuckMeh: 'Thank you for {k}, dear. I shall find a use for that. I always do.', gift: { 'seed:marigold': 2 }, best: { fertiliser: 2, 'seed:marigold': 2 }, deco: 'dc-shell-pile' },
  wick: { hi: 'Good evening.', sign: 'Wick', likes: ['night', 'sky'], tuck: ['ts', 'cur'], love: ['{X}. Hm. That is the kind of thing worth staying up for.', '{X}. I read your letter by moonlight. It seemed right.'], meh: ['{X}. A daytime sort of thing. I was asleep.', '{X}. Fine. Was there a moon? There should have been a moon.'], place: '{P} is best after dark. Everywhere is. Try it.', feel: { up: 'Good. Hold on to it. It will be useful in the long nights.', wet: 'Owls do not mind the rain. Owls mind very little.', tired: 'Sleep in the day. It is what I do. It is underrated.', low: 'Look up tonight. The stars are lonely too, and they manage.' }, tuckLove: 'And you sent {k}. That shines. It is where the moon can find it now.', tuckMeh: 'Thank you for {k}. That is in my hollow now. It is very full in there.', gift: { c: 8 }, best: { 'ts:rose-quartz': 1, c: 10 }, deco: 'gazing-ball' },
  hollin: { hi: '…', sign: 'Hollin', likes: ['woods', 'bugs'], tuck: ['seed', 'crop', 'pb'], love: ['{X}. Good. The woods know.', '{X}. I saw one too. We were both quiet about it.'], meh: ['{X}. Hm.', '{X}. Not a woods thing. Still good.'], place: '{P}. I go there at dawn, when it is empty.', feel: { up: 'Good.', wet: 'Rain is good for the moss.', tired: 'Rest under a tree. They do not mind.', low: 'Walk in the woods. You will not be alone there.' }, tuckLove: 'You sent {k}. That is in the woods now, where the light comes through.', tuckMeh: 'Thank you for {k}.', gift: { 'mat:timber': 1 }, best: { 'mat:timber': 2, 'seed:bluebell': 1 }, deco: 'log-pile' },
  angler: { hi: 'Ahoy.', sign: 'The old angler', likes: ['big', 'water'], tuck: ['fish', 'sh'], love: ['{X}, eh? Now you are talking. Was it big? Tell me it was big.', '{X}! I caught one of those in ’62. Bigger. Probably.'], meh: ['{X}. Hm. Not a fish, is it.', '{X}. That will not feed anyone. Still, well done.'], place: '{P}? There is a good spot there, if you know where to look. I am not saying where.', feel: { up: 'Good. That is the feeling of a fish on the line. Keep hold of it.', wet: 'A fisherman is always wet. You are learning.', tired: 'Patience is mostly sitting down. Rest your legs.', low: 'Come and sit on the pier. Nobody talks there. It is very good for you.' }, tuckLove: 'You sent {k}. That is hanging by my door now, for luck. Fish like luck.', tuckMeh: 'Thank you for {k}. Can I use that for bait? I shall try.', gift: { c: 10 }, best: { c: 25 }, deco: 'dc-buoy' },
  perpetua: { hi: 'Your letter came. Eventually.', sign: 'Perpetua, Post', likes: ['slow', 'garden'], tuck: ['crop', 'seed'], love: ['{X}. Nobody rushed, I hope. The best things come slowly.', '{X}. I read it twice. Slowly.'], meh: ['{X}. That sounds fast. I do not do fast.', '{X}. Noted, at my own speed.'], place: '{P}. I went there once. It took me a week. Worth it.', feel: { up: 'Good. Do not hurry it.', wet: 'Damp is ideal, frankly.', tired: 'Rest. I do, between each of my steps.', low: 'I carry everyone’s letters. Nobody is as alone as they think.' }, tuckLove: 'You sent {k}! I ate that. Very slowly. Thank you.', tuckMeh: 'Thank you for {k}. That is in my satchel, which is now heavier.', gift: { 'seed:lettuce': 1, fertiliser: 1 }, best: { fertiliser: 2, 'seed:lettuce': 2 }, deco: 'old-watering-can' },
});
const P1_LT_HINTS = Object.freeze(['P.S. If you are looking for something odd today, look up.', 'P.S. River pebbles shine best on the lip of a brook, early.', 'P.S. The wind is good for chimes on a grey day.', 'P.S. Somebody has been leaving things on doorsteps. I name no names.', 'P.S. There is a drawer in the museum waiting for a blue-green stone.']);
const _P1LT_ECHO = Object.freeze({ found: 'So you found {x} {p}.', caught: 'You caught {x}!', garden: '{X} in your garden now!', went: 'So you went {p}.', day: '{X} made your day.', ask: 'Have I ever seen {x} {p}? ', think: 'Going {p}? Yes, one day.', thanks: 'Thank you for your letter.' });

/* ---------- what you have done: which tiles are offered ---------- */
function _p1ltBugKind(id) { const s = String(id); return /moth/.test(s) ? 'moth' : /ladybird/.test(s) ? 'ladybird' : /beetle|weevil|chafer/.test(s) ? 'beetle' : /bee\b|bumblebee|honeybee|-bee/.test(s) ? 'bee' : /dragonfly|damselfly|darter|hawker|chaser|demoiselle/.test(s) ? 'dragonfly' : /snail|slug/.test(s) ? 'snail' : /white|admiral|brown|heath|blue|peacock|tortoiseshell|fritillary|skipper|comma|brimstone|tip|butterfly|painted|ringlet|hairstreak|swallowtail/.test(s) ? 'butterfly' : 'other'; }
function _p1ltFacts() { const g = _gdG(), m = gardenHere(); return { fl: g.fl || {}, bl: g.bl || {}, disc: g.disc || {}, wd: g.wd || {}, season: m.season, tod: m.tod, mu: g.mu && typeof g.mu === 'object' ? Object.keys(g.mu).length : 0 }; }
function _p1ltHas(gate, F) {
  if (gate === 'always') return true;
  if (gate === 'winter' || gate === 'autumn') return F.season === gate;
  if (gate === 'night') return !!F.wd['ad.star'] || Object.keys(F.wd).some(k => k.startsWith('st.')) || F.tod === 'night';
  if (gate === 'museum') return F.mu > 0;
  if (gate === 'clover') return p1Has('clover') > 0 || !!F.disc.clover || !!F.disc['four-leaf-clover'];
  const i = gate.indexOf(':'), k = gate.slice(0, i), id = gate.slice(i + 1);
  try {
    switch (k) {
      case 'fish': return id === '*' ? Object.keys(F.fl).length > 0 : !!F.fl[id];
      case 'bug': return Object.keys(F.bl).some(b => _p1ltBugKind(b) === id);
      case 'td': return ['shell', 'glass', 'wood', 'stone'].includes(id) ? GARDEN_SHORE_FINDS.some(f => f.what === id && F.disc['td.' + f.id]) : !!F.disc['td.' + id];
      case 'fos': return GP_FOSSILS.some(Fo => Fo.parts.some(P => p1Has(`fos:${Fo.id}-${P[0]}`) > 0));
      case 'cur': return p1Has('cur:' + id) > 0;
      case 'ts': return id === '*' ? P1_TUMBLE.some(r => F.wd['p1.tsk.' + r.id]) : !!F.wd['p1.tsk.' + id];
      case 'pb': return !!F.wd['p1.tb.want'];
      case 'odd': return !!F.wd['p1.oddk.' + id];
      case 'door': return !!F.wd['p1.dk.' + id];
      case 'crop': return !!F.disc[id] || p1Has('crop:' + id) > 0;
    }
  } catch (e) { return false; }
  return false;
}
function _p1ltTiles(kind, F) { const out = []; P1_TILES.forEach((T, i) => { if ((T.kind === kind || kind === 'thing' && T.kind === 'catch') && _p1ltHas(T.gate, F)) out.push(i); }); return out; }
/** The letter's words: the card with its gaps filled ({who} the one it is to). */
function p1LetterText(card, tiles, who) {
  const C = P1_CARDS[card]; if (!C) return '';
  let j = 0; const body = C.t.replace(/\{(thing|catch|place|feel)\}/g, () => { const T = P1_TILES[tiles[j++]]; return T ? T.w : '…'; });
  return `Dear ${who},\n${body}`;
}
/* ---------- writing one ---------- */
function _p1ltFolkMet() {
  const W = _gdG().wd, out = [];
  for (const id of Object.keys(P1_REPLY)) { if (!W['fv.' + id] && id !== 'perpetua') continue; const row = typeof VALE_FOLK_ROW !== 'undefined' ? VALE_FOLK_ROW.get(id) : null; out.push({ id, name: row ? row.name : id, cast: row ? row.cast : id }); }
  return out;
}
function _p1ltTuckable(toFriend) {
  return p1PocketList((item, kind, id) => {
    if (toFriend) return P1_TUCKS.includes(item);
    if (kind === 'sh' || kind === 'pb' || kind === 'ts' || kind === 'seed' || kind === 'bq') return true;
    if (kind === 'crop') { const p = typeof gardenPlant === 'function' ? gardenPlant(id) : null; return !!p && (p.cat === 'flower' || p.cat === 'wild'); }
    return false;
  }, 18);
}
const _p1lt = { st: null };
function _p1ltEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
/** The writing desk: who, the card, the tiles for each gap, what to tuck in. at: where you are writing (a post box, your mailbox). */
function p1LetterOpen(at) {
  if (typeof openDialog !== 'function') return;
  const F = _p1ltFacts(), folk = _p1ltFolkMet(), friends = typeof gtgFriendList === 'function' ? gtgFriendList() : [];
  const today = _gdToday(), visitName = p1Visiting() && typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : '';
  const S = _p1lt.st = { to: null, card: 0, tiles: [], gap: 0, tuck: '' };
  const wrote = (who) => p1Get('lw.' + who, '') === today, wroteF = (fid) => !!p1Get('lf.' + fid + '.' + p1DayNum(today), null);
  openDialog({ title: 'Write a letter', width: 560, className: 'gd-popup p1-desk', body(el, close) {
    const draw = () => {
      const fk = document.activeElement && el.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : '';   // (keyboard: the same button keeps the focus after a redraw)
      el.textContent = '';
      // who to
      el.appendChild(_p1ltEl('div', 'p1-desk-h', 'Who is it to?'));
      const who = el.appendChild(_p1ltEl('div', 'p1-desk-row'));
      for (const f of folk) { const b = who.appendChild(_p1ltEl('button', 'btn btn-sm p1-desk-who' + (S.to && S.to.id === f.id ? ' is-on' : ''), f.name)); b.type = 'button'; b.setAttribute('data-k', 'who:' + f.id); b.disabled = wrote(f.id); if (b.disabled) b.title = 'One letter to each of the folk a day'; b.onclick = () => { S.to = { id: f.id, name: f.name, folk: true }; S.tuck = ''; draw(); }; }
      for (const f of visitName ? [] : friends) { const b = who.appendChild(_p1ltEl('button', 'btn btn-sm p1-desk-who is-friend' + (S.to && S.to.fid === f.id ? ' is-on' : ''), f.name)); b.type = 'button'; b.setAttribute('data-k', 'friend:' + f.id); b.disabled = wroteF(f.id); if (b.disabled) b.title = 'One letter to each friend a day'; b.onclick = () => { S.to = { fid: f.id, name: f.name }; if (S.tuck && !P1_TUCKS.includes(S.tuck)) S.tuck = ''; draw(); }; }
      if (!folk.length && !friends.length) who.appendChild(_p1ltEl('p', 'muted', 'You have not met anyone to write to yet. The vale’s folk come by in their own time.'));
      // the card
      el.appendChild(_p1ltEl('div', 'p1-desk-h', 'Which card?'));
      const cards = el.appendChild(_p1ltEl('div', 'p1-desk-cards'));
      P1_CARDS.forEach((C, i) => { const b = cards.appendChild(_p1ltEl('button', 'p1-desk-card' + (S.card === i ? ' is-on' : ''), C.t.replace(/\{[a-z]+\}/g, '___'))); b.type = 'button'; b.setAttribute('data-k', 'card:' + i); b.onclick = () => { S.card = i; S.tiles = []; S.gap = 0; draw(); }; });
      // the letter, its gaps
      const C = P1_CARDS[S.card], paper = el.appendChild(_p1ltEl('div', 'p1-desk-paper'));
      paper.appendChild(_p1ltEl('p', 'p1-desk-dear', `Dear ${S.to ? S.to.name : '…'},`));
      const line = paper.appendChild(_p1ltEl('p', 'p1-desk-line')); let gi = 0;
      for (const part of C.t.split(/(\{[a-z]+\})/)) {
        const m = /^\{([a-z]+)\}$/.exec(part); if (!m) { line.appendChild(document.createTextNode(part)); continue; }
        const k = gi++, T = P1_TILES[S.tiles[k]], b = line.appendChild(_p1ltEl('button', 'p1-desk-gap' + (S.gap === k ? ' is-on' : '') + (T ? ' is-set' : ''), T ? T.w : { thing: 'something', catch: 'a catch', place: 'somewhere', feel: 'how I feel' }[m[1]])); b.type = 'button'; b.setAttribute('data-k', 'gap:' + k); b.onclick = () => { S.gap = k; draw(); };
      }
      // the tiles for the gap you are filling
      const kind = C.gaps[S.gap] || C.gaps[0], ids = _p1ltTiles(kind, F), tiles = el.appendChild(_p1ltEl('div', 'p1-desk-tiles'));
      if (!ids.length) tiles.appendChild(_p1ltEl('p', 'muted', kind === 'catch' ? 'Catch something first: a fish, or a bug in your net.' : 'Nothing for this yet: go and find something.'));
      for (const i of ids) { const b = tiles.appendChild(_p1ltEl('button', 'p1-desk-tile' + (S.tiles[S.gap] === i ? ' is-on' : ''), P1_TILES[i].w)); b.type = 'button'; b.setAttribute('data-k', 'tile:' + i); b.onclick = () => { S.tiles[S.gap] = i; if (S.gap < C.gaps.length - 1 && S.tiles[S.gap + 1] == null) S.gap++; draw(); }; }
      // a find tucked in
      el.appendChild(_p1ltEl('div', 'p1-desk-h', 'Tuck something in? (it leaves your pockets)'));
      const tk = el.appendChild(_p1ltEl('div', 'p1-desk-row p1-desk-tucks'));
      const none = tk.appendChild(_p1ltEl('button', 'btn btn-sm' + (!S.tuck ? ' is-on' : ''), 'Nothing')); none.type = 'button'; none.setAttribute('data-k', 'none'); none.onclick = () => { S.tuck = ''; draw(); };
      for (const it of _p1ltTuckable(!!(S.to && S.to.fid)).slice(0, 12)) { const b = tk.appendChild(_p1ltEl('button', 'wd-give-b p1-give-b' + (S.tuck === it.item ? ' is-on' : ''))); b.type = 'button'; b.setAttribute('data-k', 'tuck:' + it.item); b.title = it.name; b.setAttribute('aria-label', 'Tuck in ' + it.name); b.innerHTML = p1ItemSvg(it.item, 28); b.onclick = () => { S.tuck = S.tuck === it.item ? '' : it.item; draw(); }; }
      const ready = !!S.to && C.gaps.every((g, k) => S.tiles[k] != null);
      const foot = el.appendChild(_p1ltEl('div', 'p1-desk-foot'));
      const post = foot.appendChild(_p1ltEl('button', 'btn btn-primary', 'Post it')); post.type = 'button'; post.disabled = !ready;
      post.onclick = () => { if (_p1ltPost(S, visitName)) close(); };
      const shut = foot.appendChild(_p1ltEl('button', 'btn btn-ghost', 'Not now')); shut.type = 'button'; shut.onclick = () => close();
      if (!ready) foot.appendChild(_p1ltEl('span', 'muted p1-desk-why', !S.to ? 'Choose who it is to.' : 'Fill in the gaps from the words below.'));
      if (fk) { const b = [...el.querySelectorAll('[data-k]')].find(x => x.getAttribute('data-k') === fk); if (b && !b.disabled) { try { b.focus({ preventScroll: true }); } catch (e) { /* only focus */ } } }
    };
    draw();
  } });
  void at;
}
function _p1ltPost(S, visitName) {
  const C = P1_CARDS[S.card]; if (!S.to || !C || !C.gaps.every((g, k) => S.tiles[k] != null)) return false;
  if (S.tuck && p1Has(S.tuck) < 1) S.tuck = '';
  const today = _gdToday(), dn = p1DayNum(today), tiles = C.gaps.map((g, k) => S.tiles[k]);
  if (S.to.folk) {
    if (p1Get('lw.' + S.to.id, '') === today) return false;
    const id = _gdUid('l').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(-10), due = (typeof Clock !== 'undefined' && Clock.addDays) ? Clock.addDays(today, 1 + p1Hash('p1ltdue|' + id) % 2) : today;
    const rec = { w: S.to.id, d: today, due, c: S.card, t: tiles, k: S.tuck || '', v: visitName || '', r: '' };
    p1Move(S.tuck ? { [S.tuck]: -1 } : {}, 'Letter posted', { wd: ['ls.' + id, 'lw.' + S.to.id], before: () => { const W = _gdG().wd; W['p1.ls.' + id] = rec; W['p1.lw.' + S.to.id] = today; } });
    _p1ltTidy();
  } else {
    const fid = S.to.fid; if (!fid || p1Get('lf.' + fid + '.' + dn, null)) return false;
    const tk = S.tuck ? P1_TUCKS.indexOf(S.tuck) : -1, row = [S.card, tiles[0] ?? P1LT.none, tiles[1] ?? P1LT.none, tiles[2] ?? P1LT.none, tk >= 0 ? tk : P1LT.none];
    p1Move(tk >= 0 ? { [S.tuck]: -1 } : {}, 'Letter posted', { wd: ['lf.' + fid + '.' + dn], before: () => { _gdG().wd['p1.lf.' + fid + '.' + dn] = row; } });
    p1Snap();
  }
  p1Tone([523, 659, 784], { len: .16, gap: .1, vol: .04 });
  const art = typeof gardenCastSvg === 'function' ? gardenCastSvg('perpetua') : '';
  setTimeout(() => { try { wdTalk({ name: 'Perpetua', art, lines: [S.to.fid ? `“For ${S.to.name}? I’ll take it. It goes by the friends’ post, which is faster than me. Not that I mind.”` : '“I’ll take it. Don’t expect miracles.”', S.to.fid ? `${S.to.name} will find it in their mailbox tomorrow.` : `${S.to.name} will write back in a day or two. Watch your post.`], actions: [], at: { x: _gw.px, y: _gw.py }, bye: 'Thank you' }); } catch (e) { p1Say('Perpetua takes your letter: “I’ll take it. Don’t expect miracles.”', { icon: 'mail' }); } }, 120);
  return true;
}
function _p1ltTidy() {
  const W = _gdG().wd, keys = Object.keys(W).filter(k => k.startsWith('p1.ls.')).sort((a, b) => String((W[a] || {}).d || '').localeCompare(String((W[b] || {}).d || '')));
  for (const k of keys.slice(0, Math.max(0, keys.length - P1LT.keep))) if (W[k] && W[k].r) delete W[k];
  const dn = p1DayNum(_gdToday());
  for (const k of Object.keys(W)) if (k.startsWith('p1.lf.') && Number(k.split('.').pop()) < dn - 9 || k.startsWith('p1.lr.') && Number(k.split('.').pop()) < dn - 40) delete W[k];   // (what you sent: a week on the wire; what came: kept for the mailbox's list)
}
/* ---------- the reply ---------- */
function _p1ltCap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function _p1ltReply(id, rec) {
  const R = P1_REPLY[rec.w]; if (!R) return null;
  const C = P1_CARDS[rec.c] || P1_CARDS[0], T = rec.t.map(i => P1_TILES[i]).filter(Boolean), h = p1Hash('p1re|' + id);
  const thing = T.find(x => x.kind === 'thing' || x.kind === 'catch'), place = T.find(x => x.kind === 'place'), feel = T.find(x => x.kind === 'feel');
  const fill = (s) => s.replace(/\{x\}/g, thing ? thing.w : 'that').replace(/\{X\}/g, _p1ltCap(thing ? thing.w : 'That')).replace(/\{p\}/g, place ? place.w : 'there').replace(/\{P\}/g, _p1ltCap(place ? place.w : 'There'));
  const lines = [R.hi];
  let mid = fill(_P1LT_ECHO[C.k] || '');
  // (when the first line has named your thing already, their opinion does not name it again: "You caught a pike! A pike!" said it twice)
  const once = (s) => { if (!/\{[xX]\}/.test(_P1LT_ECHO[C.k] || '') && C.k !== 'ask') return s; const t = s.replace(/^\{X\}[.!,]*\s*/, ''); return t === s ? s : _p1ltCap(t); };
  if (thing) { const love = R.likes.includes(thing.cat), L = love ? R.love : R.meh; mid += (mid ? ' ' : '') + fill(once(L[h % L.length])); if (C.k === 'ask') mid = fill(love ? 'Have I ever seen {x} {p}? Once, and I have never forgotten it. ' : 'Have I ever seen {x} {p}? No. But I shall keep an eye out now. ') + fill(once(L[h % L.length])); }
  else if (place) mid += (mid ? ' ' : '') + fill(R.place);
  if (mid) lines.push(mid.trim());
  if (feel && R.feel[feel.cat]) lines.push(R.feel[feel.cat]);
  let gift = Object.assign({}, R.gift), better = false;
  if (rec.k) {
    const kind = rec.k.slice(0, rec.k.indexOf(':')), love = R.tuck.includes(kind), nm = p1ItemA(rec.k);
    lines.push((love ? R.tuckLove : R.tuckMeh).replace('{k}', nm));
    if (love) { better = true; gift = Object.assign({}, R.best); if (h % 4 === 0 && R.deco && typeof gardenDecor === 'function' && gardenDecor(R.deco)) { gift['decor:' + R.deco] = 1; lines.push(`P.S. I have put in ${p1A(gardenDecor(R.deco).name)} for your garden. It was cluttering mine.`); } }
  }
  if (!better && h % 5 === 0) lines.push(P1_LT_HINTS[(h >>> 4) % P1_LT_HINTS.length]);
  const coins = gift.c || 0; delete gift.c;
  for (const it of Object.keys(gift)) { if (it.startsWith('seed:') && typeof gardenPlant === 'function' && !gardenPlant(it.slice(5))) delete gift[it]; if (it.startsWith('decor:') && typeof gardenDecor === 'function' && !gardenDecor(it.slice(6))) delete gift[it]; }
  const row = typeof VALE_FOLK_ROW !== 'undefined' ? VALE_FOLK_ROW.get(rec.w) : null, name = row ? row.name : rec.w;
  return { from: name + (rec.v ? ` (from ${rec.v}’s vale)` : ''), sign: R.sign + (rec.v ? `, from ${rec.v}’s vale` : ''), text: lines, gift, coins };
}
/** Replies come when they are due: into your mailbox, or, with no home yet, held at the post box. Your own garden only. */
function _p1ltDue() {
  if (p1Visiting()) return;
  const now = performance.now(); if (now - (_p1lt.dueAt || 0) < 4000) return; _p1lt.dueAt = now;   // (a look every few seconds is plenty)
  _p1ltCoins();
  const W = _gdG().wd, today = _gdToday(), home = typeof _p1dsHome === 'function' && _p1dsHome();
  for (const [k, rec] of Object.entries(W)) {
    if (!k.startsWith('p1.ls.') || !rec || rec.r || rec.h || !rec.due || rec.due > today) continue;
    const id = k.slice(6);
    if (home) { if (p1MailDrop('p1-re-' + id)) { rec.r = today; if (!W['p1.lk.' + rec.w]) W['p1.lk.' + rec.w] = today; _wdSave(); } }
    else { rec.h = 1; _wdSave(); }
    try { if (typeof wdAmbient === 'function') wdAmbient(home ? `A letter in your mailbox: ${((typeof VALE_FOLK_ROW !== 'undefined' && VALE_FOLK_ROW.get(rec.w)) || {}).name || 'somebody'} has written back.` : 'A letter waits for you at the post box.', 5000, 'post'); } catch (e) { /* only words */ }
  }
  _p1ltFriendsIn(home);
}
/** Friends' letters to you, from their snapshots (the pair mark only you two can tell): the next day, into your mailbox, the tuck once. */
function _p1ltFriendsIn(home) {
  const now = performance.now(); if (now - (_p1lt.inAt || 0) < 10000) return; _p1lt.inAt = now;
  let d = null; try { d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; } catch (e) { d = null; }
  if (!d || !d.gardens || typeof _gscFriendList !== 'function' || typeof gtgPair !== 'function') return;
  const W = _gdG().wd, dnToday = p1DayNum(_gdToday());
  for (const f of _gscFriendList()) {
    const gd = d.gardens[f.id], P1 = gd && gd.snap && gd.snap.p1 ? gardenP1Clean(gd.snap.p1) : null; if (!P1 || !Array.isArray(P1.lt)) continue;
    const pair = gtgPair(f.id); if (!pair) continue;
    for (const r of P1.lt) {
      if (r[0] !== pair || r[1] >= dnToday || r[1] < dnToday - 8 || !P1_CARDS[r[2]]) continue;   // (a card this app does not know yet, from a newer one: it waits)
      const rk = 'p1.lr.' + f.id + '.' + r[1]; if (W[rk]) continue;
      W[rk] = { c: r[2], t: [r[3], r[4], r[5]].filter(x => x !== P1LT.none), k: r[6] !== P1LT.none ? (P1_TUCKS[r[6]] || '') : '', a: _gdToday(), f: f.id, h: home ? 0 : 1 };
      if (home) p1MailDrop(('p1-fl-' + pair + '-' + r[1]).slice(0, 43));
      _wdSave();
      try { if (typeof wdAmbient === 'function') wdAmbient(`A letter from ${typeof _gscFirst === 'function' ? _gscFirst(f.id) : 'a friend'}${home ? ' in your mailbox' : ' waits at the post box'}.`, 5000, 'post'); } catch (e) { /* only words */ }
    }
  }
}
function _p1ltMyName() { try { const me = window.Friends && Friends.me && Friends.me(); const n = me && (me.name || (me.profile && me.profile.name)); return n ? String(n).split(/\s+/)[0] : 'friend'; } catch (e) { return 'friend'; } }
function _p1ltFriendLetter(rec) {
  const who = typeof _gscFirst === 'function' ? _gscFirst(rec.f) : 'A friend';
  const text = p1LetterText(rec.c, rec.t, _p1ltMyName()).split('\n');
  if (rec.k) text.push(`Tucked in with it: ${p1ItemA(rec.k)}.`);
  return { from: who, sign: who, text, gift: rec.k ? { [rec.k]: 1 } : {} };
}
/** The mail rows for your mailbox (94-garden-house-5post.js reads and pays them as its own; what is in the envelope only while unread). */
function _p1ltMail(M, out) {
  const W = _gdG().wd;
  for (const [id, e] of Object.entries(M)) {
    if (!e || !e.a) continue;
    if (id.startsWith('p1-re-')) {
      const rec = W['p1.ls.' + id.slice(6)]; if (!rec) continue;
      const L = _p1ltReply(id.slice(6), rec); if (!L) continue;
      out.push(Object.assign({ id, a: e.a, r: e.r || '', from: L.from, sign: L.sign, text: L.coins ? L.text.concat([`(${L.coins} coins fall out of the envelope.)`]) : L.text }, e.r ? {} : { gift: L.gift }));
    } else if (id.startsWith('p1-fl-')) {
      const m = /^p1-fl-([a-z0-9]+)-(\d+)$/.exec(id); if (!m) continue;
      const rk = Object.keys(W).find(k => k.startsWith('p1.lr.') && k.endsWith('.' + m[2]) && W[k] && typeof gtgPair === 'function' && gtgPair(W[k].f) === m[1]); if (!rk) continue;
      const L = _p1ltFriendLetter(W[rk]);
      out.push(Object.assign({ id, a: e.a, r: e.r || '', from: L.from, sign: L.sign, text: L.text }, e.r ? {} : { gift: L.gift }));
    }
  }
}
/** The mailbox pays the items in an envelope as it is read; coins in a reply go in as a line of their own once it has been read. */
function _p1ltCoins() {
  const W = _gdG().wd, M = (_gdG().hs || {}).mail || {}, g = _gdG();
  for (const [k, rec] of Object.entries(W)) {
    if (!k.startsWith('p1.ls.') || !rec || !rec.r || rec.cp) continue;
    const id = k.slice(6), e = M['p1-re-' + id]; if (!e || !e.r) continue;
    const L = _p1ltReply(id, rec); rec.cp = 1;
    if (L && L.coins && !g.led['p1ltc.' + id]) g.led['p1ltc.' + id] = { d: _gdToday(), k: 'p1', n: 1, c: L.coins };
    _gdSaveQuiet();
  }
}
/** With no home yet: the letters held at the post box, read there (paid once, by their own ledger key). */
function _p1ltHeld() {
  const W = _gdG().wd, out = [];
  for (const [k, rec] of Object.entries(W)) {
    if (k.startsWith('p1.ls.') && rec && rec.h && !rec.r) out.push({ k, id: k.slice(6), rec, folk: true });
    if (k.startsWith('p1.lr.') && rec && rec.h && !rec.o) out.push({ k, rec, folk: false });
  }
  return out;
}
function _p1ltReadHeld(H) {
  const g = _gdG(), today = _gdToday();
  const L = H.folk ? _p1ltReply(H.id, H.rec) : _p1ltFriendLetter(H.rec); if (!L) return;
  const lk = 'p1lth.' + (H.folk ? H.id : H.k.slice(6)), gift = Object.assign({}, L.gift);
  let foot = '';
  if (!g.led[lk] && (Object.keys(gift).length || L.coins)) { g.led[lk] = { d: today, k: 'p1', n: 1, i: gift, ...(L.coins ? { c: L.coins } : {}) }; foot = 'In the envelope: ' + Object.entries(gift).map(([it, n]) => p1ItemWords(it, n)).concat(L.coins ? [L.coins + ' coins'] : []).join(', ') + '. It is in your pockets.'; }
  if (H.folk) { H.rec.r = today; H.rec.h = 0; if (!g.wd['p1.lk.' + H.rec.w]) g.wd['p1.lk.' + H.rec.w] = today; } else H.rec.o = today;
  _gdSaveQuiet();
  if (typeof wdPage === 'function') wdPage({ title: 'A letter from ' + L.from, text: L.text, sign: L.sign, foot }); else p1Say(L.text.join(' '), { icon: 'mail' });
}

/* ---------- where you write: any post box, and your own mailbox ---------- */
function _p1ltRows(px, py, out) {
  const boxes = p1KindThings('postbox');
  const b = p1Nearest(boxes, px, py, P1LT.reach);
  if (b) {
    out.push({ key: 'p1:write:' + b.id, src: 'p1:write:' + b.id, act: 'p1-write', words: 'Write a letter', x: b.x, y: b.y, promptY: b.y - 1.8, pri: .25, run: () => { p1LetterOpen(b); return true; } });
    if (!p1Visiting()) { const held = _p1ltHeld(); if (held.length) out.push({ key: 'p1:held:' + b.id, src: 'p1:held:' + b.id, act: 'p1-held', words: 'Collect your letter', x: b.x, y: b.y, promptY: b.y - 1.8, pri: .6, run: () => { _p1ltReadHeld(held[0]); return true; } }); }
  }
  // your own mailbox, by your door (where the house draws it)
  if (p1Visiting() || typeof gardenHouseMine !== 'function' || typeof _hsOutBox !== 'function') return;
  const H = gardenHouseMine(); if (!H || !H.moved) return;
  const B = _hsOutBox(H.id); if (!B) return;
  const W = GARDEN_WORLD, mx = (B.cx - B.w * .148) / W.cellW, my = (B.foot + 6 - W.sky) / W.cellH;
  if (Math.hypot(mx - px, (my - py) * 1.3) > 1.5) return;
  out.push({ key: 'p1:write:mailbox', src: 'p1:write:mailbox', act: 'p1-write', words: 'Write a letter', x: mx, y: my, promptY: my - 1.3, pri: .2, run: () => { p1LetterOpen(null); return true; } });
}

/* ---------- the Field Journal: letters back ---------- */
function _p1ltShelf(left) {
  const ids = Object.keys(P1_REPLY); if (!ids.some(id => p1Get('lk.' + id, '')) && !Object.keys(_gdG().wd).some(k => k.startsWith('p1.ls.'))) return;
  const h = left.appendChild(document.createElement('div')); h.className = 'gj-ptitle'; h.innerHTML = '<h3>Letters back</h3><i class="gj-hand">the vale writes to you, when you write first</i>';
  const shelf = left.appendChild(document.createElement('div')); shelf.className = 'gj-grid gj-shelf p1-shelf';
  for (const id of ids) {
    const day = p1Get('lk.' + id, ''), row = typeof VALE_FOLK_ROW !== 'undefined' ? VALE_FOLK_ROW.get(id) : null, c = shelf.appendChild(document.createElement('div'));
    c.className = 'gj-card' + (day ? ' is-caught' : ' is-unheard');
    c.innerHTML = `<span class="gj-cart${day ? '' : ' gj-sil'} p1-odd-art"><svg viewBox="-12 -13 24 16" aria-hidden="true"><path d="M-10 -10h20v12h-20z" fill="#f6efdc"/><path d="M-10 -10l10 7l10 -7" stroke="#c8b890" stroke-width="1" fill="none"/><circle cx="0" cy="-3.4" r="2.2" fill="#b8302a"/></svg></span>` + (day ? `<b>${esc(row ? row.name : id)}</b><small>${esc(typeof _gjDay === 'function' ? _gjDay(day) : day)}</small>` : '<b class="gj-q">? ? ?</b><small class="gj-clue">“Write first.”</small>');
  }
}
function _p1ltPen() { let n = 0; for (const id of Object.keys(P1_REPLY)) if (p1Get('lk.' + id, '')) n++; return n; }

/* ---------- the feature ---------- */
p1Feature({
  id: 'letter',
  tick() { try { _p1ltDue(); } catch (e) { _p1Err('letter due', e); } },
  rows(px, py, out) { _p1ltRows(px, py, out); },
  wire(o) {   // letters to friends, by pair mark: [pair, day, card, tile, tile, tile, tuck] (numbers and the mark only)
    if (p1Visiting() || typeof gtgPair !== 'function') return;
    const W = _gdG().wd, rows = [], cut = p1DayNum(_gdToday()) - 7;
    for (const [k, v] of Object.entries(W)) {
      if (!k.startsWith('p1.lf.') || !Array.isArray(v)) continue;
      const parts = k.split('.'), dn = Number(parts[parts.length - 1]), fid = parts.slice(2, -1).join('.'); if (!Number.isInteger(dn) || dn < cut) continue;
      const pair = gtgPair(fid); if (!pair) continue;
      rows.push([pair, dn].concat(v.slice(0, 5).map(n => Math.max(0, Math.min(999, n | 0)))));
    }
    rows.sort((a, b) => b[1] - a[1]);
    if (rows.length) o.lt = rows.slice(0, 3);
  },
  mail(M, out) { _p1ltMail(M, out); },
  facts(out) { out.p1Pen = _p1ltPen(); },
  shelf(left) { _p1ltShelf(left); },
});
