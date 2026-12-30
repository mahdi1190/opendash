/* ============================================================
   THE SOIL YOU WORK, SEEN AND FELT (team GROW, Fleetwater 4.0; the rules: src/app/94-garden-grow-f1soil.js, the hands: 94-garden-grow-f2hands.js)
     the ground     a hoed cell is written into the ground's own mask (V.land.A, the bed channel): no blade grows there, the ridges show, and the
                    value says how wet it is (groundSurf in 10-land.js: 255 dry, 178 dark and wet). It changes over a quarter of a second, not at once.
     on it          clods, weeds and flecks of compost: one draw for each kind, only near you
     the marker     the cell the tool in your hand would touch: a line round it that reads on grass, soil and snow alike
     the body       V.GROWDO till smooth sowrow compost weed reap found; hoe, pouch and sickle in the hand
   window.gardenFarmHeight / gardenFarmGround / gardenFarmShade tell the rules what the ground is really like.
   ============================================================ */
{
const { sin, cos, PI, abs } = Math, rnd = (a) => (Math.random() - .5) * 2 * a, DRY = 255, DAMP = 232, WET = 209, R2 = 24 * 24;

/* ---------- what the ground is like, for the rules ---------- */
const steepAt = (x, y) => !V.height ? 0 : Math.max(abs(V.height(x + .5, y) - V.height(x - .5, y)), abs(V.height(x, y + .5) - V.height(x, y - .5)) / ZS);
window.gardenFarmHeight = (x, y) => V.height ? V.height(x, y) : 1;   // (the first moments: the land is not there yet)
window.gardenFarmShade = (x, y) => { try { return V.maskAt(x + .5, y + .5).forest > .55; } catch (e) { return false; } };
/** Is there a town house on, or within m units of, this spot? (The plan of the houses is not in the map's cells.) */
let lotGrid = null, lotOf = null;
window.gardenHouseNear = (x, y, m) => {
  const T = V.cityTown; if (!T || !T.lots.length) return false; if (lotOf !== T.lots) { lotOf = T.lots; lotGrid = new Map(); for (const q of T.lots) { if (!q.Q) continue; const X = q.Q.map(p => p[0]), Z = q.Q.map(p => p[1]); for (let j = Math.floor((Math.min(...Z) - 3) / 8); j <= Math.floor((Math.max(...Z) + 3) / 8); j++) for (let i = Math.floor((Math.min(...X) - 3) / 8); i <= Math.floor((Math.max(...X) + 3) / 8); i++) { const k = i + ',' + j; (lotGrid.get(k) || lotGrid.set(k, []).get(k)).push(q.Q); } } }
  const z = y * ZS; for (const Q of lotGrid.get(Math.floor(x / 8) + ',' + Math.floor(z / 8)) || []) { let inside = false, d = 9; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [ax, az] = Q[i], [bx, bz] = Q[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside; const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } if (inside || d < (m || 0)) return true; }
  return false;
};
window.gardenFarmGround = (x, y) => {
  if (window.gardenHouseNear(x + .5, y + .5, .4)) return 'A house stands here';
  if (!V.land || !V.land.A) return ''; let q = null; try { q = V.maskAt(x + .5, y + .5); } catch (e) { return ''; }
  if (q.hard < .12) return 'Paving: no hoe goes through that'; if (q.sea < 1.3) return 'Too close to the sea'; if (q.fresh < .5) return 'Too wet here'; if (q.rock > .4) return 'Bare rock: nothing to hoe'; if (V.cragTop && V.cragTop(x + .5, y + .5) > V.height(x + .5, y + .5) - .1) return 'Bare rock: nothing to hoe';
  return steepAt(x + .5, y + .5) > .85 ? 'Too steep to hoe' : '';
};

/* ---------- the mask: which texels are soil, and how wet ---------- */
const now = new Map(), was = new Map(), fades = new Map(); let maskOf = null, seen = null, seenPlants = null, look = 0, stuffAt = null, stuffKey = '';
const box = (x, y, small) => { const per = HN / LS, i0 = Math.round((x - L0 + (small ? .22 : 0)) * per), j0 = Math.round((y - L0 + (small ? .22 : 0)) * per), n = Math.max(1, Math.round(per * (small ? .56 : 1))); return [i0, j0, n]; };
function write(k, v) {
  const [x, y, s] = k.split(','), [i0, j0, n] = box(+x, +y, s), A = L.A, T = U.tMaskA.value; let o = was.get(k); const first = !o; if (first) was.set(k, o = new Uint8Array(n * n));
  for (let j = 0; j < n; j++) { const jj = j0 + j; if (jj < 0 || jj >= HN) continue; for (let i = 0; i < n; i++) { const ii = i0 + i; if (ii < 0 || ii >= HN) continue; const z = (jj * HN + ii) * 4 + 3; if (first) o[j * n + i] = A[z]; A[z] = v > 0 ? v : v < 0 ? Math.round(-v * 150) : o[j * n + i]; } T.addUpdateRange((jj * HN + i0) * 4, n * 4); }
  if (v === 0) was.delete(k);
}
/** Ground laid bare by something else (a pit, a molehill): 'x,y' or 'x,y,s' -> how wet (255 dry). Set V.bareNew when it changes. */
V.bare = new Map(); V.bareNew = false;
/** Everything that should be soil now: 'x,y' (a hoed cell) or 'x,y,s' (the small patch a flower stands in). */
function want(m) {
  const S = gardenSoil(m), W = new Map(); for (const [k, c] of S.cells) W.set(k, c.wet === 2 ? WET : c.wet === 1 ? DAMP : DRY);
  for (const p of m.plants || []) { const d = p.def; if (!d || d.cat === 'tree' || d.cat === 'water' || d.cat === 'wild' || d.special === 'heart') continue; for (let b = 0; b < (p.h || d.fp || 1); b++) for (let a = 0; a < (p.w || d.fp || 1); a++) { const k = (p.x + a) + ',' + (p.y + b); if (!W.has(k)) W.set(k + ',s', p.thirsty ? DRY : DAMP); } }
  for (const [k, v] of V.bare) if (!W.has(k)) W.set(k, v);
  return W;
}
function renew(m, quick) {
  const W = want(m), t = V.t; for (const [k, v] of W) { const o = now.get(k); if (o === v) continue; now.set(k, v); fades.set(k, { a: o || 0, b: v, t0: t + (quick || o ? 0 : .13), d: quick ? 0 : o ? .7 : .22 }); }
  for (const [k, v] of now) if (!W.has(k)) { now.delete(k); fades.set(k, { a: v, b: 0, t0: t + (quick ? 0 : .08), d: quick ? 0 : .3 }); }
}
/** What want() reads of the plants, in one number: the garden's record is made anew with every save and every minute, and seldom does anything here differ. */
const beds = (L) => { let h = L.length; for (const p of L) { const i = p.def && p.def.id || ''; h = Math.imul(h, 31) + ((p.planted || 0) % 1e9) + p.x * 4096 + p.y * 2 + (p.thirsty ? 1 : 0) + ((p.w || 0) * 8 + (p.h || 0)) * 512 + (i.charCodeAt(0) * 128 + i.charCodeAt(i.length - 1)) * 32 + i.length | 0; } return h; }; let bedKey = null, bedNew = false;
let wildAt = 0;
/* (round a pit or a molehill nothing stands either, on the cells beside it) */
function hoed(m) { const H = V.hoed, S = gardenSoil(m), W = new Set(); for (const c of S.cells.values()) W.add(c.y * 1024 + c.x); for (const k of V.bare.keys()) { const [x, y] = k.split(',').map(Number); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) W.add((y + b) * 1024 + x + a); } let n = 0; for (const c of W) if (H.has(c)) n++; if (n === W.size && n === H.size) return; H.clear(); for (const c of W) H.add(c); wildAt = V.t + .16; }
function fadeFrame(t) {
  if (wildAt && t > wildAt) { wildAt = 0; V.strewAgain(); }
  if (!fades.size) return; let any = false;
  for (const [k, f] of fades) { const u = f.d ? clamp((t - f.t0) / f.d, 0, 1) : 1; if (u <= 0) continue; const v = u >= 1 ? f.b : f.a && f.b ? Math.round(lerp(f.a, f.b, u)) : -(f.b ? u : 1 - u); write(k, v === 0 && u < 1 ? -.01 : v); any = true; if (u >= 1) fades.delete(k); }
  if (any) U.tMaskA.value.needsUpdate = true;
}

