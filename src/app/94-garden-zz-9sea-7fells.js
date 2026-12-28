/* ============================================================
   OUT ON THE WATER, the flocks and the lambs in the fog (FUN-ROADMAP Phase 4, step 2.5). Nothing here names a place.
   FLOCKS. Any barn, and any shepherd's hut, with open grass round it in a region you have opened, keeps a small flock: three sheep grazing
   on the grass there, on a slow wander worked out from the day and the clock (every screen sees the same sheep in the same places, with
   no messages). They drift off when you walk up, and come back.
   THE LAMBS. On a fog morning or evening (the dawn and dusk fog events), walk up near a flock and "A lamb's wandered off in this." The
   fog closes round you (gardenSeaVeil); somewhere out on the grass a lamb is bleating, to one side or the other. It is behind a boulder in
   a hollow, shivering. Pick up the lamb, carry it back and put it back with its mother: a thank-you, and three XP. Bring three home and
   a lamb comes to live in your garden (friends see it: the snapshot's `l`). If you never go: "Found it myself. It was eating my hat."
   FRIENDS. Where the lambs hide comes from the day and the flock's place, so every screen agrees; carrying one says so on the wire
   (what you are doing, i 'lamb-<n>'): it is gone from its spot on every screen.
   ============================================================ */
const _gflk = { key: '', flocks: [], sheep: [], lambs: [], hunt: null, carry: null, saidT: 0, bleatT: 0, frameT: 0, garden: null, taken: new Map() };
const GFLK = Object.freeze({ perHome: 3, max: 6, range: 6.5, near: 11, pick: 1.25, home: 2.8, veil: 3.6, lambMax: 4 });

/* ---------- where the flocks are: by kind, on open grass, in open land ---------- */
/** Open grass here and all round within r cells (a clearing: no trunk, wall, roof or path, so no crown or eaves hide what stands there). */
function _gflkClearing(x, y, r) {
  const ok = (qx, qy) => { let g = ''; try { g = gardenTerrainAt(qx, qy); } catch (e) { g = ''; } return (g === 'open-grass' || g === 'snow' || g === 'slope') && (typeof _gwFree !== 'function' || _gwFree(qx, qy)); };
  if (!ok(x, y)) return false;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (!ok(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8)) return false; }
  return true;
}
function* _gflkHomes() {
  const out = [];
  let things = []; try { things = gardenAffordThings(); } catch (e) { things = []; }
  for (const t of things) {
    const hut = t.kind === 'building' && /shepherd|hut|bothy/.test(String(t.art || '') + ' ' + String(t.id || ''));
    if (t.kind !== 'barn' && !hut) continue;
    try { if (typeof gardenZoneLockAt === 'function' && gardenZoneLockAt(Math.floor(t.x), Math.floor(t.y))) continue; } catch (e) { /* open */ }
    const grass = [];
    for (let r = 2.5; r <= GFLK.range + (t.kind === 'barn' ? 3 : 0); r += 1.25) for (let i = 0; i < 12; i++) {   // (a barn's yard round it: its grass a little further out)
      const a = i / 12 * Math.PI * 2 + r, x = t.x + Math.cos(a) * r, y = t.y + 0.8 + Math.sin(a) * r * 0.75; yield; if (_gflkClearing(x, y, 0.8)) grass.push({ x, y }); }
    if (grass.length >= 4) out.push({ id: t.id, x: t.x, y: t.y + 0.9, grass, hut });
  }
  if (typeof _gsea6 === 'function' && _gsea6()) return yield* _gflkHigh(out);
  return out;
}
/** Layout 6 has real hills: the wide open grass under any mountain keeps a flock too (the kind of land decides, never its name). The fells
 *  come first, then the farms' own; flocks keep well apart. */
