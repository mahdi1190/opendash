/* ============================================================
   POLISH 3: A ROCK POOL NEAR HOME (polish lane, item 5, 28 Nov 2026). The vale had one rock pool, on the orchard shore, so there was
   no crab race near home. Now a small rocky outcrop stands at the top of the first shore reached from the start where rocks, a pool
   and the race lanes all fit clear of everything (the home island's own sand is the working harbour: vale-shore.json says why), as a
   placed thing (assets/garden/vale-shore.json, kind `outcrop`): it stands on rock (GARDEN_KINDS rockFoot), so the tide's own shore rule makes the
   sand round it rocky and lays a pool there (94-garden-tide-0rules.js, -2rocks.js), and the crab race finds its track beside that pool
   (-7crabs.js). Nothing new for the tide: an outcrop is a lighthouse's rocks without the lighthouse. A layout places outcrops as rows
   of data, like any placed thing; nothing here names a place (rule 17).

     gardenPlacedRows()            the placed rows with their feet and footprints: [{id, kind, x, y, w, h, rock, solid}]
     gardenPlacedRockFeet()        the feet of placed rows of a kind that stands on rock (the tide's shore rule reads these)
     gardenPlacedFootNear(x, y, m) is (x, y) on a placed solid thing's footprint, or within m cells of it (pools, finds and the race
                                   keep off it: nothing overlaps)
     the painter                   GardenPaintedProps.paintTable['sight:outcrop']: two big weathered boulders and a low flat one to sit
                                   on, in the pools' rock (GT_ROCK), lichen on top, barnacles and a dark wet band low down, a fringe of
                                   weed, pebbles, sand drifted against its ends and a contact shadow: drawn in, not placed

   Also runs in Node (the tide lane's harnesses): it reads only its rows (window.GardenValeThings) and the kinds when they are there.
   Speed: the rows are read once per layout; the painter bakes once per season and light. Friends: the same rows give the same rocks
   and pool on every screen of this version (no snapshot field); an older friend has no outcrop there and nothing breaks.
   ============================================================ */
