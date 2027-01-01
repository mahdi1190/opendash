/* ============================================================
   THE UNDERSTORY, hooks: where the garden's ordinary jobs meet the story.
     usStoryPlace(id)         {x, y, ok, exact}: a story place on this map. The map's own storyPlaces first, then a thing of that id, then the
                         nearest thing of a like kind (the lists are in 94-garden-zz-story-2data.js). The only place in the code that looks.
     jobs                dig, plant, harvest, fish, mend, build, cook, post, letter, photo, read, walk, lamp. Each is reported by KIND (usDo({o: 'job'}));
                         the host's page decides whether anything turned up (_usJobRoll) and tells only the person who did it.
     prompts             a scene at its place; a lamp held low; "Stay up a bit" on a seat at dusk
     each second         94-garden-zz-story-1state.js's tick, then who is standing where. Nothing at all on a frame.
   Shared functions are wrapped from here, once, at load: nobody else's file is changed.
   ============================================================ */
const _ush = { at: '', memo: new Map(), wrapped: false, asked: false, wl: null, spots: new Set(), near: '', mode: '', nightAt: 0, said: '' };

/* ---------- places ---------- */
/** Your hands are full: a line in the water, a friend's landing net, or something held up over your head. The card about the two stories waits for a quiet moment. */
function _ushHands() { return !!(_gw.fishing || (typeof gardenFishNetOn === 'function' && gardenFishNetOn()) || (typeof _gmo !== 'undefined' && _gmo.g) || (window.Vale3D && Vale3D.cine)); }
/** An evening is about to strike, or its sky is still lit: no card comes between you and it. */
function _ushEve() { try { const E = typeof eveNow === 'function' && eveNow(); return !!E && E.u > -90 && !_evOver(E); } catch (e) { return false; } }
function _usKindAt(ids) {
  let L = []; try { L = gardenAffordThings(); } catch (e) { return null; } const g = _usHomeSpot();
  for (const k of ids) { let b = null, bd = 1e9; for (const t of L) { if (t.id !== k && t.kind !== k && !(k.length > 3 && String(t.id).endsWith('-' + k))) continue; const d = (t.id === k ? -1e6 : 0) + Math.hypot(t.x - g.x, t.y - g.y); if (d < bd) { bd = d; b = t; } } if (b) return b; } return null;
}
/** Where the garden you own begins: the anchor the map names, or where you stand. */
function _usHomeSpot() { try { const a = gardenIslandData().anchors, s = a && (a.start || a.home || a.garden); if (s && Number.isFinite(Number(s.x))) return { x: Number(s.x), y: Number(s.y) }; if (Array.isArray(s)) return { x: s[0], y: s[1] }; } catch (e) { /* no map */ } return { x: _gw.px, y: _gw.py }; }
function usStoryPlace(id) {
  let key = ''; try { const D = gardenIslandData(); key = (D.storyPlaces ? 'm' : 'o') + '|' + (D.id || D.v || '') + '|' + (gardenHere().areas || []).length + '|' + (gardenVisitOn && gardenVisitOn() ? 'v' : 'h'); } catch (e) { /* no map yet */ }
  if (_ush.at !== key) { _ush.at = key; _ush.memo.clear(); } const had = _ush.memo.get(id); if (had) return had;
  let r = { x: 0, y: 0, ok: false, exact: false }; const ids = [id, ...((_usData().places[id]) || [])];
  try { const S = gardenIslandData().storyPlaces; if (S) for (const k of ids) { const p = typeof gardenPlaceOfStory === 'function' && gardenPlaceOfStory(k) || S[k]; if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) { r = { x: p.x, y: p.y, layer: p.layer, ok: true, exact: true, id: k }; break; } } } catch (e) { /* not on this map */ }
  if (!r.ok && typeof _gw !== 'undefined' && _gw.on) { const mine = ['gate', 'garden', 'shed'].includes(id), h0 = mine ? _usHomeSpot() : null; let t = _usKindAt(ids); if (t && mine && Math.hypot(t.x - h0.x, t.y - h0.y) > 16) t = null; if (t) r = { x: t.x, y: t.y + .9, ok: true, exact: t.id === id, id: t.id }; else if (mine) { r = { x: h0.x, y: h0.y, ok: true, exact: false, id: '' }; } }
  if (r.ok || typeof _gw !== 'undefined' && _gw.on) _ush.memo.set(id, r); return r;
}
function _usNear(id, r) { const p = usStoryPlace(id); return p.ok && Math.hypot(_gw.px - p.x, _gw.py - p.y) <= r; }

