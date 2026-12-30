/* ============================================================
   THE FLOCK AND THE SHORE'S OWN ANIMALS, built and moved here. (Where they are is the game's business: 82-flock.js, 69-isles.js.)
     new V.Sheep({ seed, lamb, dark, mark })   .set({ speed, graze, look (radians, the head's turn), held, shiver })
     new V.Seal({ seed, c, d, pup, scar, net, bend (0 flat .. 1 head and tail in the air) })   .set({ look, up (0..1 how high the head), swim })
     new V.Puffin(seed)   .set({ fly (0..1), look })          new V.Fennick()   a very old tortoise in a knitted waistcoat   .set({ look })
   Each has .root (y = 0 the ground, facing +z) and .frame(dt, t). Shapes are made once for each kind and shared.
   ============================================================ */
{
const T = V.toy, { E, L: Lb, soft, put, dots } = T, one = T.one, { loft, pipe } = V.carve, FUR = T.FUR, NOSE = 5, OF = { tex: FUR };
const sin = Math.sin, cos = Math.cos, PI = Math.PI, GEO = new Map(), MAT = () => V.beastMat || mats.actor;
const geo = (key, fn) => { let g = GEO.get(key); if (!g) { const k = new Kit(key), r = fn(k); if (r && r.next) while (!r.next().done); GEO.set(key, g = k.build()); AHEAD.delete(key); } return g; };
/** The same in short turns (fn may be a generator): true when it is there. */
const AHEAD = new Map(); function geoAhead(key, fn, until) {
  if (GEO.has(key)) return true; let j = AHEAD.get(key); if (!j) { const k = new Kit(key); AHEAD.set(key, j = { k, it: fn(k) }); } while (performance.now() < until) { if (!j.done) { if (!j.it || !j.it.next || j.it.next().done) j.done = 1; continue; } GEO.set(key, j.k.build()); AHEAD.delete(key); return true; } return false;
}
const node = (g, p, x, y, z, m) => { const n = V.mesh(g, m || MAT()); n.position.set(x || 0, y || 0, z || 0); n.castShadow = true; n.userData.keep = 1; p.add(n); return n; };
const dkk = V.carve.dk, ltt = V.carve.lt;

/* ---------- sheep ---------- */
const MARKS = ['#a83a34', '#34618f', '#4d7a3c', '#b5702a'];
const FLEECE = (o) => (o.dark ? '#5a4c46' : o.lamb ? '#fbf3e2' : '#f0e6d0'), FACEC = (o) => (o.dark ? '#2a2226' : o.lamb ? '#5a4a48' : '#3d3236');
const woolOf = (o) => [['wool', o.lamb | 0, o.dark | 0, o.mark, o.n].join(), function* (k) {
    const L = o.lamb, rx = L ? .128 : .222, ry = L ? .118 : .2, rz = L ? .165 : .29, y = L ? .27 : .45, n = L ? 22 : 34, S = [E(0, y, 0, rx * .9, ry * .88, rz * .9)];
    for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + .5) / n, a = i * 2.39996, c = Math.sqrt(1 - z * z), h = cos(a); if (h < -.72) continue; const r = (L ? .054 : .088) * (1 + (i % 3) * .1); S.push(one(E(sin(a) * rx * .84 * c, y + h * ry * .82 * c, z * rz * .92, r, r * .94, r, .007))); }
    S.push(one(E(0, y + ry * .28, -rz * 1.06, L ? .036 : .055, L ? .045 : .07, L ? .036 : .052, .02))); yield; put(k, soft('sheep' + [L | 0], { at: [0, y, 0], n: L ? 10 : 13, R: .6, list: S }), [FLEECE(o)], { tex: FUR, ao: .6, grad: [.78, 1.05] }); yield;
    if (!L && o.mark >= 0) { const c = MARKS[o.mark % 4], q = { f: T.sdf(S) }; let u = .5; for (let i = 0; i < 50; i++) { const d = q.f(.0, y + u, -.13); if (d < .001) break; u -= d * .8; } k.ball(.085, c, { y: y + u - .012, z: -.13, sy: .34, sz: 1.1, seg: 14, rows: 6, vary: 0, tex: FUR }); }
    // the farmer counts them. There is no number three
    if (!L && o.n && V.DK && V.DK.text) for (const s of [-1, 1]) V.DK.text(k, String([1, 2, 4, 5, 7, 8][o.n % 6]), .17, MARKS[(o.mark + 1) % 4], { x: s * (rx + .062), y: y - .08, z: .02, ry: s * PI / 2, s: 1 });
  }];
