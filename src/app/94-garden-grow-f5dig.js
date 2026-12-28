/* ============================================================
   DIGGING (team GROW, Fleetwater 4.0). Old things lie in the ground all over the map, new ones every day, and you read the ground to find them.
     the signs      each square of 14 cells may hold one spot a day, the same on every screen: a molehill, a dip with straight sides, a badger's scrape,
                    two small holes in wet sand, a ring of stones, a corner sticking out of black mud. Four in ten show nothing: after rain, in frost and
                    at dawn and dusk those shine a little; with the spade in your hand the finder on your belt ticks faster the nearer you are.
     the pit        hold the button: the spade goes down through the layers of that kind of ground. A clink: let go and press again, and you have the brush.
                    Digging on after the clink chips the piece. Nothing is lost by it: a chipped piece is mended with gold.
     the pieces     twelve broken things (GDIG_SETS), each piece with its line of the story. R with the spade in your hand opens the mending table:
                    drag the pieces home (or press Enter for the next one). A whole thing is yours: the museum takes it, and a cast stands in the garden.
     with friends   their strokes go into the same pit; each of you lifts your own find.
   Items: rp:<set>-<n> a piece, rel:<set> the whole thing. Kept in g.seen: gd.<day>.<spot> dug today, gd.m.<set> pieces glued, gd.c.<set> pieces chipped.
     gardenDigSpots()            the ones near you: { key, x, y, look, kind, hidden, shine }
     gardenDigPits()             the open pits, drawn by src/vale3d/65j-grow-dig.js
     gardenDigKey(ev, down)      the button, or Enter          gardenDigRows() what a click would do
     gardenDigNear()             { d, spot } the nearest hidden one, for the finder
     gardenDigTable(open, set)   the mending table
   ============================================================ */
