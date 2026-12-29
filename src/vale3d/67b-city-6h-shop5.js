{
/* What a customer may work, 6: the watch house, the ward, the school, the library and the gallery. */
const C = V.rooms3, { BRASS, IRON, STEEL, CREAM, J } = C, H = C.shopG, { TA, stand, ring, disc, a: A, to, bump } = H;

/* ---------- the watch ---------- */
H.add('lostdrawer', 'police', [.8, .46, 1.05], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; k.box(.78, .7, .42, b); k.box(.82, .045, .46, a, { y: .7, mt: 'polish' }); J.drawer(k, .66, .2, a, { y: .1, z: .22 }); k.box(.3, .06, .006, CREAM, { y: .63, z: .216, mt: 'paper' }); H.writing(k, .24, 1, '#2a2018', { y: .66, z: .221 }); J.sheets(k, 3, { x: -.2, y: .745 }); J.candle(k, .12, { x: .26, y: .745 }); });
  const dr = G.part((k, o) => { k.box(.64, .018, .34, o.wood[1], { y: -.1 }); for (const x of [-.32, .32]) k.box(.018, .14, .34, o.wood[1], { x, y: -.1 }); k.box(.68, .24, .03, o.wood[0], { y: -.12, z: .18, mt: 'polish' }); J.pull(k, 0, .02, .197); }, { y: .5, z: .04 });
  const items = [(k) => { k.tube([[0, 0, 0], [0, .24, 0]], .009, '#8a5a30'); k.turn([[0, .06], [.035, .08], [.03, .16], [0, .2]], '#2f4a6a', { mt: 'cloth' }); k.tube([[0, .24, 0], [.04, .28, 0], [.07, .24, 0]], .011, '#3a2418'); },
    (k) => { for (const [x, c] of [[-.06, '#c8342a'], [.07, '#c8342a']]) { k.box(.07, .09, .05, c, { x, y: .06, r: .03, mt: 'cloth' }); k.ball(.022, c, { x: x + .04, y: .09, mt: 'cloth' }); k.box(.072, .03, .052, '#e8e0d0', { x, y: .04, mt: 'cloth' }); } },
    (k) => { k.ball(.085, '#e0d4c0', { y: .08, sy: .9, mt: 'glaze' }); for (const x of [-.03, .03]) k.ball(.02, '#1a1410', { x, y: .1, z: .072 }); k.box(.08, .045, .06, '#e0d4c0', { y: -.0, z: .04 }); ring(k, .09, .007, '#e8c030', { y: .165, rx: Math.PI / 2 }); },
    (k) => { k.ball(.07, '#c8a878', { y: .08, mt: 'cloth' }); k.ball(.055, '#c8a878', { y: .18, mt: 'cloth' }); for (const x of [-.045, .045]) { k.ball(.022, '#c8a878', { x, y: .23, mt: 'cloth' }); k.ball(.028, '#c8a878', { x: x * 1.6, y: .06, z: .03, mt: 'cloth' }); k.ball(.008, '#101010', { x: x * .5, y: .19, z: .052 }); } k.ball(.012, '#2a1810', { y: .17, z: .056 }); }].map((fn) => G.part(fn, { x: 0, y: .55, z: .14 }));
  return { frame(n, s, dt) { const q = n % 2, which = Math.floor(n / 2) % 4, k = A(s, dt, 8); to(dr.position, 'z', q ? .26 : .04, k); items.forEach((m, i) => { m.visible = q === 1 && i === which; m.position.z = dr.position.z + .03; m.position.y = .46 + Math.min(1, s / .5) * .13; m.rotation.y = .3; }); } };
});
H.add('inkpad', 'police', [.72, .44, 1.3], (G) => {
  G.still((k, o) => { stand(k, o, .68, .4, .66); k.box(.18, .035, .14, IRON, { x: -.2, y: .66, z: .06, mt: 'iron' }); k.box(.15, .008, .11, '#1a1430', { x: -.2, y: .694, z: .06, mt: 'velvet' }); k.box(.04, .46, .04, o.wood[1], { x: .27, y: .66, z: -.14 }); });
  const stamp = G.part((k) => { k.box(.08, .03, .06, '#2a1a12'); k.cyl(.018, .03, .09, '#6a3a20', { y: .03, mt: 'polish' }); k.ball(.034, '#6a3a20', { y: .135, mt: 'polish' }); }, { x: -.2, y: .71, z: .06 });
  const card = G.part((k) => { k.box(.34, .4, .012, '#efe6cc', { mt: 'paper' }); H.writing(k, .24, 2, '#2a2420', { y: .36, z: .008 }); }, { x: .1, y: .72, z: -.14 });
  const prints = [0, 1, 2, 3].map((i) => G.part((k) => { for (let r = 1; r <= 4; r++) { const L = []; for (let j = 0; j <= 16; j++) { const a = j / 16 * TA * (r % 2 ? .92 : 1) + r; L.push([Math.cos(a) * r * .0085, Math.sin(a) * r * .012, 0]); } k.tube(L, .0022, '#1a1430', { seg: 4 }); } }, { x: .02 + (i % 2) * .15, y: .96 - Math.floor(i / 2) * .15, z: -.129 }));
  return { frame(n, s) { const q = n % 5; prints.forEach((p, i) => { p.visible = i < q && (i < q - 1 || s > .55); }); const go = n > 0 && q > 0 && s < .8; const u = go ? Math.sin(Math.min(1, s / .8) * Math.PI) : 0; stamp.position.set(-.2 + u * (.22 + ((q - 1) % 2) * .15), .71 + u * (.24 - Math.floor((q - 1) / 2) * .15), .06 - u * .15); stamp.rotation.x = -u * 1.5; } };
});

