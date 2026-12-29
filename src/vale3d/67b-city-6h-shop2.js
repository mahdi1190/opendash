{
/* What a customer may work, 3: meat, flowers, wine, tea, music, print, clay and iron (the kit: 67b-city-6h-shop0.js). */
const C = V.rooms3, { BRASS, IRON, STEEL, CREAM, J } = C, H = C.shopG, { TA, stand, ring, disc, a: A, to, bump } = H;

/* ---------- the butcher ---------- */
H.add('mincer', 'butcher', [1.02, .44, 1.25], (G) => {
  G.still((k, o) => { stand(k, o, 1.0, .42, .66, '#a88858'); k.of('iron', () => { k.box(.1, .1, .1, STEEL, { x: -.24, y: .66 }); k.cyl(.065, .065, .28, STEEL, { x: -.12, y: .82, rz: Math.PI / 2 }); k.turn([[0, 0], [.04, 0], [.1, .12], [.085, .12], [0, .05]], STEEL, { x: -.26, y: .87 }); k.cyl(.075, .075, .03, '#6a6e72', { x: -.09, y: .82, rz: Math.PI / 2 }); }); J.plate(k, .13, '#e8e0cc', { x: .08, y: .66 }, '#8a2f2a'); });
  const crank = G.part((k) => k.of('iron', () => { k.box(.025, .17, .02, IRON, { y: -.01 }); k.cyl(.02, .02, .07, '#8a2a24', { y: .16, rz: Math.PI / 2, mt: 'wood' }); }), { x: -.42, y: .82 });
  const links = []; for (let i = 0; i < 7; i++) links.push(G.part((k) => { k.ball(.035, i % 2 ? '#b85a48' : '#a84a3c', { sx: 1.7, mt: 'leather' }); k.ball(.01, '#d8ccaa', { x: .062 }); }, { x: .0 + i * .07, y: .7, z: .0 }));
  return { frame(n, s, dt) { const q = n % 8; crank.rotation.x = -n * TA * .75 - (s < .8 ? (1 - s / .8) * TA * 2 : 0); links.forEach((l, i) => { l.visible = i < q; const u = i; const x = -.02 + Math.min(u, 3) * .1, z = u > 3 ? .1 : -.02; l.position.set(u > 3 ? .28 - (u - 4) * .11 : x, u > 3 ? .72 : .705, z); l.rotation.y = u === 3 ? -.7 : 0; if (i === q - 1 && s < .6) l.position.set(-.08 + (l.position.x + .08) * (s / .6), .82 - (.82 - l.position.y) * (s / .6), l.position.z * (s / .6)); }); } };
});
H.add('block', 'butcher', [.62, .5, 1.3], (G) => {
  G.still((k) => { for (const x of [-.19, .19]) for (const z of [-.15, .15]) k.cyl(.04, .05, .34, '#6a4a2a', { x, z }); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.box(.108, .28, .11, (i + j) % 2 ? '#a87e4c' : '#96703f', { x: -.22 + i * .11, y: .33, z: -.17 + j * .112, r: .008 }); ring(k, .3, .008, IRON, { y: .42, rx: Math.PI / 2, sy: .8, mt: 'iron' }); });
  const joint = G.part((k) => { k.ball(.1, '#b8483c', { sx: 1.4, sy: .7, y: .07, mt: 'leather' }); k.tube([[.12, .07, 0], [.23, .08, 0]], .022, '#efe6d0', { mt: 'glaze' }); for (const z of [-.015, .015]) k.ball(.024, '#efe6d0', { x: .235, y: .08, z }); ring(k, .075, .007, '#efe2cc', { y: .07, ry: Math.PI / 2 }, 14); }, { x: -.06, y: .615 });
  const chops = [0, 1, 2].map((i) => G.part((k) => { k.ball(.06, '#c05a4a', { sx: .35, sy: .9, mt: 'leather' }); k.ball(.03, '#efe2cc', { sx: .5, y: -.015, z: .02 }); }, { x: .12 + i * .045, y: .665, z: .08 }));
  const cl = G.part((k) => { k.of('iron', () => k.box(.19, .14, .014, STEEL, { x: -.06, y: -.02 })); k.tube([[.03, .08, 0], [.19, .1, 0]], .024, '#5a3018'); }, { x: .1, y: .95, z: .02 });
  return { frame(n, s, dt) { const q = n % 4, hit = q && s < .7; chops.forEach((c, i) => { c.visible = i < q; c.rotation.z = -.9 - i * .1; }); joint.scale.x = 1 - q * .2; joint.visible = true; const u = hit ? (s < .3 ? s / .3 : 1 - (s - .3) / .4) : 0; cl.position.y = 1.0 - u * .32; cl.position.x = .08; cl.rotation.z = hit ? (1 - u) * -.7 : .25; } };
});

/* ---------- the florist ---------- */
const bloom = (k, c, r) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TA; k.ball(r * .62, c, { x: Math.cos(a) * r * .7, z: Math.sin(a) * r * .7, sy: .45, mt: 'leaf' }); } k.ball(r * .5, '#f0c830', { y: r * .18, sy: .7 }); };
H.add('posy', 'florist', [.62, .44, 1.45], (G) => {
  G.still((k, o) => { stand(k, o, .58, .42, .6, '#b9b0a4'); k.turn([[0, 0], [.07, 0], [.11, .09], [.08, .2], [.055, .26], [.072, .3], [.06, .3], [0, .1]], '#3a6a8a', { y: .6, seg: 18, mt: 'glaze' }); for (let i = 0; i < 4; i++) k.tube([[.14 + i * .03, .615, .1], [.24 + i * .01, .62, .14]], .006, '#4a7a3a'); });
  const S = [['#d8344a', -.18, .34], ['#f0f0e4', .02, .42], ['#8a5ac0', .2, .33], ['#e87a20', -.08, .46], ['#e86a9a', .12, .28]].map(([c, x, h], i) => { const g = G.part((k) => { k.tube([[0, 0, 0], [x * .5, h * .6, (i % 2 - .5) * .1], [x, h, (i % 3 - 1) * .09]], .007, '#3f7a3a'); k.ball(.035, '#4a8a3a', { x: x * .5 + .03, y: h * .45, sx: 1.6, sy: .3, mt: 'leaf' }); k.group({ x, y: h, z: (i % 3 - 1) * .09, rx: .6, rz: -x }, () => bloom(k, c, .065)); }, { y: .84 }); return g; });
  const paper = G.part((k) => { k.turn([[.06, 0], [.19, .27], [.182, .27], [.05, .01]], '#c8a878', { seg: 9, mt: 'paper' }); ring(k, .1, .012, '#a82a3a', { y: .08, rx: Math.PI / 2 }); }, { y: .84 });
  return { frame(n, s, dt) { const q = n % 7; S.forEach((g, i) => { g.visible = i < Math.min(5, q); g.position.y = .84 + (i === q - 1 ? Math.max(0, .3 - s) * 1.3 : 0); }); paper.visible = q === 6; to(paper.rotation, 'y', q === 6 ? TA : 0, A(s, dt, 5)); } };
});
H.add('rarebud', 'florist', [.66, .46, 1.4], (G) => {
  G.still((k, o) => { stand(k, o, .62, .44, .56); k.turn([[0, 0], [.1, 0], [.14, .16], [.16, .17], [.16, .2], [.13, .2], [0, .18]], '#b0623a', { x: -.1, y: .56, seg: 18, mt: 'stone' }); k.tube([[-.1, .74, 0], [-.13, .9, 0], [-.08, 1.05, 0]], .014, '#3f6a34'); for (const [x, y, rz] of [[-.19, .86, .5], [-.03, .94, -.5]]) k.ball(.05, '#4a7a3a', { x, y, sx: 1.7, sy: .35, rz, mt: 'leaf' }); });
  const pet = []; for (let i = 0; i < 7; i++) { const g = G.part((k) => { k.ball(.055, i % 2 ? '#d83a6a' : '#c02a5a', { y: .075, sy: 1.6, sx: .8, sz: .4, mt: 'velvet' }); }, { x: -.08, y: 1.05 }); g.rotation.order = 'YXZ'; g.rotation.y = i / 7 * TA; pet.push(g); }
  const eye = G.part((k) => { k.ball(.045, '#f8d838', { glow: 1.2 }); k.ball(.018, '#1a1008', { z: .04 }); }, { x: -.08, y: 1.08, z: .0 });
  const can = G.part((k) => k.of('iron', () => { k.cyl(.075, .085, .13, '#5a8a80', { y: -.065, mt: 'glaze' }); k.tube([[-.07, -.02, 0], [-.2, .07, 0]], .013, '#5a8a80', { mt: 'glaze' }); ring(k, .05, .009, '#5a8a80', { x: .09, mt: 'glaze' }); }), { x: .2, y: .65, z: .05 });
  const drops = [0, 1, 2].map(() => G.part((k) => k.ball(.011, '#a8e0f8', { sy: 1.6, glow: .4 })));
  return { frame(n, s, dt, t) { const q = n % 4, pour = q > 0 && s < 1.5, k = A(s, dt, 5); to(can.position, 'y', pour ? 1.2 : .65, k); to(can.position, 'x', pour ? .14 : .2, k); to(can.rotation, 'z', pour ? .55 : 0, k); drops.forEach((d, i) => { const u = (t * 2.2 + i / 3) % 1; d.visible = pour && s > .35; d.position.set(-.07 + u * -.01, 1.24 - u * .45, .05); }); pet.forEach((p) => to(p.rotation, 'x', [.14, .5, 1.0, 1.45][q], A(s, dt, 1.8))); eye.visible = q === 3; eye.position.x = -.08 + (q === 3 ? Math.sin(t * .8) * .02 : 0); } };
});

