// The lines the city's vehicles run on, in cells (y = z / .8). Heights come from the ground when the map is written. All of them (and the railway) are run by src/app/94-garden-ride-*.js.
// What reads this in the game: team RIDES (C:/tmp/v4/api-rides.md) and the tram of the landmarks. Stops: where a person stands, on the pavement beside the track.
export const ROUTES = {
  tram: { id: 'city-tram', name: 'The Number One', line: [[120.8, 264.2], [128.8, 264.4], [138.2, 265.2], [146.5, 266.5], [152.1, 267.3], [158, 267.6], [165, 267.7], [170.5, 269.4], [174.2, 273.4], [178.2, 278.3], [183.6, 280.3], [190.2, 279.5], [196.9, 279], [202.7, 278.5], [208.5, 277.9], [214.3, 277.4], [220.2, 277.3], [226.7, 277.6], [230.2, 277.8], [236.3, 276.9], [244.3, 275.4], [253.3, 274.8], [257, 274.8]] /* (its stop block stands before the station's platform, not on it) */,
    stops: [['tram-west-gate', 122.4, 261.2, 'West Gate'], ['tram-square', 160, 264.4, 'Market Square'], ['tram-lantern', 205.6, 275, 'Overwater'], ['tram-terminus', 254, 271.8, 'Terminus']] },
  // posts: [x, y, how high the rope hangs over the ground there]
  cable: { id: 'skarn-cable', name: 'the Skarn cable car', names: ['the lower station', 'the upper station'], from: [185.4, 123], to: [186.8, 69], posts: [[185.7, 108, 10.8], [186.2, 89.75, 13.5]] },
  // boats: there and back between the ends, or round and round when the last point is the first; at least .55 deep, 1.9 units from a pier. Stops: on the pier, where people wait.
  steamer: { id: 'orrin-steamer', name: 'the lake steamer', coat: 'lake', line: [[287, 116.5], [295.3, 116.7], [304, 119.3], [313, 121.6], [326, 122.3], [338, 120.5], [347, 113.5], [352, 106], [353.3, 98], [349.5, 88], [340, 81], [325, 78], [300, 79], [287.5, 85], [281, 93], [275.6, 101.4], [273.8, 108.6], [275.4, 113.6], [279.8, 116], [287, 116.5]],
    stops: [['bellmere', 295.3, 120.2, 'Bellmere Pier'], ['kettle', 356.2, 100.25, 'The Kettle'], ['little-orrin', 270.3, 108.63, 'Little Orrin']] },
  ferries: [{ id: 'strait-ferry', name: 'the ferry', coat: 'sea', line: [[162, 340.5], [168.4, 340.5], [176, 339.8], [183, 338.3], [190, 338.8], [204, 342], [216, 346.6], [228, 346], [238, 340], [247, 331], [256, 324], [264, 321.4], [271, 321.4], [275.95, 322.7], [279.25, 325.3], [281.4, 328.9], [285.6, 330.15], [291, 329.25], [301, 328.9]],
    stops: [['city', 168.6, 337, 'The Long Pier'], ['sandlings', 283.6, 324.2, 'Sandlings Pier'], ['wennaport', 296, 333, 'Wennaport Quay']] }],
  // base: the middle of a level lawn (country/rides.mjs keeps it free; half: how far it reaches, else 4.5 units). loop: what a balloon that nobody boards drifts round.
  balloons: [{ id: 'garden-balloon', name: 'the balloon', base: [59, 255] }, { id: 'tulip-balloon', name: 'the balloon', base: [285.3, 251.3], half: 3.2 },
    { id: 'drift-1', drift: 1, loop: [[150, 240], [230, 200], [290, 240], [200, 320]] }, { id: 'drift-2', drift: 1, loop: [[60, 180], [110, 130], [150, 200], [80, 260]] }],
  // start: the shore where people wait. from: out on the water where the raft waits; it goes down the river's own line and stops before a bridge too low to pass
  raft: { id: 'skarn-raft', name: 'the raft', river: 'skarn-water', from: [211.3, 73.4], start: [210, 72.2] } };
