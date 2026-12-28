/* ============================================================
   THE CITY AFTER DARK, CASE D: THE SERGEANT. Colm Dray keeps Tallow End quiet. Everybody pays him something to: the landlord, the lane, and a chimney
   sweep called Abram Tull, who asked for a receipt. Dray never lifts a hand himself. He holds the man's hat.
   Two constables know. One counts, and one walks loud. Whether they stand up depends on how they have been treated all along, not on a speech.
   The inquiry has a scope, a jug of water, and a date. It can fail; it does, when all you bring it is that you are right.
   Finds s-*: film hand dates box hat. Flags tull nessa plumm clem sgtdeal dray. Ends: fell failed. (Comes after The Quay Steps and No. 7: he is needed there.)
   ============================================================ */
crTable(CR_FILM, { 'sgt-film': { title: 'Behind the washhouse', who: 'dray', at: 'tull', need: 11, secs: 44, find: 's-film', seen: 'He has seen you. He lifts the hat to you, very politely. It is not his hat.' } });
crTable(CR_COMPARE, {
  'sgt-hand': { title: 'For coal', ask: 'An envelope that came to the wrong door, and three people who might have written on it.', one: ['envel', 'What Dray gave Magda back, by mistake'], of: [['handmagda', 'Magda\'s own', 'She prints. She has printed ever since a man said that her hand was charming.'], ['handsloane', 'The rent book, inside the cover', 'The same C, like a hook to hang a coat on. So the landlord pays him too. They have both been paying him not to notice the other.', 1], ['handpike', 'The grocer, on a pear bag', 'He leans like a man in a wind. No. This one has never been hurried in its life.']], find: 's-hand' },
  'sgt-dates': { title: 'Four Fridays', ask: 'Magda\'s black book, and three books that Constable Plumm left open while he looked for his glasses.', one: ['bookcoal', 'The black book, at the back'], of: [['bookchoir', 'Tenors and basses', 'He is never late for that one. It is Thursdays. It is the only thing in the week he has not sold.'], ['allowance', 'The Watch\'s allowances', 'The same four Fridays. He takes sixteen, and he writes down four, for boots. If anybody ever asks, he declared it. He must have the best boots in the country.', 1], ['bookgoose', 'Lost property', 'Umbrellas, mainly. You had hoped for a moment about the goose.']], find: 's-dates' },
});
crTable(CR_FOLLOW, { 'sgt-walk': { who: 'dray', name: 'Sergeant Dray', from: ['red-house', 0], to: ['mission', 0], stops: [.2, .46, .7, .88], then: 'sgt-3', words: 'It is Friday, and he has been to eleven doors. He knows every step of this street. When he looks round, stand still.', seen: 'He waits for you under a lamp. "Lost?" he says. "I will see you home." And he does. All the way, humming. Come back to the red doors when he has gone round again.' } });
Object.assign(CR_ART, {
  bookcoal: () => _crPaper('#e9e2cf', _crInk(28, 36, 'COAL', 14, { f: 'Courier New, monospace', w: 1 }) + ['1ST    16', '8TH    16', '15TH   16', '22ND   16'].map((s, i) => _crInk(30, 62 + i * 22, s, 15, { f: 'Courier New, monospace' })).join('')),
  bookchoir: () => _crPaper('#f3ecd6', _crInk(28, 36, 'Tenors and Basses', 15, { i: 1, w: 1 }) + ['7th   C.D.  early', '14th  C.D.  early', '21st  C.D.  early', '28th  C.D.  early'].map((s, i) => _crInk(30, 62 + i * 22, s, 15, { i: 1 })).join('')),
  bookgoose: () => _crPaper('#efe8d2', _crInk(28, 36, 'LOST PROPERTY', 13, { w: 1 }) + ['2nd   Umbrella', '9th   Umbrella', '9th   Goose (see 117)', '19th  Umbrella'].map((s, i) => _crInk(30, 62 + i * 22, s, 15)).join('')),
});

