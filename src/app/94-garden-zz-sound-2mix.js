/* The sound of the city, 3: who is heard. About once a second it looks at what sounds nearby (1map.js), who stands about, what rolls past and what the weather
   does, and lets the nearest and most telling have a voice: ten at the very most, whatever happens. The sounds come from the workshop (0dsp.js, a worker).
   It works inside the garden sound's own slow tick (94-garden-0sound.js), so it costs a frame nothing, and it ends where that ends: garden closed, sound off,
   page hidden. All of it goes through the surroundings bus, so rooms muffle it, a story hushes it and the music stays in front.
     gardenCitySound(name, {x, z, far, g, seed})   one more single sound from a place (x, z in units), if a voice is free
     gardenCityStats()                             what is heard now, what it costs                       docs: api-sound.md */
const GCS_MAX = 10, GCS_ON = 6, GCS_ONE = 3, GCS_G0 = -12.5, GCS_KEEP = 26e6;
const _gcs = { w: null, off: 0, ask: new Map(), n: 0, bufs: new Map(), bytes: 0, V: new Map(), live: new Set(), said: new Map(), wait: [], ring: new Map(), due: [], near: [], cars: new Map(), wind: 0.4, wet: 0, town: 0, folk: 0, ms: 0, top: 0, ticks: 0, dropT: 0, high: 0, last: [] };
const _gcsDb = (db) => Math.pow(10, db / 20), gcsTown = () => _gcs.town, _gcsClamp = (v) => Math.max(0, Math.min(1, v));

/* ---------- the workshop: ask once, keep what is used ---------- */
function _gcsBuf(c, key) {
  const b = _gcs.bufs.get(key); if (b) { b.at = performance.now(); return b.b; }
  if (_gcs.ask.has(key) || _gcs.ask.size >= 4 || performance.now() < _gcs.off) return null;
  try {
    if (!_gcs.w) {
      const w = _gcs.w = new Worker('/garden-sound.js'); w.onerror = (e) => { console.warn('[city sound] the workshop did not start', e.message || ''); _gcs.off = performance.now() + 120000; _gcsShut(); };
      w.onmessage = (e) => {
        const d = e.data; let k = ''; for (const [q, id] of _gcs.ask) if (id === d.id) k = q; if (!k) return; _gcs.ask.delete(k); const ac = _gsn.ac; if (!d.data || !ac) return;
        const B = ac.createBuffer(1, d.data.length, d.sr); B.copyToChannel(d.data, 0); _gcs.bufs.set(k, { b: B, at: performance.now(), n: d.data.length * 4 }); _gcs.bytes += d.data.length * 4;
        if (_gcs.bytes > GCS_KEEP) for (const [q, o] of [..._gcs.bufs].sort((a, b2) => a[1].at - b2[1].at)) { if (_gcs.bytes <= GCS_KEEP * 0.8) break; if (q === k || [..._gcs.live].some(v => v.key === q)) continue; _gcs.bufs.delete(q); _gcs.bytes -= o.n; }
      };
    }
    const id = ++_gcs.n, [name, seed] = key.split('#'); _gcs.ask.set(key, id); _gcs.w.postMessage({ id, name, seed: Number(seed) || 1 });
  } catch (e) { _gcs.off = performance.now() + 120000; _gcsShut(); }
  return null;
}
function _gcsShut() { if (_gcs.w) _gcs.w.terminate(); _gcs.w = null; _gcs.ask.clear(); }

