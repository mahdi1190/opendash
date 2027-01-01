/* ============================================================
   MANY HANDS: two in one garden, and the harvest is for both. (Multiplayer first, 2 Jan 2027.)
   Whatever either of you picks while the other is about (within a shout of the bed) the guest has as well, as much as the garden itself: nobody works for nothing, and nobody has less for it.
   Ten plants picked in company is a job done together and pays like a game won (gardenWin 'harvest').
   WHO DECIDES: the garden's own page does every harvest (94-garden-1core.js _gdHarvestOne), so it alone says so: one word for a handful, at most one in .7 s:
     bo.pick.<x>,<y>,<n>|<crop>,<n>|...     where (cells), a number that makes it one of its own, what
   Whoever is a guest and near takes it into their own store. A guest on an older version hears nothing and has what they had before.
     gardenPickShare(p, items, by)   a plant was picked; items: what came of it for the garden; by: '' the owner, else the friend who did it
   ============================================================ */
const GMH = Object.freeze({ near: 16, wait: 700, job: 10, kinds: 3 });
const _gmh = { i: {}, n: 0, x: 0, y: 0, tm: 0, seq: 0, done: 0, at: 0, got: {}, gotT: 0 };
/** The guests who are near enough to be at it too: their slots. */
function _gmhWith(x, y) { const L = []; for (const A of _gll.actors.values()) if (!A.stale && !A.away && !A.rm && Number.isFinite(A.x) && Math.hypot(A.x - x, (A.y - y) * .8) <= GMH.near) L.push(A.w); return L; }
function gardenPickShare(p, items, by) {
  if (_ow.role !== 'host') return; void by; const W = _gmhWith(p.x, p.y); if (!W.length) return; let any = 0; for (const [k, n] of Object.entries(items)) if (/^crop:[a-z0-9-]{1,24}$/.test(k) && n > 0) { const c = k.slice(5); _gmh.i[c] = (_gmh.i[c] || 0) + n; any = 1; } if (!any) return;
  _gmh.x = p.x; _gmh.y = p.y; _gmh.n++; if (!_gmh.tm) _gmh.tm = setTimeout(_gmhSay, GMH.wait);
}
function _gmhSay() {
  _gmh.tm = 0; const L = Object.entries(_gmh.i), now = performance.now(), W = _gmhWith(_gmh.x, _gmh.y); _gmh.i = {}; if (now - _gmh.at > 240000) _gmh.done = 0; _gmh.at = now; _gmh.done += _gmh.n; _gmh.n = 0;
  for (let i = 0; i < L.length; i++) coBoth('pick', [_gmh.x + ',' + _gmh.y + ',' + (_gmh.seq = (_gmh.seq + 1) % 997), ...L.slice(i, i + 1).map(([c, n]) => c + ',' + Math.min(99, n))].join('|'));
  if (_gmh.done >= GMH.job && W.length && coLinked()) { _gmh.done = 0; gardenWin({ game: 'harvest', round: _gdUid('hv'), good: .8, won: true, with: W, tell: true }); }
}
coBothOn('pick', (v) => {
  if (!_owAway()) return; const L = String(v).split('|'), a = L[0].split(',').map(Number); if (a.length !== 3 || !a.every(Number.isFinite) || Math.hypot(_gw.px - a[0], (_gw.py - a[1]) * .8) > GMH.near + 4) return; const items = {};
  for (const q of L.slice(1, 1 + GMH.kinds)) { const m = /^([a-z0-9-]{1,24}),(\d{1,2})$/.exec(q); if (m && gardenPlant(m[1]) && +m[2] > 0) items['crop:' + m[1]] = +m[2]; } if (!Object.keys(items).length || !gardenEnsure()) return;
  _gdLed('hm', { i: items, x: 1, n: 1 }); _gdSave(); gardenTickSoon(); for (const [k, n] of Object.entries(items)) _gmh.got[k] = (_gmh.got[k] || 0) + n; clearTimeout(_gmh.gotT);
  _gmh.gotT = setTimeout(() => { const w = gcoWords(Object.entries(_gmh.got)); _gmh.got = {}; if (w) gardenToast(`Picked together: ${w} for you as well.`, { icon: 'shopping-basket' }); }, 1500);
});
