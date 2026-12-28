/* ============================================================
   THE CITY AFTER DARK, CASE E: FLEETWATER FIRST. Hedda and Piers Loach live by the pump. First there is a word on their door, then a stone, then a march.
   The leaflet has a semicolon in it. Whoever pays for it wants the street empty, not angry; angry is only cheaper.
   Nothing the player says that night decides anything. There is one day to go round and ask people to stand at a door, by talking to them in the street,
   and each of them answers from how they have been treated all along (CR_ASKS). Hedda keeps the list, with ticks. Then the two of them decide.
   Finds e-*: brush leaf stone tick. Flags loachdoor stroud leafprint at-<who> loach. Ends: stay left.
   ============================================================ */
crTable(CR_STEADY, {
  'first-scrub': { title: 'Whitewash and lye', ask: 'Long strokes, with the grain. Press when the brush is in the light part.', press: 'Scrub', good: ['The G comes off, and leaves a sort of ghost.', 'That has got the worst of it. You can read it only if you know.', 'Piers says that you have a good arm. He says it to the bucket.', 'It is a door again. It is a very clean one.'], bad: ['You have made it larger.', 'It has gone up your sleeve.', 'That was the varnish.', 'Hedda says, leave that bit. It looks like a cloud.'] },
  'first-bucket': { title: 'Hand to hand', ask: 'A line, from the pump to the door. Take it, turn, and let it go when it is in the light part.', press: 'Pass it on', good: ['The handle is wet, and somebody\'s hand is under it already.', 'You do not see whose hand it is. It is there every time.', 'It hisses. That is a good noise.', 'Somebody at the far end is laughing, or crying, or coughing.'], bad: ['Half of it goes down your front.', 'You turned too soon, and there was nobody there. Then there was.', 'You drop it. Another one comes. They keep on coming.', 'You burn your hand. You find that out on Thursday.'] },
});
crTable(CR_COMPARE, { 'first-paper': { title: 'Good paper', ask: 'Hold it up to the lamp. Somebody has bought this by the ream.', one: ['leaflet', 'Through the Loaches\' door'], of: [['paperecho', 'The Fleet Echo', 'You can see your thumb through it. Juno says that you can see the editor through it.'], ['papercouncil', 'The Guildhall', 'A better sort. There is a G in it, with a little crown on. It is not that one.'], ['paperland', 'The Land Company, to a tenant', 'The same weight, the same tooth, and the same two letters when the light comes through. It even has the same way with a semicolon.', 1]], find: 'e-leaf' } });
/** One day to ask in. For each of them: what it needs, what they say if they will, what they say if they will not. */
const CR_ASKS = { first: { on: 's:first-3 !s:first-4 o:first', label: 'Ask them to stand at the Loaches\u2019 door tonight', flag: 'at-', who: crTable({}, {
  amma: ['', "I was coming anyway. I've got a pan on. People stand better when they've had something.", ''],
  mreeve: ['', "Put my chair by the step. I'm eighty. They'll have to say excuse me.", ''],
  dav: ['r:dav>=1', "I'll stand. I won't hit anybody. Tell them that. That's the hard bit, and I'd like it noticed.", "I've just come out of a cell. I'm not going to go and stand where they can count me. Sorry. I am sorry."],
  jory: ['r:jory>=1', "I hung that door. I'd like to see they do it properly.", "I've got the cart packed. It's always packed. No offence, but I don't know you."],
  orsolya: ['r:orsolya>=1', "I'll bring the wet sheets. What? You put a wet sheet on a fire. I'm not only pretty.", "I've sixty shirts for the hill tonight. They won't like it if I'm seen. And I don't know who's asking me, do I?"],
  gannet: ['r:gannet>=1', "Four rounds. I can do four rounds of standing. Tell her I'll take the left.", "I'm sixty-one, son or daughter, whichever you are. Find somebody who owes you."],
  balthazar: ['r:balthazar>=2', "I'll shut the house. I'll bring the house. It's eleven men and a fiddle, and none of them's quite sure what year it is.", "I've a licence I haven't got. I can't be stood next to anything."],
  tamsin: ['r:tamsin>=2', "I'll bring the bag. I'd like not to open it.", "I'll be at the clinic. Somebody'd better be. You'll be sending me them after, one way or another."],
  pearl: ['r:pearl>=2', "Shut? On a Saturday? Oh, go on. I'll do egg.", "I can't shut, love. If I shut there's nowhere for anybody's sister to be."],
  magda: ['r:magda>=2', "They stood at our door the night of the raid. Not many. I wrote it down. There'll be eleven of us, in our good coats.", "Did they come when it was us? I'm asking. I keep a book."],
  bruno: ['r:bruno>=2', "It's a door. I'm familiar with the principle.", "I've a door. If I leave it to stand at another, which is the door? No. I'm sorry. That isn't philosophy. It's the rota."],
  nadia: ['r:nadia>=2', "Unlawful assembly's twelve or more with a common purpose. We'll tell them that we've all got different ones.", "If I'm arrested I don't sit the exam. I'm telling you the real reason. I could have told you another."],
  rufus: ['r:rufus>=1', "I'll bring the plant. It's faced worse.", "They break wrists, that sort. I've had mine done."],
  delphine: ['r:delphine>=2', "I'll come. A third of the evening.", "I have a shop with a window in it."],
  clemence: ['r:clemence>=1', "I'll wear the full rig. They were all christened by somebody.", "I'll pray. Yes, I know. I heard it as well."],
  caspian: ['r:caspian>=2', "I'll come straight from the stage. Darling, they'll have to charge at sequins.", "They'd do my face. I know how that sounds. It's the only one I've got to sing with."],
  lily: ['r:lily>=2', "What does one wear to it? Don't answer that. I know exactly.", "I'm not good in a crowd with men in it. Not this year."],
  kit: ['r:kit>=2', "I've got a pump on the boat. It'll reach, if somebody holds my legs.", "Tide's at ten. It's always at ten, when it's that sort of night."],
  nessa: ['r:nessa>=3', "I'll be there. I haven't decided about the coat. If I wear it I'm the Watch, and if I don't I'm one of them. I'll bring it, and see.", "I'm on duty. They've sent me to the other side of the river, to mind a statue. They're not stupid."],
  plumm: ['f:plumm=spoke|r:plumm>=4', "I'll walk round and round it. Loud.", "I could be nearby. I'm often nearby."],
  thacke: ['r:thacke>=2', "I've been asked in writing to have nobody available. I'm not nobody. What time?", "I've had a letter from the Guildhall. It says that it's a parade."],
  pike: ['f:pike=turned|r:pike>=3', "I can't stand there. I've customers. I'll leave the light on in the shop. All night. It shines right up that lane. I'll say that I forgot.", "I've nothing against them. I've said so. I said it to the committee."],
  juno: ['r:juno>=1', "I'll come. I'll have a notebook. I don't know if that's standing, or watching. I'll try and do both.", "I'm on the parade. That's what he's called it. In the headline."],
  marta: ['r:marta>=2', "I typed that leaflet. I put the semicolon in. I wanted somebody to notice. Yes. I'll come.", "I'd lose my place. I'm sorry. I've a mother."],
}) } };
/** How many said that they would. */
function _crDoorCount() { return crKeys('f.at-').filter(k => crGet(k) === 'yes').length; }
CR_WEIGH.door = () => _crDoorCount() >= 5; CR_WEIGH.thin = () => _crDoorCount() >= 2;
CR_WEIGH.stay = () => _crDoorCount() >= 5 || _crDoorCount() >= 3 && crRegard('hedda') >= 3;

