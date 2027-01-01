/* ============================================================
   FOLK TO PLAY WITH: the words (PURE). Every line each villager says for this lane, in their own voice (the story bible, section 2:
   the surface stays cosy; nothing from the vale's darker threads comes through a chore, a party or a dish; no guilt about being away).
   {name}, {thing}, {day}, {want} are filled at runtime. No real people's names: friends' first names come from the friends list.
   ============================================================ */
/** Everyone's favourite dish (step 2): hints a and b (the first; you hear one, a friend most likely the other), c (what goes in, in their
 *  voice), d (the dish's name); happy (the right one); news (one new thing about them, said once); wrong (a dish that is not it). */
const P3_FAV_WORDS = Object.freeze({
  pip: Object.freeze({ hints: ['Something from the river with a lid on, so it can’t swim off.', 'A fish that’s been tucked in under a crust. For its own good.', 'A fish, and flour from the mill on top. Like a blanket.', 'Fish pie! I’d swim the whole river for a fish pie.'],
    happy: 'FISH PIE! With a lid! You remembered the lid!', news: 'When I was small I thought pies grew on the bottom of the river. I looked for years. I still look, a bit.', wrong: 'Ooh. That’s lovely. You keep it, though: I’d only drop it in the river.' }),
  quince: Object.freeze({ hints: ['From a hen and from a bee. I’d follow you anywhere for it.', 'Something wobbly and golden. The bees did half of it.', 'An egg and some honey, cooked slow. Slower. Slower than that.', 'Honey custard. There. I’ve said it. Now you have to make it.'],
    happy: 'Honey custard! Oh, the bees will be so proud of both of us.', news: 'I count the spoonfuls when I eat custard. I always lose count at nine. It’s the best part.', wrong: 'That’s lovely. You keep it, though: I’d only give it to the bees.' }),
  tam: Object.freeze({ hints: ['Roots. Lots of roots. All in one pot. Thought you’d want to know.', 'Things that grew downwards. Lots of them. One pot.', 'Three things from the veg patch. Big ones. Muddy is fine.', 'A very big stew. The biggest. I’ll know if it isn’t.'],
    happy: 'A very big stew. That is a very big stew. I’m having a moment.', news: 'I eat stew in the dark. Can’t see the bits. I like all the bits anyway.', wrong: 'That’s nice. You keep it. I’d only put it in a side tunnel and forget.' }),
  bramble: Object.freeze({ hints: ['A fish, and something that smells good. I draw it first.', 'Something from the water, baked with a green thing. I have notes.', 'A fish and a herb. Baked. Not fried. I will know.', 'Baked fish. I have drawn eleven. I have eaten twelve.'],
    happy: 'Baked fish! I shall draw it, and then I shall eat it, in that order.', news: 'My first map was of a fish. A very bad map. The fish was lost for a week.', wrong: 'Thank you. You keep it, though. I would only draw it and let it go cold.' }),
  thistle: Object.freeze({ hints: ['Soup, dear, with herbs in. Soup without herbs is just hot water with ideas.', 'Something warm in a bowl with a green bit floating. The frogs like the green bit.', 'A vegetable and a herb, dear. Simmered. Like a good long talk.', 'Herb broth. My mother’s, and her mother’s, and now yours.'],
    happy: 'Herb broth! Oh, dear. Sit down, sit down. Now I’m the one being looked after.', news: 'I stir my broth and tell it about my day. It listens better than most people. Better than frogs.', wrong: 'That’s lovely, dear. You keep it, though: I’d only give it to the frogs.' }),
  wick: Object.freeze({ hints: ['Something round and pale, like the moon, but you can eat it.', 'Flat. Round. Golden at the edges. A full moon that has been in a pan.', 'An egg and flour from the mill. Flipped. Badly, ideally.', 'Pancakes. There. I am an owl who likes pancakes. Tell nobody.'],
    happy: 'Pancakes. A whole moon, and I am allowed to eat it.', news: 'I once tried to catch the moon in a puddle. I got very wet. I still think it was in there.', wrong: 'Thank you. You keep it, though. I only eat at night, and only round things.' }),
  angler: Object.freeze({ hints: ['Not fish. Anything but fish. Eggs, and something green.', 'Something a hen gave you, folded over. With a bit of garden in it.', 'An egg and a vegetable. Folded. No fuss.', 'An omelette. Plain sort of man, plain sort of supper.'],
    happy: 'An omelette. And not a fish in sight. You’re a good one.', news: 'Forty years of fishing. I put most of them back. Don’t tell the lake. It thinks I’m fierce.', wrong: 'Kind of you. Keep it, though. I’ve my own supper, and it’s mostly bread.' }),
  hollin: Object.freeze({ hints: ['Plain. A small loaf. Nothing fancy.', 'Something from the mill. Twice. Baked.', 'Flour, twice over. That’s all a loaf wants.', 'A small loaf. That’s all.'],
    happy: 'A loaf. Still warm. ... Thank you.', news: 'I split the wood before I eat. Every day. The bread waits. It doesn’t mind.', wrong: 'Kind. Keep it. I eat plain.' }),
  perpetua: Object.freeze({ hints: ['Two flowers. And some nerve.', 'Something pretty you are not supposed to eat. Two of them.', 'Two flowers from your beds, on a plate. Eaten slowly, which is how I do everything.', 'Petal salad. I know. I know.'],
    happy: 'Petal salad! I shall eat it slowly. I shall be eating it until spring.', news: 'I have delivered nine thousand letters. I have been sent one. It was from me. It came late.', wrong: 'How kind. You keep it. It would take me a week to eat, and I am expected.' }),
});
/** Said with a hint after a wrong dish: the next, warmer hint. */
const P3_FAV_WARMER = Object.freeze(['Warmer, though. Think about this:', 'Not that one. Here’s a better clue:', 'Close-ish. Try this:']);
/** The festivals' day lines (step 1): one a villager a festival day, joined to their talk. */
const P3_FEST_LINES = Object.freeze({
  supper: Object.freeze({
    pip: 'The harvest supper! I’m sitting at the end. The end gets the crusts. Crusts are the best bit and nobody knows.',
    quince: 'Harvest supper tonight. I’ve brought a pot of honey for every plate. I counted the plates. Then I counted them again.',
    tam: 'Supper on the green. Long table. I sit where the roots are. Under it, mostly.',
    bramble: 'The harvest supper. I have drawn the table. It is longer in the drawing. I added a leaf for you.',
    thistle: 'Supper tonight, dear. Bring yourself and an appetite. I’ll bring the soup. I always bring the soup.',
    wick: 'Harvest supper. It gets dark during pudding now. That is the best part of the year.',
    angler: 'Supper on the green. I sit at the end and listen. Somebody always tells the pike story wrong.',
    hollin: 'Supper on the green. I’ll be at the far end. It suits me there.',
    perpetua: 'The harvest supper. I set off for it on Tuesday. I shall be there in good time for pudding.',
  }),
  midfire: Object.freeze({
    pip: 'The midsummer fire! I’m going to jump it. Once. Maybe twice. My tail’s not been singed since last year.',
    quince: 'Midsummer! The shortest night. I always mean to stay up for all of it. I always manage most of it.',
    tam: 'Midsummer fire. Warm on the front, cold on the back. Like every party.',
    bramble: 'The midsummer fire. I shall stand at a sensible distance and draw it. It moves too much.',
    thistle: 'The midsummer fire, dear. Stand by me, I’ll keep the sparks off you.',
    wick: 'Midsummer. The night is so short I hardly get started. I come to the fire to make up for it.',
    angler: 'Midsummer fire. Good. A man can sit by a fire and not be asked a thing.',
    hollin: 'I cut the wood for it. I won’t stand too close.',
    perpetua: 'The midsummer fire. I arrive at it every year, in the end.',
  }),
  lanterns: Object.freeze({
    pip: 'Lantern night! I always want to swim out after mine. I don’t. Mostly I don’t.',
    quince: 'Lanterns on the water tonight. I put mine out for the bees. They’re asleep. They’ll know.',
    tam: 'Lantern night. Little lights on the water. I watch from the bank. I don’t do water.',
    bramble: 'Lantern night. I mark where each one goes on my map. They never stay where I put them.',
    thistle: 'Lantern night, dear. One for someone, or for nothing. Nobody asks which.',
    wick: 'Lantern night. Lights on the water, and the sky above it. I don’t know where to look. I love it.',
    angler: 'Lanterns. They drift out over the water and the fish come up to look. So do I.',
    hollin: 'Lanterns tonight. I’ll watch from the back.',
    perpetua: 'Lantern night. A lantern is a letter you do not have to deliver. I find that restful.',
  }),
  wassail: Object.freeze({
    pip: 'Wassail! We sing to your oldest tree. It doesn’t sing back. I keep hoping.',
    quince: 'Wassail at dusk! I lead the singing. I know all the words. I made some of them up.',
    tam: 'Wassail. Singing to a tree. The tree’s roots are under me, so I hear it twice.',
    bramble: 'Wassail tonight. Singing to your oldest tree. I sing quietly, in the correct key.',
    thistle: 'Wassail at dusk, dear. Bring a cup. We sing to the tree so it remembers what it’s for.',
    wick: 'Wassail. I hoot the low part. Someone has to.',
    angler: 'Wassail. I’ll come and stand at the back and hum.',
    hollin: 'Wassail. I’ll hear it from here.',
    perpetua: 'Wassail. I have started out already. I shall be there for the last verse.',
  }),
});
/** Sitting down with them at the supper, warming your hands with them at the fire, watching from the bank. */
const P3_FEST_JOIN = Object.freeze({
  supper: ['You sit down at the long table. Somebody passes you the bread before you ask.', 'You squeeze in on the bench. It is warm, and loud, and nobody minds.', 'You sit with them a while. Pip tells the pike story wrong. Nobody corrects him.'],
  midfire: ['You warm your hands with them. The fire pops. Pip jumps.', 'You stand in the warm with them. Somebody hums. It is a very short night.', 'You warm your hands. The sparks go up and out over the vale.'],
  lanterns: ['You watch the lanterns drift out with them. Nobody says anything. It is nice.', 'You stand on the bank with them. The lights go out over the water, slow as anything.', 'You watch with them a while. One lantern goes the wrong way. Everyone cheers it.'],
});
/** Wassail, at your oldest tree: the song's words in the talk card (Quince leads). */
const P3_WASSAIL_LINES = Object.freeze([
  'Old tree, old tree, we sing to you: the winter’s long, but you’ll come through.',
  'Bear us apples, bear us shade, bear the swing the children made. Wassail!',
]);
/* ---------- villager birthdays (step 5) ---------- */
/** How the hint-giver says what they want (a week before), and what the birthday villager says on the day. */
const P3_BDAY_WORDS = Object.freeze({
  pip: Object.freeze({ want: 'a fish. A proper one, with fins on', hello: 'It’s my birthday! I’m older! I can feel it in my whiskers!', right: 'A fish! For me! On my birthday! I’m going to carry it about all day.', news: 'I was born on a wet day. I’ve liked wet days ever since. Dry days are fine. They’re just dry.', thanks: 'For me? Oh, that’s lovely. I’ll keep it in my hat.' }),
  quince: Object.freeze({ want: 'a flower. Any flower. The bees will judge it, so a good one', hello: 'It’s my birthday! The bees know. They’ve been buzzing at me since dawn.', right: 'A flower! Oh, the bees are going to be so jealous.', news: 'I was born under the orchard. My mother says I came out counting. I don’t remember. I believe her.', thanks: 'For me? How kind! I’ll put it on the shelf with the good honey.' }),
  tam: Object.freeze({ want: 'something that was once underground and is now shiny', hello: 'It’s my birthday. I came up for it. Don’t make a fuss. A small fuss is fine.', right: 'A good stone. Shiny. From underground. You understood. I’m having another moment.', news: 'I was born in a tunnel under a cabbage. I’ve felt close to cabbages ever since.', thanks: 'For me. Right. Thank you. I’ll put it in a side tunnel. A special one.' }),
  bramble: Object.freeze({ want: 'a bug, so he can draw its legs. All of its legs', hello: 'It is my birthday. I have drawn a map of it. You are on it.', right: 'A bug! With legs! I shall draw every one of them. Twice.', news: 'I was born in the mill yard. The first thing I ever saw was a map on the wall. It was upside down. It still is.', thanks: 'Thank you. That is thoughtful. I shall note it down.' }),
  thistle: Object.freeze({ want: 'a vegetable. A good fat one, for the pot', hello: 'It’s my birthday, dear! I’m making soup. I always make soup. Today it’s birthday soup.', right: 'A vegetable! A good fat one! Oh, dear, the soup will be wonderful.', news: 'I was born at the end of summer, dear, in a pile of leaves. Some of me is still leaves, I think.', thanks: 'For me, dear? You shouldn’t have. I’m glad you did.' }),
  wick: Object.freeze({ want: 'a moth. He says he won’t eat it. He’ll look at it', hello: 'It is my birthday. Do not sing. Very well, sing. Quietly. After dark.', right: 'A moth. Look at it. I will not eat it. I will look at it all night.', news: 'I hatched at midnight. The first thing I saw was the moon. I thought it was my mother. It was not.', thanks: 'Thank you. I shall keep it in my hollow, where I keep the good things.' }),
  angler: Object.freeze({ want: 'something sweet. He never has anything sweet', hello: 'Birthday, they tell me. I’d forgotten. They never let me forget.', right: 'Honey. Something sweet. ... That’s very kind. That is very kind.', news: 'I was born by the water. My first word was “bite”. My mother thought it was a threat. It was fishing.', thanks: 'For me? Well. Thank you. I’ll put it by the bait. Not in it.' }),
  hollin: Object.freeze({ want: 'something that grows. That’s all', hello: 'Birthday. Don’t make anything of it.', right: 'Seeds. Something that grows. ... Thank you.', news: 'I planted a tree the day I was old enough to hold a spade. It’s taller than me now. Most things are, but it’s a good tree.', thanks: 'Kind. Thank you.' }),
  perpetua: Object.freeze({ want: 'something that smells nice, to carry', hello: 'It is my birthday. I set off to celebrate it last week. I have arrived.', right: 'A herb! Something that smells nice to carry. My round will smell of it for weeks.', news: 'I was born in a post box. I have never seen why that should surprise anyone.', thanks: 'How kind. I shall carry it with the post. It will be delivered to me, slowly.' }),
});
const P3_BDAY_SAY = Object.freeze({
  hint: (who, day, want) => `It’s ${who}’s birthday ${day}. ${who} wants ${want}. Don’t tell anyone I said.`,
  card: (n) => n > 1 ? `The card has ${n} names on it now. Yours is the neatest. Pip drew a fish.` : 'You sign the card. It is the first name on it. It looks lonely. It won’t for long.',
  cardAgain: 'You have signed it already. Your name is still there. It has not gone anywhere.',
  bunting: 'Hold that end! Higher. Higher. There! Look at that.',
  buntingTwo: 'One at each end, and up it goes across the door. It flaps when anyone goes by.',
  buntingUp: 'The bunting is up across the door. It flaps when anyone goes by.',
  buntingSelf: 'Somebody put the bunting up across the door at two. Nobody saw who. Everybody knows.',
  party: ['Happy birthday to you, happy birthday to you...', 'Make a wish! Not out loud. That’s the rule. Pip, that was out loud.'],
  slice: 'There is a slice of birthday cake for you, wrapped in a napkin. It is in your bag.',
  yours: ['Happy birthday! We all came. Well, most of us. Perpetua is on her way.', 'Cake! Make a wish. Don’t tell us. We’ll know anyway, by your face.'],
  yoursFriend: (n) => `It’s ${n}’s birthday in the vale today.`,
  yoursGift: (n) => `A birthday present from ${n} is waiting for you.`,
});
/* ---------- friendship keepsakes (step 4): what each one says at your door, by step ---------- */
const P3_KEEP_WORDS = Object.freeze({
  tam: Object.freeze({ 1: 'Here. My lucky trowel. I’ve got another one. It’s luckier. Don’t tell this one.', 2: 'A jar of worms. For your beds. They’re good workers. Better than me. Don’t tell them.', 4: 'I’ve made you a door. In a molehill. For me. I’ll come up there now and then. Thought you’d want to know.' }),
  wick: Object.freeze({ 1: 'A spare quill. I had two. Now I have one, and so do you. Write something down that is true.', 2: 'A chart of the stars over your roof. I drew it upside down. That is how they look to me.', 4: 'A perch. For me, mostly. I’ll sit on it some nights and watch your garden sleep.' }),
  quince: Object.freeze({ 1: 'A jar of honey, and a saying on the lid. “A slow bee is a fat bee.” I made it up. It’s true now.', 2: 'A bee bath. A dish of water with stones in, so they don’t drown. Bees are bad at swimming. Like me.', 4: 'A bee bole! A little stone house in a wall, for a skep. I’ll come by in the mornings and count them.' }),
  pip: Object.freeze({ 1: 'A river stone! It’s been all the way down the river. Twice. Once by accident.', 2: 'A paddle post! I carved it myself. It points at the river. It’ll always point at the river. That’s the point.', 4: 'A chute! For sliding into the water! I’ll show you. Mornings. Watch!' }),
  bramble: Object.freeze({ 1: 'A compass post. It points north. North is that way. I checked it twice.', 2: 'A map case. For your maps. You will have maps. Everyone ends up with maps.', 4: 'A map table. For your garden. I shall come by in the afternoons and pin up what I have drawn of it.' }),
  thistle: Object.freeze({ 1: 'My second-best soup ladle, dear. The best one I keep for soup.', 2: 'A frog stone. For the frogs to sit on. They’ll find it. They find everything.', 4: 'A little leaf house, dear. For me, if I’m passing on an autumn afternoon and need a nap. I usually do.' }),
  angler: Object.freeze({ 1: 'A jar of floats. Old ones. They still float. That’s all a float has to do.', 2: 'A net hoop. For drying a net. Or for looking through. Both are useful.', 4: 'A rod rest. By the water. I’ll fish beside it some evenings, if you don’t mind the company.' }),
  hollin: Object.freeze({ 1: 'A chopping block. Good wood. It’ll outlast us both.', 2: 'Wedge and maul. For splitting. You’ll want logs, come winter.', 3: 'A spoon. I whittled it. It’s only a spoon.', 4: 'A bench. Logs, split and pegged. I’ll sit on it some dawns, if that’s all right.' }),
  perpetua: Object.freeze({ 1: 'A post satchel. An old one of mine. It has carried more letters than you have had hot dinners.', 2: 'A shell planter. My old shell. I grew out of it. Put something slow in it.', 3: 'A letter rack. For the letters I bring you. I bring them slowly, so you’ll have time to read each one.', 4: 'A little post box. Your own. I shall put your letters in it, and so you will know where they are.' }),
});
const P3_KEEP_SAY = Object.freeze({
  toast: (name, thing) => `${name} gave you ${thing}. It is in your bag: put it out where you like.`,
  parcel: (name) => `A parcel on your step, from ${name}. You were out. It is wrapped in brown paper and string.`,
  open: (name, thing) => `Inside the parcel: ${thing}, and a note from ${name}.`,
  post: (name) => `The parcel ${name} left on your step has gone into your mailbox, out of the rain.`,
});
/* ---------- have them round (step 6) ---------- */
/** What they say about something you made, by the thing's kind or catalogue category ('*' anything); a villager's own first. */
const P3_STROLL_WORDS = Object.freeze({
  '*': Object.freeze({ water: 'A pond! Look at that. Pip will never leave.', seat: 'A seat. Good. A garden needs somewhere to sit and think nothing.', light: 'A lamp. For finding your way home, and for moths.', structure: 'That’s a proper thing you’ve built there. It looks like it means it.', wildlife: 'Something for the creatures. They’ll find it before you know it.', ornament: 'Ooh, look at that. That’s nice, that is.', planter: 'Flowers in a pot. A small garden inside a big one.', seasonal: 'Very seasonal. Very you.', angling: 'Something for the anglers. The old one will approve.', fence: 'A fence. Keeps the in in and the out out.', tree: 'A tree you planted. It’s grown since I last looked. Trees do that when you aren’t looking.', bed: 'Look at your beds! All in a row, like they’re listening.', house: 'Your cottage looks lived in. That’s the nicest thing you can say about a house.' }),
  pip: Object.freeze({ water: 'A pond! I could live in that. I won’t. I might.', tree: 'I climbed that tree when you weren’t looking. Just a bit.' }),
  quince: Object.freeze({ bed: 'Your flowers! The bees have told me all about them. They have opinions.', planter: 'A pot of flowers. I’ll send a bee over. A sensible one.' }),
  tam: Object.freeze({ bed: 'Your beds. I’ve been under them. They’re good from below too.', tree: 'Your tree’s roots are doing well. I checked. From underneath.' }),
  bramble: Object.freeze({ structure: 'I shall have to put that on the map. I shall need a new map.', house: 'Your cottage. I have drawn it from here. The chimney is a little wrong. Not on the cottage: on the drawing.' }),
  thistle: Object.freeze({ seat: 'A seat, dear! Sit on it. Go on. You never sit down.', house: 'Your cottage looks warm, dear. Keep it that way.' }),
  wick: Object.freeze({ light: 'A lamp. I’ll forgive it. It only shines downwards.', tree: 'A good tree. I’ll sit in it one night. You won’t notice. That’s the idea.' }),
});
const P3_INVITE = Object.freeze({
  ask: 'Come round for tea?',
  yes: { thistle: 'Tea? At yours? Oh, dear, I’d love to. I’ll come by this afternoon.', pip: 'Tea! At your house! I’ll be there. I’ll knock. I’ll knock loudly.', tam: 'Tea. At yours. Right. I’ll come up. Afternoon.', bramble: 'Tea. Thank you. I shall bring my pencil, in case your walls need it.', quince: 'Tea! I’ll bring honey. Don’t argue. I always bring honey.', wick: 'Tea. After dusk would be better. Very well, afternoon. I’ll squint.' },
  soon: 'I’ll come round in a little while, then. Put the kettle on.',
  knock: (name) => `Knock, knock. ${name} is at your door.`,
  wait: (name) => `${name} is waiting on your step.`,
  outNote: (name) => `${name} called round. You were out. They have left you a note in your mailbox.`,
  inTalk: 'Here I am! Shall we have tea inside?',
  goIn: 'Go in for tea',
  outside: 'Have it out here',
  outsideLine: 'Tea on the step, then. Lovely. It tastes better out of doors anyway.',
});
/** At tea in your house: a line about a piece of the kind they like best (else 'none'), and their goodbye. */
const P3_TEA_LINES = Object.freeze({
  thistle: Object.freeze({ seat: 'This is a good chair, dear. I could stay in it all winter. I won’t. Probably.', bed: 'A proper bed. Sleep is half of everything.', fire: 'Your fire’s drawing nicely. A house is a fire with walls round it.', none: 'Lovely tea, dear. Lovely room. It needs a cushion. Everything needs a cushion.', bye: 'Thank you for having me, dear. I’ll write.' }),
  pip: Object.freeze({ picture: 'I like your picture. Is that a river? Everything’s a river if you look long enough.', clock: 'Your clock says it’s teatime. Clocks are always right about that.', window: 'You can see the water from here! Nearly. If I stand on the chair. I won’t stand on the chair.', none: 'This is the best tea I’ve had indoors. I usually have it in the river.', bye: 'Thanks for the tea! I’m off! Bye! Thank you! Bye!' }),
  tam: Object.freeze({ rug: 'Good rug. Floors are cold. I know about floors.', light: 'A lamp. Good. I don’t care for the dark. Surprises people.', store: 'A chest. Somewhere to lose things properly.', none: 'Good tea. Good walls. Four of them. I counted.', bye: 'Thanks for the tea. I’ll go out the normal way. For once.' }),
  bramble: Object.freeze({ picture: 'Your picture is a shade crooked. I shall say nothing. I shall straighten it.', table: 'A good table. A table is a promise of supper.', books: 'Books. I shall borrow the one about drains. Next time.', none: 'Good tea. I have noted it down.', bye: 'Thank you. I shall put this afternoon on the map.' }),
  quince: Object.freeze({ plant: 'A plant indoors! It looks happy. Plants know when they’re liked.', window: 'This window gets the morning. Lucky room. Lucky you.', table: 'A table! I knew I should have brought more honey.', none: 'Lovely tea. Bring a plant in, though. Rooms like company.', bye: 'Thank you! What a lovely afternoon. I’ll count it as two.' }),
  wick: Object.freeze({ window: 'Good window. It faces the right bit of sky.', books: 'Books. I approve. Even of the bad ones.', clock: 'Your clock is right. Rare, in this vale.', none: 'Good tea. It is too light in here. I mean that kindly.', bye: 'Thank you. I shall see myself out. Into the dusk, ideally.' }),
});
const P3_TEA_SAY = Object.freeze({ cup: 'A cup of tea, poured, with a saucer.', better: 'Better.', thanks: (name) => `${name} had tea with you. They are a little fonder of you.`, slice: 'Everyone in the room gets a slice of cake. Yours is in your bag.' });
/** The wishes: what they would like to see, chosen from what your garden or house lacks, by kind and a place relation. */
const P3_WISHES = Object.freeze({
  'shade-seat': Object.freeze({ t: 'Somewhere shady to sit would be nice. A seat under a tree, perhaps.', done: 'You put a seat under a tree! I sat on it already. It’s exactly right.' }),
  'door-lamp': Object.freeze({ t: 'A lamp by your door would be nice, for the dark evenings. So callers can find you.', done: 'A lamp by your door! I found my way to it last night. That was the idea, I think.' }),
  'water-seat': Object.freeze({ t: 'A bench by the water. Somewhere to sit and watch it go by.', done: 'A bench by the water! I sat and watched it go by. It went by beautifully.' }),
  'bird-table': Object.freeze({ t: 'Something for the birds, near the house. A bird bath, or a feeder. They like to visit too.', done: 'Something for the birds! They told me. Birds tell everyone everything.' }),
  'house-plant': Object.freeze({ t: 'A plant in the house. Rooms like company, the way people do.', done: 'A plant in your house! I peeked in the window. It looked very settled.' }),
  'house-rug': Object.freeze({ t: 'A rug by the fire, or by the bed. Floors are cold first thing.', done: 'A rug! I could tell through the window. A room with a rug looks warmer from outside.' }),
});
const P3_WISH_SAY = Object.freeze({
  open: (name) => `Dear you,\n\nThank you for the tea. ${name === 'Tam' ? 'It was good tea.' : 'It was lovely.'}`,
  out: { thistle: 'Called round, dear. You were out. I sat on your step for a bit. It’s a good step.', pip: 'Called round! You were out! I knocked very loudly. A bird answered.', tam: 'Called round. You were out. I sat on your bench. It’s a good bench.', bramble: 'Called round. You were out. I have drawn your door. It is a good door.', quince: 'Called round. You were out! I left a bee to say hello. It may have left.', wick: 'I called. You were out. So was the sun. We had that in common.' },
  thanks: 'Thank you for doing what I wished. I shall drop in now and then, if you don’t mind. You won’t. I can tell.',
  rosette: (name) => `${name} has pinned a rosette on it. It says FIRST.`,
});
/* ---------- tag along (step 7): what they say about what you pass, by kind, and the one thing they stop to show you ---------- */
const P3_WALK_WORDS = Object.freeze({
  '*': Object.freeze({ bench: ['That bench is good for sitting on and thinking about nothing.', 'Everyone sits on that bench. It’s worn smooth in two places.'], bridge: ['Mind the middle plank. It knows things.', 'I like a bridge. It’s a road that’s braver than other roads.'], tree: ['Good tree, that one.', 'That tree is older than all of us put together.'], water: ['Listen to the water. It’s always in a hurry.', 'Something just jumped. Did you see it?'], lamp: ['That lamp comes on at dusk all by itself. I’ve never caught it.'], bed: ['Your flowers are doing well.', 'Look at your beds, all tidy.'], well: ['They say if you drop a wish in there it comes out in the river. I’ve never checked.'], sign: ['That sign is right about everything except the distances.'], wall: ['That wall’s older than the lane.'], stones: ['Old stones. Older than old.'], fence: ['A fence is just a wall that’s being polite.'], lantern: ['Pretty, at night.'], house: ['That’s a nice house. Someone’s happy in there.'] }),
  pip: Object.freeze({ water: ['The river goes all the way to the sea! I know. I went.', 'I could get in. I won’t. I could.'], bridge: ['I’ve been under that bridge. It’s nicer under.'], tree: ['I climbed that one once. It climbed me back.'] }),
  quince: Object.freeze({ bed: ['The bees love your beds. They tell me.'], tree: ['That tree is blossom in spring. Count it. I do.'] }),
  tam: Object.freeze({ tree: ['That tree’s roots go right under the lane. I’ve met them.'], bench: ['I sit on that one sometimes. Underneath it, mostly.'], stones: ['Good stones. Deep ones.'] }),
  bramble: Object.freeze({ sign: ['I painted that sign. One of the arrows is wrong. I will not say which.'], bridge: ['I have drawn this bridge forty times. It is never the same bridge.'], wall: ['I shall have to put that wall on the map. It is already on the map.'] }),
  thistle: Object.freeze({ bench: ['Sit down when you can, dear. Life’s long.'], water: ['The frogs live along here. They’re listening. They always are.'] }),
  wick: Object.freeze({ lamp: ['That lamp is too bright. I’ve told it.'], tree: ['I’ve slept in that tree. It snores.'] }),
  angler: Object.freeze({ water: ['Good water. Fish under that bank, I’d bet.', 'Quiet water. Best kind.'] }),
  hollin: Object.freeze({ tree: ['Good timber in that one. I’ll not cut it.'], fence: ['I mended that.'] }),
  perpetua: Object.freeze({ bench: ['I rest there on Tuesdays. And other days.'], sign: ['I deliver to everything that sign points at. Eventually.'] }),
});
const P3_WALK_SAY = Object.freeze({
  start: (where) => `Coming? I’m off to ${where}.`,
  startAny: 'Coming? Walk with me a bit.',
  lag: { '*': ['Come on, slowcoach!', 'Keep up!'], pip: ['Come on, slowcoach! I’ll race you. No I won’t.'], tam: ['Take your time. I am.'], thistle: ['No hurry, dear. I’ll wait.'], perpetua: ['You are slower than me. Nobody is slower than me. Well done.'], hollin: ['...I’ll wait.'] },
  lost: 'Another time, then.',
  here: (name) => `Here we are. Thanks for the company. ${name === 'Hollin' ? '' : 'Same again some time?'}`.trim(),
  friend: (n) => `Come on, ${n}! Keep up!`,
});
/** The one thing they stop to show you on a walk: by what is near, the season and the hour. Journal: "Pip showed me ..." */
const P3_WALK_SHOW = Object.freeze({
  nest: Object.freeze({ t: 'Look, up there. A nest. Don’t stare, they don’t like it. Just a peek.', j: (n) => `${n} showed me a nest in a tree.` }),
  rise: Object.freeze({ t: 'There! A fish rising. See the rings? Watch, there’ll be another.', j: (n) => `${n} showed me a fish rising.` }),
  carving: Object.freeze({ t: 'See this? Someone carved a little mark here, ages ago. Nobody knows who. I like that.', j: (n) => `${n} showed me an old mark carved in the stone.` }),
  mushroom: Object.freeze({ t: 'A mushroom! Came up after the rain. Don’t eat it. Don’t even look at it hungrily.', j: (n) => `${n} showed me a mushroom that came up after the rain.` }),
  sight: Object.freeze({ t: 'Have you seen that? Over there. Not many people have.', j: (n) => `${n} pointed out something I hadn’t found yet.` }),
});
/* ---------- seasonal chores (step 8) ---------- */
const P3_CHORE_WORDS = Object.freeze({
  wall: Object.freeze({ name: 'Mending the wall', word: 'Lend a hand', rule: 'A gap shows in the wall. Pick the stone that fits (1, 2 or 3, or click it). Five courses.', at: 'Bramble is mending the wall. Stones everywhere.', wrong: ['Not that one. That one’s for a different wall.', 'Close. Wrong shape. A wall is fussy.', 'That one wants to be a step. Not a wall.'], right: ['That’s the one.', 'In it goes.', 'Snug. Good.'], done: ['There. A wall that will stand longer than both of us. Thank you.', 'Five courses! I would have done three by now. Alone. Badly.', 'A good bit of wall. I shall put it on the map, slightly longer than it is.', 'Done. You have a mason’s eye. I mean that as a compliment.', 'Thank you. A wall is only ever mended by two people. The other one is usually me.'] }),
  brook: Object.freeze({ name: 'Clearing the brook', word: 'Lend a hand', rule: 'Leaves and odd things float down the brook. Click when one is in front of your net.', at: 'Pip is clearing the brook. Things keep floating past.', wrong: ['Missed! It’s going to the sea now. Wave!', 'Oops. There it goes. It wanted to travel.'], right: ['Got it!', 'In the net!', 'Nice one!'], done: ['A clear brook! Listen to it. It sounds happier.', 'We got a boot! And a hat! And a duck! A toy one!', 'Thank you! The brook says thank you too. It’s saying it now. Listen.', 'That was the best clearing ever. We’ll do it again. We have to: things keep falling in.', 'Done! I’m going to float down it now to check. I won’t. I might.'] }),
  press: Object.freeze({ name: 'The cider press', word: 'Lend a hand', rule: 'Turn the press when the marker is in the middle. Eight good turns fill the jug.', at: 'Quince is pressing apples. It smells wonderful.', wrong: ['Too soon! Wait for it.', 'Ooh, too late. Again!'], right: ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!'], done: ['A full jug! Smell that. That’s autumn, that is.', 'Eight good turns! I counted. I counted twice. It came out eight both times. That never happens.', 'Thank you! Apples for you. The bees want some. They can wait.', 'Done! My arms are tired. Your arms are tired. The apples are juice. Everyone wins.', 'Lovely work. Take some apples home. Take more. Take more than that.'] }),
  logs: Object.freeze({ name: 'Stacking the logs', word: 'Lend a hand', rule: 'A log swings over the stack. Click to drop it. Eight logs.', at: 'Logs to stack, and a stack to stack them on.', wrong: ['It’s leaning. It’s fine. It’s leaning.', 'That one went over. Nobody saw.'], right: ['That’ll do.', 'Good.', 'Another.'], done: ['That’s a stack. It leans. All good stacks lean.', 'Eight logs. Warm for a week. Thank you.', 'Done. It won’t fall down. It looks like it will. It won’t.', 'Good stacking. You’ve done this before. You haven’t? Well.', 'Thank you. Take a couple. You’ll want them.'] }),
});
/* ---------- swap-jobs day, 1 April (step 9) ---------- */
const P3_SWAP_WORDS = Object.freeze({
  pip: ['I’m doing Bramble’s job today! Reading the boards. This map’s upside down. Or the vale is.', 'Did you know the boards have writing on them? All of them? I’ve been reading all morning.'],
  bramble: ['I am doing Pip’s job today. I am fishing off the end of the pier. I have caught a cold.', 'Pip says fishing is easy. Pip says a great many things.'],
  tam: ['Doing Quince’s job. Bees. They don’t like me. I don’t blame them. I’m holding the jar wrong.', 'Quince does this every day? Above ground? I’m going to lie down.'],
  quince: ['I’m digging today! Tam’s job. I’ve dug three holes and found two of them again.', 'It’s very dark down a hole. I counted to forty and came back up.'],
  angler: ['Doing the post round. Slowly. Perpetua says I’m too quick. I’m not used to being too quick.', 'Letter for you, I think. Might be for someone else. Have it anyway.'],
  perpetua: ['I am fishing today. I caught a boot. I am keeping the boot. It is mine now.', 'The angler is doing my round. He is too fast. People will get their letters on time. It will be chaos.'],
  thistle: ['I’m up all night today, dear, like Wick. And Wick’s doing my soup. Heaven help the frogs.', 'Wick says the night is for looking at things. I’ve been looking at a moth. It’s been looking at me.'],
  wick: ['I am making soup today. Thistle’s job. It is mostly water. Some of it is ideas.', 'I have been awake all day. The sun is very rude. Nobody warned me.'],
  hollin: ['Swap day. I asked. Nobody wanted mine.', 'I’m doing my own job. Someone has to.'],
});
const P3_SWAP_SAY = Object.freeze({
  sign: 'PRICES ALL WRONG TODAY. (Tam)',
  board: 'Swap-jobs day! Everyone is doing someone else’s job. You could take one too.',
  takeJob: 'Take a job',
  jobs: 'Do the post (three letters to three of the folk), or light the lamps at dusk (three lamps near the village)?',
  post: 'Do the post',
  lamps: 'Light the lamps',
  postGot: 'Three letters, in a satchel. Find who they are for: look for the little envelope over their heads.',
  give: (n) => `Give ${n} the letter`,
  gave: (n) => `A letter! For me! On swap day! Thank you, postie.`,
  postDone: 'All three delivered. Perpetua would be proud. She would also say you were too quick.',
  lampsGot: 'Light three lamps near the village, after dusk. Walk up to one and click it.',
  light: 'Light the lamp',
  lit: 'The lamp is lit.',
  lampsDone: 'All three lamps lit. The village looks very pleased with itself.',
  notYet: 'The lamps are lit at dusk. Come back when the light goes.',
  done: 'You have done your swap-day job. Everyone is very impressed, and very confused.',
});
/* ---------- the rumour mill (step 3): what you tell them, how it comes back, and who comes round to see. {a} the thing with its 'a' or
   'an', {thing} its name, {size} its size in words, {from} who they heard it from, {host} a friend's first name (what a visiting friend
   hears), {game} the game, {who} the villager you beat. s: the stages 1 to 3 said to you; c: the same as a clause
   about you, for a friend visiting your vale (they hear it from whoever carries it now: "Did you hear? Sam caught a pike as long as a broom!"). ---------- */
const P3_RUMOUR_WORDS = Object.freeze({
  fish: Object.freeze({ tell: 'I caught {a}{size}.', s: ['{from} says you caught {a} as long as a broom!', 'Heard you wrestled {a} the size of a boat!', 'They’re saying you caught {a} so big it caught you back, and you rowed it home.'],
    c: ['{host} caught {a} as long as a broom', '{host} wrestled {a} the size of a boat', '{host} caught {a} so big it caught them back'], visit: 'I had to see for myself. Is it true about the {thing}?' }),
  bug: Object.freeze({ tell: 'I caught {a} in my net.', s: ['{from} says you caught {a} with your bare hands!', 'Heard you caught {a} as big as a teacup!', 'They’re saying you tamed {a}, and it follows you about.'],
    c: ['{host} caught {a} with their bare hands', '{host} caught {a} as big as a teacup', '{host} has tamed {a}, and it follows them about'], visit: 'I had to come and ask. Is it true about the {thing}?' }),
  dig: Object.freeze({ tell: 'I found {a} on the shore.', s: ['{from} says you found {a}, and it might be very old!', 'Heard you found {a} that once belonged to a king!', 'They’re saying you found a whole chest of treasure. With {a} on top.'],
    c: ['{host} found {a}, and it might be very old', '{host} found {a} that once belonged to a king', '{host} found a whole chest of treasure'], visit: 'I had to see for myself. Is it true about the {thing}?' }),
  win: Object.freeze({ tell: 'I beat {who} at {game}.', s: ['{from} says you beat {who} at {game}. By miles!', 'Heard you won at {game} without even trying!', 'They’re saying nobody in the vale has ever beaten you at {game}. Not once. Ever.'],
    c: ['{host} beat {who} at {game}, by miles', '{host} won at {game} without even trying', 'nobody has ever beaten {host} at {game}'], visit: 'I had to come and ask. Is it true about {game}?' }),
  veg: Object.freeze({ tell: 'My prize {thing} weighs {size}.', s: ['{from} says your {thing} weighs as much as a sheep!', 'Heard your {thing} is the size of a barrel!', 'They’re saying your {thing} has a shadow of its own. A big one.'],
    c: ['{host}’s {thing} weighs as much as a sheep', '{host}’s {thing} is the size of a barrel', '{host}’s {thing} has a shadow of its own'], visit: 'I had to see for myself. Is it true about your {thing}?' }),
});
/** How each one takes it when you tell them, what they add when they pass it on, and their answer at your door. */
const P3_RUMOUR_VOICE = Object.freeze({
  pip: Object.freeze({ told: 'Really? I’m telling Bramble. I’m telling everyone!', tail: 'I’d have jumped in after it.', yes: 'I knew it! I’m telling everyone. Again.', no: 'Smaller? It’ll be bigger again by teatime. They always are.', passed: 'I might have told Bramble. And a few others. And a duck.' }),
  quince: Object.freeze({ told: 'Oh! Wait till the bees hear.', tail: 'I’ve told the bees.', yes: 'True! Oh, the bees will be thrilled.', no: 'Smaller? Well. I shan’t tell the bees. They’d be ever so disappointed.', passed: 'The bees know. I may have told a hare or two as well.' }),
  tam: Object.freeze({ told: 'Right. I won’t tell anyone. Probably.', tail: 'Thought you’d want to know what they’re saying.', yes: 'True. Right. I’ll go back down and tell the roots.', no: 'Smaller. Right. That’s still quite big, underground.', passed: 'I didn’t tell anyone. I told one person. Then they told some people.' }),
  bramble: Object.freeze({ told: 'I shall make a note of that.', tail: 'I have made a note.', yes: 'True. I shall put it on the map, with a little drawing.', no: 'Smaller. I shall rub out a little of the drawing, then.', passed: 'I made a note. Then someone read my notes. Then everyone had.' }),
  thistle: Object.freeze({ told: 'Well done, dear! I won’t say a word.', tail: 'Is it true, dear?', yes: 'I knew it, dear. I always know.', no: 'Smaller, dear? Still. It’s the getting out there that counts.', passed: 'I didn’t say a word, dear. Well. One word. Then a few more.' }),
  wick: Object.freeze({ told: 'Interesting. I shall mention it. To nobody.', tail: 'I heard it from an owl. Well. From me.', yes: 'True. I suspected. I suspect everything.', no: 'Smaller. Things are, close up. Except the moon.', passed: 'I mentioned it to nobody. Nobody is very chatty, it turns out.' }),
  angler: Object.freeze({ told: 'Is that so. Hm.', tail: 'They get bigger with every telling. I should know.', yes: 'Good for you. Don’t let it go to your head.', no: 'Smaller. They always are, when you get them home.', passed: 'I may have said something. In passing.' }),
  hollin: Object.freeze({ told: 'Huh. Good.', tail: 'So they say.', yes: 'Good.', no: 'Mm. Honest of you.', passed: 'I said it to the angler. He said it to everyone.' }),
  perpetua: Object.freeze({ told: 'I shall pass it on. Slowly.', tail: 'News travels faster than I do. Most things do.', yes: 'True! Then I shall deliver it properly. In person.', no: 'Smaller. Then I shall go back and correct everyone. It may take a while.', passed: 'I passed it on. It went faster without me.' }),
});
const P3_RUMOUR_SAY = Object.freeze({
  tellWord: (name) => `Tell ${name} something`,
  ask: 'Go on, then. What’s the news?',
  none: 'Nothing new today? Never mind. Something always happens.',
  yes: 'It’s true!',
  no: 'It was smaller, really',
  arrive: (name, line) => `${name} is telling everyone that ${line}`,
  old: 'That old news? Everyone’s heard it. Tell me something new.',
  heard: ['Did you hear? ', 'I heard ', 'They’re all saying '],
});
/** The games by their name in a sentence. */
const P3_RUMOUR_GAMES = Object.freeze({ race: 'a race', seek: 'hide and seek', hide: 'hide and seek', stones: 'skimming stones', hunt: 'the treasure hunt' });
/* ---------- campfire stories (step 10). P3_FIRESIDE: light small stories you have heard (their story id), told again by the fire in three
   lines, each with the shadow pictures the smoke throws (P3_SHADOWS in 94-garden-wonder-p3folk-a-fire.js). Only gentle, light ones: never
   the main line, an arc, or anything sad. P3_TALES: two of each villager's own, light; one or two point the way to a kind of place
   ({way}: the way from the fire to the nearest of that kind, worked out from the layout; alt when the layout has none). ---------- */
const P3_FIRESIDE = Object.freeze([
  Object.freeze({ id: 'hats', tale: 'v-hats', name: 'Where hats go', lines: ['Pip kept losing his hats. Seven in a year. He thought they were running away to sea.', 'Then someone looked behind the waterfall, and there they were: eleven hats, all in a heap, all Pip’s size.', 'He was a bit disappointed, honestly. He’d been proud of them.'], pics: [['hat', 'otter'], ['hat', 'hat'], ['otter']] }),
  Object.freeze({ id: 'frogs', tale: 'v-frogs', name: 'The frog choir', lines: ['Mother Thistle has a choir. It is mostly frogs.', 'She stands on a root and waves a twig, and the frogs sing whatever they like, whenever they like.', 'It isn’t about the singing, she says. It’s that nobody has to sing on their own.'], pics: [['hedgehog'], ['frog', 'frog'], ['frog', 'hedgehog', 'frog']] }),
  Object.freeze({ id: 'umbrella', tale: 'v-umbrella', name: 'The umbrella', lines: ['There’s an umbrella that goes from bench to bench round the vale.', 'Its label says: if found, please return to the owner of this umbrella. On the back: that’s you now.', 'It leaks on the left. They all leak on the left.'], pics: [['umbrella'], ['umbrella', 'rain'], ['rain', 'umbrella']] }),
  Object.freeze({ id: 'heron', tale: 'v-scarecrow', name: 'I am a heron', lines: ['Bramble made a scarecrow out of a broom and a very long sock, and wrote on it: I AM A HERON. GO AWAY.', 'The crows went away. A real heron came, and stood beside it, and looked at it for a long time.', 'It eats his peas. He says it’s a compliment to the likeness.'], pics: [['heron'], ['heron', 'heron'], ['heron', 'bird']] }),
  Object.freeze({ id: 'quack', tale: 'v-toy-duck', name: 'The duck in the reeds', lines: ['When Pip was tiny he lost a wooden duck called Quack, in a river. He didn’t know which river.', 'So he swam down all of them. For years. And one day Quack came up in somebody’s net.', 'Now they take turns with it. Same as with a dog.'], pics: [['duck'], ['otter', 'fish'], ['duck', 'otter']] }),
  Object.freeze({ id: 'specs', tale: 'v-specs', name: 'Tam’s spectacles', lines: ['Tam has a pair of spectacles. They have no glass in them at all.', 'They’re not for seeing, he says. They’re for looking like someone who reads.', 'He lost them by the bean poles once. He couldn’t look for them. He couldn’t see.'], pics: [['mole'], ['mole', 'star'], ['mole', 'tree']] }),
  Object.freeze({ id: 'worms', tale: 'v-worms', name: 'The worm tally', lines: ['Tam keeps a tally on his tunnel wall, with a claw.', 'Two hundred and fourteen worms. That’s how many the anglers have had from his tunnels.', 'He doesn’t want them back. He just thinks somebody should know there’s a number.'], pics: [['mole'], ['fish', 'fish'], ['mole', 'moon']] }),
  Object.freeze({ id: 'goose', tale: 'v-under-bench', name: 'Under the bench', lines: ['Under one of the benches, carved in big young letters: BRAMBLE IS A GOOSE. Signed, Q.', 'Beside it, very small and neat: I AM NOT. Signed, B. And under that: GOOSE.', 'Bramble came back the next day with a ruler, to make the letters straight. Sixty years they’ve been friends.'], pics: [['goose'], ['badger', 'goose'], ['hare', 'badger']] }),
  Object.freeze({ id: 'weather', tale: 'v-weather', name: 'To the Weather', lines: ['Someone posted a letter addressed TO THE WEATHER. Three wet Tuesdays, it said. My washing has never been dry.', 'Nobody knew where the weather lives, so it went up the hill to Wick.', 'He wrote back. Dear Disappointed. Noted. Try Thursdays. The Weather.'], pics: [['cloud', 'rain'], ['owl', 'moon'], ['owl', 'star']] }),
  Object.freeze({ id: 'bell', tale: 'v-fog-bell', name: 'The fog bell', lines: ['On foggy days a badger rings a ship’s bell on the shop step, slowly, over the grey water.', 'One day a little boat came out of the fog, and another badger climbed out. I know where the shop is, Len.', 'I know you do, he said, and rang it once more, for luck.'], pics: [['bell', 'cloud'], ['boat', 'badger'], ['bell', 'badger']] }),
]);
const P3_TALES = Object.freeze({
  pip: Object.freeze([
    Object.freeze({ name: 'The fish that waved', lines: ['I saw a fish wave at me once. With its fin. Like this.', 'So I waved back. And it waved again. We did that all afternoon.', 'I think it was a very polite fish. Or it had an itch.'], pics: [['fish'], ['fish', 'otter'], ['fish']] }),
    Object.freeze({ name: 'The pool under the falls', hint: 'falls', lines: ['There’s a pool under the big falls {way}. It’s so deep it’s blue all the way down.', 'I dived for the bottom once. I found a boot. Not mine. A very old boot.', 'I put it back. It looked like it lived there.'], alt: ['There’s a pool somewhere so deep it’s blue all the way down.', 'I dived for the bottom once. I found a boot. Not mine. A very old boot.', 'I put it back. It looked like it lived there.'], pics: [['fish', 'star'], ['boot'], ['otter', 'boot']] }),
  ]),
  tam: Object.freeze([
    Object.freeze({ name: 'The root that knocked', lines: ['Something knocked on my tunnel wall one night. Three knocks.', 'I knocked back. Three knocks. It knocked again. Two.', 'Turned out it was a root, growing. Roots are bad at knocking. I didn’t tell it.'], pics: [['mole'], ['tree', 'mole'], ['tree']] }),
    Object.freeze({ name: 'The worm with a hat', lines: ['I met a worm with a hat on, once. A bit of acorn cup.', 'Very proud of it. Went round showing everybody. Nobody could see it but me.', 'That’s the trouble with underground. All the best hats, and nobody to see them.'], pics: [['mole', 'hat'], ['hat'], ['mole', 'moon']] }),
  ]),
  thistle: Object.freeze([
    Object.freeze({ name: 'The soup that sang', lines: ['I made a soup once that sang, dear. A little hum, on the boil.', 'The frogs came to listen. All of them. They sat round the pot in a ring.', 'I never got the recipe right again. I think it was the frogs that made it.'], pics: [['hedgehog'], ['frog', 'frog', 'frog'], ['hedgehog', 'moon']] }),
    Object.freeze({ name: 'The hollow', hint: 'hollow', lines: ['There’s a hollow {way}, dear, where the leaves pile up deep as your knees.', 'On autumn nights it’s the warmest place in the vale. Everybody knows. Nobody says.', 'If you find it, curl up for a minute. It does you good.'], alt: ['There’s a hollow somewhere, dear, where the leaves pile up deep as your knees.', 'On autumn nights it’s the warmest place in the vale. Everybody knows. Nobody says.', 'If you find it, curl up for a minute. It does you good.'], pics: [['tree'], ['hedgehog', 'tree'], ['hedgehog', 'star']] }),
  ]),
  bramble: Object.freeze([
    Object.freeze({ name: 'The map that was wrong', lines: ['I drew a map of the vale once that was wrong in one place. A hill where there was no hill.', 'People kept walking to it. They said the view from the hill was lovely.', 'I have never corrected it. I am not sure any more which of us is right.'], pics: [['badger'], ['badger', 'tree'], ['moon', 'badger']] }),
    Object.freeze({ name: 'The tower', hint: 'tower', lines: ['There is a tower {way}. I have drawn it from every side.', 'From the top you can see all the roads at once, like a map of themselves.', 'I went up with my pencil once and came down without drawing a thing. Some views are for looking at.'], alt: ['There is a tower I have drawn from every side.', 'From the top you can see all the roads at once, like a map of themselves.', 'I went up with my pencil once and came down without drawing a thing. Some views are for looking at.'], pics: [['badger'], ['star', 'star'], ['badger', 'moon']] }),
  ]),
  quince: Object.freeze([
    Object.freeze({ name: 'The bee who got lost', lines: ['One of my bees got lost once. Came home three days late.', 'Smelling of sea salt and someone else’s roses. Wouldn’t say where she’d been.', 'Best honey we had all year. I don’t ask any more.'], pics: [['bee'], ['bee', 'boat'], ['hare', 'bee']] }),
    Object.freeze({ name: 'The orchard ghost', lines: ['They say there’s a ghost in the orchard. It counts the apples at night.', 'I went to see. It was a hedgehog, with very good eyesight.', 'We count them together now. She always gets one more than me.'], pics: [['tree', 'moon'], ['hedgehog'], ['hare', 'hedgehog']] }),
  ]),
  wick: Object.freeze([
    Object.freeze({ name: 'The star that fell', lines: ['A star fell once, right past my window. I went to look for it.', 'I found a glow-worm, very pleased with itself. It said it had been a star, once.', 'I didn’t argue. You don’t, with a glow-worm.'], pics: [['star'], ['owl', 'star'], ['owl', 'moon']] }),
    Object.freeze({ name: 'The hut on the hill', hint: 'hut', lines: ['There’s a hut {way}, high up, with a bed and a stove and nobody in it.', 'I sleep there when the stars are good. The stove is always warm. I don’t know who lights it.', 'I leave a feather on the bed, to say thank you.'], alt: ['There’s a hut up high, with a bed and a stove and nobody in it.', 'I sleep there when the stars are good. The stove is always warm. I don’t know who lights it.', 'I leave a feather on the bed, to say thank you.'], pics: [['star', 'moon'], ['owl', 'star'], ['owl']] }),
  ]),
  angler: Object.freeze([
    Object.freeze({ name: 'The one that got away', lines: ['There’s a fish in this lake I’ve been after for forty years.', 'I’ve had him on the line three times. Each time he looks at me, and lets go.', 'I think he likes the company. I know I do.'], pics: [['fish'], ['fish', 'boat'], ['boat', 'moon']] }),
    Object.freeze({ name: 'The heron’s bet', lines: ['A heron and I had a bet once. Who’d catch the first fish of the day.', 'I got up early. He got up earlier. He always does.', 'He let me win once. I’m sure of it. He looked away on purpose.'], pics: [['heron'], ['heron', 'fish'], ['heron', 'boat']] }),
  ]),
  hollin: Object.freeze([
    Object.freeze({ name: 'The oak', lines: ['There’s an oak I talk to. Older than anyone.', 'It doesn’t say much. Neither do I.', 'We get on.'], pics: [['tree'], ['tree', 'moon'], ['tree']] }),
    Object.freeze({ name: 'The log that wouldn’t split', lines: ['Had a log once that wouldn’t split. Tried all winter.', 'In spring it put out a green shoot. Right out of the top.', 'So I let it be. It’s a tree now.'], pics: [['tree'], ['tree', 'star'], ['tree', 'tree']] }),
  ]),
  perpetua: Object.freeze([
    Object.freeze({ name: 'The longest letter', lines: ['I once delivered a letter that took me eleven years.', 'When I got there, the person had written back already. I took that one too.', 'It took twelve years. They were very understanding. It was a love letter.'], pics: [['snail'], ['snail', 'star'], ['snail', 'moon']] }),
    Object.freeze({ name: 'The race', lines: ['A hare challenged me to a race once. I said yes. Everyone laughed.', 'He ran so fast he got lost. Took a week to find the road again.', 'I was there when he arrived. I’d made tea.'], pics: [['hare'], ['hare', 'tree'], ['snail', 'hare']] }),
  ]),
});
/** Make one up: three picture cards of things you did, in the order you pick them, as the start, the middle and the end of a tale. Each
 *  kind of card has its three phrasings: {thing} its name, {a} with 'a' or 'an'. The weather's are P3_MAKE_WEATHER's. */
const P3_MAKE = Object.freeze({
  f: Object.freeze({ card: 'The {thing} you caught', open: 'Once there was {a} in the lake, so old it had a beard.', mid: 'Along swam {a}, and said, very politely, “Excuse me.”', end: 'And the {thing} swam off, and it is still swimming now.' }),
  b: Object.freeze({ card: 'The {thing} you caught', open: 'Once there was {a} who wanted to see the sea.', mid: 'Then {a} landed on their nose, and would not get off.', end: 'And the {thing} flew home, and told everyone, and nobody believed it.' }),
  c: Object.freeze({ card: 'The {thing} you saw', open: 'Once there was {a} who lived at the edge of the vale.', mid: 'Out of the bracken came {a}, and sat down, and listened.', end: 'And the {thing} went home to bed, and dreamed about it all night.' }),
  d: Object.freeze({ card: 'The {thing} you found', open: 'Once, on the shore, there lay {a}, waiting for someone.', mid: 'Under a stone they found {a}, and it was warm.', end: 'They keep the {thing} on the shelf now. It hums on stormy nights.' }),
  g: Object.freeze({ card: 'The game you won', open: 'Once there was {a}, right round the vale and back.', mid: 'So there was {a}, and somebody won, and it was you.', end: 'And nobody talks about who won {a} that day. Except you.' }),
});
const P3_MAKE_WEATHER = Object.freeze({
  rain: Object.freeze({ card: 'The rain the other day', open: 'It was raining, the way it rains here: all sideways.', mid: 'Then the rain came, all at once, like a bucket.', end: 'And the rain stopped, and the whole vale smelled of moss.' }),
  snow: Object.freeze({ card: 'The snow', open: 'It was snowing, the quiet kind that fills your footprints in behind you.', mid: 'Then the snow came down so thick you couldn’t see your own boots.', end: 'And in the morning the snow was gone, all but one small snowman.' }),
  stars: Object.freeze({ card: 'Last night’s stars', open: 'It was a clear night with a million stars, and one of them was winking.', mid: 'Then a star fell, right over the hill, and they ran to find it.', end: 'And the stars came out, every single one, to see how it ended.' }),
  wind: Object.freeze({ card: 'The wind', open: 'It was a windy day, the kind that steals hats.', mid: 'Then the wind blew so hard the washing went to the next village.', end: 'And the wind dropped, and everything was exactly where it wasn’t before.' }),
});
const P3_FIRE_SAY = Object.freeze({
  light: 'Light a campfire', sit: 'Sit by the fire',
  nowhere: 'Nowhere to light a fire just here. Try some open grass, or the sand.', day: 'A campfire is for after dusk. Come back when the light goes.',
  lit: 'You build a ring of stones, cross the logs and strike a match. The fire catches.',
  come: 'A few of the folk see the fire and wander over.',
  toast: 'Toast a marshmallow', takeOut: 'Take it out',
  mmLine: 'Click to hold your marshmallow over the fire. Click again when it is golden.',
  mmHold: 'Toasting... click when it is golden.',
  mmWait: 'Everyone is toasting their marshmallows.',
  mm: Object.freeze(['', 'A bit pale. Still lovely.', 'Golden! You eat it in one go.', 'Toasty brown. Crisp outside, gooey in.', 'Burnt! It’s crunchy. You eat it anyway.']),
  mmBig: Object.freeze(['', 'Pale', 'Golden', 'Toasty', 'Burnt!']),
  tales: 'Stories now. Everyone gets a turn.',
  yourTurn: 'Your turn. Tell a tale you have heard, or make one up from things you have done.',
  wait: (n) => `${n} is thinking of a tale...`,
  listen: 'Listen to the tale.',
  tell: 'Tell a tale', makeUp: 'Make one up', pick: 'Pick three picture cards, in the order of your story.', picked: (n) => `${n} picked. ${3 - n} to go.`,
  noCards: 'You have not done enough to make one up yet. Catch something, or find something, and you will have a tale.',
  pass: 'Pass for now',
  done: Object.freeze(['The fire burns low. Goodnight, everyone.', 'What a lovely evening. The embers glow on.', 'Everyone sits a while longer, watching the sparks go up.', 'The last log settles. Somebody yawns. Then everybody does.']),
  journal: 'Vale tales', journalNone: 'Tales told round a campfire go here.',
  fork: 'Your first golden marshmallow! A toasting fork for your own garden is in your bag.',
  stone: 'Five tales round the fire. A story stone for your garden is in your bag.',
  bench: 'Ten tales round the fire. A carved fireside bench for your garden is in your bag.',
});
/** What the folk say about their marshmallow (Pip always burns his). */
const P3_MM_FOLK = Object.freeze({
  pip: 'Mine’s on fire! Again! I like them like this. I do.', tam: 'Golden. I can tell by the smell.', thistle: 'Just right, dear. You have to be patient with a marshmallow.',
  bramble: 'Exactly golden. I timed it.', quince: 'Ooh. Golden. The bees would approve.', wick: 'Toasted in the dark. It tastes better that way.',
  angler: 'Brown. The way it should be.', hollin: 'Mm.', perpetua: 'I have been toasting mine since Tuesday. It is perfect.',
});
/* ---------- friend treasure (step 11): the clue cards (each true of the spot, by kind or terrain: 94-garden-wonder-p3folk-b-tin.js tests
   them), and what is said. A friend sees the cards' words and pictures, then walks warmer and colder. ---------- */
const P3_CLUES = Object.freeze({
  water: Object.freeze({ t: 'Near water', pic: 'wave' }),
  tree: Object.freeze({ t: 'Under a big tree', pic: 'tree' }),
  seat: Object.freeze({ t: 'By a seat', pic: 'bench' }),
  lamp: Object.freeze({ t: 'By a lamp', pic: 'lamp' }),
  well: Object.freeze({ t: 'By the water pump or well', pic: 'well' }),
  sign: Object.freeze({ t: 'By a sign', pic: 'sign' }),
  stones: Object.freeze({ t: 'By the old stones', pic: 'stones' }),
  sand: Object.freeze({ t: 'On the sand', pic: 'shell' }),
  snow: Object.freeze({ t: 'In the snow', pic: 'snowflake' }),
  house: Object.freeze({ t: 'A short walk from the cottage', pic: 'house' }),
  start: Object.freeze({ t: 'Not far from where friends arrive', pic: 'gate' }),
  plaza: Object.freeze({ t: 'On the way to the village green', pic: 'house' }),
  'see-lighthouse': Object.freeze({ t: 'Where you can see the lighthouse', pic: 'lighthouse' }),
  'see-mill': Object.freeze({ t: 'Where you can see the mill', pic: 'mill' }),
  fruit: Object.freeze({ t: 'By a fruit tree', pic: 'apple' }),
  'tuck-reeds': Object.freeze({ t: 'Tucked in the reeds', pic: 'wave' }),
  'tuck-log-pile': Object.freeze({ t: 'Tucked in a log pile', pic: 'tree' }),
  'tuck-hay': Object.freeze({ t: 'Tucked in the hay', pic: 'sign' }),
  'tuck-hollow': Object.freeze({ t: 'Tucked in a hollow tree', pic: 'tree' }),
  'tuck-hedge': Object.freeze({ t: 'Tucked in a hedge', pic: 'tree' }),
});
const P3_TIN_SAY = Object.freeze({
  bury: 'Bury a tin here', tuck: (kind) => `Tuck a tin in ${kind}`, look: 'Look in your tin', dig: 'Dig here',
  what: 'What will you put in it? Your friends take it, and may leave something of theirs.', note: 'Just a note',
  clues: 'Pick one to three clue cards, in the order a friend should read them.', done: 'Bury it',
  buried: (n) => `Buried. Friends who visit will be told there is a tin, with your ${n === 1 ? 'clue' : n + ' clues'}.`,
  tucked: (n) => `Tucked away. Friends who visit will be told there is a tin, with your ${n === 1 ? 'clue' : n + ' clues'}.`,
  full: 'You have two tins out already. Look in one, or dig one up, before you bury another.',
  inside: (what) => `Inside: ${what}.`, empty: 'Inside: nothing but a note. “Well done.”',
  lid: (names) => names.length ? `Scratched on the lid: ${names.join(', ')}.` : 'Nothing scratched on the lid yet.',
  take: 'Take it', takeOut: 'Take it out', putIn: 'Put something in', upForGood: 'Dig it up for good', leave: 'Leave something of yours', leaveNothing: 'Leave nothing',
  leaveWhat: 'Leave something for the next friend? It goes in the tin, and your name goes on the lid.',
  thanks: (who) => `You scratch your name on the lid, under ${who}’s, and bury it again for the next friend.`,
  yours: 'Your name goes on the lid, and the tin goes back in the ground for the next friend.',
  arrive: (who, clues) => `${who} has buried a tin for you to find. The clue${clues.length === 1 ? '' : 's'}: ${clues.join('. ')}.`,
  chip: (who) => `A tin from ${who}`,
  warm: Object.freeze({ here: 'Here!', hot: 'Hot!', warmer: 'Warmer', colder: 'Colder', same: 'Look about' }),
  found: (who, where, what) => `${who} found your tin${where ? ' ' + where : ''}${what ? ' and left ' + what : ''}.`,
  gone: 'That tin is not there any more. Someone must have dug it up.',
  forGood: 'You dig it up for good. A little tin box with names scratched on the lid: it is in your bag, to put out where you like.',
  firstFind: 'The first time a friend has found one of your tins! A treasure tin of your own, to put out where you like, is in your bag.',
});
