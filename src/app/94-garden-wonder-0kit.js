/* ============================================================
   GARDEN WONDER, the kit (docs/dev/HUNDRED_WORLD.md). User request, 1 Nov 2026: significant things that surprise, that make the garden a world you enjoy being in.

     wdMod({id, pref, fun, visit, begin(m), painted(m), tick(m), frame(dt), end()})   one part of the world. fun: false stays on at Fun Off; visit: true runs in a friend's garden too; pref: a Settings switch
     wdSprite(spec)              gardenWorldAdd, removed when you leave
     wdGlow(id, svg, x, y)       something that shines over the night (the night is painted over everything in the objects layer); a repaint wipes the fx layer, so ask again each tick
     wdTalk(o)                   someone speaks: a strip at the foot of the stage, never a pop-up over your work
     wdWhisper(text)             one quiet line that fades by itself
     wdMoon(iso), wdSound(list), wdNear(x, y, r)

   SAVES: state.garden.wd, entry by entry (lib/sync/model.mjs), so two devices add up. Ids and days only: no friend's text, nothing about tasks or money.
   Everything sold or found shows in the world; a friend sees what is in the snapshot's `wd` (gardenWonderWire).
   ============================================================ */
const _wd = { on: false, key: '', dir: null, t: 0, tickT: 0, sprites: new Set(), glows: new Map(), live: [], talk: null, wh: null };
const _WD_MODS = [];
function wdMod(o) { _WD_MODS.push(o); }
function _wdG() { return _gdG().wd; }
function _wdGet(k) { return _wdG()[k]; }
function _wdSave() {
  // Discoveries and physical arrangements are gameplay changes: keep the
  // normal short save delay and pending-change merge guard, without app Undo.
  if (typeof state !== 'undefined' && state) state._localDirty = true;
  try { if (typeof saveUI === 'function') saveUI(); } catch (e) { /* the queued server save still carries the change */ }
  if (typeof schedulePersist === 'function') schedulePersist();
}
function _wdSet(k, v) { _wdG()[k] = v; _wdSave(); }
function _wdToday() { return gardenDay(); }   // (the day in the garden you stand in: 94-garden-live-8co.js)
function _wdDaysBetween(a, b) { const x = Date.parse(a + 'T12:00:00Z'), y = Date.parse(b + 'T12:00:00Z'); return Number.isFinite(x) && Number.isFinite(y) ? Math.round((y - x) / 86400000) : 0; }   // clock-ok: the distance between two ISO days
function _wdFriendId() { try { return typeof _gsvIdOf === 'function' ? _gsvIdOf(state.view) : null; } catch (e) { return null; } }
/* ---------- world cells: every place these files use, worked out from GARDEN_AREAS and GARDEN_PROPS, so a moved map moves them too. List of tables: WD_AT here, WD_FINDS in 3finds. ---------- */
function _wdPt(id, dx, dy) { const p = GARDEN_PROPS.find(x => x.id === id), b = !p ? { x: 10, y: 12 } : p.door ? { x: p.door.x + 0.5, y: p.door.y + 0.5 } : { x: p.x + p.w / 2, y: p.y + p.h / 2 }; return { x: b.x + (dx || 0), y: b.y + (dy || 0) }; }
/** A place by the nearest thing of a KIND to the arrival point (94-garden-zz-7act-0scan.js gardenAffordThings), worked out when it is
 *  asked for, on whatever layout is loaded: { x, y (world cells: the thing's middle plus dx, dy), ok }. No thing of that kind: ok false and
 *  x, y NaN (the feature is not shown; never a fixed corner of the map). more: extra fields (a second place). */
