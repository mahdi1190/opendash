/* ROCK: stones broken along their planes and lying in beds, one material with the ground's own rock (11-surfaces.js), moss, lichen and snow.
     V.stone(kit, w, h, d, o)   one stone, its foot at o.y: { x, y, z, rx, ry, rz, round 0..1, beds 0..1, det 2..9, cuts, c }     kit.skin = V.rockMat   the whole model is drawn as rock
     V.scree(kit, n, w, d, s, o)  a scatter of small ones      the faces of the hills themselves: 32-cliff.js */
{
const TINT = ['#9a958b', '#8d8a85', '#a39b8d', '#86888a'];
/* The round ball a stone is cut from is the same for every stone as fine as this one: its corners, joined, which three make a face, and which faces meet at a corner. Made once. */
const BALLS = new Map(), ball = (det) => { let q = BALLS.get(det); if (!q) { const g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const G = THREE.mergeVertices(g, 1e-4), ix = G.index.array, n = G.getAttribute('position').count, of = Array.from({ length: n }, () => []); for (let j = 0; j < ix.length; j++) of[ix[j]].push(j - j % 3); BALLS.set(det, q = { p: G.getAttribute('position').array, ix, of }); } return q; };
/** One stone is one piece of its model (it looks into what it has laid; beside the page, in the helper, nothing is made in turns). */
const stone = V.stone = (k, w, h, d, o) => { if (V.asOne) V.asOne(k, () => stoneIn(k, w, h, d, o)); else stoneIn(k, w, h, d, o); return k; };
const stoneIn = (k, w, h, d, o) => {
  o = o || {}; const R = k.R, round = o.round == null ? .5 : o.round, beds = o.beds || 0, n = o.cuts == null ? 12 : o.cuts, q = R() * 90, P = lerp(7, 2.5, round), cuts = [];
  const { p: p0, ix, of } = ball(o.det == null ? 6 : o.det), nv = p0.length / 3, p = p0.slice(), a0 = R() * TAU, tone = new Float32Array(nv);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = a0 + i * 2.4 + (R() - .5) * .8, c = Math.sqrt(1 - y * y), up = y > .5; cuts.push([Math.cos(a) * c, y, Math.sin(a) * c, up && o.flat ? .99 : lerp(1.02, .74, round) + R() * .26]); }
  const nb = Math.max(2, Math.round(h / (o.bed || .24))), off = Array.from({ length: nb + 2 }, () => R());
  for (let i = 0; i < nv; i++) {
    let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], r = 1 / Math.pow(Math.pow(Math.abs(x), P) + Math.pow(Math.abs(y), P) + Math.pow(Math.abs(z), P), 1 / P); for (const c of cuts) { const t = x * c[0] + y * c[1] + z * c[2]; if (t > .05) r = Math.min(r, c[3] / t); }
    r *= 1 + (noise(x * 1.7 + y * 1.3 + q, z * 1.7 - y * 1.1 + q) - .5) * .11 + (noise(x * 4.3 + y * 3.1 + q, z * 4.3 - y * 3.7) - .5) * .045; x *= r; y *= r; z *= r; let t = 1;
    if (beds) { const l = (y * .5 + .5) * nb + (noise(x * 1.2 + q, z * 1.2) - .5) * .7 + .5, b = clamp(Math.floor(l), 0, nb), f = l - Math.floor(l), e = off[b] * .7 + .3 * (f > .82 || f < .1 ? 1 : 0), m = 1 - beds * .17 * e; x *= m; z *= m; t -= beds * .2 * e; }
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
V.rockMat = (cliff) => mats[cliff ? 'cliff' : 'rock'] || (mats[cliff ? 'cliff' : 'rock'] = patch(new THREE.MeshLambertMaterial({ vertexColors: !cliff }), { key: cliff ? 'cliff5' : 'rock7', edge: !cliff, melt: cliff ? 'batch' : '', noRim: true, noSnow: true, vDecl: cliff ? 'attribute vec4 cl; varying vec4 vCl;' : '', vBegin: cliff ? 'vCl = cl;' : '', fDecl: GLSL_SHEETS + V.GLSL_GROUND + V.GLSL_HOLE + 'vec3 rkT;\n' + (cliff ? 'varying vec4 vCl;\n#define CLIFF\n#define STONE_C mix(vec3(.92, .87, .80), vec3(1.10, 1.0, .86), vCl.w)\n' : '#define STONE_C (vColor.rgb * 3.1)\n'), fColor: (cliff ? V.HOLE_CUT.replace('clamp(uNearCut * .25, .5, 2.)', '.6') : V.HOLE_CUT).replace(V.UP_CUT, '') /* (a crag before the lens stays stone until it touches it: thinned over two strides it was a pale sheet across the picture) */ + `
    { vec3 nn = normalize(vWn), an = pow(abs(nn), vec3(5.)); an /= an.x + an.y + an.z; const float K = 1.05; vec3 q = vWp * K, ex = dFdx(q), ey = dFdy(q); float m1 = n1(vWp.xz * .19 + .1), ly = q.y + (m1 - .5) * .35; vec4 a, b, r = vec4(0.); rkT = vec3(0.);
      if (an.x > .02) { lay(${GROUND.id.rock}, vec2(q.z + .7, ly), ex.zy, ey.zy, a, b); r += a * an.x; rkT += vec3(0., b.g, b.r) * an.x; }
      if (an.z > .02) { lay(${GROUND.id.rock}, vec2(q.x, ly), ex.xy, ey.xy, a, b); r += a * an.z; rkT += vec3(b.r, b.g, 0.) * an.z; }
      if (an.y > .02) { lay(${GROUND.id.rock}, q.xz * .83 + .3, ex.xz * .83, ey.xz * .83, a, b); r += a * an.y; rkT += vec3(b.r, 0., b.g) * an.y; }
      { float nr = smoothstep(12., 4., distance(cameraPosition, vWp)); if (nr > .01) { /* (close by: the grain and the small cracks of the stone itself, on the side it shows most) */ const float F = 4.7; bool ey1 = an.y > .5, ex1 = an.x > an.z; vec2 dq = ey1 ? q.xz : ex1 ? vec2(q.z, ly) : vec2(q.x, ly), dx = ey1 ? ex.xz : ex1 ? ex.zy : ex.xy, dy = ey1 ? ey.xz : ex1 ? ey.zy : ey.xy; lay(${GROUND.id.rock}, dq * F + .31, dx * F, dy * F, a, b); r.rgb *= mix(1., clamp(dot(a.rgb, vec3(1.7)), .55, 1.5), nr * .7); r.a = mix(r.a, a.a, nr * .3); b.rg *= nr * .75; rkT += ey1 ? vec3(b.r, 0., b.g) : ex1 ? vec3(0., b.g, b.r) : vec3(b.r, b.g, 0.); } }
      vec2 uv = mapUv(vWp.xz); float up = nn.y, g = n2(an.y > .45 ? vWp.xz * .9 : (an.x > an.z ? vWp.zy : vWp.xy) * vec2(.62, .55)), over = vWp.y - texture2D(tHeight, uv).r, band = n1(vec2(vWp.x * .02 + vWp.z * .02, vWp.y * .45)), high = smoothstep(uSnowLine.x - 7., uSnowLine.x + 2., vWp.y); vec4 mb = texture2D(tMaskB, uv);
      float bed = n1(vec2(vWp.x * .05 - vWp.z * .04 + m1 * .6, vWp.y * 2.6 + m1 * 1.5)), hc = an.x > an.z ? vWp.z : vWp.x; vec3 c = mix(vec3(dot(r.rgb, vec3(.33))), r.rgb, .55); c = mix(vec3(.212, .2, .182), c, .36) * mix(vec3(.86, .85, .88), vec3(1.10, 1.05, .96), smoothstep(.3, .7, bed)) * STONE_C * mix(vec3(.84, .84, .88), vec3(1.12, 1.07, .98), smoothstep(.34, .66, band));
      { vec2 lp = (an.y > .4 ? vWp.xz : an.x > an.z ? vWp.zy : vWp.xy) * 6.2, lc = floor(lp), lf = lp - lc - .5; vec3 lh = fract(sin(vec3(dot(lc, vec2(12.99, 78.23)), dot(lc, vec2(39.35, 11.14)), dot(lc, vec2(73.16, 52.24)))) * 43758.55); float lr = length(lf - (lh.xy - .5) * .5) + (g - .5) * .16, lz = .12 + .24 * lh.z, li = smoothstep(lz, lz - .06, lr) * step(.52, fract(lh.x * 7.3 + lh.y)) * smoothstep(.35, .62, n1(vWp.xz * .33 + vWp.y * .2)) * smoothstep(-.25, .3, up)
      #ifdef CLIFF
        * smoothstep(.3, .6, up)
      #endif
      ; vec3 lk = lh.z > .86 ? vec3(.44, .38, .22) : lh.z > .4 ? vec3(.42, .43, .37) : vec3(.33, .37, .29); c = mix(c, lk * (.84 + .3 * smoothstep(lz * .5, lz, lr)), li * .55); }
      #ifdef CLIFF
      { float hol = vCl.y, st = 1. - smoothstep(.45, .8, abs(up)); c *= mix(1., .40, hol * hol); 
        /* where water comes down it: long dark streaks from the top, greenish at their rims */
        float w0 = n1(vec2(hc * .16, 3.1)), wl = smoothstep(.50, .70, n1(vec2(vWp.x * .027 + .4, vWp.z * .027))), ws = smoothstep(.50, .78, w0 * .50 + n1(vec2(hc * .31, vWp.y * .030 + 1.7)) * .42 + (n1(vWp.xz * .5 + vWp.y * .11) - .5) * .16) * st * wl * smoothstep(.1, .7, vCl.x * 2.); c = mix(c, c * vec3(.54, .57, .52), ws * .8);
        /* iron and lime have run out of the joints here and there */ c = mix(c, c * vec3(1.18, .93, .70), smoothstep(.62, .78, n1(vec2(hc * .23 + 9., vWp.y * .16))) * st * .7); }
      #endif
      float ms = smoothstep(.52, .86, up + (g - .5) * .9 + (.45 - r.a) * .5 + mb.r * .22 - high * .9);
      #ifdef CLIFF
      ms = smoothstep(.46, .92, up + (g - .5) * .45 + (n1(vWp.xz * .21 + vWp.y * .13) - .5) * .8 + (.45 - r.a) * .25 + mb.r * .10 - high * .9);
      #endif
      #ifdef CLIFF
      float turf = smoothstep(1.4, 2.6, (mb.a - .502) * 21.2 + ((n2(vWp.xz * .23) - .5) * .22 + (n1(vWp.xz * .19) - .5) * .12) * 4.);   /* (as far from the sea as the ground's own grass begins: over sand there is no turf to hang) */ ms *= .3 + .7 * turf;
      #endif
      vec3 mc = mix(grassCol(vWp.xz, mb) * .8, vec3(.075, .082, .024), .45) * (.7 + .6 * g); c = mix(c, mc, ms * .88); rkT *= 1. - ms * .6;
      #ifdef CLIFF
      { /* the turf hangs over the top: tongues of it, uneven, a dark line of earth under them */
        float under = vCl.x * 2., hang = .06 + .42 * n1(vec2(hc * .37, vWp.x * .05 + vWp.z * .05)) * n2(vec2(hc * .30, .7)) + .10 * n2(vec2(hc * 2.3, vWp.y * .2)), low1 = 1. - high * .6, gl = smoothstep(hang + .03, hang - .05, under) * smoothstep(-.45, .0, up + g * .2) * low1 * turf; float eb = smoothstep(hang + .22, hang + .02, under) * (1. - gl) * low1 * turf * smoothstep(.9, .4, up); c = mix(c, vec3(.090, .064, .040) * (.7 + .7 * g), eb * .8); float bl = mix(n2(vec2(hc * 3.1, vWp.y * .22)), n2(vWp.xz * 2.3), smoothstep(.35, .75, up));   /* (blades hang down a face; on the flat they are a sward) */ vec3 tc = grassCol(vWp.xz, mb) * (.42 + .95 * bl) * mix(.72, 1.05, smoothstep(hang, .0, under)); c = mix(c, tc, gl); rkT *= 1. - gl * .8;
        float sc = (1. - turf) * smoothstep(.25, .6, up) * smoothstep(.30, .04, under + (n2(vWp.xz * 1.1) - .5) * .30); if (sc > .01) { lay(${GROUND.id.sand}, q.xz, ex.xz, ey.xz, a, b); c = mix(c, a.rgb, sc); rkT *= 1. - sc; } }
      #endif
      { float tb = smoothstep(2.6, 1.0, (mb.a - .502) * 21.2) * step(vWp.y, 1.6); if (tb > .01) { float th = vWp.y + .1 + (g - .5) * .28 + (m1 - .5) * .22, wb = smoothstep(.62, .34, th), wd1 = smoothstep(.24, .08, th) * smoothstep(.30, .55, g * .7 + m1 * .4), bn = smoothstep(.62, .50, th) * smoothstep(.20, .34, th) * smoothstep(.55, .70, n2(vWp.xz * 1.7 + vWp.y * 2.3)); c = mix(c, c * vec3(.44, .45, .44), wb * tb); c = mix(c, vec3(.075, .088, .030) * (.6 + .8 * r.a), wd1 * tb * .85); c = mix(c, vec3(.46, .44, .38), bn * tb * .32); ms *= 1. - wb * tb; } }
      if (uFallAt[0].w > 0.) { float fw = fallWet(vWp); if (fw > .01) { c = mix(c, c * vec3(.42, .45, .43), fw); c = mix(c, vec3(.060, .085, .030) * (.6 + .9 * r.a), fw * smoothstep(.50, .66, n1(vWp.xz * .23 + vWp.y * .17) * .6 + g * .4) * .7); } }
      c *= mix(.55, 1., smoothstep(-.02, .32, over + (g - .5) * .1)); { float sn = up + (g - .5) * .30 + (r.a - .5) * .16 + (n1(vWp.xz * .8 + 3.) - .5) * .16, sk = smoothstep(.70, .79, sn) * snowAt(vWp); c = mix(c, c * .72, smoothstep(.56, .70, sn) * snowAt(vWp) * (1. - sk) * .6); c = mix(c, vec3(.93, .96, 1.) * snowLit(), sk * .97); rkT *= 1. - sk * .85; } diffuseColor.rgb = c; }`   /* (snow lies on tops and ledges and ends there, with a wet dark line under it) */, fNormal: 'normal = normalize(normal - mat3(viewMatrix) * (rkT - normalize(vWn) * dot(rkT, normalize(vWn))) * .58);' }));

/* ---------- what lies about by itself ---------- */
const rockGeo = (v, l) => { const k = new Kit('rock' + v), R = k.R; stone(k, 1.05, .62, .88, { y: -.1, ry: R() * 6, rz: (R() - .5) * .3, round: .35 + .15 * (v % 3), beds: v % 2 ? .6 : 0, det: l ? 3 : 5, c: TINT[v % 4] }); if (v % 2) { stone(k, .5, .36, .44, { x: .56, y: -.06, z: .2, round: .4, det: l ? 1 : 3 }); stone(k, .3, .2, .26, { x: -.5, y: -.04, z: .34, round: .5, det: l ? 1 : 2 }); } return k.build(); };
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
