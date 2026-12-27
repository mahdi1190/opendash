/* ============================================================
   GROW SOMETHING NEW (FUN-ROADMAP Phase 5), the rules. PURE: plain data and pure functions, no page, no clock, no state of its own.
   The page reads it (94-garden-grow-*.js) and so does the friends server (lib/friends/garden.mjs evaluates it beside the catalogue,
   so a friend's snapshot is cleaned by exactly these tables). It names the catalogue's lookups (gardenPlant, GARDEN_WORLD, gsocText)
   only inside functions, guarded with typeof where the server may not have them.

   COLOUR IS A NAMED HUE, NOT A VARIANT. A plant record keeps its 0-7 variant as always; a bred plant also has `xh`, a hue id from
   GROW_HUES, and draws in that hue (the one hook in _gartOpts). Saved gardens and the snapshot's plant rows are unchanged.
     GROW_HUES               the named hues: { id, name, c, fam, need: 'mix' | 'surprise' | 'two', hint }
     gardenGrowMix(a, b, o)  the hue two parents give (hue ids or colours): their colours averaged in a perceptual space and snapped to
                             the nearest mixing hue that is neither parent. o.rnd: a seeded random (then now and then a surprise);
                             o.friend: one parent is a friend's pollen (then sometimes a hue only two vales make). null: no new colour
     gardenGrowChart(id)     the new colours a kind of flower can have: [{ id, from: 'mix' | 'surprise' | 'two', hint }]
     gardenGrowCrossable(def) can the bees mix this kind (flowers, wildflowers, pond and exotic blooms of one cell; not found-only,
                             legendary, glowing or many-coloured ones)
   HONEY OF THE PLACE. What blooms within a hive's reach is tallied by source (GROW_FORAGE says which plant, land, landform or tree
   gives which); gardenGrowHoneyOf(tally) names the honey: one source at 60 % or more, else the top two ('blossom-wild'). Items are
   'honey:<id>'; the old plain 'honey' stays valid as Garden honey.
   FRIENDS. The snapshot field `gw` (gardenGrowClean, the same bounds as GARDEN_SCHEMA's `gw` in lib/friends/garden.mjs): the whole
   schema for every step of Phase 5 is here, so a friend on this build accepts what later steps add. gardenGrowSnapTrim makes room.
   ============================================================ */
