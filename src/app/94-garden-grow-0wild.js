/* ============================================================
   GROW SOMETHING NEW, wild ground (FUN-ROADMAP Phase 5, G2 "Wild ground"): the tables. PURE: plain data and pure functions, no page,
   no clock, no state. Sorts after 94-garden-grow-0rules.js (the hues, honey and the snapshot cleaner, which already knows G2's rows:
   md patches, sb swap-box packets, gh homes with a guest) and before every file that reads it.
     GROW_MEADOW     wildflower patches from thrown seed: which seeds like rough grass, sizes, stages, spreading, mowing, wild corners
     GROW_SWAP       the seed swap box: how many packets show, swaps a day, how long a packet stays, who leaves packets
     GROW_SWAP_NOTES the six notes you can tie to a packet you leave (ids as GROW_SWAP_NOTE_IDS in 0rules, so a friend's copy is clean)
     GROW_SWAP_FOLK  a line in each villager's own hand for the packets they leave
     GROW_SWAP_STORY ten small notes from the villager who minds the post, one every ten swaps (never the main story)
     GROW_HOMES      homes by what a decoration IS (its effect and who it says it attracts): who moves in, where their door is, drawn
                     relative to the decoration's own painted foot (rule 17: any bird box, any hedgehog house, any layout)
     GROW_GUESTS     the guests: their seasons, the hours they are about, a nest year, a winter sleep, babies
     gardenGrowSowable(def)   does this seed like rough grass (a wildflower patch)?
     gardenGrowPatchStage(p, o)   a patch's stage from its record and the time: 0 sown, 1 sprouting, 2 in leaf, 3 in bloom; and its look
   ============================================================ */
const GROW_MEADOW = Object.freeze({
  // the seeds that like rough grass (and any wildflower of the catalogue that is not found-only, rare or a fern)
  sow: Object.freeze(['poppy', 'cornflower', 'oxeye-daisy', 'cowslip', 'buttercup', 'red-campion', 'cow-parsley', 'harebell', 'clover', 'foxglove', 'primrose', 'chamomile', 'meadow-grass', 'cosmos', 'marigold', 'forget-me-not', 'daisy', 'bluebell', 'thistle']),
  notForms: Object.freeze(['fern', 'orchid-spike']),
  r0: 15, rMax: 30, grow: 2, join: 12, kinds: 3, max: 40, selfMax: 8,   // tenths of a cell: a throw lands three cells across; a throw within 1.2 cells of a patch's middle joins it
  days: Object.freeze([2, 4, 7]),          // sown -> sprouting -> in leaf -> in bloom (days since sown; rain after sowing wakes it at once)
  mowDays: 14, posyN: 3,
  spread: 0.6,                             // once a week, the chance a patch in bloom grows a ring wider
  corner: Object.freeze({ far: 6, tries: 90, r: 14, kinds: Object.freeze({ spring: Object.freeze(['cowslip', 'meadow-grass']), summer: Object.freeze(['poppy', 'meadow-grass']), autumn: Object.freeze(['meadow-grass', 'oxeye-daisy']), winter: Object.freeze(['poppy', 'meadow-grass']) }) }),
  xp: Object.freeze({ sow: 1, bloom: 5, mow: 1, corner: 3, posy: 1 }),
  view: 1.6,                               // patches within this many screens of you are drawn
});
const _GROW_SOW = new Set(GROW_MEADOW.sow);
function gardenGrowSowable(def) {
  if (!def || def.special || (def.unlock && def.unlock.find) || (def.fp || 1) !== 1) return false;
  if (_GROW_SOW.has(def.id)) return true;
  return def.cat === 'wild' && !['rare', 'epic', 'legendary'].includes(def.rarity) && !GROW_MEADOW.notForms.includes((def.look || {}).form);
}
/** A patch now: { st: 0 sown | 1 sprouting | 2 in leaf | 3 in bloom, look: 'sown'|'sprout'|'leaf'|'bloom'|'seed'|'rest', days }.
 *  o: { now, season, rainLast, inSeason(plantId) }. A patch in bloom keeps blooming while most of its kinds are in season. */
