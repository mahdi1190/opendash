/* ============================================================
   THE CITY AFTER DARK, CASE A: THE QUAY STEPS. A clerk of the Land Company lies dead at the fish stairs. Within the hour the Watch has Dav Sedge.
   What happened: Edgar Pell weighed what the Company calls bone meal, and wrote it down. He took it to the Blue Heron to give to the paper.
   Nobody came. Abel Crimm, the Company's bailiff, walked him to the water to ask for the envelope. Sergeant Dray was told where to look, and whom for.
   The player never has to have it all: what they carry into the last room decides who walks out of it. The night itself is shown last, to whoever stayed.
   Finds q-*: print hand ticket blade report slip letter weights talk, and ringbook. Ends: crimm free held buried.
   ============================================================ */
crTable(CR_PHOTO, {
  'quay-roll': { title: 'Before they wash the steps', shots: 5, say: 'Move the frame. A click, or Space, takes it. The bucket is nearly full.', want: [['mprint', 'A boot, in tar. Nine nails in a ring at the ball of the foot, three at the heel. It points down, to the water, and there is no print coming back.', 'q-print'], ['mhand', 'His right hand. Ink on the cuff, and in the ink a ring where a watch strap was. Nobody robs a clerk of a strap.', 'q-hand'], ['mwater', 'The harbour. You will be glad of it later: the tide is on the third step, and it has already been higher.', '']] },
});
crTable(CR_SEARCH, {
  'quay-look': { title: 'The fish stairs', secs: 85, timer: 'The sergeant is coming along the quay', leave: 'Stand back from it', idle: 'Constable Quill has turned her back. She is looking at the sea, and counting out loud.', spots: [
    ['mticket', 'A bit of card', 'A tram ticket. Punched at twenty to nine last night. One way.', 'q-ticket'],
    ['mblade', 'Something under the water', 'A short knife, two steps down. New. The handle has a number burnt into it, as a shop does with tools it lends out: 7.', 'q-blade'],
    ['mhand', 'His hand', 'It is as cold as the stone. You put your own in your pocket afterwards, and it takes a long time to get warm.', ''],
    ['mcuff', 'His coat', 'A good coat, brushed. The left pocket is inside out. Whoever it was wanted paper: there are eleven coins still in the right.', '']] },
  'quay-desk': { title: 'The sergeant\'s desk', secs: 80, timer: 'He is at choir practice. It is a short piece', cost: 5, leave: 'Shut it all, and go', idle: 'Plumm is at the front door, whistling. He has told you what it means if he stops.', spots: [
    ['mdrawer', 'The bottom drawer', 'A boxing hall\'s day book, with a strap round it. The writing leans the wrong way. Tuesday: SEDGE, D. In at seven. Out at ten to twelve.', 'ringbook'],
    ['mledger', 'A report, under the blotter', 'Quill\'s. "Body cold, limbs stiff, clothing dry above the knee." Somebody has crossed out cold and written wet. They used a very nice pencil.', 'q-report'],
    ['mpencil', 'The pen tray', 'A pawn ticket, folded small. One pencil, silver. Three coins. The date is the morning after.', 'q-slip'],
    ['mcoats', 'His coat', 'A hymn sheet. A bag of pears. A child\'s drawing of a man with a very big hat, signed by a niece. You wish you had not looked.', '']] },
  'quay-office': { title: 'The Land Company, first floor', secs: 95, timer: 'Mr Crimm is on the stairs', cost: 4, leave: 'Sit down, and look like a customer', idle: 'Marta Vey has gone to fetch the coffee. She said how long it takes. She said it twice.', spots: [
    ['mletter', 'What she was typing', 'A letter, half done. "It is with regret that the Company has found certain sums missing from the petty cash, and that Mr Pell." It stops there. She has typed "Mr Pell" four times, and crossed it out three.', 'q-letter'],
    ['mopen', 'The near cabinet', 'Weights, in his small neat hand. A sack of bone meal should weigh forty pounds. He has weighed sixty of them. Every tenth sack is thirty-one, and light grey.', 'q-weights'],
    ['mdrawers', 'The far cabinet', 'Locked. It is a new lock, on an old drawer. There is a clean square on the carpet where his chair was.', ''],
    ['mmap', 'The map', 'The Orrin fields. Under the green somebody has drawn, a long time ago, in blue, all the places where the water was.', '']] },
});
crTable(CR_COMPARE, {
  'quay-boot': { title: 'Whose boot', ask: 'The print from the steps, and three soles.', one: ['print', 'The fish stairs, Wednesday morning'], of: [['soledav', 'Dav Sedge, taken at the cells', 'Patched with a bit of tyre. Not a nail in it. He could not leave that print if he tried.'], ['solewatch', 'Watch issue', 'Rows, like a ploughed field. Every constable in the city has these. Not this one, though.'], ['solecrimm', 'On the Company\'s own carpet', 'Nine in a ring, three at the heel. The third from the left is missing in both.', 1]] },
});
crTable(CR_HEAR, {
  'quay-wall': { title: 'Behind the boathouse', lines: [
    ['dray', 'You told me he fell. I put down a fall.'], ['crimm', 'He did fall. After.'], ['dray', 'There was a pencil, and a coat, and a knife with a number on it, Abel. You left me a shop window.'],
    ['crimm', 'I was told to get the envelope. I asked him nicely. He held on to it. You would not think it to look at him.', 'q-talk'], ['dray', 'And who told you?'], ['crimm', 'She said, deal with it. She was putting her gloves on.', 'q-talk'],
    ['dray', 'That is not an order. A good lawyer could make that a remark about the weather.'], ['crimm', 'I know it.'], ['dray', 'I gave them the boxer. It holds as long as nobody asks what time.']] },
});
crTable(CR_FOLLOW, { 'quay-tail': { who: 'crimm', name: 'Abel Crimm', from: ['landco', 0], to: ['landing', 0], stops: [.22, .47, .74], then: 'quay-6', words: 'He walks like a man with an appointment. Stay behind him. When he looks round, stand still.', seen: 'He has stopped, and lit a pipe, and is looking straight at you. He tips his cap. Come back to the Land Company\u2019s door when he has forgotten your coat.' } });

