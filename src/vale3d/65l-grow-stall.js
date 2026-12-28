/* ============================================================
   YOUR FARM STALL, SEEN (team GROW, Fleetwater 4.0; the rules, who comes and what they say: src/app/94-garden-grow-f8stall.js)
     'farm-stall'          the stall itself: planks over two casks, a patched cloth, a slate, a tin for the money. Front +z, 2 cells wide
     the goods             what really lies on the six trays, piled as high as there is of it
     the people            whole bodies walking up, looking, talking, paying, and off again with it in a basket
     V.GROWDO stall*       putting out, emptying the box, talking somebody round
   ============================================================ */
{
const { sin, cos, PI, abs, hypot } = Math, ST = V.street, sg = [-1, 1], kit = (n, fn) => { const k = new Kit(n); fn(k); return V.mesh(k, mats.actor); };
const TRAY = [0, 1, 2, 3, 4, 5].map(i => ({ x: (i % 3 - 1) * .6, y: i < 3 ? .565 : .705, z: i < 3 ? .3 : -.02 })), TILT = .2;
if (ST && ST.kind) ST.kind('farm-stall', '2 1.2 1.9 face', { bend: .008, foot: [-1, 1, -.55, .56] }, (k) => {
  const { OAK, PINE, IRON2, ROPE, LINEN } = ST, patch_ = ['#c9b48a', '#8f9a62', '#c9b48a', '#a8573f', '#c9b48a', '#5f7a86', '#d8c69e', '#b98a3c'];
  // two casks and a crate carry the planks
  k.as('wood', () => { for (const s of sg) ST.barrel(k, .2, .46, { x: s * .7, z: .02 }); for (const x of [-.99, .99]) { k.tube([[x, 0, -.44], [x * .985, .9, -.45], [x, 1.86, -.44]], [.034, .03, .026], '#8b7a5e', { seg: 7 }); k.tube([[x, 0, .52], [x * 1.01, .8, .53], [x, 1.5, .52]], [.032, .028, .024], '#84745a', { seg: 7 }); k.tube([[x, 1.84, -.48], [x, 1.49, .6]], .02, '#8b7a5e', { seg: 6 }); }
    k.tube([[-1.06, 1.85, -.44], [0, 1.87, -.45], [1.06, 1.84, -.44]], .024, '#84745a', { seg: 7 }); k.tube([[-1.06, 1.49, .53], [0, 1.47, .54], [1.05, 1.5, .53]], .022, '#8b7a5e', { seg: 7 });
    k.box(1.94, .04, .3, PINE[1], { y: .455, z: .32 }); k.box(1.94, .04, .3, PINE[2], { y: .595, z: .0 }); k.box(1.94, .04, .26, PINE[0], { y: .64, z: -.3 }); k.box(1.9, .13, .025, PINE[2], { y: .49, z: .165 });
    for (const t of TRAY) k.group({ x: t.x, y: t.y - .055, z: t.z, rx: TILT }, () => { k.box(.55, .012, .3, OAK[2], { y: 0 }); for (const s of sg) { k.box(.014, .06, .3, OAK[1], { x: s * .27, y: 0 }); k.box(.55, .06, .014, OAK[1], { z: s * .145, y: 0 }); } }); });
  // the cloth: sewn from what there was
  k.cloth(28, 7, (u, v) => { const x = (u - .5) * 2.12, z = -.5 + v * 1.16; return [x, 1.885 - v * .37 - sin(v * PI) * .06 * (.7 + .3 * cos(u * PI * 4)), z]; }, patch_, { rep: 1 });
  for (let i = 0; i < 12; i++) k.sway({ d: [0, .01, .04], top: 99, ph: i / 12 }, () => { const x0 = (i / 12 - .5) * 2.12, x1 = ((i + 1) / 12 - .5) * 2.12, y = 1.512; k.as('cloth', () => k.sheet([[[x0, y, .66], [x1, y, .66]], [[x0 + .01, y - .09, .672], [x1 - .01, y - .09, .672]], [[(x0 + x1) / 2 - .012, y - .145, .675], [(x0 + x1) / 2 + .012, y - .145, .675]]], ['#a8573f', '#e0d2ae'][i % 2], { vary: .05 })); });
  k.at(0, 1, () => { k.as('cloth', () => { for (const [x, z, c, r] of [[-.52, .1, '#6e7f4e', .3], [.38, -.16, '#a8573f', -.2], [.72, .3, '#d8c69e', .5]]) k.sheet([0, 1, 2].map(j => [0, 1, 2].map(i => { const X = x + (i - 1) * .1 + (j - 1) * .02 * r, Z = z + (j - 1) * .09, v = (Z + .5) / 1.16; return [X, 1.897 - v * .37 - sin(v * PI) * .06, Z]; })), c, { vary: .06 }); }); });
  // a slate on a string, chalked
  k.sway({ d: [.02, 0, .01], top: 1.47, len: .3 }, () => { for (const s of sg) k.rod([.44 + s * .2, 1.47, .56], [.44 + s * .17, 1.33, .575], .004, ROPE, { seg: 3 }); k.box(.5, .2, .018, '#3a4146', { x: .44, y: 1.13, z: .575 }); k.as('wood', () => { for (const s of sg) { k.box(.54, .022, .026, OAK[1], { x: .44, y: s > 0 ? 1.322 : 1.115, z: .575 }); k.box(.022, .21, .026, OAK[1], { x: .44 + s * .258, y: 1.125, z: .575 }); } }); k.words('PICKED TODAY', .05, '#f2eddd', { x: .44, y: 1.235, z: .598 }); k.words('BE HONEST', .05, '#f0d070', { x: .44, y: 1.153, z: .598 }); });
  // the tin for the money, a scale, a jug of flowers nobody asked for
  k.as('iron', () => { k.box(.17, .1, .12, '#7a3a30', { x: -.78, y: .66, z: -.3 }); k.box(.18, .022, .13, '#8a4638', { x: -.78, y: .76, z: -.3 }); k.brick(.06, .004, .012, '#20180f', { x: -.78, y: .783, z: -.3 }); }); k.words('COINS', .034, '#f4e6ba', { x: -.78, y: .695, z: -.228 });
  k.at(0, 1, () => { k.as('glaze', () => k.turn([[0, 0], [.045, 0], [.066, .05], [.05, .12], [.036, .15], [.045, .17], [.036, .165], [0, .15]], '#5f7a86', { x: .78, y: .66, z: -.3, seg: 14 })); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .02 + (i % 3) * .024, x = .78 + cos(a) * r, z = -.3 + sin(a) * r, h = .92 + (i % 4) * .028; k.rod([.78, .8, -.3], [x, h, z], .003, '#6d8048', { seg: 3 }); k.ball(.02, ['#e9e2cf', '#d99a3a', '#b8505a'][i % 3], { x, y: h, z, seg: 6, rows: 4, sy: .6 }); } });
  ST.crate(k, .4, .2, .3, { x: -.05, z: -.05, y: .01 }); ST.sack(k, .13, .27, '#a08c66', { x: .32, z: -.12, open: 1 });
});

