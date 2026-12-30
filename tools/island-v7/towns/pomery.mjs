// POMERY: the cider village on its orchard terrace. Four orchard tracks slip into a paved square at different corners, so from the inside it is a closed room that smells of apples. The maypole green lies where the road from below arrives.
import { swell } from './kit.mjs';
export const id = 'pomery', name = 'Pomery', zone = 4, at = [240, 164.8];
export const { bend, unbend, swing, bent } = swell(0.9, 15, 'pomery-6454');
export const JOINS = [{ id: 'south', at: [240, 176], h: 9.4 }, { id: 'north', at: [239, 154], h: 9.8 }, { id: 'east', at: [254, 168], h: 9.6 }, { id: 'west', at: [226, 163], h: 9.6 }];
export const poly = [[227, 154.8], [239, 153.2], [249.6, 154.8], [249.7, 158.2], [249.5, 164.2], [251, 165], [255, 165.4], [255.4, 170], [254.8, 175], [246, 175.4], [240, 176.5], [230, 175.8], [225, 174.6], [224.8, 163], [226, 158]];
export const height = (x, z) => 9.6 + Math.max(-.2, Math.min(.2, (165 - z) * .019));
export const STREETS = [
  { id: 'po-south', name: 'Windfall Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[240, 176], [238.2, 172.8], [236.8, 169]] },
  { id: 'po-north', name: 'Pippin Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[239, 154], [240.6, 157], [242.4, 160.6]] },
  { id: 'po-east', name: 'Barrel Row', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[254, 168], [250, 167.7], [244.8, 167.4]] },
  { id: 'po-west', name: 'Wasp Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[226, 163], [230, 162.4], [234.2, 162.2]] }];
export const PLACES = [
  { id: 'po-square', name: 'Cider Square', poly: [[233, 160.3], [245, 160.3], [245, 169.3], [233, 169.3]], floor: 'setts', border: .8 },
  { id: 'po-green', name: 'The Maypole Green', poly: [[230.8, 169.7], [234.7, 169.6], [235.9, 172], [237.6, 175.2], [230.6, 174.6]], floor: 'lawn', border: .3 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home', S = 'stone-grand';
export const ROWS = [
  { id: 'po-n', q: [[227.4, 160.5], [239.4, 160.1], [237.8, 156], [228, 156.3]], open: 'lr', back: 'yard', list: [[3.9, S, 2, H, 'Scrumper’s End', { garden: 1 }], [3.9, S, 2, H], [4.2, 'corner-turret', 3, 'grocer', 'Core Provisions', { side: 1 }]] },
  // the east side, its back windows over the orchard pool
  { id: 'po-e', q: [[245.2, 156.6], [245.2, 165.3], [249, 165.2], [249, 156.8]], open: 'lr', back: 'front', list: [[4.1, S, 2, 'bakery', 'Crumble'], [4.6, S, 3, 'tavern', 'The Windfall', { terrace: 1, side: 1 }]] },
  // the long barns, their big doors on the square
  { id: 'po-s', q: [[253.7, 170.1], [239.4, 169.5], [240.9, 173.6], [252.8, 173.8]], open: 'lr', back: 'yard', list: [[3.1, S, 2, H, 'The Bung House', { garden: 1 }], [3.1, S, 2, H], [3.5, 'warehouse', 2, 'cooper', 'The Tight Stave'], [4.8, 'warehouse', 2, 'brewery', 'The Press House', { side: 1 }]] },
  { id: 'po-w', q: [[230.3, 173.5], [230.3, 169.7], [226.3, 169.6], [226.6, 173.3]], open: 'lr', back: 'yard', list: [[3.8, S, 2, 'beekeeper', 'Hum', { garden: 1 }]] }];
export const MARKS = [['chapel', 'po-chapel', 229.7, 166.9, 270, 'Saint Pip’s', [4.4, 6.2]], ['maypole', 'po-maypole', 233.2, 172.3, 0, 'The Maypole', [.8, .8]], ['well', 'po-well', 237.4, 164.2, 0, 'The Square Well', [1.6, 1.6]]];
export const TREES = [['apple', 235.2, 165.8], ['apple', 232, 174.2], ['willow', 250.8, 165.2], ['apple', 226.4, 158.6], ['apple', 246.6, 174.8]];
export const SPOTS = [['po-stalls', 'market-row', 239.8, 166.4, 180, 2.2], ['po-tables', 'cafe', 243.4, 163.4, 90, 1.4], ['po-may', 'gathering', 233.2, 172.3, 0, 2.1], ['po-fiddle', 'busker', 234.6, 162.4, 270, 1], ['po-pomace', 'yard', 242.8, 168, 0, 1.1],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 230.37, 161.57, 0, 0.8], ['bikes', 'bikes', 246.62, 166.78, 0, 1]];
/** How its houses are built (src/vale3d/52-city-5looks.js). */
export const LOOK = 'orchard';
