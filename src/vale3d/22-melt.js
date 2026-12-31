/* ============================================================
   ONE RULE FOR EVERY CHANGE OF SHAPE: from the near form to the far one and back a thing melts, dot by dot, in a third of a second. Out of sight, far off or after a jump it changes at once.
     V.melt.mesh(a, b)          two meshes at one place: a goes, b comes (their material must be made with { melt: 'mesh' }, 00-core.js)
     V.melt.seen(x, y, z, r)    is it worth it? (in the picture, large enough, nobody has just jumped)
     V.melt.SEC, V.melt.k(t)    how long, and how far it is after t of it (0..1): for those who keep their own list (54-street-0pool.js, by the colour's fourth number)
     V.melt.end(mesh)           done with it, now
     V.melt.comes(node)         a whole thing that has just been put there, whatever it is made of: it comes dot by dot, each of its meshes from the picture in which the card has it (89-ready.js)
     V.melt.goes(node, end)     it goes the same way; end() when nothing of it is left (at once if nobody sees it)
     V.melt.show(node, on)      node.visible, that way            V.melt.coming(node)    is it still on its way in?
     V.melt.veil(node, k)       it stays, and k of its dots are left out (0: whole again), for as long as it is said: what drives between the lens and you (92-cam-seen.js)
     V.melt.away(r, root, end), V.melt.back(r, root)    for what is only there while you are near: it melts out at the end of its reach, and in again
   In the shader vGo says it: 0 whole, k > 0 going (k of its dots are gone), -k coming (k of its dots are there). Two that change places use the same dots, so no hole shows.
   ============================================================ */
{
const SEC = .34, MOST = 5, RUN = [], SPARE = new Map(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere(), at = new THREE.Vector3(); let frAt = -1;
const M = V.melt = { SEC, runs: RUN, k: (t) => clamp(t, .01, .99) };
M.seen = (x, y, z, r) => { const C = S.cam, c = S.camera; if (!V.playing || V.frame < 90 || C.jump > V.t - .5) return false; if (frAt !== V.frame) { frAt = V.frame; fr.setFromProjectionMatrix(pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); } sp.center.set(x, y, z); sp.radius = r; return fr.intersectsSphere(sp) && r * c.projectionMatrix.elements[5] * (S.h || 720) / Math.max(1, sp.center.distanceTo(c.position)) > 12; };
/* a material of the same program with a uGo of its own, lent for as long as it takes */
const lend = (m) => { const L = SPARE.get(m) || SPARE.set(m, { n: 0, free: [] }).get(m); if (L.free.length) return L.free.pop(); if (L.n >= MOST * 2) return null; L.n++; return m.userData.melt(); };
const back = (m, q) => { const L = SPARE.get(m); if (L) L.free.push(q); };
const done = (i) => { const q = RUN[i]; RUN.splice(i, 1); q.a.visible = false; if (q.a.material === q.A) q.a.material = q.ma; if (q.b.material === q.B) q.b.material = q.mb; back(q.ma, q.A); back(q.mb, q.B); };
M.end = (m) => { for (let i = RUN.length - 1; i >= 0; i--) if (RUN[i].a === m || RUN[i].b === m) done(i); };
M.is = (m) => RUN.some(q => q.a === m || q.b === m);
M.mesh = (a, b) => {
  M.end(a); M.end(b); b.visible = true; a.visible = false; const g = b.geometry; if (!a.material.userData.melt || !b.material.userData.melt || RUN.length >= MOST) return; if (!g.boundingSphere) g.computeBoundingSphere(); const e = b.matrixWorld.elements; at.copy(g.boundingSphere.center).applyMatrix4(b.matrixWorld); if (!M.seen(at.x, at.y, at.z, g.boundingSphere.radius * Math.hypot(e[4], e[5], e[6]))) return;
  const ma = a.material, mb = b.material, A = lend(ma), B = A && lend(mb); if (!B) { if (A) back(ma, A); return; } a.visible = true; a.material = A; b.material = B; A.userData.go.value = .01; B.userData.go.value = -.01; RUN.push({ a, b, ma, mb, A, B, t: 0 });
};
/* ---------- whole things ---------- */
/* Every surface that may come and go is there in STEPS shades between nothing and all, each with its uGo fixed: so any number of things share them and nothing is sent to the card for it. */
const STEPS = 8, LONG = .5, SHADES = new Map(), ALL = new Map(), ball = new THREE.Box3(), mid = new THREE.Vector3(); let tick = 0;
const shade = (m, go) => { if (!m.userData.goes) return null; let L = SHADES.get(m); if (!L) SHADES.set(m, L = new Map()); let q = L.get(go); if (!q) { const ud = m.userData; m.userData = {}; q = m.clone(); m.userData = ud; q.userData = Object.assign({}, ud, { melt: null }); const u = { value: go }; q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.uGo = u; }; q.customProgramCacheKey = m.customProgramCacheKey; L.set(go, q); } return q; };
const each = (o, f) => { if (!o.visible) return; if (o.isMesh && !Array.isArray(o.material) && o.layers.mask !== V.PAGED) f(o); for (const c of o.children) each(c, f); };
/* (a mesh wears its shade only while the picture is made: whoever asks for its surface at any other time finds its own) */ const WORN = [];
M.passed = () => { for (let i = WORN.length - 2; i >= 0; i -= 2) WORN[i].material = WORN[i + 1]; WORN.length = 0; };
const stop = (F, over) => { ALL.delete(F.node); if (over && F.end) F.end(); };
const inSight = (n) => { if (!n.parent || !V.playing || V.covered) return false; n.updateWorldMatrix(true, true); ball.makeEmpty(); each(n, m => { const g = m.geometry; if (!g || !g.attributes.position || m.isInstancedMesh) return; if (!g.boundingBox) g.computeBoundingBox(); ball.union(at9.copy(g.boundingBox).applyMatrix4(m.matrixWorld)); }); if (ball.isEmpty()) return false; ball.getCenter(mid); return M.seen(mid.x, mid.y, mid.z, ball.min.distanceTo(ball.max) / 2); }, at9 = new THREE.Box3();
M.comes = (node) => { const F = ALL.get(node); let k = 0; if (F) { if (F.dir < 0) return; k = 1 - F.k; stop(F, false); } if (!F && !inSight(node)) return; ALL.set(node, { node, dir: -1, k, L: new Map(), end: null, for: null }); };
M.goes = (node, end) => { const F = ALL.get(node); let k = 0; if (F) { if (F.dir > 0) { const e = F.end; F.end = e ? () => { e(); if (end) end(); } : end; return true; } k = 1 - F.k; stop(F, false); } if (!node.visible || !F && !inSight(node)) { if (end) end(); return false; } ALL.set(node, { node, dir: 1, k, L: new Map(), end, for: M.heir }); return true; };
M.show = (node, on) => { const F = ALL.get(node); if (on) { if (node.visible && !(F && F.dir > 0)) return; node.visible = true; M.comes(node); } else if (node.visible && !(F && F.dir > 0)) M.goes(node, () => { node.visible = false; }); };
/* For those who are only there while you are near (creatures, finds, the herd): r is whoever keeps them, root what is seen. away() asks them out and end() takes them down when nothing is left; back() when you turn round meanwhile. */
M.away = (r, root, end) => { if (r.going) return; r.going = true; M.goes(root, () => { if (r.going) { r.going = false; end(); } }); };
M.back = (r, root) => { if (r.going) { r.going = false; M.comes(root); } };
/** A surface made for one thing only is thrown away: its shades too. */
M.forget = (m) => { const L = SHADES.get(m); if (L) { for (const q of L.values()) q.dispose(); SHADES.delete(m); } };
const VEIL = new Map(); M.veil = (node, k) => { if (k > .02) VEIL.set(node, k); else VEIL.delete(node); };
M.coming = (node) => { const F = ALL.get(node); return !!F && F.dir < 0; };
M.drop = (node) => { const F = ALL.get(node); if (F) stop(F, false); };
/** After it is known what the card has (V.draw, 90-stage.js) and before the picture: one step on for everybody. */
M.pass = () => {
  const d = Math.min(.1, Math.max(0, V.t - tick)) / LONG; tick = V.t; for (const [node, k] of VEIL) { if (!node.parent) { VEIL.delete(node); continue; } if (ALL.has(node)) continue; const s = Math.max(1, Math.min(STEPS - 1, Math.round(k * STEPS))) / STEPS; each(node, m => { const n = shade(m.material, s); if (n) { WORN.push(m, m.material); m.material = n; } }); } if (!ALL.size) return;
  for (const F of ALL.values()) {
    if (!F.node.parent) { stop(F, true); continue; } if (F.for && M.waiting(F.for)) continue; F.k += d; let left = false;   // (the old one stands until the card has the new one)
    each(F.node, (m) => {
      let q = F.L.get(m); if (!q) F.L.set(m, q = { k: F.k - d, dark: false }); if (m.layers.mask === 0) { q.dark = true; left = true; return; } if (q.dark) { q.dark = false; q.k = 0; }
      q.k += d; if (q.k < 1) left = true; else if (F.dir < 0) return; const s = Math.max(1, Math.min(STEPS - 1, Math.round(q.k * STEPS))) / STEPS, n = shade(m.material, F.dir * s); if (n) { WORN.push(m, m.material); m.material = n; }
    });
    if (!left || F.k > 40) stop(F, true);
  }
};
/** Is any of its meshes still held back? */
M.waiting = (node) => { if (!node.parent) return false; let w = false; each(node, m => { if (m.layers.mask === 0) w = true; }); return w; };
V.parts.push({ name: 'melt', build() { RUN.length = 0; SPARE.clear(); ALL.clear(); VEIL.clear(); SHADES.clear(); tick = V.t || 0; }, frame(dt) { for (let i = RUN.length - 1; i >= 0; i--) { const q = RUN[i]; if (q.b.layers.mask === 0) continue;   /* (the old one stands until the card has the new one) */ q.t += Math.min(dt, .1) / SEC; if (q.t >= 1) { done(i); continue; } q.A.userData.go.value = M.k(q.t); q.B.userData.go.value = -M.k(q.t); } } });
}
