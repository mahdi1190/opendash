/* ============================================================
   THE PEOPLE OF THE CITY, 5b: NO TWO ROOMS ALIKE. cityEach(id) -> { bones, gadgets: [ids], odd } for a room of the city: the shape it is built
   in (C.BONES, 67b-city-3bones.js), what in it does something (C.GADGETS) and who else is in it (CITY_ODD, 94-garden-city-5odd.js).
   Worked out once for all of them, from the list of homes alone, so it is the same for everybody: each takes the least used of what suits it,
   and never a set (shape, things) that another room has, nor its neighbour's shape.
   ============================================================ */
const _cte = { M: null, n: 0 };
function _cteAll() { const C3 = window.Vale3D && Vale3D.rooms3; if (!C3 || !C3.gadgetsFor) return null; const H = cityHomes(); if (_cte.M && _cte.n === H.length) return _cte.M; for (const q of _cteSteps(C3, H)) void q; return _cte.M; }
/** The same a few rooms at a time, before anybody stands at a door (66b-inside-ahead.js): the first door of the day would pay for the whole city. */
function* cityEachSoon() { const C3 = window.Vale3D && Vale3D.rooms3; if (!C3 || !C3.gadgetsFor) return; const H = cityHomes(); if (!H.length) return; yield; if (!(_cod.M && _cod.H === H)) yield* _codSteps(H); if (!(_cte.M && _cte.n === H.length)) yield* _cteSteps(C3, H); }
function* _cteSteps(C3, H) {
  const M = new Map(), used = {}, sets = new Set(), last = new Map(), bones = C3.bonesFor || (() => ['flat']);
  const count = (k) => { used[k] = (used[k] || 0) + 1; }, least = (L, salt, no) => L.filter(k => !no || !no.includes(k)).map(k => [used[k] || 0, gardenHash(salt + '|' + k), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
  yield; for (const h of H.slice().sort((a, b) => a.id < b.id ? -1 : 1)) {
    yield;
    const q = _cteKind(h), Bs = least(bones(q), h.id, [last.get(h.lot)]), Gs = least(C3.gadgetsFor(q), h.id); if (!Bs.length) Bs.push(...bones(q)); let b = Bs[0] || 'flat', g = Gs.slice(0, q.shop ? 2 : 2), done = false;
    for (let i = 0; i < Bs.length && !done; i++) for (let j = 0; j < Gs.length && !done; j++) for (let k = j + 1; k <= Gs.length && !done; k++) { const set = [Gs[j], Gs[k]].filter(Boolean), key = (q.shop ? q.use : 'home') + '|' + Bs[i] + '|' + set.slice().sort().join(); if (!sets.has(key)) { sets.add(key); b = Bs[i]; g = set; done = true; } }
    count(b); g.forEach(count); last.set(h.lot, b); M.set(h.id, { bones: b, gadgets: g });
  }
  yield; if (typeof cityOddAll === 'function') cityOddAll(H, M); if (!(_cte.M && _cte.n === H.length)) { _cte.M = M; _cte.n = H.length; }
}
/** What a room is, as the plan will have it: { id, shop, use, tpl, style }. */
function _cteKind(h) { const r = cityResident((h.who || [])[0]) || cityResident(h.keeper), w = r && r.home || {}, X = CITY_SHOPS[h.use] || {}, shop = h.kind === 'shop'; return { id: h.id, shop, use: shop ? (X.like && !X.tpl ? X.like : h.use) : '', trade: h.use, tpl: shop ? X.tpl || (_CTY_TAVERN[h.use] || _CTY_TAVERN[X.like] ? 'tavern' : 'counter') : w.room || 'oneroom', style: w.style || 'plain' }; }
function cityEach(id) { const M = _cteAll(); return M && M.get(id) || { bones: 'flat', gadgets: [] }; }
