/* ============================================================
   THE CITY AFTER DARK, CASE C: HUSH. A grey powder for coughs. It comes in at night as bone meal, goes through a chemist's back room, is sold at
   the tram stop by people who owe for it, and is paid for, at the very top, by a lady who never says its name.
   Over some days. Whoever is pressed too hard gets hurt for it (graile, kit), and is not there when they are needed. Whoever is asked decently stays, and talks.
   Nothing here says how much, or how: only what it does to people, and who earns by it.
   Finds h-*: tin book sack mark ledger letter, and sloane-cuff. Flags teo graile kit hushway. Ends: top sloane small silent.
   ============================================================ */
crTable(CR_SEARCH, {
  'hush-back': { title: 'Behind the shop', secs: 80, timer: 'Mr Graile is finding you a tonic', cost: 5, leave: 'Go back to the counter', idle: 'You can hear him on the ladder, reading out labels to himself.', spots: [
    ['msack', 'The sacks', 'Orrin Fields. Bone meal, forty pounds. There are six of them, for a shop with one window box. A round stamp in the corner: a wave, and a 7.', 'h-sack'],
    ['mbook', 'The night book', 'Two sets of figures. The front one says cough powder, and is neat. The back one says Thursdays, and is not. "S. to have two thirds. The boat to be paid in the tin."', 'h-book'],
    ['mbowl', 'The bowl', 'Grey, and very fine. It has got on the scales, and the sill, and on a sleeping fly.', ''],
    ['mpackets', 'The shelf', 'A bottle, half gone, with his own name written on the label in his own hand. You put it back with its face to the wall.', '']] },
  'hush-study': { title: 'Viktor Sloane\'s study', secs: 95, timer: 'Caspian is on the last verse', cost: 5, leave: 'Put the chair back, and go', idle: 'Up through the floor comes the piano. When it stops, he comes home.', spots: [
    ['mbooks', 'The ledger, under the other ledger', 'Roofs, in red. Under it, bone meal, in blue. Every sack is there, and who had the third. At the top of the last column, where the largest figure goes, he has only put a small neat hat.', 'h-ledger'],
    ['mdrawer', 'The right-hand drawer', 'Envelopes. One each, with initials. He keeps something of everybody\'s. "A.C., Tuesday" has a shirt cuff in it, cut off with scissors. There is a laundry mark, S. The brown is not wine.', 'sloane-cuff'],
    ['mpicture', 'Behind the picture', 'A letter, on good heavy paper. "Sixty as before, one in ten. I need hardly say that I have not written to you. P.S." There is nothing after the P.S. It is not a postscript.', 'h-letter'],
    ['mshelf', 'The shelf', 'Six cards, one for each June. "The committee thanks the merchant for his kind gift, and regrets." He has kept every one, in order, standing up.', '']] },
});
crTable(CR_COMPARE, { 'hush-mark': { title: 'Whose bone', ask: 'The sack from the chemist\'s back room, and three by lantern light.', one: ['sackday', 'The chemist\'s, by day'], of: [['sacka', 'Off the coal boat', 'Hale and Son. Somebody honest, with a cart.'], ['sackb', 'Under the thwart', 'The same fields, the same forty pounds. The same wave, and a 7. It is the Land Company\'s own shed mark.', 1], ['sackc', 'On the landing', 'The right name, on the wrong thing. That one really is wheat.']], find: 'h-mark' } });
crTable(CR_FOLLOW, { 'hush-barrow': { who: 'docker', name: 'The man who left the tin', from: ['landing', 0], to: ['sloane', 0], stops: [.25, .5, .8], words: 'He has filled a tin with money, and he is walking home with his hands in his pockets. Stay behind him.', seen: 'He has seen you. He goes into the nearest tavern, and waves at you through the window. He will fill the tin again tomorrow night.' } });