crScene('sgt-1', { heavy: 1, title: 'A receipt', place: 'cr-washhouse', back: 'cr-yard', hour: 23, who: ['dray'], ask: 'orsolya', opens: 'sergeant', skip: 'Behind the washhouse two constables beat a sweep called Abram Tull, because he had asked for a receipt. Sergeant Dray held his hat. You saw it.', done: (sk) => { if (sk && crGet('f.tull') == null) { _crPut('f.tull', 'hurt'); crFind('s-hat'); } } }, `
@black on
@cast tull .9 -1.5 idle
@cast dray -.7 -.8 idle
@cast watcha 1.9 -.6 idle
@cast docker 2.3 -1.6 lean
@me
@wait .8
= The Sergeant
@black off
@cam wide tull 3
~ Behind the washhouse, eleven at night. Abram Tull does chimneys. He's got his brushes over his shoulder, and his hat in his hands, and he's explaining something.
@face dray tull
TULL: I'm not refusing, Mr Dray. I never said refusing. I only want it wrote down.
DRAY: Want what written down, Abram?
TULL: The four coins. For the cart. You said that it's a fine. If it's a fine there's a paper. My wife does the accounts, and she says, where's the paper?
@wait 1.2
@cam close dray 1.6
DRAY: A receipt.
@cam two dray 1.4
~ Sergeant Dray thinks it over. He holds out his hand. Abram Tull thinks he's going to be given something, and he holds out his own. The sergeant takes the hat.
DRAY: You don't want to get that wet.
@face watcha tull
@wait 1
~ There's you, and there's a wall, and there's the camera. The other two haven't looked round.
[ Walk out into the light, and stand there
  @face dray me
  @face watcha me
  @snd step
  @wait 1.6
  @cam wide dray 1.6
  DRAY: Evening. You're out late.
  ~ You say that you've come about the washing.
  @wait 1.4
  ~ Nobody moves. The rain comes down on all five of you, quite fairly.
  DRAY: Well. We were only passing the time of day. Weren't we, Abram?
  @face dray tull
  ~ He gives back the hat. He's turned the brim up all the way round, neatly, so that it'll hold water.
  @go dray -4.6 1.6 4
  @go watcha -4.8 1.2 4
  @wait 2
  @off docker
  @cam two tull 1.6
  @face tull me
  TULL: You've made it worse. You know that? I'm obliged to you. But he'll be round Thursday, and you won't.
  @wait 1
  TULL: I'd have liked the paper, though.
  @flag tull spared
  @flag sgt-film none
  @regard dray -3 yard
  @regard nessa 1 yard
[ Stay where you are. Lift the camera
  ~ You put your back against the bricks. It's a small noise, a camera. You hadn't noticed before how small it isn't.
  @cam wide tull 1.4
  @go watcha 1.35 -1.15 1
  @wait .8
  @pose watcha strike
  @hurt
  @pose tull slump
  @film sgt-film
  @pose watcha idle
  @cam far tull 2
  @wait 1.2
  ~ It lasts about as long as it takes to boil an egg. Colm Dray doesn't touch him. He never looks at it. He's brushing the soot off the hat with his sleeve, and telling somebody about his mother's stairs.
  @cam close dray 1.6
  DRAY: That'll do, Len. He's got work in the morning.
  ~ He puts the hat down on the wall, the right way up.
  @go dray -4.6 1.6 4
  @go watcha -4.8 1.2 4
  @wait 2.6
  @off dray
  @off watcha
  @off docker
  @cam close tull 2
  @me firstaid
  !TULL: Is my eye there?
  ~ You tell him that it's there.
  TULL: I saw you. By the wall.
  @wait 1.6
  ?f:sgt-film=good|f:sgt-film=part
    TULL: Did you get it?
    ~ You say you did. He nods, and it hurts him, and he stops.
    TULL: Good. Then it's wrote down.
  ?else
    TULL: I thought, there's somebody. I thought, they'll do something.
    ~ You haven't got an answer. You've got a camera, with nothing in it.
  ?end
  @flag tull hurt
  @find s-hat
]
@black on
`);

