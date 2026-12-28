/* ============================================================
   SCENE ENGINE: the canvas host (docs/dev/SCENE_ENGINE.md 6.4; builder B). Browser only.
   animItemHtml draws a composed item at a canvas size as
     <span class="anim-scene ... ap-composed" data-anim="<ref>" data-sc-lod data-sc-still data-sc-hover data-sc-sky
           style="--sc-top;--sc-low"><canvas class="sc-canvas"></canvas></span>
   and this file brings it to life, wherever it was inserted (the opening sequence, the county welcome,
   the gallery stage and tiles, Home's animation-of-the-day card): none of them need changes.

   - Mount: one MutationObserver on the document; each new host gets a renderer (sceneRendererCreate).
     A host removed and added again with the same key (animSceneKey: a re-render) within 2.5 s takes
     over the old renderer AND its canvas: no re-bake, no blank frame.
   - Size: a ResizeObserver; a resize re-bakes (debounced 150 ms; meanwhile CSS stretches the old canvas).
   - Light: sceneLight({ sky: almSceneLight(now, lat, lon, zone) + the weather }, view), the same inputs as
     animItemHtml's live sky; refreshed every 120 s (the renderer re-bakes only when the light key changes).
   - Time: the age of the scene's key (71-anim-continuity.js), minus the time the tab was hidden.
   - Pausing: offscreen (.is-offscreen), document.hidden, .is-held (one rich scene plays at a time),
     .is-rested (the Home card after 60 s), html.anim-paused, reduced motion, or not live (tiles: the
     still frame; data-sc-hover="1" plays on pointer enter and returns to the still on leave).
   - Fallback: no 2d context, or a bake that throws: the host gets the SVG still (sceneSvg) instead.
   - World scenes (v3 items) on a live host big enough to be a scene play on the world stage (Phaser 4: _schStage,
     79-world-7stage-0core.js); its renderer bakes with the canvas renderer and hands back to it when the stage cannot play.
   - Debug: window.__sceneStats() -> [{ ref, ...renderer.stats() }] for every live host.
   - v2 (docs/dev/SCENE_ENGINE_V2.md 7.5, 8.1, 14.2; builder C): a v2 scene (data.camera) and a v1 scene that opted in to
     effects (data.fx) are lit with sceneLightV2 (the light plus the sun on the ground, the local hour, the resolved weather
     and atmosphere); every other scene keeps sceneLight exactly as before. Previews: sceneHostSet(el, { at, wx, season })
     (the editor, the gallery, the console) and the attribute data-sc-wx (a weather kind or a JSON object). ?scenefx=2 in the
     page address turns on every v2 effect for the v1 scenes in the animation gallery (review only; nothing is stored).
   ============================================================ */
const _SCH_FORGET_MS = 2500, _SCH_RELIGHT_MS = 120000, _SCH_RESIZE_MS = 150;
const _schHosts = new Map();       // host element -> record
const _schGone = new Map();        // key -> { rec, at } (removed hosts, kept for _SCH_FORGET_MS)
let _schForgetTimer = 0;
let _schHiddenMs = 0, _schHiddenAt = 0, _schInit = false, _schRO = null, _schIO = null, _schTimer = 0;
const _schT0 = new Map();          // key -> own start time (hosts the continuity file does not stamp: tiles, stills)

function _schNowMs() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }
/**
 * The layout size of a host (css px): its box before transforms. getBoundingClientRect is the transformed box: under the
 * opening's slow pull-back (scale 1.05) the scene was baked 5 % too large, then baked again when the ResizeObserver reported
 * the real size, in the middle of the opening (the long frames after the scene showed).
 */
