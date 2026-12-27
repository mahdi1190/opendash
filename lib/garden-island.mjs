import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gardenThingsScript, gardenIslandMoved } from './garden-things.mjs';
import { cityWaysJson } from './garden-city-ways.mjs';
import { gardenMoveToVale } from './garden-move.mjs';

const islandRoot = dirname(dirname(fileURLToPath(import.meta.url)));
// The saved-world identity: tools/make-island-v7.mjs writes it (at the mark 7) together with assets/garden/island-v7.json.
const GARDEN_VALE_SHA256='162679a4d8582ec451e0756f70d3641bbdec3a9aea3115dee7e4a5076a738ab5';/*7*/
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
  const fingerprint=digest.slice(0,24);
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