const GDIG = Object.freeze({ size: 14, reach: 2, chance: .86, hidden: .4, ms: 640, brushMs: 2300, good: 8, near: 1.55, finder: 11 });
/* layers from the top: [name, colour, strokes] */
const GDIG_GROUND = Object.freeze({
  loam: [['turf', '#5b4630', 1], ['dark garden soil', '#4a3524', 2], ['old rubble and ash', '#7d6a58', 2], ['yellow clay', '#a37c42', 2]],
  delta: [['black mud', '#2f2821', 2], ['reed roots', '#54452c', 2], ['blue clay', '#5a6468', 2]],
  sand: [['dry sand', '#d2b98a', 1], ['wet sand', '#a98e62', 2], ['crushed shells', '#c9bfa8', 1], ['grey sand', '#857a68', 2]],
  slope: [['thin turf', '#6a5134', 1], ['stony earth', '#80623f', 2], ['burnt earth', '#5d3a2a', 1], ['chalk', '#cfc6b0', 2]],
  alpine: [['moss and gravel', '#5f5d4c', 1], ['frost-broken stone', '#7f7d78', 3], ['brown cave earth', '#5c4633', 2]],
  woodland: [['leaf mould', '#4b3823', 1], ['roots', '#5d4327', 2], ['brown earth', '#6f4f31', 2], ['iron pan', '#8f4f2b', 1]],
});
const GDIG_LOOKS = Object.freeze({ loam: ['mole', 'dip'], slope: ['dip', 'mole'], woodland: ['scrape', 'mole'], sand: ['holes'], alpine: ['ring'], delta: ['corner'] });
/* id, name, what it is made of, where it lies, a line for each piece, and the line when it is whole */
const GDIG_SETS = Object.freeze([
  { id: 'jug', name: 'Wedding jug', stuff: 'pot', soil: ['loam'], c: '#b0693a', c2: '#f0dcb4', c3: '#5b2f1c', lines: ['A handle with two names scratched under it. One has been scratched out again.', 'The belly of a jug. A painted hare, running left.', 'A second hare, running after the first.', 'The lip, worn smooth on one side only. Somebody drank from it alone, for years.', 'The foot. Underneath, in another hand: I kept it anyway.'], whole: 'Two hares, forty years and one crack that was there before you came. It holds water.' },
  { id: 'bowl', name: 'Ferryman’s bowl', stuff: 'wood', soil: ['delta'], c: '#6d4a2c', c2: '#a97b48', c3: '#33211a', lines: ['Black bog oak, still smelling of smoke.', 'Tally marks along the rim: eleven crossings, and one that was not paid.', 'A repair with copper wire. He could have bought a new one for less.', 'The twelfth mark is cut deeper. After that there are none.'], whole: 'Eleven people paid the ferryman. He seems to have carried the twelfth for love.' },
  { id: 'jar', name: 'Wine jar off a ship', stuff: 'pot', soil: ['sand'], c: '#c08a5c', c2: '#8d5a38', c3: '#e8d5b0', lines: ['A thick neck with a stamp: a dolphin and three letters.', 'One handle. A thumb pressed into the clay before it was fired.', 'The other handle. The same thumb.', 'A shoulder with barnacles on the inside. It lay open for a long time.', 'The belly. A dark line shows how full it was when it went down.', 'The spike it stood on. The sand still holds its hole.'], whole: 'Twenty-six litres, one careful thumb, no survivors that anybody wrote down.' },
  { id: 'lamp', name: 'Lamp with a face', stuff: 'pot', soil: ['slope'], c: '#c97f4e', c2: '#4a2c20', c3: '#f0c98f', lines: ['A spout, black with soot.', 'A round face, asleep or pretending.', 'The handle, and a name on it: not the owner’s, the lamp’s.'], whole: 'They called the lamp Constance. She has been waiting up.' },
  { id: 'mask', name: 'Laughing mask', stuff: 'pot', soil: ['loam', 'slope'], c: '#e2d3b8', c2: '#a8432f', c3: '#4b3a33', lines: ['Half a grin, painted red.', 'An eye hole, cut a little too narrow. The actor cannot have seen much.', 'A cheek with a tear painted under the paint. This mask was somebody sad first.', 'The brow, with a thread of the cord that held it.'], whole: 'From the front it laughs. Hold it lower and it does not. Good theatre, bad company.' },
  { id: 'march', name: 'Boundary stone', stuff: 'stone', soil: ['alpine'], c: '#8d8b86', c2: '#55534f', c3: '#b9b6ac', lines: ['A corner with a carved hand, pointing down the valley.', 'A second hand, pointing the other way.', 'Letters: this side feeds the goats.', 'Smaller letters, later: so does this one.'], whole: 'Two villages fought over the pasture for a hundred years. The goats never noticed.' },
  { id: 'stag', name: 'The great stag', stuff: 'bone', soil: ['woodland', 'delta'], c: '#e3d5b4', c2: '#bfa77c', c3: '#5d4a34', lines: ['A tine as long as your arm.', 'The left antler. It was still growing.', 'The right antler, broken once in a fight and worn round again.', 'The skull, wide enough to sit on.', 'A jaw full of grass-worn teeth. It died old.', 'Neck bones like cartwheel hubs.'], whole: 'Three metres from tip to tip. Every tree in its wood must have been a nuisance.' },
  { id: 'bear', name: 'Cave bear', stuff: 'bone', soil: ['alpine'], c: '#d8c49c', c2: '#a98f63', c3: '#4e3d2b', lines: ['A tooth like a tent peg.', 'The skull. Something small nested in it later.', 'A paw, every claw in its place.', 'A rib with a flint point grown into it. It lived on for years.', 'The lower jaw. Red paint on it, put there by a hand.'], whole: 'Somebody hunted it, missed, and years later painted its bones red and laid it down kindly.' },
  { id: 'bell', name: 'Ship’s bell', stuff: 'metal', soil: ['sand'], c: '#6f8f78', c2: '#c79a4b', c3: '#2f4a40', lines: ['A crown of green bronze with a loop for the rope.', 'The side of a bell. GOOD INT, it says.', 'The other side: ENTIONS, 18, and then a dent.'], whole: 'The Good Intentions. Everybody got off, it turns out: the crew sold the cargo and drowned the ship.' },
  { id: 'hare', name: 'Floor with a hare', stuff: 'tile', soil: ['loam', 'slope'], c: '#d9cdb4', c2: '#8e4a35', c3: '#3f4f5a', lines: ['A border of blue waves.', 'Ears. Long ones.', 'A paw on a red apple.', 'An eye made of a single piece of black glass.', 'A corner with a dog’s paw print. The mortar was still wet.', 'More waves, and a mason’s mark: a smiling snail.'], whole: 'A dining-room floor. The hare looks as if it was promised the apple and then the house fell down.' },
  { id: 'tune', name: 'Music box', stuff: 'wood', soil: ['woodland'], c: '#7a3f2c', c2: '#d6ac57', c3: '#2e1c18', lines: ['A lid with a painted moon.', 'A brass drum with little pins. Run a nail along it and it hums.', 'The comb. One tooth has been bent, on purpose.', 'The key, still in the lock. Whoever buried it wound it up first.'], whole: 'It plays eight bars, stops where the bent tooth is, and leaves you to think of the ninth.' },
  { id: 'queen', name: 'The small queen', stuff: 'stone', soil: ['delta', 'woodland'], c: '#cfc3a6', c2: '#8a7a5c', c3: '#5f8f8a', lines: ['A head the size of a plum, with a raised eyebrow.', 'A body in a pleated dress, hands on hips.', 'A throne with two geese for arms.'], whole: 'No book has her name. By the look of her, that was the book’s mistake.' },
].map(Object.freeze));
function gardenDigSet(id) { return GDIG_SETS.find(s => s.id === id) || null; }
const _gdig = { memo: new Map(), near: [], at: '', nearT: 0, pits: new Map(), cur: null, down: 0, busy: 0, last: null, tick: 0, table: null, open: '', offer: 0 };
function gardenDigItem(item) { const q = /^rp:([a-z]+)-(\d)$/.exec(String(item)), s = q && gardenDigSet(q[1]); if (s && s.lines[+q[2]]) return { set: s, i: +q[2] }; const r = /^rel:([a-z]+)$/.exec(String(item)), t = r && gardenDigSet(r[1]); return t ? { set: t, i: -1 } : null; }
function gardenDigItemName(item) { const d = gardenDigItem(item); return !d ? '' : d.i < 0 ? d.set.name : `${d.set.name}, piece ${d.i + 1}`; }

