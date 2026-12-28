/* ============================================================
   WHAT NOW, 2: the page (key N) and the marker.
     nowOpen(on)        the page at the left of the picture: it does not stop the world
     nowGoal()          { x, y, n (words), b (who set it) } or null: ONE goal, the same for everybody in the garden (row 'pn.goal' of 94-garden-found-0rules.js, so it is on the town map too)
     nowGoalSet(x, y, words) / nowGoalEnd()
   The goal is a marker in the picture where it is, or at the picture's edge on the side it lies. It goes when you are there; with friends about, when all of you are.
   "Walk me there" finds the quickest way with everything that runs, and sets off (94-garden-zz-9townmap-2way.js). Your own keys take over at any time.
   ============================================================ */
const _nowU = { on: false, el: null, btn: null, bar: null, busy: '', key: '', had: null, mk: null, x: null, y: null, wait: '' };
const NOW_GOAL = 'pn.goal';
function nowGoal() { try { const v = typeof foGet === 'function' && foGet(NOW_GOAL); return v ? { x: v.x / 100, y: v.y / 100, n: v.n || 'Here', b: v.b || '' } : null; } catch (e) { return null; } }
function nowGoalSet(x, y, words) { const r = foEdit([[NOW_GOAL, { x: Math.round(x * 100), y: Math.round(y * 100), n: foText(String(words || ''), 24), i: 'users', d: _gdToday(), b: foMe() }]], { label: 'the goal', sure: true, noUndo: true }); if (!r.ok) gardenToast(r.msg, { icon: 'flag' }); else { try { gardenSfx('place'); } catch (e) { /* quiet */ } _nowPaint(true); } return r.ok; }
function nowGoalEnd() { if (nowGoal()) foEdit([[NOW_GOAL, null]], { label: 'the goal', sure: true, noUndo: true }); _nowPaint(true); }
const _nowSafe = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const _nowOk = () => typeof _gtmOk === 'function' && _gtmOk() && typeof _gw !== 'undefined' && _gw.on;

