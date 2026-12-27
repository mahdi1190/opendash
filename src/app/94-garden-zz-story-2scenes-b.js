/* THE UNDERSTORY, scenes (2 of 3): Act 3 and the desk in the Hall. Words are the writer's, exactly. How to read: 94-garden-zz-story-2scenes-a.js. */
usScene('coat', { n: 4, title: 'A Big Coat', act: 3, heavy: 1, place: 'race', back: 'mist', hour: 5.6, who: ['pip', 'noll'], ask: 'pip', give: ['bigcoat', 'isbel'], set: { pip: 'told' },
  skip: 'Pip remembers a boy who never existed. What he really saw that night was a yellow coat in the water. It was Isbel Marrow\u2019s.' }, () => `
@light 5.6
@cast pip 0.4 0 swim
@cam two pip 4
@snd water
PIP: Nothing! Good. I mean, not good. You know.
PIP: I do ten. Then breakfast. He liked it here. We used to throw sticks.
@stage sticks
~ Painted reeds, paper sun. A wooden Pip and a small wooden boy with a gap in his teeth, throwing sticks.
PIP: He'd that laugh. And one sock. Always the one sock.
[ Show the ticket
[ Show the register
[ "Pip. How old was he?"
]
PIP: Seven!
PIP: ...No, because I was nineteen, and he was seven when I was... he was seven the next year too. He's always...
PIP: That's not how you do it. Is it. Years.
@stage sticks-empty
@wait 6
~ What is left is a wooden otter in the dark, and going by in front of him, on painted water, very slowly, something yellow.
@wait 3
PIP: It was a big coat.
PIP: I said so. I went in the Hall all wet and I said, that's a big coat for a little lad. And they gave me a blanket. They said I'd had a shock. They said, you'll remember it better tomorrow.
PIP: And I did.
@stage off
@cam close pip 4
PIP: Who had a yellow coat?
[ "Isbel Marrow."
[ "I think you know."
]
PIP (no exclamation mark): She used to let me hold the bag.
?noll
@cast noll -2.4 -1 idle
NOLL: You can stop, lad. I found her. I found her that night. I should have told you that night.
PIP: ...I've been forty years.
NOLL: I know. I could hear you.
?end
@pose pip sit
~ He gets into the boat, and he lets you row. He has never let anybody row.
PIP: I taught him to swim. I was so pleased with him.
@cam wide here 5
@wait 3
`);

usScene('pen', { n: 5, title: 'Who\u2019s Got a Pen', act: 3, place: 'pool', back: 'mere', hour: 12, who: [], give: ['fiveletters', 'jar', 'twopegs', 'isbel'], needWater: 2,
  skip: 'Under your garden is the old sorting room. Isbel Marrow and four other women wrote to the Assize about three men. You found copies of all but one of the letters. Someone had already taken that one.' }, () => `
@cam close here 3
~ At the pool. Three steps.
[ Feel for a fourth step
]
@snd step
~ Your foot goes down and finds it.
@back cellar
@cellar
@snd drips
~ The pool is the ceiling: green, moving, a frog's underside crossing like a cloud. Your lantern makes the rest amber.
~ Shelves of jam jars, waxed shut. Two of everything. Buttons, buttons. String, string.
" THE OFFICE KEEPS A COPY
" A postwoman who doesn't keep a duplicate is a pigeon. I. Marrow.
@pairs
~ In the last pairs, rolled sheets of purple carbon.
" To the Clerk of Assize, Overfell. My name is Lettice Quince, I am twenty-six, I keep the top orchard, and I should like it written down that I was asked to hush.
@page
" Sir, I am the wife of the Reeve at Fleetwater. I expect that is where you will want to stop reading. Please don't.
@page
" Sir, I am writing to say that I saw the state of her coat, and I am a noticing sort of person. W. Sayer.
@page
" Sir, enclosed find four, and me, that's five. They are about three men. We made a table. I. Marrow (Post). P.S. I'd be obliged if you'd write back to each of them by name, as they are not used to it.
@cam hands here 4
~ The fourth jar has no pair. A clean round ring in the dust, and beside it a jar broken open and its twin gone. Label: A.B.
~ The floor is wet. There are prints going to the wall and back to the stair. You are standing in yours. These are not yours.
[ Follow them
]
~ They go up the fourth step, the third, the second, and out.
@cam close pegs 5
~ Two pegs behind the door, low, side by side. On one, a blue apron, cut for somebody with no waist and strong opinions about pockets.
" P. \u2014 your turn to bail.
`);