function _growHue(id, name, c, fam, need, hint) { return Object.freeze({ id, name, c, fam: Object.freeze(fam), need, hint }); }
const GROW_HUES = Object.freeze([
  // warm
  _growHue('scarlet', 'Scarlet', '#d8302a', ['warm', 'bright'], 'mix', 'two warm reds'),
  _growHue('flame', 'Flame', '#e85a1a', ['warm', 'bright'], 'mix', 'red and orange together'),
  _growHue('coral', 'Coral', '#f2715c', ['warm', 'soft'], 'mix', 'a red and something pale'),
  _growHue('amber', 'Amber', '#e88a1a', ['warm', 'bright'], 'mix', 'orange and gold'),
  _growHue('apricot', 'Apricot', '#f5a66c', ['warm', 'soft'], 'mix', 'orange and cream'),
  _growHue('gold', 'Gold', '#f2c030', ['warm', 'bright'], 'mix', 'a deep yellow'),
  _growHue('butter', 'Butter', '#f6dc6a', ['warm', 'pale'], 'mix', 'yellow and white'),
  _growHue('peach', 'Peach', '#f8c8a4', ['warm', 'pale'], 'mix', 'warm and pale together'),
  // reds and pinks
  _growHue('crimson', 'Crimson', '#a81c3a', ['warm', 'dark'], 'mix', 'a red and a dark one'),
  _growHue('raspberry', 'Raspberry', '#c8345e', ['warm', 'bright'], 'mix', 'red and pink'),
  _growHue('rose', 'Rose', '#e8608a', ['warm', 'soft'], 'mix', 'pink and red'),
  _growHue('candy', 'Candy', '#f48cb8', ['warm', 'bright'], 'mix', 'a pink and a pale one'),
  _growHue('blush', 'Blush', '#f4b8c6', ['warm', 'pale'], 'mix', 'warm and pale together'),
  // cold
  _growHue('violet', 'Violet', '#7a4ac8', ['cold', 'bright'], 'mix', 'two cold ones'),
  _growHue('mauve', 'Mauve', '#a87ab8', ['cold', 'soft'], 'mix', 'purple and pink'),
  _growHue('lilac', 'Lilac', '#c2a4ea', ['cold', 'pale'], 'mix', 'purple and white'),
  _growHue('plum', 'Plum', '#5e2a5e', ['cold', 'dark'], 'mix', 'purple and a dark red'),
  _growHue('cornflower', 'Cornflower', '#4a6ae0', ['cold', 'bright'], 'mix', 'a strong blue'),
  _growHue('periwinkle', 'Periwinkle', '#9298e8', ['cold', 'soft'], 'mix', 'blue and lilac'),
  _growHue('sky', 'Sky', '#8cbaf0', ['cold', 'pale'], 'mix', 'blue and white'),
  // pale
  _growHue('snow', 'Snow', '#f8f6f0', ['pale'], 'mix', 'two whites'),
  _growHue('cream', 'Cream', '#f6eed4', ['pale', 'warm'], 'mix', 'white and yellow'),
  _growHue('mist', 'Mist', '#dfe6ee', ['pale', 'cold'], 'mix', 'white and blue'),
  // now and then, out of nowhere
  _growHue('midnight', 'Midnight', '#2a1c3c', ['dark', 'cold'], 'surprise', 'now and then, out of the blue'),
  _growHue('ink', 'Ink', '#22305a', ['dark', 'cold'], 'surprise', 'now and then, from two cold ones'),
  _growHue('wine', 'Wine', '#5e1a30', ['dark', 'warm'], 'surprise', 'now and then, from two warm ones'),
  // only when a friend's pollen is one parent
  _growHue('seaglass', 'Sea-glass', '#7cc8b6', ['cold', 'pale'], 'two', 'only with pollen from a friend’s vale'),
  _growHue('heather', 'Heather', '#9a6a9e', ['cold', 'soft'], 'two', 'only with pollen from a friend’s vale'),
  _growHue('twilight', 'Twilight', '#4c4c8e', ['cold', 'dark'], 'two', 'only with pollen from a friend’s vale'),
  _growHue('dawn', 'Dawn', '#f8ba92', ['warm', 'pale'], 'two', 'only with pollen from a friend’s vale'),
]);
const _GROW_HUE = new Map(GROW_HUES.map(h => [h.id, h]));
function gardenGrowHueDef(id) { return _GROW_HUE.get(String(id || '')) || null; }

/* The crossing night (94-garden-grow-1cross.js). Chances are per pair of neighbouring flowers of one kind, both in bloom, in season
   and watered (rain and sprinklers count) in the last `waterH` hours. A friend's watering counts double; a hive with bees in reach
   helps, no hive at all is other insects; a focus session the day before is a small lift. At most `perNight` buds a garden. */
const GROW_CROSS = Object.freeze({
  cats: Object.freeze(['flower', 'wild', 'water', 'exotic']),
  noForms: Object.freeze(['hosta', 'grass', 'fern', 'reed', 'leafy', 'papyrus', 'flytrap', 'pitcher', 'banana', 'mushroom', 'titan']),
  afterHour: 5, waterH: 30, base: 0.12, friendCap: 2, hive: 1.5, noHive: 0.6, focus: 1.25, focusMin: 25, restDays: 3,
  brushed: 0.6, pollen: 0.18, perNight: 3, surprise: 0.05, twoVale: 0.25, same: 0.25,
  brushR: 6, brushDay: 3, dabMs: 10 * 60000, cutAfter: 0.5, cutGolden: 0.75, pollenDays: 3,
});
/* Bees. A hive is any decoration whose effect is `hive` (a beehive, a straw skep) or a land feature that gives honey. It has bees a
   day after it was put down. Bees are out at dawn and by day, spring to autumn, when it is not raining; they fly `reach` cells. */
