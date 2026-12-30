// ABBOTSMERE: a stone village grown out of a ruined abbey. The nave is now its square: the west road still comes in through the great west door. The cloister was too good to pull down; everything else was used for houses.
import { swell } from './kit.mjs';
export const id = 'abbotsmere', name = 'Abbotsmere', zone = 3, at = [95, 223.5];
export const { bend, unbend, swing, bent } = swell(0.9, 15, 'abbotsmere-8450');
export const JOINS = [{ id: 'north', at: [96, 212], h: 3.6 }, { id: 'east', at: [108, 235], h: 3 }, { id: 'west', at: [84, 231], h: 3.4 }, { id: 'south', at: [92, 236], h: 3 }];
export const poly = [[90, 211.4], [96, 211.2], [104.4, 211.4], [106.4, 214], [106.9, 222], [107.4, 227], [108.4, 231], [109, 235.8], [105.6, 239], [101, 239.3], [96, 238.9], [84.4, 238.8], [82, 231.6], [82, 224], [82.2, 211.8]];
/** A gentle fall to the monks' pond in the south-east. */
export const height = (x, z) => { let s = 0, w = 0; for (const j of JOINS) { const k = 1 / ((x - j.at[0]) ** 2 + (z - j.at[1]) ** 2 + 6); s += j.h * k; w += k; } const a = s / w, t = Math.max(0, ...JOINS.map(j => 1 - Math.hypot(x - j.at[0], z - j.at[1]) / 5)); const j = JOINS.reduce((p, q) => Math.hypot(x - p.at[0], z - p.at[1]) < Math.hypot(x - q.at[0], z - q.at[1]) ? p : q); return a + (j.h - a) * t * t * (3 - 2 * t); };
export const STREETS = [
  { id: 'am-bell', name: 'Bell Lane', kind: 'street', w: 4, pave: 0, floor: 'cobble', line: [[96, 212], [95.8, 219], [95.6, 227.4]] },
  { id: 'am-candle', name: 'Candle Row', kind: 'lane', w: 3.4, pave: 0, floor: 'cobble', line: [[95.8, 218.9], [101, 219], [104.8, 219.2]] },
  { id: 'am-pond', name: 'Pond Lane', kind: 'street', w: 3.6, pave: 0, floor: 'cobble', line: [[96.6, 231.1], [103.2, 231.3], [105.6, 232.8], [108, 235]] },
  { id: 'am-south', name: 'Penance Lane', kind: 'lane', w: 3.4, pave: 0, floor: 'cobble', line: [[92, 236], [92, 234]] }];
export const PLACES = [
  { id: 'am-court', name: 'The Nave', poly: [[83.6, 227], [97.4, 227], [97.4, 229.2], [97, 233.2], [96.4, 235], [84.6, 235], [83.4, 232.6]], floor: 'gravel', border: .3 },
  { id: 'am-graves', name: 'The Quiet Acre', poly: [[84.7, 235.1], [90.1, 235.1], [90, 238.3], [85, 238.2]], floor: 'lawn', border: .3 },
  { id: 'am-tallow', name: 'Tallow Yard', poly: [[104.3, 215.4], [106.2, 215.8], [106.3, 220.9], [104.3, 220.9]], floor: 'cobble', border: 0 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home', S = 'stone-grand';
export const ROWS = [
  // north side of the nave: built against the old north wall
  { id: 'am-n', q: [[84.2, 226.7], [93.3, 226.7], [93.3, 222.8], [84.2, 222.8]], open: 'lr', back: 'yard', list: [[4, S, 2, 'antiques', 'Relics, Mostly Genuine'], [5, S, 3, 'inn', 'The Silent Bell', { terrace: 1, side: 1 }]] },
  // Candle Row, both sides
  { id: 'am-cn', q: [[98.1, 217], [104.9, 217.2], [103.7, 213.2], [98.1, 212.9]], open: 'lr', back: 'yard', list: [[3.4, 'narrow', 3, H, 'Prior’s Mistake'], [3.4, S, 2, 'candlemaker', 'Wick & Tallow']] },
  { id: 'am-cs', q: [[106, 221.1], [98.1, 220.9], [98.1, 224.9], [106, 225]], open: 'lr', back: 'yard', list: [[3.8, S, 2, H, 'Eleven Psalms'], [4.1, S, 3, 'bakery', 'Daily, Mostly', { side: 1 }]] },
  // Pond Lane: back to back with Candle Row; opposite, two houses whose gardens run down to the monks' pond
  { id: 'am-p', q: [[98.1, 228.9], [106, 229.2], [106, 225], [98.1, 224.9]], open: 'lr', back: 'yard', list: [[4.2, S, 3, 'bookshop', 'The Chained Library', { side: 1 }], [3.7, S, 2, H, 'Carp View']] },
  { id: 'am-ps', q: [[104.3, 234.7], [97.5, 233.4], [97, 237.2], [103.5, 238.2]], open: 'lr', back: 'yard', list: [[3.4, S, 2, H, 'The Pondkeeper’s', { garden: 1 }], [3.4, S, 2, H, 'Wet Sunday', { garden: 1 }]] }];
export const MARKS = [['cloister', 'am-cloister', 88.8, 217.6, 270, 'The Cloister Garden', [9, 9]], ['abbey-west-front', 'am-west-front', 85.5, 231, 90, 'The West Door', [7.4, 1.5]], ['abbey-piers', 'am-piers-w', 88.2, 233.9, 0, 'Two Pillars, Resting', [3, 1]], ['abbey-piers', 'am-piers-e', 95.2, 233.9, 0, 'Two More', [2.8, 1]]];
export const TREES = [['yew', 85.8, 237.4], ['yew', 89, 237.5], ['willow', 106.8, 237.6]];
export const SPOTS = [['am-market', 'market-row', 90.6, 229.4, 0, 2.2], ['am-inn', 'cafe', 94.8, 229.2, 0, 1.6], ['am-choir', 'stage', 94.8, 231.9, 270, 1.2], ['am-vats', 'yard', 105.4, 218.8, 0, 1.2], ['am-bench', 'lookout', 107.2, 236.4, 0, .8],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 101.8, 229.77, 0, 0.8], ['bikes', 'bikes', 98.55, 218.22, 0, 1]];
/** How its houses are built (src/vale3d/52-city-5looks.js). */
export const LOOK = 'abbey';