function _wdKindPt(kinds, dx, dy, more) {
  const K = new Set(kinds), memo = { key: null, p: null };
  const find = () => {
    let key = ''; try { key = typeof _gks !== 'undefined' ? String(_gks.key) + '|' + String(_gks.dkey) : ''; } catch (e) { key = ''; }
    if (memo.p && memo.key === key && key) return memo.p;
    let best = null;
    try {
      const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start || { x: GARDEN_WORLD.cols / 2, y: GARDEN_WORLD.rows / 2 }; let bd = 1e9;
      for (const t of gardenAffordThings()) { if (!K.has(t.kind)) continue; const d = Math.hypot(t.x - st.x, t.y - st.y); if (d < bd) { bd = d; best = t; } }
    } catch (e) { best = null; }
    memo.key = key; memo.p = best ? { x: best.x + (dx || 0), y: best.y - (best.h || 1) / 2 + (dy || 0) } : null;
    if (!best && !memo.said) { memo.said = 1; try { console.info('[garden] no ' + kinds.join(' or ') + ' in this layout: what stands by one is not shown'); } catch (e) { /* none */ } }
    return memo.p;
  };
  const o = { get x() { const p = find(); return p ? p.x : NaN; }, get y() { const p = find(); return p ? p.y : NaN; }, get ok() { return !!find(); } };
  return Object.assign(o, more || {});
}
const _WD_LAKE = (GARDEN_AREAS.find(a => a.id === 'lake') || {}).water || { x: 0, y: 13, w: 28, h: 17 };
const _WD_SEAT6 = GARDEN_WORLD.v >= 6 && GardenIslandLayout.data.static.find(r => r.id === 'stone-seat') || null;   // map 6: the island in the Mere is a real one, with Wren's stone seat on it
const _WD_ISLE_C = _WD_SEAT6 ? Object.freeze({ cx: _WD_SEAT6.cx, cy: _WD_SEAT6.cy + .6, rx: 3.5, ry: 2.3 }) : Object.freeze({ cx: _WD_LAKE.x + _WD_LAKE.w * 0.786, cy: _WD_LAKE.y + _WD_LAKE.h * 0.535, rx: 3.5, ry: 2.3 });
const WD_AT = Object.freeze({   // world cells
  isle: _WD_ISLE_C,
  road: (() => { const a = _wdPt('tackle-shop', -0.9, 0), s = { x: a.x, y: _WD_LAKE.y - 0.3 }, e = { x: _WD_ISLE_C.cx - 0.8, y: _WD_ISLE_C.cy - _WD_ISLE_C.ry + 0.1 }, at = (t, bend) => [s.x + (e.x - s.x) * t + bend, s.y + (e.y - s.y) * t]; return Object.freeze([[s.x, s.y], at(0.33, -0.5), at(0.66, -0.3), [e.x, e.y]]); })(),
  willow: Object.freeze({ x: _WD_ISLE_C.cx + 0.2, y: _WD_ISLE_C.cy - 1.2 }),
  seat: _WD_SEAT6 ? Object.freeze({ x: _WD_SEAT6.cx + .9, y: _WD_SEAT6.cy + .9 }) : Object.freeze({ x: _WD_ISLE_C.cx - 1.1, y: _WD_ISLE_C.cy + 0.8 }),
  bell: Object.freeze({ x: _WD_ISLE_C.cx + 1.9, y: _WD_ISLE_C.cy + 0.5 }),
  rowboat: Object.freeze({ x: _WD_ISLE_C.cx - 0.7, y: _WD_ISLE_C.cy - 2 }),
  rowHome: _wdPt('tackle-shop', -0.9, 0),
  postWalk: _wdPt('post-box', -0.1, 0.2),
  // the little red flag stands on the post box itself, at its foot (from its door it floated on the paving a cell above the
  // box once the rebuilt village turned the box to face the square, door on its north side)
  postFlag: (() => { const p = GARDEN_PROPS.find(x => x.id === 'post-box'); return p ? { x: p.x + p.w / 2, y: p.y + (p.h || 1) - 0.08 } : _wdPt('post-box', 0, -0.58); })(),
  bench: _wdPt('reed-bank', -0.3, 0.4),
  trunk: _wdPt('reed-bank', 1.2, -0.58),
  rug: _wdPt('notice-board', -1, -2.8),
  cairn: GARDEN_WORLD.v >= 6 ? _wdPt('notice-board', -1, 2.2) : _wdPt('notice-board', -2, 0.25),
  farShore: Object.freeze({ x0: _WD_LAKE.x + _WD_LAKE.w * 0.5, x1: _WD_LAKE.x + _WD_LAKE.w * 0.96, y: _WD_LAKE.y + _WD_LAKE.h * 0.8 }),
  lakeStars: Object.freeze({ x: _WD_LAKE.x + 1.2, y: _WD_LAKE.y + 2.2 }),
  feast: _wdPt('notice-board', 2.5, -2.3),
  fire: GARDEN_WORLD.v >= 6 ? _wdPt('camera-tripod', -2.5, 2.1) : _wdPt('camera-tripod', -0.5, 0.1),
  lanterns: _wdPt('pier', 0, 2.6),
  miceBack: _wdPt('sundial', -2, -2.4),
});
/* ---------- Settings: each kind can be turned down ---------- */
const WD_PREFS = Object.freeze([
  ['folk', 'People who call by', 'The vale’s folk, one at a time, who come to your garden, remember what you have done, and have stories of their own.'],
  ['story', 'Darker turns in the story', 'The vale’s story has some sad and serious parts. Turn this off for a gentler telling.'],
  ['post', 'The snail post', 'Letters and postcards, brought slowly by a snail.'],
  ['days', 'Small days in the calendar', 'A lantern on the lake, a supper, a fire: a few days a year, in the world.'],
  ['weather', 'Weather you can feel', 'Footprints in snow and after rain, and whatever else leaves them.'],
  ['still', 'Things that come to you', 'A bird on your head if you stand still long enough.'],
  ['night', 'After dark', 'Named moons, moths at the sheet, falling stars, mushrooms after rain and night walks.'],   // 94-garden-zz-afterdark-*.js
  ['fair', 'The travelling fair', 'Four times a year a fair comes by sea for three days, with rides, stalls and prizes. The games booth stays either way.'],   // (p7fair) 94-garden-zz-8fair-*.js
  ['home', 'Welcome home after a trip', 'Back from a few days away, and the vale has minded your garden: a banner, a little welcome and a diary of what grew. It reads only your trip’s dates, and tells nobody.'],   // (p7fair step 2) 94-garden-zz-8fair-8home.js
]);
function _wdOn(k) { try { const p = _gdG().prefs.wd; return !p || p[k] !== false; } catch (e) { return true; } }
registerSettingsGroup({
  id: 'garden-world', title: 'Garden world', icon: 'trees', order: 62,
  description: 'What happens in your garden on its own. Nothing here ever changes a task, an event or your money.',
  render(el) {
    for (const [k, label, hint] of WD_PREFS) {
      el.appendChild(_settingsRow(label, hint, _settingsSwitch(_wdOn(k), label, (on) => {
        const g = _gdG(); g.prefs.wd = Object.assign({}, g.prefs.wd, { [k]: !!on }); _wdSave();
        if (_wd.on) { const m = gardenHere(); gardenWonderStop(); gardenWonderSync(m); }
      })));
    }
  },
});
/* ---------- the moon: the real one ---------- */
const _WD_SYN = 29.530588853;
function wdMoonAge(iso) { const d = (Date.parse(iso + 'T12:00:00Z') - Date.UTC(2000, 0, 6, 18, 14)) / 86400000; return ((d % _WD_SYN) + _WD_SYN) % _WD_SYN; }   // clock-ok: the age of the moon on an ISO day
function wdMoon(iso) {
  const a = wdMoonAge(iso), mid = _WD_SYN / 2, toFull = a <= mid ? mid - a : mid + _WD_SYN - a, full = Math.abs(a - mid) <= 1.3;
  const name = full ? 'full' : a < 1.3 || a > _WD_SYN - 1.3 ? 'new' : a < mid ? 'waxing' : 'waning';
  return { age: a, full, name, toFull: Math.round(toFull) };
}
/* ---------- the world's loop: one sprite that does nothing but this; it stops when the world's loop stops ---------- */
function _wdActive(M, m) { return (M.fun === false || gardenFun() !== 'off') && (!M.pref || _wdOn(M.pref)) && gardenActivityActive(M.id, m); }
function _wdReconcile(m) {
  const wanted = _WD_MODS.filter(M => (!m.visit || M.visit) && _wdActive(M, m)), keep = new Set(wanted);
  for (const M of _wd.live) if (!keep.has(M)) {
    try { if (M.end) M.end(); gardenActivityRetire(M.id, m); } catch (e) { console.error('[garden wonder]', M.id, e); }
  }
  const previous = new Set(_wd.live);
  // in the 3D world they do not all begin inside one step of the way in: they wait in a row, and _wdDue lets them begin a few at a time
  if (window.GardenVale3D && GardenVale3D.wanted()) { _wd.live = wanted.filter(M => previous.has(M)); _wd.due = wanted.filter(M => !previous.has(M)); return; }
  _wd.live = wanted; _wd.due = [];
  for (const M of wanted) if (!previous.has(M) && M.begin) { try { M.begin(m); } catch (e) { console.error('[garden wonder]', M.id, e); } }
}
/** How much of this frame the garden's own planning may have: it draws on the same purse as what the 3D world builds (V.mayTake, 00-core.js); 0: not this frame. Then _wdTook(since). */
function _wdMay(who, ms, wait) { const V = window.Vale3D; return V && V.mayTake && V.stage && V.stage.r ? V.mayTake(who, ms, wait) : ms; }   // (wait: after how many pictures with nothing it is let in all the same)
function _wdTook(t0) { const V = window.Vale3D; if (V && V.took && V.stage && V.stage.r) V.took(t0); }
/** The next few that wait to begin, about four milliseconds of them; not while the 3D world is still being made. One with much to work out first does that a little at a time: prepare(ms) is true when it is done, and
 *  the ones that need no such work take turns with it (the villagers' map of the ways held up everyone behind it for minutes). */
