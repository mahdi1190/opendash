{
/* One More Scoop (src/app/94-garden-zz-rgames-one-more.js), as it stands at the ice-cream parlour: a little striped cart with four tubs, and a cone in a stand that has already gone too far. */
const C = V.rooms3;
C.station('one-more', { size: [.92, .5, 1.42], build(G) {
  const F = ['#f2a0a8', '#f8e88a', '#7a4a32', '#dca45c', '#c8e0b0'];
  G.still((k) => {
    k.mt = 'paint'; k.box(.84, .4, .44, '#f4ead6', { y: .18, r: .02 }); for (let i = 0; i < 6; i++) k.box(.07, .36, .012, '#d8685a', { x: -.35 + i * .14, y: .2, z: .222 }); k.mt = 'iron'; for (const x of [-.28, .28]) for (const z of [-.2, .2]) { k.cyl(.11, .11, .03, '#4a4648', { x, y: .11, z: z + (z > 0 ? .035 : -.035), rx: Math.PI / 2 }); k.cyl(.03, .03, .04, '#d8b04a', { x, y: .11, z: z + (z > 0 ? .04 : -.04), rx: Math.PI / 2 }); }
    k.mt = 'metal'; k.mt = 'iron'; k.box(.9, .04, .5, '#c8ced2', { y: .58, r: .012 }); k.mt = 'cloth'; for (let i = 0; i < 4; i++) { const x = -.32 + (i % 2) * .23, z = -.1 + Math.floor(i / 2) * .22; k.box(.2, .02, .18, '#5a5658', { x, y: .612, z, r: .01 }); k.mt = 'plaster'; k.ball(.085, F[i], { x, y: .625, z, sy: .42, sz: .9 }); k.ball(.04, F[i], { x: x + .03, y: .65, z: z - .02, sy: .7 }); k.mt = 'cloth'; }
    k.mt = 'brass'; k.cyl(.07, .08, .02, C.BRASS, { x: .27, y: .62, z: .04 }); k.cyl(.007, .007, .17, C.BRASS, { x: .27, y: .63, z: .04 }); k.turn([[.03, 0], [.036, .004], [.036, .012], [.03, .014]], C.BRASS, { x: .27, y: .76, z: .04, seg: 14 });
  });
  // the cone and what is on it: each ball leans on the one below
  const cone = G.part((k) => { k.mt = 'straw'; k.turn([[.004, 0], [.022, .07], [.048, .17], [.052, .175], [.046, .165]], '#d89a4e', { seg: 14 }); }, { x: .27, y: .665, z: .04 }); let p = cone; const L = [.056, .052, .047, .043, .038, .033].map((r, i) => { const n = new THREE.Group(), b = G.part((k) => { k.mt = 'plaster'; k.ball(r, F[(i * 3 + 2) % 5], {}); for (let j = 0; j < 7; j++) k.ball(r * .24, F[(i * 3 + 2) % 5], { x: Math.cos(j * .9) * r * .86, y: -r * .5, z: Math.sin(j * .9) * r * .86 }); if (i === 5) k.ball(.014, '#c8283a', { y: r + .008 }); }, {}); b.parent && b.parent.remove(b); n.position.y = i ? r * 1.62 : .195; n.add(b); p.add(n); p = n; return n; });
  const sc = G.part((k) => { k.mt = 'iron'; k.ball(.036, '#dfe4e6', { sy: .7 }); k.cyl(.008, .008, .05, '#c8ccd0', { x: .04, y: 0, rz: -1.2 }); k.mt = 'wood'; k.cyl(.011, .012, .12, '#8a4a3a', { x: .085, y: .015, rz: -1.2 }); }, { x: -.08, y: .69, z: .13 });
  let a = 0; return { frame(near, _, dt, t) { a += ((near ? 1 : 0) - a) * Math.min(1, dt * 3); L.forEach((n, i) => { n.rotation.z = Math.sin(t * 1.3 - i * .35) * (.012 + a * .035) + (i % 2 ? .05 : -.04) * .6; }); sc.position.y = .69 + a * Math.abs(Math.sin(t * 3)) * .05; } };
} });
}
