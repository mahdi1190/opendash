/* What a press does, the rest of the shops (_cgsh is in -6h-shop0.js). */

/* ---------- the cooper ---------- */
_cgsh('hoops', (n) => n === 4 ? 'Take the cask away' : 'Drive on a hoop', 5,
  ['It rolls off to be filled. The staves for the next one lean about.', 'The first hoop. The staves start to take an interest.', 'A second. They close up.', 'A third. Nearly tight enough to hold a secret.', 'The fourth. A cask, sound and round, and empty as yet.'],
  { ask: ['Round and round, never all on one side.'], f: (n) => n ? [220, 220 + n * 40] : [130], gap: .14, len: .12 });
_cgsh('cradle', 'Roll the cask', 3,
  ['It sloshes. Whatever is in there turns over and goes back to sleep.', 'A third of a turn. Glug.', 'Another. Something inside knocks, politely, from the inside.'],
  { ask: ['It was empty when I bunged it.', 'Do not answer it.'], f: (n) => n === 2 ? [120, 120, 120] : [160, 110], gap: .2 });

/* ---------- the chandler ---------- */
_cgsh('dipping', (n) => n === 5 ? 'Take them off the rack' : 'Dip the wicks', 6,
  ['Cut down and tied in pairs. Five bare wicks take their place.', 'In and up. Barely a skin of wax.', 'Again. They are getting somewhere.', 'Again. Thin candles, for short letters.', 'Again. Good household candles.', 'Again. Fat ones, to see out a long night.'],
  { ask: ['Do not dawdle in the vat or they melt off.'], f: (n) => [300 + n * 40], type: 'sine' });
_cgsh('barometer', 'Tap the glass', 7,
  ['Change. It does not say into what.', 'Stormy. Bring the washing in, and the cat.', 'Very dry. Unlikely, with that sky.', 'Fair, leaning to fine.', 'The needle points at a word that is not on the dial.', 'Rain. Some of it upwards.', 'Set fair. Make the most of it.'],
  { ask: ['Tap it gently or it will take offence and send fog.'], f: () => [1900], len: .05 });

/* ---------- the barber ---------- */
_cgsh('pumpchair', (n) => n === 3 ? 'Let it down' : 'Pump the chair up', 4,
  ['Down it sinks with a long, tired sigh, swinging a little.', 'Up a notch. The pedal squeaks.', 'Higher. You could see over a hedge from here.', 'As high as it goes. The ears of tall men pass below.'],
  { ask: ['Something for the weekend?', 'Sit still or you get the other haircut.'], f: (n) => n ? [200 + n * 90] : [500, 400, 300, 200], gap: .12 });
_cgsh('pole', (n) => ['Set the pole turning', 'Turn it faster', 'Turn it the other way', 'Stop it'][n], 4,
  ['The stripes stop, and take a moment to arrive.', 'Red and blue climb, and never get anywhere.', 'Faster. You could watch this until your hair grew back.', 'The other way. The stripes go down. It feels like yesterday.'],
  { ask: ['Look at it long enough and you want a shave.'], f: (n) => n ? [440, 550] : [330] });

/* ---------- the bank ---------- */
_cgsh('vault', (n) => ['Turn the dial right', 'Now left', 'And right again', 'Try the wheel', 'Shut the vault'][n], 5,
  ['The door booms shut. The goose does not object.', 'Click. One tumbler, deep inside.', 'Click. A second. Somebody at a desk stops writing.', 'Clunk. The third. The wheel is free.', 'Open. Inside: one goose, one button, one turnip. All in order.'],
  { ask: ['That is a very private goose.', 'The turnip has been accruing.'], f: (n) => n === 4 ? [131, 196, 262, 392] : n ? [1400, 1400] : [90, 70], gap: .14 });
_cgsh('abacus', 'Slide some beads', 7,
  ['All back to nothing. The books balance at last.', 'You add a column. It comes to more than there is.', 'Carry the one. Carry it where?', 'Interest. The beads seem to move a little on their own.'],
  { ask: ['Do not undo my sums. I was nearly rich.'], f: (n) => [900, 1000, 1100].map(f => f + n * 30), gap: .04, len: .05 });

