/* ============================================================
   THE FAIR'S GAMES WITH OTHERS (FUN-ROADMAP Phase 7, step 2), built on the vale's own games engine (94-garden-wonder-folk3-1games.js:
   valeGameAdd; VALE_GAMES rows 'legs' and 'tug'), so gathering, the countdown, the chip, the podium, the folk's memories, friends joining
   in and each person's rewards are the engine's, not new. On the fair's open days only; Mrs Tumble starts them, or the programme.
   - THE THREE-LEGGED RACE: tied at the ankle with your partner (a friend who joined, else Pip, who keeps the beat for you to follow),
     along the longest straight run of open ground near the fair (found from the walker's own grid: no place named). Left, right, left:
     a step counts when it is the right foot and lands within FAIR_LEGS.tap seconds of your partner's; out of step, you both tumble into
     the grass for a moment. The host keeps the pair's place along the course; a guest only says which foot.
   - TUG OF WAR: you (and any friends who join) against three of the vale's folk, on a pitch of open ground by the fair. A drum beats twice
     a second; pull on the beat (within FAIR_TUG.window seconds of it) and the knot comes your way; the folk pull steadily. Best of three
     pulls, each won when the knot crosses your chalk mark; the losers sit down in the straw. The beat comes from the shared clock, so
     every screen hears it at once; a guest says only whether its pull was on the beat, and friends are trusted.
   Prizes: the race's ribbon and the tug's knot, once a fair each, on each person's own computer (the engine's `best` hook runs there);
   everything else is the engine's own (XP, friendship with the folk you played with, a material for the day's first win).
   Controls: the arrow keys or A and D for your feet, a click or Space to pull; or the strip's buttons. Escape leaves.
   ============================================================ */
const _gfr = { strip: null, keys: false, mode: '', sent: 0 };
/** The fair's middle: what step 1 stood on its grounds (the yard and the Show are not part of it). */
function _gfrMid() {
  const rows = _gfa.rows.filter(r => !r.aboard && !(FAIR_PIECE.get(r.piece) || {}).spiral && FAIR_PIECE.get(r.piece));
  if (!rows.length) return null;
  return { x: rows.reduce((s, r) => s + r.x, 0) / rows.length, y: rows.reduce((s, r) => s + r.y - r.h / 2, 0) / rows.length };
}
/** A straight lane of open ground near the fair: rows of cells, left to right, every cell free for two side by side, dry and walked to
 *  from the arrival point; the longest (to `max`), then the nearest the fair. { y, x0, x1 } cell middles, or null. */
