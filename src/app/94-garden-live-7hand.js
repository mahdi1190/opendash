/* ============================================================
   TWO AT ONE JOB ROUND THE HOUSE. (Multiplayer first, 2 Jan 2027.)
   GOODS FOR BOTH   what one of you takes from a hive, a hen house, a cow or a cheese shelf while the other is about (16 cells, as for the harvest) the other has as well, in full.
                    Whoever took it says so, one word for each thing:   bo.goods.<x>,<y>,<n>,<item>,<how many>
   MILKING          somebody milks: go round to the other side and milk too. Two rings, one pail: it fills twice as fast, and it is for both (94-garden-grow-f7beasts.js).
                    mk.<animal>   how full the pail is (thousandths), while somebody sits at it; a thousand and it is done, for both
     gardenGoodsShare(items, x, y)     gardenMilkMate(id)   is a friend at it: { w, A, fill } or null     gardenMilkTell(M)   how full it is, from my squeeze
   ============================================================ */
const _ghd = { seq: 0, got: {}, tm: 0 };
const _GHD_ITEM = /^(?:honey|egg|(?:honey|milk|cheese|crop|mat):[a-z0-9-]{1,24})$/;
function gardenGoodsShare(items, x, y) {
  if (!coLinked()) return []; const W = _gmhWith(x, y); if (!W.length) return []; for (const [k, n] of Object.entries(items || {})) if (_GHD_ITEM.test(k) && n > 0) coBoth('goods', [Math.round(x), Math.round(y), _ghd.seq = (_ghd.seq + 1) % 997, k, Math.min(20, n)].join(',')); return W;
}
coBothOn('goods', (v, r) => {
  const a = String(v).split(','), n = Number(a[4]); if (r.w === _gfsSlot() || a.length !== 5 || !_GHD_ITEM.test(a[3]) || !(n >= 1 && n <= 20) || !(Math.hypot(_gw.px - a[0], (_gw.py - a[1]) * .8) <= GMH.near + 4) || !gardenEnsure()) return;
  _gdLed('hm', { i: { [a[3]]: n }, x: 1, n: 1 }); _gdSave(); gardenTickSoon(); _ghd.got[a[3]] = (_ghd.got[a[3]] || 0) + n; clearTimeout(_ghd.tm); _ghd.tm = setTimeout(() => { const w = gcoWords(Object.entries(_ghd.got)); _ghd.got = {}; if (w) gardenToast(`${withName(r.w)} got ${w}, and the same for you.`, { icon: 'shopping-basket' }); }, 900);
});
/* ---------- milking ---------- */
coOn('mk', { ok: (t, q) => q.o === 'del' || q.n >= 0 && q.n <= 1000, on: (t, r, mine) => { const M = _gbea.milk; if (mine || !r || !M || M.b.id !== t) return; M.fill = Math.max(M.fill, r.n / 1000); M.mate = r.w; M.mateAt = performance.now(); if (r.n >= 1000) _gbeaMilkDone('mate'); } });
function gardenMilkMate(id) { if (!coLinked()) return null; const r = coGet('mk.' + id), A = r && r.n < 1000 && r.w !== _gfsSlot() ? _gll.actors.get(r.w) : null; return A && !A.stale && gardenFriendHere(A) ? { w: r.w, A, fill: r.n / 1000 } : null; }
function gardenMilkTell(M) { if (coLinked()) coSet('mk.' + M.b.id, Math.min(1000, Math.round(M.fill * 1000)), { ttl: 8 }); }
/** The pail is full, and I was the one who filled it: for both, and a job done together when there were two at it. */
function gardenMilkPaid(M, items) { const W = gardenGoodsShare(items, M.x, M.y), mate = M.mate != null && performance.now() - M.mateAt < 9000 && W.includes(M.mate); if (mate) gardenWin({ game: 'milk', round: _gdUid('mk'), good: Math.min(1, .4 + .6 * M.good / Math.max(1, M.n)), won: true, with: [M.mate], tell: true }); }
/* ---------- the mending table, for two ----------
   What is dug up in company is dug up for both, so you often have the same pieces: sit down to the same broken thing together, each at their own side of it. A piece one of you fits is fitted
   for both (if both have it), and when it is whole it is whole for both.       mt.<slot>   which broken thing somebody sits at (its place in GDIG_SETS, plus one) */
