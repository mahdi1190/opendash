/* ============================================================
   THE CITY AFTER DARK, 5: THE EVERYDAY STREET. For everybody, Understory or not: a shop where somebody is not served, a man stopped on his way
   home, a room that has just gone, the women's meeting, a guest shown out, a raid, the cabaret, the mission's soup, the cafe at two in the morning.
   And the small ledger of the rest: sounds, what things do to the city, headlines, what the Seed Wall holds (packets), what to do next (hints).
   ============================================================ */

/* ============================================================ a shop, a chair, a room ============================================================ */
crScene('st-lentils', { light: 1, title: 'Out of stock', place: 'cr-grocer', back: 'cr-shop', hour: 10, who: ['pike', 'hedda'] }, `
@cast pike -.6 -1.9 idle
@cast hedda .3 .5 idle
@cast fishwife 1.9 .7 idle
@me
@cam wide pike 2
~ Pike's, on the corner. There are eleven jars of lentils behind him. You can count them from the door.
HEDDA: A pound of lentils, please. The brown.
@cam two pike 1.5
PIKE: Out of stock.
HEDDA: They're behind you.
PIKE: Those are spoken for.
HEDDA: All of them?
PIKE: It's a popular lentil.
~ The woman from the fish stalls studies a tin of peas. It must be a very good tin.
@face hedda me
~ Hedda Loach doesn't look at you. She looks at the place where you would be if you were going to say something.
[ "She asked for lentils. I can see the lentils."
  @face pike me
  PIKE: I've a right to choose my customers.
  FISHWIFE: Is that what you're doing, Oswin? I thought you were guarding a jar.
  @pose fishwife laugh
  PIKE: ...A pound, was it.
  @pose pike notes
  ~ He weighs it. He weighs it twice, so everybody can see him being fair. He puts her change on the counter. Not in her hand.
  HEDDA: Thank you, Mr Pike. I'll tell people you had some in.
  @regard hedda 2
  @regard amma 1
  @regard pike -2
  @effect lentils
[ Buy the lentils, and hand them to her
  @pose pike notes
  PIKE: Certainly. Lovely day. That's four.
  @regard hedda 1
  ~ You put the bag in her hands. Everybody in the shop has seen how it is done now, and it was no trouble at all.
  HEDDA: That's kind.
  HEDDA: I had the money, you know.
[ Put your own basket down on the counter, and leave it there
  PIKE: You've forgotten your things.
  ~ You tell him they're spoken for.
  @pose fishwife hatoff
  FISHWIFE: I'll leave the peas an' all.
  @regard pike -1
  @regard hedda 2
  @regard amma 1
  @effect lentils
  ~ Two baskets, on a counter. He looks at them for some time. You could see him doing the sum.
  HEDDA: Well. Now none of us has got any lentils.
  @pose hedda laugh
[ Look at the tins
  ~ You find a very interesting tin of peas. There's a label on it, with a pea.
  HEDDA: Good morning, then.
  @go hedda 2.6 2.2 2
  @wait 1.4
  PIKE: Now. What can I get you?
  @regard hedda -1
  ~ The lentils are four the pound. He puts the change in your hand, and closes your fingers over it.
[ "Some of us are in a hurry. Let her go to her own shops."
  @face hedda me
  @wait 1
  PIKE: There. It's not only me that says it.
  HEDDA: No. I can see that.
  @go hedda 2.6 2.2 2
  @regard hedda -4
  @regard amma -3
  @regard dav -2
  @regard piers -3
  @regard pike 2
  ~ The fishwife puts the peas back, and goes out after her. Nobody says anything. Pike gives you a pear. It's a good pear.
  @effect sided
]
`);

