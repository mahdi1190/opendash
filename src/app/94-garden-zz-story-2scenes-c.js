/* THE UNDERSTORY, scenes (3 of 3): from the toast to the Naming. Words are the writer's, exactly. How to read: 94-garden-zz-story-2scenes-a.js. */
usScene('toast', { n: 10, title: 'Toast', act: 4, heavy: 1, place: 'landoffice', back: 'office', hour: 8.4, who: ['avens', 'bramble'], ask: 'bramble', give: ['avens', 'inkmap'], set: { toast: 'private' },
  skip: 'Avens Bramble was the third letter. Ambrose Cushat raped her, the winter before, and when she told her brother he did not want to hear it. He has now said so. She did not forgive him, but she stayed for breakfast.' }, () => `
@light 8.4
@cast avens -0.9 0 sit
@cast bramble 0.9 0 sit
@cam fixed here 1
@prop toast
AVENS: You've got the mill two degrees out.
BRAMBLE: I have not.
AVENS: You've drawn it where you'd like it.
~ For a moment they are both extremely happy.
~ She lays an old map on the table. Their father's hand. The lane goes across the meadow in good brown ink, with a tiny lamp. She lays his beside it. In the corner, a hole: he has rubbed right through.
BRAMBLE: The brook moved.
AVENS: Bram.
AVENS: I told you on a Tuesday. It was February, and you'd let the fire go out.
!AVENS: I said Ambrose Cushat raped me. I used the word, I'd been practising it. And you said...
?fewer
AVENS: And you said...
?end
BRAMBLE: Avie...
AVENS: You said, "Brose? He was making you laugh."
@snd clock
@wait 3
AVENS: I wasn't laughing. That's how you tell.
BRAMBLE: He was my friend.
AVENS: Yes. That's why it was you I told.
~ He reaches for something to correct. A pencil. The angle of a plate. There is nothing on the table that is wrong but him.
BRAMBLE: I have told everybody for forty years that you sold the maps.
AVENS: I did sell the maps.
BRAMBLE: I said I would never forgive you. I had it put on record.
AVENS: I know. I get your Christmas cards. You sign them "in full".
~ She takes a small folded paper out of her coat, and keeps it shut under her hand.
AVENS: There's a thing I want you to say. I've written it down, so I'll know it if I hear it. I'm not going to tell you what it is.
@sit 30
BRAMBLE: I heard you.
BRAMBLE: I heard you the first time. I understood it perfectly well. I just preferred the other thing.
~ She opens the paper, reads it, folds it up again.
AVENS: Near enough. Yours is better. Don't let it go to your head.
~ She has some toast.
@cam over lamp-19 6
AVENS: One metre five at the lamp. I said so.
@wait 2
`);