coOn('mt', { ok: (t, q, w) => t === String(w) && (q.o === 'del' || q.n >= 1 && q.n <= 99) });
const _ghm = { from: -1, at: -1e9 };
function gardenMendTell(id) { if (!coLinked()) return; const me = _gfsSlot(); if (id) coSet('mt.' + me, GDIG_SETS.findIndex(s => s.id === id) + 1, { ttl: 900 }); else if (coGet('mt.' + me)) coDel('mt.' + me); }
function gardenMendFit(id, i, whole) {
  if (!coLinked()) return; coBoth('mend', id + ',' + i); if (whole && performance.now() - _ghm.at < 600000) gardenWin({ game: 'mend', round: _gdUid('md'), good: .9, won: true, with: [_ghm.from], tell: true });
}
coBothOn('mend', (v, r) => {
  const a = String(v).split(','), s = gardenDigSet(a[0]), i = Number(a[1]), A = _gll.actors.get(r.w); if (r.w === _gfsSlot() || !s || !A || !gardenFriendHere(A) || Math.hypot(A.x - _gw.px, A.y - _gw.py) > GMH.near || !gardenEnsure()) return; _ghm.from = r.w; _ghm.at = performance.now();
  const got = _gdigGlue(s, i), T = _gdig.table; if (T && T.set === s.id && T.again) T.again(i, `${withName(r.w)} fits a piece. ${s.lines[i] || ''}`); if (got) { gardenSfx(got === 'whole' ? 'digfind' : 'digfit'); if (got === 'whole') gardenToast(`${s.name}: whole again, for both of you`, { icon: 'sparkles' }); else if (!T) gardenToast(`${withName(r.w)} fitted a piece of ${s.name.toLowerCase()} for you both.`, { icon: 'sparkles' }); }
});
/* ---------- two brushes on one find, one scoop for both ----------
   br.<cell>   how clean the find in that pit is (hundredths): each stroke of either of you counts, so two are done in half the time */
coOn('br', { ok: (t, q) => q.n >= 0 && q.n <= 100, on: (t, r, mine) => { if (mine || !r) return; for (const p of gardenDigPits().values()) if (p.key.replace(',', '.') === t && p.phase === 'brush') { p.brush = Math.max(p.brush, r.n / 100); if (p.brush >= 1) { p.phase = 'lift'; gardenSfx('digclean'); } } } });
function gardenBrushTwo(p, step) { const k = 'br.' + p.key.replace(',', '.'), v = Math.min(1, Math.max(p.brush, coLinked() ? coNum(k) / 100 : 0) + step); if (coLinked()) coSet(k, Math.round(v * 100), { ttl: 120 }); return v; }
function gardenScoopShare(id, cm) { if (coLinked() && _gmhWith(_gw.px, _gw.py).length) coBoth('scoop', id + ',' + cm); }
coBothOn('scoop', (v, r) => {
  const a = String(v).split(','), d = gardenFishDef(a[0]), cm = Number(a[1]), A = _gll.actors.get(r.w); if (r.w === _gfsSlot() || !d || !(cm >= 0 && cm <= (d.cm ? d.cm[1] : 0)) || !A || Math.hypot(A.x - _gw.px, A.y - _gw.py) > GMH.near || !gardenEnsure()) return;
  const q = gardenCatchFish({ def: d, cm }, { perfect: true }); if (q && q.ok) gardenToast(`${withName(r.w)} scooped up ${_gdA(d.name.toLowerCase())}. One for you too.`, { icon: 'fish' });
});
/* ---------- a fruit tree, shaken by two ----------
   One pair of hands brings down leaves and a windfall to look at. Two at the same tree within a few breaths bring the fruit down, for both, six trees a day. */
