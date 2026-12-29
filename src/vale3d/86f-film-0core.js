/* ============================================================
   THE PICTURE HOUSE'S PROJECTOR: a 30 minute film played live by the garden's own actors (docs/dev/GARDEN_CINEMA.md).
     V.film.reel(n, { title, scenes: [...] })     a reel, 180 s; every row in it is [seconds from the start of its scene, ...]
     V.film.show(t, dt, w)                        paints the frame at film second t (0..1800) into V.film.tex, a picture 2.39 wide to 1 high
     V.film.still(t, w) / .sheet(n, every, cols, w)    pictures of it, as data addresses, for whoever is working on it
   A frame depends on t alone. People carry springs, so after a cut or a jump they are played in from two seconds before; everything else is worked out.
   It has a scene, a camera and lights of its own, and gives the garden's back when the frame is done. Sounds are read from V.film.cues(n) by src/app/94-garden-zz-film-1sound.js.
   ============================================================ */
const FILM = V.film = { LEN: 1800, REEL: 180, WIDE: 2.39, reels: {}, sets: {}, people: {}, props: {}, lights: {}, tex: null, on: false, t: -1 };
{
const PI = Math.PI, RAD = PI / 180, mats = V.mats, col = (c) => new THREE.Color(c), ease = (u, k) => (k === 'lin' ? u : k === 'out' ? 1 - (1 - u) * (1 - u) * (1 - u) : k === 'in' ? u * u * u : u * u * (3 - 2 * u));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), hsh = (a, b) => hash2(Math.floor(a), b || 0);

/* ---------- timed values ---------- */
/** The value at t of rows [[t, value, secs to get there (0: at once), how], ...]: numbers, or lists of them. Before the first row it is the first row's. */
const key = FILM.key = (rows, t) => { let v = rows[0][1]; for (let i = 0; i < rows.length; i++) { const r = rows[i]; if (r[0] > t) break; const d = r[2] || 0, u = d && i ? clamp((t - r[0]) / d, 0, 1) : 1; if (u >= 1) v = r[1]; else { const from = i ? key(rows.slice(0, i), r[0]) : v, e = ease(u, r[3]); v = Array.isArray(from) ? from.map((x, j) => lerp(x, r[1][j], e)) : lerp(from, r[1], e); } } return v; };
const last = (rows, t) => { let r = null; for (const q of rows) { if (q[0] > t) break; r = q; } return r; };

/* ---------- reels ---------- */
FILM.reel = (n, spec) => { spec.n = n; spec.ok = 0; FILM.reels[n] = spec; if (FILM.on && FILM.now && FILM.now.R.n === n) FILM.again = 1; return spec; };
FILM.missing = (n) => ({ n, lost: 1, title: '', scenes: [{ at: 0, set: 'booth', cast: {}, cam: [[0, { p: [0, 1.5, 5.2], l: [0, 1.28, 0], fov: 30, to: { p: [.25, 1.45, 4.7] } }]], light: 'lamplit', cards: [], music: [[1, 'goose', { mood: 'soft', tempo: 72 }]], run: (F, t) => FILM.lost && FILM.lost(F, t, n) }] });
function reelOf(n) {
  let R = FILM.reels[n]; if (!R) R = FILM.reels['x' + n] || (FILM.reels['x' + n] = FILM.missing(n)); if (R.ok) return R;
  R.scenes.sort((a, b) => a.at - b.at); R.scenes.forEach((s, i) => {
    s.R = R; s.i = i; s.to = R.scenes[i + 1] ? R.scenes[i + 1].at : FILM.REEL; s.len = s.to - s.at; s.T = {}; for (const id in s.cast || {}) s.T[id] = track(id, s.cast[id]);
    s.key = typeof s.set === 'string' ? s.set + JSON.stringify(s.with || 0) : 'own' + n + '.' + i; s.shots = (s.cam || []).slice().sort((a, b) => a[0] - b[0]).map(([t, o], j, L) => Object.assign({ t, end: L[j + 1] ? L[j + 1][0] : s.len }, o));
    s.lines = (s.say || []).slice().sort((a, b) => a[0] - b[0]).map(([t, who, words, o], j, L) => { const d = (o && o.d) || clamp(1.05 + words.length * .056, 1.5, 6); return Object.assign({ t, who, words, d: L[j + 1] ? Math.min(d, Math.max(.6, L[j + 1][0] - t - .06)) : d }, o, { d: L[j + 1] ? Math.min(d, Math.max(.6, L[j + 1][0] - t - .06)) : d }); });
    s.lit = lightRows(s.light || 'dusk');
  }); R.ok = 1; return R;
}
const sceneAt = (R, rt) => { let s = R.scenes[0]; for (const q of R.scenes) if (q.at <= rt + 1e-4) s = q; return s; };
/** Where film second t is: { R, s, rt, st }. */
FILM.where = (t) => { t = clamp(t, 0, FILM.LEN - .001); const n = Math.floor(t / FILM.REEL) + 1, R = reelOf(n), rt = t - (n - 1) * FILM.REEL, s = sceneAt(R, rt); return { n, R, rt, s, st: rt - s.at }; };
/** The words at film second t: { who, name, words, soft (the moon speaks in italics) } or null. */
FILM.sub = (t) => { const w = FILM.where(t); for (const l of w.s.lines) if (w.st >= l.t && w.st < l.t + l.d) { const P = FILM.people[l.who] || {}; return { who: l.who, name: P.name || '', words: l.words, soft: !!P.soft || !l.who, key: w.n + '.' + w.s.i + '.' + l.t }; } return null; };
/** What the audience of Screen One does at film second t: { how: 'laugh' | 'gasp' | 'sob' | 'clap' | 'lean', age, n } or null (a scene's house: [[t, how, secs]]). */
FILM.house = (t) => { const w = FILM.where(t); for (const q of w.s.house || []) if (w.st >= q[0] && w.st < q[0] + (q[2] || 2.4)) return { how: q[1], age: w.st - q[0], n: w.s.i * 40 + q[0] }; return null; };
/** Everything that sounds in reel n, in film seconds: [{ t, k: 'say' | 'sfx' | 'music', ... }]. */
FILM.cues = (n) => { const R = reelOf(n), out = [], b = (n - 1) * FILM.REEL; for (const s of R.scenes) { const o = b + s.at, e = b + s.to; for (const l of s.lines) out.push({ t: o + l.t, k: 'say', d: l.d, who: l.who, words: l.words, voice: (FILM.people[l.who] || {}).voice, v: l.v }); for (const q of s.sfx || []) out.push(Object.assign({ t: o + q[0], k: 'sfx', name: q[1], end: e }, q[2])); for (const q of s.music || []) out.push(Object.assign({ t: o + q[0], k: 'music', theme: q[1] }, q[2])); } return out.sort((a, c) => a.t - c.t); };