function _gfrLane(min, max, near) { return (_gfrFar() > 100 && (_gfrLaneAt(min, max, near, _gfrHid) || _gfrLaneAt(min, max, near, _gfrBeside))) || _gfrLaneAt(min, max, near, false); }
/** Would a stall stand between you and somebody here? (the 3D eye looks over the stalls from the front) */
function _gfrHid(x, y) { for (const r of _gfa.rows) if (!r.aboard && Math.abs(x - r.x) < r.w / 2 + 0.5 && r.y > y && r.y - r.h < y + 4) return true; const M = _gfa.moor; if (M && M.path && Math.abs(x - M.x) < 4.5 && M.y > y - 1 && M.y < y + 6.5) return true; for (const t of _gfrTrees()) if (Math.abs(x - t[0]) < 1.5 && t[1] > y - 0.5 && t[1] < y + 5.5) return true; return false; }
/** Right behind or in front of a stall (the next best: at least nobody pulls behind the organ). */
function _gfrBeside(x, y) { for (const r of _gfa.rows) if (!r.aboard && Math.abs(x - r.x) < r.w / 2 + 0.4 && r.y > y - 1.5 && r.y - r.h < y + 1.2) return true; return false; }
let _gfrTreeRows = null;
function _gfrTrees() { if (_gfrTreeRows) return _gfrTreeRows; const out = []; try { const T = GardenIslandLayout.data.things; for (const r of T.rows) if (!r[4] && /^tree-/.test(T.kinds[r[0]])) out.push([r[1], r[2]]); } catch (e) { return []; } return (_gfrTreeRows = out); }
function _gfrLaneAt(min, max, near, seen) {
  const W = GARDEN_WORLD, runs = [];
  const free = (x, y) => (typeof _gwFree !== 'function' || _gwFree(x, y)) && !gardenWaterContainsPoint(x, y);
  for (let dy = -10; dy <= 10; dy++) {
    const y = Math.floor(near.y) + dy + 0.5; if (y < 1.5 || y > W.rows - 1.5) continue;
    let run = null;
    for (let dx = -26; dx <= 27; dx++) {
      const x = Math.floor(near.x) + dx + 0.5;
      const ok = dx < 27 && x > 1.5 && x < W.cols - 1.5 && !(seen && seen(x, y)) && free(x, y) && free(x, y - 0.34) && free(x, y + 0.34) && (typeof gardenReachableFromArrival !== 'function' || gardenReachableFromArrival(Math.floor(x), Math.floor(y))) && !(typeof gardenAffordOverlap === 'function' && gardenAffordOverlap(x, y, 0.05));
      if (ok) { if (!run) run = { x0: x, n: 0 }; run.n++; } else { if (run && run.n >= min) runs.push({ y, x0: run.x0, n: run.n }); run = null; }
    }
  }
  let best = null, bs = -1e9;
  for (const r of runs) { const n = Math.min(max, r.n), xm = r.x0 + (r.n - 1) / 2, s = n * 3 - Math.hypot(xm - near.x, (r.y - near.y) * 1.3); if (s > bs) { bs = s; best = r; } }
  if (!best) return null;
  const n = Math.min(max, best.n), xa = best.x0, xb = best.x0 + best.n - 1, s0 = Math.max(xa, Math.min(xb - n + 1, Math.round(near.x - n / 2) + 0.5));
  return { y: best.y, x0: s0, x1: s0 + n - 1 };
}
/** Can a fair game be played now: '' or why not (the engine never offers one that says why). */
function _gfrCan(game) {
  const P = _gfa.P; if (!P || P.phase !== 'open') return 'That is a fair day game: the fair is not open.';
  const mid = _gfrMid(); if (!mid || Math.hypot(_gw.px - mid.x, _gw.py - mid.y) > 26) return 'That is played at the fair, on the fair ground.';
  if (game === 'legs' && !_gfrLane(FAIR_LEGS.minLen, FAIR_LEGS.maxLen, mid)) return 'There is no straight run of open ground by the fair for a race.';
  if (game === 'legs') { let friend = false; try { friend = typeof _gll !== 'undefined' && _gll.actors && [..._gll.actors.values()].some(A => A && !A.me); } catch (e) { friend = false; } if (!friend && !(typeof gardenFolkFree === 'function' && gardenFolkFree('pip', 'game'))) return 'You need a partner for that: Pip, or a friend.'; }
  if (game === 'tug') { if (!_gfrLane(8, 9, mid)) return 'There is no room by the fair for a tug of war.'; if (_gfrTuggers(mid).length < 3) return 'Not enough of the folk are about for a tug of war.'; }
  return '';
}
/** How far off the folk may be and still come for a fair game: on the big map they are often at its other end, and it is fair day. */
function _gfrFar() { return typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6 ? 400 : 48; }
/** Whoever is a long way off and out of sight was already on the road to the fair: they come in from a few cells away. */
function _gfrBring(R) {
  if (_gfrFar() < 100 || typeof _vfr === 'undefined') return;
  R.folk.forEach((id, k) => {
    const V = (_vfr.list || []).find(q => q.id === id); if (!V || (V.x != null && Math.hypot(V.x - R.at.x, V.y - R.at.y) < 20)) return;
    for (const [dx, dy] of [[9, 0], [-9, 0], [7, 5], [-7, 5], [8, -4], [-8, -4], [0, 7]]) { const p = { x: R.at.x + dx + k * 0.8, y: R.at.y + dy }; if (!_gwFree(p.x, p.y) || Math.hypot(p.x - _gw.px, p.y - _gw.py) < 3) continue; V.x = p.x; V.y = p.y; V.path = null; V.pathFor = ''; V.inside = false; break; }
  });
}
function _gfrTuggers(mid) {
  const out = [];
  try { for (const V of (typeof _vfr !== 'undefined' && _vfr.list) || []) { if (!valeGamePlays(V.id, 'tug') || !gardenFolkFree(V.id, 'game')) continue; const d = Math.hypot(V.x - mid.x, V.y - mid.y); if (d < _gfrFar()) out.push({ id: V.id, d }); } } catch (e) { /* none */ }
  return out.sort((a, b) => a.d - b.d).map(o => o.id).filter((id, i, a) => valeGameFolkOk(a.slice(0, i + 1))).slice(0, 3);
}
/** Mrs Tumble's card and the programme: the fair's two games, when they can be played. */
function gardenFairRaceActs() {
  const out = [];
  if (typeof gardenValeGameStart !== 'function' || (typeof gardenGameBusy === 'function' && gardenGameBusy())) return out;
  if (!_gfrCan('legs')) out.push({ label: 'The three-legged race', run: () => { wdTalkClose(true); gardenValeGameStart('legs', { by: typeof gardenFolkFree === 'function' && gardenFolkFree('pip', 'game') ? 'pip' : '' }); } });
  if (!_gfrCan('tug')) out.push({ label: 'Tug of war', run: () => { wdTalkClose(true); const mid = _gfrMid(); gardenValeGameStart('tug', { folk: mid ? _gfrTuggers(mid) : [] }); } });
  return out;
}
/* ---------- the lane's drawings: a start line and a finish tape, chalk marks and straw for the tug ---------- */
function _gfrPostSvg(c) { return _gfPole(0, -26, 0, '#8a6a46', 2.2) + GART.P('#26303a', GART.ell(0.6, 0.6, 3, 1), 0.2) + `<g class="gfa-flag">${GART.P(c, 'M0.8 -26l9 2.8l-9 3z')}</g>`; }
function _gfrLaneDraw(list, L, kind) {
  const add = (o) => { const S = wdSprite(Object.assign({ still: true, hit: 0, lift: 0, update() { } }, o)); list.push(S); return S; };
  if (kind === 'legs') {
    for (const [x, c] of [[L.a, GFA_PAL.gold], [L.b, GFA_PAL.red]]) { add({ id: 'gfr-post-' + x + 'a', x, y: L.y - 0.62, svg: _gfrPostSvg(c) }); add({ id: 'gfr-post-' + x + 'b', x, y: L.y + 0.62, svg: _gfrPostSvg(c) }); }
    // the finish tape between its posts, and a chalk line at the start
    add({ id: 'gfr-tape', x: L.b, y: L.y + 0.6, z: L.y + 0.62, svg: GART.S('#f6ecd6', 1.6, `M0 -${(1.24 * GARDEN_WORLD.cellH + 14).toFixed(1)}q2 ${(0.62 * GARDEN_WORLD.cellH).toFixed(1)} 0 ${(1.24 * GARDEN_WORLD.cellH).toFixed(1)}`, 0.95) });
    add({ id: 'gfr-chalk', x: L.a, y: L.y + 0.6, ground: true, svg: GART.S('#f4f4ec', 2.2, `M0 0V-${(1.2 * GARDEN_WORLD.cellH).toFixed(1)}`, 0.7) });
  } else {
    const cw = GARDEN_WORLD.cellW;
    for (const dx of [-FAIR_TUG.mark, FAIR_TUG.mark]) add({ id: 'gfr-mark' + dx, x: L.mid + dx, y: L.y + 0.45, ground: true, svg: GART.S('#f4f4ec', 2.4, 'M0 0V-22', 0.72) });
    for (const sx of [-1, 1]) { const x = L.mid + sx * 3.7; add({ id: 'gfr-straw' + sx, x, y: L.y + 0.3, ground: true, svg: GART.P('#26303a', GART.ell(0, 1, 26, 5), 0.14) + GART.P('#d8b85a', GART.ell(0, -1, 24, 5.4), 0.85) + GART.S('#b8943a', 0.8, 'M-18 -2l6 -3M-6 0l5 -4M6 -1l6 -3M14 1l5 -3', 0.8) }); }
    void cw;
  }
}
/** The rope and its knot (moves by transform only: the knot's place along the pitch). */
function _gfrRopeSvg() {
  const A = GART, cw = GARDEN_WORLD.cellW, half = 3.2 * cw;
  return A.S('#6a5236', 3.4, `M${-half} -30Q0 -26 ${half} -30`, 0.95) + A.S('#c8b48a', 2, `M${-half} -30.6Q0 -26.6 ${half} -30.6`, 0.95) + `<g class="gfr-knot">${A.P('#c8453a', A.circ(0, -28.4, 3.4))}${A.P('#c8453a', 'M-1 -27l-2 7l1.6 -1l1.2 1.6zM1 -27l2 7l-1.6 -1l-1.2 1.6z')}</g>`;
}
/* ---------- the strip: your feet, or the pull, with the keys ---------- */
function _gfrStrip(mode, line) {
  _gfrStripOff(); _gfr.mode = mode;
  const box = typeof _gw !== 'undefined' && _gw.box; if (!box) return;
  const el = document.createElement('div'); el.className = 'gfa-play gfr-strip'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', mode === 'legs' ? 'Your feet' : 'Pull');
  el.innerHTML = `<p class="gfa-play-how"></p><div class="gfr-beat" aria-hidden="true"><i></i></div><div class="gfa-play-go"></div>`;
  el.querySelector('.gfa-play-how').textContent = line || '';
  const go = el.querySelector('.gfa-play-go');
  const btn = (label, run, primary) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm ' + (primary ? 'btn-primary' : 'btn-ghost'); b.textContent = label; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); run(); }); go.appendChild(b); return b; };
  if (mode === 'legs') { btn('Left foot', () => _gfrPress(0), true); btn('Right foot', () => _gfrPress(1), true); }
  else btn('Pull!', () => _gfrPress(1), true);
  el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  box.appendChild(el); _gfr.strip = el;
  if (!_gfr.keys) { _gfr.keys = true; document.addEventListener('keydown', _gfrKey, true); }
}
function _gfrStripOff() { if (_gfr.strip) { try { _gfr.strip.remove(); } catch (e) { /* gone */ } _gfr.strip = null; } _gfr.mode = ''; }
function _gfrSay(t) { const el = _gfr.strip && _gfr.strip.querySelector('.gfa-play-how'); if (el && el.textContent !== t) el.textContent = t; }
function _gfrKey(ev) {
  if (!_gfr.strip || !_gfr.strip.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
  const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const k = ev.key; let foot = -1;
  if (_gfr.mode === 'legs') { if (k === 'ArrowLeft' || k === 'a' || k === 'A') foot = 0; else if (k === 'ArrowRight' || k === 'd' || k === 'D') foot = 1; }
  else if (k === ' ' || k === 'e' || k === 'E' || k === 'Enter') foot = 1;
  if (foot < 0) { if (/^(w|s|W|S|a|d|A|D|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(k)) { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } return; }   // (no walking off the line)
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  _gfrPress(foot);
}
/** A press: the host judges its own; a guest sends it (friends are trusted). */
function _gfrPress(n) {
  const R = _vgm.R, G = _vgm.G;
  if (R && !R.over && R.phase === 'play' && (R.game === 'legs' || R.game === 'tug')) { if (R.game === 'legs') _gfrLegsTap(R, _vgMeSlot(), n); else _gfrTugTap(R, _vgMeSlot(), _gfrOnBeat() ? 1 : 2); return; }
  if (G && !G.over && G.phase === 2 && G.joined && (G.game === 'legs' || G.game === 'tug')) {
    if (performance.now() - _gfr.sent < 120) return; _gfr.sent = performance.now();
    try { gardenLiveFx('gm', 'act', { i: G.i, n: G.game === 'legs' ? n + 1 : (_gfrOnBeat() ? 1 : 2) }); } catch (e) { /* alone */ }
    try { gardenSfx('tick'); } catch (e) { /* quiet */ }
  }
}
/* ---------- the three-legged race ---------- */
function _gfrPt(L, along, side) { return { x: L.a + L.dir * Math.min(Math.abs(L.b - L.a), along), y: L.y + side * 0.34 }; }
function _gfrWalkMe(p) { try { if (Math.hypot(_gw.px - p.x, _gw.py - p.y) > 0.05) gardenWalkToPoint(p, null, { radius: 0.04 }); } catch (e) { /* stand */ } }
function _gfrTumbleMe() { try { gartActRun('tumble', null); } catch (e) { /* fine */ } }
function _gfrLegsTap(R, w, foot) {
  const D = R.data, now = performance.now(); if (!D.t0 || D.fin || now < D.tumbleTo) return;
  if (foot !== D.next) { _gfrLegsTumble(R, 'Wrong foot! You both go over.'); return; }
  if (D.pair[1] && String(D.pair[1]).startsWith('folk:')) {
    // with Pip: your step must land near one of Pip's beats (Pip marks time when you wait)
    const k = Math.round((now - D.beat0) / (FAIR_LEGS.beat * 1000)), tb = D.beat0 + k * FAIR_LEGS.beat * 1000;
    if (Math.abs(now - tb) <= FAIR_LEGS.beat * 360 && k > D.usedBeat) { D.usedBeat = k; _gfrLegsStride(R); }   // (with Pip a step must land within about a third of a beat of Pip's: the window for two people is wider, for the wire)
    else _gfrLegsTumble(R, 'Out of step with Pip! Over you go.');
    return;
  }
  // with a friend: both of you on the same foot within the window
  D.taps.set(String(w), now);
  const other = D.pair.find(q => String(q) !== String(w)), t2 = D.taps.get(String(other));
  if (t2 == null) return;
  const gap = Math.abs(now - t2);
  if (gap <= FAIR_LEGS.tap * 1000) { D.taps.clear(); _gfrLegsStride(R); }
  else if (gap <= FAIR_LEGS.tap * 2000) { D.taps.clear(); _gfrLegsTumble(R, 'Out of step! You both sit down hard.'); }
}
function _gfrLegsStride(R) {
  const D = R.data, L = D.L; D.along += FAIR_LEGS.stride; D.next ^= 1; D.strides++; R.dirty = true;
  for (const p of R.people.values()) if (D.pair.includes(p.w)) { p.score = Math.round(D.along * 100); p.n = 0; }
  try { gardenSfx('step'); } catch (e) { /* quiet */ }
  const len = Math.abs(L.b - L.a);
  if (D.pair.includes(_vgMeSlot())) _gfrWalkMe(_gfrPt(L, D.along, -1));
  const fid = D.pair[1] && String(D.pair[1]).startsWith('folk:') ? String(D.pair[1]).slice(5) : '';
  if (fid) { try { gardenFolkDrive(fid, { to: _gfrPt(L, D.along, 1), gait: 'w', speed: 150, by: 'game', noTalk: true, face: L.dir }); } catch (e) { /* fine */ } }
  if (D.along >= len - 0.01 && !D.fin) { D.fin = (performance.now() - D.t0) / 1000; for (const p of R.people.values()) if (D.pair.includes(p.w)) { p.done = true; p.fin = D.fin; p.score = Math.round(D.fin * 10); } try { gpTone([523, 659, 784]); } catch (e) { /* quiet */ } }
}
function _gfrLegsTumble(R, line) {
  const D = R.data; D.tumbleTo = performance.now() + FAIR_LEGS.tumbleMs; D.falls++; D.taps.clear(); D.next = 0; D.said = line; R.dirty = true;
  for (const p of R.people.values()) if (D.pair.includes(p.w)) p.n = 1;
  setTimeout(() => { for (const p of R.people.values()) if (D.pair.includes(p.w)) p.n = 0; R.dirty = true; }, FAIR_LEGS.tumbleMs);
  if (D.pair.includes(_vgMeSlot())) _gfrTumbleMe();
  const fid = D.pair[1] && String(D.pair[1]).startsWith('folk:') ? String(D.pair[1]).slice(5) : '';
  if (fid) { try { gardenFolkPose(fid, 'laugh'); setTimeout(() => { try { gardenFolkPose(fid, ''); } catch (e) { /* fine */ } }, FAIR_LEGS.tumbleMs); } catch (e) { /* fine */ } }
  // (Pip's beat starts again from the top once you are up)
  D.beat0 = D.tumbleTo + 400; D.usedBeat = -1;
}
function _gfrLegsCourse(L) { return [[0, Math.round(L.a * 10), Math.floor(L.y)], [0, Math.round(L.b * 10), Math.floor(L.y)]]; }   // (the row's cell: a guest adds the half back)
valeGameAdd('legs', {
  late: false,
  can() { return _gfrCan('legs'); },
  askAt() { return ''; },
  finding() { return 'Pacing out a straight run...'; },
  setup(R, cb) {
    const mid = _gfrMid() || R.at, L = _gfrLane(FAIR_LEGS.minLen, FAIR_LEGS.maxLen, mid);
    if (!L) { cb(false, 'There is no straight run of open ground by the fair for a race.'); return; }
    const fromLeft = Math.abs(L.x0 - _gw.px) <= Math.abs(L.x1 - _gw.px);
    R.data.L = { y: L.y, a: fromLeft ? L.x0 : L.x1, b: fromLeft ? L.x1 : L.x0, dir: fromLeft ? 1 : -1 };
    R.at = { x: R.data.L.a, y: L.y };
    _gfrLaneDraw(R.sprites, R.data.L, 'legs'); _gfrBring(R);
    cb(true);
  },
  gather(R) { const L = R.data.L; return R.folk.map(() => _gfrPt(L, 0, 1)); },
  ready(R) { const L = R.data.L; _gfrWalkMe(_gfrPt(L, 0, -1)); _gfrStrip('legs', 'Left, right, left: in step with your partner.'); for (const id of R.folk) { try { gardenFolkPose(id, 'ready', { x: L.b, y: L.y }); } catch (e) { /* fine */ } } },
  readyLine(R, secs) { return { line: 'Tied at the ankle. Left, right, left...', big: VF3_SAY.ready[Math.min(2, Math.floor(secs))] }; },
  go(R) {
    const D = R.data, people = [...R.people.values()].filter(p => !p.left);
    D.pair = people.length >= 2 ? [people[0].w, people[1].w] : [people.length ? people[0].w : _vgMeSlot(), 'folk:' + (R.folk[0] || '')];
    if (people.length < 2 && !R.folk[0]) D.pair = [D.pair[0], 'folk:'];
    D.along = 0; D.next = 0; D.taps = new Map(); D.tumbleTo = 0; D.fin = 0; D.t0 = performance.now(); D.beat0 = D.t0 + 900; D.usedBeat = -1; D.strides = 0; D.falls = 0; D.said = '';
    for (const p of R.people.values()) { p.done = !D.pair.includes(p.w); p.fin = 0; p.score = 0; }
  },
  tick(R, dt, now) {
    const D = R.data; if (!D.t0) return;
    // a pair member who walked away has untied: out
    if (D.pair.includes(_vgMeSlot()) && !D.fin) { const p = _gfrPt(D.L, D.along, -1); if (Math.hypot(_gw.px - p.x, _gw.py - p.y) > 3) { const me = R.people.get(_vgMeSlot()); if (me) { me.left = true; me.done = true; } D.fin = -1; } }
    // Pip's call on the beat
    if (String(D.pair[1]).startsWith('folk:') && !D.fin && now > D.beat0) { const k = Math.floor((now - D.beat0) / (FAIR_LEGS.beat * 1000)); if (k !== D.callK) { D.callK = k; D.call = (k + (D.usedBeat >= 0 ? 0 : 0)) % 2 === 0 ? 'Left!' : 'Right!'; } }
    if (_gfr.strip) _gfrSay(now < D.tumbleTo ? (D.said || 'Oof!') : D.fin ? 'Over the line!' : String(D.pair[1]).startsWith('folk:') ? `Pip: “${D.next ? 'Right' : 'Left'}!” Step with the beat.` : `Next: your ${D.next ? 'right' : 'left'} foot, with your partner.`);
    const beat = _gfr.strip && _gfr.strip.querySelector('.gfr-beat i'); if (beat && String(D.pair[1]).startsWith('folk:')) { const f = ((now - D.beat0) / (FAIR_LEGS.beat * 1000)) % 1; const on = f < 0.18 || f > 0.92 ? '1' : '0'; if (beat.dataset.on !== on) beat.dataset.on = on; }
  },
  act(R, w, ev) { const D = R.data; if (!D.pair || !D.pair.includes(w)) return false; const n = Number(ev.n) || 0; if (n < 1 || n > 2) return false; _gfrLegsTap(R, w, n - 1); return true; },
  line(R, me) { const D = R.data; if (!D.t0) return ''; if (!D.pair.includes(me)) return 'They’re off, tied together.'; return D.fin > 0 ? `Over the line in ${D.fin.toFixed(1)} s!` : `${Math.max(0, Math.round((Math.abs(D.L.b - D.L.a) - D.along) * 10) / 10)} cells to go.${D.falls ? ' Tumbles: ' + D.falls + '.' : ''}`; },
  big(R) { const D = R.data; return D.t0 && !D.fin ? ((performance.now() - D.t0) / 1000).toFixed(1) : ''; },
  done(R) { const D = R.data; return !!D.fin || ![...R.people.values()].some(p => !p.left); },
  result(R) {
    const D = R.data, rows = [];
    for (const p of R.people.values()) if (!p.left && D.pair.includes(p.w)) rows.push({ w: p.w, fin: D.fin > 0 ? D.fin : 0, place: 1, score: D.fin > 0 ? Math.round(D.fin * 10) : 0, words: D.fin > 0 ? D.fin.toFixed(1) + ' s' : 'untied' });
    const fid = String(D.pair[1] || '').startsWith('folk:') ? String(D.pair[1]).slice(5) : ''; if (fid) rows.push({ v: fid, fin: D.fin, place: 1, score: 0, words: 'your partner' });
    for (const p of R.people.values()) if (!p.left && !D.pair.includes(p.w)) rows.push({ w: p.w, fin: 0, place: 2, score: 0, words: 'cheering' });
    if (fid && D.fin > 0) setTimeout(() => { try { wdAmbient(`Pip: “${D.falls ? 'We fell over ' + D.falls + (D.falls === 1 ? ' time' : ' times') + ' and still won! That is the best kind of winning.' : 'Not one tumble! We are a very good pair of legs.'}”`, 5200, 'folk'); } catch (e) { /* quiet */ } }, 800);
    return rows;
  },
  best(mine, won) { if (mine && mine.score > 0) _gfrPrize('legs'); void won; return mine && mine.score ? mine.score : null; },
  words(score) { return score ? (score / 10).toFixed(1) + ' s' : 'untied'; },
  podium(R) { const L = R.data.L; return L ? { x: L.b, y: L.y + 0.9 } : R.at; },
  wire(R) { return R.data.L ? _gfrLegsCourse(R.data.L) : null; },
  clear() { _gfrStripOff(); },
  // a guest: the course from the start, the pair's place from the state
  gStart(G, ev) { const l = Array.isArray(ev.l) ? ev.l : []; if (l.length >= 2) { const a = l[0][1] / 10, b = l[1][1] / 10; G.L = { y: l[0][2] + 0.5, a, b, dir: b >= a ? 1 : -1 }; G.sprites = G.sprites || []; _gfrLaneDraw(G.sprites, G.L, 'legs'); } },
  gState(G) {
    if (!G.L) return; const row = (G.people || []).find(r => r[0] === _vgMeSlot());
    if (G.phase === 1 && !_gfr.strip && G.joined) { _gfrStrip('legs', 'Left, right, left: in step with your partner.'); _gfrWalkMe(_gfrPt(G.L, 0, 1)); }
    if (G.phase === 2 && row) { const along = row[1] / 100; if (along > (G.along || 0)) { G.along = along; _gfrWalkMe(_gfrPt(G.L, along, 1)); } if (row[2] === 1 && !G.fell) { G.fell = true; _gfrTumbleMe(); } else if (row[2] !== 1) G.fell = false; }
  },
  gLine(G) { return G.phase === 2 ? 'Your feet: the arrow keys, or the buttons. Together!' : ''; },
  gEnd() { _gfrStripOff(); }, gClear() { _gfrStripOff(); },
  folkWord(R) { return (R.folk.slice(0, 4).join('_') || 'none'); },
});
// (the pair's place goes to friends in the state's own rows: the engine sends each person's score and n, so the race keeps them there)
gardenFairTickAdd(() => {
  const R = typeof _vgm !== 'undefined' ? _vgm.R : null; if (!R || R.over || R.game !== 'legs' || !R.data || !R.data.t0) return;
  const D = R.data, tumbling = performance.now() < D.tumbleTo;
  for (const p of R.people.values()) if (D.pair.includes(p.w)) { p.score = D.fin > 0 ? Math.round(D.fin * 10) : Math.round(D.along * 100); p.n = tumbling ? 1 : 0; }
});
/* ---------- tug of war ---------- */
function _gfrOnBeat() { const t = typeof _gfgClock === 'function' ? _gfgClock() : performance.now(), ms = FAIR_TUG.beat * 1000, f = t % ms; return Math.min(f, ms - f) <= FAIR_TUG.window * 1000; }
function _gfrTugTap(R, w, how) {
  const D = R.data; if (!D.t0 || D.roundEnd || performance.now() < D.restTo) return;
  const now = performance.now(), t = typeof _gfgClock === 'function' ? _gfgClock() : now, bk = Math.round(t / (FAIR_TUG.beat * 1000));
  if (D.last.get(w) === bk) return; D.last.set(w, bk);   // (one pull a beat each: mashing does not pull harder)
  if (how === 1) { D.knot -= FAIR_TUG.pull; D.good++; try { gpTone([196], { len: 0.07, vol: 0.04 }); } catch (e) { /* quiet */ } }
  else { D.knot += FAIR_TUG.slip; D.bad++; }
  if (w === _vgMeSlot()) { try { if (!(_ga.cur && _ga.cur.id === 'tugpull')) gartActRun('tugpull', null); } catch (e) { /* fine */ } }
  R.dirty = true;
}
valeGameAdd('tug', {
  late: true,
  can() { return _gfrCan('tug'); },
  askAt() { return ''; },
  finding() { return 'Laying out the rope...'; },
  setup(R, cb) {
    const mid = _gfrMid() || R.at, L = _gfrLane(8, 9, mid);
    if (!L) { cb(false, 'There is no room by the fair for a tug of war.'); return; }
    if (R.folk.length < 3) { cb(false, 'Not enough of the folk are about for a tug of war.'); return; }
    R.data.L = { y: L.y, mid: (L.x0 + L.x1) / 2 }; R.at = { x: R.data.L.mid - 1.6, y: L.y };
    _gfrLaneDraw(R.sprites, R.data.L, 'tug'); _gfrBring(R);
    const rope = wdSprite({ id: 'gfr-rope', x: R.data.L.mid, y: L.y + 0.02, still: false, hit: 0, svg: _gfrRopeSvg(), lift: 0, update(dt, S) { const D = R.data; if (!D) return; S.x = D.L.mid + (D.knot || 0); } });
    R.sprites.push(rope);
    cb(true);
  },
  gather(R) { const L = R.data.L; return R.folk.map((id, k) => ({ x: L.mid + 1.2 + k * 0.8, y: L.y + 0.05 })); },
  ready(R) { const L = R.data.L; _gfrWalkMe({ x: L.mid - 1.2, y: L.y + 0.05 }); for (const id of R.folk) { try { gardenFolkPose(id, 'ready', { x: L.mid, y: L.y }); } catch (e) { /* fine */ } } _gfrStrip('tug', 'Pull on the drum’s beat: click, Space, or the button.'); },
  readyLine(R, secs) { return { line: 'Take up the rope. Pull on the beat.', big: VF3_SAY.ready[Math.min(2, Math.floor(secs))] }; },
  go(R) { const D = R.data; D.knot = 0; D.round = 1; D.wins = [0, 0]; D.t0 = performance.now(); D.roundT = D.t0; D.restTo = 0; D.roundEnd = 0; D.last = new Map(); D.good = 0; D.bad = 0; D.beatK = -1; for (const p of R.people.values()) { p.done = false; p.score = 0; } },
  tick(R, dt, now) {
    const D = R.data; if (!D.t0) return;
    // the drum (from the shared clock), the folk's steady pull a beat, the marks
    const t = typeof _gfgClock === 'function' ? _gfgClock() : now, k = Math.floor(t / (FAIR_TUG.beat * 1000));
    if (k !== D.beatK) {
      D.beatK = k;
      try { if (!D.roundEnd) wdSound([[98, 0.12, 'triangle', 0.05]]); } catch (e) { /* quiet */ }
      if (!D.roundEnd && now > D.restTo) { const pull = R.folk.reduce((s, id) => s + ((((VALE_GAME_FOLK[id] || {}).tug || {}).pull) || 1), 0) / Math.max(1, R.folk.length); D.knot += FAIR_TUG.folkPull * pull * (0.85 + 0.3 * ((k * 7919) % 10) / 10); for (const id of R.folk) { try { gardenFolkPose(id, k % 2 ? 'throw' : 'ready', { x: D.L.mid, y: D.L.y }); } catch (e) { /* fine */ } } }
      R.dirty = true;
    }
    const beat = _gfr.strip && _gfr.strip.querySelector('.gfr-beat i'); if (beat) { const on = _gfrOnBeat() ? '1' : '0'; if (beat.dataset.on !== on) beat.dataset.on = on; }
    if (_gfr.strip) _gfrSay(D.roundEnd ? D.said : `Pull ${D.round} of ${FAIR_TUG.rounds}. You ${D.wins[0]}, them ${D.wins[1]}. Pull on the beat!`);
    // a pull is won past a mark, or by where the knot is when time runs out; then a rest
    if (!D.roundEnd && (Math.abs(D.knot) >= FAIR_TUG.mark || now - D.roundT > FAIR_TUG.roundMs)) {
      const ours = D.knot < 0; D.wins[ours ? 0 : 1]++; D.roundEnd = now;
      D.said = ours ? 'Your pull! They sit down in the straw.' : 'Their pull! You sit down in the straw.';
      try { gpTone(ours ? [392, 523] : [330, 262], { gap: 0.1, len: 0.18 }); } catch (e) { /* quiet */ }
      if (ours) { for (const id of R.folk) { try { gardenFolkPose(id, 'laugh', { x: D.L.mid, y: D.L.y }); } catch (e) { /* fine */ } } }
      else { try { if (_ga.cur && _ga.cur.id === 'tugpull') gartActStop(true); } catch (e) { /* fine */ } _gfrTumbleMe(); }
    }
    if (D.roundEnd && now - D.roundEnd > 2600) {
      if (D.wins[0] >= 2 || D.wins[1] >= 2 || D.round >= FAIR_TUG.rounds) { D.over = true; for (const p of R.people.values()) { p.done = true; p.score = D.wins[0]; } return; }
      D.round++; D.knot = 0; D.roundEnd = 0; D.roundT = now; D.restTo = now + 600;
    }
  },
  act(R, w, ev) { const n = Number(ev.n) || 0; if (n !== 1 && n !== 2) return false; _gfrTugTap(R, w, n); return true; },
  line(R) { const D = R.data; return D.t0 ? `Pull ${D.round} of ${FAIR_TUG.rounds}: you ${D.wins[0]}, them ${D.wins[1]}.` : ''; },
  big(R) { const D = R.data; return D.t0 ? D.wins[0] + ' : ' + D.wins[1] : ''; },
  meter() { return 0; },
  done(R) { return !!R.data.over || ![...R.people.values()].some(p => !p.left); },
  result(R) {
    const D = R.data, won = D.wins[0] > D.wins[1], rows = [];
    for (const p of R.people.values()) if (!p.left) rows.push({ w: p.w, place: won ? 1 : 2, score: D.wins[0], words: D.wins[0] + ' pulls' });
    for (const id of R.folk) rows.push({ v: id, place: won ? 2 : 1, score: D.wins[1], words: D.wins[1] + ' pulls' });
    rows.sort((a, b) => a.place - b.place);
    const by = R.folk[0]; if (by) setTimeout(() => { try { wdAmbient(`${VALE_FOLK_ROW.get(by).name}: “${won ? 'Well pulled. I have straw in places I did not know I had.' : 'Ha! Again next fair. Bring more friends. Bring bigger ones.'}”`, 5200, 'folk'); } catch (e) { /* quiet */ } }, 900);
    return rows;
  },
  best(mine, won) { if (mine) _gfrPrize('tug'); void won; return mine ? mine.score : null; },
  words(score) { return (score || 0) + ' pulls'; },
  podium(R) { const L = R.data.L; return L ? { x: L.mid, y: L.y + 1.2 } : R.at; },
  folkWord(R) { const D = R.data; return ((R.folk.slice(0, 3).join('_') || 'none') + '_k' + Math.round(((D && D.knot) || 0) * 100 + 500) + '_w' + ((D && D.wins) ? D.wins.join('') : '00')).slice(0, 64); },
  wire(R) { const L = R.data.L; return L ? [[0, Math.round(L.mid * 10), Math.floor(L.y)]] : null; },
  clear() { _gfrStripOff(); try { if (_ga.cur && _ga.cur.id === 'tugpull') gartActStop(true); } catch (e) { /* fine */ } },
  // a guest: the pitch from the start, the knot from the state
  gStart(G, ev) {
    const l = Array.isArray(ev.l) ? ev.l : []; if (!l.length) return;
    G.L = { mid: l[0][1] / 10, y: l[0][2] + 0.5 }; G.knot = 0; G.sprites = G.sprites || []; _gfrLaneDraw(G.sprites, G.L, 'tug');
    G.sprites.push(wdSprite({ id: 'gfr-rope', x: G.L.mid, y: G.L.y + 0.02, still: false, hit: 0, svg: _gfrRopeSvg(), lift: 0, update(dt, S) { S.x = G.L.mid + (G.knot || 0); } }));
  },
  gState(G) {
    if (!G.L) return; const m = /_k(\d+)_w(\d)(\d)/.exec(G.fw || ''); if (m) { G.knot = (Number(m[1]) - 500) / 100; G.wins = [Number(m[2]), Number(m[3])]; }
    if (G.phase === 1 && !_gfr.strip && G.joined) { _gfrStrip('tug', 'Pull on the drum’s beat: click, Space, or the button.'); _gfrWalkMe({ x: G.L.mid - 2, y: G.L.y + 0.05 }); }
  },
  gFrame(G) { const beat = _gfr.strip && _gfr.strip.querySelector('.gfr-beat i'); if (beat) { const on = _gfrOnBeat() ? '1' : '0'; if (beat.dataset.on !== on) beat.dataset.on = on; } },
  gLine(G) { return G.wins ? `You ${G.wins[0]}, them ${G.wins[1]}. Pull on the beat!` : 'Pull on the beat!'; },
  gEnd() { _gfrStripOff(); }, gClear() { _gfrStripOff(); try { if (_ga.cur && _ga.cur.id === 'tugpull') gartActStop(true); } catch (e) { /* fine */ } },
});
/** The race's ribbon and the tug's knot: once a fair each, on each person's own computer (the engine's `best` runs there). */
function _gfrPrize(game) {
  const P = _gfa.P; if (!P || !(P.phase === 'open' || P.phase === 'night')) return;
  const decor = game === 'legs' ? 'fair-race-ribbon' : 'fair-tug-knot';
  if (typeof _gfgPrizeOnce === 'function') _gfgPrizeOnce('fair.' + P.vn + '.' + game, decor, game === 'legs' ? 'The three-legged race' : 'Tug of war');
}
