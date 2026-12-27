# How a piece of country is planned (tools/island-v7/country/<id>.mjs)
Everything in UNITS of the map (x east, z south; z = cell y * 0.8; the map is 384 x 307 units). A person is 1.25 tall. Look at C:/tmp/v4/land.png (whole map; 1400 px = 384 units across) and at your part: `node C:/tmp/v4/drawland.mjs x0 y0 size out.png 1400` (x0, y0, size in CELLS).
Exports, all optional:
- `PATHS` [{ id, tier: 'main'|'lane'|'trail', w, line: [[x, z], ...], closed?, steps? (may climb .9 per unit, else .37), s?: 'boards'|'sand'|'turf'|'stony'|'gravel' }]: both ends must meet another way (plan.mjs, a town's join) or a place with something in it. The ground is cut to fit them.
- `PLACES` [{ id, name, poly, floor: 'lawn'|'gravel'|'flags'|'boards'|'sand', border }]: level or gently sloping spots. Lawns are mown.
- `PLANTS` [{ kind, line | poly, ... }]: hedges, fields, borders, parterres: the table of C:/tmp/v4/api-nature.md section 2 (points in units here).
- `TREES` [[kind, x, z, scale]]: single trees by hand: avenues, orchards (use a loop), groups. Kinds and crowns: api-nature.md section 1. Scale .6 to 1.6, never all alike.
- `WOODS` [{ id, poly, gap (units between trees), fill 0..1, mix: { kind: weight }, under: [kinds] }]: filled by rule with glades.
- `MARKS` [[kind, id, x, z, turn, name, [w, d]]]: landmarks (turn 0 = front south, 90 west, 180 north, 270 east): windmill 5x5, castle-ruin 14x9, observatory 6x6, palm-house 14x7, pavilion, bandstand 2.6x2.6 or 3.6x3.6, mountain-hut 5x4, cable-station 6x5, boathouse 5x4, temple 4x4, gate-lodge 4x3.6, or ask for a new one in your report (name, size, one line).
- `THINGS` [[kind, x, z, turn, id?, name?]]: benches, props, playthings: kinds with their sizes are in tools/island-v7/kinds.mjs (play, prop, line lists) and C:/tmp/wt/v4-props/tools/island-v7/street-things.mjs or C:/tmp/v4/props-kinds.* if there.
- `SPOTS` [[id, kind, x, z, turn, r]]: lookout, cafe, market-row, busker, tables, gathering, playground, stage, moor, yard: people gather there.
Rules: think like a landscape gardener and like a game designer. Every place has an idea, a way in, a middle, something to do and a view to somewhere else. Compose: open against closed, tall against low, straight against wild; a tree group frames a view, an avenue leads to something. NOTHING scattered; nothing on a path; leave plain grass and quiet between the rich parts.
The game's 128 garden plots (ground people plant themselves) need free, fairly level grass near paths: leave about a third of open ground free of solids.
Names: original, dry, a little silly, for adults. Check: `node C:/tmp/v4/country.mjs <id>` draws C:/tmp/v4/country-<id>.png on the real land and lists complaints. LOOK at it and improve until you would walk there.