/* ---------- what somebody does, as rows: [t, verb, ...] ---------- */
/* at x z facing | to x z {v, by, face, via} | sit x z seat-height facing | stand x z facing | face who | pose id | do id secs | mood id secs | look who | hold side prop | up y secs | on | off | big k | any other verb: kept for the one it is about (the moon, the goose, a helper) */
function track(id, rows) {
  const T = { id, moves: [], yaws: [], poses: [], does: [], moods: [], looks: [], R: [], L: [], ups: [[0, 0]], seen: [], big: [[0, 1]], more: {} }; let x = 0, z = 0, dist = 0; rows = rows.slice().sort((a, b) => a[0] - b[0]);
  for (const r of rows) {
    const [t, w, a, b, c] = r;
    if (w === 'at') { x = a; z = b; T.moves.push({ t0: t, t1: t, P: [[x, z]], len: 0, v: 0, dist }); if (c != null) T.yaws.push([t, c]); }
    else if (w === 'to') { const o = c || {}, P = [[x, z]].concat(o.via || [], [[a, b]]), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1], ramp = Math.min(.35, len / 3), D = o.by != null ? Math.max(.1, o.by - t) : len / (o.v || 1.15) + ramp; T.moves.push({ t0: t, t1: t + D, P, S, len, v: len / Math.max(.05, D - Math.min(.35, D / 3)), ramp: Math.min(.35, D / 3), dist, face: o.back, id: o.glide }); dist += len; x = a; z = b; const l = P[P.length - 1], k = P[P.length - 2]; if (o.back == null) T.yaws.push([t + D - .02, o.face != null ? o.face : Math.atan2(l[0] - k[0], l[1] - k[1])]); else T.yaws.push([t, o.back]); }
    else if (w === 'sit') { /* x, z, how high the seat is, facing, a sitting pose other than 'sit' */ x = a; z = b; const M = FILM.people[id] || {}; T.moves.push({ t0: t, t1: t, P: [[x, z]], len: 0, v: 0, dist }); if (r[5] != null) T.yaws.push([t, r[5]]); T.poses.push([t, r[6] || 'sit']); T.ups.push([t, c - .295 * (M.tall || 1), 0]); }
    else if (w === 'stand') { T.poses.push([t, 'idle']); T.ups.push([t, 0, .3]); if (a != null) { x = a; z = b; T.moves.push({ t0: t, t1: t, P: [[x, z]], len: 0, v: 0, dist }); } if (c != null) T.yaws.push([t, c]); }
    else if (w === 'face') T.yaws.push([t, a]); else if (w === 'pose') T.poses.push([t, a || 'idle']); else if (w === 'do') T.does.push([t, a, b]); else if (w === 'mood') T.moods.push([t, a, b]); else if (w === 'look') T.looks.push([t, a, b]); else if (w === 'hold') T[a].push([t, b]); else if (w === 'up') T.ups.push([t, a, b || 0, c]); else if (w === 'on' || w === 'off') T.seen.push([t, w === 'on']); else if (w === 'big') T.big.push([t, a, b || 0]); else (T.more[w] || (T.more[w] = [])).push([t].concat(r.slice(2)));
  }
  T.yaws.sort((p, q) => p[0] - q[0]); T.dist = dist; return T;
}
const _P = { x: 0, z: 0, v: 0, dir: null, dist: 0 };
/** Where the track has them at t: { x, z, v (speed), dir (the way they go, or null), dist (the way they have come) }. */
function along(T, t) {
  let m = null; for (const q of T.moves) { if (q.t0 > t) break; m = q; } const o = Object.assign({}, _P); if (!m) { if (T.moves[0]) { o.x = T.moves[0].P[0][0]; o.z = T.moves[0].P[0][1]; } return o; }
  const D = m.t1 - m.t0, P = m.P; if (!m.len || t >= m.t1) { const e = P[P.length - 1]; o.x = e[0]; o.z = e[1]; o.dist = m.dist + m.len; return o; }
  const r = m.ramp, u = t - m.t0, V0 = m.v, s = u < r ? V0 * u * u / (2 * r) : u > D - r ? m.len - V0 * (D - u) * (D - u) / (2 * r) : V0 * (u - r / 2); o.v = u < r ? V0 * u / r : u > D - r ? V0 * (D - u) / r : V0; let i = 1; while (i < P.length - 1 && m.S[i] < s) i++; const l = m.S[i] - m.S[i - 1] || 1, k = clamp((s - m.S[i - 1]) / l, 0, 1), a = P[i - 1], b = P[i]; o.x = lerp(a[0], b[0], k); o.z = lerp(a[1], b[1], k); o.dir = m.face == null ? Math.atan2(b[0] - a[0], b[1] - a[1]) : null; o.dist = m.dist + s; if (m.id) o.v = 0; return o;
}
const LOW = { sit: .72, chair: .72, chairread: .72, chairdrink: .72, siteat: .72, sittalk: .72, tellsit: .72, vnsit: .74, vnseatlaugh: .74, vnseatgasp: .74, ground: .5, kneel: .7, kneeleat: .7, lie: .2, nap: .25, abed: .35, crouch: .7, hide: .6, slump: .6, fallen: .2 };
/** Where the head of somebody is at t (nobody has to have been drawn for it). */
function headAt(s, id, t) {
  const T = s.T[id], M = FILM.people[id] || {}; if (!T) return [0, 1, 0]; if (M.head) return M.head(T, t); const p = along(T, t), k = key(T.big, t) * (M.tall || 1), q = last(T.poses, t), fl = stage.set && stage.set.floor ? stage.set.floor(p.x, p.z) : 0; return [p.x, fl + key(T.ups, t) + (M.eye || 1.1) * k * (LOW[q && q[1]] || 1), p.z];
}
FILM.headAt = (id, t) => headAt(FILM.now.s, id, t);
/** A place somebody can look at or a camera can stand on: a name, [x, y, z], [name, dx, dy, dz] or 'lens'. */
function spot(s, q, t) { if (q == null) return null; if (q === 'lens') { const c = stage.cam.position; return [c.x, c.y, c.z]; } if (typeof q === 'string') return s.T[q] ? headAt(s, q, t) : stage.set && stage.set.marks && stage.set.marks[q] || [0, 1, 0]; if (typeof q[0] === 'string') { const h = spot(s, q[0], t); return [h[0] + (q[1] || 0), h[1] + (q[2] || 0), h[2] + (q[3] || 0)]; } return q; }
function yawAt(s, T, t, p) { p = p || along(T, t); if (p.dir != null) return p.dir; const r = last(T.yaws, t) || T.yaws[0]; if (!r) return 0; if (typeof r[1] === 'number') return r[1]; const h = spot(s, r[1], t); return Math.atan2(h[0] - p.x, h[2] - p.z); }

/* ---------- light ---------- */
const LC = ['sunC', 'hemiS', 'hemiG', 'top', 'mid', 'low', 'glowC', 'cloudC', 'fogC', 'lampC', 'lo', 'hi'], LN = ['sunK', 'hemiK', 'night', 'glowK', 'stars', 'cloud', 'fogN', 'fogF', 'lamp', 'folk', 'expo', 'sat', 'con', 'vig', 'bloom', 'grain', 'keyK'];
const plain = (o) => { const q = Object.assign({}, FILM.lights.base, typeof o === 'string' ? FILM.lights[o] : o.like ? Object.assign({}, FILM.lights[o.like], o) : o), v = {}; for (const n of LC) { const c = col(q[n]); v[n] = [c.r, c.g, c.b]; } for (const n of LN) v[n] = [q[n]]; v.sun = q.sun; return v; };
const lightRows = (L) => (Array.isArray(L) ? L : [[0, L]]).map(r => [r[0], plain(r[1]), r[2] || 0, r[3]]);
const _L = {}; function lightAt(rows, t) { for (const n of LC.concat(LN, 'sun')) _L[n] = key(rows.map(r => [r[0], r[1][n], r[2], r[3]]), t); return _L; }

