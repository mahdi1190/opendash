/* The talks of one person, as plain text: how to read and mend it stands at the top of 94-garden-talk-0rules.js. Everything in it is made up. */
tkWrite('hob-garrity', 'hob', [
  'Mind.',
  'Busy. Not very. But busy.',
  'That’s heavy, that. I like it.',
  'She’s eating well, the rat. What rat.',
  'You’re back. Good. Nothing’s happened.',
  'Ate a pear. It was all right.',
], `
== meet !met  "Mind out."
You’re standing where the crate goes.
- kind | Sorry. Where shall I stand? > where
- cheeky | Where does the crate go if I stay here? > foot
- blunt | You could say please. > please
@where
There.
There’s fine.
Most people argue.
> name
@foot
On your foot.
> name
@please
Please.
Didn’t work, did it. You’re still there.
> name
@name
Hob. I carry things.
What do you do.
- kind | I grow things. > grow
- nosy | I ask questions. > ask
- cheeky | I get in the way of crates. > way
@grow
Good. That’s all heavy, once it’s grown. Shout when you want it lifted.
> out
@ask
Hm.
Do they pay you for that.
- cheeky | Not once. > never
- nosy | Was that a question, Hob? > wasit
@never
Thought not. Crates pay.
> out
@wasit
No.
Might have been.
> out
@way
*laugh
Ha.
You’re quite good at it.
> out
@out
Watch the edge, there. It won’t watch you.
& +met

== cat met  "You. You read?"
You read, don’t you.
- kind | I do. Do you need something read? > need
- cheeky | Everything but minds. > minds
@need
No.
My eyes are tired.
> book
@minds
Good. Keep out of mine.
> book
@book
*hold
This word. In this book. It’s not my book.
- nosy | There’s a picture of a cat on it. > cat
- kind | That says “sat”. > sat
- blunt | You can’t read, can you, Hob? > cant
@cat
I know it’s a cat. I can see it’s a cat.
I want to know what the cat’s DOING.
- kind | It sat. “The cat sat.” > sat
- cheeky | Not much. It’s a cat. > sat
@sat
Sat.
Thirty pages, and it sat down.
- kind | You try the next one. Start with the M. > mat
- cheeky | It’s the sort of book where it may get up again. > up
@up
Don’t tell me. I want to find out.
> mat
@mat
M. Ma. Mat.
*surprised
The cat sat on the mat. I read that.
You heard me read that.
> tell
@cant
No.
Say it quieter. The men here think I’m just rude.
- kind | I’ll help you, if you like. > help
- cheeky | You’re that as well. > rude
@help
Would you.
All right. That one. Start there.
> mat
@rude
*laugh
Ha. Yes. That was there first.
> mat
@tell
Don’t tell Bastian. He’ll make a song of it.
- kind | I won’t tell him. > good +quiet
- blunt | Why does it matter who knows? > why
@good
Right.
You’re all right, you.
& +read heart
@why
Because I’m forty-eight. And it’s a cat.
& +read heart

== letter read:12  "You. Come here. Bring your eyes."
Got a letter. It’s from the Company.
I want to know if it’s one to burn.
- kind | Give it here. I’ll read it to you. > paper
- cheeky | Most of theirs are. > burn
@burn
Read it first. Then burn it. That’s the order.
> paper
@paper
*hold
= Dear Mr Garrity. We wish to make you foreman. Thank you for putting your mark on the paper about the ship. We trust you will go on saying nothing.
Well. What’s it say.
-1 kind | They want you for foreman. And they thank you for signing. > true +true
-1 lie | They say they’re sorry. About the ship. > lie +lied
-1 blunt | It’s one to burn, Hob. > burnit
@burnit
That’s not what it says. That’s what you think.
I asked what it says.
-1 kind | They want you for foreman, and they want you quiet. > true +true
-1 lie | It says they’re sorry. > lie +lied
@true
Foreman.
*sad
I put a cross on that paper. They told me it was about wages. It said the ship was sound.
Forty men went down in her. And they want to give me a hat.
- kind | You didn’t know what you were signing. > didnt
- blunt | What will you tell them? > reply
- cheeky | Do you want the hat? > hat
@didnt
No.
That’s why I’ve got the book.
> reply
@hat
I’d look good in that hat.
No.
> reply
@reply
I’ll write back. Myself. It’ll take a while.
N. O.
& +wrote
@lie
Sorry.
They wrote that. They wrote sorry.
[friend] You. {two}. You’ve got eyes as well. Is that what it says.
[alone] Read me that bit again.
- [alone] lie | “We are sorry.” > keep
- [alone] kind | Hob... no. It doesn’t say that. > confess
-2 [friend] lie | It does. I can see it from here. > keep +bothlied
-2 [friend] blunt | It doesn’t say that, Hob. > other
-2 [friend] kind | I think you should read it yourself. > self
@keep
Hm.
Leave it with me. I’m on page thirty-four.
@confess
I know.
I can’t read it. But I can see your face.
- kind | It makes you foreman. And it thanks you for signing. > true +true
@other
No.
*sad
{one} wanted it to. That’s not the worst thing anybody’s done to me.
But read me what’s there. I can lift it.
-1 kind | They want you for foreman. They thank you for signing. > true +true
@self
Hm. You would say that.
{one} says sorry, and {two} says read it. One of you is being nice to me.
I’ll find out which. I’m on page thirty-four.

== nosorry lied letter:25 !true  "You. I’ve read it."
I read that letter. Took me all night.
There’s no sorry in it. I looked. S, O, R. It isn’t there.
- kind | I wanted it to be. > wanted
- blunt | I lied to you. I’m sorry. > sorry
- cheeky | It’s sort of in between the words. > between
@wanted
So did I.
> lift
@sorry
There it is.
That’s one sorry, then. That’s one more than they sent.
> lift
@between
I looked there too. There’s nothing there. It’s just white.
> lift
@lift
Next time, read me what’s there. Don’t carry it for me. I do the carrying.
I’ve written back. N, O. I did the O first. I was surest of the O.
& +wrote heart $14

== sent true wrote:20
Posted my letter. To the Company.
- nosy | What did you put? > put
- kind | Did you write it all yourself? > self
@self
Every letter. There’s two.
> put
@put
No.
- cheeky | You won’t tell me? > wont
- kind | Just “No”? That’s perfect. > perfect
@wont
I just did. That’s what I put. “No.”
*laugh
Ha.
> end2
@perfect
Thought about putting a full stop. Then I thought, they’ll know it’s finished.
> end2
@end2
Here. It’s only a float. It was on the ship I won’t be foreman of.
& +posted decor:dc-buoy

== cellar billie.husband
Fixed Billie’s cellar door. Again.
She’s got mice. They moved the ladder.
- cheeky | Tall mice. > tall
- kind | Then leave the ladder where they like it. > leave
- [!billie.sworn] blunt | It’s not mice, Hob. It’s Len. > truth +told
- [billie.sworn] blunt | It’s not mice. And I swore not to say. > swore +told
@leave
I did.
I put a cushion on it.
> pipe
@tall
Mm.
> pipe
@pipe
One left his pipe on the step. Good tobacco. I knew a man who smoked that.
- kind | You still do, Hob. > truth +told
- lie | Lots of people smoke that. > lots
@lots
Hm.
Not down here, they don’t.
> end
@swore
Then don’t say.
...
It’s Len.
> alive
@truth
Len’s dead. I drink to him.
- kind | He’s in the cellar. He walked home. > alive
- cheeky | He’d like you to come and do it in person. > alive
@alive
*sad
I cried. I cried in front of PEOPLE.
- cheeky | He owes you a handkerchief. > hand
- kind | He’s alive, though. > one
@hand
He owes me nine years of drinks.
> one
@one
Forty went down off my ship. I count them, nights. I never get another number.
So Len came up.
That’s one came up.
& +knows heart

== boots harriet.boots
What.
- kind | Harriet needs small boots. Have you any? > who
- cheeky | What size are your feet? > feet
@feet
Big. Why.
- blunt | Harriet wants small ones. I can’t say who for. > who2
@who
Small ones. Who for.
- blunt | I can’t say. > who2
- lie | Her nephew. > nephew
@nephew
Harriet’s got no nephew. She’s got a nephew every time there’s a knock.
> who2
@who2
Then I know who for.
Tell her tonight. I’ll leave a sack on her step. I won’t knock.
Don’t say it was me.
& +sack

== bigname hanne.hobreads:15
Got a letter. My name’s on the front. This big.
You told Hanne.
- kind | She wanted to help. > help
- blunt | I did. I shouldn’t have. > should
@help
Hm.
Could read it from the door. “Garrity.” That’s me.
> fine
@should
No. You shouldn’t.
> fine
@fine
It’s nice, big. Don’t tell anybody else.
She doesn’t know I know. Leave it like that.

== song bastian.toldhob:8
Bastian knows. About the book.
[quiet] You said you wouldn’t tell him.
- blunt | I know. I’m sorry. > sorry
- cheeky | Did he make a song of it? > song
@sorry
Hm. It’s done. Listen, though.
> song
@song
No.
He gave me a book. It’s got no words in it. It’s dots, on lines.
He said, “Nobody else down here can read it either.”
*smile
We’re on page one. It’s a cow, I think. It’s slow enough.
& heart

== rats letter  "You want to see something?"
She’s had them. The rat.
Seven. I’ve got names for six.
- kind | Call it Billie. 
- cheeky | Call it Lunch. 
- blunt | Call it Forty-two. 
?? same>same diff>diff one1>billie one2>lunch one3>number
@billie
Billie.
*laugh
She’ll kill me. Yes. That’s the one that bites.
& +ratbillie heart
@lunch
Lunch.
You don’t say that in front of her.
It’s a good name, though. He’s fat.
& heart
@number
*sad
Forty-two.
Yes. That’s... yes. There’s a number after forty-one. I forget that.
& heart
@same
You both said it. I didn’t even count three.
Then that’s his name. He’s got two godparents and no manners.
& heart $10
@diff
{one} says one thing, and {two} says another.
Right. I lied. There’s eight. You get one each.
& heart $10

== rain rain met:30
It’s wet.
- cheeky | It’s raining, Hob. > yes
- kind | Haven’t you got a coat? > coat
@yes
That’ll be it.
@coat
Had one. There was a dog.
It’s the dog’s now.

== won won met:30
Heard you won something.
- nosy | Who told you? > who
- kind | I did! > did
@who
You did. You shouted. I was three streets away.
> end
@did
*nod
Good. Somebody should.
`);
