# The light of the vale

Where the light comes from, in the order it is worked out before every picture:

1. `src/vale3d/90-stage.js` `V.setLight(hour, short, room)`: the plain light of the hour (sun, sky, ground, night 0..1).
2. `src/vale3d/88-sky.js` `V.skyLight`: where the sun and moon stand, the colours of the air, what rain and snow do to them.
3. `src/vale3d/89b-grade.js` `V.finishLight`: **the look of the hour.** One table, `V.grade.rows`. Change the look here.
4. `src/vale3d/80-air.js`: soft corners, glow and the colour of the finished picture. It reads `V.grade.final`.

| Column | What it does |
| --- | --- |
| `key`, `kk` | colour of the sun or moon, and how much of it |
| `sun`, `fill` | strength of the sun, and of the open sky that fills the shade |
| `cool`, `ck`, `warm`, `wk` | colour of the shade from above, and of the light the ground throws back |
| `exp` | how far the eye is open |
| `lo`, `hi`, `con`, `sat`, `vib` | tint of dark and bright parts, contrast, colour, colour for pale things |
| `haze` | more air between you and the hills |

`V.grade.seasons` gives each season its own sunrise and sunset, so dusk is not purple all year. `V.grade.room` and `V.grade.under` are the looks indoors and underground.

**Looking at a change.** `V.grade.k = 0` in the console is the light without the table, `1` is with it. The rows can be changed in the console while you look.

**Fog.** `V.fog` is 0 to 1. The page sets it with `gardenFog(m)` (`94-garden-live-8co.js`): fog or mist in the live weather, or a damp or cold dawn. The host's fog travels as the last number of `sky.w`, so friends stand in the same fog. It lies in the valleys: a peak looks out over it.

**Rules.** No new pass and no new picture (the ground has none to spare). Hues at night lean to azure, not to violet: orange lamps on violet snow look like bruises. Only what shines may glow, so snow and white walls stay under the threshold (`th0`, `th1`). People get a little light from where the camera stands (`uFolk`), so a face can be read at any hour. Low and Medium have no soft corners: `uFoot.w` lays the shade at the foot of things deeper there.
