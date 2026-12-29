/* ============================================================
   PHASE 1: THE VALE MUSEUM'S ROOMS, PAINTED, AND EVERYTHING IN THEM. The rules and the play are in 94-garden-p1pockets-2museum.js;
   this file draws: each room's picture (GRA_ROOMS, baked in slices across frames by 94-garden-native-roomart-0kit.js, the last few
   kept), and the exhibits as Phaser images over it, each a texture made once from the thing's own drawing (the catalogue's fish and
   bugs, the bones, the curios, the tide's finds, the polished stones), one image load a task, kept in a bounded cache.

   The rooms are painted in the opening scenes' hand: soft light from one side, no outlines, every case standing on the floor or hung
   on the wall with its contact shadow. Fish swim the long tank (a sum a frame, nothing made), butterflies loop under the glass (ten at
   most in the air), moths glow on the lit sheet, bones lie on their plinths until a skeleton is whole and stands up.

     p1muPaintKey(R)            the picture this room wants now (its id and the light outside), registered under its own key
     _p1muSync(R, S, first)     the exhibits as they are (yours, or your friend's copy): made, moved or put away, only when it changed
     p1muFrame(R, S, dt)        what moves                    p1muClear(R, S)   everything put away (leaving the room)
     p1muWarm(R)                its exhibits' pictures asked for ahead, while the iris closes
     p1muKick / p1muFanfare / p1muDust                          a read plaque's little wobble, a full room's paper stars, a skeleton's dust
     p1TexSvg(scene, key, svg, w, h, o, cb)                     an SVG drawing as a texture (o.sil: a flat silhouette of that colour)
   Speed: no frame work but a few sums and setPosition calls; textures 2x, about 30 a room, at most P1TX.max kept (oldest unused go).
   ============================================================ */
const P1TX = Object.freeze({ max: 220, K: 2 });
const _p1tx = { pend: new Map(), keys: [], use: new Set(), paintQ: new Map(), pumping: false, keyRows: [] };

