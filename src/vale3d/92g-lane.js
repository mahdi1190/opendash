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
V.lane = true; V.laneN = { lens: 0, sun: 0, slow: 0 };
const P0 = THREE.Object3D.prototype, plain = P0.onBeforeRender, plainA = P0.onAfterRender, plainS = P0.onBeforeShadow, plainE = P0.onAfterShadow, SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
const LIST = [], SUN = [], leads = [], _c = new THREE.Vector3(), N = V.laneN; let r = null, gl = null, draw = null, tex = null, firstS = null, inside = false, frame = 0;
const gone = function () { this._dead = (this._dead || 0) + 1; };
/** What a shape is made of just now: its lists and their versions. */
function lists(L, o, g) {
  const A = g.attributes, at = []; for (const k in A) { const a = A[k]; if (a.isGLBufferAttribute) return false; const d = a.isInterleavedBufferAttribute ? a.data : a; at.push(k, a, d, d.version); } if (g._dead === undefined) { g._dead = 0; g.addEventListener('dispose', gone); }
  L.g = g; L.at = at; L.ix = g.index; L.iv = g.index ? g.index.version : 0; L.dead = g._dead; L.ty = g.index ? (g.index.array instanceof Uint32Array ? 5125 : g.index.array instanceof Uint8Array ? 5121 : 5123) : 0; L.by = L.ty === 5125 ? 4 : L.ty === 5121 ? 1 : 2; L.im = L.ic = null; L.imv = L.icv = 0;
  if (o.isInstancedMesh === true) { L.im = o.instanceMatrix; L.imv = L.im.version; L.ic = o.instanceColor; L.icv = L.ic ? L.ic.version : 0; } return true;
}
/** Is it still as it was noted? */
function same(L, o) {
  const g = o.geometry; if (g !== L.g || L.dead !== g._dead || g.index !== L.ix || L.ix !== null && L.ix.version !== L.iv) return false; const A = g.attributes, at = L.at; for (let i = 0; i < at.length; i += 4) if (A[at[i]] !== at[i + 1] || at[i + 2].version !== at[i + 3]) return false;
  if (L.im !== null && (o.instanceMatrix !== L.im || L.im.version !== L.imv || o.instanceColor !== L.ic || L.ic !== null && L.ic.version !== L.icv)) return false; return true;
}
/** Only a list's numbers are new: three.js has sent them in this very picture. */
function again(L, o) { const g = o.geometry; if (g !== L.g || L.dead !== g._dead || g.index !== L.ix) return false; const A = g.attributes, at = L.at; for (let i = 0; i < at.length; i += 4) if (A[at[i]] !== at[i + 1] || at[i + 1].isInterleavedBufferAttribute && at[i + 1].data !== at[i + 2]) return false; if (L.im !== null && (o.instanceMatrix !== L.im || o.instanceColor !== L.ic)) return false; for (let i = 0; i < at.length; i += 4) at[i + 3] = at[i + 2].version; if (L.ix) L.iv = L.ix.version; if (L.im) L.imv = L.im.version; if (L.ic) L.icv = L.ic.version; return true; }
const fit = (o) => o.isMesh === true && o.isBatchedMesh !== true && o.morphTexture == null && !o.geometry.morphAttributes.position;
const fitM = (o, m) => m.transparent !== true && m.depthTest === true && m.depthWrite === true && m.depthFunc === 3 && m.wireframe !== true && m.isShaderMaterial !== true && o.onBeforeRender === plain && o.onAfterRender === plainA;
/** three.js has just drawn it: with what? */
function note(o, m, sun) {
  if (o._lnNo === o.geometry) return null; const p = r.properties.get(m).currentProgram; let L = sun ? o._ls : o._ln; if (L && L.m === m && L.src === o.material && L.mv === m.version && L.prog === p && L.rs === o.receiveShadow && again(L, o)) return L; if (sun) o._ls = null; else o._ln = null; if (!p || gl.getParameter(gl.CURRENT_PROGRAM) !== p.program) return null;   // (it was left out, or drawn in bare stone: 89-ready.js)
  L = { m, src: o.material, sv: o.material.version, mv: m.version, own: o.customDepthMaterial, prog: p, rs: o.receiveShadow, vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING), u: names(p), at: null, g: null }; if (!lists(L, o, o.geometry)) { o._lnNo = o.geometry; return null; } if (sun) o._ls = L; else o._ln = L; return L;
}
const NAMES = new WeakMap(), names = (p) => { let u = NAMES.get(p); if (!u) { const M = p.getUniforms().map; NAMES.set(p, u = { mv: M.modelViewMatrix || null, nm: M.normalMatrix || null, mm: M.modelMatrix || null, bm: M.bindMatrix || null, bi: M.bindMatrixInverse || null, bt: M.boneTexture || null }); } return u; };
/** May it go the short way in this picture? Then it is on the list. */
V.laneOf = (n) => { const L = n._ln; if (L === undefined || L === null || L.src !== n.material || L.mv !== L.m.version || !L.m.visible || L.rs !== n.receiveShadow || n.isSkinnedMesh === true && tex === null || !same(L, n)) return false; LIST.push(n); return true; };
V.laneSun = (n) => { const L = n._ls, m = n.material; if (L === undefined || L === null || L.src !== m || L.sv !== m.version || !m.visible || L.own !== n.customDepthMaterial || n.receiveShadow !== L.rs || n.isSkinnedMesh === true && tex === null || !same(L, n)) return false; SUN.push(n); return true; };
/** The lists are whole: in the order of their surfaces, and of each the nearest first. The first one of each renderOrder goes to three.js as ever, and the rest come with it. */
V.laneGo = (cam) => {
  frame++; leads.length = 0; if (!LIST.length) return leads; const e = cam.matrixWorldInverse.elements; for (const n of LIST) { const L = n._ln, b = n.boundingSphere || L.g.boundingSphere, w = n.matrixWorld.elements; if (b) _c.copy(b.center).applyMatrix4(n.matrixWorld); else _c.set(w[12], w[13], w[14]); n._lk = L.m.id * 8192 + L.prog.id % 2048 * 4 + (L.rs ? 2 : 0) + Math.max(0, Math.min(.999, -(e[2] * _c.x + e[6] * _c.y + e[10] * _c.z + e[14]) / 2000)); if (n.isSkinnedMesh === true) bones(n); }
  LIST.sort((a, b) => a.renderOrder - b.renderOrder || a._lk - b._lk); for (let i = 0; i < LIST.length; i++) if (!i || LIST[i].renderOrder !== LIST[i - 1].renderOrder) { const n = LIST[i]; n._lead = i; leads.push(n); } return leads;
};
V.laneSunBegin = () => { SUN.length = 0; firstS = null; };
/** (what the sun does not see of it is left out first: the one that brings the others must be drawn) */
V.laneSunGo = (f) => { let k = 0; for (const n of SUN) if (n.frustumCulled === false || n.intersectsFrustum(f)) { SUN[k++] = n; if (n.isSkinnedMesh === true) bones(n); } SUN.length = k; return firstS = k ? SUN[0] : null; };
V.laneOver = () => { for (const n of leads) n._lead = -1; LIST.length = SUN.length = leads.length = 0; firstS = null; };
const bones = (n) => { const s = n.skeleton; if (s && s._lf !== frame) { s._lf = frame; s.update(); } };
/** What three.js gives its shadow surface before each thing (the same as its own choice). */
function dress(w, m) { w.visible = m.visible; w.wireframe = m.wireframe; w.side = m.shadowSide !== null ? m.shadowSide : SIDE[m.side]; w.alphaMap = m.alphaMap; w.alphaTest = m.alphaToCoverage === true ? .5 : m.alphaTest; w.map = m.map; w.clipShadows = m.clipShadows; w.clippingPlanes = m.clippingPlanes; w.clipIntersection = m.clipIntersection; w.displacementMap = m.displacementMap; w.displacementScale = m.displacementScale; w.displacementBias = m.displacementBias; w.wireframeLinewidth = m.wireframeLinewidth; w.linewidth = m.linewidth; }
const alike = (a, b) => a === b || a.side === b.side && a.shadowSide === b.shadowSide && a.map === b.map && a.alphaMap === b.alphaMap && a.alphaTest === b.alphaTest && a.alphaToCoverage === b.alphaToCoverage && !a.displacementMap && !b.displacementMap;
const back = (n) => { const e = n.matrixWorld.elements; return e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5]) < 0; };
function run(L9, from, order, cam, sc, sun) {
  const view = cam.matrixWorldInverse, info = r.info.render; let m = null, src = null, prog = null, rs = false, cw = false, hold = null, at = null, u = null, unit = -1; inside = true;
  try { for (let i = from; i < L9.length; i++) {
    const n = L9[i]; if (order !== null && n.renderOrder !== order) break; let L = sun ? n._ls : n._ln; const g = L.g, c = back(n); if (sun && n.onBeforeShadow !== plainS) n.onBeforeShadow(r, n, sc, cam, g, L.m, null);
    n.modelViewMatrix.multiplyMatrices(view, n.matrixWorld);
    if (L.m !== m || L.prog !== prog || L.rs !== rs || c !== cw || sun && !alike(L.src, src) || unit < 0 && n.isSkinnedMesh === true) {
      if (at !== hold) { gl.bindVertexArray(hold); at = hold; } n.normalMatrix.getNormalMatrix(n.modelViewMatrix); if (sun) dress(L.m, L.src); N.slow++; draw.call(r, cam, sun ? null : sc, g, L.m, n, null); const was = L.m; src = L.src; L = note(n, was, sun);
      if (L) { m = L.m; prog = L.prog; rs = L.rs; cw = c; hold = at = L.vao; u = L.u; unit = u.bt !== null && u.bt.cache.length ? u.bt.cache[0] : -1; } else { m = null; hold = at = gl.getParameter(gl.VERTEX_ARRAY_BINDING); }
    } else {
      if (u.mv !== null) u.mv.setValue(gl, n.modelViewMatrix); if (u.nm !== null) { n.normalMatrix.getNormalMatrix(n.modelViewMatrix); u.nm.setValue(gl, n.normalMatrix); } if (u.mm !== null) u.mm.setValue(gl, n.matrixWorld);
      if (n.isSkinnedMesh === true) { if (u.bm !== null) u.bm.setValue(gl, n.bindMatrix); if (u.bi !== null) u.bi.setValue(gl, n.bindMatrixInverse); if (u.bt !== null) tex.setTexture2D(n.skeleton.boneTexture, unit); }
      if (at !== L.vao) gl.bindVertexArray(at = L.vao); const d = g.drawRange, ix = L.ix, a = d.start > 0 ? d.start : 0, k = Math.min(d.start + d.count, ix !== null ? ix.count : g.attributes.position.count) - a;
      if (k > 0) { if (L.im !== null || g.isInstancedBufferGeometry === true) { const q = L.im !== null ? n.count : Math.min(g.instanceCount, g._maxInstanceCount === undefined ? Infinity : g._maxInstanceCount); if (q > 0) { if (ix !== null) gl.drawElementsInstanced(4, k, L.ty, a * L.by, q); else gl.drawArraysInstanced(4, a, k, q); info.calls++; info.triangles += k / 3 * q; } } else { if (ix !== null) gl.drawElements(4, k, L.ty, a * L.by); else gl.drawArrays(4, a, k); info.calls++; info.triangles += k / 3; } if (sun) N.sun++; else N.lens++; }
    }
    if (sun && n.onAfterShadow !== plainE) n.onAfterShadow(r, n, sc, cam, g, L ? L.m : null, null);
  } } finally { if (at !== hold) gl.bindVertexArray(hold); inside = false; }   // (three.js finds bound what it bound last)
}
V.parts.push({ name: 'lane', build(S) {
  r = S.r; gl = r.getContext(); draw = r.renderBufferDirect; tex = null; V.laneOver();
  r.renderBufferDirect = function (cam, sc, g, m, o, part) {
    if (o._lead >= 0 && cam === S.camera) { const i = o._lead, w = o.renderOrder; o._lead = -1; run(LIST, i, w, cam, sc, false); return; } if (firstS !== null && o === firstS && cam === S.sun.shadow.camera) { firstS = null; run(SUN, 0, null, cam, S.scene, true); return; }
    draw.call(r, cam, sc, g, m, o, part); if (!V.lane || part !== null || inside || !fit(o) || g !== o.geometry) return; if (cam === S.camera) { if (sc === S.scene && fitM(o, m) && m === o.material) note(o, m, false); } else if (cam === S.sun.shadow.camera && sc === null) note(o, m, true);
  };
} });
V.laneTex = (t) => { tex = t; };
}
