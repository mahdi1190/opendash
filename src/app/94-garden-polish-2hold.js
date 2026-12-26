/* ============================================================
   POLISH 2: WHAT YOU HOLD, IN THE WORLD'S OWN PAINTED ART, FACING THE WAY YOU FACE (polish lane, item 2, 28 Nov 2026). A bench from
   your pockets was previewed with the old designer's drawing (a bench with wooden legs) over everything, and went down painted with
   cast-iron ends; it never turned with you. Now:

     One decision, shared by the world and the ghost: a decoration the world paints (GardenPaintedProps.decorKnown) is previewed by the
     very painter that will draw it once it is down (GardenPaintedProps.decor, the same baked picture), stood in the world at the depth
     the real one will have (behind you when it is behind you), at 85% (60% and a soft red when it will not fit), on the green square.
     Anything the world draws another way (a plant, a thing you made, a thing of the vale moved with the stakes) keeps its own ghost.

     Its turn follows the way you face (a piece that turns: def.rot): facing towards you or away, its front faces you; east and west,
     the side view a fence run has for that turn, or the mirror the world draws for a piece without one. R turns it from there, and
     then it stays as you set it until you put it down (94-garden-zz-8build2-hands.js gardenB2Turn sets H.turned).

     gardenHeldTurnFrom(dir4, def)      the turn for your facing (0 east, 1 towards you, 2 west, 3 away), or null for a piece that does not turn
     gardenHeldFacing()                 your facing as dir4, from the walker's heading
     gardenHeldGhost(nw, H, x, y, ok)   the painted ghost at the square (true when shown; false: the hands draw their own)
     gardenHeldGhostDrop()              the ghost goes (hands empty, the world going)

   Rule 17: it reads the held thing's id and painted row (side view or mirror), your facing and def.rot; no place. Speed: one painted
   handle per thing, turn, look, season and night, made once (the bake is the world's own and shared with it); the square moving only
   moves it. Friends: the ghost is yours alone; what you put down appears on their screens painted as before.
   ============================================================ */
const _gph = { h: null, key: '', scene: null, tint: null, ground: false, w: 0 };
function gardenHeldFacing() {
  const deg = typeof gartMoveFacingDeg === 'function' ? gartMoveFacingDeg() : 90, a = (Number.isFinite(deg) ? deg : 90) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return Math.abs(c) >= Math.abs(s) ? (c > 0 ? 0 : 2) : (s > 0 ? 1 : 3);
}
function gardenHeldTurnFrom(dir, def) {
  if (!def || !def.rot) return null;
  let R = null; try { const PD = window.GardenPaintedDecor; R = PD && PD.has && PD.has(def.id) ? PD.row(def.id) : null; } catch (e) { R = null; }
  const across = dir === 0 || dir === 2;
  if (R && R.ground) return across ? 0 : 1;              // a path piece lying flat runs along your way (its front: a run east and west, the boards across it)
  if (R && R.side) return !across ? 0 : dir === 0 ? 1 : 3;   // a run with a side view (a fence): across your way when you face along it
  if (R) return dir === 2 ? 1 : 0;                       // no side view: the world mirrors it on an odd turn, so facing west shows the mirror
  return !across ? 0 : dir === 0 ? 1 : 3;                // the old drawing's own quarter turns
}
/** Does the world paint this decoration as the vale's own (and so the ghost may be its very picture)? The same test the world's sync uses. */
function _gphPainted(H) {
  const def = H && H.def; if (!def || !(H.k === 'decor' || (H.k === 'move' && H.m === 'decor')) || H.source) return false;
  if (!(window.GardenPaintedProps && window.GardenNativePainted && GardenNativePainted.wanted() && GardenNativePainted.ready() && typeof gardenIslandActive === 'function' && gardenIslandActive())) return false;
  if (!GardenPaintedProps.decorKnown(def.id)) return false;
  if (def.layer === 'ground' && !(window.GardenPaintedDecor && GardenPaintedDecor.ground(def.id))) return false;
  if (H.uid && typeof gardenBuildLookOf === 'function' && Object.values(gardenBuildLookOf('decor:' + H.uid) || {}).some(Boolean)) return false;
  return true;
}
function gardenHeldGhost(nw, H, x, y, valid) {
  try { return _gphShow(nw, H, x, y, valid); } catch (e) { gardenHeldGhostDrop(); return false; }   // (never in the way of the square: the hands draw their own ghost then)
}
function _gphShow(nw, H, x, y, valid) {
  if (!nw || !_gphPainted(H) || typeof GardenNative === 'undefined' || !GardenNative.scene) return false;
  const scene = GardenNative.scene(); if (!scene || !scene.sys) return false;
  let m = null; try { m = gardenHere(); } catch (e) { return false; }
  const def = H.def, W = GARDEN_WORLD, night = m.tod === 'dusk' || m.tod === 'night', ground = def.layer === 'ground';
  const key = [def.id, (H.r || 0) & 3, H.v || 0, m.season, night ? 'n' : 'd'].join('|');
  let h = _gph.h;
  if (!h || _gph.key !== key || _gph.scene !== scene || !h.root || !h.root.active) {
    gardenHeldGhostDrop();
    const item = { uid: 'b2ghost', id: def.id, x: 0, y: 0, r: (H.r || 0) & 3, v: H.v || 0, flip: false };
    const o = { element: (s, t, a) => GardenNativeArt.element(s, t, a), W, night, layer: null, standing: null, ghost: true };   // (ghost: no shadow is laid in the ground for it; its glow goes with it)
    try { h = GardenPaintedProps.decor(scene, item, { season: m.season, tod: m.tod }, o); } catch (e) { h = null; }
    if (!h || !h.rootNode) return false;
    const host = ground ? (nw.rootNode && nw.rootNode.querySelector ? nw.rootNode.querySelector('.gd-dz') : null) : nw.objectsNode;
    if (!host) { try { h.destroy(); } catch (e) { /* gone */ } return false; }
    host.appendChild(h.rootNode);
    Object.assign(_gph, { h, key, scene, tint: null, ground });
  }
  // the picture was made for the square at 0, 0: it goes to the square, at the depth the real one will have once it is down
  h.root.setPosition(x * W.cellW, y * W.cellH).setAlpha(valid ? .85 : .6).setVisible(true);
  h.root.setDepth(ground ? -9200 : W.sky + (y + (def.h || 1)) * W.cellH);
  const list = h.rootNode._inner ? h.rootNode._inner.list : [];   // (a picture baked a moment later, in the painters' own slice, joins the list then)
  if (_gph.tint !== !!valid || _gph.n !== list.length) { _gph.tint = !!valid; _gph.n = list.length; for (const im of list) { try { if (valid) { if (im.clearTint) im.clearTint(); } else if (im.setTint) im.setTint(0xf4b4a4); } catch (e) { /* not a picture */ } } }
  if (typeof nw.depthChanged === 'function') nw.depthChanged();
  return true;
}
function gardenHeldGhostDrop() {
  const h = _gph.h; _gph.h = null; _gph.key = ''; _gph.tint = null;
  if (h) try { h.destroy(); } catch (e) { /* gone with the world */ }
}
