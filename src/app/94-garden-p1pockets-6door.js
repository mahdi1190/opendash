/* ============================================================
   PHASE 1: THE DOORSTEP (FUN-ROADMAP theme B: "the first time you open your own garden each day, one small thing waits on your
   doorstep"). A gull leaves a shell, Quince a jar of honey, Tam a pebble for your pocket, a hedgehog falls asleep in your boots.

   Where: on the step of your home's door (your home found by KIND, houseFindHome; its door from its own layout row), on the side away from
   the mailbox; with no home on the layout, by the arrival point. Never a fixed cell.
   Which: P1_DOOR below, about ninety rows of a giver, a thing and its words, each with a gift and what it needs (a season, the time of day,
   rain or snow, a pet). Never two of the same thing in a row. Missed days leave ONE thing, never a pile. A few rows start a tiny story
   (the seed packet with no name; the hedgehog in your boots); after a long stretch of real work (a focus session of 50 minutes or more
   since the last thing) the next one comes from the rare end of the table. It never says why.
   Opening it: E "See what is on the step" (or a click): you crouch and pick it up; its words, its gift into your pockets; a card for each
   new kind of thing on the Field Journal's Keepsakes ("On the doorstep"); every ten kinds, a door keepsake from Bramble.
   Friends' parcels: parcels friends left you (the Friends tab's, the `gift` act) sit wrapped on the step too, up to three, each tag in the
   giver's own banner (their snapshot's hs.b); E "Unwrap Sam's parcel". On a visit, your friend's step shows what waits there (p1.ds: a
   look and how many parcels, never what is inside), and "Leave a parcel on the step" leaves one of yours (the same `gift` act, so it waits
   even after you go).
   SAVES: g.wd 'p1.door' { d (the day it came), i (row), o (the day you opened it), t (when it came), l (the one before) }, 'p1.dk.<what>'
   (first found: the cards), 'p1.dst.<row>' (a story's step), 'p1.dsx' (the packet with no name's flower), ledger lines for gifts.
   ============================================================ */
const P1DS = Object.freeze({ rare: 50 * 60000, keeps: Object.freeze(['dc-milk-churns', 'hanging-basket', 'bee-skep', 'stone-frog', 'bird-bath']), mystery: Object.freeze(['cornflower', 'foxglove', 'sweet-pea', 'cosmos', 'forget-me-not', 'snapdragon', 'hollyhock', 'pansy']) });
const _p1ds = { key: '', parcelsAt: 0, loadAt: 0, warned: false };

