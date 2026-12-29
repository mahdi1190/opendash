{
/* What a customer may work, 4: casks, wicks, the chair, the vault, the post and the land office (the kit: 67b-city-6h-shop0.js). */
const C = V.rooms3, { BRASS, IRON, STEEL, CREAM, J } = C, H = C.shopG, { TA, stand, ring, disc, a: A, to, bump } = H;

/* ---------- the cooper ---------- */
H.add('hoops', 'cooper', [.62, .56, 1.3], (G) => {
  G.still((k) => k.box(.56, .05, .5, '#5a4632'));
  const st = []; for (let i = 0; i < 14; i++) { const g = G.part((k) => { k.tube([[0, 0, 0], [.04, .2, 0], [.048, .34, 0], [.04, .48, 0], [0, .68, 0]], .036, i % 2 ? '#a87844' : '#976a38', { seg: 6 }); }, { x: 0, y: .05 }); g.rotation.y = i / 14 * TA; g.children[0].position.x = .17; st.push(g.children[0]); }
  const hoop = [.12, .6, .25, .47].map((y) => G.part((k) => ring(k, .205 + (y > .2 && y < .5 ? .022 : 0), .017, IRON, { rx: Math.PI / 2, mt: 'iron' }), { y: y + .05 }));
  const ham = G.part((k) => { k.tube([[0, 0, 0], [.2, .04, 0]], .018, '#8a5a30'); k.box(.09, .1, .09, '#6a4a2a', { y: -.05 }); }, { x: .23, y: .86, z: .1 });
  return { frame(n, s, dt) { const q = n % 5, k = A(s, dt, 6); st.forEach((m, i) => { to(m.rotation, 'z', -[.3, .2, .1, .02, 0][q] * (1 + (i % 3) * .1), k); }); hoop.forEach((h, i) => { h.visible = i < q; h.position.y = [.17, .65, .3, .52][i] + (i === q - 1 ? Math.max(0, .35 - s) * 1.4 : 0); }); const u = q && s < .8 ? Math.abs(Math.sin(s * 12)) : .7; ham.visible = q > 0 && q < 4; ham.position.y = .8 + u * .16 - (q === 2 || q === 4 ? 0 : .1); ham.rotation.z = u * .5; } };
});
H.add('cradle', 'cooper wine', [.92, .52, .95], (G) => {
  G.still((k, o) => { const b = o.wood[1]; for (const x of [-.3, .3]) { k.slab([[-.24, 0], [.24, 0], [.24, .24], [.16, .24], [.07, .13], [-.07, .13], [-.16, .24], [-.24, .24]], .09, b, { x, ry: Math.PI / 2 }); } });
  const cask = G.part((k) => { k.turn([[0, -.36], [.2, -.36], [.245, -.18], [.26, 0], [.245, .18], [.2, .36], [0, .36]], '#9a6a36', { rz: -Math.PI / 2, seg: 24 }); for (const [x, r] of [[-.32, .212], [-.2, .242], [.2, .242], [.32, .212]]) ring(k, r, .013, IRON, { x, ry: Math.PI / 2, mt: 'iron' }, 30); for (let i = 0; i < 12; i++) { const a = i / 12 * TA; k.tube([[-.34, Math.cos(a) * .212, Math.sin(a) * .212], [0, Math.cos(a) * .262, Math.sin(a) * .262], [.34, Math.cos(a) * .212, Math.sin(a) * .212]], .003, '#5a3818'); } k.cyl(.03, .028, .04, '#e8d8a8', { y: .25, mt: 'bread' }); }, { y: .4 });
  return { frame(n, s, dt) { const turn = n * TA / 3; to(cask.rotation, 'x', turn + (s < 2.5 ? Math.sin(s * 8) * .2 * (1 - s / 2.5) : 0), s < 2.5 && s > .7 ? 1 : A(s, dt, 7)); } };
});

/* ---------- the chandler ---------- */
H.add('dipping', 'chandler', [.82, .46, 1.45], (G) => {
  G.still((k, o) => { const b = o.wood[1]; for (const x of [-.38, .38]) { k.box(.05, 1.38, .08, b, { x }); k.box(.1, .04, .36, b, { x }); } k.box(.82, .05, .06, b, { y: 1.36 }); k.turn([[0, 0], [.19, 0], [.24, .3], [.21, .3], [.18, .06], [0, .06]], '#4a4644', { sz: .65, sx: 1.25, seg: 24, mt: 'iron' }); });
  G.still((k) => k.cyl(.205, .205, .012, '#f0d890', { y: .26, sz: .65, sx: 1.25, mt: 'glaze' }));
  const rack = G.part((k) => { k.box(.56, .03, .04, '#8a5a30'); k.tube([[0, .03, 0], [0, .7, 0]], .004, '#8a7448'); }, { y: .95 });
  const cand = []; for (let i = 0; i < 5; i++) { const g = G.part((k) => { k.tube([[0, 0, 0], [0, -.1, 0]], .0035, '#d8ccaa'); k.cyl(1, .8, .26, '#f4e2a8', { y: -.36, mt: 'glaze', r: .3 }); }, { x: -.22 + i * .11 }); rack.add(g); cand.push(g); }
  return { frame(n, s, dt) { const q = n % 6, dip = q > 0 && s < 1.6; rack.position.y = dip ? 1.05 - Math.sin(s / 1.6 * Math.PI) * .42 : (q ? 1.05 : .95); cand.forEach((c, i) => { const r = .006 + q * .0065 + (i % 2) * .001; c.children[0].scale.set(r, 1, r); }); rack.rotation.y = s < 2.4 && s > 1.6 ? Math.sin((s - 1.6) * 8) * .2 : 0; } };
});
H.post('barometer', 'chandler net-loft boathouse', [.46, .14, .9], .5, (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.slab([[-.1, 0], [.1, 0], [.07, .14], [.06, .42], [.19, .52], [.22, .66], [.16, .8], [0, .87], [-.16, .8], [-.22, .66], [-.19, .52], [-.06, .42], [-.07, .14]], .04, a, { z: .02, bevel: .008 }); disc(k, .165, .025, BRASS, { y: .65, z: .04, mt: 'brass' }); disc(k, .145, .006, '#efe6cc', { y: .65, z: .065, mt: 'paper' }); for (let i = 0; i < 17; i++) { const t = -2.2 + i * .275; k.brick(.005, i % 4 ? .016 : .03, .002, '#2a1a14', { x: Math.sin(t) * .12, y: .645 + Math.cos(t) * .12, z: .072, rz: -t }); } for (const [t, c] of [[-1.5, '#34608a'], [0, '#5a8a4a'], [1.5, '#c8902a']]) k.ball(.014, c, { x: Math.sin(t) * .075, y: .65 + Math.cos(t) * .075, z: .072, sz: .3 }); k.box(.05, .24, .02, '#d8eaf0', { y: .16, z: .045, mt: 'glass' }); });
  const nd = G.part((k) => { k.slab([[-.008, -.03], [.008, -.03], [0, .125]], .004, '#1a1410', { bevel: 0 }); k.ball(.016, BRASS, { mt: 'brass' }); }, { y: .65, z: .08 });
  const merc = G.part((k) => k.box(.022, 1, .008, '#d8dce4', { mt: 'iron' }), { y: .17, z: .058 });
  const at = [0, -1.6, 1.5, -.4, 2.1, -2.3, .8]; return { frame(n, s, dt) { const v = at[n % 7]; to(nd.rotation, 'z', -v + (s < 2 ? Math.sin(s * 9) * .22 * (1 - s / 2) : 0), A(s, dt, 7)); to(merc.scale, 'y', .12 + (v + 2.3) * .04, A(s, dt, 3)); } };
});

