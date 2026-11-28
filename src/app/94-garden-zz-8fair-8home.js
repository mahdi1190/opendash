/* ============================================================
   WELCOME HOME (FUN-ROADMAP Phase 7, step 2): the real-work thank-you for real travel. When the dashboard's Travel knows you have just
   come back from a trip of two nights or more, the vale has minded your garden: a "Welcome home!" banner over its heart (the layout's
   `heart` anchor) for the day, two or three of the folk you know come over and say so in their own voices, a caretaker's diary lists
   ONLY what really happened in the garden while you were away, and a fruit pie is left on the step.
   - It runs only when Travel is on (TravelStore.on()) and Settings › Garden world › "Welcome home after a trip" is on (it is, until you
     say not). A trip counts when it was two nights or more, Travel says you are home (trStatus 'home' or 'past'), it ended within the
     last four days, and it has not been welcomed yet (wh.<the trip's number>).
   - It reads the trip's dates and nothing else: never where, why or with whom. It sends nothing and puts nothing in the snapshot.
   - The diary: plants that grew or came into flower (the garden then, worked out by the garden model at the day you left, against now),
     the garden's own rain (the gentle morning showers every device agrees on), friends who came by or watered (the social inbox),
     creatures that came for the first time, and a letter waiting. If nothing happened: it says so, kindly.
   - Before a planned trip (Travel says one starts within a week), the menu's Notice board offers "Ask a friend to mind the garden": on
     your click it sends that friend a card (the social act `invite`, 'mind-garden', no dates); their visits are then credited by name.
   SAVED (garden.wd): wh.<trip> the day it was welcomed; wh.banner the day the banner hangs; wh.ask.<trip> the friends asked.
   ============================================================ */
