/* ============================================================
   THE SMALL DAYS, TOGETHER (team SYNC-SCENE, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 31). The harvest supper, the midsummer fire, lantern night
   and Wassail stand where the garden's own page has found room for them (gardenFestAt, 94-garden-wonder-p3folk-1fest.js); a friend's page does not look for
   itself, it is told: {o:'days', t: {p: [[kind, x, y, nx, ny, reach, what, bx, by]], c: [[plant, how many]] (what the garden grew, for the table), j: Pip has jumped}}.
   Then both have the same table, fire, basket and tree, may sit down, warm their hands, float a lantern and sing.
     tahDays()        is a visitor's page told of them?     tahDayAt(kind)   its place there: an object, null (none), undefined (not told yet)
   Saved: nothing here.
   ============================================================ */
const TAH_DAYS = Object.freeze(['feast', 'fire', 'lanterns', 'wassail']), TAH_DAY_OF = Object.freeze({ supper: 'feast', midfire: 'fire', lanterns: 'lanterns', wassail: 'wassail' });
const _tahd = { M: null, crop: [], sig: '', at: 0, j: 0 };
function tahDays() { return _tah.role === 'guest' && _tah.on; }
function tahDayAt(kind) { return _tahd.M ? _tahd.M.get(kind) || null : undefined; }
/** (the garden's page) What stands today and where: told when it changes, and to whoever comes in. */
function _tahDaysTell(again) {
  if (_tah.role !== 'own' || !_tah.peers.size || typeof gardenFestAt !== 'function') { _tahd.sig = ''; return; } const now = performance.now(); if (again) _tahd.sig = ''; else if (now - _tahd.at < 1200) return; _tahd.at = now;
  const m = _p3M(); if (!m || m.visit) return; const p = [], n = (v, k, a, b) => Math.max(a, Math.min(b, Math.round((Number(v) || 0) * k)));
  for (const id in TAH_DAY_OF) { if (!_p3fDayOn(id, m)) continue; const k = TAH_DAY_OF[id], a = gardenFestAt(k, m); if (a === undefined) return; if (a) p.push([TAH_DAYS.indexOf(k), n(a.x, 100, 0, 100000), n(a.y, 100, 0, 100000), n(a.nx, 100, -100, 100), n(a.ny, 100, -100, 100), n(a.reach, 10, 0, 200), a.thing ? 1 : a.own ? 2 : 0, n(a.bx, 100, 0, 100000), n(a.by, 100, 0, 100000)]); }
  const c = p.some(q => q[0] === 0) ? _wdHarvestTop(gardenModel()).map(g => [g.id, Math.min(99999, g.n)]).filter(q => /^[a-z0-9-]{1,40}$/.test(q[0])) : [], t = JSON.stringify({ p, c, j: _p3f.jumpDay === m.today ? 1 : 0 }); if (t === _tahd.sig) return; _tahd.sig = t; _tahSay({ o: 'days', t });
}
/** (a visitor's page) What was drawn from an older word goes; the small days' own tick puts up what is new. */
function _tahDaysIn(v) {
  if (_tah.role !== 'guest') return; const M = new Map(); for (const [k, x, y, nx, ny, reach, what, bx, by] of v.p) M.set(TAH_DAYS[k], Object.assign({ x: x / 100, y: y / 100, w: 3.5 }, nx || ny ? { nx: nx / 100, ny: ny / 100, reach: reach / 10, bx: bx / 100, by: by / 100 } : {}, what === 1 ? { thing: 1 } : what === 2 ? { own: 1 } : {}));
  const same = _tahd.M && JSON.stringify([..._tahd.M]) === JSON.stringify([...M]) && JSON.stringify(_tahd.crop) === JSON.stringify(v.c); _tahd.crop = v.c; const first = !_tahd.M; _tahd.M = M; if (!same) { _tahDaysDown(); try { p3SolidsChanged(); } catch (e) { /* the feet know next time */ } }
  if (v.j && !_tahd.j && !first) { const a = M.get('fire'); if (a && Math.hypot(a.x - _gw.px, a.y - _gw.py) < 14) p3Ambient(P3_FEST_JUMP, 6000); } _tahd.j = v.j;
}
function _tahDaysDown() { for (const r of WD_DAYS) if (TAH_DAY_OF[r.id] && _wdy.up.has(r.id)) { const S = _wdy.up.get(r.id); if (r.run.down) r.run.down(); if (S && S.remove) S.remove(); _wdy.up.delete(r.id); } for (const S of _p3f.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3f.S.clear(); _p3f.queue = []; }
function _tahDaysTick() { if (_tah.role === 'own') _tahDaysTell(); else if (_tahd.M && _tah.role !== 'guest') { _tahd.M = null; _tahd.crop = []; _tahd.j = 0; _tahDaysDown(); } }