crScene('sgt-2', { title: 'For coal', place: 'cr-red-house', back: 'cr-cafe', hour: 15, who: ['magda'], finds: ['s-hand'], skip: 'The lane pays the sergeant sixteen every Friday, for coal. So does the landlord. Neither had known about the other.' }, `
@cast magda .9 -1.1 notes
@cast pearl -2.0 -2.7 cook
@cast bruno -1.0 1.4 read
@me
@cam wide magda 2
~ Pearl's, on a Friday, between dinner and tea. Magda's got two books in front of her, a blue one and a black one. You'd only been told about the one.
MAGDA: Shut the door. Bruno's reading. Bruno hears nothing when he's reading.
BRUNO: That's so.
@cam two magda 1.4
MAGDA: Sixteen. Every Friday, nine years. It says coal. It means that when there's a raid, we've heard about it on the Wednesday.
[ "You could have stopped paying."
  MAGDA: We did. In the second year. For a month.
  @wait 1.4
  ~ She puts her hand on her knee, and moves it a little, as if it were a thing that belonged to somebody else.
  MAGDA: I fell down some stairs.
  @regard magda 1 pay
[ "That's a lot of coal."
  MAGDA: We're the warmest women in Fleetwater.
  @regard magda 1 pay
]
MAGDA: Now, then. He's getting old, or he's getting greedy, because last week he had two envelopes in the one pocket. And he gave me back the wrong one, for the change.
@cam close magda 1.4
MAGDA: That's not mine. I don't join my letters. So who else has been keeping him warm?
@compare sgt-hand
@cam two magda 1.4
MAGDA: Viktor.
@wait 1.6
MAGDA: I've been paying the sergeant to keep the landlord off us. And the landlord's been paying the sergeant to keep us quiet. And he's gone up and down that street for nine years, with a pocket on each side, being fond of everybody.
@pose magda laugh
~ She laughs until she's got to take her glasses off. She doesn't wear glasses. She wipes her eyes with the black book.
@pose magda idle
MAGDA: He'll be round at five. He always walks the same way after. I've never known where. I've never liked to ask what we were buying.
[ "I'll see where he goes."
  MAGDA: He'll look round four times. He was a good Watchman, once. People forget.
]
MAGDA: And if anyone asks, there's one book. It's blue.
`);

crScene('sgt-3', { title: 'A benefactor', place: 'cr-mission', back: 'cr-kitchen', hour: 18, who: ['clemence', 'plumm'], finds: ['s-dates'], skip: 'He gave a quarter of it to the mission, every Friday, with no name. Sister Clemence had thought that it was God, or a bookmaker. In the Watch\u2019s own accounts he had written down four, for boots.', done: (sk) => { if (sk && crGet('f.clem') == null) _crPut('f.clem', 'gave'); } }, `
@cast clemence -1.7 -1.2 idle
@cast plumm 1.4 1.4 eatsit
@me
@cam wide clemence 2
~ The mission. You'd been ready for a card table, or a lady. He went in at the side, and put something into the poor box, and stood there for a moment with his cap off, listening to the pipes. Then he went home.
@cam two clemence 1.4
@face clemence me
CLEMENCE: Fridays. I've a benefactor. It's always four, folded in a bit of music. I thought it might be the bishop. Then I thought, no, it's got no letter with it.
@wait 1
~ You tell her.
@wait 1.6
@pose clemence folded
CLEMENCE: Oh, you beast.
CLEMENCE: Not him. You. That's the carrots.
@wait 1
CLEMENCE: Four, out of sixteen. That's not charity, that's a tip. He takes it off Magda's girls on a Friday, and I give it back to them on the Saturday, with barley in.
[ "You've got a book. With the dates in it."
  CLEMENCE: I've got a book for the bishop. I've put "anonymous, D.V."
  @wait 1.4
  CLEMENCE: If I hand it over, there's no carrots, and there's a nun who's been fed by a bent policeman. If I don't, there's a nun who knows it. I was a card player, love. I know when I've been dealt.
  ?r:clemence>=1|q:lamps.trust>=45
    CLEMENCE: Take it. Go on, before I pray about it.
    @find s-box
    @flag clem gave
    @regard clemence 2 book
  ?else
    CLEMENCE: Come back when I know you better. I'm not giving my book to a stranger with wet shoes. There've been strangers before, and they were always just about to help.
    @flag clem kept
  ?end
[ "Would you rather I hadn't told you?"
  @wait 1.6
  CLEMENCE: Yes.
  @wait 1
  CLEMENCE: No. I'd rather there'd been nothing to tell. That's not on the menu, is it? It never is.
  ~ She goes behind the counter, and comes back with a book, and puts it on the table under your elbow, as though it had always been there.
  @find s-box
  @flag clem gave
  @regard clemence 3 book
]
@cam two plumm 1.4
~ Constable Plumm's been eating the same spoon of soup since you came in.
@face plumm me
PLUMM: I don't want to know. I'm not here. I'm only going to the Watch house, to look for my glasses. I'll have to get all the books out. I'm a terror for leaving things open.
@wait 1
~ You've never seen him in glasses.
@black on
@wait 1
@back cr-watch
@cast plumm 2.4 .9 idle
@face plumm floor
@me
@black off
@cam wide plumm 1.6
PLUMM: Not under there. Not under there either.
@compare sgt-dates
@cam two plumm 1.4
PLUMM: Found them.
~ He hasn't got anything in his hand.
@regard plumm 1 books
`);

