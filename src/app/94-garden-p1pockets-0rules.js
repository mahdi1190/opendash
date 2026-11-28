/* ============================================================
   PHASE 1, "POCKETS FULL" (FUN-ROADMAP section 6): the rules. Plain data and pure functions, no page and no clock. Evaluated by the
   friends' server too (lib/friends/garden.mjs loads it after the museum's rules), so it names the catalogue's later tables (the shore's
   finds, the fossils) only inside functions, guarded with typeof.

     P1_TUMBLE          the polished stones a pebble tumbler turns out (ts:<id>), rarest last; Fleetstone is the vale's own
     P1_KEEPER_SAYS     the new keepers' words (Mother Thistle keeps the shells and stones)
     P1_FACTS[wing][id] a keeper's fact for each kind in the two new wings (the shore table's own line is the fallback)
     P1_HOME            what each kind of display at home holds (by its `fk`: tank, terrarium, cabinet, curios, trophy)
     P1_ODD_OBJ / P1_ODD_HOST / P1_ODD   today's odd thing: the objects, the kinds of host they sit on, and the rows that pair them
     gardenP1Clean(raw)                  a friend's `p1` as their snapshot says it: numbers in bounds, ids by pattern; a bad row is dropped,
                                         never the field (one listed field that fails rejects a whole snapshot on the server)
     p1OddPick(seed, day, n)             which odd thing today (the same on every screen)       p1TumbleOut(key, slot, n)  what a slot turns out
     p1StoneSvg(id, px)                  a polished stone's picture                              gardenP1DisplayLine(who, fk)  a villager at a display
   Two museum wings are added at load (gardenB2WingAdd, 94-garden-build2-0museum.js): `s` the Shell and Stone Cabinet (every shore find),
   `t` the Polished Stones. Their ids come from the tables, read when asked for.
   ============================================================ */
const P1 = Object.freeze({ v: 1 });

/* ---------- the polished stones (what a tumbler turns out: ts:<id>) ---------- */
// w: how often (out of the weights' sum); c, c2, c3 the stone's colours; mark: what shows in it once it is polished
const P1_TUMBLE = Object.freeze([
  Object.freeze({ id: 'river', name: 'Polished river pebble', w: 50, c: '#8a8478', c2: '#c8c0b0', c3: '#5a564e', mark: 'plain', line: 'A plain river pebble, polished until it shines like a wet one.' }),
  Object.freeze({ id: 'agate', name: 'Banded agate', w: 18, c: '#b86a3a', c2: '#f0d8b8', c3: '#7a3a1e', mark: 'bands', line: 'Rings of honey and cream inside, like a slice of an old tree.' }),
  Object.freeze({ id: 'fossil-shell', name: 'Fossil shell stone', w: 12, c: '#9a8e74', c2: '#e8dcc0', c3: '#6a5e46', mark: 'shell', line: 'A tiny shell, turned to stone long before the river was a river.' }),
  Object.freeze({ id: 'rose-quartz', name: 'Rose quartz', w: 10, c: '#e8a8b0', c2: '#fff0f0', c3: '#b8707a', mark: 'cloud', line: 'Pink as a winter sunrise, and cloudy all the way through.' }),
  Object.freeze({ id: 'gold-vein', name: 'Gold-veined stone', w: 7, c: '#5a5a5e', c2: '#9a9aa0', c3: '#2e2e32', mark: 'vein', line: 'A dark stone with a thin bright thread of gold running through it.' }),
  Object.freeze({ id: 'fleetstone', name: 'Fleetstone', w: 3, c: '#3a6a8a', c2: '#a8e0f0', c3: '#1e3a52', mark: 'fleet', line: 'The vale’s own stone, found nowhere else: blue-green, with a little river of light inside.' }),
]);
const _P1_TUMBLE_BY = new Map(P1_TUMBLE.map(r => [r.id, r]));
function p1TumbleRow(id) { return _P1_TUMBLE_BY.get(String(id || '').replace(/^ts:/, '')) || null; }
/** What slot `slot` of a batch turns out: the same on every screen (a hash of the batch's key and the slot). n: how many tumbles this
 *  garden has opened before (the tenth always has a Fleetstone in its first slot). */
