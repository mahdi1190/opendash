/* ============================================================
   ANIMATION WIRING (v2.2 wave 2). Plays the daily picks (78-anim-gallery.js
   animToday, the registry's animDailyPick / animSpecialPick) in the page, for
   the slots wave 1 only registered:
     opening           animOpeningSequence(): on load, chained onto the brand splash
                       (the first load of the day, or every load: look.opening);
                       animOpeningPlay(true): today's opening on request
     story-transition  animStoryTx(): the beat transition kind (79-story-engine.js
                       sets .story[data-ap-tx]; 71-anim-wire.css)
     page-transition   html[data-ap-page-tx] (set per render by animThemeApply):
                       the section View Transition's entrance (fade, slide, rise)
     sky               animSkyAccent(): the real sky's moment (sunrise and sunset at
                       the weather town, offline; the moon, meteors, the aurora) or a
                       festival sky, as a small accent in briefSkyHtml (Home's hero
                       ambient and the briefs)
     empty-loading     animEmptyArtHtml() (emptyStateHtml, 11-ui-kit.js) and
                       animLoadingHtml() (the story while it loads)
   Rules kept: nothing moves under reduced motion or with animations off (the
   still variant shows instead); the intensity level filters the picks and sets
   the opening's length; art plays once per entry (a view's first render),
   re-renders draw it still; everything pauses while the tab is hidden
   (html.anim-paused).
   ============================================================ */
const _aw = { view: null, once: new Set(), opening: false };

/** What the items' when(day, ctx) rules read: the birthday, the zone, the weather town, the first snow, the UK county (opt-in). */
function animCtx() {
  const loc = APP_CONFIG.location && typeof APP_CONFIG.location === 'object' ? APP_CONFIG.location : null;
  return {
    birthday: typeof APP_CONFIG.birthday === 'string' ? APP_CONFIG.birthday : '',
    tz: APP_CONFIG.timezone || '',
    lat: loc && isFinite(+loc.lat) ? +loc.lat : null,
    lon: loc && isFinite(+loc.lon) ? +loc.lon : null,
    firstSnow: _awFirstSnow(),
    ...(() => { const w = typeof animUkWhere === 'function' ? animUkWhere() : null; return { county: w ? w.id : '', ukTown: w ? w.town : '', ukLat: w && w.lat, ukLon: w && w.lon }; })(),   // offline and opt-in (78-anim-uk.js)
    ...(() => { const w = typeof animWorldWhere === 'function' ? animWorldWhere() : null; return { city: w ? w.city : '', country: w ? w.country : '' }; })(),   // the world pack (78-anim-world.js)
  };
}
/** The first snowy day of this winter (Oct-Apr), remembered for every computer (state.seen.firstSnow, 06-core-seen.js). */
function _awFirstSnow() {
  const today = todayStr(), mo = +today.slice(5, 7);
  if (mo > 4 && mo < 10) return '';
  const winter = String(mo >= 10 ? +today.slice(0, 4) : +today.slice(0, 4) - 1);
  const first = seenGet('firstSnow', winter);
  if (typeof first === 'string' && first) return first;
  const w = typeof _bf !== 'undefined' && _bf.weather && _bf.weather.ok ? _bf.weather : null;
  if (w && w.current && w.current.cond === 'snow') {
    seenSet('firstSnow', winter, today);
    return today;
  }
  return '';
}
function _awOn() { return typeof animEnabled === 'function' ? animEnabled() : !(window.Motion && Motion.prefersReduced && Motion.prefersReduced()); }
/** True the first time a key is asked for since the view was entered (the once-per-entry rule). */
function _awEntryOnce(key) {
  const v = typeof state !== 'undefined' ? state.view : '';
  if (_aw.view !== v) { _aw.view = v; _aw.once.clear(); }
  if (_aw.once.has(key)) return false;
  _aw.once.add(key);
  return true;
}

/* ---------- the opening ---------- */
const _AW_OPEN_MS = { subtle: 1100, standard: 1700, playful: 2300 };
/**
 * A short full-screen moment (.ap-cine, 71-anim-wire.css): trusted art edge to edge, words low on
 * the left (escaped here). A click or any key closes it at once; it ends by itself after o.ms.
 * Returns the element (or null when motion is off).
 */
