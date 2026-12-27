/* ============================================================
   THE UNDERSTORY, scenes (1 of 3): the Opening and the first two acts. Words are the writer's, exactly. Spoilers.
   How a scene is written (94-garden-zz-story-3player.js reads it, the first time it is asked for):
     WHO: words             a line.  WHO (how): words   with a manner.  A+B: words   together
     ~ words                what happens, as a caption        " words   a written page (lines in a row are one page)       = words   on black
     @cast who x y pose     stands there (cells from the place)   @pose who pose   @go who x y secs   @off who   @face who x|who
     @cam shot who secs     wide close low hands two up over far fixed   @light hour   @lamp on|off   @snd cue   @wait secs   @water level secs
     @stage name | off      the little theatre                @set flag word
     [ words                a choice; its lines follow        [+ words   something to do that leaves the others there      ]   the choices end
     @laugh secs            the LAUGH button: [ yes ... [ no ... ]          ?if ... ?else ... ?end   only when that is so
   ============================================================ */
const US_SCENES = {};
/** id, {n, title, act, place, who, hour, heavy, back (the painted flats), give (packets), set (flags), act2 (the act it opens), skip}, words() */
function usScene(id, meta, words) { US_SCENES[id] = Object.assign({ id, words, give: [], who: [] }, meta); }