const headOf = (o) => [['shead', o.lamb | 0, o.dark | 0, o.horn | 0].join(), (k) => {
  const F = FACEC(o), W = FLEECE(o), S = soft('sheep-h', { at: [0, .01, .05], n: 7, R: .4, list: [E(0, .025, .035, .09, .088, .1), E(0, -.022, .115, .064, .056, .076, .06), E(.045, -.012, .06, .05, .046, .06, .04)] });
  put(k, S, [F], OF); k.ball(.021, dkk(F, .45), { y: .002, z: T.front(S, 0, .002)[2] - .002, sy: .62, sz: .6, sx: 1.2, seg: 9, rows: 6, vary: 0, tex: NOSE }); V.carve.smile(k, .022, -.034, T.front(S, 0, -.034)[2] + .002, ltt(F, .45), { l: .007, r: .007, curve: .35 }); dots(k, S, [.052, .042, .027, 1.16], { iris: '#e0b04a', bar: 1 });
  for (const s of [-1, 1]) T.ear(k, 'leaf', .062, .125, [F, o.dark ? '#7a5a5c' : '#c98f8a'], { x: s * .078, y: .052, z: -.0, rz: -s * 1.85, ry: s * .25, d: .04 });
  put(k, soft('sheep-cap', { at: [0, .1, .0], n: 6, R: .3, list: [E(0, .1, -.01, .062, .046, .058), one(E(0, .108, .05, .042, .036, .036, .014)), E(.042, .105, .022, .038, .034, .036, .014), E(.044, .098, -.04, .042, .038, .04, .014), one(E(0, .134, -.004, .044, .034, .042, .014))] }), [W], { tex: FUR, ao: .6 });
  if (o.horn) for (const s of [-1, 1]) { const p = [], r = []; for (let i = 0; i <= 9; i++) { const a = .3 + i / 9 * 4.7, q = .068; p.push([s * (.07 + i * .0085), .062 + sin(a) * q, -.03 - (1 - cos(a)) * q * .8]); r.push(.031 - i * .0028); } pipe(k, p, r, (t) => V.carve.mix('#a48c66', '#f0e2c0', t), { seg: 8, tex: 4 }); }
}];
const neckOf = (o) => [['sneck', o.lamb | 0, o.dark | 0].join(), (k) => put(k, soft('sheep-n', { at: [0, .06, .02], n: 6, R: .4, list: [Lb(0, -.03, -.05, 0, .16, .09, .125, .088, .03)].concat([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => one(E(sin(i * 2.4) * .078, -.0 + i * .02, -.01 + i * .012 + cos(i * 2.4) * .07, .056, .052, .054, .014)))) }), [FLEECE(o)], { tex: FUR, ao: .55 })];
const legGeo = (o) => geo(['sleg', o.lamb | 0, o.dark | 0].join(), (k) => { const F = FACEC(o); if (!o.lamb) k.ball(.066, FLEECE(o), { y: -.01, sy: 1.0, seg: 10, rows: 7, vary: 0, tex: FUR }); loft(k, [[-.27, .034, .036, .002], [-.2, .036, .037, 0], [-.05, .044, .046, 0], [.02, .036, .036, 0]], F, { seg: 9, sub: 1, tex: FUR }); loft(k, [[-.337, .044, .054, .01], [-.325, .048, .058, .01], [-.27, .036, .04, .003]], dkk(F, .4), { seg: 9, sub: 1, tex: NOSE }); });
const horned = (o) => !o.lamb && seedOf(String(o.seed || 'sheep')) % 5 === 1, woolGeo = (o) => geo(...woolOf(o)), headGeo = (o) => geo(...headOf(o)), neckGeo = (o) => geo(...neckOf(o));
class Sheep {
  /** Made ready beforehand, a few ms at a time (one fleece in one go was seventy): true when a sheep like this can be put down. */
  static ahead(o, ms) { const q = Object.assign({ mark: 0, n: 0 }, o), t = performance.now() + ms; q.horn = horned(q); return [woolOf(q), headOf(q), neckOf(q)].every(([key, fn]) => geoAhead(key, fn, t)); }
  constructor(o) {
    o = this.o = Object.assign({ mark: 0, n: 0 }, o); const s = this.sd = seedOf(String(o.seed || 'sheep')), L = !!o.lamb; o.horn = horned(o); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); b.scale.setScalar(L ? .95 : .88);
    node(woolGeo(o), b); const hs = L ? .82 : 1; this.neck = node(neckGeo(o), b, 0, L ? .3 : .5, L ? .14 : .27); this.neck.scale.setScalar(L ? .62 : 1); this.head = node(headGeo(o), this.neck, 0, .19, .125); this.head.scale.setScalar(L ? 1.34 : 1.2); void hs;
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
const SEALC = [['#8d98a6', '#5f6a7a'], ['#b3a48c', '#7d6d58'], ['#6f7d8c', '#a4b0ba'], ['#d8cbb0', '#a08c6c'], ['#7a746e', '#4c464a']];
const sealBody = (o) => {
  const B = Math.round((o.bend || 0) * 4) / 4; return geo(['seal', o.c, B, o.scar | 0, o.net | 0, o.pup | 0].join(), (k) => {
    const [A, D] = SEALC[o.c % SEALC.length], up = B * .34, F = [E(0, .19, .02, .235, .185, .3), Lb(0, .16, -.2, 0, .08 + up * .5, -.5, .15, .062, .1), Lb(0, .19, .2, 0, .2 + up * .5, .42, .165, .118, .1)], sp = [[.1, .33, -.02, .05], [-.13, .3, .1, .042], [.02, .36, -.16, .046], [-.09, .32, -.12, .032], [.16, .25, -.12, .04], [-.19, .22, -.04, .038], [.17, .26, .14, .03], [-.04, .37, .06, .03]];
    const S = soft('seal-b' + B, { at: [0, .18, 0], n: 9, R: .75, list: F, marks: [(x, y, z) => .1 + (z > .2 ? (z - .2) * 1.2 : 0) * (.4 + B) - y - Math.max(0, -z - .2) * .4 * (1 - B), (x, y, z) => { let m = -1; for (const q of sp) m = Math.max(m, q[3] - Math.hypot(x - q[0], (y - q[1]) * .6, z - q[2])); return m; }] });
    put(k, S, [A, ltt(A, .42), D], { tex: FUR, ao: .3, grad: [.86, 1.06] }); const ty = .08 + up * .5;
    for (const s of [-1, 1]) k.group({ y: ty, z: -.5, ry: s * .42, rx: B * .5 }, () => loft(k, [[-.2, .05, .012, 0], [-.17, .066, .02, 0], [-.09, .046, .024, 0], [.03, .032, .034, 0]], D, { axis: 'z', seg: 10, sub: 2, tex: FUR }));
    if (o.scar) k.tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU; return [cos(a) * .132, .2 + sin(a) * .125 + up * .5, .39 - sin(a) * .04]; }), .009, '#e8d6c4', { seg: 5 });
    if (o.net) for (let j = 0; j < 3; j++) k.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [cos(a) * (.138 + j * .012), .2 + up * .5 + sin(a) * .132, .4 - j * .035 + sin(a * 3 + j) * .02]; }), .01, ['#4fa088', '#3f8aa0', '#5ab06a'][j], { seg: 5 }); if (o.net) for (let j = 0; j < 4; j++) k.tube([[(j - 1.5) * .05, .09, .4], [(j - 1.5) * .09, .02, .46], [(j - 1.5) * .13, .012, .56 + j * .02]], .006, '#4fa088', { seg: 4 });
  });
};
const sealHead = (o) => geo(['sealh', o.c, o.pup | 0].join(), (k) => {
  const [A, D] = SEALC[o.c % SEALC.length], lite = ltt(A, .5), S = soft('seal-h', { at: [0, .03, .03], n: 9, R: .4, list: [E(0, .035, .02, .138, .122, .125), Lb(0, .0, -.08, 0, .0, .0, .11, .11, .05), E(.036, .0, .115, .056, .046, .048, .03), one(E(0, -.032, .1, .045, .034, .044, .03))], marks: [(x, y, z) => .062 - Math.hypot(x * .72, (y + .012) * 1.18) - Math.max(0, .1 - z)] });
  put(k, S, [A, lite], OF); k.ball(.026, '#2c2428', { y: .03, z: T.front(S, 0, .03)[2] - .004, sy: .66, sz: .7, sx: 1.2, seg: 10, rows: 7, vary: 0, tex: NOSE }); dots(k, S, [.064, .062, .033, 1.12], { white: '#1c1822', iris: '#3a3040', line: '#1c1822' }); V.carve.smile(k, .032, -.012, T.front(S, 0, -.012)[2] + .003, '#4a3238', { l: .012, r: .012, curve: .5 });
  for (const s of [-1, 1]) { k.ball(.014, D, { x: s * .058, y: .112, z: .085, sx: 1.5, sy: .7, sz: .5, rz: s * -.2, seg: 8, rows: 5, vary: 0, tex: FUR }); for (let i = 0; i < 2; i++) k.tube([[s * .062, .006 - i * .016, .148], [s * .125, .012 - i * .03, .14], [s * .17, .002 - i * .042, .118]], [.0042, .0034, .001], '#f4ecdc', { seg: 4 }); }
});
const flipGeo = (o) => geo('sealf' + o.c, (k) => loft(k, [[-.02, .05, .03, 0], [.08, .064, .024, 0], [.17, .056, .018, 0], [.205, .03, .01, 0]], SEALC[o.c % SEALC.length][1], { axis: 'z', seg: 10, sub: 2, tex: FUR }));
class Seal {
  constructor(o) {
    o = this.o = Object.assign({ c: 0, bend: 0 }, o); const s = this.sd = seedOf(String(o.seed || 'seal')); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); const k = (o.pup ? .66 : 1) * (1 + (s % 9 - 4) * .015); b.scale.setScalar(k); this.body = node(sealBody(o), b); const up = Math.round((o.bend || 0) * 4) / 4 * .34;
    this.head = node(sealHead(o), b, 0, .15 + .06 + up * .5, .47); this.y0 = this.head.position.y; if (o.pup) this.head.scale.setScalar(1.2); this.fl = [-1, 1].map(q => { const n = node(flipGeo(o), b, q * .2, .06, .17); n.rotation.set(.1, q * 1.15, 0); n.side = q; return n; }); V.sew(this.root, MAT(), ['seal', o.c, o.bend, o.scar | 0, o.net | 0, o.pup | 0].join()); this.s = { look: 0, up: .3, swim: 0 }; this.lk = 0; this.up = .3; this.sp = s % 5; this.yawn = 0;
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
const INKY = '#2c2a34', puff = () => geo('puffin', (k) => { put(k, soft('puffin-b', { at: [0, .15, 0], n: 7, R: .4, list: [E(0, .14, 0, .098, .105, .095), Lb(0, .16, 0, 0, .25, .02, .08, .062, .05)], marks: [(x, y, z) => Math.min(.07 - Math.abs(x) - Math.max(0, y - .17) * .5, z - .01, .245 - y)] }), [INKY, '#fdf6e8'], OF); loft(k, [[-.17, .012, .03, 0], [-.14, .02, .042, 0], [-.05, .02, .03, 0]], INKY, { axis: 'z', seg: 9, sub: 1, y: .1, tex: FUR });
  for (const s of [-1, 1]) { k.tube([[s * .042, .07, .0], [s * .045, .02, .008]], .016, '#f0823c', { seg: 7 }); loft(k, [[-.03, .02, .01, 0], [.02, .036, .014, 0], [.055, .036, .009, 0]], '#f0823c', { axis: 'z', seg: 9, sub: 1, x: s * .046, y: .012, tex: NOSE }); } });
const puffHead = () => geo('puffinh', (k) => { const S = soft('puffin-h', { at: [0, .03, 0], n: 8, R: .3, list: [E(0, .035, 0, .098, .092, .09)], marks: [(x, y, z) => .056 - Math.hypot(Math.abs(x) - .05, (y - .03) * .86) - Math.max(0, .01 - z) * 2] }); put(k, S, [INKY, '#fdf6e8'], OF); dots(k, S, [.056, .046, .022, 1.1], { iris: '#5a4030', tilt: -.12 });
  for (const s of [-1, 1]) k.ball(.018, '#f0a26a', { x: s * .082, y: .012, z: .05, sz: .4, sy: .7, ry: s * .9, seg: 8, rows: 5, vary: 0 }); C5.band(k, [[0, .026, .06], [0, .026, .09], [0, .02, .125], [0, .004, .15]], [.05, .045, .034, .008], [[0, '#6a7a8c'], [.3, '#f6cf5a'], [.44, '#ee6a34']], { seg: 9, n: 7, flat: .62, tex: NOSE }); });
const C5 = V.carve, puffWing = (s) => geo('puffinw' + s, (k) => pipe(k, [[0, .02, 0], [s * .08, .012, -.012], [s * .17, 0, -.03], [s * .2, 0, -.036]], [.036, .046, .03, .006], INKY, { seg: 9, sub: 2, flat: .34, tex: FUR }));
class Puffin {
  constructor(seed) { this.sd = seedOf(String(seed)); this.root = new THREE.Group(); const b = this.b = new THREE.Group(); this.root.add(b); node(puff(), b); this.head = node(puffHead(), b, 0, .275, .03); this.w = [-1, 1].map(s => { const n = node(puffWing(s), b, s * .08, .2, 0); n.side = s; return n; }); V.sew(this.root, MAT(), 'puffin'); this.s = { fly: 0, look: 0 }; this.f = 0; this.lk = 0; }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) { const s = this.s, T = t + this.sd; this.f += (s.fly - this.f) * (1 - Math.exp(-dt * 9)); this.lk += (s.look - this.lk) * (1 - Math.exp(-dt * 9)); const f = this.f; for (const n of this.w) n.rotation.set(0, n.side * (1 - f) * 1.15, n.side * lerp(-1.35, sin(t * 34 + this.sd) * .85, f)); this.b.rotation.x = f * 1.0; this.b.position.y = f * .06 + Math.abs(sin(T * 2.1)) * (sin(T * .7) > .6 ? .012 : 0); this.b.rotation.z = (1 - f) * sin(T * 3) * (sin(T * .6) > .4 ? .07 : .015); this.head.rotation.set(-f * .8 + (sin(T * .9) > .7 ? .4 : 0) * (1 - f), this.lk + Math.round(sin(T * .8) * 1.6) * .28 * (1 - f), 0); }
  remove() { this.root.removeFromParent(); }
}
V.Puffin = Puffin;

