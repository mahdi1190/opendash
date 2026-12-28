# The camera of the 3D garden
Files: `src/vale3d/91-cam.js` (state, aim, reach, look up), `92-cam-open.js` (walls and houses), `92-cam-pick.js` (height and lens by itself), `92-cam-seen.js` (you are never lost from sight), `src/app/94-garden-zz-7cam.js` (mouse, touch, keys, View panel), `94-garden-vale3d.js` (zoom, view rectangle).

## What the player can do
Hold the right or middle mouse button and move; two fingers on a screen (slide turns and tilts, pinch zooms, twist turns); `,` `.` turn, Page Up and Page Down tilt, Home is the old view; the wheel zooms without steps.
The View panel has the same as buttons, with turning speed, swapped up and down, and "turn with me as I walk". A right click without a drag still opens the bubble, when the button is let go.
Yaw, pitch and zoom are remembered.

## Two views, never both at once
- **Low** (pitch under about .43): the lens comes in along its arm in front of walls and lifts over rising ground.
- **High** (over .46): the lens stays, and the house in the way goes low as a whole: one level cut comes down it from the roof (.36 s, back up in .42 s) with a pale line along it, and its rooms are there to look into. Never a grain of dots.
- Houses on your side of the street that only FILL the picture go low too (`fills()`): 45 looks over the picture, one row at a time; the biggest go until the rest cover less than a twelfth. So does any house the clean cut right before the lens (`uNearCut`) would slice.
- **Trees** in the way (`79-fade.js`, `WHOLE_V` in `20-kit.js`): the crown sinks from its top to where you look over it, and stays one thing. Every corner of the wood and every sprig knows its *crest*, the highest point of the wood on the way from the root to it (last byte of `segs` and `clus`, attribute `crest` on plain meshes): once the crest is over the cut, all that hangs beyond it goes too, so no bough ever floats. Against the lens the whole tree goes. What hangs on a tree (`site.hung`) goes down through a box of its own. The shadow stays whole. The gap round you (`uHole`) is for what has no crown.
- What has no rooms (a tower, a roof, a deck, an awning) gets a clean gap instead (`HOLE_CUT`): from you to the lens, `uHoleW.x` to either side, over your knees. Under a roof it is wide and goes round behind you (`uHoleW.y` 1); shut houses behind you stay whole.
- The floor of an opened house lies over the ground inside its walls; on a hillside the ground lies down under the floor instead (`uSink`), so it is neither in the rooms nor is the floor before you.
- **By itself** (`V.camPick`): twelve ways (0 to .42 more tilt, lens 32, 41 or 50 degrees) are weighed one a frame for where you will be in .6 s, and the picture glides to the best. Hands off for 5 s after the player tilts, .5 s after a turn, beyond 30 away, in scenes and underground. With a tilt the player has chosen it only adds .14. `S.cam.lift` and `S.cam.lens` are what it adds; `S.cam.jump` is the time of the last cut (then houses open at once).