/* ---------- a voice: sound -> level -> how far away it is -> left or right -> the surroundings ---------- */
function _gcsVoice(c, key, o) {
  if (_gcs.live.size >= GCS_MAX) return null; const buf = _gcsBuf(c, key); if (!buf) return null;
  const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), p = c.createStereoPanner ? c.createStereoPanner() : null, t = o.at || c.currentTime, v = { key, s, g, lp, p, lvl: o.lvl, pan: o.pan || 0, far: o.far || 0, end: 0 };
  s.buffer = buf; s.loop = !!o.loop; s.playbackRate.value = o.rate || 1; lp.type = 'lowpass'; lp.Q.value = 0.4; lp.frequency.value = _gcsAir(v.far); if (p) p.pan.value = v.pan; s.connect(g); g.connect(lp); if (p) { lp.connect(p); p.connect(_gsn.g.amb); } else lp.connect(_gsn.g.amb);
  if (o.loop) { g.gain.value = 0; g.gain.setTargetAtTime(o.lvl, t, o.tc || 0.7); s.start(t, _gsNowS() % buf.duration); } else { g.gain.value = o.lvl; s.start(t); }
  s.onended = () => { _gcs.live.delete(v); try { g.disconnect(); lp.disconnect(); if (p) p.disconnect(); } catch (e) { /* gone */ } }; _gcs.live.add(v); if (_gcs.live.size > _gcs.high) _gcs.high = _gcs.live.size; return v;
}
/** Chance here goes by the garden's clock: the same number for everybody who asks about the same thing at the same time. */
const _gcsDice = (key, slot) => gardenRand('city|' + key + '|' + slot)();
/** Does a thing that sounds about once in `each` seconds sound in the next look (`len` seconds)? -> how far ahead, or -1. */
function _gcsDue(key, each, len, on) { const now = _gsNowS(), i0 = Math.floor(now / each); for (let i = i0; i <= i0 + 1; i++) { const R = gardenRand('city|' + key + '|' + i), at = (i + R()) * each; if (at >= now && at < now + len) return R() < on ? at - now : -1; } return -1; }
/** Air takes the bright part first. */
const _gcsAir = (u) => 700 + 9500 * Math.pow(1 - _gcsClamp(u), 1.6);
function _gcsQuiet(c, v, tc = 0.35) { if (v.end) return; v.end = 1; const t = c.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, tc); try { v.s.stop(t + tc * 6); } catch (e) { /* not begun */ } }
const _gcsPan = (dx, dz) => { const y = window.Vale3D && Vale3D.stage && Vale3D.stage.cam ? Vale3D.stage.cam.yaw || 0 : 0; return Math.max(-0.8, Math.min(0.8, (dx * Math.cos(y) - dz * Math.sin(y)) / 16)); };
/** One single sound now, or as soon as the workshop has it (within four seconds, else it was not to be). */
function _gcsOnce(c, name, o) {
  let n = 0; for (const v of _gcs.live) if (v.one) n++; if (n >= GCS_ONE + (o.bell ? 1 : 0)) return null; const key = name + '#' + (o.seed || 1 + Math.floor(_gcsDice(name, Math.floor(_gsNowS() / 2)) * 3)), v = _gcsVoice(c, key, o); if (v) { v.one = 1; _gcs.last.push(name); if (_gcs.last.length > 40) _gcs.last.shift(); if (typeof _gsLog === 'function') _gsLog('city:' + name); return v; }
  if (!o.again && _gcs.live.size < GCS_MAX) _gcs.wait.push({ name, o: { ...o, seed: Number(key.split('#')[1]), again: 1 }, till: performance.now() + 4000 }); return null;
}
function gardenCitySound(name, o) { const c = _gsn.ac; o = o || {}; if (!c || c.state !== 'running' || !_gsAllowed() || typeof _gw === 'undefined') return false; const dx = (o.x == null ? _gw.px : o.x) - _gw.px, dz = (o.z == null ? _gw.py * 0.8 : o.z) - _gw.py * 0.8, u = Math.hypot(dx, dz) / (o.far || 20); if (u >= 1) return false; _gcsOnce(c, name, { lvl: _gcsDb(GCS_G0 + (o.g || 0)) * (1 - u) ** 2, pan: _gcsPan(dx, dz), far: u, seed: o.seed }); return true; }

