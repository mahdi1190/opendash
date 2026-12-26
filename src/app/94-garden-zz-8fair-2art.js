/* ============================================================
   THE TRAVELLING FAIR, the drawings (FUN-ROADMAP Phase 7, step 1). In the cast's and the kit's hand (94-garden-art-g-cast.js,
   94-garden-wonder-folk3-6kit.js): no ink outlines; every form a shade silhouette with its lit body over it, lit from the upper left, a
   glaze along the lit edge; a contact shadow, wear and grass at every foot (rule 13). World px, the foot's middle at 0,0. Sized against
   H (GARDEN_H, 41.4 px): the carousel 4.7 H across with its canopy 3.9 H up, the strength bell 4.4 H, the stalls about 2.4 H, the
   showboat 8 H long (rule 14).
     gardenFairParts(row, look)   the sprites a standing piece is made of: [{ part, svg(), dx, dy (cells), z (cells from its foot), hit,
                                  hitUp, label, update?, sig }] (the carousel: floor, column, roof, eight horses; the booth: its back
                                  and front, Burr between; the duck pond: the water and the front wall, the ducks between)
     looks                        'packed' (crates and rolled canvas), 'up' (open by day), 'lit' (open at dusk and after: the lamps),
                                  'shut' (closed for the night: covers on, lamps low)
     gardenFairBoatSvg(look, aboard, side)   the showboat, sailing or moored (with Hepzie's cabin and the souvenir hatch when aboard)
     gardenFairGlowsOf(row)       the lamps' glows for the night (wdGlow markup), at most a few a piece
     gardenFairFolkSvg(id, portrait)   Mrs Tumble, Burr, Old Hepzie (the cast's kit)
     gardenFairFolkSpot(id, row)  where each stands at a piece (cells; z: drawn between the piece's back and front)
     gardenFairPosterSvg(top)     the fair's poster on a notice board
   Moving parts move by transform only (gardenFairFrame, -3games.js): the horses round and up and down, the ducks round the trough,
   the bell's puck; small motion is the garden's CSS (94-garden-zz-fair.css): flags, bunting, a flicker in the lamps.
   ============================================================ */