const _ghs = { x: 0, y: 0, t: -1e9, w: -1 };
function gardenShakeHeard(b, w) { Object.assign(_ghs, { x: (b.x0 + b.x1) / 2, y: b.y1, t: performance.now(), w }); if (w !== _gfsSlot() && Math.hypot(_ghs.x - _gw.px, _ghs.y - _gw.py) < 5) gardenToast(`${withName(w)} has hold of the tree. Shake it too, now!`, { icon: 'apple' }); }
function gardenShakeTwo(b) {
  if (!coLinked() || _ghs.w < 0 || performance.now() - _ghs.t > 8000 || Math.hypot((b.x0 + b.x1) / 2 - _ghs.x, b.y1 - _ghs.y) > .6) return false; const w = _ghs.w, k = 'shk.' + _gdToday(), L = _gdG().led; _ghs.w = -1; if ((L[k] && L[k].n || 0) >= 6) return false;
  const id = gardenPlant(b.sp || '') && gardenPlant(b.sp).yield ? b.sp : 'apple', item = gardenPlant(id) ? 'crop:' + id : 'crop:strawberry'; _gsoLed('shk', { i: { [item]: 3 }, x: 1, n: 1 }); _gdSave(); gardenTickSoon(); gardenGoodsShare({ [item]: 3 }, _gw.px, _gw.py);
  setTimeout(() => { gardenToast(`Down it comes: ${gcoWords([[item, 3]])}, for each of you.`, { icon: 'apple' }); gardenSfx('thump'); }, 1300); gardenWin({ game: 'shake', round: _gdUid('sk'), good: .7, won: true, with: [w], tell: true }); return true;
}
/* ---------- pets ----------
   A friend's pet stroked: its owner knows, and it does the pet good (bo.pat.<slot of the owner>). A friend's pet does a trick beside yours: yours can do it with it. */
function gardenPatTell(P) { if (!coLinked()) return; for (const A of _gll.actors.values()) if (A.pp === P) { coBoth('pat', String(A.w)); return; } }
coBothOn('pat', (v, r) => { const P = gpPetMe(); if (+v !== _gfsSlot() || r.w === +v || !P) return; try { P.tx = null; P.sit({ eyes: 'happy', mouth: 'open' }); P.hearts(); petBondGive('pat'); } catch (e) { /* it was busy */ } if (performance.now() > (_ght2.pat || 0)) { _ght2.pat = performance.now() + 30000; gardenToast(`${withName(r.w)} strokes ${P.look.name || 'your pet'}.`, { icon: 'heart' }); } });
const _ght2 = { id: '', at: -1e9, w: -1, pat: 0 };
function gardenTrickHeard(A, id) { if (A.pp && petClipDef(id)) Object.assign(_ght2, { id, at: performance.now(), w: A.w }); }
function gardenTrickRow(px, py) {
  if (_ght2.w < 0 || performance.now() - _ght2.at > 9000 || !coLinked()) return []; const A = _gll.actors.get(_ght2.w), P = gpPetMe(), n = P && P.look.name || 'your pet'; if (!A || !A.pp || !P || P.wow || gpPetAway() || Math.hypot(A.pp.x - P.x, A.pp.y - P.y) > 9 || !petClipSuits(_ght2.id, P.look.species)) return [];
  return [{ key: 'hand:trick', src: 'hand:trick', act: 'pet', words: `${n} can do that too`, icon: 'paw-print', name: n, x: px, y: py, pri: .2, run: () => { const id = _ght2.id, w = _ght2.w; _ght2.w = -1; P.tx = null; P.clip(id, 1600, () => { P.sit(); P.busy = 1; }); petBondGive('play'); gardenWin({ game: 'trick', round: _gdUid('tr'), good: .7, won: true, with: [w], tell: true }); return true; } }];
}
/** What the two of you could do here: the prompt asks (94-garden-zz-7act-1core.js). */
function gardenHandRows(px, py) {
  if (!coLinked()) return []; const out = gardenTrickRow(px, py); if (_gdig.table || _gw.boat) return out;
  for (const [t, r] of coAll('mt')) { const w = +t, A = w !== _gfsSlot() && _gll.actors.get(w), s = GDIG_SETS[r.n - 1]; if (!A || !s || A.stale || !gardenFriendHere(A) || Math.hypot(A.x - px, (A.y - py) * .8) > 3 || !_gdigHave(s).some(Boolean)) continue; out.push({ key: 'hand:mend', src: 'hand:mend', act: 'dig', words: `Mend ${s.name.toLowerCase()} with ${withName(w)}`, icon: 'sparkles', name: s.name, x: A.x, y: A.y, pri: 1.3, run: () => gardenDigTable(true, s.id) }); }
  return out;
}
