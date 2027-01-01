/* ============================================================
   THE GARDEN'S LOOP. One picture after another, in this order: what waits and moves (GardenStage.tick), the game's own step (walking,
   fishing, bugs, pets, folk, the words on the screen), then the 3D picture of it (GardenVale3D.frame). It also opens and closes the
   garden, hears the pointer and the keys, and takes you into a room and out again.
     GardenNative.mount(parent, box, model)   open it (or bring it up to date)      .destroy()          leave it
     .sync(model)                             the garden changed                     .world() .scene()   its world and stage while it is open
     .enterRoom(room) .leaveRoom() .swapRoom(room) .inRoom()                         .trouble(why)       the picture cannot be shown: a calm page
     .again(why)                              the picture is gone and comes back by itself; .away() while that lasts: you stand still, a friend plays on
   ============================================================ */
/** How many pixels of the screen one pixel of the page is, at most 2 (four times the pixels is as much as a card should be asked for). */
function gardenNativePixelRatio() { return Math.max(1, Math.min(2, Number(window.devicePixelRatio) || 1)); }
/** One of the figures the rules keep (94-garden-game-0node.js) while the garden is open; elsewhere a drawing's own part. */
function gardenSceneElement(tag, attrs) {
  if (window.GardenNative && GardenNative.scene()) return GardenNativeArt.element(GardenNative.scene(), tag, attrs || {});
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const key in attrs || {}) node.setAttribute(key, attrs[key]);
  return node;
}
window.GardenNative = (function () {
  'use strict';
  let live = null, serial = 0, lastError = null, held = false;
  const active = () => !!(live && !live.dead), away = () => !!(live && live.away && !live.dead), scene = () => active() ? live.scene || null : null, world = () => active() ? live.world || null : null, root = () => active() && live.world ? live.world.rootNode : null;
  const inRoom = () => !!(window.GardenNativeRooms && GardenNativeRooms.current());
  function matrix(m) {
    const value = { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e == null ? m.tx || 0 : m.e, f: m.f == null ? m.ty || 0 : m.f };
    value.inverse = () => matrix(GardenNativeArt.inverse(value)); value.multiply = other => matrix(GardenNativeArt.multiply(value, other));
    value.translate = (x, y) => value.multiply({ a: 1, b: 0, c: 0, d: 1, e: x, f: y }); value.scale = n => value.multiply({ a: n, b: 0, c: 0, d: n, e: 0, f: 0 });
    value.scaleNonUniform = (x, y) => value.multiply({ a: x, b: 0, c: 0, d: y, e: 0, f: 0 }); value.rotate = angle => { const a = angle * Math.PI / 180; return value.multiply({ a: Math.cos(a), b: Math.sin(a), c: -Math.sin(a), d: Math.cos(a), e: 0, f: 0 }); };
    return value;
  }

  /* ---------- the air: what the rules ask about the light and the wind, and the time a garden shares with whoever visits it ---------- */
  const clamp1 = n => Math.max(0, Math.min(1, n)); let sunAt = 0, sun = null;
  /** The hour here and when the sun comes up and goes down: a friend's garden has its own. */
  function sunNow() {
    const now = Clock.now(), key = Math.floor(now / 1000); if (sun && sunAt === key) return sun; sunAt = key;
    const m = live && live.model, snap = m && m.visit && m.visit.snap, theirs = snap && Number.isFinite(snap.tz), d = theirs ? new Date(now + snap.tz * 60000) : null, p = theirs ? null : Clock.parts(now), hour = theirs ? d.getUTCHours() + d.getUTCMinutes() / 60 : p.h + p.mi / 60;
    const w = theirs ? null : _gdWeather(), kept = theirs || w && w.today ? null : _gdSunKept(), read = v => { const q = /(\d{1,2}):(\d{2})/.exec(String(v || '')); return q ? Number(q[1]) + Number(q[2]) / 60 : NaN; };
    let up = theirs ? Number(snap.sr) / 60 : read(w && w.today ? w.today.sunrise : kept && kept.up), down = theirs ? Number(snap.ss) / 60 : read(w && w.today ? w.today.sunset : kept && kept.down);
    if (!(down > up)) [up, down] = { spring: [6.3, 19.6], summer: [5, 21.2], autumn: [7, 18], winter: [8, 16.2] }[m && m.season] || [7, 19];
    return (sun = { hour, up, down });
  }
  const air = {
    environment() {
      const q = sunNow(), rise = clamp1((q.hour - q.up + .9) / 2.4), set = clamp1((q.down + .9 - q.hour) / 2.4), rain = live && live.model && live.model.rain || {}, wet = rain.snow || rain.now, t = performance.now() / 1000, gust = (.25 + .75 * (.5 + .5 * Math.sin(t * .17 + Math.sin(t * .057)))) * (wet ? .9 : live && live.model && live.model.season === 'autumn' ? .55 : .33);
      return { hour: q.hour, daylight: rise * rise * (3 - 2 * rise) * set * set * (3 - 2 * set), rain: rain.now && !rain.snow ? 1 : 0, snow: rain.snow ? 1 : 0, gust, windX: Math.cos(.3 + Math.sin(t * .013) * .4) * gust, windY: .14 + Math.sin(t * .019) * .1, paused: held, reducedMotion: !gardenMotionOn(), ambientTime: performance.now() };
    },
    /** Your garden's running time, sent to whoever is in it (94-garden-live-3host.js); on a visit theirs is used, so there is none of ours. */
    ambientClock: () => live && live.model && live.model.visit ? null : [Math.round(performance.now()), 1],
  };
  function setAmbientPaused(state) { held = !!(state && (state.hush || state.frozen)); _gfs.ambientPaused = held; }

  /* ---------- the pointer and the keys ---------- */
  function clearHover(s) {
    _gw.hoverBug = ''; gardenTouchDrop(); gardenHoverCardHide();
    if (typeof _gwtHide === 'function') _gwtHide();
    // A gesture or placement owns its ghost and cursor. Retire only hover
    // feedback; never cancel the gesture, change tools or close its bubble.
    const owned = _gdp.press || _gdp.sweep || _gdp.carry || _gdp.moving || _gw.hold || _gw.netting || _gw.fishing && _gw.fishing.state !== 'idle' || _gdp.tool === 'seed' || _gdp.tool === 'decorate' || typeof gardenDesignOn === 'function' && gardenDesignOn();
    if (!owned) gameCursor(s.box, '');
  }
  function bindInput(s) {
    const host = s.host, touches = new Map(), signal = (s.hands = new AbortController()).signal, on = (where, what, run, o) => where.addEventListener(what, run, { signal, ...(o || {}) }); let pinch = null, wheel = 0, wheelAt = 0;
    const heard = e => ({ clientX: e.clientX, clientY: e.clientY, button: e.button > 0 ? e.button : 0, buttons: e.buttons, pointerId: e.pointerId, pointerType: e.pointerType === 'touch' ? 'touch' : 'mouse', target: host, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, preventDefault() { if (e.cancelable) e.preventDefault(); }, stopPropagation() { e.stopPropagation(); }, stopImmediatePropagation() { e.stopImmediatePropagation(); } });
    const down = e => {
      if (!active()) return; if (gardenDesignOn()) { touches.clear(); pinch = null; return; } const ev = heard(e); s.box.focus({ preventScroll: true });
      if (gardenUiSwallow(ev.clientX, ev.clientY)) { _gdp.press = null; return; }   // (a card that just went from here: the press was for its button)
      if (inRoom()) { GardenNativeRooms.pointer(ev); return; } if (_gdpPopOpen()) return;
      touches.set(e.pointerId, { x: ev.clientX, y: ev.clientY });
      if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); gardenCamTwo(a, b); if (_gw.hold) _gw.hold.steer = true; gardenHoldEnd(); gardenTouchDrop(); _gdpDragCancel(_gdp.press); _gdp.press = null; return; }
      if (ev.button !== 0) return; if (gardenTouchDown(ev)) { _gdp.press = null; return; }   // (a click on what the pointer is on: 94-garden-zz-7touch.js; below, the old ways of placing things, and a finger on the ground)
      const cell = _gdpCellOf(ev), it = _gdpNativeItemOfHit(pick(ev.clientX, ev.clientY)), mode = _gdpMode(), tool = _gdpTool(), model = gardenHere();
      _gdp.press = { x0: ev.clientX, y0: ev.clientY, it, cell, moved: false, id: e.pointerId };
      if (_gh.bubble) gardenBubbleClose(); gardenSpotMark(null);
      if (mode === 'tend' && !_gdp.moving && tool === 'seed') _gdp.sweep = { done: new Set(), n: 0, undo0: _gd.undo.length, tool, last: '' };
      if (ev.pointerType === 'touch' && !_gdp.sweep && !_gdp.moving && mode !== 'decorate' && tool !== 'seed' && !gardenB2Holding()) { const action = gardenWorldPick(it, cell, ev, model); if (action.kind === 'ground' && gardenHoldStart(ev)) _gdp.press.hold = true; }
    };
    const move = e => {
      if (e.button === 0) { if (e.buttons & 1) down(e); else up(e); return; }   // (the left button pressed or let go while another one is held: the page tells that as a movement)
      if (!active() || gardenDesignOn() || gardenCamBusy() && !_gdp.press) return; const ev = heard(e);
      if (inRoom()) { GardenNativeRooms.pointerMove(ev); return; } if (gardenTouchMove(ev)) return;
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pinch && touches.size > 1) { const [a, b] = [...touches.values()], far = Math.hypot(a.x - b.x, a.y - b.y); if (gardenCamTwoMove(a, b, z => s.world.zoom(z))) return; if (far > pinch * 1.12) { s.world.zoom(-1); pinch = far; } else if (far < pinch / 1.12) { s.world.zoom(1); pinch = far; } return; }
      const pr = _gdp.press; if (pr && (Math.abs(ev.clientX - pr.x0) > 9 || Math.abs(ev.clientY - pr.y0) > 9)) pr.moved = true;
      if (pr && pr.hold) gardenHoldMove(ev); else if (pr && pr.moved) _gdpDragMove(ev); else if (gardenTouchOff()) _gdpHover(ev);
    };
    const up = e => {
      const ev = heard(e); if (gardenTouchUp(active() ? ev : null)) { touches.delete(e.pointerId); return; } if (!active()) return; touches.delete(e.pointerId);
      if (gardenDesignOn()) { touches.clear(); pinch = null; return; } if (touches.size < 2 && pinch) { pinch = null; gardenCamTwoEnd(); _gdp.press = null; return; } if (inRoom()) { GardenNativeRooms.up(); return; }
      const pr = _gdp.press; _gdp.press = null; if (!pr) return; if (pr.hold) { gardenHoldEnd(); return; } if (_gdp.sweep) { if (pr.moved) { _gdpSweepEnd(); return; } _gdp.sweep = null; } if (pr.moved && pr.drag) _gdpDragDrop(ev, pr); else if (!pr.moved) _gdpClick(pr.it, pr.cell, ev);
    };
    const menu = e => {
      if (active() && !gardenDesignOn() && !inRoom() && gardenCamMenu(e, () => menu(e))) return;   // (a right click that was, or may become, a look round)
      if (!active() || gardenDesignOn() || inRoom() || _gdpPopOpen() || _gwFishBusy()) return;
      e.preventDefault(); if (gardenB2HandsEsc()) return;   // (build2) a right click while you hold something: nothing changes, your hands are empty
      if (_gdpMode() === 'decorate' || _gdp.moving || _gdpTool() === 'seed') { _gdpEsc(); return; }
      gardenTouchMenu(e.clientX, e.clientY);
    };
    const letGo = () => { _gw.keys.clear(); if (inRoom()) { _grm.keys.clear(); _ee.keys.clear(); GardenNativeRooms.up(); } gardenHoldEnd(); _gdpDragCancel(_gdp.press); _gdp.press = null; touches.clear(); pinch = null; _gwFishRelease(); if (_gdp.sweep) _gdpSweepEnd(); clearHover(s); }; s.letGo = letGo;
    on(host, 'pointerdown', down); on(host, 'pointermove', move); on(window, 'pointerup', up); on(host, 'pointercancel', letGo); on(window, 'blur', letGo); on(host, 'contextmenu', menu); gardenCamBind(host, signal);
    on(host, 'pointerleave', e => { if (e.pointerType !== 'touch') clearHover(s); });   // (a finger leaves as it lifts, before the game hears of it: its tap is still to come)
    on(host, 'wheel', e => {
      if (!active() || gardenDesignOn() || inRoom() || _gdpPopOpen()) return; if (e.cancelable) e.preventDefault(); if (gardenCamWheel(e.deltaX, e.deltaY, e, z => { s.world.zoom(z); _gwUpdateCamUi(); })) return;
      wheel += e.deltaY; const now = performance.now(); if (Math.abs(wheel) >= 24 && now - wheelAt > 65) { s.world.zoom(wheel > 0 ? 1 : -1); wheel = 0; wheelAt = now; }
    }, { passive: false });
    const key = (ev, down) => {
      if (!active() || ev.isComposing) return;
      if (GardenNativeRooms.filterKey && GardenNativeRooms.filterKey(ev)) return;
      // Releasing a movement key still matters after focus moves into a field.
      if (!down) {
        const dir = _GW_KEYMAP[ev.key]; if (dir) _gw.keys.delete(dir); if (ev.key === 'Shift') _gw.keys.delete('shift'); if (ev.key === 'z' || ev.key === 'Z') _gw.keys.delete('creep');
        if (inRoom()) { const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; _grm.keys.delete(k); _ee.keys.delete(k); if (k === 'Shift') { _grm.keys.delete('shift'); _ee.keys.delete('shift'); } GardenNativeRooms.key(ev); }
        else if (ev.target && ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable="true"]')) { const dir = _GW_KEYMAP[ev.key]; if (dir) _gw.keys.delete(dir); if (ev.key === 'Shift') _gw.keys.delete('shift'); if (ev.key === ' ' || /^e$/i.test(ev.key)) _gwFishRelease(); }
        else gardenWorldKey(ev, false);
        return;
      }
      if (typeof gardenDesignOn === 'function' && gardenDesignOn()) return;
      if ((ev.ctrlKey || ev.metaKey || ev.altKey) && !gardenCtrlPass(ev)) return;
      // (someone is talking to you: Space and Enter move their card on, before they can mean anything else)
      if (typeof wdTalkKey === 'function' && (wdTalkKey(ev) || wdTalkOff(ev))) { ev.preventDefault(); return; }
      const target = ev.target;
      if (target && target.closest) {
        if (target.closest('input,textarea,select,[contenteditable="true"]') && ev.key !== 'Escape') return;
        // (a line out or a fish on: Space strikes and reels even with a tool button still focused from the click that picked the rod)
        if (target.closest('button,a,[role="button"]') && (ev.key === ' ' || ev.key === 'Enter') && !(ev.key === ' ' && (_gw.fishing || _gw.reel) && !target.closest('[role="dialog"],.modal,.wd-talk'))) return;
        const dialog = target.closest('[role="dialog"],[role="menu"]');
        if (dialog && !dialog.classList.contains('grm-native-room')) return;
      }
      if (inRoom()) { GardenNativeRooms.key(ev); return; }
      if (!_gdpPopOpen()) _gdpKey(ev);
    };
    const hear = ev => {
      if (!active()) return; const down = ev.type === 'keydown'; if (down && away()) return;   // (nobody sees yet where a step would lead)
      if (down && gardenLensOn()) return;   // (photo mode has the keys: 94-garden-zz-7lens.js)
      if (down && (ev.ctrlKey || ev.metaKey || ev.altKey) && !gardenCtrlPass(ev)) return;
      if (down && gardenHudOwnsKey(ev)) return;   // (an open menu's own arrows, and Escape for a panel)
      const prevented = ev.defaultPrevented; key(ev, down); if (down && !prevented && ev.defaultPrevented) ev.stopImmediatePropagation();
    };
    on(window, 'keydown', hear, { capture: true }); on(window, 'keyup', hear, { capture: true });
  }

  /* ---------- one picture ---------- */
  const said = new Set();
  /** A step that throws is told once and the next one runs as usual: one mistake never stops the garden. */
  function step(s, time, delta) {
    try { stepOnce(s, time, delta); }
    catch (error) { const what = String(error && error.stack || error); lastError = String(error && error.message || error); if (!said.has(what)) { if (said.size > 40) said.clear(); said.add(what); console.error('[garden] a picture went wrong (the next one carries on):', error); } }
    s.frames++; s.time = time;
  }
  function stepOnce(s, time, delta) {
    gardenPlayBeat(); gardenPlayMark('world');   // (what is about to run, should it never end: 94-garden-zz-9z-playlog.js)
    const frameDt = Math.min(.25, Math.max(.001, delta / 1000 || .016)), steps = Math.max(1, Math.ceil(frameDt / .055 - 1e-9)), dt = frameDt / steps;   // (a slow picture is played in up to five equal steps: 94-garden-game-1world.js)
    if (s.lightCheckAt == null || time - s.lightCheckAt >= 2560) { s.lightCheckAt = time; try { gardenLightCheck(); } catch (error) { console.error('[garden]', error); } }
    if (inRoom()) { gardenPlayMark('room'); GardenNativeRooms.update(time, frameDt); for (let i = 0; i < steps; i++) _gwFishFrame(dt); goOn(s, delta / 1000); }
    else {
      s.world.update(time, delta);
      _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs();   // (one look at the walking grid for everybody's feet in this picture)
      try {
        for (let i = 0; i < steps; i++) { gardenPlayMark('fish'); _gwFishFrame(dt); _gwBugsFrame(dt); gardenPlayMark('pets'); _gwPetFrame(dt); gardenPlayMark('sprites'); _gwSpritesFrame(dt); }
        gardenPlayMark('hud'); gardenLifeVisitFrame(time); if (_ptw.on) _ptwFrame(time, true); gardenHudFrame(); gardenPoseFrame();
      } finally { _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; }
      const lost = Math.min(1.5, delta / 1000) - frameDt; if (lost > .02 && gardenFriendOut()) { gardenPlayMark('caught up'); unseen(lost); }   // (this page stood still longer than one picture may play: for a friend it goes on all the same)
    }
    petGardenVisualFrame(time, delta); gardenPlayMark('3d'); GardenVale3D.frame(time);
  }
  /** A friend is out in your garden while you are in a house, or have another window up: what only this page moves (the villagers, the
      creatures, a race, the boats and the marble) goes on for them, ten steps a second, and nothing of it is aimed at you (_gw.unseen). */
  let owed = 0;
  function goOn(s, seconds) {
    if (!gardenGoesOn()) { owed = 0; return; } owed = Math.min(1.5, owed + seconds); if (owed < .1) return; const t = owed; owed = 0; unseen(t);
  }
  function unseen(t) {
    const n = Math.ceil(t / .1 - 1e-9), dt = t / n;
    _gw.unseen = _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs();
    try { for (let i = 0; i < n; i++) _gwSpritesFrame(dt); } finally { _gw.unseen = _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; }
  }
  /** The loop itself: it stands still while the page is out of sight. */
  function run(s) {
    let last = 0, asked = 0;
    const turn = time => {
      asked = 0; _gw.turnAt = performance.now(); if (s.dead) return; if (!s.box.isConnected) { destroy(); return; }
      const delta = last ? Math.max(0, time - last) : 16; last = time;
      s.scene.tick(time, delta, () => { if (!s.dead && s.ready) step(s, time, delta); }); gardenPlayMark('rest'); _gw.turnEnd = performance.now(); if (!s.dead) ask();
    }, ask = () => { if (!asked && !document.hidden) asked = requestAnimationFrame(turn); };
    s.wake = () => { if (s.dead) return; if (document.hidden) { cancelAnimationFrame(asked); asked = 0; if (s.letGo) s.letGo(); } else { last = 0; ask(); } };
    s.rest = () => { cancelAnimationFrame(asked); asked = 0; gardenEveryEnd(s.goOnT); }; document.addEventListener('visibilitychange', s.wake); ask();
    /* (a page long out of sight has its timers woken once a minute; what a friend sends still arrives, so that wakes it too: _glhEvent) */
    let was = 0; const on = _gw.goOnHeard = () => { gardenBeat(); const now = performance.now(), gone = (now - was) / 1000; was = now; if (s.dead) { gardenEveryEnd(s.goOnT); if (_gw.goOnHeard === on) _gw.goOnHeard = null; return; } if (document.hidden && s.ready || s.away && !s.ready) { try { goOn(s, gone); } catch (e) { if (!s.away) console.error('[garden] going on for a friend:', e); } } }; s.goOnT = gardenEvery(on, 200);
  }

  /* ---------- the garden changed ---------- */
  function presentationKey(model) {
    const { now, occ, visit, ...view } = model, saved = { ..._gdG() }, prefs = { ...saved.prefs };
    delete saved.prefs; delete prefs.cam; delete prefs.zoom;
    delete saved.hf; delete saved.hr; delete saved.hs; delete saved.wi;   // (your house's rooms and furniture are drawn indoors only: moving a chair never repaints the garden, 94-garden-house-*.js)
    const weather = typeof _gdWeather === 'function' ? _gdWeather() : null;
    view.plants = model.plants.map(({ hours, dry, nextIn, lastWater, ...plant }) => ({ ...plant, lastWater: plant.def.special === 'heart' ? 0 : model.rain.now ? 1 : lastWater }));
    view.rain = { ...model.rain, last: model.rain.now ? 1 : model.rain.last };
    const ui = [_gdpTool(), _gdp.seed, _gdp.decor, _gdp.sel, _gdp.moving && [_gdp.moving.kind, _gdp.moving.uid]];
    // Model/cache revision numbers may change when an unrelated dashboard
    // refresh reads fresh state. Compare the actual garden presentation.
    // Position and camera movement belong to the engine, not a scene repaint.
    // Bag and menu visibility belong to their retained HUD handlers; opening
    // those panels does not change the world's plants, scenery or lighting.
    return JSON.stringify([
      view, Math.floor(now / 60000), visit && { ...visit, key: undefined, snap: visit.snap && { ...visit.snap, hs: undefined } }, saved, prefs,
      typeof gardenDesignRev === 'function' ? gardenDesignRev() : 0,
      state.profile, state.wardrobe, state.pet, state.game && state.game.seen,
      typeof _gm !== 'undefined' && _gm.rev, gardenFun(), gardenMotionOn(), ui,
      weather && weather.today && [weather.today.sunrise, weather.today.sunset], typeof gardenSocialBadge === 'function' ? gardenSocialBadge() : 0, typeof gardenActDrawRev === 'function' ? gardenActDrawRev() : 0,
    ], (key, value) => key === 'def' && value && value.id ? value.id : value);
  }
  function refreshLiveHud(s, model) {
    // These overlays have their own event/time state, independent of plants
    // and inventory. Keep them live when the retained garden can be reused.
    gardenLiveHostPainted(model);
    if (typeof gardenVisitTagPaint === 'function') gardenVisitTagPaint(s.box, model);
    if (typeof gardenLiveGoalPaint === 'function') gardenLiveGoalPaint(s.box);
    if (typeof gardenPlayHud === 'function') gardenPlayHud(s.box, model);
    if (typeof _ptwCheck === 'function') _ptwCheck();
  }
  function firstTurns(s, model, rest) {
    const Q = []; if (typeof gardenReachReady === 'function') Q.push(() => (gardenReachReady(20) ? 0 : 1)); if (typeof _gldFindCells === 'function' && !model.visit) Q.push(() => (_gldFindCells(20) ? 0 : 1));
    Q.push(() => (typeof gardenAffordReady !== 'function' || gardenAffordReady(20) ? 0 : 1), ...rest, () => { if (typeof gartActNearby === 'function') gartActNearby(); });
    s.turns = Q; if (s.turnT) clearTimeout(s.turnT); const go = () => { s.turnT = 0; if (s.dead || live !== s) return; const f = s.turns[0]; if (!f) return; let again = 0; try { again = f(); } catch (error) { console.error('[garden] painting the page round the garden', error); } if (again !== 1) s.turns.shift(); if (s.turns.length) s.turnT = setTimeout(go, 0); }; s.turnT = setTimeout(go, 0);
  }
  function sync(model) {
    const s = live; if (!s || s.dead) return;
    if (!model) { try { model = gardenHere(); } catch (error) { model = null; } if (!model) model = s.model; if (!model) return; }   // (a bare sync() means the garden on screen now)
    s.model = model; if (!s.world) return;
    let key = null; try { key = presentationKey(model); } catch (error) { /* something new in it: everything is looked at again */ }
    _gdp.svg = _gw.svg = s.world.rootNode;
    if (key != null && s.presentationKey === key) { s.syncReused = (s.syncReused || 0) + 1; refreshLiveHud(s, model); return; }
    s.syncFull = (s.syncFull || 0) + 1; s.world.sync(model);
    try {
      const rest = [() => _gwBugsSync(model), () => gardenLifeSync(model), () => gardenWonderSync(model), () => { gardenLiveHostPainted(model); gardenGamePainted(model); gardenDesignPainted(_gdp.svg, model.dz); }, () => gardenHudPaint(model), () => _ptwCheck()];
      if (GardenVale3D.covered()) firstTurns(s, model, rest); else for (const f of rest) f();   // (still opening: each makes its tables for the first time, so each gets a turn of its own while the 3D land is on its way)
    } catch (error) { console.error('[garden] the page round the garden', error); }
    s.presentationKey = key; GardenVale3D.sync(model);
  }

  /* ---------- rooms ---------- */
  function interact(hit) {
    const s = live; if (!s) return;
    if (hit.kind === 'room-leave') { if (s.roomSwap) return; roomEffects(s, false); s.box.classList.remove('gd-native-indoor'); return; }   // (speed3: on into the next room, swapRoom: the effects go straight to it)
    if (hit.kind === 'fish-press') { _gwFishPress(true); return; }
    if (hit.kind === 'water' && hit.room) { _gwFishCast(hit.cell); }
  }
  function roomEffects(s, on) { if (!!s.hoverRoom !== !!on) { s.hoverRoom = !!on; clearHover(s); } }
  /** What is put down before you go through a door: a line, a run of notes, what the pets were at. */
  function putDown(s) { if (_fxS.live) _fxS.live.stop(true); _gwFishCancel(); petGardenSuspend(); s.world.stopMoving(); }
  function enterRoom(room) {
    const s = live; if (!s || !s.world) return false; putDown(s);
    const entered = GardenNativeRooms.enter(room, { scene: s.scene, world: s.world, box: s.box, onInteract: interact, onExit() { if (s.dead) return; roomEffects(s, false); s.world.resize(s.box.clientWidth, s.box.clientHeight); gardenHudPaint(s.model); } });
    if (entered) { roomEffects(s, true); s.box.classList.add('gd-native-indoor'); }
    return entered;
  }
  function leaveRoom() { const s = live; if (!s || !inRoom()) return false; roomEffects(s, false); const result = GardenNativeRooms.leave(); s.box.classList.remove('gd-native-indoor'); return result; }
  /** From the room you are in straight into another (your house's rooms), the garden outside never shown in between. False when you are not in a room. */
  function swapRoom(room) {
    const s = live; if (!s || !s.world || !inRoom()) return false; clearHover(s); s.roomSwap = true; let swapped = false;
    try { swapped = GardenNativeRooms.swap(room, () => putDown(s)); if (swapped) { roomEffects(s, true); s.box.classList.add('gd-native-indoor'); } } finally { s.roomSwap = false; }
    if (!swapped && !inRoom()) { roomEffects(s, false); s.box.classList.remove('gd-native-indoor'); }
    return swapped;
  }

  /* ---------- opening and leaving ---------- */
  /** The first step of play works out once what each part of the garden's life needs: behind the cover, each in a turn of its own. */
  function warm(s, then) {
    const parts = [() => _gwFishFrame(.016), () => _gwBugsFrame(.016), () => _gwPetFrame(.016), () => _gwSpritesFrame(.016), () => { if (_ptw.on) _ptwFrame(performance.now(), true); }, () => s.world.update(performance.now(), 16)]; let i = 0;
    const next = () => {
      if (s.dead) return; if (s.turns && s.turns.length) { setTimeout(next, 10); return; }   // (the tables they all read are being made: firstTurns)
      const f = parts[i++]; if (!f) { then(); return; }
      if (!inRoom()) { _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs(); try { f(); } catch (error) { /* the first step of play does it */ } finally { _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; } }
      setTimeout(next, 0);
    }; setTimeout(next, 0);
  }
  /** The first turns of play ask everything for the first time, all at once: a sixth of a second in one picture. They are played behind the card, and it goes when a turn is as long as any other, or after not quite half a second. */
  function settled(s, mine, then) {
    s.ready = true; clearTimeout(s.slowTimer); let n = 0, last = performance.now(); const t0 = last, look = () => { if (!mine()) return; const now = performance.now(), d = now - last; last = now; if (++n > 2 && (d < 60 || now - t0 > 400)) then(); else requestAnimationFrame(look); }; requestAnimationFrame(look);
  }
  /** An opening that took long, for the play log: when each stage of it was reached (thousandths of a second), and how many programs the card had made. */
  function openNote(s) {
    if (s.loadMs < 7000 || typeof gardenPlayNote !== 'function') return; const V = window.Vale3D, by = performance.getEntriesByType('mark').filter(m => m.startTime >= s.started && m.name.startsWith('garden3d ')).map(m => m.name.slice(9) + ' ' + Math.round(m.startTime - s.started)).join(' ').slice(0, 400);
    gardenPlayNote('open', { ms: Math.round(s.loadMs), by, made: V && V.readyState ? V.readyState().programs : 0 });
  }
  /** The card in the middle while it opens, or when it cannot: a few plain words, and what to do. */
  function card(s, text, buttons) {
    const el = s.card || (s.card = document.createElement('div')); if (!el.isConnected) { el.className = 'gd-renderer-preparing'; el.setAttribute('role', 'status'); el.style.cssText = 'display:block !important;visibility:visible !important;opacity:1 !important;pointer-events:auto !important;z-index:70'; s.box.appendChild(el); }   // (over whatever a room, the cinema or the photo mode hides)
    el.textContent = text; if (!buttons) return; const row = document.createElement('div'); row.className = 'gd-renderer-do'; el.appendChild(row);
    for (const [label, go] of [['Try again', () => { if (s.away) { again(lastError); return; } const m = s.model; destroy(); mount(s.parent, s.box, m); }], ['Back to Home', () => { destroy(); setView('home'); }]]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm'; b.textContent = label; b.addEventListener('click', go); row.appendChild(b); }
  }
  /** Does the browser give a 3D picture at all just now? */
  function cardThere() { try { const gl = document.createElement('canvas').getContext('webgl2'); if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } return !!gl; } catch (e) { return false; } }
  /** The picture cannot be shown: no card for it, or the card let go. The garden stands still and says so; the bag, the orders and the friends' list still open. */
  function trouble(why, lost) {
    const s = live; if (!s || s.dead) return; if (lost) s.lostAt = performance.now(); lastError = String(why || ''); clearTimeout(s.slowTimer); clearTimeout(s.againT); s.ready = false; s.host.style.visibility = 'hidden'; if (s.lostAt && s.played) { if (!s.away) gone(s); } else { s.away = false; if (inRoom()) leaveRoom(); if (s.letGo) s.letGo(); }   // (it was there and is gone: you stay where you are, and Try again brings only the picture back)
    const can = cardThere();
    card(s, !can && s.lostAt ? 'This computer’s graphics stopped and are not back yet. Nothing is lost. Wait a minute and press Try again. If that does not help, close OpenDash and open it again.' : !can ? 'The garden needs 3D graphics, and this browser has them switched off or does not have them. In the browser’s settings, look for “graphics acceleration” and switch it on, or open OpenDash in an up to date Chrome, Edge or Firefox. Your garden is safe.' : s.played ? 'The picture stopped: this computer’s graphics took a break. Nothing is lost. Press Try again to carry on.' : 'The garden could not open. Nothing is lost. Press Try again, and if it happens again, close other games or many open tabs first.', true);
  }
  /** The card let go of the picture (its driver began afresh, another program took it). Only the picture is made again, under the cover: you stay where you are, in your room and on your seat, a friend sees you
      stand there, and what your page reckons for them goes on (goOn). Off anything that drives: nobody can see where it goes. A browser may refuse a new picture for some two minutes after such a stop: it is asked again until then. */
  function again(why) {
    const s = live; if (!s || s.dead) return; lastError = String(why || ''); clearTimeout(s.slowTimer); clearTimeout(s.againT); const t0 = s.lostAt = performance.now(), turn = s.turn = {}; let asked = t0;
    s.ready = false; s.host.style.visibility = 'hidden'; if (!s.away) gone(s);
    card(s, 'The picture is coming back…'); s.slowTimer = setTimeout(() => { if (!s.dead && s.away) card(s, 'The picture is coming back. This computer’s graphics need a little longer, up to two minutes. Nothing is lost, and the garden opens by itself.', true); }, 15000);
    const mine = () => !s.dead && live === s && s.turn === turn, go = () => {
      if (!mine()) return; if (document.hidden) { asked = Math.max(asked, performance.now() - 100000); s.againT = setTimeout(go, 1000); return; }   // (nobody looks: when you are back)
      if (!cardThere()) { if (performance.now() - asked > 150000) { if (typeof gardenPlayNote === 'function') gardenPlayNote('gl', { is: 'none', ms: Math.round(performance.now() - t0) }); trouble(why); } else s.againT = setTimeout(go, 4000); return; }
      s.presentationKey = null; GardenVale3D.load().catch(() => {}); sync(s.model);
      GardenVale3D.attach(s).then(shown => {
        if (!mine() || !shown) return; settled(s, mine, () => { s.away = false; s.box.classList.remove('gd-away'); s.played = true; s.host.style.visibility = ''; if (s.card) s.card.remove(); if (!s.hands) { bindInput(s); _gwBuildCamUi(s.box); } if (!document.activeElement || document.activeElement === document.body) s.box.focus({ preventScroll: true });
        if (typeof gardenPlayNote === 'function') gardenPlayNote('gl', { is: 'back', ms: Math.round(performance.now() - t0) }); });
      });
    }; s.againT = setTimeout(go, 1500);
  }
  function gone(s) { s.away = true; s.box.classList.add('gd-away'); try { stand(s); } catch (error) { console.error('[garden] standing still', error); } }
  /** You stand still, here and on a friend's screen. */
  function stand(s) {
    if (s.letGo) s.letGo(); if (_gwFishBusy()) _gwFishCancel(); if (inRoom()) { GardenNativeRooms.rest(); return; } if (!s.world) return; s.world.stopMoving(); _gw.moving = false;
    if (!gardenRideEnd() && _gll.role && !(typeof _gsea !== 'undefined' && _gsea.me)) gardenLiveWalked({ x: _gw.px, y: _gw.py });
  }
  function mount(parent, box, model) {
    if (!model) { try { model = gardenHere(); } catch (error) { model = null; } }
    if (live && live.parent === parent && !live.dead) { sync(model); return; }
    destroy(); gardenWorldStop(true); lastError = null;
    const s = live = { id: ++serial, parent, box, model, dead: false, ready: false, frames: 0, started: performance.now() };
    const host = s.host = document.createElement('div'); host.className = 'gd-native-stage'; host.style.cssText = 'position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;visibility:hidden'; host.setAttribute('aria-label', 'Your garden'); parent.appendChild(host);
    card(s, 'Opening the garden…'); s.slowTimer = setTimeout(() => { if (!s.dead && !s.ready) card(s, 'Still opening the garden. It may have lost the connection to this computer’s app.', true); }, 15000);   // (every wait has a way out)
    GardenVale3D.load().catch(() => {}); gardenAudioPrepare();
    setTimeout(() => {   // (the words above are on the page first)
      if (s.dead) return;
      try {
        if (!s.model || !s.model.tod) { try { s.model = gardenHere() || s.model; } catch (error) { /* keep what we have */ } }   // (a visit whose garden came late: the garden on screen now)
        if (!s.model) throw new Error('The garden is still getting ready.');
        if (!_gw.placed || _gw.positionLayout !== _gwPositionKey()) { const at = _gwSavedPos(); if (at) { _gw.px = at.x; _gw.py = at.y; } }   // (placed already: where this page was before it was loaded again, 94-garden-ride-8back.js)
        _gw.root = _gdp.root; _gw.box = box; _gw.sizeOk = false; s.scene = GardenStage(host);
        s.world = GardenNativeWorld.create(s.scene, { model: s.model, box, root: _gdp.root, width: box.clientWidth, height: box.clientHeight }); sync(s.model); run(s);
        s.resize = new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!s.dead && w && h && !inRoom()) s.world.resize(w, h); }); s.resize.observe(box);
        warm(s, () => GardenVale3D.attach(s).then(shown => {
          if (s.dead || !shown) return;   // (what went wrong is on the card already: trouble)
          settled(s, () => !s.dead && live === s && !s.away, () => { bindInput(s); _gwBuildCamUi(box); s.played = true; s.loadMs = performance.now() - s.started; host.style.visibility = ''; s.card.remove(); box.focus({ preventScroll: true }); openNote(s); });
        }));
      } catch (error) { console.error('[garden]', error); trouble(error && error.message || error); }
    }, 0);
  }
  const point = (x, y) => active() && live.world ? live.world.point(x, y) : null, pick = (x, y) => active() && live.world && !inRoom() && GardenVale3D.on() ? GardenVale3D.pick(x, y) : null;
  /** The garden as you see it now, as a PNG. */
  async function capture(frame) {
    const s = live; if (!s || !s.ready || inRoom()) throw new Error('The outdoor garden is not open.');
    const picture = await GardenVale3D.photo({ w: 1600, aspect: frame && frame.w && frame.h ? frame.w / frame.h : 4 / 3 }); if (!picture) throw new Error('A garden photo is already being taken.');
    return new Promise((done, bad) => picture.toBlob(b => b ? done(b) : bad(new Error('The garden photo could not be made.')), 'image/png'));
  }
  function destroy() {
    const s = live; if (!s) return; clearHover(s); if (_fxS.live) _fxS.live.stop(true); setAmbientPaused(null);
    if (inRoom()) GardenNativeRooms.leave();
    live = null; s.dead = true; s.box.classList.remove('gd-away'); gardenPlayRest(); clearTimeout(s.slowTimer); clearTimeout(s.againT); clearTimeout(s.turnT); GardenVale3D.detach(); if (s.rest) { s.rest(); document.removeEventListener('visibilitychange', s.wake); } if (s.resize) s.resize.disconnect(); if (s.hands) s.hands.abort();
    _ptwStop(); if (s.scene) s.scene.end(); if (s.world) s.world.destroy(); s.host.remove(); if (s.card) s.card.remove();
    _gw.on = false; _gw.svg = null; _gdp.svg = null; _gw.nativeWorld = null; gardenNativeRelease(s.scene);
  }
  const status = () => live ? { ready: live.ready, session: live.id, native: true, backend: '3d', frames: live.frames, loadMs: live.loadMs || performance.now() - live.started, syncs: { full: live.syncFull || 0, reused: live.syncReused || 0 }, room: inRoom(), lastError } : { ready: false, backend: 'none', lastError };
  return { active, isReady: () => !!(live && live.ready && !live.dead), scene, root, world, wanted: () => true, mount, sync, point, pick, capture, destroy, trouble, status, enterRoom, leaveRoom, swapRoom, inRoom, again, away, matrix, setAmbientPaused, setPhotoFilter(filter) { if (live) live.host.style.filter = String(filter || ''); }, float() { /* (small words over a thing were the painted garden's; the 3D one says it its own way) */ }, lighting: () => active() ? air : null, water: () => null, winter: () => null };
})();