/* ---------- the wine merchant ---------- */
H.add('cork', 'wine', [.6, .46, 1.4], (G) => {
  G.still((k, o) => { stand(k, o, .56, .42, .62); J.bottle(k, .075, .36, '#234a2a', { x: -.04, y: .62 }); k.turn([[0, 0], [.035, 0], [.005, .006], [.005, .07], [.05, .15], [.047, .15], [.002, .074], [0, .07]], '#d8eaee', { x: .17, y: .62, z: .08, seg: 16, mt: 'glass' }); });
  const wine = G.part((k) => k.turn([[0, .082], [.008, .082], [.04, .13], [0, .132]], '#7a1428', { seg: 14, mt: 'glaze' }), { x: .17, y: .62, z: .08 });
  const screw = G.part((k) => { k.of('brass', () => { const L = []; for (let i = 0; i <= 30; i++) L.push([Math.cos(i * .8) * .012, i * .0045, Math.sin(i * .8) * .012]); k.tube(L, .004, STEEL, { mt: 'iron' }); k.tube([[0, .13, 0], [0, .17, 0]], .007, STEEL); }); k.tube([[-.075, .18, 0], [.075, .18, 0]], .019, '#5a3018'); }, { x: -.04, y: 1.06 });
  const cork = G.part((k) => k.cyl(.021, .024, .05, '#c8a070', { mt: 'bread' }), { x: -.04, y: .97 });
  return { frame(n, s, dt) { const q = n % 4, k = A(s, dt, 6); screw.rotation.y = n * TA * 1.5 + (s < .6 ? -(1 - s / .6) * TA : 0); to(screw.position, 'y', [1.12, .99, .95, 1.25][q], k); cork.position.y = q === 3 ? .98 + Math.min(1, s / .15) * .22 : .975; screw.position.x = -.04; wine.visible = q === 3 && s > .3; wine.scale.y = 1; } };
});
H.add('riddle', 'wine', [.9, .42, 1.25], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; for (const x of [-.42, .42]) { k.tube([[x, 0, .2], [x, 1.12, -.02]], .025, b); k.tube([[x, 0, -.2], [x, 1.12, -.02]], .025, b); } for (const y of [.26, .58, .9]) { k.box(.86, .04, .05, a, { y: y - .085, z: .13 - y * .13 }); k.box(.86, .04, .05, a, { y: y - .085, z: -.14 + y * .08 }); } });
  const B = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const y = .26 + r * .32, z = .0 - r * .02; const p = G.part((k) => { k.cyl(.075, .075, .2, '#1e3a28', { rx: Math.PI / 2, z: -.1, mt: 'glass' }); k.cyl(.075, .03, .07, '#1e3a28', { rx: Math.PI / 2, z: .1, mt: 'glass' }); k.cyl(.028, .028, .07, '#8a1f2a', { rx: Math.PI / 2, z: .17, mt: 'glaze' }); disc(k, .05, .005, '#e0d2a8', { z: -.108, mt: 'paper' }); k.brick(.018, .045, .008, '#f4f4f0', { y: .03, z: .185 }); }, { x: -.3 + i * .2, y, z }); B.push(p); }
  return { frame(n, s, dt) { B.forEach((b, i) => { const mine = (i * 5) % 12, turns = Math.floor((n + 11 - mine) / 12); to(b.rotation, 'z', -turns * Math.PI / 2, A(s, dt, 7)); b.position.z = (n && mine === (n - 1) % 12 ? bump(s, .9) * .16 : 0) - Math.floor(i / 4) * .02; }); } };
}, { at: 'back' });

