/* The talks of one person, as plain text: how to read and mend it stands at the top of 94-garden-talk-0rules.js. Everything in it is made up. */
tkWrite('hanne-vibert', 'hanne', [
  'Nothing for you today! I looked twice!',
  'Can’t stop! If I stop, they ask me things!',
  'I’m not early, the clock’s late!',
  'A dog took my glove. I let him. He looked pleased!',
  'If you see Mr Grimwade, I was very busy and very tidy!',
  'Somebody’s in love on Mill Lane! It’s all in the handwriting!',
], `
== meet !met  "Mind the bag! Sorry! Hello!"
Good morning! Nothing for you!
Oh. I mean hello! That’s just what I say first.
- kind | Hello! Is it a long round? > round
- nosy | What’s in the bag? > bag
- cheeky | That’s the nicest nothing I’ve had all week. > nothing
@round
Nine lanes!
*surprised
Eight! I said eight! There are only eight on the list, so how could I do nine?
> name
@bag
Letters! This week’s! All of them from this week! Why would you even ask?
*surprised
Nobody asks me that! Nobody should!
> name
@nothing
*laugh
I do a lovely nothing! People slam the door on it, but I think it’s in how you say it!
> name
@name
I’m Hanne. I carry everybody’s business, and I only ever read the outside.
- cheeky | What does the outside tell you? > outside
- kind | Somebody has to. > must
@outside
Everything! If they’ve pressed hard, it’s the bank. If it’s gone through the paper, it’s their sister!
> out
@must
Yes! And then they shout at me for what’s in it! As if I’d written it!
> out
@out
Must run! If I stand still, people ask me what the date is!
& +met

== reply bastian.post:8  "You! You! What did he SAY?"
Did he open it? Did he see the date? Did he shout?
- [bastian.truth] kind | I told him about the cupboard. > truth
- [!bastian.truth] lie | I told him it was the weather. > weather
- cheeky | He cried on my sleeve. > sleeve
@sleeve
*sad
Oh no. A good cry or a bad cry?
- kind | A good one, I think. > came
@truth
I know you did! He came to my counter! I nearly got under it!
He put down a letter. He said, “This one is on time.”
*sad
That was all. He wasn’t even angry. I had a whole speech.
> end2
@weather
He came in this morning. He said, “What terrible weather we had.” And he bought ten stamps!
*surprised
He KNOWS! He knows, and he’s being kind about it! It’s awful!
> end2
@came
Then it got there. Nine years, and it got there.
> end2
@end2
One more lane, and the cupboard’s empty. I thought I’d feel clever. I feel as if I’d been let off.
Here! For the carrying. Everybody should have something letters can arrive in!
& heart decor:letterbox

== posted hob.posted:5
I had a letter from Hob today! Hob! To the Company!
He stood there till I’d stamped it. Then he asked if he could see the stamp.
- nosy | Did you read the outside? > outside
- kind | He’s proud of it. > proud
@outside
Every letter a different size! Like a family!
> out
@proud
He blew on it. To dry it. It had been dry for a week!
> out
@out
He said, “That’s going, then.” I said yes, that’s what they do. And he walked home with his hat off.

== game friend met  "Both of you! Quick! I’ve got a guessing one!"
I’ve got an envelope here. No name on the back. I know what it is, by the stamp.
Is it a love letter, or is it a bill? Don’t help each other!
- kind | A love letter. 
- cheeky | A bill. 
?? 11>love 22>bill 12>one 21>two one1>love one2>bill
@love
Both of you! Look how straight the stamp is! He’s done it twice!
*laugh
You’re as soft as I am, the two of you! Here, go and get a cake!
& $16
@bill
*sad
Both of you! What HAPPENED to you?
It’s a love letter! He’s put the stamp on twice to get it straight! Nobody does that for the rent!
& $6
@one
{one} says love, {two} says bill. And it’s love!
*laugh
{two}! Who wrote you such dull letters? {one}, write to your friend! Put the stamp on straight!
& $12
@two
{two} says love, {one} says bill. And it’s love!
*laugh
{one}! Who wrote you such dull letters? {two}, write to your friend! Put the stamp on straight!
& $12

== late met:10 !late  "Psst! Walk beside me as if we’re not talking!"
Have you got a minute? Could it be a secret one?
- kind | Take two. > tell
- cheeky | Are secret ones longer? > longer
- blunt | What have you done, Hanne? > done
@longer
They feel longer!
> tell
@done
Nothing! It was done before I got here! I’m only UN-doing it!
> tell
@tell
*lean
Mr Grimwade had the post before me. There’s a cupboard in his back room. He put letters in it.
Everything for Tallow End! Nine years of it! He said there was no such street any more.
People LIVE there! I’ve been! One of them gave me soup!
- kind | So you’ve been taking them round. > round
- blunt | Nine years? You have to tell them. > must
- nosy | What’s in them? > what
@round
Before it gets light. With a lie for each one! Mostly I say it was the weather.
> one
@must
I know! I get as far as “I”!
And then they say thank you for coming so quickly, and I run away.
> one
@what
I don’t open them!
I hold them up. To the lamp. A bit.
> one
@one
*hold
There’s one I can’t do. “B. Roe, second floor, Tallow End.” He’s moved. It’s our Bastian.
He reads everything twice in case it’s a bill. He’d see the date. Would you take it?
- kind | I’ll take it. > take
- cheeky | What’s it worth? > worth
- blunt | You should take it, Hanne. > you
@worth
A stamp!
Two stamps!
- cheeky | For two stamps, yes. > take
@you
I tried! I got right up to his door! I could hear him playing! So I put a leaflet through, and I went home.
- kind | All right. Give it here. > take
@take
If he asks why it’s late, say it was the weather!
- nosy | Nine years of weather? > years
- blunt | I may tell him the truth. > truth
@years
It’s been a very bad nine years for it!
& +carry
@truth
Oh.
*sad
Then say it kindly. Say it was a cupboard. Say it wasn’t anybody’s hands but one man’s, and he’s old.
& +carry

== news met
Have you got any news? I’ve got some! I’ll swap you! Me first!
There’s a lady who posts a letter to herself every Monday. On Tuesday she opens it at my counter, and she says “Well!”
Now you!
- [harriet.thursday !harriet.trust] nosy | Harriet’s got a boat coming. Thursday. > boat +leak
- [hob.read] kind | Hob’s learning to read. > hob +hobreads
- kind | I don’t tell on people. > not
- cheeky | I post letters to myself as well. > self
@boat
*surprised
No! THURSDAY! I won’t tell a soul!
I’ll tell one.
I’ll tell two, but one of them’s deaf.
@hob
*surprised
Hob? Our Hob?
Then THAT’S why he holds them upside down and says “hm”.
I’ll write his name bigger. I won’t say why. He’ll never know!
@not
Oh. No. No, quite right!
You’d make a very good postwoman. And then I’d have nobody to talk to.
@self
Do you? Do you say nice things?
- cheeky | I ask for money. > money
- kind | I try to. > try
@money
*laugh
And do you send any?
@try
I’m going to do that! I’ll do it tonight! I’ll be so surprised!

== rain rain met
Good! Let it rain! The ink runs!
- nosy | Why is that good? > why
- cheeky | Just like you, then. > run
@why
Nobody can read a date once it’s run. I’m only saying! As a fact! About ink!
@run
*laugh
Ha! Yes! Blue, and all over the place!

== morning morning met:60
You’re up early! So am I! But not for a reason!
- nosy | There’s mud on your boots. > mud
- cheeky | Which reason isn’t it? > which
@mud
*surprised
There’s mud everywhere! It’s very popular!
@which
It isn’t letters!
*sad
I’m so bad at this.
`);
