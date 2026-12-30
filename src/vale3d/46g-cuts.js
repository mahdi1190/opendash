/* ============================================================
   CLEAN PATTERNS on what the kit has made: colours cut along their own lines, not blurred from corner to corner. Wings, fish, beetles.
     C.cut(k, fn, base, marks, o)     fn() draws into the kit; all of it becomes base, and marks [[hex, f(x, y, z)], ...] above nought are another colour, the last one on top.
                                      o: { tone(x, y, z) how light, at: [[a, b, c], ...] places of the corners to give to f instead of where they are }
     C.painted(k, draw, base, marks)  a loft or a pipe the same way, its marks asked by (angle, along) or (along, angle)
     C.sheet(k, nu, nv, at, base, marks, o)     a two-sided sheet like C.panel, its marks asked by (u, v)
     C.flyWing(k, side, m)            one side of a butterfly's wings, lying flat: x out, z forward. m: { a, b, c, p (pattern), w (span), n (fineness), shape 'butterfly|moth' }
   ============================================================ */
{
const C = V.carve, { dk, lt, mix, lin } = C, PI = Math.PI, abs = Math.abs, sin = Math.sin;
C.cut = (k, fn, base, marks, o) => {
  o = o || {}; const v0 = k.P.length / 3, i0 = k.I.length; fn(k); const n = k.P.length / 3 - v0, all = ['P', 'N', 'C', 'G', 'A', 'D'].filter(a => Array.isArray(k[a]) && k[a].length).map(a => { const w = k[a].length / (n + v0); return { a, w, L: k[a].splice(v0 * w) }; }), X = o.at ? o.at.flat() : all[0].L.slice(), I = k.I.splice(i0);
  let F = []; for (let i = 0; i < I.length; i += 3) F.push([I[i] - v0, I[i + 1] - v0, I[i + 2] - v0, 0]); let N = n;
  marks.forEach(([, f], q) => {
    const v = [], at = (i) => (v[i] == null ? v[i] = f(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]) || 1e-6 : v[i]), M = new Map(), G = [];
    const mid = (a, b) => { const key = a < b ? a * 65536 + b : b * 65536 + a; let i = M.get(key); if (i != null) return i; let t0 = 0, t1 = 1, t = clamp(at(a) / (at(a) - at(b)), .02, .98); const s = at(a) > 0, p = (e) => lerp(X[a * 3 + e], X[b * 3 + e], t); for (let j = 0; j < 5; j++) { if (f(p(0), p(1), p(2)) > 0 === s) t0 = t; else t1 = t; t = (t0 + t1) / 2; } i = N++; X.push(p(0), p(1), p(2)); for (const { w, L } of all) for (let e = 0; e < w; e++) L.push(lerp(L[a * w + e], L[b * w + e], t)); v[i] = 1e-6; M.set(key, i); return i; };
    for (const [a, b, c, r] of F) { const m = (at(a) > 0) + (at(b) > 0) + (at(c) > 0); if (!m) G.push([a, b, c, r]); else if (m === 3) G.push([a, b, c, q + 1]); else { let x = a, y = b, z = c; const one = m === 1; while (at(x) > 0 !== one || at(y) > 0 === one || at(z) > 0 === one) { const s = x; x = y; y = z; z = s; } const p = mid(x, y), s = mid(x, z), ri = one ? q + 1 : r, ro = one ? r : q + 1; G.push([x, p, s, ri], [p, y, z, ro], [p, z, s, ro]); } } F = G;
  });
  const cols = [base].concat(marks.map(m => m[0])).map(lin), seen = new Map(); let nv = v0;
  for (const [a, b, c, r] of F) for (const i of [a, b, c]) { const key = i * 32 + r; let j = seen.get(key); if (j == null) { seen.set(key, j = nv++); const t = o.tone ? o.tone(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]) : 1; for (const { a: name, w, L } of all) for (let e = 0; e < w; e++) k[name].push(name === 'C' ? cols[r][e] * t : L[i * w + e]); } k.I.push(j); }
};
/** A loft or a pipe with clean marks: draw(col) hands col on as its colour; the marks are asked by what a colour is asked by there (a, t). */
C.painted = (k, draw, base, marks, o) => { const at = []; C.cut(k, () => draw((a, t) => { at.push([a, t, 0]); return '#ffffff'; }), base, marks, Object.assign({ at }, o)); };
C.sheet = (k, nu, nv, at, base, marks, o) => {
  const w = nv + 1, P = [], N = [], I = [], uv = [], a = new THREE.Vector3(), b = new THREE.Vector3(), e = .004; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = at(u, v); a.set(...at(Math.min(1, u + .02), v)).sub(b.set(...at(Math.max(0, u - .02), v))); const x = a.clone(); a.set(...at(u, Math.min(1, v + .02))).sub(b.set(...at(u, Math.max(0, v - .02)))); x.cross(a); if (x.lengthSq() < 1e-12) x.set(0, 1, 0); x.normalize(); P.push(p[0], p[1], p[2]); N.push(x.x, x.y, x.z); uv.push([u, v, 0]); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * w + j; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  for (const s of [1, -1]) C.cut(k, () => k.raw(P.map((x, i) => x + N[i] * e * s), N.map(x => x * s), I.slice(), '#ffffff', Object.assign({ vary: 0, shade: 0, tex: V.toy.FUR }, o)), base, marks, Object.assign({ at: uv }, o));
};
/* patterns: what is painted on a wing. (u 0 the root .. 1 the rim, v 0 the leading edge .. 1 the trailing one; h: the hind wing) */
const disc = (a, b, r) => (u, v) => r - Math.hypot(u - a, (v - b) * .8), rim = (at, n, d) => (u, v) => u - at - (d == null ? .022 : d) * abs(sin(v * PI * (n || 5))), beads = (at, n, r) => (u, v) => r - Math.hypot(u - at, ((v * n % 1) - .5) / n * .8);
const WING = {
  '-': (m, h) => [[mix(m.a, m.b, .55), rim(.86)]],
  dots: (m, h) => (h ? [[m.b, disc(.6, .4, .08)]] : [[m.b, disc(.58, .5, .09)], [m.b, (u, v) => Math.min(u - .8, .42 - v)]]),
  eyes: (m, h) => [[dk(m.a, .5), rim(.88)], [m.c, disc(.64, h ? .5 : .34, .19)], [m.c2 || '#2a2238', disc(.65, h ? .5 : .34, .12)], ['#fff6e6', disc(.69, h ? .45 : .28, .035)]],
  edge: (m, h) => [[dk(m.a, .5), rim(.7)], [m.b, rim(.87, 6)]],
  band: (m, h) => [[m.b, (u, v) => .085 - abs(u - (h ? .8 : .58) - .03 * sin(v * 7))]].concat(h ? [] : [[m.c, (u, v) => Math.min(disc(.84, .16, .06)(u, v), 1)], [m.c, disc(.82, .36, .045)]]),
  spots: (m, h) => [[dk(m.a, .3), rim(.9)]].concat([[.42, .3, .07], [.66, .2, .08], [.62, .52, .07], [.74, .78, .07], [.36, .7, .06]].map(q => [m.b, disc(...q)])),
  marble: (m, h) => [[m.b, (u, v) => sin(u * 11 + (h ? 1 : 0)) * sin(v * 9.4 + 1) - .1]],
  speckle: (m, h) => [[m.c, (u, v) => .04 - abs(u - .46 - .05 * abs(sin(v * 9)))], [m.c, (u, v) => .04 - abs(u - .72 - .05 * abs(sin(v * 9)))], [lt(m.c, .4), beads(.88, 5, .04)]],
  fur: (m, h) => [[m.c, (u, v) => .055 - abs(u - .5 - .05 * abs(sin(v * 8)))], [m.c, rim(.84)], [m.b, disc(.3, .4, .06)]],
  leaf: (m, h) => [[m.b, rim(.88, 4)], [m.c, disc(.56, .46, .085)]],
  tails: (m, h) => [[mix(m.a, m.b, .75), (u, v) => Math.min(.12 - abs(sin(v * 9.4)) * .5, u - .2)], [m.b, rim(.8, 5)]].concat(h ? [[m.c, beads(.88, 5, .06)], ['#e2604a', disc(.68, .84, .085)]] : [[lt(m.a, .3), beads(.9, 6, .04)]]),
};
C.flyWing = (k, s, m) => {
  const w = m.w, n = m.n || 9, moth = m.shape === 'moth', pat = WING[m.p] || WING['-'];
  const wing = (a0, a1, R, hind, y) => C.sheet(k, n, n, (u, v) => { const a = lerp(a0, a1, v), r = R(v) * u * w; return [s * (Math.cos(a) * r + .006), y + sin(u * 2.6) * .05 * w - (moth ? u * .05 * w : 0), sin(a) * r]; }, m.a, pat(m, hind).concat([[dk(m.a, .35), (u) => .11 - u]]), { glow: m.glow || 0, tone: (u) => .84 + .2 * Math.min(1, u * 1.3) });
  wing(moth ? .95 : 1.12, -.1, (v) => (1.0 - .22 * sin(v * PI * .92)) * (1 - .16 * Math.pow(abs(v * 2 - 1), 6)) - v * .08, false, .008); wing(.1, -1.28, (v) => (.7 + .1 * sin(v * PI)) * (1 - .14 * Math.pow(abs(v * 2 - 1), 6)) + (m.p === 'tails' ? .42 * Math.exp(-Math.pow((v - .78) / .08, 2)) : m.scallop ? .05 * sin(v * 28) : 0), true, 0);
};
}