/* ---------- the tea merchant ---------- */
H.add('caddies', 'tea', [1.05, .42, 1.15], (G) => {
  const cols = ['#8a2a24', '#2f4a3a', '#2f3a6a', '#8a6a22', '#4a2a4a'];
  G.still((k, o) => { stand(k, o, 1.02, .4, .66); cols.forEach((c, i) => { const x = -.4 + i * .2; k.box(.15, .2, .15, c, { x, y: .66, mt: 'polish' }); k.box(.09, .08, .004, CREAM, { x, y: .72, z: .077, mt: 'paper' }); for (let j = 0; j <= i % 3; j++) k.ball(.009, c, { x: x - .02 + j * .02, y: .76, z: .082 }); }); });
  const lids = cols.map((c, i) => G.part((k) => { k.box(.165, .03, .165, c, { mt: 'polish' }); k.ball(.022, BRASS, { y: .045, mt: 'brass' }); }, { x: -.4 + i * .2, y: .86 }));
  const leaf = G.part((k) => { for (let i = 0; i < 12; i++) k.ball(.018 + k.R() * .012, ['#3a5a24', '#5a4a20', '#2a2a18'][i % 3], { x: (k.R() - .5) * .09, y: k.R() * .05, z: (k.R() - .5) * .09, sy: .5, mt: 'leaf' }); }, { y: .86 });
  return { frame(n, s, dt) { const q = n % 5; lids.forEach((l, i) => { const open = n > 0 && i === (n - 1) % 5; const k = A(s, dt, 9); to(l.position, 'y', open ? 1.04 : .86, k); to(l.rotation, 'z', open ? .5 : 0, k); to(l.position, 'x', -.4 + i * .2 + (open ? .05 : 0), k); }); leaf.visible = n > 0; leaf.position.x = -.4 + ((n + 4) % 5) * .2; leaf.position.y = .87 + bump(s, .6) * .14; } };
});
H.add('brew', 'tea', [.82, .46, 1.3], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .78, .44, .56, '#5a2a1e'); for (let i = 0; i < 3; i++) J.plate(k, .065, '#e8e0cc', { x: -.02 + i * .14, y: .56, z: .09 }); });
  const cups = [0, 1, 2].map((i) => G.part((k) => J.cup(k, ['#3a6a8a', '#b0483a', '#5a7a4a'][i], { s: 1.7 }), { x: -.02 + i * .14, y: .572, z: .09 }));
  const fill = [0, 1, 2].map((i) => G.part((k) => k.cyl(.041, .041, .008, '#a8662a', { mt: 'glaze' }), { x: -.02 + i * .14, y: .632, z: .09 }));
  const pot = G.part((k) => { k.ball(.12, '#2f5a6a', { sy: .82, mt: 'glaze' }); k.tube([[.09, -.02, 0], [.17, .04, 0], [.21, .11, 0]], [.028, .018, .012], '#2f5a6a', { mt: 'glaze' }); ring(k, .06, .016, '#2f5a6a', { x: -.14, mt: 'glaze' }); k.ball(.03, BRASS, { y: .115, mt: 'brass' }); ring(k, .118, .006, '#e8d8a0', { rx: Math.PI / 2 }); }, { x: -.24, y: .66 });
  const jet = G.part((k) => k.tube([[0, 0, 0], [.02, -.1, 0], [.025, -.22, 0]], .007, '#b8742a', { mt: 'glass' }));
  return { frame(n, s, dt) { const q = n % 4, at = -.02 + (q - 1) * .14, pour = q > 0 && s < 1.4, k = A(s, dt, 6); to(pot.position, 'x', pour ? at - .2 : -.25, k); to(pot.position, 'y', pour ? .86 : .66, k); to(pot.position, 'z', pour ? .09 : -.04, k); to(pot.rotation, 'z', pour && s > .25 ? -.55 : 0, k); jet.visible = pour && s > .45; jet.position.set(at - .01, .86, .09); fill.forEach((f, i) => { f.visible = i < q && (i < q - 1 || s > .6); }); cups.forEach((c, i) => { c.rotation.y = q === 0 && n > 0 && s < 1 ? (1 - s) * TA : i * .4; }); } };
});

