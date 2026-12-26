/* ============================================================
   THINGS THAT GROW OUT OF THE GARDEN: the larder shelf, the cider cask, the long table, the seed swap box, the colour chart, the bat
   box, the wild corner sign and name plates; what is in, on or under them now; wildflower patches; the lids that open on hives,
   compost bins, water butts and cold frames.
     V.STATE[model id] = {sig(c), make(k, c)}     what a thing holds at the moment, kept as its own small mesh on top of the model, made again
                                                  only when sig changes. c: {it, d (its row in the garden's model) or null, m, w, d3, uid}
     V.growJar(k, col, o)  V.growDish(k, code, o) a jar and a dish of food, the same ones on shelves, cloths, tables and in hands
     V.textPlate(lines, w, h, {ink, c})           a small readable board: a mesh with the words on it
   Attach by the kind of thing, never by where it stands.
   ============================================================ */
V.STATE = V.STATE || {};
{
const { sin, cos, PI } = Math, OAK = ['#7a5636', '#8d6843', '#a17c52', '#694a30'], DARK = '#463425', SLATES = ['#5a666e', '#4c585f', '#677178', '#707a74'], BONE = '#e4dac0', IRON = '#4a4c4e', BRASS = '#c2943c', M = V.model;
const pk = (k, L) => L[k.R() * L.length | 0], j = (k, a) => (k.R() - .5) * 2 * a;
const shadeOf = (c, f) => '#' + new THREE.Color(c).multiplyScalar(f).getHexString();
const tufts = (k, n, w, d) => { for (let i = 0; i < n; i++) { const a = k.R() * TAU, x = cos(a) * w, z = sin(a) * d; for (let q = 0; q < 4; q++) { const l = .08 + k.R() * .1, b = k.R() * TAU; k.tube([[x, -.01, z], [x + cos(b) * .02, l * .6, z + sin(b) * .02], [x + cos(b) * .06, l, z + sin(b) * .06]], [.011, .008, .002], pk(k, ['#66803f', '#7d9548', '#55703a']), { seg: 3 }); } } };
const plank = (k, x, y, z, w, h, d, i, o) => k.box(w, h, d, OAK[i % 4], Object.assign({ x, y, z, r: .01, lite: 1, vary: .08 }, o));

/* ---------- jars and dishes ---------- */
/** A jar of something, foot at 0, about .15 across: glass is its colour, a cloth cap (or a cork). */
const jar = V.growJar = (k, J, o) => k.group(o || {}, () => {
  const c = J.col || '#a8432c', cap = J.cap || '#c8403a', b = J.kind === 'cider' || J.kind === 'perry' || J.kind === 'cordial';
  if (b) { k.turn([[0, 0], [.056, 0], [.062, .02], [.06, .13], [.024, .18], [.022, .235], [.028, .24], [.026, .252], [0, .252]], c, { seg: 10, vary: 0, glow: .05 }); k.cyl(.02, .017, .035, '#c9a274', { y: .25, seg: 7 }); k.brick(.07, .05, .006, BONE, { y: .06, z: .06 }); return; }
  k.turn([[0, 0], [.064, 0], [.074, .018], [.074, .115], [.056, .14], [.056, .15], [0, .15]], c, { seg: 11, vary: 0, glow: .06 }); k.brick(.075, .048, .006, BONE, { y: .036, z: .072 }); k.brick(.05, .006, .004, '#6d5a44', { y: .058, z: .077 });
  k.turn([[.079, .128], [.063, .15], [.058, .172], [.03, .184], [0, .185]], cap, { seg: 9, vary: .04 }); k.turn([[.062, .143], [.067, .148], [.062, .153]], BONE, { seg: 9, vary: 0 });
});
const plate = (k, r, c) => k.turn([[0, 0], [r * .6, 0], [r, .02], [r * .97, .027], [r * .62, .012], [0, .012]], c || '#e6dcc6', { seg: 14, vary: .02 });
const bowl = (k, r, c, inn) => { k.turn([[0, 0], [r * .5, 0], [r * .92, .05], [r, .085], [r * .93, .088], [r * .86, .066], [0, .066]], c, { seg: 13, vary: .03 }); if (inn) k.cyl(r * .86, r * .86, .012, inn, { y: .063, seg: 13, r: 0 }); };
const fish = (k, o) => k.group(o, () => { k.ball(.05, '#9a8a70', { sx: 1.9, sy: .55, sz: .8, y: .03, seg: 8, rows: 6 }); k.slab([[0, -.03], [.06, -.045], [.045, 0], [.06, .045], [0, .03]], .012, '#7f705a', { x: .085, y: .03, rx: -PI / 2, bevel: 0 }); k.ball(.007, '#2c2a26', { x: -.07, y: .045, z: .02, seg: 5, rows: 3 }); });
const pie = (k, r, c, fill) => { k.turn([[0, 0], [r * .82, 0], [r, .055], [r * 1.03, .062], [0, .06]], '#8f8a80', { seg: 14, vary: 0 }); k.turn([[r * 1.04, .058], [r * 1.02, .085], [r * .86, .088], [r * .5, .112], [0, .118]], c, { seg: 14, vary: .07 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.ball(.018, shadeOf(c, 1.12), { x: cos(a) * r * .97, y: .082, z: sin(a) * r * .97, seg: 5, rows: 3 }); } for (const a of [.3, 1.35, 2.4]) k.brick(.05, .008, .014, fill, { x: cos(a) * .035, y: .112, z: sin(a) * .035, ry: -a }); };
const steamy = new Set(['fish-pie', 'fish-stew', 'big-stew', 'soup', 'broth', 'fish-feast', 'baked-fish']);
/* What each dish looks like, by its name; anything not here is a brown pie, which is also true of most villages. */
const DISH = {
  'fish-pie': (k) => { pie(k, .15, '#d3a566', '#7f9aa3'); k.slab([[-.03, 0], [.03, -.035], [.03, .035]], .01, '#b98745', { x: .13, y: .12, rx: -1.3, bevel: 0 }); k.ball(.03, '#9aa6a2', { y: .125, x: -.1, z: .02, sy: 1.6, seg: 6, rows: 5 }); k.ball(.008, '#26241f', { y: .145, x: -.1, z: .046, seg: 4, rows: 3 }); },   // (it looks at you)
  'fruit-pie': (k) => pie(k, .15, '#cf9a55', '#7a2e34'),
  'honey-cake': (k) => { plate(k, .15); k.cyl(.105, .11, .09, '#a8683a', { y: .012, seg: 13 }); k.turn([[.112, .09], [.114, .102], [.1, .112], [0, .114]], '#dd9f2e', { seg: 13, vary: 0, glow: .06 }); for (let i = 0; i < 5; i++) k.ball(.017, '#dd9f2e', { x: cos(i * 1.4) * .108, y: .07 - (i % 3) * .015, z: sin(i * 1.4) * .108, sy: 1.8, seg: 5, rows: 4 }); },
  pancakes: (k) => { plate(k, .15); for (let i = 0; i < 6; i++) k.cyl(.105 - (i % 2) * .008, .105, .02, i % 2 ? '#d9a85c' : '#c48d45', { x: j(k, .012), y: .012 + i * .019, z: j(k, .012), seg: 12, r: .008 }); k.box(.045, .02, .045, '#f0dc92', { y: .128, ry: .5, r: .006 }); },
  bread: (k) => { k.box(.34, .018, .2, OAK[2], { r: .008 }); k.ball(.085, '#b77a3c', { sx: 1.55, sy: .85, y: .07, seg: 11, rows: 8, vary: .08 }); for (let i = -1; i <= 1; i++) k.box(.014, .012, .1, '#e6c48a', { x: i * .06, y: .132 - Math.abs(i) * .008, ry: .35, r: .004 }); },
  custard: (k) => bowl(k, .13, '#5f7f8c', '#e8c65a'),
  'herb-omelette': (k) => DISH.omelette(k, 1),
  omelette: (k, h) => { plate(k, .15); k.ball(.1, '#e3b948', { sx: 1.15, sz: .7, sy: .38, y: .03, seg: 11, rows: 6 }); if (h) for (let i = 0; i < 9; i++) k.brick(.018, .006, .01, '#54773c', { x: j(k, .08), y: .062, z: j(k, .035), ry: i }); },
  'fish-feast': (k) => { k.ball(.15, '#8d99a0', { sx: 1.35, sy: .12, y: .012, seg: 14, rows: 5 }); for (let i = 0; i < 3; i++) fish(k, { x: j(k, .02), y: .02, z: -.07 + i * .07, ry: (i - 1) * .2, s: 1.35 }); for (let i = 0; i < 4; i++) k.cyl(.024, .024, .008, '#e8cf4e', { x: -.13 + i * .085, y: .03, z: .1, seg: 8 }); },
  'baked-fish': (k) => { plate(k, .16, '#c9d3cf'); fish(k, { y: .015, s: 1.5, ry: .3 }); k.cyl(.024, .024, .008, '#e8cf4e', { x: .02, y: .075, z: .02, seg: 8 }); },
  'fish-stew': (k) => bowl(k, .14, '#7c4a35', '#b8652f'), soup: (k) => bowl(k, .13, '#4f6f60', '#c67a30'), broth: (k) => bowl(k, .13, '#8a6a4c', '#a9873f'),
  'big-stew': (k) => { k.turn([[0, .02], [.1, .02], [.145, .07], [.14, .14], [.15, .15], [.13, .15], [.125, .125], [0, .125]], IRON, { seg: 13 }); k.cyl(.125, .125, .01, '#8a4f28', { y: .12, seg: 13, r: 0 }); for (let i = 0; i < 6; i++) k.ball(.02, ['#d0762c', '#c9b06a', '#6f8a3a'][i % 3], { x: j(k, .08), y: .13, z: j(k, .08), sy: .6, seg: 5, rows: 3 }); k.tube([[.04, .1, 0], [.12, .24, .02]], .009, OAK[2], { seg: 5 }); },
  'fruit-salad': (k) => { bowl(k, .13, '#c9d3cf', '#c46a52'); for (let i = 0; i < 11; i++) k.ball(.026, ['#a83248', '#d9a63a', '#6f3a5c', '#8a9c3c', '#d3633a'][i % 5], { x: j(k, .075), y: .085, z: j(k, .075), seg: 6, rows: 5 }); },
  'petal-salad': (k) => { bowl(k, .13, '#b89a68', '#6d8a3f'); for (let i = 0; i < 12; i++) k.slab([[0, 0], [.02, .02], [0, .05], [-.02, .02]], .006, ['#d77a9a', '#6d8a3f', '#d9a63a', '#8a72a8'][i % 4], { x: j(k, .075), y: .08, z: j(k, .075), rx: -1.1, ry: i * 1.3, bevel: 0 }); },
  compost: (k) => { bowl(k, .13, '#8a5a3a', '#4b3828'); for (let i = 0; i < 7; i++) k.lump(.026, ['#5a4632', '#7a8a45', '#b5753a'][i % 3], { x: j(k, .07), y: .085, z: j(k, .07), det: 0 }); k.tube([[-.03, .08, .03], [0, .13, .035], [.03, .1, .03], [.05, .12, .03]], .009, '#d08a80', { seg: 5 }); },
};
const tea = (k, c) => { k.turn([[0, 0], [.055, 0], [.1, .055], [.092, .11], [.045, .14], [0, .145]], '#4f7a86', { seg: 12, vary: 0 }); k.ball(.016, '#e0578a', { y: .152, seg: 6, rows: 5 }); k.tube([[.08, .05, 0], [.13, .08, 0], [.15, .125, 0]], [.02, .015, .011], '#4f7a86', { seg: 6 }); k.tube([[-.085, .105, 0], [-.14, .1, 0], [-.13, .05, 0], [-.09, .04, 0]], .01, '#4f7a86', { seg: 5 }); k.turn([[0, 0], [.03, 0], [.042, .05], [.036, .05], [0, .045]], BONE, { x: .1, z: .12, seg: 9 }); k.cyl(.035, .035, .006, c, { x: .1, y: .044, z: .12, seg: 9, r: 0 }); };
/** A dish by the garden's own code: d_ a dish, j_ a jar, t_ a tea, h_ honey. */
const dish = V.growDish = (k, code, o) => k.group(o || {}, () => {
  const s = String(code || ''), t = s[0], id = s.slice(2); if (t === 'j' || t === 'h') { let J = null; try { J = typeof gardenGrowJar === 'function' ? gardenGrowJar(t === 'h' ? 'honey-' + (id || 'garden').replace(/^honey:?/, '').replace(/^$/, 'garden') : id) : null; } catch (e) { J = null; } plate(k, .11); jar(k, J || { kind: t === 'h' ? 'honey' : 'jam', col: t === 'h' ? '#d9952a' : '#a8324a', cap: '#c8403a' }, { y: .013, s: 1.15 }); return; }
  if (t === 't') { tea(k, '#a88a3a'); return; } if (id === 'flower-tea' || id === 'herb-tea') { tea(k, id === 'herb-tea' ? '#8a9a3a' : '#c9705a'); return; } (DISH[id] || ((q) => pie(q, .15, '#b98745', '#5a3a26')))(k);
});
V.dishSteams = (code) => steamy.has(String(code || '').slice(2)) || String(code)[0] === 't';

/* ---------- words on a board ---------- */
const TX = new Map();
/** A board w by h with lines of writing on its face, as big as they will go. Escaping is not needed: it is drawn, never parsed. */
V.textPlate = (lines, w, h, o) => {
  o = o || {}; const key = JSON.stringify([lines, w, h, o]); let q = TX.get(key);
  if (!q) {
    const H = 128, W = Math.round(H * w / h), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = o.c || '#e9dfc4'; g.fillRect(0, 0, W, H); g.globalAlpha = .16; g.strokeStyle = '#7a5a3a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, i * 20 + 6); g.bezierCurveTo(W * .3, i * 20, W * .6, i * 20 + 13, W, i * 20 + 5); g.stroke(); } g.globalAlpha = 1; g.fillStyle = o.ink || '#3b2c22'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length; lines.forEach((l, i) => { let s = Math.min(H / n * .74, 74); g.font = `700 ${s}px Georgia, serif`; const wd = g.measureText(l).width; if (wd > W * .9) { s *= W * .9 / wd; g.font = `700 ${s}px Georgia, serif`; } g.save(); g.translate(W / 2, H * (i + .5) / n + 2); g.rotate((i % 2 ? 1 : -1) * .012); g.fillText(l, 0, 0); g.restore(); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; q = { geo: new THREE.PlaneGeometry(w, h), mat: patch(new THREE.MeshLambertMaterial({ map: t }), { key: 'plate', noSnow: true, noRim: true }) }; TX.set(key, q); if (TX.size > 60) { const [a, b] = TX.entries().next().value; TX.delete(a); b.mat.map.dispose(); b.mat.dispose(); }
  }
  const m = new THREE.Mesh(q.geo, q.mat); m.userData.shared = true; m.receiveShadow = true; return m;
};

/* ---------- the larder shelf: an old dresser put out of the house, twelve places ---------- */
const SHELF = { y: [.5, .875], x: [-.63, -.385, -.13, .125, .375, .625], z: .06 };
M('larder-shelf', (k, o) => {
  const W = 1.62, D = .4;
  for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(.075, 1.36 + (z < 0 ? .08 : 0), .07, OAK[3], { x: s * W / 2, z: z * D / 2, y: -.02, r: .014 });
  k.box(W - .02, .43, D - .02, OAK[1], { y: .05, r: .012 }); for (const s of [-1, 1]) { k.box(W / 2 - .06, .33, .03, OAK[2], { x: s * (W / 4 - .012), y: .1, z: D / 2 + .005, r: .01, rz: s * .008 }); k.box(W / 2 - .2, .2, .02, OAK[1], { x: s * W / 4, y: .165, z: D / 2 + .022, r: .008 }); k.ball(.024, s > 0 ? BRASS : '#e0578a', { x: s * .07, y: .27, z: D / 2 + .035, seg: 7, rows: 5 }); }
  for (let i = 0; i < 6; i++) k.box(W / 6 - .008, .96, .024, OAK[(i * 3) % 4], { x: -W / 2 + W / 12 + i * W / 6, y: .47, z: -D / 2 + .01, r: .006, lite: 1, vary: .12, shade: .12 });
  k.box(W, .95, .012, '#33261c', { y: .47, z: -D / 2 - .008, r: .003 });
  for (const y of SHELF.y) { k.box(W + .02, .035, D, OAK[2], { y: y - .035, r: .008, rz: y > .6 ? -.012 : .006 }); k.box(W, .024, .016, OAK[3], { y: y, z: D / 2 - .012, r: .004 }); }
  k.group({ y: 1.4, z: -.05, rx: .2, rz: -.015 }, () => { k.box(W + .22, .035, D + .06, DARK, { r: .01 }); k.group({ y: .035 }, () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { if (r === 3 && i === 6) continue; k.box(.2, .022, .15, pk(k, SLATES), { x: -.82 + i * .204 + (r % 2) * .05, y: .012, z: -.17 + r * .115, r: .006, lite: 1, rx: .07, rz: j(k, .03), vary: .14 }); } }); });
  k.box(.2, .022, .19, SLATES[1], { x: .98, y: 0, z: .3, ry: .7, rx: .1, r: .006 });                         // (the one that came off)
  for (let i = 0; i < 5; i++) { const y = .1 + i * .3, x = -W / 2 - .03; k.tube([[x, y - .1, .19 - i * .02], [x - .03, y + .05, .2], [x + .01, y + .2, .19]], .012, '#5d4a34', { seg: 4 }); for (let q = 0; q < 6; q++) k.slab([[0, -.045], [.04, -.01], [.03, .03], [0, .05], [-.03, .03], [-.04, -.01]], .008, pk(k, ['#4f6b3a', '#3f5a34', '#6b8244']), { x: x + j(k, .06), y: y + j(k, .13), z: .22 + j(k, .03), rz: j(k, 1), ry: j(k, .5), bevel: 0 }); }
  k.lantern && k.lantern({ x: W / 2 + .03, y: 1.0, z: .27, s: .7 }); tufts(k, 5, W / 2, .24);
});
V.STATE['larder-shelf'] = {
  sig(c) { const L = shelfJars(c); return L.map(r => r.j + (r.s > c.m.now ? '~' : '')).join(); },
  make(k, c) { shelfJars(c).forEach((r, i) => { let J = null; try { J = gardenGrowJar(r.j); } catch (e) { J = null; } if (!J) return; const y = SHELF.y[i < 6 ? 0 : 1], x = SHELF.x[i % 6], set = r.s > c.m.now; jar(k, set ? Object.assign({}, J, { cap: '#cfc7b4' }) : J, { x, y, z: SHELF.z + (i % 2 ? .025 : 0), s: 1.12, ry: (hash2(i, 7) - .5) * .6 }); if (set) k.box(.15, .012, .15, '#eee6d2', { x, y: y + .205, z: SHELF.z, ry: .3, r: .005 }); }); },   // (still setting: a saucer cloth over it)
};
function shelfJars(c) { if (c.demo) return c.demo; if (typeof gardenGrowJarOrder !== 'function' || !c.d) return []; const rows = c.m.visit ? _gwlFriendJars(c.m, c.d) : _gwlJarsOn(_gdG().wd, c.uid); return gardenGrowJarOrder(rows).slice(0, 12); }

/* ---------- the cider cask, on its side; it weeps a little ---------- */
M('cider-cask', (k, o) => {
  for (const s of [-1, 1]) { k.box(.085, .2, .62, OAK[3], { x: s * .2, r: .014, rz: s * .05 }); k.box(.1, .12, .1, OAK[1], { x: s * .2, y: .16, z: .24, r: .02 }); k.box(.1, .12, .1, OAK[1], { x: s * .2, y: .16, z: -.24, r: .02 }); }
  k.box(.56, .06, .09, OAK[2], { y: .07, z: .2, r: .01, rz: .03 });
  k.group({ y: .46, rx: PI / 2, rz: .02, ry: 0 }, () => { k.group({ y: -.35 }, () => {
    const R = .27; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, c = OAK[(i * 7) % 4]; k.tube([[cos(a) * R * .84, 0, sin(a) * R * .84], [cos(a) * R * .985, .18, sin(a) * R * .985], [cos(a) * R * 1.02, .35, sin(a) * R * 1.02], [cos(a) * R * .985, .52, sin(a) * R * .985], [cos(a) * R * .84, .7, sin(a) * R * .84]], [.05, .056, .058, .056, .05], c, { seg: 5, vary: .1 }); }
    k.cyl(R * .86, R * .86, .66, OAK[1], { y: .02, seg: 15, vary: .02 }); for (const [y, r] of [[.05, .93], [.19, 1.08], [.49, 1.08], [.63, .93]]) k.turn([[R * r + .03, y], [R * r + .043, y + .012], [R * r + .043, y + .035], [R * r + .03, y + .047]], y === .19 ? '#7a4a34' : IRON, { seg: 18, vary: .05 });
  }); });
  for (let i = -2; i <= 2; i++) k.box(.09, .4 - Math.abs(i) * .05, .012, OAK[(i + 6) % 4], { x: i * .092, y: .26 + Math.abs(i) * .025, z: .345, r: .004, lite: 1 });
  k.group({ y: .3, z: .36 }, () => { k.tube([[0, 0, 0], [0, 0, .1]], .022, BRASS, { seg: 7 }); k.tube([[0, 0, .07], [0, -.07, .085]], .017, BRASS, { seg: 6 }); k.cyl(.03, .03, .02, '#a87c30', { y: -.01, z: .07, seg: 7 }); });
  k.cyl(.035, .03, .05, '#c9a274', { y: .77, seg: 7 }); k.turn([[0, 0], [.1, 0], [.115, .1], [.105, .1], [.092, .02], [0, .02]], OAK[2], { z: .5, seg: 11 }); k.cyl(.09, .09, .008, '#b87f2a', { y: .03, z: .5, seg: 11, r: 0 });
  for (let i = 0; i < 4; i++) k.ball(.05, ['#a8432c', '#c9923a', '#8f9a3c'][i % 3], { x: .34 + (i % 2) * .09, y: .045, z: .15 + (i >> 1) * .1, seg: 7, rows: 6 }); tufts(k, 4, .4, .36);
});
V.PARTS['cider-cask'] = () => { const k = new Kit('tap'); k.tube([[0, 0, 0], [0, .05, 0]], .011, BRASS, { seg: 5 }); k.box(.085, .022, .024, '#e0578a', { y: .045, r: .009 }); return [{ mesh: k, at: [0, .32, .43], name: 'tap' }]; };
const CASKF = ['#8f9a4a', '#a8923f', '#c98a2e', '#b06a24', '#7a2e34'];
V.STATE['cider-cask'] = {
  sig(c) { const s = caskOf(c); return s.empty ? 'e' : [s.stage, s.card].join('|'); },
  // the slate on its head says how it is getting on; froth at the bung when it is young, moss and a wax seal when it is old
  make(k, c) { const s = caskOf(c), t = s.empty ? -1 : s.stage; k.box(.36, .2, .024, OAK[3], { y: .485, z: .362, r: .008, rz: -.05 }); if (t < 0) { k.cyl(.034, .034, .012, '#2c241c', { y: .797, seg: 7 }); return; } if (t <= 1) for (let i = 0; i < 9 - t * 4; i++) k.ball(.022 + hash2(i, 2) * .02, '#efe6cf', { x: (hash2(i, 3) - .5) * .11, y: .8 + hash2(i, 5) * .03, z: (hash2(i, 9) - .5) * .11, seg: 6, rows: 4 }); if (t >= 2) for (let i = 0; i < t * 3; i++) k.lump(.035 + hash2(i, 4) * .02, ['#6d7f3f', '#5a6e3a'][i % 2], { x: (hash2(i, 6) - .5) * .4, y: .7 - Math.abs(hash2(i, 6) - .5) * .28, z: (hash2(i, 8) - .5) * .5, sy: .35, det: 0 }); if (t >= 3) { k.ball(.045, '#7a2e34', { y: .8, sy: .5, seg: 8, rows: 5 }); for (let i = 0; i < 3; i++) k.tube([[.03 * i - .03, .8, .02], [.04 * i - .04, .765, .05]], .012, '#7a2e34', { seg: 5 }); } if (t === 4) k.slab(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = i % 2 ? .035 : .075; return [sin(a) * r, cos(a) * r]; }), .02, '#d9a92c', { x: .19, y: .64, z: .36, bevel: 0, glow: .15 }); },
  more(c) { const s = caskOf(c), m = V.textPlate([String(s.empty ? 'Empty' : s.card || 'Cider')], .32, .16, { c: '#3d474c', ink: '#e9e4d2' }); m.position.set(0, .585, .377); m.rotation.z = -.05; return [m]; },
};
function caskOf(c) { if (c.demo) return c.demo; if (typeof gardenGrowCaskState !== 'function' || !c.d) return { empty: true }; return gardenGrowCaskState(c.d, c.m) || { empty: true }; }
V.caskColour = (s) => CASKF[Math.max(0, Math.min(4, s | 0))];

