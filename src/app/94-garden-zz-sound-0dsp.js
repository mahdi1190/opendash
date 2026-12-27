/* The sound of the city, 1: the workshop. Every sound of the town, the woods and the water is worked out here as plain numbers, in a worker of its own
   (`/garden-sound.js` is this very file), so the page never waits for one. Nothing is recorded, nothing is fetched, nothing here may use the page or the
   rest of the app: in the page this file does nothing at all.   ask {id, name, seed} -> {id, sr, loop, data}.   docs: api-sound.md
   A loop is worked out ON A RING: noise, events and filters all run round the end into the start, so it has no seam to hide. */
if (typeof document === 'undefined') {
  const SR = 24000, TAU = Math.PI * 2;
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ctxOf = (secs, ring, seed) => {
    const r = rng(seed), n = Math.round(secs * SR);
    return { n, ring, r, secs, buf: () => new Float32Array(n), j: (a, b) => a + r() * (b - a), pick: (l) => l[Math.floor(r() * l.length)] };
  };
  /* ---- the bench: noise, filters (they run in from the end of a ring), slow movement, struck things ---- */
  const noise = (c) => { const b = c.buf(); for (let i = 0; i < c.n; i++) b[i] = c.r() * 2 - 1; return b; };
  const runIn = (c) => (c.ring ? -Math.min(c.n, SR) : 0);
  const at = (c, i) => (i < 0 ? i + c.n : i);
  function pink(c) {
    const w = noise(c), o = c.buf(); let a = 0, b = 0, d = 0;
    for (let i = runIn(c); i < c.n; i++) { const x = w[at(c, i)]; a = 0.99765 * a + x * 0.099046; b = 0.963 * b + x * 0.2965164; d = 0.57 * d + x * 1.0526913; if (i >= 0) o[i] = (a + b + d + x * 0.1848) * 0.2; }
    return o;
  }
  /** One filter over the whole sound: kind lp|hp|bp, f a number or a function of seconds (then it moves). In place. */
  function filt(c, x, kind, f, q = 0.707) {
    const mv = typeof f === 'function', k = 1 / q; let s1 = 0, s2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
    const set = (hz) => { g = Math.tan(Math.PI * Math.min(hz, SR * 0.45) / SR); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; };
    if (!mv) set(f); const o = c.ring ? c.buf() : x;
    for (let i = runIn(c); i < c.n; i++) {
      const p = at(c, i); if (mv && (i & 31) === 0 || (mv && !g)) set(f(p / SR));
      const v3 = x[p] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      if (i >= 0) o[i] = kind === 'lp' ? v2 : kind === 'bp' ? v1 * k : x[p] - k * v1 - v2;
    }
    if (c.ring) x.set(o); return x;
  }
  const mul = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= typeof f === 'function' ? f(i / SR) : f; return x; };
  const mix = (o, ...l) => { for (const [x, g] of l) for (let i = 0; i < o.length; i++) o[i] += x[i] * g; return o; };
  /** A slow wander 0..1 that comes back to where it began. */
  function sway(c, lo, hi, parts = 4) {
    const p = []; for (let k = 0; k < parts; k++) p.push([Math.max(1, Math.round(c.j(lo, hi) * c.secs)) * TAU / c.secs, c.r() * TAU, c.j(0.5, 1)]); const s = p.reduce((a, q) => a + q[2], 0);
    const N = Math.ceil(c.secs * 100), T = new Float32Array(N + 2); for (let i = 0; i < N + 2; i++) { let v = 0; for (const [w, a, g] of p) v += Math.sin(w * (i / N * c.secs) + a) * g; T[i] = Math.max(0, Math.min(1, 0.5 + 0.65 * v / s)); }
    const k = N / c.secs; return (t) => { const u = t * k, i = Math.min(N, u | 0); return T[i] + (T[i + 1] - T[i]) * (u - i); };   // (worked out a hundred times a second, a straight line between)
  }
  const put = (c, o, i, v) => { if (c.ring) o[((i % c.n) + c.n) % c.n] += v; else if (i >= 0 && i < c.n) o[i] += v; };
  /** Something struck: tones [hz, level, seconds to die], softened by `soft` seconds at the start. */
  function hit(c, o, t0, tones, g = 1, soft = 0.001) {
    const i0 = Math.round(t0 * SR), s = Math.max(1, soft * SR);
    for (const [f, a, d] of tones) {
      if (f > SR * 0.45) continue; const w = TAU * f / SR, len = Math.min(Math.round(d * 1.15 * SR), c.ring ? c.n * 3 : c.n - i0), k = Math.exp(-6.9 / (d * SR)), ph = c.r() * TAU, tw = 2 * Math.cos(w); let e = a * g, y = Math.sin(ph), z = Math.sin(ph - w), p = c.ring ? ((i0 % c.n) + c.n) % c.n : i0;
      for (let i = 0; i < len; i++) { if (p >= 0) o[p] += y * e * (i < s ? i / s : 1); if (++p === c.n && c.ring) p = 0; e *= k; const q = tw * y - z; z = y; y = q; }   // (a tone that turns by itself: no sine to ask for)
    }
  }
  /** A puff of noise round hz: `up` seconds in, `d` seconds out. */
  function puff(c, o, t0, hz, q, up, d, g = 1, to = hz) {
    const i0 = Math.round(t0 * SR), a = Math.max(1, up * SR), len = Math.round((up + d * 1.2) * SR), k = 1 / q; let s1 = 0, s2 = 0, a1 = 0, a2 = 0, a3 = 0;
    for (let i = 0; i < len; i++) {
      if ((i & 31) === 0) { const f = hz * Math.pow(to / hz, i / len), gg = Math.tan(Math.PI * Math.min(f, SR * 0.45) / SR); a1 = 1 / (1 + gg * (gg + k)); a2 = gg * a1; a3 = gg * a2; }
      const x = c.r() * 2 - 1, v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      const e = i < a ? i / a : Math.exp(-5 * (i - a) / (d * SR)); put(c, o, i0 + i, v1 * k * e * g * Math.sqrt(q) * 1.6);
    }
  }
  /** A drop into water: a small bubble, its note rising as it closes. */
  function drop(c, o, t0, f, d, g, rise = 0.5) {
    const i0 = Math.round(t0 * SR), len = Math.round(d * 1.3 * SR); let p = 0;
    for (let i = 0; i < len; i++) { const u = i / (d * SR); p += TAU * f * (1 + rise * u) / SR; put(c, o, i0 + i, Math.sin(p) * Math.exp(-5.5 * u) * Math.min(1, i / 24) * g); }
  }
  /** The place it stands in: four echoes that feed themselves. */
  function room(c, x, secs, wet, damp = 0.4, size = 1) {
    const o = c.buf();
    for (const m of [0.0297, 0.0371, 0.0411, 0.0437]) {
      const L = Math.round(m * size * SR), fb = Math.pow(0.001, m * size / secs), z = new Float32Array(L); let p = 0, l = 0;
      for (let i = c.ring ? -c.n : 0; i < c.n; i++) { const y = z[p]; l = y * (1 - damp) + l * damp; z[p] = x[at(c, i)] + l * fb; if (++p === L) p = 0; if (i >= 0) o[i] += y * 0.25; }
    }
    for (let i = 0; i < c.n; i++) x[i] += o[i] * wet; return x;
  }
  const wall = (c, x, hz) => { filt(c, x, 'lp', hz, 0.6); filt(c, x, 'lp', hz * 1.3, 0.6); const b = filt(c, x.slice(), 'bp', hz * 0.38, 2); return mix(x, [b, 0.7]); };
  /* ---- voices: a throat, three hollows and a rhythm. They say nothing in no language; all of them are grown up ---- */
  const VOW = [[730, 1150, 2440], [560, 1720, 2500], [320, 2150, 2850], [510, 920, 2420], [340, 960, 2300], [500, 1430, 2450], [620, 1300, 2500], [420, 1900, 2600]];
  /** One phrase. o: f0, g, syl, rate (syllables a second), range (how much it sings), breath, up (a question), loud, laugh. -> seconds it took */
  function say(c, out, t0, o) {
    const r = c.r, syl = o.syl || 3 + Math.floor(r() * 8), rate = o.rate || c.j(4, 5.6), size = o.f0 > 150 ? 1.15 : 1, S = []; let t = 0;
    for (let k = 0; k < syl; k++) {
      const d = (o.laugh ? c.j(0.9, 1.1) : c.pick([0.7, 0.85, 1, 1, 1.25, 1.5])) / rate * (k === syl - 1 && !o.laugh ? 1.5 : 1), v = o.laugh ? VOW[k & 1 ? 6 : 0] : c.pick(VOW);
      S.push({ t, d, v, st: o.laugh ? 1 - k / syl * 0.75 : r() < 0.35 ? 1 : c.j(0.45, 0.75), con: o.laugh ? 3 : r() < 0.22 ? 1 : r() < 0.4 ? 2 : 0, hiss: c.j(2600, 5200) }); t += d;
    }
    const T = t, i0 = Math.round(t0 * SR), N = Math.round(T * SR), F = [0, 1, 2, 3].map(() => ({ s1: 0, s2: 0, a1: 0, a2: 0, a3: 0, k: 1 })), tune = (z, f, q) => { const g = Math.tan(Math.PI * Math.min(f, SR * 0.44) / SR); z.k = 1 / q; z.a1 = 1 / (1 + g * (g + z.k)); z.a2 = g * z.a1; z.a3 = g * z.a2; };
    const bp = (z, x) => { const v3 = x - z.s2, v1 = z.a1 * z.s1 + z.a2 * v3, v2 = z.s2 + z.a2 * z.s1 + z.a3 * v3; z.s1 = 2 * v1 - z.s1; z.s2 = 2 * v2 - z.s2; return v1 * z.k; };
    let k = 0, p = 0, last = 0, f = o.f0, jit = 0, amp = 0; const cur = VOW[5].map((x) => x * size), range = o.range == null ? 0.25 : o.range, breath = o.breath == null ? 0.05 : o.breath, G = o.g == null ? 1 : o.g;
    for (let i = 0; i < N; i++) {
      const u = i / SR; while (k < syl - 1 && u >= S[k].t + S[k].d) k++; const s = S[k], w = (u - s.t) / s.d;
      if ((i & 31) === 0) {
        for (let m = 0; m < 3; m++) { cur[m] += (s.v[m] * size - cur[m]) * 0.045; tune(F[m], cur[m] * (o.loud && !m ? 1.18 : 1), [7, 11, 13][m]); } tune(F[3], s.hiss, 1.4); jit += (r() - 0.5) * 0.012; jit *= 0.93;
        const end = k === syl - 1 ? (o.up ? 0.35 * w : -0.22 * w) : 0;
        f = o.f0 * (o.laugh ? 1.75 - 0.8 * u / T + 0.12 * Math.sin(Math.PI * w) : 1 + range * (0.45 - u / T) + range * 0.8 * (s.st - 0.6) * Math.sin(Math.PI * Math.min(1, w)) + end) * (1 + jit);
      }
      p += f / SR; if (p >= 1) p -= 1; const fl = p < 0.42 ? 0.5 - 0.5 * Math.cos(Math.PI * p / 0.42) : p < 0.6 ? Math.cos(Math.PI / 2 * (p - 0.42) / 0.18) : 0, ex = (fl - last) * 6; last = fl;
      const gap = s.con === 2 ? 0.16 : s.con === 1 ? 0.24 : s.con === 3 ? 0.4 : 0.05, want = w < gap ? (s.con ? 0.02 : 0.45) : w > 0.93 ? 0.4 : s.st; amp += (want - amp) * (want > amp ? 0.0035 : 0.0022);
      const nz = r() * 2 - 1, tail = Math.min(1, i / 300, (N - i) / 900), x = (ex + nz * breath * (0.3 + fl)) * amp + (s.con === 3 && w < gap ? nz * 0.13 * s.st : 0);
      let y = bp(F[0], x) + bp(F[1], x) * (o.loud ? 0.85 : 0.55) + bp(F[2], x) * (o.loud ? 0.5 : 0.26);
      if (s.con === 1 && w < gap) y += bp(F[3], nz) * 0.16 * Math.sin(Math.PI * w / gap); else if (s.con === 2 && w > gap * 0.75 && w < gap) y += bp(F[3], nz) * 0.1;
      put(c, out, i0 + i, y * tail * G);
    }
    return T;
  }
  const who = (c) => (c.r() < 0.5 ? c.j(92, 138) : c.j(168, 226));
  /** People talking: each speaks, waits, speaks again. */
  function talk(c, o, n, near, far, busy, more = {}) { for (let k = 0; k < n; k++) { const f0 = who(c), g = near * Math.pow(far / near, k / Math.max(1, n - 1)); let t = c.r() * 3; const end = t + c.secs - 0.6; while (t < end) { const L = 3 + Math.floor(c.r() * 9); t += say(c, o, t, { f0: f0 * c.j(0.96, 1.05), g: g * c.j(0.7, 1), syl: L, up: c.r() < 0.2, range: c.j(0.15, 0.45), ...more }); t += c.j(0.3, 1.2) / busy + (c.r() < 0.3 ? 1.2 / busy : 0); if (t + 1.5 > end) break; } } return o; }
  const laugh = (c, o, t, g, f0 = who(c)) => say(c, o, t, { f0, g, syl: 4 + Math.floor(c.r() * 5), rate: c.j(4.6, 6), laugh: 1, breath: 0.12, loud: 1 });
  /* ---- a piano that has stood in one room too long ---- */
  function key(c, o, t0, midi, d, v) {
    const f = 440 * Math.pow(2, (midi - 69) / 12) * (1 + ((midi * 7919 % 13) - 6) * 0.00035), T = Math.min(5, 3.6 * Math.pow(2, (57 - midi) / 18)), i0 = Math.round(t0 * SR), N = Math.round(Math.min(T * 1.1, d + 0.22) * SR), off = d * SR;
    for (let k = 1; k <= 9; k++) {
      const fk = f * k * Math.sqrt(1 + 0.0005 * k * k); if (fk > 7000) break; const a = v * Math.pow(k, -1.05) * Math.exp(-k * (1 - v) * 0.35) * (k % 7 ? 1 : 0.3), q = 6.9 / (T / (1 + k * 0.22) * SR);
      for (const [dt, g] of [[1, 0.6], [1 + 0.0009 + 0.0004 * (midi % 3), 0.45]]) {
        const w = TAU * fk * dt / SR, ph = c.r() * 6, tw = 2 * Math.cos(w), kd = Math.exp(-q), ko = Math.exp(-1 / 900); let y = Math.sin(ph), z = Math.sin(ph - w), e = a * g, p = ((i0 % c.n) + c.n) % c.n;
        for (let i = 0; i < N; i++) { o[p] += y * e * (i < 60 ? i / 60 : 1); if (++p === c.n) p = 0; e *= i > off ? kd * ko : kd; const n2 = tw * y - z; z = y; y = n2; }
      }
    }
    puff(c, o, t0, 420, 1, 0.001, 0.03, v * 0.12);
  }
  // Two tunes of our own. A waltz in D minor that has had a few, and a slow stride for the lane. [bass, chord...] a bar; the tune as [note, beats].
  const WALTZ = { beat: 0.41, per: 3, bars: [[38, 57, 62, 65], [45, 57, 62, 65], [43, 58, 62, 67], [38, 58, 62, 67], [45, 57, 61, 67], [40, 57, 61, 67], [38, 57, 62, 65], [45, 57, 62, 65], [46, 58, 62, 65], [41, 57, 60, 65], [43, 58, 62, 67], [38, 57, 62, 65], [40, 58, 62, 67], [45, 57, 61, 67], [38, 57, 62, 65], [45, 57, 61, 64]],
    tune: [[69, 1.5], [70, 0.5], [69, 1], [65, 2], [62, 1], [67, 1], [70, 1], [74, 1], [72, 0.5], [70, 0.5], [67, 2], [64, 1], [67, 1], [70, 1], [69, 2], [73, 1], [74, 1.5], [73, 0.5], [74, 1], [69, 3], [77, 1.5], [74, 0.5], [70, 1], [72, 1], [69, 1], [65, 1], [74, 1], [70, 1], [67, 1], [69, 2], [65, 1], [67, 1], [64, 1], [70, 1], [69, 0.5], [67, 0.5], [64, 1], [61, 1], [62, 2], [0, 1], [0, 1], [68, 0.5], [69, 1.5]] };
  const STRIDE = { beat: 0.52, per: 4, bars: [[41, 57, 60, 65], [38, 54, 60, 62], [43, 59, 62, 65], [36, 58, 60, 64], [41, 57, 60, 63], [46, 58, 62, 65], [43, 56, 59, 65], [36, 58, 60, 64]],
    tune: [[0, 0.67], [72, 0.33], [74, 0.67], [72, 1.33], [69, 1], [0, 0.67], [66, 0.33], [69, 0.67], [72, 1.33], [74, 1], [77, 1.67], [74, 0.33], [71, 0.67], [67, 1.33], [70, 0.67], [69, 0.33], [67, 0.67], [64, 0.33], [60, 2], [0, 0.67], [69, 0.33], [72, 0.67], [75, 1.33], [72, 1], [74, 1.67], [70, 0.33], [65, 2], [68, 0.67], [71, 0.33], [74, 0.67], [77, 0.33], [76, 0.67], [74, 1.33], [72, 1], [65, 2]] };
  function tune(c, m, down) {
    const o = c.buf(), b = m.beat; let t = 0; const late = () => c.j(-0.012, 0.022);
    m.bars.forEach(([bass, ...ch], i) => { for (let k = 0; k < m.per; k++) { const s = (i * m.per + k) * b + late(), low = m.per === 3 ? k === 0 : k % 2 === 0; if (low) key(c, o, s, bass + down + (k === 2 ? 7 : 0), b * 1.1, 0.62); else for (const x of ch) key(c, o, s + c.r() * 0.008, x + down, b * 0.5, 0.3); } });
    for (const [x, d] of m.tune) { if (x) key(c, o, t * b + late() * 1.4, x + down + (c.r() < 0.025 ? 1 : 0), d * b * 0.95, c.j(0.6, 0.85)); t += d; } return o;   // (the odd finger lands beside the key, always the same one)
  }
  /* ---- barks, cats, birds: one throat with a path to follow ---- */
  /** path [[u, hz], ...] over d seconds; hollows [[u, f1, f2, f3], ...]; rough 0..1; env(u). */
  function call(c, o, t0, d, path, hol, g, env, rough = 0.05, tilt = 0.6) {
    const at2 = (l, u, m) => { let k = 0; while (k < l.length - 2 && u > l[k + 1][0]) k++; const a = l[k], b = l[k + 1] || a, w = b === a ? 0 : Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return a[m] + (b[m] - a[m]) * w * w * (3 - 2 * w); };
    const i0 = Math.round(t0 * SR), N = Math.round(d * SR), Z = [0, 1, 2].map(() => [0, 0, 0, 0, 0, 1]); let p = 0, last = 0, wob = 0;
    for (let i = 0; i < N; i++) {
      const u = i / N; if ((i & 15) === 0) { Z.forEach((z, m) => { const f = at2(hol, u, m + 1), gg = Math.tan(Math.PI * Math.min(f, SR * 0.44) / SR), q = [4, 6, 7][m], k = 1 / q; z[5] = k; z[2] = 1 / (1 + gg * (gg + k)); z[3] = gg * z[2]; z[4] = gg * z[3]; }); wob = wob * 0.8 + (c.r() - 0.5) * rough * 0.5; }
      p += at2(path, u, 1) * (1 + wob) / SR; if (p >= 1) p -= 1; const fl = p < tilt ? 0.5 - 0.5 * Math.cos(TAU * p / tilt) : 0, x = (fl - last) * 5 + (c.r() * 2 - 1) * rough * 0.5; last = fl; let y = 0;
      for (let m = 0; m < 3; m++) { const z = Z[m], v3 = x - z[1], v1 = z[2] * z[0] + z[3] * v3, v2 = z[1] + z[3] * z[0] + z[4] * v3; z[0] = 2 * v1 - z[0]; z[1] = 2 * v2 - z[1]; y += v1 * z[5] * [1, 0.7, 0.35][m]; }
      put(c, o, i0 + i, y * env(u) * g);
    }
  }
  const arch = (a, b) => (u) => Math.min(1, u / a, (1 - u) / b);
  const bark = (c, o, t, f, g, d) => call(c, o, t, d, [[0, f * 0.75], [0.25, f * 1.3], [1, f * 0.6]], [[0, 420 * (1 + f / 900), 900 + f, 2500], [0.3, 760 * (1 + f / 1400), 1250 + f, 2900], [1, 460, 950 + f, 2500]], g, (u) => Math.min(1, u / 0.06) * Math.pow(1 - u, 1.1), 0.34, 0.45);
  /** A cord pulled over wood, a hinge: it sticks and lets go, faster and slower. */
  function creak(c, o, t0, d, lo, hi, tones, g) { let t = 0, u; const a = c.r() * 3; while (t < d) { u = t / d; const hz = lo + (hi - lo) * (0.5 + 0.5 * Math.sin(a + u * 5.3)) * Math.sin(Math.PI * Math.min(1, u * 1.1)); hit(c, o, t0 + t, tones.map(([f, l]) => [f * (1 + 0.1 * u), l, 0.02]), g * Math.sin(Math.PI * Math.min(1, u)) * c.j(0.5, 1), 0.0004); t += 1 / Math.max(8, hz) * c.j(0.85, 1.15); } }
  const WOOD = (f) => [[f, 1, 0.07], [f * 2.4, 0.5, 0.04], [f * 4.1, 0.25, 0.025]];
  /** A cast bell. f = the note people hear. The low hum outlives everything. */
  const cast = (f) => { const k = Math.sqrt(220 / f), L = [[0.5, 0.3, 13], [1, 0.42, 7.5], [1.19, 0.55, 6], [1.51, 0.2, 3.6], [2, 0.9, 4.4], [2.52, 0.34, 2.2], [2.67, 0.26, 2], [3.01, 0.4, 1.9], [4.17, 0.17, 0.9], [5.44, 0.1, 0.55], [6.8, 0.06, 0.35]]; return L.flatMap(([m, a, d], i) => [[f * m, a * 0.6, d * k], [f * m + 0.17 + i * 0.13, a * 0.4, d * k * 0.9]]); };
  const small = (f, d) => [[f, 1, d], [f * 1.004, 0.4, d], [f * 2.41, 0.45, d * 0.5], [f * 4.13, 0.2, d * 0.25]];
  const BUZZ = Float32Array.from({ length: 1024 }, (_, i) => { const s = i / 1024 * TAU; return Math.sin(s) + 0.6 * Math.sin(2 * s) + 0.5 * Math.sin(3 * s) + 0.35 * Math.sin(5 * s); });
  /* ---- the sounds. [seconds, on a ring?, how] ---- */
  const SOUND = {
    /* people */
    murmur: [11, 1, (c) => { const o = talk(c, c.buf(), 5, 0.9, 0.35, 0.8); return room(c, filt(c, o, 'lp', 3400), 0.5, 0.35, 0.5); }],
    crowd: [13, 1, (c) => { const o = talk(c, c.buf(), 15, 0.8, 0.25, 1.3); laugh(c, o, 4.2, 0.35); laugh(c, o, 9.6, 0.25); say(c, o, 6.4, { f0: 131, g: 0.5, syl: 4, loud: 1, range: 0.6, rate: 3.4 }); return room(c, filt(c, o, 'lp', 3000), 0.7, 0.55, 0.5); }],
    tavern: [14, 1, (c) => {
      const o = talk(c, c.buf(), 9, 0.8, 0.35, 1.5, { loud: 1 }); laugh(c, o, 2.6, 0.55); laugh(c, o, 3, 0.45); laugh(c, o, 8.9, 0.5); laugh(c, o, 11.4, 0.4, 104);
      for (let k = 0; k < 9; k++) hit(c, o, c.r() * 14, small(c.j(1900, 3100), 0.3), 0.2); for (let k = 0; k < 6; k++) hit(c, o, c.r() * 14, [[c.j(90, 130), 1, 0.12], [260, 0.6, 0.06]], 0.3); return wall(c, room(c, o, 0.6, 0.6), 900);
    }],
    piano: [48 * 0.41, 1, (c) => wall(c, room(c, tune(c, WALTZ, 0), 0.7, 0.5), 820)],
    stride: [32 * 0.52, 1, (c) => wall(c, room(c, tune(c, STRIDE, -1), 0.6, 0.45), 760)],
    red: [15, 1, (c) => { const o = c.buf(); let t = 0.4; for (const [f, up] of [[196, 1], [112, 0], [205, 0], [110, 1], [198, 0]]) { t += say(c, o, t, { f0: f, g: 0.7, syl: c.pick([3, 4, 6]), up, range: 0.55, rate: 3.7, breath: 0.16 }) + c.j(0.5, 1.2); } laugh(c, o, 4.8, 0.42, 192); laugh(c, o, 12.4, 0.36, 210); laugh(c, o, 12.9, 0.3, 118); for (let k = 0; k < 3; k++) hit(c, o, c.j(0, 15), small(2500, 0.4), 0.22); return wall(c, room(c, o, 0.4, 0.4), 700); }],
    cough: [2.4, 0, (c) => { const o = c.buf(); let t = 0.02; for (let k = 0; k < c.pick([2, 3, 3]); k++) { const f = c.j(120, 150); puff(c, o, t, 1100, 0.8, 0.004, 0.07, 0.9); call(c, o, t + 0.02, c.j(0.16, 0.26), [[0, f * 1.3], [1, f * 0.8]], [[0, 640, 1250, 2500], [1, 560, 1150, 2400]], 0.9, (u) => Math.min(1, u / 0.05) * Math.pow(1 - u, 1.4), 0.7); puff(c, o, t + 0.05, 1500, 0.7, 0.02, 0.16, 0.45); t += c.j(0.32, 0.46); } return wall(c, room(c, o, 0.35, 0.4), 1500); }],
    quarrel: [9, 0, (c) => { const o = c.buf(); let t = 0.1, w = 0; while (t < 6.4) { const d = say(c, o, t, { f0: w ? 236 : 152, g: 1, syl: 3 + Math.floor(c.r() * 6), rate: c.j(5, 6.4), range: 0.75, loud: 1, up: c.r() < 0.4 }); t += d * c.j(0.72, 1.02) + 0.04; w = 1 - w; } hit(c, o, t + 0.35, [[72, 0.8, 0.25], [138, 0.7, 0.16], [280, 0.6, 0.09]], 0.55); puff(c, o, t + 0.35, 360, 0.7, 0.002, 0.1, 0.5); return wall(c, room(c, o, 0.5, 0.5), 640); }],   // (it ends with a door, and then nothing)
    laughter: [2.6, 0, (c) => { const o = c.buf(); laugh(c, o, 0.05, 1); return wall(c, room(c, o, 0.4, 0.4), 1300); }],
    snore: [8.4, 0, (c) => { const o = c.buf(); for (const t of [0.1, 4.1]) { const a = c.buf(); puff(c, a, t, 380, 1, 0.9, 0.7, 1); const f = c.j(24, 30); mul(a, (u) => { const p = (u * f * (1 - 0.04 * Math.sin(u * 3))) % 1; return Math.pow(1 - p, 2.2) * 1.4; }); mix(o, [a, 1]); puff(c, o, t + 2, 900, 0.8, 0.5, 0.6, 0.12); } return wall(c, o, 900); }],
    applause: [6, 0, (c) => { const o = c.buf(); for (let k = 0; k < 34; k++) { const hz = c.j(3.4, 5.2), f = c.j(900, 1700), a = c.j(0, 0.7), z = c.j(3.4, 5.4); for (let t = a; t < z; t += c.j(0.9, 1.1) / hz) puff(c, o, t, f, 1.3, 0.0006, 0.02, c.j(0.4, 1) * Math.min(1, (z - t) / 1.2)); } return wall(c, room(c, o, 0.9, 0.6), 1100); }],
    /* beasts */
    dog: [3.4, 0, (c) => { const o = c.buf(), f = c.j(210, 300); let t = 0.02; for (let k = 0, n = c.pick([2, 3, 4]); k < n; k++) { bark(c, o, t, f * c.j(0.94, 1.08), c.j(0.75, 1), c.j(0.17, 0.24)); t += c.j(0.34, 0.62); } return room(c, o, 0.55, 0.4, 0.5); }],
    dogsmall: [2.8, 0, (c) => { const o = c.buf(), f = c.j(520, 700); let t = 0.02; for (let k = 0, n = c.pick([3, 4, 5]); k < n; k++) { bark(c, o, t, f * c.j(0.94, 1.1), c.j(0.6, 1), c.j(0.09, 0.13)); t += c.j(0.2, 0.42); } return room(c, o, 0.45, 0.35, 0.5); }],
    cat: [1.5, 0, (c) => { const o = c.buf(), f = c.j(430, 560), d = c.j(0.6, 1.05), up = c.r() < 0.4; call(c, o, 0.02, d, [[0, f * 0.9], [0.3, f * 1.35], [1, f * (up ? 1.5 : 0.8)]], [[0, 380, 2300, 3300], [0.35, 950, 1700, 3000], [1, 480, 950, 2700]], 0.8, arch(0.16, 0.4), 0.06, 0.55); return room(c, o, 0.35, 0.3); }],
    hen: [2.4, 0, (c) => { const o = c.buf(); let t = 0.02; for (let k = 0, n = c.pick([4, 5, 6]); k < n; k++) { const last = k === n - 1, f = c.j(400, 480); call(c, o, t, last ? 0.34 : 0.08, last ? [[0, f], [0.4, f * 1.9], [1, f * 1.4]] : [[0, f * 1.2], [1, f * 0.8]], [[0, 800, 1500, 3000], [1, 900, 1700, 3200]], last ? 0.7 : 0.6, arch(0.1, 0.5), 0.16, 0.4); t += c.j(0.17, 0.34); } return o; }],
    horse: [2, 0, (c) => { const o = c.buf(); puff(c, o, 0.02, 700, 0.8, 0.06, 0.9, 1, 420); mul(o, (t) => 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(TAU * (26 * t - 4 * t * t)), 2)); hit(c, o, 1.35, [[95, 1, 0.12], [210, 0.6, 0.07]], 0.5); return room(c, o, 0.3, 0.35); }],
    gull: [4.6, 0, (c) => { const o = c.buf(); let t = 0.05; const f = c.j(820, 1000), long = c.r() < 0.5; for (let k = 0, n = long ? 7 : 3; k < n && t < 4; k++) { const d = long ? (k < 2 ? 0.52 : 0.27) : c.j(0.35, 0.55), m = f * (1 + (k < 2 ? k * 0.12 : 0.2)) * c.j(0.97, 1.03); call(c, o, t, d, [[0, m * 0.85], [0.18, m * 1.42], [0.5, m * 1.3], [1, m * 0.82]], [[0, 1250, 2500, 3900], [0.3, 1700, 3000, 4300], [1, 1150, 2400, 3700]], c.j(0.6, 0.9), arch(0.08, 0.45), 0.13, 0.42); t += d + c.j(0.05, 0.12); } return room(c, o, 0.8, 0.3, 0.3, 1.6); }],
    cuckoo: [6.2, 0, (c) => { const o = c.buf(), f = c.j(640, 690); for (let k = 0, t = 0.05; k < 4; k++, t += 1.42) { const n = (a, m, d, g) => call(c, o, t + a, d, [[0, m * 0.985], [0.2, m], [1, m * 0.99]], [[0, m, m * 2, m * 3], [1, m, m * 2, m * 3]], g, arch(0.14, 0.35), 0.025, 0.95); n(0, f, 0.2, 0.9); n(0.33, f * 0.82, 0.32, 1); } return room(c, filt(c, o, 'lp', 1500), 1.3, 0.6, 0.5, 1.7); }],
    pecker: [1.6, 0, (c) => { const o = c.buf(), f = c.j(820, 1200); let t = 0.03, d = 0.058; for (let k = 0; k < 16; k++) { hit(c, o, t, WOOD(f), Math.sin(Math.PI * (k + 1.5) / 18), 0.0005); t += d; d *= 0.975; } return room(c, o, 0.9, 0.55, 0.4, 1.6); }],
    cowbell: [5, 0, (c) => { const o = c.buf(), f = c.j(470, 640); let t = 0.05; while (t < 4) { hit(c, o, t, [[f, 1, 0.42], [f * 1.48, 0.7, 0.3], [f * 2.6, 0.35, 0.16], [f * 3.9, 0.15, 0.08]], c.j(0.25, 0.9), 0.001); t += c.r() < 0.4 ? c.j(0.7, 1.4) : c.j(0.16, 0.42); } return room(c, o, 0.8, 0.3, 0.4, 1.6); }],
    /* water */
    fountain: [9, 1, (c) => { const o = c.buf(), w = sway(c, 0.2, 0.7); for (let k = 0; k < 900; k++) { const f = 500 * Math.pow(6, c.r()); drop(c, o, c.r() * 9, f, 9 / f + 0.006, c.j(0.1, 0.7) * Math.pow(500 / f, 0.4), 0.25); } const h = filt(c, filt(c, pink(c), 'hp', 700), 'lp', 5200); mul(h, (t) => 0.8 + 0.4 * w(t)); return mix(o, [h, 0.55]); }],
    weir: [10, 1, (c) => { const a = filt(c, pink(c), 'lp', 620), b = filt(c, filt(c, pink(c), 'hp', 500), 'lp', 3600), w = sway(c, 0.2, 0.9), v = sway(c, 0.1, 0.4), o = c.buf(); for (let k = 0; k < 420; k++) { const f = c.j(170, 760); drop(c, o, c.r() * 10, f, 0.05, c.j(0.1, 0.4), 0.3); } mul(a, (t) => 0.8 + 0.4 * v(t)); mul(b, (t) => 0.75 + 0.5 * w(t)); return mix(o, [a, 1.5], [b, 0.65]); }],
    gutter: [11, 1, (c) => { const o = c.buf(); for (const [n, f, g] of [[9, 880, 1], [6, 1330, 0.7], [4, 620, 0.8]]) for (let k = 0; k < n; k++) { const t = (k + c.j(-0.1, 0.1)) * 11 / n + f * 0.0007; hit(c, o, t, [[f * 2.7, 0.25, 0.012]], g); drop(c, o, t + 0.004, f * c.j(0.96, 1.05), 0.055, g, 0.55); if (c.r() < 0.4) drop(c, o, t + c.j(0.07, 0.13), f * 1.5, 0.03, g * 0.35, 0.4); } mix(o, [filt(c, noise(c), 'bp', 900, 1.5), 0.012]); return room(c, o, 0.9, 0.55, 0.3); }],
    rainroof: [9, 1, (c) => { const o = c.buf(); for (let k = 0; k < 2300; k++) { const f = 320 * Math.pow(5, c.r()), g = Math.pow(c.r(), 3) * 0.9 + 0.08; hit(c, o, c.r() * 9, [[f, 1, 0.022], [f * 2.3, 0.4, 0.012]], g, 0.0005); } const h = filt(c, filt(c, pink(c), 'bp', 900, 0.5), 'lp', 2600), w = sway(c, 0.1, 0.4); mul(h, (t) => 0.7 + 0.6 * w(t)); return filt(c, mix(o, [h, 1.6]), 'lp', 2800); }],
    rainstone: [9, 1, (c) => { const o = c.buf(); for (let k = 0; k < 1500; k++) { const g = Math.pow(c.r(), 3) + 0.06; puff(c, o, c.r() * 9, c.j(1500, 4600), 1.2, 0.0004, 0.012, g * 0.5); if (k % 7 === 0) drop(c, o, c.r() * 9, c.j(700, 2200), 0.018, g * 0.35, 0.5); } const h = filt(c, filt(c, noise(c), 'hp', 1400), 'lp', 4800), w = sway(c, 0.1, 0.4); mul(h, (t) => 0.75 + 0.5 * w(t)); return filt(c, mix(o, [h, 0.13]), 'lp', 5600); }],
    quay: [14, 1, (c) => {
      const o = c.buf(), lap = filt(c, filt(c, pink(c), 'bp', 420, 0.6), 'lp', 1500), w = sway(c, 0.25, 0.6, 3); mul(lap, (t) => 0.12 + 0.9 * Math.pow(w(t), 3));
      for (let k = 0; k < 11; k++) { const t = c.r() * 14, g = c.j(0.35, 1); hit(c, o, t, [[c.j(75, 125), 1, 0.16], [c.j(180, 260), 0.5, 0.09]], g * 0.7, 0.006); puff(c, o, t, 480, 0.8, 0.02, 0.16, g * 0.5, 260); for (let m = 0; m < 4; m++) drop(c, o, t + c.j(0.08, 0.5), c.j(240, 620), 0.06, g * 0.3, 0.6); }
      for (let k = 0; k < 4; k++) creak(c, o, k * 3.5 + c.j(0, 2), c.j(0.6, 1.3), 16, 58, [[310, 1], [720, 0.7], [1450, 0.3]], 0.17); return mix(o, [lap, 0.8]);
    }],
    /* weather and woods */
    leaves: [12, 1, (c) => { const g = sway(c, 0.08, 0.35), f = sway(c, 0.6, 1.8, 6), a = filt(c, filt(c, noise(c), 'hp', 1500), 'lp', 4600), b = filt(c, pink(c), 'bp', 700, 0.5); mul(a, (t) => 0.1 + Math.pow(g(t), 1.6) * (0.55 + 0.45 * f(t))); mul(b, (t) => 0.3 + 0.5 * g(t)); return mix(c.buf(), [a, 0.5], [b, 0.8]); }],
    pines: [13, 1, (c) => { const g = sway(c, 0.08, 0.25), a = pink(c); filt(c, a, 'bp', (t) => 420 + 520 * g(t), 0.75); filt(c, a, 'lp', 2400); mul(a, (t) => 0.25 + 0.95 * g(t)); return a; }],
    mountain: [14, 1, (c) => { const g = sway(c, 0.08, 0.22), h = sway(c, 0.1, 0.4), a = filt(c, pink(c), 'lp', 420), b = filt(c, pink(c), 'bp', (t) => 300 + 330 * g(t), 7), d = filt(c, pink(c), 'bp', (t) => 640 + 420 * h(t), 11); mul(a, (t) => 0.4 + 0.8 * g(t)); mul(b, (t) => Math.pow(g(t), 2)); mul(d, (t) => Math.pow(h(t) * g(t), 1.5)); return mix(c.buf(), [a, 0.5], [b, 1.9], [d, 1.3]); }],
    crickets: [10, 1, (c) => { const o = c.buf(); for (let k = 0; k < 9; k++) { const f = c.j(3700, 4900), n = Math.round(c.j(1.5, 2.9) * 10), g = Math.pow(0.72, k), b = sway(c, 0.1, 0.3, 2), a = c.r(); for (let m = 0; m < n; m++) { const t = (m + a) * 10 / n; if (b(t % 10) < 0.3) continue; for (let q = 0; q < 3; q++) { const i0 = Math.round((t + q * 0.036) * SR); for (let i = 0; i < 560; i++) put(c, o, i0 + i, Math.sin(TAU * f * i / SR) * Math.pow(Math.sin(Math.PI * i / 560), 1.5) * g * (0.6 + q * 0.2)); } } } return o; }],
    harp: [12, 1, (c) => { const o = c.buf(); for (const [m, a] of [[2, 0.7], [3, 1], [4, 0.8], [5, 0.6], [6, 0.7], [7, 0.25], [9, 0.35]]) { const w = Math.round(98 * m * 12) / 12, g = sway(c, 0.08, 0.3, 3), q = sway(c, 1, 3, 3); const tw = 2 * Math.cos(TAU * w / SR); let y = 0, z = -Math.sin(TAU * w / SR); for (let i = 0; i < c.n; i++) { const t = i / SR, h = g(t); o[i] += y * h * h * (0.8 + 0.2 * q(t)) * a * 0.3; const n2 = tw * y - z; z = y; y = n2; } } return mix(o, [filt(c, pink(c), 'bp', 500, 0.7), 0.12]); }],
    /* bells and small brass. `bell:<hz>` is any size */
    bell: [9.5, 0, (c, hz) => { const o = c.buf(), f = +hz || 220; hit(c, o, 0.004, cast(f), 0.4, 0.0025); puff(c, o, 0.002, Math.min(3200, f * 7), 0.8, 0.001, 0.03, 0.22); filt(c, o, 'lp', Math.min(6000, 1500 + f * 9)); return room(c, o, 1.4, 0.3, 0.5, 1.7); }],
    shopbell: [1.9, 0, (c) => { const o = c.buf(), f = c.j(1750, 2350); let t = 0.02, g = 0.8; for (let k = 0; k < 5; k++) { hit(c, o, t, small(f * (k & 1 ? 1.003 : 1), 0.75), g); t += c.j(0.075, 0.13) * (1 + k * 0.15); g *= 0.62; } hit(c, o, 0.85, WOOD(230), 0.4); return room(c, filt(c, o, 'lp', 6500), 0.35, 0.3); }],
    till: [1.7, 0, (c) => { const o = c.buf(); for (const t of [0.02, 0.11, 0.17]) { hit(c, o, t, WOOD(c.j(420, 700)), 0.5); puff(c, o, t, 2400, 1, 0.0005, 0.02, 0.3); } hit(c, o, 0.27, small(2240, 0.95), 0.6); puff(c, o, 0.33, 700, 0.8, 0.08, 0.2, 0.22, 1100); hit(c, o, 0.6, [[150, 1, 0.09], [420, 0.5, 0.05]], 0.7); for (let k = 0; k < 5; k++) hit(c, o, 0.72 + k * c.j(0.04, 0.07), small(c.j(3600, 5400), 0.09), 0.14); return room(c, o, 0.3, 0.3); }],
    door: [1.9, 0, (c) => { const o = c.buf(); hit(c, o, 0.02, WOOD(900), 0.35); creak(c, o, 0.1, c.j(0.5, 0.8), 22, 70, [[520, 1], [1180, 0.6], [2100, 0.25]], 0.13); hit(c, o, 1.12, [[104, 0.6, 0.15], [196, 0.8, 0.1], [430, 0.6, 0.05]], 0.6, 0.002); puff(c, o, 1.12, 320, 0.7, 0.002, 0.06, 0.6); hit(c, o, 1.17, WOOD(1150), 0.22); return room(c, o, 0.45, 0.35); }],
    shutter: [2.2, 0, (c) => { const o = c.buf(); let t = 0.02, d = 0.05; while (t < 1.3) { hit(c, o, t, [[c.j(380, 520), 1, 0.03], [c.j(1100, 1500), 0.6, 0.02]], c.j(0.25, 0.55)); puff(c, o, t, 1800, 0.8, 0.001, 0.02, 0.2); t += d * c.j(0.8, 1.2); d *= 1.02; } hit(c, o, t + 0.06, [[105, 1.2, 0.16], [260, 0.7, 0.08]], 1); return room(c, o, 0.5, 0.35); }],
    tramding: [2.4, 0, (c) => { const o = c.buf(); for (const [t, g] of [[0.02, 1], [0.27, 0.8]]) { hit(c, o, t, small(930, 1.5), 0.5 * g); hit(c, o, t, [[930 * 1.52, 0.3, 0.6]], 0.5 * g); puff(c, o, t, 2600, 1, 0.0006, 0.015, 0.2); } return room(c, filt(c, o, 'lp', 5200), 0.6, 0.3); }],
    chimes: [6, 0, (c) => { const o = c.buf(), s = [784, 880, 1047, 1175, 1319]; let t = 0.02; while (t < 3.4) { hit(c, o, t, [[c.pick(s), 1, 1.9], [c.pick(s) * 2.76, 0.22, 0.6]], c.j(0.2, 0.6)); t += c.r() < 0.5 ? c.j(0.07, 0.2) : c.j(0.3, 0.8); } return o; }],
    /* work */
    anvil: [6.4, 0, (c) => { const o = c.buf(), f = c.j(1650, 1950), ring = (t, g) => { hit(c, o, t, [[f, 1, 0.55], [f * 1.51, 0.6, 0.42], [f * 2.27, 0.4, 0.25], [f * 2.9, 0.2, 0.14]], g * 0.5, 0.0005); hit(c, o, t, [[170, 1, 0.06]], g * 0.6); puff(c, o, t, 1500, 0.7, 0.0005, 0.02, g * 0.35); }; let t = 0.03; for (let k = 0; k < 6; k++) { ring(t, c.j(0.8, 1)); if (c.r() < 0.55) { ring(t + 0.3, 0.26); ring(t + 0.42, 0.16); } t += c.j(0.8, 0.96); } return room(c, filt(c, o, 'lp', 4600), 0.5, 0.35); }],
    saw: [5, 0, (c) => { const o = c.buf(); let t = 0.03; for (let k = 0; k < 6; k++) { const d = c.j(0.28, 0.36); puff(c, o, t, 900, 1.1, 0.1, d * 0.8, 0.9, 1700); puff(c, o, t + 0.4, 1300, 1.1, 0.1, d * 0.6, 0.5, 800); t += c.j(0.72, 0.82); } mul(o, (u) => 0.55 + 0.45 * Math.sin(TAU * 74 * u) ** 2); hit(c, o, t + 0.1, WOOD(410), 0.8); hit(c, o, t + 0.2, WOOD(520), 0.35); return room(c, filt(c, o, 'lp', 3600), 0.4, 0.3); }],
    mallet: [5.4, 0, (c) => { const o = c.buf(), f = c.j(230, 310); let t = 0.03; for (let k = 0; k < 13; k++) { if (k === 6) t += 0.6; hit(c, o, t, [[f * (1 + (k % 6) * 0.03), 1, 0.11], [f * 2.3, 0.6, 0.06], [f * 4.4, 0.25, 0.03]], c.j(0.6, 1)); puff(c, o, t, 1100, 0.8, 0.0005, 0.015, 0.3); t += c.j(0.31, 0.37); } return room(c, o, 0.45, 0.35); }],
    press: [8, 1, (c) => { const o = c.buf(); for (let k = 0; k < 8; k++) { const t = k + c.j(-0.01, 0.01); hit(c, o, t, [[92, 1, 0.14], [230, 0.6, 0.08]], 0.9); puff(c, o, t + 0.16, 1500, 0.8, 0.1, 0.12, 0.25, 700); hit(c, o, t + 0.48, [[330, 0.8, 0.05], [760, 0.5, 0.04], [1500, 0.2, 0.03]], 0.6); hit(c, o, t + 0.56, WOOD(520), 0.35); puff(c, o, t + 0.72, 2300, 0.9, 0.06, 0.06, 0.16); } return wall(c, room(c, o, 0.35, 0.4), 1300); }],
    ticks: [10, 1, (c) => { const o = c.buf(); for (const [n, f, g] of [[20, 1500, 0.9], [25, 2300, 0.5], [41, 2900, 0.35], [10, 760, 1], [49, 3500, 0.2], [17, 1150, 0.5]]) { const a = c.r(); for (let k = 0; k < n; k++) hit(c, o, (k + a) * 10 / n, WOOD(f * (k & 1 ? 0.86 : 1)), g * (k & 1 ? 0.7 : 1), 0.0003); } return wall(c, room(c, o, 0.3, 0.4), 2300); }],
    furnace: [9, 1, (c) => { const a = filt(c, pink(c), 'lp', 230), b = filt(c, pink(c), 'bp', 520, 0.7), f = sway(c, 3, 9, 7), g = sway(c, 0.1, 0.3); mul(a, (t) => 0.6 + 0.5 * f(t)); mul(b, (t) => 0.3 + 0.5 * f(t) * g(t)); return mix(c.buf(), [a, 1], [b, 1]); }],
    fire: [9, 1, (c) => { const o = c.buf(); for (let k = 0; k < 150; k++) { const g = Math.pow(c.r(), 5) + 0.04, t = c.r() * 9; hit(c, o, t, [[c.j(700, 2600), 1, 0.012], [c.j(300, 700), 0.6, 0.02]], g, 0.0003); if (g > 0.4) for (let m = 0; m < 4; m++) hit(c, o, t + c.j(0.01, 0.12), [[c.j(1200, 3600), 1, 0.008]], g * c.j(0.1, 0.4), 0.0003); } const a = filt(c, pink(c), 'lp', 330), f = sway(c, 2, 8, 7); mul(a, (t) => 0.4 + 0.6 * f(t)); return mix(o, [a, 0.2], [filt(c, noise(c), 'bp', 2600, 0.6), 0.02]); }],
    windmill: [11, 1, (c) => { const o = c.buf(), per = 11 / 16; for (let k = 0; k < 16; k++) { puff(c, o, k * per + c.j(-0.02, 0.02), 260, 0.7, 0.28, 0.3, 0.8 + (k % 4 === 1 ? 0.3 : 0), 430); if (k % 4 === 2) creak(c, o, k * per, 0.5, 14, 34, [[240, 1], [560, 0.6], [1100, 0.25]], 0.2); if (k % 2 === 0) hit(c, o, k * per + 0.3, WOOD(170), 0.3); } return mix(filt(c, o, 'lp', 2600), [filt(c, pink(c), 'lp', 300), 0.18]); }],
    bees: [9, 1, (c) => { const o = c.buf(); for (let k = 0; k < 11; k++) { const f = c.j(185, 265), w = sway(c, 0.3, 1.2, 3), g = sway(c, 0.12, 0.6, 3); let p = c.r(), f2 = 0; for (let i = 0; i < c.n; i++) f2 += f * (0.93 + 0.14 * w(i / SR)); const fix = Math.round(f2 / SR) / (f2 / SR); for (let i = 0; i < c.n; i++) { const t = i / SR; p += f * (0.93 + 0.14 * w(t)) * fix / SR; const q = g(t); o[i] += BUZZ[(p * 1024 | 0) & 1023] * q * q * 0.2; } } return filt(c, o, 'lp', 1900); }],
    /* wheels and wires */
    cable: [8, 1, (c) => { const o = c.buf(), w = sway(c, 0.2, 0.6); for (const [f, a] of [[50, 0.4], [100, 1], [150, 0.4], [200, 0.6], [300, 0.35], [412.5, 0.2]]) for (let i = 0; i < c.n; i++) o[i] += Math.sin(TAU * f * i / SR + a * 9) * a * 0.3 * (0.8 + 0.3 * w(i / SR)); const h = filt(c, pink(c), 'bp', 640, 1.4); for (let k = 0; k < 13; k++) hit(c, o, k * 8 / 13, [[190, 1, 0.07], [430, 0.5, 0.04]], k % 2 ? 0.3 : 0.45, 0.002); return mix(o, [h, 0.7]); }],
    tram: [8, 1, (c) => { const o = c.buf(), a = filt(c, pink(c), 'lp', 210), b = filt(c, pink(c), 'bp', 760, 0.9), w = sway(c, 0.5, 1.6, 5); mul(a, (t) => 0.75 + 0.4 * w(t)); mul(b, (t) => 0.4 + 0.5 * w(t)); for (let k = 0; k < 4; k++) for (const [d, g] of [[0, 1], [0.21, 0.75]]) { hit(c, o, k * 2 + d, [[110, 1, 0.09], [265, 0.7, 0.06], [840, 0.25, 0.03]], g * 0.75, 0.001); } for (let i = 0; i < c.n; i++) { const t = i / SR; o[i] += (Math.sin(TAU * 175 * t) + 0.5 * Math.sin(TAU * 350 * t)) * 0.035; } return mix(o, [a, 0.75], [b, 0.8]); }],
    bridge: [7, 1, (c) => { const o = c.buf(), x = pink(c), w = sway(c, 0.8, 2.4, 6); for (const [f, q, g] of [[64, 5, 1.6], [97, 7, 1.3], [151, 8, 0.9], [236, 9, 0.5], [410, 8, 0.25]]) mix(o, [filt(c, x.slice(), 'bp', f, q), g]); mul(o, (t) => 0.7 + 0.5 * w(t)); for (let k = 0; k < 10; k++) hit(c, o, k * 0.7 + (k & 1) * 0.12, [[82, 1, 0.3], [205, 0.4, 0.14]], 0.5, 0.003); return o; }],
    squeal: [2.8, 0, (c) => { const o = c.buf(), g = sway(c, 2, 5, 4); for (const [f, a] of [[1480, 1], [2210, 0.55], [2960, 0.25]]) { const x = filt(c, noise(c), 'bp', (t) => f * (1 + 0.035 * Math.sin(t * 2.2)), 60); mix(o, [x, a * 4]); } mul(o, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / 2.75)), 1.2) * (0.4 + 0.7 * g(t))); mix(o, [mul(filt(c, pink(c), 'bp', 900, 0.8), (t) => Math.sin(Math.PI * Math.min(1, t / 2.75))), 0.35]); return room(c, o, 0.5, 0.3); }],
  };
  /* ---- every sound leaves at the same loudness (broadcast weighting), so the mixer's numbers mean something ---- */
  function kweigh(x) {
    const f1 = 1681.97, A = Math.pow(10, 3.99984 / 40), w1 = TAU * f1 / SR, c1 = Math.cos(w1), s1 = Math.sqrt(A) * Math.sin(w1) / 0.7071752, w2 = TAU * 38.1355 / SR, c2 = Math.cos(w2), a2 = Math.sin(w2) / 1.0006541;
    const K = [[A * ((A + 1) + (A - 1) * c1 + s1), -2 * A * ((A - 1) + (A + 1) * c1), A * ((A + 1) + (A - 1) * c1 - s1), (A + 1) - (A - 1) * c1 + s1, 2 * ((A - 1) - (A + 1) * c1), (A + 1) - (A - 1) * c1 - s1], [(1 + c2) / 2, -(1 + c2), (1 + c2) / 2, 1 + a2, -2 * c2, 1 - a2]]; let y = Float64Array.from(x);
    for (const [b0, b1, b2, a0, q1, q2] of K) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = y[i], r = (b0 * v + b1 * x1 + b2 * x2 - q1 * y1 - q2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = r; y[i] = r; } }
    return y;
  }
  /** mean loudness, and the loudest 0.4 s, in LUFS (one ear). */
  function loud(x) { const y = kweigh(x), h = Math.round(SR * 0.1), z = []; let all = 0; for (let i = 0; i < y.length; i += h) { let s = 0; for (let k = i; k < Math.min(y.length, i + h); k++) s += y[k] * y[k]; z.push(s / h); all += s; } let top = 0; for (let i = 0; i < z.length; i++) top = Math.max(top, (z[i] + (z[i + 1] || 0) + (z[i + 2] || 0) + (z[i + 3] || 0)) / 4); const L = (v) => -0.691 + 10 * Math.log10(v + 1e-12); return { mean: L(all / y.length), top: L(top) }; }
  /** name[:how] -> { data, loop, sr }. Loops come out at -23 LUFS, single sounds with their loudest moment at -18; no peak passes 0.89. */
  function render(full, seed = 1) {
    const [name, how] = String(full).split(':'), s = SOUND[name]; if (!s) return null; let h = seed * 7919; for (const ch of full) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const c = ctxOf(s[0], !!s[1], h), x = s[2](c, how); let m = 0; for (let i = 0; i < x.length; i++) m += x[i]; m /= x.length; for (let i = 0; i < x.length; i++) x[i] -= m;
    if (!s[1]) for (let i = 0, e = Math.min(1500, x.length); i < e; i++) x[x.length - 1 - i] *= i / e;
    const l = loud(x); let g = Math.pow(10, (s[1] ? -23 - l.mean : -18 - l.top) / 20), p = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]) * g; if (a > p) p = a; }
    // (a peak that would pass the top is rounded off, not cut: a tap of rain is allowed its edge)
    if (p > 0.89) { const k = 0.62; for (let i = 0; i < x.length; i++) { const v = x[i] * g, a = Math.abs(v); x[i] = a <= k ? v : Math.sign(v) * (k + 0.27 * Math.tanh((a - k) / 0.27)); } } else for (let i = 0; i < x.length; i++) x[i] *= g;
    return { data: x, loop: !!s[1], sr: SR };
  }
  self.gardenCitySounds = { SR, names: Object.keys(SOUND), loops: Object.keys(SOUND).filter((k) => SOUND[k][1]), render, loud };
  self.onmessage = (e) => { const d = e.data; let r = null; try { r = render(d.name, d.seed); } catch (x) { console.error('[sound]', d.name, x); } if (r) self.postMessage({ id: d.id, sr: r.sr, loop: r.loop, data: r.data }, [r.data.buffer]); else self.postMessage({ id: d.id }); };
}
