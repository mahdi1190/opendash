/* ============================================================
   OUT ON THE WATER, sailing out (FUN-ROADMAP Phase 4, steps 2.2 to 2.4). The isles past the edge of the map (GARDEN_ISLES) are painted
   scenes on the rooms' engine (GRM_PLAY.isle here, the pictures in 94-garden-zz-9sea-6isleart.js), reached at a seamark: a bell buoy in
   the swell band at the open-sea edge (any thing of the kind `seamark`, its row listing the isles that lie its way). Nothing here names a
   place in the vale: the seamarks, the lighthouse (for its foghorn) and the piers are found by kind.

   SAILING OUT. Your little boat with her keel (stage 3), within reach of a seamark: "Sail out to the Seal Skerry" for each isle on its
   row you have seen from somewhere high (94-garden-zz-9sea-4look.js) and are level enough for. The bell rings, a fade with the isle's
   name, and you land: your boat at the mooring on the left, the way home. Everyone aboard comes too (they hear the helm go in, the
   rooms' own `hall` message, and follow); when the helm sails home, the crew go with her.
   ON AN ISLE. Spots by kind: watch (birds and beasts for the Field Journal), pick (a seed a visit day), find (a keepsake, once), gift
   (what the sea leaves there each day: driftwood, a stone), build (a mooring, paid through the ledger with Undo; a friend builds it from
   their own pocket through gl:do build 'sea-mooring-<isle>', H17), story (the young seal in the net, the lantern, Fennick's news), stair
   (the second scene: the stack's top, inside the hut), count (the puffin count: everyone's clicks add up), log (the Mist Holm's weather
   log, a page a visit). The first landing pays 15 coins and 10 XP and opens the isle's page; nothing else there pays coins.
   THE MIST HOLM. On a fog morning or evening the lighthouse's foghorn sounds every half minute, and from out in the bay a fainter horn
   answers (panned to where it is; a ring pulses at that edge of the screen for anyone with the sound off). Out in a boat the fog closes
   in round you; at the answer a stone jetty comes out of the white. When the fog lifts, "The fog is lifting", and the boat drifts you
   home. Nobody is ever stuck.
     gardenSeaSailOut(isle)        from your boat at a seamark
     gardenRoomRowExtra(id)        an isle scene's room row (H12: friends see you there); gardenRoomRowsExtra() all of them (H13)
     gardenSeaChartOpen()          Bramble's sea chart (the Journal's Places, the far view)
     gardenSeaBuildFor(ev, put, m) a friend builds a mooring here (H17)
     gardenSeaVeil(r)              the fog closing round you (r cells clear), or off (0): shared with the lambs (94-garden-zz-9sea-7fells.js)
   ============================================================ */
const _gsi = { rows: new Map(), swap: false, hornT: 0, answerT: 0, ring: null, veil: null, veilR: 0, veilK: 0, holmSpr: null, holmKey: '', lift: null, followT: 0, checkT: 0 };
const GSI = Object.freeze({ reach: 1.9, hornEvery: 30000, answerLag: 2600, holmReach: 3.2, landCoins: 15, landXp: 10, lift: 6000 });