crScene('hush-1', { heavy: 1, title: 'Hush', place: 'cr-washhouse', back: 'cr-yard', hour: 22.6, who: ['orsolya'], ask: 'orsolya', opens: 'hush', finds: ['h-tin'], skip: 'Teo Hask, who sells cough powder at the tram stop, had taken his own. You stayed with him until the nurse came. He lived. He had a tin in his pocket.', done: (sk) => { if (sk && crGet('f.teo') == null) _crPut('f.teo', 'lived'); } }, `
@black on
@light 22.6
@cast teo 1.2 -2.2 slump
@cast orsolya -.4 -1.2 look
@me
@wait .8
= Hush
@black off
@cam wide teo 3
~ Behind the washhouse, half past ten, raining. Orsolya has come out to bring the sheets in.
ORSOLYA: There's a lad asleep against my wall.
ORSOLYA: Teo? It's wet, love. You can't lie there, you'll go through on one side.
@cam close teo 2
~ He's sitting very neatly, with his hands in his lap. The rain's running down his face, and he isn't blinking it away.
ORSOLYA: He's having a rest.
@wait 1.2
ORSOLYA: He's having a rest, isn't he?
[ "Orsolya. Run and get Tamsin. Now. Run!"
  @go orsolya -4.6 1.8 2.4
  @note sent
  ~ You've never seen her run. She goes like a woman carrying something.
[ "How long has he been here?"
  ORSOLYA: He said good evening to me at ten. I said it was a bit late for good. I thought that was funny.
  @wait .6
  ORSOLYA: I'll get Tamsin.
  @go orsolya -4.6 1.8 2.4
]
@off orsolya
@pose teo onside
@cam hands teo 1.6
@me firstaid
~ You get him on to his side, out of the wet. He weighs nothing. His mouth's a bad colour, and there's a long, long gap after each breath, as if he were thinking about whether to have another.
~ You can stay with him, and keep him here. Or you can run too.
@breath 42
@cam wide teo 1.4
@snd step
?f:teo-alone=yes
  ~ You ran. You met her at the corner, coming the other way as fast as you. Neither of you said anything.
?end
@cast tamsin -4.4 1.6 idle
@cast orsolya -4.9 2.0 cold
@go tamsin .6 -1.7 2
@go orsolya -.6 -.6 2.6
@wait 1.8
@pose tamsin firstaid
@cam two tamsin 1.4
TAMSIN: Hold the lamp. Higher. Don't tell me about it, hold it.
@wait 2
?f:teo=lived
  TAMSIN: Come on, you idle boy. Come on. In. And again. I haven't got all night, I've got a husband's gin to not drink.
  @snd heart
  @wait 2
  ~ He coughs. It's the ugliest noise you've ever been glad of.
  @pose teo slump
  @cam close teo 1.6
  TEO: ...'m waiting for the tram.
  TAMSIN: It's late, love. It's always late.
  @pose orsolya weep
  @cam close tamsin 1.4
  TAMSIN: Who kept him here?
  ORSOLYA: That one did.
  @face tamsin me
  TAMSIN: Another minute, and I'd have been washing him. Now I get to shout at him. You've no idea how much nicer that is.
  @regard tamsin 3
  @regard teo 4
  @regard orsolya 2
  @regard amma 1
?else
  @wait 2.4
  ~ She goes on for a long time. It's long enough for you to know, and for her to know, and for her not to stop.
  @pose tamsin hatoff
  TAMSIN: What time is it?
  ~ You tell her.
  TAMSIN: Twenty to eleven. Somebody write that down. It's for the form.
  @pose orsolya weep
  !ORSOLYA: He said good evening to me.
  @cam close tamsin 1.4
  TAMSIN: Listen to me. You found him late. That's all you did. It was somebody else who found him early.
  @regard tamsin 1
  @regard orsolya 1
?end
@cam hands teo 1.4
@find h-tin
~ There's a tin in his pocket. HUSH, it says. IT SOOTHES. It's a pretty thing. Somebody chose that lettering.
@cam two tamsin 1.4
TAMSIN: That's the fifth this month. It used to put them to sleep. Now it forgets to wake them up.
TAMSIN: Somebody's making it worse. Or somebody's making it better. It depends which end you look at it from.
@black on
`);