/* ---------- the things' pictures (feet at 0, 0, world px: about a third of your height, so you can spot them on the step) ---------- */
const P1_DOOR_LOOK = Object.freeze(['', 'shell', 'jar', 'packet', 'pressed', 'feather', 'pebble', 'cake', 'basket', 'boots', 'posy', 'note', 'cone', 'parcel', 'loaf', 'snowman']);
const _P1DS_ART = Object.freeze({
  shell: () => p1Foot(8) + '<path d="M-8 -1q0 -10 8 -11q8 1 8 11z" fill="#efe0c6"/><path d="M-8 -1q0 -10 8 -11q-3 4 -3 11z" fill="#f8eedc"/><path d="M0 -12v11M-4 -10.6l2 9.6M4 -10.6l-2 9.6M-6.8 -7l4 6M6.8 -7l-4 6" stroke="#c8a87e" stroke-width=".8" fill="none"/><path d="M-3 -1h6l-1 2h-4z" fill="#d8bc94"/><ellipse cx="-3" cy="-8" rx="2" ry="1" fill="#ffffff" opacity=".6"/>',
  jar: () => p1Foot(7) + '<rect x="-6" y="-13" width="12" height="13" rx="2.4" fill="#e8a83a"/><rect x="-6" y="-13" width="4" height="13" rx="2" fill="#f4c860" opacity=".7"/><rect x="-6.6" y="-15.6" width="13.2" height="3.4" rx="1" fill="#e8e0d0"/><path d="M-6.6 -15.6l3 -1.6h7.2l3 1.6" fill="#c84a3a"/><path d="M-5 -16.4h10" stroke="#f4ecd8" stroke-width=".8" stroke-dasharray="1 1"/><rect x="-3.6" y="-9.4" width="7.2" height="4.4" rx=".6" fill="#f8f2e2"/><path d="M-2.4 -7.2h4.8" stroke="#8a6a44" stroke-width=".7"/>',
  packet: () => p1Foot(6) + '<g transform="rotate(-8)"><rect x="-5.4" y="-15" width="10.8" height="14.4" rx=".8" fill="#e8dcc0"/><rect x="-5.4" y="-15" width="10.8" height="3" fill="#c8b48a"/><circle cx="0" cy="-7" r="3" fill="#e86a5a"/><circle cx="0" cy="-7" r="1.2" fill="#f4d040"/><path d="M0 -4v3" stroke="#5e8a44" stroke-width="1"/><path d="M-4 -13.4h8" stroke="#8a6a44" stroke-width=".6" opacity=".6"/></g>',
  pressed: () => p1Foot(8) + '<path d="M-9 -1l2 -9h14l-2 9z" fill="#f6efdc"/><path d="M-9 -1l2 -9h14l-2 9z" fill="none" stroke="#c8b890" stroke-width=".6"/><path d="M-1 -2.6q0 -3 1 -4.6" stroke="#5e8a44" stroke-width=".7" fill="none"/>' + [[0, -8.6], [-1.8, -7.4], [1.8, -7.4], [-1, -5.8], [1.2, -5.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#8a6ac8" opacity=".85"/>`).join('') + '<circle cx="0" cy="-7.2" r=".8" fill="#f4d040"/>',
  feather: () => p1Foot(6, { tufts: false }) + '<g transform="rotate(28)"><path d="M0 0q-4 -9 0 -20q4 11 0 20z" fill="#b8bcc0"/><path d="M0 0q-4 -9 0 -20q-1.4 9 0 20z" fill="#d8dce0"/><path d="M0 1v-21" stroke="#6a6e72" stroke-width=".7"/><path d="M0 -6l-2.6 -2M0 -10l-2.4 -2M0 -14l2.4 -2M0 -8l2.6 -2" stroke="#8a8e92" stroke-width=".5"/></g>',
  pebble: () => p1Foot(6, { tufts: false }) + '<ellipse cx="0" cy="-3.4" rx="6.4" ry="4.2" fill="#8a8478"/><ellipse cx="-1.6" cy="-5" rx="3.4" ry="1.8" fill="#c8c0b0" opacity=".6"/><path d="M-6 -2.6q6 2.4 12 0" stroke="#f4f0e8" stroke-width="1" fill="none" opacity=".8"/>',
  cake: () => p1Foot(9) + '<ellipse cx="0" cy="-1.6" rx="9" ry="2.4" fill="#f4f0e6"/><path d="M-6 -2v-6l6 -3l6 3v6z" fill="#e8c890"/><path d="M-6.6 -7.4q2 -6 6.6 -6.4q5 .6 7 6.4q-2 1.2 -3 0q-2 1.6 -4 0q-2 1.6 -4 0q-1.6 1.4 -2.6 0z" fill="#c84a4a"/><path d="M-5 -9h2M-1 -10.6h2M3 -9h2" stroke="#f4ecd8" stroke-width="1.6"/><path d="M-6.6 -7.4q2 -6 6.6 -6.4q-3 2 -4 6.4z" fill="#e86a6a" opacity=".6"/>',
  basket: () => p1Foot(9) + '<path d="M-9 -9h18l-2 9h-14z" fill="#b8864a"/><path d="M-9 -9h18l-.5 2h-17z" fill="#d8a86a"/><path d="M-7 -5h14M-6.4 -2.4h12.8" stroke="#8a5a2a" stroke-width=".8"/><path d="M-6 -9q6 -11 12 0" stroke="#8a5a2a" stroke-width="1.4" fill="none"/>' + [[-4.4, -10.6, '#c83a2e'], [0, -11.6, '#d8a020'], [4.2, -10.4, '#b83228'], [-1.8, -9.6, '#e8c040']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x - .8}" cy="${y - .9}" r=".8" fill="#ffffff" opacity=".5"/>`).join(''),
  boots: () => p1Foot(10) + '<path d="M-9 -15h6v11q4 0 5 3v1h-11z" fill="#4a5a3a"/><path d="M1 -14h6v10q4 0 5 3v1h-11z" fill="#3e4e32"/><path d="M-9 -15h6v2h-6zM1 -14h6v2h-6z" fill="#6a7a52"/><path d="M-10 -1h11v1.4h-11zM0 0h12v1.4h-12z" fill="#2a2a1e"/><ellipse cx="-6" cy="-15.4" rx="3.2" ry="1" fill="#2a2a1e"/><ellipse cx="4" cy="-14.4" rx="3.2" ry="1" fill="#2a2a1e"/>',
  posy: () => p1Foot(7) + '<path d="M-1 0l-3 -8M1 0l3 -8M0 0v-9" stroke="#5e8a44" stroke-width="1.1"/><path d="M-3 -3h6" stroke="#c8a060" stroke-width="1.6"/>' + [[-4, -10, '#f4d040'], [0, -12, '#e8889a'], [4, -10, '#f4d040'], [-2, -13, '#ffffff'], [2.4, -13.4, '#8a6ac8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/><circle cx="${x}" cy="${y}" r=".8" fill="#f8b040"/>`).join(''),
  note: () => p1Foot(7) + '<g transform="rotate(-6)"><path d="M-7 -1v-9l7 -3l7 3v9z" fill="#f6efdc"/><path d="M-7 -10l7 4l7 -4" stroke="#c8b890" stroke-width=".7" fill="none"/><circle cx="0" cy="-6.6" r="1.6" fill="#b8302a"/></g><ellipse cx="5" cy="-2" rx="3" ry="2" fill="#9a948a"/>',
  cone: () => p1Foot(7) + '<ellipse cx="0" cy="-6" rx="4.6" ry="6.4" fill="#8a5a2e"/>' + [-9, -6, -3].map(y => `<path d="M-4.2 ${y}q4.2 2.4 8.4 0" stroke="#5a3a1a" stroke-width="1" fill="none"/>`).join('') + '<path d="M-2 -10q2 -2 4 0" stroke="#b8864a" stroke-width=".8" fill="none"/><path d="M5 -1l9 -5" stroke="#7a5a3a" stroke-width="1.6" stroke-linecap="round"/>',
  parcel: () => p1Foot(9) + '<rect x="-8" y="-12" width="16" height="12" rx="1" fill="#b8905a"/><path d="M-8 -12l3 -2.4h16l-3 2.4z" fill="#d0a86e"/><path d="M8 -12l3 -2.4v12l-3 2.4z" fill="#8a6a3e"/><path d="M0 -12v12M-8 -6h16M3 -14.4l8 0" stroke="#e8dcc0" stroke-width="1.1"/><path d="M0 -12q-3 -4 -5 -1q2 2 5 1q3 -4 5 -1q-2 2 -5 1" stroke="#e8dcc0" stroke-width="1" fill="none"/>',
  loaf: () => p1Foot(9) + '<path d="M-9 -1q-1 -9 9 -10q10 1 9 10z" fill="#d8a060"/><path d="M-9 -1q-1 -9 9 -10q-6 3 -7 10z" fill="#e8bc80" opacity=".8"/><path d="M-4 -8l2 3M0 -9.6l2 3M4 -8.4l2 3" stroke="#a86a30" stroke-width="1" fill="none"/><path d="M-11 0q11 3 22 0v1.4h-22z" fill="#f4ecd8"/><path d="M-11 0q4 -1 6 1M5 1q4 -2 6 -1" stroke="#c84a4a" stroke-width=".8" fill="none"/>',
  snowman: () => p1Foot(6, { tufts: false }) + '<circle cx="0" cy="-4.4" r="5" fill="#f4f8fb"/><circle cx="0" cy="-12" r="3.6" fill="#f8fbfd"/><circle cx="-1.2" cy="-12.6" r=".6" fill="#2a2a2a"/><circle cx="1.2" cy="-12.6" r=".6" fill="#2a2a2a"/><path d="M0 -11.6l2.4 .6l-2.4 .5z" fill="#e8822a"/><path d="M-2.6 -15.6q2.6 -3 5.2 0z" fill="#3a6a3a"/><circle cx="1.4" cy="-16" r=".9" fill="#c83a2e"/><ellipse cx="-1.6" cy="-6" rx="1.6" ry="1" fill="#ffffff"/>',
});
function p1DoorSvg(look, o) {
  const fn = _P1DS_ART[P1_DOOR_LOOK[look] || look] || _P1DS_ART.parcel, k = (o && o.k) || 1;
  return `<g transform="scale(${k})">${fn()}</g>`;
}

/* ---------- the rows: who, what, words, what it gives (and what it needs) ---------- */
// who: one of the folk (their portrait talks), or 'gull', 'hedgehog', 'mice', 'robin', 'squirrel', 'wind', 'rain', 'snow', 'pet', 'anon'
// need: { s: seasons, t: 'morning' (before noon) | 'evening', w: 'rain' | 'snow', pet: 1 }; only: comes only as a story's next step or a
// present (never by chance); rare: the special end (after long real work); story: { next, after (days) }
const _p1dr = (id, who, look, what, gift, text, more) => Object.freeze(Object.assign({ id, who, look: P1_DOOR_LOOK.indexOf(look), what, gift: Object.freeze(gift || {}), text }, more || {}));
const P1_DOOR = Object.freeze([
  // presents that start the other small delights (each comes once)
  _p1dr('thistle-hoop', 'thistle', 'parcel', 'hoop', { 'decor:chime-hoop': 1 }, 'A parcel in brown paper: a wooden hoop on an iron arm, and a note from Mother Thistle. “Thread on what you find, dear. It will tell you which way the wind is.”', { only: 1, story: { next: 'thistle-bed', after: 2 } }),
  _p1dr('thistle-bed', 'thistle', 'parcel', 'bed', { 'decor:work-bed': 1 }, 'A little wooden bed of twelve squares, wrapped in sacking, and Mother Thistle’s note: “A little bed for you. It looks after itself while you are busy elsewhere.”', { only: 1 }),
  _p1dr('tam-tumbler', 'tam', 'parcel', 'tumbler', { 'decor:pebble-tumbler': 1 }, 'A wooden drum on legs, with a handle, and a note from Tam: “A pebble tumbler. Pebbles in, wait a day, shiny out. Like digging, but backwards.”', { only: 1 }),
  // shells
  _p1dr('gull-cockle', 'gull', 'shell', 'shell', { 'sh:cockle': 1 }, 'A gull has left a cockle shell on your step, very neatly, and is watching from the roof to see what you think of it.'),
  _p1dr('pip-whelk', 'pip', 'shell', 'shell', { 'sh:whelk': 1 }, 'A whelk shell on the step, still wet, and a trail of otter footprints going away towards the river.'),
  _p1dr('thistle-tellin', 'thistle', 'shell', 'shell', { 'sh:tellin': 1 }, 'A pink tellin shell wrapped in a dock leaf. A note: “It looked like a butterfly. M. T.”'),
  _p1dr('anon-scallop', 'anon', 'shell', 'shell', { 'sh:scallop': 1 }, 'A scallop shell, set down on the step as if somebody wanted you to have a little bit of seaside.'),
  _p1dr('gull-mussel', 'gull', 'shell', 'shell', { 'sh:mussel': 1 }, 'A mussel shell, blue-black outside and pearly in. The gull on the chimney pretends it was nothing to do with him.'),
  // honey and jars
  _p1dr('quince-honey', 'quince', 'jar', 'honey', { honey: 1 }, 'A jar of honey, still warm from the sun, and a label in Quince’s round hand: “From the bees. They insisted.”'),
  _p1dr('thistle-honey', 'thistle', 'jar', 'honey', { honey: 1 }, 'A jar of honey with a gingham lid. “For your toast, dear, and for a sore throat, should you get one.”'),
  _p1dr('bramble-honey', 'bramble', 'jar', 'honey', { honey: 1 }, 'A jar of honey, labelled, dated and weighed. A card: “Surplus. Do not thank me.”'),
  _p1dr('hollin-berries', 'hollin', 'jar', 'berries', { 'crop:bramble': 3 }, 'A jar of blackberries from the woods, the dark ones that come off at a touch. Hollin left no note. Hollin never does.', { need: { s: ['autumn'] } }),
  _p1dr('quince-strawb', 'quince', 'jar', 'berries', { 'crop:strawberry': 3 }, 'A jar of wild strawberries, each no bigger than a fingernail. “Eat them in the garden. They taste better outside.”', { need: { s: ['summer'] } }),
  // seeds
  _p1dr('quince-seeds', 'quince', 'packet', 'seeds', { 'seed:cornflower': 2 }, 'A paper packet of seeds, folded small. On the front, a drawing of a flower and the word “YES”.'),
  _p1dr('thistle-seeds', 'thistle', 'packet', 'seeds', { 'seed:marigold': 2 }, 'Seeds in a twist of newspaper, and Mother Thistle’s writing on the twist: “Marigolds. The good ones.”'),
  _p1dr('bramble-seeds', 'bramble', 'packet', 'seeds', { 'seed:sunflower': 1 }, 'A packet of sunflower seeds, with planting instructions rather longer than the packet.'),
  _p1dr('tam-seeds', 'tam', 'packet', 'seeds', { 'seed:poppy': 2 }, 'A packet of seeds, quite earthy. “Found these down a tunnel. Probably flowers. Probably.”'),
  _p1dr('hollin-seeds', 'hollin', 'packet', 'seeds', { 'seed:bluebell': 1 }, 'Seeds from the woods in a folded leaf, tied with a stalk of grass.', { need: { s: ['spring', 'autumn'] } }),
  _p1dr('mice-seeds', 'mice', 'packet', 'seeds', { 'seed:daisy': 2 }, 'A thimble full of seeds on the step, very neatly. The mice have been sorting.'),
  _p1dr('packet-anon', 'anon', 'packet', 'mystery', {}, 'A seed packet with no name on it. Nothing on the front, nothing on the back. Just seeds, and a feeling that somebody wants to know what you will make of them.', { story: { next: 'packet-note', after: 2 } }),
  _p1dr('packet-note', 'anon', 'note', 'note', { fertiliser: 1 }, 'A note under a stone, with no name: “Did it come up?” And a little bag of compost, in case it needs help.', { only: 1, story: { next: 'packet-quince', after: 1 } }),
  _p1dr('packet-quince', 'quince', 'note', 'note', {}, 'A note from Quince: “It was me, the packet with no name. I couldn’t help it. I wanted you to have a surprise. Here are some more, with the name on this time.”', { only: 1 }),
  // pressed flowers
  _p1dr('quince-pressed', 'quince', 'pressed', 'pressed', { 'seed:pansy': 1 }, 'A pressed violet in a folded paper, flat as a page. “From the spring. Keep it for the winter.” There is a seed tucked in the fold.'),
  _p1dr('thistle-pressed', 'thistle', 'pressed', 'pressed', { 'seed:primrose': 1 }, 'A pressed primrose between two squares of paper. It still smells of April.'),
  _p1dr('wick-pressed', 'wick', 'pressed', 'pressed', { 'seed:forget-me-not': 1 }, 'A pressed forget-me-not inside a folded star chart. Across the bottom, in tiny writing: “Opened at midnight. I watched.”'),
  // feathers
  _p1dr('gull-feather', 'gull', 'feather', 'feather', { c: 5 }, 'A big grey gull feather, stuck upright in the crack of the step like a flag. There is a coin under it. Gulls do steal coins, so this is either a gift or a mistake.'),
  _p1dr('wick-feather', 'wick', 'feather', 'feather', { c: 8 }, 'A soft owl feather, barred brown and cream, left on the step with no note at all. Wick’s, surely. Weighted down with a coin.'),
  _p1dr('robin-feather', 'robin', 'feather', 'feather', { c: 4 }, 'A tiny red-brown feather. A robin on the gatepost looks very pleased with itself.'),
  _p1dr('wind-feather', 'wind', 'feather', 'feather', { c: 6 }, 'The wind has left a long striped pheasant feather on your step, as if it were posting it to you.', { need: { w: 'wind' } }),
  // pebbles
  _p1dr('tam-pebble', 'tam', 'pebble', 'pebble', { 'pb:river': 1 }, 'A smooth round pebble from the river. A note: “For your pocket. Pockets should have a pebble in.”'),
  _p1dr('pip-pebble', 'pip', 'pebble', 'pebble', { 'pb:river': 1 }, 'A flat river pebble, perfect for skimming. “Try it on the lake! Seven skips, or I want it back.”'),
  _p1dr('anon-banded', 'anon', 'pebble', 'pebble', { 'sh:pebble-banded': 1 }, 'A grey pebble with a white line all the way round it. They say that is lucky, if you do not count the lines.'),
  _p1dr('mice-pebbles', 'mice', 'pebble', 'pebble', { 'pb:river': 2 }, 'Three tiny pebbles in a row on the step, smallest to biggest, and a fourth that did not fit. The mice have been tidying.'),
  // cake and bread
  _p1dr('thistle-cake', 'thistle', 'cake', 'cake', { flour: 1, egg: 1 }, 'A slice of seed cake under a checked cloth, still warm. Underneath, the flour and an egg to make your own. “Eat it while it is still today.”'),
  _p1dr('quince-cake', 'quince', 'cake', 'cake', { honey: 1 }, 'A little honey cake on a saucer, with a daisy on top. The saucer is borrowed. Quince wants it back, eventually.'),
  _p1dr('bramble-scone', 'bramble', 'cake', 'cake', { flour: 1 }, 'One scone. Exactly one. A note: “I made thirteen. Thirteen is a bad number.”'),
  _p1dr('angler-cake', 'angler', 'cake', 'cake', { flour: 1 }, 'A slab of fruit cake wrapped in a bit of sailcloth. It is heavy enough to anchor a small boat.'),
  _p1dr('thistle-loaf', 'thistle', 'loaf', 'bread', { flour: 1 }, 'A round loaf wrapped in a cloth, still warm in the middle. You can smell it from the gate.'),
  _p1dr('mice-loaf', 'mice', 'loaf', 'bread', { flour: 1 }, 'A loaf on the step, with one very small bite out of the corner. A note in very small writing: “Sorry.”'),
  _p1dr('quince-buns', 'quince', 'loaf', 'bread', { flour: 1, egg: 1 }, 'Two currant buns in a paper bag. One is for you. The other one is also for you.'),
  // baskets
  _p1dr('quince-apples', 'quince', 'basket', 'apples', { 'crop:apple': 3 }, 'A little basket of apples, red and gold, with the leaves still on.', { need: { s: ['autumn'] } }),
  _p1dr('hollin-mushrooms', 'hollin', 'basket', 'mushrooms', { 'crop:field-mushroom': 2 }, 'A basket of field mushrooms, the earth still on them. Picked at dawn, by the look of the dew.', { need: { s: ['autumn'] } }),
  _p1dr('thistle-strawb', 'thistle', 'basket', 'berries', { 'crop:strawberry': 3 }, 'A basket of strawberries with a cabbage leaf over the top to keep the sun off them.', { need: { s: ['summer'] } }),
  _p1dr('anon-eggs', 'anon', 'basket', 'eggs', { egg: 2 }, 'Two brown eggs in a nest of hay, in a basket no bigger than your hand. The hens down the lane have been generous.'),
  _p1dr('quince-pears', 'quince', 'basket', 'apples', { 'crop:pear': 2 }, 'A basket of pears, so ripe they lean on each other. “Eat these today. Tomorrow will be too late. Trust me.”', { need: { s: ['autumn'] } }),
  _p1dr('pip-cress', 'pip', 'basket', 'eggs', { egg: 1 }, 'A duck egg, pale green and enormous, in a basket lined with river weed. “Do not ask where. The duck is fine.”', { need: { s: ['spring', 'summer'] } }),
  // the hedgehog in your boots (a tiny story)
  _p1dr('hog-boots', 'hedgehog', 'boots', 'boots', {}, 'A hedgehog is fast asleep in your boots by the door, curled up as tight as a chestnut. You leave it be.', { need: { s: ['spring', 'summer', 'autumn'] }, story: { next: 'hog-beetle', after: 3 } }),
  _p1dr('hog-beetle', 'hedgehog', 'boots', 'boots', { 'bug:violet-ground-beetle': 1 }, 'Where the hedgehog slept, a violet ground beetle, shining like oil, very much alive, set down like a present. You think it might be a thank-you.', { only: 1, story: { next: 'hog-house', after: 2 } }),
  _p1dr('hog-house', 'thistle', 'parcel', 'hoghouse', { 'decor:hedgehog-house': 1 }, 'A hedgehog house on your step, with a note from Mother Thistle: “Somebody likes your boots. Give them a house of their own, dear.”', { only: 1 }),
  _p1dr('rain-boots', 'rain', 'boots', 'boots', { c: 3 }, 'The rain has filled your boot by the door right to the brim, and a frog is sitting in it as if it were a bath.', { need: { w: 'rain' } }),
  // posies
  _p1dr('quince-posy', 'quince', 'posy', 'posy', { 'crop:primrose': 2 }, 'A posy of primroses tied with wool, propped against the door.', { need: { s: ['spring'] } }),
  _p1dr('thistle-sweetpea', 'thistle', 'posy', 'posy', { 'seed:sweet-pea': 1 }, 'A jam jar of sweet peas on the step. They smell like the whole of summer at once.', { need: { s: ['summer'] } }),
  _p1dr('hollin-hips', 'hollin', 'posy', 'posy', { c: 5 }, 'A bunch of rose hips and old man’s beard, tied with a strand of ivy. Pretty, and a little wild.', { need: { s: ['autumn'] } }),
  _p1dr('wick-holly', 'wick', 'posy', 'posy', { c: 5 }, 'A sprig of holly with its berries on, laid across the step. A note: “For the door. It keeps the dark polite.”', { need: { s: ['winter'] } }),
  _p1dr('anon-daisies', 'anon', 'posy', 'posy', { 'seed:daisy': 2 }, 'A daisy chain on the step, long enough to go twice round your door handle.', { need: { s: ['spring', 'summer'] } }),
  _p1dr('robin-berries', 'robin', 'posy', 'posy', { c: 3 }, 'A sprig of rowan berries on the step, a little pecked. The robin had first go.', { need: { s: ['autumn', 'winter'] } }),
  // notes
  _p1dr('bramble-gate', 'bramble', 'note', 'note', { c: 6 }, 'A note: “Your gate squeaks. I have oiled it. Do not mention it.” A coin is folded inside, for the oil.'),
  _p1dr('pip-river', 'pip', 'note', 'note', { c: 5 }, 'A wet note: “Gone up the river. Back when I am back. Keep an eye on the ducks for me!”'),
  _p1dr('perpetua-none', 'perpetua', 'note', 'note', { c: 3 }, 'A note in very slow handwriting: “No post today. I am telling you so that you do not worry.” Perpetua.'),
  _p1dr('tam-room', 'tam', 'note', 'note', { 'mat:stone': 1 }, 'A note pushed under a good stone: “Dug a new room. It smells of your garden. Coincidence, I expect.”'),
  _p1dr('wick-moon', 'wick', 'note', 'note', { c: 6 }, 'A note in silver ink: “The moon will be good tonight. Look up after supper.” Wick has drawn the moon, quite badly.', { need: { t: 'evening' } }),
  _p1dr('angler-weather', 'angler', 'note', 'note', { c: 5 }, 'A note on the back of an old tide table: “Fish are biting. Do not tell everyone.”'),
  // cones, sticks and acorns
  _p1dr('squirrel-cone', 'squirrel', 'cone', 'cone', { fertiliser: 1 }, 'A pine cone, nibbled bare on one side. The squirrels have left you their leftovers, which is a kind of friendship.'),
  _p1dr('hollin-cone', 'hollin', 'cone', 'cone', { c: 5 }, 'A fir cone, shut tight, with a label in Hollin’s careful hand: “When it opens, the weather will be fine.”'),
  _p1dr('pet-stick', 'pet', 'cone', 'pet', { c: 4 }, '{pet} has brought you a stick and a pine cone and set them on the step, very proudly. You say thank you properly.', { need: { pet: 1 } }),
  _p1dr('pet-sock', 'pet', 'parcel', 'pet', { c: 4 }, '{pet} has found one of your socks (you had not lost it) and left it on the step, wrapped round a conker.', { need: { pet: 1 } }),
  _p1dr('squirrel-acorns', 'squirrel', 'cone', 'cone', { fertiliser: 1 }, 'A row of acorns along the step, as if somebody were counting them and got called away.', { need: { s: ['autumn'] } }),
  // parcels
  _p1dr('angler-tackle', 'angler', 'parcel', 'parcel', { c: 10 }, 'A small parcel in brown paper: hooks, a cork float and a coin. “For when you are ready to go after the big ones.”'),
  _p1dr('tam-stone', 'tam', 'parcel', 'parcel', { 'mat:stone': 2 }, 'A parcel of brown paper with two good stones in it, heavier than it looks. “For building. Or for holding a door open.”'),
  _p1dr('bramble-timber', 'bramble', 'parcel', 'parcel', { 'mat:timber': 2 }, 'A parcel tied with very straight string: two lengths of timber, sanded. A card: “Do not build anything foolish.”'),
  _p1dr('hollin-kindling', 'hollin', 'parcel', 'parcel', { 'mat:timber': 1 }, 'A bundle of kindling tied with twine, dry as paper, and smelling of the woods.'),
  _p1dr('thistle-compost', 'thistle', 'parcel', 'parcel', { fertiliser: 2 }, 'A sack of good compost, folded over at the top. “From my heap, dear. It has been rotting nicely for years.”'),
  // snow (winter)
  _p1dr('anon-snowman', 'anon', 'snowman', 'snowman', { 'pb:river': 2 }, 'A snowman the size of a teapot on your step, with pebble eyes and a holly-leaf hat. You keep the eyes, after.', { need: { s: ['winter'] } }),
  _p1dr('pip-snowotter', 'pip', 'snowman', 'snowman', { c: 6 }, 'A little snow otter on your step, with a twig for a tail. Pip’s, surely. It is very good.', { need: { s: ['winter'] } }),
  _p1dr('snow-curl', 'snow', 'snowman', 'snowman', { c: 4 }, 'The snow has drifted onto your step in a perfect curl, like a sleeping cat. In it, a frozen holly berry.', { need: { w: 'snow' } }),
  // mornings and evenings
  _p1dr('gull-morning', 'gull', 'shell', 'shell', { 'sh:periwinkle': 2 }, 'Two periwinkles on the step, side by side. The gull who left them is already out at sea, a white dot.', { need: { t: 'morning' } }),
  _p1dr('wick-evening', 'wick', 'feather', 'feather', { c: 6 }, 'At dusk, a feather on the step, and somewhere above, a soft “hoo”. Wick says good evening.', { need: { t: 'evening' } }),
  // more neighbours, more weathers
  _p1dr('robin-worm', 'robin', 'feather', 'robin', { fertiliser: 1 }, 'A robin on your step with a worm, looking at you as if you were the one who ought to explain yourself. It leaves the worm. You put it on the compost.'),
  _p1dr('quince-jelly', 'quince', 'jar', 'jelly', { honey: 1 }, 'A pot of quince jelly the colour of a sunset, and a label: “It is my name. I have to.”'),
  _p1dr('tam-mushroom', 'tam', 'basket', 'mushrooms', { 'crop:field-mushroom': 1 }, 'A clump of mushrooms in a twist of paper. A note: “Grew in my hallway. Better in your garden.”', { need: { s: ['autumn'] } }),
  _p1dr('pip-forgetmenots', 'pip', 'posy', 'posy', { 'seed:forget-me-not': 1 }, 'A soggy bunch of water forget-me-nots, still dripping, and an otter’s pawprint on the label.', { need: { s: ['spring', 'summer'] } }),
  _p1dr('wick-acorn', 'wick', 'cone', 'acorn', { fertiliser: 1 }, 'A single acorn, polished as if by a beak, set exactly in the middle of the step. Wick likes things just so.', { need: { s: ['autumn', 'winter'] } }),
  _p1dr('bramble-labels', 'bramble', 'parcel', 'labels', { 'mat:timber': 1 }, 'A bundle of garden labels, neatly lettered: CARROTS, BEANS, MISC. A card: “For your beds. Use them. Especially MISC.”'),
  _p1dr('thistle-soup', 'thistle', 'jar', 'soup', { 'seed:carrot': 2 }, 'A flask of soup on the step, still hot, wrapped in a tea towel. “Nettle, dear. Do not make that face.” A packet of carrot seeds for next year’s pot.', { need: { s: ['autumn', 'winter'] } }),
  _p1dr('angler-bait', 'angler', 'jar', 'bait', { c: 6 }, 'A tin of bait on your step with a note on the lid: “Worms. Do not open indoors.” And a coin, for luck.'),
  _p1dr('mice-button', 'mice', 'pebble', 'button', { c: 4 }, 'A brass button on the step, polished to a shine. The mice found it, and either want you to have it or want you to know they found it.'),
  _p1dr('gull-glass', 'gull', 'shell', 'shell', { 'sh:glass-green': 1 }, 'A piece of green sea glass on the step, frosted like a sweet. The gull on the chimney has very good taste.'),
  _p1dr('wind-leaves', 'wind', 'cone', 'leaves', { fertiliser: 1 }, 'The wind has swept the gold leaves into a heap against your door, as neatly as a broom would. In the middle of the heap, a conker.', { need: { s: ['autumn'] } }),
  _p1dr('hollin-moss', 'hollin', 'pebble', 'moss', { 'mat:stone': 1 }, 'A cushion of moss on a flat stone, green and soft as velvet. Hollin’s, surely. The stone is a good one.'),
  _p1dr('quince-eggs', 'quince', 'basket', 'eggs', { egg: 2 }, 'Six painted eggs in a basket, each one a different colour. Two of them are real, and you are allowed to eat those.', { need: { s: ['spring'] } }),
  _p1dr('perpetua-stamp', 'perpetua', 'note', 'stamp', { c: 3 }, 'A single postage stamp on the step, with a snail on it. The note: “For your first letter. Write to someone. Slowly.”'),
  _p1dr('pip-ducklings', 'pip', 'feather', 'ducklings', { 'pb:river': 1 }, 'Three ducklings on your step, very lost. You walk them back to the water. Pip waves from the river and throws you a pebble as a thank-you.', { need: { s: ['spring', 'summer'] } }),
  _p1dr('tam-key', 'tam', 'note', 'key', { c: 5 }, 'An old iron key on the step, rusty and handsome, with a note: “Dug it up. Opens nothing. Keep it anyway.”'),
  _p1dr('wick-lantern', 'wick', 'jar', 'lantern', { c: 4 }, 'A jam jar lantern on your step, a candle burning low inside it. Wick has left you a light for the evening.', { need: { t: 'evening' } }),
  _p1dr('snow-prints', 'snow', 'cone', 'prints', { c: 3 }, 'Little footprints in the snow lead up to your door and away again. At the end of them, somebody left a fir cone.', { need: { w: 'snow' } }),
  _p1dr('squirrel-hazel', 'squirrel', 'cone', 'acorn', { fertiliser: 1 }, 'Hazelnuts in a row along the step. The squirrel watching from the fence plainly thinks this is a bank.', { need: { s: ['autumn'] } }),
  _p1dr('hollin-kindle-winter', 'hollin', 'parcel', 'parcel', { 'mat:timber': 2 }, 'Two split logs and a bundle of kindling by your door, stacked against the cold. Hollin never knocks.', { need: { s: ['winter'] } }),
  // the rare end (after a long stretch of real work: never said)
  _p1dr('wick-star', 'wick', 'pebble', 'star', { 'ts:rose-quartz': 1 }, 'A small pink stone on your step, still faintly warm, wrapped in a page of star chart: “It came down near you. I think it was meant to.”', { rare: 1 }),
  _p1dr('quince-pie', 'quince', 'cake', 'pie', { honey: 1, flour: 2, c: 15 }, 'A whole cherry pie on your step, the lattice perfect. A card: “For no reason at all. Well, for one reason. You know.”', { rare: 1 }),
  _p1dr('tam-geode', 'tam', 'pebble', 'geode', { 'ts:agate': 1 }, 'A stone split open, glittering inside like a cave full of frost. “Found it. Thought of you. Do not ask why.”', { rare: 1 }),
  _p1dr('thistle-cushion', 'thistle', 'parcel', 'cushion', { c: 20, 'seed:lavender': 2 }, 'A patchwork cushion on your step, every colour in the vale. “For your best chair, dear. You have earned a sit-down.”', { rare: 1 }),
  _p1dr('bramble-map', 'bramble', 'note', 'map', { c: 25 }, 'A map of your own garden, beautifully drawn, every path and every bed. In the corner: “Mostly accurate.”', { rare: 1 }),
  _p1dr('angler-float', 'angler', 'parcel', 'float', { c: 20 }, 'A fine fishing float, painted red and gold. A label: “For a good day’s work. Any work.”', { rare: 1 }),
  _p1dr('hollin-stick', 'hollin', 'cone', 'stick', { 'mat:timber': 2, c: 10 }, 'A walking stick of hazel, the bark peeled away in spirals. It is exactly your height.', { rare: 1 }),
  _p1dr('pip-pearls', 'pip', 'pebble', 'pearls', { 'pb:river': 3, 'ts:river': 1 }, 'A string of river pearls on your step. Well: very shiny pebbles. “For you! They are nearly pearls!”', { rare: 1 }),
]);
const P1_DOOR_BY = new Map(P1_DOOR.map(r => [r.id, r]));
// the cards: one for each kind of thing (what), in the order they are first listed
const P1_DOOR_WHATS = Object.freeze([...new Set(P1_DOOR.map(r => r.what))]);
const _P1DS_WHAT_NAME = Object.freeze({ hoop: 'A chime hoop', bed: 'A little work bed', tumbler: 'A pebble tumbler', shell: 'A shell', honey: 'A jar of honey', berries: 'Berries', seeds: 'Seeds', mystery: 'A packet with no name', note: 'A note', pressed: 'A pressed flower', feather: 'A feather', pebble: 'A pebble', cake: 'Cake', bread: 'Bread', apples: 'A basket of fruit', mushrooms: 'Mushrooms', eggs: 'Eggs', boots: 'In your boots', hoghouse: 'A hedgehog house', posy: 'A posy', cone: 'A pine cone', pet: 'From your pet', parcel: 'A parcel', snowman: 'Snow', star: 'A warm stone', pie: 'A whole pie', geode: 'A geode', cushion: 'A cushion', map: 'A map', float: 'A float', stick: 'A walking stick', pearls: 'Nearly pearls',
  robin: 'A robin’s visit', jelly: 'Quince jelly', acorn: 'Acorns and nuts', labels: 'Garden labels', soup: 'A flask of soup', bait: 'A tin of bait', button: 'A brass button', leaves: 'A heap of leaves', moss: 'A cushion of moss', stamp: 'A stamp', ducklings: 'Ducklings', key: 'An old key', lantern: 'A jam jar lantern', prints: 'Footprints in the snow' });
const _P1DS_WHO = Object.freeze({ gull: 'A gull', hedgehog: 'A hedgehog', mice: 'The mice', robin: 'A robin', squirrel: 'The squirrels', wind: 'The wind', rain: 'The rain', snow: 'The snow', anon: 'Somebody', pet: 'Your pet' });

/* ---------- which, today ---------- */
function _p1dsState() { const v = p1Get('door', null); return v && typeof v === 'object' ? v : {}; }
function _p1dsNeedOk(r, m) {
  const n = r.need; if (!n) return true;
  if (n.s && !n.s.includes(m.season)) return false;
  if (n.pet && !(typeof gpPet === 'function' && gpPet())) return false;
  if (n.t) { let h = 12; try { h = Clock.parts(_gdNow()).h; } catch (e) { h = new Date().getHours(); } if (n.t === 'morning' ? h >= 12 : h < 16) return false; }
  if (n.w) {
    let wx = null; try { wx = _gdWeather(); } catch (e) { wx = null; }
    const c = wx && wx.current ? wx.current : {}, code = Number(c.code);
    if (n.w === 'snow' && !(m.season === 'winter' && (code >= 71 && code <= 86 || m.wx === 2)) && !(m.snow && m.snow.lying >= .5)) return false;   // (or the vale's own snow lying: the winter drop's calendar, gardenSnowNow)
    if (n.w === 'rain' && !(code >= 51 && code <= 67 || code >= 80 && code <= 82 || m.wx === 1)) return false;
    if (n.w === 'wind' && !(p1WindKmh() >= 25)) return false;
  }
  return true;
}
/** A long stretch of real work since the last thing came: only its length and when (a focus session's start and length; nothing else is read). */
function _p1dsWorked(since) {
  let list = []; try { const st = typeof gameStats === 'function' ? gameStats() : null; list = (st && st.focus && st.focus.list) || []; } catch (e) { list = []; }
  for (const s of list) { const ms = Number(s && s.ms) || 0, end = (Number(s && s.s) || 0) + ms; if (ms >= P1DS.rare && end > (since || 0)) return true; }
  return false;
}
function _p1dsPick(S, today) {
  const m = gardenHere(), dn = p1DayNum(today), last = P1_DOOR_BY.get(S.i || ''), lastWhat = last ? last.what : '';
  // 1. the chime hoop comes first, once
  if (!p1Had('door.thistle-hoop')) return P1_DOOR_BY.get('thistle-hoop');
  // 2. a story's next step, when it is due
  for (const r of P1_DOOR) {
    if (!r.story) continue;
    const at = p1Get('dst.' + r.id, ''); if (!at) continue;
    const nx = P1_DOOR_BY.get(r.story.next); if (!nx || p1Get('dst.' + nx.id, '') || p1Had('door.' + nx.id)) continue;
    if (typeof _wdDaysBetween === 'function' && _wdDaysBetween(at, today) >= r.story.after) return nx;
  }
  // 3. Tam's tumbler, when you have picked a river pebble and have no mailbox for his letter
  if (p1Get('tb.want', '') && p1Get('tb.want', '') < today && !p1Had('door.tam-tumbler') && !p1Had('tb.letter') && !_p1dsHome()) return P1_DOOR_BY.get('tam-tumbler');
  // 4. after a long stretch of real work, the rare end (never says why)
  const pool = (rare) => P1_DOOR.filter(r => !r.only && !!r.rare === rare && r.what !== lastWhat && (!r.story || !p1Get('dst.' + r.id, '')) && _p1dsNeedOk(r, m));
  if (_p1dsWorked(Number(S.t) || 0)) { const L = pool(true); if (L.length) return L[p1Hash('p1door-rare|' + today) % L.length]; }
  const L = pool(false); if (!L.length) return null;
  return L[p1Hash('p1door|' + _p1dsSeed() + '|' + dn) % L.length];
}
function _p1dsSeed() { try { return String(_gdG().since || '') + '|' + (gardenIslandData().id || ''); } catch (e) { return 'vale'; } }
function _p1dsHome() { try { const g = _gdG(); return !!(g.hs && g.hs.home); } catch (e) { return false; } }
/** Something comes, once a day, while nothing is waiting (missed days leave one, never a pile). Your own garden only. */
function _p1dsDue() {
  if (p1Visiting()) return;
  const S = _p1dsState(), today = _gdToday();
  if (S.i && !S.o) return;
  if (S.d === today) return;
  const row = _p1dsPick(S, today); if (!row) return;
  p1Set('door', { d: today, i: row.id, o: '', t: Math.floor(typeof _gdNow === 'function' ? _gdNow() : Date.now()), l: S.i || '' });   // clock-ok: when it came (a long stretch of work is counted from here)
  if (row.id === 'packet-anon') p1Set('dsx', P1DS.mystery[p1Hash('p1dsx|' + today) % P1DS.mystery.length]);
  _p1ds.key = ''; p1Snap();
}
function _p1dsWaiting() { if (p1Visiting()) return null; const S = _p1dsState(); return S.i && !S.o ? P1_DOOR_BY.get(S.i) || null : null; }

/* ---------- where: the step of your home's door ---------- */
/** { x, y (the first thing's foot, cells), dir (1: things go to the right of the door, -1: left), door } or null. */
function _p1dsStep() {
  let H = null; try { H = typeof gardenHouseMine === 'function' ? gardenHouseMine() : null; } catch (e) { H = null; }
  const W = GARDEN_WORLD;
  if (H && H.door) {
    const B = typeof _hsOutBox === 'function' ? _hsOutBox(H.id) : null;
    let dir = 1;
    if (B) { const mx = (B.cx - B.w * .148) / W.cellW; dir = mx < H.door.x ? 1 : -1; }   // (away from the mailbox, 94-garden-house-4grow.js)
    const foot = B ? (B.foot - W.sky) / W.cellH : H.door.y - .5;
    return { x: H.door.x + dir * .66, y: Math.max(H.door.y - .02, foot + .3), dir, door: H.door, house: H.id };
  }
  let st = null; try { st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start; } catch (e) { st = GARDEN_WORLD.start; }
  if (!st) return null;
  const p = typeof wdFreeNear === 'function' ? wdFreeNear(st.x + 1.2, st.y + .5, 2) : null;
  return p ? { x: p.x, y: p.y, dir: 1, door: null, house: '' } : null;
}
function _p1dsSpots(n) {
  const P = _p1dsStep(); if (!P) return [];
  const out = []; for (let i = 0; i < n; i++) out.push({ x: P.x + P.dir * i * .52, y: P.y + (i % 2) * .12, dir: P.dir });   // (side by side, not on top of each other)
  return out;
}

/* ---------- friends' parcels (the Friends tab's, waiting to be unwrapped) ---------- */
function _p1dsParcels() {
  if (p1Visiting()) return [];
  const now = performance.now();
  if (now - _p1ds.loadAt > 120000) { _p1ds.loadAt = now; try { if (typeof gardenSocialLoad === 'function' && typeof _gscFriendList === 'function' && _gscFriendList().length) gardenSocialLoad(false).catch(() => {}); } catch (e) { /* later */ } }
  let d = null; try { d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; } catch (e) { d = null; }
  if (!d) return [];
  const g = _gdG(), seen = new Set(), out = [];
  for (const a of [...(Array.isArray(d.pending) ? d.pending.filter(x => x && x.dir === 'in') : []), ...(Array.isArray(d.inbox) ? d.inbox : [])]) {
    if (!a || a.t !== 'gift' || a.applied || seen.has(a.id) || (g.led && g.led['gg.' + a.id])) continue;
    seen.add(a.id); out.push(a); if (out.length >= 3) break;
  }
  return out;
}
/** A friend's banner on a parcel's tag (their snapshot's hs.b: 8 by 6 squares of the house's own colours), or a plain tag in a colour. */
function _p1dsBanner(fid) { try { const d = gardenSocialView(), s = d && d.gardens && d.gardens[fid] && d.gardens[fid].snap; return s && s.hs && typeof s.hs.b === 'string' ? s.hs.b : ''; } catch (e) { return ''; } }
function _p1dsTag(fid) {
  const bn = _p1dsBanner(fid);
  if (typeof HOUSE_BANNER !== 'undefined' && typeof HOUSE_BANNER_RE !== 'undefined' && HOUSE_BANNER_RE.test(bn)) {
    let cells = ''; const cw = 1.1, ch = 1.05;
    for (let r = 0; r < HOUSE_BANNER.rows; r++) for (let c = 0; c < HOUSE_BANNER.cols; c++) { const k = parseInt(bn[r * HOUSE_BANNER.cols + c], 12) || 0; cells += `<rect x="${(c * cw).toFixed(2)}" y="${(r * ch).toFixed(2)}" width="${cw + .05}" height="${ch + .05}" fill="${HOUSE_BANNER.colours[k]}"/>`; }
    return `<g transform="translate(5.4 -11.4) rotate(12)"><rect x="-.5" y="-.5" width="${HOUSE_BANNER.cols * cw + 1}" height="${HOUSE_BANNER.rows * ch + 1}" rx=".6" fill="#f4ecd8"/>${cells}<circle cx="-.2" cy="1.2" r=".5" fill="#2a2018"/></g>`;
  }
  const col = ['#c8402e', '#5e9a44', '#6aa8d8', '#f0c040', '#7a4a8a', '#e8889a'][p1Hash(String(fid)) % 6];
  return `<g transform="translate(5.6 -11) rotate(12)"><path d="M0 0h6.4l1.6 2.2l-1.6 2.2h-6.4z" fill="${col}"/><circle cx="1.4" cy="2.2" r=".6" fill="#f4ecd8"/></g>`;
}
function _p1dsParcelSvg(fid, i) {
  const wrap = ['#c84a4a', '#3a7a5a', '#4a6aa8', '#d8a040', '#8a5aa8'][p1Hash(String(fid) + i) % 5], tie = '#f4e8b8';
  return p1Foot(8) + `<rect x="-7" y="-11" width="14" height="11" rx="1.2" fill="${wrap}"/><rect x="-7" y="-11" width="5" height="11" rx="1" fill="#ffffff" opacity=".14"/><path d="M-7.6 -11h15.2v2.6h-15.2z" fill="${wrap}"/><path d="M-7.6 -11h15.2v.9h-15.2z" fill="#ffffff" opacity=".22"/>`
    + `<path d="M0 -11v11M-7 -6h14" stroke="${tie}" stroke-width="1.4"/><path d="M0 -11q-4 -4.6 -5.6 -1.4q2 2.2 5.6 1.4q4 -4.6 5.6 -1.4q-2 2.2 -5.6 1.4z" fill="${tie}" stroke="#c8a860" stroke-width=".5"/>` + (fid ? _p1dsTag(fid) : '');
}

/* ---------- on screen ---------- */
function _p1dsShow() {
  const visit = p1Visiting(), keep = new Set();
  let look = 0, nParcels = 0, parcels = [], row = null, P1 = null;
  if (visit) { P1 = p1Theirs(); const ds = P1 && P1.ds; if (ds) { look = ds[0] | 0; nParcels = Math.min(3, ds[1] | 0); } }
  else { row = _p1dsWaiting(); look = row ? row.look : 0; parcels = _p1dsParcels(); nParcels = parcels.length; }
  const spots = _p1dsSpots((look ? 1 : 0) + nParcels);
  let k = 0;
  if (look && spots[0]) {
    const s = spots[k++], key = 'door:thing';
    keep.add(key);
    p1Spr(key, { x: s.x, y: s.y, z: s.y + .02, svg: () => `<g transform="scale(${s.dir < 0 ? -1 : 1} 1)">${p1DoorSvg(look, { k: 1.02 })}</g>`, hit: .55, hitUp: 9, label: visit ? 'Something on their step' : 'Something on your step', cursor: 'hand', onClick: () => _p1dsOpen() }, 'l' + look + s.dir);
  }
  for (let i = 0; i < nParcels && spots[k]; i++) {
    const s = spots[k++], a = parcels[i], key = 'door:parcel' + i, fid = a ? a.f : '';
    keep.add(key);
    p1Spr(key, { x: s.x, y: s.y, z: s.y + .021, svg: () => _p1dsParcelSvg(fid, i), hit: .5, hitUp: 9, label: a ? (_p1dsFriendKnown(fid) ? 'A parcel from ' + _gscFirst(fid) : 'A parcel from a friend') : 'A parcel', cursor: 'hand', onClick: () => { if (a) _p1dsUnwrap(a); else _p1dsTheirParcel(); } }, 'p' + (a ? a.id + '|' + _p1dsBanner(fid) : 'v' + i));
  }
  p1SprKeep('door:', keep);
}

/* ---------- opening it ---------- */
function _p1dsWho(row) {
  const folk = typeof VALE_FOLK_ROW !== 'undefined' ? VALE_FOLK_ROW.get(row.who) : null;
  if (folk) return { name: folk.name, art: typeof gardenCastSvg === 'function' ? gardenCastSvg(folk.cast || row.who) : '' };
  const pet = row.who === 'pet' && typeof gpPet === 'function' ? gpPet() : null;
  return { name: pet ? pet.name : (_P1DS_WHO[row.who] || 'Somebody'), art: `<g transform="translate(0 -4) scale(2.1)">${p1DoorSvg(row.look)}</g>` };
}
function _p1dsWords(row) { const pet = typeof gpPet === 'function' ? gpPet() : null; return row.text.replace(/\{pet\}/g, pet ? pet.name : 'Your pet'); }
function _p1dsGiftOf(row) {
  const out = {}; let c = 0;
  for (const [it, n] of Object.entries(row.gift || {})) { if (it === 'c') { c = n; continue; } if (it.startsWith('decor:') && typeof gardenDecor === 'function' && !gardenDecor(it.slice(6))) continue; if (it.startsWith('seed:') && typeof gardenPlant === 'function' && !gardenPlant(it.slice(5))) continue; out[it] = n; }
  if (row.id === 'packet-anon' || row.id === 'packet-quince') { const f = p1Get('dsx', '') || P1DS.mystery[0]; if (typeof gardenPlant === 'function' && gardenPlant(f)) out['seed:' + f] = row.id === 'packet-anon' ? 2 : 3; }
  return { i: out, c };
}
function _p1dsGiftWords(gift) {
  const parts = Object.entries(gift.i).map(([it, n]) => {
    if (it.startsWith('seed:') && P1DS.mystery.includes(it.slice(5)) && !p1Get('dsxk', '')) return n > 1 ? `${n} seeds of something` : 'a seed of something';
    return p1ItemWords(it, n);
  });
  if (gift.c) parts.push(`${gift.c} coins`);
  return parts.length ? 'Into your pockets: ' + parts.join(', ') + '.' : '';
}
function _p1dsOpen() {
  if (p1Visiting()) { _p1dsTheirs(); return; }
  const row = _p1dsWaiting(), P = _p1dsSpots(1)[0]; if (!row || !P) return;
  p1Act('scoop', { key: 'p1-door', name: 'the step', x: P.x, y: P.y, stand: { x: P.x, y: P.y + .55 } }, () => _p1dsTake(row), .55);
}
function _p1dsTake(row) {
  const S = _p1dsState(), today = _gdToday(); if (S.i !== row.id || S.o) return;
  const gift = _p1dsGiftOf(row), g = _gdG();
  const fresh = !p1Get('dk.' + row.what, '');
  if (Object.keys(gift.i).length || gift.c) {
    if (row.only) p1Once('door.' + row.id, { c: gift.c, i: gift.i, x: 2 });
    else { const lk = 'p1d.' + today; if (!g.led[lk]) { g.led[lk] = { d: today, k: 'p1', n: 1, x: row.rare ? 3 : 1, i: Object.assign({}, gift.i), ...(gift.c ? { c: gift.c } : {}) }; } }
  } else if (row.only) p1Set('once.door.' + row.id, today);
  p1Set('door', Object.assign({}, S, { o: today }));
  const at = p1SprGet('door:thing'); p1SprKeep('door:thing', new Set());   // (it is in your hands now: off the step at once)
  if (row.who === 'hedgehog' && row.look === P1_DOOR_LOOK.indexOf('boots') && at) _p1dsTrundle(at.x, at.y);
  if (row.story || row.only) p1Set('dst.' + row.id, today);
  if (fresh) p1Set('dk.' + row.what, today);
  if (row.id === 'packet-quince') p1Set('dsxk', today);   // (now you know whose the seeds were, and what they are)
  _gdSaveQuiet(); _p1ds.key = ''; p1Snap();
  // every ten kinds, a door keepsake from Bramble
  let keep = '';
  if (fresh) { const n = _p1dsKinds(); if (n > 0 && n % 10 === 0) { const d = P1DS.keeps.find(id => !p1Had('doorkeep.' + id) && typeof gardenDecor === 'function' && gardenDecor(id)); if (d && p1Once('doorkeep.' + d, { i: { ['decor:' + d]: 1 } })) keep = d; } }
  const who = _p1dsWho(row), lines = [_p1dsWords(row)], gw = _p1dsGiftWords(gift);
  if (gw) lines.push(gw + (fresh ? ' (A new card for your Field Journal.)' : ''));
  else if (fresh) lines.push('A new card for your Field Journal.');
  if (keep) lines.push(`Ten different things on your step! Bramble sends ${p1A(gardenDecor(keep).name)} “to stand by your door, since things keep turning up there”.`);
  if (row.what === 'hoop' || row.what === 'bed' || row.what === 'tumbler') lines.push(row.what === 'hoop' ? 'Set it out in the garden from your pockets, then thread your finds on it.' : row.what === 'bed' ? 'Set it out wherever you like, then choose its flowers.' : 'Set it out in the garden, then put river pebbles in it.');
  try { wdTalk({ name: who.name, art: who.art, lines, actions: [], at: { x: _gw.px, y: _gw.py }, bye: 'Thank you' }); } catch (e) { p1Say(lines.join(' ')); }
  p1Tone([660, 880, 990], { len: .2, gap: .09, vol: .045 });
}
function _p1dsKinds() { let n = 0; for (const k of Object.keys(_gdG().wd)) if (k.startsWith('p1.dk.')) n++; return n; }
/** The hedgehog from your boots yawns and trundles off, away from the door, and is gone into the grass. */
function _p1dsTrundle(x0, y0) {
  if (typeof gardenMotionOn === 'function' && !gardenMotionOn()) return;
  const dir = p1Hash('p1hog|' + _gdToday()) % 2 ? 1 : -1, t0 = performance.now();
  const hog = `<g transform="scale(${-dir} 1)"><ellipse cx="0" cy=".6" rx="5.6" ry="1.4" fill="#1e1a12" opacity=".3"/><g class="ad-bob"><path d="M-5 0q-1 -7 5 -8q6 0 6 5q0 3 -2 3z" fill="#6a5034"/><path d="M-4.4 -2q0 -5 4 -6M-2 -1q0 -5 4 -6.4M0 -.6q1 -4 4.4 -5.4" stroke="#3e3022" stroke-width=".8" fill="none"/><path d="M5 -3.4q2.6 .4 2.6 2.4q-1.4 .8 -3.6 .4z" fill="#c8a87e"/><circle cx="7.4" cy="-1.4" r=".7" fill="#1a1410"/><circle cx="5.6" cy="-3" r=".5" fill="#1a1410"/></g></g>`;
  const S = p1Spr('hog:door', { x: x0, y: y0 + .05, z: y0 + .06, svg: hog }, 'hog');
  S.still = false;
  S.update = () => { const k = (performance.now() - t0) / 3600; if (k >= 1) { S.update = null; p1SprKeep('hog:door', new Set()); return; } S.x = x0 + dir * k * 2.6; S.y = y0 + .05 + k * .5; S.z = S.y + .01; S.tf = null; S.zk = null; };
}
function _p1dsUnwrap(a) {
  const P = _p1dsSpots(1)[0];
  const go = () => { try { if (typeof gardenSocialUnwrap === 'function') gardenSocialUnwrap(a.id); } catch (e) { _p1Err('door unwrap', e); } _p1ds.key = ''; setTimeout(() => { try { _p1dsShow(); } catch (e) { /* next tick */ } }, 400); };
  if (P) p1Act('scoop', { key: 'p1-parcel', name: 'the parcel', x: P.x, y: P.y, stand: { x: P.x, y: P.y + .55 } }, go, .55); else go();
}
/** 'Unwrap Sam’s parcel', or, from somebody no longer in your friends list, 'Unwrap the parcel'. */
function _p1dsFriendKnown(fid) { try { return typeof _gscFriend === 'function' && !!_gscFriend(fid) && typeof _gscFirst === 'function'; } catch (e) { return false; } }
function _p1dsParcelWords(fid) { return _p1dsFriendKnown(fid) ? `Unwrap ${_gscFirst(fid)}’s parcel` : 'Unwrap the parcel'; }
/* on a visit: your friend's step */
function _p1dsTheirs() {
  const P1 = p1Theirs(), ds = P1 && P1.ds, row = ds && ds[0] ? P1_DOOR.find(r => r.look === ds[0] && !r.only) : null;
  const who = typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : 'your friend';
  p1Say(row ? `Something waits on ${who}’s step, left for them. It is theirs to open: you leave it where it is.` : `${who}’s step.`, { icon: 'gift' });
}
function _p1dsTheirParcel() { const who = typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : 'your friend'; p1Say(`A parcel from one of ${who}’s friends, wrapped and waiting for them.`, { icon: 'gift' }); }
/** Leave a parcel on your friend's step: a seed, a decoration or a catch from your bag (the Friends tab's own parcel, which waits for them). */
function _p1dsLeave() {
  const fid = p1TheirFid(); if (!fid || typeof gardenSocialGive !== 'function' || typeof gsocGiftOk !== 'function') return;
  const who = typeof _gscFirst === 'function' ? _gscFirst(fid) : 'your friend';
  const list = p1PocketList((item, kind, id) => ['seed', 'decor', 'fish', 'bug'].includes(kind) && gsocGiftOk(kind, id), 10);
  if (!list.length) { p1Say('Your pockets have nothing that can be wrapped: seeds, decorations and catches can.', { icon: 'gift' }); return; }
  p1Choose({ name: 'A parcel for ' + who, art: `<g transform="translate(0 -6) scale(2.1)">${_p1dsParcelSvg('', 0)}</g>`, line: `Wrap something for ${who}? It waits on their step until they unwrap it.`, verb: 'Wrap', list, bye: 'Not now',
    pick(it, T) { const i = it.item.indexOf(':'); T.p1row.remove(); T.say(`You wrap ${p1ItemA(it.item)} and leave it on ${who}’s step.`, []); gardenSocialGive(fid, it.item.slice(0, i), it.item.slice(i + 1)); } });
}

/* ---------- the Field Journal: a card for each kind of thing ---------- */
function _p1dsShelf(left) {
  const any = P1_DOOR_WHATS.some(w => p1Get('dk.' + w, '')); if (!any) return;
  const h = left.appendChild(document.createElement('div')); h.className = 'gj-ptitle'; h.innerHTML = '<h3>On the doorstep</h3><i class="gj-hand">left for you, one morning at a time</i>';
  const shelf = left.appendChild(document.createElement('div')); shelf.className = 'gj-grid gj-shelf p1-shelf';
  for (const w of P1_DOOR_WHATS) {
    const day = p1Get('dk.' + w, ''), r = P1_DOOR.find(q => q.what === w), c = shelf.appendChild(document.createElement('div'));
    c.className = 'gj-card' + (day ? ' is-caught' : ' is-unheard');
    c.innerHTML = `<span class="gj-cart${day ? '' : ' gj-sil'} p1-odd-art"><svg viewBox="-13 -19 26 22" aria-hidden="true">${p1DoorSvg(r ? r.look : 13)}</svg></span>` + (day ? `<b>${esc(_P1DS_WHAT_NAME[w] || w)}</b><small>${esc(typeof _gjDay === 'function' ? _gjDay(day) : day)}</small>` : '<b class="gj-q">? ? ?</b><small class="gj-clue">“Look on your step in the morning.”</small>');
  }
}

/* ---------- the feature ---------- */
p1Feature({
  id: 'door',
  tick() { try { _p1dsDue(); _p1dsShow(); } catch (e) { _p1Err('door show', e); } },
  painted() { p1SprKeep('door:', new Set()); },
  end() { p1SprKeep('door:', new Set()); },
  rows(px, py, out) {
    const visit = p1Visiting();
    const t = p1SprGet('door:thing'), row = visit ? null : _p1dsWaiting();
    if (t && Math.hypot(t.x - px, (t.y - py) * 1.3) <= 1.5) out.push({ key: 'p1:door', src: 'p1:door', act: 'p1-door', words: visit ? 'Look at their step' : row ? 'See what is on the step' : 'Look at the step', x: t.x, y: t.y, promptY: t.y - 1.05, pri: .5, run: () => { _p1dsOpen(); return true; } });
    if (!visit) {
      const ps = _p1dsParcels();
      for (let i = 0; i < ps.length; i++) { const S = p1SprGet('door:parcel' + i); if (!S || Math.hypot(S.x - px, (S.y - py) * 1.3) > 1.4) continue; const a = ps[i]; out.push({ key: 'p1:parcel:' + a.id, src: 'p1:parcel:' + a.id, act: 'p1-parcel', words: _p1dsParcelWords(a.f), x: S.x, y: S.y, promptY: S.y - 1.05, pri: .45, run: () => { _p1dsUnwrap(a); return true; } }); }
      return;
    }
    // on a friend's garden: leave a parcel on their step (at their door)
    const P = _p1dsStep(); if (!P || !P.door || !p1TheirFid() || typeof gardenSocialGive !== 'function') return;
    if (Math.hypot(P.door.x - px, (P.door.y + .4 - py) * 1.3) <= 1.7) out.push({ key: 'p1:leave', src: 'p1:leave', act: 'p1-leave', words: 'Leave a parcel on the step', x: P.door.x, y: P.door.y + .3, promptY: P.door.y - 1.4, pri: .3, run: () => { _p1dsLeave(); return true; } });
  },
  wire(o) {   // what friends see on your step: a look (never what is inside) and how many parcels wait
    if (p1Visiting()) return;
    const row = _p1dsWaiting(), n = _p1dsParcels().length;
    if (row || n) o.ds = [row ? Math.max(0, Math.min(15, row.look)) : 0, Math.max(0, Math.min(3, n))];
  },
  facts(out) { out.p1Door = _p1dsKinds(); },
  shelf(left) { _p1dsShelf(left); },
});
