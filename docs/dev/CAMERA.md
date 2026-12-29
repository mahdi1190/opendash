# The camera of the 3D garden
Files: `src/vale3d/91-cam.js` (state, aim, reach, look up), `92-cam-open.js` (walls and houses), `92-cam-pick.js` (height and lens by itself), `92-cam-seen.js` (you are never lost from sight), `src/app/94-garden-zz-7cam.js` (mouse, touch, keys, View panel), `94-garden-vale3d.js` (zoom, view rectangle).

## What the player can do
Hold the right or middle mouse button and move; two fingers on a screen (slide turns and tilts, pinch zooms, twist turns); `,` `.` turn, Page Up and Page Down tilt, Home is the old view; the wheel zooms without steps.
The View panel has the same as buttons, with turning speed, swapped up and down, and "turn with me as I walk". A right click without a drag still opens the bubble, when the button is let go.
Yaw, pitch and zoom are remembered.

## Nothing is taken away for the lens (4.1.2)
No house opens, no stall steps aside, no crown sinks. What stands between you and the lens stays, with its shadow.
- **The lens moves first, seldom and slowly.** High (over .44): `V.camPick` weighs seven ways (0 to .95 more tilt, two of them through a 50 degree lens from closer by), two a picture, by how much of the picture is wall now, in .8 s and in 1.6 s; much more than a third costs extra. Whether the glide to a way would pass through a house is followed for a second and a half along the way you walk. It stays at least 1.6 s in one place and moves only when another is clearly better. Low (pitch under about .43): it comes in along its arm, slowly, looking .8 s ahead; it stops at once only where the lens itself would stand in a wall or in the ground.
- **Then one soft window** (`92-cam-seen.js` when, `HOLE_CUT` in `20-kit.js` how): the graphics card itself is asked whether anything hides you. If so a round window opens over you, a cone from you to the lens, so no hollow wall ever shows; leaves open wider and thin out. It opens after .2 s, stays open as long as the thing is there and two seconds longer. Wide under a roof.
- Any new material that can stand between: `patch()` with `GLSL_HOLE` and `HOLE_CUT` (trees: `HOLE_TREE`). Nothing else to do.
- One place moves the lens: no change it makes by itself is quicker than about 5 units a second (`PACE` in 92-cam-pick.js, `V.camClear` in 92-cam-open.js). `V.camClear` is the last guard: it steps up or in before a house is reached. `V.camInside(x, y, z, margin)`: would the lens stand in a house there? Hands off for 5 s after the player tilts, .5 s after a turn, beyond 30 away, in scenes and underground. `S.cam.lift`, `S.cam.lens` and `S.cam.near1` are what it adds; `V.camWays` shows the choice.
- Plants on carts, sills and landmarks stay until 34 units on every quality (`V.hang` users: `54-street-0pool.js`, `53-mark-1stand.js`).
- How high the lens looks comes from your own feet, slowly for a kerb, quickly for a cliff.
- `V.near(x, z)` is the plain distance within 30 units, whichever way you look: you may turn round.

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
- `V.camBoxes.add(id, [{poly: [[x, z], ...] units, y0, y1}, ...], {lot})` / `.remove(id)`: a house as upright prisms (concave is fine). It keeps the lens out. One prism per house, ground to eaves, plus one for a tower; leave out porches, signs, railings, anything thinner than 1.
- An arcade or a passage: give the rear at full height as one prism and the front strip as a second that starts ABOVE the arcade, or the lens cannot follow you in under it.
- Things from `V.world.items` over 1.15 high register by themselves (height counts from the ground or the water up). Over 2.3 high and 1.9 wide they count as houses, the rest as things.
- `V.wallBetween(x, y, z)`: is a closed wall between that point and the lens.
- The outline of a lot must go round one way: `V.setLots` turns those that go the other way (they would be inside out: no walls, windows in the air).
- `V.shotRoom(x, y, z, dx, dy, dz, L)`: for a scene, how far the lens can stand before a house or an awning is between; `V.shot` asks it by itself.
## Reach, for loaders
- `V.span(k)`: a distance for scatter that thins by zoom. `V.inReach(dx, dz, r)`: within r, counting what lies behind the lens double. `V.turnedBy(was)`: has the view turned enough to refresh (keep the value it returns). `U.uAhead`: grass, snow and mist lie this far ahead of the player.
## High places
- Looking down (`C.pitch` over about .43) and street height are two ways of the lens (`V.camClear` and `V.camArm`, 92-cam-open.js). At the switch each hands over what the lens still had to glide: `C.short` (how much closer, below 0: further off) and `OUT.gp` (how much higher). Dropping either is a jump of several units in one picture. On a wall you climb the switch comes every time; `wallRoom` (91-cam.js) knows before the lens goes down how much room there is behind you.
- **A wall that comes too quickly: aside, not in and not up.** `V.camSlide` moves the lens along the face of the wall by just as much as it would stand in it, so it begins with nothing and cannot jump; the lens looks back at you meanwhile, and the arm draws in (it looks 2 s ahead). In one picture the step may grow by .7 at most, else it hops to the far side of a terrace. Only then does the old guard pull in or up. Measured on the town's own ways: real jumps at street height 4.2 -> 1.3 a minute.
- **Narrow streets: down over your shoulder, not up.** The last way of `92-cam-pick.js` comes down to street height. Going up instead had the lens look down more than 65 degrees for 10 to 16 % of the time; now 2 %. Always measure with your own hand at street height too (`PITCH=.36`), not only the lens by itself.
- **The view the player knows is never left without a reason.** A house at the side of the picture is the city, not a fault. `V.camPick` leaves the basic angle and length only when the body is hidden or the lens would stand in a house; then nearer (`WAYS` 1 to 3), over the shoulder, and up last, never past `STEEP` (50 degrees); it goes home within about a second (`HOME`). Weighing the share of wall alone kept the lens at 56 degrees in open squares. Measure it: time off the basic angle where nothing is in the way, under 5 %.
- There is no way from almost straight above any more (`WAYS`, 92-cam-pick.js). When the houses are close the lens comes nearer over the shoulder, with a wider glass; only the guard (`V.camClear`) may still go up, when every other place is inside a house. Count how steep the lens looks as well as how much wall there is: less wall alone ends in a bird's-eye view.
- `S.cam.climb`: how far you stand over the land around (units, renewed every .7 s). `S.cam.most`: how far the wheel may go: 42 on the flat, about 86 at 45 over the land. `S.cam.high` 0..1: on high ground the automatic pitch flattens to .2 as you draw back, so the horizon is in the picture.
## No cuts, on board, slopes (4.4)
- **`smooth()` in 91-cam.js is the last word on pace.** Whatever moves the place of the lens by more than a hand in one picture (a house that has come between, a step aside that begins or fails, a ceiling) is kept as a rest that melts away on a spring, in measures round you. The rest may pass through a house for a moment: in narrow streets with a row of houses at your back that is meant, one short soft glide through, never a cut.
- A side step that fails gives up the step and stands before the house; it no longer closes the arm to nothing. Coming down to street height the lens first draws in to the room there is below (`DOWN`, 92-cam-pick.js).
- **On moving floors** `carried` (56r-ride-9frame.js) shifts the lens with the vehicle, but only by what the vehicle itself does: a board you step on is taken softly. Stepping off, the lens keeps the vehicle's pace as long as you do (`_fl.slip`).
- **The near glass** hangs lower and further on than the lens: `overGround()` lifts the lens so that its lower edge stays over the hill, or the sky shows through the slope.
- **The round window** opens for what is .45 before you (a pillar, a buttress) and is wide under a roof and under an upper deck (`roofed()`, 92-cam-seen.js).
- **Hill and rock.** `stand()` asks `sunk()` ten times a second how deep the glass would stand in the hill or the rock behind you, and comes in before it (`C.dig`) or goes up along it (`C.digUp`), on a soft spring. `hill()`: a hilltop that goes on hiding you brings the lens to this side of it; one you walk past does not. Count it over the map with `node tools/world-check.mjs --rule lens`.
- **Whole in the picture.** Where a house right behind you brings the lens nearer than you are tall, the glass widens (`wholeFor()`, up to 58 degrees) so you are seen from head to foot. Not with your back to a rock (`C.rocky`): a wide glass would reach into it.
- With your back to a wall and a roof over you there is no room: the lens looks out over your head and your body is not drawn.
## Cuts
- `V.dawn(secs)`: the picture comes up out of the dark; call it with a cut that would otherwise be a jump. A story ends like that when people or the light change, and glides home when nothing does.
- `V.camSet({dist})` holds only for a moment outdoors: the player's own zoom (prefs camDist / zoom) is put back each frame. Use V.shot or V.lookUp for a distance of your own.
## 4.1: cuts, near fade, photo mode, roofs
- Every landmark (`V.stands`) is for the lens what a house is. Give a kind `cam: [[x, y0, z, hx, y1, hz, ry], ...]` when its shape is not its `foot` box; leave out what one walks under.
- Near fade: what is nearer than about 1.6 units goes soft by itself for every `patch()` material (not the ground and water, `outdoor: 1`; not what says `near: false`). People and animals: `folk: 1`.
- What is only there while you are near (creatures, finds, the herd): `V.melt.comes(root)` when it is new, `V.melt.away(r, root, end)` and `V.melt.back(r, root)` at the end of its reach (22-melt.js). Nothing is put there or taken away at once within the picture.
- Strewn things: `edge: true` on the material lets them grow out of the ground at the rim of their reach.
- `V.photo` (92p-photo.js): `open() close() move(x, y, z) turn(dyaw, dpitch) zoom(n) set({fov, blur, hour, roll}) where(aspect) group([[x, y], ...], aspect) shoot({cam, aspect, blur, hour, w}) -> canvas`. `V.photo.taking`: a picture is being made, the garden holds still. App: `gardenLensOpen()`, key P; anything that must stay visible in photo mode carries `data-lens`.
- Group photo: `gl:fx snap cam` {i, x, y, cm: 12 whole numbers} goes just before `snap ask`; checked by `glSnapCamOk`.
- Roofs: `V.footing(x, y)` (cells) also knows city roofs `{h, roof: steepness, gx, gz}` and awnings `{h, awn}`. `V.climbWays(x, z, r)` drainpipes, `V.roofsAbout(x, z, r)` houses, `V.roofSpot(q, k)` a place on a ridge. Climbing (`94-garden-zz-7climb.js`, `84d-climb.js`): while you hang on a wall `c.wallK` goes to 1, the picture sits low behind you, nothing rises over roofs and the house you hang on stays shut. If the builder's numbers for chimneys, dormers or pipes change (52-city-3house.js roofs()), change plan() in 84b-roofs.js with them.
- Roof runs: `V.roofRuns(x, z, r)`, `gl:fx roof go|end` {i, n tenths}.
- The lens leans ahead when you run, comes closer in lanes and wider in squares (91-cam.js `ahead`, `roomAt`): by itself, only at zooms 5 to 24.

- `V.camGentle(sec)` makes a turn the game does by itself start slowly.
