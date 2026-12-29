/* ============================================================
   THE FLOCK AND THE SHORE'S OWN ANIMALS, built and moved here. (Where they are is the game's business: 82-flock.js, 69-isles.js.)
     new V.Sheep({ seed, lamb, dark, mark })   .set({ speed, graze, look (radians, the head's turn), held, shiver })
     new V.Seal({ seed, c, d, pup, scar, net, bend (0 flat .. 1 head and tail in the air) })   .set({ look, up (0..1 how high the head), swim })
     new V.Puffin(seed)   .set({ fly (0..1), look })          new V.Fennick()   a very old tortoise in a knitted waistcoat   .set({ look })
   Each has .root (y = 0 the ground, facing +z) and .frame(dt, t). Shapes are made once for each kind and shared.
   ============================================================ */
{
const sin = Math.sin, cos = Math.cos, PI = Math.PI, GEO = new Map(), MAT = () => V.beastMat || mats.actor;
const geo = (key, fn) => { let g = GEO.get(key); if (!g) { const k = new Kit(key), r = fn(k); if (r && r.next) while (!r.next().done); GEO.set(key, g = k.build()); AHEAD.delete(key); } return g; };
/** The same in short turns (fn may be a generator): true when it is there. */
const AHEAD = new Map(); function geoAhead(key, fn, until) {
  if (GEO.has(key)) return true; let j = AHEAD.get(key); if (!j) { const k = new Kit(key); AHEAD.set(key, j = { k, it: fn(k) }); } while (performance.now() < until) { if (!j.done) { if (!j.it || !j.it.next || j.it.next().done) j.done = 1; continue; } GEO.set(key, j.k.build()); AHEAD.delete(key); return true; } return false;
}
const node = (g, p, x, y, z, m) => { const n = V.mesh(g, m || MAT()); n.position.set(x || 0, y || 0, z || 0); n.castShadow = true; n.userData.keep = 1; p.add(n); return n; };
/** Blotches of another colour over what has been built since corner n0. */
const mottle = (k, n0, c, f, cut, amt) => { const q = new THREE.Color(c); for (let i = n0; i < k.P.length; i += 3) { const v = noise(k.P[i] * f + 31, k.P[i + 1] * f + k.P[i + 2] * f * 1.3 + 17), a = sstep(cut, cut + .12, v) * (amt == null ? .8 : amt); k.C[i] = lerp(k.C[i], q.r, a); k.C[i + 1] = lerp(k.C[i + 1], q.g, a); k.C[i + 2] = lerp(k.C[i + 2], q.b, a); } };
const eye = (k, x, y, z, r, c) => { k.ball(r, c || '#0d0b0b', { x, y, z, seg: 8, rows: 6, shade: 0, vary: 0 }); k.ball(r * .28, '#fdfbf2', { x: x * 1.13, y: y + r * .5, z: z + r * .62, seg: 5, rows: 4, shade: 0, vary: 0, glow: .25 }); };

/* ---------- sheep ---------- */
const MARKS = ['#a83a34', '#34618f', '#4d7a3c', '#b5702a'];
const woolOf = (o) => [['wool', o.lamb | 0, o.dark | 0, o.mark, o.n].join(), function* (k) {
    const W = o.dark ? '#4a4039' : o.lamb ? '#efe7d5' : '#ddd1b8', W2 = o.dark ? '#5a4e45' : o.lamb ? '#f7f1e2' : '#ece2cb', L = o.lamb, rx = L ? .115 : .2, ry = L ? .11 : .185, rz = L ? .19 : .33, y = L ? .27 : .45; k.shade = .42;
    k.lump(1, W, { det: 3, lump: .1, sx: rx * .94, sy: ry * .92, sz: rz * .95, y, shade: .5 }); yield; const n = L ? 34 : 74;
    for (let i = 0; i < n; i++) { if (i % 6 === 5) yield; const v = 1 - 2 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - v * v), Y = cos(a) * s, X = sin(a) * s; if (Y < -.72) continue; k.lump((L ? .042 : .07) * (.75 + k.R() * .5), k.R() < .4 ? W2 : W, { det: 1, lump: .28, x: X * rx * .8, y: y + Y * ry * .8, z: v * rz * .84, sx: 1.15, sz: 1.2, shade: .22, vary: .05 }); }
    k.lump(L ? .035 : .055, W, { det: 1, y: y + ry * .2, z: -rz * 1.04, sy: 1.7, shade: .4 });
    if (!L && o.mark >= 0) { const n0 = k.P.length; void n0; k.lump(.1, MARKS[o.mark % 4], { det: 2, lump: .3, y: y + ry * .86, z: -.14, sx: 1.25, sy: .5, sz: 1.25, shade: 0, vary: .1 }); }
    // the farmer counts them. There is no number three
    if (!L && o.n && V.DK && V.DK.text) for (const s of [-1, 1]) V.DK.text(k, String([1, 2, 4, 5, 7, 8][o.n % 6]), .17, MARKS[(o.mark + 1) % 4], { x: s * (rx + .034), y: y - .08, z: .02, ry: s * PI / 2, s: 1 });
  }], woolGeo = (o) => geo(...woolOf(o));