crScene('sgt-4', { title: 'The right day', place: 'cr-landing', back: 'cr-boats', hour: 21, who: ['nessa', 'plumm'], skip: 'Nessa Quill and Wat Plumm talked about it on the landing, with their coats buttoned. One counts and one walks loud. They had to work out what they were going to do.', done: (sk) => { if (sk) _crSgtStand(); } }, `
@cast nessa -.6 -.8 sit
@cast plumm 1.0 .2 idle
@me
@cam wide nessa 3
~ The landing, at nine. Two constables, one sandwich.
@cam two nessa 1.4
NESSA: There's to be an inquiry. Captain Thacke's asked for one. She asked very quietly, so as not to frighten it.
PLUMM: They've asked me what I saw. I said, "When?" They said, "Any time, Constable."
@face nessa plumm
NESSA: And what did you see?
PLUMM: It's been a very foggy sort of nine years.
@wait 1.2
@cam close nessa 1.6
@face nessa me
?f:nessa=stood
  NESSA: I've done it once. The hymn book. They've moved my locker for it, and somebody's put a fish in the locker. I thought I'd feel braver, the second time. It's only that I know what it costs now.
?else
  NESSA: If I stand up, I do it once. After that I'm a siltie who turned on her own. Both her owns. I'd like it to be the right day.
?end
[ "I'll be in the room, whatever you do."
  @wait 1
  NESSA: That's not nothing. You'd be surprised how many people were just outside.
  @regard nessa 1 day
  @note stay
[ "If you don't, who will?"
  @wait 1.4
  NESSA: That's what they said when I joined.
  @regard nessa -1 day
[ "What's on your list? The things you've counted?"
  @wait 1.4
  NESSA: Forty-one. A ring book, a watch, a page three. A letter to a man's mother. I've got the dates. I've never said that sentence before. How did it sound?
  @regard nessa 2 day
  @note list
]
@cam two plumm 1.4
@face plumm floor
PLUMM: I'll tell you what'll happen. They'll have a jug of water. They'll be very nice. And on the Monday, he'll be in, and he'll say "Morning, Wat," and I'll have to say something.
[ "You could say what you saw. You wouldn't have to say it well."
  @wait 1.4
  PLUMM: I'm not a man who says things.
  @regard plumm 1 day
[{r:plumm>=2} "What happened in the river?"
  @wait 1.6
  PLUMM: There was a woman in it. That's all. I'd my boots off before I'd thought.
  @wait 1
  PLUMM: I'd have been no use if I'd thought.
  ~ He looks at the water for a while. It isn't doing anything.
  @regard plumm 3 day
[ "You laughed at Lily Vance."
  @wait 1.8
  PLUMM: I did.
  @wait 1
  PLUMM: I've heard it every night since. It's not a nice laugh. I'd always thought that I'd a nice laugh.
  @regard plumm 2 day
[ Don't say anything. Offer him a chip
  PLUMM: Ta.
  @wait 1.2
  ~ It's quite a long time before anybody speaks. It isn't an unfriendly time.
  @regard plumm 2 day
]
@wait .8
?r:nessa>=3|f:nessa=stood
  @cam close nessa 1.6
  @pose nessa idle
  NESSA: Tuesday, then. Ten o'clock.
  @flag nessa stood
?else
  @cam close nessa 1.6
  NESSA: I don't know. I'm sorry. Ask me on the steps.
  @wait 1
  ~ She won't be on the steps.
  @flag nessa silent
?end
?r:plumm>=3
  @cam two plumm 1.4
  PLUMM: I'll come along. I'm not saying I'll say anything. I'll come along, and I'll walk loud.
  @flag plumm spoke
?else
  @cam two plumm 1.4
  PLUMM: I've got a cold coming. I can feel it. It'll be about Tuesday.
  @flag plumm silent
?end
`);
/** Who stands up, from how they have been treated: for whoever did not sit on the landing. */
function _crSgtStand() { if (crGet('f.nessa') == null) crFlag('nessa', crRegard('nessa') >= 3 ? 'stood' : 'silent'); if (crGet('f.plumm') == null) crFlag('plumm', crRegard('plumm') >= 3 ? 'spoke' : 'silent'); }
/** What the inquiry has before it, less what you sold. */
function _crSgtWeigh() { return (crNeed('f:sgt-film=good') ? 2 : crNeed('f:sgt-film=part|f:tull=spared') ? 1 : 0) + (crHas('s-hand') ? 1 : 0) + (crHas('s-dates') ? 1 : 0) + (crHas('s-box') ? 1 : 0) + (crNeed('f:nessa=stood') ? 1 : 0) + (crNeed('f:plumm=spoke') ? 1 : 0) - (crNeed('f:sgtdeal=yes') ? 3 : 0); }
CR_WEIGH.sergeant = () => _crSgtWeigh() >= 5;