usScene('nails', { n: 6, title: 'The Least Interesting Thing About Me', act: 3, heavy: 1, place: 'orchard', back: 'orchard', hour: 11, who: ['quince'], ask: 'quince', most: 2, give: ['quince', 'fourfriends', 'laneline'], gift: 'nails',
  skip: 'Quince told you that Hollin raped her at the fair, forty years ago, and that four friends believed her and wrote it down with her. She would like to be asked before you repeat it.' }, () => `
@light 11
@cast quince 0.7 0 sit
@cam fixed quince 1
@snd bees
[ Knock the pins in
]
@snd tap
QUINCE: Tap it. Don't hit it. It's a hive, not an argument.
QUINCE: You've read the top line. I know you have. You came up the stair and you didn't let me count you.
QUINCE: So. I'll say it, and then we'll do the other twelve frames.
@wait 2
!QUINCE: Hollin raped me. At the fair. I'd just won the apple race.
!QUINCE: That's the word, and I'm done being polite about it.
@wait 1.5
~ She holds a frame up to the light and looks at you through it.
QUINCE: That's all you get about the night. It's the least interesting thing about me, and it doesn't get the whole morning.
[ "I believe you."
QUINCE: I should hope so. I was there.
[ Just work
~ She nods.
[ "I'm so sorry."
QUINCE: Yes, well. Pass me the thin nails.
]
QUINCE: I told my mother. She said hush. Like you'd say it to a kettle.
QUINCE: So I told Betony, and she put her coat on. Just like that. Didn't say a word. I've never forgotten the sound of that coat.
QUINCE: And she fetched Avens, and Isbel came up on her round, and there were four of us in the pears, all looking at our feet. And Isbel says, "Right. Who's got a pen?"
@pose quince laugh
~ She laughs. The big one. It is completely real.
QUINCE: She did the spelling! She went round the table! She said, "It's two Ls in Hollin, and he doesn't deserve either of them."
QUINCE: That was a good night. Nobody tells you that. We laughed till Wren had to go and stand outside.
@pose quince sit
@wait 3
QUINCE: And she had it all in her bag, and she went down that lane whistling. And that's what a letter cost. So nobody wrote another.
[ "Do you want people to know?"
QUINCE: Ask me when you've found them. I said something once and it got away from me. I'd like to hold the lead this time.
@set asked_quince yes
[ Just work
]
QUINCE: Right! Twelve frames. If you go quiet on me now I'll be furious.
@cam over mere 9
~ From here the whole lake lies below, and in it, dotted, plain as stitching, the line of the lane. She has had this view for forty years.
@wait 4
`);

usScene('laughter', { n: 7, title: '(Laughter)', act: 3, place: 'hall', back: 'hall', hour: 23, who: ['bramble'], give: ['minutes', 'brookagreed'],
  skip: 'The night after Isbel Marrow vanished, the village met. Someone asked where she was. Ambrose Cushat made the joke about the slug, everyone laughed, and it was written down that the brook had moved.' }, () => `
@light 23
@snd wind
@cam close here 3
~ Chairs on tables. The minute book is under the tea urn, where it has kept the urn level for years.
[ Tilt the lamp
]
~ The hand is beautiful. You turn to October.
@cast bramble 1.6 0.2 idle
@cam two bramble 3
BRAMBLE: Page sixty-one. The urn has left a ring on it. I have always felt that was generous of the urn.
@pose bramble sit
~ He does not stop you. He sits down with his back to it and recites. He does not need the book.
@stage meeting
BRAMBLE: Item one, apologies. Item two, bunting.
BRAMBLE: Item three, the Post. The Reeve asked was there any news of Miss Marrow.
@stage meeting-still
@wait 6
[+ Walk round behind them
@stage meeting-back
~ Each has something in its lap you can see only from behind: a yellow button; a wet cap; a house key; a letter from a sister; a pair of hands, held tight.
@wait 3
]
@stage meeting-still
BRAMBLE: I had the pen up. I remember looking at the nib. I thought, whoever speaks now.
@stage meeting-joke
CUSHAT: Well! She's either retired, or stopped.
CUSHAT: Hard to tell with slugs.
@stage meeting-laugh
@snd laugh
@wait 4
~ One figure laughs until it is crying and does not stop when the others do. It is a hare. It is Quince's mother.
@stage meeting-still
@snd laughstop
@wait 2
BRAMBLE: I wrote "laughter". In brackets. I remember thinking, do I put a capital.
BRAMBLE: I put a capital.
@stage off
@cam two bramble 3
[ "Did you laugh?"
BRAMBLE: I was taking the minutes.
[ Just sit
BRAMBLE: ...Yes. It was funny. That's what I can't get past. It was funny, and it was such a relief.
]
~ He puts the book back under the urn, sees what he is doing, and stops. He gives it to you.
BRAMBLE: Item six was marrows. We deferred it.
`);