function _schSize(el) {
  const w = el.clientWidth || el.offsetWidth, h = el.clientHeight || el.offsetHeight;
  if (w && h) return [w, h];
  const b = el.getBoundingClientRect();
  return [b.width, b.height];
}
function _schReduced() { try { return !!(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
/** The item for a host: the page harness' own items first (window.__sceneItems), then the registry. */
function _schItem(ref) {
  const own = typeof window !== 'undefined' && window.__sceneItems ? window.__sceneItems[ref] : null;
  return own || (typeof animItem === 'function' ? animItem(ref) : null);
}
/** The key a host's timeline and renderer are kept under (the continuity key + the ref). */
function _schKey(el) { return (typeof animSceneKey === 'function' ? animSceneKey(el) : '') + '|' + el.getAttribute('data-anim'); }
/** Seconds since the key started, without the time the tab was hidden. */
function _schTime(rec) {
  const ak = typeof _ascKeys !== 'undefined' && typeof animSceneKey === 'function' ? _ascKeys.get(animSceneKey(rec.el)) : null;
  if (ak && typeof _ascNow === 'function') return Math.max(0, (_ascNow() - ak.t0) / 1000);
  let t0 = _schT0.get(rec.key);
  if (t0 == null) { t0 = _schNowMs() - _schHiddenMs; _schT0.set(rec.key, t0); }
  return Math.max(0, (_schNowMs() - _schHiddenMs - t0) / 1000);
}
/** The sky a host draws: data-sc-sky "off" (the authored moment), "ms,lat,lon" (a fixed moment for QA) or live (the clock). */
function _schSky(rec, data, atMs) {
  const attr = rec.el.getAttribute('data-sc-sky') || '';
  if (attr === 'off' || typeof almSceneLight !== 'function') return null;
  // atMs: another moment's live sky (a scene prepared ahead in idle time); else now
  const now = Number.isFinite(atMs) ? atMs : typeof Clock !== 'undefined' && Clock.now ? Clock.now() : Date.now();   // clock-ok: the scene's sky follows the app clock
  const fx = /^(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)$/.exec(attr);
  // a moment far from now (a sheet at --at, a test) stays fixed; a moment near now is the live sky and moves on
  if (fx && Math.abs(+fx[1] - now) > 600000) return almSceneLight(+fx[1], +fx[2], +fx[3], 'UTC');
  let lat = NaN, lon = NaN, tz;
  try {
    const ctx = typeof animCtx === 'function' ? animCtx() : null;
    if (ctx) { lat = Number.isFinite(ctx.ukLat) ? ctx.ukLat : ctx.lat; lon = Number.isFinite(ctx.ukLon) ? ctx.ukLon : ctx.lon; tz = ctx.tz; }
  } catch (e) { /* no location: the scene's own place */ }
  if (fx && !Number.isFinite(lat)) { lat = +fx[2]; lon = +fx[3]; }
  if (!Number.isFinite(lat)) { const v = data.view || {}; lat = v.lat; lon = v.lon; }
  const sky = almSceneLight(now, lat, lon, typeof Clock !== 'undefined' && Clock.zone ? Clock.zone() : tz);
  if (sky && typeof _bf !== 'undefined' && _bf.weather && _bf.weather.ok && _bf.weather.current) {
    const w = _bf.weather, c = w.current, mph = /mp/i.test((w.units && w.units.wind) || '');
    sky.wx = { cond: c.cond, wind: Number.isFinite(c.wind) ? c.wind * (mph ? 1.609 : 1) : null, temp: c.temp };
  }
  return sky;
}
/** The light and season for a host now. */
function _schLight(rec, atMs) {
  const data = rec.data, sky = _schSky(rec, data, atMs), o = sky ? { sky } : {};
  const fixedSeason = rec.el.getAttribute('data-sc-season');
  if (fixedSeason) o.season = fixedSeason;
  const season = _scSeasonOf(data, o);
  const at = rec.el.getAttribute('data-sc-at');
  const view = Object.assign({}, data.view || {}, { season, at: at || data.at || (data.view && data.view.at) });
  // v2 scenes and v1 scenes with effects: the v2 light (7.5) with the weather override; every other scene exactly as before
  if (_schIsV2(data) && typeof sceneLightV2 === 'function') {
    const wx = _schWx(rec);
    if (wx != null) o.wx = wx;
    return { L: sceneLightV2(o, view, data), season };
  }
  return { L: typeof sceneLight === 'function' ? sceneLight(o, view) : null, season };
}
/** Is this data lit with sceneLightV2? A v2 camera, or v1 effects (fx). */
function _schIsV2(data) {
  if (!data) return false;
  if (typeof sceneAtmosIsV2 === 'function' && sceneAtmosIsV2(data)) return true;
  return !!(data.fx && typeof data.fx === 'object' && Object.keys(data.fx).length);
}
/** The host's weather override: data-sc-wx ('rain', 'snow', ... or a JSON object), else null (the scene's own weather). */
function _schWx(rec) {
  const a = rec.el.getAttribute('data-sc-wx');
  if (!a) return null;
  if (a.charAt(0) === '{') { try { const o = JSON.parse(a); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  return /^[a-z]{2,12}$/.test(a) ? a : null;
}
/** ?scenefx=2 in the page address: every v2 effect on the v1 scenes in the animation gallery (14.2; review only). */
const SCENE_FX_ALL = Object.freeze({ shadows: 2, water: 2, atmos: 2, weather: 2 });
function _schFxPreview(el, data) {
  if (!data || (typeof sceneAtmosIsV2 === 'function' && sceneAtmosIsV2(data)) || data.fx) return data;
  let on = false;
  try { on = typeof location !== 'undefined' && /(?:[?&#]|^)scenefx=2(?:&|$)/.test(String(location.search || '') + '&' + String(location.hash || '').replace(/^#/, '')); } catch (e) { on = false; }
  if (!on || !el || typeof el.closest !== 'function' || !el.closest('.apg')) return data;
  return Object.assign({}, data, { fx: SCENE_FX_ALL });
}
/** Should this host be animating right now? */
function _schShouldPlay(rec) {
  const el = rec.el, c = el.classList;
  if (rec.still || rec.fallback || document.hidden) return false;
  if (c.contains('is-offscreen') || c.contains('is-held') || c.contains('is-rested') || rec.resting) return false;
  if (document.documentElement.classList.contains('anim-paused')) return false;
  return c.contains('is-live') || rec.hovering;
}
function _schUpdate(rec) {
  if (rec.stillImg && rec.el.classList.contains('sc-ready')) _schStillDone(rec);
  if (!rec.r) return;
  const play = _schShouldPlay(rec);
  if (play && !rec.r.running) rec.r.start();
  else if (!play && rec.r.running) { rec.r.stop(); if (rec.hoverOnly && !rec.hovering) rec.r.frame(0); }
}
/** Replace a host's canvas with the SVG still: nothing is ever left blank. */
function _schFallback(rec, err) {
  rec.fallback = true;
  if (rec.r) { try { rec.r.destroy(); } catch (e) { /* gone */ } rec.r = null; }
  try {
    const size = (/\bsz-([a-z]+)/.exec(rec.el.className) || [])[1] || 'fill';
    rec.el.innerHTML = `<svg class="as ap-svg sc-fallback" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${sceneSvg(rec.data || rec.item, { size, reduced: true })}</svg>`;
  } catch (e) { /* the placeholder gradient stays */ }
  rec.el.classList.add('sc-ready', 'sc-svg-fallback');
  if (err && typeof console !== 'undefined') console.warn('scene canvas fell back to SVG:', rec.ref, err && err.message);
}
function _schEnsureInit() {
  if (_schInit || typeof document === 'undefined') return;
  _schInit = true;
  if (typeof ResizeObserver === 'function') _schRO = new ResizeObserver((es) => {
    for (const e of es) {
      const rec = _schHosts.get(e.target);
      if (!rec || !rec.r) continue;
      const w = e.contentRect.width, h = e.contentRect.height;
      if (!w || !h) continue;
      clearTimeout(rec.rt);
      if (rec.lazy) continue;
      // still baking: the size it ends up with is checked when it is ready (rec.want)
      if (!rec.r.baked) { if (!rec.r.baking) rec.r.resize(w, h); else rec.want = [w, h]; continue; }
      rec.rt = setTimeout(() => { if (rec.r) rec.r.resize(w, h); }, _SCH_RESIZE_MS);
    }
  });
  if (typeof IntersectionObserver === 'function') _schIO = new IntersectionObserver((es) => {
    for (const e of es) {
      e.target.classList.toggle('is-offscreen', !e.isIntersecting);
      const rec = _schHosts.get(e.target);
      if (!rec) continue;
      if (rec.lazy && e.isIntersecting) _schWake(rec);
      _schUpdate(rec);
    }
  });
  new MutationObserver((list) => {
    const added = new Set();
    let removed = false;
    for (const m of list) {
      if (m.type === 'childList') {
        // A moving garden actor is not a new scene. Scan the added subtree,
        // rather than the whole app, and only sweep when a host was removed.
        if (m.target.closest && m.target.closest('.gd-svg')) continue;
        for (const node of m.addedNodes) if (node.nodeType === 1) added.add(node);
        if (!removed) for (const node of m.removedNodes) {
          if (node.nodeType === 1 && (node.matches('.ap-composed[data-anim]') || node.querySelector('.ap-composed[data-anim]'))) { removed = true; break; }
        }
        continue;
      }
      const t = m.target;
      if (t === document.documentElement) { for (const rec of _schHosts.values()) _schUpdate(rec); continue; }
      const rec = _schHosts.get(t);
      if (rec) _schUpdate(rec);
    }
    if (removed) _schSweep();
    for (const node of added) {
      if (!node.isConnected || added.has(node.parentElement)) continue;
      sceneHostScan(node);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) _schHiddenAt = _schNowMs();
    else if (_schHiddenAt) { _schHiddenMs += _schNowMs() - _schHiddenAt; _schHiddenAt = 0; }
    for (const rec of _schHosts.values()) _schUpdate(rec);
  });
  try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { for (const rec of _schHosts.values()) { rec.still = rec.stillAttr || _schReduced(); _schUpdate(rec); if (rec.still && rec.r) rec.r.frame(0); } }); } catch (e) { /* old browsers */ }
  _schTimer = setInterval(sceneHostRelight, _SCH_RELIGHT_MS);
  // the persistent bake cache's version (a hash of the app script): worked out in idle time, before a scene asks for it
  if (typeof sceneStoreOn === 'function' && sceneStoreOn()) { const v = () => { try { sceneStoreVersion(); } catch (e) { /* later */ } }; if (typeof requestIdleCallback === 'function') requestIdleCallback(v, { timeout: 2000 }); else setTimeout(v, 200); }
}
/** Re-light every visible host (the light key decides whether anything is re-baked). */
function sceneHostRelight() {
  for (const rec of _schHosts.values()) {
    if (!rec.r || document.hidden || rec.el.classList.contains('is-offscreen')) continue;
    try { const { L, season } = _schLight(rec); rec.r.setSeason(season); rec.r.setLight(L); } catch (e) { /* keep the current light */ }
  }
}
/** Hosts no longer in the page: stop them and keep them for a re-mount with the same key; destroy them later. */
function _schSweep() {
  const now = _schNowMs();
  for (const [el, rec] of _schHosts) {
    if (el.isConnected) continue;
    _schHosts.delete(el);
    if (_schRO) _schRO.unobserve(el);
    if (_schIO) _schIO.unobserve(el);
    clearTimeout(rec.rt);
    _schStillDone(rec, true);
    if (rec.r) {
      rec.r.stop();
      const previous = _schGone.get(rec.key);
      if (previous && previous.rec.r) previous.rec.r.destroy();
      _schGone.set(rec.key, { rec, at: now });
    }
  }
  let next = Infinity;
  for (const [key, gone] of _schGone) {
    const left = gone.at + _SCH_FORGET_MS - now;
    if (left >= 0) { next = Math.min(next, left); continue; }
    _schGone.delete(key);
    if (gone.rec.r) gone.rec.r.destroy();
  }
  if (!_schForgetTimer && next < Infinity) {
    _schForgetTimer = setTimeout(() => { _schForgetTimer = 0; _schSweep(); }, Math.ceil(next) + 1);
  }
}
function _schMount(el) {
  if (_schHosts.has(el)) return;
  const canvas = el.querySelector('canvas.sc-canvas');
  if (!canvas) return;
  const ref = el.getAttribute('data-anim'), item = _schItem(ref);
  if (!item) return;
  const key = _schKey(el), stillAttr = el.getAttribute('data-sc-still') === '1';
  const rec = { el, ref, item, key, data: null, r: null, canvas, still: stillAttr || _schReduced(), stillAttr, hoverOnly: el.getAttribute('data-sc-hover') === '1', hovering: false, fallback: false, rt: 0, tReq: _schNowMs(), tReady: 0 };
  _schHosts.set(el, rec);
  _schEnsureInit();
  const gone = _schGone.get(key);
  if (gone && _schNowMs() - gone.at <= _SCH_FORGET_MS && gone.rec.r) {
    // the same scene again (a re-render): take over the renderer and its canvas, so nothing is re-baked
    _schGone.delete(key);
    rec.r = gone.rec.r; rec.data = gone.rec.data;
    if (gone.rec.canvas !== canvas) { canvas.replaceWith(gone.rec.canvas); rec.canvas = gone.rec.canvas; }
    rec.r.attach(rec.canvas);
    // the new markup may carry another sky or season (data-sc-sky / data-sc-season): the renderer re-bakes only when the light key changes
    try { const { L, season } = _schLight(rec); rec.r.setSeason(season); rec.r.setLight(L); } catch (e) { /* keep the current light */ }
  } else if (item.world === 3 && typeof worldHostItemReady === 'function' && !worldHostItemReady(item)) {
    // a world scene whose world is not in memory: never built here, on the page's critical path (docs/dev/WORLD_LOAD.md 1). Its kept
    // still shows at once (79-world-5persist.js), the world is restored from the store or built in an idle period, then the renderer
    rec.waitingWorld = true;
    _schWorldStill(rec);
    worldHostItemPrepare(item, el.closest('#od-splash') ? { now: true } : undefined).catch(() => false).then(() => {
      if (_schHosts.get(el) !== rec || rec.r || rec.fallback) return;
      rec.waitingWorld = false;
      if (!_schCreate(rec)) return;
      if (rec.r && rec.r.ready) el.classList.add('sc-ready');
      if (rec.lazy && _schIO && el.isConnected && !el.classList.contains('is-offscreen')) _schWake(rec);
      _schUpdate(rec);
    });
  } else if (!_schCreate(rec)) return;
  if (rec.r && rec.r.ready) el.classList.add('sc-ready');
  if (_schRO) _schRO.observe(el);
  if (_schIO) _schIO.observe(el);
  if (rec.hoverOnly) {
    el.addEventListener('pointerenter', () => { rec.hovering = true; _schUpdate(rec); });
    el.addEventListener('pointerleave', () => { rec.hovering = false; _schUpdate(rec); });
  }
  _schUpdate(rec);
}
/** The renderer of a host (its scene's data read now): false when it fell back to the SVG still. */
function _schCreate(rec) {
  const el = rec.el, item = rec.item, canvas = rec.canvas;
  {
    try {
      rec.data = _schFxPreview(el, typeof sceneData === 'function' && item.composed ? sceneData(item) : _scDataOf(item));
      const { L, season } = _schLight(rec);
      const lod = Number(el.getAttribute('data-sc-lod')) || 1;
      const so = typeof window !== 'undefined' && window.__sceneOpts ? window.__sceneOpts : {}, flush = so.flush || false, profile = !!so.profile;
      // the canvas shows (sc-ready) once the renderer is baked AND warmed up: every sprite sent to the raster, the first-sight
      // work done (78-scene-canvas.js warmUp), so the first seconds on screen play as smoothly as the rest
      // the persistent bake cache (78-scene-cache.js) for a live scene of the library as it is (no preview data, no weather
      // override): the next load restores its bake instead of baking again, and paints its kept first frame meanwhile
      const cache = _schCacheId(rec), maxFps = el.closest('#od-splash, .od-seq, .ap-cine, .auk-welcome') ? 60 : 0, kept = _schKeptOpts(rec, cache);
      // a scene with a prebaked manifest (78-scene-player.js): its static picture from the build-time images, the renderer only
      // for what moves; when the images cannot be had, the live canvas path below (the fallback)
      if (_schPrebaked(rec, canvas, { lod, season, L, maxFps })) { /* the player */ }
      // a world (v3) scene on a live host big enough to be a scene: the world stage (Phaser, 79-world-7stage-0core.js), which bakes
      // with the canvas renderer and hands back to it when it cannot play
      else if (_schStage(rec, canvas, { lod, season, L, maxFps, flush, profile })) { /* the stage */ } else
      rec.r = sceneRendererCreate(canvas, rec.data, Object.assign({ lod, still: rec.still, season, L, maxFps, time: () => _schTime(rec), flush, profile, cache, hideUntilReady: true,
        onStill: (blob) => _schStill(rec, blob),
        onLive: () => _schRestart(rec),
        onReady: () => { if (!rec.tReady) rec.tReady = _schNowMs(); if (!rec.tShown) rec.tShown = rec.tReady; el.classList.add('sc-ready'); _schStillDone(rec); _schWant(rec); }, onError: (e) => _schFallback(rec, e) }, kept));
      // a live scene (the opening, the gallery stage, the Home card) bakes at once, in slices back to back (frames and the page's
      // own work run in between: no long task); tiles and stills bake in idle slices once they are on screen, so a page of
      // gallery tiles never blocks the main thread
      rec.lazy = !(el.classList.contains('is-live') && !rec.still);
      if (!rec.lazy) {
        const [w, h] = _schSize(el);
        // while the opening holds the screen, only its own scene bakes eagerly (the Home card under it waits for idle time)
        const sp = document.getElementById('od-splash'), eager = !(sp && sp.classList.contains('is-hold') && !sp.contains(el));
        if (w && h) { rec.sz = [w, h]; rec.r.bakeIdle(w, h, { eager }); }
      } else if (!_schIO) _schWake(rec);
    } catch (e) { _schFallback(rec, e); return false; }
  }
  return true;
}
/**
 * What a kept scene's renderer gets besides its cache id: a world scene's own version (its spec and the engine: 79-world-5persist.js), the
 * size buckets (a window a few pixels different restores the same bake), and onStillKept (the first frame it keeps: a world scene keeps a
 * WebP of it, the first picture of its next load, and the next opening's bootstrap still). {} for a scene that keeps nothing.
 */
function _schKeptOpts(rec, cache) {
  if (!cache) return {};
  const it = rec.item, out = { sizeBuckets: true };
  if (it && it.world === 3 && it.worldSpec && typeof worldPersistId === 'function') {
    const spec = it.worldSpec;
    out.cacheVersion = () => worldPersistId(spec).then(v => (v ? 'w.' + v : null));
    out.onStillKept = (canvas, info) => {
      try {
        const sky = _schSky(rec, rec.data || {}), tod = typeof worldPersistTod === 'function' ? worldPersistTod(sky || {}) : 'day';
        if (typeof worldPersistStillPut === 'function') worldPersistStillPut(spec, info && info.season, tod, canvas);
      } catch (e) { /* not kept */ }
    };
  }
  return out;
}
/**
 * The world stage's baker (79-world-7stage-0core.js, interface C2): the persistent cache options of the host this element is, so a world
 * scene on the stage restores its bake and shows its kept still on reload exactly as on the canvas: { cache, cacheVersion, sizeBuckets,
 * onStill, onLive, onStillKept } or null (not a mounted host, or a host that keeps nothing).
 */
function sceneHostCacheOpts(el) {
  const rec = el ? _schHosts.get(el) : null;
  if (!rec) return null;
  const cache = _schCacheId(rec);
  if (!cache) return null;
  return Object.assign({ cache, onStill: (blob) => _schStill(rec, blob), onLive: () => _schRestart(rec) }, _schKeptOpts(rec, cache));
}
/**
 * A world scene waiting for its world: its kept still (W|..|still, the season and time of day the host would draw) shown at once, so the
 * opening, a tile or the Home card shows its picture before anything is built.
 */
function _schWorldStill(rec) {
  const it = rec.item;
  if (!it || !it.worldSpec || typeof worldPersistStillGet !== 'function' || rec.still && rec.stillAttr) return;
  try {
    const ll = it.liveSky && typeof it.liveSky === 'object' ? it.liveSky : {};
    const pseudo = { view: { lat: ll.lat, lon: ll.lon }, season: 'auto' }, sky = _schSky(rec, pseudo);
    const season = rec.el.getAttribute('data-sc-season') || (sky && Number.isFinite(sky.ms) && typeof sceneSeason === 'function' ? sceneSeason(sky.ms, ll.lat) : 'summer');
    const tod = typeof worldPersistTod === 'function' ? worldPersistTod(sky || {}) : 'day';
    worldPersistStillGet(it.worldSpec, season, tod).then((blob) => { if (blob && _schHosts.get(rec.el) === rec) _schStill(rec, blob); }, () => {});
  } catch (e) { /* the placeholder gradient stays */ }
}
/**
 * A prebaked scene (item.prebaked and the player loaded): rec.r is the player (renderer-shaped). Its first picture marks the
 * host ready (sc-ready); sc-live once the full renderer has taken over. A failure (no manifest, an image missing) falls back to
 * the live canvas path, then to the SVG still. window.__scenePrebakedOff = true (tools) skips it.
 */
function _schPrebaked(rec, canvas, a) {
  const it = rec.item, el = rec.el;
  if (!it || !it.prebaked || typeof scenePrebakedPlayer !== 'function' || (typeof window !== 'undefined' && window.__scenePrebakedOff)) return false;
  if (typeof fetch !== 'function' || typeof createImageBitmap !== 'function') return false;
  let fell = false;
  rec.r = scenePrebakedPlayer(el, it, rec.data, { lod: a.lod, still: rec.still, season: a.season, L: a.L, maxFps: a.maxFps, time: () => _schTime(rec),
    onReady: () => { if (!rec.tReady) rec.tReady = _schNowMs(); if (!rec.tShown) rec.tShown = rec.tReady; el.classList.add('sc-ready'); _schWant(rec); _schUpdate(rec); },
    onLive: () => { rec.tLive = _schNowMs(); el.classList.add('sc-live'); },
    onError: (e) => {
      if (fell) return; fell = true;
      if (typeof console !== 'undefined') console.warn('prebaked scene: the live canvas instead:', rec.ref, e && e.message);
      try { if (rec.r) rec.r.destroy(); } catch (e2) { /* gone */ }
      try {
        rec.r = sceneRendererCreate(canvas, rec.data, { lod: a.lod, still: rec.still, season: a.season, L: a.L, maxFps: a.maxFps, time: () => _schTime(rec), hideUntilReady: true,
          onReady: () => { if (!rec.tReady) rec.tReady = _schNowMs(); el.classList.add('sc-ready'); _schWant(rec); }, onError: (e2) => _schFallback(rec, e2) });
        const [w, h] = _schSize(el);
        if (w && h) rec.r.bakeIdle(w, h, { eager: true });
        _schUpdate(rec);
      } catch (e2) { _schFallback(rec, e2); }
    } });
  return true;
}
/**
 * A world scene (the derived data of a v3 item) on a live, moving host big enough to be a scene (the opening, the cine overlays,
 * the gallery stage, the Home card): rec.r is the world stage (79-world-7stage-0core.js worldStageCreate, the renderer surface).
 * Everything else, or the stage switched off (?stage=0, window.__sceneStageOff), keeps the canvas renderer.
 */
function _schStage(rec, canvas, a) {
  const el = rec.el;
  if (rec.still || rec.hoverOnly || typeof worldStageWanted !== 'function' || typeof worldStageCreate !== 'function') return false;
  try { if (!worldStageWanted(el, rec.item, rec.data)) return false; } catch (e) { return false; }
  try {
    rec.r = worldStageCreate(el, canvas, rec.data, { lod: a.lod, season: a.season, L: a.L, maxFps: a.maxFps, time: () => _schTime(rec), flush: a.flush, profile: a.profile,
      onReady: () => { if (!rec.tReady) rec.tReady = _schNowMs(); if (!rec.tShown) rec.tShown = rec.tReady; el.classList.add('sc-ready'); _schWant(rec); _schUpdate(rec); },
      onError: (e) => _schFallback(rec, e) });
  } catch (e) { rec.r = null; return false; }
  return !!rec.r;
}
/** The host's id in the persistent bake cache, or null: a live library scene drawn as the library has it. */
function _schCacheId(rec) {
  const el = rec.el;
  if (rec.still || rec.hoverOnly || !el.classList.contains('is-live') || el.getAttribute('data-sc-wx')) return null;
  if (typeof window !== 'undefined' && window.__sceneItems && window.__sceneItems[rec.ref]) return null;
  if (typeof animItem !== 'function' || animItem(rec.ref) !== rec.item || !rec.item.composed) return null;
  if (!rec.data) return null;
  const base = typeof sceneData === 'function' ? sceneData(rec.item) : null;
  return base && base === rec.data ? rec.ref : null;
}
/**
 * The kept still of a scene's first frame (the persistent bake cache) while its live canvas restores: an image under the
 * canvas, shown once decoded; the canvas fades in over it when ready (the same frame: the live scene starts from it).
 */
function _schStill(rec, blob) {
  if (!rec.el.isConnected || rec.stillImg || rec.el.classList.contains('sc-ready') || typeof URL === 'undefined' || typeof Image !== 'function') return;
  const url = URL.createObjectURL(blob), img = new Image();
  img.className = 'sc-still'; img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async';
  rec.stillImg = img; rec.stillUrl = url;
  img.src = url;
  (typeof img.decode === 'function' ? img.decode() : Promise.resolve()).then(() => {
    if (rec.stillImg !== img || rec.el.classList.contains('sc-ready') || !rec.canvas.isConnected) { if (rec.stillImg === img) _schStillDone(rec, true); return; }
    rec.el.insertBefore(img, rec.canvas);
    if (!rec.tShown) rec.tShown = _schNowMs();
    rec.el.classList.add('sc-shown');
  }, () => _schStillDone(rec, true));
}
/** The live canvas is ready: drop the still once the canvas has faded in over it (at once: now). */
function _schStillDone(rec, now) {
  const img = rec.stillImg, url = rec.stillUrl;
  if (!img) return;
  rec.stillImg = null; rec.stillUrl = null;
  setTimeout(() => { try { img.remove(); } catch (e) { /* gone */ } try { URL.revokeObjectURL(url); } catch (e) { /* gone */ } }, now ? 0 : 400);
}
/** Restart one host's clock now (its scene starts from t = 0: the kept still it showed was that frame). */
function _schRestart(rec) {
  _schT0.set(rec.key, _schNowMs() - _schHiddenMs);
  const ak = typeof _ascKeys !== 'undefined' && typeof animSceneKey === 'function' ? _ascKeys.get(animSceneKey(rec.el)) : null;
  if (ak && typeof _ascNow === 'function') ak.t0 = _ascNow();
}
/** A lazy host comes on screen: its first bake, in idle slices. */
function _schWake(rec) {
  if (!rec.lazy || !rec.r) return;
  rec.lazy = false;
  const [w, h] = _schSize(rec.el);
  rec.sz = [w || 320, h || 180];
  rec.r.bakeIdle(rec.sz[0], rec.sz[1]);
}
/** A size reported while the first bake ran: bake again (in slices; the first picture keeps drawing) when it differs. */
function _schWant(rec) {
  const want = rec.want;
  rec.want = null;
  if (!want || !rec.r) return;
  if (rec.sz && Math.abs(rec.sz[0] - want[0]) < 1 && Math.abs(rec.sz[1] - want[1]) < 1) return;
  rec.sz = want;
  rec.r.resize(want[0], want[1]);
}
/** Mount every composed host under root now (the observer does this by itself; tools and tests call it directly). */
function sceneHostScan(root) {
  if (typeof document === 'undefined' || typeof sceneCanvasSupported !== 'function' || !sceneCanvasSupported()) return 0;
  root = root || document;
  const list = [];
  if (root.matches && root.matches('.ap-composed[data-anim]')) list.push(root);
  if (root.querySelectorAll) list.push(...root.querySelectorAll('.ap-composed[data-anim]'));
  for (const el of list) if (el.isConnected) _schMount(el);
  return list.length;
}
/**
 * Preview a host at another moment, weather or season (V2 8.1; the editor's environment panel, the gallery, the console),
 * without changing the scene: o.at: a time (ms or an ISO string: that moment's live sky at the scene's place), a moment
 * name ('dawn' ... 'night': the authored moment) or null (back to the host's own sky); o.wx: a weather kind or object
 * ({ kind, intensity, wind, ... }), or null (the scene's own); o.season: a season or null. Only the keys given change.
 * The renderer re-bakes in idle slices when the light key changes. Returns true when el is a mounted scene host.
 */
function sceneHostSet(el, o) {
  o = o || {};
  const rec = el ? _schHosts.get(el) : null;
  if (!el || typeof el.setAttribute !== 'function') return false;
  const set = (k, v) => { if (v == null || v === '') el.removeAttribute(k); else el.setAttribute(k, String(v)); };
  if ('at' in o) {
    const at = o.at, data = rec && rec.data ? rec.data : {}, v = data.view || {}, cam = data.camera || {};
    const lat = Number.isFinite(cam.lat) ? cam.lat : v.lat || 0, lon = Number.isFinite(cam.lon) ? cam.lon : v.lon || 0;
    const ms = typeof at === 'number' ? at : typeof at === 'string' && /^\d{4}-\d\d-\d\d/.test(at) ? Date.parse(at) : NaN;
    if (Number.isFinite(ms)) { set('data-sc-sky', Math.round(ms) + ',' + lat + ',' + lon); set('data-sc-at', null); }
    else if (typeof at === 'string' && typeof SCENE_MOMENTS !== 'undefined' && SCENE_MOMENTS.includes(at)) { set('data-sc-sky', 'off'); set('data-sc-at', at); }
    else if (at == null) { set('data-sc-sky', null); set('data-sc-at', null); }
  }
  if ('wx' in o) set('data-sc-wx', o.wx == null ? null : typeof o.wx === 'object' ? JSON.stringify(o.wx) : o.wx);
  if ('season' in o) set('data-sc-season', o.season && /^(spring|summer|autumn|winter)$/.test(o.season) ? o.season : null);
  if (!rec || !rec.r) return !!rec;
  try { const { L, season } = _schLight(rec); rec.r.setSeason(season); rec.r.setLight(L); } catch (e) { /* keep the current light */ }
  return true;
}
/** Resolves (with the number of hosts) once every mounted, on-screen host has drawn its first frame (with its raster images) or fallen back (at most 15 s). */
function sceneHostReady() {
  const t0 = _schNowMs();
  return new Promise((res) => {
    const check = () => {
      sceneHostScan(document);
      const list = [..._schHosts.values()];
      // a raster object still decoding counts as not ready (its renderer bakes again once the image is decoded)
      // (a world scene still waiting for its world has no renderer yet: it is waiting too)
      const waiting = list.filter(r => !r.fallback && (r.waitingWorld || (r.r && (!r.r.ready || r.r.waiting))) && !r.el.classList.contains('is-offscreen'));
      if (!waiting.length || _schNowMs() - t0 > 15000) { res(list.filter(r => (r.r && r.r.baked) || r.fallback).length); return; }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(check); else setTimeout(check, 16);
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(check)); else setTimeout(check, 0);
  });
}
if (typeof window !== 'undefined') {
  window.__sceneStats = () => [..._schHosts.values()].filter(r => r.r).map(r => Object.assign({ ref: r.ref, playing: r.r.running, readyMs: r.tReady ? Math.round((r.tReady - r.tReq) * 10) / 10 : null,
    shownMs: r.tShown ? Math.round((r.tShown - r.tReq) * 10) / 10 : null }, r.r.stats()));
  /** Tools: the first mounted host's frame at t drawn into a new canvas (null before its first bake). */
  // (capture 'still': the base moment, the people as the kept still has them; else the moment the clock is at)
  window.__sceneSnapshot = (t, capture) => { for (const r of _schHosts.values()) if (r.r && r.r.baked) return r.r.snapshot(t || 0, capture); return null; };
  window.__sceneStatsReset = () => { for (const r of _schHosts.values()) if (r.r) r.r.resetStats(); };
  /** Tools (scene perf --rebake): put every host at a fixed moment (ms) and re-light it now (a re-bake in idle slices when the light key changes). */
  window.__sceneForceSky = (ms) => { for (const r of _schHosts.values()) { const v = (r.data && r.data.view) || {}; r.el.setAttribute('data-sc-sky', Math.round(ms) + ',' + (v.lat || 0) + ',' + (v.lon || 0)); } sceneHostRelight(); };
  if (typeof document !== 'undefined' && document.documentElement && typeof MutationObserver === 'function') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => sceneHostScan(document));
    else setTimeout(() => sceneHostScan(document), 0);
    _schEnsureInit();
  }
}
/** Rest every scene under root on the frame it shows (78-anim-wire.js _awSteady: a machine too slow to play the opening's scene). */
function sceneHostRest(root) {
  for (const [el, rec] of _schHosts) if (root && root.contains(el)) { rec.resting = true; _schUpdate(rec); }
}
/** Restart the clock of every scene host under root (the opening shows a scene that was prepared hidden: its animations start now). */
function sceneHostRestartClock(root) {
  if (!root) return 0;
  let n = 0;
  for (const [el, rec] of _schHosts) {
    if (!root.contains(el)) continue;
    _schT0.set(rec.key, _schNowMs() - _schHiddenMs);
    const ak = typeof _ascKeys !== 'undefined' && typeof animSceneKey === 'function' ? _ascKeys.get(animSceneKey(rec.el)) : null;
    if (ak && typeof _ascNow === 'function') ak.t0 = _ascNow();
    // the flows, actors and timetables are pure functions of the clock: draw t = 0 at once (no stale frame from before the
    // restart stays on screen) and make sure the host is playing, so the scene moves on from 0 (a train enters, crosses, leaves)
    if (rec.r) { try { if (rec.r.baked) rec.r.frame(0); } catch (e) { /* the next frame draws */ } _schUpdate(rec); }
    n++;
  }
  return n;
}

/* ---------- prepared in advance (idle time) ----------
   The next likely openings (animOpeningPeek: the next in the county's rotation, the first-of-the-day intro) at full-screen size
   and the live scenes on the page (the Home card) at their size, each at now and the next light buckets (+20, +45 min), are
   baked off-screen in idle slices and kept in the persistent bake cache (78-scene-cache.js), so the next open restores instead
   of baking. Only while no scene is playing (a prepare bake never competes with a live one), one at a time; a bake already
   kept is a restore of a few ms. Once soon after load, then every 10 minutes while the page is visible. */
const _SCH_PREP_EVERY_MS = 10 * 60000, _SCH_PREP_AHEAD_MIN = [0, 20, 45];
// tomorrow's first opening (docs/dev/WORLD_LOAD.md 4): prepared at the time today's played (78-anim-wire.js keeps it), else at this hour
const _SCH_PREP_DAY_MS = 24 * 3600000, _SCH_OPENING_AT_KEY = 'freeflo-opening-at';
let _schPrepBusy = false, _schPrepTimer = 0, _schLastInput = 0;
// optional work stops while the person uses the page: any key, click, touch or wheel holds it for a few seconds
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const note = () => { _schLastInput = _schNowMs(); };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) { try { window.addEventListener(ev, note, { capture: true, passive: true }); } catch (e) { /* old browsers */ } }
}
/** When today's opening played (ms, the app clock), or null. */
function _schOpeningAt() {
  try { const v = Number(localStorage.getItem(_SCH_OPENING_AT_KEY)); return Number.isFinite(v) && v > 0 ? v : null; } catch (e) { return null; }
}
/** What to prepare now: [{ ref, w, h (css px), at (ms), boot (the next opening: its bootstrap still is kept) }]. */
function _schPrepList() {
  if (typeof sceneStoreOn !== 'function' || !sceneStoreOn() || _schReduced()) return [];
  const now = typeof Clock !== 'undefined' && Clock.now ? Clock.now() : Date.now();   // clock-ok: the prepared light follows the app clock
  const want = [];
  const vw = Math.round(window.innerWidth || 0), vh = Math.round(window.innerHeight || 0);
  const peek = vw && vh && typeof animOpeningPeek === 'function' ? animOpeningPeek() : [];
  for (const ref of peek) want.push({ ref, w: vw, h: vh });
  for (const rec of _schHosts.values()) {
    if (!rec.r || rec.fallback || !_schCacheId(rec)) continue;
    const [w, h] = _schSize(rec.el), W = Math.round(w), H = Math.round(h), lod = Number(rec.el.getAttribute('data-sc-lod')) || 1;
    if (W > 0 && H > 0 && !want.some(x => x.ref === rec.ref && x.w === W && x.h === H)) want.push({ ref: rec.ref, w: W, h: H, lod });
  }
  const out = [];
  for (const x of want) for (const m of _SCH_PREP_AHEAD_MIN) out.push(Object.assign({ at: now + m * 60000 }, x));
  // the next opening once more at tomorrow's moment (the daily opening has played: the rotation's next one is tomorrow's), so tomorrow
  // restores its bake instead of baking it; its first frame is the bootstrap still (78-anim-wire.js paints it before the app has parsed)
  if (peek.length) {
    const at0 = _schOpeningAt(), at = at0 && now - at0 < _SCH_PREP_DAY_MS ? at0 + _SCH_PREP_DAY_MS : now + _SCH_PREP_DAY_MS;
    out.push({ ref: peek[0], w: vw, h: vh, at, boot: true });
    for (const ref of peek.slice(1)) out.push({ ref, w: vw, h: vh, at });
  }
  return out;
}
/**
 * Prepare a list now, one at a time in idle slices: [{ ref, w, h (css px), at (ms), lod (1), sky (a host's data-sc-sky) }]. Resolves to
 * [{ ref, at, kept, restored, ms }] (restored: it was kept already). Tools call it directly.
 */
async function sceneHostPrepare(list, opts) {
  const background = !!(opts && opts.background);
  const done = [];
  for (const job of list || []) {
    if (document.hidden || background && _schPrepareBlocked()) break;
    const it = _schItem(job.ref);
    if (!it || !it.composed) continue;
    const t0 = _schNowMs();
    // a world scene: its world first (restored, else built in an idle period: worldHostItemPrepare), never at the page's critical moment
    if (it.world === 3 && typeof worldHostItemPrepare === 'function') {
      if (background && _schPrepareBlocked()) break;
      try { await worldHostItemPrepare(it); } catch (e) { continue; }
      if (document.hidden || background && _schPrepareBlocked()) break;
    }
    const r = await new Promise((resolve) => {
      let rr = null, fin = false, timeout = 0, activity = 0;
      const end = (v) => { if (fin) return; fin = true; clearTimeout(timeout); clearTimeout(activity); setTimeout(() => { try { if (rr) rr.destroy(); } catch (e) { /* gone */ } }, 0); resolve(v); };
      const checkActivity = () => { if (fin) return; if (_schPrepareBlocked()) end(null); else activity = setTimeout(checkActivity, 250); };
      try {
        // a stand-in host: no attributes, so the live sky at job.at
        const el = document.createElement('span');
        el.className = 'anim-scene ap-composed is-live';
        if (job.sky) el.setAttribute('data-sc-sky', String(job.sky));
        const rec = { el, ref: job.ref, item: it, data: typeof sceneData === 'function' ? sceneData(it) : _scDataOf(it), still: false, hoverOnly: false };
        const cache = _schCacheId(rec);
        if (!cache) { end(null); return; }
        const { L, season } = _schLight(rec, job.at);
        const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
        // the next opening's first frame, small, for the bootstrap (job.boot: 78-anim-wire.js animOpeningBootKeep)
        const boot = () => { if (job.boot && rr && typeof animOpeningBootKeep === 'function') { try { animOpeningBootKeep(job.ref, rr.snapshot(0, 'still'), job.at); } catch (e) { /* none kept */ } } };
        rr = sceneRendererCreate(cv, rec.data, Object.assign({ lod: job.lod || 1, season, L, cache, warm: false, time: () => 0,
          onSaved: (kept) => { boot(); end({ kept, restored: false }); }, onError: () => end(null),
          onReady: () => { const st = rr.stats(); if (st.restored) { boot(); end({ kept: true, restored: true }); } } }, _schKeptOpts(rec, cache)));
        rr.bakeIdle(job.w, job.h);
        if (!fin) {
          timeout = setTimeout(() => end(null), 120000);
          if (background) activity = setTimeout(checkActivity, 250);
        }
      } catch (e) { end(null); }
    });
    if (r) done.push(Object.assign({ ref: job.ref, at: job.at, ms: Math.round(_schNowMs() - t0) }, r));
  }
  return done;
}
/** Is a scene playing on the page now? (a prepare bake waits until none is) */
function _schAnyPlaying() { for (const rec of _schHosts.values()) if (rec.r && rec.r.running) return true; return false; }
/** Optional background work yields to a game or opening, including one started during a bake. */
function _schPrepareBlocked() {
  return document.hidden || _schNowMs() - _schLastInput < 3000 || document.documentElement.classList.contains('gd-immersive')
    || !!document.querySelector('#od-splash, .ap-cine, .auk-welcome') || _schAnyPlaying();
}
/** Run the prepare list in idle time when no scene plays, then again in 10 minutes. */
function sceneHostPrepareSoon(delayMs) {
  if (typeof window === 'undefined' || typeof sceneStoreOn !== 'function' || !sceneStoreOn()) return;
  clearTimeout(_schPrepTimer);
  _schPrepTimer = setTimeout(function run() {
    if (_schPrepBusy) return;
    if (_schPrepareBlocked()) { _schPrepTimer = setTimeout(run, 30000); return; }
    const go = () => {
      if (_schPrepareBlocked()) { _schPrepTimer = setTimeout(run, 30000); return; }
      _schPrepBusy = true;
      sceneHostPrepare(_schPrepList(), { background: true }).catch(() => []).then(() => { _schPrepBusy = false; sceneHostPrepareSoon(_SCH_PREP_EVERY_MS); });
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 5000 }); else go();
  }, delayMs == null ? 20000 : delayMs);
}
if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__sceneOpts) {
  // the app (the scene page harness prepares on demand): soon after load, then every 10 minutes
  const startPrep = () => sceneHostPrepareSoon(20000);
  if (document.readyState === 'complete') startPrep(); else window.addEventListener('load', startPrep, { once: true });
}
