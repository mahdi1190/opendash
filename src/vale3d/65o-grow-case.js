/* ============================================================
   THE BUG CASE SHOWS YOUR OWN (team GROW, Fleetwater 4.0): the nine you chose for it, else the nine you caught last, pinned under the glass with their
   heads up. In a friend's garden: theirs. A pin with nothing on it is a place still free. One a frame, and only while a case is standing.
   ============================================================ */
{
const { PI } = Math, live = new Set(), old = V.PARTS && V.PARTS['bug-case'], shape = new Map();
const one = (id) => { let q = shape.get(id); if (!q) { const m = V.thing('bug', id), b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); q = { m, k: .185 / (Math.max(s.x, s.z) || 1), c, lo: b.min.y }; if (shape.size > 40) shape.clear(); shape.set(id, q); } const g = new THREE.Group(), n = q.m.clone(true); n.position.set(-q.c.x, -q.lo, -q.c.z); g.add(n); g.scale.setScalar(q.k); const t = new THREE.Group(); g.rotation.y = PI; t.add(g); t.rotation.x = PI / 2; t.traverse(o => { if (o.isMesh) o.castShadow = false; }); return t; };
const want = () => { try { const m = gardenHere(); if (m && m.visit) { const sh = m.visit.snap && m.visit.snap.sh; return ((sh && sh.b) || []).slice(0, 9); } const S = gardenShowGet().b; if (S.length) return S; const g = _gdG(); return Object.keys(g.bl).filter(id => gardenBugDef(id)).sort((a, b) => String(g.bl[b].l || g.bl[b].d) < String(g.bl[a].l || g.bl[a].d) ? -1 : 1).slice(0, 9); } catch (e) { return []; } };
if (old) V.PARTS['bug-case'] = (o) => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.rotation.x = -.55; b.name = 'pinned'; live.add({ g, b, on: [], seen: V.frame || 0 }); return old(o).concat([{ mesh: g, at: [0, .4, .12] }]); };
let next = 0, list = [];
V.parts.push({ name: 'bug-case', frame(dt, t) {
  if (!live.size) return; if (t > next) { next = t + 1.3; list = want(); for (const c of live) { let p = c.g; while (p.parent) p = p.parent; if (p.isScene) c.was = 1; else if (c.was || (c.age = (c.age || 0) + 1) > 90) live.delete(c); } }
  for (const c of live) { if (!c.g.parent) continue; for (let i = 0; i < 9; i++) if ((list[i] || '') !== (c.on[i] ? c.on[i].id : '')) { const ms = V.mayTake('bugcase', 3); if (!ms) return; const t0 = performance.now(); if (c.on[i]) c.b.remove(c.on[i].n); c.on[i] = null; if (list[i]) { const n = one(list[i]); n.position.set((i % 3 - 1) * .25, .6 - Math.floor(i / 3) * .215, .078); c.b.add(n); c.on[i] = { id: list[i], n }; } V.took(t0); return; } }
} });
}