/* ---------- what lies on the trays ---------- */
const SMALL = {
  milk: (k) => { k.turn([[0, 0], [.05, 0], [.055, .01], [.055, .11], [.03, .15], [.028, .175], [.034, .18], [.034, .19], [0, .19]], '#f4eddb', { seg: 14 }); k.cyl(.036, .036, .02, '#b9a26a', { y: .185, seg: 12, r: .004 }); },
  cheese: (k, id) => { const g = /goat/.test(id), a = +id.slice(-1) || 0; k.cyl(.085, .085, .06, (g ? ['#f2ecdc', '#9c9d9a', '#b9a98a'] : ['#f0e2ba', '#d9a441', '#9a6a3a'])[a], { seg: 18, r: .014 }); k.cyl(.05, .05, .003, (g ? '#fffaf0' : '#f3cf78'), { y: .06, seg: 14, r: 0 }); },
  jar: (k, id) => { const c = /honey/.test(id) ? '#d9962e' : /pickle|chutney/.test(id) ? '#7f8a3e' : /wine|cordial/.test(id) ? '#7a2c46' : /beer|cider|perry/.test(id) ? '#c98a34' : '#a8323a'; k.turn([[0, 0], [.045, 0], [.052, .012], [.052, .075], [.04, .092], [0, .092]], c, { seg: 14 }); k.cyl(.044, .044, .02, '#d9c9a0', { y: .092, seg: 12, r: .005 }); k.box(.05, .035, .004, '#f3ead2', { y: .026, z: .05 }); },
  egg: (k) => { k.ball(.03, '#e3c4a0', { y: .034, sy: 1.25, seg: 10, rows: 8 }); },
  posy: (k) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .03 + (i % 2) * .02; k.rod([0, 0, 0], [cos(a) * r, .12, sin(a) * r], .003, '#6d8048', { seg: 3 }); k.ball(.02, ['#d9788a', '#f0dfa8', '#8f7ab0'][i % 3], { x: cos(a) * r, y: .125, z: sin(a) * r, sy: .6, seg: 6, rows: 4 }); } },
};
const GOOD = new Map(); /** One piece of a thing, its shape made once. */
const piece = (item) => { let p = GOOD.get(item); if (!p) { const c = item.indexOf(':'), k = c < 0 ? item : item.slice(0, c), id = c < 0 ? item : item.slice(c + 1), f = k === 'milk' ? SMALL.milk : k === 'cheese' ? SMALL.cheese : k === 'egg' ? SMALL.egg : k === 'bq' ? SMALL.posy : k === 'crop' || k === 'fish' ? null : SMALL.jar; let m = f ? kit('st-' + item, q => f(q, item)) : V.thing(k, id.replace(/-\d$/, k === 'fish' ? '' : '$&')); const box = new THREE.Box3().setFromObject(m), s = box.getSize(new THREE.Vector3()), big = Math.max(s.x, s.y, s.z) || .1, k2 = f ? 1 : k === 'fish' ? .3 / big : .64, lay = k === 'crop' && s.y > 1.3 * Math.min(s.x, s.z); p = { m, s: k2, lay, low: lay ? -Math.min(s.x, s.z) * .42 : isFinite(box.min.y) ? box.min.y : 0, wide: lay ? Math.min(s.x, s.z) : Math.max(s.x, s.z) }; if (GOOD.size > 40) GOOD.clear(); GOOD.set(item, p); } return p; };
const one = (item) => { const p = piece(item), g = new THREE.Group(), c = p.m.clone(true); c.scale.multiplyScalar(p.s); c.position.y = -p.low * p.s; if (p.lay) c.rotation.x = -1.42; g.add(c); return g; };
V.goodOne = one;   /* (65p-grow-baskets.js) */
const DIS = new Map(); const wipe = (q) => { q.root.removeFromParent(); };
function goods(s) {
  let q = DIS.get(s.uid); const sig = s.trays.map(t => t[0] + '*' + Math.min(6, t[1])).join('|') + '@' + s.x + ',' + s.y; if (q) { q.seen = V.frame; if (q.sig === sig) return; } const ms = V.mayTake ? V.mayTake('stall', 3) : 3; if (!ms) return; const t0 = performance.now(), miss = s.trays.slice(0, 6).find(t => !GOOD.has(t[0])); if (miss) { piece(miss[0]); if (V.took) V.took(t0); return; }   /* one new shape a frame; what lay there stays until all are made */
  if (q) wipe(q); const root = new THREE.Group(), y = V.height(s.x, s.y - .5); root.position.set(s.x, y, (s.y - .5) * ZS); S.actors.add(root); DIS.set(s.uid, { root, sig, seen: V.frame });
  s.trays.slice(0, 6).forEach(([item, n], i) => { const T = TRAY[i], m = Math.min(6, n), p = piece(item), w = Math.max(.1, Math.min(.17, p.wide * p.s * 1.04)); for (let j = 0; j < m; j++) { const g = one(item), top = j > 3, x = top ? (j - 4.5) * w * 1.05 : ((j % 4) - (Math.min(4, m) - 1) / 2) * Math.min(.14, w), z = top ? .01 : (j % 2 ? .05 : -.045), h = (i * 7 + j * 13) % 10 / 10; g.position.set(T.x + x, T.y - .035 + (top ? w * .55 : 0) - z * sin(TILT), T.z + z); g.rotation.set(TILT, h * 6 * (/^(jar|milk|honey)/.test(item) ? .05 : 1), 0); g.traverse(o => { if (o.isMesh) o.castShadow = j < 2; }); root.add(g); } });
  if (V.took) V.took(t0);
}