crScene('st-barber', { light: 1, title: 'Walk-ins', place: 'cr-barber', back: 'cr-barber', hour: 14, who: ['piers'] }, `
@cast barber -.9 .1 idle
@cast piers .7 .5 hatoff
@cast stroud -2.5 -.5 sit
@me
@cam wide barber 2
~ Ames has one chair, one mirror and a sign that says WALK IN. The chair's empty.
PIERS: Just the back and sides.
BARBER: We're full.
@face piers me
~ Everybody has a look at the chair.
PIERS: I could wait.
BARBER: It's full of appointments.
STROUD: Leave it, Ames. It's a haircut.
BARBER: It's my towels, Gideon.
[ "I've an appointment. He can have it."
  @face barber me
  BARBER: You haven't got an appointment.
  ~ You ask him to show you the book. There's no book. There has never been a book. He looks for it anyway, under the towels, for quite a long time.
  @pose stroud laugh
  BARBER: ...Back and sides.
  @go piers -.4 .5 2
  @regard piers 3
  @regard hedda 1
  @regard stroud 1
  @effect barber
  PIERS: I'll be quick. It's not a complicated head.
[ Walk out with him
  @go piers 1.9 1.7 2
  PIERS: You didn't need to do that.
  PIERS: Hedda does it anyway. I only come for the conversation.
  @regard piers 2
  ~ He puts his hat back on, carefully, as if there were somebody inside it.
[ Say nothing. It's his shop
  PIERS: Evening, then.
  ~ It's two in the afternoon. He says it to everyone, one by one, and he shuts the door so that the bell won't ring.
  @regard piers -1
  STROUD: I used to work with him. He's all right.
  STROUD: I don't know why I said that now.
]
`);

crScene('st-stop', { light: 1, title: 'Hands on the wall', place: 'cr-heart-poor', back: 'cr-row', hour: 18, who: ['dav', 'dray', 'plumm'] }, `
@cast dav -2.75 -2.45 onwall
@cast dray -1.7 -1.7 look
@cast plumm .4 -.6 idle
@me
@cam wide dav 2
~ Six o'clock, the lane by the pump. Dav Sedge has his hands on a wall. It's his own wall. He lives behind it.
DRAY: Name.
DAV: You know my name, Sergeant.
DRAY: I'd like to hear you say it.
@cam close dav 1.4
DAV: Sedge. One D.
DRAY: And what's in the bag, one D?
DAV: Gloves.
DRAY: In this weather.
DAV: It's boxing.
@face plumm floor
@cam wide dray 1.6
~ Constable Plumm has found something to look at on the roof.
[ Stop, and stand where they can see you
  @face dray me
  DRAY: Move along, please.
  ~ You tell him you're looking at the pump. It's a public pump.
  @wait 1.2
  ~ Nobody says a word for about a minute. It's a very long minute, and it has a witness in it.
  DRAY: Well. Mind how you go, Sedge.
  @go dray -3.6 1.4 3
  @go plumm -2.8 1.6 3
  @pose dav idle
  DAV: Forty minutes, usually. That was four.
  DAV: I'd have you round every week. I'd do sandwiches.
  @regard dav 2
  @regard amma 1
  @regard dray -1
  @regard plumm 1
  @effect stop
[ "What has he done?"
  @face dray me
  DRAY: That's what we're establishing.
  ~ You ask when it'll be established. He smiles. He's got a lovely smile, it goes all the way up and stops.
  DRAY: And your name is?
  ~ You give it. He writes it down, slowly, with the spelling. It's an odd feeling. You see Dav seeing you have it.
  DRAY: On your way, the pair of you.
  @pose dav idle
  DAV: Did he ask you twice?
  DAV: They ask me twice.
  @regard dav 3
  @regard amma 1
  @regard dray -2
  @effect stop
[ Walk on
  ~ You find you're walking a bit faster than you were.
  @regard dav -1
  DRAY: Evening, friend. Nothing to see.
  ~ He says it warmly. He means you.
[ "Glad somebody's keeping an eye on them, Sergeant."
  @face dray me
  @face dav me
  DRAY: We do our best.
  ~ Dav doesn't say anything. He's got his cheek against the brick, and he's looking at you from there, sideways, as you might look at weather.
  @regard dav -4
  @regard amma -4
  @regard jory -2
  @regard nessa -2
  @regard dray 2
  @effect sided
]
@go dav .1 -1.9 2
`);