/* ---------- the ward (and the baths) ---------- */
H.add('xray', 'hospital baths', [.82, .42, 1.55], (G) => {
  G.still((k) => k.of('iron', () => { for (const x of [-.34, .34]) { k.tube([[x, .03, 0], [x, .8, 0]], .018, STEEL); k.tube([[x, .04, -.19], [x, .04, .19]], .016, STEEL); } k.box(.76, .72, .09, '#c8ccc8', { y: .76, mt: 'glaze' }); k.box(.66, .62, .006, '#1a2830', { y: .81, z: .047 }); k.box(.04, .06, .02, '#a82a2a', { x: .32, y: .775, z: .046 }); }));
  const lit = G.part((k) => k.box(.66, .62, .004, '#4a88a8', { glow: .8, mt: 'paint', shade: 0 }), { y: .81, z: .052 });
  const bone = '#eefaff', G1 = { glow: 1.6, shade: 0 };
  const hand = (k) => { for (let i = 0; i < 5; i++) { const x = -.12 + i * .06, a = (i - 2) * .14; k.tube([[x * .4, .16, 0], [x, .34, 0]], .011, bone, G1); k.tube([[x + a * .02, .365, 0], [x + a * .14, .5 - Math.abs(i - 2) * .025, 0]], .009, bone, G1); } k.ball(.06, bone, Object.assign({ y: .12, sz: .1 }, G1)); ring(k, .03, .006, '#ffe080', { x: .085, y: .41, rx: 1.2, glow: 2.5 }); };
  const fishin = (k) => { k.tube([[-.2, .3, 0], [.18, .3, 0]], .012, bone, G1); for (let i = 0; i < 6; i++) { const x = -.13 + i * .055, l = .14 - Math.abs(i - 2.5) * .022; k.tube([[x - .02, .3 + l, 0], [x, .3, 0], [x - .02, .3 - l, 0]], .006, bone, G1); } ring(k, .06, .009, bone, { x: .2, y: .3, glow: 1.6 }); k.ball(.012, bone, Object.assign({ x: .21, y: .32 }, G1)); k.tube([[-.2, .3, 0], [-.27, .38, 0]], .007, bone, G1); k.tube([[-.2, .3, 0], [-.27, .22, 0]], .007, bone, G1); };
  const spoon = (k) => { for (let i = 0; i < 6; i++) { ring(k, .15 - Math.abs(i - 2) * .012, .008, bone, { y: .44 - i * .065, sy: .28, glow: 1.2 }); } k.tube([[0, .06, 0], [0, .52, 0]], .012, bone, G1); k.tube([[.0, .16, .01], [.06, .34, .01]], .009, '#ffe080', { glow: 2.5 }); k.ball(.035, '#ffe080', { x: .07, y: .37, z: .01, sy: 1.4, sz: .15, glow: 2.5 }); };
  const imgs = [hand, fishin, spoon].map((fn) => G.part(fn, { y: .84, z: .062 }));
  G.light(['#9ad8ff', .35, 0, 1.15, .35, 1.6]);
  return { frame(n, s, dt, t) { const q = n % 4; const on = q > 0 && !(s < .5 && Math.sin(s * 50) < 0); lit.visible = on; imgs.forEach((m, i) => { m.visible = on && q === i + 1; }); } };
});
H.post('eyechart', 'hospital', [.62, .14, .86], .55, (G) => {
  G.still((k, o) => { k.box(.46, .82, .02, '#f4f0e4', { x: -.05, z: .012, mt: 'paper' }); for (const y of [-.01, .81]) k.tube([[-.3, y, .02], [.2, y, .02]], .016, o.wood[1]); let y = .68; for (const [n, z] of [[1, .12], [2, .08], [3, .058], [4, .042], [5, .03]]) { for (let i = 0; i < n; i++) { const x = -.05 + (i - (n - 1) / 2) * (z + .028), r = (i * 3 + n) % 4; k.group({ x, y: y - z / 2, z: .024, rz: r * Math.PI / 2 }, () => { k.brick(z / 5, z, .003, '#141414', { x: -z * .4, y: -z / 2 }); for (const yy of [-.5, -.1, .3]) k.brick(z, z / 5, .003, '#141414', { y: yy * z }); }); } y -= z + .045; } });
  const pt = G.part((k) => { k.tube([[0, 0, 0], [.3, -.16, 0]], .009, '#8a5a30'); k.ball(.022, '#c8342a'); }, { z: .045 });
  const ys = [.62, .495, .38, .285, .2]; return { frame(n, s, dt) { const i = n ? (n - 1) % 5 : 0; to(pt.position, 'y', ys[i], A(s, dt, 9)); to(pt.position, 'x', n ? .06 + i * .012 + (n % 3) * .02 : .2, A(s, dt, 9)); pt.position.z = .045 + bump(s, .3) * .03; } };
});

