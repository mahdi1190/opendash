/* ============================================================
   LAND FOR SALE, OUT IN THE VALE: every section you do not own yet has a board at its gate (the 3D world draws it, with a rope round the
   section: src/vale3d/62-land-signs.js), and a click on the board opens its price; the button buys it.
     gardenLandsForSale() -> [{ id, name, cost, ok, lv, x, y, cells }]: the sections still to be had here (yours, or the friend's you visit)
     gardenLandActRows(px, py) -> the prompt's row for the board beside you (94-garden-zz-7act-1core.js)
   By the section's own cells and gate: no place is named here.
   ============================================================ */
const _glsale = { t: 0, list: [], m: null };
function gardenLandsForSale() {
  const now = performance.now(), m = typeof gardenHere === 'function' ? gardenHere() : null;
  if (!m) return [];
  if (now - _glsale.t < 900 && !!_glsale.visit === !!m.visit) return _glsale.list;
  _glsale.t = now; _glsale.visit = !!m.visit;
  const out = [], D = gardenIslandData();
  if (GARDEN_MAP6 && D && D.sectionCells && !(m.visit && !m.visit.live)) for (const id of Object.keys(D.sectionCells)) {
    const I = gardenLandInfo(id, m); if (!I || I.owned) continue;
    const door = gardenLandDoor(I.def); if (!door) continue;
    out.push({ id, name: I.def.name, cost: I.cost, ok: !!(I.lvOk && I.reach && I.keyOk), lv: I.lvOk ? 0 : I.def.lv, x: door.fx + 0.5, y: door.fy + 0.5, gx: door.x + 0.5, gy: door.y + 0.5, cells: I.def.cells });
  }
  return (_glsale.list = out);
}
function gardenLandActRows(px, py) {
  if (px >= GARDEN_ROOM_X || (_gw && _gw.boat)) return [];
  const out = [];
  for (const L of gardenLandsForSale()) {
    if (Math.abs(L.x - px) > 3 || Math.hypot(L.x - px, (L.y - py) * 1.3) > 1.7) continue;
    const open = typeof _gh !== 'undefined' && _gh.bubble && _gh.bubble.el && _gh.bubble.el.classList.contains('is-land') && _glsale.at === L.id;
    out.push({ key: 'land:' + L.id, act: 'p3', src: 'land:' + L.id, x: L.x, y: L.y, promptY: L.y - 2, pri: Math.hypot(L.x - px, (L.y - py) * 0.8) < 1.1 ? 1.4 : 0.35,   // (standing at the board, the board comes first)
      words: open ? `Buy it for ${_gdpNum(L.cost)} coins` : L.lv ? `${L.name}: from level ${L.lv}` : `${L.name}: for sale`,
      run: () => { if (open) { const b = _gh.bubble.el.querySelector('.is-buy, .gd-bub-btn'); if (b) { b.click(); _glsale.t = 0; } return; } if (L.ok) { _glsale.at = L.id; gardenLandBubble(L.id, gardenHere()); } else gardenLandClick(L.id); } });
  }
  return out;
}
