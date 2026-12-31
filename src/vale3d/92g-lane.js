/* ============================================================
   DRAWN BY THE SHORT WAY. For every single thing it draws three.js asks some sixty questions again (is this still its program, are the lamps the same, has a list of its corners changed, what is bound
   where), although in a town three hundred things in a row wear the same few surfaces and have not changed since yesterday. Here three.js draws the first of each surface, with everything that belongs
   to it, and the rest of them follow by the short way: where it stands, its corners, draw. The same program, the same numbers, the same picture.
     A thing goes the short way once three.js has drawn it (what it was drawn with is noted on it: _ln for the lens, _ls for the sun) and for as long as nothing of that has changed: its shape, its
     surface, the versions of its lists. Whatever has changed is three.js's again for that picture.
     V.lane = false: three.js draws everything itself (to compare the two).
   Read by 92c-lean.js, which has the lists: laneOf(n), laneSun(n), laneGo(), laneOver().
   ============================================================ */
{
V.lane = true; V.laneN = { lens: 0, sun: 0, next: 0, joint: 0, first: 0, slow: 0 };
const P0 = THREE.Object3D.prototype, plain = P0.onBeforeRender, plainA = P0.onAfterRender, plainS = P0.onBeforeShadow, plainE = P0.onAfterShadow, SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
let KEY = new Float64Array(1024), KEYS = KEY; const RO = [], PUT = [], NO = new WeakMap(); const LIST = [], SUN = [], leads = [], N = V.laneN; let joint = false; let r = null, gl = null, draw = null, tex = null, firstS = null, inside = false, frame = 0, era = 0;
const gone = function () { this._dead = (this._dead || 0) + 1; };
/* One surface on two kinds of thing (a jacket on a body with joints, and on a peg) is two programs, and three.js, which remembers one for each surface, looked for the other among all of them every time
   it came to it: thirty millionths of a second, some seventeen times a picture. So each kind has a surface of its own here, which is the first in everything (it reads whatever it is asked through to
   it) but for the place three.js keeps its notes in. Glass seen from both sides is drawn twice, the back of it first, and was taken for a changed surface each time: the same. */
V.twins = true; const TWINS = new WeakMap(); let twinN = 0;
function twin(m, o) {
  let k = o.isBatchedMesh === true ? 2 : o.isInstancedMesh === true ? o.instanceColor !== null ? 4 : 3 : o.isSkinnedMesh === true ? 1 : 0; if (m.vertexColors === true && o.geometry.attributes.color !== undefined && o.geometry.attributes.color.itemSize === 4) k += 5;
  let less = 0; if (m.transparent === true && m.forceSinglePass === false && m.side !== THREE.DoubleSide) { const q = m._two || (m._two = { side: m.side, v: m.version, n: 0, on: false }); if (q.side !== m.side) q.on = true; if (q.on) { if (m.version !== q.v) q.n++; k += 10 + 10 * m.side; less = q.n; } q.side = m.side; q.v = m.version; }
  if (k === 0) return m; let L = TWINS.get(m); if (L === undefined) { TWINS.set(m, L = []); m.addEventListener('dispose', () => { for (const t of L) if (t) t.dispatchEvent({ type: 'dispose' }); TWINS.delete(m); }); }
  let t = L[k]; if (t === undefined) { t = L[k] = Object.create(m, { id: { value: 1e7 + twinN++ }, _listeners: { value: {}, writable: true } }); if (k > 9) Object.defineProperty(t, 'version', { value: 0, writable: true }); } if (k > 9) t.version = m.version - less; return t;
}
/** What a shape is made of just now: its lists and their versions. */
function lists(L, o, g) {
  const A = g.attributes, at = []; L.vs = 0; L.era = era; for (const k in A) { const a = A[k]; if (a.isGLBufferAttribute) return false; const d = a.isInterleavedBufferAttribute ? a.data : a; at.push(k, a, d, d.version); L.vs += d.version; } if (g._dead === undefined) { g._dead = 0; g.addEventListener('dispose', gone); }
  L.g = g; L.at = at; L.ix = g.index; L.iv = g.index ? g.index.version : 0; L.dead = g._dead; L.ty = g.index ? (g.index.array instanceof Uint32Array ? 5125 : g.index.array instanceof Uint8Array ? 5121 : 5123) : 0; L.by = L.ty === 5125 ? 4 : L.ty === 5121 ? 1 : 2; L.im = L.ic = null; L.imv = L.icv = 0;
  if (o.isInstancedMesh === true) { L.im = o.instanceMatrix; L.imv = L.im.version; L.ic = o.instanceColor; L.icv = L.ic ? L.ic.version : 0; } return true;
}
/** Is it still as it was noted? */
function same(L, o) {
  const g = o.geometry; if (g !== L.g || L.era !== era || L.dead !== g._dead || g.index !== L.ix || L.ix !== null && L.ix.version !== L.iv) return false; const A = g.attributes, at = L.at; for (let i = 0; i < at.length; i += 4) if (A[at[i]] !== at[i + 1] || at[i + 2].version !== at[i + 3]) return false;
  if (L.im !== null && (o.instanceMatrix !== L.im || L.im.version !== L.imv || o.instanceColor !== L.ic || L.ic !== null && L.ic.version !== L.icv)) return false; return true;
}
/** Only a list's numbers are new: three.js has sent them in this very picture. */
function again(L, o) { const g = o.geometry; if (g !== L.g || L.era !== era || L.dead !== g._dead || g.index !== L.ix) return false; const A = g.attributes, at = L.at; for (let i = 0; i < at.length; i += 4) if (A[at[i]] !== at[i + 1] || at[i + 1].isInterleavedBufferAttribute && at[i + 1].data !== at[i + 2]) return false; if (L.im !== null && (o.instanceMatrix !== L.im || o.instanceColor !== L.ic)) return false; for (let i = 0; i < at.length; i += 4) { L.vs += at[i + 2].version - at[i + 3]; at[i + 3] = at[i + 2].version; } if (L.ix) { if (L.iv !== L.ix.version) L.vs += .5; L.iv = L.ix.version; } if (L.im) L.imv = L.im.version; if (L.ic) L.icv = L.ic.version; return true; }
const fit = (o) => o.isMesh === true && o.isBatchedMesh !== true && o.morphTexture == null && !o.geometry.morphAttributes.position;
/* (another of the same surface right after it may follow by the short way too, whatever that surface is; .once: a hook that does its work at the first one of a picture alone) */
const fitS = (m) => m.wireframe !== true && !(m.transparent === true && m.side === THREE.DoubleSide && m.forceSinglePass === false);
const fitM = (o, m) => m.transparent !== true && m.depthTest === true && m.depthWrite === true && m.depthFunc === 3 && m.wireframe !== true && m.isShaderMaterial !== true && o.onBeforeRender === plain && o.onAfterRender === plainA;
/** three.js has just drawn it: with what? */
function note(o, m, sun, tw) {
  if (o._lnNo === o.geometry) return null; const p = r.properties.get(tw).currentProgram; let L = sun ? o._ls : o._ln; if (L && L.m === m && L.src === o.material && L.mv === m.version && L.prog === p && L.rs === o.receiveShadow && again(L, o)) return L; if (sun) o._ls = null; else o._ln = null; if (!p || gl.getParameter(gl.CURRENT_PROGRAM) !== p.program) return null;   // (it was left out, or drawn in bare stone: 89-ready.js)
  L = { m, src: o.material, sv: o.material.version, mv: m.version, own: o.customDepthMaterial, ok: sun || fitM(o, m), no: numb(m, p, o.receiveShadow), b: o.boundingSphere || o.geometry.boundingSphere || null, prog: p, rs: o.receiveShadow, vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING), u: names(p), at: null, g: null }; if (!lists(L, o, o.geometry)) { o._lnNo = o.geometry; return null; } if (sun) o._ls = L; else o._ln = L; return L;
}
/* (the surfaces in three's own order: what lies in one and the same plane is drawn in the same order as ever) */
const numb = (m, p, rs) => { let L = NO.get(m); if (!L) NO.set(m, L = []); let i = L.indexOf(p); if (i < 0) i = L.push(p) - 1; return (m.id % 1048576) * 8 + (i & 3) * 2 + (rs ? 1 : 0); };
const NAMES = new WeakMap(), names = (p) => { let u = NAMES.get(p); if (!u) { const M = p.getUniforms().map; NAMES.set(p, u = { mv: M.modelViewMatrix || null, nm: M.normalMatrix || null, mm: M.modelMatrix || null, bm: M.bindMatrix || null, bi: M.bindMatrixInverse || null, bt: M.boneTexture || null }); } return u; };
/** May it go the short way in this picture? Then it is on the list. */
/* (sure: nothing has stirred where it stands for a second or two. Then all of it is asked in every fourth picture, and in the others only whether it is the same thing with the same surface) */
V.laneOf = (n, sure) => { const L = n._ln; if (sure === true && L !== undefined && L !== null && L.era === era && n._lf === frame - 1 && (frame + n.id & 3) !== 0 && L.src === n.material && L.mv === L.m.version && L.g === n.geometry && L.dead === L.g._dead && L.rs === n.receiveShadow && L.m.visible) { const J = n._jp; if (J === null || joint && J.state === 2) { if (J !== null) J.use = frame; n._lf = frame; LIST.push(n); return true; } } if (L === undefined || L === null || !L.ok || L.src !== n.material || L.mv !== L.m.version || !L.m.visible || L.rs !== n.receiveShadow || n.isSkinnedMesh === true && tex === null || !same(L, n)) return false; LIST.push(n); n._lf = frame; n._jp = joint && L.im === null && n.isSkinnedMesh !== true ? V.jointOf(n, L, frame) : null; return true; };
V.laneSun = (n) => { const L = n._ls, m = n.material; if (L === undefined || L === null || L.src !== m || L.sv !== m.version || !m.visible || L.own !== n.customDepthMaterial || n.receiveShadow !== L.rs || n.isSkinnedMesh === true && tex === null || !same(L, n)) return false; SUN.push(n); n._jp = joint && L.im === null && n.isSkinnedMesh !== true ? V.jointOf(n, L, frame, true) : null; return true; };
/** The lists are whole: in the order of their surfaces, and of each the nearest first. The first one of each renderOrder goes to three.js as ever, and the rest come with it. */
V.laneGo = (cam) => {
  frame++; leads.length = 0; const k = LIST.length; if (!k) return leads; const e = cam.matrixWorldInverse.elements; if (KEY.length < k) KEY = new Float64Array(k * 2); if (KEYS.length !== k) KEYS = KEY.subarray(0, k); const A = KEYS; RO.length = 0;
  for (let i = 0; i < k; i++) {
    const n = LIST[i], L = n._ln, b = L.b, w = n.matrixWorld.elements; let x = w[12], y = w[13], z = w[14]; if (b !== null) { const c = b.center; x += w[0] * c.x + w[4] * c.y + w[8] * c.z; y += w[1] * c.x + w[5] * c.y + w[9] * c.z; z += w[2] * c.x + w[6] * c.y + w[10] * c.z; }
    let o = RO.indexOf(n.renderOrder); if (o < 0) o = RO.push(n.renderOrder) - 1; const d = -(e[2] * x + e[6] * y + e[10] * z + e[14]); A[i] = ((o * 8388608 + L.no) * 4096 + (d <= 0 ? 0 : d >= 2047 ? 4095 : d * 2 | 0)) * 8192 + i; if (n.isSkinnedMesh === true) bones(n);
  }
  A.sort(); for (let i = 0; i < k; i++) PUT[i] = LIST[A[i] % 8192]; let was = -1; for (let i = 0; i < k; i++) { const n = LIST[i] = PUT[i]; if (i === 0 || n.renderOrder !== was) { was = n.renderOrder; n._lead = i; leads.push(n); } } PUT.length = 0; return leads;
};
V.laneSunBegin = () => { loosen(); SUN.length = 0; firstS = last.L = null; };
/** (what the sun does not see of it is left out first: the one that brings the others must be drawn) */
V.laneSunGo = (f) => { let k = 0; for (const n of SUN) if (n.frustumCulled === false || n.intersectsFrustum(f)) { SUN[k++] = n; if (n.isSkinnedMesh === true) bones(n); } SUN.length = k; return firstS = k ? SUN[0] : null; };
V.laneOver = () => { loosen(); V.straightOver(); joint = V.joint && !!V.jointOf; for (const n of leads) n._lead = -1; LIST.length = SUN.length = leads.length = 0; firstS = last.L = null; };
const bones = (n) => { const s = n.skeleton; if (n._stay === true && s && s._lf === frame - 1) { s._lf = frame; return; } if (s && s._lf !== frame) { s._lf = frame; s.update(); } };
/** What three.js gives its shadow surface before each thing (the same as its own choice). */
function dress(w, m) { w.visible = m.visible; w.wireframe = m.wireframe; w.side = m.shadowSide !== null ? m.shadowSide : SIDE[m.side]; w.alphaMap = m.alphaMap; w.alphaTest = m.alphaToCoverage === true ? .5 : m.alphaTest; w.map = m.map; w.clipShadows = m.clipShadows; w.clippingPlanes = m.clippingPlanes; w.clipIntersection = m.clipIntersection; w.displacementMap = m.displacementMap; w.displacementScale = m.displacementScale; w.displacementBias = m.displacementBias; w.wireframeLinewidth = m.wireframeLinewidth; w.linewidth = m.linewidth; }
const alike = (a, b) => a === b || a.side === b.side && a.shadowSide === b.shadowSide && a.map === b.map && a.alphaMap === b.alphaMap && a.alphaTest === b.alphaTest && a.alphaToCoverage === b.alphaToCoverage && !a.displacementMap && !b.displacementMap;
const back = (n) => { const e = n.matrixWorld.elements; return e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5]) < 0; };
/** The places of somebody's joints: a small picture on the card, written over in every one of ours. three.js tells the card all about it again each time. */
function joints(t, unit) {
  const p = r.properties.get(t), q = p.__webglTexture; if (q !== undefined && p.__version !== t.version && p.__version > 0 && t.updateRanges.length === 0 && t.isDataTexture === true && t.type === THREE.FloatType && t.format === THREE.RGBAFormat && t.image.width === t.image.height && t.image.width * t.image.width * 4 === t.image.data.length) {
    const s = r.state, w = r.properties.get(t.source); s.bindTexture(gl.TEXTURE_2D, q, gl.TEXTURE0 + unit); s.activeTexture(gl.TEXTURE0 + unit); if (w.__version === undefined) { tex.setTexture2D(t, unit); return; } if (w.__version !== t.source.version) { s.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); s.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); s.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); s.pixelStorei(gl.UNPACK_ALIGNMENT, 4); s.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, t.image.width, t.image.height, gl.RGBA, gl.FLOAT, t.image.data); w.__version = t.source.version; } p.__version = t.version; if (t.onUpdate) t.onUpdate(t); return;
  } tex.setTexture2D(t, unit);
}
/** Where it stands, its corners, draw. (Everything else is as it was for the one before.) Returns the list of corners now bound. */
function quick(n, L, u, unit, at, info) {
  const g = L.g; if (u.mv !== null) u.mv.setValue(gl, n.modelViewMatrix); if (u.nm !== null) u.nm.setValue(gl, n.normalMatrix); if (u.mm !== null) u.mm.setValue(gl, n.matrixWorld);
  if (n.isSkinnedMesh === true) { if (u.bm !== null) u.bm.setValue(gl, n.bindMatrix); if (u.bi !== null) u.bi.setValue(gl, n.bindMatrixInverse); if (u.bt !== null) joints(n.skeleton.boneTexture, unit); }
  if (at !== L.vao) gl.bindVertexArray(at = L.vao); const d = g.drawRange, ix = L.ix, a = d.start > 0 ? d.start : 0, k = Math.min(d.start + d.count, ix !== null ? ix.count : g.attributes.position.count) - a;
  if (k > 0) { if (L.im !== null || g.isInstancedBufferGeometry === true) { const q = L.im !== null ? n.count : Math.min(g.instanceCount, g._maxInstanceCount === undefined ? Infinity : g._maxInstanceCount); if (q > 0) { if (ix !== null) gl.drawElementsInstanced(4, k, L.ty, a * L.by, q); else gl.drawArraysInstanced(4, a, k, q); info.calls++; info.triangles += k / 3 * q; } } else { if (ix !== null) gl.drawElements(4, k, L.ty, a * L.by); else gl.drawArrays(4, a, k); info.calls++; info.triangles += k / 3; } } return at;
}
const HEAP = [], ONE = new THREE.Matrix4(), _nm = new THREE.Matrix3();
/* three.js knows by heart which list of corners is bound. Where one of ours is in its place it is put back before three.js goes on, and not after each thing. (Not so while the sun draws: shapes are sent to the card in between.) */
let at9 = null, hold9 = null; const loosen = () => { if (at9 !== null) { if (at9 !== hold9) gl.bindVertexArray(hold9); at9 = null; } };
const bind = (o, L, u, unit, sun) => { if (at9 === null) { hold9 = gl.getParameter(gl.VERTEX_ARRAY_BINDING); at9 = hold9; } at9 = quick(o, L, u, unit, at9, r.info.render); if (sun || at9 === null) { if (at9 !== hold9) gl.bindVertexArray(hold9); at9 = null; } };
/* what three.js drew last, by itself, if the next one may follow it */
const last = { L: null, cam: null, cw: false };
function follows(o, g, m, cam, sun) {
  const A = last.L; if (A === null || cam !== last.cam || m !== A.m || g !== o.geometry) return false; const L = sun ? o._ls : o._ln; if (L === undefined || L === null || L.m !== m || L.prog !== A.prog || L.mv !== m.version || A.mv !== m.version || L.rs !== o.receiveShadow || L.rs !== A.rs || L.src !== o.material || L.sv !== o.material.version || L.g !== g || sun && !alike(o.material, A.src) || !fit(o) || !sun && (!fitS(m) || o.onBeforeRender !== plain && o.onBeforeRender.once !== true || o.onAfterRender !== plainA) || back(o) !== last.cw || !same(L, o) && !again(L, o)) return false;
  let unit = -1; if (o.isSkinnedMesh === true) { if (tex === null || L.u.bt === null || !L.u.bt.cache.length) return false; unit = L.u.bt.cache[0]; }
  bind(o, L, L.u, unit, sun); N.next++; return true;
}
function run(L9, from, order, cam, sc, sun) {
  const view = cam.matrixWorldInverse, info = r.info.render; let m = null, src = null, prog = null, rs = false, cw = false, hold = gl.getParameter(gl.VERTEX_ARRAY_BINDING), at = hold, u = null, unit = -1; inside = true;
  const flush = () => { if (at !== hold) at = hold; if (u.mv !== null) u.mv.setValue(gl, view); if (u.nm !== null) u.nm.setValue(gl, _nm.getNormalMatrix(view)); if (u.mm !== null) u.mm.setValue(gl, ONE); for (const p of HEAP) { gl.bindVertexArray(V.jointFor(p, prog)); V.jointDraw(p, info); } gl.bindVertexArray(hold); HEAP.length = 0; };   // (what lies in the depot, all at once: 92h-joint.js)
  try { for (let i = from; i < L9.length; i++) {
    const n = L9[i]; if (order !== null && n.renderOrder !== order) break; let L = sun ? n._ls : n._ln; const g = L.g, c = back(n); if (sun && n.onBeforeShadow !== plainS) n.onBeforeShadow(r, n, sc, cam, g, L.m, null);
    n.modelViewMatrix.multiplyMatrices(view, n.matrixWorld);
    if (L.m !== m || L.prog !== prog || L.rs !== rs || c !== cw || sun && !alike(L.src, src) || unit < 0 && n.isSkinnedMesh === true) {
      if (HEAP.length) flush(); if (at !== hold) { gl.bindVertexArray(hold); at = hold; } n.normalMatrix.getNormalMatrix(n.modelViewMatrix); if (sun) dress(L.m, L.src); const was = L.m, tw = V.twins ? twin(was, n) : was; src = L.src; L.cw = c;
      if (V.straight(L, tw, n, cam, sun ? null : sc)) { N.first++; m = was; prog = L.prog; rs = L.rs; cw = c; u = L.u; unit = u.bt !== null && u.bt.cache.length ? u.bt.cache[0] : -1; at = quick(n, L, u, unit, at, info); }
      else { V.straightEnd(); N.slow++; draw.call(r, cam, sun ? null : sc, g, tw, n, null); V.straightSaw(tw, sun ? null : sc); L = note(n, was, sun, tw); if (L) { m = L.m; prog = L.prog; rs = L.rs; cw = c; hold = at = L.vao; u = L.u; unit = u.bt !== null && u.bt.cache.length ? u.bt.cache[0] : -1; } else { m = null; hold = at = gl.getParameter(gl.VERTEX_ARRAY_BINDING); } }
    } else if (n._jp !== null && u !== null && V.jointFor(n._jp.page, prog) !== null) {
      const p = n._jp.page; if (p.n === 0) HEAP.push(p); V.jointPut(n._jp); N.joint++;
    } else {
      if (u.nm !== null) n.normalMatrix.getNormalMatrix(n.modelViewMatrix); at = quick(n, L, u, unit, at, info); if (sun) N.sun++; else N.lens++;
    }
    if (sun && n.onAfterShadow !== plainE) n.onAfterShadow(r, n, sc, cam, g, L ? L.m : null, null);
  } if (HEAP.length) flush(); } finally { for (const p of HEAP) p.n = 0; HEAP.length = 0; if (at !== hold) gl.bindVertexArray(hold); inside = false; }   // (three.js finds bound what it bound last)
}
V.parts.push({ name: 'lane', build(S) {
  r = S.r; gl = r.getContext(); draw = r.renderBufferDirect; tex = null; era++; V.laneOver();
  r.renderBufferDirect = function (cam, sc, g, m, o, part) {
    if (o._lead >= 0 && cam === S.camera) { const i = o._lead, w = o.renderOrder; o._lead = -1; last.L = null; loosen(); run(LIST, i, w, cam, sc, false); return; } if (firstS !== null && o === firstS && cam === S.sun.shadow.camera) { firstS = null; last.L = null; loosen(); run(SUN, 0, null, cam, S.scene, true); return; }
    const sun = cam === S.sun.shadow.camera && sc === null, ours = V.lane && !inside && part === null && (sun || cam === S.camera && sc === S.scene); if (ours && follows(o, g, m, cam, sun)) return;
    const tw = ours && V.twins ? twin(m, o) : m; last.L = null; const good = ours && fit(o) && g === o.geometry && (sun || m === o.material && fitS(m));
    if (good) { const L = sun ? o._ls : o._ln; if (L !== undefined && L !== null && L.m === m && L.src === o.material && L.sv === o.material.version && L.mv === m.version && L.rs === o.receiveShadow && (same(L, o) || again(L, o)) && (L.cw = back(o), V.straight(L, tw, o, cam, sc))) { bind(o, L, L.u, L.u.bt !== null && L.u.bt.cache.length ? L.u.bt.cache[0] : -1, sun); N.first++; last.L = L; last.cam = cam; last.cw = L.cw; return; } }
    loosen(); V.straightEnd(); draw.call(r, cam, sc, g, tw, o, part); if (!ours) { V.straightNot(m); return; } V.straightSaw(tw, sc); if (!good) return; const L = note(o, m, sun, tw); if (L) { last.L = L; last.cam = cam; last.cw = back(o); }
  };
} });
V.laneTex = (t) => { tex = t; V.straightTex(t); };
}
