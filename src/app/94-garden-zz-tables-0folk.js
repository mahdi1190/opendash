/* ============================================================
   TABLE GAMES: THE FOLK AT THE TABLE. How well each villager plays, what they will risk in a day, and what they say over a game. How well
   somebody plays each game is theirs for good, so choosing whom to call over is choosing how hard the game will be.
     GT_FOLK             villager's id -> { skill: 1..10 in general, at: {game: 1..10} what they are known for, purse: coins a day (twenties), lines: { come, start, win, lose, draw, bet, poor } }
                         (win: they won. lose: they lost. bet: they agree to play for coins. poor: no coins left today)
     gtSkill(id, game)   1..10 at that game: what `at` says, else their skill, up to two better or worse (4 for somebody unknown)
     gtSkillWord(id, game)  the same as a few words      gtBest(id)  the game they are best at
     gtPurse(id)         their coins for a day; 40 for somebody unknown
     gtFolkLine(id, kind)  one of their lines, never the same one twice running; '' when there is none
   The lines fit any game (no pieces, cards or dice in them) and keep to what everybody in the vale knows: nothing of the Understory.
   ============================================================ */
const GT_FOLK = Object.freeze({
  pip: { skill: 1, at: { four: 4, mancala: 4, dots: 5 }, purse: 60, lines: {
    come: ['I’m here! I ran! I’m dripping on your table a bit.', 'A game! I know nearly all of the rules! I know one of them!'],
    start: ['Off we go! Which ones are mine?', 'I’ve got a plan! It’s gone. I’ll get another.'],
    win: ['I won? I won! I’m telling the heron!', 'Did I do that? I was just moving the nice ones!', 'I’m going to swim a lap of honour. Watch the pier!'],
    lose: ['You’re so good! I was looking at a duck!', 'That was brilliant! What happened?', 'I nearly had you! Well, I nearly had a turn I understood.'],
    draw: ['Nobody lost! We should always do that one!'],
    bet: ['Coins! Yes! They were only going to fall in the river!', 'I found these in the mud. They’re your problem now, or mine!'],
    poor: ['I’m out of coins! I’ve got a wet pebble. It’s a good pebble.'] } },
  nib: { skill: 2, at: { dots: 6, four: 5 }, purse: 40, lines: {
    come: ['I’ll sit here. Tuck has to stand behind me and say nothing.', 'Roll up, roll up! It’s me. I’ve sat down.'],
    start: ['Prepare to be amazed. I usually am.', 'I shall now begin. Pretend there was a drum.'],
    win: ['Thank you, thank you. I’ll be here until bedtime.', 'I planned that from the start. The start of just now.', 'A bow for the winner! Mind the prickles.'],
    lose: ['I was acting. That was me acting somebody who loses.', 'Best of three? Best of nine? I’ve got all day.', 'The crowd is stunned. The crowd is Tuck.'],
    draw: ['Both of us win. That’s how I’ll tell it, anyway.'],
    bet: ['Real coins? Say it louder, so people gather.', 'I’m putting in the puppet money. The puppets don’t know.'],
    poor: ['The show has run out of money. It happens to all the great ones.'] } },
  clem: { skill: 2, at: { liar: 6, dominoes: 5, chess: 1 }, purse: 80, lines: {
    come: ['Room for one more? Good. I’ve brought my own humming.', 'I’ll sit. I’ve been waving a stick at people since noon.'],
    start: ['From the top, then. All together.', 'And a one, and a two. You go, I’ve lost count.'],
    win: ['Well! That came in on the beat for once.', 'Play that again. I want to hear how I did it.', 'I won? Somebody tell the trombones.'],
    lose: ['I was fine until the middle. It’s always the middle.', 'Lovely finish. I’d have taken it slower.', 'I came in early. Early is my whole trouble.'],
    draw: ['We finished together. The band has never managed that.'],
    bet: ['Go on, for coins. It’s how I lost my second-best stick.', 'I’m in. That’s the new drum skin on the table, so be kind.'],
    poor: ['All spent. The rest of the day is a rest. Four beats, very long.'] } },
  tuck: { skill: 3, at: { five: 7, chess: 2 }, purse: 20, lines: {
    come: ['Nib said I couldn’t sit still for a whole game. Watch me.', 'I’ve brought a biscuit. It’s for the difficult part.'],
    start: ['Ready. Don’t look at my face, it gives things away.', 'You go first. I like to see how it’s done.'],
    win: ['Oh! Is that it? Did I get to the end?', 'I won, and I’ve still got half my biscuit.', 'Can you tell Nib? It sounds better from somebody else.'],
    lose: ['I knew you’d do that. I just didn’t know when.', 'That’s all right. I liked the part before that.', 'My scarf was in the way. Some of the time.'],
    draw: ['Same as each other. Me and Nib do that a lot.'],
    bet: ['For coins? I’ve got some. They’re warm, I’ve been holding them.', 'All right. If I lose, we say it was Nib’s money.'],
    poor: ['That was all of it. I had to be home soon anyway. Quite soon.'] } },
  quince: { skill: 3, at: { eights: 7, poker: 1 }, purse: 100, lines: {
    come: ['Budge up! I’ve brought honey. Mind your sleeves.', 'I’ve got until the bees want me. They’re not good at waiting.'],
    start: ['A slow start is a fat finish. Made that up. Your go?', 'Let’s have a look. Oh, there’s a lot of it, isn’t there?'],
    win: ['Ha! That’s a jar’s worth of winning!', 'I counted right! I count all day, it had to pay off.', 'The bees will be unbearable about this.'],
    lose: ['You sneaky thing! Have a biscuit. You’ve earned it.', 'I stopped to count something and lost the lot.', 'Well played! I’d be crosser, but it’s a lovely day.'],
    draw: ['Level! Like a well-filled jar.'],
    bet: ['Go on! It’s only honey money. There’s always more honey.', 'A coin on the table keeps you awake. Made that up. I’m in!'],
    poor: ['Not a coin left! I could owe you a jar. I’m not betting the bees.'] } },
  marigold: { skill: 4, at: { mancala: 8, blackjack: 6, chess: 3 }, purse: 240, lines: {
    come: ['Ooh, a sit down. I’ve been on my feet since three, my love.', 'Shove along. I’ve got a batch in, so I can smell the time.'],
    start: ['Clean hands? Good. Off we go, my love.', 'I’m sweet as a bun until we start. We’ve started.'],
    win: ['There we are. Golden on top and done in the middle.', 'Sorry, my love. Have a bun. Have the big one.', 'I told you I turn into a monster after the first one.'],
    lose: ['You little devil. No, you can still have a bun.', 'I had it, and I let it go cold.', 'That’s me flattened. I’ve rolled pastry thicker.'],
    draw: ['Cut down the middle, both halves the same. I do like that.'],
    bet: ['For coins? Let me wipe the flour off them, my love.', 'I’m in. It’s been a good week for iced fingers.'],
    poor: ['Till’s empty, my love. Come back when the morning loaves are out.'] } },
  tam: { skill: 4, at: { morris: 8, go: 6 }, purse: 60, lines: {
    come: ['Came up for this. It’s bright. Carry on.', 'A chair. Right. Don’t often go up to sit down.'],
    start: ['Right. You’ll have to tell me if you do anything far away.', 'Ready. I’ll go by feel.'],
    win: ['I won. Thought you’d want to know.', 'Dug you out of that one.', 'Huh. That’s going in a side tunnel. The good one.'],
    lose: ['Buried. Fair enough. I know the feeling.', 'Didn’t see that. Don’t see most things.', 'You win. I’ll be under the table for a bit.'],
    draw: ['Level. Like a good floor.'],
    bet: ['Coins. Right. These have been underground. They still count.', 'All right. I dug them up, I can put them down.'],
    poor: ['No coins. There’s more down there. Takes a day to find them.'] } },
  fennick: { skill: 5, at: { four: 8, reversi: 7, poker: 3 }, purse: 60, lines: {
    come: ['I can stop until dusk. Then I’m wanted.', 'I’ll take the end where the light’s decent.'],
    start: ['After you. I’m not properly awake until the evening.', 'Hands where we can both see them, and off we go.'],
    win: ['There. Lit, trimmed and shut.', 'That went well. I’ll have a nut on that.', 'I go round everything twice. That’s all I did there.'],
    lose: ['Out like a wet match.', 'You had me from about halfway. I saw it coming up the lane.', 'Good game. I’ll be going over it on my round.'],
    draw: ['Neither of us in the dark, then. Suits me.'],
    bet: ['A few coins, yes. I’ve only to remember where I put them.', 'All right. That’s wick money, so I’ll be careful with it.'],
    poor: ['Pockets are down to nuts. I’m not staking the nuts.'] } },
  hollin: { skill: 5, at: { morris: 8, go: 7, liar: 2 }, purse: 40, lines: {
    come: ['I’ll sit. If nobody minds.', 'Good table, this. Oak.'],
    start: ['Go on, then.', 'You start. I’ll watch how it goes.'],
    win: ['Mine, I think.', 'That’s that done.', 'Went my way. It was close, though.'],
    lose: ['Yours. Well played.', 'Fair. I should have seen it.', 'You cut that clean.'],
    draw: ['Even. That’ll do me.'],
    bet: ['All right. A few.', 'That’s a morning’s logs. Go on.'],
    poor: ['That’s me out. I’ll chop some more tomorrow.'] } },
  len: { skill: 5, at: { dominoes: 9, poker: 7, chess: 4 }, purse: 120, lines: {
    come: ['Shop’s shut. Well, it’s open, but I’m here.', 'Give me the seat that doesn’t wobble. I know which it is.'],
    start: ['Right. Lines in the water.', 'I’ve sold rods to better players than me. Let’s see about you.'],
    win: ['Landed it. Took some reeling in, too.', 'I’ll have that weighed and put on the wall.', 'You were on the hook a while there. I didn’t like to say.'],
    lose: ['Slipped the net. The good ones always do.', 'You’ve played this before. Or you’re lucky. Both are annoying.', 'Fair catch. In a week I’ll be telling people it was bigger.'],
    draw: ['Tangled. Best thing is to cut the line and have tea.'],
    bet: ['Coins it is. No refunds, same as the shop.', 'Go on. I sold a bucket this morning, I’m feeling rich.'],
    poor: ['Till’s dry. I can do you a deal on a bucket.'] } },
  bramble: { skill: 6, at: { draughts: 9, morris: 8, eights: 4 }, purse: 80, lines: {
    come: ['I shall sit on the north side. This is the north side. I checked.', 'I have allowed forty minutes for this. I have written it down.'],
    start: ['I have read the rules. There is a comma missing.', 'Begin. I shall be making a small sketch as we go.'],
    win: ['That is correct.', 'I have won. I shall mark the spot.', 'It went as I had drawn it. The drawing was very good.'],
    lose: ['I disagree with that. I accept it. I disagree with it.', 'I took a wrong turning. It was not on my plan.', 'You have won. I shall note it down, in the smaller handwriting.'],
    draw: ['A draw. The border runs exactly down the middle.'],
    bet: ['For coins. Very well. I shall keep the accounts.', 'I accept. This was put aside for blue ink.'],
    poor: ['I have reached the edge of my money. There is nothing past it.'] } },
  cushat: { skill: 6, at: { poker: 8, chess: 7, four: 4, liar: 3 }, purse: 300, lines: {
    come: ['Hear it, hear it! I have sat down. The chair is bearing up.', 'My dears, a table! Do say there’s a bun with it.'],
    start: ['Let play commence! I do enjoy saying that.', 'I should warn you I’m dreadful at this. I say so every time.'],
    win: ['Hear it! A victory! I shall cry it twice, for the back.', 'Oh, what luck! Shall we call it luck, my dear? It’s politer.', 'I’m as surprised as you are. Is my waistcoat straight?'],
    lose: ['Beaten! It won’t be in the news. There’s no room today.', 'Oh, well done, my dear. I shall be brave about it over cake.', 'The bowler is off to you. Briefly. There’s a breeze.'],
    draw: ['A draw! Everybody is pleased and nobody has to make a speech.'],
    bet: ['Coins! Splendid. I do like a game with a jingle in it.', 'Put me down for some, my dear. I’ve a pocket that needs airing.'],
    poor: ['Hear it! The purse is empty. The purse declines to comment.'] } },
  thistle: { skill: 7, at: { eights: 9, mancala: 9, chess: 5 }, purse: 100, lines: {
    come: ['Let me get settled, dear. There. No, there. There.', 'I’ve left the soup on low, dear. We’ve time for a good one.'],
    start: ['You begin, dear. Have you eaten?', 'Slowly, dear. Nothing good was ever done at a boil.'],
    win: ['Oh, I’ve won, dear. Have some soup, it takes the edge off.', 'I let that simmer, dear. It came up lovely.', 'You were doing so well. I felt quite bad. Then I did it.'],
    lose: ['Well done, dear! You’ve got colour in your cheeks now.', 'You’ve boiled me dry, dear.', 'Clever thing. The frogs will want to hear about this.'],
    draw: ['Half a bowl each, dear. That’s the nicest way.'],
    bet: ['For coins, dear? How wicked. Let me find my purse.', 'Go on, then. It’s only the onion money.'],
    poor: ['That’s the purse empty, dear. You can still have soup.'] } },
  angler: { skill: 7, at: { draughts: 9, dominoes: 8, five: 4 }, purse: 40, lines: {
    come: ['I’ll sit. The fish can manage without me.', 'Quiet game, is it? Good. I’m your man.'],
    start: ['No hurry. There never is.', 'Go on. I’m used to waiting.'],
    win: ['Sat still and it came to me. They do, mostly.', 'Forty years of waiting for a nibble. That’s the whole trick.', 'That’s a keeper.'],
    lose: ['Got away from me. It was this big.', 'Well fished. I never felt the line go.', 'Yours. I’ll go and tell the perch. They’ll be pleased.'],
    draw: ['Nobody caught anything. Still a good day out.'],
    bet: ['A coin or two. It’s only bait, when you think about it.', 'All right. Don’t spend it on a boat.'],
    poor: ['Nothing left but maggots. I don’t suppose you’d take maggots.'] } },
  morwenna: { skill: 8, at: { chess: 9, reversi: 9, eights: 5 }, purse: 140, lines: {
    come: ['Wind’s in the west and nothing’s due. I can spare an hour.', 'I’ll face the water, if it’s all the same to you.'],
    start: ['Clear sky, light airs. Begin.', 'I’ve cleaned my glasses. You may take that as a warning.'],
    win: ['I saw that coming from about two miles out.', 'You were showing signs of weather for some time.', 'Safely in. I’ll put it down as a fair passage.'],
    lose: ['Well. That came up out of a clear sky.', 'Aground. My own steering. I’ll say so before you do.', 'You kept that well below the horizon. Good.'],
    draw: ['Dead calm. Neither of us is going anywhere.'],
    bet: ['For coins. Very well. The glass is steady.', 'I’ll stake a little. The Point has very few shops.'],
    poor: ['Tide’s out, as far as my purse goes. It turns tomorrow.'] } },
  avens: { skill: 8, at: { go: 10, dominoes: 6 }, purse: 160, lines: {
    come: ['Is this table level? No. Never mind. I’ll allow for it.', 'I’ll get my boots under here, if the table can take it.'],
    start: ['Right. Let’s see how the ground lies.', 'Go ahead. I’ll be doing sums, don’t let it put you off.'],
    win: ['It all runs downhill if you’re patient. That’s drains for you.', 'I made that about two inches in it. Good game.', 'You sprang a leak around the middle. I only followed it.'],
    lose: ['Hm. I was out by one. I’ll be cross about that until supper.', 'Solid work. I looked for a crack and there wasn’t one.', 'You had the high ground. I didn’t spot it till I was wet.'],
    draw: ['Dead level. You don’t often see that. I’d like to measure it.'],
    bet: ['Coins, yes. I’ve worked out what I can lose. It’s this much.', 'All right. It’s boot money, but the boots are good for a year.'],
    poor: ['Drained. You’ll forgive me, I had to say it once.'] } },
  coot: { skill: 9, at: { poker: 10, liar: 10, blackjack: 9, chess: 6, go: 5 }, purse: 20, lines: {
    come: ['Good afternoon. I have brought a flask and a pencil.', 'I will sit here. You need not make conversation.'],
    start: ['I have read the rules. Both sides of the sheet.', 'You may begin. I am enjoying myself. This is my face.'],
    win: ['That is the end. I have won. Please initial here.', 'It was all in order. I only finished the page.', 'You made one error. It was quite a large one.'],
    lose: ['I have lost. I have checked it twice, and I have.', 'That was within the rules. I looked.', 'Well played. I have pressed quite hard with the pencil.'],
    draw: ['A draw. There is a box for that. It is seldom used.'],
    bet: ['I am allowed a small sum for sundries. This is a sundry.', 'Coins. Very well. I shall want them counted in front of me.'],
    poor: ['The sum for today is spent. A new sum begins in the morning.'] } },
  wick: { skill: 9, at: { chess: 10, chess4: 10, five: 10, dots: 6, dominoes: 5 }, purse: 120, lines: {
    come: ['It is rather light out for this. I shall manage. I shall squint.', 'What has four legs and never walks? This table. I have others.'],
    start: ['I shall sit very still now. Do not be alarmed.', 'Begin. I have all night. I generally do.'],
    win: ['I saw it some while ago. I did not like to interrupt.', 'What is yours until I take it? That game. It is a new riddle.', 'Hoot. Forgive me. That one was for joy.'],
    lose: ['How very... No. Well done. I shall be up all night regardless.', 'I looked all the way round, and it was in front of me.', 'A riddle: who lost? I do not care for the answer.'],
    draw: ['Half and half, like a moon in its first week.'],
    bet: ['Coins are small moons one may spend. I accept.', 'Very well. I shall keep both eyes on it. They are large eyes.'],
    poor: ['What is round, and shines, and is not in my purse? Quite.'] } },
  perpetua: { skill: 10, at: { mancala: 10, reversi: 10, go: 9, chess: 8, four: 7, five: 6 }, purse: 200, lines: {
    come: ['I set off for this table this morning. I am in good time.', 'I shall sit. You may talk while I do it. There will be time.'],
    start: ['I do not hurry. You may find that you do.', 'Do begin. I have already thought about it.'],
    win: ['There. Delivered.', 'I had one good idea, on Tuesday, and I kept to it.', 'You were very quick. I have often noticed that about people.'],
    lose: ['I have lost. How interesting. I must have rushed.', 'Well. I shall think about that all the way home. That is days.', 'You were right and I was slow. I am usually both.'],
    draw: ['We have arrived together. That has never happened to me before.'],
    bet: ['For coins. Certainly. I shall count them out. Do sit back.', 'I accept. I have been saving since before you sat down.'],
    poor: ['My purse is empty. More is on its way. It is coming by post.'] } },
});
const _gtfWords = Object.freeze(['still learning the rules', 'plays with more hope than plan', 'has a good day now and then', 'will give you a friendly game', 'knows what they are doing',
  'will punish a careless go', 'quietly good at this', 'thinks a long way ahead', 'hardly ever beaten', 'has never lost at home']);