crScene('hush-2', { title: 'Two beds', place: 'cr-clinic', back: 'cr-clinic', hour: 9, who: ['tamsin'], skip: 'Tamsin has five tins, all from one shop with a bell on the door: Graile\u2019s, the chemist.' }, `
@cast tamsin -.2 -.9 notes
@me
@cam wide tamsin 2
?f:teo=lived
  @cast teo -2.3 .3 sit
  ~ The clinic, in the morning. Teo's sitting up. Somebody's washed his jacket and dried it on the pipe, and he keeps smelling the sleeve.
  TEO: I'm sorry about the wall.
  TAMSIN: He's been apologising to things since five. He's done the bucket.
  @cam close teo 1.5
  TEO: I owe him forty. I sold a week's, I only took one, it's wet, you know? You stand there from nine, it's wet, and you've a pocket full of being warm.
  [ "Who do you owe?"
    TEO: There's a fellow comes. He's nobody. He owes somebody.
    TEO: It's from a proper shop, though. It's got a bell. He gives the lady before you a stick of barley sugar.
  [ "You don't have to tell me."
    @wait .8
    TEO: No one's said that before.
    TEO: It's from the shop with the bell. He's got a very clean window.
    @regard teo 1
  ]
?else
  ~ The clinic, in the morning. There are two beds. One of them has been made, very tight, with the corners square.
  @cast orsolya -2.3 .4 hatoff
  ORSOLYA: He hadn't anybody. I've said he was my nephew. So he's got a name on the stone and it's a relation of mine, and I'm cross with him.
  ORSOLYA: It was the barrow. I see it. The chemist's lad comes down at night with a barrow, and goes back with it empty. For a chemist, he shifts a lot of roses.
?end
@cam two tamsin 1.4
TAMSIN: Look at this.
~ Five tins on a cloth. She's laid them out as other people lay out spoons.
TAMSIN: Different people, different streets. It's one hand that filled them. It's all been weighed. You don't weigh things on a street corner.
TAMSIN: That's the good bit about respectable people. They will be accurate.
[ "What do you need?"
  TAMSIN: For it to stop coming. Failing that, a lock, blankets and eleven more of me.
  @regard tamsin 1
[ "Has the Watch seen these?"
  TAMSIN: I sent Sergeant Dray the first one. He sent it back. It was empty.
  @regard tamsin 1
[ "People choose to take it."
  @wait .8
  TAMSIN: They do. I've chosen gin. You'll have chosen something.
  TAMSIN: It's a funny sort of choice, that only ever gets offered on one side of the wall.
]
TAMSIN: Simeon Graile. Chemist. We trained together. He fainted at the sight of a finger, so he went in for bottles.
TAMSIN: Go gently, if you can. He's not a wicked man. He's a weak one, with a key. I'd say it does more harm, but it's easier to talk to.
`);

crScene('hush-3', { title: 'A responsible dose', place: 'cr-chemist', back: 'cr-chemist', hour: 21, who: ['graile'], skip: 'In the chemist\u2019s back room there were six sacks of bone meal, and a book with two sets of figures. You left Graile a way to talk.', finds: ['h-sack', 'h-book'], done: (sk) => { if (sk && crGet('f.graile') == null) _crPut('f.graile', 'turned'); } }, `
@cast graile -2.6 -1.9 read
@me
@cam wide graile 2
@snd bell
~ The bell on the door is a very nice bell. It's nine at night, and he's still got his white coat on.
GRAILE: We're closed, in principle.
~ You cough. You hadn't thought you'd be good at it.
GRAILE: Oh dear. How long have you had that?
[ "Since the tram stop."
  @wait .8
  ~ He stops writing. He takes some time to find the end of the word.
  GRAILE: I've a tonic. It's in the front. High up. I shall have to get the ladder.
[ "I want something to help me sleep."
  GRAILE: Everybody does. I've something for a cough that...
  GRAILE: No. You look a healthy sort of person. I'll get you a tonic. I shall have to get the ladder.
]
@go graile -3.2 -1.9 2
@pose graile stretch
@cam wide here 1.4
~ He's left the lamp lit in the back. It's what you'd do if you wanted somebody to look, or if you hadn't slept for a month.
@search hush-back
@cast graile -.3 .5 idle
@cam two graile 1.6
?f:hush-back=caught
  @snd glass
  ~ The tonic goes on the floor. It's a very good red.
  GRAILE: That's private!
?else
  GRAILE: Here we are. A spoonful, after meals.
  ~ Then he sees your sleeve. It's gone grey, to the elbow.
?end
@cam close graile 1.4
GRAILE: It's a sedative. I'm a qualified man. I print the dose on the packet!
?f:teo=lived
  ~ You tell him about Teo. He listens as if it were somebody reading him a bill.
  GRAILE: But he's alive.
?else
  ~ You tell him about Teo, and what time it was, and who wrote it down.
  @pose graile weep
  GRAILE: He used to hold the door for me. At the stop. He said, "Mind the step, Doctor." I'm not a doctor.
?end
[ "I could shout it from your doorstep. I'd start with your neighbours."
  @face graile floor
  GRAILE: Don't. Please. My mother's upstairs.
  GRAILE: It comes on a Thursday. By boat. A man called Kit brings it up to the landing. I've never asked. I pay a third, and I don't ask. I was told what happens to people who ask!
  @flag graile gone
  @regard graile -4
  ~ He's shaking so much that he can't do up his coat. You've got what you came for. When you look back from the corner he's putting up the shutters, all of them, very fast, like a man who can hear something.
[ "You don't sleep either, do you?"
  @wait 1.4
  ~ He sits down on a sack, in his white coat.
  GRAILE: I wanted a wing on the clinic. That's how it began. He said there'd be a wing. "Think what you could do with the money, Mr Graile."
  GRAILE: And then it was a roof. And then it was only to keep on.
  GRAILE: It's Thursdays. The landing, by the boathouse. The boatman's called Kit, he's no harm in him. I've written it all down. I write everything down. I think I hoped somebody'd be nosy.
  ~ You tell him Tamsin says he fainted at a finger.
  GRAILE: It was the whole hand. She's being kind.
  @flag graile turned
  @regard graile 4
  @regard tamsin 1
  GRAILE: If there's a room, and you want somebody to say it in it... I should like to be asked quite soon. I'm brave now. I don't expect it to keep.
[ Put the tonic on the counter, pay for it, and go
  GRAILE: That's... two. Two coins.
  ~ He counts it twice. At the door he says, "Thursdays. The landing," in the voice in which people tell you to mind the step.
  @regard graile 1
]
`);

