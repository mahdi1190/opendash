# gardenPhysWorld: the shared simulation (team PHYS)
File `src/app/94-garden-phys-0sim.js` (branch v4/phys). Pure functions, no page, no garden: you can load it in node and test your game there.
`const W = gardenPhysWorld({...})`, `W.step(dt)` each frame, draw the bodies. Several worlds may run at once (one per game). Also on `window`.
Units: x, z flat, h up, seconds. 1 unit = 1.4 m, a person 1.25. Real gravity would be 7; the default 9 feels right at this scale.
Real 3D bodies: place, turn (quaternion), speed, spin; friction makes a sliding ball start to roll, side spin makes it hook, pins rock and fall. Fixed step 1/120 s.
Only + - * / sqrt inside, bodies always in the same order: the same start gives the same run on every machine, if your callbacks do the same.

## World
```js
const W = gardenPhysWorld({
  g: 9,                               // gravity
  ground: (x, z, h, body) => 0,       // height of the floor there. h = the body's middle: return the floor at or below it. Steps and kerbs may be real jumps
  surface: (x, z, h, body) => ({ mu: .6, roll: 1, e: .9 }),   // optional. mu friction, roll = times the body's own rolling drag, e = times its bounce. Return the SAME object per kind (no garbage)
  near: (x, z, r, body) => [still, ...],     // optional. walls and tables near: things made once with gardenPhysStill
  solid: (x, z, h, body, r) => ({ d, nx, nz }), // optional. signed distance to a wall field (d < 0 = inside) and the way out
  water: (x, z, h, body) => null | { h, fx, fz }, // optional. water face and its flow
  on: (type, body, o) => {},          // events, after the step. See below
  mu: .55,                            // friction of the floor when surface is not given
  iter: 6, step1: 1/120               // rarely changed
});
```
Fixed things: `gardenPhysStill({ x, z, h0, h1, hx, hz, c, s, e, mu, mat })` a box turned on the flat (local x axis = (c, s) on (x, z)), or `{ x, z, h0, h1, round: r }`. h0/h1 bottom and top, e bounce (.5), mu. Make it ONCE and hand the same object back.