function* _gflkHigh(farms) {
  const out = []; let M = []; try { M = (gardenIslandData().landforms || []).filter(l => l && l.kind === 'mountain' && l.polygon && l.polygon.length > 2); } catch (e) { M = []; }
  for (const l of M) {
    let cx = 0, cy = 0; for (const p of l.polygon) { cx += p[0]; cy += p[1]; } cx /= l.polygon.length; cy /= l.polygon.length; let R = 0; for (const p of l.polygon) R = Math.max(R, Math.hypot(p[0] - cx, p[1] - cy));
    const room = (x, y, k) => { if (!_gwFree(x, y)) return false; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (!_gwFree(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8)) return false; } return true; };   // (quick: somewhere to stand, all round)
    const grassy = (x, y) => { let g = ''; try { g = gardenTerrainAt(x, y); } catch (e) { g = ''; } return g === 'open-grass' || g === 'snow' || g === 'slope'; };   // (slow: what the ground is, so only for the few that are left)
    const tries = []; for (let r = R + 3; r <= R + 15; r += 3) for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + r, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!room(x, y, 2.2)) continue; const pts = [];
      for (let q = 1.5; q <= GFLK.range; q += 1.25) for (let j = 0; j < 12; j++) { const b = j / 12 * Math.PI * 2 + q, gx = x + Math.cos(b) * q, gy = y + Math.sin(b) * q * 0.85; if (!(j & 3)) yield; if (room(gx, gy, 0.9)) pts.push({ x: gx, y: gy }); }
      if (pts.length >= 14) tries.push({ x, y, pts }); }
    tries.sort((p, q) => q.pts.length - p.pts.length || p.x - q.x); let best = null;   // (a wide clearing on its skirts: the one with the most room round it that is grass)
    for (const T of tries.slice(0, 6)) { yield; if (!grassy(T.x, T.y)) continue; try { if (typeof gardenZoneLockAt === 'function' && gardenZoneLockAt(Math.floor(T.x), Math.floor(T.y))) continue; } catch (e) { /* open */ } const grass = T.pts.filter(p => grassy(p.x, p.y)); if (grass.length >= 14) { best = { id: 'fell-' + l.id, x: T.x, y: T.y, grass, hut: false, fell: true }; break; } }
    if (best && !out.some(o => Math.hypot(o.x - best.x, o.y - best.y) < 22)) out.push(best);
  }
  out.sort((a, b) => b.grass.length - a.grass.length); return out.slice(0, 4).concat(farms.filter(f => f.grass.length >= 6).slice(0, 2));
}
function _gflkReady() {
  let key = ''; try { key = String(gardenIslandData().id) + '|' + (typeof _gks !== 'undefined' ? String(_gks.key) : '') + '|' + _gdToday(); } catch (e) { return false; }
  if (_gflk.key === key) return true;
  if (!_gflk.job || _gflk.job.key !== key) _gflk.job = { key, it: _gflkHomes() };   // (where the flocks graze is looked for a little at a time)
  const t0 = performance.now(); let q; do q = _gflk.job.it.next(); while (!q.done && performance.now() - t0 < 3); if (!q.done) { _gflk.frameT = 0; return false; }
  _gflk.job = null; _gflk.key = key; _gflkClear();
  const six = typeof _gsea6 === 'function' && _gsea6(); _gflk.flocks = q.value.slice(0, six ? 6 : 2);
  return true;
}
function _gflkClear() { for (const S of _gflk.sheep) { try { S.spr.remove(); } catch (e) { /* gone */ } } for (const L of _gflk.lambs) { try { if (L.spr) L.spr.remove(); } catch (e) { /* gone */ } } _gflk.sheep = []; _gflk.lambs = []; if (_gflk.garden) { try { _gflk.garden.spr.remove(); } catch (e) { /* gone */ } _gflk.garden = null; } }

