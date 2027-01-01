/* ============================================================
   PHASE 1, OUTSIDE: one wonder-kit module ('p1-outside', visit: true, so friends see it too) for everything the phase shows out in the
   world. Each feature may add tick(m) (a few compares, about once a second), painted(m) (the world was drawn again: put its sprites back)
   and end() (you left: take them away). Nothing runs while the garden is hidden (the kit's own tick stops with the world).

   The museum's own: on the drawn picture of every thing of the kind `museum` (the lake hall, the Little museum, a layout's museum), a
   pennant on the roof for each wing that has opened, a gilded roundel by the door for each wing that is complete, window boxes once one
   is, and a flag at the top when the whole collection is. Yours, or on a visit your friend's (their snapshot's `mu`). Placed on the
   building's own picture (its box and foot, its roof line read from its pixels, 94-garden-house-4grow.js _hsOutBox/_hsOutRoof): nothing
   is laid on the ground round it.
   ============================================================ */
const _p1out = { row: null, mod: false, at: 0, key: '', sprites: new Map() };
function _p1OutsideModDef() {
  return {
    id: 'p1-outside', fun: false, visit: true,
    begin() { _p1out.key = ''; _p1out.row = _p1.feats.slice(); },
    painted() { _p1out.key = ''; const Q = _p1out.row || []; _p1out.row = Q.concat(_p1.feats.filter(F => !Q.includes(F))); },   // (who still waits keeps its place, however often it is drawn again)
    /** The world was drawn again: each feature takes its things down and puts them back in one go, one feature a picture (all of them in one were a thirtieth of a second, just as the garden opens). */
    frame() { const Q = _p1out.row; if (!Q) return; const F = Q.shift(), m = gardenHere(); if (!Q.length) _p1out.row = null; if (!F) return; for (const k of ['painted', 'tick']) if (typeof F[k] === 'function') { try { F[k](m); } catch (e) { _p1Err(F.id + ' ' + k, e); } } },
    tick(m) {
      if (_p1out.row) return; const t = performance.now(); if (t - _p1out.at < 900) return; _p1out.at = t;
      for (const F of _p1.feats) if (typeof F.tick === 'function') { try { F.tick(m); } catch (e) { _p1Err(F.id + ' tick', e); } }
    },
    end() { _p1out.row = null; for (const F of _p1.feats) if (typeof F.end === 'function') { try { F.end(); } catch (e) { _p1Err(F.id + ' end', e); } } },
  };
}
p1Feature({ id: 'outside', boot() { if (!_p1out.mod && typeof wdMod === 'function') { _p1out.mod = true; wdMod(_p1OutsideModDef()); } } });

