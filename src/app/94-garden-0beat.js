/* ============================================================
   CLOCKS THAT GO ON. A browser wakes a hidden page's timers once a second (after a while once a minute), and the host's page reckons for everybody:
   the friend's villagers, boats and games then stood still or crept. A worker's timers are not slowed, so while the page is out of sight and somebody
   is with you, the garden's small clock (/garden-clock.js) wakes these instead.
     const C = gardenEvery(fn, ms)   like setInterval, and even when the page is hidden            gardenEveryEnd(C)   like clearInterval (C may be 0)
     gardenBeat()                    looks whether the worker is needed (when the page is hidden or seen, at every clock and every message heard)
     gardenFriendOut()               you are the host and somebody is out of doors in your garden, looking
   A clock works with the time that has really gone by (performance.now), never with "one more ms": a late one is late still.
   ============================================================ */
const GEV = Object.freeze({ ms: 50, hold: 60000 });
const _gev = { all: new Set(), w: null, bad: false, on: false, withAt: -1e9, n: 0, worst: 0, last: 0 };
function gardenEvery(fn, ms) { const C = { fn, ms, at: performance.now(), t: 0 }; C.t = setInterval(() => { gardenBeat(); if (!_gev.on || performance.now() - C.at >= C.ms) _gevRun(C); }, ms); _gev.all.add(C); return C; }
function gardenEveryEnd(C) { if (!C) return; clearInterval(C.t); _gev.all.delete(C); }
function _gevRun(C) { C.at = performance.now(); try { C.fn(); } catch (e) { if (!C.bad) { C.bad = true; console.error('[garden] a clock went wrong (it goes on):', e); } } }
function _gevBeat() {
  const now = performance.now(); if (!_gev.on) return; _gev.n++; if (_gev.last) _gev.worst = Math.max(_gev.worst, now - _gev.last); _gev.last = now;
  for (const C of [..._gev.all]) if (_gev.all.has(C) && performance.now() - C.at >= C.ms - GEV.ms / 2) _gevRun(C);
  if ((_gev.n & 31) === 0) gardenBeat();
}
function gardenBeat() {
  const now = performance.now(); if (typeof _gll !== 'undefined' && _gll.role && _gll.actors.size > 0) _gev.withAt = now;
  const on = document.hidden && !_gev.bad && _gev.all.size > 0 && now - _gev.withAt < GEV.hold; if (on === _gev.on) return;   // (a minute longer than the last friend: they may only have lost the line)
  if (on && !_gev.w) try { const w = _gev.w = new Worker('/garden-clock.js'); w.onmessage = _gevBeat; w.onerror = () => { _gev.bad = true; _gev.on = false; w.terminate(); _gev.w = null; }; } catch (e) { _gev.bad = true; return; }
  _gev.on = on; _gev.last = 0; if (on) { _gev.n = 0; _gev.worst = 0; } if (_gev.w) _gev.w.postMessage(on ? GEV.ms : 0);
}
function gardenFriendOut() { if (typeof _gll === 'undefined' || _gll.role !== 'host' || !_glh.on) return false; for (const A of _gll.actors.values()) if (!A.me && !A.away && !A.rm) return true; return false; }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', gardenBeat);