usScene('boat', { n: 0, title: 'Off the Boat', act: 1, place: 'harbour', back: 'harbour', hour: 19.6, who: ['pip', 'cushat', 'marigold', 'bramble', 'perpetua', 'fennick'], give: ['joke', 'heavybag', 'lamp', 'marrow'],
  skip: 'You arrived by boat. The village made you welcome, told you a joke about the old postwoman, and gave you marrow seed. In the night a lamp was lit out in the lake. Everyone came out to look at it, and in the morning nobody mentioned it.',
  skipLight: 'You arrived by boat. The village made you welcome and gave you marrow seed.' }, () => `
@back sea
@snd oars
@black on
PIP (in the dark): Don't stand up.
PIP: No, you can stand up.
PIP: Not now.
@black off
@light 19.3
@cast pip 0 0.4 row
@cam close pip 5
PIP: That's Fleetwater! Isn't it good? It's all like that. It goes up, and then there's more of it.
PIP: You've got Wren's place! With the garden! It's the best one! Nobody's been in it for nine years!
PIP: Not for a reason.
[+ Trail your hand in the water
@snd ripple
~ Rings spread. A small fish kisses your finger and is appalled.
[+ Take an oar
~ The boat turns a full circle.
PIP: That's all right! Now you've seen it from both ends!
]
~ The hat blows off. Pip watches it go with interest.
PIP: That's eleven.
@back harbour
@light 19.5
@snd bell
@off pip
@cast cushat 0 -1.2 cry
@cast bramble -2 -0.6 idle
@cast marigold 1.8 -0.7 idle
@cast thistle 2.9 -0.2 carry
@cast clem -3 -1 idle
@cast len 3.7 -1 idle
@cam wide cushat 3
CUSHAT: Hear it! Hear it! The news, and all of it, and in order!
CUSHAT: LOST: one hat. Pip's.
CUSHAT: FOUND: ten hats. Pip's.
CUSHAT: The marrow in the post office window is NOT to be touched. This means Bramble.
BRAMBLE: I was measuring it.
CUSHAT: This means measuring.
CUSHAT: The brook remains where it moved to.
ALL (cheerfully, not looking up, as people say amen): Where it moved to.
CUSHAT: And ARRIVING, on the evening tide, by way of Pip, and still, I see, dry, which is a parish record...
@cam close cushat 2.5
~ He looks at you for the first time. It is a lovely look. He says your name, correctly, and then each friend's, correctly.
CUSHAT: Welcome to Fleetwater, my dears! Population: enough. Weather: some. Crime: Marigold's prices.
MARIGOLD: I heard that.
CUSHAT: She hears them, you see, she just doesn't lower them.
@snd laughs
~ Thistle puts a bowl of soup into your hands without asking.
@back quay
@cam low perpetua 4
@cast perpetua -4 0.3 idle
@go perpetua -0.4 0.3 9
@snd strap
~ The crowd parts, slowly, because what is coming through it is slow. She takes nine seconds to cross two metres. Nobody helps. Somebody coughs.
PERPETUA: Post.
~ She gives you a letter with your name on it, in green ink.
PERPETUA: It was on time when I left.
[ Thank her
[ "When did you leave?"
]
PERPETUA: One does not like to dwell.
~ She shifts the strap. It has worn a groove in her shell.
PERPETUA: It is a heavy bag. Even empty. I have never understood it.
MARIGOLD: You're carrying it wrong, my love.
LEN: It's the damp gets in the leather.
BRAMBLE: It is exactly the regulation weight.
PERPETUA: I have mentioned it.
?dark
@cast tuck 1.1 0.9 idle
@cast nib 0.6 1 idle
TUCK: She's been doing it for ever. Who was it before you, Perpetua?
@wait 1.2
CUSHAT: Oh, the last one! Well! She retired...
NIB+TUCK+LEN: Or stopped...
ALL: HARD TO TELL WITH SLUGS!
@snd laugh
@pose all laugh
@laugh 5
[ yes
@me laugh
~ Your character does, head back; somebody claps you on the shoulder.
CUSHAT: Oh, they'll do.
[ no
CUSHAT: Never mind, my dear. It grows on you. Like Bramble.
]
@snd laughstop
@pose all idle
@wait 3
~ The laugh stops all together, very neatly, like a drawer. Then Perpetua laughs. One beat late, politely.
PERPETUA: Ha.
~ She looks round at them.
PERPETUA: I believe that is what happened.
?end
@back street
@place green
@clear
@light 19.9
@cam up here 5
~ You walk. They walk with you, thinning out as people reach their own doors.
[+ Stop at the bandstand
~ Clem conducts six people in a waltz. It stops in the middle of a bar. He taps his stick. They start again from the top.
[+ Look in the post office window
~ It is a very good marrow. There is no card.
QUINCE: Here. Marrow seed. Everybody grows one. Don't ask, it's traditional.
QUINCE: You can ask. I'll only make something up.
[+ Help Fennick light a lamp
@snd lampon
FENNICK: Seven. Thank you. Mind the ladder, she's shy.
[+ Read the small sign on the hedge
" NO NEED
]
@place gate
@back mere
@clear
@light 20.1
@snd blackbird
@cam over lamp-19 8
~ The Mere. All of it, at once. A mile of water the colour of the inside of a shell.
@wait 3
@cast cushat 1 0.4 idle
CUSHAT (quietly; he means it): There. I never get tired of it. I've had it forty years and I never once got tired of it.
~ And out in the middle of all that, standing in the lake up to its neck, a street lamp.
[ "Is that a lamp post?"
CUSHAT: Ah! Yes. Planning error. We did light it, once. The fish complained.
]
~ He tips his hat, and goes home, and his walk really is very funny.
@off cushat
@place garden
@back garden
@light 20.6
@cam wide here 3
~ A kettle has been filled. There is a loaf. A chair by each window, and every chair faces the lake.
[ Open the letter
]
" To whoever has the garden now.
" There are tools in the shed and a frog in the pool. The end bed grows badly; do not take it personally.
" I kept the front of it for forty-one years, and somebody had to face the water. I should be so glad if it were you.
" Put something in tonight, before you go to bed. It is bad luck not to. I have just made that up, but I should do it anyway.
" Yours, W.
[ Plant the marrow seed
]
@me dig
@snd tune
~ The earth is dark and takes it kindly.
@wait 3
@place gate
@back mere
@light 22
FENNICK: ...seventeen. Eighteen. That's them all in bed.
@cam over lamp-19 9
~ Eighteen lights lie along the edge of the lake, and eighteen under them.
@wait 2
@lamp on
@wait 4
?dark
~ It is lit.
@snd latch
@back steps
@cast bramble -2.4 -0.4 idle
@cast marigold -0.9 -0.6 idle
@cast clem 0.9 -0.5 idle
@cast cushat 2.6 -1 idle
@cam wide marigold 5
~ They have come out on their steps. All of them, in nightshirts, in curlers, Bramble in a nightcap with a tassel, Marigold holding a rolling pin, Clem with a toothbrush in his mouth.
~ Nobody is looking at anybody. They are all looking at the lamp.
[+ Look at the lamp
@cam over lamp-19 3
~ A steady, small, yellow light, a long way from any path, with its feet in the water.
[+ Look at them
@cam close cushat 3
~ Cushat is on the balcony of the Lake Hall with his hand flat on the rail.
[+ Wave
~ Marigold lifts the rolling pin, a little, out of manners. She does not take her eyes off the water.
]
@lamp off
@cam over lamp-19 2
~ The lamp goes out. Not blown: turned down, carefully, by somebody.
@wait 3
@clear
@snd doors
@black on
= THE YEAR THE BROOK MOVED
@black off
?else
~ The nineteenth light turns out to be glow-worms round a post, and everybody comes out in their nightcaps to enjoy them.
@wait 3
@lamp off
?end
@place garden
@back garden
@light 7.2
@snd morning
@cam wide here 2
~ Sun, bees, birds. A green hook of marrow is already out of the ground.
CUSHAT (off): Hear it, hear it! A quiet night!
ALL (off, from kitchens, over toast): A quiet night!
`);