/* ---------- the long table: four dishes down a gingham runner, benches for six. One chair at the end is nobody's. ---------- */
const TABLE_Y = .47;
M('long-table', (k, o) => {
  const L = 2.3, W = .54; for (const s of [-1, 1]) k.group({ x: s * .86 }, () => { for (const q of [-1, 1]) k.box(.075, .5, .075, OAK[3], { x: 0, z: q * .16, y: -.02, rx: q * -.24, r: .012 }); k.box(.085, .05, .5, OAK[1], { y: .395, r: .01 }); k.box(.05, .045, .3, OAK[1], { y: .14, r: .01 }); }); k.box(1.72, .05, .06, OAK[1], { y: .15, r: .01, rz: .01 });
  for (let i = 0; i < 4; i++) k.box(L + j(k, .05), .045, W / 4 - .006, OAK[(i * 3 + 1) % 4], { x: j(k, .02), y: TABLE_Y - .045 + j(k, .004), z: -W / 2 + W / 8 + i * W / 4, r: .008, vary: .1 });
  const R = '#b8443a', P = '#efe4cc', X = 24, Z = 5, cw = (L + .02) / X; for (let i = 0; i < X; i++) for (let q = 0; q < Z; q++) { const a = i % 2, b = q % 2, c = a && b ? R : a || b ? '#d78d7d' : P; k.brick(cw, .006, .052, c, { x: -L / 2 + (i + .5) * cw, y: TABLE_Y + .001 + sin(i * 1.7) * .0015, z: (q - 2) * .052, shade: 0, vary: .02 }); } for (const s of [-1, 1]) for (let y = 0; y < 3; y++) for (let q = 0; q < Z; q++) k.brick(.007, .05, .052, y % 2 && q % 2 ? R : y % 2 || q % 2 ? '#d78d7d' : P, { x: s * (L / 2 + .012), y: TABLE_Y - .048 - y * .05, z: (q - 2) * .052, shade: 0 });
  for (const s of [-1, 1]) { k.box(2.05, .04, .2, OAK[s > 0 ? 2 : 0], { y: .26, z: s * .52, r: .01, rz: s * .008 }); for (const x of [-.8, .78]) k.box(.06, .27, .16, OAK[3], { x, y: -.01, z: s * .52, r: .01, rz: x * .06 }); }
  k.group({ x: 0, y: TABLE_Y + .006, z: -.14 }, () => { k.turn([[0, 0], [.05, 0], [.068, .05], [.04, .11], [.05, .13], [.043, .13], [0, .1]], '#5f7f8c', { seg: 10 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + (i % 3) * .03, h = .2 + (i % 4) * .03; k.tube([[0, .1, 0], [cos(a) * r, h, sin(a) * r]], .005, '#5f7a42', { seg: 3 }); k.ball(.026, ['#c94f3a', '#e8c65a', '#efe6d2', '#7a6aa0'][i % 4], { x: cos(a) * r, y: h, z: sin(a) * r, sy: .7, seg: 6, rows: 4 }); } });
  for (const [x, z, s] of [[-.75, .2, 1], [-.1, .2, 1], [.6, .2, 1], [-.55, -.2, -1], [.35, -.2, -1], [.9, -.2, -1]]) { k.turn([[0, 0], [.03, 0], [.04, .055], [.034, .055], [0, .05]], pk(k, [BONE, '#c9a27a', '#8aa0a0']), { x, y: TABLE_Y + .004, z, seg: 8 }); k.brick(.012, .005, .1, '#9aa0a2', { x: x + .08, y: TABLE_Y + .003, z: z - s * .01, ry: j(k, .2) }); }
  k.group({ x: 1.42, ry: -1.35, rz: .05 }, () => { for (const x of [-.12, .12]) for (const z of [-.11, .11]) k.box(.035, z < 0 ? .62 : .27, .035, '#5c3034', { x, z, r: .008 }); k.box(.3, .03, .28, '#5c3034', { y: .26, r: .01 }); for (const y of [.42, .54]) k.box(.25, .06, .02, '#6d3a3c', { y, z: -.11, r: .01 }); }); tufts(k, 6, 1.1, .5);
});
const picnicCodes = (c) => { if (c.demo) return c.demo; try { const l = gardenGrowPicnics(c.m).find(r => r.d.uid === c.uid); return l ? l.codes : []; } catch (e) { return []; } };
/** Where dishes go on each kind of place, as laid. */
const LAY = V.growLay = {
  'long-table': [[-.86, TABLE_Y + .008, .02], [-.33, TABLE_Y + .008, .03], [.3, TABLE_Y + .008, .02], [.86, TABLE_Y + .008, .02]],
  'picnic-blanket': [[-.2, .055, .14], [.1, .055, -.15], [.42, .055, .1]],
  'bistro-set': [[-.09, .49, -.03], [.11, .49, .06]],
  'dc-tea-table': [[-.12, .482, .1], [.13, .482, -.03]],
};
for (const id in LAY) { const big = id === 'long-table' || id === 'picnic-blanket'; V.STATE[id] = { sig: (c) => picnicCodes(c).join(), make(k, c) { picnicCodes(c).slice(0, LAY[id].length).forEach((code, i) => dish(k, code, { x: LAY[id][i][0], y: LAY[id][i][1], z: LAY[id][i][2], ry: (hash2(i, 11) - .5) * 1.4, s: big ? 1.12 : .74 })); }, tick(c, t) { const L = picnicCodes(c); L.forEach((code, i) => { const p = LAY[id][i]; if (p && V.dishSteams(code) && Math.random() < .5) { v0.set(p[0], p[1] + .14, p[2]).applyMatrix4(c.it.node.matrixWorld); V.fx('steam', { x: v0.x, y: v0.y, z: v0.z, n: 1, size: .05, up: .25, w: .04 }); } }); } }; }

/* ---------- the seed swap box: a cream cupboard on a post, glass in the door, SEEDS over it ---------- */
const BOX = { w: .62, h: .52, d: .3, y: .62 };
const swapBox = (k) => {
  const { w, h, d, y } = BOX, C = '#dccfa8'; k.tube([[.02, -.05, 0], [-.01, .35, .01], [.015, y + .02, 0]], [.065, .056, .06], OAK[0], { seg: 7 }); for (const s of [-1, 1]) k.tube([[s * .03, y - .2, 0], [s * .2, y, 0]], .024, OAK[3], { seg: 5 });
  k.group({ y, rz: -.035 }, () => {
    k.box(w + .05, .035, d + .06, OAK[1], { r: .01 }); k.box(w, h, .03, shadeOf(C, .8), { y: .03, z: -d / 2 + .015, r: .006 }); for (const s of [-1, 1]) k.box(.035, h, d, C, { x: s * (w / 2 - .017), y: .03, r: .008 }); k.box(w, .03, d, C, { y: h, r: .008 }); k.brick(w - .06, .012, d - .06, '#4a3a2c', { y: .036, shade: 0 }); k.box(w - .05, .018, d - .06, OAK[2], { y: .285, z: -.01, r: .004 });
    for (const s of [-1, 1]) k.box(.46, .03, d + .07, '#6d4a38', { x: s * .19, y: h + .11, rz: s * -.55, r: .01 }); for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) k.box(.13, .016, .118, pk(k, ['#7a5540', '#8d6448', '#6a4a3a', '#93725a']), { x: s * (.08 + r * .115), y: h + .2 - r * .07, z: -.15 + i * .096, rz: s * -.55, r: .005, lite: 1, vary: .12 }); k.slab([[-w / 2 + .03, 0], [w / 2 - .03, 0], [0, .17]], .03, C, { y: h + .02, z: d / 2 - .03, bevel: .004 }); k.box(.06, .05, .06, '#e0578a', { y: h + .235, z: d / 2 + .02, r: .02 });
  }); tufts(k, 4, .16, .14); for (let i = 0; i < 3; i++) { const x = -.2 + i * .17; k.tube([[x, 0, .14], [x + .02, .16 + i * .03, .15]], .007, '#5f7a42', { seg: 4 }); k.ball(.035, ['#c9584a', '#e8c65a', '#8a72a8'][i], { x: x + .02, y: .18 + i * .03, z: .15, sy: .6, seg: 7, rows: 5 }); }
};
M('swap-box', swapBox);
/* its door swings: a frame with glass bars, hung on the left */
V.PARTS['swap-box'] = () => { const k = new Kit('swapdoor'), w = BOX.w - .03, h = BOX.h - .07, C = '#c9ba90'; for (const x of [.02, w - .02]) k.box(.045, h, .028, C, { x, r: .006 }); for (const y of [0, h / 2 - .015, h - .04]) k.box(w, .04, .028, C, { x: w / 2, y, r: .006 }); k.ball(.018, BRASS, { x: w - .02, y: h * .45, z: .03, seg: 6, rows: 5 }); const g = new THREE.Group(); g.add(V.mesh(k)); const l = V.textPlate(['SEEDS'], .3, .085, { c: '#dccfa8', ink: '#6b2f2c' }); const grp = new THREE.Group(); l.position.set(0, 0, 0); grp.add(l); return [{ mesh: g, at: [-BOX.w / 2 + .035, BOX.y + .045, BOX.d / 2 + .012], name: 'door' }, { mesh: grp, at: [.02, BOX.y + BOX.h + .075, BOX.d / 2 + .009] }]; };
const packetsOf = (c) => { if (c.demo) return c.demo; try { return typeof gardenGrowSwapShown === 'function' ? gardenGrowSwapShown().map(r => String(r.p || r.id || r.i || '')) : []; } catch (e) { return []; } };
V.STATE['swap-box'] = {
  sig: (c) => packetsOf(c).join(),
  make(k, c) { packetsOf(c).slice(0, 8).forEach((id, i) => { let col = ['#c9584a', '#e8c65a', '#7a8fae', '#8a72a8', '#d98a4a', '#6f8a4a'][seedOf6(id + i) % 6]; try { const p = typeof gardenPlant === 'function' && gardenPlant(id.replace(/^seed:/, '')); if (p && p.look && /^#/.test(p.look.c || '')) col = p.look.c; } catch (e) { /* any colour */ } const x = -.2 + (i % 4) * .135, y = BOX.y + (i < 4 ? .05 : .3); k.group({ x, y, z: .1 - (i % 2) * .02, s: 1.15, rz: (hash2(i, 3) - .5) * .22, rx: -.12 }, () => { k.box(.105, .16, .014, '#ece2c8', { r: .004 }); k.brick(.08, .07, .004, col, { y: .062, z: .009 }); k.ball(.022, col, { y: .098, z: .012, sz: .4, seg: 7, rows: 4 }); k.brick(.105, .022, .017, '#b8a67c', { y: .142 }); }); }); },
};
const seedOf6 = (s) => { let h = 5; for (const c of String(s)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };

/* ---------- the colour chart: ten painted squares, drips and all ---------- */
M('colour-frame', (k, o) => {
  for (const s of [-1, 1]) k.box(.06, 1.02, .05, OAK[3], { x: s * .3, z: 0, y: -.02, rz: s * -.03, r: .012 }); k.box(.05, .8, .05, OAK[0], { z: -.2, y: -.02, rx: .26, r: .012 });
  k.group({ y: .34, z: .035, rx: -.08, rz: .03 }, () => { k.box(.76, .64, .035, OAK[1], { r: .012 }); k.box(.68, .56, .02, '#e8dec6', { y: .04, z: .02, r: .008 });
    const H = ['#d8302a', '#e88a1a', '#f2c030', '#c8345e', '#f4b8c6', '#7a4aa0', '#4a6fc0', '#9ac4d8', '#5a2440', '#8a9a3a']; H.forEach((c, i) => { const x = -.245 + (i % 5) * .1225, y = .345 - (i > 4 ? 1 : 0) * .2; k.box(.092, .1, .012, c, { x, y, z: .036, r: .008, rz: j(k, .07), vary: 0 }); if (i % 3 === 1) k.box(.018, .07 + k.R() * .04, .008, c, { x: x + .02, y: y - .07, z: .036, r: .006, vary: 0 }); k.brick(.06, .008, .004, '#7a6a55', { x, y: y - .025, z: .034 }); }); });
  k.box(.82, .035, .14, OAK[2], { y: .31, z: .1, r: .01, rz: .03 }); for (const [x, c] of [[-.22, '#4a6fc0'], [.05, '#e0578a'], [.24, '#d8a02a']]) { k.turn([[0, 0], [.036, 0], [.036, .06], [.03, .06], [.03, .05], [0, .05]], '#9a9c98', { x, y: .35, z: .1, seg: 9 }); k.cyl(.03, .03, .006, c, { x, y: .397, z: .1, seg: 9, r: 0 }); } k.tube([[.24, .39, .1], [.3, .53, .12]], .008, OAK[2], { seg: 5 }); tufts(k, 3, .3, .16);
});

/* ---------- the bat box: high on a post, a slot underneath. Something has scratched a tally beside it. ---------- */
M('bat-box', (k, o) => {
  k.tube([[0, -.05, 0], [.035, .7, -.01], [-.01, 1.4, 0], [.02, 2.0, 0]], [.062, .052, .046, .04], OAK[0], { seg: 7 }); k.tube([[.03, 1.0, 0], [.2, 1.18, .02], [.24, 1.32, .0]], [.028, .018, .008], OAK[0], { seg: 5 });
  k.group({ y: 1.42, z: .1, rz: -.05 }, () => { k.slab([[-.17, 0], [.17, 0], [.15, .46], [-.15, .46]], .05, '#5d4634', { z: -.06, bevel: .008 }); k.box(.32, .36, .13, '#94714c', { y: .07, z: .03, r: .014 }); for (let i = 0; i < 4; i++) k.brick(.3, .007, .006, '#6b4e34', { y: .13 + i * .075, z: .097, rz: j(k, .03) }); k.brick(.28, .012, .09, '#1f1815', { y: .062, z: .03, shade: 0 }); k.box(.4, .035, .27, '#3f4a46', { y: .45, z: .03, rx: .22, r: .01 });
    k.slab([[0, .02], [.03, .055], [.1, .05], [.07, .02], [.075, -.02], [.035, 0], [0, -.035], [-.035, 0], [-.075, -.02], [-.07, .02], [-.1, .05], [-.03, .055]], .014, '#2a2224', { y: .27, z: .103, bevel: 0 }); for (let i = 0; i < 5; i++) k.brick(.005, .04, .004, '#c9b48a', { x: .085 + i * .012, y: .1, z: .098, rz: i === 4 ? 1.1 : j(k, .1) }); });
  for (let i = 0; i < 5; i++) { const y = .1 + i * .13, a = i * 1.7; k.tube([[cos(a) * .06, y, sin(a) * .06], [cos(a + 1) * .065, y + .12, sin(a + 1) * .065]], .01, '#4a5f34', { seg: 4 }); k.slab([[0, -.03], [.03, 0], [0, .045], [-.03, 0]], .007, ['#5f7a42', '#4f6b3a'][i % 2], { x: cos(a) * .09, y: y + .05, z: sin(a) * .09, ry: -a, rx: -.4, bevel: 0 }); } tufts(k, 4, .12, .1);
});

/* ---------- the wild corner sign ---------- */
M('wild-sign', (k, o) => {
  k.tube([[0, -.05, 0], [.03, .4, .01], [-.01, .98, 0]], [.05, .042, .036], OAK[0], { seg: 7 }); k.group({ y: .52, z: .05, rz: .07 }, () => { k.slab([[-.36, .02], [.33, 0], [.4, .17], [.35, .36], [-.33, .38], [-.38, .2]], .045, OAK[2], { bevel: .01 }); for (const x of [-.27, .27]) k.ball(.014, IRON, { x, y: .19, z: .05, seg: 5, rows: 4 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; k.ball(.032, '#d8402c', { x: .3 + cos(a) * .035, y: .34 + sin(a) * .035, z: .055, sz: .4, seg: 7, rows: 5 }); } k.ball(.018, '#2b2420', { x: .3, y: .34, z: .07, seg: 5, rows: 4 }); });
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .14 + k.R() * .16, x = cos(a) * r, z = sin(a) * r * .8, h = .2 + k.R() * .3; k.tube([[x, -.01, z], [x + j(k, .03), h * .6, z], [x + j(k, .1), h, z + j(k, .05)]], [.01, .008, .003], ['#7d9548', '#94a552', '#5f7a3e'][i % 3], { seg: 3 }); if (i % 3 === 0) k.ball(.036, ['#d8402c', '#5b7fc0', '#efe6cc', '#e0b83a'][(i / 3) % 4 | 0], { x, y: h, z, sy: .65, seg: 7, rows: 5 }); }
  k.ball(.03, '#8a5a34', { x: .08, y: .955, z: .03, sx: 1.4, seg: 7, rows: 5 }); k.group({ x: .02, y: .985, z: .02 }, () => { k.ball(.045, '#a8784a', { sx: 1.3, seg: 8, rows: 6 }); k.ball(.028, '#8a5a34', { x: .045, y: .035, seg: 6, rows: 5 }); k.cone(.009, .03, '#3a3029', { x: .09, y: .03, rz: -PI / 2, seg: 4 }); });
});
V.PARTS['wild-sign'] = () => { const m = V.textPlate(['LET IT', 'GROW'], .5, .29, { c: '#a17c52', ink: '#f2e8cc' }), g = new THREE.Group(); m.rotation.z = .07; m.position.set(-.05, .72, .108); g.add(m); return [{ mesh: g }]; };

/* ---------- a tree's name plate ---------- */
M('name-plate', (k, o) => {
  k.box(.05, .34, .035, OAK[3], { y: -.04, z: -.012, r: .01, rz: .04 }); k.group({ y: .24, z: .02, rx: -.28, rz: -.04 }, () => { k.box(.62, .27, .035, OAK[1], { r: .014 }); k.box(.57, .22, .012, '#e9dfc4', { y: .025, z: .02, r: .006 }); for (const s of [-1, 1]) k.ball(.013, BRASS, { x: s * .265, y: .135, z: .03, seg: 5, rows: 4 }); k.slab([[0, -.05], [.045, 0], [0, .075], [-.045, 0]], .014, '#6d8a3f', { x: .3, y: .27, z: .02, rz: -.7, bevel: 0 }); }); tufts(k, 4, .22, .08);
});
/** The tree a plate belongs to: its own, else the nearest that has a name. */
const treeBy = (c) => { let b = null, bd = 9; const d = c.d; if (!d || !c.m) return null; try { const g = !c.m.visit && _gdG().decor[d.uid], own = g && g.tn && (c.m.plants || []).find(p => p.uid === g.tn); if (own && own.sn) return own; } catch (e) { /* the nearest, then */ } for (const p of c.m.plants || []) { if (!p.sn) continue; const f = p.fp || 1, x = Math.max(p.x, Math.min(p.x + f - 1, d.x)), y = Math.max(p.y, Math.min(p.y + f - 1, d.y)), q = Math.hypot(x - d.x, y - d.y); if (q < bd) { bd = q; b = p; } } return bd < 2.6 ? b : null; };
const words = (s) => { s = String(s || '').trim(); if (s.length < 13 || !s.includes(' ')) return [s]; const w = s.split(' '); let a = '', i = 0; while (i < w.length - 1 && (a + ' ' + w[i]).trim().length <= s.length / 2 + 2) a = (a + ' ' + w[i++]).trim(); return a ? [a, w.slice(i).join(' ')] : [s]; };
const plateSays = (c) => { if (c.demo) return c.demo; const p = treeBy(c); return p ? p.sn : ''; };
V.STATE['name-plate'] = { sig: (c) => plateSays(c) || '-', make() { /* only the words */ }, more(c) { const s = plateSays(c), m = V.textPlate(s ? words(s) : ['. . .'], .55, .205), g = new THREE.Group(); m.position.set(0, .133, .0295); const h = new THREE.Group(); h.position.set(0, .24, .02); h.rotation.set(-.28, 0, -.04); h.add(m); g.add(h); return [g]; } };

/* ---------- herbs on the rack: what is really hung there, drying from green to grey ---------- */
const rackOf = (c) => { if (c.demo) return c.demo; try { return c.d && !c.m.visit && typeof _gwlRack === 'function' ? _gwlRack(_gdG().wd, c.uid, 3).map(r => ({ h: r.h, dry: _gwlDryReady(r, c.m.now) ? 1 : 0, n: r.n })) : []; } catch (e) { return []; } };
V.STATE['herb-rack'] = { sig: (c) => rackOf(c).map(r => r.n + r.h + r.dry).join(), make(k, c) { for (const r of rackOf(c)) k.group({ x: [-.3, .02, .32][r.n] || 0, y: .5, z: .1, s: 1.25 }, () => { const g = r.dry ? ['#8d8a55', '#a39a62', '#77743f'] : ['#5f8a3f', '#78a04a', '#4a7234'], f = r.dry ? '#8a7690' : '#a88ac8'; k.cyl(.024, .024, .04, '#c9584a', { y: -.05, seg: 7 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, q = .02 + (i % 4) * .018, x = cos(a) * q, z = sin(a) * q; k.tube([[x * .3, .02, z * .3], [x * .5, -.08, z * .5], [x * 1.5, -.25 - (i % 3) * .03, z * 1.5]], [.008, .012, .017], g[i % 3], { seg: 4 }); if (i % 3 === 0) k.ball(.02, f, { x: x * 1.6, y: -.28 - (i % 3) * .03, z: z * 1.6, sy: 1.4, seg: 5, rows: 4 }); } }); } };

/* ---------- keeping the state meshes in step ---------- */
const LAYERS = new Map(); let nextAt = 0;
const idOf = (it, defs) => { const d = defs.get(it.key); return d ? [d.def.id, d] : it.kind === 'prop' && it.model && V.STATE[it.model] ? [it.model, null] : [null, null]; };
/** Make a state mesh for a model, off the world (the studio, a shop window): V.stateMesh('larder-shelf', demo). */
V.stateMesh = (id, demo) => { const c = { demo, m: { now: 0 }, d: {}, uid: 'demo' }, R = V.STATE[id], g = new THREE.Group(), k = new Kit('st' + id); R.make(k, c); if (k.I.length) g.add(V.mesh(k)); for (const m of R.more ? R.more(c) : []) g.add(m); return g; };
function layer(it, id, d, m) {
  const R = V.STATE[id], c = { it, d, m, uid: it.id }; let s = ''; try { s = R.sig(c); } catch (e) { s = ''; } const old = LAYERS.get(it.key); if (old) { old.c = c; if (old.node0 === it.node && old.sig === s) return; toss(old); }
  const g = new THREE.Group(), k = new Kit('st' + it.key); try { R.make(k, c); if (k.I.length) g.add(V.mesh(k)); for (const q of R.more ? R.more(c) : []) g.add(q); } catch (e) { console.warn('[vale3d] state of ' + id, e); } it.node.add(g); g.updateMatrixWorld(true); g.traverse(n => { n.matrixAutoUpdate = false; }); const fresh = !!old && old.node0 === it.node && old.sig !== s; LAYERS.set(it.key, { node0: it.node, g, sig: s, c, id, t0: fresh ? V.t : 0 });
  if (fresh && R.changed) R.changed(c, old.sig, s);
}
function toss(L) { if (L.g.parent) L.g.parent.remove(L.g); L.g.traverse(n => { if (n.geometry && !n.userData.shared) n.geometry.dispose(); }); }
V.stateNow = () => { nextAt = 0; };
V.parts.push({ name: 'growstate', build() { LAYERS.clear(); nextAt = 0; }, frame(dt, t) {
  if (!V.playing || !V.world || !V.world.model) return; if (t < nextAt) return; nextAt = t + .5; const m = V.world.model, defs = new Map(); for (const d of m.decor || []) if (V.STATE[d.def.id]) defs.set('decor:' + d.uid, d); const seen = new Set(), f = U.uFocus.value;
  for (const it of V.world.items.values()) { if (it.kind !== 'decor' && it.kind !== 'prop') continue; const [id, d] = idOf(it, defs); if (!id || Math.abs(it.x - f.x) + Math.abs(it.y * ZS - f.z) > 45) continue; seen.add(it.key); layer(it, id, d, m); const L = LAYERS.get(it.key), R = V.STATE[id]; if (R.tick && L && Math.abs(it.x - f.x) + Math.abs(it.y * ZS - f.z) < 14) R.tick(L.c, t); }
  for (const [key, L] of LAYERS) if (!seen.has(key)) { toss(L); LAYERS.delete(key); }
} });
}
/* ============================================================
   WILDFLOWER PATCHES: rough grass and flowers over the cells you sowed, at the age they are, waving in the wind and leaning away from
   whoever walks through; the way you mowed through them lies flat and pale. One small set of clumps, drawn many times over.
     V.meadows   Map of what stands now: patch id -> {P, look, spots: [[x, y, height, colour]]}    (bees and butterflies ask it)
   ============================================================ */
V.meadows = new Map();
{
const { sin, cos, PI } = Math;
/* head: how a flower is made; c its colour, h how tall it stands */
const FL = { poppy: ['cup', '#d8372a', .56, '#2a2024'], cornflower: ['rag', '#4668c4', .54, '#2f3f7a'], 'oxeye-daisy': ['ray', '#f2eee0', .54, '#e0b02e'], cowslip: ['bunch', '#e8c840', .34], buttercup: ['cup', '#ecc62c', .42, '#c99a1e'], 'red-campion': ['disc', '#d65a8c', .52, '#a83a68'], 'cow-parsley': ['umbel', '#f0ecdc', .74], harebell: ['bell', '#7f92d8', .44], clover: ['ball', '#cf7fa4', .3], foxglove: ['spire', '#b8569a', .84], primrose: ['disc', '#efe08c', .22, '#d9a62c'], chamomile: ['ray', '#f2eee0', .36, '#dba428'], 'meadow-grass': ['plume', '#b8a45e', .66], cosmos: ['disc', '#d98ab8', .62, '#dba428'], marigold: ['disc', '#e08a24', .36, '#a8581c'], 'forget-me-not': ['bunch', '#7fa8dc', .26], daisy: ['ray', '#f2eee0', .24, '#e0b02e'], bluebell: ['bell', '#5a64b8', .42], thistle: ['ball', '#9a5fae', .66] };
const flOf = (id) => { if (FL[id]) return FL[id]; let c = '#c98ab0', h = .45; try { const p = gardenPlant(id), l = p && p.look; if (l) { if (/^#/.test(l.c || '')) c = l.c; h = clamp((l.h || .6) * .75, .2, .8); } } catch (e) { /* a pink one */ } return ['disc', c, h, '#dba428']; };
const HEAD = {
  cup: (k, x, y, z, c, c2, a) => { k.turn([[0, 0], [.035, .008], [.062, .045], [.056, .05], [.028, .018]], c, { x, y, z, rx: .5 * cos(a), rz: .5 * sin(a), seg: 7, vary: .1 }); k.ball(.018, c2, { x, y: y + .022, z, seg: 5, rows: 3 }); },
  disc: (k, x, y, z, c, c2, a) => k.group({ x, y, z, rx: .7, rz: .4 * sin(a) }, () => { for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; k.brick(.042, .008, .042, c, { x: cos(q) * .034, z: sin(q) * .034, ry: -q, vary: .08, shade: 0 }); } k.ball(.017, c2 || c, { y: .008, seg: 5, rows: 3 }); }),
  ray: (k, x, y, z, c, c2, a) => k.group({ x, y, z, rx: .7, rz: .4 * sin(a) }, () => { for (let i = 0; i < 4; i++) k.brick(.115, .006, .022, c, { ry: i / 4 * PI, y: i * .001, shade: 0, vary: .04 }); k.ball(.021, c2, { y: .008, sy: .7, seg: 6, rows: 3 }); }),
  rag: (k, x, y, z, c, c2, a) => k.group({ x, y, z, rx: .6, rz: .3 * sin(a) }, () => { for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; k.brick(.034, .01, .02, c, { x: cos(q) * .036, y: .012, z: sin(q) * .036, ry: -q, rz: .5, shade: 0, vary: .14 }); } k.ball(.02, c2, { seg: 5, rows: 3 }); }),
  ball: (k, x, y, z, c) => { k.ball(.036, c, { x, y: y + .015, z, seg: 7, rows: 5, vary: .1 }); k.ball(.024, '#6d7f4a', { x, y: y - .008, z, seg: 5, rows: 3 }); },
  bunch: (k, x, y, z, c) => { for (let i = 0; i < 5; i++) { const q = i * 2.4; k.ball(.018, c, { x: x + cos(q) * .026, y: y + (i % 2) * .014, z: z + sin(q) * .026, seg: 5, rows: 3 }); } },
  umbel: (k, x, y, z, c) => { for (let i = 0; i < 7; i++) { const q = i * 2.4, r = .02 + i * .009; k.ball(.021, c, { x: x + cos(q) * r, y: y + .02 - r * .12, z: z + sin(q) * r, sy: .5, seg: 5, rows: 3, vary: .05 }); } },
  bell: (k, x, y, z, c, c2, a) => { for (let i = 0; i < 3; i++) { const q = a + i * 1.1, u = 1 - i * .16; k.cone(.026, .046, c, { x: x + cos(q) * .035, y: y * u - .03, z: z + sin(q) * .035, seg: 5 }); } },
  spire: (k, x, y, z, c) => { for (let i = 0; i < 8; i++) { const q = i * 2.4, u = i / 8; k.ball(.028 * (1 - u * .55), c, { x: x + cos(q) * .024, y: y - .2 + u * .24, z: z + sin(q) * .024, sy: 1.25, seg: 5, rows: 3, vary: .12 }); } },
  plume: (k, x, y, z, c, c2, a) => k.tube([[x, y - .1, z], [x + cos(a) * .02, y, z + sin(a) * .02], [x + cos(a) * .06, y + .05, z + sin(a) * .06]], [.01, .017, .004], c, { seg: 4 }),
};
const GEO = new Map(), GREEN = ['#6f8a3e', '#82994a', '#5d7838', '#94a456'], YOUNG = ['#a3bd58', '#8aa84a', '#b9cc70', '#97b356'], STRAW = ['#b7a060', '#a18a4c', '#c4b076', '#8f7d4a'], DEAD = ['#8d7c50', '#7a6b47', '#9c8b5e'];
/** A clump of one kind at one age; v: which of its three shapes. */
function clump(id, look, v) {
  const key = id + '/' + look + '/' + v; let g = GEO.get(key); if (g) return g; const k = new Kit('mdw' + key), [head, c, h, c2] = flOf(id), R = k.R;
  if (look === 'sprout') { for (let i = 0; i < 5; i++) { const x = (R() - .5) * .34, z = (R() - .5) * .28, q = R() * TAU, y = .05 + R() * .05; k.tube([[x, -.02, z], [x, y, z]], .006, '#a9b86a', { seg: 3 }); for (const s of [0, PI]) k.brick(.042, .006, .02, '#8fae4c', { x: x + cos(q + s) * .022, y, z: z + sin(q + s) * .022, ry: -q, rz: s ? -.4 : .4, shade: 0 }); } }
  else if (look === 'mown') { for (let i = 0; i < 12; i++) { const x = (R() - .5) * .5, z = (R() - .5) * .42; k.tube([[x, -.02, z], [x + (R() - .5) * .02, .035 + R() * .03, z]], [.009, .006], ['#a8b86a', '#94a85a', '#bcc47c'][i % 3], { seg: 3 }); } for (let i = 0; i < 4; i++) { const x = (R() - .5) * .4, z = (R() - .5) * .3, a = R() * TAU; k.tube([[x, .012, z], [x + cos(a) * .11, .022, z + sin(a) * .11]], .006, STRAW[i % 4], { seg: 3 }); } }
  else {
    const P = look === 'seed' ? STRAW : look === 'rest' ? DEAD : look === 'leaf' ? YOUNG : GREEN, f = look === 'rest' ? .42 : look === 'leaf' ? .72 : .92, lay = look === 'rest' ? .55 : .2;
    for (let i = 0; i < 11; i++) { const a = R() * TAU, r = R() * .16, x = cos(a) * r, z = sin(a) * r * .8, l = h * f * (.5 + R() * .5), b = R() * TAU, o = l * lay * (.4 + R()); k.tube([[x, -.03, z], [x + cos(b) * o * .3, l * .6, z + sin(b) * o * .3], [x + cos(b) * o, l * (look === 'rest' ? .7 : 1), z + sin(b) * o]], look === 'leaf' ? [.02, .018, .003] : [.013, .01, .002], P[i % P.length], { seg: 3, vary: .1 }); }
    if (look !== 'leaf') for (let i = 0; i < (look === 'bloom' ? 4 : 2); i++) { const a = i * 2.1 + v, r = .05 + R() * .1, x = cos(a) * r, z = sin(a) * r * .8, y = h * (.82 + R() * .3) * (look === 'rest' ? .6 : 1); k.tube([[x * .6, -.03, z * .6], [x * .8, y * .6, z * .8], [x, y, z]], .007, P[1], { seg: 3 }); if (look === 'bloom') { if (head === 'bell' || head === 'spire') HEAD[head](k, x, y, z, c, c2 || c, a); else k.group({ x, y, z, s: 1.4 }, () => HEAD[head](k, 0, 0, 0, c, c2 || c, a)); } else { k.ball(.021, '#7a5f3c', { x, y: y + .008, z, sy: 1.3, seg: 5, rows: 3 }); } }
    else { for (let i = 0; i < 6; i++) { const q = i * 1.05 + v, r = .1 + R() * .04; k.brick(.15, .008, .06, YOUNG[i % 4], { x: cos(q) * r, y: .045 + R() * .03, z: sin(q) * r, ry: -q, rz: .32, shade: 0, vary: .1 }); } for (let i = 0; i < 3; i++) k.ball(.024, i ? '#c3cf7c' : c, { x: (R() - .5) * .2, y: h * (.6 + R() * .12), z: (R() - .5) * .16, sy: 1.4, seg: 5, rows: 3 }); }
  }
  g = k.build(); GEO.set(key, g); return g;
}
const SWAY = 'float sw = max(0., position.y); v3w.xz += uWind * sw * (.16 * sin(uTime * 1.9 + v3w.x * 1.3 + v3w.z * .9) + .07 * sin(uTime * 4.3 + v3w.x * 3.) + .34 * (n1(v3w.xz * .05 + uTime * .07 * uWind) - .35)) * (.6 + uGust); { vec2 aw = instanceMatrix[3].xz - uHead.xz; float nr = 1. - smoothstep(.12, .62, length(aw)); v3w.xz += normalize(aw + 1e-4) * nr * sw * .85; v3w.y -= nr * sw * .3; }';
let mat = null, floor = null; const mats2 = () => { if (!mat) { mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'meadow', vWorld: SWAY, rim: .2 }); floor = patch(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'meadowfloor', noRim: true }); } };
/** Ground laid over cells: soil just sown, or the pale stripe of a mown way. Its edge wanders. */
function drape(cells, kind) {
  const N = 4, P = [], C = [], I = [], NN = [], set = new Set(cells.map(c => c.x + ',' + c.y)), c0 = new THREE.Color(), cs = (kind === 'soil' ? ['#7a5d40', '#6b5038', '#8a6c4a'] : ['#b3bd72', '#a0ad62', '#c2c884']).map(h => new THREE.Color(h));
  for (const c of cells) { const b = P.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { let x = c.x + i / N, y = c.y + j / N; const out = (i === 0 && !set.has((c.x - 1) + ',' + c.y)) ? [1, 0] : (i === N && !set.has((c.x + 1) + ',' + c.y)) ? [-1, 0] : (j === 0 && !set.has(c.x + ',' + (c.y - 1))) ? [0, 1] : (j === N && !set.has(c.x + ',' + (c.y + 1))) ? [0, -1] : null; if (out) { const q = noise(x * 2.3 + 5, y * 2.3) * (kind === 'soil' ? .85 : .34); x += out[0] * q; y += out[1] * q; } P.push(x, V.height(x, y) + .022, y * ZS); NN.push(0, 1, 0); const n = kind === 'soil' ? noise(x * 5, y * 6) : (Math.floor((x + y * .25) * 3.2) & 1) * .5 + noise(x * 3, y * 3) * .5; c0.copy(cs[n < .34 ? 1 : n < .67 ? 0 : 2]); C.push(c0.r, c0.g, c0.b); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = b + j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, floor); m.receiveShadow = true; return m;
}
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** One patch, made: at most a handful of draws. */
V.meadowMesh = (P, mown) => {
  mats2(); const g = new THREE.Group(), sets = new Map(), spots = [], add = (geo, x, y, s, a) => { let l = sets.get(geo); if (!l) sets.set(geo, l = []); _m.compose(_p.set(x, V.height(x, y), y * ZS), _q.setFromAxisAngle(UP, a), _s.set(s, s, s)); l.push(_m.clone()); }, cut = P.cells.filter(c => mown.has(c.x + ',' + c.y)), rest = P.cells.filter(c => !mown.has(c.x + ',' + c.y));
  if (cut.length) g.add(drape(cut, 'cut')); if (P.look === 'sown' && rest.length) g.add(drape(rest, 'soil'));
  for (const c of P.cells) { const m = mown.has(c.x + ',' + c.y), n = m ? 3 : P.look === 'sown' ? 0 : P.look === 'sprout' ? 4 : 6; for (let i = 0; i < n; i++) { const h1 = hash2(c.x * 31 + i * 7, c.y * 17 + i), h2 = hash2(c.x * 13 + i, c.y * 29 + i * 11), x = c.x + (i % 3 + .15 + h1 * .7) / 3, y = c.y + ((i / 3 | 0) + .15 + h2 * .7) / 2, d = Math.hypot(x - P.cx, y - P.cy) / P.R, id = P.k[Math.floor(noise(x * .9 + 3, y * .9) * 1.6 * P.k.length + h1) % P.k.length], s = (.82 + h2 * .4) * (m ? 1 : 1 - Math.max(0, d - .7) * .6); if (V.waterY(x, y) > V.height(x, y) - .04) continue; add(clump(id, m ? 'mown' : P.look, i % 3), x, y, s, h1 * TAU); if (!m && P.look === 'bloom' && i % 2 === 0) { const f = flOf(id); spots.push([x, y, f[2] * s + .06, f[1]]); } } }
  for (const [geo, L] of sets) { const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); m.boundingSphere.radius += .6; m.receiveShadow = true; m.userData.shared = true; g.add(m); } g.userData.spots = spots; return g;
};
let next = 0; const drop = (M) => { if (M.g.parent) M.g.parent.remove(M.g); M.g.traverse(n => { if (n.isInstancedMesh) n.dispose(); else if (n.geometry) n.geometry.dispose(); }); };
V.parts.push({ name: 'meadows', build() { V.meadows.clear(); next = 0; }, frame(dt, t) {
  if (!V.playing || t < next || typeof gardenGrowPatches !== 'function') return; next = t + .25; let m = null, L = []; try { m = gardenHere(); L = gardenGrowPatches(m); } catch (e) { return; } const seen = new Set(), f = U.uFocus.value, live = typeof _gwm !== 'undefined' && _gwm.mow; let made = 0;
  for (const P of L) { if (Math.abs(P.cx - f.x) + Math.abs(P.cy * ZS - f.z) > 46 + S.cam.dist) continue; seen.add(P.u); let mown = P.mown; if (live && live.u === P.u && live.cells.size) mown = new Set([...P.mown, ...live.cells]); { const h = V.mownHeard && V.mownHeard.get(P.u); if (h) mown = new Set([...mown, ...h]); } const sig = [P.look, P.k.join('+'), P.cells.length, P.R, P.cx, P.cy, mown.size].join('|'), M = V.meadows.get(P.u); if (M && M.sig === sig) { M.P = P; continue; } if (made && M == null) continue;   // (one new patch a look: never a hitch)
    made++; const g = V.meadowMesh(P, mown); g.traverse(n => { n.matrixAutoUpdate = false; }); S.things.add(g); g.updateMatrixWorld(true); if (M) { drop(M); if (M.look !== P.look && !VB.calm()) V.fx('leaf', { x: P.cx, y: V.height(P.cx, P.cy) + .3, z: P.cy * ZS, n: 14, w: P.R * 1.6, d: P.R * 1.2, up: .8, size: .04 }); } V.meadows.set(P.u, { P, g, sig, look: P.look, spots: g.userData.spots }); }
  for (const [u, M] of V.meadows) if (!seen.has(u)) { drop(M); V.meadows.delete(u); }
} });
}