## Bodies
```js
const b = W.body({ id, kind, shape: 'ball', r, m, bounce, mu, roll, drag, float, mat, x, z, h, vx, vh, vz, q, rest });
```
- `shape:'ball'` r. `shape:'box'` hx, hy, hz (half sizes, hy up). `shape:'cyl'` r (or r0 bottom, r1 top), hy half height, axis up: rolls when it lies. Pins and bottles: `prof: [[0, r], [.3, r], ... [1, r]]` radius from foot to head.
- `h` is the MIDDLE of the body: standing on the floor means h = floor + W.lift(b).
- `m` mass, `bounce` 0..1, `mu` friction, `roll` = how fast rolling slows (units/s per second: way rolled = v * v / (2 * roll)), `drag` in air, `float` density (under 1 swims, .3 rides high).
- Read each frame: `b.x, b.h, b.z, b.q` (x, y, z, w: `mesh.quaternion.fromArray(b.q)`), `b.vx vh vz`, `b.wx wy wz`, `b.rest` (asleep: costs nothing), `b.down` (a box or cylinder that has fallen over), `b.wet` 0..1, `b.air` seconds in the air, `b.touch`.
- `b.held = true` takes it out of the world (in somebody's hand); set it false and `W.throw` it.
- `W.throw(b, vx, vh, vz, wx, wy, wz)` sets the speed. `W.impulse(b, jx, jh, jz, px, ph, pz)` a knock at a point. `W.place(b, x, h, z, q)`. `W.wake(b)`, `W.sleep(b)`, `W.remove(b)`, `W.clear()`.
- `W.lift(b)`, `W.low(b)` (middle to lowest point as it lies), `W.touching(a, b)`.
- People: `const m = W.mover({ r: .2, tall: 1.2, force: 60 })`, then each frame before the step `W.moveTo(m, x, z, footHeight, vx, vz)`. Pushes, is never pushed. `m.push` = how hard it pushed in the last step (slow the feet). `m.on = false` switches it off.

## Time
- `W.step(dt)` whole fixed steps, at most 12 at once. `W.run(20)` runs until all is still, at once, and returns the seconds: to know the outcome before showing it, for a computer player to try throws, or to check a result.
- `W.awake` bodies awake, `W.time`.
- `W.save(b)` / `W.load(b, row)` plain numbers.

## Events: on(type, body, o)
`hit` { v how hard (over .45), x, h, z, nh (up part), other (body, still, mover or null = floor), wall } · `splash` { v, x, z, h } · `stop` { x, h, z } · `wake` · `topple` · `stand`

## Two players
- Turn games: send only the throw (start place, speed, spin, all rounded the same way BEFORE both sides use them), run the same world on both screens, and let the thrower's rested `W.save` rows be the last word.
- Free play: give the ball an owner (last one who touched it), send place and speed at each touch and 5 to 8 times a second, others run on from there. The open garden does this (`94-garden-phys-2world.js`, `94-garden-phys-3live.js`): `gardenPhysSpawn(kind, x, y, { h, vx, vh, vz })`, x and y in cells, gives you a synced loose ball without any work.

## Examples
```js
// bowling: 10 pins and a hook
const prof = [[0,.02],[.12,.034],[.3,.043],[.5,.035],[.7,.017],[.85,.023],[1,.012]], pins = [];
const L = gardenPhysWorld({ mu: .5, surface: () => LANE });          // LANE = { mu: .12, roll: 1, e: .9 } made once
for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pins.push(L.body({ shape: 'cyl', prof, hy: .136, m: 1.5, h: .136, x: 12.9 + r * .19, z: (i - r / 2) * .218, bounce: .5, mu: .4, roll: .6, rest: 1 }));
const ball = L.body({ shape: 'ball', r: .077, m: 6.5, h: .077, roll: .05, mu: .5, bounce: .2 });
L.throw(ball, 5.5, 0, 0, 12, 0, -60);                                // wz = -vx / r is pure rolling along +x; wx is side spin: it hooks towards +z when positive... try the sign you want
L.run(12); const score = pins.filter(p => p.down || p.h < .1).length;
// petanque: heavy steel on gravel
P.body({ shape: 'ball', r: .055, m: .7, bounce: .15, mu: .7, roll: 1.4, mat: 'steel' });  P.throw(b, 3.2, 2.6, 0, 0, 0, 12);   // back spin holds it
// football
F.body({ shape: 'ball', r: .16, m: .4, bounce: .62, mu: .6, roll: .6, drag: .12, mat: 'leather' });   // goal posts: near() returns round stills; net: still with e: 0
```
Checked in node: rebound height, rolling way, steps up and down, thin walls at 9 u/s, stacks of three crates, barrels on a slope, floating, ten pins (straight ball down 7, 1-3 pocket down 9), 30 awake bodies about .15 (balls) to .5 ms (piled crates) a frame on a fully loaded laptop.
Known limits: no swept test, so keep balls under 14 u/s (it caps there) and walls thicker than .04; two boxes crossing exactly edge on edge can sink in a little before they part.

# Loose things in the world (94-garden-phys-1rules.js, -2world.js, -3live.js, src/vale3d/79-zphys.js)
Anything of a kind in `GARDEN_LOOSE_MAP` that the map or a player put down is loose: walked into, kicked, carried, thrown, floating. It goes home when nobody has been near for a while.

- **A new kind:** one row in `GARDEN_LOOSE` (shape, size, `m` weight, `bounce`, `mu`, `roll`, `float` under 1 floats, `mat` the sound, `carry` 1 with one arm's ease, `kick` speed), a maker in `MAKE` (79-zphys.js), and its map kind in `GARDEN_LOOSE_MAP`. `GARDEN_LOOSE_IDS` is what goes over the wire: add at the END only.
- **Put one there:** `gardenPhysSpawn(kind, x, y, { h, vx, vh, vz, hold })` in cells; everybody in the garden sees it. `hold: 1`: straight into your hands.
- **Hands:** `gardenPhysTake(o)`, `gardenPhysPut()` (where the pointer is, when in reach: table, wall, stool, ground), `gardenPhysThrow(k)`, `gardenPhysKick(o, pace)` (pace 0 standing, 1 walking, 2 running). The thing leaves when the foot or hand gets there, not at the key.
- **Solids:** walls come from `gardenPhysSolids`. Something new that is solid: `GardenPhysSolids.push((x, z, r, s, h) => stills or null)`, each still made ONCE with `gardenPhysStill` and given again every time. City lots come from `window.GardenCity7`.
- **Friends:** `gl:ph`. Who touches a thing owns it at once and sends it; the host keeps the record and gives late joiners all of it; the others run on from the last word and ease the difference away.
- **Cost:** asleep costs nothing. Over 14 awake the steps get longer.

# Sitting, leaning and lying anywhere (94-garden-zz-7rest.js)
Nothing needs a list of seats: every top (`V.physTop`) and step with room for hips and a drop in front is a seat, facing out over the drop. Build a bench, wall or quay and people can sit all along it.

- `gardenRestSit()` the nearest free place to where you stand; `gardenRestAt(x, z, yaw, h, s)` may one sit exactly there; `gardenRestFind(x, z, o)` the best place near a point (world units, not cells).
- Seat height .19 to .44 above the ground in front: feet on the ground. More, or water below: they dangle.
- Left and right shuffle along the edge; any other key gets up. Two people keep .46 apart, .33 where there is no more room.
- `gardenRestLie()` a long seat, or level ground. `gardenRestFolk` finds the folk the nearest free place to the one their day says.
- The wire is the old one (`gl:dg` with the place), so older copies still see somebody sitting.