/* ---------- the barber ---------- */
H.add('pumpchair', 'barber', [.72, .66, 1.5], (G) => {
  G.still((k) => k.of('iron', () => { k.turn([[0, 0], [.28, 0], [.27, .035], [.1, .1], [.085, .18], [0, .18]], STEEL, { seg: 24 }); }));
  const ch = G.part((k, o) => { k.of('iron', () => k.cyl(.048, .048, .34, STEEL, { y: -.3 })); k.box(.46, .11, .42, '#7a1f24', { y: .02, r: .05, mt: 'leather' }); k.box(.4, .5, .1, '#7a1f24', { y: .16, z: -.2, rx: -.12, r: .05, mt: 'leather' }); k.box(.2, .12, .09, '#7a1f24', { y: .7, z: -.27, r: .04, mt: 'leather' }); for (const x of [-.26, .26]) { k.box(.07, .045, .38, o.wood[0], { x, y: .27, mt: 'polish' }); k.of('iron', () => k.tube([[x, .08, .14], [x, .27, .14]], .016, STEEL)); } for (let i = 0; i < 6; i++) k.ball(.012, BRASS, { x: -.1 + (i % 3) * .1, y: .34 + Math.floor(i / 3) * .15, z: -.155 - Math.floor(i / 3) * .018, mt: 'brass' }); k.box(.3, .03, .16, STEEL, { y: -.04, z: .3, mt: 'iron' }); k.tube([[0, .02, .18], [0, -.03, .3]], .018, STEEL, { mt: 'iron' }); }, { y: .42 });
  const ped = G.part((k) => k.of('iron', () => { k.tube([[0, 0, 0], [.26, .02, 0]], .02, IRON); k.box(.09, .025, .09, IRON, { x: .28 }); }), { x: .07, y: .13, z: .08 });
  return { frame(n, s, dt) { const q = n % 4; to(ch.position, 'y', .42 + q * .14, A(s, dt, q ? 9 : 2.2)); to(ped.rotation, 'z', q && s < .5 ? -bump(s, .5) * .45 : .05, A(s, dt, 25)); ch.rotation.y = !q && n && s < 2 ? Math.sin(s * 2.4) * .5 * (1 - s / 2) : 0; } };
});
H.add('pole', 'barber', [.42, .42, 1.55], (G) => {
  G.still((k) => { k.of('brass', () => { k.turn([[0, 0], [.18, 0], [.16, .05], [.04, .09], [0, .09]], BRASS, { seg: 20 }); k.cyl(.025, .025, .38, BRASS, { y: .06 }); k.cyl(.1, .1, .05, BRASS, { y: .43 }); k.cyl(.1, .1, .05, BRASS, { y: 1.3 }); k.ball(.09, BRASS, { y: 1.42 }); }); });
  const post = G.part((k) => { k.cyl(.078, .078, .82, '#f2ece0', { seg: 24, mt: 'glaze' }); ['#c8342a', '#2f5a9a'].forEach((c, j) => { const L = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TA * 2.5 + j * Math.PI; L.push([Math.cos(a) * .08, i / 60 * .78 + .02, Math.sin(a) * .08]); } k.tube(L, .018, c, { seg: 6, mt: 'glaze' }); }); }, { y: .48 });
  G.light(['#fff0d0', .3, 0, 1.0, .3, 1.5]);
  return { frame(n, s, dt) { const v = [0, 2, 6, -11][n % 4]; post.rotation.y += v * dt; } };
});

