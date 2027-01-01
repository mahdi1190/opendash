/* ============================================================
   TALK, the turns (team PEOPLE, Fleetwater 4.1). One talk, one or two of you in it, the same on both screens.
     tkOpen(id, o)   start, or come into, the talk with this person -> true when they have something to say here (o: as for cityTalk)
     tkAnswer(n)     you give answer n of those shown      tkLeave()   you go
     tkHas(id)       have they something new for you?      tkSaid(key, flag)   minutes since they remembered it, or -1
   WHO LEADS: whoever opened it. Their page works out what holds (the weather, the bag, who is near) and says only where the talk stands; the words are
   the same file on both pages. Row tk.<id>: n the step, v 'talk|place|answers|lines|answer.by|one.two|word'. The other one answers with row
   tk.<id>.a: n the step, v 'by.answer'. The first answer counts. If the leader goes, the other leads on. Walk up (4 steps) and you are in it.
   WHAT STAYS: a flag is a row of the garden's own memory ('cz.~<key>.<flag>' = the minute it was so), shared and carried home as every 'cz' row is.
   What comes of it (coins, a thing) is paid on each page, once. Nobody in it: it is over.
   ============================================================ */
const TKR = Object.freeze({ near: 4, hear: 9, day: 3, ttl: 75, hey: 9, heyAgain: 8 * 60000 });
const _tk = { S: null, hey: new Map(), heyT: 0, paid: new Set(), wordAt: new Map() };
const _tkMin = () => Math.floor(_gdNow() / 60000), _tkMe = () => (typeof _wtMe === 'function' ? _wtMe() : 0);
const _tkTalks = (W) => W.T || (W.T = tkRead(W.text)), _tkOf = (key) => { for (const W of TK_WHO.values()) if (W.key === key) return W; return null; };
function tkSaid(key, flag) { const v = gpGet('cz.~' + key + '.' + flag, 0); return v ? Math.max(0, _tkMin() - v) : -1; }
function _tkSet(key, flag) { const dot = flag.indexOf('.'); if (dot > 0) { key = flag.slice(0, dot); flag = flag.slice(dot + 1); } if (tkSaid(key, flag) < 0) gpSet('cz.~' + key + '.' + flag, _tkMin()); }
/** The friend who stands with you (their slot), or -1. */
function _tkPal(S) { if (typeof _gll === 'undefined' || !_gll.actors || !coLinked()) return -1; const me = _tkMe(), at = S && S.at; for (const [w, A] of _gll.actors) { if (w === me || A.me || A.away || !_tkTogether(A)) continue; if (_tkIn() || _tkFar(A.x, A.y, at) <= TKR.near + 1.5) return w; } return -1; }
const _tkIn = () => (typeof _grm !== 'undefined' && _grm.on ? _grm.id || (_grm.R && _grm.R.id) || 'in' : '');
const _tkTogether = (A) => { const r = _tkIn(); return r ? !!A.rm : !A.rm; };
const _tkFar = (x, y, at) => Math.hypot(x - (at ? at.x : _gw.px), (y - (at ? at.y : _gw.py)) * .8);
/** Is this so, now? */
function _tkHolds(c, W, X) {
  if (c[0] === '!') return !_tkHolds(c.slice(1), W, X); if (TK_NOW.includes(c)) return !!X[c]; const near = /^near:([a-z]+)$/.exec(c); if (near) return X.near(TK_NEAR[near[1]]);
  const m = /^(?:([a-z]+)\.)?([A-Za-z0-9]+)(?::(\d+))?$/.exec(c); if (!m) return false; const t = tkSaid(m[1] || W.key, m[2]); return t >= 0 && t >= (Number(m[3]) || 0);
}
const _tkAll = (L, W, X) => L.every(c => _tkHolds(c, W, X));
/** What is so just now, on the page that leads. */
function _tkNow(S) {
  const C = cityClock(), h = C.s / 3600, pal = _tkPal(S), bag = gardenWallet().items || {}, fish = Object.keys(bag).find(k => k.startsWith('fish:') && bag[k] > 0) || ''; let pet = '', hat = ''; try { const p = petPayload(); pet = p && p.species && p.walks !== false ? p.species : ''; } catch (e) { /* no pet */ } try { hat = state.profile.avatar.hat || ''; } catch (e) { /* none */ }
  const won = Object.keys(_gdG().led).some(k => k.startsWith('gw.') && (_gdG().led[k] || {}).d === _gdToday()), row = cityResident(S.id), use = typeof cityWhere === 'function' && cityWhere(S.id);
  return { pal, friend: pal >= 0, alone: pal < 0, bar: !!_tkIn() && !!(S.o && S.o.shop || use && use.act !== 'sleep' && /tavern/.test(String(use.room || '') + (row && row.home && row.home.use || ''))) || !!_tkIn(), out: !_tkIn(), rain: !!C.wet, snow: !!C.snow, late: h >= 23 || h < 5, evening: h >= 17 && h < 23, morning: h >= 5 && h < 11, fish: !!fish, pet: !!pet, hat: !!hat && hat !== 'none', won, away: !!S.gone,
    near: (id) => typeof tkHead === 'function' && id !== S.id && !!tkHead(id), word: { fish: fish, pet } };
}
/** The first of their talks that is new and fits, or null. Three stories a day from one person; an answer to something you did is never held back. */
function _tkPick(W, S, X) {
  const L = _tkTalks(W), told = L.filter(T => { const a = tkSaid(W.key, T.id); return a >= 0 && a < 16 * 60 && !T.cond.some(c => c.includes('.') || TK_NOW.includes(c)); }).length;
  for (const T of L) { if (tkSaid(W.key, T.id) >= 0 || !_tkAll(T.cond, W, X)) continue; if (told >= TKR.day && !T.cond.some(c => /^[a-z]+\.[A-Za-z]/.test(c) || TK_NOW.includes(c))) continue; return T; } return null;
}
function tkHas(id) { const W = TK_WHO.get(id); if (!W || typeof cityClock !== 'function') return false; const S = { id }; return !!_tkPick(W, S, _tkNow(S)); }