crScene('hush-4', { title: 'It doesn\u2019t make you yawn', place: 'cr-landing', back: 'cr-boats', hour: 23.5, who: ['kit'], skip: 'Kit Rowan brings the sacks up by night. They carry the Land Company\u2019s own shed mark. Somebody pays him with a tin.', finds: ['h-mark'], done: (sk) => { if (sk && crGet('f.kit') == null) _crPut('f.kit', 'turned'); } }, `
@cast kit -1.0 -.8 carrysack
@me
@cam wide kit 2
~ The landing, close to midnight. A boat with no lamp on it has come in as quietly as a cat in church.
@go kit -2.0 .2 2.4
@pose kit lift
@wait 1
@cam close kit 1.5
KIT: You've picked a cold night to like boats.
~ He's got a sack on his shoulder. He doesn't hide it. He puts it down with the others, label outwards.
KIT: Bone meal. It says so. I can read, and I've stopped there.
[ "How many of those does this town need?"
  KIT: I've wondered. I've thought, either it's a great place for roses or somebody's burying something.
[ "Can I look?"
  KIT: I'm going to have a pipe, over there, with my back to you. I'm a slow smoker. It's a thing people say about me.
]
@go kit 2.8 .6 2.4
@pose kit smoke
@compare hush-mark
@cam two kit 1.5
?f:teo=lived
  ~ You tell him there's a lad in the clinic, who takes a third of a cup of tea at a time. You tell him about the wall.
?else
  ~ You tell him there's a stone, with somebody else's surname on it.
?end
@pose kit think
KIT: I'm paid out of a tin. It's under the thwart. I put my hand in on a Friday, and it's full. I've never seen a face. It's the politest job I've ever had.
KIT: I've a mother, a roof, and a boat I've paid for twice. I'm telling you that first, so you know what you're asking for.
[ "Tell the harbour master, or I will. Tonight."
  @wait .8
  KIT: That's how it is.
  ~ He looks over your shoulder, at the boathouse. You hadn't thought there was anybody there. You still aren't sure there is.
  KIT: You could've said it quieter.
  @flag kit gone
  @regard kit -4
[ "Say nothing now. But write down the days. I'll come and ask you properly, with somebody beside me."
  KIT: Who?
  ~ You say: Constable Quill.
  KIT: Her? She'd have to be mad. Then again.
  KIT: ...I've got them. The days. They're cut in the oar. My gran used to do it for herring.
  @flag kit turned
  @regard kit 4
[ "I didn't see you. Mind how you go."
  KIT: No. Well. I didn't see you, either.
  ~ He says it kindly, and you both stand there for a moment longer, not seeing each other.
  @regard kit 1
]
@cast docker 4.0 1.6 idle
@go docker 1.9 -.5 3
@cam far docker 2
~ Then somebody comes along the boards: a big man, whistling through his teeth. He bends over the boat. It takes him a moment. You hear coins go into a tin. He wipes his hands on his trousers, and goes off, up towards the lamps.
@go docker 5 1.8 3
@wait 1.4
~ He'll do that again tomorrow. You could see where he goes home to.
`);

