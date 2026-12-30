/* ============================================================
   THE GOOSE THAT BRINGS YOUR DAY'S PARCEL (team GROW, Fleetwater 4.0; the rules: src/app/94-garden-grow-g1work.js), and the growing rain it may bring.
   ============================================================ */
{
const { sin, cos, PI } = Math; let bird = null, load = null, hat = null, size = 1;
/** She goes: what she carried and wore comes off first (her body is laid by and given to the next goose, who had a parcel and a cap out of nowhere). */
const away = () => { if (load) load.removeFromParent(); if (hat) hat.removeFromParent(); if (bird) bird.remove(); bird = load = hat = null; };
const parcel = () => { const k = new Kit('gooseload'); k.box(.17, .12, .13, '#b98a55', { r: .01 }); k.brick(.174, .124, .016, '#a3302a', { y: -.001 }); k.brick(.016, .124, .134, '#a3302a', { y: -.001 }); for (const s of [-1, 1]) k.ball(.022, '#a3302a', { x: s * .024, y: .132, sy: .55, rz: s * .5, seg: 8, rows: 5 }); k.brick(.05, .034, .004, '#f4ecd8', { x: .04, y: .05, z: .067 }); k.tube([[-.075, .06, .02], [-.06, -.05, .09], [0, -.09, .1], [.06, -.05, .09], [.075, .06, .02]], .006, '#7a5a3a', { seg: 4 }); return V.mesh(k, mats.actor); };
const cap = () => { const k = new Kit('goosecap'); k.turn([[0, .03], [.036, .026], [.044, .004], [.044, 0], [0, 0]], '#2f4a63', { seg: 14 }); k.group({ z: .036, rx: .25 }, () => k.slab([[-.03, 0], [.03, 0], [.02, .028], [-.02, .028]], .005, '#22303c', { rx: PI / 2 })); k.ball(.007, '#d9b04a', { y: .016, z: .045, seg: 6, rows: 4 }); return V.mesh(k, mats.actor); };
const drops = []; let rain = 0;
V.GROWDO = V.GROWDO || {}; Object.assign(V.GROWDO, {
  gooseparcel: (c) => { c.pose('kneel', 1); return bird ? [V.fly(parcel(), [c.x, c.g + .32, c.z], () => c.hand('R'), { at: .25, d: .35, arc: .1, s1: .9 })] : []; },
  gooselook: (c) => { c.pose('kneel', 1); return []; },
  growrain: (c) => { rain = 5.5; drops.x = c.x; drops.z = c.z; return []; },
});
V.parts.push({ name: 'goose', build() { away(); },
  frame(dt, t) {
    if (typeof gardenGooseFrame !== 'function' || !V.playing) return; let G = null; try { G = V.underground ? null : gardenGooseFrame(dt); } catch (e) { if (!V.gooseErr) { V.gooseErr = 1; console.error('[garden goose]', e); } }
    if (!G) { if (bird) away(); } else {
      if (!bird) { bird = new V.Pet({ species: 'goose', a: '#e9e4d8', b: '#f7f3ea', c: '#b9b0a0', keep: 1 }); size = bird.root.scale.x * 1.12; load = parcel(); bird.root.add(load); const h = bird.J.head; if (h) { const q = hat = cap(); q.position.set(0, .1, -.004); q.scale.setScalar(1.75); q.rotation.z = .1; h.add(q); } }
      const k = Math.min(G.k, G.fade == null ? 1 : Math.max(.01, G.fade)); bird.root.scale.setScalar(size * k); load.visible = !!G.parcel; load.position.set(0, .3 + sin(t * 9) * .004 * (G.sp ? 1 : 0), -.02); const cry = performance.now() - (G.cry || 0) < 700; bird.set({ x: G.x, y: G.y, yaw: G.yaw, speed: G.sp, pose: 'idle', look: 0, lift: 0, ground: V.stand(G.x, G.y) }); bird.frame(dt, t); if (cry && bird.J.neck) bird.J.neck.rotation.x -= .25; }
    if (rain > 0) { rain -= dt; const ms = V.calm && V.calm() ? 0 : 1; for (let i = 0; i < 11 * ms; i++) { const a = Math.random() * PI * 2, r = .8 + Math.sqrt(Math.random()) * 6, x = drops.x + cos(a) * r, z = drops.z + sin(a) * r, y = V.height(x, z / ZS); V.fx('drop', { x, y: y + 3.2, z, n: 2, w: .5, up: -5, out: .02, size: .011, c: ['#bcd6e6', '#e4f1f7'] }); if (i < 2) V.fx('splash', { x, y: y + .03, z, n: 2, w: .1, up: .5, size: .014, c: ['#d4e6f0'] }); } }
  } });
}
