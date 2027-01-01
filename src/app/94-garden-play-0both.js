/* ============================================================
   PLAY, FOR TWO (4.2; the owner, 1 Jan 2027: "Everything should be multiplayer first"). A window of Menu > Play is ONE thing in the garden you
   share: one pot, one patch of ground, one riddle. Whoever opens it while a friend has it open is at the same one, and either may go at any time.
     gpbOpen(game, el, o)      I am at it while `el` is on the page. o.paint(): something changed; o.leave(): I have gone. -> the same again is fine
     gpbWho(game)              the slots of the OTHERS who are at it now, lowest first       gpbMe() my slot       gpbName(w) what they are called
     gpbSet(key, n, v, ttl) / gpbGet(key) / gpbDel(key) / gpbRows(pre)    rows everybody sees: 'cook.s'. Seconds to live, an hour if nothing is said
     gpbOn(game, fn)           fn(key after the game's name, row or null, mine) on every page, window open or not (being paid, a line of news)
     gpbDs(), gpbSince(ds)     the garden's shared clock in tenths of a second, as a number that fits in a row; and how many seconds ago that was
     gpbAct(pose, secs)        your body does it in the garden, for everybody to see
     gpbAskRow(el, game, words, label)    a friend is here and not at it: one line and a button that asks them along (94-garden-live-9with.js does the asking)
     gpbMatch(el, game, o)     a game against each other, or side by side: same start, same luck, one result
     gpWin(game, {stars | good, won, with, round})   a game is over: what it pays (gardenWin, 94-garden-win-1core.js). with: the slots that played
   A key with a slot in it ('cook.i1.0': a letter, the slot) belongs to that player: nobody else can change it. So two hands at once never undo
   each other: count them together instead (the dig). Alone it all works the same, on your own. Nothing of the dashboard is ever in a row.
   ============================================================ */
