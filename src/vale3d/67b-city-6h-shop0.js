{
/* ============================================================
   THE CITY'S ROOMS, 7b: WHAT A CUSTOMER MAY WORK IN A SHOP. The kit for them here, then the food and drink; what a press does is in
   src/app/94-garden-city-6h-shop*.js under the same id (all begin 'sh-').
   ============================================================ */
const C = V.rooms3, { BRASS, IRON, STEEL, CREAM, J, shade } = C, TA = Math.PI * 2;
const H = C.shopG = {
  TA,
  add(id, use, size, build, x) { C.gadget('sh-' + id, Object.assign({ size, for: use.split(' '), build }, x)); },
  /** A flat thing on a stand of its own, its foot y high: the back wall of a shop is mostly shelves, and what hung there was lost among them. */
  post(id, use, [w, d, h], y, build) { H.add(id, use, [w, Math.max(d, .34), h + y], (G) => {
    const live = build(Object.assign({}, G, { still: (fn) => G.still((k, o) => k.group({ y }, () => fn(k, o))) })), up = new THREE.Group(); up.position.y = y; for (const c of G.root.children.slice()) up.add(c); G.root.add(up);
    G.still((k, o) => { const b = o.wood[1], x = w / 2 - .07; for (const s of [-1, 1]) { k.tube([[s * x, 0, .14], [s * x * .8, y + .05, -.02]], .022, b); k.tube([[s * x, 0, -.14], [s * x * .8, y + .05, -.02]], .022, b); } k.box(w - .06, .045, .07, o.wood[0], { y: y - .04, z: -.01 }); }); return live;
  }, { at: 'back' }); },
  /** How far to go this frame towards where it should be; all the way if it changed long ago (so a room does not replay itself on the way in). */
  a: (s, dt, r) => s > 20 ? 1 : Math.min(1, dt * (r || 8)),
  to(o, p, v, a) { o[p] += (v - o[p]) * a; },
  bump: (s, d) => s < d ? Math.sin(s / d * Math.PI) : 0,
  /** A little table of its own, h high. */
  stand(k, o, w, d, h, c) { const [a, b] = o.wood; k.box(w, .045, d, c || a, { y: h - .045, r: .012, mt: 'polish' }); k.box(w - .08, .08, d - .08, b, { y: h - .125, r: .008 }); for (const x of [-1, 1]) for (const z of [-1, 1]) J.leg(k, x * (w / 2 - .06), z * (d / 2 - .06), h - .045, .026, b); k.box(w - .14, .025, .04, b, { y: h * .22, z: 0 }); },
  ring(k, r, t, c, o, n) { const L = []; for (let i = 0; i <= (n || 24); i++) { const u = i / (n || 24) * TA; L.push([Math.cos(u) * r, Math.sin(u) * r, 0]); } k.group(o || {}, () => k.tube(L, t, c, { seg: 6, mt: o && o.mt })); },
  disc(k, r, t, c, o) { k.cyl(r, r, t, c, Object.assign({ rx: Math.PI / 2, seg: 24, r: .004 }, o)); },
  /** A board with chalk or ink lines on it, standing at y. */
  writing(k, w, rows, c, o) { k.group(o, () => { for (let i = 0; i < rows; i++) { let x = -w / 2; while (x < w / 2 - .03) { const l = .025 + k.R() * .07; k.brick(Math.min(l, w / 2 - x), .012, .002, c, { x: x + l / 2, y: -i * .045, mt: 'paper', shade: 0 }); x += l + .022; } } }); },
};
const { stand, ring, disc, a: A, to, bump } = H;

/* ---------- the baker ---------- */
H.add('oven', 'bakery mill', [1.04, .5, 1.45], (G) => {
  G.still((k) => { const br = ['#8a4a34', '#9a5a3c', '#7a3e2e']; for (let r = 0; r < 10; r++) for (let i = 0; i < 6; i++) { const x = -.45 + i * .18 + (r % 2 ? .04 : -.04), y = r * .1; if (Math.abs(x) < .3 && y > .48 && y < .88) continue; k.box(.172, .095, .46, br[(i * 5 + r * 3) % 3], { x, y, r: .016, mt: 'stone' }); } k.box(.64, .42, .06, '#1a120e', { y: .48, z: -.18 }); k.box(1.06, .06, .54, '#a89a82', { y: 1.0, mt: 'stone' }); k.box(.3, .42, .3, '#8a4a34', { y: 1.06, z: -.06, mt: 'stone' }); k.box(.7, .035, .14, '#6a6058', { y: .46, z: .25, mt: 'stone' }); });
  const loaf = [['#e6d6b0', .7], ['#eadbb4', 1], ['#c8823a', 1.08], ['#241a14', 1]].map(([c, s]) => G.part((k) => { for (const x of [-.13, .13]) k.ball(.11 * s, c, { x, y: .06 * s, sy: .62, sz: .9, mt: 'bread' }); for (const x of [-.13, .13]) for (let i = -1; i <= 1; i++) k.box(.015, .006, .09, shade(c, .7), { x: x + i * .045, y: .125 * s, ry: .5, mt: 'bread' }); }, { y: .5, z: .1 }));
  const door = G.part((k) => k.of('iron', () => { k.box(.6, .4, .035, '#35302e', { x: .3, r: .02 }); k.box(.46, .28, .012, '#4a4240', { x: .3, y: .06, z: .02 }); k.ball(.028, BRASS, { x: .52, y: .2, z: .05, mt: 'brass' }); }), { x: -.3, y: .48, z: .235 });
  const fire = G.part((k) => { for (let i = 0; i < 9; i++) k.lump(.03, i % 2 ? '#ff7a2a' : '#ffb04a', { x: -.26 + i * .065, y: 0, glow: 2.4, det: 0 }); }, { y: .485, z: -.08 });
  return { frame(n, s, dt, t) { loaf.forEach((m, i) => { m.visible = n === i + 1; }); to(door.rotation, 'y', n % 2 ? -1.9 : n ? 0 : -.5, A(s, dt, 6)); fire.scale.y = 1 + Math.sin(t * 9) * .25; if (n === 3 && s < 1) loaf[2].position.y = .5 + bump(s, .4) * .06; else loaf[2].position.y = .5; } };
}, { at: 'back' });
H.add('dough', 'bakery mill', [.86, .46, 1.05], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .82, .42, .56); k.slab([[-.36, 0], [.36, 0], [.42, .17], [-.42, .17]], .34, a, { y: .58, bevel: .01 }); k.box(.78, .02, .3, '#e8dcc0', { y: .755, mt: 'paper' }); J.pot(k, .06, .1, CREAM, { x: -.33, y: .76, z: .13 }); });
  const d = G.part((k) => { k.lump(.2, '#e9d8a8', { flat: .6, lump: .12, mt: 'bread', sz: .65 }); }, { y: .78 });
  const fist = G.part((k) => { k.box(.13, .11, .14, '#f0e6d2', { r: .05, mt: 'cloth' }); k.tube([[0, .08, 0], [.08, .34, .02]], .035, '#f0e6d2', { seg: 8, mt: 'cloth' }); }, { x: .1, y: 1.2 });
  return { frame(n, s, dt) { const h = [.5, .8, 1.15, 1.6][n % 4]; to(d.scale, 'y', h, A(s, dt, 4)); to(d.scale, 'x', n % 4 ? .9 + n % 4 * .12 : 1.25, A(s, dt)); const p = !(n % 4) && s < .9 ? bump(s % .45, .45) : 0; fist.visible = !(n % 4) && s < .9; fist.position.y = 1.15 - p * .38; } };
});
H.add('hoist', 'bakery mill', [.62, .5, 1.75], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.box(.09, 1.7, .09, b, { x: -.24, z: -.1 }); k.box(.56, .08, .09, b, { x: .02, y: 1.64, z: -.1 }); k.tube([[-.22, 1.35, -.1], [.02, 1.66, -.1]], .024, b); disc(k, .075, .04, IRON, { x: .2, y: 1.6, z: -.08, mt: 'iron' }); k.box(.6, .04, .46, a, { y: 0 }); for (let i = 0; i < 12; i++) k.lump(.02, '#efe8d8', { x: (k.R() - .5) * .5, y: .045, z: (k.R() - .5) * .34, det: 0, mt: 'paper' }); });
  const sack = G.part((k) => { k.turn([[0, 0], [.13, 0], [.17, .08], [.14, .24], [.04, .32], [.07, .38], [0, .37]], '#c8b48a', { seg: 12, mt: 'cloth' }); ring(k, .045, .012, '#6a4a2a', { y: .325, rx: Math.PI / 2 }); }, { x: .14, z: .03 });
  const rope = G.part((k) => k.tube([[0, 0, 0], [0, -1, 0]], .008, '#8a7448', { seg: 6 }), { x: .14, y: 1.6, z: .03 });
  const puff = G.part((k) => { for (let i = 0; i < 26; i++) k.ball(.02 + k.R() * .035, '#f4efe2', { x: (k.R() - .5) * .5, y: k.R() * .25, z: (k.R() - .5) * .3, mt: 'paper', seg: 8, rows: 6 }); }, { x: .14, y: .05 });
  return { frame(n, s, dt) { const y = [.04, .38, .72, 1.08][n % 4]; to(sack.position, 'y', y, A(s, dt, n % 4 ? 5 : 14)); rope.scale.y = 1.6 - sack.position.y - .34; const p = !(n % 4) && s < 1.4; puff.visible = p; if (p) { puff.scale.setScalar(.4 + s); puff.position.y = .03 + s * .12; } sack.rotation.z = s < 2 ? Math.sin(s * 6) * .05 * (2 - s) : 0; } };
});
H.add('buns', 'bakery mill', [.8, .46, .95], (G) => {
  G.still((k, o) => { stand(k, o, .78, .42, .66); k.box(.68, .025, .34, IRON, { y: .66, mt: 'iron' }); });
  const B = []; for (let i = 0; i < 6; i++) B.push(G.part((k) => { k.ball(.078, i % 2 ? '#c98a3e' : '#b87a34', { y: .045, sy: .7, mt: 'bread' }); for (let j = 0; j < 2; j++) k.box(.11, .012, .018, '#f0e4c4', { y: .098, ry: j * 1.57 + .7, mt: 'glaze' }); }, { x: -.2 + (i % 3) * .2, y: .685, z: i < 3 ? -.08 : .09 }));
  return { frame(n, s) { B.forEach((b, i) => { b.visible = i >= n % 7 || (i === n % 7 - 1 && s < .5); b.position.y = .685 + (i === n % 7 - 1 ? Math.min(1, s / .5) * .5 : 0) + (n % 7 === 0 && s < .7 ? (1 - s / .7) * .3 : 0); }); } };
});