const GROW_BEES = Object.freeze({
  reach: 8, readyH: 24, seasons: Object.freeze(['spring', 'summer', 'autumn']), tods: Object.freeze(['dawn', 'day']),
  perHive: 3, max: 8, follow: 3, pollenR: 1.6, pollenHold: 1.5, pollenPerDay: 6, pick: Object.freeze([6, 10]), ringMs: 4000,
});
/* Honey's sources: name (one source: '<name> honey'), word (in a blend: '<Word> and <word> honey'), the seasons it gives, the honey's
   colour, two tasting words, and the beekeeper's word on it. */
function _growSrc(id, name, word, seasons, col, taste, line, hint) { return Object.freeze({ id, name, word, seasons: Object.freeze(seasons), col, taste: Object.freeze(taste), line, hint }); }
const GROW_HONEY = Object.freeze({
  talker: 'quince',   // the villager who keeps bees (her talk and letters come from 94-garden-grow-2bees.js)
  min: 1.5, single: 0.6,
  sources: Object.freeze([
    _growSrc('clover', 'Clover', 'clover', ['spring', 'summer', 'autumn'], '#eab84a', ['light', 'sweet'], 'Clover. Honest stuff. Tastes like a Tuesday.', 'clover and lawn, most of the year'),
    _growSrc('blossom', 'Orchard blossom', 'orchard', ['spring'], '#f0c862', ['light', 'fruity'], 'Blossom honey. Spring in a jar, and it knows it.', 'fruit trees in blossom, in spring'),
    _growSrc('lime', 'Lime', 'lime', ['summer'], '#d8c858', ['fresh', 'minty'], 'Lime trees. The bees go silly for them in July. So do I.', 'lime trees, in summer'),
    _growSrc('heather', 'Heather', 'heather', ['summer', 'autumn'], '#c07a3a', ['deep', 'smoky'], 'Heather honey. It sets like toffee. You have to mean it.', 'the fells, in late summer'),
    _growSrc('lavender', 'Lavender', 'lavender', ['summer'], '#e8bc52', ['floral', 'soft'], 'Lavender. Tastes like a nice afternoon somebody else planned.', 'lavender in bloom'),
    _growSrc('wild', 'Wildflower', 'meadow', ['spring', 'summer'], '#e0a03a', ['bright', 'flowery'], 'Wildflower. A bit of everything, like a good party.', 'a meadow, or a bed of many flowers'),
    _growSrc('bramble', 'Bramble', 'bramble', ['summer'], '#cc8a30', ['rich', 'berry'], 'Bramble honey. Blackberry flowers, before the blackberries. Patience in a jar.', 'woods and brambles, in summer'),
    _growSrc('ivy', 'Ivy', 'ivy', ['autumn'], '#e4cc80', ['thick', 'nutty'], 'Ivy honey. Sets hard as a doorstep. Lovely on toast, if you have a chisel.', 'woods, in autumn'),
    _growSrc('sunflower', 'Sunflower', 'sunflower', ['summer', 'autumn'], '#f4b82a', ['golden', 'buttery'], 'Sunflower. Bright as a brass band. Not subtle.', 'sunflowers'),
    _growSrc('thyme', 'Thyme', 'thyme', ['spring', 'summer', 'autumn'], '#d4a04a', ['herby', 'warm'], 'Thyme honey. Old as the hills. The hills would know.', 'herbs in flower, and rocky ground'),
    _growSrc('watermint', 'Water mint', 'water mint', ['summer'], '#c8b058', ['cool', 'green'], 'Water mint. The bees have been down by the water again.', 'reeds and pond edges, in summer'),
  ]),
});
const _GROW_SRC = new Map(GROW_HONEY.sources.map(s => [s.id, s]));
/* What gives which source. plants: by plant id (a 2-cell plant counts double); cats: by category (flowers and wildflowers are a meadow's
   worth); trees: fruit trees in blossom in spring; land: by the kind of a land section (sampled across the reach); forms: by the
   layout's landform kind; species: a tree the layout names by its species (a plaza's lime); grass: open, unmown grass (clover in the lawn). */
