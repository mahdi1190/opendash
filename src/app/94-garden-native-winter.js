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
  const GWN = Object.freeze({ k: 1, depth: -9575, maxSeg: 2048 });
  function create(scene, options) {
    const W = GARDEN_WORLD, parent = options.world.rootNode._inner || options.world.root;
    const lines = scene.add.container(0, 0).setDepth(GWN.depth); parent.add(lines); if (options.world.depthChanged) options.world.depthChanged();
    const pen = scene.make.graphics({ add: false });   // (never on the display list: only ever drawn into a texture)
    const ices = new Map(), queue = new Float32Array(GWN.maxSeg * 5);
    let modelAt = 0, snowErr = 0, qn = 0, model = options.model, room = false, dead = false, gen = -1, realm = '', segs = 0, replays = 0, flushes = 0, lastFlushMs = 0;
    function bodies() { return typeof gardenIceBodies === 'function' ? gardenIceBodies() : []; }
    /** The texture of one frozen body (made the first time a line is cut on it). */
    function iceOf(i) {
      let I = ices.get(i); if (I) return I;
      const B = bodies()[i]; if (!B) return null;
      const x = Math.floor(B.x0 * W.cellW) - 8, y = Math.floor(W.sky + B.y0 * W.cellH) - 8, w = Math.ceil((B.x1 - B.x0) * W.cellW) + 16, h = Math.ceil((B.y1 - B.y0) * W.cellH) + 16;
      const rt = scene.add.renderTexture(x, y, Math.max(8, Math.ceil(w * GWN.k)), Math.max(8, Math.ceil(h * GWN.k))).setOrigin(0, 0).setScale(1 / GWN.k);
      try { if (window.Phaser && Phaser.Textures && rt.texture && rt.texture.setFilter) rt.texture.setFilter(Phaser.Textures.FilterMode.LINEAR); } catch (e) { /* the default filter */ }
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
      pen.lineStyle(1, 0x7f9fb2, 0.22); pen.lineBetween(ax + px, ay + py + 0.7, bx + px, by + py + 0.7); pen.lineBetween(ax - px, ay - py + 0.7, bx - px, by - py + 0.7);
      pen.lineStyle(0.95, 0xffffff, 0.66); pen.lineBetween(ax + px, ay + py, bx + px, by + py); pen.lineBetween(ax - px, ay - py, bx - px, by - py);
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
    /* ---------- lying snow: chunks of painted cover near the camera ---------- */
    // a chunk is SNW.cells x SNW.cells cells, painted at SNW.k of world scale on a canvas (a soft field of cover, upscaled smooth, then its
    // sparkle), one chunk a bake slice (gardenBakeRoom), at most SNW.keep kept (the longest unseen let go first)
    const SNW = Object.freeze({ cells: 16, px: 6, k: 0.5, keep: 14, depth: -9588 });
    const cover = scene.add.container(0, 0).setDepth(SNW.depth); parent.add(cover); if (options.world.depthChanged) options.world.depthChanged();
    const chunks = new Map(); let pend = null, snowShown = 0, snowWant = 0, snowKey = '', snowBakes = 0, snowMs = 0, snowGone = 0, serial = 0, trunkSet = null;
    const noise = (x, y, s) => { const h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0, t = Math.imul(h ^ (h >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
    const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = noise(xi, yi, s), b = noise(xi + 1, yi, s), c = noise(xi, yi + 1, s), d = noise(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    /** How much snow a cell takes: 1 open ground (grass, soil, plots, verges), 0.35 a path (trodden), 0.6 under a tree, 0 rock, walls, a
     *  building's ground, beach and water (the ice is its own). Read from the layout's own cells and the painted trunks, any layout. */
    function cellCover(x, y) {
      if (x < 0 || y < 0 || x >= W.cols || y >= W.rows) return 0;
      let c = null; try { c = gardenIslandBaseCell(x + 0.5, y + 0.5); } catch (e) { c = null; }
      if (!c || !c.land || c.ocean || c.freshwater || c.beach || c.solid || c.staticId) return 0;
      if (typeof gardenIceTerrainAt === 'function' && gardenIceTerrainAt(x + 0.5, y + 0.5)) return 0;
      if (c.route || (typeof _plStoneAt === 'function' && _plStoneAt(x + 0.5, y + 0.5))) return 0.35;
      if (trunkSet && trunkSet.has(y * W.cols + x)) return 0.6;
      return 1;
    }
    function trunksNow() {
      const set = new Set();
      try { const T = typeof _gwPaintedTrunks === 'function' ? _gwPaintedTrunks(gardenIslandData()) : []; for (const b of T) { if (b.sp === 'water') continue; const fx = (b.x0 + b.x1) / 2, fy = b.y1; for (let dy = -2; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) { const x = Math.floor(fx) + dx, y = Math.floor(fy) + dy; if (x >= 0 && y >= 0 && x < W.cols && y < W.rows && Math.hypot(x + 0.5 - fx, (y + 0.5 - fy) * 1.4) < 1.6) set.add(y * W.cols + x); } } } catch (e) { /* no trees known yet */ }
      return set;
    }
    /** A chunk's cover in two short slices. First (field): two fields read from the cells and blended between them (each cell's value at
     *  its middle): where snow lies (open ground, plots, verges and paths alike; none on rock, walls, a building's ground, sand or water)
     *  and where it is trodden (the paths and paving), with a little noise for a ragged edge. Lying snow is white, shaded as if lit from
     *  the upper left (the broad noise read as drifts); trodden snow is packed blue-grey with a white berm where it meets the untrodden, a
     *  little thinner so the paving shows through. Then (paint): that field smoothed up to the chunk's size, grass tufts and stones
     *  poking through, wind ripples and sparkle, only where snow lies. Neighbouring chunks read the same cells and noise: no seam. */
    function fieldChunk(cx0, cy0) {
      const N = SNW.cells, P = SNW.px, M = N + 2, mw = M * P, VA = new Float32Array((M + 1) * (M + 1)), VT = new Float32Array((M + 1) * (M + 1)), broad = new Float32Array(mw * mw);
      let lit = 0;
      for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const c = cellCover(cx0 - 1 + i, cy0 - 1 + j), k = j * (M + 1) + i; VA[k] = c > 0 ? (c === 0.6 ? 0.9 : 1) : 0; VT[k] = c === 0.35 ? 1 : 0; lit += VA[k]; }
      if (lit < 0.5) return null;
      for (let py = 0; py < mw; py++) for (let px = 0; px < mw; px++) broad[py * mw + px] = vnoise(((cx0 - 1) * P + px) / 19, ((cy0 - 1) * P + py) / 12, 29);
      const mc = document.createElement('canvas'); mc.width = mw; mc.height = mw;
      const mx = mc.getContext('2d'), img = mx.createImageData(mw, mw), d = img.data, sm = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      let any = 0;
      for (let py = 0; py < mw; py++) for (let px = 0; px < mw; px++) {
        const gx = px / P - 0.5, gy = py / P - 0.5, i = Math.max(0, Math.min(M - 1, Math.floor(gx))), j = Math.max(0, Math.min(M - 1, Math.floor(gy))), fx = Math.max(0, Math.min(1, gx - i)), fy = Math.max(0, Math.min(1, gy - j));
        const k = j * (M + 1) + i, bl = (V) => V[k] + (V[k + 1] - V[k]) * fx + (V[k + M + 1] - V[k]) * fy + (V[k] - V[k + 1] - V[k + M + 1] + V[k + M + 2]) * fx * fy;
        const A = bl(VA); if (A < 0.3) continue;
        const wx = (cx0 - 1) * P + px, wy = (cy0 - 1) * P + py, n1 = vnoise(wx / 3.4, wy / 2.6, 11), n3 = vnoise(wx / 1.7, wy / 1.3, 47);
        const al = sm(0.44, 0.56, A + (n1 - 0.5) * 0.14);
        if (al < 0.01) continue;
        const T = sm(0.36, 0.62, bl(VT) + (n1 - 0.5) * 0.18), berm = T > 0.05 && T < 0.95 ? 1 - Math.abs(T - 0.5) * 2 : 0;
        const bi = py * mw + px, gxN = broad[bi - (px > 0 ? 1 : 0)] - broad[bi + (px < mw - 1 ? 1 : 0)], gyN = broad[bi - (py > 0 ? mw : 0)] - broad[bi + (py < mw - 1 ? mw : 0)];
        const shade = Math.max(0.93, Math.min(1.035, 0.99 + (gxN + gyN) * 1.9 + (n3 - 0.5) * 0.025)), edge = 1 - al;
        // lying: white, bluer at its thin edge; trodden: packed blue-grey with ruts of the finest noise; a berm of white between
        const wr = 246 - edge * 22, wg = 249 - edge * 15, wb = 252 - edge * 6, tr = 158 + n3 * 26, tg = 174 + n3 * 24, tb = 192 + n3 * 18, t = T * (1 - berm * 0.75);
        const o = bi * 4;
        d[o] = Math.min(255, Math.round((wr + (tr - wr) * t) * shade)); d[o + 1] = Math.min(255, Math.round((wg + (tg - wg) * t) * shade)); d[o + 2] = Math.min(255, Math.round((wb + (tb - wb) * t) * (shade * 0.6 + 0.42)));
        d[o + 3] = Math.round(al * (1 - 0.1 * t) * 255);
        any += al;
      }
      if (any < 1) return null;
      mx.putImageData(img, 0, 0);
      mc._d = d; mc._w = mw;   // (kept for the paint: where the open snow is, without reading the canvas back)
      return mc;
    }
    function paintChunk(cx0, cy0, mc) {
      const N = SNW.cells, P = SNW.px, cw = Math.ceil(N * W.cellW * SNW.k), ch = Math.ceil(N * W.cellH * SNW.k), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
      g.drawImage(mc, P, P, N * P, N * P, 0, 0, cw, ch);
      // wind ripples and sparkle, only where snow lies (source-atop keeps the cover's own outline)
      g.globalCompositeOperation = 'source-atop';
      const r = gardenRand('snow-chunk|' + cx0 + ',' + cy0);
      const md = mc._d, mww = mc._w, kx = N * P / cw, ky = N * P / ch, snowAt = (x, y) => { const o = ((P + Math.min(N * P - 1, Math.floor(y * ky))) * mww + P + Math.min(N * P - 1, Math.floor(x * kx))) * 4; return !!md && md[o + 3] > 240 && md[o + 2] > 225 && md[o] > 215; };
      for (let q = 0; q < 70; q++) {   // a tuft of dry grass or a stone poking through: only on the open, untrodden snow
        const x = r() * cw, y = r() * ch; if (!snowAt(x, y)) continue;
        if (q % 7) { const n = 2 + Math.floor(r() * 3); g.strokeStyle = ['rgba(96,92,64,0.75)', 'rgba(120,112,74,0.7)', 'rgba(82,86,60,0.75)'][q % 3]; g.lineWidth = 0.7; g.beginPath(); for (let b = 0; b < n; b++) { const bx = x + (b - n / 2) * 0.9; g.moveTo(bx, y); g.quadraticCurveTo(bx + (r() - 0.5) * 1.2, y - 1.6, bx + (r() - 0.5) * 2, y - 2.6 - r() * 1.6); } g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - 1.4, y - 0.2, 2.8, 0.8); }
        else { g.fillStyle = 'rgba(122,118,108,0.75)'; g.beginPath(); g.ellipse(x, y, 1.3 + r(), 0.8 + r() * 0.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x - 0.3, y - 0.5, 1.1, 0.4, 0, 0, Math.PI * 2); g.fill(); }
      }
      for (let q = 0; q < 22; q++) { const x = r() * cw, y = r() * ch, l = 5 + r() * 14; if (!snowAt(x, y)) continue; g.lineWidth = 1; g.strokeStyle = 'rgba(176,194,214,0.3)'; g.beginPath(); g.moveTo(x, y + 0.6); g.quadraticCurveTo(x + l * 0.5, y - 1, x + l, y + 0.8); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.moveTo(x, y - 0.4); g.quadraticCurveTo(x + l * 0.5, y - 2, x + l, y - 0.2); g.stroke(); }
      for (let q = 0; q < 160; q++) { g.fillStyle = q % 5 ? 'rgba(255,255,255,0.95)' : 'rgba(208,228,248,0.9)'; g.fillRect(Math.floor(r() * cw), Math.floor(r() * ch), 1, 1); }
      g.globalCompositeOperation = 'source-over';
      return cv;
    }
    function viewRect() {
      const cam = scene.cameras.main, zx = cam.zoomX || cam.zoom || 1, zy = cam.zoomY || cam.zoom || 1, w = cam.width / zx, h = cam.height / zy;
      const m = cover.getWorldTransformMatrix(), det = m.a * m.d - m.b * m.c || 1, tx = m.tx == null ? m.e || 0 : m.tx, ty = m.ty == null ? m.f || 0 : m.ty;
      const cx = cam.scrollX + cam.width / 2 - tx, cy = cam.scrollY + cam.height / 2 - ty, lx = (m.d * cx - m.c * cy) / det, ly = (-m.b * cx + m.a * cy) / det;
      return { x: lx - w / 2, y: ly - h / 2, w, h };
    }
    function dropChunk(C) { try { if (C.img) C.img.destroy(); if (C.key && scene.textures.exists(C.key)) scene.textures.remove(C.key); } catch (e) { /* gone */ } }
    function snowClear() { for (const C of chunks.values()) dropChunk(C); chunks.clear(); trunkSet = null; pend = null; }
    function snowUpdate(dt) {
      const sn = model && model.snow, lying = sn ? sn.lying : 0, motion = typeof gardenMotionOn !== 'function' || gardenMotionOn();
      snowWant = lying; snowShown += (snowWant - snowShown) * (motion ? Math.min(1, dt * 1.6) : 1); if (Math.abs(snowWant - snowShown) < 0.004) snowShown = snowWant;
      cover.setVisible(!room && snowShown > 0.01); cover.setAlpha(Math.min(1, snowShown * 1.08));
      if (snowShown <= 0.01) { if (chunks.size && ++snowGone > 600) { snowClear(); snowGone = 0; } return; } snowGone = 0;
      const key = realm + '|' + (model && model.season) + '|' + (typeof gardenIslandData === 'function' ? (gardenIslandData().id || '') : '') + '|' + (typeof _gwTrunkSig === 'function' ? _gwTrunkSig() : '');
      if (key !== snowKey) { snowKey = key; snowClear(); }
      if (room) return;
      const V = viewRect(), cwp = SNW.cells * W.cellW, chp = SNW.cells * W.cellH, mx = cwp * 0.6, my = chp * 0.6;
      const i0 = Math.max(0, Math.floor((V.x - mx) / cwp)), i1 = Math.min(Math.ceil(W.cols / SNW.cells) - 1, Math.floor((V.x + V.w + mx) / cwp));
      const j0 = Math.max(0, Math.floor((V.y - W.sky - my) / chp)), j1 = Math.min(Math.ceil(W.rows / SNW.cells) - 1, Math.floor((V.y + V.h - W.sky + my) / chp));
      const vcx = V.x + V.w / 2, vcy = V.y + V.h / 2; let bi = -1, bj = -1, bd = Infinity;
      serial++;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const C = chunks.get(j * 64 + i); if (C) { C.used = serial; continue; } const d = Math.hypot((i + 0.5) * cwp - vcx, W.sky + (j + 0.5) * chp - vcy); if (d < bd) { bd = d; bi = i; bj = j; } }
      if (bi < 0) return;
      const room0 = typeof gardenBakeRoom === 'function' ? gardenBakeRoom(6) : 6; if (room0 < 3) return;
      const t0 = performance.now();
      if (!trunkSet) trunkSet = trunksNow();
      if (!pend || pend.i !== bi || pend.j !== bj) { pend = { i: bi, j: bj, mc: fieldChunk(bi * SNW.cells, bj * SNW.cells) }; snowMs = performance.now() - t0; if (typeof gardenBakeSpent === 'function') gardenBakeSpent(snowMs); if (pend.mc) return; }
      const mc = pend.mc; pend = null;
      const cv = mc ? paintChunk(bi * SNW.cells, bj * SNW.cells, mc) : null, C = { used: serial, img: null, key: '' };
      if (cv) { C.key = 'gw-snow|' + (++snowBakes) + '|' + bi + ',' + bj; scene.textures.addCanvas(C.key, cv); C.img = scene.add.image(bi * cwp, W.sky + bj * chp, C.key).setOrigin(0, 0).setScale(1 / SNW.k); cover.add(C.img); if (motion) { C.img.setAlpha(0); scene.tweens.add({ targets: C.img, alpha: 1, duration: 420 }); } }
      chunks.set(bj * 64 + bi, C);
      // past the keep, the one unseen longest is let go (a chunk with no snow keeps its empty place: it costs nothing)
      if (chunks.size > SNW.keep) { let far = null, fd = -1; for (const [k, D] of chunks) { if (D === C) continue; const age = serial - D.used; if (age > fd) { fd = age; far = k; } } if (far != null) { dropChunk(chunks.get(far)); chunks.delete(far); } }
      snowMs = performance.now() - t0; if (typeof gardenBakeSpent === 'function') gardenBakeSpent(snowMs);
    }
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
      if (!(modelAt > 0) || time - modelAt > 500) { modelAt = time; try { model = gardenHere() || model; } catch (e) { /* the one we have */ } }   // (the snow on it changes by the minute with no repaint: m.snow is not part of the repaint key)
      try { snowUpdate(Math.min(0.1, Math.max(0, (delta || 0) / 1000))); } catch (e) { if (!snowErr) { snowErr = 1; console.error('[garden winter] snow', e); } }
    }
    function setRoom(value) { room = !!value; lines.setVisible(!room); cover.setVisible(!room && snowShown > 0.01); }
    function pauseAmbient() { /* nothing here moves on its own */ }
    function status() { let bytes = 0; for (const I of ices.values()) bytes += I.rt.width * I.rt.height * 4; let sb = 0; for (const C of chunks.values()) if (C.img) sb += Math.ceil(SNW.cells * W.cellW * SNW.k) * Math.ceil(SNW.cells * W.cellH * SNW.k) * 4; return { iceTextures: ices.size, bytes, segments: segs, queued: qn, replays, flushes, lastFlushMs: Math.round(lastFlushMs * 100) / 100, gen, realm, room, snow: { shown: Math.round(snowShown * 100) / 100, chunks: chunks.size, bytes: sb, bakes: snowBakes, lastMs: Math.round(snowMs * 100) / 100 } }; }
    function destroy() { if (dead) return; dead = true; clearAll(); snowClear(); pen.destroy(); lines.destroy(); cover.destroy(); }
    return { sync, update, setRoom, pauseAmbient, destroy, status, seg, redraw };
  }
  return { create };
})();
