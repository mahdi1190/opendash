// WENNAPORT, the fishing town of Saint Wenna. One idea: a horseshoe of white houses round a harbour, and one long stair from the water to the chapel door.
// Why it is here: the only bay on the north shore out of the west wind. The mole was built first, the keepers' row leans on it, the town climbed up behind. Everything is measured from mid(x), the middle street.
import { swell } from './kit.mjs';
export const id = 'wennaport', name = 'Wennaport', zone = 2, at = [281, 280];
export const { bend, unbend, swing, bent } = swell(0);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * cl(t), r2 = v => Math.round(v * 1000) / 1000;
/** Halfway Street, half way up: z at a given x. */
export const mid = x => 283 - .35 * Math.sin(cl((x - 262) / 26) * Math.PI) + Math.pow(cl((x - 288) / 12), 1.5);
const UB = x => mid(x) - 1.7, QF = x => UB(x) - 4.1, UF = x => mid(x) + 1.7, UE = x => Math.max(289, UF(x) + 3.7);   // backs of the harbour row, its fronts, fronts and backs of the upper row
const along = (f, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [r2(x), r2(f(x))]; });
const WX = 266.3, EX = 295, TIP = 261.6, MOLE = 276 /* (its end: the ferry goes between it and the pier of Sandlings, two ships' breadths) */, S1 = 277.9, S2 = 286.9;
/** The water's edge, from the lighthouse round to the east arm. */
const RIM = [[MOLE, TIP + 3.4], [272.6, TIP + 3.5], [270.6, TIP + 4.6], [269.9, 268], [270, 270.4], [271.2, 272.4], [273.6, 273.4], [278, 273.9], [283, 273.9], [287.6, 273.4], [290.2, 272.2], [291.4, 270.2], [291.6, 266.2]];
const LAND = [[261, TIP], [MOLE, TIP], ...RIM, [300.4, 266.2]];
export const poly = [...LAND, [301.6, 272], [301.6, 290.6], [260.5, 290.6], [260.5, 272]];
export const height = (x, z) => z <= QF(x) + .1 || z < 272 ? 1.4 : z < UB(x) ? mix(1.4, 3.4, (z - QF(x) - .1) / 3.8) : mix(3.4, 5, (z - mid(x) - .8) / (289 - mid(x) - .8));
export const JOINS = [{ id: 'west', at: [262, 283], h: 3.4 }, { id: 'east', at: [300, 284], h: 3.4 }, { id: 'south', at: [281, 289], h: 5 }];
export const STREETS = [
  { id: 'halfway-street', name: 'Halfway Street', kind: 'main', w: 3.4, pave: 0, line: along(mid, 262, 300, 14) },
  { id: 'fish-quay', name: 'Fish Quay', kind: 'quay', w: 3, pave: 0, line: [[268.1, 263.4], [268, 270], [268.6, 273.6], [271, 275.1], [278, 275.4], [287, 275.3], [292, 274], [293.3, 271], [293.3, 267]] },
  { id: 'penance-lane', name: 'The Penance', kind: 'lane', w: 2.4, pave: 0, line: [[S1, 275.6], [S1, mid(S1)]] },
  { id: 'gutting-lane', name: 'Gutting Steps', kind: 'lane', w: 2.2, pave: 0, line: [[S2, 275.5], [S2, mid(S2)]] },
  { id: 'top-road', name: 'Top Road', kind: 'lane', w: 2.9, pave: 0, line: [[281.6, mid(281.6)], [281.6, 289]] }];
