/* ============================================================
   LIFE IN EVERY WATER. Shoals of small fish, a few bigger ones by themselves, bottom fish; in the sea, the river, the canal, the brook, the pools. A picture only: they
   never bite and nothing is sent. Where they swim comes from the map and the shared clock, so two people on the same bank see the same shoal in the same place; feet, pets, boats
   and swimmers scatter it, and those are the same for both as well.
     V.shoals.near(x, z, r)      the nearest swimming fish within r units: { x, y, z, g, i } or null
     V.shoals.take(q, secs)      that fish is somebody else's for a while (a bite comes out of the shoal it was in)
     V.gather(x, z, secs, o)     something worth coming for (bread, chum, a float, a quiet swimmer): shoals near turn and come. o = { r: how near they crowd, reach, key, top }
     V.threats                   what frightens them this frame: [{ x, z, r, v }]
     V.shoals.count              how many are in the picture now
   ============================================================ */
{
const SHL = V.shoals = { count: 0, tiles: new Map(), taken: new Map(), t: 0 }, TS = 6, GA = SHL.gathers = new Map(), TH = V.threats = [];
const LIFE = () => (GFX.now.life == null ? GFX.mix([.35, .65, 1, 1.35], true) : GFX.now.life);
/* id of the catalogue (its colours), length, how many, cells a second, how deep under the top (0 at the top .. 1 at the bed), how wide the shoal */
const K = {
  minnow: ['minnow', .23, [12, 20], .34, .25, .55], dace: ['dace', .33, [7, 12], .42, .3, .75], stickle: ['stickleback', .2, [5, 9], .3, .45, .5], grayling: ['grayling', .50, [3, 5], .36, .45, .7], trout: ['brown-trout', .56, [1, 3], .4, .5, .8], salmon: ['atlantic-salmon', .92, [1, 2], .5, .5, .9], loach: ['stone-loach', .26, [2, 4], .12, .96, .8], barbel: ['barbel', .72, [2, 3], .25, .9, .8],
  roach: ['roach', .33, [9, 15], .32, .3, .8], rudd: ['rudd', .36, [7, 11], .3, .18, .8], perch: ['perch', .40, [4, 7], .34, .45, .75], tench: ['tench', .58, [1, 2], .16, .92, .9], carp: ['mirror-carp', .85, [1, 2], .18, .6, 1.1], bream: ['bream', .58, [3, 5], .2, .7, .9], golden: ['golden-orfe', .46, [4, 6], .34, .2, .7], pike: ['pike', 1.15, [1, 1], .14, .5, .4], sun: ['sunbleak', .19, [14, 22], .36, .16, .55],
  sprat: ['spawning-silverside', .25, [16, 24], .5, .28, .75], herring: ['lake-herring', .36, [12, 20], .5, .4, .95], mackerel: ['bluefin-giant', .46, [10, 16], .85, .35, 1.1], mullet: ['silver-mullet', .52, [4, 7], .42, .22, .9], wrasse: ['longear', .38, [3, 5], .24, .7, .8], bass: ['striped-bass', .72, [2, 4], .5, .5, 1], cod: ['burbot', .82, [1, 2], .22, .9, 1], goby: ['sand-goby', .22, [3, 5], .14, .97, .8], butter: ['reef-butterflyfish', .3, [3, 6], .26, .6, .7], char: ['arctic-char', .55, [2, 4], .32, .5, .8], eel: ['eel', .95, [1, 1], .16, .95, .5], conger: ['wreck-eel', 1.5, [1, 1], .14, .97, .5], koi: ['koi', .52, [7, 11], .22, .1, .95],
  // the great ones: one to a wide water, seen from the bank, slow
  wels: ['wels-catfish', 2.5, [1, 1], .16, .5, .5], oldpike: ['pike', 1.9, [1, 1], .14, .35, .4], sturgeon: ['sturgeon', 2.3, [1, 1], .2, .6, .5], laker: ['lake-trout', 1.05, [2, 3], .3, .45, 1],
};
/* Beside a person, a boat or a swimmer a fish must be a fish: the lengths and numbers above were for a lens far off. The great ones shrink most, the small ones still read from the quay. */
const SIZE = (len) => (len > 1 ? .58 : len > .6 ? .62 : .7), MANY = .7, CAP = { garden: .3, marsh: .36, brook: .3, pond: .42, tarn: .42, canal: .5, river: .56, lake: .7, sea: .8 };
/* who lives where: [kind, weight] for shoals, for small companies, for loners */
const WHO = {
  brook: [['minnow', 3], ['stickle', 1]], brook2: [['trout', 2], ['loach', 2]], river: [['minnow', 2], ['dace', 3], ['roach', 1]], river2: [['grayling', 2], ['trout', 3], ['barbel', 2], ['salmon', 1], ['loach', 1], ['pike', .6]],
  pond: [['roach', 2], ['rudd', 2], ['sun', 2], ['golden', 1.2]], pond2: [['perch', 2], ['tench', 2], ['carp', 2], ['bream', 1.4], ['pike', .7]], tarn: [['minnow', 2], ['char', 2]], tarn2: [['char', 2], ['trout', 2]],
  lake: [['roach', 1.4], ['herring', 2], ['char', 1.2], ['sun', 1.4], ['rudd', 1]], lake2: [['laker', 2], ['perch', 1.6], ['bream', 1.4], ['carp', 1], ['trout', 1.6], ['pike', .6]], garden: [['koi', 3], ['golden', 1]], garden2: [['golden', 1]],
  great: { river: [['oldpike', 2], ['sturgeon', 1]], pond: [['wels', 1]], lake: [['wels', 1], ['sturgeon', 1.4], ['oldpike', 1]], shore: [['conger', 1]], canal: [['conger', 1], ['wels', .6]] },
  marsh: [['stickle', 2], ['rudd', 2], ['sun', 2]], marsh2: [['eel', 1], ['pike', 1.4], ['tench', 1], ['perch', 1]], canal: [['roach', 2], ['mullet', 2], ['sprat', 1.5]], canal2: [['mullet', 1.4], ['eel', 1], ['perch', 1], ['bream', 1]],
  shore: [['sprat', 3], ['mullet', 1.4], ['butter', .8]], shore2: [['wrasse', 2], ['goby', 2], ['mullet', 1], ['bass', 1], ['butter', 1]], sea: [['herring', 2], ['mackerel', 2.4], ['sprat', 1]], sea2: [['cod', 1.4], ['bass', 2], ['conger', .5], ['wrasse', 1]],
};
/* pale fish over mud and stones, dark ones over sand: how a fish is told from its bed */
const LIFT = { brook: .8, river: .8, pond: .9, tarn: .8, lake: .9, garden: .6, marsh: .9, canal: .95, shore: -.75, sea: .45 };
let DAY = 1;
const pick = (L, r) => { let s = 0; for (const q of L) s += q[1]; r *= s; for (const q of L) { r -= q[1]; if (r <= 0) return q[0]; } return L[0][0]; };
/** The clock everybody shares, in seconds, running smoothly from picture to picture. */
let off = null; const now = SHL.now = () => { const w = (typeof _gdNow === 'function' ? _gdNow() : Date.now()) / 1000 % 1e6, p = performance.now() / 1000; if (off == null || Math.abs(w - p - off) > 1.5) off = w - p; else off += (w - p - off) * .02; return p + off; };
const depthAt = (x, y) => V.waterY(x, y) - V.height(x, y), roomAt = (x, y) => -L.shoreDist(x, y);
/* a closed line through wet water, bent smoothly: [[x, y]..] in cells; at(s) for s in turns */
const on = (P, s, o) => { const n = P.length, f = ((s % 1) + 1) % 1 * n, i = f | 0, t = f - i, a = P[(i + n - 1) % n], b = P[i % n], c = P[(i + 1) % n], d = P[(i + 2) % n], t2 = t * t, t3 = t2 * t; for (const k of [0, 1]) { o[k] = .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); o[k + 2] = .5 * ((c[k] - a[k]) + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t2); } return o; };
const wetLine = (a, b, need) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .35); for (let i = 1; i < n; i++) { const x = lerp(a[0], b[0], i / n), y = lerp(a[1], b[1], i / n); if (roomAt(x, y) < need || depthAt(x, y) < .26) return false; } return true; };
function loopIn(pts, R, need, wide) {
  for (let tr = 0; tr < 7; tr++) { const c = pts[R() * pts.length | 0], w = wide * (1 - tr * .13), near = pts.filter(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < w); if (near.length < 4) continue; const m = tr < 4 ? 5 : 4, P = []; for (let i = 0; i < m; i++) P.push(near[R() * near.length | 0]); let cx = 0, cy = 0; for (const p of P) { cx += p[0] / m; cy += p[1] / m; } P.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)); let ok = true, len = 0; for (let i = 0; i < m && ok; i++) { const a = P[i], b = P[(i + 1) % m], l = Math.hypot(a[0] - b[0], a[1] - b[1]); len += l; if (l < .35 || !wetLine(a, b, need)) ok = false; } if (ok && len > 2) return { P, len }; }
  let b = null; for (const p of pts) if (!b || roomAt(p[0], p[1]) > roomAt(b[0], b[1])) b = p; const r = clamp(roomAt(b[0], b[1]) * .5, .16, .8); return { P: [0, 1, 2, 3].map(i => [b[0] + Math.cos(i * 1.571) * r, b[1] + Math.sin(i * 1.571) * r]), len: r * 6.28 };
}
/** One tile of water and who is in it today. */
function tileOf(i, j) {
  const k = i + ',' + j; let T = SHL.tiles.get(k); if (T !== undefined) return T; const pts = [], x0 = i * TS, y0 = j * TS; let sea = 0, dp = 0, rm = 0, fx = 0, fy = 0, lv = 0;
  for (let y = .25; y < TS; y += .5) for (let x = .25; x < TS; x += .5) { const X = x0 + x, Y = y0 + y; if (X < -10 || Y < -10 || X > GARDEN_WORLD.cols + 10 || Y > GARDEN_WORLD.rows + 10) continue; const d = depthAt(X, Y); if (d < .24) continue; const r = roomAt(X, Y); if (r < .22) continue; if (Math.abs(V.waterY(X + .6, Y) - V.waterY(X - .6, Y)) + Math.abs(V.waterY(X, Y + .7) - V.waterY(X, Y - .7)) > .24) continue; /* (none hangs in a waterfall) */ const near = r > .42 || d > .3; if (!near) continue; pts.push([X, Y]); if (L.seaDist(X, Y) < 0) sea++; dp += d; rm = Math.max(rm, r); const f = V.flowAt(X, Y); fx += f[0]; fy += f[1]; lv += V.waterY(X, Y); }
  const n = pts.length; if (n < 9) { SHL.tiles.set(k, null); return null; } T = { k, x: x0 + TS / 2, y: y0 + TS / 2, groups: [] }; const day = Math.floor(now() / 86400), R = rng('shoal ' + k + ' ' + day), salt = sea > n / 2, flow = Math.hypot(fx, fy) / n, area = n / 4; dp /= n; lv /= n; let off2 = 0; if (salt) for (let q = 0; q < 6; q++) { const p = pts[R() * n | 0]; off2 += -L.seaDist(p[0], p[1]) / 6; }
  const kind = T.kind = salt ? (rm < 2.7 && off2 < 2.9 && rm > .2 && narrow(T.x, T.y) ? 'canal' : off2 > 4.5 ? 'sea' : 'shore') : flow > .1 ? (rm < 1.15 ? 'brook' : 'river') : lv > 9 && dp < 2 ? 'tarn' : dp > 1.9 || rm > 9 ? 'lake' : area < 9 && rm < 1.6 && dp < 1.1 && lone(T.x, T.y) ? 'garden' : dp < .6 && rm < 2 ? 'marsh' : 'pond'; T.dp = dp;
  const river = flow > .1 && !salt, add = (id, loner) => { const q = K[id], [ca, len0, [a, b], sp, deep, wd] = q, len = Math.min(len0 * SIZE(len0), CAP[kind] || .62), m = Math.max(1, Math.round(lerp(a, b, R()) * (b > 3 ? MANY : 1) * (loner || area > 12 ? 1 : .55 + area / 27))), lk = V.fin.lookOf(ca); if (!lk.body) return; const lp = loopIn(pts, R, Math.min(.5, .16 + len * .4), river ? 2.4 : 5.5), g = { id, body: lk.body, look: lk.look, len: len * (1 + .34 * sstep(.62, .26, len)) * (.9 + R() * .2), n: m, sp: sp * (.85 + R() * .3), deep, wd, P: lp.P, L: lp.len, off: R(), river, salt, F: [], seed: R(), tame: id === 'koi' || id === 'golden', lift: id === 'koi' || id === 'golden' ? 0 : LIFT[kind] || .7, dir: R() < .5 ? -1 : 1, fear: 0, w: 0, loner };
    for (let q2 = 0; q2 < m; q2++) { const rr = Math.sqrt((q2 + .5) / m), an = q2 * 2.39996 + R(); g.F.push({ a: rr * Math.cos(an) * wd, b: rr * Math.sin(an) * wd * .55, c: R() * 2 - 1, s: .82 + R() * .36, sd: R(), ph: R() * 6.28, ex: 0, ez: 0, vx: 0, vz: 0, px: null, pz: 0, yaw: 0, bend: 0, up: 0 }); } T.groups.push(g); };
  add(pick(WHO[kind], R())); if (area > 5) add(pick(WHO[kind + '2'], R()), 1); if (area > 14 && R() < .75) add(pick(WHO[kind], R())); if (area > 20) add(pick(WHO[kind + '2'], R()), 1); if (area > 30 && R() < .6) add(pick(WHO[kind + '2'], R()), 1); if (area > 24 && dp > .5 && WHO.great[kind] && R() < .1) add(pick(WHO.great[kind], R()), 1); SHL.tiles.set(k, T); return T;
}
/** A small water with dry land all round it: a garden pool. */
function lone(x, y) { for (let i = 0; i < 8; i++) { let dry = 0; for (let r = 1.5; r < 6.5; r += .5) if (L.shoreDist(x + Math.cos(i * .785) * r, y + Math.sin(i * .785) * r) > .1) { dry = 1; break; } if (!dry) return false; } return true; }
/** Water with land on two opposite sides close by: a canal, a dock. */
function narrow(x, y) { let c = 0; for (const [dx, dy] of [[1, 0], [0, 1], [.7, .7], [.7, -.7]]) { let a = 0, b = 0; for (let r = .5; r < 5; r += .5) { if (!a && L.shoreDist(x + dx * r, y + dy * r) > 0) a = r; if (!b && L.shoreDist(x - dx * r, y - dy * r) > 0) b = r; } if (a && b && a + b < 7) c++; } return c > 0; }
V.gather = (x, z, secs, o) => { o = o || {}; GA.set(o.key || x.toFixed(1) + ',' + z.toFixed(1), { x, z, until: now() + secs, r: o.r || .35, reach: o.reach || 5.5, top: o.top !== false }); };
/* ---------- what frightens them ---------- */
const WAS = new Map(); let calmSwim = 0;
function threats(dt) {
  TH.length = 0; const add = (k, x, z, y, o) => { let w = WAS.get(k); if (!w) WAS.set(k, w = { x, z, v: 0, still: 0 }); const v = Math.hypot(x - w.x, z - w.z) / Math.max(dt, .004); w.v += (Math.min(v, 8) - w.v) * Math.min(1, dt * 7); w.x = x; w.z = z; w.seen = V.frame; w.still = w.v < .25 ? w.still + dt : 0; TH.push({ k, x, z, y, v: w.v, still: w.still, r: o.r, swim: o.swim, creep: o.creep }); };
  const swims = (a) => { const p = a.root.position; return V.waterY(p.x, p.z / ZS) > V.height(p.x, p.z / ZS) + .5 && p.y < V.waterY(p.x, p.z / ZS) + .1; };
  if (LV.me && LV.me.root) { const p = LV.me.root.position, sw = swims(LV.me); add('me', p.x, p.z, p.y, { swim: sw, creep: !!_gw.sneak, r: sw ? 1.25 : _gw.sneak ? .7 : 1.55 }); }
  if (LV.friends) for (const [k, f] of LV.friends) if (f.a && f.a.root.visible) { const p = f.a.root.position, sw = swims(f.a); add('f' + k, p.x, p.z, p.y, { swim: sw, r: sw ? 1.25 : 1.55 }); }
  if (LV.pets) for (const [k, q] of LV.pets) if (q.a && q.a.root) { const p = q.a.root.position; add('p' + k, p.x, p.z, p.y, { r: 1 }); }
  if (V.SEA && V.SEA.boats) for (const [k, b] of V.SEA.boats) if (b.b && b.b.root.visible) { const p = b.b.root.position; add('b' + k, p.x, p.z, p.y, { r: 1.9 }); }
  for (const [k, w] of WAS) if (w.seen !== V.frame) WAS.delete(k);
  for (const q of TH) if (q.swim && q.still > 3.5) V.gather(q.x, q.z, .6, { key: 'sw' + q.k, r: .62, reach: 4.5, top: false });   // (lie still in the water and they come and look at you)
}
/* ---------- a frame ---------- */
const o4 = [0, 0, 0, 0], opt = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, len: 0, look: null, ph: 0, amp: 1, bend: 0, glow: null, seed: 0 }, ANG = (d) => Math.atan2(Math.sin(d), Math.cos(d));
/* koi know what a person on the bank means: they come to the water in front of whoever stands or strolls there */
const HANDS = new Map();
function hand(q, cx, cy) { let h = HANDS.get(q.k); if (!h) HANDS.set(q.k, h = { r: .45, top: true }); let x = q.x, y = q.z / ZS; const l = Math.hypot(cx - x, cy - y) || 1; for (let i = 0; i < 9 && roomAt(x, y) < .32; i++) { x += (cx - x) / l * .3; y += (cy - y) / l * .3; } h.x = h.x == null || Math.abs(h.x - x) > 3 ? x : lerp(h.x, x, .06); h.z = h.z == null || Math.abs(h.z - y * ZS) > 3 ? y * ZS : lerp(h.z, y * ZS, .06); return h; }
/* anybody who stands still on a bank is looked at after a moment: a shoal that was going by turns in and hangs in the water in front of them, just out of reach */
const LOOKS = new Map();
function look(q, cx, cy) { let h = LOOKS.get(q.k); if (h && Math.hypot(h.px - q.x, h.pz - q.z) < .4) return h.no ? null : h; const x0 = q.x, y0 = q.z / ZS, l = Math.hypot(cx - x0, cy - y0) || 1, ux = (cx - x0) / l, uy = (cy - y0) / l; h = { px: q.x, pz: q.z, r: 1.15, top: false, no: 1 }; for (let s = 1.7; s < 4.6; s += .3) { const x = x0 + ux * s, y = y0 + uy * s; if (roomAt(x, y) > .75 && depthAt(x, y) > .34) { h.x = x; h.z = y * ZS; h.no = 0; break; } } LOOKS.set(q.k, h); return h.no ? null : h; }
function group(g, dt, t, share, vis) {
  // along its line; a river's fish hold their place against the stream and swing across it
  const per = g.L / g.sp, turn = g.dir * (t + Math.sin(t * .21 + g.seed * 9) * 1.6) / per, s0 = g.off + (g.river ? Math.sin(t * .05 + g.seed * 40) * .16 : turn), c = on(g.P, s0, o4), cx = c[0], cy = c[1], room = clamp((roomAt(cx, cy) - .12) / (g.wd * .75), .16, 1), n = Math.max(1, Math.round(g.n * share)); let up = 0; if (g.river) { const f = V.flowAt(cx, cy); up = Math.atan2(f[1] * ZS, -f[0]); }
  let bait = null, bd = 1e9; const cz = cy * ZS; for (const q of GA.values()) { const d = Math.hypot(q.x - cx, q.z - cz); if (d < q.reach && d < bd && g.deep < .85) { bd = d; bait = q; } } if (!g.tame && !bait && DAY > .3 && g.deep < .8) for (const q of TH) { if (q.swim || q.still < 1.6 || !(q.k === 'me' || q.k[0] === 'f')) continue; const d = Math.hypot(q.x - cx, q.z - cz); if (d < 7 && d < bd) { const w = look(q, cx, cy); if (w) { bd = d; bait = w; } } }
  if (g.tame && !bait) for (const q of TH) { const d = Math.hypot(q.x - cx, q.z - cz); if (q.v < 1.4 && !q.swim && d < 5.5 && d < bd) { bd = d; bait = hand(q, cx, cy); } } g.w += ((bait ? 1 : 0) - g.w) * Math.min(1, dt * (bait ? .9 : .5)); if (bait) g.b = bait; const B = g.w > .02 ? g.b : null; let fear = 0;
  let nt = 0; for (const q of TH) { const d = Math.hypot(q.x - cx, q.z - cz); if (d < q.r + g.wd + 1.6 && Math.abs(q.y - V.waterY(cx, cy)) < 2.2) near[nt++] = q; }
  for (let i = 0; i < n; i++) {
    const f = g.F[i]; let x, z, hx, hz;
    if (g.river) { const a = f.a * room * 1.25 + Math.sin(t * .43 + f.ph) * .13, b = f.b * room * 1.5 + Math.sin(t * .61 + f.ph * 2) * .12, ca = Math.cos(up), sa = Math.sin(up); x = cx + a * ca + b * sa; z = cz - a * sa + b * ca; hx = ca + Math.sin(t * .9 + f.ph) * .16; hz = -sa + Math.cos(t * .8 + f.ph) * .16; }
    else { const p = on(g.P, s0 - g.dir * (f.a + Math.sin(t * .37 + f.ph) * .12) / g.L, o4), l = Math.hypot(p[2], p[3]) || 1, b = (f.b + Math.sin(t * .52 + f.ph * 3) * .1) * room; hx = p[2] / l * g.dir; hz = p[3] / l * g.dir; x = p[0] - hz * b * g.dir; z = (p[1] + hx * b * g.dir) * ZS; }
    if (B) { const a = f.ph + t * (.35 + f.sd * .3) * (f.sd > .5 ? 1 : -1), r = B.r * (.5 + f.s * .7) + g.len * .4, w = sstep(0, 1, clamp(g.w * 1.5 - f.sd * .5, 0, 1)), bx = B.x + Math.cos(a) * r, bz = B.z + Math.sin(a) * r; x = lerp(x, bx, w); z = lerp(z, bz, w); const q = Math.atan2(B.z - z, B.x - x), nose = sstep(.55, 1, w) * .8; hx = lerp(hx, Math.cos(q), nose); hz = lerp(hz, Math.sin(q), nose); f.at = w; if (w > .95 && B.top && t > (f.nx || 0)) { f.nx = t + 1.5 + f.sd * 6; if (f.nr) V.ring(x, z, .05); f.nr = 1; } } else f.at = 0;
    // fright: thrown outwards, then drifting back into the shoal
    let X = x + f.ex, Z = z + f.ez, push = 0; for (let q = 0; q < nt; q++) { const h = near[q], dx = X - h.x, dz = Z - h.z, d = Math.hypot(dx, dz) || .01, calm = h.v < .3 ? (h.swim || f.at > .5 ? .25 : .55) : 1, r = h.r * calm * (g.loner ? 1.15 : 1) * (g.tame ? .3 : 1); if (d < r) { const k = (r - d) / r; f.vx += dx / d * k * 46 * dt; f.vz += dz / d * k * 46 * dt; push = Math.max(push, k); } }
    const back = push > 0 ? .2 : 1.1, dr = Math.exp(-dt * 2.6); f.vx = (f.vx - f.ex * back * dt * 2.2) * dr; f.vz = (f.vz - f.ez * back * dt * 2.2) * dr; const sv = Math.hypot(f.vx, f.vz); if (sv > 3.6) { f.vx *= 3.6 / sv; f.vz *= 3.6 / sv; } let nx = f.ex + f.vx * dt, nz = f.ez + f.vz * dt; const wy = (z + nz) / ZS;
    if ((nx || nz) && Math.abs(nx) + Math.abs(nz) > .05 && (roomAt(x + nx, wy) < .14 || depthAt(x + nx, wy) < .2)) { nx = f.ex * .94; nz = f.ez * .94; f.vx *= .3; f.vz *= .3; } f.ex = nx; f.ez = nz; X = x + nx; Z = z + nz; fear = Math.max(fear, push);
    const Y = Z / ZS, top = V.waterY(X, Y), dp = top - V.height(X, Y); const wet = dp < .13 ? 0 : 1; f.vis = f.vis == null || vis === 1 && !f.live ? wet : clamp(f.vis + (wet ? 2.2 : -3) * dt, 0, 1); if (!f.vis) { f.px = null; continue; }
    if (f.px != null && dt > 0) { const mx = (X - f.px) / dt, mz = (Z - f.pz) / dt, m = Math.hypot(mx, mz); f.v = lerp(f.v || 0, Math.min(m, 5), Math.min(1, dt * 8)); if (m > .12 && sv > .3) { hx = mx; hz = mz; } } f.px = X; f.pz = Z;
    const want = Math.atan2(-hz, hx); if (f.yaw === 0 && !f.live) { f.yaw = want; f.live = 1; } const e = ANG(want - f.yaw), step = e * (1 - Math.exp(-dt * (sv > .4 ? 12 : 4.5))); f.yaw += step; f.bend = lerp(f.bend, clamp(-step / Math.max(dt, .004) * .10, -.5, .5), Math.min(1, dt * 7));
    const v = f.v || .2, beat = 3.2 + (v + (g.river ? .9 : 0)) * 8 / Math.max(.3, g.len + .2); f.ph2 = (f.ph2 || f.ph) + dt * Math.min(beat, 34); const under = clamp(.10 + g.len * .10, .11, .3), bed = Math.max(under, Math.min(dp, 2.1) - g.len * .16 - .04), dd = g.deep > .85 ? (DAY > .5 ? Math.min(bed, .62 + f.sd * .2) : bed) : clamp(under + Math.min(1.1, dp - under) * g.deep * .7 * (1 - .5 * DAY) + f.c * .09 * Math.min(1, dp) + Math.sin(t * .4 + f.ph) * .03, under, bed), yy = top - lerp(dd, Math.min(under * .8, dd), f.at * .9 * (B && B.top ? 1 : .4)); f.up = lerp(f.up, yy, Math.min(1, dt * 3)); if (Math.abs(f.up - yy) > .6) f.up = yy;
    if (DAY > .4 && !g.salt && !B && f.live && g.deep < .7 && dp > .3 && i < 5) { const n9 = Math.floor(t / 9 + f.sd * 9); if (f.rise !== n9) { if (f.rise != null && hash2(n9 & 1023, (f.sd * 997) | 0) < .34) V.ring(X, Z, .07 + g.len * .07); f.rise = n9; } }   // (one comes up for a fly: the ring says where to look)
    // the flash that runs through a shoal as it leans over
    const fl = Math.sin(t * .8 + g.seed * 20 - f.a * 1.7), flash = g.loner ? 0 : Math.pow(Math.max(0, fl), 14) * .9 * (f.sd > .5 ? 1 : -1); opt.x = X; opt.y = f.up; opt.z = Z; opt.yaw = f.yaw; opt.pitch = f.at > .8 && B && B.top ? .35 : Math.sin(t * .5 + f.ph) * .06; opt.roll = flash + f.bend * .5; opt.len = g.len * f.s * sstep(0, 1, vis * f.vis); opt.look = g.id === 'koi' ? V.fin.KOI[i % V.fin.KOI.length] : g.look; opt.ph = f.ph2; opt.amp = .55 + Math.min(1, v * .35); opt.bend = f.bend; opt.seed = f.sd; opt.lift = g.lift * DAY; f.X = X; f.Z = Z; f.Y = f.up;
    if (f.gone && f.gone > t) continue; V.fin.put(g.body, opt); SHL.count++;
  }
  g.fear = fear;
}
const near = [];
SHL.near = (x, z, r) => { let b = null, bd = r; for (const T of SHL.live || []) for (const g of T.groups) for (let i = 0; i < g.F.length; i++) { const f = g.F[i]; if (f.px == null || f.gone > SHL.t) continue; const d = Math.hypot(f.px - x, f.pz - z); if (d < bd) { bd = d; b = { x: f.px, y: f.Y, z: f.pz, g, i, f, yaw: f.yaw }; } } return b; };
SHL.take = (q, secs) => { if (q && q.f) q.f.gone = SHL.t + (secs || 30); };
const _vf = new THREE.Frustum(), _vm = new THREE.Matrix4(), _vs = new THREE.Sphere(new THREE.Vector3(), 9);
let mapAt = null, dayAt = 0, mere = null;
V.parts.push({ name: 'shoals', build() { SHL.tiles.clear(); mapAt = null; }, frame(dt) {
  SHL.count = 0; if (typeof _gw === 'undefined' || !V.playing || !L.height) return; const t = SHL.t = now(); if (mapAt !== L.height || dayAt !== Math.floor(t / 86400) || mere !== L.mereAt) { mapAt = L.height; dayAt = Math.floor(t / 86400); mere = L.mereAt; SHL.tiles.clear(); } for (const [k, q] of GA) if (q.until < t) GA.delete(k);
  threats(dt); DAY = 1 - U.uNight.value; if (V.underground) return; const F = U.uFocus.value, yw = S.cam.yaw || 0, reach = Math.min(34, 11 + S.cam.dist * .8), ax = F.x - Math.sin(yw) * reach * .22, az = F.z - Math.cos(yw) * reach * .22, live = [], life = LIFE(), cap = 250 * life;
  for (let j = Math.floor((az - reach) / ZS / TS); j <= Math.floor((az + reach) / ZS / TS); j++) for (let i = Math.floor((ax - reach) / TS); i <= Math.floor((ax + reach) / TS); i++) { const dx = Math.max(0, Math.abs((i + .5) * TS - ax) - TS / 2), dz = Math.max(0, Math.abs((j + .5) * TS * ZS - az) - TS * ZS / 2), d = Math.hypot(dx, dz); if (d > reach) continue; if (!SHL.tiles.has(i + ',' + j)) { if (SHL.built === V.frame) continue; SHL.built = V.frame; } const T = tileOf(i, j); if (T) { T.d = Math.hypot((i + .5) * TS - ax, (j + .5) * TS * ZS - az); T.X = (i + .5) * TS; T.Z = (j + .5) * TS * ZS; T.no = i * 3 + j; live.push(T); } }
  /* nobody comes or goes at once: a stretch of water that comes within reach, or leaves it, or is one too many, fills and empties within half a second */
  live.sort((a, b) => a.d - b.d); const share = clamp(.35 + life * .65, .4, 1.25), was = SHL.live || [], first = V.covered || !was.length; let sum = 0; for (const T of was) T.on = false; for (const T of live) { T.on = sum <= cap; for (const g of T.groups) sum += Math.max(1, Math.round(g.n * Math.min(1, share))); if (T.on && first) T.vis = 1; } for (const T of was) if (!T.on && T.vis > 0 && !live.includes(T)) live.push(T);
  /* (a stretch of water out of the picture swims on every fourth) */ _vf.setFromProjectionMatrix(_vm.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse)); const inView = (T) => { _vs.center.set(T.X, V.waterY(T.X, T.Z / ZS), T.Z); return _vf.intersectsSphere(_vs); };
  SHL.live = live.filter(T => { T.vis = clamp((T.vis || 0) + (T.on ? 2 : -2) * dt, 0, 1); if (!T.on && !T.vis) return false; T.owe = Math.min(.1, (T.owe || 0) + dt); if (T.vis === 1 && (V.frame + T.no) % 4 && !inView(T)) return true; const d = T.owe; T.owe = 0; for (const g of T.groups) group(g, d, t, Math.min(1, share), T.vis); return true; });
} });
}