/* ---------- the stage: its scene, lights and pictures ---------- */
const stage = { scene: null, set: null, cam: null, sets: new Map(), cast: new Map(), job: null, w: 0 }; FILM.stage = stage;
const FV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quad = (fs, u) => { const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FV, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; s.add(m); s.material = m.material; s.u = u; return s; };
const BLUR = 'varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * .316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * .07; gl_FragColor = vec4(c, 1.); }';
const BRIGHT = 'varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1. : 1., i < 2 ? -1. : 1.); vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(6.)); float m = max(c.r, max(c.g, c.b)); s += c * smoothstep(.55, 1.5, m) / (1. + .25 * m); } gl_FragColor = vec4(s * .25, 1.); }';
/* what is not where the lens is set goes soft: a spiral of taps, each let in only as far as its own softness reaches */
const SOFT = `varying vec2 vUv; uniform sampler2D t, tD; uniform vec2 px; uniform vec4 nf; uniform float uR;
  float lin(float d){ float z = d * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
  float coc(vec2 uv){ float z = lin(texture2D(tD, uv).r); return clamp(abs(z - nf.z) / z * nf.w, 0., 1.); }
  void main(){ float c0 = coc(vUv), z0 = lin(texture2D(tD, vUv).r); vec3 s = texture2D(t, vUv).rgb; float w = 1.; for (int i = 0; i < 26; i++) { float r = sqrt((float(i) + .5) / 26.), a = float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * r * uR * px, q = vUv + o; float c = coc(q), z = lin(texture2D(tD, q).r), k = z > z0 - .05 * z0 ? min(c, c0) : c; k = smoothstep(r - .25, r + .1, k); s += min(texture2D(t, q).rgb, vec3(4.)) * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`;
const PRINT = `varying vec2 vUv; uniform sampler2D t, tD, g1, g2, tCard; uniform vec2 px; uniform vec3 uLo, uHi, uFadeC; uniform vec4 uG, uIris, nf; uniform float uExpo, uBloom, uGrain, uT, uFade, uCard, uPaper;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23)) + uT * 7.13) * 43758.55); } float hs(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.55); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
  float lin(float d){ float z = d * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
  vec3 film(vec3 x){ x = max(vec3(0.), x); return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  void main(){ vec3 c = texture2D(t, vUv).rgb; if (uPaper > .01) { /* cut paper: few tones of blue and cream, each sheet with an edge and a shadow */
      vec2 w = vec2(vn(vUv * 60.), vn(vUv * 60. + 9.)) * px * 3.; float z = lin(texture2D(tD, vUv).r), e = 0., sh = 0.; vec3 a = vec3(0.); for (int i = 0; i < 8; i++) { float k = float(i) * .785; vec2 q = vec2(cos(k), sin(k)) * px; float zz = lin(texture2D(tD, vUv + q * 1.6 + w).r); e = max(e, smoothstep(.03, .12, abs(zz - z) / z)); a += texture2D(t, vUv + q * 3. + w).rgb; } for (int i = 1; i < 5; i++) { float zz = lin(texture2D(tD, vUv + vec2(-1., 1.4) * px * float(i) * 2.2).r); sh = max(sh, smoothstep(.02, .1, (z - zz) / z) * (1. - float(i) * .18)); }
      a = film(a / 8. * uExpo * 1.35); float l = dot(a, vec3(.3, .55, .15)), n = floor(pow(l, .8) * 6. + vn(vUv * 40.) * .5) / 6.; vec3 p = mix(vec3(.035, .07, .17), vec3(.16, .33, .56), smoothstep(0., .45, n)); p = mix(p, vec3(.93, .87, .72), smoothstep(.45, 1., n)); float warm = smoothstep(.12, .35, a.r - a.b); p = mix(p, vec3(.95, .66, .3) * (.35 + n), warm * .85); p *= 1. - .45 * sh; p = mix(p, vec3(.96, .93, .84), e * .28); p *= .92 + .16 * vn(vUv * vec2(900., 380.)); c = mix(c, pow(p, vec3(2.2)) / uExpo * 1.4, uPaper); }
    c += texture2D(g1, vUv).rgb * uBloom * .55 + texture2D(g2, vUv).rgb * uBloom; c = film(c * uExpo * .82); c = pow(c, vec3(1. / 2.2));
    float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uG.x); c = (c - .5) * uG.y + .5; c += uLo * (1. - smoothstep(0., .5, l)) + uHi * smoothstep(.4, 1., l); vec2 q = vUv - .5; c *= 1. - uG.z * smoothstep(.25, .85, length(q * vec2(1.05, .85)) * 1.35);
    c += (h(vUv * 913.) - .5) * uGrain; c = clamp(c, 0., 1.); if (uIris.w > .5) { float d = length((vUv - uIris.xy) * vec2(2.39, 1.)) - uIris.z; c = mix(c, vec3(.02, .017, .02), smoothstep(-.004, .004, d)); }
    c = mix(c, uFadeC, uFade); vec4 k = texture2D(tCard, vUv); c = mix(c, k.rgb / max(k.a, .001), k.a * uCard); gl_FragColor = vec4(c, 1.); }`;
function open() {
  if (stage.scene) return; const s = stage.scene = new THREE.Scene(); s.fog = new THREE.Fog('#223', 20, 200); stage.cam = new THREE.PerspectiveCamera(30, FILM.WIDE, .1, 900); stage.actors = new THREE.Group(); s.add(stage.actors);
  const sun = stage.sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(GFX.at === 'low' ? 1024 : 2048, GFX.at === 'low' ? 1024 : 2048); sun.shadow.radius = 2.2; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; const c = sun.shadow.camera; c.near = 1; c.far = 120; s.add(sun, sun.target); stage.hemi = new THREE.HemisphereLight('#fff', '#333', 1); s.add(stage.hemi); stage.pts = [0, 1, 2, 3].map(() => { const p = new THREE.PointLight('#fff', 0, 12, 1.6); s.add(p); return p; }); for (const l of [sun, stage.hemi, ...stage.pts]) l.layers.enable(WARM);
  const F = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); stage.a = F(); stage.b = F(); stage.c = F(); stage.d = F(); stage.soft = F(); stage.out = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); FILM.tex = stage.out.texture;
  const U1 = (o) => { const q = {}; for (const n in o) q[n] = { value: o[n] }; return q; }, v2 = () => new THREE.Vector2(), v3 = () => new THREE.Vector3(), v4 = () => new THREE.Vector4(); stage.blur = quad(BLUR, U1({ t: null, d: v2() })); stage.bright = quad(BRIGHT, U1({ t: null, px: v2() })); stage.blurry = quad(SOFT, U1({ t: null, tD: null, px: v2(), nf: v4(), uR: 9 })); stage.print = quad(PRINT, U1({ t: null, tD: null, g1: null, g2: null, tCard: null, px: v2(), uLo: v3(), uHi: v3(), uFadeC: new THREE.Vector3(.015, .013, .018), uG: v4(), uIris: v4(), nf: v4(), uExpo: 1, uBloom: .5, uGrain: .03, uT: 0, uFade: 0, uCard: 0, uPaper: 0 }));
  const cv = stage.cv = document.createElement('canvas'); cv.width = 1912; cv.height = 800; stage.card = new THREE.CanvasTexture(cv); stage.card.colorSpace = THREE.NoColorSpace; stage.card.premultiplyAlpha = true; stage.print.u.tCard.value = stage.card; stage.cardKey = ''; stage.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); FILM.on = true;
}
function sized(w) { w = Math.round(w); if (stage.w === w && stage.rt) return; stage.w = w; const h = stage.h = Math.round(w / FILM.WIDE), ms = GFX.at === 'low' ? 0 : 4; if (stage.rt) { stage.rt.depthTexture.dispose(); stage.rt.dispose(); } const dt = new THREE.DepthTexture(w, h); dt.type = THREE.UnsignedIntType; stage.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms, depthTexture: dt }); stage.soft.setSize(w, h); stage.out.setSize(w, h); for (const [q, k] of [[stage.a, 4], [stage.b, 4], [stage.c, 10], [stage.d, 10]]) q.setSize(Math.max(8, Math.round(w / k)), Math.max(8, Math.round(h / k))); }
/** Everything the film has made is let go of. */
FILM.close = () => { if (!stage.scene) return; letGo(); for (const k of [...stage.sets.keys()]) dropSet(k); for (const k of [...stage.cast.keys()]) dropCast(k); for (const q of [stage.a, stage.b, stage.c, stage.d, stage.soft, stage.out]) q.dispose(); if (stage.rt) { stage.rt.depthTexture.dispose(); stage.rt.dispose(); } for (const q of [stage.blur, stage.bright, stage.blurry, stage.print]) { q.children[0].geometry.dispose(); q.material.dispose(); } stage.sun.shadow.dispose(); stage.card.dispose(); stage.scene = stage.rt = stage.set = stage.plus = stage.job = stage.s = stage.making = stage.seen = stage.had = stage.bench = null; stage.warmed = stage.w = 0; FILM.tex = FILM.now = null; FILM.on = false; FILM.t = -1; };
V.leave && V.leave(() => FILM.close());