/* ---------- the scenes: floor, way in, water, spots (room units, 960 x 600; spots' x, y their foot, w, h the box above it) ---------- */
const GSI_SCENES = Object.freeze({
  'seal-skerry': { isle: 'seal-skerry', bg: '#1c3a46', edge: ['#5a8aa0', '#2a3a3a'], floor: { x0: 128, x1: 910, y0: 432, y1: 572 }, spawn: { x: 176, y: 520 },
    water: { cy: 24, e: [[668, 488, 150, 30]] }, blocks: [[838, 452, 64, 22], [300, 548, 40, 12]],
    say: 'The Seal Skerry: a low black shelf of rock, all weed and barnacles. The seals look up, decide you are nothing much, and go back to sleep.',
    how: 'Watch the seals and the birds, pick what grows in the cracks, and fish the gully. Your boat waits at the ring on the left: that is the way home.',
    spots: [
      { id: 'seals', kind: 'watch', x: 806, y: 420, w: 230, h: 90, tip: 'Watch the seals', see: ['grey-seal'], line: 'A seal rolls over and looks at you, upside down, for a long moment. Then a yawn full of teeth.' },
      { id: 'birds', kind: 'watch', x: 470, y: 446, w: 130, h: 70, tip: 'Watch the birds', see: ['oystercatcher', 'eider', 'shag'], lines: ['Oystercatchers along the weed, piping at each other as if it were your fault.', 'A pair of eiders bobbing in the gully: the drake says “ooh” like a surprised uncle.', 'A shag on the far rock, wings hung out to dry like a coat on a peg.'] },
      { id: 'thrift', kind: 'pick', x: 312, y: 470, w: 80, h: 56, tip: 'Pick the thrift', line: 'You ease a tuft of thrift out of a crack, roots and all. Pink, tough, and it will grow at home.' },
      { id: 'stone', kind: 'find', x: 560, y: 560, w: 60, h: 40, tip: 'Look in the weed', line: 'In the weed, a stone worn exactly into the shape of a sleeping seal. You keep it.', none: 'Weed, and the hiss of the swell draining. You have the seal stone already.' },
      { id: 'drift', kind: 'gift', x: 214, y: 564, w: 110, h: 40, tip: 'Take the driftwood', line: 'A length of driftwood, silvered by the sea, wedged in the rocks.', none: 'You took today’s driftwood. The sea will bring more.' },
      { id: 'ring', kind: 'build', x: 138, y: 446, w: 76, h: 62, tip: 'The old ring', line: 'A rusted ring in the rock and a chalk mark. Somebody meant to cut steps here.', done: 'Your steps, cut in the rock, and a new ring. The seals have taken to sunning on them.' },
      { id: 'net', kind: 'story', story: 'seal', x: 716, y: 548, w: 96, h: 62, tip: 'The young seal' },
      { id: 'pool', kind: 'tide', x: 420, y: 530, w: 90, h: 34, tip: 'The rock pool, at low water', line: 'At low water the pool is full of life: a beadlet anemone like a drop of red jelly, a prawn, a tiny blenny, and a good flat stone on the bottom.' },
    ] },
  'lantern-rock': { isle: 'lantern-rock', bg: '#1a2a3a', edge: ['#5a7a98', '#2a2a2e'], floor: { x0: 128, x1: 900, y0: 456, y1: 574 }, spawn: { x: 176, y: 528 },
    water: { cy: 32, e: [[700, 530, 170, 30]] }, blocks: [[480, 470, 70, 16]],
    say: 'The Lantern Rock: a steep black rock with iron rungs up its side and a stubby sea-light on top, dark for longer than anyone remembers.',
    how: 'The light wants relighting, at dusk: trim the wick and light it. Watch the birds, pick the samphire, fish off the shelf.',
    spots: [
      { id: 'light', kind: 'story', story: 'lantern', x: 610, y: 452, w: 150, h: 330, tip: 'The sea-light' },
      { id: 'birds', kind: 'watch', x: 360, y: 470, w: 130, h: 70, tip: 'Watch the birds', see: ['rock-pipit', 'purple-sandpiper'], lines: ['A rock pipit, plain as a pebble, singing as if it were the finest bird in the sea.', 'Purple sandpipers in the weed at the waterline, so still you thought they were stones.'] },
      { id: 'seal', kind: 'watch', x: 830, y: 486, w: 120, h: 50, tip: 'The seal on the low rock', see: ['basking-seal'], line: 'A common seal on the low rock, curled up like a banana, basking.' },
      { id: 'samphire', kind: 'pick', x: 250, y: 492, w: 80, h: 50, tip: 'Pick the samphire', line: 'Samphire, green and salty, in the crack above the tide line. A seed to grow at home.' },
      { id: 'plate', kind: 'find', x: 520, y: 566, w: 70, h: 40, tip: 'Something brass in the rocks', needStory: 'lantern', line: 'The lantern’s old brass maker’s plate, washed down into the rocks. You keep it.', none: 'Rock and weed. You have the brass plate already.' },
      { id: 'flat', kind: 'gift', x: 420, y: 566, w: 90, h: 36, tip: 'Take a flat stone', line: 'A good flat stone, just the thing for a step or a wall.', none: 'You took today’s stone already.' },
      { id: 'rungs', kind: 'build', x: 148, y: 470, w: 76, h: 70, tip: 'The old rungs', line: 'The bottom rungs are rusted through, and the ring is gone.', done: 'New iron rungs and a ring: you tie up and step straight on to the shelf.' },
    ] },
  'bird-stack': { isle: 'bird-stack', bg: '#203848', edge: ['#7a9ab0', '#3a3a38'], floor: { x0: 128, x1: 900, y0: 448, y1: 574 }, spawn: { x: 178, y: 526 },
    water: { cy: 40, e: [[640, 532, 190, 30]] }, blocks: [],
    say: 'The Bird Stack: a tower of rock straight up out of the sea, white with birds, and the noise of them. A ledge at its foot, and a stair cut up its side.',
    how: 'Climb the stair to the grassy top for the puffins. Watch the ledges, fish off the shelf.',
    spots: [
      { id: 'stair', kind: 'stair', to: 'bird-stack-top', x: 610, y: 452, w: 90, h: 150, tip: 'Climb the stair to the top' },
      { id: 'birds', kind: 'watch', x: 420, y: 456, w: 150, h: 120, tip: 'Watch the ledges', see: ['guillemot', 'kittiwake'], lines: ['Guillemots shoulder to shoulder on the ledges, all facing the rock like a crowd at a wall.', 'Kittiwakes, saying their own name over and over: kitti-waaake.'] },
      { id: 'feather', kind: 'find', x: 300, y: 564, w: 60, h: 36, tip: 'A feather on the ledge', line: 'A kittiwake’s feather, grey and white and perfect. You keep it.', none: 'Feathers everywhere, but you have the best one already.' },
      { id: 'spar', kind: 'gift', x: 820, y: 566, w: 110, h: 36, tip: 'Take the spar', line: 'A spar of old ship’s timber, jammed in a crack by a winter storm.', none: 'You took today’s timber already.' },
      { id: 'stage', kind: 'build', x: 140, y: 470, w: 80, h: 70, tip: 'The landing', line: 'Nowhere to tie up but a crack in the rock. A timber stage would do it.', done: 'Your timber landing stage. The puffins have started nesting under it.' },
    ] },
  'bird-stack-top': { isle: 'bird-stack', down: 'bird-stack', bg: '#4a7a9a', edge: ['#a8cce0', '#5a7a4a'], floor: { x0: 80, x1: 890, y0: 430, y1: 570 }, spawn: { x: 190, y: 510 },
    water: null, blocks: [[640, 470, 60, 14]],
    say: 'The top of the stack: short grass, sea pinks, the burrows of puffins everywhere, and the whole vale far off across the water.',
    how: 'Count the puffins as they fly in: click each one. Everyone’s count adds up. The stair down is on the left.',
    spots: [
      { id: 'count', kind: 'count', x: 520, y: 470, w: 300, h: 80, tip: 'Count the puffins', see: ['puffin'] },
      { id: 'gannets', kind: 'watch', x: 800, y: 438, w: 150, h: 100, tip: 'Watch the gannets', see: ['gannet'], line: 'Gannets folding and dropping into the sea like thrown darts, far out. A white splash, every time.' },
      { id: 'campion', kind: 'pick', x: 330, y: 500, w: 80, h: 50, tip: 'Pick the sea campion', line: 'Sea campion, white and papery, out of the turf by a burrow. A seed for home.' },
      { id: 'vale', kind: 'watch', x: 690, y: 560, w: 120, h: 40, tip: 'Look back at the vale', see: [], line: 'The whole vale, far off over the water: the lighthouse, the hills, a thread of smoke. Home looks small from here, and very good.' },
    ] },
  'heather-holm': { isle: 'heather-holm', bg: '#2a3a2a', edge: ['#9ab090', '#3a3a2a'], floor: { x0: 128, x1: 910, y0: 430, y1: 574 }, spawn: { x: 178, y: 520 },
    water: { cy: 48, e: [[338, 502, 80, 22], [780, 548, 140, 24]] }, blocks: [[640, 448, 120, 18]],
    say: 'The Heather Holm: a round green isle, all heather and bees, a spring, and a stone hut with smoke from its chimney. Somebody lives here.',
    how: 'Knock at the hut. Watch the bees, pick the heather, fish the spring pool or the sea.',
    spots: [
      { id: 'hut', kind: 'stair', to: 'heather-holm-hut', x: 640, y: 444, w: 110, h: 150, tip: 'Knock at the hut' },
      { id: 'bees', kind: 'watch', x: 470, y: 470, w: 140, h: 70, tip: 'Watch the heather', see: ['heath-bee', 'stonechat', 'mountain-hare'], lines: ['Bees in the heather, so many the whole hill hums.', 'A stonechat on a sprig of gorse, ticking like two pebbles knocked together.', 'A hare, sitting up in the heather, ears like two brown spoons. Then not there.'] },
      { id: 'heather', kind: 'pick', x: 250, y: 470, w: 80, h: 50, tip: 'Pick some bell heather', line: 'A sprig of bell heather, purple to its roots. A seed for home.' },
      { id: 'honey', kind: 'find', x: 860, y: 470, w: 60, h: 46, tip: 'A jar on the wall', line: 'A jar of heather honey on the wall, with a label: “For whoever came.” You keep it.', none: 'The jar’s place on the wall. He has not filled another yet.' },
      { id: 'wall', kind: 'gift', x: 560, y: 568, w: 90, h: 34, tip: 'A stone off the wall', line: 'A stone come off the old field wall. He will not mind, he says, from inside.', none: 'You took today’s stone already.' },
      { id: 'jetty', kind: 'build', x: 140, y: 456, w: 80, h: 60, tip: 'The little jetty', line: 'The little stone jetty has fallen in at the end. Four good stones would mend it.', done: 'The jetty, mended. Fennick has put a pot of heather at the end of it.' },
    ] },
  'heather-holm-hut': { isle: 'heather-holm', down: 'heather-holm', bg: '#2a2016', edge: ['#5a4630', '#3a2a1a'], floor: { x0: 60, x1: 900, y0: 410, y1: 570 }, spawn: { x: 180, y: 500 }, rise: { decks: [[400, 850, 410, 458, .26]], steps: [[400, 850, 458, 482, 0, .26, 'y-']] },   // (levels: 94-garden-world-5rooms.js)
    water: null, blocks: [[640, 430, 100, 20]],
    say: 'Inside the hut: a stove, a kettle, books in piles, and in the good chair by the window, a very old tortoise in a knitted waistcoat.',
    how: 'Talk to Fennick. He likes news from the mainland: something you grew, brought out. The door out is on the left.',
    spots: [
      { id: 'fennick', kind: 'story', story: 'fennick', x: 560, y: 452, w: 140, h: 130, tip: 'Talk to Fennick' },
    ] },
  'mist-holm': { isle: 'mist-holm', bg: '#b8c0c0', edge: ['#e8ecec', '#8a9498'], floor: { x0: 128, x1: 900, y0: 432, y1: 572 }, spawn: { x: 178, y: 522 },
    water: { cy: 56, e: [[780, 546, 140, 24]] }, blocks: [[520, 456, 90, 14]],
    say: 'The Mist Holm. Alders dripping, a walled garden still in bloom, a bench, and a shelter with an old weather log hung on a nail. One page is missing.',
    how: 'Find the log’s missing page somewhere about the garden. Pick a poppy. When the fog lifts, the holm goes with it.',
    spots: [
      { id: 'log', kind: 'log', x: 340, y: 452, w: 90, h: 120, tip: 'The weather log' },
      { id: 'page-a', kind: 'page', x: 520, y: 470, w: 100, h: 40, tip: 'Under the bench' },
      { id: 'page-b', kind: 'page', x: 690, y: 452, w: 60, h: 60, tip: 'A jar on the wall' },
      { id: 'page-c', kind: 'page', x: 240, y: 560, w: 80, h: 36, tip: 'The seed trays' },
      { id: 'poppy', kind: 'pick', x: 610, y: 548, w: 80, h: 50, tip: 'Pick a mist poppy', line: 'A mist poppy, its petals the colour of the fog, open only on mornings like this. A seed for home.' },
      { id: 'birds', kind: 'watch', x: 830, y: 444, w: 120, h: 110, tip: 'Watch the alders', see: ['wren', 'goldcrest', 'grey-heron'], lines: ['A wren in the alders, far too loud for its size.', 'A goldcrest, the smallest bird there is, hanging upside down from a twig.', 'A grey heron standing on the jetty’s end in the fog, like a man waiting for a boat.'] },
    ] },
});
/** An isle scene's room row (made once). */
function _gsiRow(sid) {
  const sc = GSI_SCENES[sid]; if (!sc) return null;
  let R = _gsi.rows.get(sid); if (R) return R;
  const I = gardenSeaIsle(sc.isle);
  const name = sid === 'bird-stack-top' ? 'The top of the Bird Stack' : sid === 'heather-holm-hut' ? 'Fennick’s hut' : I.name;
  R = { id: 'isle-' + sid, at: 'sea-isle', name, isle: I.id, scene: sid, outdoor: sid !== 'heather-holm-hut', play: 'isle', door: 'water',   // (at: no prop has it, so the rooms' 'Go in too' never offers a way there: you sail out, or go with the helm)
    bg: sc.bg, edge: sc.edge, floor: sc.floor, spawn: sc.spawn, blocks: sc.blocks, rise: sc.rise,
    say: sc.say, how: sc.how, sym: () => _gsiSym(I), art: () => (typeof gardenSeaIsleArtSvg === 'function' ? gardenSeaIsleArtSvg(sid) : `<rect width="960" height="600" fill="${sc.bg}"/>`),
    water: sc.water ? { room: I.id, cy: sc.water.cy, kinds: I.fish.slice(), e: sc.water.e.map(e => e.slice()) } : null, down: sc.down || '' };
  _gsi.rows.set(sid, R);
  return R;
}
function gardenRoomRowExtra(id) { const m = /^isle-([a-z-]+)$/.exec(String(id || '')); return m ? _gsiRow(m[1]) : null; }
function gardenRoomRowsExtra() { return Object.keys(GSI_SCENES).map(_gsiRow).filter(Boolean); }
/** The little picture of an isle (the fade, the chip when a friend goes there). */
function _gsiSym(I) {
  const s = I ? I.sil : '';
  if (s === 'light') return '<path d="M-22 0Q-18 -8 -8 -12Q4 -16 14 -10Q20 -6 24 0Z" fill="#2a3440"/><rect x="-4" y="-34" width="9" height="22" fill="#3a4450"/><path d="M-7 -34h15l-3 -5h-9z" fill="#3a4450"/><rect x="-2" y="-30" width="5" height="5" fill="#ffe7a0"/>';
  if (s === 'stack') return '<path d="M-14 0L-10 -24Q-8 -44 -2 -50Q6 -52 10 -46Q12 -30 14 -12L16 0Z" fill="#3a4450"/><path d="M-2 -50Q6 -52 10 -46Q4 -46 -2 -48Z" fill="#6a9a5a"/><path d="M14 -40q2 -2 4 0q2 -2 4 0M-20 -30q2 -2 4 0q2 -2 4 0" stroke="#3a4450" stroke-width="1" fill="none"/>';
  if (s === 'holm') return '<path d="M-26 0Q-20 -12 -6 -16Q8 -20 20 -12Q26 -6 28 0Z" fill="#5a7a4a"/><rect x="4" y="-22" width="8" height="7" fill="#4a4036"/><path d="M8 -24q-3 -6 1 -12" stroke="#e8ecec" stroke-width="1.6" fill="none"/>';
  if (s === 'mist') return '<path d="M-24 0Q-16 -10 -4 -12Q10 -14 22 -6Q26 -3 28 0Z" fill="#8a9498"/><ellipse cx="0" cy="-8" rx="30" ry="9" fill="#ffffff" opacity=".6"/>';
  return '<path d="M-28 0Q-20 -5 -8 -6Q6 -9 18 -5Q26 -3 30 0Z" fill="#2a3440"/><ellipse cx="-6" cy="-8" rx="4" ry="3" fill="#5a6470"/><ellipse cx="8" cy="-8.4" rx="4" ry="3" fill="#5a6470"/>';
}

