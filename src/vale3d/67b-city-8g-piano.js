{
/* The Mouse and the Piano (src/app/94-garden-zz-rgames-piano.js), as it stands in a home: a small pianola that plays by itself, and the cat asleep on the lid. */
const C = V.rooms3;
C.station('mouse-piano', { size: [.96, .5, 1.06], wall: true, build(G) {
  const c = '#7a4a2e', d = '#5e3622';
  G.still((k) => {
    k.mt = 'wood'; k.box(.94, .8, .26, c, { y: 0, z: -.1, r: .012 }); k.box(.98, .035, .32, '#8a5636', { y: .8, z: -.1, r: .012 }); k.box(.94, .1, .2, d, { y: .4, z: .12, r: .01 }); for (const x of [-.43, .43]) { k.box(.07, .15, .22, c, { x, y: .4, z: .12, r: .01 }); k.turn([[.03, 0], [.02, .06], [.034, .2], [.022, .34], [.03, .4]], d, { x, z: .18, seg: 8 }); } k.box(.8, .26, .012, d, { y: .08, z: .034 });
    k.mt = 'paper'; k.box(.42, .17, .008, '#ecdcb4', { y: .59, z: .034, glow: .22 }); k.mt = 'paint'; for (let i = 0; i < 9; i++) k.box(.014, .03 + (i % 3) * .014, .004, '#4a2a1c', { x: -.17 + i * .042, y: .61 + (i * 5 % 4) * .028, z: .04 });
    k.mt = 'brass'; for (const x of [-.34, .34]) { k.box(.03, .015, .1, C.BRASS, { x, y: .6, z: .07 }); k.mt = 'paint'; k.cyl(.013, .013, .08, '#efe4c8', { x, y: .615, z: .1 }); k.cone(.01, .035, '#ffd070', { x, y: .695, z: .1, glow: 1.8, seg: 6 }); k.mt = 'brass'; }
    k.mt = 'china'; k.cyl(.05, .04, .012, '#dfe4e0', { x: .36, y: .55, z: .14 }); k.mt = 'paint'; k.box(.05, .035, .035, '#f0c850', { x: .36, y: .562, z: .14, ry: .4 });
  });
  const keys = []; for (let i = 0; i < 14; i++) keys.push(G.part((k) => { k.mt = 'paint'; k.box(.05, .022, .15, '#f3e8cf', { z: .02 }); if (![2, 6, 9, 13].includes(i)) k.box(.026, .02, .08, '#1c1418', { x: .027, y: .02, z: -.02 }); }, { x: -.351 + i * .054, y: .5, z: .14 }));
  const cat = G.part((k) => { k.mt = 'cloth'; k.ball(.12, '#8a6a52', { sx: 1.7, sy: .72, sz: .85, y: .07 }); k.ball(.07, '#8a6a52', { x: -.2, y: .07, z: .05 }); for (const z of [.02, .09]) k.cone(.022, .05, '#5e4436', { x: -.2, y: .115, z }); for (const x of [-.06, .02, .1]) k.box(.02, .012, .15, '#5e4436', { x, y: .148, z: 0, r: .005 }); }, { x: .06, y: .835, z: -.06 }), tail = G.part((k) => { k.mt = 'cloth'; k.cyl(.018, .022, .2, '#8a6a52', { y: -.2 }); k.ball(.022, '#5e4436', { y: -.2 }); }, { x: .24, y: .86, z: .075 }), mouse = G.part((k) => { k.mt = 'cloth'; k.ball(.022, '#b0a29a', { sx: 1.4, y: .018 }); k.ball(.012, '#e8a89a', { x: .02, y: .036 }); }, { x: -.3, y: .55, z: .19 });
  G.light(['#ffc070', 1.2, 0, .8, .4, 2]); let hop = 0, a = 0, b = 0, T = 0; const run = [0, 2, 4, 7, 9, 11, 13, 11, 9, 7, 4, 2];
  return { frame(near, s, dt, t) { T += dt * (near ? 3 : 1.4); const i = Math.floor(T) % run.length; keys.forEach((n, j) => { const w = j === run[i] || j === (run[i] + 5) % 14; n.position.y += ((w ? .488 : .5) - n.position.y) * Math.min(1, dt * 18); }); cat.scale.y = 1 + Math.sin(t * 1.5) * .04; tail.rotation.z = Math.sin(t * 1.2) * .25; if (near) { if (hop <= 0) { a = mouse.position.x; b = -.351 + run[i] * .054; hop = 1; } } hop = Math.max(0, hop - dt * 2.6); if (hop > 0) { const u = 1 - hop; mouse.position.x = a + (b - a) * u; mouse.position.y = .524 + Math.sin(u * Math.PI) * .06; mouse.rotation.y = b >= a ? 0 : Math.PI; } } };
} });
}