crScene('quay-1', { heavy: 1, title: 'The Quay Steps', place: 'cr-quay', back: 'cr-quay', hour: 5.9, who: ['nessa'], ask: 'nessa', opens: 'quay', flags: { dav: 'held' }, skip: 'A clerk called Edgar Pell was found dead at the fish stairs. By seven in the morning the Watch had arrested Dav Sedge for it. There was a print of a boot on the steps, and you have a picture of it.', finds: ['q-print'] }, `
@black on
@light 5.8
@cast edgar 1.0 -.75 dead
@cast fishwife 3.0 .9 cold
@cast nessa -.2 .3 look
@cast plumm -2.7 .5 idle
@snd foghorn
@me
@wait 1
= The Quay Steps
@black off
@cam wide edgar 4
~ Ten to six in the morning. The boats are in. Nobody's selling.
@cam two fishwife 1.6
FISHWIFE: I came down to wash the slab. I thought it was a coat.
FISHWIFE: I said good morning to it.
@cam two nessa 1.4
@pose nessa notes
NESSA: Constable Quill. You don't have to look. Most people think they do.
[ Look
  !NESSA: Edgar Pell. Thirty-nine. There's a card in his hat. One wound, under the ribs. Neat, if you like that word.
  ~ He's lying on his back with one arm up beside his face, like somebody who has asked for five more minutes.
[ Look at her instead
  NESSA: Good. Somebody should. His name's Edgar Pell, he was a clerk at the Land Company. That's what you need. The rest's mine.
]
NESSA: He's cold. I mean right through. That isn't an hour ago. That's most of a night.
@face plumm floor
@cam close plumm 1.4
PLUMM: Sergeant says I'm to swill the steps down.
@cam close nessa 1.4
NESSA: Before anybody's drawn them?
PLUMM: He says it looks bad. For the fish.
@cam two nessa 1.4
~ Plumm goes to find a bucket. He goes, you'd say, as slowly as anybody has ever gone to find a bucket.
@go plumm -4.4 1.9 4
NESSA: You've got a camera.
NESSA: I can't ask you. I'm telling you I've noticed it.
@photo quay-roll
@cam wide nessa 1.4
NESSA: Now I'm going to look at the sea for a minute and a half. I'd be obliged if nobody touched anything I'd have to write down.
@go nessa -2.2 .95 1.2
@wait 1
@face nessa -2.2
@pose nessa folded
@search quay-look
@cast dray -4.6 1.2 idle
@go dray -.9 .4 3
@go plumm -3.1 -.35 3
@face nessa dray
@cam wide dray 2
DRAY: Morning, all. What've we got?
NESSA: Edgar Pell, Sergeant. He's been dead since before midnight, I'd say. He's-
DRAY: You'd say. Are you a doctor, Webs?
@wait .7
NESSA: No, Sergeant.
@cam close dray 1.4
DRAY: Then he died this morning. I've a witness saw a big lad run off from here at five. Marrish. Boxer's shoulders.
@face fishwife dray
FISHWIFE: Who saw that? I was here at five.
DRAY: And weren't you upset, love. You'd hardly have noticed.
@snd ripple
@pose plumm carrysack
~ Plumm tips the bucket. The water goes down the steps very clean and comes off the bottom one brown, and then clean again. The print's gone. It takes about as long as saying so.
[ "What was he wearing? The one who ran."
  @face dray me
  DRAY: Clothes.
  ~ You see Nessa write that down.
  @regard nessa 1
  @regard dray -1
[ "What was the witness's name?"
  DRAY: Frightened. That's his name. Of people like you, going round asking for it.
  @regard nessa 1
  @regard dray -1
[ Say nothing
  ~ He looks you over, once, from the boots up. He has a kind of gift for it. You feel sorted.
]
@cam wide edgar 1.8
~ It's ten to six when she finds him. At five past, there are two men outside the boxing hall. By a quarter to seven Dav Sedge is in a cell, with his coat done up wrong.
~ An hour. Everybody says how quick it was.
@cam close edgar 3
@pose nessa hatoff
@wait 1.6
NESSA: There's a mark on his finger, look. From a pencil. He must have been at it for years.
NESSA: There's no pencil.
@regard nessa 1
@black on
`);