/* ---------- opening it ---------- */
function _tkRow(id) { const r = coLinked() ? coGet('tk.' + id) : null; return r && r.v ? r : null; }
function tkOpen(id, o) {
  const W = TK_WHO.get(id); if (!W || o && (o.asleep || o.plain) || typeof tkShow !== 'function') return false; const S0 = _tk.S;
  if (S0 && S0.id === id) { if (!S0.full) { S0.full = true; S0.o = o || S0.o; tkStage(S0); } return true; } if (S0) tkLeave();
  const r = _tkRow(id); if (r) { const S = _tkFrom(id, r, o); if (S) { S.full = true; _tk.S = S; tkStage(S); _tkPlay(S); return true; } }
  const m = _ctyMem(id), S = { id, W, o: o || {}, at: o && o.at || { x: _gw.px, y: _gw.py }, step: 0, lead: _tkMe(), full: true, gone: m.f && _ctyDaysAgo(m.d) >= 5, A: {}, last: '' }, X = _tkNow(S), T = _tkPick(W, S, X), today = _gdToday();
  m.n++; if (!m.f) m.f = today; if (m.d !== today) { m.d = today; m.h = Math.min(99, m.h + CITY_RULES.points.talk); } _ctyKeep(id, m);
  if (!T) { tkPassing(id); return true; }
  S.T = T; _tk.S = S; tkStage(S); _tkGo(S, 'start', -1, -1); return true;
}
/** Nothing new: a word, and they go on with their day. */
function tkPassing(id) { const W = TK_WHO.get(id), n = _tk.wordAt.get(id) == null ? gardenHash(id + _gdToday()) : _tk.wordAt.get(id) + 1; _tk.wordAt.set(id, n); const i = ((n % W.word.length) + W.word.length) % W.word.length; if (coLinked()) coSet('tk.' + id + '.h', i + 1, { v: 'w' + (n % 997), ttl: 8 }); tkCall(id, W.word[i]); tkHands(id); if (_ctr.hold && _ctr.hold.id === id) _ctr.hold.until = performance.now() + 5200; }

