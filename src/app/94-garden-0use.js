/* ============================================================
   "USE", FOR THE GAMES THAT ASK FOR A PRESS. Nothing in the garden is done with a key you have to be told about: you click what you want (94-garden-zz-7touch.js).
   The games, rides and rooms still want one plain signal, down and up, for "now" (strike, throw, squeeze, hold on). That signal is the old E, made by the page
   itself: the left button while a game is on, or Enter. The E key of the keyboard is stopped here, before any of them, and only says what to do instead.
     gardenUse(down)     the signal; true when something took it
     gardenUseOff()      the building tools and the arranging of a house have the keys: E is theirs
   (This file is early in the build, so its listener is the first on the window.)
   ============================================================ */
const _guse = { on: '', told: 0, at: 0 };
function gardenUseOff() {
  try { if (typeof gardenBuildOn === 'function' && gardenBuildOn()) return true; if (typeof _fob !== 'undefined' && _fob.on) return true; if (typeof gardenB2Holding === 'function' && gardenB2Holding()) return true; const S = typeof _grm !== 'undefined' && _grm.on && _grm.S; return !!(S && (S.move || S.carry || S.stringing)); } catch (e) { return false; }
}
function gardenUse(down) {
  const box = typeof _gw !== 'undefined' && _gw.on && _gw.box; if (!box) return false;
  const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { key: 'e', code: 'KeyE', bubbles: true, cancelable: true }); ev.gardenUse = true; box.dispatchEvent(ev); return ev.defaultPrevented;
}
function _guseTell() {
  if (performance.now() - _guse.at < 4000) return; _guse.at = performance.now(); let n = 0; try { n = Number(localStorage.getItem('garden-click-told')) || 0; if (n < 3) localStorage.setItem('garden-click-told', String(n + 1)); } catch (e) { n = _guse.told++; }
  if (n < 3) try { gardenToast('Click things to use them', { icon: 'hand' }); } catch (e) { /* the outline says it too */ }
}
if (typeof window !== 'undefined') {
  const free = (ev) => typeof _gw !== 'undefined' && _gw.on && ev.isTrusted && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !(ev.target && ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable="true"]')), stop = (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  const own = (ev) => ev.target && ev.target.closest && ev.target.closest('button,a,[role="button"],[role="menu"],[role="dialog"]:not(.grm-native-room)') || typeof gardenWorldCovered === 'function' && gardenWorldCovered() || document.querySelector('.modal[role="dialog"]');
  window.addEventListener('keydown', (ev) => {
    if (!free(ev) || gardenUseOff()) return;
    if (ev.key === 'e' || ev.key === 'E') { stop(ev); if (!ev.repeat) _guseTell(); return; }
    if (ev.key !== 'Enter' || own(ev)) return; if (ev.repeat) { if (_guse.on === 'key') stop(ev); return; } if (ev.shiftKey && typeof gardenTouchMenuNear === 'function' && gardenTouchMenuNear()) { stop(ev); return; }
    if (gardenUse(true)) { _guse.on = 'key'; stop(ev); }
  }, true);
  window.addEventListener('keyup', (ev) => {
    if (ev.key === 'Enter' && _guse.on === 'key') { _guse.on = ''; gardenUse(false); if (ev.isTrusted) stop(ev); return; }
    if ((ev.key === 'e' || ev.key === 'E') && free(ev) && !gardenUseOff()) stop(ev);
  }, true);
}