/* ---------- music ---------- */
H.add('gramophone', 'music', [.82, .5, 1.45], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .66, .46, .56); k.box(.42, .15, .38, a, { y: .56, mt: 'polish' }); J.mould(k, .42, .38, .71, b); k.of('brass', () => k.tube([[.17, .72, -.12], [.17, .9, -.14], [.1, .98, -.1]], .016, BRASS)); });
  const rec = G.part((k) => { k.cyl(.17, .17, .012, '#141216', { seg: 30, mt: 'glaze' }); for (const r of [.14, .11, .08]) ring(k, r, .002, '#3a383e', { y: .013, rx: Math.PI / 2 }); k.cyl(.055, .055, .016, '#b03a30', { mt: 'paper' }); k.box(.02, .002, .05, CREAM, { y: .017, z: .025 }); }, { x: -.03, y: .745 });
  const horn = G.part((k) => k.of('brass', () => { k.tube([[0, 0, 0], [-.07, .07, .03], [-.14, .14, .09], [-.2, .2, .17], [-.24, .26, .25]], [.018, .03, .055, .1, .19], BRASS, { seg: 14 }); ring(k, .19, .012, BRASS, { x: -.24, y: .26, z: .25, rx: -.55, ry: -.5 }); }), { x: .1, y: .98, z: -.1 });
  const crank = G.part((k) => k.of('brass', () => { k.box(.02, .1, .016, BRASS); k.cyl(.015, .015, .05, '#3a2418', { y: .1, rz: -Math.PI / 2, mt: 'wood' }); }), { x: .23, y: .63 });
  const notes = [0, 1, 2].map((i) => G.part((k) => { k.ball(.026, ['#f0c840', '#e86a8a', '#7ac8e8'][i], { sx: 1.3, glow: .8 }); k.box(.008, .09, .008, ['#f0c840', '#e86a8a', '#7ac8e8'][i], { x: .026 }); k.box(.04, .014, .008, ['#f0c840', '#e86a8a', '#7ac8e8'][i], { x: .042, y: .076, rz: -.35 }); }));
  return { frame(n, s, dt, t) { const on = n % 4 > 0 && s < 25; rec.rotation.y -= on ? dt * (n % 4 === 3 ? 7 : 3.5) : 0; crank.rotation.x = s < .9 ? s * 11 : 0; horn.scale.setScalar(1 + (on ? Math.abs(Math.sin(t * 5)) * .025 : 0)); notes.forEach((m, i) => { const u = (t * .45 + i / 3) % 1; m.visible = on; m.position.set(-.18 - u * .14 + Math.sin(u * 7 + i) * .05, 1.3 + u * .22, .2); }); } };
});
H.add('chimebars', 'music', [.9, .42, .95], (G) => {
  G.still((k, o) => { stand(k, o, .86, .4, .62); for (const z of [-.09, .09]) k.tube([[-.38, .65, z * 1.3], [.38, .65, z * .7]], .016, o.wood[1]); });
  const B = ['#d8403a', '#e87a20', '#e8c020', '#58a848', '#38a0b0', '#3a68c0', '#8a50b0', '#d85890'].map((c, i) => G.part((k) => { k.box(.07, .022, .3 - i * .018, c, { mt: 'glaze' }); for (const z of [-.08, .08]) k.ball(.009, STEEL, { y: .026, z: z * (1 - i * .06), mt: 'iron' }); }, { x: -.32 + i * .092, y: .668 }));
  const ham = G.part((k) => { k.tube([[0, 0, 0], [0, -.02, -.2]], .008, '#a87a44'); k.ball(.032, '#e8e0d0', { y: -.02, z: -.21, mt: 'cloth' }); }, { y: .8, z: .26 });
  const tune = [0, 2, 4, 7, 4, 5, 3, 1, 6, 0]; return { frame(n, s, dt) { const i = n ? tune[(n - 1) % tune.length] : 0, x = -.32 + i * .092; to(ham.position, 'x', x, A(s, dt, 25)); ham.rotation.x = s < .3 ? -bump(s, .3) * .42 : .08; B.forEach((b, j) => { b.position.y = .668 - (n && j === i && s > .1 && s < .5 ? Math.sin((s - .1) * 40) * .008 : 0); b.scale.y = n && j === i && s < .5 ? 1.5 : 1; }); } };
});