/* ---------- where it stands ---------- */
const _tk36 = (L) => L.reduce((n, v, i) => n + (v ? 2 ** i : 0), 0).toString(36), _tkBit = (s, i) => Math.floor(parseInt(s || '0', 36) / 2 ** i) % 2 === 1;
/** (the page that leads) On to a place, by the answer `c` somebody (`w`) gave. */
function _tkGo(S, name, c, w) {
  const was = S.T.N.get(S.node); if (S.fx) S.fx = null; const fx = []; if (was && c >= 0 && was.ans[c] && !was.both) fx.push(was.ans[c].fx); for (const f of fx) for (const s of f.set) _tkSet(S.W.key, s);
  if (name === 'end' || !S.T.N.has(name)) { S.step++; S.node = 'end'; S.c = c; S.w = w; S.lm = S.om = '0'; _tkSet(S.W.key, S.T.id); _ctyPoints(S.id, 1); _tkTell(S); _tkPlay(S); return; }
  const N = S.T.N.get(name), X = _tkNow(S); S.step++; S.node = name; S.c = c; S.w = w; S.two = X.pal; S.A = {}; if (S.sub == null) { const has = (w) => [...S.T.N.values()].some(M => M.lines.concat(M.ans).some(q => q.text.includes(w))); S.sub = has('{fish}') ? X.word.fish : has('{pet}') ? X.word.pet : ''; }
  S.lm = _tk36(N.lines.map(q => _tkAll(q.cond, S.W, X) && (!q.who || X.near(q.who)) && !(q.to === 2 && X.pal < 0))); S.om = _tk36(N.ans.map(q => _tkAll(q.cond, S.W, X) && !(q.by === 2 && X.pal < 0)));
  if (N.fx) { for (const s of N.fx.set) _tkSet(S.W.key, s); if (N.fx.heart) _ctyPoints(S.id, 2 * N.fx.heart); } _tkTell(S); _tkPlay(S);
}
function _tkTell(S) { if (!coLinked() || S.lead !== _tkMe()) return; coSet('tk.' + S.id, S.step, { v: [S.T.id, S.node, S.om, S.lm, S.c + '.' + S.w, S.lead + '.' + (S.two == null ? -1 : S.two), S.sub || ''].join('|'), ttl: TKR.ttl }); S.toldAt = performance.now(); }
/** A row read: the same talk, as the leader has it. */
function _tkFrom(id, r, o) {
  const W = TK_WHO.get(id), p = String(r.v).split('|'); if (!W || p.length < 7) return null; const T = _tkTalks(W).find(q => q.id === p[0]); if (!T || p[1] !== 'end' && !T.N.has(p[1])) return null; const [c, w] = p[4].split('.').map(Number), [one, two] = p[5].split('.').map(Number); let at = null; try { const q = cityWhere(id); at = q && Number.isFinite(q.x) ? { x: q.x, y: q.y } : null; } catch (e) { at = null; }
  return { id, W, T, o: o || {}, at: o && o.at || at || { x: _gw.px, y: _gw.py }, step: r.n, node: p[1], om: p[2], lm: p[3], c, w, lead: one, two, sub: p[6], A: {}, full: false, last: '' };
}
/** What each of two answered, kept to the end of the place it led to: {a} and {b}. */
const _tkName = (w) => (typeof withName === 'function' && w !== _tkMe() ? withName(w) : tkMyName());
function tkMyName() { try { const A = _gll.actors.get(_tkMe()); const n = A && A.n ? String(A.n).trim().split(/\s+/)[0] : ''; if (n) return n; const m = typeof _fr !== 'undefined' && _fr.data && _fr.data.me && _fr.data.me.name; if (m) return String(m).trim().split(/\s+/)[0]; } catch (e) { /* alone */ } return 'you'; }   /* (the name your friend sees over your head: a villager calls you the same on both pages) */
function _tkText(S, t) { return t.replace(/\{(\w+)\}/g, (q, k) => k === 'one' ? _tkName(S.lead) : k === 'two' ? _tkName(S.two) : k === 'fish' ? _ctyName(S.sub).toLowerCase() : k === 'pet' ? String(S.sub).replace(/-/g, ' ') : k === 'a' ? S.ab && S.ab[0] || '' : k === 'b' ? S.ab && S.ab[1] || '' : q).replace(/^./, q => q.toUpperCase()); }
/** What a place is, for this page: the answer just given, the lines I hear, the answers I may give. */
function _tkView(S) {
  const N = S.node === 'end' ? null : S.T.N.get(S.node), me = _tkMe(), first = me === S.lead, L = []; if (!N) return { L, O: [] };
  N.lines.forEach((q, i) => { if (!_tkBit(S.lm, i)) return; const mine = !q.to || (q.to === 1) === first || S.two < 0; L.push({ who: q.who || S.id, act: q.act || (q.to ? 'lean' : ''), paper: q.paper && mine, low: !!q.to, text: mine ? _tkText(S, q.text) : '' }); });
  const O = []; N.ans.forEach((q, i) => { if (_tkBit(S.om, i) && !(q.by === 2 && first) && !(q.by === 1 && !first)) O.push({ i, tone: q.tone, text: _tkText(S, q.text) }); }); return { L, O, both: !!N.both, wait: !O.length && N.ans.length > 0 };
}
const _tkPayKey = (S, n) => 'tk.' + S.W.key + '.' + S.T.id + '.' + n;
/** What comes of it, for everybody in it, once. */
function _tkPay(S, f, n) {
  if (!f || !f.c && !Object.keys(f.i).length) return; const g = _gdG(), k = _tkPayKey(S, n); if (g.led[k] || g.seen['pl.gr.' + k]) return; g.led[k] = { d: _gdToday(), k: 'pl', c: f.c, x: 6, i: Object.assign({}, f.i), n: 1, w: 'talk' }; g.seen['pl.gr.' + k] = _gdToday(); _gdSave(); if (typeof gardenTickSoon === 'function') gardenTickSoon(); tkGot(S, f);
}
/** Show where it stands: what was answered, then what they say to that, then your answers. */
function _tkPlay(S) {
  if (S.step === S.shown) return; S.shown = S.step; const was = S.prev || null, me = _tkMe(), V = _tkView(S), L = []; if (was && S.c >= 0 && was.ans[S.c] && !was.both && was.ans[S.c].text[0] !== '(') /* (in brackets: something you do, not say) */ L.push({ me: S.w, text: _tkText(S, was.ans[S.c].text), tone: was.ans[S.c].tone });
  if (was && was.both && S.ab) { S.ab.forEach((t, i) => { const w = i ? S.two : S.lead; if (t && w >= 0) L.push({ me: w, text: t, at: i ? 'same' : '' }); }); } const N = S.node === 'end' ? null : S.T.N.get(S.node); S.prev = N;
  if (S.full && N && N.fx) _tkPay(S, N.fx, S.node); if (S.full && was && S.c >= 0 && was.ans[S.c]) _tkPay(S, was.ans[S.c].fx, 'a' + S.c);
  const at = S.step; tkShow(S, L.concat(V.L), V, () => { if (_tk.S !== S || S.step !== at) return; if (!N || S.over) { tkOver(S); return; } if (S.lead !== me) return; if (!N.ans.length) _tkGo(S, N.go || 'end', -1, -1); });
}

