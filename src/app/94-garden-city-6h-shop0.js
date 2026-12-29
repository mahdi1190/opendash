/* What a press does to the things a customer may work (the other half is src/vale3d/67b-city-6h-shop*.js).
   _cgsh(id, what you would do, states, lines, more): a press goes to the next of `states`; lines[n % lines.length] is what is seen at state n, so the
   first is the one for coming back round. ask: what whoever minds the shop says now and then. f(n): the notes of state n, soft ones. */
function _cgsh(id, does, mod, lines, o) {
  const x = o || {};
  cityGadget('sh-' + id, {
    does, press: (n) => (n + 1) % mod,
    sound: x.f ? (n) => { const f = x.f(n); if (f) gpTone(f, { len: x.len || .18, gap: x.gap || .09, vol: x.vol || .045, type: x.type || 'triangle' }); } : undefined,
    say: (n, c) => { if (x.ask && c.rand('a' + n) < .28 && c.voice(x.ask[gardenHash(id + n) % x.ask.length])) return ''; return lines[n % lines.length]; },
  });
}

/* ---------- the baker ---------- */
_cgsh('oven', (n) => ['Put a loaf in the oven', 'Shut the door a while', 'Look in again', 'Leave it a little longer', 'Take it out'][n], 5,
  ['Out it goes. The oven pretends nothing happened.', 'In goes a pale, hopeful loaf.', 'It has risen. It looks pleased with itself.', 'Golden. The whole room leans towards it.', 'Black. It will do as a doorstop.'],
  { ask: ['Mind the door, it bites.', 'My grandmother baked in that. She still has views.'], f: (n) => [[196], [330, 392], [523, 659], [146]][(n + 4) % 5 % 4] });
_cgsh('dough', 'Knead the dough', 4,
  ['A fist comes down. The dough sighs and starts again.', 'You give it a poke. It gives a little back.', 'It swells. Nobody has asked it to stop.', 'It is now larger than seems polite.'],
  { ask: ['Do not let it get over the sides.'], f: (n) => n ? [180 + n * 40] : [120, 90] });
_cgsh('hoist', 'Haul the flour up', 4,
  ['The rope slips. There is flour on everything, including next week.', 'The sack leaves the floor, unwillingly.', 'Halfway. It turns round to look at you.', 'At the top. Best not stand under it.'],
  { ask: ['That rope is older than the roof.'], f: (n) => n ? [260 + n * 60] : [110, 98, 87] });
_cgsh('buns', 'Take a bun', 7,
  ['A fresh tray. Still warm, somehow.', 'You take one. It was the best one.', 'Another gone. The tray notices.', 'Three left, give or take.', 'The bun you chose chose you.', 'Two remain and will not look at each other.', 'That was the last. Somebody sighs in the back.'],
  { ask: ['They are for eating, not for company.', 'That one had my thumb on it.'], f: () => [660] });

/* ---------- the café ---------- */
_cgsh('grinder', 'Grind some coffee', 4,
  ['The drawer shuts. The smell does not.', 'The handle goes round, grumbling.', 'Round again. Nearly there.', 'Out slides the drawer, full and smug.'],
  { ask: ['Slower. It likes to think.'], f: () => [140, 165, 140, 165], gap: .08, len: .09 });
_cgsh('urn', 'Draw a cup of tea', 4,
  ['Somebody has taken your cup. A clean one arrives.', 'A third of a cup. A promising third.', 'Two thirds. The urn mutters.', 'Full. It is exactly as hot as it should not be.'],
  { ask: ['There is no milk. There is a rumour of milk.'], f: (n) => n ? [700 + n * 90, 760 + n * 90] : [520] });
_cgsh('sugar', 'Stack a sugar lump', 9,
  ['Over it goes. Sugar as far as the eye can see.', 'One lump. A foundation.', 'Two. Still a sensible number.', 'Three. You are an architect now.', 'Four. People pretend not to watch.', 'Five. It leans, thoughtfully.', 'Six. Hold your breath.', 'Seven. This has never been done on a Tuesday.', 'Eight. Stop. You will not stop.'],
  { ask: ['Those are counted, you know.'], f: (n) => n ? [500 + n * 70] : [200, 160, 130] });
_cgsh('slate', 'Turn the board over', 2,
  ['Today: soup. Under it, in smaller letters, soup.', 'Today: a pie of some description.'],
  { ask: ['We are out of the second thing.', 'Ignore the prices, they are sentimental.'], f: () => [320, 240] });

