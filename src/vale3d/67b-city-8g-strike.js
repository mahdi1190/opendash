{
/* Strike While (src/app/94-garden-zz-rgames-strike.js), as it stands in the smithy: an anvil on its block with a glowing bar across it, and the hammer. */
const C = V.rooms3;
C.station('strike-while', { size: [.92, .54, .98], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; k.cyl(.2, .23, .42, '#6e4c30', { x: -.06, seg: 18 }); k.mt = 'iron'; for (const y of [.07, .32]) k.cyl(.226, .23, .03, '#3a3634', { x: -.06, y, seg: 18 });
    const c = '#5a5856'; k.box(.32, .06, .22, c, { x: -.06, y: .42, r: .012 }); k.box(.18, .1, .14, c, { x: -.06, y: .47, r: .02 }); k.box(.42, .11, .18, '#6c6a68', { x: -.06, y: .56, r: .012 }); k.cone(.075, .24, '#6c6a68', { x: .14, y: .62, rz: -Math.PI / 2, seg: 14 }); k.box(.41, .012, .17, '#a4a2a0', { x: -.06, y: .668 });
    k.cyl(.12, .1, .3, '#4a4038', { x: .33, z: .08, seg: 18 }); k.mt = 'glass'; k.cyl(.108, .108, .006, '#3d6470', { x: .33, y: .27, z: .08, seg: 18 }); k.mt = 'iron'; for (const y of [.05, .24]) k.cyl(.122, .118, .018, '#8a8480', { x: .33, y, z: .08, seg: 18 });
    k.tube([[-.44, .715, .05], [-.3, .7, .02], [-.2, .69, 0]], .011, '#3a3634', { seg: 6 }); k.tube([[-.45, .695, .0], [-.3, .69, .02], [-.2, .7, .01]], .011, '#3a3634', { seg: 6 });
    k.mt = 'paint'; k.tube([[-.2, .695, 0], [.0, .695, 0], [.09, .7, .02], [.12, .72, .08], [.08, .74, .12]], .018, '#ff6a1c', { seg: 8, glow: 1.5 });
  });
  const h = G.part((k) => { k.mt = 'wood'; k.cyl(.014, .017, .34, '#b98650', { x: .17, rz: Math.PI / 2, y: 0 }); k.mt = 'iron'; k.box(.07, .13, .07, '#77716c', { x: -.0, y: -.065, r: .01 }); }, { x: -.02, y: .8, z: .02 }), light = G.light(['#ff8a3a', 1.2, 0, .85, .2, 1.8]); void light;
  return { frame(near, s, dt, t) { const u = (t * (near ? 1.5 : .35)) % 1, a = u < .7 ? u / .7 : 1 - (u - .7) / .08; const q = u > .78 ? 0 : Math.max(0, a); h.rotation.z = -q * .9; h.position.y = .775 + q * .16; h.rotation.y = -.35; } };
} });
}