/* ---------- the café ---------- */
H.add('grinder', 'cafe', [.56, .46, 1.15], (G) => {
  G.still((k, o) => { stand(k, o, .54, .42, .66); k.box(.3, .24, .26, o.wood[0], { y: .66, mt: 'polish' }); k.box(.32, .03, .28, o.wood[1], { y: .9 }); k.of('brass', () => k.turn([[0, 0], [.11, 0], [.13, .08], [.09, .09], [0, .085]], BRASS, { y: .93 })); });
  const arm = G.part((k) => k.of('iron', () => { k.tube([[0, 0, 0], [0, .09, 0], [.19, .1, 0]], .014, IRON); k.ball(.038, '#6a2e22', { x: .19, y: .13, mt: 'polish' }); }), { y: .99 });
  const dr = G.part((k, o) => { k.box(.2, .09, .2, o.wood[1], { mt: 'polish' }); J.knob(k, 0, .045, .1, BRASS, .02); k.lump(.07, '#4a2a18', { y: .09, sy: .5, mt: 'stone' }); }, { y: .69, z: .03 });
  return { frame(n, s, dt) { arm.rotation.y += s < 1 ? dt * 9 : 0; to(dr.position, 'z', n % 4 === 3 ? .21 : .03, A(s, dt)); } };
});
H.add('urn', 'cafe', [.72, .46, 1.35], (G) => {
  G.still((k, o) => { stand(k, o, .7, .42, .62); k.of('brass', () => { k.turn([[0, 0], [.13, 0], [.14, .03], [.07, .07], [.1, .12], [.17, .24], [.17, .44], [.12, .52], [.05, .55], [.06, .58], [0, .6]], BRASS, { x: -.13, y: .62, seg: 20 }); k.tube([[.02, .82, 0], [.14, .82, .02], [.15, .77, .02]], .016, BRASS); for (const s of [-1, 1]) ring(k, .05, .012, BRASS, { x: -.13 + s * .18, y: .98 }); }); k.cyl(.075, .085, .012, CREAM, { x: .15, y: .62, z: .02, mt: 'glaze' }); });
  const tap = G.part((k) => k.of('brass', () => k.box(.02, .09, .02, '#3a2418', { y: .0, mt: 'wood' })), { x: .12, y: .83, z: .02 });
  const cup = G.part((k) => J.cup(k, '#e8e0cc', { s: 2 }), { x: .15, y: .63, z: .02 });
  const tea = G.part((k) => k.cyl(.052, .056, .012, '#6a3a1a', { mt: 'glaze' }), { x: .15, y: .65, z: .02 });
  const jet = G.part((k) => k.tube([[0, 0, 0], [0, -.1, 0]], .008, '#8a5228', { mt: 'glass' }), { x: .15, y: .77, z: .02 });
  return { frame(n, s, dt, t) { const q = n % 4; to(tea.position, 'y', .645 + q * .021, A(s, dt, 3)); tea.visible = q > 0; jet.visible = q > 0 && s < .9; tap.rotation.z = q && s < .9 ? -.8 : 0; const gone = !q && s < 1.6; cup.visible = !gone || s > 1; cup.position.x = .15 + (gone && s < 1 ? s * .1 : 0); } };
});
H.add('sugar', 'cafe', [.6, .46, 1.25], (G) => {
  G.still((k, o) => { stand(k, o, .56, .42, .64, '#b9b0a4'); J.plate(k, .15, '#e8e0cc', { y: .64 }, '#4a6a8a'); J.cup(k, '#4a6a8a', { x: .2, y: .64, z: .09, s: 1.6 }); });
  const L = []; for (let i = 0; i < 8; i++) L.push(G.part((k) => k.box(.085, .062, .085, i % 2 ? '#f6f2e8' : '#e9e2d0', { r: .008, mt: 'paper' }), { y: .66 + i * .064, x: Math.sin(i * 2.3) * .012 }));
  return { frame(n, s) { const q = n % 9, fall = !q && s < 1.2; L.forEach((c, i) => { c.visible = i < q || fall; const f = fall ? Math.min(1, s / .45) : 0; c.position.x = Math.sin(i * 2.3) * .012 + f * Math.sin(i * 4.1) * .24; c.position.y = .66 + i * .064 * (1 - f * f); c.position.z = f * Math.cos(i * 1.7) * .14; c.rotation.y = i * .2 + f * i; if (q && i === q - 1) c.position.y += Math.max(0, .25 - s) * 1.2; }); } };
});
H.add('slate', 'cafe', [.62, .4, 1.25], (G) => {
  G.still((k, o) => { const b = o.wood[1]; for (const x of [-.29, .29]) for (const z of [-1, 1]) k.tube([[x, 0, z * .17], [x, 1.18, 0]], .018, b); k.box(.64, .03, .05, b, { y: 1.17 }); });
  const bd = G.part((k, o) => { for (const [z, ry, seed] of [[.012, 0, 3], [-.012, Math.PI, 2]]) k.group({ z, ry }, () => { k.box(.54, .6, .02, '#2c3430', { y: -.3, mt: 'stone' }); H.writing(k, .3, 1, '#e8d890', { y: .2, z: .012 }); H.writing(k, .42, seed + 3, '#e4e4d8', { y: .09, z: .012 }); }); for (const x of [-.28, .28]) k.box(.03, .66, .055, o.wood[0], { x, y: -.33 }); for (const y of [-.34, .3]) k.box(.59, .035, .055, o.wood[0], { y }); }, { y: .82 });
  return { frame(n, s, dt) { to(bd.rotation, 'x', n * TA / 2 % (TA * 8), A(s, dt, 6)); } };
});

