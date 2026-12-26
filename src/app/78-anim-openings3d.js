/* ============================================================
   OPENING SCENES IN 3D: the page side. The scenes themselves are src/vale3d/85*.js, sent as one script by /api/openings-3d.js
   (server/routes/garden-3d.mjs) and drawn with our own copy of three.js; nothing is asked of any other server.
     a3dOn()                  may a 3D opening play here? (animations on, the setting on, a graphics card that has coped so far)
     a3dSpec(it, o)           what to film: the place, today's date and hour, the sun's times, the weather, the special day
     a3dMount(el, spec, o)    film it inside el. Built in short slices, so the page keeps moving. The drawn scene (o.old) takes over
                              when there is no WebGL, when anything fails, or when it is late (a3dLate). It frees itself as soon as
                              el leaves the page, whether it was playing, waiting or still being built.
   Used by the opening sequence and "Play today's opening" (78-anim-wire.js) and by the gallery (78-anim-gallery.js).
   ============================================================ */
const _A3D_Q = 'freeflo-opening3d', _A3D_WX = { clear: 'clear', partly: 'fair', cloudy: 'cloud', fog: 'fog', drizzle: 'drizzle', rain: 'rain', showers: 'rain', snow: 'snow', thunder: 'storm' };
/** Lengths at each intensity: [the welcome, the scene] ms. The camera moves through both. */
const _A3D_MS = { subtle: [1200, 4900], standard: [1700, 5300], playful: [1900, 7100] };
/** The clock of the gallery's fixed times (with the sun up at 6:12 and down at 19:12). */
const _A3D_AT = { dawn: 6.6, day: 13, dusk: 18.9, night: 22 };
const A3D_SPECIALS = [
  { id: 'first-snow', label: 'First snow', event: 1 }, { id: 'midsummer', label: 'Midsummer dawn', event: 1 }, { id: 'harvest-moon', label: 'Harvest moon', event: 1 },
  { id: 'storm', label: 'Storm', event: 1 }, { id: 'new-year', label: 'New Year’s Eve', event: 1 }, { id: 'blossom', label: 'Spring blossom', event: 1 },
  { id: 'vale-lamp-in-the-woods', label: 'A lamp in the woods', cap: 'Fleetwater Vale, late' }, { id: 'vale-door-left-open', label: 'A door left open', cap: 'Fleetwater Vale, after dark' },
  { id: 'vale-someone-on-the-pier', label: 'Someone on the pier', cap: 'Fleetwater Vale, dusk' }
];
let _a3dV = null, _a3dLoading = null, _a3dGl = null;

/** What this computer managed before: { q: the quality it settled on, late: how many times running it was too slow, no: the day WebGL failed }. */
function _a3dMemo(patch) {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(_A3D_Q) || '{}') || {}; } catch (e) { m = {}; }
  if (patch) { m = Object.assign({}, m, patch); try { localStorage.setItem(_A3D_Q, JSON.stringify(m)); } catch (e) { /* storage blocked */ } }
  return m;
}
function a3dWanted() { try { return animLook().open3d !== false; } catch (e) { return true; } }
function a3dOn(gallery) {
  if (!a3dWanted() || (!gallery && !_awOn())) return false;
  if (_a3dGl === null) _a3dGl = typeof WebGL2RenderingContext === 'function';
  if (!_a3dGl) return false;
  const m = _a3dMemo();
  return !!gallery || !((m.late || 0) >= 3 && m.lateOn && todayStr() < String(m.lateOn)) && m.no !== todayStr();
}
function a3dQuality() {
  const m = _a3dMemo(); if (m.q) return m.q;
  return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 ? 0.7 : 1;
}
/** After a film: one that had to step down starts there for the next month; after that a smooth one may try a step up. */
function a3dLearn(st, from) {
  if (st.ms.length < 90) return; const mid = [...st.ms].sort((a, b) => a - b)[st.ms.length >> 1], m = _a3dMemo();
  if (st.q < from) _a3dMemo({ q: st.q, qOn: Clock.addDays(todayStr(), 30) });
  else if (from < 0.95 && mid < 17.5 && !(m.qOn && todayStr() < String(m.qOn))) _a3dMemo({ q: Math.min(1, from + 0.3) });
}
function a3dLoad() {
  if (_a3dV) return Promise.resolve(_a3dV);
  if (!_a3dLoading) _a3dLoading = new Promise((done, bad) => {
    const boot = () => { try { _a3dV = window.Opening3DBoot(); delete window.Opening3DBoot; done(_a3dV); } catch (e) { bad(e); } };
    if (window.Opening3DBoot) { boot(); return; }   // src/body.html asked for it with the splash
    const el = document.createElement('script'); el.src = '/api/openings-3d.js'; el.async = true;
    el.onload = () => { el.remove(); boot(); };
    el.onerror = () => { el.remove(); bad(new Error('The 3D opening could not be loaded.')); };
    document.head.appendChild(el);
  }).catch(e => { _a3dLoading = null; throw e; });
  return _a3dLoading;
}