function p1TumbleOut(key, slot, n) {
  if (Number(n) === 9 && Number(slot) === 0) return 'fleetstone';
  let h = 2166136261; for (const ch of String(key) + '|' + slot) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let tot = 0; for (const r of P1_TUMBLE) tot += r.w;
  let v = h % tot; for (const r of P1_TUMBLE) { v -= r.w; if (v < 0) return r.id; }
  return 'river';
}
/** A polished stone, lit from the upper left, about px wide. */
function p1StoneSvg(id, px) {
  const r = p1TumbleRow(id) || P1_TUMBLE[0], uid = 'p1st' + r.id;
  const mark = {
    plain: `<path d="M-6 -2q4 -3 9 -1" stroke="${r.c2}" stroke-width="1.2" fill="none" opacity=".6"/>`,
    bands: [0, 1, 2, 3].map(i => `<ellipse cx="1" cy="1" rx="${11 - i * 2.6}" ry="${7.4 - i * 1.7}" fill="none" stroke="${i % 2 ? r.c3 : r.c2}" stroke-width="1.3" opacity=".75"/>`).join(''),
    shell: `<path d="M-4 3q-1 -7 5 -7q6 1 4 6q-2 4 -6 2q-3 -2 0 -4q2 -1 3 1" stroke="${r.c3}" stroke-width="1.1" fill="none" opacity=".85"/><path d="M-3 3l-1 2M0 4l0 2M3 3l1 2" stroke="${r.c3}" stroke-width=".8" opacity=".6"/>`,
    cloud: `<ellipse cx="-2" cy="0" rx="6" ry="4" fill="${r.c2}" opacity=".5"/><ellipse cx="4" cy="2" rx="4" ry="2.6" fill="#ffffff" opacity=".35"/>`,
    vein: `<path d="M-11 3q5 -3 8 0t7 -2t7 1" stroke="#f4d060" stroke-width="1.4" fill="none"/><path d="M-11 3q5 -3 8 0t7 -2t7 1" stroke="#fff4c0" stroke-width=".5" fill="none"/>`,
    fleet: `<path d="M-10 2q4 -5 9 -2t10 -1" stroke="#d8fbff" stroke-width="1.6" fill="none" opacity=".9"/><circle cx="-1" cy="0" r="1.2" fill="#ffffff"/><circle cx="5" cy="-1.4" r=".8" fill="#ffffff" opacity=".8"/>`,
  }[r.mark] || '';
  return `<svg viewBox="-14 -12 28 22" width="${px}" height="${Math.round(px * 22 / 28)}" aria-hidden="true" focusable="false"><defs><radialGradient id="${uid}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${r.c2}"/><stop offset=".45" stop-color="${r.c}"/><stop offset="1" stop-color="${r.c3}"/></radialGradient></defs>`
    + `<ellipse cx="1" cy="7.6" rx="11" ry="2.2" fill="#2a2018" opacity=".22"/><path d="M-12 1q0 -8 11 -8q12 0 12 7q0 7 -12 7q-11 0 -11 -6z" fill="url(#${uid})"/>${mark}`
    + `<ellipse cx="-4.6" cy="-3.6" rx="3.4" ry="1.6" fill="#ffffff" opacity=".55" transform="rotate(-18 -4.6 -3.6)"/><circle cx="-1.6" cy="-4.8" r=".8" fill="#ffffff" opacity=".9"/></svg>`;
}