/* ---------- the garden's things, borrowed for as long as a frame takes ---------- */
const BORROW = ['uTime', 'uSnow', 'uWet', 'uFrost', 'uIce', 'uNight', 'uGust', 'uCloud', 'uLampOn', 'uNearCut', 'uHoleK', 'uUnder', 'uRain', 'uShIn'], VECS = ['uFocus', 'uHead', 'uSunDir', 'uSkyCol', 'uSunCol', 'uFoot', 'uFolk', 'uHole', 'uSnowLine', 'uWind', 'uSkFog'];
let inside_ = 0, tNow = 0;
function borrow(fn) {
  if (inside_) return fn(); inside_ = 1; const was = {}, faces = [...FACES], sec = window.gardenSeconds, st = [S.scene, S.camera, S.actors, S.sun, S.hemi, S.h], sm = S.r.shadowMap, need = sm.needsUpdate, au = sm.autoUpdate, tm = S.r.toneMapping, rt = S.r.getRenderTarget(), pr = S.r.info.autoReset; for (const n of BORROW) if (U[n]) was[n] = U[n].value; for (const n of VECS) if (U[n] && U[n].value && U[n].value.clone) was[n] = U[n].value.clone(); const ca = U.uCarry.value.map(v => v.clone());
  FACES.clear(); S.scene = stage.scene; S.camera = stage.cam; S.actors = stage.actors; S.sun = stage.sun; S.hemi = stage.hemi; window.gardenSeconds = () => tNow; S.r.toneMapping = THREE.NoToneMapping; if (U.uSkFog) U.uSkFog.value.w = 1; /* (the film's own fog, near to far, whatever the garden's air is doing) */
  try { return fn(); } finally { window.gardenSeconds = sec; [S.scene, S.camera, S.actors, S.sun, S.hemi, S.h] = st; FACES.clear(); for (const f of faces) FACES.add(f); for (const n of BORROW) if (U[n]) U[n].value = was[n]; for (const n of VECS) if (was[n]) U[n].value.copy(was[n]); U.uCarry.value.forEach((v, i) => v.copy(ca[i])); sm.needsUpdate = need; sm.autoUpdate = au; S.r.toneMapping = tm; S.r.setRenderTarget(rt); void pr; inside_ = 0; }
}

