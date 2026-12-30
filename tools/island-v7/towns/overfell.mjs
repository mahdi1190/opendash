// OVERFELL: the last village below the mountain. One street shelters between two rows of slate roofs; the lane from the cable car drops into it opposite the chapel, whose bell is rung in fog.
import { swell } from './kit.mjs';
export const id = 'overfell', name = 'Overfell', zone = 5, at = [210, 119];
export const { bend, unbend, swing, bent } = swell(0.7, 15, 'overfell-536');
export const JOINS = [{ id: 'east', at: [224, 122.9], h: 13 }, { id: 'west', at: [196, 120], h: 13.4 }, { id: 'north', at: [208, 113], h: 13.8 }];
export const poly = [[196, 111.6], [206, 111.4], [212, 111.4], [218.4, 112.8], [224.2, 115.4], [224.6, 123.4], [217.8, 127.4], [208, 126.7], [199.4, 126.9], [195.4, 123], [195.4, 116.6]];
const cl = v => Math.max(0, Math.min(1, v));
export const height = (x, z) => 13.4 - .4 * cl((x - 208) / 16) + .4 * cl((118.4 - z) / 5.4) * cl(1.5 - Math.abs(x - 208) / 10);
export const STREETS = [
  { id: 'ov-street', name: 'The Street', kind: 'street', w: 3.8, pave: 0, floor: 'flags', line: [[224, 122.9], [219.5, 121.2], [214, 119.2], [208, 118.4], [201, 118.8], [196, 120]] },
  { id: 'ov-north', name: 'Cable Lane', kind: 'lane', w: 3.2, pave: 0, floor: 'cobble', line: [[208, 113], [208, 118.4]] }];
export const PLACES = [{ id: 'ov-step', name: 'The Doorstep', poly: [[206.1, 118.2], [209.9, 118.2], [210, 121.4], [206, 121.4]], floor: 'flags', border: 0 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home', S = 'stone-grand', L = { look: 'alpine' };
export const ROWS = [
  { id: 'ov-nw', q: [[196.2, 117.5], [206.2, 116.3], [206.1, 112.7], [197.6, 113.4]], open: 'lr', back: 'yard', list: [[3.3, S, 2, H, 'Draughty', L], [3.3, S, 2, 'weaver', 'Warp & Weft', L], [3.4, S, 2, 'grocer', 'Everything Twice', { ...L, side: 1 }]] },
  { id: 'ov-ne', q: [[209.8, 116.2], [216.8, 117.9], [217.8, 114.2], [210, 112.6]], open: 'l', back: 'yard', list: [[4, S, 3, 'inn', 'The Last Chimney', { ...L, side: 1 }], [3.4, S, 2, H, '', L]] },
  { id: 'ov-e', q: [[216.8, 117.9], [221.6, 119.8], [222.9, 116.3], [217.8, 114.2]], open: 'r', back: 'yard', list: [[4.9, S, 2, 'dairy', 'The Cold Shelf', { ...L, garden: 1 }]] },
  { id: 'ov-se', q: [[217.6, 122.8], [210.3, 120.9], [210.2, 124.7], [216.8, 126.2]], open: 'lr', back: 'yard', list: [[3.7, S, 2, H, 'Second Blanket', L], [3.8, S, 3, 'chandler', 'The Guides’ House', L]] },
  { id: 'ov-sw', q: [[205.8, 120.6], [198.7, 121.6], [199.5, 125.1], [205.8, 124.5]], open: 'lr', back: 'yard', list: [[3.6, S, 2, H, '', L], [3.6, S, 2, H, 'Knock Loudly', L]] }];
export const MARKS = [['chapel-small', 'ov-chapel', 208, 123.5, 180, 'The Fog Chapel', [3.6, 4.2]]];
export const TREES = [['pine', 223.6, 121 - 2.4], ['pine', 197.4, 124.6], ['birch', 219.6, 124.2]];
export const SPOTS = [['ov-wood-1', 'yard', 207.2, 120.2, 0, .8], ['ov-wood-2', 'yard', 197.2, 122.3, 0, .9], ['ov-bench', 'tables', 211.6, 118.2, 0, 1], ['ov-queue', 'queue', 208, 114.6, 0, 1],
  // the town's board with its back to something, read from the south; the bicycles beside the way, before no door
  ['board', 'board', 210.46, 117.67, 0, 0.8], ['bikes', 'bikes', 202.09, 118.58, 0, 1]];
