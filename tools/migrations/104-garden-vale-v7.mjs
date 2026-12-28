// The garden moves onto the vale of layout 7 with everything it holds (lib/garden-move.mjs). The step is the same as 103's, which always moves
// to the vale the app has now: this one is for a garden that 103 had already brought to layout 6.
import { runIfMain } from './_lib.mjs';
import { run as move } from './103-garden-vale-v6.mjs';
export const id = '104-garden-vale-v7';
export const description = 'Move the garden onto the bigger vale with its towns: every plant, decoration, coin and book line stays.';
export const auto = true;
export const run = ctx => move(ctx);
await runIfMain(import.meta.url, { id, description, auto, run });
