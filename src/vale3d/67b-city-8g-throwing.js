{
/* Throwing (src/app/94-garden-zz-rgames-throwing.js), as it stands in the pottery: a kick wheel with a pot going round on it, and a stool. */
const C = V.rooms3;
C.station('throwing', { size: [.86, .62, 1.0], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.32, .32]) for (const z of [-.2, .2]) k.box(.06, .56, .06, o.wood[1], { x, z, r: .01 }); k.box(.72, .05, .5, o.wood[0], { y: .53, r: .014 }); k.box(.74, .08, .03, o.wood[1], { y: .54, z: -.25, r: .01 }); for (const x of [-.36, .36]) k.box(.03, .08, .5, o.wood[1], { x, y: .54, r: .01 }); k.box(.66, .05, .05, o.wood[1], { y: .16, z: -.2 });
    k.cyl(.02, .02, .5, '#4a4644', { y: .06 }); k.mt = 'stone'; k.cyl(.24, .24, .07, '#8d8478', { y: .05, seg: 26 }); k.mt = 'glaze'; k.turn([[0, 0], [.06, 0], [.085, .03], [.095, .07], [.088, .07], [.07, .02], [0, .012]], '#51767c', { x: .25, y: .58, z: .12, seg: 18 }); k.mt = 'paint'; k.cyl(.08, .08, .004, '#9a7763', { x: .25, y: .63, z: .12 });
    k.mt = 'plaster'; k.ball(.075, '#b0704c', { x: -.26, y: .6, z: .13, sy: .7 }); k.ball(.05, '#b87650', { x: -.27, y: .67, z: .1, sy: .7 });
  });
  const top = G.part((k) => { k.mt = 'iron'; k.cyl(.17, .17, .025, '#8d8478', { y: 0, seg: 26 }); k.mt = 'plaster'; k.turn([[0, .02], [.07, .02], [.085, .05], [.13, .13], [.125, .19], [.07, .26], [.062, .3], [.085, .34], [.074, .34], [.05, .3], [.05, .26], [0, .24]], '#b87650', { seg: 26 }); k.ball(.014, '#8a4e34', { x: .124, y: .15 }); k.ball(.012, '#c98a64', { x: -.09, y: .24, z: .05 }); }, { y: .6, z: -.03 });
  let sp = 1; return { frame(near, s, dt, t) { sp += ((near ? 7 : 1.6) - sp) * Math.min(1, dt * 2); top.rotation.y += sp * dt; top.scale.set(1 + Math.sin(t * 2.1) * .02, 1 - Math.sin(t * 2.1) * .025, 1 + Math.sin(t * 2.1) * .02); } };
} });
}
