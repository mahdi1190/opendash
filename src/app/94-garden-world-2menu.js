/* ============================================================
   GARDEN, the menu and the quiet parts of what lies over the world (28 Dec 2026). User request: "a massive overhaul of the UI and menu of the
   game itself". The world is the picture: the coins and one line of text top left, one menu button top right, the small map with its own strip
   of buttons bottom right, the tools at the foot. Everything else is in the menu, which Esc opens when there is nothing else to close.

     GH_BIG, GH_MENU            the menu: eight pictures on two shelves, and the rest as words in three columns
     _ghMenu(box, m)            the button and the panel: the groups, and a second page for the settings
     gardenMenuOpen(on, page)   open or close it ('set' for the settings)
     gardenBuildGo()            start or stop building, whichever build mode there is
     _ghViewTools(box)          the strip under the small map: further, closer, the camera (and the map, while the small map is put away)
     _ghViewPanel(box)          the camera's own panel
     gardenHudLine(box)         the one quiet line: how to walk (once), the goal you follow, or an idea
     gardenGuideOpen()          Help (?): the controls on one sheet
     _ghQuietTick()             walk for a few seconds and what you do not need fades; it is back when the pointer moves or you stand still
   The look of all of it: src/styles/99zz-garden-ui.css, from the tokens in 94-garden-0tokens.css.
   ============================================================ */
/** What you want most, as pictures on two shelves: [data-menu id, name, icon, key, picture (57f FOUND.picture)]; and the rest as plain words. */
const GH_BIG = Object.freeze([['bag', 'Bag', 'package', 'I', 'satchel:0'], ['map', 'Map', 'map', 'M', 'sign:map'], ['journal', 'Journal', 'book-open', 'J', 'sign:book'], ['shop', 'Shop', 'store', '', 'sign:stall'], ['build', 'Build', 'house', 'B', 'sign:hammer'], ['play', 'Games', 'gamepad-2', '', 'sign:pins'], ['friends', 'Friends', 'users', '', 'sign:friends'], ['prizes', 'Prizes', 'gift', '', 'sign:cup']]);
const GH_PICS = GH_BIG.map(r => r[4]);
const GH_MENU = Object.freeze([
  ['Make', [['craft', 'Crafting'], ['basket', 'Market'], ['catch', 'Tackle'], ['lands', 'Land'], ['design', 'Plans']]],
  ['Look', [['now', 'What now', 'N'], ['almanac', 'Notices'], ['unlocks', 'Catalogue'], ['city', 'City book', 'L'], ['photo', 'Photo', 'P']]],
  ['Together', [['emote', 'Moves', 'Q'], ['tricks', 'Pet tricks']]],
]);
/** Start or stop building. */
function gardenBuildGo() {
  if (typeof gardenBuildToggle === 'function') { gardenBuildToggle(); return true; }
  if (typeof foBuild === 'function') { foBuild(); return true; }
  return typeof gardenB2BuildOpen === 'function' && gardenB2BuildOpen();
}

