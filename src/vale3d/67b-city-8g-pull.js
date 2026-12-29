{
/* Pull (src/app/94-garden-zz-rgames-pull.js), as it stands in a sweetshop: a post with an iron hook, a hank of pink toffee over it, a marble top with a copper pan and a jar. */
const C = V.rooms3;
C.station('pull', { size: [.9, .5, 1.34], build(G) {
  G.still((k, o) => {
    k.mt = 'wood'; k.box(.86, .05, .46, o.wood[0], { y: .56, r: .01 }); for (const x of [-.37, .37]) for (const z of [-.17, .17]) k.box(.055, .56, .055, o.wood[1] || o.wood[0], { x, z, r: .01 }); k.box(.78, .03, .4, o.wood[0], { y: .14 }); k.mt = 'stone'; k.box(.9, .045, .5, '#ece8e0', { y: .61, r: .012 });
    k.mt = 'wood'; k.box(.07, .7, .07, o.wood[0], { x: -.36, y: .64, z: -.17, r: .01 }); k.box(.15, .2, .04, o.wood[1] || o.wood[0], { x: -.36, y: 1.12, z: -.13, r: .015 }); k.mt = 'iron'; k.cyl(.014, .014, .1, '#23201f', { x: -.36, y: 1.18, z: -.08, rx: Math.PI / 2 }); k.cyl(.014, .014, .07, '#23201f', { x: -.36, y: 1.13, z: -.035 }); k.ball(.018, '#23201f', { x: -.36, y: 1.21, z: -.035 });
    k.mt = 'brass'; k.turn([[.06, 0], [.105, .015], [.12, .1], [.128, .105]], '#c0703e', { x: -.24, y: .655, z: .05, seg: 18 }); k.mt = 'glaze'; k.cyl(.108, .108, .008, '#4a1c0a', { x: -.24, y: .735, z: .05 }); k.mt = 'wood'; k.cyl(.008, .008, .2, '#c89a62', { x: -.2, y: .73, z: .04, rz: -.5 });
    k.mt = 'glass'; k.cyl(.07, .07, .17, '#d8ece8', { x: .3, y: .655, z: -.08 }); k.mt = 'glaze'; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .042 * Math.sqrt((i % 5) / 4); k.ball(.02, ['#e8506a', '#f8c8d0', '#f0a83a'][i % 3], { x: .3 + Math.cos(a) * (r + .012), y: .672 + Math.floor(i / 5) * .034, z: -.08 + Math.sin(a) * (r + .028) }); } k.mt = 'brass'; k.cyl(.058, .058, .025, C.BRASS, { x: .3, y: .825, z: -.08 }); k.mt = 'paint'; for (let i = 0; i < 6; i++) k.box(.05, .026, .032, i % 2 ? '#f6b0bc' : '#fff0ea', { x: .02 + i * .056, y: .655, z: .13, r: .008 });
  });
  const rope = G.part((k) => { k.mt = 'glaze'; const n = 11; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / (n - 1); k.ball(.026 + .012 * Math.sin(u * Math.PI), i % 2 ? '#f49aac' : '#fbd4da', { x: s * (.018 + .022 * Math.sin(u * Math.PI)), y: -u * .33, z: 0, sy: 1.25 }); } k.ball(.036, '#f49aac', { y: .012, sy: .8 }); k.ball(.036, '#f49aac', { y: -.34, sx: 1.2 }); }, { x: -.36, y: 1.14, z: -.035 });
  let s = 0; return { frame(near, _, dt, t) { s += ((near ? 1 : 0) - s) * Math.min(1, dt * 4); rope.scale.y = 1 + s * (.22 + Math.sin(t * 3) * .16) + Math.sin(t * .8) * .02; rope.rotation.z = Math.sin(t * 1.1) * .05 + s * Math.sin(t * 2.4) * .12; } };
} });
}