/* ---------- the printer ---------- */
H.add('press', 'printer', [.86, .62, 1.5], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; for (const x of [-.34, .34]) k.box(.1, 1.36, .14, b, { x, z: -.12 }); k.box(.82, .14, .18, a, { y: 1.26, z: -.12 }); k.box(.82, .1, .18, a, { y: .42, z: -.12 }); for (const x of [-.3, .3]) for (const z of [-.02, .24]) k.box(.07, .52, .07, b, { x, z }); k.box(.7, .07, .46, a, { y: .52, z: .08 }); k.box(.42, .025, .3, IRON, { y: .59, mt: 'iron' }); });
  const scr = G.part((k) => k.of('iron', () => { const L = []; for (let i = 0; i <= 70; i++) L.push([Math.cos(i * .7) * .042, i * .0075, Math.sin(i * .7) * .042]); k.cyl(.032, .032, .56, STEEL, {}); k.tube(L, .008, STEEL); k.box(.46, .09, .3, '#4a4644', { y: -.09 }); k.tube([[0, .18, .02], [.3, .2, .16]], .016, IRON); k.ball(.038, '#5a3018', { x: .31, y: .2, z: .165, mt: 'wood' }); }), { y: .9, z: -.04 });
  const bed = G.part((k) => { k.box(.36, .006, .26, '#f2ead2', { mt: 'paper' }); }, { y: .617, z: .02 });
  const ink = G.part((k) => { H.writing(k, .26, 1, '#141014', { rx: -Math.PI / 2, z: -.07 }); H.writing(k, .3, 4, '#2a242a', { rx: -Math.PI / 2, z: -.02 }); }, { y: .624, z: .02 });
  return { frame(n, s, dt) { const q = n % 3; const down = q === 1; to(scr.position, 'y', down ? .712 : .95, A(s, dt, 4)); to(scr.rotation, 'y', down ? -1.1 : 0, A(s, dt, 4)); ink.visible = q === 2; const out = q === 2 ? Math.min(1, s / .7) : 0, k = A(s, dt, 6); to(bed.position, 'z', .02 + out * .26, k); ink.position.z = bed.position.z; to(bed.position, 'y', .617 + out * .012, k); ink.position.y = bed.position.y + .008; bed.visible = q !== 0 || s > 1; } };
}, { at: 'back' });
H.add('setting', 'printer', [.92, .42, 1.15], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .88, .4, .62); k.group({ y: .7, z: -.13, rx: -.35 }, () => { k.box(.82, .26, .025, b, { y: -.02 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { k.box(.078, .066, .03, a, { x: -.36 + i * .09, y: j * .082, z: .006 }); k.brick(.06, .02, .032, '#8a8c90', { x: -.36 + i * .09, y: j * .082 + .008, z: .014, mt: 'iron' }); } }); k.box(.62, .03, .09, IRON, { y: .62, z: .1, mt: 'iron' }); k.box(.03, .075, .09, IRON, { x: -.31, y: .62, z: .1, mt: 'iron' }); });
  const L = []; const glyph = [[1, 0, 1], [1, 1, 0], [0, 1, 1], [1, 1, 1], [0, 1, 0], [1, 0, 0], [0, 0, 1]]; for (let i = 0; i < 7; i++) L.push(G.part((k) => { k.box(.062, .085, .05, '#a0a4a8', { r: .006, mt: 'iron' }); const g = glyph[i]; k.brick(.008, .046, .004, '#1a1410', { x: -.015, y: .02, z: .028 }); g.forEach((v, j) => { if (v) k.brick(.032, .008, .004, '#1a1410', { x: .004, y: .02 + j * .019, z: .028 }); }); }));
  return { frame(n, s, dt) { const q = n % 8; L.forEach((l, i) => { l.visible = i < q; const x = -.255 + i * .072; const u = i === q - 1 ? Math.min(1, s / .45) : 1; l.position.set(x, .65 + (1 - u) * .22 + Math.sin(u * Math.PI) * .08, .1 - (1 - u) * .2); }); } };
});