const headOf = (o) => [['shead', o.lamb | 0, o.dark | 0, o.horn | 0].join(), (k) => {
  const F = o.dark ? '#1f1a18' : o.lamb ? '#4a423c' : '#2d2826', W = o.dark ? '#4a4039' : '#e6dbc3'; k.shade = .15;
  k.tube([[0, .035, -.06], [0, .03, .02], [0, .005, .09], [0, -.03, .165], [0, -.044, .205]], [.052, .07, .062, .044, .036], F, { seg: 10 }); k.ball(.012, '#0c0909', { x: .016, y: -.032, z: .222, seg: 5, rows: 4 }); k.ball(.012, '#0c0909', { x: -.016, y: -.032, z: .222, seg: 5, rows: 4 }); k.box(.05, .006, .01, '#0c0909', { y: -.064, z: .213, r: .002 });
  for (const s of [-1, 1]) { k.ball(.05, F, { x: s * .115, y: .035, z: -.02, sx: 1.25, sy: .4, sz: .62, rz: s * -.32, seg: 8, rows: 6 }); k.ball(.02, '#c49a34', { x: s * .058, y: .046, z: .06, seg: 8, rows: 6, shade: 0, glow: .12 }); k.brick(.006, .008, .028, '#0b0908', { x: s * .0765, y: .044, z: .063, ry: s * .22, shade: 0 }); }
  k.lump(.058, W, { det: 1, lump: .3, y: .085, z: -.015, sy: .75 }); k.lump(.04, W, { det: 1, lump: .3, y: .1, z: .035, sy: .7 });
  if (o.horn) for (const s of [-1, 1]) { const p = [], r = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 5.2, q = .075 - i * .0025; p.push([s * (.05 + i * .008), .07 + sin(a) * q, -.045 - (1 - cos(a)) * q + .0]); r.push(.03 - i * .0021); } k.tube(p, r, '#b3a27e', { seg: 7, vary: .1 }); }
}], headGeo = (o) => geo(...headOf(o));
const neckOf = (o) => [['sneck', o.lamb | 0, o.dark | 0].join(), (k) => { const W = o.dark ? '#4a4039' : o.lamb ? '#efe7d5' : '#ddd1b8'; k.tube([[0, -.03, -.05], [0, .07, .03], [0, .18, .1]], [.115, .1, .072], W, { seg: 9 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, t = i / 9; k.lump(.05, W, { det: 1, lump: .3, x: sin(a) * .08, y: .01 + t * .16, z: -.01 + t * .09 + cos(a) * .07 }); } }], neckGeo = (o) => geo(...neckOf(o));
const legGeo = (o) => geo(['sleg', o.lamb | 0, o.dark | 0].join(), (k) => { const F = o.dark ? '#1f1a18' : '#2f2926'; if (!o.lamb) k.lump(.06, o.dark ? '#4a4039' : '#ddd1b8', { det: 1, y: -.02, sy: 1.1 }); k.tube([[0, 0, 0], [0, -.13, .008], [0, -.27, 0]], [.036, .023, .021], F, { seg: 6 }); k.box(.045, .035, .055, '#15110f', { y: -.3, z: .006, r: .01 }); });
const horned = (o) => !o.lamb && seedOf(String(o.seed || 'sheep')) % 5 === 1;
class Sheep {
  /** Made ready beforehand, a few ms at a time (one fleece in one go was seventy): true when a sheep like this can be put down. */
  static ahead(o, ms) { const q = Object.assign({ mark: 0, n: 0 }, o), t = performance.now() + ms; q.horn = horned(q); return [woolOf(q), headOf(q), neckOf(q)].every(([key, fn]) => geoAhead(key, fn, t)); }
  constructor(o) {
    o = this.o = Object.assign({ mark: 0, n: 0 }, o); const s = this.sd = seedOf(String(o.seed || 'sheep')), L = !!o.lamb; o.horn = horned(o); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); b.scale.setScalar(L ? .95 : .88);
    node(woolGeo(o), b); const hs = L ? .82 : 1; this.neck = node(neckGeo(o), b, 0, L ? .3 : .5, L ? .14 : .27); this.neck.scale.setScalar(L ? .62 : 1); this.head = node(headGeo(o), this.neck, 0, .19, .125); this.head.scale.setScalar(L ? 1.22 : 1); void hs;
    this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const n = node(legGeo(o), b, x * (L ? .062 : .105), (L ? .315 * .72 : .315), z * (L ? .115 : .2)); n.scale.set(L ? .8 : 1, L ? .72 : 1, L ? .8 : 1); return n; });
    V.sew(this.root, MAT(), [woolOf(o)[0], headOf(o)[0], L].join('/')); this.s = { speed: 0, graze: false, look: 0, held: false, shiver: false }; this.ph = s % 7; this.g = 0; this.hd = 0; this.sp = 0;
  }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) {
    const s = this.s, e = 1 - Math.exp(-dt * 5), L = !!this.o.lamb; this.sp += (s.speed - this.sp) * (1 - Math.exp(-dt * 8)); const v = this.sp, go = clamp(v * 1.6, 0, 1), run = sstep(1.4, 2.6, v); this.ph += dt * (v > .04 ? 3.2 + v * (L ? 6.2 : 4.4) : 0);
    this.g += ((s.graze && v < .1 && !s.held ? 1 : 0) - this.g) * (1 - Math.exp(-dt * 2.4)); this.hd += (clamp(s.look, -1.1, 1.1) - this.hd) * e; const p = this.ph, chew = sin(t * 7 + this.sd) * (sin(t * .4 + this.sd) > -.2 ? 1 : 0);
    this.legs.forEach((n, i) => { const a = p + (i === 0 || i === 3 ? 0 : PI) + run * (i > 1 ? .9 : 0); n.rotation.x = s.held ? .7 + sin(t * 2.2 + i) * .12 : sin(a) * .62 * go; n.rotation.z = s.held ? (i % 2 ? .22 : -.22) : 0; });
    this.b.position.y = Math.abs(sin(p)) * .02 * go + run * Math.max(0, sin(p * 1)) * .1; this.b.rotation.x = run * sin(p) * .1; this.b.rotation.z = sin(p) * .03 * go + (s.shiver ? sin(t * 47) * .018 : 0); this.b.position.x = s.shiver ? sin(t * 53) * .004 : 0;
    const g = this.g; this.neck.rotation.x = lerp(-.05 - run * .12 + sin(p * 2) * .05 * go, L ? 1.75 : 1.92, g) + g * sin(t * .9 + this.sd) * .05; this.neck.rotation.y = this.hd * .5 * (1 - g) + g * sin(t * .33 + this.sd) * .35; this.head.rotation.x = lerp(.16, -.62, g) + chew * .035; this.head.rotation.y = this.hd * .6 * (1 - g); this.head.rotation.z = lerp(0, chew * .03, 1 - g);
  }
  remove() { this.root.removeFromParent(); this.root.traverse(m => { if (m.skeleton) m.skeleton.dispose(); }); }
}
V.Sheep = Sheep;