usScene('cake', { n: 11, title: 'There Is Cake', act: 4, heavy: 1, place: 'hall', back: 'hall', hour: 19.5, who: ['cushat', 'thistle', 'marigold', 'clem'], ask: 'thistle', give: ['deathbed', 'outlatch', 'latch'], set: { latch: 'herself' }, act2: 5,
  skip: 'Cushat told everyone it was the dead Reeve who opened the Hatch, and that he had confessed on his deathbed. Betony Thistle told a full bakery that this was impossible, because she had shut her husband in to die and there was nobody there to hear him.' }, () => `
@light 19.5
@cast cushat 0 -0.8 idle
@cast marigold 1.7 -0.4 carry
@cast clem -1.8 -0.4 idle
@cast thistle 3 0.6 sit
@cam wide here 3
CUSHAT: My dears. One has carried something for forty years, and I think these good people have earned it.
CUSHAT: It was Harl Garrow. He took the key from me that noon. He told me himself, at the end. I had his hand in mine. He said, "Ambrose, I drowned that poor woman."
CUSHAT: I ought to have spoken. I thought of Betony. One does.
~ You can feel the room put down its shopping. He would. He was a brute. And he's dead! So there.
[ Take the cake
[ Not just now
]
@cam close thistle 5
~ Thistle, at the end of the third row, bowl in her lap, looking at her own hands with mild interest. She gets up, thanks Marigold for the cake, wraps it in a napkin, and goes.
@clear
@place oak
@back oak
@light 0
@cam wide here 3
~ The Oak is dark. It has never been dark. The frogs are all sitting on the bench.
" Gone up to look at a door. Daylight, please, dear. T.
@place oldhouse
@back oldhouse
@light 6.6
@cast thistle 0 0 sit
@cam two thistle 5
THISTLE: Good view, isn't it. He liked to see everybody.
THISTLE: He was no company at the end, dear. He was on the cellar stairs. He'd had a drink, and he fell, and he called me.
THISTLE: I was here. Where you are. I'd the soup pot in my hand.
@pose thistle idle
~ She stands up and shows you, since you may as well see it. A low door, and a latch on the outside. She lifts it with one finger. She lets it drop.
@snd click
@wait 3
THISTLE: So nobody held his hand. I'd have had to let them in.
THISTLE: People leave that out, when they tell it. They say, she walked out in the snow, poor love. They leave the latch out, to be kind. I'd like it left in.
THISTLE: He'd had me nine years. I'm not sorry he's dead. I'm sorry I know how long it took.
[ Just sit
@wait 3
[ "You don't have to tell them."
]
THISTLE: No. But Ambrose does know that I won't, you see. He's been counting on it. He came to tea every week for forty years to see if I still wouldn't.
THISTLE: Isbel used to knock at that house when there was no letter. Only so he'd know that people did.
THISTLE: Would you walk down with me? I'd like to buy a loaf.
@clear
@place bakery
@back bakery
@light 9
@cast marigold 0 -0.9 idle
@cast cushat 0.4 0.4 idle
@cast thistle -0.5 0 idle
@cam two marigold 3
?spread
THISTLE: You'll have heard a version, dears. Here's the right one.
?end
MARIGOLD: Morning, my love! What can I get you?
THISTLE: Small brown, please, dear. He didn't tell Ambrose anything.
MARIGOLD: ...Sliced?
THISTLE: Harl. He fell on the cellar steps, and I put the latch down on him and I left. He was two days. There was nobody with him. Ambrose came in the March and found the latch, and he wrote down chest.
THISTLE: So he can't have said it. You see. I'd have heard. I was the other side of the door.
THISTLE: No, not sliced.
@snd bun
~ Nobody breathes. A bun rolls off the counter, along the floor, out of the door, and down Hall Street.
@cam close cushat 6
@wait 4
~ It takes him a long time to turn round.
CUSHAT: Betony, my dear. You're not well.
THISTLE: I'm very well, Ambrose. I've had cake.
~ She counts out her coins. Marigold pushes them back over the counter. Thistle pushes them back again.
`);

usScene('bag', { n: 12, title: 'It Is a Heavy Bag', act: 5, place: 'postoffice', back: 'postoffice', hour: 20, who: ['perpetua'], give: ['bagletters'], set: { bag: 'writers' },
  skip: 'The letters were never lost. Isbel had sewn them into the bottom of Perpetua\u2019s satchel, with a note to say she had not left. Perpetua has been telling everyone for forty years that it was heavy.' }, () => `
@light 20
@cast perpetua 0.5 0 idle
@cam two perpetua 3
~ She hangs up the old one, as she does every evening, and the hook complains.
PERPETUA: It is a heavy bag.
PERPETUA: Even empty.
[ "Yes. It is."
]
@wait 2.5
PERPETUA: I beg your pardon?
[ "It is heavy. Can I see?"
]
PERPETUA: ...Nobody has ever said yes.
@cam hands perpetua 4
~ It is heavy. You turn it over. The stitching on the bottom is neat and small and brown. In one corner, for about the width of a hand, the thread is green.
PERPETUA: That is not my stitch.
PERPETUA: That is a dreadful stitch. She never would use a thimble.
@snd thread
@wait 3
~ Out on to the counter, dry as the day they were written: five letters, sealed. To the Clerk of Assize. And one, folded small, with no envelope: P.
[ Go and look at the marrow
]
@back window
@cam close marrow 4
@snd paper
@wait 2
" Perpetua,
" If you are reading this I'm late, and you know how I feel about late.
" Take the five to the Clerk on Thursday. Go by the top road, not the lane. Don't let anybody be charming at you.
" There is a pie. I have had some of it.
" You will think I have gone off. I've watched you think it when I'm ten minutes over. I have not gone off. I have never once gone off. I would want it in writing, so here.
" Your
" Isbel
" P.S. The bag is heavy because I have sewn this in it. Don't say anything.
@snd lampon
@wait 4
@back postoffice
@cam close perpetua 4
PERPETUA: Well.
PERPETUA: I said it every day.
@pose perpetua laugh
~ Something happens that nobody in the vale has ever heard. It begins as "Ha." It is on time. She laughs till she has to hold the counter.
@wait 2
PERPETUA: Thursday. It is addressed for Thursday.
PERPETUA: Then they are late. Get your coat.
`);