function animCineShow(o) {
  if (!_awOn() || document.hidden) return null;
  // (a world scene in the overlay plays on the game engine: its parse starts now if the opening did not start it)
  const film = o.film && typeof a3dOn === 'function' && a3dOn();   // in 3D (78-anim-openings3d.js): the drawn art waits behind it
  try { if (!film && typeof worldStagePreload === 'function' && /data-anim=/.test(String(o.art || ''))) worldStagePreload(); } catch (e) { /* the canvas renderer plays */ }
  const ms = film ? Math.max(7000, (o.ms || 0) + 2600) : o.ms || 3400;
  const el = document.createElement('div');
  el.className = 'ap-cine' + (o.cls ? ' ' + o.cls : ''); el.setAttribute('role', 'status');
  el.style.setProperty('--ap-open-ms', ms + 'ms');
  el.innerHTML = (film ? '' : o.art) + `<div class="ap-cine-t${o.egg ? ' has-egg' : ''}">${o.over ? `<span class="ap-cine-over">${esc(o.over)}</span>` : ''}<span class="ap-cine-place">${esc(o.place || '')}</span>${o.origin ? `<span class="ap-cine-origin">${esc(o.origin)}</span>` : ''}${o.egg ? `<span class="ap-cine-egg"><b>${esc(o.egg.title)}</b><span>${esc(o.egg.detail)}</span></span>` : ''}<span class="ap-cine-skip">Click or press any key to close</span></div>`;
  const end = (reason) => { if (!el.isConnected) return; el.remove(); removeEventListener('keydown', skip, true); if (o.onEnd) o.onEnd(reason); };
  const skip = () => end('skip');
  el.addEventListener('click', skip);
  addEventListener('keydown', skip, true);
  document.body.appendChild(el);
  const run = () => setTimeout(() => end('complete'), ms + 80);
  if (film) {   // it fades in once the scene is built; late, the drawn one shows
    el.classList.add('is-waiting', 'has-3d');
    const job = a3dMount(el, a3dSpec(o.film.it, o.film), { old: o.art, seconds: (ms - 1200) / 1000, play: true });
    _awSceneReady(el, _AW_FILM_READY_MS, () => { if (!el.isConnected) return; job.late(); el.classList.remove('is-waiting'); run(); });
  } else run();
  return el;
}
function animOpeningPlay(force) {
  try {
    if (!force) {
      if (_aw.opening || document.hidden || !_awOn() || document.documentElement.classList.contains('story-open')) return false;
      // The first-run set-up is showing: only for a new data folder (no onboardedAt AND no tasks,
      // the server's own rule). A folder in use from before the set-up existed has no
      // onboardedAt either, and that used to silence the opening for good.
      if (!APP_CONFIG.onboardedAt && typeof _serverAvailable !== 'undefined' && _serverAvailable && typeof getAllItems === 'function' && !getAllItems().length) return false;
      const key = 'dashboard-anim-opening';
      if (sessionStorage.getItem(key) === todayStr()) return false;
      sessionStorage.setItem(key, todayStr());
    }
    _aw.opening = true;
    const it = animToday('opening');
    const lv = _agLevel();
    const ms = _AW_OPEN_MS[lv] || _AW_OPEN_MS.standard;
    if (!it || !_AW_OPEN_MS[lv]) return false;
    const film = typeof a3dOn === 'function' && a3dOn();
    if (it.full || film) {   // a full scene plays full screen, never in a small box
      const ok = animCineShow({ film: film ? { it } : null, art: animOpeningStageHtml(it, animSeasonOf(todayStr()), animTimeOfDay()), over: 'Today', place: it.site || it.label, origin: it.county && it.label.includes(', ') ? it.label.split(', ').pop() : '', ms: { subtle: 2400, standard: 3400, playful: 4200 }[lv], onEnd: () => { _aw.opening = false; } });
      if (!ok) _aw.opening = false;
      return !!ok;
    }
    const el = document.createElement('div');
    el.className = 'ap-opening'; el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--ap-open-ms', ms + 'ms');
    el.innerHTML = animItemHtml(it, { size: 'hero', live: true });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms + 80);
    return true;
  } catch (e) { return false; }
}
/* ---------- the opening sequence: brand, county welcome, county scene, optional event ----------
   One chained, skippable, FULL-SCREEN overlay on the splash (src/body.html #od-splash, 02-splash.css).
   The splash holds on the first load of the day (or every load: Settings > Animations > Opening,
   look.opening, mirrored to localStorage for the splash); later loads show just the short brand
   opening. Stages, each crossfading into the next: the brand; "Welcome to <county>" large over the
   scene as it fades in behind; the scene edge to edge (a full-viewport item, item.full: drawn at
   16:9 and sliced to fill any screen) with its origin line ("New Forest ponies · Hampshire"); then
   a matching holiday or event, when available, then a slow fade into the app.
   Lengths per intensity: [brand, welcome, scene] ms (about 6 s at
   Standard). A county with no full scene yet (or no county) gets a full-screen seasonal landscape
   (animOpeningFallbackHtml). Off / reduced motion: the splash is never shown, so nothing plays.
   A click or any key skips everything (the splash's own handlers). */
const _AW_SEQ_MS = { subtle: [800, 1000, 2200], standard: [1000, 1600, 3600], playful: [1200, 1800, 4400] };
function animOpeningMode() { try { return animLook().opening; } catch (e) { return 'daily'; } }
/** The splash (body.html) reads the mode before any script has the state: keep its copy in step (called after each render too, 06-core-seen.js). */
function animOpeningModeSync() { try { const m = animOpeningMode(); if (localStorage.getItem('dashboard-opening-mode') !== m) localStorage.setItem('dashboard-opening-mode', m); } catch (e) { /* storage blocked */ } }
/** The part of the day for the scene's light: dawn, day, dusk or night (the clock in the user's zone). */
function animTimeOfDay() {
  let h = 12;
  try { h = Clock.parts(Clock.now()).h; } catch (e) { h = new Date().getHours(); }   // clock-ok: fallback before the clock loads
  return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
}
/**
 * The scenes this place's opening may show today and where its rotation is: { mine, pin, first, next } or null. The one rule for the opening
 * itself (animOpeningScene) and for what is prepared ahead of it (animOpeningPeek): two rules prepared one scene and played another.
 */
function _awCandidates(w) {
  const day = todayStr(), look = animLook();
  const eligible = animItems({ slot: 'opening', look }).filter(x => x.full && x.county && !look.block.includes(x.ref) && _animFitsLevel(x, _agLevel()) && _awWhen(x, day, w.id));
  let mine = animUkRotationPool(eligible, { county: w.id, ukTown: w.town, ukLat: w.lat, ukLon: w.lon }, 0);
  const arrival = typeof animLocationArrivalState === 'function' ? animLocationArrivalState(w) : null;
  const exact = mine.filter(x => x.ukTown && String(x.ukTown).toLowerCase() === String(w.town || '').toLowerCase());
  if (arrival && arrival.exactRemaining > 0 && exact.length) mine = exact;
  if (!mine.length) return null;
  // Where the rotation is, per place: synced, so the other computer shows the next scene, not the same one (06-core-seen.js).
  const last = String(seenGet('openingLast', w.id) || '');
  const signature = mine.find(x => x.signature), pool = _awByPlace(mine), previous = pool.findIndex(x => x.ref === last);
  return { mine, pin: mine.find(x => look.pin && x.ref === look.pin.opening), first: mine.find(x => x.ukTown === w.town) || signature || mine[0],
    next: pool[(previous >= 0 ? previous + 1 : Math.max(0, pool.indexOf(signature) + 1)) % pool.length] };
}
/**
 * Signature on arrival; subsequent openings advance through the county's scenes. ready: the ref of the scene whose picture is already on
 * screen (the bootstrap still, src/body.html): it goes first when it is one of today's, so what was prepared is what plays.
 */
