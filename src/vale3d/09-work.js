/* ============================================================
   THE HELPERS BESIDE THE PAGE. The numbers of the land, the water's corners, the pictures of leaves, bark, ripples and noise take seconds to
   work out and need neither the page nor the graphics card. A few helpers (web workers, /api/garden-3d-work.js: this very file and the few it
   needs) make them while the page gets on; whatever they have not made is made here in the old way, so nothing depends on them.
     the page's side    V.helpers = { got, busy(k), need(keys), on }   made by 94-garden-vale3d.js      V.baked(k)   one thing they made, once
     their side         V.job(message, send)                            jobs: land, cliff, sprigs, stuffs (noise, ripples, bark, rocks), trees, cut
   Two of them hold everything landmarks and street things are cut with (/api/garden-3d-cut.js). A cut is told by names alone, so it comes out the same on either side, to the last corner:
     V.cutters[what] = (m) => ({ g: V.geoOut(geometry), green: V.greenOut(list), ... })      V.cutAsk(what, key, m) -> the helper that has it now, null (nobody is free) or false (it cannot be told by names)
     V.cutCame(key, by)   what it made: { g, ... }, with g and green as they were; undefined while it is at it; null when it could not and it has to be made here
   ============================================================ */
{
  const bufs = (v, S) => { if (ArrayBuffer.isView(v)) S.add(v.buffer); else if (Array.isArray(v)) { if (v.length && typeof v[0] === 'object') for (const q of v) bufs(q, S); } else if (v && typeof v === 'object') for (const k in v) bufs(v[k], S); return S; };
  /* a shape on its way between two sides: its numbers go over whole, without a copy */
  V.geoOut = (g) => { const A = {}; for (const n in g.attributes) { const a = g.attributes[n]; A[n] = [a.array, a.itemSize, a.normalized ? 1 : 0]; } const b = g.boundingBox, s = g.boundingSphere; return { A, ix: g.index ? g.index.array : null, b: b && [...b.min.toArray(), ...b.max.toArray()], s: s && [...s.center.toArray(), s.radius] }; };
  V.geoBack = (p) => { const g = new THREE.BufferGeometry(); for (const n in p.A) g.setAttribute(n, new THREE.BufferAttribute(p.A[n][0], p.A[n][1], !!p.A[n][2])); if (p.ix) g.setIndex(new THREE.BufferAttribute(p.ix, 1)); if (p.b) g.boundingBox = new THREE.Box3(new THREE.Vector3(p.b[0], p.b[1], p.b[2]), new THREE.Vector3(p.b[3], p.b[4], p.b[5])); if (p.s) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(p.s[0], p.s[1], p.s[2]), p.s[3]); return g; };
  V.greenOut = (L) => L && L.map(([id, m, v, t]) => [id, Float64Array.from(m.elements), v, t]);
  /* (a plant of a colour of its own is named by its recipe, 31-flora.js: this side has to learn it too) */
  const greenBack = (L) => L && L.map(([id, m, v, t]) => { const i = id.indexOf('~'); if (i > 0) V.flora(id.slice(0, i), JSON.parse(id.slice(i + 1))); return [id, new THREE.Matrix4().fromArray(m), v, t]; });
  V.cutters = {}; const plainly = (o, deep) => o == null || typeof o !== 'object' ? typeof o !== 'function' && typeof o !== 'symbol' : deep > 6 ? false : Array.isArray(o) ? o.length < 200 && o.every(q => plainly(q, deep + 1)) : Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).length < 60 && Object.values(o).every(q => plainly(q, deep + 1));
  /* (more: how many may wait in a helper's line beyond two. V.cutLine: what lies nearer than the nearest house still due may fill the line, what lies farther leaves the last places to the houses; else a street full of lanterns kept both lines full and the houses beside you stood plain) */
  V.cutLine = (d) => (V.cityDue && d > V.cityDue() ? 0 : 2);
  V.cutAsk = (what, key, m, more) => { const H = V.helpers && V.helpers.cut; if (!H || H.over || !H.room(more || 0)) return null; if (!plainly(m, 0)) return false; return H.ask({ ...m, job: 'cut', what, k: what + ':' + key }); };
  V.cutCame = (key, by) => { const r = V.baked('cut:' + key); if (!r) return by.over ? null : undefined; if (r.dead) return null; { const { dry, cast } = r.g; r.g = V.geoBack(r.g); if (dry != null) r.g.userData.dry = dry; if (cast != null) r.g.userData.cast = cast; } r.green = greenBack(r.green); return r; };
  /** Something all of them have to know from now on: V.told[what](m). */
  V.told = {}; V.cutTell = (what, m) => { const H = V.helpers && V.helpers.cut; if (H && !H.over) H.tell({ job: 'told', what, m }); };
  /** Is there anybody to cut for us at all? */
  V.cutBeside = () => { const H = V.helpers && V.helpers.cut; return !!H && !H.over; };
  const KEEP = {}, trees = [], sent = new Set(); let growing = false;
  V.job = async (m, post) => {
    let t0 = performance.now(); const send = (k, v) => { post({ k, v, ms: Math.round(performance.now() - t0) }, [...bufs(v, new Set())]); t0 = performance.now(); };
    if (m.job === 'land') {
      const r = await fetch('/api/garden-3d-land'); if (!r.ok) throw new Error('The land could not be loaded.'); const F = await V.unpackLand(await r.arrayBuffer()), n = landNumbers(F, m.zone, soilCells(Math.round(Math.sqrt(m.zone.length))), m.country), water = waterTiles();
      KEEP.H = n.H.slice(); const f = { head: F.head }; for (const p of ['shore', 'salt', 'hard', 'road', 'soft', 'wear', 'kind', 'bond', 'turn', 'raise', 'run', 'side', 'lines']) f[p] = F[p].slice();   // (what only the making needed stays behind: half of the file)
      send('all-land', { fields: f, land: n, water }); /* (its own copy of the heights stays with it: the stone of the cliffs is made from them, a tile whenever the page asks) */ L.height = KEEP.H; V.height = sampler(KEEP.H, F.head ? F.head.n : HN); return;
    }
    if (m.job === 'sprigs') { const K = Object.keys(LEAVES).filter(k => LEAVES[k].tiles !== null); for (let i = m.part; i < K.length; i += m.of) send('sprig:' + K[i], paintSprig(K[i])); }
    if (m.job === 'stuffs') { send('noise', noisePixels()); send('waves', wavesPixels()); send('bark', barkPixels()); for (const [k, make] of V.shapes || []) { const g = make(), A = {}; for (const n in g.attributes) { const a = g.attributes[n]; A[n] = [a.array, a.itemSize, a.normalized ? 1 : 0]; } send('shape:' + k, { A, ix: g.index ? g.index.array : null }); } }
    if (m.job === 'cliff') { if (!KEEP.H) return; const g = CLIFF.make(m.i, m.j, m.l, m.room); let r; while (!(r = g.next()).done); send('cliff:' + m.k, r.value || { n: 0 }); return; }
    if (m.job === 'cut') { let r; try { r = V.cutters[m.what](m); } catch (e) { r = { dead: String(e && e.message || e) }; } send('cut:' + m.k, r); return; }
    if (m.job === 'told') { V.told[m.what](m.m); return; }
    if (m.job === 'warm') return;   // (it only gets ready: the list of trees comes when the garden knows them)
    if (m.job === 'trees') {   // (a later wish goes before what is left of the earlier ones: it is for what stands near now)
      trees.unshift(...m.list.filter(q => !sent.has(q.join('/')))); if (growing) return; growing = true;
      while (trees.length) { const [id, v, age] = trees.shift(), o = SPECIES[id], k = id + '/' + v + '/' + age; if (sent.has(k)) continue; sent.add(k); send('tree:' + id + '/' + v + '/' + age, o ? grownTree(o, v, age) : 'none'); await new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); }); } growing = false;
    }
    post({ done: m.job });
  };
}
