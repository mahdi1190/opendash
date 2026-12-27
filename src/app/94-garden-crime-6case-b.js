/* ============================================================
   THE CITY AFTER DARK, CASE B: NO. 7. Lily Vance sells company on the lane and means to sell hats. A man who says good evening came up her stairs.
   What he did is never shown and never described: there is the closed door, what she says and does not say, the constable who writes it down properly,
   the four pages that were never received, the book the women keep, and a room full of people who want to know what she charges.
   It is about being believed. The player finds things, carries things, and is asked what they think; what happens with them is HERS to decide, and the
   last choice is not on the player's list. How they behaved on the first night counts for more than anything they find.
   Finds l-*: number gap stub book name three cloth. Flags lily lilybel nadia lilythree aldous lilyshop. Ends: convicted named quiet.
   ============================================================ */
crTable(CR_SEARCH, {
  'list-tray': { title: 'Statements received', secs: 75, timer: 'They are cutting the sergeant\'s birthday cake', cost: 4, leave: 'Put it back as it was', idle: 'There is singing in the back room. Four parts. They are only at the first verse.', spots: [
    ['mtray', 'The tray', '117, theft, one goose. 118, noise. 120, theft, same goose. 121, goose found. Somebody has squared the edges off very neatly, so that you would not notice.', 'l-gap'],
    ['mledger', 'The blotter', 'Quill leans hard when she is angry. In the blotter, backwards, as far as the first line: "119. Statement of Lillian Vance, who says". There it stops. She will have changed the sheet.', 'l-blot'],
    ['mdrawer', 'The receipt book', 'Section four: whoever gives a statement gets a receipt. The slips are all there but one. The stub says 119, four pages, 2.40 in the morning, N.Q. They took the pages. Nobody ever thinks of the stub.', 'l-stub'],
    ['mboard', 'The board', '"LOST: one goose." Under it, in the same clean handwriting: "FOUND: one goose." Nobody\u2019s taken either of them down. You\u2019d think the Watch never lost a thing.', '']] },
});
crTable(CR_COMPARE, {
  'list-slips': { title: 'The thicker book', ask: 'What Lily said, and three slips from the last two years.', one: ['slipcoat', 'Lily, last night, in Magda\'s hand'], of: [['slipa', 'March', 'Magda says his name is Norman, and that he is mostly lonely. He is in the front of the book. This is the back.'], ['slipb', 'The autumn before last', 'The coat, and the manners. "Held the door shut." There is no name on the slip. Whoever wrote it pressed so hard that it has come through.', 1], ['slipc', 'June', 'Bruno remembers that one. He was out on the setts before he had finished his sentence.']], find: 'l-book' },
});
crTable(CR_HEAR, {
  'list-wall': { title: 'The passage by the Watch house', lines: [
    ['merridew', 'Good evening, Sergeant. I believe you have something of mine.'], ['dray', 'Something of hers, sir. Four pages. They are numbered.', 'l-three'], ['merridew', 'How conscientious.'],
    ['dray', 'She has a lovely clear hand, our Webs. You can read every word. I did.'], ['merridew', 'I count three.', 'l-three'], ['dray', 'Do you? One, two and four. So it is.'],
    ['merridew', 'And where would the third be?'], ['dray', 'Safe. I am a great one for keeping things safe. It is a big hospital, sir. I would like the choir to have a new piano.', 'l-three'],
    ['merridew', 'I sit on the bench with the magistrate, you know. We share an umbrella.'], ['dray', 'Then neither of us need get wet.']] },
});
crTable(CR_STEADY, { 'list-oath': { title: 'Your turn', ask: 'Everybody is looking at you. Breathe, and answer when it is in the light part.', press: 'Answer', good: ['"I saw her at one. She couldn\'t hold the cup."', '"No, sir. I didn\'t ask her that. I didn\'t think it was mine to ask."', '"The number was a hundred and nineteen. I watched the constable write it."', '"I\'m not guessing. If I were guessing, I\'d say so."'], bad: ['You say "I think" when you mean "I know". He writes that down.', 'You start too soon. He lets you finish, and thanks you for it.', 'You look at Lily before you answer. The whole room sees you look.', 'Your voice does something you had not asked it to.'] } });