function animOpeningScene(w, rotate, ready) {
  const c = w ? _awCandidates(w) : null;
  if (!c) return { it: null, origin: '' };
  const it = c.pin || (rotate ? c.mine.find(x => ready && x.ref === ready) || c.next : c.first);
  seenSet('openingLast', w.id, it.ref);
  const site = it.site || it.label.replace(new RegExp(', ' + w.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '');
  const county = ukCounty(it.county);
  const area = county ? county.name : it.ukLocality || '';
  return { it, origin: !area || site.includes(area) ? site : site + ' · ' + area };
}
/**
 * The refs the next opening will most likely show (no side effects: the rotation is only read), for the scene host to
 * prepare in idle time (78-scene-host.js sceneHostPrepareSoon): the pin, else the next in the county's rotation and the
 * first-of-the-day local intro; anywhere else today's opening. Composed scenes only (the others need no bake).
 */
function animOpeningPeek() {
  try {
    if (!_awOn() || animOpeningMode() === 'off') return [];
    if (typeof a3dOn === 'function' && a3dOn()) return [];   // the opening is in 3D: no drawn scene to bake
    const composed = (r) => { const it = r && animItem(r); return !!(it && it.composed); };
    const w = typeof animUkWhere === 'function' ? animUkWhere() : null;
    if (!w) { const it = animToday('opening'); return it && composed(it.ref) ? [it.ref] : []; }
    const c = _awCandidates(w);
    if (!c) return [];
    return [...new Set(c.pin ? [c.pin.ref] : [c.next.ref, c.first.ref])].filter(composed);
  } catch (e) { return []; }
}
/** Round-robin over places (ukPlace, else the item itself): A1 B1 C1 A2 B2 C2 ... */
function _awByPlace(items) {
  const groups = new Map();
  for (const it of items) { const k = it.ukPlace || it.ref; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
  const lists = [...groups.values()], out = [];
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}
function animOpeningPlace(it, w) { return w && (w.town || w.name) || ''; }
/** Keep arrivals on the actual city when its enabled artwork exists. */
function animOpeningExactScene(tx, arrival) {
  if (!tx || !arrival || arrival.exactRemaining <= 0) return;
  const look = animLook(), ctx = animCtx();
  const exact = animItems({ slot: 'opening', look }).filter(it => it.pack === tx.it.pack && !look.block.includes(it.ref) && _animFitsLevel(it, _agLevel())
    && ((tx.placeField && it[tx.placeField] === tx.id) || it.usPlace === tx.id || it.asiaPlace === tx.id || (it.txTown && it.txTown.toLowerCase() === tx.name.toLowerCase()))
    && _animWhen(it, todayStr(), ctx));
  if (!exact.length) return;
  const key = tx.cc + '-' + tx.id;
  const last = String(seenGet('openingExact', key) || '');
  tx.it = exact[(exact.findIndex(it => it.ref === last) + 1) % exact.length];
  seenSet('openingExact', key, tx.it.ref);
}
function animOpeningLocation(w, tx) {
  if (w) return w;
  const loc = APP_CONFIG.location;
  if (tx) return { id: (tx.cc || 'place') + ':' + (tx.id || tx.name).toLowerCase(), town: tx.name, cc: tx.cc || '',
    lat: loc && loc.lat, lon: loc && loc.lon };
  if (APP_CONFIG.locationMode && loc && loc.name) return { id: (loc.countryCode || 'place') + ':' + loc.name.toLowerCase(), town: loc.name, cc: loc.countryCode || '', lat: loc.lat, lon: loc.lon };
  try {
    const world = typeof animWorldWhere === 'function' ? animWorldWhere() : null;
    const city = world && typeof trCity === 'function' ? trCity(world.city) : null;
    if (city) return { id: city.cc + ':' + city.id, town: city.name, cc: city.cc, lat: city.lat, lon: city.lon };
  } catch (e) { /* No inferred travel location. */ }
  return null;
}
function _awWhen(it, day, county) { try { return typeof it.when !== 'function' || !!it.when(day, Object.assign(animCtx(), { county })); } catch (e) { return false; } }

/** A date-based holiday or special event, following (never replacing) the
 * county welcome. The registry still enforces blocks, packs and intensity.
 * County rotations themselves have priority 1 and do not become an event. */
function animOpeningEvent() {
  const it = animSpecialPick('opening', todayStr(), animLook(), Object.assign(animCtx(), { level: _agLevel() }));
  return it && !it.county && !it.city && (it.priority || 1) >= 2 ? it : null;
}
function animOpeningEventHtml(it, tod) { return animOpeningStageHtml(it, animSeasonOf(todayStr()), tod); }

/* ---------- the fallback: a full-screen seasonal landscape (no drawn county scene yet) ----------
   Rolling hills in the season's colours under the sky of the hour, drifting clouds, birds, a few
   trees; its motion classes live in 71-anim-wire.css (x-awf-*), so it needs no pack. */
const _AWF_SEASON = {
  spring: { hills: ['#9fc48a', '#7fae6a', '#5f9150'], tree: ['#6f9f4f', '#f2c6d6'], field: '#8cbc6a' },
  summer: { hills: ['#a7c07a', '#86a85a', '#5f8a3e'], tree: ['#4f7f3a', '#6f9f4a'], field: '#d8c070' },
  autumn: { hills: ['#c9b07a', '#b08a52', '#7f6a3a'], tree: ['#c8702a', '#e0a040'], field: '#c89a52' },
  winter: { hills: ['#dfe6ee', '#c7d2de', '#a8b6c6'], tree: ['#6a6070', '#8a8494'], field: '#eef2f6' },
};
const _AWF_SKY = { dawn: ['#5a6aa6', '#e8a8a0', '#ffd9a6'], day: ['#5f97d4', '#a9cbea', '#e8f1f6'], dusk: ['#3c4680', '#c07a9a', '#f5b07a'], night: ['#0d1430', '#1f2a5a', '#3a4a7a'] };
function animOpeningFallbackHtml(season, tod) {
  const S = _AWF_SEASON[season] || _AWF_SEASON.summer, K = _AWF_SKY[tod] || _AWF_SKY.day, night = tod === 'night';
  const id = 'awf' + Math.floor(Math.random() * 1e6).toString(36);
  const hill = (y, a, c, k) => `<path fill="${c}" d="M-160 900V${y}C${200 + k} ${y - a} ${500 + k} ${y + a * 0.4} ${820 + k} ${y - a * 0.3}S${1400 + k} ${y + a * 0.5} 1760 ${y - a * 0.6}V900z"/>`;
  const tree = (x, y, s) => `<path fill="#3e3228" d="M${x - 5 * s} ${y}h${10 * s}v${-60 * s}h${-10 * s}z"/><g class="x-awf-sway" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y - 80 * s}" r="${36 * s}" fill="${S.tree[0]}"/><circle cx="${x - 22 * s}" cy="${y - 62 * s}" r="${24 * s}" fill="${S.tree[0]}"/><circle cx="${x + 14 * s}" cy="${y - 96 * s}" r="${20 * s}" fill="${S.tree[1]}"/></g>`;
  const cl = (x, y, s, d) => `<g class="x-awf-drift" style="--ad:${50 + d}s;--d:-${d}s"><g fill="${night ? '#3a4470' : '#fff'}" opacity="${night ? 0.6 : 0.9}"><ellipse cx="${x}" cy="${y}" rx="${150 * s}" ry="${24 * s}"/><circle cx="${x - 50 * s}" cy="${y - 20 * s}" r="${40 * s}"/><circle cx="${x + 10 * s}" cy="${y - 36 * s}" r="${54 * s}"/><circle cx="${x + 70 * s}" cy="${y - 16 * s}" r="${36 * s}"/></g></g>`;
  const bird = (x, y, d) => `<g class="x-awf-glide" style="--d:-${d}s"><path fill="none" stroke="#2c2f3a" stroke-width="4" stroke-linecap="round" d="M${x} ${y}q10-10 20 0q10-10 20 0"/></g>`;
  let stars = '';
  if (night) for (let i = 0; i < 60; i++) stars += `<circle cx="${(i * 263) % 1600}" cy="${(i * 97) % 380}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity=".8"/>`;
  const sx = tod === 'day' ? 1180 : 820, sy = tod === 'day' ? 200 : 470;
  const orb = night ? `<circle cx="1180" cy="190" r="46" fill="#f4f1e0"/><circle cx="1200" cy="178" r="42" fill="${K[0]}"/>`
    : `<circle class="x-awf-glow" cx="${sx}" cy="${sy}" r="260" fill="url(#${id}g)"/><circle cx="${sx}" cy="${sy}" r="52" fill="#fff6dc"/>`;
  return `<span class="anim-scene ap-art ap-full sz-fill is-live ap-fallback tod-${tod}" aria-hidden="true"><svg class="as ap-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`
    + `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K[0]}"/><stop offset=".6" stop-color="${K[1]}"/><stop offset="1" stop-color="${K[2]}"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1600" height="900" fill="url(#${id}s)"/>${stars}${orb}${cl(320, 220, 1.4, 4)}${cl(1000, 150, 1.1, 18)}${cl(1450, 300, 0.9, 30)}`
    + `<g class="x-awf-par">${hill(560, 60, S.hills[0], 0)}</g>${hill(640, 70, S.hills[1], 160)}${tree(300, 640, 1.2)}${tree(1260, 620, 1)}${tree(1360, 640, 0.8)}${hill(740, 60, S.hills[2], -120)}${tree(140, 800, 1.8)}`
    + `<path fill="${S.field}" opacity=".5" d="M-160 900C300 820 900 800 1760 860V900z"/>${night ? '' : bird(700, 300, 0) + bird(760, 330, 3) + bird(820, 290, 6)}`
    + (night ? '<rect width="1600" height="900" fill="#0b1030" opacity=".25"/>' : '') + `</svg></span>`;
}

/** A full-screen stage for ANY opening item: a full scene fills the screen as drawn; a 64-unit one (a core, festival, world or Texas opening) gets the seasonal landscape of the hour behind it and is drawn LARGE in the middle, with a soft glow in its colour. So every opening is full screen. */
function animOpeningStageHtml(it, season, tod) {
  if (it.full) return animItemHtml(it, { size: 'fill', live: true, tod });
  return animOpeningFallbackHtml(season, tod) + `<div class="od-seq-stage"><div class="od-seq-stage-glow"></div><div class="od-seq-stage-art">${animItemHtml(it, { size: 'hero', live: true, tod })}</div></div>`;
}

/*
 * The director. Every stage waits for what it shows, and the clock of a stage starts when its picture is there:
 *   brand    until the scene is staged (chosen once this browser has the state: _awStateReady)
 *   welcome  over the scene, or, while the scene is still being made, over that scene's own live sky (02-splash.css)
 *   scene    only once there is a picture of it. One that is not there _AW_SEQ_LATE_MS after the welcome is given up: the welcome fades
 *            into the app (what was made is kept, so the next load has it)
 *   event    a matching holiday: a full scene of its own is faded in over this one; small (64-unit) art sits on this scene as its emblem
 * ctl.hold(ms) re-arms the splash's safety timer at each stage, so a slow start never cuts the scene off half way.
 */
function animOpeningSequence() {
  animOpeningModeSync();
  const ctl = window.__odOpening, sp = document.getElementById('od-splash');
  if (!ctl || !ctl.hold || !sp || ctl.gone()) return false;   // the short brand opening only (or nothing)
  const done = () => { try { ctl.out(false); } catch (e) { sp.remove(); } };
  if (!_AW_SEQ_MS[_agLevel()] || !_awOn() || animOpeningMode() === 'off') { done(); return false; }
  const alive = () => sp.isConnected && !ctl.gone();
  const wait = (t, fn) => setTimeout(() => { if (alive()) fn(); }, Math.max(0, t));
  const keep = (t) => { if (typeof ctl.keep === 'function') ctl.keep(t); };
  // a world scene plays on the game engine (79-world-7stage-0core.js): when the likely next opening is one (the place known from
  // before), the engine's decode and parse (a few hundred ms) runs now, during the brand and the location wait, not in the middle of
  // the scene's bake; any other opening never loads it (a world scene chosen after all loads it with its bake; the canvas renderer
  // takes the scene if the stage is not ready in time)
  try {
    if (typeof worldStagePreload === 'function' && typeof animOpeningPeek === 'function' && animOpeningPeek().some((r) => { const it = animItem(r); return !!(it && it.world === 3); })) worldStagePreload();
  } catch (e) { /* the canvas renderer plays */ }
  if (typeof a3dOn === 'function' && a3dOn()) a3dLoad().catch(() => { /* the drawn scene plays */ });   // the 3D scenes' script, during the brand
  // Start during the brand splash; select artwork only after a fresh fix or
  // the bounded fallback. The load handler shares this same location request.
  const locationReady = typeof dashboardLocationBeforeOpening === 'function' ? dashboardLocationBeforeOpening() : null;
  const firstRun = () => !APP_CONFIG.onboardedAt && typeof _serverAvailable !== 'undefined' && _serverAvailable && typeof getAllItems === 'function' && !getAllItems().length;
  // The scene is chosen and mounted as soon as the location and the state are known, DURING the brand: the stage is invisible until
  // od-st-hello, and its canvas bakes and warms up there (78-scene-host.js, 78-scene-canvas.js warmUp).
  const staged = Promise.all([Promise.resolve(locationReady).catch(() => false), _awStateReady()])
    .then(() => new Promise((res) => requestAnimationFrame(res)))   // (a tab opened in the background plays its opening when it is first seen)
    .then(() => { try { return alive() && !firstRun() && _awOn() && animOpeningMode() !== 'off' ? _awOpeningStage(sp) : null; } catch (e) { return null; } });
  const play = (st) => {
    const lv = _agLevel(), ms = _AW_SEQ_MS[lv] || _AW_SEQ_MS.standard, { box } = st;
    if (st.film) { st.film.job.late(); st.film.job.play(); }   // not built yet: the drawn scene takes over, and is waited for like any other
    const three = !!st.film && !st.film.job.el.classList.contains('is-old');
    const helloMs = three ? st.film.helloMs : st.helloMs, sceneMs = three ? st.film.sceneMs : ms[2];
    if (st.film && !three) { box.classList.remove('has-3d'); if (st.film.cap) box.querySelector('.od-seq-origin').textContent = st.cap; }
    keep(helloMs + _AW_SEQ_LATE_MS + 4000);
    sp.style.setProperty('--od-hello-ms', helloMs + 'ms');
    sp.style.setProperty('--od-scene-ms', sceneMs + 'ms');
    sp.classList.add('od-st-hello');
    const restart = () => { try { if (typeof sceneHostRestartClock === 'function') sceneHostRestartClock(sp); } catch (e) { /* the scene keeps its clock */ } };
    const shownAtHello = _awScenePictured(box);
    if (shownAtHello) restart();
    // when the opening played (tomorrow's is prepared at this time of day: 78-scene-host.js _schPrepList)
    try { localStorage.setItem('freeflo-opening-at', String(typeof Clock !== 'undefined' && Clock.now ? Clock.now() : Date.now())); } catch (e) { /* storage blocked */ }   // clock-ok: the app clock
    // the bootstrap still (src/body.html) goes once the scene itself has faded in over it, never on a timer
    _awSceneReady(box, 30000, (pictured) => { if (!alive()) return; if (pictured && !shownAtHello) restart(); wait(1000, () => { if (_awScenePictured(box)) _awBootDone(sp, false); }); });
    wait(helloMs, () => _awSceneReady(st, _AW_SEQ_LATE_MS, (pictured) => {
      if (!alive()) return;
      if (!pictured) { done(); return; }
      keep(sceneMs + 6000);
      // Read once, here: a holiday's full scene follows this one, its small art joins this one as the emblem (never the same scene twice).
      let event = _awOn() ? animOpeningEvent() : null;
      if (event && event.ref === sp.getAttribute('data-od-scene')) event = null;
      if (three && st.film.special) event = null;   // a special day's or the Vale's own film stands alone
      const event3d = three && event && a3dHasEvent(event) ? event : null;
      if (event3d) event = null;
      if (event && !event.full) {
        const em = document.createElement('div'); em.className = 'od-seq-emblem';
        em.innerHTML = animItemHtml(event, { size: 'hero', live: true, tod: animTimeOfDay() });
        box.appendChild(em); sp.setAttribute('data-od-event', event.ref); event = null;
      }
      sp.classList.add('od-st-scene');
      if (!three) _awSteady(box, alive);
      // a holiday follows in 3D too when it has a scene: built behind this one while its last frame holds
      let next = null;
      if (event3d) wait(sceneMs - 1500, () => {
        if (performance.now() - ctl.t0() > 11000 || !_awOn()) return;   // (not when the start was slow)
        const b = document.createElement('div'); b.className = 'od-seq od-seq-event od-seq-wait has-3d'; b.innerHTML = '<div class="od-seq-bg"></div>'; sp.appendChild(b);
        const job = a3dEventStage(b.firstChild, event3d, () => animOpeningEventHtml(event3d, animTimeOfDay()));
        if (job) next = { box: b, job }; else b.remove();
      });
      wait(sceneMs, () => {
        if (next) {
          next.job.late(); next.job.play();
          next.box.insertAdjacentHTML('beforeend', `<div class="od-seq-cap"><span class="od-seq-origin">${esc(event3d.site || event3d.label)}</span><span class="od-seq-skip">Click or press any key to skip</span></div>`);
          next.box.classList.remove('od-seq-wait'); setTimeout(() => box.remove(), 600); sp.setAttribute('data-od-event', event3d.ref);
          keep(8000);
          wait(4600, done); return;
        }
        // Keep the same splash and skip handlers. A skipped/removed splash
        // cannot start the event because wait() checks alive() before running.
        if (!event || !_awOn()) { done(); return; }
        const eventBox = document.createElement('div'); eventBox.className = 'od-seq od-seq-event';
        eventBox.innerHTML = `<div class="od-seq-bg">${animOpeningEventHtml(event, animTimeOfDay())}</div><div class="od-seq-cap"><span class="od-seq-origin">${esc(event.site || event.label)}</span><span class="od-seq-skip">Click or press any key to skip</span></div>`;
        sp.appendChild(eventBox);
        sp.setAttribute('data-od-event', event.ref);
        wait(900, () => box.remove());   // (it fades in over the scene: the scene stays under it until then)
        keep(8000);
        wait(900 + (_AW_OPEN_MS[lv] || _AW_OPEN_MS.standard), done);
      });
    }));
  };
  staged.then((st) => {
    if (!alive()) return;
    // the first-run set-up (a new data folder): nothing in front of it
    if (!st || firstRun()) { done(); return; }
    const ms = _AW_SEQ_MS[_agLevel()] || _AW_SEQ_MS.standard;
    keep(12000);
    wait(ms[0] - (performance.now() - ctl.t0()), () => {
      // Once a day for the person, not per computer: already played today on another one, the brand fades into the app.
      _awOpeningSeenElsewhere(ctl.day, (elsewhere) => {
        if (!alive()) return;
        if (elsewhere) { done(); return; }
        if (typeof seenMarkDay === 'function') seenMarkDay('opening', ctl.day);
        _awSceneReady(st, st.film ? _AW_FILM_READY_MS : _AW_SEQ_READY_MS, () => { if (alive()) play(st); });
      });
    });
  }).catch(done);
  return true;
}
/** Resolves once the opening can be chosen: at once when this browser has a copy of the state, else when the file is read (or after a while). */
function _awStateReady() {
  const has = () => (typeof state !== 'undefined' && state && state._lastSave > 0) || typeof _uiSharedBooted === 'undefined' || _uiSharedBooted;
  if (has()) return Promise.resolve();
  const t0 = performance.now();
  return new Promise((res) => { const check = () => { if (has() || performance.now() - t0 > _AW_SEQ_SEEN_MS) res(); else setTimeout(check, 40); }; check(); });
}
/** Is there a picture of every composed scene in el: live (sc-ready), its kept still (sc-shown), or its SVG? (Any other art always has one.) */
function _awScenePictured(el) {
  try {
    if (![...el.querySelectorAll('.od-3d')].every(h => h.classList.contains('is-ready') || h.classList.contains('is-old'))) return false;   // a 3D film still being built
    return [...el.querySelectorAll('.ap-composed[data-anim]')].every(h => h.classList.contains('sc-ready') || h.classList.contains('sc-svg-fallback') || h.classList.contains('sc-shown')); } catch (e) { return true; }
}
/**
 * A machine that cannot play the scene smoothly shows it as a picture: when the frames after it appears come slower than _AW_STEADY_MS
 * (the median), its renderer rests on the frame it has, and the slow pull-back (css, on the compositor) carries the shot.
 */
const _AW_STEADY_MS = 60;
function _awSteady(box, alive) {
  const gaps = []; let last = 0;
  const tick = (t) => {
    if (!alive() || !box.isConnected) return;
    if (last) gaps.push(t - last);
    last = t;
    if (gaps.length < 9) { requestAnimationFrame(tick); return; }
    const med = gaps.slice(1).sort((a, b) => a - b)[4];
    if (med > _AW_STEADY_MS && typeof sceneHostRest === 'function') sceneHostRest(box);
  };
  requestAnimationFrame(tick);
}
/**
 * cb(true) when the full opening already played today on another of your computers
 * (state.seen.opening, 06-core-seen.js). The splash decided to hold on this browser's own copy
 * (dashboard-opening-day), before any script had the state: wait a little for the state file
 * (at most _AW_SEQ_SEEN_MS), then ask it. "Every load" never asks.
 */
const _AW_SEQ_SEEN_MS = 1500;
function _awOpeningSeenElsewhere(day, cb) {
  if (typeof seenDay !== 'function') { cb(false); return; }
  const t0 = performance.now();
  const check = () => {
    if (animOpeningMode() === 'every') { cb(false); return; }   // (asked each time: the mode itself may arrive with the state)
    const booted = typeof _uiSharedBooted === 'undefined' || _uiSharedBooted;
    if (booted || performance.now() - t0 > _AW_SEQ_SEEN_MS) { let seen = false; try { seen = seenDay('opening', day); } catch (e) { seen = false; } cb(seen); return; }
    setTimeout(check, 80);
  };
  check();
}
/* ---------- the bootstrap still (docs/dev/WORLD_LOAD.md 5) ----------
   The next opening's first frame, small (WebP, at most _AW_BOOT_MAX_BYTES as a data URL), kept in localStorage after the idle prepare
   (78-scene-host.js, job.boot). src/body.html paints it behind the brand while the app script parses (2-3 s on a typical machine), so
   the scene is there from the first painted frame; the live scene fades in over it at the welcome. Another scene chosen: it fades out. */
const _AW_BOOT_KEY = 'freeflo-opening-still', _AW_BOOT_MAX_BYTES = 250 * 1024, _AW_BOOT_W = 960;
/** Keep the next opening's first frame for the bootstrap: ref, canvas (the frame at the base moment), at (the moment it shows, ms). */
function animOpeningBootKeep(ref, canvas, at) {
  if (!ref || !canvas || !canvas.width || typeof FileReader !== 'function') return;
  const k = Math.min(1, _AW_BOOT_W / canvas.width), w = Math.max(1, Math.round(canvas.width * k)), h = Math.max(1, Math.round(canvas.height * k));
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(canvas, 0, 0, w, h);
  const enc = (q) => (typeof c.convertToBlob === 'function' ? c.convertToBlob({ type: 'image/webp', quality: q }) : new Promise((res) => c.toBlob(res, 'image/webp', q)));
  const asUrl = (b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result || '')); fr.onerror = () => res(''); fr.readAsDataURL(b); });
  (async () => {
    for (const q of [0.72, 0.56, 0.4]) {
      const b = await enc(q);
      if (!b || !/^image\/(webp|png|jpeg)$/.test(b.type)) return;
      const url = await asUrl(b);
      if (!url || url.length > _AW_BOOT_MAX_BYTES) continue;
      const when = new Date(Number.isFinite(at) ? at : Date.now());   // clock-ok: the local hour the still was made for
      localStorage.setItem(_AW_BOOT_KEY, JSON.stringify({ ref, made: Date.now(), hour: when.getHours() + when.getMinutes() / 60, w, h, url }));   // clock-ok: its age
      return;
    }
  })().catch(() => { /* none kept */ });
}
/** The bootstrap still goes: faded out now (another scene: now true), or after the welcome's fade-in. */
function _awBootDone(sp, now) {
  const bs = sp && sp.querySelector('.od-boot');
  if (!bs) return;
  bs.classList.add('od-boot-out');
  setTimeout(() => { try { bs.remove(); } catch (e) { /* gone */ } sp.classList.remove('has-boot'); }, now ? 420 : 0);
}
/** How long the brand waits for the scene's picture (then the welcome starts over the scene's sky), and the welcome after its own length. */
const _AW_SEQ_READY_MS = 600, _AW_SEQ_LATE_MS = 5000;
/** How long a 3D film may take to build past the brand before the drawn scene takes over. */
const _AW_FILM_READY_MS = 2500;
/**
 * Calls fn(pictured) once there is a picture of the scene (_awScenePictured), or after maxMs.
 * what: an element, or the stage {box, boot}: its bootstrap still (src/body.html) is a picture of this same scene.
 */
