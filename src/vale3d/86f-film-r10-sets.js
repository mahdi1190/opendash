/* ============================================================
   REEL TEN'S THINGS (docs/dev/GARDEN_CINEMA.md): FILM.r10
     FILM.r10.flood(B, D)          the sea over the quay as well: it follows D.sea, and only shows once it is over the edge
     FILM.r10.afloat(B, D, make, x, z, o)   something that goes up with the water
     FILM.r10.gooseCoat(B)         a very small overcoat, on the goose
     FILM.r10.window(B)            the blue coat in the shop window, with its card
   Person 'r10pip': Pip in the coat. Set 'r10sky': nothing but stars.
   ============================================================ */
{
const PI = Math.PI, mats = V.mats, R10 = FILM.r10 = {}, K = FILM.kit, R6 = FILM.r6;
R10.flood = (B, D) => { const s = B.sea([-32, 32, -5.15, -.36], () => -1.5, { y: -.5, wave: .5 }); B.each.push(() => { s.y = D.sea.y + .004; s.wave = D.sea.wave * .6; s.moon = D.sea.moon; s.m.visible = D.sea.y > -.02; }); return s; };
R10.afloat = (B, D, make, x, z, o) => { o = Object.assign({ y: 0, sink: 0, spin: .2, drift: [0, 0], floor: 0 }, o); const g = B.put(make, {}), n = x * 3.1 + z; B.each.push((F, t) => { const w = D.sea.y, up = Math.max(o.floor, w - o.sink), k = w - o.sink > o.floor ? 1 : 0; const u = o.t0 != null ? Math.max(0, t - o.t0) : t; g.position.set(x + o.drift[0] * u, up + o.y + k * .03 * Math.sin(F.t * 1.9 + n), z + o.drift[1] * u); g.rotation.set(k * .09 * Math.sin(F.t * 1.6 + n), o.ry || 0 + k * o.spin * u, k * .09 * Math.sin(F.t * 1.3 + n * 2)); if (o.on) g.visible = o.on(t); }); return g; };
/* a bun, and Bramble's helmet without Bramble */
R10.bun = (q) => { q.turn([[0, 0], [.07, 0], [.095, .03], [.085, .07], [.045, .1], [0, .105]], '#d9964c', { seg: 16 }); for (let i = 0; i < 5; i++) q.box(.012, .006, .02, '#fff0d0', { x: Math.sin(i * 2.4) * .045, z: Math.cos(i * 2.4) * .045, y: .088, r: .002 }); };
R10.helmet = (q) => { const N = '#263250', G = '#d2a64a'; q.turn([[0, .19], [.035, .184], [.085, .152], [.118, .09], [.132, .025], [.137, 0], [0, 0]], N, { seg: 24 }); q.turn([[.135, -.006], [.178, -.022], [.18, -.012], [.137, .016]], N, { seg: 24 }); q.ball(.017, G, { y: .197 }); q.ball(.026, G, { y: .08, z: .126, sz: .4 }); for (let i = 0; i < 8; i++) q.group({ y: .08, z: .127, rz: i / 8 * TAU }, () => q.cone(.008, .032, G, { y: .02, seg: 4 })); };
/* the smallest coat Wren ever cut: blue, two buttons, a collar that stands up */
R10.gooseCoat = (B) => {
  const g = new THREE.Group(); g.matrixAutoUpdate = false; B.root.add(g); const h = new THREE.Group(); g.add(h);
  B.put(k => { const BL = '#2f4f8a', D = '#24406f', G = '#dccf9c'; const P = [], I = [], n = 34, m = 18, W = .142, H = .128, L = .205; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = lerp(0, .80, j / m), a = i / n * TAU, r = Math.sin(u * PI), z = Math.cos(u * PI), sk = j / m > .75 ? 1 + .10 * (j / m - .75) * 4 * (1 + .25 * Math.sin(a * 9)) : 1; P.push(Math.sin(a) * r * W * sk, Math.cos(a) * r * H * sk - (Math.cos(a) < 0 ? .012 : 0), z * L); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); k.geo(q, BL, {});
    const ring = (u, w, c, o) => { const Q = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = Math.sin(u * PI); Q.push([Math.sin(a) * r * W * (1 + o), Math.cos(a) * r * H * (1 + o) - (Math.cos(a) < 0 ? .012 : 0), Math.cos(u * PI) * L]); } k.tube(Q, w, c, { seg: 6 }); }; ring(.79, .006, G, .11); { const Q = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU; Q.push([Math.sin(a) * .066, .083 - .022 * Math.cos(a) + .016, .108 + Math.cos(a) * .066]); } k.tube(Q, .019, D, { seg: 7 }); k.tube(Q.map(q => [q[0] * 1.12, q[1] - .02, .108 + (q[2] - .108) * 1.12]), .017, D, { seg: 7 }); }
    for (const y of [.036, -.012, -.06]) k.ball(.0125, '#e0b04a', { x: .012, y, z: L * Math.sqrt(1 - y * y / H / H) + .006, sz: .6, seg: 10, rows: 8 }); { const Q = []; for (let i = 0; i <= 10; i++) { const y = .07 - i * .018; Q.push([-.012, y, L * Math.sqrt(Math.max(0, 1 - y * y / H / H)) + .002]); } k.tube(Q, .004, G, { seg: 5 }); } for (const s of [-1, 1]) { k.box(.05, .016, .05, D, { x: s * W * .99, y: -.03, z: -.02, rz: s * .2, r: .005 }); } }, { on: h });
  B.each.push((F) => { const q = F.one('goose'); if (!q || !q.a.J || !q.a.J.body) { g.visible = false; return; } g.visible = q.a.root.visible; q.a.root.updateMatrixWorld(true); g.matrix.copy((q.a.J.body).matrixWorld); g.matrixWorldNeedsUpdate = true; }); return h;
};
R10.window = (B, x, z, o) => { o = o || {}; const g = B.put(q => { q.group({ y: .0 }, () => { q.tube([[0, 0, 0], [0, .3, 0]], .03, '#6d4e37', { seg: 7 }); q.group({ y: .16 }, () => { FILM.coat(q, { button: 1 }); q.turn([[.055, .85], [.05, .95], [.065, .98], [0, 1.02]], '#cdb892', { seg: 12 }); }); }); }, { x, y: o.y || .5, z, ry: o.ry || 0 }); const c = B.sign('READY', { w: .42, h: .17, x: x + (o.dx == null ? .42 : o.dx), y: (o.y || .5) + .06, z: z + .12, bg: '#f3ead2', fg: '#7a2c26', edge: '#c9a878' }); return { g, c }; };

