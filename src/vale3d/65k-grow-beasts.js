/* ============================================================
   ANIMALS THAT KNOW YOU, SEEN (team GROW, Fleetwater 4.0; the rules and where they are: src/app/94-garden-grow-f7beasts.js)
     new V.Grazer(kind, coat, seed)   'cow' | 'goat': .root (y 0 the ground, facing +z)  .set({ speed, graze, look, lie, fuss, glad })  .frame(dt, t)
     V.model('goat-shed'), ('cow-byre')   their houses
     the pail and the ring you milk by; hay on the ground; V.GROWDO beast*   what hands do
   Shapes are made once for each coat and shared.
   ============================================================ */
{
const { sin, cos, PI, abs, hypot } = Math, C = V.carve, { loft, pipe, dk, lt } = C, GEO = new Map();
const geo = (key, fn) => { let g = GEO.get(key); if (!g) { const k = new Kit(key); k.vary = .03; k.shade = .1; fn(k); GEO.set(key, g = k.build()); } return g; };
const node = (g, p, x, y, z) => { const n = V.mesh(g, mats.actor); n.position.set(x || 0, y || 0, z || 0); n.castShadow = true; n.userData.keep = 1; p.add(n); return n; };

const T = V.toy, { E, L: Lb, soft, put: skin, dots, front, ear } = T, one = T.one, FUR = T.FUR, NOSE = 5, OF = { tex: FUR };
/* ---------- coats: f(x, y, z, part) above nought is the second colour, cut along its line. part: body | leg | head ---------- */
const blot = (x, y, z, f, cut, s) => noise(z * f + s, y * f * .8 + abs(x) * f * .5 * Math.sign(x || 1) + s * 2.3) - cut;
const COATS = {
  cow: [
    { a: '#3a3234', b: '#fbf3e2', nose: '#8a6a70', horn: '#f0e2c0', f: (x, y, z, w) => (w === 'body' ? .17 - abs(z + .04) : -1) },
    { a: '#fbf3e0', b: '#b8582e', nose: '#efa89c', horn: '#ecd8a8', f: (x, y, z, w) => (w === 'leg' ? y + .13 : w === 'head' ? abs(x) - .036 - Math.max(0, z) * .14 : blot(x, y, z, 4.2, .47, 3.7)) },
    { a: '#d39a5e', b: '#7a5038', nose: '#4a3634', horn: '#5a4a40', pale: '#f4dcb4', f: (x, y, z, w) => (w === 'leg' ? -.16 - y : w === 'head' ? z - .155 - abs(x) * .3 : -1) },
    { a: '#93a0ac', b: '#eef0ec', nose: '#c0949a', horn: '#f0e2c0', f: (x, y, z, w) => (w === 'head' ? .042 - Math.hypot(x, (y - .075) * .8) - Math.max(0, .02 - z) * 3 : w === 'leg' ? -.16 - y : blot(x, y, z, 3.6, .56, 5)) },
    { a: '#fbf0d8', b: '#c0643a', nose: '#5a4242', horn: '#f0e2c0', ear: 'b', f: (x, y, z, w) => (w === 'body' ? blot(x, y, z, 5.4, .62, 2) : w === 'leg' ? -.2 - y : -1) },
  ],
  goat: [
    { a: '#fbf5e8', b: '#3a3234', nose: '#6a565c', horn: '#c0ae90', f: (x, y, z, w) => (w === 'head' ? 1 : w === 'body' ? z - .03 : -1), front: 'b' },
    { a: '#b0784a', b: '#fbeed2', nose: '#8a685c', horn: '#96866e', f: (x, y, z, w) => (w === 'head' ? Math.max(.017 - abs(abs(x) - .056 - y * .2) - Math.max(0, -z) * 2, z - .12) : w === 'leg' ? -.09 - y : -1) },
    { a: '#42383a', b: '#d08a4a', nose: '#5a4644', horn: '#7a6a5c', f: (x, y, z, w) => (w === 'head' ? Math.max(.016 - abs(abs(x) - .056 - y * .2) - Math.max(0, -z) * 2, z - .125) : w === 'leg' ? -.06 - y : .375 - y) },
    { a: '#fbf0dc', b: '#c8703e', nose: '#e8b4a0', horn: '#cfbf9a', f: (x, y, z, w) => (w === 'head' ? abs(x) - .024 : w === 'leg' ? -1 : blot(x, y, z, 6, .5, 6)), front: 'b' },
  ],
};
const isB = (Q, x, y, z, w) => Q.f(x, y, z, w) > 0, hue = (Q, x, y, z, w) => (isB(Q, x, y, z, w) ? Q.b : Q.a);
/** One soft form in this coat. */
const coat = (k, Q, kind, part, o, more) => skin(k, soft('graze-' + [kind, part, COATS[kind].indexOf(Q)], Object.assign({ marks: [(x, y, z) => Q.f(x, y, z, part)] }, o)), [Q.a, Q.b, Q.pale], Object.assign({ tex: FUR, ao: .4 }, more));
const shank = (k, Q, S, top, lo) => loft(k, S, (a, t) => C.lin(hue(Q, 0, t + lo, 0, 'leg')), { seg: 10, sub: 3, tex: FUR });
const horn = (k, P, R, c) => pipe(k, P, R, (t) => C.mix(dk(c, .25), lt(c, .25), t), { seg: 8, sub: 2, tex: 4 });

/* ---------- the cow ---------- */
const COW = {
  hip: .56, up: .27, low: .27, lx: .15, fz: .3, bz: -.36, neck: [0, .8, .36], nk: .27, idle: -.52, graze: 1.2, head: .3, bellyY: .44, s: 1.1,
  body: (k, Q) => {
    coat(k, Q, 'cow', 'body', { at: [0, .68, -.05], n: 11, R: .8, list: [E(0, .69, -.2, .265, .245, .33), E(0, .7, .16, .25, .235, .28, .16), E(0, .62, -.05, .262, .2, .36, .1)], marks: [(x, y, z) => Q.f(x, y, z, 'body')].concat(Q.pale ? [(x, y, z) => .56 - y + z * .1] : []) });
    k.ball(.135, '#f4b0a8', { y: .455, z: -.24, sx: 1.05, sy: .74, sz: 1.05, seg: 13, rows: 9, vary: 0, tex: FUR }); for (const s of [-1, 1]) for (const z of [-.3, -.18]) k.tube([[s * .055, .4, z], [s * .06, .345, z]], [.026, .02], '#ee9c98', { seg: 7 }); },
  leg: (k, Q, f) => shank(k, Q, [[-.3, .05, .052, 0], [-.27, .064, .064, 0], [-.14, .076, .08, 0], [0, .092, .115, 0], [.09, .06, .08, 0]], 0, 0),
  shin: (k, Q) => { shank(k, Q, [[-.19, .056, .058, 0], [-.1, .058, .06, 0], [0, .062, .064, 0], [.03, .04, .042, 0]], 0, -.27); loft(k, [[-.272, .062, .074, .012], [-.255, .07, .082, .012], [-.18, .058, .062, .002]], '#5a4640', { seg: 10, sub: 1, tex: NOSE }); },
  neckG: (k, Q) => skin(k, soft('cow-n', { at: [0, .0, .1], n: 6, R: .5, list: [Lb(0, -.05, .0, 0, .0, .26, .155, .112, .03)] }), [hue(Q, 0, .8, .4, 'body')], OF),
  headG: (k, Q, sd) => {
    const base = hue(Q, .1, 0, .03, 'head'), S = soft('cow-h' + COATS.cow.indexOf(Q), { at: [0, .0, .08], n: 9, R: .5, list: [E(0, .02, .05, .14, .128, .14), E(0, -.045, .19, .11, .078, .096, .08), E(.05, -.03, .13, .07, .064, .09, .05)], marks: [(x, y, z) => Q.f(x, y, z, 'head'), (x, y, z) => .066 - Math.hypot(x * .56, (y + .052) * .9) - Math.max(0, .17 - z) * 1.2] });
    skin(k, S, [Q.a, Q.b, Q.nose], OF); for (const s of [-1, 1]) k.ball(.019, dk(Q.nose, .45), { x: s * .046, y: -.026, z: front(S, .046, -.026)[2], sx: .8, sz: .4, rz: s * .3, seg: 8, rows: 5, shade: 0, vary: 0 }); C.smile(k, .05, -.076, front(S, 0, -.076)[2] + .003, dk(Q.nose, .55), { l: .016, r: .016, curve: .3 });
    dots(k, S, [.082, .05, .036, 1.22], { iris: '#8a5a34', line: '#2a1c20', lid: dk(base, .1), shut: .86 });
    for (const s of [-1, 1]) { ear(k, 'leaf', .085, .165, [Q.ear ? Q.b : base, '#f0b0a4'], { x: s * .118, y: .065, z: -.005, rz: -s * 1.72, ry: s * .3, d: .05 }); if (sd % 3) horn(k, sd % 2 ? [[s * .06, .11, -.02], [s * .13, .145, -.015], [s * .165, .2, .005], [s * .15, .25, .02]] : [[s * .06, .11, -.02], [s * .15, .125, -.02], [s * .22, .165, -.005], [s * .245, .225, .01]], [.038, .034, .024, .004], Q.horn); }
    for (const [x, z, d] of [[0, .05, 0], [-.036, .03, -.03], [.036, .03, .03], [0, .0, 0]]) pipe(k, [[x, .135, z - .02], [x + d * .6, .152, z + .03], [x + d, .112, z + .085]], [.034, .032, .005], lt(base, .1), { seg: 7, tex: FUR });
  },
  tail: (k, Q) => { const c = hue(Q, 0, .85, -.6, 'body'); pipe(k, [[0, -.02, .08], [0, .0, -.0], [0, -.08, -.045], [0, -.24, -.05], [0, -.34, -.045]], [.04, .036, .024, .021, .022], c, { seg: 7, tex: FUR }); skin(k, soft('cow-t', { at: [0, -.42, -.045], n: 5, R: .3, list: [one(Lb(0, -.38, -.045, 0, -.42, -.045, .036, .052)), one(Lb(0, -.42, -.045, .012, -.52, -.05, .044, .006, .02))] }), [dk(c, .3)], OF); }, tailAt: [0, .82, -.5],
  collar: (k, sd) => { if (sd % 2) return; k.geo(new THREE.TorusGeometry(.142, .017, 7, 24), '#c8503c', { sy: 1.0, vary: 0, tex: NOSE }); k.group({ y: -.165, z: .01 }, () => { k.turn([[0, .014], [.022, .014], [.034, -.012], [.048, -.066], [.04, -.068], [0, -.05]], '#e0aa40', { seg: 14, tex: 7 }); k.ball(.014, '#8a6424', { y: -.07, seg: 7, rows: 5 }); }); },
};

/* ---------- the goat ---------- */
const GOAT = {
  hip: .355, up: .17, low: .185, lx: .085, fz: .17, bz: -.2, neck: [0, .5, .2], nk: .17, idle: -.98, graze: 1.05, head: .2, bellyY: .285, s: 1.12,
  body: (k, Q) => {
    coat(k, Q, 'goat', 'body', { at: [0, .45, -.03], n: 10, R: .6, list: [E(0, .45, -.1, .148, .138, .2), E(0, .455, .1, .138, .132, .17, .1)] });
    // the long hair along its sides
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -.26 + i * .085, w = .148 * Math.sqrt(Math.max(.1, 1 - ((z + .02) / .34) ** 2)), q = hue(Q, s * .12, .4, z, 'body'); pipe(k, [[s * w * .92, .44, z], [s * (w * 1.02 + .006), .37, z - .008], [s * w * .84, .272 - (i % 2) * .018, z - .028]], [.05, .054, .006], i % 2 ? q : lt(q, .1), { seg: 6, sub: 2, flat: .6, tex: FUR }); }
    k.ball(.056, '#f0b0a8', { y: .322, z: -.15, sy: .9, seg: 10, rows: 7, vary: 0, tex: FUR }); for (const s of [-1, 1]) k.tube([[s * .024, .29, -.15], [s * .03, .25, -.15]], [.016, .012], '#e89c98', { seg: 6 }); },
  leg: (k, Q, f) => { const q = f && Q.front === 'b' && !isB(Q, 0, 0, 0, 'leg') && Q === COATS.goat[0] ? Object.assign({}, Q, { a: Q.b }) : Q; shank(k, q, [[-.19, .032, .034, 0], [-.17, .04, .041, 0], [-.08, .048, .052, 0], [0, .06, .074, 0], [.055, .038, .05, 0]], 0, 0); },
  shin: (k, Q) => { shank(k, Q, [[-.13, .034, .035, 0], [-.06, .036, .037, 0], [0, .039, .04, 0], [.02, .025, .026, 0]], 0, -.17); loft(k, [[-.187, .04, .05, .01], [-.175, .045, .055, .01], [-.122, .036, .039, .002]], '#5a4640', { seg: 9, sub: 1, tex: NOSE }); },
  neckG: (k, Q) => { const c = hue(Q, 0, .5, .24, 'body'); skin(k, soft('goat-n', { at: [0, .0, .06], n: 6, R: .4, list: [Lb(0, -.035, -.01, 0, 0, .17, .092, .07, .03)] }), [c], OF); for (let i = 0; i < 3; i++) pipe(k, [[(i - 1) * .04, -.05, .03], [(i - 1) * .046, -.095, .045], [(i - 1) * .03, -.14, .05]], [.036, .032, .004], i === 1 ? c : lt(c, .1), { seg: 6, tex: FUR }); },
  headG: (k, Q, sd) => {
    const base = hue(Q, .1, 0, .03, 'head'), lop = sd % 3 === 1, S = soft('goat-h' + COATS.goat.indexOf(Q), { at: [0, .0, .05], n: 9, R: .4, list: [E(0, .018, .03, .092, .09, .094), Lb(0, -.012, .07, 0, -.03, .14, .062, .046, .05), E(.03, -.02, .08, .046, .042, .056, .03)], marks: [(x, y, z) => Q.f(x, y, z, 'head')] });
    skin(k, S, [Q.a, Q.b], OF); const nz = front(S, 0, -.008)[2]; k.ball(.022, Q.nose, { y: -.01, z: nz - .003, sx: 1.15, sy: .62, sz: .6, seg: 9, rows: 6, vary: 0, tex: NOSE }); C.smile(k, .024, -.045, front(S, 0, -.045)[2] + .002, dk(Q.nose, .5), { l: .009, r: .009, curve: .4 }); dots(k, S, [.056, .034, .026, 1.14], { iris: '#e0aa40', bar: 1, line: '#2a1c20' });
    for (const s of [-1, 1]) { ear(k, 'leaf', .058, lop ? .14 : .12, [base, '#f0b0a4'], { x: s * .076, y: .05, z: -.005, rz: -s * (lop ? 2.45 : 1.7), ry: s * .35, d: .036 }); const H = [], R = [], n = 6; for (let i = 0; i <= n; i++) { const u = i / n; H.push([s * (.034 + u * (sd % 2 ? .1 : .05) + (sd % 2 ? sin(u * 3) * .02 : 0)), .08 + sin(u * 1.75) * .125, .0 - (1 - cos(u * 2.1)) * .105]); R.push(.026 * (1 - u * .82) + .001); } horn(k, H, R, Q.horn); }
    pipe(k, [[0, -.05, .1], [0, -.09, .112], [.006, -.15, .105]], [.026, .03, .004], lt(base, .14), { seg: 8, tex: FUR }); for (const d of [-1, 0, 1]) pipe(k, [[d * .016, .098, .0], [d * .024, .115, .034], [d * .03, .088, .066]], [.022, .021, .004], lt(base, .1), { seg: 6, tex: FUR });
  },
  tail: (k, Q) => { const c = hue(Q, 0, .55, -.34, 'body'); pipe(k, [[0, -.03, .05], [0, .03, -.01], [0, .085, -.05]], [.036, .042, .005], c, { seg: 8, tex: FUR }); }, tailAt: [0, .54, -.28],
  collar: (k, sd) => { if (sd % 2) return; k.geo(new THREE.TorusGeometry(.085, .012, 7, 20), '#c8503c', { vary: 0, tex: NOSE }); k.turn([[0, .006], [.014, .006], [.03, -.044], [0, -.03]], '#e0aa40', { y: -.1, z: .012, seg: 10, tex: 7 }); },
};
const FORM = { cow: COW, goat: GOAT };
class Grazer {
  constructor(kind, coat, seed) {
    const F = this.F = FORM[kind] || GOAT, L = COATS[kind] || COATS.goat, q = coat % L.length, Q = L[q], sd = this.sd = seed % 997, v = sd % 6, K = (n, fn, x) => geo([kind, q, n, x == null ? '' : x].join(), fn); this.kind = kind; this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); this.root.scale.setScalar(F.s * (1 + (sd % 5 - 2) * .02));
    node(K('body', k => F.body(k, Q)), b); this.neck = new THREE.Group(); this.neck.position.set(...F.neck); b.add(this.neck); node(K('neck', k => F.neckG(k, Q)), this.neck); this.col = node(K('collar', k => { k.ball(.0001, '#6a3f28', { seg: 3, rows: 2 }); F.collar(k, v); }, v), this.neck, 0, .002, F.nk * .42); this.head = node(K('head', k => F.headG(k, Q, v), v), this.neck, 0, .012, F.nk); this.head.scale.setScalar(1.16);
    this.tail = node(K('tail', k => F.tail(k, Q)), b, ...F.tailAt); this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const f = z > 0, u = node(K('leg', k => F.leg(k, Q, f), f ? 'f' : 'b'), b, x * F.lx, F.hip, f ? F.fz : F.bz), l = node(K('shin', k => F.shin(k, Q)), u, 0, -F.up, 0); u.low = l; u.f = f; return u; });
    V.sew(this.root, mats.actor, ['graze', kind, q, v].join()); this.s = { speed: 0, graze: 0, look: 0, lie: 0, fuss: 0, glad: 0 }; this.ph = sd; this.sp = this.g = this.hd = this.ly = this.fs = this.gl = 0; this.fl = { n: 2 + sd % 4, u: 0 };
  }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) {
    const F = this.F, s = this.s, cow = this.kind === 'cow', T = t + this.sd, e = (r) => 1 - Math.exp(-dt * r); this.sp += (s.speed - this.sp) * e(7); const v = this.sp / F.s, go = clamp(v * (cow ? 2.3 : 1.4), 0, 1), run = cow ? sstep(.9, 1.4, v) * .5 : sstep(1.3, 2, v), stride = cow ? .62 : .4; this.ph += dt * v / stride * PI; const p = this.ph;
    this.g += ((s.graze && v < .12 && !s.lie ? 1 : 0) - this.g) * e(cow ? 1.7 : 2.6); this.ly += ((s.lie && v < .1 ? 1 : 0) - this.ly) * e(1.6); this.hd += (clamp(s.look || 0, -1.25, 1.25) - this.hd) * e(cow ? 2.2 : 4); this.fs += ((s.fuss ? 1 : 0) - this.fs) * e(9); this.gl += ((s.glad ? 1 : 0) - this.gl) * e(3); const g = this.g, ly = sstep(0, 1, this.ly), br = sin(T * (cow ? 1.1 : 1.7));
    this.legs.forEach((n, i) => { const o = run > .5 ? (i < 2 ? i * .5 : PI + (i - 2) * .5) : [0, PI, PI * 1.5, PI * .5][i], a = p + o, am = (cow ? .4 : .5) + run * .25; let u = -sin(a) * am * go, l = Math.max(0, cos(a)) * am * 1.5 * go; const fold = n.f ? [-1.15, 2.55] : [-1.2, 2.3]; u = lerp(u, fold[0], ly); l = lerp(l, fold[1], ly); if (i === 2 && this.fs > .01) { u -= this.fs * (.5 + sin(T * 9) * .12); l += this.fs * 1.1; } n.rotation.x = u; n.low.rotation.x = l; n.rotation.z = ly * (n.position.x > 0 ? .3 : -.3); });
    const shift = sin(T * .23) * (1 - go) * (1 - ly); this.b.position.y = -(F.hip - .1 * (cow ? 1 : .62)) * ly * (cow ? .86 : .82) + abs(sin(p)) * (cow ? .012 : .014) * go + run * Math.max(0, sin(p)) * .07 + this.hop(dt, T, go); this.b.rotation.z = sin(p) * .018 * go + shift * .014 + ly * .05; this.b.rotation.x = g * (cow ? .035 : .05) + run * sin(p) * .07; this.b.scale.set(1 + br * .008, 1 + br * .007, 1);
    const chew = (g > .5 || this.gl > .4 || sin(T * .21) > -.3 ? 1 : 0) * sin(T * (cow ? 4.6 : 8)), nod = sin(p * 2) * .045 * go, N = lerp(lerp(F.idle, F.idle + .24, ly) - this.gl * .06, F.graze, g) + nod + sin(T * .8) * .02; this.neck.rotation.set(N, this.hd * .55 * (1 - g) + g * sin(T * .37) * .3, 0);
    const lvl = -N * .88 + (cow ? .24 : .3); this.head.rotation.set(lerp(lvl, .06, g) + chew * .018 - this.gl * .1, this.hd * .5 * (1 - g), chew * .035 + sin(T * .31) * .05 * (1 - g));
    this.fl.n -= dt; if (this.fl.n < 0) { this.fl.n = cow ? 2 + Math.random() * 5 : 1 + Math.random() * 3; this.fl.u = 1; } this.fl.u = Math.max(0, this.fl.u - dt * (cow ? .8 : 1.4)); this.tail.rotation.set(cow ? .06 + go * .1 : -.1, sin(this.fl.u * PI * 2) * (cow ? .75 : .5) + (this.gl > .3 && !cow ? sin(T * 17) * .35 : 0), sin(this.fl.u * PI * 2) * (cow ? .5 : 0));
  }
  hop() { return 0; }
  remove() { this.root.removeFromParent(); this.root.traverse(m => { if (m.skeleton) m.skeleton.dispose(); }); }
}
V.Grazer = Grazer;