crScene('quay-2', { title: 'Meat in it', place: 'cr-soup-kitchen', back: 'cr-kitchen', hour: 19, who: ['amma', 'gannet'], skip: 'Dav was in the boxing hall until ten to twelve that night. Gannet wrote it in the ring book. Sergeant Dray has taken the book.' }, `
@cast amma -1.8 -1.2 cook
@cast gannet .1 1.4 sit
@cast orsolya 1.4 1.4 sit
@cast juno 3.0 -1.6 lean
@me
@cam wide amma 2
~ Amma Sedge has fed sixty people tonight. She's done it with her back to them.
ORSOLYA: They came in by both doors. For one lad with his gloves on.
GANNET: He couldn't undo them, see. You can't, with your own hands. He held them out to the sergeant, for him to do the laces. And the sergeant said, "Resisting."
@cam close amma 1.4
AMMA: Who wants more?
ORSOLYA: Amma. Sit down.
AMMA: Who wants more.
@cam two gannet 1.4
GANNET: He was in my ring. Tuesday. He was in at seven, and I threw him out at ten to twelve because I wanted my bed. It's in the book. I write everything in the book.
[ "Where's the book?"
  GANNET: Dray's got it. "For safe keeping."
[ "Will you swear to that?"
  GANNET: I'll swear to it. I'm a Marrish cornerman with one good hand. I'll swear, and they'll laugh. It's the book they can't laugh at. And Dray's got the book.
]
~ You think about a tram ticket, or about how cold he was. A man who's cold at six wasn't alive at five. If he died in the evening, then it matters a great deal who was where until midnight.
@cam close juno 1.4
JUNO: Juno Tarn. The Echo.
@face amma juno
@face orsolya juno
AMMA: I know what you are. You're on my wall.
@cam close mpaper 2
~ By the stove there's a page of newspaper in a frame, under glass. TALLOW END: A PROBLEM. The grease has got in at one corner.
@cam two juno 1.4
JUNO: I had a note from him. Pell. On Monday. "I've something for you, I shall be at the Blue Heron, Tuesday at nine. I'll be the one not enjoying himself."
AMMA: And?
JUNO: There was a fire on the hill. My editor wanted the fire.
@wait 1.2
JUNO: It was a chimney.
@pose amma folded
AMMA: You sit down there. No, there. You'll eat that. And then you'll find out who killed him, because I've a boy in a cell for it, and you were at a chimney.
@go juno 1.9 1.35 2
@pose juno sit
@cam close amma 1.4
@face amma me
AMMA: And you. I don't know what you want out of it.
[ "Nothing."
  AMMA: Nobody wants nothing. But it's a polite answer.
  @regard amma 1
[ "He was cold, Mrs Sedge. They've got the time wrong, and they know it."
  @wait .8
  AMMA: Say that again.
  ~ You say it again.
  AMMA: Six o'clock this morning I was asked for a clean shirt for him. I ironed it. I thought, if it's ironed they'll see somebody irons for him.
  @regard amma 2
[ "I want to see Dav."
  AMMA: Then take him this.
  ~ It's a loaf. It weighs what a loaf weighs. You wouldn't have thought she'd need to tell you that, but she does.
  @regard amma 1
]
GANNET: The sergeant sings tonight. Tenors and basses, half past seven. He's never missed.
ORSOLYA: Nobody's told anyone anything, of course.
`);

crScene('quay-3', { title: 'One hour', place: 'cr-watch-house', back: 'cr-watch', hour: 19.6, who: ['plumm', 'dav'], skip: 'You saw Dav in the cell. In Dray\u2019s desk there was the ring book, Nessa\u2019s report with one word changed, and a pawn ticket for a silver pencil.', finds: ['ringbook', 'q-report', 'q-slip'] }, `
@cast plumm -.2 .9 eatsit
@cast dav 3.3 -2.35 sit
@me
@cam wide plumm 2
~ The Watch house, at twenty to eight. There's a poster about a goose.
PLUMM: Evening. Lost something?
[ "A friend."
  PLUMM: We've got one of those.
[ "Ten minutes, Constable. That's all."
  PLUMM: I never know how long ten minutes is. It's my watch, it's shocking.
]
@pose plumm idle
PLUMM: I'm going to stand at that front door, and have a whistle. I like a whistle. If I stop, it's because somebody I know's coming up the steps.
@go plumm -3.6 1.7 3
@wait .8
@cam close dav 2.4
@face dav me
~ They've taken his laces, his belt and his gloves. He's got his hands round his knees, with the tape still on them, going grey.
DAV: Is it raining?
~ You tell him it isn't.
DAV: That's a waste.
DAV: He asks me where I was. I tell him. He says, "Can anyone say so?" I say forty people. He says, "Can anyone say so who isn't you?" I'm still working on that one.
[ "Why you?"
  DAV: I was the nearest one he knew how to spell.
[ "Did you ever meet him? Pell?"
  DAV: He came down the End once, with a tape measure. All the others measured the houses. He asked Mam if he could measure the damp. She gave him soup.
  DAV: He asked for the recipe. He wrote it down.
]
@cam close dav 1.4
DAV: You know what gets me? He's dead, and I've not had one minute to be sorry about it. It's all been about me.
DAV: Sergeant's desk's behind you. I'm only saying. It's a boring room, you learn it.
@search quay-desk
?f:quay-desk=caught
  @snd thud
  @cast dray -2.8 1.9 idle
  @go dray -1.6 .4 2
  @go plumm -3.0 1.4 2
  @cam two dray 1.2
  ~ The whistling stopped some time ago.
  DRAY: Looking for the lavatory?
  @face plumm floor
  DRAY: Sit. I'd like to tell you something about desks. A desk's like a wife. You don't go through her drawers and then come round to dinner.
  !DRAY: That lad's going to hang, friend. It'd be a shame if he had company on the way down.
  @regard dray -2
  @go dray 1.0 -.7 3
  @cam two plumm 1.4
  ~ He walks you to the street himself. Plumm holds the door. Something heavy goes into your bag, with a strap round it, while he's saying mind the step.
  PLUMM: You dropped that.
  ~ You hadn't.
  @find ringbook
  @regard plumm 2
?else
  @cam close dav 2
  DAV: Got it?
  ?c:ringbook
    ~ You hold up the ring book. He shuts his eyes. He's got the longest eyelashes you've ever seen on a man who's been hit that often.
    DAV: He's got lovely handwriting, Gannet. For a left hand.
  ?else
    ~ You haven't got the book. It's in there somewhere, and you've run out of drawers. Plumm coughs. He nods at the bottom one, as if he'd a stiff neck.
    @find ringbook
  ?end
  @regard plumm 1
?end
@regard dav 2
@wait .6
@cam close dav 2
DAV: Tell Mam it's fine in here. Tell her there's a window.
~ There isn't a window.
`);