/* ---------- where things lie ---------- */
function _gdigLayer() { return typeof gardenLayer === 'function' ? gardenLayer() : 0; }
function _gdigGround(x, y) {
  const c = gardenIslandBaseCell(x, y); if (!c || !c.land || c.route || c.reserved || c.solid || c.freshwater || gardenPropAt(x, y)) return false;
  return !(typeof gardenFarmGround === 'function' && gardenFarmGround(x, y));
}
/** Room round it: no wall, no water, no paving on the four sides, so that you can stand there and see it. */
function _gdigRoom(x, y) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [0, 3], [1, 2], [2, 0], [-2, 0], [1, 1], [-1, 1]]) { const c = gardenIslandBaseCell(x + a, y + b); if (!c || !c.land || c.solid || c.reserved || c.freshwater || gardenPropAt(x + a, y + b)) return false; } if (typeof gardenHouseNear === 'function' && (gardenHouseNear(x + .5, y + .5, 1.3) || gardenHouseNear(x + .5, y + 3, .6) || gardenHouseNear(x + .5, y + 5, .3))) return false; const H = gardenFarmHeight, h = H(x + .5, y + .5); for (const [a, b] of [[0, 3], [0, 6], [2, 0], [-2, 0], [2, 3], [-2, 3], [0, -2]]) if (Math.abs(H(x + .5 + a, y + .5 + b) - h) > 1.3) return false; /* (not under a terrace wall) */ return true; }
function _gdigFree(x, y, m) { return !m.occ.has(x + ',' + y) && !gardenSoilTilled(x, y); }
function _gdigSquare(cx, cy, day) {
  const id = day + '|' + cx + '|' + cy, had = _gdig.memo.get(id); if (had !== undefined) return had; const r = gardenRand('gdig|' + id), N = GDIG.size; let out = null;
  if (r() < GDIG.chance) for (let i = 0; i < 14 && !out; i++) { const x = cx * N + Math.floor(r() * N), y = cy * N + Math.floor(r() * N); if (!_gdigGround(x, y) || !_gdigRoom(x, y)) continue; const kind = gardenSoilKind(x, y), L = GDIG_LOOKS[kind] || GDIG_LOOKS.loam; out = { key: cx.toString(36) + '-' + cy.toString(36), x: x + .5, y: y + .5, cx: x, cy: y, kind, look: L[Math.floor(r() * L.length)], hidden: r() < GDIG.hidden, ry: r() * 6.28 }; }
  if (_gdig.memo.size > 400) _gdig.memo.clear(); _gdig.memo.set(id, out); return out;
}
function _gdigTaken(key) { const k = 'gd.' + gardenDay() + '.' + key; return coFound(k, () => !!_gdG().seen[k]); }
coFindOn('gd.2', { today: (k) => k.startsWith('gd.' + gardenDay() + '.'), give(k, own, E) { const g = _gdG(); if (g.seen[own]) return false; g.seen[own] = 1; _gsoLed('fs.d', { i: E.i, c: E.c, x: E.x, n: 1 }); _gdig.nearT = 0; } });   // (a find is for both of you, whoever had the spade)
coOn('dgf', {});
function gardenDigOn() { return !!(window.Vale3D && Vale3D.height) && typeof _gw !== 'undefined' && _gw.on && !_gw.boat && _gw.px < GARDEN_ROOM_X && _gdigLayer() === 0 && typeof gardenFarmGround === 'function' && gardenB2On() && gardenFun() !== 'off'; }
/** Room for your feet on two sides of it at least: not one that lies against a tower, where you are pushed off before you can dig. */
function _gdigStand(s) { let n = 0; for (const [a, b] of [[0, .9], [0, -1], [1.2, 0], [-1.2, 0]]) if (_gwFree(s.x + a, s.y + b) && ++n > 1) return true; return false; }
function gardenDigSpots() {
  if (!gardenDigOn()) return _gdig.near = []; const now = performance.now(), N = GDIG.size, cx = Math.floor(_gw.px / N), cy = Math.floor(_gw.py / N), day = gardenDay(), k = cx + ',' + cy + day; if (k === _gdig.at && now - _gdig.nearT < 2500) return _gdig.near; _gdig.at = k; _gdig.nearT = now;
  let m = null; try { m = gardenHere(); } catch (e) { return _gdig.near; } if (!m || m.worldPending) return _gdig.near; const out = [], tell = !!m.rain.now || m.tod === 'dusk' || m.tod === 'dawn' || m.season === 'winter' || (typeof gardenSetOn === 'function' && gardenSetOn('shine'));
  for (let j = -GDIG.reach; j <= GDIG.reach; j++) for (let i = -GDIG.reach; i <= GDIG.reach; i++) { if (cx + i < 0 || cy + j < 0) continue; const s = _gdigSquare(cx + i, cy + j, day); if (!s || _gdigTaken(s.key) || !_gdigFree(s.cx, s.cy, m) || _gdig.pits.has(s.cx + ',' + s.cy) || !_gdigStand(s)) continue; out.push(Object.assign({ shine: s.hidden && tell }, s, typeof gardenNoseFound === 'function' && gardenNoseFound(s.key) ? { hidden: false } : null)); }
  return _gdig.near = out;
}
function _gdigD(a) { return Math.hypot(a.x - _gw.px, (a.y - _gw.py) * .8); }
function _gdigTool() { try { return !gardenB2Holding() && !(typeof _ga !== 'undefined' && _ga.carry) && gardenB2RingTool() === 'spade'; } catch (e) { return false; } }
/** The hidden one nearest to you, for the finder: { d, spot } or null. */
function gardenDigNear() { if (!_gdigTool()) return null; let b = null, bd = GDIG.finder; for (const s of gardenDigSpots()) { if (!s.hidden) continue; const d = _gdigD(s); if (d < bd) { bd = d; b = s; } } return b ? { d: bd, spot: b } : null; }
function gardenDigPits() { return _gdig.pits; }