crScene('sgt-5', { heavy: 1, title: 'It opens like a door', place: 'cr-mission', back: 'cr-kitchen', hour: 20, who: ['dray'], ask: 'nessa', skip: 'After choir practice Sergeant Dray came and sat down beside you. He knew all about it. He made you an offer.', done: (sk) => { if (sk && crGet('f.sgtdeal') == null) _crPut('f.sgtdeal', 'no'); } }, `
@cast dray -.6 -1.3 sing
@cast plumm .5 -1.4 sing
@cast docker 1.4 -1.3 sing
@cast clemence 3.0 1.4 lean
@me
@snd tunewhole
@cam wide dray 4
~ Thursday, half past eight. They practise in the mission, for the echo. You've come to have a look at him, when he doesn't know.
@wait 1.6
@cam close dray 3
~ And he's good. That's the first thing. There's a place on the second page where it opens like a door, and he goes through it, with his eyes shut, and he's nobody's sergeant at all. You find that you've stopped breathing. You're furious about it.
@wait 1.6
@off docker
@pose dray idle
@go plumm 4.6 1.8 4
@go clemence 4.4 1.9 4
@go dray -.1 1.1 3
@wait 2.8
@off plumm
@off clemence
@pose dray benched
@cam two dray 1.6
@face dray me
DRAY: You came for the Magnificat. I'm touched. Most people only come to be seen.
DRAY: I'm forty-eight. I've been hit with a bottle, a spade and a goose. Do you know how many killings there were in Tallow End, the year before I got it? Eleven. Do you know how many last year?
[ "Edgar Pell."
  @wait 1.4
  DRAY: That was the quay.
  @regard dray -1 sat
[ "How many?"
  DRAY: Two. And one of those was a brother-in-law.
[ "Abram Tull asked you for a receipt."
  @wait 1.6
  DRAY: He did. And now there's forty other people who won't. That's how you keep a street quiet. It isn't nice. I never said that it was nice.
  @regard dray -1 sat
]
@cam close dray 1.8
DRAY: My mother scrubbed steps, up on the hill. Thirty years. They used to walk up them while she was doing it. I thought, somebody's going to be the boot. That's all there is. There's the boot, and there's the step.
DRAY: And then I met some people even the steps could look down on.
@wait 1.6
~ He says it quite lightly. It's the truest thing he's ever told you, and he's told it to you so that you'll owe him one.
@cam two dray 1.4
DRAY: So. Tuesday. You've got bits of paper, and I've got a desk. I've a file on Dav Sedge that could go in the stove. I've one on your friend Quill. Did you know that she'd a brother inside? You keep the paper at home, on Tuesday. I open the stove.
[ "No."
  @wait 1.2
  DRAY: Just that? People generally give me a speech.
  @flag sgtdeal no
  @regard dray -2 deal
[ "Put it in the stove first."
  @wait 1.8
  @cam close dray 1.4
  DRAY: Now, you see, that's what I'd have said.
  ~ He shakes your hand. It's a good handshake. Afterwards you go and wash, and it's some time before you notice what you're doing.
  @flag sgtdeal yes
  @regard nessa -4 deal
  @regard dray 3 deal
[ "Who told you that you had to be one or the other?"
  @wait 2.4
  @cam close dray 2
  ~ For a moment there's nobody in his face at all. There's only a boy, holding a bucket.
  DRAY: Nobody. That's what I'm telling you. Nobody ever told me anything else.
  @wait 1
  DRAY: Mind how you go.
  @flag sgtdeal no
  @regard dray -1 deal
]
@pose dray idle
@go dray -4.6 1.8 4
@wait 2.2
~ You hear him go off down the street, trying the shop doors, one after another. He really does check them all.
`);