/* ---------- a job was done: did anything turn up? (the host's page) ---------- */
const US_JOB_EASY = Object.freeze({ letter: 2, lamp: 2, read: 2, harvest: 2, photo: 2, post: 3, walk: 3, cook: 3 });
function _usJobRoll(job, tag, fid) {
  if (!US_JOBS.includes(job)) return; const n = Math.min(1e6, (usGet('jb.' + job) || 0) + 1); _usPut('jb.' + job, n);
  const dark = tag === 'host' ? usDark() : _us.on.get(tag) === 1; if (!dark) return;
  const D = _usData(), act = usAct(), wl = usGet('wl') || 0, today = _usToday(); let given = 0; for (const k of usKeys('cd.')) if (usGet(k).d === today) given++; if (given >= 4) return;
  const can = Object.values(D.finds).filter(f => f.job === job && f.act <= act && !usGet('cd.' + f.id) && (!f.water || wl >= f.water) && (!f.need || usGet(f.need)) && (!f.after || _usDone('naming'))); if (!can.length) return;
  const first = !usKeys('cd.').some(k => { const f = D.finds[k.slice(3)]; return f && f.job === job; }), every = US_JOB_EASY[job] || 6;
  if (!(first && n >= 2) && gardenHash('us|' + job + '|' + n + '|' + today) % every) return;
  can.sort((a, b) => a.act - b.act || (gardenHash('us' + a.id) >>> 0) - (gardenHash('us' + b.id) >>> 0)); const f = can.find(x => x.pk && x.pk.some(p => !usHas(p)) && x.act <= act) || can[0];
  _usPut('cd.' + f.id, { d: today, b: tag }); for (const p of f.pk || []) _usLearn(p, '', tag); _usReply(fid, { o: 'say', k: 'find', a: f.id }); if (f.card) setTimeout(usTinCheck, 5000);
}
const US_JOBS = Object.freeze(['dig', 'plant', 'harvest', 'fish', 'mend', 'build', 'cook', 'post', 'letter', 'photo', 'read', 'walk', 'lamp']);
/** You did an ordinary thing. (Never more than one report in a second and a half: a whole bed watered is one job.) */
const _usJobAt = {};
function usJob(k) { if (_usRole() === 'look' || !_wd.on) return; const now = performance.now(); if (now - (_usJobAt[k] || -9999) < 1500) return; _usJobAt[k] = now; if (_usRole() === 'own' && !usGet('act')) return; usDo({ o: 'job', k }); }