crScene('quay-4', { title: 'One third', place: 'cr-pawn', back: 'cr-pawn', hour: 11, who: ['delphine', 'jory'], skip: 'Sergeant Dray pawned a dead man\u2019s pencil the morning after. And the knife was ground by Jory Fenn, for the Land Company\u2019s own store: number 7.', flags: { quayknife: 'found' }, done: () => { if (crGet('f.pencil') == null) _crPut('f.pencil', 'shown'); } }, `
@cast delphine -.9 -1.9 read
@cast jory 1.4 .4 look
@me
@cam wide delphine 2
~ The pawnshop. There are forty clocks, and she keeps them all going. You have to wait for a gap to speak in.
DELPHINE: If it's yours, a third. If it isn't, a quarter, and I haven't seen you.
?c:q-slip
  ~ You ask about a pencil. Silver.
?else
  ~ Edgar Pell had a mark on his breast pocket, where a pencil goes, and no pencil. You ask if she's seen one.
?end
@pose delphine folded
DELPHINE: I've had pencils.
?c:q-slip
  ~ You put the ticket on the counter. She looks at it as you'd look at your own handwriting on a wall.
  DELPHINE: Where did you get that?
  JORY: Under a hymn sheet, I'd say. From the smell.
?end
@face jory me
JORY: He wrote with it, you know. Pell. He came by with a kettle, and he wrote me out a receipt for my own receipt. I said, you'll wear that down. He said, it's got a spring.
@cam close delphine 1.4
DELPHINE: E.P. On the clip. It came in on the Wednesday, before I'd got the shutters up. He wanted a third, and I gave him a third.
DELPHINE: He wore a uniform.
[ "Which uniform?"
  DELPHINE: Three stripes, and he hummed.
  @regard delphine 1
[ "I need the pencil. I'll pay what you gave."
  DELPHINE: You'll pay a third again. It's a shop.
  ~ She puts it into your hand, and doesn't write it down. For her that's a sort of speech.
  @regard delphine 2
]
DELPHINE: I know what you'll ask next. The answer's that I've four stripes of trouble on this street already, and he's three of them.
[ "Dav Sedge will hang on it."
  @wait 1.2
  !~ A clock strikes. She stops it with one finger.
  DELPHINE: He pawns his gloves every winter. He always comes back for them. He always says thank you to the clock.
  DELPHINE: If somebody puts me in a room and asks me, I'll say it. I won't say it twice.
  @flag pencil shown
  @regard delphine 1
[ "Nobody's asking you to be brave. Only to keep the book open at that page."
  DELPHINE: That I can do.
  ~ She turns the big ledger round, and lays the ribbon in it. Anybody could read it from where you're standing. That's the point, you see, of a shop.
  @flag pencil shown
  @regard delphine 2
[ "I understand. Leave it."
  DELPHINE: Thank you.
  ~ She doesn't look grateful. She looks as if you'd paid her a third.
  @flag pencil hidden
]
@cam two jory 1.6
?c:q-blade
  ~ You ask Jory about a knife. Short, new, with a number burnt in the handle.
?else
  ~ You ask Jory about the knife. It was in the Echo, by the drains.
?end
@pose jory think
JORY: Was the seven a bit drunk? Leaning back?
JORY: That's one of mine. I ground the lot. Ten, for a store cupboard. They're for opening sacks.
[ "Whose cupboard?"
]
JORY: The gentleman's got it on his door in brass. The Orrin Land Company. They paid in thirty days, which is how I remember. Nobody pays a Marrish grinder in thirty days. I thought, there's something wrong with these knives.
@flag quayknife found
@regard jory 1
JORY: They sign for them. Every man has his number. He'll have had to go and say he's lost it.
@wait .6
JORY: Imagine that. "I've lost my knife, miss. Can I have another?"
`);

