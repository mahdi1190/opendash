// Boards on legs, wherever feet walk over water or low ground: the plank floors of a town that lie outside its solid ground, and its pier decks. One list for the land (feet may go there) and for the game (how high they stand).
import { TOWNS } from './towns/index.mjs'; import { boxPoly, markAt } from './lots.mjs'; import { inPoly } from './raster.mjs'; import { localTo, ZS } from './place.mjs';
const mid = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
/** [{ id, town, poly: [[x, z]...] in units of the map, h }] */
export function deckList() {
  const out = []; for (const T of TOWNS) { const over = p => T.ground || T.poly && !inPoly(...mid(p), T.poly);
    for (const p of T.PLACES) if (p.floor === 'boards' && over(p.poly)) out.push({ id: T.id + '-' + p.id, town: T, poly: T.bent(p.poly, true, 1.5), h: T.height(...mid(p.poly)) });
    if (!T.ground) for (const m of T.MARKS) if (m[0] === 'pier-deck') { const [x, z, a] = markAt(m, T), [w, d] = m[6]; out.push({ id: T.id + '-' + m[1], town: T, poly: boxPoly(x, z, a, w, d + .12), h: T.height(m[2], m[3]) }); } }
  return out;
}
/** The small piers of the country, each on its own water: their boards are as high as the highest land under them, so one walks on from the bank without a step, and never less than a hand's breadth or three over the water. [{ id, poly: [[x, y]...] in cells, h }] */
export function pierDecks(D, rows) {
  const { G } = D, out = []; for (const r of rows) { if (!/^pier(-\d)?$/.test(r.kind) || r.layer || /^pier/.test(r.id || '')) continue;
    const [x0, x1, z0, z1] = r.k.foot, at = (u, v) => localTo(r.x, r.y, r.turn, u, v); let land = -9, water = -9;
    for (let u = x0; u <= x1 + .01; u += (x1 - x0) / 8) for (let v = z0; v <= z1 + .01; v += (z1 - z0) / 10) { const k = G.idx(...at(u, v)); land = Math.max(land, D.H[k]); if (D.wet[k]) water = Math.max(water, D.wl[k]); }
    out.push({ id: 'pier-at-' + Math.round(r.x) + '-' + Math.round(r.y), poly: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([u, v]) => at(u, v)), h: Math.max(land + .01, water + .35) }); }
  return out;
}
