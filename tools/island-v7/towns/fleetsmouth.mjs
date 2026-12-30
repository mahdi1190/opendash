// FLEETSMOUTH, the village on legs. One idea: its village square is water. Board walks run round the Pool, every hut looks at it, the market comes by boat.
// Why it is here: eels. Nobody has ever given another reason. Walks, landings and floors all lie at one height, .3 above the creeks (level .1); the marsh beside them is at .3.
import { swell } from './kit.mjs';
export const id = 'fleetsmouth', name = 'Fleetsmouth', zone = 2, at = [338, 240];
export const { bend, unbend, swing, bent } = swell(0);
const DECK = .4, MARSH = .3, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 1000) / 1000;
export const poly = [[324.6, 238], [327.6, 233.4], [331, 231.8], [346, 231.8], [350, 235], [350.4, 244], [347, 248.2], [331, 248.4], [327, 246], [324.6, 242]];
/* the ring of boards round the Pool */
const RING = [[331.6, 240], [332.4, 237.9], [335, 236.9], [339, 236.7], [342.6, 237.1], [344.7, 238.6], [345, 240.6], [344.2, 242.7], [341.6, 243.7], [337.6, 243.9], [334, 243.5], [332.2, 242.1], [331.6, 240]];
export const STREETS = [
  { id: 'dry-way', name: 'The Dry Way', kind: 'lane', w: 2.2, pave: 0, floor: 'boards', line: [[326, 240], [328, 239.7], [331.6, 240]] },
  { id: 'the-round', name: 'The Round', kind: 'lane', w: 2.1, pave: 0, floor: 'boards', line: RING }];
const LANDING = [[332.6, 238.8], [335.6, 238], [336.4, 239.4], [336.2, 241.2], [335, 242.4], [332.9, 241.7]], EEL = [[344.4, 239], [346, 238.6], [346, 242.6], [344, 242.6]];
export const PLACES = [{ id: 'market-landing', name: 'The Landing', poly: LANDING, floor: 'boards', border: .2 }, { id: 'inn-deck', name: 'The Eel Deck', poly: EEL, floor: 'boards', border: .2 }];
const creek = (id, poly, bank = 1) => ({ id, of: 'creek', level: .1, deep: .6, bank, poly });   // soft banks, no stone
export const CHANNELS = [
  creek('the-pool', [[337.2, 238.1], [340.4, 237.9], [342.8, 238.4], [343.6, 239.8], [343.3, 241.4], [341.6, 242.3], [337.8, 242.5], [336.7, 241.9], [336.9, 240.4], [336.8, 239.1]]),
  creek('eel-gut', [[339.5, 242.4], [341.2, 242.3], [341.4, 245], [341.9, 249], [339.7, 249], [339.5, 245.4]]),
  creek('back-gut', [[340.1, 238], [338.4, 238.1], [338.2, 235.4], [337.2, 231], [339.2, 231], [340, 235]])];
const near = (P, x, z) => { let b = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], dx = c[0] - a[0], dz = c[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); b = Math.min(b, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return b; };
const within = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** The bare ground under the boards and the huts. */
export const ground = () => MARSH;
/** On the boards their height, beside them the marsh. */
export const height = (x, z) => STREETS.some(s => near(s.line, x, z) < s.w / 2 + .35) || PLACES.some(p => within(p.poly, x, z)) ? DECK : MARSH;
export const JOINS = [{ id: 'west', at: [326, 240], h: DECK }];
const H = 'home', o = (x = {}) => ({ stilts: 1, look: 'seaside', ...x });
/** One hut or a pair: middle of its front, the way it looks (0 south, 90 west, 180 north, 270 east), width, depth. */
const hut = (id, x, z, turn, w, d, list) => { const a = turn * Math.PI / 180, f = [-Math.sin(a), Math.cos(a)], r = [Math.cos(a), Math.sin(a)], p = (u, v) => [r2(x + r[0] * u - f[0] * v), r2(z + r[1] * u - f[1] * v)]; return { id, q: [p(-w / 2, 0), p(w / 2, 0), p(w / 2, d), p(-w / 2, d)], open: 'lr', back: 'front', list }; };
export const ROWS = [
  // the Dry Way: the last two huts a cart can reach
  hut('d1', 327.6, 238.4, -4, 3, 3, [[3, 'timber', 1, 'bait', 'Bait, Probably', o()]]),
  hut('d2', 328.2, 241.3, 184, 3, 3, [[3, 'timber', 1, 'post', 'Letters, Drying', o()]]),
  // north side, feet in the reeds, doors to the sun
  hut('n1', 332.3, 236.3, -38, 3, 3, [[3, 'timber', 2, H, 'The Tall Thin One', o()]]),
  hut('n2', 335.6, 235.4, -4, 3.2, 3, [[3.2, 'timber', 1, H, 'Damp Rising', o()]]),
  hut('n3', 342.55, 235.4, 5, 3.2, 3, [[3.2, 'timber', 1, 'candlemaker', 'Wick & Wax', o()]]),
  hut('n4', 345.2, 236.8, 42, 3, 3, [[3, 'timber', 2, H, 'Heron’s Landlady', o()]]),
  // east, down the wind: the inn, and the smoke
  hut('e1', 346.4, 240, 90, 4, 3.4, [[4, 'timber', 2, 'inn', 'The Eel & Apology', o({ terrace: 1 })]]),
  hut('e2', 346.2, 243.4, 118, 3.2, 3.4, [[3.2, 'timber', 2, 'smokehouse', 'Slow Smoke', o({ forge: 1 })]]),
  // south side
  hut('s2', 335.75, 245.25, 176, 5.8, 3, [[2.9, 'timber', 1, H, 'Left Boot', o()], [2.9, 'timber', 1, H, 'Right Boot', o()]]),
  hut('s3', 332, 244, 214, 3, 3, [[3, 'timber', 1, H, 'Third Attempt', o()]]),
  hut('s4', 344.1, 244.7, 188, 3, 3, [[3, 'timber', 1, 'net-loft', 'More Hole Than Net', o()]])];
export const MARKS = [];
export const EDGES = [];
export const STAIRS = [];
export const TREES = [['willow', 327.4, 246], ['willow', 349.6, 236.4]];
export const SPOTS = [['floating-market', 'market-row', 334.4, 240.2, 90, 1.5], ['moor-pool', 'moor', 341.6, 240.4, 0, 1.4], ['moor-gut', 'moor', 340.6, 247, 0, .9],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 334.9, 236, 0, 0.8], ['bikes', 'bikes', 330.55, 238.84, 0, 1]];
