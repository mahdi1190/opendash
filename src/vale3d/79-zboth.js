/* ============================================================
   TWO OF YOU: a hug, a dance, an arm round a shoulder, two mugs. Both bodies are brought to the place between them, turned as the move wants it,
   and do their halves of it to one clock. Drawn the same on every screen from who started it and with whom; either of them walking off ends it.
     V.both(kind, a, b, o)   a started it, b is with them: 'me' or a friend's slot. o.end: what a game of hands came to ('rs': rock for a, scissors for b)
     V.BOTH[kind]            { h: from the middle to each, secs, a, b: their poses, side: side by side, spin: turns, beats: [[when, what]] }
   ============================================================ */
{
const PI = Math.PI, sin = Math.sin, cos = Math.cos, { lerp } = THREE.MathUtils, reach = V.reach, P = (id, o) => { if (!POSES[id]) pose(id, o); };
const env = (a, d) => sstep(0, .3, a.pt) * (1 - sstep(d - .35, d, a.pt));
P('two-hug', { still: 1, quick: 9, ex: 'closed', f(A, t, a) { reach(A, a, 'R', [-.03, .4, .3], -.62); reach(A, a, 'L', [.02, .22, .3], .7); A.gR = A.gL = .3; A.tx += .1; A.tz += sin(t * 1.5) * .035; A.hz += .3; A.hx += .1; A.lLx -= .06; A.sL += .1; } });
P('two-fist', { still: 1, quick: 20, ex: 'smile', d: 1.2, once: 1, k: [[0, { R: [-.12, .16, .14] }], [.3, { R: [-.15, .22, .04], ty: -.3, eR: -.5 }], [.46, { R: [-.02, .28, .37], ty: .25, tx: .08 }], [.6, { R: [-.03, .28, .33], ty: .15 }], [1, { R: [-.12, .14, .12], ty: 0, tx: 0 }]], f(A) { A.gR = 1; } });
/* slap, back of the hand, up high, and a wiggle of all ten fingers going away */
P('two-shake', { still: 1, quick: 20, ex: 'laugh', d: 3.1, once: 1, k: [[0, { R: [-.14, .2, .1] }], [.1, { R: [-.2, .3, .14], ty: -.3 }], [.17, { R: [.02, .26, .34], ty: .3 }], [.27, { R: [.1, .28, .24], ty: .4 }], [.35, { R: [-.05, .27, .35], ty: -.1 }], [.46, { R: [-.16, .5, .1], ty: -.3 }], [.54, { R: [-.05, .6, .3], ty: .2, tx: .08 }], [.64, { R: [-.02, .3, .37], L: [.02, .3, .37], ty: 0 }], [.88, { R: [-.12, .5, .3], L: [.12, .5, .3], tx: -.12 }], [1, { R: [-.12, .14, .12], L: [.12, .12, .1], tx: 0 }]], f(A, t, a) { const u = a.pt / 3.1; if (u > .62 && u < .95) { A.wR = sin(t * 26) * .6; A.wL = -sin(t * 26 + 1) * .6; A.gL = A.gR = 0; } else A.gR = .25; } });
P('two-whirl', { still: 1, quick: 10, ex: 'laugh', f(A, t, a) { const e = env(a, 4.6); reach(A, a, 'R', [-.13, .27, .36], -.15); reach(A, a, 'L', [.13, .27, .36], .15); A.gR = A.gL = .9; A.tx -= .3 * e; A.hx -= .22 * e; const q = sin(a.pt * 11), n = Math.max(0, q), m = Math.max(0, -q); A.lLx -= .35 * n * e; A.sL += .75 * n * e; A.lRx -= .35 * m * e; A.sR += .75 * m * e; A.bob = (A.bob || 0) + Math.abs(q) * .02 * e; } });
const step = (A, a, s) => { const q = sin(a.pt * PI * 1.1) * s, n = Math.max(0, q), m = Math.max(0, -q); A.lLx -= .22 * n; A.sL += .5 * n; A.lRx -= .22 * m; A.sR += .5 * m; A.tz += q * .05; A.hipX = (A.hipX || 0) + q * .012; A.bob = (A.bob || 0) + Math.abs(cos(a.pt * PI * 1.1)) * .012; };
P('two-lead', { still: 1, quick: 8, ex: 'smile', f(A, t, a) { reach(A, a, 'R', [-.04, .24, .27], -.75); reach(A, a, 'L', [.3, .33, .15], .35); A.gR = .35; A.gL = .8; step(A, a, 1); A.hy += .22; A.hx -= .05; } });
P('two-follow', { still: 1, quick: 8, ex: 'smile', f(A, t, a) { reach(A, a, 'L', [.05, .38, .27], .6); reach(A, a, 'R', [-.3, .33, .15], -.35); A.gL = .35; A.gR = .8; step(A, a, -1); A.hy -= .22; A.hz += .08; } });
/* (the one who starts has the other on the right) */
P('two-arm', { still: 1, quick: 8, ex: 'smile', f(A, t, a) { reach(A, a, 'R', [-.33, .36, -.03], -.05); A.gR = .4; reach(A, a, 'L', [.12, .02, .06], .4); A.tz -= .06; A.hz -= .12; A.hy -= .18 * Math.max(0, sin(t * .45)); } });
P('two-arm2', { still: 1, quick: 8, ex: 'calm', f(A, t, a) { reach(A, a, 'L', [.24, .15, -.08], .5); A.gL = .4; A.tz += .07; A.hz += .34; } });
P('two-toast', { still: 1, quick: 12, ex: 'smile', d: 3.6, once: 1, k: [[0, { R: [-.1, .2, .2] }], [.18, { R: [-.12, .4, .22], tx: -.03 }], [.27, { R: [-.02, .42, .34], tx: .06 }], [.36, { R: [-.08, .36, .27], tx: 0 }], [.5, { R: [-.012, .45, .175], eR: -.7, hx: 0 }], [.6, { R: [-.012, .5, .175], hx: -.42, tx: -.08 }], [.78, { R: [-.012, .5, .175], hx: -.46, tx: -.1 }], [.88, { R: [-.1, .3, .24], hx: .04, tx: 0 }], [1, { R: [-.1, .2, .2], hx: 0 }]], f(A, t, a) { A.gR = .95; const u = a.pt / 3.6; A.wR = u > .5 && u < .84 ? -.7 : 0; A.ex = null; } });
/* three beats of the fist in the palm, and then what it is: a fist, a flat hand, two fingers */
P('two-rps', { still: 1, quick: 20, ex: 'wary', f(A, t, a) { const u = a.pt, b = u < 1.8 ? Math.abs(sin(u / .6 * PI)) : 0, out = sstep(1.8, 1.95, u); reach(A, a, 'R', [-.06 - .02 * out, .2 + .13 * b + .06 * out, .24 + .1 * out], -.35); reach(A, a, 'L', [.02 + .1 * out, .17, .24 - .1 * out], .5); A.gL = .1; A.gR = u < 1.8 ? 1 : a.handIs === 'r' ? 1 : a.handIs === 's' ? .45 : 0; A.vR = u > 1.8 && a.handIs === 'p' ? 1.4 : 0; A.tx += .1; } });
const mug = () => { const k = new Kit('two-mug'); k.cyl(.042, .046, .1, '#c89a55', { seg: 10 }); for (const y of [.012, .074]) k.cyl(.0485, .0485, .012, '#6b4a2a', { y, seg: 12, r: .003 }); k.tube([[.042, .02, 0], [.078, .03, 0], [.08, .065, 0], [.042, .078, 0]], .008, '#a87a3e', { seg: 6 }); k.lump(.042, '#fff6e0', { y: .105, sy: .45, det: 1 }); return k; };
let mugGeo = null;
function lendMug(a) { if (a._mug) return; if (!mugGeo) mugGeo = V.mesh(mug(), mats.actor).geometry; const m = new THREE.Mesh(mugGeo, mats.actor); m.castShadow = true; m.position.set(0, -(a.o.palm || .045) - .02, .05); m.rotation.x = PI / 2; a.J.handR.add(m); a._mug = m; }
const dropMug = (a) => { if (a._mug) { a._mug.removeFromParent(); a._mug = null; } };

V.BOTH = {
  hug: { h: .15, secs: 3, a: 'two-hug' }, fist: { h: .4, secs: 1.2, a: 'two-fist', beats: [[.55, 'tap']] }, shake: { h: .37, secs: 3.1, a: 'two-shake', beats: [[.52, 'pat'], [1.08, 'tap'], [1.67, 'pat'], [1.98, 'tap']] },
  whirl: { h: .4, secs: 4.6, a: 'two-whirl', spin: 3 }, dance: { h: .22, secs: 24, a: 'two-lead', b: 'two-follow', spin: 3, loop: 1 }, arm: { h: .17, secs: 40, a: 'two-arm', b: 'two-arm2', side: 1, loop: 1 },
  toast: { h: .42, secs: 3.6, a: 'two-toast', mug: 1, beats: [[.98, 'clink']] }, rps: { h: .5, secs: 3.4, a: 'two-rps', beats: [[.3, 'tap'], [.9, 'tap'], [1.5, 'tap'], [1.9, 'pat']] },
};
const ON = new Set(), body = q => q === 'me' ? LV.me : (LV.friends.get(q) || {}).a;
const end = (r) => { if (r.dead) return; r.dead = 1; ON.delete(r); for (const [a, w] of [[r.a, r.wa], [r.b, r.wb]]) { if (a._two === r) a._two = null; dropMug(a); a.handIs = ''; if (V.t < r.till - .1) { if (w === 'me') { if (V.actEnd) V.actEnd(r.pose); } else if (a._pose && /^two-/.test(a._pose.pose)) a._pose = null; } } if (r.o.done) r.o.done(V.t >= r.till - .1); };
V.bothEnd = (who) => { for (const r of [...ON]) if (!who || r.wa === who || r.wb === who) end(r); };
V.bothOn = (who) => [...ON].find(r => r.wa === who || r.wb === who) || null;
V.both = (kind, wa, wb, o) => {
  const K = V.BOTH[kind], a = body(wa), b = body(wb); if (!K || !a || !b || a === b || !a.root || !b.root) return false; for (const r of [...ON]) if (r.a === a || r.b === a || r.a === b || r.b === b) end(r);
  const p = a.root.position, q = b.root.position, r = { K, kind, a, b, wa, wb, o: o || {}, t0: V.t, till: V.t + K.secs, pose: K.a, beat: 0, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, dir: Math.atan2(q.x - p.x, q.z - p.z) };
  if (Math.hypot(q.x - p.x, q.z - p.z) > 2.6) return false; if (o && o.end) { a.handIs = o.end[0]; b.handIs = o.end[1]; }
  a._two = b._two = r; ON.add(r); V.pose(wa === 'me' ? 'me' : a, K.a, K.secs); V.pose(wb === 'me' ? 'me' : b, K.b || K.a, K.secs); if (K.mug) { lendMug(a); lendMug(b); } return true;
};
const f0 = Actor.prototype.frame, sp = (a) => (a.s && a.s.speed) || 0;
Actor.prototype.frame = function (dt, t) {
  const out = f0.apply(this, arguments), r = this._two; if (!r || r.dead) return out;
  if (V.t > r.till || V.t - r.t0 > .5 && (sp(r.a) > .35 || sp(r.b) > .35) || !r.a.root.parent || !r.b.root.parent) { end(r); return out; }
  const K = r.K, u = V.t - r.t0, e = sstep(0, .45, u) * (1 - sstep(K.secs - .4, K.secs, u)), first = this === r.a, w = K.spin ? (K.loop ? u * .55 : K.spin * 2 * PI * sstep(.3, K.secs - .5, u)) : 0, d = r.dir + w, s = first ? -1 : 1;
  const root = this.root; root.position.x = lerp(root.position.x, r.x + sin(d) * K.h * s, e); root.position.z = lerp(root.position.z, r.z + cos(d) * K.h * s, e);
  // forward is (sin yaw, cos yaw); the right hand is at (-cos yaw, sin yaw)
  const yaw = K.side ? d + PI / 2 : first ? d : d + PI, dy = Math.atan2(sin(yaw - root.rotation.y), cos(yaw - root.rotation.y)); root.rotation.y += dy * e; root.updateMatrixWorld(true);
  if (first) while (K.beats && r.beat < K.beats.length && u >= K.beats[r.beat][0]) { const q = K.beats[r.beat++][1], y = Math.max(r.a.root.position.y, r.b.root.position.y) + .85; V.sfx(q, r.x, r.z); V.fx(q === 'clink' ? 'drop' : 'glint', { x: r.x, y, z: r.z, n: q === 'tap' ? 3 : 8, w: .2, h: .2 }); }
  return out;
};
V.parts.push({ name: 'two', build() {}, frame() { for (const r of [...ON]) if (V.t > r.till + .2) end(r); }, dispose() { for (const r of [...ON]) end(r); } });
}