/* ---------- clods, weeds, compost ---------- */
let group = null, G = null; const SETS = {}, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), hash = (x, y, i) => { const s = sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453; return s - Math.floor(s); };
/** A leaf of a weed: flat, bent over, two sided. */
const blade = (k, a, h, out, c, w) => { const x = cos(a), z = sin(a), q = (w || .014) * 1.7, at = (u, r, s) => [x * r - z * s, h * u, z * r + x * s], P = [at(0, .01, -q), at(0, .01, q), at(.6, out * .4, -q * .8), at(.6, out * .4, q * .8), at(1, out, 0)].flat(), n = [x * .3, .9, z * .3]; k.raw(P, [n, n, n, n, n].flat(), [0, 1, 2, 2, 1, 3, 2, 3, 4], c, {}); };
function shapes() {
  if (G) return G; const kit = (id, fn) => { const k = new Kit('soil' + id); fn(k); return k.build(); }; G = {};
  for (let v = 0; v < 2; v++) G['clod' + v] = kit('clod' + v, (k) => { for (let i = 0; i < 9; i++) { const h = (n) => hash(i, v + 3, n), r = .012 + h(1) ** 2 * .030; k.lump(r, ['#a19184', '#b7a89a', '#917d70'][i % 3], { x: (h(2) - .5) * .88, y: r * .35, z: (h(3) - .5) * .7, sy: .7, det: 1, lump: .4 }); } });
  G.weed0 = kit('weed0', (k) => { for (let j = 0; j < 3; j++) k.group({ x: (hash(j, 1, 1) - .5) * .55, z: (hash(j, 1, 2) - .5) * .45, ry: j * 2 }, () => { for (let i = 0; i < 5; i++) blade(k, i * 1.257 + j, .05 + hash(i, j, 4) * .04, .06, ['#7eb73a', '#92c04f', '#6ba336'][i % 3], .013); }); });
  G.weed1 = kit('weed1', (k) => { for (let j = 0; j < 4; j++) k.group({ x: (hash(j, 7, 1) - .5) * .62, z: (hash(j, 7, 2) - .5) * .5, ry: j * 1.7 }, () => { for (let i = 0; i < 6; i++) blade(k, i * 1.047 + j, .10 + hash(i, j, 4) * .14, .05 + hash(i, j, 5) * .09, ['#6caa32', '#8cc044', '#5a9631', '#a2bd61'][i % 4], .016); if (j % 2 === 0) { k.tube([[0, 0, 0], [.012, .12, .01], [.02, .21, 0]], .005, '#8cc044', { seg: 4 }); k.ball(.022, '#f7cf4a', { x: .02, y: .215, z: 0, sy: .55, seg: 8, rows: 5 }); } }); });
  G.rich = kit('rich', (k) => { for (let i = 0; i < 26; i++) { const h = (n) => hash(i, 11, n), a = h(3) * PI; k.brick(.012 + h(4) * .03, .004, .005 + h(5) * .006, ['#472f1e', '#d6b368', '#5a3b23', '#b28138', '#3c2619'][i % 5], { x: (h(1) - .5) * .86, y: .012 + h(6) * .012, z: (h(2) - .5) * .68, ry: a, rz: (h(7) - .5) * .4 }); } });
  return G;
}
let leafy = null;
function setOf(id, n) {
  let s = SETS[id]; if (s && s.max >= n) return s; if (s) { group.remove(s.m); s.m.dispose(); } if (!leafy) leafy = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'soilweed', vWorld: 'float sw = max(0., position.y); v3w.xz += uWind * sw * (.18 * sin(uTime * 2.1 + v3w.x * 1.3 + v3w.z * .9) + .1) * (.6 + uGust);', rim: .2 });
  const max = Math.max(64, Math.ceil(n * 1.5)), m = new THREE.InstancedMesh(shapes()[id], /weed/.test(id) ? leafy : V.mats.solid, max); m.receiveShadow = true; m.castShadow = /weed1/.test(id); m.frustumCulled = false; m.userData.shared = true; group.add(m); return SETS[id] = { m, max };
}
function stuff(m, f) {
  const S = gardenSoil(m), L4 = { clod0: [], clod1: [], weed0: [], weed1: [], rich: [] };
  for (const c of S.cells.values()) { const dx = c.x + .5 - f.x, dz = (c.y + .5) * ZS - f.z; if (dx * dx + dz * dz > R2) continue; const o = m.occ.get(c.x + ',' + c.y); L4[hash(c.x, c.y, 1) < .5 ? 'clod0' : 'clod1'].push(c); if (c.weeds) L4[c.weeds > 1 ? 'weed1' : 'weed0'].push(c); if (c.rich) L4.rich.push(c); void o; }
  for (const id in L4) { const l = L4[id]; if (!l.length) { if (SETS[id]) SETS[id].m.visible = false; continue; } const s = setOf(id, l.length); s.m.visible = true; s.m.count = l.length;
    l.forEach((c, i) => { const h = hash(c.x, c.y, 2), x = c.x + .5, y = c.y + .5; _q.setFromAxisAngle(UP, /clod|rich/.test(id) ? (h < .5 ? 0 : PI) : h * 6.28); const k = id === 'rich' ? .9 + c.rich * .05 : .85 + h * .35; _m.compose(_p.set(x, V.height(x, y) + (id === 'rich' ? .004 : 0), y * ZS), _q, _s.set(/clod|rich/.test(id) ? 1 : k, k, /clod|rich/.test(id) ? 1 : k)); s.m.setMatrixAt(i, _m); if (/clod/.test(id)) s.m.setColorAt(i, _c.setRGB(...(c.wet === 2 ? [.30, .22, .17] : c.wet ? [.46, .35, .26] : [.70, .54, .40]))); else s.m.setColorAt(i, _c.setRGB(1, 1, 1)); });
    s.m.instanceMatrix.needsUpdate = true; if (s.m.instanceColor) s.m.instanceColor.needsUpdate = true; }
}