function _wdDue() {
  if (!_wd.due || !_wd.due.length || GardenVale3D.busy()) return; const f = window.Vale3D ? Vale3D.frame : 0; if (_wd.dueF === f) return; _wd.dueF = f;   // (once a picture, however many steps of the garden's clock one takes)
  const ms = Math.min(4, _wdMay('wonders', 4, 3)); if (!ms) return; const t0 = performance.now(); try { _wdBegin(ms, t0); } finally { _wdTook(t0); }
}
function _wdBegin(ms, t0) {
  const m = gardenHere(), Q = _wd.due; _wd.turn = !_wd.turn;
  do {
    const M = _wd.turn && Q.find(q => !q.prepare) || Q.find(q => q.prepare) || Q[0]; try { if (M.prepare && !M.prepare(ms)) return; } catch (e) { console.error('[garden wonder]', M.id, e); }
    Q.splice(Q.indexOf(M), 1); const on = new Set(_wd.live).add(M); _wd.live = _WD_MODS.filter(q => on.has(q));
    try { if (M.begin) M.begin(m); if (M.painted) M.painted(m); } catch (e) { console.error('[garden wonder]', M.id, e); }
  } while (Q.length && _wd.due === Q && performance.now() - t0 < ms / 2);
}
function gardenWonderSync(m) {
  if (typeof _gw === 'undefined' || !_gw.on || !m) return;
  const key = m.visit ? 'v' + (_wdFriendId() || '') : 'o';
  if (_wd.on && _wd.key !== key) gardenWonderStop();
  if (!_wd.on) {
    _wd.on = true; _wd.key = key; _wd.t = 0; _wd.tickAt = 0; _wd.lastF = 0;
    _wd.live = [];
    _wd.dir = gardenWorldAdd({ id: 'wonder', simulationOnly: true, svg: '', x: 0, y: -2, lift: 0, still: true, update: _wdFrame });
  }
  _wdReconcile(m);
  for (const M of _wd.live) if (M.painted) { try { M.painted(m); } catch (e) { console.error('[garden wonder]', M.id, e); } }
}
/* (speed pass) A module whose frame or tick throws over and over is switched off for this visit after a few tries: it logged an error every
 * frame (sixty a second, each costing more than the frame's own work) and never stopped. */