/* ---------- textures: an SVG drawing or a painting, made once ---------- */
function _p1SvgSized(svg, w, h) {
  let s = String(svg || '').trim();
  if (!/^<svg\b/.test(s)) s = `<svg viewBox="0 0 ${w} ${h}">${s}</svg>`;
  return s.replace(/^<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height|class|style|aria-hidden|focusable|preserveAspectRatio|xmlns)="[^"]*"/g, '') + ` xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet">`);
}
function _p1SvgAspect(svg) { const m = /viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(String(svg || '')); return m && Number(m[4]) > 0 ? Number(m[3]) / Number(m[4]) : 1; }
function _p1TexTrim(scene) {
  while (_p1tx.keys.length > P1TX.max) {
    const i = _p1tx.keys.findIndex(k => !_p1tx.use.has(k)); if (i < 0) break;
    const [k] = _p1tx.keys.splice(i, 1); try { if (scene.textures.exists(k)) scene.textures.remove(k); } catch (e) { /* gone */ }
  }
}
/** The texture for an SVG drawing, w x h room px (made at 2x). Returns the key when it is ready, else null (cb runs when it is). */
function p1TexSvg(scene, key, svg, w, h, o, cb) {
  if (!scene || !svg) return null;
  if (scene.textures.exists(key)) return key;
  const P = _p1tx.pend.get(key); if (P) { if (cb) P.push(cb); return null; }
  const list = cb ? [cb] : []; _p1tx.pend.set(key, list);
  const img = new Image(), done = ok => { _p1tx.pend.delete(key); if (ok) for (const f of list) { try { f(key); } catch (e) { _p1Err('tex cb', e); } } };
  img.onload = () => {
    try {
      if (!scene.textures.exists(key)) {
        const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w * P1TX.K)); c.height = Math.max(2, Math.ceil(h * P1TX.K));
        const cx = c.getContext('2d'); cx.drawImage(img, 0, 0, c.width, c.height);
        if (o && o.sil) { cx.globalCompositeOperation = 'source-in'; cx.fillStyle = o.sil; cx.fillRect(0, 0, c.width, c.height); }
        scene.textures.addCanvas(key, c); _p1tx.keys.push(key); _p1TexTrim(scene);
      }
      done(true);
    } catch (e) { done(false); }
  };
  img.onerror = () => done(false);
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(_p1SvgSized(svg, w, h));
  return null;
}
/** A small painting (the room kit's hand) as a texture: box x0, y0, w, h in room px; painted one to a task. */
function p1TexPaint(scene, key, x0, y0, w, h, paint, cb) {
  if (!scene) return null;
  if (scene.textures.exists(key)) return key;
  const J = _p1tx.paintQ.get(key); if (J) { if (cb) J.cbs.push(cb); return null; }
  _p1tx.paintQ.set(key, { x0, y0, w, h, paint, cbs: cb ? [cb] : [], scene });
  if (!_p1tx.pumping) { _p1tx.pumping = true; setTimeout(_p1TexPump, 0); }
  return null;
}
function _p1TexPump() {
  if (!_p1tx.paintQ.size) { _p1tx.pumping = false; return; }
  const [key, J] = _p1tx.paintQ.entries().next().value; _p1tx.paintQ.delete(key);
  try {
    if (!J.scene.textures.exists(key) && window.GardenRoomArt) {
      const K = P1TX.K, c = document.createElement('canvas'); c.width = Math.ceil(J.w * K); c.height = Math.ceil(J.h * K);
      const cx = c.getContext('2d', { willReadFrequently: true }); cx.setTransform(K, 0, 0, K, -J.x0 * K, -J.y0 * K);
      J.paint(GardenRoomArt.kit(cx, 'p1piece|' + key), cx); cx.getImageData(0, 0, 1, 1);
      J.scene.textures.addCanvas(key, c); _p1tx.keys.push(key); _p1TexTrim(J.scene);
    }
    for (const f of J.cbs) { try { f(key); } catch (e) { _p1Err('paint cb', e); } }
  } catch (e) { _p1Err('paint ' + key, e); }
  if (_p1tx.paintQ.size) setTimeout(_p1TexPump, 0); else _p1tx.pumping = false;
}

/* ---------- each room's look ---------- */
const P1MU_LOOK = Object.freeze({
  hall: Object.freeze({ wall: '#e8dcc2', wall2: '#cbb894', pan: '#6e4a2e', trim: '#d8c49a', floor: 'chequer', f1: '#ece4d2', f2: '#3c3834', glow: '#fff0d4' }),
  tank: Object.freeze({ wall: '#406c72', wall2: '#2c5056', pan: '#4a3424', trim: '#a8c4c0', floor: 'flags', f1: '#7c786e', glow: '#d0f0ff' }),
  glass: Object.freeze({ wall: '#cfe6dc', wall2: '#a8cabc', pan: '#a85a3c', trim: '#f4f4ec', floor: 'tiles', f1: '#b8684a', glow: '#fffbe8' }),
  terr: Object.freeze({ wall: '#7e6e4a', wall2: '#5c4e32', pan: '#4a3420', trim: '#c8b480', floor: 'boards', f1: '#8a6a44', glow: '#ffe8c0' }),
  moth: Object.freeze({ wall: '#222a44', wall2: '#151a2c', pan: '#2e2418', trim: '#5a6488', floor: 'boards', f1: '#3e3428', glow: '#ffd890' }),
  stone: Object.freeze({ wall: '#b6aea0', wall2: '#958c7c', pan: '#6e665a', trim: '#d8d0c0', floor: 'flags', f1: '#8c867a', glow: '#fff4e0' }),
  frame: Object.freeze({ wall: '#702e36', wall2: '#521e26', pan: '#4a2a1a', trim: '#d8b45a', floor: 'parquet', f1: '#7c4c2c', glow: '#ffe0a8' }),
  shell: Object.freeze({ wall: '#527494', wall2: '#3a5874', pan: '#e2d8c4', trim: '#f0e8d8', floor: 'boards', f1: '#b8a084', glow: '#e8f6ff' }),
  shore: Object.freeze({ wall: '#8c9ea6', wall2: '#6e8088', pan: '#5a4a3a', trim: '#e0dcd0', floor: 'boards', f1: '#a89070', glow: '#f4f8ff' }),
});
const P1MU_WATER = Object.freeze({ cold: ['#a8d4e4', '#4a7c98', '#2a4a62'], peat: ['#b4c086', '#5a6a32', '#34401c'], green: ['#96ceb8', '#3a7a64', '#1e4a3c'], sea: ['#84c8cc', '#2a6a80', '#123c50'] });
function _p1muBand() { let t = 'day'; try { t = gardenHere().tod || 'day'; } catch (e) { t = 'day'; } return t === 'night' ? 'night' : t === 'dusk' || t === 'dawn' ? 'eve' : 'day'; }
function _p1muLookOf(id) { const G = typeof _p1muRoom === 'function' ? _p1muRoom(id) : null; return G ? P1MU_LOOK[G.kind] || P1MU_LOOK.hall : P1MU_LOOK.hall; }
/** The picture this room wants now, registered under its own key (the last eight kept; the kit keeps the last three baked). */
function p1muPaintKey(R) {
  const band = _p1muBand(), key = 'p1mu|' + R.id + '|' + band;
  if (typeof GRA_ROOMS !== 'undefined' && !GRA_ROOMS[key]) {
    GRA_ROOMS[key] = _p1muSpec(R, band); _p1tx.keyRows.push(key);
    while (_p1tx.keyRows.length > 8) { const old = _p1tx.keyRows.shift(); if (old !== key) delete GRA_ROOMS[old]; }
  }
  return key;
}
function _p1muSpec(R, band) {
  const G = R.G, L = P1MU_LOOK[G.kind] || P1MU_LOOK.hall, night = band === 'night', eve = band === 'eve', lay = p1muLayout(R);
  const amb = G.kind === 'moth' ? .34 : night ? .46 : eve ? .56 : .66;
  const lights = [{ x: 480, y: 40, radius: 560, color: night ? '#c8d4ff' : eve ? '#ffd8a8' : L.glow, intensity: night ? .3 : .55 }];
  const fx = { motes: [{ x0: 160, x1: 800, y0: 60, y1: 380, n: night ? 6 : 14, c: '#fff2d0', a: .4 }] };
  if (G.kind === 'tank' && lay.tank) { const T = lay.tank; lights.push({ x: 480, y: T.y0 + 10, radius: 420, color: '#c8f0ff', intensity: .5, height: 60 }); fx.motes.push({ x0: T.x0 + 30, x1: T.x1 - 30, y0: T.y0 + 20, y1: T.y1 - 20, n: 18, c: '#e8fbff', a: .55, rise: 22, s: .8 }); fx.glints = [{ x0: T.x0 + 20, x1: T.x1 - 20, y0: T.y0 + 8, y1: T.y0 + 60, n: 10, c: '#ffffff', a: .5 }]; }
  if (G.kind === 'moth' && lay.sheet) { lights.push({ x: 480, y: 170, radius: 250, color: '#ffd890', intensity: .42, height: 80, flicker: true }); fx.flicker = [{ x: 480, y: 140, r: 60, c: '#ffc070', a: .2, amt: .2 }]; fx.motes = [{ x0: 260, x1: 700, y0: 90, y1: 330, n: 10, c: '#fff0c0', a: .5 }]; }
  if (G.kind === 'glass') { fx.motes = [{ x0: 120, x1: 840, y0: 60, y1: 300, n: 16, c: '#fffbe0', a: .45 }]; }
  if (G.kind === 'shell' && lay.window) lights.push({ x: 480, y: 150, radius: 260, color: '#d8f0ff', intensity: .22, height: 120 });
  if (G.kind === 'frame') for (const x of [300, 480, 660]) lights.push({ x, y: 150, radius: 200, color: '#ffe0a8', intensity: .3, height: 40 });
  return { plate: L.wall2, ambient: amb, lights, fx, *paint(T) { yield* _p1muPaint(T, R, G, L, lay, band); } };
}

/* ---------- the painting ---------- */
function* _p1muPaint(T, R, G, L, lay, band) {
  const night = band === 'night', eve = band === 'eve';
  // the wall: plaster (or stone, or glass), lit from above, the cornice and the ceiling's shadow
  if (G.kind === 'stone') { T.stones(0, 0, 960, 396, { base: L.wall, h: 36, w: 74, var: .2 }); T.rect(0, 0, 960, 396, T.lin(0, 0, 0, 396, [[0, '#000', .34], [.22, '#000', .05], [1, '#000', .12]])); }
  else if (G.kind === 'shore') { T.planksV(0, 0, 960, 396, { base: L.wall, w: 40, wMax: 58, var: .18, grainA: .3, gap: .3 }); T.rect(0, 0, 960, 396, T.lin(0, 0, 0, 396, [[0, '#000', .3], [.3, '#000', .04], [1, '#000', .12]])); }
  else if (G.kind === 'glass') yield* _p1muGlassWall(T, L, band);
  else { T.plaster(0, 0, 960, 396, L.wall, { var: .14, damp: 40 }); T.rect(0, 0, 960, 396, T.lin(0, 0, 0, 396, [[0, '#000', .3], [.2, '#000', .06], [.62, '#000', 0], [1, '#000', .12]])); }
  if (G.kind !== 'glass') _p1muCornice(T, L);
  yield;
  // the floor
  if (L.floor === 'chequer') _p1muChequer(T, L.f1, L.f2);
  else if (L.floor === 'tiles') _p1muTiles(T, L.f1);
  else if (L.floor === 'flags') T.flags(396, 600, { base: L.f1, h: 15, w: 130, var: .2 });
  else T.floorBoards(396, 600, { base: L.f1, n: L.floor === 'parquet' ? 26 : 16, var: .22, wear: [480, 520, 320, 46] });
  T.rect(0, 396, 960, 204, T.lin(0, 396, 0, 600, [[0, '#000', .2], [.3, '#000', 0], [1, '#000', .18]]));
  yield;
  // the panelling under the dado (not in the glasshouse: its brick plinth is the bed's front)
  if (G.kind !== 'glass' && G.kind !== 'stone' && G.kind !== 'shore') _p1muWainscot(T, L, 300, 396);
  else if (G.kind === 'stone' || G.kind === 'shore') { T.rect(0, 380, 960, 16, T.shade(L.pan, -.25)); T.rect(0, 380, 960, 2, T.shade(L.pan, .25), .6); }
  T.skirt(396, .42);
  yield;
  // the doors: the way out (or back) on the left, the way on at the right
  _p1muDoor(T, L, G, P1MU.door, G.kind === 'hall' ? 'front' : 'back', band);
  if (G.next) _p1muDoor(T, L, G, P1MU.way, 'on', band);
  yield;
  // the room itself
  if (G.kind === 'hall') yield* _p1muPaintHall(T, R, G, L, band);
  else if (G.kind === 'tank') yield* _p1muPaintTank(T, G, L, lay, band);
  else if (G.kind === 'glass') yield* _p1muPaintBeds(T, G, L, lay, band);
  else if (G.kind === 'terr') yield* _p1muPaintShelves(T, G, L, lay);
  else if (G.kind === 'moth') yield* _p1muPaintSheet(T, G, L, lay);
  else if (G.kind === 'stone') yield* _p1muPaintPlinths(T, G, L, lay);
  else if (G.kind === 'frame') yield* _p1muPaintWallCase(T, G, L, lay);
  else if (G.kind === 'shell') yield* _p1muPaintDrawers(T, G, L, lay, band);
  else if (G.kind === 'shore') yield* _p1muPaintShore(T, G, L, lay);
  // the room's name over the way in, on a brass plate (not in the hall: its name is over its arches)
  if (G.kind !== 'hall') _p1muSign(T, 480, 20, G.name, { w: Math.min(560, 70 + G.name.length * 8.2) });
  if (night && G.kind !== 'moth') T.rect(0, 0, 960, 600, '#0a0c1e', .22);
  else if (eve) T.rect(0, 0, 960, 600, '#3a1e10', .06);
  T.finish({ vignette: G.kind === 'moth' ? .62 : .38, dabs: 360 });
}
function _p1muCornice(T, L) {
  const c = L.trim || L.wall;
  T.rect(0, 0, 960, 30, T.lin(0, 0, 0, 30, [[0, T.shade(L.wall2, -.6)], [1, T.shade(L.wall2, -.35)]]));
  T.rect(0, 30, 960, 12, T.shade(c, .08)); T.rect(0, 30, 960, 2, T.shade(c, .4), .7);
  for (let x = 2; x < 960; x += 15) T.rect(x, 33, 9, 7, T.shade(c, -.18));
  T.rect(0, 42, 960, 5, T.shade(c, -.32)); T.rect(0, 47, 960, 7, T.shade(c, .18)); T.rect(0, 54, 960, 4, '#000', .2);
  T.rect(0, 96, 960, 4, T.shade(c, -.1), .7); T.rect(0, 96, 960, 1.5, T.shade(c, .4), .6);   // the picture rail
}
function _p1muWainscot(T, L, y0, y1) {
  T.rect(0, y0, 960, y1 - y0, T.lin(0, y0, 0, y1, [[0, T.shade(L.pan, .12)], [1, T.shade(L.pan, -.22)]]));
  T.grain(0, y0, 960, y1 - y0, T.shade(L.pan, -.42), .22, false, 6);
  for (let x = 12; x < 960; x += 94) {
    T.rrect(x, y0 + 14, 80, y1 - y0 - 34, 3, T.shade(L.pan, -.08));
    T.rect(x, y0 + 14, 80, 2, T.shade(L.pan, .32), .6); T.rect(x, y0 + 14, 2, y1 - y0 - 34, T.shade(L.pan, .26), .5);
    T.rect(x, y1 - 22, 80, 2, '#000', .28); T.rect(x + 78, y0 + 14, 2, y1 - y0 - 34, '#000', .22);
  }
  T.rect(0, y0 - 7, 960, 9, T.shade(L.pan, .22)); T.rect(0, y0 - 7, 960, 2, T.shade(L.pan, .5), .6); T.rect(0, y0 + 2, 960, 3, '#000', .3);   // the dado rail
  T.rect(0, y1 - 16, 960, 16, T.shade(L.pan, -.32)); T.rect(0, y1 - 16, 960, 2, T.shade(L.pan, .22), .6);   // the skirting
}
function _p1muChequer(T, a, b) {
  const y0 = 396, y1 = 600, vx = 480, spread = 2.3, cols = 16;
  T.rect(0, y0, 960, y1 - y0, b);
  let y = y0, h = 13, row = 0;
  const xAt = (X, yy) => { const k = 1 / spread + (1 - 1 / spread) * (yy - y0) / (y1 - y0); return vx + (X - vx) * k; };
  while (y < y1) {
    const yb = Math.min(y1, y + h);
    for (let i = -6; i < cols + 6; i++) {
      if ((i + row) % 2) continue;
      const Xa = -240 + i * 90, Xb = Xa + 90, c = T.shade(a, (T.r() - .5) * .08);
      T.poly([[xAt(Xa, y), y], [xAt(Xb, y), y], [xAt(Xb, yb), yb], [xAt(Xa, yb), yb]], c);
      if (T.r() < .3) T.ell((xAt(Xa, y) + xAt(Xb, yb)) / 2, (y + yb) / 2, 14, 2, T.shade(c, -.12), .3);
    }
    y = yb; h *= 1.17; row++;
  }
  T.rect(0, y0, 960, y1 - y0, T.lin(0, y0, 0, y1, [[0, '#000', .25], [.45, '#000', .04], [1, '#000', .1]]));
  T.soft(480, 500, 360, 60, .14, '#fff6e0');   // (polished: the skylight's pool on the marble)
}
function _p1muTiles(T, base) {
  const y0 = 396, y1 = 600, vx = 480, spread = 2.2;
  T.rect(0, y0, 960, y1 - y0, T.shade(base, -.35));
  let y = y0, h = 11;
  const xAt = (X, yy) => { const k = 1 / spread + (1 - 1 / spread) * (yy - y0) / (y1 - y0); return vx + (X - vx) * k; };
  while (y < y1) { const yb = Math.min(y1, y + h); for (let i = -6; i < 24; i++) { const Xa = -240 + i * 64, c = T.shade(base, (T.r() - .5) * .24); T.poly([[xAt(Xa + 1.5, y) , y + 1], [xAt(Xa + 62.5, y), y + 1], [xAt(Xa + 62.5, yb), yb - 1], [xAt(Xa + 1.5, yb), yb - 1]], c); } y = yb; h *= 1.16; }
  T.rect(0, y0, 960, y1 - y0, T.lin(0, y0, 0, y1, [[0, '#000', .22], [.5, '#000', .02], [1, '#000', .12]]));
}
/** A doorway in its architrave. kind 'front': the museum's own front doors, the day outside in the fanlight; 'back' / 'on': an open
 *  arch onto the next room, its own colour beyond and a glow on its floor. */
function _p1muDoor(T, L, G, D, kind, band) {
  const x0 = D.x0, x1 = D.x1, y0 = D.y0, y1 = D.y1, mx = (x0 + x1) / 2, w = x1 - x0, top = y0 + w * .46;
  const arch = `M${x0} ${y1}V${top}Q${x0} ${y0} ${mx} ${y0}Q${x1} ${y0} ${x1} ${top}V${y1}Z`;
  const trim = T.shade(L.trim || L.pan, -.08);
  T.soft(mx, y1 + 2, w * .7, 7, .4);
  T.fill(`M${x0 - 12} ${y1}V${top}Q${x0 - 12} ${y0 - 14} ${mx} ${y0 - 14}Q${x1 + 12} ${y0 - 14} ${x1 + 12} ${top}V${y1}Z`, trim);
  T.stroke(`M${x0 - 12} ${y1}V${top}Q${x0 - 12} ${y0 - 14} ${mx} ${y0 - 14}Q${x1 + 12} ${y0 - 14} ${x1 + 12} ${top}`, T.shade(trim, .3), 2, .6);
  T.rrect(mx - 9, y0 - 18, 18, 16, 2, T.shade(trim, .14)); T.rect(mx - 7, y0 - 16, 14, 2, '#fff', .3);   // keystone
  if (kind === 'front') {
    const sky = band === 'night' ? ['#1c2648', '#2e3a62'] : band === 'eve' ? ['#f0b070', '#e88a5a'] : ['#cfe6f4', '#f4f0e0'];
    T.fill(arch, T.shade(L.pan, -.35));
    T.clip(arch, () => {
      T.rect(x0, y0, w, top - y0 + 8, T.lin(0, y0, 0, top + 8, [[0, sky[0]], [1, sky[1]]]));
      for (let i = 1; i < 5; i++) T.stroke(`M${mx} ${top + 6}L${mx + Math.cos(Math.PI + i * Math.PI / 5) * w} ${top + 6 + Math.sin(Math.PI + i * Math.PI / 5) * w}`, T.shade(L.pan, -.2), 2);
      T.rect(x0, top + 6, w, 4, T.shade(L.pan, -.1));
      for (const [a, b] of [[x0 + 2, mx - 1], [mx + 1, x1 - 2]]) {
        T.rect(a, top + 10, b - a, y1 - top - 10, T.lin(a, 0, b, 0, [[0, T.shade(L.pan, .1)], [1, T.shade(L.pan, -.25)]]));
        T.grain(a, top + 10, b - a, y1 - top - 10, T.shade(L.pan, -.45), .3, true, 4);
        for (const [py, ph] of [[top + 18, 44], [top + 72, y1 - top - 92]]) { T.rrect(a + 6, py, b - a - 12, ph, 2, T.shade(L.pan, -.12)); T.rect(a + 6, py, b - a - 12, 1.6, T.shade(L.pan, .3), .55); }
      }
      T.ell(mx - 8, top + 64, 2.6, 2.6, '#d8b45a'); T.ell(mx + 8, top + 64, 2.6, 2.6, '#d8b45a');
      T.rect(mx - 1, top + 10, 2, y1 - top - 10, '#000', .35);
      T.glow(mx, top - 10, 60, sky[1], band === 'night' ? .1 : .3);
    });
  } else {
    const beyond = kind === 'on' && G.next ? _p1muLookOf(G.next) : kind === 'back' && G.prev ? _p1muLookOf(G.prev) : L;
    T.fill(arch, T.shade(beyond.wall2, -.42));
    T.clip(arch, () => {
      T.rect(x0, y0, w, y1 - y0, T.lin(0, y0, 0, y1, [[0, T.shade(beyond.wall, -.5)], [.7, T.shade(beyond.wall, -.2)], [1, T.shade(beyond.wall, -.4)]]));
      T.poly([[x0, y1], [x1, y1], [x1 - 10, y1 - 34], [x0 + 10, y1 - 34]], T.shade(beyond.f1 || '#6a5a48', -.15));
      T.glow(mx, y1 - 60, 70, beyond.glow || '#fff0d0', .32);
      T.rect(x0, y0, 10, y1 - y0, '#000', .25); T.rect(x1 - 10, y0, 10, y1 - y0, '#000', .25);
    });
  }
}
/** A brass plate with engraved words. */
function _p1muSign(T, x, y, text, o) {
  o = o || {}; const w = o.w || 120, h = o.h || 22, cx = T.cx;
  T.soft(x, y + h + 3, w * .5, 4, .3);
  T.rrect(x - w / 2, y, w, h, 3, T.lin(x - w / 2, y, x + w / 2, y + h, [[0, '#f4dc94'], [.4, '#c8963e'], [.75, '#8a5e22'], [1, '#d8a85a']]));
  T.rrect(x - w / 2 + 3, y + 3, w - 6, h - 6, 2, '#b8863a', .35); T.rect(x - w / 2 + 4, y + 2, w - 8, 1.4, '#fff4c8', .55);
  for (const sx of [x - w / 2 + 6, x + w / 2 - 6]) T.ell(sx, y + h / 2, 1.6, 1.6, '#6a4416');
  cx.save(); cx.fillStyle = '#4a2c0e'; cx.font = `700 ${o.size || 12}px Georgia, 'Times New Roman', serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(text), x, y + h / 2 + .5, w - 18); cx.restore();
}

