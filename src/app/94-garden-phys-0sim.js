/* A small rigid body simulation for balls, boxes, rolling cylinders and pins. Pure: no page, no garden, no randomness, no clock.
   gardenPhysWorld(options) makes a world out of callbacks; bodies are real 3D bodies (position, turn as a quaternion, speed, spin). Used by the loose things of the garden
   (94-garden-phys-1rules.js on) and by the mini games. How to use it, with examples: docs/dev/GARDEN_PHYSICS.md
   Units: x and z on the flat, h up, seconds. A grown person is 1.25 high. The quaternion b.q = [x, y, z, w] is three.js order with y up, so mesh.position.set(b.x, b.h, b.z), mesh.quaternion.fromArray(b.q).
   Only + - * / and Math.sqrt are used while stepping, so the same start gives the same run on every machine (when the callbacks do too). */
const GPH_STEP = 1 / 120, GPH_ITER = 6, GPH_SLOP = .003, GPH_VMAX = 14, GPH_WMAX = 60;

function _gphMass(b) {
  const m = b.m, S = b.shape; let x, y, z;
  if (S === 'ball') x = y = z = .4 * m * b.r * b.r;
  else if (S === 'box') { x = m / 3 * (b.hy * b.hy + b.hz * b.hz); y = m / 3 * (b.hx * b.hx + b.hz * b.hz); z = m / 3 * (b.hx * b.hx + b.hy * b.hy); }
  else { const r = b.rm; y = .5 * m * r * r; x = z = m * (r * r / 4 + b.hy * b.hy / 3); }
  b.im = b.kin || !(m > 0) || m === Infinity ? 0 : 1 / m; b.ix = b.im ? 1 / x : 0; b.iy = b.im ? 1 / y : 0; b.iz = b.im ? 1 / z : 0;
}
/* the turn as three axes (columns of the matrix) and the inverse inertia in the world */
function _gphTurn(b) {
  const Q = b.q, x = Q[0], y = Q[1], z = Q[2], w = Q[3], A = b.A;
  A[0] = 1 - 2 * (y * y + z * z); A[1] = 2 * (x * y + z * w); A[2] = 2 * (x * z - y * w); A[3] = 2 * (x * y - z * w); A[4] = 1 - 2 * (x * x + z * z); A[5] = 2 * (y * z + x * w); A[6] = 2 * (x * z + y * w); A[7] = 2 * (y * z - x * w); A[8] = 1 - 2 * (x * x + y * y);
  const I = b.I, p = b.ix, q = b.iy, r = b.iz;
  I[0] = p * A[0] * A[0] + q * A[3] * A[3] + r * A[6] * A[6]; I[1] = p * A[0] * A[1] + q * A[3] * A[4] + r * A[6] * A[7]; I[2] = p * A[0] * A[2] + q * A[3] * A[5] + r * A[6] * A[8];
  I[3] = p * A[1] * A[1] + q * A[4] * A[4] + r * A[7] * A[7]; I[4] = p * A[1] * A[2] + q * A[4] * A[5] + r * A[7] * A[8]; I[5] = p * A[2] * A[2] + q * A[5] * A[5] + r * A[8] * A[8];
}
/* a cylinder's radius at t along its axis (-hy..hy) */
function _gphRad(b, t) {
  const P = b.prof; if (!P) return b.r0 + (b.r1 - b.r0) * (t / b.hy + 1) / 2; const u = (t / b.hy + 1) / 2; if (u <= 0) return P[0][1];
  for (let i = 1; i < P.length; i++) if (u <= P[i][0]) { const a = P[i - 1], c = P[i], k = (u - a[0]) / (c[0] - a[0] || 1); return a[1] + (c[1] - a[1]) * k; } return P[P.length - 1][1];
}
/* the shape fields of anything solid: a body, somebody's legs, or a wall */
function _gphShape(b, o) {
  b.shape = o.shape || 'ball'; b.A = [1, 0, 0, 0, 1, 0, 0, 0, 1]; b.I = [0, 0, 0, 0, 0, 0]; b.hx = b.hy = b.hz = b.r = b.r0 = b.r1 = b.rm = 0; b.prof = null; b.pts = null;
  if (b.shape === 'ball') { b.r = o.r || .15; b.hy = b.r; b.R = b.r; b.rm = b.r; }
  else if (b.shape === 'box') { b.hx = o.hx || .2; b.hy = o.hy || .2; b.hz = o.hz || .2; b.R = Math.sqrt(b.hx * b.hx + b.hy * b.hy + b.hz * b.hz); b.r = Math.min(b.hx, b.hy, b.hz);
    const L = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) L.push([i * b.hx, j * b.hy, k * b.hz]); for (const i of [-1, 1]) for (const j of [-1, 1]) L.push([i * b.hx, j * b.hy, 0], [i * b.hx, 0, j * b.hz], [0, i * b.hy, j * b.hz]); b.pts = L; }
  else { b.shape = 'cyl'; b.hy = o.hy || .2; b.prof = o.prof || null; b.r0 = b.prof ? b.prof[0][1] : o.r0 ?? o.r ?? .2; b.r1 = b.prof ? b.prof[b.prof.length - 1][1] : o.r1 ?? o.r ?? b.r0;
    b.rm = b.prof ? b.prof.reduce((m, p) => Math.max(m, p[1]), 0) : Math.max(b.r0, b.r1); b.r = b.rm; b.R = Math.sqrt(b.hy * b.hy + b.rm * b.rm); }
  return b;
}
/* Something that never moves: {x, z, h0, h1, hx, hz, c, s} (a box turned on the flat: c = cos, s = sin of its turn, local x = (c, s) on (x, z)) or {x, z, h0, h1, round: r}. Make it once and hand the same object out again. */
function gardenPhysStill(o) {
  const b = _gphShape({}, o.round ? { shape: 'cyl', r: o.round, hy: (o.h1 - o.h0) / 2 } : { shape: 'box', hx: o.hx, hz: o.hz, hy: (o.h1 - o.h0) / 2 }), c = o.c ?? 1, s = o.s ?? 0, n = Math.sqrt(c * c + s * s) || 1;
  b.x = o.x; b.z = o.z; b.h = (o.h0 + o.h1) / 2; b.vx = b.vz = b.vh = b.wx = b.wy = b.wz = 0; b.A[0] = c / n; b.A[2] = s / n; b.A[6] = -s / n; b.A[8] = c / n; b.im = b.ix = b.iy = b.iz = 0; b.still = true; b.mu = o.mu ?? .6; b.e = o.e ?? .5; b.mat = o.mat || 'stone'; b.src = o.src || null; b.top = o.h1; return b;
}

