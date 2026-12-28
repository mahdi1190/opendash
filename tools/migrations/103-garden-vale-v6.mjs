// The garden moves onto the vale the app has now (it was layout 6, it is layout 7) with everything it holds (lib/garden-move.mjs). The page does the same when an
// older garden turns up later (a restored backup, another device), so the two give the same result.
import { runIfMain } from './_lib.mjs';
import { gardenIsland } from '../../lib/garden-island.mjs';
import { gardenMoveToVale, gardenMoveLost } from '../../lib/garden-move.mjs';
import { gardenPlant, gardenDecor, GARDEN_LAND_FEATURES } from '../../lib/friends/garden.mjs';
export const id = '103-garden-vale-v6';
export const description = 'Move the garden onto the bigger vale: every plant, decoration, coin and book line stays.';
export const auto = true;
export async function run(ctx) {
  const state = await ctx.state.read(); if (!state?.garden?.since) return { changed: false, notes: ['No garden to move.'] };
  const r = gardenMoveToVale(state.garden, gardenIsland, { plant: gardenPlant, decor: gardenDecor, feature: x => GARDEN_LAND_FEATURES.find(f => f.id === x) });
  if (!r) return { changed: false, notes: ['The garden is already on this map.'] };
  const lost = gardenMoveLost(state.garden, r.garden); if (lost.length) throw new Error(`The move would lose ${lost.length} things; nothing was changed.`);
  const c = r.counts, notes = [`${ctx.dryRun ? 'Would move' : 'Moved'} the garden: ${c.kept} things keep their spot in their section, ${c.near} go beside it, ${c.own} go elsewhere on its land, ${c.packed} go into the bag, ${c.already} were in the bag.`];
  if (!ctx.dryRun) await ctx.state.write({ ...state, garden: r.garden });
  return { changed: !ctx.dryRun, notes };
}
await runIfMain(import.meta.url, { id, description, auto, run });
