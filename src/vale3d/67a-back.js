/* ============================================================
   A ROOM BEHIND THE GARDEN in 3D (its rules and its song: src/app/94-garden-world-3back.js). A little theatre: a red arch with gold round
   it, curtains, a chequered stage with four red fellows on it who sing, play and hop as loud as the song is, and a carpet for whoever
   came. The band moves by the room's own clock (_ee.t) and loudness (_ee.lvl), as the rules keep them.
   ============================================================ */
{
const RK = V.RK, { FX, halo, lit, SPEC } = RK, M = V.mats, UP = .3, RED = '#7a2428', GOLD = '#c79a45', CARPET = '#4c1a1c';
/** Half as wide as each row of dots of a red fellow, from the top down: five to a hand, nineteen or so to a head. */
const ROWS = [4, 5, 6, 6, 7, 7, 7, 7, 7, 6, 6, 5, 4, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8], DOT = .05;
const fellow = (k) => { const n = ROWS.length; ROWS.forEach((h, i) => k.box((2 * h + 1) * DOT, DOT * 1.02, Math.min(.42, (2 * h + 1) * DOT * .7), i > 2 && i < 10 ? '#e8242c' : '#cf1720', { y: (n - 1 - i) * DOT, r: .006, plain: 1 })); for (const s of [-1, 1]) k.box(.1, .1, .03, '#12060a', { x: s * .17, y: (n - 7) * DOT + .08, z: .255, r: .01, plain: 1 }); };
const guitar = (k) => k.group({ x: .02, y: .5, z: .3, rz: .75 }, () => { k.ball(.2, '#df8a2e', { y: -.12, sz: .32, seg: 14, rows: 9 }); k.ball(.155, '#df8a2e', { y: .1, sz: .34, seg: 14, rows: 9 }); k.cyl(.055, .055, .02, '#26140a', { y: .0, z: .06, rx: Math.PI / 2, seg: 12 }); k.box(.07, .62, .04, '#7a4a22', { y: .2, z: .03, r: .008 }); k.box(.13, .15, .05, '#3e2411', { y: .8, z: .03, r: .012 }); for (const s of [-1, 1]) k.box(.006, .8, .006, '#e8e0cc', { x: s * .014, y: -.02, z: .062, r: .001 }); });
RK.def('back', {
  floor: { x0: 40, x1: 920, y0: 320, y1: 560 }, doorY: 520, mood: { dim: .5, bg: '#12060a' }, lamps: [['#ffb27a', 13, 0, 2.5, .2, 9], ['#ff8060', 7, -3.6, 1.9, .6, 6], ['#8fa0ff', 7, 3.6, 1.9, .6, 6]], clear: [],
  bare(G) {
    const g = new THREE.Group(), k = new Kit('back'), B = G.back - G.zo, F = G.front - G.zo; g.userData = { parts: [], mood: {} };
    k.box(G.w + .4, .1, G.d + .6, CARPET, { y: -.1, z: .1, r: .01 }); for (const s of [-1, 1]) k.box(.2, 3.2, G.d, '#4a171b', { x: s * (G.W + .1), z: 0, r: .02 }); k.box(G.w + .4, 3.4, .2, '#5a1c20', { z: B - .1, r: .02 });
    for (let i = 0; i < 30; i++) k.ball(.018, '#ffd9a0', { x: (k.R() - .5) * 6.4, y: 1.3 + k.R() * 1.5, z: B + .02, seg: 6, rows: 4, glow: .9 });
    k.box(G.w, .16, .18, '#8a4c24', { z: F - .1, r: .03, top: '#c9853f' }); for (const s of [-1, 1]) k.box(.05, 3.2, G.d - .1, '#5c2024', { x: s * (G.W - .02), z: 0, r: .01 });
    const m = V.mesh(k, M.room); m.name = 'room'; g.add(m); for (const [c, i, x, y, z, r] of this.lamps) { const l = new THREE.PointLight(c, i, r, 1.5); l.position.set(x, y, z); g.add(l); } return g;
  },
  make(G) {
    const k = G.k, B = G.back, Z = B + 1.42;
    // the stage: boards in checks, a gold edge, three lanterns along the front of the house
    for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) k.box(.485, UP, .33, (r + c) % 2 ? '#5d4030' : '#9a765c', { x: (c - 7.5) * .49, z: B + .2 + r * .335, r: .008 }); k.box(7.95, .07, .07, GOLD, { y: UP - .05, z: Z - .02, r: .02 });
    for (const x of [-2.5, 0, 2.5]) { k.box(.13, .2, .13, '#3a2414', { x, y: .06, z: G.front - .1, r: .02 }); k.box(.1, .12, .14, '#ffd9a0', { x, y: .1, z: G.front - .1, r: .01, glow: 1 }); }
    // the arch: pillars and a bow of red with a gold line, and curtains in folds either side of it
    for (const s of [-1, 1]) {
      k.box(.34, 2.5, .3, RED, { x: s * 4.2, z: Z, r: .04 }); k.box(.1, 2.5, .06, GOLD, { x: s * 4.05, z: Z + .16, r: .02 });
      for (let i = 0; i < 9; i++) k.cyl(.11, .15, 2.45, i % 2 ? '#8a2e30' : '#6a2024', { x: s * (3.95 - i * .17), y: UP, z: B + .34 + (i % 2) * .05, seg: 9 });
      k.group({ x: s * 4.62, y: 1.45, z: Z + .1 }, () => { k.box(.05, .34, .05, '#3a2414', { r: .01 }); k.turn([[0, 0], [.05, 0], [.1, .09], [0, .09]], '#7a5322', { y: .32, seg: 10 }); }); G.flame(s * 4.62, 1.88, Z + .1, .8);
    }
    const bow = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; bow.push([-Math.cos(a) * 4.2, 2.45 + Math.sin(a) * .62, Z]); } k.tube(bow, .17, RED, { seg: 8 }); k.tube(bow.map(p => [p[0] * .965, p[1] - .1, Z + .14]), .035, GOLD, { seg: 6 });
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .9; k.tube([[x - .45, 2.62, Z - .1], [x - .22, 2.44, Z - .06], [x, 2.38, Z - .04], [x + .22, 2.44, Z - .06], [x + .45, 2.62, Z - .1]], .12, i % 2 ? '#8a2e30' : '#7a2428', { seg: 7 }); k.ball(.04, GOLD, { x: x + .45, y: 2.55, z: Z, seg: 8, rows: 6 }); }
    // a microphone on its stand
    k.group({ x: FX(436), y: UP, z: B + 1.2 }, () => { k.cyl(.15, .15, .025, '#2c2c34', { seg: 16 }); k.cyl(.016, .016, 1.02, '#2c2c34', { seg: 7 }); k.tube([[0, 1.02, 0], [-.1, 1.1, 0], [-.22, 1.03, 0]], .015, '#2c2c34', { seg: 5 }); k.ball(.065, '#55555f', { x: -.26, y: 1.04, seg: 12, rows: 8 }); });
    // the band
    G.v.band = EE_BAND.map(b => { const n = new THREE.Group(); G.set(n, { x: FX(b.x), y: UP, z: B + (b.role === 'dance' ? .5 : .78) }); const body = new THREE.Group(); n.add(body); G.put(fellow, { on: body }, '_fellow'); const open = G.put(q => { q.box(.2, .15, .03, '#12060a', { y: .82, z: .255, r: .02, plain: 1 }); q.box(.1, .03, .034, '#8a1a22', { y: .84, z: .257, r: .004, plain: 1 }); }, { on: body }, '_open'), shut = G.put(q => q.box(.17, .045, .03, '#12060a', { y: .87, z: .255, r: .008, plain: 1 }), { on: body }, '_shut'); return { b, n, x: n.position.x, body, open, shut, gt: b.role === 'gtr' ? G.put(guitar, { on: body }) : null }; });
    // two beams from the wings, one warm and one cool
    G.v.beams = [['#ffd0a0', -1], ['#b8c4ff', 1]].map(([c, s]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.6, 20, 1, true), RK.veil(c, .07, true)); m.name = 'beam'; m.renderOrder = 5; m.geometry.translate(0, -1.8, 0); G.add(m, s * 3.3, 3.1, Z + .5); m.rotation.z = s * -.45; return m; });
    G.v.glow = EE_BAND.map(b => { const h = halo(1.6, '#ff9a6a', .16); G.add(h, FX(b.x), UP + .1, B + .6); return h; });
  },
  read() { return { on: _ee.on }; },
  frame(G) {
    const t = _ee.t, L = _ee.lvl, calm = !gardenMotionOn(); G.v.beams.forEach((m, i) => { m.material.opacity = .05 + L * .06; if (!calm) m.rotation.z = (i ? -1 : 1) * (.45 + Math.sin(t * .7 + i * 2) * .16); }); G.v.glow.forEach(h => { h.material.opacity = .08 + L * .14; });
    for (const p of G.v.band) {
      const b = p.b, ph = b.ph + t * b.fx, hop = calm ? 0 : Math.pow(Math.abs(Math.sin(t * 4.4 + b.ph)), .9) * b.hop * (.45 + L) / RK.PX, c = (t + b.ph * 2) % 9;
      p.n.position.x = p.x + (calm ? 0 : Math.sin(ph) * b.ax / RK.PX); p.body.position.y = hop; p.body.rotation.z = calm ? 0 : -Math.sin(t * 4.4 + b.ph + 1) * b.tilt * (.5 + L * .7) * Math.PI / 180; p.body.rotation.y = b.role === 'dance' && !calm && c < 1.2 ? c / 1.2 * TAU : 0; p.body.scale.y = hop < .016 ? 1 - .04 * L : 1;
      const open = b.role === 'sing' ? L * 1.7 + Math.sin(t * 9) * .35 > .62 : b.role === 'gtr' ? Math.sin(t * 4.4 + 2) > .4 && L > .3 : Math.sin(t * 8.8 + b.ph) > .2 && L > .35; p.open.visible = open; p.shut.visible = !open; if (p.gt && !calm) p.gt.position.set(Math.sin(t * 8.8) * .02, Math.cos(t * 8.8) * .02, 0);
    }
  },
});
/** Whoever walks up to the band stands on the boards. */
{ const s = SPEC.back, flat = s.at; s.at = (x, y, h) => { const p = flat(x, y, h); if (h == null && p.z < -.78 - .02 && Math.abs(p.x) < 3.95) p.y = UP; return p; }; }
void lit;
}
