/* ============================================================
   HIDDEN ROOMS, TOGETHER (team SYNC-WORLD, 4.1; docs/dev/GARDEN_TOGETHER.md section 30). With a friend a room is ONE room, the host's: its marks (how far the
   book has got, how tall the thing has grown, whether today's gift is gone, what stands in it) are the host's own, 'rm.<room>.<mark>' in coWorld,
   and the game in it is one game, 'ra.<room>' (the state after each move, so a friend who comes in later finds it as it stands).
   Whoever does it, both are paid, both have found the room, and both books are as far along as the further of the two. Nobody's own room ever goes back.
   ============================================================ */
const _grmBoth = { acted: 0, pack: '', sent: '' };
/** Is this room yours to change: your own, or a friend's who is there with you? */
function _grmOurs() { return !gpVisiting() || (coLinked() && _ow.ready); }
const _grmRoomRow = (id) => GRM_ROOMS.find(r => r.id === id) || null;
const _grmVal = (r) => r.n === 1 ? Number(r.v) || 0 : r.v;
function _grmBothGet(R, k, d) {
  if (!gpVisiting()) return gpGet('rm.' + R.id + '.' + k, d);
  const r = _grmOurs() ? coGet('rm.' + R.id + '.' + k) : null; return r ? _grmVal(r) : d;
}
function _grmBothSet(R, k, v) {
  const away = gpVisiting(); if (!away) gpSet('rm.' + R.id + '.' + k, v); if (!coLinked() || away && !_ow.ready) return;
  coSet('rm.' + R.id + '.' + k, typeof v === 'number' ? 1 : 0, { v: String(v) }); if (away) _grmBothKeep(R, k, v);
}
/** What a guest takes home from a friend's room: that they found it, and how far it got. */
function _grmBothKeep(R, k, v) {
  const own = (q) => gpGet('rm.' + R.id + '.' + q), put = (q, x) => gpSet('rm.' + R.id + '.' + q, x);
  if (k === 'f' && !own('f')) put('f', _gdToday()); else if (k === 'n' && Number(v) > (Number(own('n')) || 0)) put('n', Number(v)); else if (k === 'p') put('p', _gdToday()); else if (k === 'k' && v && !own('k')) { put('k', v); put('kd', _gdToday()); }
}
const _GRM_MARK = /^(?:p|n|f|v|c|k|kd|fu\.[A-Za-z0-9_-]{1,24})$/;
function _grmMarkOk(t, r) {
  const i = t.indexOf('.'), R = i > 0 ? _grmRoomRow(t.slice(0, i)) : null, k = t.slice(i + 1); if (!R || !_GRM_MARK.test(k)) return null; const v = String(r.v || '');
  if (k === 'n' || k === 'c') return r.n === 1 && /^\d{1,5}$/.test(v) ? { R, k } : null; if (r.n) return null;
  if (k === 'p' || k === 'f' || k === 'v' || k === 'kd') return /^\d{4}-\d\d-\d\d$/.test(v) ? { R, k } : null;
  if (k === 'k') return v === '' || /^crop:[a-z0-9-]{1,32}$/.test(v) ? { R, k } : null;
  if (!R.furnish) return null; if (v === '' || v === '-') return { R, k }; const a = v.split('|'); return a.length === 3 && gardenDecor(a[0]) && /^\d{1,3}$/.test(a[1]) && /^\d{1,3}$/.test(a[2]) ? { R, k } : null;
}
coWorld('rm', {
  list: () => { const out = []; for (const [k, v] of Object.entries(_gdG().seen)) if (k.startsWith('pl.rm.') && v !== '' && v != null) { const t = k.slice(6); if (_grmMarkOk(t, { n: typeof v === 'number' ? 1 : 0, v: String(v) })) out.push([t, typeof v === 'number' ? 1 : 0, String(v)]); } return out; },
  ok: (t, q) => {
    const m = _grmMarkOk(t, q); if (q.o !== 'set' || !m) return false; const was = gpGet('rm.' + t);
    if (m.k === 'n') return Number(q.v) <= (Number(was) || 0) + 1; if (m.k === 'p' || m.k === 'v') return q.v === gardenDay(); if (m.k.startsWith('fu.') && q.v && q.v !== '-') return !was && _grmFurnOwn(m.R).length < GRM_FURN.slots; return true;
  },
  give: (t, r) => {   // (your friend did it, and you were not even looking: it is yours as well)
    const m = _grmMarkOk(t, r); if (!m) return; const { R, k } = m, away = gpVisiting(), was = gpGet('rm.' + t), v = _grmVal(r);
    if (k.startsWith('fu.')) {
      if (away) return; const a = String(was || '').split('|'); if (!r.v && a.length === 3 && gardenDecor(a[0])) _gdLed('pl', { i: { ['decor:' + a[0]]: 1 }, n: 1, w: 'room' });
      gpSet('rm.' + t, r.v === '-' ? '' : r.v); try { _gdEmit('landshow', {}); } catch (e) { /* the next snapshot */ } return;
    }
    const first = k === 'f' && !was, paid = k === 'p' && was === _gdToday(); if (away) _grmBothKeep(R, k, v); else gpSet('rm.' + t, v);
    if (first) _grmOnce(R, 'found', GRM.firstFind);
    if (k === 'p' && !paid) { const n = Number(_grmG(R, 'n', 0)) || 0, G = Object.assign({}, R.pages && n > R.pages.length ? R.after || R.gift : R.gift); if (_grGive('room.' + R.id, G)) { const w = _grmGiftWords(G), A = _gll.actors.get(r.w); if (w) gpNote((A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend') + ' in ' + R.name.replace(/^In /, '').replace(/^The /, 'the ') + ': ' + w + ' for you too.'); try { gardenTickSoon(); } catch (e) { /* the next beat */ } } }
    if (k === 'n' && R.end && R.pages && _grmN0(v) === R.pages.length) _grmOnce(R, 'end', R.end.items); if (k === 'n' && R.end && R.goal && _grmN0(v) >= R.goal) _grmOnce(R, 'end', R.end.items);
  },
  on: (t, r, mine) => {
    if (mine || !_grm.on || !_grm.R || !t.startsWith(_grm.R.id + '.')) return; const S = _grm.S, k = t.slice(_grm.R.id.length + 1); if (!S) return;
    if (k === 'p' && r && r.v === gardenDay()) { S.won = true; S.open = true; if (S.on === true) S.on = false; } else if (k === 'n' && r) S.n = _grmVal(r); else if (k === 'k') S.k = r ? r.v : ''; else if (k === 'kd') S.d = r ? r.v : ''; _grmPaint(); if (k.startsWith('fu.')) _grmBagPaint();
  },
});
const _grmN0 = (v) => Number(v) || 0;

/* ---------- one game for everybody in the room ----------
   What each game is made of, as short numbers. w: write it down; r: read it (and only if it all fits). */
const _grmInts = (v, n, max) => { const a = String(v).split(',').map(Number); return a.length === n && a.every(x => Number.isInteger(x) && x >= 0 && x <= max) ? a : null; };
const GRM_BOTH = {
  tune: { w: (S) => S.i + ',' + (S.hk || 0), r: (R, S, v, first) => { const a = _grmInts(v, 2, 999); if (!a || a[0] > 4) return; S.i = a[0]; if (a[1] === (S.hk || 0)) return; S.hk = a[1]; const i = a[1] % 10, T = R.things[i]; if (first || !T) return; gpTone([T.f], { force: true, type: R.wave || 'triangle', len: R.len || .7, vol: .12 }); _grmTuneRest(S); S.hot = i; S.hotFor = .26; } },
  wicks: { w: (S) => S.l.map(Number).join(''), r: (R, S, v) => { if (/^[01]{5}$/.test(v)) S.l = [...v].map(x => x === '1'); } },
  mirrors: { w: (S) => S.a.join(','), r: (R, S, v) => { const a = _grmInts(v, 3, 2); if (a) S.a = a; } },
  catchIt: { w: (S) => S.hits + ',' + Math.round(S.goal * 100) + ',' + Math.round((S.a0 || 0) * 100) + ',' + (S.t0 || 0), r: (R, S, v) => { const a = _grmInts(v, 4, 9999); if (a) { S.hits = Math.min(3, a[0]); S.goal = a[1] / 100; S.a0 = a[2] / 100; S.t0 = a[3]; S.a = _grmTurned(S); } } },
  pairs: { w: (S) => [...S.got].join('') + '.' + S.up.join(''), r: (R, S, v) => { const m = /^([0-7]{0,8})\.([0-7]{0,2})$/.exec(v); if (m) { S.got = new Set([...m[1]].map(Number)); S.up = [...m[2]].map(Number); S.wait = S.up.length > 1; if (S.wait) setTimeout(() => { if (_grm.S === S) { S.up = []; S.wait = false; _grmPaint(); } }, 1100); } } },
  mapBook: { w: (S) => Number(!!S.open) + '.' + S.ord.join('') + '.' + (S.sel == null ? '' : S.sel), r: (R, S, v) => { const m = /^([01])\.([0-8]{9})\.([0-8]?)$/.exec(v); if (m && new Set(m[2]).size === 9) { S.open = S.open || m[1] === '1'; S.ord = [...m[2]].map(Number); S.sel = m[3] === '' ? null : Number(m[3]); } } },
  knockBook: { w: (S) => Number(!!S.open) + ',' + Math.min(5, (S.tap || []).length) + ',' + (S.ls || 0), r: (R, S, v, first) => {   // (a knock counts, whoever knocks: the next may be yours)
    const a = _grmInts(v, 3, 99); if (!a) return; if (a[0] === 1) S.open = true; if (!S.tap) return; const now = performance.now() / 1000, more = a[1] > S.tap.length; if (a[1] < S.tap.length) S.tap = [];
    while (S.tap.length < Math.min(5, a[1])) { S.tap.push(now); S.lastAt = now; } if (more && !first) gpTone([220], { force: true, len: .09, vol: .14, type: 'square' }); if (a[2] !== (S.ls || 0)) { S.ls = a[2]; if (!first && !S.open) _grmKnock.play(S); }
  } },
  mossGrow: { w: (S) => Number(!!S.open) + ',' + Number(!!S.on) + ',' + (S.hits || 0) + ',' + (S.t0 || 0), r: (R, S, v) => { const a = _grmInts(v, 4, 9999); if (a) { S.open = S.open || a[0] === 1; if (a[1] && (!S.on || a[2] > (S.hits || 0))) { S.on = true; S.hits = Math.min(5, a[2]); S.cur = -1; S.t0 = a[3]; } } } },
  pourGive: { w: (S) => S.fill ? Number(!!S.open) + ',' + S.i + ',' + S.fill.map(f => Math.round(f * 100)).join(',') : '1,3,80,80,80', r: (R, S, v) => { const a = _grmInts(v, 5, 102); if (a && S.fill && !S.pouring) { S.open = S.open || a[0] === 1; S.i = Math.min(3, a[1]); S.fill = a.slice(2).map(x => x / 100); } } },
  iceKeep: { w: (S) => S.L ? Number(!!S.open) + ',' + S.x + ',' + S.y : '1,0,0', r: (R, S, v) => { const a = _grmInts(v, 3, 5); if (a && S.L && a[2] < 4) { S.open = S.open || a[0] === 1; if (S.x !== a[1] || S.y !== a[2]) { S.x = a[1]; S.y = a[2]; if (!S.open) S.moving = true; } } } },
  fork: { w: (S) => S.left + '.' + [...S.dug].map(([k, d]) => k.toString(36) + d).join(''), r: (R, S, v) => { const m = /^(\d{1,2})\.((?:[0-9a-e][1239])*)$/.exec(v); if (m) { S.left = Math.min(R.forks, Number(m[1])); S.dug = new Map((m[2].match(/../g) || []).map(q => [parseInt(q[0], 36), Number(q[1])])); } } },
  stoke: { w: (S) => Math.round(S.h * 100) + ',' + Math.round(S.m * 100), r: (R, S, v) => { const a = _grmInts(v, 2, 120); if (a) { if (a[0] / 100 > S.h + .08) S.pump = 1; S.h = a[0] / 100; S.m = Math.min(.99, a[1] / 100); } } },
  /* one lamp: who took it last has it (k counts the takings), and the others see where it shines */
  beam: { w: (S) => [Math.round(S.ox), S.vx > 0 ? 1 : 0, Math.round(Math.min(1, S.m) * 100), S.on ? 1 : 0, Math.round(S.bx), S.k || 0].join(), r: (R, S, v) => {
    const a = _grmInts(v, 6, 960); if (!a || S.hold && (a[5] - S.k + 900) % 900 > 450) return; if (S.hold && a[5] === S.k) return;
    S.ox = Math.max(90, Math.min(870, a[0])); S.vx = a[1] ? 26 : -26; S.m = Math.min(.99, a[2] / 100); S.hold = false; S.on = !!a[3] && !S.won; S.k = a[5] % 900; S.far = Math.max(60, Math.min(900, a[4])); S.heard = performance.now(); if (!S.on) S.bx = S.far;
  } },
};
function _grmBothPack() { const R = _grm.R, S = _grm.S, B = R && GRM_BOTH[R.play]; if (!B || !S) return null; try { return String(B.w(S)); } catch (e) { return null; } }
/** You did something in the room: a friend's room is so at once. */
function _grmDid() { _grmBoth.acted = performance.now(); _grmBothSay(); }
function _grmBothSay() {
  if (!_grm.on || !coLinked() || !_grmOurs()) return; const v = _grmBothPack(); if (v == null || v === _grmBoth.sent) return; _grmBoth.sent = v; coSet('ra.' + _grm.R.id, 0, { v, ttl: 7200 });
}
/** You come in: it is as it stands. */
function _grmBothIn() { const r = coLinked() && _grm.R && coGet('ra.' + _grm.R.id); _grmBoth.sent = ''; _grmBoth.acted = 0; if (r && !_grm.S.won) _grmBothTake(r.v, true); }
/** A friend comes in while you are at it: they see it as it stands, also what you did before they were in the garden at all. */
function _grmBothHere() { _grmBoth.sent = ''; _grmBothSay(); }
/** (when it is won too: the last move of all is the one that shows it done) */
function _grmBothTake(v, first) { const R = _grm.R, S = _grm.S, B = R && GRM_BOTH[R.play]; if (!B || !S) return; _grmBoth.sent = String(v); try { B.r(R, S, v, first); } catch (e) { console.error('[garden rooms]', e); } }
coOn('ra', { ok: (t, q) => { const R = gardenRoomRowOf(t); return !!R && !!GRM_BOTH[R.play] && q.o === 'set'; }, on: (t, r, mine) => { if (mine || !r || !_grm.on || !_grm.R || _grm.R.id !== t) return; _grmBothTake(r.v); _grmPaint(); } });
/** A bug in the room was startled by a friend: it goes where theirs goes. */
coOn('rb', { ok: (t, q) => q.o === 'set' && /^\d{1,3},\d{1,3}$/.test(q.v || ''), on: (t, r, mine) => { const b = !mine && r && _grm.on && _grm.S && (_grm.S.bugs || []).find(x => coFindKey(x.key) === t); if (b) { const a = r.v.split(','); _grbFlee(b, { x: Number(a[0]), y: Number(a[1]) }, true); } } });
/** What stands in a friend's room, piece by piece as it is set out. */
function _grmBothFurn(R) {
  const out = [], pre = R.id + '.fu.'; for (const [t, r] of coAll('rm')) { if (!t.startsWith(pre) || !r.v || r.v === '-') continue; const a = r.v.split('|'); if (a.length === 3 && gardenDecor(a[0])) out.push({ k: t.slice(pre.length), d: a[0], x: Number(a[1]) || 0, y: Number(a[2]) || 0 }); }
  out.sort((a, b) => a.k < b.k ? -1 : 1); return out.map((f, i) => Object.assign(f, { i }));
}
// a kettle on the boil or a lamp held on a boat changes by itself: whoever had their hand on it last says how it stands, four times a second
/** A friend who is in this very room but whom you cannot see (a word was lost at the door): say again that you are here, and they answer with where they stand. */
function _grmBothMissing() {
  if (!_grm.on || !_grm.R || !_grm.me || !coLinked()) { _grmBoth.missed = 0; return; }
  if (![..._gll.actors.values()].some(A => A.rm === _grm.R.id && !_grm.m.has(A.w))) { _grmBoth.missed = 0; return; }
  if ((_grmBoth.missed = (_grmBoth.missed || 0) + 1) <= 5) _grmSend(_grm.me.x, _grm.me.y, 'in');
}
if (typeof document !== 'undefined') setInterval(_grmBothMissing, 2500);
if (typeof document !== 'undefined') setInterval(() => { if (_grm.on && coLinked() && performance.now() - _grmBoth.acted < 8000) _grmBothSay(); }, 250);
