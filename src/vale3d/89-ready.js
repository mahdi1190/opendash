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
/** When the card has done all it has been given so far. (Any question put to it before that makes the whole page wait for the answer.) */
V.caughtUp = (most) => new Promise(done => { const g = S.r && S.r.getContext(), t0 = performance.now(); if (!g || g.isContextLost()) return done(0); const s = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); const look = () => { if (!S.r || g.isContextLost() || g.getSyncParameter(s, g.SYNC_STATUS) === g.SIGNALED || performance.now() - t0 > (most || 8000)) { g.deleteSync(s); done(performance.now() - t0); } else setTimeout(look, 6); }; setTimeout(look, 0); });
/** Get to know every program that is there: its first use asks the card a dozen things, so it is done while the card is idle, a few at a time. */
const met = new WeakSet(); async function meet(gone) { let t = performance.now(); for (const p of r.info.programs.slice()) { if (met.has(p) || !p.isReady()) continue; met.add(p); p.met = 1; p.getUniforms(); p.getAttributes(); if (performance.now() - t > 14) { await new Promise(f => setTimeout(f)); if (gone()) return; t = performance.now(); } } }
const note = (n) => { try { performance.mark('garden3d ' + n); } catch (e) { /* only a note */ } };
V.ready = async function () {
  V.readyPass(); const L = []; fresh.length = 0; look(S.scene, L); begin(L); V.presentSoon(); const t0 = performance.now(), sig = V.ends && V.ends.signal;
  const gone = () => !S.r || !!(sig && sig.aborted); await new Promise(done => { let built = false; const go = () => { if (!built && S.r && !(sig && sig.aborted)) { built = V.buildNear(18, 30) || performance.now() - t0 > 2200; const N = []; for (const o of fresh.splice(0)) if (o.parent) look(o, N); begin(N); } if (!S.r || sig && sig.aborted || performance.now() - t0 > 12000 || built && V.leavesIn() && V.skyIn(1) && r.info.programs.every(p => p.isReady())) { for (const w of wait.splice(0)) show(w); done(performance.now() - t0); } else setTimeout(go, built ? 12 : 0); }; go(); });
  if (gone()) return 0; note('programs'); V.waiting = true; await V.caughtUp(); if (gone()) return 0; note('card'); await meet(gone); if (gone()) return 0; note('met'); if (V.detail) { V.detail.now = 1; V.detail.paint(V.detail.want ? V.detail.want() : 512); } V.covered = false; await V.caughtUp(); V.waiting = false; return performance.now() - t0;
};
V.readySoon = function (o) { if (!r || S.r !== r) return; const L = []; look(o, L); begin(L); };
V.readyState = () => ({ waiting: wait.length, known: known.size, programs: r ? r.info.programs.length : 0 });
V.parts.push({ name: 'ready', build(S1) { home = S1.scene; for (const G of [S1.things, S1.actors, S1.land, S1.scene]) { const add = G.add; G.add = function (...a) { for (const o of a) if (o && o.isObject3D) fresh.push(o); return add.apply(this, a); }; } } });
}