/** The railway's middle line (outside the towns it lies on its own bank). Stops: where people wait, on the side the station building is on: the platform is laid there. */
export const RAIL = { id: 'vale-line', name: 'the Vale Line', w: 2.4, line: [[269.4, 150], [269.4, 157.4], [270.4, 164], [274, 169.6], [280, 172], [286, 173.4], [290.2, 177], [291.5, 183], [291.5, 206], [291.5, 230], [290, 235.4], [285.4, 238], [279, 237], [273, 236.4], [268, 239], [265.2, 243], [264.5, 249], [264.5, 279], [266, 285], [270, 288.13], [283, 288.13]], stops: [['bellmere', 267.3, 153], ['orrinbridge', 293.6, 206], ['eastgate', 262.4, 268], ['sandlings', 279, 290.7]] };
/** How far a point is from the railway's middle line (units). */
export function railAt(x, y) { return far(RAIL.line, x, y); }
/** How far a point is from under the cable car's ropes (units). */
export function cableAt(x, y) { return far([ROUTES.cable.from, ...ROUTES.cable.posts, ROUTES.cable.to], x, y); }
/** Where the tram's shelters stand: beside both tracks at every stop and at both ends (units), and how far a point is from the nearest one. */
const SHELTERS = (() => { const L = ROUTES.tram.line.map(([x, y]) => [x, y * .8]), O = [], put = (i, t) => { const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const s of [2.85, -2.85]) O.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * s, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * s]); };
  put(1, 0); put(L.length - 1, 1); for (const [, x, y] of ROUTES.tram.stops) { let b = [1e9, 1, 0]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], c = L[i], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y * .8 - a[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a[0] - dx * t, y * .8 - a[1] - dz * t); if (d < b[0]) b = [d, i, t]; } put(b[1], b[2]); } return O; })();
export function tramStopAt(x, y) { return Math.min(...SHELTERS.map(p => Math.hypot(p[0] - x, p[1] - y * .8))); }
/** How far a point is from the tram's two tracks (units, from the middle line). */
/** Nothing but paving nearer than this to the middle line (units): two tracks .85 either side, a car .78 wide each way, and a hand's breadth. */
export const TRAM_FREE = 1.85;
/** What runs on rails: its middle line, how far to each side nothing may stand or be for sale (the car and a hand's breadth), and how far to each side there must be road under it (0: it has a bed of its own). Asked by rules.mjs and tools/world-check.mjs. */
export const ON_RAILS = [{ id: ROUTES.tram.id, line: ROUTES.tram.line, free: TRAM_FREE, road: 1.35 }, { id: RAIL.id, line: RAIL.line, free: RAIL.w / 2 + .3, road: 0 }];
/** Every .4 along such a line: [x, z, and across it: ux, uz], in units. */
export function alongRails(L, step = .4) { const O = []; for (let i = 1; i < L.length; i++) { const ax = L[i - 1][0], az = L[i - 1][1] * .8, dx = L[i][0] - ax, dz = L[i][1] * .8 - az, l = Math.hypot(dx, dz) || 1; for (let s = 0; s < l; s += step) O.push([ax + dx * s / l, az + dz * s / l, -dz / l, dx / l]); } return O; }
/** Everybody's land on a line: { plot id: how deep } from its cells (units). */
export function landOnRails(r, cells) { const O = {}; for (const [id, c] of Object.entries(cells)) for (const [x, y] of c) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const d = far(r.line, x + i, y + j); if (d < r.free) O[id] = Math.max(O[id] || 0, r.free - d); } return O; }
/** How far from the way of the nearest big boat (units). */
export function boatAt(x, y) { return Math.min(...[ROUTES.steamer, ...ROUTES.ferries].map(b => far(b.line, x, y))); }
export function tramAt(x, y) { return far(ROUTES.tram.line, x, y); }
function far(L, x, y) { let b = 99; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], [cx, cy] = L[i], dx = cx - ax, dz = (cy - ay) * .8, q = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * .8 * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * q, (y - ay) * .8 - dz * q)); } return b; }