/* the hall: pilasters and the wings' arches, the skylight, the front desk, the board, a bench, a palm by the door */
function* _p1muPaintHall(T, R, G, L, band) {
  const A = P1MU.arch, arches = _p1muArches();
  // the skylight: a lantern light in the ceiling, its light coming down the wall
  const sky = band === 'night' ? '#2a3660' : band === 'eve' ? '#f4c890' : '#eef6fc';
  T.rect(300, 0, 360, 28, T.lin(0, 0, 0, 28, [[0, sky], [1, T.shade(sky, -.2)]])); for (let x = 300; x <= 660; x += 40) T.rect(x - 1.5, 0, 3, 28, '#5a4a38', .8);
  T.rect(292, 26, 376, 6, '#6a5640');
  if (band !== 'night') T.shaft([[310, 32], [650, 32], [760, 396], [200, 396]], band === 'eve' ? '#ffd8a0' : '#fff8e0', .22, 32, 396);
  yield;
  // pilasters between the arches, fluted, with their capitals
  const xs = [A.x0]; for (let i = 1; i < arches.length; i++) xs.push((arches[i - 1].x1 + arches[i].x0) / 2); xs.push(A.x1);
  for (const x of xs) {
    T.soft(x, 398, 16, 4, .35);
    T.rect(x - 9, 74, 18, 322, T.lin(x - 9, 0, x + 9, 0, [[0, T.shade(L.trim, .22)], [.5, L.trim], [1, T.shade(L.trim, -.25)]]));
    for (let k = -1; k <= 1; k++) T.rect(x + k * 5 - .8, 92, 1.6, 270, T.shade(L.trim, -.3), .5);
    T.rect(x - 13, 66, 26, 10, T.shade(L.trim, .12)); T.rect(x - 15, 62, 30, 5, T.shade(L.trim, .3)); T.rect(x - 13, 372, 26, 12, T.shade(L.trim, -.05)); T.rect(x - 15, 384, 30, 12, T.shade(L.trim, -.15));
  }
  yield;
  // the arches, each with a glimpse of its wing and the wing's name over it
  for (const a of arches) {
    const x0 = a.x0, x1 = a.x1, mx = a.x, top = A.top, y1 = 396, w = x1 - x0, spring = top + w * .5, look = _p1muLookOf(a.room);
    const path = `M${x0} ${y1}V${spring}Q${x0} ${top} ${mx} ${top}Q${x1} ${top} ${x1} ${spring}V${y1}Z`;
    T.fill(`M${x0 - 8} ${y1}V${spring}Q${x0 - 8} ${top - 9} ${mx} ${top - 9}Q${x1 + 8} ${top - 9} ${x1 + 8} ${spring}V${y1}Z`, T.shade(L.trim, -.12));
    T.fill(path, T.shade(look.wall2, -.45));
    T.clip(path, () => {
      T.rect(x0, top, w, y1 - top, T.lin(0, top, 0, y1, [[0, T.shade(look.wall, -.42)], [.7, T.shade(look.wall, -.1)], [1, T.shade(look.wall, -.3)]]));
      // a glimpse of what is in there
      const k = a.W.id;
      if (k === 'f') { T.rect(x0 + 10, 300, w - 20, 50, T.lin(0, 300, 0, 350, [[0, '#7ac0c8'], [1, '#2a6a80']])); T.rect(x0 + 8, 296, w - 16, 4, '#3a3a3e'); T.rect(x0 + 8, 350, w - 16, 26, '#4a3424'); T.ell(mx - 10, 322, 8, 3, '#e8a040', .8); T.ell(mx + 16, 312, 6, 2.4, '#d8d8c8', .7); }
      else if (k === 'b') { for (let i = 0; i < 7; i++) T.blob(x0 + 10 + i * 14, 330 - (i % 3) * 8, 14, 22, T.pick(['#4a8a4a', '#6aa058', '#3a7a3a']), .9, 7, .4); for (let i = 0; i < 5; i++) T.ell(x0 + 18 + i * 18, 312 - (i % 2) * 10, 3.4, 3.4, T.pick(['#e85a7a', '#f4d050', '#c870e0']), .9); T.rect(x0, 352, w, 44, '#8a4a32'); }
      else if (k === 'o') { T.rect(mx - 30, 336, 60, 40, '#a8a090'); T.stroke(`M${mx - 20} 330q14 -24 30 -10q8 8 -4 14`, '#ece4d0', 4); }
      else if (k === 'c') { for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { T.rect(x0 + 16 + c * 24, 290 + r * 34, 18, 26, '#2a1410'); T.ell(x0 + 25 + c * 24, 306 + r * 34, 5, 5, T.pick(['#d8b45a', '#9ac0e0', '#c86a4a']), .8); } }
      else { for (let r = 0; r < 2; r++) T.rect(x0 + 12, 310 + r * 28, w - 24, 22, '#e2d8c4'); for (let i = 0; i < 6; i++) T.ell(x0 + 20 + i * 12, 318 + (i % 2) * 28, 4, 3, T.pick(['#f0c8c0', '#e8dcc4', '#8ac4a0']), .9); }
      T.glow(mx, 360, 60, look.glow, .25);
      T.rect(x0, top, 8, y1 - top, '#000', .3); T.rect(x1 - 8, top, 8, y1 - top, '#000', .3);
    });
    T.stroke(`M${x0 - 8} ${spring}Q${x0 - 8} ${top - 9} ${mx} ${top - 9}Q${x1 + 8} ${top - 9} ${x1 + 8} ${spring}`, T.shade(L.trim, .35), 2, .7);
    T.rrect(mx - 8, top - 14, 16, 16, 2, T.shade(L.trim, .15));
    // the wing's name, gilded, on the wall over the arch
    const cx = T.cx; cx.save(); cx.font = "700 11px Georgia, 'Times New Roman', serif"; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const nm = (a.W.short || a.W.name.replace(/^The /, '')).toUpperCase(), fit = w + 6; cx.fillStyle = 'rgba(60,40,10,.35)'; cx.fillText(nm, mx + 1, top - 36, fit); cx.fillStyle = '#b8882e'; cx.fillText(nm, mx, top - 37, fit); cx.restore();   // (no wider than its own arch: two names never meet)
    T.rect(mx - 26, top - 26, 52, 1.4, '#b8882e', .6);
  }
  yield;
  // a potted palm by the way in (in the bay between the door and the first pilaster)
  { const x = 154, y = 404; T.soft(x, y, 22, 5, .45); T.fill(`M${x - 18} ${y}L${x - 22} ${y - 34}H${x + 22}L${x + 18} ${y}Z`, T.lin(x - 22, 0, x + 22, 0, [[0, '#c87a4a'], [.5, '#a85a34'], [1, '#6a3a20']])); T.rect(x - 24, y - 38, 48, 6, '#b8683e');
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .06, l = 52 + (i % 3) * 12, ex = x + Math.cos(a) * l, ey = y - 40 + Math.sin(a) * l * .95;   /* (a narrow palm: it stays in its bay, clear of the door and the first pilaster) */ T.stroke(`M${x} ${y - 40}Q${(x + ex) / 2} ${ey - 20} ${ex} ${ey}`, '#3a6a2e', 3); for (let k = 1; k < 7; k++) { const t = k / 7, px = x + (ex - x) * t, py = y - 40 + (ey - y + 40) * t - Math.sin(t * Math.PI) * 18; T.ell(px - 5, py + 3, 6, 2.2, T.pick(['#4a8a3a', '#5a9a44', '#3a7a30']), .95, a - .5); T.ell(px + 5, py + 3, 6, 2.2, T.pick(['#4a8a3a', '#6aaa50']), .95, a + .5); } } }
  yield;
  // the front desk by the way in: a mahogany counter, its bell, a ledger and the keepers' booklets
  { const D = P1MU.desk, x0 = D.x - D.w / 2, x1 = D.x + D.w / 2, top = D.y - 70, y = D.y;
    T.soft(D.x, y + 2, D.w * .6, 9, .5);
    T.rect(x0, top + 10, D.w, y - top - 10, T.lin(0, top + 10, 0, y, [[0, '#7a3a22'], [1, '#4a2014']])); T.grain(x0, top + 10, D.w, y - top - 10, '#2a1008', .3, false, 5);
    for (const px of [x0 + 10, D.x - 22, D.x + 26]) { T.rrect(px, top + 22, 34, y - top - 34, 3, '#6a3220'); T.rect(px, top + 22, 34, 1.6, '#a8603a', .6); }
    T.rrect(x0 - 6, top, D.w + 12, 12, 3, T.lin(0, top, 0, top + 12, [[0, '#a8583a'], [1, '#5a2814']])); T.rect(x0 - 4, top + 1, D.w + 8, 2, '#d8906a', .5);
    T.ell(x0 + 24, top - 2, 10, 3, '#3a2010', .4); T.fill(`M${x0 + 16} ${top - 2}Q${x0 + 24} ${top - 18} ${x0 + 32} ${top - 2}Z`, T.lin(x0 + 16, 0, x0 + 32, 0, [[0, '#f4d890'], [.5, '#c89a3e'], [1, '#8a6020']])); T.ell(x0 + 24, top - 19, 2, 2, '#d8b45a');
    T.rrect(D.x - 18, top - 6, 40, 7, 1.5, '#e8dcc4'); T.rect(D.x - 18, top - 6, 40, 2, '#b84a3a'); T.stroke(`M${D.x + 2} ${top - 6}V${top + 1}`, '#a89878', 1);
    for (let i = 0; i < 4; i++) T.rrect(x1 - 36 + i * 2, top - 4 - i * 3.4, 24, 3.6, 1, T.pick(['#5a7a9a', '#a8603a', '#6a8a4a', '#c8a04a']));
    T.rrect(D.x - 48, top + 28, 96, 18, 2, '#f0e6cc'); T.rect(D.x - 48, top + 28, 96, 2, '#a8603a'); const cx = T.cx; cx.save(); cx.fillStyle = '#4a2c0e'; cx.font = "italic 9.5px Georgia, serif"; cx.textAlign = 'center'; cx.fillText('New for the museum?', D.x, top + 41, 88); cx.restore(); }
  yield;
  // the milestone board on its easel, and a long bench
  { const B = P1MU.board, x = B.x, y = B.y; T.soft(x, y + 1, 30, 5, .45); for (const [a, b] of [[x - 26, x - 14], [x + 26, x + 14]]) T.stroke(`M${a} ${y}L${b} ${y - 120}`, '#6a4426', 4); T.stroke(`M${x} ${y - 6}L${x} ${y - 116}`, '#5a3a20', 3);
    T.rrect(x - 42, y - 116, 84, 66, 3, '#6a4426'); T.rrect(x - 37, y - 111, 74, 56, 2, '#2e4a3a'); T.rect(x - 37, y - 111, 74, 6, '#fff', .05); T.rect(x - 34, y - 48, 68, 4, '#8a5a32'); }
  { const N = P1MU.bench, x0 = N.x - N.w / 2, y = N.y; T.soft(N.x, y + 1, N.w * .55, 6, .45); for (const lx of [x0 + 10, x0 + N.w - 14]) T.rect(lx, y - 16, 5, 16, '#4a2a18'); T.rrect(x0, y - 30, N.w, 14, 6, T.lin(0, y - 30, 0, y - 16, [[0, '#a84a3a'], [1, '#6a2a20']])); T.rect(x0 + 6, y - 29, N.w - 12, 2, '#e88a7a', .4); for (let k = 1; k < 5; k++) T.ell(x0 + k * N.w / 5, y - 24, 1.4, 1.4, '#3a1410', .6); T.rect(x0 + 2, y - 18, N.w - 4, 3, '#3a1a10'); }
}

