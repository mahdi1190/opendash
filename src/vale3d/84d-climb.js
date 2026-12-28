/* ============================================================
   ON THE WALL. What a climber's hands, feet and eyes ask of the world (94-garden-zz-7climb.js does the moving).
     V.wall.ray(x, y, z, dx, dy, dz, max)   the nearest thing or ground that way: as V.solid.ray, and the land and its cliffs with it (it: null)
     V.wall.under(x, y, top, deep)          feet's room below a height, under whatever hangs over it: as V.footing, or null
     V.wall.holds(H, C, dt)                 four holds (left hand, right hand, left foot, right foot) that stay where they were put until the body has gone on
     V.wall.face(x, y, g, yaw)              which way somebody seen hanging there faces (friends)
     V.wall.beside(side, up)                a place on the screen beside you
   The pose 'climbwall' sends the hands and feet of any body to those holds.
   ============================================================ */
{
const W9 = V.wall = {}, HM = new Map(); let hmT = -9, hmL = null;
/** How high land and living rock stand at (x, z), from a fine net that is kept for a moment (a climber asks the same few places again and again). */
const knot = (i, j) => { const k = i * 16384 + j; let h = HM.get(k); if (h === undefined) { const x = i * .1, y = j * .1 / ZS, c = V.cragTop ? V.cragTop(x, y) : -99; h = Math.max(V.height(x, y), c); HM.set(k, h); } return h; };
const land = (x, z) => { const a = x * 10, b = z * 10, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (knot(i, j) * (1 - u) + knot(i + 1, j) * u) * (1 - v) + (knot(i, j + 1) * (1 - u) + knot(i + 1, j + 1) * u) * v; };
W9.land = land; const fresh = () => { if (HM.size > 9000 || V.t - hmT > 6 || V.t < hmT || hmL !== V.height) { HM.clear(); hmT = V.t; hmL = V.height; } };
/** The houses of the city are closed fronts for a climber: a pane of glass or a shop window (no shape of its own) bears a hand as the wall about it does. */
let LS = [], lx = 1e9, lz = 1e9, lt = -9; const lotsBy = (x, z) => { if (Math.abs(x - lx) > 4 || Math.abs(z - lz) > 4 || V.t - lt > 5 || V.t < lt) { lx = x; lz = z; lt = V.t; LS = V.cityTown ? V.cityTown.lots.filter(q => Math.hypot(q.c[0] - x, q.c[1] - z) < q.rad + 7).map(q => ({ q, it: { key: 'lot:' + q.id, kind: 'house', lot: q } })) : []; } return LS; };
function front(ox, oy, oz, dx, dy, dz, max) {
  if (dx * dx + dz * dz < .01) return null; let H = null; for (const { q, it } of lotsBy(ox, oz)) { const Q = q.Q, n = Q.length, r = q.rad + max; if (Math.abs(q.c[0] - ox) > r || Math.abs(q.c[1] - oz) > r || V.camIn(Q, ox, oz)) continue; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const t = ((a[0] - ox) * ez - (a[1] - oz) * ex) / D, w = ((a[0] - ox) * dz - (a[1] - oz) * dx) / D; if (t < 0 || t >= max || w < 0 || w > 1) continue; const y = oy + dy * t; let nx = ez, nz = -ex; const l = Math.hypot(nx, nz) || 1; if (nx * dx + nz * dz > 0) { nx = -nx; nz = -nz; } if (y < q.lot.h) continue; if (y > q.top - .1) { const x = ox + dx * t - nx / l * .1, z = oz + dz * t - nz / l * .1, h = q.up ? V.cityMake.roofAt(q, x, z) : null; if (h == null || y > h - .1) continue; } max = t; H = { d: t, x: ox + dx * t, y, z: oz + dz * t, nx: nx / l, ny: 0, nz: nz / l, it, pane: 1 }; } } return H;
}
W9.ray = (ox, oy, oz, dx, dy, dz, max, not) => { if (!(max > 0)) return null;
  fresh(); let S9 = V.solid.ray(ox, oy, oz, dx, dy, dz, max, not); if (S9) max = S9.d; { const f = front(ox, oy, oz, dx, dy, dz, max); if (f) { S9 = f; max = f.d; } } let last = 0, hit = -1; for (let s = 0; ; s = Math.min(max, s + .07)) { if (oy + dy * s < land(ox + dx * s, oz + dz * s)) { hit = s; break; } last = s; if (s >= max) break; } if (hit < 0) return S9;
  if (hit > 0) for (let i = 0, a = last, b = hit; i < 5; i++) { const m = (a + b) / 2; if (oy + dy * m < land(ox + dx * m, oz + dz * m)) b = m; else a = m; hit = b; } const x = ox + dx * hit, z = oz + dz * hit, e = .11, gx = (land(x + e, z) - land(x - e, z)) / (2 * e), gz = (land(x, z + e) - land(x, z - e)) / (2 * e), l = Math.hypot(gx, 1, gz); return { d: hit, x, y: oy + dy * hit, z, nx: -gx / l, ny: 1 / l, nz: -gz / l, it: null };
};
W9.under = (x, y, top, deep) => {
  const z = y * ZS, S9 = V.solid, c = S9.top(x, z, top, top - deep); let h, thin = false, pole = false, r = 0, gx = 0, gz = 0;
  if (c && c.it.kind === 'tree') { h = S9.perch(x, z, top, top - deep); if (h == null) { if (c.ny < .35 || c.h - V.height(x, y) < 1.8) return null; h = c.h; } return { h, thin: true, pole: true, bough: 1, under: 1 }; }   /* (up in a tree: a fork, or a bough, a foot's width of it) */
  if (c && c.ny > .5) { let sum = c.h, n = 1, lost = 0; for (const [a, b] of [[.13, 0], [-.13, 0], [0, .13], [0, -.13]]) { const q = S9.top(x + a, z + b, top, top - deep); if (!q || q.h < c.h - .3) { lost++; continue; } if (q.h > c.h + .3) continue; sum += q.h; n++; } h = c.ny < .95 ? c.h : sum / n; thin = lost >= 2; pole = lost >= 3; if (c.ny < .97) { gx = -c.nx / c.ny; gz = -c.nz / c.ny; r = Math.hypot(gx, gz); } }
  else { const p = S9.perch(x, z, top, top - deep); if (p == null) return null; h = p; thin = pole = true; }
  if (h - V.height(x, y) < .3 || !pole && S9.blocks(x, z, h + .32, h + 1.05, .1)) return null; return r > .05 ? { h, thin, pole, roof: r, gx, gz, under: 1 } : { h, thin, pole, under: 1 };
};
/* ---------- hands and feet ---------- */
const REST = [[.17, .5], [-.17, .5], [.12, -.33], [-.12, -.33]], PAIR = [3, 2, 1, 0];
/** Where limb i would like to be: on the surface before its own place, or hanging free there. C: { h: hips, n: out of the wall, l: to the climber's left, u: up along the wall, v: how they move, off } */
function spot(i, C, go) {
  const [s, u] = REST[i], n = C.n, l = C.l, U = C.u, k = go ? .1 : 0, vl = Math.hypot(C.v[0], C.v[1], C.v[2]) || 1, out = .16, far = C.off + out + (i < 2 ? .3 : .26);
  for (const [a, b] of [[1, 0], [.35, 0], [1, -.12], [.4, .1], [.1, -.16]]) { const x = C.h[0] + l[0] * s * a + U[0] * (u + b) + C.v[0] / vl * k + n[0] * out, y = C.h[1] + l[1] * s * a + U[1] * (u + b) + C.v[1] / vl * k + n[1] * out, z = C.h[2] + l[2] * s * a + U[2] * (u + b) + C.v[2] / vl * k + n[2] * out, q = W9.ray(x, y, z, -n[0], -n[1], -n[2], far); if (q) { const e = i < 2 ? .02 : .055; return [q.x + q.nx * e, q.y + q.ny * e, q.z + q.nz * e, 1]; } }
  return [C.h[0] + l[0] * s + U[0] * u - n[0] * (C.off - .05), C.h[1] + l[1] * s + U[1] * u - n[1] * (C.off - .05), C.h[2] + l[2] * s + U[2] * u - n[2] * (C.off - .05), 0];
}
W9.holds = (H, C, dt) => {
  if (!H.p) { H.p = []; H.s = []; for (let i = 0; i < 4; i++) { H.p[i] = spot(i, C, 0); H.s[i] = null; } } const sp = Math.hypot(C.v[0], C.v[1], C.v[2]), go = sp > .1; H.still = go ? 0 : (H.still || 0) + dt;
  for (let i = 0; i < 4; i++) { if (C.edge && i < 2) { const e = C.edge[i]; H.p[i] = H.p[i].map((v, k) => k > 2 ? 1 : v + (e[k] - v) * Math.min(1, dt * 16)); H.s[i] = null; continue; }
    const m = H.s[i]; if (m) { m.t += dt / m.T; if (go && m.t < .6) m.b = spot(i, C, 1); const k = sstep(0, 1, Math.min(1, m.t)), o = Math.sin(Math.min(1, m.t) * Math.PI) * .06; for (let j = 0; j < 3; j++) H.p[i][j] = m.a[j] + (m.b[j] - m.a[j]) * k + C.n[j] * o; if (m.t >= 1) { H.p[i][3] = m.b[3]; H.s[i] = null; } continue; }
    const [s, u] = REST[i], p = H.p[i], dx = p[0] - C.h[0], dy = p[1] - C.h[1], dz = p[2] - C.h[2], a = dx * C.l[0] + dy * C.l[1] + dz * C.l[2] - s, b = dx * C.u[0] + dy * C.u[1] + dz * C.u[2] - u, w = dx * C.n[0] + dy * C.n[1] + dz * C.n[2], off = Math.hypot(a, b), far = off > .3 || Math.abs(w) > .42; if (!(far || off > .15 && go || H.still > .25 && off > .07) || !far && (H.s[i < 2 ? 1 - i : 5 - i] || i < 2 && H.s[3 - PAIR[i]])) continue;
    if (i < 2) H.n = (H.n || 0) + 1; H.s[i] = { t: 0, T: Math.max(.1, go ? .2 - sp * .035 : .22), a: p.slice(0, 3), b: spot(i, C, go) }; } return H;
};
/* ---------- the body on them ---------- */
const sin = Math.sin, cos = Math.cos;
pose('climbwall', { still: 1, quick: 34, turn: 13, ex: 'effort', set: { flat: 0, air: 1 }, f(A, t, a, s) {
  const G = s.grip, J = a.J, big = a.root.scale.y || 1, m = a.m; A.air = 1; A.flat = 0; A.gL = A.gR = .75; A.hipY = .5 / big - J.hip.rest.y; if (!G || !G.p) { const f = POSES.climbup.f; f(A, t, a, s); A.hipY = .5 / big - J.hip.rest.y; return; }
  const yw = a.yaw || 0, cy = cos(yw), sy = sin(yw), L = G.lean || 0, cl = cos(L), sl = sin(L), px = s.x, pz = s.y * ZS, py = s.ground + .5, q = (p) => { const dx = p[0] - px, dz = p[2] - pz, y = (p[1] - py) / big, x = (dx * cy - dz * sy) / big, z = (dx * sy + dz * cy) / big; return [x, y * cl + z * sl, -y * sl + z * cl]; };
  A.hipRx = L; A.tx = .05; for (let i = 0; i < 2; i++) { const n = i ? 'R' : 'L', p = q(G.p[i]), r = J['arm' + n].rest; reachAt(A, a, n, p[0] - r.x, p[1] - r.y, p[2] - r.z, i ? -.5 : .5); A['w' + n] = -.5; if (!G.p[i][3]) A['g' + n] = .3; }
  for (let i = 2; i < 4; i++) { const n = i > 2 ? 'R' : 'L', p = q(G.p[i]), u = p[0] - J['leg' + n].rest.x, v = p[1], w0 = p[2], ly = i > 2 ? -.6 : .6, u1 = u * cos(ly) - w0 * sin(ly), w = u * sin(ly) + w0 * cos(ly), d = clamp(Math.hypot(u, v, w0), Math.abs(m.t1 - m.t2) + .02, (m.t1 + m.t2) * .9985), kn = Math.PI - Math.acos(clamp((m.t1 * m.t1 + m.t2 * m.t2 - d * d) / (2 * m.t1 * m.t2), -1, 1)), B = m.t1 + m.t2 * cos(kn), lz = Math.asin(clamp(u1 / B, -.9, .9)); let lx = Math.atan2(w, v) - Math.atan2(-m.t2 * sin(kn), -B * cos(lz)); lx = Math.atan2(sin(lx), cos(lx)); A['l' + n + 'x'] = lx; A['l' + n + 'y'] = ly; A['l' + n + 'z'] = lz; A['s' + n] = kn; A['k' + n] = clamp(-(lx + kn + L) - .3, -1, 1); }
  A.hx = clamp(-.28 - (G.go || 0) * .22, -.6, .35); A.hy = clamp(-(G.side || 0) * .5, -.6, .6) + sin(t * .7) * .12;
} });
W9.face = (x, y, g, yaw) => { const z = y * ZS; let b = null, bd = 9; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = W9.ray(x, g + .5, z, sin(a), 0, cos(a), .7); if (q && Math.abs(q.ny) < .85 && q.d < bd) { bd = q.d; b = q; } } return b ? { yaw: Math.atan2(-b.nx, -b.nz), n: [b.nx, b.ny, b.nz] } : yaw == null ? null : { yaw, n: [-sin(yaw), 0, -cos(yaw)] }; };
const v9 = new THREE.Vector3(); W9.beside = (side, up) => { const a = LV.me; if (!a) return null; const c = S.camera, e = c.matrixWorld.elements, p = a.root.position; v9.set(p.x + e[0] * side, p.y + up + e[1] * side, p.z + e[2] * side).project(c); return v9.z > 1 ? null : { x: (v9.x + 1) / 2 * S.w, y: (1 - v9.y) / 2 * S.h }; };
}