/* ---------- listening ---------- */
document.addEventListener('opendash:garden', (ev) => {
  const d = ev.detail || {}; switch (d.kind) {
    case 'plant': usJob('plant'); return; case 'harvest': case 'prune': usJob('harvest'); return; case 'fish': case 'bug': case 'catch': if (d.cm != null || d.kind === 'fish') usJob('fish'); return;
    case 'decor': usJob('build'); if (gardenHash('b' + (_usJobAt.build | 0)) % 2) usJob('mend'); return; case 'craft': case 'land': usJob('mend'); return; case 'dig': case 'tide': usJob('dig'); return;
    case 'museum': case 'show': usJob('read'); return; case 'order': usJob('post'); return; case 'meal': usJob('cook'); return; default:
  }
});
function _usWrap() {
  if (_ush.wrapped) return; _ush.wrapped = true;
  /* eslint-disable no-func-assign */
  const after = (f, then) => function () { const r = f.apply(this, arguments); try { then(r, arguments); } catch (e) { console.error('[story]', e); } return r; };
  if (typeof gpPay === 'function') gpPay = after(gpPay, (r, a) => { if (a[0] === 'dig') usJob('dig'); });
  if (typeof _gpMillGive === 'function') _gpMillGive = after(_gpMillGive, (r) => { if (r > 0) usJob('mend'); });
  if (typeof gardenGateOpen === 'function') gardenGateOpen = after(gardenGateOpen, (r) => { if (r && r.ok) usJob('mend'); });
  if (typeof _wdLetterRead === 'function') { const f0 = _wdLetterRead; _wdLetterRead = function (r) { const first = r && !_wdGet('lr.' + r.id), v = f0.apply(this, arguments); if (first) { usJob('post'); usJob('letter'); } return v; }; }
  if (typeof _glsShoot === 'function') _glsShoot = after(_glsShoot, () => usJob('photo'));
  if (typeof gardenPhotoOpen === 'function') gardenPhotoOpen = after(gardenPhotoOpen, () => usJob('photo'));
  if (typeof gartActRun === 'function') gartActRun = after(gartActRun, (r, a) => { if (!r) return; const id = a[0]; if (id === 'read' || id === 'look') usJob('read'); else if (id === 'sit') usJob('walk'); else if (id === 'photo') usJob('photo'); });
  if (typeof _glhEvent === 'function') { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'us') { _usHostIn(ev); return; } const r = f.apply(this, arguments); if (ev && ev.k === 'leave') _usGuestLeft(); else if (ev && ev.k === 'join' && !ev.lookOnly) for (const o of _usRoster()) _usTell(o, ev.f); return r; }; }
  if (typeof _glvEvent === 'function') { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'us') { _usGuestIn(ev); return; } return f.apply(this, arguments); }; }
  if (typeof gardenFolkActRows === 'function') { const f = gardenFolkActRows; gardenFolkActRows = function (px, py) { const rows = f.apply(this, arguments); try { rows.push(..._usActRows(px, py)); } catch (e) { console.error('[story]', e); } return rows; }; }
  if (typeof _usFolkWrap === 'function') _usFolkWrap(after);
  /* eslint-enable no-func-assign */
}
queueMicrotask(() => { try { _usWrap(); } catch (e) { console.error('[story] could not begin', e); } });   // (listening from the start: a module begins when the 3D world has time for it, and what a friend said until then was lost)
/** A friend went home in the middle of something: the scene no longer waits for them. */
function _usGuestLeft() { const here = new Set(_usGuests().map(g => g.tag)); for (const t of [..._us.on.keys()]) if (!here.has(t)) _us.on.delete(t); const L = _usp.lead; if (L) { for (const t of [...L.in]) if (t !== 'host' && !here.has(t)) L.in.delete(t); if (!L.in.size) _usp.lead = null; } for (const o of _usRoster()) _usTell(o); }