crScene('first-1', { heavy: 1, title: 'Only paint', place: 'cr-heart-poor', back: 'cr-row', hour: 7.6, who: ['piers', 'hedda'], ask: 'amma', opens: 'first', flags: { loachdoor: 'paint' }, skip: 'Somebody had painted GO HOME on the Loaches\u2019 door. Piers was scrubbing it off. He was born in that house.' }, `
@flag loachdoor paint
@cast piers -.5 -1.9 scrub
@cast hedda .7 -1.2 folded
@cast orsolya -3.4 .2 idle
@me
@cam wide piers 3
= Fleetwater First
~ Half past seven, by the pump. Piers Loach is scrubbing his front door. He's got as far as the G.
@cam close piers 2
~ GO HOME. Whoever did it has made the letters very neat, and run out of room for the last one.
@cam two hedda 1.4
@face hedda me
HEDDA: He was born in that house.
PIERS: In the back room.
HEDDA: In the back room. So I said, he's gone home. He's in there now, having a wash. What more do they want?
@pose piers idle
PIERS: It's only paint.
@wait 1
~ There's a leaflet on the step. It's been put there tidily, with a stone on it, so that it shouldn't blow away.
[ Take the other brush
  @steady first-scrub
  @cam two piers 1.4
  ?f:first-scrub=good
    PIERS: You've done a door before.
  ?else
    PIERS: Well. It's a cleaner sort of mess.
  ?end
  HEDDA: You've got it all up your arm. Come here. That's a good sleeve. It was.
  @find e-brush
  @regard piers 3 brush
  @regard hedda 3 brush
  @regard orsolya 1 brush
[ "Have you told the Watch?"
  @wait 1
  HEDDA: We told them about the one before. They came round and asked us who we'd upset.
  @regard hedda 1 brush
[ "I'm sure they don't mean you."
  @wait 1.6
  PIERS: No. No, I expect not.
  @cam close hedda 1.4
  HEDDA: Who do they mean, then? Go on. Give me a name. I'll pass it on to her.
  @regard hedda -3 brush
  @regard piers -1 brush
[ Say good morning, and go round the wet bit
  ~ "Good morning," says Piers. He always does. You're at the corner before you hear the brush begin again.
  @regard hedda -2 brush
  @regard piers -1 brush
  @regard orsolya -1 brush
]
@cam wide hedda 1.6
@go orsolya -2.2 -.2 2
ORSOLYA: There's a march on Saturday. It's in the paper. They've got a band for it.
HEDDA: I know they have. I did the banner.
@wait 1.4
@cam close hedda 1.6
HEDDA: They paid in advance. Gold on blue, a double seam. I sat there and sewed on the first F, and I thought, that's a nice F. Then I sewed on the other one.
@wait 1
HEDDA: Take that leaflet with you. It's got a semicolon in it. I never in my life saw a docker with a semicolon.
`);

