/* ============================================================
   YOUR HOUSE FROM OUTSIDE: what you have built on shows on the house you moved into (or your friend's, on a visit).
     parlour: a side room with a bay window; loft: a second storey on it with a round window; guest: a room of its own on the
     other side, with a chimney; scaffold round whatever the builders are at. Your mailbox by the door (its flag goes up when
     there is post) and your painted banner on its pole.
   It reads gardenHouseOutsideKey() and hangs on whichever building is home, by that building's own door and size.
   ============================================================ */
{
const HO = { key: '', g: null, smoke: null, flag: null, up: null, at: 0 }, WALL = '#e9dcc0', BEAM = '#5a3d28', BASE = ['#8d877a', '#9c968a', '#7d776b'];
/** Four walls, corner posts, a stone foot. */
function walls(k, w, h, d, y) { if (!y) k.stones(w + .1, .2, d + .1, BASE, {}); k.box(w, h, d, WALL, { y, r: .02, shade: .18 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(.08, h, .08, BEAM, { x: x * w / 2, z: z * d / 2, y, r: .012 }); for (const z of [-1, 1]) k.box(w + .1, .08, .08, BEAM, { y: y + h - .06, z: z * d / 2, r: .012 }); }
function roof(k, w, d, h, y, thatch) { k.group({ y }, () => { k.slab([[-d / 2, 0], [d / 2, 0], [0, h * .95]], w - .06, WALL, { ry: Math.PI / 2, bevel: 0 }); if (thatch) k.thatch(w, d, h, { out: .16 }); else k.tiles(w, d, h, ['#a8553a', '#b8654a', '#964a34', '#c07252'], { out: .14 }); }); }
function bay(k, z) { k.group({ z }, () => { k.stones(.86, .3, .3, BASE, {}); k.box(.8, .74, .26, WALL, { y: .28, r: .02 }); k.window(.52, .46, { x: 0, y: .46, z: .14, box: ['#d8506a', '#f0c84a', '#e8e0f0'] }); k.box(.94, .07, .4, BEAM, { y: 1, rx: .16, r: .015 }); }); }
function side(k, done, doing, thatch) {
  if (done.parlour) { walls(k, 1.4, 1, 1.25, 0); bay(k, .7); if (done.loft) { walls(k, 1.4, .72, 1.25, 1); k.group({ y: 1.36, z: .64, rx: Math.PI / 2 }, () => { k.cyl(.2, .2, .05, BEAM, { seg: 18 }); k.cyl(.155, .155, .06, '#ffb95c', { seg: 18, glow: 1.2, r: .004 }); }); k.box(.31, .02, .02, BEAM, { y: 1.35, z: .71, lite: 1 }); k.box(.02, .31, .02, BEAM, { y: 1.2, z: .71, lite: 1 }); roof(k, 1.4, 1.25, .72, 1.72, thatch); } else if (doing !== 'loft') roof(k, 1.4, 1.25, .72, 1, thatch); }
  if (doing === 'parlour' || doing === 'loft') scaffold(k, 1.5, 1.35, doing === 'loft' ? 1 : 0);
}
function guest(k, done, doing, thatch) {
  if (done) { walls(k, 1.25, .95, 1.15, 0); k.door(.42, .74, '#4f6f8c', { x: -.2, z: .58, y: .04 }); k.window(.26, .28, { x: .34, y: .4, z: .585, shut: '#4f6f8c' }); roof(k, 1.25, 1.15, .66, .95, thatch); k.stones(.28, .95, .28, BASE, { x: .36, y: 1.05, z: -.2 }); k.cyl(.075, .06, .16, '#b0603f', { x: .36, y: 1.98, z: -.2, seg: 10 }); }
  if (doing) scaffold(k, 1.35, 1.25, 0);
}
/** The builders are at it: posts, two decks, a ladder, half a wall, a heap of planks. */
function scaffold(k, w, d, y) { const h = y ? 2.3 : 1.7; if (!y) { k.stones(w - .1, .3, d - .1, BASE, {}); k.box(w - .12, .45, .1, WALL, { y: .2, z: -d / 2 + .1, r: .015 }); } else k.box(w - .12, .4, .1, WALL, { y: 1, z: -d / 2 + .1, r: .015 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.tube([[x * (w / 2 + .1), 0, z * (d / 2 + .14)], [x * (w / 2 + .1), h, z * (d / 2 + .14)]], .032, '#a8845a', { seg: 6 }); for (const q of [h * .45, h * .86]) { for (let i = 0; i < 3; i++) k.box(w + .5, .035, .12, i % 2 ? '#c8a070' : '#b88e5e', { y: q, z: d / 2 + .02 + i * .125, r: .008 }); k.tube([[-w / 2 - .1, q, d / 2 + .3], [w / 2 + .1, q, d / 2 + .3]], .02, '#a8845a', { seg: 5 }); } k.group({ x: w / 2 - .1, z: d / 2 + .62, rx: -.2 }, () => { for (const x of [-.13, .13]) k.tube([[x, 0, 0], [x, h * .95, 0]], .02, '#8a6a42', { seg: 5 }); for (let i = 1; i < 8; i++) k.tube([[-.13, i * h * .115, 0], [.13, i * h * .115, 0]], .015, '#8a6a42', { seg: 5 }); }); for (let i = 0; i < 5; i++) k.box(.9, .04, .12, i % 2 ? '#c8a070' : '#b88e5e', { x: -.1, y: (i >> 1) * .042, z: d / 2 + .75 + (i % 2) * .13, ry: .06 * i, r: .008 }); }
function mailbox(k) { k.tube([[0, -.05, 0], [.01, .34, 0], [0, .68, 0]], [.045, .038, .036], BEAM, { seg: 7 }); k.group({ y: .68 }, () => { k.box(.24, .16, .36, '#3a5a4a', { r: .02 }); k.group({ rx: Math.PI / 2, y: .16, z: -.18 }, () => k.cyl(.12, .12, .36, '#466c58', { seg: 16, r: .01 })); k.box(.15, .02, .01, '#1e2c26', { y: .13, z: .183, lite: 1 }); }); for (let i = 0; i < 5; i++) k.ball(.035, ['#e8e0f0', '#d8506a', '#f0c84a'][i % 3], { x: Math.cos(i * 1.4) * .1, z: Math.sin(i * 1.4) * .09, y: .07 + (i % 2) * .03, seg: 7, rows: 5 }); }
function banner(bn) { const B = HOUSE_BANNER, g = new THREE.Group(), cw = .088, ch = .08; for (let c = 0; c < B.cols; c++) { const k = new Kit('bn' + c); for (let r = 0; r < B.rows; r++) k.brick(cw + .004, ch + .002, .012, B.colours[parseInt(bn[r * B.cols + c], 12) || 0], { y: (B.rows - 1 - r) * ch, vary: .02, shade: 0 }); const m = V.mesh(k); m.position.x = .05 + (c + .5) * cw; g.add(m); } return g; }

function clear() { if (HO.g) { S.things.remove(HO.g); HO.g.traverse(n => { if (n.geometry) n.geometry.dispose(); }); HO.g = null; } HO.flag = HO.up = null; HO.spots = null; }
function sync() {
  const H = typeof gardenHouseMine === 'function' ? gardenHouseMine() : null, it = H && H.moved ? [...W3.items.values()].find(q => q.id === H.id && q.box) : null; if (!it) { HO.key = ''; clear(); return; }
  const v = _hsView(), key = H.id + '|' + gardenHouseOutsideKey() + '|' + it.node.uuid; if (key === HO.key || !v) return; HO.key = key; clear();
  const st = (n) => Number((v.rooms[String(n)] || {}).st) || 0, done = {}, doing = {}; for (const p of HOUSE_PLAN) { done[p.id] = st(p.s) === 2; doing[p.id] = st(p.s) === 3; }
  const g = HO.g = new THREE.Group(), D = V.doorOf(H.id, {}) || V.doorOf(H.word || 'cottage', {}) || { x: 0, z: .9, w: .5 }, n = it.node, bx = it.box, th = /thatch/.test(typeof houseLookOf === 'function' ? houseLookOf(H.word) : 'thatch'), L = bx.min.x - n.position.x + .18, Rr = bx.max.x - n.position.x - .18, mid = Math.min(.1, D.z - .85);
  const add = (fn, x, z) => { const k = new Kit('home' + x.toFixed(1)); fn(k); if (!k.P.length) return null; const m = V.mesh(k); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(k => side(k, done, doing.parlour ? 'parlour' : doing.loft ? 'loft' : '', th), L - .5, mid); add(k => guest(k, done.guest, doing.guest, th), Rr + .42, mid);
  const mx = D.x - (D.w || .5) / 2 - .62, mz = D.z + .55; add(mailbox, mx, mz); { const k = new Kit('mflag'); k.box(.02, .2, .02, '#8a2a22', { lite: 1 }); k.box(.02, .08, .11, '#d8402e', { y: .13, z: .05, lite: 1 }); HO.up = V.mesh(k); HO.up.position.set(mx + .14, .76, mz - .06); g.add(HO.up); }
  const px = D.x + (D.w || .5) / 2 + .62, pz = D.z + .3; add(k => { k.tube([[0, -.05, 0], [.01, 1, 0], [0, 2.05, 0]], [.036, .03, .024], '#6a4a30', { seg: 7 }); k.ball(.045, '#d8b45a', { y: 2.08 }); }, px, pz); HO.flag = banner(v.bn || HOUSE_BANNER0); HO.flag.position.set(px, 1.52, pz); g.add(HO.flag);
  g.position.copy(n.position); g.rotation.y = n.rotation.y; g.userData.solid = 'home'; S.things.add(g); const w = (x, z) => { const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y); return { x: n.position.x + x * c + z * s, y: (n.position.z - x * s + z * c) / ZS }; };
  HO.spots = { mail: w(mx, mz), flag: w(px, pz), build: doing.parlour || doing.loft ? w(L - .5, mid + 1.3) : doing.guest ? w(Rr + .42, mid + 1.3) : null, up: typeof _hsPostUnread === 'function' && !gpVisiting() && _hsPostUnread() > 0 };
}
V.homeSpots = () => HO.spots || null;
V.parts.push({ name: 'home-out', build() {}, frame(dt, t) { if (typeof _gw === 'undefined') return; HO.at += dt; if (HO.at > .7) { HO.at = 0; try { sync(); } catch (e) { if (!HO.bad) { HO.bad = 1; console.warn('[vale3d] home outside', e); } } } if (!HO.g) return; HO.g.visible = !V.underground; if (HO.flag) HO.flag.children.forEach((m, i) => { m.position.z = Math.sin(t * 3.2 - i * .75) * .012 * i; m.position.y = Math.sin(t * 2.1 - i * .5) * .004 * i; }); if (HO.up) { const w = HO.spots && HO.spots.up ? 0 : Math.PI / 2; HO.up.rotation.x += (w - HO.up.rotation.x) * Math.min(1, dt * 5); } } });
}