crScene('hush-5', { title: 'A quarter of an inch', place: 'cr-sloane', back: 'cr-study', hour: 22.4, who: ['caspian'], skip: 'While Caspian sang, you went through Viktor Sloane\u2019s study. A ledger, a letter signed with two initials, and a cuff.', finds: ['h-ledger', 'h-letter', 'sloane-cuff'] }, `
@cast caspian .6 .7 hatoff
@me
@cam two caspian 2
~ Over the Blue Heron there's a door, a stair, and another door. Caspian Bell has a key to the second. He's never said why.
CASPIAN: He gives it me to feed the cat. There isn't a cat. He wanted to see what I'd do with it.
?r:caspian>=2
  CASPIAN: I'm on in four minutes. I'll do the long one, and then I'll do the verse about the rent. He never leaves in the verse about the rent. It'd look as if he minded.
  @note long
?else
  CASPIAN: I'm on in four minutes. I'll do the short one twice. I don't know you all that well.
?end
CASPIAN: If I drop a glass, use the window. It's not far. Well, it is far. But it's down.
@go caspian 3.6 1.8 2.6
@wait 1.2
@off caspian
@snd tune
@cam wide here 2
~ Red curtains, a safe, and a great many books, all the same height. It's a room that somebody has read about.
@search hush-study
?f:hush-study=caught
  @snd latch
  @cast sloane 3.2 1.8 idle
  @go sloane 1.6 .6 2.4
  @cam two sloane 1.4
  SLOANE: Please. Don't get up. It's a good chair, that. It was a bishop's.
  @wait .8
  SLOANE: I expect you're wondering whether I'm going to do something. I never do. It's how I've got on.
  @pose sloane folded
  SLOANE: The people you want are cleverer than I am, and they've better teeth. I'm a landlord. I rent out a bit of dark, between the boat and the shop. When they've finished with me they'll put me out with the ashes, and they won't have written.
  SLOANE: So I kept one. A letter. It's behind the picture. I'd like to think it might fall into the hands of somebody with a grudge.
  ?!c:h-letter
    ~ He takes it out himself, and holds it up to the lamp so that you can read it. "Sixty as before, one in ten. I need hardly say that I have not written to you. P.S."
    @find h-letter
  ?end
  SLOANE: Mind the third stair.
  @regard sloane 1
?else
  @snd glass
  ~ A glass, a long way down. The piano stops in the middle of a word.
  ~ You put the chair back. You think you put it back.
?end
@cast caspian -2.6 1.8 cold
@cam close caspian 1.4
~ In the alley, afterwards, he's got somebody else's coat on, over the sequins.
CASPIAN: Did you find the cat?
[ "I found out who feeds it."
  CASPIAN: That's what I was afraid of.
[ "He keeps something of everyone's. He's got yours."
  @wait .8
  CASPIAN: Fourteen lines, from the opera. I know. I used to have two of them.
  @regard caspian 1
]
@regard caspian 1
`);