crScene('list-1', { heavy: 1, title: 'Is my sister in?', place: 'cr-night-cafe', back: 'cr-cafe', hour: 1, who: ['pearl', 'lily'], ask: 'pearl', opens: 'list', skip: 'Lily Vance came into Pearl\'s at one in the morning and said the words that mean shut the door. A man had hurt her, in her own room. She has decided to tell the Watch.', done: (sk) => { if (sk && crGet('f.lilybel') == null) _crPut('f.lilybel', 'yes'); } }, `
@black on
@cast pearl -2.0 -2.7 cook
@cast bruno 2.9 1.5 read
@cast punter 2.2 .9 chaireat
@me
@wait .8
= No. 7
@black off
@cam wide pearl 3
~ Pearl's, at one in the morning. Two eggs, a docker's newspaper, and a man in a hat who's sure he knows a better cafe.
@snd latch
@cast lily -3.6 2.0 idle
@go lily -2.6 .4 3
@wait 1.4
@cam two lily 1.6
@face lily pearl
LILY: Pearl. Is my sister in?
@wait 1.6
~ Lily Vance hasn't got a sister.
@pose pearl idle
@face pearl lily
PEARL: She's just upstairs, love. I'll fetch her down.
@go pearl -2.4 -1.0 2
@cam wide pearl 1.4
~ Then several things happen, without anybody hurrying. Pearl turns the sign round. Bruno folds his paper, and gets up, and stands in front of the door, with his back to the room.
@go bruno -3.5 1.9 3
PEARL: We're shut.
@face punter pearl
PUNTER: I'm eating.
PEARL: You've finished.
@go punter -4.6 2.2 3
@off punter
@cam two lily 1.6
@go lily -.4 -1.0 3
@wait 2.4
@pose lily sit
~ Lily sits down by the stove. She's got her coat on, and it's buttoned wrong. She sees you see it. She undoes the top one and does it up again, wrong.
@cam close lily 1.6
LILY: Don't all look like that. You look like a hat with no head in it.
@wait 1.2
~ Nobody laughs. She'd left a gap for it.
LILY: He said good evening. That's what I keep... He wiped his feet. He counted the stairs, out loud, coming up. Eleven.
LILY: I said no. I want that put somewhere. I said it quite loud. I said it in my ordinary voice, and then I said it in another one.
@wait 1.8
!LILY: He stood against the door. He put his hat on the hook first.
LILY: That's as far as I go, with you lot. I'll say the rest once, to whoever's got a pencil.
@cam two lily 1.4
~ The stove ticks. She's looking at you. You're the only one here who isn't doing something with a kettle.
[ "I believe you."
  @wait 1.4
  ~ She nods, two or three times, as if you'd told her the price of something.
  LILY: Well. That's one.
  @flag lilybel yes
  @regard lily 3 bel
[ Say nothing. Take your coat off, and put it round her
  @me comfort
  @wait 1
  ~ She holds the collar shut with one hand. The hand's shaking, so she uses the other as well.
  LILY: It's a horrible coat.
  LILY: Leave it there.
  @flag lilybel yes
  @regard lily 3 bel
[ "Are you sure? Did he know you meant no?"
  @wait 1.6
  @cam close pearl 1.2
  ~ Something falls into the sink. Pearl doesn't pick it up.
  @cam close lily 1.4
  LILY: There we are.
  LILY: I wondered who'd be first. I'd put money on the Watch.
  @flag lilybel no
  @regard lily -3 bel
  @regard pearl -2 bel
[ "What did he look like? We'll find him. Bruno-"
  @cam close bruno 1.2
  ~ Bruno's shoulders move.
  @cam close lily 1.4
  LILY: No. Look at him, he'd go. He'd go this minute, and then I'd have to visit him in the north wing on Thursdays, with buns.
  LILY: I'm not a thing that's happened to you.
  @flag lilybel some
  @regard lily 1 bel
]
@go pearl -.9 -.1 2
@cam two lily 1.4
PEARL: Tea. Drink it or hold it. And you don't have to do anything tonight. You don't have to do anything ever.
LILY: What time is it?
BRUNO: Twenty past one.
@wait 1
LILY: I've had a think. I had it on the stairs. If I wash, I'll never go. So I haven't.
LILY: I'm going to the Watch. Don't talk me into it, and don't talk me out of it. I only want somebody to walk on the outside.
[ "I'll walk on the outside."
  LILY: You're not to hold my elbow.
  @regard lily 1 walk
[ "Whatever you do is right. I mean that."
  LILY: It's not going to be right, is it? It's going to be Tuesday, with a form.
  LILY: But ta.
  @regard lily 1 walk
]
~ Pearl puts two eggs in a bag. Nobody's ever needed two eggs at a Watch house. Everybody's got to do something.
@black on
`);

crScene('list-2', { heavy: 1, title: 'Four pages', place: 'cr-watch-house', back: 'cr-watch', hour: 2, who: ['nessa', 'lily'], ask: 'nessa', finds: ['l-number'], skip: 'Constable Quill wrote it down properly, on four numbered pages. The men at the other desk laughed. The number of the statement was 119.' }, `
@cast nessa -1.6 -1.35 sit
@cast lily -.9 .7 idle
@cast plumm 1.6 -.5 lean
@cast watcha 2.4 .7 idle
@me
@cam wide lily 2
~ The Watch house, at two. Somebody's having soup.
@face nessa lily
NESSA: Can I help?
LILY: I want to report a gentleman.
@face watcha plumm
WATCHA: There's one? Down there?
@wait .8
~ It isn't a bad joke. That's rather the trouble with it. You hear Plumm breathe out through his nose.
@cam close nessa 1.4
@pose nessa idle
NESSA: Would you like to come behind the screen, Miss Vance? There isn't a screen. I'll stand in front of you, and be one.
@go nessa -.3 -.1 2
@wait 1.6
@cam two lily 1.6
@face nessa lily
@pose nessa notes
NESSA: I'm going to write what you say. Not what I think you mean. If I get a word wrong, stop me. We'll number the pages.
LILY: Why d'you number them?
NESSA: So there's a number.
@cam far lily 3
~ It takes fifty minutes. You sit on the bench under the notices, and you don't hear it, because she keeps her voice down and Nessa Quill's in the way. You hear the pencil. It stops, four or five times. It always goes on again.
@wait 1
@cam two watcha 1.4
WATCHA: What does she charge, d'you reckon? For talking?
@face plumm watcha
[ "I can hear you. So can she."
  @face watcha me
  WATCHA: No offence meant, I'm sure.
  ~ He goes and washes up his spoon. It takes him the rest of the fifty minutes.
  @regard lily 1 two
  @regard nessa 1 two
[ Look at Plumm until he does something
  @wait 1.8
  PLUMM: Put a sock in it, Len.
  WATCHA: What? You were laughing.
  PLUMM: I know I was.
  ~ He goes red from the collar up. He gets his coat, and goes and hangs it over the back of Lily's chair, and doesn't know what to do after that.
  @regard plumm 2 two
[ Let it go. She may not have heard
  ~ The pencil stops. It's a good while before it goes on again. She'd heard.
  @regard lily -1 two
]
@snd step
@cast dray 3.6 1.8 idle
@go dray 1.4 .5 3
@cam wide dray 1.6
DRAY: Lily, my love! It's never your birthday.
@face lily floor
NESSA: Miss Vance is giving a statement, Sergeant.
DRAY: Is she? What about?
@wait 1
@face dray lily
DRAY: Oh, dear. Now, was this a gentleman who paid, or a gentleman who didn't? I only ask because one of them's a theft.
@wait 1.4
@cam close lily 1.4
@face lily dray
LILY: He paid. He put it on the washstand, after. He counted it.
LILY: Write that down as well.
@cam close nessa 1.2
NESSA: I have.
@cam two nessa 1.4
@face nessa dray
NESSA: She's described him. Tall. Fifty, or a bit past. A good camel coat, a collar like a board. He says good evening.
@wait 1.2
@cam close dray 1.4
~ It's very quick. If you'd been looking at your boots you'd have missed it. Colm Dray stops smiling, and thinks of something, and begins again.
DRAY: Well, now. That could be half the hill.
DRAY: You pop it in the tray, Webs. I'll see to it myself.
@face dray lily
DRAY: And you get some sleep, sweetheart. You'll feel different about it in the morning. They mostly do.
@go dray 3.9 2 3
@cam two lily 1.4
@off dray
NESSA: Sign each one. At the foot. Not because they'd... Just sign each one.
@pose lily writeon
@wait 1.4
~ She's got beautiful handwriting. She does the V as if it were going over a shop.
[ "What's the number?"
  @face nessa me
  NESSA: Hundred and nineteen.
  ~ She looks at you a moment longer than the question needs. Then she writes it on a corner of the blotter, tears it off, and gives it to Lily. Lily gives it to you.
  LILY: I'd only lose it.
  @find l-number
  @note number
[ "You did that well, Constable."
  NESSA: I did it properly. It oughtn't to feel like a favour.
  @find l-number
  @regard nessa 1 three
]
@cam close lily 1.6
@pose lily idle
LILY: Is that it? Do I just go home?
NESSA: I'll walk up with you. I'm off at three.
LILY: In that coat? With me? What'll people say?
@wait .8
NESSA: I expect they'll say I've arrested you.
@wait .6
~ And Lily laughs. It's short, and it surprises her, and she puts her hand over it. You'll be asked about that laugh.
@regard nessa 1 four
@black on
`);