crScene('sgt-6', { heavy: 1, title: 'Within the scope', place: 'cr-court', back: 'cr-court', hour: 10, who: ['thacke', 'dray', 'nessa'], ask: 'nessa', ends: ['sergeant', () => _crSgtEnd()], skip: 'The inquiry sat for one day. It heard what there was to hear.' }, `
@cast magistrate 0 -2.9 sit
@cast counsel 1.3 1.0 notes
@cast dray 3.0 -.9 sit
@cast thacke -1.6 1.2 idle
?f:nessa=stood
  @cast nessa -3.0 1.4 idle
?end
?f:plumm=spoke
  @cast plumm -3.6 1.0 idle
?end
@cast tull 3.4 2.0 benched
@me
@cam wide magistrate 3
~ The inquiry's at ten. There's a jug of water. There's one glass.
MAGISTRATE: We're here to consider the conduct of the Watch in the lower town, within the scope of the first of the month to the thirtieth. Matters of coal are not within the scope.
@cam two thacke 1.4
THACKE: Who took them out?
COUNSEL: It was felt to be tidier.
@wait .8
@cam wide magistrate 1.4
?f:sgtdeal=yes
  ~ You've got a chair, and an empty bag on your knees. Everybody who's looking at you thinks that there's something in it.
  THACKE: I was told there'd be papers.
  @wait 1.8
  ~ You hear yourself say that you must've been mistaken. It's a very small sentence. You wouldn't have thought it could hold up so much.
  @cam close dray 1.4
  ~ He doesn't smile. He's got better manners than that. He looks at the window.
?else
  ?f:sgt-film=good
    @cam far tull 2
    ~ They pull down the blind. It's a minute and four seconds long, and there isn't any sound. There's a wall, and rain, and what they do, and a man in front of it brushing a hat.
    @wait 2
    ~ When the blind goes up, nobody's looking at the constables. They're all looking at the hat.
  ?end
  ?f:sgt-film=part
    ~ They pull down the blind. It's a boot, and a back, and a brick. You can hear Mr Fairlie being sorry for you.
    COUNSEL: I'm told that's a man falling over. I quite see it.
  ?end
  ?f:tull=spared
    @cam two tull 1.4
    TULL: He never touched me. That time. That's what I've got to say. He was going to, and somebody came about the washing.
  ?end
  ?c:s-hand
    @cam two counsel 1.4
    COUNSEL: An envelope. "For coal." I believe it's been a cold year?
    THACKE: It's in Viktor Sloane's hand. I've had it looked at by a man who hates him, and a man who doesn't.
  ?end
  ?c:s-dates
    THACKE: And here are the same four Fridays, in the Watch's own accounts. Boots. In nine years the sergeant's bought four hundred and sixty pairs.
    @wait .8
    ~ Everybody looks at his feet. He's got them tucked in under the chair.
  ?end
  ?c:s-box
    ~ Sister Clemence's book goes round. "Anonymous, D.V." The magistrate asks what D.V. stands for. Captain Thacke says, God willing. She says that in this case He seems to have had some doubts.
  ?end
  ?!c:s-hand !c:s-dates !c:s-box
    MAGISTRATE: And is there anything in writing?
    @wait 1.6
    ~ There's a good deal of true indignation. The clerk doesn't know what column to put it in.
  ?end
  ?f:nessa=stood
    @go nessa -1.0 1.0 3
    @cam two nessa 1.8
    @wait 1.8
    COUNSEL: Constable Quill. You're Marrish, I think?
    NESSA: I'm a constable, sir. It's on the coat.
    NESSA: I've forty-one things that went into the sergeant's desk, and the dates. I'd like to read them. It takes six minutes. I've timed it.
    @wait 1.6
    ~ It takes six minutes. At the eleventh, somebody in the gallery starts to cry. At the nineteenth, it's somebody else. They're recognising things.
    @regard nessa 2 read
  ?else
    ~ There's an empty chair, at the end, with a cap on it. Somebody's been told to say that Constable Quill's on leave.
  ?end
  ?f:plumm=spoke
    @cam wide plumm 1.6
    @go plumm -.6 1.3 4
    @snd step
    @wait 1.4
    MAGISTRATE: Constable, must you walk like that?
    PLUMM: Yes, sir. It's so people have a chance to stop.
    @wait 1.4
    @cam close plumm 2
    MAGISTRATE: To stop what?
    ~ You can see him look for the fog. He looks all round for it. It isn't there.
    PLUMM: Hitting them, sir.
    @wait 2
    @cam close dray 1.6
    ~ That's the one that gets through. Colm Dray turns his head, and he looks at Wat Plumm with real surprise, as if a chair had spoken.
  ?end
?end
@cam wide magistrate 2
@wait 1
@snd gavel
?w:sergeant
  MAGISTRATE: Stand up, Sergeant.
  @pose dray idle
  @cam two dray 1.6
  @wait 1.2
  DRAY: Who d'you think'll do it, then? When I'm not there? You'll not go down there yourselves. You never even knew what street it was.
  @wait 1.6
  ~ Nobody answers him. It's a good question, and it's come from the wrong man.
  THACKE: The badge, Colm.
  @go counsel 1.6 -.3 1.6
  ~ He's got it off before she's finished. He gives it a rub with his sleeve, the way he did with the hat, and puts it down in front of her.
  @pose dray hatoff
  @go dray 2.2 2.2 5
  @wait 2.8
  @cam two tull 1.8
  @face tull dray
  ~ He stops by Abram Tull. For a moment it looks as though he's going to say something.
  TULL: Have you got a receipt for that?
  @wait 2.2
  @go dray 4.6 2.9 3
  @flag dray out
?else
  MAGISTRATE: The inquiry finds that there were, on occasion, shortcomings in the keeping of records. It commends the sergeant for a quiet year.
  @wait 1.4
  @cam two dray 1.6
  @pose dray idle
  DRAY: That's very handsome, sir.
  @wait 1
  @go dray 1.4 2.0 4
  @wait 2.2
  @cam close dray 1.8
  @face dray me
  DRAY: Practice is Thursdays. You've a nice speaking voice. I noticed it today.
  @wait 1.4
  ~ On the steps Abram Tull puts on his hat, and turns the brim down, all the way round.
?end
@wait 1
@black on
?w:sergeant
  @end sergeant fell
?else
  @end sergeant failed
?end
`);
function _crSgtEnd() { _crSgtStand(); if (CR_WEIGH.sergeant()) { crFlag('dray', 'out'); return 'fell'; } return 'failed'; }