crScene('hush-6', { title: 'Good soil', place: 'cr-landco', back: 'cr-landco', hour: 17, who: ['stane'], skip: 'Petra Stane offered you a clinic, open five days a week, if you would leave it alone. You had to decide.', done: (sk) => { if (sk && crGet('f.hushway') == null) _crPut('f.hushway', 'top'); } }, `
@cast stane -.5 -1.35 sit
@cast marta 2.6 1.3 notes
@me
@cam wide stane 2
~ She sees you at once. She's having tea. There's a second cup, and it's been warm for some time.
STANE: Do sit. Not that one, it's for people we're lending to.
@go marta 3.6 2.0 2
@off marta
~ You put it on her blotter, one thing after another. She moves the sugar, to make room.
?c:h-mark
  STANE: That's certainly our stamp. We sell to all sorts.
?end
?c:h-ledger
  STANE: Mr Sloane's writing! He does a very pretty seven.
?end
?c:h-letter
  @wait 1.2
  ~ She reads the letter twice. She doesn't touch it. It's the only thing on the table that she doesn't touch.
  STANE: "P.S." How tiresome. One always forgets the middle name.
?end
@cam close stane 1.6
STANE: May I tell you what I think happens? People are cold. They're cold, and they're cross, and they've been told that it's somebody's doing. One year they break a window. The next year it's a bank.
STANE: And then there's something in a tin that costs a coin, and they aren't cross any more. I've watched the figures. There hasn't been a window since March.
[ "Five dead, since March."
  STANE: Eleven. I do keep up.
[ "You drained them out, and then you sold them sleep."
  STANE: You put things very well. I wish you'd come and work here.
]
@wait .8
STANE: Now. You're fond of that clinic. It's open two days, I'm told, and there's one lock.
@pose stane writeon
STANE: Five days. A doctor. Twelve beds. It's a sum, that's all it is, and I've just written it down. It could be open by the spring. I'd want nothing on the wall. No plaque.
@cam two stane 1.6
STANE: I'm a practical woman. Your way, there's a trial, and a great deal of shouting, and in two years somebody else's boat. My way there are twelve beds. I should think quite hard about the twelve people.
~ It's a real cheque. The ink's still wet. You try to find the trick in it, and there isn't one. That's what's the matter with it.
[ Take the cheque, and leave the bag
  @wait 1
  STANE: How sensible. People do think it'll feel like something.
  @flag hushway silent
  @regard stane 3
[ "I want Sloane, the boats and the chemist. Not you."
  STANE: Now that's how business is done.
  @pose stane folded
  ?c:h-ledger
    ~ She slides Mr Sloane's ledger back to you across the blotter, with one finger, as if she were moving a chess piece that wasn't hers.
  ?else
    ~ She writes an address on the back of a card, and slides it across the blotter with one finger, as if she were moving a chess piece that wasn't hers.
  ?end
  @flag hushway small
  @regard stane 1
[ "Keep your tea."
  @pose stane idle
  STANE: Then we shall see one another somewhere much less comfortable.
  @flag hushway top
  @regard stane -4
  @regard marta 2
  ~ On the stairs Miss Vey is holding the street door. "She never drinks it, either," she says.
]
`);

