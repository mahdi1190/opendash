/* Painted decorations: the winter drop's keepsakes (94-garden-zz-8winter-*.js), in the village's house style: soft shading lit from the
 * upper left, no outlines, a contact shadow and growth or snow at the foot. Sizes against H, the player's height (about 44 world px):
 * the skate rack about 1 H, the ice lantern 0.55 H on its post, the frost window 1.1 H, the twin flakes' dome 0.7 H.
 * Registry: 94-garden-native-painted-decor-0kit.js. */
GardenPaintedDecor.add('winter', (function () {
  const WOOD = ['#9a7a54', '#7a5e40', '#c4a478', '#4a3a2c'], STEEL = '#dfe8ee';
  const snowLine = (B, D, r, x, y, w, h) => B.f(D.blob(r, x, y, w, h, 7, .25), '#f4f8fa').f(D.blob(r, x - w * .2, y - h * .25, w * .5, h * .45, 6, .3), '#ffffff', .9);
  // one snowflake, small: six arms with a pair of side branches
  const flake = (B, x, y, s, col, op) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), sn = Math.sin(a); d += `M${x} ${y}l${sn * s} ${-c * s}`; const bx = x + sn * s * .55, by = y - c * s * .55, b2 = s * .3; for (const t of [-1, 1]) { const a2 = a + t * Math.PI / 3; d += `M${bx} ${by}l${Math.sin(a2) * b2} ${-Math.cos(a2) * b2}`; } } return B.s(d, col, Math.max(.5, s * .14), op == null ? 1 : op); };
  return {
    'gw-skate-rack': { box: [-28, -54, 28, 6], draw(B, o) {
      const { r, D } = o; B.shadow(0, 1, 26, 5, .26);
      for (const x of [-17, 17]) B.post(x, -40, 1, 4.2, WOOD);
      B.beam(-22, -38, 44, 4.4, WOOD).beam(-20, -18, 40, 3, WOOD);
      for (const x of [-11, 0, 11]) B.f(B.rr(x - 1.1, -35, 2.2, 5, .8), WOOD[3]);
      // a pair of skates hung by their laces from the first peg: brown boots, steel blades curling up at the toe
      B.s('M-11 -32q-2 6 -5 9M-11 -32q2 7 1 10', '#e8dcc0', .7);
      for (const [x, y, f] of [[-17, -16, 1], [-9.5, -14, -1]]) {
        B.f(`M${x - 3.6 * f} ${y - 9}q${-.6 * f} 5 0 8l${8 * f} 0q${1.4 * f} -2 0 -3l${-3.6 * f} -1.4l-.6 -3.6z`, '#6a4430').f(`M${x - 3.6 * f} ${y - 9}l2.4 0l.4 6l-2.6 0z`, '#8a5e42', .8);
        B.s(`M${x - 4 * f} ${y + 1.6}h${9.6 * f}q${1.8 * f} 0 ${1.8 * f} -1.8`, STEEL, 1.1).s(`M${x - 2.4 * f} ${y}v1.4M${x + 3 * f} ${y}v1.4`, '#5a6068', .7);
      }
      // a red knitted scarf thrown over the far end of the bar
      B.f('M8 -38q4 -2 9 0l-1 16q-3 1 -5 0z', '#c8403a').s('M9.2 -35h6.6M9.6 -30h5.8M10 -25.6h5.2', '#f4e8e0', .6, .8);
      for (let i = 0; i < 4; i++) B.s(`M${11 + i * 1.3} -22v3`, '#c8403a', .7);
      if (o.season === 'winter') { snowLine(B, D, r, -1, -39, 21, 2.4); B.f(B.ell(0, 1.4, 28, 4), '#eef3f6', .7); }
      B.tufts(r, -17, 2, 10, 4, o.season).tufts(r, 17, 2, 10, 4, o.season);
    } },
    'gw-ice-lantern': { glow: { w: 44, halo: -30, radius: 64 }, box: [-16, -48, 16, 6], draw(B, o) {
      const { r, D } = o; B.shadow(0, 1, 13, 3.6, .24);
      B.post(0, -20, 1, 3.6, WOOD);
      // a lantern of clear ice: a rounded block, frosted at its edges, a candle inside
      B.f(B.rr(-9, -42, 18, 22, 4), '#cfe6f0', .82).f(B.rr(-7, -40, 6, 18, 3), '#ffffff', .45).f(B.rr(3, -39, 4, 16, 2), '#9ec4d6', .35);
      B.f(B.rr(-2, -31, 4, 8, 1), '#f4ead6').f(B.ell(0, -33.5, 1.3, 2.4), o.night ? '#ffe08a' : '#f4b860');
      if (o.night) B.f(B.ell(0, -32, 9, 10), B.rad(0, -32, 10, [[0, 'rgba(255,224,140,.55)'], [1, 'rgba(255,224,140,0)']]));
      if (o.season === 'winter') { snowLine(B, D, r, 0, -42, 8, 2); B.f(B.ell(0, 1.2, 14, 3), '#eef3f6', .7); }
      B.tufts(r, 0, 2, 12, 4, o.season);
    } },
    'gw-frost-window': { box: [-24, -56, 24, 6], draw(B, o) {
      const { r, D } = o; B.shadow(0, 1, 22, 4.6, .24);
      // an old four-pane window on its own feet: the frame, glass with frost ferns and twelve flakes caught in it
      for (const x of [-16, 16]) B.f(B.rr(x - 3, -3, 6, 3.4, 1.2), WOOD[1]);
      B.f(B.rr(-17, -50, 34, 47, 2), WOOD[0]).f(B.rect(-17, -50, 2.4, 47), WOOD[2], .6);
      for (const [x, y] of [[-14, -47], [1, -47], [-14, -26], [1, -26]]) {
        B.f(B.rect(x, y, 13, 19), B.lin(x, y, x + 13, y + 19, [[0, '#e8f4fa'], [1, '#b8d4e2']]));
        for (let i = 0; i < 3; i++) { const fx = x + 1 + r() * 11, fy = y + 18; B.s(`M${fx} ${fy}q${(r() - .5) * 6} -6 ${(r() - .5) * 4} -12`, '#ffffff', .7, .7); }
      }
      for (let i = 0; i < 12; i++) flake(B, -12 + (i % 4) * 7.6 + r() * 2, -44 + Math.floor(i / 4) * 13 + r() * 3, 2.2, '#ffffff', .95);
      B.f(B.rect(-1.2, -47, 2.4, 40), WOOD[1]).f(B.rect(-14, -27.6, 28, 2.4), WOOD[1]);
      snowLine(B, D, r, 0, -50.5, 17, 2.4);
      if (o.season === 'winter') B.f(B.ell(0, 1.2, 22, 3.6), '#eef3f6', .7);
      B.tufts(r, -16, 2, 8, 3, o.season).tufts(r, 16, 2, 8, 3, o.season);
    } },
    'gw-twin-flakes': { box: [-18, -38, 18, 6], draw(B, o) {
      const { r } = o; B.shadow(0, 1, 15, 3.6, .24);
      // a glass dome on a turned wooden base, two snowflakes alike inside it, on fine stems
      B.f(B.rr(-13, -6, 26, 6, 2), WOOD[1]).f(B.rr(-11, -8, 22, 3, 1.4), WOOD[0]).f(B.rect(-11, -8, 22, 1), WOOD[2], .7);
      B.f('M-11 -8V-24q0 -10 11 -10q11 0 11 10V-8z', '#dceef6', .45).s('M-8 -12V-24q0 -6 5 -8', '#ffffff', 1.2, .75);
      for (const x of [-4.6, 4.6]) { B.s(`M${x} -8.4v-8`, '#8a9aa6', .5); flake(B, x, -21, 4.6, '#ffffff'); flake(B, x, -21, 4.6, '#9cc6e6', .35); }
      if (o.season === 'winter') B.f(B.ell(0, 1.2, 16, 3), '#eef3f6', .7);
      B.tufts(r, 0, 2, 20, 4, o.season);
    } },
  };
})());