CR_STEPS.push(
  ['sgt-1', { need: 'e:quay e:list !o:hush !o:first', at: ['washhouse', 0, 1, .9], label: 'Voices, behind the washhouse. One of them\u2019s being very polite', h: [20, 5], r: 5 }],
  ['sgt-2', { need: 's:sgt-1', at: ['red-house', 0, .2, 1], label: 'Magda says to shut the door behind you' }],
  ['sgt-walk', { need: 's:sgt-2 !s:sgt-3', at: ['red-house', 0, 1, 1.4], follow: 'sgt-walk', label: 'It\u2019s Friday. See where the sergeant takes it', h: [16, 4] }],
  ['sgt-3', { need: 'f:sgt-walk=done', at: ['mission', 0, .2, 1], label: 'Go in, and ask Sister Clemence about Fridays' }],
  ['sgt-4', { need: 's:sgt-3', at: ['landing', 0, .2, 1], label: 'Two constables, one sandwich. Sit down with them', h: [18, 5] }],
  ['sgt-5', { need: 's:sgt-3', at: ['mission', 0, .2, 1], label: 'Choir practice. Go and look at him when he doesn\u2019t know', h: [17, 4] }],
  ['sgt-6', { need: 's:sgt-4 s:sgt-5', at: ['court', 0, .2, 1], label: 'The inquiry\u2019s at ten. Go in' }]);