/* ---------- the museum building, as its collection grows ---------- */
const P1MU_WING_COL = Object.freeze({ f: ['#3a7a9a', '#9ad0e8'], b: ['#5a9a4a', '#c8e8a0'], o: ['#8a7a5a', '#e8dcc0'], c: ['#8a2e3a', '#e8b4a0'], s: ['#3a6a9a', '#f0e8d8'], t: ['#5a5a8a', '#c8c8f0'] });
function _p1oMuseums() { try { return (typeof gardenAffordThings === 'function' ? gardenAffordThings() : []).filter(t => t.src !== 'decor' && typeof _gb2mIsMuseum === 'function' && _gb2mIsMuseum(t)); } catch (e) { return []; } }
function _p1oSprite(key, B, ax, ay, svg, dz, o) {
  const W = GARDEN_WORLD, x = (B.cx + ax) / W.cellW, y = (B.foot + 2 - W.sky) / W.cellH, lift = -ay, z = y + (dz || .02);
  let S = _p1out.sprites.get(key);
  if (S && S.node && !S.node.isConnected) { try { S.remove(); } catch (e) { /* gone */ } _p1out.sprites.delete(key); S = null; }
  if (!S) { S = wdSprite(Object.assign({ id: 'p1-out-' + key, x, y, z, lift, still: true, svg }, o || {})); _p1out.sprites.set(key, S); }
  else { if (S.x !== x || S.y !== y || S.lift !== lift || S.z !== z) { S.x = x; S.y = y; S.z = z; S.lift = lift; S.tf = null; S.zk = null; } wdArt(S, svg); }
  return S;
}
function _p1oClear(keep, prefix) { for (const [k, S] of _p1out.sprites) if ((!prefix || k.startsWith(prefix)) && !keep.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p1out.sprites.delete(k); } }
/** A pennant on a short pole: the wing's two colours, a little wave in it (CSS: the kit's flag class). */
function _p1oPennant(c) { return `<ellipse cx="0" cy="1" rx="2.6" ry="1" fill="#2a2018" opacity=".35"/><rect x="-.8" y="-26" width="1.6" height="27" fill="#4a3624"/><circle cy="-27" r="1.4" fill="#d8b45a"/><g class="hs-flag"><path d="M.8 -25.5L15 -21.5L.8 -17.5Z" fill="${c[0]}"/><path d="M.8 -25.5L15 -21.5L.8 -22.4Z" fill="${c[1]}" opacity=".7"/></g>`; }
function _p1oRoundel(c, done) { return `<circle r="5.2" fill="#8a6020"/><circle r="4.4" fill="${done ? '#e8c060' : '#c8a050'}"/><circle r="2.8" fill="${c[0]}"/><path d="M-2 -.4l1.4 1.6l2.8 -3" stroke="#fff4c8" stroke-width="1" fill="none"/>`; }
function _p1oBox() { return `<ellipse cx="0" cy="2" rx="9" ry="1.6" fill="#2a2018" opacity=".3"/><rect x="-8" y="-4" width="16" height="5" rx="1" fill="#8a5a32"/><rect x="-8" y="-4" width="16" height="1.4" fill="#b8865a"/>` + [-6, -3, 0, 3, 6].map((x, i) => `<circle cx="${x}" cy="${-5 - (i % 2)}" r="2" fill="${['#e85a7a', '#f4d050', '#ffffff', '#c870e0', '#f49a4a'][i]}"/><circle cx="${x + .6}" cy="${-3.6}" r="1.4" fill="#4a8a3a"/>`).join(''); }
function _p1oFlag() { return `<rect x="-1" y="-40" width="2" height="41" fill="#4a3624"/><circle cy="-41" r="2" fill="#e8c060"/><g class="hs-flag"><path d="M1 -39H24V-25H1Z" fill="#2e5a8a"/><path d="M1 -39H24V-36H1Z" fill="#e8c060"/><path d="M7 -33l3 -3l3 3l3 -3l3 3" stroke="#f4ecd8" stroke-width="1.2" fill="none"/></g>`; }
function _p1oMuseumPaint() {
  const keep = new Set();
  let here = null; try { here = gardenMuseumHere(); } catch (e) { here = null; }
  if (!here) { _p1oClear(keep, 'mu:'); return; }
  const wings = (typeof GB2_WINGS !== 'undefined' ? GB2_WINGS : []), n = w => { let k = 0; for (const r of here.rows.values()) if (r.w === w) k++; return k; };
  const open = wings.filter(W => n(W.id) > 0), done = wings.filter(W => { const all = gardenMuseumIds(W.id).length; return all && n(W.id) >= all; }), whole = wings.length && done.length === wings.length;
  for (const t of _p1oMuseums()) {
    const B = typeof _hsOutBox === 'function' ? _hsOutBox(t.id) : null; if (!B) continue;
    const roof = typeof _hsOutRoof === 'function' ? _hsOutRoof(B) : null, w = B.w, h = B.h;
    // a pennant on the roof for each wing that has opened, spread along its ridge
    open.forEach((W, i) => {
      const dx = (open.length === 1 ? 0 : (i / (open.length - 1) - .5)) * w * .5, top = roof ? roof.at(dx) : -h * .82;
      if (top == null || top > -h * .3) return;
      const k = 'mu:' + t.id + ':p' + W.id; keep.add(k); _p1oSprite(k, B, dx, top + 2, _p1oPennant(P1MU_WING_COL[W.id] || ['#8a6a4a', '#e8dcc0']), .014);
    });
    // a gilded roundel on the front for each complete wing, in a row over the door
    done.forEach((W, i) => { const k = 'mu:' + t.id + ':r' + W.id; keep.add(k); _p1oSprite(k, B, (i - (done.length - 1) / 2) * 13, -h * .5, _p1oRoundel(P1MU_WING_COL[W.id] || ['#8a6a4a', '#e8dcc0'], true), .02); });
    // window boxes by the door once a wing is complete
    if (done.length) for (const [j, dx] of [[0, -w * .3], [1, w * .3]]) { const k = 'mu:' + t.id + ':w' + j; keep.add(k); _p1oSprite(k, B, dx, -h * .2, _p1oBox(), .03); }
    // the whole collection: a flag at the very top
    if (whole) { const top = roof ? roof.at(0) : -h; if (top != null) { const k = 'mu:' + t.id + ':flag'; keep.add(k); _p1oSprite(k, B, 0, top + 2, _p1oFlag(), .015); } }
  }
  _p1oClear(keep, 'mu:');
}
p1Feature({
  id: 'museum-outside',
  tick() {
    let here = null; try { here = gardenMuseumHere(); } catch (e) { here = null; }
    const ms = _p1oMuseums(), key = (here ? here.rows.size + ':' + [...new Set([...here.rows.values()].map(r => r.w))].join('') : '') + '|' + ms.map(t => t.id + (typeof _hsOutBox === 'function' && _hsOutBox(t.id) ? 1 : 0)).join(',') + '|' + (here && here.visit ? here.fid : '');
    if (key === _p1out.key) return; _p1out.key = key; _p1oMuseumPaint();
  },
  painted() { _p1out.key = ''; },
  end() { _p1oClear(new Set(), 'mu:'); _p1out.key = ''; },
});