/* ---------- the people ---------- */
V.pose('browse', { still: 1, ex: 'calm', f(A, t, a) { const q = a.seed || 0; A.tx = .24 + sin(t * .8 + q) * .03; A.hx = .26; A.hy = sin(t * 1.15 + q) * .5; V.reach(A, a, 'R', [-.03, .27, .13], -.8); V.reach(A, a, 'L', [.05, .07, .12], .9); A.lRx = -.08; } });
V.pose('payup', { still: 1, d: 2.2, ex: 'happy', k: [[0, { R: [-.1, .1, .2], tx: .06 }], [.24, { R: [-.05, .2, .42], tx: .26, hx: .2 }], [.5, { R: [.04, .17, .44], tx: .3, hx: .22 }], [.74, { R: [-.08, .2, .24], L: [.09, .14, .24], tx: .05, hx: .1 }], [1, { R: [-.1, .12, .2], L: [.1, .14, .22], tx: 0, hx: -.05 }]] });
const FOLK = new Map(), wrap = (a) => Math.atan2(sin(a), cos(a));
function folk(s, dt, t) {
  for (const c of gardenStallCalls(s, _gdNow())) {
    if (!c.r) continue; const key = s.uid + c.k + c.id; let q = FOLK.get(key); if (!q) { const ms = V.mayTake ? V.mayTake('stall', 6) : 6; if (!ms) continue; const t0 = performance.now(); let a = null; for (const [k, o] of FOLK) if (o.id === c.id && k !== key) { a = o.a; FOLK.delete(k); break; } a = a || V.resident(c.r.look, c.id); FOLK.set(key, q = { a, id: c.id, hold: '', look: 0, first: 1 }); if (V.took) V.took(t0); }
    q.seen = V.frame; const dx = LV.me ? LV.me.root.position.x - c.x : 9, dz = LV.me ? LV.me.root.position.z - c.y * ZS : 9, near = hypot(dx, dz), up = Math.atan2(dx, dz), want = c.sp ? Math.atan2(c.dx, c.dy * ZS) : PI; let yaw = want; if (c.step === 'say' && near < 5) yaw = PI + Math.max(-1.1, Math.min(1.1, wrap(up - PI))) * (abs(wrap(up - PI)) < 2.6 ? .75 : 0);
    let look = 0; if (near < 3.4 && c.step !== 'look') { const w = wrap(up - (q.a.yaw == null ? yaw : q.a.yaw)); if (abs(w) < 1.7) look = Math.max(-1, Math.min(1, w)); } q.look += (look - q.look) * Math.min(1, dt * 4); let pose = c.step === 'look' ? 'browse' : c.step === 'pay' ? 'payup' : 'idle';
    const has = c.step === 'go' && c.has ? 'basket' : ''; if (q.hold !== has) { q.hold = has; let m = null; try { m = has ? V.tool('basket') : null; if (m) { const g = one(c.has); g.position.set(0, -.2, 0); m.add(g); } } catch (e) { m = null; } q.a.hold('L', m); }
    if (c.step === 'say' && c.say && q.said !== c.say) { q.said = c.say; q.a.gesture('talk', Math.min(3, 1 + c.say.length * .03)); }
    q.a.set({ x: c.x, y: c.y, yaw, speed: c.sp, pose, lift: 0, ground: V.stand(c.x, c.y), look: q.look }); if (q.first) { q.first = 0; q.a.yaw = yaw; } q.a.frame(dt, t);
  }
}
const coinM = () => kit('stcoin', k => k.cyl(.026, .026, .009, '#e8b93c', { seg: 12, r: .002 })), boxAt = (s) => [s.x - .78, V.height(s.x, s.y - .5) + .82, (s.y - .5) * ZS - .3], trayAt = (s, item) => { const i = Math.max(0, s.trays.findIndex(q => q[0] === item)), T = TRAY[Math.min(5, i)]; return [s.x + T.x, V.height(s.x, s.y - .5) + T.y + .06, (s.y - .5) * ZS + T.z]; };
document.addEventListener('opendash:stall', (e) => { try { const { s, c } = e.detail; let q = null; for (const o of FOLK.values()) if (o.id === c.id) q = o; if (!q || !V.play) return; const v = new THREE.Vector3(), hand = () => q.a.J.handR.getWorldPosition(v), B = boxAt(s), T = trayAt(s, c.deal.item), n = Math.min(3, c.deal.n);
  V.play([0, 1, 2].slice(0, Math.min(3, 1 + n)).map(i => V.fly(coinM(), hand, B, { at: .5 + i * .13, d: .42, arc: .3, spin: 9, s0: 1, s1: 1 })).concat([{ at: 1.05, d: 0, on: () => V.fx('glint', { x: B[0], y: B[1], z: B[2], n: 7, w: .12, c: ['#ffe9a0', '#fff6d8'] }) }], Array.from({ length: n }, (_, i) => V.fly(one(c.deal.item), [T[0] + i * .07, T[1], T[2]], () => { hand(); v.y -= .02; return v; }, { at: 1.2 + i * .2, d: .5, arc: .28, spin: 1, s0: 1, s1: .85 })))); } catch (err) { console.warn('[garden stall]', err); } }, { signal: V.ends.signal });