const GFA_PAL = Object.freeze({ red: '#c8453a', cream: '#f6ecd6', gold: '#e2b03a', navy: '#2f4a6a', green: '#3a7656', teal: '#2f8a8a', plum: '#7a3a6e', wood: '#8a6a46', brass: '#c9a24a', dark: '#2a2018', rope: '#c8b48a' });
function _gfT(c) { const A = GART; return [c, A.mix(c, '#2c3424', 0.32), A.mix(c, '#fff2d2', 0.32), A.mix(c, '#1c1a14', 0.56)]; }
/** A contact shadow, worn ground and a few grass tufts round a foot w px wide (rule 13). */
function _gfFoot(w, seed, worn, d) {
  const A = GART, r = A.rng('gff' + seed), dp = d || w * 0.14;
  let s = A.P('#26303a', A.ell(w * 0.03, 1, w * 0.58, dp), 0.13) + A.P('#26303a', A.ell(0, 0.5, w * 0.44, dp * 0.7), 0.13);
  if (worn) s += A.P('#7a6244', A.ell(0, 1, w * 0.5, dp * 0.82), 0.2) + A.P('#9a8462', A.ell(-w * 0.12, 0.4, w * 0.22, dp * 0.36), 0.14);
  let g = ''; for (let i = 0; i < Math.round(w / 9); i++) { const x = (r() - 0.5) * w * 1.08, h = 2.6 + r() * 3.6; g += `M${A.f1(x)} ${A.f1(1.4 + r() * 1.2)}q${A.f1((r() - 0.5) * 1.4)} ${A.f1(-h * 0.6)} ${A.f1(r() * 1.8 - 0.9)} ${A.f1(-h)}`; }
  return s + A.S('#5e7a40', 1, g, 0.75);
}
function _gfPole(x, top, bot, c, w) { const A = GART, t = _gfT(c || GFA_PAL.wood), ww = w || 4.2; return A.P(t[1], A.rect(x - ww / 2, top, ww, bot - top)) + A.P(t[0], A.rect(x - ww / 2, top, ww * 0.62, bot - top)) + A.P(t[2], A.rect(x - ww / 2, top, ww * 0.24, bot - top), 0.7); }
/** A scalloped striped awning from x0 to x1, its top edge at `top`, the scallops' edge at `lo` (n stripes, two colours). */
function _gfAwning(x0, x1, top, lo, cols, n, seed) {
  const A = GART, ta = _gfT(cols[0]), tb = _gfT(cols[1]); let s = '';
  for (let i = 0; i < n; i++) {
    const a = x0 + i * (x1 - x0) / n, b = x0 + (i + 1) * (x1 - x0) / n, t = i % 2 ? tb : ta;
    s += A.P(t[1], `M${A.f1(a)} ${lo}L${A.f1(b)} ${lo}L${A.f1(b - 1.6)} ${top}L${A.f1(a + 1.6)} ${top}z`) + A.P(t[0], `M${A.f1(a)} ${lo}L${A.f1(b - 2.2)} ${lo}L${A.f1(b - 3)} ${top + 1}L${A.f1(a + 1.6)} ${top + 1}z`);
    s += A.P(t[0], `M${A.f1(a)} ${lo}h${A.f1(b - a)}l0 3q${A.f1(-(b - a) / 2)} 6 ${A.f1(-(b - a))} 0z`) + A.P(t[3], `M${A.f1(a + 1)} ${lo + 2.6}q${A.f1((b - a) / 2 - 1)} 4.6 ${A.f1(b - a - 2)} 0`, 0.28);
  }
  s += A.P('#fff8e8', `M${A.f1(x0 + 3)} ${top + 1}L${A.f1(x0 + (x1 - x0) * 0.32)} ${top + 1}L${A.f1(x0 + (x1 - x0) * 0.24)} ${lo}z`, 0.15) + A.P(ta[3], A.rect(x0, top - 2, x1 - x0, 2.6), 0.85) + A.P(GFA_PAL.gold, A.rect(x0, top - 2.6, x1 - x0, 1), 0.8);
  void seed; return s;
}
/** Bunting on a sagging cord from (x0, y0) to (x1, y1): pennants in the fair's colours, a gentle sway (a CSS class on the whole string). */
function _gfBunting(x0, y0, x1, y1, sag, seed, cols) {
  const A = GART, r = A.rng('gfb' + seed), C = cols || [GFA_PAL.red, GFA_PAL.cream, GFA_PAL.green, GFA_PAL.gold, GFA_PAL.navy], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.floor(L / 12));
  const p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  let s = A.S('#5a4630', 1.1, `M${A.f1(x0)} ${A.f1(y0)}Q${A.f1((x0 + x1) / 2)} ${A.f1((y0 + y1) / 2 + sag * 2)} ${A.f1(x1)} ${A.f1(y1)}`, 0.9);
  for (let i = 0; i < n; i++) { const [qx, qy] = p((i + 0.5) / n), c = C[i % C.length], t = _gfT(c), fw = 4.4, fh = 7.6 + r() * 2; s += A.P(t[1], `M${A.f1(qx - fw)} ${A.f1(qy)}L${A.f1(qx + fw)} ${A.f1(qy)}L${A.f1(qx + (r() - 0.5))} ${A.f1(qy + fh)}z`) + A.P(t[0], `M${A.f1(qx - fw)} ${A.f1(qy)}L${A.f1(qx + fw * 0.3)} ${A.f1(qy)}L${A.f1(qx - 0.6)} ${A.f1(qy + fh - 1)}z`); }
  return `<g class="gfa-sway" style="animation-delay:-${A.f1(r() * 2)}s">${s}</g>`;
}
/** A row of bulbs along an arc of an ellipse (lit: bright with a warm core; unlit: pale glass). */
function _gfBulbs(cx, cy, rx, ry, a0, a1, n, lit) {
  const A = GART; let d = '', c = '';
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; d += A.circ(x, y, 1.7); c += A.circ(x - 0.4, y - 0.4, 0.7); }
  return A.P(lit ? '#ffe28a' : '#e8dcc0', d, lit ? 1 : 0.9) + A.P(lit ? '#fff8e0' : '#ffffff', c, lit ? 0.95 : 0.55);
}
/** A painted sign board with a word on it (the kit's Georgia italic, as the stalls' signs). */
function _gfSign(word, x, y, w, h, col) {
  const A = GART, wood = _gfT(GFA_PAL.wood);
  return A.P('#2a2018', A.rrect(x - w / 2 + 0.8, y + 1.2, w, h, 2.2), 0.22) + A.P(wood[1], A.rrect(x - w / 2, y, w, h, 2.2)) + A.P(col || '#f4ead2', A.rrect(x - w / 2 + 1.2, y + 0.9, w - 2.4, h - 1.8, 1.6))
    + `<text x="${A.f1(x)}" y="${A.f1(y + h * 0.7)}" text-anchor="middle" font-size="${A.f1(Math.min(8.4, h * 0.62))}" font-family="Georgia,serif" font-style="italic" font-weight="600" fill="#5a2a1e">${esc(word)}</text>`;
}
/** A crate: lit lid and face, its slats, a stencilled star. */
function _gfCrate(x, y, w, h, seed) {
  const A = GART, t = _gfT('#a07a4a'), r = A.rng('gfc' + seed);
  return A.P(t[1], A.rect(x, y - h, w, h)) + A.P(t[0], A.rect(x, y - h, w - 2.4, h - 1.6)) + A.P(t[2], A.rect(x, y - h, w, 2), 0.75) + A.S(t[1], 0.7, `M${x + 1} ${A.f1(y - h * 0.5)}h${w - 3}M${A.f1(x + w * 0.33)} ${A.f1(y - h + 2)}v${A.f1(h - 3)}M${A.f1(x + w * 0.66)} ${A.f1(y - h + 2)}v${A.f1(h - 3)}`, 0.6)
    + (r() < 0.6 ? A.P(GFA_PAL.red, A.star(x + w * 0.5, y - h * 0.5, 5, 3, 1.3, 0), 0.6) : '');
}
/** What a piece looks like packed: crates, a rolled striped canvas, rope, sized to its footprint (the eve, and the morning it packs). */
function _gfPacked(wpx, seed, accent) {
  const A = GART, r = A.rng('gfp' + seed), n = Math.max(2, Math.round(wpx / 30));
  let s = _gfFoot(wpx * 0.95, 'pk' + seed, true);
  const x0 = -wpx * 0.42;
  for (let i = 0; i < n; i++) { const w = 20 + r() * 8, h = 14 + r() * 7, x = x0 + i * (wpx * 0.84 / n); s += _gfCrate(x, 0, w, h, seed + i); if (r() < 0.45) s += _gfCrate(x + 3, -h, w - 6, 11 + r() * 4, seed + 'u' + i); }
  // the rolled canvas, tied, lying across the front
  const cw = wpx * 0.5, ct = _gfT(GFA_PAL.red), cc = _gfT(GFA_PAL.cream);
  s += A.P(ct[1], A.rrect(-cw / 2, -7.4, cw, 8, 4)) + A.P(ct[0], A.rrect(-cw / 2, -7.6, cw - 2, 6.4, 3.2));
  for (let i = 1; i < 6; i++) s += A.P(cc[0], A.rect(-cw / 2 + i * cw / 6 - 1.6, -7.4, 3.2, 7), 0.9);
  s += A.S(GFA_PAL.rope, 1.2, `M${A.f1(-cw * 0.3)} -8v8.4M${A.f1(cw * 0.3)} -8v8.4`) + A.P(cc[2], A.ell(cw / 2 - 1, -3.6, 3, 3.6));
  return s + (accent || '');
}
/** A canvas cover drawn down over a stall's front for the night (shut). */
function _gfCover(x0, x1, top, bot, col) {
  const A = GART, t = _gfT(col || '#9a8a6a');
  let s = A.P(t[1], `M${x0} ${top}H${x1}V${bot}H${x0}z`) + A.P(t[0], `M${x0 + 2} ${top}H${x1 - 3}V${bot - 1}H${x0 + 2}z`);
  for (let x = x0 + 9; x < x1 - 4; x += 11) s += A.S(t[1], 0.9, `M${A.f1(x)} ${top + 2}q-1.4 ${A.f1((bot - top) / 2)} 0.6 ${A.f1(bot - top - 3)}`, 0.55);
  return s + A.S(GFA_PAL.rope, 1, `M${x0 + 4} ${A.f1(top + (bot - top) * 0.55)}H${x1 - 4}`, 0.8);
}
/* ---------- the games booth (2.4 cells: two stools at its counter, the prize shelf at its right end; Burr between back and front) ---------- */
function _gfBoothBack(look) {
  const A = GART, W = 52, wood = _gfT(GFA_PAL.wood), cl = _gfT(GFA_PAL.navy);
  let s = '';
  // (drawn from 0.9 cells behind the foot: the sprite stands there, so Burr is between it and the counter)
  s += A.P(wood[3], A.rect(-W + 2, -70, 3.4, 70), 0.85) + A.P(wood[3], A.rect(W - 5, -70, 3.4, 70), 0.85);
  s += A.P(cl[1], A.rect(-W + 5, -66, W * 2 - 10, 42)) + A.P(cl[0], A.rect(-W + 5, -66, W * 1.3, 42), 0.85);
  for (let i = 0; i < 9; i++) s += A.P(A.mix(GFA_PAL.navy, GFA_PAL.gold, 0.7), A.star(-W + 12 + i * 11.4, -56 + (i % 2) * 14, 5, 2.2, 0.9, 0.2), 0.8);
  // the prize shelf (its right end): two shelves of silly things
  const sx = W * 0.34, prize = [[GFA_PAL.red, 'gnome'], ['#f08ab0', 'flamingo'], ['#5a8fe0', 'balloon'], [GFA_PAL.gold, 'trophy'], ['#3aa8c8', 'marble'], [GFA_PAL.green, 'frog']];
  for (const [yy, k0] of [[-50, 0], [-34, 3]]) {
    s += A.P(wood[1], A.rect(sx - 18, yy, 36, 3)) + A.P(wood[2], A.rect(sx - 18, yy, 36, 1), 0.8);
    for (let i = 0; i < 3; i++) {
      const [c, kind] = prize[k0 + i], x = sx - 12 + i * 12, t = _gfT(c);
      if (kind === 'balloon') s += A.S('#8a8a8a', 0.5, `M${x} ${yy}v-9`) + A.P(t[1], A.ell(x + 0.4, yy - 12.4, 3.6, 4.2)) + A.P(t[0], A.ell(x, yy - 12.8, 3.2, 3.8)) + A.P('#ffffff', A.ell(x - 1, yy - 14, 0.9, 1.2), 0.7);
      else if (kind === 'trophy') s += A.P(t[1], `M${x - 4} ${yy - 9}h8q0 5 -4 6q-4 -1 -4 -6z`) + A.P(t[0], `M${x - 3.4} ${yy - 9}h5q0 4 -2.4 5q-2.6 -1 -2.6 -5z`) + A.P(t[1], A.rect(x - 1, yy - 3.4, 2, 3.4)) + A.P(t[3], A.rect(x - 2.6, yy - 1, 5.2, 1));
      else if (kind === 'flamingo') s += A.S('#2a2622', 0.6, `M${x} ${yy}v-5`) + A.P(t[0], A.ell(x, yy - 7, 3.6, 2.4)) + A.S(t[0], 1.1, `M${x + 2.4} ${yy - 8}q2 -4 0 -7`) + A.P(t[0], A.circ(x + 2.4, yy - 15, 1.3));
      else if (kind === 'frog') s += A.P(t[1], A.ell(x, yy - 2.6, 3.6, 2.6)) + A.P(t[0], A.ell(x - 0.4, yy - 3, 3, 2)) + A.P('#ffffff', A.circ(x - 1.4, yy - 4.6, 1) + A.circ(x + 1.2, yy - 4.6, 1)) + A.P('#1a1612', A.circ(x - 1.3, yy - 4.6, 0.45) + A.circ(x + 1.3, yy - 4.6, 0.45));
      else s += A.P(t[1], A.ell(x, yy - 3.4, 3.6, 3.6)) + A.P(t[0], A.ell(x - 0.4, yy - 3.8, 3, 3)) + A.P('#ffffff', A.ell(x - 1.2, yy - 4.8, 1, 0.7), 0.7) + (kind === 'gnome' ? A.P('#d8453a', `M${x - 2.6} ${yy - 6}L${x} ${yy - 12}L${x + 2.6} ${yy - 6}z`) : '');
    }
  }
  // the hanging lamp over the counter (lit after dusk)
  const lit = look === 'lit';
  s += A.S('#3a2a1c', 0.7, 'M-14 -66v8') + A.P('#3a3a40', A.rrect(-17.4, -58.6, 7, 9.6, 2)) + A.P(lit ? '#ffe9a8' : '#d8c8a0', A.rrect(-16.4, -57.4, 5, 7.2, 1.6), lit ? 1 : 0.6) + (lit ? A.P('#fff6d8', A.ell(-14, -54, 1.2, 1.8)) : '');
  return `<g transform="translate(0 ${A.f1(0.9 * GARDEN_WORLD.cellH)})">${s}</g>`;
}
function _gfBoothFront(look) {
  const A = GART, W = 52, wood = _gfT(GFA_PAL.wood), red = _gfT(GFA_PAL.red);
  let s = _gfFoot(W * 2.3, 'booth', true, 9);
  // the counter: a box with a painted front, the games on its top
  s += A.P(wood[1], A.rrect(-W, -26, W * 2, 26, 1.6)) + A.P(wood[0], A.rrect(-W, -26, W * 2 - 5, 23, 1.6)) + A.P(wood[2], A.rect(-W, -26, W * 2, 2.4), 0.8);
  s += A.P(red[1], A.rrect(-W + 4, -21, W * 2 - 8, 16, 2)) + A.P(red[0], A.rrect(-W + 4, -21, W * 2 - 11, 14, 2)) + A.S(GFA_PAL.gold, 0.9, `M${-W + 7} -18.4h${W * 2 - 14}M${-W + 7} -8.4h${W * 2 - 14}`, 0.85);
  s += `<text x="-6" y="-10.6" text-anchor="middle" font-size="8.2" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#fbf0d8">Games &amp; Prizes</text>`;
  // on the counter: a four-in-a-row frame, a row of little bird bells, a patchwork board
  s += A.P('#2f5a9a', A.rrect(-40, -40, 16, 13, 1.4)) + A.P('#3f70b8', A.rrect(-39.4, -39.6, 14.2, 11.4, 1.2), 0.9);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += A.P(j === 2 && i % 2 ? GFA_PAL.red : j >= 1 && i === 2 ? GFA_PAL.gold : '#1e3a6a', A.circ(-36.2 + i * 3.4, -36.6 + j * 3.4, 1.2), 0.95);
  for (let i = 0; i < 4; i++) { const x = -16 + i * 5; s += A.S('#6a4a2a', 0.6, `M${x} -26v-6`) + A.P('#a8803a', `M${x - 2} -32q2 -5 4 0z`) + A.P('#e8c870', A.ell(x - 0.6, -32.6, 0.8, 1.6), 0.8); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) s += A.P([GFA_PAL.green, GFA_PAL.gold, '#8ab85a', '#c8a060', '#5a9a8a', '#a8c870'][i + j * 3], A.rect(4 + i * 4, -31 + j * 2.6, 4, 2.6), 0.95);
  // the stools in front (where you sit), each on three legs, a contact shadow
  for (const sx of [-0.29, -0.04].map(u => u * 2.4 * GARDEN_WORLD.cellW)) { const sy = 0.42 * GARDEN_WORLD.cellH; s += A.P('#26303a', A.ell(sx, sy + 0.6, 7, 2), 0.2) + A.S(wood[1], 1.6, `M${A.f1(sx - 4)} ${A.f1(sy)}L${A.f1(sx - 2.4)} ${A.f1(sy - 9)}M${A.f1(sx + 4)} ${A.f1(sy)}L${A.f1(sx + 2.4)} ${A.f1(sy - 9)}M${A.f1(sx)} ${A.f1(sy + 1)}V${A.f1(sy - 9)}`) + A.P(wood[0], A.ell(sx, sy - 10, 6.4, 2.2)) + A.P(wood[2], A.ell(sx - 1, sy - 10.6, 4, 1.1), 0.7); }
  // posts and the awning
  s += _gfPole(-W + 2, -74, -2, GFA_PAL.wood) + _gfPole(W - 2, -74, -2, GFA_PAL.wood);
  s += _gfAwning(-W - 7, W + 7, -88, -70, [GFA_PAL.red, GFA_PAL.cream], 8, 'booth');
  s += `<g class="gfa-flag" style="animation-delay:-0.3s">${A.P(GFA_PAL.gold, 'M0 -100l9 2.4l-9 2.6z')}</g>` + _gfPole(0, -102, -88, '#6a4a2e', 1.6);
  s += _gfBunting(-W - 7, -88, -W - 18, -60, 4, 'bt1') + _gfBunting(W + 7, -88, W + 18, -60, 4, 'bt2');
  if (look === 'shut') s += _gfCover(-W + 3, W - 3, -68, -27);
  return s;
}
/* ---------- the carousel (4 cells across: the floor, the column, the roof, and eight horses between) ---------- */
const GFA_CAR = Object.freeze({ cy: -38, rx: 90, ry: 30, hx: 66, hy: 21, rimY: -122, rrx: 98, rry: 30, apex: -154, pole: 86 });
function _gfCarFloor(look) {
  const A = GART, C = GFA_CAR, wood = _gfT('#a87c4a'), red = _gfT(GFA_PAL.red), gold = _gfT(GFA_PAL.gold);
  // (drawn from the back of the platform, so the horses at the back stand on it: the sprite's foot is 2.4 cells behind the piece's)
  let s = `<g transform="translate(0 72)">${_gfFoot(C.rx * 2.3, 'car', true, 14)}</g>`;
  const y0 = 72 + C.cy;   // the floor's middle, from this sprite's foot
  // the skirt round the front (painted panels, mirrors between), then the floor on top
  s += A.P(red[3], `M${-C.rx} ${y0}A${C.rx} ${C.ry} 0 0 0 ${C.rx} ${y0}v10A${C.rx} ${C.ry} 0 0 1 ${-C.rx} ${y0 + 10}z`);
  s += A.P(red[0], `M${-C.rx + 2} ${y0 + 1}A${C.rx - 2} ${C.ry - 1} 0 0 0 ${C.rx - 2} ${y0 + 1}v7A${C.rx - 2} ${C.ry - 1} 0 0 1 ${-C.rx + 2} ${y0 + 8}z`);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105), x = Math.cos(a) * (C.rx - 4), y = y0 + Math.sin(a) * (C.ry - 1) + 4.6; s += A.P(i % 2 ? '#d8e4e8' : gold[0], A.ell(x, y, 3.4, 2.2), i % 2 ? 0.85 : 0.9); }
  s += A.P(wood[1], A.ell(0, y0, C.rx, C.ry)) + A.P(wood[0], A.ell(-2, y0 - 1, C.rx - 4, C.ry - 2.4));
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += A.S(wood[1], 0.6, `M${A.f1(Math.cos(a) * 18)} ${A.f1(y0 + Math.sin(a) * 6)}L${A.f1(Math.cos(a) * (C.rx - 6))} ${A.f1(y0 + Math.sin(a) * (C.ry - 3))}`, 0.45); }
  s += A.P(wood[2], A.ell(-C.rx * 0.3, y0 - C.ry * 0.35, C.rx * 0.45, C.ry * 0.32), 0.22) + A.S(gold[0], 1.4, `M${-C.rx + 2} ${y0}A${C.rx - 2} ${C.ry - 1} 0 0 0 ${C.rx - 2} ${y0}`, 0.9);
  // the step up at the front right (where you get on)
  const sx = 0.18 * 4 * GARDEN_WORLD.cellW; s += A.P(wood[1], A.rrect(sx - 11, y0 + C.ry - 2, 22, 9, 1.4)) + A.P(wood[2], A.rect(sx - 11, y0 + C.ry - 2, 22, 2), 0.8);
  if (look === 'shut') s += A.P('#1c2030', A.ell(0, y0, C.rx - 4, C.ry - 2.4), 0.18);
  return s;
}
function _gfCarColumn(look) {
  const A = GART, C = GFA_CAR, gold = _gfT(GFA_PAL.gold), teal = _gfT(GFA_PAL.teal), lit = look === 'lit';
  // (its own sprite's foot is the floor's middle: back horses are drawn behind it, front ones in front)
  let s = A.P(teal[1], A.rect(-16, C.rimY - C.cy - 4, 32, -(C.rimY - C.cy - 4))) + A.P(teal[0], A.rect(-16, C.rimY - C.cy - 4, 24, -(C.rimY - C.cy - 4)));
  // mirrored panels, gold mouldings, the organ's pipes behind a little arch
  for (const yy of [-12, -36, -60]) s += A.P(gold[1], A.rect(-16, yy - 2, 32, 3)) + A.P(gold[2], A.rect(-16, yy - 2, 32, 1), 0.8);
  s += A.P('#d8e4ea', A.rrect(-11, -32, 9, 18, 2), 0.85) + A.P('#ffffff', A.rect(-9.6, -30, 2, 14), 0.5) + A.P('#d8e4ea', A.rrect(2, -32, 9, 18, 2), 0.7);
  for (let i = 0; i < 5; i++) s += A.P(gold[0], A.rrect(-9 + i * 4, -58 + (i % 2) * 3, 2.6, 16 - (i % 2) * 3, 1.2)) + A.P(gold[2], A.rect(-9 + i * 4, -58 + (i % 2) * 3, 0.9, 14 - (i % 2) * 3), 0.7);
  s += _gfBulbs(0, -64, 14, 3, Math.PI * 0.1, Math.PI * 0.9, 5, lit);
  return s;
}
function _gfCarRoof(look) {
  const A = GART, C = GFA_CAR, red = _gfT(GFA_PAL.red), cream = _gfT(GFA_PAL.cream), gold = _gfT(GFA_PAL.gold), lit = look === 'lit';
  // the roof: striped like a tent, rising to its crown; the rim with the valance hanging round it; bulbs along the rim; the flag on top
  let s = '';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI * (i / n), a1 = Math.PI * ((i + 1) / n), t = i % 2 ? cream : red;
    const p0 = [Math.cos(a0) * C.rrx, C.rimY + Math.sin(a0) * C.rry], p1 = [Math.cos(a1) * C.rrx, C.rimY + Math.sin(a1) * C.rry];
    s += A.P(i < n / 2 ? t[1] : t[0], `M0 ${C.apex}L${A.f1(p0[0])} ${A.f1(p0[1])}L${A.f1(p1[0])} ${A.f1(p1[1])}z`);
  }
  // (the back half of the rim shows over the cone's back edge: its sides only)
  s += A.P('#fff8e8', `M0 ${C.apex}L${-C.rrx * 0.62} ${C.rimY + C.rry * 0.6}L${-C.rrx * 0.35} ${C.rimY + C.rry * 0.9}z`, 0.14);
  // the valance: scallops round the front rim, gold trim
  let v = '';
  for (let i = 0; i < 18; i++) { const a = Math.PI * (i + 0.5) / 18, x = Math.cos(a) * C.rrx, y = C.rimY + Math.sin(a) * C.rry; v += `M${A.f1(x - 6.2)} ${A.f1(y)}h12.4v6q-6.2 6 -12.4 0z`; }
  s += A.P(red[0], v) + A.P(red[3], v, 0.18);
  s += A.S(gold[0], 2.2, `M${-C.rrx} ${C.rimY}A${C.rrx} ${C.rry} 0 0 0 ${C.rrx} ${C.rimY}`) + A.S(gold[2], 0.7, `M${-C.rrx} ${C.rimY - 1}A${C.rrx} ${C.rry} 0 0 0 ${C.rrx} ${C.rimY - 1}`, 0.8);
  s += _gfBulbs(0, C.rimY + 3.4, C.rrx - 2, C.rry, 0.08, Math.PI - 0.08, 16, lit);
  // the painted name board on the front of the rim, and the crown
  s += _gfSign('Tumble’s Gallopers', 0, C.rimY + C.rry - 15, 78, 12, '#f8ecd2');
  s += A.P(gold[1], A.ell(0, C.apex + 2, 9, 3)) + A.P(gold[0], A.ell(-0.6, C.apex + 1, 7.6, 2.4)) + _gfPole(0, C.apex - 14, C.apex + 1, GFA_PAL.brass, 2);
  s += `<g class="gfa-flag">${A.P(GFA_PAL.red, `M1 ${C.apex - 14}l13 3l-13 3.4z`)}${A.P('#ffffff', `M1 ${C.apex - 13}l6 1.4l-6 1.4z`, 0.35)}</g>`;
  if (look === 'shut') { let c = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1), x = Math.cos(a) * C.rrx, y = C.rimY + Math.sin(a) * C.rry + 4; c += `M${A.f1(x - 11)} ${A.f1(y)}h22l-1 ${A.f1(-C.rimY + C.cy - 4 + (Math.sin(a) * C.ry - Math.sin(a) * C.rry))}h-20z`; } s = s + A.P('#8a7a5a', c, 0.94) + A.S('#6a5a40', 0.8, c, 0.4); }
  return s;
}
/** One horse on its pole (facing left: the front of the ring goes left), its own colours; with a rider when someone is on it. */
function _gfHorseSvg(i, rider) {
  const A = GART, C = GFA_CAR, body = ['#f4ecdc', '#e8d8b8', '#f6f0e4', '#d8c8a8'][i % 4], saddle = [GFA_PAL.red, GFA_PAL.navy, GFA_PAL.green, GFA_PAL.plum][i % 4], mane = ['#7a4a2a', '#e2b03a', '#3a2a1c', '#c8453a'][i % 4], bt = _gfT(body), st = _gfT(saddle);
  let s = '';
  // the brass pole through the horse, from the floor (a little below: it slides through the platform) up into the canopy
  s += A.P('#8a6a2a', A.rect(-1.6, -C.pole, 3.2, C.pole + 6)) + A.P('#e8c870', A.rect(-1.6, -C.pole, 1.1, C.pole + 6), 0.8);
  for (let y = -C.pole + 4; y < 0; y += 7) s += A.P('#f4dc8a', `M-1.6 ${y}l3.2 -2.4v1.4l-3.2 2.4z`, 0.7);
  // the horse, about 0.9 H: body, neck and head forward (left), legs in a gallop, a carved saddle and a flowing mane
  const y = -20;
  s += A.P(bt[1], `M-20 ${y - 6}q-2 -9 8 -10l18 0q8 1 8 9q0 7 -8 8l-18 0q-8 0 -8 -7z`) + A.P(bt[0], `M-19 ${y - 7}q-1 -7.4 7.4 -8.4l17 0q6.4 1 6.6 7q-0.2 5 -6.6 6l-17 0q-7.6 0 -7.4 -4.6z`);
  s += A.P(bt[1], `M-14 ${y - 14}l-8 -12q-2 -4 2 -6l7 -2q4 0 4 4l2 13z`) + A.P(bt[0], `M-14.6 ${y - 15}l-7 -10.4q-1.4 -3 1.6 -4.6l6 -1.6q3 0 3.2 3l1.6 12z`);
  s += A.P(bt[1], `M-22 ${y - 33}q-6 1 -8 6q0 3 3 3l7 -1z`) + A.P(bt[0], `M-21.6 ${y - 32.4}q-5 1 -6.6 4.6q0.4 2 2.4 2l5.6 -1z`) + A.P('#1a1612', A.circ(-24, y - 30.4, 0.9)) + A.P('#2a2018', A.ell(-28.6, y - 26.4, 0.9, 0.7));
  s += A.P(_gfT(mane)[0], `M-15 ${y - 31}q4 3 3 10q3 2 2 7q-4 -2 -6 -7q-2 -5 1 -10z`) + A.P(_gfT(mane)[2], `M-14.4 ${y - 30}q2.4 3 2 7`, 0.6);
  for (const [lx, a, k] of [[-16, -0.6, 1], [-12, -0.2, 0], [9, 0.5, 1], [13, 0.2, 0]]) { const L = A.limb(lx, y - 3, Math.PI + a, 13, 3.6, 2.4, k ? 3 : -2); s += A.P(k ? bt[1] : bt[0], L.d) + A.P('#4a3a2a', A.circ(L.tip[0], L.tip[1], 1.6)); }
  s += A.P(_gfT(mane)[1], `M14 ${y - 9}q8 -2 9 6q-4 -2 -8 0z`);
  if (rider && rider.body) s += rider.body;   // (the rider's top half, sat down: the saddle, drawn next, covers the hips)
  s += A.P(st[1], `M-8 ${y - 16}q6 -5 14 0l-1 6q-6 2 -12 0z`) + A.P(st[0], `M-7.4 ${y - 15.6}q5.6 -4.4 12.6 0l-0.8 4.6q-5.6 1.6 -11 0z`) + A.S(GFA_PAL.gold, 0.9, `M-8 ${y - 10}q7 2 13 0`, 0.9);
  s += A.S(GFA_PAL.gold, 0.8, `M-21 ${y - 28}l6 2M-19 ${y - 22}l12 4`, 0.85);   // (the bridle)
  if (rider && rider.leg) s += rider.leg;
  return `<g data-h="1">${s}</g>`;
}
/** A rider in their own colours on a horse: { body, leg }, side on and facing the way the horse goes (left), sat in the saddle: the top
 *  half (jumper, head, hair, a hat if they wear one, a hand on the pole) and one leg down the near side. Drawn here from the look's
 *  colours (the walker's own figure drew nothing inside a horse's sprite). */
