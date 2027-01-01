/* The talks of one person, as plain text: how to read and mend it stands at the top of 94-garden-talk-0rules.js. Everything in it is made up. */
tkWrite('bastian-roe', 'bastian', [
  'Not now. Somebody I owe is looking at me. Smile. That’s it.',
  'If anyone asks, I wasn’t here. If anyone’s paying, I was.',
  'You look well. It’s very annoying.',
  'I’ve just washed my other shirt. So this is a formal occasion.',
  'I’m in tune today. Only the cello isn’t.',
  'Lend me your face for a minute. Mine’s already been to all the shops.',
], `
== meet !met  "Ah! A stranger! At last!"
Stop there! Don’t move. You’re the first person I’ve met today that I don’t owe money.
- cheeky | Give it time. > time
- blunt | And you’re not going to. > wont
- nosy | Who do you owe? > who
@time
*laugh
I like you. That’s usually how it starts.
> name
@wont
Very wise. Hold on to that. Say it again if I begin to cry.
> name
@who
Odile, mostly. If a woman called Odile asks for me, I’ve left town.
If she asks nicely, I’ve died.
> name
@name
Bastian Roe. I play the cello. People tell me it’s beautiful, and then they ask for their money.
- kind | I’d like to hear you play. > hear
- cheeky | Do you play for strangers? > strangers
@hear
Would you? Then come to Billie’s. She pays me in stew. I’m the best-fed failure on the river.
& +met
@strangers
Only for strangers. Everybody else has heard it.
*smile
For you I’d even tune it first.
& +met

== post hanne.carry  "What’s that behind your back?"
You’re hiding something. Is it a bill? Be kind. Lie to me.
- kind | It’s a letter. Hanne sent me with it. > hand
- lie | It’s a bill. > bill
- blunt | It’s nine years late. > hand
@bill
How much?
No. That’s not a bill. Nobody writes a bill by hand, they’d feel it.
> hand
@hand
*surprised
Tallow End. I haven’t lived there for nine years.
Why has it come now?
- lie | It was the weather. > weather
- blunt | Somebody shut it in a cupboard. > cupboard +truth
@weather
For nine years?
*laugh
It must have been raining indoors.
> who
@cupboard
In a cupboard.
*sad
I’ve spent nine years thinking nobody wrote.
> who
@who
It’s from Anselm. He played second violin. He was terrible. He’s a dentist now.
I can’t open it. You read it. Read it as if it was nothing.
[friend] Or you, {two}. Whichever of you has the softer voice.
- kind | (Read it to him.) > paper
@paper
= Bas. We know you sold the cello. We aren’t stupid. Come on Friday anyway. We’ve borrowed one for you. A.
*sad
They knew.
I told them it was stolen. I’ve stayed up in that room for nine years, so that I’d never have to see their faces.
And there was nothing wrong with their faces.
- kind | You could write back. > write
- nosy | So you did sell it? > sold
- blunt | So go and see them. > go
@write
What would I say?
- cheeky | “Sorry it’s late. It was the weather.” > joke
- kind | “Is it still Friday?” > friday
@joke
*laugh
Oh, that’s good. That’s terrible. I’ll use that.
> out
@friday
*sad
Don’t. That’s exactly what I’d say. How did you know that?
> out
@sold
I sold it on a Tuesday. By Thursday I couldn’t bear it, and I bought it back for twice the money.
Then I couldn’t play it in front of them, could I? It was stolen. Say hello to it. It’s over there.
> out
@go
One of them drowned, you know. That’s the trouble with nine years.
But the dentist’s alive. I’ll have to have a tooth out, just to get an appointment.
> out
@out
Here. I keep this lit when I can’t go to sleep. I think I can, tonight.
& heart decor:hf-candlestick

== tune met  "You! You’ve got an honest face. Come and ruin my evening."
Billie wants me to play tonight, and she wants a waltz.
I’ve got a waltz. I’ve also got something much better, but it makes people cry.
[alone] You choose. Then it’s your fault.
[friend] You two choose. Don’t discuss it. Then it’s your fault.
- kind | The waltz. They’ve had a long day. +waltz
- blunt | The sad one. +sad
?? 11>waltz 22>sad 12>split 21>split one1>waltz one2>sad
@waltz
Have you ever seen a docker waltz? It’s like watching somebody move a wardrobe.
*smile
And the wardrobe’s happy.
- cheeky | Play it a little bit sad. > bit
- kind | Then play it twice. > twice
@bit
That’s what I do every night! I thought nobody could tell.
@twice
Twice! You’re a monster. They’ll want to do it again tomorrow.
@sad
*lean
You’re a wicked person. I’m so pleased.
If Billie throws something, I’ll tell her your name.
- cheeky | Tell her somebody else’s. > else
- kind | I’ll stand in front of you. > front
@else
*laugh
I’ll say it was Hob. She’ll never check.
@front
Would you really? Nobody’s ever stood in front of me. They mostly stand behind, with a bill.
@split
{one} says “{a}” And {two} says “{b}”
*laugh
Then I’ll begin with the one and finish with the other, and somebody will get hurt at the join.

== cards friend met  "Two of you! Perfect! Pick a card!"
Three cards. One of them’s a king. You each pick one. Don’t tell each other.
I never cheat. I’ve just been very lucky, for years, on purpose.
- kind | The left one. 
- blunt | The middle one. 
- cheeky | The right one. 
?king one>one two>two both>both none>none
@one
{one} has found him!
*laugh
And {two} has found a four. Come and sit with me, {two}. This is what it’s like.
& $14
@two
{two} has found him!
*laugh
And {one} has found a four. Come and sit with me, {one}. This is what it’s like.
& $14
@both
Both of you! The same card! That’s my king, and that’s my supper.
Did you look at each other? You did. You LOOKED at each other.
& $20
@none
Nobody! The king’s still here. He’s always here. I’ve been losing to him since I was nineteen.
Take something anyway. You make me feel like a casino.
& $6

== cardsalone alone tune
Pick a card. There are three, and one’s the king.
I never cheat. I’ve just been very lucky, for years, on purpose.
- kind | The left one. > no
- blunt | The middle one. > no
- cheeky | It’s up your sleeve. > sleeve
@no
A four! What a shame.
- cheeky | Turn the other two over. > turn
- kind | You win, then. > win
@win
I do. It’s horrible. Nobody ever checks. Ask me to turn the others over.
- cheeky | Turn the others over. > turn
@turn
A four. And a four.
*laugh
I’m so glad somebody asked. He’s in my shoe.
& $14
@sleeve
No! Everybody says sleeve.
*laugh
He’s in my shoe. I’ve been waiting eleven years for somebody to say shoe.
& $10

== hob hob.read met
Tell me about Hob. He comes in when I play, and he looks at the floor.
Does he hate it?
- [hob.quiet] kind | He likes it. I can’t tell you any more. > cant
- blunt | Ask him. > ask
- [billie.hobcried] kind | He goes outside so that nobody sees him cry. > cry
- nosy | Why do you mind? > mind
- cheeky | He’s learning to read. You’ll be next. > reads +toldhob
@cant
*wary
There’s something you’re not telling me. You do it very badly. He’s lucky to have you.
@ask
Ask Hob? I need my hands.
@cry
Does he?
*sad
Then I’ll stop playing that one.
No. I won’t, will I. I’ll leave the door open for him.
@mind
Because everybody else claps. And I can’t believe a word of it.
@reads
Is he?
And you thought I’d make a song of it. Everyone does. I won’t.
*sad
I couldn’t read music till I was twenty. I told them I played by heart.

== pet pet met
Who’s this?
No, don’t tell me your name. I’m talking to the {pet}.
- cheeky | It’s shy. > shy
- kind | It likes music. > music
@shy
So am I. I just do it loudly.
@music
Then it’ll be the only one in the house tonight. I’ll play to the floor.

== rain rain met
My roof’s leaking again. It drips in B flat.
- kind | Do you need a bucket? > bucket
- cheeky | At least it’s in tune. > tune
@bucket
I’ve got one. That’s what’s in B flat.
@tune
*laugh
It’s the only one of us that is. I’ve started playing along.
`);