usScene('four', { n: 13, title: 'Four Minutes', act: 5, place: 'lane', back: 'lane', hour: 17.75, who: ['perpetua', 'nib', 'tuck', 'noll', 'cushat', 'marigold', 'coot'], give: ['handle', 'fourminutes'], live: 1,
  skip: 'Perpetua walked the lane by lamplight. Cushat told the hoglets it was clear and they opened the Hatch. Noll ran from the mill with a handle he had kept for thirty-nine years, and shut it in time. Cushat was standing there with the other one under his coat.',
  skipLight: 'Perpetua walked home along the lane by lamplight, and everyone came out to meet her.' }, () => `
@light 18.4
@place lamp-19
@cast perpetua -1.2 0.4 idle
@cam wide lamp-19 5
@snd skylark
PERPETUA: Only to the lamp and back. I should like to have done it.
[ Light it
]
@lamp on
@snd lampon
FENNICK: Nineteen.
PERPETUA: That is what it is for. It means somebody is on the road.
@place hatch
@back hatch
@cast nib -0.7 0.2 idle
@cast tuck 0.6 0 idle
@cast cushat -3.6 0.6 idle
@go cushat -1.7 0.5 4
@cam two tuck 4
CUSHAT: Don't let me hold you up, my dears! Lane's clear. I've looked.
NIB: It says to ring the mill first.
TUCK: He says it's clear.
CUSHAT: I did this for eleven years. Six o'clock is six o'clock.
@pose tuck pull
@snd hatch
~ He lifts the handle off its square as he used to, without thinking, and it goes under his coat.
@cam over lamp-19 6
~ He is looking straight at the lamp. It is perfectly clear. It could not be clearer.
@fourminutes
@place hatch
@back hatch
@cast noll 0 0 pull
@cam two noll 3
@snd iron
~ Noll gets there. He is seventy-four and grey in the face. He goes past Cushat as if he were a post.
~ Four hands on the wheel, then six, then whoever has come. The roar thins. It stops.
@water 1 2
@place lamp-19
@back lane
@cast perpetua -0.6 0.3 idle
@cam wide lamp-19 5
@wait 3
~ Water to Perpetua's collar, to your waist, and still. The lamp stands up out of it, lit. Skylarks have stopped. Then one starts again.
@snd skylark
NOLL (hands on knees): Three minutes fifty.
NOLL: I always thought it could be done.
@place hatch
@back bank
@cast cushat 0.4 0 idle
@cast marigold -1.4 0.2 idle
@cast bramble -2.3 0 idle
@cast clem 2 0.1 idle
@cast len 2.8 0 idle
@cam wide cushat 5
~ Everyone is facing the lamp, as on the first night. Then, for the first time, they turn and look at him.
~ It has slipped down out of the plum coat: the end of an iron handle.
@face all cushat
@cam close cushat 4
MARIGOLD: What's that you've got there, Brose?
@wait 3
~ He looks down at it as if it might be funny.
@place posthouse
@back wall
@clear
@cast perpetua 0 0 idle
@cast coot 1.6 -0.4 idle
@cam two perpetua 3
~ Perpetua has reached the gate. She is soaked. She shakes out one eye, then the other.
PERPETUA: Dreadful. I see why she complained.
PERPETUA: What is the time?
COOT (watch in hand, in tears, with no change of expression): Six minutes past.
PERPETUA: Then I am late. Good.
@water 3 20
`);

