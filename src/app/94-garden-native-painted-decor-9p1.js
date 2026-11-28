/* Painted decorations for Phase 1's small delights (94-garden-p1pockets-7tumble.js, -7chime.js, -8workbed.js), in the opening scenes'
 * house style: lit from the upper left, no outlines, a contact shadow and wear at the foot, grass coming up round it.
 *   pebble-tumbler  a wooden drum on a trestle with iron hoops, a crank and a tin drip tray with wet pebbles in it (about 0.75 H)
 *   chime-hoop      an oak post set among stones, an iron arm with a scroll, and a wooden hoop hung from it on three cords (about 1.8 H);
 *                   what you thread on it is drawn live from the hoop's own points (P1_CHIME_RING below, shared with the feature file)
 *   work-bed        a low raised bed of twelve squares in an oak frame, mulched (the flowers are drawn live: nothing about the work shows)
 * Registry: 94-garden-native-painted-decor-0kit.js. Painter units: the decor kit draws them at 0.8 (H, the player's height, is about 52). */
// the hoop's middle and size in painter units (the feature file hangs the finds from it, at the same 0.8)
const P1_CHIME_RING = Object.freeze({ x: 20, y: -66, rx: 13, ry: 4.2 });
// the work bed's twelve squares (painter units round its foot): six along, two deep
const P1_BED_SQ = Object.freeze((() => { const out = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const back = r === 0, w = back ? 17.4 : 18.6, x0 = back ? -52.2 : -55.8; out.push(Object.freeze({ x: +(x0 + w * (c + .5)).toFixed(1), y: back ? -17.4 : -10.8, w })); } return out; })());
GardenPaintedDecor.add('p1', (function () {
  const OAK = ['#8a6a46', '#6a5034', '#b08c5e', '#3e3022'], IRON = ['#3a3e40', '#2a2d2f', '#6a7276'], TIN = ['#9aa2a6', '#6e767a', '#c8d0d2'];
  const STONE = ['#c9c1aa', '#a89f88', '#e4ddc8'], MOSS = ['#7d8f4e', '#a3b06a'];
  return {
    'pebble-tumbler': { box: [-31, -44, 35, 8], draw(B, o) {
      const { r, H, season } = o, D = o.D, snow = season === 'winter';
      // the ground: earth worn bare where you stand to crank it, the contact shadow, stones and grass at the legs' feet
      B.f(D.blob(r, 3, 2.6, 26, 3.8, 9, .35), '#6a5236', .24).f(D.blob(r, 14, 3.2, 9, 1.8, 7, .4), '#8a6c48', .2);
      B.shadow(2, 1, 29, 5.6, .3);
      // the drip tray on the ground under the drum: tin, a lip lit along the top, wet pebbles and a sheen of water
      B.f(B.poly([[-17, -1.6], [17, -1.6], [15.6, 1.6], [-15.6, 1.6]]), TIN[1]).f(B.poly([[-17, -1.6], [17, -1.6], [16.6, -.6], [-16.6, -.6]]), TIN[2], .9);
      B.f(B.ell(0, -1, 14.6, 1.3), '#5a7a82', .8).f(B.ell(-4, -1.2, 6, .6), '#cfe4e8', .55);
      for (const [x, rx, c] of [[-9, 2.2, '#8a8478'], [-4.6, 1.8, '#a09888'], [5, 2.4, '#7a746a'], [10, 1.6, '#9a9284']]) B.f(B.ell(x, -1.4, rx, 1.2), c).f(B.ell(x - rx * .3, -1.9, rx * .45, .45), '#ffffff', .55);
      // the trestle: two A-frames of oak, the far legs in shade, the near ones lit
      for (const s of [-1, 1]) {
        const x = s * 17;
        B.s(`M${x - 5} 0L${x} -24`, OAK[3], 3.2, .9).s(`M${x + 5} 0L${x} -24`, OAK[1], 3.2).s(`M${x + 4.7} -.4L${x - .2} -23.4`, OAK[2], 1, .5);
        B.s(`M${x - 3.6} -9H${x + 3.6}`, OAK[1], 2.2);
        B.stone(r, x + 5.2, .4, 2.4, 1.5, STONE, snow ? null : MOSS);
      }
      // the axle through the drum, iron, and the crank on the right: an arm and a worn wooden grip
      B.s('M-21 -24H22', IRON[1], 2.2).s('M-21 -24.6H22', IRON[2], .6, .7);
      B.s('M22 -24L27 -15', IRON[0], 2.2).s('M22.4 -24.6L27.4 -15.6', IRON[2], .6, .6);
      B.f(B.rr(25, -16.4, 6.4, 3.4, 1.6), OAK[1]).f(B.rr(25, -16.4, 6.4, 1.2, .6), OAK[2], .7);
      // the drum: a little barrel on its side, staves lit from the left, two iron hoops, the left end's face
      const body = 'M-15 -35Q0 -37.6 15 -35L15 -13Q0 -10.4 -15 -13Z';
      B.f(body, B.lin(0, -37, 0, -11, [[0, OAK[2]], [.35, OAK[0]], [1, OAK[3]]])).f(body, B.lin(-15, 0, 15, 0, [[0, 'rgba(255,240,210,.18)'], [.6, 'rgba(255,240,210,0)'], [1, 'rgba(30,16,6,.25)']]));
      for (const y of [-31, -27, -23, -19, -15.4]) B.s(`M-14.6 ${y}Q0 ${y - 2.2 + (y + 24) * .02} 14.6 ${y}`, OAK[3], .5, .45);
      for (const x of [-9.4, 9.4]) { B.f(`M${x - 1.6} -36.2Q${x} -36.5 ${x + 1.6} -36.2V-12.4Q${x} -12.1 ${x - 1.6} -12.4Z`, IRON[0]).f(B.rect(x - 1.6, -36.2, .7, 23.8), IRON[2], .55); }
      B.f(B.ell(-15, -24, 3.6, 11.2), OAK[1]).f(B.ell(-15.4, -24, 2.8, 10.2), OAK[0]).f(B.ell(-16.2, -26, 1.3, 6), OAK[2], .55).f(B.circ(-15.4, -24, 1.3), IRON[1]);
      // the hatch on top, where pebbles go in: a little door on hinges, a hasp
      B.f(B.rr(-4.6, -38.4, 9.2, 3.6, .8), OAK[1]).f(B.rr(-4.2, -38.4, 8.4, 1.2, .6), OAK[2], .8).f(B.rect(-4, -36.4, 1.6, 1.2), IRON[2]).f(B.rect(2.4, -36.4, 1.6, 1.2), IRON[2]).f(B.circ(0, -36.2, .8), '#c8962e');
      if (snow) B.f('M-14 -35.4Q0 -38.8 14 -35.4Q0 -36.4 -14 -35.4Z', '#f4f8fb', .95).f(B.rr(-4.4, -39.6, 8.8, 1.6, .8), '#f4f8fb', .95);
      B.tufts(r, -22.5, .6, 5, 3, season).tufts(r, 22, .8, 5, 3, season).tufts(r, -12, 1.6, 3, 2, season);
    } },
    'chime-hoop': { box: [-24, -103, 38, 8], draw(B, o) {
      const { r, season } = o, D = o.D, snow = season === 'winter', R = P1_CHIME_RING;
      // the foot: worn ground, the shadow, three stones packed round the post, grass between them
      B.f(D.blob(r, -9, 2.4, 13, 3, 8, .4), '#6a5236', .22);
      B.shadow(-7, 1, 15, 3.6, .32);
      // the post: oak, lit along its left side, the grain, a cap
      B.post(-10, -95, 0, 5.2, OAK);
      for (let i = 0; i < 6; i++) { const y = -88 + i * 14 + r() * 6; B.s(`M${-11 + r() * 2} ${y.toFixed(1)}v${(4 + r() * 5).toFixed(1)}`, OAK[3], .45, .45); }
      B.f(B.rr(-13.4, -98.4, 6.8, 3.6, 1), OAK[1]).f(B.rr(-13.4, -98.4, 6.8, 1.2, .6), OAK[2], .8);
      // the iron arm: out from the post's top, a brace under it, a scroll at its end; a hook where the hoop hangs
      B.s(`M-7.4 -90H${R.x + 4}`, IRON[0], 2).s(`M-7.4 -90.6H${R.x + 4}`, IRON[2], .6, .7);
      B.s('M-7.4 -76Q2 -79 9 -90', IRON[0], 1.6).s('M-7.4 -76.6Q2 -79.6 9 -90.6', IRON[2], .5, .6);
      B.s(`M${R.x + 4} -90q4 0 4 -3.4q0 -3 -3 -3q-2.4 0 -2.4 2.2q0 1.6 1.6 1.6`, IRON[0], 1.5, 1).s(`M${R.x + 4} -90.6q3.4 0 3.4 -2.8`, IRON[2], .5, .6);
      B.s(`M${R.x} -90v3.4`, IRON[1], 1.1).f(B.circ(R.x, -86.4, 1), IRON[1]);
      // three cords down to the hoop
      for (const a of [Math.PI * .1, Math.PI * .55, Math.PI * 1.2]) { const x = R.x + Math.cos(a) * R.rx, y = R.y + Math.sin(a) * R.ry; B.s(`M${R.x} -86.4L${x.toFixed(1)} ${y.toFixed(1)}`, '#8a7656', .6, .85); }
      // the hoop: a ring of bent ash, its far side in shade, its near side lit, little brass hooks along the front for what you thread on
      B.s(`M${R.x - R.rx} ${R.y}A${R.rx} ${R.ry} 0 0 1 ${R.x + R.rx} ${R.y}`, OAK[3], 2.6).s(`M${R.x - R.rx} ${R.y}A${R.rx} ${R.ry} 0 0 0 ${R.x + R.rx} ${R.y}`, OAK[1], 2.8).s(`M${R.x - R.rx + 1} ${R.y + .8}A${R.rx - 1} ${R.ry - 1} 0 0 0 ${R.x + R.rx - 1} ${R.y + .8}`, OAK[2], .8, .7);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (.12 + i * .152), x = R.x + Math.cos(a) * R.rx, y = R.y + Math.sin(a) * R.ry; B.f(B.circ(x, y + 1.6, .55), '#c8962e'); }
      if (snow) B.s(`M-13 -98.6H-6.6M-7 -90.9H${R.x + 2}`, '#f4f8fb', 1.4, .9);
      B.stone(r, -14.4, .4, 3.4, 2.2, STONE, snow ? null : MOSS).stone(r, -5.4, .9, 3, 1.9, STONE, null).stone(r, -10, 2.2, 2.6, 1.5, STONE, snow ? null : MOSS);
      B.tufts(r, -17.5, 1, 4, 3, season).tufts(r, -2.6, 1.4, 4, 3, season);
    } },
    'work-bed': { box: [-64, -28, 66, 9], draw(B, o) {
      const { r, H, season } = o, D = o.D, snow = season === 'winter';
      // the ground round it, the shadow along its length
      B.f(D.blob(r, 0, 3.6, 60, 3.4, 12, .3), '#6a5236', .18);
      B.shadow(1, 2, 64, 6, .3);
      // the soil: a dark mulched top, lit a little at the back, flecks of bark and leaf
      const top = 'M-54 -23L54 -23L58 -7L-58 -7Z';
      B.f(top, B.lin(0, -23, 0, -7, [[0, '#5a4030'], [1, '#3e2a1e']]));
      for (let i = 0; i < 90; i++) { const x = -55 + r() * 110, y = -22 + r() * 14.6; B.f(B.ell(x, y, .5 + r() * 1.1, .35 + r() * .5), r() < .5 ? '#7a5a3e' : '#2e1e14', .55); }
      if (snow) B.f(top, '#e8eef2', .88);
      // the back plank, the two ends and the front plank: oak, lit along their tops
      B.f(B.poly([[-55, -27], [55, -27], [55, -22.6], [-55, -22.6]]), OAK[1]).f(B.rect(-55, -27, 110, 1.3), OAK[2], .75);
      for (const s of [-1, 1]) { const xo = s * 55, xi = s * 59; B.f(B.poly([[xo, -27], [xo + s * 3.6, -27], [xi + s * 3.6, -6], [xi, -6]]), s < 0 ? OAK[2] : OAK[1]).f(B.poly([[xi, -6], [xi + s * 3.6, -6], [xi + s * 3.6, 3], [xi, 3]]), s < 0 ? OAK[0] : OAK[3]); }
      const front = 'M-59 -7L59 -7L59 3L-59 3Z';
      B.f(front, H.lit(B, -59, 59, OAK[0])).f(B.rect(-59, -7, 118, 1.6), OAK[2], .8).s('M-59 -2H59', OAK[3], .6, .45);
      for (let i = 0; i < 8; i++) { const gx = -55 + r() * 108; B.s(`M${gx.toFixed(1)} ${(-4.6 + r() * 5).toFixed(1)}h${(4 + r() * 8).toFixed(1)}`, OAK[1], .5, .5); }
      // the slats between the squares: five across, one along, a shade on their right side
      for (let c = 1; c < 6; c++) { const xb = -52.2 + 17.4 * c, xf = -55.8 + 18.6 * c; B.f(B.poly([[xb - .8, -22.6], [xb + .8, -22.6], [xf + .9, -7], [xf - .9, -7]]), OAK[1]).f(B.poly([[xb - .8, -22.6], [xb - .2, -22.6], [xf - .3, -7], [xf - .9, -7]]), OAK[2], .7); }
      B.f(B.poly([[-56.6, -14.6], [56.6, -14.6], [56.9, -13.2], [-56.9, -13.2]]), OAK[1]).f(B.poly([[-56.6, -14.6], [56.6, -14.6], [56.7, -14.1], [-56.7, -14.1]]), OAK[2], .7);
      // corner posts with caps
      for (const [x, y0, y1, k] of [[-58.4, -28.6, 3, 0], [58.4, -28.6, 3, 1]]) { B.f(B.rect(x - 2.6, y0, 5.2, y1 - y0), k ? OAK[1] : OAK[0]).f(B.rect(x - 2.6, y0, 1.4, y1 - y0), OAK[2], .6).f(B.rr(x - 3.2, y0 - 1.6, 6.4, 2.2, .8), OAK[2]); }
      if (snow) B.s('M-55 -27.4H55M-59 -7.4H59', '#f4f8fb', 1.6, .9);
      B.tufts(r, -61, 2.6, 5, 3, season).tufts(r, 62, 2.4, 5, 3, season).tufts(r, -20, 3.6, 8, 2, season).tufts(r, 30, 3.6, 8, 2, season);
    } },
  };
})());