/* ---------- the inn ---------- */
H.add('register', 'inn', [.64, .46, 1.15], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .5, .38, .7); k.group({ y: .76, rx: .45 }, () => { k.box(.6, .03, .4, b); k.box(.54, .02, .34, '#5e2a22', { y: .03, mt: 'leather' }); for (const s of [-1, 1]) { k.box(.245, .028, .31, '#e6dabb', { x: s * .126, y: .048, mt: 'paper' }); H.writing(k, .18, 1, '#3a2a22', { x: s * .126, y: .08, z: -.08, rx: -Math.PI / 2 }); for (let i = 0; i < 4; i++) k.brick(.1 + k.R() * .09, .002, .009, '#3a2a22', { x: s * .126, y: .0765, z: -.04 + i * .045 }); } }); J.jar(k, .03, .06, '#1a1a2a', { x: .2, y: .7, z: -.16 }); k.tube([[.2, .74, -.16], [.3, .98, -.2]], [.004, .02], '#e8e4d8', { mt: 'paper' }); });
  const lf = G.part((k) => k.box(.245, .004, .31, '#efe4c6', { x: .126, mt: 'paper' }), { y: .845 }); lf.rotation.x = .45;
  return { frame(n, s) { lf.visible = s < .7; lf.rotation.z = Math.min(1, s / .7) * Math.PI; } };
});
H.post('keys', 'inn', [.74, .1, .58], .7, (G) => {
  G.still((k, o) => { k.box(.72, .54, .025, o.wood[1], { z: .012 }); k.box(.76, .04, .06, o.wood[0], { y: .54, z: .02 }); k.box(.6, .07, .01, '#2c2420', { y: .45, z: .028 }); H.writing(k, .4, 1, BRASS, { y: .485, z: .036 }); for (let i = 0; i < 6; i++) k.ball(.014, BRASS, { x: -.22 + (i % 3) * .22, y: i < 3 ? .38 : .18, z: .04, mt: 'brass' }); });
  const L = []; for (let i = 0; i < 6; i++) L.push(G.part((k) => k.of('brass', () => { ring(k, .028, .007, BRASS, { y: -.03 }); k.box(.014, .09, .01, BRASS, { y: -.15 }); k.box(.035, .014, .01, BRASS, { x: .018, y: -.148 }); k.box(.03, .014, .01, BRASS, { x: .016, y: -.12 }); k.box(.045, .06, .004, ['#8a2f2a', '#2f5a44', '#34608a'][i % 3], { x: -.045, y: -.11, mt: 'leather' }); }), { x: -.22 + (i % 3) * .22, y: i < 3 ? .38 : .18, z: .05 }));
  return { frame(n, s) { const q = n % 7; L.forEach((m, i) => { m.visible = i !== (q * 5) % 6 || q === 0; m.rotation.z = s < 3 ? Math.sin(s * 7 + i) * .35 * (1 - s / 3) : 0; }); } };
});
H.add('boot', 'inn', [.62, .46, .75], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.box(.56, .2, .34, a, { y: 0 }); k.box(.6, .035, .38, b, { y: .2 }); J.pot(k, .055, .05, '#1a1512', { x: .2, y: .235, z: .08 }); });
  const boot = (c, mt, gl) => G.part((k) => { k.turn([[0, 0], [.07, 0], [.062, .14], [.085, .36], [.072, .36], [0, .33]], c, { x: -.08, y: .05, mt, seg: 16 }); k.box(.2, .09, .12, c, { x: -.02, r: .04, mt }); k.box(.22, .02, .13, '#241a14', { x: -.02 }); if (gl) for (const [x, y] of [[-.12, .3], [-.06, .12], [.05, .085]]) k.ball(.013, '#fff6d8', { x, y, z: .075, glow: 2, mt: 'glaze' }); }, { x: -.05, y: .235 });
  const dull = boot('#6a5444', 'cloth'), shine = boot('#3a1c10', 'glaze', 1);
  const br = G.part((k, o) => { k.box(.13, .045, .07, o.wood[0], { r: .02 }); k.box(.11, .04, .06, '#2a1f18', { y: -.038, mt: 'straw' }); }, { x: -.02, y: .5, z: .12 });
  return { frame(n, s) { const q = n % 4; dull.visible = q < 3; shine.visible = q === 3; br.position.x = -.06 + (s < 1.1 ? Math.sin(s * 17) * .12 : .2); br.position.y = s < 1.1 ? .37 : .28; br.position.z = s < 1.1 ? .11 : .1; } };
});
H.add('candles', 'inn', [.82, .4, 1.05], (G) => {
  G.still((k, o) => { stand(k, o, .78, .36, .68); for (let i = 0; i < 4; i++) k.of('brass', () => { k.turn([[0, 0], [.07, 0], [.075, .015], [.02, .025], [.016, .07], [.03, .085], [0, .085]], BRASS, { x: -.27 + i * .18, y: .68 }); ring(k, .03, .006, BRASS, { x: -.19 + i * .18, y: .7 }); }); for (let i = 0; i < 4; i++) k.cyl(.019, .017, .15, '#e4d6b0', { x: -.27 + i * .18, y: .76, mt: 'glaze' }); });
  const F = []; for (let i = 0; i < 4; i++) F.push(G.part((k) => k.turn([[0, 0], [.018, .018], [.022, .036], [.01, .075], [0, .105]], '#ffd27a', { seg: 8, glow: 5, shade: 0, mt: 'paint' }), { x: -.27 + i * .18, y: .915 }));
  G.light(['#ffb45a', .7, 0, 1.0, .25, 2]);
  return { frame(n, s, dt, t) { F.forEach((f, i) => { f.visible = i < n % 5; f.scale.set(1, 1 + Math.sin(t * 11 + i * 3) * .12, 1); }); } };
});