crScene('first-2', { title: 'A semicolon', place: 'cr-printer', back: 'cr-landco', hour: 17, who: ['juno', 'marta'], finds: ['e-leaf'], skip: 'The leaflet was on Land Company paper. Juno Tarn could print that, if anybody would let her. Marta Vey had typed it.' }, `
@cast juno .3 .7 sit
@cast marta -.7 -1.35 writeon
@me
@cam wide juno 2
~ The Land Company, after five. The stairs are empty. Marta Vey's working late, and she's left the door open. Juno Tarn's sitting there with her hat on, and a bag full of paper.
JUNO: I'm not here. I'm at the dentist.
MARTA: I've only gone out for ribbon. I've been out for twenty minutes.
@cam two juno 1.4
JUNO: "Work ; and room ; for our own." You know what they charge by, at the printer's? Lines. Nobody pays for a semicolon by accident. Hold it up to the lamp.
@compare first-paper
@cam two juno 1.4
@wait 1
JUNO: They let forty men go on a Friday. And on the Monday they gave them somebody to be angry with. It's really very well organised.
@cam close marta 1.6
MARTA: It's the row by the pump. They want it for a warehouse. It's cheaper if people leave. If they're asked to leave, there's a form, and a payment. If they're frightened, it's only the paper.
@wait 1.2
MARTA: I typed it. I put the semicolon in. I thought, somebody'll see that, and they'll wonder.
[ "Print it. The paper, the row, the warehouse."
  @face juno me
  JUNO: It'll be on page four, under the drains. But it'll be there on Saturday morning, and some of them can read.
  @flag leafprint yes
  @regard juno 2 leaf
[ "Let me show it to Stroud first. He doesn't know."
  @wait 1.2
  JUNO: You think that he'll thank you?
  ~ You don't. You find Gideon Stroud on the dock, next morning, with a rolled-up banner. You hold it to the light for him. He looks for a long time.
  ~ "Forty men," he says. "They sent round a fellow. He was sorry for us." He folds it up, very small. He doesn't give it back.
  @flag stroud doubt
  @regard stroud 3 leaf
[ "Will you say that you typed it, Miss Vey?"
  @wait 1.6
  MARTA: I've got a mother.
  @wait 1
  MARTA: Ask me on Saturday.
  @regard marta 2 leaf
]
JUNO: It won't stop them. You know that? You can't put a crowd right by handing it a footnote.
`);