function gardenGrowPatchStage(p, o) {
  const D = GROW_MEADOW.days, t = Number(p && p.t) || 0, now = Number(o && o.now) || 0, days = Math.max(0, (now - t) / 86400000);
  const woke = !!(o && o.rainLast && o.rainLast > t + 3600000);
  const season = (o && o.season) || 'summer';
  let st = days < D[0] && !woke ? 0 : days < D[1] ? 1 : days < D[2] ? 2 : 3;
  if (st < 3) { const look = st === 0 ? 'sown' : st === 1 ? 'sprout' : 'leaf'; return { st, look: season === 'winter' && st > 0 ? 'rest' : look, days }; }
  const kinds = Array.isArray(p.k) ? p.k : [];
  const blooming = kinds.filter(id => o && typeof o.inSeason === 'function' ? o.inSeason(id) : true).length;
  if (blooming * 2 >= kinds.length && season !== 'winter') return { st: 3, look: 'bloom', days };
  return { st: 2, look: season === 'winter' ? 'rest' : season === 'autumn' ? 'seed' : 'leaf', days };
}

/* ---------- the seed swap box ---------- */
const GROW_SWAP = Object.freeze({
  show: 6, perDay: 3, keepDays: 7, mystery: 0.12, aster: 0.34, friends: 3, storyEvery: 10, max: 40,
  // the mystery packets' seeds: uncommon and rare things that do not come in the shop's first rows
  mysteryPool: Object.freeze(['bee-orchid', 'harebell', 'foxglove', 'bluebell', 'chamomile', 'cowslip', 'snowdrop', 'sweet-pea', 'peony', 'iris', 'allium', 'hellebore', 'camellia']),
  xp: Object.freeze({ swap: 1, myst: 5 }),
});
const GROW_SWAP_NOTES = Object.freeze([
  Object.freeze({ id: 'well', text: 'Grew well for me.' }),
  Object.freeze({ id: 'bees', text: 'The bees loved these.' }),
  Object.freeze({ id: 'water', text: 'Plant by water.' }),
  Object.freeze({ id: 'shade', text: 'Happy in a bit of shade.' }),
  Object.freeze({ id: 'sun', text: 'Give them all the sun you have.' }),
  Object.freeze({ id: 'luck', text: 'Good luck with these!' }),
]);
const _GROW_NOTE = new Map(GROW_SWAP_NOTES.map(n => [n.id, n]));
function gardenGrowSwapNote(id) { return _GROW_NOTE.get(String(id || '')) || GROW_SWAP_NOTES[0]; }
/* A villager's packet note: three lines each, the packet's own words filled in ({p} the flower). Signed in their own hand. */
const GROW_SWAP_FOLK = Object.freeze({
  pip: Object.freeze({ sign: 'Pip', lines: Object.freeze(['Grew these by the Mere. They lean towards the water, like me.', 'Found a pocket of {p} seed in my other coat. Have it.', 'The ducks wanted these. The ducks cannot have everything.']) }),
  thistle: Object.freeze({ sign: 'T.', lines: Object.freeze(['{p}, from the edge of the wood. Sow them where you can see them from a window.', 'Mind they get a drink the first week. After that they mind themselves.', 'Gathered at dusk, which is the proper time.']) }),
  quince: Object.freeze({ sign: 'Q.', lines: Object.freeze(['The bees went mad for these. Grew them by the hives.', 'Plant a lot of them. One is a flower. Twenty is a decision.', '{p}. Good for bees, good for you.']) }),
  tam: Object.freeze({ sign: 'Tam', lines: Object.freeze(['Saved these. Did not need them. Now you have them.', 'They came up by the stones on their own. Ask them how.', 'Dig it in, step back. That is all of it.']) }),
  bramble: Object.freeze({ sign: 'B.', lines: Object.freeze(['From the mill bank. Hardy. Like most things that live by a mill.', 'Took these off a seed head that was asking for it.', 'If they do not come up, it was the weather. It is always the weather.']) }),
  wick: Object.freeze({ sign: 'W.', lines: Object.freeze(['From up on the fells. They know about wind.', 'Seen from above, a field of {p} looks like a good idea. It is.', 'Collected at night. Do not ask me why I was out.']) }),
  hollin: Object.freeze({ sign: 'H.', lines: Object.freeze(['From the far side of the wood, where nobody goes.', 'They were growing by the old gate. I thought you should have some.', 'I have more than I need. That is not usually true of me.']) }),
  perpetua: Object.freeze({ sign: 'P.', lines: Object.freeze(['Grew this by the pond, the bees went mad. P.', 'Sorted, labelled and left at precisely the right time.', 'These were posted to nobody. I have redirected them to you.']) }),
  angler: Object.freeze({ sign: 'the old angler', lines: Object.freeze(['Off the cliff path. Salt does them no harm.', 'Kept these dry in a tobacco tin forty years. Probably fine.', 'My wife grew {p}. I still do, a bit.']) }),
  aster: Object.freeze({ sign: 'Aster', lines: Object.freeze(['Left on my way through. Seed courier, at your service.', 'From three valleys over. They travel well.', 'One for the box, from my bag. I will be back this way.']) }),
});
/* The minder's notes (the villager whose home is the post box, by the folk table's own data): one small thing about herself every ten swaps. */
const GROW_SWAP_STORY = Object.freeze([
  'I sort the post by the weight of it. Love letters are lighter than you would think.',
  'I was not always a post box sort of snail. Once I wanted to see the sea. I have seen it now. It is very large and very wet.',
  'Every packet that goes through this box, I read the label. Only the label. I have standards.',
  'My grandmother kept this box before me. She said the trick is to be slow on purpose.',
  'I keep a list of every flower that ever came up from this box. It is a long list. I am proud of it.',
  'On wet mornings I sit under the box’s lid and listen to the rain on it. It sounds like applause.',
  'Somebody once left a single acorn in here. No note. It is an oak now, by the lane. I like to think it remembers.',
  'I have never once been late with the post. Early is a different matter, and nobody complains about early.',
  'You leave good notes. I can tell a lot about a person from a seed packet.',
  'That is ten notes. I have said more to you than to anyone in years. Keep swapping. P.',
]);