/* ---------- the bank ---------- */
H.add('vault', 'bank', [.96, .5, 1.45], (G) => {
  G.still((k) => k.of('iron', () => { const c = '#3a4248'; k.box(.94, .08, .46, '#23282c'); k.box(.11, 1.18, .44, c, { x: -.41, y: .08 }); k.box(.11, 1.18, .44, c, { x: .41, y: .08 }); k.box(.94, .12, .44, c, { y: 1.26 }); k.box(.72, .08, .44, c, { y: .08 }); k.box(.72, 1.1, .03, '#141618', { y: .16, z: -.2 }); k.box(.72, .02, .36, c, { y: .68, z: -.02 }); for (const x of [-.41, .41]) for (let i = 0; i < 5; i++) k.ball(.017, STEEL, { x, y: .18 + i * .27, z: .225 }); }));
  const loot = [G.part((k) => { k.ball(.12, '#f0ece0', { sx: 1.3, y: .13, mt: 'cloth' }); k.tube([[.09, .18, 0], [.16, .28, 0], [.16, .36, 0]], [.05, .032, .032], '#f0ece0'); k.ball(.055, '#f0ece0', { x: .17, y: .38 }); k.turn([[0, 0], [.025, 0], [0, .08]], '#e89020', { x: .21, y: .37, rz: -1.57, seg: 8 }); k.ball(.01, '#101010', { x: .19, y: .405, z: .045 }); }, { y: .7, z: -.02 }),
    G.part((k) => { disc(k, .09, .035, CREAM, { y: .09, mt: 'glaze' }); for (const [x, y] of [[-.028, .11], [.028, .11], [-.028, .065], [.028, .065]]) k.ball(.012, '#4a3a28', { x, y, z: .038 }); }, { x: -.14, y: .16, z: .04 }), G.part((k) => { k.turn([[0, 0], [.07, .03], [.09, .1], [.05, .17], [0, .19]], '#d8c8a0', { seg: 14, mt: 'bread' }); k.turn([[0, 0], [.055, .02], [.03, .07], [0, .09]], '#8a3a6a', { y: .13, seg: 12 }); k.tube([[0, .2, 0], [.04, .3, 0]], .012, '#4a8a3a'); }, { x: .16, y: .16, z: .03 })];
  const door = G.part((k) => k.of('iron', () => { k.box(.72, 1.1, .06, '#5a646c', { x: .36, r: .014 }); k.box(.6, .97, .02, '#4a545c', { x: .36, y: .065, z: .035 }); for (const y of [.14, .9]) k.cyl(.028, .028, .14, STEEL, { x: .005, y, z: .03 }); }), { x: -.36, y: .16, z: .19 });
  const dial = new THREE.Group(), wheel = new THREE.Group(); { const d = G.part((k) => { disc(k, .13, .035, STEEL, { mt: 'iron' }); disc(k, .1, .012, '#1a1c20', { z: .035 }); for (let i = 0; i < 24; i++) { const a = i / 24 * TA; k.brick(.006, i % 6 ? .018 : .03, .002, '#f0f0e8', { x: -Math.sin(a) * .082, y: Math.cos(a) * .082 - .008, z: .049, rz: a }); } k.of('brass', () => disc(k, .038, .03, BRASS, { z: .047 })); }); dial.add(d); const w = G.part((k) => k.of('brass', () => { ring(k, .085, .013, BRASS, {}); for (let i = 0; i < 3; i++) k.tube([[Math.cos(i * 2.09) * -.11, Math.sin(i * 2.09) * -.11, 0], [Math.cos(i * 2.09) * .11, Math.sin(i * 2.09) * .11, 0]], .008, BRASS); })); wheel.add(w); }
  dial.position.set(.36, .72, .075); wheel.position.set(.36, .36, .09); door.add(dial); door.add(wheel); const mark = G.part((k) => k.slab([[-.018, .02], [.018, .02], [0, -.012]], .006, '#c8342a', { bevel: 0 })); door.add(mark); mark.position.set(.36, .868, .085);
  return { frame(n, s, dt) { const q = n % 5, open = q === 4, k = A(s, dt, 3); const spin = [0, -TA * 1.3, -TA * .55, -TA * 1.8, -TA * 1.8][q]; to(dial.rotation, 'z', spin, A(s, dt, 4)); to(wheel.rotation, 'z', open ? -TA : 0, k); to(door.rotation, 'y', open && s > .8 ? -2 : 0, k); loot.forEach((l) => { l.visible = open || door.rotation.y < -.05; }); } };
}, { at: 'back' });
H.add('abacus', 'bank', [.82, .4, 1.2], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .78, .38, .62); for (const x of [-.34, .34]) k.box(.04, .5, .08, b, { x, y: .62 }); for (const y of [.62, 1.1]) k.box(.72, .04, .08, b, { y }); for (let i = 0; i < 4; i++) k.tube([[-.32, .73 + i * .1, 0], [.32, .73 + i * .1, 0]], .006, STEEL, { mt: 'iron' }); });
  const B = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) B.push(G.part((k) => k.ball(.04, ['#8a2a24', '#c79a4a', '#2f4a3a', '#34508a'][r], { sx: .7, mt: 'polish' }), { x: -.27 + i * .058, y: .73 + r * .1 }));
  return { frame(n, s, dt) { const k = A(s, dt, 7); B.forEach((b, j) => { const r = Math.floor(j / 6), i = j % 6, v = n ? (n * [7, 5, 3, 2][r] + r) % 7 : 0; to(b.position, 'x', -.27 + i * .058 + (i >= 6 - v ? .25 : 0), k); }); } };
});

