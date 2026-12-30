/* ============================================================
   WHAT LIES ABOUT, the picture (what lies where, who has taken it, and when the sea covers it: gardenTideLying, src/app/94-garden-tide-3comb.js). Shells, sea glass
   and driftwood on the sand, the storm's chest, a bottle, what one of the folk has lost, and the tide card on a post by the shore. The shells are the museum's own
   (V.shoreLooks, 68-museum.js), laid flat; the same small thing is what you hold up when you have picked it (V.thing 'shore' and 'lost').
   Only what is near is drawn, one small mesh each, and the list is asked for twice a second. A thing that is there to take glints every few seconds by the garden's clock.
   ============================================================ */
{
const PL = V.gamekit, PI = Math.PI, CR = '#f4ecd8', DK = '#33302f', WD = '#a5743f', BR = '#d3a640', ST = '#aab3ba';
const ring = (k, r, w, c, o) => k.turn([[r - w, -w], [r + w, -w], [r + w, w], [r - w, w]], c, Object.assign({ seg: 18 }, o));
const MORE = {
  chest: (k, a) => k.group({ rz: .05, y: -.05 }, () => {
    k.box(.8, .34, .48, a.c, { r: .012 }); const L = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * PI; L.push([Math.cos(q) * .25, Math.sin(q) * .17]); } k.slab(L, .8, a.c, { ry: PI / 2, y: .35, bevel: .008 });
    for (const x of [-.3, 0, .3]) { k.box(.055, .35, .5, a.c2, { x, r: .004 }); k.tube(L.map(([z, y]) => [x, .35 + y * 1.03, z * 1.03]), .02, a.c2, { seg: 5 }); }
    k.box(.12, .13, .03, BR, { y: .27, z: .245, r: .008 }); k.ball(.018, DK, { y: .325, z: .278, sz: .4, seg: 6, rows: 4 }); for (const s of [-1, 1]) k.tube([[s * .41, .26, -.09], [s * .47, .2, -.05], [s * .47, .2, .05], [s * .41, .26, .09]], .014, '#c8a870', { seg: 5 });
    k.tube([[-.42, .02, .2], [-.2, .06, .27], [.02, .02, .3], [.2, .03, .34]], [.02, .03, .024, .008], '#56682f', { seg: 5 }); k.lump(.07, '#667a3a', { x: -.18, y: .5, z: .05, sy: .3, det: 1 }); }),
  bottle: (k, a) => k.group({ rz: 1.36, x: .17, y: .075, ry: .3 }, () => {
    k.turn([[0, 0], [.07, 0], [.082, .015], [.082, .2], [.036, .27], [.032, .34], [.043, .345], [.043, .37], [0, .37]], a.c, { seg: 14, glow: .22, top: '#d6efe6' }); k.cyl(.03, .034, .06, '#9a7a52', { y: .36, seg: 9 });
    k.cyl(.036, .036, .15, a.c2, { x: .056, y: .04, seg: 9, glow: .1 }); k.turn([[.034, -.012], [.042, 0], [.034, .012]], '#a3302a', { x: .056, y: .115, seg: 9 }); }),
};
/* what the folk lose, and the small tagged things nobody has claimed */
const wood = (k, a, b, r, c) => k.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .008, (a[2] + b[2]) / 2], b], r, c || WD, { seg: 6 });
const LOST = {
  spectacles: k => { for (const s of [-1, 1]) { ring(k, .07, .007, DK, { x: s * .09, y: .08, rx: PI / 2 }); k.cyl(.065, .065, .006, '#d4ebf0', { x: s * .09, y: .08, rx: PI / 2, seg: 16, glow: .25 }); k.tube([[s * .16, .09, 0], [s * .165, .09, -.1], [s * .15, .05, -.19]], .007, DK, { seg: 5 }); } k.tube([[-.022, .09, 0], [0, .105, .004], [.022, .09, 0]], .007, DK, { seg: 5 }); },
  trowel: k => { wood(k, [-.24, .05, 0], [-.05, .05, 0], .026); k.tube([[-.05, .05, 0], [0, .075, 0], [.04, .045, 0]], .011, ST, { seg: 6 }); k.slab([[0, -.055], [.12, -.06], [.21, 0], [.12, .06], [0, .055]], .014, ST, { x: .03, y: .045, rx: -PI / 2, bevel: .004 }); },
  pencil: k => k.group({ y: .025, rz: PI / 2, x: .16 }, () => { k.cyl(.022, .022, .26, '#e4bd38', { y: .05, seg: 6 }); k.cone(.022, .06, '#e8c8a0', { y: .05, rx: PI, seg: 6 }); k.cone(.008, .022, DK, { y: .012, rx: PI, seg: 5 }); k.cyl(.023, .023, .03, ST, { y: .3, seg: 8 }); k.cyl(.021, .019, .035, '#e58a98', { y: .33, seg: 8 }); }),
  'map-case': k => k.group({ y: .06, rz: PI / 2, x: .24 }, () => { k.cyl(.055, .055, .46, '#8a5a34', { seg: 14 }); for (const y of [.0, .4]) k.cyl(.061, .061, .06, BR, { y, seg: 14 }); k.tube([[.05, .06, 0], [.11, .16, .06], [.11, .3, .05], [.05, .4, 0]], .009, '#5a3a20', { seg: 5 }); }),
  scarf: k => { for (let i = 0; i < 3; i++) k.tube(Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [-.26 + u * .5, .035 + i * .03 + Math.sin(u * 7 + i) * .012, Math.sin(u * 5.4 + i * 1.1) * .1 + (i - 1) * .04]; }), .032, i % 2 ? '#e0644e' : '#cf4634', { seg: 7 }); for (const z of [-.03, .01, .05]) k.tube([[.24, .04, z - .07], [.31, .015, z - .08]], .008, CR, { seg: 4 }); },
  float: k => k.group({ rz: 1.1, y: .07 }, () => { k.ball(.062, CR, { y: .02, sy: 1.5, seg: 12, rows: 9 }); k.ball(.0635, '#d2402f', { y: .055, sy: 1.0, seg: 12, rows: 9 }); k.tube([[0, .1, 0], [0, .24, 0]], .008, DK, { seg: 5 }); k.tube([[0, -.06, 0], [0, -.13, 0]], .007, DK, { seg: 5 }); }),
  thimble: k => { k.turn([[.075, 0], [.082, .012], [.075, .024], [.056, .13], [.03, .152], [0, .156]], '#c4cacf', { seg: 14 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const q = i / 9 * PI * 2 + r * .3, w = .073 - r * .006; k.ball(.006, '#727a82', { x: Math.cos(q) * w, y: .05 + r * .028, z: Math.sin(q) * w, seg: 4, rows: 3 }); } },
  ladle: k => { wood(k, [-.3, .07, 0], [.04, .06, 0], .017, '#9a6a3a'); k.turn([[0, 0], [.07, .02], [.09, .075], [.078, .075], [.06, .032], [0, .018]], '#a87a4a', { x: .12, seg: 14 }); },
  quill: k => k.group({ y: .03, rz: .12 }, () => { k.tube([[-.24, .0, 0], [0, .025, .01], [.22, .06, .04]], [.007, .008, .003], '#efe6d2', { seg: 5 }); k.slab([[-.1, 0], [-.02, .05], [.12, .07], [.25, .02], [.12, -.045], [-.03, -.035]], .006, '#ddd0b4', { rx: -1.35, y: .02, bevel: .001 }); k.cone(.007, .035, DK, { x: -.24, rz: PI / 2, seg: 5 }); }),
  chart: k => { k.slab([[-.2, -.13], [.2, -.13], [.2, .13], [-.2, .13]], .012, '#2a3a5a', { rx: -PI / 2, y: .012, bevel: .003 }); k.cyl(.022, .022, .27, '#33466c', { x: .2, y: .03, z: .135, rx: -PI / 2, seg: 9 }); for (const [x, z, r] of [[-.12, -.05, .013], [-.03, -.08, .01], [.05, -.01, .014], [.11, .06, .01], [-.09, .06, .01]]) k.ball(r, '#f6e8a6', { x, y: .027, z, sy: .4, seg: 6, rows: 4, glow: .5 }); },
  'honey-spoon': k => { wood(k, [-.24, .05, 0], [.04, .055, 0], .013); for (let i = 0; i < 5; i++) k.ball(.05 - Math.abs(i - 2) * .008, i % 2 ? '#9a6a24' : '#dca93a', { x: .06 + i * .027, y: .055, sx: .34, seg: 11, rows: 8 }); },
  'bee-brush': k => { k.box(.24, .04, .05, WD, { x: -.13, y: .01, r: .012 }); k.box(.18, .045, .055, '#8a5c32', { x: .08, y: .01, r: .01 }); for (let i = 0; i < 9; i++) k.tube([[0 + i * .02, .03, .025], [.003 + i * .02, .025, .1 + i % 2 * .012]], .009, i % 2 ? '#ead9a8' : '#d8c48c', { seg: 4 }); },
  'odd-spoon': k => { wood(k, [-.22, .05, 0], [.06, .04, 0], .015, '#b08a5a'); k.lump(.07, '#c8a070', { x: .12, y: .035, sx: 1.2, sy: .34, sz: .8, det: 2, lump: 0 }); },
  'odd-mitten': k => k.group({ rx: -1.35, y: .035 }, () => { k.lump(.1, '#5a8ac8', { y: .06, sx: .8, sy: 1.15, sz: .4, det: 2, lump: .04 }); k.lump(.045, '#5a8ac8', { x: .09, y: .03, sy: 1.3, sz: .6, det: 1, rz: -.5 }); k.box(.15, .055, .075, CR, { y: -.1, z: 0, r: .015 }); }),
  'odd-button': k => k.group({ rx: -1.2, y: .035 }, () => { k.turn([[0, 0], [.075, 0], [.095, .01], [.097, .024], [.085, .028], [.072, .015], [0, .015]], BR, { rx: PI / 2, seg: 18 }); for (const x of [-.022, .022]) for (const y of [-.022, .022]) k.ball(.011, '#6a4818', { x, y, z: .016, sz: .4, seg: 5, rows: 3 }); }),
  'odd-ribbon': k => { for (const s of [-1, 1]) { k.tube([[0, .04, 0], [s * .09, .1, -.03], [s * .15, .05, 0], [s * .09, .025, .03], [0, .04, 0]], .017, '#e2718f', { seg: 5 }); k.tube([[0, .035, .01], [s * .05, .02, .09], [s * .09, .012, .15]], .014, '#cf5c7c', { seg: 5 }); } k.ball(.03, '#c04e70', { y: .045, seg: 8, rows: 6 }); },
  'odd-rubber': k => { k.box(.2, .06, .095, '#e6a0a8', { r: .014 }); k.box(.09, .064, .099, '#5f7fae', { x: .055, r: .004 }); },
  'odd-cup': k => { k.turn([[0, 0], [.1, .004], [.12, .02], [.1, .02], [0, .012]], CR, { seg: 16 }); k.turn([[0, .016], [.035, .016], [.066, .06], [.074, .11], [.066, .11], [.055, .06], [0, .03]], CR, { seg: 16 }); ring(k, .07, .004, '#5a7ab0', { y: .088 }); k.tube([[.07, .095, 0], [.112, .09, 0], [.105, .05, 0], [.06, .045, 0]], .008, CR, { seg: 5 }); },
  'odd-glove': k => k.group({ rx: -1.35, y: .03 }, () => { k.lump(.085, '#a9ba68', { sx: .85, sz: .38, det: 2, lump: .04 }); for (let i = 0; i < 4; i++) k.tube([[-.05 + i * .034, .05, 0], [-.066 + i * .044, .15 - Math.abs(i - 1.4) * .02, .006]], .019, '#b8c87a', { seg: 6 }); k.tube([[.06, .0, 0], [.13, .055, .01]], .02, '#b8c87a', { seg: 6 }); k.box(.14, .05, .06, '#8a5a9a', { y: -.12, r: .012 }); }),
  'odd-bell': k => { k.turn([[.085, 0], [.09, .01], [.064, .05], [.052, .12], [.03, .15], [0, .155]], BR, { seg: 15 }); k.ball(.02, '#7a5a20', { y: .008, seg: 7, rows: 5 }); ring(k, .02, .005, '#a87c2a', { y: .178, rx: PI / 2 }); },
  'odd-boat': k => { k.slab([[-.17, .09], [.19, .09], [.12, 0], [-.12, 0]], .09, '#c4553a', { bevel: .012 }); k.tube([[0, .08, 0], [0, .34, 0]], .009, WD, { seg: 5 }); k.slab([[.016, .12], [.15, .12], [.016, .32]], .006, CR, { bevel: 0 }); k.slab([[-.016, .13], [-.1, .13], [-.016, .27]], .006, '#e6d8b8', { bevel: 0 }); },
  'odd-nib': k => { k.slab([[-.13, 0], [-.02, .032], [.09, .02], [.09, -.02], [-.02, -.032]], .01, BR, { rx: -PI / 2, y: .012, bevel: .003 }); k.ball(.01, DK, { x: -.01, y: .026, seg: 6, rows: 4 }); wood(k, [.08, .02, 0], [.22, .035, 0], .016, '#7a3040'); },
};
/** The tide card: today's water, on a board the size of a book, at the height of your eyes. */
const card = k => { k.box(.34, .27, .03, '#7a5a3a', { y: 1.16, z: .1, r: .01 }); k.box(.29, .22, .012, CR, { y: 1.185, z: .118, r: .004 }); k.tube(Array.from({ length: 17 }, (_, i) => [-.12 + i * .015, 1.29 + Math.sin(i * .78) * .045, .131]), .009, '#3f7fa0', { seg: 5 }); k.brick(.25, .006, .004, '#9a8a6a', { y: 1.215, z: .129 }); k.ball(.014, '#c8432f', { x: .045, y: 1.325, z: .134, sz: .5, seg: 6, rows: 4 }); };
/* shells and glass stand up on the museum's shelf: here they lie back on the sand */
const FLAT = new Set('fan scallop oval oyster mussel slipper dollar cuttle purse slate glass'.split(' ')), look = (id) => { const d = gardenTideFindDef(id); return d ? d.look : null; };
const maker = (kind, id) => { if (kind === 'card') return card; if (kind === 'lost') return LOST[id] || null; const a = look(id), f = a && (MORE[a.s] || V.shoreLooks && V.shoreLooks[a.s]); return f ? (k) => f(k, a) : null; };
const model = (kind, id) => { const f = maker(kind, id); return f ? PL.prop(kind + '-' + id, f) : null; };
{ const was = V.thing; V.thing = (kind, id, svg) => { const q = kind === 'sh' ? 'shore' : kind; if (q === 'shore' || q === 'lost') { let m = null; try { m = model(q, id); } catch (e) { m = null; } if (m) { const g = new THREE.Group(); g.add(m); return g; } } return was(kind, id, svg); }; }