function _gfRiderCols(avatar) {
  let a = null; try { a = typeof profileAvatarNormalize === 'function' ? profileAvatarNormalize(avatar) : null; } catch (e) { a = null; }
  const hex = (tab, v, d) => { if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) return v; const t = tab && v ? tab[v] : null; return t && t.hex ? t.hex : d; };
  const skin = typeof PF_SKIN !== 'undefined' ? PF_SKIN : null, hair = typeof PF_HAIR !== 'undefined' ? PF_HAIR : null, cloth = typeof PF_CLOTH !== 'undefined' ? PF_CLOTH : null;
  return { skin: hex(skin, a && a.skin, '#e2b48c'), hair: hex(hair, a && a.hairCol, '#4a3324'), top: hex(cloth, a && a.topCol, '#2e4a7a'), legs: hex(cloth, a && a.bottomCol, '#3a4a6a'), shoes: hex(cloth, a && a.shoesCol, '#2a2420'),
    hat: a && a.hat && a.hat !== 'none' ? hex(cloth, a.hatCol, '#c8453a') : null, bald: !!(a && /^(none|bald|shaved)$/.test(String(a.hair || ''))) };
}
function gardenFairRiderSvg(avatar) {
  try {
    const A = GART, c = _gfRiderCols(avatar), t = _gfT(c.top), k = _gfT(c.skin);
    let b = A.P(t[0], A.rrect(-4.6, -51, 9, 16, 3.6)) + A.P(t[1], A.rrect(0.6, -50.4, 3.6, 15, 3), 0.7);   // (the jumper; its far side in shade)
    b += A.S(t[1], 2.8, 'M-1.6 -47q-4 4 -7 6.4', 1) + A.P(k[0], A.circ(-8.8, -40.6, 1.7));   // (the near arm, a hand on the pole's brass)
    b += A.P(k[1], A.rect(-1.8, -54, 3.4, 3.4)) + A.P(k[0], A.circ(-1, -57.8, 5)) + A.P(k[1], A.circ(1, -57.4, 1.1), 0.8) + A.P('#2a2018', A.circ(-4.3, -58.2, 0.75));
    if (!c.bald) b += A.P(c.hair, 'M-6 -58.8q-0.4 -6.2 5.2 -6.6q5.6 0 6.2 5.6q0.2 3 -1.4 5.4q-0.8 -4.6 -3.8 -5.2q-3.2 1.6 -6.2 0.8z');
    if (c.hat) b += A.P(c.hat, 'M-6.2 -61.6q0.2 -5.2 5.4 -5.4q5.4 0.2 5.6 5.4z') + A.P(_gfT(c.hat)[1], A.rect(-8.4, -62.2, 9.6, 1.5));
    const leg = A.P(_gfT(c.legs)[0], 'M-3.4 -36q-2.2 7 -0.4 12.4l3.6 -0.4q-1.4 -5.6 0.6 -11.4z') + A.P(c.shoes, A.ell(-1.6, -23.4, 3, 1.5));
    return { body: b, leg };
  } catch (e) { return null; }
}
function _gfHorsePos(i, ang, out) {
  const C = GFA_CAR, a = ang + i * Math.PI / 4, o = out || {};
  o.x = Math.cos(a) * C.hx; o.y = C.cy + Math.sin(a) * C.hy; o.front = Math.sin(a) > 0; o.dir = -Math.sin(a) <= 0 ? 1 : -1; o.a = a;
  return o;
}
/* ---------- the strength bell (a tower 4.4 H, its scale, the bell; the striker on its stone foot; the puck its own sprite) ---------- */
const GFA_BELL = Object.freeze({ top: -176, scaleTop: -160, scaleBot: -22 });
function _gfBellSvg(look) {
  const A = GART, B = GFA_BELL, red = _gfT(GFA_PAL.red), cream = _gfT(GFA_PAL.cream), gold = _gfT(GFA_PAL.gold), stone = _gfT('#9a968a'), lit = look === 'lit';
  let s = _gfFoot(46, 'bell', true, 7);
  // the stone foot, bolted
  s += A.P(stone[1], A.rrect(-15, -9, 30, 10, 2)) + A.P(stone[0], A.rrect(-15, -9, 27, 8, 2)) + A.P(stone[2], A.rect(-15, -9, 30, 2), 0.7) + A.P('#4a4e52', A.circ(-10, -4.6, 1.1) + A.circ(10, -4.6, 1.1));
  // the tower: a tall post in red and cream bands, the scale board on its face with the words up it
  s += A.P(red[1], A.rect(-6, B.top + 8, 12, -B.top - 16)) + A.P(red[0], A.rect(-6, B.top + 8, 8.4, -B.top - 16));
  for (let y = B.top + 14; y < -12; y += 22) s += A.P(cream[0], A.rect(-6, y, 12, 6), 0.95) + A.P(cream[1], A.rect(2.4, y, 3.6, 6), 0.6);
  s += A.P(cream[1], A.rrect(-4.6, B.scaleTop, 9.2, B.scaleBot - B.scaleTop, 1.6)) + A.P('#fbf6ea', A.rrect(-4, B.scaleTop + 0.6, 7.2, B.scaleBot - B.scaleTop - 1.2, 1.4));
  s += A.S('#8a6a2a', 1.2, `M0 ${B.scaleTop + 2}V${B.scaleBot - 2}`, 0.9);   // (the puck's wire)
  const words = ['Tickle', 'Not bad', 'Strong', 'Mighty'];
  words.forEach((w, i) => { const y = B.scaleBot - 18 - i * 30; s += A.S('#c8453a', 0.8, `M-4 ${y}h-3M4 ${y}h3`, 0.9) + `<text x="9" y="${y + 2.4}" font-size="5.2" font-family="Georgia,serif" font-style="italic" font-weight="600" fill="#5a2a1e">${w}</text>`; });
  // the bell under a little crown, a lamp each side
  s += A.P(gold[1], `M-9 ${B.top + 8}q0 -12 9 -12q9 0 9 12z`) + A.P(gold[0], `M-8 ${B.top + 7}q0 -10 7 -10.6q7 0.6 8 9.6z`) + A.P(gold[2], A.ell(-3, B.top + 1, 1.8, 3), 0.7) + A.P(gold[3], A.ell(0, B.top + 8.6, 9.6, 1.8));
  s += A.P(red[0], `M-7 ${B.top - 4}l3 -6l4 4l4 -4l3 6z`) + A.P(GFA_PAL.gold, A.circ(0, B.top - 11, 1.6));
  s += `<g class="gfa-flag" style="animation-delay:-0.5s">${A.P(GFA_PAL.green, `M0.6 ${B.top - 22}l9 2l-9 2.6z`)}</g>` + _gfPole(0, B.top - 23, B.top - 11, '#6a4a2e', 1.3);
  s += _gfBulbs(0, B.top + 14, 11, 2, 0, Math.PI, 5, lit);
  // the striker lever on the foot, and the mallet leaning on it
  s += A.P('#4a4e52', A.rrect(-20, -14, 14, 4, 1.4)) + A.P('#7a7e82', A.rect(-20, -14, 14, 1.2), 0.8) + A.P(red[0], A.ell(-22, -12, 3.4, 2.6));
  if (look !== 'shut') s += A.S('#6a4a2a', 2.2, 'M16 -2L22 -30') + A.P('#8a5a2e', A.rrect(16, -38, 13, 8, 1.6)) + A.P('#c08a4e', A.rect(16, -38, 13, 2.2), 0.8);
  if (look === 'shut') s += A.P('#8a7a5a', A.rrect(-7.6, B.scaleTop - 4, 15.2, B.scaleBot - B.scaleTop + 8, 3), 0.92);
  return s;
}
function _gfPuckSvg() { const A = GART; return A.P('#6a4a1a', A.rrect(-4.6, -3.6, 9.2, 6, 2.4)) + A.P('#e8c060', A.rrect(-4.2, -3.6, 8, 5, 2.2)) + A.P('#fff4c8', A.ell(-1.6, -2.4, 1.6, 0.9), 0.9); }
/* ---------- hook-a-duck (a round-ended trough on trestles, water going round, a little canopy; the ducks between its back and front) ---------- */
/* The trough, seen from above at the garden's angle: its back rim at -27, the water between that and the front rim at -17, the front
   wall's painted face from -17 down to -7, on trestles. The ducks sit on the water between the two sprites. */
