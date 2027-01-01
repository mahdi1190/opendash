/* ============================================================
   WHAT LOOKS USABLE, IS: the common things of streets, yards, shores and fields that only stood there. Rows as in 94-garden-zz-7act-5play.js and 94-garden-zz-7act-6pair.js:
     kind | words | sound | secs | the line in your journal        kind | words for the second place | the line | what a villager says as they join you
   '*' before a kind: one that stands everywhere. It is offered only right beside it, and gives way to whatever else is there (Enter); a click does it from anywhere.
   Where the feet go and which pose: src/vale3d/79f-use-more.js. By kind only.
   ============================================================ */
const GARDEN_MORE_ROWS = Object.freeze(`
*gas-lamp|Lean on the lamp post|pat|6|Leaned on a lamp post as if waiting for somebody. After a while I was.
*promenade-lamp|Lean on the lamp post|pat|6|Leaned on a lamp on the promenade and looked like a postcard.
*litter-bin|Look in the bin|gate|2.6|Looked in the bin. Somebody had thrown away one good glove.
*quay-bollard|Sit on the bollard|pat|6|Sat on a bollard. Every sailor in every painting is sitting on this bollard.
*planter-tub|Smell the flowers|grass|3|Smelt the flowers in a tub. Somebody waters them at night. Nobody knows who.
*urn|Look in the urn|drag|2.6|Looked in an urn. Rain, two leaves, and a sense of being looked at from below.
*street-clock|Set your watch by it|tick|2.6|Set my watch by the street clock. The two faces do not agree. I chose the kinder one.
*finger-post|Read the signpost|tick|2.8|Read all the arms of the signpost. One of them has been turned round, and recently.
*lifebuoy-post|Check the ring|drag|2.6|Checked the life ring. It is on a slip knot now. It was not before.
*poster-column|Read the posters|path|4|Read the posters right round the column and arrived back at the beginning, older.
tavern-table|Sit down at the table|wood|6|Sat down at the long table. It is carved all over with names, and one apology.
cafe-set|Have a cup outside|wood|6|Had a cup of coffee outside, in a coat, on principle.
horse-trough|Splash your face|water|3|Splashed my face in the horse trough. BE KIND TO THE HORSE, it says. I was.
wind-chimes|Set them ringing|bell|3.5|Set the chimes ringing. One of them is a bone. It is the one in tune.
beach-hut|Try the hut door|door|2.6|Tried a beach hut. Locked. Somebody inside said “occupied”, in February.
crates-parcels|Shake a parcel|pat|2.6|Shook a parcel. It shook back.
crates-fruit|Take a plum|pat|2.6|Took a plum and left a button.
crates-cheese|Knock on a cheese|pat|2.6|Knocked on a cheese, like people who know about cheese. Nobody was in.
crates-fish|Look in the crates|water|2.6|Looked at the fish. They had all been caught looking surprised.
crates-vegetables|Weigh up a turnip|pat|2.6|Weighed up a turnip. It did the same to me.
crates-flowers|Smell the flowers|grass|3|Put my whole face in a crate of flowers. There was a bee with the same idea.
crates-toys|Wind something up|tick|3|Wound up a tin bear from the crate. It walked off the edge with great confidence.
crates-books|Read a page|path|4|Read a page standing up. It was the last one. He did it.
baskets|Look in the baskets|wood|2.6|Looked in the baskets. Inside the last one was a smaller basket.
yard-sacks|Lift a sack|strain|3|Lifted a sack and put it down again one inch to the left. That is farming.
log-pile|Pick out a log|wood|2.8|Pulled a log from the bottom of the pile. Everybody knows not to.
haystack|Burrow into the hay|grass|4|Got right into the haystack. There is a needle. I have it in my knee.
chopping-block|Split a log|strike|3|Split a log in one. Nobody saw. I split another, in nine.
beehive|Listen to the hive|tick|4|Put an ear to the hive. They stopped. Then they started again, about me.
bee-skep|Listen to the bees|tick|4|Listened at the straw hive. It is the sound of a very small town.
maypole|Dance round the pole|swing|8|Danced round the maypole alone, out of season, and tied myself to it.
grave|Read the stone|path|4|Read the stone. “Back soon,” it says.
standing-stone|Lay a hand on it|pat|4|Laid a hand on the old stone. It was warm on the side away from the sun.
cairn-small|Add a stone|strike|2.6|Put my stone on the heap. It is the best one. I moved it twice.
sundial|Tell the time by it|tick|3|Told the time by the sundial. It is only ever wrong at night.
old-anchor|Try to lift it|strain|3.5|Tried to lift the anchor. It has not been lifted since it was put down, and it knows.
net-poles|Mend a hole in the net|drag|4|Mended a hole in the net. There is now a knot with a hole either side of it.
lobster-pots|Look in the pots|wood|2.6|Looked in the lobster pots. One lobster, reading the situation.
rope-coil|Coil the rope|drag|3|Coiled the rope properly, left over right. It had been right over left. Somebody will mind.
bug-hotel|See who is in|tick|3|Looked in at the bug hotel. Full, except the top floor. There was talk of a wasp.
mushroom-ring|Step into the ring|grass|5|Stepped into the ring of mushrooms. Nothing happened, twice.
shell-heap|Choose a shell|sand|2.6|Chose a shell. It did not sound of the sea. It sounded of a kitchen.
`.trim().split('\n').map(l => { const [k, verb, sound, secs, first] = l.split('|'), many = k[0] === '*', kind = many ? k.slice(1) : k; return Object.freeze({ kind, verb, sound, ms: Math.round(Number(secs) * 1000), first, many }); }));
const GARDEN_MORE_PAIRS = Object.freeze(`
gas-lamp|Lean on the other side|Two of us under one lamp post, back to back, not saying what we were there for.|I’ll take this side. It’s the side with the draught, but I’ll take it.
tavern-table|Sit down across from them|Sat across the long table from somebody until the candle was a good deal shorter.|Is this anybody’s seat? It is now.
cafe-set|Have a cup with them|Had a cup with somebody, standing, since they had the good chair.|I won’t sit, thank you. I sat in one of those last year.
horse-trough|Splash them|Splashed somebody at the horse trough. It escalated.|You’ve missed a bit. Allow me.
wind-chimes|Ring the low ones|Rang the chimes, four hands. The neighbours opened a window, and then closed it.|Leave me the low ones. I’m in that sort of mood.
haystack|Throw hay at them|Threw hay at somebody until neither of us could be told from the haystack.|Stay in there. I’ve only just got my arm warm.
chopping-block|Stack what they split|Stacked what somebody else split. It is a good pile. We both stood back to look at it.|You hit, I’ll carry. I’ve only the one thumb I’m fond of.
maypole|Take the other ribbon|Danced round the maypole with company. Over, under, sorry, over.|Over and under. Or under and over. We’ll know when it goes wrong.
standing-stone|Lay a hand on the other side|Had a hand each on the old stone. We both felt it. We have agreed not to talk about it.|My gran said never to do this with two. She never said why.
old-anchor|Take the other end|Lifted the anchor between us, a whole hand’s breadth. The sea went quiet.|On three. Not on three, after three. Why does nobody ask?
mushroom-ring|Step in beside them|Stood in the ring with somebody. When we stepped out it was the same day, as far as we can tell.|Is there room? They say you come out a year later. I’ve nothing on.
`.trim().split('\n').map(l => { const [kind, verb, first, say] = l.split('|'); return Object.freeze({ kind, verb, first, say }); }));
for (const r of GARDEN_MORE_ROWS) if (!GARDEN_PLAY.has(r.kind)) { GARDEN_PLAY.set(r.kind, r); GARDEN_ACTS['p-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: r.ms, sound: r.sound, first: r.first, play: r.kind, wire: 'look', enter: {} }); }
for (const r of GARDEN_MORE_PAIRS) { const P = GARDEN_PLAY.get(r.kind); if (!P || GARDEN_PAIR.has(r.kind)) continue; GARDEN_PAIR.set(r.kind, r); GARDEN_ACTS['p2-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: P.ms, sound: P.sound, first: r.first, play: r.kind, two: 1, wire: 'look', enter: {} }); }
/** What stands everywhere is offered right beside it only, and last. */
if (typeof gardenPlayActRows === 'function') {
  const f = gardenPlayActRows; gardenPlayActRows = function (px, py) {   // eslint-disable-line no-func-assign
    const L = f(px, py); let n = 0; for (const r of L) { const P = GARDEN_PLAY.get(r.kind); if (P && P.many) { n++; r.spare = 1; r.pri = -.5; } }
    return n ? L.filter(r => !r.spare || r.pair && r.act[1] === '2' || Math.min(Math.hypot(r.stand.x - px, (r.stand.y - py) * RIDE_ZS), Math.hypot(r.x - px, (r.y - py) * RIDE_ZS)) < .8) : L;
  };
}