/* ---------- the marker on the ground ---------- */
const MAXC = 9, GN = 5; let ghost = null, ghostKey = '', ghostA = 0;
function ghostMesh() {
  const N = (GN + 1) ** 2, g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXC * N * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(MAXC * N * 2), 2)); g.setAttribute('edge', new THREE.BufferAttribute(new Float32Array(MAXC * N * 4), 4));
  for (let c = 0; c < MAXC; c++) for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const a = c * N + j * (GN + 1) + i; I.push(a, a + GN + 1, a + 1, a + 1, a + GN + 1, a + GN + 2); } g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uC: { value: new THREE.Color('#fff4d0') }, uA: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'attribute vec4 edge; varying vec4 vE; varying vec2 vU; void main(){ vU = uv; vE = edge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    /* a light line with a dark one outside it, only along the outer sides of the cells together: seen on snow and on black soil */
    fragmentShader: 'uniform vec3 uC; uniform float uA, uT; varying vec4 vE; varying vec2 vU; void main(){ float d = 1.; if (vE.x > .5) d = min(d, vU.x); if (vE.y > .5) d = min(d, 1. - vU.x); if (vE.z > .5) d = min(d, vU.y); if (vE.w > .5) d = min(d, 1. - vU.y); float w = fwidth(vU.x) * 1.2 + .004, dark = smoothstep(.0, w, d) * (1. - smoothstep(.085, .085 + w, d)), line = smoothstep(.022, .022 + w, d) * (1. - smoothstep(.062, .062 + w, d)); vec3 c = mix(vec3(.03, .022, .015), uC, line); float a = max(max(dark * .62, line), .13); gl_FragColor = vec4(mix(uC, c, max(dark, line)), a * uA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 3; m.castShadow = m.receiveShadow = false; m.visible = false; return m;
}
function ghostFrame(dt, t) {
  const A = typeof gardenFarmAim === 'function' ? gardenFarmAim() : null, on = !!A && (A.ok || A.why && !(A.do === 'seeds' && /^Something/.test(A.why))) && V.playing; ghostA = clamp(ghostA + (on ? dt * 9 : -dt * 7), 0, 1); if (!ghost) return; ghost.visible = ghostA > .01; if (!ghost.visible) { ghostKey = ''; return; }
  if (on) { const cells = A.cells.slice(0, MAXC), key = cells.join('|'); ghost.material.uniforms.uC.value.set(A.ok ? (A.do === 'can' ? '#bfe6f5' : A.do === 'reap' || A.do === 'pick' ? '#ffe08a' : '#fdf6dc') : '#e79a86');
    if (key !== ghostKey) { ghostKey = key; const P = ghost.geometry.attributes.position, uv = ghost.geometry.attributes.uv, E = ghost.geometry.attributes.edge, set = new Set(cells.map(c => c[0] + ',' + c[1])); let v = 0;
      for (const [x, y] of cells) { const e = [set.has((x - 1) + ',' + y) ? 0 : 1, set.has((x + 1) + ',' + y) ? 0 : 1, set.has(x + ',' + (y - 1)) ? 0 : 1, set.has(x + ',' + (y + 1)) ? 0 : 1]; for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++, v++) { const px = x + i / GN, py = y + j / GN; P.setXYZ(v, px, V.stand(px, py) + .022, py * ZS); uv.setXY(v, i / GN, j / GN); E.setXYZW(v, ...e); } }
      ghost.geometry.setDrawRange(0, cells.length * GN * GN * 6); P.needsUpdate = uv.needsUpdate = E.needsUpdate = true; } }
  const busy = _gfm.down || _gfm.press; ghost.material.uniforms.uA.value = ghostA * (!A || A.ok ? busy ? .95 : .72 + .12 * sin(t * 4) : busy ? .8 : .22);
}

