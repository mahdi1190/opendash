/* ============================================================
   CROUCH AND SLIDE, THE KEYS. Ctrl or C tapped: down on your
   haunches, and up again; at a sprint it is the slide
   (94-garden-zz-7sled.js). Sprinting, jumping or tapping again
   stands you up. Crouched you go slowly and quietly, as creeping
   did (Z still creeps while held). While climbing it lets go.
   Ctrl is also how shortcuts start, so a tap that turns into one
   is taken back. Ctrl+W cannot be stopped in a tab: C does the
   same, full screen locks the keys, and closing asks first while
   Ctrl is down. src/vale3d/40-people.js has the pose ('low').
   ============================================================ */
const _crch = { on: false, held: new Set(), undo: null, guard: false };
function gardenCrouched() { return _crch.on; }
function gardenCrouchHeld() { return _crch.held.size > 0; }
/** Ctrl held with a key you move by: still the garden's, not a shortcut. */
function gardenCtrlPass(ev) { return ev.ctrlKey && !ev.metaKey && !ev.altKey && (!!_GW_KEYMAP[ev.key] || ev.key === ' ' || ev.key === 'Shift'); }
function gardenCrouch(on) {
  on = !!on; if (on === _crch.on) return; _crch.on = on; _gw.sneak = on || _gw.keys.has('creep'); if (typeof _gmv !== 'undefined') _gmv.tellGait = on ? 'c' : 'w'; _gwEnsureLoop();
  // (standing still, nothing else would tell a friend)
  if (_grm.on || _ee.on) { const M = _ee.on ? _ee.me : _grm.me; if (M) (_ee.on ? _eeSendAt : _grmSend)(M.tx == null ? M.x : M.tx, M.ty == null ? M.y : M.ty); return; }
  if (!_gw.moving && !_lp.r && _gw.px < GARDEN_WORLD.roomX - 1) try { gardenLiveWalked({ x: _gw.px, y: _gw.py }); } catch (e) { /* alone */ }
}
const gardenStand = () => gardenCrouch(false);
/** Once a walker frame: a sprint stands you up, and so does anything that needs your legs. */
function gardenCrouchFrame() {
  if (!_crch.on) return; const k = _gw.keys;
  if (_ght.swim || _ght.climb || _gw.boat || _m6.ride || _lp.r || !_crch.held.size && k.has('shift') && (k.has('up') || k.has('down') || k.has('left') || k.has('right'))) { gardenStand(); return; }
  _gw.sneak = true;
}
/** Ctrl or C went down. Returns how to take it back, or null. */
function _crchPress() {
  if (typeof gardenBuildOn === 'function' && gardenBuildOn() || gardenWorldCovered()) return null;
  if (typeof gardenClimbing === 'function' && gardenClimbing()) { if (typeof gardenClimbLetGo === 'function') gardenClimbLetGo(); return null; }
  if (gardenSledding() || gardenSlideTry()) return null;
  const k = _gw.keys; if (!_crch.on && k.has('shift') && _gw.moving && (_gw.spd || 0) > GW_SPEED.walk) return null;   // (at a run, between two slides: nothing)
  if (_lp.r || _ght.swim || _ght.climb || _gw.boat || _m6.ride || typeof gartActBusy === 'function' && gartActBusy() || typeof gardenRestOn === 'function' && gardenRestOn()) return null;
  const was = _crch.on; gardenCrouch(!was); return () => gardenCrouch(was);
}
/** Does the garden have the keys just now (not a field, a dialog or a menu)? */
function _crchHere(ev) {
  if (typeof _gw === 'undefined' || !_gw.on || !_gdp.root || !_gdpWorldView() || ev.isComposing || _gdpPopOpen()) return false;
  const t = ev.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[role="dialog"]:not(.grm-native-room),[role="menu"],.cmdk,.palette,.modal')) return false;
  if (document.querySelector('.modal-backdrop.is-open, .cmdk.is-open')) return false;
  if (typeof _usp !== 'undefined' && (_usp.card || _usp.R)) return false;
  return !(typeof gardenLensOn === 'function' && gardenLensOn() || typeof gardenDesignOn === 'function' && gardenDesignOn());
}
const _crchAsk = (ev) => { ev.preventDefault(); ev.returnValue = ''; };
/** While Ctrl is down, closing the tab asks first. */
function _crchGuard(on) { if (on === _crch.guard) return; _crch.guard = on; window[on ? 'addEventListener' : 'removeEventListener']('beforeunload', _crchAsk); }
function _crchKeyDown(ev) {
  const ctrl = ev.key === 'Control', c = !ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 'c' || ev.key === 'C');
  if (!ev.ctrlKey) _crchGuard(false);
  if (!ctrl && _crch.undo && (ev.ctrlKey || ev.key === 'Alt' || ev.key === 'AltGraph') && !gardenCtrlPass(ev)) { _crch.undo(); _crch.undo = null; }   // (a shortcut after all, or AltGr)
  if (!_crchHere(ev)) return;
  if (ev.key === ' ') gardenStand();
  if (ev.ctrlKey && !ctrl) { if (!ev.metaKey && !ev.altKey && /^(Key[ADEFGHJOPQSUW]|Arrow|Space)/.test(ev.code)) ev.preventDefault(); return; }   // (the browser's own: save, bookmark, find. K, Z and Y stay)
  if (!ctrl && !c) return;
  const k = _gw.keys, moving = k.has('up') || k.has('down') || k.has('left') || k.has('right');
  if (c && ev.shiftKey && !moving) return;   // (Shift+C standing still: what blocks walking)
  if (c) ev.preventDefault();
  if (ctrl) _crchGuard(true);
  if (ev.repeat) return;
  _crch.held.add(ctrl ? 'ctrl' : 'c'); _crch.undo = _crchPress();
}
function _crchKeyUp(ev) {
  if (ev.key === 'Control') { _crch.held.delete('ctrl'); _crch.undo = null; _crchGuard(false); } else if (ev.key === 'c' || ev.key === 'C') { _crch.held.delete('c'); _crch.undo = null; }
}
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('keydown', _crchKeyDown, true); window.addEventListener('keyup', _crchKeyUp, true);
  window.addEventListener('blur', () => { _crch.held.clear(); _crch.undo = null; _crchGuard(false); });
  document.addEventListener('fullscreenchange', () => { const K = navigator.keyboard; if (!K || !K.lock) return; if (document.fullscreenElement && typeof _gw !== 'undefined' && _gw.on) K.lock(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyN', 'KeyT']).catch(() => { /* not here */ }); else K.unlock(); });
}