crScene('quay-5', { title: 'Petty cash', place: 'cr-landco', back: 'cr-landco', hour: 15, who: ['marta', 'leonie'], skip: 'The Company is writing a letter that calls Edgar Pell a thief. He had weighed their bone meal: one sack in ten was something else. The bailiff, Abel Crimm, has nine nails in a ring on each boot.', finds: ['q-letter', 'q-weights'] }, `
@cast marta -.7 -1.35 writeon
@cast leonie 2.0 .7 hatoff
@me
@cam wide marta 2
~ The Orrin Land Company, first floor. It's a very quiet carpet. Leonie Pell has come for her husband's things. They're in a hatbox. It isn't his.
MARTA: There's his cup. And the ruler. And I put in the plant.
LEONIE: Where's his pencil?
MARTA: I don't know, Mrs Pell. He had it.
LEONIE: He had it at breakfast. He did the crossword with it, and he told me one of the answers. I hadn't asked.
@cam close marta 1.4
@face marta me
MARTA: I'm so sorry. Are you with Mrs Pell? I'm asked to say that the Company has found some... that there was a sum. From the petty cash.
@cam two leonie 1.4
@face leonie marta
LEONIE: Edgar.
MARTA: I'm asked to say it.
LEONIE: Edgar once walked back to the fish stall because she'd given him a coin too much. In the rain. I was so angry. I had the potatoes on.
@cam two leonie 1.4
LEONIE: He'd found something. He wouldn't say what. He said, "It's only arithmetic, Leo." He was frightened, and he was happy. I'd never seen him the two at once.
~ They're both looking at you. One of them is saying what she was told to say. You can't be altogether sure which.
[ "I believe you, Mrs Pell."
  @regard leonie 3
  @pose leonie think
  LEONIE: You're the first. I've had three people pat my arm.
  @face marta floor
  ~ Marta Vey puts a new sheet in the typewriter. It takes her three goes.
  @flag believed leonie
[ "Miss Vey. Who asked you to say it?"
  @wait 1
  MARTA: It came down on a piece of paper.
  MARTA: Nobody signs those.
  @regard marta 3
  @flag believed marta
[ "Men do take money, Mrs Pell. Even the careful ones."
  @wait 1
  LEONIE: Yes. I expect they do.
  @go leonie 3.2 1.9 2
  ~ She takes the plant, and leaves the ruler. Marta watches her all the way to the stairs. Then she looks at you. It isn't thanks.
  @regard leonie -3
  @regard marta -2
  @flag believed nobody
]
@cam two marta 1.4
MARTA: I'll make some coffee. It takes me four minutes. It's along the passage. It takes me four minutes, and there's nobody here until Mr Crimm comes back from the store.
@off leonie
@go marta 3.6 1.9 4.5
@wait 3.4
@off marta
@search quay-office
@snd step
@cast crimm 3.2 1.9 idle
@go crimm 1.4 .2 3
@cam two crimm 1.4
CRIMM: Afternoon. Is somebody seeing to you?
~ A big man in a good heavy coat. He's got a soft voice, and wet boots. He stands on the carpet as if he might mark it.
CRIMM: You'll have come about Pell. Terrible thing. I liked him. He used to hold the door for me, and I'm the bailiff.
@cam close crimm 1.4
[ "Were you working on Tuesday night, Mr Crimm?"
  CRIMM: I'm always working. I lock up.
  @wait .6
  CRIMM: Why? Has somebody left something open?
[ "Lost anything lately?"
  @wait 1.2
  ~ His hand goes to his belt, on the left. It's only for a second. There's a little leather sheath there, and there's nothing in it.
  CRIMM: Not that I've missed.
[ Drop your hat, and look at the carpet while you pick it up
  @cam low crimm 1
  ~ It's a deep carpet, and he's just come in from the wet.
]
?c:q-print
  @cam wide crimm 1.2
  ~ He turns to hang up his cap. He's left you his feet, all across the green, as clear as printing.
  @compare quay-boot
?else
  ~ He turns to hang up his cap. He's left his boots all across the carpet: nails, in a ring. You've seen that somewhere. There was tar.
  @flag quay-boot right
?end
@cast marta 3.2 2.0 idle
@go marta 2.2 1.1 2
@cam two marta 1.4
MARTA: Your coffee.
?r:marta>=3
  ~ There's a saucer, and there's a bit of paper folded under it, very small. "He goes to the boathouse on a Thursday. I hear him ask the porter for the key. I've typed everything they ever sent. I know all of it. M.V."
  @regard marta 1
?else
  ~ There's a saucer. She sets it down so that the handle points at the window. Down in the street Mr Crimm's putting his cap on again. It's a Thursday. He's looking towards the boats.
?end
`);

crScene('quay-6', { title: 'What she was putting on', place: 'cr-landing', back: 'cr-boats', hour: 22, who: ['dray'], skip: 'You heard Crimm and Dray behind the boathouse. Crimm killed him for the envelope. Dray gave them the boxer.', finds: ['q-talk'] }, `
@cast crimm -1.2 -.9 smoke
@alone
@cam far crimm 2
~ The boathouse. There's a moon, which is no help. You get your back against the boards.
@cast dray 3.0 1.6 idle
@go dray -.3 -.7 4
@wait 2.6
@cam over dray 2
DRAY: You're standing in the light.
CRIMM: It's the moon, Colm.
DRAY: Well, stand out of it.
@hear quay-wall
@cam wide crimm 1.8
@pose dray sing
~ They've finished. The sergeant goes off along the boards, humming. It's the Magnificat. He takes the high part, very softly, and it's perfect.
@go dray 5 1.8 4
@wait 3
@off dray
@cam close crimm 1.8
~ Crimm stays. He takes his cap off, and looks into it. Then he does a thing you don't expect. He gets down, with his bad knee, and he washes his hands in the harbour.
@pose crimm firstaid
@wait 1.4
[ Let him go
  @go crimm -5 1.8 5
  @wait 1.6
  ~ You count two hundred. You've never noticed how much noise a coat makes.
[ Step out, where he can see you
  @snd step
  @alone off
  @pose crimm idle
  @face crimm me
  @cam two crimm 1.2
  CRIMM: Ah.
  CRIMM: I thought it'd be you. I thought, if it was me I'd have come.
  ~ He doesn't move towards you. He's much bigger than you'd thought.
  CRIMM: I've a room, and a dog. I've done nineteen years for that Company. Do you know what I've been, all that time? Handy.
  CRIMM: You do what you're going to do. I'd be quick, though. I haven't been told about you yet.
  @note faced
  @find q-talk
  @go crimm -5 1.8 5
  @wait 1.4
]
`);

