/* ============================================================
   THE WINTER LAYER of the native world (C:/tmp/r3/plans/winter-drop.md section 6): what winter lays on the ground, drawn once and kept.
     GardenNativeWinter.create(scene, { world, model }) -> { sync, update, setRoom, pauseAmbient, destroy, status, seg, spin, redraw }
   Blade lines: one texture per frozen still water that has lines on it (made when the first line is cut, at 3/4 of world scale), laid just
   over the ice sheet (94-garden-zz-2season.js draws it at depth -9580) and under everything that stands on it. A line being skated is a
   queue of short segments drawn into its texture once a frame (no drawing per frame otherwise: the texture is one quad); the saved lines
   are drawn again only when the garden on screen or the ice changes (a visit, a new snowfall that wiped the ice: gardenIceLinesGen).
   Lying snow (94-garden-zz-8winter-2snow.js decides how much): chunks of painted cover near the camera, baked in small slices through the
   one bake budget (gardenBakeRoom), at most GWN.chunks kept; a chunk still to come shows a soft pale placeholder of the same outline.
   An IIFE with no top-level calls into later files.
   ============================================================ */
window.GardenNativeWinter = (function () {
  'use strict';
  const GWN = Object.freeze({ k: 0.75, depth: -9575, maxSeg: 2048 });
  function create(scene, options) {
    const W = GARDEN_WORLD, parent = options.world.rootNode._inner || options.world.root;
    const lines = scene.add.container(0, 0).setDepth(GWN.depth); parent.add(lines); if (options.world.depthChanged) options.world.depthChanged();
    const pen = scene.make.graphics({ add: false });   // (never on the display list: only ever drawn into a texture)
    const ices = new Map(), queue = new Float32Array(GWN.maxSeg * 5);
    let qn = 0, model = options.model, room = false, dead = false, gen = -1, realm = '', segs = 0, replays = 0, flushes = 0, lastFlushMs = 0;
    function bodies() { return typeof gardenIceBodies === 'function' ? gardenIceBodies() : []; }
    /** The texture of one frozen body (made the first time a line is cut on it). */
    function iceOf(i) {
      let I = ices.get(i); if (I) return I;
      const B = bodies()[i]; if (!B) return null;
      const x = Math.floor(B.x0 * W.cellW) - 8, y = Math.floor(W.sky + B.y0 * W.cellH) - 8, w = Math.ceil((B.x1 - B.x0) * W.cellW) + 16, h = Math.ceil((B.y1 - B.y0) * W.cellH) + 16;
      const rt = scene.add.renderTexture(x, y, Math.max(8, Math.ceil(w * GWN.k)), Math.max(8, Math.ceil(h * GWN.k))).setOrigin(0, 0).setScale(1 / GWN.k);
      lines.add(rt); if (options.world.depthChanged) options.world.depthChanged();
      I = { rt, x, y, w, h }; ices.set(i, I); return I;
    }
    /** A short piece of a skated line (cells), drawn at the next frame. */
    function seg(i, x0, y0, x1, y1) {
      if (dead || qn >= GWN.maxSeg) return;
      const o = qn * 5; queue[o] = i; queue[o + 1] = x0; queue[o + 2] = y0; queue[o + 3] = x1; queue[o + 4] = y1; qn++;
    }
    /** The two blades' scratches along one piece, into the pen (world px). */
    function blades(ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (L < 0.2) return;
      const g = (typeof GW_SKATE !== 'undefined' ? GW_SKATE.gap : 2.4) / 2, px = -dy / L * g, py = dx / L * g;
      pen.lineStyle(1.1, 0x7f9fb2, 0.28); pen.lineBetween(ax + px, ay + py + 0.7, bx + px, by + py + 0.7); pen.lineBetween(ax - px, ay - py + 0.7, bx - px, by - py + 0.7);
      pen.lineStyle(1.05, 0xffffff, 0.72); pen.lineBetween(ax + px, ay + py, bx + px, by + py); pen.lineBetween(ax - px, ay - py, bx - px, by - py);
    }
    function flush() {
      if (!qn) return;
      const t0 = performance.now(); flushes++;
      // one pen per body: gather that body's pieces, draw them in one go
      const done = new Set();
      for (let s = 0; s < qn; s++) {
        const i = queue[s * 5]; if (done.has(i)) continue; done.add(i);
        const I = iceOf(i); if (!I) continue;
        pen.clear(); pen.setScale(GWN.k);
        for (let q = s; q < qn; q++) { const o = q * 5; if (queue[o] !== i) continue; blades(queue[o + 1] * W.cellW, W.sky + queue[o + 2] * W.cellH, queue[o + 3] * W.cellW, W.sky + queue[o + 4] * W.cellH); segs++; }
        try { I.rt.draw(pen, -I.x * GWN.k, -I.y * GWN.k); if (I.rt.render) I.rt.render(); } catch (e) { /* a lost context: drawn again with the next replay */ }
      }
      pen.clear(); qn = 0; lastFlushMs = performance.now() - t0;
    }
    /** Everything drawn again from what is kept (the save, a friend's snapshot) and the lines being skated now. */
    function redraw() {
      for (const I of ices.values()) { try { I.rt.clear(); } catch (e) { /* gone */ } }
      qn = 0; replays++;
      const list = typeof gardenIceLinesAll === 'function' ? gardenIceLinesAll() : [];
      for (const L of list) { const p = L.pts; for (let j = 2; j + 1 < p.length; j += 2) seg(L.body, p[j - 2], p[j - 1], p[j], p[j + 1]); if (qn > GWN.maxSeg - 200) flush(); }
    }
    function clearAll() { for (const I of ices.values()) { try { I.rt.destroy(); } catch (e) { /* gone */ } } ices.clear(); qn = 0; }
    function sync(next) {
      if (dead) return; model = next || model;
      const nextRealm = model && model.visit ? 'visit:' + (model.visit.fid || '') : 'home';
      if (nextRealm !== realm) { realm = nextRealm; clearAll(); gen = -1; }
    }
    function update(time, delta) {
      if (dead) return;
      lines.setVisible(!room); if (room) return;
      const G = typeof gardenIceLinesGen === 'function' ? gardenIceLinesGen() : 0;
      if (G !== gen) { gen = G; if (!bodies().length) clearAll(); else redraw(); }
      flush();
    }
    function setRoom(value) { room = !!value; lines.setVisible(!room); }
    function pauseAmbient() { /* nothing here moves on its own */ }
    function status() { let bytes = 0; for (const I of ices.values()) bytes += I.rt.width * I.rt.height * 4; return { iceTextures: ices.size, bytes, segments: segs, queued: qn, replays, flushes, lastFlushMs: Math.round(lastFlushMs * 100) / 100, gen, realm, room }; }
    function destroy() { if (dead) return; dead = true; clearAll(); pen.destroy(); lines.destroy(); }
    return { sync, update, setRoom, pauseAmbient, destroy, status, seg, redraw };
  }
  return { create };
})();