/* ---------- the inn ---------- */
_cgsh('register', 'Turn a page of the guest book', 4,
  ['"Came for one night." It is dated in two places, twelve years apart.', '"Slept well. The wardrobe did not."', '"Mr and Mrs Heron and one heron."', 'A whole page of somebody practising a signature. Not theirs.'],
  { ask: ['Sign it if you like. Nobody leaves who has not.', 'We do not talk about page forty.'], f: () => [240] });
_cgsh('keys', 'Take down a key', 7,
  ['All the keys are back. You did not see who brought them.', 'Room two. It is still warm.', 'Room five. There are only four rooms.', 'The attic. Somebody upstairs stops walking.', 'Room one. The fob says "not that one".', 'A key to a room you have dreamt about.', 'The last one. It fits your own front door.'],
  { ask: ['Put it back the way up you found it.'], f: (n) => [1568, 1318 + n * 40], gap: .05 });
_cgsh('boot', 'Brush the boot', 4,
  ['Somebody has walked in it again. It was on the box the whole time.', 'A brisk going over. Mud departs.', 'You can nearly see a face in it.', 'It shines. It has not been this happy since it was a pair.'],
  { ask: ['The other one went to sea.'], f: () => [200, 240, 200, 240], gap: .1, len: .08 });
_cgsh('candles', 'Light a bedtime candle', 5,
  ['You pinch them out. The stairs go very dark.', 'One candle. Somebody is going up early.', 'Two. Company.', 'Three. It is getting on for bright.', 'Four. Nobody is going to bed at all.'],
  { ask: ['One each. I have counted them.'], f: (n) => n ? [440 + n * 110] : [220] });

/* ---------- the tavern ---------- */
_cgsh('pump', (n) => n === 3 ? 'Drink it' : 'Pull the pump', 4,
  ['Gone in one. The glass looks surprised.', 'A third of a pint and a lot of noise.', 'Two thirds. The pump creaks like a knee.', 'A full one, with a good head on its shoulders.'],
  { ask: ['Pull it like you mean it.', 'That is going on your slate.'], f: (n) => n ? [130, 150 + n * 30] : [400, 300, 220] });
_cgsh('shove', 'Shove a coin', 4,
  ['You sweep the coins up and feel richer than you are.', 'It slides and stops. Respectable.', 'The second one kisses a line.', 'The third goes further than any coin has a right to.'],
  { ask: ['On the line is nobody\'s.'], f: () => [880, 990], gap: .05 });
_cgsh('darts', (n) => n === 3 ? 'Pull the darts out' : 'Throw a dart', 4,
  ['Out they come, leaving holes with the others.', 'It goes in. Somewhere in.', 'Closer to the middle, by accident.', 'Three darts. You announce a score. Nobody argues.'],
  { ask: ['Behind the line, if you please.', 'The last one who did that owns a goat now.'], f: (n) => n ? [240, 180] : [600], gap: .04 });
_cgsh('skittles', (n) => n === 2 ? 'Stand them up' : 'Swing the ball', 3,
  ['Up they all stand, pretending.', 'Three go over. The others exchange looks.', 'All six. A small cheer comes from the cellar.'],
  { ask: ['The back one is nailed. I never said that.'], f: (n) => n ? [180, 440, 392, 349] : [300], gap: .06 });

/* ---------- the grocer ---------- */
_cgsh('till', (n) => n ? 'Ring up another' : 'Ring the till', 4,
  ['The drawer shuts on nothing in particular.', 'Ting. One of something.', 'Ting. Two of something, and a button in with the coins.', 'Ting. Three. The till would like a rest.'],
  { ask: ['That is my till, that is.', 'No sale, I expect.'], f: (n) => n ? [1318, 1760] : [180], gap: .07 });
_cgsh('apples', (n) => n === 3 ? 'Stack them again' : 'Take an apple', 4,
  ['Back into a pyramid. Nobody need know.', 'The top one. So far so good.', 'Another. The pile holds its breath.', 'That one was holding up everything.'],
  { ask: ['From the top! The top!'], f: (n) => n === 3 ? [200, 170, 150, 130, 115] : [520], gap: .07 });
_cgsh('steelyard', 'Weigh some potatoes', 4,
  ['You tip them out. The beam recovers its dignity.', 'One potato. It weighs about a potato.', 'Two. The weight slides along to keep up.', 'Three, and one of them is mostly elbow.'],
  { ask: ['They are sold with the soil, the soil is extra.'], f: (n) => n ? [300 - n * 40] : [200] });
