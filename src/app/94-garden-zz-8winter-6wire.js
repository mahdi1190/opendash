/* ============================================================
   THE WINTER DROP, with friends and on Home (C:/tmp/r3/plans/winter-drop.md section 9).
     gardenWinterWire()         the snapshot's `wi` (94-garden-1core.js gardenSnapshot): ids and numbers, the bounds of gardenWinterClean
                                (94-garden-0catalog.js) and GARDEN_SCHEMA.wi (lib/friends/garden.mjs): sn your real snow spell, k you have
                                skates, sk the newest blade lines on your ice. Steps 2 and 3 fill sf, fw, sj, sl, sb, bf, ff the same way.
     gardenWinterHomeLine(m)    one winter line for the Home garden card: snowing, snow tomorrow, snow lying, the ice holding
   ============================================================ */
function gardenWinterWire() {
  const out = {};
  try {
    const g = _gdG(), r = g.wd && g.wd['wn.real'], n = gardenDayNum(_gdToday());
    if (Array.isArray(r) && r.length >= 2 && Number.isInteger(r[0]) && Number.isInteger(r[1]) && n <= r[1] + GARDEN_WINTER.realLies && r[1] >= r[0]) out.sn = [r[0], r[1], 1];
  } catch (e) { /* no real snow kept */ }
  try { if (typeof gardenHasSkates === 'function' && gardenHasSkates()) out.k = 1; } catch (e) { /* none */ }
  try { const sk = typeof gardenIceLinesWire === 'function' ? gardenIceLinesWire() : null; if (sk) out.sk = sk; } catch (e) { /* the ice is optional */ }
  return Object.keys(out).length ? out : null;
}
/** The largest still water that freezes hard enough to skate on, by the layout's own rows (its name is the layout's), or null. */
function _gwwSkateWater() {
  try { let best = null; for (const w of typeof gardenStillWaters === 'function' ? gardenStillWaters() : []) if (w.ice.length >= GARDEN_WINTER.stillMin && (!best || w.ice.length > best.ice.length)) best = w; return best; } catch (e) { return null; }
}
function gardenWinterHomeLine(m) {
  if (!m) return '';
  const sn = m.snow || null;
  if (sn && sn.falling > 0) return 'It’s snowing in the vale.';
  if (sn && sn.tomorrow) return 'Snow tomorrow, says Tam.';
  if (sn && sn.lying >= 0.3) return 'Snow lies in the vale: go and play in it.';
  if (m.season === 'winter') { const w = _gwwSkateWater(); if (w) return `${w.name || 'The pond'} is frozen: you can skate on it.`; }
  return '';
}
/* the Home garden card (12-home-w-garden.js _hgdMsg): the winter's line first, the garden's own after it */
if (typeof _hgdMsg === 'function') {
  const _gwwMsg0 = _hgdMsg;
  _hgdMsg = function (m) {   // eslint-disable-line no-func-assign
    const s = _gwwMsg0(m);
    try { const w = gardenWinterHomeLine(m); if (w) return w + ' ' + s; } catch (e) { /* the garden's own line */ }
    return s;
  };
}
