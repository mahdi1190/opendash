/* ============================================================
   AN EVEN PICTURE. What is still to be built gets what the picture leaves over, not a fixed share: where the picture itself is quick there is room for a good bite, where it is long the bite is
   small, so that building never makes a slow picture slower than it has to.
     V.spare()     thousandths of a second the builders may have in this picture (the purse in 00-core.js)
     V.load        what a picture costs the page without them, smoothed
   ============================================================ */
{
let t0 = 0, last = 0; V.load = 0; const tick = V.tick, draw = V.draw;
V.tick = (now) => { t0 = performance.now(); V.built = 0; tick(now); };
V.draw = () => { draw(); if (!t0) return; const w = performance.now() - t0 - (V.built || 0); t0 = 0; if (w > 0 && w < 120) V.load += (w - V.load) * (V.load ? .06 : 1); };
/* (never less than a tenth of the time between two pictures, or a slow computer would never be done) */
V.spare = () => { last += (Math.min(60, (V.dt || .016) * 1000) - last) * .06; return Math.max(1.6, last * .1, Math.min(3.2, 9 - V.load)); };
}
