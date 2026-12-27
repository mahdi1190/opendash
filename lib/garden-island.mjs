import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gardenThingsScript, gardenIslandMoved } from './garden-things.mjs';
import { gardenMoveToVale6 } from './garden-move.mjs';

const islandRoot = dirname(dirname(fileURLToPath(import.meta.url)));
// The saved-world identity: tools/make-island-v6.mjs writes it together with assets/garden/island-v6.json.
const GARDEN_VALE_SHA256='82f2afd1c25821709590e652d998ff77f1bc3cd2b89987686152c97c6aaeb0e7';
const freezeIsland = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeIsland(child);
    Object.freeze(value);
  }
  return value;
};

/** One authored layout for the page, authoritative multiplayer and migration. */
export function loadGardenIsland(root = islandRoot) {
  // The vale of layout 6 (tools/make-island-v6.mjs). Gardens from earlier layouts move here (lib/garden-move.mjs).
  const bytes = readFileSync(join(root, 'assets/garden/island-v6.json'));
  const data = JSON.parse(bytes.toString('utf8'));
  if (data.version !== 6 || data.world?.v !== 6 || data.world.cols !== 256 || data.world.rows !== 256 || data.world.roomX !== 257)
    throw new Error('Unsupported garden island layout');
  const digest=createHash('sha256').update(bytes).digest('hex');
  if(digest!==GARDEN_VALE_SHA256)throw new Error('Unsupported Fleetwater Vale identity');
  const fingerprint=digest.slice(0,24);
  return Object.freeze({ data: freezeIsland(data), fingerprint });
}

export const gardenIsland = loadGardenIsland();
export const gardenIslandPredecessorFingerprint='735872ac0b7291fbdefefa62';
export const gardenIslandMechanicsRevision=6;
export const gardenIslandLayout = gardenIsland.data;
export const gardenIslandFingerprint = gardenIsland.fingerprint;
export const GARDEN_ISLAND_LAYOUT = gardenIslandLayout;
export const GARDEN_ISLAND_FINGERPRINT = gardenIslandFingerprint;

/** Embedded before the app; no runtime fetch or separate coordinate copy. */
export function gardenIslandScript(root = islandRoot) {
  const island = root === islandRoot ? gardenIslandScriptSource : loadGardenIsland(root);
  // Earlier layouts are no longer drawn: a garden saved on one is moved here, whole (lib/garden-move.mjs).
  return `(function(){'use strict';function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value)}return value}window.GardenIslandLayout=freeze(${JSON.stringify(gardenIslandMoved(island, root))});window.GardenIslandCanonicalLayout=window.GardenIslandLayout;window.GardenIslandLegacyLayouts=freeze({});window.gardenMoveToVale6=${gardenMoveToVale6.toString()};${gardenThingsScript(root)}})();`;
}
const gardenIslandScriptSource = gardenIsland;