/* ---------- an answer ---------- */
function tkAnswer(i) {
  const S = _tk.S; if (!S || S.picked === S.step) return; const V = _tkView(S), q = V.O.find(a => a.i === i); if (!q) return; S.picked = S.step; const me = _tkMe(); if (!S.full) { S.full = true; tkStage(S); } tkPicked(S, i);
  if (S.lead === me) _tkTake(S, me, i); else coSet('tk.' + S.id + '.a', S.step, { v: me + '.' + i, ttl: 60 });
}
/** (the leader's page) Somebody answered. */
function _tkTake(S, w, i) {
  const N = S.T.N.get(S.node); if (!N || !N.ans[i] || !_tkBit(S.om, i)) return; if (!N.both) { _tkGo(S, N.ans[i].fx.go || N.go || 'end', i, w); return; }
  S.A[w] = i; S.askAt = S.askAt || performance.now(); const pal = _tkPal(S), two = S.two >= 0 && pal === S.two; if (two && S.A[S.two] == null) { tkWaits(S); return; } if (S.A[S.lead] == null) return; _tkBoth(S, N, two);
}
function _tkBoth(S, N, two) {
  const a = S.A[S.lead], b = two ? S.A[S.two] : -1, B = N.both, k = Math.floor(coRand('tk.' + S.id, S.T.id + S.step) * 3), go = N.king ? (a === k && b === k ? B.both : a === k ? B.one : b === k ? B.two : B.none) : b < 0 ? B['one' + (a + 1)] || B.one : B[String(a + 1) + (b + 1)] || (a === b ? B.same : B.diff);
  S.ab = [a == null ? '' : N.ans[a].text, b < 0 ? '' : N.ans[b].text]; for (const f of [a, b]) if (f >= 0 && N.ans[f]) for (const s of N.ans[f].fx.set) _tkSet(S.W.key, s); S.abc = (a == null ? -1 : a) + '.' + b; _tkGoBoth(S, go || B.one || B.diff || 'end', a, b);
}
/* (both answers travel in the field of one: 'c.w' is then '9<a+1><b+1>.-1') */
function _tkGoBoth(S, go, a, b) { S.askAt = 0; _tkGo(S, go, 900 + (a + 1) * 10 + (b + 1), -1); }
function _tkUnpack(S, was) { if (S.c < 900 || !was) return; const a = Math.floor((S.c - 900) / 10) - 1, b = (S.c - 900) % 10 - 1; S.ab = [a >= 0 && was.ans[a] ? was.ans[a].text : '', b >= 0 && was.ans[b] ? was.ans[b].text : '']; }