/* ---------- once a second ---------- */
function _gcsWorld() {
  const W = _gsn.wx || {}, V = window.Vale3D, U = V && V.U, S = _gcs, h = V && V.clock != null ? V.clock : _gsHour(), now = _gsNowS();
  // the wind comes and goes over minutes; rain leaves the gutters running a while
  const blow = 0.38 + 0.3 * Math.sin(now / 47) + 0.2 * Math.sin(now / 19 + 1) + (W.rain ? 0.2 : 0) + (W.near ? 0.25 * W.near.high : 0); S.wind = S.blown ? S.wind + (_gcsClamp(blow) - S.wind) * 0.3 : _gcsClamp(blow); if (!S.blown) { S.blown = 1; S.wet = U && U.uWet ? _gcsClamp(U.uWet.value) : 0; } S.wet = W.rain && !W.snow ? Math.min(1, S.wet + 0.04) : Math.max(0, S.wet - 0.003);
  return { h, night: 1 - _gcsSpan(h, 5.5, 20.5, 1.5), season: W.season || 'summer', rain: !!W.rain && !W.snow, snow: !!W.snow || !!(U && U.uSnow.value > 0.45), wind: S.wind, wet: S.wet, room: !!W.room, near: W.near || {}, V };
}
/** Everybody who really stands or walks about here. -> [how many (the near ones count more), left or right] */
function _gcsPeople(x, z, w) {
  let n = 0, px = 0, pz = 0; const R = 17, one = (a, b) => { const dx = a - x, dz = b - z, d = Math.hypot(dx, dz); if (d < R) { const k = 1 - d / R; n += k; px += dx * k; pz += dz * k; } };
  try { if (typeof _ctl !== 'undefined') for (const q of _ctl.now.values()) if (q && !q.room) one(q.x, q.y * 0.8); } catch (e) { /* nobody lives here yet */ }
  const V = w.V; try { if (V) { for (const l of [V.civic && V.civic.folk, V.fairLive && V.fairLive.folk]) if (l) for (const f of l.values()) { const p = f.a && f.a.root ? f.a.root.position : f.root ? f.root.position : f; if (Number.isFinite(p.x) && Number.isFinite(p.z)) one(p.x, p.z); } } } catch (e) { /* no crowd */ }
  return [n, n ? _gcsPan(px / n, pz / n) : 0];
}
function _gcsLook(c) {
  const S = _gcs, w = _gcsWorld(), x = _gw.px, z = _gw.py * 0.8, want = new Map(), ones = [], under = !!(w.V && w.V.underground), inn = w.room ? 0.32 : 1;
  const add = (name, lvl, pan, tell, far, rate) => { if (lvl < 0.004) return; const o = want.get(name); if (!o || lvl > o.lvl) want.set(name, { lvl, pan, tell: tell || 1, far: far || 0, rate: rate || 1 }); };
  let doors = 0; const L = gcsNear(x, z, 44, S.near);
  if (!under) {
    for (const o of L) {
      const r = o.row; if (r.s === 'door' || r.s === 'shopbell') { if (o.d < 14) doors += 1 - o.d / 14; } const u = o.d / r.r, on = r.on(w); if (on <= 0.01) continue; const k = (1 - u) * (1 - u) * inn;
      if (!r.each) add(r.s, _gcsDb(GCS_G0 + r.g) * k * on, _gcsPan(o.x - x, o.z - z), r.tell, u); else if ((S.said.get(r.s) || 0) < performance.now()) { const in_ = _gcsDue(r.s + Math.round(o.x) + ',' + Math.round(o.z), r.each, 0.96, on); if (in_ >= 0) ones.push({ o, k, u, in_ }); }
    }
    S.town += (_gcsClamp(doors / 2.2) - S.town) * 0.4;
    // people: a few are a murmur, many are a crowd
    const [n, pan] = _gcsPeople(x, z, w); S.folk = n; if (n > 0.9) add('murmur', _gcsDb(GCS_G0 - 2) * _gcsClamp((n - 0.9) / 2.2) * (1 - 0.6 * _gcsClamp((n - 3) / 4)) * inn, pan * 0.6, 1.5); if (n > 3) add('crowd', _gcsDb(GCS_G0 + 1) * _gcsClamp((n - 3) / 5) * inn, pan * 0.4, 1.7);
    // wood, hill and weather
    const T = gcsWoods(x, z), H = _gcsHigh(w, x, z), blow = 0.3 + 0.7 * w.wind; add('leaves', _gcsDb(GCS_G0 - 3) * T.leaf * (w.season === 'winter' ? 0.12 : w.season === 'autumn' ? 0.8 : 1) * blow * (w.snow ? 0.4 : 1) * inn, 0.15, 0.9); add('pines', _gcsDb(GCS_G0 - 3) * T.pine * blow * (w.snow ? 0.6 : 1) * inn, -0.15, 1); add('mountain', _gcsDb(GCS_G0 - 1) * H * (0.4 + 0.6 * w.wind) * inn, 0, 1.2);
    if (w.rain) { if (w.room) add('rainroof', _gcsDb(GCS_G0 + 3), 0, 2); else if (S.town > 0.1) add('rainstone', _gcsDb(GCS_G0 - 1) * S.town, 0, 1.6); }
    const wood = _gcsClamp(T.leaf + T.pine), ask = (s, each, g) => { const in_ = (S.said.get(s) || 0) < performance.now() ? _gcsDue('wood' + s, each, 0.96, 1) : -1; if (in_ >= 0) { const i = Math.floor((_gsNowS() + in_) / each), u = 0.25 + _gcsDice(s + 'u', i) * 0.45, a = _gcsDice(s + 'a', i) * 6.283; ones.push({ in_,  o: { x: x + Math.sin(a) * 20, z: z + Math.cos(a) * 20, row: { s, g, each } }, k: (1 - u) ** 2 * inn, u }); } };
    if (wood > 0.35 && !w.rain && !w.night) { if (w.season === 'spring') ask('cuckoo', 75, -2); if (w.season !== 'summer' && !w.snow) ask('pecker', 60, -3); }
    _gcsWheels(c, w, x, z, inn, add, ones);
    if (w.V && w.V.civic && (w.night || w.snow)) for (const q of w.V.civic.on.values()) if (q.s && q.s.fire) { const d = Math.hypot(q.s.x - x, q.s.z - z); if (d < 10) add('fire', _gcsDb(GCS_G0 - 1) * (1 - d / 10) ** 2 * inn, _gcsPan(q.s.x - x, q.s.z - z), 1.2, d / 10); }
  }
  // the nearest and most telling win; who has a voice already keeps it unless clearly beaten
  const rank = [...want].map(([name, o]) => [name, o, o.lvl * o.tell * (S.V.has(name) ? 1.35 : 1)]).sort((a, b) => b[2] - a[2]).slice(0, GCS_ON), keep = new Set(rank.map(r => r[0])), t = c.currentTime;
  for (const [name, v] of S.V) if (!keep.has(name)) { _gcsQuiet(c, v, 0.6); S.V.delete(name); }
  for (const [name, o] of rank) {
    const v = S.V.get(name); if (!v) { if (S.live.size < GCS_MAX - 2) { const q = _gcsVoice(c, name + '#1', { ...o, loop: 1, tc: 0.9 }); if (q) S.V.set(name, q); } continue; }
    if (Math.abs(o.lvl - v.lvl) > 0.05 * v.lvl + 0.0008) { v.lvl = o.lvl; v.g.gain.setTargetAtTime(o.lvl, t, 0.6); } if (v.p && Math.abs(o.pan - v.pan) > 0.05) { v.pan = o.pan; v.p.pan.setTargetAtTime(o.pan, t, 0.5); } if (Math.abs(o.far - v.far) > 0.05) { v.far = o.far; v.lp.frequency.setTargetAtTime(_gcsAir(o.far), t, 0.5); } if (Math.abs((v.rate || 1) - o.rate) > 0.04) { v.rate = o.rate; v.s.playbackRate.setTargetAtTime(o.rate, t, 0.5); }
  }
  // the single sounds: at most one a second, the most telling of those that wanted to
  if (ones.length) { ones.sort((a, b) => b.k * (b.o.row.tell || 1) - a.k * (a.o.row.tell || 1)); const q = ones[0], r = q.o.row, lvl = _gcsDb(GCS_G0 - 1 + r.g) * q.k * (0.75 + _gcsDice(r.s + 'l', Math.floor(_gsNowS() / 2)) * 0.25); if (lvl > 0.006) { S.said.set(r.s, performance.now() + Math.max(2500, r.each * 350)); _gcsOnce(c, r.s, { lvl, pan: _gcsPan(q.o.x - x, q.o.z - z), far: q.u, at: t + (q.in_ || 0) }); } }
  // while a song plays the town steps back
  const M = _gsn.mu, sing = !!(M && M.cur && !M.cur.held && M.cur.el && !M.cur.el.paused) || typeof _gsBandOn === 'function' && _gsBandOn(), duck = sing ? 0.7 : 1; if (duck !== _gsn.duck) { _gsn.duck = duck; _gsApply(); }
}
/** How high and bare it is here, 0..1: from the ground itself. */
function _gcsHigh(w, x, z) { let h = 0; try { h = w.V && w.V.height ? w.V.height(x, z / 0.8) : 0; } catch (e) { h = 0; } return Math.max(_gcsClamp((h - 13) / 12), (w.near.high || 0) * 0.6); }
/** Trams, trains and what they do: rolling, the bell as they set off, the wheels in a tight bend, a bridge underneath. */
const _gcsP = [{}, {}, {}, {}];
function _gcsAt(R, k, T, o) { const p = R.place(k, 0, T, o); if (!p) return null; o.x = p.x; o.y = p.y; o.z = p.z; o.yaw = p.yaw; return o; }   // (a ride may answer in one and the same object: kept apart)
function _gcsWheels(c, w, x, z, inn, add, ones) {
  if (typeof _ride === 'undefined' || !_ride.rides.size) return; const S = _gcs, now = performance.now();
  for (const R of _ride.rides.values()) {
    if (R.kind !== 'tram' && R.kind !== 'train') continue;
    for (let k = 0; k < R.cars; k++) {
      // where it was at the last even second of its own clock and the one before: the same moments on every page, whenever this page looks (it looks more than once in two seconds)
      const T = _rideT(R, k), s1 = Math.floor(T / 2) * 2, late = Math.max(0, 1.4 - (T - s1)), id = R.id + '/' + k; let p, a, b; try { p = _gcsAt(R, k, T, _gcsP[0]); if (!p || Math.hypot(p.x - x, p.z - z) > 60) { S.cars.delete(id); continue; } a = _gcsAt(R, k, s1, _gcsP[1]); b = _gcsAt(R, k, s1 - 2, _gcsP[2]); } catch (e) { continue; } if (!a || !b) continue; const d = Math.hypot(p.x - x, p.z - z), was = S.cars.get(id), fresh = !was || was.s !== s1, go0 = fresh && was && was.s === s1 - 2 ? was.go : null; let c2 = go0; if (fresh && c2 == null) { try { const q = _gcsAt(R, k, s1 - 4, _gcsP[3]); c2 = q ? Math.hypot(b.x - q.x, b.z - q.z) / 2 : 0; } catch (e) { c2 = 0; } }
      const way = Math.hypot(a.x - b.x, a.z - b.z), go = way / 2, v = go, far = R.kind === 'tram' ? 30 : 58, u = d / far; if (fresh) S.cars.set(id, { s: s1, go }); if (v > 30 || u >= 1) continue; const pan = _gcsPan(p.x - x, p.z - z), q = (1 - u) ** 2 * inn;
      if (R.kind === 'tram') {
        if (v > 0.3) add('tram', _gcsDb(GCS_G0 + 2) * q * _gcsClamp(0.35 + v / 7), pan, 1.8, u, 0.72 + Math.min(0.5, v / 14));
        if (fresh && v > 0.3 && !(c2 > 0.3)) ones.push({ o: { x: p.x, z: p.z, row: { s: 'tramding', g: 1, each: 8, tell: 3 } }, k: q, u, in_: late });
        const turn = Math.abs(Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw))); if (fresh && v > 1.2 && turn / Math.max(1, way) > 0.07 && (S.said.get('squeal') || 0) < now) ones.push({ o: { x: p.x, z: p.z, row: { s: 'squeal', g: -5, each: 26, tell: 2 } }, k: q, u, in_: late });
      } else if (v > 0.6) { add('tram', _gcsDb(GCS_G0) * q * _gcsClamp(v / 8), pan, 1.5, u, 0.66 + Math.min(0.4, v / 24)); let over = false; try { const cell = gardenIslandBaseCell(Math.floor(p.x), Math.floor(p.z / 0.8)); over = !!cell && (cell.freshwater || cell.ocean) || p.y - w.V.height(p.x, p.z / 0.8) > 0.7; } catch (e) { over = false; } if (over) add('bridge', _gcsDb(GCS_G0 + 4) * q, pan, 2.2, u * 0.7, 0.8 + v / 30); }
    }
  }
}