/* ---------- seals ---------- */
const SEALC = [['#6d7276', '#3d4246'], ['#8a857a', '#4c483f'], ['#4f5559', '#8b9094'], ['#a39c8c', '#5f584b'], ['#5b5a55', '#2d2c2a']];
function sealBody(o) {
  const B = Math.round((o.bend || 0) * 4) / 4; return geo(['seal', o.c, B, o.scar | 0, o.net | 0, o.pup | 0].join(), (k) => {
    const [A, D] = SEALC[o.c % SEALC.length], P = [], R = [], up = B * .34; k.shade = .1; const prof = [[-.62, .035], [-.55, .075], [-.42, .118], [-.24, .165], [-.04, .2], [.14, .198], [.28, .165], [.38, .128], [.45, .105]]; for (const [z, r] of prof) { P.push([sin(z * 3 + o.c) * .03, r * .82 + (z < -.2 ? up * .75 * Math.pow((-z - .2) / .42, 1.6) : 0) + (z > .15 ? (.06 + up * .5) * Math.pow((z - .15) / .3, 1.4) : 0), z]); R.push(r); }
    k.group({ sx: 1.12 }, () => k.tube(P, R, A, { seg: 16, shade: .3, top: A })); mottle(k, 0, D, 9, .52, .75); mottle(k, 0, D, 23, .6, .5);
    if (o.scar) k.tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU; return [cos(a) * .128, .185 + sin(a) * .115 + up * .5, .4 - sin(a) * .04]; }), .007, '#c9b9a8', { seg: 4 });
    if (o.net) for (let j = 0; j < 3; j++) k.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [cos(a) * (.135 + j * .012), .18 + sin(a) * .122, .4 - j * .035 + sin(a * 3 + j) * .02]; }), .008, ['#4f8a78', '#3f7a8a', '#5a9a6a'][j], { seg: 4 }); if (o.net) for (let j = 0; j < 4; j++) k.tube([[(j - 1.5) * .05, .09, .4], [(j - 1.5) * .09, .02, .46], [(j - 1.5) * .13, .012, .56 + j * .02]], .005, '#4f8a78', { seg: 3 });
    const tz = -.6, ty = .035 + up * .75; for (const s of [-1, 1]) k.group({ y: ty, z: tz, ry: s * .3 }, () => { k.slab([[-.02, 0], [.035, .0], [.085, -.2], [.05, -.235], [.02, -.2], [-.01, -.23], [-.045, -.19]], .02, D, { rx: PI / 2 * -1 + .12, bevel: .008 }); });
  });
}
const sealHead = (o) => geo(['sealh', o.c, o.pup | 0].join(), (k) => {
  const [A, D] = SEALC[o.c % SEALC.length], lite = '#' + new THREE.Color(A).lerp(new THREE.Color('#d8d0c0'), .45).getHexString(); k.shade = .12;
  k.tube([[0, -.03, -.1], [0, .005, -.02], [0, .022, .05]], [.104, .104, .092], A, { seg: 14 }); k.ball(.098, A, { y: .03, z: .035, sy: .92, sz: 1.08, seg: 16, rows: 12, shade: .1 }); mottle(k, 0, D, 14, .56, .55); for (const s of [-1, 1]) k.ball(.046, lite, { x: s * .027, y: -.004, z: .122, sy: .82, sz: .95, seg: 10, rows: 8, shade: 0 }); k.ball(.032, lite, { y: -.03, z: .1, seg: 8, rows: 6 }); k.ball(.021, '#15110f', { y: .026, z: .157, sy: .62, sx: 1.15, seg: 8, rows: 6, shade: 0 }); for (const s of [-1, 1]) { eye(k, s * .056, .052, .09, .0235); k.tube([[s * .032, .083, .1], [s * .058, .092, .094], [s * .082, .08, .074]], .006, D, { seg: 4 }); k.ball(.009, '#1b1614', { x: s * .092, y: .04, z: .012, seg: 5, rows: 4 }); for (let i = 0; i < 4; i++) k.tube([[s * .045, .004 - i * .009, .135], [s * (.09 + i * .006), .008 - i * .022, .138], [s * (.125 + i * .004), -.006 - i * .03, .124]], [.0022, .0018, .0008], '#e8dfcc', { seg: 3 }); }
});
const flipGeo = (o) => geo('sealf' + o.c, (k) => { const D = SEALC[o.c % SEALC.length][1]; k.group({ rx: PI / 2 }, () => k.slab([[-.045, 0], [.045, 0], [.06, .1], [.035, .19], [-.01, .205], [-.05, .16]], .022, D, { bevel: .009 })); for (let i = 0; i < 4; i++) k.tube([[-.025 + i * .02, .012, .17 + (i % 2) * .01], [-.028 + i * .022, .014, .205]], .004, '#1a1614', { seg: 3 }); });
class Seal {   // (few of them: they stay in pieces)
  constructor(o) {
    o = this.o = Object.assign({ c: 0, bend: 0 }, o); const s = this.sd = seedOf(String(o.seed || 'seal')); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); const k = (o.pup ? .66 : 1) * (1 + (s % 9 - 4) * .015); b.scale.setScalar(k); this.body = node(sealBody(o), b); const up = Math.round((o.bend || 0) * 4) / 4 * .34;
    this.head = node(sealHead(o), b, 0, .15 + .06 + up * .5, .47); this.y0 = this.head.position.y; if (o.pup) this.head.scale.setScalar(1.2); this.fl = [-1, 1].map(q => { const n = node(flipGeo(o), b, q * .17, .06, .16); n.rotation.set(.1, q * 1.15, 0); n.side = q; return n; }); this.s = { look: 0, up: .3, swim: 0 }; this.lk = 0; this.up = .3; this.sp = s % 5; this.yawn = 0;
  }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) {
    const s = this.s, e = 1 - Math.exp(-dt * 3.2); this.lk += (clamp(s.look, -1.25, 1.25) - this.lk) * e; this.up += (s.up - this.up) * e; const br = sin(t * 1.15 + this.sd), u = this.up;
    this.body.scale.set(1 + br * .012, 1 + br * .02, 1); this.head.rotation.set(lerp(.34, -.28, u) + br * .02, this.lk, sin(t * .5 + this.sd) * .06 + this.lk * -.08); this.head.position.y = this.y0 + u * .07 + br * .003; this.head.position.z = .47 - u * .04;
    for (const n of this.fl) { const w = s.swim ? sin(t * 3 + n.side) * .5 : sin(t * .7 + this.sd + n.side) > .93 ? Math.abs(sin(t * 9)) * .7 : 0; n.rotation.z = n.side * (w + (s.swim ? .5 : 0)); }
  }
  remove() { this.root.removeFromParent(); }
}
V.Seal = Seal;