function _gfDucksBack(look) {
  const A = GART, W = 40, blue = _gfT('#3f7fa8'), water = look === 'shut' ? '#4a6a7a' : '#5aa4c0';
  // (its own sprite stands 0.7 cells behind the foot: the trough's back wall, inside, and the water)
  let s = A.P(blue[1], `M${-W} -17q0 -10 10 -10h${W * 2 - 20}q10 0 10 10z`) + A.P(blue[2], `M${-W + 1} -17q0 -9 9.4 -9h${W * 2 - 20}q9 0 9.6 9z`, 0.5);
  s += A.P(A.mix(water, '#1a3a4a', 0.25), `M${-W + 3} -17q0 -7.6 8 -7.6h${W * 2 - 22}q8 0 8 7.6z`) + A.P(water, `M${-W + 3.6} -17q0 -6.4 7.6 -6.4h${W * 2 - 22.4}q7.4 0 7.6 6.4z`);
  s += A.P('#ffffff', `M${-W + 12} -21.6q9 -1.2 18 0M${W - 28} -20q8 -1 14 0M-6 -19q5 -0.8 10 0`, 0.35);
  return `<g transform="translate(0 ${A.f1(0.7 * GARDEN_WORLD.cellH)})">${s}</g>`;
}
function _gfDucksFront(look) {
  const A = GART, W = 40, blue = _gfT('#3f7fa8'), red = _gfT(GFA_PAL.red), cream = _gfT(GFA_PAL.cream), lit = look === 'lit';
  let s = _gfFoot(W * 2.2, 'ducks', true, 8);
  // trestles, the front wall of the trough with a painted band of stars, the wet rim, splashes on the grass
  for (const x of [-W + 8, W - 8]) s += A.S(_gfT(GFA_PAL.wood)[1], 2.2, `M${x - 4} 0l4 -8l4 8`);
  s += A.P(blue[1], `M${-W} -7h${W * 2}v-8q0 -2 -2 -2h${-(W * 2 - 4)}q-2 0 -2 2z`) + A.P(blue[0], `M${-W} -7.4h${W * 2 - 4}v-7.4q0 -1.6 -1.6 -1.6h${-(W * 2 - 8)}q-2 0 -2 1.6z`);
  for (let i = 0; i < 7; i++) s += A.P('#f4e4a8', A.star(-W + 7 + i * 11, -11.6, 5, 2, 0.8, 0), 0.85);
  s += A.P('#a8d8ea', A.rect(-W + 2, -17.4, W * 2 - 4, 1.4), 0.85) + A.P('#5aa4c0', A.ell(-W * 0.6, 1.4, 4, 1.1) + A.ell(W * 0.5, 2, 3, 0.9), 0.5);
  // four posts and a striped canopy (2.2 H)
  for (const x of [-W + 1, W - 1]) s += _gfPole(x, -86, -9, GFA_PAL.wood, 3.4);
  s += _gfAwning(-W - 6, W + 6, -92, -80, [GFA_PAL.red, GFA_PAL.cream], 7, 'duck');
  s += _gfSign('Hook-a-Duck', 0, -78, 58, 11, '#fbf0d8');
  if (lit) s += _gfBulbs(0, -80, W, 2, 0, Math.PI, 6, true);
  if (look === 'shut') s += A.P('#8a7a5a', A.rrect(-W + 3, -30, W * 2 - 6, 22, 3), 0.9);
  void red; void cream; return s;
}
function _gfDuckSvg(i) {
  const A = GART, c = ['#f2c43a', '#f2c43a', '#e8b030', '#f6d050', '#f2c43a', '#ecbe36'][i % 6], t = _gfT(c);
  return `<g class="gfa-bob" style="animation-delay:-${(i * 0.37).toFixed(2)}s">${A.P('#3a6a8a', A.ell(0, 0.8, 6, 1.6), 0.3)}${A.P(t[1], 'M-5 -1q-1 -5 4 -5h4q4 0 3 5z')}${A.P(t[0], 'M-4.6 -1.6q-0.6 -4 3.6 -4h3.6q3 0 2.6 4z')}${A.P(t[1], A.circ(3, -7.4, 2.8))}${A.P(t[0], A.circ(2.6, -7.8, 2.3))}${A.P('#e8742a', 'M5 -7.6l3 0.6l-3 1z')}${A.P('#1a1612', A.circ(3.6, -8.4, 0.55))}</g>`;
}
/* ---------- ring-toss (low: a trestle of bottles under a striped cloth, a sign on a post) ---------- */
function _gfRingsSvg(look) {
  const A = GART, W = 38, cl = _gfT(GFA_PAL.green), cream = _gfT(GFA_PAL.cream), wood = _gfT(GFA_PAL.wood);
  let s = _gfFoot(W * 2.2, 'rings', true, 7);
  s += A.P(cl[1], `M${-W} -16h${W * 2}l-2 16h${-(W * 2 - 4)}z`) + A.P(cl[0], `M${-W} -16h${W * 2 - 5}l-1.6 14.6h${-(W * 2 - 8)}z`);
  for (let i = 0; i < 6; i++) s += A.P(cream[0], `M${-W + 3 + i * 12.6} -16h6l-0.8 15h-4.4z`, 0.85);
  s += A.P(wood[1], A.rect(-W - 1, -19, W * 2 + 2, 3.4)) + A.P(wood[2], A.rect(-W - 1, -19, W * 2 + 2, 1.2), 0.8);
  // bottles in two rows
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
    const x = -W + 7 + i * 12.6 + row * 6, y = -19 - row * 4, c = [GFA_PAL.green, '#6a4a2a', '#3f7a8a'][(i + row) % 3], t = _gfT(c);
    s += A.P(t[1], A.rrect(x - 2.6, y - 9, 5.2, 9, 1.8)) + A.P(t[0], A.rrect(x - 2.2, y - 8.6, 3.6, 8, 1.4)) + A.P(t[1], A.rect(x - 1, y - 13, 2, 4.4)) + A.P('#ffffff', A.rect(x - 1.6, y - 7.6, 0.8, 4.4), 0.5);
  }
  // the sign on its post, a stack of rings on the end
  s += _gfPole(W - 3, -46, -16, '#6a4a2e', 2.4) + _gfSign('Hoopla', W - 3, -58, 34, 11, '#fbf0d8');
  for (let i = 0; i < 4; i++) s += A.S([GFA_PAL.red, GFA_PAL.gold, GFA_PAL.navy, GFA_PAL.cream][i], 1.8, A.ell(-W + 6, -21.6 - i * 1.6, 4.4, 1.3));
  if (look === 'shut') s += A.P('#8a7a5a', `M${-W - 2} -30h${W * 2 + 4}l-2 30h${-(W * 2)}z`, 0.9);
  return s;
}
function _gfRingSvg(c) { return GART.S(c || GFA_PAL.red, 1.8, GART.ell(0, -1.3, 4.4, 1.3)); }
/* ---------- the coconut shy (a back cloth, five coconuts in cups on posts, a rope at the throwing line) ---------- */
function _gfCoconutSvg(look) {
  const A = GART, W = 50, cl = _gfT('#3a6a4a'), wood = _gfT(GFA_PAL.wood);
  let s = _gfFoot(W * 2.2, 'coco', true, 9) + A.P('#d8c890', A.ell(0, -2, W * 0.9, 6), 0.5);   // (straw underfoot)
  s += _gfPole(-W + 2, -82, 0, GFA_PAL.wood) + _gfPole(W - 2, -82, 0, GFA_PAL.wood);
  s += A.P(cl[1], A.rect(-W + 4, -78, W * 2 - 8, 60)) + A.P(cl[0], A.rect(-W + 4, -78, W * 1.4, 60), 0.9);
  for (let i = 0; i < 5; i++) s += A.P(wood[1], A.rect(-W + 12 + i * 19, -30, 3.4, 30)) + A.P(wood[2], A.rect(-W + 12 + i * 19, -30, 1.2, 30), 0.7) + A.P('#c8a060', `M${-W + 9.6 + i * 19} -30h8l-1.4 -3h-5.2z`);
  s += _gfAwning(-W - 6, W + 6, -94, -82, [GFA_PAL.green, GFA_PAL.cream], 8, 'coco') + _gfSign('Coconut Shy', 0, -80, 64, 11, '#fbf0d8');
  if (look === 'shut') s += _gfCover(-W + 4, W - 4, -78, -18);
  return s;
}
function _gfCoconutBallSvg() { const A = GART; return A.P('#5a3a1e', A.circ(0, -4.6, 4.6)) + A.P('#7a5230', A.circ(-0.6, -5.2, 3.8)) + A.S('#3a2410', 0.6, 'M-3 -6q1 -2 3 -2M-1 -3q2 1 4 -1', 0.7); }
/* ---------- the fortune tent and the souvenir stall (on a fair ground with room for them; on v5 they are aboard the boat) ---------- */
function _gfTentSvg(look) {
  const A = GART, W = 42, pl = _gfT(GFA_PAL.plum), gold = _gfT(GFA_PAL.gold), lit = look === 'lit';
  let s = _gfFoot(W * 2.2, 'tent', true, 9);
  s += A.P(pl[1], `M${-W} 0q4 -40 ${W} -96q${W - 4} 56 ${W} 96z`) + A.P(pl[0], `M${-W + 2} -1q5 -38 ${W - 3} -93q-6 50 -4 93z`);
  for (let i = 0; i < 7; i++) s += A.P(gold[0], A.star(-W * 0.6 + i * 12, -24 - (i % 3) * 18, 5, 2.4, 1, 0), 0.85);
  // the open flap, Hepzie inside by her glass
  s += A.P('#1a1424', `M-14 0q2 -30 14 -50q12 20 14 50z`) + A.P(pl[2], `M-14 0q2 -30 14 -50l-5 50z`, 0.7);
  if (look !== 'shut') s += `<g transform="translate(2 0) scale(0.92)">${gardenFairFolkSvg('hepzie')}</g>` + A.P(lit ? '#c8f0ff' : '#a8d0e0', A.circ(10, -14, 4), 0.9) + A.P('#ffffff', A.circ(9, -15.4, 1.2), 0.8);
  s += A.S(GFA_PAL.rope, 0.8, `M${-W} 0L${-W - 10} 2M${W} 0L${W + 10} 2`, 0.9) + A.P('#6a4a2e', A.rect(-W - 11, 0, 2, 3) + A.rect(W + 9, 0, 2, 3));   // (guy ropes, pegged)
  s += _gfPole(0, -110, -94, '#6a4a2e', 1.4) + `<g class="gfa-flag">${A.P(GFA_PAL.gold, 'M0.6 -110l8 2l-8 2.4z')}</g>` + _gfSign('Old Hepzie', 0, -70, 50, 11, '#fbf0d8');
  return s;
}
function _gfSouvenirSvg(look) {
  const A = GART, W = 42, wood = _gfT(GFA_PAL.wood);
  let s = _gfFoot(W * 2.2, 'souv', true, 8);
  s += A.P(wood[1], A.rrect(-W, -26, W * 2, 26, 1.6)) + A.P(wood[0], A.rrect(-W, -26, W * 2 - 5, 23, 1.6)) + A.P(wood[2], A.rect(-W, -26, W * 2, 2.2), 0.8);
  s += _gfBunting(-W + 4, -40, W - 4, -40, 3, 'sv') + A.P('#c8453a', A.circ(-20, -31, 3.4)) + A.S('#6a4a2a', 0.9, 'M-20 -34v-5') + A.P('#c8453a', A.circ(-12, -31, 3.4)) + A.S('#6a4a2a', 0.9, 'M-12 -34v-5');   // toffee apples
  s += A.P(GFA_PAL.plum, 'M4 -26l6 -10l6 10z') + A.P('#e8b030', 'M22 -26l4 -14l4 14z');
  s += _gfPole(-W + 2, -74, -2) + _gfPole(W - 2, -74, -2) + _gfAwning(-W - 6, W + 6, -86, -70, [GFA_PAL.teal, GFA_PAL.cream], 7, 'souv') + _gfSign('Souvenirs', 0, -68, 54, 11, '#fbf0d8');
  if (look === 'shut') s += _gfCover(-W + 3, W - 3, -66, -27);
  return s;
}
/* ---------- the showboat (4.4 cells, about 5 H long: what fits between a landing and what else is in the water): a painted hull, the
   open foredeck by the landing under its awning (the souvenir counter, when it is aboard), the cabin with round windows (Old Hepzie's,
   a star on its door, when she is aboard), a funnel aft, bunting bow to stern on a short mast, lanterns; moored: the gangway down to
   the landing and a mooring rope. Sailing in or out: a bow wave, no gangway, the shutters closed. ---------- */
