/* ============================================================
   POLISH 4: WHAT IS PAINTED DECIDES (polish lane, item 8, 28 Nov 2026). A decoration could be put down on the green's painted flower
   beds (the bandstand landed there twice), and the village's folk stood in those beds at the Frost Fair's opening: the beds were painted
   with no outline the game could ask. One question, asked of the painter itself, so the answer matches the picture:
     gardenPaintedPlantingAt(x, y)   true where a ground painter draws planting (the vale's village painter: the green's planters, as drawn
                                     at your level now, GardenPaintVale.plantedAt). Asked by decoration placing ("Not on the flower bed:
                                     flowers grow there") and by every villager's standing spot (_vfrBodyOk: scenes, games, talks).
                                     Your own laid beds and plots keep their own rules.
   Rule 17: painted planting, read from the painter's own data; no place. Speed: a set lookup, only when something is placed or a
   villager picks a spot.
   ============================================================ */
function gardenPaintedPlantingAt(x, y) {
  try { const V = typeof window !== 'undefined' && window.GardenPaintVale; return !!(V && typeof V.plantedAt === 'function' && V.plantedAt(x, y)); } catch (e) { return false; }
}
