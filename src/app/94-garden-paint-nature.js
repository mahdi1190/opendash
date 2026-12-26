/* Painted nature: one front door for the vale's painted water
 * (94-garden-paint-water-*.js) and woods (94-garden-paint-wood-*.js), called
 * by the world renderer (94-garden-native-world.js) when the Painted village
 * style is on. paint() after the ground is drawn, tick() once a frame with the
 * camera's world rectangle, clear() with the ground. Nothing runs at load. */
window.GardenPaintNature = (function () {
  'use strict';
  let lastError = null, on = false;
  const parts = () => [window.GardenPaintWater, window.GardenPaintWood, window.GardenPaintVale, window.GardenPaintTide].filter(Boolean);   // the vale: quay, ruins, crossings, plazas, orchard, mainland (94-garden-paint-vale-*.js); the tide over its beaches, kept like the water (94-garden-tide-1paint.js)
  // The water is drawn from the layout alone (its shapes, the season, the time of
  // day), so a repaint for anything else (a gate opening, a plant) keeps it: the
  // world releases it first (release()), and paint() takes it back when nothing
  // it is drawn from has changed. Re-baking it in one go froze a gate opening.
  // The woods and the vale are repainted (the vale keeps its composition and baked textures).
  let waterKey = null, held = false, relightJob = null;
  const others = () => [window.GardenPaintWood, window.GardenPaintVale].filter(Boolean);
  function paint(scene, root, objects, info) {
    relightStop();
    const W = window.GardenPaintWater, key = [scene, root, objects, info && info.data, info && info.season, info && info.tod];
    const keep = held && on && waterKey && W && key.every((v, i) => v === waterKey[i]); held = false;
    if (keep) { for (const p of others()) try { p.clear(); p.paint(scene, root, info, objects); } catch (e) { lastError = String(e && e.stack || e); } return; }
    clear(); on = !!(W && W.wanted()) && !window.__gpnOff; if (!on) return;
    for (const p of parts()) try { p.paint(scene, root, info, objects); } catch (e) { lastError = String(e && e.stack || e); }
    waterKey = key;
  }
  /* (speed3) The hour turned and nothing else changed: only the painters that bake the light (the water, the woods, the vale's
     crossings, the tide) paint again, each in a task of its own, one after another; the ground, the roads and the regions under them
     stand. All of them with the whole ground drawn again under them were one task of 755 to 894 ms. Each part keeps showing its old
     picture until its own turn (the woods keep their old floor up until each chunk's new one is baked, as on any repaint).
     A paint() or clear() meanwhile drops what is left of it. Returns false when nothing is painted yet (then the caller paints in full). */
  // only: the painters to paint again (default: every one); a land's state that changed without the hour reads the vale's alone
  // done(): called once the last painter has painted (or the job was dropped: then with false)
  function relight(scene, root, objects, info, only, done) {
    // (a relight still under way: the painters it had yet to paint are painted by this one too, with the newer state, and whoever waited
    // for it to finish waits for this one)
    const left = relightJob ? relightJob.list.slice(relightJob.i) : [], waiting = relightJob && relightJob.done ? [relightJob.done] : [];
    if (relightJob) relightJob.done = null;
    relightStop(); if (done) waiting.push(done);
    const finish = ok => { for (const f of waiting.splice(0)) try { f(ok); } catch (e) { lastError = String(e && e.stack || e); } };
    if (!on || held || !info || !info.data) { finish(false); return false; }
    const job = relightJob = { list: only ? parts().filter(p => only.includes(p) || left.includes(p)) : parts(), i: 0, timer: 0, done: finish };
    const gone = () => !scene.textures || !scene.textures.game || !scene.sys;   // (the garden was left: its scene is gone)
    const step = () => {
      job.timer = 0; if (relightJob !== job) return;
      if (gone()) { relightJob = null; finish(false); return; }
      const p = job.list[job.i++]; if (!p) { relightJob = null; finish(true); return; }
      const swap = () => {
        if (relightJob !== job) return; if (gone()) { relightJob = null; return; }
        try { p.clear(); p.paint(scene, root, info, objects); } catch (e) { lastError = String(e && e.stack || e); }
        if (p === window.GardenPaintWater) waterKey = [scene, root, objects, info.data, info.season, info.tod];
        job.timer = setTimeout(step, 0);
      };
      // (a painter that works things out first, the vale and the woods: a slice a task, its old picture up meanwhile, then the swap)
      if (p.prepare) { try { p.prepare(info, swap, scene); } catch (e) { lastError = String(e && e.stack || e); swap(); } } else swap();
    };
    job.timer = setTimeout(step, 0);
    return true;
  }
  function relightStop() { const j = relightJob; relightJob = null; if (j && j.timer) clearTimeout(j.timer); if (j && j.done) { const f = j.done; j.done = null; f(false); } }
  /** (speed3) The first paint of a scene (the garden opening, behind its cover): each painter in a task of its own, as relight() does,
   *  instead of all of them in the one task that built the world; done(ok) when the last has painted. */
  function paintStaged(scene, root, objects, info, done) {
    relightStop(); clear(); on = !!(window.GardenPaintWater && GardenPaintWater.wanted()) && !window.__gpnOff;
    if (!on) { if (done) done(true); return false; }
    return relight(scene, root, objects, info, null, done);
  }
  /** Before a repaint: the woods go now, the water waits to see if paint() wants it back. */
  function release() { relightStop(); if (!on) return clear(); for (const p of others()) try { p.clear(); } catch (e) { lastError = String(e && e.stack || e); } held = true; }
  /** After a repaint: water nobody took back goes too. */
  function settle() { if (held) clear(); }
  function tick(time, view) { if (!on) return; for (const p of parts()) try { p.tick(time, view); } catch (e) { lastError = String(e && e.stack || e); } }
  function clear() { relightStop(); for (const p of parts()) try { p.clear(); } catch (e) { lastError = String(e && e.stack || e); } on = false; held = false; waterKey = null; }
  function status() { return { on, water: window.GardenPaintWater ? GardenPaintWater.status() : null, wood: window.GardenPaintWood ? GardenPaintWood.status() : null, vale: window.GardenPaintVale ? GardenPaintVale.status() : null, lastError }; }
  /** The world asks before drawing its own forest tree at world px (x, y). */
  function covers(W, x, y) { try { return !!(window.GardenPaintWood && window.GardenPaintWater && GardenPaintWater.wanted() && GardenPaintWood.covers(x / W.cellW, (y - W.sky) / W.cellH)); } catch (e) { return false; } }
  return { paint, paintStaged, tick, clear, release, settle, status, covers, relight, get relighting() { return !!relightJob; } };
})();
