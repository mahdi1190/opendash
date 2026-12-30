/* ROCK: stones broken along their planes and lying in beds, big planes with worn edges, painted in three tones and wide bands, moss and snow on top.
     V.stone(kit, w, h, d, o)   one stone, its foot at o.y: { x, y, z, rx, ry, rz, round 0..1, beds 0..1, det 2..9, cuts, c }     kit.skin = V.rockMat   the whole model is drawn as rock
     V.scree(kit, n, w, d, s, o)  a scatter of small ones      the faces of the hills themselves: 32-cliff.js */
{
const TINT = ['#b3a892', '#a29c98', '#bdb096', '#9b9ba8'];
/* The round ball a stone is cut from is the same for every stone as fine as this one: its corners, joined, which three make a face, and which faces meet at a corner. Made once. */
const BALLS = new Map(), ball = (det) => { let q = BALLS.get(det); if (!q) { const g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const G = THREE.mergeVertices(g, 1e-4), ix = G.index.array, n = G.getAttribute('position').count, of = Array.from({ length: n }, () => []); for (let j = 0; j < ix.length; j++) of[ix[j]].push(j - j % 3); BALLS.set(det, q = { p: G.getAttribute('position').array, ix, of }); } return q; };
/** One stone is one piece of its model (it looks into what it has laid; beside the page, in the helper, nothing is made in turns). */
const stone = V.stone = (k, w, h, d, o) => { if (V.asOne) V.asOne(k, () => stoneIn(k, w, h, d, o)); else stoneIn(k, w, h, d, o); return k; };
const stoneIn = (k, w, h, d, o) => {
  o = o || {}; const R = k.R, round = o.round == null ? .5 : o.round, beds = o.beds || 0, n = o.cuts == null ? 9 : Math.min(o.cuts, 10), q = R() * 90, P = lerp(7, 2.5, round), cuts = [];
  const { p: p0, ix, of } = ball(o.det == null ? 6 : o.det), nv = p0.length / 3, p = p0.slice(), a0 = R() * TAU, tone = new Float32Array(nv);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = a0 + i * 2.4 + (R() - .5) * .8, c = Math.sqrt(1 - y * y), up = y > .5; cuts.push([Math.cos(a) * c, y, Math.sin(a) * c, up && o.flat ? .99 : lerp(1.02, .74, round) + R() * .26]); }
  const nb = Math.max(2, Math.round(h / ((o.bed || .24) * 1.5))), off = Array.from({ length: nb + 2 }, () => R());
  for (let i = 0; i < nv; i++) {
    let sm = 0, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], r = 1 / Math.pow(Math.pow(Math.abs(x), P) + Math.pow(Math.abs(y), P) + Math.pow(Math.abs(z), P), 1 / P); for (const c of cuts) { const t = x * c[0] + y * c[1] + z * c[2]; if (t > .05) sm += Math.pow(t / c[3], 18); }
    r = Math.pow(Math.pow(r, -18) + sm, -1 / 18);   /* (where two planes meet the edge is worn round) */ x *= r; y *= r; z *= r; let t = 1;
    if (beds) { const l = (y * .5 + .5) * nb + (noise(x * 1.2 + q, z * 1.2) - .5) * .7 + .5, b = clamp(Math.floor(l), 0, nb), f = l - Math.floor(l), e = off[b] * .75 + .25 * sstep(.75, 1, Math.abs(f - .5) * 2), m = 1 - beds * .15 * e; x *= m; z *= m; t -= beds * .2 * e; }
    tone[i] = t * lerp(.62, 1, sstep(-.95, -.35, y)); p[i * 3] = x * w / 2; p[i * 3 + 1] = y * h / 2 + h / 2; p[i * 3 + 2] = z * d / 2;
  }
  const m = ix.length, FN = new Float32Array(m), ps = new Float32Array(m * 3), ns = new Float32Array(m * 3), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), S = (j, v) => v.fromArray(p, ix[j] * 3);
  /* (a broken stone: each face runs smooth into those that lie nearly as it does, and meets the others at an edge) */ for (let j = 0; j < m; j += 3) { S(j, A); S(j + 1, B); S(j + 2, C); B.sub(A); C.sub(A); B.cross(C); FN[j] = B.x; FN[j + 1] = B.y; FN[j + 2] = B.z; } const lim = lerp(.90, .70, round);
  for (let j = 0; j < m; j += 3) { B.set(FN[j], FN[j + 1], FN[j + 2]).normalize(); for (let e = 0; e < 3; e++) { const v = ix[j + e], u = (j + e) * 3; ps[u] = p[v * 3]; ps[u + 1] = p[v * 3 + 1]; ps[u + 2] = p[v * 3 + 2]; C.set(0, 0, 0); for (const f of of[v]) { A.set(FN[f], FN[f + 1], FN[f + 2]); const l = A.length(); if (A.dot(B) > lim * l) C.add(A); } if (C.lengthSq() < 1e-12) C.copy(B); C.normalize(); ns[u] = C.x; ns[u + 1] = C.y; ns[u + 2] = C.z; } }
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.BufferAttribute(ps, 3)); F.setAttribute('normal', new THREE.BufferAttribute(ns, 3)); const at = k.C.length; k.geo(F, o.c || TINT[Math.floor(R() * 4)], Object.assign({ vary: .05, shade: 0, surf: 'plain' }, o)); if (k.C.length - at === m * 3) for (let j = 0; j < m; j++) for (let e = 0; e < 3; e++) k.C[at + j * 3 + e] *= tone[ix[j]];
  return k;
};
V.scree = (k, n, w, d, s, o) => { const R = k.R; for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), r = Math.sqrt((i + .5) / n), q = s * (.45 + R() * .9) * (1.15 - r * .5); stone(k, q * 1.25, q * .72, q, Object.assign({ x: Math.cos(a) * r * w / 2, z: Math.sin(a) * r * d / 2, y: -q * .16, ry: R() * TAU, rz: (R() - .5) * .5, round: .25 + R() * .3, det: q > .3 ? 3 : 2, cuts: 9 }, o)); } return k; };
/** The rock itself, on every side of a thing: it goes on through the stone, wherever that lies. */
V.rockMat = (cliff) => mats[cliff ? 'cliff' : 'rock'] || (mats[cliff ? 'cliff' : 'rock'] = patch(new THREE.MeshLambertMaterial({ vertexColors: !cliff }), { key: cliff ? 'cliff6' : 'rock8', edge: !cliff, melt: cliff ? 'batch' : '', noRim: true, noSnow: true, vDecl: cliff ? 'attribute vec4 cl; varying vec4 vCl;' : '', vBegin: cliff ? 'vCl = cl;' : '', fDecl: GLSL_SHEETS + V.GLSL_GROUND + V.GLSL_HOLE + '#define ROCK_L vec3(.440, .392, .318)\n#define ROCK_M vec3(.325, .298, .272)\n#define ROCK_D vec3(.205, .200, .245)\n' + (cliff ? 'varying vec4 vCl;\n#define CLIFF\n#define STONE_C mix(vec3(.90, .92, 1.0), vec3(1.08, 1.0, .90), vCl.w)\n' : '#define STONE_C (vColor.rgb * 2.5)\n'), fColor: (cliff ? V.HOLE_CUT.replace('clamp(uNearCut * .25, .5, 2.)', '.6') : V.HOLE_CUT).replace(V.UP_CUT, '') /* (a crag before the lens stays stone until it touches it: thinned over two strides it was a pale sheet across the picture) */ + `
    { vec3 nn = normalize(vWn); float up = nn.y, m1 = n1(vWp.xz * .19 + .1), g = n2(vWp.xz * .31 + vWp.y * .27), hc = abs(nn.x) > abs(nn.z) ? vWp.z : vWp.x, high = smoothstep(uSnowLine.x - 7., uSnowLine.x + 2., vWp.y); vec2 uv = mapUv(vWp.xz); vec4 mb = texture2D(tMaskB, uv); float over = vWp.y - texture2D(tHeight, uv).r;
      /* three tones by the way a plane lies, and the beds as wide bands, one a little lighter than the next */
      float k = up * .62 + .34 + (nn.x * uSunDir.x + nn.z * uSunDir.z) * .30, e = fwidth(k) + .02; vec3 c = mix(ROCK_D, ROCK_M, smoothstep(.30 - e, .30 + e, k)); c = mix(c, ROCK_L, smoothstep(.62 - e, .62 + e, k));
      float ly = vWp.y * 1.15 + (m1 - .5) * 1.1, lb = n1(vec2(ly * .43, .37)) * .7 + n1(vec2(ly * 1.1, .81)) * .3, le = fwidth(lb) + .012; c *= mix(.86, 1.05, smoothstep(.50 - le, .50 + le, lb)); c = mix(c, c * vec3(1.10, .97, .84), smoothstep(.60 - le, .60 + le, lb) * .7); c *= STONE_C;
      #ifdef CLIFF
      { float hol = vCl.y; c = mix(c, ROCK_D * .62, smoothstep(.35, .8, hol) * .8); }
      #endif
      float ed = fwidth(up) + .03, ms = smoothstep(.62 - ed, .62 + ed, up + (g - .5) * .55 + (m1 - .5) * .35 + mb.r * .14 - high * .9);
      #ifdef CLIFF
      float turf = smoothstep(1.4, 2.6, (mb.a - .502) * 21.2 + ((n2(vWp.xz * .23) - .5) * .22 + (n1(vWp.xz * .19) - .5) * .12) * 4.);   /* (as far from the sea as the ground's own grass begins: over sand there is no turf to hang) */ ms *= .3 + .7 * turf;
      #endif
      vec3 gc = grassCol(vWp.xz, mb); c = mix(c, mix(gc * .86, gc, smoothstep(.55, .85, up)), ms * .95);
      #ifdef CLIFF
      { /* the turf hangs over the top in round tongues, with a line of brown earth in their shade */
        float under = vCl.x * 2., w1 = hc * 1.55 + (n1(vec2(hc * .21, .3)) - .5) * 3., tg = abs(sin(w1)), hang = .10 + .20 * sqrt(tg) * (.55 + .9 * n1(vec2(hc * .27, .7))), low1 = 1. - high * .6, ue = fwidth(under) + .015, gl = smoothstep(hang + ue, hang - ue, under) * smoothstep(-.45, .0, up) * low1 * turf, eb = smoothstep(hang + .16 + ue, hang + .16 - ue, under) * (1. - gl) * low1 * turf * smoothstep(.9, .4, up); c = mix(c, vec3(.17, .105, .065), eb * .85); c = mix(c, gc * mix(1.12, .92, smoothstep(hang * .4, hang, under)), gl);
        float sc = (1. - turf) * smoothstep(.25, .6, up) * smoothstep(.30, .04, under + (n2(vWp.xz * 1.1) - .5) * .30); if (sc > .01) { vec2 q9 = vWp.xz * 1.05; vec4 a, b; lay(${GROUND.id.sand}, q9, dFdx(q9), dFdy(q9), a, b); c = mix(c, a.rgb, sc); } }
      #endif
      { float tb = smoothstep(2.6, 1.0, (mb.a - .502) * 21.2) * step(vWp.y, 1.6); if (tb > .01) { float th = vWp.y + .1 + (g - .5) * .28 + (m1 - .5) * .22; c = mix(c, c * vec3(.60, .64, .70), smoothstep(.46, .40, th) * tb); c = mix(c, vec3(.11, .17, .06), smoothstep(.18, .12, th) * smoothstep(.40, .46, g * .7 + m1 * .4) * tb * .8); ms *= 1. - smoothstep(.62, .34, th) * tb; } }
      if (uFallAt[0].w > 0.) { float fw = fallWet(vWp); if (fw > .01) { c = mix(c, c * vec3(.60, .66, .72), smoothstep(.35, .5, fw)); c = mix(c, vec3(.10, .19, .06), smoothstep(.3, .5, fw) * smoothstep(.55, .60, n1(vWp.xz * .23 + vWp.y * .17) * .6 + g * .4) * .7); } }
      c *= mix(.80, 1., smoothstep(-.02, .32, over)); { float sn = up + (g - .5) * .24 + (n1(vWp.xz * .8 + 3.) - .5) * .16, sk = smoothstep(.68, .74, sn) * snowAt(vWp); c = mix(c, vec3(.93, .96, 1.) * snowLit(), sk * .98); } diffuseColor.rgb = c; }`   /* (snow lies on tops and ledges and ends there) */ }));

