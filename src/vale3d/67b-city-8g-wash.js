{
/* Wash Day (src/app/94-garden-zz-rgames-wash.js), as it stands in a home: a wooden washing drum with a round window, always turning, and a line of socks over it. */
const C = V.rooms3;
C.station('wash-day', { size: [.8, .56, 1.3], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; k.box(.72, .7, .44, '#9a6a42', { y: .06, z: -.03, r: .03 }); for (const x of [-.29, .29]) for (const z of [-.19, .13]) k.box(.08, .07, .08, '#5e3e26', { x, z }); k.mt = 'brass'; for (const y of [.09, .69]) k.box(.735, .04, .455, '#b0683a', { y, z: -.03, r: .01 });
    k.cyl(.275, .275, .03, '#c08a4a', { y: .41, z: .2, rx: Math.PI / 2, seg: 28 }); k.mt = 'paint'; k.cyl(.232, .232, .034, '#4a2a1c', { y: .41, z: .2, rx: Math.PI / 2, seg: 28 }); k.mt = 'wood'; for (const x of [-.36, .36]) k.box(.03, .56, .03, '#7a5234', { x, y: .74, z: -.14 }); k.mt = 'paint'; k.cyl(.005, .005, .72, '#efe2c2', { x: .36, y: 1.27, z: -.14, rz: Math.PI / 2, seg: 5 });
    k.mt = 'straw'; k.turn([[.09, 0], [.12, .1], [.13, .11]], '#b98a50', { x: .2, y: .76, z: 0, seg: 14 }); k.mt = 'cloth'; for (const [x, z, c] of [[.16, .02, '#c8503e'], [.25, .03, '#4a7a8c'], [.2, -.05, '#e0b04a']]) k.ball(.05, c, { x, y: .87, z, sy: .8 });
  });
  const sock = (c, d) => (k) => { k.mt = 'cloth'; k.box(.055, .1, .03, c, { y: -.1, r: .012 }); k.box(.095, .045, .032, c, { x: .02, y: -.14, r: .016 }); k.box(.058, .018, .033, d, { y: -.022, r: .004 }); k.box(.058, .014, .033, d, { y: -.062, r: .004 }); k.box(.03, .042, .034, d, { x: .056, y: -.139, r: .012 }); }, L = [['#c8503e', '#f2e2c0', -.24], ['#4a7a8c', '#f0d27a', -.08], ['#6e8a56', '#f2e6cc', .08], ['#e0b04a', '#7a3e52', .24]].map(([c, d, x]) => G.part(sock(c, d), { x, y: 1.275, z: -.14 }));
  const drum = G.part((k) => { [['#c8503e', .11, .4], ['#e8dcc4', .12, 1.7], ['#4a7a8c', .1, 2.8], ['#e0b04a', .13, 4], ['#8a5a86', .1, 5.2]].forEach(([c, r, a]) => { k.mt = 'cloth'; k.ball(.066, c, { x: Math.cos(a) * r, y: Math.sin(a) * r, sz: .3, sx: 1.25 }); }); }, { y: .41, z: .216 }); G.still((k) => { k.mt = 'paint'; for (let i = 0; i < 9; i++) k.ball(.018 + (i % 3) * .008, '#eef8f8', { x: -.15 + i * .037, y: .235 + (i * 7 % 4) * .013 - Math.sin(i / 8 * Math.PI) * .03, z: .225, sz: .5 }); });
  let sp = 1; return { frame(near, s, dt, t) { sp += ((near ? 5 : 1.3) - sp) * Math.min(1, dt * 2); drum.rotation.z -= sp * dt; L.forEach((n, i) => { n.rotation.z = Math.sin(t * (near ? 5 : 1.6) + i * .9) * (near ? .3 : .1); }); } };
} });
}