const _gps = { rowsKey: '', rows: null };
function _gpsLayKey() { try { return (typeof GardenIslandLayout !== 'undefined' && GardenIslandLayout.fingerprint) || 'v'; } catch (e) { return 'v'; } }
function _gpsKind(kind) { try { return typeof GARDEN_KINDS !== 'undefined' && GARDEN_KINDS[kind] ? GARDEN_KINDS[kind] : null; } catch (e) { return null; } }
/** The raw placed rows (the page's own list, else the shared data the Node tools load as window.GardenValeThings). */
function _gpsRawRows() {
  try { if (typeof gardenThingsPlaced === 'function') return gardenThingsPlaced(); } catch (e) { /* the data's own */ }
  try { const T = typeof window !== 'undefined' && window.GardenValeThings; return ((T && T.things) || []).filter(r => r && r.id); } catch (e) { return []; }
}
function gardenPlacedRows() {
  const raw = _gpsRawRows(), key = _gpsLayKey() + '|' + raw.length + '|' + (typeof GARDEN_KINDS !== 'undefined' ? 1 : 0);
  if (_gps.rows && _gps.rowsKey === key) return _gps.rows;
  const out = [];
  for (const r of raw) {
    const K = _gpsKind(r.kind), x = Number(r.x), y = Number(r.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    out.push({ id: r.id, kind: r.kind, x, y, w: Number(r.w) || (K && K.w) || 1, h: Number(r.h) || (K && K.h) || 1, rock: K ? !!K.rockFoot : /^(outcrop|rocks?)$/.test(String(r.kind)), solid: K ? K.solid === 'block' || !!K.rockFoot : true });
  }
  _gps.rows = out; _gps.rowsKey = key;
  return out;
}
function gardenPlacedRockFeet() { return gardenPlacedRows().filter(r => r.rock).map(r => ({ x: r.x, y: r.y, w: r.w, id: r.id })); }
function gardenPlacedFootNear(x, y, m) {
  const e = Number(m) || 0;
  for (const r of gardenPlacedRows()) { if (!r.solid) continue; if (x > r.x - r.w / 2 - e && x < r.x + r.w / 2 + e && y > r.y - r.h - e * .8 && y < r.y + e * .8) return true; }
  return false;
}

/* ---------- the outcrop, painted ---------- */
(function () {
  const GP = typeof window !== 'undefined' && window.GardenPaintedProps; if (!GP || !GP.paintTable || !GP.kit) return;
  const K = GP.kit, { rng, hash } = K, D = () => sceneDraw;
  const ROCK = () => (typeof GT_ROCK !== 'undefined' ? GT_ROCK : { rockDk: '#5e584c', rockLo: '#857c6a', rock: '#a49b88', rockHi: '#cbc4b0', lichen: '#b8b46a', wet: '#6a6458', weed: ['#4f6a34', '#6a7e3e', '#8a8a4a'], barn: '#ece6d6' });
  const SAND = ['#e4d3a6', '#d2bd8a', '#c4ab78'];
  // one weathered boulder: its shadow side, a broad body lit from the upper left, a worn light face, cracks, lichen on its top, and low
  // down a dark wet band with barnacles; x, foot y, half width, height (px)
  function boulder(B, r, P, x, y, hw, ht, o) {
    const cy = y - ht * .5, body = D().blob(r, x, cy, hw, ht * .52, 11, .22);
    B.f(D().blob(r, x + hw * .1, cy + ht * .06, hw * 1.02, ht * .52, 11, .2), P.rockDk);   // (the shade side, below and right)
    B.f(body, P.rockLo);
    B.cx.save(); B.cx.clip(typeof body === 'string' ? new Path2D(body) : body);
    B.f(D().blob(r, x - hw * .2, cy - ht * .14, hw * .86, ht * .4, 10, .26), P.rock, .95);
    // weathered faces, not a smooth pebble: an angular lit plane up on the left, a second smaller one, a shaded plane down the right
    const top = y - ht, fx = (u) => x + u * hw, fy = (v) => top + v * ht;
    B.f(B.poly([[fx(-.95), fy(.42)], [fx(-.55), fy(.06)], [fx(.08), fy(.02)], [fx(-.05), fy(.36)], [fx(-.6), fy(.58)]]), P.rockHi, .55);
    B.f(B.poly([[fx(.1), fy(.08)], [fx(.62), fy(.2)], [fx(.48), fy(.42)], [fx(.02), fy(.34)]]), P.rock, .7);
    B.f(B.poly([[fx(.55), fy(.3)], [fx(1.05), fy(.5)], [fx(1.05), fy(1)], [fx(.38), fy(1)], [fx(.42), fy(.62)]]), P.rockDk, .38);
    // the rock's bedding: two faint lines across, and a fine grain in two tones
    for (let k = 0; k < 2; k++) { const ly = fy(.48 + k * .2 + r() * .06); B.s(`M${fx(-1).toFixed(1)} ${ly.toFixed(1)}q${(hw * .9).toFixed(1)} ${(-2 - r() * 3).toFixed(1)} ${(hw * 2).toFixed(1)} ${(r() * 3).toFixed(1)}`, P.rockDk, .8, .3); }
    for (let k = 0; k < 26; k++) B.f(B.circ(x + (r() - .5) * hw * 1.9, top + ht * (.08 + r() * .85), .45 + r() * .5), k % 2 ? P.rockDk : P.rockHi, .28);
    B.f(B.ell(x, y - ht * .06, hw * 1.1, ht * .16), P.wet, .55);   // (the wet band the tide leaves low down)
    for (let k = 0; k < 14; k++) B.f(B.circ(x + (r() - .5) * hw * 1.7, y - ht * (.03 + r() * .13), .7 + r() * .7), P.barn, .75);   // (barnacles)
    for (let k = 0; k < 5; k++) { const sx = x + (r() - .3) * hw, sy = cy - ht * (.1 - r() * .35); B.s(`M${sx.toFixed(1)} ${sy.toFixed(1)}l${((r() - .5) * 8).toFixed(1)} ${(3 + r() * 6).toFixed(1)}l${((r() - .5) * 5).toFixed(1)} ${(2 + r() * 4).toFixed(1)}`, P.rockDk, 1.1, .6); }   // (cracks)
    B.cx.restore();
    // lichen and a little moss on the top, where the spray does not reach
    for (let k = 0; k < 3; k++) B.f(D().blob(r, x - hw * (.45 - r() * .8), y - ht * (.86 + r() * .1), hw * (.16 + r() * .12), ht * .05, 6, .5), k ? P.lichen : '#9aa45a', .7);
    if (o && o.winter) B.f(D().blob(r, x - hw * .12, y - ht * .97, hw * .62, ht * .07, 8, .4), '#eef3f6', .8);
  }
  GP.paintTable['sight:outcrop'] = {
    box: [-58, -68, 58, 16],   // (drawn for the kind's own footprint, 1.5 by 0.7 cells, at its size against H: never scaled)
    draw(B, o) {
      const P = ROCK(), r = rng(hash('outcrop|' + ((o.prop && o.prop.id) || ''))), winter = (o.season || '') === 'winter';
      // the ground it is drawn into: a soft contact shadow along the one light, dark wet sand round the foot, sand drifted at both ends
      B.shadow(5, 3, 50, 11, .3);
      B.f(D().blob(r, 2, 3, 44, 7, 12, .3), '#8a7a5a', .32);
      for (const sx of [-1, 1]) { B.f(D().blob(r, sx * 38, -2, 14, 6, 9, .35), SAND[1], .85).f(D().blob(r, sx * 36, -3.5, 9, 4, 8, .4), SAND[0], .8); }
      // pebbles at its foot
      for (let k = 0; k < 6; k++) { const px = (r() - .5) * 88, py = 2 + r() * 8; B.stone(r, px, py, 2.6 + r() * 2.2, 1.7 + r() * 1.3, ['#a49b88', '#857c6a', '#cbc4b0'], null); }
      // the big one at the back on the left (about 1.4 of your height), its smaller neighbour on the right (about one), and the low flat
      // one in front, to sit on (its top half your height up: GARDEN_KINDS.outcrop's seat)
      const Hh = typeof GARDEN_H === 'number' ? GARDEN_H : 41;
      boulder(B, r, P, -9, -7, 24, Hh * 1.35, { winter });
      boulder(B, r, P, 17, -4, 18, Hh * .95, { winter });
      boulder(B, r, P, 13, 1, 16, Hh * .52, { winter });
      B.f(B.ell(12, 1 - Hh * .5, 11, 3), P.rockHi, .55);   // (the seat's flat top, worn smooth)
      // a fringe of weed along the foot, and a clump of thrift in a crack at the top
      for (let k = 0; k < 12; k++) { const wx = -33 + k * 6 + (r() - .5) * 3; B.s(`M${wx.toFixed(1)} ${(2 + r() * 2).toFixed(1)}q${((r() - .5) * 3).toFixed(1)} ${(2 + r() * 2).toFixed(1)} ${((r() - .5) * 5).toFixed(1)} ${(4 + r() * 3).toFixed(1)}`, P.weed[k % 3], 1.4, .8); }
      if (!winter) { B.f(D().blob(r, -16, -7 - Hh * 1.28, 5, 2.4, 7, .4), '#5e7a3e', .9); for (let k = 0; k < 5; k++) B.f(B.circ(-19 + k * 1.5, -8.5 - Hh * 1.28 - r() * 1.5, 1.1), '#e89ab0', .9); }
    },
  };
})();