crScene('st-room', { light: 1, title: 'Room to let', place: 'cr-good-house', back: 'cr-terrace', hour: 11, who: ['nessa'] }, `
@cast landlady 2.2 -1.3 idle
@cast nessac .9 -.4 idle
@me
@cam two landlady 2
~ There's a card in the window. ROOM TO LET, NORTH LIGHT, QUIET PERSON. Constable Quill is in her own clothes, with her hair done.
LANDLADY: Oh, what a shame. It went this morning.
NESSAC: The card's still up.
LANDLADY: Is it? I'm hopeless.
@face nessac me
NESSAC: Never mind. Thank you for your time.
@go nessac -1.4 .4 2
@cam close nessac 1.4
NESSAC: That's nine. I keep a list. I'm a police officer, I like a list.
NESSAC: Do me a favour. Go and ask her.
@wait .8
~ You go and ask.
@cam two landlady 1.4
LANDLADY: The room? Yes, dear, it's free! Come in, you'll love the light.
@wait 1.2
@cam close nessac 1.4
NESSAC: Did she say about the light?
~ You tell her she did.
NESSAC: It is nice light.
@pose nessac writeon
~ She writes it down. Time, number, words used. It's the neatest handwriting you've ever seen, and there's nobody to give it to.
[ "Give it to me. I'll put it up on the guildhall door."
  NESSAC: You wouldn't.
  NESSAC: It's Garland with an A. It's a pretty name.
  @regard nessa 3
  @effect room
[ "I'm sorry."
  NESSAC: I know. People are. I've a separate list for that.
  @regard nessa 1
[ "Perhaps there were two rooms."
  NESSAC: Perhaps.
  ~ She looks at you quite kindly. It's how you'd look at somebody who has asked which way is north, in a cellar.
  @regard nessa -1
]
`);

crScene('st-change', { light: 1, title: 'A job of work', place: 'cr-quay', back: 'cr-boats', hour: 8, who: ['piers', 'stroud'] }, `
@cast docker 1.6 -.7 lean
@cast piers -.4 .1 hatoff
@cast stroud -1.7 .5 idle
@me
@cam wide docker 2
~ Eight in the morning. The foreman wants two for the day. There are three of you: Piers Loach, Gideon Stroud, and you, who only stopped to look at the boats.
DOCKER: You. And... you.
~ He means Stroud. And he means you.
PIERS: I was here at five.
DOCKER: I didn't see you.
@face stroud floor
[ "I didn't come for work. He did."
  DOCKER: Suit yourself.
  DOCKER: Go on, then. Mind the ropes. And don't make the place smell.
  PIERS: I'll stand downwind.
  @go piers 1.0 -.2 2
  @regard piers 3
  @regard stroud 1
  STROUD: I'd have said something.
  ~ He waits to see whether you believe it. He'd quite like to know himself.
  @effect barber
[ Take the day
  DOCKER: Good. Get some gloves on.
  @go piers -3.4 1.6 3
  @regard piers -2
  @regard hedda -1
  ~ It's six coins, and your back hurts in a way that feels honest. In the evening you remember that he was there at five.
  @effect dockday
[ "Take three. Or that boat's going to sit there, and I'll tell the harbour why."
  DOCKER: ...Three, then. For half.
  STROUD: Half!
  PIERS: Half's fine.
  STROUD: It is not fine, man, that's how they- Oh.
  ~ You can see it arrive in his face, like a tram a long way off. He doesn't get on. But he's seen the number.
  @regard piers 2
  @regard stroud 2
  @effect barber
]
`);