/* ---------- the school (and the chapel) ---------- */
H.add('handbell', 'school chapel', [.56, .4, 1.65], (G) => {
  G.still((k, o) => { const b = o.wood[1]; k.box(.34, .05, .34, b, { x: -.18 }); k.box(.07, 1.55, .07, b, { x: -.18 }); k.tube([[-.18, 1.53, 0], [.12, 1.53, 0]], .024, b); k.tube([[-.18, 1.3, 0], [.0, 1.52, 0]], .018, b); });
  const bell = G.part((k) => { k.of('brass', () => { k.turn([[0, -.05], [.03, -.04], [.09, -.1], [.11, -.24], [.16, -.3], [.145, -.3], [.095, -.245], [.075, -.12], [0, -.07]], BRASS, { seg: 24 }); ring(k, .028, .009, BRASS, { y: -.025 }); }); k.tube([[0, -.1, 0], [0, -.33, 0]], .006, IRON); k.ball(.028, IRON, { y: -.34, mt: 'iron' }); k.tube([[.07, -.08, 0], [.13, -.5, 0], [.12, -.72, 0]], .009, '#a8342a', { mt: 'cloth' }); k.ball(.025, '#a8342a', { x: .12, y: -.74, mt: 'cloth' }); }, { x: .1, y: 1.52 });
  return { frame(n, s) { bell.rotation.z = s < 2.6 ? Math.sin(s * 9) * .55 * (1 - s / 2.6) : 0; } };
});
H.add('blackboard', 'school chapel', [1.1, .4, 1.5], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; for (const x of [-.5, .5]) { k.tube([[x, 0, .16], [x, 1.45, -.04]], .022, b); k.tube([[x, 0, -.18], [x, 1.45, -.04]], .022, b); } k.box(1.02, .74, .035, '#1f3a30', { y: .62, z: .03, mt: 'stone' }); for (const y of [.58, 1.36]) k.box(1.08, .045, .07, a, { y, z: .03 }); for (const x of [-.53, .53]) k.box(.045, .8, .06, a, { x, y: .58, z: .03 }); k.box(.6, .02, .09, b, { y: .575, z: .08 }); for (let i = 0; i < 3; i++) k.cyl(.01, .01, .07, ['#f4f4ec', '#e8c860', '#e89090'][i], { x: -.18 + i * .12, y: .605, z: .09, rz: 1.57 }); });
  const W = '#e8ece4', ch = (k, P, r) => k.tube(P.map(p => [p[0], p[1], 0]), r || .0065, W, { seg: 5, glow: .15, shade: 0 });
  const L = [(k) => { for (const [x, p] of [[-.4, [[0, 0], [.03, .1], [.06, 0]]], [-.28, [[0, .1], [0, 0], [.05, .03], [0, .06], [.05, .08], [0, .1]]], [-.16, [[.06, .09], [0, .08], [0, .01], [.06, 0]]]]) ch(k, p.map(q => [q[0] + x, q[1] + 1.18])); ch(k, [[-.41, 1.13], [-.08, 1.14]]); },
    (k) => { for (let i = 0; i < 4; i++) ch(k, [[-.4 + i * .045, .98], [-.39 + i * .045, 1.08]]); ch(k, [[-.43, .99], [-.23, 1.07]]); ch(k, [[-.16, 1.03], [-.08, 1.03]]); ch(k, [[-.12, .99], [-.12, 1.07]]); ch(k, [[-.02, 1.08], [.04, 1.08], [-.01, .98]]); },
    (k) => { const P = []; for (let i = 0; i <= 20; i++) P.push([.28 + Math.cos(i / 20 * TA) * .14, 1.08 + Math.sin(i / 20 * TA) * .12]); ch(k, P); for (const x of [.23, .33]) ch(k, [[x, 1.11], [x + .012, 1.12]], .014); ch(k, [[.21, 1.04], [.28, 1.0], [.35, 1.04]]); },
    (k) => { for (let r = 0; r < 3; r++) { let x = -.4; while (x < .34) { const w = .04 + k.R() * .09; ch(k, [[x, .86 - r * .07], [x + w * .5, .875 - r * .07], [x + w, .86 - r * .07]], .0055); x += w + .035; } } }].map((fn) => G.part(fn, { z: .06 }));
  const rub = G.part((k) => { k.box(.12, .06, .04, '#8a5a30'); k.box(.11, .05, .02, '#4a4a44', { y: .005, z: -.026, mt: 'velvet' }); }, { x: .3, y: .6, z: .09 });
  return { frame(n, s) { const q = n % 5; L.forEach((m, i) => { m.visible = i < q; m.scale.x = i === q - 1 ? Math.min(1, s / .9) : 1; m.position.x = i === q - 1 ? -.45 * (1 - m.scale.x) : 0; }); const wipe = q === 0 && n > 0 && s < 1.1; rub.position.set(wipe ? Math.sin(s * 9) * .4 : .3, wipe ? 1.2 - s * .42 : .6, .09); } };
}, { at: 'back' });

