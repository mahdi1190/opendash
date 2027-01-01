/* ============================================================
   OUT ON THE WATER, the things themselves. (What moves them is 81-sea-moves.js; the rules are 94-garden-zz-9sea-*.js.)
     new V.SeaBoat(type, look)   a whole boat: rowing | dinghy | canoe. look = {stage 0..3, hull, sail, motif, flag, name} (GARDEN_BOAT_LOOKS)
        .root (where she is, which way she lies)  .tilt (heel, pitch, bob)  .seats[i] (a node on each seat, facing the way its sitter faces)
        .frame(dt, t, st)  st: {v, turn, rel (the wind's bearing off her bow, radians), k (its strength), up (sail set), row (someone at the oars), pad: [who paddles], calm}
        each seat's .R and .L are where its sitter's hands go, in the seat's own frame: the poses below take them from there
     V.model 'sea-slipway' 'sea-buoy' 'sea-canoe-landing' 'sea-yard'       V.seaBoom(pts)   a rope of floats
   Boats are built along x, bow to +x, y = 0 the waterline.
   ============================================================ */
{
const sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
const OAK = ['#8a6844', '#7a5a3a', '#6a4c30', '#9a7850'], GREY = ['#8d8a7e', '#7c7a70', '#9b978a', '#6f6d64'], IRON = '#3a3734', BRASS = '#b08a3e', TAR = '#25262a', BONE = '#e6dcc4', ROPE = '#c2a878', WEED = ['#4e5e2a', '#66752f', '#3d4a24'], STONE = ['#a39a8a', '#8f8676', '#b1a793', '#7f7869'];
const SEA = V.SEA = {}, shadeOf = (c, k) => { const q = new THREE.Color(c); return '#' + (k < 0 ? q.multiplyScalar(1 + k) : q.lerp(new THREE.Color('#fff'), k)).getHexString(); };
const cloth = mats.seacloth = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'seacloth', noSnow: true });

/* ---------- a hull ---------- */
/** The lines of a hull: hb(t) half her width at the rail, sy(t) the rail's height, ky(t) her keel's, pt(t, v) a point of her side (v 0 keel .. 1 rail). t: -1 stern .. 1 bow. */
function lines(T, H) {
  const L = T.L * H, B = T.B * H, fb = T.fb * H, two = T.type === 'canoe', dr = two ? .07 : .13;
  const hb = (t) => B / 2 * (two ? Math.pow(1 - Math.pow(abs(t), 2.3), .85) : t > 0 ? Math.pow(1 - Math.pow(t, 2.5), .78) : 1 - .3 * t * t);
  const sy = (t) => two ? fb * (1 + .25 * t * t + 1.15 * Math.pow(abs(t), 7)) : fb * (1 + .2 * t * t + (t > 0 ? .32 * t * t * t : .05 * t * t));
  const ky = (t) => two ? -dr + (abs(t) > .7 ? Math.pow((abs(t) - .7) / .3, 2) * (dr + fb * 1.1) : 0) : -dr + (t > .55 ? Math.pow((t - .55) / .45, 2.2) * (dr + fb * .75) : t < 0 ? .06 * t * t : 0);
  const pt = (t, v, off) => { const y0 = ky(t), y = y0 + (sy(t) - y0) * Math.pow(v, 1.45), z = hb(t) * Math.pow(sin(v * PI / 2), .66); return [t * L / 2 + (two ? 0 : (t > .75 ? (t - .75) * v * .34 : 0)), y, Math.max(0, z + (off || 0))]; };
  return { L, B, fb, two, hb, sy, ky, pt };
}
/** A clinker hull in the kit. o: {cols: [bilge.. rail], inside, rail, holes: [[side, strake, from, to]], lite} */
function hull(k, G, o) {
  const N = 18, st = 6, P = (i) => i / N * 2 - 1, { pt, L, two } = G;
  for (const s of [-1, 1]) for (let q = 0; q < st; q++) {
    const gaps = (o.holes || []).filter(h => h[0] === s && h[1] === q), runs = []; let a = 0; for (const g of gaps.sort((x, y) => x[2] - y[2])) { if (g[2] > a) runs.push([a, g[2]]); a = g[3]; } if (a < N) runs.push([a, N]);
    for (const [i0, i1] of runs) {
      const rag = gaps.length ? .02 : 0, O = [[], []], I = [[], []];
      for (let i = i0; i <= i1; i++) { const t = P(i), e = rag && (i === i0 && i0 > 0 || i === i1 && i1 < N) ? (k.R() - .5) * .06 : 0, a2 = pt(t, q / st, two ? .002 : .017), b = pt(t, (q + 1) / st, -.002), c = pt(t * .985, q / st, -.03), d = pt(t * .985, (q + 1) / st, -.028); O[0].push([a2[0] + e, a2[1], s * a2[2]]); O[1].push([b[0] - e, b[1], s * b[2]]); I[0].push([c[0], c[1] + .02, s * c[2]]); I[1].push([d[0], d[1], s * d[2]]); }
      k.sheet(O, o.cols[Math.min(o.cols.length - 1, q)], { shade: .12, vary: o.vary == null ? .05 : o.vary }); if (q > 0) k.sheet(I, Array.isArray(o.inside) ? o.inside[q % o.inside.length] : o.inside, { shade: .1, vary: .06 });
    }
  }
  if (!two) { const TR = []; for (const v of [0, .3, .55, .8, 1]) { const a = pt(-1, v); TR.push([[a[0], a[1], -a[2]], [a[0] - .015, a[1], 0], [a[0], a[1], a[2]]]); } k.sheet(TR, o.transom || o.cols[3], { shade: .15 }); }
  // the rail, the stem, the keel
  for (const s of [-1, 1]) { const g = []; for (let i = 0; i <= N; i++) { const a = pt(P(i), 1); g.push([a[0], a[1] + .006, s * a[2]]); } k.tube(g, .024, o.rail || OAK[2], { seg: 5 }); const w = []; for (let i = 1; i < N; i++) { const a = pt(P(i), .86, .012); w.push([a[0], a[1], s * a[2]]); } if (!two) k.tube(w, .012, o.rail || OAK[2], { seg: 4 }); }
  if (!two) { const a = pt(-1, 1); k.tube([[a[0], a[1], -a[2]], [a[0] - .01, a[1] + .025, 0], [a[0], a[1], a[2]]], .026, o.rail || OAK[2], { seg: 5 }); }
  const kl = []; for (let i = 0; i <= N; i++) { const a = pt(P(i), 0); kl.push([a[0], a[1] - .015, 0]); } const tip = pt(1, 1); if (two) { const a = pt(-1, 1); kl.unshift([a[0], a[1] + .05, 0]); kl.push([tip[0], tip[1] + .05, 0]); } else kl.push([tip[0] - .02, (tip[1] + pt(1, 0)[1]) / 2, 0], [tip[0] + .015, tip[1] + .09, 0]); k.tube(kl, .026, o.stem || o.rail || OAK[2], { seg: 5 });
  // ribs and the boards you stand on: laid above the waterline, so no sea is ever seen inside her
  for (let i = 2; i < N - 1; i += 2) { const t = P(i); for (const s of [-1, 1]) { const r = []; for (const v of [.35, .6, .82, .98]) { const a = pt(t, v, -.036); r.push([a[0], a[1], s * a[2]]); } k.tube(r, .013, OAK[(i >> 1) % 4], { seg: 4 }); } }
  const F = []; for (let i = 0; i <= N; i++) { const t = P(i) * .985, w = Math.max(.01, G.hb(t) * (two ? .86 : .9) - .02); F.push([[t * L / 2, .062, -w], [t * L / 2, .056, 0], [t * L / 2, .062, w]]); } k.sheet(F, o.floor || OAK[2], { shade: 0, vary: .03 });
  if (!o.lite) for (let i = 0; i < 5; i++) { const z = (i - 2) * G.B * .13; k.brick(L * (.62 - abs(i - 2) * .06), .016, G.B * .115, OAK[(i * 3 + 1) % 4], { x: -L * .05, y: .06, z, vary: .1 }); }
}
const thwart = (k, G, t, y, w, c) => k.box(w || .2, .032, Math.max(.1, G.hb(t) * 1.86), c || OAK[3], { x: t * G.L / 2, y: y - .032, r: .01 });
/** A coil of rope; a cleat; a clump of weed. */
const coil = (k, x, y, z, r) => { const p = []; for (let i = 0; i <= 26; i++) { const a = i * .9, q = r * (1 - i * .018); p.push([x + cos(a) * q, y + .014 + i * .0016, z + sin(a) * q]); } k.tube(p, .014, ROPE, { seg: 4 }); };
const weed = (k, x, y, z, n, len) => { for (let i = 0; i < n; i++) { const a = k.R() * TAU, l = len * (.6 + k.R() * .7), dx = cos(a) * .05, dz = sin(a) * .05; k.tube([[x + dx, y, z + dz], [x + dx * 2, y - l * .5, z + dz * 2.2], [x + dx * 2.2 + (k.R() - .5) * .05, y - l, z + dz * 2]], [.016, .02, .006], WEED[i % 3], { seg: 4 }); } };
const nail = (k, x, y, z) => k.ball(.011, IRON, { x, y, z, seg: 5, rows: 4 });