crScene('quay-7', { title: 'Who gets it', place: 'cr-night-cafe', back: 'cr-cafe', hour: 23, who: ['juno', 'pearl'], skip: 'You had to decide who should have what you had found. You thought about it for a long time.', done: (sk) => { if (sk && crGet('f.quayway') == null) _crPut('f.quayway', 'captain'); } }, `
@cast pearl -2.0 -2.7 cook
@cast juno .3 -.9 sit
@cast nessa 2.2 .9 sit
@cast leonie 1.2 .95 sit
@me
@cam wide juno 2
~ Pearl's, at eleven. You put it all down on the table, between the egg and the salt.
?c:ringbook
  NESSA: That's the ring book. He was in the ring till ten to twelve.
?end
?c:q-hand|c:q-report
  NESSA: And Mr Pell was cold at six. So it was before midnight. You can't have the one without the other.
?end
?c:q-print
  JUNO: That's a boot.
?end
?c:q-blade|f:quayknife=found
  JUNO: And that's the Company's knife. With a number. God, they're tidy.
?end
?f:pencil=shown
  LEONIE: That's his pencil.
  @wait 1.2
  ~ Nobody says anything. She doesn't touch it. She turns it a little, so that it's straight.
?end
?c:q-weights
  JUNO: He weighed it. All of it. Sixty sacks. Oh, you lovely dull man.
?end
?!n:q->=4
  NESSA: It's not a lot. I'm not saying it isn't true. I'm saying I know the room it's going into.
?end
@cam two juno 1.4
JUNO: Give it me. I'll have it on the street by six. The Company, the knife, the sergeant, the lot. Pryor will faint. I'll print it while he's down.
@cam two nessa 1.4
NESSA: And they'll say it's a newspaper. Give it to Thacke. She's slow. But she's never once lost a thing she'd signed for.
@snd latch
@cast dray 3.7 2.0 idle
@go dray 2.9 1.5 1.6
@cam two dray 1.4
DRAY: Don't get up.
@face nessa floor
DRAY: I was passing. I'll be quick, it's my night for the bins. Suppose Sedge goes home tomorrow. Suppose it comes out Mr Pell had a drink, and slipped, and there was a rail wanted mending. No boxer. No bailiff. The widow gets the pension.
@face leonie dray
DRAY: He'd be home for his tea. I'd not want to be the one who told his mother there'd been another way of doing it.
@go dray 5 2.2 2
@off dray
@wait 1.4
@cam wide juno 1.4
~ He's left the door open. It's a thing he does.
PEARL: Well, somebody shut it. We're not made of coal.
@cam close leonie 1.6
LEONIE: Don't look at me. If you look at me, I'll say take the pension.
[ Take it to Captain Thacke
  NESSA: I'll walk with you. I'd like to be seen, for once.
  @flag quayway captain
  @regard nessa 2
[ Give it to the Echo
  JUNO: Pearl, have you got any string? And a coat that isn't mine?
  @flag quayway paper
  @regard juno 3
[ Take the sergeant's offer
  @wait 1
  JUNO: You're not serious.
  NESSA: Yes. That's a serious face.
  PEARL: Leave it, Juno. It's somebody's boy.
  @flag quayway deal
  @regard juno -2
  @regard nessa -1
  @regard dray 2
[ Put it all back in your bag
  ~ You say you need to think. That's true. It's also true that nobody at the table can look at the bag.
  @flag quayway silent
]
@wait .8
`);

