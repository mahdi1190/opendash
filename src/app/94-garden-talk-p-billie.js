/* The talks of one person, as plain text: how to read and mend it stands at the top of 94-garden-talk-0rules.js. Everything in it is made up. */
tkWrite('wilhelmina-stokes', 'billie', [
  'I’m run off my feet, pet. Sit anywhere that isn’t sticky.',
  'Harriet’s in a mood. It’s her good one. Don’t waste it.',
  'If you’re stopping, wipe your feet. If you’re not, wipe them on the way out.',
  'Somebody paid their slate this morning. I had to sit down.',
  'That’s not my good glass. I don’t let people see my good glass.',
  'You’ve eaten today? Don’t lie, I can hear it from here.',
], `
== meet !met  "In or out, pet!"
Shut the door, pet, you’re letting the warm out.
*smile
A new face. Good. I was getting sick of the old ones.
I’m Billie. That’s my name over the door, and this is my back that hurts. Which are you: hungry, or trouble?
- kind | Hungry. Whatever’s in the pot. > hungry
- cheeky | Can’t I be both? > both +trouble
- nosy | Who’s in here tonight? > who
@hungry
*pour
Stew, then. Don’t ask what’s in it. I asked once, and I’m the one who makes it.
The first bowl’s free. The second one, you wash up.
- kind | I’ll wash up for the first one too. > wash
- blunt | It needs salt. > salt
@wash
*surprised
Will you? Nobody’s offered since the old king died.
Sit down before I marry you.
> out
@salt
*laugh
It does! Thirty years, and you’re the first to say it to my face.
They all tell me it’s lovely, and then I find it in the plant pot.
> out
@both
*laugh
Ha! Then sit there, where I can feed you and keep an eye on you.
> out
@who
*lean
The old lady at the end is Captain Lowe. Don’t sit in her chair.
[near:harriet] (harriet) I can hear you, Billie.
The big one is Hob. He looks like he’ll hit you. He’ll carry your shopping.
[near:hob] (hob) Depends what’s in it.
And if a cellist asks to borrow money, you haven’t got any.
- cheeky | I really haven’t got any. > broke
- nosy | And who’s the most trouble? > most
@broke
Then you’re safe with him. And he’s safe with you.
> out
@most
Me, pet. But I own the place, so they call it hospitality.
> out
@out
Now go and be seen. People here don’t trust a face till they’ve stared at it for a week.
& +met

== tunesad bastian.sad:8 bar  "You! Come here. What did you say to Bastian?"
It was you who told him to play the sad one.
I had forty dockers crying into the stew. I didn’t have to salt it.
- cheeky | You’re welcome. > welcome
- kind | Did it do them good? > good
- blunt | You could have stopped him. > stop
@welcome
*laugh
Don’t. I had to wring out the tablecloth.
> hob
@good
Do you know, it did. They went home early and nobody hit anybody.
> hob
@stop
I was crying too, pet. I had my hands full.
> hob
@hob
Hob went and stood outside. He said it was the smoke.
I haven’t lit that fire since Sunday.
- kind | Did anyone go out to him? > went
- cheeky | It must have been old smoke. > old
@went
Bastian did. He didn’t say anything. He just stood there as well, with his bow.
They’re fools, both of them. Here, this is from the tips.
& +hobcried $12
@old
It was. It was forty men old.
*sad
That’s how many he lost. So we don’t tease him about that one. Anything else, tease away.
& +hobcried $12

== tunewaltz bastian.waltz:8 bar  "So it was you who wanted a waltz!"
Bastian played your waltz. Hob danced.
- nosy | Who with? > chair
- blunt | I don’t believe you. > chair
@chair
With a chair.
*laugh
The chair led.
- cheeky | Did it see him home? > home
- kind | Was he happy? > happy
@home
It did not. That’s a respectable chair.
> out
@happy
He put it back under the table so gently, pet. I had to go and look at the barrels for a bit.
> out
@out
You did that. Here. You’ve earned a share of the tips.
& $12

== cough met bar
*wary
Before you ask: that was a pipe.
- kind | It sounds like it wants a hot drink. > drink
- cheeky | Your pipe just said “excuse me”. > excuse
- blunt | That was a man coughing. > man
@drink
It does, doesn’t it.
You’re either very kind or very clever. I’ve had trouble with both.
> cellar
@excuse
*laugh
He was very well brought up, that pipe.
*wary
Oh, don’t make me laugh. I’ve got to keep a straight face till closing.
> cellar
@man
*lean
Keep your voice down.
> cellar
@cellar
That’s my cellar down there. I keep turnips in it. I’ve told eleven inspectors the same.
- kind | Turnips. Right. I heard nothing. > promise
- nosy | Eleven inspectors, for turnips? > eleven
- blunt | Who is it, Billie? > who
@eleven
They’re very good turnips.
> promise
@who
Somebody I’d be sorry to lose. That’s all you’re getting, and it’s more than they got.
> promise
@promise
So if a man in a grey coat asks you what you heard in here?
- lie | A pipe. > good
- lie | Turnips. > turnip
- blunt | I don’t want to lie for you. > honest +honest
@good
*smile
There. That didn’t hurt, did it?
> end
@turnip
*laugh
You heard turnips. God help us. Say pipe, pet.
> end
@honest
No. That’s fair.
Then do me a smaller thing. Don’t tell the truth till somebody asks you for it.

== pays friend met bar  "Two of you! Come here, I want to settle something."
Two of you, and one bill. I’m going to ask you both at once, and no looking at each other.
Who’s paying?
- kind | I am. 
- cheeky | They are. 
?? 11>fight 22>sink 12>one 21>two one1>fight one2>sink
@fight
*laugh
Both of you said “me”. Oh, that’s sickening.
Put your money away. I can’t charge that. Here, have something back.
& +bothpaid $20
@sink
You each said the other one. I’ve been to weddings like that.
*point
There’s the sink. There’s two cloths. I’ll tell the whole street how you did.
& $6
@one
{one} says {one} pays. {two} says {one} pays.
Well, {two}, you’re very sure of your friend. I’ll remember that when it’s your round.
& $10
@two
{two} says {two} pays. And {one} agrees!
{one}, pet, you’ve got a friend there and a nerve. Look after them both.
& $10

== oar cough bar
You keep looking at that oar over the bar.
- nosy | What’s the story? > story
- blunt | It’s very clean, for an oar. > clean
@story
My Len’s oar. He went over the side of a navy ship, and he held on to it for two days.
Then the sea had him. They call him the Lucky Drowner. The whole pub drinks to him once a year.
- cheeky | What’s lucky about drowning? > lucky
- kind | I’m so sorry, Billie. > sorry
- blunt | That oar’s never been in the sea. > clean
@lucky
He got out of the washing up.
*laugh
I’ve told that joke for nine years, and he still says it’s not...
*surprised
He’d have said. He would have said.
- nosy | He STILL says? > truth
- kind | It’s all right. I didn’t hear that. > heard
@heard
*sad
You did, though. And you’re being nice about it, which is worse.
> truth
@sorry
Don’t be sorry. Please, pet. Everybody’s so sorry, and I have to stand here and take it.
> truth
@clean
*wary
You’ve got eyes. Most people only look at it long enough to buy him a drink.
> truth
@truth
*lean
I bought that oar from a boatbuilder. Len’s not drowned.
He walked off his ship in the fog, and he walked home. He’s been under your feet for nine years. He’s the pipe.
- nosy | Why did he walk off? > why
- blunt | Half this town cried for that man. > cried
- kind | Nobody will hear it from me. > safe +sworn
@why
There were men in the water, and his captain wouldn’t stop for them.
He said, “If they won’t stop for those, they won’t stop for me.” So he got off at the next harbour.
> hob
@cried
I know. I was there. I had to cry as well, and I’m no good at it, I kept wanting to laugh.
And then Hob cried. Hob! After that I couldn’t tell anyone.
> hob
@hob
Harriet knows. And now you. Hob doesn’t.
He mends that cellar door every week, and he thinks I’ve got mice.
- kind | You should tell Hob. > should
- cheeky | Big mice. > mice
- kind | It’s your secret. I’ll leave it there. > safe +sworn
@mice
They smoke a pipe, pet. I’ve had to tell him they’re navy mice.
> should
@should
I’ve been going to tell him since the spring.
*sad
He lost forty friends to the sea. How do I say mine’s just been downstairs?
- kind | Do you want me to tell him? > want +maytell
- kind | Then wait till you can. > safe
@want
No. 
Yes. Oh, I don’t know.
If it comes out of you, let it come out gently. That’s all.
& +husband
@safe
Then that’s three of us who know. It’s a lot lighter with three. You wouldn’t think so.
& +husband

== blanket hob.knows:8 bar  "Shut the door. Hob’s been in."
Hob came in this morning with a blanket. He put it on the bar.
He said, “For the mice.”
- kind | I told him. Gently, like you said. > told
- blunt | It was me. I told him. > told
- cheeky | It’s cold down there, for mice. > mice
@mice
*angry
Don’t you be funny with me. You told him.
*sad
You told him, and I couldn’t, in nine years.
> down
@told
I thought I’d be angry with you. I had it all ready.
> down
@down
He went down those steps, and for an hour I heard nothing.
Then I heard the two of them laughing.
*sad
Nine years I’ve been afraid of that, pet. And it was laughing.
- kind | So come and sit down for a minute. > sit
- cheeky | Are you crying into the stew? > stew
@sit
*smile
I will. One minute. Nobody’s ever seen me sit down, so don’t spread it about.
> gift
@stew
*laugh
It needs the salt. You said so yourself, or somebody did.
> gift
@gift
Take this. It’s the lamp from the cellar steps. They’ve got a bigger one now, there’s two of them to light.
& heart decor:lantern

== harrietboat harriet.thursday bar
And what’s Harriet been telling you?
- blunt | There’s a boat. Thursday. > boat +leakbillie
- lie | Nothing at all. > nothing
- cheeky | That I stand like a customs man. > stand
@boat
*laugh
Then it’s not Thursday! She tells everybody Thursday. She wants to see who can’t hold it in.
You’ve only told me, and I’m in on it. So that one doesn’t count. Next time it will.
@nothing
Nothing! Good. And your face never moved.
Play cards with Bastian some time. I’d pay to watch.
@stand
*laugh
You do, a bit. It’s the knees.

== fish fish met:60
*smile
Is that a {fish} in your bag, or are you pleased to see me?
- cheeky | Both. > both
- blunt | It’s a {fish}, Billie. > fish
- kind | It was going to be your supper. > supper
@both
*laugh
Ooh, get away. I’ve got customers.
> end
@fish
Shame. It’s been a slow week.
> end
@supper
That’s the nicest thing anyone’s said to me over a {fish}.
You keep it, pet. Somebody here’s got to eat properly.

== late late met bar
It’s gone eleven. Nobody comes in after eleven for the stew.
- kind | I couldn’t sleep. > sleep
- cheeky | I came for the company. > company
- blunt | I could say the same to you. > same
@sleep
No. Nor me. I hear the boards.
> sit
@company
At this hour? The company’s me and a wet cloth.
> sit
@same
You could. I live here, mind. I’m only up because the chairs need somebody to argue with.
> sit
@sit
Sit by the fire. You don’t have to talk. That’s what the fire’s for.

== rain rain met
*laugh
Look at you! You’re wearing half the river.
- cheeky | It looked better on the river. > better
- kind | It’s only the outside that’s wet. > inside
@better
It’ll suit you once it dries. Stand by the fire and steam, pet. Turn round now and then, like a loaf.
@inside
*smile
That’s the bit that matters. Come on, hang it up. It can drip on Hob.
`);
