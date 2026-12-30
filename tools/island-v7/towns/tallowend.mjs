// TALLOW END: the poor quarter outside the wall, on the wrong side of the brook, in the ditch of ground left over between the orchard cliff, Eastgate's back walls and the railway.
// The Marrish built it with what the tallow works and the tannery threw away. The works are dead; the people are not. Everything is one room too small, everything has a second way out.
// Orchard Steps (old, steep, everybody's short cut to the cider village) come down past six doors; Wick Street runs from their foot under the cliff to Pump Square and the works; the Cut runs behind it all, from the steps to the railway.
import { swell } from './kit.mjs';
export const id = 'tallowend', name = 'Tallow End', zone = 2, at = [258, 181];
export const { bend, unbend, swing, bent } = swell(0.4, 15, 'tallowend-5988');
export const JOINS = [{ id: 'west', at: [238.2, 186.4], h: 3.4 }, { id: 'east', at: [277.4, 177.6], h: 3.6 }, { id: 'steps', at: [239.5, 177.2], h: 8.9 }];
export const poly = [[223.6, 183.4], [224.1, 180.3], [233.3, 180.3], [233.4, 176.9], [243.4, 176.7], [255.2, 176.6], [263.5, 172.8], [264.7, 171.8], [264.7, 168.9], [267.7, 168.7], [267.7, 165.5], [274.8, 165.5], [277.6, 168.8], [277.7, 186.5], [267.8, 186.6], [266.8, 188.8], [264.4, 190.7], [262.1, 190.7], [262, 186.6], [230, 186.6], [230.1, 194.6], [227.1, 194.6], [226.6, 190], [225, 186.4]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * cl(t, 0, 1), F = [[208, 172], [221, 175.2], [236, 176.8], [252, 177.1], [262, 172], [274, 163.2]];
/** The edge of the orchard terrace above: z at a given x. */
const cliff = x => { for (let i = 1; i < F.length; i++) if (x <= F[i][0]) return mix(F[i - 1][1], F[i][1], (x - F[i - 1][0]) / (F[i][0] - F[i - 1][0])); return 163.2 - (x - 274); };
const inP = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < (poly[j][0] - poly[i][0]) * (z - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c; return c; };
/** Inside: nearly level, a little up to the tenement court, and the steep line of the steps. Outside: the slope and the cliff as the country has them, so that the back wall stands where the ground jumps. */
export function height(x, z) {
  const low = x < 232 ? mix(3, 3.4, (x - 224) / 6) : z < 176 && x > 262 ? mix(3.6, 4.1, (176 - z) / 8) : mix(3.4, 3.6, (x - 250) / 22), steps = mix(3.4, 9.1, (185.9 - z) / 9);
  /* the ground of the steps goes on under the houses along them: no ditch between the flight and a front */
  if (z < 186 && x > (z > 177 && z < 183.8 ? 236.3 : 236.9) && x < (z < 182.8 ? 241.3 - Math.max(0, z - 177.1) * .1 : 240.1)) return Math.max(low, steps);
  if (inP(x, z)) return low;
  const s = z - cliff(x); return x < 240 ? mix(low, 9.3, (6.6 - s) / 6.2) : mix(low, 9.4, (3 - s) / 3);
}
export const STREETS = [
  { id: 'ta-steps', name: 'Orchard Steps', kind: 'lane', w: 2.8, pave: 0, floor: 'cobble', line: [[238.2, 186.4], [238.35, 184], [238.65, 181], [239, 178.4], [239.2, 177.2]] },
  { id: 'ta-elbow', name: 'The Elbow', kind: 'lane', w: 1.5, pave: 0, floor: 'cobble', line: [[238.3, 184.9], [242.3, 184.5], [243.8, 182.7], [244.7, 181.2]] },
  { id: 'ta-wick', name: 'Wick Street', kind: 'lane', w: 2.3, pave: 0, floor: 'cobble', line: [[244.6, 181.2], [252, 181.2], [258.6, 181.2]] },
  { id: 'ta-tallow', name: 'Tallow Street', kind: 'street', w: 2.8, pave: 0, floor: 'cobble', line: [[277.4, 177.6], [272, 177.6], [266.6, 177.7]] },
  { id: 'ta-skin', name: 'Skin Lane', kind: 'lane', w: 2.2, pave: 0, floor: 'cobble', line: [[238.2, 185.3], [234, 185.3], [229.4, 185.3]] },
  { id: 'ta-cut', name: 'The Cut', kind: 'lane', w: 1.2, pave: 0, floor: 'gravel', line: [[238.3, 186], [248, 186], [258, 186], [266.6, 186]] },
  { id: 'ta-pinch', name: 'The Pinch', kind: 'lane', w: 1.1, pave: 0, floor: 'gravel', line: [[252.1, 181.4], [252.1, 186]] },
  { id: 'ta-bone', name: 'Bone Lane', kind: 'lane', w: 1.8, pave: 0, floor: 'cobble', line: [[266.6, 181], [266.6, 186]] },
  { id: 'ta-back', name: 'Render Lane', kind: 'lane', w: 1.2, pave: 0, floor: 'gravel', line: [[266.6, 185.9], [272, 185.9], [277.1, 185.8], [277.1, 178]] }];
export const PLACES = [
  { id: 'ta-pump-square', name: 'Pump Square', poly: [[257.6, 180.1], [265, 176.7], [267.4, 176.4], [267.4, 182.2], [258, 182.3]], floor: 'cobble', border: 0 },
  { id: 'ta-court', name: 'Lantern Court', poly: [[268.5, 169.4], [274, 169.4], [274, 176.1], [268.5, 176.1]], floor: 'cobble', border: 0 },
  { id: 'ta-yard', name: 'The Tan Yard', poly: [[224.2, 184.3], [230.4, 184.2], [230.4, 186.4], [229.6, 187.2], [226.4, 187.2], [225, 186]], floor: 'gravel', border: 0 },
  { id: 'ta-gardens', name: 'The Embankment Gardens', poly: [[262.3, 186.8], [267.4, 186.8], [266.5, 188.7], [264.3, 190.5], [262.3, 190.5]], floor: 'lawn', border: 0 }];
export const CHANNELS = [];
export const EDGES = [['terrace', [[224.3, 180.4], [233.4, 180.4], [233.5, 177], [236.7, 176.9]]], ['terrace', [[240.3, 176.8], [255.3, 176.7], [263.6, 172.9], [264.8, 171.9], [264.8, 169], [267.8, 168.8], [267.8, 165.6]]]];
export const STAIRS = [{ id: 'ta-orchard-steps', from: [238.2, 185.6], to: [239.1, 177.3], w: 2.4 }];
const H = 'home', F_ = 'flats', B = 'brick-tall', N = 'narrow', T = 'timber';
export const ROWS = [
  // Skin Lane: the last three houses before the water
  { id: 'ta-w', q: [[224.7, 184.1], [233.7, 184.1], [233.7, 181], [224.7, 181]], open: 'lr', back: 'yard', list: [[3.1, T, 2, 'shebeen', 'Reeve’s Front Room', { side: 1 }], [2.95, B, 2, 'smithy', 'Fenn Mends It'], [2.95, N, 2, H]] },
  // the steps: doors one above the other
  { id: 'ta-sw', q: [[236.8, 184.1], [236.8, 181.1], [233.8, 181.1], [233.8, 184.1]], open: 'l', back: 'yard', list: [[3, N, 2, H, 'Bottom Step']] },
  { id: 'ta-su', q: [[236.8, 181.1], [236.8, 177.4], [233.8, 177.4], [233.8, 181.1]], open: 'r', back: 'yard', list: [[3.6, N, 2, H, 'Halfway']] },
  { id: 'ta-se', q: [[241, 176.9], [240.5, 183], [243.1, 183], [243.6, 176.9]], open: 'r', back: 'yard', list: [[2.95, B, 2, H, 'Out of Breath'], [2.95, N, 3, H]] },
  // Wick Street: two thin terraces, one with its back in the cliff, one with its back to the Cut; the Pinch goes through between them
  { id: 'ta-n', q: [[243.7, 180], [255.5, 180], [255.5, 177.1], [243.7, 177.1]], open: 'r', back: 'yard', list: [[2.95, B, 2, H], [2.95, B, 2, H], [2.95, B, 3, F_, '', { homes: 2 }], [2.95, N, 2, H, 'The Damp One']] },
  { id: 'ta-s1', q: [[251.5, 182.4], [244.7, 182.4], [244.9, 185.3], [251.5, 185.3]], open: 'lr', back: 'yard', list: [[2.95, B, 2, 'washhouse', 'The Washhouse'], [3.85, 'warehouse', 2, 'boxing', 'The Fat Lip']] },
  { id: 'ta-s2', q: [[261.5, 182.4], [252.7, 182.4], [252.7, 185.3], [261.5, 185.3]], open: 'r', back: 'yard', list: [[2.95, B, 2, 'clinic', 'The Tuesday Clinic'], [2.95, N, 2, H], [2.95, B, 2, H, 'Mind the Drip']] },
  // Pump Square
  { id: 'ta-b', q: [[256.4, 179.9], [265, 176.1], [263.8, 173.2], [255.7, 177]], open: 'lr', back: 'yard', list: [[2.95, N, 3, 'pawn', 'Until Payday'], [2.95, 'shop-row', 2, 'grocer', 'One of Everything'], [2.95, N, 3, 'chemist', 'Proper Remedies', { side: 1 }]] },
  { id: 'ta-hall', q: [[265.7, 182.4], [261.5, 182.4], [261.5, 185.3], [265.7, 185.3]], open: 'l', back: 'front', list: [[4.2, 'brick-tall', 1, 'soup-kitchen', 'The Chapel Hall', { side: 1 }]] },
  // the leaning tenement round Lantern Court, which has no lantern
  { id: 'ta-tw', q: [[268.3, 176], [268.3, 169.4], [265.2, 169.4], [265.2, 176]], open: 'l', back: 'yard', list: [[3.3, B, 3, F_, 'Lantern Court', { homes: 3 }], [3.3, B, 3, F_, '', { homes: 3 }]] },
  { id: 'ta-tn', q: [[268.3, 169.2], [274.3, 169.2], [274.3, 166.1], [268.3, 166.1]], open: '', back: 'yard', list: [[3, B, 3, F_, '', { homes: 3 }], [3, B, 3, F_, '', { homes: 3 }]] },
  { id: 'ta-te', q: [[274.2, 169.4], [274.2, 176], [277.2, 176], [277.2, 169.4]], open: 'r', back: 'yard', list: [[3.3, B, 3, F_, '', { homes: 3 }], [3.3, B, 3, F_, '', { homes: 3 }]] }];
export const MARKS = [['tallow-works', 'ta-works', 272, 182.2, 180, 'The Tallow Works', [9, 6]], ['tannery-sheds', 'ta-tannery', 228.6, 190.9, 180, 'The Tannery', [2.6, 7]], ['court-arch', 'ta-arch', 271.25, 175.4, 0, 'Lantern Arch', [5.5, 1.1]], ['street-pump', 'ta-pump', 262.4, 179.8, 0, 'The Pump', [.9, .9]]];
export const TREES = [['apple', 263.4, 189.6], ['birch', 276.2, 167.6]];
export const SPOTS = [
  ['ta-queue', 'queue', 261, 180.6, 0, .9], ['ta-corner', 'gathering', 265.6, 178.2, 0, .9], ['ta-preacher', 'busker', 264.4, 181.4, 0, .7], ['ta-fire', 'gathering', 266.6, 184.4, 0, .7], ['ta-cards', 'tables', 227, 185.4, 0, .9],
  ['ta-washing', 'yard', 271.2, 170.7, 0, 1], ['ta-football', 'playground', 271.2, 173, 0, 1.4, 'football'], ['ta-allotment', 'yard', 264.6, 188.3, 0, 1.3], ['ta-steps-talk', 'gathering', 239, 185.2, 0, .8],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 267.11, 176.61, 0, 0.8], ['bikes', 'bikes', 270.53, 186.32, 0, 1]];