/* ---------- the pottery ---------- */
const POTS = [[[0, 0], [.1, 0], [.12, .05], [.09, .1], [0, .11]], [[0, 0], [.11, 0], [.13, .08], [.11, .17], [.09, .17], [.1, .08], [0, .04]], [[0, 0], [.08, 0], [.15, .1], [.11, .2], [.06, .26], [.085, .31], [.065, .31], [0, .2]], [[0, 0], [.07, 0], [.11, .12], [.075, .25], [.028, .33], [.03, .42], [.06, .45], [.02, .44], [0, .3]]];
H.add('throw', 'pottery', [.74, .56, 1.15], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.cyl(.035, .035, .5, IRON, { y: .02, mt: 'iron' }); k.cyl(.24, .24, .06, '#8a8276', { y: .08, seg: 28, mt: 'stone' }); for (const x of [-.3, .3]) for (const z of [-.2, .2]) k.box(.05, .52, .05, b, { x, z }); for (const z of [-.2, .2]) k.box(.66, .05, .05, a, { y: .47, z }); k.turn([[.26, .44], [.34, .52], [.36, .54], [.32, .54], [.24, .47]], '#8a6a4a', { seg: 24, mt: 'wood' }); J.pot(k, .05, .08, '#5a7a8a', { x: .3, y: .53, z: .14 }); });
  const head = G.part((k) => { k.cyl(.19, .19, .03, '#9a9088', { seg: 28, mt: 'stone' }); k.ball(.02, '#7a4a30', { x: .14, y: .035 }); }, { y: .52 });
  const P = POTS.map((pf) => G.part((k) => { k.turn(pf, '#a86a48', { seg: 24, mt: 'glaze' }); const m = pf[Math.floor(pf.length / 2)]; ring(k, m[0] * .99, .004, '#8a5236', { y: m[1], rx: Math.PI / 2 }); }, { y: .55 }));
  const slop = G.part((k) => { k.lump(.13, '#a86a48', { flat: .7, sy: .45, lump: .4, y: .02, mt: 'glaze' }); for (let i = 0; i < 5; i++) k.ball(.025, '#a86a48', { x: (k.R() - .5) * .5, y: .01, z: (k.R() - .5) * .34, sy: .4 }); }, { y: .55 });
  return { frame(n, s, dt, t) { const q = n % 5; const spin = s < 5 ? Math.max(0, 1 - s / 5) * 14 : 0; head.rotation.y += spin * dt; P.forEach((p, i) => { p.visible = q === i + 1 || (q === 0 && i === 0 && (n === 0 || s > 2.2)); if (p.visible) { p.rotation.y = head.rotation.y; const u = s < .7 && q ? s / .7 : 1; p.scale.set(1.25 - u * .25 + (spin > 4 ? Math.sin(t * 23) * .02 : 0), .5 + u * .5, 1.25 - u * .25); } }); slop.visible = q === 0 && n > 0 && s <= 2.2; slop.rotation.y = head.rotation.y; } };
});
H.add('glaze', 'pottery', [.92, .44, 1.3], (G) => {
  G.still((k, o) => { stand(k, o, .34, .34, .5); k.group({ x: .24 }, () => { k.turn([[0, 0], [.17, 0], [.19, .3], [.17, .3], [.15, .05], [0, .05]], '#8a7a68', { seg: 24, mt: 'stone' }); ring(k, .185, .009, IRON, { y: .08, rx: Math.PI / 2, mt: 'iron' }); ring(k, .192, .009, IRON, { y: .24, rx: Math.PI / 2, mt: 'iron' }); }); k.group({ x: -.22 }, () => stand(k, o, .34, .34, .5)); });
  const cols = ['#d0c4a8', '#2f6a8a', '#7a2f3a', '#3a7a4a', '#d8a020'];
  const surf = cols.slice(1).map((c) => G.part((k) => k.cyl(.165, .165, .01, c, { seg: 24, mt: 'glaze' }), { x: .24, y: .255 }));
  const pots = cols.map((c) => G.part((k) => { k.turn([[0, 0], [.07, 0], [.11, .09], [.08, .17], [.05, .2], [.065, .23], [.045, .23], [0, .15]], c, { seg: 22, mt: 'glaze' }); if (c !== cols[0]) ring(k, .106, .007, CREAM, { y: .095, rx: Math.PI / 2, mt: 'glaze' }); }, { x: -.22, y: .5 }));
  return { frame(n, s) { const q = n % 5, dip = q > 0 && s < 2; let x = -.22, y = .5; if (dip) { if (s < .6) { const u = s / .6; x = -.22 + u * .46; y = .5 + Math.sin(u * Math.PI / 2) * .2; } else if (s < 1.3) { x = .24; y = .7 - Math.sin((s - .6) / .7 * Math.PI) * .56; } else { const u = (s - 1.3) / .7; x = .24 - u * .46; y = .7 - u * u * .2; } } const shown = dip && s < .95 ? (q - 1) : q; pots.forEach((p, i) => { p.visible = i === shown; p.position.set(x, y, 0); }); surf.forEach((m, i) => { m.visible = i === (Math.max(1, q) - 1); }); } };
});

