// OAKHOLLOW: foresters round one great oak. Three woodland roads meet on a ring lane under its crown; the sawyer's yard lies where the timber comes in from the east, the backs of the west houses drink from the brook.
import { swell } from './kit.mjs';
export const id = 'oakhollow', name = 'Oakhollow', zone = 1, at = [102, 176.8];
export const { bend, unbend, swing, bent } = swell(0.9, 15, 'oakhollow-13844');
export const JOINS = [{ id: 'south', at: [102.6, 191], h: 4.6 }, { id: 'east', at: [119, 178.4], h: 4.6 }, { id: 'north-west', at: [94, 167], h: 4.8 }];
export const poly = [[95.8, 163.4], [101.3, 161.6], [109.4, 163], [114.6, 166.2], [119.4, 170.8], [119.8, 178.4], [119, 183.6], [115.8, 189.4], [110.4, 190.4], [102.6, 191.4], [94.8, 189.9], [89.8, 186.5], [87.6, 177.2], [88.8, 170], [92.6, 166]];
const cl = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t);
/** Nearly level, a little higher to the north-west; the oak stands on the knoll its own roots have lifted. */
export const height = (x, z) => 4.6 + .2 * ease(cl((186 - z + (102 - x) * .6) / 24)) + .5 * ease(cl((5.6 - Math.hypot(x - at[0], z - at[1])) / 3.2));
const RING = [[102.6, 184.4], [96.6, 182.4], [94.6, 177], [96.4, 171.4], [101.5, 169.2], [107.6, 170.8], [110.6, 176.6], [108.6, 182.4], [102.6, 184.4]];
export const STREETS = [
  { id: 'oh-ring', name: 'Round the Oak', kind: 'street', w: 3.6, pave: 0, floor: 'cobble', line: RING },
  { id: 'oh-south', name: 'Acorn Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[102.6, 191], [102.6, 184.4]] },
  { id: 'oh-east', name: 'Timber Road', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[119, 178.4], [114.6, 177.6], [110.6, 176.6]] },
  { id: 'oh-north', name: 'Charcoal Lane', kind: 'lane', w: 3.4, pave: 0, floor: 'cobble', line: [[94, 167], [96.4, 171.4]] }];
export const PLACES = [
  { id: 'oh-green', name: 'The Oak Green', poly: [[102.6, 182.6], [97.9, 181.1], [96.5, 177], [97.8, 172.7], [101.7, 171.1], [106.5, 172.3], [108.7, 176.7], [107.2, 181.1]], floor: 'lawn', border: .3 },
  { id: 'oh-yard', name: 'The Sawyer’s Yard', poly: [[110.3, 180.6], [114, 179.9], [113.3, 183.9], [115.1, 184.7], [114.9, 188.3], [110.8, 188.7], [109.5, 184.4]], floor: 'gravel', border: 0 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home';
export const ROWS = [
  // west: three houses with their backs to the brook
  { id: 'oh-w', q: [[95, 183.7], [92.5, 177.1], [88.6, 177.2], [91.3, 185.1]], open: 'l', back: 'yard', list: [[3.5, 'timber', 2, H, 'Low Lintel'], [3.5, 'timber', 2, H, 'Two Buckets']] },
  { id: 'oh-wn', q: [[92.5, 177.1], [94, 172.4], [90.2, 171.2], [88.6, 177.2]], open: 'r', back: 'yard', list: [[4.9, 'timber', 2, 'herbalist', 'Moss & Tincture', { garden: 1 }]] },
  // north: the carpenter at the corner of Charcoal Lane, two homes beside
  { id: 'oh-nw', q: [[97.8, 168.7], [101.6, 167.1], [101.3, 162.9], [96.4, 164.7]], open: 'l', back: 'yard', list: [[4.1, 'timber', 2, 'carpenter', 'Dovetail & Daughters', { side: 1 }]] },
  { id: 'oh-n', q: [[101.6, 167.1], [108.4, 168.9], [109.4, 164.8], [101.3, 162.9]], open: 'r', back: 'yard', list: [[3.5, 'timber', 3, H, 'Chip House'], [3.5, 'timber', 2, H]] },
  // north-east: the shop turns the corner into Timber Road
  { id: 'oh-ne', q: [[109.8, 170.1], [112.2, 175], [115, 171.3], [113.5, 168.2]], open: 'l', back: 'yard', list: [[5.4, 'timber', 3, 'grocer', 'Twine & Sundries', { side: 1 }]] },
  { id: 'oh-e', q: [[112.2, 175], [117, 176], [117.8, 172], [115, 171.3]], open: 'r', back: 'yard', list: [[4.9, 'timber', 2, H, 'The Verderer’s House', { garden: 1 }]] },
  // south: the tavern looks at the oak across its own tables; opposite, the smallest school in the country
  { id: 'oh-se', q: [[109.1, 184.4], [104.7, 185.9], [106, 189.8], [110.4, 188.3]], open: 'lr', back: 'yard', list: [[4.7, 'timber', 3, 'tavern', 'The Acorn', { terrace: 1 }]] },
  { id: 'oh-sw', q: [[100.6, 186], [96.2, 184.6], [95, 188.4], [99.4, 189.8]], open: 'lr', back: 'yard', list: [[4.6, 'timber', 2, 'school', 'The Short School', { garden: 1 }]] },
  { id: 'oh-y', q: [[118.2, 180.7], [114.4, 179.9], [113.6, 183.8], [117.4, 184.6]], open: 'lr', back: 'yard', list: [[3.9, 'timber', 2, H, 'The Sawyer’s House']] }];
export const MARKS = [['great-oak', 'great-oak', 102, 176.8, 0, 'The Great Oak', [5, 5]], ['saw-shed', 'oh-saw-shed', 112.9, 186.6, 180, 'The Saw Pit', [4, 2.8]]];
export const TREES = [['birch', 95.2, 165.4], ['birch', 111.2, 166], ['birch', 110.9, 167.4], ['oak', 116.6, 168.6], ['willow', 90.2, 185.9], ['birch', 93.2, 187.6], ['pine', 116.6, 187]];
export const SPOTS = [['oh-swing', 'playground', 98.4, 178.6, 0, 1.3], ['oh-meet', 'gathering', 106.4, 177.6, 0, 1.6], ['oh-tables', 'tables', 106.2, 182.4, 0, 1.4], ['oh-logs', 'yard', 111.8, 182.2, 0, 1.6],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 113.62, 176.27, 0, 0.8], ['bikes', 'bikes', 104.97, 179.5, 0, 1]];
/** How its houses are built (src/vale3d/52-city-5looks.js). */
export const LOOK = 'forest';