/* ---------- the new keepers' words ---------- */
const P1_KEEPER_SAYS = Object.freeze({
  thistle: Object.freeze({ hi: 'The Shell and Stone Cabinet. Everything the tide leaves, kept dry and labelled. Mind the drawers: they stick.', thanks: Object.freeze(['{A}! Oh, the sea does make lovely things. Thank you, dear.', 'Into a drawer of its own, {a}. Thank you.', '{A}. I shall dust it every Sunday. Thank you.']), have: 'We have {a} already, dear. Keep that one for your windowsill.', done: 'Every shell, every stone, every bit of glass. The cabinet is full, and so am I. Thank you.' }),
});
/* ---------- the facts: one a kind, said by the wing's keeper ---------- */
const P1_FACTS = Object.freeze({
  s: Object.freeze({
    cockle: 'A cockle can leap: it pushes off with its one foot and jumps away from a hungry starfish.',
    whelk: 'Whelk eggs come in spongy bundles. People used to wash their hands with them.',
    limpet: 'A limpet goes out grazing at high tide, then walks back to exactly the same spot on its rock.',
    'limpet-blue': 'The blue lines on a blue-rayed limpet are not colour at all: they are tiny ridges catching the light.',
    mussel: 'Mussels hold on to rocks with fine threads they spin themselves, strong enough to last a storm.',
    razor: 'A razor clam can dig itself down into the sand faster than you can dig after it.',
    periwinkle: 'Periwinkles can shut themselves in with a little lid, and wait out the low tide in the dry.',
    topshell: 'Top shells graze the slime off rocks with a tongue covered in rows of tiny teeth.',
    scallop: 'A scallop has a row of little blue eyes all along the edge of its shell.',
    'scallop-queen': 'A queen scallop swims by clapping its shell shut and shooting off backwards.',
    tellin: 'Two pink tellin shells still joined look just like a butterfly, which is why some call them butterfly shells.',
    oyster: 'An oyster that gets a grain of grit inside it can cover it over and over until it is a pearl.',
    cowrie: 'Cowrie shells were once used as money, in places very far from here.',
    'cowrie-spotted': 'Spotted cowries are so small and so rare that finding one is meant to bring a good year.',
    auger: 'Auger shells are hunters: the snail inside has a tiny harpoon to catch worms.',
    necklace: 'The neat hole in a necklace shell was drilled by another snail, from outside, for its dinner.',
    slipper: 'Slipper limpets live in little towers, one on top of another.',
    urchin: 'When it was alive, this urchin was covered all over in spines and walked about on hundreds of tiny feet.',
    'sand-dollar': 'A sand dollar is a flat cousin of the sea urchin. The flower on its back is where it breathed.',
    cuttlebone: 'A cuttlefish floats by filling its bone with gas, a little like a fish’s swim bladder.',
    'mermaid-purse': 'Each corner of a mermaid’s purse has a curly tendril that held it fast to the seaweed.',
    'crab-shell': 'A crab climbs out of its old shell backwards, and hides while its new one hardens.',
    'glass-green': 'Green sea glass was once a bottle, rolled by the waves for twenty years or more.',
    'glass-brown': 'Most brown sea glass came from old beer and medicine bottles.',
    'glass-clear': 'Clear glass goes frosty in the sea, the way a window does when you breathe on it.',
    'glass-blue': 'Blue glass is rare because blue bottles were kept for poisons, and people were careful with them.',
    'glass-red': 'Red glass had real gold mixed into it to give it that colour.',
    driftwood: 'Driftwood floats for years. Some of it has crossed whole oceans to get here.',
    'driftwood-root': 'A whole root like this means a whole tree was carried out to sea, somewhere far upriver.',
    slate: 'Slate splits into thin sheets because it was once fine mud, laid down layer upon layer.',
    'pebble-banded': 'The white band is quartz that crept into a crack in the stone, long ago, and set.',
    'pebble-holed': 'Hag stones are worn through by the sea, or bored by tiny shellfish. Look through one and see the fairies, they say.',
    'lobster-pot': 'Lobster pots are made so a lobster can climb in easily, and cannot find the way out.',
    'whale-bone': 'Whales have bones in their flippers just like the bones in your hand, only very much bigger.',
    'ship-bottle': 'The ship goes in flat, with its masts folded down, and is pulled up with a thread once it is inside.',
    'glass-float': 'Glass floats held fishing nets up at the top of the water, before anyone made them of plastic.',
    'rope-tangle': 'Sailors had a name for every knot. Somebody tied this one in a hurry.',
  }),
  t: Object.freeze({
    river: 'Rivers polish their pebbles too, only it takes them a few thousand years.',
    agate: 'Agate grows in the holes of old lava, one thin ring at a time.',
    'fossil-shell': 'The shell in it lived in a warm sea, when the vale was the bottom of the ocean.',
    'rose-quartz': 'Rose quartz gets its pink from tiny threads of another mineral, too small to see.',
    'gold-vein': 'The gold got in when the rock was hot and deep underground, and came up with the hills.',
    fleetstone: 'Fleetstone. Nowhere else has it. Something that was once underground and is now shiny. My favourite kind of thing.',
  }),
});
function p1Fact(wing, id) { const t = P1_FACTS[wing]; return (t && t[id]) || ''; }

