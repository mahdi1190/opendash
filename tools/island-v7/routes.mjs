// The lines the city's vehicles run on, in cells (y = z / .8). Heights come from the ground when the map is written. The railway itself is RAIL in plan.mjs.
// What reads this in the game: team RIDES (C:/tmp/v4/api-rides.md) and the tram of the landmarks. Stops: where a person stands, on the pavement beside the track.
export const ROUTES = {
  tram: { id: 'city-tram', name: 'The Number One', line: [[119.4, 264.2], [128.8, 264.4], [138.2, 265.2], [146.5, 266.5], [152.1, 267.3], [158, 267.6], [165, 267.7], [170.5, 269.2], [175, 273], [179.6, 277.8], [184.1, 279.7], [190.2, 279.3], [196.9, 279], [202.7, 278.5], [208.5, 277.9], [214.3, 277.4], [220.2, 277.3], [226.7, 277.6], [230.2, 277.8], [236.3, 276.9], [244.3, 275.4], [253.3, 274.8], [259.4, 274.8]],
    stops: [['tram-west-gate', 122.4, 261.2, 'West Gate'], ['tram-square', 160, 264.4, 'Market Square'], ['tram-lantern', 205.6, 275, 'Overwater'], ['tram-east-gate', 219.6, 274.2, 'East Gate'], ['tram-terminus', 254, 271.8, 'Terminus']] },
  // posts: [x, y, how high the rope hangs over the ground there]
  cable: { id: 'skarn-cable', name: 'The Skarn Cable Car', from: [185.4, 118.9, 18], to: [186.8, 72.75, 47.3], posts: [[185.7, 108, 6.5], [186.2, 89.75, 12]] } };
/** How far a point is from the tram's two tracks (units, from the middle line). */
export function tramAt(x, y) { let b = 99; const L = ROUTES.tram.line; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], [cx, cy] = L[i], dx = cx - ax, dz = (cy - ay) * .8, q = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * .8 * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * q, (y - ay) * .8 - dz * q)); } return b; }