V.GROWDO = V.GROWDO || {};
Object.assign(V.GROWDO, {
  stallput: (c) => { c.pose('laydown', .8); if (!c.id) return []; const s = gardenStalls().find(q => hypot(q.x - c.x, (q.y * ZS) - c.z) < 1.4), m = one(c.id); return [V.fly(m, () => c.hand('R'), s ? trayAt(s, c.id) : [c.x, c.g + .7, c.z - .4], { at: .18, d: .38, arc: .2, spin: 1 })]; },
  stallbox: (c) => { c.pose('reach', .9); return [0, 1, 2, 3, 4].map(i => V.fly(coinM(), [c.x - .78, c.g + .82, c.z - .7], c.pocket, { at: .25 + i * .08, d: .5, arc: .4 + i * .05, spin: 9, s1: .6 })); },
  stalltalk: (c) => { if (c.a && c.a.gesture) c.a.gesture('talk', 1.8); return []; },
});
V.parts.push({ name: 'stall', build() { for (const q of DIS.values()) wipe(q); DIS.clear(); for (const q of FOLK.values()) q.a.remove(); FOLK.clear(); },
  frame(dt, t) { if (typeof gardenStallFrame !== 'function' || !V.playing) return; try { gardenStallFrame(); const on = gardenStallOn() && !V.underground, F = U.uHead.value; if (on) for (const s of gardenStalls()) { const d = hypot(s.x - F.x, s.y * ZS - F.z); if (d < 22 && s.trays.length) goods(s); if (d < 26) folk(s, dt, t); } } catch (e) { if (!V.stallErr) { V.stallErr = 1; console.error('[garden stall]', e); } }
    for (const [k, q] of DIS) if (V.frame - q.seen > 2) { wipe(q); DIS.delete(k); } for (const [k, q] of FOLK) if (V.frame - q.seen > 3) { q.a.hold('L', null); q.a.remove(); FOLK.delete(k); } } });
}