/* ---------- prompts ---------- */
const _usNight = () => { const h = typeof _gsHour === 'function' ? _gsHour() : 12; return h >= 20.5 || h < 5; }, _usDusk = () => { const h = typeof _gsHour === 'function' ? _gsHour() : 12; return h >= 17 || h < 5; };
/** What a lamp held low could show, and when there is anything to hold it to. */
const US_LOWAT = Object.freeze({ bark: ['oak', () => usAct() >= 2], stone: ['stone', () => _usDone('stroke')], calendar: ['mill', () => !!usGet('cd.feedcal')], page: ['hall', () => !!usGet('cd.mount') && usAct() >= 4] });
const US_LOWKIND = Object.freeze(['notice-board', 'wall', 'stones', 'bench', 'signpost', 'milestone', 'log-seat', 'mill', 'chapel']);
const US_WALLKIND = Object.freeze(['potting-shed', 'shed', 'toolshed', 'barn', 'craft-bench', 'workbench']);
const US_SEATKIND = Object.freeze(['bench', 'seat', 'chair', 'swing', 'hammock', 'log-seat', 'stump']);
function _usActRows(px, py) {
  const out = []; if (!usDark() || usSceneBusy() || _usRole() === 'look') return out;
  const at = (p, r) => p && p.ok !== false && Math.hypot(p.x - px, (p.y - py) * 1.3) <= r, row = (key, words, p, pri, run) => out.push({ key: 'us:' + key, act: 'talk', words, name: '', x: p.x, y: p.y, pri, reach: 6, run });
  if (typeof _usStandRows === 'function') out.push(..._usStandRows(px, py));
  for (const s of _usReadyMemo()) { const p = usStoryPlace(s.place); if (at(p, 5)) { row('scene-' + s.id, s.ask || s.who[0] ? 'Stop a while with ' + _usName(s.ask || s.who[0]) : 'Stop a while here', { x: px, y: py - .4 }, 1.4, () => { usScenePlay(s.id); return true; }); break; } }
  if (_usNight()) for (const k of Object.keys(US_LOWAT)) { const [pl, need] = US_LOWAT[k], p = usStoryPlace(pl); if (at(p, 2.6) && need()) { row('low-' + k, 'Hold the lamp low', p, .7, () => { usJob('lamp'); usLampOpen(k); return true; }); break; } }
  let L = null; const things = () => L || (L = gardenAffordThings().filter(t => Math.abs(t.x - px) < 2.4 && Math.abs(t.y - py) < 2.4));
  if (_usNight() && !out.some(r => r.key.startsWith('us:low'))) { const t = things().find(q => US_LOWKIND.includes(q.kind)); if (t && !_ush.spots.has(t.src + t.id)) row('lampat-' + t.id, 'Hold the lamp low', { x: t.x, y: t.y }, -.3, () => { _ush.spots.add(t.src + t.id); usJob('lamp'); _usCue({ sc: { id: 'lamp' } }, 'lampon'); setTimeout(() => { if (!_usp.card) gardenToast('Only the grain, tonight.', { icon: 'lamp' }); }, 900); return true; }); }
  const w = things().find(q => US_WALLKIND.includes(q.kind) || US_WALLKIND.includes(q.id)) || (at(usStoryPlace('shed'), 2.2) ? usStoryPlace('shed') : null); if (w && usKeys('pk.').length) row('wall', 'Look at the Seed Wall', { x: w.x, y: w.y }, .2, () => { usWallOpen(); return true; });
  if (_usDusk() && _usDone("boat")) { const h = _usHomeSpot(), s = things().find(q => US_SEATKIND.includes(q.kind)); if (s && (Math.hypot(s.x - h.x, s.y - h.y) < 26 || _usOwnSeat(s)) && usReady({ now: 1 }).length) row('stayup', 'Stay up a bit', { x: s.x, y: s.y }, .15, () => { const n = usReady({ now: 1 })[0]; if (n) usScenePlay(n.id); return true; }); }
  return out;
}
const _usOwnSeat = (s) => s.src === "decor";
let _usRdT = 0, _usRd = [];
function _usReadyMemo() { const now = performance.now(); if (now - _usRdT > 1500) { _usRdT = now; _usRd = usReady(); } return _usRd; }