/* ---------- sets ---------- */
/** FILM.set(name, build): build(B, opts) puts things in B (86f-film-0kit.js) and gives back { floor(x, z), marks: { name: [x, y, z] }, run(F, t, L) }. It may be a generator: then it is built a little at a time ahead of its scene. */
FILM.set = (id, fn) => { FILM.sets[id] = fn; };
function* setUp(s) { const B = new FILM.Builder(s.key), fn = typeof s.set === 'function' ? s.set : FILM.sets[s.set] || FILM.sets.booth; let o = fn(B, s.with || {}); if (o && typeof o.next === 'function') o = yield* o; yield; yield* B.ends(); const D = Object.assign(o || {}, { B, root: B.root }); D.root.visible = false; stage.scene.add(D.root); return D; }
/** What one scene alone adds to a set that others share (scene.add), kept beside it: F.add is what add() gave back. */
function* extra(s) { const B = new FILM.Builder(s.key + s.R.n + '.' + s.i); let o = s.add(B, stage.sets.get(s.key)); if (o && typeof o.next === 'function') o = yield* o; yield; yield* B.ends(); B.root.visible = false; stage.scene.add(B.root); return Object.assign(o || {}, { B, root: B.root }); }
const plus = (s) => (s.add ? s.R.n + '.' + s.i + '+' : null);
function dropSet(k) { const D = stage.sets.get(k); if (!D) return; stage.sets.delete(k); D.root.removeFromParent(); if (D.gone) D.gone(); D.root.traverse(m => { if (m.geometry && !m.userData.keep) m.geometry.dispose(); if (m.userData.own) for (const q of [].concat(m.material)) { if (q.map) q.map.dispose(); if (q.uniforms) for (const n in q.uniforms) { const v = q.uniforms[n].value; if (v && v.isDataTexture && v !== U.tNoise.value) v.dispose(); } q.dispose(); } }); if (stage.set === D) stage.set = null; }
function dropCast(id) { const q = stage.cast.get(id); if (!q) return; stage.cast.delete(id); if (q.gone) q.gone(); else if (q.a.remove) q.a.remove(); }
/** Somebody ready to play: made once and kept while the scenes that need them follow each other. */
function* player(id) { let q = stage.cast.get(id); if (q) return q; const P = FILM.people[id]; if (!P) throw new Error('film: nobody is called ' + id); q = P.make(id); stage.making = q; if (q.a && q.a.root) q.a.root.visible = false; if (q.a && q.a.building) { while (!q.a.building.next().done) yield; q.a.building = null; } stage.making = null; FACES.delete(q.a); if (q.a && q.a.root) q.a.root.visible = false; q.P = P; q.id = id; stage.cast.set(id, q); return q; }
function* prepare(s) { if (!stage.sets.has(s.key)) { const D = yield* setUp(s); stage.sets.set(s.key, D); } yield; if (s.add && !stage.sets.has(plus(s))) stage.sets.set(plus(s), yield* extra(s)); yield; for (const id in s.T) { yield* player(id); yield; } }
/* ---------- ahead of time: a scene is built, its programs asked for, its pictures sent to the card and everything in it drawn once, small and out of sight, all a little at a time while the film goes on. A cut then finds it ready ---------- */
const WARM = 7, AHEAD = 30;
/** The scenes to come in the next half minute, the nearest first (never more than three). */
function coming(w) { const out = []; let R = w.R, i = w.s.i, n = w.n, at = w.s.to - w.rt; while (out.length < 3 && at < AHEAD) { i++; if (!R.scenes[i]) { n++; if (!FILM.reels[n]) break; R = reelOf(n); i = 0; } const s = R.scenes[i]; out.push(s); at += s.len; } return out; }
const progOf = (m) => S.r.properties.get(m).currentProgram, isReady = (p) => !p || !p.isReady || p.isReady();
/** (yields 1: enough for this picture; yields nothing: go on if there is time) */
function* warm(roots, post) {
  const r = S.r, L = [], mats_ = new Map(), tex = new Set(), wait = new Set(), had = stage.had || (stage.had = new Set()), pics = (v) => { if (v && v.isTexture && v.image && !v.isRenderTargetTexture && !r.properties.get(v).__webglTexture) tex.add(v); };
  for (const g of roots) g.traverse(m => { if (!m.geometry && !m.isSprite || !m.material) return; L.push(m); for (const q of [].concat(m.material)) { const k = q.uuid + (m.isInstancedMesh ? 'i' : '') + (m.isSkinnedMesh ? 's' : '') + (m.receiveShadow ? 'r' : '') + (m.geometry ? ['color', 'uv', 'tangent'].map(n => { const a = m.geometry.attributes[n]; return a ? a.itemSize : 0; }).join('') : ''); if (!mats_.has(k)) mats_.set(k, [q, m]); } }); for (const [q] of mats_.values()) { for (const n of ['map', 'emissiveMap', 'alphaMap', 'normalMap']) pics(q[n]); if (q.uniforms) for (const n in q.uniforms) pics(q.uniforms[n].value); }
  for (const [k, [q, m]] of mats_) { if (had.has(k) && progOf(q)) continue; had.add(k); r.setRenderTarget(stage.rt); const v = shown(m); try { r.compile(m, stage.cam, stage.scene); } finally { v(); } wait.add(progOf(q)); yield; }
  if (post) for (const q of [stage.blur, stage.bright, stage.blurry, stage.print]) { r.setRenderTarget(q === stage.print ? stage.out : stage.a); r.compile(q, stage.eye); wait.add(progOf(q.material)); yield; }
  for (const t of tex) { r.initTexture(t); yield 1; }
  for (let i = 0; i < 240; i++) { if ([...wait].every(isReady)) break; yield 1; }
  /* drawn once: a program seen for the first time goes alone, the others by weight */ const seen = stage.seen || (stage.seen = new Set()); let bag = [], load = 0; for (const m of L) { const P = [].concat(m.material).map(q => r.properties.get(q).currentProgram), fresh = P.some(p => p && !seen.has(p)), n = m.geometry && !r.properties.get(m.geometry).film ? m.geometry.attributes.position ? m.geometry.attributes.position.count : 0 : 0; for (const p of P) if (p) seen.add(p); if (m.geometry) r.properties.get(m.geometry).film = 1; bag.push(m); load += n + (fresh ? 1e5 : 200); if (load > 45000) { glance(bag); bag = []; load = 0; yield 1; } } if (bag.length) { glance(bag); yield 1; }
}
/** Everything from m up to the stage shown (or as it was). */
function shown(m) { const L = []; for (let o = m; o && o !== stage.scene; o = o.parent) if (!o.visible) { L.push(o); o.visible = true; } return () => { for (const o of L) o.visible = false; }; }
/** These things drawn into the corner of a picture nobody sees, with their shadows. */
function glance(L) {
  const r = S.r, C = stage.cam, back = [], v = stage.rt.viewport.clone(), sc = stage.rt.scissor.clone(); for (const m of L) { const f = m.frustumCulled, k = m.layers.mask; m.frustumCulled = false; m.layers.set(WARM); const b = shown(m); back.push(() => { b(); m.frustumCulled = f; m.layers.mask = k; }); } const cl = C.layers.mask;
  try { C.layers.set(WARM); stage.rt.viewport.set(0, 0, 16, 8); stage.rt.scissor.set(0, 0, 16, 8); stage.rt.scissorTest = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.setRenderTarget(stage.rt); r.render(stage.scene, C); } finally { C.layers.mask = cl; stage.rt.viewport.copy(v); stage.rt.scissor.copy(sc); stage.rt.scissorTest = false; for (const b of back.reverse()) b(); }
}
function* getReady(s, job) { const cold = !stage.warmed; yield* prepare(s); job.built = 1; const D = stage.sets.get(s.key), X = stage.sets.get(plus(s)); yield* warm([D !== stage.set && D, X && X !== stage.plus && X].filter(Boolean).map(q => q.root).concat(Object.keys(s.T).map(id => stage.cast.get(id)).filter(q => q && q.a && q.a.root && !q.warm).map(q => { q.warm = 1; return q.a.root; }), held(s)), cold); stage.warmed = 1; for (const m of stage.bench.children.slice()) stage.bench.remove(m); }
/** What they will pick up in the scene, made now and laid out where it can be drawn once. */
const held = (s) => { if (!stage.bench) { stage.bench = new THREE.Group(); stage.bench.visible = false; stage.scene.add(stage.bench); } for (const id in s.T) { const q = stage.cast.get(id); if (!q || q.play || !q.a || !q.a.hold) continue; for (const h of s.T[id].R.concat(s.T[id].L)) { const had = q.props && q.props[h[1]], m = h[1] && prop(q, h[1]); if (m && !had && !m.parent) stage.bench.add(m); } } return stage.bench; };
const start = (s) => { const job = { s, built: 0 }; job.g = getReady(s, job); return stage.job = job; };
/** A job let go half way leaves nobody half made on the stage. */
const letGo = () => { stage.job = null; const q = stage.making; stage.making = null; if (q && q.a) { if (q.gone) q.gone(); else if (q.a.remove) q.a.remove(); } };
/** s has to be there now, whatever it takes. */
const need = (s) => { const j = stage.job; if (j && j.s === s) { while (!j.built) j.g.next(); if (s.ready !== stage.scene) stage.job = null; } else { if (j && !j.built) letGo(); const g = prepare(s); while (!g.next().done); } };
/** ms of the work on a job: true when it is done. */
const work = (job, ms) => { const t0 = performance.now(); do { const q = job.g.next(); if (q.done) { job.s.ready = stage.scene; if (stage.job === job) stage.job = null; return true; } if (q.value) return false; } while (performance.now() - t0 < ms); return false; };
/** The scenes after this one, a few milliseconds a picture. */
function ahead(w, ms) { const L = coming(w); if (stage.job && !L.includes(stage.job.s)) { if (stage.job.built) stage.job = null; else letGo(); } if (!stage.job) { const s = L.find(q => q.ready !== stage.scene || !stage.sets.has(q.key) || q.add && !stage.sets.has(plus(q)) || Object.keys(q.T).some(id => !stage.cast.has(id))); if (!s) return; start(s); } work(stage.job, ms); }
/** Whoever shows the film asks this before the first picture and after a jump: is second t ready? If not, ms are spent on it (so that a cold start is a short wait, not a page that stands still). */
FILM.soon = (t, ms, w) => {
  if (!S.r) return false; open(); const W = FILM.where(t), s = W.s; if (stage.s === s || s.ready === stage.scene && stage.sets.has(s.key) && (!s.add || stage.sets.has(plus(s))) && Object.keys(s.T).every(id => stage.cast.has(id))) return true;
  let ok = false; borrow(() => { sized(w || 1280); tNow = t; if (stage.job && stage.job.s !== s) { if (stage.job.built) stage.job = null; else letGo(); } ok = work(stage.job || start(s), ms || 12); }); return ok;
};
/** What neither this scene nor the ones to come need. */
function tidy(w) { const keep = [w.s].concat(coming(w)), nx = w.R.scenes[w.s.i + 1] || FILM.reels[w.n + 1] && reelOf(w.n + 1).scenes[0]; if (nx) keep.push(nx); for (const k of [...stage.sets.keys()]) if (!keep.some(s => s.key === k || plus(s) === k)) dropSet(k); const extra = [...stage.cast.keys()].filter(id => !keep.some(s => s.T[id])); while (extra.length && stage.cast.size > 14) dropCast(extra.shift()); }