function gardenFairBoatSvg(look, aboard, side) {
  const A = GART, L = 104, hull = _gfT('#2a3a4a'), red = _gfT(GFA_PAL.red), cream = _gfT(GFA_PAL.cream), gold = _gfT(GFA_PAL.gold), wood = _gfT('#a87c4a');
  const lit = look === 'lit' || look === 'sail', open = look === 'up' || look === 'lit', moored = look !== 'sail', flip = side === 'w';
  // (her words are drawn last and never mirrored: on the landing's west side she is drawn the other way round, her name still reads)
  let s = '', words = '';
  const say = (cx, fn) => { words += fn(flip ? -cx : cx); };
  // the water round her: a soft dark under the hull, ripples, the bow wave when sailing
  s += A.P('#0a2a3a', A.ell(0, 3, L + 6, 8), 0.22) + `<g class="gda-ripple">${A.S('#e8f6fa', 1, A.ell(0, 2, L + 12, 9), 0.4)}</g>`;
  if (!moored) s += A.P('#ffffff', `M${-L - 4} 0q-10 -2 -16 2q8 1 16 1z`, 0.6);
  // the hull: dark with a gold stripe and a red boot top, the name at the stern
  s += A.P(hull[1], `M${-L} -17Q${-L - 5} -6 ${-L + 8} 2L${L - 12} 2Q${L + 2} -4 ${L} -17z`) + A.P(hull[0], `M${-L + 2} -17Q${-L - 2} -7 ${-L + 9} 0L${L - 13} 0Q${L - 2} -5 ${L - 2} -17z`);
  s += A.P(red[0], `M${-L + 6} -2h${L * 2 - 20}l-2 2.6h${-(L * 2 - 24)}z`) + A.P(gold[0], A.rect(-L + 2, -14, L * 2 - 4, 2)) + A.P(gold[2], A.rect(-L + 2, -14, L * 2 - 4, 0.7), 0.8);
  say(L - 30, (x) => `<text x="${x}" y="-5" text-anchor="middle" font-size="6.6" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#f2d27a">Merry Wanderer</text>`);
  for (let i = 0; i < 4; i++) s += A.P('#1a2430', A.circ(-L + 26 + i * 22, -8, 1.8), 0.7);
  // the deck; the open foredeck by the landing (the souvenir counter under its awning); the cabin; the funnel aft
  s += A.P(wood[1], A.rect(-L + 4, -21, L * 2 - 8, 5)) + A.P(wood[2], A.rect(-L + 4, -21, L * 2 - 8, 1.3), 0.8);
  const hz = aboard.includes('fortune'), sv = aboard.includes('souvenir');
  s += _gfPole(-L + 9, -80, -21, '#6a4a2e', 2.4) + _gfPole(-L + 62, -80, -21, '#6a4a2e', 2.4) + _gfAwning(-L + 3, -L + 68, -88, -76, [GFA_PAL.red, GFA_PAL.cream], 6, 'boat');
  if (sv) {
    s += A.P(wood[1], A.rrect(-L + 12, -37, 48, 16, 1.6)) + A.P(wood[0], A.rrect(-L + 12, -37, 44, 14, 1.6)) + A.P(wood[2], A.rect(-L + 12, -37, 48, 1.3), 0.8);
    say(-L + 36, (x) => _gfSign('Souvenirs', x, -73, 46, 10, '#fbf0d8'));
    if (open) s += A.P(GFA_PAL.red, A.circ(-L + 19, -41, 2.8)) + A.S('#6a4a2a', 0.8, `M${-L + 19} -43.6v-5`) + A.P(GFA_PAL.red, A.circ(-L + 26, -41, 2.8)) + A.S('#6a4a2a', 0.8, `M${-L + 26} -43.6v-5`) + A.P(GFA_PAL.plum, `M${-L + 34} -37l5 -10l5 10z`) + A.P(GFA_PAL.gold, `M${-L + 47} -37l3 -12l3 12z`) + _gfBunting(-L + 14, -60, -L + 58, -60, 3, 'svb');
    else s += _gfCover(-L + 12, -L + 60, -58, -21);
  }
  const cx0 = -L + 72, cw = 92;
  s += A.P(cream[1], A.rrect(cx0, -56, cw, 36, 2)) + A.P(cream[0], A.rrect(cx0, -56, cw - 6, 33, 2)) + A.P(red[0], A.rect(cx0 - 2, -60, cw + 4, 6)) + A.P(red[3], A.rect(cx0 - 2, -55, cw + 4, 1.4), 0.4);
  for (let i = 0; i < 4; i++) { const px = cx0 + 34 + i * 15; s += A.P('#3a5a6a', A.circ(px, -40, 4.2)) + A.P(lit ? '#ffe9a8' : '#a8c8d8', A.circ(px, -40, 3.2), lit ? 0.95 : 0.8) + A.P('#ffffff', A.circ(px - 1.3, -41.3, 0.9), 0.6); }
  if (hz) { s += A.P(GFA_PAL.plum, A.rrect(cx0 + 5, -53, 14, 32, 2)) + A.P(gold[0], A.star(cx0 + 12, -46, 5, 3, 1.2, 0)); say(cx0 + 50, (x) => _gfSign('Old Hepzie', x, -74, 50, 10, '#fbf0d8')); if (open) s += A.P('#1a1424', A.rrect(cx0 + 6, -50, 12, 29, 1.6)) + `<g transform="translate(${cx0 + 12} -21) scale(0.66)">${gardenFairFolkSvg('hepzie')}</g>`; }
  s += A.P('#3a3a40', A.rrect(L - 30, -98, 11, 42, 2)) + A.P('#5a5a62', A.rect(L - 30, -98, 3.6, 42), 0.8) + A.P(red[0], A.rect(L - 31, -102, 13, 5.4));
  if (!moored || open) s += `<g class="gfa-smoke">${A.P('#e8e4dc', A.ell(L - 23, -110, 5.6, 4), 0.5)}${A.P('#e8e4dc', A.ell(L - 18, -119, 7.4, 5.2), 0.35)}</g>`;
  s += _gfPole(-L + 66, -104, -60, '#6a4a2e', 2) + _gfBunting(-L + 3, -80, -L + 66, -102, 5, 'bow') + _gfBunting(-L + 66, -102, L - 26, -96, 5, 'mid') + _gfBunting(L - 18, -96, L - 4, -26, 5, 'stern');
  for (const x of [-L + 5, L - 8]) s += A.P('#3a3a40', A.rrect(x - 3, -32, 6, 9, 1.6)) + A.P(lit ? '#ffe28a' : '#d8c8a0', A.rrect(x - 2.2, -31, 4.4, 6.4, 1.2), lit ? 1 : 0.7);
  // moored alongside: the gangway down to the landing, a mooring rope to it; at anchor off the landing's end: her anchor rope
  if (moored && side === 's') s += A.S(GFA_PAL.rope, 1.1, `M${-L + 6} -14q-7 8 -5 17`, 0.9) + A.S('#e8f6fa', 0.8, A.ell(-L + 1, 3, 4, 1.2), 0.5);
  else if (moored) s += A.P(wood[1], `M${-L - 2} -21l-18 7v3l18 -6z`) + A.P(wood[2], `M${-L - 2} -21l-18 7v1l18 -6.6z`, 0.8) + A.S(GFA_PAL.rope, 1.1, `M${-L + 4} -15q-12 9 -26 5`, 0.9);
  return (flip ? `<g transform="scale(-1 1)">${s}</g>` : s) + words;
}
/* ---------- glows (the night: warm pools under the lamps) ---------- */
function gardenFairGlowsOf(r) {
  const W = GARDEN_WORLD, out = [], g = (dx, dy, rad, c) => `<circle cx="${dx}" cy="${dy}" r="${rad}" fill="${c || '#ffc768'}" opacity="0.22"/><circle cx="${dx}" cy="${dy}" r="${Math.round(rad * 0.4)}" fill="#ffe2a0" opacity="0.4"/>`;
  if (r.kind === 'carousel') out.push({ id: 'gfa-g-car', x: r.x, y: r.y, svg: g(0, -110, 92) + `<circle cx="0" cy="-60" r="60" fill="#ffd27a" opacity="0.12"/>` });
  else if (r.kind === 'games-booth') out.push({ id: 'gfa-g-booth', x: r.x, y: r.y, svg: g(-14, -30, 46) });
  else if (r.kind === 'strength-bell') out.push({ id: 'gfa-g-bell', x: r.x, y: r.y, svg: g(0, -160, 34) });
  else if (r.kind === 'duck-pond') out.push({ id: 'gfa-g-duck', x: r.x, y: r.y, svg: g(0, -70, 44) });
  else if (r.kind === 'fortune-tent') out.push({ id: 'gfa-g-tent', x: r.x, y: r.y, svg: g(4, -26, 36, '#c8a8ff') });
  else if (r.kind === 'fair-barge') { const f = r.side === 'w' ? -1 : 1; out.push({ id: 'gfa-g-boat', x: r.x, y: r.y, svg: g(-70 * f, -44, 46) + g(30 * f, -50, 44) }); }
  else if (r.kind === 'coconut-shy' || r.kind === 'souvenir-stall' || r.kind === 'ring-toss') out.push({ id: 'gfa-g-' + r.piece, x: r.x, y: r.y, svg: g(0, -50, 40) });
  else if (r.kind === 'show-marquee' || r.kind === 'show-tables') out.push({ id: 'gfa-g-' + r.piece, x: r.x, y: r.y, svg: g(-30, -70, 48) + g(34, -70, 44) });   // (step 2: the Show's lamps)
  void W; return out;
}
/* ---------- the parts each piece is drawn in (sprites) ---------- */
function gardenFairParts(r, look) {
  const cw = GARDEN_WORLD.cellW, ch = GARDEN_WORLD.cellH;
  if (look === 'packed') {
    const accent = r.kind === 'carousel' ? _gfPackedHorse() : r.kind === 'strength-bell' ? GART.P('#c8453a', GART.rrect(-6, -40, 12, 40, 2)) + GART.P('#e2b03a', GART.ell(0, -44, 8, 5)) : '';
    return [{ part: 'packed', sig: r.kind, svg: () => _gfPacked(r.w * cw, r.piece, accent), hit: 0 }];
  }
  switch (r.kind) {
    case 'games-booth': return [
      { part: 'back', sig: look, dy: -0.9, svg: () => _gfBoothBack(look), hit: 0 },
      { part: 'front', sig: look, svg: () => _gfBoothFront(look), hit: 1.1, hitUp: 40, label: 'The games booth' }];
    case 'carousel': {
      const parts = [
        { part: 'floor', sig: look, dy: -2.4, svg: () => _gfCarFloor(look), hit: 0 },
        { part: 'column', sig: look, dy: GFA_CAR.cy / ch, svg: () => _gfCarColumn(look), hit: 0 },
        { part: 'roof', sig: look, z: 0.06, svg: () => _gfCarRoof(look), hit: 1.9, hitUp: 70, label: 'The carousel' }];
      // (riderless: a rider is a sprite of its own that follows its horse, -3games.js _gfgRiderSprite)
      if (look !== 'shut') for (let i = 0; i < 8; i++) parts.push({ part: 'horse' + i, sig: 'h', svg: () => _gfHorseSvg(i, ''), hit: 0, update: (dt, S) => { if (typeof gardenFairHorseFrame === 'function') gardenFairHorseFrame(i, r, S); } });
      return parts;
    }
    case 'strength-bell': return [{ part: 'tower', sig: look, svg: () => _gfBellSvg(look), hit: 0.6, hitUp: 60, label: 'The strength bell' }, { part: 'puck', sig: 'p', svg: _gfPuckSvg, hit: 0, dy: 0.01, z: 0.02, update: (dt, S) => { if (typeof gardenFairPuckFrame === 'function') gardenFairPuckFrame(r, S); } }];
    case 'duck-pond': {
      const parts = [{ part: 'water', sig: look, dy: -0.7, svg: () => _gfDucksBack(look), hit: 0 }, { part: 'front', sig: look, svg: () => _gfDucksFront(look), hit: 1, hitUp: 30, label: 'Hook-a-duck' }];
      if (look !== 'shut') for (let i = 0; i < 6; i++) parts.push({ part: 'duck' + i, sig: 'd', svg: () => _gfDuckSvg(i), hit: 0, update: (dt, S) => { if (typeof gardenFairDuckFrame === 'function') gardenFairDuckFrame(i, r, S); } });
      return parts;
    }
    case 'ring-toss': return [{ part: 'table', sig: look, svg: () => _gfRingsSvg(look), hit: 1, hitUp: 20, label: 'Ring-toss' }];
    case 'coconut-shy': return [{ part: 'shy', sig: look, svg: () => _gfCoconutSvg(look), hit: 1.1, hitUp: 40, label: 'The coconut shy' }].concat(look === 'shut' ? [] : [0, 1, 2, 3, 4].map(i => ({ part: 'nut' + i, sig: 'n', svg: _gfCoconutBallSvg, hit: 0, dx: (-50 + 13.7 + i * 19) / cw, dy: 0.02, z: 0.03, lift: 29, update: (dt, S) => { if (typeof gardenFairNutFrame === 'function') gardenFairNutFrame(i, r, S); } })));
    case 'fortune-tent': return [{ part: 'tent', sig: look, svg: () => _gfTentSvg(look), hit: 1, hitUp: 40, label: 'Old Hepzie’s tent' }];
    case 'souvenir-stall': return [{ part: 'stall', sig: look, svg: () => _gfSouvenirSvg(look), hit: 1, hitUp: 40, label: 'The souvenir stall' }];
    case 'fair-organ': case 'busker': return [{ part: 'pitch', sig: look, svg: () => (typeof _GAW_ART !== 'undefined' && _GAW_ART.busker ? _GAW_ART.busker({}, false, {}, null) : ''), hit: 0 }];
  }
  return typeof gardenFairParts2 === 'function' ? gardenFairParts2(r, look) : [];   // (step 2's pieces: the yard's covers, the agility ring, the Show)
}
function _gfPackedHorse() { return `<g transform="translate(8 -16) scale(0.8)">${_gfHorseSvg(0, '').replace(/<path fill="#8a6a2a"[^>]*\/>/, '')}</g>`; }
/* ---------- the fair folk, in the cast's kit (94-garden-art-g-cast.js _gcaKit): Mrs Tumble the showwoman, Burr her son (red squirrels),
   Old Hepzie (a tortoise). Faced right, feet at 0,0, the cast's idle motion (its CSS classes) ---------- */