usScene('depth', { n: 8, title: 'Proper Depth', act: 3, heavy: 1, place: 'posthouse', back: 'wall', hour: 4.2, who: ['perpetua', 'tam'], ask: 'tam', give: ['depth'], set: { told_perpetua: 'tam' }, act2: 4,
  skip: 'Nobody had ever told Perpetua that Isbel was dead. Each of them thought somebody else had. Tam told her.' }, () => `
@light 4.6
@cast perpetua -3 0 idle
@go perpetua -0.6 0 14
@cam low perpetua 4
@wait 4
~ She slows at the gap in the wall. A molehill rises in the road in front of her. She stops.
@cast tam 0.8 0 half
PERPETUA: Tam. You are in the post.
@pose tam idle
~ Tam comes out all the way. Hat off. It is the first time anyone has seen the top of Tam's head.
?told
TAM: They've told you. They've not told you right.
?end
TAM: Got something to say. Not good at it.
PERPETUA: Then say it slowly. I have the time.
@cam two tam 5
TAM: She didn't go off.
~ Perpetua's eyes, which are on stalks and never quite agree, both turn and look at Tam.
TAM: She's up at mine. By the chapel. She's been there all along.
@snd onebird
@wait 8
PERPETUA: Which one.
TAM: The little stone.
PERPETUA: I walk past that. On Fridays. I have left cake.
TAM: Thought you knew. We all thought somebody'd told you. Thought you just didn't say.
PERPETUA: I did not say. No.
PERPETUA: I said the bag was heavy.
@wait 2
PERPETUA: How deep.
TAM: Proper. Six foot. I'd not have it less.
PERPETUA: Was she dry.
TAM: I wrapped her in her oilskin. She was dry.
PERPETUA: She did hate to be wet. People never expected it.
@cam far tam 14
PERPETUA: They said she had taken the money.
TAM: She never.
PERPETUA: No. ...I did her ironing with my back to it, for a month. I thought, if she comes in, I shan't look round.
PERPETUA: I have been cross with her for forty years. I shall have to find somewhere to put that.
@light 6.4
@go tam 5 -2 20
@go perpetua 4.4 -1.8 20
~ They go up towards the chapel together, a snail and a mole, at the speed of a snail.
@wait 4
`);

usScene('part', { n: 9, title: 'Which Part Is the Joke', act: 4, place: 'hall', back: 'museum', hour: 15, who: ['coot', 'cushat', 'marigold', 'len', 'clem'], give: ['fivefiftyfive', 'joke4th', 'drainage'],
  skip: 'Miss Coot of the Drainage Board asked Cushat to explain the joke about the slug, because she did not understand it. He could not. She also has his own note of the time he opened the Hatch that night.' }, () => `
@light 15
@cast coot -0.8 0 sit
@cast cushat 0.9 0 idle
@cast marigold 2.8 -1 idle
@cast len 3.5 -1.1 idle
@cast clem 4.1 -0.9 idle
@cam wide here 3
COOT: I have four questions. Question one. In that October the Board sent forty notices. Were they delivered?
CUSHAT: My dear Miss Coot, in Fleetwater we treat a drainage notice as a sort of weather.
@snd laughs
~ She waits, pleasantly, for the rest of the answer. There isn't one. She writes: No.
COOT: Question two. Where did Miss Marrow go?
CUSHAT: Ah! Well now. She either retired, or stopped. It's hard to tell with slugs!
@snd laughs
COOT (writing): "Retired... or... stopped." Which?
CUSHAT: It's... a little joke, my dear.
COOT: I see. Which part?
@cam close cushat 40
CUSHAT: Well, a slug, you see. Is slow.
COOT: Yes.
CUSHAT: So that one mightn't notice. If she'd stopped.
COOT: Stopped walking.
CUSHAT: Well...
COOT: Or stopped being alive.
@snd bee
CUSHAT: One was trying to lighten the... it was felt...
COOT: When did you first say it?
CUSHAT: Oh, years. Years ago.
COOT: The minutes have it on the fourth. She was last seen on the third.
~ She is not being clever. She is trying to get it right.
COOT: So she had been gone for one day. And the joke is that you could not tell whether she was dead.
~ In the doorway Clem has taken off his hat.
CUSHAT: When you put it like that...
COOT: How would you put it?
@wait 4
~ He opens his mouth. He straightens the pen beside her paper. He straightens it again.
CUSHAT: Question three, was it?
COOT: Yes. Thank you.
COOT (turns a page): "Third of October. Hatch opened, five fifty-five. Lane reported clear." It is your signature. Who reported it?
CUSHAT (not to her; to the door): Marigold, my dear, is it four already? That oven!
@off marigold
@wait 1.4
@off len
@wait 1.4
@off clem
@cam two coot 3
~ Miss Coot, alone with you, unscrews her flask.
COOT: People often leave at question three.
COOT: Was I rude? I am told I do it without noticing.
`);
