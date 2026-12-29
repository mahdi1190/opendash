/* ============================================================
   ROCK POOLS. None stand in the 3D garden, so none is offered: no stones to lift, nothing to peer into, no crab race beside one
   (94-garden-tide-4pools.js, -7crabs.js). If pools are built, this list is where the rules find them, the same on every screen.
     gardenTidePools()   [{ id, n, x, y (cells), rx (px), seed, zone, stones, sx, sy (towards the sea) }]
   ============================================================ */
const GT_ROCK = Object.freeze({ rockDk: '#5e584c', rockLo: '#857c6a', rock: '#a49b88', rockHi: '#cbc4b0', lichen: '#b8b46a', wet: '#6a6458', weed: ['#4f6a34', '#6a7e3e', '#8a8a4a'], pool: '#5f9296', poolDk: '#3e6e76', sky: '#d6ecea', anem: '#c8484a', anemHi: '#f08a7a', star: '#e0885a', barn: '#ece6d6' });
const _GT_POOLS = Object.freeze([]);
function gardenTidePools() { return _GT_POOLS; }
/** Does (x, y) (cells) lie on a pool's shelf of rock, or within pad px of it? Glints and the storm's chest keep off them. */
function gardenTideOnPool(x, y, pad) {
  const P = gardenTidePools(); if (!P.length) return false;
  const W = GARDEN_WORLD, e = pad || 0;
  for (const p of P) { const dx = (x - p.x) * W.cellW, dy = (y - p.y) * W.cellH - p.rx * .06, ax = p.rx * 1.75 + e, ay = p.rx * .85 + e; if (dx * dx / (ax * ax) + dy * dy / (ay * ay) < 1) return true; }   // (the shelf: rx 1.72 across, 0.81 down, a little below the pool's middle)
  return false;
}