/** Resolves once no 3D opening holds the screen (at once when none does, or when its drawn scene has taken over): heavy work for the page under it waits. */
function a3dCalm() {
  const busy = () => { const sp = document.getElementById('od-splash'); return !!(sp && sp.classList.contains('is-hold') && a3dOn() || document.querySelector('.ap-cine.has-3d')) && !document.querySelector('.od-3d.is-old'); };
  return new Promise(done => { const t0 = performance.now(), look = () => { if (!busy() || performance.now() - t0 > 20000) setTimeout(done, performance.now() - t0 > 300 ? 700 : 0); else setTimeout(look, 200); }; look(); });
}

/* ---------- which special day is it? ---------- */
/** 0 new, 0.5 full (a mean month: within a few hours, plenty for a view). */
function _a3dMoon(day) { const p = ((Date.parse(day + 'T20:00:00Z') - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588) % 1; return p < 0 ? p + 1 : p; }
/** The special day laid over the place's own scene, or ''. */
function a3dEvent(day, hour, cond) {
  const md = String(day).slice(5), mo = +md.slice(0, 2), d = +md.slice(3);
  if (md === '12-31' && hour >= 17 || md === '01-01' && hour < 4) return 'new-year';
  if (cond === 'snow') { let first = ''; try { first = _awFirstSnow(); } catch (e) { first = ''; } if (first === day) return 'first-snow'; }
  if (mo === 6 && d >= 20 && d <= 22 && hour >= 3.5 && hour < 9) return 'midsummer';
  if ((mo === 9 && d >= 8 || mo === 10 && d <= 7) && hour >= 18 && Math.abs(_a3dMoon(day) - 0.5) < 0.036) return 'harvest-moon';
  if (mo === 4 && d >= 8 && hour >= 7 && hour < 19 && _a3dSeed(day) % 4 === 0) return 'blossom';
  return '';
}
function _a3dSeed(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 997; }
/** On a few evenings, for someone who keeps a garden in the Vale, the opening is somewhere else. */
function a3dValeNight(day, hour) {
  if (hour < 18 && hour >= 4 || !(typeof state !== 'undefined' && state.garden && state.garden.since)) return null;
  const s = _a3dSeed('vale' + day); if (s % 19) return null;
  return A3D_SPECIALS.filter(x => x.cap)[Math.floor(s / 19) % 3];
}

/* ---------- what to film ---------- */
/** o: { point: {lat, lon, town, name}, here (the scene is where the user is: today's weather and sun), time: 'live' | 'dawn' ..., event } */
function a3dSpec(it, o) {
  o = o || {}; const p = o.point || {}, num = (v) => (v == null || v === '' || !isFinite(+v) ? undefined : +v), at = (v) => { const m = /T?(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] + +m[2] / 60 : undefined; };
  const spec = { ref: it ? it.ref : 'any', label: it ? it.site || it.label : p.town || p.name, name: it ? it.ukTown || it.txTown || it.label : p.town || p.name, tags: it ? it.tags || [] : [], county: it ? it.county || '' : p.id || '', lat: num(it && it.lat) == null ? num(p.lat) : num(it.lat), lon: num(it && it.lon) == null ? num(p.lon) : num(it.lon), date: todayStr() };
  if (o.time && _A3D_AT[o.time]) return Object.assign(spec, { hour: _A3D_AT[o.time], sunrise: 6.2, sunset: 19.2, weather: 'fair', event: o.event || '' });
  let h = 12; try { const q = Clock.parts(Clock.now()); h = q.h + (q.mi || 0) / 60; } catch (e) { h = 12; }
  const w = typeof _bf !== 'undefined' && _bf.weather && _bf.weather.ok ? _bf.weather : null, cond = w && w.current ? w.current.cond : '';
  spec.hour = h; if (w && w.today) { const a = at(w.today.sunrise), b = at(w.today.sunset); if (a != null && b != null && b > a) { spec.sunrise = a; spec.sunset = b; } }
  if (o.here !== false && _A3D_WX[cond]) spec.weather = _A3D_WX[cond];
  spec.event = o.event != null ? o.event : a3dEvent(todayStr(), h, o.here === false ? '' : cond);
  return spec;
}

/* ---------- filming ---------- */
/** o: { old: the drawn scene's html (or a function giving it), seconds, reduce, play, onReady, still } -> { el, ready, play(), late(), stop() } */
function a3dMount(el, spec, o) {
  o = o || {}; const host = document.createElement('div'); host.className = 'od-3d'; host.setAttribute('aria-hidden', 'true'); el.appendChild(host);
  let film = null, over = false, wants = !!o.play, watch = 0; const q0 = o.quality || a3dQuality(), t0 = performance.now();
  const stop = () => { over = true; clearInterval(watch); if (film) { a3dLearn(film.state, q0); film.stop(); film = null; } };
  const old = () => { stop(); if (!host.isConnected || host.classList.contains('is-old')) return; host.classList.add('is-old'); const html = typeof o.old === 'function' ? o.old() : o.old; if (html) host.innerHTML = html; };
  watch = setInterval(() => { if (!host.isConnected) stop(); }, 300);
  const me = {
    el: host, isReady: () => host.classList.contains('is-ready') || host.classList.contains('is-old'), film: () => film,
    play() { wants = true; if (film && host.classList.contains('is-ready')) film.play(); return me; },
    /** Not ready when it was needed: the drawn scene shows now, and a computer that keeps being late gets the drawn ones for a while. */
    late() { if (me.isReady()) return; const m = _a3dMemo(), n = (m.late || 0) + 1; _a3dMemo({ late: n, lateOn: Clock.addDays(todayStr(), 14), q: Math.max(0.45, (m.q || a3dQuality()) - 0.27) }); old(); }, stop
  };
  me.ready = a3dLoad().then(async (V) => {
    if (over || !host.isConnected) { stop(); return me; }
    film = V.opening(host, spec, { quality: q0, seconds: o.seconds, reduce: !!o.reduce });
    await film.ready; if (over || !film || !host.isConnected) { stop(); return me; }
    if (_a3dMemo().late) _a3dMemo({ late: 0, lateOn: '' });
    host.classList.add('is-ready'); host.dataset.ms = String(Math.round(performance.now() - t0)); if (o.onReady) o.onReady(me); if (wants) film.play(); return me;
  }).catch(e => { if (!over) { if (/graphics card|WebGL|context/i.test(String(e && e.message))) _a3dMemo({ no: todayStr() }); try { console.warn('3D opening:', e && e.message); } catch (x) { /* no console */ } } old(); return me; });
  return me;
}

/* ---------- the opening sequence (78-anim-wire.js) ---------- */
/** The film's part of the stage _awOpeningStage has built: { job, secs, cap } or null when the drawn scene should play. */
function a3dStage(o) {
  if (!a3dOn()) return null;
  _a3dMemo({ ahead: 1 });
  const spec = a3dSpec(o.it, { point: o.point, here: o.here }), vale = a3dValeNight(spec.date, spec.hour), ms = _A3D_MS[_agLevel()] || _A3D_MS.standard;
  if (vale) { spec.ref = vale.id; spec.event = ''; spec.weather = ''; }
  const extra = o.extraMs || 0, total = (vale ? 9800 : ms[0] + ms[1]) + extra, secs = (total - 700) / 1000;
  return { job: a3dMount(o.el, spec, { old: o.old, seconds: secs }), helloMs: ms[0] + extra, sceneMs: total - extra - ms[0], cap: vale ? vale.cap : '', special: !!(vale || spec.event) };
}
/** A holiday's own scene, built quietly while the county's holds, so one can follow the other. Null when it has none in 3D. */
function a3dHasEvent(it) { return !!(a3dOn() && _a3dV && _a3dV.op.line(String(it.ref).split('/').pop())); }
function a3dEventStage(el, it, old) {
  if (!a3dHasEvent(it)) return null;
  return a3dMount(el, a3dSpec(it, { event: '', here: false }), { old, seconds: 5 });
}

/* ---------- the gallery ---------- */
/** All four times of day, one after another through a single film each, left as pictures. */
async function a3dFour(boxes, it, stillWanted) {
  const V = await a3dLoad();
  for (const [key, box] of boxes) {
    if (!stillWanted()) return; const host = document.createElement('div'); host.className = 'od-3d'; box.replaceChildren(host); let film = null;
    try { film = V.opening(host, a3dSpec(it, { time: key }), { quality: 1 }); await film.ready; const src = film.at(1), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.className = 'od3-canvas'; film.stop(); film = null; host.replaceChildren(c); host.classList.add('is-ready'); }
    catch (e) { if (film) film.stop(); if (box.isConnected) box.textContent = 'This scene could not be drawn in 3D here.'; }
  }
}
/** The strip of special openings above the gallery's stage. pick(special) plays one. */
function a3dSpecialsHtml(sel) {
  return `<div class="apg-sub">Special openings <span class="muted">· these come up by themselves when the day is right</span></div><div class="apg-specials-row" role="group" aria-label="Special openings">${A3D_SPECIALS.map(s => `<button type="button" class="apg-filter-btn" data-a3d-special="${esc(s.id)}" aria-pressed="${sel === s.id ? 'true' : 'false'}">${esc(s.label)}</button>`).join('')}</div>`;
}
