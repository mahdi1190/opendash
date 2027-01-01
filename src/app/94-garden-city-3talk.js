/* ============================================================
   THE PEOPLE OF THE CITY, 3: WORDS. What somebody says to you, what they remember of you, what they take, give, ask for and swap.
     cityTalk(id, o)        the talk with one of them: o {room (true indoors), at, asleep, onClose}
     cityHeart(id)          0 to 4: how well they know you          citySay(id, kind)   one line of a kind, not one of the last few
     cityVoice(id, text)    their voice: a murmur in the shape of the words
   What is kept, in your own garden wherever you met them: one small row each, 'cz.<id>' = {h points, d last day, n talks, f first day, g gift day,
   b belongings read (bits), s the last lines (short marks), a favour asked {d, k}, q favour done day, l the level already spoken of, k keepsake given, t day of the last swap}.
   Trades and gifts are lines of the ledger like everybody's. A resident never gives coins: a swap is worth at most a third more than it takes, one a
   day each and ten in all (CITY_RULES).
   ============================================================ */
const CITY_RULES = Object.freeze({ swapsEach: 1, swapsDay: 10, favourDays: 3, lines: 3, points: { talk: 1, love: 3, like: 2, cold: 0, favour: 3, swap: 1, look: 1 } });
const _ctk = { id: '', n: 0, T: null, o: null };
function _ctyMem(id) { const m = gpGet('cz.' + id, null); return Object.assign({ h: 0, d: '', n: 0, f: '', g: '', b: 0, s: '', a: null, q: '', l: 0, k: 0 }, m && typeof m === 'object' ? m : {}); }
function _ctyKeep(id, m) { gpSet('cz.' + id, m); }
function cityHeart(id) { const h = _ctyMem(id).h; let l = 0; while (l < 4 && h >= WK_HEARTS[l + 1]) l++; return l; }
function _ctyPoints(id, n) { const m = _ctyMem(id); m.h = Math.min(99, m.h + n); _ctyKeep(id, m); }
const _ctyDaysAgo = (iso) => { const a = Date.parse(iso + 'T12:00:00Z'), b = Date.parse(_gdToday() + 'T12:00:00Z'); return iso && Number.isFinite(a) ? Math.round((b - a) / 86400000) : 999; };
const _ctyMark = (t) => (gardenHash(t) % 1296).toString(36).padStart(2, '0');

/* ---------- a favour for two ----------
   Asked while a friend is here, it is two things, and each of you may bring one: row a = {d, k, t: 1, m, n}, m and n the slot + 1 of whoever brought the first and the
   second. It is the garden's own row, so either of you can ask, hear it again, or bring something, together or an hour apart. Both are paid, more than for one alone.
   Nobody waits: one of you may bring both, and with the friend gone one thing is enough. */
const CTY_TWO = Object.freeze({
  flower: ['herb', 'And something green to put round it. One from each of you, and then it is a bunch.'], fruit: ['flower', 'And a flower to lay on top, so that it looks meant. One from each of you, if you like.'],
  herb: ['veg', 'And something for it to go with. One of you each: I have only the one pot.'], veg: ['herb', 'And a little something green to make it taste of more. One from each of you.'],
  fish: ['herb', 'And something green to hide it under. One from each of you.'], bug: ['flower', 'And a flower for it to sit on. It will want something to do. One from each of you.'], honey: ['fruit', 'And some fruit to put it on. One from each of you.'] });