crScene('quay-8', { heavy: 1, title: 'At the water', place: 'cr-quay', back: 'cr-watch', hour: 9, who: ['thacke', 'dav'], ask: 'nessa', skip: 'It was settled. And you know now what happened on the steps: Edgar Pell was asked for an envelope, and he held on to it.', ends: ['quay', () => _crQuayEnd()] }, `
@cast thacke -.2 .7 read
@cast nessa 1.0 .9 idle
@me
@cam wide thacke 2
?f:quayway=silent
  ~ You meant to go on the Monday. On the Monday it rained. It's the Thursday now, and there's a notice on the board.
  THACKE: He goes up on the ninth. Was there something?
  NESSA: Captain, I-
  THACKE: Was there something in writing, Constable?
  @wait 1.4
  ~ It's in your bag. It's never been so heavy. You hear yourself say good morning.
  @flag dav held
  @cam two nessa 2
  @face nessa me
  @wait 1.6
?else
  ?f:quayway=deal
    THACKE: Misadventure. "The deceased, having taken drink." The surgeon says he'd had water.
    @face thacke me
    THACKE: The sergeant brought it to me already typed. He tells me you've no objection. Is that right? I'd like to hear somebody say it.
    [ "No objection."
      THACKE: No.
    [ "The boy goes home?"
      THACKE: The boy goes home.
    ]
    @pose thacke writeon
    ~ She signs it. She presses quite hard.
    @flag dav free
    @regard thacke -2
    @regard leonie -2
  ?else
    ?f:quayway=paper
      @cast juno 2.0 1.7 notes
      ~ The Echo sold out by eight. There's one on the captain's desk, with a cup standing on it. The cup's been put down very exactly on the sergeant's name.
      THACKE: I read this in the street. I'd have liked to read it in here.
      @flag paper printed
    ?else
      THACKE: You've brought me a boot, a book and a pencil. Sit down. I'm going to be rude about each of them in turn. If any of it's still standing at the end, I'll stand next to it.
      ~ It takes three hours. She asks everything twice. By eleven you've begun to understand why people prefer the sergeant.
    ?end
    ?n:q->=5 f:pencil=shown|c:q-talk
      @pose thacke idle
      THACKE: Constable Quill. Take Plumm. Bring me Abel Crimm, and mind his knee.
      NESSA: Yes, Captain.
      THACKE: And somebody go and tell Mrs Sedge to stop ironing.
      @cast crimm -2.4 1.6 cuffed
      @go crimm -1.2 1.0 3
      @cam two crimm 1.6
      ~ He comes in quietly. He wipes his boots.
      THACKE: Who told you to do it?
      CRIMM: Nobody ever told me to do anything. That's not how it's said.
      THACKE: How's it said?
      @wait 1.2
      CRIMM: "Deal with it."
      ~ She writes that down. She looks at it. You can see her see how little it is, in the middle of all that paper. They've a very good lawyer, on the hill.
      @flag dav free
      @flag crimm taken
      @regard thacke 3
      @regard dav 3
      @regard amma 3
      @regard leonie 3
    ?else
      THACKE: It's enough to open a door. It isn't enough to shut one.
      THACKE: He was in a boxing ring till ten to twelve. Pell was dead by midnight, and it's a twenty-minute walk. So Sedge goes home, and I've an unlocked cell and an empty chair. If you'd had one more thing. If somebody would only have said it out loud.
      @flag dav free
      @regard thacke 1
      @regard dav 3
      @regard amma 2
    ?end
  ?end
?end
?f:dav=free
  @off crimm
  @go nessa 2.4 -.2 2
  @go thacke .3 -.1 2
  @cast dav 2.6 1.5 idle
  @cast amma -1.9 1.2 folded
  @go dav -.9 1.25 4
  @cam two dav 2
  ~ They give him back his laces. He stands there with them in his hand.
  @face dav amma
  AMMA: You're thin.
  DAV: It's six days, Mam.
  AMMA: Do your coat up.
  @wait 1
  ~ She does it for him. It takes a long time. It's only five buttons.
?end
@black on
@clear
@wait 1.4
@place cr-quay
@back cr-quay
@light 22.6
@alone
@snd foghorn
~ And this is what happened. Nobody ever quite said it all in one room. You've had to put it together.
@cast edgar -1.6 .4 idle
@cast crimm .6 .4 hatoff
@black off
@cam wide edgar 3
~ Tuesday, twenty to eleven. He'd waited at the Heron for two hours, with a glass of water. Then a man he knew had come in, and held his coat for him.
CRIMM: It's a nice night for it.
EDGAR: I thought we were going to the office, Mr Crimm.
CRIMM: We are. I thought we'd go round by the water.
@go edgar -.2 -.1 3
@go crimm .9 -.3 3
@cam two edgar 1.6
CRIMM: Give us the envelope, Mr Pell. There's a good man.
EDGAR: It's only weights. It's just what they weigh.
CRIMM: I know. I carried them.
EDGAR: Then you know. One in ten. There are people who... it's going down to the End, Mr Crimm, they're giving it to people with coughs. I've added it up. I don't think anybody can have added it up. I'm sure if she saw it on one sheet-
CRIMM: She's seen it.
@wait 1.8
@cam close edgar 2
~ You can see him do the sum. He does it properly. He checks it.
EDGAR: Oh.
CRIMM: Give it here, and go home. Say you were wrong. I'll say you were wrong.
EDGAR: But I wasn't.
@cam far edgar 2.4
@snd ripple
~ He isn't being brave. He says so, afterwards you're certain he'd have said so. He only holds on to it. It was correct, and it was his.
@pose crimm holdarm
@wait 1
@pose crimm strike
@hurt
@pose edgar fallen
@snd thud
@wait 1.6
@pose edgar dead
@cam wide edgar 3
@pose crimm hatoff
@wait 2.2
!~ It didn't take long. It took long enough for him to look surprised, and then to look at his cuff.
~ Crimm stands there with an envelope. He puts it inside his coat. Then he picks up the hat, brushes it, and lays it down by him, the right way up.
@go crimm 4.6 1.6 5
@wait 2
@cam close edgar 4
@snd tunewhole
~ On the boards behind, very faint, somebody at the Blue Heron's singing the slow one.
@wait 3
@black on
?f:quayway=silent
  @end quay held
?else
  ?f:quayway=deal
    @end quay buried
  ?else
    ?f:crimm=taken
      @end quay crimm
    ?else
      @end quay free
    ?end
  ?end
?end
= Edgar Pell, 39, clerk
`);
/** For whoever skips the last scene: the same reckoning, without the pictures. */
function _crQuayEnd() { const w = crGet('f.quayway'); if (w === 'silent') return 'held'; crFlag('dav', 'free'); if (w === 'deal') return 'buried'; if (w === 'paper') crFlag('paper', 'printed'); return crNeed('n:q->=5 f:pencil=shown|c:q-talk') ? 'crimm' : 'free'; }

