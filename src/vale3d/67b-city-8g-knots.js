{
/* Knots (src/app/94-garden-zz-rgames-knots.js), as it stands in the net-loft: a board of sailcloth with a net pinned on it, a coil of rope, and a crab going to and fro along the top. */
const C = V.rooms3;
C.station('knots', { size: [.86, .5, 1.24], wall: true, build(G) {
  const P = [[-.27, .98], [.24, 1.02], [-.05, .78], [.28, .62], [-.28, .56], [.02, .5]], E = [[0, 1], [0, 3], [1, 4], [2, 5], [4, 3], [1, 5], [0, 2]];
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.39, .39]) { k.box(.05, 1.16, .05, o.wood[0], { x, z: -.1, r: .008 }); k.box(.06, .05, .44, o.wood[1], { x, r: .01 }); } k.box(.82, .06, .06, o.wood[1], { y: 1.1, z: -.1, r: .01 }); k.box(.82, .05, .06, o.wood[1], { y: .38, z: -.1 }); k.mt = 'cloth'; k.box(.74, .68, .02, '#46616a', { y: .42, z: -.1 });
    k.mt = 'straw'; E.forEach(([a, b], i) => { const [x0, y0] = P[a], [x1, y1] = P[b], l = Math.hypot(x1 - x0, y1 - y0); k.box(l, .017, .014, ['#c9a468', '#d6b67c', '#b56a4c', '#9db0b4'][i % 4], { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - .008, z: -.078 + i * .002, rz: Math.atan2(y1 - y0, x1 - x0), r: .005 }); }); k.mt = 'brass'; for (const [x, y] of P) k.ball(.03, C.BRASS, { x, y, z: -.066, sz: .7 });
    k.mt = 'straw'; for (let i = 0; i < 5; i++) k.turn([[.1 - i * .004, 0], [.13 - i * .004, .012], [.1 - i * .004, .03], [.075, .012]], i % 2 ? '#b98d54' : '#c9a468', { x: -.18, y: i * .026, z: .12, seg: 20 }); k.mt = 'glass'; k.ball(.07, '#c8543a', { x: .2, y: .07, z: .1 }); k.ball(.055, '#e0b04a', { x: .31, y: .055, z: .02 });
  });
  const crab = G.part((k) => { k.mt = 'glaze'; k.ball(.05, '#e0603e', { y: .045, sx: 1.35, sy: .62, sz: .9 }); for (const e of [-1, 1]) { k.ball(.012, '#fffaf0', { x: e * .02, y: .09, z: .03 }); k.ball(.006, '#1c1214', { x: e * .02, y: .092, z: .041 }); k.ball(.022, '#d8573a', { x: e * .085, y: .07, z: .03, sy: .8 }); for (let i = 0; i < 3; i++) k.box(.045, .009, .009, '#8a2c1c', { x: e * .075, y: .016, z: -.025 + i * .022, rz: e * -.5 }); } }, { y: 1.16, z: -.08 });
  let x = 0, d = 1, rest = 0; return { frame(near, _, dt, t) { if (rest > 0) rest -= dt; else { x += d * dt * (near ? .14 : .06); if (Math.abs(x) > .28) { x = Math.sign(x) * .28; d = -d; rest = .8; } } crab.position.x = x; crab.position.y = 1.16 + (rest > 0 ? 0 : Math.abs(Math.sin(t * 14)) * .008); crab.rotation.y = near ? Math.sin(t * 3) * .12 : 0; } };
} });
}
