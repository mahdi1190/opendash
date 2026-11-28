/* ============================================================
   THE WINTER DROP, snow (C:/tmp/r3/plans/winter-drop.md 5.2 and 5.4). The vale's snow (m.snow: 94-garden-1core.js gardenSnowNow, its
   own calendar GARDEN_WINTER and real snow) is told and caught here:
     gardenSnowLying()          how much snow lies now, 0..1 (the ground is 'snow' from 0.3: 94-garden-zz-7act-0scan.js)
     the day before a spell     a line when you open the garden; "The year" in the Journal says "Snow: tomorrow"; the notice board says so
     a mitten held out          while snow falls (the moves wheel): after a few seconds a flake settles on it, drawn from the clock's
                                2-second slot (gardenFlake), the same flake for anyone who catches in that slot: two friends together who
                                do are told it is a twin. Kept in the Field Journal's "Snowflakes" (60 at most).
     the Journal (Places)       "Figures on the ice" (94-garden-zz-8winter-1ice.js) and "Snowflakes"
   Saved in wd (ids and day numbers): wn.fl.<slot> flakes, wn.tw.<slot> twins, wn.fg.<figure> figures, wn.told.<day> lines said.
   ============================================================ */
const _gws = { lying: 0, falling: 0, cur: null, at: 0, got: false, card: null, cardT: 0, mine: [], told: '' };
function gardenSnowLying() { return _gws.lying; }
function gardenSnowFalling() { return _gws.falling; }
const WINTER_LINES = Object.freeze({
  tomorrow: 'Tam says it will snow tomorrow. Tam’s knees are rarely wrong.',
  came: 'It snowed. Everyone’s out.',
  falling: 'It’s snowing. Hold out your mitten: no two flakes are alike.',
  board: 'SNOW EXPECTED. Sledges out of sheds. No snowballs near the post box. T.',
});
/* ---------- the year, the notice board, a line on opening ---------- */
const _GWS_DAYS = Object.freeze(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
/** The vale's next snow from today (the spell now, if one lies or falls): { from (day number), now, tomorrow } or null. */
function _gwsNext(m) {
  const sn = m && m.snow; if (!m) return null;
  const n = gardenDayNum(m.today), y = Number(String(m.today).slice(0, 4)), mo = Number(String(m.today).slice(5, 7)), south = m.visit ? !!(m.season && m.season !== gardenSeasonOf(m.today, false)) : !!m.south;
  if (sn && sn.spell && (sn.lying > 0 || sn.falling > 0)) return { from: sn.spell.from, now: true, tomorrow: false, first: !!sn.first };
  const years = south ? [y, y + 1] : [mo >= 7 ? y : y - 1, mo >= 7 ? y + 1 : y];
  for (const W of years) for (const s of gardenSnowSpells(W, south)) if (s.from > n) return { from: s.from, now: false, tomorrow: s.from === n + 1, first: s.first };
  return null;
}
function _gwsDayWords(dn) { const iso = gardenDayIso(dn), d = new Date(dn * 864e5); return `${_GWS_DAYS[d.getUTCDay()]} ${Number(iso.slice(8, 10))} ${_WD_MONTHS[Number(iso.slice(5, 7)) - 1]}`; }   // clock-ok: the weekday of a day number
/** The vale's winter rows in "The year" (the Journal's Places, wdBoxDays). */
function gardenWinterYearRows(el, m) {
  const x = _gwsNext(m); if (!x || x.from - gardenDayNum(m.today) > 75) return;
  const iso = gardenDayIso(x.from), d = _gdpEl('div', 'wd-yearrow gws-year' + (x.now || x.tomorrow ? ' is-now' : '') + (x.tomorrow ? ' gws-soon' : ''));
  d.innerHTML = `<span class="wd-date" aria-hidden="true"><b>${Number(iso.slice(8, 10))}</b><small>${esc(_WD_MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3))}</small></span>`;
  const t = _gdpEl('span', 'wd-letter-t');
  t.appendChild(_gdpEl('b', null, x.now ? 'Snow: it is lying now' : x.tomorrow ? 'Snow: tomorrow' : (x.first ? 'The first snow' : 'Snow') + ': ' + _gwsDayWords(x.from)));
  t.appendChild(_gdpEl('small', 'muted', x.now ? 'Snow on the ground until the thaw. Catch a flake on your mitten while it falls.' : 'The vale’s snow comes on its own days, the same for all your friends.'));
  d.appendChild(t); el.appendChild(d);
}
if (typeof wdBoxDays === 'function') { const _gwsBox0 = wdBoxDays; wdBoxDays = function (el, m) { _gwsBox0(el, m); try { gardenWinterYearRows(el, m); } catch (e) { /* the year as it was */ } }; }   // eslint-disable-line no-func-assign
/** What the vale's notices say this winter: short lines, the newest news first. */
function gardenWinterNotices(m) {
  const out = []; if (!m) return out;
  const sn = m.snow || {}, x = _gwsNext(m);
  if (x && x.tomorrow) out.push(WINTER_LINES.board);
  if (sn.falling > 0) out.push('Snow is falling. Hold out a mitten (the moves wheel, Q) and see what lands on it.');
  else if (sn.lying >= 0.3) out.push('Snow lies in the vale until the thaw.');
  if (x && !x.now && !x.tomorrow && x.from - gardenDayNum(m.today) <= 14) out.push(`The next snow, by the vale’s reckoning: ${_gwsDayWords(x.from)}.`);
  if (m.season === 'winter') {
    const b = (typeof gardenIceBodies === 'function' ? gardenIceBodies() : []).filter(w => w.bears).sort((a, c) => c.n - a.n)[0] || (typeof _gwwSkateWater === 'function' ? _gwwSkateWater() : null);
    if (b) out.push(`${b.name || 'The pond'} is frozen hard enough to skate on.${typeof gardenHasSkates === 'function' && !gardenHasSkates() && !m.visit ? ' Old skates are on their way by post.' : ''}`);
    try { if (gardenAffordThings().some(t => t.kind === 'chestnut-barrow')) out.push('Hot chestnuts by the ice, a coin a cone.'); } catch (e) { /* none */ }
  }
  return out;
}
function gardenWinterBoard(el, m) {
  const lines = gardenWinterNotices(m); if (!lines.length || typeof _gcpCard !== 'function') return;
  const C = _gcpCard('The vale’s notices', 'snowflake');
  for (const t of lines) C.appendChild(_gdpEl('p', 'gca-p gws-notice', t));
  el.appendChild(C);
}
if (typeof gardenAlmanacTab === 'function') {
  const _gwsAlm0 = gardenAlmanacTab;
  gardenAlmanacTab = function (el, m) {   // eslint-disable-line no-func-assign
    _gwsAlm0(el, m);
    try { const cards = el.querySelector('.gpg-cards') || el; const C = document.createElement('div'); gardenWinterBoard(C, m); if (C.firstChild) cards.insertBefore(C.firstChild, cards.firstChild); } catch (e) { /* the board as it was */ }
  };
}
/** You read a notice board in the world (any thing of kind notice-board): this winter's notices, at the foot of the stage. */
function _gwsReadBoard(m) {
  const lines = gardenWinterNotices(m); if (!lines.length || typeof wdTalk !== 'function') return;
  wdTalk({ name: 'The notices', lines, at: { x: _gw.px, y: _gw.py }, actions: [{ label: 'The notice board', run: () => { wdTalkClose(); if (typeof gardenPopupOpen === 'function') gardenPopupOpen('almanac'); } }], bye: 'Done' });
}
function _gwsOpening(m) {
  if (m.visit) return;
  const sn = m.snow || {}, W = _wdG(), x = _gwsNext(m), say = (k, line) => { if (W['wn.told.' + k]) return; W['wn.told.' + k] = m.today; if (typeof _wdSave === 'function') _wdSave(); const scope = _wd.key; setTimeout(() => { if (_wd.on && _wd.key === scope) wdAmbient(line, 7000, 'winter'); }, 2600); };
  // (the vale's snow falls by day, so never "in the night": while it falls, once a day, the mitten; once it lies, once a spell, real or the vale's)
  const real = W['wn.real'], spell = sn.spell ? sn.spell.id : sn.src === 'real' && Array.isArray(real) ? 'real.' + real[0] : '';
  if (x && x.tomorrow) say(gardenDayIso(x.from - 1), WINTER_LINES.tomorrow);
  else if (sn.falling > 0) say('fall.' + m.today, WINTER_LINES.falling);
  else if (spell && sn.lying >= 0.3) say('came.' + spell, WINTER_LINES.came);
}
/* ---------- the mitten ---------- */
/** The moves wheel's mitten is there only while snow falls (97-pets-tricks-6emote.js _peWheelRow asks). */
function gardenMittenOk() { return _gws.falling > 0 && typeof _gw !== 'undefined' && _gw.on && !_gw.boat && !(typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()); }
function _gwsMittenFrame() {
  const cur = typeof _ga !== 'undefined' ? _ga.cur : null;
  if (!cur || cur.id !== 'mitten' || !cur.doing) { _gws.cur = null; return; }
  const now = performance.now();
  if (_gws.cur !== cur) { _gws.cur = cur; _gws.got = false; _gws.at = now + 2000 + (gardenHash('mitten|' + Math.floor(_gdNow() / 1000)) % 3000); return; }
  if (_gws.got || now < _gws.at) return;
  _gws.got = true;
  if (!(_gws.falling > 0)) { wdAmbient('The snow has stopped. Hold out your mitten again when it falls.', 4500, 'winter-mitten'); gartActStop(); return; }
  _gwsCatch();
}
function _gwsLayout() { try { return gardenIslandData().id || ''; } catch (e) { return ''; } }
function _gwsFlakes() { const W = _wdG(); return Object.keys(W).filter(k => k.startsWith('wn.fl.')).map(k => ({ slot: parseInt(k.slice(6), 36), day: Number(W[k]) || 0 })).filter(f => Number.isFinite(f.slot)).sort((a, b) => a.slot - b.slot); }
function _gwsCatch() {
  try {
    const slot = gardenFlakeSlot(_gdNow()), seed = gardenFlakeSeed(_gwsLayout(), slot), F = gardenFlake(seed), W = _wdG(), key = 'wn.fl.' + slot.toString(36);
    const fresh = !W[key]; W[key] = gardenDayNum(_gdToday());
    let list = _gwsFlakes(); while (list.length > 60) { delete W['wn.fl.' + list[0].slot.toString(36)]; list = list.slice(1); }
    if (typeof _wdSave === 'function') _wdSave();
    _gws.mine.push({ slot, at: performance.now() }); if (_gws.mine.length > 8) _gws.mine.shift();
    if (fresh && typeof gpPay === 'function') gpPay('flake', { xp: 2 });
    if (typeof gardenRewardDid === 'function') gardenRewardDid('mitten');
    const n = list.length;
    if (n >= 12 && typeof gpGrant === 'function' && gpGrant('wn-frost-window', { 'decor:gw-frost-window': 1 })) setTimeout(() => wdAmbient('Twelve snowflakes. A little frost window for your garden is in your bag.', 7000, 'winter-mitten'), 4200);
    _gwsSettle();
    setTimeout(() => _gwsCard(F, n), 650);
    if (typeof gardenLiveFx === 'function') gardenLiveFx('snow', 'flake', { v: slot.toString(36) });   // (a friend who catches in the same slot has its twin)
  } catch (e) { console.error('[garden winter]', e); }
}
/** A flake settling on the held-out mitten: a soft chime (the close-up card shows it). */
function _gwsSettle() { try { if (typeof wdSound === 'function') wdSound([[1568, 0.5, 'sine', 0.03], [2093, 0.7, 'sine', 0.02, 0.09]]); } catch (e) { /* quiet */ } }
function _gwsFlakeSvg(F, px, bg) {
  const knit = bg ? '<defs><radialGradient id="gws-fk-bg" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#2f5a86"/><stop offset="1" stop-color="#14263e"/></radialGradient></defs><circle r="50" fill="url(#gws-fk-bg)"/>' + Array.from({ length: 7 }, (_, i) => `<path d="M-50 ${-36 + i * 12}q12.5 -4 25 0t25 0t25 0t25 0" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="5"/>`).join('') : '';
  return `<svg viewBox="-50 -50 100 100" width="${px}" height="${px}" aria-hidden="true">${knit}${F.svg}</svg>`;
}
function _gwsCardClose() { const c = _gws.card; _gws.card = null; if (!c) return; try { gardenUiGone(c); } catch (e) { /* fine */ } c.remove(); }
function _gwsCard(F, n, twin) {
  _gwsCardClose();
  const box = typeof _gw !== 'undefined' && _gw.box; if (!box) return;
  const el = document.createElement('div'); el.className = 'gws-flake'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'A snowflake on your mitten');
  el.innerHTML = `<div class="gws-flake-art">${_gwsFlakeSvg(F, 132, true)}</div><div class="gws-flake-t"><b></b><p></p><small></small><div class="gws-flake-go"></div></div>`;
  el.querySelector('b').textContent = F.name;
  el.querySelector('p').textContent = twin ? twin : 'Nobody else has this one.';
  el.querySelector('small').textContent = `Kept in your Field Journal, under Places: Snowflakes (${Math.min(60, n)} of 60).`;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm btn-primary'; b.textContent = 'Lovely'; b.onclick = () => _gwsCardClose(); el.querySelector('.gws-flake-go').appendChild(b);
  el.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); _gwsCardClose(); } });
  el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  box.appendChild(el); _gws.card = el; _gws.cardT = performance.now(); _gws.cardX = _gw.px; _gws.cardY = _gw.py;
}
/** A friend caught a flake: in the same slot as one of yours (a second either way), it is a twin of yours. */
function _gwsHeardFlake(A, ev) {
  const slot = parseInt(String(ev.v || ''), 36); if (!Number.isFinite(slot)) return;
  const mine = _gws.mine.find(f => Math.abs(f.slot - slot) <= 1 && performance.now() - f.at < 30000); if (!mine) return;
  const W = _wdG(), k = 'wn.tw.' + Math.min(slot, mine.slot).toString(36); if (W[k]) return;
  W[k] = gardenDayNum(_gdToday()); if (typeof _wdSave === 'function') _wdSave();
  const who = String((A && A.n) || 'your friend');
  wdAmbient(`A twin flake, caught with ${who}.`, 7000, 'winter-twin');
  if (typeof gpGrant === 'function' && gpGrant('wn-twin-flakes', { 'decor:gw-twin-flakes': 1 })) setTimeout(() => wdAmbient('Two flakes alike: a little glass dome of them is in your bag.', 6500, 'winter-twin'), 3800);
}
if (typeof _gllFxPlay === 'function') {
  const _gwsFx0 = _gllFxPlay;
  _gllFxPlay = function (A, ev) {   // eslint-disable-line no-func-assign
    if (ev && ev.c === 'snow') { try { if (ev.e === 'flake') _gwsHeardFlake(A, ev); else if (typeof gardenWinterFxHeard === 'function') gardenWinterFxHeard(A, ev); } catch (e) { console.error('[garden winter]', e); } return; }
    return _gwsFx0(A, ev);
  };
}
/* ---------- the Field Journal: Figures on the ice, and Snowflakes (Places) ---------- */
const _GWS_FIG_PATHS = Object.freeze({
  circle: 'M0 -14a14 11 0 1 1 -0.1 0z',
  eight: 'M0 0C9 -8 15 -12 15 -4S9 8 0 0S-15 -12 -15 -4S-9 8 0 0z',
  spiral: 'M0 0c2 -2 5 0 4 3s-6 4 -8 0s1 -9 7 -9s10 6 8 12s-10 9 -15 4s-6 -13 0 -17',
  heart: 'M0 12C-14 2 -16 -6 -11 -10S-2 -9 0 -4C2 -9 6 -14 11 -10S14 2 0 12z',
});
function _gwsJournal(right, m) {
  const W = _wdG(), sec = right.appendChild(_gjEl('div', 'gj-gws'));
  sec.appendChild(_gjEl('h3', null, 'Figures on the ice'));
  const found = WINTER_FIGURES.filter(f => W['wn.fg.' + f.id]);
  const row = sec.appendChild(_gjEl('div', 'gws-figs'));
  for (const f of WINTER_FIGURES) {
    const on = !!W['wn.fg.' + f.id], c = row.appendChild(_gjEl('span', 'gws-fig' + (on ? ' is-on' : '')));
    c.innerHTML = `<svg viewBox="-20 -18 40 36" width="56" height="50" aria-hidden="true"><ellipse cx="0" cy="0" rx="19" ry="16" fill="#e4f0f5"/><path d="${_GWS_FIG_PATHS[f.id]}" fill="none" stroke="${on ? '#5d8aa6' : '#9cb4c2'}" stroke-width="${on ? 1.6 : 1.1}" stroke-dasharray="${on ? '' : '2 2.4'}" stroke-linecap="round"/></svg><small class="gj-hand">${esc(on ? f.name : '?')}</small>`;
  }
  sec.appendChild(_gjEl('small', 'gj-hand', found.length ? (found.length < WINTER_FIGURES.length ? `${WINTER_FIGURES.length - found.length} more to skate.` : 'All four. The ice remembers.') : m.season === 'winter' ? 'Skate a line that closes on itself.' : 'When the ponds freeze, skate a line that closes on itself.'));
  const fl = _gwsFlakes();
  const box = right.appendChild(_gjEl('div', 'gj-gws'));
  box.appendChild(_gjEl('h3', null, 'Snowflakes'));
  if (!fl.length) { box.appendChild(_gjEl('small', 'gj-hand', 'When it snows, hold out your mitten (the moves wheel, Q) and see what lands.')); return; }
  const grid = box.appendChild(_gjEl('div', 'gws-flakes')), lay = _gwsLayout();
  for (const f of fl.slice(-60).reverse()) {
    const F = gardenFlake(gardenFlakeSeed(lay, f.slot)), c = grid.appendChild(_gjEl('span', 'gws-fl' + (W['wn.tw.' + f.slot.toString(36)] || W['wn.tw.' + (f.slot - 1).toString(36)] ? ' is-twin' : '')));
    c.innerHTML = _gwsFlakeSvg(F, 40, true); c.title = F.name + (f.day ? ', ' + gardenDayIso(f.day).slice(5).split('-').reverse().join('/') : '');
  }
  box.appendChild(_gjEl('small', 'muted', `${Math.min(60, fl.length)} of 60 kept.`));
}
if (typeof _gjPlaces === 'function') {
  const _gwsPlaces0 = _gjPlaces;
  _gjPlaces = function (left, right, m) {   // eslint-disable-line no-func-assign
    _gwsPlaces0(left, right, m);
    try { const yr = right.querySelector('.gj-year'), tmp = document.createElement('div'); _gwsJournal(tmp, m); while (tmp.firstChild) right.insertBefore(tmp.firstChild, yr || null); } catch (e) { /* the page as it was */ }
  };
}
/* ---------- the module ---------- */
function _gwsTick(m) {
  const sn = m && m.snow; _gws.lying = sn ? sn.lying : 0; _gws.falling = sn ? sn.falling : 0;
  const cur = typeof _ga !== 'undefined' ? _ga.cur : null;
  if (cur && cur.doing && cur.id === 'read' && cur.spot && cur.spot.kind === 'notice-board' && !cur._gwsRead) { cur._gwsRead = 1; _gwsReadBoard(m); }
  if (_gws.card && (performance.now() - _gws.cardT > 14000 || Math.hypot(_gw.px - _gws.cardX, _gw.py - _gws.cardY) > 1.5)) _gwsCardClose();
}
wdMod({ id: 'gw-snow', fun: false, visit: true,
  begin(m) { _gwsTick(m); _gwsOpening(m); },
  tick(m) { _gwsTick(m); },
  frame() { _gwsMittenFrame(); },
  end() { _gwsCardClose(); _gws.cur = null; },
});
