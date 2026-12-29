{
/* Breath (src/app/94-garden-zz-rgames-breath.js), as it stands in the glassworks: a small furnace with a round mouth, and a pipe on its rest with hot glass on the end, rolling. */
const C = V.rooms3;
C.station('breath', { size: [.96, .6, 1.16], build(G) {
  G.still((k, o) => {
    k.mt = 'brick'; k.box(.42, .4, .46, '#8a4a34', { x: .25, r: .02 }); k.mt = 'stone'; k.box(.48, .05, .52, '#a59a88', { x: .25, y: .4, r: .012 }); k.mt = 'plaster'; k.turn([[.22, 0], [.23, .16], [.2, .32], [.12, .42], [.06, .46], [.06, .62], [.075, .64], [0, .64]], '#b87f5c', { x: .25, y: .45, z: -.03, seg: 22 });
    k.mt = 'brick'; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; k.box(.05, .045, .06, i % 2 ? '#a8603c' : '#7a4030', { x: .25 + Math.cos(a) * .105, y: .615 + Math.sin(a) * .105, z: .19, rz: a, r: .006 }); } k.mt = 'paint'; k.cyl(.085, .085, .02, '#ffb040', { x: .25, y: .637, z: .185, rx: Math.PI / 2, glow: 1.8, seg: 20 });
    k.mt = 'wood'; k.box(.05, .6, .05, o.wood[0], { x: -.4, z: .1 }); k.box(.05, .6, .05, o.wood[0], { x: -.08, z: .1 }); k.box(.4, .04, .05, o.wood[1], { x: -.24, y: .22, z: .1 }); k.mt = 'iron'; for (const x of [-.4, -.08]) { k.box(.012, .05, .012, '#5a5654', { x, y: .6, z: .08 }); k.box(.012, .05, .012, '#5a5654', { x, y: .6, z: .13 }); }
    k.mt = 'glass'; k.turn([[0, 0], [.04, 0], [.05, .03], [.045, .09], [.015, .13], [.014, .17], [.02, .175]], '#3fa08a', { x: -.32, z: .24, seg: 14, glow: .15 }); k.turn([[0, 0], [.035, 0], [.045, .05], [.02, .09], [.018, .11]], '#c8482e', { x: -.2, z: .26, seg: 14, glow: .15 });
  });
  const p = G.part((k) => { k.mt = 'brass'; k.cyl(.012, .012, .56, '#9a958f', { x: .24, rz: Math.PI / 2 }); k.cyl(.017, .017, .06, '#c79a48', { x: .24 , rz: Math.PI / 2 }); k.mt = 'glass'; k.ball(.085, '#ff8a2a', { x: -.38, y: .012, sx: 1.15, glow: 1.2 }); k.ball(.03, '#ffb050', { x: -.31, glow: 1.2, sx: 1.6 }); }, { x: -.22, y: .632, z: .105 }); p.rotation.y = Math.PI; G.light(['#ff9a4a', 1.5, .2, .8, .5, 2.1]);
  return { frame(near, s, dt, t) { p.rotation.x = t * (near ? 4 : 1.1); p.scale.setScalar(1); } };
} });
}
