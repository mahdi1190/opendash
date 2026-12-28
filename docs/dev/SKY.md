# THE SKY: how it is made and what other parts can use (src/vale3d/88-sky.js, 88b-horizon.js, 88c-gaze.js, 88d-wreath.js; src/app/94-garden-zz-sky-*.js)

## GLSL (for FISH, MARKS, anybody with a shader)
Every material made with `patch()` already has the uniforms (they are in `V.U`). For your own ShaderMaterial: `uniforms: Object.assign({...}, V.U)`.
Put `${V.GLSL_SKY}` in your fragment shader's declarations (it has its own guard, so twice is harmless). It exists only AFTER file 88 has run: files with a lower number must read it when the material is made (inside build()), not at the top of the file.
```glsl
vec3 skyAir(vec3 d);                 // the plain air in direction d (unit, y up): no clouds, no stars. Far land melts into exactly this. About 10 instructions, no texture.
vec3 skyAt(vec3 d);                  // everything a mirror would show: air, clouds, sun or moon with their glow, stars, Milky Way, the constellations, aurora. Linear light, HDR. 3 texture reads.
vec3 skyWater(vec3 d, float rough);  // the same for water: rough 0 = a still pond (stars and lines sharp), 1 = open sea (air, clouds and one long glitter path only)
```
How to use it in water (view vector `vd` from the point TO the eye, wave normal `wn`):
```glsl
vec3 n = normalize(mix(vec3(0.,1.,0.), wn, still ? .06 : .5));  vec3 r = reflect(-vd, n);  r.y = abs(r.y);
float fr = .02 + .98 * pow(1. - max(dot(vd, n), 0.), 5.);        // real water. At night use max(fr, .22) on still water, or nobody sees the stars from above
c = mix(c, skyWater(r, rough), fr);
```
Today's high camera only mirrors the low northern sky (12 to 44 degrees up). To see THIS season's constellations in the Mere from above, turn the ray up first: `r = skyLift(r);` (turns it by up to 45 degrees when the lens is steep, 0 when it is level). Use it only for still fresh water at night.

Uniforms you may read: `uSkOrb` (unit vector to the sun, or to the moon at night), `uSkOrbCol` (its colour), `uSkHor uSkMid uSkZen` (air colours), `uSunDir` (where the LIGHT comes from: never lower than about 16 degrees, so not quite the disc at sunset), `uNight` 0..1.

## Fog
There is no flat fog colour any more. `#include <fog_pars_vertex> <fog_vertex> <fog_pars_fragment> <fog_fragment>` still is all a material needs: it now blends to `skyAir` in the direction you look.
A material with `fog: true` and its OWN onBeforeCompile must do `Object.assign(sh.uniforms, V.U)` in it. A scene that wants plain fog (cellars, story mist) just sets `S.scene.fog.color / near / far` after V.setLight as before: that is noticed, and the plain colour is used.
`S.scene.fog.far` = how far ground is worth drawing (it grows when the lens looks level). The camera's far plane is now 1700.

## Light
`V.setLight(hour, short)` as before. The sun now rises in the EAST (+x) and sets in the WEST (-x), highest in the south (+z). At night the light comes from the real moon when it is up.
`V.sky.sun` / `V.sky.moon` = { dir: Vector3, alt, up: 0..1, k: how full } for anybody who needs them.

## Clouds and their shadows
`cloudShade(vec2 worldXZ)` (00-core GLSL) as before, now the shadows of the very clouds you see. `V.sky.cover` 0..1 = how cloudy it is.

## Looking up (for CAM)
`V.sky.gaze({ mode: 'lie' | 'stand' | 'scope', az, alt, fov })`, `V.sky.endGaze()`, `V.sky.gazing` (null or the state). Until V.lookUp exists it runs as a `V.cine`.
`V.sky.want()` returns true when the sky dome is in the picture (top edge of the lens above -3 degrees). The dome, stars, far land and clouds switch themselves off otherwise.

## A wreath of cloud under high summits (88d-wreath.js)
By terrain: wherever the land passes 30 units there are puffs along that height, nothing on a map without high land. They part round whoever walks there. `V.sky.wreathAt(level)` builds it again (0 puffs back = no such land).

## Nights (app side: src/app/94-garden-zz-sky-0data.js, -1core.js)
- `gardenSkyOpen('lie' | 'stand' | 'scope', { at: [x, y, height?], az, alt, cur })` tips the picture up with its bar; `gardenSkyClose()`; `gardenSkyOn()`; `gardenSkyScope({ x, y })` a telescope there (night only, false by day).
- Ways in that work by themselves: the act `lie` (open ground, kind `blanket`: two places side by side), "Look up" on the moves wheel (also while sitting on any bench or chair), a click on anything of kind `telescope` at night, a click on the spot beside a friend who lies down, and a small button when the free camera already looks up at night (needs nothing from CAM).
- `gardenSkyAll(m)` every constellation up there: yours, your friends', the learned patterns. `gardenSkyStars()` 1200 fixed stars: an index is the same star for everybody for ever.
- Saves (state.garden.wd): `cs.<uid>` = [name, colour, day, stars]; `sa.<find>` = the day a telescope found it. Snapshot: `nt.c`. Live, family 'nt': `csl` a line, `csn` finished, `gz` where they look.
- While somebody looks up `V.sky.gazing` is set: view(), hole() and the name tags of 94-garden-vale3d.js stand still.

