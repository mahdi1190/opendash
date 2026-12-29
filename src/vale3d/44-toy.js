/* ============================================================
   THE SOFT FORM AND THE FACE. What the animal folk, the pets and the small life are modelled with.
     const T = V.toy;
     T.E(x, y, z, a, b, c, k, rx, ry, rz)     an egg: its middle, its half sizes, how far it melts into the rest. Away from the middle line it is there twice, left and right (T.one(...): only once)
     T.L(x0, y0, z0, x1, y1, z1, r0, r1, k)   a limb from here to there, thick r0 to r1
     T.no(shape)                              the same shape taken away
     T.soft(key, { at, n, R, list, marks })   one skin over all of them, seen from the point 'at' (every corner must be in its sight): kept by its key. n: how fine (n*n*12 triangles).
                                              marks: [f(x, y, z), ...]  above nought is another colour, cut along its line: patch 1, patch 2 ...
     T.put(kit, soft, [colours], o)           into any kit; o as the kit's own, and grad [foot, crown] (how light), ao (how much the hollows darken)
     T.face(actor, joint, soft, look)         eyes, brows and mouth, drawn on the skin itself as one picture: they stay sharp at any size and one draw is a whole face
                                              look: { eye: [x, y, r, tall], iris, white, lid, line, brow, pupil: 'round|slit|bar', ir, lash, mouth: [y, w, kind 0 plain 1 muzzle 2 broad], own: { lid, br, by, bl, cur, low, mw, open } }
     T.live(actor, dt, t)                     moves that face by the look they have on (V.express, EXPR), their words, their blinks and where they glance
   ============================================================ */
{
const T = V.toy = {}, KEEP = new Map(), CUBE = new Map(), PI = Math.PI, abs = Math.abs;
/* ---------- shapes ---------- */
const E = T.E = (x, y, z, a, b, c, k, rx, ry, rz) => { const s = { x, y, z, a, b: b == null ? a : b, c: c == null ? a : c, k: k || 0, two: abs(x) > 1e-4 || rz || ry ? 1 : 0 }; if (rx || ry || rz) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)).elements; s.m = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]; } return s; };
const L = T.L = (x0, y0, z0, x1, y1, z1, r0, r1, k) => ({ x: x0, y: y0, z: z0, X: x1 - x0, Y: y1 - y0, Z: z1 - z0, r0, r1: r1 == null ? r0 : r1, k: k || 0, q: 1 / ((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2), two: abs(x0) > 1e-4 || abs(x1) > 1e-4 ? 1 : 0 });
T.no = (s) => { s.no = 1; return s; }; T.one = (s) => { s.two = 0; return s; };
const far1 = (s, x, y, z) => {
  x -= s.x; y -= s.y; z -= s.z; if (s.q) { const h = clamp((x * s.X + y * s.Y + z * s.Z) * s.q, 0, 1); return Math.hypot(x - s.X * h, y - s.Y * h, z - s.Z * h) - s.r0 - (s.r1 - s.r0) * h; }
  const m = s.m; if (m) { const a = m[0] * x + m[1] * y + m[2] * z, b = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = a; y = b; } x /= s.a; y /= s.b; z /= s.c; const p = Math.sqrt(x * x + y * y + z * z), g = Math.sqrt((x / s.a) ** 2 + (y / s.b) ** 2 + (z / s.c) ** 2); return g < 1e-5 ? -Math.min(s.a, s.b, s.c) : p * (p - 1) / g;
};
const join = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
/** How far a point is from the skin over a list of shapes: below nought is inside. */
const sdf = T.sdf = (list) => (x, y, z) => { let d = 9; for (const s of list) { let q = far1(s, x, y, z); if (s.two) q = s.no ? Math.min(q, far1(s, -x, y, z)) : join(q, far1(s, -x, y, z), Math.min(s.k, .04)); d = s.no ? -join(-d, q, s.k) : join(d, q, s.k); } return d; };
/** A ball of n by n squares on six sides: its directions and its triangles. */
const cube = (n) => { let c = CUBE.get(n); if (c) return c; const D = [], I = [], at = new Map(), id = (x, y, z) => { const l = Math.hypot(x, y, z), k = Math.round(x / l * 9999) + ',' + Math.round(y / l * 9999) + ',' + Math.round(z / l * 9999); let i = at.get(k); if (i == null) { at.set(k, i = D.length / 3); D.push(x / l, y / l, z / l); } return i; }, w = (i) => Math.tan((i / n * 2 - 1) * PI / 4); for (const f of [(a, b) => [a, b, 1], (a, b) => [-a, b, -1], (a, b) => [1, b, -a], (a, b) => [-1, b, a], (a, b) => [a, 1, -b], (a, b) => [a, -1, b]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => id(...f(w(a), w(b)))), k = (i < n / 2) === (j < n / 2); k ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[1], q[3], q[1], q[2], q[3]); } CUBE.set(n, c = { D, I }); return c; };
const slope = (f, x, y, z, e) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), X = a - b - c + d, Y = -a - b + c + d, Z = -a + b - c + d, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
T.soft = (key, o) => {
  let S = KEEP.get(key); if (S) return S; if (typeof o === 'function') o = o(); const f = sdf(o.list), { D, I } = cube(o.n || 8), [cx, cy, cz] = o.at || [0, 0, 0], R = o.R || .5, P = [], N = [], A = [];
  for (let i = 0; i < D.length; i += 3) { const a = D[i], b = D[i + 1], c = D[i + 2]; let r = R; for (let j = 0; j < 40; j++) { const d = f(cx + a * r, cy + b * r, cz + c * r); if (d < .0005) break; r -= d * .82; if (r < .001) { r = .001; break; } } const x = cx + a * r, y = cy + b * r, z = cz + c * r, n = slope(f, x, y, z, R * .008); P.push(x, y, z); N.push(n[0], n[1], n[2]); const h = R * .13; A.push(clamp(f(x + n[0] * h, y + n[1] * h, z + n[2] * h) / h, 0, 1)); }
  let F = []; for (let i = 0; i < I.length; i += 3) F.push([I[i], I[i + 1], I[i + 2], 0]);
  (o.marks || []).forEach((m, q) => {   // each patch of colour is cut out along its own line, so its edge is clean however few corners the skin has
    const v = [], at = (i) => (v[i] == null ? v[i] = m(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) || 1e-6 : v[i]), E1 = new Map(), G = [], mid = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let i = E1.get(k); if (i != null) return i; const lp = (t, B, s) => lerp(B[a * s], B[b * s], t); let t0 = 0, t1 = 1; const sa = at(a) > 0; let t = clamp(at(a) / (at(a) - at(b)), .02, .98); for (let j = 0; j < 5; j++) { const p = [0, 1, 2].map(e => lerp(P[a * 3 + e], P[b * 3 + e], t)); if (m(p[0], p[1], p[2]) > 0 === sa) t0 = t; else t1 = t; t = (t0 + t1) / 2; } i = P.length / 3; const n = [0, 1, 2].map(e => lerp(N[a * 3 + e], N[b * 3 + e], t)), l = Math.hypot(...n) || 1; for (let e = 0; e < 3; e++) { P.push(lerp(P[a * 3 + e], P[b * 3 + e], t)); N.push(n[e] / l); } A.push(lp(t, A, 1)); v[i] = 1e-6; E1.set(k, i); return i; };
    for (const [a, b, c, r] of F) { const w = [a, b, c].map(i => at(i) > 0), n = w[0] + w[1] + w[2]; if (!n) G.push([a, b, c, r]); else if (n === 3) G.push([a, b, c, q + 1]); else { let x = a, y = b, z = c; const one = n === 1; while ((at(x) > 0) !== one || (at(y) > 0) === one || (at(z) > 0) === one) { const s = x; x = y; y = z; z = s; } const p = mid(x, y), s = mid(x, z), ri = one ? q + 1 : r, ro = one ? r : q + 1; G.push([x, p, s, ri], [p, y, z, ro], [p, z, s, ro]); } } F = G; });
  const by = []; for (const [a, b, c, r] of F) (by[r] || (by[r] = [])).push(a, b, c); let lo = 9, hi = -9; for (let i = 1; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); }
  S = { parts: by.map(I0 => { const m = new Map(), J = [], X = []; for (const i of I0 || []) { let k = m.get(i); if (k == null) { m.set(i, k = J.length); J.push(i); } X.push(k); } return { P: J.flatMap(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), N: J.flatMap(i => [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]), S: J.map(i => A[i]), I: X }; }), f, lo, hi, tris: F.length }; KEEP.set(key, S); return S;
};
T.put = (k, S, cols, o) => {
  o = o || {}; const g = o.grad || [.84, 1.05], ao = o.ao == null ? .42 : o.ao, h = S.hi - S.lo || 1; S.parts.forEach((p, i) => { const c = cols[i] == null ? cols[0] : cols[i]; if (!p.I.length || c === 'none') return; const st = k.C.length; k.raw(p.P, p.N, p.I, c, Object.assign({ vary: 0 }, o, { shade: 0 })); for (let j = 0; j < p.S.length; j++) { const y = (p.P[j * 3 + 1] - S.lo) / h, w = lerp(g[0], g[1], y * y * (3 - 2 * y)) * (1 - ao * (1 - p.S[j])); k.C[st + j * 3] *= w; k.C[st + j * 3 + 1] *= w * (1 + .02 * (1 - w)); k.C[st + j * 3 + 2] *= w * (1 + .06 * (1 - w)); } }); return S;
};