/* ---------- one step of everybody ---------- */
function play(s, t, dt, fresh) {
  for (const [id, q] of stage.cast) { const T = s.T[id], on = T && (last(T.seen, t) || [0, !(T.seen[0] && T.seen[0][1])])[1]; if (q.a && q.a.root) q.a.root.visible = !!on; if (!on) continue; const F = FILM.now; if (q.play) { q.play(F, T, t, dt, fresh); continue; } body(s, q, T, t, dt, fresh); }
}
const POSES_ = () => V.POSES;
function body(s, q, T, t, dt, fresh) {
  const a = q.a, p = along(T, t), yaw = yawAt(s, T, t, p), ps = last(T.poses, t), po = ps ? ps[1] : 'idle', P = V.POSES[po] || V.POSES.idle, fl = (stage.set.floor ? stage.set.floor(p.x, p.z) : 0) + key(T.ups, t), big = key(T.big, t), pet = !a.J.torso;
  const line = s.lines.find(l => l.who === T.id && t >= l.t && t < l.t + l.d - .25); q.talk = !!line; q.t = t;
  if (fresh) { a.yaw = yaw; a.gy = null; a.lx = a.ly = null; if (pet) { a.cur = {}; a.blink = 1.2; a.tw.n = 1; a.tw.u = 0; a.gl.n = .6; a.ph = p.dist * 9; } else { a.cur = null; a.sp = p.v; a.tr = 0; a.push = 0; a.X = {}; a.gs = null; a.atK = 0; a.who = null; a.at = null; a.pose = P; a.pt = ps ? t - ps[0] : 9; a.mix = 1; a.ph = p.dist * 5.6 + a.seed; for (const l of a.lags) l.x = l.z = l.vx = l.vz = 0; a.root.rotation.z = 0; const g = last(T.does, t); if (g && t - g[0] < (g[2] || 2.2)) { a.gesture(g[1], g[2]); if (a.gs) a.gs.t = t - g[0]; } q.hx = q.hy = null; } }
  else if (!pet) for (const g of T.does) if (g[0] > t - dt && g[0] <= t) a.gesture(g[1], g[2]);
  if (!pet) { a.stood = Math.min(a.stood == null ? 2 : a.stood, 2.1); a.far = true; a.fn = 0; const m = last(T.moods, t); a.ex = m && m[1] && (m[2] == null || t < m[0] + m[2]) && V.EXPR[m[1]] ? m[1] : q.P.mood && V.EXPR[q.P.mood] ? q.P.mood : null; a.exT = null; for (const n of ['R', 'L']) { const h = last(T[n], t); a.hold(n, h && h[1] ? prop(q, h[1]) : null); } }
  a.root.scale.setScalar((pet ? a.size * (a.look0.size || 1) : a.o.tall) * big * (q.P.size || 1)); a.set({ x: p.x, y: p.z / ZS, yaw, speed: p.v, pose: po, ground: fl - .03, lift: .03, look: 0 });
  const lk = last(T.looks, t); q.look = lk && lk[1] != null ? spot(s, lk[1], t) : null; if (q.look && !pet) { const o = a.root.position, w = [q.look[0] - p.x, q.look[1] - (fl + 1.02 * a.root.scale.y * (LOW[po] || 1)), q.look[2] - p.z]; let y = wrap(Math.atan2(w[0], w[2]) - (a.yaw == null ? yaw : a.yaw)); void o; if (Math.abs(y) > 2.2) y = Math.sign(y) * 2.2; q.ly = clamp(y, -1.15, 1.15); q.lx = clamp(-Math.atan2(w[1], Math.hypot(w[0], w[2])), -.75, .6); } else q.ly = q.lx = null;
  a.frame(dt, t); if (pet) { if (q.P.after) q.P.after(q, T, t, FILM.now); return; }
  /* the head turns to what they look at, and arrives before the shoulders would */ const h = a.J.head.rotation, k = 1 - Math.exp(-dt * 7.5); q.k = q.k == null || fresh ? (q.ly == null ? 0 : 1) : q.k + ((q.ly == null ? 0 : 1) - q.k) * k; if (q.ly != null) { if (q.hy == null) { q.hy = q.ly; q.hx = q.lx; } else { q.hy += (q.ly - q.hy) * k; q.hx += (q.lx - q.hx) * k; } } if (q.k > .001 && q.hy != null) { const tw = a.J.torso.rotation, hp = a.J.hip.rotation, sm = Math.sin(t * .9 + a.seed) * .02; h.y = lerp(h.y, clamp(q.hy * .86 - tw.y - hp.y, -1.25, 1.25) + sm, q.k); h.x = lerp(h.x, clamp(q.hx * .9 - tw.x - hp.x, -.85, .7), q.k); }
  if (q.P.after) q.P.after(q, T, t, FILM.now);
}
/** A film body: its eyes go where it looks, and its mouth moves while its words are on the screen. */
FILM.acting = (a, q) => { const f = a._face, talk = new Map(); a._face = function (dt, T, P, C) { const sd = Math.floor(this.seed * 1000), g = this.gz; g.n = Math.floor(T / 1.9 + hash2(Math.floor(T / 1.9), sd) * .6); const dart = (hash2(g.n, sd + 11) - .5) * .25; if (q.ly != null) { g.tx = clamp((q.ly - (q.hy == null ? q.ly : q.hy) * .86) * 1.8, -1, 1) + dart * .4; g.ty = clamp(-(q.lx || 0) * .35, -.6, .6); } else { g.tx = dart; g.ty = 0; } let p = P; if (q.talk) { p = talk.get(P); if (!p) { p = Object.assign({}, P, { talk: 1 }); talk.set(P, p); } } f.call(this, dt, T, p, C); }; return a; };
/** Something to hold, made once for each hand that holds it. */
const prop = (q, id) => { const M = q.props || (q.props = {}); if (!M[id]) { const f = FILM.props[id]; if (!f) return null; const r = f(q); M[id] = r.isObject3D ? r : V.mesh(r, mats.actor); } return M[id]; };