/* ---------- the hour. Every bell keeps its own time, near enough ---------- */
function _gcsBells(c) {
  const S = _gcs, V = window.Vale3D, h = V && V.clock != null ? V.clock : _gsHour(), x = _gw.px, z = _gw.py * 0.8, t = c.currentTime, w = _gsn.wx || {}; if (V && V.underground) return;
  const secs = h * 3600, jump = S.clk == null || Math.abs(secs - S.clk) > 30 && Math.abs(secs - S.clk) < 86000; S.clk = secs; if (jump) { S.due.length = 0; for (const b of _gcsM.bells) b.rung = null; }
  for (const b of _gcsM.bells) {
    const d = Math.hypot(b.x - x, b.z - z); if (d > b.r) continue; const q = b.late === 6 && b.gap > 0 && b.hz > 190 && b.hz < 202, mine = secs - b.late, to = 3600 - ((mine % 3600) + 3600) % 3600, k = Math.floor((mine + to) / 3600);
    if (to < 45) _gcsBuf(c, 'bell:' + b.hz.toFixed(1) + '#1');
    if (to < 2.2 && b.rung !== k) { b.rung = k; let n = ((k % 12) + 12) % 12 || 12; if (n === 12 && k % 24 === 0 && b.hz < 110 && (gcsHash(new Date().toDateString()) % 9) === 0) n = 13; for (let i = 0; i < n; i++) S.due.push({ b, t: t + to + i * b.gap, hz: b.hz, g: 0 }); }   // (some midnights the great bell counts one too many)
    if (q) { const e = 900 - (secs % 900), m = Math.round((secs + e) / 900); if (e < 40) { _gcsBuf(c, 'bell:293.7#1'); _gcsBuf(c, 'bell:392.0#1'); } if (e < 2.2 && b.q !== m) { b.q = m; const len = m % 4 ? 3 : 5; for (let i = 0; i * 0.3125 < len; i++) S.due.push({ b, t: t + e + i * 0.3125, hz: i & 1 ? 293.7 : 392, g: -7 }); } }
  }
  if (!S.due.length) return; const night = w.tod === 'night' ? -4 : 0, room = w.room ? 0.4 : 1;
  for (const s of S.due) if (s.t < t + 0.4) {
    s.done = 1; if (s.t < t - 0.3) continue; const dx = s.b.x - x, dz = s.b.z - z, u = Math.hypot(dx, dz) / s.b.r; if (u >= 1) continue; const id = s.b.id + s.hz, old = S.ring.get(id);
    // (the metal is still singing from the last stroke; the new one takes over from it, so a bell is one voice, not twelve)
    if (old && !old.end) { old.end = 1; const f = s.g ? 0.16 : 0.5; old.g.gain.setTargetAtTime(0, s.t, f); try { old.s.stop(s.t + f * 3.2); } catch (e) { /* over */ } } let on = 0; for (const v of S.live) if (v.bell && !v.end) on++; if (on >= 3) continue;
    const v = _gcsVoice(c, 'bell:' + s.hz.toFixed(1) + '#1', { at: Math.max(t, s.t), lvl: _gcsDb(GCS_G0 + 1 + s.b.g + s.g + night) * (1 - u) ** 1.6 * room, pan: _gcsPan(dx, dz) * 0.7, far: u * 0.75 }); if (v) { v.bell = 1; S.ring.set(id, v); if (typeof _gsLog === 'function') _gsLog('city:bell'); }
  }
  S.due = S.due.filter(s => !s.done);
}