crScene('list-3', { heavy: 1, title: 'Not received', place: 'cr-watch-house', back: 'cr-watch', hour: 16, who: ['dray', 'nessa'], ask: 'nessa', finds: ['l-gap'], skip: 'There was no statement, the sergeant said. But the numbers in the tray went from 118 to 120, and in the receipt book there was a stub.', done: (sk) => { if (sk) crFind('l-stub'); } }, `
@cast dray .2 .6 notes
@cast nessa 2.0 .9 idle
@cast lily -1.0 1.3 idle
@me
@cam wide dray 2
~ A week later. Lily's put on her good hat. She steamed it over the kettle this morning, for confidence.
LILY: I came about my statement.
DRAY: What statement's that, my love?
@wait 1.4
@cam close lily 1.4
LILY: The one I made. On Tuesday. In that chair.
@cam two dray 1.4
~ He gets the tray down for her. He goes through it, with a clean thumb, all the way to the bottom. He's really very patient.
DRAY: I've a goose. I've a noise. I've the same goose. No. I'd remember.
@face lily nessa
@cam close nessa 1.4
NESSA: I put it there.
DRAY: I'm sure you meant to, Webs. She's been doing nights, haven't you? It's a strain, on some people.
@cam two lily 1.4
@face lily dray
DRAY: Tell you what. Make another. We'll start from the beginning. Only it'll look a bit funny, won't it, if it isn't word for word?
@wait 1.8
~ You watch her do the sum.
LILY: What time is it?
DRAY: Gone four.
LILY: I've a gentleman at five.
@go lily -3.8 1.9 3
@wait 1.6
@off lily
@cam two nessa 1.4
@face nessa me
~ Somebody shouts from the back that the candles are lit. The sergeant's forty-eight today.
DRAY: That's me! You'll have a bit of cake, Webs? No? Watching your figure.
@go dray 3.9 1.6 3
@wait 1.4
@off dray
NESSA: I numbered them.
NESSA: I'm going in there, and I'm going to sing. All three verses. I've a carrying voice. I'll stop when he stops.
@go nessa 3.9 1.6 2.4
@wait 1.6
@off nessa
@search list-tray
?f:list-tray=caught
  @snd thud
  @cast dray 3.7 1.6 chaireat
  @go dray 1.8 .8 2
  @cam two dray 1.2
  DRAY: Cake?
  @wait 1.2
  ~ He's holding out a plate to you. He looks at the tray, and he looks at you, and he straightens the edge of the pile with one finger, the way you'd put a child's hair right.
  DRAY: It's a sad thing, a girl like that. They get to forty, and nobody believes the time of day off them. You wouldn't want to have been the one who encouraged her.
  @regard dray -2 cake
?else
  @cast nessa 3.6 1.5 idle
  @go nessa 1.8 .7 2
  @cam two nessa 1.4
  ?c:l-stub
    NESSA: He'll have forgotten there's a stub. He's never given anybody a receipt.
    NESSA: Nadia Thorne'll know what it's worth. On the lane. She did two years of law.
  ?else
    NESSA: There's a gap. Isn't there? I can't be the one who's seen it. Not yet. There ought to be a receipt, by rights. Ask Nadia Thorne.
  ?end
  @regard nessa 1 stub
?end
~ Outside it's a bright cold day. Down the street there's a good hat, going very fast, with nobody walking on the outside.
@black on
`);