/* ---------- the post office (and the tram office) ---------- */
H.add('sorting', 'post tram', [.98, .44, 1.45], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; stand(k, o, .96, .42, .56); for (let i = 0; i <= 4; i++) k.box(.025, .74, .22, a, { x: -.44 + i * .22, y: .66, z: -.09 }); for (let j = 0; j <= 3; j++) k.box(.9, .025, .22, a, { y: .66 + j * .245, z: -.09 }); k.box(.9, .74, .02, b, { y: .66, z: -.2 }); for (const x of [-.44, .44]) k.box(.03, .12, .22, b, { x, y: .56, z: -.09 }); for (let i = 0; i < 12; i++) if (i % 3 !== 1) k.box(.1, .03 + (i % 4) * .02, .14, i % 2 ? '#e4d8bc' : '#c8b48a', { x: -.33 + (i % 4) * .22, y: .685 + Math.floor(i / 4) * .245, z: -.08, mt: 'paper' }); });
  const L = []; for (let i = 0; i < 12; i++) L.push(G.part((k) => { k.box(.18, .016, .13, i % 3 ? '#f8f0da' : '#a8d0f0', { mt: 'paper' }); k.box(.04, .004, .036, i % 2 ? '#c8342a' : '#2f6a4a', { x: .058, y: .016, z: -.036 }); H.writing(k, .08, 2, '#3a3030', { rx: -Math.PI / 2, y: .018 }); }, { y: .57, z: .1 }));
  return { frame(n, s, dt) { const q = n % 13; L.forEach((l, i) => { const sl = (i * 5 + 3) % 12, x = -.33 + (sl % 4) * .22, y = .745 + Math.floor(sl / 4) * .245; if (i < q) { const u = i === q - 1 ? Math.min(1, s / .5) : 1; l.visible = true; l.position.set(x * u, .58 + (y - .58) * u + Math.sin(u * Math.PI) * .15, .1 - u * .12); l.rotation.y = (1 - u) * 6; l.rotation.x = 0; } else { l.visible = i === q || (i > q && i < q + 4); l.position.set((i - q) * .004, .565 - 0 + (3 - Math.min(3, i - q)) * .011, .11); l.rotation.y = (i - q) * .13; } }); } };
}, { at: 'back' });
H.add('tube', 'post tram', [.62, .42, 1.8], (G) => {
  G.still((k, o) => { k.box(.5, .5, .36, o.wood[1]); J.panel(k, .4, .38, o.wood[0], { y: .06, z: .185 }); k.box(.56, .04, .4, o.wood[0], { y: .5 }); k.of('brass', () => { for (const y of [.54, 1.14, 1.7]) k.cyl(.11, .11, .045, BRASS, { y, seg: 20 }); for (const a of [-2.4, -.75, -1.57, .5, 2.65]) k.tube([[Math.cos(a) * .085, .56, Math.sin(a) * .085], [Math.cos(a) * .085, 1.72, Math.sin(a) * .085]], .006, BRASS); k.tube([[0, 1.73, 0], [0, 1.77, -.06], [0, 1.77, -.16]], .08, BRASS, { seg: 14 }); }); k.box(.14, .05, .01, CREAM, { x: .14, y: .4, z: .2, mt: 'paper' }); });
  const cap = G.part((k) => { k.cyl(.062, .062, .2, '#8a3a24', { mt: 'leather' }); for (const y of [0, .17]) k.cyl(.07, .07, .035, BRASS, { y, mt: 'brass' }); }, { y: .58 });
  const note = G.part((k) => { k.box(.14, .1, .006, '#f2ead2', { mt: 'paper' }); H.writing(k, .1, 2, '#2a2420', { y: .065, z: .006 }); }, { x: .16, y: .56, z: .1 });
  return { frame(n, s, dt) { const q = n % 2; let y = .58; if (n) { if (q) y = s < .9 ? .58 + Math.pow(s / .9, 2) * 1.2 : 1.9; else y = s < .7 ? 1.75 - Math.pow(s / .7, .6) * 1.17 : .58 + bump(s - .7, .25) * .05; } cap.visible = y < 1.62; cap.position.y = y; note.visible = n > 0 && q === 0 && s > .9; note.rotation.z = -.12; } };
});

