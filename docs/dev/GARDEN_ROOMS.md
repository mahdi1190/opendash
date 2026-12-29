# The garden's rooms

How interiors are made since the rework of 28 Dec 2026. The rule for all of them: **walking alone gets you everywhere**. Never put a key press between the player and another floor.

## Levels

- **City rooms** (homes, shops, stairwells): `P.rise = { decks, steps, walls }`, in room units. The format is at the top of `src/vale3d/67b-city-2arise.js`. Ask `C.floorY(P, x, z)` for the height of the floor and `C.canStep` for whether feet can go from here to there.
- **Vale rooms**: `R.rise` in room pixels, `decks [[x0, x1, y0, y1, h]]` and `steps [[x0, x1, y0, y1, h0, h1, dir]]`; `RK.riseY(rise, x, y)` gives the height.
- A friend's height is worked out from their x and y, so nothing about levels is sent.
- A door on a deck needs the room to be at least 1.8 higher than the deck.
- Every way (door, ladder, way out) is a box in `wknZones()` of `src/app/94-garden-zz-7walkin.js`: push into it for a fifth of a second and you are through. It arms only after you have stood outside it, so you never bounce back.

## A new layout

Add it to `67b-city-3bones-1home.js` or `-2shop.js`; the kit is `-0kit.js`. `C.unreached(P)` must come back empty: it lists what nobody can walk to. Rooms with furniture placed by the player keep their old flat shape.

## A new thing to use

Two rows with the same id: `C.gadget(id, row)` for the 3D and `cityGadget(id, row)` for the rule. Copy a pair from the `*-6h-*` files, which must sort after `6gadget` because they call it while loading. State is shared with friends in the room; a gadget never pays and never saves.

`cityEach(id)` deals each room its layout, gadgets and character, so that no two rooms have the same set. Changing the lists deals again.

## A new character

A kind (body) goes in `67b-city-7odd-*.js`, names, habits and lines in `94-garden-city-5odd-*.js`. They find their own place, on whatever floor is there.
