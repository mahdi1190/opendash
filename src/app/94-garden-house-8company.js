/* ============================================================
   COMPANY IN THE HOUSE, the same for everybody in it (team SYNC-SCENE; docs/dev/GARDEN_TOGETHER.md section 35).
   Villagers who come to see a new room (94-garden-house-5warm.js) or for tea (94-garden-wonder-p3folk-6round.js) were each page's own affair: a
   friend saw them at another moment, or not at all. Now the garden's own page decides, and says in the shared world who is in which room and since when:
     'hc.<room>'  v "tea,<who>,<since>" or "warm,<who>:<who>,<since>"      'hc.bunt'  v <whose birthday bunting is up today>
   A visit is a little play that goes by its own time alone, so a friend's page plays the same one from the same beginning, and whoever comes in halfway is
   taken to where it has got to. No row: they have gone. A visitor cannot say who comes.
   ============================================================ */
const _hcq = { done: '', key: '', at: 0 };
coOn('hc', { ok: () => false });
const _hcLed = () => _ow.role === 'guest' && _ow.ready;
/** (the garden's own page) Who is in, and since when. */
function _hcSay() {
  const S = _hsInside() && !gpVisiting() ? _grm.S : null, T = S && S.p3, W = S && S.warm, on = T ? 'tea,' + T.id : W ? 'warm,' + W.callers.map(c => c.id).join(':') : '', room = on ? String(S.slot) : '', key = room + '|' + on;
  if (!on) _hcq.key = ''; else if (_hcq.key !== key) { _hcq.key = key; coSet('hc.' + room, 1, { v: on + ',' + Math.round((gardenSeconds() - (T ? T.all : W.all) || 0) * 10).toString(36), ttl: 150 }); }
  const m = typeof _p3 !== 'undefined' && _p3.m, id = m && !m.visit ? _p3bToday(m) : '', up = id && _p3W()['p3bu.' + id + '.' + _p3bYear(m)] ? id : ''; if (up) coSet('hc.bunt', 1, { v: up });
  for (const [k] of coAll('hc')) if (k === 'bunt' ? !up : k !== room) coDel('hc.' + k);
}
/** (a friend's page) The same, from the row of the room you are in. */
function _hcHear() {
  const b = coGet('hc.bunt'), up = b ? b.v : ''; if (typeof _p3b !== 'undefined' && (_p3b.bunt || '') !== up && _p3.m) { _p3b.bunt = up; _p3bSprites(_p3.m); }
  const R = _grm.R, S = _hsInside() && _hsNative() ? _grm.S : null; if (!S) return; const r = coGet('hc.' + S.slot), q = r && /^(tea|warm),([a-z0-9:-]{1,60}),([a-z0-9]{1,9})$/.exec(r.v), T = S.p3, W = S.warm;
  if (!q) { if (T && T.V && T.step !== 'out') { T.step = 'sit'; T.t = 99; T.said = T.picture = 1; } else if (T && !T.V) S.p3 = null; if (W && W.led) _hsWarmEnd(S); return; }
  if (T || W || _hcq.done === S.slot + r.v) return; const past = Math.max(0, Math.min(90, gardenSeconds() - parseInt(q[3], 36) / 10)); _hcq.done = S.slot + r.v;
  if (q[1] === 'tea') { if (P3_CALLERS.includes(q[2])) _p3rTeaStart(R, S, q[2], true); }
  else { const callers = q[2].split(':').map(id => HOUSE_CALLERS.find(c => c.id === id)).filter(Boolean).slice(0, 4); if (callers.length) S.warm = { due: { slot: S.slot, seed: 0, mine: false }, callers, t: 0, all: 0, step: 'knock', who: [], said: 0, stars: 0, R, led: true }; }
  for (let t = 0; t < past && (S.p3 || S.warm); t += .05) { if (S.p3) _p3rTeaFrame(R, S, .05); else _hsWarmFrame(R, S, .05); }   // (to where it has got to)
}
if (typeof document !== 'undefined') setInterval(() => {
  try { if (_hcLed()) _hcHear(); else if (_ow.role === 'host') _hcSay(); else _hcq.key = ''; } catch (e) { if (!_hcq.err) { _hcq.err = 1; console.error('[house company]', e); } }
}, 700);