/* ---------- the page ---------- */
function nowOpen(on) {
  const box = _ghBox(); if (!box || !_nowOk()) return false; on = on == null ? !_nowU.on : !!on; if (on) { _ghClosePanels(box); _nowU.on = true; _now.L = null; _nowPaint(true); const b = _nowU.el.querySelector('.nw-go') || _nowU.el; b.focus({ preventScroll: true }); try { gardenSfx('open'); } catch (e) { /* quiet */ } } else if (_nowU.on) { _nowU.on = false; if (_nowU.el) _nowU.el.hidden = true; _ghFocusStage(box); }
  if (_nowU.btn) _nowU.btn.setAttribute('aria-expanded', String(_nowU.on)); return true;
}
function _nowPaint(force) {
  const box = _ghBox(); if (!box) return; _nowBtn(box); if (!_nowU.on) return; let el = _nowU.el; if (!el || el.parentNode !== box) { if (el) el.remove(); el = _nowU.el = document.createElement('section'); el.className = 'nw'; el.tabIndex = -1; el.setAttribute('aria-label', 'What now?'); el.addEventListener('click', _nowClick); el.addEventListener('keydown', _nowKey); for (const t of ['pointerdown', 'wheel', 'dblclick']) el.addEventListener(t, ev => ev.stopPropagation(), { passive: true }); box.appendChild(el); }
  const L = nowIdeas(6), G = nowGoal(), F = gardenMapFriends(), key = L.map(q => q.k + (q.far / 12 | 0)).join() + '|' + (G ? G.n + G.b : '') + '|' + F.length + '|' + _nowU.busy; el.hidden = false; if (!force && key === _nowU.key) return; _nowU.key = key; _nowU.L = L; const at = el.contains(document.activeElement) && document.activeElement.dataset ? document.activeElement.dataset.f : '';
  const far = (q) => q.x == null ? '' : q.far < 6 ? 'right here' : gardenMapTime(q.far * 1.3 / GTM_FEET);
  el.innerHTML = `<header><h2>What now?</h2><button type="button" data-f="x" data-do="close" aria-label="Close">${icon('x')}</button></header>`
    + (G ? `<div class="nw-goal">${icon('flag')}<span><b>${_nowSafe(G.n)}</b><i>${F.length ? (G.b === foMe() ? 'You chose it. Everybody here sees it.' : 'Your friend chose it, for all of you.') : 'You are on your way.'}</i></span><button type="button" data-f="end" data-do="end">Drop it</button></div>` : '')
    + `<ol>${L.map((q, i) => `<li class="nw-i"><span class="nw-ic" data-k="${q.kind}">${icon(q.icon)}</span><div class="nw-t"><b>${_nowSafe(q.title)}</b><p>${_nowSafe(q.why)}</p><div class="nw-a">${q.run ? `<button type="button" class="nw-go" data-f="g${i}" data-go="${i}">${q.act || 'How?'}</button>` : `<button type="button" class="nw-go" data-f="g${i}" data-go="${i}">Walk me there</button><button type="button" class="nw-mark" data-f="m${i}" data-mark="${i}">${F.length ? 'Mark it for us' : 'Mark it'}</button><span class="nw-far">${far(q)}</span>`}</div></div></li>`).join('')}</ol>`
    + (L.length ? '' : '<p class="nw-none">Nothing in particular. That is allowed.</p>') + `<footer><button type="button" class="nw-more" data-f="more" data-do="more">${icon('refresh-cw')}Something else</button><span><kbd>N</kbd> opens and closes this</span></footer>`;
  if (at) { const b = el.querySelector(`[data-f="${at}"]`); if (b) b.focus({ preventScroll: true }); }
}
/** The way there, worked out a little at a time, and off you go. */
function _nowWalk(q) {
  if (_nowU.busy) return; if (_gw.px >= GARDEN_WORLD.cols || typeof gardenLayer === 'function' && gardenLayer()) { nowGoalSet(q.x, q.y, q.title); nowOpen(false); gardenToast('Go out first, then follow the flag.', { icon: 'door-open' }); return; }
  if (!nowGoalSet(q.x, q.y, q.title)) return; nowOpen(false); if (_nowFar(q.x, q.y) < 60) { gardenMapGo({ secs: 9, by: [], legs: [{ go: 'walk', to: { x: q.x, y: q.y }, secs: 9 }] }, q.title); return; }   // (near: your own feet, at once)
  gardenToast('Asking about trams and boats.', { icon: 'map-pin' }); _nowU.busy = q.k; const x = _gw.px, y = _gw.py, G = gardenMapWays(q.x, q.y), end = (say) => { _nowU.busy = ''; if (say) gardenToast(say, { icon: 'map-pin-off' }); };
  const step = () => { const g = nowGoal(); if (_nowU.busy !== q.k || !g || g.n !== foText(q.title, 24) || Math.hypot(_gw.px - x, _gw.py - y) > 6) { end(); return; } const t = performance.now(); try { for (;;) { const s = G.next(); if (s.done) { const W = s.value; if (!W || !W.length) { end('There is no way there on foot or by ride. Perhaps with a boat of your own.'); return; } end(''); gardenMapGo(W[0], q.title); return; } if (performance.now() - t > 6) break; } } catch (e) { console.error('[what now]', e); end('The map has lost its way. Try again.'); return; } setTimeout(step, 4); }; step();
}
function _nowClick(ev) {
  const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); const d = b.dataset, L = _nowU.L || []; if (d.do === 'close') nowOpen(false); else if (d.do === 'more') { nowShuffle(); try { gardenSfx('page'); } catch (e) { /* quiet */ } _nowPaint(true); } else if (d.do === 'end') { gardenMapTripEnd('stop'); nowGoalEnd(); }
  else if (d.go != null) { const q = L[+d.go]; if (!q) return; if (q.run) { nowOpen(false); q.run(); } else _nowWalk(q); } else if (d.mark != null) { const q = L[+d.mark]; if (q && nowGoalSet(q.x, q.y, q.title)) nowOpen(false); }
}
function _nowKey(ev) {
  const k = ev.key; ev.stopPropagation(); if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (k === 'Escape' || k === 'n' || k === 'N') { ev.preventDefault(); nowOpen(false); return; } const B = [..._nowU.el.querySelectorAll('.nw-go, .nw-more')], i = B.indexOf(document.activeElement); if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); const t = B[Math.max(0, Math.min(B.length - 1, (i < 0 ? 0 : i + (k === 'ArrowDown' ? 1 : -1))))]; if (t) t.focus(); }
}
/** Two small buttons beside your coins: What now? and the sound, which is off until you want it. */
function _nowBtn(box) {
  const hud = box.querySelector(':scope > .gd-hud'); let el = _nowU.bar; if (!hud) { if (el) el.hidden = true; return; }
  if (!el || el.parentNode !== box) {
    if (el) el.remove(); el = _nowU.bar = document.createElement('div'); el.className = 'nw-bar'; el.innerHTML = `<button type="button" class="nw-open" aria-expanded="false" aria-label="What now? (N)">${icon('compass')}<span>What now?</span></button><button type="button" class="nw-snd"></button>`; for (const t of ['pointerdown', 'dblclick']) el.addEventListener(t, ev => ev.stopPropagation());
    _nowU.btn = el.firstChild; _nowU.btn.addEventListener('click', ev => { ev.stopPropagation(); nowOpen(); }); el.lastChild.addEventListener('click', ev => { ev.stopPropagation(); _nowSound(!_gsPrefs().on); }); box.appendChild(el); _nowU.snd = null;
  }
  const on = _gsPrefs().on; if (_nowU.snd !== on) { _nowU.snd = on; const b = el.lastChild; b.innerHTML = icon(on ? 'volume-2' : 'volume-x'); b.setAttribute('aria-label', on ? 'Turn the sound off' : 'Turn the sound on'); b.title = on ? 'Sound is on' : 'Sound is off'; b.classList.toggle('is-off', !on); }
  const x = hud.offsetLeft + (hud.querySelector('.gd-hud-summary') || hud).offsetWidth + 12; el.hidden = hud.hidden || !hud.offsetWidth; if (_nowU.bx !== x) { _nowU.bx = x; el.style.left = x + 'px'; }
}
function _nowSound(on) { _gsSet({ sounds: on }); if (on) { _gsArm(); setTimeout(() => gardenSfx('cheer'), 60); } else _gsSleep(); const box = _ghBox(); if (box) _nowBtn(box); }

