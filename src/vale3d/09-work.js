/* ============================================================
   THE HELPERS BESIDE THE PAGE. The numbers of the land, the water's corners, the pictures of leaves, bark, ripples and noise take seconds to
   work out and need neither the page nor the graphics card. A few helpers (web workers, /api/garden-3d-work.js: this very file and the few it
   needs) make them while the page gets on; whatever they have not made is made here in the old way, so nothing depends on them.
     the page's side    V.helpers = { got, busy(k), need(keys), on }   made by 94-garden-vale3d.js      V.baked(k)   one thing they made, once
     their side         V.job(message, send)                            jobs: land, sprigs, stuffs (noise, ripples, bark, rocks), trees
   ============================================================ */
{
  const bufs = (v, S) => { if (ArrayBuffer.isView(v)) S.add(v.buffer); else if (Array.isArray(v)) { if (v.length && typeof v[0] === 'object') for (const q of v) bufs(q, S); } else if (v && typeof v === 'object') for (const k in v) bufs(v[k], S); return S; };
  V.job = async (m, post) => {
    const send = (k, v) => post({ k, v }, [...bufs(v, new Set())]);
    if (m.job === 'land') {
      const r = await fetch('/api/garden-3d-land'); if (!r.ok) throw new Error('The land could not be loaded.'); const F = await V.unpackLand(await r.arrayBuffer()), n = landNumbers(F, m.zone, soilCells(Math.round(Math.sqrt(m.zone.length))), m.country), water = waterTiles();
      send('all-land', { fields: F, land: n, water });
    }
    if (m.job === 'sprigs') { const K = Object.keys(LEAVES).filter(k => LEAVES[k].tiles !== null); for (let i = m.part; i < K.length; i += m.of) send('sprig:' + K[i], paintSprig(K[i])); }
    if (m.job === 'stuffs') { send('noise', noisePixels()); send('waves', wavesPixels()); send('bark', barkPixels()); for (const [k, make] of V.shapes || []) { const g = make(), A = {}; for (const n in g.attributes) { const a = g.attributes[n]; A[n] = [a.array, a.itemSize, a.normalized ? 1 : 0]; } send('shape:' + k, { A, ix: g.index ? g.index.array : null }); } }
    if (m.job === 'warm') return;   // (it only gets ready: the list of trees comes when the garden knows them)
    if (m.job === 'trees') for (const [id, v, age] of m.list) { const o = SPECIES[id]; send('tree:' + id + '/' + v + '/' + age, o ? grownTree(o, v, age) : 'none'); }
    post({ done: m.job });
  };
}
