/* ============================================================
   THE FIRST OF A SURFACE, WITHOUT THE QUESTIONS. Before each surface three.js asks what it could have become since the last picture (other lamps, a fog, a sky to mirror, pictures laid on it, a list of
   corners built otherwise) and copies its colours into place. Here the few things that do change are looked at, and when none has, its program is taken up as it was left: the camera, the numbers that
   are new (92e-thrift.js knows which), its pictures, and how it is laid on.
     V.straight(L, T, o, cam, sc, sun)   takes up what o is drawn with (L: the note of 92g-lane.js, T: its surface or the twin of it); false, and nothing touched, when three.js has to do it
     V.straightSaw(T, sc)                three.js has just drawn T: what it was then
     V.straightEnd()                     three.js does not know of this: the next one it draws, it starts from nothing
   V.short = false: three.js does it (to compare the two).
   ============================================================ */
{
V.short = true;
const SHADOWS = ['sunShadowMap', 'directionalShadowMap', 'spotShadowMap', 'pointShadowMap'], LAMPS = ['ambientLightColor', 'sunLights', 'sunLightShadows', 'directionalLights', 'directionalLightShadows', 'pointLights', 'pointLightShadows', 'spotLights', 'spotLightShadows', 'rectAreaLights', 'hemisphereLights'], OTHER = ['envMap', 'alphaMap', 'bumpMap', 'normalMap', 'displacementMap', 'emissiveMap', 'specularMap', 'lightMap', 'aoMap', 'metalnessMap', 'roughnessMap', 'gradientMap'];
const SAW = new WeakMap(), MADE = new WeakMap(), VAL = {}, _p = new THREE.Vector3(); let lit = -1, fog = null, tex = null, mine = false, st = null, pic = 0, many = 0;
/** Everything of a surface that three.js would copy into its numbers, one after another; null for one with more to it. */
function read(T, a) {
  if (T.isShaderMaterial === true) { a[0] = 0; return 1; } if (!(T.isMeshLambertMaterial || T.isMeshPhongMaterial || T.isMeshBasicMaterial || T.isMeshDepthMaterial || T.isMeshStandardMaterial && !T.isMeshPhysicalMaterial)) return 0; for (let i = 0; i < 12; i++) if (T[OTHER[i]]) return 0;
  let n = 0; a[n++] = T.opacity; a[n++] = T.alphaTest; const c = T.color, e = T.emissive, s = T.specular, m = T.map; if (c) { a[n++] = c.r; a[n++] = c.g; a[n++] = c.b; } if (e) { a[n++] = e.r; a[n++] = e.g; a[n++] = e.b; a[n++] = T.emissiveIntensity; } if (s) { a[n++] = s.r; a[n++] = s.g; a[n++] = s.b; a[n++] = T.shininess; } if (T.isMeshStandardMaterial) { a[n++] = T.metalness; a[n++] = T.roughness; }
  a[n++] = m; if (m) { a[n++] = m.offset.x; a[n++] = m.offset.y; a[n++] = m.repeat.x; a[n++] = m.repeat.y; a[n++] = m.rotation; if (!m.matrixAutoUpdate) return 0; } return n;
}
const now = [];
/** What a program sends besides its surface's own numbers. */
function made(p) {
  let q = MADE.get(p); if (q !== undefined) return q; const M = p.getUniforms().map; q = { pm: M.projectionMatrix, vm: M.viewMatrix, cp: M.cameraPosition, io: M.isOrthographic, rs: M.receiveShadow, te: M.toneMappingExposure, bt: M.boneTexture, sh: [] };
  for (const k of SHADOWS) { const u = M[k]; if (!u) continue; const f = u.setValue; u.setValue = function (g, v, t) { VAL[k] = v; f.call(this, g, v, t); }; q.sh.push([k, u]); } MADE.set(p, q); return q;
}
V.straightSaw = (T, sc) => {
  const mp = S.r.properties.get(T), p = mp.currentProgram; if (!p) return; made(p); if (mp.needsLights === true) lit = mp.lightsStateVersion; if (sc !== null && sc.fog && T.fog === true && mp.uniforms && mp.uniforms.fogColor) fog = mp.uniforms;
  let q = SAW.get(T); if (q === undefined) SAW.set(T, q = { n: 0, a: [], rt: null, tm: 0, same: 0, no: many++ }); else if (q.same > 0) q.same = 0; q.n = read(T, q.a); q.rt = S.r.getRenderTarget(); q.tm = S.r.toneMapping;
};
V.straightNot = (T) => { const q = SAW.get(T); if (q) q.n = 0; };
V.straight = (L, T, o, cam, sc) => {
  if (!V.short || tex === null) return false; const r = S.r, q = SAW.get(T); if (q === undefined || q.n === 0 || q.rt !== r.getRenderTarget() || q.tm !== r.toneMapping || sc !== null && sc.environment) return false; const mp = r.properties.get(T), p = L.prog;
  if (mp.currentProgram !== p || mp.__version !== T.version || mp.uniformsList === null || !mp.uniforms || T.uniformsNeedUpdate === true && T.isShaderMaterial !== true || T.uniformsGroups !== undefined && T.uniformsGroups.length > 0 || mp.numLightProbeGrids > 0) return false; const own = T.isShaderMaterial === true, lamps = mp.needsLights === true, V9 = mp.uniforms;
  if (lamps && (own || lit !== mp.lightsStateVersion)) return false; const foggy = T.fog === true && sc !== null && !!sc.fog; if (T.fog === true && sc !== null && mp.fog !== sc.fog || foggy && (own || fog === null)) return false; if (q.same < 120 || (pic + q.no) % 4 === 0) { /* (what has looked the same for a second or two is read in every fourth picture) */ const n = read(T, now); if (n !== q.n) { q.same = 0; return false; } for (let i = 0; i < n; i++) if (now[i] !== q.a[i]) { q.same = 0; return false; } q.same++; }
  const M = made(p); for (const s of M.sh) if (VAL[s[0]] === undefined) return false; const skin = o.isSkinnedMesh === true; if (skin && (M.bt === undefined || o.skeleton.boneTexture === null)) return false;
  const gl = r.getContext(); tex.resetTextureUnits(); st.useProgram(p.program); mine = true; V.thriftFor(cam, T); M.pm.setValue(gl, cam.projectionMatrix); if (M.vm !== undefined) M.vm.setValue(gl, cam.matrixWorldInverse); if (M.cp !== undefined) M.cp.setValue(gl, _p.setFromMatrixPosition(cam.matrixWorld)); if (M.io !== undefined) M.io.setValue(gl, cam.isOrthographicCamera === true);
  for (const s of M.sh) s[1].setValue(gl, VAL[s[0]], tex); if (skin) { if (M.bt.cache.length) { const w = tex.allocateTextureUnit(); if (M.bt.cache[0] !== w) M.bt.setValue(gl, o.skeleton.boneTexture, tex); } else M.bt.setValue(gl, o.skeleton.boneTexture, tex); } mp.receiveShadow = o.receiveShadow; if (M.rs !== undefined) M.rs.setValue(gl, o.receiveShadow); if (M.te !== undefined) M.te.setValue(gl, r.toneMappingExposure);
  if (lamps) for (let i = 0; i < 11; i++) { const h = V9[LAMPS[i]]; if (h !== undefined) h.needsUpdate = true; } if (foggy && V9 !== fog) { V9.fogColor.value.copy(fog.fogColor.value); if (fog.fogNear) { V9.fogNear.value = fog.fogNear.value; V9.fogFar.value = fog.fogFar.value; } if (fog.fogDensity) V9.fogDensity.value = fog.fogDensity.value; }
  const N = mp.uniformsList; for (let i = 0; i < N.length; i++) { const u = N[i], h = V9[u.id]; if (h.needsUpdate !== false) u.setValue(gl, h.value, tex); } st.setMaterial(T, L.cw === true); return true;
};
V.straightEnd = () => { if (mine) { mine = false; st.useProgram(null); } };
V.straightOver = () => { pic++; V.straightEnd(); lit = -1; fog = null; for (const k of SHADOWS) VAL[k] = undefined; };
V.straightTex = (t) => { tex = t; };
V.parts.push({ name: 'straight', build(S) { st = S.r.state; tex = null; mine = false; lit = -1; fog = null; } });
}