/* ---------- the seamark's buttons on your boat's corner: sail out, land at the Mist Holm ---------- */
/** The seamark your boat is at (within reach), or null. */
function _gsiSeamarkNear(B) { try { let best = null, bd = GSI.reach * (typeof _gsea6 === 'function' && _gsea6() ? 1.7 : 1); for (const t of gardenAffordThings()) { if (t.kind !== 'seamark') continue; const d = Math.hypot(t.x - B.x, t.y - B.y); if (d < bd) { bd = d; best = t; } } return best; } catch (e) { return null; } }
function _gsiLevel() { try { return gardenHere().level.level; } catch (e) { return 1; } }
function gardenSeaHudExtra(B, M) {
  if (!B || !M || !B.mine || (typeof _gsea !== 'undefined' && _gsea.anim)) return null;
  const out = [];
  if (gardenSeaFogOn() && _gsi.holm && Math.hypot(_gsi.holm.x - B.x, _gsi.holm.y - B.y) < GSI.holmReach) out.push(['holm', 'Tie up at the jetty', 'anchor', true]);
  const t = _gsiSeamarkNear(B), list = gardenSeaIslesOf(t); if (!t || !list.length) return out;
  if (B.type !== 'dinghy' || (B.look.stage | 0) < 3) return out;   // (the swell's own line says why: a keel)
  let any = false;
  for (const id of list) { const I = gardenSeaIsle(id); if (!I || !gardenSeaIsleSeen(id)) continue; any = true; out.push(['out:' + id, 'Sail out to ' + I.name.replace(/^The /, 'the '), 'ship', false]); }
  if (!any) out.push(['outq', 'The open sea', 'waves', false]);
  return out;
}
function gardenSeaHudAct(a) {
  if (a === 'holm') { _gsiHolmLand(); return true; }
  if (a === 'outq') { _gseaSay('openq', 'Nothing but open sea that way, as far as you can tell from down here. Look out from somewhere high first: then you will know what lies out there.', 6500, 2000); return true; }
  const m = /^out:([a-z-]+)$/.exec(String(a || '')); if (!m) return false;
  gardenSeaSailOut(m[1]); return true;
}
/** Sail out from the seamark your boat is at, to an isle on its row. */
function gardenSeaSailOut(id) {
  const M = typeof _gsea !== 'undefined' && _gsea.me, B = M && M.boat, I = gardenSeaIsle(id); if (!B || !B.mine || !I) return false;
  const t = _gsiSeamarkNear(B); if (!t || !gardenSeaIslesOf(t).includes(I.id)) { _gseaSay('far', 'Get her to the buoy first.', 3200, 1500); return false; }
  if ((B.look.stage | 0) < 3) { _gseaSay('keel', 'She needs a keel for the open sea.', 3600, 2000); return false; }
  if (I.level > _gsiLevel()) { _gseaSay('lvl', I.name + ' is a long way out. Your garden needs to be level ' + I.level + ' before she will make it.', 5600, 2000); return false; }
  let m = null; try { m = gardenHere(); } catch (e) { m = null; }
  if (m && m.rain && m.rain.now && typeof gardenEventOn === 'function' && gardenEventOn('storm')) { _gseaSay('storm', 'The swell is breaking right over the buoy. Not today.', 5200, 2000); return false; }
  B.v = 0; B.w = 0; B.target = null; B.auto = null; B.anchored = true;
  try { gardenSfx('bell'); } catch (e) { /* quiet */ }
  _gsiGo(_gsiRow(I.scenes[0]), I.name, 'Out past the buoy, the swell long and easy under her.');
  return true;
}
/** A fade with the isle's name, then in. */
function _gsiGo(R, title, sub) {
  if (!R) return false;
  const go = () => { try { gardenRoomEnter(R); } catch (e) { console.error('[garden isles]', e); } };
  if (!(typeof gardenMotionOn !== 'function' || gardenMotionOn())) { gardenRoomThrough(R, 0, go); return true; }
  const el = document.createElement('div'); el.className = 'grm-through gsi-through'; el.style.setProperty('--grm-c', R.bg || '#1c3a46');
  el.innerHTML = `<i></i><b><svg viewBox="-40 -60 80 66" width="120" height="100" aria-hidden="true">${R.sym ? R.sym() : ''}</svg></b><span>${esc(title || R.name)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}`;
  document.body.appendChild(el);
  gardenRoomThrough(R, 700, go, el);
  return true;
}

/* ---------- on an isle: the rooms' engine, one play for every scene ---------- */
function _gsiScene(R) { return GSI_SCENES[R && R.scene] || null; }
function _gsiGuest() { return typeof gpVisiting === 'function' && gpVisiting(); }
function _gsiDayKey(R, k) { return 'sea.' + R.isle + '.' + k; }
function _gsiSay(t, ms) { try { _grmSay(t, ms || Math.max(5600, String(t).length * 70)); } catch (e) { /* no room */ } }
/** A mooring there (the host's on a visit: their snapshot's isle bits). */
function _gsiMoored(isle) {
  if (_gsiGuest()) { try { const s = typeof _gdvSnap === 'function' ? _gdvSnap() : null, raw = s && s.sea, c = typeof gardenSeaSnapClean === 'function' ? gardenSeaSnapClean(raw) : null, r = c && c.m && c.m.find(q => q[0] === isle); return !!(r && (r[1] & GSEA_BIT.moor)); } catch (e) { return false; } }
  try { return gardenHas('sea:moor:' + isle) > 0; } catch (e) { return false; }
}
GRM_PLAY.isle = {
  begin(R, S) {
    const sc = _gsiScene(R), I = gardenSeaIsle(R.isle); S.sc = sc; S.I = I; S.t = 0; S.k = 0; S.anim = {}; S.won = false;
    S.leave = () => { _gsiLeft(R, S); };
    try { const b = _grm.root && _grm.root.querySelector('.ee-leave'); if (b) { const span = b.querySelector('span'); if (span) span.textContent = R.down ? 'Go back down' : 'Sail home'; else b.textContent = R.down ? 'Go back down' : 'Sail home'; if (R.down) b.onclick = () => _gsiDown(R); } } catch (e) { /* the button as it is */ }
    if (!R.down) _gsiLanded(R, S, I);
    if (R.scene === 'bird-stack-top') { S.count = { on: false, n: 0, mine: 0, birds: [], next: 0, end: 0 }; }
    if (R.scene === 'mist-holm') { S.page = ['page-a', 'page-b', 'page-c'][gardenHash('holm-page|' + _gdToday()) % 3]; }
    _gsi.cur = { R, S };
  },
  spots(R, S) {
    const out = [], sc = S.sc; if (!sc) return out;
    for (const q of sc.spots) {
      if (q.kind === 'page' && (q.id !== S.page || _gsiPageToday())) continue;
      if (q.kind === 'find' && q.needStory && !(gardenSeaIsleBits(R.isle) & GSEA_BIT.story)) continue;
      if (q.kind === 'tide' && !(typeof window !== 'undefined' && window.GardenTide && GardenTide.lowNow && GardenTide.lowNow())) continue;   // (only at low water, the strand's own tide: 94-garden-tide-0rules.js)
      if (q.kind === 'story' && q.story === 'seal' && (gardenSeaIsleBits(R.isle) & GSEA_BIT.story)) continue;
      const art = typeof gardenSeaIsleSpotArt === 'function' ? gardenSeaIsleSpotArt(R, S, q) : '';
      out.push({ id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, tip: _gsiTip(R, S, q), art: art || '', now: q.kind === 'count' && S.count && S.count.on });
    }
    if (S.count && S.count.on) for (const b of S.count.birds) if (!b.got) out.push({ id: 'puffin-' + b.i, x: b.x, y: b.y + 14, w: 46, h: 40, now: true, tip: 'A puffin!', art: typeof gardenSeaPuffinArt === 'function' ? gardenSeaPuffinArt(b) : '' });
    return out;
  },
  act(R, S, id) { try { _gsiAct(R, S, String(id)); } catch (e) { console.error('[garden isles]', e); } },
  frame(R, S, dt) { try { _gsiRoomFrame(R, S, dt); } catch (e) { console.error('[garden isles]', e); } },
  tap(R, S, p) {   // (the door of a second scene goes back down, not home)
    if (!R.down) return false;
    const D = GRM.door; if (p.x >= D.x0 - 6 && p.x <= D.x1 + 6 && p.y >= D.y0 - 20 && p.y <= D.y1 + 6) { _grmWalk(D.x, D.y, () => _gsiDown(R)); return true; }
    return false;
  },
  key(R, S, k) { if (!R.down || !(k === 'e' || k === 'Enter' || k === ' ')) return false; const M = _grm.me; if (M && Math.hypot(M.x - GRM.door.x, M.y - GRM.door.y) < 70) { _gsiDown(R); return true; } return false; },
  esc(R) { if (R.down) { _gsiDown(R); return true; } return false; },
};
function _gsiTip(R, S, q) {
  if (q.kind === 'build') return _gsiMoored(R.isle) ? q.tip : q.tip + ': build a mooring';
  return q.tip || '';
}
/** Landed: the first time pays and opens the isle's page; every time, the crew hear it and the chart knows. */
function _gsiLanded(R, S, I) {
  const first = gardenSeaIsleMark(I.id, GSEA_BIT.landed); gardenSeaIsleMark(I.id, GSEA_BIT.seen);
  if (first && !_gsiGuest()) {
    const g = _gdG(), lk = 'sea.land.' + I.id;
    if (!g.led[lk] && !g.seen['pl.' + lk]) { g.led[lk] = { d: _gdToday(), k: 'pl', c: GSI.landCoins, x: GSI.landXp, n: 1 }; g.seen['pl.' + lk] = _gdToday(); }
    const earn = {}; for (const [part, n] of Object.entries(I.earn || {})) earn['sea:paint:' + part + n] = 1;
    if (Object.keys(earn).length) try { gpGrant('sea-paint-' + I.id, earn); } catch (e) { /* later */ }
    try { _gdSave(); } catch (e) { /* later */ }
    setTimeout(() => { try { gardenToast('You landed on ' + I.name.replace(/^The /, 'the ') + '! ' + GSI.landCoins + ' coins, and a new page in your Field Journal. Your little boat can wear its colours now.', { icon: 'ship', timeout: 8000 }); gardenSfx('cheer'); } catch (e) { /* quiet */ } }, 1600);
    try { if (typeof _gseaFirst === 'function') _gseaFirst('sailout'); } catch (e) { /* fine */ }
  }
  try { if (typeof gardenTickSoon === 'function') gardenTickSoon(); } catch (e) { /* later */ }
}
/** From one scene of an isle to the other (up the stair, in at the hut's door, and back): under a fade, so the vale never shows between. */
function _gsiSwap(R, to, words) {
  if (!to || _gsi.swap) return;
  _gsi.swap = true;
  const motion = typeof gardenMotionOn !== 'function' || gardenMotionOn();
  let el = null; if (motion) { el = document.createElement('div'); el.className = 'grm-through gsi-through'; el.style.setProperty('--grm-c', to.bg || '#1c3a46'); el.innerHTML = '<i></i><span>' + esc(words || to.name) + '</span>'; document.body.appendChild(el); }
  gardenRoomThrough(to, motion ? 640 : 0, () => {
    try { if (window.GardenNative && GardenNative.inRoom() && GardenNative.swapRoom(to)) { _gsi.swap = false; return; } } catch (e) { console.error('[garden isles]', e); }
    try { if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.leave(); else gardenRoomLeave(); } catch (e) { /* out */ }
    setTimeout(() => { _gsi.swap = false; try { gardenRoomEnter(to); } catch (e) { console.error('[garden isles]', e); } }, motion ? 120 : 460);
  }, el);
}
function _gsiDown(R) { _gsiSwap(R, _gsiRow(R.down), R.down === 'heather-holm' ? 'Out into the heather' : 'Back down the stair'); }
function _gsiUp(R, sid) { const to = _gsiRow(sid); _gsiSwap(R, to, sid === 'heather-holm-hut' ? 'A voice says “Come in, come in”' : 'Up the stair cut in the rock'); }
/** Out of an isle's scene (home, or to its other scene): the boat is where she was, at the buoy, the wind behind her. */
function _gsiLeft(R, S) {
  _gsi.cur = null;
  if (_gsi.swap || R.down) return;
  const M = typeof _gsea !== 'undefined' && _gsea.me, B = M && M.boat; if (!B) return;
  setTimeout(() => {
    try {
      if (!B.mine) return;
      B.anchored = false; B.v = 0.3;
      const h = B.home && B.home.dock; if (h) B.h = Math.atan2(h.y - B.y, h.x - B.x) * 180 / Math.PI;
      if (R.scene === 'mist-holm' && !gardenSeaFogOn()) { B.auto = 'home'; _gseaSay('drift', 'The fog has gone, and so has the holm. She drifts you gently home.', 5600, 0); }
      else _gseaSay('home', 'Home on the wind.', 2600, 2000);
      _gseaHud(true);
    } catch (e) { /* as she is */ }
  }, 300);
}
/** A click on a spot. */
function _gsiAct(R, S, id) {
  const q = S.sc && S.sc.spots.find(r => r.id === id), I = S.I;
  if (id.startsWith('puffin-')) { _gsiPuffinGot(R, S, Number(id.slice(7))); return; }
  if (!q) return;
  if (q.kind === 'watch') {
    const list = q.see || [], n = list.length ? (S.anim[q.id] = ((S.anim[q.id] || 0) + 1)) - 1 : 0, who = list.length ? list[n % list.length] : '';
    const line = q.lines ? q.lines[n % q.lines.length] : q.line;
    S.anim[q.id + ':t'] = S.t;
    _gsiSay(line);
    if (who) try { gardenLifeFound('c', who, { userAction: true }); } catch (e) { /* the book later */ }
    _gsiPageCheck(I);
    return;
  }
  if (q.kind === 'pick') {
    const plant = I.plant, got = _grGive(_gsiDayKey(R, 'pick'), { ['seed:' + plant]: 1, x: 1 });
    _gsiSay(got ? q.line : 'You have picked here today. It will have grown back by tomorrow.');
    if (got) { try { gardenSfx('pick'); } catch (e) { /* quiet */ } if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst(); }
    return;
  }
  if (q.kind === 'find') {
    const have = typeof gardenLifeHas === 'function' && gardenLifeHas('k', I.keep);
    if (have) { _gsiSay(q.none || 'Nothing more here.'); return; }
    try { gardenLifeFound('k', I.keep, { userAction: true }); } catch (e) { /* later */ }
    _gsiSay(q.line); if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
    return;
  }
  if (q.kind === 'tide') {
    const got = _grGive(_gsiDayKey(R, 'pool'), { 'mat:stone': 1, x: 2 });
    _gsiSay(got ? q.line : 'The pool at low water: the anemone, the prawn, the blenny. You have had its stone today.');
    return;
  }
  if (q.kind === 'gift') {
    const got = _grGive(_gsiDayKey(R, 'gift'), Object.assign({}, I.gift, { x: 2 }));
    _gsiSay(got ? q.line + ' You take it home.' : (q.none || 'Your pockets are full for today.'));
    if (got) { try { _glSound('twinkle'); gardenTickSoon(); } catch (e) { /* quiet */ } }
    return;
  }
  if (q.kind === 'build') { _gsiBuild(R, S, q); return; }
  if (q.kind === 'stair') { _gsiUp(R, q.to); return; }
  if (q.kind === 'count') { _gsiCountStart(R, S); return; }
  if (q.kind === 'story') { _gsiStory(R, S, q); return; }
  if (q.kind === 'log') { _gsiLog(R, S); return; }
  if (q.kind === 'page') { _gsiPageFound(R, S); return; }
}
/** A page is full once its fish are caught and its birds and beasts seen: the isle's bit 8 (friends see it). */
function _gsiPageCheck(I) { try { if (typeof gardenJournalPageState === 'function' && gardenJournalPageState(I.id).done) gardenSeaIsleMark(I.id, GSEA_BIT.page); } catch (e) { /* later */ } }