const CTY_NEED = Object.freeze({ flower: 'a flower', fruit: 'some fruit', herb: 'a herb', veg: 'a vegetable', fish: 'a fish', bug: 'a bug', honey: 'honey' });
const _ctySlotOf = () => { try { return vnSlot(); } catch (e) { return 0; } };
const _ctyFavOf = (r, m) => (r.favours && m.a ? r.favours[(m.a.k || 0) % r.favours.length] : null), _ctyTwoOf = (f) => CTY_TWO[f.ask] || CTY_TWO[/^crop:/.test(f.ask) ? 'herb' : ''] || CTY_TWO.fruit, _ctyNeed = (q) => CTY_NEED[q] || _ctyName(q);
const _ctyBagHas = (q) => _wdBagFor().find(b => (q.includes(':') ? b.item === q : _wkMatch(q, b.item)));
/** What is still wanted for a favour for two, and what you have of it: [{ k: 'm' or 'n', q, give (from your own bag) }]. */
function _ctyWants(r) { const m = _ctyMem(r.id), f = _ctyFavOf(r, m); if (!f || !m.a.t) return []; return [['m', f.ask], ['n', _ctyTwoOf(f)[0]]].filter(q => !m.a[q[0]]).map(([k, q]) => ({ k, q, give: _ctyBagHas(q) })); }
/** You hand one of them over, out of your own bag. Says what the resident says to it. */
function _ctyTwoGive(r, w) {
  const q = _ctyMem(r.id), f = _ctyFavOf(r, q); if (!f || !q.a.t || q.a[w.k] || !gardenHas(w.give.item)) return ''; _ctyLedger({ i: { [w.give.item]: -1 } }); _ctyGlad(r.id); if (typeof gardenLiveFx === 'function') gardenLiveFx('hall', 'gift', { i: r.id });
  q.a = Object.assign({}, q.a, { [w.k]: _ctySlotOf() + 1 }); const left = _ctyTwoWant(q, f), two = q.a.m && q.a.n && q.a.m !== q.a.n; if (left && coLinked()) { _ctyKeep(r.id, q); _gdSave(); coBoth('fav', r.id + '.one.' + w.k); return 'That is one of them. Now only ' + _ctyNeed(left) + '.'; }
  q.q = _gdToday(); q.a = null; q.h = Math.min(99, q.h + CITY_RULES.points.favour + (two ? 2 : 0)); _ctyKeep(r.id, q); _ctyTwoPay(r.id, two); _gdSave(); coBoth('fav', r.id + (two ? '.two' : '.all')); return f.thanks;
}
const _ctyTwoWant = (q, f) => (!q.a.m ? f.ask : !q.a.n ? _ctyTwoOf(f)[0] : '');
function _ctyTwoPay(id, two) { try { _grGive('cz.' + id, { x: two ? 14 : 8 }); } catch (e) { /* a kindness is enough */ } }
/** What a friend in a talk of mine may give from their own bag: a button of their own, under the ones we share. {label, run} or null. */
function cityFavourMine(id) { const r = id && cityResident(id), w = r && coLinked() ? _ctyWants(r).find(q => q.give) : null; return w ? { label: 'Give my own ' + w.give.name.toLowerCase(), run: () => { const t = _ctyTwoGive(r, w); if (t) gardenToast(cityFirst(r) + ': ' + t, { icon: 'heart' }); } } : null; }
coBothOn('fav', (v, row) => {
  const a = String(v).split('.'), r = cityResident(a[0]); if (!r) return; const A = typeof _gll !== 'undefined' && row ? _gll.actors.get(row.w) : null, who = A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend', f = _ctyFavOf(r, _ctyMem(r.id));
  if (a[1] === 'ask') { const k = (r.favours || [])[Number(a[2]) || 0]; if (k) gardenToast(`${r.name} would like ${_ctyNeed(k.ask)} and ${_ctyNeed(_ctyTwoOf(k)[0])}: one from each of you.`, { icon: 'heart', timeout: 9000 }); }
  else if (a[1] === 'one') { const w = f ? _ctyTwoOf(f)[0] : ''; gardenToast(`${who} has brought ${r.name} the first thing.` + (f ? ' Yours is ' + _ctyNeed(a[2] === 'm' ? w : f.ask) + '.' : ''), { icon: 'heart', timeout: 9000 }); }
  else { _ctyTwoPay(r.id, a[1] === 'two'); _gdSave(); gardenToast(a[1] === 'two' ? `${r.name} has both things now. You did that together.` : `${who} did the favour for ${r.name}. It counts for you too.`, { icon: 'heart', timeout: 7000 }); }
  if (a[1] !== 'ask' && _ctk.id === r.id && _ctk.T && !_ctk.T.o?.mir) { const T = _ctk.T; _ctyGlad(r.id); T.say(a[1] === 'one' ? 'That is one of them.' : citySay(r.id, 'gift-like', r.lines.gift.like), _ctyActs(r)); }
});