function _wdFail(M, op, e) {
  const n = M['_wdFail' + op] = (M['_wdFail' + op] || 0) + 1;
  if (n <= 3) console.error('[garden wonder]', M.id, e);
  if (n === 3) console.error('[garden wonder]', M.id, op, 'keeps failing: it is switched off until the garden is opened again');
}
function _wdFrame(dt) {
  // real time, not the loop's dt: that is capped per frame, and the loop looks in rarely when nothing is moving
  const now = performance.now(), real = _wd.lastF ? Math.min(2, (now - _wd.lastF) / 1000) : dt; _wd.lastF = now; _wd.t += real; if (!_gw.unseen) _wdDue();
  const on = _gw.unseen ? _wd.live.filter(M => M.home) : _wd.live;   // (you are away and a friend is out here: only what this page moves for them, `home`)
  for (const M of on) if (M.frame && !(M._wdFailframe >= 3)) { try { M.frame(dt); M._wdFailframe = 0; } catch (e) { _wdFail(M, 'frame', e); } }
  // once a second everybody has a turn: the turns are spread over as many frames as they need, so that they never all land in one
  if (!(_wd.tickQ && _wd.tickQ.length)) { if (now - _wd.tickAt < 1000) return; _wd.tickAt = now; if (!_gw.unseen) { _wdReconcile(gardenHere()); if (_wd.talk) _wdTalkCheck(); } _wd.tickQ = on.filter(M => M.tick); if (performance.now() - now > 6) return; }
  const m = gardenHere(), t0 = performance.now();
  while (_wd.tickQ.length && performance.now() - t0 < 3) { const M = _wd.tickQ.shift(); if (!_wd.live.includes(M) || M._wdFailtick >= 3) continue; try { M.tick(m); M._wdFailtick = 0; } catch (e) { _wdFail(M, 'tick', e); } }
}
function gardenWonderStop() {
  if (!_wd.on) return;
  for (const M of _wd.live) if (M.end) { try { M.end(); } catch (e) { console.error('[garden wonder]', M.id, e); } }
  for (const M of _wd.live) M._wdFailframe = M._wdFailtick = 0;   // (a module switched off after failing gets its next chance with the next visit)
  _wd.on = false; _wd.live = []; _wd.due = []; wdTalkClose(true);
  for (const S of [..._wd.sprites]) { try { S.remove(); } catch (e) { /* gone */ } }
  if (_wd.dir) { try { _wd.dir.remove(); } catch (e) { /* gone */ } _wd.dir = null; }
  for (const g of _wd.glows.values()) g.remove();
  _wd.glows.clear();
}
/* ---------- things in the world ---------- */
function wdSprite(spec) {
  if (spec.row && typeof gardenCastWalkSync === 'function') { const up = spec.update; spec.update = function (dt, S) { const out = up ? up.call(this, dt, S) : undefined; gardenCastWalkSync(S); return out; }; }   // the painted cast walk when they walk
  const S = gardenWorldAdd(Object.assign({ lift: 0, ground: false }, spec)), rm = S.remove;
  _wd.sprites.add(S);
  S.remove = () => { _wd.sprites.delete(S); rm(); };
  return S;
}
/** Change a sprite's drawing: it holds for the node it has now and for the one a repaint makes. */
function wdArt(S, svg) { if (S.svg === svg) return; S.svg = svg; if (S.node) S.node.innerHTML = svg; }
function wdGlow(id, markup, x, y) {
  const svg = typeof _gw !== 'undefined' ? _gw.svg : null, host = svg && (svg.querySelector('.gd-ui .gd-fx') || svg.querySelector('.gd-actors')); if (!host) return null;
  let g = _wd.glows.get(id);
  if (!g || !g.isConnected || g._mk !== markup) {
    if (g) g.remove();
    g = gardenSceneElement('g'); g.setAttribute('class', 'wd-glow'); g.innerHTML = markup; g._mk = markup; if (typeof gardenSoftGlowIn === 'function') gardenSoftGlowIn(g); host.appendChild(g); _wd.glows.set(id, g);
  }
  const W = GARDEN_WORLD, tf = `translate(${(x * W.cellW).toFixed(1)} ${(W.sky + y * W.cellH).toFixed(1)})`;
  if (g.getAttribute('transform') !== tf) g.setAttribute('transform', tf);
  return g;
}
function wdGlowOff(id) { const g = _wd.glows.get(id); if (g) { g.remove(); _wd.glows.delete(id); } }
function wdNear(x, y, r) { return typeof _gw !== 'undefined' && Math.hypot(_gw.px - x, _gw.py - y) <= r; }
/** A free point near this one, or null. */
function wdFreeNear(x, y, r) {
  const p = typeof _gwNearestFreePt === 'function' ? _gwNearestFreePt(x, y, r || 3) : null;
  if (p && typeof gardenKitCovers === 'function' && gardenKitCovers(p.x, p.y)) return gardenKitFreeNear(x, y, r || 3);   // (folk3: never on the day's stalls, brazier or card table: 94-garden-wonder-folk3-6kit.js)
  return p;
}
/* ---------- sound: only if the game's Sounds are on ---------- */
function wdSound(list, out) {
  try {
    if (typeof _gmG !== 'function' || !_gmG().prefs.sounds || document.hidden) return;
    const ac = gardenAudioContext(); if (!ac) return;
    const t0 = ac.currentTime + 0.01;
    for (const [f, d, type, peak, at] of list) {
      const o = ac.createOscillator(), v = ac.createGain(), s = t0 + (at || 0);
      o.type = type || 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(peak, s + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(v); v.connect(out || (typeof gardenSoundOut === 'function' ? gardenSoundOut(ac) : ac.destination)); o.start(s); o.stop(s + d + 0.05);
    }
  } catch (e) { /* no sound, no matter */ }
}
/* ---------- someone speaks ---------- */
function _wdBox() { return typeof _gw !== 'undefined' && _gw.box ? _gw.box : null; }
/** o: {name, art (svg inside a 44 by 56 frame, feet at 0,0), lines: [text], actions: [{label, run, primary}], at: {x, y}, bye (the last button's word), onClose} */
/** The words come as they are said; a click brings the rest at once. */
function _wdSpeak(T, p, text) {
  p.textContent = ''; T.saidAt = 0; if (typeof _gaMotion === 'function' && !_gaMotion()) { p.textContent = text; return; }
  let n = 0; const k = Math.min(.03, 3.6 / Math.max(1, text.length)); for (const w of text.split(/(\s+)/)) { if (!w) continue; if (/^\s/.test(w)) { p.appendChild(document.createTextNode(w)); continue; } const s = document.createElement('span'); s.className = 'wd-w'; s.textContent = w; s.style.animationDelay = (n * k).toFixed(2) + 's'; p.appendChild(s); n += w.length + (/[.!?…]”?$/.test(w) ? 9 : /[,;:]$/.test(w) ? 4 : 1); }
  T.saidAt = performance.now() + n * k * 1000;
}
/** Still talking? Then all of it now, and true. */
function _wdSpoken(T) { if (!T.saidAt || performance.now() > T.saidAt - 120) return false; T.saidAt = 0; for (const s of T.el.querySelectorAll('.wd-w')) s.style.animation = 'none'; return true; }
/** With a friend beside you: they see the words, may come in, and either of you answers (94-garden-zz-together-1core.js). who: an id for the voice; own: 1 only for you;
 *  dark: 1 grown-up words. T.put(text, answers, press) shows somebody else's talk in this card. */
function wdTalk(o) {
  wdTalkClose(true); { const f = typeof _tahMeet === 'function' ? _tahMeet(o) : null; if (f) return _tahJoin(f, o); }
  const box = _wdBox(); if (!box) return;
  const el = document.createElement('div'); el.className = 'wd-talk'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', o.name ? o.name + ' is talking to you' : 'Something to read');
  el.innerHTML = (o.art ? `<div class="wd-talk-art" aria-hidden="true"><svg viewBox="-24 -54 48 60" width="72" height="90">${o.art}</svg></div>` : '') + '<div class="wd-talk-in"><b class="wd-talk-n"></b><p class="wd-talk-t" aria-live="polite"></p><div class="wd-talk-go"></div></div>';
  el.querySelector('.wd-talk-n').textContent = o.name || '';
  if (!o.name) el.querySelector('.wd-talk-n').remove();
  const lines = (o.lines || []).filter(Boolean), T = { el, o, i: 0, act: typeof _ga !== 'undefined' && _ga.cur && _ga.cur.row.seat == null && !_ga.cur.row.lying && performance.now() - (_ga.cur.t0 || _ga.cur.at) < 900 ? _ga.cur : null };   // (act: the notice you are reading. When the words go, so does the reading)
  _wd.talk = T;
  const go = el.querySelector('.wd-talk-go');
  const btn = (label, run, primary) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm' + (primary ? ' btn-primary' : ' btn-ghost'); b.textContent = label; b.onclick = run; go.appendChild(b); return b; };
  const X = T.X = { T, el, own: o.own || o.mir ? 1 : 0, name: o.name, who: o.who, x: o.at ? o.at.x : typeof _gw !== 'undefined' ? _gw.px : 0, y: o.at ? o.at.y : typeof _gw !== 'undefined' ? _gw.py : 0, d: o.dark ? 1 : 0, m: o.all || typeof gardenSceneBusy === 'function' && gardenSceneBusy() ? 1 : 0, press: (i) => { const b = T.told && T.told[i] || go.children[i]; if (b) b.click(); } };
  // (told when the click is over: by then a row of things to choose from (.wd-give) stands in the card too, and the other may choose from it as well)
  const told = () => { if (typeof _tahTell !== 'function' || X.own) return; T.told = null; const n = T.tellN = (T.tellN || 0) + 1; queueMicrotask(() => { if (_wd.talk !== T || T.tellN !== n || X.own) return; const L = T.told = [...go.children]; L.push(...[...el.querySelectorAll('.wd-give button')].filter(b => !b.disabled).slice(0, 9 - L.length)); L.forEach((b, i) => { const f = b.onclick; b.onclick = (ev) => { _tahPressed(X, i); return f ? f.call(b, ev) : undefined; }; }); _tahTell(X, lines[T.i], L.map(b => (b.closest('.wd-give') ? b.getAttribute('aria-label') || b.title : '') || b.textContent)); }); };
  T.put = (text, answers, press) => { _wdSpeak(T, el.querySelector('.wd-talk-t'), text); go.textContent = ''; T.at = performance.now(); let did = false; T.next = () => { if (_wd.talk !== T) return false; if (_wdSpoken(T)) return true; if (answers.length > 1) return false; if (!did) { did = true; press(0); } return true; }; answers.forEach((t, i) => { const b = btn(t, () => { if (did) return; did = true; for (const q of go.children) q.disabled = true; b.classList.add('is-picked'); press(i); }, i === 0); if (i === 0) b.focus({ preventScroll: true }); }); };
  const show = () => {
    _wdSpeak(T, el.querySelector('.wd-talk-t'), lines[T.i] || '');
    go.textContent = ''; if (o.mir) return;
    if (T.i < lines.length - 1) { btn('Go on', () => { T.i++; show(); }, true).focus({ preventScroll: true }); told(); return; }
    let first = null; for (const a of o.actions || []) { const b = btn(a.label, () => a.run(T), a.primary); if (!first || a.primary && !first.primary) first = Object.assign(b, { primary: !!a.primary }); }
    const bye = btn(o.bye || 'Goodbye', () => wdTalkClose());
    told(); (first || bye).focus({ preventScroll: true });   // (a choice to make: the first one has the focus, so Space or Enter takes it; Tab moves along)
  };
  T.say = (text, actions) => { lines.length = 0; lines.push(text); T.i = 0; o.actions = actions || []; show(); };
  // a click anywhere on the world (or on the card), Space and Enter move it on: the next line, and on
  // the last line with nothing to choose, goodbye. With a choice to make, a click waits for it.
  T.next = () => { if (_wd.talk !== T) return false; if (_wdSpoken(T)) return true; if (T.i < lines.length - 1) { T.i++; show(); return true; } if (!(o.actions || []).length) { wdTalkClose(); return true; } return false; };
  if (!_wd.talkKeys) { _wd.talkKeys = true; document.addEventListener('keydown', (ev) => { if (wdTalkKey(ev) || wdTalkOff(ev)) { ev.preventDefault(); ev.stopPropagation(); } }, true); }
  T.at = T.t0 = performance.now(); el.addEventListener('click', (ev) => { if (!ev.target.closest('button,a,input,textarea,select') && T.next && performance.now() - (T.at || 0) > 250) T.next(); });
  el.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); wdTalkClose(); } else if (wdTalkKey(ev)) ev.preventDefault(); ev.stopPropagation(); });
  box.appendChild(el); show();
  // the portrait frames the whole figure: tall folk (Hollin's antlers, Quince's ears, the angler's hat) were cut off by the fixed frame (17 Nov 2026)
  const pv = el.querySelector('.wd-talk-art svg');
  if (pv) { try { const b = pv.getBBox(); if (b.height > 0 && (b.y < -54 || b.y + b.height > 6)) { const y0 = Math.min(-54, b.y - 2), y1 = Math.max(6, b.y + b.height + 2), h = y1 - y0, w = Math.max(h * 0.8, 2 * Math.max(-b.x, b.x + b.width) + 4); pv.setAttribute('viewBox', `${-w / 2} ${y0} ${w} ${h}`); } } catch (e) { /* not drawn yet: the fixed frame stays */ } }
  return T;
}
/** A click or Enter while someone is talking to you (the garden's own keys ask this first, so it never opens the talk again from its first
 *  line): the next line; on the last line with nothing to choose, goodbye; at a choice, the button that has the focus (the first choice,
 *  until Tab moves it). True when the key was used. */