/* ============================================================ the lane at night ============================================================ */
crScene('thrownout', { light: 1, title: 'Shown out', place: 'cr-red-house', back: 'cr-lane', hour: 23, who: ['bruno', 'lily', 'magda'] }, `
@cast bruno -4.0 -1.3 notes
@cast lily -1.4 -1.4 lean
@cast rufus 3.2 -1.4 lean
@me
@cam wide bruno 2
~ Eleven at night. It's cold enough to see what people say.
LILY: Bruno. What's another word for cold?
BRUNO: Bracing.
LILY: That's what they call it when it's happening to somebody else.
@cam close lily 1.4
LILY: Don't mind us. It's a slow night. A slow night's mostly feet.
@cast punter 2.6 -2.0 idle
@snd latch
@cam two punter 1.5
PUNTER: I've paid! I have paid, and I will not be told-
@go punter 1.8 -.6 1.5
@cast magda 2.3 -1.8 folded
MAGDA: You paid for an hour's company. You were told one thing not to do, and you did it, twice.
PUNTER: It's a joke! She's no sense of humour!
RUFUS: She has. She's in there writing it down.
@go bruno 1.2 -1.0 2.4
@wait 1
@cam close bruno 1.4
BRUNO: Good evening, sir. Your cab's here.
@face punter floor
PUNTER: What cab?
@wait .6
@go punter -.6 .5 1.1
@go bruno .2 .1 1.1
@cam wide punter 1.2
~ He turns to look. And then he's four yards further on, in the road, on his feet, with his hat on straight. You were watching, and you couldn't say how.
PUNTER: Do you know who I am?
BRUNO: No, sir. Does it trouble you too?
@pose lily laugh
@pose rufus laugh
[ Clap
  @pose bruno folded
  BRUNO: Please. It only encourages me.
  @regard bruno 1
[ Hold the lamp up, so everyone can have a good look at him
  @hurt
  MAGDA: That's it. Let's all remember the face.
  @pose magda notes
  ~ Magda takes out a small book. She writes for as long as it takes, and she looks up at him between the words.
  @regard magda 2
  @regard lily 1
[ "He's paid. Give him his money back, at least."
  MAGDA: Eight. Here.
  ~ She counts it into his hand, coin by coin, in front of everybody. It's the longest eight you've ever heard.
  @regard magda -1
]
@go punter -5 1.6 3.4
@wait 1.6
@cast nadia 2.3 -1.8 hatoff
@cam close nadia 1.4
NADIA: Is he gone? Good. I need a witness, a cup of tea and the word for "liable".
LILY: Liable.
NADIA: Thank you.
@go bruno -4.0 -1.3 3
@pose bruno notes
LILY: See? Boring.
`);

crScene('meeting', { light: 1, title: 'Any other business', place: 'cr-night-cafe', back: 'cr-cafe', hour: 15, who: ['magda', 'nadia', 'lily', 'rufus', 'pearl'] }, `
@cast magda .9 -1.1 notes
@cast nadia 2.0 -1.0 sit
@cast lily .1 -.9 sit
@cast rufus 2.3 .9 sit
@cast pearl -2 -2.7 cook
@cast bruno -.7 1.4 lean
@me
@cam wide magda 2
~ Tuesday, three in the afternoon. The cafe's shut. There are eleven people in it.
MAGDA: Item one. Locks.
LILY: For.
MAGDA: It's not a vote yet, love, it's a heading.
MAGDA: There are eleven doors on this lane, and four of them lock from the inside. Sloane says it's a fire matter.
RUFUS: He's never minded about the fires.
MAGDA: Item two. One rent. We all pay the same and we all pay late on the same day.
NADIA: Section twelve. If more than two of us agree on a rent, that's conspiracy.
@face magda nadia
MAGDA: And if we don't?
NADIA: Then it's just poverty.
PEARL: Anyone for eggs?
MAGDA: Item three. If a man's shut out of one door, he's shut out of all of them.
@cam close lily 1.4
LILY: That's the one.
@wait .8
~ Nobody makes a joke. You notice, because they've been making them since you sat down.
@face magda me
@cam two magda 1.5
MAGDA: Doors. That's all it is. I'm not asking for the moon. I'm asking for a bolt, a doctor and a Tuesday.
MAGDA: You're not on this lane. So you've no vote. But you've a face people let into offices. What would you say to them?
[ "That a bolt costs less than a funeral."
  RUFUS: Oh, that's good. Write that down.
  NADIA: It's not evidence.
  MAGDA: It's not for the court. It's for the Echo.
  @regard magda 2
  @regard nadia 1
  @effect meeting
[ "Nothing. I'd take one of you in with me, and hold the door."
  @wait 1
  MAGDA: Hm.
  MAGDA: Nadia. Have you got a hat?
  NADIA: I've got a gown. I made it. It's a curtain.
  @regard magda 3
  @regard nadia 2
  @effect meeting
[ "I'd ask why you don't find other work."
  @wait 1.2
  LILY: I sell hats, love. In my head. It's the rent that's outside it.
  RUFUS: I was a clerk. I got the sack for saying good morning wrong.
  MAGDA: Ask them why there isn't any. Then ask us. In that order.
  @regard magda -1
]
MAGDA: Item four. Any other business.
BRUNO: The ship. If you replace every plank-
LILY+RUFUS+NADIA: No, Bruno.
@pose all laugh
`);