/* ---------- guests who move in ----------
   A home is any decoration whose effect is listed here (and, for the effects other things share, one that says it attracts a guest of
   that home or keeps the habitat named): every bird box, bug hotel, hedgehog house, leaf pile, log pile and bat box, on any layout.
   door: where a guest shows, from the decoration's painted foot: u a share of its drawn width from the middle, up px above the foot,
   dy cells in front of it. */
const GROW_HOMES = Object.freeze([
  Object.freeze({ effect: 'birds', attracts: Object.freeze(['blue-tit', 'wren']), name: 'bird box', guests: Object.freeze(['blue-tit', 'wren']), door: Object.freeze({ u: 0, up: 45, dy: 0.04 }) }),
  Object.freeze({ effect: 'bugs', name: 'bug hotel', guests: Object.freeze(['mason-bee', 'ladybird']), door: Object.freeze({ u: 0.1, up: 26, dy: 0.06 }) }),
  Object.freeze({ effect: 'hedgehog', name: 'hedgehog house', guests: Object.freeze(['hedgehog']), door: Object.freeze({ u: 0, up: 0, dy: 0.18 }) }),
  Object.freeze({ effect: 'habitat', what: 'stag', name: 'log pile', guests: Object.freeze(['stag-beetle']), door: Object.freeze({ u: 0.18, up: 3, dy: 0.1 }) }),
  Object.freeze({ effect: 'bats', name: 'bat box', guests: Object.freeze(['pipistrelle']), door: Object.freeze({ u: 0, up: 62, dy: 0.04 }) }),
]);
/* when: seasons and hours they are about; cycle: 'nest' (a spring of building, eggs, chicks and a first flight), 'sleep' (asleep in
   the cold months: months, 1 January), 'babies' (young in a line behind her, the first weeks of summer, at night). creature: the life
   kit's row that draws it (94-garden-life-1creatures.js), or art of its own. */