/* ---------- the marker ---------- */
function _nowMark(host, w, h) {
  const G = _nowU.G, V = window.Vale3D; let T = _nowU.mk; if (!G || !V || !V.project || V.cine || V.story && V.story.on && V.story.on() || typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom() || _gw.px >= GARDEN_WORLD.cols) { if (T) T.el.style.display = 'none'; return; }
  if (!T || !T.el.isConnected) { if (T) T.el.remove(); const el = document.createElement('div'); el.className = 'nw-flag'; el.innerHTML = `<span class="nw-pt"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M6 1.2 10.2 9.6 6 7.6 1.8 9.6Z" fill="currentColor"/></svg></span><b></b><i></i>`; host.appendChild(el); T = _nowU.mk = { el, ar: el.firstChild, b: el.querySelector('b'), i: el.querySelector('i'), x: null, y: null, words: '' }; }
  T.el.style.display = 'flex'; const d = _nowFar(G.x, G.y), n = Math.round(d), words = G.n + '|' + (_nowU.wait || (n + (n === 1 ? ' step' : ' steps'))); if (words !== T.words) { T.words = words; T.b.textContent = G.n; T.i.textContent = words.slice(G.n.length + 1); T.w = T.el.offsetWidth; }
  const p = V.project(G.x, G.y, 2.3), half = (T.w || 150) / 2 + 12, y0 = 92, y1 = h - 150, inside = p && !p.behind && p.x > half && p.x < w - half && p.y > y0 && p.y < y1; let X, Y, a = 180;
  if (inside) { X = p.x; Y = p.y; } else { const b = V.bearing ? V.bearing(G.x, G.y) : 0, ux = Math.sin(b), uy = -Math.cos(b), cx = w / 2, cy = (y0 + y1) / 2, t = Math.min(ux > 0 ? (w - half - cx) / ux : ux < 0 ? (half - cx) / ux : 1e9, uy > 0 ? (y1 - cy) / uy : uy < 0 ? (y0 - cy) / uy : 1e9); X = cx + ux * t; Y = cy + uy * t; a = Math.atan2(ux, -uy) * 180 / Math.PI; }
  const f = T.x == null ? 1 : inside && T.in ? .6 : .2; T.in = inside; T.x = T.x == null ? X : T.x + (X - T.x) * f; T.y = T.y == null ? Y : T.y + (Y - T.y) * f; T.el.style.transform = `translate(${Math.round(T.x)}px, ${Math.round(T.y)}px) translate(-50%, -50%)`; T.ar.style.transform = `rotate(${Math.round(a)}deg)`;
}
{ const f = _glFindFrame; _glFindFrame = function (host, seen, w, h) { const r = f.apply(this, arguments); _nowMark(host, w, h); return r; }; }   // eslint-disable-line no-func-assign

