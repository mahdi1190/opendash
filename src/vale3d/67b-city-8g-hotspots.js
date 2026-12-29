{
/* Hot Spots (src/app/94-garden-zz-rgames-hotspots.js), as it stands in a bakery: a little old brick oven that heats as it likes, and its peel. */
const C = V.rooms3;
C.station('hot-spots', { size: [.92, .62, 1.22], wall: true, build(G) {
  G.still((k) => {
    k.mt = 'brick'; k.box(.92, .5, .6, '#9a5a3c', { y: 0, r: .015 }); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = -.46 + (i + (j % 2 ? .5 : 0)) * .16 + .074, w = x > .43 ? .06 : .148; if (x > .47) continue; if (Math.abs(x - .24) < .2 && j < 5) continue; k.box(w, .072, .02, k.R() < .5 ? '#a8623f' : '#8b4a32', { x: x > .43 ? .425 : x, y: .008 + j * .082, z: .298, r: .008 }); } k.mt = 'stone'; k.box(.98, .06, .68, '#a59a88', { y: .5, r: .015 }); k.box(.3, .3, .02, '#2a1a12', { x: .24, y: .08, z: .3 }); k.mt = 'wood'; for (let i = 0; i < 5; i++) k.cyl(.035, .035, .1, '#8a6240', { x: .15 + (i % 3) * .085, y: .12 + (i > 2 ? .08 : 0), z: .28, rx: Math.PI / 2 });
    k.mt = 'plaster'; k.turn([[.4, 0], [.41, .12], [.37, .3], [.26, .43], [.1, .5], [0, .51]], '#c99a72', { y: .56, z: -.02, sx: 1.05, sz: .7, seg: 22 }); k.mt = 'brick'; for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; k.box(.085, .07, .1, i % 2 ? '#a8603c' : '#8a4a30', { x: Math.cos(a) * .25, y: .585 + Math.sin(a) * .24, z: .27, rz: a - Math.PI / 2, r: .008 }); }
    k.mt = 'paint'; k.box(.42, .16, .03, '#1a0c06', { y: .56, z: .262 }); k.box(.32, .1, .03, '#1a0c06', { y: .7, z: .258 }); k.box(.38, .035, .02, '#ff8a30', { y: .565, z: .276, glow: 1.3 }); k.mt = 'brick'; k.cyl(.075, .09, .2, '#8a4a30', { y: 1.02, z: -.06 });
    k.mt = 'bread'; k.ball(.075, '#cf8a3a', { x: -.36, y: .6, z: .2, sy: .62 }); k.ball(.06, '#c07a30', { x: .37, y: .59, z: .22, sy: .62 });
  });
  G.part((k) => { k.mt = 'wood'; k.cyl(.016, .018, .82, '#c8a06a', { y: 0 }); k.box(.17, .24, .022, '#d8b27c', { y: .82, r: .02 }); }, { x: .52, y: 0, z: .22 }).rotation.set(-.12, .3, .1);
  const f = [-.1, 0, .1].map((x, i) => G.part((k) => { k.mt = 'paint'; k.cone(.035, .13, i === 1 ? '#ffd060' : '#ff9a3c', { glow: 1.6, seg: 7 }); }, { x, y: .585, z: .24 })); G.light(['#ff9a4a', 1.5, 0, .75, .5, 2.2]);
  return { frame(near, s, dt, t) { f.forEach((n, i) => { const q = 1 + Math.sin(t * 9 + i * 2.4) * .22 + Math.sin(t * 21 + i) * .12; n.scale.set(1, q * (near ? 1.35 : 1), 1); n.rotation.z = Math.sin(t * 5 + i * 1.7) * .14; }); } };
} });
}
