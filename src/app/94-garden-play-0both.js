/* ============================================================
   PLAY, FOR TWO (4.2; the owner, 1 Jan 2027: "Everything should be multiplayer first"). A window of Menu > Play is ONE thing in the garden you
   share: one pot, one patch of ground, one riddle. Whoever opens it while a friend has it open is at the same one, and either may go at any time.
     gpbOpen(game, el, o)      I am at it while `el` is on the page. o.paint(): something changed; o.leave(): I have gone. -> the same again is fine
     gpbWho(game)              the slots of the OTHERS who are at it now, lowest first       gpbMe() my slot       gpbName(w) what they are called
     gpbSet(key, n, v, ttl) / gpbGet(key) / gpbDel(key) / gpbRows(pre)    rows everybody sees: 'cook.s'. Seconds to live, an hour if nothing is said
     gpbOn(game, fn)           fn(key after the game's name, row or null, mine) on every page, window open or not (being paid, a line of news)
     gpbDs(), gpbSince(ds)     the garden's shared clock in tenths of a second, as a number that fits in a row; and how many seconds ago that was
     gpbAct(pose, secs)        your body does it in the garden, for everybody to see
     gpWin(game, {stars, both, xp})   a game is over: what it pays (stars 0 to 3). -> { coins }. Both are paid in full, each on their own page
   A key with a slot in it ('cook.i1.0': a letter, the slot) belongs to that player: nobody else can change it. So two hands at once never undo
   each other: count them together instead (the dig). Alone it all works the same, on your own. Nothing of the dashboard is ever in a row.
   ============================================================ */
const GPB = Object.freeze({ beat: 5000, gone: 16, ttl: 3600, day: 3 });
const _gpb = { at: new Map(), on: new Map(), tm: 0, held: 0 };
const gpbMe = () => (typeof vnSlot === 'function' ? vnSlot() : 0);
function gpbName(w) { if (w === gpbMe()) return 'You'; try { const A = _gll.actors.get(w); if (A && A.n) return String(A.n).split(/\s+/)[0].slice(0, 16); } catch (e) { /* alone */ } return 'Your friend'; }
/** The friends who are in this garden now. */
function gpbHere() { const out = []; if (!coLinked()) return out; for (const [w, A] of _gll.actors) if (A && !A.me && !A.away && w !== gpbMe()) out.push(w); return out.sort((a, b) => a - b); }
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
  if (!_gpb.tm) _gpb.tm = setInterval(_gpbBeat, 700);
}
if (typeof window !== 'undefined') { window.addEventListener('pointerdown', () => { _gpb.held = 1; }, true); for (const e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, () => { setTimeout(() => { _gpb.held = 0; }, 0); }, true); }
/** (never while a button is held down: what your friend does must not pull it from under your finger) */
function _gpbPaint(S) { if (S.soon) return; S.soon = setTimeout(() => { S.soon = 0; if (_gpb.held) { _gpbPaint(S); return; } if (S.el.isConnected && S.paint) try { S.paint(); } catch (e) { console.error('[play for two]', S.game, e); } }, 30); }
function _gpbBeat() {
  const now = performance.now(); for (const [g, S] of [..._gpb.at]) {
    if (!S.el.isConnected) { _gpb.at.delete(g); if (S.leave) try { S.leave(); } catch (e) { console.error('[play for two]', g, e); } gpbDel(g + '.a' + gpbMe()); continue; }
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
/** A game that is one thing together and another alone: with a friend here both are asked first, together on top. go(true) together, go(false) alone.
 *  o: { words, both: the button's words (a name goes in for %), alone, no: why together is not possible just now } */
function gpbChoose(el, game, o, go) {
  const here = gpbHere(), at = gpbWho(game); if (!here.length) { go(false); return; } const who = gpbName(at.length ? at[0] : here[0]); el.textContent = '';
  const fill = () => { const L = gpbWho(game), is = L.length > 0, n = gpbName(is ? L[0] : here[0]); return is ? `${n} is here already, and waiting for nobody. Come in.` : o.words.replace(/%/g, n); };
  el.appendChild(gpEl('p', 'gp-lead', o.no || fill())); const row = gpEl('div', 'gp-row');
  if (!o.no) row.appendChild(uiButton({ label: o.both.replace(/%/g, who), icon: 'users', kind: 'primary', run: () => go(true) }));
  row.appendChild(uiButton({ label: o.alone || 'On my own', kind: o.no ? 'primary' : 'ghost', run: () => go(false) })); el.appendChild(row);
}
/** What a finished game pays. The first three of a day pay in full, later ones a little; a game with a friend half as much again, for each of you. */
function gpWin(game, o) {
  o = o || {}; const day = _gdToday(), k = 'win.' + game + '.' + day, n = Number(gpGet(k, 0)) + 1, s = Math.max(0, Math.min(3, Math.round(o.stars || 0))); gpSet(k, n);
  if (typeof gardenWin === 'function') { try { const r = gardenWin(game, { stars: s, both: !!o.both, n }); if (r) return r; } catch (e) { console.error('[play] win', e); } }
  const c = Math.max(1, Math.round([4, 8, 14, 22][s] * (o.both ? 1.5 : 1) * (n <= GPB.day ? 1 : .2))); _gdLed('pl', { c, x: o.xp && n <= GPB.day ? Math.min(o.xp, Math.max(0, GP_ECON.xpDay - gpToday().xp)) : 0, n: 1, w: 'win ' + game }); _gdSave(); gardenTickSoon();
  return { coins: c };
}
const gpWinLine = (r) => (r && r.coins ? `${r.coins} coins.` : '');
/** May who visits use it as well (a row of Play with `both`)? */
const gardenPlayBoth = (id) => { const r = _gpRows.find(x => x.id === id); return !!(r && r.both); };