crScene('first-3', { title: 'With ticks', place: 'cr-heart-poor', back: 'cr-row', hour: 11, who: ['hedda', 'piers'], finds: ['e-stone'], skip: 'A stone came through the window. Hedda had made a list of everybody who would notice if they went. You said you would go round and ask.' }, `
@cast hedda .6 -1.3 notes
@cast piers -1.6 -1.6 idle
@cast amma -3.6 .3 folded
@me
@cam wide hedda 2
~ There's a board where the left-hand window was. Piers has cut it very straight.
@find e-stone
PIERS: It's only a stone. It was the pane that always rattled.
HEDDA: What's it only next, Piers?
@wait 1.4
@cam two hedda 1.4
@face hedda me
HEDDA: He's been offered work over the border. It's dry. There's a cart at five on Sunday morning, if we want it.
HEDDA: I'm vain. I'm not brave. People get the two mixed up, because of the hats. So I've made a list. Who'd notice? That's all it is. Who'd come out on the step on Monday, and say, "Oh"?
@cam close hedda 1.4
~ It's on the back of a dress pattern. There are twenty-four names. There are a good many she's never spoken to. There aren't any ticks.
[ "Put me down."
  @wait 1.2
  ~ She looks at you over the paper. She licks the pencil.
  HEDDA: One.
  @regard hedda 2 tick
[ "I'll go round and ask them."
  HEDDA: You're not to beg. If you beg I'll know. I can always tell when a thing's been taken in.
  @regard hedda 2 tick
[ "There might be more than you think."
  HEDDA: There might be fewer. I do sums for a living. It's all sums, a dress.
  @regard hedda 1 tick
]
@cam two amma 1.4
@face amma me
AMMA: They come up from the bridge at ten. Go and see people. Don't make them a speech. They've had speeches. Just ask them if they'll stand at a door.
AMMA: And if they say no, you say "all right". You don't know what they've got at home.
~ You've got until tonight. You can find them in the street, wherever they usually are.
`);