const GPB = Object.freeze({ beat: 5000, gone: 16, ttl: 3600 });
const _gpb = { at: new Map(), on: new Map(), tm: 0, held: 0 };
const gpbMe = () => (typeof vnSlot === 'function' ? vnSlot() : 0);
function gpbName(w) { if (w === gpbMe()) return 'You'; try { const A = _gll.actors.get(w); if (A && A.n) return String(A.n).split(/\s+/)[0].slice(0, 16); } catch (e) { /* alone */ } return 'Your friend'; }
/** The friends who are in this garden now. */
function gpbHere() { const out = []; if (!coLinked()) return out; for (const [w, A] of _gll.actors) if (A && !A.me && w !== gpbMe()) out.push(w); return out.sort((a, b) => a - b); }
const gpbGet = (k) => coGet('gb.' + k), gpbDel = (k) => { if (coGet('gb.' + k)) coDel('gb.' + k); }, gpbSet = (k, n, v, ttl) => coSet('gb.' + k, n, { v: v || '', ttl: ttl || GPB.ttl });
const gpbRows = (pre) => coAll('gb').filter(([k]) => k.startsWith(pre)).map(([k, r]) => [k.slice(pre.length), r]);
function gpbWho(game) { const me = gpbMe(); return gpbRows(game + '.a').map(([k]) => Number(k)).filter(w => w !== me).sort((a, b) => a - b); }
function gpbOn(game, fn) { _gpb.on.set(game, fn); }
const gpbDs = () => Math.floor(gardenSeconds() * 10) % 1e8;
const gpbSince = (ds) => { let d = gardenSeconds() * 10 % 1e8 - ds; if (d < -5e7) d += 1e8; return d / 10; };
function gpbAct(pose, secs) { try { if (window.Vale3D && Vale3D.act) { Vale3D.act(pose, secs || .8); _GPL.until = Date.now() + (secs || .8) * 1000; return; } } catch (e) { /* flat */ } /* clock-ok: how long a pose lasts */ gartPlayerAct(pose === 'dig' ? 'dig' : 'pick', (secs || .8) * 1000); }
function gpbOpen(game, el, o) {
  const was = _gpb.at.get(game); if (was && was.el !== el && was.el.isConnected) was.el = el;
  _gpb.at.set(game, Object.assign({ game, el, said: 0, sig: '' }, o)); gpbSet(game + '.a' + gpbMe(), 1, '', GPB.gone); _gpb.at.get(game).said = performance.now();
  const r = withFind('play', game); if (r && !r.in) withJoin(r, true);   // (they have been asking: I am at it now)
  if (!_gpb.tm) _gpb.tm = setInterval(_gpbBeat, 700);
}
if (typeof window !== 'undefined') { window.addEventListener('pointerdown', () => { _gpb.held = 1; }, true); for (const e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, () => { setTimeout(() => { _gpb.held = 0; }, 0); }, true); }
/** (never while a button is held down: what your friend does must not pull it from under your finger) */
function _gpbPaint(S) { if (S.soon) return; S.soon = setTimeout(() => { S.soon = 0; if (_gpb.held) { _gpbPaint(S); return; } if (S.el.isConnected && S.paint) try { S.paint(); } catch (e) { console.error('[play for two]', S.game, e); } }, 30); }
function _gpbBeat() {
  const now = performance.now(); for (const [g, S] of [..._gpb.at]) {
    if (!S.el.isConnected) { _gpb.at.delete(g); if (S.leave) try { S.leave(); } catch (e) { console.error('[play for two]', g, e); } gpbDel(g + '.a' + gpbMe()); const r = _with.R.get('play:' + g); if (r && r.in) r.leave(); continue; }
    if (now - S.said > GPB.beat) { S.said = now; gpbSet(g + '.a' + gpbMe(), 1, '', GPB.gone); } const sig = gpbWho(g).join(); if (sig !== S.sig) { S.sig = sig; _gpbPaint(S); }   // (somebody whose line fell is missed here: a row that runs out says nothing)
  }
  if (!_gpb.at.size) { clearInterval(_gpb.tm); _gpb.tm = 0; }
}
coOn('gb', {
  ok: (k, q, w) => { const m = /^[a-z]+\.[a-z](\d)(?:\.|$)/.exec(k); return !m || Number(m[1]) === w; },
  on(k, r, mine) { const i = k.indexOf('.'), g = k.slice(0, i), t = k.slice(i + 1), f = _gpb.on.get(g), S = _gpb.at.get(g); if (f) f(t, r, mine); if (S && !/^a\d/.test(t)) _gpbPaint(S); },
});
/** Who is at it with you, for the top of a window: faces would be small, so words. '' when nobody is. */
function gpbWith(game) { const L = gpbWho(game).map(gpbName); return !L.length ? '' : L.length === 1 ? L[0] : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
/* ---------- asking a friend along ----------
   Two kinds of round: 'play' is a thing you are at for as long as you like (it has no start and no end of its own), 'match' begins for both at once. */
const _gpbRow = (id) => _gpRows.find(x => x.id === id);
withOn('play', { auto: false, name: (id) => (_gpbRow(id) || {}).name || 'something', ok: (id) => !!(_gpbRow(id) || {}).both, open: (r) => gardenPlayOpen(r.what), quiet: (r) => _gpb.at.has(r.what),
  ask: (r, who) => `${who} ${(_gpbRow(r.what) || {}).asks || 'asks you along: ' + ((_gpbRow(r.what) || {}).name || 'a game')}.` });
withOn('match', { name: (id) => (_gpbRow(id) || {}).name || 'a game', ok: (id) => !!(_gpbRow(id) || {}).match, open: (r) => gardenPlayOpen(r.what), ask: (r, who) => `${who} ${(_gpbRow(r.what) || {}).asks || 'wants a game with you'}.` });
function gpbAsk(game) { const r = withStart('play', game); if (r && !r.gpb) { r.gpb = 1; r.on(() => { const S = _gpb.at.get(game); if (S) _gpbPaint(S); }); } return r; }
function gpbAskRow(el, game, words, label) {
  const near = withNear(); if (!near || gpbWho(game).length) return false; const r = withFind('play', game), asked = r && r.in, box = gpEl('div', 'gp-row gp-askrow');
  box.append(gpEl('p', 'gp-with', asked ? r.words() : words.replace(/%/g, near)), uiButton({ label: asked ? 'Ask again' : label.replace(/%/g, near), icon: 'users', kind: asked ? 'ghost' : 'primary', size: asked ? 'sm' : '', run: () => { if (asked) r.leave(); gpbAsk(game); const S = _gpb.at.get(game); if (S) _gpbPaint(S); } })); el.appendChild(box); return true;
}
/** A game that is one thing together and another alone: with a friend here both are asked first, together on top. go(true) together, go(false) alone.
 *  o: { words, both: the button's words (a name goes in for %), alone, no: why together is not possible just now } */
function gpbChoose(el, game, o, go) {
  const r = withFind('play', game); if (r && r.in && !o.no) { go(true); return; } const near = withNear(), at = gpbWho(game); if (!near) { go(false); return; } const is = at.length > 0 || !!r, n = at.length ? gpbName(at[0]) : near;
  el.textContent = ''; el.appendChild(gpEl('p', 'gp-lead', o.no || (is ? `${n} is at it already, and there is room for you.` : o.words.replace(/%/g, n)))); const row = gpEl('div', 'gp-row');
  if (!o.no) row.appendChild(uiButton({ label: is ? `Join ${n}` : o.both.replace(/%/g, n), icon: 'users', kind: 'primary', run: () => { gpbAsk(game); go(true); } }));
  row.appendChild(uiButton({ label: o.alone || 'On my own', kind: o.no ? 'primary' : 'ghost', run: () => go(false) })); el.appendChild(row);
}
/* ---------- a game with a beginning and an end ----------
   o: { words, both, alone, away: it is played out in the garden, not in this window, run(r, el) }   run is called once it begins, r null on your own. In the game: r.seed, r.time(), r.say(how it stands), r.live(w); at the end gpbDone.
   Nobody waits for anybody: it begins by itself when the second is there, or when you press Begin now. */
function gpbMatch(el, game, o) {
  const r0 = withFind('match', game), near = withNear(), alone = () => { el.textContent = ''; o.run(null, el); };
  const room = (r) => {
    let off = null, gone = 0; const on = () => { if (r.ph === 'p') { if (off) off(); off = null; clearInterval(tm); el.textContent = ''; if (!o.away) _gpbStay(el, r); o.run(r, el); return; } line.textContent = r.words() || 'You can begin.'; };
    el.textContent = ''; const line = gpEl('p', 'gp-lead', ''), row = gpEl('div', 'gp-row'); line.setAttribute('role', 'status'); row.append(uiButton({ label: 'Begin now', icon: 'play', run: () => r.go() })); el.append(line, row);
    off = r.on((what, q, both) => { if (!el.isConnected) return; if (what === 'next' && both && !gone) { gone = 1; if (off) off(); clearInterval(tm); room(q); return; } on(); }); const tm = setInterval(() => { if (!el.isConnected) { clearInterval(tm); if (r.ph === 'a') r.leave(); } }, 700); on();
  };
  if (r0 && r0.in) { room(r0); return; } if (!near) { alone(); return; }
  el.textContent = ''; el.appendChild(gpEl('p', 'gp-lead', r0 ? `${near} is at it already, and there is room for you.` : o.words.replace(/%/g, near))); const row = gpEl('div', 'gp-row');
  row.append(uiButton({ label: r0 ? 'Join in' : o.both.replace(/%/g, near), icon: 'users', kind: 'primary', run: () => { const r = withStart('match', game); if (r) room(r); else alone(); } }), uiButton({ label: o.alone || 'On my own', kind: 'ghost', run: alone })); el.appendChild(row);
}
function _gpbStay(el, r) { const tm = setInterval(() => { if (el.isConnected && !r.dead) return; clearInterval(tm); r.leave(); }, 700); }
/** My part is over with this score. over(L, V) when everybody is through: L, best first, [{ w, me, name, n }], and V { both, won, with, round }, as gardenWin wants it. */
function gpbOver(r, n, over) {
  let said = false; const end = () => {
    if (said) return; said = true; const L = r ? r.who().filter(q => q.st === 'done' || q.me).map(q => ({ w: q.w, me: q.me, name: q.name, n: q.me ? Math.round(n) : q.n })).sort((a, b) => b.n - a.n) : [{ w: gpbMe(), me: true, name: 'You', n: Math.round(n) }], top = L[0].n, both = L.length > 1;
    over(L, { both, won: both && Math.round(n) === top && L.some(q => q.n < top), with: L.filter(q => !q.me).map(q => q.w), round: both ? r.tag : '' });
  };
  if (!r) { end(); return; } r.on((what) => { if (what === 'over') end(); }); r.done(n); setTimeout(end, 45000);   // (a friend whose page sleeps keeps nobody from the result)
}
/** The same, and paid. good: 0 to 1, for a round as good as mine. */
function gpbDone(r, game, n, good, over) { gpbOver(r, n, (L, V) => { gpWin(game, { good: V.both ? .5 + .5 * good : good, won: V.won, with: V.with, round: V.round }); over(L); }); }
const gpbTable = (L) => (L.length < 2 ? '' : (L[0].n === L[1].n ? 'A draw: ' : L[0].me ? 'You win: ' : `${L[0].name} wins: `) + L.map(q => `${q.name} ${q.n}`).join(', ') + '.');
/** A game that has a real table in the world: sit down at one with it, and call whoever is here to the other stool. */
function gpbTableFor(game) { gardenTablesOpen(game); let n = 0; const tm = setInterval(() => { const T = gtMine(); if (!T && n++ < 24) return; clearInterval(tm); if (T && T.seats.some(q => !q)) for (const w of gpbHere()) gtDo(['ask', T.id, w]); }, 300); }
/** What a finished game pays: 94-garden-win-1core.js shows it by itself. */
function gpWin(game, o) { return gardenWin({ game, round: o.round == null ? '' : String(o.round), stars: o.stars, good: o.good, won: !!o.won, with: o.with || [] }) || { coins: 0 }; }
/** May who visits use it as well (a row of Play with `both`)? */
const gardenPlayBoth = (id) => { const r = _gpRows.find(x => x.id === id); return !!(r && r.both); };