/* ---------- are we there yet ---------- */
function _nowTick() {
  if (document.hidden || typeof _gw === 'undefined' || !_gw.on || !_nowOk()) { _nowU.G = null; return; } const G = _nowU.G = nowGoal(), was = _nowU.had; _nowU.had = G; _nowU.wait = '';
  if (was && !G && _nowFar(was.x, was.y) < 16) { try { gardenSfx('chime'); } catch (e) { /* quiet */ } gardenToast(`Here ${gardenMapFriends().length ? 'we' : 'you'} are: ${was.n}.`, { icon: 'flag' }); }
  if (G && (!was || was.x !== G.x || was.y !== G.y) && G.b !== foMe()) { try { gardenSfx('chime'); } catch (e) { /* quiet */ } gardenToast(`Your friend says: ${G.n}. Follow the flag.`, { icon: 'flag', timeout: 7000 }); }
  if (G && _gw.px < GARDEN_WORLD.cols && _nowFar(G.x, G.y) < 4) { const late = gardenMapFriends().filter(f => Math.hypot(f.x - G.x, (f.y - G.y) * .8) > 16); if (!late.length) nowGoalEnd(); else _nowU.wait = `waiting for ${late[0].name}`; }
  if (_gmG().prefs.sounds === undefined && !_nowU.asked && gardenFirstStep() !== 'meet' && (_nowU.t = (_nowU.t || 0) + 1) > 30) { _nowU.asked = true; gardenMessage('The vale has music and a voice of its own. Sound is off.', { icon: 'volume-x', ms: 12000, action: { label: 'Turn it on', run: () => _nowSound(true) } }); }
  const box = _ghBox(); if (box) { if (_nowU.on && (_gh.menuOpen || _gh.miniOpen || _gh.viewOpen || _gh.bag)) nowOpen(false); _nowPaint(); }
}
setInterval(() => { try { _nowTick(); } catch (e) { if (!_nowU.bad) { _nowU.bad = 1; console.error('[what now]', e); } } }, 500);
if (typeof gardenB2Key === 'function') { const f = gardenB2Key; gardenB2Key = function (ev, k) { if ((k === 'n' || k === 'N') && !ev.ctrlKey && !ev.metaKey && !ev.altKey && _nowOk()) { if (!ev.repeat) nowOpen(); return true; } return f.apply(this, arguments); }; }   // eslint-disable-line no-func-assign
/* (the page has the arrows, Esc and N while you are in it; the letters still walk) */
{ const f = gardenHudOwnsKey; gardenHudOwnsKey = function (ev) { if (_nowU.on && _nowU.el && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { const i = _nowU.el.contains(ev.target); if (i && /^(Arrow(Up|Down)|Escape|n|N)$/.test(ev.key)) return true; if (!i && ev.key === 'Escape') { nowOpen(false); ev.preventDefault(); ev.stopImmediatePropagation(); return true; } } return f.apply(this, arguments); }; }   // eslint-disable-line no-func-assign
{ const f = _ghClosePanels; _ghClosePanels = function (box) { if (_nowU.on) { _nowU.on = false; if (_nowU.el) _nowU.el.hidden = true; if (_nowU.btn) _nowU.btn.setAttribute('aria-expanded', 'false'); } return f.apply(this, arguments); }; }   // eslint-disable-line no-func-assign