/* ---------- the post office ---------- */
_cgsh('sorting', 'Sort a letter', 13,
  ['That is the bag empty. Another arrives, fuller.', 'Into a hole marked for up the hill.', 'This one is for the lighthouse, if it is still there.', 'Addressed to "the tall man". There are two holes for that.', 'No stamp, but a very good drawing of one.', 'It smells of violets and overdue rent.', 'For an address that has not been built yet. It goes in the top row.'],
  { ask: ['Never read them. Feel them, if you must.', 'That one has been round three times.'], f: () => [500, 750], gap: .1, len: .07 });
_cgsh('tube', (n) => n % 2 ? 'Wait for the reply' : 'Send a capsule', 2,
  ['Thunk. Back it comes, with a note: "No. Kind regards."', 'Whoosh. Up the pipe and off to somewhere with a counter.'],
  { ask: ['It goes to head office. There is no head office.'], f: (n) => n ? [300, 450, 700, 1100] : [1100, 700, 450, 160], gap: .08, type: 'sine' });

/* ---------- the land office ---------- */
_cgsh('plan', 'Plant a flag on the plan', 7,
  ['You gather up the flags. The boundaries breathe out.', 'You claim the low field. It floods.', 'A flag on the common. Geese will dispute it.', 'The strip by the river, which moves.', 'A very small square nobody has noticed since 1780.', 'The churchyard. Occupied.', 'The last flag goes on this building. Somebody coughs.'],
  { ask: ['A flag is not a deed. Nor is a deed, quite.'], f: (n) => n ? [350 + n * 50] : [220] });
_cgsh('theodolite', 'Take a sight', 5,
  ['Level and home again. The hill is where you left it.', 'Bearing on the church. It is leaning.', 'On the far field: a man with another theodolite, looking back.', 'Up at the chimneys. One of them waves.', 'Down the lane, where the road measures longer going than coming.'],
  { ask: ['Do not breathe on the eyepiece.'], f: (n) => [660 + n * 40], type: 'sine' });

/* ---------- the garden shop ---------- */
_cgsh('seedtray', (n) => n === 4 ? 'Pull it up' : n ? 'Water it' : 'Sow the tray', 5,
  ['Up it comes, roots and all. The tray looks relieved.', 'Two green heads, looking about.', 'Four. They are getting on nicely.', 'Six, all leaning towards the till.', 'One of them has gone much further than the packet promised.'],
  { ask: ['The packet said cress.', 'Do not let it see the scissors.'], f: (n) => n ? [392 + n * 80, 494 + n * 80] : [200], type: 'sine' });
_cgsh('yardpump', 'Work the pump', 5,
  ['You tip the tub out. The duck has left.', 'A gush, brown first, then clear.', 'Half a tub.', 'Nearly full. The handle complains.', 'Full, with a duck in it. You did not put in a duck.'],
  { ask: ['It draws from a well we do not have.'], f: (n) => n ? [180, 140, 620] : [300, 240], gap: .2 });

/* ---------- the net loft ---------- */
_cgsh('netting', (n) => n === 7 ? 'Hang a fresh frame' : n === 6 ? 'Shake it out' : 'Knot a row', 8,
  ['An empty frame and a full shuttle.', 'One row. A hole with ambitions.', 'Two rows.', 'Three. It would stop a herring of good character.', 'Four. The knots are all the same, which is showing off.', 'Five.', 'Six, to the floor. A whole net.', 'Something is already in it. It is a fish. This is a loft.'],
  { ask: ['Miss a knot and the sea finds it.'], f: (n) => n === 7 ? [800, 600, 800, 600] : [420, 520], gap: .09, len: .08 });
_cgsh('winch', (n) => n % 4 === 3 ? 'Let it go back' : 'Haul away', 12,
  ['Splash. Back it goes. Something else takes hold.', 'The line tightens. Something is down there.', 'Heave. Dripping.', 'Up it comes: a small anchor, proud of itself.', 'Splash. Down again.', 'The line tightens. It squelches.', 'Heave. Weed, and leather.', 'Up it comes: one boot, with a resident.', 'Splash. Down again.', 'The line tightens, very gently.', 'Heave. It catches the light.', 'Up it comes: a glass float with a letter in it, addressed to the winch.'],
  { ask: ['Whatever it is, it is half mine.'], f: (n) => n % 4 ? [150, 160, 170] : [500, 200], gap: .1 });