crScene('hush-7', { heavy: 1, title: 'The sum', place: 'cr-watch-house', back: 'cr-court', hour: 11, who: ['tamsin', 'nessa'], ask: 'tamsin', skip: 'It was settled. You know who paid for it, and who did not.', ends: ['hush', () => _crHushEnd()] }, `
@me
?f:hushway=silent
  @back cr-clinic
  @cast tamsin -.2 -.6 folded
  @cam wide tamsin 2
  ~ There are men at the clinic, with a tape measure. It's going to be twelve beds.
  TAMSIN: I asked them who was paying. They said, a well-wisher. I said, I've only ever had one of those, and he wanted to see the finger.
  @cam close tamsin 1.6
  TAMSIN: You know, don't you?
  [ "Yes."
    @wait 1.4
    TAMSIN: I'll have the beds. Don't think I won't. I'd take beds from the devil, and send him a receipt.
    TAMSIN: But don't you come in here for a bit.
    @regard tamsin -4
  [ "Does it matter?"
    TAMSIN: Not to the beds.
    @wait 1
    @regard tamsin -3
  ]
  ~ That night there are nine people at the tram stop. It isn't raining. None of them's waiting for a tram.
  @end hush silent
?else
  @cast magistrate 0 -2.9 sit
  @cast thacke -2.0 .9 folded
  @cast nessa 2.2 .6 notes
  @cast tamsin -3.0 2.0 benched
  @cam wide magistrate 2
  @snd gavel
  ?f:kit=turned
    @cast kit -2.9 -1.2 idle
    @cam two kit 1.5
    KIT: They're cut in the oar. Here's a Thursday. Here's a Thursday. That long one's the week my mother was bad.
    MAGISTRATE: Is the court to admit an oar?
    NESSA: It's been numbered, sir.
    @pose kit hatoff
    KIT: Can I go now? I'd like to have been the sort of person who said it sooner.
    @off kit
  ?end
  ?f:kit=gone
    ~ They call for Kit Rowan. They call three times. His boat was found on Sunday, tied up very tidily, with nobody in it.
    @cam close nessa 1.4
    ~ Quill looks at you. She isn't blaming you. She's only counting who knew.
  ?end
  ?f:graile=turned
    @cast graile 2.9 -1.3 hatoff
    @cam two graile 1.5
    GRAILE: I weighed it. I weighed every one. I should like it to be known that they were accurate.
    GRAILE: I should like it to be known that that's the worst thing I've ever said.
    @wait 1
    @off graile
  ?end
  ?f:graile=gone
    ~ The chemist's shop is shut. The neighbours heard a cart. His mother's still upstairs, and somebody ought to do something about that.
  ?end
  ?f:hushway=top
    ?c:h-letter n:h->=5 f:graile=turned|f:kit=turned
      @cast stane 2.9 -1.2 idle
      @cam two stane 1.6
      MAGISTRATE: Is this your hand, madam?
      STANE: It's a postscript.
      MAGISTRATE: To what?
      @wait 2
      ~ She's had an answer for everything, for nineteen years. You watch her go to the drawer for it. The drawer's empty.
      @cam close marta 1
      @cast marta -3.0 -1.2 hatoff
      @cam close marta 1.5
      MARTA: I typed the others. There are forty. I've got them all in my head, with the commas. Shall I begin?
      @flag marta spoke
      @cam wide magistrate 2
      ~ She begins. It takes until ten past four. Nobody coughs.
      @flag stane out
      @flag sloane gone
      @regard tamsin 4
      @regard orsolya 2
      @regard amma 2
      @regard nessa 2
      @end hush top
    ?else
      @cast sloane 2.9 -1.2 folded
      @cam two sloane 1.6
      MAGISTRATE: And above you, Mr Sloane?
      SLOANE: The roof.
      @wait 1.4
      ~ That's as far as it goes. You have the sacks, and the sevens. What you haven't got is somebody still standing who'll look up. In the third row there's a lady in very good gloves. She's come out of public spirit.
      @flag sloane gone
      @regard tamsin 2
      @regard nessa 1
      @end hush sloane
    ?end
  ?else
    @cast docker 2.9 -1.2 cuffed
    @cam wide docker 1.6
    ~ They've got the chemist's lad, the man who fills the tin, and four from the tram stop. It takes twenty minutes. They're all told to stand up, and they all stand up at slightly different times.
    ?f:teo=lived
      @cast teo 3.2 .6 cuffed
      TEO: Is it me? Is it me now?
      @wait 1.2
      TAMSIN: That's my patient!
      @regard teo -5
    ?end
    ~ Mr Sloane sends a wreath to somebody's funeral. By the Thursday there's a new boat.
    @regard tamsin -2
    @end hush small
  ?end
?end
@wait 1.6
@black on
`);
function _crHushEnd() { const w = crGet('f.hushway'); if (w === 'silent' || w === 'small') return w; crFlag('sloane', 'gone'); if (crNeed('c:h-letter n:h->=5 f:graile=turned|f:kit=turned')) { crFlag('stane', 'out'); crFlag('marta', 'spoke'); return 'top'; } return 'sloane'; }

CR_STEPS.push(
  ['hush-1', { need: 'e:quay !o:quay !o:list !o:sergeant !o:first', at: ['washhouse', 0, 1, .9], label: 'Orsolya\u2019s calling, from behind the washhouse', h: [19, 4], r: 5 }],
  ['hush-2', { need: 's:hush-1', at: ['clinic', 0, .2, 1], label: 'Go in and see Tamsin' }],
  ['hush-3', { need: 's:hush-2', at: ['chemist', 0, .2, 1], label: 'Ring the bell at the chemist\u2019s' }],
  ['hush-4', { need: 's:hush-3', at: ['landing', 0, .2, 1], label: 'Wait for the boat with no lamp', h: [20, 5] }],
  ['hush-barrow', { need: 's:hush-4 !s:hush-5', at: ['landing', 0, 1, 1.4], follow: 'hush-barrow', label: 'Follow the man who fills the tin', h: [19, 5] }],
  ['hush-5', { need: 'f:hush-barrow=done|d1:hush-4 s:hush-4', at: ['sloane', 0, .2, 1], label: 'Up the stairs, while Caspian sings', h: [19.5, 3] }],
  ['hush-6', { need: 's:hush-5', at: ['landco', 0, .2, 1], label: 'Put it all on Petra Stane\u2019s blotter' }],
  ['hush-7', { need: 's:hush-6', at: ['court', 0, .2, 1], label: 'Go in, and hear how it comes out' }]);