const GROW_GUESTS = Object.freeze({
  'blue-tit': Object.freeze({ name: 'blue tits', one: 'a blue tit', seasons: Object.freeze(['spring', 'summer', 'autumn', 'winter']), tod: Object.freeze(['dawn', 'day']), cycle: 'nest', creature: 'blue-tit', moved: 'A pair of blue tits have moved into your bird box.' }),
  wren: Object.freeze({ name: 'a wren', one: 'a wren', seasons: Object.freeze(['winter']), tod: Object.freeze(['dawn', 'day', 'dusk', 'night']), creature: 'wren', moved: 'A wren has taken your bird box for the winter. She roosts in it at night.' }),
  'mason-bee': Object.freeze({ name: 'mason bees', one: 'a mason bee', seasons: Object.freeze(['spring', 'summer']), tod: Object.freeze(['day']), creature: 'mason-bee', moved: 'Mason bees have moved into your bug hotel. They seal each room with mud.' }),
  ladybird: Object.freeze({ name: 'ladybirds', one: 'a ladybird', seasons: Object.freeze(['autumn', 'winter']), tod: Object.freeze(['dawn', 'day', 'dusk', 'night']), creature: 'ladybird', sleep: true, moved: 'Ladybirds are tucking themselves into the stems of your bug hotel for the winter.' }),
  hedgehog: Object.freeze({ name: 'a hedgehog', one: 'a hedgehog', seasons: Object.freeze(['spring', 'summer', 'autumn', 'winter']), tod: Object.freeze(['dusk', 'night']), cycle: 'sleep', months: Object.freeze([12, 1, 2]), babies: true, creature: 'hedgehog', moved: 'A hedgehog has moved in. She snuffles out after dark.' }),
  'stag-beetle': Object.freeze({ name: 'a stag beetle', one: 'a stag beetle', seasons: Object.freeze(['summer']), tod: Object.freeze(['dusk']), creature: 'stag-beetle', moved: 'A stag beetle lives in your log pile. Look on summer evenings.' }),
  pipistrelle: Object.freeze({ name: 'a pipistrelle', one: 'a pipistrelle', seasons: Object.freeze(['spring', 'summer', 'autumn', 'winter']), tod: Object.freeze(['dusk', 'night']), cycle: 'sleep', months: Object.freeze([11, 12, 1, 2, 3]), creature: 'bat', moved: 'A pipistrelle has moved into your bat box. Watch for her at dusk.' }),
});
/* The nest year (days from the start of the season or the day they moved in, whichever is later). */
const GROW_NEST = Object.freeze({ build: 0, eggs: 10, chicks: 24, fledge: 39, done: 40, babies: 21 });
const GROW_HOMES_XP = Object.freeze({ moved: 5, peep: 1, fledged: 10, hoglets: 5 });
/** The home row for a decoration definition (by what it is, never where), or null. */
function gardenGrowHomeOf(def) {
  const e = def && def.effect && def.effect.kind; if (!e) return null;
  for (const h of GROW_HOMES) {
    if (h.effect !== e) continue;
    if (h.attracts && !(Array.isArray(def.attracts) && def.attracts.some(a => h.attracts.includes(a)))) continue;
    if (h.what && !(Array.isArray(def.effect.what) && def.effect.what.includes(h.what))) continue;
    return h;
  }
  return null;
}