/* ---------- each second ---------- */
/** A small leaf after the name of a friend who left the Understory off, so that nobody blurts it out to them. */
function _usLeaves() { if (typeof _gll === 'undefined' || !_gll.actors || !_gll.actors.size) return; const L = usLeafSlots(); for (const [w, A] of _gll.actors) { if (!A || A.me || !A.root) continue; const t = A.root.querySelector('.gll-name'), s = A.n + (L.has(w) ? ' \u2767' : ''); if (t && t.textContent !== s) t.textContent = s; } }
wdMod({
  id: 'understory', visit: true, fun: false,
  begin() { _usWrap(); _ush.wl = null; },
  tick(m) {
    _usTickState(); const r = _usRole(); if (r === 'look') return;
    // the water moved: everyone hears it, and why, in ordinary words
    const wl = usGet('wl') || 0; if (_ush.wl !== null && wl !== _ush.wl && !usSceneBusy()) { if (US_WATER_WHY[wl] && wl > _ush.wl) gardenToast(US_WATER_WHY[wl], { icon: 'waves', timeout: 9000 }); _ush.wl = wl; try { document.dispatchEvent(new CustomEvent('opendash:story-water', { detail: { level: wl } })); } catch (e) { /* none */ } } else if (_ush.wl === null) _ush.wl = wl;
    if (r === 'own' && usMine('on') === undefined && !_ush.asked && _wd.t > 4 && !_gw.moving && !_gw.keys.size && !(typeof _lp !== 'undefined' && _lp.r) && !(typeof gardenFirstStep === 'function' && gardenFirstStep()) && !_wd.talk && !_usOpenElse() && !(typeof _bo !== 'undefined' && _bo.on) && !(typeof vnBusy === 'function' && vnBusy()) && !_ushEve() && !_ushHands()) { _ush.asked = true; usAskCard((v) => { if (typeof _usFolkQuiet === 'function') _usFolkQuiet(); if (v === 1 && !_usDone('boat')) setTimeout(() => usScenePlay('boat', { now: 1 }), 500); }); return; }
    if (typeof _usStandTick === 'function') _usStandTick(m); if (!usDark()) return;
    if (_us.find && !usSceneBusy() && !_usp.card && !_wd.talk && !_gwFishBusy()) _usFindCard(_us.find);
    _usWantWord(m); _usNightTick(m); _usLeaves();
  },
  end() { if (_usp.R) _usRunClose(); usCardClose(); if (typeof usWallClose === 'function') usWallClose(); if (typeof _usStandEnd === 'function') _usStandEnd(); },
});
function _usOpenElse() { if (typeof _gtm !== 'undefined' && _gtm.open) return true; /* (the town map is read in peace) */ try { return !!(document.querySelector('.modal[role="dialog"], .gd-pop.is-open') || typeof _gdp !== 'undefined' && _gdp.pop || _gwFishBusy()); } catch (e) { return false; } }
/** Is anybody here in the middle of something a scene must not break: up on a roof, in the air, on a ride, in the water, in photo mode, or running the roofs? Then it waits. */
function _usAfoot() {
  try {
    if (_tops.on || _lp.r || _rrn.run || gardenRiding() || gardenLensOn() || _gsea.me || _ght.swim) return true;
    for (const A of _gll.actors.values()) if (A.top || A.leap6 || A.bk || A.bkOn != null) return true;
  } catch (e) { /* a part that is not loaded has nobody on it */ }
  return false;
}
/** Someone has something to say: one plain line, once a day. */
function _usWantWord(m) {
  if (usSceneBusy() || _usp.card || _wd.talk || _wd.t < 40) return; const s = _usReadyMemo()[0]; if (!s || s.id === 'boat') { if (s && usMine('boat') === undefined && !_usOpenElse() && !_usAfoot()) usScenePlay('boat', { now: 1 }); return; }
  const k = s.id + m.today; if (usMine('want') === k) return; usMineSet('want', k); const w = s.ask || s.who[0]; gardenToast(w ? `${_usName(w)} would like a word, when you have a minute.` : 'There is something to see, now that the water has gone down.', { icon: 'message-circle', timeout: 9000 });
}
/* ---------- the nights: about one in three, never two running. Everything has a maker and a reason. ---------- */
const US_NIGHTS = Object.freeze([
  ['glint', 1, 'A glint on the mountain follows you.'], ['fourten', 1, 'Perpetua goes by, and slows at the ruin.'], ['gate', 2, 'Somebody is standing at your gate, facing out, not in.'], ['bed', 2, 'Somebody is digging over your bed, tidily, and putting the plants back.'],
  ['frogs', 2, 'All the frogs stop.'], ['feet', 2, 'A trail of wet footprints on your step.'], ['laugh', 2, 'Someone laughs, a long way off, once.'], ['chairs', 2, 'Fennick is dusting your bench, at this hour.'],
  ['cellar', 3, 'A light under the water, seen green through the pool.'], ['hall', 3, 'Two people outside the Hall. One of them has been talking for a long time.'], ['dark', 4, 'The Oak is dark.'], ['oil', 4, 'Someone is oiling the Hatch.'], ['lights', 4, 'The vale leaves its lights off as you walk home.'],
]);
/** You saw it (or, with no picture of it, were told). Said once; and only a night that was seen is used up. */
function usNightSeen(k) {
  const n = US_NIGHTS.find(q => q[0] === k), d = _usToday(); if (!n || _ush.said === k + d) return; _ush.said = k + d; if (_usRole() === 'own') _usPut('sy.night-' + k, d);
  if (k === 'laugh') _usCue({ sc: { id: 'night' } }, 'laughs'); gardenToast(n[2], { icon: 'moon', timeout: 9000 });
}
function _usNightTick(m) {
  if (_usRole() !== 'own' || usMine('quiet') === 1 || !_usNight() || usSceneBusy() || _usp.card || _wd.talk || _gwFishBusy() || _wd.t < 60) return; const nt = usGet('nt'), today = m.today; if (nt && _wdDaysBetween(nt.d, today) < 2) return; if (_ush.nightAt === today) return; _ush.nightAt = today; if (gardenHash('usn|' + today) % 3) return;
  const last = nt && nt.k, can = US_NIGHTS.filter(n => n[1] <= Math.min(4, usAct()) && n[0] !== last && !usGet('sy.night-' + n[0])); const n = can.length ? can[gardenHash('usk|' + today) % can.length] : null; if (!n || usAct() >= 5) return;
  _usPut('nt', { d: today, k: n[0] }); if (!(window.GardenVale3D && GardenVale3D.on())) usNightSeen(n[0]); try { document.dispatchEvent(new CustomEvent('opendash:story-night', { detail: { name: n[0] } })); } catch (e) { /* none */ }
}