## Rules for new code
## Ready on v4/cam now
- `V.stage.cam`: `yaw`, `pitch` (how steeply it looks DOWN; under 0 it looks up), `dist` (how big you are: "distance at a 32 degree lens"), `arm` (true lens distance now), `fov`, `look` (true pitch of the drawn lens), `fx, fz` (which way it looks, along the ground, unit), `wantYaw`, `wantPitch` (null = follows the zoom). Never write yaw/pitch/dist: use the calls.
- `V.camSet({yaw, pitch, dist, snap})` (pitch: null = automatic), `V.camTurn(dyaw, dpitch)`, `V.camHome()`, `V.viewPitch(dist)` (the only pitch formula).
- `V.camLow = true` unlocks looking level and up (default: on by itself as soon as `V.sky` exists; false forbids it). Without it pitch stops at .42 and no sky is ever in the picture.
- `V.lookUp(on, {dist, yaw, pitch, fov, at: [x, y, h?]})`: lens beside the head, looking up; the player's drags look about. Returns the live state `u`: `u.wantYaw, u.wantPitch` (-1.52 straight up), `u.fov` (a telescope), `u.dist`. az in degrees clockwise from north = `-yaw * 57.3`, alt = `-pitch * 57.3`. `V.lookUp(false)` glides back. Off by itself in a shot.
- `V.lens(fov, near)`: the one place that sets them. A shot of your own (`V.cine = fn`) sets what it needs each frame AFTER V.aim; when V.cine goes back to null the picture glides to the player's own view by itself. Never save or restore the camera.
- `V.point(sx, sy)` -> `{x, y, far, sky}` (cells): never null now. `far`: nothing met within sight, only the direction counts; `sky`: up there.
- `V.sees(x, y, pad)` (cells): in the picture and within sight. `V.seesClear` also asks about walls. `V.viewBox(r)` -> `{x, y, w, h}` cells, always sane. App: `GardenVale3D.sees`, `_gwInView` uses it.
- `V.reach(k, least)`: how far (units) things are worth having now: follows zoom, tilt and quality (`GFX.now.far`). `V.reachKeep(k, least)`: how far before letting go (never let go sooner). `V.near(x, z)`: distance to compare with it (behind the lens counts double). Pattern: `if (V.near(x, z) < V.reach()) load; else if (V.near(x, z) > V.reachKeep() + 6) let go`.
- `V.farForm(kind, (item) => Object3D)`, `V.FAR` (units): a light shape for big things far off.
- `V.pan(x, y)` -.9..9 for sounds, `V.camSide`, `V.bearing(x, y)` (0 = up on the screen, clockwise). `V.cardLean()` and `S.cam.yaw` for flat cards.
- Keys: `gardenKeyVec()` -> [gx, gz, both] on the ground as the picture lies, or null; `gardenKeyPx()` the same in painted pixels; `gardenPace(ux, uy)`. Never read 'left'/'up' from `_gw.keys` for a direction on the ground.
- `V.project(...)`/`over(...)` give `behind`: hide what you place when it is true.
## Walls and houses (src/vale3d/92-cam-open.js; done)
- `V.camBoxes.add(id, [{poly: [[x, z], ...] units, y0, y1}, ...], {lot})` / `.remove(id)`: a house as upright prisms (concave is fine). It keeps the lens out in the low view, and says which house is in the way in the high view. One prism per house, ground to eaves, plus one for a tower; leave out porches, signs, railings, anything thinner than 1.
- Low view (pitch under about .43, back to high over .46): the lens comes in along its arm. High view: the house in the way goes low as a whole in a third of a second. Never both.
- Opening: every material made with `patch()` + `GLSL_HOLE`/`HOLE_CUT` can do it. City meshes: give each vertex `attribute float lot` = `V.camLot(lotId)` (a small whole number, the same for everything belonging to that lot: walls, roof, shutters, chimney, sign) and pass `{lot: lotId}` to camBoxes.add. Everything of that lot above the cut goes with one clean edge; shadows stay; a plain floor plan (wall tops, dark inside) is drawn at the cut from the poly, so no hollow shell shows. Party walls: give each house its own.
- `V.fadeSlot(lotId, on, {cut})`: by hand, one lot from height `cut` (world units) up; `V.fadeSlot(lotId, null)` gives it back to the camera.
- An arcade or a passage: give the rear at full height as one prism and the front strip as a second that starts ABOVE the arcade, or the lens cannot follow you in under it.
- Things from `V.world.items` over 1.15 high register by themselves (height counts from the ground or the water up). Over 2.3 high and 1.9 wide they count as houses, the rest as things.
- `V.wallBetween(x, y, z)`: is a closed wall between that point and the lens. `V.openAt(...)`: is an opened house there (picking skips it). `V.opened`: what is open now.
- The outline of a lot must go round one way: `V.setLots` turns those that go the other way (they would be inside out: no walls, windows in the air).
- `V.shotRoom(x, y, z, dx, dy, dz, L)`: for a scene, how far the lens can stand before a house or an awning is between; `V.shot` asks it by itself.
- `V.camFill`: the share of the picture still filled. `V.camRoomy(B)`: has it rooms.
## Reach, for loaders
- `V.span(k)`: a distance for scatter that thins by zoom. `V.inReach(dx, dz, r)`: within r, counting what lies behind the lens double. `V.turnedBy(was)`: has the view turned enough to refresh (keep the value it returns). `U.uAhead`: grass, snow and mist lie this far ahead of the player.
## High places
- `S.cam.climb`: how far you stand over the land around (units, renewed every .7 s). `S.cam.most`: how far the wheel may go: 42 on the flat, about 86 at 45 over the land. `S.cam.high` 0..1: on high ground the automatic pitch flattens to .2 as you draw back, so the horizon is in the picture.
## Cuts
- `V.dawn(secs)`: the picture comes up out of the dark; call it with a cut that would otherwise be a jump. A story ends like that when people or the light change, and glides home when nothing does.
- `V.camSet({dist})` holds only for a moment outdoors: the player's own zoom (prefs camDist / zoom) is put back each frame. Use V.shot or V.lookUp for a distance of your own.
## 4.1: cuts, near fade, photo mode, roofs
- Cuts: every landmark (`V.stands`) is now treated as a house: a level, capped cut, never the round hole. Give a kind `cam: [[x, y0, z, hx, y1, hz, ry], ...]` when its shape is not its `foot` box; leave out what one walks under. `B.st` marks such a box. `V.section(B, y)` lays the dark plate with the pale rim over a cut.
- Near fade: what is nearer than about 1.6 units goes soft by itself for every patched material. Cloth and thin iron: set `v3Thin = 1.` before HOLE_CUT. People and animals: `folk: 1`.
- `V.photo` (92p-photo.js): `open() close() move(x, y, z) turn(dyaw, dpitch) zoom(n) set({fov, blur, hour, roll}) where(aspect) group([[x, y], ...], aspect) shoot({cam, aspect, blur, hour, w}) -> canvas`. `V.photo.taking`: a picture is being made, the garden holds still. App: `gardenLensOpen()`, key P; anything that must stay visible in photo mode carries `data-lens`.
- Group photo: `gl:fx snap cam` {i, x, y, cm: 12 whole numbers} goes just before `snap ask`; checked by `glSnapCamOk`.
- Roofs: `V.footing(x, y)` (cells) also knows city roofs `{h, roof: steepness, gx, gz}` and awnings `{h, awn}`. `V.climbWays(x, z, r)` drainpipes, `V.roofsAbout(x, z, r)` houses, `V.roofSpot(q, k)` a place on a ridge. Climbing (`94-garden-zz-7climb.js`, `84d-climb.js`): while you hang on a wall `c.wallK` goes to 1, the picture sits low behind you, nothing rises over roofs and the house you hang on stays shut. If the builder's numbers for chimneys, dormers or pipes change (52-city-3house.js roofs()), change plan() in 84b-roofs.js with them.
- Roof runs: `V.roofRuns(x, z, r)`, `gl:fx roof go|end` {i, n tenths}.
- The lens leans ahead when you run, comes closer in lanes and wider in squares (91-cam.js `ahead`, `roomAt`): by itself, only at zooms 5 to 24.

- **On the roofs** the house under your feet, the ones you run on to in the next second, the one you leap to and the shop whose awning bears you never open (`underfoot()` in 92-cam-open.js). `V.camWhole(id, sec)` keeps any house whole; `V.camGentle(sec)` makes a turn the game does by itself start slowly.
