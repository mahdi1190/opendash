// Exact physical worlds; safe to import from the page-neutral sync engine.
// GARDEN_EXPANDED_WORLD is the current world (the name is kept for its importers). When everybody's land moves the number goes up by one and the
// world it was goes to the front of the list below: an older version tells by the number that the other garden is the newer one.
export const GARDEN_EXPANDED_WORLD=Object.freeze([8,'72b5958787ed7198540880d0']);
// The worlds earlier versions had. A garden from any of them comes onto this one (lib/garden-move.mjs); device sync (lib/sync/engine.mjs) knows them
// by name, so that a computer still on an earlier version is told apart from a broken one.
// (vale final: 2.73.16's world and every preview build's world: 6e944bb9 shipped; 41fbeec5, a3dc2974, 43622710, faf9718a, 77f9faf8 previews)
export const GARDEN_EARLIER_WORLDS=Object.freeze([Object.freeze([7,'562016709403de08882e322c']),Object.freeze([6,'82f2afd1c25821709590e652']),Object.freeze([5,'735872ac0b7291fbdefefa62']),Object.freeze([5,'6e944bb9572a554637db8684']),Object.freeze([5,'41fbeec575fa6d2e018dd839']),Object.freeze([5,'a3dc297408163b166f4bb639']),Object.freeze([5,'43622710173b603797dff313']),Object.freeze([5,'faf9718a85aada35a029d7af']),Object.freeze([5,'77f9faf84565fcf4ccf37b8e']),Object.freeze([4,'cbc9629edd7fb57272e9d21b']),Object.freeze([3,'94f5b2dbe4dce765cafb2b40']),Object.freeze([3,'c34545b986e497d5d9df5d51'])]);
