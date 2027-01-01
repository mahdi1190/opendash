# Checking the garden's world

One command looks over the whole 3D garden for things that do not fit, without a
browser. Run it before each release and after every change to the map, the street
things, the houses or what stops feet:

```sh
node tools/world-check.mjs --new tools/world-check-known.json
```

It puts the whole world together from the game's own code (kept until something
changes), runs every rule in at most four parts side by side, and prints only what
is **not** in the list of known findings. `0 new` is what you want. The exit code
is 1 when a new finding stops you or is plain to see on a street.

Each finding has its rule, the kind and id of the thing, the place (map cells, as
in the garden's own coordinates), its size, how bad it is (1 to 9) and, where there
is one, the other thing it is about.

| Rule | What it finds |
|---|---|
| `lens` | the game's own lens, eight ways round from 4,500 places: its glass in the hill or its rock (you see the sky through the hillside) |
| `picture` | a kind the game has no model for: it would stand there as a blank signpost, as a flat card, or not at all |
| `buried` | the ground as it is drawn (steps of the land are leaning faces) comes through a floor and is seen from it before any wall; land stands between a building's floor and its roof; a grown stone lies through a floor |
| `way` | a thing in the middle of a way, two of the same thing in one place, a seat facing a wall, a sign or lamp facing its own wall, a thing deeper in the ground or higher over it than its copies |
| `joins` | bridges, steps, walls and fences that do not reach what they lead to |
| `standing` | things in the air, or sunk into the ground |
| `lining` | lengths of one wall that miss each other, signs and lamps off their wall |
| `true` | crooked, turned or leaning: windows, doors, shutters, flower boxes, signs, chimneys, dormers, roof sides, lamps, benches, two houses with one wall |
| `openings` | windows and doors with something behind or before them; slits you see through |
| `flat`, `through` | two faces in one place (flicker); things inside one another |
| `bodies` | what the **folk** walk through, or go round for no reason |
| `feet` | the same for **your own** body, over the whole map in squares of .1 |
| `ground` | feet that sink in or stand on air |
| `uses` | seats, doors and other things to do that nobody can reach |

Useful switches: `--rule true,feet` (only these), `--kind gas-lamp`, `--at x,y,r`
(round a place), `--all` (every finding, not four of each), `--json file`,
`--fresh` (put the world together anew).

## Is a finding right?

- A fault: mend its **kind** or its **cause** in the code. No lists of places.
- Meant (a swing gate gives way, a wheel turns): add its kind with the reason to
  `MEANT` in `tools/world-check.mjs`. Never switch a rule off for it.
- Known and left for later: `node tools/world-check.mjs --keep tools/world-check-known.json`
  writes the list anew. Read what is new first.

## Are the rules still any good?

```sh
node tools/world-check.mjs --plant
```

lays about a dozen of each kind of fault into the finished picture (never into the
map or a file) and says how many are found. Fewer than eight in ten is marked
`MISSED`, and the exit code is 1. Run it after a change to the rules.

## After a change to the map or the street things

What stops feet is measured, not written by hand. In this order:

```sh
node tools/make-feet-v7.mjs                # where your own feet may go
node tools/measure-bodies-v7.mjs --write   # how big each thing is for the folk
node tools/mend-walls-v7.mjs --write       # posts where the folk would walk through
node tools/make-tread-v7.mjs               # how high feet stand on what is drawn
node tools/world-check.mjs --new tools/world-check-known.json
```

`assets/garden/city-ways7.json` is made anew by the build.

## What it does not see

Things that move, the stalls of a fair or an evening (they carry `userData.solid`, a name,
and stop you by their own shape), the insides of houses (`tools/inside-check.mjs`), light and
colour. Trees, rocks, hedges, logs and the rides' stations are in the picture since 4.3.3.

## Water, and places without a way back

`water`: every .4 of a step the game itself is asked whether what is drawn as deep water is
water to a swimmer, and whether one can climb out near by; what stands at the water's face cuts
the water up. `feet` also names each piece of ground no street walks to and nothing leads away
from: no wall to climb, no water, no leap. Both are mended by kind: `tools/make-feet-v7.mjs`
opens the gentlest way off a ledge, the swimmer's rules are in `94-garden-zz-7act-3height.js`.

`joins` also walks every flight of steps and boardwalk from end to end: where your feet are kept
off all three lines along it, above the water, it says so. A stair down to the water opens the
bank beneath it in `tools/make-feet-v7.mjs`.

Whether a thing leans is judged beside its copies: a shape that stands only once or twice (a
craftsman's bench, a seat round a tree) can lean a little without being named (`--plant --misses`).

## The insides

`node tools/inside-check.mjs` reads every room as the game plans it (`--quick`: only the rooms
made from a plan, under a minute; `--one --only home`, `shop`, `stair,mark,hall,hidden`,
`museum,isle,own`: a part each, to run side by side). Besides the ways on foot it says where a
thing is

- turned the wrong way: its face to a wall or to a tall thing, its back to the room, a chair
  turned from its table;
- in the floor (sunk into it, or its foot over it), or in the air;
- before a door or a window, or hanging over one;
- on the wall in another's place, or behind a cupboard;
- there twice, or a rug under a wall or level with another rug.

What is meant so stands in `MEANT`, by kind, with its reason. `--plant` puts fifteen kinds of
faults into rooms and says how many were found. Hung things are moved to a free piece of wall by
the last pass of the plan itself (`hung` in `src/vale3d/67b-city-3plans.js`): no list of places.

## What moves

`node tools/moves-check.mjs` sends the train, the tram, the cable car and the boats round once by
the game's own sums and holds the body of each car against all that stands and against the ground
(ten seconds once the world is there; `--plant` puts posts on every line and counts what it finds).
The raft is tried from bank to bank all the way down, as far to either side as its crew can bring it;
a balloon goes round as low as it can be let down, its basket and its bag each by themselves. The
town is laid before the tram's line, as in the game: the rails lie on its bridges.

It also follows everybody on foot through one whole day by the plan each page follows by itself
(`cityLegs`), and the people, stalls and poles of every town's evenings, and names what the middle
of a body goes through between knee and head. The last step to a door or a seat is left out. The
ways are kept with the world (`folk0..3.json`); `--rides` leaves the people out.

## The strict check (tools/strict-check.mjs)

A thing may only stand on the map if it proves it belongs there. The check asks the contract table of the map maker (`tools/island-v7/contracts.mjs`, one row a kind) of the world as it is drawn, and there is no list of known faults: a single fault ends it with exit code 1.

`node tools/strict-check.mjs [--world dir] [--rule stands,belongs] [--kind gas-lamp] [--all] [--json file]` (about half a minute once the world is put together). `--own` leaves out the rules of `world-check`, which count here by contract as well. `--plant` lays faults of every contract into the finished picture; each must be found.

| contract | a fault is |
| --- | --- |
| stands | one side of the foot in the air or in the earth, a kind on ground its row does not name, something sunk or hanging |
| belongs | none of the places its row names is true where it stands; nobody can get to it; a kind without a row |
| faces | its back to the way or the water, its nose at a wall, its counter away from the people, not upright |
| free | something before a door, on a stair, on the rails, in the middle of a way |
| joined | a wall with a gap no way goes through, an end that stops at nothing, a path that leads nowhere |
| doors | no building behind it, water, a drop or earth before it, no way on foot |
| tracks | rails under the ground, over water without a bridge, too steep |
| body | you walk through what is drawn, or bump into what is not |
| halves | two things in one, two lamps side by side, a grating without its tree, no picture |

Not seen yet: what the game sets out by itself while it runs (finds, boards of land for sale, bicycles, race flags).

### Sealed, method, and what the game sets out

- `sealed` (tools/world-sealed.mjs): seen from above, a place a body fits into, deeper on every side than one can jump, with no way out at its floor; two works with a deep slot between them, wider than a hand and too narrow to walk through; a shell with a face missing, looked at from thirteen sides with its neighbours before it. Glazed halls are left out: the drawn world has no glass. It counts what is drawn; falling through a wall that is drawn whole is found by dropping bodies, not here.
- `method` (tools/world-method.mjs): by district, the even rhythm of lamps, posts, benches and town trees along a way; things askew to the house, the kerb or the square beside them; more than one family of lamp, bench, bin, rail or post in a district; ways that go on wider, narrower or paved otherwise with nothing to mark it; stubs and loose patches; boards and rails that miss each other. The end of a fault's `other` names the district.
- tools/world-late.mjs sets out what the game itself puts on the map while it runs (digging signs of three days, boards, bicycle racks, plots for sale), so that the contracts are asked of these too. Things drawn as flat sprites are not seen.
- A slot is measured at body height, from one wall across to the other. Seen only from above, the notch between two eaves looks the same, and most such finds were wrong. The joints of the town wall have a test of their own: open where one sees through between two of its works.
- A face is missing only where the eye that sees it stands outside every other work and over the ground.
- Seams (tools/world-seams.mjs, read from the baked land): rock or scree that ends on a dead straight line (`halves`); a wood road, sand, pebbles or a cart track cut off against another way (`joined`).
- Two lengths of wall that touch at the foot and stand open at the top (world-check, `lining`).
- `paired` (tools/world-paired.mjs, a row of its own): two banks of one water at different levels, edges, walks or posts; the two jambs of one gate; a quay too high above, or below, its own water. What is meant to be uneven goes on its UNEVEN list with a reason.
- A tree is counted in the middle of a way, unless it stands in line with the lamps (as far in from the kerb as two of them) with two steps or more of clear walk beside it.
- The table has two columns: the town (the nearest house is one of the city's own) and the whole vale. `--town` lists the town's findings only.
- `node tools/world-check.mjs --meant` lists what the MEANT list lets pass, with the row that does it: look there before a row is made wider.
- `--plant --rule sealed`, `method` or `body` lays faults of that rule only. Every one must be found.
- New rules raise the number without the map being any worse: compare only counts made with the same tool.

## What a player meets: the marks A, B and C

`tools/strict-check.mjs` marks every finding (tools/world-grade.mjs) and lists them in that order; `--grade A` or `--grade AB` leaves the rest out, C is written out only with `--all`.

- **A** it stops, traps or loses a player, and one can get there on foot: a hole or water with no way out, a thing in a way with no room to walk round it, rails under the ground, a shut door.
- **B** it is seen as a gap, floating, sunk, cut off or senseless from where one can stand: a way, a square, the top of the town wall, a train or a tram. The line of sight is clear over all that is built and over the hills (trees hide nothing), and it is at least five degrees on the screen. Largest first.
- **C** nobody sees it, or it is only untidy.

A swimmer pulls himself up a quay as high as 2.6 (the game's own number), and he swims on under bridges, so water counts as a trap only where no bank anywhere along it is that low. He also climbs out by any wall the game lets him hold (`gardenClimbSwim`, 94-garden-zz-7climb.js), so a high bank is a trap only where nothing along it can be climbed.

## Ways that end in nothing

tools/world-ends.mjs, in the contract *joined*. The tips of the paths are read from the land as it is drawn. Within three steps of a tip there must be a door, a seat, a landmark, a thing to look at or to use, the water, a view, a stop or a way on. Lamps, posts, fences, bins, signs, hedges and trees do not count, nor does the blind back of a house. The same is asked of the head and foot of a stair, of a gate, and of boards laid in the open.

What kind of finding may be a B was settled by looking at pictures from where a player stands. A fence that closes nothing, a bench at an angle, a stone or a shrub in a path, a boat drawn up on the sand, a way that widens at a square or a hatch in the paving strike nobody: they are C.

## The contract *whole*

Found by playing first, a rule since (tools/world-weird.mjs):

- the ground climbs up through a shop front, a door or a low window (.3, .22 and .03 over its foot);
- a thing with a foot stands in open water and its kind does not belong there;
- the same for a house: only a kind whose name ends in `drowned` may stand in the water. A whole dry house there is a finding, and so is a door, step, path, lamp or sign on or over open water, beside a drowned house too;
- water hangs over lower ground: beyond its edge the land lies .2 or more below it, and it is no fall, weir or lock;
- a wire, a chain, a string of flags or a rail ends in the air, the tram's wire at both ends of the line too;
- a cart has no road or drives through water, a boat has no way or leaves her water;
- a pocket of open ground near a way, shut in by what is built;
- boards that end over a drop.

How the marks were set (29 December): every B row of one whole map, about 140, was drawn from a player's eye and looked at. A kind, or a size, that nobody would notice went down to C: single lamps, wall ends, benches near a trunk, small gaps, small slopes, a faint change of paving, a bunting over a path. The limits are in `tools/world-grade.mjs` (MARKS). They fit the map they were set on, so test them on rows of the next one before trusting them.