/* ---------- the sheep: grazing, on a wander from the day and the clock ---------- */
function _gflkSheepSvg(k, dark) {
  const wool = dark ? '#5a5048' : '#f2eee4', woolDk = dark ? '#3a3430' : '#d8d2c4', face = dark ? '#2a2420' : '#3a3430';
  return `<g class="gsf-sheep" transform="scale(${k})"><ellipse cx="0" cy="1" rx="17" ry="4" fill="#1a1408" opacity=".22"/>`
    + `<path d="M-8 -4v6M-3 -4v6M5 -4v6M10 -4v6" stroke="${face}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<g class="gsf-body"><ellipse cx="0" cy="-11" rx="15" ry="9.5" fill="${woolDk}"/><ellipse cx="-1" cy="-13" rx="13.5" ry="8.4" fill="${wool}"/>`
    + [[-8, -17], [-1, -19], [6, -17], [-11, -11], [9, -12], [2, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${wool}"/>`).join('')
    + `<path d="M-6 -18q4 -3 9 -1" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".7"/></g>`
    + `<g class="gsf-head" transform="translate(13 -12)"><ellipse cx="3" cy="2" rx="4.6" ry="6" fill="${face}" transform="rotate(-20)"/><ellipse cx="-1" cy="-3" rx="3.4" ry="2" fill="${face}" transform="rotate(-30)"/><circle cx="4" cy="-1" r=".9" fill="#f4f0e6"/><circle cx="1" cy="-5" r="3.2" fill="${wool}"/></g></g>`;
}
function _gflkLambSvg(shiver) {
  return `<g class="gsf-lamb"><ellipse cx="0" cy="1" rx="11" ry="3" fill="#1a1408" opacity=".22"/><path d="M-5 -3v5M-1 -3v5M3 -3v5M6 -3v5" stroke="#3a3430" stroke-width="1.8" stroke-linecap="round"/><g class="${shiver ? 'gsf-shiver' : ''}"><ellipse cx="0" cy="-8" rx="9.5" ry="6.4" fill="#f6f2ea"/>${[[-5, -12], [0, -13], [5, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#faf8f2"/>`).join('')}<g transform="translate(9 -10)"><ellipse cx="2" cy="1" rx="3.4" ry="4.2" fill="#3a3430" transform="rotate(-18)"/><ellipse cx="-1.6" cy="-2.6" rx="2.6" ry="1.4" fill="#3a3430" transform="rotate(-40)"/><circle cx="2.6" cy="0" r=".7" fill="#f4f0e6"/></g></g></g>`;
}
function _gflkBoulderSvg() { return '<g><ellipse cx="0" cy="2" rx="24" ry="5" fill="#1a1408" opacity=".25"/><path d="M-22 2Q-24 -14 -10 -20Q4 -26 16 -18Q26 -10 22 2Z" fill="#7a786c"/><path d="M-16 -10Q-6 -20 8 -18" stroke="#a8a698" stroke-width="2" fill="none" opacity=".7"/><path d="M-22 2Q0 6 22 2" stroke="#4a483e" stroke-width="2" fill="none" opacity=".6"/><path d="M-18 -2l-4 4M14 -4l5 5" stroke="#5a6a3a" stroke-width="2.4" stroke-linecap="round"/></g>'; }
/** Where a sheep is now: between two grass points of its flock, chosen by the clock's minute (the same on every screen). */
function _gflkSheepAt(F, i, now, out) {
  const slot = Math.floor(now / 40000), t = (now % 40000) / 40000, h0 = gardenHash('sheep|' + F.id + '|' + i + '|' + slot), h1 = gardenHash('sheep|' + F.id + '|' + i + '|' + (slot + 1));
  const a = F.grass[h0 % F.grass.length], b = F.grass[h1 % F.grass.length], walk = Math.max(0, Math.min(1, (t - 0.7) / 0.3)), e = walk * walk * (3 - 2 * walk);
  out.x = a.x + (b.x - a.x) * e; out.y = a.y + (b.y - a.y) * e; out.face = b.x >= a.x ? 1 : -1; out.walking = walk > 0 && walk < 1; out.graze = !out.walking && ((h0 >>> 5) % 3 !== 0);
  return out;
}
function _gflkSheepMake() {
  if (_gflk.sheep.length || typeof wdSprite !== 'function') return;
  let n = 0;
  for (const F of _gflk.flocks) for (let i = 0; i < (F.fell ? 5 : GFLK.perHome) && n < (_gflk.flocks.length > 2 ? 26 : GFLK.max); i++, n++) {
    const dark = gardenHash('sheepc|' + F.id + '|' + i) % 5 === 0, k = 0.92 + (gardenHash('sheepk|' + F.id + '|' + i) % 10) / 60;
    const S = { F, i, at: { x: F.x, y: F.y }, off: { x: 0, y: 0 }, face: 1, k, dark, spr: null, key: '' };
    S.spr = wdSprite({ id: 'gsf-sheep-' + F.id + '-' + i, svg: _gflkSheepSvg(k, dark), x: F.x, y: F.y, lift: 0, update: (dt, sp) => _gflkSheepStep(S, sp, dt) });
    _gflk.sheep.push(S);
  }
}
function _gflkSheepStep(S, sp, dt) {
  const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), p = _gflkSheepAt(S.F, S.i, now, S.at);   // clock-ok: the shared wander
  // shy of you: a step or two away while you are close, back when you go
  let nx = _gw.px, ny = _gw.py; if (typeof _gll !== 'undefined' && _gll.actors.size) for (const A of _gll.actors.values()) if (!A.me && Number.isFinite(A.x) && Math.hypot(p.x + S.off.x - A.x, p.y + S.off.y - A.y) < Math.hypot(p.x + S.off.x - nx, p.y + S.off.y - ny)) { nx = A.x; ny = A.y; }   // (whoever is nearest: a friend sees it step back from you)
  const dx = p.x + S.off.x - nx, dy = p.y + S.off.y - ny, d = Math.hypot(dx, dy);
  const shy = d < 1.6 && d > 0.01, wx = shy ? S.off.x + dx / d * (1.6 - d) : S.off.x * 0.98, wy = shy ? S.off.y + dy / d * (1.6 - d) * 0.7 : S.off.y * 0.98, k = Math.min(1, dt * 3);   // (numbers, no object a frame)
  if (_gflk.carry && S.i === 0 && _gflk.carry.L.F === S.F && Math.hypot(p.x - _gw.px, p.y - _gw.py) < 13 && d > 1.15) { const s = Math.min(d - 1.1, dt * 2.6); S.off.x -= dx / d * s; S.off.y -= dy / d * s; }   // (its mother has heard it: she comes after you, close behind, all the way home)
  else { S.off.x += (wx - S.off.x) * k; S.off.y += (wy - S.off.y) * k; }
  sp.x = p.x + S.off.x; sp.y = p.y + S.off.y;
  if (!sp.node) return;
  if (S.node !== sp.node) { S.node = sp.node; S.head = sp.node.querySelector('.gsf-head'); S.inner = sp.node.querySelector('.gsf-sheep'); S.key = ''; }   // (its parts, found once for each drawing of it)
  const g = typeof gardenMotionOn !== 'function' || gardenMotionOn(), head = S.head;
  const key = (p.face < 0 ? 'l' : 'r') + (p.graze && g ? Math.floor(now / 700) % 2 : 'u');
  if (key !== S.key) {
    S.key = key;
    const flip = p.face < 0 ? 'scale(-1 1) ' : '', inner = S.inner; if (inner) inner.setAttribute('transform', flip + 'scale(' + S.k + ')');
    if (head) head.setAttribute('transform', p.graze && key.slice(1) === '1' ? 'translate(14 -4) rotate(38)' : p.graze ? 'translate(14 -6) rotate(24)' : 'translate(13 -12)');
  }
}

/* ---------- the lambs in the fog ---------- */
/** Today's fog hunt at a flock: how many lambs (one each for the people here when the fog began, four at most), where each hides. */
function _gflkHuntFor(F) {
  let n = 1; try { if (typeof _gll !== 'undefined' && _gll.actors) n = Math.min(GFLK.lambMax, 1 + [..._gll.actors.values()].filter(A => A && !A.me).length); } catch (e) { n = 1; }
  const day = gardenDay(), band = (gardenHere().tod || 'dawn'), lambs = [];
  const far = [];
  for (let r = 5; r <= 12; r += 1.5) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r * 0.3, x = F.x + Math.cos(a) * r, y = F.y + Math.sin(a) * r * 0.8; if (_gflkClearing(x, y, 1.8) && _gflkClearing(x + 0.6, y, 1)) far.push({ x, y }); }   // (out in the open, where it can be seen when you find it: never under a crown)
  if (!far.length) return null;
  for (let k = 0; k < n; k++) { const p = far[gardenHash('lamb|' + F.id + '|' + day + '|' + band + '|' + k) % far.length]; if (lambs.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 2)) continue; lambs.push({ n: k + 1, x: p.x, y: p.y, F, home: false, spr: null, rock: null }); }
  return { F, day, band, lambs, t0: performance.now() };
}
function _gflkHuntBegin(F) {
  if (_gflk.hunt) return;
  const H = _gflkHuntFor(F); if (!H || !H.lambs.length) return;
  _gflk.hunt = H;
  for (const L of H.lambs) {
    if (gpGet('sea.lamb.' + H.day + '.' + H.band + '.' + L.n, 0)) { L.home = true; continue; }
    L.rock = wdSprite({ id: 'gsf-rock-' + L.n, svg: _gflkBoulderSvg(), x: L.x + 0.55, y: L.y + 0.12, lift: 0 });
    L.spr = wdSprite({ id: 'gsf-lamb-' + L.n, svg: _gflkLambSvg(true), x: L.x, y: L.y, lift: 0, update: (dt, sp) => { if (sp.node && (typeof gardenMotionOn !== 'function' || gardenMotionOn())) { const s = sp.node.querySelector('.gsf-shiver'), v = 'translate(' + (Math.sin(performance.now() / 45) * 0.5).toFixed(2) + ' 0)'; if (s && s._v !== v) { s._v = v; s.setAttribute('transform', v); } } } });
  }
  if (H.lambs.every(L => L.home)) { _gflk.hunt = null; return; }
  try { gardenMessage('“A lamb’s wandered off in this,” says a voice through the fog. “Hark: you can hear it.”', { ms: 6400 }); } catch (e) { /* quiet */ }
}
function _gflkHuntEnd(quiet) {
  const H = _gflk.hunt; if (!H) return;
  for (const L of H.lambs) { try { if (L.spr) L.spr.remove(); if (L.rock) L.rock.remove(); } catch (e) { /* gone */ } L.spr = null; L.rock = null; }
  if (_gflk.carry) { try { if (_gflk.carry.held) _gflk.carry.held.remove(); } catch (e) { /* gone */ } _gflk.carry = null; }
  _gflk.hunt = null; _gsi.lamb = false;
  if (!quiet && H.lambs.some(L => !L.home)) { try { gardenMessage('The fog lifts. Out on the grass a farmer laughs: “Found it myself. It was eating my hat.”', { ms: 6000 }); } catch (e) { /* quiet */ } }
}
/** A small bleat from the nearest lamb still out, panned to where it is (only with the garden's sounds on). */
function _gflkBleat(L) {
  try {
    if (typeof _gmG !== 'function' || !_gmG().prefs.sounds) return;
    const ac = gardenAudioContext(); if (!ac) return;
    const out = typeof gardenSoundOut === 'function' ? gardenSoundOut(ac) : ac.destination, p = ac.createStereoPanner ? ac.createStereoPanner() : null, d = Math.hypot(L.x - _gw.px, L.y - _gw.py);
    const cam = _gw.cam, W = GARDEN_WORLD; if (p) { p.pan.value = gardenPanOf(L.x, L.y, cam && cam.w ? Math.max(-0.9, Math.min(0.9, ((L.x * W.cellW - cam.x) / cam.w) * 2 - 1)) : 0); p.connect(out); }
    const vol = 0.05 * Math.max(0.2, Math.min(1, 1.3 - d / 14)), t0 = ac.currentTime + 0.02;
    const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(620, t0); o.frequency.linearRampToValueAtTime(560, t0 + 0.5); lfo.frequency.value = 9; lg.gain.value = 26; lfo.connect(lg); lg.connect(o.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    o.connect(lp); lp.connect(g); g.connect(p || out); o.start(t0); lfo.start(t0); o.stop(t0 + 0.65); lfo.stop(t0 + 0.65);
  } catch (e) { /* no sound, no matter */ }
}
/* the prompts: pick up a lamb you are by; put it back by the flock */
if (typeof gartActNearby === 'function') {
  const _gflkNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gflkNear0(), H = _gflk.hunt;
    try {
      if (H && typeof _gw !== 'undefined' && _gw.on && !_gw.boat) {
        if (_gflk.carry) { if (Math.hypot(H.F.x - _gw.px, H.F.y - _gw.py) < GFLK.home) rows.unshift({ key: 'gsf-home', act: 'carry', name: 'the flock', x: H.F.x, y: H.F.y, stand: null, deg: null, lift: 0, src: 'gsf', words: 'Put the lamb back with its mother', run: () => _gflkPutBack() }); }
        else for (const L of H.lambs) if (!L.home && !_gflk.taken.has(L.n) && L.spr && Math.hypot(L.x - _gw.px, (L.y - _gw.py) * 1.3) < GFLK.pick + 0.4) rows.unshift({ key: 'gsf-lamb-' + L.n, act: 'carry', name: 'the lamb', x: L.x, y: L.y, stand: { x: L.x - 0.7, y: L.y + 0.1 }, deg: 0, lift: 0, src: 'gsf', words: 'Pick up the lamb', run: () => _gflkPickUp(L) });
      }
    } catch (e) { /* none */ }
    return rows;
  };
}
function _gflkPickUp(L) {
  if (_gflk.carry || L.home) return false;
  if (L.spr) { L.spr.remove(); L.spr = null; }
  _gflk.carry = { L, held: wdSprite({ id: 'gsf-held', svg: '<g transform="translate(0 -26) scale(.9)">' + _gflkLambSvg(false) + '</g>', x: _gw.px, y: _gw.py, lift: 0, update: (dt, sp) => { sp.x = _gw.px + 0.22 * (_gw.face || 1); sp.y = _gw.py + 0.02; sp.z = _gw.py + 0.05; } }) };
  try { gardenSfx('pick'); } catch (e) { /* quiet */ }
  try { gardenMessage('You scoop up the lamb. It is cold and damp and very glad of you. Back to the flock.', { ms: 4600 }); } catch (e) { /* quiet */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  return true;
}
function _gflkPutBack() {
  const C = _gflk.carry, H = _gflk.hunt; if (!C || !H) return false;
  const L = C.L; L.home = true; try { C.held.remove(); } catch (e) { /* gone */ } _gflk.carry = null;
  if (coHere()) {
    try { gpSet('sea.lamb.' + H.day + '.' + H.band + '.' + L.n, 1); const n = (Number(gpGet('sea.lambs', 0)) | 0) + 1; gpSet('sea.lambs', n); _grGive('sea.lamb.' + H.band, { 'mat:timber': 1, x: 3 }); if (n === 3) setTimeout(() => { try { gardenToast('Three lambs home! One of the flock comes to live in your garden.', { icon: 'heart', timeout: 7000 }); } catch (e) { /* quiet */ } }, 2400); } catch (e) { /* later */ }
    try { gardenLifeFound('k', 'fleece-tuft', { userAction: true }); } catch (e) { /* later */ }
  }
  try { gardenSfx('cheer'); gardenMessage('The lamb runs straight to its mother and sets about having breakfast. The farmer gives you a bundle of fencing stakes for your trouble.', { ms: 6000 }); } catch (e) { /* quiet */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  if (H.lambs.every(q => q.home)) setTimeout(() => _gflkHuntEnd(true), 4000);
  return true;
}
/* (what you carry goes on the wire with what you are doing, so a friend's copy of the lamb leaves its spot; theirs comes in the same way) */
if (typeof _gadBody === 'function') {
  const _gflkBody0 = _gadBody;
  _gadBody = function () { const b = _gflkBody0(); if (b && _gflk.carry && !b.i) { b.i = 'lamb-' + _gflk.carry.L.n; b.h = 'lamb'; } return b; };   // eslint-disable-line no-func-assign
}
if (typeof gartActDoingIn === 'function') {
  const _gflkIn0 = gartActDoingIn;
  gartActDoingIn = function (A, ev) {   // eslint-disable-line no-func-assign
    try { const m = ev && /^lamb-(\d)$/.exec(String(ev.i || '')); if (A && m) { _gflk.taken.set(Number(m[1]), A.w); const H = _gflk.hunt, L = H && H.lambs.find(q => q.n === Number(m[1])); if (L && L.spr) { L.spr.remove(); L.spr = null; } } } catch (e) { /* only a note */ }
    return _gflkIn0(A, ev);
  };
}
/* the keepsake, once */
try { if (typeof GL_KEEPSAKE !== 'undefined' && !GL_KEEPSAKE.has('fleece-tuft')) GL_KEEPSAKE.set('fleece-tuft', Object.freeze({ id: 'fleece-tuft', name: 'A tuft of a lost lamb’s fleece', c: '#f2eee4', kind: 'fluff', hint: 'From a lamb you carried home through the fog.', museum: true, sea: true })); } catch (e) { /* the shelf without it */ }

/* ---------- each frame: the sheep, the hunt, the fog round you on the grass, the garden's own lamb ---------- */
function _gflkFrame(dt) {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  const now = performance.now(); if (now - _gflk.frameT < 250) return; _gflk.frameT = now;
  if (!_gflkReady()) return;
  _gflkSheepMake();
  _gflkGardenLamb();
  const fog = typeof gardenSeaFogOn === 'function' && gardenSeaFogOn(), H = _gflk.hunt;
  if (H && (!fog || H.day !== _gdToday())) { _gflkHuntEnd(false); return; }
  if (!H && fog && !_gw.boat) { for (const F of _gflk.flocks) if (Math.hypot(F.x - _gw.px, F.y - _gw.py) < GFLK.near) { _gflkHuntBegin(F); break; } }
  if (_gflk.hunt) {
    const Hh = _gflk.hunt, out = Hh.lambs.filter(L => !L.home && !_gflk.taken.has(L.n));
    _gsi.lamb = Math.hypot(Hh.F.x - _gw.px, Hh.F.y - _gw.py) < GFLK.near + 6;
    if (_gsi.lamb && typeof gardenSeaVeil === 'function') gardenSeaVeil(GFLK.veil);
    if (out.length && now - _gflk.bleatT > 5600) { _gflk.bleatT = now; let best = out[0], bd = 1e9; for (const L of out) { const d = Math.hypot(L.x - _gw.px, L.y - _gw.py); if (d < bd) { bd = d; best = L; } } if (!_gflk.carry) _gflkBleat(best); }
  }
}
wdMod({ id: 'sea-fells', fun: false, visit: true, frame(dt) { try { _gflkFrame(dt); } catch (e) { console.error('[garden fells]', e); } }, end() { _gflkHuntEnd(true); _gflkClear(); _gflk.key = ''; } });
/** Three lambs home: a lamb of your own grazes near your garden's arrival point (on a visit, your friend's, from their `l`). */
function _gflkGardenLamb() {
  let n = 0; try { const m = gardenHere(); if (m.visit) { const s = typeof _gdvSnap === 'function' ? _gdvSnap() : null, c = s && typeof gardenSeaSnapClean === 'function' ? gardenSeaSnapClean(s.sea) : null; n = c && c.l ? c.l : 0; } else n = Number(gpGet('sea.lambs', 0)) | 0; } catch (e) { n = 0; }
  if (n < 3) { if (_gflk.garden) { try { _gflk.garden.spr.remove(); } catch (e) { /* gone */ } _gflk.garden = null; } return; }
  if (_gflk.garden) return;
  let st = null; try { st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start; } catch (e) { st = null; }
  if (!st) return;
  const grass = []; for (let r = 3; r <= 7; r += 1) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = st.x + Math.cos(a) * r, y = st.y + Math.sin(a) * r * 0.7; let g = ''; try { g = gardenTerrainAt(x, y); } catch (e) { g = ''; } if ((g === 'open-grass' || g === 'snow') && (typeof _gwFree !== 'function' || _gwFree(x, y))) grass.push({ x, y }); }
  if (grass.length < 3) return;
  const F = { id: 'garden-lamb', x: st.x, y: st.y, grass }, G = { F, i: 0, at: { x: st.x, y: st.y }, off: { x: 0, y: 0 }, face: 1, k: 0.62, dark: false, key: '' };
  G.spr = wdSprite({ id: 'gsf-garden-lamb', svg: _gflkSheepSvg(0.62, false), x: grass[0].x, y: grass[0].y, lift: 0, update: (dt, sp) => _gflkSheepStep(G, sp, dt) });
  _gflk.garden = G;
}
