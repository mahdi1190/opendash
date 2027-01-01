/* ============================================================
   A PAD. It presses the garden's own keys, so whatever listens to those works with it: walking, boats, rides, rooms, talks.
     In the world   left stick walks (pushed all the way: with the right trigger, a run), right stick looks round, its button puts the view straight.
                    A uses what is before you, and holds it down for as long as you hold it; X is Space (a hop, a leap, a strike); B lets go of whatever is on; Y the bag; the left trigger creeps.
                    Left shoulder your moves, the small left button the map, Start the menu.
     In a window    stick or cross goes to the nearest button that way, A presses it, B is the way out, Start closes.
   The shop's screen (shop, bag, Games, Prizes) and the house games read a pad themselves: nothing is done here while one of them is open.
   Nothing runs until the browser has seen a pad, and then one look a picture.
   ============================================================ */
const GPAD_KEYS = Object.freeze({ up: 'w', down: 's', left: 'a', right: 'd' }), GPAD_IN = .42, GPAD_OUT = .3, GPAD_TURN = 2.6;
const _pad = { raf: 0, was: null, held: new Map(), use: false, at: 0, st: '', stT: 0 };
const _padGet = () => { try { for (const q of navigator.getGamepads()) if (q && q.connected) return q; } catch (e) { /* not allowed here */ } return null; };
function _padKey(key, down) { const box = _ghBox(), f = document.activeElement, t = f && f !== document.body && f.isConnected ? f : box || document.body, shift = _pad.held.has('Shift'); t.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key, code: key === ' ' ? 'Space' : key.length === 1 ? 'Key' + key.toUpperCase() : key, shiftKey: shift, bubbles: true, cancelable: true })); }
function _padHold(key, on) { if (on === _pad.held.has(key)) return; if (on) _pad.held.set(key, 1); else _pad.held.delete(key); _padKey(key, on); }
const _padTap = (key) => { _padKey(key, true); _padKey(key, false); };
function _padFree() { for (const k of [..._pad.held.keys()]) _padHold(k, false); if (_pad.use) { _pad.use = false; gardenUse(false); } }
/** The window that is open over the garden, or null: the topmost thing that has buttons of its own and is not the world's. */
function _padRoot() {
  const box = _ghBox(); if (!box) return null; if (_gh.menuOpen) return box.querySelector('.gd-mlist'); const see = (e) => e.getClientRects().length && !e.closest('[hidden],[inert]');
  const L = [...document.querySelectorAll('.modal,[role="dialog"],[role="menu"]')].filter(e => see(e) && !e.classList.contains('grm-native-room') && e.querySelector('button,a[href],input,select,[role="button"]')); if (L.length) return L[L.length - 1];
  if (_gh.miniOpen) return [...box.querySelectorAll('.gtm')].find(see) || null; if (_gh.viewOpen) return [...box.querySelectorAll('.gd-viewpanel')].find(see) || null; return null;
}
/** The nearest button that way from the one that has the focus; none has it: the first. */
function _padStep(root, dx, dy) {
  const all = [...root.querySelectorAll('button,a[href],input,select,textarea,[role="button"],[tabindex="0"]')].filter(b => !b.disabled && b.getClientRects().length && !b.closest('[hidden],[inert]')), at = document.activeElement; if (!all.length) return; if (!all.includes(at)) { all[0].focus(); return; }
  if (dx && at.type === 'range') { dx > 0 ? at.stepUp() : at.stepDown(); for (const n of ['input', 'change']) at.dispatchEvent(new Event(n, { bubbles: true })); return; }
  const r0 = at.getBoundingClientRect(), gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1); let best = null, score = 1e9;
  for (const b of all) { if (b === at) continue; const r = b.getBoundingClientRect(), on = dx ? ((r.left + r.right) - (r0.left + r0.right)) / 2 * dx : ((r.top + r.bottom) - (r0.top + r0.bottom)) / 2 * dy; if (on < 4) continue; const off = dx ? gap(r0.top, r0.bottom, r.top, r.bottom) : gap(r0.left, r0.right, r.left, r.right), mid = dx ? Math.abs(r.top + r.bottom - r0.top - r0.bottom) / 2 : Math.abs(r.left + r.right - r0.left - r0.right) / 2; if (dx && off > 0) continue; const s = on + off * 3 + mid * .4; if (s < score) { score = s; best = b; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function _padFrame(now) {
  _pad.raf = requestAnimationFrame(_padFrame); const dt = Math.min(.05, (now - _pad.at) / 1000); _pad.at = now; const p = _padGet(), own = typeof gardenShopOn === 'function' && gardenShopOn() || typeof _rgs !== 'undefined' && _rgs.on;
  if (!p) { _padFree(); cancelAnimationFrame(_pad.raf); _pad.raf = 0; _pad.was = null; return; } if (typeof _gw === 'undefined' || !_gw.on || own || document.hidden || !document.hasFocus()) { if (_pad.held.size || _pad.use) _padFree(); _pad.was = null; return; }
  const B = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5)), is = Array.from({ length: 16 }, (_, i) => B(i)), was = _pad.was || is; _pad.was = is; const hit = (i) => is[i] && !was[i], ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  const talk = typeof _wd !== 'undefined' && _wd.talk && _wd.talk.el && _wd.talk.el.isConnected, root = talk ? null : _padRoot();
  if (root || talk && (is[12] || is[13] || is[14] || is[15])) {
    if (root) _padFree(); const R = root || _wd.talk.el, dx = is[14] ? -1 : is[15] ? 1 : root && Math.abs(ax) > .5 && Math.abs(ax) >= Math.abs(ay) ? Math.sign(ax) : 0, dy = dx ? 0 : is[12] ? -1 : is[13] ? 1 : root && Math.abs(ay) > .5 ? Math.sign(ay) : 0, k = dx + ',' + dy; if (k !== _pad.st) { _pad.st = k; _pad.stT = now + 380; if (dx || dy) _padStep(R, dx, dy); } else if ((dx || dy) && now > _pad.stT) { _pad.stT = now + 120; _padStep(R, dx, dy); }
    if (root) { if (hit(0)) { const f = document.activeElement; if (f && root.contains(f) && f !== root) f.click(); else _padStep(root, 0, 1); } else if (hit(1)) _padTap('Escape'); else if (hit(9)) { if (_gh.menuOpen) gardenMenuOpen(false); else _padTap('Escape'); } return; }
  } else _pad.st = '';
  // the world
  const lim = (k) => (_pad.held.has(k) ? GPAD_OUT : GPAD_IN), cross = !talk; _padHold('Shift', is[7]); _padHold('z', is[6]);
  _padHold(GPAD_KEYS.left, ax < -lim(GPAD_KEYS.left) || cross && is[14]); _padHold(GPAD_KEYS.right, ax > lim(GPAD_KEYS.right) || cross && is[15]); _padHold(GPAD_KEYS.up, ay < -lim(GPAD_KEYS.up) || cross && is[12]); _padHold(GPAD_KEYS.down, ay > lim(GPAD_KEYS.down) || cross && is[13]);
  const c = (v) => (Math.abs(v) < .16 ? 0 : v * Math.abs(v)), rx = c(p.axes[2] || 0), ry = c(p.axes[3] || 0); if ((rx || ry) && typeof gardenCamTurn === 'function') gardenCamTurn(-rx * GPAD_TURN * dt, ry * GPAD_TURN * .6 * dt * (_gdpPrefs().camInvY ? -1 : 1)); if (hit(11) && typeof gardenCamNorth === 'function') gardenCamNorth();
  if (talk) { if (hit(0)) _padTap('Enter'); if (hit(1)) _padTap('Escape'); return; }
  if (is[0] !== _pad.use && (is[0] ? hit(0) : true)) { _pad.use = is[0]; gardenUse(is[0]); } _padHold(' ', is[2] && (_pad.held.has(' ') || hit(2)));
  if (hit(1)) _padTap('Escape'); else if (hit(3)) _padTap('i'); else if (hit(4)) _padTap('q'); else if (hit(8)) _padTap('m'); else if (hit(9)) { _padFree(); gardenMenuOpen(true); }
}
const _padWake = () => { if (!_pad.raf && _padGet()) { _pad.at = performance.now(); _pad.was = null; _pad.raf = requestAnimationFrame(_padFrame); } };
if (typeof window !== 'undefined') { window.addEventListener('gamepadconnected', _padWake); window.addEventListener('blur', () => { if (_pad.raf) _padFree(); }); }