/* ---------- the menu ---------- */
/** The settings that are on or off, and the ones that open a panel of their own: [id, name, icon, on (true, false) or null, words]. */
function _ghSettings(m) {
  const out = [];
  if (typeof _gsPrefs === 'function' && typeof _nowSound === 'function') out.push(['snd', 'Sound', 'volume-2', !!_gsPrefs().on]);
  out.push(['sound', 'Volume', 'music', null], ['graphics', 'Graphics', 'monitor', null], ['view', 'Camera', 'sliders-horizontal', null]);
  if (typeof _gtmMiniOn === 'function' && typeof _gtmOk === 'function' && _gtmOk()) out.push(['small', 'Small map in the corner', 'map', !!_gtmMiniOn()]);
  if (!m.visit && typeof gardenGrowMenuRun === 'function' && typeof _gwtOn === 'function') out.push(['gw-sap', 'Saplings for long jobs', 'sprout', !!_gwtOn()]);
  if (typeof gardenCollideToggle === 'function') out.push(['collide', 'Show what blocks walking', 'footprints', typeof gardenCollideOn === 'function' && gardenCollideOn()]);
  out.push(['nav', 'Show the sidebar', 'panel-left', null]);
  return out;
}
function _ghMenu(box, m) {
  const big = ([id, name, , key]) => `<button type="button" class="vm-big vf-hit" data-menu="${id}"><i data-vpic="${id}"></i><span>${esc(name)}</span>${key ? `<kbd class="vf-key" aria-hidden="true">${key}</kbd>` : ''}</button>`, line = ([id, name, key]) => `<button type="button" class="vm-line vf-hit" data-menu="${id}"><span>${esc(name)}</span>${key ? `<kbd aria-hidden="true">${key}</kbd>` : ''}</button>`;
  const row = ([id, name, ic, on]) => (on == null ? `<button type="button" class="gx-row" data-menu="${id}">${icon(ic)}<span>${esc(name)}</span>${icon('chevron-right')}</button>` : `<button type="button" class="gx-row" role="switch" aria-checked="${on ? 'true' : 'false'}" data-menu="${id}">${icon(ic)}<span>${esc(name)}</span><i class="gx-switch" aria-hidden="true"></i></button>`);
  const more = [];
  if (typeof gardenLiveCanSay === 'function' && gardenLiveCanSay(m)) more.push(['say', 'Say it']);
  if (typeof gardenSnapCan === 'function' && gardenSnapCan()) more.push(['snap', 'Group photo']);
  if (m.visit) more.push(['visit', 'Guestbook']);
  const groups = GH_MENU.map(([name, rows], i) => `<section class="vm-col"><h3>${esc(name)}</h3>${rows.filter(r => !m.visit || r[0] !== 'unlocks').concat(i === 2 ? more : []).map(line).join('')}</section>`).join(''), N = gardenNewNews.list, real = !!(window.Vale3D && Vale3D.tools && Vale3D.found && Vale3D.found.picture);
  const leave = m.visit ? 'Go home' : 'Leave';
  const html = `<button type="button" class="vf-enamel vf-hit gd-mmore" data-menu="more" aria-label="Garden menu" title="Menu (Esc)" aria-expanded="false" aria-controls="gd-menu-panel">${icon('menu')}${N.length ? '<i class="vm-dot"></i>' : ''}</button><div class="gx-panel gd-mlist vm" id="gd-menu-panel" role="group" aria-label="Garden menu" data-real="${real ? 1 : 0}">`
    + `<div class="gx-page" data-page="main">${N.length ? `<p class="vm-new"><b>New</b>${esc(gardenNewSay())}</p>` : ''}<div class="vm-shelf">${GH_BIG.map(big).join('')}</div><div class="vm-more">${groups}</div><div class="gx-foot"><button type="button" class="vf-btn is-plain" data-menu="help"><span>Help</span></button><button type="button" class="vf-btn is-plain" data-menu="set"><span>Settings</span></button><button type="button" class="vf-btn is-plain" data-menu="leave" aria-label="${m.visit ? 'Back to your garden' : 'Leave the garden'}"><span>${leave}</span></button></div></div>`
    + `<div class="gx-page" data-page="set" hidden><header class="gx-head"><button type="button" class="gx-x" data-menu="back" aria-label="Back to the menu">${icon('chevron-left')}</button><h2>Settings</h2></header>${_ghSettings(m).map(row).join('')}</div></div>`;
  const el = _ghHost(box, 'gd-menu', 'nav'), open = !!_gh.menuOpen;
  if (_gh.menu !== html || !el.firstChild) {
    const at = el.contains(document.activeElement) ? document.activeElement.dataset.menu : '';
    _gh.menu = html; el.setAttribute('aria-label', 'Garden menu'); el.classList.toggle('is-still', open); el.innerHTML = html; for (const p of el.querySelectorAll('[data-vpic]')) { const r = GH_BIG.find(q => q[0] === p.dataset.vpic); p.replaceWith(_gb2RingPic('menu:', 'ware:' + r[4], () => icon(r[2]))); }   // (is-still: a change while it is open does not play its opening again)
    if (at) { const b = el.querySelector(`[data-menu="${at}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  if (open && N.length) _gh.newsSeen = true; else if (_gh.newsSeen && !open) { _gh.newsSeen = false; gardenNewNews.read = true; gardenNewNews.list = []; const d = el.querySelector('.vm-dot'); if (d) d.remove(); }
  el.classList.toggle('is-open', open); if (!open) el.classList.remove('is-still');
  el.querySelector('[data-menu="more"]').setAttribute('aria-expanded', String(open)); el.querySelector('.gd-mlist').hidden = !open;
  for (const p of el.querySelectorAll('.gx-page')) p.hidden = p.dataset.page !== (_gh.menuPage || 'main');
  if (!el._gdBound) { el._gdBound = true; el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-menu]'); if (b) _ghMenuGo(box, b.dataset.menu, ev.detail === 0); }); }
}
function gardenMenuOpen(on, page) {
  const box = _ghBox(); if (!box) return false; on = on == null ? !_gh.menuOpen : !!on;
  if (_gh.bag) _ghCloseBag(box);
  _ghClosePanels(box); _gh.menuOpen = on; _gh.menuPage = on && page || ''; _ghMenu(box, gardenHere());
  if (on) { const b = box.querySelector(`.gd-mlist .gx-page:not([hidden]) button`); if (b) b.focus({ preventScroll: true }); } else _ghFocusStage(box);
  try { gardenSfx(on ? 'open' : 'close'); } catch (e) { /* quiet */ }
  return true;
}
/** Esc with nothing in your hand: whatever is open closes, and with nothing open the menu comes. */
function gardenMenuEsc() { const box = _ghBox(); if (!box) return; if (gardenWorldCovered()) { _ghClosePanels(box); _ghMenu(box, gardenHere()); _ghFocusStage(box); } else gardenMenuOpen(true); }
function _ghMenuGo(box, id, keys) {
  if (id === 'more') { gardenMenuOpen(!_gh.menuOpen); return; }
  if (id === 'set' || id === 'back') { _gh.menuPage = id === 'set' ? 'set' : ''; _ghMenu(box, gardenHere()); const b = box.querySelector(id === 'set' ? '[data-menu="back"]' : '[data-menu="set"]'); if (b) b.focus({ preventScroll: true }); return; }
  // the switches: the menu stays, so that you see it turn
  if (id === 'snd') _nowSound(!_gsPrefs().on);
  else if (id === 'small') { const g = _gdG(); if (_gtmMiniOn()) g.prefs.gtmMini = 0; else delete g.prefs.gtmMini; _gdSave(); _ghMini(box, gardenHere()); }
  else if (id === 'collide') gardenCollideToggle();
  if (id === 'snd' || id === 'small' || id === 'collide' || typeof gardenGrowMenuRun === 'function' && gardenGrowMenuRun(id)) { _ghMenu(box, gardenHere()); return; }
  _ghClosePanels(box); if (!keys) _ghFocusStage(box);
  if (id === 'nav') { const t = document.getElementById('drawer-btn'); if (t) t.click(); }
  else if (id === 'bag') gardenSlotPick('bag', true);
  else if (id === 'map' || id === 'view') _ghToggleView(id, box, true);
  else if (id === 'now') { if (typeof nowOpen === 'function') nowOpen(true); }
  else if (id === 'build') gardenBuildGo();
  else if (id === 'design') { if (!(typeof gardenB2BuildOpen === 'function' && gardenB2BuildOpen())) gardenDesignEnter(); }   // (the path kit, the hoe, things to make and your saved plans)
  else if (id === 'emote') { if (typeof gartEmoteWheel === 'function') gartEmoteWheel(); }
  else if (id === 'photo') gardenPhotoOpen();
  else if (id === 'say') { if (typeof gardenLivePhrases === 'function') gardenLivePhrases(box.querySelector('.gd-mmore')); }
  else if (id === 'snap') { if (typeof gardenSnapAsk === 'function') gardenSnapAsk(); }
  else if (id === 'leave') setView(typeof gardenVisitOn === 'function' && gardenVisitOn() ? 'garden' : 'home');
  else if (id === 'help') gardenGuideOpen();
  else if (id === 'graphics') gardenGraphicsOpen();
  else if (id === 'city') civicBook();   // (the city's books: 94-garden-civic-3ui.js)
  else if (id === 'sound') gardenSoundOpen();
  else gardenPopupOpen(id);
}
/** The arrow keys in the menu: the nearest button that way, whatever the rows are. */
function _ghMenuArrow(box, key) {
  const all = [...box.querySelectorAll('.gd-mlist button')].filter(b => b.getClientRects().length), at = document.activeElement; if (!all.length) return;
  if (!all.includes(at)) { all[0].focus(); return; }
  const c = (b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(at), side = key === 'ArrowLeft' || key === 'ArrowRight', d = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
  let best = null, score = 1e9;
  for (const b of all) { if (b === at) continue; const [bx, by] = c(b), on = (side ? bx - x : by - y) * d, off = Math.abs(side ? by - y : bx - x); if (on < 4 || side && off > 8) continue; const s = on + off * .6; if (s < score) { score = s; best = b; } }
  if (best) best.focus();
}

/* ---------- the strip under the small map, and the camera's panel ---------- */
function _ghViewTools(box) {
  const el = _ghHost(box, 'gd-viewtools', 'nav'); el.setAttribute('aria-label', 'Map and camera');
  if (!el.querySelector('[data-hud-view]')) el.insertAdjacentHTML('beforeend', `<button type="button" data-hud-view="map" aria-label="Map (M)" title="Map (M)">${icon('map')}</button><button type="button" data-hud-zoom="1" aria-label="Further away" title="Further away">${icon('minus')}</button><button type="button" data-hud-zoom="-1" aria-label="Closer" title="Closer">${icon('plus')}</button><button type="button" data-hud-view="view" aria-label="Camera" title="Camera" aria-controls="gd-view-panel">${icon('sliders-horizontal')}</button>`);
  for (const b of el.querySelectorAll('[data-hud-view]')) b.setAttribute('aria-expanded', String(b.dataset.hudView === 'map' ? _gh.miniOpen : _gh.viewOpen));
  if (!el._gdBound) {
    el._gdBound = true;
    el.addEventListener('click', ev => {
      const z = ev.target.closest('[data-hud-zoom]'), b = ev.target.closest('[data-hud-view]');
      if (z) { gardenCamSet(null, Number(z.dataset.hudZoom)); if (ev.detail) _ghFocusStage(box); } else if (b) _ghToggleView(b.dataset.hudView, box);
    });
  }
}
function _ghCameraButtons(box) {
  const panel = box.querySelector(':scope > .gd-viewpanel'); if (!panel || panel.hidden) return;
  const native = window.GardenNative && GardenNative.world(), c = native && native.cameraControls ? native.cameraControls() : null, fit = gardenCamMode() === 'fit';
  const i = c ? 0 : _gwCamZoomIdx(), canIn = c ? c.canZoomIn : fit || i > 0, canOut = c ? c.canZoomOut : fit || i < GW_ZOOMS.length - 1;
  const key = fit + '|' + canIn + '|' + canOut; if (_gh.camKey === key && panel._cameraReady) return; _gh.camKey = key; panel._cameraReady = true;
  panel.querySelector('[data-viewcam="fit"]').setAttribute('aria-pressed', String(fit));
  panel.querySelector('[data-viewcam="in"]').disabled = !canIn; panel.querySelector('[data-viewcam="out"]').disabled = !canOut;
}
function _ghViewPanel(box) {
  const el = _ghHost(box, 'gx-panel gd-viewpanel', 'section'); el.classList.add('gd-viewpanel'); el.id = 'gd-view-panel'; el.hidden = !_gh.viewOpen; el.setAttribute('aria-label', 'Camera');
  if (!el.firstChild) el.innerHTML = `<header class="gx-head"><h2>Camera</h2><button type="button" class="gx-x" data-view-close aria-label="Close">${icon('x')}</button></header><div class="gd-camera-row"><button type="button" data-viewcam="in">${icon('plus')}<span>Closer</span></button><button type="button" data-viewcam="out">${icon('minus')}<span>Further</span></button><button type="button" data-viewcam="fit">${icon('maximize')}<span>Fit</span></button><button type="button" data-viewcam="me">${icon('locate-fixed')}<span>Follow</span></button></div>${gardenCamPanelHtml()}<button type="button" class="gx-btn gd-view-help" data-view-lens>${icon('camera')}<span>Photo mode</span></button>`;
  if (!el._gdBound) {
    el._gdBound = true;
    el.addEventListener('click', ev => {
      if (ev.target.closest('[data-view-close]')) { _ghClosePanels(box); _ghFocusStage(box); return; }
      if (ev.target.closest('[data-view-lens]')) { _ghClosePanels(box); gardenPhotoOpen(); return; }
      const b = ev.target.closest('[data-viewcam]'); if (!b) return; const k = b.dataset.viewcam;
      if (k === 'in') gardenCamSet(null, -1); else if (k === 'out') gardenCamSet(null, 1); else gardenCamSet(k === 'fit' && gardenCamMode() !== 'fit' ? 'fit' : 'follow');
      _gh.camKey = ''; _ghCameraButtons(box);
    });
    gardenCamPanelBind(el);
  }
  if (el._gcamPaint) el._gcamPaint();
  _ghCameraButtons(box);
}

/* ---------- the one quiet line, top left: what to do now ---------- */
const _ghl = { key: '', idea: null, at: 0 };
function _ghTouch() { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
function gardenHudLine(box) {
  box = box || _ghBox(); if (!box) return;
  const can = typeof _nowOk === 'function' && _nowOk(), goal = can ? nowGoal() : null, tip = _gh.hint; let ic = '', words = '';
  if (tip) { ic = 'footprints'; words = _ghTouch() ? 'Hold a finger on the ground to walk' : 'WASD to walk, Shift to run'; }
  else if (goal) { ic = 'flag'; words = goal.n; }
  else if (can) {
    const now = performance.now();
    if (!_ghl.at || now - _ghl.at > (_ghl.idea ? 45000 : 5000) && !_gw.moving) nowIdeasSoon(L => { _ghl.idea = L[0] || null; _ghl.at = performance.now(); gardenHudLine(); });   // (an idea stands for a while: a line that keeps changing is not a quiet one)
    if (_ghl.idea) { ic = 'compass'; words = _ghl.idea.title; }
  }
  let el = box.querySelector(':scope > .gx-line');
  if (!words) { if (el) el.hidden = true; return; }
  if (!el) {
    el = document.createElement('button'); el.type = 'button'; el.className = 'gx-line'; el.addEventListener('pointerdown', ev => ev.stopPropagation());
    el.addEventListener('click', ev => { ev.stopPropagation(); if (_gh.hint) gardenWalkedOnce(); if (typeof nowOpen === 'function') nowOpen(); }); box.appendChild(el); _ghl.key = '';
    if (typeof _nowU !== 'undefined') _nowU.btn = el;
  }
  el.hidden = false; const key = ic + '|' + words; if (_ghl.key === key) return; _ghl.key = key;
  el.innerHTML = `${icon(ic)}<span>${esc(words)}</span>`; el.classList.toggle('is-goal', ic === 'flag'); el.classList.toggle('is-idea', ic === 'compass'); el.setAttribute('aria-label', (goal ? 'You are going to: ' : tip ? '' : 'An idea: ') + words + '. What now? (N)'); el.title = 'What now? (N)'; if (!el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', 'false');
}
/** Until you have walked for the first time the line says how. */
function _ghWalkHint() {
  if (_gdG().seen.walked) { _gh.hint = false; _gh.walkOrigin = null; } else { _gh.hint = true; if (!_gh.walkOrigin) _gh.walkOrigin = { x: _gw.px, y: _gw.py }; }
  gardenHudLine();
}
function gardenWalkedOnce() {
  if (!_gh.hint) return;
  _gh.hint = false; _gh.walkOrigin = null;
  const g = _gdG(); if (!g.seen.walked) { g.seen.walked = _gdToday(); if (typeof state !== 'undefined') state._localDirty = true; if (typeof saveUI === 'function') saveUI(); if (typeof schedulePersist === 'function') schedulePersist(); }
  gardenHudLine();
}

/* ---------- help: the controls, on one sheet ---------- */
const GH_HELP = Object.freeze([
  ['Move', 'footprints', [['W A S D', 'Walk (the arrows too)'], ['Shift', 'Run. Climbing, leap up'], ['Space', 'Jump. Before a wall, a rock or a tree, climb it. Climbing, jump off. In the air, glide'], ['Ctrl or C', 'Crouch. Running, slide. Climbing, let go']]],
  ['Use', 'hand', [['Click', 'Use what is outlined, with your hands or the tool you hold'], ['Hold click', 'Long jobs: digging, field rows, milking'], ['Right click', 'Everything else a thing offers'], ['Enter', 'Use the nearest thing'], ['1 to 9', 'Choose a tool. T is the next one'], ['I', 'Your bag']]],
  ['Build', 'hammer', [['B', 'Start building, and stop'], ['Click', 'Put down what you chose'], ['R', 'Turn it'], ['Esc', 'Put it back']]],
  ['Look', 'eye', [['Right drag', 'Turn the camera'], ['Wheel', 'Closer and further'], ['Home', 'Face north'], ['M', 'Map'], ['J', 'Journal'], ['N', 'What now?'], ['Q', 'Moves'], ['P', 'Photo'], ['F8', 'Something is wrong here: keep this place and a picture'], ['Esc', 'Close, or open the menu']]],
]);
function gardenGuideOpen() {
  const root = _gdp.root; if (!root) return;
  const existing = root.querySelector('.gd-guide'); if (existing) { existing._gdClose(); return; }
  if (typeof _gw !== 'undefined') {   // you stand still while you read
    const moving = !!(_gw.path.length || _gw.keys.size || _gw.hold), native = window.GardenNative && GardenNative.world();
    if (typeof _gwFishBusy === 'function' && _gwFishBusy()) _gwFishCancel('');
    _gw.netting = null;
    if (native && native.stopMoving) native.stopMoving(); else { _gw.keys.clear(); _gw.path = []; _gw.then = null; _gw.hold = null; _gw.spd = 0; }
    if (moving && typeof _gllGoNow === 'function') _gllGoNow();
  }
  const origin = document.activeElement, g = document.createElement('div'); g.className = 'gd-guide gx-over'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'gd-guide-title');
  const close = () => { g.remove(); const f = origin && origin.isConnected && origin.getClientRects().length ? origin : root.querySelector('.gd-stagebox'); if (f && f.focus) f.focus({ preventScroll: true }); }; g._gdClose = close;
  const keys = (k) => (/^[A-Z] [A-Z] [A-Z] [A-Z]$/.test(k) ? k.split(' ').map(x => `<kbd>${x}</kbd>`).join('') : `<kbd>${esc(k)}</kbd>`);
  g.innerHTML = `<div class="gx-panel gx-help"><header class="gx-head"><h2 id="gd-guide-title">Controls</h2><button type="button" class="gx-x" aria-label="Close help">${icon('x')}</button></header><div class="gx-help-b">${GH_HELP.map(([name, ic, rows]) => `<section><h3>${icon(ic)}${esc(name)}</h3><dl>${rows.map(([k, t]) => `<div><dt>${keys(k)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></section>`).join('')}</div><p class="gx-help-f">On a touch screen, tap to use a thing, hold a finger on the ground to walk, and pinch to zoom. Coins come from time spent on your tasks, and from what you grow, catch and make.</p></div>`;
  const x = g.querySelector('.gx-x'); x.addEventListener('click', close);
  g.addEventListener('click', ev => { if (ev.target === g) close(); });
  g.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape' || ev.key === '?') { ev.preventDefault(); close(); } else if (ev.key === 'Tab') { ev.preventDefault(); x.focus(); } }, true);   // (one button: Tab stays on it)
  root.appendChild(g); x.focus({ preventScroll: true });
}

/* ---------- what you do not need steps back while you walk ---------- */
const _ghq = { walk: 0, still: 0, woke: 0, on: false, box: null };
function gardenHudWake() { _ghq.woke = performance.now(); if (_ghq.on) { _ghq.on = false; if (_ghq.box) _ghq.box.classList.remove('gx-quiet'); } }
function _ghQuietTick() {
  if (document.hidden || typeof _gw === 'undefined' || !_gw.on) return; const box = _gw.box; if (!box) return;
  if (_ghq.box !== box) {
    _ghq.box = box;
    // the pointer moved (not a camera drag, and not a finger that steers), a finger was lifted, a tool was chosen
    box.addEventListener('pointermove', ev => { if (ev.pointerType !== 'touch' && !ev.buttons && (Math.abs(ev.movementX) + Math.abs(ev.movementY) > 1)) gardenHudWake(); }, { passive: true, capture: true });
    box.addEventListener('pointerup', ev => { if (ev.pointerType === 'touch') gardenHudWake(); }, { passive: true, capture: true });
    box.addEventListener('focusin', ev => { if (ev.target !== box) gardenHudWake(); });
    box.addEventListener('keydown', ev => { if (/^[1-9tTxX]$/.test(ev.key)) gardenHudWake(); }, true);
  }
  const b = gardenHudBuilding(); if (box.classList.contains('gx-building') !== b) box.classList.toggle('gx-building', b);
  const now = performance.now(), going = !!(_gw.moving || _gw.keys && _gw.keys.size);
  if (going) { if (!_ghq.walk) _ghq.walk = now; _ghq.still = 0; } else { if (!_ghq.still) _ghq.still = now; if (now - _ghq.still > 1200) { _ghq.walk = 0; if (_ghq.on) gardenHudWake(); } const idle = now - _ghq.still > 20000; if (_ghq.idle !== idle) { _ghq.idle = idle; box.classList.toggle('vh-idle', idle); } return; }
  if (_ghq.idle) { _ghq.idle = false; box.classList.remove('vh-idle'); }
  if (!_ghq.on && now - _ghq.walk > 3000 && now - _ghq.woke > 3000 && !gardenWorldCovered() && !(typeof _nowU !== 'undefined' && _nowU.on)) { _ghq.on = true; box.classList.add('gx-quiet'); }
}
/** Building: the catalogue has the tool bar's place. */
function gardenHudBuilding() { return typeof gardenBuildOn === 'function' ? !!gardenBuildOn() : typeof _fob !== 'undefined' && !!_fob.on; }
document.addEventListener('opendash:found-build', () => { const b = _ghBox(); if (b) b.classList.toggle('gx-building', gardenHudBuilding()); });
setInterval(() => { try { _ghQuietTick(); } catch (e) { /* the next tick */ } }, 300);