/* ---------- the library (and the museum) ---------- */
H.add('worldglobe', 'library museum school', [.66, .6, 1.4], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; for (const q of [0, 2.1, 4.2]) { k.tube([[Math.cos(q + .5) * .27, 0, Math.sin(q + .5) * .27], [Math.cos(q + .5) * .2, .3, Math.sin(q + .5) * .2], [Math.cos(q + .5) * .3, .7, Math.sin(q + .5) * .27]], .022, b); } k.cyl(.2, .2, .025, a, { y: .28 }); ring(k, .33, .022, a, { y: .7, rx: Math.PI / 2 }, 40); k.of('brass', () => { const L = []; for (let i = 0; i <= 20; i++) { const u = -1.57 + i / 20 * 3.14; L.push([Math.cos(u) * .31, .97 + Math.sin(u) * .31, 0]); } k.tube(L, .01, BRASS); k.cyl(.012, .012, .32, BRASS, { y: .4 }); }); });
  const gl = G.part((k) => { k.ball(.27, '#3a6a8a', { seg: 32, rows: 22, mt: 'glaze' }); const land = ['#7a9a4a', '#b89a5a', '#6a8a5a', '#a8784a']; for (let i = 0; i < 22; i++) { const a = i * 2.4, b = Math.asin(((i * 7) % 19) / 10 - .9); for (let j = 0; j < 4; j++) { const aa = a + (j % 2) * .22 - .1, bb = b + Math.floor(j / 2) * .18 - .1; k.ball(.055, land[i % 4], { x: Math.cos(bb) * Math.cos(aa) * .232, y: Math.sin(bb) * .232, z: Math.cos(bb) * Math.sin(aa) * .232, seg: 8, rows: 6, mt: 'paper' }); } } for (const y of [-.265, .265]) k.ball(.05, '#eef4f4', { y: y * .97, sy: .5 }); ring(k, .272, .0025, BRASS, { rx: Math.PI / 2 }, 36); }, { y: .97 });
  const pin = G.part((k) => { k.turn([[0, 0], [.035, .07], [.02, .1], [0, .11]], '#d8342a', { seg: 10, mt: 'glaze' }); }, { y: .97, z: .28 });
  return { frame(n, s, dt) { const end = n * 2.399; to(gl.rotation, 'y', end, s < 3 ? Math.min(1, dt * 1.6) : A(s, dt)); gl.rotation.z = .15; pin.visible = n > 0 && s > 2.4; pin.position.set(.02, 1.02 + Math.max(0, 2.8 - s) * .4, .27); pin.rotation.x = .5; } };
});
H.add('catalogue', 'library museum', [.86, .44, 1.3], (G) => {
  G.still((k, o) => { const [a, b] = o.wood; for (const x of [-.38, .38]) for (const z of [-.16, .16]) J.leg(k, x, z, .48, .03, b); k.box(.84, .66, .38, b, { y: .48 }); k.box(.88, .04, .42, a, { y: 1.14, mt: 'polish' }); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -.32 + i * .16, y = .52 + j * .152; k.box(.145, .135, .015, a, { x, y, z: .192, r: .006, mt: 'polish' }); k.box(.07, .032, .004, CREAM, { x, y: y + .082, z: .202, mt: 'paper' }); J.knob(k, x, y + .04, .2, BRASS, .012); } });
  const dr = G.part((k, o) => { k.box(.145, .135, .03, o.wood[0], { y: -.067, z: .0, mt: 'polish' }); k.box(.07, .032, .004, CREAM, { y: .015, z: .018, mt: 'paper' }); J.knob(k, 0, -.027, .018, BRASS, .012); k.box(.13, .012, .26, o.wood[1], { y: -.066, z: -.14 }); for (const x of [-.065, .065]) k.box(.008, .07, .26, o.wood[1], { x, y: -.066, z: -.14 }); for (let i = 0; i < 9; i++) k.box(.11, .085, .006, i % 3 ? '#efe6cc' : '#d8c890', { y: -.05, z: -.03 - i * .025, mt: 'paper' }); });
  const card = G.part((k) => { k.box(.2, .13, .006, '#f4ecd2', { y: -.065, mt: 'paper' }); H.writing(k, .15, 2, '#2a2420', { y: .025, z: .005 }); });
  return { frame(n, s, dt) { const m = (n * 7 + 3) % 20, x = -.32 + (m % 5) * .16, y = .587 + Math.floor(m / 5) * .152; dr.visible = card.visible = n > 0; const u = Math.min(1, s / .5); dr.position.set(x, y, .19 + u * .22); card.position.set(x, y + Math.min(1, Math.max(0, s - .45) / .4) * .17, .19 + u * .22 - .12); card.rotation.z = s < 1.6 ? Math.sin(s * 9) * .08 : .04; } };
});

