/* Painted things for wild ground (FUN-ROADMAP Phase 5, G2; 94-garden-grow-4swap.js, -5homes.js): the seed swap box, the bat box and the
 * wild corner sign, in the opening scenes' house style (lit from the upper left, no outlines, lobed natural shapes), each standing in
 * its own patch of grass with a contact shadow and growth at its foot (rules 13 and 14). Sizes against H, the gardener's height (41
 * world px): the swap box on its post about 1.3 H, its little house of packets at chest height; the bat box high on a post, about 2 H;
 * the sign 1 H. The swap box is one drawing for two things of one kind: the decoration you buy (GardenPaintedDecor) and a box a layout
 * places (kind 'swap-box', painted through GardenPaintedProps.paintTable['sight:swapbox'], 94-garden-zz-7act-0kinds.js). Plain data
 * at load; the painters run when the world asks. */
(function () {
  'use strict';
  const OAK = ['#8a6a44', '#6e5234', '#a8865a', '#4e3a24'], ROOF = ['#5e6a5a', '#4a5448', '#7a8676', '#3a4238'], CREAM = ['#efe2c4', '#d8c8a4', '#f8f0dc', '#b8a47e'];
  const kitOf = () => window.GardenPaintedProps && GardenPaintedProps.kit;
  const leafOf = (season) => { const K = kitOf(); return K ? K.leafOf(season) : ['#46703a', '#5e8a44', '#82aa58', '#a9c674']; };
  // the grass it stands in: tufts round the foot, a little worn earth in front, a flower or two in season
  function foot(B, r, w, season) {
    const L = leafOf(season), D = sceneDraw;
    B.f(D.blob(r, 1, 2.2, w * 0.5, 2.4, 8, 0.35), '#8a7656', 0.42);
    for (let i = 0; i < 12; i++) { const x = (r() - 0.5) * w * 1.6, y = 0.4 + r() * 3.2; if (Math.abs(x) < w * 0.22 && y > 1.2) continue; B.f(D.blob(r, x, y, 3.2, 1.6, 6, 0.5), L[1], 0.92).f(D.blob(r, x - 0.7, y - 0.7, 2, 1, 5, 0.5), L[2], 0.85); }
    if (season !== 'winter') B.flowers(r, -w * 0.62, 2.2, 8, 3, ['#f4f2ea', '#f0d24a']).flowers(r, w * 0.64, 2.6, 8, 3, ['#e23d28', '#f4f2ea']);
    B.tufts(r, 0, 2.2, w * 1.5, 10, season);
  }
  /* the seed swap box: a little cupboard on an oak post, a shingled roof, a glazed door with packets standing inside, a tin number plate */
  function swapbox(B, o) {
    const K = kitOf(), r = K.rng(K.hash('gw-swapbox')), season = o.season || 'summer';
    B.shadow(1, 2.2, 15, 3.8, 0.3);
    foot(B, r, 14, season);
    // the post, set in a little cairn of stones, lit from the left
    B.post(0, -40, 0.6, 4.4, OAK);
    B.stone(r, -3.6, -0.2, 4.4, 2.2, ['#b4b0a6', '#8e8a82', '#d8d4ca', '#6e6a62'], ['#7d8f4e', '#a3b06a']).stone(r, 3.4, 0, 3.8, 2, ['#b4b0a6', '#8e8a82', '#d8d4ca', '#6e6a62']);
    B.f(B.rect(-1.4, -38, 2.8, 1.4), OAK[3], 0.5);   // (the post's shadow under the box)
    // the box: a cream-painted cupboard with an oak frame
    B.f(B.rr(-13, -70, 26, 32, 1.6), OAK[1]).f(B.rr(-12, -69, 24, 30, 1.2), CREAM[1]);
    B.f(B.rect(-12, -69, 7, 30), CREAM[2], 0.55).f(B.rect(6, -69, 6, 30), CREAM[3], 0.45);
    // the glass door and what is inside: two shelves of seed packets, leaning, in their colours
    B.f(B.rr(-9.6, -66.6, 19.2, 25.4, 1), '#3a3226');
    const packs = [['#e8a2b8', '#e23d28'], ['#f2e3b4', '#4a6fe3'], ['#d8e8c8', '#f2c030'], ['#f4d8b0', '#c45fa0'], ['#e4e0f4', '#7a4ac8'], ['#f0e6c8', '#5e8a44']];
    for (let i = 0; i < 6; i++) {
      const sx = -8.2 + (i % 3) * 5.6, sy = i < 3 ? -55.4 : -43.4, lean = (i % 2 ? 0.25 : -0.18);
      B.cx.save(); B.cx.translate(sx + 2.2, sy); B.cx.rotate(lean);
      B.f(B.rect(-2.2, -8.4, 4.6, 8.4), packs[i][0]).f(B.rect(-2.2, -8.4, 4.6, 1.4), '#ffffff', 0.35).f(B.circ(0.1, -4, 1.3), packs[i][1]);
      B.cx.restore();
    }
    B.f(B.rect(-9.6, -54.6, 19.2, 1.2), OAK[2]).f(B.rect(-9.6, -42.6, 19.2, 1.2), OAK[2]);
    // the glass: a pale sheen and a bright streak to the upper left, the door's frame and knob
    B.f(B.rr(-9.6, -66.6, 19.2, 25.4, 1), 'rgba(206,232,236,.22)').f(B.poly([[-8.6, -42], [-6.2, -42], [-2.2, -66], [-4.6, -66]]), '#ffffff', 0.32);
    B.s('M-9.6 -66.6H9.6V-41.2H-9.6Z', OAK[0], 1.4).s('M0.2 -66.6V-41.2', OAK[0], 0.9, 0.6);
    B.f(B.circ(7.2, -53.4, 1.1), '#c8a24a').f(B.circ(6.9, -53.7, 0.45), '#fff4c0', 0.8);
    // the roof: two shingled slopes with a little overhang, lit on the left, a ridge cap
    B.f('M-16.4 -68.4L0 -82L16.4 -68.4L14.2 -67L0 -78.4L-14.2 -67Z', ROOF[3], 0.6);
    B.f('M-16 -69.6L0 -82.4L0 -78.6L-13.4 -68.2Z', ROOF[2]).f('M16 -69.6L0 -82.4L0 -78.6L13.4 -68.2Z', ROOF[0]);
    for (let i = 1; i < 4; i++) { const t = i / 4; B.s(`M${(-16 * (1 - t)).toFixed(1)} ${(-69.6 - 12.8 * t).toFixed(1)}l-2 1.8`, ROOF[1], 0.7, 0.5).s(`M${(16 * (1 - t)).toFixed(1)} ${(-69.6 - 12.8 * t).toFixed(1)}l2 1.8`, ROOF[3], 0.7, 0.5); }   // (the shingles' courses)
    B.f(B.rr(-1.6, -84, 3.2, 3, 1), ROOF[1]);
    if (season === 'winter') B.f('M-16 -69.6L0 -82.4L16 -69.6L13 -70.4L0 -80L-13 -70.4Z', '#f2f5f6', 0.9);
    // a painted label under the door, and moss along the foot of the box
    B.f(B.rr(-7.6, -39.6, 15.2, 3.6, 0.8), '#f8f0dc').text('SEEDS', 0, -37.7, 2.6, '#6e5234', 'Georgia, serif', 'bold');
    B.f(sceneDraw.blob(r, -9, -38.8, 5, 1.2, 6, 0.5), '#7d8f4e', 0.7);
  }
  /* the bat box: a dark rough-sawn box high on a post, its slot at the bottom over a little landing board */
  function batbox(B, o) {
    const K = kitOf(), r = K.rng(K.hash('gw-batbox')), season = o.season || 'summer', T = ['#6e5236', '#523c28', '#8a6a48', '#3a2a1c'];
    B.shadow(1, 2, 12, 3.4, 0.28);
    foot(B, r, 12, season);
    B.post(0, -86, 0.6, 4, OAK);
    for (let i = 0; i < 5; i++) B.s(`M${-1 + (i % 2)} ${-16 - i * 14}l1.2 6`, OAK[3], 0.5, 0.45);   // (the grain of the post)
    // ivy climbing the post
    const L = leafOf(season); for (let i = 0; i < 7; i++) { const y = -4 - i * 6 - r() * 3, x = (i % 2 ? 2.4 : -2.4); B.f(sceneDraw.blob(r, x, y, 2.4, 1.8, 6, 0.4), L[i % 2 ? 0 : 1], 0.95); }
    // the box: wider at the top, a roof sloping back, the landing board below the slot
    B.f('M-11 -112L11 -112L10 -86L-10 -86Z', T[1]).f('M-11 -112L-4 -112L-3.4 -86L-10 -86Z', T[2], 0.6).f('M5 -112L11 -112L10 -86L5.4 -86Z', T[3], 0.4);
    for (let i = 0; i < 4; i++) B.s(`M-10 ${-108 + i * 6}H10`, T[3], 0.5, 0.35);
    B.f('M-13 -112.4L13 -112.4L11 -118L-11 -118Z', ROOF[1]).f('M-13 -112.4L-2 -112.4L-1 -118L-11 -118Z', ROOF[2], 0.7);
    B.f(B.rect(-8, -88.6, 16, 2.2), '#140e0a');   // the slot
    B.f('M-10 -86L10 -86L11 -80L-11 -80Z', T[0]).f('M-10 -86L-3 -86L-3.6 -80L-11 -80Z', T[2], 0.5);
    for (let i = 0; i < 4; i++) B.s(`M-9 ${-84.6 + i * 1.3}H9`, T[3], 0.4, 0.5);   // (grooves for little claws)
    if (season === 'winter') B.f('M-13 -112.4L13 -112.4L11 -117L-11 -117Z', '#f2f5f6', 0.85);
  }
  /* the wild corner sign: a little painted board on a stake, LET IT GROW in Quince's hand, poppies painted round it */
  function wildsign(B, o) {
    const K = kitOf(), r = K.rng(K.hash('gw-wildsign')), season = o.season || 'summer';
    B.shadow(1, 2, 11, 3, 0.26);
    foot(B, r, 11, season);
    B.post(0, -26, 0.4, 3.2, OAK);
    B.f(B.rr(-14, -44, 28, 17, 2), OAK[1]).f(B.rr(-12.8, -42.8, 25.6, 14.6, 1.4), '#f4ead0').f(B.rr(-12.8, -42.8, 25.6, 3, 1), '#ffffff', 0.4);
    B.text('LET IT', 0, -38.6, 4.2, '#6e3a24', 'Georgia, serif', 'bold').text('GROW', 0, -33.2, 5.2, '#a8321e', 'Georgia, serif', 'bold');
    for (const [x, y] of [[-10.4, -30.6], [10.2, -31.2], [-10.6, -41], [10.6, -41.2]]) { B.f(B.circ(x, y, 1.5), '#e23d28').f(B.circ(x + 0.2, y - 0.1, 0.5), '#2a1c18'); }
    B.f(sceneDraw.blob(r, 0, -27.4, 10, 1, 6, 0.5), '#7d8f4e', 0.35);
  }
  if (window.GardenPaintedDecor) GardenPaintedDecor.add('grow2', {
    'swap-box': { box: [-20, -88, 20, 8], scale: 0.66, draw: (B, o) => swapbox(B, o) },   // (its roof about 1.35 H)
    'bat-box': { box: [-18, -122, 18, 8], scale: 0.7, draw: (B, o) => batbox(B, o), anim: [] },   // (about 2 H to its roof; the slot 62 px up)
    'wild-sign': { box: [-18, -48, 18, 8], scale: 0.8, draw: (B, o) => wildsign(B, o) },
  });
  // a swap box a layout places (a `things` row of kind 'swap-box'): the same drawing, at the decoration's size
  if (window.GardenPaintedProps && GardenPaintedProps.paintTable) GardenPaintedProps.paintTable['sight:swapbox'] = { box: [-20, -88, 20, 8], scale: () => 0.66, draw: (B, o) => swapbox(B, o) };
})();