/* ---------- their houses ---------- */
const OAK = ['#8f6b46', '#7d5b3a', '#9a7650', '#6d4d31'], STONE = ['#a59b89', '#948a78', '#b3a996', '#857c6c'], STRAW = ['#cfae5e', '#bd9a4c', '#dcc079'], SLATE = ['#5c6268', '#525860', '#676d72', '#596064'];
const straw = (k, n, w, d, z, y) => { for (let i = 0; i < n; i++) k.brick(.13 + k.R() * .1, .006, .011, STRAW[i % 3], { x: (k.R() - .5) * w, y: (y || .008) + k.R() * .025, z: (z || 0) + (k.R() - .5) * d, ry: k.R() * 6.3, rz: (k.R() - .5) * .3, shade: 0 }); };
const hayHeap = (k, x, y, z, s) => k.group({ x, y, z, s }, () => { k.lump(.17, '#8a7338', { sy: .5, sx: 1.2, det: 2, lump: .3, y: .04, flat: .4 }); for (let i = 0; i < 120; i++) { const a = k.R() * 6.28, r = Math.sqrt(k.R()) * .22, h = .115 * (1 - (r / .24) ** 2), b = k.R() * 6.28, l = .05 + k.R() * .05; k.tube([[cos(a) * r * 1.2 - cos(b) * l, h + k.R() * .02, sin(a) * r - sin(b) * l], [cos(a) * r * 1.2, h + .022 + k.R() * .02, sin(a) * r], [cos(a) * r * 1.2 + cos(b) * l, h + (k.R() - .3) * .035, sin(a) * r + sin(b) * l]], [.004, .006, .002], ['#b99f52', '#a68a42', '#c9b468', '#8f9a4c'][i % 4], { seg: 3 }); } });
const churn = (k, x, z, c) => k.group({ x, z }, () => { k.turn([[0, 0], [.1, 0], [.112, .02], [.112, .24], [.06, .33], [.055, .37], [.08, .4], [.085, .43], [.0, .44]], c || '#9aa3a6', { seg: 18, shade: .25 }); for (const y of [.05, .22]) k.turn([[.112, y], [.118, y + .012], [.112, y + .024]], '#7d868a', { seg: 18, shade: 0 }); for (const s of [-1, 1]) k.tube([[s * .07, .36, 0], [s * .13, .35, 0], [s * .125, .28, 0]], .011, '#7d868a', { seg: 5 }); });
V.model('cow-byre', (k, o) => {
  const W = 2.62, D = 1.24, H = 1.16, z0 = -.14; k.group({ z: z0 }, () => {
    k.stones(W, H, .16, STONE, { z: -D / 2 }); for (const s of [-1, 1]) { k.stones(D, H, .16, STONE, { x: s * (W / 2 - .08), ry: PI / 2 }); k.slab([[-D / 2 - .06, 0], [D / 2 + .06, 0], [0, .52]], .12, OAK[s > 0 ? 0 : 2], { x: s * (W / 2 - .1), y: H - .02, ry: PI / 2, bevel: .004 }); }
    k.brick(W - .2, .012, D - .1, '#5a4836', { shade: 0 }); for (let i = 0; i < 5; i++) { const x = -W / 2 + .1 + i * (W - .2) / 4; k.box(.1, H - .14, .1, OAK[i % 4], { x, z: D / 2 - .02, r: .015, rz: (k.R() - .5) * .02 }); } k.box(W - .06, .12, .11, OAK[3], { y: H - .24, z: D / 2 - .02, r: .015 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.tube([[s * .63 + q * .52, H - .46, D / 2 - .02], [s * .63 + q * .32, H - .2, D / 2 - .02]], .034, OAK[1], { seg: 6 });
    // a half door on the left, open on the right; the manger with hay behind
    k.group({ x: -W / 2 + .4, z: D / 2 + .02 }, () => { for (let i = 0; i < 5; i++) k.box(.108, .62, .035, i === 3 ? '#7d8a78' : '#5f7568', { x: -.23 + i * .114, y: .05, r: .008, lite: 1, vary: .08 }); for (const y of [.12, .52]) k.box(.58, .06, .02, '#4e6156', { y, z: .025, r: .006 }); });
    k.box(W - .3, .06, .3, OAK[1], { y: .3, z: -D / 2 + .26, r: .01 }); k.box(W - .3, .2, .04, OAK[0], { y: .3, z: -D / 2 + .42, r: .01 }); for (const x of [-.9, -.3, .3, .9]) { k.box(.06, .32, .24, OAK[3], { x, z: -D / 2 + .27, r: .01 }); hayHeap(k, x, .38, -D / 2 + .26, .85); } straw(k, 130, W - .3, D - .2, .05, .016);
    k.group({ y: H - .02 }, () => k.tiles(W, D, .56, SLATE, { out: .2, side: .26, tw: .2, th: .19 })); k.tube([[-W / 2 - .14, H + .57, 0], [W / 2 + .14, H + .57, 0]], .04, '#4a5056', { seg: 7 });
    k.group({ x: .02, y: H - .32, z: D / 2 + .08 }, () => { k.tube([[0, .16, -.08], [0, .17, .03]], .01, '#3c4248', { seg: 4 }); k.cyl(.035, .045, .1, '#ffcf7a', { y: .0, z: .03, seg: 8, glow: 1.2 }); k.cone(.06, .05, '#3c4248', { y: .1, z: .03, seg: 8 }); });
  });
  churn(k, -1.02, .66); churn(k, -.76, .7, '#a7aeb0'); k.group({ x: 1.12, z: .68 }, () => { k.cyl(.13, .13, .04, OAK[2], { y: .2, seg: 14 }); for (let i = 0; i < 3; i++) k.tube([[cos(i * 2.1) * .07, .2, sin(i * 2.1) * .07], [cos(i * 2.1) * .12, 0, sin(i * 2.1) * .12]], .018, OAK[3], { seg: 5 }); }); straw(k, 40, 2.2, .3, .68);
});
V.model('goat-shed', (k, o) => {
  const W = 1.62, D = .66, H = .74, z0 = -.05; k.group({ z: z0 }, () => {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(.115, H + (s < 0 ? 0 : 0) + (5 - i) * .012, .04, OAK[(i + (s > 0 ? 2 : 0)) % 4], { x: s * (W / 2 - .02), z: -D / 2 + .06 + i * .115, ry: PI / 2, r: .008, lite: 1, vary: .08 }); for (let i = 0; i < 13; i++) k.box(.122, H + .1, .035, OAK[i % 4], { x: -W / 2 + .08 + i * .122, z: -D / 2, r: .008, lite: 1, vary: .08 });
    k.brick(W - .08, .01, D - .04, '#5a4836', { shade: 0 }); for (const x of [-W / 2 + .03, -.12, W / 2 - .03]) k.tube([[x, 0, D / 2], [x + .01, H * .5, D / 2 + .008], [x, H, D / 2]], [.045, .04, .036], '#8a7a62', { seg: 7 }); k.tube([[-W / 2 - .06, H - .06, D / 2 + .01], [0, H - .05, D / 2 + .02], [W / 2 + .06, H - .064, D / 2 + .01]], .036, '#7d6c54', { seg: 7 });
    // turf on the roof, because goats
    k.group({ y: H + .07, rx: .14 }, () => { k.box(W + .26, .05, D + .28, OAK[3], { r: .01 }); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) k.lump(.12, ['#6a8442', '#748f49', '#61793c'][(i + j) % 3], { x: -W / 2 - .02 + i * .154, z: -D / 2 - .02 + j * .18, y: .07 + k.R() * .012, sx: 1.05, sz: 1.15, sy: .5, det: 1, lump: .22, shade: .25 }); for (let i = 0; i < 230; i++) { const x = (k.R() - .5) * (W + .12), z = (k.R() - .5) * (D + .14), h = .06 + k.R() * .07; k.tube([[x, .1, z], [x + (k.R() - .5) * .05, .1 + h, z + (k.R() - .5) * .05]], [.008, .001], ['#7f9a4c', '#8fa956', '#6a8541'][i % 3], { seg: 3 }); } for (let i = 0; i < 9; i++) { const x = (k.R() - .5) * W, z = (k.R() - .5) * D * .8; k.ball(.02, ['#e9e2cf', '#d9b84a'][i % 2], { x, y: .21, z, seg: 6, rows: 4 }); } });
    k.group({ x: .36, y: .22, z: -D / 2 + .1 }, () => { for (let i = 0; i < 7; i++) k.tube([[-.27 + i * .09, 0, .02], [-.27 + i * .09, .28, .13]], .01, OAK[2], { seg: 4 }); k.box(.62, .03, .03, OAK[3], { y: .27, z: .13, r: .008 }); hayHeap(k, 0, .08, .04, .95); }); straw(k, 80, W - .2, D - .1, .03, .014);
    // the board with teeth marks
    k.group({ x: -.46, y: .1, z: D / 2 + .035 }, () => { for (let i = 0; i < 4; i++) k.box(.135, .4 - (i === 2 ? .05 : i === 1 ? .02 : 0), .03, i % 2 ? '#a5563f' : '#97493a', { x: -.21 + i * .14, r: .006, lite: 1 }); k.box(.56, .05, .02, OAK[3], { y: .1, z: .02, r: .005 }); });
  });
  k.group({ x: .66, z: .33 }, () => { k.turn([[0, 0], [.1, 0], [.12, .09], [.108, .09], [.09, .015], [0, .015]], '#7d868a', { seg: 16 }); k.cyl(.1, .1, .008, '#7fa6b0', { y: .06, seg: 16, r: 0 }); }); k.group({ x: .3, z: .36, ry: .5 }, () => { k.cyl(.12, .13, .16, OAK[1], { seg: 11 }); k.cyl(.105, .105, .008, '#c9a272', { y: .158, seg: 11, r: 0 }); }); straw(k, 26, 1.5, .2, .34);
});

/* ---------- hands ---------- */
const P = V.pose, put = (at, kind, o) => ({ at, d: 0, fx: 1, on: () => V.fx(kind, typeof o === 'function' ? o() : o) }), kit = (n, fn) => { const k = new Kit(n); fn(k); return V.mesh(k, mats.actor); };
P('milking', { still: 1, d: 1.32, ex: 'calm', k: [[0, { lLx: -1.62, sL: 1.75, lRx: -1.3, sR: 1.9, kR: .5, tx: .3, hx: .12, hy: .25, R: [-.06, .0, .33], L: [.07, .09, .31] }], [.25, { R: [-.06, .09, .31], L: [.07, .04, .33] }], [.5, { R: [-.06, .09, .31], L: [.07, .0, .33] }], [.75, { R: [-.06, .04, .33], L: [.07, .09, .31] }], [1, { R: [-.06, .0, .33], L: [.07, .09, .31] }]] });
P('grooming', { quick: 14, d: .96, ex: 'calm', k: [[0, { R: [-.14, .3, .3], L: [.13, .22, .28], tx: .16, hx: .05 }], [.5, { R: [.1, .2, .34], tx: .26 }], [1, { R: [-.14, .3, .3], tx: .16 }]] });
P('stroking', { quick: 12, d: 1.3, ex: 'happy', k: [[0, { R: [-.1, .27, .3], tx: .14, hx: .08 }], [.5, { R: [-.02, .23, .36], tx: .2 }], [1, { R: [-.1, .27, .3], tx: .14 }]] });
const pailG = () => kit('milkpail', k => { k.turn([[0, 0], [.085, 0], [.092, .008], [.118, .19], [.125, .196], [.115, .2], [.108, .19], [.084, .014], [0, .012]], '#9da6a9', { seg: 22, shade: .3 }); for (const [r, y] of [[.098, .05], [.113, .15]]) k.turn([[r, y], [r + .006, y + .008], [r + .002, y + .018]], '#7f898d', { seg: 22, shade: 0 }); });
const beastAt = (c) => { let b = null, bd = 3; for (const q of gardenBeasts()) { const p = gardenBeastPos(q); if (!p) continue; const d = hypot(p.x - c.x, p.y * ZS - c.z); if (d < bd) { bd = d; b = q; } } return b; };
const flank = (c, h) => { const b = beastAt(c), y = b ? { cow: .82, goat: .5, hen: .22 }[b.kind] : .5, w = b ? b.K.r : .2, d = hypot(c.x - c.p.x, c.z - c.p.z) || 1; return { x: c.x - (c.x - c.p.x) / d * w, y: c.g + y * (h || 1), z: c.z - (c.z - c.p.z) / d * w }; };
const mouth = (c) => { const b = beastAt(c), B = b && HERD.get(b.id); if (B && B.b.head) { const v = new THREE.Vector3(0, -.04, B.b.kind === 'cow' ? .3 : .19); return B.b.head.localToWorld(v); } return new THREE.Vector3(c.x, c.g + .2, c.z); };
const piles = []; const dropHay = (c) => { const m = mouth(c), k = kit('hayflake', q => hayHeap(q, 0, 0, 0, .9)); { const b = beastAt(c), p = b && gardenBeastPos(b); if (p) { m.x = p.x + sin(p.yaw) * (b.K.half + .26); m.z = p.y * ZS + cos(p.yaw) * (b.K.half + .26); } } k.position.set(m.x, V.stand(m.x, m.z / ZS), m.z); S.actors.add(k); piles.push({ m: k, t: 0, d: 6.5 }); };
Object.assign(V.GROWDO, {
  beastfeed: (c) => { const b = beastAt(c); if (b && b.kind === 'hen') { c.pose('sowcast', .9); return [.18, .4, .62].map(at => put(at, 'chip', () => { const h = c.hand('R'); return { x: h.x, y: h.y, z: h.z, n: 9, dir: [(c.x - h.x) * 1.7, .5, (c.z - h.z) * 1.7], out: .55, size: .014, c: ['#e8c96a', '#d9ae4a', '#c98a2e'] }; })); } c.pose('laydown', 1.1); const hold = kit('hayarm', q => hayHeap(q, 0, 0, 0, .75)); c.hold(hold, .55); return [{ at: .55, d: 0, on: () => dropHay(c) }, put(.6, 'leaf', () => { const m = mouth(c); return { x: m.x, y: c.g + .15, z: m.z, n: 9, w: .4, up: .6, size: .025, c: STRAW }; })]; },
  beasttreat: (c) => { c.pose('reach', 1.2); const id = String(c.id || '').split(':')[1] || 'apple'; let m = null; try { m = V.thing('crop', id); } catch (e) { m = null; } return [m ? V.fly(m, () => c.hand('R'), () => mouth(c), { at: .25, d: .5, arc: .08, spin: 1, s0: .55, s1: .4 }) : null, put(.85, 'chip', () => { const q = mouth(c); return { x: q.x, y: q.y, z: q.z, n: 6, size: .014, up: .4, c: ['#d8703a', '#e8d9a0', '#8aa04c'] }; }), glad(c, 1)]; },
  beastbrush: (c) => { c.pose('grooming', 2.1); const b = V.growTool ? V.growTool('brush') : null; if (b) c.hold(b, 2.1); return [[.3, .78, 1.26, 1.74].map(at => put(at, 'dust', () => Object.assign(flank(c), { n: 4, w: .24, size: .03, up: .35, c: ['#d9cbb0', '#b9a88a'] }))), glad(c, .8), put(2, 'glint', () => Object.assign(flank(c, 1.1), { n: 8, w: .5, c: ['#fff6d8', '#ffe9a0'] }))]; },
  beaststroke: (c) => { const b = beastAt(c); c.pose(b && b.kind === 'hen' ? 'kneel' : 'stroking', 1.25); return [glad(c, .4)]; },
  beastmilk: (c) => { if (!c.me) c.pose('milking', 3.5); return []; }, beastsqueeze: (c) => { if (!c.me) c.pose('milking', 2.6); const q = +c.id || 0; return [put(0, 'splash', { x: c.x, y: c.g + .19, z: c.z, n: q === 2 ? 5 : 2, w: .06, up: .55, out: .22, size: .016, c: ['#fffaf0', '#f4ecd8'] })]; }, beastup: () => [],
  beastpail: (c) => { c.pose('tugging', .8); const m = kit('pailup', k => { k.turn([[0, 0], [.085, 0], [.118, .19], [.108, .19], [0, .16]], '#9da6a9', { seg: 18 }); k.cyl(.105, .105, .006, '#fbf6ea', { y: .165, seg: 18, r: 0 }); k.tube([[-.115, .19, 0], [-.07, .27, 0], [0, .3, 0], [.07, .27, 0], [.115, .19, 0]], .007, '#6d777c', { seg: 4 }); }); return [V.fly(m, [c.x, c.g, c.z], c.pocket, { at: .25, d: .6, arc: .3, spin: 0, s1: .5 }), put(.3, 'glint', { x: c.x, y: c.g + .3, z: c.z, n: 8, w: .2, c: ['#fffaf0', '#ffe9a0'] })]; },
  beastcheese: (c) => { c.pose('laydown', 1.1); let m = null; try { m = kit('cheese', k => { k.cyl(.11, .11, .08, '#e2b95a', { seg: 20, r: .02 }); k.cyl(.105, .105, .004, '#f0cf82', { y: .08, seg: 20, r: 0 }); }); } catch (e) { m = null; } const h = [c.x, c.g + .55, c.z - .3]; return [m ? c.id === 'take' ? V.fly(m, h, c.pocket, { at: .2, d: .6, arc: .3, spin: 0, s1: .5 }) : V.fly(m, () => c.hand('R'), h, { at: .35, d: .5, arc: .15, spin: 0 }) : null]; },
  beastmuck: (c) => { c.pose('dig', 1.4); c.hold(V.tool('spade'), 1.4); return [.35, .95].map(at => put(at, 'soil', { x: c.x, y: c.g + .1, z: c.z - .1, n: 9, w: .5, up: 1.1, size: .028, c: ['#5a4128', '#c2a25c', '#6d5230'] })); },
});
const heartM = (i) => { const k = new Kit('heart' + i); k.slab([[0, -.05], [.045, .0], [.05, .03], [.028, .048], [0, .026], [-.028, .048], [-.05, .03], [-.045, 0]], .016, i % 2 ? '#d9506a' : '#e8788a', { bevel: .006, glow: .25, shade: 0 }); return V.mesh(k, mats.actor); };
const glad = (c, at) => ({ at, d: 0, on: () => { const b = beastAt(c), B = b && HERD.get(b.id); if (B) { B.glad = V.t + 2.4; const p = gardenBeastPos(b); const y = B.b.root.position.y + { cow: 1.3, goat: .9, hen: .5 }[b.kind]; V.play([0, 1, 2].map(i => { const m = heartM(i), x = p.x + (i - 1) * .16, z = p.y * ZS + .1; return V.fly(m, [x, y, z], [x + (i - 1) * .1, y + .4 + i * .08, z], { at: i * .14, d: 1.1, arc: 0, spin: 0, s0: .5, s1: 1 }); })); } } });

/* ---------- the herd, each frame ---------- */
const HERD = new Map(), HENS = [['#9a4a26', '#c98440', '#3a2620'], ['#ddd2ba', '#f3ecdc', '#8d8474'], ['#33302f', '#5a5450', '#1d1b1b'], ['#b98a4a', '#e3c88c', '#6a4526']]; let pail = null, milk = null, rim = null, beat = null, stool = null, flash = 0; const RGB = new THREE.Color();
function herdFrame(dt, t) {
  gardenBeastFrame(dt); const L = gardenBeasts(), F = U.uHead.value; for (const b of L) {
    const p = gardenBeastPos(b); if (!p) continue; let q = HERD.get(b.id); const fresh = !q; if (abs(p.x - F.x) > 34 || abs(p.y * ZS - F.z) > 30) { if (q) { const h = q; h.seen = V.frame; V.melt.away(h, h.b.root, () => { h.b.remove(); if (HERD.get(b.id) === h) HERD.delete(b.id); }); } continue; } if (q && q.going) V.melt.back(q, q.b.root); if (!q) { const hen = b.kind === 'hen', h = HENS[b.coat % 4], a = hen ? new V.Pet({ species: 'hen', a: h[0], b: h[1], c: h[2], keep: 1, size: 1 }) : new Grazer(b.kind, b.coat, b.seed); if (!hen) S.actors.add(a.root); HERD.set(b.id, q = { b: a, hen, glad: 0 }); } q.seen = V.frame;
    const pd = hypot(F.x - p.x, F.z - p.y * ZS), to = Math.atan2(sin(Math.atan2(F.x - p.x, F.z - p.y * ZS) - p.yaw), cos(Math.atan2(F.x - p.x, F.z - p.y * ZS) - p.yaw)), eat = p.about === 'graze' || p.about === 'eat', heed = p.about === 'greet' || !eat && pd < 3.2, M = _gbea.milk, mine = M && M.b.id === b.id;
    if (q.hen) { q.b.set({ x: p.x, y: p.y, yaw: p.yaw, speed: p.sp, pose: p.about === 'lie' ? 'sleep' : eat ? 'eat' : 'idle', look: heed ? clamp(to, -1, 1) : 0 }); q.b.frame(dt, t); if (fresh) V.melt.comes(q.b.root); continue; }
    q.b.set({ speed: p.sp, graze: eat, lie: p.about === 'lie', look: mine ? (M.bad ? M.side * -1.2 : 0) : heed && abs(to) < 2 ? to : 0, fuss: mine && M.bad >= 2, glad: q.glad > t || p.about === 'milk' }); const r = q.b.root, h = V.stand(p.x, p.y), e = b.K.half * .7, fx = sin(p.yaw), fz = cos(p.yaw), a = V.stand(p.x + fx * e, p.y + fz * e / ZS), z = V.stand(p.x - fx * e, p.y - fz * e / ZS); q.pt = lerp(q.pt || 0, clamp(Math.atan2(z - a, e * 2), -.45, .45), 1 - Math.exp(-dt * 6)); q.h = q.h == null || abs(q.h - h) > 1 ? h : lerp(q.h, lerp(h, (a + z) / 2, .5), 1 - Math.exp(-dt * 12)); r.rotation.order = 'YXZ'; r.position.set(p.x, q.h, p.y * ZS); r.rotation.set(q.pt, p.yaw, 0); q.b.frame(dt, t); if (fresh) V.melt.comes(r);
    if (U.uSnow.value > .3 && t > (q.puff || 0)) { q.puff = t + 2.6 + (b.seed % 7) * .2; const v = q.b.head.localToWorld(new THREE.Vector3(0, 0, b.kind === 'cow' ? .34 : .22)); V.fx('steam', { x: v.x, y: v.y, z: v.z, n: 2, size: .05, up: .12, out: .1 }); }
  }
  for (const [k, q] of HERD) if (V.frame - q.seen > 2) { q.b.remove(); HERD.delete(k); }
  for (let i = piles.length - 1; i >= 0; i--) { const w = piles[i]; w.t += dt; if (w.t > w.d) { w.m.removeFromParent(); piles.splice(i, 1); } else w.m.scale.setScalar(clamp((w.d - w.t) / 2.5, .02, 1)); }
}
function milkFrame(dt, t) {
  const M = typeof _gbea !== 'undefined' && _gbea.milk; if (!pail) return; for (const m of [pail, milk, rim, beat, stool]) m.visible = !!M; if (!M) return; V.pose('me', 'milking', .3); const h = V.stand(M.px, M.py), z = M.py * ZS, f = lerp(.02, .165, M.fill), u = gardenBeastBeat(performance.now()), since = (performance.now() - M.hit) / 1000;
  pail.position.set(M.px, h, z); milk.position.set(M.px, h + f, z); milk.scale.setScalar(.082 + f * .14); milk.visible = M.fill > .02; stool.position.set(M.x, V.stand(M.x, M.y), M.y * ZS); rim.position.set(M.px, h + .215, z); beat.position.copy(rim.position); const good = u < .17 || u > .83, k = since < .24 ? 1 - since / .24 : 0; beat.scale.setScalar(1 + (u > .83 ? 0 : u) * 2.1); beat.material.opacity = clamp(1.1 - (u > .83 ? 0 : u) * .9, .15, 1);
  RGB.set(k > 0 ? ['#d8705a', '#f0d9a0', '#ffd34a'][M.q] : good ? '#fff3c4' : '#f4ead0'); rim.material.color.copy(RGB); rim.scale.setScalar(1 + k * .16); beat.material.color.set(good ? '#ffd34a' : '#f4ead0');
}
V.parts.push({ name: 'beasts',
  build() { for (const q of HERD.values()) q.b.remove(); HERD.clear(); piles.length = 0; pail = pailG(); milk = kit('milktop', k => k.cyl(1, 1, .02, '#fbf6ea', { seg: 22, r: 0, y: -.02 })); stool = kit('milkstool', k => { k.cyl(.13, .13, .04, '#9a7650', { y: .14, seg: 14 }); for (let i = 0; i < 3; i++) k.tube([[cos(i * 2.1) * .07, .15, sin(i * 2.1) * .07], [cos(i * 2.1) * .12, 0, sin(i * 2.1) * .12]], .017, '#6d4d31', { seg: 5 }); }); const line = (r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.14, r, 6, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })); m.rotation.x = -PI / 2; m.renderOrder = 20; const g = new THREE.Group(); g.add(m); g.material = m.material; return g; }; rim = line(.007); beat = line(.0055); for (const m of [pail, milk, stool, rim, beat]) { m.visible = false; S.actors.add(m); } },
  frame(dt, t) { if (typeof gardenBeastOn !== 'function' || !V.playing) return; const on = gardenBeastOn() && !V.underground; for (const q of HERD.values()) q.b.root.visible = on; if (!on) { for (const m of [pail, milk, rim, beat, stool]) if (m) m.visible = false; return; } try { herdFrame(dt, t); milkFrame(dt, t); } catch (e) { if (!V.beastErr) { V.beastErr = 1; console.error('[garden beasts]', e); } } } });
V.herd = HERD;
}