/* ---------- moorings: your own pocket, or a friend's (H17) ---------- */
function _gsiCost(I) { const c = I.moor || {}; return { stone: c.stone | 0, timber: c.timber | 0, coins: c.coins | 0 }; }
function _gsiCostWords(c) { const w = []; if (c.stone) w.push(c.stone + ' stone'); if (c.timber) w.push(c.timber + ' timber'); if (c.coins) w.push(c.coins + ' coins'); return w.join(', ').replace(/, ([^,]*)$/, ' and $1'); }
function _gsiBuild(R, S, q) {
  const I = S.I, c = _gsiCost(I);
  if (_gsiMoored(I.id)) { _gsiSay(q.done); return; }
  const have = gardenHas('mat:stone'), tim = gardenHas('mat:timber'), coins = gardenModel().wallet.coins;
  const short = []; if (have < c.stone) short.push((c.stone - have) + ' more stone'); if (tim < c.timber) short.push((c.timber - tim) + ' more timber'); if (coins < c.coins) short.push((c.coins - coins) + ' more coins');
  _grmAsk(q.line + ' ' + I.moorName.charAt(0).toUpperCase() + I.moorName.slice(1) + ': ' + _gsiCostWords(c) + '.', short.length ? ['Not now'] : ['Build it', 'Not now'], (i) => {
    if (short.length) { _gsiSay('You need ' + short.join(' and ') + '.'); return; }
    if (i !== 0) return;
    if (_gsiGuest()) { _gsiBuildForFriend(R, I, c); return; }
    const g = _gdG(), m = gardenModel(), lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]);
    const items = { ['sea:moor:' + I.id]: 1 }; if (c.stone) items['mat:stone'] = -c.stone; if (c.timber) items['mat:timber'] = -c.timber;
    g.led[lk] = { d: m.today, k: 'b', c: _gdCost(c.coins), i: items, x: 6, n: 1 };
    const r = _gdDone('A mooring on ' + I.name.replace(/^The /, 'the ') + ': ' + I.moorName + '.', 'building a mooring', mark, { icon: 'hammer' });
    if (r && r.ok === false) return;
    try { gardenSfx('cheer'); } catch (e) { /* quiet */ } if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
    _gsiSay(q.done); _grmPaint();
  });
}
/** On a visit: the mooring is your friend's for good, paid from your own pocket (gl:do build, held until they say yes). */
function _gsiBuildForFriend(R, I, c) {
  if (typeof _glvIntent !== 'function' || !(typeof _glvLive === 'function' && _glvLive())) { _gsiSay('Build it with them when they are in.'); return; }
  const hi = {}; if (c.stone) hi['mat:stone'] = -c.stone; if (c.timber) hi['mat:timber'] = -c.timber;
  _glvIntent('build', { p: 'sea-mooring-' + I.id, x: 0, y: 0 }, null, Object.assign({ hi }, c.coins ? { c: -c.coins } : {}));
  _gsiSay('You start on the mooring for your friend. It will be theirs for good.');
}
/** H17: a friend's mooring, built here (they paid). */
function gardenSeaBuildFor(ev, put, m) {
  const id = String(ev.p || ''), mm = /^sea-mooring-([a-z-]+)$/.exec(id), I = mm && gardenSeaIsle(mm[1]);
  if (!I || !I.moor) return 'gone';
  if (gardenHas('sea:moor:' + I.id) > 0) return 'have';
  const g = _gdG(), lk = 'gl.l.' + ev.i, mark = _gdMark([['led', lk]]);
  g.led[lk] = { d: m.today, k: 'b', c: 0, x: 0, i: { ['sea:moor:' + I.id]: 1 }, n: 1, by: ev.f };
  try { const A = _gll.actors.get(ev.w); gardenToast((A && A.n ? A.n : 'A friend') + ' built a mooring on ' + I.name.replace(/^The /, 'the ') + ' for you.', { icon: 'hammer' }); } catch (e) { /* quiet */ }
  setTimeout(() => { try { _glhSnapAll(); } catch (e) { /* the next world check */ } }, 60);
  return put(mark, { noUndo: true, sea: id });
}

/* ---------- small stories ---------- */
function _gsiStory(R, S, q) {
  if (q.story === 'seal') return _gsiSealNet(R, S);
  if (q.story === 'lantern') return _gsiLantern(R, S);
  if (q.story === 'fennick') return _gsiFennick(R, S);
}
/** Others here with you, on this scene (friends in the same room). */
function _gsiOthers() { try { return _grm.m ? [..._grm.m.values()] : []; } catch (e) { return []; } }
/** The young seal with old net round its neck: one holds, one cuts. Two of you, or you and Pip (ask Pip at the slipway). */
function _gsiSealNet(R, S) {
  const I = S.I, step = Number(gpGet('sea.story.seal', 0)) | 0, pip = step >= 2;
  const others = _gsiOthers();
  if (!others.length && !pip) {
    if (!step && !_gsiGuest()) try { gpSet('sea.story.seal', 1); } catch (e) { /* later */ }
    _gsiSay('A young seal with old net caught round its neck, too frightened to let you near. It needs two: one to hold it still, one to cut. Pip would know what to do: ask at the slipway.');
    return;
  }
  const who = others.length ? (others[0].n || 'your friend') : 'Pip';
  S.anim.netT = S.t;
  _gsiSay(who + ' holds the seal still, talking to it softly, and you cut the old net away, strand by strand. It shakes itself, looks at you both, and slides into the sea.', 9000);
  if (gardenSeaIsleMark(I.id, GSEA_BIT.story)) { try { gpSet('sea.story.seal', 3); _grGive('sea.story.seal', { 'mat:timber': 1, x: 6 }); } catch (e) { /* later */ } setTimeout(() => _gsiSay('A while later, out by the gully, a young seal with a pale scar round its neck watches you. It will come and find your harbour.', 8000), 9500); }
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
  _grmPaint();
}
/** The Lantern Rock's light: at dusk or after, trim the wick and light it (two of you at once is quicker). Once lit, it shines in far views at night. */
function _gsiLantern(R, S) {
  const I = S.I, lit = (gardenSeaIsleBits(I.id) & GSEA_BIT.story) > 0;
  let tod = 'day'; try { tod = gardenHere().tod; } catch (e) { tod = 'day'; }
  if (lit) { _gsiSay(tod === 'night' || tod === 'dusk' ? 'Your light, burning steady at the top of the rock. From home you can see it on a clear night.' : 'The sea-light, trimmed and full of oil, waiting for dusk to come round.'); return; }
  if (tod !== 'dusk' && tod !== 'night') { _gsiSay('Up the rungs: an iron lantern gone dark, the wick dry and the glass salted over. Bramble says it’s on her grandfather’s chart. Come back at dusk to light it.'); return; }
  S.lamp = (S.lamp || 0) + (_gsiOthers().length ? 2 : 1);
  if (S.lamp < 3) { _gsiSay(S.lamp === 1 ? 'You climb the rungs, wipe the salt off the glass and trim the wick. It wants a bit more.' : 'You pour the oil in and work the little pump. Nearly.'); return; }
  gardenSeaIsleMark(I.id, GSEA_BIT.story); S.anim.litT = S.t;
  try { _grGive('sea.story.lantern', { 'mat:stone': 1, x: 6 }); gardenSfx('cheer'); } catch (e) { /* quiet */ }
  _gsiSay('A spark, a flame, and the old light opens its eye. It throws a long gold road across the water. From home, on a clear night, you will see it.', 9000);
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
  _grmPaint();
}
/** Old Fennick, the hermit: he rowed out sixty years ago and never quite got round to rowing back. Bring him news from home (something you
 *  grew) three times and he gives you his old sail pattern. */