/* ---------- Pip, in it ---------- */
{ const P = FILM.people.pip; FILM.folk('r10pip', 'Pip', P.voice, { skin: 's8', eyes: 'wide', eyeCol: 'brown', brows: 'raised', mouth: 'small', marks: 'freckles', hair: 'curly', hairCol: 'h1', top: 'jumper', topCol: 'sage', outer: 'robe', outerCol: 'denim', bottom: 'trousers', bottomCol: 'tweed', shoes: 'wellies', shoesCol: 'forest', build: 'slim' }, { age: 20, size: .74, kid: 1.2, eye: 1.1, mood: 'own', twin: 'pip', extra(K_, a) { P.extra(K_, a); const T = K_('torso'), G = '#d8a83e', D = '#24406f'; for (let i = 0; i < 3; i++) T.ball(.0125, G, { x: -.03, y: .265 - i * .085, z: .118 + .012 * i, sz: .5, seg: 10, rows: 8, tex: 7 }); for (const s of ['L', 'R']) { const f = K_('fore' + s); for (const [y, r] of [[-.17, .058], [-.145, .062]]) f.geo(new THREE.TorusGeometry(r * .82, .02, 8, 18), y < -.15 ? '#efe2c0' : D, { y, rx: PI / 2 }); } } }); }

/* ---------- nothing but stars ---------- */
FILM.set('r10sky', function* (B) { B.sky(); yield; return { marks: {}, floor: () => 0, run() {} }; });
void mats; void K; void R6;
}