crScene('first-4', { heavy: 1, title: 'Saturday', place: 'cr-heart-poor', back: 'cr-row', hour: 22, who: ['hedda', 'stroud'], ask: 'amma', flags: { loachdoor: 'burnt' }, skip: 'They came with torches. Whoever had said they would stand there stood there. Somebody threw one anyway. The door burned, and it was put out by hand.' }, `
@black on
@fire 0
@cast piers -.9 -1.7 idle
@cast hedda .2 -1.7 folded
@cast amma -1.8 -1.3 idle
@me
?f:at-bruno=yes
  @cast bruno -.2 -1.0 folded
?end
?f:at-dav=yes
  @cast dav 1.7 -1.2 folded
?end
?f:at-magda=yes
  @cast magda -2.7 -1.0 folded
?end
?f:at-clemence=yes
  @cast clemence 2.5 -.9 folded
?end
?f:at-orsolya=yes
  @cast orsolya -3.5 -.8 carrysack
?end
?f:at-gannet=yes
  @cast gannet 3.2 -.6 idle
?end
?f:at-nessa=yes
  @cast nessa 1.2 -.4 idle
?end
?f:at-pearl=yes
  @cast pearl -1.3 -.4 folded
?end
?f:at-jory=yes|f:at-rufus=yes|f:at-nadia=yes|f:at-balthazar=yes|f:at-tamsin=yes
  @cast collar 3.9 -1.2 idle
?end
?f:at-jory=yes|f:at-rufus=yes|f:at-nadia=yes|f:at-balthazar=yes|f:at-tamsin=yes
  @cast washer -4.3 -1.0 idle
?end
?f:at-mreeve=yes
  @cast mreeve .9 -1.1 sit
?end
@wait .8
@black off
@cam wide hedda 3
~ Ten o'clock. You can hear the band. It's playing something cheerful.
?f:at-mreeve=yes
  MREEVE: Is that them? They're flat.
?end
?!w:thin
  @cam wide hedda 3
  ~ You'd thought that there might be more. It's Amma, and it's you. There's a light on in a window across the way, and then there isn't.
  HEDDA: Well. I said it was sums.
?else
  ?f:at-bruno=yes
    ~ Bruno Kess has come. He's found the exact middle of the step, and he's standing on it.
  ?end
  ?f:at-dav=yes
    ~ Dav's got his arms folded, with a fist shut up in each elbow, where he can keep an eye on them.
  ?end
  ?f:at-magda=yes
    ~ And there are eleven people from the lamps, in their good coats, in a row. Magda Rook's counting them, from habit.
  ?end
  ?f:at-clemence=yes
    ~ Sister Clemence is wearing everything she's got. She rattles.
  ?end
  ?f:at-gannet=yes
    ~ Gannet Cole takes the left.
  ?end
  ?f:at-nessa=yes
    ~ Nessa Quill came along the wall. She stopped at the corner. You saw her put the coat on.
  ?end
  ?f:at-pearl=yes
    ~ Pearl's got eggs in her pockets. She says that they're to eat.
  ?end
  ?f:at-pike=yes
    ~ At the end of the lane there's a light on in the grocer's. It shines all the way up. He must've forgotten it.
  ?end
  @cam far hedda 3
  ?w:door
    ~ They've run out of doorstep. It's gone round the pump, and back along the wall. Hedda's looking at it all with her mouth a little open. For once she can't think of anything rude.
    PIERS: Good evening. Good evening. Good evening.
    ~ And every one of them says it back.
  ?else
    ~ It isn't many. It's enough so that you'd have to look at each of them.
  ?end
?end
@fire 1
@snd crowdlow
@cast stroud -1.4 3.6 torch
@cast marcher .8 3.8 torch
@cast marcherb 2.4 3.6 torch
@go stroud -.9 1.7 4
@go marcher .8 1.9 4
@go marcherb 2.2 1.8 4
@wait 2.6
@cam wide stroud 2
~ Then they come round by the pump, and the tune stops, one instrument at a time.
~ It's a very good banner. Gold on blue. You can see it's a double seam from here.
@cam two stroud 1.6
@face stroud hedda
?f:leafprint=yes
  ~ There aren't as many as there were at the bridge. Some of them have got a page of the Echo in their pockets, folded to the drains.
?end
STROUD: It's not against anyone. We're walking. It's a public street.
@cam close hedda 1.4
@face hedda stroud
HEDDA: Your hem's going, Mr Stroud. On the left. Bring it round on Monday, I'll do it for nothing.
@wait 1.6
@cam wide stroud 1.6
~ Somebody laughs. It's on the wrong side, and it stops very quickly.
[ Go and stand on the step with them
  @wait .8
  ~ You go and stand on the step. There's room. There's always room for one.
  @regard hedda 2 step
  @regard piers 2 step
[ "Who paid for the banner, Stroud?"
  ?f:stroud=doubt
    @cam close stroud 1.6
    @wait 1.6
    ~ He looks at you. He looks at the banner. His hand goes to his inside pocket, where there's a piece of paper, folded very small.
  ?else
    STROUD: Well-wishers.
    ~ It's a good question. It falls down in the mud between you, and nobody picks it up.
  ?end
[ Film their faces
  ~ You lift the camera. It isn't brave, exactly. But you see the caps come down, all along the front, one after another. They hadn't thought of themselves as people you could recognise.
  @regard juno 1 step
]
@wait .6
@cam wide marcher 1.4
@face marcher hedda
MARCHER: Get on with it!
@go marcher .5 .5 1
@pose marcher strike
@snd glass
@fire 2
@hurt
@cam wide hedda 1.4
~ It isn't anybody's decision. It never is. It goes over their heads, turning over quite slowly, and it goes in at the bottom of the door.
@wait 1.2
@cam close stroud 1.4
~ You're looking at Gideon Stroud when it catches. You'd like to say that he looked pleased.
@go marcher 3 3.8 2
@go marcherb 4 3.8 2
@wait 1
@off marcher
@off marcherb
@cam wide hedda 1.6
?f:at-bruno=yes
  @go bruno -3.4 .5 1.4
?end
?w:thin
  @go hedda 2.7 .3 1.6
  @go piers 3.4 .8 1.8
  AMMA: Pump!
  ~ Nobody makes a speech. There's a line, from the pump to the door. You're in it. You don't remember getting into it.
  @steady first-bucket
  @fire 0
  @snd ripple
  ?w:door
    @cam far hedda 3
    ~ It takes four minutes. There are thirty people in the line, and there's one at the far end with his sleeves rolled up whom nobody's asked. He's got a beard. He's very good at it. He used to have forty men under him.
    @go stroud -2.9 .2 3
  ?else
    @cam far hedda 3
    ~ It takes nine minutes. You can put out a door with six people. You do need all of them.
  ?end
?else
  @go hedda 2.7 .3 1.6
  @go piers 3.4 .8 1.8
  ~ There are four of you, and two buckets. You can hear windows going up, all along the lane. You can hear that nobody's coming down.
  @steady first-bucket
  @cam far hedda 3
  ~ It takes half an hour. By the end of it there isn't a door.
  @fire 0
?end
@flag loachdoor burnt
@go piers -.7 -1.5 2
@go hedda .1 -1.5 2
@wait 2.2
@cam two piers 2
PIERS: It's only a door.
@wait 1.4
~ And then he sits down, on the wet step, all at once, like something that's been put down. Hedda sits down by him. She does up his top button. It's black.
@pose piers ground
@pose hedda ground
@wait 1.6
@black on
`);

