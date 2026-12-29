{
/* Going Up (src/app/94-garden-zz-rgames-lift.js), as it stands in a hotel: the lift man's stand, with a big lever and a little brass lift that goes up and down by itself. */
const C = V.rooms3;
C.station('going-up', { size: [.7, .46, 1.5], wall: true, build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; k.box(.68, .1, .42, o.wood[0], { r: .015 }); k.box(.6, .62, .34, o.wood[1] || o.wood[0], { y: .1, r: .015 }); k.box(.68, .05, .42, o.wood[0], { y: .72, r: .015 }); k.mt = 'brass'; for (const x of [-.27, .02]) for (const y of [.2, .56]) k.ball(.012, C.BRASS, { x: x + .12, y, z: .175 });
    // the shaft: a tall thin cage at the back with five floors in it
    k.mt = 'brass'; for (const x of [-.3, -.06]) for (const z of [-.14, .06]) k.cyl(.01, .01, .7, C.BRASS, { x, y: .77, z }); for (let i = 0; i < 5; i++) { k.box(.26, .01, .22, C.BRASS, { x: -.18, y: .77 + i * .165, z: -.04 }); } k.cyl(.04, .04, .03, C.BRASS, { x: -.18, y: 1.47, z: -.03, rx: Math.PI / 2 }); k.mt = 'paint'; k.box(.25, .66, .01, '#3a2a30', { x: -.18, y: .78, z: -.145 });
    k.mt = 'brass'; k.cyl(.135, .14, .03, C.BRASS, { x: .16, y: .92, z: .04, rx: Math.PI / 2 }); k.box(.06, .2, .05, C.BRASS, { x: .16, y: .76, z: .03 }); k.mt = 'paper'; k.cyl(.112, .112, .034, '#f0e2be', { x: .16, y: .92, z: .042, rx: Math.PI / 2 }); k.mt = 'paint'; k.cone(.024, .045, '#3f7a8a', { x: .235, y: .965, z: .062, sz: .2 }); k.cone(.024, .045, '#a8443a', { x: .235, y: .875, z: .062, rz: Math.PI, sz: .2 });
  });
  const lev = G.part((k) => { k.mt = 'metal'; k.box(.17, .018, .018, '#d8dcd6', { x: .07, y: -.009, r: .006 }); k.mt = 'wood'; k.ball(.032, '#8a2a20', { x: .16 }); k.mt = 'brass'; k.ball(.024, C.BRASS, {}); }, { x: .14, y: .92, z: .085 });
  const car = G.part((k) => { k.mt = 'wood'; k.box(.19, .12, .15, '#8a4a34', { r: .008 }); k.mt = 'paint'; k.box(.14, .09, .01, '#ffe0a0', { y: .015, z: .074, glow: .7 }); k.mt = 'brass'; k.box(.2, .012, .16, C.BRASS, { y: .12 }); k.box(.006, .09, .012, C.BRASS, { y: .015, z: .08 }); }, { x: -.18, y: .79, z: -.04 }), rope = G.part((k) => { k.mt = 'metal'; k.cyl(.004, .004, 1, '#8a8478', {}); }, { x: -.18, y: .9, z: -.04 }); G.light(['#ffd08a', .9, -.18, 1.1, .3, 1.6]);
  let y = 0, to = 2, w = 0; return { frame(near, s, dt, t) { if (Math.abs(y - to) < .01) { if ((w -= dt) < 0) { w = near ? .5 : 1.6; to = (to + 1 + Math.floor(t * 1.7) % 3) % 4; } } const d = Math.max(-1, Math.min(1, (to - y) * 3)); y += d * dt * (near ? 1.6 : .7); car.position.y = .79 + y * .165; const top = 1.46, b = car.position.y + .13; rope.position.y = b; rope.scale.y = Math.max(.01, top - b); lev.rotation.z += (d * .7 - lev.rotation.z) * Math.min(1, dt * 8); } };
} });
}