/* ---------- settings ---------- */
registerSettingsGroup({
  id: 'garden-understory', title: 'The Understory', icon: 'book-open', order: 63, description: 'The garden’s second story, a mystery for adults. Off until you turn it on. Nothing in the garden is locked behind it.',
  render(el) {
    const again = () => { el.textContent = ''; this.render(el); }, on = usMine('on') === 1;
    el.appendChild(_settingsRow('Turn on the Understory', 'It deals with rape, violence in a marriage, a killing, and a village that kept quiet about them. None of it is shown. You can turn it off at any time.', _settingsSwitch(on, 'Turn on the Understory', (v) => { usMineSet('on', v ? 1 : 0); again(); })));
    if (on) {
      el.appendChild(_settingsRow('Fewer details', 'Keeps the story, and drops the plainest sentences.', _settingsSwitch(usMine('few') === 1, 'Fewer details', (v) => { usMineSet('few', v ? 1 : undefined); })));
      el.appendChild(_settingsRow('Quiet nights', 'Nothing unexplained happens after dark.', _settingsSwitch(usMine('quiet') === 1, 'Quiet nights', (v) => { usMineSet('quiet', v ? 1 : undefined); })));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm'; b.textContent = 'Open the Seed Wall'; b.onclick = () => usWallOpen(); el.appendChild(_settingsRow('The Seed Wall', 'Everything you have learned, on one wall of the potting shed.', b));
    }
    const s = document.createElement('button'); s.type = 'button'; s.className = 'btn btn-sm'; s.textContent = 'Show the numbers'; s.onclick = () => usSupportCard(); el.appendChild(_settingsRow('Somewhere to talk to someone', 'People who will listen, any time.', s));
  },
});
