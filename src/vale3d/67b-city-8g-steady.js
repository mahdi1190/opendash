{
/* Steady (src/app/94-garden-zz-rgames-steady.js), as it stands in the hospital: a trolley, a gentleman's leg in plaster on it, and something that ticks inside. */
const C = V.rooms3;
C.station('steady', { size: [.92, .48, 1.02], build(G) {
  G.still((k) => {
    k.mt = 'iron'; for (const x of [-.36, .36]) for (const z of [-.16, .16]) { k.cyl(.014, .014, .5, '#a8aaa4', { x, y: .06, z }); k.cyl(.045, .045, .025, '#26262a', { x, y: .045, z, rx: Math.PI / 2 }); } k.box(.84, .02, .4, '#b4b6b0', { y: .55, r: .008 }); k.box(.8, .014, .36, '#9a9c96', { y: .2 }); k.cyl(.012, .012, .34, '#b4b6b0', { x: -.43, y: .55, z: -.17 }); k.cyl(.012, .012, .34, '#b4b6b0', { x: -.43, y: .55, z: .17 }); k.box(.02, .02, .36, '#b4b6b0', { x: -.43, y: .88 }); k.mt = 'cloth'; k.box(.86, .05, .42, '#e6e2d4', { y: .57, r: .02 }); k.box(.2, .07, .3, '#dfe4e8', { x: -.3, y: .62, r: .03, rz: .2 }); k.box(.3, .05, .24, '#c8a86a', { x: .05, y: .215, r: .02 });
    k.mt = 'plaster'; k.cyl(.085, .1, .6, '#efe8d8', { x: .3, y: .73, rz: Math.PI / 2, seg: 18 }); k.box(.12, .26, .15, '#efe8d8', { x: .34, y: .66, r: .05 }); for (let i = 0; i < 6; i++) k.cyl(.0965, .1, .02, '#dcd2be', { x: .2 - i * .085, y: .73, rz: Math.PI / 2 + .12, seg: 18 }); k.mt = 'skin'; for (let i = 0; i < 4; i++) k.ball(i ? .02 : .03, '#e2a888', { x: .34, y: .935 - (i ? .008 * i : 0), z: -.05 + i * .036 }); k.mt = 'paint'; k.box(.09, .012, .012, '#4a6a9a', { x: -.02, y: .77, z: .092, rz: .2 }); k.box(.06, .012, .012, '#c8402e', { x: .1, y: .72, z: .1, rz: -.2 }); k.ball(.036, '#3a2a2c', { x: .02, y: .815, z: .035, sy: .5 });
  });
  const f = G.part((k) => { k.mt = 'paint'; k.ball(.042, '#7fae4a', { sy: .8 }); for (const e of [-1, 1]) { k.ball(.018, '#7fae4a', { x: e * .022, y: .034, z: .01 }); k.ball(.012, '#fffbe8', { x: e * .022, y: .04, z: .02 }); k.ball(.006, '#1c1210', { x: e * .022, y: .041, z: .031 }); } }, { x: .02, y: .8, z: .035 });
  const w = G.part((k) => { k.mt = 'iron'; k.box(.008, .26, .008, '#d8dcdc', { x: -.012, rz: -.05 }); k.box(.008, .26, .008, '#d8dcdc', { x: .012, rz: .05 }); }, { x: -.18, y: .68, z: .2 }); w.rotation.set(0, 0, 1.35);
  return { frame(near, s, dt, t) { const u = Math.max(0, Math.sin(t * (near ? 2.2 : .8))); f.position.y = .775 + u * .075; f.rotation.y = Math.sin(t * .7) * .6; } };
} });
}