crScene('first-5', { heavy: 1, title: 'Sunday, five o\u2019clock', place: 'cr-heart-poor', back: 'cr-row', hour: 5.4, who: ['hedda', 'piers'], ask: 'amma', ends: ['first', () => _crFirstEnd()], skip: 'In the morning there was a cart. They stood and looked at the list, and they decided.' }, `
@black on
@cast piers -.8 -1.5 idle
@cast hedda .5 -1.3 notes
@me
@wait 1
@black off
@light 5.4
@cam wide hedda 3
~ Five in the morning. There's a cart. It's standing by the pump, with the horse asleep in front of it.
~ There's a clock on it already, wrapped up in a blanket.
@cam two hedda 1.6
@face hedda me
?w:stay
  HEDDA: I couldn't sleep. I did my ticks.
  @wait 1
  HEDDA: I'd twenty-four names. I'd to get another bit of paper. There were some who came that I hadn't put down, and I didn't know what they were called. I've written "man with fiddle". I've written "coat, brown, good".
  @light 7.4
  @cast amma -2.4 .4 holdbox
  @snd step
  @wait 1
  @cam wide amma 1.6
  AMMA: Is that kettle on? Only there's people coming.
  @cast jory -3.4 .9 carrysack
  @go jory -1.8 .2 3
  @cam two jory 1.6
  JORY: I've brought you a door. It's off the old school. It's got "Boys" on it. We can plane that off.
  @cast washer 3.4 .8 carrysack
  @go washer 1.2 .5 3
  @wait 1.2
  @cam wide hedda 1.6
  ~ By eight there are nine pots of paint on the step, and they're nine different greens. A woman from inside the wall's brought a cake. She says that her husband doesn't know. She says that he marched. She puts it down quickly, and stays for three hours.
  @cam two piers 1.6
  @face piers hedda
  PIERS: He's waiting, Hed. The cart.
  @wait 1.6
  @cam close hedda 1.8
  HEDDA: Well, tell him to go away. I can't leave now. Look at it. They'll do it in that green.
  @wait 1.4
  ~ Piers Loach goes over to the cart. He says good morning to the horse. He takes down the clock, and he unwraps it, and stands there with it in his arms, listening to it.
  @go piers 2.6 1.0 3
  @wait 2.4
  @pose piers holdclock
  @cam close piers 2
  PIERS: It's still going.
  @flag loach stay
  @flag loachdoor green
  ?!f:stroud=doubt !w:door
    ~ Down at the corner there's a man with a beard. He's been there since it got light. He doesn't come any nearer.
  ?else
    @cast stroud 4.6 1.8 hatoff
    @cam far stroud 2
    ~ Down at the corner there's a man with a beard, and his hat in his hands. He's been there since it got light. After a while Piers sees him.
    PIERS: Good morning.
    @wait 2
    STROUD: ...Morning.
  ?end
?else
  HEDDA: I did my ticks.
  @wait 1.4
  ~ She gives you the pattern. She's folded it along the lines, for the next person.
  ?w:thin
    HEDDA: They came. I saw who came. I'd like you to tell them I saw. It isn't that nobody did. It's that I lay there after, and I counted how many times they'd have to.
  ?else
    HEDDA: You came. That's one. You can't live on a street with one.
  ?end
  @wait 1
  @cam two piers 1.6
  PIERS: It's dry, over there. They say there's no smell to it at all.
  @face piers me
  PIERS: I've planed the step. It used to catch. Whoever has it next, they'll not know that it ever did.
  @wait 1.2
  [ Carry the last box for them
    ~ It's buttons. It's the heaviest thing on the cart.
    @regard hedda 1 box
  [ "I'm sorry."
    HEDDA: I know you are. Stand straight.
    @wait .8
    ~ She takes hold of your collar, and she pulls it level, and pats it.
  ]
  @go piers 4.8 1.4 5
  @go hedda 4.6 1.9 5
  @wait 2.4
  PIERS: Good morning.
  @wait 1.6
  @off piers
  @off hedda
  @light 7.2
  @cam wide here 4
  ~ The horse wakes up. It's a quarter past five. All along the lane you can see the curtains not moving.
  @wait 1.6
  ~ At nine a man comes, with a tape measure.
  @flag loach left
?end
@wait 1
@black on
?w:stay
  @end first stay
?else
  @end first left
?end
`);
function _crFirstEnd() { const s = CR_WEIGH.stay(); crFlag('loach', s ? 'stay' : 'left'); crFlag('loachdoor', s ? 'green' : 'burnt'); return s ? 'stay' : 'left'; }