/* ---------- the face: one picture on the skin ---------- */
const FACE_V = `attribute vec3 aF; attribute vec4 aE0, aE1, aE2, aE3, aK0, aK1; varying vec3 vF; flat varying vec4 vE0, vE1, vE2, vE3, vK0, vK1;`;
const FACE_F = `varying vec3 vF; flat varying vec4 vE0, vE1, vE2, vE3, vK0, vK1;
vec3 hue3(float c){ vec3 v = vec3(floor(c / 65536.), floor(mod(c, 65536.) / 256.), mod(c, 256.)) / 255.; return v * v * (v * .305 + .682) + v * .0125; }
float in3(float d, float w){ return clamp(.5 - d / w, 0., 1.); }`;
const FACE_C = `
  vec2 p = vF.xy; float w = max(max(fwidth(p.x), fwidth(p.y)), .004) * 1.2, al = 0.; vec3 col = vec3(0.), ink = hue3(vK0.w);
  if (vF.z < 1.5) {
    float sd = vF.z < .5 ? 1. : -1., T = vK1.y, lid = vF.z < .5 ? vE0.x : vE0.y, sq = vE0.z, ti = vE0.w, R = vK1.w, kind = mod(vK1.z, 4.), lash = floor(vK1.z / 4.);
    vec2 q = vec2(p.x * (1. + .1 * p.y / T), p.y / T); float d = (length(q) - 1.) * mix(1., T, abs(q.y) * .7), glad = smoothstep(.32, .6, sq) * smoothstep(.45, .8, lid), shut = smoothstep(.55, .95, lid);
    float yU = T * (1.12 - 1.5 * lid) - .4 * ti * p.x - .16 * abs(ti) * T + p.x * p.x * mix(-.22, mix(.34, -.62, glad), shut) + glad * .42 * T, yL = -T * 1.12 + sq * T * .95 * (1. - shut) - .34 * sq * p.x * p.x;
    float eye = in3(d, w), open = eye * in3(p.y - yU, w) * in3(yL - p.y, w) * (1. - max(glad * shut, smoothstep(.74, .86, lid))); vec3 W = hue3(vK0.y) * (1. - .3 * smoothstep(.55, .0, yU - p.y) - .12 * smoothstep(.2, 1., q.y));
    vec2 ic = vec2(sd * vE1.x * .3 - .07, vE1.y * .28 - .02), g = p - ic, iq = g / vec2(R, R * mix(1., T, .75)); float l = length(iq); vec3 I = hue3(vK0.x);
    vec3 ir = I * mix(1.5, .55, smoothstep(-.75, .65, iq.y)); ir = mix(ir, ink, .75 * smoothstep(.74, .94, l)); float pu = kind < .5 ? l - .5 * vE2.y : kind < 1.5 ? length(iq / vec2(.26, .82)) * .5 - .5 : length(iq / vec2(.74, .26)) * .5 - .5; ir = mix(ir, ink * .6, in3(pu, w / R)); W = mix(W, ir, in3(l - 1., w / R));
    vec2 h = (g - vec2(sd * .34 * R, .44 * R * T)) / R; float hi = in3(length(h) - .3, w / R) + .8 * in3(length((g + vec2(sd * .36 * R, .46 * R * T)) / R) - .13, w / R); W = mix(W, vec3(1.), min(hi, 1.));
    vec3 Lc = hue3(vK0.z); col = mix(Lc * (1. - .1 * smoothstep(-.4, 1., q.y)), W, open); al = eye;
    float rim = mix(.035, .16, smoothstep(-.55, .75, q.y)), o1 = in3(abs(d - rim * .5 + .02) - rim * .5 - .01, w) * in3(p.y - yU - .02, w), th = .085 + .035 * shut, o2 = in3(max(d - .1, abs(p.y - yU) - th * (1. - .35 * p.x * p.x)), w), ln = max(o1, o2);
    if (lash > .5) for (int i = 0; i < 3; i++) { float a = float(i), y0 = min(yU, T * sqrt(max(0., 1. - pow(.82 + a * .06, 2.)))) - a * .2 * T; vec2 b = p - vec2(.84 + a * .06, y0), n = normalize(vec2(1., .75 - a * .55)); float t = clamp(dot(b, n), 0., .34); ln = max(ln, in3(length(b - n * t) - .075 * (1. - t * 2.2), w)); }
    col = mix(col, ink, ln); al = max(al, ln);
    if (vK1.x >= 0.) { float by = vF.z < .5 ? vE1.z : vE1.w; float x = p.x - .02, y = p.y - (T + .5 + by * .3 - ti * .3 * x - .2 * x * x - .1 * ti * ti), b = in3(max(abs(y) - .135 * (1. - .55 * x * x - .22 * x), abs(x) - .8), w); col = mix(col, hue3(vK1.x), b); al = max(al, b); }
  } else {
    float cur = vE3.x, op = vE3.y, hw = .8 * (1. + vE3.z), u = p.x / hw, a = abs(u), kind = vE2.z, s = min(a, 1.), wv = kind > .5 && kind < 1.5 ? 1. - op * .8 : 0., y = cur * .42 * (u * u - .4) + vE3.w * u * .22 - wv * .3 * sin(PI * pow(s, .85)) * (1. - .3 * cur) - op * .02;
    float yb = y - op * 1.05 * sqrt(max(0., 1. - s * s * s)), th = .085 * (1. - .35 * a * a), ln = in3(max(abs(p.y - y) - th, (a - 1.) * hw), w), hole = op > .03 ? in3(max(max(p.y - y, yb - p.y), (a - 1.) * hw), w) : 0.;
    if (wv > .1) ln = max(ln, in3(max(abs(p.x) - .055, max(-p.y - .02, p.y - .5)), w)); if (kind > 1.5) ln = max(ln, in3(length(vec2((a - 1.) * hw, p.y - y - .04)) - .13, w));
    vec3 deep = vec3(.16, .022, .03); float tg = in3(length((p - vec2(0., yb - .02)) / vec2(hw * .62, max(op * .62, .01))) - 1., w * 2.); deep = mix(deep, vec3(.62, .15, .14), tg); col = mix(ink, deep, hole * (1. - ln * .6)); ln = max(ln, op > .03 ? in3(max(abs(p.y - yb) - .05, (a - .99) * hw), w) : 0.); col = mix(col, ink, ln); al = max(ln, hole);
  }
  diffuseColor = vec4(col, al * vE2.w); if (diffuseColor.a < .02) discard;`;