/* ---------- the camera ---------- */
const FRAME = { ecu: .34, close: .62, medium: 1.0, cowboy: 1.35, full: 1.75, wide: 3.4, far: 7 };
/** Where a shot has the camera at t. on: who; size: how much of the world fits from top to bottom (a word or a number); side: degrees round from their face; up: how much higher the lens stands; off: [x, y] where they are in the picture (-1..1); follow: goes with them. */
function lens(s, o, t0, t) {
  const fov = o.fov || 30, tk = o.follow ? t : t0; let p, l; if (o.on) {
    const L = [].concat(o.on), H = L.map(id => spot(s, id, tk)), fr = (FRAME[o.size] || o.size || 1), c = [0, 1, 2].map(i => H.reduce((a, h) => a + h[i], 0) / H.length); let spread = 0; for (const h of H) spread = Math.max(spread, Math.hypot(h[0] - c[0], h[2] - c[2])); const high = Math.max(fr, spread * 2.5 / FILM.WIDE * 1.15), T = s.T[L[0]], fy = o.dir != null ? o.dir * RAD : T ? yawAt(s, T, tk) : 0, a = fy + (o.side || 0) * RAD, d = high / 2 / Math.tan(fov * RAD / 2); l = [c[0], c[1] - (high > .7 ? high * .2 : high * .02), c[2]]; const up = o.up || 0; p = [l[0] + Math.sin(a) * d, l[1] + up, l[2] + Math.cos(a) * d];
    if (o.off) { const rx = Math.cos(a), rz = -Math.sin(a), sx = -o.off[0] * high * FILM.WIDE / 2, sy = -(o.off[1] || 0) * high / 2; for (const v of [p, l]) { v[0] += rx * sx; v[1] += sy; v[2] += rz * sx; } }
  } else { p = spot(s, o.p, tk); l = spot(s, o.l, o.follow === 0 ? t0 : t); }
  return { p, l, fov, roll: o.roll || 0, z: o.focus != null ? (typeof o.focus === 'number' ? o.focus : spot(s, o.focus, t)) : null, dof: o.dof == null ? (o.on ? (FRAME[o.size] || o.size || 1) < 1.2 ? .55 : .25 : 0) : o.dof };
}
function shotAt(s, t) { let o = s.shots[0]; for (const q of s.shots) { if (q.t > t + 1e-4) break; o = q; } if (!o) return { p: [0, 2, 8], l: [0, 1, 0], fov: 30, roll: 0, dof: 0, o: {} }; const A = lens(s, o, o.t, t); A.o = o; if (o.to) { const B = lens(s, Object.assign({}, o, o.to), o.t, t), D = (o.over || o.end - o.t) - (o.wait || 0), e = ease(clamp((t - o.t - (o.wait || 0)) / D, 0, 1), o.ease); for (const n of ['p', 'l']) A[n] = A[n].map((x, i) => lerp(x, B[n][i], e)); for (const n of ['fov', 'roll', 'dof']) A[n] = lerp(A[n], B[n], e); if (A.z && B.z && A.z.length && B.z.length) A.z = A.z.map((x, i) => lerp(x, B.z[i], e)); }
  const k = o.hand == null ? .35 : o.hand; if (k) { const n = (a) => (noise(t * .55 + a, a * 3.1) - .5) * .02 * k * (A.o.on ? 1 : 2); A.p = [A.p[0] + n(1), A.p[1] + n(5), A.p[2] + n(9)]; A.l = [A.l[0] + n(13) * 1.2, A.l[1] + n(17) * 1.2, A.l[2]]; } for (const [q, m, d] of [].concat(s.shake || [])) { const u = t - q; if (u >= 0 && u < d) { const w = m * (1 - u / d) * (1 - u / d); A.p[0] += Math.sin(u * 47) * w; A.p[1] += Math.sin(u * 39 + 1) * w; A.roll += Math.sin(u * 31) * w * .25; } } return A; }
FILM.shotAt = (t) => { const w = FILM.where(t); return shotAt(w.s, w.st); };

/* ---------- a frame ---------- */
const _v = new THREE.Vector3(), _f = new THREE.Vector3();
/** Film second t, painted. dt: how long since the last one (0: a still). w: how many dots wide. */
FILM.show = (t, dt, w) => {
  if (!S.r) return; t = clamp(t, 0, FILM.LEN - .001); open(); const W = FILM.where(t), s = W.s, F = FILM.now = Object.assign(W, { t, F: FILM, key, last, stage, along, spot: (q, k) => spot(s, q, k == null ? W.st : k), one: (id) => stage.cast.get(id), look: 0 });
  borrow(() => {
    sized(w || 1280); const was = stage.s, need_ = was !== s || FILM.again; if (need_) { if (FILM.again) { FILM.again = 0; for (const k of [...stage.sets.keys()]) dropSet(k); } tNow = t; need(s); for (const q of stage.sets.values()) q.root.visible = false; stage.set = stage.sets.get(s.key); stage.set.root.visible = true; stage.plus = s.add ? stage.sets.get(plus(s)) : null; if (stage.plus) stage.plus.root.visible = true; stage.s = s; tidy(W); }
    F.set = stage.set; F.add = stage.plus; const step = t - FILM.t, jump = need_ || !(step >= -1e-6 && step < .34) || !FILM.t && FILM.t !== 0; if (jump) { const t0 = Math.max(0, W.st - 2), n = Math.max(1, Math.round((W.st - t0) * 24)); for (let i = 0; i <= n; i++) { const q = lerp(t0, W.st, n ? i / n : 1); tNow = t - W.st + q; play(s, q, i ? (W.st - t0) / n : 1 / 24, i === 0); } } else if (step > 1e-6) { const n = Math.max(1, Math.ceil(step / .034)); for (let i = 1; i <= n; i++) { tNow = t - step + step * i / n; play(s, W.st - step + step * i / n, step / n, false); } } tNow = t; FILM.t = t;
    paint(F, s, W.st); if (dt) ahead(W, 5);
  });
};
function paint(F, s, t) {
  const L = F.L = lightAt(s.lit, t), C = stage.cam, A = F.shot = shotAt(s, t), D = stage.set; C.position.set(...A.p); C.up.set(0, 1, 0); C.lookAt(A.l[0], A.l[1], A.l[2]); if (A.roll) C.rotateZ(A.roll); C.fov = A.fov; C.near = A.o.near || .08; C.updateProjectionMatrix(); C.updateMatrixWorld();
  const st = stage, V3 = (v, a) => v.set(a[0], a[1], a[2]), rgb = (c, a) => c.setRGB(a[0], a[1], a[2]); V3(_f, A.l); const lamp = L.lamp[0]; rgb(st.sun.color, L.sunC); st.sun.intensity = L.sunK[0]; rgb(st.hemi.color, L.hemiS); rgb(st.hemi.groundColor, L.hemiG); st.hemi.intensity = L.hemiK[0]; rgb(st.scene.fog.color, L.fogC); st.scene.fog.near = L.fogN[0]; st.scene.fog.far = L.fogF[0];
  const sr = A.o.shade || clamp(_v.set(...A.p).distanceTo(_f) * .9, 5, 26), sd = _v.set(...L.sun).normalize(); U.uSunDir.value.copy(sd); st.sun.target.position.copy(_f); st.sun.position.copy(_f).addScaledVector(sd, 60); st.sun.target.updateMatrixWorld(); const q = st.sun.shadow.camera; if (q.right !== sr) { q.left = q.bottom = -sr; q.right = q.top = sr; q.updateProjectionMatrix(); }
  if (s.run) s.run(F, t, L); if (D.run) D.run(F, t, L); U.uTime.value = F.t; U.uNight.value = L.night[0] * lamp; U.uSnow.value = 0; U.uSnowLine.value.set(1e4, 1e4 + 1); U.uWet.value = U.uFrost.value = U.uIce.value = U.uCloud.value = U.uLampOn.value = U.uUnder.value = U.uRain.value = U.uShIn.value = 0; U.uHoleK.value = 0; U.uHole.value.w = 0; U.uNearCut.value = 0; { const w = s.wind ? key(s.wind, t) : 1; U.uWind.value.set(.8, .35).multiplyScalar(w); U.uGust.value = Math.min(2, .5 * w); } U.uFoot.value.w = 0; U.uFocus.value.copy(_f); U.uHead.value.copy(_f); rgb(U.uSkyCol.value, L.hemiS); if (U.uFolk.value.isVector3) V3(U.uFolk.value, [L.folk[0], L.folk[0] * .97, L.folk[0] * .92]);
  /* the lamps nearest to what is looked at give their light */ const B = D.B, X = st.plus, lit = (X ? B.lamps.concat(X.B.lamps) : B.lamps).map(l => { const on = l.on == null ? 1 : typeof l.on === 'function' ? l.on(t, F) : l.on; return { l, k: (l.k || 1) * on * lamp, d: Math.hypot(l.p[0] - A.l[0], l.p[1] - A.l[1], l.p[2] - A.l[2]) }; }).filter(o => o.k > .003).sort((a, b) => a.d - b.d); for (let i = 0; i < 3; i++) { const o = lit[i], p = st.pts[i + 1]; if (o) { p.position.set(...o.l.p); p.color.set(o.l.c || '#ffb163'); p.intensity = o.k * (o.l.i || 7); p.distance = o.l.far || 11; } else p.intensity = 0; } U.uCarry.value.forEach((v, i) => { const o = lit[i + 3]; if (o) v.set(o.l.p[0], o.l.p[1], o.l.p[2], o.k * 1.1); else v.set(0, -99, 0, 0); });
  /* a little light from beside the lens, so that a face is a face */ const K = st.pts[0], kd = A.o.keyK == null ? L.keyK[0] : A.o.keyK, dist = Math.min(4.5, _v.set(...A.p).distanceTo(_f)); _v.set(...A.p).sub(_f).normalize(); const kx = A.o.keyX == null ? .8 : A.o.keyX; K.position.copy(_f).addScaledVector(_v, dist * .72); K.position.x += -_v.z * kx * -1; K.position.z += _v.x * kx * -1; K.position.y += .55; K.color.set(A.o.keyC || (L.night[0] > .5 ? '#ffd2a0' : '#fff0dc')); K.intensity = kd * dist * dist * .5; K.distance = 14;
  B.run(F, t, L); if (X) { if (X.run) X.run(F, t, L); X.B.run(F, t, L); }
  const r = S.r, P = st.print.u, pass = (m, to) => { r.setRenderTarget(to); r.render(m, st.eye); }; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.setRenderTarget(st.rt); r.render(st.scene, C);
  let src = st.rt.texture, z = A.z == null ? Math.hypot(A.l[0] - A.p[0], A.l[1] - A.p[1], A.l[2] - A.p[2]) : typeof A.z === 'number' ? A.z : Math.hypot(A.z[0] - A.p[0], A.z[1] - A.p[1], A.z[2] - A.p[2]); const paper = typeof s.paper === 'function' ? s.paper(t) : s.paper || 0;
  if (A.dof > .01 && GFX.at !== 'low' && !paper) { const q = st.blurry.u; q.t.value = src; q.tD.value = st.rt.depthTexture; q.px.value.set(1 / st.w, 1 / st.h); q.nf.value.set(C.near, C.far, z, A.dof * 1.6); q.uR.value = st.w / 150; pass(st.blurry, st.soft); src = st.soft.texture; }
  st.bright.u.t.value = src; st.bright.u.px.value.set(1.2 / st.w, 1.2 / st.h); pass(st.bright, st.a); const bl = (a, b, x, y) => { st.blur.u.t.value = a.texture; st.blur.u.d.value.set(x / a.width, y / a.height); pass(st.blur, b); }; bl(st.a, st.b, 1, 0); bl(st.b, st.a, 0, 1); bl(st.a, st.c, 1, 0); bl(st.c, st.d, 0, 1); bl(st.d, st.c, 1.7, 0); bl(st.c, st.d, 0, 1.7);
  P.t.value = src; P.tD.value = st.rt.depthTexture; P.g1.value = st.a.texture; P.g2.value = st.d.texture; P.px.value.set(1 / st.w, 1 / st.h); P.nf.value.set(C.near, C.far, 0, 0); P.uExpo.value = L.expo[0]; P.uBloom.value = L.bloom[0]; P.uG.value.set(L.sat[0], L.con[0], L.vig[0], 0); V3(P.uLo.value, L.lo.map(x => x * .12)); V3(P.uHi.value, L.hi.map(x => x * .1)); P.uGrain.value = L.grain[0]; P.uT.value = Math.floor(F.t * 24) % 97; P.uPaper.value = paper;
  let fade = 0; P.uIris.value.w = 0; for (const [q, how, d, c] of s.fade || []) { const u = clamp((t - q) / (d || 1), 0, 1); if (how === 'in') fade = t < q ? 1 : 1 - u; else if (how === 'out' && t >= q) fade = u; else if (/^iris/.test(how) && (how === 'iris' ? t >= q : t < q + d)) { const m = spot(s, c || 'goose', t), e = _v.set(...m).project(C), k = how === 'iris' ? 1 - ease(u, 'out') : ease(u, 'in'); P.uIris.value.set(e.x * .5 + .5, e.y * .5 + .5, k * 1.5, 1); } } P.uFade.value = fade * fade * (3 - 2 * fade);
  card(s, t, P); pass(st.print, st.out);
}
/* ---------- cards: words set by hand ---------- */
function card(s, t, P) {
  let c = null, k = 0; for (const q of s.cards || []) if (t >= q[0] && t < q[0] + q[1]) { c = q; k = sstep(0, .7, t - q[0]) * sstep(0, .7, q[0] + q[1] - t); } P.uCard.value = k; if (!c || k <= 0) return; const id = s.R.n + '.' + s.i + '.' + c[0]; if (stage.cardKey === id) return; stage.cardKey = id; const g = stage.cv.getContext('2d'); g.clearRect(0, 0, 1912, 800); FILM.setCard(g, c[2]); stage.card.needsUpdate = true;
}