/* ---------- the land office ---------- */
H.add('plan', 'land-office', [1.14, .7, 1.05], (G) => {
  G.still((k, o) => { stand(k, o, 1.12, .66, .62); k.box(.94, .008, .54, '#e4d6ae', { y: .62, mt: 'paper' }); const P = ['#a8c080', '#c8b070', '#90b0a0', '#b8a0a0', '#b0c890', '#d0c088']; P.forEach((c, i) => k.box(.27, .003, .22, c, { x: -.3 + (i % 3) * .3, y: .628, z: -.12 + Math.floor(i / 3) * .25, mt: 'paper' })); k.tube([[-.46, .635, .14], [-.2, .635, .02], [.05, .635, .06], [.22, .635, -.1], [.46, .635, -.14]], .012, '#5a88b0', { seg: 5 }); for (const x of [-.5, .5]) k.cyl(.028, .028, .56, '#d8c898', { x, y: .645, z: -.28, rx: Math.PI / 2, mt: 'paper' }); });
  const F = []; for (let i = 0; i < 6; i++) F.push(G.part((k) => { k.tube([[0, 0, 0], [0, .17, 0]], .006, STEEL, { mt: 'iron' }); k.slab([[0, 0], [.1, -.03], [0, -.06]], .004, ['#c8342a', '#2f5a9a', '#e0a020'][i % 3], { y: .17, bevel: 0 }); }, { y: .63 }));
  const spot = [[-.3, -.12], [.28, .12], [0, -.14], [-.24, .15], [.34, -.08], [.02, .16]];
  return { frame(n, s, dt, t) { const q = n % 7; F.forEach((f, i) => { f.visible = i < q; f.position.set(spot[i][0], .63 + (i === q - 1 ? Math.max(0, .3 - s) * 1.5 : 0), spot[i][1]); f.rotation.y = Math.sin(t * 1.5 + i) * .25; }); } };
});
H.add('theodolite', 'land-office', [.62, .56, 1.3], (G) => {
  G.still((k) => { for (const a of [1.57, 3.67, 5.76]) k.tube([[Math.cos(a) * .27, 0, Math.sin(a) * .24], [Math.cos(a) * .03, .86, Math.sin(a) * .03]], [.014, .024], '#a87a3a'); k.of('brass', () => k.cyl(.09, .09, .05, BRASS, { y: .86 })); });
  const head = G.part((k) => k.of('brass', () => { k.cyl(.07, .07, .04, BRASS); ring(k, .1, .008, BRASS, { y: .045, rx: Math.PI / 2 }); for (const x of [-.07, .07]) k.box(.02, .18, .05, BRASS, { x, y: .04 }); }), { y: .91 });
  const tel = G.part((k) => k.of('brass', () => { k.cyl(.042, .042, .34, '#2e3a3a', { rx: Math.PI / 2, z: -.17, mt: 'iron' }); k.cyl(.055, .055, .06, BRASS, { rx: Math.PI / 2, z: .15 }); k.cyl(.03, .03, .05, BRASS, { rx: Math.PI / 2, z: -.22 }); disc(k, .042, .004, '#8ad0e8', { z: .208, mt: 'glass' }); for (const x of [-.055, .055]) disc(k, .03, .012, BRASS, { x, z: -.006 }); }), { y: 1.09 });
  return { frame(n, s, dt) { const q = n % 5, k = A(s, dt, 2.5); const yaw = [.5, -1.1, 1.3, -.3, 0][q], pit = [0, .25, -.3, -.55, 0][q]; to(head.rotation, 'y', yaw, k); tel.rotation.y = head.rotation.y; to(tel.rotation, 'x', pit, k); } };
});
}
