/* ============================================================
   POLISH 4: WHAT IS PAINTED DECIDES (polish lane, item 8, 28 Nov 2026). Two rough edges of 2.76 came from the game's cells and the
   painted world disagreeing:
     - a decoration could be put down on the green's painted flower beds (the bandstand landed there twice), and the village's folk
       stood in those beds at the Frost Fair's opening: the beds were painted with no outline the game could ask;
     - a cast could land on drawn ground: a cell middle the layout calls water but the painting shows as bank or rock.
   One question each, asked of the painters themselves, so the answer matches the picture:
     gardenPaintedPlantingAt(x, y)   true where a ground painter draws planting (the vale's village painter: the green's planters, as drawn
                                     at your level now, GardenPaintVale.plantedAt). Asked by decoration placing ("Not on the flower bed:
                                     flowers grow there") and by every villager's standing spot (_vfrBodyOk: scenes, games, talks).
                                     Your own laid beds and plots keep their own rules.
     gardenPaintedWaterAt(x, y)      true or false: the water as painted (the native world's own regions), null before it is drawn.
                                     The float's spot asks it (gardenFishOpenAt); before the water is drawn the cells decide, as before.
   Rule 17: painted planting and painted water, read from the painters' own data; no place. Speed: a set lookup and a point-in-water
   test, only when something is placed or cast.
   ============================================================ */
function gardenPaintedPlantingAt(x, y) {
  try { const V = typeof window !== 'undefined' && window.GardenPaintVale; return !!(V && typeof V.plantedAt === 'function' && V.plantedAt(x, y)); } catch (e) { return false; }
}
function gardenPaintedWaterAt(x, y) {
  try {
    if (typeof GardenNative === 'undefined' || !GardenNative.active || !GardenNative.active()) return null;
    const w = GardenNative.world(), v = w && typeof w.waterAt === 'function' ? w.waterAt(x, y) : null;
    return v == null ? null : !!v;
  } catch (e) { return null; }
}
