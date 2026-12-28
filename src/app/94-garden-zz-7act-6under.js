/* ============================================================
   THINGS TO DO BELOW: what the rooms under the town hold (gardenUnder(), 94-garden-world-1map7under.js) can be used like everything
   else the vale stands about: the same moves, the same prompt, the same word to friends (94-garden-zz-7act-5play.js, 6pair.js). By kind only;
   how each looks in use is src/vale3d/79-zunder.js.
     cider, wine, wax     a small thing once a day
     night stalls         by their goods (v): sell what you grew, a page of a book, a bottle, something hot, tonight's one curiosity
     ore, fire, bar       strike ore (a few a day), feed the furnace, pour, cool, and hammer the bar into something for the garden
     singing crystals     the great one shows a tune of five, a new one each day, the same for everybody; ring it back, alone or between you
   ============================================================ */
const GARDEN_UNDER_ROWS = Object.freeze(`
tun|Draw a mug from the great tun|water|5|Drew a mug from the great tun. Somebody has scratched a mark on it for every year it was full, and one for the year it was not.
cask-rack|Draw some cider|water|5|Drew myself a mug of cider in the dark. It tastes of the apples and slightly of the cellar.
tasting-table|Taste the wine|water|6|Tasted the red. Cherries, smoke, and at the very end something like a letter kept too long.
night-stall|Look over the stall|path|2.6|Looked along a stall at the night market. Nobody down there asks what you are looking for.
rug-pitch|Look at what is on the rug|path|3|Knelt at a rug of small things somebody used to own.
band-platform|Dance by the band|pat|6|Danced under the vaults. With the lamps that low, everybody dances well.
votive-rack|Light a candle|tick|4|Lit a candle in the crypt. I did not decide who for until it was lit.
skull-shrine|Leave a coin|pat|4.4|Left a coin with the bones. There were eleven already, and one of them was warm.
tomb-effigy|Read the name|step|5|Read the name on the tomb. The date of death was cut by a different hand, and later.
stone-tomb|Read the name|step|5|Read a tomb with no name on it. Somebody keeps it dusted.
wall-spout|Drink from the spout|water|3.4|Drank from the brass mouth in the wall. Cold, and a little like coins.
kurna|Pour warm water over your head|water|4.4|Poured a bowl of warm water over my head and stood there until I had stopped thinking.
hot-slab|Lie down on the warm stone|pat|14|Lay on the warm stone and listened to the pipes. They say the same thing over and over, very kindly.
steam-basin|Ladle water on the stones|water|4|Put a ladle of water on the hot stones. For a moment I could not see who else was there.
bath-desk|Sign the bath book|path|3|Signed the bath book. My own name was already in it, some pages back, in a careful hand.
chart-table|Study the chart|path|4.5|Studied the smugglers’ chart. It shows ways in that no map of the town will own to.
keg-pyramid|Knock on the kegs|wood|2.6|Knocked on the kegs one by one. The one that sounds empty is not.
ore-face|Strike the rock|strain|3.9|Struck ore in the old workings. The rock rang, and a little later, further in, it rang again.
great-furnace|Feed the furnace|strain|4.4|Fed the great furnace. It has not been let out in my lifetime, the board says, and then a gap where the name was.
casting-floor|Pour the metal|strain|5.4|Poured a bar at the casting floor. For a second the whole hall was the colour of an evening.
quench-trough|Cool a hot iron|water|3.4|Cooled an iron in the trough. It screamed, as they do.
winch|Wind the winch|strain|4.4|Wound the winch in the sea cave. The rope came up wet, and longer than it should be.
winding-engine|Start the engine|gate|6|Threw the lever and the winding engine took hold. Somewhere below me a cage began to move.
crystal-chime|Ring the crystal|tick|1.9|Rang one of the singing crystals. The others leaned in to listen. I know how that sounds.
crystal-great|Lay your hands on the great crystal|sparkle|6|Laid my hands on the great crystal. It showed me five notes, one after another, and waited.
star-seat|Sit under the star shafts|pat|10|Sat where the stars come down through the rock. The lake has its own, and they are not in the same places.
ghost-light|Stand in the light and take a bow|step|4.4|Took a bow in front of the ghost light. After a moment one person, somewhere in the dark, clapped twice.
mannequin|Straighten its collar|grass|3|Straightened a mannequin’s collar. The cloth under the arms was warm.
mask-wall|Try on a mask|path|4.6|Tried on a mask. It had been worn by somebody with my face.
costume-rail|Look along the costumes|grass|3.6|Looked along the costumes. Every one has a name sewn in and the name unpicked.
letter-desk|Read what was being written|path|6|Read the half sheet on the desk. It stops in the middle of a word, and the ink there is newer.
jar-shelf|Read the labels|tick|4|Read the labels on the jars. Dates, mostly. One is next Thursday.
`.trim().split('\n').map(l => { const [kind, verb, sound, secs, first] = l.split('|'); return Object.freeze({ kind, verb, sound, ms: Math.round(Number(secs) * 1000), first }); }));
for (const r of GARDEN_UNDER_ROWS) if (!GARDEN_PLAY.has(r.kind)) { GARDEN_PLAY.set(r.kind, r); GARDEN_ACTS['p-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: r.ms, sound: r.sound, first: r.first, play: r.kind, wire: 'look', enter: {} }); }
for (const l of `
tasting-table|Taste it with them|Tasted the same wine as somebody else and agreed about nothing.|I get plums. Do you get plums? I always get plums.
band-platform|Dance with them|Danced with somebody at the night market. Nobody down there knows your name, or they are polite about it.|Go on, then. Nobody we know comes down here.
hot-slab|Lie down beside them|Lay on the warm stone beside somebody and neither of us had to be interesting.|Don’t mind me. I am mostly here for the ceiling.
great-furnace|Work the air for them|Kept the air going while somebody fed the fire. It is a job for two; it always was.|You shovel. I’ll see she breathes.
star-seat|Sit down beside them|Sat with somebody under the star shafts. We picked one each and did not say which.|Is that one ours or the lake’s?
`.trim().split('\n')) { const [kind, verb, first, say] = l.split('|'), P = GARDEN_PLAY.get(kind); if (P && !GARDEN_PAIR.has(kind)) { GARDEN_PAIR.set(kind, Object.freeze({ kind, verb, first, say })); GARDEN_ACTS['p2-' + kind] = Object.freeze({ verb, dir: 'n', ms: P.ms, sound: P.sound, first, play: kind, two: 1, wire: 'look', enter: {} }); } }

/* what is in your bag from the deep works, by name */
const UND_ITEM = Object.freeze({ ore: 'Copper ore', melt: 'Melted copper (at the furnace)', hotbar: 'Hot copper bar', bar: 'Copper bar' });
{ const name0 = _gdxItemName; _gdxItemName = function (k) { return UND_ITEM[k] || name0(k); }; }   // eslint-disable-line no-func-assign
if (!_gsSfx.steam) _gsSfx.steam = (c, o, t, R) => { _gsHiss(c, o, t, { type: 'highpass', f: 2600, f2: 1500, q: .5, a: .03, d: 1.3, peak: .09 }); _gsHiss(c, o, t + .05, { f: 900, f2: 500, q: .8, a: .1, d: .9, peak: .05 }); };
const _und7 = { of: null, list: [], heard: [], seen: new Map(), done: '', show: 0 };
/** Everything the rooms below hold that can be used. Asked for by gardenPlayThings(). */
function gardenUnderPlay() {
  let Q = null; try { Q = typeof gardenUnder === 'function' ? gardenUnder() : null; } catch (e) { return []; } if (!Q || !Q.pieces) return []; if (_und7.of === Q) return _und7.list; _und7.of = Q; _und7.list = [];
  Q.pieces.forEach((p, i) => { if (GARDEN_PLAY.has(p.kind) && !p.on && p.room) _und7.list.push({ id: 'und-' + p.room.id + '-' + i, kind: p.kind, x: p.x, y: p.z / .8, turn: -p.a * 180 / Math.PI, layer: 1, name: '', v: p.o.v || 0, under: p.room.id, p }); });
  return _und7.list;
}
{ const things0 = gardenPlayThings; let was = null, sum = [];
  gardenPlayThings = function () { const A = things0(), B = gardenUnderPlay(); if (!B.length) return A; if (was === A && sum.of === B) return sum; was = A; sum = A.concat(B); sum.of = B; return sum; };   // eslint-disable-line no-func-assign
}

/* ---------- what one is told, and gets ---------- */
const _undDay = (n, salt) => gardenHash(gardenDay() + '|' + (salt || '')) % n;
const _undSay = (t, o) => { try { gardenToast(t, o); } catch (e) { /* quiet */ } };
const UND_LINES = Object.freeze({
  'tomb-effigy': ['“Here lies the first Warden, who shut the lower gate and was thanked for it.”', '“A bridge builder. She asked to be put where she could hear the water.”', '“Two names, one figure. The town never explained it.”'],
  'stone-tomb': ['No name. Fresh dust on the floor, and none on the lid.'],
  'jar-shelf': ['“Lake, low water, still sweet.” “Lake, the night after.” “Do not open: M.”', '“Tallow.” “Ash.” “Rain, first of the year.” “Rain, last.”', '“For the third step.” “For the fourth.” The next one is empty and has a lid ready.'],
  'letter-desk': ['“…and if they ask you which door, you are to say that there was only ever the one, and that you did not see me at the wind”'],
  'keg-pyramid': ['Full. Full. Full. Something that shifts. Full.', 'The third from the left answers with two knocks. You gave it one.'],
  'rug-pitch': ['A child’s watch, going. A key with a number filed off. Nine buttons from one coat.', 'Spectacles, all left lenses. The seller says they come in like that.'],
  'bath-desk': ['The attendant’s bell rings by itself a moment after you touch it.'],
});
const UND_STALL = Object.freeze([
  { say: ['“You grew that? Under a sky? Let me smell it.”', '“I buy anything that has seen the sun. Down here it is the rarest thing there is.”'] },
  { say: ['A page falls open: “The town was built twice. The second time, they kept the cellars.”', 'A page falls open: “Of the seven bells, six are rung. The seventh is only polished.”', 'A page falls open: “It is not the dark that people come down for. It is not being looked at.”', 'A page falls open: “When the lake is low you may count four steps. Do not count aloud.”', 'A page falls open: “The Warden’s ledger has a column for favours, and it has never been added up.”'] },
  { say: ['“This one is for sleeping. This one is for not dreaming. They are not the same bottle.”', '“Rub it in at the roots. Yours or the roses’, it does not mind.”'] },
  { say: ['“Eat it hot. Don’t ask. It’s mushrooms. Mostly it’s mushrooms.”', '“You look like someone who has been cold. Sit down, sit down.”'] },
  { say: ['“One of these only, and only tonight. Tomorrow I shall have never heard of it.”', '“It came out of a house that is not there any more. Very clean. Hardly any trouble.”'] },
]);
const UND_CURIO = ['sundial', 'stone-urn', 'hare-statue', 'weather-vane', 'wind-chimes', 'lantern', 'toadstool-lamps', 'dc-snow-globe', 'fish-weathervane', 'gnome'];
/** Tonight's one curiosity: { item, name, price } at two thirds of what the shop asks. The same on every screen. */
function gardenUnderCurio() { const L = UND_CURIO.filter(id => gardenDecor(id)); if (!L.length) return null; const d = gardenDecor(L[_undDay(L.length, 'curio')]); return { id: d.id, item: 'decor:' + d.id, name: d.name, price: Math.max(1, Math.round(d.price * 2 / 3)) }; }
function _undBuy(q) {
  const g = _gdG(), w = gardenWallet(); if (_gdfTookToday('und.curio')) return _undSay('Sold. It was the only one.', { icon: 'store' }); if (w.coins < q.price) return _undSay(`It costs ${q.price} coins, and you have ${w.coins}.`, { icon: 'coins' });
  const lk = 'b.' + _gdToday() + '.' + _gdUid(''), k2 = 'dpf.' + _gdfToday() + '.und.curio', mark = _gdMark([['led', lk], ['led', k2], ['disc', q.id]]); g.led[lk] = { d: _gdToday(), k: 'b', c: _gdCost(q.price), i: { [q.item]: 1 }, n: 1 }; g.led[k2] = { d: _gdToday(), k: 'dp', c: 0, x: 0, n: 1 }; coFind(k2, null, {}); if (!g.disc[q.id]) g.disc[q.id] = _gdToday(); _gdDone(`${q.name}, for ${q.price} coins. It is in your bag.`, 'buying', mark, { icon: 'shopping-bag' }); try { gardenSfx('buy'); } catch (e) { /* quiet */ }
}
function _undStall(v) {
  const S = UND_STALL[v % 5], say = S.say[_undDay(S.say.length, 'stall' + v)], icon = 'store';
  if (v === 0) return _undSay(say, { icon, action: { label: 'Sell something', run: () => { try { _gdx.shop = 'market'; _gdx.shopCat = ''; } catch (e) { /* the shop as it is */ } gardenPopupOpen('shop'); } } });
  if (v === 1) { _grGive('und.page', { x: 4 }); return _undSay(say, { icon: 'book-open' }); }
  if (v === 2) return _undSay(say + (_grGive('und.bottle', { fertiliser: 1 }) ? ' A small bottle of something for the roots goes into your bag.' : ''), { icon });
  if (v === 3) return _undSay(say + (_grGive('und.bowl', { x: 5 }) ? ' They will not take a coin for the first bowl.' : ''), { icon });
  const q = gardenUnderCurio(); if (!q) return _undSay(say, { icon }); if (_gdfTookToday('und.curio')) return _undSay('“Nothing left. Come back when it is another night.”', { icon });
  _undSay(`${say} ${q.name}, ${q.price} coins.`, { icon, action: { label: 'Buy it', run: () => _undBuy(q) } });
}

/* ---------- ore, fire, bar ---------- */
const UND_ORE_DAY = 6, UND_SMELT = 3, UND_FORGE = ['weather-vane', 'fish-weathervane', 'lantern', 'wind-chimes', 'chime-hoop'];
const _undHave = (k) => { try { return Math.floor(gardenWallet().items[k] || 0); } catch (e) { return 0; } };
const _undTrade = (what, i, x) => { const g = _gdG(), lk = 'cr.' + _gdToday() + '.' + _gdUid(''); g.led[lk] = { d: _gdToday(), k: 'cr', i, x: x || 0, n: 1 }; _gdSave(); return what; };
/* A face has six strikes in it a day, whoever strikes: kept in the garden's own books (civicPut, 94-garden-civic-1state.js), so the rock is broken for everybody in it. */
const _undFaceKey = (id) => 'x.under.ore.' + String(id || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
function gardenUnderWorn(id) { const r = typeof civicGet === 'function' ? civicGet(_undFaceKey(id)) : null; return r && r.d === _gdToday() ? r.n | 0 : 0; }
if (typeof civicOn === 'function') civicOn('under', (verb, v) => { if (verb === 'strike' && v && typeof v.id === 'string') civicPut(_undFaceKey(v.id), { d: _gdToday(), n: Math.min(UND_ORE_DAY, gardenUnderWorn(v.id) + 1) }); });
function _undWork(kind, t) {
  const ore = _undHave('ore'), bar = _undHave('bar'), hot = _undHave('hotbar');
  if (kind === 'ore-face') { if (t && gardenUnderWorn(t.p && t.p.id) >= UND_ORE_DAY) return _undSay('Only bare rock is left here today. There may be some in another face.', { icon: 'pickaxe' }); for (let n = 1; n <= UND_ORE_DAY; n++) if (_grGive('und.ore' + n, { ore: 1, x: 1 })) return t && t.p && civicAsk('under', 'strike', { id: t.p.id }), _undSay(`A good lump of ore. You have ${ore + 1}.${n === 1 ? ' The forge hall can melt three into a bar.' : ''}`, { icon: 'pickaxe' }); return _undSay('You have had enough out of the rock for one day. Let the seam rest.', { icon: 'pickaxe' }); }
  if (kind === 'great-furnace') return ore >= UND_SMELT ? _undSay(`Three lumps go in (${ore - UND_SMELT} left). It is ready to pour at the casting floor.`, { icon: 'flame' }, _undTrade(0, { ore: -UND_SMELT, melt: 1 }, 2)) : _undSay(ore ? `The fire likes company, but a bar needs ${UND_SMELT} lumps of ore. You have ${ore}.` : 'The fire takes the coal and asks for ore. There is some in the old workings.', { icon: 'flame' });
  if (kind === 'casting-floor') return _undHave('melt') ? _undSay('The bar is poured. Cool it in the trough.', { icon: 'flame' }, _undTrade(0, { melt: -1, hotbar: 1 }, 2)) : _undSay('A little is always left in the ladle. Feed the furnace with ore to pour a bar of your own.', { icon: 'flame' });
  if (kind === 'quench-trough') return hot ? _undSay(`A copper bar of your own (${bar + 1}). The anvil can make something of it.`, { icon: 'hammer' }, _undTrade(0, { hotbar: -1, bar: 1 }, 2)) : null;
  if (kind === 'anvil' && bar) { const L = UND_FORGE.filter(id => gardenDecor(id)); if (!L.length) return; const g = _gdG(), n = Object.values(g.led).filter(e => e && e.i && e.i.bar === -1).length, d = gardenDecor(L[n % L.length]); if (!g.disc[d.id]) g.disc[d.id] = _gdToday(); _undSay(`You beat the bar into something for your garden: ${d.name.toLowerCase()}. It is in your bag.`, { icon: 'hammer' }, _undTrade(0, { bar: -1, ['decor:' + d.id]: 1 }, 8)); try { gardenSfx('level'); } catch (e) { /* quiet */ } }
}

/* ---------- the singing crystals ---------- */
const UND_NOTE = Object.freeze([392, 440, 523.25, 587.33, 659.25]);   // (low and tall to small and bright: any five of them sound well together)
const _undV = (V) => { try { return window.Vale3D && Vale3D.under; } catch (e) { return null; } };
function _undNote(v, at, soft) { try { if (!_gsAllowed() || !_gsPrefs().fx) return; const c = _gsnCtx(); if (!c || !_gsn.g) return; const o = _gsn.g.fx, t = c.currentTime + .02 + (at || 0), f = UND_NOTE[v]; _gsBell(c, o, t, f, soft ? .035 : .06, 2.6, (v - 2) * .16); _gsTone(c, o, t, { f: f / 2, a: .04, d: 2.2, peak: soft ? .015 : .028 }); } catch (e) { /* silent */ } }
/** Today's tune in a room: five notes, no two alike running. */
function gardenUnderTune(room) { const r = []; let h = gardenHash(_gdToday() + '|tune|' + room); for (let i = 0; i < 5; i++) { let v = h % 5; if (v === r[i - 1]) v = (v + 1 + (h >>> 5) % 3) % 5; r.push(v); h = gardenHash(h + '|' + i); } return r; }
function _undShowTune(room) { const T = gardenUnderTune(room); T.forEach((v, i) => { _undNote(v, .5 + i * .85, true); setTimeout(() => { const U = _undV(); if (U && U.ring) U.ring(room, v, .8); }, 500 + i * 850); }); _und7.heard = []; }
/** One of them was struck, by anybody: does it go on with the tune? */
function _undStruck(t, mine) {
  _undNote(t.v % 5, .28, !mine); const T = gardenUnderTune(t.under), H = _und7.heard, now = performance.now(); if (H.length && now - H[H.length - 1].at > 14000) H.length = 0; H.push({ v: t.v % 5, at: now, mine }); while (H.length > 5) H.shift();
  if (H.length < 5 || !T.every((v, i) => H[i].v === v)) return; const both = H.some(h => h.mine) && H.some(h => !h.mine); _und7.heard = [];
  setTimeout(() => { const U = _undV(); if (U && U.ring) U.ring(t.under, -1, 6); [0, 2, 4].forEach((v, i) => _undNote(v, i * .12)); _undNote(4, .5); const first = _grGive('und.tune', { x: both ? 25 : 15, ore: both ? 2 : 1, 'mat:stone': both ? 4 : 2 }); _undSay(both ? `The whole gallery sings: you played it between you.${first ? ' Two lumps of ore come loose.' : ''}` : `The whole gallery sings back.${first ? ' A lump of ore comes loose.' : ''}`, { icon: 'sparkles' }); }, 900);
}

/* ---------- when somebody uses one ---------- */
{ const did0 = gardenPlayDid;
  gardenPlayDid = function (kind) {   // eslint-disable-line no-func-assign
    did0(kind); const c = _ga.cur, t = c && c.spot && c.spot.play; if (!t || !(t.under || kind === 'anvil')) return; const later = (ms, fn) => setTimeout(() => { if (_ga.cur === c || !_ga.cur) fn(); }, ms);
    if (kind === 'night-stall') return void later(1100, () => _undStall(t.v || 0));
    if (kind === 'crystal-chime') return void _undStruck(t, true);
    if (kind === 'crystal-great') return void _undShowTune(t.under);
    if (kind === 'chart-table') return void later(2200, () => { const Q = gardenUnder(), L = (Q.ways || []).filter(w => w.name); if (L.length) { const w = L[_undDay(L.length, 'chart')]; _undSay(`Someone has inked a small cross by ${w.name}. “In by here. Out by here. Not on the same night.”`, { icon: 'map' }); } });
    if (/^(ore-face|great-furnace|casting-floor|quench-trough|anvil)$/.test(kind)) return void later(GARDEN_PLAY.get(kind).ms * .8, () => _undWork(kind, t));
    if (kind === 'ghost-light') return void setTimeout(() => { try { gardenSfx('pat'); setTimeout(() => gardenSfx('pat'), 420); } catch (e) { /* quiet */ } }, 3600);
    const L = UND_LINES[kind]; if (L) later(GARDEN_PLAY.get(kind).ms * .45, () => _undSay(L[(t.v || _undDay(L.length, t.id)) % L.length], { icon: 'book-open' }));
  };
}
/** Friends strike the crystals too: each go of theirs is heard once. (Asked now and then while you are below.) */
function gardenUnderTick(now) {
  if (typeof _gll === 'undefined' || !_gll.actors) return;
  for (const [k, A] of _gll.actors) { if (!A || A.me || A.away) continue; const id = A.actId; if (id !== 'p-crystal-chime' && id !== 'p-crystal-great') { continue; } const w = Math.round((A.actT0 || 0) / 400); if (Math.abs((_und7.seen.get(k) || 0) - w) < 2) continue; _und7.seen.set(k, w); if (now - (A.actT0 || 0) > 2500) continue; const t = gardenPlayNear(id.slice(2), A.x, A.y); if (!t || !t.under) continue; if (id === 'p-crystal-chime') _undStruck(t, false); else _undShowTune(t.under); }
}