/* ---------- where it is wound up and let down ---------- */
function gcsTick(c) {
  const S = _gcs, t0 = performance.now(), n = _gsn.n % 6; clearTimeout(S.dropT);
  try {
    if (!_gsPrefs().amb) { if (S.live.size || S.w) gcsSleep(); return; }
    if (typeof _gw === 'undefined' || !Number.isFinite(_gw.px)) return;
    // (the list of what sounds is put together a bite a frame, for the few seconds that takes)
    if (n === 4) _gcsLook(c); else if (n % 2 === 1) { if (_gcsM.job) { if (!S.raf) { const step = () => { S.raf = 0; if (!_gcsM.job || !_gsn.iv) return; gcsNear(_gw.px, _gw.py * 0.8, 1, S.near); S.raf = requestAnimationFrame(step); }; S.raf = requestAnimationFrame(step); } } else _gcsBells(c); } else if (S.wait.length) { const L = S.wait.splice(0); for (const q of L) if (performance.now() < q.till) { if (_gcs.bufs.has(q.name + '#' + q.o.seed)) _gcsOnce(c, q.name, { ...q.o, at: 0 }); else { _gcsBuf(c, q.name + '#' + q.o.seed); S.wait.push(q); } } }
  } catch (e) { if (!S.cried) { S.cried = 1; console.error('[city sound]', e); } }
  const ms = performance.now() - t0; S.ms += ms; S.ticks++; if (ms > S.top) S.top = ms;
}
/** The garden closes, the page is hidden, the sound goes off: every voice ends, the workshop shuts, and a minute later its shelves are empty too. */
function gcsSleep() {
  const S = _gcs, c = _gsn.ac; if (c) for (const v of [...S.live]) _gcsQuiet(c, v, 0.15); S.V.clear(); S.ring.clear(); S.due.length = 0; S.wait.length = 0; S.clk = null; S.cars.clear(); S.town = 0; _gcsShut();
  clearTimeout(S.dropT); S.dropT = setTimeout(() => { S.bufs.clear(); S.bytes = 0; }, 60000);
}
function gardenCityStats() { const S = _gcs; return { on: [...S.V].map(([k, v]) => k + ' ' + (20 * Math.log10(v.lvl)).toFixed(0)), live: S.live.size, high: S.high, near: S.near.length, list: _gcsM.n, bells: _gcsM.bells.length, town: +S.town.toFixed(2), folk: +S.folk.toFixed(1), wind: +S.wind.toFixed(2), mb: +(S.bytes / 1e6).toFixed(1), kept: S.bufs.size, asked: [...S.ask.keys()], tick: +(S.ms / (S.ticks || 1)).toFixed(3), top: +S.top.toFixed(2), perFrame: +(S.ms / (S.ticks || 1) * (1000 / GS_TICK_MS) / 60).toFixed(4), said: S.last.slice(-12), due: S.due.length }; }

/* ---------- underfoot: what the plan paved sounds of stone, boards or gravel ---------- */
{
  const ground = _gsSurface, NAMES = ['', 'stone', 'wood', 'path', 'sand'];
  _gsSurface = function (x, y) {   // eslint-disable-line no-func-assign
    const s = ground(x, y); if (s !== 'grass' && s !== 'path' || !_gcsM.pave) return s; const W = GARDEN_WORLD, k = x >= 0 && y >= 0 && x < W.cols && y < W.rows && !(typeof gardenLayer === 'function' && gardenLayer()) ? _gcsM.pave[y * W.cols + x] : 0; return NAMES[k] || s;
  };
}