/* ---------- which line ---------- */
/** The words of a line for this person: a neighbour's name, their street, their trade. */
function _ctyWords(r, t) { if (!/\{/.test(t)) return t; const H = cityHomes(), h = _ctyHomeOf(r.id), i = h ? h.i : 0, nb = (r.ties && r.ties[0] && cityResident(r.ties[0].id)) || cityResident((H[(i + 1 + gardenHash(r.id) % 5) % H.length] || {}).who[0]); return t.replace(/\{n\}/g, nb ? cityFirst(nb) : 'next door').replace(/\{s\}/g, h && h.street || 'the street').replace(/\{t\}/g, r.trade || ''); }
/** Out of doors nobody talks about the chair you are not sitting in. */
const _CTY_INDOORS = /\b(walls?|kettle|chairs?|come in|sit down|upstairs|downstairs|ceiling|shelf|shelves|this room|the fire|in here|close the door|the door sticks|let the warm out)\b/i;
function _ctyOutdoors(L) { if (typeof _grm !== 'undefined' && _grm.on) return L; const F = L.filter(t => !_CTY_INDOORS.test(t)); return F.length ? F : L; }
/** One line of a kind (a list in their table), never one of the last twelve they said to you if there is another. */
function citySay(id, kind, list) {
  const r = cityResident(id); let L = list || r && r.lines[kind]; if (!r || !L || !L.length) return ''; if (typeof L === 'string') L = [L]; L = _ctyOutdoors(L); const m = _ctyMem(id), used = (t) => { const k = _ctyMark(t); for (let i = 0; i < m.s.length; i += 2) if (m.s.slice(i, i + 2) === k) return true; return false; }, free = L.filter(t => !used(t)), P = free.length ? free : L, t = P[(gardenHash(id + _gdToday() + kind + m.n) + _ctk.n) % P.length]; _ctk.n++; m.s = (m.s + _ctyMark(t)).slice(-24); _ctyKeep(id, m); return _ctyWords(r, t);
}
/** What they say when you come up to them: the thing that matters most today first. */
function _ctyHello(r, o) {
  const m = _ctyMem(r.id), lvl = cityHeart(r.id), T = cityClock(), h = T.s / 3600, out = []; if (!m.f) return [citySay(r.id, 'first')]; const gone = _ctyDaysAgo(m.d); if (lvl > m.l && r.lines.heart && r.lines.heart[lvl - 1]) { m.l = lvl; _ctyKeep(r.id, m); return [_ctyWords(r, r.lines.heart[lvl - 1])]; }
  if (gone >= 7) out.push(citySay(r.id, 'away')); const z = gardenHash(r.id + T.iso + m.n) % 100, ab = r.lines.about, who = ab && !Array.isArray(ab) ? Object.keys(ab) : null; if (T.wet && z < 40) out.push(citySay(r.id, 'rain')); else if (T.snow && z < 40) out.push(citySay(r.id, 'snow')); else if ((h > 21 || h < 5) && z < 45) out.push(citySay(r.id, 'night')); else if (z < 60 && ab && lvl) out.push(who ? citySay(r.id, 'about', ab[who[z % who.length]]) : citySay(r.id, 'about')); else if (z < 78) out.push(citySay(r.id, 'hail')); else out.push(citySay(r.id, o.act === 'work' || o.act === 'serve' || o.act === 'sell' ? 'work' : o.room ? 'home' : 'street'));
  return out.filter(Boolean).slice(0, 2);
}

/* ---------- the voice: a murmur, one breath a word, the pitch following the sentence ---------- */
function cityVoice(id, text) {
  try {
    if (!(typeof _gmG === 'function' && _gmG().prefs.sounds) || document.hidden) return; const B = gardenSoundBus(); if (!B) return; const r = cityResident(id) || _ctyPassRow(id), v = Object.assign({ pitch: 1, pace: 3.2, grain: 'smooth' }, r.voice), f0 = 150 * v.pitch, ac = B.ac, t0 = ac.currentTime + .03, words = String(text).split(/\s+/).slice(0, 16), R = _ctyRand('v' + id + text.length), g = ac.createGain(); g.gain.value = .055; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = v.grain === 'breathy' ? 1500 : v.grain === 'gravel' ? 900 : 1900; g.connect(lp); lp.connect(B.out); let t = t0, last = null;
    words.forEach((w, i) => { const n = Math.max(1, Math.min(4, Math.round(w.replace(/[^a-z]/gi, '').length / 3))), end = /[.,?!…]$/.test(w), ask = /\?$/.test(w); for (let s = 0; s < n; s++) { const d = (.78 + R() * .4) / (v.pace * 1.7), o = ac.createOscillator(), e = ac.createGain(), bp = ac.createBiquadFilter(), fall = 1.12 - .22 * i / words.length + (ask && s === n - 1 ? .24 : 0), f = f0 * fall * (.93 + R() * .16); o.type = v.grain === 'reedy' ? 'square' : v.grain === 'gravel' ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f * 1.03, t); o.frequency.linearRampToValueAtTime(f * (ask ? 1.1 : .93), t + d); bp.type = 'bandpass'; bp.Q.value = 2.2; bp.frequency.setValueAtTime(420 + R() * 700, t); bp.frequency.linearRampToValueAtTime(380 + R() * 900, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + d * .22); e.gain.linearRampToValueAtTime(0, t + d * .94); o.connect(bp); bp.connect(e); e.connect(g); o.start(t); o.stop(t + d); last = o; t += d; } t += end ? .19 : .035; });
    if (last) last.onended = () => { try { g.disconnect(); lp.disconnect(); } catch (e) { /* gone */ } };
  } catch (e) { /* no sound here */ }
}

