/* ============================================================
   THE TRAVELLING FAIR, the carousel's organ (FUN-ROADMAP Phase 7, step 1). An original waltz in 3/4 (the note list below is data), played
   quietly on the garden's sound (its Volume, its Effects switch, its pause when the tab is hidden: gardenSoundBus), only while the carousel
   is open and you are within 14 cells of it, louder as you come near; the garden's own song holds meanwhile (94-garden-0sound.js
   _gsBandOn asks gardenFairOrganOn). Four voices at most: the bass on the beat, two notes of the chord after it, the tune.
   The owner approves music by ear: this is a first version, for that.
   ============================================================ */
/** The tune: bars of [melody [midi, beats]...], the bar's chord. 16 bars, then round again. */
const FAIR_ORGAN = Object.freeze({
  bpm: 168,
  chords: Object.freeze({ G: [43, 59, 62], C: [48, 60, 64], D: [50, 57, 62], D7: [50, 60, 66] }),
  bars: Object.freeze([
    [[[74, 3]], 'G'], [[[71, 1], [72, 1], [74, 1]], 'G'], [[[76, 2], [74, 1]], 'C'], [[[71, 3]], 'G'],
    [[[69, 1], [71, 1], [72, 1]], 'D'], [[[74, 2], [72, 1]], 'D7'], [[[71, 1], [69, 1], [67, 1]], 'G'], [[[69, 3]], 'D'],
    [[[74, 3]], 'G'], [[[71, 1], [72, 1], [74, 1]], 'G'], [[[79, 2], [78, 1]], 'C'], [[[76, 3]], 'C'],
    [[[74, 1], [76, 1], [74, 1]], 'G'], [[[72, 2], [69, 1]], 'D'], [[[71, 2], [69, 1]], 'D7'], [[[67, 3]], 'G'],
  ]),
});
const _gfo = { on: false, iv: 0, bus: null, gain: null, next: 0, bar: 0, k: 0 };
function _gfoHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
function _gfoNote(ac, out, n, t, dur, type, vol, glide) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(_gfoHz(n), t); if (glide) o.frequency.setValueAtTime(_gfoHz(n) * 1.003, t + dur * 0.5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.setTargetAtTime(vol * 0.55, t + 0.06, 0.12); g.gain.setTargetAtTime(0, t + dur * 0.85, 0.05);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.3);
}
function _gfoSchedule() {
  const B = _gfo.bus; if (!B || !_gfo.gain) return;
  const ac = B.ac, beat = 60 / FAIR_ORGAN.bpm, ahead = ac.currentTime + 0.7;
  if (_gfo.next < ac.currentTime) _gfo.next = ac.currentTime + 0.05;
  while (_gfo.next < ahead) {
    const [mel, ch] = FAIR_ORGAN.bars[_gfo.bar % FAIR_ORGAN.bars.length], C = FAIR_ORGAN.chords[ch], t0 = _gfo.next;
    _gfoNote(ac, _gfo.gain, C[0], t0, beat * 0.9, 'triangle', 0.55);   // oom
    for (const k of [1, 2]) for (const n of [C[1], C[2]]) _gfoNote(ac, _gfo.gain, n, t0 + k * beat, beat * 0.45, 'square', 0.09);   // pah, pah
    let t = t0; for (const [n, b] of mel) { _gfoNote(ac, _gfo.gain, n, t, beat * b * 0.92, 'square', 0.16, true); t += beat * b; }
    _gfo.next = t0 + beat * 3; _gfo.bar++;
  }
}
function _gfoStart() {
  if (_gfo.on) return;
  const B = typeof gardenSoundBus === 'function' ? gardenSoundBus({}) : null; if (!B) return;
  try {
    const ac = B.ac, lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.value = 0; g.connect(lp); lp.connect(B.out);
    _gfo.bus = B; _gfo.gain = g; _gfo.lp = lp; _gfo.next = 0; _gfo.on = true;
    _gfo.iv = setInterval(() => { try { if (document.hidden) return; _gfoSchedule(); } catch (e) { _gfoStop(); } }, 220);
  } catch (e) { _gfoStop(); }
}
function _gfoStop() {
  if (_gfo.iv) clearInterval(_gfo.iv); _gfo.iv = 0;
  const g = _gfo.gain, lp = _gfo.lp; _gfo.on = false; _gfo.gain = null; _gfo.lp = null; _gfo.bus = null;
  if (g) { try { g.gain.setTargetAtTime(0, g.context.currentTime, 0.2); setTimeout(() => { try { g.disconnect(); if (lp) lp.disconnect(); } catch (e) { /* gone */ } }, 900); } catch (e) { /* gone */ } }
}
/** Is the organ playing now (the garden's song holds while it is). */
function gardenFairOrganOn() { return _gfo.on && _gfo.k > 0.02; }
/** Each tick: on near an open carousel (within 14 cells, louder nearer), off otherwise or when the garden is hidden. */
function gardenFairOrganTick() {
  const P = _gfa.P, car = _gfa.rows.find(r => r.piece === 'carousel' && !r.aboard);
  const d = car && typeof _gw !== 'undefined' ? Math.hypot(car.x - _gw.px, (car.y - 1.2 - _gw.py) * 1.2) : 99;
  const want = !!car && !!P && P.phase === 'open' && d < 14 && !document.hidden && _gfaOn();
  if (!want) { if (_gfo.on) _gfoStop(); _gfo.k = 0; return; }
  _gfoStart(); if (!_gfo.gain) return;
  _gfo.k = Math.pow(Math.max(0, 1 - d / 14), 1.4);
  try { _gfo.gain.gain.setTargetAtTime(0.11 * _gfo.k, _gfo.gain.context.currentTime, 0.6); } catch (e) { /* fine */ }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && _gfo.on) _gfoStop(); });