crScene('raid', { light: 1, title: 'The list', place: 'cr-red-house', back: 'cr-lane', hour: 22, who: ['dray', 'magda', 'nessa', 'plumm'] }, `
@cast lily -1.4 -1.4 cold
@cast rufus 3.2 -1.4 lean
@cast magda -4.0 -1.4 notes
@me
@cam wide lily 2
@snd whistle
~ Two whistles, one at each end of the lane. The red lamps don't go out. There isn't time.
@cast dray -.2 .5 notes
@cast plumm 2.2 .7 idle
@cast nessa -2.6 .7 idle
@go dray 0 -.2 1.6
DRAY: Evening, ladies. Gentlemen. Rufus.
RUFUS: Sergeant.
@cam close dray 1.4
DRAY: I've a list. It's not a long one. If you hear your name, get your coat.
@cam two magda 1.4
MAGDA: Who's on it, Colm?
DRAY: Number five. Number nine. Number twelve.
@wait .8
~ You see her check it against something in her head. Five, nine and twelve are the ones who asked about the locks.
MAGDA: And seven?
DRAY: Seven's paid up. I mean, seven's quiet.
@face plumm floor
@face nessa dray
@cam close nessa 1.4
NESSA: What's the charge, Sergeant? For the book.
DRAY: Obstructing.
NESSA: Obstructing what?
DRAY: You, Constable, in about a minute.
@cam wide lily 1.4
@go lily -.8 -.6 1.6
@pose lily cuffed
LILY: I'm number five. I've got my coat. It's got a hole in it: will I be cold, or will I be let out by midnight like the last time?
[ Write down who, and when, where he can see you doing it
  @face dray me
  DRAY: What's that you've got there?
  ~ You tell him it's a list. It's not a long one.
  @pose magda laugh
  DRAY: ...One hour. Then they can go. I'm not a monster.
  @regard magda 2
  @regard lily 2
  @regard nessa 1
  @regard dray -2
  @effect raid
[ Go with them, and sit in the Watch house till they are let out
  LILY: You don't have to do that.
  ~ It's a bench, a clock and a goose somebody has handed in. Lily does the sergeant's walk. At ten to twelve they open the door, because it is very hard to be a brute in front of somebody who keeps asking the time.
  @regard lily 3
  @regard magda 2
  @regard plumm 1
  @effect raid
[ Go in, and shut the door
  ~ From inside it's mostly boots, and a cart. And then the lane's quiet, and three of the lamps are lit over nobody.
  @regard magda -1
  @regard lily -1
[ "Good. It wanted cleaning up."
  @face magda me
  @face lily me
  @face dray me
  DRAY: There you are. The voice of the public.
  MAGDA: I know that voice. It comes Thursdays.
  @regard magda -4
  @regard lily -3
  @regard rufus -3
  @regard bruno -2
  @regard dray 2
]
@go dray -4.6 1.6 3
@go lily -3.4 1.4 3
@off plumm
@wait 1.4
RUFUS: They were at the same thing in my grandmother's time. She said the hats were better.
`);