export const PLACES = [{ id: 'the-hard', name: 'The Hard', poly: [[261, TIP], [MOLE, TIP], ...RIM, [300.4, 266.2], [300.4, 267.3], [EX, 267.3], ...along(QF, WX, EX, 8).reverse(), [WX, 264.6], [261, 264.6]], floor: 'setts', border: .5 }];
export const CHANNELS = [{ id: 'harbour', of: 'river', level: -.12, deep: 2.2, poly: [...RIM, [288, 265.2], [281, 264.4]] }];
const H = 'home', o = (x = {}) => ({ look: 'island', ...x });
const south = (id, a, b, front, back, open, list, more = {}) => ({ id, q: [[a, front(a)], [b, front(b)], [b, back(b)], [a, back(a)]], open, back: 'yard', list, ...more }), north = (id, a, b, front, back, open, list, more = {}) => ({ id, q: [[b, front(b)], [a, front(a)], [a, back(a)], [b, back(b)]], open, back: 'yard', list, ...more });
export const ROWS = [
  // the harbour row: shoulder to shoulder, doors on the water, back doors one floor up (listed from the east, as seen from the boats)
  north('ha', S2 + 1.1, EX - .1, QF, UB, 'lr', [[3.4, 'warehouse', 3, 'chandler', 'Knots, Mostly', o()], [3.4, 'bell-gable', 3, H, 'Tidemark', o({ homes: 2 })]], { back: 'front' }),
  north('hb', S1 + 1.2, S2 - 1.1, QF, UB, 'lr', [[3.5, 'corner-turret', 3, 'inn', 'The Dry Anchor', o({ terrace: 1 })], [3.4, 'narrow', 3, 'smokehouse', 'Kipper & Son & Kipper', o()]], { back: 'front' }),
  north('hc', WX + .1, S1 - 1.2, QF, UB, 'lr', [[3.5, 'bell-gable', 3, 'fishmonger', 'Still Moving', o()], [3.4, 'narrow', 3, H, 'Barnacle House', o()], [3.5, 'step-gable', 3, 'tavern', 'The Second Drowning', o()]], { back: 'front' }),
  // the west arm: the boat builder, then the lighthouse keepers' row with its back to the weather
  { id: 'kr', q: [[WX, 264.8], [WX, QF(WX) - .1], [262, QF(WX) - .1], [262, 264.8]], open: 'lr', back: 'front', list: [[3, 'narrow', 2, H, 'First Keeper', o()], [3, 'narrow', 2, H, 'Second Keeper', o()], [3, 'narrow', 2, H, 'The Keeper Who Sings', o()], [3.5, 'warehouse', 2, 'boathouse', 'Plank & Regret', o()]] },
  south('wc', 262, WX, UB, QF, 'lr', [[4.3, 'plaster-arcade', 2, 'grocer', 'Everything But Eggs', o()]]),
  // the east arm: the working side
  { id: 'ca', q: [[EX, QF(EX) - .1], [EX, 267.4], [299.4, 267.4], [299.4, QF(EX) - .1]], open: 'lr', back: 'front', list: [[4.2, 'warehouse', 3, 'cannery', 'The Pilchard Palace', o({ forge: 1 })], [3, 'warehouse', 3, 'net-loft', 'Holes, Repaired', o()], [3, 'narrow', 3, H, 'Pilchard Row', o({ homes: 2 })]] },
  south('ec', EX, 299.4, UB, QF, 'lr', [[4.4, 'timber', 2, 'cooper', 'Barrel Bottom', o()]]),
  // the upper row, looking over the roofs of the lower one at the sea
  north('ua', 283.1, 300, UF, UE, 'lr', [[3.4, 'narrow', 2, H, 'Windy Corner', o({ garden: 1 })], [3.4, 'bell-gable', 2, H, 'The Widow Tregear', o()], [3.4, 'narrow', 3, 'weaver', 'Itch', o()], [3.4, 'bell-gable', 2, H, 'Net Curtains', o()], [3.4, 'corner-turret', 3, 'post', 'The Post, Weather Permitting', o({ side: 1 })]]),
  north('ub', 262, 275.6, UF, UE, 'lr', [[3.4, 'bell-gable', 2, 'bakery', 'Stargazy', o()], [3.4, 'narrow', 2, H, 'Three Chimneys, One Fire', o()], [3.4, 'bell-gable', 2, H, 'Gull’s Opinion', o()], [3.4, 'narrow', 2, H, 'Low Beam', o({ garden: 1 })]])];
export const MARKS = [['chapel', 'wenna-chapel', S1, 286.95, 180, 'Saint Wenna’s Chapel', [4.4, 4.2]], ['lighthouse', 'harbour-light', MOLE - 2.2, TIP + 1.7, 90 /* (its door looks along the mole, not over the lip of the quay) */, 'The Harbour Light', [3.8, 3.8]]];
export const EDGES = [['quay', [[261, 277], [261, TIP], [MOLE, TIP], ...RIM, [300.4, 266.2], [300.4, 277]]]];
export const STAIRS = [{ id: 'the-penance', from: [S1, QF(S1) + .1], to: [S1, UB(S1)], w: 2.4 }, { id: 'gutting-steps', from: [S2, QF(S2) + .1], to: [S2, UB(S2)], w: 2.2 }, { id: 'boat-steps', from: [281, 272.6], to: [281, 273.9], w: 2 }];
export const TREES = [['pine', 261, 287.8], ['pine', 301, 281], ['apple', 283.9, 290.4], ['apple', 270.6, 290.4]];
export const SPOTS = [
  ['fish-market', 'market-row', 280.2, 275, 0, 1.4], ['inn-front', 'cafe', 284.2, 276.1, 180, 1], ['crane', 'crane', 292.7, 270.2, 90, 1], ['nets-east', 'nets', 293.6, 267.6, 0, 1.2], ['nets-mole', 'nets', 268.2, 266.4, 0, 1.1], ['slip', 'slip', 270.4, 273, 45, 2], ['moor-1', 'moor', 275, 270.6, 0, 1.8], ['moor-2', 'moor', 281, 269.4, 0, 1.8], ['moor-3', 'moor', 287.4, 270.4, 0, 1.8], ['light-look', 'lookout', 271.6, TIP + 1.4, 180, 1.2], ['stair-singer', 'busker', 275.8, 275.9, 0, .9], ['ferry', 'queue', 289.8, 274.4, 0, 1],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 278.7, 274.96, 0, 0.8], ['bikes', 'bikes', 281.3, 282.08, 0, 1]];
