{
/* Tumblers (src/app/94-garden-zz-rgames-tumblers.js), as it stands in a bank: an old iron safe on wheels with a candle on it, and a dial that tries a number now and then by itself. */
const C = V.rooms3;
C.station('tumblers', { size: [.74, .56, 1.2], wall: true, build(G) {
  G.still((k, o) => {
    k.mt = 'metal'; for (const x of [-.28, .28]) for (const z of [-.2, .2]) k.cyl(.05, .05, .05, '#2a2a28', { x, y: .05, z, rz: Math.PI / 2 }); k.mt = 'paint'; k.box(.72, .84, .52, '#38463f', { y: .08, r: .03 }); k.box(.6, .7, .03, '#46574e', { y: .15, z: .262, r: .015 });
    k.mt = 'brass'; for (const [w, h, x, y] of [[.52, .012, 0, .18], [.52, .012, 0, .81], [.012, .64, -.26, .18], [.012, .64, .26, .18]]) k.box(w, h, .012, C.BRASS, { x, y, z: .278 }); k.cyl(.155, .155, .02, C.BRASS, { y: .55, z: .28, rx: Math.PI / 2 }); for (const y of [.26, .7]) k.box(.05, .1, .03, C.BRASS, { x: -.315, y, z: .272, r: .008 }); k.cyl(.04, .04, .03, C.BRASS, { y: .28, z: .28, rx: Math.PI / 2 }); for (let i = 0; i < 3; i++) k.ball(.014, '#ffd870', { x: -.05 + i * .05, y: .765, z: .285, glow: .5 });
    k.mt = 'paper'; k.box(.2, .02, .14, '#e4d8b4', { x: .18, y: .92, z: .05, ry: .3 }); k.box(.18, .02, .13, '#d8c89a', { x: .18, y: .94, z: .05, ry: .1 }); k.mt = 'brass'; k.cyl(.07, .075, .014, C.BRASS, { x: -.2, y: .92, z: .05 }); k.mt = 'paint'; k.cyl(.022, .024, .16, '#f2deae', { x: -.2, y: .93, z: .05 });
  });
  const d = G.part((k) => { k.mt = 'paint'; k.cyl(.13, .13, .02, '#1e2622', { rx: Math.PI / 2 }); k.mt = 'brass'; k.cyl(.065, .07, .06, C.BRASS, { rx: Math.PI / 2 }); k.mt = 'paint'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.box(.008, .026, .006, '#f4ead0', { x: Math.sin(a) * .108, y: Math.cos(a) * .108 - .013, z: .022, rz: 0 }); } }, { y: .56, z: .292 }), h = G.part((k) => { k.mt = 'brass'; k.box(.24, .028, .028, C.BRASS, { y: -.014, r: .01 }); k.mt = 'wood'; k.ball(.026, '#5a2a1a', { x: -.12 }); k.ball(.026, '#5a2a1a', { x: .12 }); }, { y: .29, z: .315 });
  const f = G.part((k) => { k.mt = 'paint'; k.cone(.016, .06, '#ffd070', { glow: 2, seg: 7 }); }, { x: -.2, y: 1.095, z: .05 }); G.light(['#ffc070', 1.3, -.2, 1.15, .35, 2]);
  let to = 0, w = 0, p = 0; return { frame(near, s, dt, t) { if ((w -= dt) < 0) { w = near ? .9 : 2.6; to += (Math.sin(t * 7.3) > 0 ? 1 : -1) * (.6 + Math.abs(Math.sin(t)) * 1.4); if (near) p = 1; } p = Math.max(0, p - dt * 2.4); d.rotation.z += (to - d.rotation.z) * Math.min(1, dt * 7); h.rotation.z = -p * .5; f.scale.y = 1 + Math.sin(t * 11) * .12; } };
} });
}
