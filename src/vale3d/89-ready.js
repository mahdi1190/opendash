/* ============================================================
   READY BEFORE SEEN. A thing whose surface has never been drawn before needs a small program made for it on the graphics card; made at the
   moment it comes into view, that stops the whole game for a quarter of a second. Here it is made to one side: the thing waits, unseen,
   until its program is there, and nothing else waits with it. A program once made is kept, however often things come and go.
     V.ready()        everything in the scene now: a promise, for the first picture
     V.readySoon(o)   what will be wanted later (the floor under the ground)
   ============================================================ */
{
const fresh = [], wait = [], known = new Set(); let r = null, pinned = 0, home = null;
/* what makes two meshes with one material need two programs */
const kind = (m) => (m.isInstancedMesh ? 1 : 0) | (m.isSkinnedMesh ? 2 : 0) | (m.receiveShadow ? 4 : 0) | (m.geometry && m.geometry.morphAttributes && m.geometry.morphAttributes.position ? 8 : 0) | (m.instanceColor ? 16 : 0) | (m.geometry && m.geometry.attributes.color ? 32 : 0) | (m.isPoints ? 64 : 0) | (S.scene.fog ? 128 : 0);
const drawn = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite, mats = (o) => Array.isArray(o.material) ? o.material : [o.material];
const box = (L) => ({ traverse: f => { for (const m of L) f(m); }, traverseVisible: () => {} });
const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, plain = new Map();
/** What the renderer will draw this mesh's shadow with (the same choice it makes itself). */
function depthOf(m) { const q = m.material, side = q.shadowSide != null ? q.shadowSide : SIDE[q.side], cut = q.alphaTest > 0, own = m.customDepthMaterial; if (own) { own.side = side; if (cut) { own.alphaTest = q.alphaTest; own.map = q.map; } return own; } const k = side + '|' + (cut ? q.uuid : ''); let d = plain.get(k); if (!d) plain.set(k, d = new THREE.MeshDepthMaterial({ side, map: cut ? q.map : null, alphaTest: cut ? q.alphaTest : 0, alphaMap: q.alphaMap || null })); return d; }
function begin(L) {   // ask for the programs of these meshes, as they will be drawn: into the deep picture, and into the sun's shadow
  if (!L.length) return []; const to = r.getRenderTarget(), D = []; for (const m of L) if (m.castShadow && !Array.isArray(m.material)) D.push(Object.create(m, { material: { value: depthOf(m) } }));
  r.setRenderTarget(V.air.rt || null); const fog = S.scene.fog; try { r.compile(box(L), S.camera, S.scene); S.scene.fog = null; if (D.length) r.compile(box(D), S.camera, S.scene); } finally { S.scene.fog = fog; r.setRenderTarget(to); }   // (a shadow has no fog)
  return r.info.programs.filter(p => !p.isReady());
}
function look(o, L) { o.traverse(m => { if (!drawn(m) || !m.material) return; for (const q of mats(m)) { if (!q || !q.isMaterial) continue; const k = q.uuid + '|' + kind(m) + '|' + q.version; if (known.has(k)) continue; known.add(k); L.push(m); break; } }); }
const show = (w) => { w.m.layers.mask = w.mask; };
/** Before every picture: keep what has been made, ask for what is new, and let in what is ready. */
V.readyPass = function () {
  if (S.r !== r) { r = S.r; fresh.length = wait.length = 0; known.clear(); plain.clear(); pinned = 0; r.debug.checkShaderErrors = false; }
  if (fresh.length && S.scene === home) { const L = []; for (const o of fresh.splice(0)) if (o.parent) look(o, L); if (L.length) { const P = begin(L); if (P.length) for (const m of L) if (m.layers.mask) { wait.push({ m, P, mask: m.layers.mask, t: V.t || 0 }); m.layers.mask = 0; } } }
  for (let i = wait.length - 1; i >= 0; i--) { const w = wait[i]; if (w.P.every(p => p.isReady()) || (V.t || 0) - w.t > 5) { show(w); wait[i] = wait[wait.length - 1]; wait.pop(); } }
  const P = r.info.programs; if (P.length !== pinned) { for (const p of P) if (!p.kept) { p.kept = 1; p.usedTimes++; } pinned = P.length; }
};
V.ready = function () {
  V.readyPass(); const L = []; fresh.length = 0; look(S.scene, L); begin(L); const t0 = performance.now(), sig = V.ends && V.ends.signal;
  return new Promise(done => { let built = false; const go = () => { if (!built && S.r && !(sig && sig.aborted)) { built = V.buildNear(18, 30) || performance.now() - t0 > 2200; const N = []; for (const o of fresh.splice(0)) if (o.parent) look(o, N); begin(N); } if (!S.r || sig && sig.aborted || performance.now() - t0 > 12000 || built && r.info.programs.every(p => p.isReady())) { for (const w of wait.splice(0)) show(w); done(performance.now() - t0); } else setTimeout(go, built ? 12 : 0); }; go(); });
};
V.readySoon = function (o) { if (!r || S.r !== r) return; const L = []; look(o, L); begin(L); };
V.readyState = () => ({ waiting: wait.length, known: known.size, programs: r ? r.info.programs.length : 0 });
V.parts.push({ name: 'ready', build(S1) { home = S1.scene; for (const G of [S1.things, S1.actors, S1.land, S1.scene]) { const add = G.add; G.add = function (...a) { for (const o of a) if (o && o.isObject3D) fresh.push(o); return add.apply(this, a); }; } } });
}
