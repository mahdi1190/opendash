/* ============================================================
   THE HELPERS BESIDE THE PAGE. The numbers of the land, the water's corners, the pictures of leaves, bark, ripples and noise take seconds to
   work out and need neither the page nor the graphics card. A few helpers (web workers, /api/garden-3d-work.js: this very file and the few it
   needs) make them while the page gets on; whatever they have not made is made here in the old way, so nothing depends on them.
     the page's side    V.helpers = { got, busy(k), need(keys), on }   made by 94-garden-vale3d.js      V.baked(k)   one thing they made, once
     their side         V.job(message, send)                            jobs: land, cliff, sprigs, stuffs (noise, ripples, bark, rocks), trees
   ============================================================ */
{
  const bufs = (v, S) => { if (ArrayBuffer.isView(v)) S.add(v.buffer); else if (Array.isArray(v)) { if (v.length && typeof v[0] === 'object') for (const q of v) bufs(q, S); } else if (v && typeof v === 'object') for (const k in v) bufs(v[k], S); return S; };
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
    if (m.job === 'warm') return;   // (it only gets ready: the list of trees comes when the garden knows them)
    if (m.job === 'trees') {   // (a later wish goes before what is left of the earlier ones: it is for what stands near now)
      trees.unshift(...m.list.filter(q => !sent.has(q.join('/')))); if (growing) return; growing = true;
      while (trees.length) { const [id, v, age] = trees.shift(), o = SPECIES[id], k = id + '/' + v + '/' + age; if (sent.has(k)) continue; sent.add(k); send('tree:' + id + '/' + v + '/' + age, o ? grownTree(o, v, age) : 'none'); await new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); }); } growing = false;
    }
    post({ done: m.job });
  };
}
