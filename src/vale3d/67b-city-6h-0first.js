{
/* The first two things that do something, and the pattern for the rest (67b-city-6gadget.js). */
const C = V.rooms3, { BRASS } = C;
C.gadget('bell-pull', { size: [.16, .12, .9], at: 'wall', y: .9, for: 'home', build(G) {
  G.still((k) => { k.of('brass', () => k.turn([[0, 0], [.05, 0], [.05, .015], [0, .03]], BRASS, { y: .84, z: .01, rx: Math.PI / 2, seg: 16 })); });
  const cord = G.part((k) => { k.tube([[0, 0, .05], [0, -.62, .05]], .008, '#7a2f2a', { seg: 7, mt: 'cloth' }); k.ball(.03, '#a8793a', { y: -.66, z: .05, seg: 10, rows: 8, sy: 1.3, mt: 'cloth' }); }, { y: .86 });
  return { frame(n, s) { cord.position.y = .86 - (s < .5 ? Math.sin(s / .5 * Math.PI) * .09 : 0); cord.rotation.z = s < 3 ? Math.sin(s * 9) * .06 * (1 - s / 3) : 0; } };
} });
}