crScene('cabaret', { light: 1, song: 1, title: 'Caspian Bell, at the Blue Heron', place: 'cr-cabaret', back: 'cr-heron', hour: 21.5, who: ['caspian'] }, `
@cast sloane -3.5 .9 sit
@cast rufus -1.5 1.7 sit
@cast nadia -2.1 1.5 sit
@cast docker 1.6 1.8 sit
@cast sailor 3.6 .8 sit
@me
@cam over here 2
~ The Blue Heron, half past nine. There are five tables, four of them wobble, and the fifth is Sloane's.
@light 21.6
@wait 1.4
@cast caspian 0 -3.0 idle
@cam wide caspian 2
@go caspian 0 -2.6 1.6
@wait 1
@cam close caspian 2
CASPIAN: Good evening. I'm Caspian Bell. I'll be your bad influence until eleven.
@pose rufus laugh
CASPIAN: I see we've a full house. I see we've a sailor, trying to look like a farmer.
CASPIAN: And you're new. Don't look behind you, it's you. You've chosen the table with the leg.
@pose caspian sing
@snd tune
@cam wide caspian 3
" My landlord came to see me with his hand upon his heart.
" He said, "I've had a think about the roof."
" He said, "I love an old house, and I love the older part,
" and I'd love it even better with some proof."
@pose all laugh
@pose caspian sing
@cam close caspian 2.4
" So I showed him where the rain comes in, I showed him where it goes,
" I showed him where the plaster used to be.
" He was moved. He wiped his eyes, sir, and he wiped his little nose,
" and he put it up from fourteen to nineteen and three.
@cam close sloane 1.6
~ Everybody very carefully doesn't look at the table that doesn't wobble.
SLOANE: He's very good, isn't he? I'd be so sorry to lose him.
@cam wide caspian 2
CASPIAN: That one's dedicated to nobody. He's here most nights.
@wait .8
@light 22
CASPIAN: Now a slow one. My gran's. It's got no jokes in it. If you want to go to the bar, go now, or be somebody who stayed.
@snd tunewhole
@cam close caspian 5
" There was a light on Harrow Reach, and it was kept by you.
" I came home by it every night the winter through.
" They've drained the reach. They've cut the wheat. They've put a paling round.
" And I come home by it, my love, on dry ground.
@sit 5
@cam far caspian 3
" I come home by it.
@pose caspian hatoff
@wait 2.4
~ Nobody claps at once. A glass gets put down, very carefully, by somebody big.
@pose sailor cheer
@pose docker cheer
@pose rufus cheer
@pose nadia cheer
[ Stand up
  @cam close caspian 1.4
  CASPIAN: Oh, sit down, you'll start something.
  ~ He is quite pink. He holds on to the piano.
  @regard caspian 3
[ Put a coin in the hat
  CASPIAN: Bless you. That's a sock.
  @regard caspian 2
[ Stay as you are
  ~ He sees that. He nods, as you would to a person who has held a door.
  @regard caspian 2
]
CASPIAN: Ten minutes! Drink something! It's not for me, it's for the walls!
@light 21.5
`);

crScene('st-mission', { light: 1, title: 'Nobody converted', place: 'cr-mission', back: 'cr-kitchen', hour: 19, who: ['clemence', 'plumm'] }, `
@cast clemence -1.9 -.9 cook
@cast plumm .2 1.2 sit
@cast drunk 1.4 1.2 sit
@cast parcel 2.1 -1.0 sit
@me
@cam wide clemence 2
~ The mission. Soup at seven, prayers at half past. The room's full at seven, and at half past you can hear the clock.
CLEMENCE: There's a ladle. I assume you've used one.
DRUNK: God bless this soup!
CLEMENCE: You've had yours, Harold.
@cam close plumm 1.4
PLUMM: It's my break.
CLEMENCE: It's been your break since Whitsun, Constable.
~ He laughs. Then he looks at the soup, and you think he is going to say something. He asks for the salt.
@cam close clemence 1.6
CLEMENCE: I've been here nine years. I've saved nobody. I've fed about sixty thousand.
CLEMENCE: The bishop writes to ask how many souls. I send him the potato bill.
[ "Which does God want?"
  CLEMENCE: He's never sent back a bowl.
  @regard clemence 2
[ Take the ladle
  ~ Forty-one bowls. You learn to give the thick to the ones who say they aren't hungry.
  @regard clemence 2
  @regard plumm 1
  @effect mission
[ Stay for the prayers
  @light 19.6
  ~ There are three of you: you, Clemence, and a man who's asleep. She does it anyway, all of it, quite fast, with her sleeves rolled up. She asks for lentils, a new roof, and patience with Harold.
  @regard clemence 3
]
`);