crScene('list-4', { heavy: 1, title: 'The thicker book', place: 'cr-red-house', back: 'cr-cafe', hour: 15, who: ['magda', 'nadia'], ask: 'pearl', finds: ['l-book'], skip: 'The women keep a list of the ones who frighten them. The same man was in it, two autumns ago. It was Nadia Thorne who had written him down.' }, `
@cast magda .9 -1.1 sit
@cast nadia 2.0 -1.0 sit
@cast rufus -.9 1.3 lean
@me
@cam wide magda 2
~ Pearl lends them the cafe in the afternoons. There's a book on the table. It used to be a wedding album.
MAGDA: The front's just bores. Weepers, haggling, one who brings his own sandwiches. You don't want the front.
MAGDA: It's the back. We don't put names, because they don't give them. We put what we'd know again.
?!c:l-gap
  MAGDA: They've lost her statement. I'd like to say I was astonished. I've had to buy a thicker book.
?else
  MAGDA: A hundred and eighteen, and then a hundred and twenty. Well. He can count, then. I'd wondered.
?end
@cam close magda 1.4
MAGDA: I wrote down what Lily said. She stood just there. She did it like a shopping list. Have a look if anybody else has been buying.
@compare list-slips
@cam two magda 1.4
MAGDA: That's two years ago. Nobody signed it.
@wait 1.8
@cam close nadia 1.8
~ Nadia Thorne's reading a book about drains. She hasn't turned the page since you came in.
NADIA: It's inadmissible, by the way. An unsigned slip in a wedding album. He'd have it out in a minute.
RUFUS: Nadia.
NADIA: I'm telling you what it's worth.
@wait 1.4
[ "Who'd have to sign it, for it to count?"
  NADIA: Whoever wrote it. She'd have to stand up in a room, and give her name, and what she does. And then nobody would ever let her be a lawyer.
  @wait 1.2
  NADIA: Hypothetically.
  @regard nadia 2 book
[ Close the book. Ask her about the drains
  @wait 1
  NADIA: The landlord's liable if it backs up. Section thirty. Hardly anyone uses it.
  @wait 1.2
  NADIA: Thank you. For the drains.
  @regard nadia 3 book
[ "It was you."
  @wait 1.6
  NADIA: You might have let me walk to it.
  @regard nadia -1 book
]
@cam close nadia 1.4
NADIA: It was my first week. I pressed too hard. It went through to the next page, and I thought, that's evidence, that is. I actually thought that.
?c:l-stub
  ~ You put the stub down in front of her. She picks it up by the edges. All at once she's somebody else, somebody rather frightening.
  NADIA: Where did you get this? No. Don't tell me. Section four. "The absence of the record shall not be held against the person to whom the receipt was given."
  NADIA: They took the pages, and left the proof there'd been pages. Oh, you stupid, stupid man.
  @regard nadia 2 stub
?end
@cam wide magda 1.4
MAGDA: We still don't know who he is.
RUFUS: Camel coat, collar, good evening, counts the stairs. I'd know the back of him. He goes up the hill afterwards. They all go up the hill.
MAGDA: Tamsin's got the fund committee in on Thursday. That's the hill, that is. All in one room, with a biscuit.
[ "I'll go and look at them."
  MAGDA: Look. That's all. You're not to be clever.
[ "Does Lily know we're doing this?"
  @wait 1
  RUFUS: That's a good question.
  MAGDA: It is. I'll ask her. If she says stop, we stop. It's her door.
  @regard lily 2 ask
  @regard magda 1 ask
]
`);

crScene('list-5', { heavy: 1, title: 'Good evening', place: 'cr-clinic', back: 'cr-clinic', hour: 17, who: ['tamsin', 'merridew'], ask: 'tamsin', finds: ['l-name'], skip: 'A man from the hospital fund came to the clinic. He wore a camel coat. He said good evening, and he counted the beds out loud. His name\'s Aldous Merridew.', done: (sk) => { if (sk && crGet('f.aldous') == null) _crPut('f.aldous', 'unwarned'); } }, `
@cast tamsin -1.0 -.7 idle
?!f:stane=out
  @cast stane 1.5 -.4 idle
?else
  @cast landlady 1.5 -.4 idle
?end
@cast counsel 2.4 .4 lean
@me
@cam wide tamsin 2
~ The clinic, at five. There's a plate of biscuits. Tamsin Osier has ironed something.
TAMSIN: And that's the cabinet. It ought to have a lock.
?!f:stane=out
  STANE: How very frank you are, dear.
?else
  LANDLADY: They've a lock at the library. It's for the pencils.
?end
@snd step
~ Somebody else is coming up the outside steps. He isn't in a hurry. He's got a light, pleasant voice, and he's talking to himself.
@cam far tamsin 1.4
MERRIDEW: Nine. Ten. Eleven.
@cast merridew -3.7 1.9 idle
@go merridew -1.6 .8 3
@cam two merridew 2
@wait 1.8
MERRIDEW: Good evening. Good evening! Isn't it? What a splendid smell of soap.
@wait 1.6
~ It's a very good coat. It's the colour of a camel. His collar stands up by itself.
~ You'd thought there'd be something to see. You go on looking for it. There's a kind face, and a school tie, and a crumb.
TAMSIN: Mr Merridew's the fund.
MERRIDEW: Oh, no, no. I only ask people. It's a knack. Now, how many beds is it? One, two...
@face merridew me
@cam close merridew 1.6
MERRIDEW: And you're a friend of the clinic? How good of you. One should come down more. One doesn't, and then one's ashamed.
[ "Good evening, Mr Merridew."
  ~ He's pleased. He shakes your hand. It's warm, and dry, and the grip's just right. You've got to stand there and let it be.
  @find l-name
  @flag aldous unwarned
  @wait 1
  ~ You've got a name, and he hasn't got yours.
[ "You count stairs."
  @wait 1.4
  MERRIDEW: Do I? I suppose I do. It's from the nursery. One wants to be sure of the last one.
  ~ And then he looks at you properly.
  MERRIDEW: Have we met? On some stairs?
  @find l-name
  @flag aldous warned
[ "Eleven, on Lantern Street. She said no."
  @cam wide merridew 1.2
  @snd glass
  ~ It goes very quiet. Tamsin's put down the plate.
  @wait 1.6
  MERRIDEW: I'm so sorry. I don't think I... Is this person quite well?
  ?!f:stane=out
    @face stane merridew
    ~ You see Petra Stane look at him, and then look at her gloves. She's known for years. It's not news to her. It's only awkward.
    @regard stane -1 name
  ?else
    ~ You see the committee look at one another, and then into their cups. It isn't news to them. It's only awkward.
  ?end
  @find l-name
  @flag aldous warned
]
@cam two merridew 1.4
@face merridew tamsin
MERRIDEW: Eleven thousand, last year. People are so generous. We'll have a lock on that cabinet by Christmas, Nurse. I give you my word.
@go merridew -3.8 2 3
@wait 1.6
@off merridew
@cam close tamsin 1.6
@face tamsin me
?f:aldous=warned
  TAMSIN: What have you done?
  TAMSIN: He'll go straight to the Watch. He won't run there. He'll take a cab.
?else
  TAMSIN: You went white. I've got a chart for that colour.
  @wait 1
  TAMSIN: It's him, isn't it? I've had two in here who wouldn't say who. They both said he'd lovely manners.
?end
TAMSIN: That's the lock, that is. That's the beds. If he goes, the fund goes. I'm only saying it because nobody else in the room was going to.
[ "Would you give it back?"
  @wait 1.6
  TAMSIN: Ask me again when I've slept. No. Don't. Yes.
  @regard tamsin 2 fund
[ "Nobody's asking you to choose."
  TAMSIN: They are, though. They always are. They just send the bill to somebody else.
  @regard tamsin 1 fund
]
?f:aldous=warned
  ~ From the window you can see the camel coat going down towards the lamps. He's stopped at the Watch house. He's wiping his feet.
?else
  ~ From the window you can see the camel coat, going down towards the lamps. He looks at his watch. He's got an appointment.
?end
`);

