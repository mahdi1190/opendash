/* Painted decorations for the larder and the long table (FUN-ROADMAP Phase 5, G3; 94-garden-grow-6larder.js, -7picnic.js,
 * -8sapling.js): the larder shelf, the cider cask, the long table, the tree name plate, and the drying rack drawn with its hooks
 * free (the bunches you hang are drawn on it, 94-garden-native-zgrow-larder.js; this row takes the place of the older rack's,
 * whose bunches were painted on for good). The family look: weathered oak and slate, lit from the upper left like the opening
 * scenes, no outlines, a contact shadow and grass, moss and a few flowers at every foot (rules 13 and 14). Sizes against H, the
 * gardener's height (41 world px; these draw at 0.8, so about 52 units to H): the shelf 1.3 H to its roof's peak, the cask on its
 * cradle 0.75 H, the table top at 0.6 H with its benches at 0.35 H, the name plate 0.5 H, the rack 1.1 H. Jar spots, cask card
 * and table places are points on these drawings (GROW_SHELF_SPOTS, GROW_PICNIC in 94-garden-grow-0zlarder.js). Plain data at
 * load; the painters run when the world asks. Registry: 94-garden-native-painted-decor-0kit.js. */
GardenPaintedDecor.add('grow3', (function () {
  const OAK = ['#8a6a44', '#6e5234', '#a8865a', '#4e3a24'], OAKD = ['#6e5236', '#523c26', '#8a6a48', '#3a2a1a'], SLATE = ['#5e6870', '#4a545c', '#7c8890', '#383f46'];
  const STONE = ['#b4b0a6', '#8e8a82', '#d8d4ca', '#6e6a62'], MOSS = ['#7d8f4e', '#a3b06a'], IRON = ['#3a3c3e', '#262829', '#5a5e60'], BRASS = ['#c8a24a', '#9a7a30', '#efd27a'];
  // the grass it stands in: tufts round the foot, a little worn earth in front, a flower or two in season
  function foot(B, o, w, front) {
    const { r } = o, L = o.K.leafOf(o.season);
    B.f(o.D.blob(r, 0, 2.2 + (front || 0), w * .44, 2.4, 8, .35), '#8a7656', .42).f(o.D.blob(r, -w * .1, 1.6 + (front || 0), w * .24, 1.2, 7, .4), '#a89470', .35);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * w * 1.4, y = .5 + r() * 3.2; if (Math.abs(x) < w * .3 && y > 1.4) continue; B.f(o.D.blob(r, x, y, 3.4, 1.7, 6, .5), L[1], .92).f(o.D.blob(r, x - .7, y - .7, 2.1, 1, 5, .5), L[2], .85); }
    if (o.season !== 'winter') B.flowers(r, -w * .56, 2.4, 9, 4, ['#f4f2ea', '#f0d24a', '#f4f2ea']).flowers(r, w * .58, 2.6, 9, 3, ['#e8a7c8', '#f4f2ea']);
    B.tufts(r, 0, 2.4, w * 1.3, 11, o.season);
  }
  const snowCap = (B, d, o) => { if (o.season === 'winter') B.f(d, '#f2f5f6', .92); };
  return {
    /* the larder shelf: an oak dresser open at the front, two boards for jars, a cupboard below, a little slate roof of its own */
    'larder-shelf': { box: [-56, -76, 56, 8], scale: .8, glow: { w: 70, halo: -54 }, draw(B, o) {
      const { r, H } = o; B.shadow(1, 2.4, 50, 6.4, .3);
      foot(B, o, 92, 1);
      // feet on two flat stones, the plinth
      B.stone(r, -38, -.6, 7, 2.6, STONE, MOSS).stone(r, 38, -.4, 6.6, 2.4, STONE, null);
      // the back: oak boards, deep in shadow, their joints
      B.f(B.rect(-38, -60, 76, 58), OAKD[1]);
      for (let i = 0; i < 7; i++) { const x = -38 + i * 11; B.f(B.rect(x, -60, 11, 58), i % 2 ? OAKD[1] : OAKD[0], .6).s(`M${x} -60V-2`, OAKD[3], .7, .6); }
      B.f(B.rect(-38, -60, 76, 58), B.lin(-38, 0, 38, 0, [[0, 'rgba(255,240,210,.10)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,12,4,.22)']]));
      // the cupboard below: two doors with a little latch, lit at the left
      B.f(B.rect(-38, -20, 76, 18), OAK[1]);
      H.plank(B, -37, -19.4, 37, 17.2, OAK, r); H.plank(B, 0.6, -19.4, 36.4, 17.2, ['#7e6040', '#5e4630', '#9a7a52', '#3e2e1e'], r);
      B.s('M-18.5 -18v14M18.5 -18v14', OAK[3], .7, .5).s('M0 -19.4V-2.2', OAK[3], 1.1, .8);
      B.f(B.circ(-3, -11, 1.3), BRASS[0]).f(B.circ(3, -11, 1.3), BRASS[0]).f(B.circ(-3.3, -11.3, .5), BRASS[2]).f(B.circ(2.7, -11.3, .5), BRASS[2]);
      B.f(B.rect(-38, -2.6, 76, 2.6), OAK[3], .85);
      // the uprights, lit on their left faces
      B.post(-40, -62, 0, 4.4, OAK).post(40, -62, 0, 4.4, OAK);
      // the two boards: the jars stand on their tops (at -20 and -43), a lit front edge and a shadow beneath, brackets under them
      for (const y of [-20, -43]) {
        B.f(B.rect(-38, y - 1.6, 76, 1.6), '#a8865a', .9).f(B.rect(-38, y, 76, 3), OAK[0]).f(B.rect(-38, y, 76, 1), OAK[2], .8).f(B.rect(-38, y + 3, 76, 2.4), '#1e140a', .35);
        for (const x of [-34, 34]) B.f(`M${x - 2} ${y + 3}h4l-2 5z`, OAK[1]);
      }
      // a sprig of dried hops along the top board's edge, and a little enamel ladle hung on a nail
      for (let i = 0; i < 9; i++) B.f(B.ell(-30 + i * 7.4 + (r() - .5), -61.2 + (i % 2) * 1.2, 2.2, 1.6), i % 3 ? '#b8b070' : '#d0c88a', .95);
      B.s('M-30 -61.6Q0 -58.8 30 -61.6', '#7a6a3a', .7, .8);
      B.s('M33.6 -34v8', '#c8ccc8', 1).f(B.ell(33.6, -25, 2.6, 1.8), '#e8ecec').f(B.ell(33, -25.4, 1, .7), '#ffffff', .7);
      // the roof: slates on a little pent roof, its front edge low, a ridge of mossy lead, lit on the left
      B.f('M-47 -61L47 -61L44 -63.6L-44 -63.6Z', '#1e1a16', .5);
      B.f('M-48 -62.4L48 -62.4L42 -74L-42 -74Z', SLATE[1]);
      for (let row = 0; row < 3; row++) { const y0 = -62.4 - row * 3.9, y1 = y0 - 3.9, k0 = 1 - row * .042, k1 = 1 - (row + 1) * .042; for (let i = 0; i < 12; i++) { const x0 = (-48 + i * 8 + (row % 2) * 4) * k0, xx = (-48 + (i + 1) * 8 + (row % 2) * 4) * k0; if (x0 > 48 * k0 || xx < -48 * k0) continue; B.f(`M${Math.max(-48 * k0, x0)} ${y0}L${Math.min(48 * k0, xx)} ${y0}L${Math.min(48 * k1, xx * k1 / k0)} ${y1}L${Math.max(-48 * k1, x0 * k1 / k0)} ${y1}Z`, (i + row) % 3 === 0 ? SLATE[2] : (i + row) % 3 === 1 ? SLATE[0] : SLATE[1], .95); } }
      B.f('M-48 -62.4L-20 -62.4L-17 -74L-42 -74Z', '#ffffff', .1);
      B.f(B.rr(-43, -76, 86, 2.6, 1.2), '#6e7a6a').f(o.D.blob(r, -22, -75.6, 10, 1.4, 7, .5), MOSS[0], .8).f(o.D.blob(r, 18, -75.2, 7, 1.1, 6, .5), MOSS[1], .7);
      snowCap(B, 'M-48 -63L48 -63L42 -74.4L-42 -74.4Z', o);
      // ivy up the left upright; a lantern on a bracket at the right, lit at dusk
      const L = o.K.leafOf(o.season); for (let i = 0; i < 8; i++) { const y = -2 - i * 6.6 - r() * 2, x = -40 + (i % 2 ? 2.4 : -2.2); B.f(o.D.blob(r, x, y, 2.6, 2, 6, .4), L[i % 2 ? 0 : 1], .95); }
      B.s('M41.6 -56h6v3', IRON[0], 1);
      B.f(B.rr(44.6, -53, 6, 8, 1.4), IRON[1]).f(B.rr(45.4, -52.2, 4.4, 6.4, 1), o.night ? '#ffd88a' : 'rgba(206,232,236,.55)').f(B.poly([[44, -53.4], [51, -53.4], [47.6, -56.6]]), IRON[0]);
      if (o.night) B.f(B.circ(47.6, -49, 9), B.rad(47.6, -49, 9, [[0, 'rgba(255,214,140,.45)'], [1, 'rgba(255,214,140,0)']]));
    } },
    /* the cider cask: a barrel on its side on an oak cradle, iron hoops, a brass tap at its head, a slate card hung on a nail */
    'cider-cask': { box: [-34, -46, 34, 8], scale: .8, draw(B, o) {
      const { r } = o; B.shadow(1, 2, 28, 5.4, .3);
      foot(B, o, 48, .6);
      // the cradle: two trestles with saddles shaped to the barrel, a rail between them
      for (const x of [-13, 13]) { B.f(`M${x - 6} 0L${x - 2} -12L${x + 2} -12L${x + 6} 0L${x + 3.6} 0L${x} -8L${x - 3.6} 0Z`, OAK[1]).f(`M${x - 6} 0L${x - 2} -12L${x - .6} -12L${x - 4} 0Z`, OAK[2], .6); B.f(`M${x - 8} -12.6Q${x} -9 ${x + 8} -12.6L${x + 8} -10.4Q${x} -7 ${x - 8} -10.4Z`, OAK[0]); }
      B.beam(-13, -5.4, 26, 2.2, OAKD);
      // the barrel's body: staves bellied out, lit from the upper left, darker towards its foot and right
      const body = 'M-22 -32Q-24 -21 -22 -10L15 -10Q17 -21 15 -32Z';
      B.f(body, B.lin(0, -33, 0, -9, [[0, '#a8865a'], [.35, '#8a6a44'], [1, '#5a4228']]));
      B.f(body, B.lin(-23, 0, 16, 0, [[0, 'rgba(255,244,220,.18)'], [.55, 'rgba(0,0,0,0)'], [1, 'rgba(20,12,4,.25)']]));
      for (const y of [-29.4, -26.2, -23.2, -20.4, -17.6, -14.8, -12.4]) B.s(`M-22.6 ${y}Q-4 ${y + (y + 21) * .05} 15.6 ${y}`, '#4e3a24', .5, .45);
      // the iron hoops, each a little curve with a lit top edge
      for (const x of [-18.6, -10, 4.4, 12]) { B.f(`M${x - 1.1} -32.6Q${x - 2.6} -21 ${x - 1.1} -9.4L${x + 1.1} -9.4Q${x - .4} -21 ${x + 1.1} -32.6Z`, IRON[1]).s(`M${x - .9} -32.4Q${x - 2.2} -21 ${x - .9} -9.6`, IRON[2], .6, .8); }
      // the head: an oval of end grain, the tap, a drip cup on the ground
      B.f(B.ell(15.2, -21, 5.2, 11.2), '#6a5034').f(B.ell(15.6, -21, 4.2, 10), '#8a6a44').f(B.ell(14.8, -23, 1.8, 5), '#a8865a', .7);
      for (let i = 0; i < 4; i++) B.s(`M${13 + i * 1.3} -30Q${13.6 + i * 1.3} -21 ${13 + i * 1.3} -12`, '#5a4228', .4, .6);
      B.f(B.rr(18.6, -16.4, 6, 2.6, 1), BRASS[1]).f(B.rr(18.6, -16.4, 6, 1.2, .6), BRASS[2]).f(B.rr(22.4, -19.4, 2, 4, .8), BRASS[0]).f(B.rr(23, -14.4, 1.4, 2.6, .5), BRASS[1]);
      B.f(B.rr(20.6, -5.6, 6.4, 5, 1.2), '#c8c4b4').f(B.ell(23.8, -5.6, 3.2, .9), '#8a7a5a').f(B.rect(20.6, -4.4, 6.4, .9), '#ffffff', .35);
      // the slate card on its nail (the chalk on it is drawn with what the cask holds: 94-garden-native-zgrow-larder.js)
      B.s('M-6 -31.6l-3.6 4.2M-6 -31.6l3.6 4.2', '#c8b48a', .55).f(B.circ(-6, -31.8, .8), IRON[2]);
      B.f(B.rr(-14, -27.6, 16, 11, 1.4), '#6a5034').f(B.rr(-13.2, -26.8, 14.4, 9.4, 1), '#2e3438').f(B.rr(-13.2, -26.8, 14.4, 2, 1), '#ffffff', .08);
      // a few windfall apples in the grass by the cradle
      if (o.season === 'autumn' || o.season === 'summer') for (const [x, y, c] of [[-26, 1.6, '#c8382e'], [-21, 2.6, '#a8902e'], [27, 2.2, '#d8453a']]) B.f(B.circ(x, y, 2.2), c).f(B.circ(x - .7, y - .8, .8), '#ffffff', .35);
      snowCap(B, 'M-22 -32.2Q-3 -35 15 -32.2Q-3 -31 -22 -32.2Z', o);
    } },
    /* the long table: a scrubbed trestle table under a gingham runner, a bench behind it and one in front, a jug of wildflowers */
    'long-table': { box: [-96, -50, 96, 8], scale: .8, draw(B, o) {
      const { r, H } = o; B.shadow(0, 2, 86, 7, .26);
      foot(B, o, 170, 1);
      // the far bench (behind the table: its ends show past the top)
      B.f(B.rect(-74, -24.4, 148, 3.4), OAKD[0]).f(B.rect(-74, -24.4, 148, 1.2), OAKD[2], .7);
      for (const x of [-68, 68]) B.post(x, -22, -8, 3, OAKD);
      // the trestles: X-legs at each end, a stretcher between them
      for (const x of [-62, 62]) { B.s(`M${x - 8} 0L${x + 7} -28M${x + 8} 0L${x - 7} -28`, OAK[1], 3.4).s(`M${x - 8} 0L${x + 7} -28`, OAK[2], 1, .5); B.f(B.circ(x, -14, 1.4), IRON[1]); }
      B.beam(-62, -11, 124, 2.6, OAK);
      // the top: thick boards, end grain at the ends, the front edge lit, a little perspective to the far edge
      B.f('M-84 -28L84 -28L80 -36.4L-80 -36.4Z', '#b89870');
      for (let i = 0; i < 4; i++) B.s(`M${-84 + i * .8} ${-30.1 - i * 2.1}L${84 - i * .8} ${-30.1 - i * 2.1}`, '#9a7a52', .55, .6);
      B.f('M-84 -28L84 -28L84 -24.6L-84 -24.6Z', OAK[0]).f('M-84 -28L84 -28L84 -27L-84 -27Z', OAK[2], .9).f(B.rect(-84, -24.6, 168, 2), '#1e140a', .28);
      B.f('M-84 -28L-80 -36.4L-80 -33L-84 -24.6Z', OAK[1]).f('M84 -28L80 -36.4L80 -33L84 -24.6Z', OAK[3], .8);
      // a gingham runner down the middle, its ends hanging over the front edge
      const runner = 'M-70 -29.6L70 -29.6L68 -34.6L-68 -34.6Z';
      B.cx.save(); B.cx.clip(new Path2D(runner)); B.f(B.rect(-72, -36, 144, 8), '#f4efe2'); for (let i = -12; i <= 12; i++) B.f(B.rect(i * 6 - 1.5, -36, 3, 8), '#c8403a', .45); for (let j = 0; j < 3; j++) B.f(B.rect(-72, -34.6 + j * 2.2, 144, 1.1), '#c8403a', .45); B.cx.restore();
      for (const x of [-70, 66]) B.f(`M${x} -29.6L${x + 4} -29.6L${x + 4} -24L${x} -24Z`, '#f0e6d4').f(B.rect(x, -27, 4, 1.1), '#c8403a', .55);
      // a jug of wildflowers at the far end
      B.f(B.rr(72.6, -42, 6, 8, 2), '#e8e4d8').f(B.rect(72.6, -41, 1.8, 6.6), '#ffffff', .5).s('M78.6 -39q2.2 .4 .4 3.4', '#d8d4c8', 1);
      H.blooms(B, r, 75.6, -44.6, 10, 7, ['#f4f2ea', '#e23d28', '#4a6ae0', '#f0d24a'], o.season);
      // the near bench, in front: its top lit, legs set into the grass
      B.f(B.rect(-72, -16.6, 144, 3.6), OAK[0]).f(B.rect(-72, -16.6, 144, 1.2), OAK[2], .85).f(B.rect(-72, -13, 144, 1.6), '#1e140a', .3);
      for (const x of [-64, 64]) { B.post(x - 3, -13, 0, 2.8, OAK).post(x + 3, -13, 0, 2.8, OAK); }
      snowCap(B, 'M-82 -28.6L82 -28.6L79 -36L-79 -36Z', o);
    } },
    /* the tree name plate: a little oak board on a stake at a tree's foot, cream painted, the name lettered on it, a leaf in the corner */
    'name-plate': { box: [-22, -34, 22, 8], scale: .8, draw(B, o) {
      const { r } = o; B.shadow(1, 1.8, 13, 3.2, .26);
      foot(B, o, 22, 0);
      B.post(0, -17, 0, 2.6, OAK).f(B.rect(-1.3, -17, 2.6, 2.4), OAK[3], .5);
      B.cx.save(); B.cx.translate(0, -22); B.cx.rotate(-.05);
      B.f(B.rr(-15, -7.6, 30, 15, 3), OAK[1]).f(B.rr(-13.8, -6.4, 27.6, 12.6, 2.4), '#f2e8cc').f(B.rr(-13.8, -6.4, 27.6, 3, 1.6), '#ffffff', .4);
      B.s('M-10 -1.4Q-4 -2.6 2 -1.6T10 -1.8', '#5e3a22', 1.1, .85).s('M-8 2.6Q-2 1.8 4 2.6T8 2.2', '#5e3a22', .9, .7);
      B.f('M9.4 -5.2q3 0 3.4 3.4q-3 .2 -3.4 -3.4z', '#5e8a44').s('M9.6 -5L12.6 -2', '#3f6a2c', .4);
      B.cx.restore();
    } },
    /* the drying rack: two oak posts and a beam with three iron hooks for bunches, a shelf of pots below */
    'herb-rack': { box: [-26, -54, 26, 6], draw(B, o) {
      const { r } = o, WOOD = ['#9a7a54', '#7a5e40', '#c4a478', '#4a3a2c']; B.shadow(1, 1, 22, 4, .24);
      B.post(-17, -46, 0, 3.6, WOOD).post(17, -46, 0, 3.6, WOOD).beam(-23, -48, 46, 3.6, WOOD).beam(-19, -18, 38, 2.4, WOOD);
      B.f(B.ell(-23, -46.2, 1.2, 1.8), WOOD[3], .6).f(B.ell(23, -46.2, 1.2, 1.8), WOOD[3], .6);
      for (const x of [-10, 0, 10]) B.s(`M${x} -44.4v2.4q0 1.6 1.4 1.4`, IRON[0], .9).f(B.circ(x, -44.6, .7), IRON[2]);
      // a string of dried chillies at one end, for colour all year
      for (let i = 0; i < 5; i++) B.f(B.ell(-19.4, -42 + i * 3.6, 1.1, 1.9), i % 2 ? '#b8302a' : '#d84a2a', .95);
      B.s('M-19.4 -44.4v18', '#d8c8a0', .5);
      B.f(B.rr(-14, -24, 8, 6, 1.2), '#c8693a').f(B.rr(6, -24, 7, 6, 1.2), '#e4d8b8').f(sceneDraw.blob(r, -10, -26, 5, 3, 6, .4), '#5e8a44').f(sceneDraw.blob(r, 9.4, -25.4, 4, 2.4, 6, .4), '#7aa45a');
      B.f(B.rr(-3, -22.6, 6, 4.6, 1), '#b08850').f(B.rect(-3, -22.6, 6, 1.2), '#d0a868');
      B.tufts(r, 0, 2, 40, 7, o.season);
    } },
  };
})());