CR_HINTS.hush = [['!s:hush-2', 'Tamsin has him at the clinic. She\u2019ll want to show you something.'], ['!s:hush-3', 'It comes from the chemist\u2019s. The one with the nice bell.'], ['!s:hush-4', 'Thursdays, the landing, after dark. Any night will do.'], ['!f:hush-barrow=done !s:hush-5', 'Somebody fills the tin in Kit\u2019s boat. See where he goes home.'], ['!s:hush-5', 'He went in at Viktor Sloane\u2019s. Caspian Bell has a key, and a song to sing.'], ['!s:hush-6', '\u201cP.S.\u201d The Land Company\u2019s sacks. She\u2019ll see you: she sees everybody.'], ['!s:hush-7', 'It\u2019s being settled at the guildhall.']];
CR_FINDS.push(
  ['h-tin', 'hush', 'jar', 'teo', 'A tin. HUSH. IT SOOTHES. Somebody chose that lettering.'], ['h-sack', 'hush', 'bag', 'graile', 'Bone meal, forty pounds, from the Orrin Fields. It is not for the roses.'], ['h-book', 'hush', 'book', 'graile', 'His night book. "S. to have two thirds. The boat to be paid in the tin."'], ['h-mark', 'hush', 'wave', 'kit', 'A round stamp, a wave and a 7. It is the Land Company\'s own shed mark.'],
  ['h-ledger', 'hush', 'book', 'caspian', 'Sloane\'s blue ledger. At the top of the last column he has drawn a small neat hat.'], ['h-letter', 'hush', 'letter', 'marta', '"I need hardly say that I have not written to you. P.S." It is not a postscript.'], ['sloane-cuff', 'hush', 'coat', 'orsolya', 'A shirt cuff, cut off and kept, in an envelope marked A.C., Tuesday. The laundry mark is S.', [['orsolya', 'shown the laundry mark']]]);
Object.assign(CR_AFTER, {
  'hush.top': [{ kind: 'poor', health: 8, trust: 7, safety: 3, crime: -7, corr: -9, rep: 8, news: 'crhushtop', flag: ['staneout', 'yes'] }, { kind: 'lamps', homes: 3, health: 4, safety: 3 }], 'hush.sloane': [{ kind: 'lamps', homes: 3, safety: 4, trust: 4, crime: -4, corr: -3, rep: 5, news: 'crhushsloane' }, { kind: 'poor', health: 4, trust: 2 }],
  'hush.small': [{ kind: 'poor', health: -2, trust: -6, crime: 1, corr: 2, news: 'crhushsmall' }], 'hush.silent': [{ kind: 'poor', health: 5, trust: -5, crime: 4, corr: 7, news: 'crhushsilent' }],
});
Object.assign(CR_NEWS, { crhushtop: ['Petra Stane, 57, "a postscript"', 'Forty letters read aloud. Court sits till ten past four'], crhushsloane: ['Landlord of the lamps held over powder. "The roof," he says'], crhushsmall: ['Six from the tram stop sent down in twenty minutes', 'Trade in cough powder ended, says Watch, on Thursday'], crhushsilent: ['Twelve new beds for clinic. Giver prefers to stay unnamed'] });
CR_ENDS.hush = {
  top: ['Petra Stane was given nine years. She thanked the court, and asked who would be watering the plants.', 'The boats still come on Thursdays. It is bone meal. The roses in this town are, in fact, not very good.', 'There is a lock on the clinic\'s cabinet. Tamsin pours her glass at nine, and looks at it, and some nights she waters the geranium with it.'],
  sloane: ['Viktor Sloane went quietly. He asked for the six cards from his shelf, and was told they were evidence.', 'Eleven doors have no landlord, for now. Four of them have new bolts, on the inside.', 'In June there was a dinner on the hill. The wine was not as good as last year. Everybody said so to the lady at the end of the table.'],
  small: ['Six people went to the north wing. The oldest was twenty-six. They all owed forty.', 'It cost two coins a tin for a week. Then it was one again.', 'The lettering has been improved.'],
  silent: ['Twelve beds, a doctor, five days a week. It is a very good clinic. It is full.', 'Nobody in it coughs.', 'There is no plaque. You notice the place where it would go, each time.'],
};
