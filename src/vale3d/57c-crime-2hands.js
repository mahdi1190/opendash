/* ============================================================
   THE CITY AFTER DARK, what people hold. A pose of these stories may bring its thing with it: the march its torches, Piers Loach his brush and his
   clock, Amma her pan. V.crimeHold(people) is asked every frame of a scene in one of the crime sets (57c-crime-1sets.js) and gives each actor
   the thing of the pose they are in, once, and takes it away again with the pose.
   ============================================================ */
{
const pose = V.pose, sin = Math.sin;
pose('scrub', { ex: 'effort', set: { R: [-.06, .42, .3], eR: -.35, gR: 1, L: [.15, .1, .1], tx: .1 }, f(A, t) { const q = t * 7; A.aRz = (A.aRz || 0) + sin(q) * .16; A.ty = sin(q) * .07; A.bob = Math.abs(sin(q)) * .008; } });
pose('onwall', { still: 1, ex: 'calm', set: { hipRy: Math.PI, R: [-.27, .5, .3], L: [.27, .5, .3], eR: -.2, eL: .2, tx: .16, lLz: .2, lRz: -.2 }, f(A, t) { A.hx = .12; A.hy = sin(t * .35) * .5; } });
pose('holdbox', { ex: 'calm', set: { R: [-.13, .14, .21], L: [.13, .14, .21], eR: -.25, eL: .25, gR: 1, gL: 1, hx: .18 }, f(A, t) { A.hy = sin(t * .5) * .12; } });
pose('holdclock', { on: 'holdbox', ex: 'calm', set: { hx: .34, hz: .14 }, f() { } });
const mk = (n, fn) => { const k = new Kit('crime-hold-' + n); fn(k); return k; }, KITS = {
  torch: (k) => { k.tube([[0, .12, 0], [0, -.1, .01], [0, -.34, .03]], [.013, .015, .017], '#6a4a2c', { seg: 7 }); k.cyl(.036, .03, .09, '#241a14', { y: -.42, z: .035, seg: 9 }); },
  scrub: (k) => { k.box(.052, .03, .13, '#9a6a3c', { y: -.075, z: .02, r: .01 }); k.box(.046, .03, .12, '#e2d6b4', { y: -.105, z: .02, r: .004 }); },
  holdclock: (k) => { k.box(.23, .3, .12, '#6a3f24', { y: -.15, r: .02 }); k.box(.27, .03, .15, '#4f2d18', { y: .15, r: .01 }); k.box(.27, .03, .15, '#4f2d18', { y: -.17, r: .01 }); k.cyl(.085, .085, .012, '#f2ead4', { z: .062, y: .02, rx: Math.PI / 2, seg: 22 }); k.box(.008, .06, .006, '#1d1a18', { y: .02, z: .078, r: 0 }); k.box(.045, .008, .006, '#1d1a18', { x: .02, y: .016, z: .078, r: 0 }); },
  holdbox: (k) => { k.cyl(.15, .13, .13, '#5f6f7a', { y: -.07, seg: 20 }); k.cyl(.158, .158, .018, '#76868f', { y: .06, seg: 20 }); k.ball(.02, '#2c2b2c', { y: .092, seg: 8, rows: 6 }); for (const s of [-1, 1]) k.box(.05, .018, .07, '#2c2b2c', { x: s * .17, y: .0, r: .006 }); },
}, BODY = { holdclock: [0, .1, .25], holdbox: [0, .08, .25] }, GEO = {}, FL = [];
function thing(n) {
  const m = V.mesh(GEO[n] || (GEO[n] = mk(n, KITS[n])), V.crimeMat());
  if (n === 'torch') { for (const [r, h, c] of [[.05, .26, '#ff7a24'], [.032, .19, '#ffc04e'], [.016, .11, '#fff0b8']]) { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .82, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); f.rotation.x = Math.PI; f.position.set(0, -.44 - h / 2, .036); f.userData.h = h; m.add(f); FL.push(f); } }
  if (!BODY[n]) return m; const g = new THREE.Group(); g.userData.worn = [{ j: 'torso', m, p: BODY[n] }]; return g;
}
V.crimeHold = (people, t) => {
  let grave = false; try { grave = !!(_usp.R && _usp.R.sc.heavy); } catch (e) { grave = false; }   // (nobody has a good stretch while a door burns)
  for (const a of people) { if (grave && a && a.stood > 3.9) a.stood = 3.9; if (!a || !a.hold || !a.s || a === V.live.me) continue; const n = KITS[a.s.pose] ? a.s.pose : ''; if ((a._crHold || '') === n) continue; try { a.hold('R', n ? (a._crThing = a._crThing || {})[n] || (a._crThing[n] = thing(n)) : null); } catch (e) { /* empty-handed, then */ } a._crHold = n; }
  FL.forEach((f, i) => { const k = .86 + .16 * sin(t * (11 + i % 3) + i * 1.7) + .06 * sin(t * 23 + i); f.scale.set(1, k, 1); f.position.y = -.44 - f.userData.h * k / 2; });
};
}