function gardenPhysWorld(O = {}) {
  const W = { g: O.g ?? 9, bodies: [], movers: [], time: 0, left: 0, awake: 0, steps: 0, on: O.on || null, ground: O.ground || (() => 0), solid: O.solid || null, water: O.water || null, near: O.near || null, surface: O.surface || null, step1: O.step1 || GPH_STEP, iter: O.iter || GPH_ITER, floorMu: O.mu ?? .55 };
  const C = [], G = { h: 0, nx: 0, nh: 1, nz: 0, edge: 0, s: new Float64Array(4) }, EV = []; let nc = 0;
  const con = () => { if (nc < C.length) return C[nc++]; const c = { a: null, b: null, px: 0, ph: 0, pz: 0, nx: 0, nh: 0, nz: 0, d: 0, mu: 0, e: 0, bias: 0, jn: 0, ju: 0, jv: 0, i: 0, k: 0, ib: 0, vn: 0, max: 0, kind: 0 }; C.push(c); nc++; return c; };
  /* a touches b (or the ground when b is null): n points from b to a, d is how deep */
  const add = (a, b, px, ph, pz, nx, nh, nz, d, kind = 0) => { const c = con(); c.a = a; c.b = b; c.px = px; c.ph = ph; c.pz = pz; c.nx = nx; c.nh = nh; c.nz = nz; c.d = d; c.kind = kind; c.jn = c.ju = c.jv = 0; const f = a.sf; c.mu = b ? Math.sqrt(a.mu * b.mu) : Math.sqrt(a.mu * (kind ? .5 : f && f.mu != null ? f.mu : W.floorMu)); c.e = b ? Math.max(a.e, b.e) * (b.still ? .5 + b.e * .5 : 1) : a.e * (kind ? .8 : f && f.e != null ? f.e : .9); c.max = 0; return c; };
  const tell = (type, b, o) => { if (W.on) EV.push([type, b, o]); };

  W.wake = b => { if (b.kin || b.still || b.held) return; if (b.rest) { b.rest = 0; for (const o of W.bodies) if (o !== b && o.rest && !o.held) { const dx = o.x - b.x, dz = o.z - b.z, dh = o.h - b.h, R = o.R + b.R + .03; if (dh > 0 && dx * dx + dz * dz + dh * dh < R * R) W.wake(o); } tell('wake', b, {}); } b.calm = 0; };
  W.sleep = b => { b.rest = 1; b.calm = 0; b.vx = b.vh = b.vz = b.wx = b.wy = b.wz = 0; };
  W.body = o => { const b = _gphShape({ id: o.id ?? W.bodies.length, kind: o.kind || '', m: o.m ?? 1, e: o.bounce ?? .4, mu: o.mu ?? .5, roll: o.roll ?? .5, drag: o.drag ?? .02, float: o.float ?? 2, mat: o.mat || 'wood', x: o.x || 0, z: o.z || 0, h: o.h || 0, vx: o.vx || 0, vh: o.vh || 0, vz: o.vz || 0, wx: o.wx || 0, wy: o.wy || 0, wz: o.wz || 0, q: o.q ? o.q.slice() : [0, 0, 0, 1], kin: !!o.kin, still: false, held: false, rest: 0, calm: 0, air: 0, wet: 0, down: 0, slot: 0, slotAt: -1, hitAt: -9, touch: 0, sup: 0, sf: null, src: o.src || null, force: 0 }, o); _gphMass(b); _gphTurn(b); W.bodies.push(b); if (o.rest) b.rest = 1; b.down = b.shape !== 'ball' && b.A[4] < .7 ? 1 : 0; return b; };
  /* somebody's legs and body: pushes things, is never pushed. Move it with W.moveTo before stepping. force limits how hard it can push */
  W.mover = o => { const b = _gphShape({ id: o.id || 'mover', kind: 'mover', m: 0, e: o.bounce ?? .1, mu: o.mu ?? .3, mat: 'foot', x: o.x || 0, z: o.z || 0, h: (o.h || 0) + (o.tall ?? 1.2) / 2, vx: 0, vh: 0, vz: 0, wx: 0, wy: 0, wz: 0, q: [0, 0, 0, 1], kin: true, still: false, rest: 0, src: o.src || null, force: o.force ?? 60, push: 0, slot: 0, slotAt: -1, on: true, sf: null }, { shape: 'cyl', r: o.r ?? .2, hy: (o.tall ?? 1.2) / 2 }); _gphMass(b); W.movers.push(b); return b; };
  W.moveTo = (m, x, z, h, vx, vz) => { m.x = x; m.z = z; m.h = h + m.hy; m.vx = vx; m.vz = vz; };
  W.remove = b => { let i = W.bodies.indexOf(b); if (i >= 0) W.bodies.splice(i, 1); i = W.movers.indexOf(b); if (i >= 0) W.movers.splice(i, 1); };
  W.clear = () => { W.bodies.length = 0; W.movers.length = 0; };
  /* a knock: change of momentum (jx, jh, jz) at a point of the world (its middle when left out) */
  W.impulse = (b, jx, jh, jz, px = b.x, ph = b.h, pz = b.z) => { if (!b.im) return b; W.wake(b); b.calm = 0; b.vx += jx * b.im; b.vh += jh * b.im; b.vz += jz * b.im; const rx = px - b.x, rh = ph - b.h, rz = pz - b.z; spin(b, rh * jz - rz * jh, rz * jx - rx * jz, rx * jh - rh * jx, 1); return b; };
  W.throw = (b, vx, vh, vz, wx = 0, wy = 0, wz = 0) => { W.wake(b); b.calm = 0; b.vx = vx; b.vh = vh; b.vz = vz; b.wx = wx; b.wy = wy; b.wz = wz; return b; };
  W.place = (b, x, h, z, q) => { b.x = x; b.h = h; b.z = z; if (q) { b.q[0] = q[0]; b.q[1] = q[1]; b.q[2] = q[2]; b.q[3] = q[3]; } _gphTurn(b); b.down = b.shape !== 'ball' && b.A[4] < .7 ? 1 : 0; return b; };
  /* how high its middle is above what it stands on when it stands straight */
  W.lift = b => b.shape === 'ball' ? b.r : b.hy;
  /* how far its lowest point is under its middle, however it lies */
  W.low = b => { const A = b.A; if (b.shape === 'ball') return b.r; if (b.shape === 'box') return Math.abs(A[1]) * b.hx + Math.abs(A[4]) * b.hy + Math.abs(A[7]) * b.hz; const s = Math.sqrt(Math.max(0, 1 - A[4] * A[4])); return Math.abs(A[4]) * b.hy + s * (A[4] > 0 ? b.r0 : b.r1); };

  const spin = (b, tx, ty, tz, k) => { const I = b.I; b.wx += (I[0] * tx + I[1] * ty + I[2] * tz) * k; b.wy += (I[1] * tx + I[3] * ty + I[4] * tz) * k; b.wz += (I[2] * tx + I[4] * ty + I[5] * tz) * k; };

  /* the ground under a place: height, slope, and whether a step or an edge is near (then the points round it are looked at one by one) */
  const feel = (b, eps) => {
    const f = W.ground, x = b.x, z = b.z, h = b.h, g = G.h = f(x, z, h, b), s = G.s; s[0] = f(x + eps, z, h, b); s[1] = f(x - eps, z, h, b); s[2] = f(x, z + eps, h, b); s[3] = f(x, z - eps, h, b);
    const one = (p, m) => { const a = p - g, c = g - m; if (Math.abs(a - c) < eps * .3) return (a + c) / (2 * eps); if (a > .5 * eps && c > .5 * eps || a < -.5 * eps && c < -.5 * eps) return (Math.abs(a) < Math.abs(c) ? a : c) / eps; G.edge = 1; return (Math.abs(a) < Math.abs(c) ? a : c) / eps; };
    G.edge = 0; const gx = one(s[0], s[1]), gz = one(s[2], s[3]), n = 1 / Math.sqrt(1 + gx * gx + gz * gz); G.nx = -gx * n; G.nh = n; G.nz = -gz * n; G.gx = gx; G.gz = gz;
  };
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [.70710678, .70710678], [-.70710678, .70710678], [.70710678, -.70710678], [-.70710678, -.70710678]];
  const ballGround = b => {
    const eps = Math.max(.04, b.r * .95); feel(b, eps); const d = (G.h - b.h) * G.nh + b.r; if (d > -.002) { add(b, null, b.x - G.nx * b.r, b.h - G.nh * b.r, b.z - G.nz * b.r, G.nx, G.nh, G.nz, d); }
    if (!G.edge) return; const f = W.ground;
    for (let i = 0; i < 8; i++) { const D = DIR[i], q = i < 4 ? G.s[i] : f(b.x + D[0] * eps, b.z + D[1] * eps, b.h, b), flat = G.h + (G.gx * D[0] + G.gz * D[1]) * eps; if (q < flat + .02) continue;
      let lo = 0, hi = eps, top = q; for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2, hm = f(b.x + D[0] * m, b.z + D[1] * m, b.h, b); if (hm > flat + .02) { hi = m; top = hm; } else lo = m; }
      const dh = b.h - top; if (dh <= 0) { if (hi < b.r) add(b, null, b.x + D[0] * hi, b.h, b.z + D[1] * hi, -D[0], 0, -D[1], b.r - hi, 1); continue; }
      const L = Math.sqrt(hi * hi + dh * dh); if (L < b.r && L > 1e-6) add(b, null, b.x + D[0] * hi, top, b.z + D[1] * hi, -D[0] * hi / L, dh / L, -D[1] * hi / L, b.r - L, top - G.h > b.r * .5 ? 1 : 0); }
  };
  /* one point of a box or cylinder against the ground */
  const pointGround = (b, px, ph, pz) => {
    const g = G.edge ? W.ground(px, pz, b.h, b) : G.h + G.gx * (px - b.x) + G.gz * (pz - b.z), dep = g - ph; if (dep < -.002) return;
    if (dep < .13 || !G.edge) { add(b, null, px, ph, pz, G.nx, G.nh, G.nz, dep * G.nh); return; }
    let dx = b.x - px, dz = b.z - pz, L = Math.sqrt(dx * dx + dz * dz); if (L < .02) { add(b, null, px, ph, pz, 0, 1, 0, dep); return; } dx /= L; dz /= L; let lo = 0, hi = L; if (W.ground(b.x, b.z, b.h, b) - ph > .13) { add(b, null, px, ph, pz, 0, 1, 0, Math.min(dep, .1)); return; }
    for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (W.ground(px + dx * m, pz + dz * m, b.h, b) - ph > .13) lo = m; else hi = m; } add(b, null, px, ph, pz, dx, 0, dz, Math.min(.1, hi), 1);
  };
  /* eight points of a cylinder that matter for something on the side (-nx, -nh, -nz) */
  const rim = (b, nx, nh, nz, fn) => {
    const A = b.A, ax = A[3], ah = A[4], az = A[5], k = nx * ax + nh * ah + nz * az; let dx = -nx + k * ax, dh = -nh + k * ah, dz = -nz + k * az, L = Math.sqrt(dx * dx + dh * dh + dz * dz); if (L < .06) { dx = A[0]; dh = A[1]; dz = A[2]; } else { dx /= L; dh /= L; dz /= L; }
    const ex = ah * dz - az * dh, eh = az * dx - ax * dz, ez = ax * dh - ah * dx; for (let i = -1; i < 2; i += 2) { const r = i < 0 ? b.r0 : b.r1, cx = b.x + ax * b.hy * i, ch = b.h + ah * b.hy * i, cz = b.z + az * b.hy * i; fn(b, cx + dx * r, ch + dh * r, cz + dz * r); fn(b, cx + ex * r, ch + eh * r, cz + ez * r); fn(b, cx - ex * r, ch - eh * r, cz - ez * r); fn(b, cx - dx * r, ch - dh * r, cz - dz * r); }
    if (b.prof && Math.abs(k) < .95) { const t = b.belly ?? (b.belly = (() => { let m = b.prof[0]; for (const p of b.prof) if (p[1] > m[1]) m = p; return (m[0] * 2 - 1) * b.hy; })()); fn(b, b.x + ax * t + dx * b.rm, b.h + ah * t + dh * b.rm, b.z + az * t + dz * b.rm); }
  };
  const corners = (b, fn) => { const A = b.A; for (let i = 0; i < 8; i++) { const p = b.pts[i]; fn(b, b.x + A[0] * p[0] + A[3] * p[1] + A[6] * p[2], b.h + A[1] * p[0] + A[4] * p[1] + A[7] * p[2], b.z + A[2] * p[0] + A[5] * p[1] + A[8] * p[2]); } };
  const S = { d: 0, nx: 0, nz: 0 };
  const wallPoint = (b, px, ph, pz) => { const d = S.d + (px - b.x) * S.nx + (pz - b.z) * S.nz; if (d < 0) add(b, null, px, ph, pz, S.nx, 0, S.nz, -d, 1); };

  /* a ball (or any round place of radius r at c) against a box: closest point */
  const sphereBox = (a, r, cx, ch, cz, b, flip) => {
    const A = b.A, dx = cx - b.x, dh = ch - b.h, dz = cz - b.z, lx = dx * A[0] + dh * A[1] + dz * A[2], ly = dx * A[3] + dh * A[4] + dz * A[5], lz = dx * A[6] + dh * A[7] + dz * A[8];
    const qx = lx < -b.hx ? -b.hx : lx > b.hx ? b.hx : lx, qy = ly < -b.hy ? -b.hy : ly > b.hy ? b.hy : ly, qz = lz < -b.hz ? -b.hz : lz > b.hz ? b.hz : lz; let nx = lx - qx, ny = ly - qy, nz = lz - qz, L = nx * nx + ny * ny + nz * nz, d, px = qx, py = qy, pz = qz;
    if (L >= r * r) return 0;
    if (L > 1e-10) { L = Math.sqrt(L); nx /= L; ny /= L; nz /= L; d = r - L; }
    else { const ex = b.hx - Math.abs(lx), ey = b.hy - Math.abs(ly), ez = b.hz - Math.abs(lz); nx = ny = nz = 0; if (ex < ey && ex < ez) { nx = lx < 0 ? -1 : 1; d = r + ex; } else if (ey < ez) { ny = ly < 0 ? -1 : 1; d = r + ey; } else { nz = lz < 0 ? -1 : 1; d = r + ez; } }
    const wx = A[0] * nx + A[3] * ny + A[6] * nz, wh = A[1] * nx + A[4] * ny + A[7] * nz, wz = A[2] * nx + A[5] * ny + A[8] * nz, X = b.x + A[0] * px + A[3] * py + A[6] * pz, H = b.h + A[1] * px + A[4] * py + A[7] * pz, Z = b.z + A[2] * px + A[5] * py + A[8] * pz;
    if (flip) add(b, a, X, H, Z, -wx, -wh, -wz, d); else add(a, b, X, H, Z, wx, wh, wz, d); return 1;
  };
  const sphereCyl = (a, r, cx, ch, cz, b, flip) => {
    const A = b.A, dx = cx - b.x, dh = ch - b.h, dz = cz - b.z, t = dx * A[3] + dh * A[4] + dz * A[5]; let ox = dx - t * A[3], oh = dh - t * A[4], oz = dz - t * A[5], p = Math.sqrt(ox * ox + oh * oh + oz * oz); if (p > 1e-6) { ox /= p; oh /= p; oz /= p; } else { ox = A[0]; oh = A[1]; oz = A[2]; }
    const u = t < -b.hy ? -b.hy : t > b.hy ? b.hy : t, R = _gphRad(b, u), sg = t < 0 ? -1 : 1; let nx, nh, nz, d, qt = u, qp = p < R ? p : R;
    if (Math.abs(t) <= b.hy && p > R) { d = r - (p - R); if (d <= 0) return 0; nx = ox; nh = oh; nz = oz; }
    else if (Math.abs(t) > b.hy) { const et = t - u, ep = p > R ? p - R : 0, L = Math.sqrt(et * et + ep * ep); d = r - L; if (d <= 0) return 0; const kt = L > 1e-6 ? et / L : sg, kp = L > 1e-6 ? ep / L : 0; nx = A[3] * kt + ox * kp; nh = A[4] * kt + oh * kp; nz = A[5] * kt + oz * kp; }
    else { const pr = R - p, pa = b.hy - Math.abs(t); if (pa < pr && !b.kin) { d = r + pa; nx = A[3] * sg; nh = A[4] * sg; nz = A[5] * sg; qt = b.hy * sg; } else { d = r + pr; nx = ox; nh = oh; nz = oz; qp = R; } }
    const X = b.x + A[3] * qt + ox * qp, H = b.h + A[4] * qt + oh * qp, Z = b.z + A[5] * qt + oz * qp; if (flip) add(b, a, X, H, Z, -nx, -nh, -nz, d); else add(a, b, X, H, Z, nx, nh, nz, d); return 1;
  };
  /* is a point of a inside b? The way out is judged by where a's middle is, so thin walls push back on the right side */
  const pointIn = (a, px, ph, pz, b) => {
    const A = b.A, dx = px - b.x, dh = ph - b.h, dz = pz - b.z, ly = dx * A[3] + dh * A[4] + dz * A[5]; if (ly < -b.hy || ly > b.hy) return; const ex = a.x - b.x, eh = a.h - b.h, ez = a.z - b.z, cy = ex * A[3] + eh * A[4] + ez * A[5];
    if (b.shape === 'box') {
      const lx = dx * A[0] + dh * A[1] + dz * A[2]; if (lx < -b.hx || lx > b.hx) return; const lz = dx * A[6] + dh * A[7] + dz * A[8]; if (lz < -b.hz || lz > b.hz) return;
      const cx = ex * A[0] + eh * A[1] + ez * A[2], cz = ex * A[6] + eh * A[7] + ez * A[8]; let best = 9, k = -1, sg = 1; const see = (c, h, l, i) => { const s = c < 0 ? -1 : 1, d = h - s * l; if (Math.abs(c) > h * .98 && d < best) { best = d; k = i; sg = s; } }; see(cx, b.hx, lx, 0); see(cy, b.hy, ly, 1); see(cz, b.hz, lz, 2);
      if (k < 0) { const s2 = (c, h, l, i) => { const s = c < 0 ? -1 : 1, d = h - s * l; if (d < best) { best = d; k = i; sg = s; } }; s2(cx, b.hx, lx, 0); s2(cy, b.hy, ly, 1); s2(cz, b.hz, lz, 2); }
      add(a, b, px, ph, pz, A[k * 3] * sg, A[k * 3 + 1] * sg, A[k * 3 + 2] * sg, best); return;
    }
    let ox = dx - ly * A[3], oh = dh - ly * A[4], oz = dz - ly * A[5]; const p = Math.sqrt(ox * ox + oh * oh + oz * oz), R = _gphRad(b, ly); if (p > R) return; const s = cy < 0 ? -1 : 1, pa = b.hy - s * ly, pr = R - p;
    if (Math.abs(cy) > b.hy * .98 && pa < .2 || pa < pr || p < 1e-5) add(a, b, px, ph, pz, A[3] * s, A[4] * s, A[5] * s, pa); else add(a, b, px, ph, pz, ox / p, oh / p, oz / p, pr);
  };
  const manyIn = (a, b) => { const A = a.A; if (a.shape === 'box') { for (let i = 0; i < a.pts.length; i++) { const p = a.pts[i]; pointIn(a, a.x + A[0] * p[0] + A[3] * p[1] + A[6] * p[2], a.h + A[1] * p[0] + A[4] * p[1] + A[7] * p[2], a.z + A[2] * p[0] + A[5] * p[1] + A[8] * p[2], b); } }
    else { let nx = a.x - b.x, nh = a.h - b.h, nz = a.z - b.z; const L = Math.sqrt(nx * nx + nh * nh + nz * nz) || 1; rim(a, nx / L, nh / L, nz / L, (c, x, h, z) => pointIn(c, x, h, z, b)); } };
  const cylCyl = (a, b) => {
    const A = a.A, B = b.A, ux = A[3], uh = A[4], uz = A[5], wx = B[3], wh = B[4], wz = B[5], rx = a.x - b.x, rh = a.h - b.h, rz = a.z - b.z, k = ux * wx + uh * wh + uz * wz, d1 = ux * rx + uh * rh + uz * rz, d2 = wx * rx + wh * rh + wz * rz, den = 1 - k * k; let s, t; const cl = (v, h) => v < -h ? -h : v > h ? h : v;
    if (den > .02) { s = cl((k * d2 - d1) / den, a.hy); t = cl(d2 + s * k, b.hy); s = cl(t * k - d1, a.hy); }
    else { const lo = Math.max(-a.hy, -d1 - b.hy), hi = Math.min(a.hy, -d1 + b.hy); s = cl(lo <= hi ? (lo + hi) / 2 : -d1, a.hy); t = cl(d2 + s * k, b.hy); }
    let nx = rx + ux * s - wx * t, nh = rh + uh * s - wh * t, nz = rz + uz * s - wz * t; const L = Math.sqrt(nx * nx + nh * nh + nz * nz), ra = _gphRad(a, s), rb = _gphRad(b, t); if (L >= ra + rb) return 0; if (L < 1e-5) { nx = 1; nh = nz = 0; } else { nx /= L; nh /= L; nz /= L; }
    if (Math.abs(nx * ux + nh * uh + nz * uz) > .75 && Math.abs(s) > a.hy * .98 || Math.abs(nx * wx + nh * wh + nz * wz) > .75 && Math.abs(t) > b.hy * .98) return 0;
    add(a, b, b.x + wx * t + nx * rb, b.h + wh * t + nh * rb, b.z + wz * t + nz * rb, nx, nh, nz, ra + rb - L); return 1;
  };
  const boxCyl = (a, b, flip) => { /* a = box, b = cylinder: the nearest place of the cylinder's axis to the box */
    const A = a.A, B = b.A; let t = (a.x - b.x) * B[3] + (a.h - b.h) * B[4] + (a.z - b.z) * B[5], cx, ch, cz; t = t < -b.hy ? -b.hy : t > b.hy ? b.hy : t;
    for (let i = 0; i < 3; i++) { cx = b.x + B[3] * t; ch = b.h + B[4] * t; cz = b.z + B[5] * t; const dx = cx - a.x, dh = ch - a.h, dz = cz - a.z, lx = dx * A[0] + dh * A[1] + dz * A[2], ly = dx * A[3] + dh * A[4] + dz * A[5], lz = dx * A[6] + dh * A[7] + dz * A[8], qx = lx < -a.hx ? -a.hx : lx > a.hx ? a.hx : lx, qy = ly < -a.hy ? -a.hy : ly > a.hy ? a.hy : ly, qz = lz < -a.hz ? -a.hz : lz > a.hz ? a.hz : lz;
      const X = a.x + A[0] * qx + A[3] * qy + A[6] * qz - b.x, H = a.h + A[1] * qx + A[4] * qy + A[7] * qz - b.h, Z = a.z + A[2] * qx + A[5] * qy + A[8] * qz - b.z, n = X * B[3] + H * B[4] + Z * B[5]; t = n < -b.hy ? -b.hy : n > b.hy ? b.hy : n; if (i === 2 && Math.abs(n) > b.hy && !b.kin) return; }
    sphereBox(b, _gphRad(b, t), b.x + B[3] * t, b.h + B[4] * t, b.z + B[5] * t, a, flip);
  };
  const pair = (a, b) => {
    const dx = a.x - b.x, dz = a.z - b.z, dh = a.h - b.h, R = a.R + b.R; if (dx * dx + dz * dz + dh * dh >= R * R) return;
    if (a.shape === 'ball') { if (b.shape === 'ball') { const L = Math.sqrt(dx * dx + dz * dz + dh * dh), nx = L > 1e-6 ? dx / L : 0, nh = L > 1e-6 ? dh / L : 1, nz = L > 1e-6 ? dz / L : 0; add(a, b, b.x + nx * b.r, b.h + nh * b.r, b.z + nz * b.r, nx, nh, nz, R - L); } else if (b.shape === 'box') sphereBox(a, a.r, a.x, a.h, a.z, b, false); else sphereCyl(a, a.r, a.x, a.h, a.z, b, false); return; }
    if (b.shape === 'ball') { if (a.shape === 'box') sphereBox(b, b.r, b.x, b.h, b.z, a, true); else sphereCyl(b, b.r, b.x, b.h, b.z, a, true); return; }
    if (a.shape === 'cyl' && b.shape === 'cyl') { cylCyl(a, b); if (b.kin) return; } else if (a.shape === 'cyl') boxCyl(b, a, false); else if (b.shape === 'cyl') { boxCyl(a, b, true); if (b.kin) return; }
    manyIn(a, b); if (!a.kin) manyIn(b, a);
  };
  /* does this touch that right now? For placing things and for games */
  W.touching = (a, b) => { const n = nc; pair(a, b); const r = nc > n; nc = n; return r; };

  /* the solver works on flat arrays: every body in reach gets six numbers of speed in V (place 0 = the ground and everything that cannot move), every touch three rows of 16 in J */
  let V = new Float64Array(6 * 64), J = new Float64Array(48 * 64), slots = 1; const HELD = [];
  const slot = b => { if (!b || !b.im || b.rest) { if (!b || !(b.vx || b.vz || b.vh)) return 0; } if (b.slotAt === W.steps) return b.slot; b.slotAt = W.steps; const k = b.slot = slots++; if (V.length < slots * 6) { const N = new Float64Array(V.length * 2); N.set(V); V = N; } HELD[k] = b; const o = k * 6; V[o] = b.vx; V[o + 1] = b.vh; V[o + 2] = b.vz; V[o + 3] = b.wx; V[o + 4] = b.wy; V[o + 5] = b.wz; return k; };
  /* one row: along n through the touching place. 0-2 n, 3-5 turn arm of a, 6-8 its answer, 9-11 arm of b, 12-14 its answer, 15 one over the sum */
  const row = (o, a, b, c, nx, nh, nz) => {
    let k = 0; J[o] = nx; J[o + 1] = nh; J[o + 2] = nz; let I = a.I, rx = c.px - a.x, rh = c.ph - a.h, rz = c.pz - a.z, x = rh * nz - rz * nh, y = rz * nx - rx * nz, z = rx * nh - rh * nx, p, q, r; J[o + 3] = x; J[o + 4] = y; J[o + 5] = z; J[o + 6] = p = I[0] * x + I[1] * y + I[2] * z; J[o + 7] = q = I[1] * x + I[3] * y + I[4] * z; J[o + 8] = r = I[2] * x + I[4] * y + I[5] * z; k = a.im + x * p + y * q + z * r;
    if (c.ib) { I = b.I; rx = c.px - b.x; rh = c.ph - b.h; rz = c.pz - b.z; x = rh * nz - rz * nh; y = rz * nx - rx * nz; z = rx * nh - rh * nx; J[o + 9] = x; J[o + 10] = y; J[o + 11] = z; J[o + 12] = p = I[0] * x + I[1] * y + I[2] * z; J[o + 13] = q = I[1] * x + I[3] * y + I[4] * z; J[o + 14] = r = I[2] * x + I[4] * y + I[5] * z; k += c.ib + x * p + y * q + z * r; }
    J[o + 15] = k > 1e-9 ? 1 / k : 1;
  };
  const speed = (o, i, j, ib) => { let v = J[o] * (V[i] - V[j]) + J[o + 1] * (V[i + 1] - V[j + 1]) + J[o + 2] * (V[i + 2] - V[j + 2]) + J[o + 3] * V[i + 3] + J[o + 4] * V[i + 4] + J[o + 5] * V[i + 5]; if (ib) v -= J[o + 9] * V[j + 3] + J[o + 10] * V[j + 4] + J[o + 11] * V[j + 5]; return v; };
  const push = (o, i, j, ia, ib, g) => { const a = g * ia; V[i] += J[o] * a; V[i + 1] += J[o + 1] * a; V[i + 2] += J[o + 2] * a; V[i + 3] += J[o + 6] * g; V[i + 4] += J[o + 7] * g; V[i + 5] += J[o + 8] * g; if (ib) { const b = g * ib; V[j] -= J[o] * b; V[j + 1] -= J[o + 1] * b; V[j + 2] -= J[o + 2] * b; V[j + 3] -= J[o + 12] * g; V[j + 4] -= J[o + 13] * g; V[j + 5] -= J[o + 14] * g; } };
  const ready = (c, o, dt) => {
    const a = c.a, b = c.b, nx = c.nx, nh = c.nh, nz = c.nz; c.ib = b && !b.rest ? b.im : 0; c.i = slot(a) * 6; c.k = slot(b) * 6; let ux, uh, uz; if (Math.abs(nh) < .7) { const l = 1 / Math.sqrt(nx * nx + nz * nz); ux = -nz * l; uh = 0; uz = nx * l; } else { const l = 1 / Math.sqrt(nh * nh + nx * nx); ux = nh * l; uh = -nx * l; uz = 0; }
    row(o, a, b, c, nx, nh, nz); row(o + 16, a, b, c, ux, uh, uz); row(o + 32, a, b, c, nh * uz - nz * uh, nz * ux - nx * uz, nx * uh - nh * ux);
    const vn = c.vn = speed(o, c.i, c.k, c.ib); c.bias = vn < -.3 ? -c.e * vn : 0; c.max = b && b.kin && b.force ? b.force * dt : 1e9;
  };
  const solve = dt => {
    if (J.length < nc * 48) J = new Float64Array(nc * 96); slots = 1; let most = Math.min(4, W.iter); for (let i = 0; i < nc; i++) { ready(C[i], i * 48, dt); if (C[i].ib) most = W.iter; }
    for (let it = 0; it < most; it++) for (let n = 0, o = 0; n < nc; n++, o += 48) { const c = C[n], i = c.i, k = c.k, ia = c.a.im, ib = c.ib;
      let was = c.jn, j = was + (c.bias - speed(o, i, k, ib)) * J[o + 15]; j = j < 0 ? 0 : j > c.max ? c.max : j; c.jn = j; if (j !== was) push(o, i, k, ia, ib, j - was);
      const lim = c.mu * j; if (lim > 0 || c.ju || c.jv) { was = c.ju; j = was - speed(o + 16, i, k, ib) * J[o + 31]; j = j > lim ? lim : j < -lim ? -lim : j; c.ju = j; push(o + 16, i, k, ia, ib, j - was); was = c.jv; j = was - speed(o + 32, i, k, ib) * J[o + 47]; j = j > lim ? lim : j < -lim ? -lim : j; c.jv = j; push(o + 32, i, k, ia, ib, j - was); } }
    for (let k = 1; k < slots; k++) { const b = HELD[k], o = k * 6; if (!b.im || b.rest) continue; b.vx = V[o]; b.vh = V[o + 1]; b.vz = V[o + 2]; b.wx = V[o + 3]; b.wy = V[o + 4]; b.wz = V[o + 5]; }
  };

  const wetIn = (b, dt) => {
    const w = W.water(b.x, b.z, b.h, b); if (!w) { b.wet = 0; return; } const was = b.wet, top = b.h + (b.shape === 'ball' ? b.r : b.R); if (b.h - (b.shape === 'ball' ? b.r : b.R) > w.h) { b.wet = 0; return; }
    let sub = 0; const lift = W.g * dt / Math.max(.05, b.float), one = (px, ph, pz, size, share) => { let k = (w.h - ph) / size + .5; k = k < 0 ? 0 : k > 1 ? 1 : k; sub += k * share; if (k > 0) { const j = b.m * lift * share * k, rx = px - b.x, rz = pz - b.z; b.vh += j * b.im; if (rx || rz) spin(b, -rz * j, 0, rx * j, 1); } };
    if (b.shape === 'ball') one(b.x, b.h, b.z, 2 * b.r, 1);
    else if (b.shape === 'box') { const A = b.A, s = Math.max(.06, W.low(b)); for (let i = 0; i < 8; i++) { const p = b.pts[i], k = .55; one(b.x + (A[0] * p[0] + A[3] * p[1] + A[6] * p[2]) * k, b.h + (A[1] * p[0] + A[4] * p[1] + A[7] * p[2]) * k, b.z + (A[2] * p[0] + A[5] * p[1] + A[8] * p[2]) * k, s, .125); } }
    else { const A = b.A, s = b.r * 1.6; for (let i = -1; i < 2; i += 2) for (let j = -1; j < 2; j += 2) one(b.x + A[3] * b.hy * .6 * i + A[0] * b.r * .5 * j, b.h + A[4] * b.hy * .6 * i + A[1] * b.r * .5 * j, b.z + A[5] * b.hy * .6 * i + A[2] * b.r * .5 * j, s, .25); }
    b.wet = sub; if (sub > 0) { if (!was && b.vh < -.6) tell('splash', b, { v: Math.sqrt(b.vx * b.vx + b.vh * b.vh + b.vz * b.vz), x: b.x, z: b.z, h: w.h }); const k = 1 / (1 + dt * (1.1 + 1.2 * sub)), size = b.shape === 'ball' ? 2 * b.r : 2 * b.R, fl = b.float < 1 ? b.float : 1, kv = 1 / (1 + dt * (3.2 * sub + 1.1 * Math.sqrt(W.g / (fl * size)) * Math.min(1, sub / fl))); const fx = w.fx || 0, fz = w.fz || 0; b.vx = fx + (b.vx - fx) * k; b.vz = fz + (b.vz - fz) * k; b.vh *= kv; const kw = 1 / (1 + dt * 2.2 * sub); b.wx *= kw; b.wy *= kw; b.wz *= kw; }
  };

  const one = dt => {
    const B = W.bodies; nc = 0; W.steps++; let live = 0; for (let i = 0; i < B.length; i++) { const b = B[i]; if (b.rest || b.held || b.kin) continue; live++; b.touch = 0; b.sup = 0; b.vh -= W.g * dt; if (W.water) wetIn(b, dt); if (W.surface && !(W.steps + i & 7) || !b.sf) b.sf = W.surface ? W.surface(b.x, b.z, b.h, b) : null; }
    W.awake = live; if (!live && !W.movers.length) return;
    for (let i = 0; i < W.movers.length; i++) { const m = W.movers[i]; if (!m.on) continue; for (let j = 0; j < B.length; j++) { const b = B[j]; if (b.held) continue; const dx = b.x - m.x, dz = b.z - m.z, R = b.R + m.rm + .02; if (dx * dx + dz * dz > R * R || Math.abs(b.h - m.h) > b.R + m.hy) continue; if (!b.rest) pair(b, m); else if (m.vx * m.vx + m.vz * m.vz > 1e-4 && m.vx * dx + m.vz * dz > 0 && W.touching(b, m)) { W.wake(b); if (!b.sf && W.surface) b.sf = W.surface(b.x, b.z, b.h, b); pair(b, m); } } }
    for (let i = 0; i < B.length; i++) { const b = B[i]; if (b.rest || b.held || b.kin) continue;
      if (b.shape === 'ball') ballGround(b); else { feel(b, Math.max(.08, b.r * .8)); if (G.edge || G.h + (Math.abs(G.gx) + Math.abs(G.gz)) * b.R > b.h - b.R - .02) { if (b.shape === 'box') corners(b, pointGround); else rim(b, G.nx, G.nh, G.nz, pointGround); } }
      if (W.solid) { const s = W.solid(b.x, b.z, b.h, b, b.R); if (s && s.d < b.R) { if (b.shape === 'ball') { if (s.d < b.r) add(b, null, b.x - s.nx * b.r, b.h, b.z - s.nz * b.r, s.nx, 0, s.nz, Math.min(b.r - s.d, .2), 1); } else { S.d = s.d; S.nx = s.nx; S.nz = s.nz; if (b.shape === 'box') corners(b, wallPoint); else rim(b, s.nx, 0, s.nz, wallPoint); } } }
      if (W.near) { const L = W.near(b.x, b.z, b.R, b); if (L) for (let k = 0; k < L.length; k++) pair(b, L[k]); }
      for (let j = 0; j < B.length; j++) { if (j === i) continue; const o = B[j]; if (o.held) continue; if (!o.rest && !o.kin && j < i) continue; const dx = b.x - o.x, dz = b.z - o.z, R = b.R + o.R; if (dx * dx + dz * dz >= R * R) continue; const n = nc; pair(b, o); if (o.rest && nc > n) { let hard = 0; for (let k = n; k < nc; k++) { const c = C[k], v = (b.vx * c.nx + b.vh * c.nh + b.vz * c.nz) * (c.a === b ? -1 : 1), t = Math.abs(b.vx) + Math.abs(b.vz); if (v > .12 + W.g * dt * 1.5 || t > .15 && Math.abs(c.nh) < .6) hard = 1; } if (hard) W.wake(o); } } }
    for (let i = 0; i < nc; i++) { const c = C[i]; if (c.b && c.b.im && c.a.rest) { const t = c.a; c.a = c.b; c.b = t; c.nx = -c.nx; c.nh = -c.nh; c.nz = -c.nz; } }
    if (nc) solve(dt);
    for (let i = 0; i < nc; i++) { const c = C[i], a = c.a, b = c.b; a.sup++; a.touch = c.nh > .5 ? 1 : a.touch || 2; if (b && !b.still) b.sup += 3; if (b && b.im) a.sup += 3; if (b && !b.still) b.touch = c.nh < -.5 ? 1 : b.touch || 2; if (b && b.kin) b.push += c.jn;
      const hard = -c.vn; if (hard > .45 && c.jn > 0 && W.on) { if (a.im && W.time - a.hitAt > .07) { a.hitAt = W.time; tell('hit', a, { v: hard, x: c.px, h: c.ph, z: c.pz, nh: c.nh, other: b, wall: c.kind === 1 || !!(b && b.still) }); } else if (b && b.im && W.time - b.hitAt > .07) { b.hitAt = W.time; tell('hit', b, { v: hard, x: c.px, h: c.ph, z: c.pz, nh: -c.nh, other: a, wall: false }); } }
      const over = c.d - GPH_SLOP; if (over > 0) { const ia = a.im, ib = b && !b.rest ? b.im : 0, sum = ia + ib; if (sum) { const k = Math.min(.05, over * (b && b.kin ? .25 : .35)) / sum; if (ia) { a.x += c.nx * k * ia; a.h += c.nh * k * ia; a.z += c.nz * k * ia; } if (ib) { b.x -= c.nx * k * ib; b.h -= c.nh * k * ib; b.z -= c.nz * k * ib; } } } }
    for (let i = 0; i < B.length; i++) { const b = B[i]; if (b.rest || b.held || b.kin) continue; const f = b.sf, on = b.touch === 1; b.air = b.touch ? 0 : b.air + dt;
      if (on && !b.wet) { const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), w = Math.sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz), round = b.shape === 'ball' || b.shape === 'cyl' && b.A[4] < .1 && b.A[4] > -.1, a = b.roll * (f && f.roll != null ? f.roll : 1) * dt; if (round) { const k = v > a ? 1 - a / v : 0; if (v > a || w * b.r < a * 2) { b.vx *= k; b.vz *= k; b.wx *= k; b.wz *= k; } b.wy *= 1 / (1 + dt * 1.2); } else { const k = 1 / (1 + dt * 1.5); b.wx *= k; b.wy *= k; b.wz *= k; } }
      const air = 1 / (1 + dt * b.drag); b.vx *= air; b.vz *= air; b.wx *= air; b.wy *= air; b.wz *= air;
      let v2 = b.vx * b.vx + b.vh * b.vh + b.vz * b.vz, w2 = b.wx * b.wx + b.wy * b.wy + b.wz * b.wz; if (!(v2 < 1e6) || !(w2 < 1e8)) { W.sleep(b); continue; } if (v2 > GPH_VMAX * GPH_VMAX) { const k = GPH_VMAX / Math.sqrt(v2); b.vx *= k; b.vh *= k; b.vz *= k; } if (w2 > GPH_WMAX * GPH_WMAX) { const k = GPH_WMAX / Math.sqrt(w2); b.wx *= k; b.wy *= k; b.wz *= k; }
      b.x += b.vx * dt; b.h += b.vh * dt; b.z += b.vz * dt; const q = b.q, hx = b.wx * dt / 2, hy = b.wy * dt / 2, hz = b.wz * dt / 2, x = q[0], y = q[1], z = q[2], w = q[3]; q[0] = x + hx * w + hy * z - hz * y; q[1] = y + hy * w + hz * x - hx * z; q[2] = z + hz * w + hx * y - hy * x; q[3] = w - hx * x - hy * y - hz * z; const n = 1 / Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]); q[0] *= n; q[1] *= n; q[2] *= n; q[3] *= n; _gphTurn(b);
      if (b.shape !== 'ball') { const d = b.A[4] < .7 ? 1 : 0; if (d !== b.down) { b.down = d; tell(d ? 'topple' : 'stand', b, {}); } }
      if (v2 + w2 * b.r * b.r * .5 < .0016 + (b.touch ? W.g * dt * W.g * dt : 0) && (b.touch || b.wet)) { b.calm += dt; if (b.calm > .45 && !b.wet && b.shape !== 'ball' && b.sup < (b.shape === 'cyl' && Math.abs(b.A[4]) < .1 ? 2 : 3)) { const A = b.A, s = A[4] < 0 ? -.5 : .5; b.wx += A[5] * s; b.wz -= A[3] * s; b.calm = .2; } else if (b.calm > .45) { W.sleep(b); tell('stop', b, { x: b.x, h: b.h, z: b.z }); } } else b.calm = 0; }
    W.time += dt;
  };
  const flush = () => { for (let i = 0; i < EV.length; i++) W.on(EV[i][0], EV[i][1], EV[i][2]); EV.length = 0; };
  /* let time pass: whole fixed steps, never more than `most` at once. What is left over is kept in W.left (0..1 step) */
  W.step = (dt, most = 12) => { W.left += dt; let n = 0; for (const m of W.movers) m.push = 0; while (W.left >= W.step1 && n < most) { W.left -= W.step1; one(W.step1); n++; } if (W.left > W.step1) W.left = 0; if (EV.length) flush(); return n; };
  /* run until everything is still (or for so many seconds): for judging a throw before it is seen */
  W.run = (max = 20) => { let t = 0; const n = W.step1; while (t < max) { one(n); t += n; if (!W.awake) break; } if (EV.length) flush(); return t; };
  /* the state of a body in plain numbers, and back. The same numbers give the same run */
  W.save = b => [b.x, b.h, b.z, ...b.q, b.vx, b.vh, b.vz, b.wx, b.wy, b.wz, b.rest];
  W.load = (b, r) => { b.x = r[0]; b.h = r[1]; b.z = r[2]; for (let i = 0; i < 4; i++) b.q[i] = r[3 + i]; b.vx = r[7]; b.vh = r[8]; b.vz = r[9]; b.wx = r[10]; b.wy = r[11]; b.wz = r[12]; b.rest = r[13] ? 1 : 0; b.calm = 0; b.sf = null; _gphTurn(b); b.down = b.shape !== 'ball' && b.A[4] < .7 ? 1 : 0; return b; };
  return W;
}
if (typeof window !== 'undefined') { window.gardenPhysWorld = gardenPhysWorld; window.gardenPhysStill = gardenPhysStill; }
