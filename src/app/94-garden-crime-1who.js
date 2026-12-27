/* ============================================================
   THE CITY AFTER DARK, 1: WHO. The people: what they look like, where they are at each hour (by USE, never by place), what they can be asked.
     crFolk(id, {name, age, marrish, look, plan, home, job}, words)
   plan: 'hour use[#n][@dx,dy] pose; ...'   from that hour on; '-' = at home with the door shut.
   words: a heading, then its lines, one to a line.
     stranger known trusted cold     what they say, by how things stand between you (and !few: skipped by whoever asked for few details)
     rise fall                       their quarter does better, or worse
     when <need>                     only then (94-garden-crime-0rules.js crNeed), and before anything else that is not new
     ask <the words you use> [| need]   something you can ask; each line after it is said in turn, once a day
     do <the words> | id [| need]    something you can do for them (CR_KIND in 3street)
   Everybody here is a grown person. The Marrish are a people made up for this city: marsh folk, put out of the marsh by a drainage company.
   ============================================================ */
const CR_FOLK = {};
function crFolk(id, o, words) { CR_FOLK[id] = Object.assign({ id, words, sp: 'person' }, o); }
const _crRead = new Map();
/** The words of one person, cut up once: {say: [{need, terms, s, i}], ask: [{label, need, lines}], act: [{label, id, need}]} */
function crWords(id) {
  if (_crRead.has(id)) return _crRead.get(id); const F = CR_FOLK[id], R = { say: [], ask: [], act: [] }; let head = 'stranger', cur = null, i = 0;
  for (const raw of (F && F.words || '').split('\n')) {
    const l = raw.trim(); if (!l) continue; let m;
    if (/^(stranger|known|trusted|cold|rise|fall)$/.test(l)) { head = l; cur = null; continue; }
    if ((m = /^when (.+)$/.exec(l)) && /^[a-z0-9!|:.=<>\- ]+$/.test(m[1]) && /:|dark|few/.test(m[1])) { head = 'when ' + m[1]; cur = null; continue; }
    if ((m = /^ask ([^|]+?)(?: \| (.+))?$/.exec(l))) { cur = { label: m[1], need: m[2] || '', lines: [], n: R.ask.length }; R.ask.push(cur); continue; }
    if ((m = /^do ([^|]+?) \| ([a-z-]+)(?: \| (.+))?$/.exec(l))) { R.act.push({ label: m[1], id: m[2], need: m[3] || '' }); continue; }
    if (cur) cur.lines.push(l); else R.say.push({ head, s: l, i: i++ });
  }
  _crRead.set(id, R); return R;
}
/** Which of their lines fit now. */
function crLinesNow(id) {
  const F = CR_FOLK[id], T = crTerms(id), q = F.q ? crQuarter(F.q) : null, up = q ? (q.homes + q.light + q.health + q.safety + q.trust) / 5 : 50, W = crWords(id).say, out = [];
  for (const r of W) { let ok = false, w = 0; if (r.head.startsWith('when ')) { ok = crNeed(r.head.slice(5)) && T !== 'cold'; w = 3; } else if (r.head === 'rise') { ok = up >= 58 && T !== 'cold'; w = 2; } else if (r.head === 'fall') { ok = up <= 26 && T !== 'cold'; w = 2; } else if (r.head === 'cold') { ok = T === 'cold'; w = 4; } else if (T !== 'cold') { ok = r.head === T || r.head === 'known' && T === 'trusted'; w = r.head === T ? 1 : 0; } if (ok) out.push(Object.assign({ w }, r)); }
  return out;
}
function crLine(id) {
  const L = crLinesNow(id), today = _wdToday(), said = crMine('l.' + id) || ''; if (!L.length) return 'They look at you, and then past you.'; const S = new Set(String(said).split(',').filter(Boolean).map(Number)); let fresh = L.filter(r => !S.has(r.i)); if (!fresh.length) { fresh = L; S.clear(); }
  fresh.sort((a, b) => b.w - a.w || a.i - b.i); const top = fresh.filter(r => r.w === fresh[0].w), r = top[(gardenHash('crl|' + id + today + S.size) >>> 0) % top.length]; S.add(r.i); crMineSet('l.' + id, [...S].slice(-40).join(',')); return r.s;
}
/** Where they are at this hour: {use, n, dx, dy, pose} or null. */
const _crPlans = new Map();
function crPlanOf(id) { let P = _crPlans.get(id); if (P) return P; P = (CR_FOLK[id].plan || '').split(';').map(s => { const m = /^\s*([\d.]+)\s+(-|[a-z:-]+)(?:#(\d))?(?:@(-?[\d.]+),(-?[\d.]+))?(?:\s+(\w+))?\s*$/.exec(s); return m ? { h: Number(m[1]), use: m[2], n: Number(m[3] || 0), dx: Number(m[4] || 0), dy: Number(m[5] || 0), pose: m[6] || 'idle' } : null; }).filter(Boolean).sort((a, b) => a.h - b.h); _crPlans.set(id, P); return P; }
function crNow(id, h) { const F = CR_FOLK[id]; if (!F || F.gone && crNeed(F.gone) || F.only && !crNeed(F.only)) return null; const P = crPlanOf(id); if (!P.length) return null; h = h == null ? crHour() : h; let r = P[P.length - 1]; for (const p of P) if (p.h <= h) r = p; return r.use === '-' ? null : r; }

/* ============================================================ TALLOW END ============================================================ */
crFolk('amma', { name: 'Amma Sedge', age: 58, marrish: 1, q: 'poor', job: 'the kitchen', look: { skin: 's3', hair: 'bun', hairCol: 'h5', eyes: 'focused', brows: 'thick', mouth: 'neutral', marks: 'none', top: 'henley', topCol: 'oatmeal', outer: 'apron', outerCol: 'cream', bottom: 'midi', bottomCol: 'chocolate', shoes: 'boot', shoesCol: 'chocolate', hat: 'headscarf', hatCol: 'rust', build: 'stout' }, plan: '0 -; 5 soup-kitchen@.7,0 cook; 11 soup-kitchen@.7,0 talk; 14 heart:poor@1,0 idle; 16 soup-kitchen@.7,0 cook; 21.5 -' }, `
stranger
You want soup, there is a queue. You want to look at poor people, there is a lane.
Bowl there. Spoon there. Opinions outside.
You are standing where the steam goes. Everybody does it once.
It's barley. Tomorrow it will be barley. I like to keep people guessing.
known
You again. Good. That pan won't lift itself.
My boy boxes. I don't watch. I listen to who's shouting, and then I put water on.
Sixty bowls yesterday. Eleven people told me they weren't hungry. I gave them two.
A lady came from the hill with a cake and a photographer. We ate the cake.
trusted
Sit. No, sit. If you wash another bowl I'll start expecting it.
I was born in a house on legs. You could fish from the bed. My father did, and called it work.
When you say Marrish like that, like it's a word, I forget to be careful. Don't tell anyone.
I don't pray. I count. It's the same thing with a result.
cold
I'll serve you. I serve everyone. That's all you get.
I heard what you said in that shop. This is a small place with thin walls.
rise
They've lit the lane. I dropped a pan. First time I'd seen what was in it.
There's a woman comes in now to pay for her soup. I didn't know what to do with my face.
fall
Ninety today. I put more water in and called it a broth.
Another door boarded. They were good neighbours. They were bad payers. It's the second one gets written down.
when o:quay
They took my son out of the hall with his gloves on. He couldn't even do up his coat.
An hour. A man dies, and in an hour they know it was mine. I've waited longer for a tram.
when f:dav=free
He eats like he's been away a year. Six days. I've stopped counting the bread.
You'll not be thanked. There's a bowl. It has meat in it. That's all I'm going to say.
when f:dav=held
I take him a clean shirt on Thursdays. They hold it up to the light, for the holes.
when f:loach=stay
Hedda's painted her new door green. Horrible green. You can see it from the pump. That's the idea.
ask about the marsh
Eels, mist, and people who minded their own business. Then a man with a map.
They paid us, you know. Eleven coins a house. My mother framed hers.
The Orrin fields are good land. I've seen them. They grow a very nice wheat on my grandmother.
ask what she wants | r:amma>=2
A second stove. A roof that keeps to the outside. For my son to be bored.
A lamp by the pump. Women carry water in the dark here. You think about that, when you carry water.
ask why she won't be thanked | r:amma>=6
Because then it's a kindness. If it's a kindness it can stop.
I took a bowl once, from a lady, and she waited for the thank you. I was nine. The soup went cold while she waited.
ask about the Watch
They come in for the warm. I give them soup. You find out a lot about a man from how he hands back the bowl.
do Help with the pans | pans
do Put something in the tin | tin
`);

crFolk('dav', { name: 'Dav Sedge', age: 27, marrish: 1, q: 'poor', job: 'boxer', gone: 'f:dav=held|o:quay', look: { skin: 's3', hair: 'crop', hairCol: 'h0', eyes: 'almond', brows: 'thick', mouth: 'smirk', facial: 'stubble', marks: 'none', top: 'tank', topCol: 'white', outer: 'hoodie', outerCol: 'burgundy', bottom: 'joggers', bottomCol: 'charcoal', shoes: 'hightops', shoesCol: 'black', build: 'broad' }, plan: '0 -; 6 heart:poor stretch; 8 quay@1,0 lift; 13 boxing@.8,0 stretch; 18 soup-kitchen@-1.2,0 eatsit; 19.5 boxing@.8,0 idle; 23 -' }, `
stranger
If you're from the paper, it's Sedge with one D. They put two. They always put two.
You want something fixed, that's Jory. Something hit, that's me. Regulated hours.
Keep walking if you like. I would, going by what I've read about me.
known
Stopped again. Tuesday this time. He asked what was in the bag. Gloves. He asked why. I'm wearing the other pair, I said. Forty minutes, that joke cost.
I've got a fight Friday. Big lad from the docks. Lovely manners. I'll be sorry.
Mam says she doesn't watch. She stands outside with her hand on the wall. She can feel it, she says.
I can read, you know. I read the Watch his own form once. He'd filled it in wrong.
trusted
You know what I think about in there? Between rounds? Curtains. I want a place with curtains.
You get so you carry your papers in the hand. Not the pocket. A pocket you have to go into.
I'm not brave. I'm just quicker than people who are.
cold
Not today, eh.
Mam told me. I'd rather have heard it from you. At least that takes nerve.
rise
Went home the long way last night. Lit the whole way. Nobody asked me anything. I didn't know where to look.
fall
Three times this week. I've started saying my own name before they ask. It saves a minute.
when f:dav=free
Six days. There's a man in there who sings. I know every word of "The Miller's Gate" now, and I'll thank you not to ask.
You hit the bag different, after. I don't know if it's better.
I keep going to thank you, and then I think, what for? For it being true?
ask about the stopping
Every week. It's a hobby they have, and I'm it.
First they ask your name. Then they ask it again, slower, in case you had another one ready.
ask about boxing
It's the one place in this city where a man has to look at you before he hits you.
Gannet says I drop my left. I drop my left because people are watching it. Don't tell Gannet.
ask what he wants | r:dav>=2
A licence for the city ring. It wants an address inside the wall. There's a box for it, on the form. Small box.
ask what he's hiding | r:dav>=6
I threw one. In March. Twenty coins. Mam got her stove pipe. She thinks I won it. She was so proud she didn't come in.
do Hold the bag for him | bag
`);

crFolk('jory', { name: 'Jory Fenn', age: 49, marrish: 1, q: 'poor', job: 'tinker', look: { skin: 's9', hair: 'shag', hairCol: 'h7', eyes: 'happy', brows: 'bushy', mouth: 'gap', facial: 'full', marks: 'none', top: 'shirt', topCol: 'mustard', pattern: 'gingham', patCol: 'olive', outer: 'gilet', outerCol: 'tweed', bottom: 'cargo', bottomCol: 'olive', shoes: 'boot', shoesCol: 'tan', hat: 'flatcap', hatCol: 'tweed', build: 'slim' }, plan: '0 -; 7 tinker@.6,0 hammer; 12 heart:poor@-1.4,.4 talk; 14 tinker@.6,0 hammer; 18 shebeen@.9,0 drinksit; 23.5 -' }, `
stranger
It's not broken. It's resting. Leave it with me.
I buy anything. I sell most things. I ask about nothing. That's the whole of the business.
That coat. Two buttons are going to go. Not today. When you're talking to somebody you like.
Kettle, clock, bicycle, marriage. Three of those I can mend.
known
I had a shop in the wall once. A week. Then they saw who'd rented it.
A gentleman from the hill brings me his clock. After dark. Round the back. The clock's very embarrassed.
Everything's made of about nine parts. People, eleven.
I sold a man his own barometer. He knew. He said it had been lonely without it.
trusted
There's a box under that bench. If anybody asks, it's hinges. If you ask, it's still hinges, but I'd say it slower.
My people made reed organs. You can't make one from dry reed. I tried. It sounds like a man being polite.
cold
Closed.
I can mend most things. You'd have to bring it in, though, and admit it was you.
rise
Three customers, daytime, front door. I had to sweep.
fall
Folk are bringing me their pans. Not to mend. To sell. You don't sell your pan till you've nothing to put in it.
when f:quayknife=found
I ground that blade, yes. And four like it, that week. For the Land Company's store. Not one Marrish hand on the bill.
when f:loach=stay
I hung that door. Hinge on the outside, so it opens on the lane. You want to run out, not in. I've thought about it more than I'd like.
ask what he'll buy
What've you got? Don't tell me where. Tell me when.
ask about the marsh
We never had locks. What would you lock? It was all water.
The company man asked my uncle to sign for the marsh. He signed. He couldn't believe anybody would think it was his.
ask what he wants | r:jory>=2
A sign. With my name on it. Over a door that's mine. I've got the sign. It's under the bed.
ask what's really in the box | r:jory>=6
Nails, a watch that's not mine, and a letter from the council offering me a stall inside the wall. Dated nine years ago. It got delivered last week.
do Hold the lamp while he solders | solder
`);

crFolk('mreeve', { name: 'Mother Reeve', age: 80, marrish: 1, q: 'poor', job: 'the old one', look: { skin: 's9', hair: 'braids', hairCol: 'h6', eyes: 'glance', brows: 'thin', mouth: 'small', marks: 'none', top: 'turtle', topCol: 'plum', outer: 'cape', outerCol: 'charcoal', bottom: 'midi', bottomCol: 'black', shoes: 'slippers', shoesCol: 'burgundy', scarf: 'chunky', scarfCol: 'teal', build: 'slim' }, plan: '0 -; 9 heart:poor@-1.6,-.6 sit; 13 -; 15 heart:poor@-1.6,-.6 sit; 20 soup-kitchen@-2,.4 tellsit; 21.5 -' }, `
stranger
Sit down, you're blocking the light. Not that there's much.
I'm not wise. I'm eighty. People get them mixed up.
You've a dry sort of a face. City face. It'll soften, if you let it get rained on.
known
There was a bird on the marsh that only sang when it was lost. We used to go out with lanterns and sing back. Gave it a terrible fright.
I had three husbands. One drowned, one drank, one's in the clock trade.
They ask me for a story and they want a sad one. I give them the one about the eel and the bishop.
Amma waters the soup. I taught her.
trusted
I'll tell you a thing I don't tell. The night they opened the sluice, I'd left the kettle on. I've been eighty miles and sixty years from that kettle and I still get up to see to it.
You ask how it was. It was wet. We loved it and we complained all day. That's what a home is.
cold
I'm deaf on this side. I've just decided it.
rise
There's a lamp. I sat and looked at it like a fool. Then I looked at everyone's faces. They've got old.
fall
Quieter every week. I know this quiet. It's what a place sounds like when it's being got ready for somebody else.
when e:first
I've been told to go home by better marches than that one. The first had a band.
when o:quay
A dead man on some steps, and they come here. When the milk goes off, they come here.
ask for a story
An eel once asked a bishop where the river went. "To the sea, my child." "And then?" said the eel. The bishop had never been asked "and then". He resigned.
There was a girl who could walk on the marsh and never wet her feet. Everyone admired it. She couldn't swim, you see. Nobody thought to mention it.
A man sold his shadow to pay the rent. The landlord put it up in the next room and charged it too.
ask about the drowning of the marsh
They didn't drown it. Drowned is what it was already. They dried it. Sixty years I've heard people call it improvement.
The man who read out the paper had a cold. He sneezed after "in perpetuity". I said "bless you". That was my part in it.
ask what she wants | r:mreeve>=2
For somebody to write down the songs. All of them, the rude ones first, in case I go suddenly.
do Sit and write down a song | song
`);

crFolk('tamsin', { name: 'Tamsin Osier', age: 41, q: 'poor', job: 'the nurse', look: { skin: 's0', hair: 'pony', hairCol: 'copper', eyes: 'sleepy', brows: 'straight', mouth: 'neutral', marks: 'freckles', top: 'shirt', topCol: 'white', outer: 'cardigan', outerCol: 'navy', bottom: 'trousers', bottomCol: 'grey', shoes: 'shoe', shoesCol: 'black', bag: 'satchel', bagCol: 'tan', glasses: 'wire', build: 'slim' }, plan: '0 -; 8 clinic@.8,0 read; 12 heart:poor@.4,1 talk; 14 clinic@.8,0 idle; 19 clinic@.8,0 smoke; 20 red-house#1@1.6,.6 talk; 22 night-cafe@1.3,.2 drinksit; 24 -' }, `
stranger
Bleeding, coughing or selling? Then you can sit at the back.
Tuesdays and Fridays, it says on the door. It's never yet been a Tuesday or a Friday that anyone was ill.
Don't touch that. It's clean. It's the only one.
known
I've eleven beds in my head and two in the room.
A doctor came down from the hospital once. He said it was "fascinating". I gave him a mop.
I don't ask how. I ask where it hurts. You'd be surprised how often people answer both.
If I look angry, it's my face at rest. If I look calm, get the door.
trusted
I drink one glass at night and I pour it at nine and I don't touch it till ten. That's how I know I'm all right.
I signed a certificate once that said "chest". It wasn't his chest. I was twenty-six and the Watch was standing on my foot. Metaphorically. Then not.
cold
You're well enough to stand there. So stand somewhere else.
rise
New sheets. From the council. With a crest on. I've told everyone they're being nursed by the mayor.
fall
I've cut the bandages in half. Lengthways. Then I cut the halves.
when o:hush
That grey stuff. It slows the breath. People think sleep is a small thing. It's the whole business of breathing, with nobody minding the shop.
If you find one of them and they won't wake, you shout for me and you don't leave. That's the entire medical advice.
when f:teo=lived
He's sitting up. He asked for toast. I went into the yard for a minute. It's the hay fever.
when f:teo=died
He was twenty-four. I've written "breath failed". It's accurate. It makes me sick how accurate.
ask about the clinic
Twice a week they pay me. The other five I'm a trespasser.
ask about the women on the lane
They're my best patients. They come early, they're honest, and they bring biscuits. Compare that with the town council.
The danger isn't the work. It's what a man thinks he's bought, and who'll take his side.
ask what she needs | r:tamsin>=2
A lock for the cabinet. Something's been walking out of it. I know who, and I'd rather have a lock than be right.
ask who's taking it | r:tamsin>=6
Orsolya's sister. For pain, not for fun. So I leave the small bottle at the front and I count it twice and write it once.
do Roll bandages for an hour | bandage
`);

crFolk('orsolya', { name: 'Orsolya Tench', age: 38, marrish: 1, q: 'poor', job: 'the washhouse', look: { skin: 's8', hair: 'halfup', hairCol: 'h0', eyes: 'lashes', brows: 'arched', mouth: 'grin', marks: 'rosy', lips: 'coral', top: 'blouse', topCol: 'turquoise', bottom: 'skirt', bottomCol: 'burgundy', outer: 'apron', outerCol: 'sky', shoes: 'wellies', shoesCol: 'teal', earrings: 'hoops', build: 'broad' }, plan: '0 -; 6 washhouse@.7,0 cook; 12 washhouse@.7,0 talk; 16 heart:poor@1.8,-.3 talk; 19 shebeen@-1.1,.2 laugh; 22.5 -' }, `
stranger
Mind the puddle. It's not water.
You can tell everything about people from their sheets. I'd never. I do, but I'd never.
Look at these hands. Twenty years in soda. Aren't they lovely? It's goose fat and lying.
known
The Land Company sends its tablecloths down here. Wine, wine, gravy, ink. And once a whole contract, in a pocket. I washed it. It came up beautifully blank.
Balthazar's proposed again. I said I'd think about it when he's sober. He said, "Then I'll never know."
You hear the one about the constable and the clothes line? No? Buy me a drink.
trusted
I take in a bit extra. Things without a laundry mark. I give them back their colour and I don't ask whose they were. There. Now you know what I am.
My sister isn't well. I say "tired". Everyone here says "tired".
cold
I've nothing to say to you, and I've got something to say to everybody. So think about that.
rise
Lines all across the lane and not one shirt gone. I counted twice. I was almost insulted.
fall
People are washing at home. In the one bowl. It's not thrift, it's shame. They've only the one set.
when o:quay
Edgar Pell? I did his shirts. Ink on the right cuff, always. Right. You write that down.
when c:sloane-cuff
That's our mark, yes. S, for the big house on the lane. And that's not wine.
when f:lily=court
Every woman in this washhouse is going up to that hearing. We've told them it's a funeral. They gave us the morning.
ask what she's heard
Nobody's told me anything and I'm furious.
The chemist's lad comes by at night with a barrow. For a chemist, he shifts a great deal of fertiliser.
There's a man asks for his collar starched like a board. School governor. I wouldn't be alone in a room with that collar.
ask about being Marrish
My mother said, never let them see you with your shoes off. They think we've webs. I've let people count, for a coin.
There's a shop inside the wall where they put the change on the counter. Not in your hand. On the counter. Every time. I've got lovely hands.
do Turn the mangle | mangle
`);

crFolk('teo', { name: 'Teo Hask', age: 24, marrish: 1, q: 'poor', job: 'runs errands', gone: 'f:teo=died|f:teo=away', look: { skin: 's2', hair: 'curly', hairCol: 'h1', eyes: 'wide', brows: 'raised', mouth: 'grin', marks: 'none', top: 'sweat', topCol: 'grey', outer: 'bomber', outerCol: 'forest', bottom: 'cargo', bottomCol: 'black', shoes: 'trainer', shoesCol: 'red', hat: 'backcap', hatCol: 'red', build: 'slim' }, plan: '0 -; 10 tram@1.2,.3 cold; 14 heart:poor@.2,1.7 talk; 16 tram@1.2,.3 lean; 21 washhouse@1.9,.8 cold; 23 -' }, `
stranger
You waiting for the tram? Me too. I've been waiting since nine. I love trams.
I'm not selling. I'm standing. There's a law about selling. There isn't one about standing. There is if you're me, but it's the same one as breathing.
Nice boots. No, I mean it. I notice boots. It's mostly what I see coming.
known
I've got eleven jobs. This is the one that pays.
I'm going to have a boat. I can't swim, but nor can a boat.
I cough, all right? It's the damp. It's good for trade: people see me take it.
trusted
I owe him forty. Every time I pay ten he tells me what forty is now.
You look at me like Mam used to. Pack it in. I liked it, but pack it in.
cold
Whatever you want, no.
rise
Fellow at the kitchen wants somebody to drive the cart. Me! On a cart! I said I'd think about it. I ran there.
fall
Business is terrible. By which I mean it's booming.
when f:teo=lived
I don't remember it. Tamsin says you kept saying my name. I thought it was a dream about being in trouble.
I walked past the tram stop yesterday. That's all. That's the story. I walked past.
when o:hush f:teo=lived
If I tell you who, it's not me they'll come to. It's Mam's grave they'll dig up. That's what he said. Who even thinks of that?
ask what's in the packets | dark
Cough powder. Grey. It's called Hush, because after it you do.
It's from a shop. A proper one, with a bell on the door. So how bad can it be?
ask about the Watch
Dray doesn't take me in. He takes a third. You could call it a tax, only I've seen where tax goes.
do Buy him something hot | hot
`);

crFolk('piers', { name: 'Piers Loach', age: 43, marrish: 1, q: 'poor', job: 'tannery hand', gone: 'f:loach=left', look: { skin: 's9', hair: 'norwood7', hairCol: 'h1', eyes: 'dot', brows: 'thick', mouth: 'small', facial: 'moustache', marks: 'none', top: 'shirt', topCol: 'stone', bottom: 'dungarees', bottomCol: 'denim', shoes: 'boot', shoesCol: 'chocolate', build: 'stout' }, plan: '0 -; 6.5 poor-home#2@.8,0 lift; 9 tinker@-1.6,.4 lift; 17 poor-home#2@.8,0 lean; 19 shebeen@1.8,.5 drinksit; 21.5 poor-home#2@.8,0 smoke; 23 -' }, `
stranger
It's the tannery you can smell. Not me. Well. It's me as well.
Evening. I say it to everybody. Some of them have to think about it.
known
Nineteen years on the vats. They let me go on a Monday. The foreman said, "It's nothing to do with that." I hadn't said what.
Hedda does the talking. I do the doors.
I've been offered work over the border. Dry country. They say there's no smell to it at all. I don't know how you'd find your way home.
trusted
I'm not frightened of them. I'm frightened of getting used to it.
I measured the door again. I know it hasn't changed. It's just a thing I can measure.
cold
Evening.
fall
Four on our row have gone. You hear a cart at five in the morning, and you lie there and work out whose.
rise
A man from inside the wall asked me about the hides. Price, quality. Talked to me an hour. I kept waiting for the other part.
when o:first
It's only paint, I said. Then it was only a stone. Hedda said, "What's it only next, Piers?"
when f:loach=stay
We've unpacked the clock. That's how you know. You don't unpack a clock to be polite.
ask about his work
You scrape, you soak, you turn. It's not a job you'd steal. But somebody's told the lads at the docks I did.
ask what he wants | r:piers>=2
To be a man with a dull life. I'd be very good at it.
do Help him mend the step | step
`);

crFolk('hedda', { name: 'Hedda Loach', age: 40, marrish: 1, q: 'poor', job: 'seamstress', gone: 'f:loach=left', look: { skin: 's3', hair: 'wavy', hairCol: 'h0', eyes: 'almond', brows: 'angled', mouth: 'smirk', marks: 'none', lips: 'berry', dress: 'shirtdress', dressCol: 'forest', shoes: 'chelsea', shoesCol: 'black', scarf: 'silk', scarfCol: 'mustard', glasses: 'cat', glassesCol: 'burgundy', build: 'average' }, plan: '0 -; 8 poor-home#2@-.6,.2 read; 12 heart:poor@.9,-1 talk; 13 poor-home#2@-.6,.2 read; 18 soup-kitchen@1.8,.5 talk; 20 -' }, `
stranger
If it's a hem, two days. If it's a scandal, I'll do it while you wait.
Stand straight. Who made you that? I'm not criticising. I'm grieving.
known
I sewed the mayor's sash. He's put on a finger since the election. I let it out and said nothing. That's power.
My husband says good evening to people who spit. I say it too. I say it like a stitch going in.
Every lady on the hill has a dress from me and not one knows my name. They call it "my little woman". I'm five foot ten.
trusted
I've a suitcase packed. It's been packed since the spring. I tell Piers it's winter things.
I'm vain, I'm quick, I'm rude, and I want to be somewhere nobody finds that surprising.
cold
You know, I could take you in at the seams.
rise
I've put my name in the window. H. Loach. Nobody's thrown anything. I keep looking at it as if it were somebody else.
fall
I'm sewing blackout. Yards of it. People want to live here and not be seen to.
when o:first
"Fleetwater First." I sewed their banner. They paid in advance. I didn't know what the letters were for. Well. I knew by the second F.
when f:loach=stay
People brought paint. People I don't even like. I've had to be civil for a week. It's a kind of tax.
ask about the banner | o:first
Gold on blue, double seam. It's good work. That's what I can't forgive.
ask what she's afraid of | r:hedda>=2
That I'll stay out of stubbornness and call it courage. And that he'll go along with it, and call it love.
ask whether she'd really go | r:hedda>=6
Ask me who'd notice. Then count. That's how I'll decide. I've got it on a list, with ticks.
do Hold the pins for her | pins
`);

crFolk('gannet', { name: 'Gannet Cole', age: 61, q: 'poor', job: 'the boxing hall', look: { skin: 's6', hair: 'bald', hairCol: 'h6', eyes: 'focused', brows: 'bushy', mouth: 'gap', facial: 'chops', marks: 'rosy', top: 'jumper', topCol: 'cream', bottom: 'trousers', bottomCol: 'tweed', shoes: 'trainer', shoesCol: 'white', scarf: 'plain', scarfCol: 'red', build: 'stout' }, plan: '0 -; 9 boxing@-.8,.2 lean; 13 boxing@-.8,.2 cheer; 20 boxing@-.8,.2 lean; 23.5 -' }, `
stranger
Gloves on the left, bucket on the right. Don't mix them up.
Four rounds. I was champion of this city for four rounds. People forget the first four.
known
I've had lads in here from both sides of the wall. In shorts you can't tell. In shorts and a gumshield you can't even tell what they're saying.
Sergeant Dray trained here as a lad. Good chin. No feet. I should've known then.
My hands shake. Only when they're empty.
trusted
Dav's the best I've had. I've told him he's lazy. If I told him the other thing he'd leave, and he should, and I haven't told him.
cold
You can watch from the door.
rise
Eleven new lads, and two lasses who frighten me. Had to buy a second bucket.
fall
No subs again this week. I've put it down as "paid". The tin doesn't know.
when o:quay
Dav Sedge was in my ring till nearly midnight, that night. I wrote it in the book. They've had the book off me. For safe keeping, he said.
when c:ringbook
I write with my left. Hand's broken in four places. You'd need to break yours to forge that.
ask about Dav
He drops his left. He thinks I don't know why.
ask about Sergeant Dray
He used to hold the bag for the smaller lads. I think about that. Somebody that did that.
ask about the ring
It's a rope and a rule. That's more than most people get.
do Sweep the ring | sweep
`);

crFolk('balthazar', { name: 'Balthazar Croak', age: 63, marrish: 1, q: 'poor', job: 'the shebeen', look: { skin: 's10', hair: 'afro', hairCol: 'h6', eyes: 'happy', brows: 'bushy', mouth: 'laugh', facial: 'long', marks: 'none', top: 'shirt', topCol: 'plum', outer: 'robe', outerCol: 'emerald', bottom: 'wide', bottomCol: 'black', shoes: 'slippers', shoesCol: 'gold', necklace: 'chain', build: 'stout' }, plan: '0 shebeen@.7,.2 drinksit; 2 -; 15 shebeen@.7,.2 lean; 19 shebeen@.7,.2 laugh' }, `
stranger
This is not a drinking house. It's a private party. Every night. Two coins to be my friend.
The gin's honest. It's the label tells stories.
I'm a crook, before you hear it elsewhere. I like a person to be prepared.
known
I water it. Of course I water it. You should be glad: I've seen what it does neat.
I lend a little, at a rate. If you can't pay, you do my accounts, and after an hour of that people find the money.
I asked Orsolya to marry me. She said I'd have to give up the drink. I sell it, I said, I don't give it up.
trusted
You know why I keep the back door on the latch? The Watch comes in the front. It's only manners to give people a chance.
I had a licence once. A real one, stamped. They took it back when they saw the name. I'd spelled it out for them very clearly, that was my error.
cold
We're shut. That laughing you hear is the wind.
rise
Lamps in the lane. Terrible for business. I've bought a tablecloth.
fall
They drink quicker now. They used to drink to talk.
when o:hush
Not in my place. I'll sell a man a headache. I won't sell him a hole.
They offered me a tin of the grey stuff to put under the counter. Well-spoken lad. Land Company string on the parcel. I notice string.
ask about his trade
There's a tax on gin, a tax on sugar, a tax on bottles and none on lying. So I put my efforts there.
ask who comes in
Dockers, tanners, one canon. I say nothing about the canon. He tips.
ask what he hides | r:balthazar>=6
I can't stand the taste of it. Thirty years. It's cold tea in my glass. If that gets out I'm finished.
do Carry a barrel | barrel
`);

/* ============================================================ THE RED LAMPS ============================================================ */
crFolk('magda', { name: 'Magda Rook', age: 44, q: 'lamps', job: 'keeps the accounts', look: { skin: 's7', hair: 'bob', hairCol: 'h0', eyes: 'focused', brows: 'straight', mouth: 'smirk', marks: 'none', lips: 'red', top: 'shirt', topCol: 'cream', outer: 'blazer', outerCol: 'burgundy', bottom: 'trousers', bottomCol: 'black', shoes: 'loafers', shoesCol: 'black', glasses: 'half', necklace: 'pendant', build: 'average' }, plan: '0 red-house#0@.7,.1 read; 3 -; 13 night-cafe@-1.2,.3 read; 16 pawn@1,.2 talk; 18 red-house#0@.7,.1 read; 21 red-house#0@.7,.1 talk' }, `
stranger
Before you ask: no. Before you ask the other thing: also no. Now, good evening.
I'm working. This is a ledger. The other work's done by people who like people.
If you're a journalist you can buy a drink. If you're a missionary you can buy two.
You look like someone about to be understanding. Don't. It lets the cold in.
known
Forty-one women, six men, on this lane. I've got their hours, their doctor and their landlord in one book. The landlord would like the book.
I'm afraid of nothing but stairs. I fell down some once. That's the story, and nobody pushed me, and it was very quiet for an accident.
A union, he said, laughing. I said, "You've got one. It's called the Chamber of Commerce."
Rent went up in March. It goes up when we sleep, when we don't sleep, and when he buys a horse.
trusted
I was a bookkeeper. Nineteen, a good firm. The partner wanted a favour, and I added it up. It came out dearer than this.
You know what the women ask me for? Not money. A lock on the inside.
If something happens to me, the blue book goes to Pearl and the black one goes to nobody. You never heard there were two.
cold
You're standing in my light. I pay for it by the hour.
rise
A constable said good evening and it was only that. I stood there with my papers out like a fool.
Two of the girls have left the trade. One's in the bakery. She says the hours are worse.
fall
He's cut the lamps on the side street. "Economy." You know who that's economical for.
when o:list
We keep a list. Not of clients. Of the ones who frighten us. I've had to buy a thicker book.
when e:sergeant=fell
No envelope this month. I had it ready. I sat and looked at it. Then I bought coal.
when e:sergeant=failed
He came by himself, to collect. He'd brought the inquiry's report. He read me the good bits.
ask about the lane
It's a street. People think it's a mood.
Doors with numbers, rent on Friday, a kettle on every landing. The lamps are red because Sloane got them cheap.
ask how much
More than you've got and none of your business. You're not here for that and I'm not here for you. Sit down, have a tea.
ask about the union | r:magda>=2
Locks, a doctor, one rent. And if one door's shut to a man, they all are. He hates the last bit. It's the only bit that costs him.
ask about Sloane | r:magda>=2
He says "my girls". I'm forty-four. I've got a bad knee and a pension plan.
do Read the rent book with her | rentbook
`);

crFolk('lily', { name: 'Lily Vance', age: 31, q: 'lamps', job: 'saving for a hat shop', gone: 'o:list|e:list=quiet', look: { skin: 's0', hair: 'curly', hairCol: 'strawberry', eyes: 'sparkle', brows: 'arched', mouth: 'smile', marks: 'freckles', lips: 'coral', top: 'blouse', topCol: 'cream', outer: 'coat', outerCol: 'teal', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'boot', shoesCol: 'burgundy', hat: 'beret', hatCol: 'coral', build: 'average' }, plan: '0 red-house#1@.6,.1 cold; 2.5 -; 14 night-cafe@1.6,.5 drinksit; 17 pawn@-1,.4 look; 19 red-house#1@.6,.1 lean' }, `
stranger
That hat's wearing you. Sorry. Occupational. It's not my occupation yet, but it will be.
It's freezing, my feet have resigned, and you're about to ask me something original. Go on.
You're too tidy for a punter and too nosy for the Watch. Social improvement? They usually bring leaflets.
known
Two hundred and twelve. That's what I've got. I need four hundred for the lease and ninety for felt.
I'll call it Vance. Just Vance. If you put "hats", people think you're not sure.
Tonight's gentleman wanted to talk about his mother. Two hours. I charged him for the mother as well.
Rufus and I play hats. Who'd suit what. The canon: a bonnet. Don't laugh, look at the jaw.
trusted
I tell people I'm funny because my mother was. She wasn't. She was tired. I'm funny because it's quicker.
There's a window on Mercer's Row. North light, no damp. I've been past it so often the cat knows me.
cold
You can stand there. It's a public street. But I'm facing this way.
rise
A lady stopped me and asked where I'd got my hat. Not "where I'd got it". Where I'd got it! I made it, I said. She wrote it down.
fall
One of them wouldn't pay last night. I said I'd call the Watch and we both laughed.
when s:list-2
I'm all right in the mornings. I've started liking mornings, me. Don't tell Rufus.
when e:list=convicted
I stood up in a room and said it in order. That's all. And then I went and bought the felt.
when e:list=named
It's in the paper with his name and not with mine. I've read it six times. It doesn't say it as well as I did.
when f:lilyshop=open
"Vance". Look at it. Look at the V.
ask about hats
A hat's just an opinion you can take off.
Never trust a man who won't let you see him without one. Never trust one who takes it off too fast.
ask what the lane's like
Boring! Nobody ever believes that. It's like working in a station.
We've Bruno, we've the bell under the sill, we've each other's hours. Nobody goes in with nobody knowing. That's not romance, that's a system.
ask about the money | r:lily>=2
It's in a hatbox, in a hat. If you wanted to rob me you'd have to have taste.
do Try on the hat she's made | hat
`);

crFolk('caspian', { name: 'Caspian Bell', age: 29, q: 'lamps', job: 'sings at the Blue Heron', look: { skin: 's4', hair: 'locs', hairCol: 'h0', eyes: 'lashes', brows: 'arched', mouth: 'smile', liner: 'winged', marks: 'none', lips: 'plum', top: 'ruffle', topCol: 'white', outer: 'blazer', outerCol: 'cobalt', bottom: 'trousers', bottomCol: 'black', shoes: 'heels', shoesCol: 'black', earrings: 'drops', build: 'slim' }, plan: '0 cabaret@.9,.2 smoke; 1.5 -; 13 night-cafe@2.4,-.2 drinksit; 16 cabaret@.9,.2 idle; 19 cabaret@.9,.2 smoke; 20 -; 22.5 cabaret@.9,.2 smoke' }, `
stranger
Darling, no autographs. That's a joke. Nobody's ever asked.
The show's at nine. It's sad till half past and then it's rude.
I'm resting my voice. This is me resting it.
known
My father wanted a cooper. He got a baritone who can't lift a barrel. We send each other very short letters.
There's a man at table four who cries at the drinking song. Never at the sad one. I sing it at him now, to see.
The blue coat's Lily's work. If a button goes I have to hum till the interval.
trusted
I've a letter from the opera, over the water. It says "when convenient". It's been in my shoe since April. I'm waiting to be the sort of person who'd find it convenient.
When I'm on, nobody can get to me. It's the only locked room I've got.
cold
I'm saving my voice.
rise
Full house. Families! I had to change a word in the second verse. I changed it to a worse one.
fall
Nine people and a dog. The dog left at the ballad.
when o:quay
A dead man at the stairs, and they've asked me to keep it cheerful.
I saw him that night. The clerk. He'd an envelope and he was drinking water. Nobody drinks water at the Heron unless they're scared or a singer.
when s:cabaret
You sat through the whole thing. Most people get up at the verse about the rent.
ask what he sings
Old marsh tunes with new words, new tunes with old insults, and one about a landlord which I dedicate to whoever's nearest.
ask about the Blue Heron
Sloane owns the walls. I own nine till eleven.
ask about the letter | r:caspian>=6
If I go, I'm a singer with an accent. If I stay, I'm Caspian Bell. It's a very small kingdom, but I know where the light is.
do Turn his pages at rehearsal | pages
`);

crFolk('bruno', { name: 'Bruno Kess', age: 52, q: 'lamps', job: 'the door', look: { skin: 's1', hair: 'buzz', hairCol: 'h5', eyes: 'dot', brows: 'thick', mouth: 'neutral', facial: 'beard', marks: 'none', top: 'turtle', topCol: 'black', outer: 'coat', outerCol: 'charcoal', bottom: 'trousers', bottomCol: 'black', shoes: 'boot', shoesCol: 'black', glasses: 'round', build: 'broad' }, plan: '0 red-house#0@-1.1,.3 read; 3 -; 12 bathhouse@.8,.2 read; 17 mission@1.1,.3 eatsit; 18.5 red-house#0@-1.1,.3 read' }, `
stranger
Good evening. Hands where I can admire them.
I'm the door. The door doesn't have opinions. After midnight it has a few.
You may come in, you may go out. It's the standing in between that worries people.
known
This man says we're condemned to be free. I had him out of here on Thursday, much the same argument.
I've thrown out a judge, two canons and a man who said he was the tide. The tide was the only one who apologised.
Violence is a failure of vocabulary. I've a small vocabulary, but I'm working on it.
I read four pages an hour. More if it rains.
trusted
I hit a man once and he didn't get up for a week. He'd deserved it. I went every day with soup. It turns out that has nothing to do with it.
Magda pays me. Sloane thinks he does. I've let him go on thinking; it's good for his posture.
cold
No.
rise
Nobody's thrown a punch in nine days. I've finished the Stoics.
fall
They come angrier. It used to be drink. Now it's rent, and they bring it here.
when o:list
I was on the door. He'd a good coat and he said good evening. I've gone over it. He said good evening very nicely.
when s:thrownout
The gentleman from the other night sent a letter of complaint. Two spelling mistakes. I've corrected it and sent it back.
ask what he's reading
It says no man is good by accident. I've put a question mark.
It's about a ship. You change every plank, is it the same ship. I showed it to Magda. She said, "Who's paying for the planks?"
ask how you throw someone out
You find out where he keeps his balance and then you borrow it.
You tell him his cab's here. You'd be amazed. They go to look.
ask about Sloane | r:bruno>=2
He owns eleven doors and he's never once held one.
do Swap him a book | book
`);

crFolk('sloane', { name: 'Viktor Sloane', age: 55, q: 'lamps', job: 'property', gone: 'f:sloane=gone', look: { skin: 's6', hair: 'slick', hairCol: 'h5', eyes: 'almond', brows: 'thin', mouth: 'smirk', facial: 'pencil', marks: 'none', top: 'shirt', topCol: 'white', outer: 'coat', outerCol: 'black', bottom: 'pinstripe', bottomCol: 'charcoal', shoes: 'loafers', shoesCol: 'black', tie: 'tie', tieCol: 'plum', scarf: 'silk', scarfCol: 'cream', build: 'average' }, plan: '0 sloane@.8,.2 smoke; 1 -; 15 sloane@.8,.2 idle; 20 cabaret@-1.4,.4 smoke; 22 sloane@.8,.2 smoke' }, `
stranger
Lovely evening. Do you rent?
I'm in walls and roofs. What people do between them is their own affair. I just think of it as damp.
You've a kind face. I always say that. It costs nothing, and you'd be amazed who comes back to pay for it.
known
People think I'm feared. I'm punctual. It has the same effect.
I came here with one suitcase. It wasn't mine.
Magda's a remarkable woman. If she'd been born with a neck like mine she'd have my job.
trusted
Shall I tell you what I like about you? You ask. Everyone else on this street already thinks they know.
cold
Careful on the kerb. People slip.
You've been busy. I do admire it. I had a dog that dug.
rise
They're planting trees. Trees! Do you know what a tree does to a rent? I've sent the council flowers.
fall
Another three doors to let. One hates to profit from misery. One gets over it by Friday.
when o:hush
Powder? I'm told people take it for a cough. This is a damp town. I'm in roofs.
when o:list
A dreadful business. I've told the girls: write nothing down. Paper only ever hurts the poor.
when s:hush-5
You've been in my study. The chair's a quarter-inch out. I'm not angry. I'd like to know what you thought of the curtains.
ask about the houses
Eleven doors. I'm like a father to them. I had a very bad father.
ask about Sergeant Dray
Colm sings, you know. I went to hear him at Easter. I wept. And then I paid him.
ask what he wants | r:sloane>=2
To be invited. On the hill, there's a dinner in June. I pay for the wine, I've done it six years. It's sent back a note each time, thanking the merchant.
`);

crFolk('nadia', { name: 'Nadia Thorne', age: 28, q: 'lamps', job: 'new on the lane', look: { skin: 's8', hair: 'long', hairCol: 'h0', eyes: 'round', brows: 'soft', mouth: 'small', marks: 'none', lips: 'rose', dress: 'knit', dressCol: 'charcoal', outer: 'denim', outerCol: 'denim', shoes: 'hightops', shoesCol: 'white', bag: 'tote', bagCol: 'cream', glasses: 'round', build: 'slim' }, plan: '0 red-house#2@.6,.1 read; 2.5 -; 11 night-cafe@-.4,1.1 read; 15 court@1.6,.6 read; 20 red-house#2@.6,.1 lean' }, `
stranger
Is it section nine or section eleven that says he can't? Sorry. I'm revising.
If you're lost, the canal's that way. If you're not, that's a pity.
known
I did two years of law. The third costs more than the first two. So here I am, paying for it by the hour, like the lawyers.
There's no law against what I do. There are nineteen against where, when, near what and with whom in the next room.
I send money home. I say I'm in "reception". They're very proud. They think it's a hotel.
trusted
I'm going to be the worst thing that ever happened to somebody in a wig.
Nobody asks, "Why do you do it?" of the man who picks up the fish heads. He hates it. I only mind it.
cold
I'd prefer not to continue this conversation. That's also what you say to the Watch, by the way. You're welcome.
rise
Passed the resit! I told Bruno and he shook my hand for about a minute.
fall
A man said he'd have me deported. I'm from two streets away.
when o:list
They'll say she waited. They'll say she was calm, they'll say she wasn't. I've read forty of these. You could swap the names.
when s:list-3
There should be a receipt. For a statement. Section four. If they say it was never taken, ask to see the book it wasn't written in.
when o:sergeant
An inquiry's only as good as who it's allowed to ask. Look at the first page. It'll say "within the scope of". That's where they've buried it.
ask about the law
If two of us share a kitchen, that's a brothel. If one of us sits alone, that's dangerous. The law's position is that we should be alone.
ask what she'll do after
Housing. I'll do housing. I've met some landlords.
do Test her on section nine | exam
`);

crFolk('rufus', { name: 'Rufus Lane', age: 35, q: 'lamps', job: 'door number seven', look: { skin: 's1', hair: 'quiff', hairCol: 'h3', eyes: 'happy', brows: 'arched', mouth: 'grin', facial: 'stubble', marks: 'dimples', top: 'vneck', topCol: 'forest', outer: 'leather', outerCol: 'chocolate', bottom: 'jeans', bottomCol: 'black', shoes: 'chelsea', shoesCol: 'tan', watch: 'classic', build: 'average' }, plan: '0 red-house#3@.6,.1 lean; 2.5 -; 14 night-cafe@.5,1.3 think; 18 bathhouse@-1,.3 talk; 20 red-house#3@.6,.1 lean' }, `
stranger
Do you play chess? No? Then I'm afraid we've nothing in common but the weather.
This is my good side. The other's also good. I'm just being modest about it.
known
People assume it's all women on this lane. I've been here nine years. I've got a plant.
Magda says I'm the only member who's never once been late with his dues. It's vanity. I like the stamp.
Lily's put me in a trilby. In her mind. I've started standing like I'm wearing it.
trusted
A man told me I was wasted here. He was here.
Winter before last somebody broke my wrist. I told the Watch I'd slipped. The constable, the lazy one, Plumm, wrote "slipped" and then he sat there. He said, "Do you want me to have written something else?" I said no. I still think about him asking.
cold
It's not your move.
rise
I've been able to leave the window open. Just that. I sat there with the curtain blowing about like a rich person.
fall
I've started playing with my back to the wall.
when o:list
She came up my stairs and she didn't make a joke. I knew then. I put the kettle on. I didn't know what else there was to put on.
when e:list=convicted
We went to see Lily's felt. Eleven colours. She made us have opinions on all of them.
ask about chess
Bruno plays like a door. You can't get round him, but he never goes anywhere.
ask about the plant
Aspidistra. Named Sergeant. You can do anything to it and it won't press charges.
do Play him a game | chess
`);

crFolk('pearl', { name: 'Pearl Oddy', age: 66, q: 'lamps', job: 'the night cafe', look: { skin: 's5', hair: 'buns', hairCol: 'h6', eyes: 'happy', brows: 'thin', mouth: 'beam', marks: 'rosy', lips: 'red', top: 'blouse', topCol: 'magenta', outer: 'apron', outerCol: 'white', bottom: 'midi', bottomCol: 'navy', shoes: 'slippers', shoesCol: 'pink', earrings: 'pearls', necklace: 'beads', build: 'stout' }, plan: '0 night-cafe@.7,0 cook; 5 -; 17 night-cafe@.7,0 cook; 21 night-cafe@.7,0 talk' }, `
stranger
Sit. Tea or tea?
Egg on toast, toast on egg. I've a third dish but I'm still perfecting it.
We open when the respectable places shut. That's about when people get hungry.
known
Thirty-one years on the lane, I did, and then I bought the frying pan. I miss the shoes. I don't miss the stairs.
See that stool? Two mayors have sat on that. One of them cried.
Everyone sits together in here. It's not a principle. I've only the one table.
trusted
They ask was I ashamed. Of what? I've met their husbands.
I keep a drawer. Keys, addresses, two train tickets, no date on them. Nobody's asked what it's for. Six have used it.
cold
Tea's off.
rise
A young couple came in by mistake and stayed for the eggs. I was charming. I didn't say a word about anything.
fall
I let them sleep on the benches. If the Watch asks, they're waiting for their order.
when o:quay
That clerk was in here before the Heron. Paid with a note and didn't wait for the change. You always wait for the change, on a clerk's pay. Unless you know you're off somewhere.
when o:hush
Teo's in here every night, eating nothing. A lad that age should be a danger to a sausage.
when o:list
She has the corner by the stove. Nobody asks her for anything. That's the whole treatment.
ask about the old days
The men were the same. The hats were better.
We'd a password for trouble. "Is my sister in?" If somebody asks you that in here, you stand up. It still works.
ask about the drawer | r:pearl>=6
You'd be surprised how far away a person can be by breakfast, if somebody's only thought about the shoes.
do Dry the cups | cups
`);

crFolk('clemence', { name: 'Sister Clemence', age: 57, q: 'lamps', job: 'the mission', look: { skin: 's2', hair: 'short', hairCol: 'h5', eyes: 'glance', brows: 'straight', mouth: 'neutral', marks: 'none', dress: 'shirtdress', dressCol: 'grey', outer: 'cardigan', outerCol: 'charcoal', shoes: 'boot', shoesCol: 'black', hat: 'headscarf', hatCol: 'white', necklace: 'pendant', build: 'average' }, plan: '0 mission@.7,.1 smoke; 1 -; 7 mission@.7,.1 sweepstand; 12 mission@.7,.1 cook; 17 mission@.7,.1 talk; 23 mission@.7,.1 smoke' }, `
stranger
Soup first, then God, and you can leave before God. Most do.
If you've come to save someone, there's a mop.
known
I was a card player. A good one. I didn't find religion. I lost to it.
They send me tracts by the crate. They burn very evenly.
The bishop asked how many I'd brought to the light. I said forty a night, and we could do with a bigger pan.
trusted
I smoke behind the font. He knows.
I came here to rescue these women. Magda sat me down with the books. It turned out I was the one in debt.
cold
I forgive you. It's a professional obligation. Don't push it.
rise
Forty portions left over. I stood and looked at them. I'd no idea what to pray for.
fall
Someone's been sleeping in the pulpit. I moved the sermon.
when o:hush
Two of mine have gone grey round the mouth. They say it's for the cough. Everybody's got the same cough and it costs a coin.
when e:list=quiet
She asked me was it a sin to let it lie. I said I've a list of sins and hers isn't on it, and his is at the top.
ask about gambling
You always know what they've got by what they do with their other hand.
ask about Mother Church
She's a big house with a great many locked rooms. I've got the kitchen.
do Ladle for an hour | ladle
`);

crFolk('delphine', { name: 'Delphine Ash', age: 47, q: 'lamps', job: 'the pawnshop', look: { skin: 's10', hair: 'cornrows', hairCol: 'h0', eyes: 'sleepy', brows: 'arched', mouth: 'small', marks: 'none', lips: 'plum', top: 'turtle', topCol: 'mustard', bottom: 'wide', bottomCol: 'plum', shoes: 'flats', shoesCol: 'gold', necklace: 'layered', glasses: 'browline', build: 'average' }, plan: '0 -; 10 pawn@.7,.1 read; 14 pawn@.7,.1 talk; 21 pawn@.7,.1 lean; 23 -' }, `
stranger
I give a third and I don't do stories. Everyone's grandmother had a ring.
Touch anything you like. It's all been touched.
known
Fridays they bring the good coat. Mondays they fetch it. The coat's hardly ever cold.
I've eleven wedding rings and one husband who came back for his. For the ring.
I'm not hard. I'm a cupboard with a bell on.
trusted
I bought a medal off a constable. Bravery. He said he hadn't felt it lately. I've never put it in the window.
cold
A quarter. For you, a quarter.
rise
People are redeeming. I'm down to four coats. It's a disaster. I've never been so pleased.
fall
Tools. When they start to bring you their tools, that's the end of something.
when o:quay
A silver pencil, came in the morning after. E.P. on the clip. I gave a third. He wore a uniform. I don't do stories.
when f:pencil=shown
I'll say it in a room if I have to. I don't like rooms.
ask who sells
Everyone, once. It's who comes to buy that I remember.
ask about the medal | r:delphine>=6
H. Plumm, it says on the back. For going into the river after a stranger. He asks how it's keeping.
do Wind the clocks | clocks
`);

/* ============================================================ THE WATCH, AND THE OTHERS ============================================================ */
crFolk('dray', { name: 'Sergeant Colm Dray', age: 48, q: 'poor', job: 'the Watch', gone: 'f:dray=out', look: { skin: 's0', hair: 'side', hairCol: 'h7', eyes: 'happy', brows: 'thick', mouth: 'beam', facial: 'chevron', marks: 'rosy', top: 'shirt', topCol: 'sky', outer: 'coat', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'cap', hatCol: 'navy', tie: 'tie', tieCol: 'black', build: 'broad' }, plan: '0 -; 9 watch-house@1.1,.2 idle; 11 heart:poor@.6,.3 look; 14 watch-house@1.1,.2 talk; 19 soup-kitchen@2.2,1 look; 21 red-house#0@2,.5 talk; 23 sloane@1.7,.6 talk; 24 -' }, `
stranger
Evening. Anything I should know? No? That's how I like it.
You're new. You'll find it a friendly town. I see to that.
Choir practice Thursdays. Always short of a tenor. I'm told I'm a kind of an uncle to them.
known
I know every door in Tallow End. I've been through most of them.
People say I'm hard on the marsh lot. I'm there every day. Who else can say that?
My mother scrubbed steps on the hill. She said, "Colm, get a hat with a badge and nobody'll ever hand you a bucket."
trusted
You and me see it the same. There's how it's written and there's how it's kept quiet.
cold
I've got your address, haven't I. Course I have.
Mind how you go. I say that to everyone. I say it to you particularly.
rise
Lamps! They'll want me to be able to read next.
fall
It's a rough bit of town. Somebody's got to be rougher. It's arithmetic.
when o:quay
Case closed in an hour. That's a record, that is. The captain sent a note.
when o:sergeant
I hear there's people asking after me. I'm touched. I hope they're warmly dressed.
ask about the choir
There's a bit in the Magnificat, second page, where it opens like a door. I'd do anything for that bit.
ask about Tallow End
You put water in a jug, it's a jug of water. You put those people in a street, it's a marsh.
ask how he affords the watch
Thrift.
`);

crFolk('nessa', { name: 'Constable Nessa Quill', age: 30, marrish: 1, q: 'poor', job: 'the Watch', look: { skin: 's9', hair: 'braids', hairCol: 'h0', eyes: 'round', brows: 'straight', mouth: 'neutral', marks: 'none', top: 'shirt', topCol: 'sky', outer: 'coat', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'cap', hatCol: 'navy', build: 'slim' }, plan: '0 -; 8 watch-house@-1,.3 writeon; 12 heart:poor@-.6,1.2 look; 15 watch-house@-1,.3 read; 19 heart:poor@-.6,1.2 look; 22 night-cafe@-2.2,.6 drinksit; 23.5 -' }, `
stranger
Constable Quill. Two Ls. Before you say it: yes, one of them. They noticed when they hired me.
Can I help? That's not a figure of speech. It's nine at night and nobody's asked me yet.
known
In there I'm the siltie. Out here I'm the uniform. I eat my sandwich on the bridge.
I passed the sergeant's exam. Twice. The second time they thought there'd been an error with the first.
My gran won't have the coat in the house. I hang it on the gate. The neighbours salute it.
trusted
I joined because somebody took my brother's name down wrong and it cost him two years. I thought, I'll be the one with the pencil.
I've seen things go in Dray's desk that never came out. I count them. I don't write it down. There. That's the worst thing about me.
cold
Move along, please.
rise
A woman in Tallow End asked me in. For tea. I sat on the very edge of the chair. I think we were both waiting for me to arrest something.
fall
I got spat at from both pavements. Same street. There's a kind of balance in it.
when o:quay
He was cold when they found him. I touched his hand. That's not an hour. That's most of a night. I put it in my report and my report's been "tidied".
when o:list
I took her statement. Four pages. I numbered them. I put it in the tray myself.
when o:sergeant
If I stand up, I do it once. I'd like it to be the right day.
when f:nessa=stood
They've put my locker in the corridor. It's all right. It's nearer the door.
when e:sergeant=fell
Acting Sergeant. "Acting." I said that's all right, I've been acting since I got here.
ask about the Watch
There's good ones. They're quiet. That's how you know them, and that's what's wrong.
ask what she's called at work
"Webs." It's meant to be friendly. That's what they tell me when I don't laugh.
ask about the exam | r:nessa>=2
Ninety-one. Dray got fifty-four. I wasn't looking for it. It was pinned to a dartboard.
do Walk her beat with her | beat
`);

crFolk('plumm', { name: 'Constable Hob Plumm', age: 45, q: 'lamps', job: 'the Watch', look: { skin: 's6', hair: 'fringe', hairCol: 'h3', eyes: 'sleepy', brows: 'soft', mouth: 'smile', marks: 'rosy', top: 'shirt', topCol: 'sky', outer: 'coat', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'cap', hatCol: 'navy', build: 'stout' }, plan: '0 -; 9 watch-house@2.2,.4 stretch; 12 mission@-1.2,.4 eatsit; 14 bathhouse@1.8,.5 lean; 17 watch-house@2.2,.4 lean; 20 night-cafe@3,.6 eatsit; 23 -' }, `
stranger
Lovely evening. I didn't see a thing.
If it's a cat, I'm your man. If it's worse than a cat, there's a form.
known
I've got a system. I walk loud. By the time I'm there it's over, and everybody's had a chance to be sensible.
There's always somebody wants you to do something. Hardly anyone ever says what, though.
Pearl's put an extra egg on. She says I'll need it. Nobody's said what for.
trusted
I got a medal once. River business. It was easy, that. You just jump. It's all the other days.
I know what he does. I walk loud, don't I? I walk as loud as I can.
cold
I'd rather you didn't tell me anything.
rise
Quiet night. Really quiet, I mean. Not the other sort.
fall
I've started doing the long way round. It's good for the feet.
when o:sergeant
They've asked me what I saw. I said, "When?" They said, "Any time, Constable." I've been thinking about it since Tuesday.
when f:plumm=spoke
I said it. My ears went. I heard somebody say it, and it was me.
ask what he saw | o:quay
The morning after, the sergeant had a new pencil. Silver. He's not a pencil man.
ask about the medal | r:plumm>=2
Somebody's looking after it for me.
do Finish his chips with him | chips
`);

crFolk('thacke', { name: 'Captain Rosalind Thacke', age: 59, q: 'lamps', job: 'the Watch', look: { skin: 's7', hair: 'bob', hairCol: 'h6', eyes: 'focused', brows: 'thin', mouth: 'neutral', marks: 'none', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'shoe', shoesCol: 'black', glasses: 'rect', pin: 'star', build: 'slim' }, plan: '0 -; 8 watch-house@.2,.1 read; 12 guildhall@1.4,.6 talk; 14 watch-house@.2,.1 read; 19 -' }, `
stranger
If it's a complaint, it goes in writing. If it's a compliment, I'd need a moment to sit down.
I'm told I'm careful. It's never been said as praise.
known
Thirty-four years. I've never taken so much as an apple. I've also never asked who was eating them.
A case has to be right before I move. By the time it's right, it's generally old.
trusted
I keep my resignation in the top drawer. I update it. The style's improved.
cold
You have my attention. It isn't a pleasant thing to have.
when o:quay
An hour. I read the note I'd sent congratulating him. I'd like you to know that I read it twice.
when o:list
There's no statement in the tray. There's a gap in the numbers where it would have been. I noticed. I'm noticing it now, to you.
when o:sergeant
Bring me something that will stand up in a room with his friends in it. Not something true. I've plenty of things that are true.
when e:sergeant=failed
I signed the finding. "Insufficient." It's a very good word. You could hang a coat on it.
ask what she'll do about Dray
What I can prove. It's a short list and he knows what's on it.
ask why she's so careful | r:thacke>=2
I moved too soon once. I was right. He walked, and the witness didn't.
`);

crFolk('graile', { name: 'Simeon Graile', age: 46, q: 'poor', job: 'the chemist', gone: 'f:graile=gone', look: { skin: 's6', hair: 'side', hairCol: 'h2', eyes: 'closed', brows: 'thin', mouth: 'small', marks: 'none', top: 'shirt', topCol: 'white', outer: 'lab', outerCol: 'white', top2Col: 'white', bottom: 'trousers', bottomCol: 'grey', shoes: 'loafers', shoesCol: 'black', glasses: 'wire', tie: 'bow', tieCol: 'forest', build: 'slim' }, plan: '0 -; 9 chemist@.6,.1 read; 13 chemist@.6,.1 idle; 18 -; 21 chemist@.6,.1 cold; 22 -' }, `
stranger
Something for the chest? Everybody's something for the chest.
We close at six. The bell sometimes goes later. It's the cat.
known
I wanted to do research. One sells a great deal of corn plaster while one is waiting.
It soothes. That's all it says on the packet. "Soothes." I wrote that. It's not a lie. It's a very small word.
cold
I'm calling the Watch. I have their number. I have a particular one's.
when o:hush
People buy what they buy. I don't follow them home.
when f:graile=turned
I sleep now. Badly, but by myself. Without help, I mean.
ask about the cough powder
It's a sedative. In a responsible dose. I print the dose on the packet. In a responsible size of print.
ask who makes it | r:graile>=2
It comes. I sign for a sack of bone meal. The roses in this town must be extraordinary.
`);

crFolk('pike', { name: 'Oswin Pike', age: 54, q: 'town', job: 'the grocer', look: { skin: 's6', hair: 'norwood7', hairCol: 'h3', eyes: 'dot', brows: 'angled', mouth: 'neutral', facial: 'moustache', marks: 'rosy', top: 'shirt', topCol: 'white', pattern: 'stripes', patCol: 'sky', outer: 'apron', outerCol: 'forest', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'shoe', shoesCol: 'black', build: 'stout' }, plan: '0 -; 8 grocer@.8,.1 idle; 12 grocer@.8,.1 talk; 18 -' }, `
stranger
Fresh in this morning. For you, I'd say the pears.
We get all sorts. I keep a stick for some of the sorts.
known
I've nothing against them. I've just noticed they're always the ones standing outside when I lock the door.
It's my shop. If I say it's gone, it's gone. The lentils were gone. They were gone to him.
My father had this counter. He'd serve a horse if it had money. Different times.
cold
We're closed. To you. The sign's for the others.
when f:pike=lost
Takings are down a third. I've written to the paper. They said it was a very good letter.
when f:pike=turned
She comes in Tuesdays now. Mrs Sedge. Counts the change out loud. I don't say anything. I hold the door. It's heavy, that door.
when e:first
I marched. My feet hurt. I got home and the wife had gone to theirs with a cake.
ask why he won't serve them
I never said won't. I said out of stock.
You let one in and the good customers go. I've not seen it happen. I've heard about it, from people who've heard about it.
`);

crFolk('kit', { name: 'Kit Rowan', age: 33, q: 'lamps', job: 'boatman', gone: 'f:kit=gone', look: { skin: 's2', hair: 'undercut', hairCol: 'h2', eyes: 'almond', brows: 'thick', mouth: 'whistle', facial: 'goatee', marks: 'sunkissed', top: 'jumper', topCol: 'navy', outer: 'raincoat', outerCol: 'olive', bottom: 'cargo', bottomCol: 'black', shoes: 'wellies', shoesCol: 'black', hat: 'beanie', hatCol: 'charcoal', build: 'broad' }, plan: '0 landing@.8,.2 lift; 3 -; 12 quay@-1.4,.4 sit; 17 night-cafe@3.4,-.2 eatsit; 21 landing@.8,.2 smoke' }, `
stranger
Fishing? No. I'm just wet.
I take things from there to here. I don't open them. That's the job: not opening them.
known
Night's better on the water. In the day you can see what you're floating on.
I counted the sacks once. Forty. I was paid for thirty-eight. So somebody else can count too.
cold
Wind's changing.
when o:hush
Bone meal, it says. I've carried bone meal. It doesn't make you yawn.
when f:kit=turned
I told them the whole of it. It took nine minutes. Six years, and it took nine minutes.
ask what he carries
Sacks. Ask me what's in them and I'll tell you what's on them.
ask who pays
A tin, under a thwart. Friday it's full. It's the politest job I ever had.
`);

crFolk('juno', { name: 'Juno Tarn', age: 36, q: 'town', job: 'the Fleet Echo', look: { skin: 's4', hair: 'pixie', hairCol: 'h0', eyes: 'focused', brows: 'curious', mouth: 'smirk', marks: 'none', top: 'polo', topCol: 'rust', outer: 'trench', outerCol: 'khaki', bottom: 'chinos', bottomCol: 'navy', shoes: 'shoe', shoesCol: 'tan', bag: 'messenger', bagCol: 'chocolate', glasses: 'square', build: 'average' }, plan: '0 -; 9 printer@1,.2 writeon; 13 court@2.2,.8 writeon; 16 printer@1,.2 smoke; 21 night-cafe@-2.8,1.2 writeon; 24 -' }, `
stranger
On the record, off the record, or drunk? I take all three.
Tarn, the Echo. I do weddings, drains and murder. This week it's drains.
known
My editor cuts from the bottom. So I've started putting the truth in the first line. He's started cutting from the top.
Do you know who our biggest advertiser is? Go on. They've a very nice typeface. "Land".
trusted
I wrote the Marrish piece. Three years ago. "Tallow End: A Problem." I needed the rent. Amma Sedge has it on the wall by the stove. She's never said a word about it.
cold
No comment. See? Horrible, isn't it?
when o:quay
Arrested in an hour, and we had it set in type in fifty minutes. Think about that. I am.
when o:list
I can print his name or I can print hers. My editor would like it the wrong way round.
when f:paper=printed
It ran. Page one, above the fold. The windows went at midnight. Best night of my life, I was sweeping glass till four.
ask about the paper
We print what's paid for. On Sundays Lucan Pryor's ashamed, and we do a page on gardens.
ask what she'd print | r:juno>=2
Anything with two names and one piece of paper. That's all it takes. You'd be amazed how rarely anybody's got the paper.
`);

crFolk('stane', { name: 'Petra Stane', age: 57, q: 'town', job: 'the Land Company', gone: 'f:stane=out', look: { skin: 's0', hair: 'sweep', hairCol: 'platinum', eyes: 'almond', brows: 'thin', mouth: 'smile', marks: 'none', lips: 'nude', dress: 'shirtdress', dressCol: 'stone', outer: 'coat', outerCol: 'cream', shoes: 'heels', shoesCol: 'stone', earrings: 'pearls', necklace: 'pearls', bag: 'shoulder', bagCol: 'camel', build: 'slim' }, plan: '0 -; 10 landco@.9,.1 talk; 13 guildhall@2.4,.4 talk; 16 landco@.9,.1 read; 18 -' }, `
stranger
How nice. One so rarely meets the public on foot.
We drain. We plant. We build. People do so like to have been improved, afterwards.
known
Tallow End is a sentiment. I've nothing against sentiment. But I wouldn't put a sewer under it.
My grandfather held the map while they drew the line. He used to say his arm got tired.
The lamps? We're looking into it. That's what looking is.
cold
I've asked about you. Such a small file.
when o:hush
A sleeping powder! Well. I'd have thought they slept enough.
when f:loach=stay
They're staying, I hear. How brave. Do tell them the rent's reviewed in spring.
ask about the marsh people
They were compensated. I've seen the receipts. Beautiful thumbprints.
ask about the Orrin fields
Best soil in the county. It's the bone in it, they say. We put on a great deal of meal.
`);

/* the ones who mostly live in the cases */
crFolk('leonie', { name: 'Leonie Pell', age: 36, q: 'town', job: 'a widow', only: 's:quay-1', look: { skin: 's1', hair: 'bun', hairCol: 'h2', eyes: 'round', brows: 'soft', mouth: 'small', marks: 'none', dress: 'knit', dressCol: 'black', outer: 'coat', outerCol: 'black', shoes: 'flats', shoesCol: 'black', build: 'average' }, plan: '0 -; 10 good-house#1@.7,.1 cold; 13 -; 16 good-house#1@.7,.1 idle; 18 -' }, `
stranger
I'm told I should sit down. I've been sitting since Tuesday.
They sent a wreath. The Company. It's got a ribbon with a stamp on.
known
He counted things. Stairs, spoons. He'd say, "Forty-one, Leonie," and I'd say, "Lovely."
trusted
I was going to leave him, you know. In the spring. Now I never will have.
when f:dav=free
I walked down to Tallow End. I didn't know what I'd say. His mother gave me a bowl of soup. I didn't say anything.
when e:quay=buried
They've told me it's closed. It's a funny word for it. It isn't.
ask about Edgar
He was dull. I want somebody to know that. He was a good dull man and he found something out.
`);
crFolk('marta', { name: 'Marta Vey', age: 31, q: 'town', job: 'typist, the Land Company', look: { skin: 's7', hair: 'fringe', hairCol: 'h1', eyes: 'glance', brows: 'soft', mouth: 'small', marks: 'none', top: 'blouse', topCol: 'blush', outer: 'cardigan', outerCol: 'sage', bottom: 'pleated', bottomCol: 'charcoal', shoes: 'flats', shoesCol: 'black', glasses: 'oversized', build: 'slim' }, plan: '0 -; 9 landco@-1,.3 cold; 9.5 -; 12.5 landco@-1.4,.6 eatsit; 14 -; 17.5 tram@-1,.4 cold; 19 -' }, `
stranger
I just type it. I don't read it. You learn not to, it slows you down.
known
There are two sets of drawers. One set's got a key. I've never seen it opened in daylight.
I type forty words a minute and I could tell you none of them. That's my reference.
trusted
I do read it. Of course I read it. I've got it all in my head, with the commas.
when o:quay
His chair's been taken away. Not him: the chair. By nine the next morning.
when f:marta=spoke
I gave my notice. I typed it. I've never typed anything so slowly.
ask about Edgar Pell
He sharpened my pencils. He'd do it without saying. I thought it was a bit odd. I've not been able to write with one since.
`);
crFolk('stroud', { name: 'Gideon Stroud', age: 42, q: 'town', job: 'was a foreman', look: { skin: 's0', hair: 'crop', hairCol: 'h3', eyes: 'focused', brows: 'angled', mouth: 'neutral', facial: 'beard', marks: 'none', top: 'henley', topCol: 'charcoal', outer: 'jacket', outerCol: 'olive', bottom: 'jeans', bottomCol: 'denim', shoes: 'boot', shoesCol: 'tan', pin: 'sun', build: 'broad' }, plan: '0 -; 8 quay@2.2,.6 lean; 12 tram@2.4,.6 talk; 17 barber@1.2,.3 talk; 20 -' }, `
stranger
Fleetwater First. It's not against anyone. It's just an order. Like a queue.
Sign or don't sign. I'll remember either way.
known
I'd forty men under me. Then I'd none. They said a marsh gang would do it for half. I never saw a marsh gang. I saw half.
My lad's a joiner. He's gone up north. I tell people he's visiting.
trusted
Some nights I read the leaflet back and I think, who wrote this? It's got a semicolon in it.
cold
We know where you eat.
when e:first
I went and stood at that door. The burnt one. Nobody made me. I couldn't smell the sea for a week.
ask who pays for the leaflets
Well-wishers. It comes in an envelope. Good paper. Heavy. I thought, somebody takes us seriously.
ask about his job
The Land Company let us go on the Friday. On the Monday they sent a fellow round with a petition. He was very sorry for us.
`);
crFolk('merridew', { name: 'Aldous Merridew', age: 51, q: 'town', job: 'school governor', gone: 'e:list=convicted', look: { skin: 's6', hair: 'side', hairCol: 'h6', eyes: 'happy', brows: 'soft', mouth: 'smile', marks: 'none', top: 'shirt', topCol: 'white', outer: 'coat', outerCol: 'camel', bottom: 'trousers', bottomCol: 'grey', shoes: 'loafers', shoesCol: 'chocolate', tie: 'tie', tieCol: 'burgundy', scarf: 'plain', scarfCol: 'cream', glasses: 'half', build: 'average' }, plan: '0 -; 10 school@1.1,.3 talk; 13 guildhall@3.2,.8 talk; 16 good-house#0@.8,.2 read; 18 -' }, `
stranger
Good evening. Isn't it? One should say so more.
I'm on the hospital committee, for my sins. And the school. And the library. I can't say no, my wife tells me.
known
One does what one can for the lower town. One goes down there. One sees for oneself.
cold
I'd be very careful, if I were you, about what you repeat. I say it as a friend of the court.
when o:list
There's some unpleasant story going about. The poor creature. I hope someone's looking after her.
when e:list=named
Seventeen letters of support. Fewer than I'd have expected, frankly.
ask about the hospital fund
Eleven thousand, last year. People are so generous when you know what to ask them about.
`);
crFolk('edgar', { name: 'Edgar Pell', age: 39, q: 'town', job: 'clerk', look: { skin: 's6', hair: 'side', hairCol: 'h2', eyes: 'round', brows: 'soft', mouth: 'small', facial: 'none', marks: 'none', top: 'shirt', topCol: 'white', outer: 'coat', outerCol: 'grey', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'shoe', shoesCol: 'black', glasses: 'round', tie: 'tie', tieCol: 'navy', scarf: 'plain', scarfCol: 'mustard', build: 'slim' }, plan: '' }, '');

/** Clothes: where the wardrobe has no such cut, the nearest it has. */
for (const id in CR_FOLK) { const L = CR_FOLK[id].look; if (L.bottom === 'pinstripe') L.bottom = 'trousers'; if (['hoodie', 'cardigan', 'coat', 'lab', 'jacket'].includes(L.outer)) L.outer = { hoodie: 'bomber', cardigan: 'gilet', coat: 'trench', lab: 'trench', jacket: 'denim' }[L.outer]; }