/* the River Hall: a long tank along the back wall, its water by the waters its fish come from */
function* _p1muPaintTank(T, G, L, lay) {
  const B = lay.tank, W = P1MU_WATER[G.water] || P1MU_WATER.green, x0 = B.x0, x1 = B.x1, y0 = B.y0, y1 = B.y1, w = x1 - x0;
  T.soft((x0 + x1) / 2, 398, w * .55, 10, .5);
  // the stand: a long wooden cabinet, the brass rail for the plaques along its front
  T.rect(x0 - 12, y1 + 6, w + 24, 396 - y1 - 6, T.lin(0, y1, 0, 396, [[0, T.shade(L.pan, .08)], [1, T.shade(L.pan, -.3)]])); T.grain(x0 - 12, y1 + 6, w + 24, 396 - y1 - 6, T.shade(L.pan, -.45), .3, false, 5);
  for (let x = x0; x < x1; x += 110) { T.rrect(x + 4, y1 + 46, 100, 396 - y1 - 54, 2, T.shade(L.pan, -.12)); T.rect(x + 4, y1 + 46, 100, 1.4, T.shade(L.pan, .3), .5); }
  T.rrect(x0 - 4, 350, w + 8, 36, 3, T.lin(0, 350, 0, 386, [[0, '#3a2418'], [1, '#22140c']])); T.rect(x0 - 2, 350, w + 4, 1.6, '#d8a850', .8); T.rect(x0 - 2, 384, w + 4, 1.2, '#d8a850', .5);   // (the plaques' rail: dark wood with a brass edge, so the brass plates read on it)
  yield;
  // a frieze along the wall above: a band of waves with fish going the way of the river, in a deeper shade of the wall
  { const fy = 106, fh = 30, c = T.shade(L.wall, -.22), c2 = T.shade(L.wall, .18);
    T.rect(0, fy, 960, fh, c, .55); T.rect(0, fy, 960, 1.4, c2, .6); T.rect(0, fy + fh - 1.4, 960, 1.4, c2, .6);
    let d = `M0 ${fy + 20}`; for (let x = 0; x <= 960; x += 24) d += `Q${x + 6} ${fy + 12} ${x + 12} ${fy + 20}T${x + 24} ${fy + 20}`; T.stroke(d, c2, 1.6, .55);
    for (let x = 40; x < 960; x += 96) { const k = (x / 96) % 2 ? 1 : -1; T.fill(`M${x - 9 * k} ${fy + 12}q${9 * k} -6 ${18 * k} 0q${-9 * k} 6 ${-18 * k} 0zM${x - 9 * k} ${fy + 12}l${-5 * k} -4v8z`, c2, .55); } }
  // the water, its floor of gravel and stones, weed and a sunk branch
  T.rect(x0, y0, w, y1 - y0, T.lin(0, y0, 0, y1, [[0, W[0]], [.55, W[1]], [1, W[2]]]));
  T.clipRect(x0, y0, w, y1 - y0, () => {
    for (let i = 0; i < 5; i++) T.rect(x0 + 40 + i * 140 + T.rnd(-20, 20), y0, 26, y1 - y0, T.lin(0, y0, 0, y1, [[0, '#ffffff', .12], [1, '#ffffff', 0]]));   // light coming down through the water
    const sand = G.water === 'sea' ? '#d8c89a' : G.water === 'cold' ? '#a8a49a' : '#a89470';
    T.fill(`M${x0} ${y1}V${y1 - 22}Q${x0 + w * .25} ${y1 - 30} ${x0 + w * .5} ${y1 - 24}T${x1} ${y1 - 26}V${y1}Z`, T.lin(0, y1 - 30, 0, y1, [[0, T.shade(sand, .12)], [1, T.shade(sand, -.25)]]));
    for (let i = 0; i < 70; i++) T.ell(T.rnd(x0, x1), T.rnd(y1 - 22, y1 - 2), T.rnd(1.2, 3.4), T.rnd(1, 2.4), T.pick([T.shade(sand, .3), T.shade(sand, -.3), '#8a8478', '#c8c0b0']), .9);
    for (let i = 0; i < 6; i++) { const rx = T.rnd(x0 + 30, x1 - 30), rr = T.rnd(12, 26); T.blob(rx, y1 - 20, rr, rr * .6, T.pick(['#7a7a74', '#6a6660', '#8a8278']), 1, 9, .3); T.ell(rx - rr * .3, y1 - 26, rr * .4, rr * .2, '#ffffff', .15); }
    if (G.water !== 'sea') T.stroke(`M${x0 + w * .62} ${y1 - 18}Q${x0 + w * .7} ${y1 - 34} ${x0 + w * .82} ${y1 - 30}`, '#4a3a26', 7);
    else { for (let i = 0; i < 4; i++) { const sx = T.rnd(x0 + 40, x1 - 40); T.blob(sx, y1 - 22, 10, 6, '#e8a8b0', .9, 7, .5); } }
    const weed = G.water === 'sea' ? ['#6a8a3a', '#a8603a', '#8a9a4a'] : ['#3a6a2e', '#4f8a4a', '#2e5a28'];
    for (let i = 0; i < 14; i++) { const wx = x0 + 16 + T.r() * (w - 32), hgt = T.rnd(40, 110), c = T.pick(weed); T.stroke(`M${wx} ${y1 - 18}Q${wx + T.rnd(-18, 18)} ${y1 - 18 - hgt * .5} ${wx + T.rnd(-10, 10)} ${y1 - 18 - hgt}`, c, T.rnd(2, 4)); for (let k = 0; k < 4; k++) T.ell(wx + T.rnd(-8, 8), y1 - 24 - k * hgt / 4.5, 5, 2, c, .8, T.rnd(-.8, .8)); }
    if (G.water === 'cold') T.rect(x0, y0, w, 14, '#e8f6ff', .3);   // (the tarn's cold skin)
    T.rect(x0, y0, w, 6, '#ffffff', .25);
  });
  yield;
  // the frame: dark iron uprights, a lid with its lamp hood, the glass's own shine
  T.rect(x0 - 8, y0 - 22, w + 16, 16, T.lin(0, y0 - 22, 0, y0 - 6, [[0, '#4a4a50'], [1, '#2a2a30']])); T.rect(x0 - 8, y0 - 22, w + 16, 2, '#8a8a92', .6);
  for (let x = x0 + 60; x < x1; x += 160) { T.ell(x, y0 - 6, 18, 3, '#fff4c8', .6); }
  for (const x of [x0 - 8, x1]) T.rect(x, y0 - 6, 8, y1 - y0 + 12, T.lin(x, 0, x + 8, 0, [[0, '#5a5a62'], [1, '#2a2a30']]));
  for (let x = x0 + w / 3; x < x1 - 10; x += w / 3) T.rect(x - 2, y0, 4, y1 - y0, '#3a3a40', .85);
  T.rect(x0 - 8, y1, w + 16, 8, T.lin(0, y1, 0, y1 + 8, [[0, '#4a4a50'], [1, '#1e1e22']]));
}