const FAIR_HOME_FOLK = Object.freeze({
  pip: Object.freeze(['You’re back! I watered nothing. I was going to. I looked at it a lot.', 'You’re home! Did you see the sea? I saw a heron. It was very tall about it.']),
  bramble: Object.freeze(['Welcome back. I kept an eye on the place. Mostly the left eye. The right one was on my maps.', 'Back again! The garden held its breath. Then it grew, so I suppose it breathed.']),
  tam: Object.freeze(['You’re back. Ground’s been good. I checked. I check most things.', 'Home, then. I walked past every day. Thought you’d want to know.']),
  angler: Object.freeze(['Back, are you. Good. The water missed you. I didn’t say anything to it.', 'Welcome home. Fish were quiet without you. So was I. Same as ever.']),
  perpetua: Object.freeze(['Welcome home! I have kept your post very carefully. It is the same post. It is still on its way.', 'You’re back! I brought nothing, but I brought it quickly.']),
  thistle: Object.freeze(['Welcome home, dear! I made you a pie. It is on the step. I ate one corner, for quality.', 'There you are, dear. The garden kept asking. I told it soon.']),
  wick: Object.freeze(['Oh, you’re back. I heard you were away. I hear most things. Some of them are true.', 'Welcome home. Nothing happened. Well. Some things happened. Nothing bad.']),
});
const _gfh = { checkT: 0, banner: null, done: '', folk: [] };
function _gfhOn() { try { return typeof TravelStore !== 'undefined' && TravelStore.on() && (typeof _wdOn !== 'function' || _wdOn('home')); } catch (e) { return false; } }
function _gfhKey(t) { return (gardenHash('trip|' + String(t.id || '') + '|' + String(t.from || '') + '|' + String(t.to || '')) >>> 0).toString(36); }
function _gfhNights(t) { return t && t.from && t.to ? _wdDaysBetween(String(t.from).slice(0, 10), String(t.to).slice(0, 10)) : 0; }
/** The trip to welcome you back from, or null: two nights or more, home now, ended within four days, not yet welcomed. Dates only. */
function _gfhTrip(m) {
  if (!_gfhOn()) return null;
  try {
    const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), W = _wdG(), today = String(m.today);   // clock-ok: the garden's own clock first
    let zone = ''; try { zone = typeof TravelStore.config === 'function' ? (TravelStore.config().homeZone || '') : ''; } catch (e) { zone = ''; }
    for (const t of TravelStore.trips() || []) {
      if (!t || !t.from || !t.to || _gfhNights(t) < 2) continue;
      const st = typeof trStatus === 'function' ? trStatus(t, now, zone ? { zone } : {}) : 'past';
      if (st !== 'home' && st !== 'past') continue;
      const ago = _wdDaysBetween(String(t.to).slice(0, 10), today); if (ago < 0 || ago > 4) continue;
      if (W['wh.' + _gfhKey(t)]) continue;
      return { key: _gfhKey(t), from: String(t.from).slice(0, 10), to: String(t.to).slice(0, 10), start: Number.isFinite(t.start) ? t.start : Date.parse(String(t.from).slice(0, 10) + 'T09:00:00Z') };   // clock-ok: the day you left, as a time
    }
  } catch (e) { /* no trips */ }
  return null;
}
/** A trip coming up (for "Ask a friend to mind the garden"): within a week, two nights or more. Dates only. */
function _gfhPlanned(m) {
  if (!_gfhOn()) return null;
  try {
    const today = String(m.today);
    for (const t of TravelStore.trips() || []) { if (!t || !t.from || _gfhNights(t) < 2) continue; const d = _wdDaysBetween(today, String(t.from).slice(0, 10)); if (d >= 0 && d <= 7) return { key: _gfhKey(t), days: d }; }
  } catch (e) { /* none */ }
  return null;
}
/* ---------- the diary: only what the garden itself knows ---------- */
function _gfhDiary(trip, m) {
  const out = [], W = _wdG();
  // plants: the garden as it was the day you left, against now (the garden model at that time)
  try {
    const then = gardenModel(trip.start), was = new Map(), bloom = new Map(), grew = new Map();
    for (const p of then.plants || []) was.set(p.uid || (p.def.id + '@' + p.x + ',' + p.y), p.stage);
    for (const p of m.plants || []) {
      const k = p.uid || (p.def.id + '@' + p.x + ',' + p.y), s0 = was.get(k); if (s0 == null || !(p.stage > s0)) continue;
      const name = p.def.name; if (p.stage >= 4 && s0 < 4 && p.def.cat !== 'tree') bloom.set(name, (bloom.get(name) || 0) + 1); else grew.set(name, (grew.get(name) || 0) + 1);
    }
    const plural = (n, name) => n > 1 ? `${n === 2 ? 'Two' : n === 3 ? 'Three' : 'Several'} of your ${name.toLowerCase().replace(/y$/, 'ie')}s` : `Your ${name.toLowerCase()}`;
    for (const [name, n] of [...bloom.entries()].slice(0, 3)) out.push(`${plural(n, name)} came into flower.`);
    if (grew.size) { const names = [...grew.keys()].slice(0, 3).map(s => s.toLowerCase()); out.push(`The ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]} grew on, ${grew.size > 3 ? 'and more besides' : 'a good bit'}.`); }
  } catch (e) { /* the garden then could not be worked out: say nothing of it */ }
  // the garden's own rain (every device agrees on these gentle morning showers)
  try {
    const wet = [];
    for (let d = trip.from, i = 0; d <= trip.to && i < 30; d = _gdAddDays(d, 1), i++) if (typeof _gdShowerAt === 'function' && _gdShowerAt(d)) wet.push(new Date(d + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' }));   // clock-ok: a weekday's name
    if (wet.length === 1) out.push(`It rained on ${wet[0]} morning, so nothing went thirsty.`);
    else if (wet.length > 1) out.push(`It rained on ${wet.slice(0, -1).join(', ')} and ${wet[wet.length - 1]} mornings. The garden drank it all.`);
  } catch (e) { /* no rain known */ }
  // friends who came by while you were away (the social inbox); those you asked to mind it are thanked by name
  try {
    const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null, asked = new Set(Array.isArray(W['wh.ask.' + trip.key]) ? W['wh.ask.' + trip.key] : []), by = new Map();
    if (d && Array.isArray(d.inbox)) for (const a of d.inbox) { if (!a || a.dir !== 'in' || !a.d || a.d < trip.from || a.d > trip.to) continue; if (!['visit', 'water', 'gift', 'like', 'react'].includes(a.t)) continue; const r = by.get(a.f) || { visit: 0, water: [], gift: 0, like: 0 }; if (a.t === 'water') r.water.push(a.p); else if (a.t === 'gift') r.gift++; else if (a.t === 'visit') r.visit++; else r.like++; by.set(a.f, r); }
    for (const [f, r] of [...by.entries()].slice(0, 4)) {
      const who = typeof _gscFirst === 'function' ? _gscFirst(f) : 'A friend', plant = r.water.length && typeof _gscPlantName === 'function' ? _gscPlantName(r.water[0], true) : '';
      out.push(`${who} ${asked.has(f) ? 'minded your garden, as you asked: ' : ''}came by${r.visit > 1 ? ' ' + (r.visit === 2 ? 'twice' : r.visit + ' times') : ''}${plant ? ' and watered your ' + plant : ''}${r.gift ? ', and left you a parcel' : ''}${r.like && !plant && !r.gift ? ', and left a heart' : ''}.`);
    }
  } catch (e) { /* no friends' visits */ }
  // creatures that came for the first time while you were away
  try { const g = _gdG(), seen = Object.entries(g.disc || {}).filter(([id, day]) => typeof day === 'string' && day >= trip.from && day <= trip.to && typeof gardenVisitor === 'function' && gardenVisitor(id)).slice(0, 2); for (const [id] of seen) out.push(`A ${gardenVisitor(id).name.toLowerCase().replace(/^the /, '')} came to the garden for the first time.`); } catch (e) { /* none */ }
  // a letter waiting
  try { if (typeof _wdLetterDue === 'function' && _wdOn('post') && _wdLetterDue(m)) out.push('There is something in the post box for you.'); } catch (e) { /* no post */ }
  return out;
}
/* ---------- the welcome itself ---------- */
function _gfhWelcome(trip, m) {
  const W = _wdG(); W['wh.' + trip.key] = m.today; W['wh.banner'] = m.today; _wdSave();
  const diary = _gfhDiary(trip, m);
  let pie = false; try { pie = typeof gpGrant === 'function' && gpGrant('home.' + trip.key, { 'dish:fruit-pie': 1 }); } catch (e) { pie = false; }
  _gfhBanner(m);
  _gfhFolk(m);
  const read = () => wdPage({ title: 'While you were away', width: 480, art: typeof _gfhBannerSvg === 'function' ? `<svg viewBox="-110 -78 220 92" class="wd-card" role="img" aria-label="A welcome home banner">${_gfhBannerSvg()}</svg>` : '', text: (diary.length ? diary : ['Nothing much happened. The garden stood still and waited for you, which is a kind of growing too.']).concat(pie ? ['And there is a fruit pie on the step, still warm. It is in your bag.'] : []), foot: 'Kept by the vale while you were away. Only the garden is in it.' });
  setTimeout(() => { try { gardenToast('Welcome home! The vale kept an eye on your garden.', { icon: 'house', timeout: 10000, action: { label: 'Read the diary', run: read } }); } catch (e) { /* quiet */ } }, 900);
}
/** Two or three of the folk you know come over and say it in their own voices (the folk3 drive; a festival's hold). */
function _gfhFolk(m) {
  if (typeof gardenFolkFree !== 'function' || typeof _wkPts !== 'function') return;
  const cand = [];
  try { for (const V of (typeof _vfr !== 'undefined' && _vfr.list) || []) { if (!FAIR_HOME_FOLK[V.id] || _wkPts(V.id) <= 0 || !gardenFolkFree(V.id, 'fest')) continue; const d = Math.hypot(V.x - _gw.px, V.y - _gw.py); if (d < 34) cand.push({ id: V.id, d }); } } catch (e) { return; }
  cand.sort((a, b) => a.d - b.d);
  _gfh.folk = [];
  cand.slice(0, 3).forEach((c, k) => {
    const side = k % 2 ? -1 : 1, to = { x: _gw.px + side * (1.1 + 0.6 * Math.floor(k / 2)), y: _gw.py + 0.4 + 0.3 * k }, ok = typeof _gwNearestFreePt === 'function' ? _gwNearestFreePt(to.x, to.y, 1.6) || to : to;
    if (!gardenFolkDrive(c.id, { to: ok, gait: 'w', by: 'fest', noTalk: true, face: { x: _gw.px, y: _gw.py }, then: () => { try { gardenFolkPose(c.id, k ? 'clap' : 'cheer', { x: _gw.px, y: _gw.py }); } catch (e) { /* fine */ } } })) return;
    _gfh.folk.push(c.id);
    const lines = FAIR_HOME_FOLK[c.id], line = lines[gardenHash('home|' + m.today + c.id) % lines.length], who = VALE_FOLK_ROW.get(c.id);
    setTimeout(() => { try { wdAmbient(`${who ? who.name : 'A neighbour'}: “${line}”`, 6000, 'folk'); } catch (e) { /* quiet */ } }, 3800 + k * 3200);
  });
  if (_gfh.folk.length) setTimeout(() => { for (const id of _gfh.folk) { try { gardenFolkRelease(id, 'fest'); } catch (e) { /* fine */ } } _gfh.folk = []; }, 16000);
}
/* ---------- the banner over the garden's heart, for the day ---------- */
function _gfhBannerSvg() {
  const A = GART;
  let s = _gfFoot(150, 'homebanner', false, 7);
  s += _gfPole(-64, -70, 0, '#8a6a46', 3.4) + _gfPole(64, -70, 0, '#8a6a46', 3.4) + A.P('#26303a', A.ell(-64, 0.6, 4, 1.2), 0.22) + A.P('#26303a', A.ell(64, 0.6, 4, 1.2), 0.22);
  s += _gfBunting(-62, -66, 62, -66, 4, 'hb1') + _gfBunting(-62, -40, 62, -40, 3, 'hb2', ['#f6ecd6', '#3a7656', '#e2b03a', '#c8453a']);
  s += A.P('#2a2018', A.rrect(-41, -60, 84, 18, 3), 0.2) + A.P('#fbf3e0', A.rrect(-42, -61, 84, 18, 3)) + A.P(GFA_PAL.red, A.rrect(-42, -61, 84, 4, 2));
  s += `<text x="0" y="-46.4" text-anchor="middle" font-size="10.4" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#5a2a1e">Welcome home!</text>`;
  return s;
}
function _gfhBanner(m) {
  if (_gfh.banner || m.visit) return;
  const W = _wdG(); if (W['wh.banner'] !== m.today) return;
  let D = null; try { D = gardenIslandData(); } catch (e) { return; }
  const h = (D.anchors && (D.anchors.heart || D.anchors.start)) || GARDEN_WORLD.start;
  // a clear stretch of ground near the heart: both posts and the cloth between them on open, free ground, over nothing
  let at = null;
  for (let r = 0; r <= 5 && !at; r += 0.5) for (let k = 0; k < 12 && !at; k++) {
    const a = k / 12 * Math.PI * 2, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r * 0.75;
    let ok = true; for (const dx of [-1.35, -0.7, 0, 0.7, 1.35]) { if (typeof _gwFree === 'function' && !_gwFree(x + dx, y)) { ok = false; break; } if (typeof gardenAffordOverlap === 'function' && gardenAffordOverlap(x + dx, y, 0.15)) { ok = false; break; } }
    if (ok) at = { x, y };
  }
  if (!at) return;
  _gfh.banner = wdSprite({ id: 'gfh-banner', x: at.x, y: at.y, still: true, hit: 1.2, hitUp: 60, label: 'Welcome home!', cursor: 'hand', svg: _gfhBannerSvg(), onClick: () => wdWhisper('The folk strung it up this morning. Thistle did the knots. They are very good knots.', 5000) });
}
function _gfhBannerOff() { if (_gfh.banner) { try { _gfh.banner.remove(); } catch (e) { /* gone */ } _gfh.banner = null; } }
/* ---------- before a trip: ask a friend to mind the garden (the menu's Notice board) ---------- */
function gardenFairHomeCards(cards, m) {
  if (!m || m.visit || typeof _gcpCard !== 'function') return;
  const T = _gfhPlanned(m); if (!T) return;
  const friends = typeof _gscFriendList === 'function' ? _gscFriendList() : []; if (!friends.length) return;
  const C = _gcpCard('Going away?', 'luggage'), asked = Array.isArray(_wdG()['wh.ask.' + T.key]) ? _wdG()['wh.ask.' + T.key] : [];
  C.appendChild(_gdpEl('p', 'gca-p', asked.length ? `You have asked ${asked.map(f => typeof _gscFirst === 'function' ? _gscFirst(f) : 'a friend').join(' and ')} to look in on the garden. They will be thanked in the diary when you get back.` : 'Ask a friend to look in on the garden while you are away. They get a card in their post. Nothing about your trip is sent: not even the dates.'));
  const f = _gdpEl('div', 'gd-card-f');
  f.appendChild(_gdpBtn('Ask a friend to mind the garden', { icon: 'mail', run: () => _gfhAsk(T) }));
  C.appendChild(f); cards.appendChild(C);
}
function _gfhAsk(T) {
  const friends = typeof _gscFriendList === 'function' ? _gscFriendList() : [];
  wdPage({ title: 'Mind the garden', width: 440, text: ['Who should look in on it? They get a card in their post. Nothing about your trip goes with it.'],
    after(el) {
      const list = _gdpEl('div', 'gfa-prog'), W = _wdG(), sent = new Set(Array.isArray(W['wh.ask.' + T.key]) ? W['wh.ask.' + T.key] : []);
      for (const f of friends.slice(0, 20)) {
        const row = _gdpEl('div', 'gfa-prog-row'); row.appendChild(_gdpEl('b', null, typeof gardenSocialName === 'function' ? gardenSocialName(f.id) : 'A friend'));
        const b = uiButton({ label: sent.has(f.id) ? 'Asked' : 'Ask', icon: 'mail', size: 'sm', run: async () => {
          if (sent.has(f.id)) return; b.disabled = true;
          const r = typeof gardenSocialAct === 'function' ? await gardenSocialAct(f.id, 'invite', { p: 'mind-garden' }, { quiet: true }) : null;
          if (r) { sent.add(f.id); W['wh.ask.' + T.key] = [...sent].slice(0, 6); _wdSave(); b.textContent = 'Asked'; gardenToast(`A card is on its way to ${typeof _gscFirst === 'function' ? _gscFirst(f.id) : 'your friend'}.`, { icon: 'mail', kind: 'ok', timeout: 4000 }); }
          else b.disabled = false;
        } });
        row.appendChild(b); list.appendChild(row);
      }
      el.appendChild(list);
    } });
}
/* ---------- the module: at home, in a quiet moment ---------- */
wdMod({
  id: 'fair-home', pref: 'home',
  begin() { _gfh.checkT = 0; },
  tick(m) {
    try {
      if (m.visit) return;
      if (_wdG()['wh.banner'] === m.today) _gfhBanner(m); else _gfhBannerOff();
      if (performance.now() - _gfh.checkT < 8000) return; _gfh.checkT = performance.now();
      if ((typeof wdWalkingLately === 'function' && wdWalkingLately()) || (typeof _wd !== 'undefined' && _wd.talk) || (typeof gardenGameBusy === 'function' && gardenGameBusy()) || (typeof gardenSceneBusy === 'function' && gardenSceneBusy())) return;
      const trip = _gfhTrip(m); if (trip && _gfh.done !== trip.key) { _gfh.done = trip.key; _gfhWelcome(trip, m); }
    } catch (e) { console.error('[welcome home]', e); }
  },
  end() { _gfhBannerOff(); for (const id of _gfh.folk) { try { gardenFolkRelease(id, 'fest'); } catch (e) { /* fine */ } } _gfh.folk = []; },
});
/** Console only (and the sandbox check): welcome home now as if from a trip of these dates (nothing is saved for the trip but the mark). */
function gardenFairHomeDev(from, to) { const m = gardenHere(); const trip = { key: 'dev' + String(from || '').replace(/-/g, ''), from: from || _gdAddDays(m.today, -4), to: to || _gdAddDays(m.today, -1) }; trip.start = Date.parse(trip.from + 'T09:00:00Z'); _gfhWelcome(trip, m); return JSON.stringify({ diary: _gfhDiary(trip, m), banner: !!_gfh.banner, folk: _gfh.folk }); }   // clock-ok: a console look