CR_HINTS.sergeant = [['!s:sgt-2', 'Magda Rook has two books. She\u2019d like you to see the other one.'], ['!s:sgt-3 !f:sgt-walk=done', 'On a Friday the sergeant goes to eleven doors, and then he goes somewhere else. After four, from the red doors.'], ['!s:sgt-3', 'He went into the mission. Sister Clemence keeps a book as well.'], ['!s:sgt-4', 'Nessa Quill and Wat Plumm are on the landing, after dark, with one sandwich.'], ['!s:sgt-5', 'He sings on Thursdays, at the mission. Go and look at him.'], ['!s:sgt-6', 'The inquiry sits at the Guildhall. Bring what you have.']];
CR_FINDS.push(
  ['s-film', 'sergeant', 'photo', 'plumm', 'A minute and four seconds. A wall, and rain, and a man brushing a hat.'], ['s-hat', 'sergeant', 'coat', 'nessa', 'Abram Tull\'s brush. He left it behind the washhouse. He has not been back for it.'], ['s-hand', 'sergeant', 'letter', 'magda', '"C., for coal." It is the landlord\'s hand. They were both paying him.', [['pearl', 'told who else was paying']]],
  ['s-dates', 'sergeant', 'book', 'plumm', 'Four Fridays, twice. He takes sixteen, and writes down four, for boots.'], ['s-box', 'sergeant', 'book', 'clemence', 'Sister Clemence\'s book, for the bishop. "Anonymous, D.V."']);
Object.assign(CR_AFTER, {
  'sergeant.fell': [{ kind: 'poor', trust: 10, safety: 5, crime: 2, corr: -12, rep: 5, news: 'crsgtfell', flag: ['drayout', 'yes'] }, { kind: 'lamps', trust: 6, safety: 4, corr: -8 }], 'sergeant.failed': [{ kind: 'poor', trust: -9, safety: -4, corr: 5, rep: -2, news: 'crsgtfailed' }, { kind: 'lamps', trust: -4, safety: -3, corr: 4 }],
});
Object.assign(CR_NEWS, { crsgtfell: ['Sergeant of the Watch gives in his badge', 'Four hundred and sixty pairs of boots'], crsgtfailed: ['Watch commended for a quiet year', 'Inquiry closes. The glass has been washed'] });
CR_ENDS.sergeant = {
  fell: ['Colm Dray lives with his sister. He has been asked to leave one choir, and to join another.', 'There were three fights in Tallow End the first week, and a burglary. People went to the Watch house about them. That had not happened before. There was a queue.', 'Abram Tull has a paper. It says: received, from the City of Fleetwater, four coins. His wife has framed it.'],
  failed: ['The report is eleven pages long. It is within the scope.', 'He still checks every door on the street, every night. They are all still locked. He finds that very satisfactory.', 'Somebody kept the film, or the book, or the date. It is all still true. It is only not finished.'],
};