/* ---------- the two new museum wings ---------- */
function _p1ShoreIds() { try { return typeof GARDEN_SHORE_FINDS !== 'undefined' ? GARDEN_SHORE_FINDS.filter(f => !f.chest).map(f => f.id) : []; } catch (e) { return []; } }
function _p1ShoreDef(id) { try { return typeof gardenTideFindDef === 'function' ? gardenTideFindDef(id) : null; } catch (e) { return null; } }
if (typeof gardenB2WingAdd === 'function') {
  gardenB2WingAdd({
    id: 's', name: 'The Shell and Stone Cabinet', short: 'Shells', item: 'sh', what: 'shore finds', keeper: 'thistle', case: 'frame', icon: 'gem',
    gift: 'decor:dc-shell-pile', giftSay: 'A heap of shells for your garden, dear, so the birds know you are a friend of the sea.',
    done: (P1_KEEPER_SAYS.thistle || {}).done,
    blurb: 'Everything the tide leaves on the sand: shells, sea glass, driftwood, stones, and what the storms bring in.',
    ids: _p1ShoreIds,
    nameOf: id => { const d = _p1ShoreDef(id); return d ? d.name : 'Something from the shore'; },
    svg: (id, px) => { try { return typeof gardenTideFindSvg === 'function' ? gardenTideFindSvg(id, px) : ''; } catch (e) { return ''; } },
    fact: id => p1Fact('s', id) || ((_p1ShoreDef(id) || {}).line || ''),
  });
  gardenB2WingAdd({
    id: 't', name: 'The Polished Stones', short: 'Polished', item: 'ts', what: 'polished stones', keeper: 'tam', case: 'plinth', icon: 'gem', inRoom: 'o',   // (inRoom: walked into as the Stone Gallery's drawer cabinet)
    gift: 'decor:bird-bath', giftSay: 'A stone bath for the birds. They like a polished thing as much as I do.',
    done: 'Every polished stone in its drawer, lit up. Shiny. I like it.',
    blurb: 'River pebbles, turned in a tumbler until what was hidden inside them shows.',
    ids: () => P1_TUMBLE.map(r => r.id),
    nameOf: id => { const r = p1TumbleRow(id); return r ? r.name : 'A polished stone'; },
    svg: (id, px) => p1StoneSvg(id, px),
    fact: id => p1Fact('t', id) || ((p1TumbleRow(id) || {}).line || ''),
  });
}

/* ---------- displays at home: what each kind holds (by the piece's fk) ---------- */
// take: which item kinds fit (fish, bug, fos, cur, sh, ts); n: how many; gravel: beach things in a tank's gravel; auto: it fills itself
const P1_HOME = Object.freeze({
  tank: Object.freeze({ take: Object.freeze(['fish']), gravel: Object.freeze(['sh']), words: 'Put a fish in', look: 'Look in the tank' }),
  terrarium: Object.freeze({ take: Object.freeze(['bug']), words: 'Put a bug in', look: 'Look in the terrarium' }),
  cabinet: Object.freeze({ take: Object.freeze(['fos', 'cur', 'sh', 'ts']), words: 'Put something on show', look: 'Look in the cabinet' }),
  curios: Object.freeze({ take: Object.freeze(['cur', 'sh', 'ts', 'fos']), words: 'Put something on the shelf', look: 'Look at the shelf' }),
  trophy: Object.freeze({ take: Object.freeze([]), auto: 'heaviest', words: '', look: 'Look at the trophies' }),
});
// how many each piece holds (the piece's own size): fish, then beach things in its gravel
const P1_HOME_HOLD = Object.freeze({ 'hf-fish-bowl': [1, 0], 'hf-tank-long': [4, 3], 'hf-tank-wall': [8, 4], 'hf-terrarium': [3, 0], 'hf-glass-cabinet': [8, 0], 'hf-curio-shelf': [4, 0], 'hf-trophy-wall': [3, 0] });

