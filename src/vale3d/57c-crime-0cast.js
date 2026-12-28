/* ============================================================
   THE CITY AFTER DARK, bodies. The people of src/app/94-garden-crime-1who.js as figures (the wardrobe's own persons), the ways of standing their
   stories need, and the ones who are on the street now (crStreetList: worked out from the clock, the same for every player).
     V.folkSpec('person', _, who)   a person's body, so that the story's stage hand (86-story.js) can cast them like anybody else
     V.crimeAt(back, mark)          where on the canvas a thing of a set is, for the hands of a case
     poses: benched (sits where the room has a bench: no stool comes) dead fallen slump onside shoveat strike cuffed holdarm sing folded rail firstaid torch bangdoor hatoff carrysack notes
   Nearest bodies only, one made at a time, all of them given back when you walk away.
   ============================================================ */
{
const sin = Math.sin, pos = (x) => Math.max(0, x), pose = V.pose;
pose('dead', { still: 1, ex: 'shut', set: { air: 1, flat: 0, hipRx: -1.53, hipRz: .16, R: [-.33, .3, -.05], L: [.16, .02, .13], eR: -1.1, eL: .5, lLz: .2, lRz: -.1, lRx: -.42, sR: .85, kL: .5, kR: .6, hy: .72, hz: .12 }, f(A, t, a) { A.hipY = .08 - a.o.leg; A.eye = 0; } });
pose('fallen', { still: 1, ex: 'shut', set: { air: 1, flat: 0, hipRx: -1.5, R: [-.2, .1, .12], L: [.14, .3, .1], eR: -.5, eL: .7, lLx: -.7, sL: 1.2, lRx: -.5, sR: 1.05, lLz: .16, lRz: .12, hy: -.5 }, f(A, t, a) { A.hipY = .09 - a.o.leg; A.tx = .1 + sin(t * .9) * .012; A.eye = .12; } });
pose('benched', { on: 'sit', still: 1, ex: 'calm', set: {} });
pose('slump', { still: 1, ex: 'sad', set: { lLx: -1.52, lRx: -2.42, sL: .05, sR: 1.84, lLz: .2, lRz: -.06, air: 1, tx: .16, hx: .62, hz: .16, R: [-.2, .02, .06], L: [.2, .02, .08], kL: .3 }, f(A, t, a) { A.hipY = .075 - a.o.leg; A.tx += sin(t * .8) * .012; A.eye = .25; } });
pose('onside', { still: 1, ex: 'shut', set: { air: 1, flat: 0, hipRx: -1.53, hipRy: 1.28, R: [-.06, .04, .2], L: [.06, .4, .02], eR: -.9, eL: 1.3, lLx: -.35, sL: .5, lRx: -1.15, sR: 1.35, kL: .5, kR: .4, hz: -.1, hx: .1 }, f(A, t, a) { A.hipY = .125 - a.o.leg; A.tx = .08 + sin(t * .8) * .014; A.eye = .1; } });
pose('shoveat', { quick: 24, d: 1.6, ex: 'effort', k: [[0, { tx: .05, R: [-.1, .3, .14], L: [.1, .3, .14], lLx: 0, lRx: 0 }], [.2, { tx: -.1, R: [-.12, .33, .06], L: [.12, .33, .06] }], [.36, { tx: .34, R: [-.08, .36, .34], L: [.08, .36, .34], lLx: -.5, sL: .3, lRx: .38, sR: .3, wR: -.8, wL: -.8 }], [1, { tx: .05, R: [-.1, .3, .14], L: [.1, .3, .14], lLx: 0, sL: 0, lRx: 0, sR: 0 }]] });
pose('strike', { quick: 26, d: 1.55, ex: 'effort', k: [[0, { tx: .1, R: [-.16, .3, .12], eR: -.5, L: [.1, .16, .2], eL: .5 }], [.34, { tx: -.16, ty: -.4, R: [-.2, .66, -.02], eR: -.6, gR: 1 }], [.5, { tx: .62, ty: .3, R: [-.03, .06, .34], eR: -.2, lLx: -.55, sL: .5, lRx: .3, sR: .4 }], [.66, { tx: .56, ty: .24, R: [-.03, .08, .33] }], [1, { tx: .1, ty: 0, R: [-.16, .3, .12], lLx: 0, sL: 0, lRx: 0, sR: 0 }]] });
pose('cuffed', { ex: 'sad', set: { tx: .1, hx: .3, R: [-.05, .02, -.13], L: [.05, .02, -.13], eR: -.7, eL: .7, gL: 1, gR: 1 }, f(A, t) { A.tz = sin(t * .9) * .02; A.hy = sin(t * .4) * .22; } });
pose('holdarm', { ex: 'calm', set: { R: [-.28, .16, .13], eR: -.5, gR: 1, L: [.09, .12, .12], tx: .03 }, f(A, t) { A.hy = sin(t * .6) * .3; } });
pose('sing', { ex: 'open', f(A, t, a) { const q = sin(t * .75), b = pos(sin(t * 1.5)); reach(A, a, 'R', [-.2 - pos(q) * .1, .34 + pos(q) * .16, .2], -.4); reach(A, a, 'L', [.05 + pos(-q) * .16, .3 + pos(-q) * .06, .14], .5); A.gL = A.gR = .1; A.tx = -.05 - b * .05; A.hx = -.16 - b * .08; A.hz = q * .1; A.tz = q * .05; A.hipX = q * .02; } });
pose('folded', { ex: 'calm', set: { R: [.075, .235, .125], L: [-.075, .215, .14], eR: -.7, eL: .7, lLz: -.02, lRz: -.06, lRx: -.1, sR: .16 }, f(A, t) { A.tx += sin(t * 1.3) * .012; A.hy = sin(t * .37) * .4; } });
pose('rail', { ex: 'wary', set: { R: [-.13, .1, .25], L: [.13, .1, .25], eR: -.3, eL: .3, gL: 1, gR: 1, tx: .09, hx: -.06 }, f(A, t) { A.tx += sin(t * 1.2) * .014; A.hy = sin(t * .45) * .16; } });
pose('firstaid', { still: 1, ex: 'wary', set: { lLx: -1.5, sL: 1.5, lRx: .12, sR: 1.6, kR: 1.2, tx: .5, L: [.05, .0, .33], R: [-.06, .02, .33], eL: .3, eR: -.3 }, f(A, t) { A.hx = .2; A.hy = sin(t * .5) * .2; A.tx += sin(t * 1.7) * .02; } });
pose('torch', { ex: 'effort', set: { R: [-.13, .62, .14], eR: -.5, gR: 1, L: [.13, .12, .1], tx: .06 }, f(A, t) { A.bob = Math.abs(sin(t * 3.1)) * .014; A.tz = sin(t * 3.1) * .03; A.hx = -.12; } });
pose('bangdoor', { ex: 'effort', d: .85, k: [[0, { R: [-.07, .44, .16], gR: 1, L: [.12, .4, .26], tx: .1 }], [.5, { R: [-.07, .46, .32], tx: .2 }], [1, { R: [-.07, .44, .16], tx: .1 }]] });
pose('hatoff', { ex: 'sad', set: { R: [-.03, .18, .17], L: [.04, .16, .17], eR: -.35, eL: .35, hx: .32, tx: .06 }, f(A, t) { A.hy = sin(t * .3) * .12; } });
pose('carrysack', { ex: 'effort', set: { R: [-.12, .44, .1], eR: -.9, gR: 1, tx: .24, hz: -.16, hx: -.1, L: [.17, .12, .12], lLx: -.12, sL: .24, lRx: -.1, sR: .22 }, f(A, t) { A.tz = -.08 + sin(t * 1.6) * .02; } });
pose('notes', { ex: 'calm', set: { L: [.05, .2, .2], eL: .5, hx: .34, R: [-.02, .24, .2], eR: -.4, gR: .8 }, f(A, t) { A.wR = sin(t * 9) * .18 * pos(sin(t * .9) + .4); A.hx += pos(-sin(t * .9)) * -.4; } });

/* a person of ours, wherever a body is asked for */
{ const base = V.folkSpec; V.folkSpec = function (sp, c, who) { if (sp !== 'person') return base.apply(this, arguments); let L = null; try { L = crLook(who); } catch (e) { L = null; } const sp1 = V.personSpec(Object.assign({}, L || {})), t = typeof CR_EXTRA !== 'undefined' && CR_EXTRA[who] && CR_EXTRA[who].tall || 0; if (t) sp1.body = Object.assign({}, sp1.body, { tall: (sp1.body && sp1.body.tall || 1) * t, wide: (sp1.body && sp1.body.wide || 1) * (1 + (t - 1) * .8) }); return sp1; }; }

const pv = new THREE.Vector3();
V.crimeAt = (back, mark) => { const q = V.storyRooms && V.storyRooms(back) ? V.storyRoom(back) : null, m = q && q.marks[mark]; if (!m) return null; pv.set(m.x, m.y, m.z).project(S.camera); return pv.z > 1 ? null : { x: (pv.x + 1) / 2 * S.w, y: (1 - pv.y) / 2 * S.h }; };

/* ---------- the ones on the street ---------- */
const B = new Map(); (V.litOf = V.litOf || []).push((r) => { const q = /^cr:/.test(r.key) && [...B].find(([id, q]) => q.a && q.a.root && (r.key === 'cr:' + id || Math.hypot(q.a.root.position.x - r.x, q.a.root.position.z - r.y * ZS) < .5)); return q ? V.bodyThing(r.key, q[1].a, .26, 1.42) : null; }); let madeAt = -9, lamps = null, lampKey = '';
const LIM = { low: [4, 1], medium: [6, 2], high: [9, 3], ultra: [12, 5] }, lim = () => LIM[V.gfx && V.gfx.at] || LIM.high;   // (whole bodies, shadows of them; the city's own people have a budget beside this one: 67c-city-streets.js)
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(new THREE.Vector3(), 1.4);
function drop(id) { const r = B.get(id); if (r) { V.apartGo('c' + id); r.a.remove(); B.delete(id); } }
/** The red lamps: one on an iron post by each of the doors that have one, lit from dusk. */
function posts() {
  if (typeof crWhere !== 'function' || typeof crPlan !== 'function') return; const P = crPlan(); if (!P) return; const key = [0, 1, 2, 3].map(n => { const w = crWhere('red-house', n); return w.ok ? w.x.toFixed(1) + ',' + w.y.toFixed(1) : '-'; }).join(' '); if (key === lampKey) return; lampKey = key; if (lamps) { S.scene.remove(lamps.g); for (const l of lamps.L) { const i = V.lamps.indexOf(l); if (i >= 0) V.lamps.splice(i, 1); } for (const m of lamps.g.children) m.geometry.dispose(); }
  const g = new THREE.Group(), L = []; const post = (use, n, col, glass, plate) => { const w = crWhere(use, n); if (!w.ok) return; const x = w.x + .85, y = w.y - .35, h = V.stand(x, y), k = new Kit('redlamp' + use + n); k.cyl(.075, .05, .16, '#2b2a2c', { seg: 10 }); k.cyl(.026, .022, 1.62, '#2b2a2c', { y: .14, seg: 8 }); k.tube([[0, 1.7, 0], [-.03, 1.8, 0], [-.12, 1.84, 0], [-.2, 1.8, 0]], .014, '#2b2a2c', { seg: 6 }); k.group({ x: -.2, y: 1.46 }, () => { k.cyl(.052, .075, .03, '#2b2a2c', { seg: 6, y: .29 }); k.cone(.07, .07, '#2b2a2c', { y: .32, seg: 6 }); k.cyl(.045, .07, .27, glass, { y: .02, seg: 6, glow: 1.9, plain: 1 }); k.cyl(.05, .05, .025, '#2b2a2c', { seg: 6 }); }); if (plate) k.box(.18, .13, .02, plate, { y: 1.12, z: .03, r: .006 }); const m = V.mesh(k); m.position.set(x, h, y * ZS); g.add(m); L.push(V.lamp(x - .2, y + .1, 1.55, col, 4.6)); };
  for (let n = 0; n < 4; n++) post('red-house', n, '#ff5a48', '#ff4438', '#ece4d0'); post('cabaret', 0, '#5a9cff', '#69a8ff', '#2a4a7a'); post('night-cafe', 0, '#ffbf62', '#ffc46a'); S.scene.add(g); lamps = { g, L };
}
V.parts.push({ name: 'crime-street', build() { for (const id of [...B.keys()]) drop(id); lamps = null; lampKey = ''; }, frame(dt, t) {
  if (typeof crStreetList !== 'function' || typeof _gw === 'undefined' || !V.playing) return; const T = V.story, R = typeof _usp !== 'undefined' ? _usp.R : null, inSet = T && T.on && T.on() && R && R.world && V.storyRooms && V.storyRooms(R.back); if (inSet) { for (const r of B.values()) r.a.root.visible = false; return; }
  if (Math.floor(t * .5) !== Math.floor((t - dt) * .5) && V.mayTake('crime', 4)) { const t0 = performance.now(); posts(); V.took(t0); } const f = U.uFocus.value, reach = 24 + S.cam.dist, L = crStreetList().map(s => ({ s, d: Math.hypot(s.x - f.x, s.y * ZS - f.z) - (s.task ? 99 : 0) })).filter(q => q.d < reach).sort((a, b) => a.d - b.d).slice(0, lim()[0]), on = new Set(), shade = lim()[1], cam = S.camera; let n = 0; _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); const talk = typeof _wd !== 'undefined' && _wd.talk ? _crTalkingTo : '';
  for (const { s } of L) { on.add(s.id); let r = B.get(s.id); if (!r) { if (t - madeAt < .5 || !V.mayTake('crime', 4)) continue; const t0 = performance.now(); madeAt = t; try { r = { a: new V.Actor(V.folkSpec('person', null, s.who), 'soon'), yaw: s.yaw }; } catch (e) { console.warn('[crime 3D]', s.who, e); r = { a: null }; } V.took(t0); if (!r.a) continue; B.set(s.id, r); }
    if (r.a && r.a.building) continue;   // (the body is made a piece at a time)
    V.apartEase(r, 'c' + s.id, s.x, s.y * ZS, dt, { go: !!s.speed, fixed: s.pose === 'sit' || s.now === 'sit', yaw: r.yaw }); const X = s.x + r.ax, Y = s.y + r.az / ZS;
    const near = Math.hypot(X - _gw.px, Y - _gw.py) < 2.6, w = s.dir != null ? s.dir : near || talk === s.id ? Math.atan2(_gw.px - X, (_gw.py - Y) * ZS) : s.yaw; let d = w - r.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); r.yaw += d * (1 - Math.exp(-dt * 6)); let p = talk === s.id ? 'talk' : s.speed ? 'idle' : s.now || s.pose || 'idle'; if (!V.POSES[p]) p = 'idle'; const a = r.a; r.i = r.i == null ? on.size : r.i; if (r.h == null || (V.frame + r.i * 5) % (s.speed ? 2 : 23) === 0 || Math.hypot(X - r.hx, Y - r.hy) > .6) { r.h = V.stand(X, Y); r.hx = X; r.hy = Y; }
    // nobody moves who is not in the picture; those far off move every second or third frame, as the city's own people do
    _sp.center.set(X, r.h + .65, Y * ZS); const show = _fr.intersectsSphere(_sp) && !(R && R.world && R.cast.has(s.who)); a.root.visible = show; if (!show) { r.out = 1; r.owe = 0; continue; }
    const cd = Math.hypot(cam.position.x - X, cam.position.z - Y * ZS, cam.position.y - r.h), every = cd > 17 ? 3 : cd > 10 ? 2 : 1; if (a.mesh) a.mesh.castShadow = n++ < shade; if (every > 1 && !r.out && talk !== s.id && (V.frame + r.i) % every) { r.owe = (r.owe || 0) + dt; if (s.speed) a.root.position.set(X, r.h, Y * ZS); continue; }
    const D = dt + (r.owe || 0); r.owe = 0; if (r.out) { a.yaw = r.yaw; a.gy = r.h; } a.set({ x: X, y: Y, yaw: r.yaw, speed: s.speed || 0, pose: p, ground: r.h }); if (r.out) { r.out = 0; if (!s.speed) for (let i = 0; i < 3; i++) a.frame(.1, t); } a.frame(D, t); }
  for (const id of [...B.keys()]) if (!on.has(id)) drop(id);
} });
}