/* ---------- the tools in the hand ---------- */
const MY = {
  pouch: () => V.growTool('pouch'),
};
{ const tool0 = V.tool; V.tool = (id) => MY[id] ? MY[id]() : tool0(id); }   // (a new one each time: you and a friend may both hold a pouch)
/** What the ring's own tools look like in your hand (75-live.js asks). */
const IN_HAND = { net: 'net', rod: 'rod', paths: 'path', hoe: 'hoe', stakes: 'stakes' };   // what else you chose from the ring is in your hand too
V.farmTool = () => { const t = typeof gardenFarmTool === 'function' ? gardenFarmTool() : ''; if (t) return t === 'till' ? 'hoe' : t === 'seeds' ? 'pouch' : ''; let r = ''; try { r = gardenB2RingTool(); } catch (e) { r = ''; } return IN_HAND[r] || ''; };

/* ---------- the body ---------- */
const P = V.pose;
P('hoeing', { quick: 22, d: .5, ex: 'effort', k: [[0, { R: [-.06, .40, .22], L: [.07, .22, .26], tx: .06, hx: .12, lLx: -.42, sL: .4, lRx: .16, sR: .2, wR: .5 }], [.34, { R: [-.05, .12, .36], L: [.06, .02, .30], tx: .50, hx: .06, wR: 1.15 }], [.46, { R: [-.05, .10, .35], tx: .53 }], [.74, { R: [-.07, .12, .22], L: [.07, .06, .20], tx: .34 }], [1, { R: [-.06, .40, .22], L: [.07, .22, .26], tx: .06, wR: .5 }]] });
P('raking', { quick: 20, d: .52, ex: 'calm', k: [[0, { R: [-.05, .12, .38], L: [.07, .10, .28], tx: .40, hx: .1, lLx: -.36, sL: .32, lRx: .14, sR: .15, wR: .95 }], [.5, { R: [-.08, .14, .20], L: [.09, .12, .14], tx: .24 }], [1, { R: [-.05, .12, .38], L: [.07, .10, .28], tx: .40 }]] });
P('sowlow', { quick: 20, d: .42, ex: 'calm', k: [[0, { L: [.08, .14, .2], R: [.02, .18, .22], tx: .30, hx: .16, lLx: -.42, sL: .45, lRx: .1, sR: .3 }], [.45, { R: [-.06, .02, .38], tx: .58, hx: 0, wR: -.4 }], [.62, { R: [-.05, .0, .37], tx: .6 }], [1, { R: [.02, .18, .22], tx: .30, wR: 0 }]] });
P('tugging', { quick: 22, d: .44, ex: 'effort', k: [[0, { R: [-.05, .02, .32], L: [.05, .02, .32], tx: .72, hx: -.12, lLx: -.62, sL: .9, lRx: -.1, sR: .7 }], [.42, { R: [-.05, .04, .30], L: [.05, .04, .30], tx: .66 }], [.62, { R: [-.07, .32, .24], L: [.07, .24, .24], tx: .14, sL: .5, lLx: -.4 }], [1, { R: [-.05, .02, .32], L: [.05, .02, .32], tx: .72 }]] });
P('reaping', { quick: 20, d: .46, ex: 'effort', k: [[0, { R: [-.34, .16, .26], L: [.06, .06, .34], tx: .50, ty: -.45, hx: 0, lLx: -.5, sL: .6, lRx: .05, sR: .35 }], [.4, { R: [.14, .06, .34], L: [.12, .10, .30], tx: .56, ty: .35 }], [.6, { R: [.16, .08, .3], L: [.13, .16, .26], tx: .5, ty: .38 }], [1, { R: [-.34, .16, .26], L: [.06, .06, .34], tx: .50, ty: -.45 }]] });
const SO = ['#7c522a', '#9f6d3e', '#5d3b20'], snowy = () => U.uSnow.value > .35, put = (at, kind, o) => ({ at, d: 0, fx: 1, on: () => V.fx(kind, typeof o === 'function' ? o() : o) });
Object.assign(V.GROWDO, {
  till: (c) => { c.pose('hoeing', .5); if (!c.me || !(LV.toolKey === 'hoe')) c.hold(V.tool('hoe'), .8); return [put(.15, 'soil', { x: c.x, y: c.g + .04, z: c.z, n: 10, w: .55, d: .3, up: 1.5, out: .6, size: .026, c: SO }), snowy() ? put(.15, 'snow', { x: c.x, y: c.g + .06, z: c.z, n: 8, w: .6, d: .4, up: 1.1, out: .7 }) : put(.17, 'leaf', { x: c.x, y: c.g + .06, z: c.z, n: 4, w: .5, up: .9, size: .03, c: ['#90c044', '#a7c75a'] }), put(.2, 'dust', { x: c.x, y: c.g + .04, z: c.z, n: 2, w: .4, size: .05 })]; },
  smooth: (c) => { c.pose('raking', .5); if (!c.me || !(LV.toolKey === 'hoe')) c.hold(V.tool('hoe'), .8); return [put(.1, 'dust', { x: c.x, y: c.g + .04, z: c.z, n: 5, w: .7, d: .4, size: .06 })]; },
  sowrow: (c) => { c.pose('sowlow', .42); if (!c.me || LV.toolKey !== 'pouch') c.hold(V.growTool('pouch'), .8); let s = null; try { s = V.thing('seed', c.id); } catch (e) { s = null; } return [s ? V.fly(s, () => c.hand('R'), [c.x, c.g + .03, c.z], { at: .1, d: .2, arc: .12, spin: 7, s0: .45, s1: .4 }) : put(.1, 'chip', () => { const p = c.hand('R'); return { x: p.x, y: p.y, z: p.z, n: 4, size: .02, c: ['#f2e6ba', '#c2a053'] }; }), put(.3, 'soil', { x: c.x, y: c.g + .03, z: c.z, n: 5, w: .16, d: .12, up: .7, size: .018, c: SO })]; },
  compost: (c) => { c.pose('sowcast', .6); return [.12, .28].map(at => put(at, 'soil', () => { const p = c.hand('R'); return { x: p.x, y: p.y, z: p.z, n: 9, dir: [(c.x - p.x) * 1.8, .5, (c.z - p.z) * 1.8], out: .4, size: .024, c: ['#472f1e', '#d6b368', '#5a3b23'] }; })); },
  weed: (c) => { c.pose('tugging', .44); const k = new Kit('pulled'); for (let i = 0; i < 7; i++) blade(k, i * .9, .14 + (i % 3) * .03, .07, ['#7eb73a', '#92c04f', '#6ba336'][i % 3], .013); for (let i = 0; i < 4; i++) k.tube([[0, 0, 0], [cos(i * 1.6) * .02, -.05, sin(i * 1.6) * .02], [cos(i * 1.6) * .035, -.09 - i * .008, sin(i * 1.6) * .03]], .003, '#d8c192', { seg: 3 }); return [put(.2, 'soil', { x: c.x, y: c.g + .05, z: c.z, n: 9, w: .2, up: 1.6, size: .02, c: SO }), V.fly(V.mesh(k, V.mats.actor), [c.x, c.g + .05, c.z], [c.x + rnd(.5) - sin(c.yaw) * .9, c.g + .02, c.z - cos(c.yaw) * .9], { at: .2, d: .5, arc: .7, spin: 9, s0: 1, s1: .7 })]; },
  reap: (c) => { c.pose('reaping', .46); c.hold(V.tool('sickle'), .7); return [put(.14, 'leaf', { x: c.x, y: c.g + .18, z: c.z, n: 9, w: .8, d: .5, up: 1.1, out: .9, size: .034, c: ['#d4d27b', '#e9d274', '#9abf52'] })]; },
  found: (c) => { let m = null; try { m = V.thing(/^seed:/.test(c.id) ? 'seed' : 'crop', String(c.id).replace(/^\w+:/, '')); } catch (e) { m = null; } return [put(.1, 'glint', { x: c.x, y: c.g + .25, z: c.z, n: 12, w: .3, c: ['#fcecb7', '#fdf5da'] }), m ? V.fly(m, [c.x, c.g + .05, c.z], c.pocket, { at: .1, d: .7, arc: .8, spin: 5, s1: .5 }) : null]; },
});