/* ---------- the gallery ---------- */
H.post('veiled', 'gallery museum', [.98, .2, 1.05], .55, (G) => {
  G.still((k) => k.of('brass', () => { k.box(.82, .7, .03, '#3a2418', { y: .1, z: -.012, mt: 'wood' }); for (const x of [-.4, .4]) k.box(.07, .74, .06, BRASS, { x, y: .1, z: .03 }); for (const y of [.08, .8]) k.box(.87, .07, .065, BRASS, { y, z: .03 }); for (const x of [-.4, .4]) for (const y of [.115, .835]) k.ball(.045, BRASS, { x, y, z: .055, sz: .6 }); k.tube([[-.46, .97, .14], [.46, .97, .14]], .014, BRASS); for (const x of [-.46, .46]) k.ball(.028, BRASS, { x, y: .97, z: .14 }); }));
  const paint = [(k) => { k.box(.73, .65, .008, '#e0a860'); k.box(.73, .22, .012, '#3a5a5a'); disc(k, .09, .014, '#f8e0a0', { x: .16, y: .46, glow: .5 }); k.slab([[-.3, .22], [-.12, .22], [-.21, .34]], .014, '#2a2430', { bevel: 0, z: .004 }); },
    (k) => { k.box(.73, .65, .008, '#4a3a2a'); k.ball(.14, '#c8a080', { y: .4, sz: .08, z: .01 }); k.ball(.18, '#2f3a5a', { y: .1, sz: .08, sx: 1.4, z: .01 }); for (const x of [-.05, .05]) k.ball(.018, '#1a1410', { x, y: .42, z: .022 }); k.box(.07, .012, .004, '#5a2a22', { y: .34, z: .024 }); },
    (k) => { k.box(.73, .65, .008, '#20242a'); k.box(.73, .18, .012, '#6a4a30'); k.ball(.11, '#f0ead8', { y: .27, sz: .08, sx: 1.3, z: .012 }); k.tube([[.08, .3, .02], [.15, .42, .02], [.15, .5, .02]], .028, '#f0ead8'); k.ball(.05, '#f0ead8', { x: .17, y: .52, z: .02, sz: .2 }); k.turn([[0, 0], [.022, 0], [0, .07]], '#e89020', { x: .2, y: .52, z: .02, rz: -1.57, seg: 8 }); }].map((fn) => G.part(fn, { y: .115, z: .012 }));
  const cur = [-1, 1].map((sd) => G.part((k) => { J.drape(k, .46, .9, 4, '#7a1f2a', {}); }, { x: sd * .23, y: .96, z: .14 }));
  return { frame(n, s, dt) { const q = n % 2, which = Math.floor(n / 2) % 3, k = A(s, dt, 3); paint.forEach((p, i) => { p.visible = i === which; }); cur.forEach((c, i) => { const sd = i ? 1 : -1; to(c.scale, 'x', q ? .22 : 1, k); c.position.x = sd * (.46 - .23 * c.scale.x); }); } };
});
H.add('plinth', 'gallery', [.62, .58, 1.55], (G) => {
  G.still((k) => { k.of('stone', () => { k.box(.44, .08, .44, '#b8b0a2'); k.box(.34, .6, .34, '#d0c8b8', { y: .08 }); k.box(.44, .07, .44, '#b8b0a2', { y: .68 }); }); k.of('brass', () => k.box(.18, .06, .006, BRASS, { y: .48, z: .174 })); });
  const top = G.part((k) => k.cyl(.18, .18, .03, '#3a3634', { seg: 28, mt: 'polish' }), { y: .75 });
  const st = [(k) => { k.tube([[0, 0, 0], [-.1, .2, .02], [.08, .34, -.02], [-.02, .52, 0], [.05, .66, .02]], [.07, .05, .06, .035, .012], '#e8e4da', { seg: 14, mt: 'glaze' }); k.ball(.065, '#e8e4da', { x: .09, y: .6, mt: 'glaze' }); },
    (k) => { ring(k, .17, .06, '#8a5a2a', { y: .24, mt: 'brass' }, 32); k.ball(.07, '#c8a040', { y: .24, mt: 'brass' }); k.ball(.045, '#c8a040', { y: .5, mt: 'brass' }); },
    (k) => { k.lump(.14, '#4a6a58', { y: .12, lump: .2, mt: 'iron' }); k.tube([[0, .2, 0], [.02, .42, 0]], .022, '#4a6a58', { mt: 'iron' }); k.lump(.09, '#4a6a58', { x: .02, y: .5, lump: .2, mt: 'iron' }); for (const s of [-1, 1]) k.turn([[0, 0], [.025, 0], [0, .11]], '#4a6a58', { x: .02 + s * .055, y: .55, rz: -s * .4, seg: 8, mt: 'iron' }); }].map((fn) => { const p = G.part(fn, { y: .03 }); top.add(p); return p; });
  return { frame(n, s, dt) { const q = n % 12, which = Math.floor(q / 4); st.forEach((p, i) => { p.visible = i === which; }); to(top.rotation, 'y', n * Math.PI / 2, A(s, dt, 2.5)); } };
});
}