/* ---------- the pawnbroker ---------- */
_cgsh('raffle', 'Spin the ticket drum', 6,
  ['Ticket 14: an umbrella, pledged in a drought.', 'Ticket 3: a set of teeth, unclaimed.', 'Ticket 88: a birdcage with the song still in it.', 'Ticket 41: one skate.', 'Ticket 0: your own coat. You are wearing it.', 'Ticket 200: a promise, slightly used.'],
  { ask: ['No refunds on fate.', 'Redeem by quarter day or it is mine.'], f: () => [700, 640, 590, 540, 500, 470], gap: .13, len: .06 });
_cgsh('ballerina', (n) => n ? 'Shut the music box' : 'Open the music box', 2,
  ['The lid shuts on her mid-turn. She will finish later.', 'Up she comes and turns, on one leg, as she has for sixty years.'],
  { ask: ['Her other leg is in the drawer.'], f: (n) => n ? [1319, 1047, 1175, 880, 1047, 784, 880, 1047] : [262], gap: .24, len: .45, type: 'sine' });

/* ---------- the antiques shop ---------- */
_cgsh('armour', (n) => ['Lift the visor', 'Look closer', 'Shut the visor'][n], 3,
  ['Clang. Better not to know.', 'The visor goes up. Dark in there, and roomy.', 'Two small yellow eyes. The helmet turns, to see you better.'],
  { ask: ['He came with the house. Which house, I forget.', 'Do not get him started.'], f: (n) => n === 2 ? [110, 117] : [600, 450], gap: .12, len: .3 });
_cgsh('lantern', (n) => ['Light the magic lantern', 'Next slide', 'Next slide', 'Put it out'][n], 4,
  ['Dark. The sheet keeps a faint memory of a ship.', 'A sunset over hills nobody has found.', 'A very large cat, asleep, seen from below.', 'A ship, listing, painted by someone who had been sick on one.'],
  { ask: ['There were twelve slides. Do not ask about the other nine.'], f: (n) => n ? [300, 900] : [200], gap: .06, len: .07 });

/* ---------- the hotel ---------- */
_cgsh('lift', (n) => n === 4 ? 'Send it down' : 'Call the lift', 5,
  ['The doors shut and the needle falls back to the bottom.', 'The needle creeps to one.', 'Two. Somewhere a cable thinks about it.', 'Three. This building has two floors.', 'Ping. The doors open. A goat, going down.'],
  { ask: ['Take the stairs. The goat will not mind, I will.', 'He is a long-stay guest.'], f: (n) => n === 4 ? [988, 784] : [220 + n * 60], gap: .25, len: .4, type: 'sine' });
_cgsh('trolley', (n) => ['Push the luggage', 'Push it back the other way', 'Stop in the middle', 'Stop it sharply'][n], 4,
  ['It stops. The luggage pretends it was never alive.', 'Off it rolls, the bags leaning.', 'Back it comes. A wheel has a song of its own.', 'The hatbox takes its leave.'],
  { ask: ['That case ticks. It is a clock. Probably.'], f: (n) => n === 3 ? [500, 300, 160] : [330, 350, 330, 350], gap: .1 });

/* ---------- the watch ---------- */
_cgsh('lostdrawer', (n) => n % 2 ? 'Shut the drawer' : 'Open lost property', 8,
  ['Shut. It will be something else next time.', 'An umbrella. Everyone\'s umbrella.', 'Shut.', 'Two red mittens, not a pair.', 'Shut.', 'A skull wearing a small gold ring of its own. Nobody has asked for it back.', 'Shut.', 'A bear with one ear and a reference number.'],
  { ask: ['If it is yours, describe it. If it is not, describe it better.', 'We had a whole bishop in there once.'], f: (n) => [n % 2 ? 260 : 160] });
_cgsh('inkpad', (n) => n === 4 ? 'Take a fresh card' : 'Give a fingerprint', 5,
  ['Filed. A clean card goes up.', 'Your thumb. A fine whorl.', 'Your forefinger. It resembles a map of the town.', 'The middle one. There is a little arrow in it.', 'The fourth. It matches a case from before you were born.'],
  { ask: ['Just for our records. All of them.', 'Now the other hand. And any spares.'], f: (n) => n ? [180] : [420], len: .12 });