const GROW_FORAGE = Object.freeze({
  plants: Object.freeze({ clover: 'clover', 'four-leaf-clover': 'clover', lavender: 'lavender', sunflower: 'sunflower', 'golden-sunflower': 'sunflower', thyme: 'thyme', rosemary: 'thyme', sage: 'thyme', chives: 'thyme', chamomile: 'thyme',
    'water-mint': 'watermint', bramble: 'bramble', raspberry: 'bramble', blackcurrant: 'bramble', gooseberry: 'bramble', blueberry: 'bramble' }),
  cats: Object.freeze({ flower: 'wild', wild: 'wild', water: 'watermint' }),
  blossom: Object.freeze(['apple', 'pear', 'cherry', 'plum', 'sakura', 'lemon', 'magnolia']),
  land: Object.freeze({ meadow: 'wild', orchard: 'blossom', wood: 'bramble|ivy', dell: 'bramble|ivy', reed: 'watermint', pondedge: 'watermint', rock: 'thyme', herb: 'thyme', green: 'clover', berry: 'bramble' }),
  forms: Object.freeze({ mountain: 'heather' }),
  species: Object.freeze({ lime: 'lime', linden: 'lime', apple: 'blossom', pear: 'blossom', perry: 'blossom', plum: 'blossom', damson: 'blossom', gage: 'blossom', cherry: 'blossom', quince: 'blossom', medlar: 'blossom', crab: 'blossom', pippin: 'blossom', cider: 'blossom' }),
  grass: 'clover',
  w: Object.freeze({ plant: 1, tree: 3, land: 0.5, form: 0.6, species: 2, grass: 0.3 }),
  samples: 64,
});
/* XP for growing things: at most xpDay a day (games keep their own). Coins only by selling, as now. */
const GROW_ECON = Object.freeze({ xpDay: 40, bud: 4, colour: 10, twoVale: 15, honey: 2, newHoney: 8, pollen: 2, sell: 12 });
/* Later steps' ids, so the snapshot cleaner on this build already accepts what they will send (section 8 of the plan). */
const GROW_GUEST_IDS = Object.freeze(['blue-tit', 'wren', 'hedgehog', 'pipistrelle', 'mason-bee', 'ladybird', 'stag-beetle', 'robin']);
const GROW_SWAP_NOTE_IDS = Object.freeze(['well', 'bees', 'water', 'shade', 'sun', 'luck']);
const GROW_JAR_RE = /^(jam|chutney|pickle|cordial|cider|perry|wine|beer|rice-wine|gin|honey)-[a-z0-9-]{1,40}$/;
const GROW_DISH_RE = /^[dhjt]_[a-z0-9-]{1,40}$/;
const GROW_HONEY_RE = /^[a-z]{3,12}(-[a-z]{3,12})?$/;

