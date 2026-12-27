// POMERY: the cider village on its orchard terrace. Four orchard tracks slip into a paved square at different corners, so from the inside it is a closed room that smells of apples. The maypole green lies where the road from below arrives.
import { swell } from './kit.mjs';
export const id = 'pomery', name = 'Pomery', zone = 4, at = [240, 164.8];
export const { bend, unbend, swing, bent } = swell(0.9, 15, 'pomery-6454');
export const JOINS = [{ id: 'south', at: [240, 176], h: 9.4 }, { id: 'north', at: [239, 154], h: 9.8 }, { id: 'east', at: [254, 168], h: 9.6 }, { id: 'west', at: [226, 163], h: 9.6 }];
export const poly = [[229, 154.9], [239, 153.4], [250.6, 154.9], [254.8, 160.4], [254.9, 168], [253.2, 173.6], [246, 175.2], [240, 176.5], [230.6, 175.6], [226, 172.4], [225.4, 163], [226.4, 158]];
export const height = (x, z) => 9.6 + Math.max(-.2, Math.min(.2, (165 - z) * .019));
export const STREETS = [
  { id: 'po-south', name: 'Windfall Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[240, 176], [238.9, 172.8], [237.6, 169]] },
  { id: 'po-north', name: 'Pippin Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[239, 154], [240.6, 157], [242.4, 160.6]] },
  { id: 'po-east', name: 'Barrel Row', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[254, 168], [250, 167.7], [245.8, 167.4]] },
  { id: 'po-west', name: 'Wasp Lane', kind: 'street', w: 3.8, pave: 0, floor: 'cobble', line: [[226, 163], [230, 162.4], [234.2, 162.2]] }];
export const PLACES = [
  { id: 'po-square', name: 'Cider Square', poly: [[234, 160.3], [246, 160.3], [246, 169.3], [234, 169.3]], floor: 'setts', border: .8 },
  { id: 'po-green', name: 'The Maypole Green', poly: [[231.6, 169.7], [235.6, 169.5], [236.6, 172], [237.8, 175.2], [231.4, 174.6]], floor: 'lawn', border: .3 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home', S = 'stone-grand';
export const ROWS = [
  { id: 'po-n', q: [[228, 160.5], [240.1, 160.1], [238, 156], [229.4, 156.3]], open: 'lr', back: 'yard', list: [[4, S, 2, H, 'Scrumper’s End', { garden: 1 }], [4, S, 2, H], [4.2, 'corner-turret', 3, 'grocer', 'Core Provisions', { side: 1 }]] },
  { id: 'po-e', q: [[246.2, 157], [246.2, 165.3], [250.4, 165.4], [250.4, 157.4]], open: 'l', back: 'yard', list: [[3.9, S, 2, 'bakery', 'Crumble'], [4.4, S, 3, 'tavern', 'The Windfall', { terrace: 1, side: 1 }]] },
  { id: 'po-er', q: [[250.4, 165.4], [254, 165.7], [253.8, 161.8], [250.4, 161.6]], open: 'r', back: 'yard', list: [[3.6, S, 2, H, '', { garden: 1 }]] },
  // the long barns, their big doors on the square
  { id: 'po-s', q: [[252.2, 169.95], [239.9, 169.5], [241.4, 173.8], [250.9, 173.9]], open: 'lr', back: 'yard', list: [[3.5, S, 2, H, 'The Bung House'], [4, 'warehouse', 2, 'cooper', 'The Tight Stave'], [5, 'warehouse', 2, 'brewery', 'The Press House', { side: 1 }]] },
  { id: 'po-w', q: [[231.2, 173.4], [231.2, 169.7], [227.3, 169.6], [227.8, 173]], open: 'lr', back: 'yard', list: [[3.7, S, 2, 'beekeeper', 'Hum', { garden: 1 }]] }];
export const MARKS = [['chapel', 'po-chapel', 230.7, 166.9, 270, 'Saint Pip’s', [4.4, 6.2]], ['maypole', 'po-maypole', 234.2, 172.4, 0, 'The Maypole', [.8, .8]], ['well', 'po-well', 238, 164, 0, 'The Square Well', [1.6, 1.6]]];
export const TREES = [['apple', 243.8, 164.8], ['apple', 232.4, 174], ['apple', 244.4, 157.4], ['apple', 252.4, 159.8], ['apple', 243.6, 174.7], ['apple', 227, 159]];
export const SPOTS = [['po-stalls', 'market-row', 240.4, 166.6, 180, 2.4], ['po-tables', 'cafe', 244.4, 162.6, 90, 1.5], ['po-may', 'gathering', 234.2, 172.4, 0, 2.2], ['po-fiddle', 'busker', 235.6, 167.8, 270, 1.1], ['po-pomace', 'yard', 243.6, 168, 0, 1.2]];