usScene('stroke', { n: 1, title: 'One Stroke', act: 1, place: 'stone', back: 'chapel', hour: 18.6, who: ['noll', 'tam'], give: ['tomas', 'thirdoct', 'onestroke'], act2: 2,
  skip: 'Noll went to carve the drowned boy\u2019s name on the stone. He cut one straight stroke, and stopped, and went home.' }, () => `
@light 18.4
@cast tam 1.3 0 half
@cast noll -4 1 idle
@cam wide here 3
@go noll -0.7 0.2 6
~ He has not been here in forty years; he checks each step as if the ground might be let to someone else.
NOLL: It's smaller than I had it.
@pose noll kneel
~ He kneels, which takes a while. Unrolls three chisels.
NOLL: My sister's lad. Tomas. You'll have done the walk. Three coins.
NOLL: They want it cut for the fair. Brose has ordered bunting.
TAM: Bunting.
[ Hold the lantern
]
@me lantern
@cam hands noll 3
NOLL: T, O, M, A, S. My hands still know how.
@pose noll carve
@snd chisel
@wait 3
~ He cuts one straight downward stroke, the height of a thumb. He blows the dust off.
~ The chisel goes to where the crossbar of the T should be, and waits there.
@snd woodpigeon
@pose noll kneel
@wait 5
NOLL: That'll do.
[ "It isn't finished."
NOLL: No.
[ Say nothing
]
~ He rolls up the chisels. Tam and he look at one another over the stone, and it is like watching two people lift something.
TAM: It's straight.
NOLL: Ta.
@off tam
@go noll -4 1 5
@cam hands here 4
@light 19.6
@wait 4
`);

usScene('wheel', { n: 2, title: 'Everybody Came Down to Hear It', act: 2, place: 'mill', back: 'mill', hour: 10, who: ['pip', 'bramble', 'marigold', 'clem', 'cushat', 'noll', 'nib', 'tuck'], give: ['tidemark'], water: 1,
  skip: 'You mended the mill and the whole vale came to hear the wheel turn. As it turned, the lake dropped by a hand, and people stopped enjoying themselves.' }, () => `
@light 10
@cam close here 3
[ Pull the bar
]
@me pull
@snd wheel
@shake
@cam turning here 6
@wait 3
@cast pip -1 0.3 cheer
@cast bramble 0.2 -0.3 idle
@cast marigold 1.4 0 idle
@cast clem 2.4 -0.4 idle
@cast nib -2.2 0.2 idle
@cast tuck -2.8 0.4 idle
@cam wide here 3
PIP: Can you hear it? It's like somebody humming in the next room!
BRAMBLE: I have drawn this mill for years with the wheel turning. As a hope. I can stop rubbing out the note that says so.
CLEM (hand up, listening): B flat.
@cast cushat 0.9 0.8 idle
CUSHAT: They said it couldn't be done! I said it couldn't be done. I said it twice, and they did it between.
@snd laughs
@cam over mere 5
@water 1 40
~ The water is going down. Only a hand's breadth, but all the way round, a dark wet line like the ring in a bath.
~ One at a time people stop chewing.
TUCK: It's gone down.
NIB: It's gone down. There's a gate.
MARIGOLD: There's no call to go pointing at it.
@cam close cushat 3
~ Cushat has stopped mid-gesture with a slice of cake in his hand. He looks at it as if somebody had handed it to him in the street. Then he laughs.
CUSHAT: Well! Somebody's pulled the plug!
@snd laugh
@pose all laugh
@wait 2.5
@pose all idle
@clear
@place pier
@cast noll 0 1 sit
@cam wide noll 5
~ The pier. Noll, alone, with his back to the wheel. His shoulders are up round his ears.
@cam over lamp-19 5
@wait 3
`);

usScene('nothim', { n: 3, title: 'Not Him', act: 2, place: 'stone', back: 'chapel', hour: 21.8, rain: 1, who: ['tam'], give: ['nothim'], act2: 3,
  skip: 'There was never a drowned boy. Tam buried a woman under that stone, at night, forty years ago, and will not say who.' }, () => `
@light 21.8
@snd rain
@cast tam 0.6 -0.2 sit
@cam two tam 3
~ Tam is out in the rain with nothing to dig. A row of worms in a tin, "for company".
TAM: You've been counting on your fingers. Seen you. In the post office.
[ Put the jumper on the step
]
" Class 14. Infant's Garment. SECOND.
TAM: Second. Quince's mother got first. There was talk.
TAM: That was the August. After.
[ "After what?"
[ Just sit
]
~ Rain. A drip lands in the tin; a worm is pleased.
TAM: People are kind. They come up here. Leave a bird. Leave a bit of cake. Look at me. Poor Tam, had to dig for a little lad.
TAM: Forty years people have been sad at me about the wrong person.
[ "Who is under the stone, Tam?"
]
@cam close tam 4
TAM: Not him.
TAM: Never was a him.
@snd rainhard
@wait 5
~ Tam puts a claw flat on the ground, the way you would quieten a horse.
TAM: It was a little stone. That's all. Only one we could lift.
TAM: She's six foot down. I do it proper. People think I skimped.
@cam close me 4
@wait 2.5
[ "She."
]
TAM: Don't talk about it. So I'm not.
TAM: You'd be about the only one ever asked, though.
@off tam
@cam hands stone 5
@light 22.4
~ As you go, one low sweep of light over the stone: one upright stroke.
@wait 3
`);