_cgsh('grabber', (n) => ['Reach for the top tin', 'Bring it down', 'Put it back'][n], 3,
  ['The tin goes home. It did not enjoy the trip.', 'The long tongs close round a tin without a label. It is not heavy. It should be.', 'Down it comes. Something inside turns over.'],
  { ask: ['Not that shelf. Oh, well.', 'We stopped opening those.'], f: () => [392, 330] });

/* ---------- the bookshop ---------- */
_cgsh('secret', (n) => ['Pull the red book', 'Pull it further', 'Push it all back'][n], 3,
  ['The shelf shuts. The books deny everything.', 'The book tips out and goes no further. Something behind it purrs.', 'A little door of books swings open. A cat, who has read most of them.'],
  { ask: ['That one is not for sale.', 'If the cat is out, shut it after.'], f: (n) => n === 2 ? [523, 659, 784] : [160] });
_cgsh('lectern', 'Turn the page', 5,
  ['The last page says "turn back, you have missed something". You have.', 'Chapter one, in which it rains.', 'A map of a house much like this one, with an extra room.', 'A recipe for ink, then a thumbprint, then nothing.', '"And the reader, who was standing up, shifted their weight."'],
  { ask: ['Do not lick your finger.'], f: () => [240] });

/* ---------- the apothecary ---------- */
_cgsh('balance', (n) => n === 3 ? 'Clear the pans' : 'Add a weight', 4,
  ['Cleared. The herb wins by default.', 'One weight. The herb is heavier than it looks.', 'Two. Nearly. Very nearly.', 'Over she goes. That much would cure a horse of anything.'],
  { ask: ['Breathe the other way.', 'It was level before you looked.'], f: (n) => n ? [350 + n * 110] : [260] });
_cgsh('still', (n) => n ? 'Turn it up' : 'Light the flame', 4,
  ['The flame goes out. The liquid keeps thinking.', 'A green drop, then another. Good for coughs.', 'It runs violet. Good for a cough you have not had yet.', 'Amber. Nobody knows what it is good for. It smells of Sunday.'],
  { ask: ['Do not stand in the violet.'], f: (n) => n ? [800 + n * 100, 600 + n * 100] : [200] });

/* ---------- the tailor ---------- */
_cgsh('coat', (n) => ['Give the form a coat', 'Add the sleeves', 'Finish the front', 'Start another'][n], 4,
  ['Off it all comes. The form turns round in its shirt, affronted.', 'A body of good blue cloth. No arms yet.', 'Sleeves. It seems to want to shake hands.', 'Lapels and three brass buttons. It stands up straighter.'],
  { ask: ['Arms out. No, not yours.', 'That coat is for a gentleman with one shoulder higher.'], f: (n) => n ? [440 + n * 80] : [300] });
_cgsh('bolt', (n) => ['Unroll the cloth', 'Unroll some more', 'Cut it', 'Roll it up'][n], 4,
  ['It rolls itself up, from habit.', 'A yard of claret.', 'Two yards. It keeps coming quite happily.', 'Snip, snip. The scissors seem to enjoy this more than they should.'],
  { ask: ['Measure twice. I measured once, in spring.'], f: (n) => n === 3 ? [2000, 1800, 2000, 1800] : [300], gap: .12, len: .06 });

/* ---------- the hatter ---------- */
_cgsh('steamer', (n) => ['Steam a felt', 'Steam it taller', 'Once more'][n - 1] || 'Steam a felt', 4,
  ['The hat leaves the block. It was somebody\'s already.', 'A flat felt, sweating gently.', 'It rises into a sensible hat.', 'Taller. This is a hat for bad news.'],
  { ask: ['Never steam a hat somebody is in.'], f: () => [1200, 1100, 1000], gap: .05, len: .12, type: 'sine', vol: .025 });
_cgsh('hatstand', 'Spin the hat stand', 4,
  ['The black one comes round. It has been to many funerals and enjoyed two.', 'The brown one. Smells faintly of horse.', 'The straw one, with a ribbon from somebody\'s summer.', 'The claret one. It suits you, which is worrying.'],
  { ask: ['Try it on if you like. It may not give you back.'], f: () => [500, 560] });