/* ---------- colours ---------- */
/** A colour as a point in OKLab (a perceptual space: averaging two points there mixes like paint, more or less). */
function _growLab(hex) {
  const s = String(hex || ''), n = /^#[0-9a-f]{6}$/i.test(s) ? parseInt(s.slice(1), 16) : 0x888888;
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const R = lin((n >> 16) / 255), G = lin(((n >> 8) & 255) / 255), B = lin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), q = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * q, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q];
}
const _GROW_LAB = new Map(GROW_HUES.map(h => [h.id, _growLab(h.c)]));
const _growDist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.15, (a[2] - b[2]) * 1.15);
/** The nearest mixing hue to a colour (or the hue itself, given an id), leaving out `not` (a Set of ids). */
function gardenGrowSnap(c, not) {
  if (_GROW_HUE.has(String(c)) && !(not && not.has(String(c)))) return String(c);
  const p = _GROW_HUE.has(String(c)) ? _GROW_LAB.get(String(c)) : Array.isArray(c) ? c : _growLab(c);
  let best = '', bd = Infinity;
  for (const h of GROW_HUES) { if (h.need !== 'mix' || (not && not.has(h.id))) continue; const d = _growDist(p, _GROW_LAB.get(h.id)); if (d < bd) { bd = d; best = h.id; } }
  return best;
}
function _growFams(a, b) { const A = (gardenGrowHueDef(a) || {}).fam || [], B = (gardenGrowHueDef(b) || {}).fam || []; const has = (f) => A.includes(f) || B.includes(f); return { warm: has('warm'), cold: has('cold'), pale: has('pale'), dark: has('dark'), soft: has('soft') }; }
/** The surprise two parents can give: warm ones wine, cold ones ink, anything else (warm with cold, a dark one, two pale) midnight. */
function _growSurprise(a, b) { const F = _growFams(a, b); if (F.warm && !F.cold && !F.dark) return 'wine'; if (F.cold && !F.warm && !F.dark) return 'ink'; return 'midnight'; }
/** The hue only two vales make: warm with cold twilight, cold with pale sea-glass, warm with pale dawn, anything else heather. */
function _growTwo(a, b) { const F = _growFams(a, b); if (F.warm && F.cold) return 'twilight'; if (F.cold && F.pale) return 'seaglass'; if (F.warm && F.pale) return 'dawn'; return 'heather'; }
function gardenGrowMix(a, b, o) {
  o = o || {};
  const ha = gardenGrowSnap(a), hb = gardenGrowSnap(b); if (!ha || !hb) return null;
  const rnd = typeof o.rnd === 'function' ? o.rnd : null;
  if (rnd && o.friend && rnd() < GROW_CROSS.twoVale) return _growTwo(ha, hb);
  if (ha === hb) return rnd && rnd() < GROW_CROSS.surprise * GROW_CROSS.same ? _growSurprise(ha, hb) : null;   // (two of one colour: only ever a surprise)
  if (rnd && rnd() < GROW_CROSS.surprise) return _growSurprise(ha, hb);
  const A = _GROW_LAB.get(ha), B = _GROW_LAB.get(hb), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
  // a red lightened with white goes pink, as paint does (an average of light alone would make it salmon): turn the hue of a tint of red towards pink
  const pale = (L) => L[0] > 0.9 && Math.hypot(L[1], L[2]) < 0.05, hue = Math.atan2(mid[2], mid[1]) * 180 / Math.PI;
  if ((pale(A) !== pale(B)) && hue > 8 && hue < 45) { const c = Math.hypot(mid[1], mid[2]), t = (hue - 24) * Math.PI / 180; mid[1] = c * Math.cos(t); mid[2] = c * Math.sin(t); }
  return gardenGrowSnap(mid, new Set([ha, hb, ...(Array.isArray(o.not) ? o.not : [])])) || null;   // (o.not: the kind's own colours, so a new colour is new to that kind)
}
/** Can the bees mix this kind? */
function gardenGrowCrossable(def) {
  if (!def || !GROW_CROSS.cats.includes(def.cat) || (def.fp || 1) !== 1 || def.special || def.rarity === 'legendary' || def.glow || def.night) return false;
  if (def.unlock && def.unlock.find) return false;
  const L = def.look || {};
  if (L.mix || GROW_CROSS.noForms.includes(L.form)) return false;
  return !!(L.c || (L.v && L.v.length));
}
/** The plant's own colours, as hues (its variants', else its one colour). */
const _growBaseMemo = new Map();
function gardenGrowBaseHues(def) {
  if (!def) return [];
  let r = _growBaseMemo.get(def.id); if (r) return r;
  const L = def.look || {}, cols = L.v && L.v.length ? L.v : L.c ? [L.c] : [];
  r = Object.freeze([...new Set(cols.map(c => gardenGrowSnap(c)).filter(Boolean))]);
  _growBaseMemo.set(def.id, r);
  return r;
}
/** A plant's colour now: its bred hue, or its variant's colour. And that colour as a hue id. */
function gardenGrowColourOf(def, variant, xh) { const h = xh && gardenGrowHueDef(xh); if (h) return h.c; const L = (def && def.look) || {}; return (L.v && L.v[Math.max(0, Math.min(7, Number(variant) || 0))]) || L.c || '#e0566e'; }
function gardenGrowHueOf(def, variant, xh) { return xh && gardenGrowHueDef(xh) ? String(xh) : gardenGrowSnap(gardenGrowColourOf(def, variant, '')); }
/** The new colours a kind can have: what its own colours mix to (two steps deep), its surprises and its two-vale hues. In GROW_HUES order. */
const _growChartMemo = new Map();
function gardenGrowChart(plantId) {
  const id = String(plantId || '');
  if (_growChartMemo.has(id)) return _growChartMemo.get(id);
  const def = typeof gardenPlant === 'function' ? gardenPlant(id) : null;
  if (!gardenGrowCrossable(def)) { _growChartMemo.set(id, Object.freeze([])); return _growChartMemo.get(id); }
  const base = gardenGrowBaseHues(def), from = new Map();
  const add = (h, f) => { if (h && !base.includes(h) && !from.has(h)) from.set(h, f); };
  const first = [];
  for (let i = 0; i < base.length; i++) for (let j = i + 1; j < base.length; j++) { const h = gardenGrowMix(base[i], base[j], { not: base }); if (h && !base.includes(h)) { if (!from.has(h)) first.push(h); add(h, 'mix'); } }
  for (const a of first) for (const b of base) { const h = gardenGrowMix(a, b, { not: base }); add(h, 'mix'); }
  for (let i = 0; i < first.length; i++) for (let j = i + 1; j < first.length; j++) add(gardenGrowMix(first[i], first[j], { not: base }), 'mix');
  const pool = [...base, ...from.keys()];
  for (const a of pool) for (const b of pool) { add(_growSurprise(a, b), 'surprise'); add(_growTwo(a, b), 'two'); }
  const out = Object.freeze(GROW_HUES.filter(h => from.has(h.id)).map(h => Object.freeze({ id: h.id, from: from.get(h.id), hint: h.hint })));
  _growChartMemo.set(id, out);
  return out;
}
/** 'Blush tulip', 'Midnight rose': a bred flower's name. */
function gardenGrowName(def, xh) {
  const h = gardenGrowHueDef(xh), n = def ? String(def.name) : 'flower';
  return h ? h.name + ' ' + n.charAt(0).toLowerCase() + n.slice(1) : n;
}