function _gsiFennick(R, S) {
  const I = S.I, n = Number(gpGet('sea.fennick', 0)) | 0, day = gpGet('sea.fennick.d', '');
  const lines = ['“Rowed out here sixty years ago,” he says, “and never quite got round to rowing back. Is the mainland still there? Good, good.”', '“News, that’s what I miss. Bring me something from your garden, and tell me how it grew.”', '“The light on the Lantern Rock went out the year I came. Somebody ought to see to that.”'];
  if (n >= 3) { _gsiSay('“Three times you have brought me the mainland,” says Fennick. “The sail pattern is yours. Fly it well.” He goes back to his book, pleased.'); return; }
  const crop = typeof _grmCrop === 'function' ? _grmCrop() : '';
  if (_gsiGuest() || !crop || day === _gdToday()) { _gsiSay(day === _gdToday() ? '“Tomorrow,” he says. “I like to think about news for a day.”' : lines[(S.t | 0) % lines.length]); return; }
  _grmAsk(lines[n % lines.length], ['Give him some ' + _grmCropName(crop), 'Not today'], (i) => {
    if (i !== 0) return;
    _gdLed('pl', { i: { [crop]: -1 }, n: 1, w: 'room' }); _gdSave();
    try { gpSet('sea.fennick', n + 1); gpSet('sea.fennick.d', _gdToday()); } catch (e) { /* later */ }
    if (n + 1 >= 3) {
      try { gpGrant('sea-fennick-sail', { 'sea:paint:s7': 1, 'sea:paint:m6': 1 }); } catch (e) { /* later */ }
      gardenSeaIsleMark(I.id, GSEA_BIT.story);
      _gsiSay('He turns the ' + _grmCropName(crop) + ' over in his old hands for a long time. Then he gets up, very slowly, and takes down a folded sail from the rafter. “My old pattern. Heather, and a bee. For your boat.” (The heather sail and the bee are yours to paint.)', 10000);
    } else _gsiSay('“' + _grmCropName(crop).replace(/^./, c => c.toUpperCase()) + ' from the mainland!” He sniffs it, and smiles. “Tell me everything.” You do.', 7000);
    if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
  });
}

/* ---------- the puffin count, on the stack's top: birds fly in, click each. One count for whoever is up there: the same birds at the same moment
   (from when it began, by the common clock), and a bird one of you has clicked is counted for all (GRM_BOTH.isle) ---------- */
function _gsiPuffins() { const L = []; for (let i = 1, t = .4; t < 20; i++) { const r = gardenRand('puff|' + _gdToday() + '|' + i); L.push({ i, x: 240 + r() * 560, y: 438 + r() * 110, t0: t, got: false, gone: false }); t += .7 + r() * .9; } return L; }
function _gsiCountOn(R, S, t0) { const C = S.count; C.on = true; C.n = C.mine = C.got = 0; C.birds = []; C.all = _gsiPuffins(); C.t0 = t0; _gsiSay('Here they come: click each puffin as it lands.', 3000); _grmPaint(); }
GRM_BOTH.isle = {
  w: (S) => S.count ? [S.count.on ? 1 : 0, S.count.t0 || 0, S.count.got || 0].join() : 0,
  r: (R, S, v) => {
    const C = S.count, a = C && /^([01]),(\d{1,4}),(\d{1,10})$/.exec(v); if (!a || a[1] !== '1' || _grmSince(Number(a[2])) > 22) return; const got = Number(a[3]) % 2 ** 30; if (!C.on) _gsiCountOn(R, S, Number(a[2]));
    const fresh = got & ~C.got; if (!fresh) return; const both = C.got | got; C.got = both; C.n = 0; for (const b of C.all) { b.got = !!(both & 1 << b.i); if (b.got) C.n++; } try { gpTone([520], { force: true, len: .07, vol: .03 }); } catch (e) { /* quiet */ }
    if (both !== got) setTimeout(_grmDid, 60);   // (each of you had one the other had not)
  },
};
function _gsiCountStart(R, S) {
  const C = S.count; if (!C || C.on) return;
  if (gpGet('sea.count.d', '') === _gdToday() && !_gsiGuest()) { _gsiSay('You have counted today: ' + (Number(gpGet('sea.count.n', 0)) | 0) + ' puffins. They will all have swapped burrows by tomorrow.'); return; }
  _gsiCountOn(R, S, _grmTenths());
}
function _gsiPuffinGot(R, S, i) {
  const C = S.count; if (!C || !C.on) return; const b = C.birds.find(q => q.i === i); if (!b || b.got) return;
  b.got = true; C.got |= 1 << b.i; C.n++; C.mine++;
  try { gpTone([660 + (C.n % 5) * 70], { force: true, len: 0.09, vol: 0.05 }); } catch (e) { /* quiet */ }
  if (C.n === 1) try { gardenLifeFound('c', 'puffin', { userAction: true }); } catch (e) { /* later */ }
  _grmPaint();
}
function _gsiCountEnd(R, S) {
  const C = S.count; C.on = false; C.birds = [];
  const words = ['none at all', 'one', 'two', 'three', 'four', 'five'][C.n] || String(C.n);
  if (!_gsiGuest()) { try { gpSet('sea.count.d', _gdToday()); gpSet('sea.count.n', C.n); _grGive('sea.count', { 'mat:timber': 1, x: 4 }); } catch (e) { /* later */ } }
  _gsiSay((C.n ? words.charAt(0).toUpperCase() + words.slice(1) + ' puffins' : 'Not a puffin') + (C.n > C.mine ? ', counting everyone’s' : '') + ', and one very cross gull. Wick will want to hear.', 8000);
  _gsiPageCheck(S.I); _grmPaint();
}

/* ---------- the Mist Holm's weather log: seven pages, one a visit day ---------- */
function _gsiPageToday() { return gpGet('sea.holm.d', '') === _gdToday(); }
function _gsiLog(R, S) {
  const w = Number(gpGet('sea.holm.w', 0)) | 0;
  if (w >= 7) { _gsiSay('The weather log, whole: forty years of weather, written down every day by someone long gone. The last page says, in a firm hand: “Fog tomorrow at dawn, if the wind goes round to the south.” You know the fog now.'); return; }
  _gsiSay(_gsiPageToday() ? 'The log, with today’s page back in it. ' + w + ' of its seven loose pages found.' : 'An old weather log on a nail, forty years of it in a steady hand. One page is missing: blown somewhere about the garden.');
}
function _gsiPageFound(R, S) {
  if (_gsiPageToday()) return;
  const w = Math.min(7, (Number(gpGet('sea.holm.w', 0)) | 0) + 1);
  try { gpSet('sea.holm.w', w); gpSet('sea.holm.d', _gdToday()); } catch (e) { /* later */ }
  if (w === 1) try { gardenLifeFound('k', 'weather-log', { userAction: true }); } catch (e) { /* later */ }
  try { _grGive('sea.holm', { x: 4 }); gardenSfx('twinkle'); } catch (e) { /* quiet */ }
  _gsiSay(w >= 7 ? 'The last page! The log is whole. You read the final line: you will know the fog a day ahead now.' : 'A page of the log, damp but readable: “' + ['Fog at dawn. Wind round to the south. Heron on the jetty.', 'Clear and cold. The light on the far rock is out.', 'Fog, thick as wool. A boat went by and did not see me.', 'Rain. Wrens nesting in the wall.', 'Fog. Poppies open. I think they like it.', 'Wind from the west. Mended the bench.'][(w - 1) % 6] + '” (' + w + ' of 7)', 9000);
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
  _grmPaint();
}

/* ---------- each frame in an isle's scene: the count, the fog lifting ---------- */
function _gsiRoomFrame(R, S, dt) {
  S.t += dt;
  const C = S.count;
  if (C && C.on) {
    const e = _grmSince(C.t0), was = C.birds.length; for (const b of C.all) b.gone = !b.got && e - b.t0 > 3.2; C.birds = C.all.filter(b => e >= b.t0 && !b.gone); if (C.birds.length !== was) _grmPaint();
    if (e > 22) { _gsiCountEnd(R, S); _grmDid(); }
  }
  if (R.scene === 'mist-holm' && !gardenSeaFogOn() && !S.lifting) {
    S.lifting = S.t; _gsiSay('The fog is lifting. The holm is going with it: back to the boat.', GSI.lift);
    setTimeout(() => { try { if (_grm.R === R) gardenRoomLeave(); } catch (e) { /* gone */ } }, GSI.lift);
  }
  // spot art that moves (a seal's head, a lamp's flame): a few nodes, written only when they change
  if (typeof gardenSeaIsleSpotFrame === 'function') gardenSeaIsleSpotFrame(R, S, dt);
}

/* ---------- friends: the crew follow the helm out and home; a friend sees where you went ---------- */
if (typeof gardenRoomHear === 'function') {
  const _gsiHear0 = gardenRoomHear;
  gardenRoomHear = function (A, ev) {   // eslint-disable-line no-func-assign
    const r = _gsiHear0(A, ev);
    try {
      if (A && ev && Number.isInteger(ev.tt) && ev.e !== 'do' && (ev.tt !== A.inN || (ev.e === 'out') !== !A.inR)) return r;   // (a word from before)
      if (ev && ev.e === 'in' && Number.isInteger(ev.tt)) { if (A.isleN === ev.tt) return r; A.isleN = ev.tt; }   // (once for each going in, however often it is said)
      const R = gardenRoomRowExtra(ev && ev.i); if (!R || !A || !R.isle) return r;   // (a house of the city is a room as well: nobody sailed there)
      const M = typeof _gsea !== 'undefined' && _gsea.me, crew = M && !M.boat.mine && M.boat.helm === A.w;
      if (ev.e === 'in' && crew && !(_grm.on && _grm.R)) { _gseaSay('follow', (A.n || 'The helm') + ' is sailing out. You go too.', 3000, 0); _gsiGo(R, R.name, ''); }
      else if (ev.e === 'out' && crew && _grm.on && _grm.R && _grm.R.isle === R.isle && !R.down) {   // (out of the isle's first scene: home, unless it was only up the stair or in at the hut's door)
        setTimeout(() => {
          try {
            const now = A.rm && gardenRoomRowExtra(A.rm); if (now && now.isle === R.isle) return;
            if (!(_grm.R && _grm.R.isle === R.isle)) return;
            _gsiSay((A.n || 'The helm') + ' is pushing off. Back to the boat.', 2600);
            setTimeout(() => { try { if (_grm.R && _grm.R.isle === R.isle) gardenRoomLeave(); } catch (e) { /* gone */ } }, 2200);
          } catch (e) { /* as it is */ }
        }, 1400);
      }
      else if (ev.e === 'in' && !crew && !R.down && Date.now() - _gsi.followT > 20000) { _gsi.followT = Date.now(); try { gardenMessage((A.n || 'A friend') + ' sailed out to ' + R.name.replace(/^The /, 'the ') + '.', { ms: 5200 }); } catch (e) { /* quiet */ } }   // clock-ok: a quiet line now and then
    } catch (e) { /* only a note */ }
    return r;
  };
}

