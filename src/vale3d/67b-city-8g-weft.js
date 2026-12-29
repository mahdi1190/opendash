{
/* Warp and Weft (src/app/94-garden-zz-rgames-weft.js), as it stands at the weaver's and in the back of the tailor's: a small upright loom with a red cloth half done, its comb beating, its shuttle going across. */
const C = V.rooms3;
C.station('warp-weft', { size: [.84, .5, 1.26], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; for (const x of [-.38, .38]) { k.box(.06, 1.2, .07, o.wood[0], { x, r: .01 }); k.box(.07, .06, .46, o.wood[1], { x, r: .012 }); } k.box(.84, .07, .08, o.wood[1], { y: 1.17, r: .02 }); k.cyl(.035, .035, .72, '#c0925a', { x: .36, y: 1.1, rz: Math.PI / 2 }); k.cyl(.05, .05, .72, '#b98350', { x: .36, y: .5, z: .02, rz: Math.PI / 2 }); k.box(.74, .04, .06, o.wood[1], { y: .24 });
    k.mt = 'cloth'; for (let i = 0; i < 30; i++) k.box(.008, .56, .006, i % 5 ? '#b8402e' : '#d8705a', { x: -.319 + i * .022, y: .55, z: .02 }); const P = ['.##......##.', '####..####', '##########', '.########.', '..######..', '...####...']; k.box(.66, .22, .014, '#efe2c4', { y: .53, z: .035, r: .003 }); ['.##..##.', '########', '########', '.######.', '..####..', '...##...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') k.box(.05, .03, .006, '#b8402e', { x: (i - 3.5) * .052, y: .715 - j * .031, z: .042, r: .002 }); })); void P;
    k.mt = 'straw'; k.turn([[0, 0], [.09, 0], [.12, .1], [.11, .1], [.08, .02], [0, .02]], '#a87c48', { x: .02, z: .12, seg: 16 }); k.mt = 'cloth'; for (const [x, z, c] of [[-.02, .1, '#2f5f8c'], [.06, .14, '#d8a63a'], [.05, .06, '#7a3a64']]) k.ball(.048, c, { x, y: .1, z });
  });
  const b = G.part((k) => { k.mt = 'wood'; k.box(.78, .035, .03, '#b98350', { y: 0, r: .008 }); k.box(.78, .02, .03, '#a87444', { y: .1, r: .006 }); for (let i = 0; i < 26; i++) k.box(.004, .08, .008, '#e2be82', { x: -.32 + i * .0256, y: .03 }); }, { y: .84, z: .05 }), s = G.part((k) => { k.mt = 'wood'; k.ball(.022, '#c98d4e', { sx: 3 }); k.mt = 'cloth'; k.box(.05, .012, .024, '#efe2c4', { y: .01 }); }, { y: .79, z: .06 }), hd = [0, 1, 2, 3, 4, 5].map(i => G.part((k) => { k.mt = 'wood'; k.box(.085, .07, .03, '#d8a868', { r: .01 }); }, { x: -.26 + i * .104, y: 1.0, z: .04 }));
  return { frame(near, q, dt, t) { const v = t * (near ? 1.4 : .5), u = v % 1, n = Math.floor(v); s.position.x = (n % 2 ? 1 : -1) * (.3 - .6 * Math.min(1, u * 2.2)); b.position.y = .84 - (u > .55 ? Math.sin((u - .55) / .45 * Math.PI) * .075 : 0); hd.forEach((h, i) => { const w = (i * 7 + n * 3) % 5 < 2 ? .045 : 0; h.position.y += (1.0 + w - h.position.y) * Math.min(1, dt * 14); }); } };
} });
}