/* ---------- the smithy ---------- */
H.add('bellows', 'smithy', [1.14, .46, 1.05], (G) => {
  G.still((k) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) k.box(.17, .12, .42, ['#8a4a34', '#9a5a3c', '#7a3e2e'][(i + r) % 3], { x: .18 + i * .18, y: r * .125, mt: 'stone' }); k.box(.58, .045, .46, '#4a4644', { x: .36, y: .5, mt: 'iron' }); k.of('iron', () => ring(k, .2, .03, IRON, { x: .36, y: .56, rx: Math.PI / 2, sy: .8 })); k.tube([[.0, .4, 0], [.2, .52, 0]], .02, IRON, { mt: 'iron' }); k.box(.3, .3, .2, '#5a3a22', { x: -.3, y: 0 }); });
  const coals = ['#4a2018', '#c83a14', '#ff7a1a', '#ffd070'].map((c, i) => G.part((k) => { for (let j = 0; j < 16; j++) k.lump(.03 + k.R() * .022, j % 3 ? c : '#2a1a16', { x: (k.R() - .5) * .3, y: k.R() * .02, z: (k.R() - .5) * .2, det: 0, glow: j % 3 ? i * 1.1 : 0 }); }, { x: .36, y: .555 }));
  const flames = G.part((k) => { for (let i = 0; i < 5; i++) k.turn([[0, 0], [.035, .03], [.02, .09], [0, .18 - (i % 2) * .05]], i % 2 ? '#ff8a20' : '#ffc040', { x: -.12 + i * .06, z: (i % 3 - 1) * .04, glow: 4, seg: 8, shade: 0 }); }, { x: .36, y: .56 });
  G.still((k) => { k.slab([[-.46, -.16], [-.1, -.17], [.04, -.03], [.04, .03], [-.1, .17], [-.46, .16]], .04, '#8a5a30', { x: -.04, y: .37, rx: Math.PI / 2 }); for (const x of [-.4, -.2]) for (const z of [-.12, .12]) k.box(.04, .35, .04, '#5a3a22', { x, z }); k.of('brass', () => k.tube([[0, .39, 0], [.12, .48, 0], [.2, .54, 0]], [.035, .025, .018], BRASS)); });
  const leather = G.part((k) => { k.slab([[0, 0], [-.4, 0], [-.4, .24], [0, .02]], .24, '#4a241a', { bevel: .01, mt: 'leather' }); for (const u of [.3, .55, .8]) k.tube([[0, .02 * u, .135], [-.4, .24 * u, .135]], .009, '#a86a3a', { mt: 'leather' }); }, { x: -.04, y: .39 });
  const top = G.part((k) => { k.slab([[-.46, -.16], [-.1, -.17], [.02, -.03], [.02, .03], [-.1, .17], [-.46, .16]], .04, '#a87040', { rx: Math.PI / 2 }); k.tube([[-.44, 0, 0], [-.6, .03, 0]], .026, '#5a3018'); for (let i = 0; i < 5; i++) k.ball(.013, BRASS, { x: -.4 + i * .08, y: .025, z: .12, mt: 'brass' }); }, { x: -.04, y: .42 });
  return { frame(n, s, dt, t) { const q = n % 4, puff = s < .9 ? bump(s % .45, .45) : 0; leather.scale.y = 1 - puff * .75; top.rotation.z = -Math.atan(.6 * leather.scale.y); coals.forEach((c, i) => { c.visible = i === q; }); flames.visible = q === 3 || (q > 0 && s < 1); flames.scale.y = .5 + q * .25 + Math.sin(t * 17) * .15 + puff * .5; } };
});
H.add('horseshoe', 'smithy', [.8, .46, 1.3], (G) => {
  G.still((k) => { k.cyl(.19, .22, .42, '#6a4a2a', { seg: 14 }); ring(k, .2, .012, IRON, { y: .32, rx: Math.PI / 2, mt: 'iron' }); k.of('iron', () => { k.box(.24, .1, .22, '#3a3a3e', { y: .42 }); k.box(.12, .08, .14, '#3a3a3e', { y: .52 }); k.box(.44, .08, .22, '#5a5c62', { x: -.02, y: .6 }); k.tube([[.2, .645, 0], [.3, .65, 0], [.39, .665, 0]], [.052, .03, .008], '#5a5c62'); }); });
  const shape = [[[-.17, 0, 0], [0, 0, 0], [.17, 0, 0]], [[-.14, 0, -.03], [0, 0, .04], [.14, 0, -.03]], [[-.09, 0, -.09], [-.08, 0, .02], [0, 0, .065], [.08, 0, .02], [.09, 0, -.09]], [[-.055, 0, -.1], [-.095, 0, -.02], [-.07, 0, .06], [0, 0, .085], [.07, 0, .06], [.095, 0, -.02], [.055, 0, -.1]]];
  const bars = shape.map((P, i) => G.part((k) => { k.tube(P, .022, i === 3 ? '#8a8e94' : '#ff8a2a', { glow: i === 3 ? 0 : 1.6 - i * .4, mt: 'iron' }); if (i === 3) for (const [x, z] of [[-.075, -.03], [-.06, .045], [.06, .045], [.075, -.03]]) k.ball(.01, '#14100e', { x, y: .022, z }); }, { x: -.04, y: .702 }));
  const ham = G.part((k) => { k.tube([[0, 0, 0], [.3, .02, 0]], .022, '#8a5a30'); k.of('iron', () => k.box(.09, .17, .09, '#2e2c2c', { y: -.085 })); }, { x: .1, y: 1.0, z: .03 });
  const spark = []; for (let i = 0; i < 8; i++) spark.push(G.part((k) => k.ball(.01, '#ffe080', { glow: 4, seg: 6, rows: 4 })));
  return { frame(n, s, dt) { const q = n % 4, hit = n > 0 && s < .6; const u = hit ? (s < .2 ? s / .2 : 1 - (s - .2) / .4) : 0; ham.position.set(.02 + .05 * (1 - u), 1.02 - u * .22, .03); ham.rotation.z = (1 - u) * .7 - .05; bars.forEach((b, i) => { b.visible = i === q; }); spark.forEach((p, i) => { const v = s - .2, on = n > 0 && v > 0 && v < .5; p.visible = on; if (on) { const a = i * .8; p.position.set(-.04 + Math.cos(a) * v * .7, .72 + v * 1.1 - v * v * 3.4, Math.sin(a) * v * .4); } }); } };
});
}
