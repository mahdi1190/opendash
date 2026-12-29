/* ============================================================
   THE PEOPLE OF THE CITY, 6: THINGS THAT DO SOMETHING in their rooms. cityGadget(id, row): what a press on it does; how it looks and moves is
   the row of the same id in src/vale3d/67b-city-6gadget.js.
     row = { does: 'Ring the bell' or (n, c) => words, press(n, c) -> the next state (a whole number 0 to 999; undefined: as it was), say: [lines] or (n, c) => a line,
             ttl: seconds until it is as it was, sound(n, c), frame(n, s, c, dt) while you are there }
     c   = { R, S, P, q (its place), id, say(text), who (whoever is up and here, or null), voice(text) (they say it), rand(k) }
   The state is one world's (coSet, 94-garden-live-8co.js): a friend in the room sees the same. Nothing here is saved and nothing pays coins.
   ============================================================ */
const CITY_GADGETS = {};
function cityGadget(id, row) { CITY_GADGETS[id] = row; }
const _cgKey = (R, q) => 'gz.' + gardenHash(R.id).toString(36) + '.' + q.key;
function _cgState(R, q) { const r = coGet(_cgKey(R, q)); return r ? { n: r.n, s: Math.max(0, (_gdNow() - r.at) / 1000) } : { n: 0, s: 999 }; }
function _cgCtx(R, S, q) { const f = (S.folk || []).find(o => o.act !== 'sleep') || null; return { R, S, P: S.P, q, id: q.id, who: f, say: (t) => _grmSay(t, 7000), voice: (t) => { if (!f) return false; const r = cityResident(f.id); cityVoice(f.id, t); _grmSay(cityFirst(r) + ': “' + t + '”', 7000); return true; }, rand: (k) => coRand('gz|' + R.id + q.key + '|' + k, _gdToday()) }; }
const _cgOf = (S, id) => S && S.P && (S.P.gadgets || []).find(q => 'gadget:' + q.key === String(id)) || null;
function _cgPress(R, S, id) {
  const q = _cgOf(S, id), g = q && CITY_GADGETS[q.id]; if (!g) return; const c = _cgCtx(R, S, q), n = _cgState(R, q).n; let m; try { m = g.press ? g.press(n, c) : n + 1; } catch (e) { console.error('[gadget] ' + q.id, e); return; }
  if (Number.isFinite(m)) coSet(_cgKey(R, q), Math.max(0, Math.min(999, Math.round(m))), g.ttl ? { ttl: g.ttl } : { ttl: 3600 }); const now = Number.isFinite(m) ? m : n; if (g.sound) try { g.sound(now, c); } catch (e) { /* only a sound */ }
  const L = typeof g.say === 'function' ? g.say(now, c) : g.say && g.say.length ? g.say[gardenHash(R.id + q.key + now) % g.say.length] : ''; if (L) c.say(L); _grmPaint();
}
coOn('gz', { ok: (k, q) => q.o === 'set' && q.n >= 0 && q.n <= 999 && /^[a-z0-9]{1,8}\.g[0-9]$/.test(k), on: () => { if (_grm.on && _grm.R && _grm.R.city) _grmPaint(); } });
/* eslint-disable no-func-assign */
Promise.resolve().then(function cityGadgets() {
  if (typeof CITY_PLAY === 'undefined') return; const P0 = CITY_PLAY, begin0 = P0.begin, spots0 = P0.spots, act0 = P0.act, frame0 = P0.frame;
  P0.begin = function (R, S) { begin0.call(this, R, S); const live = S.city3 && S.city3(); if (live) live.gadgets = (key) => { const q = (S.P && S.P.gadgets || []).find(o => o.key === key); return q ? _cgState(R, q) : null; }; };
  P0.spots = function (R, S) {
    const out = spots0.call(this, R, S), C3 = window.Vale3D && Vale3D.rooms3; if (S.use || !S.P || !C3) return out;
    for (const q of S.P.gadgets || []) { const g = CITY_GADGETS[q.id], row = C3.GADGETS[q.id]; if (!g || !row) continue; const p = C3.toPx(S.P, q.x, q.z + (row.at === 'floor' ? row.size[1] / 2 + .2 : .8)), n = _cgState(R, q).n; out.push({ id: 'gadget:' + q.key, x: p.x, y: Math.max(p.y, 425), w: 64, h: 110, tip: typeof g.does === 'function' ? g.does(n, _cgCtx(R, S, q)) : g.does || 'Try it', art: '' }); }
    return out;
  };
  P0.act = function (R, S, id) { if (String(id).startsWith('gadget:')) { if (S.use) _ctuEnd(R, S); return _cgPress(R, S, id); } return act0.call(this, R, S, id); };
  P0.frame = function (R, S, dt) { frame0.call(this, R, S, dt); for (const q of S.P && S.P.gadgets || []) { const g = CITY_GADGETS[q.id]; if (g && g.frame) { const s = _cgState(R, q); try { g.frame(s.n, s.s, _cgCtx(R, S, q), dt); } catch (e) { if (!g.bad) { g.bad = 1; console.error('[gadget] ' + q.id, e); } } } } };
});