usScene('naming', { n: 14, title: 'The Naming', act: 5, place: 'green', back: 'green', hour: 12, who: ['cushat', 'quince', 'avens', 'thistle', 'perpetua', 'bramble', 'clem', 'noll', 'tam'], give: ['named'], ends: 1,
  skip: 'At the fair Cushat told his joke again, and nobody laughed. Noll finished the stone. The first letter had been there since your first weeks. It says ISBEL MARROW, POST.' }, () => `
@light 12
@cast clem -3.2 0 sit
@cast marigold 2.6 0.2 idle
@cast len 3.4 0.1 idle
@cast fennick -2.3 0.4 idle
@cam wide here 4
?end4
" TOMAS
~ TOMAS is cut in good lettering and there is a tea. The garden is glorious. The water comes back up.
" LETTERS, five. Unposted. Somebody's sweethearts.
@cast perpetua -0.6 0.5 idle
~ And every morning Perpetua goes by and mentions that her bag is lighter. She has never understood it.
?else
~ The fair is up, because nobody knew how to take it down. Bunting: TOMAS. Everybody knows, and nobody has said anything, and they are holding toffee apples.
@cast cushat 0 -1 idle
@snd bell
CUSHAT: Hear it. Hear it.
CUSHAT: The news. And all of it.
~ He has the long paper. He looks at it for some time.
?end1
@cast perpetua -3 0.8 idle
@go perpetua 2.4 0.8 16
@cam low perpetua 4
~ Perpetua goes by with the bag on, at the front of a small crowd, on the way to the Pass.
PERPETUA: Post. It is going now.
~ It takes her a long time to cross the green. No one looks away.
@wait 6
?end
?end2
@cast quince 0.9 -0.8 idle
QUINCE: Budge up, Ambrose.
~ He budges up. She reads her first line.
" My name is Lettice Quince, I am twenty-six, I keep the top orchard, and I should like it written down that I was asked to hush.
@cast avens 1.7 -0.6 idle
~ Then Avens. Then Betony.
@cast thistle 2.5 -0.4 idle
THISTLE: I'll be brief, dears, I've something on the hob.
@cast noll -1.4 -0.6 idle
~ Then Noll reads for Wren.
?public
@cast bramble -2 -0.2 idle
~ Bramble has brought a chair, stands on it, and says one sentence to the whole green.
?end
@snd bunting
~ The sound goes softly under the wind in the bunting. It takes nineteen minutes.
@wait 5
?end
?end3
@cast quince 1 -0.4 idle
@cast thistle 1.7 -0.3 idle
@cast avens 2.4 -0.2 idle
@cast perpetua 0.4 -0.6 idle
@cam close perpetua 4
~ Quince, Betony and Avens walk up to the Step, and Perpetua says it to him in his ear. We do not hear. It is short.
PERPETUA: Isbel Marrow did not steal anything, and she did not go off. She died on Post Lane on the third of October. I am told that some of you knew. That is all that you are being told.
?end
@cam close cushat 5
@wait 3
~ There is then a quiet, and it goes on, and nobody knows whose it is.
CUSHAT: Well! She either retired...
@laugh dead
CUSHAT: Or...
@wait 7
~ He looks from face to face; for each of them there is a tiny movement, as if a hand had been held out and they had put theirs in their pockets. Last of all he looks at you.
CUSHAT (very low, not in any voice we have heard): ...It was a good joke.
@cast perpetua -1 0.4 idle
PERPETUA: I did not know it was one.
@snd belldown
@go cushat 5 1.4 9
~ He puts the bell down on the Step. It rolls, and clanks once, and is still. He walks home across the green. His walk is just a walk.
@wait 3
@cam close clem 3
CLEM: From where we stopped.
@snd tunewhole
@wait 7
@clear
@place chapel
@back chapel
@light 18.8
@cast noll -0.7 0.2 kneel
@cast tam 0.9 -0.4 idle
@cam hands noll 5
NOLL: Saves me starting.
@pose noll carve
@snd chisel
@wait 4
~ S. B. E. L.
@cam wide here 6
~ Tam is standing at the head of it with their hat off, looking like somebody whose work has at last been signed for.
@wait 3
@clear
@place gate
@back mere
@light 21.6
@lamp on
@cam over lamp-19 7
~ Down the shore the lamps come on: not one lamplighter, but eighteen people, each at their own post. Out on the lane, nineteen.
@snd latch
@back steps
@cast bramble -2.4 -0.4 idle
@cast marigold -0.9 -0.6 idle
@cast clem 0.9 -0.5 idle
@cam wide here 4
~ They come out on their steps and look at it. Then somebody says something to the person next to them.
@snd talking
@cam up here 9
~ You cannot make out any words. It is just the sound of a great many people, talking.
@wait 5
?end
@credits
`);

/* ---------- the five letters, by hand (Act 5): each its own short door. The words at each door are in LINES. ---------- */
const US_DOORS5 = Object.freeze([
  { id: 'quince', who: 'quince', from: 'Quince', place: 'orchard' }, { id: 'thistle', who: 'thistle', from: 'Betony', place: 'oak' }, { id: 'avens', who: 'avens', from: 'Avens', place: 'landoffice' },
  { id: 'wren', who: 'noll', from: 'Wren', place: 'pier' }, { id: 'isbel', who: 'perpetua', from: 'Isbel', place: 'postoffice' },
]);
