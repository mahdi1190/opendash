/* ============================================================
   THE PEOPLE OF THE CITY, IN THE ROUND. Their bodies from the residents' tables (look: {person: {...}} an avatar, {animal, coat, ...} one of the beasts).
     V.resident(look, seed)     a full body (Actor), the same one for the same look and seed
     POSES of the city          chair (and chairread, chairwrite, chairdrink, chaireat, nod), counter, stir, sweep, load, letter
   ============================================================ */
{
const POSES = V.POSES, sin = Math.sin, cos = Math.cos, pos = (x) => Math.max(0, x), pose = (id, o) => V.pose0(id, o), reach = V.reach;
// (76-verbs.js gives V.pose another meaning for bodies in the world; this is the maker of poses, kept from 40-people.js)
V.pose0 = V.pose0 || function (id, o) { const BK = { L: 1, R: 1, eL: 1, eR: 1 }; POSES[id] = Object.assign({}, o, { f(A, t, a, s) { if (o.on) POSES[o.on].f(A, t, a, s); const q = o.set || {}; for (const n in q) if (!BK[n]) A[n] = q[n]; if (q.L) reach(A, a, 'L', q.L, q.eL); if (q.R) reach(A, a, 'R', q.R, q.eR); if (o.f) o.f(A, t, a, s); } }); };
/* on a chair as high as a chair is: thighs down a little, both feet on the floor */
const CH = { lLx: -1.12, lRx: -1.18, sL: .98, sR: 1.06, lLz: .1, lRz: -.1, tx: -.02 };
pose('abed', { on: 'lie', still: 1, ex: 'shut', set: { R: [-.07, .3, .1], L: [.08, .24, .1], eR: -1.1, eL: 1.1, lLz: .05, lRz: -.05, kL: .06, kR: .14, hz: .18 }, f(A, t) { A.tx = sin(t * 1.0) * .02; A.hy = .5; A.eye = 0; } });
pose('chair', { still: 1, ex: 'calm', set: Object.assign({ R: [-.07, .09, .2], L: [.08, .08, .21], eR: -.3, eL: .3 }, CH), f(A, t, a) { A.tx += sin(t * 1.4) * .012; A.hy += sin(t * .31 + a.seed) * .32; A.hx += .05 + sin(t * .23 + a.seed) * .06; } });
pose('chairread', { still: 1, ex: 'calm', set: Object.assign({ R: [-.07, .2, .2], L: [.07, .2, .2], eR: -.35, eL: .35, vR: .25, vL: -.25, hx: .4 }, CH), f(A, t) { A.tx += .05 + sin(t * 1.3) * .012; A.hy = sin(t * .9) * .1; const p = pos(sin(t * .43) - .96) * 20; A.fR -= p * .4; } });
pose('chairwrite', { still: 1, ex: 'calm', set: Object.assign({ L: [.12, .2, .22], eL: .5, hx: .36 }, CH), f(A, t, a) { const l = (t * .21) % 1, up = sin(t * .37) > .82 ? 1 : 0; A.tx = .2 - up * .16; reach(A, a, 'R', up ? [-.12, .36, .2] : [-.12 + l * .12 + sin(t * 9) * .006, .2 + sin(t * 13) * .004, .27], -.4); A.hy = up ? .45 : -.1 + l * .12; A.hx -= up * .34; } });
pose('chairdrink', { still: 1, ex: 'calm', set: Object.assign({ L: [.1, .16, .24], eL: .4 }, CH), f(A, t, a) { const c = (t * .11 + a.seed) % 1, k = c < .1 ? c * 10 : c < .2 ? 1 : c < .3 ? 1 - (c - .2) * 10 : 0, q = k * k * (3 - 2 * k); reach(A, a, 'R', [-.09 + q * .05, .22 + q * .22, .24 - q * .1], -.2 - q * .35); A.hx = .08 - q * .3; A.hy = (1 - q) * sin(t * .4 + a.seed) * .45; } });
pose('chaireat', { still: 1, ex: 'calm', set: Object.assign({ L: [.09, .2, .23], eL: .45 }, CH), f(A, t, a) { const q = .5 - .5 * cos(t * 2.2); A.tx = .12; reach(A, a, 'R', [-.07 + q * .025, .2 + q * .2, .22 - q * .08], -.25 - q * .3); A.hx = .26 - q * .1; A.hz = sin(t * 6) * .02 * q; } });
pose('standsip', { ex: 'calm', set: { L: [.1, .1, .1], eL: .35 }, f(A, t, a) { const c = (t * .08 + a.seed) % 1, k = c < .08 ? c * 12.5 : c < .16 ? 1 : c < .24 ? 1 - (c - .16) * 12.5 : 0, q = k * k * (3 - 2 * k); reach(A, a, 'R', [-.1 + q * .06, .24 + q * .21, .18 - q * .04], -.2 - q * .35); A.hx = .04 - q * .28; A.hy = (1 - q) * sin(t * .33 + a.seed) * .5; A.tz = sin(t * .3 + a.seed) * .04; A.lRx = -.08; A.kR = .14; } });
pose('chairmend', { still: 1, ex: 'calm', set: Object.assign({ L: [.06, .17, .22], eL: .5, hx: .36 }, CH), f(A, t, a) { const c = (t * .42 + a.seed) % 1, q = c < .5 ? c * 2 : 2 - c * 2, s = q * q * (3 - 2 * q); reach(A, a, 'R', [.0 - s * .13, .18 + s * .13, .22 + s * .02], -.35 - s * .25); A.tx += .05; A.hx -= s * .06; A.hy = .06 - s * .12; } });
pose('nod', { still: 1, ex: 'shut', set: Object.assign({ R: [-.04, .1, .18], L: [.05, .11, .18], eR: -.4, eL: .4 }, CH), f(A, t) { A.tx = .06 + sin(t * .9) * .03; A.hx = .55 + sin(t * .9) * .05; A.hz = .16; A.hy = 0; } });
pose('counter', { ex: 'calm', set: { R: [-.17, .13, .22], L: [.17, .13, .22], eR: -.55, eL: .55, tx: .13, hx: -.06, wR: -.7, wL: -.7 }, f(A, t, a) { A.hy = sin(t * .4 + a.seed) * .4; A.tz = sin(t * .3 + a.seed) * .05; A.lRx = -.2; A.sR = .4; A.kR = .35; } });
pose('stir', { ex: 'calm', set: { L: [.14, .12, .1], eL: .9, tx: .14, hx: .34 }, f(A, t, a) { const q = t * 2.6; reach(A, a, 'R', [-.05 + cos(q) * .05, .24 + sin(q * .5) * .01, .27 + sin(q) * .04], -.45); A.tz = cos(q) * .02; } });
pose('sweep', { ex: 'calm', set: { tx: .22, hx: .22 }, f(A, t, a) { const q = sin(t * 2.7), p = q > 0 ? 1 : .8; A.ty = q * .34; A.lLx = -.22 * p; A.sL = .3; A.lRx = .16; A.sR = .12; reach(A, a, 'R', [-.03 + q * .09, .36, .2], -.5); reach(A, a, 'L', [.05 + q * .13, .16, .27], .35); A.hy = -q * .2; } });
pose('load', { ex: 'effort', set: { L: [.1, .3, .2], eL: .3 }, gait(A, f) { A.tz += sin(f) * .035; A.tx += .12; }, f(A, t, a) { reach(A, a, 'R', [-.17, .5, .06], -.75); A.tx += .1; A.hz = -.16; A.hx -= .08; } });
pose('letter', { ex: 'calm', set: { R: [-.06, .3, .2], L: [.06, .28, .2], eR: -.4, eL: .4, hx: .36 }, f(A, t) { A.hy = sin(t * 1.1) * .12; } });
/** A body for a look. Animals made by V.folkSpec, people from their avatar; height and a bent back on top. */
V.resident = (look, seed, row) => { const g = V.residentSteps(look, seed, true, row); for (;;) { const q = g.next(); if (q.done) return q.value; } };
/** The same a little at a time: a generator, the body is what it returns. */
V.residentSteps = function* (look, seed, now, row) {
  if (!row && seed && typeof cityResident === 'function') try { row = cityResident(seed); } catch (e) { row = null; } const who = { id: String(seed || 'r'), age: row && row.age, sex: row && row.sex || (look && look.person && V.together ? V.together.she(look.person) ? 'f' : 'm' : '') };
  look = look || {}; let sp; try { if (look.person) sp = V.personSpec(look.person, who); else { const q = Object.assign({}, look); delete q.animal; delete q.tall; sp = Object.assign(V.folkSpec(look.animal || 'fox', q, seed || 'r'), { id: who.id }); } } catch (e) { console.warn('[vale3d] resident', e); sp = V.folkSpec('fox', {}, 'r'); }
  const a = new V.Actor(sp, !now); a.root.visible = !!now; while (a.building && !a.building.next().done) yield; a.building = null; a.root.visible = true; if (look.tall) a.root.scale.multiplyScalar(look.person ? 1.06 * look.tall : look.tall); a.bent = look.stoop || 0; return a;
};
}
