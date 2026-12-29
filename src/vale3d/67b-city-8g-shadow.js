{
/* Shadow Play (src/app/94-garden-zz-rgames-shadow.js), as it stands in a home: a little table with a lamp, a paper screen, and a thing on a stick that looks like nothing at all. */
const C = V.rooms3;
C.station('shadow-play', { size: [.78, .5, 1.24], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.32, .32]) for (const z of [-.18, .18]) k.turn([[.018, 0], [.024, .1], [.018, .3], [.03, .5], [.03, .6]], o.wood[0], { x, z, seg: 8 }); k.box(.74, .05, .5, o.wood[1] || o.wood[0], { y: .6, r: .014 }); k.box(.68, .06, .44, o.wood[0], { y: .54 });
    k.box(.03, .56, .03, o.wood[0], { x: -.1, y: .65, z: -.2 }); k.box(.03, .56, .03, o.wood[0], { x: .36, y: .65, z: -.2 }); k.box(.5, .035, .035, o.wood[0], { x: .13, y: 1.19, z: -.2, r: .01 }); k.box(.5, .03, .035, o.wood[0], { x: .13, y: .67, z: -.2, r: .01 }); k.mt = 'paper'; k.box(.44, .49, .008, '#f6dfae', { x: .13, y: .7, z: -.2, glow: .38 });
    k.mt = 'paint'; const c = '#3a2418'; k.ball(.085, c, { x: .12, y: .9, z: -.193, sz: .04, sx: 1.3 }); k.ball(.042, c, { x: .23, y: 1.0, z: -.193, sz: .06 }); k.box(.03, .1, .004, c, { x: .19, y: .92, z: -.192, rz: -.6 }); k.cone(.02, .05, c, { x: .28, y: .985, z: -.193, rz: -Math.PI / 2, sz: .2 }); k.cone(.05, .1, c, { x: .01, y: .92, z: -.193, rz: 1, sz: .1 });
    k.mt = 'brass'; k.turn([[.07, 0], [.075, .015], [.03, .03], [.026, .07], [.06, .1], [.06, .14], [.03, .16]], C.BRASS, { x: -.27, y: .65, z: .12, seg: 14 }); k.mt = 'glass'; k.turn([[.03, 0], [.05, .06], [.026, .15], [.024, .19]], '#ffe6b0', { x: -.27, y: .81, z: .12, seg: 12, glow: .5 }); k.mt = 'brass'; k.cyl(.05, .055, .016, C.BRASS, { x: .1, y: .65, z: .06 }); k.cyl(.006, .006, .12, C.BRASS, { x: .1, y: .66, z: .06 });
  });
  const toy = G.part((k) => { k.mt = 'wood'; k.ball(.052, '#c98a4a', { sx: 1.3 }); k.ball(.03, '#7a9a8a', { x: .06, y: .06, z: .05 }); k.box(.018, .09, .018, '#b5583c', { x: .03, y: .0, z: .04, rz: -.6 }); k.cone(.018, .06, '#d8b24a', { x: -.07, y: .02, z: -.03, rz: 1.2 }); }, { x: .1, y: .85, z: .06 }), fl = G.part((k) => { k.mt = 'paint'; k.cone(.016, .06, '#ffd070', { glow: 2, seg: 7 }); }, { x: -.27, y: .83, z: .12 }); G.light(['#ffc070', 1.3, -.2, .95, .3, 2]);
  let sp = .4; return { frame(near, s, dt, t) { sp += ((near ? 2.6 : .5) - sp) * Math.min(1, dt * 3); toy.rotation.y += sp * dt; toy.rotation.x = Math.sin(t * .7) * .3; const q = 1 + Math.sin(t * 11) * .1; fl.scale.set(1, q, 1); } };
} });
}