/* ---------- the clockmaker ---------- */
_cgsh('chimes', (n) => ['Set the first clock', 'Set the second', 'Set the third'][n] || 'Set the first clock', 4,
  ['All three agree at last. They chime together and a bird comes out to complain.', 'The first one stands at twelve. The other two are unimpressed.', 'Two agree. The third is taking it personally.', 'The third comes round. Wait for it.'],
  { ask: ['They have not agreed since the wedding.'], f: (n) => n ? [440 + n * 110] : [523, 659, 784, 1046, 784, 1046], gap: .2, len: .6 });
_cgsh('cuckoo', 'Wind a weight', 4,
  ['The weights sink. It will need doing again.', 'Clunk. One weight goes up.', 'Clunk. The hands jump on a few hours.', 'Out comes the cuckoo, looks at you, and says the time in its own words.'],
  { ask: ['He is not really a cuckoo. Do not tell him.'], f: (n) => n === 3 ? [784, 622, 784, 622] : [150], gap: .22 });

/* ---------- the sweet shop ---------- */
_cgsh('gumball', 'Turn the knob', 6,
  ['Green. It tastes of the colour.', 'Yellow. Lemon, or a memory of one.', 'Blue. No known flavour.', 'White. Peppermint, pretending to be an egg.', 'Pink. It is the one you wanted as a child.', 'Red. It clatters out and tries to escape.'],
  { ask: ['One to a turn. It can count.'], f: () => [330, 262, 196], gap: .08 });
_cgsh('toffee', (n) => ['Start the puller', 'Pull faster', 'Faster still', 'Cut it off'][n], 4,
  ['The arms stop. Six neat pieces drop onto the plate, warm.', 'Round it goes, folding pink into white.', 'Faster. The toffee is having the time of its life.', 'Too fast. You can hear it giggle.'],
  { ask: ['Keep your sleeves out of it.'], f: (n) => n ? [300 + n * 80, 360 + n * 80] : [600, 500] });

/* ---------- the toy shop ---------- */
_cgsh('train', (n) => ['Start the train', 'Faster', 'Faster still', 'Stop the train'][n], 4,
  ['It stops at the little station. Nobody gets off.', 'Off it goes, round the little fir trees.', 'Quicker. The passengers are holding on, if there are any.', 'Much too quick. The house with the red roof rattles.'],
  { ask: ['It only goes one way. So do most things.', 'The driver is under the table somewhere.'], f: (n) => n ? [620, 620] : [440, 330], gap: .16 });
_cgsh('jack', (n) => n === 3 ? 'Push him back' : 'Wind the handle', 4,
  ['Back in the box, still grinning, which is the trouble.', 'A turn of the handle. A tune begins and thinks better of it.', 'Another turn. The lid lifts a hair.', 'Out he comes. He has been waiting since the last customer.'],
  { ask: ['Never shut his hat in the lid.'], f: (n) => [[196], [392, 440, 494], [523, 440, 523], [1046, 784, 1318]][n], gap: .11 });

/* ---------- the cheesemonger ---------- */
_cgsh('wheel', 'Cut a wedge', 7,
  ['A whole new wheel, rolled in from nowhere.', 'The wire goes through. A fine wedge.', 'Another. It smells of a field with opinions.', 'Halfway round. The holes are getting bigger.', 'Four gone. One hole has something written in it.', 'Five. Barely a moon left.', 'The last generous slice. Only the shy quarter remains.'],
  { ask: ['Against the holes, never with them.'], f: () => [880, 520], gap: .12 });
_cgsh('mouse', (n) => n % 2 ? 'Put the lid back' : 'Lift the cheese cover', 4,
  ['The lid goes down. No mouse. Just the cheese and your doubts.', 'A mouse, very surprised, and only slightly guilty.', 'The lid comes down. The mouse is still in there, and content.', 'No mouse. A note in small writing, which says "out".'],
  { ask: ['We do not have mice. We have one mouse.', 'He pays rent in crumbs.'], f: (n) => n === 1 ? [1568, 1760, 2093] : [500], gap: .06 });

/* ---------- the fishmonger ---------- */
_cgsh('lobster', 'Tap the tank', 5,
  ['The lobster returns to its corner and its grievances.', 'It walks over to see who is knocking.', 'Back to the middle. It waves one claw, slowly.', 'It rises, briefly, like a small red bishop.', 'It goes to the far end and turns its back.'],
  { ask: ['He is not for sale. He is the manager.', 'Do not tap. He taps back, at night.'], f: () => [1300, 1500], gap: .1, len: .07 });
