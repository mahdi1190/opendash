/* ============================================================
   GROW SOMETHING NEW, the wildflower patch, drawn (FUN-ROADMAP Phase 5, G2; the patches themselves: 94-garden-grow-3meadow.js).
   A patch is painted as one picture of long grass and its own flowers, in the vale's meadow hand (fine blades in three greens and
   straw, flowers lit from the upper left, no outlines): a soft floor under it (the scatter of seed, then the dense green at its base,
   a mown path pale and short), and its growth in ROW STRIPS, one a cell row, each drawn at its own row's depth, so whoever walks into
   the patch has the grass in front of their legs and the rows behind them behind.
     GardenGrowPatchArt.frame(now)   once a frame from the grow frame hook: every 250 ms the patches near the view are looked at; one
                                     strip at most is baked a frame (about 2-4 ms); until it is, a soft painted placeholder shows
     GardenGrowPatchArt.status()     textures, bytes, bakes and their times
   Each look (stage, season, kinds, cells, mown cells) is baked once at 1.5 canvas px a world px into small textures, kept in an LRU
   of at most 8 MB; a patch out of view gives its sprites back. Nothing runs at load, nothing runs while the garden is hidden.
   ============================================================ */
window.GardenGrowPatchArt = (function () {
  'use strict';
  const K = 1.25, KF = 1, MAX_BYTES = 8 * 1024 * 1024, BUDGET_MS = 4;   // (the floor is blurred: one canvas px a world px is plenty for it)
  const tex = new Map();   // texture key -> bytes (insertion order is the LRU)
  const live = new Map();  // patch u -> { sig, floor, rows: Map(row -> sprite), want: Set of keys }
  const queue = [];        // { key, u, kind, row, job }
  let bytes = 0, sceneNow = null, lastLook = 0, bakes = 0, bakeMs = 0, maxMs = 0, lastError = null;
  const kit = () => window.GardenPaintedProps && GardenPaintedProps.kit;
  const W = () => GARDEN_WORLD;
  const rng = (s) => { let a = (typeof s === 'number' ? s : gardenHash(s)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shade = (hex, f) => { const n = parseInt(String(hex).slice(1), 16) || 0, t = f < 0 ? 0 : 255, p = Math.abs(f); const ch = (v) => Math.round((t - v) * p + v); return '#' + ((1 << 24) + (ch(n >> 16) << 16) + (ch((n >> 8) & 255) << 8) + ch(n & 255)).toString(16).slice(1); };

  /* ---------- palettes ---------- */
  // long grass in the opening scenes' tones (plant.grass-long): deep at the back of a tuft, lit at the front, straw seed heads
  const GRASS = {
    spring: ['#3f6a2c', '#55833a', '#78a24a', '#a8c86a'], summer: ['#46692c', '#5e8236', '#7e9a44', '#a4ac5c'],
    autumn: ['#66662e', '#80803c', '#a0924e', '#c2ae6c'], winter: ['#76735a', '#8e886c', '#a8a28a', '#d2cdbe'],
  };
  const SPROUT = ['#5e9a3c', '#78b04a', '#98c65e', '#b8da7a'];
  const STRAW = ['#c8b878', '#d8c890', '#a8925a', '#e4d6a4'];
  const STEM = '#4e7636';
  /* ---------- one flower, of the kind's own form and colour, its head at (x, y) ---------- */
  function flower(cx, B, r, def, x, y, s, col) {
    const L = def.look || {}, c = col || L.c || '#e8e0d0', c2 = L.c2 || shade(c, -0.4), lite = shade(c, 0.32), deep = shade(c, -0.3);
    const dot = (px, py, rr, fill, op) => { cx.globalAlpha = op == null ? 1 : op; cx.fillStyle = fill; cx.beginPath(); cx.arc(px, py, Math.max(0.3, rr), 0, Math.PI * 2); cx.fill(); };
    const ell = (px, py, rx, ry, rot, fill, op) => { cx.globalAlpha = op == null ? 1 : op; cx.fillStyle = fill; cx.beginPath(); cx.ellipse(px, py, Math.max(0.2, rx), Math.max(0.2, ry), rot || 0, 0, Math.PI * 2); cx.fill(); };
    switch (L.form) {
      case 'poppy': {   // a cup of four petals, the near pair lower, lit from the upper left, a dark eye
        ell(x + 0.5 * s, y + 0.3 * s, 2.9 * s, 2.1 * s, 0, deep); ell(x - 0.4 * s, y - 0.2 * s, 2.6 * s, 1.9 * s, -0.2, c); ell(x - 1 * s, y - 0.7 * s, 1.3 * s, 0.9 * s, -0.3, lite, 0.75);
        dot(x + 0.2 * s, y - 0.5 * s, 0.75 * s, '#2a1c18'); break;
      }
      case 'star': {   // a cornflower: a ragged ring of florets, deeper at the eye
        cx.globalAlpha = 1; cx.fillStyle = c; cx.beginPath();
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = (i % 2 ? 1.3 : 2.6) * s; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
        cx.closePath(); cx.fill(); dot(x - 0.6 * s, y - 0.6 * s, 0.8 * s, lite, 0.6); dot(x, y, 0.8 * s, shade(c, -0.45)); break;
      }
      case 'daisy': case 'daisy-tall': case 'daisy-small': {   // white or pink rays round a golden eye
        const n = def.id === 'cosmos' ? 8 : 11, rr = (L.form === 'daisy-small' ? 1.5 : def.id === 'cosmos' ? 3 : L.form === 'daisy-tall' ? 2.6 : 1.7) * s, pw = def.id === 'cosmos' ? 0.62 : 0.34;
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.2; ell(x + Math.cos(a) * rr * 0.55, y + Math.sin(a) * rr * 0.42, rr * 0.5, rr * pw * 0.6, a, i % 3 === 0 ? shade(c, -0.08) : c); }
        dot(x, y, rr * 0.3, c2 || '#f2c030'); dot(x - rr * 0.1, y - rr * 0.1, rr * 0.13, '#fff4b0', 0.8); break;
      }
      case 'cup-small': ell(x, y, 1.9 * s, 1.5 * s, 0, deep); ell(x - 0.3 * s, y - 0.3 * s, 1.6 * s, 1.2 * s, 0, c); dot(x - 0.7 * s, y - 0.6 * s, 0.6 * s, '#fffbe0', 0.85); break;
      case 'clover': { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; dot(x + Math.cos(a) * 1.1 * s, y + Math.sin(a) * 0.9 * s, 0.85 * s, i % 2 ? c : shade(c, 0.18)); } dot(x - 0.3 * s, y - 0.4 * s, 0.8 * s, shade(c, 0.3)); break; }
      case 'bell-cluster': { for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.5, bx = x + Math.cos(a) * 1.8 * s, by = y + 1 + Math.sin(a + 0.8) * 0.8 * s; cx.globalAlpha = 0.9; cx.strokeStyle = STEM; cx.lineWidth = 0.5; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(bx, by - 0.6 * s); cx.stroke(); ell(bx, by, 0.8 * s, 1.2 * s, 0.2, i % 2 ? c : deep); } break; }
      case 'star-small': { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; ell(x + Math.cos(a) * 1.15 * s, y + Math.sin(a) * 0.95 * s, 1.05 * s, 0.7 * s, a, i < 2 ? lite : c); } dot(x, y, 0.5 * s, deep); break; }
      case 'umbel': { for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3.4 * s; dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.45 - (1 - d / (3.4 * s)) * 0.8, 0.62 * s, i % 4 ? c : '#e8e4d0'); } break; }
      case 'bell-arch': { for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 1.6 * s + 1, by = y + i * 1.5 * s; ell(bx, by, 1 * s, 1.35 * s, 0.25, i ? c : deep); dot(bx - 0.3 * s, by - 0.5 * s, 0.4 * s, lite, 0.7); } break; }
      case 'flat': { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; ell(x + Math.cos(a) * 1.1 * s, y + Math.sin(a) * 0.75 * s, 1 * s, 0.75 * s, a, c); } dot(x, y, 0.55 * s, c2 || deep); break; }
      case 'thistle': { ell(x, y + 1.3 * s, 1.5 * s, 1.4 * s, 0, '#6e8a52'); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; cx.globalAlpha = 0.95; cx.strokeStyle = i % 2 ? c : lite; cx.lineWidth = 0.75; cx.beginPath(); cx.moveTo(x, y + 0.4 * s); cx.lineTo(x + Math.cos(a) * 2 * s, y + 0.2 * s + Math.sin(a) * 1.8 * s); cx.stroke(); } break; }
      case 'cluster': { for (let i = 0; i < 6; i++) { const px = x + (r() - 0.5) * 3.4 * s, py = y + (r() - 0.5) * 2 * s; dot(px, py, 0.7 * s, c); dot(px, py, 0.25 * s, c2 || '#f7e15b'); } break; }
      case 'spike-bell': { for (let i = 0; i < 6; i++) { const by = y + i * 2.3 * s, bx = x + (i % 2 ? 0.7 : -0.7) * s; ell(bx, by, 1.15 * s * (1 - i * 0.06), 1.5 * s, i % 2 ? 0.3 : -0.3, i % 2 ? c : deep); dot(bx, by + 0.6 * s, 0.4 * s, c2 || lite, 0.8); } break; }
      case 'pompom': { dot(x, y, 2 * s, deep); dot(x - 0.3 * s, y - 0.4 * s, 1.6 * s, c); for (let i = 0; i < 5; i++) dot(x + (r() - 0.6) * 2 * s, y + (r() - 0.7) * 1.6 * s, 0.45 * s, lite, 0.8); break; }
      default: dot(x, y, 1.6 * s, c); dot(x - 0.4 * s, y - 0.4 * s, 0.6 * s, lite, 0.8);
    }
    cx.globalAlpha = 1;
  }
  /* ---------- what grows at one spot: tufts of long grass, and in bloom the kinds' own flowers among them ---------- */
  function rimOk(P, x, y, r) { const d = Math.hypot(x - P.cx, y - P.cy), edge = P.R * (0.9 + 0.16 * Math.sin(Math.atan2(y - P.cy, x - P.cx) * 3 + gardenHash(P.u) % 7)); return !(d > edge + 0.1 || (d > edge - 0.35 && r() < (d - edge + 0.35) / 0.45)); }   // a soft, uneven rim, not a disc
  function spots(P, cell, look, mown) {
    const r = rng(P.u + '|' + cell.x + ',' + cell.y + '|' + look), out = [], cw = W().cellW, ch = W().cellH;
    const tufts = mown ? 6 : look === 'sown' ? 0 : look === 'sprout' ? 16 : look === 'leaf' ? 7 : look === 'bloom' ? 8 : look === 'seed' ? 7 : 6;
    for (let i = 0; i < tufts; i++) { const x = cell.x + r(), y = cell.y + r(); if (!rimOk(P, x, y, r)) continue; out.push({ t: 'tuft', x: x * cw, y: y * ch, r: r(), r2: r(), r3: r() }); }
    if (look === 'bloom' && !mown) for (let i = 0; i < 6; i++) { const x = cell.x + 0.08 + r() * 0.84, y = cell.y + 0.1 + r() * 0.85; if (!rimOk(P, x, y, r)) continue; out.push({ t: 'flower', x: x * cw, y: y * ch, r: r(), r2: r(), r3: r() }); }
    if ((look === 'leaf' || look === 'seed') && !mown) for (let i = 0; i < 2; i++) { const x = cell.x + r(), y = cell.y + r(); if (!rimOk(P, x, y, r)) continue; out.push({ t: look, x: x * cw, y: y * ch, r: r(), r2: r(), r3: r() }); }
    return out;
  }
  /* ---------- the strip for one cell row: everything whose foot is in that row, back to front ---------- */
  function stripBox(P, row) { const cw = W().cellW, ch = W().cellH, xs = P.cells.filter(c => c.y === row).map(c => c.x), x0 = xs.length ? Math.min(...xs) : Math.floor(P.cx - P.R), x1 = xs.length ? Math.max(...xs) + 1 : Math.ceil(P.cx + P.R); return [(x0 - P.cx) * cw - 12, -ch - 46, (x1 - P.cx) * cw + 12, 4]; }
  // a tuft: tapered blades fanned from one foot, filled (as the scenes' long grass), deep at the back and lit at the front
  function tuft(cx, q, look, G, mown, bx, by) {
    const sprout = look === 'sprout', straw = look === 'seed' || look === 'rest';
    const n = mown ? 5 : sprout ? 4 : 7 + Math.floor(q.r * 4), H = mown ? 2.4 + q.r3 * 2 : sprout ? 3 + q.r3 * 3.6 : look === 'leaf' ? 10 + q.r3 * 6 : look === 'bloom' ? 13 + q.r3 * 9 : 10 + q.r3 * 7;
    const cols = mown ? ['#8ea24c', '#a8b660', '#c2c47a', '#d6d290'] : sprout ? SPROUT : straw ? (look === 'rest' ? [G[0], G[1], STRAW[1], '#eceae2'] : [G[0], STRAW[2], STRAW[0], STRAW[1]]) : G;
    const paths = [new Path2D(), new Path2D(), new Path2D()], heads = [];
    for (let j = 0; j < n; j++) {
      const f = n > 1 ? j / (n - 1) - 0.5 : 0, rr = (Math.sin((q.r2 * 97 + j) * 12.9898) * 43758.5453) % 1, k = Math.abs(rr);
      const h = H * (0.62 + k * 0.5) * (1 - Math.abs(f) * 0.35), lean = f * (3 + h * 0.32) + (q.r - 0.5) * 2 + (look === 'rest' ? 2.4 : 0), w = (sprout ? 0.55 : mown ? 0.7 : 0.85 + k * 0.6) * (1 - Math.abs(f) * 0.3);
      const x = bx + f * 2.6, p = paths[j % 3 === 0 ? 0 : k > 0.55 ? 2 : 1];
      p.moveTo(x - w, by); p.quadraticCurveTo(x + lean * 0.3, by - h * 0.55, x + lean, by - h); p.quadraticCurveTo(x + lean * 0.3 + w * 0.4, by - h * 0.5, x + w, by); p.closePath();
      if (!mown && !sprout && (look === 'bloom' || look === 'seed' || look === 'rest') && k > 0.68) heads.push([x + lean, by - h, (q.r - 0.5) * 0.5 + f * 0.6]);
    }
    cx.globalAlpha = 1; cx.fillStyle = cols[0]; cx.fill(paths[0]); cx.fillStyle = cols[1]; cx.fill(paths[1]); cx.fillStyle = cols[2]; cx.globalAlpha = 0.95; cx.fill(paths[2]);
    // seed heads: little oat-like spikelets in straw (frosted white in the winter's rest)
    for (const [x, y, a] of heads) { cx.globalAlpha = 0.95; cx.fillStyle = look === 'rest' ? '#f2f2ea' : STRAW[look === 'seed' ? 2 : 0]; cx.beginPath(); cx.ellipse(x, y - 1.6, 0.85, 2.4, a, 0, Math.PI * 2); cx.fill(); }
    if (mown && q.r2 > 0.55) { cx.strokeStyle = STRAW[0]; cx.lineWidth = 0.9; cx.globalAlpha = 0.85; cx.beginPath(); cx.moveTo(bx - 3, by + 0.6); cx.lineTo(bx + 2.6, by + 1.2); cx.stroke(); }   // a cut stem lying where the shears went
    cx.globalAlpha = 1;
  }
  function drawStrip(cx, P, row, look, season) {
    const cw = W().cellW, ch = W().cellH, ox = P.cx * cw, oy = (row + 1) * ch, G = GRASS[season] || GRASS.summer;
    const kinds = P.k.map(id => gardenPlant(id)).filter(Boolean), flowersOf = kinds.filter(d => d.id !== 'meadow-grass');
    const all = [];
    for (const c of P.cells) if (c.y === row) { const mown = P.mown.has(c.x + ',' + c.y); for (const q of spots(P, c, look, mown)) { q.mown = mown; all.push(q); } }
    all.sort((a, b) => a.y - b.y);
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const q of all) {
      const bx = q.x - ox, by = q.y - oy;
      if (q.t === 'tuft') { tuft(cx, q, look, G, q.mown, bx, by); continue; }
      if (q.t === 'flower') {
        if (!flowersOf.length) continue;
        const def = flowersOf[Math.floor(q.r * 997) % flowersOf.length], L = def.look || {}, s = 1.12 + q.r2 * 0.32;
        const tall = 23 * (L.h || 0.7) * (0.82 + q.r3 * 0.32), fx = bx + (q.r2 - 0.5) * 3, fy = by - tall;
        // its stem and a leaf or two, then the head in its own colour (now and then another of its colours, as a real meadow has)
        cx.strokeStyle = STEM; cx.lineWidth = L.form === 'spike-bell' || L.form === 'umbel' ? 1.2 : 0.9; cx.globalAlpha = 1;
        cx.beginPath(); cx.moveTo(bx, by); cx.quadraticCurveTo(bx + (fx - bx) * 0.2 - 1, by - tall * 0.5, fx, fy + (L.form === 'spike-bell' ? 2 : 0.6)); cx.stroke();
        cx.fillStyle = G[1]; cx.beginPath(); cx.ellipse(bx + 1.6, by - tall * 0.3, 2.2, 0.9, -0.5, 0, Math.PI * 2); cx.fill();
        const vs = Array.isArray(L.v) && L.v.length > 1 ? L.v : null, col = vs && q.r3 > 0.88 ? vs[1 + Math.floor(q.r * 97) % (vs.length - 1)] : null;
        flower(cx, null, rng(gardenHash(P.u) ^ Math.floor(q.r * 1e6)), def, fx, fy, s, col);
        continue;
      }
      if (q.t === 'leaf') {   // a rosette of the kinds' own leaves and a bud: it will flower
        cx.globalAlpha = 0.96; for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + i * 0.17); cx.fillStyle = i % 2 ? G[1] : G[2]; cx.beginPath(); cx.ellipse(bx + Math.cos(a) * 2.6, by - 1.4 + Math.sin(a) * 1.6, 2.8, 1.1, a, 0, Math.PI * 2); cx.fill(); }
        if (q.r2 > 0.4) { cx.strokeStyle = STEM; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(bx, by - 1); cx.lineTo(bx + 0.6, by - 9); cx.stroke(); cx.fillStyle = G[3]; cx.beginPath(); cx.ellipse(bx + 0.6, by - 10, 1.1, 1.8, 0.2, 0, Math.PI * 2); cx.fill(); }
        cx.globalAlpha = 1; continue;
      }
      if (q.t === 'seed') {   // poppy pods and brown heads on dry stems
        const poppy = flowersOf.some(d => (d.look || {}).form === 'poppy') && q.r > 0.4, h = 12 + q.r3 * 6;
        cx.strokeStyle = STRAW[2]; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(bx + 1, by - h); cx.stroke();
        cx.fillStyle = poppy ? '#8a9a7a' : '#8a6a3a'; cx.beginPath(); cx.ellipse(bx + 1, by - h - 1, poppy ? 1.6 : 1.1, poppy ? 1.9 : 2.4, 0, 0, Math.PI * 2); cx.fill();
        if (poppy) { cx.fillStyle = '#5a6a4a'; cx.fillRect(bx - 0.6, by - h - 3.2, 3.2, 0.9); }
      }
    }
  }
  /* ---------- the floor under it all: the scatter, the dense base of the growth, the mown path ---------- */
  function floorBox(P) { const cw = W().cellW, ch = W().cellH; return [-(P.R + 1.2) * cw, -(P.R + 1.2) * ch, (P.R + 1.2) * cw, (P.R + 1.2) * ch]; }
  function drawFloor(B, P, look, season) {
    const cx = B.cx, cw = W().cellW, ch = W().cellH, ox = P.cx * cw, oy = P.cy * ch, G = GRASS[season] || GRASS.summer, r = rng(P.u + '|floor|' + look), D = sceneDraw;
    const base = look === 'sown' ? ['#9a8c5c', 0.3] : look === 'sprout' ? ['#5e9238', 0.42] : look === 'seed' ? ['#7a7436', 0.5] : look === 'rest' ? ['#8e8a6c', 0.46] : [G[0], 0.58];
    cx.save(); cx.filter = 'blur(3px)';
    for (const c of P.cells) {
      const x = (c.x + 0.5) * cw - ox, y = (c.y + 0.5) * ch - oy, d = Math.hypot(c.x + 0.5 - P.cx, c.y + 0.5 - P.cy), k = Math.max(0.3, 1 - Math.max(0, d - P.R + 0.7));
      const mown = P.mown.has(c.x + ',' + c.y);
      B.f(D.blob(r, x, y, cw * 0.64, ch * 0.66, 8, 0.35), mown ? '#b8c274' : base[0], (mown ? 0.55 : base[1]) * k);
      if (!mown && look !== 'sown') B.f(D.blob(r, x - cw * 0.1, y - ch * 0.12, cw * 0.36, ch * 0.3, 7, 0.4), shade(base[0], -0.18), 0.35 * k);   // (deeper in the thick of it)
    }
    cx.restore();
    // the mown path: short pale stripes the shears left, cut the way you walked
    for (const c of P.cells) if (P.mown.has(c.x + ',' + c.y)) for (let i = 0; i < 4; i++) { const y = (c.y + 0.18 + i * 0.22) * ch - oy, x0 = (c.x + 0.06) * cw - ox, x1 = (c.x + 0.94) * cw - ox; cx.strokeStyle = i % 2 ? '#c8cc84' : '#a4b45e'; cx.lineWidth = 2.4; cx.globalAlpha = 0.45; cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y + 0.6); cx.stroke(); }
    cx.globalAlpha = 1;
    if (look === 'sown') {   // the seed lies where it landed: pale specks, thicker in the middle
      for (const c of P.cells) for (let i = 0; i < 18; i++) {
        const x = (c.x + r()) * cw - ox, y = (c.y + r()) * ch - oy, d = Math.hypot(x / cw, y / ch); if (d > P.R * (0.7 + r() * 0.4)) continue;
        cx.globalAlpha = 0.85; cx.fillStyle = r() < 0.5 ? '#e8dcb0' : '#c8b47a'; cx.beginPath(); cx.ellipse(x, y, 0.9, 0.6, r(), 0, Math.PI * 2); cx.fill();
      }
      cx.globalAlpha = 1;
    }
  }

  /* ---------- baking (one canvas, one texture, in the scene), with the LRU ---------- */
  function bake(scene, key, box, fn, k) {
    if (scene.textures.exists(key)) { touch(key); return true; }
    k = k || K;
    const t0 = performance.now(), [x0, y0, x1, y1] = box, w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k);
    if (w < 2 || h < 2 || w > 2048 || h > 2048) return false;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d', { willReadFrequently: true });
    cx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    try { fn(cx); cx.getImageData(0, 0, 1, 1); } catch (e) { lastError = String(e && e.stack || e); return false; }   // (reading a pixel makes the canvas pay for its drawing now, not at upload)
    scene.textures.addImage(key, c);
    tex.set(key, w * h * 4); bytes += w * h * 4;
    const ms = performance.now() - t0; bakes++; bakeMs += ms; if (ms > maxMs) maxMs = ms;
    return true;
  }
  function touch(key) { const b = tex.get(key); if (b == null) return; tex.delete(key); tex.set(key, b); }
  function evict(scene, keep) {
    if (bytes <= MAX_BYTES) return;
    for (const [key, b] of tex) { if (bytes <= MAX_BYTES * 0.85) break; if (keep.has(key)) continue; tex.delete(key); bytes -= b; try { if (scene && scene.textures.exists(key)) scene.textures.remove(key); } catch (e) { /* gone with its scene */ } }
  }
  function forgetAll() { tex.clear(); bytes = 0; queue.length = 0; for (const L of live.values()) drop(L); live.clear(); }

  /* ---------- the sprites in the world ---------- */
  const imgSvg = (key, box) => `<g pointer-events="none"><image href="${key}" x="${box[0].toFixed(1)}" y="${box[1].toFixed(1)}" width="${(box[2] - box[0]).toFixed(1)}" height="${(box[3] - box[1]).toFixed(1)}"/></g>`;
  // while its floor bakes: the grass tint and a few heads, never a bare square (rule 16)
  const holdSvg = (P, look) => { const cw = W().cellW, ch = W().cellH, rx = P.R * cw * 0.92, ry = P.R * ch * 0.92, c = look === 'sown' ? '#b8ac7c' : look === 'seed' || look === 'rest' ? '#a09668' : '#5e7e3a'; return `<g pointer-events="none"><ellipse rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${c}" fill-opacity="0.22"/><ellipse rx="${(rx * 0.62).toFixed(0)}" ry="${(ry * 0.6).toFixed(0)}" fill="${c}" fill-opacity="0.18"/></g>`; };
  function sprite(x, y, z, svg) { return gardenWorldAdd({ svg, x, y, z, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' } }); }
  function reshow(S, svg) { if (!S) return; if (S.svg === svg) return; S.svg = svg; if (S.node) { try { S.node.remove(); } catch (e) { /* gone */ } S.node = null; } }
  function drop(L) { if (L.floor) { try { L.floor.remove(); } catch (e) { /* gone */ } } for (const S of L.rows.values()) { try { S.remove(); } catch (e) { /* gone */ } } L.rows.clear(); L.floor = null; }
  function sigOf(P, season) { return [P.look, season, P.k.join(','), P.R.toFixed(1), P.cells.map(c => c.x + '.' + c.y).join(','), [...P.mown].sort().join(',')].join('|'); }
  function look(now) {
    const scene = window.GardenNative && GardenNative.active() && GardenNative.scene();
    if (!scene) { if (live.size) forgetAll(); sceneNow = null; return; }
    if (scene !== sceneNow) { forgetAll(); sceneNow = scene; }   // (a new world: its textures went with the old one)
    let m = null; try { m = gardenHere(); } catch (e) { return; }
    if (!m || m.worldPending) return;
    const season = m.season, want = new Set(), keep = new Set(), view = 10 + 14 * (GROW_MEADOW.view - 1);
    const list = typeof gardenGrowPatches === 'function' ? gardenGrowPatches(m) : [];
    for (const P of list) {
      if (typeof _gwInView === 'function' && !_gwInView(P.cx, P.cy, view)) continue;
      want.add(P.u);
      const sig = sigOf(P, season), hk = gardenHash(P.u + '|' + sig).toString(36), fKey = 'gwp|' + P.u + '|' + hk + '|f';
      let L = live.get(P.u);
      if (!L) { L = { sig: '', floor: null, rows: new Map() }; live.set(P.u, L); }
      const rows = [...new Set(P.cells.map(c => c.y))].sort((a, b) => a - b);
      if (L.sig !== sig) {
        L.sig = sig;
        for (const [row, S] of L.rows) if (!rows.includes(row)) { try { S.remove(); } catch (e) { /* gone */ } L.rows.delete(row); }
      }
      // the floor
      const fb = floorBox(P);
      if (!L.floor) L.floor = sprite(P.cx, P.cy, -50, holdSvg(P, P.look));
      L.floor.x = P.cx; L.floor.y = P.cy; L.floor.z = -50;
      keep.add(fKey);
      if (scene.textures.exists(fKey)) { touch(fKey); reshow(L.floor, imgSvg(fKey, fb)); }
      else enqueue(fKey, P.cx, () => bake(scene, fKey, fb, (cx) => { const K2 = kit(); const B = K2 ? K2.brush(cx) : null; if (B) drawFloor(B, P, P.look, season); }, KF), P, L, null, fb);
      // the rows
      if (P.look !== 'sown') for (const row of rows) {
        const rKey = 'gwp|' + P.u + '|' + hk + '|r' + row, sb = stripBox(P, row);
        let S = L.rows.get(row); if (!S) { S = sprite(P.cx, row + 1, row + 1 - 0.02, '<g pointer-events="none"></g>'); L.rows.set(row, S); }
        S.x = P.cx; S.y = row + 1; S.z = row + 1 - 0.02;
        keep.add(rKey);
        if (scene.textures.exists(rKey)) { touch(rKey); reshow(S, imgSvg(rKey, sb)); }
        else enqueue(rKey, P.cx, () => bake(scene, rKey, sb, (cx) => drawStrip(cx, P, row, P.look, season)), P, L, row, sb);
      } else for (const S of L.rows.values()) reshow(S, '<g pointer-events="none"></g>');
    }
    for (const [u, L] of live) if (!want.has(u)) { drop(L); live.delete(u); }
    evict(scene, keep);
    void now;
  }
  function enqueue(key, x, job, P, L, row, box) {
    if (queue.some(q => q.key === key)) return;
    queue.push({ key, job, d: typeof _gw !== 'undefined' ? Math.abs(x - _gw.px) : 0, after: () => { const S = row == null ? L.floor : L.rows.get(row); if (S && sceneNow && sceneNow.textures.exists(key)) reshow(S, imgSvg(key, box)); } });
    queue.sort((a, b) => a.d - b.d);
  }
  function pump() {
    if (!queue.length || !sceneNow) return;
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < BUDGET_MS) { const q = queue.shift(); try { if (q.job() !== false) q.after(); } catch (e) { lastError = String(e && e.stack || e); } }
  }
  /** Once a frame, from the grow frame hook. */
  function frame(now) {
    if (typeof _gw === 'undefined' || !_gw.on || (typeof document !== 'undefined' && document.hidden)) return;
    try {
      if (now - lastLook > 250) { lastLook = now; look(now); }
      pump();
    } catch (e) { lastError = String(e && e.stack || e); }
  }
  function status() { return { patches: live.size, textures: tex.size, mb: +(bytes / 1048576).toFixed(2), queued: queue.length, bakes, meanMs: bakes ? +(bakeMs / bakes).toFixed(2) : 0, maxMs: +maxMs.toFixed(2), lastError }; }
  /** A cell mown just now: drawn short when you walk out of the patch (the bake waits until then, never mid-walk). */
  function mownNow() { /* the record changes when the mowing ends; the next look bakes it */ }
  return { frame, status, mownNow, flower, forget: forgetAll };
})();