/* ---------- cuttings ---------- */
/** 'tulip-blush' -> { p: 'tulip', h: 'blush' } (hue ids have no hyphen; plant ids may), or null. */
function gardenGrowCutParse(id) {
  const s = String(id || ''), i = s.lastIndexOf('-'); if (i < 1) return null;
  const p = s.slice(0, i), h = s.slice(i + 1), def = typeof gardenPlant === 'function' ? gardenPlant(p) : null;
  return def && gardenGrowCrossable(def) && gardenGrowHueDef(h) ? { p, h, def } : null;
}
/** Can a friend send this by post? cut: a cutting of a known flower and hue; jar: a preserve by its pattern. */
function gardenGrowGiftOk(k, id) {
  if (k === 'cut') return !!gardenGrowCutParse(id);
  if (k === 'jar') return GROW_JAR_RE.test(String(id || ''));
  return false;
}

/* ---------- honey ---------- */
function gardenGrowSource(id) { return _GROW_SRC.get(String(id || '')) || null; }
/** The honey a tally of sources makes ({ source: weight }): 'garden' (nothing much in reach), one source, or the top two sorted. */
function gardenGrowHoneyOf(tally) {
  const rows = Object.entries(tally || {}).filter(([k, v]) => _GROW_SRC.has(k) && v > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const total = rows.reduce((s, r) => s + r[1], 0);
  if (!rows.length || total < GROW_HONEY.min) return 'garden';
  if (rows.length === 1 || rows[0][1] / total >= GROW_HONEY.single) return rows[0][0];
  return [rows[0][0], rows[1][0]].sort().join('-');
}
/** A honey id ('clover', 'blossom-wild', 'garden') -> { id, parts: [sources], name, col, taste: 'light and fruity', line } or null. */
function gardenGrowHoney(id) {
  const s = String(id || '');
  if (s === 'garden' || s === '') return { id: 'garden', parts: [], name: 'Garden honey', short: 'Garden', col: '#e8a828', taste: 'golden and sweet', line: 'Garden honey. A bit of whatever was out. The best kind, some days.' };
  if (!GROW_HONEY_RE.test(s)) return null;
  const parts = s.split('-').map(gardenGrowSource);
  if (parts.some(p => !p) || (parts.length === 2 && parts[0].id >= parts[1].id)) return null;
  if (parts.length === 1) { const p = parts[0]; return { id: s, parts, name: p.name + ' honey', short: p.name, col: p.col, taste: p.taste[0] + ' and ' + p.taste[1], line: p.line }; }
  const [a, b] = parts, mix = (x, y) => { const X = parseInt(x.slice(1), 16), Y = parseInt(y.slice(1), 16); let o = 0; for (const sh of [16, 8, 0]) o |= Math.round((((X >> sh) & 255) + ((Y >> sh) & 255)) / 2) << sh; return '#' + o.toString(16).padStart(6, '0'); };
  const w = a.word.charAt(0).toUpperCase() + a.word.slice(1);
  return { id: s, parts, name: `${w} and ${b.word} honey`, short: `${w} and ${b.word}`, col: mix(a.col, b.col), taste: a.taste[0] + ' and ' + b.taste[1], line: a.line };
}
/** Is this a jar of honey (the old plain one, or one of a kind)? -> its honey id, or ''. */
function gardenGrowHoneyItem(item) { const s = String(item || ''); if (s === 'honey') return 'garden'; const m = /^honey:([a-z-]{3,25})$/.exec(s); return m && gardenGrowHoney(m[1]) ? m[1] : ''; }

/* ---------- what friends see: the snapshot's `gw` ---------- */
/** The snapshot field, cleaned: every id against its table, every number in bounds, the same bounds as GARDEN_SCHEMA's `gw`. A row that
 *  does not fit is left out (never the whole field), so a friend's newer rows cannot spoil it. null when there is nothing. */
function gardenGrowClean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const W = typeof GARDEN_WORLD !== 'undefined' ? GARDEN_WORLD : { cols: 96, rows: 96 }, MX = Math.max(W.cols, W.rows) - 1;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, cell = (v) => int(v, 0, MX), id = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v);
  const plant = (v) => id(v) && (typeof gardenPlant !== 'function' || !!gardenPlant(v));
  const list = (v, n, row) => (Array.isArray(v) ? v.filter(r => Array.isArray(r) && row(r)).slice(0, n) : []);
  const text = (v) => { if (typeof v !== 'string') return ''; const t = typeof gsocText === 'function' ? gsocText(v) : String(v).replace(/[\u0000-\u001f\u007f<>]/g, '').trim(); return String(t || '').slice(0, 24); };
  const out = { v: int(raw.v, 1, 9) ? raw.v : 1 };
  const h = list(raw.h, 60, r => cell(r[0]) && cell(r[1]) && !!gardenGrowHueDef(r[2])).map(r => [r[0], r[1], r[2]]); if (h.length) out.h = h;
  const hv = list(raw.hv, 8, r => cell(r[0]) && cell(r[1]) && typeof r[2] === 'string' && !!gardenGrowHoney(r[2]) && int(r[3], 0, 9999)).map(r => [r[0], r[1], r[2], r[3]]); if (hv.length) out.hv = hv;
  const md = list(raw.md, 24, r => id(r[0]) && int(r[1], 0, W.cols * 10) && int(r[2], 0, W.rows * 10) && int(r[3], 4, 30) && Array.isArray(r[4]) && r[4].length >= 1 && r[4].length <= 3 && r[4].every(plant) && int(r[5], 0, 3) && int(r[6], 0, 65535)).map(r => [r[0], r[1], r[2], r[3], r[4].slice(0, 3), r[5], r[6]]); if (md.length) out.md = md;
  const gh = list(raw.gh, 16, r => cell(r[0]) && cell(r[1]) && GROW_GUEST_IDS.includes(r[2]) && int(r[3], 0, 7)).map(r => [r[0], r[1], r[2], r[3]]); if (gh.length) out.gh = gh;
  const sb = list(raw.sb, 6, r => plant(r[0]) && GROW_SWAP_NOTE_IDS.includes(r[1]) && int(r[2], 0, 1)).map(r => [r[0], r[1], r[2]]); if (sb.length) out.sb = sb;
  const sh = list(raw.sh, 6, r => cell(r[0]) && cell(r[1]) && Array.isArray(r[2]) && r[2].length <= 12 && r[2].every(j => typeof j === 'string' && GROW_JAR_RE.test(j))).map(r => [r[0], r[1], r[2].slice()]); if (sh.length) out.sh = sh;
  const ck = list(raw.ck, 4, r => cell(r[0]) && cell(r[1]) && int(r[2], 0, 5)).map(r => (int(r[3], 1, 20) ? [r[0], r[1], r[2], r[3]] : [r[0], r[1], r[2]])); if (ck.length) out.ck = ck;
  const pc = list(raw.pc, 4, r => cell(r[0]) && cell(r[1]) && Array.isArray(r[2]) && r[2].length <= 4 && r[2].every(c => typeof c === 'string' && GROW_DISH_RE.test(c))).map(r => [r[0], r[1], r[2].slice()]); if (pc.length) out.pc = pc;
  const tr = list(raw.tr, 3, r => cell(r[0]) && cell(r[1]) && !!text(r[2])).map(r => [r[0], r[1], text(r[2])]); if (tr.length) out.tr = tr;
  const fm = list(raw.fm, 160, r => cell(r[0]) && cell(r[1]) && typeof r[2] === 'string' && /^[0-9a-z]{1,40}$/.test(r[2])).map(r => [r[0], r[1], r[2]]); if (fm.length) out.fm = fm;   // (4.0) hoed soil, runs along a row: 94-garden-grow-f1soil.js
  const fs = list(raw.fs, 4, r => cell(r[0]) && cell(r[1]) && Array.isArray(r[2]) && r[2].length <= 6 && r[2].every(q => Array.isArray(q) && typeof q[0] === 'string' && /^[a-z]+(:[a-z0-9-]{1,40})?$/.test(q[0]) && int(q[1], 1, 99)) && int(r[3], 0, 2)).map(r => [r[0], r[1], r[2].map(q => [q[0], q[1]]), r[3]]); if (fs.length) out.fs = fs;   // (4.0) what lies on a farm stall: 94-garden-grow-f8stall.js
  return out;
}
/** The saved copy is near its size: Phase 5's rows give way (after the lake's and the journal's, before any decoration). */
function gardenGrowSnapTrim(body, max) {
  if (!body || !body.gw) return;
  const big = () => JSON.stringify(body).length > max;
  if (!big()) return;
  if (Array.isArray(body.gw.sh)) for (const r of body.gw.sh) r[2] = r[2].slice(0, 6);
  if (big() && Array.isArray(body.gw.md)) body.gw.md = body.gw.md.slice(0, 12);
  if (big() && Array.isArray(body.gw.h)) body.gw.h = body.gw.h.slice(0, 30);
  if (big() && Array.isArray(body.gw.fm)) body.gw.fm = body.gw.fm.slice(0, 60);
  if (big()) body.gw = { v: body.gw.v || 1 };
}