/* ---------- villagers at a display (housewarmings; the folk lane's "have them round" may ask too) ---------- */
const P1_DISPLAY_LINES = Object.freeze({
  pip: Object.freeze({ tank: 'Is that my perch? It is not my perch. It looks like my perch.', terrarium: 'Quince would know what that one is. I just like its legs.', cabinet: 'Bones and shells. You are turning into Tam.', curios: 'You keep a tidy shelf. Bramble would weep.', trophy: 'That one’s a whopper. Did it fight? Tell me it fought.' }),
  tam: Object.freeze({ cabinet: 'Good bones. Well dusted. I approve.', curios: 'That came out of the ground. You can always tell.', tank: 'Fish. Wet. Not for me.', terrarium: 'Beetles. Diggers, some of them. Respect.', trophy: 'Heavy. Heavier than me, that one.' }),
  quince: Object.freeze({ terrarium: 'Oh, look at it! You give it a leaf now and then, don’t you?', tank: 'They look happy. Fish do look happy, don’t they, if you let them.', cabinet: 'So many lovely old things. It smells of the sea in here.', curios: 'A little shelf of stories. I like that.', trophy: 'Goodness. I would have let that one go.' }),
  bramble: Object.freeze({ curios: 'Labelled? No? I shall bring you labels.', cabinet: 'A proper cabinet. Glass kept clean. Good.', tank: 'The water wants changing on a Tuesday. Write it down.', terrarium: 'Keep the lid on. I speak from experience.', trophy: 'Weighed on a fair scale, I hope.' }),
  thistle: Object.freeze({ cabinet: 'Shells! You have been down at the tide line, haven’t you, dear.', tank: 'A frog would be happy in there. Just saying.', curios: 'What a shelf. I could look at it all day.', terrarium: 'Snails make lovely company. Very quiet.', trophy: 'That would make a soup for the whole vale.' }),
  wick: Object.freeze({ trophy: 'Mm. A fine fish. I caught a bigger one in my dreams.', tank: 'They swim in circles. So do I, some nights.', terrarium: 'A moth? No? Pity.', cabinet: 'Old things. Older than the stars? No. Nothing is.', curios: 'Each one fell out of somebody’s pocket. Think of that.' }),
  angler: Object.freeze({ trophy: 'Now that is a fish. Mind you, I had one twice that.', tank: 'Feed them little and often. Like me.' }),
});
/** What a villager says at a display of a kind ('' when nothing). Pure: anyone may ask. */
function gardenP1DisplayLine(who, fk) { const t = P1_DISPLAY_LINES[who]; return (t && t[fk]) || ''; }

/* ---------- today's odd thing ---------- */
/* the hosts: KINDS of thing (GARDEN_KINDS) and terrain, never places. `on`: where on its drawn picture it rests (crown: up in its leaves;
   roof: on its ridge; bowl: in the water; seat: on the seat; rim: on the rim; top: on its top; deck: in the boat; edge: half in the water;
   ground: on open grass or sand). `kinds`: the kinds (or 'tree' for any painted trunk) it can be found on. `hint`: the riddle's second line. */
const P1_ODD_HOST = Object.freeze({
  crown: Object.freeze({ kinds: Object.freeze(['tree']), where: 'up a tree', hint: 'Look up into the trees.' }),
  roof: Object.freeze({ kinds: Object.freeze(['home']), where: 'up on a roof', hint: 'Look along the rooftops.' }),
  bowl: Object.freeze({ kinds: Object.freeze(['bath']), where: 'in the birds’ bath', hint: 'Look where the birds wash.' }),
  seat: Object.freeze({ kinds: Object.freeze(['bench', 'seat', 'chair']), where: 'sitting on a seat', hint: 'Look where people sit and rest.' }),
  rim: Object.freeze({ kinds: Object.freeze(['well', 'garden-well', 'village-well']), where: 'on a well', hint: 'Look by a well.' }),
  top: Object.freeze({ kinds: Object.freeze(['signpost', 'lamp', 'post', 'notice-board', 'milestone']), where: 'on top of a post', hint: 'Look up at the signs, posts and lamps.' }),
  deck: Object.freeze({ kinds: Object.freeze(['boat']), where: 'in a boat', hint: 'Look in the boats.' }),
  edge: Object.freeze({ kinds: Object.freeze(['water-edge']), where: 'at the water’s edge', hint: 'Look along the water’s edge.' }),
  ground: Object.freeze({ kinds: Object.freeze(['open-grass', 'sand']), where: 'out in the open', hint: 'Look out on the open grass and sand.' }),
});
/* the objects: what it is (`a`: with its article), where it belongs (for the riddle), the hosts it can be on, what it does when you find it
   (`act`: hop, pour, fly, spin, sneeze, pop, wobble, splash, roll, ring, puff, unfold), and what happens, in words */
