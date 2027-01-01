/* ============================================================
   FURTHER OFF. What the pointer is on when it is on nothing in reach, and the mark where a click sends you (94-garden-zz-9z-far.js does the going).
     V.farUnder(sx, sy, hit)   the nearest of: whoever or whatever V.pick found, somebody in the street, a ride with a floor, the front or roof of a house
                               { kind: 'body' | 'item' | 'ride' | 'lot', key, id, x, y, d, who()?, R?, c?, box? } in cells, or null (bare ground, water, sky)
     V.lotFront(id)            where you would stand before a house's door: [x, y], or null
     V.goMark(x, y)            a ring on the ground that closes and is gone
   ============================================================ */
{
  const RC = new THREE.Raycaster(), N2 = new THREE.Vector2(), B = new THREE.Box3(), L3 = new THREE.Ray(), P = new THREE.Vector3(), G = {}, O2 = {}, D2 = {}, SIGHT = 80, HIGH = { tram: 1.7, train: 1.7, cable: 1.9, balloon: 1.5 };
  /** One box round all the floor of a part of a ride, in its own measures: from a little under the lowest of it to the height of a rail (a roof, where that kind has one). */
  const around = (R, F) => { if (F.far9) return F.far9; let a = 1e9, b = -1e9, c = 1e9, d = -1e9, lo = 1e9, hi = -1e9; for (const r of F.rects) { const y = _flAt(r, (r[0] + r[1]) / 2, (r[2] + r[3]) / 2); a = Math.min(a, r[0]); b = Math.max(b, r[1]); c = Math.min(c, r[2]); d = Math.max(d, r[3]); lo = Math.min(lo, y); hi = Math.max(hi, y); } return F.far9 = new THREE.Box3(new THREE.Vector3(a, lo - .35, c), new THREE.Vector3(b, Math.min(hi, lo + 1.2) + (HIGH[R.kind] || .7), d)); };
  V.farUnder = (sx, sy, hit) => {
    RC.setFromCamera(N2.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2), S.camera); const ray = RC.ray, o = ray.origin, dir = ray.direction, px = _gw.px, pz = _gw.py * ZS; let best = null, bd = 1e9; const put = (d, t) => { if (d < bd) { bd = d; best = t; t.d = d; } };
    const at = hit && hit.at, end = at && !at.far ? o.distanceTo(P.set(at.x, V.height(at.x, at.y), at.y * ZS)) + .8 : SIGHT + 30;
    if (hit && hit.item && hit.kind !== 'ground') {
      const it = hit.item, q = ray.intersectBox(B.copy(it.box), P) ? o.distanceTo(P) : end - .8, r = it.rec && it.rec.a && it.rec.a.root;
      if (/^(folk|friend|pet|sprite)$/.test(hit.kind) && r) put(q, { kind: 'body', key: hit.kind + ':' + hit.id, id: hit.id, x: r.position.x, y: r.position.z / ZS, who: () => (r.visible ? { x: r.position.x, y: r.position.z / ZS } : null) });
      else put(q, { kind: 'item', key: 'item:' + (it.key || hit.kind + ':' + hit.id), id: hit.id, x: (it.box.min.x + it.box.max.x) / 2, y: (it.box.min.z + it.box.max.z) / 2 / ZS, box: it.box });
    }
    if (V.street3 && !V.underground) for (const [id, q] of V.street3.M) { if (Math.abs(q.x - px) + Math.abs(q.y * ZS - pz) > 60) continue; const y = q.hg == null ? V.stand(q.x, q.y) : q.hg; B.min.set(q.x - .28, y, q.y * ZS - .28); B.max.set(q.x + .28, y + 1.42, q.y * ZS + .28); if (ray.intersectBox(B, P)) { const d = o.distanceTo(P); if (d < end) put(d, { kind: 'body', key: 'street:' + id, id, x: q.x, y: q.y, who: () => { const n = V.street3.M.get(id); return n ? { x: n.x, y: n.y } : null; } }); } }
    if (typeof _ride !== 'undefined') for (const R of _ride.rides.values()) {
      if (R.fair && R.node && !R.open && (R.layer || 0) === _rideLayer() && Math.hypot(R.F.x - px, R.F.z - pz) < SIGHT) {   /* (a thing of the fair is one thing, however many cars it has) */
        const n = R.node(); if (!n || !n.visible) continue; if (!R.box9) { R.box9 = new THREE.Box3().setFromObject(n); if (R.box9.isEmpty()) R.box9.setFromCenterAndSize(P.set(R.F.x, R.F.y + 1.8, R.F.z), new THREE.Vector3(4.6, 3.6, 4.6)); const e = R.box9, w = (e.max.x - e.min.x) * .09, k = (e.max.z - e.min.z) * .09; e.min.x += w; e.max.x -= w; e.min.z += k; e.max.z -= k; /* (they are round: not the corners) */ }
        if (ray.intersectBox(R.box9, P)) { const d = Math.max(0, o.distanceTo(P) - .5); if (d < end) put(d, { kind: 'ride', key: 'ride:' + R.id + ':0', id: R.id, x: R.F.x, y: R.F.z / ZS, R, c: 0 }); } continue;
      }
      if (!R.floor || R.fair || R.open || (R.layer || 0) !== _rideLayer() || gardenRests(R)) continue;
      for (let c = 0; c < R.cars; c++) for (let p = 0; p < R.floor.length; p++) {
        const F = R.floor[p]; if (!F) continue; _flPose(R, c, p, G); if (Math.hypot(G.x - px, G.z - pz) > SIGHT) continue; _flLocal(G, o.x, o.z, O2); _flLocal({ x: 0, z: 0, yaw: G.yaw }, dir.x, dir.z, D2);
        L3.origin.set(O2.x, o.y - G.y, O2.z); L3.direction.set(D2.x, dir.y, D2.z); if (L3.intersectBox(around(R, F), P)) { const d = L3.origin.distanceTo(P); if (d < end) put(d, { kind: 'ride', key: 'ride:' + R.id + ':' + c, id: R.id, x: G.x, y: G.z / ZS, R, c }); }
      }
    }
    // (the houses between you and the lens are cut open: they are looked through)
    if (V.cityAt && !V.underground) { const mine = o.distanceTo(P.set(px, V.height(px, _gw.py) + 1, pz)) * .92, most = Math.min(bd, end); for (let t = 0; t < most; t += .35) { const x = o.x + dir.x * t, z = o.z + dir.z * t, q = V.cityAt(x, z); if (!q || o.y + dir.y * t > V.cityRoof(x, z)) continue; if (t < mine && Math.hypot(x - px, z - pz) < 14) continue; put(t, { kind: 'lot', key: 'lot:' + q.lot.id, id: q.lot.id, x, y: z / ZS }); break; } }
    return best;
  };
  /** What of a ride the light goes round: its own shape (R.node(car)), a tram's by where it stands; null: none to be had. */
  V.rideThing = (R, c, at) => { const g = R.node && R.node(c || 0); if (g) return V.nodeThing('ride:' + R.id + ':' + (c || 0), g, { small: false, big: true }); if (R.node) return null; const p = R.place(c || 0, 0, _rideT(R, c || 0), {}), r = { key: 'rdw:' + R.id, src: 'rdw:' + R.id, far: 1, x: p.x, y: p.z / ZS }; for (const f of V.litOf || []) { const t = f(r); if (t) return t; } return null; };
  (V.litOf = V.litOf || []).push((r) => { const k = !r.far && /^rdw?:(.+)$/.exec(r.src || ''), m = k && _ride.rides.get(k[1]); if (!m) return null; if (m.fair) return V.rideThing(m, 0); let c = 0, bd = 1e9; for (let i = 0; i < m.cars; i++) { const p = m.place(i, 0, _rideT(m, i), {}), d = Math.hypot(p.x - _gw.px, p.z - _gw.py * ZS); if (d < bd) { bd = d; c = i; } } return bd < 9 ? V.rideThing(m, c) : null; });
  V.lotFront = (id) => { const c = V.cityDoor && V.cityDoor(id); if (!c) return null; const s = V.cityAt && V.cityAt(c.x + c.n[0] * .4, c.y * ZS + c.n[1] * .4) ? -1 : 1; return [c.x + c.n[0] * .75 * s, c.y + c.n[1] * .75 * s / ZS]; };
  /* ---------- the mark ---------- */
  let ring = null, k = 0; const made = () => { const m = new THREE.Mesh(new THREE.RingGeometry(.26, .33, 32), new THREE.MeshBasicMaterial({ color: '#fff3c9', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.renderOrder = 3; m.scale.setScalar(.001); S.scene.add(m); return m; };
  V.goMark = (x, y) => { if (!ring) return; ring.position.set(x, V.stand(x, y, V.underground ? 1 : 0) + .05, y * ZS); k = 1; };
  V.parts.push({ name: 'go mark', frame(dt) { if (!ring) { ring = made(); k = .2; ring.position.set(_gw.px || 0, 0, (_gw.py || 0) * ZS); return; } /* (seen once, far too small to see, so that its program is there before the first click) */ if (k <= 0) { if (ring.visible) ring.visible = false; return; } ring.visible = true; k -= dt / .7; const q = Math.max(0, k); ring.scale.setScalar(ring.position.y ? .55 + q * .75 : .001); ring.material.opacity = Math.min(1, q * 2) * .75; } });
}