/* ---------- puffins ---------- */
const puff = () => geo('puffin', (k) => { k.shade = .1; k.ball(.083, '#23211f', { y: .165, sy: 1.4, sz: 1.1, seg: 12, rows: 10 }); k.ball(.075, '#e9e2d2', { y: .152, z: .026, sy: 1.38, sx: .9, seg: 12, rows: 10 }); for (const s of [-1, 1]) { k.tube([[s * .035, .06, .01], [s * .04, .012, .02]], .01, '#d9682a', { seg: 5 }); k.slab([[-.026, 0], [.026, 0], [.04, .06], [-.04, .06]], .008, '#d9682a', { x: s * .042, y: .008, z: .012, rx: PI / 2, bevel: .002 }); } k.cone(.03, .07, '#23211f', { y: .1, z: -.11, rx: -1.9, seg: 6 }); });
const puffHead = () => geo('puffinh', (k) => { k.shade = 0; k.ball(.062, '#23211f', { y: .02, seg: 12, rows: 9 }); for (const s of [-1, 1]) { k.ball(.04, '#e9e2d2', { x: s * .029, y: .016, z: .02, sx: .8, seg: 9, rows: 7 }); k.ball(.0095, '#141110', { x: s * .058, y: .031, z: .036, seg: 6, rows: 5 }); k.tube([[s * .06, .03, .024], [s * .054, .03, .004]], .003, '#b0482a', { seg: 3 }); } k.group({ z: .05, y: .012 }, () => { for (const [z, c, h, w] of [[0, '#4a5560', .037, .021], [.017, '#e8c04a', .038, .021], [.026, '#d9562a', .034, .019], [.045, '#c8441f', .023, .013]]) k.ball(1, c, { z, sx: w * .8, sy: h, sz: .022, seg: 8, rows: 6 }); }); });
const puffWing = (s) => geo('puffinw' + s, (k) => k.slab([[0, .03], [s * .05, .02], [s * .19, -.035], [s * .16, -.05], [0, -.05]], .012, '#1f1d1c', { rx: PI / 2, bevel: .004 }));
class Puffin {
  constructor(seed) { this.sd = seedOf(String(seed)); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); node(puff(), b); this.head = node(puffHead(), b, 0, .27, .035); this.w = [-1, 1].map(s => { const n = node(puffWing(s), b, s * .08, .2, 0); n.side = s; return n; }); this.s = { fly: 0, look: 0 }; this.f = 0; this.lk = 0; }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) { const s = this.s, T = t + this.sd; this.f += (s.fly - this.f) * (1 - Math.exp(-dt * 9)); this.lk += (s.look - this.lk) * (1 - Math.exp(-dt * 9)); const f = this.f; for (const n of this.w) n.rotation.set(0, n.side * (1 - f) * 1.15, n.side * lerp(-1.35, sin(t * 34 + this.sd) * .85, f)); this.b.rotation.x = f * 1.0; this.b.position.y = f * .06 + Math.abs(sin(T * 2.1)) * (sin(T * .7) > .6 ? .012 : 0); this.b.rotation.z = (1 - f) * sin(T * 3) * (sin(T * .6) > .4 ? .07 : .015); this.head.rotation.set(-f * .8 + (sin(T * .9) > .7 ? .4 : 0) * (1 - f), this.lk + Math.round(sin(T * .8) * 1.6) * .28 * (1 - f), 0); }
  remove() { this.root.removeFromParent(); }
}
V.Puffin = Puffin;