/* the butterfly house: glass all round, the sky beyond, raised beds of flowers along the back */
function* _p1muGlassWall(T, L, band) {
  const sky = band === 'night' ? ['#141c38', '#2a3658'] : band === 'eve' ? ['#f0a070', '#f8d8a8'] : ['#a8d4ee', '#e8f4f4'];
  T.rect(0, 0, 960, 396, T.lin(0, 0, 0, 396, [[0, sky[0]], [1, sky[1]]]));
  for (let i = 0; i < 10; i++) T.blob(T.rnd(0, 960), T.rnd(20, 160), T.rnd(50, 110), T.rnd(12, 24), '#ffffff', band === 'night' ? .05 : .4, 10, .5);
  // trees outside, soft through the glass
  for (let i = 0; i < 9; i++) { const x = i * 120 + T.rnd(-30, 30); T.blob(x, 270, T.rnd(70, 110), T.rnd(70, 100), band === 'night' ? '#1a2a24' : T.pick(['#7aa078', '#6a9068', '#8ab088']), .7, 11, .4); }
  T.rect(0, 0, 960, 396, '#e8f6f0', .18);
  yield;
  // glazing bars: white iron, a curved roof line
  const bar = '#f4f4ec';
  T.fill('M0 0H960V40Q480 -6 0 40Z', '#e8e8e0', .9);
  for (let x = 0; x <= 960; x += 64) { T.rect(x - 2.5, 30, 5, 366, bar); T.rect(x + 1, 30, 1.5, 366, '#a8b0a8', .5); }
  for (const y of [120, 220]) { T.rect(0, y - 2, 960, 4, bar); T.rect(0, y + 1.5, 960, 1.2, '#a8b0a8', .5); }
  T.stroke('M0 40Q480 -6 960 40', bar, 6);
  for (let i = 0; i < 16; i++) { const x = i * 64 + 6; T.stroke(`M${x} ${40}l24 330`, '#ffffff', 8, .06); }   // the glass's own shine
}
function* _p1muPaintBeds(T, G, L, lay, band) {
  const B = lay.bed, y = B.y;
  // the brick bed front, its soil, flowers rising out of it (the butterflies' resting places)
  const bx0 = B.x0, bx1 = B.x1, bw = bx1 - bx0;
  T.soft((bx0 + bx1) / 2, 398, bw * .52, 8, .4);
  T.clipRect(bx0, y + 2, bw, 396 - y - 2, () => T.bricks(bx0 - 34, y + 2, bx1 + 34, 396, { base: '#a8583a', h: 14, w: 34 }));
  T.rect(bx0, y + 2, bw, 6, '#8a4a30'); T.rect(bx0, y + 2, bw, 2, '#d8906a', .5); T.rect(bx0 - 2, y + 2, 4, 394 - y, '#6a3420', .7); T.rect(bx1 - 2, y + 2, 4, 394 - y, '#6a3420', .7);
  T.rect(bx0, y - 8, bw, 12, T.lin(0, y - 8, 0, y + 4, [[0, '#4a3420'], [1, '#2a1e14']]));
  yield;
  const cols = ['#e85a7a', '#f4d050', '#c870e0', '#f49a4a', '#ffffff', '#7a9ae8', '#f07ab0'];
  for (let i = 0; i < 40; i++) {
    const x = T.rnd(bx0 + 10, bx1 - 10), h = T.rnd(50, 130), c = T.pick(cols);
    T.stroke(`M${x} ${y - 4}Q${x + T.rnd(-14, 14)} ${y - h * .5} ${x + T.rnd(-8, 8)} ${y - h}`, '#4a7a3a', 2.2);
    for (let k = 0; k < 3; k++) T.ell(x + T.rnd(-10, 10), y - 10 - k * h / 3.6, 9, 3.4, T.pick(['#4a8a3a', '#5a9a44', '#3a7a30']), .95, T.rnd(-1, 1));
    const fy = y - h; for (let p = 0; p < 6; p++) { const a = p / 6 * 6.28; T.ell(x + Math.cos(a) * 4.6, fy + Math.sin(a) * 4.6, 4.2, 3, c, .95, a); } T.ell(x, fy, 2.6, 2.6, '#f4c040');
  }
  T.soft((bx0 + bx1) / 2, 300, bw * .5, 18, .25);
  // hanging baskets from the roof's iron, trailing green and flowers
  for (const [bx, by] of [[256, 118], [704, 112]]) {
    T.stroke(`M${bx} 34L${bx - 16} ${by - 6}M${bx} 34L${bx + 16} ${by - 6}M${bx} 34V${by - 8}`, '#3a3a3a', 1.2, .8);
    T.fill(`M${bx - 22} ${by - 8}Q${bx} ${by + 22} ${bx + 22} ${by - 8}Z`, T.lin(0, by - 8, 0, by + 14, [[0, '#8a6a3a'], [1, '#4a3418']]));
    for (let k = 0; k < 7; k++) { const tx = bx - 18 + k * 6, len = 20 + T.rnd(0, 26); T.stroke(`M${tx} ${by}q${T.rnd(-6, 6)} ${len * .5} ${T.rnd(-4, 4)} ${len}`, '#4a8a3a', 1.6); T.ell(tx + T.rnd(-3, 3), by + len, 3, 2.4, T.pick(['#e85a7a', '#ffffff', '#c870e0', '#f4d050']), .95); }
    for (let k = 0; k < 6; k++) T.ell(bx + T.rnd(-18, 18), by - 10 + T.rnd(-4, 4), 5, 3.4, T.pick(['#4a8a3a', '#5a9a44', '#6aaa50']), .95);
  }
  // a palm in a tub at the far end, a watering can by it
  if (!G.next) { const x = 880, yy = 404; T.soft(x, yy, 34, 6, .45); T.rrect(x - 26, yy - 40, 52, 40, 4, T.lin(x - 26, 0, x + 26, 0, [[0, '#8a5a32'], [1, '#4a2a14']])); for (const by of [yy - 34, yy - 12]) T.rect(x - 27, by, 54, 3, '#3a3a40'); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .4, l = 80 + (i % 3) * 16, ex = x + Math.cos(a) * l, ey = yy - 44 + Math.sin(a) * l; T.stroke(`M${x} ${yy - 44}Q${(x + ex) / 2} ${ey - 24} ${ex} ${ey}`, '#3a7a3a', 3.4); for (let k = 1; k < 6; k++) { const t = k / 6; T.ell(x + (ex - x) * t, yy - 44 + (ey - yy + 44) * t - Math.sin(t * 3.1) * 20, 10, 3, '#4a9a44', .95, a + 1.2); } } }
}
/* the beetle and snail room: two long shelves of terrariums */
function* _p1muPaintShelves(T, G, L, lay) {
  for (const sy of lay.shelves) {
    T.soft(480, sy + 10, 360, 8, .4);
    T.rect(150, sy, 660, 10, T.lin(0, sy, 0, sy + 10, [[0, '#9a7448'], [1, '#5a3a20']])); T.rect(150, sy, 660, 1.6, '#d8b480', .6);
    for (const bx of [170, 470, 790]) { T.fill(`M${bx - 6} ${sy + 10}L${bx + 6} ${sy + 10}L${bx} ${sy + 30}Z`, '#5a3a20'); }
  }
  yield;
  for (const s of lay.slots) {
    const c = s.cell; if (!c) continue;
    const x0 = c.x0, x1 = c.x1, y0 = c.y0, y1 = c.y1;
    T.soft((x0 + x1) / 2, y1 + 1, (x1 - x0) * .6, 3, .35);
    T.rect(x0 + 2, y1 - 14, x1 - x0 - 4, 12, T.lin(0, y1 - 14, 0, y1, [[0, '#6a4a2a'], [1, '#3a2614']]));   // soil
    T.blob((x0 + x1) / 2 - 8, y1 - 14, 12, 4, '#4f8a3a', .9, 7, .5); T.blob((x0 + x1) / 2 + 10, y1 - 13, 8, 3, '#6aa058', .9, 7, .5);   // moss
    T.stroke(`M${x0 + 8} ${y1 - 12}l${(x1 - x0) * .5} -14`, '#6a4a2a', 2.4);   // a twig
    T.rect(x0, y0, x1 - x0, y1 - y0, '#e8f4f2', .14); T.stroke(`M${x0} ${y1}V${y0}H${x1}V${y1}`, '#e8f4f2', 1.4, .6);
    T.rect(x0 - 1, y0 - 4, x1 - x0 + 2, 5, '#6a4426'); T.stroke(`M${x0 + 5} ${y0 + 6}l6 ${y1 - y0 - 18}`, '#ffffff', 3, .25);
  }
}
/* the moth room: a white sheet on a line, a lantern over it, the night through a high window */
function* _p1muPaintSheet(T, G, L, lay) {
  const S = lay.sheet, cx = (S.x0 + S.x1) / 2;
  // a high round window with the night sky and the moon
  T.ell(cx, 64, 38, 30, '#0a0e1e'); T.ell(cx, 64, 32, 25, T.lin(0, 40, 0, 90, [[0, '#121c3a'], [1, '#22305a']])); T.ell(cx + 10, 56, 8, 8, '#f4eec8'); T.glow(cx + 10, 56, 30, '#dce4ff', .4);
  for (let i = 0; i < 12; i++) T.ell(cx + T.rnd(-28, 28), 64 + T.rnd(-20, 20), .8, .8, '#ffffff', .8);
  yield;
  // two poles and the line, the sheet hanging from it in soft folds, lit warm from the lantern
  for (const px of [S.x0 - 24, S.x1 + 24]) { T.soft(px, 398, 14, 4, .45); T.rect(px - 4, 96, 8, 300, T.lin(px - 4, 0, px + 4, 0, [[0, '#6a4a2e'], [1, '#2e1e12']])); }
  T.stroke(`M${S.x0 - 24} 102Q${cx} 112 ${S.x1 + 24} 102`, '#d8c8a0', 2);
  T.cloth(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0, '#d8cfb8', { folds: 9, sag: 8, flare: 4, hem: 4 });
  T.glow(cx, S.y0 + 70, 200, '#ffd890', .12);
  T.soft(cx, 398, 260, 10, .4);
  // the lantern
  T.stroke(`M${cx} 106V122`, '#2a2a30', 1.6); T.rrect(cx - 11, 122, 22, 26, 4, '#3a3a40'); T.rrect(cx - 8, 126, 16, 18, 3, '#ffe0a0'); T.flame(cx, 142, .55);
  yield;
  // the low rail where the plaques are
  T.rect(250, 356, 460, 32, T.lin(0, 356, 0, 388, [[0, '#5a4430'], [1, '#2e2014']])); T.rect(250, 356, 460, 1.6, '#8a6a4a', .6); for (const px of [260, 480, 700]) T.rect(px - 3, 380, 6, 16, '#2e2014');
}
/* the Stone Gallery: three great plinths, and the polished stones' drawer cabinet */
function* _p1muPaintPlinths(T, G, L, lay) {
  for (const P of lay.plinths || []) {
    const x0 = P.x - P.w / 2, x1 = P.x + P.w / 2;
    T.soft(P.x, P.y + 2, P.w * .62, 9, .5);
    T.rect(x0, P.top, P.w, P.y - P.top, T.lin(x0, 0, x1, 0, [[0, '#d8d0c0'], [.5, '#c4bcaa'], [1, '#9a9282']]));
    T.rect(x0 - 6, P.top - 6, P.w + 12, 8, T.lin(0, P.top - 6, 0, P.top + 2, [[0, '#ece6d8'], [1, '#b8b0a0']])); T.rect(x0 - 8, P.y - 8, P.w + 16, 8, '#a8a090');
    T.rect(x0 + 10, P.top + 8, P.w - 20, P.y - P.top - 20, '#000', .06);
    _p1muSign(T, P.x, P.top + 6, P.name, { w: 96, h: 15, size: 10 });
  }
  yield;
  const C = lay.cabinet; if (!C) return;
  T.soft((C.x0 + C.x1) / 2, 398, 60, 7, .5);
  T.rect(C.x0, C.y0, C.x1 - C.x0, 396 - C.y0, T.lin(C.x0, 0, C.x1, 0, [[0, '#7a5432'], [1, '#4a2e18']])); T.grain(C.x0, C.y0, C.x1 - C.x0, 396 - C.y0, '#2a1808', .3, true, 4);
  T.rect(C.x0 - 4, C.y0 - 8, C.x1 - C.x0 + 8, 10, '#8a6038'); T.rect(C.x0 - 4, C.y0 - 8, C.x1 - C.x0 + 8, 2, '#c8905a', .6);
  for (const s of lay.slots) { if (s.mode !== 'drawer') continue; const c = s.cell; T.rrect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0, 2, '#5a3820'); T.rect(c.x0 + 3, c.y0 + 3, c.x1 - c.x0 - 6, c.y1 - c.y0 - 16, '#1e140a'); T.rect(c.x0 + 3, c.y0 + 3, c.x1 - c.x0 - 6, 2, '#ffffff', .15); T.ell((c.x0 + c.x1) / 2, c.y1 - 6, 4, 2, '#d8b45a'); }
  _p1muSign(T, (C.x0 + C.x1) / 2, C.y0 - 30, 'Polished Stones', { w: 104, h: 16, size: 9 });
}
/* the Curio Cabinet: a wall of glazed pigeonholes */
function* _p1muPaintWallCase(T, G, L, lay) {
  const C = lay.wallcase;
  T.soft((C.x0 + C.x1) / 2, 398, (C.x1 - C.x0) * .55, 9, .5);
  T.rect(C.x0 - 10, C.y0 - 14, C.x1 - C.x0 + 20, 396 - C.y0 + 14, T.lin(0, C.y0, 0, 396, [[0, '#5a2e1a'], [1, '#341a0e']])); T.grain(C.x0 - 10, C.y0 - 14, C.x1 - C.x0 + 20, 396 - C.y0 + 14, '#1e0c06', .3, false, 6);
  T.rect(C.x0 - 14, C.y0 - 22, C.x1 - C.x0 + 28, 10, '#7a4426'); T.rect(C.x0 - 14, C.y0 - 22, C.x1 - C.x0 + 28, 2, '#c8905a', .6);
  yield;
  for (const s of lay.slots) {
    const c = s.cell; if (!c) continue;
    T.rect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0, T.lin(0, c.y0, 0, c.y1, [[0, '#1e0e0a'], [1, '#3a1a12']]));
    T.rect(c.x0 + 2, c.y1 - 26, c.x1 - c.x0 - 4, 4, '#6a3a22');   // its little shelf
    T.rect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0, '#e8f0f4', .07); T.stroke(`M${c.x0 + 6} ${c.y0 + 4}l10 ${c.y1 - c.y0 - 10}`, '#ffffff', 4, .1);
    T.stroke(`M${c.x0} ${c.y0}H${c.x1}V${c.y1}H${c.x0}Z`, '#d8b45a', 1.4, .7);
  }
}
/* the Shell and Stone Cabinet: shallow open drawers of shells, sea glass in a lit window */
function* _p1muPaintDrawers(T, G, L, lay, band) {
  const D = lay.drawers;
  T.soft((D.x0 + D.x1) / 2, 398, (D.x1 - D.x0) * .55, 9, .5);
  T.rect(D.x0, D.y0, D.x1 - D.x0, 396 - D.y0, T.lin(0, D.y0, 0, 396, [[0, '#8a6a4a'], [1, '#5a4028']])); T.grain(D.x0, D.y0, D.x1 - D.x0, 396 - D.y0, '#3a2414', .3, false, 5);
  T.rect(D.x0 - 6, D.y0 - 8, D.x1 - D.x0 + 12, 10, '#9a7a52'); T.rect(D.x0 - 6, D.y0 - 8, D.x1 - D.x0 + 12, 2, '#d8b480', .6);
  for (const s of lay.slots) { if (s.mode !== 'tray') continue; const c = s.cell; T.rrect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0, 2, '#6a4a2e'); T.rect(c.x0 + 2, c.y0 + 2, c.x1 - c.x0 - 4, c.y1 - c.y0 - 4, '#2a3a52'); T.rect(c.x0 + 2, c.y0 + 2, c.x1 - c.x0 - 4, 2, '#5a6a8a', .6); T.ell((c.x0 + c.x1) / 2, c.y1 + 5, 3, 1.6, '#d8b45a'); }
  yield;
  const Wn = lay.window; if (!Wn) return;
  const mx = (Wn.x0 + Wn.x1) / 2, w = Wn.x1 - Wn.x0, top = Wn.y0, spring = top + w * .3;
  const sky = band === 'night' ? ['#1a2244', '#2a3660'] : band === 'eve' ? ['#d88a60', '#e8b890'] : ['#6aa6d0', '#a8d0e4'];
  T.fill(`M${Wn.x0 - 10} ${Wn.y1 + 10}V${spring}Q${Wn.x0 - 10} ${top - 12} ${mx} ${top - 12}Q${Wn.x1 + 10} ${top - 12} ${Wn.x1 + 10} ${spring}V${Wn.y1 + 10}Z`, '#e8e0d0');
  T.fill(`M${Wn.x0} ${Wn.y1}V${spring}Q${Wn.x0} ${top} ${mx} ${top}Q${Wn.x1} ${top} ${Wn.x1} ${spring}V${Wn.y1}Z`, T.lin(0, top, 0, Wn.y1, [[0, sky[0]], [1, sky[1]]]));
  T.rect(Wn.x0, Wn.y1 - 18, w, 18, '#7ab0c8', .6);   // the sea, far off
  // the glazing bars between the pieces of glass (which hang in the panes, 94-garden-p1pockets-2museum.js: from 398 to 562), never across one
  const gx0 = 398, gx1 = 562, gn = Math.max(1, Wn.n); for (let i = 0; i < gn - 1; i++) { const bx = gx0 + (i + .5) * (gx1 - gx0) / (gn - 1); T.rect(bx - 1.5, top + 8, 3, Wn.y1 - top - 8, '#e8e0d0'); T.rect(bx + .5, top + 8, 1, Wn.y1 - top - 8, '#ffffff', .4); }
  T.rect(Wn.x0 - 14, Wn.y1 + 4, w + 28, 8, '#d8d0c0'); T.rect(Wn.x0 - 14, Wn.y1 + 4, w + 28, 2, '#fff', .5);
  // either side of the window: a fishing net hung with glass floats, and an old ship's wheel
  { const x0 = 170, y0 = 70, nw = 150, nh = 120; T.soft(x0 + nw / 2, y0 + nh + 6, nw * .5, 5, .25);
    for (let i = 0; i <= 10; i++) T.stroke(`M${x0 + i * nw / 10} ${y0}Q${x0 + i * nw / 10 + 6} ${y0 + nh * .55} ${x0 + i * nw / 10 - 2} ${y0 + nh - Math.abs(5 - i) * 6}`, '#c8b48a', 1.1, .75);
    for (let j = 1; j < 7; j++) T.stroke(`M${x0} ${y0 + j * nh / 7}Q${x0 + nw / 2} ${y0 + j * nh / 7 + 14} ${x0 + nw} ${y0 + j * nh / 7}`, '#c8b48a', 1, .6);
    T.stroke(`M${x0 - 6} ${y0}H${x0 + nw + 6}`, '#6a5038', 4);
    for (const [fx, fy, c] of [[x0 + 30, y0 + 56, '#7ac4b4'], [x0 + 92, y0 + 84, '#6a9ad8'], [x0 + 122, y0 + 40, '#8ac4a0']]) { T.ell(fx, fy, 11, 11, T.rad(fx - 4, fy - 4, 13, [[0, T.shade(c, .5)], [.6, c], [1, T.shade(c, -.4)]])); T.ell(fx - 4, fy - 4, 3, 2, '#ffffff', .7); T.stroke(`M${fx - 11} ${fy}H${fx + 11}M${fx} ${fy - 11}V${fy + 11}`, '#8a7450', 1, .7); } }
  { const cx = 712, cy = 130, r = 46; T.soft(cx, cy + r + 10, r, 5, .25);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, ex = cx + Math.cos(a) * (r + 14), ey = cy + Math.sin(a) * (r + 14); T.stroke(`M${cx} ${cy}L${ex} ${ey}`, '#6a4426', 5); T.ell(ex, ey, 4.4, 4.4, '#8a5a32'); }
    T.ell(cx, cy, r, r, '#000', 0); const cxx = T.cx; cxx.save(); cxx.lineWidth = 9; cxx.strokeStyle = '#7a5030'; cxx.beginPath(); cxx.arc(cx, cy, r, 0, Math.PI * 2); cxx.stroke(); cxx.lineWidth = 2; cxx.strokeStyle = 'rgba(232,184,128,.5)'; cxx.beginPath(); cxx.arc(cx - 1, cy - 1, r + 2, Math.PI * 1.05, Math.PI * 1.7); cxx.stroke(); cxx.restore();
    T.ell(cx, cy, 10, 10, '#8a5a32'); T.ell(cx, cy, 4, 4, '#d8b45a'); }
  if (band !== 'night') T.shaft([[Wn.x0 + 10, Wn.y1], [Wn.x1 - 10, Wn.y1], [Wn.x1 + 90, 396], [Wn.x0 - 90, 396]], '#e8f6ff', .07, Wn.y1, 396);
}
/* driftwood, stones and storms: wood on wall mounts, stones in a tray on a shelf, the storm's finds on low stands */
function* _p1muPaintShore(T, G, L, lay) {
  for (const M of lay.mounts || []) { T.soft(M.x, M.y + 34, 66, 5, .3); T.rrect(M.x - 70, M.y - 30, 140, 60, 4, T.lin(0, M.y - 30, 0, M.y + 30, [[0, '#5a4a3a'], [1, '#3a2e22']])); T.rect(M.x - 70, M.y - 30, 140, 2, '#8a7a62', .6); for (const bx of [M.x - 40, M.x + 40]) T.rrect(bx - 3, M.y - 6, 6, 14, 1, '#2a2a30'); }
  if (lay.tray) { const R = lay.tray; T.soft((R.x0 + R.x1) / 2, R.y + 16, 80, 5, .35); T.rect(R.x0 - 10, R.y + 4, R.x1 - R.x0 + 20, 8, '#6a5038'); T.stroke(`M${R.x0 + 6} ${R.y + 12}L${R.x0 + 18} ${R.y + 30}M${R.x1 - 6} ${R.y + 12}L${R.x1 - 18} ${R.y + 30}`, '#4a3826', 4); T.rrect(R.x0, R.y - 8, R.x1 - R.x0, 12, 3, '#8a6a4a'); T.rect(R.x0 + 3, R.y - 6, R.x1 - R.x0 - 6, 7, '#d8c8a8'); }
  yield;
  for (const P of lay.stands || []) { T.soft(P.x, P.y + 2, 50, 7, .45); T.rect(P.x - 40, P.top, 80, P.y - P.top, T.lin(P.x - 40, 0, P.x + 40, 0, [[0, '#c8b898'], [1, '#8a7a5e']])); T.rect(P.x - 44, P.top - 5, 88, 6, '#d8c8a8'); T.rect(P.x - 44, P.top - 5, 88, 1.4, '#fff', .5); }
  // a rope rail along the upper wall, knotted at each post, and a framed sea chart over the tray
  { let d = 'M0 120'; for (let x = 0; x < 960; x += 120) d += `Q${x + 60} 138 ${x + 120} 120`; T.stroke(d, '#6a5434', 7, .9); T.stroke(d, '#c8b088', 5); T.cx.setLineDash([3, 4]); T.stroke(d, '#8a7048', 2.4, .8); T.cx.setLineDash([]);
    for (let x = 0; x <= 960; x += 120) { T.ell(x, 120, 6, 6, '#8a7048'); T.ell(x - 1.4, 118.6, 2.2, 2.2, '#e8d8b0', .7); } }
  if (lay.tray) { const R = lay.tray, cx0 = (R.x0 + R.x1) / 2; T.soft(cx0, 298, 54, 4, .25); T.rrect(cx0 - 54, 246, 108, 50, 3, '#5a4630'); T.rect(cx0 - 49, 251, 98, 40, '#e8dcbc');
    T.fill(`M${cx0 - 46} 276Q${cx0 - 28} 260 ${cx0 - 6} 270T${cx0 + 36} 262L${cx0 + 46} 288H${cx0 - 46}Z`, '#c8b48a'); T.stroke(`M${cx0 - 42} 266l12 -5M${cx0 + 8} 260l9 7M${cx0 + 26} 278l11 -4`, '#7a8aa0', 1, .7); T.ell(cx0 + 32, 260, 4.4, 4.4, '#e8dcbc'); T.stroke(`M${cx0 + 32} 255v10M${cx0 + 27} 260h10`, '#a83a2a', 1, .8); }
  // a ship's lantern and a coil of rope by the wall, for the look of it
  T.soft(110, 398, 26, 4, .35); for (let i = 0; i < 4; i++) T.ell(110, 392 - i * 4, 22 - i * 2, 5, i % 2 ? '#a8885a' : '#c8a870');
}

