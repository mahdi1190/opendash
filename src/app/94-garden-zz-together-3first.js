/* ============================================================
   THE FIRST DAY, TOGETHER (team SYNC-SCENE, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 31). The goose of the first day (94-garden-grow-g2first.js)
   leads whoever owns the garden; a friend who is there sees the same goose in the same place, the same line at the top with the same dots, and what they
   do counts: soil they turn, seeds they sow and people they greet are the garden's, and E at the goose is pressed for you both.
   Told by the garden's page four times a second while she is out: {o:'bird', n: the step (98: she is out and no step is on, as before the first question is answered, or on any later day; 99: gone), x, y, d: she carries the parcel, t: [dots, where to x, y, turn]};
   back comes {o:'bird', n: the step} when the friend presses E at her. Saved: nothing here.
   ============================================================ */
const _tahb = { n: 99, G: null, at: 0, T: null, sent: 99, told: 0, off: false };
/** (the garden's page) How she stands now, told to friends; nothing at all when there is no first day. */
function _tahBirdTell() {
  if (_tah.role !== 'own' || !_tah.peers.size || typeof gardenFirstStep !== 'function') { _tahb.sent = 99; return; } const id = gardenFirstStep(), G = _gwk.g, n = !G || G.fade != null && G.fade < .2 ? 99 : id && G.first ? GFD.indexOf(id) : 98; if (n === 99 && _tahb.sent === 99) return;
  _tahb.sent = n; if (n === 99) { _tahSay({ o: 'bird', n: 99 }); return; } const T = n < 98 && _gfd.tgt && !_gfd.tgt.me ? _gfd.tgt : null; const row = { o: 'bird', n, x: _tahAt(G.x), y: _tahAt(G.y), d: G.parcel ? 1 : 0, t: JSON.stringify([Math.max(0, Math.min(99, Math.round(_gfd.n || 0))), T ? _tahAt(T.x) : 0, T ? _tahAt(T.y) : 0, Math.round(Math.atan2(Math.sin(G.yaw), Math.cos(G.yaw)) * 100)]) };
  const sig = JSON.stringify(row), now = performance.now(); if (sig === _tahb.sig && now - _tahb.sigAt < 1500) return; _tahb.sig = sig; _tahb.sigAt = now; _tahSay(row);   // (standing still she costs next to nothing)
}
function _tahBirdIn(c) {
  if (_tah.role === 'own') { const G = _gwk.g, id = gardenFirstStep(); if (!id || !G || GFD.indexOf(id) !== c.n) return; const L = gardenFirstRows(G.x, G.y); if (L[0]) L[0].run(); return; }
  if (c.n === 99) { _tahBirdOff(); return; } const v = c.v || [0, 0, 0, 0], now = performance.now(); if (_tahb.n !== c.n) { const was = GFD[_tahb.n], is = GFD[c.n]; _tahb.n = c.n; if (was === 'deed' && is === 'till') gardenToast('The deed is signed. This is the garden you are both digging', { icon: 'scroll-text' }); if (was === 'water' && is === 'dig') setTimeout(() => gardenToast('It is up already. It will not always be this quick.', { icon: 'sprout' }), 1700); const tool = { till: 'till', water: 'can', bug: 'net' }[GFD[c.n]]; if (tool && !_tahb.off) { try { gardenB2PickTool(tool); } catch (e) { /* not in this hand */ } } if (_tahb.G) _tahb.G.cry = now; }
  let G = _tahb.G; const x = c.x / 10, y = c.y / 10; if (!G || Math.hypot(x - G.x, y - G.y) > 12) G = _tahb.G = { x, y, yaw: v[3] / 100, sp: 0, k: 0, first: 1, step: 'come' }; G.tx = x; G.ty = y; G.to = v[3] / 100; G.parcel = c.d === 1; _tahb.at = now; _tahb.dots = v[0]; _tahb.T = v[1] || v[2] ? { x: v[1] / 10, y: v[2] / 10 } : { x: _gw.px, y: _gw.py, me: 1 };
}
function _tahBirdOff() { if (!_tahb.G) return; if (_gwk.g === _tahb.G) _gwk.g = null; Object.assign(_tahb, { n: 99, G: null, T: null, off: false }); _gfd.tgt = null; _gfdPaint('', 0); }
/** (a visitor's page) She walks where the garden says she is. */
function _tahBirdFrame(dt) {
  const G = _tahb.G; if (_tah.role !== 'guest' || performance.now() - _tahb.at > 4000) { _tahBirdOff(); return null; } G.k = Math.min(1, G.k + dt * 2.5); const dx = G.tx - G.x, dy = G.ty - G.y, d = Math.hypot(dx, dy * .8), q = Math.min(1, dt * 5); G.x += dx * q; G.y += dy * q; G.sp += (Math.min(6, d * 5) - G.sp) * Math.min(1, dt * 6); if (G.sp < .15) G.sp = 0;
  const yaw = d > .12 ? Math.atan2(dx, dy * .8) : G.to; G.yaw += Math.atan2(Math.sin(yaw - G.yaw), Math.cos(yaw - G.yaw)) * Math.min(1, dt * 7); _gwk.g = G; _gfd.tgt = GFD[_tahb.n] ? _tahb.T : null; const now = performance.now(); if (now > (_tahb.look || 0)) { _tahb.look = now + 260; _gfdPaint(_tahb.off || !GFD[_tahb.n] ? '' : GFD[_tahb.n], _tahb.dots || 0); } return G;
}
{
  /* eslint-disable no-func-assign */
  if (typeof gardenGooseFrame === 'function' && typeof gardenFirstRows === 'function') {
    { const f = gardenGooseFrame; gardenGooseFrame = function (dt) { return _tahb.G ? _tahBirdFrame(dt) : f.apply(this, arguments); }; }
    { const f = gardenWorkRows; gardenWorkRows = function (px, py) {
      const G = _tahb.G; if (!G) return f.apply(this, arguments); const id = GFD[_tahb.n] || ''; if (!/meet|deed|end/.test(id) || Math.hypot(G.x - px, (G.y - py) * .8) > 2.4) return []; const w = { meet: ['See what the goose wants', 'package'], deed: ['Take the deed', 'scroll-text'], end: ['Thank the goose', 'heart'] }[id];
      return [{ key: 'goose1' + id, act: 'goose', words: w[0], icon: w[1], src: 'goose', x: G.x, y: G.y, stand: { x: px, y: py }, promptY: G.y - 1.2, pri: .9, run: () => { _tahSay({ o: 'bird', n: _tahb.n }); return true; } }];
    }; }
    { const f = _gfdLeave; _gfdLeave = function () { if (_tahb.G) { _tahb.off = true; _gfdPaint('', 0); return; } return f.apply(this, arguments); }; }   // (your friend's first day goes on; only your line is put away)
  }
  /* eslint-enable no-func-assign */
}