/* ---------- growing while you watch ---------- */
let grewT = 0, grewKey = '';
function grew() { let m = null; try { m = gardenHere(); } catch (e) { m = null; } if (!m || m.worldPending || !V.playing) return; let h = m.plants.length; for (const p of m.plants) h = (h * 31 + p.stage * 7 + (p.ripe ? 3 : 0) + (p.dry ? 1 : 0)) | 0; const k = (m.visit ? 'v' : '') + h; if (k !== grewKey) { const first = !grewKey; grewKey = k; if (!first) V.syncWorld(m, true); } }

/* ---------- every frame ---------- */
V.parts.push({ name: 'soil',
  build() { group = new THREE.Group(); group.name = 'soil'; S.scene.add(group); for (const k in SETS) delete SETS[k]; ghost = ghostMesh(); group.add(ghost); now.clear(); was.clear(); fades.clear(); seen = seenPlants = bedKey = maskOf = null; ghostKey = ''; },
  frame(dt, t) {
    if (!group || typeof gardenSoil !== 'function' || !L.A || !U.tMaskA.value) return; if (maskOf !== L.A) { maskOf = L.A; now.clear(); was.clear(); fades.clear(); seen = null; }
    gardenFarmFrame(); if (t > look || _gfm.down || _gfm.press) { look = t + .2; let m = null; try { m = gardenHere(); } catch (e) { m = null; } if (m && !m.worldPending) { const s = gardenSoil(m), first = !seen, f = LV.me ? LV.me.root.position : U.uFocus.value; if (m.plants !== seenPlants) { seenPlants = m.plants; const k = beds(m.plants); if (k !== bedKey) { bedKey = k; bedNew = true; } } if (s !== seen || bedNew || V.bareNew) { if (s !== seen || V.bareNew) { hoed(m); stuffKey = ''; } bedNew = V.bareNew = false; seen = s; renew(m, first); } const key = Math.round(f.x / 5) + ',' + Math.round(f.z / 5); if (key !== stuffKey) { stuffKey = key; stuff(m, f); } } }
    if (t > grewT) { grewT = t + 3; grew(); }   // (plants grow while you stand there: the world is told when a stage has changed)
    fadeFrame(t); ghostFrame(dt, t);
  } });
}
