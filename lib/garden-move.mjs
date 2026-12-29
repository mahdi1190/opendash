// A garden from another map comes onto this one (28 Dec 2026: the garden is an alpha, its old maps are gone).
// Pure and the same on every device: no clock, no chance, no storage. The page and the server's fence use this one function
// (lib/garden-island.mjs puts its text in the page); tools/garden-move-check.mjs tries it on made-up and on broken gardens.
//
//   gardenMoveToVale(garden, layout) -> { garden, counts: { packed } }, or null when there is nothing to move
//
// What stays: everything that is not a place (coins, level, the books, the ledger, gear, houses, pets, the story, who lives where).
// Everything that stood somewhere waits whole in the bag (`_packed: 3`, its growth kept), and the old oak stands at its own place again.
// What was only a mark on the old ground (paths, painted ground, meadows, sand castles, lines in the ice, buried tins) is gone with it: the
// server keeps the garden as it was (lib/garden-ui-archive.mjs).
export function gardenMoveToVale(garden, layout) {
  'use strict';
  const D = layout.data, V = D.world.v, map = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  if (!garden || typeof garden !== 'object' || !garden.since) return null;
  const was = Number(map(garden.seen).world) || 1; if (was > V || was === V && garden.seen.worldLayout === layout.fingerprint) return null;   // (a garden of a later version is not ours to touch)
  const g = JSON.parse(JSON.stringify(garden)); let packed = 0;
  for (const kind of ['plants', 'decor']) { g[kind] = map(g[kind]); for (const [uid, r] of Object.entries(g[kind])) {
    if (!r || typeof r !== 'object') { delete g[kind][uid]; continue; }
    if (uid === 'heart') { r.x = D.anchors.heart.x; r.y = D.anchors.heart.y; } else { if (r._packed !== 3) packed++; r._packed = 3; }
  } }
  g.wd = map(g.wd); for (const k of Object.keys(g.wd)) if (/^((feature|sight)\.place|tdc|gw\.md|p3tin|p3r|p3stl|was\d+|design\.archive)\.|^(fa\.plan|p1\.odd)$/.test(k)) delete g.wd[k];
  if (g.dr) g.dr = {}; if (map(g.wi).sk) g.wi.sk = {};
  if (map(g.dz).lay) g.dz.lay = {};
  g.seen = map(g.seen); g.seen.world = V; g.seen.worldLayout = layout.fingerprint; g.seen['world' + V + '.from'] = was; g.seen['world' + V + '.counts'] = { packed }; delete g.seen.fresh;
  return { garden: g, counts: { packed } };
}

/** What a move must still hold: every plant and decoration by its own id and kind, and every line of the books. Empty when nothing is lost.
 * (Not which thing lies in which pocket, pk: that is an arrangement of what you own, and the game itself tidies it the moment the garden opens.) */
export function gardenMoveLost(before, after) {
  const lost = [], a = before || {}, b = after || {};
  for (const [k, id] of [['plants', 'p'], ['decor', 'd']]) for (const [uid, r] of Object.entries(a[k] || {})) { if (!r || typeof r !== 'object') continue; const n = (b[k] || {})[uid]; if (!n || n[id] !== r[id]) lost.push(k + '.' + uid); }
  for (const k of ['fl', 'bl', 'sp', 'vl', 'rib', 'disc', 'gr', 'mu', 'gv']) for (const id of Object.keys(a[k] || {})) if (!(b[k] && Object.hasOwn(b[k], id))) lost.push(k + '.' + id);
  if (String(b.since) !== String(a.since)) lost.push('since');   // a day (2026-11-20), or a number in an old garden
  return lost;
}