function wdTalkKey(ev) {
  const T = _wd.talk; if (!T || !T.el || !T.el.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
  const k = ev.key; if (k === 'Escape') { wdTalkClose(); return true; } if (k !== 'e' && k !== ' ' && k !== 'Enter') return false;
  const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return false;
  if (ev.repeat || performance.now() - (T.at || 0) < 250) return true;   // (held down, or the very press that opened it: used, nothing more)
  const f = document.activeElement, focused = f && f.tagName === 'BUTTON' && T.el.contains(f) ? f : null;
  if (focused && (k !== 'e' || !/Go on/.test(focused.textContent))) { if (k !== 'e' || !T.next || !T.next()) focused.click(); return true; }
  if (T.next && T.next()) return true;
  const b = [...T.el.querySelectorAll('.wd-talk-go button, .wd-give button')].find(x => !x.disabled); if (b) b.click();
  return true;
}
/** A talk is beside you, it does not hold you. Escape ends it. A walking key gives the keys back to the garden and you walk, still talking; far enough off, it ends by itself
 *  (_wdTalkCheck). Indoors a step ends it: a room is too small to walk away in. A moment of the vale (X.m) lets you walk too, its words stay; it is left with Escape. True: the key is used up. */
function wdTalkOff(ev) {
  const T = _wd.talk; if (!T || !T.el || !T.el.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return false; const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return false;
  if (typeof gardenCardOpen === 'function' && gardenCardOpen()) return false; if (ev.key === 'Escape') { wdTalkClose(); return true; }
  if (!/^Arrow|^[wasd]$/i.test(ev.key) || ev.repeat || T.X && T.X.m && !(typeof _vsc !== 'undefined' && (_vsc.S || _vsc.G)) || typeof _gw === 'undefined' || !_gw.on) return false;
  if (typeof _grm !== 'undefined' && _grm.on) { if (performance.now() - (T.t0 || 0) > 200) wdTalkClose(); return false; } if (T.el.contains(document.activeElement)) { try { _gw.box.focus({ preventScroll: true }); } catch (e) { document.activeElement.blur(); } } return false;   // (the key goes on to be the step it is, out of doors or in a room)
}
function wdTalkClose(quiet) { const T = _wd.talk; if (!T) return; _wd.talk = null; if (T.act && _ga.cur === T.act) gartActStop(true); if (T.X && !T.X.own && typeof _tahOver === 'function') _tahOver(T.X); const had = T.el.contains(document.activeElement); gardenUiGone(T.el); T.el.remove(); if (had) { try { const b = typeof _gw !== 'undefined' && _gw.box && _gw.box.isConnected ? _gw.box : _wdBox(); if (b && b.focus) b.focus({ preventScroll: true }); } catch (e) { /* no stage */ } }   // (the keys go back to the garden: M and walking work at once)
  if (T.o.onClose && !quiet) { try { T.o.onClose(); } catch (e) { console.error('[garden wonder]', e); } } else if (T.o.onClose && quiet === true && T.o.closeQuiet) T.o.onClose(); }
/** Walked away from whoever you were talking to: they stop. */
function _wdTalkCheck() { const T = _wd.talk; if (!T) return; const a = T.o.at || !(typeof _grm !== 'undefined' && _grm.on) && T.X; if (a && !(T.X && T.X.m) && !wdNear(a.x, a.y, 5)) wdTalkClose(); else if (!T.el.isConnected) { const box = _wdBox(); if (box) box.appendChild(T.el); } }
function wdWhisper(text, ms) { gardenMessage(text, { ms }); }
function wdAmbient(text, ms, source) { gardenMessage(text, { ms, ambient: true, source: source || 'wonder' }); }
/** A page to read, or something found: the kit's own dialog, since you asked to see it. */
function wdPage(o) {
  openDialog({
    title: o.title, width: o.width || 480, className: 'wd-pagedlg gd-popup',
    body(el) {
      if (o.art) { const a = _gdpEl('div', 'wd-page-art'); a.innerHTML = o.art; el.appendChild(a); }
      for (const t of o.text || []) el.appendChild(_gdpEl('p', 'wd-page-p', t));
      if (o.sign) el.appendChild(_gdpEl('p', 'wd-page-sign', o.sign));
      if (o.foot) el.appendChild(_gdpEl('p', 'muted wd-page-foot', o.foot));
      if (o.after) o.after(el);
    },
  });
}
/** What a friend sees of all this: ids and numbers. */
function gardenWonderWire() {
  const w = _wdG(), out = {}, sk = [];
  let st = 0, f = 0;
  for (const k of Object.keys(w)) { if (k.startsWith('sk.')) sk.push(k.slice(3)); else if (k.startsWith('st.')) st++; else if (k.startsWith('ff.')) f++; }
  if (sk.length) out.sk = sk.slice(0, 24);
  if (st) out.st = Math.min(999, st);
  if (f) out.f = Math.min(99, f);
  if (w['lr.w7']) out.w = 1;
  const activity = gardenActivityRow(gardenActivitySelection(gardenModel())); out.aw = activity ? activity.n : 0;
  if (typeof gardenListeningWalkMask === 'function') { const el = gardenListeningWalkMask(w); if (el) out.el = el; }
  if (typeof gardenShadowCourtyardWire === 'function') { const sc = gardenShadowCourtyardWire(w); if (sc) out.sc = sc; }
  if (typeof gardenShadowCourtyardAnchor === 'function') { const sa = gardenShadowCourtyardAnchor(w); if (sa) out.sa = sa; }
  if (typeof gardenGameWire === 'function') { const gb = gardenGameWire(w); if (gb) out.gb = gb; }   // (folk3: your games' wins and bests, for a friend's Games board)

  if (typeof gardenP3Wire === 'function') { try { gardenP3Wire(w, out); } catch (e) { /* optional */ } }   // (p3folk: your birthday, today's tea, rosettes, tins, the rumour: 94-garden-p3folk-3wire.js cleans them)
  return Object.keys(out).length ? out : null;
}
function _wdTheir(m) { return (m && m.visit && m.visit.snap && m.visit.snap.wd) || {}; }
function _wdPlural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