CR_STEPS.push(
  ['quay-1', { need: '!o:list !o:hush !o:sergeant !o:first', at: ['quay', 0, .4, 1.4], label: 'Somebody\u2019s standing very still, at the fish stairs', r: 5 }],
  ['quay-2', { need: 's:quay-1', at: ['soup-kitchen', 0, .3, 1], who: 'amma', label: 'Go in. It\u2019s quiet in there, for sixty people', r: 5 }],
  ['quay-3', { need: 's:quay-2', at: ['watch-house', 0, .2, 1], label: 'Ask Constable Plumm for ten minutes with Dav' }],
  ['quay-4', { need: 's:quay-3', at: ['pawn', 0, .2, 1], label: 'Ask about a silver pencil' }],
  ['quay-5', { need: 's:quay-3', at: ['landco', 0, .2, 1], label: 'Go up to the Land Company' }],
  ['quay-tail', { need: 's:quay-5 !s:quay-6', at: ['landco', 0, 1, 1.4], follow: 'quay-tail', label: 'Follow the bailiff, and don\u2019t be seen', h: [15, 4] }],
  ['quay-6', { need: 'f:quay-tail=done', at: ['landing', 0, .2, 1], label: 'Get your back against the boathouse and listen' }],
  ['quay-7', { need: 's:quay-4 s:quay-5 s:quay-6|d1:quay-5', at: ['night-cafe', 0, .2, 1], label: 'Put it all on Pearl\u2019s table' }],
  ['quay-8', { need: 's:quay-7', at: ['watch-house', 0, .2, 1], label: 'Go into the Watch house, and hear how it ends' }]);
CR_HINTS.quay = [
  ['!s:quay-2', 'They\u2019ve taken Dav Sedge. His mother\u2019s at the soup kitchen, in the poor quarter.'], ['!s:quay-3', 'Dray has the ring book. Constable Plumm minds the Watch house while the sergeant sings.'], ['!s:quay-4', 'There was a pawn ticket for a silver pencil. The pawnshop\u2019s in the lamps.'], ['!s:quay-5', 'Edgar Pell was a clerk at the Land Company. His widow has gone for his things.'],
  ['!f:quay-tail=done !s:quay-6 !s:quay-7', 'The bailiff, Crimm, leaves the Land Company after three. See where he goes.'], ['!s:quay-6 !s:quay-7', 'Crimm went to the boathouse. Listen there.'], ['!s:quay-7', 'You have what you\u2019re going to have. Pearl\u2019s table is big enough to lay it out on.'], ['!s:quay-8', 'It\u2019s at the Watch house now.']];
CR_FINDS.push(
  ['q-print', 'quay', 'photo', 'nessa', 'A boot, in tar. Nine nails in a ring. It goes down to the water. It does not come back.', [['dav', 'shown the picture of the print']]], ['q-hand', 'quay', 'photo', 'leonie', 'His right cuff, with ink on it. He was cold at six in the morning.'], ['q-ticket', 'quay', 'page', '', 'A tram ticket, twenty to nine on Tuesday night. One way.'], ['q-blade', 'quay', 'drawer', 'jory', 'A short new knife. There is a 7 burnt in the handle, leaning back.'],
  ['ringbook', 'quay', 'book', 'gannet', 'The ring book. Tuesday, SEDGE, D. In at seven, out at ten to twelve.'], ['q-report', 'quay', 'page', 'nessa', 'Her report. Somebody has crossed out "cold" and written "wet".'], ['q-slip', 'quay', 'page', 'delphine', 'A pawn ticket for a silver pencil. It is dated the morning after.'], ['q-letter', 'quay', 'letter', 'marta', 'A letter that calls him a thief. She could not get past his name.'], ['q-weights', 'quay', 'page', 'leonie', 'Sixty sacks, weighed. Every tenth is nine pounds light, and grey.'], ['q-talk', 'quay', 'clock', '', 'Behind the boathouse: "She said, deal with it. She was putting her gloves on."']);
Object.assign(CR_AFTER, {
  'quay.crimm': [{ kind: 'poor', trust: 8, safety: 3, crime: -4, corr: -4, rep: 6, news: 'crquaycrimm' }], 'quay.free': [{ kind: 'poor', trust: 5, safety: 1, crime: -1, rep: 4, news: 'crquayfree' }], 'quay.held': [{ kind: 'poor', trust: -9, safety: -3, corr: 4, rep: -3, news: 'crquayheld' }], 'quay.buried': [{ kind: 'poor', trust: 1, corr: 5, news: 'crquayburied' }],
});
Object.assign(CR_NEWS, { crquaycrimm: ['Bailiff held for the fish stairs', 'Land Company "shocked" by its own bailiff'], crquayfree: ['Boxer sent home. No one else asked to stay', 'Quay Steps: Watch still looking, in no particular direction'], crquayheld: ['Quay Steps: boxer to go up on the ninth'], crquayburied: ['Clerk slipped. Rail to be looked into'] });
CR_ENDS.quay = {
  crimm: ['Abel Crimm pleaded guilty. He said there was nobody else in it. He was asked three times, and he looked, each time, at the lady in the good gloves.', 'Dav Sedge had his fight, three weeks late. He won it on points. His mother stood outside with her hand on the wall.', 'Leonie Pell does the crossword in pencil. She does not always finish it.'],
  free: ['Dav Sedge went home. Nobody said sorry, but somebody sent back his laces.', 'Abel Crimm still locks up for the Company. He holds the door for the new clerk.', 'There is a page in the captain\'s drawer with a line ruled under it, and nothing written below the line.'],
  held: ['He is in the north wing. He gets a clean shirt on Thursdays.', 'You still have the bag. You could still go. It is one of those things that gets a little further away every day, and stays exactly where it was.'],
  buried: ['Misadventure. They mended the rail, though nobody had fallen over it.', 'Dav is home, and his mother sings while she cooks. She does not know there was a price. Nessa Quill does.', 'Leonie Pell has the pension. She keeps the letter that came with it in the hatbox, under the ruler.'],
};