/* ---------- what lies about by itself ---------- */
const rockGeo = (v, l) => { const k = new Kit('rock' + v), R = k.R; stone(k, 1.05, .62, .88, { y: -.1, ry: R() * 6, rz: (R() - .5) * .3, round: .35 + .15 * (v % 3), beds: v % 2 ? .6 : 0, det: l ? 2 : 4, c: TINT[v % 4] }); if (v % 2) { stone(k, .5, .36, .44, { x: .56, y: -.06, z: .2, round: .4, det: l ? 1 : 3 }); stone(k, .3, .2, .26, { x: -.5, y: -.04, z: .34, round: .5, det: l ? 1 : 2 }); } return k.build(); };
const screeGeo = (v, l) => V.scree(new Kit('scree' + v), 9, 1.5, 1.1, .3, l ? { det: 2 - l } : null).build();
/* what the helpers beside the page may make ahead (09-work.js) */
V.shapes = [...[0, 1, 2, 3].map(v => ['rock' + v, () => rockGeo(v)]), ...[0, 1, 2, 3].map(v => ['rockfar' + v, () => rockGeo(v, 1)]), ...[0, 1].flatMap(v => [['scree' + v, () => screeGeo(v)], ['screemid' + v, () => screeGeo(v, 1)], ['screefar' + v, () => screeGeo(v, 2)]])];
/** Everything of stone that lies about by itself: fallen blocks and scree at the foot of the cliffs, boulders on the mountain; and what roots on the ledges. */
V.strewRock = (inMap) => {
  const one = (key, geo) => [{ key, geo, mat: V.rockMat() }];
  [0, 1, 2, 3].forEach(v => V.strew('rock' + v, [{ key: 'rock' + v, geo: () => rockGeo(v), mat: V.rockMat() }], { reach: 40, room: 320, cast: true, lie: .75, steps: [[16, one('rockfar' + v, () => rockGeo(v, 1))]] }));
  [0, 1].forEach(v => V.strew('scree' + v, [{ key: 'scree' + v, geo: () => screeGeo(v), mat: V.rockMat() }], { reach: 26, room: 260, low: .7, lie: 1, steps: [[8, one('screemid' + v, () => screeGeo(v, 1))], [17, one('screefar' + v, () => screeGeo(v, 2))]] }));
  const foot = (x, y) => typeof _m6Sdf === 'function' ? _m6Sdf(_m6Data().sdf[0], x, y) : 1, slope = (x, y) => { const gx = (V.height(x + .35, y) - V.height(x - .35, y)) / .7, gz = (V.height(x, y + .35) - V.height(x, y - .35)) / (.7 * ZS); return [gx, gz, Math.hypot(gx, gz)]; };
  V.strewer(function* (x0, y0, R, put) { const st = .7; for (let j = 0; j < TILE / st; j++, j % 4 || (yield)) for (let i = 0; i < TILE / st; i++) { const a = R(), b = R(), c = R(), e = R(), x = x0 + (i + .2 + a * .6 + (j & 1) * .5) * st, y = y0 + (j + .2 + b * .6) * st; if (!inMap(x, y)) continue; const [gx, gz, g] = slope(x, y), top = V.height(x, y); if (g < .22 && top < 14) continue; const ux = gx / (g || 1), uz = gz / (g || 1);
    if (V.ledgeGreen) V.ledgeGreen(put, x, y, a, b, c, e, g, ux, uz); if (g > 1.2 || V.maskAt(x, y).way > .05 || L.freshDist(x, y) < .6 || V.busy(x, y, .4)) continue; const wall = V.height(x + ux * 1.3, y + uz * 1.3 / ZS) - top, q = slope(x + ux * 1.7, y + uz * 1.7 / ZS)[2], free = -foot(x, y);
    /* (at the foot of a face: the big ones lean on it, where no feet come; the small ones trail away from it) */
    if (wall > 1.4 && free > .16 && c < .30) put('rock' + (a * 4 | 0), x, y, { s: Math.min(2.1, .55 + e * e * 1.5, .5 + free * 1.7), ry: b * TAU, sink: .1 + e * .16, tint: .92 + a * .16 }); else if ((q > 1.05 || wall > 1.2) && c < .34) put(e < .28 ? 'rock' + (a * 4 | 0) : 'scree' + (a > .5 ? 1 : 0), x, y, { s: e < .28 ? .22 + b * .3 : .6 + e * .7, ry: b * TAU, sink: .03, tint: .9 + e * .2 });
    else if (top > 14 && (e < .5 || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(q => V.maskAt(x + q[0] * (1.1 + b), y + q[1] * (1.1 + b) / ZS).way > .05)) /* (a boulder keeps a pace off a way: people stand along it) */ && c < .02 + .05 * sstep(24, 34, top) + .14 * sstep(.35, .62, V.maskAt(x, y).rock) * sstep(.45, .7, noise(x * .28 + 60, y * .28))) put(e < .5 ? 'scree' + (a > .5 ? 1 : 0) : 'rock' + (a * 4 | 0), x, y, { s: .5 + b * .9, ry: a * 40, sink: .06, tint: .9 + e * .15 }); } });
};
}
