/* ============================================================
   THE WAYS DOWN, SEEN FROM ABOVE: models for kinds of way the town has and 55-ways.js does not draw.
     grand-stair   the wide stair out of a square: a stone kerb and iron railings on three sides, two piers with lanterns, an iron arch over the steps.
   The front (where you walk in) is +z. What stops your feet there: gardenUnderDoors() in 94-garden-world-1map7under.js.
   ============================================================ */
{
const STONE = ['#9b968a', '#8c877c', '#a8a295', '#7f7a70'], IRON = '#3b4145', LIT = '#ffd08a', any = (k, a) => a[Math.floor(k.R() * a.length) % a.length];
V.model('grand-stair', (k) => {
  const W = 2.2, D = 1.4, T = .3, H = .2, top = .98;
  k.brick(W * 2 - T, .015, D * 2 - T, '#1d1b1a', { y: .004, vary: 0, shade: 0 });
  const kerb = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .56)), ry = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.box(L / n - .012, H, T, any(k, STONE), { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, ry, r: .03, lite: 1, vary: .07 }); } };
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .17), at = (t, y) => [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t]; for (const y of [H + .1, top - .12, top]) k.tube([at(0, y), at(1, y)], y === top ? .024 : .014, IRON, { seg: 6 }); for (let i = 1; i < n; i++) { const p = at(i / n, 0); k.tube([[p[0], H - .01, p[2]], [p[0], top + (i % 2 ? 0 : .06), p[2]]], .011, IRON, { seg: 5 }); if (i % 2 === 0) k.cone(.022, .07, IRON, { x: p[0], y: top + .05, z: p[2], seg: 5 }); } };
  const a = W - T / 2, b = D - T / 2; kerb(-a, b - .2, -a, -b); kerb(a, b - .2, a, -b); kerb(-a - T / 2 + .3, -b, a + T / 2 - .3, -b);
  rail(-a, b - .2, -a, -b + .16); rail(a, b - .2, a, -b + .16); rail(-a + .16, -b, a - .16, -b);
  for (const x of [-a, a]) {   // the back piers are low, those in front carry the lanterns
    k.box(.34, top + .06, .34, STONE[1], { x, z: -b, r: .03, lite: 1 }); k.box(.42, .08, .42, STONE[2], { x, y: top + .06, z: -b, r: .025, lite: 1 }); k.ball(.13, STONE[0], { x, y: top + .27, z: -b, seg: 12, rows: 8 });
    k.box(.42, .2, .42, STONE[3], { x, z: b, r: .03, lite: 1 }); k.box(.34, 1.14, .34, STONE[0], { x, y: .2, z: b, r: .03, lite: 1 }); k.box(.44, .09, .44, STONE[2], { x, y: 1.34, z: b, r: .025, lite: 1 });
    k.group({ x, y: 1.43, z: b }, () => { k.box(.18, .03, .18, IRON, { lite: 1 }); k.brick(.13, .2, .13, LIT, { y: .03, glow: 1, vary: 0, shade: 0 }); for (const u of [-1, 1]) for (const v of [-1, 1]) k.brick(.018, .2, .018, IRON, { x: u * .072, y: .03, z: v * .072 }); k.cone(.14, .11, IRON, { y: .23, seg: 4, ry: Math.PI / 4 }); k.ball(.02, IRON, { y: .35, seg: 6, rows: 4 }); });
  }
  // the arch over the steps, two bars with rings between, and a lantern hung from its crown
  const bow = (r, y0) => Array.from({ length: 15 }, (_, i) => { const u = i / 14 * 2 - 1; return [u * (a - .02), y0 + r * Math.sqrt(Math.max(0, 1 - u * u * .98)), b]; }), P = bow(.72, 1.43), Q = bow(.56, 1.43); k.tube(P, .022, IRON, { seg: 6 }); k.tube(Q, .016, IRON, { seg: 6 });
  for (let i = 2; i < 13; i++) { const x = (P[i][0] + Q[i][0]) / 2, y = (P[i][1] + Q[i][1]) / 2; k.geo(new THREE.TorusGeometry(.052, .009, 4, 12), IRON, { x, y, z: b, shade: 0 }); }
  k.tube([[0, 1.99, b], [0, 1.86, b]], .008, IRON, { seg: 5 }); k.cone(.12, .09, IRON, { y: 1.78, z: b, seg: 6 }); k.cyl(.075, .055, .16, LIT, { y: 1.62, z: b, seg: 6, glow: 1, vary: 0, shade: 0 }); k.cyl(.03, .06, .03, IRON, { y: 1.59, z: b, seg: 6 });
  k.box(a * 2 - .36, .05, .24, STONE[2], { z: b, r: .02, lite: 1 });   // the first step, worn
  for (const x of [-1, 1]) k.tube([[x * (a - .24), .74, b - .1], [x * (a - .24), .5, b - .8], [x * (a - .24), .1, -b + .5]], .02, '#8d6a33', { seg: 6 });
});
const more = V.PARTS['grand-stair']; V.PARTS['grand-stair'] = (o) => { const m = V.deep('steps', 1.86, 1.22, [[-1.86, -1.22], [1.86, -1.22], [1.86, 1.1], [-1.86, 1.1]]), g = new THREE.Group(); m.rotation.x = -Math.PI / 2; g.add(m); return (more ? more(o) : []).concat([{ mesh: g, at: [0, .03, 0], name: 'dark' }]); };
}
