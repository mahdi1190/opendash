/* ============================================================
   THE UNDERSTORY, what can be known, found and sold. Data only, built the first time it is asked for. Spoilers.
     _usData()  {packets, finds, places, cast, low, tellings, support}
   A PACKET (one thing learned): line (one plain line), pic (its picture), act, whose ('' yours, or a person: it is theirs to tell),
     tell [[person, the topic in LINES that says it]] so that everything can also simply be told, heavy.
   A FIND turns up in an ordinary job (job), from an act on, once: words exactly as written; card 1: a "While You Were Out" card;
     pk the packets it gives; low: something rubbed out that shows when a lamp is held low.
   ============================================================ */
let _usDataMemo = null;
function _usData() { return _usDataMemo || (_usDataMemo = _usDataMake()); }
function _usDataMake() {
  const P = {}, p = (id, act, pic, whose, line, tell, heavy) => { P[id] = { id, act, pic, whose: whose || '', line, tell: tell || [], heavy: !!heavy }; };
  // ---- Act 1
  p('joke', 1, 'slug', '', 'The old postwoman either retired or stopped. Hard to tell with slugs.', [['cushat', 'asked about Isbel by name']]);
  p('heavybag', 1, 'bag', '', 'It is a heavy bag. Even empty.', [['perpetua', 'at the scales']]);
  p('lamp', 1, 'lamp', '', 'A street lamp stands in the lake, up to its neck.', [['cushat', 'asked about the lamp in the lake'], ['wick', 'asked who lit the lamp in the lake']]);
  p('marrow', 1, 'marrow', '', 'A very good marrow in the post office window. There is no card.', [['quince', 'asked why everyone grows a marrow']]);
  p('tomas', 1, 'stone', '', 'The small stone is for a drowned boy called Tomas.', [['nib', 'Ghost Walk pitch'], ['tam', 'asked about the small stone']]);
  p('thirdoct', 1, 'calendar', '', 'It was the third of October.', [['noll', 'evening']]);
  p('onestroke', 1, 'stone', '', 'One straight stroke on the stone, and no more.', [['noll', 'asked about the one stroke on the stone']]);
  p('badge', 1, 'badge', '', 'Cushat was the Drowner. He flooded the meadow.', [['cushat', 'asked about his badge']]);
  // ---- Act 2
  p('tidemark', 2, 'wave', '', 'When the wheel turned, the lake went down by a hand.', [['bramble', 'water down'], ['wick', 'water down']]);
  p('ticket', 2, 'jumper', '', 'The jumper was a show piece. August. Second prize.', [['thistle', 'about the knitted jumper']]);
  p('register', 2, 'book', '', 'Tomas has one line in the register, in a different black.', [['tam', 'you find the register\u2019s late line']]);
  p('toys', 2, 'boat', '', 'The toys have never been in a river.', [['pip', 'you show him the toy boat'], ['hollin', 'asked about the toy boat']]);
  p('photo', 2, 'photo', '', 'The small person in the photograph is a woman in a post cap.', [['noll', 'asked about Wren']]);
  p('calendar', 2, 'calendar', '', 'The mill calendar is still on October. One line is darker.', []);
  p('orders', 2, 'wool', '', 'Wren ordered a boy\u2019s jumper every autumn, a size bigger.', []);
  p('samewords', 2, 'talk', '', 'Marigold remembers him in the same words every time.', [['marigold', 'asked again next day']]);
  p('roundbook', 2, 'book', '', 'The old round book is signed I. Marrow.', [['perpetua', 'shows you the round']]);
  p('page', 2, 'page', '', 'The museum has a page from the lighthouse log, in a mount cut slightly too small.', []);
  p('logpage', 2, 'book', '', 'One page has been cut out of Morwenna\u2019s log.', [['morwenna', 'asked about the missing page']]);
  p('nothim', 2, 'stone', 'tam', 'There never was a boy. She is six foot down.', [['tam', 'after you know']], 1);
  p('toolate', 2, 'jumper', '', 'It was knitted ten months too late.', []);
  p('notveg', 2, 'marrow', '', 'It isn\u2019t a vegetable.', []);
  // ---- Act 3
  p('isbel', 3, 'cap', '', 'Isbel Marrow had the round before Perpetua.', [['perpetua', 'asked about Isbel, door ajar'], ['quince', 'asked about Isbel\u2019s voice']]);
  p('fiveletters', 3, 'letter', '', 'Five women wrote five letters to the Assize, about three men.', [['quince', 'before she tells you']], 1);
  p('jar', 3, 'jar', '', 'One jar is gone. The prints on the wet floor were not ours.', []);
  p('twopegs', 3, 'peg', 'perpetua', 'Two pegs, low, side by side.', [['perpetua', 'asked if she lived alone']]);
  p('bigcoat', 3, 'coat', 'pip', 'It was a yellow coat, not a boy.', [['pip', 'three days after he knows, on the bank']], 1);
  p('quince', 3, 'comb', 'quince', 'Hollin raped Lettice Quince.', [], 1);
  p('fourfriends', 3, 'pear', 'quince', 'Four friends believed her, and wrote it down with her.', [], 1);
  p('laneline', 3, 'lane', '', 'From the orchard you can see the line of the lane, under the lake.', [['bramble', 'asked who told him to take the lane off the map']]);
  p('minutes', 3, 'book', '', '4 October. Item 3, the Post. (Laughter.)', [['len', 'asked about the meeting']]);
  p('brookagreed', 3, 'wave', '', '\u201cIt was agreed that the brook had moved.\u201d', []);
  p('whenjoke', 3, 'talk', '', 'That\u2019s when he said it.', []);
  p('nobell', 3, 'bell', 'noll', 'Nobody rang the mill bell for the Hatch.', [['noll', 'asked about the third of October']]);
  p('hollin', 3, 'net', 'quince', 'Hollin says it himself, in the same word.', [['hollin', 'at his step, asked straight']], 1);
  p('depth', 3, 'stone', 'perpetua', 'Nobody had ever told Perpetua. Tam did.', [], 1);
  // ---- Act 4
  p('fivefiftyfive', 4, 'form', '', 'Hatch opened, five fifty-five. Lane reported clear. A. Cushat.', []);
  p('fivefifty', 4, 'lamp', '', 'Lane lamp lit, five-fifty.', [['morwenna', 'you bring the page back']]);
  p('joke4th', 4, 'talk', '', 'He first told the joke the day after she was last seen.', []);
  p('drainage', 4, 'form', '', 'Forty notices were sent. Not one receipt came back.', [['coot', 'finds the bag on the lane']]);
  p('fiveminutes', 4, 'clock', '', 'Five minutes. The lamp was lit.', [['wick', 'asked to say it plainly']]);
  p('avens', 4, 'map', 'avens', 'Ambrose Cushat raped Avens Bramble.', [], 1);
  p('inkmap', 4, 'map', '', 'Their father\u2019s map has the lane on it, and a lamp.', []);
  p('chest', 4, 'book', '', 'H. Garrow. Chest. Signed A.C.', [['tam', 'asked about Betony\u2019s husband']], 1);
  p('deathbed', 4, 'talk', '', 'Cushat says the Reeve told him so on his deathbed.', []);
  p('outlatch', 4, 'latch', 'thistle', 'The cellar door has its latch on the outside.', [], 1);
  p('latch', 4, 'latch', 'thistle', 'Betony dropped the latch. There was nobody there to hear him.', [], 1);
  p('sawlatch', 4, 'latch', 'thistle', 'He saw the latch.', [], 1);
  p('drawers', 4, 'drawer', '', '\u201cIf we\u2019re opening drawers, my dear, we\u2019d have to open them all.\u201d', [['cushat', 'alone with you, tea']]);
  p('brookpath', 4, 'handle', '', 'Hollin saw Cushat on the brook path, with the Hatch handle.', [['hollin', 'gives you a paper']]);
  // ---- Act 5
  p('bagletters', 5, 'bag', 'perpetua', 'The letters were sewn into the bag. She had not gone off.', []);
  p('handle', 5, 'handle', '', 'He had the handle under his coat.', []);
  p('fourminutes', 5, 'clock', '', 'It could be done in three minutes fifty.', [['noll', 'after the Hatch, asked about the second handle']]);
  p('named', 5, 'stone', '', 'ISBEL MARROW, POST.', []);

  // ---- finds: job, from which act, words. (o) marks a small wrong thing: o 1.
  const F = [], f = (id, job, act, words, more) => F.push(Object.assign({ id, job, act, words }, more));
  f('ears', 'build', 1, ['WHILE YOU WERE OUT: I called at 10. You were NOT out. I could see your ears.'], { card: 1, at: 'In a birdhouse' });
  f('bucket', 'plant', 1, ['Your parcel is behind the bucket.', 'The parcel is under the bucket. I don\u2019t know what to tell you.'], { card: 1, at: 'Under a bucket' });
  f('bottle', 'fish', 1, ['This is a test of the river post. If found, return to I. Marrow. If not found, never mind.'], { card: 1, at: 'In a bottle, on your line' });
  f('vicar', 'read', 2, ['Dear Vicar, you owe 2d. on this, and so does God, it was addressed to both.'], { card: 1, at: 'Between the pages of a hymn book' });
  f('knocked', 'mend', 3, ['Betony, no letter. I only knocked.'], { card: 1, at: 'In the wall of the Old House, very small' });
  f('triangle', 'mend', 2, ['Clem. It is a TRIANGLE. You cannot be behind on the triangle.'], { card: 1, at: 'Behind the bar of the bandstand' });
  f('hopper', 'mend', 2, ['WHILE YOU WERE OUT: this one wants signing for, so I have signed for it. You have lovely handwriting.'], { card: 1, at: 'In the mill hopper' });
  f('goose', 'dig', 2, ['Reason for non-delivery (tick one): Out. Moved. GOOSE.'], { card: 1, at: 'In a hedge' });
  f('notslug', 'post', 2, ['I am NOT a slug. I am a snail who went out. Kindly amend your Christmas list.'], { card: 1, at: 'In a boot at Len\u2019s' });
  f('youwon', 'plant', 3, ['Lettice. You won. I saw. You were an absolute disgrace, and nobody was near you. Well run.'], { card: 1, at: 'In the orchard wall' });
  f('bothcoats', 'mend', 3, ['P. Gone to do the lighthouse. Both coats. Back when I\u2019m back, which is my best time.'], { card: 1, at: 'Behind the two pegs', pk: ['isbel'] });
  // (twelve more of hers: the script promises twenty-four)
  f('running', 'walk', 1, ['WHILE YOU WERE OUT: so was I. We must have passed. You were the one running.'], { card: 1, at: 'Under a stone on the steps' });
  f('bites', 'build', 1, ['Your letterbox bites. I have put the post through the window. You will also be wanting a window.'], { card: 1, at: 'Behind a loose board' });
  f('tomato', 'harvest', 1, ['Taken: one (1) tomato, in place of 1d. owing. It was not ripe. We are quits.'], { card: 1, at: 'Under a flowerpot' });
  f('class', 'post', 1, ['Second class arrives when it arrives. First class arrives when it arrives, and I knock.'], { card: 1, at: 'At the back of the sorting rack' });
  f('ducks', 'fish', 2, ['Postcard for you. Lovely weather, wish you were here. You were not here either, so I have read it to the ducks.'], { card: 1, at: 'In a tobacco tin, on your line' });
  f('hill', 'walk', 2, ['Wick. Your letter weighs nothing. The hill weighs a great deal. Next time, write to me about something heavier.'], { card: 1, at: 'In a cairn on the mountain path' });
  f('dog', 'photo', 2, ['BEWARE OF THE DOG, it says. I have been very careful of her for nine years. She has put on weight.'], { card: 1, at: 'On the back of a gate' });
  f('fragile', 'cook', 2, ['Parcel marked FRAGILE. It is now several. I think it was always going to be shortbread.'], { card: 1, at: 'In the bottom of a flour bin' });
  f('worm', 'dig', 2, ['Tam. No answer, so I have left it with a worm. The worm has signed.'], { card: 1, at: 'In a molehill, folded very small' });
  f('lit', 'lamp', 2, ['To the lamplighter. Lamp 19 was lit when I went by, because I lit it. This is not a complaint. It is a hint.'], { card: 1, at: 'In the door of a street lamp' });
  f('birthday', 'letter', 3, ['Wren. There was no post for you on your birthday, so I have written some. Dear Wren. There. You have had a letter.'], { card: 1, at: 'Between two packets of seed' });
  f('laughed', 'read', 4, ['P. asks if I mind being laughed at. I said it depends who stops first.'], { card: 1, at: 'Inside the back cover of the old round book' });
  f('boot', 'read', 1, ['LADY\u2019S BOOT, left. Owner hopped home.'], { o: 1, at: 'The Curiosity Table, in his hand', sold: 'You sold it to him on your first day.' });
  f('horn', 'read', 1, ['POST HORN, broken. Used for blowing one\u2019s own.'], { at: 'Museum' });
  f('badge', 'read', 1, ['DROWNER\u2019S BADGE. It\u2019s a meadow job! (Ask the Keeper to tell you the one about the cow.)'], { at: 'Museum', pk: ['badge'] });
  f('mount', 'read', 2, ['In the corner of the lighthouse frame, the mount has slipped by a hair. There is one more line of writing under it.'], { o: 1, at: 'Museum', pk: ['page'] });
  f('noneed', 'walk', 1, ['POST OFFICE. PLEASE DO CALL IN.'], { at: 'Someone has turned the NO NEED sign round. On the back, older paint' });
  f('plaster', 'dig', 1, ['The end bed: three buckets of blue plaster and a doorknob. The doorknob is polished.'], { o: 1 });
  f('feedcal', 'mend', 2, ['In the mill office a feed calendar still on October. One line is darker than the rest, and has gone over the fly-specks.'], { o: 1, pk: ['calendar', 'thirdoct'], low: 'calendar' });
  f('mallards', 'photo', 1, ['Mallards 11. Tufted 4. Coot 3 (rude). Gerald 1.', 'Gerald is a decoy. Someone has knitted him a hat.'], { at: 'The lake board' });
  f('gerald', 'photo', 2, ['Gerald 1.'], { at: 'A second sheet, forty years old' });
  f('oakbark', 'lamp', 2, ['On the Great Oak: W, T, and a place where the bark has healed over something cut out with more force than it needed.'], { o: 1, low: 'bark' });
  f('moths', 'lamp', 2, ['14, moth. 15, moth. 16, sticks. 17, moth. 18, moth (large). 19, never.'], { at: 'Fennick\u2019s list, his father\u2019s writing' });
  f('wicktin', 'lamp', 3, ['A lamp-wick tin in the door of the lamp in the lake, best before this coming March.'], { o: 1 });
  f('lateline', 'read', 2, ['Tomas, son of W. Sayer.', 'No father, no day. The ink has not had time to go brown.'], { o: 1, at: 'In the parish register, one entry in a different black', pk: ['register'] });
  f('jumper', 'mend', 2, ['Class 14, Infant\u2019s Garment. SECOND.', 'Nobody has ever pulled it on: the ribbing is as tight as a new purse.'], { at: 'The knitted jumper, label sewn inside the neck', pk: ['ticket'] });
  f('orderbook', 'post', 2, ['Green, with boat, age 7. Green, with boat, age 8. Green, with boat, age 9.', 'Pd. W. Sayer. She says it itches him.'], { at: 'The sheep\u2019s order book', pk: ['orders'] });
  f('boats', 'fish', 2, ['A drawer in Hollin\u2019s hut: four little boats, all rather bad, and one good one missing.'], { o: 1, pk: ['toys'] });
  f('photograph', 'photo', 2, ['Wren, laughing, and a small person beside her in a big coat, back to us.', 'Look again when you know. It is a woman, and that is a post cap.'], { at: 'The photograph', pk: ['photo'] });
  f('isagoose', 'walk', 1, ['BRAMBLE IS A GOOSE.', 'I am not.', 'He is, though. A.'], { at: 'Under the bench on the green' });
  f('dearavens', 'post', 3, ['Bramble\u2019s desk: forty Christmas letters from A.B., opened with a paper knife, in order, tied. On top a sheet headed Dear Avens, and nothing else. The paper has gone yellow round the words.']);
  f('rubbers', 'read', 2, ['Bramble\u2019s bin: nineteen pencil rubbers, all worn down on the same side.']);
  f('teatowel', 'cook', 2, ['A tea towel at Marigold\u2019s hangs from an iron key. It is much too big for any door on the green.'], { o: 1 });
  f('eggcups', 'dig', 3, ['Low Row, second cottage: a table laid for four, under forty years of silt. Four eggcups. Somebody was going to have an egg.'], { o: 1, water: 2 });
  f('stopped', 'photo', 3, ['Marigold, 21. She has STOPPED now.'], { at: 'Low Row, the doorstep: a pencil line on the frame', water: 2 });
  f('rope', 'plant', 3, ['The orchard bell\u2019s rope is shiny at the height of a hare, and again, a little lower, shinier.']);
  f('hush', 'cook', 4, ['Hush was for me, not for you. I was frightened. I\u2019m sorry. Mum.', 'The bottom of the card has been torn off, neatly. Quince has the other half. She says so if you ask. She says that is all she says.'], { heavy: 1, at: 'In the tin with the buttons, on the back of the cider recipe' });
  f('lamp19out', 'read', 3, ['Lamp 19, out.'], { at: 'Morwenna\u2019s log, every night for forty years, the last line', pk: ['logpage'] });
  f('pipshelf', 'fish', 2, ['Bit of plate (nice). Spoon (somebody\u2019s). Button, yellow (IMPORTANT, don\u2019t know why).'], { at: 'Pip\u2019s shelf at the Eel House, labelled in crayon' });
  f('height', 'mend', 3, ['Low on the wall of the ruin, a height chart. It has only two people on it, both grown up, both cheating.'], { pk: ['isbel'] });
  f('bench', 'walk', 1, ['For anyone going. Sit down a minute first. I.M.'], { at: 'The bench at the Pass, a brass plate rubbed bright' });
  f('funny', 'read', 4, ['I am sorry it was so funny.'], { o: 1, at: 'In the SORRY box at the chapel, one slip in a hand you have come to know from museum labels' });
  f('ribbon', 'harvest', 2, ['Your own marrow, on the morning it is big enough: somebody has been in the night and tied a small blue ribbon round it. Nobody has touched anything else.'], { pk: ['marrow'] });
  f('two', 'walk', 5, ['On the salt island, a hut with two pegs and a half-painted sign: TWO. The brush is still in the tin. It has set.'], { after: 1 });
  f('justlike', 'walk', 5, ['WHILE YOU WERE OUT: no message. I just like coming here.'], { card: 1, at: 'Tucked behind the peg, the last of them', after: 1 });
  f('button', 'dig', 1, ['A brass button with a post horn on it.'], { sell: 11 });
  f('enamel', 'dig', 2, ['A blue enamel \u201cO\u201d from the old post office sign.'], { sell: 14, pk: ['roundbook'] });
  f('hinge', 'fish', 2, ['The line comes up wrong over the lane: straight, heavy and square. A gate hinge.'], { sell: 9, water: 1 });
  f('wrenlast', 'letter', 4, ['Noll. I was on page 112. I looked up, and the lamp was going along the lane as usual, and then the water was going along with it. I know it was lit. I have never once been unsure. If it should ever go down, light the lamp. Wren'], { at: 'Last in Wick\u2019s box, never sent', pk: ['fivefifty'] });
  // Wren's letters: they come with the ordinary post
  f('w3', 'letter', 1, ['Look under the step by the notice board. Nobody looks down. I have built a whole life on nobody looking down. W.'], { at: 'A letter in green ink' });
  f('wboy', 'letter', 2, ['If they tell you about my boy, be kind. He was a great comfort to me. I know what he was. W.'], { at: 'A letter in green ink', need: 'sc.wheel' });
  f('wpool', 'letter', 3, ['I filled that pool with a bucket. It took me from Easter to June. People said, how pretty. W.'], { at: 'A letter in green ink', need: 'sc.pen' });
  f('minuteb', 'read', 4, ['Mrs Garrow was unwell and did not attend.'], { at: 'The minute book, any year of Garrow\u2019s', heavy: 1 });
  f('garrow', 'read', 4, ['H. Garrow, Reeve, 52. Chest. Entered in March, A.C.'], { at: 'Parish register, January, Year 1', pk: ['chest'], heavy: 1 });
  f('handlelabel', 'read', 4, ['HANDLE, iron. (No label could be thought of.)'], { o: 1, at: 'Not On Display, top shelf' });
  f('jarlabel', 'read', 4, ['JAR, one, contents purple. Not funny yet. Keep.'], { o: 1, at: 'Not On Display, a broken jar' });

  /* PLACES, by the map's own id first (storyPlaces, then a thing with that id); until the map has them, the nearest thing of a like kind.
     near: stand that far from it. Nothing here is a coordinate. */
  const places = {
    harbour: ['harbour', 'pier', 'jetty', 'boat'], green: ['notice-board', 'market-cross', 'well', 'fountain'], gate: ['garden-gate', 'gate', 'notice-board'], garden: ['garden', 'post-box'], shed: ['potting-shed', 'shed', 'toolshed', 'craft-bench'],
    postoffice: ['post-office', 'post-box'], marrow: ['post-office', 'post-box'], hall: ['lake-hall', 'hall'], landoffice: ['land-office', 'signpost', 'notice-board'], bakery: ['bakery', 'shop', 'stall'], bandstand: ['bandstand'],
    pool: ['sunken-pool', 'pool', 'pond', 'well'], posthouse: ['old-post-house', 'ruin', 'wall'], chapel: ['chapel', 'small-stone', 'cairn', 'standing-stone', 'sundial'], stone: ['small-stone', 'chapel', 'cairn', 'standing-stone', 'sundial'], oak: ['great-oak', 'oak', 'log-seat', 'campfire'], oldhouse: ['old-house', 'overfell', 'ruin'],
    orchard: ['cider-square', 'orchard', 'beehive', 'hive'], ring: ['pear-ring', 'orchard'], mill: ['mill', 'watermill', 'ld-mill'], race: ['race', 'weir', 'bridge'], hatch: ['hatch', 'weir', 'waterfall', 'falls', 'bridge'], lane: ['post-lane', 'lane-gate', 'lamp-19'], 'lamp-19': ['lamp-19', 'lane-lamp-19', 'island-seat', 'pier'], mere: ['lamp-19', 'lane-lamp-19', 'mere', 'pier'],
    pier: ['pier'], point: ['lighthouse'], hut: ['hollin-hut', 'hut'], wickhut: ['wick-hut', 'telescope'], pass: ['the-pass', 'signpost'], arch: ['arch'], twocoats: ['two-coats'],
  };
  /* THE CAST. id is the folk's id when they live in the vale; the rest have a stand-in until they move in (own: where they are to be found). */
  const cast = {
    noll: { name: 'Noll', folk: 'angler', sp: 'heron', c: { coat: '#55606a', fur: '#8d8f92' } }, pip: { name: 'Pip', folk: 'pip', sp: 'otter', c: { coat: '#3f6a72' } }, tam: { name: 'Tam', folk: 'tam', sp: 'mole', c: { coat: '#4f4a44' } }, bramble: { name: 'Bramble', folk: 'bramble', sp: 'badger', c: { coat: '#4a5a3e' } },
    quince: { name: 'Quince', folk: 'quince', sp: 'hare', c: { coat: '#96702c' } }, thistle: { name: 'Thistle', folk: 'thistle', sp: 'hedgehog', c: { coat: '#96495a' } }, wick: { name: 'Wick', folk: 'wick', sp: 'owl', c: { coat: '#5d4a63' } }, hollin: { name: 'Hollin', folk: 'hollin', sp: 'stag', c: { coat: '#3e4a3a' } }, perpetua: { name: 'Perpetua', folk: 'perpetua', sp: 'snail', c: { coat: '#2f4a7a' } },
    cushat: { name: 'Ambrose Cushat', sp: 'pigeon', c: { fur: '#8d8896', pale: '#c9b6c4', coat: '#5b2f4e', trim: '#c9a24c', style: 'waistcoat', hat: 'bowler', prop: 'none', glasses: false }, own: 'hall' }, marigold: { name: 'Marigold', sp: 'hen', c: { fur: '#b5652e', pale: '#e8c79a', coat: '#d8c49a', trim: '#c0452e', style: 'apron', hat: 'none', prop: 'pie', glasses: false }, own: 'bakery' },
    clem: { name: 'Clem', sp: 'toad', c: { coat: '#3a3a46', style: 'coat', hat: 'none', prop: 'stick', glasses: false }, own: 'bandstand' }, len: { name: 'Len', sp: 'dog', c: { coat: '#54616a', style: 'jumper', hat: 'cap', prop: 'none' }, own: 'harbour' }, fennick: { name: 'Fennick', sp: 'squirrel', c: { fur: '#a8532c', coat: '#4a4a3a', style: 'coat', hat: 'cap', prop: 'stick' }, own: 'green' },
    nib: { name: 'Nib', sp: 'hedgehog', c: { coat: '#6b3a34', style: 'jumper', hat: 'none', prop: 'none', tall: .8, glasses: false }, own: 'gate' }, tuck: { name: 'Tuck', sp: 'hedgehog', c: { coat: '#3c5262', style: 'jumper', hat: 'scarf', prop: 'none', tall: .8, glasses: false } }, morwenna: { name: 'Morwenna', sp: 'otter', c: { fur: '#7a746c', coat: '#2f3f52', style: 'coat', hat: 'cap', prop: 'book', glasses: true }, own: 'point' },
    coot: { name: 'Enid Coot', sp: 'coot', c: { fur: '#33343a', pale: '#e8e6de', coat: '#4a5a58', style: 'coat', hat: 'none', prop: 'book', glasses: true }, own: 'hall', from: 4 }, avens: { name: 'Avens', sp: 'badger', c: { coat: '#7a5a34', style: 'coat', hat: 'wide', prop: 'stick', glasses: false }, own: 'pass', from: 4 },
  };
  /* What a lamp held low shows: the page as it is, and what was rubbed out of it. */
  const low = {
    calendar: { title: 'The mill calendar', top: ['OCTOBER', '1. Bran, two sacks.', '2. Bran.', '3. Usual.'], under: 'No word from A.C. re Hatch.', kind: 'paper', pk: ['nobell'] },
    page: { title: 'The lighthouse page', top: ['Third October.', 'Wind light, W. Sea slight.', 'Seals, two.'], under: '3rd. Lane lamp lit 5.50. Island lamp out 6.10. Lights at the mill till dawn.', kind: 'paper', pk: ['fivefifty'], act: 4 },
    bark: { title: 'The Great Oak', top: ['W', 'T'], under: 'I', kind: 'bark', pk: [] },
    stone: { title: 'The small stone', top: [''], under: 'I', kind: 'stone', pk: ['onestroke'] },
  };
  /* THE SAME EVENING, told by six people. Five small things differ. Every telling stops where the lamp goes behind the wall. */
  const details = [['lamp', 'The lamp', { lit: 'lit', out: 'not lit' }], ['bell', 'The mill bell', { rung: 'rung', not: 'not rung' }], ['handle', 'The Hatch handle', { hand: 'in a hand', post: 'on its post' }], ['coat', 'The coat', { yellow: 'yellow', green: 'green' }], ['laugh', 'Who is laughing', { all: 'everybody', boy: 'the boy', none: 'nobody' }]];
  const tellings = {
    cushat: { act: 1, need: 'joke', lamp: 'out', bell: 'rung', handle: 'post', coat: 'green', laugh: 'all' }, pip: { act: 2, need: 'toys', lamp: 'out', bell: 'not', handle: 'post', coat: 'green', laugh: 'boy' }, marigold: { act: 2, need: 'samewords', lamp: 'out', bell: 'rung', handle: 'post', coat: 'green', laugh: 'boy' },
    noll: { act: 3, need: 'nobell', lamp: 'lit', bell: 'not', handle: 'hand', coat: 'yellow', laugh: 'none' }, hollin: { act: 4, need: 'brookpath', lamp: 'lit', bell: 'not', handle: 'hand', coat: 'yellow', laugh: 'none' }, wick: { act: 4, need: 'fiveminutes', lamp: 'lit', bell: 'not', handle: 'hand', coat: 'yellow', laugh: 'none' },
  };
  const finds = {}; for (const r of F) finds[r.id] = r;
  return { packets: P, finds, places, cast, low, details, tellings };
}
/* ---------- somewhere to talk to someone. CHECK EVERY NUMBER on the day of every release, then change `checked`. ---------- */
const US_SUPPORT = Object.freeze({
  checked: '2026-12-26', confirmed: true,   // (each number read on its own organisation's pages that day; RAINN's through a search of rainn.org)
  words: 'If any of this is close to home, you do not have to carry it on your own, and it is never too late to talk to someone. You deserve to be believed.',
  now: 'In danger now: your local emergency number.',
  rows: Object.freeze([
    { c: 'UK', name: 'Rape Crisis England & Wales', no: '0808 500 2222', h: 'free, day and night, 16 and over' }, { c: 'UK', name: 'Rape Crisis Scotland', no: '08088 01 03 02', h: 'free, every day, 5pm to midnight' },
    { c: 'UK', name: 'National Domestic Abuse Helpline', no: '0808 2000 247', h: 'free, day and night' }, { c: 'UK', name: 'Samaritans', no: '116 123', h: 'free, day and night' },
    { c: 'US', name: 'RAINN', no: '800 656 4673', h: 'free, day and night' }, { c: '', name: 'Elsewhere', no: 'findahelpline.com', web: 'https://findahelpline.com' },
  ]),
});
/* ---------- the card everyone reads first, exactly as written ---------- */
const US_CARD = Object.freeze({
  title: 'This vale has two stories.',
  p: ['The garden, the fishing, the fairs, the building and the people are all here for everybody, and they are complete on their own.',
    'There is also *the Understory*, for adults: a mystery in the village, and the cases of the city. They deal with rape, violence in a marriage, murder, drugs, corrupt police and racism, and with grief. There is talk of a child\u2019s death.',
    'In the city some violence is shown: a body, blood, a beating, an overdose. Rape is never shown and never described.'],
  yes: 'Turn on the Understory', no: 'Just the garden', more: 'Tell me more before I choose',
  small: 'You can change this at any time in Settings. Any scene can be skipped, and a skipped scene tells you in one line what you need to know. Nothing in the garden is ever locked behind it.',
  list: ['Rape. In the village it was done to two women, forty years ago. They say so, plainly, in a sentence. It is never shown and never described.', 'Violence in a marriage. It is spoken about, years later. It is never shown.', 'A killing in the village. You will learn how it was done. You will not see it.', 'The city. A woman reports a rape and has to be believed. You see what came before and what came after, never the act.', 'The city. You will see a dead man, blood, a police beating and a man near death from a drug.', 'Racism, spoken by people who mean it.', 'A village that kept quiet, and jokes that turn out not to be kind.', 'Grief.', 'No child is harmed in the village\u2019s story. You will be told that one was. This is a small spoiler and we would rather you had it.'],
});