crScene('st-cafe', { light: 1, title: 'Two in the morning', place: 'cr-night-cafe', back: 'cr-cafe', hour: 2, who: ['pearl', 'lily', 'kit'] }, `
@cast pearl -2.0 -2.7 cook
@cast lily .3 -.9 sit
@cast kit 2.2 .9 sit
@cast washer 1.2 .9 sit
@me
@cam wide pearl 2
~ Pearl's. It's two in the morning. The whole city's asleep, apart from the part that keeps it clean, fed and company.
PEARL: Egg?
~ It isn't really a question. It's an egg.
LILY: I've had a man tonight who only wanted to read me his poem.
KIT: Any good?
LILY: It rhymed. It rhymed the way a drunk goes downstairs.
@pose kit laugh
@cam close pearl 1.5
PEARL: I had one who paid me to hold his hat. An hour. I sat there with it. He just wanted to see somebody holding it.
@cam close lily 1.4
LILY: That's not sad, Pearl. That's a hat stand with prospects.
PEARL: He left it to me. In his will. It's a very good hat.
@wait 1
~ The stove ticks. Outside somebody goes by, singing, on the way down to the boats. For about as long as it takes to eat an egg, nobody wants anything from anybody.
[ Ask what they'd be doing, if they could be doing anything
  PEARL: This. With better eggs.
  KIT: Asleep.
  LILY: I'd have a window. I'd be in it, and there'd be a hat on, and you'd be going past thinking, who's that?
  @regard lily 2
  @regard pearl 1
  @regard kit 1
[ Pay for everybody's
  PEARL: That'll be nine. No, put it away. Put it in the drawer.
  ~ The drawer has keys in it, and two train tickets. You don't ask. She sees you not asking.
  @regard pearl 3
[ Just eat the egg
  @sit 6
  @regard pearl 1
  ~ It's a very good egg.
]
`);

/* where and when: [scene, {need, at: [use, n, dx, dy], label, h, days (before it comes round again), odds (of a night, in a hundred)}] */
CR_NIGHT.push(
  ['st-lentils', { at: ['grocer', 0, .4, .8], label: 'Go into the shop. There\u2019s some trouble about lentils', h: [8.5, 17.5], days: 9, need: '!f:pike=turned' }],
  ['st-barber', { at: ['barber', 0, .3, .8], label: 'See why he\u2019s standing in the barber\u2019s door', h: [9, 17], days: 12 }],
  ['st-stop', { at: ['heart:poor', 0, 1, 1], label: 'Someone\u2019s being stopped, by the wall', h: [16, 21], days: 6, odds: 60, need: '!e:sergeant=fell !f:dav=held !f:dray=out' }],
  ['st-room', { at: ['good-house', 0, -.8, .8], label: 'Constable Quill is looking at a card in a window', h: [9, 18], days: 30 }],
  ['st-change', { at: ['quay', 0, 1.2, .8], label: 'They\u2019re picking men for the day', h: [6, 10], days: 10 }],
  ['thrownout', { at: ['red-house', 0, 1.4, 1], label: 'Voices, at one of the red doors', h: [21, 3], days: 5, odds: 65 }],
  ['meeting', { at: ['night-cafe', 0, .5, .9], label: 'The cafe\u2019s shut, and full. Go in', h: [14, 18], days: 14 }],
  ['raid', { at: ['red-house', 1, .4, 1.2], label: 'Whistles', h: [20, 2], days: 8, odds: 34, need: '!e:sergeant=fell !f:dray=out s:thrownout|s:meeting' }],
  ['cabaret', { at: ['cabaret', 0, .2, .8], label: 'Go in and hear Caspian Bell', h: [19.5, 24], days: 2 }],
  ['st-mission', { at: ['mission', 0, .2, .8], label: 'Go in for the soup', h: [17, 22], days: 4 }],
  ['st-cafe', { at: ['night-cafe', 0, .2, .8], label: 'Sit down at Pearl\u2019s', h: [22, 5], days: 3 }]);

