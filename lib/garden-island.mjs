import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gardenThingsScript, gardenIslandMoved } from './garden-things.mjs';
import { cityWaysJson } from './garden-city-ways.mjs';
import { gardenMoveToVale } from './garden-move.mjs';
import { GARDEN_EXPANDED_WORLD } from './garden-island-identity.mjs';

const islandRoot = dirname(dirname(fileURLToPath(import.meta.url)));
// The mark of the file itself: tools/make-island-v7.mjs writes it (at the mark 7) together with assets/garden/island-v7.json. The saved-world name
// (garden-island-identity.mjs) changes only when the land does: where a bench stands is no part of it.
const GARDEN_VALE_SHA256='42d99509430ed81d57e49e2257eecb545ab6b3762073ed13260c01da2c0f07ae';/*7*/
const freezeIsland = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeIsland(child);
    Object.freeze(value);
  }
  return value;
};

/** One authored layout for the page, authoritative multiplayer and migration. */
export function loadGardenIsland(root = islandRoot) {
  // The vale of layout 7 (tools/make-island-v7.mjs). Gardens from earlier layouts move here (lib/garden-move.mjs).
  const bytes = readFileSync(join(root, 'assets/garden/island-v7.json'));
  const data = JSON.parse(bytes.toString('utf8'));
  const w = data.world, whole = n => Number.isInteger(n) && n >= 96 && n <= 1024;   // (its size is the map's own word; everything reads it from data.world)
  if (data.version !== 7 || w?.v !== 7 || !whole(w.cols) || !whole(w.rows) || w.roomX <= w.cols || data.walk?.n !== w.cols * 2 || w.rows !== w.cols)
    throw new Error('Unsupported garden island layout');
  const digest=createHash('sha256').update(bytes).digest('hex');
  if(digest!==GARDEN_VALE_SHA256)throw new Error('Unsupported Fleetwater Vale identity');
  const fingerprint=GARDEN_EXPANDED_WORLD[1];
  return Object.freeze({ data: freezeIsland(data), fingerprint });
}

export const gardenIsland = loadGardenIsland();
export const gardenIslandPredecessorFingerprint='82f2afd1c25821709590e652';
export const gardenIslandMechanicsRevision=7;
export const gardenIslandLayout = gardenIsland.data;
export const gardenIslandFingerprint = gardenIsland.fingerprint;
export const GARDEN_ISLAND_LAYOUT = gardenIslandLayout;
export const GARDEN_ISLAND_FINGERPRINT = gardenIslandFingerprint;

/** Embedded before the app; no runtime fetch or separate coordinate copy. */
export function gardenIslandScript(root = islandRoot) {
  const island = root === islandRoot ? gardenIslandScriptSource : loadGardenIsland(root);
  // Earlier layouts are no longer drawn: a garden saved on one is moved here, whole (lib/garden-move.mjs).
  const moved = gardenIslandMoved(island, root), things = gardenThingsScript(root);
  return `(function(){'use strict';function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value)}return value}window.GardenIslandLayout=freeze(${JSON.stringify(moved)});window.GardenIslandCanonicalLayout=window.GardenIslandLayout;window.GardenIslandLegacyLayouts=freeze({});window.gardenMoveToVale=${gardenMoveToVale.toString()};${things}window.GardenCityWays=${cityWaysJson(root, moved, things)};})();`;
}
const gardenIslandScriptSource = gardenIsland;
