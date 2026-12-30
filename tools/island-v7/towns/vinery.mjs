// THE VINERY: a wine hamlet at the feet of a chateau that has been about to be repaired for ninety years. Avenue, square, fountain, steps, terrace, front door: all on one line, so that everybody can see who is calling.
import { swell } from './kit.mjs';
export const id = 'vinery', name = 'Sourvigne', zone = 3, at = [28, 234];
export const { bend, unbend, swing, bent } = swell(0.7, 15, 'vinery-12440');
export const JOINS = [{ id: 'east', at: [42, 238], h: 4.6 }, { id: 'south', at: [28, 244], h: 4 }];
export const poly = [[15.6, 223.6], [21, 221.8], [35, 221.8], [40.4, 223.6], [44.2, 227.6], [44.8, 234], [43.8, 241], [41.4, 245], [28, 245.4], [14.4, 245], [11.8, 241], [11.2, 234], [11.8, 227.6]];
const cl = v => Math.max(0, Math.min(1, v)), P = [[222.4, 8], [224, 7.9], [228.4, 7.1], [235.4, 5.4], [240, 4.75], [244, 4], [246, 3.7]];
const hill = z => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (z - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P.at(-1)[1]; };
/** The hill falls south; the chateau stands on a level platform cut into it, with a terrace wall in front and at both sides. */
export const height = (x, z) => x > 19.8 && x < 36.2 && z > 223.5 && z < 235.2 ? 7 : hill(z) - .65 * cl((x - 31) / 10) * cl((244 - z) / 5) * cl((z - 226) / 8);
export const STREETS = [
  { id: 'vi-avenue', name: 'The Avenue', kind: 'main', w: 4.6, pave: 0, floor: 'gravel', line: [[28, 244], [28, 239.6]] },
  { id: 'vi-east', name: 'Cork Street', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[42, 238], [37.9, 238], [33, 238]] },
  { id: 'vi-west', name: 'Lees Street', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[23, 238], [18.2, 238], [15, 238]] },
  { id: 'vi-up-e', name: 'Cellar Lane', kind: 'lane', w: 3, pave: 0, floor: 'cobble', line: [[37.9, 238], [37.9, 228]] },
  { id: 'vi-up-w', name: 'Press Lane', kind: 'lane', w: 3, pave: 0, floor: 'cobble', line: [[18.1, 238], [18.1, 228]] }];
export const PLACES = [
  { id: 'vi-square', name: 'The Tasting Square', poly: [[22.6, 235.4], [33.4, 235.4], [33.4, 240], [22.6, 240]], floor: 'setts', border: .4 },
  { id: 'vi-rows', name: 'The End of the Rows', poly: [[12.4, 236.4], [16.4, 236.2], [16.4, 239.9], [13.2, 239.9]], floor: 'gravel', border: 0 },
  { id: 'vi-terrace', name: 'The Chateau Terrace', poly: [[20, 232.7], [36, 232.7], [36, 235.1], [20, 235.1]], floor: 'gravel', border: .4 }];
export const CHANNELS = [];
export const EDGES = [['terrace', [[19.8, 229.4], [19.8, 235.2], [25.9, 235.2]]], ['terrace', [[30.1, 235.2], [36.2, 235.2], [36.2, 229.4]]]];
export const STAIRS = [{ id: 'vi-steps', from: [28, 236.8], to: [28, 233.8], w: 4 }];
const H = 'home', S = 'stone-grand';
export const ROWS = [
  { id: 'vi-se', q: [[41.8, 240.1], [31.6, 240.2], [31.6, 244], [40.6, 243.8]], open: 'lr', back: 'yard', list: [[3.4, S, 2, H, '', { garden: 1 }], [3.4, S, 2, 'cooper', 'Tannin & Oak'], [3.6, 'plaster-arcade', 3, 'wine', 'The Honest Cork', { side: 1 }]] },
  { id: 'vi-sw', q: [[24.4, 240.2], [14.2, 240.1], [15.4, 243.8], [24.4, 244]], open: 'lr', back: 'yard', list: [[3.6, 'plaster-arcade', 3, 'tavern', 'The Second Bottle', { terrace: 1, side: 1 }], [3.4, S, 2, H], [3.4, S, 2, H, 'Pip Cottage', { garden: 1 }]] },
  { id: 'vi-e', q: [[39.6, 228.6], [39.6, 235.8], [43.2, 235.8], [42.8, 229.2]], open: 'lr', back: 'yard', list: [[3.6, S, 2, H, 'The Cellarman’s'], [3.6, S, 2, 'cheesemonger', 'Rind & Reason', { side: 1 }]] },
  { id: 'vi-w', q: [[16.4, 235.8], [16.4, 228.6], [13.2, 229.2], [12.8, 235.8]], open: 'lr', back: 'yard', list: [[3.6, S, 2, 'bakery', 'Lees & Loaves', { side: 1 }], [3.6, S, 2, H]] }];
export const MARKS = [['chateau', 'vi-chateau', 28, 228.1, 0, 'Chateau Sourvigne', [16, 9]], ['koi-basin', 'vi-fountain', 28, 238.4, 0, 'The Basin', [3.6, 2.2]], ['wine-cellar', 'vi-cellar', 37.9, 226.6, 0, 'The Long Cellar', [3.6, 2]], ['press-shed', 'vi-press', 18.1, 226.6, 0, 'The Treading Shed', [3.4, 2.6]]];
export const TREES = [['cypress', 25.4, 243.6], ['cypress', 30.6, 243.6], ['cypress', 25.4, 242], ['cypress', 30.6, 242], ['cypress', 25.4, 240.5], ['cypress', 30.6, 240.5]];
export const SPOTS = [['vi-tasting', 'tables', 31.6, 238.2, 90, 1.4], ['vi-cafe', 'cafe', 24.4, 238.4, 270, 1.4], ['vi-view', 'lookout', 13.9, 238.1, 90, 1.1], ['vi-party', 'stage', 22.6, 234, 0, .9],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 35.31, 236.41, 0, 0.8], ['bikes', 'bikes', 20.89, 237.2, 0, 1]];
/** How its houses are built (src/vale3d/52-city-5looks.js). */
export const LOOK = 'mill';
