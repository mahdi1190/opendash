/* ============================================================
   WHAT THE GAMES GIVE, fifth lot: for the pet, and a tune to whistle.
     V.PETHATS[id](k, colour, g, P)   a hat for a pet, for a head .1 across from the middle, its foot at 0. g: the group it stands in, for anything that moves by itself
   The rows are in src/app/94-garden-win-2prizes.js, the tune is in 79-body-sound.js.
   ============================================================ */
{
const { sin, cos, PI } = Math, P3 = V.PRIZE3, H = V.PETHATS = {}, still = () => !gardenMotionOn();
/* ---------- an egg, fried, still warm ---------- */
H.egg = (k) => {
  const W = '#f8f3e6'; k.ball(.088, W, { y: .006, sy: .2, seg: 20, rows: 8 });
  for (const [a, r, q, d] of [[.3, .068, .044, -.006], [1.5, .074, .038, -.016], [2.5, .07, .046, -.01], [3.7, .076, .036, -.02], [4.7, .068, .045, -.008], [5.6, .078, .034, -.022]]) k.ball(q, W, { x: sin(a) * r, y: d + .004, z: cos(a) * r, sy: .3, seg: 12, rows: 6 });
  for (let i = 0; i < 9; i++) { const a = i * .71 + .2; k.ball(.007, '#d9a860', { x: sin(a) * .098, y: -.008, z: cos(a) * .098, sy: .4, seg: 6, rows: 4 }); }
  k.ball(.039, '#f2a024', { x: .006, y: .022, z: .012, sy: .72, seg: 16, rows: 10, glow: .12 }); k.ball(.009, '#fff3cf', { x: -.01, y: .046, z: .028, sy: .4, seg: 7, rows: 5, glow: .3 });
};
/* ---------- a cap that would like to take off ---------- */
const blades = (k) => { k.ball(.013, '#f2c744', { seg: 9, rows: 7 }); for (const s of [-1, 1]) k.group({ ry: s > 0 ? 0 : PI }, () => k.ball(.05, s > 0 ? '#c8442e' : '#2f6fa0', { x: .056, sy: .1, sz: .34, rx: .35, seg: 12, rows: 6 })); };
H.propeller = (k, c, g, P) => {
  const C = ['#c8442e', '#f2c744', '#2f6fa0', '#f2c744', '#5f9a52', '#f2c744'];
  for (let i = 0; i < 6; i++) { const rows = []; for (let j = 0; j <= 6; j++) { const t = j / 6 * PI / 2, q = []; for (let m = 0; m <= 4; m++) { const a = (i + m / 4) / 6 * TAU; q.push([sin(a) * cos(t) * .086, sin(t) * .072, cos(a) * cos(t) * .086]); } rows.push(q); } k.grid(rows, C[i], { cen: () => [0, -.05, 0], shade: .05 }); }
  k.turn([[.084, -.008], [.09, -.004], [.09, .004], [.084, .008]], '#8a2f24', { seg: 22 }); k.tube([[0, .068, 0], [0, .105, 0]], .005, '#4a4f55', { seg: 6 });
  if (!g) { k.group({ y: .11 }, () => blades(k)); return; }
  const q = new Kit('petprop'); blades(q); const m = V.mesh(q, mats.actor); let a = 0, was = 0, v = 1; m.renderOrder = 1; m.position.y = .11; m.frustumCulled = false;   // (a render order of its own keeps it out of the sewn body: 46c-sewn.js)
  m.onBeforeRender = () => { const t = performance.now() / 1000, dt = Math.min(.1, t - was); was = t; v += ((still() ? 0 : 1.5 + Math.min(4, P.s.speed || 0) * 7) - v) * Math.min(1, dt * 3); a += v * dt; m.rotation.y = a; m.updateMatrix(); m.matrixWorld.multiplyMatrices(g.matrixWorld, m.matrix); }; g.add(m);
};
P3.egg = (k) => H.egg(k); P3.propeller = (k) => H.propeller(k);
/* ---------- a tune ---------- */
pose('whistler', { ex: 'blow', set: { lLz: .04, lRz: -.04 }, f(A, t, a) { const b = a.pt * TAU / 1.2, q = sin(b); V.reach(A, a, 'L', [.07, .0, -.15], .5); V.reach(A, a, 'R', [-.07, .0, -.15], -.5); A.gL = A.gR = .7; A.hz = sin(b / 2) * .13; A.hx = -.12 + .05 * q; A.hy = sin(b / 4) * .25; A.tz = sin(b / 2) * .035; A.tx = -.05; A.bob = .012 * Math.max(0, q); A.sR = .28 * Math.max(0, sin(b)); A.fR = 0; } });
P3.whistle = (k) => {
  const L = '#b5433c'; for (const s of [-1, 1]) for (const e of [-1, 1]) k.tube([[0, e * .12, .05], [s * .09, e * .11, .03], [s * .15, e * .02, 0]], [.055, .05, .035], L, { seg: 12 }); k.ball(.07, '#2c1614', { z: 0, sz: .5, seg: 12, rows: 8 });
  const note = (x, y, z, c, two) => k.group({ x, y, z, rz: -.12 }, () => { k.ball(.05, c, { sy: .72, sz: .6, rz: .4, seg: 12, rows: 8 }); k.tube([[.045, .01, 0], [.045, .24, 0]], .01, c, { seg: 6 }); if (two) { k.ball(.05, c, { x: .17, y: .03, sy: .72, sz: .6, rz: .4, seg: 12, rows: 8 }); k.tube([[.215, .04, 0], [.215, .27, 0]], .01, c, { seg: 6 }); k.tube([[.045, .235, 0], [.215, .265, 0]], .018, c, { seg: 6 }); } else k.tube([[.045, .24, 0], [.1, .19, 0], [.1, .13, 0]], [.014, .012, .004], c, { seg: 6 }); });
  note(.27, .1, .06, '#e2b13c'); note(.42, .34, -.04, '#2f6fa0', 1); note(.2, .46, .02, '#5f9a52');
};
}