/* ---------- the boats ---------- */
const colours = (type, look) => { const HL = GARDEN_BOAT_LOOKS.hull; if (type === 'canoe') return { c: '#a5743e', dk: '#6f3f28', lt: '#caa061' }; if (look.hull < 0) return { c: '#46646a', dk: '#26343a', lt: '#e3d8bc' }; return HL[look.hull] || HL[0]; };
const hullKit = (type, T, H, look) => { const got = SEA.soon.get(SeaBoat.sig(type, look)); if (got && got.k) { SEA.soon.clear(); return { k: got.k, G: lines(T, H) }; } return hullOn(V.toyKit('sea-' + type + (look.stage || 0)), type, T, H, look); };
SEA.soon = new Map(); for (const type of ['rowing', 'dinghy', 'canoe']) V.model('sea-' + type, (k, o) => hullOn(k, type, o.T, o.H, o.look));   // (as a model, so that 77a-slices.js can lay her a little at a time)
function hullOn(k, type, T, H, look) {
  const G = lines(T, H), C = colours(type, look), st = look.stage; let L = G.L;
  if (type === 'canoe') {   // cedar strip and canvas, mended with whatever there was
    hull(k, G, { cols: [C.dk, C.dk, C.c, C.c, shadeOf(C.c, .08), C.lt], inside: ['#c79a5e', '#b98a50'], rail: '#5e3a22', floor: '#a87c48', lite: 1, vary: .03 });
    for (const t of [-.52, .48]) { thwart(k, G, t, .13, .24, '#8a5e34'); for (let i = -3; i <= 3; i++) { k.tube([[t * L / 2 - .1, .134, i * .045], [t * L / 2 + .1, .134, i * .045]], .006, '#d8c08c', { seg: 3 }); } } k.tube([[0, .15, -G.hb(0) * .96], [-.02, .145, 0], [0, .15, G.hb(0) * .96]], .022, '#7a5230', { seg: 6 });
    for (const [t, s, c] of [[.3, 1, '#6d7d5a'], [-.35, -1, '#7a3b30'], [-.1, 1, '#c9b88a']]) { const a = G.pt(t, .72, .012); k.group({ x: a[0], y: a[1], z: s * a[2], ry: s > 0 ? 0 : PI, rz: .1 }, () => { k.box(.17, .09, .008, c, { y: -.045, r: .003 }); for (let i = 0; i < 5; i++) k.brick(.006, .02, .012, BONE, { x: -.07 + i * .035, y: .032 }); }); }
    k.group({ x: .02, y: .035, z: .05, ry: .5 }, () => { k.box(.3, .1, .2, '#54606a', { r: .04 }); k.box(.31, .02, .21, '#6b4a34', { y: .055 }); }); coil(k, L * .36, .06, 0, .06); k.lantern && k.lantern({ x: L * .455, y: G.sy(.9) * .55, s: .55 });
    // two notches for every trip. There are an odd number
    for (let i = 0; i < 7; i++) { const a = G.pt(-.08 + i * .022, .93, .006); k.brick(.006, .03, .006, '#3b2415', { x: a[0], y: a[1] - .012, z: a[2] + .002 }); }
    return { k, G };
  }
  const wreck = type === 'dinghy' && !st, old = type === 'dinghy' && st <= 1;
  hull(k, G, wreck
    ? { cols: [GREY[3], GREY[1], GREY[0], GREY[2], '#8f7d6b', '#a0826c'], inside: ['#6a675e', '#5d5a52'], rail: '#75695a', floor: '#55524a', vary: .14, holes: [[1, 3, 5, 9], [1, 2, 6, 8], [-1, 4, 10, 13], [1, 4, 13, 15], [-1, 2, 3, 6]] }
    : { cols: type === 'rowing' ? [TAR, TAR, C.dk, C.c, C.c, C.lt] : [TAR, C.dk, C.c, C.c, C.c, C.lt], inside: [OAK[0], OAK[3], OAK[1]], rail: OAK[2], transom: C.c, floor: OAK[1], vary: old ? .1 : .045 });
  if (wreck) {   // on the slip as Pip found her: weed on the keel, a crab under the bow, the thwarts gone soft
    thwart(k, G, -.1, .15, .2, GREY[1]); k.group({ x: -.65, y: .1, z: .08, ry: .5, rz: .22 }, () => k.box(.2, .03, .8, GREY[2], { r: .01 })); for (let i = 0; i < 9; i++) { const t = k.R() * 1.7 - .9, s = k.R() < .5 ? 1 : -1, a = G.pt(t, .1 + k.R() * .5, .02); weed(k, a[0], a[1] + .05, s * a[2], 2, .16); } for (let i = 0; i < 26; i++) { const t = k.R() * 1.8 - .9, s = k.R() < .5 ? 1 : -1, a = G.pt(t, .12 + k.R() * .35, .012); k.cone(.018 + k.R() * .014, .022, '#cfc8b6', { x: a[0], y: a[1], z: s * a[2], rx: s * PI / 2, seg: 5 }); }
    k.group({ x: L * .33, y: .05, z: .06, ry: .6 }, () => { k.ball(.055, '#b5502e', { sy: .55, y: .03, seg: 9, rows: 6 }); for (const s of [-1, 1]) { k.tube([[s * .04, .03, .03], [s * .08, .05, .06], [s * .05, .055, .1]], [.01, .012, .016], '#c96238', { seg: 4 }); for (let i = 0; i < 3; i++) k.tube([[s * .04, .03, -.01 - i * .015], [s * .09, .04, -.02 - i * .02], [s * .1, .0, -.03 - i * .02]], .006, '#a8482a', { seg: 3 }); k.ball(.009, '#1c1614', { x: s * .018, y: .068, z: .04, seg: 5, rows: 4 }); } });
    k.crook(.03); return { k, G };
  }
  // thwarts, knees, a stretcher for the rower's feet
  if (type === 'rowing') { for (const t of [.04, .62, -.74]) thwart(k, G, t, .15, .22); } else { thwart(k, G, .04, .15, .2); thwart(k, G, .62, .16, .2); for (const s of [-1, 1]) { const P = []; for (const t of [-.96, -.8, -.6, -.42]) P.push([[t * L / 2, .15, s * (G.hb(t) - .03)], [t * L / 2, .15, s * (G.hb(t) - .23)]]); k.sheet(P, OAK[3], { shade: 0 }); k.box(.03, .12, .03, OAK[2], { x: -.42 * L / 2, y: .03, z: s * (G.hb(-.42) - .2), lite: 1 }); } }
  k.box(.05, .05, G.hb(-.4) * 1.3, OAK[1], { x: -.42 * L / 2 * (type === 'rowing' ? 1 : .9), y: .035, r: .01 });
  { const a = G.pt(-1, 1); for (const s of [-1, 1]) k.slab([[0, 0], [.14, 0], [0, -.12]], .025, OAK[2], { x: a[0], y: a[1], z: s * a[2] * .82 }); }
  for (const s of [-1, 1]) { const x = SEA.lock * H, t = x / (L / 2), z = s * G.hb(t); k.box(.16, .03, .05, OAK[3], { x, y: G.sy(t), z, r: .008 }); for (const d of [-.03, .03]) k.tube([[x + d, G.sy(t) + .02, z], [x + d * 1.3, G.sy(t) + .085, z]], .009, IRON, { seg: 5 }); }
  const nose = G.pt(.86, 1); k.sheet([[[nose[0] - .06, nose[1] + .01, -nose[2]], [nose[0] - .06, nose[1] + .02, 0], [nose[0] - .06, nose[1] + .01, nose[2]]], [[L / 2 + .05, G.sy(1) + .03, -.01], [L / 2 + .06, G.sy(1) + .035, 0], [L / 2 + .05, G.sy(1) + .03, .01]]], OAK[0], { shade: 0 });
  coil(k, L * .36, .06, .05, .085); k.tube([[L / 2 + .02, G.sy(1) * .72, .0], [L / 2 + .05, G.sy(1) * .62, .02], [L / 2 + .02, G.sy(1) * .52, 0]], .012, IRON, { seg: 5 });
  k.cyl(.045, .05, .07, '#8d9698', { x: -.62, y: .035, z: .12, seg: 9 }); k.tube([[-.575, .09, .12], [-.545, .07, .12], [-.575, .05, .12]], .007, '#8d9698', { seg: 4 });
  if (type === 'rowing') { k.lantern && k.lantern({ x: L * .47, y: G.sy(.95) * .95, s: .62 }); k.group({ x: -L * .42, y: .15, z: -.05, ry: .35 }, () => { k.box(.26, .11, .19, '#9a7a4a', { r: .02 }); k.box(.27, .018, .2, '#7d5f38', { y: .1 }); k.tube([[-.08, .11, 0], [0, .17, 0], [.08, .11, 0]], .008, OAK[2], { seg: 4 }); }); // three hats' pegs, and a fourth
    for (let i = 0; i < 4; i++) { const t = -.62 + i * .09, a = G.pt(t, .9, -.03); k.tube([[a[0], a[1], -a[2]], [a[0], a[1] + .02, -a[2] + .05]], .008, i === 3 ? BONE : OAK[2], { seg: 4 }); } return { k, G }; }
  if (st === 1) { // patched with what the garden had: a pine board, a biscuit tin's lid, half a door
    for (const [t, v, s, w, h, c, z] of [[-.25, .6, 1, .34, .13, '#d3a868', .03], [.18, .55, 1, .22, .15, '#8f9da0', -.08], [.1, .7, -1, .4, .12, '#c99a5a', .05], [-.55, .7, -1, .2, .15, '#7a8a56', -.04]]) { const a = G.pt(t, v, .016); k.group({ x: a[0], y: a[1] - h / 2, z: s * a[2], ry: s > 0 ? 0 : PI, rz: z, rx: s * 0 - .22 }, () => { k.box(w, h, .016, c, { r: .004 }); for (const x of [-1, 0, 1]) for (const y of [.018, h - .018]) nail(k, x * (w / 2 - .02), y, .01); }); }
    for (let i = 0; i < 7; i++) { const t = k.R() * 1.4 - .7, s = i % 2 ? 1 : -1, a = G.pt(t, .45 + k.R() * .2, .013); k.group({ x: a[0], y: a[1], z: s * a[2], ry: s > 0 ? 0 : PI, rx: -.25 }, () => k.box(.1 + k.R() * .16, .022, .008, '#1c1c1f', { r: .003, rz: (k.R() - .5) * .3 })); } }
  if (st >= 2) {   // the mast in its step, a stay to the stem and one to each side
    const mx = T.mastAt * L, mh = SEA.mastH; k.box(.14, .05, .16, OAK[2], { x: mx, y: .03, r: .01 }); k.box(.2, .035, G.hb(T.mastAt * 2) * 1.8, OAK[3], { x: mx, y: .17, r: .01 }); k.tube([[mx, .03, 0], [mx + .012, 1.2, .006], [mx - .01, 2.4, 0], [mx + .015, mh, 0]], [.042, .042, .036, .022], '#a9824e', { seg: 9 }); for (const y of [.24, .92, 2.62]) k.cyl(.05, .05, .035, IRON, { x: mx + .004, y, seg: 9 }); k.ball(.034, BRASS, { x: mx + .015, y: mh + .02, seg: 8, rows: 6 });
    for (const p of [[L / 2 + .02, G.sy(1) + .05, 0], [mx - .16, G.sy(.2) + .01, G.hb(.2)], [mx - .16, G.sy(.2) + .01, -G.hb(.2)]]) k.tube([[mx + .01, mh - .75, 0], p], .006, '#4a4238', { seg: 3 }); }
  if (st >= 3) {   // iron at the stem, brass where it shows, a long iron shoe under her, and a lamp nobody remembers fitting
    const p = []; for (const t of [.62, .75, .88, 1]) { const a = G.pt(t, 0); p.push([a[0] + .02, a[1] - .02, 0]); } p.push([L / 2 + .035, G.sy(1) * .7, 0]); k.tube(p, .03, IRON, { seg: 5 }); k.slab([[-.55, -.13], [.42, -.13], [.3, -.36], [-.4, -.4]], .05, '#33353a', {}); for (const s of [-1, 1]) for (const t of [-.8, .35]) k.box(.09, .03, .03, BRASS, { x: t * L / 2, y: G.sy(t) + .02, z: s * G.hb(t), r: .008 }); k.lantern && k.lantern({ x: -L / 2 - .02, y: G.sy(-1), z: -G.hb(-1) * .7, s: .6 }); }
  return { k, G };
}
SEA.lock = -.12; SEA.mastH = 3.35;
const oarKit = () => { const k = new Kit('oar'); k.tube([[0, 0, -.44], [0, 0, 0], [0, 0, .85]], [.022, .024, .017], OAK[3], { seg: 6 }); k.tube([[0, 0, -.5], [0, 0, -.4]], .018, OAK[2], { seg: 6 }); k.cyl(.03, .03, .05, '#5a3a24', { z: -.02, rx: PI / 2, y: 0, seg: 7 }); k.box(.11, .018, .36, '#c9b48a', { y: -.009, z: 1.0, r: .007 }); k.box(.112, .02, .1, '#a8382a', { y: -.01, z: 1.12, r: .007 }); return k; };
const paddleKit = (i) => { const k = new Kit('paddle' + i); k.tube([[0, 0, 0], [.004, -.45, 0], [0, -.9, 0]], .016, '#b9854a', { seg: 6 }); k.tube([[-.055, 0, 0], [.055, 0, 0]], .017, '#8a5a30', { seg: 6 }); k.slab([[-.02, -.86], [.02, -.86], [.066, -1.0], [.07, -1.2], [.035, -1.3], [-.035, -1.3], [-.07, -1.2], [-.066, -1.0]], .012, i ? '#4f7a86' : '#c9a04e', { bevel: .004 }); return k; };
const tillerKit = (H, G) => { const k = new Kit('tiller'); k.tube([[0, .06, 0], [.3, .1, 0], [.6, .13, 0]], [.02, .018, .02], '#a9824e', { seg: 6 }); k.slab([[-.02, .08], [-.18, .0], [-.24, -.34], [-.06, -.36], [-.02, -.1]], .03, OAK[2], {}); for (const y of [-.05, .03]) k.brick(.05, .02, .045, IRON, { x: -.03, y }); return k; };
const boomKit = () => { const k = new Kit('boom'); k.tube([[.03, .9, 0], [-1.24, .99, 0]], [.028, .02], '#a9824e', { seg: 7 }); k.tube([[.07, 2.5, .02], [-.8, 3.38, .0]], [.02, .014], '#a9824e', { seg: 6 }); for (let i = 0; i < 6; i++) { const y = 1.0 + i * .28; k.tube([[.05, y, -.04], [-.03, y, -.05], [-.05, y, 0], [-.03, y, .05], [.05, y, .04], [.055, y, 0], [.05, y, -.04]], .009, '#8a6a42', { seg: 4 }); } k.box(.05, .06, .03, '#6a4c30', { x: -1.12, y: .88, r: .01 }); return k; };
const furlKit = (c) => { const k = new Kit('furl'); const P = [], R = []; for (let i = 0; i <= 9; i++) { P.push([-.02 - i * .13, .985 + i * .009 + sin(i * 1.7) * .012, 0]); R.push(.075 - i * .003 + sin(i * 2.3) * .008); } k.tube(P, R, c, { seg: 8, shade: .2 }); for (let i = 1; i < 6; i++) k.tube([[-i * .2, 1.09, -.02], [-i * .2 + .01, 1.0, .08], [-i * .2, .9, 0], [-i * .2 - .01, 1.0, -.08], [-i * .2, 1.09, .01]], .008, ROPE, { seg: 4 }); return k; };