_cgsh('scale', 'Put something on the scale', 4,
  ['The pan springs up, relieved.', 'A silver fish. A pound and an argument.', 'A large pink one. The needle goes right round its face.', 'A small yellow one that weighs less than nothing and knows it.'],
  { ask: ['My thumb weighs nothing. Everyone knows that.'], f: (n) => n ? [200, 320, 260] : [400], gap: .1 });

/* ---------- the butcher ---------- */
_cgsh('mincer', 'Turn the mincer', 8,
  ['The string goes off to be hung up. Start again.', 'One sausage.', 'Two, holding hands.', 'Three. A respectable family.', 'Four. They turn the corner of the plate.', 'Five. Where is it all coming from?', 'Six. You put in far less than this.', 'Seven. Stop, the plate is full.'],
  { ask: ['Keep turning, they like it.', 'Nobody asks what day it is in there.'], f: () => [120, 140, 130], gap: .1, len: .1 });
_cgsh('block', (n) => n === 3 ? 'Clear the block' : 'Bring down the cleaver', 4,
  ['Swept clean. A new joint, much like the old one.', 'Thunk. One chop.', 'Thunk. Two, very even.', 'Thunk. Three. You have a gift, and it is not a comfortable one.'],
  { ask: ['Fingers! Count them after.'], f: (n) => n ? [110, 82] : [300], gap: .05 });

/* ---------- the florist ---------- */
_cgsh('posy', (n) => n === 5 ? 'Wrap it' : n === 6 ? 'Take it away' : 'Add a flower', 7,
  ['It goes off to somebody who has been difficult.', 'A red one, to begin.', 'A white one, to calm the red one down.', 'Something purple. Purple always knows.', 'A tall one, for showing off.', 'A pink one. That is a full vase.', 'Brown paper and a ribbon. It spins once, to be admired.'],
  { ask: ['Never an even number. They pair off.', 'Who is it for? Never mind, I know.'], f: (n) => n ? [523 + n * 60] : [400] });
_cgsh('rarebud', 'Water the odd bud', 4,
  ['It folds up again. It has seen enough.', 'The petals loosen. It is listening.', 'Half open, and facing you.', 'Open. In the middle, an eye, which does not blink but is polite about it.'],
  { ask: ['Do not stare. It is shy of strangers.', 'It came with the shop.'], f: (n) => [900 + n * 90, 820 + n * 90, 740 + n * 90], gap: .06, len: .1, type: 'sine' });

/* ---------- the wine merchant ---------- */
_cgsh('cork', (n) => ['Fit the corkscrew', 'Turn it in', 'Pull', 'Put it away'][n], 4,
  ['The screw goes back up. The cork is somehow back in.', 'In goes the point.', 'Deeper. The cork squeaks, once.', 'Pop. A glass of something from a good year, though not for anybody in particular.'],
  { ask: ['Sniff the cork. Now tell me nothing.'], f: (n) => n === 3 ? [140, 700] : [500 + n * 60], gap: .05 });
_cgsh('riddle', 'Give a bottle its turn', 13,
  ['That is all twelve. They have been turned and they are grateful.', 'A quarter turn. It settles.', 'Another. You hear a ship inside, but it is only the sediment.', 'This one does not want turning. You turn it.'],
  { ask: ['Gently. They were asleep.', 'Do not turn the fourth one twice.'], f: (n) => [700 + (n % 4) * 90], vol: .035 });

/* ---------- the tea merchant ---------- */
_cgsh('caddies', 'Lift a lid', 6,
  ['Red caddy: black tea, strong enough to stand a spoon in.', 'Green caddy: smells of cut grass and a small regret.', 'Blue caddy: smoky. Somebody\'s chimney, long ago.', 'Gold caddy: flowers, expensive ones.', 'Purple caddy: unlabelled. The leaves rustle before you touch them.'],
  { ask: ['Lid back the way you found it.'], f: (n) => [600 + (n % 5) * 80], len: .12 });
_cgsh('brew', (n) => n === 3 ? 'Clear the cups' : 'Pour a cup', 4,
  ['Fresh cups. The pot takes a bow.', 'The first pour. Pale and polite.', 'The second. This is the one you want.', 'The third. Strong. There is a leaf standing upright: a visitor.'],
  { ask: ['First cup is for the floor, as my aunt did it.'], f: (n) => n ? [640, 700, 760] : [420], gap: .2, type: 'sine' });