const ON = new Map(), FAR = 34; let wait = 0;
function lying() {
  const f = U.uFocus.value, seen = new Set(), now = gardenTideNow().now / 3400;
  for (const q of gardenTideLying()) {
    const d = Math.hypot(q.x - f.x, q.y * ZS - f.z); if (d > FAR) continue; let r = ON.get(q.key);
    if (!r) {
      const m = model(q.look, q.id); if (!m) continue; const g = new THREE.Group(), big = q.id === 'storm-chest', a = q.look === 'shore' ? look(q.id) : null; m.castShadow = big; m.receiveShadow = true; g.add(m); if (a && FLAT.has(a.s)) m.rotation.x = -.75;
      g.position.set(q.x, V.stand(q.x, q.y, 0) - (q.look === 'card' ? 0 : .012), q.y * ZS); if (q.look !== 'card') { g.rotation.y = gardenHash('lies' + q.key) % 628 / 100 - PI; g.scale.setScalar(big ? 1 : q.look === 'lost' ? .8 : .62); if (big) g.rotation.y *= .15; } S.actors.add(g); ON.set(q.key, r = { g, n: Math.floor(now + q.ph) });
    }
    seen.add(q.key); const n = Math.floor(now + q.ph); if (n !== r.n) { r.n = n; if (d < 16 && q.look !== 'card' && !V.verbs.calm()) V.fx('glint', { x: q.x, y: r.g.position.y + .12, z: q.y * ZS, n: 3, w: .14, up: .12 }); }
  }
  for (const [k, r] of ON) if (!seen.has(k)) { S.actors.remove(r.g); ON.delete(k); }
}
PL.each((dt) => { if ((wait -= dt) > 0 || typeof gardenTideLying !== 'function') return; wait = .5; if (typeof gardenLayer === 'function' && gardenLayer() === 1) return; lying(); });
}
