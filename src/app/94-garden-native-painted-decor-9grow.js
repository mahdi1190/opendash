/* Painted decorations, grow something new (FUN-ROADMAP Phase 5, 94-garden-grow-*.js): the beehive, the straw skep and the colour chart.
 * The family look: white-painted lifts and weathered oak, golden straw, clover and worn earth at every foot, a contact shadow, lit from
 * the upper left like the opening scenes. Sizes against H, the gardener's height (41 world px; these draw at 0.8, so 52 units): the hive
 * 0.8 H to its ridge on a low stand (drawn at .66), the skep 0.6 H on its board (.72), the colour chart 1.1 H. At dawn and by day, spring to autumn, a few bees
 * hang about each entrance (anim parts); the ones that fly out to the flowers are sprites of their own (94-garden-grow-2bees-world.js).
 * Registry: 94-garden-native-painted-decor-0kit.js. */
GardenPaintedDecor.add('grow', (function () {
  const PAINT = ['#f6f3ea', '#d9d2c0', '#ffffff', '#b4ab98'], OAK = ['#8a6a44', '#6e5234', '#a8865a', '#4e3a24'], TIN = ['#a3aca4', '#7e8880', '#c4ccc4', '#5e6660'];
  const STRAW = ['#d8b060', '#b88a3c', '#ecd08a', '#8a6428'], STONE = ['#b4b0a6', '#8e8a82', '#d8d4ca', '#6e6a62'], MOSS = ['#7d8f4e', '#a3b06a'];
  const bees = (season, night) => !night && season !== 'winter';
  // clover, a little worn earth in front, tufts: the ground a hive has stood on for years
  function foot(B, o, w, front) {
    const { r } = o, L = o.K.leafOf(o.season);
    B.f(o.D.blob(r, 0, 2.4 + front, w * .42, 2.6, 8, .35), '#8a7656', .5).f(o.D.blob(r, -w * .08, 1.8 + front, w * .22, 1.3, 7, .4), '#a89470', .45);
    for (let i = 0; i < 11; i++) { const x = (r() - .5) * w * 1.5, y = .6 + r() * 3.4; if (Math.abs(x) < w * .3 && y > 1.5) continue; B.f(o.D.blob(r, x, y, 3.4, 1.7, 6, .5), L[1], .92).f(o.D.blob(r, x - .7, y - .7, 2.1, 1, 5, .5), L[2], .85); }
    if (o.season !== 'winter') B.flowers(r, -w * .58, 2.2, 9, 4, ['#f4f2ea', '#e8a7c8', '#f4f2ea']).flowers(r, w * .6, 2.8, 9, 4, ['#e8a7c8', '#f4f2ea']);
    B.tufts(r, 0, 2.4, w * 1.4, 9, o.season);
  }
  // a honeybee in a few strokes: a golden body with dark bands, a pale blur of wings
  function bee(B, x, y, k, flip) {
    const s = flip ? -1 : 1;
    B.f(B.ell(x - .6 * k * s, y - 1.6 * k, 1.5 * k, 1 * k), 'rgba(236,246,250,.85)').f(B.ell(x + .5 * k * s, y - 1.7 * k, 1.2 * k, .9 * k), 'rgba(236,246,250,.75)');
    B.f(B.ell(x, y, 1.9 * k, 1.2 * k), '#e8a628').f(B.rect(x - .5 * k, y - 1.15 * k, .7 * k, 2.3 * k), '#2c2520').f(B.rect(x + .7 * k, y - 1.05 * k, .6 * k, 2.1 * k), '#2c2520').f(B.circ(x + 1.8 * k * s, y - .2 * k, .8 * k), '#2c2520');
  }
  // one white lift of the hive: flared at its foot (as the old hives are), lit from the left, a shadow under the step above it
  function lift(B, y0, y1, wb, wt) {
    const d = `M${-wb} ${y0}L${wb} ${y0}L${wt} ${y1}L${-wt} ${y1}Z`;
    B.f(d, B.lin(-wb, 0, wb, 0, [[0, PAINT[2]], [.38, PAINT[0]], [.82, PAINT[1]], [1, PAINT[3]]]));
    B.f(`M${-wb} ${y0}L${wb} ${y0}L${wb - .4} ${y0 - 1.1}L${-wb + .4} ${y0 - 1.1}Z`, PAINT[3], .5);   // the flared foot's lit edge, in shadow
    B.s(`M${-wt + .4} ${y1 + .5}H${wt - .4}`, PAINT[3], .7, .55);
    for (const x of [-wt * .45, wt * .2]) B.s(`M${x} ${y1 + 1.4}L${x * 1.04} ${y0 - 1.6}`, PAINT[1], .45, .45);   // the boards' faint joints
  }
  return {
    /* a WBC hive: three white lifts on a floor and a short oak stand, a tin gable roof, the entrance on the landing board */
    beehive: { box: [-30, -54, 30, 9], scale: .66, draw(B, o) {
      const { r } = o; B.shadow(1, 2.4, 22, 5, .3);
      foot(B, o, 30, 1);
      // the stand: two short legs, a cross rail, the floor with its landing board sloping out at the front
      B.post(-10, -7, 1.4, 2.8, OAK).post(10, -7, 1.4, 2.8, OAK).f(B.rect(-10, -3.4, 20, 1.4), OAK[1], .9);
      B.beam(-14, -9.2, 28, 2.6, OAK);
      B.f('M-7.4 -7.4L7.4 -7.4L9.4 -4.6L-9.4 -4.6Z', OAK[2]).f('M-9.4 -4.6L9.4 -4.6L9.4 -3.8L-9.4 -3.8Z', OAK[3], .7);
      // the lifts, bottom to top, each a little narrower, each flared
      lift(B, -9.2, -21, 13.6, 11.4);
      lift(B, -21, -30.4, 12.8, 11);
      lift(B, -30.4, -37.6, 12.4, 10.8);
      // the entrance: a dark slot under the bottom lift, a little porch over it
      B.f(B.rr(-6.4, -11.4, 12.8, 2.4, .8), '#2a2018').f(B.rect(-7, -12.2, 14, .9), PAINT[1], .9);
      for (const [x, y, f] of [[-3.6, -8.2, 0], [2.2, -7.6, 1], [5.2, -6.6, 0]]) bee(B, x, y, .75, f);   // bees on the landing board
      // the roof: a tin gable with a little overhang, its eaves in shadow, a vent near the ridge
      B.f('M-14.6 -37.4L14.6 -37.4L12.4 -39.4L-12.4 -39.4Z', TIN[3], .6);
      B.f('M-15.4 -38.6L0 -49.6L15.4 -38.6Z', B.lin(-15, 0, 15, 0, [[0, TIN[2]], [.45, TIN[0]], [1, TIN[1]]]));
      B.s('M-15.4 -38.6L0 -49.6L15.4 -38.6', TIN[3], 1, .8).s('M-13 -38.8L0 -48', TIN[2], .7, .7);
      B.f(B.rr(-2.6, -44.2, 5.2, 2, .8), TIN[3], .85);
      B.f(B.ell(-6, -41, 3, .8), '#ffffff', .25);
    }, anim: [
      { id: 'b1', x: -9, y: -15, kind: 'bob', speed: 3.1, amp: 2.2, box: [-4, -4, 4, 2], draw(B, o) { if (bees(o.season, o.night)) bee(B, 0, 0, .8, 0); } },
      { id: 'b2', x: 10, y: -19, kind: 'bob', speed: 2.4, amp: 3, box: [-4, -4, 4, 2], draw(B, o) { if (bees(o.season, o.night)) bee(B, 0, 0, .8, 1); } },
      { id: 'b3', x: 3, y: -14, kind: 'bob', speed: 3.7, amp: 1.6, box: [-4, -4, 4, 2], draw(B, o) { if (bees(o.season, o.night)) bee(B, 0, 0, .7, 0); } },
    ] },
    /* a coiled straw skep on a weathered board on a flat stone, its doorway at the foot */
    'bee-skep': { box: [-26, -40, 26, 9], scale: .72, draw(B, o) {
      const { r } = o; B.shadow(1, 2.2, 18, 4.6, .3);
      foot(B, o, 24, .6);
      B.stone(r, 0, -1.4, 13, 3.2, STONE, MOSS);
      B.beam(-12.6, -5.4, 25.2, 2.6, OAK);
      // the coils: rings of straw, each a little narrower, light to the upper left, the binding showing as small dark stitches
      const rows = 7;
      for (let i = 0; i < rows; i++) {
        const t = i / (rows - 1), y = -6.6 - i * 4.2, w = 11.6 * Math.sqrt(1 - t * .78) + .6, h = 2.4;
        B.f(B.ell(0, y, w, h), B.lin(-w, 0, w, 0, [[0, STRAW[2]], [.45, STRAW[0]], [1, STRAW[1]]]));
        B.s(`M${-w * .94} ${y + h * .55}Q0 ${y + h * 1.25} ${w * .94} ${y + h * .55}`, STRAW[3], .7, .55);
        for (let k = 0; k < 5; k++) { const sx = -w * .7 + k * w * .35 + (i % 2) * w * .17; B.s(`M${sx} ${y - h * .5}l.6 ${h * .9}`, STRAW[3], .55, .5); }
      }
      B.f(B.ell(0, -33.2, 3.6, 2), STRAW[0]).f(B.ell(-1.2, -33.8, 1.6, .9), STRAW[2], .9);
      // the doorway, and a couple of bees at it
      B.f('M-3.6 -5.6Q-3.6 -9.6 0 -9.6Q3.6 -9.6 3.6 -5.6Z', '#2a2018');
      bee(B, -5.4, -5.8, .7, 0); bee(B, 5.2, -6.6, .7, 1);
    }, anim: [
      { id: 'b1', x: -8, y: -13, kind: 'bob', speed: 2.9, amp: 2.4, box: [-4, -4, 4, 2], draw(B, o) { if (bees(o.season, o.night)) bee(B, 0, 0, .8, 0); } },
      { id: 'b2', x: 9, y: -17, kind: 'bob', speed: 3.4, amp: 2, box: [-4, -4, 4, 2], draw(B, o) { if (bees(o.season, o.night)) bee(B, 0, 0, .75, 1); } },
    ] },
    /* the colour chart: a little oak easel by the beds, a painted board of ten blooms in the colours your bees bred */
    'colour-frame': { box: [-28, -62, 28, 8], draw(B, o) {
      const { r } = o; B.shadow(1, 2, 18, 4.4, .26);
      foot(B, o, 22, 0);
      B.s('M-10 1L-6 -46M10 1L6 -46', OAK[1], 2.6).s('M-10.4 1L-6.4 -46', OAK[2], .9, .6).s('M0 1L0 -40', OAK[3], 1.8, .7);
      B.f(B.rr(-17, -56, 34, 30, 2), OAK[1]).f(B.rr(-15.4, -54.4, 30.8, 26.8, 1.6), '#f6efdc');
      B.f(B.rr(-15.4, -54.4, 30.8, 3.2, 1), '#e8dcc0');
      const cols = ['#f4b8c6', '#e8608a', '#c2a4ea', '#8cbaf0', '#f8c8a4', '#f6dc6a', '#a81c3a', '#7cc8b6', '#2a1c3c', '#f5a66c'];
      for (let i = 0; i < 10; i++) { const x = -11 + (i % 5) * 5.5, y = -46 + Math.floor(i / 5) * 9; B.s(`M${x} ${y + 3}v3`, '#5e8a44', .8).f(B.circ(x, y, 2.3), cols[i]).f(B.circ(x - .7, y - .7, .9), '#ffffff', .45); }
      B.s('M-10 -31.4H10', '#8a6a44', .8, .6);
      B.f(B.rect(-17.6, -26.6, 35.2, 2.2), OAK[0]).f(B.rect(-17.6, -26.6, 35.2, .8), OAK[2], .7);
    } },
  };
})());
