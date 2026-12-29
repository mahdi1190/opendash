{
/* By the Stem (src/app/94-garden-zz-rgames-stem.js), as it stands at the florist's: a round table with a vase that turns, a bunch half made, two pails of flowers and a pair of scissors. */
const C = V.rooms3;
C.station('by-the-stem', { size: [.9, .54, 1.3], build(G) {
  const head = (k, c, x, y, z, s = 1, mid = '#f0b428') => { k.mt = 'cloth'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.ball(.026 * s, c, { x: x + Math.cos(a) * .032 * s, y: y + Math.sin(a) * .012 * s, z: z + Math.sin(a) * .032 * s, sy: .55 }); } k.ball(.02 * s, mid, { x, y: y + .014 * s, z }); };
  G.still((k, o) => {
    k.mt = 'wood'; k.turn([[0, 0], [.17, 0], [.17, .03], [.05, .07], [.04, .56], [.12, .62], [0, .62]], o.wood[0], { seg: 18 }); k.turn([[0, .62], [.3, .62], [.31, .64], [.3, .66], [0, .66]], o.wood[1], { seg: 26 });
    for (const [x, c, d, m] of [[-.34, '#c8383a', '#6a8c48', '#8a1c22'], [.34, '#efb42c', '#5a7c3c', '#4a2a14']]) { k.mt = 'iron'; k.turn([[0, 0], [.075, 0], [.1, .22], [.092, .22], [.07, .02], [0, .02]], '#8f9ea2', { x, z: .08, seg: 18 }); k.mt = 'cloth'; for (let i = 0; i < 6; i++) { const a = i * 1.1, r = i ? .062 : 0, px = x + Math.cos(a) * r, pz = .08 + Math.sin(a) * r, h = .36 + (i % 3) * .05; k.cyl(.006, .006, h - .1, d, { x: px * .6 + x * .4, y: .1, z: pz }); head(k, c, px, h, pz, 1.05, m); } }
    k.mt = 'iron'; k.box(.12, .006, .014, '#b8c0c4', { x: .15, y: .665, z: .16, ry: .5 }); k.box(.12, .006, .014, '#b8c0c4', { x: .15, y: .667, z: .16, ry: .2 }); k.mt = 'paint'; for (const z of [.12, .19]) k.turn([[.014, 0], [.022, .004], [.014, .008]], '#c8543a', { x: .085, y: .664, z, seg: 12 });
  });
  const v = G.part((k) => {
    k.mt = 'wood'; k.cyl(.12, .12, .018, '#c08a54', { y: 0 }); k.mt = 'glaze'; k.turn([[0, .018], [.05, .018], [.095, .1], [.06, .19], [.05, .22], [.058, .235], [.046, .235], [.04, .2], [0, .2]], '#3f8088', { seg: 20 }); k.mt = 'cloth'; const L = [['#e88aa8', 0, .47, 0], ['#3f6fc8', .1, .42, .03], ['#f6f2e6', -.09, .43, .05], ['#c8383a', .03, .41, .11], ['#e88aa8', -.05, .4, -.1], ['#efb42c', .09, .4, -.07], ['#f6f2e6', .13, .34, .08], ['#c8383a', -.14, .35, -.02], ['#3f6fc8', -.07, .33, .13]];
    for (const [c, x, y, z] of L) { k.cyl(.006, .006, y - .2, '#5f8640', { x: x * .5, y: .2, z: z * .5 }); head(k, c, x, y, z, 1.25); } for (let i = 0; i < 7; i++) k.ball(.04, i % 2 ? '#64883e' : '#4c6e34', { x: Math.cos(i * .9) * .08, y: .27, z: Math.sin(i * .9) * .08, sy: .5 });
  }, { y: .66 }); let w = .2; return { frame(near, _, dt) { w += ((near ? 1.1 : .2) - w) * Math.min(1, dt * 2); v.rotation.y += w * dt; } };
} });
}