function _gfaTumble(K) {
  const { A, P, S, form, strokes, eye, G } = K, fur = '#c0602a', coat = '#b0302a', ft = K.T(fur), ct = K.T(coat);
  const legs = _gcaLegs(K, { x: 0, gap: 4, hy: -10, w: 3.6, c: '#2a2026', fc: '#2a2026', foot: 3, toe: 3.6 });
  // the enormous tail, curling up behind her
  const tail = form(fur, 'M-6 -10C-22 -8 -30 -24 -26 -40C-22 -54 -10 -56 -6 -48C-12 -46 -16 -36 -12 -28C-10 -22 -6 -18 -4 -14z', 'M-6.6 -11C-20 -10 -27 -24 -24 -38C-21 -50 -11 -53 -7.6 -47C-13 -44 -15 -36 -11.4 -28C-9.4 -22 -6 -18 -5 -14.4z', 'M-22 -40C-20 -50 -13 -52 -10 -49C-15 -46 -18 -42 -19 -36z', 0.55) + strokes(-17, -32, 8, 15, 34, 2.2, -0.4, ft[2], 0.6, 0.45);
  let body = form(coat, 'M-10 -9C-12 -22 -9 -34 1 -36C10 -36 13 -24 11 -9C5 -5 -5 -5 -10 -9z', 'M-9.4 -10C-11 -22 -8.4 -33 1 -34.6C9 -34.6 11.6 -23 9.8 -10C4.6 -6.6 -5 -6.6 -9.4 -10z', 'M-8 -14C-9 -24 -6 -31 -1 -33C-5 -27 -7 -21 -6.6 -13z', 0.5);
  body += P('#f2e4c8', 'M-1 -34L2 -34L3 -10L0 -9z') + P(GFA_PAL.gold, A.circ(4.4, -28, 0.9) + A.circ(4.6, -22, 0.9) + A.circ(4.8, -16, 0.9) + A.circ(-2.6, -28, 0.9) + A.circ(-2.8, -22, 0.9)) + strokes(0, -22, 8, 11, 18, 1.6, 0.1, ct[2], 0.5, 0.2);
  body += P(ct[1], 'M-10 -12C-12 -6 -11 -2 -8 -1L-6 -9z') + P(ct[1], 'M10 -12C12 -6 11 -2 8 -1L6 -9z');   // (the coat's tails)
  let head = form(fur, A.ell(2, -40, 8, 7.2), A.ell(1.4, -40.6, 7.2, 6.4), 'M-3 -45C0 -47.6 4 -47.6 6 -46C2 -46 -1 -45 -2.6 -43z', 0.6);
  head += P('#f2e4c8', A.ell(5.6, -37.4, 3.6, 2.8)) + P('#2a1a14', A.ell(9.4, -38.6, 1.1, 0.9)) + eye(5, -41.4, 1) + strokes(1, -40, 6, 5, 16, 1.2, -0.3, ft[2], 0.45, 0.4);
  head += P(ft[1], 'M-3 -45l-2 -6l4 3z') + P(ft[0], 'M-2.4 -45.4l-1.6 -4.6l3 2.4z');   // (an ear, tufted)
  // the top hat with its feather
  head += P('#1a1618', A.ell(2, -46.4, 9, 1.8)) + P('#2a2428', 'M-4 -47V-58H8V-47z') + P('#3a343a', 'M-4 -58H-1V-47H-4z', 0.8) + P(GFA_PAL.red, A.rect(-4, -50, 12, 2)) + P('#e8d8a8', 'M7 -56q8 -6 10 -14q-2 8 -9 15z', 0.9);
  // the speaking trumpet in the near hand
  const arN = K.limb(8, -30, Math.PI * 0.55, 9, 3.6, 3.2, coat);
  const near = G('gca-ar gca-a', 8, -30, arN.d + P(ft[0], A.ell(arN.tip[0], arN.tip[1], 2, 1.8)) + P(GFA_PAL.brass, `M${K.f(arN.tip[0])} ${K.f(arN.tip[1] - 1)}l9 -6l2 6l-10 1z`) + P('#f4dc8a', `M${K.f(arN.tip[0] + 9)} ${K.f(arN.tip[1] - 7)}l2 6l-0.8 0.2z`, 0.8));
  const arF = K.limb(-8, -30, Math.PI * 0.96, 10, 3.4, 3, A.mix(coat, '#2c3424', 0.25));
  const far = G('gca-ar gca-b', -8, -30, arF.d + P(ft[1], A.ell(arF.tip[0], arF.tip[1] + 1, 2, 1.8)));
  return { legs, back: tail + far, body, near, head, hd: [2, -34] };
}
function _gfaBurr(K) {
  const { A, P, form, strokes, eye, G } = K, fur = '#c86a30', apron = '#e8dcc0', ft = K.T(fur), at = K.T(apron);
  const legs = _gcaLegs(K, { x: 0, gap: 3.6, hy: -8, w: 3.2, c: '#3a2a20', fc: '#3a2a20', foot: 2.8, toe: 3.2 });
  const tail = form(fur, 'M-5 -8C-18 -6 -24 -20 -20 -32C-17 -42 -8 -42 -5 -36C-10 -34 -12 -27 -9 -21C-8 -17 -5 -14 -3 -11z', 'M-5.6 -9C-17 -7.6 -22 -20 -19 -31C-16 -40 -9 -40 -6.4 -35.6C-11 -33 -12 -27 -9.4 -21C-8 -17 -5.4 -14 -4 -11.6z', '', 0.5) + strokes(-14, -25, 6, 11, 24, 1.8, -0.4, ft[2], 0.55, 0.45);
  let body = form('#4a6a8a', 'M-8 -7C-10 -18 -7 -28 1 -29C9 -29 11 -19 9 -7C4 -4 -4 -4 -8 -7z', 'M-7.4 -8C-9 -18 -6.4 -27 1 -27.6C8 -27.6 10 -18.6 8.4 -8C4 -5.4 -4 -5.4 -7.4 -8z');
  body += form(apron, 'M-5 -24H7L8 -6Q1 -3 -6 -6z', 'M-4.4 -23.4H6.4L7.4 -6.6Q1 -4 -5.4 -6.6z');
  for (let i = 0; i < 3; i++) body += K.S([GFA_PAL.red, GFA_PAL.gold, GFA_PAL.navy][i], 1.1, A.ell(-1 + i * 3.2, -12, 1.8, 0.7), 0.95);   // (the apron of rings)
  body += P(at[1], A.rect(-4.4, -16, 11.6, 1), 0.5);
  let head = form(fur, A.ell(2, -34, 7.4, 6.8), A.ell(1.4, -34.6, 6.6, 6), 'M-2.6 -39C0 -41 3.6 -41 5.4 -39.6C1.6 -39.6 -1 -38.6 -2.2 -37z', 0.6);
  head += P('#f2e4c8', A.ell(5.4, -31.6, 3.2, 2.4)) + P('#2a1a14', A.ell(8.8, -32.8, 1, 0.8)) + eye(4.6, -35.2, 0.9) + strokes(1, -34, 5, 4, 12, 1.1, -0.3, ft[2], 0.45, 0.4);
  head += P(ft[1], 'M-2 -39l-1.6 -6l4 3.4z') + P(ft[1], 'M2 -40l0 -6l3 4z') + K.S('#e8c870', 1, 'M-3 -37.6l7 -3', 0.95) + P('#d8453a', A.circ(-3.2, -37.4, 0.6));   // (ears; the pencil behind one)
  const arN = K.limb(7, -24, Math.PI * 0.86, 9, 3, 2.6, '#4a6a8a');
  const near = G('gca-ar gca-a', 7, -24, arN.d + P(ft[0], A.ell(arN.tip[0], arN.tip[1] + 0.6, 1.8, 1.6)));
  const arF = K.limb(-6, -24, Math.PI * 1.02, 9, 3, 2.6, A.mix('#4a6a8a', '#2c3424', 0.25));
  return { legs, back: tail + G('gca-ar gca-b', -6, -24, arF.d), body, near, head, hd: [2, -29] };
}
function _gfaHepzie(K) {
  const { A, P, S, form, strokes, eye, G } = K, skin = '#8a9a6a', shell = '#6a5a3a', shawl = '#7a3a6e', st = K.T(shell), sh = K.T(shawl);
  const legs = P(K.T(skin)[1], A.ell(-6, -2, 3.4, 2.4) + A.ell(6, -2, 3.4, 2.4)) + P(K.T(skin)[0], A.ell(-6.4, -2.6, 2.8, 1.8) + A.ell(5.6, -2.6, 2.8, 1.8));
  // the great domed shell under the shawl, the head out at the front in spectacles; the glass ball on its cushion in front
  let body = form(shell, 'M-14 -4C-16 -18 -8 -26 0 -26C8 -26 16 -18 14 -4z', 'M-13.4 -4.6C-15 -17.4 -7.4 -25 0 -25C7.4 -25 15 -17.4 13 -4.6z', 'M-11 -10C-11 -18 -6 -23 -1 -23.6C-6 -20 -8 -15 -8 -9z', 0.5);
  body += K.S(st[1], 0.8, 'M-8 -6L-6 -16L0 -20L6 -16L8 -6M-6 -16H6M0 -20V-25', 0.6) + strokes(0, -14, 10, 7, 14, 1.2, 0.3, st[2], 0.5, 0.25);
  body += form(shawl, 'M-12 -18C-8 -24 8 -24 12 -18L10 -10C4 -14 -4 -14 -10 -10z', 'M-11.4 -18.4C-7.6 -23.4 7.6 -23.4 11.4 -18.4L9.6 -11C4 -14.6 -4 -14.6 -9.6 -11z');
  for (let i = 0; i < 8; i++) body += K.S(sh[1], 0.7, `M${-10 + i * 2.8} -11.6v3.4`, 0.8);
  let head = form(skin, A.ell(12, -16, 5, 4.4), A.ell(11.6, -16.6, 4.4, 3.8), '', 0.5) + K.S('#3a3020', 0.6, 'M11 -17.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M14.2 -17.6h2', 0.9) + eye(12.6, -17.6, 0.6) + P('#ffffff', A.ell(12.2, -18.2, 0.8, 0.5), 0.4) + K.S('#5a4a30', 0.5, 'M13 -14q2 0.8 3.6 -0.4', 0.8);
  const ball = P('#5a2a5a', A.ell(20, -1, 5, 1.8)) + P('#7a3a6e', A.ell(20, -2, 4.4, 1.4)) + P('#a8d8e8', A.circ(20, -7, 4.2), 0.85) + P('#ffffff', A.circ(18.6, -8.6, 1.2), 0.85) + P('#c8a8ff', A.circ(21, -6, 1.8), 0.4);
  return { legs, back: '', body, near: ball, head: head, hd: [12, -14] };
}
const _GFA_FOLK_DRAW = Object.freeze({ tumble: _gfaTumble, burr: _gfaBurr, hepzie: _gfaHepzie });
const _gfaFolkCache = new Map();
function gardenFairFolkSvg(id, portrait) {
  const key = id + (portrait ? 'p' : ''); if (_gfaFolkCache.has(key)) return _gfaFolkCache.get(key);
  let s = '';
  try {
    const draw = _GFA_FOLK_DRAW[id]; if (!draw || typeof _gcaKit !== 'function') return '';
    const K = _gcaKit('fair-' + id), F = draw(K), A = K.A, w = id === 'hepzie' ? 16 : 12;
    const shadow = A.P('#2a3322', A.ell(0, 0.6, w, w * 0.26), 0.22);
    const up = `<g class="gca-up" style="transform-origin:0px 0px">${F.back}${F.body}${K.G('gca-hd', F.hd[0], F.hd[1], F.head)}${F.near}</g>`;
    const fig = `<g class="wd-flip"><g class="gca gca-idle gca-fair-${id}">${shadow}${F.legs}${up}</g></g>`;
    s = portrait ? fig : (typeof gardenActorSized === 'function' ? gardenActorSized(fig) : fig);
  } catch (e) { s = ''; }
  _gfaFolkCache.set(key, s); return s;
}
/** Where each of the fair folk stands at a piece (cells): Mrs Tumble left of the carousel's step, facing you; Burr behind the counter. */
function gardenFairFolkSpot(id, r) {
  if (id === 'tumble' && r.kind === 'carousel') return { x: r.x - 0.25 * r.w, y: r.y + 0.5 };
  if (id === 'burr' && r.kind === 'games-booth') return { x: r.x - 0.12 * r.w, y: r.y - 0.45, z: r.y - 0.45, lift: 9 };   // (on a crate behind the counter)
  return null;
}
/** The fair's poster pinned to a notice board's face (top: the board's drawn height, cells). */
function gardenFairPosterSvg(top) {
  const A = GART, y = -Math.max(16, Math.min(52, (top || 1.6) * GARDEN_WORLD.cellH * 0.62));
  return `<g transform="translate(0 ${A.f1(y)}) rotate(3)">${A.P('#2a2018', A.rect(-7.4, -9.6, 15, 19), 0.2)}${A.P('#fbf3e0', A.rect(-7.8, -10.4, 15, 19))}${A.P(GFA_PAL.red, `M-7.8 -10.4h15v5h-15z`)}${A.P(GFA_PAL.gold, A.star(-0.3, -1.6, 5, 3.4, 1.4, 0))}${A.S('#8a7a5a', 0.6, 'M-5 3h9.4M-5 5.4h9.4M-5 7.6h6', 0.7)}${A.P('#8a8a8a', A.circ(-0.3, -9.4, 0.7))}</g>`;
}
