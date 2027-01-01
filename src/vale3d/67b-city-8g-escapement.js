{
/* Escapement (src/app/94-garden-zz-rgames-escapement.js), as it stands at the clockmaker's: a bench with a clock's insides stood up on it, a few wheels going round, and one on the table that should be in there. */
const C = V.rooms3;
C.station('escapement', { size: [.84, .5, 1.3], build(G) {
  const gear = (k, r, n, c, o) => k.group(o, () => { k.mt = 'brass'; k.geo(new THREE.TorusGeometry(r, r * .13, 6, 28), c, {}); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; k.box(r * .16, r * .2, .016, c, { x: Math.cos(a) * r * 1.13 + Math.sin(a) * r * .1, y: Math.sin(a) * r * 1.13 - Math.cos(a) * r * .1, rz: a, r: .002 }); } for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; k.tube([[0, 0, 0], [Math.cos(a) * r, Math.sin(a) * r, 0]], r * .07, c, { seg: 5 }); } k.cyl(r * .2, r * .2, .03, '#8a6430', { rx: Math.PI / 2, z: -.015, seg: 10 }); });
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.36, .36]) for (const z of [-.18, .18]) k.turn([[.02, 0], [.026, .1], [.02, .3], [.032, .5], [.032, .6]], o.wood[0], { x, z, seg: 8 }); k.box(.82, .05, .48, o.wood[1] || o.wood[0], { y: .6, r: .014 }); k.box(.76, .07, .42, o.wood[0], { y: .53 });
    k.mt = 'brass'; k.box(.62, .56, .02, '#8a744e', { y: .68, z: -.14, r: .02 }); for (const x of [-.27, .27]) for (const y of [.72, 1.18]) k.cyl(.016, .016, .03, '#6c7488', { x, y, z: -.13, rx: Math.PI / 2 }); k.mt = 'wood'; for (const x of [-.24, .24]) k.box(.05, .05, .16, o.wood[0], { x, y: .64, z: -.13 });
    k.mt = 'paper'; k.cyl(.11, .11, .012, '#f1ead8', { x: .15, y: 1.04, z: -.122, rx: Math.PI / 2, seg: 26 }); k.mt = 'brass'; k.geo(new THREE.TorusGeometry(.112, .008, 6, 28), '#c79a4a', { x: .15, y: 1.04, z: -.115 }); gear(k, .055, 10, '#c8843c', { x: -.24, y: .662, z: .1, rx: -Math.PI / 2 }); gear(k, .035, 8, '#d8a84a', { x: -.1, y: .662, z: .15, rx: -Math.PI / 2 }); k.mt = 'iron'; k.tube([[.1, .66, .12], [.27, .66, .17]], .006, '#a8aebc', { seg: 5 }); k.mt = 'wood'; k.tube([[.26, .662, .167], [.33, .662, .187]], .013, '#a8443a', { seg: 7 });
  });
  const g1 = G.part((k) => gear(k, .105, 18, '#b88a44', {}), { x: -.16, y: .88, z: -.105 }), g2 = G.part((k) => gear(k, .062, 11, '#d8a84a', {}), { x: .035, y: .9, z: -.105 }), g3 = G.part((k) => gear(k, .045, 8, '#c8843c', {}), { x: .115, y: .985, z: -.1 }), h = G.part((k) => { k.mt = 'iron'; k.box(.012, .11, .006, '#2f5fa8', { y: -.015 }); }, { x: .15, y: 1.04, z: -.095 });
  return { frame(near, s, dt, t) { const u = near ? t * 1.6 : Math.floor(t) * .25 + Math.min(1, (t % 1) * 6) * .25; g1.rotation.z = u; g2.rotation.z = -u * 18 / 11; g3.rotation.z = u * 18 / 8; h.rotation.z = -u * 1.2; } };
} });
}