/* ---------- the exhibits as they are, over the painting ---------- */
function _p1muScene() { const s = typeof _p1muNative === 'function' ? _p1muNative() : null; return s ? s.context.scene : null; }
/** The px size of a fish in the tank, by how long it is. */
function _p1muFishLen(id, cm) { let c = Number(cm) || 0; if (!c) { try { const d = gardenFishDef(id); c = d && d.cm ? (d.cm[0] + d.cm[1]) / 2 : 20; } catch (e) { c = 20; } } return Math.max(28, Math.min(128, 20 + c * 1.05)); }
function _p1muArtFor(w, id, px) { try { return typeof gardenMuseumArt === 'function' ? gardenMuseumArt(w, id, px) : ''; } catch (e) { return ''; } }
/** The texture for an exhibit (its own colours, or o.sil a flat silhouette) about px wide. */
function _p1muExTex(scene, w, id, px, o, cb) {
  const svg = _p1muArtFor(w, id, px); if (!svg) return null;
  const a = _p1SvgAspect(svg), W = Math.round(px), H = Math.round(px / a);
  return { key: p1TexSvg(scene, 'p1x-' + w + '-' + id + '-' + W + (o && o.sil ? '-s' + o.sil.slice(1) : ''), svg, W, H, o, cb), w: W, h: H, want: 'p1x-' + w + '-' + id + '-' + W + (o && o.sil ? '-s' + o.sil.slice(1) : '') };
}
/** The shared small pictures: a brass plate, an empty plate's dashed outline, an empty case's outline, a '?', a paper star, a glow. */
function _p1muPieceKey(scene, name, cb) {
  const P = {
    plate: [-18, -8, 36, 16, T => { T.soft(0, 7, 16, 2, .35); T.rrect(-17, -7, 34, 13, 2.5, T.lin(-17, -7, 17, 6, [[0, '#f8e098'], [.4, '#c8963e'], [.8, '#8a5e22'], [1, '#d8a85a']])); T.rrect(-14.5, -4.5, 29, 8, 1.5, '#b8863a', .4); T.rect(-14, -6, 28, 1.2, '#fff4c8', .6); T.ell(-14, -.5, 1, 1, '#6a4416'); T.ell(14, -.5, 1, 1, '#6a4416'); }],
    plate0: [-18, -8, 36, 16, T => { T.cx.setLineDash([3, 2.4]); T.stroke('M-16 -6H16V5H-16Z', '#e8d8b0', 1.3, .75); T.cx.setLineDash([]); T.rrect(-16, -6, 32, 11, 2, '#000', .14); }],
    cell0: [-30, -30, 60, 60, T => { T.cx.setLineDash([5, 4]); T.stroke('M-26 -26H26V26H-26Z', '#f0e0b8', 1.6, .55); T.cx.setLineDash([]); }],
    q: [-10, -12, 20, 24, T => { const cx = T.cx; cx.save(); cx.fillStyle = 'rgba(240,224,184,.7)'; cx.font = "700 20px Georgia, serif"; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('?', 0, 1); cx.restore(); }],
    star: [-9, -9, 18, 18, T => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.4 : 8, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2); } T.fill(d + 'Z', '#ffffff'); }],
    glow: [-32, -32, 64, 64, T => { T.ell(0, 0, 31, 31, T.rad(0, 0, 31, [[0, '#ffffff', 1], [.4, '#ffffff', .4], [1, '#ffffff', 0]])); }],
    glass: [-330, -82, 660, 164, T => { for (let i = 0; i < 5; i++) { const x = -300 + i * 150; T.fill(`M${x} -80L${x + 40} -80L${x - 10} 80L${x - 50} 80Z`, '#ffffff', .07); } T.rect(-330, -82, 660, 3, '#ffffff', .3); }],
    rope: [-60, -76, 120, 82, T => { for (const px of [-48, 48]) { T.soft(px, 4, 10, 3, .4); T.rrect(px - 4, -52, 8, 54, 3, T.lin(px - 4, 0, px + 4, 0, [[0, '#f4d890'], [.5, '#c89a3e'], [1, '#8a6020']])); T.ell(px, -55, 6, 6, '#d8b45a'); T.ell(px - 2, -57, 2, 2, '#fff4c8', .7); T.rect(px - 8, 0, 16, 4, '#8a6020'); } T.stroke('M-44 -46Q0 -18 44 -46', '#7a1e22', 5); T.stroke('M-44 -48Q0 -20 44 -48', '#c84a4a', 1.4, .6); T.soft(0, -20, 14, 3, .2); T.rrect(-26, -38, 52, 24, 2, '#f0e6cc'); T.rect(-26, -38, 52, 3, '#a8603a'); T.stroke('M-18 -26H18M-14 -20H14', '#6a5a44', 1.2, .6); }],
    board: [-40, -30, 80, 60, T => { /* (the board's own felt is in the painting: this is only its chalk) */ }],
  }[name];
  if (!P) return null;
  return p1TexPaint(scene, 'p1mu-' + name, P[0], P[1], P[2], P[3], P[4], cb);
}
/** An image for a texture key that may not be ready: made now, or once it is (if the room is still the same). */
function _p1muImg(S, scene, keyOrNull, wantKey, x, y, depth, after) {
  const s = typeof _p1muNative === 'function' ? _p1muNative() : null; if (!s) return null;
  const make = (key) => { if (_grm.S !== S || !s.root.active) return null; const im = scene.add.image(x, y, key).setDepth(depth).setScale(1 / P1TX.K); s.root.add(im); _p1tx.use.add(key); if (after) after(im); return im; };
  if (keyOrNull) return make(keyOrNull);
  return { pending: wantKey, make };
}
/** Bring the room's exhibits in line with the collection. first: just come in (the keeper, the hall's ropes and words too). */
function _p1muSync(R, S, first) {
  const s = typeof _p1muNative === 'function' ? _p1muNative() : null; if (!s) return;
  const scene = s.context.scene, here = _p1muState(R, S), lay = S.lay;
  S.rev = typeof _gd !== 'undefined' ? _gd.rev : 0; S.vrev = typeof _gdv !== 'undefined' ? _gdv.rev : 0;
  const sig = lay.slots.map(sl => here.rows.has(sl.key) ? 1 : _p1muSeen(sl) ? 2 : 0).join('') + '|' + (R.G.kind === 'hall' ? _p1muArches().map(A => _p1muArchN(here, A.W.id)).join(',') + '|' + here.rows.size : '');
  if (!first && sig === S.sig) { S.synced = true; return; }
  S.sig = sig;
  if (!s.root) { p1muCheckFull(R, S, here); p1muCheckSkeletons(R, S, here); S.synced = true; return; }   // (shown in 3D: nothing painted to bring in line)
  for (const sl of lay.slots) _p1muSlotSync(R, S, scene, sl, here.rows.get(sl.key) || null, here);
  if (R.G.kind === 'stone') _p1muSkelSync(R, S, scene, here);
  if (R.G.kind === 'tank' && !S.extras.has('glass') && lay.tank) { const T0 = lay.tank, k = _p1muPieceKey(scene, 'glass', key => { if (_grm.S === S && !S.extras.has('glass')) S.extras.set('glass', _p1muImg(S, scene, key, '', (T0.x0 + T0.x1) / 2, (T0.y0 + T0.y1) / 2, 95)); }); if (k) S.extras.set('glass', _p1muImg(S, scene, k, '', (T0.x0 + T0.x1) / 2, (T0.y0 + T0.y1) / 2, 95)); }
  if (R.G.kind === 'hall') _p1muHallSync(R, S, scene, here);
  if (first && R.G.keeper) _p1muKeeper(R, S, s);
  _p1muFlySetup(R, S);
  p1muCheckFull(R, S, here); p1muCheckSkeletons(R, S, here);
  S.synced = true;
}
/** One place: its exhibit (or its outline) and its plaque. */
function _p1muSlotSync(R, S, scene, sl, r, here) {
  let it = S.items.get(sl.key); if (!it) { it = { sl, state: -1 }; S.items.set(sl.key, it); }
  const state = r ? 1 : _p1muSeen(sl) ? 2 : 0;
  if (it.state === state) return;
  it.state = state;
  for (const k of ['ex', 'pl', 'mk', 'out']) { if (it[k] && it[k].destroy) it[k].destroy(); it[k] = null; }
  const moving = sl.mode === 'swim' || sl.mode === 'fly' || sl.mode === 'pin', skelHidden = sl.mode === 'plinth' && S.skel && S.skel.has(sl.group);
  const set = (k, made) => { if (!made) return; if (made.pending) { it.wait = it.wait || {}; it.wait[k] = made; } else it[k] = made; };
  // the plaque: brass with the thing engraved on it, or an empty plate with its silhouette (seen) or a '?' (not yet)
  const plKey = _p1muPieceKey(scene, state === 1 ? 'plate' : 'plate0', key => { if (_grm.S === S && it.state === state && !it.pl) it.pl = _p1muImg(S, scene, key, '', sl.px, sl.py, 96); });
  if (plKey) it.pl = _p1muImg(S, scene, plKey, '', sl.px, sl.py, 96);
  if (state === 0) { const qk = _p1muPieceKey(scene, 'q', key => { if (_grm.S === S && it.state === 0 && !it.mk) it.mk = _p1muImg(S, scene, key, '', sl.px, sl.py, 97, im => im.setScale(.32)); }); if (qk) it.mk = _p1muImg(S, scene, qk, '', sl.px, sl.py, 97, im => im.setScale(.32)); }
  else {
    const mark = _p1muExTex(scene, sl.w, sl.id, 26, { sil: state === 1 ? '#4a2c0e' : '#f0e0b8' }, key => { if (_grm.S === S && it.state === state && !it.mk) it.mk = _p1muImg(S, scene, key, '', sl.px, sl.py, 97, im => { im.setAlpha(state === 1 ? .7 : .45); const k = Math.min(1, 24 / Math.max(1, im.width / P1TX.K), 11 / Math.max(1, im.height / P1TX.K)); im.setScale(k / P1TX.K); }); });
    if (mark && mark.key) it.mk = _p1muImg(S, scene, mark.key, '', sl.px, sl.py, 97, im => { im.setAlpha(state === 1 ? .7 : .45); const k = Math.min(1, 24 / Math.max(1, im.width / P1TX.K), 11 / Math.max(1, im.height / P1TX.K)); im.setScale(k / P1TX.K); });
  }
  if (state !== 1) {
    // an empty case shows its dashed outline, with the silhouette of what belongs there once you have seen one
    if (!moving && sl.cell) {
      const ck = _p1muPieceKey(scene, 'cell0', key => { if (_grm.S === S && it.state === state && !it.out) it.out = _p1muImg(S, scene, key, '', (sl.cell.x0 + sl.cell.x1) / 2, (sl.cell.y0 + sl.cell.y1) / 2, 70, im => im.setScale((sl.cell.x1 - sl.cell.x0) / 60 / P1TX.K, (sl.cell.y1 - sl.cell.y0) / 60 / P1TX.K)); });
      if (ck) it.out = _p1muImg(S, scene, ck, '', (sl.cell.x0 + sl.cell.x1) / 2, (sl.cell.y0 + sl.cell.y1) / 2, 70, im => im.setScale((sl.cell.x1 - sl.cell.x0) / 60 / P1TX.K, (sl.cell.y1 - sl.cell.y0) / 60 / P1TX.K));
    }
    if (!moving && state === 2) { const t = _p1muExTex(scene, sl.w, sl.id, Math.min(sl.bw || 40, 44), { sil: '#e8dcc0' }, key => { if (_grm.S === S && it.state === 2 && !it.ex) it.ex = _p1muImg(S, scene, key, '', sl.x, sl.y, 72, im => { im.setAlpha(.2); if (sl.mode === 'plinth' || sl.mode === 'floor') im.setOrigin(.5, 1); }); }); if (t && t.key) it.ex = _p1muImg(S, scene, t.key, '', sl.x, sl.y, 72, im => { im.setAlpha(.2); if (sl.mode === 'plinth' || sl.mode === 'floor') im.setOrigin(.5, 1); }); }
    return;
  }
  if (skelHidden) return;
  // the exhibit itself, in its case
  const px = sl.mode === 'swim' ? _p1muFishLen(sl.id, r.cm) : sl.mode === 'floor' ? 74 : sl.mode === 'mount' ? 116 : Math.max(24, (sl.bw || 40));
  const depth = sl.mode === 'floor' ? 1000 + sl.y + 30 : sl.mode === 'plinth' ? 1000 + 404 : sl.mode === 'swim' ? 80 + (p1Hash(sl.id) % 9) / 10 : 82;
  const onTex = (im) => {
    if (sl.mode === 'plinth' || sl.mode === 'floor') im.setOrigin(.5, sl.mode === 'plinth' ? .88 : .8);   // (where the thing itself meets its stand: a bone's drawing has its shadow at .88 of its box, a shore find sits at about .8)
    if (sl.bh && sl.mode !== 'swim') { const k = Math.min(1, (sl.bw || 40) / Math.max(1, im.width / P1TX.K), (sl.bh || 40) / Math.max(1, im.height / P1TX.K)); im.setScale(k / P1TX.K); }
    it.base = { sx: im.scaleX, sy: im.scaleY };
    if (S.justGave === sl.key && gardenMotionOn()) { S.justGave = ''; _p1muArrive(S, sl, im); }
  };
  const t = _p1muExTex(scene, sl.w, sl.id, px, null, key => { if (_grm.S === S && it.state === 1 && !it.ex) { it.ex = _p1muImg(S, scene, key, '', sl.x, sl.y, depth, onTex); _p1muFlySetup(R, S); } });
  if (t && t.key) it.ex = _p1muImg(S, scene, t.key, '', sl.x, sl.y, depth, onTex);
  void set;
}
/** Something just given comes in with its own small moment: a splash into the tank, a flutter up into the glass, a puff of dust. */
function _p1muArrive(S, sl, im) {
  const s = _p1muNative(); if (!s) return;
  const scene = s.context.scene, y = im.y;
  if (sl.mode === 'swim') { im.y = (S.lay.tank ? S.lay.tank.y0 : y) - 10; im.setAlpha(.2); scene.tweens.add({ targets: im, y, alpha: 1, duration: 700, ease: 'Bounce.easeOut' }); _p1muSparks(s, sl.x, S.lay.tank ? S.lay.tank.y0 + 4 : y, 10, 0xd8f4ff); return; }
  if (sl.mode === 'fly' || sl.mode === 'pin') { const M = _grm.me; if (M) { im.x = M.x; im.y = M.y - 60; } scene.tweens.add({ targets: im, x: sl.x, y, duration: 1200, ease: 'Sine.easeInOut' }); return; }
  im.y = y - 26; im.setAlpha(0); scene.tweens.add({ targets: im, y, alpha: 1, duration: 520, ease: 'Quad.easeIn', onComplete: () => _p1muSparks(s, sl.x, y, 8, 0xe8dcc0) });
}
function _p1muSparks(s, x, y, n, tint) {
  if (!gardenMotionOn()) return;
  const scene = s.context.scene, key = _p1muPieceKey(scene, 'glow'); if (!key) return;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, d = 18 + Math.random() * 30, im = scene.add.image(x, y, key).setTint(tint).setBlendMode(1).setScale(.12 + Math.random() * .1).setDepth(9700).setAlpha(.9); s.root.add(im); scene.tweens.add({ targets: im, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .8, alpha: 0, duration: 520 + Math.random() * 300, onComplete: () => im.destroy() }); }
}
/** The Stone Gallery: a skeleton with all its pieces stands up whole on its plinth (its pieces go into it). */
function _p1muSkelSync(R, S, scene, here) {
  if (typeof GP_FOSSILS === 'undefined') return;
  S.skel = S.skel || new Set();
  for (const F of GP_FOSSILS) {
    const whole = F.parts.every(P => here.rows.has('o.' + F.id + '-' + P[0])), Pl = (S.lay.plinths || []).find(p => p.id === F.id); if (!Pl) continue;
    const had = S.skel.has(F.id);
    if (whole && !had) {
      S.skel.add(F.id);
      for (const P of F.parts) { const it = S.items.get('o.' + F.id + '-' + P[0]); if (it && it.ex) { it.ex.destroy(); it.ex = null; } }
      const dims = { raptor: [190, 170], turtle: [200, 110], mammoth: [196, 214] }[F.id] || [180, 150];
      const key = p1TexPaint(scene, 'p1mu-skel-' + F.id, -dims[0] / 2, -dims[1], dims[0], dims[1] + 4, T => _p1muSkelPaint(T, F.id, dims), k => { if (_grm.S === S && !S.extras.has('skel-' + F.id)) S.extras.set('skel-' + F.id, _p1muImg(S, scene, k, '', Pl.x, Pl.top - 4, 1000 + 404, im => im.setOrigin(.5, 1))); });
      if (key) S.extras.set('skel-' + F.id, _p1muImg(S, scene, key, '', Pl.x, Pl.top - 4, 1000 + 404, im => im.setOrigin(.5, 1)));
    } else if (!whole && had) { S.skel.delete(F.id); const e = S.extras.get('skel-' + F.id); if (e && e.destroy) e.destroy(); S.extras.delete('skel-' + F.id); for (const P of F.parts) { const it = S.items.get('o.' + F.id + '-' + P[0]); if (it) it.state = -1; } }
  }
}
/** A whole skeleton, standing: bone-coloured, lit from the upper left, its feet on the plinth (0, 0). */
function _p1muSkelPaint(T, id, dims) {
  const bone = '#ece2c8', dk = '#bcae8a', hi = '#fffaee';
  const b = (d, w) => { T.stroke(d, dk, w + 2); T.stroke(d, bone, w); T.stroke(d, hi, Math.max(.8, w * .3), .55); };
  T.soft(0, 0, dims[0] * .42, 5, .35);
  if (id === 'raptor') {
    b('M-20 0L-14 -40L-22 -74M20 0L14 -40L22 -72', 7);   // legs
    b('M-26 0H-8M8 0H28', 4);
    b('M-60 -92Q-20 -112 20 -100Q50 -92 70 -110', 7);   // the spine and its tail behind
    b('M-60 -92Q-90 -80 -96 -60', 5);
    for (let i = 0; i < 6; i++) b(`M${-38 + i * 10} ${-100 + i}q4 14 -2 28`, 3.4);   // ribs
    b('M20 -100Q34 -118 40 -132', 6);   // neck
    T.fill('M30 -150q16 -14 38 -4q12 6 10 16l-6 2l-1 4l-6 -1l-1 3l-6 -1q-6 4 -16 2q-14 -4 -12 -21z', bone); T.ell(48, -146, 5, 4, '#5a4a36'); T.stroke('M38 -132q14 4 34 -2', dk, 1.4);
    b('M24 -96L34 -78L42 -70M10 -94L16 -76L26 -70', 3.4);   // the little arms
    b('M-10 -38l-12 -6', 3); T.fill('M-26 -44q-10 -10 -4 -20q4 8 8 10z', bone);   // the great claw held up
  } else if (id === 'turtle') {
    T.ell(0, -48, 82, 42, dk); T.ell(-4, -52, 78, 38, bone);
    for (const [x, y] of [[-40, -56], [-12, -64], [16, -62], [42, -52], [-26, -36], [4, -38], [32, -34]]) T.stroke(`M${x - 12} ${y}l12 -8l12 8l-4 12h-16z`, dk, 1.6, .8);
    T.stroke('M-60 -70q40 -26 100 -10', hi, 3, .5);
    T.fill('M74 -54q24 -12 36 2q4 10 -8 14q-16 4 -30 -4z', bone); T.ell(96, -50, 3.4, 3, '#5a4a36');
    b('M-56 -20L-86 -6M54 -20L84 -4M-30 -16L-40 0M30 -14L38 0', 7);
    b('M-80 -44L-100 -36', 4);
  } else {
    b('M-58 0L-52 -70M-26 0L-30 -72M30 0L34 -74M58 0L52 -70', 11);   // four great legs
    b('M-62 -96Q-10 -132 46 -110', 11);   // the spine and its hump
    for (let i = 0; i < 6; i++) b(`M${-42 + i * 14} ${-110 + Math.abs(i - 2) * 3}q6 22 0 38`, 4.4);
    T.fill('M44 -140q26 -26 52 -8q14 14 4 40q-10 18 -30 14q-20 -6 -26 -46z', bone); T.ell(76, -122, 6, 5, '#5a4a36'); T.stroke('M50 -138q20 -18 40 -8', hi, 3, .5);
    T.stroke('M84 -96Q120 -96 122 -130Q124 -150 108 -160', dk, 10); T.stroke('M84 -96Q120 -96 122 -130Q124 -150 108 -160', '#f4ecd4', 8); T.stroke('M88 -98Q116 -98 118 -128', '#fffaee', 2.4, .6);   // the tusk
    b('M-62 -96Q-82 -86 -86 -64', 5);
  }
}