const _p1o = (id, a, belongs, hosts, act, line) => Object.freeze({ id, a, belongs, hosts: Object.freeze(hosts), act, line });
const P1_ODD_OBJ = Object.freeze([
  _p1o('teacup', 'a teacup', 'Something from the tea table', ['crown', 'roof', 'top', 'seat', 'rim', 'edge'], 'pour', 'You tip it up. Out pours a very small, very surprised frog, who hops off without a word.'),
  _p1o('boot', 'an old boot', 'Something you wear on your feet', ['roof', 'crown', 'top', 'bowl', 'deck', 'rim'], 'hop', 'The boot hops, twice, then hops away down the lane all by itself. Something must live in it.'),
  _p1o('fish', 'a fish', 'Something that belongs in water', ['bowl', 'roof', 'crown', 'seat', 'top', 'ground'], 'splash', 'It flips, it flops, it flies in a silver arc and lands in the nearest water with a splash. Show-off.'),
  _p1o('hat', 'a straw hat', 'Something that belongs on a head', ['top', 'crown', 'roof', 'bowl', 'seat', 'edge'], 'spin', 'You lift it. A gust takes it, spins it round three times, and drops it on your head. It suits you.'),
  _p1o('kettle', 'a kettle', 'Something that belongs on a stove', ['seat', 'crown', 'roof', 'rim', 'edge', 'deck'], 'puff', 'It is still warm. It gives a little whistle and a puff of steam, then goes quiet, very pleased with itself.'),
  _p1o('duck', 'a rubber duck', 'Something that belongs in a bath', ['rim', 'crown', 'roof', 'top', 'seat', 'ground'], 'pop', 'You squeeze it. It squeaks, and a real duck somewhere answers, offended.'),
  _p1o('umbrella', 'an umbrella', 'Something for rainy days', ['crown', 'roof', 'top', 'edge', 'deck', 'ground'], 'unfold', 'It opens with a whump and floats up and away over the hedges like a dandelion seed.'),
  _p1o('sock', 'a striped sock', 'Something that belongs on a washing line', ['crown', 'top', 'bowl', 'roof', 'seat', 'rim'], 'wobble', 'It wiggles. A mouse looks out of it, looks at you, and goes back in. You leave it be.'),
  _p1o('pie', 'a pie', 'Something that belongs on a windowsill', ['roof', 'seat', 'crown', 'rim', 'top', 'deck'], 'puff', 'A puff of warm steam. It smells of apples and cinnamon. Someone will be looking for this.'),
  _p1o('clock', 'an alarm clock', 'Something that belongs by a bed', ['crown', 'roof', 'seat', 'top', 'bowl', 'edge'], 'ring', 'It goes off! Ringing and rattling, it jumps about until you find the button. A crow laughs at you.'),
  _p1o('watering-can', 'a watering can', 'Something that belongs in a shed', ['roof', 'crown', 'top', 'deck', 'seat', 'ground'], 'pour', 'You tip it. It pours out a rainbow of water and a single goldfish, who looks at you and sighs.'),
  _p1o('scarf', 'a long scarf', 'Something for a cold neck', ['crown', 'top', 'roof', 'rim', 'seat', 'edge'], 'unfold', 'You pull it, and pull it, and pull it. It is much longer than it looked. The end of it waves goodbye.'),
  _p1o('pumpkin', 'a pumpkin', 'Something that belongs in a vegetable bed', ['roof', 'crown', 'seat', 'rim', 'deck', 'bowl'], 'roll', 'It rolls off, bumps along the path and stops by a hedge, looking as if it had always been there.'),
  _p1o('spoon', 'a big wooden spoon', 'Something that belongs in a soup pot', ['crown', 'top', 'bowl', 'roof', 'edge', 'seat'], 'spin', 'It spins like a weathervane and points, very firmly, at the nearest kitchen.'),
  _p1o('lantern', 'a paper lantern', 'Something that belongs at a party', ['crown', 'top', 'roof', 'bowl', 'deck', 'rim'], 'fly', 'It glows for a moment, then lifts off gently and drifts up into the sky like a tiny moon.'),
  _p1o('bucket', 'a bucket', 'Something that belongs by a well', ['crown', 'roof', 'top', 'seat', 'deck', 'ground'], 'splash', 'It is full of water. It wobbles, tips, and gives you a gentle splash on the boots.'),
  _p1o('book', 'a library book', 'Something that belongs on a shelf', ['crown', 'roof', 'seat', 'rim', 'top', 'edge'], 'unfold', 'It falls open at a page about birds. Two pages flutter out and fly off as sparrows.'),
  _p1o('cake', 'a slice of cake', 'Something that belongs on a plate', ['crown', 'top', 'roof', 'rim', 'seat', 'deck'], 'pop', 'A blackbird pops out from behind it with crumbs on its beak, looks guilty, and flies off.'),
  _p1o('carrot', 'a carrot', 'Something that belongs in the ground', ['crown', 'roof', 'top', 'bowl', 'seat', 'edge'], 'hop', 'You pick it up. A rabbit hops out of nowhere, takes it politely, and hops back to nowhere.'),
  _p1o('bell', 'a hand bell', 'Something that belongs at the school door', ['crown', 'roof', 'top', 'rim', 'deck', 'seat'], 'ring', 'Ding! Every bird in the tree goes quiet, then they all sing at once, as if you started a race.'),
  _p1o('mitten', 'a red mitten', 'Something that keeps a hand warm', ['top', 'crown', 'rim', 'roof', 'bowl', 'seat'], 'wobble', 'It waves at you. A small hedgehog is asleep inside. You put it back gently.'),
  _p1o('anchor', 'a little anchor', 'Something that belongs at sea', ['crown', 'roof', 'seat', 'bowl', 'ground', 'top'], 'roll', 'It clanks, rolls over and lies there looking very heavy for something so small.'),
  _p1o('egg', 'a big speckled egg', 'Something that belongs in a nest', ['top', 'roof', 'seat', 'rim', 'bowl', 'deck'], 'pop', 'It wobbles, cracks, and out pops... a wooden duck. Somebody’s idea of a joke.'),
  _p1o('cheese', 'a round of cheese', 'Something that belongs in a larder', ['crown', 'roof', 'top', 'seat', 'deck', 'edge'], 'roll', 'It rolls away down the slope at a great pace, with three mice running after it.'),
  _p1o('trumpet', 'a tin trumpet', 'Something that belongs in a band', ['crown', 'roof', 'top', 'seat', 'rim', 'deck'], 'sneeze', 'You blow it. It makes a noise like a sneeze, and a cow somewhere says bless you.'),
  _p1o('kite', 'a kite', 'Something for a windy hill', ['crown', 'roof', 'top', 'edge', 'ground', 'deck'], 'fly', 'You free its string. It leaps up, loops the loop and sails away over the vale.'),
  _p1o('candle', 'a candle in a holder', 'Something that belongs on a table', ['crown', 'top', 'roof', 'rim', 'seat', 'bowl'], 'puff', 'Its flame flickers, bows to you, and goes out with a tiny puff, as if it said goodnight.'),
  _p1o('jam', 'a jar of jam', 'Something that belongs in a cupboard', ['crown', 'roof', 'top', 'rim', 'seat', 'edge'], 'wobble', 'A bee is stuck to the lid, very happily. You set it free. It does not thank you.'),
  _p1o('ball', 'a red ball', 'Something that belongs in a game', ['crown', 'roof', 'top', 'bowl', 'deck', 'rim'], 'hop', 'Boing. It bounces, and bounces, and bounces away out of sight. Somewhere a dog barks with joy.'),
  _p1o('crown', 'a paper crown', 'Something from a party cracker', ['top', 'crown', 'rim', 'roof', 'bowl', 'seat'], 'spin', 'It spins in the breeze and sits itself on your head at a slant. You are the queen of the vale for a minute.'),
]);
/* the rows: each object on each host it fits (about 150 of them), each with its riddle */
const P1_ODD = Object.freeze((() => {
  const out = [];
  for (const O of P1_ODD_OBJ) for (const h of O.hosts) { const H = P1_ODD_HOST[h]; if (!H) continue; out.push(Object.freeze({ id: O.id + '@' + h, obj: O.id, on: h, riddle: `${O.belongs} is ${H.where} today.`, hint: H.hint, act: O.act, line: O.line })); }
  return out;
})());
const _P1_ODD_OBJ_BY = new Map(P1_ODD_OBJ.map(o => [o.id, o]));
function p1OddObj(id) { return _P1_ODD_OBJ_BY.get(String(id || '')) || null; }
function p1OddRow(i) { const n = Math.floor(Number(i)); return Number.isInteger(n) && n >= 0 && n < P1_ODD.length ? P1_ODD[n] : null; }
/** Today's odd thing for a garden: the index of a row, the same on every screen for the same seed and day. `fits(row)` says whether this
 *  garden has a host for it (its kinds exist in the open land): the first that fits from a seeded start. -1 when nothing fits. */