/* ---------- the tavern ---------- */
H.add('pump', 'tavern dance bowling', [.74, .46, 1.35], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.box(.7, .66, .4, b); for (const x of [-.17, .17]) J.panel(k, .3, .5, a, { x, y: .08, z: .205 }); k.box(.76, .05, .46, a, { y: .66, mt: 'polish' }); k.of('brass', () => { k.cyl(.05, .06, .15, BRASS, { x: -.16, y: .71, z: -.05 }); k.tube([[-.16, .83, -.05], [.05, .99, .02], [.07, .93, .05]], .016, BRASS); k.box(.24, .012, .16, BRASS, { x: .08, y: .71, z: .06 }); }); });
  const h = G.part((k) => { k.of('brass', () => k.cyl(.018, .018, .08, BRASS)); k.turn([[0, 0], [.022, .01], [.036, .12], [.03, .24], [.04, .26], [0, .29]], '#2e2018', { y: .07, mt: 'polish' }); ring(k, .03, .009, CREAM, { y: .2, rx: Math.PI / 2 }); }, { x: -.16, y: .85, z: -.05 });
  const beer = G.part((k) => k.cyl(.05, .055, .18, '#a8621c', { mt: 'glaze' }), { x: .07, y: .725, z: .06 });
  const foam = G.part((k) => k.lump(.055, '#f4ead0', { sy: .45, lump: .15, mt: 'paper' }), { x: .07, z: .06, y: .8 });
  const glass = G.part((k) => { ring(k, .058, .007, '#cfe0e4', { y: .2, rx: Math.PI / 2 }); ring(k, .05, .007, '#cfe0e4', { y: .005, rx: Math.PI / 2 }); for (let i = 0; i < 5; i++) k.tube([[Math.cos(i * 1.26 + .3) * .056, 0, Math.sin(i * 1.26 + .3) * .056], [Math.cos(i * 1.26 + .3) * .06, .2, Math.sin(i * 1.26 + .3) * .06]], .0035, '#cfe0e4', { mt: 'glass' }); ring(k, .045, .011, '#cfe0e4', { x: .075, y: .1 }, 14); }, { x: .07, y: .72, z: .06 });
  return { frame(n, s, dt) { const q = n % 4, f = q * .31; to(beer.scale, 'y', Math.max(.02, f), A(s, dt, 3)); beer.visible = q > 0; foam.visible = q > 0; foam.position.y = .73 + .18 * beer.scale.y; h.rotation.x = q && s < .8 ? bump(s, .8) * .8 : 0; glass.position.y = .72 + (!q && s < 1.4 ? bump(s, 1.4) * .22 : 0); glass.rotation.z = !q && s < 1.4 ? bump(s, 1.4) * 1.1 : 0; } };
});
H.add('shove', 'tavern dance bowling', [.72, .6, .8], (G) => {
  G.still((k, o) => { stand(k, o, .66, .54, .6); k.box(.56, .035, .56, '#8a6236', { y: .6, mt: 'polish' }); for (let i = 0; i < 7; i++) k.brick(.54, .002, .008, '#e4d8b8', { y: .636, z: -.24 + i * .065 }); for (const x of [-.3, .3]) k.box(.035, .06, .58, o.wood[1], { x, y: .6 }); });
  const coins = [0, 1, 2].map(() => G.part((k) => k.of('brass', () => { k.cyl(.056, .056, .024, '#f0b060', { seg: 18 }); ring(k, .037, .006, '#ffe0a0', { y: .026, rx: Math.PI / 2 }, 14); }), { y: .637, z: .3 }));
  const spot = (n, i) => [-.18 + ((n * 37 + i * 61) % 37) / 100, -.22 + ((n * 23 + i * 41) % 33) / 100];
  return { frame(n, s, dt) { const q = n % 4; coins.forEach((c, i) => { c.visible = i < q; if (i >= q) { c.position.z = .28; c.position.x = 0; return; } const [x, z] = spot(Math.floor(n / 4), i); const a = A(s, dt, 5); to(c.position, 'x', x, a); to(c.position, 'z', z, a); }); } };
});
H.post('darts', 'tavern dance bowling', [.72, .14, .66], .62, (G) => {
  G.still((k, o) => { k.box(.7, .64, .02, o.wood[1], { z: .01 }); disc(k, .28, .03, '#1d1a18', { y: .32, z: .02 }); for (let i = 0; i < 20; i++) { const a = i / 20 * TA; for (const [r, w, c] of [[.22, .062, i % 2 ? '#e4d8b4' : '#1d1a18'], [.13, .036, i % 2 ? '#e4d8b4' : '#1d1a18'], [.245, .068, i % 2 ? '#8a2f2a' : '#2f5a40'], [.165, .048, i % 2 ? '#8a2f2a' : '#2f5a40']]) k.box(w, r > .2 && r < .23 || r < .14 ? .07 : .024, .006, c, { x: -Math.sin(a) * r * .9, y: .32 + Math.cos(a) * r * .9, z: .053, rz: a, mt: 'cloth' }); } disc(k, .032, .012, '#2f5a40', { y: .32, z: .05 }); disc(k, .015, .016, '#a8332a', { y: .32, z: .052 }); ring(k, .27, .007, STEEL, { y: .32, z: .056 }, 32); });
  const D = [0, 1, 2].map((i) => G.part((k) => { k.tube([[0, 0, 0], [0, 0, .06]], .007, STEEL); k.tube([[0, 0, .06], [0, 0, .12]], .018, BRASS); for (const r of [0, 1.57]) k.box(.095, .006, .07, ['#d8a020', '#3a70b0', '#b03a30'][i], { z: .12, rz: r }); }, { y: .32, z: .05 }));
  return { frame(n, s) { const q = n % 4; D.forEach((d, i) => { d.visible = i < q; if (i >= q) return; const r = Math.floor(n / 4) * 7 + i * 13, a = r * 2.4, rr = (r % 5) * .045; const f = i === q - 1 ? Math.min(1, s / .25) : 1; d.position.set(Math.cos(a) * rr * f, .32 + Math.sin(a) * rr * f + (1 - f) * .1, .06 + (1 - f) * .4); }); } };
});
H.add('skittles', 'tavern dance bowling', [.74, .56, 1.3], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .7, .5, .56); for (const x of [-.34, .34]) k.box(.025, .07, .5, b, { x, y: .56 }); k.cyl(.016, .016, .68, b, { x: -.3, y: .56, z: -.2 }); k.tube([[-.3, 1.22, -.2], [0, 1.24, -.02]], .012, b); });
  const P = []; for (const [x, z] of [[0, -.14], [-.1, -.04], [.1, -.04], [-.18, .06], [0, .06], [.18, .06]]) P.push(G.part((k) => { k.turn([[0, 0], [.028, 0], [.038, .045], [.014, .1], [.024, .135], [0, .16]], '#e6d4ac', { mt: 'polish' }); ring(k, .017, .006, '#8a2f2a', { y: .095, rx: Math.PI / 2 }, 12); }, { x, y: .56, z }));
  const sw = G.part((k) => { k.tube([[0, 0, 0], [0, -.55, 0]], .004, '#d8ccaa'); k.ball(.045, '#5a2e1c', { y: -.58, mt: 'polish' }); }, { y: 1.24, z: -.02 });
  return { frame(n, s, dt) { const q = n % 3; sw.rotation.x = s < 1.2 ? Math.cos(s * 5) * .5 * (1 - s / 1.2) - .02 : -.42; sw.rotation.z = s < 1.2 ? Math.sin(s * 5) * .5 * (1 - s / 1.2) : .5; P.forEach((p, i) => { const down = q === 1 ? [0, 1, 4].includes(i) : q === 2; const d = down && s > .2; to(p.rotation, 'x', d ? -1.5 : 0, A(s, dt, 12)); to(p.rotation, 'z', d ? (i % 3 - 1) * .7 : 0, A(s, dt, 12)); }); } };
});