/* the hall: ropes across the arches of wings not yet open, each wing's count, the board's chalk */
function _p1muHallSync(R, S, scene, here) {
  const s = _p1muNative(); if (!s) return;
  for (const A of _p1muArches()) {
    const n = _p1muArchN(here, A.W.id), all = _p1muRoomWings(A.W.id).reduce((t, w) => t + gardenMuseumIds(w).length, 0), k = 'arch-' + A.W.id;
    let H = S.extras.get(k); if (!H) { H = { rope: null, txt: null }; S.extras.set(k, H); }
    if (!n && !H.rope) { const rk = _p1muPieceKey(scene, 'rope', key => { if (_grm.S === S && !H.rope && !_p1muArchN(_p1muState(R, S), A.W.id)) H.rope = _p1muImg(S, scene, key, '', A.x, 404, 1000 + 404, im => im.setOrigin(.5, 76 / 82)); }); if (rk) H.rope = _p1muImg(S, scene, rk, '', A.x, 404, 1000 + 404, im => im.setOrigin(.5, 76 / 82)); }
    else if (n && H.rope) { if (H.rope.destroy) { const rope = H.rope; if (gardenMotionOn()) scene.tweens.add({ targets: rope, alpha: 0, y: rope.y + 6, duration: 600, onComplete: () => rope.destroy() }); else rope.destroy(); } H.rope = null; }
    const words = n ? `${n} of ${all}` : 'Not open yet';
    if (!H.txt || !H.txt.active) { H.txt = scene.add.text(A.x, P1MU.arch.top - 20, words, { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: '11px', color: '#6a4818', resolution: 2 }).setOrigin(.5, .5).setDepth(97); s.root.add(H.txt); }
    else if (H.txt.text !== words) H.txt.setText(words);
  }
  // the board: how many on show, and what is next
  const B = P1MU.board, n = here.rows.size, next = GB2_MUSEUM.steps.find(st => st.at > n);
  const words = here.visit ? `${n} on show\n\nThank you to\nall our friends` : `${n} on show\n\n${next ? `${next.at - n} more and\n${_gb2mWho(next.who)} has a\npresent for you` : 'Every milestone\nreached!'}`;
  let Bt = S.extras.get('board');
  if (!Bt || !Bt.active) { Bt = scene.add.text(B.x, B.y - 83, words, { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: '9px', color: '#f4f0e0', align: 'center', lineSpacing: -1, resolution: 2 }).setOrigin(.5, .5).setDepth(97); s.root.add(Bt); S.extras.set('board', Bt); }
  else if (Bt.text !== words) Bt.setText(words);
}
/** The keeper of the wing, standing by the way in at the cast's own size. */
function _p1muKeeper(R, S, s) {
  if (S.keeperArt || typeof gardenCastSvg !== 'function') return;
  const who = R.G.keeper, scene = s.context.scene, K = P1MU.keeper;
  let svg = ''; try { svg = gardenCastSvg(who, {}); } catch (e) { svg = ''; } if (!svg) return;
  setTimeout(() => {
    if (_grm.S !== S || !_p1muNative()) return;
    const root = scene.add.container(K.x, K.y), h = GardenNativeArt.create(scene, svg, {}); root.add(h.root); h.root.setScale(EE.fig, EE.fig);   // (by the way in, facing into the room)
    const shadow = scene.add.ellipse(0, 1, 30 * GARDEN_ACTOR_SCALE, 8 * GARDEN_ACTOR_SCALE, 0x111511, .22); root.addAt(shadow, 0);
    const label = scene.add.text(0, -((typeof gardenCastTop === 'function' ? gardenCastTop(who) : 50) * EE.fig) - 8, _gb2mWho(who), { fontFamily: 'Inter, sans-serif', fontSize: '13px', color: '#fff2d8', stroke: '#22180f', strokeThickness: 3 }).setOrigin(.5, 1);
    root.add(label); s.root.add(root); root.setDepth(1000 + K.y);
    S.keeperArt = { root, h };
  }, 30);
}

