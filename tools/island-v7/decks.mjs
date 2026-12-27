// Boards on legs, wherever feet walk over water or low ground: the plank floors of a town that lie outside its solid ground, and its pier decks. One list for the land (feet may go there) and for the game (how high they stand).
import { TOWNS } from './towns/index.mjs'; import { boxPoly, markAt } from './lots.mjs'; import { inPoly } from './raster.mjs';
const mid = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
/** [{ id, town, poly: [[x, z]...] in units of the map, h }] */
export function deckList() {
  const out = []; for (const T of TOWNS) { const over = p => T.ground || T.poly && !inPoly(...mid(p), T.poly);
    for (const p of T.PLACES) if (p.floor === 'boards' && over(p.poly)) out.push({ id: T.id + '-' + p.id, town: T, poly: T.bent(p.poly, true, 1.5), h: T.height(...mid(p.poly)) });
    if (!T.ground) for (const m of T.MARKS) if (m[0] === 'pier-deck') { const [x, z, a] = markAt(m, T), [w, d] = m[6]; out.push({ id: T.id + '-' + m[1], town: T, poly: boxPoly(x, z, a, w, d + .12), h: T.height(m[2], m[3]) }); } }
  return out;
}