/* ---------- Fennick ---------- */
class Fennick {
  constructor() {
    this.root = new THREE.Group(); const SK = '#a3a866', SK2 = '#7d8450', WOOL = '#b8503c', W2 = '#f0cc6a', b = this.b = new THREE.Group(); this.root.add(b);
    node(geo('fennickb', (k) => {
      const hex = [[0, 0, .073]]; for (let i = 0; i < 6; i++) hex.push([sin(i / 6 * TAU + .5) * .62, cos(i / 6 * TAU + .5) * .64, .072]); const S = soft('fennick-s', { at: [0, .37, -.1], n: 13, R: .5, list: [E(0, .375, -.09, .275, .295, .2)], marks: [(x, y, z) => { let m = -1; for (const [a, c, r] of hex) m = Math.max(m, r - Math.max(Math.abs(x - a * .27), Math.abs(x - a * .27) * .5 + Math.abs(y - .39 - c * .27) * .87)); return Math.min(m, -.1 - z); }] });
      put(k, S, ['#7a5c36', '#b08848'], { tex: NOSE, ao: .3 }); loft(k, [[-.03, .27, .29, 0], [0, .3, .32, 0], [.03, .28, .3, 0]], '#d8b46a', { axis: 'z', seg: 26, sub: 1, y: .37, z: -.05, tex: NOSE });
      const V1 = soft('fennick-w', { at: [0, .35, .04], n: 9, R: .5, list: [E(0, .33, .03, .215, .24, .16)], marks: [(x, y) => .013 - Math.abs(((y - .1) % .11 + .11) % .11 - .055 - (Math.abs((Math.abs(x) * 14) % 1 - .5) - .25) * .04)] }); put(k, V1, [WOOL, W2], { tex: 1, ao: .3 }); for (let i = 0; i < 3; i++) k.ball(.02, i === 1 ? '#f4ecd8' : '#4a3226', { y: .28 + i * .1, z: T.front(V1, 0, .28 + i * .1)[2] + .002, sz: .5, seg: 9, rows: 6, vary: 0 });
      for (const s of [-1, 1]) { pipe(k, [[s * .11, .17, .06], [s * .145, .185, .22], [s * .15, .09, .3], [s * .15, .06, .33]], [.088, .084, .07, .066], SK2, { seg: 10, tex: FUR }); put(k, soft('fennick-f', { at: [0, .05, .37], n: 5, R: .3, list: [one(E(0, .05, .37, .075, .052, .1))] }), ['#d8a848'], { tex: FUR, x: s * .15 }); pipe(k, [[s * .17, .45, .03], [s * .28, .37, .1], [s * .19, .335, .24]], [.066, .06, .05], SK, { seg: 9, tex: FUR }); k.ball(.054, SK, { x: s * .185, y: .335, z: .25, seg: 9, rows: 7, vary: 0, tex: FUR }); }
      k.group({ y: .335, z: .27, rx: .55 }, () => { for (const s of [-1, 1]) { k.box(.13, .034, .18, '#fbf1d8', { x: s * .067, r: .008 }); k.box(.145, .016, .2, '#3f7a5c', { x: s * .068, y: -.014, r: .006 }); } k.brick(.018, .006, .12, '#c8503c', { y: .022, z: .06 }); }); }), b);
    this.neck = node(geo('fennickn', (k) => { pipe(k, [[0, -.05, -.02], [0, .06, .025], [0, .17, .07]], [.09, .078, .074], SK, { seg: 11, tex: FUR }); k.geo(new THREE.TorusGeometry(.084, .02, 7, 18), W2, { y: .035, z: .012, rx: PI / 2 - .25, vary: 0, tex: 1 }); }), b, 0, .53, .02);
    this.head = node(geo('fennickh', (k) => { const S = soft('fennick-h', { at: [0, .03, .03], n: 9, R: .4, list: [E(0, .04, .02, .142, .118, .13), E(0, -.008, .11, .09, .062, .08, .06), E(.066, -.004, .06, .06, .05, .06, .05)] }); put(k, S, [SK], OF); dots(k, S, [.062, .056, .034, 1.12], { iris: '#7a5a30', lid: ltt(SK2, .15), shut: .95, tilt: -.12 }); V.carve.smile(k, .055, -.012, T.front(S, 0, -.012)[2] + .003, '#4a4428', { l: .02, r: .02, curve: .55 }); for (const s of [-1, 1]) { const q = T.front(S, .062, .05), nz = q[2] + .018; k.geo(new THREE.TorusGeometry(.046, .0065, 6, 18), '#e0aa40', { x: s * .064, y: .05, z: nz, ry: s * .3, vary: 0, tex: 7 }); k.tube([[s * .108, .054, nz - .012], [s * .15, .056, .01]], .005, '#e0aa40', { seg: 5 }); k.ball(.006, SK2, { x: s * .014, y: .028, z: T.front(S, .014, .028)[2], seg: 6, rows: 4, vary: 0 });
      pipe(k, [[s * .03, .112, .112], [s * .066, .128, .106], [s * .108, .11, .078]], [.011, .017, .004], '#fbf3e2', { seg: 7, tex: FUR }); } k.tube([[-.022, .052, .172], [0, .06, .176], [.022, .052, .172]], .0055, '#e0aa40', { seg: 5 }); for (const [x, h, d] of [[-.03, .05, -.05], [.005, .07, .0], [.035, .05, .05]]) pipe(k, [[x, .145, .01], [x + d * .4, .15 + h * .7, 0], [x + d, .15 + h, -.02]], [.02, .016, .003], '#fbf3e2', { seg: 7, tex: FUR }); }), this.neck, 0, .185, .075); V.sew(this.root, MAT(), 'fennick'); this.s = { look: 0 }; this.lk = 0;
  }
  set(q) { Object.assign(this.s, q); }
  frame(dt, t) { this.lk += (clamp(this.s.look, -.9, .9) - this.lk) * (1 - Math.exp(-dt * .9)); const n = sin(t * .35); this.neck.rotation.set(.1 + n * .06, this.lk * .3, 0); this.neck.scale.y = 1 + n * .05; this.head.rotation.set(.12 + sin(t * .21) * .14, this.lk * .7, sin(t * .27) * .05); this.b.scale.y = 1 + sin(t * .8) * .006; }
  remove() { this.root.removeFromParent(); }
}
V.Fennick = Fennick;
}
