/* Painted decorations from the travelling fair, step 2 (src/app/94-garden-zz-8fair-6show.js, -7race.js, -7year.js): the Vale Show's rosettes
 * and its highly commended card, the three-legged race's ribbon, the tug-of-war knot on its stump, the four matching keepsakes (a pair of
 * carousel tokens on a little easel; your friend has the other), and the painted year wheel. Each on a foot that meets the grass (a contact
 * shadow, tufts), lit from the upper left, sized against H (41 px): a rosette 1 H, the year wheel 1.4 H. Registry: -0kit.js. */
GardenPaintedDecor.add('fair', (function () {
  const WOOD = ['#8a6a46', '#6a5034', '#b08c5e', '#3e3022'], GOLD = '#e2b03a', CREAM = '#f6ecd6';
  const ground = (B, r, w, o) => { B.shadow(0, 1, w, w * .28, .26); B.tufts(r, 0, 2, w * 1.5, 5, o.season); };
  // a show rosette on a short post: two tails, eighteen pleats, a gold centre with the Show's star
  const rosette = (B, r, o, c0, c1, hh, R) => {
    const y = -hh; ground(B, r, 8, o);
    B.post(0, y + 4, 0, 3, WOOD);
    for (const s of [-1, 1]) B.f(`M${s * 2} ${y + 4}l${s * 6} ${R * 1.5}l${-s * 3} -2.4l${-s * 3} 3.6l${s * -1} ${-R * 1.4}z`, s < 0 ? c1 : c0);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, a2 = (i + 1) / 18 * Math.PI * 2; B.f(B.poly([[0, y], [Math.cos(a) * R, y + Math.sin(a) * R], [Math.cos(a2) * R * .96, y + Math.sin(a2) * R * .96]]), i % 2 ? c0 : c1); }
    B.f(B.circ(0, y, R), B.rad(-R * .4, y - R * .4, R * 1.4, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(0,0,0,.18)']]));
    B.f(B.circ(0, y, R * .55), GOLD).f(B.circ(0, y, R * .44), '#fff4c8');
    const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .14 : R * .32; st.push([Math.cos(a) * rr, y + Math.sin(a) * rr]); } B.f(B.poly(st), GOLD).f(B.ell(-R * .2, y - R * .24, R * .16, R * .1), '#ffffff', .6);
  };
  // a carousel token: a round brass disc with a horse's head stamped on it, on a little easel; its season's colour as a ribbon
  const token = (B, r, o, rib, mark) => {
    ground(B, r, 10, o);
    B.s('M-6 0L-2 -24M6 0L2 -24M0 -24L0 1', WOOD[1], 1.6).f(B.rect(-8, -9, 16, 1.8), WOOD[0]);
    B.f(B.circ(0, -18, 8.6), '#a8802a').f(B.circ(-.6, -18.6, 7.8), '#e2b84a').f(B.circ(-.6, -18.6, 6), '#f2d27a', .8);
    B.f('M-3.6 -15.6q-.6 -5 3 -7q3 -1 4 1.6l-1.8 .4q1 2.4 -.6 4.6z', '#a8802a', .9).f(B.circ(.6, -20.4, .5), '#6a4a1a');
    B.f(B.ell(-3, -21.4, 2.2, 1.2), '#ffffff', .55);
    B.f(`M-2 -10l-3 6l2.2 -1l1.4 2l1 -6z`, rib).f(`M2 -10l3 6l-2.2 -1l-1.4 2l-1 -6z`, rib, .85);
    if (mark) mark(B);
  };
  return {
    'fair-rosette-1': { box: [-20, -72, 20, 6], draw(B, o) { rosette(B, o.r, o, '#c8453a', '#a8302a', 50, 15); } },
    'fair-rosette-2': { box: [-18, -66, 18, 6], draw(B, o) { rosette(B, o.r, o, '#3f6ab0', '#2f4f8a', 46, 13.5); } },
    'fair-rosette-3': { box: [-18, -64, 18, 6], draw(B, o) { rosette(B, o.r, o, '#e2b03a', '#c8901e', 44, 13); } },
    'fair-rosette-hc': { box: [-16, -48, 16, 6], draw(B, o) {
      const { r } = o; ground(B, r, 8, o); B.post(0, -28, 0, 2.6, WOOD);
      B.f(B.rr(-11, -42, 22, 15, 1.6), '#2a2018', .2).f(B.rr(-12, -43, 22, 15, 1.6), '#f6f2e6').f(B.rect(-12, -43, 22, 3.4), '#3a7656');
      B.s('M-8 -34h14M-8 -31h10', '#8a7a5a', .7, .7).f(B.circ(6, -32, 2.4), '#3a7656').f(B.circ(6, -32, 1), '#ffffff', .7);
    } },
    'fair-race-ribbon': { box: [-20, -50, 20, 6], draw(B, o) {
      const { r } = o; ground(B, r, 10, o); B.post(0, -40, 0, 3, WOOD);
      // the scarf you were tied with, knotted round the post, its ends hanging
      B.f('M-5 -16q5 -3 10 0v4q-5 -3 -10 0z', '#3f7fa8').f('M3 -14l5 12l-2.4 .4l-4 -10z', '#3f7fa8', .9).f('M-3 -14l-3 11l2.2 .6l2.6 -10z', '#2f5f88', .9);
      B.f('M-1.4 -40h2.8l1 14h-4.8z', '#c8453a').f(`M-2 -26l-3.4 8l2.4 -1.2l1.6 2.4l1.4 -8.6z`, '#c8453a').f(`M2 -26l3.4 8l-2.4 -1.2l-1.6 2.4l-1.4 -8.6z`, '#a8302a');
      B.f(B.circ(0, -38, 6.2), GOLD).f(B.circ(-.4, -38.4, 4.4), '#fff4c8').s('M-2 -38.4h3.4M-.6 -40v3.6', '#c8453a', 1);
    } },
    'fair-tug-knot': { box: [-22, -36, 22, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 16, o);
      // a stump, its rings on top; on it the knot, its two rope ends hanging down the sides into the straw
      B.f('M-13 0l1 -16q12 -4 24 0l1 16z', H.lit(B, -13, 13, '#8a6a46')).f(B.ell(0, -16, 12, 3.4), '#b08c5e').s(B.ell(0, -16, 7, 2), '#8a6a46', .7, .8).s(B.ell(0, -16, 3, 1), '#8a6a46', .7, .8);
      for (let i = 0; i < 6; i++) B.s(`M${-10 + i * 4} -1l${(r() - .5) * 6} -4`, '#e8d48a', 1, .8);
      B.s('M-12 -18q-6 8 -4 17M12 -18q7 6 5 17', '#c8b48a', 3.2).s('M-12 -18q-6 8 -4 17M12 -18q7 6 5 17', '#8a7450', .8, .6);
      B.f(B.ell(0, -22, 8, 6), '#c8b48a').s('M-6 -24q6 -4 12 2M-7 -20q7 3 14 -2M-2 -27q2 5 0 10', '#8a7450', 1, .8).f(B.ell(-3, -25, 2.4, 1.4), '#ffffff', .35);
    } },
    'fair-pair-may': { box: [-18, -32, 18, 6], draw(B, o) { token(B, o.r, o, '#e86a8a', (Bx) => Bx.f(Bx.circ(5.6, -24.6, 1.6), '#7ac05a')); } },
    'fair-pair-lammas': { box: [-18, -32, 18, 6], draw(B, o) { token(B, o.r, o, '#c8453a', (Bx) => Bx.s('M5 -22l2 -5M6 -22l3 -3M4 -22l0 -5', '#c89a3a', .9)); } },
    'fair-pair-goose': { box: [-18, -32, 18, 6], draw(B, o) { token(B, o.r, o, '#a8582a', (Bx) => Bx.f('M4 -21q4 -6 7 -7q-2 4 -6 8z', CREAM).s('M4 -21q4 -5 7 -7', '#8a8a8a', .5)); } },
    'fair-pair-frost': { box: [-18, -32, 18, 6], draw(B, o) { token(B, o.r, o, '#9ac0d8', (Bx) => Bx.s('M7 -27v6M4.4 -25.4l5.2 3M4.4 -22.6l5.2 -3', '#ffffff', .8)); } },
    'fair-year-wheel': { box: [-26, -66, 26, 6], draw(B, o) {
      const { r } = o; ground(B, r, 10, o); B.post(0, -40, 0, 3.4, WOOD);
      // the wheel: four painted quarters (winter at the top, then spring, summer, autumn round the way the year goes), a rim of tiny stamps,
      // a brass hand at today
      const cx = 0, cy = -46, R = 18, Q = ['#cfe0ea', '#9acb6a', '#f2c43a', '#c8743a'];
      B.f(B.circ(cx + 1, cy + 1.4, R + 2), '#2a2018', .25).f(B.circ(cx, cy, R + 2), WOOD[1]);
      for (let q = 0; q < 4; q++) { const a0 = -Math.PI / 2 - Math.PI / 4 + q * Math.PI / 2, a1 = a0 + Math.PI / 2; B.f(`M${cx} ${cy}L${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R}A${R} ${R} 0 0 1 ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R}z`, Q[q]); }
      for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; B.f(B.circ(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), 1.3), i % 3 ? '#fbf3e0' : '#c8453a', .9); }
      B.s(`M${cx} ${cy}L${cx + 8} ${cy - 11}`, '#a8802a', 1.8).f(B.circ(cx, cy, 2.6), GOLD).f(B.ell(cx - 6, cy - 8, 5, 2.6), '#ffffff', .25);
    } },
  };
})());