/* ---------- a pit ---------- */
/** What is down there for you: { kind: 'piece' | 'fos' | 'tin' | 'none', item } */
function _gdigFind(spot, r) {
  if (!spot) return { kind: 'none', item: '' }; const g = _gdG(), n = Number(g.seen['gd.n.' + gardenDay()]) || 0, u = r();
  const miss = []; for (const s of GDIG_SETS) { if (!s.soil.includes(spot.kind) || gardenHas('rel:' + s.id) > 0) continue; const glued = Number(g.seen['gd.m.' + s.id]) || 0; let have = 0; const L = []; s.lines.forEach((_, i) => { if (glued >> i & 1 || gardenHas(`rp:${s.id}-${i}`) > 0) have++; else L.push(`rp:${s.id}-${i}`); }); for (const it of L) miss.push([it, 1 + have * 1.6]); }
  if (miss.length && u < (n < GDIG.good ? .74 : .25)) { let t = 0; for (const q of miss) t += q[1]; let k = r() * t; for (const q of miss) if ((k -= q[1]) <= 0) return { kind: 'piece', item: q[0] }; return { kind: 'piece', item: miss[0][0] }; }
  if (u < .86 && typeof _gpPiecesLeft === 'function') { const L = _gpPiecesLeft(); if (L.length) { const q = L[Math.floor(r() * L.length)]; return { kind: 'fos', item: `fos:${q.F.id}-${q.P[0]}` }; } }
  return { kind: 'tin', item: '' };
}
/** What this pit holds: the first to come down on it says so, and it is that for everybody. */
function _gdigSame(p) { const k = 'dgf.' + p.key.replace(',', '.'), r = coGet(k), m = r && /^(piece|fos|tin|none)\|(.*)$/.exec(r.v); if (m) return { kind: m[1], item: m[2] }; const F = _gdigFind({ kind: p.kind }, p.r); coSet(k, 1, { v: F.kind + '|' + F.item, ttl: 3600 }); return F; }
function _gdigOpen(x, y, spot) {
  const k = x + ',' + y; let p = _gdig.pits.get(k); if (p) return p; const kind = gardenSoilKind(x, y), L = GDIG_GROUND[kind] || GDIG_GROUND.loam, r = gardenRand('gpit|' + gardenDay() + '|' + k), rows = spot ? L : L.slice(0, 2); let need = 0; for (const q of rows) need += q[2];
  p = { key: k, x: x + .5, y: y + .5, cx: x, cy: y, spot: spot ? spot.key : '', kind, layers: rows, need, n: 0, on: 0, phase: 'dig', brush: 0, chip: 0, find: null, r, small: spot ? 1 + Math.floor(r() * (need - 2)) : 1 + Math.floor(r() * (need - 1)), born: performance.now(), hit: 0 };
  if (_gdig.pits.size > 24) _gdig.pits.delete(_gdig.pits.keys().next().value); _gdig.pits.set(k, p); _gdig.nearT = 0; return p;
}
function gardenDigLayer(p) { let n = p.n; for (let i = 0; i < p.layers.length; i++) { n -= p.layers[i][2]; if (n < 0) return i; } return p.layers.length - 1; }
function _gdigSay(text, icon) { gardenToast(text, { icon: icon || 'shovel' }); }
/** One stroke of the spade. by: a friend did it. */
function _gdigStroke(p, by) {
  if (p.phase !== 'dig') { if (!by && !(typeof gardenSetOn === 'function' && gardenSetOn('brush')) && p.phase === 'brush' && !p.chip && p.find && p.find.kind === 'piece') { p.chip = 1; p.hit = performance.now(); gardenGrowDo('digspade', 600, { x: p.cx, y: p.cy }); gardenSfx('digcrack'); _gdigSay('Too hard: a corner broke off. It will mend, with a gold seam.', 'sparkles'); } return; }
  const was = gardenDigLayer(p); p.n++; p.hit = performance.now(); if (!by) { gardenGrowDo('digspade', 640, { x: p.cx, y: p.cy }); gardenSfx(p.kind === 'alpine' || p.kind === 'slope' ? 'digstone' : p.kind === 'sand' ? 'digsand' : 'dig'); }
  const at = gardenDigLayer(p); if (!by && at !== was && p.n < p.need) p.word = p.layers[at][0];
  if (!by && p.n === p.small) _gdigSmall(p);
  if (p.n >= p.need) { p.n = p.need; if (p.spot) { p.phase = 'brush'; if (!p.find) p.find = _gdigSame(p); if (!by) { gardenSfx('digclink'); _gdig.down = 0; _gdig.wait = performance.now() + 1; } } else { p.phase = 'done'; if (!by && p.small < 0) _gdigSay('Only earth. Read the ground: a molehill, a dip, a shine.'); } }
}
/** On the way down, now and then: a worm for bait, a stone, a coin. */
function _gdigSmall(p) {
  const g = _gdG(), day = gardenDay(), n = Number(g.seen['gd.s.' + day]) || 0, u = p.r(); if (n >= 14 || u < .3) return; g.seen['gd.s.' + day] = n + 1; const sea = p.kind === 'sand', it = u < .62 ? 'mat:stone' : u < .84 ? (sea ? 'mat:stone' : 'fertiliser') : '', coins = it ? 0 : 3 + Math.floor(p.r() * 6);
  _gsoLed('fs.d', { i: it ? { [it]: 1 } : {}, c: coins, x: 0, n: 1 }); _gdSaveQuiet(); p.small = -1;
  _gdigSay(it === 'mat:stone' ? 'A good square stone' : it ? 'Rich black earth: a handful of compost' : `An old coin: worth ${coins} today`, 'sparkles');
}
/** Take it out of the ground. */
function _gdigLift(p) {
  const g = _gdG(), day = gardenDay(), F = p.find || { kind: 'tin', item: '' }, i = {}, pay = { c: 0 }, D = F.kind === 'piece' ? gardenDigItem(F.item) : null; let title = '', sub = '', kind = 'rp', id = '', say = '';
  p.phase = 'done'; p.lifted = performance.now(); for (const k of Object.keys(g.seen)) if (/^gd\.(\d{4}-|[ns]\.\d)/.test(k) && !k.includes(day)) delete g.seen[k];
  g.seen['gd.' + day + '.' + p.spot] = 1; g.seen['gd.n.' + day] = (Number(g.seen['gd.n.' + day]) || 0) + 1;
  if (D) { i[F.item] = 1; if (p.chip) g.seen['gd.c.' + D.set.id] = (Number(g.seen['gd.c.' + D.set.id]) || 0) | 1 << D.i; id = F.item.slice(3); title = D.set.lines[D.i].split('. ')[0].replace(/\.$/, ''); }
  else if (F.kind === 'fos') { i[F.item] = 1; kind = 'fos'; id = F.item.slice(4); title = typeof gardenB2Name === 'function' ? gardenB2Name(F.item) : 'A bone'; sub = 'The museum would like that.'; }
  else { const c = 18 + Math.floor(p.r() * 40), pool = _gdSeedPool(q => q.rarity !== 'common'), q = pool[Math.floor(p.r() * pool.length)]; pay.c = c; if (q) i['seed:' + q] = 1; kind = 'tin'; id = 'tin'; title = 'Somebody’s savings tin'; sub = `${c} coins${q ? ' and a packet of ' + gardenPlant(q).name.toLowerCase() + ' seeds' : ''}`; }
  _gsoLed('fs.d', { i, c: pay.c, x: 3, n: 1 }); coFind('gd.' + day + '.' + p.spot, null, { i, c: pay.c, x: 3 }); _gdSave(); _gdig.nearT = 0; if (F.kind === 'fos') { try { _gpFossilCheck(); } catch (e) { /* no skeleton yet */ } }
  if (D) { const h = _gdigHave(D.set).filter(Boolean).length, n = D.set.lines.length; sub = `${D.set.name}: ${h} of ${n} pieces`; say = D.set.lines[D.i]; _gdig.offer = performance.now() + 20000; _gdig.offerAt = [_gw.px, _gw.py]; _gdig.open = D.set.id; }
  gardenGrowDo('diglift', 1100, { x: p.cx, y: p.cy, id: F.item || 'tin' }); gardenSfx('digfind');
  const V3 = typeof Vale3D !== 'undefined' ? Vale3D : null; if (V3 && V3.moment) setTimeout(() => { try { V3.moment(kind, id, 3600, { title, sub, svg: gardenDigSvg(F.item || 'tin', 60), rank: D ? 2 : 1 }); } catch (e) { _gdigSay(title + '. ' + sub, 'sparkles'); } }, 620); else _gdigSay(title + '. ' + sub, 'sparkles');
  if (say && say.length > title.length + 2) setTimeout(() => gardenMessage(say, { ambient: true, source: 'dig', icon: 'sparkles' }), 4300);
  try { document.dispatchEvent(new CustomEvent('opendash:dig', { detail: { item: F.item, kind: F.kind } })); } catch (e) { /* old browser */ }
}

