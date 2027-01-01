{
/* Pipe Dream (src/app/94-garden-zz-rgames-pipes.js), as it stands on a stair or in a den: a papered bit of wall with a pipe coming through it, a drip, a bucket and a duck. */
const C = V.rooms3;
C.station('pipe-dream', { size: [.8, .46, 1.26], wall: true, build(G) {
  G.still((k) => {
    k.mt = 'wood'; k.box(.8, 1.2, .06, '#6a412a', { y: 0, z: -.18, r: .008 }); for (const x of [-.375, .375]) k.box(.05, 1.24, .09, '#8a5a38', { x, z: -.16, r: .008 }); k.box(.84, .05, .12, '#8f6038', { y: 1.21, z: -.16, r: .01 }); k.box(.7, .3, .02, '#5e3a28', { y: .02, z: -.14 });
    k.mt = 'paper'; for (let i = 0; i < 7; i++) k.box(.1, .85, .008, i % 2 ? '#a9824a' : '#94683a', { x: -.3 + i * .1, y: .34, z: -.142 }); k.mt = 'paint'; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) k.ball(.018, i % 2 ? '#7c3a34' : '#6a5a34', { x: -.3 + i * .1, y: .44 + j * .2 + (i % 2) * .08, z: -.137, sz: .15, sy: 1.6 });
    k.mt = 'brick'; k.box(.32, .26, .012, '#7c4a36', { x: .08, y: .66, z: -.136 }); for (const [x, y] of [[0, .69], [.13, .69], [.06, .76], [.19, .76], [-.02, .83], [.12, .83]]) k.box(.11, .055, .008, '#9a5e44', { x, y, z: -.13, r: .004 }); k.mt = 'paper'; k.box(.06, .2, .03, '#f1e6cc', { x: -.1, y: .68, z: -.12, rz: .25, r: .014 }); k.box(.14, .05, .03, '#f1e6cc', { x: .12, y: .63, z: -.12, rz: -.15, r: .014 });
    k.mt = 'brass'; k.cyl(.034, .034, .36, '#b8703e', { x: .25, y: .8, z: -.1, rz: Math.PI / 2 }); k.cyl(.048, .048, .04, '#96643e', { x: .11, y: .8, z: -.1, rz: Math.PI / 2 }); k.cyl(.034, .034, .5, '#b8703e', { x: .26, y: .8, z: -.1 }); k.ball(.045, '#96643e', { x: .26, y: .8, z: -.1 });
    k.mt = 'cloth'; k.cyl(.024, .024, .1, '#b8543a', { x: .02, y: .8, z: -.06, rx: Math.PI / 2 }); k.mt = 'metal'; k.turn([[.1, 0], [.13, .2], [.138, .21]], '#8a9aa0', { x: .06, y: 0, z: .06, seg: 18 }); k.mt = 'glass'; k.cyl(.122, .122, .01, '#8ac0d0', { x: .06, y: .17, z: .06, glow: .2 }); k.mt = 'glass'; k.turn([[.036, 0], [.044, .1]], '#d8eef0', { x: -.24, y: .305, z: -.09, seg: 12 }); k.mt = 'wood'; k.box(.2, .025, .14, '#a87446', { x: -.24, y: .28, z: -.08 });
  });
  const duck = G.part((k) => { k.mt = 'paint'; k.ball(.05, '#f0b830', { sx: 1.35, sy: .8, y: .02 }); k.ball(.03, '#f4c23c', { x: .045, y: .075 }); k.box(.03, .012, .022, '#e0682c', { x: .08, y: .068 }); }, { x: .06, y: .185, z: .06 }), drip = G.part((k) => { k.mt = 'glass'; k.ball(.014, '#a8e0f0', { sy: 1.5, glow: .5 }); }, { x: .06, y: .74, z: .06 }), shake = G.part((k) => { k.mt = 'glass'; k.cyl(.03, .034, .05, '#6ab0c8', {}); }, { x: -.24, y: .31, z: -.09 });
  let u = 0; return { frame(near, s, dt, t) { u = (u + dt * (near ? 1.9 : .8)) % 1; drip.position.y = .76 - u * u * .56; drip.scale.setScalar(u < .15 ? u / .15 : 1); duck.position.y = .185 + Math.sin(t * 2.2) * .006 + (u < .12 ? .01 : 0); duck.rotation.y = Math.sin(t * .5) * .8; duck.rotation.z = Math.sin(t * 2.2) * .06; shake.position.x = -.24 + (near ? Math.sin(t * 60) * .002 : 0); } };
} });
}
