{
/* Paper Wings (src/app/94-garden-zz-rgames-wings.js), as it stands in a school: the desk at the back, with sheets on it, and one that has already been folded and cannot wait. */
const C = V.rooms3;
C.station('paper-wings', { size: [.78, .62, 1.1], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.32, .32]) { k.box(.05, .5, .05, o.wood[1] || o.wood[0], { x, y: .03, z: .16 }); k.box(.05, .56, .05, o.wood[1] || o.wood[0], { x, y: .03, z: -.02 }); k.box(.06, .04, .5, o.wood[1] || o.wood[0], { x, y: 0, z: .04, r: .01 }); } k.box(.76, .12, .4, o.wood[0], { y: .5, z: .07, r: .012 }); k.box(.78, .025, .42, o.wood[0], { y: .635, z: .07, rx: .1, r: .01 }); k.box(.7, .04, .22, o.wood[0], { y: .3, z: -.24, r: .01 }); k.box(.04, .3, .16, o.wood[1] || o.wood[0], { x: -.3, y: 0, z: -.24 }); k.box(.04, .3, .16, o.wood[1] || o.wood[0], { x: .3, y: 0, z: -.24 });
    k.mt = 'china'; k.cyl(.035, .03, .04, '#38465a', { x: .3, y: .655, z: -.06 }); k.mt = 'paper'; for (let i = 0; i < 5; i++) k.box(.17, .005, .22, i % 2 ? '#efe4c6' : '#fbf5e4', { x: -.18, y: .652 + i * .006, z: .08, ry: (k.R() - .5) * .3, rx: .1 }); k.mt = 'wood'; k.cyl(.008, .008, .17, '#d8a03c', { x: .1, y: .665, z: .12, rz: Math.PI / 2 - .05, ry: .5 }); k.mt = 'paper'; k.ball(.035, '#f4ead0', { x: .2, y: .03, z: .28 }); k.ball(.03, '#efe4c6', { x: .06, y: .025, z: .27 });
  });
  const p = G.part((k) => { k.mt = 'paper'; for (const e of [-1, 1]) { k.box(.2, .006, .075, '#fff8e6', { x: 0, y: .012, z: e * .036, ry: e * -.2, rx: e * -.14 }); k.box(.19, .045, .005, '#e4d8b8', { x: 0, y: -.03, z: e * .008, rx: e * .1 }); } k.box(.05, .008, .03, '#fff8e6', { x: .115, y: .006 }); }, { x: 0, y: .92, z: .1 });
  let a = 0; return { frame(near, s, dt, t) { a += dt * (near ? 2.4 : .7); p.position.set(Math.cos(a) * .3, .93 + Math.sin(a * 2) * .06 + near * .04, .08 + Math.sin(a) * .16); p.rotation.set(Math.sin(a) * .4, -a - Math.PI / 2, Math.cos(a * 2) * .25, 'YXZ'); } };
} });
}