/* ---------- the Mist Holm, out in the fog ---------- */
/** Each frame in the garden: the foghorn and its answer, the veil, the jetty in the white, the keel's way into the swell at a buoy. */
function _gsiFrame() {
  if (typeof _gw === 'undefined' || !_gw.on) { gardenSeaVeil(0); return; }
  const now = performance.now(), inRoom = !!(typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()) || !!(_grm && _grm.on);
  const M = typeof _gsea !== 'undefined' && _gsea.me, B = M && M.boat;
  if (now - _gsi.checkT > 300) {
    _gsi.checkT = now;
    if (B && B.mine) B.outOk = B.type === 'dinghy' && (B.look.stage | 0) >= 3 && !!_gsiSeamarkNear2(B, 3.6);
    const fog = gardenSeaFogOn();
    _gsi.holm = fog && B ? gardenSeaHolmPoint() : null;   // (looked for only once you are out in a boat: the search over the sea is a moment's work, never in a walk)
    _gsiHolmSprite(fog && !inRoom ? _gsi.holm : null);
  }
  if (inRoom) { gardenSeaVeil(0, true); return; }
  const fog = !!_gsi.holm || gardenSeaFogOn();
  // the veil: out in a boat in the fog, closing in the further from home you go
  if (fog && B) { let far = 0; try { far = gardenIslandCoastDistance(B.x, B.y); } catch (e) { far = 0; } const near = _gsi.holm ? Math.hypot(_gsi.holm.x - B.x, _gsi.holm.y - B.y) : 99; gardenSeaVeil(Math.max(3.4, Math.min(9, 9 - far / 45)) + (near < 6 ? (6 - near) * 0.5 : 0)); }
  else if (!_gsi.lamb) gardenSeaVeil(0);
  // the foghorn, every half minute, and the answer from the holm a moment after
  if (fog && !document.hidden) {
    const beat = Math.floor(_gdNow() / GSI.hornEvery); if (_gsi.beat !== beat) { _gsi.beat = beat; _gsi.hornT = now; _gsiHorn(false);   // (by the garden's clock: it sounds for both at once)
      _gsi.answerT = now + GSI.answerLag; }
    if (_gsi.answerT && now > _gsi.answerT) { _gsi.answerT = 0; if (_gsi.holm) _gsiHorn(true); }
  }
  _gsiRingFrame(now);
}
function _gsiSeamarkNear2(B, r) { try { for (const t of gardenAffordThings()) if (t.kind === 'seamark' && Math.hypot(t.x - B.x, t.y - B.y) < r) return t; } catch (e) { /* none */ } return null; }
if (typeof gartActFrame === 'function') {
  const _gsiF0 = gartActFrame;
  gartActFrame = function () { try { _gsiFrame(); } catch (e) { console.error('[garden isles]', e); } return _gsiF0(); };   // eslint-disable-line no-func-assign
}
/** The horn: the lighthouse's (two low notes, from wherever a lighthouse stands), or the holm's answer (fainter, from where it is),
 *  panned left or right by where it lies on your screen. Only with the garden's sounds on; a ring shows it either way. */
