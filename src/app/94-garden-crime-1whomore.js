/* ============================================================
   THE CITY AFTER DARK, 1b: MORE TO SAY. More lines for the people of 94-garden-crime-1who.js, in the same form: they are added to what is there.
     crMore(id, words)
   ============================================================ */
function crMore(id, words) { const F = CR_FOLK[id]; if (F) F.words = F.words.replace(/\s+$/, '') + '\n' + words.replace(/^\n+/, ''); }

crMore('thacke', `
stranger
There's a bell on the desk. It works. People expect a bell not to.
known
I've eleven constables, one stove and a sergeant everybody likes. I worry about the last one.
They gave me a clock for thirty years. It loses four minutes a day. I haven't liked to say.
Constable Quill files things. You wouldn't believe how rare that is, or how unpopular.
trusted
My husband used to ask me how it had gone. I'd say "quietly". He took that for good news. So did I.
You think I don't know. I'd so much rather you thought I didn't know.
rise
Nobody's broken a window down there in a fortnight. I've had to find the men something to paint.
fall
I'm asked for more men on the lane. I'm never asked for more lamps. The lamps are cheaper.
when f:dray=out
I took his coat off the peg myself. There was a hymn sheet in it, and a very clean handkerchief.
when f:nessa=stood
Quill stood up in front of the room and said it. I've been trying to work out what I was doing at her age. I was being careful.
ask about Constable Quill
She'll be a captain, if she can stand us. I couldn't tell you which way I'd bet.
`);
crMore('graile', `
stranger
Mind the step. It's not a high step. People come in here looking at the ceiling.
It's fourpence, or it's sixpence with a box. Nobody down here wants the box.
known
My certificate's behind the liniment. It used to be in front. I moved it. I can't have been comfortable with it looking.
A woman asked me if it was safe for every night. I said, "Safe for what?" I thought that was rather clever, at the time.
I've an uncle's shop, an uncle's scales and an uncle's debts. The bell's mine. I bought the bell.
trusted
I don't take it myself. That ought to have told me something, oughtn't it?
fall
Trade's excellent. I wish you'd not look at me like that. Trade's excellent.
when s:hush-2 !e:hush
I've stopped putting out the big jar. People ask. I say it's late. It's not late. It's under the bed.
when o:hush f:graile=turned
I've written it all down for them. Weights, dates. I found I'd kept very good records. I must have been hoping.
ask about the roses
I don't grow roses. Nobody on this street grows roses. Forty sacks a month.
`);
crMore('pike', `
stranger
Don't squeeze it if you're not marrying it.
known
I weigh with my thumb where you can see it. That's honesty.
I've had a stone through that window, and I've had a fish. The fish was worse.
The wife says I talk too much about them. I said, somebody's got to. She said, why?
trusted
I was frightened of my father. He'd a way of standing. I caught myself standing like it on Thursday, over a lad with a loaf.
I don't sleep on market days. I add it up. Then I add it up without them. It comes out less. I don't understand that.
when s:first-1 !e:first
I've a leaflet in the window. A fellow came round with it. He bought a pound of plums, too. Paid with a new note.
when f:loachdoor=burnt
I sold him the lamp oil. He said it was for a lamp. I've sold a thousand people oil.
when f:pike=turned
I got lentils in. Two sacks. I've no idea how to cook them. She told me. She told me at some length.
ask about the lentils
They came back into stock. It happens.
ask about his father
He gave everybody the right change and nobody a kind word. They put it on the stone. Well. They put the first half.
`);
crMore('kit', `
stranger
You're standing on my rope. No, you're all right. It's only holding the boat.
known
There's a heron on the end pile who's seen everything I've ever done. I give it a fish. You would, wouldn't you?
I'm not from anywhere. I'm from the boat. They ask that on forms.
I can row it with my eyes shut. It's better that way. You feel the weight, and you don't see the sacks.
trusted
I'd a brother who took the powder. Everybody's got a brother. I took the job after. I don't know why I'm telling you the order it went in.
If I'm not here one morning, I've gone down the coast. If the boat's here, I haven't.
rise
Somebody's put a lamp on the landing. I had to find a new place to stand. I'm not complaining.
fall
Two boats sold this month. You can tell by the gaps. They look like teeth.
when f:teo=died
I knew Teo Hask. He'd catch your line for you, without being asked. I took forty sacks over that night. Forty.
when s:hush-4 !e:hush
Somebody's been on my boat. They put everything back. That's how I know: I never put everything back.
ask about the river
It goes out twice a day and it comes back twice a day. It's the only thing here that does what it says.
`);
crMore('juno', `
stranger
If you've seen a goose, it's page six. If you've seen who took it, it's page one.
known
I've got a drawer of things we didn't run. I call it the paper.
You want to know a town? Read the corrections.
trusted
Lucan Pryor hired me because I was angry. He's been trying to edit it out ever since. He's quite good at it. That's what frightens me.
I went down to say sorry to Amma Sedge once. She handed me a tea towel. I dried for two hours, and I never got it said.
when o:sergeant
Don't bring me a story. Bring me a reel, or a page, or a man who'll put his name to it. I've got stories. I've got a drawer.
when e:quay=held
We're running the photograph. Pryor's in his office with the door shut. I think he's enjoying himself. It's been years.
when s:first-1 !e:first
That leaflet was set in Garland, eight point. There's one shop in town with Garland. Guess whose drains I've been covering.
ask about Lucan Pryor
He was brave until he was forty. Then there was a mortgage. He tells it as if it was weather.
`);
crMore('stane', `
stranger
Do mind the model. That little tree's older than you are.
known
I don't dislike anybody. It's such an expensive habit.
There's a view, you know, from the back of the hill. All the way down to the water. It only wants the front of it taken off.
We've offered them forty a door. It's generous. I know it's generous, I had it looked at.
trusted
My father brought me here on Sundays and let me stamp things. I was six. I stamped a street.
when o:quay
Poor Pell. So conscientious. He'd check a thing that had already been checked. One did mention it to him.
when o:first
A march? In this weather? Well, one can't stop people having feelings.
when o:first f:loachdoor=burnt
Dreadful. We're sending a basket. And a surveyor, naturally. It can't possibly be safe.
when e:quay=buried
It's so important to let people rest, don't you find?
ask what she wants
A clean line from the river to the station. I've drawn it. It's a lovely thing. There are some people in it.
`);
crMore('leonie', `
stranger
You're very kind. Everybody's very kind. I've eleven pies.
I keep hearing the gate. It's the gate.
known
His boots are still by the door. I've cleaned them. I don't know what I thought I was cleaning them for.
The Watch gave me his things in a paper bag. They'd folded it over at the top, the way they do with buns.
A woman from the Company came. Such good gloves. She asked if he'd left any papers. I said he'd left me.
trusted
He'd gone out in his good shoes. He never wore his good shoes for work. He was going to tell somebody something, and he'd dressed for it.
I looked in the drawer where he kept string. He'd labelled it. "String." I sat on the kitchen floor and I laughed until I was sick.
when e:quay=held
It was the shoes, in the end, wasn't it? He'd have liked that. That somebody noticed the shoes.
when e:quay=crimm
They've got a man. I looked at him right across the court. He didn't do it on his own account. Even I could see that. He looked as if he was waiting for somebody to tell him he could go.
when f:dav=free
Dav Sedge carries my coal up. I never asked. He does it before I'm awake, and then he denies it.
ask how she's managing
I put out two cups. Then I drink them both. It's economical.
ask what he found
He said, "There's a wall that isn't there, Leonie." I said, "That's nice." I was doing the peas.
`);
crMore('marta', `
stranger
Reception's upstairs. I'm not reception. I'm next to it.
known
Miss Stane says "we" when it's good news. When it's not, it's "the office".
I have my sandwiches out here. It's warmer inside. I just have them out here.
There's a machine for tearing things up now. It came on the Wednesday. It's got its own cupboard.
trusted
I took a carbon home. I've never taken so much as a pencil. It's in the piano. I don't play. Nobody'd look.
I hear his chair. It squeaked. They've given it to a man called Dennis, and it squeaks for him too, and I could scream.
when s:quay-3 !e:quay
They've asked us all to sign something. It says we never saw anything. I'd like to know what it is we never saw.
when e:quay=buried !f:marta=spoke
I type "yours faithfully" thirty times a day. I've started to notice it.
when f:marta=spoke
I'm at the Echo, three days. Miss Tarn shouts. It's lovely. You always know where she is.
ask about Miss Stane
She remembers your birthday. She gives you a plant. Then she asks how your mother's rent is.
ask what's in the locked drawers
The same as the other ones. With different numbers.
`);
crMore('stroud', `
stranger
You from here? Good. It's only a question. People get so touchy about a question.
known
I can lay a course of brick you could put a level on. Nobody's asked me to for three years.
I stand on the quay, mornings. I still wake at five. You try telling your legs.
We've sixty names. Some of them are the same fellow. He's very keen.
trusted
Jory Fenn shared his dinner with me once, on the barrage. Eel. I told the lads it was disgusting. It was the best thing I ever ate.
My wife took the badge off my coat to wash it. She's not put it back on. She's not said anything. I've noticed she's not said anything.
when s:first-1 !e:first
Saturday, ten o'clock. It's a walk. We've got it down as a walk.
when f:stroud=doubt
I took one of those envelopes, and I held it up to the light. There's a mark in the paper. It's a wall, and a little wave. I used to be paid in those.
when f:loach=stay
Piers Loach is building his step again. He's got the mortar too wet. I've walked past it four times. It's killing me.
ask about his son
He writes at midwinter. He says the foreman's a Marrish fellow. He says he's fair.
`);
crMore('merridew', `
stranger
I never forget a face. It's a courtesy, more than a gift.
known
I walk home by the lanes. For the exercise. My doctor's very firm about it.
They're naming a ward. I said it was far too much. They're doing it in brass.
I've a horror of the draught in that Guildhall. One keeps one's coat on. Camel. It was my father's.
My wife keeps the diary. I couldn't tell you where I've been.
trusted
You're a sensible person. I've always said so. I said so to the Captain only yesterday. Your name came up. I can't think why.
Between ourselves, I give the Watch a little something at midwinter. For the choir. One likes to be sung to.
cold
I had somebody look you up. One worries, about people living alone.
when o:list s:list-5
You were at the clinic, on Thursday. You had a ginger biscuit. I do notice who looks at my handwriting.
when f:lily=court
My solicitor tells me not to speak to you. He's a little man. I've always been able to speak to anybody.
when e:list=named
I've stood down from the school. It was time. One mustn't cling. They haven't taken the brass off yet. It's only screws.
ask why he goes down to the lamps
Good works, my dear friend. One can't do them from up here.
`);
