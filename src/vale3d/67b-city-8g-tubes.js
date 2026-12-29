{
/* The Tubes (src/app/94-garden-zz-rgames-tubes.js), as it stands in a post office: a cabinet of pigeonholes with a forest of glass pipes on it, and a canister that never stops going up. */
const C = V.rooms3;
C.station('tubes', { size: [.96, .5, 1.42], wall: true, build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; k.box(.94, .6, .46, o.wood[0], { r: .012 }); k.box(.98, .05, .5, o.wood[1] || o.wood[0], { y: .6, r: .014 }); k.box(.92, .72, .05, o.wood[0], { y: .65, z: -.2, r: .01 }); k.box(.98, .05, .1, o.wood[1] || o.wood[0], { y: 1.36, z: -.19, r: .012 });
    const S = ['#8a4a9a', '#c07a34', '#c4453c', '#2f86a8', '#5a9440', '#d8a02c']; for (let i = 0; i < 6; i++) { const x = -.3 + (i % 3) * .3, y = .07 + (i > 2 ? .26 : 0); k.mt = 'paint'; k.box(.25, .16, .02, '#1a0e08', { x, y: y + .06, z: .222 }); k.box(.2, .05, .025, S[i], { x, y, z: .226, r: .008 }); k.mt = 'paper'; k.box(.12, .08, .012, '#efe3c4', { x: x - .02, y: y + .06, z: .232, rz: (i % 3 - 1) * .12 }); }
    k.mt = 'glass'; const g = '#a8d4c4'; for (const [x, y, h] of [[-.32, .66, .3], [0, .66, .66], [.32, .66, .42]]) k.cyl(.036, .036, h, g, { x, y, z: -.06, glow: .12 }); k.cyl(.036, .036, .3, g, { x: -.15, y: .97, z: -.06, rz: Math.PI / 2, glow: .12 }); k.cyl(.036, .036, .3, g, { x: .16, y: 1.09, z: -.06, rz: Math.PI / 2, glow: .12 });
    k.mt = 'brass'; for (const [x, y] of [[-.32, .66], [-.32, .8], [0, .66], [0, .82], [0, 1.22], [.32, .66], [.32, .88]]) k.cyl(.047, .047, .03, C.BRASS, { x, y, z: -.06 }); for (const [x, y] of [[-.32, .97], [0, .97], [0, 1.09], [.32, 1.09]]) k.ball(.06, C.BRASS, { x, y, z: -.06 }); k.turn([[.04, 0], [.05, .04], [.09, .1]], C.BRASS, { y: 1.28, z: -.06, seg: 14 });
  });
  const c = G.part((k) => { k.mt = 'paint'; k.cyl(.026, .026, .08, '#c4453c', { glow: .2 }); k.mt = 'brass'; k.cyl(.029, .029, .014, C.BRASS, { y: .0 }); k.cyl(.029, .029, .014, C.BRASS, { y: .066 }); }, { x: 0, y: .7, z: -.055 }), w = G.part((k) => { k.mt = 'brass'; k.cyl(.06, .06, .02, C.BRASS, { rx: Math.PI / 2 }); k.box(.018, .1, .02, '#8a3a2a', { y: -.05, z: .02 }); }, { x: .32, y: 1.09, z: .0 });
  let y = 0; return { frame(near, s, dt, t) { y = (y + dt * (near ? .75 : .3)) % 1; c.position.y = .68 + y * .52; w.rotation.z = Math.round(t * (near ? 1.2 : .3)) * Math.PI / 2; } };
} });
}