const faceMat = T.faceMat = () => T._fm || (T._fm = patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }), { key: 'toyface', noSnow: true, rim: .1, vDecl: FACE_V, vBegin: 'vF = aF; vE0 = aE0; vE1 = aE1; vE2 = aE2; vE3 = aE3; vK0 = aK0; vK1 = aK1;', fDecl: FACE_F.replace(/PI/g, '3.14159'), fColor: FACE_C.replace(/\bPI\b/g, '3.14159'), fLight: 'outgoingLight += diffuseColor.rgb * .16 * (1. - .75 * uNight);' }));
const num = (c) => new THREE.Color(c).getHex(), NAMES = ['aE0', 'aE1', 'aE2', 'aE3', 'aK0', 'aK1'];
/** The four numbers a look is made of, one set for the whole face (a divisor so great that every corner reads the first). */
const alone = (g) => { const b = new THREE.InstancedInterleavedBuffer(new Float32Array(24), 24, 1e6); NAMES.forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); return b; };
/** A little sheet of the skin, laid out flat: into P, N, F, I. */
const sheet = (G, f, o) => {
  const { x, y, r, kind, nu, nv, u0, u1, v0, v1, two } = o, up = .0014 + r * .032, z0 = o.z0 || .6; let z = z0; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .0004) break; z -= d * .8; } const n = slope(f, x, y, z, .004), F = new THREE.Vector3(n[0] * o.turn, n[1] * o.turn * .7, n[2] * o.turn + 1 - o.turn).normalize(), U1 = new THREE.Vector3(0, 1, 0).cross(F).normalize(), V1 = F.clone().cross(U1);
  const st = G.P.length / 3, w = nu + 1, hit = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), v = lerp(v0, v1, j / nv); const a = x + U1.x * u * r + V1.x * v * r, b = y + U1.y * u * r + V1.y * v * r, c = z + U1.z * u * r + V1.z * v * r; let t = r * 2.4 + .02, ok = 0; for (let q = 0; q < 40; q++) { const d = f(a + F.x * t, b + F.y * t, c + F.z * t); if (d < .0005) { ok = 1; break; } t -= d * .8; if (t < -r * 3) break; } const X = a + F.x * t, Y = b + F.y * t, Zz = c + F.z * t, m = slope(f, X, Y, Zz, .004); hit.push(ok && m[0] * F.x + m[1] * F.y + m[2] * F.z > .12); G.P.push(X + m[0] * up, Y + m[1] * up, Zz + m[2] * up); G.N.push(...m); G.F.push(u, v, kind); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (hit[a] && hit[b] && hit[c]) G.I.push(st + a, st + b, st + c); if (hit[b] && hit[c] && hit[d]) G.I.push(st + b, st + d, st + c); }
  if (two) { const e = G.P.length / 3, i0 = o.i0; for (let i = st; i < e; i++) { G.P.push(-G.P[i * 3], G.P[i * 3 + 1], G.P[i * 3 + 2]); G.N.push(-G.N[i * 3], G.N[i * 3 + 1], G.N[i * 3 + 2]); G.F.push(G.F[i * 3], G.F[i * 3 + 1], 1); } const n0 = G.I.length; for (let i = i0; i < n0; i += 3) G.I.push(G.I[i] + e - st, G.I[i + 2] + e - st, G.I[i + 1] + e - st); }
};
/** Where the skin is in front of a point (x, y), or from another side (dx, dy, dz). */
T.front = (S, x, y, d, out) => { const [a, b, c] = d || [0, 0, 1]; let t = .7; for (let i = 0; i < 80; i++) { const q = S.f(x + a * t, y + b * t, c * t); if (q < .0004) break; t -= q * .85; if (t < -.4) break; } t += out || 0; return [x + a * t, y + b * t, c * t]; };
/** A face goes, the sheets it shares with others stay. */
const own1 = (g) => { g.dispose = () => { for (const n of ['position', 'normal', 'aF']) g.deleteAttribute(n); g.setIndex(null); THREE.BufferGeometry.prototype.dispose.call(g); }; return g; };
const SHEETS = new Map();
T.face = (a, H, S, o) => {
  const [ex, ey, er, tall] = o.eye, mo = o.mouth, key = [S.key || (S.key = ++SHEETS.n), o.eye, mo, o.turn].join(); let q = SHEETS.get(key);
  if (!q) { const G = { P: [], N: [], F: [], I: [] }, t = tall || 1.25; sheet(G, S.f, { x: ex, y: ey, r: er, kind: 0, nu: 7, nv: 9, u0: -1.2, u1: 1.36, v0: -t - .12, v1: t + 1.05, turn: o.turn == null ? .62 : o.turn, two: 1, i0: 0 }); if (mo) sheet(G, S.f, { x: 0, y: mo[0], r: mo[1], kind: 2, nu: 10, nv: 6, u0: -1.12, u1: 1.12, v0: -1.3, v1: .6, turn: .75 }); q = { p: new THREE.Float32BufferAttribute(G.P, 3), n: new THREE.Float32BufferAttribute(G.N, 3), f: new THREE.Float32BufferAttribute(G.F, 3), i: new THREE.Uint16BufferAttribute(G.I, 1) }; SHEETS.set(key, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', q.p); g.setAttribute('normal', q.n); g.setAttribute('aF', q.f); g.setIndex(q.i); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, ey, 0), .45); own1(g);
  const b = alone(g), m = new THREE.Mesh(g, faceMat()); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 1; m.name = 'face'; H.add(m);
  const D = b.array; D[8] = 0; D[9] = 1; D[10] = mo ? mo[2] || 0 : 0; D[11] = 1; const ink = o.line || '#2b1c1e'; D.set([num(o.iris || '#6a4020'), num(o.white || '#fbf6ea'), num(o.lid || '#a08060'), num(ink), o.brow ? num(o.brow) : -1, tall || 1.25, (o.pupil === 'slit' ? 1 : o.pupil === 'bar' ? 2 : 0) + (o.lash ? 4 : 0), o.ir || .66], 16);
  const F = a.fc = { m, b, D, X: {}, own: Object.assign({ lid: 0, br: 0, by: 0, bl: 0, cur: .3, low: 0, mw: 0, open: 0, skew: 0 }, o.own), gx: 0, gy: 0, tx: 0, ty: 0, n: 0 }; b.setUsage(THREE.DynamicDrawUsage); a.eyes = a.eyes && a.eyes.isObject3D ? a.eyes : F.eyes = { scale: { x: 1, y: 1, z: 1 }, position: new THREE.Vector3(0, ey, 0), rotation: {} }; return F;
};
SHEETS.n = 0;
/** The same face on another body made like this one (V.twin): the same sheets, a look of its own. */
T.twinFace = (g0) => { const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'aF']) g.setAttribute(n, g0.attributes[n]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; own1(g); const b = alone(g); b.array.set(g0.attributes.aE0.data.array); b.setUsage(THREE.DynamicDrawUsage); return g; };
/** Put a look on a face at once. v: { lidL, lidR, sq, br, gx, gy, byL, byR, cur, open, mw, skew, big } */
T.show = (F, v) => { const D = F.D, q = [v.lidL, v.lidR, v.sq, v.br, v.gx, v.gy, v.byL, v.byR, 0, v.big, D[10], D[11], v.cur, v.open, v.mw, v.skew]; let ch = 0; for (let i = 0; i < 16; i++) if (abs(D[i] - q[i]) > .004) { D[i] = q[i]; ch = 1; } if (ch) F.b.needsUpdate = true; };
const _v = {}, GLAD = { lid: .97, sq: .8 };   // (a laugh shuts the eyes from below)
/** A body's face, from what its pose, its mood and its words say. shut: 0 to 1, how far a blink or a sleep has the eyes closed. */
T.live = (a, dt, t, shut) => {
  const F = a.fc; if (!F || !F.m.parent) return; const P = POSES[a.s.pose] || {}, X = F.X, b = F.own, k = 1 - Math.exp(-dt * 12), e0 = a.ex || P.ex, own = !e0 || e0 === 'own' || e0 === 'calm' || e0 === 'smile', W = V.EXPR[e0] || V.EXPR.own;
  for (const n of ['lid', 'wide', 'wink', 'by', 'br', 'bl', 'cur', 'open', 'mw', 'gx', 'gy', 'sq']) { const v = (e0 === 'laugh' && GLAD[n]) || W[n] || 0; X[n] = X[n] == null ? v : X[n] + (v - X[n]) * k; }
  if (F.n <= 0) { const id = a.sk ? a.sk() : 'f', c = coSlot('gl' + id, 2.3), q = coRand(id, c.i); F.n = 2.3 - c.t + .02; F.tx = q < .5 ? 0 : (coRand(id + 'x', c.i) - .5) * 2; F.ty = q < .72 ? 0 : coRand(id + 'y', c.i) - .5; } F.n -= dt; const g = 1 - Math.exp(-dt * 20), still = W.fix || shut > .7; F.gx += ((still ? 0 : clamp(F.tx + (a.s.look || 0) * .6, -1, 1)) - F.gx) * g; F.gy += ((still ? 0 : F.ty) - F.gy) * g;
  let say = 0, round = 0; if (a.s.pose === 'talk' || P.talk) { const c = a.s.pose === 'talk' ? 1 : .8, w = Math.sin(t * 1.13) + Math.sin(t * .71 + 2) > -.75 ? 1 : 0; F.sy = lerp(F.sy || 0, w, 1 - Math.exp(-dt * 9)); say = Math.max(0, (Math.sin(t * 9.3) * .6 + Math.sin(t * 14.9 + 1) * .4) * .5 + .28) * F.sy * c; round = Math.sin(t * 5.1 + 1.3) * .22 * F.sy; } void own;
  const lid = b.lid * (1 - X.wide) + X.lid * .9, v = _v; v.lidL = clamp(Math.max(lid + X.wink, shut), 0, 1); v.lidR = clamp(Math.max(lid + (b.lidR || 0), shut), 0, 1); v.sq = clamp(b.low + X.sq + X.wink * .5 + (say > 0 ? .05 : 0), 0, 1) * (1 - X.wide); v.br = clamp(b.br + X.br, -1.2, 1.2); v.gx = clamp(F.gx + X.gx, -1, 1); v.gy = clamp(F.gy + X.gy, -1, 1); v.byL = b.by + X.by + X.bl + b.bl; v.byR = b.by + X.by; v.cur = clamp(b.cur + X.cur, -1.1, 1.3); v.open = clamp(b.open + X.open + say, 0, 1); v.mw = b.mw + X.mw - round - v.open * .12; v.skew = b.skew; v.big = 1 - X.wide * .22; T.show(F, v); if (F.jaw) F.jaw(v.open);
};
}