/* ---------- the talk ---------- */
const _ctyName = (it) => { try { const [k, i] = it.split(':'); if (it === 'honey') return 'honey'; const d = k === 'decor' ? gardenDecor(i) : gardenPlant(i); return !d ? i : k === 'seed' ? d.name.toLowerCase() + ' seed' : d.name.replace(/ tree$/i, '').toLowerCase(); } catch (e) { return it; } };
const _ctyArt = (it, px) => { try { const [k, i] = it.split(':'); return k === 'decor' ? gardenIconSvg(i, { kind: 'decor', px }) : it === 'honey' ? '' : gardenIconSvg(i, { kind: 'plant', stage: k === 'seed' ? 1 : 4, px }); } catch (e) { return ''; } };
const _ctyLedger = (body) => _gdLed('wd', Object.assign({ n: 1 }, body));
/** Swaps made today: with everybody, and with this one. */
function _ctySwaps(id) { const t = _gdToday(), a = gpGet('cz-day', null), m = _ctyMem(id); return { all: a && a.d === t ? a.n : 0, own: m.t === t ? 1 : 0 }; }
function _ctySwapped(id) { const t = _gdToday(), a = gpGet('cz-day', null), m = _ctyMem(id); m.t = t; m.h = Math.min(99, m.h + CITY_RULES.points.swap); _ctyKeep(id, m); gpSet('cz-day', { d: t, n: (a && a.d === t ? a.n : 0) + 1 }); }
/** The card with somebody's words. Everything they can be asked is on it, and nothing that they would refuse. */
function cityTalk(id, o) {
  o = o || {}; const r = cityResident(id); if (!r) return null; if (typeof tkOpen === 'function' && tkOpen(id, o)) return _tk.S ? { tk: 1 } : null;   /* (the people with a talk of their own: 94-garden-talk-*) */ const m0 = _ctyMem(id), today = _gdToday(), fresh = m0.d !== today; _ctk.id = id; _ctk.o = o; _ctk.said = 0;
  const lines = o.asleep ? [citySay(id, 'asleep')] : _ctyHello(r, o), m = _ctyMem(id); m.n++; if (!m.f) m.f = today; if (fresh && !o.asleep) { m.d = today; m.h = Math.min(99, m.h + CITY_RULES.points.talk); } _ctyKeep(id, m);
  const T = wdTalk({ who: id, name: r.name, lines, actions: o.asleep ? [] : _ctyActs(r), at: o.at, bye: o.asleep ? 'Leave them' : 'Goodbye', closeQuiet: true, onClose: () => { if (_ctk.T !== T) return; _ctk.id = ''; _ctk.T = null; cityChatSend(''); if (o.onClose) o.onClose(); } }); if (!T) return null; _ctk.T = T; cityChatSend(id); T.el.classList.add('cty-talk'); const nm = T.el.querySelector('.wd-talk-n'); if (nm) { const s = gpEl('span', 'cty-trade', r.trade), k = gpEl('span', 'cty-heart'); k.title = ['A stranger', 'Known by sight', 'An acquaintance', 'A friend', 'One of the few'][cityHeart(id)]; k.innerHTML = [1, 2, 3, 4].map(i => `<i${cityHeart(id) >= i ? ' class="on"' : ''}></i>`).join(''); nm.append(s, k); }
  const say0 = T.say; T.say = (t, a) => { _ctyMouth(id, t); say0(t, a); }; _ctyMouth(id, lines.join(' ')); return T;
}
function _ctyMouth(id, t) { cityVoice(id, t); _ctk.mouth = performance.now() + Math.min(9000, 500 + String(t).length * 55); if (_ctk.o && _ctk.o.onSay) _ctk.o.onSay(t); }
/** A friend who is talking to somebody: that one stands still and turns to them here too. Said again every 20 seconds, so nobody is held for ever by a lost goodbye. */
const _ctyChats = new Map();
function cityChatSend(id) { try { clearInterval(_ctk.chatT); _ctk.chatT = 0; if (typeof gardenLiveFx !== 'function') return; const was = _ctk.chat; _ctk.chat = id; if (id) { gardenLiveFx('hall', 'chat', { i: id }); _ctk.chatT = setInterval(() => { if (_ctk.chat === id) gardenLiveFx('hall', 'chat', { i: id }); }, 20000); } else if (was) gardenLiveFx('hall', 'bye', { i: was }); } catch (e) { /* alone */ } }
/** Somebody was given something: they show it, on both screens. */
function _ctyGlad(id) { try { Vale3D.reactTo(String(id), 'gift'); } catch (e) { /* no bodies here */ } }
function cityChatHeard(A, ev) { if (!A || A.me) return; if (String(ev.e) === 'gift') { if (ev.i) _ctyGlad(ev.i); return; } for (const [k, c] of _ctyChats) if (c.w === A.w) _ctyChats.delete(k); if (String(ev.e) === 'chat' && ev.i) _ctyChats.set(String(ev.i), { w: A.w, A, until: performance.now() + 26000 }); }
/** The friend somebody is talking to, or null. */
function cityChatting(id) { if (!_ctyChats.size) return null; const c = _ctyChats.get(id); if (!c) return null; if (performance.now() > c.until) { _ctyChats.delete(id); return null; } return c.A; }
/** Who is speaking just now, for their face and hands. */
function citySpeaking() { return _ctk.id && performance.now() < (_ctk.mouth || 0) ? _ctk.id : ''; }
function _ctyActs(r) {
  const id = r.id, m = _ctyMem(id), lvl = cityHeart(id), today = _gdToday(), out = [], back = () => _ctyActs(r), S = r.use && _ctk.o && _ctk.o.shop ? CITY_SHOPS[r.use] : null;
  if (S && (S.sell.length || S.buy.length)) out.push({ label: 'What have you got?', primary: true, run: (T) => _ctyShelf(r, T, S) });
  if (_ctk.said < CITY_RULES.lines) out.push({ label: 'How are things?', primary: !S, run: (T) => { _ctk.said++; const L = r.lines, ab = L.about, z = gardenHash(id + today + m.n + _ctk.said) % 10, who = ab && !Array.isArray(ab) ? Object.keys(ab) : null; T.say(z < 3 && ab && lvl ? who ? citySay(id, 'about', ab[who[z % who.length]]) : citySay(id, 'about') : z < 5 ? citySay(id, _ctk.o.room ? _ctk.o.shop ? 'work' : 'home' : 'street') : citySay(id, 'hail'), back()); } });
  if (m.a && m.a.t && !coLinked() && (m.a.m || m.a.n)) out.push({ label: 'Is the one thing enough?', primary: true, run: (T) => { const q = _ctyMem(id), F = _ctyFavOf(r, q); q.q = today; q.a = null; q.h = Math.min(99, q.h + CITY_RULES.points.favour); _ctyKeep(id, q); _ctyTwoPay(id, false); _gdSave(); T.say(F ? F.thanks : citySay(id, 'hail'), _ctyActs(r)); } });   // (the friend who was to bring the other one has gone home)
  const f = !(m.a && m.a.t && !coLinked() && (m.a.m || m.a.n)) && r.favours && r.favours.length && _ctyDaysAgo(m.q) >= CITY_RULES.favourDays ? r.favours[(m.a ? m.a.k : gardenHash(id + today)) % r.favours.length] : null; if (f && (lvl || m.n > 1) && m.a && m.a.t && (coLinked() || !m.a.m && !m.a.n)) { const W = _ctyWants(r); for (const w of W) if (w.give) out.push({ label: 'Give ' + w.give.name.toLowerCase(), primary: true, run: (T) => T.say(_ctyTwoGive(r, w) || f.say, _ctyActs(r)) }); if (!W.some(w => w.give)) out.push({ label: 'What was it you needed?', run: (T) => T.say(W.length > 1 ? f.say + ' ' + _ctyTwoOf(f)[1] : 'Only ' + _ctyNeed(W[0] ? W[0].q : f.ask) + ' now. The other one is here.', _ctyActs(r).filter(a => !/needed/.test(a.label))) }); } else if (f && (lvl || m.n > 1)) { const give = m.a && _wdBagFor().find(b => f.ask.includes(':') ? b.item === f.ask : _wkMatch(f.ask, b.item)); out.push(give ? { label: 'Give ' + give.name.toLowerCase(), primary: true, run: (T) => { _ctyLedger({ i: { [give.item]: -1 } }); const q = _ctyMem(id); q.q = today; q.a = null; q.h = Math.min(99, q.h + CITY_RULES.points.favour); _ctyKeep(id, q); try { _grGive('cz.' + id, { x: 8 }); } catch (e) { /* a kindness is enough */ } _gdSave(); T.say(f.thanks, _ctyActs(r)); } } : { label: m.a ? 'What was it you needed?' : 'Can I do anything?', run: (T) => { const q = _ctyMem(id); const two = coLinked(), again = !!(q.a && q.a.t); q.a = { d: today, k: gardenHash(id + today) % r.favours.length }; if (two) q.a.t = 1; _ctyKeep(id, q); if (two && !again) coBoth('fav', id + '.ask.' + q.a.k); T.say(two ? f.say + ' ' + _ctyTwoOf(f)[1] : f.say, _ctyActs(r).filter(a => !/needed/.test(a.label))); } }); }
  const tr = (r.trades || []).filter(t => (t.heart || 0) <= lvl); if (tr.length && !S) { const s = _ctySwaps(id); if (s.own < CITY_RULES.swapsEach && s.all < CITY_RULES.swapsDay) out.push({ label: 'Do you trade?', run: (T) => _ctySwap(r, T, tr) }); } if (m.g !== today) out.push({ label: 'Give something', run: (T) => _ctyGift(r, T) }); if (lvl >= 4 && !m.k && r.keepsake) out.unshift({ label: 'You were going to say?', primary: true, run: (T) => { const q = _ctyMem(id); q.k = 1; q.l = 4; _ctyKeep(id, q); gpGrant('cz.k.' + id, { [r.keepsake]: 1 }); T.say((r.lines.heart && r.lines.heart[3] ? _ctyWords(r, r.lines.heart[3]) : 'Take this.'), []); gpNote(cityFirst(r) + ' gave you their ' + _ctyName(r.keepsake) + '. It is in your bag.'); } });
  if (S && tr.length) { const s = _ctySwaps(id); if (s.own < CITY_RULES.swapsEach && s.all < CITY_RULES.swapsDay) out.push({ label: 'Would you swap?', run: (T) => _ctySwap(r, T, tr) }); } return out.slice(0, 5);
}
/** A row of pictures under their words. rows: [{html, title, run, off}] */
function _ctyRow(T, rows) { const go = T.el.querySelector('.wd-talk-go'), el = gpEl('div', 'wd-give cty-row'); for (const q of rows) { const b = gpEl('button', 'wd-give-b cty-b' + (q.cap ? ' has-cap' : '')); b.type = 'button'; b.title = q.title; b.setAttribute('aria-label', q.title); b.innerHTML = q.html + (q.cap ? `<span>${esc(q.cap)}</span>` : ''); b.disabled = !!q.off; b.onclick = () => { el.remove(); q.run(); }; el.appendChild(b); } const old = T.el.querySelector('.cty-row'); if (old) old.remove(); go.parentNode.insertBefore(el, go); }
const _ctyClear = (T) => { const e = T.el.querySelector('.cty-row'); if (e) e.remove(); };
function _ctyGift(r, T) {
  const bag = _wdBagFor(), back = { label: 'Never mind', run: (T2) => { _ctyClear(T2); T2.say(citySay(r.id, 'hail'), _ctyActs(r)); } }; if (!bag.length) { T.say('Your hands are empty. It is a curious thing to hold out.', _ctyActs(r).filter(a => a.label !== 'Give something')); return; } T.say('For me?', [back]);
  _ctyRow(T, bag.map(b => ({ html: b.art, title: b.name, run: () => { const has = (L) => (L || []).some(q => q.includes(':') || q === 'honey' ? q === b.item : _wkMatch(q, b.item)), k = has(r.likes.love) ? 'love' : has(r.likes.cold) ? 'cold' : 'like'; _ctyLedger({ i: { [b.item]: -1 } }); const m = _ctyMem(r.id); m.g = _gdToday(); m.h = Math.min(99, m.h + CITY_RULES.points[k]); _ctyKeep(r.id, m); _gdSave(); if (k !== 'cold') { _ctyGlad(r.id); if (typeof gardenLiveFx === 'function') gardenLiveFx('hall', 'gift', { i: r.id }); } if (_ctk.o && _ctk.o.onGift) _ctk.o.onGift(k); T.say(citySay(r.id, 'gift-' + k, r.lines.gift[k]), _ctyActs(r)); } })));
}
function _ctySwap(r, T, list) {
  const t = list[gardenHash(r.id + _gdToday()) % list.length], [gi, gn] = t.give, [ti, tn] = t.get, have = gardenHas(gi), words = `${gn} ${_ctyName(gi)} for ${tn > 1 ? tn + ' ' : 'a '}${_ctyName(ti)}`, no = { label: 'Not today', run: (T2) => { _ctyClear(T2); T2.say(citySay(r.id, 'hail'), _ctyActs(r)); } };
  T.say(t.say || 'I might. ' + words[0].toUpperCase() + words.slice(1) + '.', have >= gn ? [{ label: 'Shake on it', primary: true, run: (T2) => { _ctyClear(T2); if (gardenHas(gi) < gn) { T2.say('You had it a moment ago.', []); return; } _ctyLedger({ i: { [gi]: -gn, [ti]: tn } }); _ctySwapped(r.id); gpNote('Swapped: ' + words); T2.say(citySay(r.id, 'gift-like', r.lines.gift.like), _ctyActs(r)); } }, no] : [no]);
  _ctyRow(T, [{ html: _ctyArt(gi, 34), cap: gn + ' (you have ' + have + ')', title: gn + ' ' + _ctyName(gi), off: true, run() {} }, { html: '<b class="cty-for">→</b>', title: 'for', off: true, run() {} }, { html: _ctyArt(ti, 34), cap: String(tn), title: tn + ' ' + _ctyName(ti), off: true, run() {} }]);
}
/** Over the counter: what they sell at the shop's price, and what they take at the market's. */
function _ctyShelf(r, T, S, said) {
  const acts = () => [{ label: 'That is all', run: (T2) => { _ctyClear(T2); T2.say(citySay(r.id, 'work'), _ctyActs(r)); } }], bag = _wdBagFor().filter(b => S.buy.some(t => _wkMatch(t, b.item)) && gardenSellPrice(b.item) > 0).slice(0, 5), coins = gardenWallet().coins;
  T.say(said || citySay(r.id, 'work'), acts()); const rows = S.sell.map(it => { const p = gardenPriceOf(it); return { html: _ctyArt(it, 34), cap: p.price == null || p.why ? '' : p.price + ' c', title: _ctyName(it) + (p.why ? ': ' + p.why : p.price != null ? ', ' + p.price + ' coins' : ''), off: p.price == null || !!p.why || p.price > coins, run: () => { const ok = gardenBuy(it, 1); _ctyShelf(r, T, S, ok && ok.ok === false ? 'It will have to be another day.' : 'One ' + _ctyName(it) + '. Mind how you carry it.'); } }; });
  for (const b of bag) rows.push({ html: b.art, cap: '+' + gardenSellPrice(b.item) + ' c', title: 'Sell one ' + b.name.toLowerCase(), run: () => { const ok = gardenSell(b.item, 1, { quiet: true }); _ctyShelf(r, T, S, ok && ok.ok === false ? 'I cannot take any more of those today.' : 'I will take that. Somebody will ask for it before six.'); } }); if (rows.length) _ctyRow(T, rows);
}
