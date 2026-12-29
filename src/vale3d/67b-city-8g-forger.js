{
/* The Forger (src/app/94-garden-zz-rgames-forger.js), as it stands in the gallery: an easel with a copy that is nearly right, wet paint on a stool, and a brush that will not leave it alone. */
const C = V.rooms3;
C.station('the-forger', { size: [.98, .6, 1.72], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; const w = o.wood[1] || o.wood[0]; for (const x of [-.25, .25]) k.box(.035, 1.62, .03, w, { x: x - .06, y: 0, z: .02, rz: x * -.28 }); k.box(.03, 1.5, .03, w, { x: -.06, y: 0, z: -.2, rx: .16 }); k.box(.68, .03, .07, w, { x: -.06, y: .74, z: .06, r: .006 }); k.box(.5, .03, .025, w, { x: -.06, y: .36, z: .03 });
    k.mt = 'cloth'; k.box(.6, .46, .022, '#efe6d0', { x: -.06, y: .77, z: .05 }); k.mt = 'paint'; k.box(.56, .2, .004, '#a8c4c4', { x: -.06, y: .99, z: .064 }); k.box(.56, .1, .004, '#4f8a92', { x: -.06, y: .89, z: .064 }); k.box(.56, .1, .004, '#9a7a54', { x: -.06, y: .79, z: .064 }); k.cyl(.035, .035, .005, '#fff2c4', { x: .1, y: 1.13, z: .067, rx: Math.PI / 2 }); k.box(.12, .03, .006, '#5a3420', { x: -.16, y: .93, z: .068 }); k.box(.006, .13, .006, '#3f2818', { x: -.16, y: .95, z: .068 }); k.box(.05, .09, .005, '#e0a84c', { x: -.13, y: .97, z: .069, rz: .3 }); k.box(.04, .11, .006, '#f2e8d2', { x: .09, y: .92, z: .068 }); k.box(.042, .025, .007, '#c04a36', { x: .09, y: .96, z: .069 });
    k.mt = 'brass'; for (const y of [.755, 1.225]) k.box(.66, .035, .035, '#c79a48', { x: -.06, y, z: .055, r: .008 }); k.box(.035, .5, .035, '#c79a48', { x: -.375, y: .757, z: .055, r: .008 });
    k.mt = 'wood'; k.cyl(.12, .12, .03, o.wood[0], { x: .36, y: .46, z: .12, seg: 18 }); for (let i = 0; i < 3; i++) k.cyl(.012, .015, .46, w, { x: .36 + Math.cos(i * 2.09) * .085, y: 0, z: .12 + Math.sin(i * 2.09) * .085 }); k.box(.17, .012, .12, '#b07a48', { x: .35, y: .493, z: .15, r: .005, ry: .3 }); k.mt = 'paint'; [['#c04a36', -.05, .02], ['#e0a84c', -.015, -.02], ['#3f629a', .03, -.01], ['#f4ecd8', .05, .03]].forEach(([c, x, z]) => k.ball(.016, c, { x: .35 + x, y: .507, z: .15 + z, sy: .5 })); k.cyl(.03, .026, .08, '#5a7a86', { x: .4, y: .49, z: .05 }); k.mt = 'wood'; for (let i = 0; i < 3; i++) k.cyl(.004, .004, .15, '#8a5a34', { x: .39 + i * .012, y: .53, z: .05, rz: (i - 1) * .2 });
  });
  const b = G.part((k) => { k.mt = 'wood'; k.cyl(.006, .009, .2, '#8a5a34', { y: .03 }); k.mt = 'brass'; k.cyl(.009, .008, .03, '#d8d4c4', { y: .015 }); k.mt = 'paint'; k.ball(.011, '#c04a36', { y: .006, sy: 1.5 }); }, { x: 0, y: .95, z: .09 }); b.rotation.set(.95, 0, -.5);
  return { frame(near, _, dt, t) { const s = near ? 3.4 : 1.1; b.position.set(-.06 + Math.sin(t * s * .37) * .2, .96 + Math.sin(t * s) * .07, .085 + Math.max(0, Math.sin(t * s * .21)) * .05); b.rotation.z = -.5 + Math.cos(t * s) * .14; } };
} });
}