/** The sail's picture: cloth sewn in panels, washed thin, mended, and whatever you had painted on it. */
function sailTexture(look) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d', { willReadFrequently: true }), R = rng('sail' + look.sail + look.motif), S = (GARDEN_BOAT_LOOKS.sail[look.sail] || GARDEN_BOAT_LOOKS.sail[0]).c, F = GARDEN_BOAT_LOOKS.flag[look.flag] || '#d8452a', M = look.motif, W = 256, HH = 384;
  x.fillStyle = S; x.fillRect(0, 0, W, HH); for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? 'rgba(80,50,20,.05)' : 'rgba(255,255,255,.07)'; x.save(); x.translate(0, i * 60 - 20); x.rotate(-.08); x.fillRect(-20, 0, 320, 60); x.fillStyle = 'rgba(70,45,20,.32)'; x.fillRect(-20, 0, 320, 1.6); x.fillStyle = 'rgba(255,255,255,.25)'; for (let q = 0; q < 40; q++) x.fillRect(q * 8, 4, 4, 1.4); x.restore(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,60,30,${.02 + R() * .04})`; x.beginPath(); x.ellipse(R() * W, R() * HH, 10 + R() * 40, 8 + R() * 30, R() * 3, 0, 7); x.fill(); }
  const cx = 128, cy = 208, disc = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }, ink = '#2b2622', el = (a, b, p, q, col, ro) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx + a, cy + b, p, q, ro || 0, 0, 7); x.fill(); };
  if (look.sail === 14) { x.fillStyle = '#a8382a'; x.fillRect(0, 120, W, 26); x.fillStyle = '#2f5f86'; x.fillRect(0, 152, W, 14); }
  if (M === 1) { x.fillStyle = F; x.save(); x.translate(0, 150); x.rotate(-.08); x.fillRect(-20, 0, 320, 34); x.fillRect(-20, 48, 320, 10); x.restore(); }
  else if (M === 2) { for (const [a, b, w, h, col, ro] of [[-50, 60, 70, 56, F, .1], [30, -40, 52, 60, '#c9b48a', -.12], [-20, -110, 40, 36, '#7f94a0', .2]]) { x.save(); x.translate(cx + a, cy + b); x.rotate(ro); x.fillStyle = col; x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = 'rgba(40,25,15,.7)'; x.lineWidth = 2; x.setLineDash([6, 5]); x.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8); x.restore(); } }
  else if (M === 3) { x.strokeStyle = '#d99a26'; x.lineWidth = 7; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, l = i % 2 ? 78 : 64; x.beginPath(); x.moveTo(cx + cos(a) * 46, cy + sin(a) * 46); x.lineTo(cx + cos(a + .08) * l, cy + sin(a + .08) * l); x.stroke(); } disc(40, '#f0bf3e'); for (const s of [-1, 1]) el(s * 14, -6, 4, 6, ink); x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 14, cy + 16); x.lineTo(cx + 14, cy + 14); x.stroke(); }
  else if (M === 4) { el(0, 26, 40, 66, '#7d868a', .25); el(-14, -44, 26, 24, '#8e969a'); el(-20, -36, 13, 10, '#b9bfc0'); el(-22, -40, 5, 4, ink); for (const s of [-1, 1]) el(-14 + s * 11, -50, 4, 5, ink); el(34, 84, 26, 10, '#6c7579', -.5); }
  else if (M === 5) { el(0, 14, 34, 58, ink); el(0, 26, 22, 44, '#f4efe2'); el(0, -46, 25, 24, ink); el(4, -42, 17, 16, '#f4efe2'); x.fillStyle = '#e8742c'; x.beginPath(); x.moveTo(cx + 12, cy - 56); x.quadraticCurveTo(cx + 58, cy - 48, cx + 48, cy - 22); x.lineTo(cx + 12, cy - 30); x.fill(); x.fillStyle = '#3d5a78'; x.fillRect(cx + 12, cy - 54, 9, 24); el(4, -46, 4, 4, ink); for (const s of [-1, 1]) el(s * 13, 78, 11, 6, '#e8742c'); }
  else if (M === 6) { el(-26, -34, 34, 20, 'rgba(240,246,250,.85)', .6); el(28, -36, 34, 20, 'rgba(240,246,250,.85)', -.6); el(0, 10, 30, 46, '#eab533'); x.fillStyle = ink; for (const y of [-8, 12, 32]) x.fillRect(cx - 29, cy + y, 58, 10); el(0, -40, 17, 15, ink); }
  else if (M === 7) { x.fillStyle = F; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, r = i % 2 ? 26 : 62; x[i ? 'lineTo' : 'moveTo'](cx + cos(a) * r, cy + sin(a) * r); } x.fill(); }
  // numbers a sailmaker would sew on. Nobody has asked what they count
  x.fillStyle = 'rgba(40,32,26,.55)'; x.font = 'bold 26px Georgia'; x.fillText('4 of 3', 18, 60);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
function nameTexture(name, col) { const c = document.createElement('canvas'); c.width = 256; c.height = 48; const x = c.getContext('2d', { willReadFrequently: true }); x.font = 'italic bold 34px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 5; x.strokeStyle = 'rgba(20,16,12,.55)'; x.strokeText(name, 128, 25, 244); x.fillStyle = col; x.fillText(name, 128, 25, 244); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const SU = 8, SV = 11, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c1 = new THREE.Vector3(), _qa = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0), YUP = new THREE.Vector3(0, 1, 0);
/* a rope that runs between two moving points: a thin rod, stretched */
const ropeGeo = () => { if (!SEA.rope) { const k = new Kit('line'); k.cyl(.009, .009, 1, '#d8c8a0', { seg: 4, r: .001 }); SEA.rope = k.build(); } return SEA.rope; };
const lay = (m, a, b) => { _c1.subVectors(b, a); const l = _c1.length() || .001; m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(YUP, _c1.multiplyScalar(1 / l)); };

class SeaBoat {
  constructor(type, look) {
    const T = this.T = GARDEN_BOATS[type], H = this.H = _gseaH() / GARDEN_WORLD.cellW; this.type = type; this.look = Object.assign({ stage: 1, hull: 0, sail: 0, motif: 0, flag: 0, name: '' }, look); this.sig = SeaBoat.sig(type, this.look);
    const root = this.root = new THREE.Group(), g = this.tilt = new THREE.Group(); root.add(g); root.rotation.order = g.rotation.order = 'YXZ'; const q = hullKit(type, T, H, this.look), G = this.G = q.G, st = this.look.stage; const add = (k, p, m) => { const n = V.mesh(k, m); (p || g).add(n); return n; }; add(q.k);
    this.ph = 0; this.sheet = 0; this.boom = 4; this.lee = 1; this.heel = 0; this.pitch = 0; this.fill = 0; this.flap = 0; this.helmSide = 1; this.steer = 0; this.dip = 0;
    this.seats = T.seats.map((s, i) => { const n = new THREE.Object3D(); n.position.set(s.at * G.L, type === 'canoe' ? .13 : .15, 0); n.rotation.y = s.act === 'row' ? -PI / 2 : PI / 2; n.R = new THREE.Vector3(-.09, .15, .2); n.L = new THREE.Vector3(.09, .15, .2); n.lean = 0; n.act = s.act; n.i = i; g.add(n); return n; });
    if (type !== 'canoe' && !(type === 'dinghy' && !st)) { const x = SEA.lock * H, t = x / (G.L / 2); this.oars = [1, -1].map(s => { const n = add(oarKit()); n.rotation.order = 'YXZ'; n.position.set(x, G.sy(t) + .06, s * G.hb(t)); n.side = s; return n; }); }
    if (type === 'canoe') this.pads = [0, 1].map(i => { const n = add(paddleKit(i), this.seats[i]); n.side = i ? 1 : -1; return n; });
    if (type === 'dinghy' && st) { this.tiller = new THREE.Group(); this.tiller.position.set(-G.L / 2 - .02, G.sy(-1), 0); add(tillerKit(H, G), this.tiller); g.add(this.tiller); }
    if (type === 'dinghy' && st >= 2) this.rig(add);
    if (this.look.name) { const m = new THREE.MeshLambertMaterial({ map: nameTexture(this.look.name, '#f3e7c6'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), w = Math.min(.62, .1 + this.look.name.length * .045), geo = new THREE.PlaneGeometry(w, w * .19); this.own = [m, geo]; for (const s of [1, -1, 0]) { const n = new THREE.Mesh(geo, m), a = s ? G.pt(.42, .9, .034) : G.pt(-1, .66); n.position.set(s ? a[0] : a[0] - .03, a[1], s * a[2]); if (s) { const b = G.pt(.5, .9, .034), c = G.pt(.34, .9, .034), an = Math.atan2(c[2] - b[2], b[0] - c[0]); n.rotation.y = s > 0 ? an : PI - an; } else n.rotation.y = -PI / 2; g.add(n); } }
    g.traverse(n => { if (n.isMesh && !n.material.transparent) { n.castShadow = n.receiveShadow = true; } });
  }
  /** Her hull, a few milliseconds a picture, before she is asked for. True: new SeaBoat(type, look) has it now. */
  static soon(type, look, ms) {
    look = Object.assign({ stage: 1, hull: 0, sail: 0, motif: 0, flag: 0, name: '' }, look); const sig = SeaBoat.sig(type, look); let q = SEA.soon.get(sig); if (q && q.k) return true; if (!q) { SEA.soon.clear(); SEA.soon.set(sig, q = { L: {} }); }
    q.L.until = performance.now() + ms; try { q.k = V.sliceMake(q.L, 'sea-' + type, { seed: String(look.stage || 0), T: GARDEN_BOATS[type], H: _gseaH() / GARDEN_WORLD.cellW, look }); } catch (e) { if (e !== V.PAUSE) throw e; } return false;   // (the rest of her in the next picture)
  }
  static sig(type, l) { return [type, l.stage, l.hull, l.sail, l.motif, l.flag, l.name].join('|'); }
  rig(add) {
    const G = this.G, x = this.T.mastAt * G.L, B = this.boomN = new THREE.Group(); B.position.set(x, 0, 0); this.tilt.add(B); add(boomKit(), B); this.furl = add(furlKit((GARDEN_BOAT_LOOKS.sail[this.look.sail] || GARDEN_BOAT_LOOKS.sail[0]).c), B);
    const g = new THREE.BufferGeometry(), n = (SU + 1) * (SV + 1), uv = new Float32Array(n * 2), I = []; this.P0 = new Float32Array(n * 3); for (let j = 0; j <= SV; j++) for (let i = 0; i <= SU; i++) { const u = i / SU, v = j / SV, q = j * (SU + 1) + i, roach = sin(v * PI) * .07 * u; this.P0.set([lerp(-.045, lerp(-1.16, -.76, v), u) - roach + (1 - u) * 0, lerp(lerp(.93, 1.0, u), lerp(2.58, 3.3, u), v) - sin(u * PI) * .05 * (1 - v), 0], q * 3); uv[q * 2] = u; uv[q * 2 + 1] = v; if (i < SU && j < SV) I.push(q, q + 1, q + SU + 1, q + 1, q + SU + 2, q + SU + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P0.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(-.5, 2, 0), 2); this.sailM = patch(new THREE.MeshLambertMaterial({ map: sailTexture(this.look), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .0 }), { key: 'seasail', noSnow: true }); this.sail = new THREE.Mesh(g, this.sailM); B.add(this.sail);
    // the pennant: it always tells the truth about the wind
    const pg = new THREE.BufferGeometry(), pn = 18, pc = new Float32Array(pn * 3), C = new THREE.Color(GARDEN_BOAT_LOOKS.flag[this.look.flag] || '#d8452a'), pi = []; for (let i = 0; i < pn; i++) { pc.set([C.r, C.g, C.b], i * 3); if (i < pn - 2 && i % 2 === 0) pi.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pn * 3), 3)); pg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pn * 3).fill(.57), 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3)); pg.setIndex(pi); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); this.pen = new THREE.Mesh(pg, cloth); this.pen.position.set(x + .015, SEA.mastH + .0, 0); this.tilt.add(this.pen);
    this.line = new THREE.Mesh(ropeGeo(), mats.solid); this.tilt.add(this.line); this.line.userData.shared = true;
  }
  /** One frame of her. */
  frame(dt, t, st) {
    const G = this.G, T = this.T, v = st.v || 0, sp = abs(v), calm = st.calm, rate = 1 - Math.exp(-dt * 3.2); this.steer = lerp(this.steer, clamp((st.turn || 0) / 60, -1, 1), 1 - Math.exp(-dt * 5));
    let heel = 0, pitch = clamp(v * .008, -.02, .03), lift = 0;
    /* the sail: out to the lee side, filled when it draws, shaking when it does not */
    if (this.boomN) {
      const rel = st.rel || 0, off = abs(rel) * 180 / PI, side = sin(rel) >= 0 ? -1 : 1; if (off > 4 && off < 176) this.lee += (side - this.lee) * (1 - Math.exp(-dt * 2.6)); const up = st.up ? 1 : 0, want = up ? clamp((off - 32) * .6, 5, 80) : 3; this.boom += (want - this.boom) * (1 - Math.exp(-dt * 2.4));
      const draw = up && off >= 40 ? clamp(st.k * (sp < .15 ? .45 : 1), 0, 1.4) : 0, luff = up && off < 40 ? 1 : up && sp < .15 ? .35 : 0; this.fill = lerp(this.fill, draw, rate); this.flap = lerp(this.flap, luff * clamp(st.k, .25, 1.2), rate); const an = this.lee * this.boom * PI / 180 + (calm ? 0 : sin(t * 7) * .03 * this.flap + sin(t * 1.1 + 2) * .012); this.boomN.rotation.y = an;
      this.sail.visible = !!up; this.furl.visible = !up; if (up) { const P = this.sail.geometry.attributes.position, A = P.array, Q = this.P0, be = this.fill * .34 * this.lee, fl = calm ? 0 : this.flap; for (let j = 0; j <= SV; j++) for (let i = 0; i <= SU; i++) { const q = (j * (SU + 1) + i) * 3, u = i / SU, w = j / SV, b = sin(Math.pow(u, .75) * PI) * (.35 + .65 * sin((.12 + w * .8) * PI)); A[q] = Q[q] + abs(be) * b * .08; A[q + 1] = Q[q + 1]; A[q + 2] = be * b * 1.15 + be * u * w * .5 + fl * u * (.09 * sin(u * 8 - t * 15 + w * 2.5) + .05 * sin(w * 9 + t * 11)) + this.fill * .012 * sin(u * 16 - t * 9 + w * 5) * u; } P.needsUpdate = true; this.sail.geometry.computeVertexNormals(); }
      heel = this.lee * clamp(this.fill * (off > 38 && off < 130 ? .2 : .07), 0, .3); pitch -= this.fill * .015;
      const pa = this.pen.geometry.attributes.position.array, k = clamp(st.k, .12, 1.3), ca = -cos(rel), sa = -sin(rel); for (let i = 0; i < 9; i++) { const u = i / 8, d = u * .62 * (.45 + .55 * Math.min(1, k)), y = -u * .28 * (1 - Math.min(1, k)), w = calm ? 0 : sin(u * 7 - t * (6 + k * 6)) * .07 * u, h = .075 * (1 - u * .85); for (const s of [0, 1]) pa.set([ca * d - sa * w, y + (s ? -h : h), sa * d + ca * w], (i * 2 + s) * 3); } this.pen.geometry.attributes.position.needsUpdate = true;
    }
    /* she lies to the sea */
    const sw = calm ? 0 : st.swell || .5; this.heel = lerp(this.heel, heel + (st.weight || 0) * .05, rate); this.pitch = lerp(this.pitch, pitch, rate); const n = st.dry ? 0 : sw; this.tilt.rotation.x = this.heel + n * (.022 * sin(t * 1.25 + this.root.position.x) + .01 * sin(t * 2.3)); this.tilt.rotation.z = this.pitch + n * .016 * sin(t * 1.05 + 1.3); this.tilt.position.y = abs(this.heel) * G.B * .34 + n * .016 * sin(t * 1.5 + this.root.position.z) + lift;
    this._oars(dt, t, st, v, sp); this._pads(dt, t, st, v, sp); this._helm(dt, t, st);
  }
  /** The oars, and the rower's two hands on them. A stroke: in at the catch, drawn through, out, and away over the water. */
  _oars(dt, t, st, v, sp) {
    if (!this.oars) return; const on = st.row, i = this.seats.findIndex(s => s.act === 'row' || s.act === 'helm'), seat = this.seats[i], pull = sp > .12 || abs(st.turn || 0) > 14; if (on && pull) { const was = this.ph; this.ph = (this.ph + dt * (.42 + Math.min(3, sp) * .13) * (v < -.05 ? -1 : 1) + 1) % 1; if (was > .5 && this.ph < .5 && v >= -.05 || was < .02 && this.ph > .5) this.dip = 1; }
    const p = this.ph, dr = p < .5, k = dr ? p / .5 : (p - .5) / .5, e = k * k * (3 - 2 * k), ph = on && pull ? (dr ? lerp(.62, -.52, e) : lerp(-.52, .62, e)) : .12, wet = on && pull ? (dr ? sstep(0, .1, k) * sstep(1, .9, k) : 0) : 0, up = on && pull ? (dr ? 0 : sin(k * PI) * .1) : 0, sq = on && pull ? (dr ? 1 - sstep(.92, 1, k) : sstep(.78, 1, k)) : 0;   /* (the blade stands upright in the water and lies flat on its way back) */
    for (const n of this.oars) { const diff = pull ? 1 : 0, tu = this.steer * n.side * .22 * diff; if (on) { n.rotation.y = (n.side > 0 ? 0 : PI) + n.side * (ph - tu); n.rotation.x = lerp(.13, .33, wet) - up; n.rotation.z = -sq * PI / 2 * n.side; n.position.x = SEA.lock * this.H; n.position.y = this.G.sy(-.1) + .06; n.position.z = n.side * this.G.hb(-.1); } else { n.position.set(-.18, .2, n.side * (this.G.hb(0) * .56)); n.rotation.set(0, PI / 2 + n.side * .04, 0); n.position.x = -.32; } n.updateMatrix(); }
    if (this.type === 'dinghy' && seat) { const c = this.seats[1]; if (on) { seat.position.set(.02 * this.G.L, .15, 0); seat.rotation.y = -PI / 2; c.position.set(-.33 * this.G.L, .15, this.G.hb(-.55) - .16); c.rotation.y = PI / 2 + .7; c.lean = 0; c.R.set(-.09, .1, .2); c.L.set(.1, .1, .16); } else c.position.x = this.T.seats[1].at * this.G.L; }
    if (!on || !seat) return; seat.lean = lerp(seat.lean, pull ? (dr ? lerp(.36, -.34, sstep(-.1, .8, k)) : lerp(-.34, .36, sstep(.22, .96, k))) : .04, 1 - Math.exp(-dt * 26));   /* the legs and the back first, the arms last; then the arms away before the back follows */ seat.updateMatrix(); _a.set(0, 0, 0); const M = SEA.m || (SEA.m = new THREE.Matrix4()); M.copy(seat.matrix).invert(); for (const n of this.oars) { const h = n.side > 0 ? seat.L : seat.R; h.set(0, 0, -.42).applyMatrix4(n.matrix).applyMatrix4(M); }
    seat.effort = pull && dr ? 1 : 0;
  }
  /** The paddles: one side each; alone, a change of side every few strokes. */
  _pads(dt, t, st, v, sp) {
    if (!this.pads) return; const who = st.pad || [], go = sp > .1 || abs(st.turn || 0) > 10; if (go && (who[0] || who[1])) { const was = this.ph; this.ph = this.ph + dt * (.5 + Math.min(2.5, sp) * .13) * (v < -.05 ? -1 : 1); if (Math.floor(was + .02) !== Math.floor(this.ph + .02)) this.dip = 1; if (who[0] !== who[1] && Math.floor(was / 5) !== Math.floor(this.ph / 5)) this.sw = -(this.sw || 1); }
    const p = ((this.ph % 1) + 1) % 1; this.pads.forEach((n, i) => {
      const seat = this.seats[i]; if (!who[i]) { n.position.set(.17, -.05, i ? .3 : -.2); n.quaternion.setFromAxisAngle(_a.set(1, 0, 0), i ? -1.5 : 1.5); return; } const alone = !(who[0] && who[1]), sd = alone ? (n.now = lerp(n.now == null ? 1 : n.now, this.sw || 1, 1 - Math.exp(-dt * 5))) : (n.now = lerp(n.now == null ? n.side : n.now, n.side, 1 - Math.exp(-dt * 5)));
      const dr = p < .5, k = dr ? p / .5 : (p - .5) / .5, e = k * k * (3 - 2 * k), run = go ? 1 : 0, z = run ? (dr ? lerp(.72, -.18, e) : lerp(-.18, .72, e)) : .5, y = run ? (dr ? -.24 - sin(k * PI) * .08 : -.2 + sin(k * PI) * .24) : .06; _b.set(sd * .47, y, z); _a.set(sd * (run ? .1 : -.02), run ? .56 + (dr ? 0 : sin(k * PI) * .05) : .42, run ? lerp(.3, .12, dr ? e : 1 - e) : .1); n.position.copy(_a); _c1.subVectors(_b, _a).normalize(); n.quaternion.setFromUnitVectors(DOWN, _c1);
      const top = sd > 0 ? seat.R : seat.L, low = sd > 0 ? seat.L : seat.R; top.copy(_a); low.copy(_a).addScaledVector(_c1, .5); seat.lean = lerp(seat.lean, run ? (dr ? lerp(.34, .02, e) : lerp(.02, .34, e)) : .04, 1 - Math.exp(-dt * 12)); seat.twist = run ? sd * lerp(-.3, .25, dr ? e : 1 - e) : 0; seat.effort = run && dr ? 1 : 0; });
  }
  /** Whoever steers sits up to windward with a hand behind them on the tiller; the sheet runs to the crew, or to their other hand. */
  _helm(dt, t, st) {
    if (this.type !== 'dinghy') return; const G = this.G; if (this.tiller) this.tiller.rotation.y = -this.steer * .5; if (st.row || !this.tiller) return;
    const want = this.boomN && st.up ? -Math.sign(this.lee || 1) : 1; this.helmSide += (want - this.helmSide) * (1 - Math.exp(-dt * 2.8)); const s = this.helmSide, sg = s >= 0 ? 1 : -1, H0 = this.seats[0], C0 = this.seats[1], hike = clamp(this.fill, 0, 1.2) * .16; H0.duck = 1 - Math.min(1, abs(s));
    H0.position.set(this.T.seats[0].at * G.L, .15, s * (G.hb(-.55) - .16)); H0.rotation.y = PI / 2 + s * .75; H0.lean = -hike - .02 + H0.duck * .5; H0.updateMatrix(); const M = SEA.m || (SEA.m = new THREE.Matrix4()); this.tiller.updateMatrix(); M.copy(H0.matrix).invert(); _a.set(.56, .13, 0).applyMatrix4(this.tiller.matrix).applyMatrix4(M); const back = sg > 0 ? H0.R : H0.L, fore = sg > 0 ? H0.L : H0.R; back.copy(_a); fore.set(sg * .05, .2, .24);
    C0.position.z = (st.crew ? s * .16 : 0); C0.rotation.y = PI / 2 + s * .5; C0.lean = -hike * .7 + H0.duck * .55; C0.updateMatrix(); if (!this.line) return; this.line.visible = !!st.up; if (!st.up) return;
    this.boomN.updateMatrix(); _b.set(-1.12, .88, 0).applyMatrix4(this.boomN.matrix); const pull = st.trim ? .1 + .08 * sin(t * 9) : 0; const S = st.crew ? C0 : H0; if (st.crew) { C0.R.set(-.06, .24 + pull * .5, .24 - pull); C0.L.set(.06, .19 - pull * .4, .3 + pull * .3); fore.set(sg * .09, .1, .17); } const h = st.crew ? C0.R : fore; _a.copy(h).applyMatrix4(S.matrix); lay(this.line, _a, _b);
  }
  dispose() { this.root.removeFromParent(); this.root.traverse(n => { if (n.geometry && n.geometry !== SEA.rope) n.geometry.dispose(); }); if (this.sailM) { this.sailM.map.dispose(); this.sailM.dispose(); } if (this.own) { this.own[0].map.dispose(); this.own[0].dispose(); } }
}
V.SeaBoat = SeaBoat;

/* ---------- the bodies in a boat: the hands go where the boat says (a._sea is the seat) ---------- */
/** A hand sent to a point of the seat's frame, the lean and turn of the back taken off first, for a body of any size. */
function grab(A, a, n, q, e) {
  const s = n === 'L' ? 1 : -1, m = a.m, tl = a.o.tall || 1; let x = q.x / tl, y = (q.y - .07) / tl, z = q.z / tl; const w = A.ty + A.hipRy, cw = cos(w), sw = sin(w), x1 = x * cw - z * sw, z1 = x * sw + z * cw, l = A.tx + A.hipRx, cl = cos(l), sl = sin(l), y2 = y * cl + z1 * sl, z2 = -y * sl + z1 * cl; reach(A, a, n, [(x1 - s * m.sx) / m.al + s * .122, (y2 - m.sh) / m.al + .325, z2 / m.al], e);
}
const SAT = { lLx: -1.42, lRx: -1.38, sL: 1.2, sR: 1.12, lLz: .12, lRz: -.12 }, BR = { lLx: -1.3, lRx: -1.34, sL: .72, sR: .78, lLz: .1, lRz: -.1 };
const seated = (id, set, fn, ex, quick) => pose(id, { still: 1, quick: quick || 16, ex, set, f(A, t, a, s) { const q = a._sea; if (!q) return; A.tx = q.lean || 0; A.ty = q.twist || 0; fn(A, t, a, q); } });
seated('searow', BR, (A, t, a, q) => { A.hipRx = A.tx * .28; A.tx *= .8; A.hx = -A.tx * .7 - .04; A.sL += A.tx * .5; A.sR += A.tx * .5; grab(A, a, 'R', q.R, -.3); grab(A, a, 'L', q.L, .3); A.gL = A.gR = 1; }, 'effort', 90);
seated('seahelm', SAT, (A, t, a, q) => { A.hy = -.75 * Math.sign(q.rotation.y - PI / 2 || 1) + sin(t * .4) * .25; A.hx = -.1 - (q.lean || 0) * .5 + (q.duck || 0) * .3; grab(A, a, 'R', q.R, -.35); grab(A, a, 'L', q.L, .35); A.gL = A.gR = 1; }, 'calm');
seated('seatrim', SAT, (A, t, a, q) => { A.hy = -.4 * Math.sign(q.rotation.y - PI / 2 || 1); A.hx = -.35 + sin(t * .7) * .05; grab(A, a, 'R', q.R, -.4); grab(A, a, 'L', q.L, .4); A.gL = A.gR = 1; }, 'effort');
seated('seapaddle', Object.assign({}, SAT, { lLx: -1.2, lRx: -1.2, sL: 1.75, sR: 1.75, lLz: .22, lRz: -.22 }), (A, t, a, q) => { A.hx = -A.tx * .6; A.hy = -A.ty * .7; grab(A, a, 'R', q.R, -.3); grab(A, a, 'L', q.L, .3); A.gL = A.gR = 1; }, 'calm');
seated('seasit', SAT, (A, t, a) => { setTo(A, a, { R: [-.08, .08, .2], L: [.13, .06, .06], eR: -.3, eL: .5 }); A.tx = -.04 + sin(t * .9) * .02; A.hy = sin(t * .33) * .7; A.hx = -.04; }, 'calm');
seated('seahold', SAT, (A, t, a) => { setTo(A, a, { R: [-.12, .62, .08], L: [.12, .62, .08] }); A.tx = -.08; A.hx = -.24; A.hz = sin(t * 3) * .06; }, 'laugh');
/* a rod instead of the oars: back and over for the cast, still for the wait, bent and winding for the fight */
seated('seafish', SAT, (A, t, a) => { const tk = a._ftk || 0; A.sL = 1.2 + tk * .95; A.sR = 1.12 + tk * .95; /* (turned across a narrow boat, the feet go back under the seat, not out through her side) */ const st = a._fst, u = V.t - (a._fishAt || 0); A.ty = a._ftw || 0; A.tx = .03; if (st === 'cast') { const b = u < .28 ? u / .28 : Math.max(0, 1 - (u - .28) / .16); setTo(A, a, { R: [-.1, .24 + b * .3, .26 - b * .26], L: [0, .18 + b * .3, .22 - b * .1] }); A.tx = .12 - b * .32; } else if (st === 'reel' || st === 'land') { const q = t * 13; A.tx = -.26 + sin(t * 5.5) * .07; setTo(A, a, { R: [-.08, .3, .2] }); reach(A, a, 'L', [cos(q) * .03, .22 + sin(q) * .035, .2], .35); } else { setTo(A, a, { R: [-.09, .2, .22], L: [.01, .13, .19] }); A.aRx += sin(t * 1.3) * .03; A.aLx += sin(t * 1.3) * .03; A.hx = .1 + sin(t * .6) * .05; } A.gL = A.gR = 1; }, 'calm');
const KNEEL = { lLx: -1.45, sL: 1.5, lRx: .1, sR: 1.55, kR: .5, tx: .28 };
pose('seamend', { d: .8, ex: 'effort', still: 1, k: [[0, Object.assign({}, KNEEL, { R: [-.12, .55, .16], L: [.08, .12, .32], tx: .16, hx: .1 })], [.38, { R: [-.02, .16, .36], tx: .4, hx: .02 }], [.5, { R: [-.03, .2, .34], tx: .36 }], [1, { R: [-.12, .55, .16], tx: .16, hx: .1 }]] });
pose('sealaunch', { d: .7, ex: 'effort', k: [[0, { tx: .5, R: [-.14, .3, .32], L: [.14, .3, .32], lLx: -.9, sL: .9, lRx: .35, sR: .2, hx: -.35 }], [.5, { tx: .72, R: [-.14, .3, .36], L: [.14, .3, .36], lLx: -.5, sL: .4, lRx: .62, sR: .2, hx: -.5 }], [1, { tx: .5, R: [-.14, .3, .32], L: [.14, .3, .32], lLx: -.9, sL: .9, lRx: .35, sR: .2, hx: -.35 }]] });
SEA.POSE = { row: 'searow', helm: 'seahelm', trim: 'seatrim', paddle: 'seapaddle', sit: 'seasit' };

/* ---------- places ---------- */
/** A slipway: y = 0 is the sea's face, z = 0 its lip, the ramp running down to +z. o.h: how high the ground stands behind it. */
V.model('sea-slipway', (k, o) => {
  const h = o.h == null ? .35 : o.h, W = 1.7, top = (z) => z < -1.3 ? h + .1 : lerp(h + .1, -.62, (z + 1.3) / 4), R = k.R;
  for (let r = 0, z = -2.3; z < 2.7; r++) { const d = .24 + R() * .08; let x = -W / 2 - R() * .08; while (x < W / 2) { const w = .22 + R() * .2, y = top(z + d / 2), wet = y < .06, s = Math.min(w, W / 2 + .08 - x); if (s > .08) k.group({ x: x + s / 2, y: y - .5 + (R() - .5) * .025, z: z + d / 2, rx: z < -1.3 ? 0 : .178, rz: (R() - .5) * .04 }, () => k.box(s - .02, .5, d - .015, wet ? (y < -.12 ? '#4f5a44' : '#6b6f52') : STONE[(R() * 4) | 0], { lite: 1, r: .02, vary: .08 })); x += w; } z += d; }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -2.2 + i * .52; k.box(.3, .55, .5, STONE[(i + (s > 0 ? 1 : 0)) % 4], { x: s * (W / 2 + .1), y: top(z) - .47, z, ry: (R() - .5) * .12, r: .04, lite: 1, vary: .1 }); }
  for (const s of [-1, 1]) { const p = []; for (let z = -2.1; z <= 2.5; z += .4) p.push([s * .3, top(z) + .045, z]); k.tube(p, .045, '#4b3a2a', { seg: 5 }); k.tube(p.map(q => [q[0], q[1] + .035, q[2]]), .016, '#8a7a58', { seg: 4 }); }
  for (let i = 0; i < 16; i++) { const z = .9 + R() * 1.3, x = (R() - .5) * W; weed(k, x, top(z) + .05, z, 2, .07); }
  // the winch at its head, and the cradle's chain
  k.group({ x: 0, z: -2.55, y: h + .1 }, () => { for (const s of [-1, 1]) { k.box(.07, .5, .3, OAK[2], { x: s * .34, r: .015 }); k.tube([[s * .34, .05, .14], [s * .34, .42, -.1]], .025, OAK[1], { seg: 5 }); } k.cyl(.09, .09, .6, OAK[3], { x: -.3, y: .38, rz: -PI / 2, seg: 10 }); for (let i = 0; i < 7; i++) k.tube(Array.from({ length: 9 }, (_, q) => { const a = q / 8 * TAU; return [-.2 + i * .06 + q * .006, .38 + cos(a) * .105, sin(a) * .105]; }), .015, ROPE, { seg: 4 }); k.tube([[.37, .38, 0], [.44, .38, 0], [.44, .6, .1], [.54, .6, .1]], .018, IRON, { seg: 5 }); k.tube([[0, .47, .06], [0, .2, .6], [0, .06, .9]], .013, ROPE, { seg: 4 }); });
  // the tide post: a notch for each great tide, with its year; the last is cut well over your head
  k.group({ x: W / 2 + .45, z: -.5, y: 0, rz: .03 }, () => { k.tube([[0, -.6, 0], [.01, .8, 0], [0, 1.95, 0]], [.075, .07, .06], GREY[1], { seg: 8 }); for (const y of [.42, .56, .61, .78, 1.7]) { k.brick(.17, .022, .02, '#2a2622', { y, z: .062 }); k.brick(.09, .05, .012, BONE, { x: .06, y: y + .035, z: .07 }); } weed(k, 0, .2, .05, 4, .2); k.cone(.075, .09, IRON, { y: 1.93, seg: 8 }); });
  // somebody's boots, set down neatly at the water's edge, toes to the sea
  for (const s of [0, 1]) k.group({ x: -.62 + s * .13, z: .32, y: top(.32) + .03, ry: s * .08 }, () => { k.tube([[0, .02, 0], [0, .1, -.01], [.005, .22, -.015]], [.045, .042, .05], '#3c4a3a', { seg: 8 }); k.box(.085, .055, .18, '#33402f', { z: .045, r: .025 }); });
  k.group({ x: -W / 2 - .3, z: -1.1, y: h * .7 }, () => { k.cyl(.11, .13, .22, '#8a3a2e', { seg: 10 }); k.cyl(.1, .1, .02, '#1b1b1e', { y: .2, seg: 10 }); k.tube([[.03, .2, 0], [.09, .42, .02]], .012, OAK[3], { seg: 4 }); });
});
/** The cradle a boat stands on, y = 0 the ramp under it. */
SEA.cradle = () => { const k = new Kit('cradle'); for (const x of [-.72, .62]) { k.box(.12, .09, .92, OAK[2], { x, y: .05, r: .02 }); for (const s of [-1, 1]) { k.group({ x, z: s * .34, y: .12, rx: s * -.5 }, () => k.box(.11, .26, .07, OAK[1], { r: .02 })); k.cyl(.07, .07, .05, IRON, { x, y: .07, z: s * .3 - .025, rx: PI / 2, seg: 9 }); } } for (const s of [-1, 1]) k.box(1.7, .07, .08, OAK[3], { y: .07, z: s * .3, r: .015 }); return k; };

/** A bell buoy: y = 0 the waterline. Its bell and all of it sway (81-sea-moves.js). */
V.model('sea-buoy', (k, o) => {
  const red = o.v ? '#3f5a4c' : '#a03a2c', R = k.R; k.turn([[0, -.42], [.3, -.36], [.52, -.12], [.55, .06], [.5, .2], [.22, .3], [0, .32]], red, { seg: 18, shade: .3 }); k.turn([[.555, -.02], [.575, .02], [.575, .08], [.55, .11]], '#2b2a2a', { seg: 18 }); k.turn([[.44, .225], [.46, .235], [.3, .285], [.29, .275]], BONE, { seg: 18 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; k.tube([[cos(a) * .4, .22, sin(a) * .4], [cos(a) * .3, .85, sin(a) * .3], [cos(a) * .12, 1.42, sin(a) * .12]], .024, '#54382e', { seg: 5 }); } for (const [y, r] of [[.62, .335], [1.05, .24]]) { const p = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; p.push([cos(a) * r, y, sin(a) * r]); } k.tube(p, .018, '#54382e', { seg: 4 }); }
  k.cyl(.14, .14, .03, '#54382e', { y: 1.42, seg: 10 }); k.cone(.17, .34, red, { y: 1.45, seg: 12 }); k.ball(.045, '#ffd27a', { y: 1.83, glow: 1.3, seg: 8, rows: 6 }); for (let i = 0; i < 14; i++) { const a = R() * TAU; weed(k, cos(a) * .5, -.02, sin(a) * .5, 1, .22); } for (let i = 0; i < 22; i++) { const a = R() * TAU, y = -.1 + R() * .1; k.cone(.02 + R() * .015, .02, '#d2cab8', { x: cos(a) * .55, y, z: sin(a) * .55, rz: -cos(a) * 1.4, rx: sin(a) * 1.4, seg: 5 }); }
  for (let i = 0; i < 5; i++) { const a = R() * TAU, r = R() * .3; k.box(.05, .006, .03, '#e8e4d8', { x: cos(a) * (.2 + r), y: .29 - r * .2, z: sin(a) * (.2 + r), ry: a }); }
  // a letterbox. The flap is worn bright
  k.group({ y: .1, z: .5, rx: -.32 }, () => { k.box(.24, .1, .03, '#2b2a2a', { r: .01 }); k.box(.18, .03, .02, BRASS, { y: .035, z: .018, r: .004 }); k.brick(.1, .05, .005, BONE, { x: .02, y: -.004, z: .024, rz: .2 }); }); k.tube([[-.5, .16, 0], [-.62, .05, .05], [-.6, -.2, .06]], .02, IRON, { seg: 5 });
});
SEA.bell = () => { const k = new Kit('bell'); k.turn([[0, 0], [.035, -.01], [.07, -.05], [.085, -.16], [.12, -.23], [.105, -.23], [.07, -.16], [0, -.04]], BRASS, { seg: 14 }); k.tube([[0, -.03, 0], [0, -.2, 0]], .01, IRON, { seg: 4 }); k.ball(.03, IRON, { y: -.22, seg: 7, rows: 5 }); return k; };

/** A canoe landing: y = 0 the water's face, z = 0 the bank; the stage runs out to +z. o.h: the bank's height. */
/* Nothing strewn (reeds, flowers) grows through a landing, a slip, or the boat lying off it. */
{ const m0 = V.maskAt; let L = null; V.maskAt = (x, y) => { const q = m0(x, y); if (!L) { try { L = gardenMore6().filter(r => r.kind === 'canoe-landing' || r.kind === 'slipway').map(r => { const f = (r.front || 0) * PI / 180; return [r.x + Math.cos(f) * 1, r.y + Math.sin(f) * 1]; }); } catch (e) { return q; } } for (const p of L) if ((x - p[0]) ** 2 + (y - p[1]) ** 2 < 3.6) { q.way = 1; break; } return q; }; }
V.model('sea-canoe-landing', (k, o) => {
  const h = o.h == null ? .3 : o.h, y = Math.max(.2, h * .8), R = k.R, end = 1.12;
  for (let i = 0; i < 9; i++) k.box(1.16 + (R() - .5) * .16, .045, .155, OAK[(i * 7) % 4], { x: (R() - .5) * .06, y: y + (i === 6 ? -.03 : 0), z: -.32 + i * .172, ry: (R() - .5) * .05, rz: (R() - .5) * .03, r: .01, lite: 1, vary: .1 });
  for (const s of [-1, 1]) { k.tube([[s * .46, y - .02, -.35], [s * .46, y - .03, end]], .04, OAK[2], { seg: 6 }); for (const [z, t] of [[.35, .1], [end, .42]]) { k.tube([[s * .56, -1.1, z], [s * .55, y + t, z + .01]], [.065, .055], GREY[1], { seg: 7 }); weed(k, s * .57, .02, z, 3, .16); } }
  k.tube([[.55, y + .3, end], [.5, y + .22, end + .12], [.42, y + .06, end + .05]], .014, ROPE, { seg: 4 });
  // the rack on the bank: two paddles, a third peg, and a lamp that somebody keeps lit
  k.group({ x: -.95, z: -.55, y: h - .05, ry: .35 }, () => { for (const s of [-1, 1]) k.tube([[s * .5, -.2, 0], [s * .48, .95, 0]], [.045, .038], OAK[1], { seg: 7 }); for (const yy of [.4, .85]) k.tube([[-.56, yy, 0], [.56, yy + .02, 0]], .028, OAK[2], { seg: 6 }); for (let i = 0; i < 3; i++) k.tube([[-.3 + i * .3, .86, .02], [-.3 + i * .3, .88, .09]], .012, IRON, { seg: 4 }); for (const [x, c] of [[-.3, '#8a4a34'], [0, '#5d7a4a']]) { k.tube([[x, .92, .06], [x + .01, .3, .07]], .015, OAK[3], { seg: 5 }); k.slab([[-.02, .3], [.02, .3], [.06, .16], [.04, -.08], [-.04, -.08], [-.06, .16]], .014, c, { x: x + .01, z: .07, bevel: .004 }); } k.box(.36, .2, .03, '#d9c79a', { x: .28, y: .46, z: .04, rz: .05, r: .008 }); for (let i = 0; i < 3; i++) k.brick(.24 - i * .05, .016, .006, '#3c2f24', { x: .27, y: .6 - i * .045, z: .058, rz: .05 }); k.tube([[.48, .9, 0], [.62, .97, 0], [.68, .9, 0]], .014, IRON, { seg: 4 }); k.lantern && k.lantern({ x: .68, y: .62, s: .8 }); });
  k.crook(.02);
});
/** The sailmaker's corner: a spar on trestles, cloth over the bench, the fid and the palm and the wax. Someone has been sewing something the size of a person. */
V.model('sea-yard', (k) => {
  for (const x of [-.75, .7]) k.group({ x }, () => { for (const s of [-1, 1]) k.tube([[0, 0, s * .22], [0, .52, s * .04]], .028, OAK[2], { seg: 5 }); k.box(.09, .05, .34, OAK[1], { y: .5, r: .01 }); }); k.tube([[-1.25, .59, 0], [0, .6, .01], [1.3, .58, 0]], [.045, .055, .03], '#b48c56', { seg: 8 });
  k.group({ x: .05, z: .62, ry: -.08 }, () => { for (const x of [-.55, .55]) for (const z of [-.16, .16]) k.box(.06, .42, .06, OAK[2], { x, z, lite: 1 }); k.box(1.3, .05, .44, OAK[3], { y: .42, r: .012 }); const S = []; for (let j = 0; j <= 8; j++) { const r = []; for (let i = 0; i <= 10; i++) { const u = i / 10, v = j / 8, e = Math.max(0, v - .55); r.push([-.5 + u * .95, .5 - e * .95 + sin(u * 9 + v * 4) * .018, -.2 + Math.min(v, .6) * .75 + sin(u * 7) * .02 * v]); } S.push(r); } k.sheet(S, '#e9dfc4', { shade: .1 }); k.tube([[-.25, .52, .22], [0, .53, .24], [.25, .5, .23]], .006, '#8a3a2e', { seg: 3 }); k.cyl(.04, .04, .06, '#c8a04a', { x: .5, y: .47, z: -.1, seg: 9 }); k.cone(.022, .2, OAK[1], { x: .42, y: .49, z: .1, rz: PI / 2, seg: 6 }); k.box(.09, .03, .07, '#6a4030', { x: -.5, y: .5, z: -.1, r: .01 }); });
  k.group({ x: -1.1, z: .5 }, () => { for (const [x, z, c] of [[0, 0, '#a8382a'], [.2, .08, '#2f5f86'], [.07, .2, '#d8b438']]) { k.cyl(.075, .075, .14, '#8d9294', { x, z, seg: 10 }); k.cyl(.068, .068, .01, c, { x, z, y: .137, seg: 10 }); } k.tube([[.0, .14, 0], [.06, .3, .02]], .01, OAK[3], { seg: 4 }); }); coil(k, 1.1, .02, .5, .15);
});
/** The rope of floats that keeps a boat out of the fast water. pts: world places along it, y the water's face. */
V.seaBoom = (a, b) => { const k = new Kit('boomrope'), n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .42)), p = [], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; for (let i = 0; i <= n; i++) { const t = i / n, s = sin(t * PI) * .45; p.push([a[0] + dx * t - dz / l * s, .015, a[2] + dz * t + dx / l * s]); } k.tube(p, .018, ROPE, { seg: 4 }); p.forEach((q, i) => { if (i % 4 === 3) { k.cyl(.075, .075, .22, '#8a5a34', { x: q[0], y: -.03, z: q[2] - .11, rx: PI / 2, seg: 8 }); } else k.ball(.075, i % 2 ? '#c8452e' : '#ece2ca', { x: q[0], y: .015, z: q[2], sy: .85, seg: 9, rows: 6 }); }); for (const q of [p[0], p[n]]) { k.tube([[q[0], -.8, q[2]], [q[0] + .02, .55, q[2]]], [.07, .06], GREY[1], { seg: 7 }); k.cyl(.075, .075, .04, IRON, { x: q[0] + .015, y: .44, z: q[2], seg: 8 }); } return V.mesh(k); };
}