crScene('list-6', { heavy: 1, title: 'One, two and four', place: 'cr-watch-house', back: 'cr-passage', hour: 22, who: ['dray'], ask: 'nessa', skip: 'In a passage by the Watch house the sergeant sold Aldous Merridew her statement. He sold him three pages of the four.', done: (sk) => { if (sk) { crFind('l-three'); if (crGet('f.lilythree') == null) _crPut('f.lilythree', 'there'); } } }, `
@cast dray .9 -.9 lean
@alone
@cam far dray 2
~ The passage beside the Watch house, at ten. You're on the other side of a fence, among some bins. One of them's ticking.
@cast merridew -4.2 1.6 idle
@go merridew .1 -.5 4
@wait 3
@cam over merridew 2
@hear list-wall
@cam wide dray 1.8
~ There's a match. You can see both their faces for a second. Three pieces of paper take about as long to burn as a cigar takes to light. He uses them to light a cigar.
@snd whistle
@go merridew 4.8 1.5 4
MERRIDEW: Good evening, Sergeant.
@wait 1.4
@off merridew
@cam close dray 1.8
@pose dray sing
~ The sergeant stands there. He pats his top pocket. Then he goes in, trying out a bit of something for tenors.
@go dray -4.8 1.5 3
@wait 2.4
@off dray
@cast nessa 3.9 1.6 idle
@go nessa 1.0 .4 3
@alone off
@cam two nessa 1.6
NESSA: You smell of bins.
?c:l-three
  ~ You tell her. One, two and four.
  @wait 1.2
  NESSA: Three's where she says no.
  @wait 1.4
  NESSA: He'll keep that by him. It's worth a piano. It'll be in his desk, the left side, in the hymn book. I count what goes in there. I've never told anybody that I count.
  ?r:nessa>=3
    [ "Can you get it?"
      @wait 1.8
      NESSA: If I take it, it's theft, and I'm the siltie who thieves. If I leave it, I'm the constable who knew.
      NESSA: I'll be ten minutes. If I'm eleven, go and find Captain Thacke, and be loud.
      @go nessa -4.6 1.5 3
      @wait 2
      @black on
      @wait 1.6
      @black off
      @cast nessa -2.4 .9 hold
      @cam close nessa 1.6
      ~ She's nine minutes. It's been folded very small. There's a verse of the Magnificat on the back, in pencil, with the breaths marked.
      @flag lilythree got
      @regard nessa 2 three
    [ "Leave it where it is. If it's found there, it's his."
      @wait 1.4
      NESSA: That's... yes. That's what I'd say, if I were a captain.
      NESSA: You'd have to get a captain to open it.
      @flag lilythree there
      @regard nessa 3 three
    ]
  ?else
    NESSA: I can't, though. I'm sorry. I don't know you well enough to lose my job with you.
    ~ It isn't unkind. It's just the truth, and she's had a long day.
    @flag lilythree there
  ?end
?else
  ~ You only got pieces of it. Pages, and a piano. She shuts her eyes.
  NESSA: He's sold it, then.
  NESSA: I've still got what I remember. They'll say I'm remembering it for her.
?end
?f:aldous=warned
  NESSA: And somebody told Merridew. Dray was at Lily's door by eight. He only stood there. He said what a nice window.
  @regard lily -1 warned
?end
`);

