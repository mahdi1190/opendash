/* ============================================================
   WHAT A GAME BRINGS, the one call at its end.

     gardenWin({ game, round, good, won, with, tell, into, show })  -> { coins, xp, prizes, together, again, game, round } or null
       game    its id ('shadow', 'bowl', 'shift'): what the day's rounds are counted by and what its prizes hang on
       round   the round's name, THE SAME on every page that played it ('<table>.<n>'); alone it may be left out
       good    how well it went, 0 to 1 (or stars: 0 to 3)            won     you (or you two) won it
       with    who else really played: their slots [0, 2], or how many. Villagers do not count
       tell    true: only this page knows that it is over, so the others in `with` are told and paid on their own page. Leave it out when every page calls for itself
       into    an element of your own end card: coins and prizes are shown in it. Without it they come up by themselves, over whatever is on
       show    false: nothing is shown; gardenWinCard(out) gives the element whenever you want it
     gardenWinToday(game)   { n, coins, all }   rounds and coins of this game today, and the coins of all play
     gardenPrizeHas(id)     is that prize yours (GWIN_PRIZES, 94-garden-win-0rules.js)
     gardenPrizeGive(id)    give one outside a round (a deed with a prize of its own): once, true when it was new

   Everybody is paid on their own computer, in their own save, once a round (ledger 'gw.<day>.<game>.<round>'). Coins are garden coins. What is told is a game, a round,
   a number and who played: nothing else. A friend on an older version does not know the word and lets it pass.
   ============================================================ */
const _gwn = { out: new Map(), el: null, t: 0 };
const _gwnSlot = () => (_owAway() && typeof _glv !== 'undefined' ? _glv.w || 0 : 0);
const _gwnId = (s, n) => String(s == null ? '' : s).replace(/[^A-Za-z0-9_.-]+/g, '-').slice(0, n);
function gardenWinToday(game) { const p = 'gw.' + _gdToday() + '.', q = p + game + '.', L = _gdG().led; let n = 0, coins = 0, all = 0, xp = 0; for (const k in L) if (k.startsWith(p)) { const e = L[k], c = Number(e.c) || 0; all += c; xp += Number(e.x) || 0; if (k.startsWith(q)) { n++; coins += c; } } return { n, coins, all, xp }; }
const gardenPrizeHas = (id) => !!gpGet('pz.' + id);
/** Into your save. items: the ledger line it goes with, so that the coins and the thing are one. */
function _gwnGive(r, items) { if (gardenPrizeHas(r.id)) return false; gpSet('pz.' + r.id, _gdToday()); if (/^(decor|look):/.test(r.item)) items[r.item] = (items[r.item] || 0) + 1; return true; }
/** The last of its set: what the whole set brings. */
function _gwnSets(got, items) { for (const s of new Set(got.map(r => r.set).filter(Boolean))) { const L = [...GWIN_PRIZES.values()].filter(r => r.set === s); if (L.every(r => r.tier === 'set' || gardenPrizeHas(r.id))) for (const r of L) if (r.tier === 'set' && _gwnGive(r, items)) got.push(r); } }
function gardenPrizeGive(id, o) {
  const r = GWIN_PRIZES.get(id), items = {}; if (!r || !gardenReady() || !gardenEnsure() || !_gwnGive(r, items)) return false; const got = [r]; _gwnSets(got, items);
  _gdLed('pl', { i: items, n: 1, w: 'prize' }); _gdSave(); gardenTickSoon(); const out = { game: '', round: id, coins: 0, xp: 0, prizes: got, twice: null, together: false, with: [], again: 0 }; if (!o || o.show !== false) _gwnShow(out); return true;
}
function gardenWin(o) {
  try {
    if (!o || !/^[a-z][a-z0-9-]{1,30}$/.test(o.game || '') || typeof gardenReady !== 'function' || !gardenReady() || !gardenEnsure()) return null;
    const me = _gwnSlot(), who = Array.isArray(o.with) ? [...new Set(o.with)].filter(w => Number.isInteger(w) && w >= 0 && w <= 9 && w !== me) : [], n = Array.isArray(o.with) ? who.length : Math.max(0, Number(o.with) || 0), together = n > 0, game = o.game;
    const good = Math.max(0, Math.min(1, o.stars != null ? Number(o.stars) / 3 || 0 : Number(o.good) || 0)), round = _gwnId(o.round == null || o.round === '' ? _gdUid('') : o.round, 40), id = game + '|' + round, was = _gwn.out.get(id);
    if (was) { if (o.into && o.into !== was.into) { was.into = o.into; o.into.append(gardenWinCard(was)); _gwnHide(); } return was; }
    const key = 'gw.' + _gdToday() + '.' + game + '.' + round, g = _gdG(); if (g.led[key]) return null;
    const T = gardenWinToday(game), items = {}, got = [], out = { game, round, good, won: !!o.won, together, with: who, again: T.n, coins: gardenWinCoins(game, { good, won: o.won, together, n: T.n, day: T.all }), xp: gardenWinXp(good, T.xp), prizes: got, twice: null, into: o.into || null };
    if (good >= GWIN.own) for (const r of gardenPrizesOf(game, 'own')) if (_gwnGive(r, items)) got.push(r);
    if (together && good >= GWIN.both) for (const r of gardenPrizesOf(game, 'both')) if (_gwnGive(r, items)) got.push(r);
    const rare = gardenWinRare(game, round, good, together); if (rare) { if (_gwnGive(rare, items)) got.push(rare); else { out.twice = rare; out.coins += GWIN.twice; } }
    _gwnSets(got, items); g.led[key] = { d: _gdToday(), k: 'pl', c: out.coins, x: out.xp, i: items, n: 1, w: _gwnId('win ' + game, 16) };
    _gwn.out.set(id, out); if (_gwn.out.size > 24) _gwn.out.delete(_gwn.out.keys().next().value);
    _gdSave(); gardenTickSoon();
    if (o.tell && who.length && coLinked()) coSet('win.' + round, Math.round(good * 100), { v: game + ',' + (o.won ? 1 : 0) + ',' + [me, ...who].join('.'), ttl: 20 });
    if (o.into) o.into.append(gardenWinCard(out)); else if (o.show !== false) _gwnShow(out);
    return out;
  } catch (e) { console.error('[win]', e); return null; }
}
/* ---------- told by whoever saw the end ---------- */
const _gwnRead = (v) => { const m = /^([a-z][a-z0-9-]{1,30}),([01]),(\d(?:\.\d){1,9})$/.exec(String(v || '')); return m ? { game: m[1], won: m[2] === '1', who: m[3].split('.').map(Number) } : null; };
coOn('win', { ok: (k, q, w) => { const r = q.o === 'set' && q.n >= 0 && q.n <= 100 && _gwnRead(q.v); return !!r && (w == null || r.who.includes(w)); },
  on(k, r, mine) { if (mine || !r) return; const q = _gwnRead(r.v), me = _gwnSlot(); if (q && q.who.includes(me)) gardenWin({ game: q.game, round: k, good: r.n / 100, won: q.won, with: q.who }); } });