/* ---------- what moves ---------- */
/** Which butterflies fly (ten at most, the rest rest on a flower), and every swimmer's and flier's own path (sums, made once). */
function _p1muFlySetup(R, S) {
  const lay = S.lay; S.fly = [];
  let flying = 0;
  for (const it of S.items.values()) {
    const sl = it.sl; if (!it.ex || it.state !== 1) continue;
    const h = p1Hash(sl.id);
    if (sl.mode === 'swim') {
      const T0 = lay.tank, L = it.ex.width / P1TX.K, Hh = it.ex.height / P1TX.K, lo = T0.x0 + L / 2 + 10, hi = T0.x1 - L / 2 - 10, amp = Math.max(20, Math.min(170, (hi - lo) / 2.2)), cx = Math.max(lo + amp, Math.min(hi - amp, sl.x));
      // a night fish rests near the bottom by day, barely moving; by night it is out and about
      let night = false; try { const d = gardenFishDef(sl.id); night = !!(d && d.tod && d.tod.length && d.tod.every(t => t === 'night' || t === 'dusk')); } catch (e) { night = false; }
      const resting = night && _p1muBand() === 'day', bottom = T0.y1 - 28 - Hh / 2;
      S.fly.push({ it, mode: 'swim', cx, cy: resting ? bottom : Math.max(T0.y0 + 14 + Hh / 2, Math.min(bottom, sl.y)), amp: resting ? Math.min(amp, 18) : amp, sp: (resting ? .3 : 1) * (.18 + (h % 7) * .03), ph: (h % 628) / 100 });
    }
    else if (sl.mode === 'fly') { const air = flying++ < 10; S.fly.push({ it, mode: air ? 'air' : 'rest', cx: sl.x, cy: air ? 140 + (h % 5) * 26 : sl.y, ax: 60 + (h % 50), ay: 26 + (h % 17), a: .3 + (h % 9) * .04, b: .5 + (h % 7) * .05, ph: (h % 628) / 100 }); }
    else if (sl.mode === 'pin') S.fly.push({ it, mode: 'pin', ph: (h % 628) / 100 });
  }
}
function p1muFrame(R, S, dt) {
  if (!S.fly || !S.fly.length || !gardenMotionOn()) return;
  const t = S.t;
  for (let i = 0; i < S.fly.length; i++) {
    const F = S.fly[i], im = F.it.ex, b = F.it.base; if (!im || !im.active || !b) continue;
    if (F.mode === 'swim') {
      const u = t * F.sp + F.ph, x = F.cx + Math.sin(u) * F.amp, dir = Math.cos(u) >= 0 ? 1 : -1;
      im.x = x; im.y = F.cy + Math.sin(u * 2.3) * 5; im.scaleX = b.sx * dir; im.scaleY = b.sy * (1 + Math.sin(t * 7 + F.ph) * .025);
    } else if (F.mode === 'air') {
      const u = t + F.ph; im.x = F.cx + Math.sin(u * F.a) * F.ax + Math.sin(u * F.a * 2.7) * 14; im.y = F.cy + Math.sin(u * F.b) * F.ay;
      im.scaleY = b.sy * (.45 + .55 * Math.abs(Math.sin(t * 13 + F.ph))); im.scaleX = b.sx * (Math.cos(u * F.a) >= 0 ? 1 : -1);
    } else if (F.mode === 'rest') { im.scaleX = b.sx * (1 - .35 * Math.max(0, Math.sin(t * 1.3 + F.ph))); }
    else if (F.mode === 'pin') { im.scaleX = b.sx * (1 - .18 * Math.max(0, Math.sin(t * 2.1 + F.ph) - .6)); }
  }
}
/** A read plaque: its exhibit gives a little wobble, and a glint. */
function p1muKick(R, S, sl) {
  const it = S.items.get(sl.key), s = _p1muNative(); if (!it || !s || !gardenMotionOn()) return;
  _p1muSparks(s, sl.px, sl.py - 6, 4, 0xfff0c0);
  const im = it.ex; if (!im || !im.active || !it.base || sl.mode === 'swim' || sl.mode === 'fly') return;
  const sx = it.base.sx, sy = it.base.sy; s.context.scene.tweens.add({ targets: im, scaleX: sx * 1.08, scaleY: sy * .94, duration: 110, yoyo: true, ease: 'Sine.easeOut', onComplete: () => { if (im.active) im.setScale(sx, sy); } });
}
/** A full room: paper stars from the ceiling for everyone in it. */
function p1muFanfare(R, S) {
  const s = _p1muNative(); if (!s || !gardenMotionOn()) return;
  const scene = s.context.scene, key = _p1muPieceKey(scene, 'star'); if (!key) return;
  const tints = [0xffd86a, 0xf08a9a, 0x8ac8f0, 0xa8e08a, 0xffffff];
  for (let i = 0; i < 46; i++) { const x = 60 + Math.random() * 840, im = scene.add.image(x, -12 - Math.random() * 80, key).setTint(tints[i % tints.length]).setScale(.32 + Math.random() * .2).setDepth(9700).setRotation(Math.random() * 6); s.root.add(im); scene.tweens.add({ targets: im, y: 420 + Math.random() * 140, x: x + (Math.random() - .5) * 120, rotation: im.rotation + (Math.random() - .5) * 8, alpha: { from: 1, to: 0 }, duration: 2400 + Math.random() * 1600, ease: 'Sine.easeIn', onComplete: () => im.destroy() }); }
}
function p1muDust(R, S, fid) {
  const s = _p1muNative(); if (!s) return; const Pl = (S.lay.plinths || []).find(p => p.id === fid); if (!Pl) return;
  _p1muSparks(s, Pl.x, Pl.top - 10, 18, 0xe8dcc0);
}
/** Everything put away (the room is going). */
function p1muClear(R, S) {
  for (const it of (S.items || new Map()).values()) for (const k of ['ex', 'pl', 'mk', 'out']) { const im = it[k]; if (im && im.destroy) try { im.destroy(); } catch (e) { /* gone with the room */ } }
  for (const e of (S.extras || new Map()).values()) { if (e && e.destroy) try { e.destroy(); } catch (err) { /* gone */ } else if (e) for (const k of ['rope', 'txt']) if (e[k] && e[k].destroy) try { e[k].destroy(); } catch (err) { /* gone */ } }
  if (S.keeperArt) { try { S.keeperArt.h.destroy(); S.keeperArt.root.destroy(); } catch (e) { /* gone */ } }
  _p1tx.use.clear(); S.fly = [];
}
/** Ask ahead for the pictures of what is on show in a room (they load while the iris closes). */
function p1muWarm(R) {
  const scene = window.GardenNative && GardenNative.scene && GardenNative.scene(); if (!scene) return;
  p1muPaintKey(R);
  const here = gardenMuseumHere(), lay = p1muLayout(R);
  for (const sl of lay.slots) if (here.rows.has(sl.key)) { const r = here.rows.get(sl.key), px = sl.mode === 'swim' ? _p1muFishLen(sl.id, r.cm) : sl.mode === 'floor' ? 74 : sl.mode === 'mount' ? 116 : Math.max(24, (sl.bw || 40)); _p1muExTex(scene, sl.w, sl.id, px, null); }
  for (const n of ['plate', 'plate0', 'q', 'glow']) _p1muPieceKey(scene, n);
}