function _awSceneReady(what, maxMs, fn) {
  const el = what && what.box ? what.box : what, boot = !!(what && what.boot), t0 = performance.now();
  const ready = () => boot || _awScenePictured(el);
  if (ready() || typeof requestAnimationFrame !== 'function') { fn(true); return; }
  const check = () => { if (ready()) fn(true); else if (performance.now() - t0 > maxMs) fn(false); else requestAnimationFrame(check); };
  requestAnimationFrame(check);
}
/**
 * Choose the opening's scene and words and put the (still invisible) stage into the splash, so its scene bakes behind the brand.
 * Returns { box, helloMs, boot } (the welcome's length, longer with an arrival egg; boot: the bootstrap still behind it is of this scene).
 */
function _awOpeningStage(sp) {
  const ms = _AW_SEQ_MS[_agLevel()];
  let w = null;
  try { w = typeof animUkWhere === 'function' ? animUkWhere() : null; } catch (e) { w = null; }
  let returning = false;
  if (w) try { returning = localStorage.getItem(_AUK_KEY) === w.id; localStorage.setItem(_AUK_KEY, w.id); } catch (e) { /* private mode */ }   // no second welcome (78-anim-uk.js)
  try { if (typeof animThemeApply === 'function') animThemeApply(); } catch (e) { /* the packs' css is injected there */ }
  // No UK county: in Texas (72-anim-pack-texas.js) the welcome names the town and today's Texas opening is the emblem.
  let tx = null;
  if (!w) try { const t = typeof animTexasWhere === 'function' ? animTexasWhere(animCtx()) : null; const pick = t ? animToday('opening') : null; if (pick && pick.pack === 'texas') tx = { name: t.name, id: t.id, cc: 'US', it: pick, over: 'Texas' }; } catch (e) { tx = null; }
  // A region (71-anim-0region.js: the US in 71-anim-us.js, Asia in 71-anim-asia.js, and every region added since): the town or the
  // region's own unit (state, country...), with today's opening from that region's packs (<id>-*) as the emblem. Two regions can reach
  // the same spot (animRegionsWhere lists them nearest first): the welcome names the match of the region that owns the picked opening.
  // id / cc / placeField let animOpeningExactScene keep a first arrival on that exact city's artwork.
  if (!w && !tx) try {
    const gs = typeof animRegionsWhere === 'function' ? animRegionsWhere(animCtx()) : []; const pick = gs.length ? animToday('opening') : null; const g = pick ? gs.find(m => animRegionOwns(m.region, pick.pack)) : null;
    if (g) { const reg = animRegion(g.region), unit = reg ? g[reg.keys.unit] : ''; tx = { name: g.name, id: g.id || unit, cc: reg ? reg.countryOf(unit) : '', placeField: reg && reg.fields ? reg.fields.place : '', it: pick, over: g.over }; }
  } catch (e) { tx = null; }
  const openingPoint = animOpeningLocation(w, tx);
  const arrival = openingPoint && typeof animLocationArrivalState === 'function' ? animLocationArrivalState(openingPoint) : null;
  try { animOpeningExactScene(tx, arrival); } catch (e) { /* location artwork unavailable */ }
  const helloMs = ms[1] + (arrival && arrival.egg ? arrival.egg.extraMs : 0);
  if (arrival && arrival.pending) returning = false;
  // Anywhere else: today's opening from any pack (core, seasons, world ...), on the same full-screen stage.
  let gen = null;
  if (!w && !tx) try { gen = animToday('opening'); } catch (e) { gen = null; }
  const tod = animTimeOfDay(), season = animSeasonOf(todayStr());
  const still = sp.querySelector('.od-boot:not(.od-boot-out)');
  const { it, origin } = animOpeningScene(w, returning, still ? still.getAttribute('data-ref') : '');
  const part = { dawn: 'dawn', day: 'day', dusk: 'evening', night: 'night' }[tod];
  const stageIt = tx ? tx.it : gen;
  const cap = it ? origin : tx ? (tx.it.full ? tx.it.site || tx.it.label : tx.over + ' · ' + tx.it.label) : gen ? (gen.full ? gen.site || gen.label : gen.label) : (w ? `${season[0].toUpperCase() + season.slice(1)} · ${w.name}` : `${/^[aeiou]/.test(season) ? 'An' : 'A'} ${season} ${part}`);
  const drawn = () => (it ? animItemHtml(it, { size: 'fill', live: true, tod }) : stageIt ? animOpeningStageHtml(stageIt, season, tod) : animOpeningFallbackHtml(season, tod));
  // in 3D when this computer can (78-anim-openings3d.js): the drawn scene is made only if it is needed after all
  const three = typeof a3dOn === 'function' && a3dOn(), art = three ? '' : drawn();
  const box = document.createElement('div'); box.className = 'od-seq';
  // The arrival budget (78-anim-uk.js) decides the regional "Welcome to"; without it (a stripped-down load) a region's match still gets it.
  box.innerHTML = `<div class="od-seq-bg">${art}</div><div class="od-seq-shade"></div>`
    + `<div class="od-seq-title${arrival && arrival.egg ? ' has-egg' : ''}">${openingPoint ? ((arrival ? arrival.remaining > 0 : !w && !!tx) ? '<span class="od-seq-over">Welcome to</span>' : '') : '<span class="od-seq-over">Welcome back</span>'}${openingPoint ? `<span class="od-seq-place">${esc(openingPoint.town || openingPoint.name)}</span>` : ''}${arrival && arrival.egg ? `<span class="od-seq-egg"><b>${esc(arrival.egg.title)}</b><span>${esc(arrival.egg.detail)}</span></span>` : ''}</div>`
    + `<div class="od-seq-cap"><span class="od-seq-origin">${esc(cap)}</span><span class="od-seq-skip">Click or press any key to skip</span></div>`;
  sp.appendChild(box);
  let film = null;
  if (three) {
    box.classList.add('has-3d');
    film = a3dStage({ el: box.querySelector('.od-seq-bg'), it: it || stageIt, point: openingPoint, old: drawn, extraMs: arrival && arrival.egg ? arrival.egg.extraMs : 0 });
    if (film && film.cap) box.querySelector('.od-seq-origin').textContent = film.cap;
    try { localStorage.removeItem(_AW_BOOT_KEY); _awBootDone(sp, true); } catch (e) { /* none */ }   // the drawn still belongs to the drawn scene
  }
  // the bootstrap still (src/body.html) of another scene than the one chosen goes now; the same scene's stays until the welcome
  let boot = false;
  try { const bs = sp.querySelector('.od-boot'), shown = it || stageIt; boot = !!(!three && bs && shown && bs.getAttribute('data-ref') === shown.ref); if (bs && !boot) _awBootDone(sp, true); box.classList.toggle('has-still', boot); } catch (e) { /* none */ }
  if (openingPoint && arrival) animLocationArrivalState(openingPoint, true);
  sp.setAttribute('data-od-county', w ? w.id : '');
  sp.setAttribute('data-od-scene', it ? it.ref : stageIt ? stageIt.ref : 'fallback');
  return { box, helloMs, boot, film, cap };
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const run = () => { try { animOpeningSequence(); } catch (e) { const c = window.__odOpening; if (c) c.out(false); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else setTimeout(run, 0);
}

/* ---------- story and page transitions ---------- */
function _awTx(slot, fallback) {
  const it = animToday(slot);
  const k = it && it.tx && typeof it.tx.kind === 'string' ? it.tx.kind : fallback;
  return /^[a-z-]{1,16}$/.test(k) ? k : fallback;
}
function animStoryTx() { return _awOn() ? _awTx('story-transition', 'fade') : 'none'; }
function animPageTx() { return _awOn() && _agLevel() !== 'subtle' ? _awTx('page-transition', 'fade') : 'fade'; }

/* ---------- the sky ---------- */
function animSkyMomentNow() {
  const now = Clock.now(), c = animCtx();
  if (c.lat != null && c.lon != null) return almSkyMoment(now, c.lat, c.lon);
  const h = Clock.parts(now).h;
  return h < 6 || h >= 21 ? 'night' : 'day';
}
/** The special sky now (sunrise, sunset, tonight's moon, a shower, the aurora, a festival), or null. */
function animSkyAccentItem() {
  if (!_awOn()) return null;
  return animSpecialPick('sky', todayStr(), animLook(), Object.assign(animCtx(), { level: _agLevel(), moment: animSkyMomentNow(), now: Clock.now() }));
}
function animSkyAccentRef() { try { const it = animSkyAccentItem(); return it ? it.ref : ''; } catch (e) { return ''; } }
/** The accent's markup for briefSkyHtml: trusted (registry art only), aria-hidden. */
function animSkyAccentHtml() {
  let it = null;
  try { it = animSkyAccentItem(); } catch (e) { it = null; }
  if (!it) return '';
  const kind = it.tags.includes('moon') ? 'moon' : it.tags.includes('sunrise') || it.tags.includes('sunset') ? 'sun' : 'extra';
  return `<span class="ap-sky-accent" data-ap-sky="${kind}">${animItemHtml(it, { size: 'lg', live: true })}</span>`;
}

/* ---------- empty and loading ---------- */
/** Today's empty-state art: it plays the first time in a view, then draws still. */
function animEmptyArtHtml() {
  try {
    const it = animToday('empty-loading');
    if (!it) return '';
    const live = _awOn() && _awEntryOnce('empty');
    return animItemHtml(it, { size: 'lg', live, reduced: !live });
  } catch (e) { return ''; }
}
/** The loading art (a story while it loads). */
function animLoadingHtml(cls) {
  try {
    const it = animToday('empty-loading');
    if (!it) return '';
    const on = _awOn();
    return `<div class="ap-loading ${cls ? String(cls).replace(/[^a-z0-9 -]/gi, '') : ''}" aria-hidden="true">${animItemHtml(it, { size: 'xl', live: on, reduced: !on })}</div>`;
  } catch (e) { return ''; }
}