/* ---------- seen ---------- */
const _gwnNames = (out) => { const L = []; for (const w of out.with) { const A = _gll.actors.get(w); if (A && A.n) L.push(String(A.n).split(/\s+/)[0]); } return L.length ? L.slice(0, 3).join(' and ') : 'a friend'; };
/** What a prize is for, in a few words: where you find it now. */
function gardenPrizeUse(r) { return r.item.startsWith('decor:') ? 'In your bag, to set out' : r.item.startsWith('look:') ? 'To carry: Garden menu, Looks' : r.item.startsWith('pethat:') ? 'For your pet: among its hats' : r.item.startsWith('emote:') ? 'To do: among your moves' : 'To wear: in your wardrobe'; }
const gardenPrizeVerb = (r) => (r.item.startsWith('decor:') ? 'Set it out' : r.item.startsWith('look:') ? 'Carry it' : r.item.startsWith('pethat:') ? 'On your pet' : r.item.startsWith('emote:') ? 'Do it' : 'Put it on');
/** Use it now: set it out, take it in your hand, put it on. */
function gardenPrizeTry(r) { const i = r.item.indexOf(':'), k = r.item.slice(0, i), id = r.item.slice(i + 1); if (k === 'decor') return gardenHas(r.item) > 0 && gardenB2Hold(r.item); if (k === 'look') return gardenLookWear(gardenLookDef(id).kind, gardenLookWorn('held') === id ? '' : id).ok; if (k === 'pethat') { const p = petGet(); if (!p.has) { gardenToast('You need a pet for that. It waits for one.', { icon: 'paw-print' }); return false; } petSet({ look: { hat: p.look.hat === id ? 'none' : id } }); return true; } if (k === 'emote') { _peUsed(id); gartEmoteRun(id); return true; } gardenCraftWearToggle({ make: { wear: [k, id] } }); return true; }
/** The thing itself, turning in the light: a canvas that plays what the 3D garden has drawn of it (src/vale3d/57g-win.js). */
function gardenPrizeTurn(item, px) {
  const c = gpEl('canvas', 'gwin-3d'), d = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = Math.round((px || 96) * d); c.style.width = c.style.height = (px || 96) + 'px'; c.setAttribute('aria-hidden', 'true'); const V = window.Vale3D; if (!V || !V.turn) return c;
  V.turn(item, (S) => { if (!S) return; const g = c.getContext('2d'), still = !gardenMotionOn(), t0 = performance.now(); let was = -1, seen = false; const f = () => { if (c.isConnected) seen = true; else if (seen || performance.now() - t0 > 4000) return; const i = still ? 2 : Math.floor((performance.now() - t0) / 1000 * S.n / 5) % S.n; if (i !== was) { was = i; g.clearRect(0, 0, c.width, c.height); g.drawImage(S.cv, i % S.cols * S.px, Math.floor(i / S.cols) * S.px, S.px, S.px, 0, 0, c.width, c.height); } if (!still) requestAnimationFrame(f); }; f(); });
  return c;
}
/** The end of a round as an element: the coins, then each thing. Works in any card, light or dark (it takes the colour of the words around it). */
function gardenWinCard(out) {
  const el = gpEl('div', 'gwin'), top = gpEl('div', 'gwin-top'); el.setAttribute('role', 'status');
  if (out.coins) { top.append(gardenPrizeTurn('coins:' + Math.min(3, Math.ceil(out.coins / 6)), 56)); const t = gpEl('div', 'gwin-sum'), b = gpEl('b', '', '+' + out.coins + (out.coins === 1 ? ' coin' : ' coins')); t.append(b, gpEl('small', '', [out.together ? `Together with ${_gwnNames(out)}: more for both` : '', out.again >= GWIN.again.length ? 'Another game pays better now' : '', out.twice ? `One more ${out.twice.name}, sold for ${GWIN.twice}` : ''].filter(Boolean).join('. '))); top.append(t); el.append(top); }
  for (const r of out.prizes) {
    const p = gpEl('div', 'gwin-p is-' + r.tier), t = gpEl('div', 'gwin-t'); t.append(gpEl('small', '', r.tier === 'both' ? 'Only won together' : r.tier === 'rare' ? 'A rare find' : r.tier === 'set' ? 'The whole set: ' + (GWIN_SETS.get(r.set) || '') : 'Your prize'), gpEl('b', '', r.name), gpEl('span', '', gardenPrizeUse(r)));
    p.append(gardenPrizeTurn(r.item, 112), t); el.append(p);
  }
  return el;
}
function _gwnHide() { clearTimeout(_gwn.t); const e = _gwn.el; _gwn.el = null; if (!e) return; e.classList.remove('is-on'); setTimeout(() => e.remove(), 260); }
/** By itself: over whatever is on, in nobody's way (only its own two buttons take a click), gone after a while. */
function _gwnShow(out) {
  if (!out.coins && !out.prizes.length) return; _gwnHide(); const e = _gwn.el = gpEl('div', 'gwin-pop'), r = out.prizes[out.prizes.length - 1]; e.append(gardenWinCard(out));
  if (r) { const q = gpEl('div', 'gwin-do'), go = gpEl('button', '', gardenPrizeVerb(r)), no = gpEl('button', '', 'Later'); go.type = no.type = 'button'; go.onclick = () => { _gwnHide(); try { gardenPrizeTry(r); } catch (err) { console.error('[prizes]', err); } }; no.onclick = _gwnHide; q.append(go, no); e.append(q); for (const t of ['pointerdown', 'click']) q.addEventListener(t, (ev) => ev.stopPropagation()); }
  (document.fullscreenElement || document.body).append(e); requestAnimationFrame(() => e.classList.add('is-on')); gardenSfx(r ? 'unwrap' : 'coin'); _gwn.t = setTimeout(() => { if (_gwn.el === e) _gwnHide(); }, r ? 12000 : 4500);
}
