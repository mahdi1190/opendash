{
/* The things that do something in people's homes, 1: on the walls. The state counts presses (mod 840), so what shows is n % something.
   C.HM: little helpers shared by the home files. */
const C = V.rooms3, { BRASS, IRON, STEEL, CREAM, shade } = C, TAU = Math.PI * 2;
const H = C.HM = {};
H.E = (s, d) => { const t = s <= 0 ? 0 : s >= d ? 1 : s / d; return t * t * (3 - 2 * t); };
H.tog = (n, s, d) => n % 2 ? H.E(s, d) : 1 - H.E(s, d);
H.step = (n, K, s, d) => { const a = (n + K - 1) % K, b = n % K; return a + (b - a) * H.E(s, d); };   // from the last phase to this one
H.on = (list, i) => list.forEach((p, j) => { p.visible = j === i; });
H.ring = (k, r, tr, c, o) => { o = o || {}; const P = []; for (let i = 0; i <= (o.n || 28); i++) { const a = i / (o.n || 28) * (o.arc || TAU) + (o.a0 || 0), u = Math.cos(a) * r, v = Math.sin(a) * r * (o.sq || 1); P.push(o.flat ? [(o.x || 0) + u, o.y || 0, (o.z || 0) + v] : [(o.x || 0) + u, (o.y || 0) + v, o.z || 0]); } k.tube(P, tr, c, { seg: o.seg || 7, mt: o.mt || 'brass' }); };
H.disc = (k, r, th, c, o) => k.cyl(r, r, th, c, Object.assign({ rx: Math.PI / 2, seg: 24, r: .004 }, o));   // a coin facing us, from z forward
H.wall = (id, w, h, y, x, build) => C.gadget(id, Object.assign({ size: [w, .14, h], at: 'wall', y, for: 'home', build }, x || {}));
const { E, tog, step, on, ring, disc } = H, W = H.wall;

W('hm-cuckoo', .44, .82, 1.05, null, (G) => {
  G.still((k, o) => { const a = o.wood[0]; k.box(.36, .34, .11, a, { y: .34, z: .056, r: .012 }); for (const s of [-1, 1]) k.box(.27, .04, .15, o.wood[1], { x: s * .1, y: .72, z: .075, rz: -s * .66, r: .008 }); k.slab([[-.18, 0], [.18, 0], [0, .12]], .1, a, { y: .68, z: .056 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(.028, '#4f6b3a', { x: s * (.17 + .012 * i), y: .4 + i * .1, z: .11, sx: .7, sy: 1.5, mt: 'wood' }); disc(k, .09, .012, CREAM, { y: .47, z: .11, mt: 'paper' }); ring(k, .092, .008, BRASS, { y: .47, z: .125 }); k.box(.1, .12, .02, '#140f0c', { y: .57, z: .104 }); });
  const doors = [-1, 1].map(s => G.part((k, o) => { k.box(.05, .12, .014, o.wood[1], { x: -s * .025, y: 0, r: .004 }); }, { x: s * .05, y: .57, z: .12 }));
  const bird = G.part((k) => { k.ball(.036, '#c2933c', { y: .045, sx: .8, mt: 'paint' }); k.ball(.026, '#8c3b2c', { y: .085, z: .016, mt: 'paint' }); k.cone(.012, .034, '#e0b04a', { y: .084, z: .038, rx: Math.PI / 2 }); for (const s of [-1, 1]) k.ball(.005, IRON, { x: s * .014, y: .095, z: .036 }); }, { y: .57, z: .05 });
  const hands = [.052, .072].map((l, i) => G.part((k) => { k.box(.009 - i * .003, l, .004, IRON, { y: -.008, mt: 'iron' }); }, { y: .47, z: .128 + i * .005 }));
  const pend = G.part((k) => { k.tube([[0, 0, 0], [0, -.26, 0]], .005, BRASS, { seg: 5, mt: 'brass' }); disc(k, .045, .016, BRASS, { y: -.28, mt: 'brass' }); }, { y: .34, z: .08 });
  return { frame(n, s, dt, t) { const calls = n ? (n * 5) % 11 + 2 : 0, len = calls * .55, live = n && s < len; const out = live ? Math.max(0, Math.sin((s % .55) / .55 * Math.PI)) : 0; doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * (live ? 1.8 : 0); }); bird.position.z = .05 + out * .14; bird.visible = live; pend.rotation.z = Math.sin(t * 3.4) * (n % 3 === 2 ? .05 : .32); const a = step(n, 12, s, 1.2); hands[0].rotation.z = -a * 2.62; hands[1].rotation.z = -a * 8.9 - (live ? s * 4 : 0); } };
});

W('hm-safe', .6, .5, 1.0, { not: ['dormitory', 'sickroom'] }, (G) => {
  G.still((k) => { k.box(.46, .42, .03, '#4a4e52', { y: .04, z: .016, mt: 'iron' }); k.box(.38, .34, .012, '#4a3524', { y: .08, z: .032, glow: .25 }); k.box(.38, .012, .03, '#6b6f74', { y: .082, z: .045, mt: 'iron' }); });
  const loot = [(k) => { for (let i = 0; i < 7; i++) disc(k, .03, .009, '#e2b84e', { x: -.09 + (i % 3) * .03, y: .12 + Math.floor(i / 3) * .012, z: .04 + i * .004, rx: 0, mt: 'brass', glow: .5 }); k.box(.12, .05, .03, '#7a2f2a', { x: .08, y: .09, z: .05, mt: 'leather' }); },
    (k) => { k.ball(.065, '#d8cdb4', { y: .17, z: .05, sz: .5, mt: 'paper' }); k.ball(.014, '#3a5a78', { y: .175, z: .085 }); },
    (k) => { for (let i = 0; i < 5; i++) k.box(.18, .016, .03, i % 2 ? '#cdbf9d' : '#b7a783', { x: (i % 2) * .012, y: .09 + i * .018, z: .048, mt: 'paper' }); k.box(.012, .095, .04, '#8c3b2c', { y: .09, z: .048, mt: 'cloth' }); },
    (k) => { k.turn([[0, 0], [.05, 0], [.055, .06], [.04, .1], [0, .1]], '#c9c2b0', { y: .09, z: .05, mt: 'glaze' }); k.ball(.02, '#e8a53a', { y: .2, z: .05, glow: 1.6 }); }].map(f => G.part((k) => f(k), {}));
  const door = G.part((k) => { k.box(.4, .36, .03, '#6b7076', { x: .2, y: 0, z: 0, r: .006, mt: 'iron' }); ring(k, .06, .009, BRASS, { x: .2, y: .18, z: .022 }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; k.tube([[.2, .18, .024], [.2 + Math.cos(a) * .06, .18 + Math.sin(a) * .06, .024]], .006, BRASS, { seg: 5, mt: 'brass' }); } k.ball(.022, BRASS, { x: .2, y: .18, z: .026, mt: 'brass' }); }, { x: -.2, y: .07, z: .11 });
  const pic = G.part((k) => { k.box(.56, .48, .03, '#a8813c', { x: .28, y: 0, mt: 'brass', r: .012 }); k.box(.48, .4, .008, '#8fa7b8', { x: .28, y: .04, z: .018, mt: 'paper' }); k.slab([[-.24, 0], [.24, 0], [.24, .1], [.09, .2], [-.03, .09], [-.13, .15], [-.24, .07]], .006, '#4f6b4a', { x: .28, y: .04, z: .025, bevel: 0 }); disc(k, .045, .006, '#efe1b4', { x: .38, y: .34, z: .022 }); k.box(.03, .07, .006, '#7a2f2a', { x: .2, y: .09, z: .034 }); k.ball(.017, '#d9b89a', { x: .2, y: .175, z: .034, sz: .3 }); }, { x: -.28, y: 0, z: .145 });
  return { frame(n, s) { const p = n % 3, q = (n + 2) % 3, k = E(s, .9), of = (v) => v > 0 ? 1 : 0, ofd = (v) => v > 1 ? 1 : 0; pic.rotation.y = -(of(q) + (of(p) - of(q)) * k) * 2.0; door.rotation.y = -(ofd(q) + (ofd(p) - ofd(q)) * k) * 1.9; on(loot, Math.floor(n / 3) % loot.length); } };
});

W('hm-weather', .5, .46, 1.15, null, (G) => {
  G.still((k, o) => { const a = o.wood[0]; k.box(.48, .03, .14, o.wood[1], { z: .07 }); k.box(.46, .26, .02, a, { y: .03, z: .012 }); for (const s of [-1, 1]) { k.box(.05, .26, .1, '#b7573f', { x: s * .205, y: .03, z: .06, mt: 'paint' }); k.box(.32, .035, .15, '#54616b', { x: s * .11, y: .355, z: .075, rz: -s * .48 }); } k.box(.04, .26, .09, '#b7573f', { y: .03, z: .055, mt: 'paint' }); for (const s of [-1, 1]) k.box(.14, .235, .01, '#1c1613', { x: s * .11, y: .04, z: .027 }); k.slab([[-.23, 0], [.23, 0], [0, .12]], .1, '#d9ccb0', { y: .29, z: .05 }); disc(k, .03, .008, BRASS, { y: .345, z: .11, mt: 'brass' }); });
  const fig = (body, brolly) => (k) => { k.cone(.045, .11, body, { mt: 'cloth' }); k.ball(.027, '#d9a883', { y: .13 }); k.ball(.03, '#3a2a20', { y: .147, sy: .6 }); k.tube([[.025, .08, .01], [.05, .09, .02], [.045, .19, .02]], .004, IRON, { seg: 5 }); k.turn([[0, .05], [.035, .04], [.068, 0], [.062, -.004], [0, .035]], brolly, { x: .02, y: .175, z: .02, mt: 'cloth' }); };
  const dry = G.part(fig('#d8a13c', '#c4586a'), { x: -.11, y: .04, z: .045 }), wet = G.part(fig('#33507a', '#2e3438'), { x: .11, y: .04, z: .045 });
  const rain = G.part((k) => { for (let i = 0; i < 12; i++) k.box(.004, .025, .004, '#a9cbe8', { x: -.2 + i * .035, y: (i * 7 % 12) * .012, z: .17, glow: .6, rz: .15 }); }, { y: .1 });
  return { frame(n, s, dt, t) { const p = n % 3, z = (who, prev) => { const a = prev === 0 ? who === 0 : prev === 1 ? who === 1 : true, b = p === 0 ? who === 0 : p === 1 ? who === 1 : true; return .03 + .095 * ((a ? 1 : 0) + ((b ? 1 : 0) - (a ? 1 : 0)) * E(s, 1)); }; dry.position.z = z(0, (n + 2) % 3); wet.position.z = z(1, (n + 2) % 3); dry.visible = dry.position.z > .05; wet.visible = wet.position.z > .05; const q = p === 2 && s < 4 ? Math.sin(s * 14) * .25 : 0; dry.rotation.z = q; wet.rotation.z = -q; rain.visible = p > 0; rain.position.y = .12 - (t * .5 % .09); } };
});

W('hm-tube', .34, .56, .85, null, (G) => {
  G.still((k, o) => { k.box(.24, .34, .025, o.wood[1], { y: .2, z: .013, r: .02 }); k.of('brass', () => { k.tube([[0, .34, .03], [0, .34, .09]], .035, BRASS, { seg: 14 }); k.turn([[0, 0], [.04, 0], [.085, .055], [.092, .075], [.075, .075], [0, .03]], BRASS, { y: .34, z: .08, rx: Math.PI / 2, seg: 22 }); k.tube([[0, .31, .045], [.02, .2, .05], [.1, .1, .045], [.1, 0, .035]], .022, BRASS, { seg: 10 }); for (const y of [.1, .24]) disc(k, .012, .01, BRASS, { x: -.09, y, z: .026 }); }); disc(k, .05, .006, '#181210', { y: .34, z: .12 }); k.box(.14, .045, .008, CREAM, { y: .46, z: .03, mt: 'paper' }); });
  const lid = G.part((k) => { disc(k, .082, .014, BRASS, { y: -.082, mt: 'brass' }); k.ball(.015, IRON, { y: -.14, z: .022 }); }, { y: .423, z: .158 });
  const puff = [0, 1, 2].map(i => G.part((k) => { disc(k, .03 + i * .012, .006, '#e7e0d0', { mt: 'paper', glow: .15 }); for (let j = 0; j < 3; j++) k.box(.03 + i * .008, .005, .002, IRON, { y: -.014 + j * .013, z: .008 }); }, { y: .34, z: .13 }));
  return { frame(n, s) { lid.rotation.x = -tog(n, s, .4) * 2.3; puff.forEach((p, i) => { const u = (s - .35 - i * .5) / 1.6, live = n % 2 === 1 && u > 0 && u < 1; p.visible = live; if (live) { p.position.set(Math.sin(u * 5 + i) * .12, .34 + u * .2, .14 + u * .2); p.scale.setScalar(.5 + u * .8); } }); } };
});

W('hm-latemirror', .52, .72, .72, null, (G) => {
  G.still((k, o) => { k.box(.4, .52, .03, '#a8813c', { y: .17, z: .016, r: .1, mt: 'brass' }); k.box(.32, .44, .008, '#5d6f78', { y: .21, z: .034, r: .07, mt: 'glaze' }); k.box(.03, .3, .002, '#8ea2ab', { x: -.09, y: .3, z: .04, rz: -.5, mt: 'glaze' }); k.box(.5, .035, .16, o.wood[1], { y: .1, z: .08 }); for (const s of [-1, 1]) k.slab([[0, 0], [.02, 0], [.11, .1], [0, .1]], .025, o.wood[1], { x: s * .19, z: 0, ry: -Math.PI / 2, bevel: .004 }); for (const [x, z, sc] of [[-.09, .12, 1], [.07, .044, .8]]) { k.turn([[0, 0], [.04, 0], [.045, .012], [.012, .02], [0, .02]], BRASS, { x, y: .135, z, s: sc, mt: 'brass' }); k.cyl(.012, .011, .11, '#d9caa2', { x, y: .15, z, s: sc, mt: 'glaze' }); } });
  const flame = (x, y, z, r) => G.part((k) => { k.turn([[0, 0], [r, r * 1.2], [r * .7, r * 2.6], [0, r * 4.4]], '#ffb348', { glow: 2.4 }); k.ball(r * .5, '#fff1c0', { y: r * 1.2, glow: 2.6 }); }, { x, y, z });
  const real = flame(-.09, .262, .12, .016), ghost = flame(.07, .24, .046, .013);
  const eyes = G.part((k) => { for (const s of [-1, 1]) k.ball(.011, '#f5f0d8', { x: s * .032, glow: 1.5, sz: .2 }); }, { x: -.02, y: .47, z: .042 });
  return { frame(n, s, dt, t) { const lit = n % 2 === 0, late = (n % 2 === 0) === (s > 2.2); const f = 1 + Math.sin(t * 13) * .08; real.visible = lit; real.scale.set(1, f, 1); ghost.visible = late; ghost.scale.set(1, f, 1); eyes.visible = n % 6 === 5 && s > 3 && s % 5 < 4.6; } };
});

W('hm-shadows', .66, .56, .9, null, (G) => {
  G.still((k, o) => { k.box(.46, .46, .012, '#cdbd95', { x: .08, y: .08, z: .008, mt: 'paper' }); for (const [x, y, w, h] of [[.08, .535, .5, .025], [.08, .06, .5, .025]]) k.box(w, h, .028, o.wood[0], { x, y, z: .016 }); for (const s of [-1, 1]) k.box(.025, .5, .028, o.wood[0], { x: .08 + s * .24, y: .06, z: .016 }); k.box(.18, .03, .13, o.wood[1], { x: -.24, y: .02, z: .066 }); k.of('iron', () => { k.box(.11, .11, .09, '#33302e', { x: -.24, y: .05, z: .075 }); k.cone(.07, .06, '#33302e', { x: -.24, y: .16, z: .075 }); k.tube([[-.19, .11, .08], [-.14, .14, .07]], .022, IRON, { seg: 9 }); }); });
  const glow = G.part((k) => { disc(k, .17, .002, '#f4cf7e', { x: .08, y: .3, z: .016, glow: .7, mt: 'paper' }); k.ball(.024, '#ffd27a', { x: -.138, y: .14, z: .07, glow: 2.4 }); });
  const ink = '#241c18', sl = (k, pts, o) => k.slab(pts, .002, ink, Object.assign({ bevel: 0 }, o)), dot = (k, r, x, y, sx, sy) => k.ball(r, ink, { x, y, sx: sx || 1, sy: sy || 1, sz: .05, seg: 18, rows: 12 });
  const shapes = [(k) => { dot(k, .06, 0, -.04, 1.2); dot(k, .042, .05, .035); for (const [x, r] of [[.03, .2], [.075, -.25]]) k.ball(.02, ink, { x, y: .105, sy: 2.6, sz: .06, rz: r }); },
    (k) => { dot(k, .065, -.01, -.06, 1.5, .8); k.tube([[.05, -.05, 0], [.085, .02, 0], [.06, .075, 0], [.09, .095, 0]], .016, ink, { seg: 8 }); dot(k, .024, .096, .097); sl(k, [[.11, .105], [.155, .09], [.11, .085]]); },
    (k) => { sl(k, [[-.12, -.04], [.12, -.04], [.07, -.1], [-.08, -.1]]); sl(k, [[-.005, -.03], [-.005, .13], [-.1, -.02]]); sl(k, [[.01, -.02], [.01, .1], [.09, -.02]]); },
    (k) => { dot(k, .05, 0, .05); sl(k, [[-.05, .02], [.05, .02], [.09, -.13], [-.09, -.13]]); k.tube([[.05, -.01, 0], [.12, .03, 0], [.11, .1, 0]], .012, ink, { seg: 6 }); }].map(f => G.part((k) => f(k), { x: .08, y: .3, z: .025 }));
  return { frame(n, s, dt, t) { const p = n % 5; glow.visible = p > 0; on(shapes, p - 1); shapes.forEach((q, i) => { q.position.x = .08 + Math.sin(t * 1.3) * .012; q.scale.setScalar(.4 + .6 * E(s, .5)); q.rotation.z = i === 3 && s > 2 ? Math.sin(t * 5) * .1 : Math.sin(t * .9) * .04; }); } };
});

W('hm-tintelephone', .42, .46, 1.0, null, (G) => {
  G.still((k, o) => { k.box(.12, .2, .025, o.wood[1], { x: -.1, y: .12, z: .014 }); k.tube([[-.1, .24, .02], [-.1, .25, .09], [-.1, .28, .09]], .008, IRON, { seg: 6, mt: 'iron' }); k.tube([[.19, .4, .02], [.19, .4, .06]], .012, BRASS, { seg: 8, mt: 'brass' }); });
  const can = G.part((k) => { k.of('iron', () => { k.turn([[0, 0], [.06, 0], [.062, .15], [.056, .15], [.054, .012], [0, .012]], '#9aa0a4', { seg: 20 }); for (const y of [.03, .12]) k.turn([[.061, y], [.066, y + .006], [.061, y + .012]], '#c9ced2', { seg: 20 }); }); k.box(.125, .06, .002, '#a8402f', { y: .045, z: .063, mt: 'paper' }); }, { x: -.1, y: .09, z: .09 });
  const string = [0, 1, 2, 3, 4, 5, 6, 7].map(() => G.part((k) => { k.cyl(.004, .004, 1, '#d8c9a0', { seg: 5, mt: 'cloth', r: 0 }); }));
  const notes = [0, 1, 2].map(() => G.part((k) => { k.ball(.018, '#f1e2a8', { glow: .9, sx: 1.2 }); k.box(.005, .06, .005, '#f1e2a8', { x: .019, glow: .9 }); }));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return { frame(n, s, dt, t) { const u = tog(n, s, .6); can.position.set(-.1 + u * .05, .09 + u * .1, .09 + u * .08); can.rotation.z = -u * 1.25; const amp = n && s < 5 ? .03 * (1 - s / 5) : 0, x0 = can.position.x + u * .02, y0 = can.position.y + .02 * u, z0 = can.position.z; const at = (v, f) => v.set(x0 + (.19 - x0) * f, y0 + (.4 - y0) * f - Math.sin(f * Math.PI) * (.07 - u * .05) + Math.sin(f * 14 - s * 22) * amp * Math.sin(f * Math.PI), z0 + (.05 - z0) * f); string.forEach((p, i) => { at(a, i / 8); at(b, (i + 1) / 8); p.position.copy(a); b.sub(a); p.scale.set(1, b.length(), 1); p.quaternion.setFromUnitVectors(up, b.normalize()); }); notes.forEach((p, i) => { const q = (s - 1 - i * .7) / 1.4; p.visible = n % 2 === 1 && q > 0 && q < 1; p.position.set(-.02 + q * .16 + Math.sin(q * 8) * .03, .3 + q * .12, .16); }); } };
});
}