/* ---------- going, and the other one's page ---------- */
function tkOver(S) { if (_tk.S !== S) return; _tk.S = null; if (S.lead === _tkMe() && coLinked()) coDel('tk.' + S.id); tkUnstage(S); }
function tkLeave() {
  const S = _tk.S; if (!S) return; _tk.S = null; _tk.out = S.id + S.T.id; if (S.lead === _tkMe() && coLinked()) { const pal = S.node !== 'end' && S.T.N.get(S.node) ? _tkPal(S) : -1; if (pal >= 0 && S.step > 1) { S.step++; S.lead = pal; S.two = -1; S.c = S.w = -1; coSet('tk.' + S.id, S.step, { v: [S.T.id, S.node, S.om, S.lm, '-1.-1', pal + '.-1', S.sub || ''].join('|'), ttl: TKR.ttl }); } else coDel('tk.' + S.id); } tkUnstage(S);
}
coOn('tk', { ok: (k, q) => q.o === 'del' || TK_WHO.has(k.split('.')[0]), on(k, r, mine) {
  if (mine) return; const [id, what] = k.split('.'), W = TK_WHO.get(id), S = _tk.S; if (!W) return;
  if (what === 'h') { if (r && _tkEar(id)) { const t = r.v[0] === 'w' ? W.word[r.n - 1] : (_tkTalks(W)[r.n - 1] || {}).hey; if (t) tkCall(id, t); } return; }
  if (what === 'a') { if (r && S && S.id === id && S.lead === _tkMe() && r.n === S.step) { const [w, i] = r.v.split('.').map(Number); if (w === r.w || !r.w) _tkTake(S, w, i); } return; }
  if (!r) { if (S && S.id === id && S.lead !== _tkMe()) { if (S.node === 'end' || tkEnds(S)) return; _tk.S = null; tkUnstage(S); } return; }
  const q = _tkFrom(id, r, S && S.o); if (!q) return; if (S && S.id === id) { if (S.lead === _tkMe() && q.lead !== S.lead && !_tkYield(S, q)) return; if (q.step === S.step && q.node === S.node) { S.lead = q.lead; S.two = q.two; return; } const keep = { full: S.full, prev: S.prev, shown: S.shown, at: S.at, L: S.L, t: S.t, el: S.el, ab: S.ab, card: S.card, handed: q.c < 0 && q.node === S.node && q.lead === _tkMe() }; Object.assign(S, q, keep); if (S.handed) { S.shown = S.step; S.picked = 0; _tkTell(S); if (!S.T.N.get(S.node).ans.length) _tkGo(S, S.T.N.get(S.node).go || 'end', -1, -1); return; } _tkUnpack(S, S.prev); _tkPlay(S); return; }
  if (!S && _tkEar(id)) { _tk.S = q; _tkPlay(q); _tkJoins(q); }
} });
/** Two opened the same talk in the same moment: the host's stands. */
const _tkYield = (S, q) => q.lead === 0 || S.lead !== 0;
/** Am I close enough to hear them? */
function _tkEar(id) { const S = _tk.S; if (S && S.full && S.id === id && !_tkIn()) return _tkFar(S.at.x, S.at.y) < TKR.hear;   /* (they stand still for you, whatever their day says) */ const q = typeof _ctl !== 'undefined' && _ctl.shown.get(id) || cityWhere(id); if (!q) return false; const here = _tkIn(); if (here) return typeof tkHead === 'function' && !!tkHead(id); return !q.room && Number.isFinite(q.x) && _tkFar(q.x, q.y) < TKR.hear; }
/** Whom I am talking to just now, or ''. */
function tkWith() { const S = _tk.S; return S && S.full && S.card ? S.id : ''; }
/** The one who talks with me to the same person, or -1. */
function tkTwo() { const S = _tk.S; return !S || S.two == null || S.two < 0 ? -1 : S.lead === _tkMe() ? S.two : S.lead; }
/** May I answer: in it, or standing close by. */
function tkMay(S) { return S.full || !!_tkIn() || _tkFar(S.at.x, S.at.y) < TKR.near; }
/** The talk is for both of us and I stand with them, doing nothing else: the picture comes in for me as well, from its first word. Whoever has left it is not asked back. */
function _tkJoins(S) {
  if (S.full || S.two !== _tkMe() || _tk.out === S.id + S.T.id || _wd.talk || typeof gardenShopOn === 'function' && gardenShopOn() || S.node === 'end' || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return; let ok = false; try { const V = window.Vale3D, a = V.talkBody('me'), b = V.talkBody(S.id), p = a.root.position, q = b.root.position; ok = a.s.speed < .2 && /^(idle|hear|look)?$/.test(a.s.pose || '') && Math.hypot(p.x - q.x, p.z - q.z) < 3.2; } catch (e) { /* not in sight */ }
  if (!ok) return; S.full = true; if (_tkIn()) S.o = Object.assign({ room: 1 }, S.o); tkStage(S); if (!S.card) S.full = false;
}
/** Where my pet waits while I talk: at my side and a little behind, away from who speaks, from the lens and from my friend. {x, y} or null. */
function tkPetSpot(P) {
  const S = _tk.S; if (!S || !S.full || _tkIn()) { _tk.pet = 0; return null; } let q = null; try { const b = window.Vale3D.talkBody(S.id).root.position; q = { x: b.x, y: b.z / .8 }; } catch (e) { return null; } const x = _gw.px, y = _gw.py, dx = x - q.x, dy = (y - q.y) * .8, l = Math.hypot(dx, dy); if (l < .3 || l > 5) return null;
  const ux = dx / l, uy = dy / l, w = tkTwo(), f = w >= 0 ? _gll.actors.get(w) : null, c = window.Vale3D.stage.camera.position, at = (s) => ({ x: x + ux * .35 - uy * s * .95, y: y + (uy * .35 + ux * s * .95) / .8 }), far = (s) => { const p = at(s); return (gardenWorldFree(p.x, p.y, .14) ? 0 : -50) + Math.min(6, Math.hypot(p.x - c.x, p.y * .8 - c.z)) + (f ? 3 * Math.min(1.4, Math.hypot(p.x - f.x, (p.y - f.y) * .8)) : 0) + (_tk.pet === s ? 1.2 : 0); }; const s = far(1) >= far(-1) ? 1 : -1; if (far(s) < -20) return null; _tk.pet = s; return at(s);
}
/** Whatever else follows you (the goose with the parcel) waits behind you while you talk: clear of the lens, of every face and of what lies between. Worked out once a talk, when the lens has come in; until then it stands where it is ({x, y}: g). null: no talk. */
function tkWaitSpot(g) {
  const S = _tk.S; if (!S || !S.full || _tkIn()) return null; if (S.wait9) return S.wait9; const now = performance.now(); if (!S.waitAt) S.waitAt = now + 1300; if (now < S.waitAt) return { x: g.x, y: g.y };
  try {
    const V = window.Vale3D, w = tkTwo(), c = V.stage.camera.position, H = [S.id, 'me', w >= 0 && 'w' + w].map(k => k && V.talkBody(k)).filter(Boolean).map(a => a.root.position), q = H[0], m = H[1], a0 = Math.atan2(m.x - q.x, m.z - q.z); let best = null;
    for (const r of [1.5, 2.1]) for (const t of [0, .7, -.7, 1.3, -1.3, 1.9, -1.9]) { const x = m.x + Math.sin(a0 + t) * r, z = m.z + Math.cos(a0 + t) * r; if (!gardenWorldFree(x, z / .8, .2)) continue; let s = -Math.abs(t) * .4 - (r > 2 ? .5 : 0) - Math.max(0, 2 - Math.hypot(x - c.x, z - c.z)) * 4; for (const h of H) { const X = h.x - c.x, Z = h.z - c.z, u = Math.max(0, Math.min(1, ((x - c.x) * X + (z - c.z) * Z) / (X * X + Z * Z || 1))), d = Math.hypot(c.x + X * u - x, c.z + Z * u - z); if (d < .75) s -= (.75 - d) * 5; if (Math.hypot(h.x - x, h.z - z) < .9) s -= 2; } if (!best || s > best.s) best = { s, x, y: z / .8 }; }
    S.wait9 = best || { x: g.x, y: g.y };
  } catch (e) { S.wait9 = { x: g.x, y: g.y }; } return S.wait9;
}
/** Twice a second: a talk of a friend's you have walked up to, one you have walked away from, somebody calling out to you. */
function _tkTick() {
  if (typeof _gw === 'undefined' || !_gw.on || document.hidden || !TK_WHO.size || typeof cityWhere !== 'function' || typeof _cty === 'undefined' || !_cty.rows) return; const S = _tk.S, now = performance.now(), me = _tkMe();
  if (S && !S.full && S.lead === me && _tk.out === S.id + S.T.id) { _tk.S = null; tkUnstage(S); coDel('tk.' + S.id); return; }   /* (both of you left at once: it was handed to you after you had gone) */
  if (S) { if (S.lead === me) { if (coLinked() && now - (S.toldAt || 0) > 30000) _tkTell(S); const N = S.T.N.get(S.node); if (N && N.both && S.A[S.lead] != null && S.two >= 0 && (_tkPal(S) !== S.two || now - S.askAt > 45000)) _tkBoth(S, N, false); } else _tkJoins(S); if (!_tkEar(S.id) && !(S.full && _tkIn())) { if (S.full) tkLeave(); else { _tk.S = null; tkUnstage(S); } } return; }
  if (typeof gardenSceneBusy === 'function' && gardenSceneBusy() || _wd.talk || typeof gardenShopOn === 'function' && gardenShopOn()) return; if (coLinked()) for (const id of TK_WHO.keys()) { const r = _tkRow(id); if (r && r.v.split('|')[1] !== 'end' && _tkEar(id)) { const q = _tkFrom(id, r); if (q && q.lead !== me) { _tk.S = q; _tkPlay(q); _tkJoins(q); return; } } }
  if (now - _tk.heyT < 1400) return; _tk.heyT = now; for (const id of TK_WHO.keys()) { if (now - (_tk.hey.get(id) || -1e9) < TKR.heyAgain || !_tkEar(id)) continue; const q = cityWhere(id); if (q && !_tkIn() && _tkFar(q.x, q.y) > 5) continue; const W = TK_WHO.get(id), T = _tkPick(W, { id }, _tkNow({ id })); if (!T || !T.hey) continue; _tk.hey.set(id, now); if (coLinked()) coSet('tk.' + id + '.h', _tkTalks(W).indexOf(T) + 1, { v: 'h', ttl: 8 }); tkCall(id, T.hey); return; }
}
if (typeof document !== 'undefined') setInterval(_tkTick, 500);
