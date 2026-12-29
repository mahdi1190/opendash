{
/* Shh (src/app/94-garden-zz-rgames-shh.js), as it stands in the library: the trolley of books that must go back, a candle on it, and one book that will not lie still. */
const C = V.rooms3;
C.station('shh', { size: [.8, .44, .98], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; for (const y of [.14, .46]) { k.box(.74, .035, .4, o.wood[0], { y, r: .008 }); for (const z of [-.19, .19]) k.box(.74, .07, .02, o.wood[1] || o.wood[0], { y: y + .02, z, r: .006 }); } k.mt = 'brass'; for (const x of [-.36, .36]) { for (const z of [-.18, .18]) { k.cyl(.013, .013, .7, C.BRASS, { x, y: .08, z }); k.ball(.024, C.BRASS, { x, y: .79, z }); } k.box(.02, .02, .36, C.BRASS, { x, y: .74 }); } k.mt = 'iron'; for (const x of [-.32, .32]) for (const z of [-.16, .16]) k.cyl(.045, .045, .03, '#2c2624', { x, y: .045, z: z + .015, rx: Math.PI / 2 });
    k.mt = 'cloth'; const B = ['#5b6fae', '#5f8f55', '#d09a34', '#3f8f96', '#b9504a', '#8a5a94', '#6a5040']; let x = -.33; for (let i = 0; i < 9; i++) { const w = .035 + k.R() * .025, h = .2 + k.R() * .06; k.box(w, h, .2, B[i % 7], { x: x + w / 2, y: .175, z: .04, r: .006 }); k.mt = 'paper'; k.box(w * .8, .012, .004, '#f0d890', { x: x + w / 2, y: .175 + h * .75, z: .142 }); k.mt = 'cloth'; x += w + .006; }
    for (const [u, n] of [[-.22, 4], [.02, 2]]) for (let i = 0; i < n; i++) { k.mt = 'paper'; k.box(.19, .03, .24, '#efe0bd', { x: u, y: .5 + i * .046, z: .01, ry: (k.R() - .5) * .25 }); k.mt = 'cloth'; k.box(.2, .008, .26, B[(i * 3 + n) % 7], { x: u, y: .53 + i * .046, z: .01, ry: (k.R() - .5) * .2 }); } k.mt = 'brass'; k.cyl(.06, .07, .015, C.BRASS, { x: .25, y: .48, z: .06 }); k.mt = 'wax'; k.cyl(.022, .024, .12, '#f4ecd6', { x: .25, y: .49, z: .06 });
  });
  const f = G.part((k) => { k.mt = 'paint'; k.cone(.016, .06, '#ffd060', { glow: 1.7, seg: 7 }); }, { x: .25, y: .615, z: .06 }); G.light(['#ffb860', 1.1, .25, .75, .2, 1.7]);
  const b = G.part((k) => { k.mt = 'paper'; k.box(.19, .04, .24, '#efe0bd', { y: .01 }); k.mt = 'cloth'; k.box(.21, .01, .26, '#c8402e', {}); k.box(.21, .01, .26, '#c8402e', { y: .05 }); k.mt = 'paint'; for (const x of [-.045, .045]) { k.ball(.026, '#fff8e8', { x, y: .068, z: .12 }); k.ball(.012, '#2a1410', { x, y: .07, z: .144 }); } }, { x: .02, y: .59, z: .01 });
  return { frame(near, s, dt, t) { const q = Math.max(0, Math.sin(t * (near ? 4 : .9)) - (near ? .2 : .85)); b.position.y = .59 + q * .07; b.rotation.z = Math.sin(t * 34) * q * .16; f.scale.y = 1 + Math.sin(t * 11) * .16; } };
} });
}
