/* ============================================================
   THE TOON BODY. Every person is still sewn on one pattern (hips 0, shoulders .325, soles -.6: 41-wardrobe.js); this lays the whole of it, joints, clothes, bags
   and all, on a body three heads tall: a big head, round shoulders, a small trunk that widens to its hem, short legs in big shoes, arms that end in mittens.
   So whatever fits the pattern fits the person, and nobody who cuts a coat need know what they will look like in it.
     Actor._cut(kits, at, P)   the change itself, corner by corner, just before a body is sewn. body.cut: leg, trunk, arm (how long), sh, hip, girth, deep (how wide),
                               limb (how thick), hand, head (how big), bow (a bent back); 1 = as everybody
     a.m.to(p, side, out)      where a point of the pattern is on this body (reach asks): on the skin it stays on the skin, further off it is nearer, as the arm is shorter
     a.m.room(a)               hands that would go through the head go round it
   ============================================================ */
const TOON = V.TOON = { up: .425, ft: .077, foot: [1.52, 1.4, 1.34], arm: .8, hand: 1.62, head: 1.68, sink: .042,
  /* how much wider and deeper the trunk is than the pattern at a height, from the hem of a long coat to the collar */
  wx: [[-.55, 1.2], [-.3, 1.28], [-.06, 1.46], [.06, 1.58], [.17, 1.34], [.26, 1.1], [.315, 1.0], [.345, 1.2], [.38, 1.5]], wz: [[-.55, 1.25], [-.3, 1.38], [-.06, 1.58], [.06, 1.72], [.17, 1.52], [.26, 1.4], [.315, 1.36], [.345, 1.42], [.38, 1.55]],
  arms: [[-.02, 1.08], [.03, 1.2], [.18, 1.34], [.36, 1.66]], legs: [[.05, 1.5], [.2, 1.42], [.34, 1.36], [.5, 1.3]] };
{
const key = (K, x) => { const n = K.length - 1; if (x <= K[0][0]) return K[0][1]; if (x >= K[n][0]) return K[n][1]; let i = 0; while (K[i + 1][0] < x) i++; const p = K[i], q = K[i + 1]; return lerp(p[1], q[1], sstep(p[0], q[0], x) * .5 + (x - p[0]) / (q[0] - p[0]) * .5); };
const LIMB = /^(arm|fore|hand|fing|leg|shin|foot)([LR])$/, BODY = /^(torso|hip|cape2?)$/;
/** Things that hang on the trunk by a joint of their own keep their shape and are a little bigger, as everything on a toy is. */
const HUNG = { bag: 1.16, scarfF: 1.3, scarfB: 1.3, scarfF2: 1.3, scarfB2: 1.3 };
Actor.prototype._cut = function (kits, at, P, N) {
  const o = this.o, c = this.c = Object.assign({ leg: 1, trunk: 1, arm: 1, sh: 1, hip: 1, girth: 1, deep: 1, limb: 1, hand: 1, head: 1, bow: 0 }, o.cut), H = o.leg, F0 = o.ankle || .055, up = TOON.up * c.leg, ft = TOON.ft, kl = (up - ft) / (H - F0), hx = Math.abs(at.legL[0]);
  const wx = (y) => key(TOON.wx, y) * lerp(lerp(c.hip, c.girth, sstep(.0, .11, y)), c.sh, sstep(.12, .29, y)), wz = (y) => key(TOON.wz, y) * lerp(c.deep, 1, sstep(.3, .36, y));
  const high = (y) => y > 0 ? y * .985 * c.trunk : y > F0 - H ? y * kl : (F0 - H) * kl + (y + H - F0) * ft / F0, bow = (y) => y > .06 ? c.bow * (y - .06) * (y - .06) * 3.2 : 0;
  const body = (q) => { const y = q[1] - H; q[0] *= wx(y); q[2] = q[2] * wz(y) + bow(y); q[1] = up + high(y); return q; }, S0 = {}, S1 = {}, at0 = {}; for (const n in at) at0[n] = at[n].slice(); for (const n of 'LR') { S0[n] = at0['arm' + n]; S1[n] = body(S0[n].slice()); }
  /* (a slope is changed with the shape it lies on) */
  const lean = (q, u) => { const y = q[1] - H, x1 = wx(y), z1 = wz(y), e = .006, hy = (high(y + e) - high(y - e)) / (2 * e), a = N[u] / x1, b = (N[u + 1] - q[0] * (wx(y + e) - wx(y - e)) / (2 * e) * a - q[2] * (wz(y + e) - wz(y - e)) / (2 * e) * N[u + 2] / z1) / hy, d = N[u + 2] / z1, l = Math.hypot(a, b, d) || 1; N[u] = a / l; N[u + 1] = b / l; N[u + 2] = d / l; };
  const ka = TOON.arm * c.arm, kh = TOON.hand * c.hand, arm = (q, n, hand) => { const a = S0[n], b = S1[n]; if (hand) { const w = at0['hand' + n]; q[0] = b[0] + (q[0] - w[0]) * kh; q[1] = b[1] + (w[1] - a[1]) * ka + (q[1] - w[1]) * kh * .88; q[2] = b[2] + (q[2] - w[2]) * kh; return q; } const d = a[1] - q[1], k = key(TOON.arms, d) * (d > 0 ? c.limb : 1); q[0] = b[0] + (q[0] - a[0]) * k; q[1] = b[1] - d * (d > 0 ? ka : 1.05); q[2] = b[2] + (q[2] - a[2]) * k; return q; };
  const hx1 = hx * wx(0), t3 = [0, 0, 0], leg = (q, n) => { const s = n === 'L' ? 1 : -1, Y = q[1], y = Y - H, w = sstep(-.17, -.05, y), kx = key(TOON.legs, Y) * lerp(1, c.limb, sstep(.08, .2, Y)), kz = lerp(TOON.foot[2], kx, sstep(F0 - .01, F0 + .05, Y)); if (w > 0) { t3[0] = q[0]; t3[1] = q[1]; t3[2] = q[2]; body(t3); } q[0] = s * hx1 + (q[0] - s * hx) * kx; q[2] *= kz; q[1] = up + high(y); if (w > 0) { q[0] = lerp(q[0], t3[0], w); q[2] = lerp(q[2], t3[2], w); } return q; };
  /* whose way a part goes: an arm's, a leg's, the trunk's; or it is carried along whole by the joint it hangs from */
  const way = (n) => { const m = LIMB.exec(n); return m ? m[1] === 'arm' || m[1] === 'fore' ? (q) => arm(q, m[2]) : m[1] === 'hand' || m[1] === 'fing' ? (q) => arm(q, m[2], 1) : (q) => leg(q, m[2]) : BODY.test(n) ? body : null; }, T = {};
  for (const n in at) { const w = way(n); let j = this.J[n], host = n; if (!w) while (j && !way(host)) { const p = j.parent; if (!p || p === this.root) break; if (/^(torso|hip)$/.test(p.name)) break; host = p.name; j = p; } const a = at0[n]; if (w) T[n] = w(a.slice()); else { const h = at0[host], b = body(h.slice()), k = HUNG[n] || 1; T[n] = [b[0] + (a[0] - h[0]) * k, b[1] + (a[1] - h[1]) * k, b[2] + (a[2] - h[2]) * k]; } }
  T.head[1] -= TOON.sink; for (const n in at) if (n !== 'head' && T[n] && !way(n)) { let p = this.J[n].parent; while (p && p !== this.root && p.name !== 'head') p = p.parent; if (p && p.name === 'head') T[n][1] -= TOON.sink; }   // (the head sits down into the collar)
  let i = 0; const q = [0, 0, 0]; for (const n in kits) { const L = kits[n].P.length / 3, g = this.J[n] ? n : (this.soft[n] && this.soft[n].on) || 'hip', w = way(g), a = at0[g], b = T[g], k = HUNG[g] || 1; for (let j = 0; j < L; j++, i++) { const u = i * 3; if (w) { q[0] = P[u]; q[1] = P[u + 1]; q[2] = P[u + 2]; if (w === body) lean(q, u); w(q); P[u] = q[0]; P[u + 1] = q[1]; P[u + 2] = q[2]; } else { P[u] = b[0] + (P[u] - a[0]) * k; P[u + 1] = b[1] + (P[u + 1] - a[1]) * k; P[u + 2] = b[2] + (P[u + 2] - a[2]) * k; } } }
  for (const n in at) { const p = this.J[n].parent, b = !p || p === this.root ? [0, 0, 0] : T[p.name]; this.J[n].position.set(T[n][0] - b[0], T[n][1] - b[1], T[n][2] - b[2]); this.J[n].rest = this.J[n].position.clone(); at[n] = T[n]; }
  const J = this.J, m = this.m; o.leg = up; o.headY = J.head.rest.y; o.sh = J.armR.rest.y; o.shx = J.armL.rest.x; o.hipx = J.legL.rest.x; o.palm = -J.fingR.rest.y; o.toe = (o.toe || .1) * TOON.foot[2]; Object.assign(m, { l1: -J.foreR.rest.y, l2: -J.handR.rest.y, sx: o.shx, sh: o.sh, t1: -J.shinR.rest.y, t2: -J.footR.rest.y, ft, bow: J.armL.rest.z }); m.al = (m.l1 + m.l2) / .355;
  /* the head as an egg round its middle, in the trunk's own measure */
  const hs = J.head.scale.x, E = V.WD, hc = m.hc = [0, o.headY + E.CY * hs, J.head.rest.z], hb = (this.bulk || 0) * hs, hr = m.hr = [E.HX * hs * 1.02 + hb, E.HY * hs + hb * .6, E.HZ * hs * 1.02 + hb * .3], far = m.al * .98, eg = (x, z, a, b) => { const l = Math.hypot(x, z) || 1; return a * b / (Math.hypot(b * x, a * z) / l || 1); };
  m.to = (p, s, out) => {
    const y = p[1], f = sstep(.33, .42, y), r = Math.hypot(p[0], p[2]) || 1e-6, yb = Math.min(y, .33), rb0 = eg(p[0], p[2], .1, .072), rb1 = eg(p[0], p[2], .1 * wx(yb), .072 * wz(yb)), th = sstep(.66, .52, y), rh0 = eg(p[0], p[2], .075, .092), rh1 = lerp(rh0, eg(p[0], p[2], hr[0], hr[2]), th), r0 = lerp(rb0, rh0, f), r1 = lerp(rb1, rh1, f), R = r < r0 ? r * r1 / r0 : r1 + (r - r0) * far;
    out[0] = p[0] / r * R; out[2] = p[2] / r * R + lerp(bow(yb), hc[2], f); const yh = o.headY + (y - .395) * (y < .618 ? 1.75 : 1) + (y < .618 ? 0 : 0); out[1] = lerp(y > 0 ? y * .985 * c.trunk : y * lerp(1, kl, .5), y < .618 ? yh : o.headY + .39 + (y - .618) * far, f); return out;
  };
  m.room = room; m.perch = perch;
};
/** Every chair, bench and saddle is as high as it was for longer legs: whoever sits (both thighs forward, both shins down) is lifted by what theirs are shorter, and the feet hang. */
const perch = function (C) {
  const on = (l, h) => sstep(.8, 1.02, -l) * sstep(.5, .3, Math.abs(l + h)), k = on(C.lLx, C.sL) * on(C.lRx, C.sR) * (1 - C.air); if (k < .01) return 0;
  const up = (l, h) => (.28 - this.t1) * Math.cos(l) + (.265 - this.t2) * Math.cos(l + h); return k * Math.max(0, Math.max(up(C.lLx, C.sL), up(C.lRx, C.sR)));
};
const _W = {}, room = (a, C) => {
  const m = a.m, J = a.J, c = m.hc, r = m.hr, pad = .042; for (const n of 'LR') {
    const s = n === 'L' ? 1 : -1, R = J['arm' + n].rotation, f = J['fore' + n].rotation.x; if (R.x > -.9 && R.x < 1.2 && Math.abs(R.z) < 1.2) continue;
    const cf = Math.cos(f), sf = Math.sin(f), L = m.l2 + .055, py = -m.l1 - L * cf, pz = -L * sf, cz = Math.cos(R.z), sz = Math.sin(R.z), cx = Math.cos(R.x), sx = Math.sin(R.x), cy = Math.cos(R.y), sy = Math.sin(R.y), x1 = -sz * py, y1 = cz * py, y2 = y1 * cx - pz * sx, z2 = y1 * sx + pz * cx, X = x1 * cy + z2 * sy + s * m.sx, Y = y2 + m.sh, Z = z2 * cy - x1 * sy + m.bow;
    let dx = (X - c[0]) / (r[0] + pad), dy = (Y - c[1]) / (r[1] + pad), dz = (Z - c[2]) / (r[2] + pad), q = Math.hypot(dx, dy, dz); if (q >= 1) continue; if (s * dx < .35) { /* a hand in the very middle of it goes to its own side */ if (dz < .45) dx = s * Math.max(.35, s * dx); q = Math.hypot(dx, dy, dz) || 1; }
    const nx = c[0] + dx / q * (r[0] + pad), ny = c[1] + dy / q * (r[1] + pad), nz = c[2] + dz / q * (r[2] + pad), k = L / m.l2, l1 = m.l1, l2 = m.l2; void k; m.l2 = L; reachAt(_W, a, n, nx - s * m.sx, ny - m.sh, nz - m.bow, R.z); m.l1 = l1; m.l2 = l2; R.set(_W['a' + n + 'x'], _W['a' + n + 'y'], _W['a' + n + 'z']); J['fore' + n].rotation.x = _W['f' + n];
  }
};
}
/** What another file draws on a person's head by itself (a bun, a helmet, icing on the hair) was measured on a narrower one: whatever fn adds there is widened to this. */
V.refitHead = (a, fn) => { const n0 = {}; for (const n in a.kits) n0[n] = a.kits[n].P.length; fn(); const k = a.kits.head; if (!k) return; for (let i = n0.head || 0; i < k.P.length; i += 3) { k.P[i] *= 1.4; k.P[i + 1] = .132 + (k.P[i + 1] - .13) * 1.07; k.P[i + 2] *= 1.1; } };
/* Further off (from twelve metres, and again from twenty-five) a person is drawn with fewer corners: the same body and the same skinning, only that corners close together, facing one way and of one colour, are drawn as one. (What is painted on the face stays: the eyes are what you know somebody by. At twelve metres a head is still a big thing on the screen: there its corners stay close, and so do those of anything small, or a nose and a moustache become a smudge and a fringe breaks.) */
const FAR_AT = [[150, 125], [625, 560]], FAR_CELLS = [[.0165, .026], [.03, .04]], _mid = new Float64Array(3);
V.farBody = (a, g, l) => {
  const [qh, qb] = FAR_CELLS[l], heads = Object.keys(a.J).map(n => { let j = a.J[n]; while (j && j !== a.J.head) j = j.parent; return !!j; });
  const at = g.attributes, P = at.position.array, N = at.normal.array, C = at.color.array, A = at.aPat.array, SI = at.skinIndex.array, I = g.index.array, n = P.length / 3, M = new Map(), id = new Int32Array(n), sum = [], pick = [];
  for (let i = 0; i < n; i++) { if (A[i * 4 + 3] === 10) { id[i] = pick.length; pick.push(i); sum.push(0, 0, 0, 1); continue; } const k = i * 3, q = heads[SI[i * 4]] ? qh : qb, nx = N[k], ny = N[k + 1], nz = N[k + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), f = ax > ay && ax > az ? (nx > 0 ? 0 : 1) : ay > az ? (ny > 0 ? 2 : 3) : nz > 0 ? 4 : 5, c = Math.round(Math.sqrt(C[k]) * 5) * 36 + Math.round(Math.sqrt(C[k + 1]) * 5) * 6 + Math.round(Math.sqrt(C[k + 2]) * 5);
    const key = ((((Math.floor(P[k] / q) + 256) * 512 + Math.floor(P[k + 1] / q) + 128) * 512 + Math.floor(P[k + 2] / q) + 256) * 6 + f) * 256 * 64 + (c & 255) * 64 + (SI[i * 4] & 63); let m = M.get(key); if (m === undefined) { M.set(key, m = pick.length); pick.push(-1); sum.push(0, 0, 0, 0); } id[i] = m; m *= 4; sum[m] += P[k]; sum[m + 1] += P[k + 1]; sum[m + 2] += P[k + 2]; sum[m + 3]++; }
  const best = new Float32Array(pick.length).fill(1e9); for (let i = 0; i < n; i++) { if (A[i * 4 + 3] === 10) continue; const m = id[i], k = i * 3, w = sum[m * 4 + 3]; for (let e = 0; e < 3; e++) _mid[e] = P[k + e] - sum[m * 4 + e] / w; const d = _mid[0] * _mid[0] + _mid[1] * _mid[1] + _mid[2] * _mid[2]; if (d < best[m]) { best[m] = d; pick[m] = i; } }
  const out = []; for (let i = 0; i < I.length; i += 3) { const x = id[I[i]], y = id[I[i + 1]], z = id[I[i + 2]]; if (x !== y && y !== z && x !== z) out.push(pick[x], pick[y], pick[z]); }
  const f = new THREE.BufferGeometry(); for (const k in at) f.setAttribute(k, at[k]); f.setIndex(new THREE.BufferAttribute(new I.constructor(out), 1)); f.userData.sewn = 1; f.boundingSphere = g.boundingSphere; f.boundingBox = g.boundingBox; a.bodies = l ? [a.bodies[0], a.bodies[1], f] : [g, f]; if (!l) g.userData.cheap = f;   /* (and that is the one that throws the shadow: 92f-casts.js) */
};
/** Which of the three bodies: asked by the face, which knows how far off it is seen from. (A long lens brings them near; whoever stands in a place of their own, a mirror or a picture, is near.) */
V.whichBody = (a) => { const b = a.bodies, l = S.camera, c = l && l.position; if (!b || !c) return; const p = a.root.position, k = Math.tan(l.fov * .00873) / .3, d = a.root.parent === S.actors && !(V.live && V.live.me === a) ? ((c.x - p.x) ** 2 + (c.y - p.y) ** 2 + (c.z - p.z) ** 2) * k * k : 0, h = b.indexOf(a.mesh.geometry); let i = 0; while (i < b.length - 1 && d > FAR_AT[i][h > i ? 1 : 0]) i++; const w = b[i]; if (a.mesh.geometry !== w) a.mesh.geometry = w; };
