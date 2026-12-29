/* ============================================================
   SANDCASTLES, the picture (the building, the tide and what friends are told: src/app/94-garden-tide-7castle.js). A keep on a mound, up to nine pieces round it
   (towers, walls, towers with a shell for a window), a moat that fills as the water comes near, a flag. All from the castle's own look, so every page draws the same.
   One mesh a castle, made when its look changes (kept by its look); nothing is asked again within a third of a second.
   ============================================================ */
{
const PL = V.gamekit, SA = '#cdb27e', TOP = '#dbc594', WET = '#a88e5e', HALF = Math.PI * 2, BIG = .84;
/* where the nine pieces stand, to the side and towards you: the corners, the back, the two sides, and either side of the gate */
const AT = [[-.31, -.25], [.31, -.25], [0, -.33], [-.36, .02], [.36, .02], [-.31, .29], [.31, .29], [-.14, .35], [.14, .35]], RUN = [0, 0, .3, .24, .24, 0, 0, .17, .17];
const tower = (k, x, z, r, h, y, n) => { k.turn([[0, 0], [r * 1.16, 0], [r, h * .88], [r * 1.12, h * .92], [r * 1.12, h], [0, h]], SA, { x, z, y, seg: 12, top: TOP }); for (let i = 0; i < n; i++) { const a = i / n * HALF; k.box(r * .44, r * .36, r * .32, TOP, { x: x + Math.cos(a) * r * .94, z: z + Math.sin(a) * r * .94, y: y + h - .005, ry: Math.PI / 2 - a, lite: 1 }); } };
function build(k, L) {
  k.lump(.5, SA, { det: 2, sy: .13, y: .005, lump: .14 }); k.lump(.25, SA, { det: 2, sy: .5, y: .03, lump: .08 }); tower(k, 0, 0, .15, .34, .12, 7); k.slab([[-.045, 0], [.045, 0], [.045, .07], [0, .11], [-.045, .07]], .02, '#6b5636', { z: .158, y: .15, bevel: 0 });
  for (let i = 0; i < 9; i++) { const v = L >> 2 * i & 3, [x, z] = AT[i]; if (!v) continue;
    if (v === 2) { const side = i === 3 || i === 4, corner = !RUN[i], w = RUN[i] || .22, ry = side ? Math.PI / 2 : corner ? (x * z > 0 ? 1 : -1) * Math.PI / 4 : 0; k.group({ x, z, y: .02, ry }, () => { k.box(w, .15, .085, SA, { y: .005, r: .018 }); for (let j = 0; j < 3; j++) k.box(w * .2, .04, .08, TOP, { x: (j - 1) * w * .36, y: .15, r: .008, lite: 1 }); }); continue; }
    tower(k, x, z, .082, .23 + i % 3 * .025, .02, 6); if (v === 3) k.ball(.04, '#e6b9a6', { x, y: .15, z: z + .085, sz: .45, seg: 9, rows: 6 }); }
  if (L >> 18 & 1) { k.turn([[.66, 0], [.72, .05], [.8, .04], [.88, 0]], TOP, { seg: 30 }); k.turn([[.55, .004], [.55, .012], [.67, .012], [.67, .004]], WET, { seg: 30 }); }
  if (L >> 19 & 1) { k.tube([[0, .44, 0], [.004, .66, 0], [.012, .84, 0]], .009, '#6a4c34', { seg: 5 }); k.slab([[0, 0], [.2, .06], [0, .13]], .008, '#b8412f', { x: .012, y: .7, bevel: 0 }); }
}
const water = () => PL.prop('sandmoat', k => k.turn([[.55, .014], [.55, .022], [.67, .022], [.67, .014]], '#7fc0c6', { seg: 30 })), ON = new Map(); let wait = 0;
function castles() {
  const f = U.uFocus.value, seen = new Set(), T = gardenTideNow(); for (const c of gardenTideCastles()) {
    if (Math.hypot(c.x - f.x, c.y * ZS - f.z) > 60) continue; seen.add(c.uid); let r = ON.get(c.uid);
    if (!r || r.look !== c.look || r.x !== c.x || r.y !== c.y) { const had = r; if (r) S.actors.remove(r.g); r = { look: c.look, x: c.x, y: c.y, up: had || castles.first ? 1 : 0, g: new THREE.Group() }; const m = PL.prop('sand' + c.look.toString(36), k => build(k, c.look)); m.castShadow = m.receiveShadow = true; r.g.add(m); r.g.position.set(c.x, V.stand(c.x, c.y, 0), c.y * ZS); r.g.rotation.y = (gardenHash('castle' + c.uid) % 40 - 20) / 100; if (c.look >> 18 & 1) { r.w = water(); r.g.add(r.w); } r.g.scale.setScalar(BIG * (r.up ? 1 : .35)); S.actors.add(r.g); ON.set(c.uid, r); if (!castles.first) V.fx('dust', { x: c.x, y: r.g.position.y + .12, z: c.y * ZS, n: 6, up: .3, out: .4 }); }
    if (r.w) r.w.visible = gardenTideH(c.x, c.y) - T.line < 14;   /* (the moat fills first) */
  }
  for (const [k, r] of ON) if (!seen.has(k)) { S.actors.remove(r.g); ON.delete(k); if (Math.hypot(r.x - f.x, r.y * ZS - f.z) < 58) V.fx('splash', { x: r.x, y: r.g.position.y + .1, z: r.y * ZS, n: 18 }); } castles.first = false;
}
castles.first = true;   // (those that stood there when you came make no dust)
PL.each((dt) => { if (typeof gardenTideCastles !== 'function') return; for (const r of ON.values()) if (r.up < 1) { r.up = Math.min(1, r.up + dt * 3); r.g.scale.setScalar(BIG * (.35 + .65 * r.up * (2 - r.up))); } if ((wait -= dt) > 0) return; wait = .33; if (typeof gardenLayer === 'function' && gardenLayer() === 1) return; castles(); });
}
