/* ============================================================
   94-garden-0afree.js : FREEDOM. Nothing takes your keys away unless you are steering it.
   One rule for everything that holds the walker: a fresh press of a walking key ends it, at once, and the same press is your first step.
   A thing that is steered with the walking keys (a bowl's aim, a dance's steps) keeps the ones it steers with; the others, and Escape, let go of it.
     GARDEN_HOLDS     one row for each kind of thing: { id, on() it holds you now, steer(dir, key) this key is its own, off(dir) let go }
     gardenHoldNow()  the row that holds you now, or null
   A new thing that stops the walker gets a row here, and nothing else. This file comes first of the garden's, so its ear on the window
   hears a key before anything that would eat it. It never uses a key up.
   Told scenes (the story, a moment in the vale) are not here: they may hold you, and Skip is always on the screen.
   ============================================================ */
const _gfrSideways = (dir) => dir === 'left' || dir === 'right';
const GARDEN_HOLDS = [
  /* a line in the water: on the way out, waiting, bitten, on the reel. Arrow up lifts the reel's bar. What is landed already is yours */
  { id: 'fishing', on: () => _gwFishBusy(), steer: (dir, key) => key === 'ArrowUp' && !!_gw.reel, off: () => { const F = _gw.fishing; if (F.state === 'land') { _gwFishFinish(); return; } if ((F.state === 'bite' || F.state === 'reel') && F.fu != null) _gfsSay('free', F.fu); _gwFishCancel(); } },
  /* a row marked with the mouse that you walk along by yourself: what is near your hands is finished, the rest is let go */
  { id: 'row', on: () => !!_gfm.walk && _gfm.q.length > 0, off: () => { _gfm.walk = 0; _gfm.stuck = 0; _gw.path = []; } },
  /* a list to choose from, and a stool at a games table in a hall */
  { id: 'choice', on: () => !!_vnh.pick && performance.now() - (_vnh.pick.at || 0) > 200, off: () => { _vnh.pick = null; vnHud(); } },
  { id: 'stool', on: () => !!_vht.at, off: () => gartActStop(true) },
  /* a game with seats: getting up gives your seat to a villager, or closes it up, and the others play on (_vnOut) */
  { id: 'game', on: () => { const R = vnBusy(); return !!R && !(R.ph === 'play' && _vn.impl[R.g].walk) && !(R.ph === 'end' && vnAge(R) < 600) && !(R.ph === 'open' && _vn.impl[R.g].walk && !_vnh.hall); }, steer: (dir) => { const R = vnBusy(); return R.ph === 'play' && (GARDEN_STEER[R.g] || '').includes(dir[0]); }, off: () => vnLeave(vnBusy().i) },
  /* the fair: aiming at a stall, the three-legged race (left and right are your feet), the rope */
  { id: 'stall', on: () => !!(_gfg.el && _gfg.el.isConnected && _gfg.play), steer: _gfrSideways, off: () => _gfgStop() },
  { id: 'race', on: () => !!(_gfr.strip && _gfr.strip.isConnected), steer: (dir) => _gfr.mode === 'legs' && _gfrSideways(dir), off: () => { gardenGameLeave(); _gfrStripOff(); } },
  /* a throw being timed, something quick in a rock pool, milking */
  { id: 'throw', on: () => !!_gtsk.el, off: () => _gtskGaugeEnd() },
  { id: 'pool', on: () => !!_gtq.quick, off: () => _gtqQuickEnd() },
  { id: 'milk', on: () => !!_gbea.milk, off: () => _gbeaMilkDone(false) },
  /* on a wall: the keys climb, Escape lets go of it */
  { id: 'climb', on: () => gardenClimbing(), steer: () => true, off: () => gardenClimbLetGo() },
  /* sat still for the sounds of the place, and looking up at the stars (the arrows turn your head there) */
  { id: 'still', on: () => !!_wds.el, off: () => _wdStillOff() },
  { id: 'sky', on: () => !!_sk.ui && !_sk.draw && !_wdk.el, steer: (dir, key) => /^Arrow/.test(key), off: () => gardenSkyClose() }
];
/** The walking keys a game with seats is steered with: l r u d. Not named: none, so any of them walks you off. */
const GARDEN_STEER = Object.freeze({ dance: 'lrud', draughts: 'lrud', haggle: 'lr', bowl: 'lr', boules: 'lrud', shy: 'lrud', hoopla: 'lrud', quiz: 'lrud', regatta: 'lrud', skate: 'lrud', stage: 'lrud', fitting: 'lrud' });
function gardenHoldNow() { for (const H of GARDEN_HOLDS) { try { if (H.on()) return H; } catch (e) { /* that part of the garden is not there */ } } return null; }
/** A fresh walking key: everything that holds you and is not steered with this key lets go. */
function _gardenFreeKey(ev) {
  if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || typeof _gw === 'undefined' || !_gw.on) return; const dir = _GW_KEYMAP[ev.key], esc = ev.key === 'Escape'; if (!dir && !esc) return;
  const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) || typeof gardenDesignOn === 'function' && gardenDesignOn() || gardenLensOn() || gardenCardOpen()) return; if (esc) { if (_gto.menu) return; const H = gardenHoldNow(); if (H && !_wd.talk) { ev.preventDefault(); ev.stopImmediatePropagation(); H.off(''); } return; } _gw.freshAt = performance.now();
  for (const H of GARDEN_HOLDS) { try { if (H.on() && !(H.steer && H.steer(dir, ev.key))) H.off(dir); } catch (e) { if (!(e instanceof ReferenceError)) console.error('[garden] letting go of ' + H.id, e); } }
}
window.addEventListener('keydown', _gardenFreeKey, true);