CR_STEPS.push(
  ['first-1', { need: 'e:quay e:list|e:hush !o:list !o:hush !o:sergeant', at: ['heart:poor', 0, 1, 1], label: 'Piers Loach is scrubbing his front door', h: [5, 21], r: 5 }],
  ['first-2', { need: 's:first-1', at: ['landco', 0, .2, 1], label: 'Take the leaflet up, and hold it to the light' }],
  ['first-3', { need: 's:first-2', at: ['heart:poor', 0, 1, 1], label: 'Hedda\u2019s got a list' }],
  ['first-4', { need: 's:first-3', at: ['heart:poor', 0, 1, 1], label: 'It\u2019s tonight. Go and stand at the Loaches\u2019 door', h: [20, 4] }],
  ['first-5', { need: 's:first-4', at: ['heart:poor', 0, 1, 1], label: 'There\u2019s a cart, by the pump' }]);
CR_HINTS.first = [['!s:first-2', 'Hedda says that no docker ever wrote that leaflet. Somebody at the Land Company\u2019s working late.'], ['!s:first-3', 'There\u2019s a board in the Loaches\u2019 window. Hedda\u2019s got a list.'], ['!s:first-4', 'They come up from the bridge at ten tonight. Ask people, in the street, to stand at the Loaches\u2019 door. Then go there after dark.'], ['!s:first-5', 'There\u2019s a cart for the Loaches at five in the morning.']];
CR_FINDS.push(['e-brush', 'first', 'jar', 'piers', 'A scrubbing brush, with some white in it. It will not wash out.'], ['e-leaf', 'first', 'page', 'marta', 'Work ; and room ; for our own. Hold it up to the lamp. It says LC.', [['juno', 'told about the paper']]], ['e-stone', 'first', 'drawer', 'hedda', 'The stone. Piers has washed it, and used it to hold the back door.']);
Object.assign(CR_AFTER, {
  'first.stay': [{ kind: 'poor', homes: 2, trust: 9, safety: 5, crime: -2, rep: 6, news: 'crfirststay' }], 'first.left': [{ kind: 'poor', homes: -3, trust: -8, safety: -3, rep: -4, news: 'crfirstleft' }],
});
Object.assign(CR_NEWS, { crfirststay: ['Door put out by hand', 'Nine greens. A correction: it was not a parade'], crfirstleft: ['Orderly parade in lower town. One door damaged', 'Row by the pump to be warehouse'] });
CR_ENDS.first = {
  stay: ['It is a horrible green. You can see it from the pump. That is the idea.', 'Hedda Loach still has the list. She has stopped putting ticks on it. She says that it was getting to look like showing off.', 'There was another march, in the spring. It had no banner. They could not find anybody to sew it.'],
  left: ['A postcard came. It is of a square, with a fountain that does not work. It says that Piers has a dull life, and he is very good at it.', 'There are five empty houses on the row. It is a warehouse now, for bone meal.', 'Somebody in the lane still says good evening to everybody. You had thought it was only him.'],
};