/* ---------- Fennick ---------- */
class Fennick {
  constructor() {
    this.root = new THREE.Group(); const SK = '#8a8a5c', SK2 = '#6e7048', WOOL = '#a34a36', W2 = '#d9b45a'; const b = this.b = new THREE.Group(); this.root.add(b);
    node(geo('fennickb', (k) => { k.shade = .15; k.group({ y: .36, z: -.05, rx: -PI / 2 + .2 }, () => { k.turn([[0, .23], [.12, .21], [.22, .13], [.27, .02], [.26, -.03], [0, -.04]], '#6a5232', { seg: 18, shade: 0 }); for (const [r, n, y, q] of [[0, 1, .225, .085], [.135, 6, .185, .075], [.225, 11, .085, .062]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + r; k.lump(q, i % 3 ? '#7f6238' : '#93743f', { det: 1, lump: .12, x: cos(a) * r, z: sin(a) * r, y: y - .035, sy: .62 + r }); } });
      k.group({ y: .36, z: .06 }, () => { k.ball(.2, WOOL, { sy: 1.2, sz: .62, seg: 16, rows: 12 }); for (let j = 0; j < 5; j++) { const y = -.16 + j * .075, r = .203 * Math.sqrt(Math.max(.1, 1 - (y / .245) ** 2)); k.tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 2.6; return [sin(a) * r, y + (i % 2) * .012, cos(a) * r * .63]; }), .0095, W2, { seg: 4 }); } for (let i = 0; i < 4; i++) k.cyl(.014, .014, .012, i === 2 ? '#e8e0cc' : '#3a2a20', { y: -.1 + i * .07, z: .128, rx: PI / 2, seg: 8 }); });
      for (const s of [-1, 1]) { k.tube([[s * .1, .2, .1], [s * .13, .19, .25], [s * .13, .06, .3], [s * .13, .03, .37]], [.07, .062, .05, .05], SK2, { seg: 8 }); k.lump(.062, '#c9a24a', { det: 1, x: s * .13, y: .035, z: .39, sz: 1.4, sy: .7 }); }
      k.tube([[.17, .46, .03], [.26, .36, .1], [.2, .34, .22]], [.05, .044, .036], SK, { seg: 8 }); k.tube([[-.17, .46, .03], [-.27, .37, .1], [-.18, .33, .22]], [.05, .044, .036], SK, { seg: 8 });
      k.group({ y: .335, z: .25, rx: .55 }, () => { for (const s of [-1, 1]) { k.box(.13, .03, .18, '#e6dcc0', { x: s * .067, r: .005 }); k.box(.14, .012, .195, '#3f5a48', { x: s * .068, y: -.012, r: .004 }); } }); }), b);
    this.neck = node(geo('fennickn', (k) => { k.tube([[0, 0, 0], [0, .08, .03], [0, .17, .075]], [.066, .05, .048], SK, { seg: 9 }); for (let i = 0; i < 4; i++) k.tube(Array.from({ length: 9 }, (_, j) => { const a = j / 8 * TAU; return [cos(a) * .056, .03 + i * .034, .012 + i * .016 + sin(a) * .056]; }), .006, SK2, { seg: 3 }); }), b, 0, .53, .02);
    this.head = node(geo('fennickh', (k) => { k.shade = .1; k.ball(.088, SK, { sy: .84, sz: 1.2, z: .03, seg: 14, rows: 10 }); k.ball(.05, SK, { y: -.02, z: .11, sy: .72, seg: 10, rows: 8 }); k.tube([[-.05, -.032, .115], [0, -.045, .158], [.05, -.032, .115]], .005, '#3a3a24', { seg: 4 }); for (const s of [-1, 1]) { eye(k, s * .06, .03, .083, .017, '#1a1410'); k.ball(.024, SK2, { x: s * .06, y: .046, z: .08, sy: .55, seg: 8, rows: 6 }); k.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [s * .056 + cos(a) * .031, .026 + sin(a) * .031, .112]; }), .0045, '#b08a3e', { seg: 4 }); k.ball(.004, '#1a1410', { x: s * .012, y: .0, z: .162, seg: 4, rows: 3 }); } k.tube([[-.026, .03, .114], [0, .036, .122], [.026, .03, .114]], .004, '#b08a3e', { seg: 4 }); for (let i = 0; i < 7; i++) k.tube([[-.05 + i * .016, .062, .03], [-.06 + i * .019, .1 + (i % 2) * .016, .02 - i % 3 * .01]], .0028, '#ece6d6', { seg: 3 }); }), this.neck, 0, .2, .09); this.s = { look: 0 }; this.lk = 0;
  }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) { this.lk += (clamp(this.s.look, -.9, .9) - this.lk) * (1 - Math.exp(-dt * .9)); const n = sin(t * .35); this.neck.rotation.set(.1 + n * .06, this.lk * .3, 0); this.neck.scale.y = 1 + n * .05; this.head.rotation.set(.12 + sin(t * .21) * .14, this.lk * .7, sin(t * .27) * .05); this.b.scale.y = 1 + sin(t * .8) * .006; }
  remove() { this.root.removeFromParent(); }
}
V.Fennick = Fennick;
}