crScene('list-7', { heavy: 1, title: 'Hers', place: 'cr-red-house-1', back: 'cr-landing-seven', hour: 11, who: ['lily', 'rufus'], ask: 'pearl', skip: 'You gave Lily everything you had. It was hers. She thought about it, and she decided.', done: (sk) => { if (crGet('f.lily') == null) _crListHers(); } }, `
@cast rufus 1.9 -1.2 lean
@cast lily .7 -1.1 idle
@me
@cam wide lily 2
~ The landing at number seven, at eleven in the morning. Somebody's polished the number.
LILY: Eleven. I've had them counted.
@face rufus lily
RUFUS: I said I'd take one out. Then he'd get it wrong.
@cam two lily 1.4
~ You've brought it all in a flour bag. You give it to her. You don't put it on the table, or read it to her. You just give it to her, and she sits down on Rufus's chair with it in her lap.
@pose lily sit
?c:l-stub
  LILY: "Four pages." Look at that. I'm a stub.
?end
?c:l-book
  LILY: Who's this? Who else?
  ?t:nadia=cold
    ~ You say that it's for them to tell her.
  ?else
    RUFUS: She's downstairs. She's been sitting on the bottom step for an hour with a book about drains.
    @flag nadia told
  ?end
  @wait 1.2
  LILY: Two years.
  LILY: So if she'd. No. No, I'm not having that. It's not hers either.
?end
?c:l-name
  @cam close lily 1.6
  LILY: Aldous.
  @wait 1.4
  LILY: He never said. I'd got him down in my head as something short.
?end
?f:lilythree=got
  ~ She reads the third page. It takes her a long time, for one page. She folds it along the sergeant's folds.
  LILY: I said it well, didn't I?
?end
@cam two lily 1.4
LILY: And you've got an opinion. Go on. I can see it sticking out.
[ "I think you could beat him."
  LILY: You think I could stand up. That's not the same as beat.
  @note court
[ "I think the Echo would print it tomorrow."
  LILY: With me in it? "A woman of the lamps"? I know what the drawing would look like. I know what they'd do to the hat.
  @note paper
[ "I think you could buy the lease, and never say his name again."
  LILY: I've thought of that. I've got the wallpaper picked.
  @note quiet
[ "I haven't. It's yours."
  @wait 1.6
  LILY: You're the only one who's said that. Even the priest had a leaning.
  @regard lily 3 hers
]
@wait .8
LILY: Give me a minute.
@cam far lily 3
@wait 2.4
~ It's quite a long minute. Down in the lane somebody's washing a step. Rufus moves a pawn, on a board nobody's playing at, and moves it back.
@cam close lily 2
?r:lily>=3 !f:lilybel=no n:l->=4
  LILY: I'm going to say it again. In a room. All of it, in order, with him sat there.
  @wait 1
  LILY: Not because of you lot. Because I was good at it. I said it properly, the first time, and somebody set light to it.
  @cam two lily 1.4
  RUFUS: What'll you wear?
  LILY: Oh, I've known that since Tuesday.
  @flag lily court
?else
  ?c:l-name r:lily>=1 !f:lilybel=no
    LILY: I'm not going in a court. I've seen that man Fairlie on the lane, and it wasn't to look at the lamps.
    LILY: But I want it said. Give it to your friend at the paper. His name. Not mine. If I see mine, I'll make her a hat she'll never get off.
    @flag lily paper
  ?else
    LILY: No.
    @wait 1.4
    LILY: I'm tired. I've told it to Pearl, and to the constable, and to a priest, and I've told it to you, and every time there's a bit where they look at me.
    ?f:lilybel=no
      LILY: You asked was I sure. That first night. I don't hold it against you. Only I thought, that's a friend. So what'll the others be like?
    ?end
    LILY: I've three hundred, with what Magda's lent me. There's a town down the coast with no hat shop in it. I looked it up.
    @flag lily quiet
  ?end
?end
@wait 1
~ She puts it all back in the bag, and ties the top. She keeps it. It's hers.
?my:court f:lily=court
  LILY: And don't look pleased. It's not because you said.
?end
?my:paper f:lily=paper
  LILY: And don't look pleased. It's not because you said.
?end
?my:quiet f:lily=quiet
  LILY: And don't look like that. It's not because you said.
?end
`);
/** What she decides, from how it has gone: the same reckoning as on the landing, for whoever skipped it. */
function _crListHers() { const w = crNeed('r:lily>=3 !f:lilybel=no n:l->=4') ? 'court' : crNeed('c:l-name r:lily>=1 !f:lilybel=no') ? 'paper' : 'quiet'; crFlag('lily', w); return w; }
/** The court's reckoning: the paper trail, the page, somebody else who says it too, a constable, and whether you kept your head. */
function _crListWeigh() { return (crHas('l-stub') ? 1 : 0) + (crHas('l-gap') || crHas('l-number') ? 1 : 0) + (crNeed('f:lilythree=got') ? 2 : crNeed('f:lilythree=there') ? 1 : 0) + (crNeed('r:nadia>=2 c:l-book') ? 2 : 0) + (crNeed('f:list-oath=good') ? 1 : 0); }
CR_WEIGH.list = () => _crListWeigh() >= 4;
function _crListEnd() { const w = crGet('f.lily') || _crListHers(); if (w === 'quiet') return 'quiet'; if (w === 'paper') { crFlag('paper', 'printed'); return 'named'; } if (_crListWeigh() >= 4) { crFlag('lilyshop', 'open'); return 'convicted'; } return 'named'; }

