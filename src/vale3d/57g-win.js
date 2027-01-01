/* ============================================================
   WHAT YOU WIN, as things: any prize turning in the light for the card at a game's end.
     what is carried in the hand: V.look3(id), V.LOOK3[art] (42b-carry.js)
     V.PRIZE3[id](k)        a whole model for a thing that has none elsewhere, foot at 0
     V.turn(item, done)     item: 'decor:<id>', 'look:<id>', 'hat:<id>', 'coins:<1..3>'. done({ cv, px, cols, n }): a sheet of it from all sides, once; done(null) when it cannot be drawn
   A sheet is drawn with the garden's own card in a few small turns, its surfaces asked for first, so nothing stops for it.
   ============================================================ */
{
const { sin, cos, PI } = Math, P3 = V.PRIZE3 = {}, WOOD = '#8a5f3a', GOLD = '#e2b13c';
const stick = (k, y0, y1, r, c) => k.tube([[0, y0, 0], [.004, (y0 + y1) / 2, .002], [0, y1, 0]], [r, r * .92, r * .8], c || WOOD, { seg: 7 });
const ring = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); };

/* ---------- turning in the light ---------- */
const PX = 192, COLS = 6, N = 24, got = new Map(), queue = []; let job = null, T9 = null, raf = 0;
const coins = (n) => { const k = new Kit('coins' + n), R = rng('coins' + n), m = [0, 3, 7, 13][n] || 3; for (let i = 0; i < m; i++) { const s = i % (n > 2 ? 4 : n > 1 ? 3 : 1), up = Math.floor(i / (n > 2 ? 4 : n > 1 ? 3 : 1)), a = s * 2.1; k.group({ x: (n > 1 ? sin(a) * .17 : 0) + (R() - .5) * .02, z: (n > 1 ? cos(a) * .17 : 0) + (R() - .5) * .02, y: up * .046, ry: R() * 6 }, () => { k.cyl(.15, .15, .042, GOLD, { seg: 22, r: .01 }); k.cyl(.11, .11, .006, '#f4d374', { y: .04, seg: 20, r: .002 }); k.box(.03, .006, .13, '#b9822a', { y: .0445, r: .002 }); }); } k.group({ x: .02, y: .17, z: .25, rx: 1.25 }, () => { k.cyl(.15, .15, .042, GOLD, { seg: 22, r: .01 }); k.cyl(.11, .11, .006, '#f4d374', { y: .04, seg: 20, r: .002 }); k.box(.03, .006, .13, '#b9822a', { y: .0445, r: .002 }); }); return V.mesh(k); };
function model(item) {
  const i = item.indexOf(':'), k = item.slice(0, i), id = item.slice(i + 1), g = new THREE.Group(); let m = null;
  if (k === 'coins') m = coins(Number(id) || 1); else if (P3[id]) { const q = new Kit('prize' + id); P3[id](q); m = V.mesh(q); }
  else if (k === 'look') { m = V.look3(id); } else if (k === 'hat') { m = V.hatOf ? V.hatOf([id, V.prizeInk && V.prizeInk[id] || '#8a4a3a', null]) : null; }
  else if (k === 'decor') { m = V.found && V.found.modelOf ? V.found.modelOf(id) : null; if (m && V.PARTS && V.PARTS[id]) for (const p of V.PARTS[id]({ id, v: 0 }) || []) if (p && p.mesh) { if (p.at) p.mesh.position.set(...p.at); m.add(p.mesh); } }
  if (!m) return null; g.add(m); return g;
}
function stage() { const s = new THREE.Scene(), a = new THREE.DirectionalLight('#fff0d6', 3.2), b = new THREE.DirectionalLight('#a9c6ff', .9), h = new THREE.HemisphereLight('#e6eef8', '#96826a', 1.8); a.position.set(-3, 5, 4); b.position.set(4, 2, -4); s.add(a, b, h); const rows = Math.ceil(N / COLS); return { s, c: new THREE.PerspectiveCamera(24, 1, .1, 60), rt: new THREE.WebGLRenderTarget(PX * COLS, PX * rows, { samples: 4, colorSpace: THREE.SRGBColorSpace }), w: PX * COLS, h: PX * rows }; }
function lit(fn) { const R = S.r, was = R.getRenderTarget(), col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), sn = U.uSnow.value, ic = U.uIce ? U.uIce.value : 0, nt = U.uNight.value, sh = R.shadowMap.autoUpdate, tm = R.toneMapping, ac = R.autoClear; U.uSnow.value = 0; if (U.uIce) U.uIce.value = 0; U.uNight.value = .5; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; try { return fn(R); } finally { R.autoClear = ac; R.setRenderTarget(was); R.setClearColor(col, al); R.shadowMap.autoUpdate = sh; R.toneMapping = tm; U.uSnow.value = sn; if (U.uIce) U.uIce.value = ic; U.uNight.value = nt; } }
function start(q) {
  const g = model(q.item); if (!g) return end(q, null); T9 = T9 || stage(); const b0 = new THREE.Box3().setFromObject(g), r0 = b0.getSize(new THREE.Vector3()).length() / 2; if (!(r0 > 0)) return end(q, null); g.scale.setScalar(1.6 / r0); const c = b0.getCenter(new THREE.Vector3()).multiplyScalar(1.6 / r0); g.position.copy(c).negate(); const o = new THREE.Group(); o.add(g); q.o = o; q.i = 0; q.t = performance.now();
  T9.c.position.set(0, 2.2, 8.1); T9.c.lookAt(0, 0, 0); T9.c.updateProjectionMatrix(); T9.s.add(o); o.updateMatrixWorld(true); q.P = lit(R => { R.setRenderTarget(T9.rt); R.compile(T9.s, T9.c); return R.info.programs.filter(p => !p.isReady()); }); o.removeFromParent();
}
function step() {
  const q = job; if (!q.P.every(p => p.isReady()) && performance.now() - q.t < 8000) return; T9.s.add(q.o);
  lit(R => { const rt = T9.rt; R.setClearColor('#000', 0); R.autoClear = false; if (!q.i) { rt.viewport.set(0, 0, T9.w, T9.h); rt.scissorTest = false; R.setRenderTarget(rt); R.clear(); } for (let e = Math.min(N, q.i + 3); q.i < e; q.i++) { const x = q.i % COLS * PX, y = T9.h - (Math.floor(q.i / COLS) + 1) * PX; rt.viewport.set(x, y, PX, PX); rt.scissor.set(x, y, PX, PX); rt.scissorTest = true; R.setRenderTarget(rt); q.o.rotation.y = q.i / N * TAU; R.render(T9.s, T9.c); } rt.scissorTest = false; rt.viewport.set(0, 0, T9.w, T9.h); });
  q.o.removeFromParent(); if (q.i < N) return; const w = T9.w, h = T9.h, px = new Uint8Array(w * h * 4); job = { wait: 1 };
  S.r.readRenderTargetPixelsAsync(T9.rt, 0, 0, w, h, px).then(() => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h), D = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (j * w + i) * 4, o = ((h - 1 - j) * w + i) * 4, al = px[a + 3]; if (!al) continue; const m = 255 / al; D[o] = Math.min(255, px[a] * m); D[o + 1] = Math.min(255, px[a + 1] * m); D[o + 2] = Math.min(255, px[a + 2] * m); D[o + 3] = al; } x.putImageData(im, 0, 0); end(q, { cv, px: PX, cols: COLS, n: N }); }).catch((e) => { console.warn('[prize picture]', q.item, e); end(q, null); });
}
function end(q, r) { if (r) { got.set(q.item, r); if (got.size > 12) got.delete(got.keys().next().value); } job = null; for (const f of q.done) try { f(r); } catch (e) { /* that card is gone */ } if (!queue.length && T9) { T9.rt.dispose(); T9 = null; } }
function tick() { raf = 0; try { if (!job && queue.length) { job = queue.shift(); start(job); } else if (job && !job.wait) step(); } catch (e) { const q = job; console.warn('[prize picture]', q && q.item, e); if (q && q.done) end(q, null); else job = null; } if (job || queue.length) raf = requestAnimationFrame(tick); }
V.prizeModel = model;   // (for the shelves: 93d-games.js)
V.turn = (item, done) => { item = String(item); const g = got.get(item); if (g) { done(g); return; } if (!S.r) { done(null); return; } const q = [job, ...queue].find(x => x && x.item === item && x.done); if (q) q.done.push(done); else queue.push({ item, done: [done] }); if (!raf) raf = requestAnimationFrame(tick); };
V.leave(() => { cancelAnimationFrame(raf); queue.length = 0; if (T9) T9.rt.dispose(); T9 = null; });
}
