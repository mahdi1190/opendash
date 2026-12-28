# The look: how a painted scene is finished

A world (v3) scene is painted by the canvas baker and played by the world stage (WORLD_STAGE.md). The look is what happens to the finished frame on the
graphics card, plus the mist between its depths. Code: `src/app/79-world-7stage-4look.js`. The canvas fallback has no look: it shows the frame as painted.

## What it adds

| Part | What it is |
|---|---|
| Glow | the light above a threshold, blurred at small sizes and added back: windows and lamps at night, the sky near a low sun |
| Sun shafts and haze | rays marched from the sun through a small mask of open sky, so trees and roofs cut them |
| Mist | soft banks at four distances, placed in depth order between the scene's layers |
| Cloud shadows | slow patches over the ground on clear days, never on walls or in the sky |
| Grade | brightness, contrast, colour, warm highlights, cool shadows, lifted shadows, local contrast, vignette, and dither against banding |

`worldLookAt(L, own)` chooses every number from the light: the sun's height, the weather, day or night. It is pure. `WORLD_LOOK_PARAMS` lists the numbers with
their range and name.

## A scene's own look

Only when a scene needs it. In its v3 spec, beside `camera`:

- `look: { glow: 1.3, mist: 0.5 }` multiplies what the light chose, so it still follows the hour and the weather. Prefer this.
- `look: { set: { exposure: 1.2 } }` replaces a number at every hour. The studio copies this form.

## Turning it down

- Settings > Animations > Scene lighting (`animLook().finish`).
- On its own when frames are slow: the governor drops the shafts, then keeps the grade alone, then turns the look off.
- `window.__worldLook = false` in a page turns it off; an object there overrides a scene's look live.

## Leaves and clouds

These are painted into the bitmaps, so the canvas fallback has them too. `70-scene-1foliage.js` paints leaves over large tree and plant masses when a sprite is
rasterised; `_sccCloudVolume` (`78-scene-canvas.js`) builds clouds from noise lit through its depth.

## The studio

`tools/scene-studio.mjs` (Chrome or Edge needed; it never touches the live server or the data folder):

- `node tools/scene-studio.mjs studio <ref> --open`: one page with the scene playing, and controls for the hour, day, weather and every number of the look.
  Compare with and without the look, copy the look, save a picture.
- `node tools/scene-studio.mjs looks <ref[,ref]> [--moments=dawn,noon,golden,dusk,night,rain,fog,snow] [--plain]`: a contact sheet. Dawn, golden hour and dusk
  are found from the sun at the scene's own place. `--plain` puts the unfinished frame beside each.
- `node tools/scene-studio.mjs film <ref> [--at=golden] [--wx=rain] [--seconds=12] [--fps=30] [--size=1920x1080] [--push=1.06]`: a WebM video. Every frame is
  drawn at full quality, however slow the computer is.

The stage has four texture units because the finishing shader reads four pictures; batches still use one (`WORLD_STAGE_TEXTURES`).