/* ---------- music ---------- */
_cgsh('gramophone', (n) => ['Wind the gramophone', 'Wind it more', 'Wind it tight', 'Lift the needle'][n], 4,
  ['The needle lifts. The last note hangs about.', 'A waltz, from very far inside the horn.', 'The same waltz, louder, with a cough in it.', 'Too fast. The singer sounds like a mouse with prospects.'],
  { ask: ['That record only has one side. Both times.'], f: (n) => n ? [392, 494, 587, 494, 440, 523].map(f => f * (n === 3 ? 1.5 : 1)) : [220], gap: .26, len: .4 });
_cgsh('chimebars', 'Strike the next bar', 11,
  ['The tune finishes. You did not know you knew it.', 'A note. Promising.', 'Another. Something is forming.', 'It goes up, hopefully.', 'Higher still.', 'And down a step.'],
  { ask: ['That is nearly how it goes.'], f: (n) => { const S = [523, 587, 659, 698, 784, 880, 988, 1046], t = [0, 2, 4, 7, 4, 5, 3, 1, 6, 0]; return n ? [S[t[(n - 1) % 10]]] : [523, 659, 784]; }, len: .5, type: 'sine', vol: .06 });

/* ---------- the printer ---------- */
_cgsh('press', (n) => ['Bring down the press', 'Draw out the sheet', 'Hang it up to dry'][n], 3,
  ['Hung up with the others. A clean sheet goes in.', 'Down comes the screw. Everything groans.', 'Fresh and wet it reads: "LOST, one Thursday. Finder may keep."'],
  { ask: ['Do not touch the wet one. Or the dry one.', 'I print what comes. I do not choose it.'], f: (n) => n === 1 ? [90, 75] : [480], gap: .15 });
_cgsh('setting', (n) => n === 7 ? 'Break up the line' : 'Set a letter', 8,
  ['Back in the case they go, each to the wrong box.', 'A capital. A strong start.', 'The second letter, upside down and then not.', 'Three. It could still be anything.', 'Four. It could be "help".', 'Five. It is not "help", which is a relief.', 'Six letters. The line looks at you.', 'Seven. It spells a name you were not going to mention.'],
  { ask: ['Mind your p\'s. The q\'s can look after themselves.'], f: () => [1000, 750], gap: .05, len: .06 });

/* ---------- the pottery ---------- */
_cgsh('throw', (n) => n === 4 ? 'Pull it too far' : 'Work the wheel', 5,
  ['It flops. It was going to be so good. A new lump on the wheel.', 'A squat little bowl, spinning.', 'You draw up the sides. A mug, nearly.', 'A jug, with a belly and ideas.', 'A tall thin vase. Hold absolutely still.'],
  { ask: ['Wet hands. Calm hands.', 'That was nearly a pot.'], f: (n) => n ? [200 + n * 60, 220 + n * 60] : [220, 140, 90] });
_cgsh('glaze', 'Dip the pot', 5,
  ['A new biscuit pot, pale and nervous.', 'Into the blue. It comes up like a deep pool.', 'Into the red. It comes up like a bad temper.', 'Into the green. Pond, in a good way.', 'Into the yellow. It is now the loudest thing in the room.'],
  { ask: ['Three seconds and out. Count as you like.'], f: () => [300, 220, 340], gap: .5, type: 'sine' });

/* ---------- the smithy ---------- */
_cgsh('bellows', 'Work the bellows', 4,
  ['The fire sinks back and sulks under the ash.', 'A puff. A red eye opens in the coals.', 'Orange now. Your face is warm.', 'White hot, with flames. Somebody three doors down takes off a coat.'],
  { ask: ['Long slow ones. You are not blowing out a cake.'], f: (n) => [90 + n * 30, 80 + n * 30], gap: .2, len: .35, type: 'sine', vol: .08 });
_cgsh('horseshoe', (n) => n === 3 ? 'Start another' : 'Strike the iron', 4,
  ['A new bar, glowing, not yet anything.', 'Clang. It begins to bend the way you meant.', 'Clang. Rounder. Sparks go looking for your ankles.', 'Clang, hiss. A horseshoe, cooled and punched. Luck, if you hang it the right way up.'],
  { ask: ['Hit it where it is, not where it was.'], f: (n) => n ? [1760, 2350] : [300], gap: .02, len: .3 });
