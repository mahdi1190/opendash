// SKARNFOOT: the climbers' hamlet. The road up stops being a road here: one short row, a square with a map board, and everything a person needs before or after being foolish on a mountain.
import { swell } from './kit.mjs';
export const id = 'skarnfoot', name = 'Skarnfoot', zone = 5, at = [167, 103];
export const { bend, unbend, swing, bent } = swell(0.6, 14, 'skarnfoot-4055');
export const JOINS = [{ id: 'south', at: [166, 108], h: 17 }, { id: 'north', at: [166, 98], h: 18.2 }];
export const poly = [[157.6, 96.9], [166, 96.6], [176.4, 97], [179.4, 100.4], [179.4, 105.4], [176.8, 109.4], [166, 109.4], [157.4, 109.3], [154, 105.6], [154, 100.6]];
export const height = (x, z) => 17 + 1.2 * Math.max(0, Math.min(1, (108 - z) / 10));
export const STREETS = [
  { id: 'sk-south', name: 'The Way Up', kind: 'street', w: 3.6, pave: 0, floor: 'cobble', line: [[166, 108], [166, 104.6]] },
  { id: 'sk-north', name: 'The Way Down', kind: 'street', w: 3.6, pave: 0, floor: 'cobble', line: [[166, 98], [166, 101]] },
  { id: 'sk-west', name: 'Sledge Row', kind: 'lane', w: 3.4, pave: 0, floor: 'cobble', line: [[158.6, 103.1], [164.4, 103.1]] },
  { id: 'sk-east', name: 'Skarn Row', kind: 'lane', w: 3.4, pave: 0, floor: 'cobble', line: [[169, 103.1], [177, 103.1]] }];
export const PLACES = [
  { id: 'sk-square', name: 'Last Flat Place', poly: [[164.1, 99.2], [169.4, 99.2], [169.4, 105.2], [164.1, 105.2]], floor: 'flags', border: .3 },
  { id: 'sk-edge', name: 'The Edge', poly: [[176.6, 101.3], [178.6, 101.3], [178.6, 105], [176.6, 105]], floor: 'boards', border: 0 }];
export const CHANNELS = [], EDGES = [], STAIRS = [];
const H = 'home', S = 'stone-grand', L = { look: 'alpine' };
export const ROWS = [
  { id: 'sk-nw', q: [[157.2, 101.2], [164, 101.2], [164, 97.7], [158.4, 97.8]], open: 'lr', back: 'yard', list: [[3.4, S, 2, H, 'Wet Socks', L], [3.4, S, 2, 'tea', 'The Flat Kettle', { ...L, side: 1 }]] },
  { id: 'sk-sw', q: [[164, 105], [157.2, 105], [158.4, 108.4], [164, 108.5]], open: 'lr', back: 'yard', list: [[3.4, S, 2, 'chandler', 'Rope & Regret', { ...L, side: 1 }], [3.4, S, 2, H, '', L]] },
  { id: 'sk-ne', q: [[169.6, 101.2], [177.3, 101.2], [176, 97.9], [169.6, 97.7]], open: 'lr', back: 'yard', list: [[4.4, S, 3, 'hotel', 'The Second Attempt Hostel', { ...L, side: 1 }], [3.4, S, 2, H, 'Guide’s Rest', L]] },
  { id: 'sk-se', q: [[177.5, 105], [168, 105.2], [168, 108.6], [176, 108.4]], open: 'lr', back: 'yard', list: [[3.1, S, 2, H, '', L], [3.1, S, 2, 'bakery', 'Dense Bread', L], [3.4, S, 2, 'hospital', 'The Doctor', { ...L, side: 1 }]] }];
export const MARKS = [['sledge-shed', 'sk-sledges', 156.3, 103.1, 270, 'The Sledge Shed', [3.6, 2.6]]];
export const TREES = [['pine', 155.6, 99.8], ['pine', 155.8, 107], ['pine', 178.4, 99.2]];
export const SPOTS = [['sk-map', 'lookout', 168.3, 100.2, 0, .9], ['sk-tea', 'cafe', 165, 102, 0, .9], ['sk-gather', 'gathering', 167.4, 103.4, 0, 1.4], ['sk-view', 'lookout', 177.8, 103.1, 270, .8]];