/* ---------- the ward ---------- */
_cgsh('xray', (n) => ['Switch on the light box', 'Next plate', 'Next plate', 'Switch it off'][n], 4,
  ['Click. The bones go back in the dark.', 'A hand. Someone has kept their ring on.', 'A herring, complete, with a key ring.', 'A ribcage with a spoon in it. The spoon looks comfortable.'],
  { ask: ['That is not mine. That is a patient\'s.', 'He swallowed it for a bet and won.'], f: (n) => n ? [100, 1200] : [800], gap: .05, len: .08 });
_cgsh('eyechart', 'Point at a line', 5,
  ['The bottom line. It says something rude, very small.', 'The big E. You manage that.', 'Second line. Either way up.', 'Third. You are guessing, and well.', 'Fourth. The nurse writes something down anyway.'],
  { ask: ['Cover one eye. No, one of yours.'], f: (n) => [500 + (n % 5) * 70], len: .1 });

/* ---------- the school ---------- */
_cgsh('handbell', 'Ring the school bell', 4,
  ['Somewhere, forty years on, somebody sits up straight.', 'Clang. No children come. Good.', 'Clang. A chair scrapes, though there is nobody in it.', 'Clang. Playtime for something in the roof.'],
  { ask: ['Do that again and you stay behind.'], f: () => [988, 784, 988, 784, 988], gap: .17, len: .5 });
_cgsh('blackboard', (n) => n === 4 ? 'Wipe the board' : 'Chalk something up', 5,
  ['The board is wiped. A ghost of it stays, as ever.', 'The letters, A B C, still in that order.', 'A sum. It may be right.', 'A face that knows what you did.', 'Lines. "I must not ask what is under the floor."'],
  { ask: ['Neater than that.', 'Who drew that? It is very like me.'], f: (n) => n ? [1500, 1650, 1580] : [220, 200, 220], gap: .1, len: .07, vol: .03 });

/* ---------- the library ---------- */
_cgsh('worldglobe', 'Spin the globe', 8,
  ['It stops on the sea, a long way from anyone.', 'It stops on an island shaped like a teapot.', 'It stops on somewhere you were once, briefly.', 'It stops on a country that is now three other countries.', 'It stops on here. There is a very small dot for you.', 'It stops on a place marked "no soup".', 'It stops on the ice. The pin shivers.', 'It stops on a mountain nobody has got up, or admits to.'],
  { ask: ['Some of it is out of date. The blue is mostly right.'], f: () => [900, 800, 720, 660, 610, 570, 540], gap: .2, len: .06 });
_cgsh('catalogue', 'Pull a drawer of cards', 6,
  ['Ferns, see also Regret.', 'Bees, keeping of. Out on loan to the bees.', 'Clouds, a field guide. Overdue since a Tuesday.', 'Doors, History of. Volume two is missing and so is a door.', 'Eels: everything known. A very thin card.', 'You. One card. You shut the drawer quickly.'],
  { ask: ['Back in order, please. Any order you can defend.'], f: () => [240, 420], gap: .18, len: .1 });

/* ---------- the gallery ---------- */
_cgsh('veiled', (n) => n % 2 ? 'Draw the curtain over' : 'Draw back the curtain', 6,
  ['The curtain closes. Behind it, something is changed.', '"Evening, with Two Hills." The hills are pleased to be asked.', 'Closed.', '"Portrait of the Artist\'s Landlord." His eyes follow the rent.', 'Closed.', '"Goose, Indoors." It is very good. It may be the bank\'s.'],
  { ask: ['It cost more than the roof.', 'Stand back. Further. Home, ideally.'], f: (n) => n % 2 ? [392, 494, 587] : [300] });
_cgsh('plinth', 'Turn the sculpture', 12,
  ['You are back to the beginning, which is a white shape, reclining. Or standing.', 'A quarter turn. It is a swan.', 'Another. It is a queue for bread.', 'Another. It is a swan again, but cross.', 'Somebody has changed it: a gold ring, called "Lunch".', 'From here it is clearly a lunch.', 'From here, a ring.', 'From here, the sculptor\'s mistake.', 'Now a green head with ears. It was not there a moment ago.', 'Side on, very like an uncle.', 'From behind, more so.', 'Full face. Say nothing.'],
  { ask: ['It is not upside down. We checked twice.'], f: () => [180, 200], gap: .15 });