/* ============================================================ the small ledger ============================================================ */
/** What things do to the city (fields of cityEffect; kind: the poor quarter or the lamps). Once a day each. */
const CR_EFFECTS = { lentils: { kind: 'poor', trust: 2 }, barber: { kind: 'poor', trust: 2 }, stop: { kind: 'poor', safety: 1, trust: 2, corr: -1 }, sided: { kind: 'poor', trust: -3 }, room: { kind: 'poor', homes: 1, trust: 2 }, dockday: { kind: 'poor', trust: -1 }, meeting: { kind: 'lamps', trust: 3 }, raid: { kind: 'lamps', safety: 1, trust: 2 }, mission: { kind: 'lamps', health: 2 } };
for (const k in CR_KIND) if (CR_KIND[k].eff) CR_EFFECTS['job-' + k] = CR_KIND[k].eff;
/** What an ending does: once in a garden, whoever brought it about. Filled by the case files. */
const CR_AFTER = {};
/** Headlines for the paper (civicNews). */
const CR_NEWS = {};
/** The last card of a case: {title, words: ending -> [lines]} */
const CR_ENDS = {};
/** Small finds for the Seed Wall: [id, case, pic, whose, words]. */
const CR_FINDS = [];
const CR_CASE = Object.freeze({ quay: 'The Quay Steps', list: 'No. 7', hush: 'Hush', sergeant: 'The Sergeant', first: 'Fleetwater First' });
function _crPackets() { const P = {}; for (const [id, , pic, whose, line, tell] of CR_FINDS) P[id] = { id, act: 1, pic, whose: whose || '', line: crQuote(line), tell: (tell || []).map(t => [t[0], crQuote(t[1])]), heavy: true, crime: 1 }; return P; }
function _crFoundWord(k) { const f = CR_FINDS.find(r => r[0] === k); if (!f || !usDark()) return; if (usSceneBusy()) return; gardenToast('You have something: ' + crQuote(f[4]).split('. ')[0].replace(/\.$/, '') + '. It is on the Seed Wall.', { icon: 'pin' }); }
function _crEndCard(k) {
  const c = crCase(k), E = CR_ENDS[k]; if (!c || !c.e || !E || !usDark()) return; if (usSceneBusy() || _usp.card) { setTimeout(() => _crEndCard(k), 2500); return; }
  const L = E[c.e] || []; usCard({ cls: 'cr-endcard', title: CR_CASE[k], body: (el) => { for (const l of L) el.appendChild(_usE('p', 'cr-end', crQuote(l))); }, leaf: true, actions: [{ label: 'Goodnight', primary: true }] });
}
/* sounds these streets need and the vale had none for */
queueMicrotask(() => { try { Object.assign(US_CUES, { thud: [[62, .32, 'sine', .09], [48, .4, 'sine', .06, .04]], whistle: [[2300, .5, 'triangle', .03], [2420, .5, 'triangle', .025, .02], [2300, .7, 'triangle', .026, 1.1]], knock: [0, .24, .48].map(t => [150, .09, 'triangle', .07, t]), glass: [0, .05, .11, .2, .26].map((t, i) => [2600 + (i * 733) % 1500, .16, 'triangle', .018, t]), crowdlow: [[96, 2.4, 'sawtooth', .012], [128, 2.2, 'sawtooth', .01, .3], [84, 2.6, 'sawtooth', .012, .7]], foghorn: [[74, 2.2, 'sine', .06], [74, 2.6, 'sine', .05, 3]], gavel: [[210, .08, 'square', .05], [180, .1, 'square', .04, .4]], heart: [[58, .16, 'sine', .08], [52, .2, 'sine', .06, .26]], tram: [[1180, .3, 'triangle', .02], [1180, .3, 'triangle', .02, .4], [70, 2.4, 'sawtooth', .01, .6]] }); } catch (e) { /* fixed: silence then */ } });