crScene('list-8', { heavy: 1, title: 'In order', place: 'cr-court', back: 'cr-court', hour: 10, who: ['lily', 'nadia', 'merridew'], ask: 'nessa', ends: ['list', () => _crListEnd()], skip: 'It ended the way she had chosen. It took longer than anybody had said.' }, `
@black on
?f:lily=court
  @cast magistrate 0 -2.9 sit
  @cast counsel 1.3 1.0 notes
  @cast merridew 2.9 -.9 sit
  @cast lilyc -3.0 -.9 idle
  @cast nadiac -1.3 1.1 notes
  @cast rufus -3.6 2.0 benched
  @cast pearl -2.8 2.0 benched
  @cast nessa 3.4 2.0 idle
  @me
  @black off
  @cam wide magistrate 3
  ~ The court's upstairs at the Guildhall. There's a smell of polish and wet umbrellas. It's the third day. The first two were about whether there ought to be a third.
  ~ Pearl's shut the cafe. In thirty-one years she's done that for one funeral, and a flood.
  @cam close lilyc 2
  ~ Lily's in grey, with a plain hat. She made it for this. It says nothing whatever, and it says it beautifully.
  @cam close counsel 1.4
  @face counsel lilyc
  COUNSEL: You say that you were frightened, Miss Vance. And you went first to a cafe. For how long?
  LILYC: Forty minutes.
  COUNSEL: You had tea.
  LILYC: I held it.
  COUNSEL: Forty minutes. And at the Watch house, in the course of this dreadful account, I believe that you laughed?
  @wait 1.4
  @cam close lilyc 1.6
  LILYC: The constable was kind. It took me by surprise.
  COUNSEL: You are, if I may put it so, in the business of being agreeable to gentlemen. How was my client to know that on this occasion you weren't?
  @wait 1.8
  ~ There isn't a sound. Then there's one. It's Nadia Thorne, turning over a page.
  LILYC: I sell hats to people, sir. In my head. If a man walks out of a shop with one he hasn't been given, nobody asks how he was to know.
  LILYC: He knew. He put his hand over my mouth. You don't do that to a yes.
  @wait 2
  @cam wide magistrate 1.6
  MAGISTRATE: Mr Fairlie, have you anything that isn't a cup of tea?
  @face counsel me
  COUNSEL: I've this person, who seems to have been everywhere. You saw her that night. You'll tell us she was laughing.
  @steady list-oath
  ?f:list-oath=good
    @cam close counsel 1.2
    ~ He looks at you as you'd look at a stair that ought to have been there. He sits down sooner than he'd meant to.
    @regard lily 2 oath
  ?else
    @cam two counsel 1.2
    COUNSEL: Thank you. "I think." Most helpful.
    ~ You said it all, and you meant it all, and somehow he's got hold of it by the wrong end. Lily doesn't look round. She lifts one hand from the rail, about an inch. It means, never mind.
  ?end
  @cam two nadiac 1.4
  @go nadiac -.8 .9 1
  NADIAC: May it please the court. I'm not a lawyer.
  MAGISTRATE: What are you wearing, Miss Thorne?
  NADIAC: A curtain, sir.
  @wait .8
  MAGISTRATE: Go on.
  ?c:l-stub
    NADIAC: Section four. A statement gives rise to a receipt. This is the stub. A hundred and nineteen, four pages, twenty to three in the morning. The Watch says there was no statement. I'd like to ask what they gave her a receipt for.
  ?else
    NADIAC: The Watch's own numbers go from a hundred and eighteen to a hundred and twenty. I'd like to ask what happened to the one in the middle.
  ?end
  @cam close merridew 1.4
  ~ Aldous Merridew's sitting with his hands folded. He's got a patient, interested look. He used to wear it at prizegivings.
  ?f:lilythree=got
    @go nessa 1.6 1.4 2
    @cam two nessa 1.4
    NESSA: And this is page three, sir. It was in a hymn book. It isn't my hymn book.
    MAGISTRATE: Whose is it, Constable?
    @wait 1.6
    NESSA: Sergeant Dray's. I took it. I'll give my name for that as well.
    @flag nessa stood
  ?else
    ?f:lilythree=there
      @go nessa 1.6 1.4 2
      @cam two nessa 1.4
      NESSA: There's a page three, sir. I believe that it's in the sergeant's desk. I asked for the desk to be opened. It was opened on Monday. It'd been dusted.
    ?end
  ?end
  ?r:nadia>=2 c:l-book
    @cam close nadiac 1.8
    NADIAC: There's a second matter. There's another woman. He'd been up her stairs, two years before.
    COUNSEL: An unsigned slip! In an album!
    NADIAC: Yes. I'd like to sign it.
    @wait 2
    ~ She's got a pen. She'd brought it for this. She writes her name in the middle of the Guildhall, in a curtain, quite slowly, and she blots it.
    @regard nadia 2 signed
    @cam two lilyc 1.6
    @face lilyc nadiac
    @wait 1.2
  ?end
  @cam wide magistrate 2
  @snd gavel
  ?w:list
    ~ They're out for three hours. Pearl's brought eggs.
    MAGISTRATE: Aldous Merridew. You've been believed all your life. It's a remarkable thing to have had, and you spent it on this.
    MAGISTRATE: Nine years.
    @wait 1.6
    @cam close merridew 1.6
    MERRIDEW: But I've a governors' meeting on the fourth.
    @wait 1.4
    @cam two lilyc 2
    ~ Lily doesn't cheer. Nobody does. She looks at the rail in front of her. She takes her hand off it, and looks at her hand.
    LILYC: Is that it? Do I just go home?
    @flag lilyshop open
    @note won
  ?else
    ~ They're out for twenty minutes.
    MAGISTRATE: I don't say that I disbelieve Miss Vance. I say that there's one voice here, and another voice, and a good deal of missing paper. The law doesn't let me weigh what's missing.
    MAGISTRATE: Mr Merridew's free to go.
    @wait 1.8
    @cam two merridew 1.6
    @go merridew .2 1.9 4
    MERRIDEW: Good morning. Good morning.
    ~ He does it all the way to the door. But it's a full gallery. This time, nobody says it back.
    @cam close lilyc 2
    LILYC: Well, he had to sit there. Three days. He had to sit there, and hear me say it in order.
  ?end
?else
  ?f:lily=paper
    @back cr-cafe
    @cast juno .3 -.9 sit
    @cast pearl -2.0 -2.7 cook
    @cast rufus 2.2 .9 read
    @cast lily 1.2 .95 sit
    @me
    @black off
    @cam wide juno 2
    ~ Pearl's, at six in the morning. The Echo's still damp.
    RUFUS: "Mr Aldous Merridew, of the Hospital Fund, has been named by two women of the lower town."
    LILY: "Women". Not "of the lamps". That's something.
    JUNO: I had "women" put back four times. My editor kept changing it in the night, like a mouse.
    @cam two lily 1.4
    LILY: It doesn't say it as well as I did.
    JUNO: No.
    @wait 1
    RUFUS: It says here he's had seventeen letters of support.
    PEARL: Seventeen? Off the whole hill?
    @wait .8
    ~ They work it out on the back of the paper. There are two hundred and six houses on the hill. Pearl does the subtraction. Then she does it again, out loud, for the pleasure of it.
    @flag paper printed
  ?else
    @back cr-lane
    @light 5.6
    @cast rufus -.6 -.3 lean
    @cast lily .8 .4 hold
    @cast bruno 2.2 -.4 idle
    @me
    @black off
    @cam wide lily 2
    ~ Lantern Street, just before six. There's a cart. There's one trunk on it, and nine hatboxes.
    RUFUS: You'll write.
    LILY: I'll send you a trilby. You can take it from there.
    @cam two lily 1.4
    @face lily me
    LILY: You did try. I'd like you to know I noticed. It isn't that nobody helped.
    LILY: It's only that I'd have had to be so good at it. Every day. For a year. And I want to be good at hats.
    @wait 1.2
    @face bruno lily
    ~ Bruno gives her a book. It's about a ship. She says she'll read it. He says there's no need to agree with it.
    @go lily 5 1.4 5
    @wait 2.6
    ~ The bell under her sill's still there. Somebody ought to take it down. Nobody does.
  ?end
?end
@black on
@clear
@wait 1.2
?my:won
  = Two years after
  @place cr-pawn
  @back cr-hats
  @light 10
  @cast lily -.6 -1.6 writeon
  @cast hedda 1.2 .1 look
  @cast nadia 2.2 .6 lean
  @me
  @black off
  @cam wide lily 3
  ~ Mercer's Row. North light, and no damp. It says VANCE over the door, and it doesn't say hats. You could see that they were hats.
  HEDDA: It's crooked.
  LILY: It's meant to be crooked. It's an opinion.
  @cam two nadia 1.4
  NADIA: I've a hearing at two. A landlord. Have you got something that says I'm not frightened of him?
  LILY: What are you, then?
  NADIA: Furious.
  LILY: Third shelf.
  @wait .8
  @snd latch
  @cam close lily 2
  ~ There's a man's step outside. It goes past. She's put down the pin before she knows she's done it. She counts, not out loud. Then she picks it up again.
  @wait 1.6
  LILY: It's got quite long, now. The time between.
  @wait 1
  LILY: What? Don't look at me like that. You look like a head with no hat on it.
  @black on
?end
?f:lily=court
  ?my:won
    @end list convicted
  ?else
    @end list named
  ?end
?else
  ?f:lily=paper
    @end list named
  ?else
    @end list quiet
  ?end
?end
`);