/* ---------- the grocer ---------- */
H.add('till', 'grocer farm', [.66, .48, 1.35], (G) => {
  G.still((k, o) => { stand(k, o, .64, .44, .66); k.of('brass', () => { k.box(.44, .1, .34, '#a87e34', { y: .66 }); k.slab([[-.21, 0], [.21, 0], [.21, .2], [.12, .27], [-.12, .27], [-.21, .2]], .2, BRASS, { y: .76, z: -.05, bevel: .015 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.cyl(.019, .019, .02, CREAM, { x: -.13 + i * .065, y: .79 + r * .048, z: .07 - r * .008, rx: 1.2, mt: 'glaze' }); k.box(.3, .11, .1, '#7a5a28', { y: 1.03, z: -.07 }); }); k.box(.25, .08, .012, '#1a1410', { y: 1.045, z: -.014 }); });
  const dr = G.part((k) => { k.box(.38, .065, .26, '#6a4a22', { mt: 'brass' }); for (let i = 0; i < 4; i++) k.cyl(.028, .028, .03, i % 2 ? '#c8963a' : '#b4703a', { x: -.12 + i * .08, y: .05, z: .06, mt: 'brass' }); J.knob(k, 0, .03, .135, BRASS, .02); }, { y: .675, z: .02 });
  const flag = [0, 1, 2].map((i) => G.part((k) => { k.box(.1, .07, .006, CREAM, { mt: 'paper' }); for (let j = 0; j <= i; j++) k.brick(.012, .045, .002, '#2a1a14', { x: (j - i / 2) * .026, y: .012, z: .005 }); }, { x: (i - 1) * .07, y: 1.0, z: -.005 }));
  return { frame(n, s, dt) { const q = n % 4; to(dr.position, 'z', q ? .19 : .02, A(s, dt, 12)); flag.forEach((f, i) => { f.visible = q === i + 1; f.position.y = 1.05 + bump(s, .25) * .05; }); } };
});
H.add('apples', 'grocer farm', [.66, .56, 1.05], (G) => {
  G.still((k, o) => { stand(k, o, .62, .52, .5); for (const x of [-.26, .26]) k.box(.03, .07, .44, o.wood[1], { x, y: .5 }); for (const z of [-.22, .22]) k.box(.55, .07, .03, o.wood[1], { y: .5, z }); });
  const P = []; for (const [y, n, m] of [[0, 4, 3], [1, 3, 2], [2, 2, 1], [3, 1, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < (y === 3 ? 1 : m); j++) P.push([(i - (n - 1) / 2) * .115, .55 + y * .09, (j - (m - 1) / 2) * .115]);
  const A0 = P.map((p, i) => G.part((k) => { k.ball(.062, ['#a8342a', '#b8503a', '#8a9a3a'][(i * 7) % 3], { sy: .9, mt: 'glaze' }); k.tube([[0, .05, 0], [.012, .08, 0]], .005, '#4a3018'); }, { x: p[0], y: p[1], z: p[2] }));
  return { frame(n, s, dt) { const q = n % 4, fall = q === 3; A0.forEach((a, i) => { const [x, y, z] = P[i], r = P.length - 1 - i, k = A(s, dt, 9), f = fall && y > .56; a.visible = q === 0 || fall || r >= q * 1; to(a.position, 'x', f ? x * 2 + Math.sin(i * 9) * .16 : x, k); to(a.position, 'y', f ? .555 - (Math.abs(Math.sin(i * 9)) > .9 ? .49 : 0) : y, k); to(a.position, 'z', f ? z + Math.cos(i * 5) * .14 : z, k); if (q && !fall && r === q - 1 && s < .6) { a.visible = true; a.position.y = y + s; } }); } };
});
H.add('steelyard', 'grocer farm', [.86, .42, 1.55], (G) => {
  G.still((k, o) => { const b = o.wood[1]; k.box(.34, .06, .34, b, { x: -.26 }); k.cyl(.035, .03, 1.44, b, { x: -.26, y: .04 }); k.tube([[-.26, 1.46, 0], [.04, 1.46, 0]], .022, b); k.tube([[-.26, 1.2, 0], [-.06, 1.45, 0]], .016, b); k.tube([[0, 1.46, 0], [0, 1.34, 0]], .006, IRON); });
  const beam = G.part((k) => k.of('iron', () => { k.box(.5, .022, .022, IRON, { x: .11 }); for (let i = 0; i < 9; i++) k.brick(.006, .018, .024, BRASS, { x: .02 + i * .038, y: .014, mt: 'brass' }); k.tube([[-.12, 0, 0], [-.12, -.3, 0]], .005, IRON); }), { y: 1.33 });
  const bask = G.part((k) => { for (const s of [-1, 1]) k.tube([[s * .13, -.2, 0], [0, 0, 0]], .004, IRON); k.turn([[0, -.3], [.1, -.29], [.15, -.19], [.13, -.19], [0, -.27]], '#9a7a4a', { seg: 14, mt: 'straw' }); }, { x: -.12, y: 1.03 });
  const tat = [0, 1, 2].map((i) => G.part((k) => k.lump(.058, '#b09060', { sy: .75, mt: 'stone', lump: .2 }), { x: -.17 + i * .055, y: .8 + (i === 2 ? .04 : 0), z: i === 1 ? .04 : -.02 }));
  const wt = G.part((k) => k.of('brass', () => { k.tube([[0, 0, 0], [0, -.07, 0]], .004, IRON); k.turn([[0, 0], [.04, 0], [.045, .06], [.015, .08], [0, .08]], BRASS, { y: -.15 }); }), { x: .08 });
  return { frame(n, s, dt) { const q = n % 4, k = A(s, dt, 4); tat.forEach((m, i) => { m.visible = i < q; }); const tip = q && s < 1.3 ? .22 * Math.cos(s * 7) * (1 - s / 1.3) : 0; to(beam.rotation, 'z', tip, k); to(wt.position, 'x', .06 + q * .09, k); bask.position.y = 1.03 - Math.sin(beam.rotation.z) * .12; tat.forEach((m, i) => { m.position.y = bask.position.y - .23 + (i === 2 ? .045 : 0); }); } };
});
H.add('grabber', 'grocer farm', [.8, .3, 1.7], (G) => {
  G.still((k, o) => { const b = o.wood[1]; for (const y of [1.2, 1.5]) k.box(.76, .035, .24, b, { y, z: -.03 }); for (const x of [-.37, .37]) k.box(.035, 1.66, .24, b, { x, z: -.03 }); k.box(.72, 1.66, .02, o.wood[0], { z: -.14 }); for (let i = 0; i < 4; i++) k.cyl(.055, .055, .14, ['#8a2f2a', '#34608a', '#c8a040', '#2f5a44'][i], { x: -.25 + i * .165, y: 1.535, mt: 'paint' }); for (let i = 0; i < 3; i++) J.jar(k, .06, .17, ['#c8a860', '#9a4a2a', '#d8ccaa'][i], { x: -.22 + i * .22, y: 1.235 }); J.drawer(k, .6, .2, o.wood[1], { y: .5, z: .1 }); k.box(.72, .5, .2, b, { z: -.02 }); });
  const can = G.part((k) => { k.cyl(.065, .065, .15, '#c0b8a8', { mt: 'iron' }); k.cyl(.067, .067, .08, '#b03a30', { y: .035, mt: 'paper' }); }, { x: .24, y: 1.235, z: .02 });
  const pole = G.part((k) => { k.tube([[0, 0, 0], [0, .72, 0]], .016, '#a87a44'); for (const s of [-1, 1]) k.tube([[0, .72, 0], [s * .08, .8, 0], [s * .075, .9, 0]], .008, IRON, { mt: 'iron' }); }, { x: .24, y: .42, z: .1 });
  return { frame(n, s, dt) { const q = n % 3, k = A(s, dt, 5); to(pole.position, 'y', q === 1 ? .48 : .22, k); to(pole.position, 'x', q ? .24 : .3, k); to(can.position, 'y', q === 2 ? .72 : 1.235, k); to(can.position, 'z', q === 2 ? .16 : .02, k); can.rotation.z = q === 2 && s < 1.2 ? Math.sin(s * 14) * .2 * (1.2 - s) : 0; if (q === 2) to(pole.position, 'y', .02, k); } };
}, { at: 'back' });
}
