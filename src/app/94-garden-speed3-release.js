/* ============================================================
   LEAVING THE GARDEN LETS GO OF IT.
   GardenNative.destroy (94-garden-game-2loop.js) ends the garden's stage as you leave, but lists that live on between visits kept
   things of the dead stage: the walker's figure, the fish school's layer, the tunnels' stage, the sprites. Any one of them held all of
   it until the garden was opened again. gardenNativeRelease(scene) runs as the stage goes: each holder lets go of what belongs to it.
   ============================================================ */
function gardenNativeRelease(scene) {
  if (!scene) return;
  const step = (what, fn) => { try { fn(); } catch (e) { console.error('[garden] letting go of ' + what, e); } };
  const ofScene = n => !!n && typeof n === 'object' && n.scene === scene;
  // the tunnels' stage and the pictures baked into it (94-garden-zz-8depth-4inside.js lets them go the same way when it next opens)
  if (typeof _gdi !== 'undefined' && _gdi) step('the tunnels', () => {
    if (_gdi.st && _gdi.st.scene === scene) { _gdiDrop(_gdi.st); _gdi.st = null; }
    for (const r of [..._gdi.bakes.values()]) if (r.scene === scene) _gdiFree(r);
  });
  // the soft-light definitions (94-garden-wonder-1soft.js makes them again for a new root)
  if (typeof _gsg !== 'undefined' && _gsg) step('the soft light', () => { if (ofScene(_gsg.nativeRoot) || ofScene(_gsg.nativeDefs)) { _gsg.nativeRoot = null; _gsg.nativeDefs = null; _gsg.nativeMade = new Set(); _gsg.nativeMarkup = ''; } });
  // the walker's figure (94-garden-game-1world.js sets them again for the next world; everything that reads them checks first)
  if (typeof _gw !== 'undefined' && _gw) step('the walker', () => { for (const k of ['node', 'bobEl', 'xr']) if (ofScene(_gw[k])) _gw[k] = null; });
  // the fish school's layer and each fish's drawing (94-garden-fish-6school.js makes new ones when the garden opens: a fish with no node is
  // drawn again, its joints are found again for a new node; its sparkle stays as it was, not found again)
  if (typeof _gfs !== 'undefined' && _gfs) step('the fish', () => {
    if (ofScene(_gfs.layer)) _gfs.layer = null;
    for (const f of _gfs.list.values()) {
      if (!(f.x < GARDEN_ROOM_X)) continue;   // (a room's fish are its own: _grwFishFrame)
      if (ofScene(f.node)) f.node = null;
      if (ofScene(f.partsNode)) { f.partsNode = null; f.parts = []; f.partsMotion = null; }
      if (ofScene(f.vt)) f.vt = null;
    }
  });
  // the world's sprites that live on between visits (the dig spot, the forage, the cart...): their drawings are made again on the next
  // frame of the garden (_gwSpritesFrame makes a node for a sprite with none)
  if (typeof _gwSprites !== 'undefined' && _gwSprites) step('the sprites', () => { for (const S of _gwSprites) if (ofScene(S.node)) S.node = null; });
  // the tide's layers (94-garden-tide-*.js): each part's paint() sets its scene, root and objects again; clear() let go of the scene only
  if (window.GardenPaintTide && Array.isArray(GardenPaintTide.parts)) step('the tide', () => {
    if (typeof GardenPaintTide.scene === 'function' && GardenPaintTide.scene() === scene) GardenPaintTide.clear();
    for (const p of GardenPaintTide.parts) for (const k of ['root', 'objs']) { const v = p[k]; if (v && typeof v === 'object' && (v.scene === scene || !v.scene)) p[k] = null; }
  });
  // the pets' last look at the world kept the pets that were in it (97-pets-7roam.js: _ptwStop has already put them away)
  if (typeof _ptw !== 'undefined' && _ptw && _ptw.W && _ptw.W.pets !== _ptw.pets) step('the pets', () => { if (_ptw.W.pets.some(P => ofScene(P.node) || ofScene(P.root))) _ptw.W.pets = _ptw.pets; });
}