function _gsiHorn(answer) {
  let at = null;
  if (answer) at = _gsi.holm;
  else { try { const t = gardenAffordThings().find(q => q.kind === 'lighthouse'); if (t) at = { x: t.x, y: t.y }; } catch (e) { at = null; } }
  if (!at) return;
  const d = Math.hypot(at.x - _gw.px, at.y - _gw.py), vol = (answer ? 0.05 : 0.09) * Math.max(0.15, Math.min(1, 1.4 - d / 50));
  const cam = _gw.cam, W = GARDEN_WORLD, sx = cam && cam.w ? ((at.x * W.cellW - cam.x) / cam.w) * 2 - 1 : 0, pan = gardenPanOf(at.x, at.y, Math.max(-0.9, Math.min(0.9, sx)));
  if (answer) _gsi.ring = { t0: performance.now(), at };
  try {
    if (typeof _gmG !== 'function' || !_gmG().prefs.sounds) return;
    const ac = gardenAudioContext(); if (!ac) return;
    const out = typeof gardenSoundOut === 'function' ? gardenSoundOut(ac) : ac.destination, p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (p) { p.pan.value = pan; p.connect(out); }
    const t0 = ac.currentTime + 0.02;
    for (const [f, at2, len] of (answer ? [[146.8, 0, 1.4], [130.8, 1.6, 1.8]] : [[110, 0, 1.6], [98, 1.9, 2.1]])) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
      o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f / 2; lp.type = 'lowpass'; lp.frequency.value = answer ? 420 : 620;
      const s = t0 + at2; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.25); g.gain.setValueAtTime(vol, s + len - 0.4); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(p || out); o.start(s); o2.start(s); o.stop(s + len + 0.05); o2.stop(s + len + 0.05);
    }
  } catch (e) { /* no sound, no matter */ }
}
/** The answer's ring, pulsing at the edge of the screen it came from (for those with the sound off, and everyone). */
function _gsiRingFrame(now) {
  const R = _gsi.ring; let el = _gsi.ringEl && _gsi.ringEl.isConnected ? _gsi.ringEl : null;
  if (!R || now - R.t0 > 3600) { if (el && !el.hidden) el.hidden = true; if (R && now - R.t0 > 3600) _gsi.ring = null; return; }
  const box = typeof _gdgBox === 'function' ? _gdgBox() : null; if (!box) return;
  if (!el || el.parentNode !== box) { el = document.createElement('div'); el.className = 'gsi-ring'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><i></i><span>a horn answers</span>'; box.appendChild(el); _gsi.ringEl = el; }
  const cam = _gw.cam, W = GARDEN_WORLD; if (!cam || !cam.w) return;
  const bw = box.clientWidth || 800, bh = box.clientHeight || 600; let sx = (R.at.x * W.cellW - cam.x) / cam.w * bw, sy = (W.sky + R.at.y * W.cellH - cam.y) / cam.h * bh;
  const side = gardenEdgeOf(R.at.x, R.at.y, bw, bh); if (side) [sx, sy] = side;
  const x = Math.max(60, Math.min(bw - 60, sx)), y = Math.max(70, Math.min(bh - 70, sy)), tf = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  if (el._tf !== tf) { el._tf = tf; el.style.transform = tf; }
  el.hidden = false;
}
/** The jetty and its alders, out in the fog at the holm's point: drawn in the world so it comes out of the white as you near it. */
function _gsiHolmSprite(p) {
  const key = p ? p.x + ',' + p.y : '';
  if (key === _gsi.holmKey) return;
  _gsi.holmKey = key;
  if (_gsi.holmSpr) { try { _gsi.holmSpr.remove(); } catch (e) { /* gone */ } _gsi.holmSpr = null; }
  if (!p || typeof gardenWorldAdd !== 'function') return;
  const svg = typeof gardenSeaHolmSvg === 'function' ? gardenSeaHolmSvg() : '';
  if (!svg) return;
  _gsi.holmSpr = gardenWorldAdd({ id: 'gsi-holm', svg, x: p.x, y: p.y, lift: 0, still: true });
}
function gardenSeaAfloatExtra(out) { if (_gsi.holm && gardenSeaFogOn()) out.push({ x: _gsi.holm.x + 0.6, y: _gsi.holm.y - 0.2, rx: 1.4, ry: 0.55 }); }
/** At the jetty: the Mist Holm. */
function _gsiHolmLand() {
  const M = typeof _gsea !== 'undefined' && _gsea.me, B = M && M.boat; if (!B || !_gsi.holm || !gardenSeaFogOn()) return;
  B.v = 0; B.w = 0; B.target = null; B.auto = null; B.anchored = true;
  gardenSeaIsleMark('mist-holm', GSEA_BIT.seen);
  _gsiGo(_gsiRow('mist-holm'), 'The Mist Holm', 'A stone jetty, out of the white.');
}
/* the veil: one soft picture round you, the fog beyond (512 px, made once); only while it is wanted */
function gardenSeaVeil(r, now) {
  const S = typeof GardenNative !== 'undefined' && GardenNative.scene && GardenNative.scene(); if (!S) return;
  const V = _gsi.veil;
  if (!(r > 0)) { if (V && V.im.visible) { _gsi.veilK = now ? 0 : Math.max(0, _gsi.veilK - 0.04); V.im.setAlpha(_gsi.veilK); if (_gsi.veilK <= 0) { V.im.setVisible(false); _gsi.veilR = 0; } } return; }
  if (!V || !V.im.scene) {
    const key = 'gsi-veil2';
    if (!S.textures.exists(key)) { const c = document.createElement('canvas'); c.width = c.height = 512; const cx = c.getContext('2d'), g = cx.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(236,240,240,0)'); g.addColorStop(0.07, 'rgba(236,240,240,0)'); g.addColorStop(0.1, 'rgba(234,238,238,.42)'); g.addColorStop(0.14, 'rgba(232,236,236,.8)'); g.addColorStop(0.19, 'rgba(230,234,234,.95)'); g.addColorStop(0.3, 'rgba(228,232,232,1)'); g.addColorStop(1, 'rgba(228,232,232,1)'); cx.fillStyle = g; cx.fillRect(0, 0, 512, 512); S.textures.addCanvas(key, c); }
    const im = S.add.image(0, 0, key).setDepth(79950).setAlpha(0); _gsi.veil = { im }; _gsi.veilK = 0;
  }
  const im = _gsi.veil.im, W = GARDEN_WORLD;
  if (!_gsi.veilR) _gsi.veilR = r; else _gsi.veilR += (r - _gsi.veilR) * 0.04;
  // the clear middle is r cells, but never more than a share of what is on screen: zoomed in (a boat fills the view) five cells would
  // reach past the screen's edge and the fog would never show. A fifth of the view across at r 3.4 (deep sea), a little more nearer land.
  const cam = typeof _gw !== 'undefined' && _gw.cam && _gw.cam.w > 0 && _gw.cam.h > 0 ? _gw.cam : null, view = cam ? Math.min(0.2 * cam.w, 0.26 * cam.h) : 3.4 * W.cellW;
  const clear = Math.min(_gsi.veilR * W.cellW, view * (0.55 + 0.45 * _gsi.veilR / 3.4)), k = clear / (256 * 0.07);   // (the clear middle is 0.07 of the picture's half-width; thick fog by twice that, and the picture's own edge far off the screen)
  im.setVisible(true); im.setPosition(_gw.px * W.cellW, W.sky + _gw.py * W.cellH - 20); im.setScale(Math.max(1, k), Math.max(1, k) * 0.78);
  _gsi.veilK = Math.min(1, _gsi.veilK + 0.03); im.setAlpha(_gsi.veilK);
  // beyond the picture's own edge the fog goes on: a big pale rectangle behind it would be a second image; its edge is far off-screen at these sizes
}
if (typeof gardenWorldStop === 'function') {
  const _gsiStop0 = gardenWorldStop;
  gardenWorldStop = function (keepOn) { if (!keepOn) { try { if (_gsi.veil) { _gsi.veil.im.destroy(); _gsi.veil = null; } } catch (e) { _gsi.veil = null; } _gsi.holmKey = ''; _gsi.holmSpr = null; } return _gsiStop0(keepOn); };   // eslint-disable-line no-func-assign
}

/* ---------- "Fog tomorrow": the angler sniffs the air of an evening; with the whole log, you know it yourself ---------- */
function _gsiFogWord() {
  try {
    const m = gardenHere(), E = typeof eveNow === 'function' ? eveNow() : null; if (m.visit || E && E.u > -60 && E.u < 60) return;   /* (not over the last seconds of an evening and its word) */
    if (m.tod !== 'dusk' && m.tod !== 'night') return;
    if (!gardenSeaFogTomorrow(m) || gpGet('sea.fogsaid', '') === m.today) return;
    try { gpSet('sea.fogsaid', m.today); } catch (e) { /* later */ }
    const log = (Number(gpGet('sea.holm.w', 0)) | 0) >= 7;
    gardenMessage(log ? 'Fog tomorrow at dawn: the wind is going round to the south, as the old log says. The Mist Holm will be out there.' : 'The old angler sniffs the air. “Fog at dawn tomorrow, you mark my words.”', { ms: 8000 });
  } catch (e) { /* later */ }
}
wdMod({ id: 'sea-fog-word', fun: false, visit: false, tick() { _gsiFogWord(); } });

/* ---------- Bramble's sea chart: the coast, the buoys, and what lies out past them ---------- */
function gardenSeaChartOpen() {
  const W = GARDEN_WORLD;
  let D = null; try { D = gardenIslandData(); } catch (e) { D = null; }
  const N = (v) => Math.round(v * 10) / 10;
  let land = '', fresh = '';
  try { for (const ring of (D && D.coast && D.coast.land) || []) if (Array.isArray(ring) && ring.length > 2) land += 'M' + ring.map(p => N(p[0]) + ' ' + N(p[1])).join('L') + 'Z'; } catch (e) { land = ''; }
  try { for (const f of (D && D.freshwater) || []) { const P = Array.isArray(f.boundary) && f.boundary.length > 2 ? f.boundary : null; if (P) fresh += 'M' + P.map(p => N(p[0]) + ' ' + N(p[1])).join('L') + 'Z'; } } catch (e) { fresh = ''; }
  let marks = '', isles = '';
  try {
    for (const t of gardenAffordThings()) {
      if (t.kind === 'seamark') { marks += `<g transform="translate(${N(t.x)} ${N(t.y)})"><circle r="1.4" fill="#c8392a" stroke="#3a2010" stroke-width=".3"/><path d="M0 -1.4v-2.2M-1 -3.2h2" stroke="#3a2010" stroke-width=".35"/></g>`;
        gardenSeaIslesOf(t).forEach((id, i) => { const I = gardenSeaIsle(id); if (!I) return; const b = gardenSeaIsleBits(id), out = t.y > W.rows * 0.7 ? { x: t.x + (i - 0.5) * 22, y: W.rows + 12 } : { x: W.cols + 12, y: t.y + (i - 0.5) * 22 }; isles += _gsiChartIsle(I, b, out, t); }); }
      if (t.kind === 'lighthouse') marks += `<g transform="translate(${N(t.x)} ${N(t.y)})"><path d="M-.8 0L-.5 -3.4H.5L.8 0Z" fill="#f4f0e6" stroke="#3a2010" stroke-width=".3"/><circle cy="-3.8" r=".7" fill="#e8b040"/></g>`;
    }
  } catch (e) { /* none */ }
  const holm = (Number(gpGet('sea.holm.w', 0)) | 0) > 0 || (gardenSeaIsleBits('mist-holm') & GSEA_BIT.landed) ? `<text x="${W.cols * 0.62}" y="${W.rows - 4}" font-family="Georgia, serif" font-style="italic" font-size="2.6" fill="#7a8a8a">the Mist Holm: only in fog</text>` : '';
  const svg = `<svg viewBox="-4 -4 ${W.cols + 40} ${W.rows + 40}" width="560" height="560" role="img" aria-label="Bramble’s sea chart"><defs><pattern id="gsi-hatch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3L3 0" stroke="#8aa8b4" stroke-width=".25"/></pattern></defs><rect x="-4" y="-4" width="${W.cols + 40}" height="${W.rows + 40}" fill="#efe4c8"/><rect x="-4" y="-4" width="${W.cols + 40}" height="${W.rows + 40}" fill="url(#gsi-hatch)" opacity=".55"/><path d="${land}" fill="#ffffff" opacity=".35" transform="translate(.8 .8)"/><path d="${land}" fill="#e2d4ae" stroke="#6a4a24" stroke-width=".55" stroke-linejoin="round"/><path d="${land}" fill="none" stroke="#8aa8b4" stroke-width="2.2" opacity=".35" transform="translate(0 0)"/><path d="${fresh}" fill="#a8c4cc" stroke="#5a7a88" stroke-width=".3"/>${marks}${isles}${holm}<g transform="translate(${W.cols + 24} 10)"><circle r="7" fill="none" stroke="#6a4a24" stroke-width=".4"/><path d="M0 -6L1.6 0L0 6L-1.6 0Z" fill="#6a4a24"/><text y="-8" text-anchor="middle" font-family="Georgia, serif" font-size="3" fill="#6a4a24">N</text></g><text x="2" y="${W.rows + 32}" font-family="Georgia, serif" font-style="italic" font-size="3" fill="#6a4a24">Bramble’s sea chart, copied from her grandfather’s</text></svg>`;
  void D;
  openDialog({ title: 'Bramble’s sea chart', width: 640, className: 'gd-popup gsi-chart', body(el) { const w = document.createElement('div'); w.className = 'gsi-chart-pic'; w.innerHTML = svg; el.appendChild(w); const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'What lies past the buoys. Look out from somewhere high to sketch a shape in; land there to put its name to it. A boat with a keel sails out at a buoy.'; el.appendChild(p); } });
}
function _gsiChartIsle(I, b, at, buoy) {
  const N = (v) => Math.round(v * 10) / 10, seen = b & (GSEA_BIT.seen | GSEA_BIT.landed), landed = b & GSEA_BIT.landed;
  let s = `<path d="M${N(buoy.x)} ${N(buoy.y)}L${N(at.x)} ${N(at.y)}" stroke="#6a4a24" stroke-width=".3" stroke-dasharray="1.2 1.4" opacity="${seen ? 0.7 : 0.25}"/>`;
  if (!seen) return s + `<text x="${N(at.x)}" y="${N(at.y)}" text-anchor="middle" font-family="Georgia, serif" font-size="4" fill="#a89878">?</text>`;
  s += `<g transform="translate(${N(at.x)} ${N(at.y)}) scale(.16)" opacity="${landed ? 1 : 0.55}">${_gsiSym(I)}</g>`;
  s += `<text x="${N(at.x)}" y="${N(at.y + 5.6)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="2.8" fill="#4a3018">${landed ? esc(I.short) : '? ' + esc(I.short.split(' ')[1] || '')}</text>`;
  if (b & GSEA_BIT.moor) s += `<path d="M${N(at.x + 4)} ${N(at.y - 4)}v-4l2.4 1.2l-2.4 1.2" stroke="#3a2010" stroke-width=".3" fill="#c8392a"/>`;
  return s;
}

/* ---------- the isles' birds and beasts, and their keepsakes: rows of the Field Journal (GL_CREATURE, GL_KEEPSAKE), drawn with the
   life kit's own art. The life engine never spawns them (they are not in GARDEN_CREATURES): you see them out on the isles. ---------- */
function _gsiSealSvg(c, d) {
  const A = GART;
  return `<g transform="translate(0 -4)">${A.P('#000000', A.ell(0, 3.6, 12, 2.4), 0.16)}${A.P(c, 'M-13 1C-13 -4 -6 -7 2 -7C7 -7 11 -6 12.6 -3.4C13.8 -1.2 12.6 1.6 10 2.4C5 3.8 -4 4 -9 3.4C-11.6 3 -13 2.4 -13 1z')}${A.P(A.lt(c, 0.25), 'M-8 -3.4C-3 -6 4 -6.4 9 -4.4C4 -4.6 -2 -4 -8 -3.4z', 0.7)}${A.P(c, 'M8.6 -4.2C9.4 -8.6 12.8 -10.4 15.6 -9.2C18 -8 18.6 -5.2 17.4 -3.2C16 -1.2 12 -1 8.6 -4.2z')}${A.P(d, A.circ(15.8, -7.2, 0.75))}${A.P(d, A.circ(17.8, -5.4, 0.55))}${A.S(d, 0.35, 'M17.6 -4.6l2 -0.4M17.6 -4.2l1.8 0.6', 0.7)}${A.P(d, 'M-13 0.4L-17 -2.4L-16.4 1.6L-17.6 3.6L-13 2.2z', 0.9)}${A.P(d, 'M2 1.6C3 4 5.4 4.6 6.8 3.6C5.6 3.2 4.4 2.6 3.6 1.4z', 0.8)}</g>`;
}
const GSI_BOOK = [
  ['grey-seal', 'Grey seal', 'animal', 'common', ['thing', { svg: _gsiSealSvg('#7a8288', '#2a2e30') }], 'Hauled out on the Seal Skerry. They watch you as much as you watch them.', 'A Roman nose and a long, sad, comical face. It sings to itself on the rocks.'],
  ['eider', 'Eider', 'bird', 'common', ['duck', { body: '#f2f0e8', head: '#2a3a2a', collar: '#8ac0a0', belly: '#1a1a1a', beak: '#8a9a6a', k: 0.95 }], 'Bobbing in the gully off the Seal Skerry.', 'The drake says “ooh” like a surprised uncle. Its down is the softest thing there is.'],
  ['oystercatcher', 'Oystercatcher', 'bird', 'common', ['bird', { body: '#1e1e1e', belly: '#f4f2ec', wing: '#141414', head: '#1e1e1e', beak: '#e8601e', leg: '#e89a8a', k: 0.95, tail: 6 }], 'Piping along the weed on the Seal Skerry.', 'Black and white, with a carrot for a beak and very strong opinions.'],
  ['shag', 'Shag', 'bird', 'uncommon', ['bird', { body: '#1e2a26', belly: '#2a3a34', wing: '#16201c', head: '#1e2a26', beak: '#3a3a30', leg: '#2a2a24', k: 1.05, tail: 9 }], 'Drying its wings on the far rock of the Seal Skerry.', 'A green-black diving bird with a curl on its head, forever hanging its wings out to dry.'],
  ['rock-pipit', 'Rock pipit', 'bird', 'common', ['bird', { body: '#7a7058', belly: '#c8bc98', wing: '#5a5240', head: '#7a7058', beak: '#2e2618', k: 0.7, tail: 7 }], 'On the shelf of the Lantern Rock.', 'Plain as a pebble, and sings as if it were the finest bird in the sea.'],
  ['purple-sandpiper', 'Purple sandpiper', 'bird', 'uncommon', ['bird', { body: '#5a5868', belly: '#d8d4cc', wing: '#48465a', head: '#5a5868', beak: '#c8a040', leg: '#c8a040', k: 0.78, tail: 5 }], 'In the weed at the Lantern Rock’s waterline.', 'So still among the stones you only see it when it moves. Not very purple.'],
  ['basking-seal', 'Common seal', 'animal', 'uncommon', ['thing', { svg: _gsiSealSvg('#8a8070', '#3a3228') }], 'Curled on the low rock by the Lantern Rock.', 'Smaller than the grey, with a dog’s face. It basks curled up like a banana.'],
  ['puffin', 'Puffin', 'bird', 'common', ['bird', { body: '#1a1a1a', belly: '#f6f4ee', wing: '#121212', head: '#f2f0ea', cap: '#1a1a1a', beak: '#e8742c', leg: '#e8742c', k: 0.9, tail: 4 }], 'On the grassy top of the Bird Stack, at their burrows.', 'A clown’s face and a beak like a sweet shop. Wick says they are the most serious birds he knows.'],
  ['guillemot', 'Guillemot', 'bird', 'common', ['bird', { body: '#3a3228', belly: '#f4f2ea', wing: '#2a241c', head: '#3a3228', beak: '#1a1a1a', k: 0.95, tail: 4 }], 'Shoulder to shoulder on the Bird Stack’s ledges.', 'It lays one pointed egg on bare rock, so it rolls round in a circle instead of off.'],
  ['kittiwake', 'Kittiwake', 'bird', 'common', ['bird', { body: '#f4f4f0', belly: '#ffffff', wing: '#a8b0b8', head: '#f8f8f4', beak: '#e8d040', leg: '#1a1a1a', k: 0.9, tail: 6 }], 'Calling its own name from the Bird Stack’s ledges.', 'A gentle gull with ink-dipped wingtips that only ever says its own name.'],
  ['gannet', 'Gannet', 'bird', 'uncommon', ['bird', { body: '#fbfaf4', belly: '#ffffff', wing: '#f0eee6', head: '#f0d890', beak: '#a8b0b8', leg: '#3a3a3a', k: 1.15, tail: 8 }], 'Diving off the Bird Stack, seen from its top.', 'Folds itself up and drops into the sea like a thrown dart, again and again.'],
  ['stonechat', 'Stonechat', 'bird', 'common', ['bird', { body: '#5a4030', belly: '#e88a4a', wing: '#3a2a1e', head: '#1e1a18', bib: '#f4f2ec', beak: '#1a1a1a', k: 0.68, tail: 6 }], 'Ticking from a sprig of gorse on the Heather Holm.', 'Its call is two pebbles knocked together. It never sits anywhere but the very top.'],
  ['mountain-hare', 'Mountain hare', 'animal', 'uncommon', ['rabbit', { c: '#8a7a68', b: '#e8e0d0', k: 1.05 }], 'In the heather of the Heather Holm. Then not there.', 'Brown in summer, white in winter, and gone before you have finished looking.'],
  ['heath-bee', 'Heather bumblebee', 'insect', 'common', ['bee', { band: '#d8a830', dark: '#2a2018', fuzz: 1, k: 0.9 }], 'In the heather of the Heather Holm, all summer.', 'Fennick says the whole hill hums because of these. He is right.'],
  ['wren', 'Wren', 'bird', 'common', ['bird', { body: '#8a6440', belly: '#c8a478', wing: '#6a4a2e', head: '#8a6440', beak: '#3a2a1e', k: 0.6, tail: 5 }], 'In the alders on the Mist Holm.', 'The loudest bird for its size there is. It sings with its whole body.'],
  ['goldcrest', 'Goldcrest', 'bird', 'uncommon', ['bird', { body: '#7a8a4a', belly: '#d8d8a8', wing: '#5a6a34', head: '#7a8a4a', cap: '#f0b830', beak: '#2a2a1e', k: 0.55, tail: 5 }], 'Hanging upside down in the Mist Holm’s alders.', 'The smallest bird there is, with a gold stripe on its head like a lit match.'],
  ['grey-heron', 'Grey heron', 'bird', 'uncommon', ['bird', { body: '#a8acb0', belly: '#e8e8e4', wing: '#7a8088', head: '#f0f0ec', cap: '#2a2a30', beak: '#d8a840', leg: '#a89a7a', k: 1.25, tail: 6 }], 'Standing on the Mist Holm’s jetty in the fog.', 'Stands so still for so long that you start to wonder if it is waiting for a boat.'],
];
for (const [id, name, group, rarity, art, hint, blurb] of GSI_BOOK) {
  try { if (typeof GL_CREATURE !== 'undefined' && !GL_CREATURE.has(id)) GL_CREATURE.set(id, Object.freeze({ id, name, group, rarity, tags: [], habitat: 'ground', art, when: {}, behaviours: [], react: { mark: 'heart' }, book: { hint, blurb }, isle: true })); } catch (e) { /* the book without it */ }
}
const GSI_KEEP = [
  ['seal-stone', 'A stone shaped like a sleeping seal', '#7a8288', 'stone', 'In the weed on the Seal Skerry.'],
  ['lantern-plate', 'The Lantern Rock’s brass plate', '#c8963e', 'drop', 'Washed into the rocks below the sea-light, once it was lit.'],
  ['kittiwake-feather', 'A kittiwake’s feather', '#d8dce0', '', 'On the ledge at the foot of the Bird Stack.'],
  ['heather-honey', 'A jar of heather honey', '#d89a2e', 'drop', 'On the wall by Fennick’s hut, on the Heather Holm.'],
  ['weather-log', 'A page of the Mist Holm’s weather log', '#e8dcc0', 'note', 'Somewhere in the walled garden of the Mist Holm.'],
];
for (const [id, name, c, kind, hint] of GSI_KEEP) { try { if (typeof GL_KEEPSAKE !== 'undefined' && !GL_KEEPSAKE.has(id)) GL_KEEPSAKE.set(id, Object.freeze(Object.assign({ id, name, c, hint, museum: true, sea: true }, kind ? { kind } : {}))); } catch (e) { /* the shelf without it */ } }
/* ---------- the young seal from the net comes to your harbour: in the water off any slipway, by day, now and then diving ---------- */
const _gsiSeal = { spr: null, key: '', t: 0, node: null, head: null };
function _gsiSealDone() {
  try {
    const m = gardenHere();
    if (m.visit) { const s = typeof _gdvSnap === 'function' ? _gdvSnap() : null, c = s && typeof gardenSeaSnapClean === 'function' ? gardenSeaSnapClean(s.sea) : null, r = c && c.m && c.m.find(q => q[0] === 'seal-skerry'); return !!(r && (r[1] & GSEA_BIT.story)); }
    return (gardenSeaIsleBits('seal-skerry') & GSEA_BIT.story) > 0;
  } catch (e) { return false; }
}
function _gsiSealPlace() {
  try {
    const t = gardenAffordThings().find(q => q.kind === 'slipway'); if (!t) return null;
    const fr = (t.front == null ? 90 : t.front) * Math.PI / 180;
    const rests = Object.values(typeof gardenSeaHomes === 'function' ? gardenSeaHomes() : {}).map(h => h.rest);
    const clear = (x, y) => { for (const [dx, dy] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.6], [0, -0.6]]) { const qx = x + dx, qy = y + dy; if (gardenSeaWaterClass(qx, qy) !== 'sea' || gardenSeaOpenEdge(qx, qy)) return false; try { if (typeof gardenPropWalk === 'function' && gardenPropWalk(Math.floor(qx), Math.floor(qy))) return false; } catch (e) { /* none */ } } return !rests.some(r => r && Math.hypot(r.x - x, r.y - y) < 2.4); };   // (open water: never under a pier's deck, by a moored boat)
    for (const along of [4.5, 5.5, 3.6, 6.5, 7.5]) for (const side of [1.6, -1.6, 2.6, -2.6, 0, 3.6, -3.6]) { const x = t.x + Math.cos(fr) * along - Math.sin(fr) * side, y = t.y + Math.sin(fr) * along + Math.cos(fr) * side; if (clear(x, y)) return { x, y }; }
  } catch (e) { /* none */ }
  return null;
}
wdMod({
  id: 'sea-harbour-seal', fun: true, visit: true,
  tick(m) {
    const want = _gsiSealDone() && m && (m.tod === 'day' || m.tod === 'dawn' || m.tod === 'dusk');
    if (!want) { if (_gsiSeal.spr) { try { _gsiSeal.spr.remove(); } catch (e) { /* gone */ } _gsiSeal.spr = null; } return; }
    if (_gsiSeal.spr || typeof wdSprite !== 'function') return;
    const p = _gsiSealPlace(); if (!p) return;
    const svg = '<g class="gsi-seal"><ellipse class="gsi-seal-ring" cx="0" cy="0" rx="22" ry="6" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".55"/><g class="gsi-seal-head"><path d="M-9 0Q-10 -16 0 -19Q11 -20 13 -10Q14 -3 9 0Z" fill="#7a8288"/><path d="M-5 -14Q2 -18 9 -14" stroke="#a8b0b4" stroke-width="1.6" fill="none" opacity=".8"/><circle cx="7" cy="-12" r="1.6" fill="#101010"/><circle cx="7.4" cy="-12.5" r=".5" fill="#ffffff"/><circle cx="12" cy="-8" r="1.2" fill="#101010"/><path d="M9 -6l6 -1M9 -5l6 1" stroke="#e8e4d8" stroke-width=".5"/><path d="M-6 -6Q-2 -3 6 -5" stroke="#d8d4c8" stroke-width="1.2" fill="none" opacity=".6"/></g></g>';
    _gsiSeal.spr = wdSprite({ id: 'gsi-harbour-seal', svg, x: p.x, y: p.y, lift: 0, update: (dt, sp) => {
      _gsiSeal.t = gardenSeconds() % 2600; if (!sp.node) return;   // (up and under at the same time for both)
      if (_gsiSeal.node !== sp.node) { _gsiSeal.node = sp.node; _gsiSeal.head = sp.node.querySelector('.gsi-seal-head'); }
      const cyc = _gsiSeal.t % 26, up = cyc < 18 ? 1 : 0, bob = (typeof gardenMotionOn !== 'function' || gardenMotionOn()) ? Math.sin(_gsiSeal.t * 1.4) * 1.4 : 0;
      const v = up ? 'translate(0 ' + bob.toFixed(1) + ')' : 'translate(0 14) scale(1 .2)';
      if (_gsiSeal.head && _gsiSeal.head._v !== v) { _gsiSeal.head._v = v; _gsiSeal.head.setAttribute('transform', v); }
    } });
  },
  end() { if (_gsiSeal.spr) { try { _gsiSeal.spr.remove(); } catch (e) { /* gone */ } } _gsiSeal.spr = null; _gsiSeal.node = null; },
});
/* the fog round you goes the moment any room opens (the lambs' fog on the fells too) */
if (typeof gardenRoomEnter === 'function') {
  const _gsiEnter0 = gardenRoomEnter;
  gardenRoomEnter = function (R) { try { gardenSeaVeil(0, true); } catch (e) { /* no veil */ } return _gsiEnter0(R); };   // eslint-disable-line no-func-assign
}