/* ---------- the hands ---------- */
/** The pit or the spot the spade would work on: { pit } or { spot } or { x, y } (plain ground under the pointer, or in front of you, spade in hand). */
function _gdigAim() {
  let b = null, bd = GDIG.near; for (const p of _gdig.pits.values()) { if (p.phase === 'done') continue; const d = _gdigD(p); if (d < bd) { bd = d; b = { pit: p, x: p.cx, y: p.cy }; } } if (b) return b;
  const tool = _gdigTool(); for (const s of gardenDigSpots()) { const d = _gdigD(s) + (s.hidden ? .35 : 0); if (d < bd && (!s.hidden || tool)) { bd = d; b = { spot: s, x: s.cx, y: s.cy }; } } if (b || !tool) return b;
  const q = _gfmPointer(); if (q && Math.hypot(q[0] + .5 - _gw.px, (q[1] + .5 - _gw.py) * .8) > GDIG.near + .4) return null; const [x, y] = q || _gfmCellAhead(); let m = null; try { m = gardenHere(); } catch (e) { return null; } return !_gdig.pits.has(x + ',' + y) && _gdigGround(x, y) && _gdigFree(x, y, m) ? { x, y } : null;
}
function _gdigWork() {
  const now = performance.now(), A = _gdig.cur; if (!A || now < _gdig.busy) return; const p = A.pit || (A.pit = _gdigOpen(A.x, A.y, A.spot || null));
  try { Vale3D.face('me', p.x, p.y, .8); } catch (e) { /* as you stand */ }
  if (p.phase === 'dig') { _gdigStroke(p, false); _gdig.busy = now + GDIG.ms; if (p.phase === 'done') _gdig.down = 0; return; }
  if (p.phase === 'brush') { const step = typeof gardenSetOn === 'function' && gardenSetOn('brush') ? .22 : .11; p.brush = Math.min(1, p.brush + step); gardenGrowDo('digbrush', 300, { x: p.cx, y: p.cy, quiet: Math.round(p.brush * 9) % 4 !== 1 }); gardenSfx('digbrush'); _gdig.busy = now + GDIG.brushMs * step; if (p.brush >= 1) { p.phase = 'lift'; _gdig.down = 0; gardenSfx('digclean'); } return; }
  if (p.phase === 'lift') { _gdig.down = 0; _gdigLift(p); _gdig.busy = now + 1400; }
}
/** With the net, the rod or a basket in your hands you are not here to dig: the click is theirs, the spot waits. */
function _gdigElse() { try { return /^(net|rod|basket)$/.test(gardenB2RingTool()); } catch (e) { return false; } }
function _gdigStart(A) {
  if (!_gdigTool()) { try { gardenB2PickTool('spade'); } catch (e) { return false; } } _gdig.cur = A; _gdig.down = performance.now(); _gdig.busy = Math.max(_gdig.busy, performance.now()); try { _gw.path = []; } catch (e) { /* standing */ } _gdigWork(); return true;
}
/** The button, or Enter. True: taken. After the clink you have to let go once: the spade is one press, the brush the next. */
function gardenDigKey(ev, down) {
  const k = ev.key; if (k !== 'e' && k !== 'E') return false;
  if (!down) { _gdig.wait = 0; if (!_gdig.held) return false; _gdig.held = 0; _gdig.down = 0; ev.preventDefault(); return true; }
  if (_gdig.held) { ev.preventDefault(); const p = _gdig.cur && _gdig.cur.pit; if (_gdig.wait && p && p.phase === 'brush' && performance.now() - _gdig.wait > 1050) { _gdig.wait = 0; _gdigStroke(p, false); } return true; }
  if (ev.repeat || !gardenDigOn() || _gdig.table || (typeof _wd !== 'undefined' && _wd.talk) || (typeof _gwFishBusy === 'function' && _gwFishBusy())) return false;
  const A = _gdigAim(); if (!A || _gdigElse()) return false; const near = typeof _ga !== 'undefined' && _ga.near; if (!ev.click && near && near.act !== 'dig' && !A.pit && !(A.spot && _gdigTool())) return false;
  ev.preventDefault(); if (typeof gartActBusy === 'function' && gartActBusy() && typeof gartActStop === 'function') gartActStop(); _gdig.held = 1; _gdigStart(A); return true;
}
function gardenDigRows() {
  if (!gardenDigOn()) return []; const A = _gdigAim(), row = (words, x, y, pri, run) => ({ key: 'dig:' + words, act: 'dig', words, name: '', x, y, src: 'dig', pri, promptY: y - 1.5, run }), out = [];
  if (A && !_gdigElse()) { const p = A.pit, words = !p ? A.spot ? 'Dig here' : 'Dig a hole' : p.phase === 'dig' ? 'Keep digging' : p.phase === 'brush' ? 'Brush it clean' : 'Lift it out'; out.push(row(words, A.x + .5, A.y + .5, A.pit ? 3 : A.spot ? _gdigTool() ? 2 : 1 : -.6, () => _gdigStart(A))); }
  if (_gdig.offer > performance.now() && !_gdig.table && _gdig.offerAt && Math.hypot(_gdig.offerAt[0] - _gw.px, _gdig.offerAt[1] - _gw.py) < 2.5) out.push(row('Fit the pieces together', _gw.px, _gw.py + .02, A ? -.7 : .4, () => { _gdig.offer = 0; gardenDigTable(true, _gdig.open); }));
  return out;
}
/** Each frame while the garden is open (src/vale3d/65j-grow-dig.js calls it). */
function gardenDigFrame() {
  if (!gardenDigOn()) { _gdig.down = 0; return; } if (_gdig.down) { const p = _gdig.cur && _gdig.cur.pit; if (p && _gdigD(p) > GDIG.near + .5) _gdig.down = 0; else if (_gdig.held || performance.now() - _gdig.down < 90 || p && p.phase === 'brush' && p.brush > 0) _gdigWork(); }
  const N = gardenDigNear(), now = performance.now(); if (N && now > _gdig.tick) { _gdig.tick = now + 130 + 95 * N.d; gardenSfx(N.d < 1.6 ? 'findhot' : 'findtick'); }
}
if (typeof document !== 'undefined') document.addEventListener('opendash:grow', (e) => { const d = e.detail; if (!d || d.me || d.do !== 'digspade' || !gardenDigOn()) return; const s = gardenDigSpots().find(q => q.cx === d.x && q.cy === d.y); if (!_gdig.pits.has(d.x + ',' + d.y) && !_gdigGround(d.x, d.y)) return; _gdigStroke(_gdigOpen(d.x, d.y, s || null), true); });
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  dig: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'lowpass', f: _gsJ(R, 1300, .2), f2: 340, q: .7, a: .01, d: .16, peak: .26 }); _gsTone(c, o, t + .02, { type: 'triangle', f: 105, f2: 55, d: .1, a: .003, peak: .13 }); _gsHiss(c, o, t + .3, { type: 'lowpass', f: 600, q: .7, a: .02, d: .16, peak: .1 }); },
  digsand: (c, o, t, R) => { _gsHiss(c, o, t, { f: _gsJ(R, 2600, .2), f2: 1100, q: .6, a: .02, d: .2, peak: .17 }); _gsHiss(c, o, t + .3, { type: 'highpass', f: 2400, q: .6, a: .03, d: .18, peak: .06 }); },
  digstone: (c, o, t, R) => { _gsHiss(c, o, t, { f: _gsJ(R, 1900, .2), f2: 700, q: .9, a: .003, d: .12, peak: .22 }); for (let i = 0; i < 3; i++) _gsTone(c, o, t + i * .03 + R() * .02, { type: 'triangle', f: _gsJ(R, 1500, .3), d: .025, a: .001, peak: .04 }); _gsHiss(c, o, t + .3, { type: 'lowpass', f: 900, q: .7, d: .14, peak: .09 }); },
  digclink: (c, o, t) => { for (const [f, p] of [[1870, .16], [2790, .09], [4120, .05]]) _gsTone(c, o, t + .05, { f, d: .42, a: .001, peak: p }); },
  digcrack: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'highpass', f: 1900, q: .8, a: .001, d: .05, peak: .2 }); _gsTone(c, o, t + .02, { type: 'triangle', f: _gsJ(R, 700, .1), f2: 260, d: .09, a: .001, peak: .14 }); },
  digbrush: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'highpass', f: _gsJ(R, 3200, .15), q: .5, a: .05, d: .11, peak: .05 }); _gsHiss(c, o, t + .13, { type: 'highpass', f: _gsJ(R, 2700, .15), q: .5, a: .04, d: .08, peak: .035 }); },
  digclean: (c, o, t) => { [880, 1320].forEach((f, i) => _gsTone(c, o, t + i * .09, { f, d: .3, a: .004, peak: .08 })); },
  digfind: (c, o, t) => { [523, 659, 784, 1175].forEach((f, i) => _gsTone(c, o, t + .5 + i * .1, { type: 'triangle', f, d: .5, a: .006, peak: .1 })); },
  digfit: (c, o, t, R) => { _gsTone(c, o, t, { type: 'triangle', f: _gsJ(R, 620, .06), f2: 420, d: .07, a: .001, peak: .15 }); _gsTone(c, o, t + .05, { f: 1240, d: .25, a: .003, peak: .06 }); },
  findtick: (c, o, t) => { _gsTone(c, o, t, { type: 'square', f: 1350, d: .012, a: .001, peak: .03, lp: 3000 }); },
  findhot: (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 1760, d: .06, a: .001, peak: .07 }); },
});