function p1OddPick(seed, dayNum, fits) {
  let h = 2166136261; for (const ch of 'p1odd|' + seed + '|' + dayNum) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const n = P1_ODD.length;
  for (let k = 0; k < n; k++) { const i = (h + k * 37) % n; if (!fits || fits(P1_ODD[i])) return i; }
  return -1;
}

/* ---------- what friends may see: the snapshot's `p1` ---------- */
const _P1_ID = /^[A-Za-z0-9_-]{1,64}$/;
function _p1Int(v, lo, hi) { return Number.isInteger(v) && v >= lo && v <= hi; }
/** The same bounds as GARDEN_SCHEMA's `p1` (lib/friends/garden.mjs). A row that does not fit is dropped, never the field. null when empty. */
function gardenP1Clean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  let cols = 96, rows = 96; try { if (typeof GARDEN_WORLD !== 'undefined' && GARDEN_WORLD) { cols = GARDEN_WORLD.cols || cols; rows = GARDEN_WORLD.rows || rows; } } catch (e) { /* the defaults */ }
  const X = v => _p1Int(v, 0, cols - 1), Y = v => _p1Int(v, 0, rows - 1), out = { v: 1 };
  let any = false;
  const od = raw.od; if (Array.isArray(od) && _p1Int(od[0], 0, 99999) && _p1Int(od[1], 0, 255) && _p1Int(od[2], 0, cols * 10) && _p1Int(od[3], 0, rows * 10) && _p1Int(od[4], 0, 255) && _p1Int(od[5], 0, 1)) { out.od = od.slice(0, 6); any = true; }
  const ds = raw.ds; if (Array.isArray(ds) && _p1Int(ds[0], 0, 15) && _p1Int(ds[1], 0, 3)) { out.ds = ds.slice(0, 2); any = true; }
  if (Array.isArray(raw.dc)) { const l = []; for (const r of raw.dc.slice(0, 48)) if (Array.isArray(r) && typeof r[0] === 'string' && _P1_ID.test(r[0]) && ['f', 'b', 'o', 'c', 's', 't'].includes(r[1]) && typeof r[2] === 'string' && _P1_ID.test(r[2]) && _p1Int(r[3], 0, 999) && _p1Int(r[4], 0, 3) && typeof r[5] === 'string' && _P1_ID.test(r[5]) && _p1Int(r[6], 0, 1e7)) l.push(r.slice(0, 7)); if (l.length) { out.dc = l; any = true; } }
  if (Array.isArray(raw.tb)) { const l = []; for (const r of raw.tb.slice(0, 4)) if (Array.isArray(r) && X(r[0]) && Y(r[1]) && _p1Int(r[2], 0, 2) && _p1Int(r[3], 0, 6) && _p1Int(r[4], 0, 99999) && _p1Int(r[5], 0, 1)) l.push(r.slice(0, 6)); if (l.length) { out.tb = l; any = true; } }
  if (Array.isArray(raw.ch)) { const l = []; for (const r of raw.ch.slice(0, 8)) if (Array.isArray(r) && X(r[0]) && Y(r[1]) && typeof r[2] === 'string' && /^[0-9a-z]{0,6}$/.test(r[2])) l.push(r.slice(0, 3)); if (l.length) { out.ch = l; any = true; } }
  if (_p1Int(raw.wn, 0, 3)) { out.wn = raw.wn; any = true; }
  if (Array.isArray(raw.wb)) { const l = []; for (const r of raw.wb.slice(0, 2)) if (Array.isArray(r) && X(r[0]) && Y(r[1]) && _p1Int(r[2], 0, 7) && _p1Int(r[3], 0, 7) && _p1Int(r[4], 0, 7)) l.push(r.slice(0, 5)); if (l.length) { out.wb = l; any = true; } }
  if (Array.isArray(raw.lt)) { const l = []; for (const r of raw.lt.slice(0, 3)) if (Array.isArray(r) && typeof r[0] === 'string' && _P1_ID.test(r[0]) && _p1Int(r[1], 0, 99999) && _p1Int(r[2], 0, 31) && _p1Int(r[3], 0, 999) && _p1Int(r[4], 0, 999) && _p1Int(r[5], 0, 999) && _p1Int(r[6], 0, 999)) l.push(r.slice(0, 7)); if (l.length) { out.lt = l; any = true; } }
  return any ? out : null;
}