/* ---------- for whoever is making it ---------- */
const read = (w) => { const h = stage.h, d = new Uint8Array(stage.w * h * 4), c = document.createElement('canvas'); c.width = stage.w; c.height = h; borrow(() => S.r.readRenderTargetPixels(stage.out, 0, 0, stage.w, h, d)); const g = c.getContext('2d'), im = g.createImageData(stage.w, h); for (let y = 0; y < h; y++) im.data.set(d.subarray((h - 1 - y) * stage.w * 4, (h - y) * stage.w * 4), y * stage.w * 4); g.putImageData(im, 0, 0); void w; return c; };
/** One frame as a picture; words: with its subtitle. */
FILM.pic = (t, w, words) => { FILM.show(t, 0, w || 960); const c = read(), u = words !== false && FILM.sub(t); if (u) { const g = c.getContext('2d'), z = c.height * .062; g.font = (u.soft ? 'italic ' : '') + z + 'px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = z * .22; g.strokeStyle = 'rgba(8,6,10,.85)'; g.lineJoin = 'round'; g.fillStyle = u.soft ? '#dfe6f5' : '#fbf3e0'; const L = u.words.length > 58 ? [u.words.slice(0, u.words.lastIndexOf(' ', 58)), u.words.slice(u.words.lastIndexOf(' ', 58) + 1)] : [u.words]; L.forEach((l, i) => { const y = c.height * .94 - (L.length - 1 - i) * z * 1.2; g.strokeText(l, c.width / 2, y); g.fillText(l, c.width / 2, y); }); } return c; };
FILM.still = (t, w, words) => FILM.pic(t, w, words).toDataURL('image/jpeg', .9);
/** A sheet of small pictures: reel n, one every so many seconds (or a list of seconds), from second a to b of the reel. */
FILM.sheet = (n, every, cols, w, a, b) => { every = every || 5; cols = cols || 5; w = w || 480; a = a || 0; b = b == null ? FILM.REEL : b; const at = Array.isArray(every) ? every : null, N = at ? at.length : Math.ceil((b - a) / every), h = Math.round(w / FILM.WIDE), c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(N / cols) * h; const g = c.getContext('2d'); for (let i = 0; i < N; i++) { const rt = (at ? at[i] : a + i * every) + .01, p = FILM.pic((n - 1) * FILM.REEL + rt, w), x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(p, x, y, w, h); g.font = 'bold 15px Consolas, monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y, 58, 19); g.fillStyle = '#ffe08a'; g.fillText(rt.toFixed(1), x + 5, y + 14); } return c.toDataURL('image/jpeg', .86); };
}