const _gtfLast = new Map();   // ('id|kind' -> the line said last)
const _gtfRow = (id) => (Object.hasOwn(GT_FOLK, id) ? GT_FOLK[id] : null);
/** How well a villager plays a game: 1..10. The three boards of Go are one game. */
function gtSkill(id, game) { const r = _gtfRow(id), g = /^go\d/.test(game || '') ? 'go' : game || ''; if (!r) return 4; if (!g) return r.skill; return Object.hasOwn(r.at, g) ? r.at[g] : Math.max(1, Math.min(10, r.skill - 2 + gardenHash('table|' + id + '|' + g) % 5)); }
/** The id of the game they are best at. */
function gtBest(id) { const r = _gtfRow(id); if (!r) return ''; const k = Object.keys(r.at).sort((a, b) => r.at[b] - r.at[a])[0]; return k === 'go' ? 'go9' : k; }
/** The same in a few words, for the list of whom to call over. */
function gtSkillWord(id, game) { return _gtfWords[gtSkill(id, game) - 1]; }
/** The coins they will risk in a day. */
function gtPurse(id) { const r = _gtfRow(id); return r ? r.purse : 40; }
/** Something they say at the table; kind: 'come', 'start', 'win', 'lose', 'draw', 'bet' or 'poor'. (The only line of its kind is said again.) */
function gtFolkLine(id, kind) {
  const r = _gtfRow(id), all = r && Object.hasOwn(r.lines, kind) ? r.lines[kind] : null; if (!all || !all.length) return '';
  const k = id + '|' + kind, last = _gtfLast.get(k), L = all.length > 1 ? all.filter(t => t !== last) : all, t = L[Math.floor(Math.random() * L.length)];
  _gtfLast.set(k, t); return t;
}
