/* ============================================================
   THE DANCE: two people, one tune, and lights on the floor that say where the next step goes.
   A tune is written here as notes; the steps come out of its own melody, so the feet always know the song. Both dancers take the same steps.
   Everybody judges their own feet against the music they hear themselves (offsets in ms go to the host, who keeps the score).
     VDN_TUNES[u]  { name, bpm, bar, form, parts: { A: { m: melody [[midi or 0, beats], ...], h: [chord a bar] } }, feel }
     vnDanceChart(u) -> { len (ms), beat (ms), notes: [{ t, d }], song: [{ t, k, f, l }] }     d: 0 left, 1 back, 2 front, 3 right
   R.st: { at (when the tune began, on this page's clock), j: per seat, one judgement a note (0 not yet, 1 good, 2 perfect, 3 missed), run: [streak], best: [streak], tog (steps taken together) }
   ============================================================ */
const VDN = Object.freeze({ lead: 3600, good: 175, perfect: 80, late: 210, see: 1500 });
const _vdm = (s) => s.trim().split(/\s+/).map(q => { const [n, b] = q.split(':'); return [Number(n), Number(b || 1)]; });
const VDN_TUNES = [
  { name: 'The Lamplighters’ Waltz', bpm: 138, bar: 3, form: 'ABCD', feel: 'waltz', parts: {
    A: { h: 'Dm Dm Gm Dm Bb F A7 A7', m: _vdm('74:1.5 76:.5 77:1 81:2 79:1 77:1 74:1 70:1 69:3 74:1 77:1 82:1 81:2 77:1 76:1.5 77:.5 76:1 73:3') },
    B: { h: 'Dm Dm Gm Dm Bb A7 Dm Dm', m: _vdm('74:1.5 76:.5 77:1 81:2 79:1 77:1 74:1 70:1 69:3 74:1 77:1 82:1 81:1 79:1 76:1 74:3 74:2 0:1') },
    C: { h: 'F C Dm A7 Bb F Gm A7', m: _vdm('81:1.5 82:.5 81:1 79:2 76:1 77:1.5 79:.5 77:1 76:2 73:1 74:1 77:1 82:1 81:2 77:1 79:1 77:1 74:1 76:3') },
    D: { h: 'F C Dm A7 Bb A7 Dm Dm', m: _vdm('84:1.5 82:.5 81:1 79:2 81:1 77:1 76:1 74:1 76:2 73:1 70:1 74:1 77:1 76:1 73:1 76:1 74:3 74:2 0:1') } } },
  { name: 'Quayside Reel', bpm: 172, bar: 4, form: 'ABABCDAB', feel: 'reel', parts: {
    A: { h: 'G C D G', m: _vdm('79:.5 83:.5 86:1 83:.5 81:.5 79:1 76:.5 79:.5 84:1 83:.5 81:.5 79:1 78:.5 81:.5 86:1 84:.5 83:.5 81:1 83:1 79:1 74:2') },
    B: { h: 'G C D G', m: _vdm('79:.5 83:.5 86:1 83:.5 81:.5 79:1 76:.5 79:.5 84:1 83:.5 81:.5 79:1 81:.5 83:.5 84:.5 83:.5 81:.5 79:.5 78:1 79:2 79:1 0:1') },
    C: { h: 'Em C G D', m: _vdm('88:1 86:.5 83:.5 88:1 86:1 84:1 83:.5 81:.5 79:2 83:.5 81:.5 79:.5 81:.5 83:1 86:1 81:2 78:1 81:1') },
    D: { h: 'Em C D G', m: _vdm('88:1 86:.5 83:.5 88:1 86:1 84:.5 86:.5 84:.5 83:.5 81:1 79:1 78:.5 79:.5 81:.5 84:.5 83:1 81:1 79:3 0:1') } } },
  { name: 'Slow Boat Tango', bpm: 122, bar: 4, form: 'ABCDAB', feel: 'tango', parts: {
    A: { h: 'Am Am Dm E7', m: _vdm('0:.5 76:.5 77:.5 76:.5 81:1 76:1 0:.5 76:.5 75:.5 76:.5 84:1 81:1 0:.5 77:.5 76:.5 77:.5 86:1 81:1 83:.75 81:.25 80:1 76:2') },
    B: { h: 'E7 Am F Am', m: _vdm('0:.5 76:.5 80:.5 83:.5 86:1 83:1 84:.75 83:.25 81:1 76:2 77:.5 81:.5 84:.5 81:.5 83:1 80:1 81:3 0:1') },
    C: { h: 'C G Am E7', m: _vdm('79:1 76:.5 79:.5 84:2 83:1 79:.5 83:.5 86:2 84:.5 83:.5 81:.5 80:.5 81:1 76:1 80:2 76:2') },
    D: { h: 'F Am E7 Am', m: _vdm('77:.5 81:.5 84:1 81:1 77:1 76:.5 81:.5 84:1 81:1 76:1 76:.5 80:.5 83:.5 80:.5 76:1 80:1 81:3 0:1') } } },
];
const _VDN_CH = { Dm: [50, 57, 62, 65], Gm: [43, 58, 62, 67], Bb: [46, 58, 62, 65], F: [41, 57, 60, 65], A7: [45, 57, 61, 67], C: [48, 60, 64, 67], G: [43, 59, 62, 67], D: [50, 57, 62, 66], Em: [40, 59, 64, 67], Am: [45, 60, 64, 69], E7: [40, 59, 62, 68] };
const _vdnMemo = [];
function vnDanceChart(u) {
  if (_vdnMemo[u]) return _vdnMemo[u]; const T = VDN_TUNES[u] || VDN_TUNES[0], beat = 60000 / T.bpm, song = [], notes = [], R = gardenRand('dance' + u), L = []; let t = 0; const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  [...T.form].forEach((p, sec) => {
    const P = T.parts[p]; let b = 0; for (const [m, n] of P.m) { if (m) { song.push({ t: t + b * beat, k: 'm', f: hz(m), l: n * beat / 1000 }); L.push({ b, t: t + b * beat, m, n, sec }); } b += n; }
    P.h.split(' ').forEach((c, i) => { const C = _VDN_CH[c], at = t + i * T.bar * beat, put = (q, k, m, l) => song.push({ t: at + q * beat, k, f: hz(m), l: l * beat / 1000 }); if (T.feel === 'waltz') { put(0, 'b', C[0], 1.4); for (const q of [1, 2]) for (const m of C.slice(1)) put(q, 'c', m, .5); } else if (T.feel === 'reel') { put(0, 'b', C[0], .8); put(2, 'b', C[0] + (i % 2 ? 7 : -5), .8); for (const q of [1, 3]) for (const m of C.slice(1)) put(q, 'c', m, .32); } else { put(0, 'b', C[0], 1.3); put(1.5, 'b', C[0] + 12, .45); put(2, 'b', C[0] + 7, .8); put(3, 'b', C[0], .8); for (const q of [0, 1.5, 2, 3]) for (const m of C.slice(1)) put(q, 'c', m, .28); } });
    t += b * beat;
  });
  /* the steps: the notes that fall on a beat, thinner at first; which way comes from where the tune goes */
  let was = -1, same = 0, last = -9999, pm = 0; const gap = T.feel === 'reel' ? 1.9 : T.feel === 'waltz' ? .95 : .95; for (const q of L) { if (Math.abs(q.b - Math.round(q.b)) > .01) continue; const first = q.b % T.bar < .01, early = q.sec < T.form.length * .25; if ((q.t - last) / beat < (early ? Math.max(gap, T.bar === 3 ? 1.9 : 1.9) : gap) || !first && R() < (early ? .5 : .12)) continue; let d = q.m > pm + 3 ? 1 : q.m < pm - 3 ? 2 : q.m > pm ? 3 : q.m < pm ? 0 : Math.floor(R() * 4); if (d === was && ++same > 1) { d = (d + 1 + Math.floor(R() * 3)) % 4; } if (d !== was) same = 0; notes.push({ t: q.t, d }); was = d; last = q.t; pm = q.m; }
  song.sort((a, b) => a.t - b.t); return _vdnMemo[u] = { len: t, beat, bar: T.bar, notes, song, feel: T.feel, name: T.name };
}
const _vdnNew = (R) => ({ at: _vnNow() + VDN.lead, j: R.seats.map(() => new Uint8Array(vnDanceChart(R.u).notes.length)), run: R.seats.map(() => 0), best: R.seats.map(() => 0), tog: 0 });
function _vdnGive(R, s, n, v) {
  const S = R.st, J = S.j[s]; if (!J || J[n]) return false; J[n] = v; if (v === 3) S.run[s] = 0; else { S.run[s]++; S.best[s] = Math.max(S.best[s], S.run[s]); R.seats[s].sc += v === 2 ? 100 : 60; const o = S.j[1 - s]; if (o && o[n] && o[n] < 3) { S.tog++; for (const q of R.seats) q.sc += 30; } } return true;
}
/** How well it went, 0..1: of all the steps there were, both dancers'. */
const vnDanceWell = (R) => { const S = R.st, n = vnDanceChart(R.u).notes.length; let v = 0; for (const J of S.j) for (const x of J) v += x === 2 ? 1 : x === 1 ? .6 : 0; return v / Math.max(1, n * S.j.length); };
vnAdd('dance', {
  setup(R) { R.st = _vdnNew(R); }, blank: (R) => _vdnNew(R), late: true,
  state(R) { const S = R.st, b = [Math.round((_vnNow() - S.at) / 4), S.tog]; R.seats.forEach((_, s) => { b.push(S.run[s], S.best[s]); const J = S.j[s]; for (let i = 0; i < J.length; i += 7) { let v = 0; for (let k = 6; k >= 0; k--) v = v * 4 + (J[i + k] || 0); b.push(v); } }); return b; },
  read(R, b) { const S = R.st, N = vnDanceChart(R.u).notes.length, me = vnMe(R), at = _vnNow() - b[0] * 4; if (Math.abs(at - S.at) > 90) S.at = at; S.tog = b[1]; let p = 2; R.seats.forEach((_, s) => { S.run[s] = b[p++]; S.best[s] = b[p++]; const J = S.j[s] || (S.j[s] = new Uint8Array(N)); for (let i = 0; i < N; i += 7) { let v = b[p++] || 0; for (let k = 0; k < 7 && i + k < N; k++) { const q = v & 3; v >>= 2; if (q || s !== me) J[i + k] = q; } } }); },
  act(R, s, k, a) { if (k !== 'step') return null; const S = R.st, C = vnDanceChart(R.u), n = a[0], off = Math.abs(a[1] || 0); if (!C.notes[n] || Math.abs(_vnNow() - S.at - C.notes[n].t) > 1600) return null; return _vdnGive(R, s, n, a[2] === 9 || off > VDN.good ? 3 : off <= VDN.perfect ? 2 : 1) ? { now: 1 } : null; },
  tick(R) {
    const S = R.st, C = vnDanceChart(R.u), t = _vnNow() - S.at; R.seats.forEach((q, s) => { if (!S.j[s]) return; const bot = q.w < 0; for (let n = S.k && S.k[s] || 0; n < C.notes.length; n++) { const N = C.notes[n], lim = bot ? N.t : N.t + (q.w > 0 ? 700 : VDN.late); if (t < lim) { (S.k = S.k || [])[s] = n; break; } if (!S.j[s][n]) { const z = Math.random(); if (_vdnGive(R, s, n, bot ? z < .55 ? 2 : z < .93 ? 1 : 3 : 3)) vnDirty(R); } } }); if (t > C.len + 900) vnEnd(R);
  },
  robot(R, s, now) { const S = R.st, C = vnDanceChart(R.u), t = now - S.at; C.notes.forEach((N, n) => { if (!S.j[s][n] && t >= N.t - 20 && t < N.t + 150) { if (vnAct(R.i, 'step', [n, Math.round(t - N.t)])) S.j[s][n] = 2; } }); },
  frame(R, me) { if (R.ph !== 'play' || !R.st) return; const S = R.st, U = R.ui || (R.ui = { hit: [] }), C = vnDanceChart(R.u), t = _vnNow() - S.at; for (let n = U.n || 0; n < C.notes.length; n++) { if (t < C.notes[n].t + VDN.good + 20) { U.n = n; break; } if (S.j[me] && !S.j[me][n]) { S.j[me][n] = 3; if (vnRole() === 'visit') { vnAct(R.i, 'step', [n, 999, 9]); } } } },
  key(R, me, k, down, rep) { const d = { ArrowLeft: 0, a: 0, ArrowUp: 1, w: 1, ArrowDown: 2, s: 2, ArrowRight: 3, d: 3 }[k]; if (d == null) return false; if (down && !rep) _vdnStep(R, me, d); return true; },
  mouse(R, me, t, ev) { if (t !== 'down') return false; const id = vnHit(ev); if (id && id[0] === 'p') { _vdnStep(R, me, Number(id.slice(1))); return true; } return false; },
  hud(R, me) { const S = R.st, t = _vnNow() - S.at, C = vnDanceChart(R.u); if (t < 0) return { say: C.name, keys: [['← ↑ ↓ →', 'step when the ring closes']] }; if (t > C.len) return { say: 'Bow.' }; const r = S.run[me] || 0; return { say: r > 7 ? r + ' in a row' : '', keys: t < 6000 ? [['← ↑ ↓ →', 'step when the ring closes']] : [] }; },
  stars(R) { const w = vnDanceWell(R); return w > .86 ? 3 : w > .66 ? 2 : w > .4 ? 1 : 0; }, chip: (R, n) => R.seats[n].sc,
});
function _vdnStep(R, me, d) {
  const S = R.st, C = vnDanceChart(R.u), t = _vnNow() - S.at, U = R.ui || (R.ui = { hit: [] }); if (!S.j[me]) return; let b = -1, bd = 1e9; for (let n = 0; n < C.notes.length; n++) { const o = Math.abs(C.notes[n].t - t); if (o < bd && !S.j[me][n]) { bd = o; b = n; } if (C.notes[n].t > t + 400) break; }
  if (b < 0 || bd > 290) { U.hit.push({ d, t, v: 0 }); return; } const right = C.notes[b].d === d && bd <= VDN.good, off = Math.round(t - C.notes[b].t), v = !right ? 3 : bd <= VDN.perfect ? 2 : 1; U.hit.push({ d, t, v, n: b }); if (U.hit.length > 6) U.hit.shift(); if (v === 3) gardenSfx('vnscuff'); else gardenSfx('vnstep', { k: v });
  vnAct(R.i, 'step', [b, off, v === 3 ? 9 : 0]); if (vnRole() === 'visit') S.j[me][b] = v;
}
/** One note of the band's: a fiddle and a reed for the tune, a bass, a soft chord. k: how loud. */
function _vdnNote(B, q, at, k) { const T = (o) => _gsTone(B.ac, B.out, at, Object.assign(o, { peak: o.peak * k })); if (q.k === 'm') { const l = Math.max(.12, q.l * .94); T({ type: 'sawtooth', f: q.f, a: .03, d: l + .1, peak: .035, lp: 1900, q: .5, pan: -.12 }); T({ type: 'triangle', f: q.f * 1.004, a: .02, d: l + .16, peak: .05, pan: .1 }); T({ type: 'triangle', f: q.f / 2, a: .03, d: l, peak: .022 }); } else if (q.k === 'b') { T({ type: 'triangle', f: q.f, a: .006, d: q.l * .9 + .1, peak: .13, lp: 700 }); T({ type: 'sine', f: q.f, a: .004, d: q.l + .15, peak: .08 }); } else T({ type: 'triangle', f: q.f, a: .008, d: q.l * .8 + .06, peak: .026, lp: 1500, pan: .2 }); }
const _vdt = { key: '', n: 0, lap: 0 };
/** The same tunes for a hall that only wants music: vnTune('rink', 0, since when, how loud) every frame while it plays, round and round; vnTune('') ends it. */
function vnTune(key, u, at, k) {
  if (!key) { if (_vdt.key) { _vdt.key = ''; try { _gsn.musRest = null; _gsApply(); } catch (e) { /* no sound today */ } } return; } const B = gardenSoundBus({ always: 0 }); if (!B) return; const C = vnDanceChart(u), T = Math.max(0, _vnNow() - at), lap = Math.floor(T / C.len), t = T - lap * C.len;
  if (_vdt.key !== key + u) { _vdt.key = key + u; _vdt.lap = lap; _vdt.n = Math.max(0, C.song.findIndex(q => q.t >= t)); try { _gsn.musRest = .02; _gsApply(); } catch (e) { /* no sound today */ } } if (lap !== _vdt.lap) { _vdt.lap = lap; _vdt.n = 0; }
  while (_vdt.n < C.song.length && C.song[_vdt.n].t < t + 160) { const q = C.song[_vdt.n++]; if (q.t > t - 60) _vdnNote(B, q, B.ac.currentTime + Math.max(0, (q.t - t) / 1000), k || .7); }
}
/* ---------- the band: whoever is in the hall hears the round's tune, each note put down a little ahead ---------- */
const _vdb = { r: 0, n: 0, quiet: 0 };
function _vdnBand(R) {
  const B = gardenSoundBus({ always: 0 }), on = !!R && R.ph === 'play'; if (on !== !!_vdb.quiet) { _vdb.quiet = on ? 1 : 0; try { _gsn.musRest = on ? .02 : null; _gsApply(); } catch (e) { /* no sound today */ } } if (!on || !B) { _vdb.r = 0; return; }
  const C = vnDanceChart(R.u), t = _vnNow() - R.st.at, key = R.r + ':' + R.i; if (_vdb.r !== key) { _vdb.r = key; _vdb.n = C.song.findIndex(q => q.t > t); if (_vdb.n < 0) _vdb.n = C.song.length; _vdb.c = 0; }
  if (t < 0 && t > -C.bar * C.beat - 80) { const k = C.bar + Math.floor(t / C.beat); if (k >= 0 && k + 1 > _vdb.c) { _vdb.c = k + 1; gardenSfx('vnwood', { k: .6 }); } }
  while (_vdb.n < C.song.length && C.song[_vdb.n].t < t + 160) { const q = C.song[_vdb.n++], at = B.ac.currentTime + Math.max(0, (q.t - t) / 1000); if (q.t < t - 60) continue; _vdnNote(B, q, at, 1); }
}
_gsSfx.vnstep = (c, o, t, R, x) => { _gsTone(c, o, t, { type: 'triangle', f: 150, f2: 84, a: .002, d: .07, peak: .12, lp: 700 }); if (x.k === 2) _gsPluck(c, o, t, 1318, .018, .3, 0); };
_gsSfx.vnscuff = (c, o, t) => { _gsHiss(c, o, t, { f: 900, f2: 420, q: .8, a: .01, d: .13, peak: .05 }); };
vnHall('dance', { name: 'The Anchor Rooms', w: 13, walk: { x0: -5.9, x1: 5.9, z0: -5.6, z1: -.4 }, blocks: [], units: [{ n: 1, g: 'dance', x: 0, z: -2.4, tip: 'Take the floor' }],
  say: 'The Anchor Rooms. The band has never once agreed on how it ends.', how: 'Walk out onto the floor and click it. If nobody comes with you, somebody will.', frame(S) { const R = vnRound('dance:1'); _vdnBand(R); void S; }, left() { _vdnBand(null); } });
