# How a town is planned (tools/island-v7/towns/<id>.mjs)
Everything is in UNITS of the map: x east, z south (z = cell y * 0.8). 1 unit = 1.4 m; a person is 1.25 tall. A house front is 3.4 to 5.4 wide, a house 4 to 5.2 deep, a storey about 2.
A town is an ES module exporting (city.mjs, the first city, is the worked example: read it):
- `id, name, zone, at` (middle), `poly` (outline of the ground the town shapes itself: about 1.5 units outside its outermost houses; at its edge `height` must come within .4 of the height given for the country there).
- `...swell(a, l, seed)` from kit.mjs: `bend, unbend, swing, bent`: the plan is drawn straight and then bent gently (a 1 to 1.8). `export const { bend, unbend, swing, bent } = swell(1.3, 15, 'name');`
- `height(x, z)`: the paving's height anywhere inside, in plan units. Slopes along streets under .3 per unit (steeper = stairs). Jumps only where a `terrace`, `quay`, `river` or `canal` edge stands.
- `STREETS` [{ id, name, kind: 'main'|'street'|'lane'|'quay', w (between the house fronts), pave (flag pavement each side), line, floor?, tram? }]: middle lines. Main 6 to 8 wide, streets 4.6 to 6, lanes 3.4 to 4.4. Every end meets another street, a place, or a given join.
- `PLACES` [{ id, name, poly, floor: 'setts'|'flags'|'cobble'|'gravel'|'lawn'|'sand'|'boards', border }]: squares, quays, greens.
- `CHANNELS` [{ id, of: 'river'|'canal', level, deep, poly }]: water with straight stone sides.
- `ROWS`: houses. `block(id, poly, { deep, pick, open })` = closed block round a court; `terrace(id, a, b, deep, list)` = a free row, a to b left to right as seen from the street; or rows by hand as in city.mjs. A lot in a list is [width, style, floors, use, name, opts]. `chooser(...)` picks by rule; name and choose the important ones by hand.
  opts: homes, arcade, passage, terrace, side, forge, garden, id (only for ids the game knows), look: 'seaside'|'brickgothic'|'alpine'|'island'.
  Styles, uses, tones: C:/tmp/v4/PLAN.md section 5. More uses allowed: station, hotel, spa, pavilion, boathouse, brewery, glassworks, tearoom, icecream, surf, bait, cannery, carpenter, candlemaker, weaver, herbalist, beekeeper, smokehouse, dairy, mill, observatory, casino, tattoo, records, vet.
- `MARKS` [[kind, id, x, z, turn, name, [w, d]]]: landmarks; turn 0 = front south, 90 west, 180 north, 270 east. Kinds and sizes: C:/tmp/v4/api-marks.md, and NEW kinds you may ask for (write name, size and a one-line description in your report): e.g. station 16x7, bridge-covered, windmill 5x5, pavilion, funfair rides, water tower.
- `EDGES` [[kind, line]] stone edges (terrace, river, canal, quay), `STAIRS` [{ id, from, to, w }], `TREES` [[kind, x, z]] (lime, plane, oak, birch, pine, willow, apple, palm), `SPOTS` [[id, kind, x, z, turn, r]] kinds: market-row, cafe, busker, tables, gathering, yard, nets, crane, slip, queue, gate, playground, stage, lookout, moor.
- `JOINS` [{ id, at: [x, z], h }]: where the country's roads arrive (given to you); a street must start there.
## Rules of a good plan
Think like the builder of a real European town: why is it here, where does the road come in, where is water, where do people meet? One clear main street, a square people cross, a second place with its own mood, streets that bend and close their views on something (a tower, the water, a gate).
Houses stand wall to wall along the street line; no gaps without a reason (a lane, a garden wall, a yard gate). No road to nowhere. Nothing scattered. Doors open on streets. Squares are rooms: 18 to 30 units, closed at the corners. Landmarks end views. Height gives charm: terraces, steps, a church on a rise.
Every place has something to DO (venues by use, spots for stalls, music, games, boats). Mix of homes and trades; at least a third of the lots are not homes on the main street and square; side streets are homes.
Names: original, dry, a little silly, for adults; no real people, no famous places, nothing childish.
## Check and look
`node C:/tmp/v4/town.mjs <id>` checks (overlaps, doors, streets, joins, slopes) and draws C:/tmp/v4/town-<id>.png: LOOK at it with Read and improve until it is a town you would like to live in. All complaints must be gone.
Write only your own files in tools/island-v7/towns/. Do not commit (the lead does), do not touch anything else.