CR_STEPS.push(
  ['list-1', { need: '!f:dray=out !o:quay !o:hush !o:sergeant !o:first', at: ['night-cafe', 0, .2, 1], who: 'pearl', label: 'Go in to Pearl\u2019s. Somebody\u2019s just come round the corner very fast', h: [21, 5], r: 5 }],
  ['list-2', { need: 's:list-1', at: ['watch-house', 0, .2, 1], label: 'Walk Lily to the Watch house, on the outside' }],
  ['list-3', { need: 's:list-2', at: ['watch-house', 0, .2, 1], label: 'Go with Lily and ask about her statement' }],
  ['list-4', { need: 's:list-3', at: ['red-house', 0, .2, 1], label: 'Magda has a book she wants to show you' }],
  ['list-5', { need: 's:list-4', at: ['clinic', 0, .2, 1], label: 'The fund committee\u2019s at the clinic. Go and look at them' }],
  ['list-6', { need: 's:list-5', at: ['watch-house', 0, 1, 1.2], label: 'He\u2019s got an appointment with the sergeant. Get behind the fence', h: [19, 5] }],
  ['list-7', { need: 's:list-6', at: ['red-house', 1, .2, 1], label: 'Take it all up to Lily. It\u2019s hers' }],
  ['list-8', { need: 's:list-7', at: ['court', 0, .2, 1], label: 'Be there for how it ends' }]);
CR_HINTS.list = [['!s:list-2', 'Lily wants somebody to walk on the outside, as far as the Watch house.'], ['!s:list-3', 'Lily\u2019s going back to ask about her statement. She\u2019s wearing the good hat.'], ['!s:list-4', 'The women keep a book of the ones who frighten them. Magda has it, on the lane.'], ['!s:list-5', 'The hospital fund\u2019s at the clinic. The whole hill in one room, with a biscuit.'], ['!s:list-6', 'Aldous Merridew has an appointment with Sergeant Dray, after dark, beside the Watch house.'], ['!s:list-7', 'Everything you\u2019ve found is Lily\u2019s. Take it up to number seven.'], ['!s:list-8', 'She\u2019s decided. Be there. That\u2019s all that\u2019s left to do.']];
CR_FINDS.push(
  ['l-number', 'list', 'page', 'lily', 'A corner of blotter with a number on it. 119. She said she would only lose it.'], ['l-gap', 'list', 'page', 'nessa', 'Statements received: 117, 118, 120, 121. The goose has been found.', [['nadia', 'told about the gap in the numbers']]], ['l-blot', 'list', 'page', 'nessa', 'A blotter, backwards. "Statement of Lillian Vance, who says". There it stops.'], ['l-stub', 'list', 'page', 'nadia', 'A stub from a receipt book. 119, four pages, twenty to three in the morning.', [['nessa', 'shown the stub']]],
  ['l-book', 'list', 'book', 'magda', 'The back of the thicker book. A fair coat, a gentleman. "Held the door shut."'], ['l-name', 'list', 'coat', 'tamsin', 'Aldous Merridew. School governor, hospital fund. He counts the stairs.', [['pearl', 'told who he is']]], ['l-three', 'list', 'page', 'nessa', 'One, two and four. The third page is where she says no.']);
Object.assign(CR_AFTER, {
  'list.convicted': [{ kind: 'lamps', trust: 9, safety: 7, crime: -4, corr: -3, rep: 6, news: 'crlistconvicted' }, { kind: 'rich', trust: -2, rep: -2 }], 'list.named': [{ kind: 'lamps', trust: 4, safety: 3, crime: -1, rep: 2, news: 'crlistnamed' }], 'list.quiet': [{ kind: 'lamps', trust: -5, safety: -3, corr: 2 }],
});
Object.assign(CR_NEWS, { crlistconvicted: ['Hospital governor given nine years', 'Statement 119: "They forgot the stub"'], crlistnamed: ['Aldous Merridew named by two women of the lower town', 'Seventeen letters of support. The Echo has counted the houses'] });
CR_ENDS.list = {
  convicted: ['Aldous Merridew was given nine years. The hospital fund found that people were still generous, once they were asked by somebody else.', 'Lily Vance signed a lease on Mercer\'s Row. She did the V herself, on a ladder. It took her a morning.', 'The Watch now has a screen.'],
  named: ['He resigned from the school, the hospital and the library, to spend more time with his family. They had gone to her mother\'s.', 'Every door on the lane knows his coat. He has bought another. They know that one too.', 'Lily has three hundred and four. She still counts it in a hat.'],
  quiet: ['There is a hat shop, in a town down the coast. She sent Rufus a trilby. It fits.', 'Constable Quill can still say the four pages by heart. She does it sometimes, on the bridge, so that they are somewhere.', 'He still says good evening. You hear it, now, whenever anybody does.'],
};
