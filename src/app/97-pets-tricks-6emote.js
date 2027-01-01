/* ============================================================
   THE GARDENER'S EMOTES (2.23, agent 'craft'): wave, dance, cheer, sit down... from a small wheel. The same idea as the pets' clips: A MOVE IS ONE ROW of GART_EMOTES, tracks on the figure's named parts
   (root, up, head, armL, armR, legL, legR; 94-garden-art-g-player.js draws them), keys [t, {x y r sx sy s k}, ease], built by the clip library's own compiler.
     how   {free: 1}, {treats: n}, {coins: n} or {craft: <recipe>}; hold: true for one that lasts until you move (sitting)
     gartEmoteRun(id, o)    do it (o.quiet: as a reaction, not from the wheel)
     gartEmoteOwned(id)     gartEmoteBuy(id, pay)
     gartEmoteWheel()       open or close the wheel
   Saves: a bought move is state.pet.buy['emote:<id>']; a crafted one is the recipe's item. In the garden only; reduced motion holds the pose for a moment.
   ============================================================ */
const _PE_SEL = Object.freeze({ root: '.gpl-root', up: '.gpl-up', head: '.gpl-hd', armL: '.gpl-af.gpl-b', armR: '.gpl-af.is-r', legL: '.gpl-lf.gpl-a', legR: '.gpl-lf.gpl-b' });
const GART_EMOTES = Object.freeze({
  wave: { name: 'Wave', icon: 'hand', ms: 1500, how: { free: 1 }, armR: [[0.08, { r: 10 }, 'io'], [0.2, { r: -150 }, 'b'], [0.32, { r: -118 }, 'io'], [0.44, { r: -155 }, 'io'], [0.56, { r: -118 }, 'io'], [0.68, { r: -155 }, 'io'], [0.82, { r: -130 }, 'io'], [0.95, {}]], up: [[0.2, { r: -3 }, 's'], [0.82, { r: -3 }, 'io'], [0.95, {}]], head: [[0.2, { r: 5 }, 'io'], [0.5, { r: -3 }, 'io'], [0.82, { r: 4 }, 'io'], [0.95, {}]] },
  cheer: { name: 'Cheer', icon: 'party-popper', ms: 1300, how: { free: 1 }, root: [[0.12, { y: 2, sy: 0.9, sx: 1.08 }, 'i'], [0.36, { y: -22, sy: 1.06, sx: 0.96 }, 'o'], [0.56, { y: -24 }, 'i'], [0.72, { y: 1, sy: 0.88, sx: 1.1 }, 'o'], [0.86, { sy: 1.03 }, 'io']], armL: [[0.14, { r: 14 }, 'i'], [0.34, { r: 158 }, 'b'], [0.7, { r: 150 }, 'io'], [0.92, {}]], armR: [[0.14, { r: -14 }, 'i'], [0.34, { r: -158 }, 'b'], [0.7, { r: -150 }, 'io'], [0.92, {}]], head: [[0.36, { r: -5 }, 'io'], [0.72, { r: 5 }, 'io'], [0.9, {}]], fx: 'spark' },
  clap: { name: 'Clap', icon: 'smile-plus', ms: 1400, how: { free: 1 }, armL: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.1, { r: i % 2 ? 40 : 66 }, 'io']), armR: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.1, { r: i % 2 ? -40 : -66 }, 'io']), root: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.1, { sy: i % 2 ? 0.99 : 1.01 }, 'io']), head: [[0.2, { r: -3 }, 'io'], [0.6, { r: 3 }, 'io'], [0.92, {}]] },
  bow: { name: 'Bow', icon: 'crown', ms: 1500, how: { free: 1 }, up: [[0.3, { r: 0, y: 6, sy: 0.82 }, 'io'], [0.62, { y: 6, sy: 0.82 }, 'io'], [0.86, {}]], head: [[0.3, { y: 8, s: 0.96 }, 'io'], [0.62, { y: 8, s: 0.96 }, 'io'], [0.86, {}]], armL: [[0.3, { r: 26 }, 'io'], [0.62, { r: 26 }, 'io'], [0.86, {}]], armR: [[0.3, { r: -26 }, 'io'], [0.62, { r: -26 }, 'io'], [0.86, {}]] },
  shrug: { name: 'Shrug', icon: 'circle-help', ms: 1300, how: { free: 1 }, up: [[0.3, { y: -2 }, 's'], [0.7, { y: -2 }, 'io'], [0.9, {}]], armL: [[0.3, { r: 52 }, 's'], [0.7, { r: 52 }, 'io'], [0.9, {}]], armR: [[0.3, { r: -52 }, 's'], [0.7, { r: -52 }, 'io'], [0.9, {}]], head: [[0.3, { r: 10 }, 's'], [0.7, { r: 10 }, 'io'], [0.9, {}]] },
  sit: { name: 'Sit down', icon: 'armchair', ms: 700, how: { free: 1 }, hold: true, root: [[0.6, { y: 15 }, 'o'], [1, { y: 15 }]], legL: [[0.6, { r: 62 }, 'o'], [1, { r: 62 }]], legR: [[0.6, { r: -62 }, 'o'], [1, { r: -62 }]], armL: [[0.6, { r: 14 }, 'o'], [1, { r: 14 }]], armR: [[0.6, { r: -14 }, 'o'], [1, { r: -14 }]] },
  dance: { name: 'Dance', icon: 'music', ms: 2200, how: { treats: 5, coins: 40 }, root: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { x: [-5, 0, 5, 0][i % 4], y: i % 2 ? 1 : -4, sy: i % 2 ? 0.95 : 1.03, r: [-5, 0, 5, 0][i % 4] }, 'io']), armL: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { r: [130, 30, 60, 30][i % 4] }, 'io']), armR: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { r: [-60, -30, -130, -30][i % 4] }, 'io']), head: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { r: [6, 0, -6, 0][i % 4] }, 'io']), legL: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { sy: i % 4 === 0 ? 0.76 : 1 }, 'io']), legR: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.077, { sy: i % 4 === 2 ? 0.76 : 1 }, 'io']), fx: 'note' },
  twirl: { name: 'Twirl', icon: 'rotate-ccw', ms: 1400, how: { treats: 6, coins: 50 }, root: [[0.08, { sy: 0.92, sx: 1.05 }, 'i'], [0.22, { sx: 0.05, y: -5 }, 'l'], [0.34, { sx: -1, y: -8 }, 'l'], [0.46, { sx: 0.05, y: -8 }, 'l'], [0.58, { sx: 1, y: -6 }, 'l'], [0.68, { sx: 0.05, y: -3 }, 'l'], [0.76, { sx: -1 }, 'l'], [0.84, { sx: 0.05 }, 'l'], [0.93, { sx: 1.08, sy: 0.94 }, 'o'], [1, {}]], armL: [[0.2, { r: 100 }, 'o'], [0.88, { r: 100 }, 'io'], [1, {}]], armR: [[0.2, { r: -100 }, 'o'], [0.88, { r: -100 }, 'io'], [1, {}]] },
  backflip: { name: 'Backflip', icon: 'sparkles', ms: 1300, how: { coins: 220 }, org: 34, root: [[0.14, { y: 3, sy: 0.82, sx: 1.12 }, 'i'], [0.24, { y: -16, sy: 1.1, r: -30 }, 'l'], [0.46, { y: -42, r: -190 }, 'l'], [0.66, { y: -14, r: -330 }, 'i'], [0.74, { y: 2, r: -360, sy: 0.8, sx: 1.14 }, 'o'], [0.88, { r: -360, sy: 1.03 }, 'io'], [1, { r: -360 }]], armL: [[0.2, { r: 150 }, 'o'], [0.7, { r: 150 }, 'io'], [0.9, {}]], armR: [[0.2, { r: -150 }, 'o'], [0.7, { r: -150 }, 'io'], [0.9, {}]], fx: 'spark' },
  waltz: { name: 'Waltz', icon: 'music', ms: 2600, how: { craft: 'music-box' }, root: Array.from({ length: 10 }, (_, i) => [0.05 + i * 0.09, { x: Math.round(Math.sin(i * 0.9) * 12), y: i % 3 ? 0 : -3, sx: Math.cos(i * 0.9) > 0 ? 1 : -1, r: Math.round(Math.sin(i * 0.9) * 4) }, 'l']), armL: [[0.1, { r: 96 }, 'io'], [0.9, { r: 96 }, 'io'], [1, {}]], armR: [[0.1, { r: -96 }, 'io'], [0.9, { r: -96 }, 'io'], [1, {}]], head: Array.from({ length: 10 }, (_, i) => [0.05 + i * 0.09, { r: Math.round(Math.sin(i * 0.9 + 1) * 6) }, 'io']), fx: 'note' },
  jazz: { name: 'Jazz hands', icon: 'sparkles', ms: 1400, how: { craft: 'jazz-hands' }, root: [[0.1, { y: 2, sy: 0.88, sx: 1.08 }, 'i'], [0.24, { y: -10, sy: 1.06 }, 'b'], [0.72, { y: -8 }, 'i'], [0.86, { y: 1, sy: 0.92, sx: 1.06 }, 'o'], [1, {}]], armL: Array.from({ length: 6 }, (_, i) => [0.22 + i * 0.09, { r: i % 2 ? 118 : 132 }, 'l']), armR: Array.from({ length: 6 }, (_, i) => [0.22 + i * 0.09, { r: i % 2 ? -118 : -132 }, 'l']), fx: 'spark' },
  // after dark (94-garden-zz-afterdark-9music.js): the reel, learned on a barn dance night (16 great steps in one dance): a skip on the beat,
  // a kick each side, arms linked with a partner who is not there, a turn under the arm, and a stamp to finish
  reel: { name: 'The reel', icon: 'music', ms: 2600, how: { craft: 'reel-step', say: 'learned at a barn dance' }, root: Array.from({ length: 13 }, (_, i) => [0.04 + i * 0.074, i < 12 ? { x: [-4, 0, 4, 0][i % 4], y: i % 2 ? 0 : -6, sy: i % 2 ? 0.95 : 1.03, sx: i >= 7 && i <= 9 ? (i === 8 ? -1 : 0.1) : 1 } : { sy: 0.9, sx: 1.06 }, 'io']), armL: [[0.1, { r: 140 }, 'o'], [0.5, { r: 140 }, 'io'], [0.62, { r: 60 }, 'io'], [0.9, { r: 30 }, 'io'], [1, {}]], armR: [[0.1, { r: -30 }, 'o'], [0.5, { r: -150 }, 'io'], [0.62, { r: -150 }, 'io'], [0.9, { r: -40 }, 'io'], [1, {}]], legL: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.08, { sy: i % 4 === 1 ? 0.74 : 1, r: i % 4 === 1 ? 18 : 0 }, 'io']), legR: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.08, { sy: i % 4 === 3 ? 0.74 : 1, r: i % 4 === 3 ? -18 : 0 }, 'io']), head: Array.from({ length: 12 }, (_, i) => [0.04 + i * 0.08, { r: [5, 0, -5, 0][i % 4] }, 'io']), fx: 'note' },
  // moves of the body alone (src/vale3d/40-people.js draws them)
  point: { name: 'Point', icon: 'arrow-right', ms: 1800, how: { free: 1 } },
  beckon: { name: 'Come here', icon: 'arrow-left', ms: 1900, how: { free: 1 } },
  salute: { name: 'Salute', icon: 'shield-check', ms: 1700, how: { free: 1 } },
  thumbs: { name: 'Thumbs up', icon: 'award', ms: 1700, how: { free: 1 } },
  kiss: { name: 'Blow a kiss', icon: 'heart', ms: 2000, how: { free: 1 } },
  shh: { name: 'Shush', icon: 'circle-alert', ms: 2200, how: { free: 1 } },
  think: { name: 'Hmm', icon: 'lightbulb', ms: 3000, how: { free: 1 } },
  facepalm: { name: 'Facepalm', icon: 'circle-x', ms: 2300, how: { free: 1 } },
  cry: { name: 'Cry', icon: 'droplet', ms: 3200, how: { free: 1 } },
  stamp: { name: 'Stamp about', icon: 'flame', ms: 2200, how: { free: 1 } },
  cold: { name: 'Shiver', icon: 'snowflake', ms: 2800, how: { free: 1 } },
  stretch: { name: 'Stretch', icon: 'maximize', ms: 3000, how: { free: 1 } },
  kneel: { name: 'Kneel', icon: 'arrow-down', ms: 900, how: { free: 1 }, hold: true },
  pressups: { name: 'Press-ups', icon: 'dumbbell', ms: 4600, how: { free: 1 } },
  starjump: { name: 'Star jumps', icon: 'star', ms: 3000, how: { free: 1 } },
  airguitar: { name: 'Air guitar', icon: 'music', ms: 3600, how: { free: 1 } },
  robot: { name: 'Robot', icon: 'bot', ms: 3600, how: { free: 1 } },
  tube: { name: 'The tube', icon: 'wind', ms: 4200, how: { won: 'tube-dance', say: 'won on the dance floor, two of you' } },   // (4.12: a prize, 94-garden-win-2prizes.js)
  whistle: { name: 'The long way home', icon: 'music', ms: 10800, how: { won: 'whistle-tune', say: 'won on bells and chimes, two of you' }, fx: 'note' },   // (a tune to whistle; a second one comes in as a round: src/vale3d/79-body-sound.js)
  playdead: { name: 'Play dead', icon: 'bed', ms: 900, how: { free: 1 }, hold: true },
  handstand: { name: 'Handstand', icon: 'arrow-down-up', ms: 3400, how: { free: 1 } },
  startled: { name: 'Startled', icon: 'zap', ms: 900, how: { hidden: 1 }, root: [[0.08, { y: 1, sy: 0.92 }, 'l'], [0.14, { y: -18, sy: 1.14, sx: 0.92 }, 'o'], [0.4, { y: -20 }, 'i'], [0.56, { y: 1, sy: 0.86, sx: 1.1 }, 'o'], [0.74, { sy: 1.03 }, 'io']], armL: [[0.14, { r: 120 }, 'o'], [0.5, { r: 110 }, 'o'], [0.8, {}]], armR: [[0.14, { r: -120 }, 'o'], [0.5, { r: -110 }, 'o'], [0.8, {}]] },
});
const _pe = { H: null, wheel: null, hold: false };
function gartEmoteOwned(id) {
  const e = GART_EMOTES[id]; if (!e || e.how.hidden) return false;
  if (e.how.won) return typeof gardenPrizeHas === 'function' && gardenPrizeHas(e.how.won);
  if (e.how.free || typeof gardenAlphaAll === 'function' && gardenAlphaAll()) return true;   // (while everything is open from the start, so are the moves)
  if (e.how.craft) { try { return gardenCraftOwned(e.how.craft) > 0; } catch (x) { return false; } }
  const p = _ptS(); return !!(p.buy && p.buy['emote:' + id]);
}
function gartEmoteBuy(id, pay) {
  const e = GART_EMOTES[id], p = _ptcS(); if (!e) return { ok: false, why: 'unknown' };
  if (gartEmoteOwned(id)) return { ok: true, already: true };
  const via = pay || (e.how.treats ? 'treats' : 'coins'), buy = _ptcMap(p, 'buy'), key = 'emote:' + id, today = _ptToday();
  if (via === 'treats' && e.how.treats) { if (petTreats().have < e.how.treats) return { ok: false, why: 'treats', need: e.how.treats }; buy[key] = { d: today, t: e.how.treats }; }
  else if (via === 'coins' && e.how.coins) { const led = _ptcSpendCoins(e.how.coins); if (!led) return { ok: false, why: 'coins', need: e.how.coins }; buy[key] = { d: today, c: e.how.coins, led }; }
  else return { ok: false, why: e.how.craft ? 'craft' : 'unknown' };
  if (typeof saveUI === 'function') saveUI();
  return { ok: true };
}
function _peCompile(row) {
  const out = [];
  for (const part of Object.keys(_PE_SEL)) {
    const keys = row[part]; if (!keys) continue;
    const lift = part === 'root' ? (row.org || 0) : 0, T = _pcTidy(keys);
    out.push([part, T.map((k, i) => { const P = k[1], s = P.s == null ? 1 : P.s, sx = (P.sx == null ? 1 : P.sx) * s, sy = (P.sy == null ? 1 : P.sy) * s; const f = { offset: k[0], transform: `translate(${_pcN(P.x || 0)}px,${_pcN((P.y || 0) - lift)}px) rotate(${_pcN(P.r || 0)}deg) scale(${_pcN(sx)},${_pcN(sy)}) translate(0px,${_pcN(lift)}px)` }; if (i < T.length - 1) f.easing = _PC_EASE[k[2] || 'io'] || _PC_EASE.io; return f; })]);
  }
  return out;
}
const _peCache = new Map();
function gartEmoteStop() {
  if (!_pe.H) return;
  const H = _pe.H; _pe.H = null; _pe.hold = false;
  for (const a of H.anims) { try { a.cancel(); } catch (e) { /* gone */ } }
  for (const t of H.timers) clearTimeout(t);
  if (H.seat) _gw.bobTf = 'x';   // (the walker puts it back next frame)
  if (H.node) H.node.classList.remove('gpl-emote');
}
/** Strike it. The figure turns to face you first. */
/** On a seat the legs hang down; sprawled out is for the grass. */
function _peOnSeat() { return { ...GART_EMOTES.sit, legL: [[0.6, { r: 7 }, 'o'], [1, { r: 7 }]], legR: [[0.6, { r: -7 }, 'o'], [1, { r: -7 }]] }; }
/** Moves of the arms and head alone: done on the walk, from a bench or in a boat, they are laid over what the rest of you is doing. */
const GART_GESTURES = new Set(['wave', 'clap', 'cheer', 'thumbs', 'point', 'beckon', 'salute', 'shrug', 'facepalm', 'think', 'laugh', 'shh', 'kiss', 'cry', 'cold']);
function gartGesturing() { return !!(typeof _gw !== 'undefined' && _gw.on && (_gw.moving || _gw.boat || typeof gardenRiding === 'function' && gardenRiding() || _pe.hold || typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing && _ga.cur.row.hold)); }
function gartEmoteRun(id, o) {
  o = o || {};
  if (_grmKeeper()) return gardenRoomEmote(id, o.quiet);   // (indoors your figure is the room's: 94-garden-world-4rooms9moves.js)
  if (!o.seat && GART_GESTURES.has(id) && window.Vale3D && Vale3D.gestureMe && gartGesturing() && Vale3D.gestureMe(id)) {
    if (!o.quiet) { if (typeof gardenLiveEmoted === 'function') gardenLiveEmoted(id); if (typeof petLifeEvent === 'function') petLifeEvent('emote-' + id); }
    if (typeof gardenFolkAnswer === 'function') gardenFolkAnswer(id, _gw.px, _gw.py); return true;
  }
  const row = o.seat ? _peOnSeat() : GART_EMOTES[id]; if (!row) return false;
  if (typeof _gw === 'undefined' || !_gw.on || !_gw.node) return false;
  if (!o.quiet && typeof gardenLiveEmoted === 'function') gardenLiveEmoted(id);   // friends here see it
  if (typeof gardenFolkAnswer === 'function') gardenFolkAnswer(id, _gw.px, _gw.py);   // whoever is about answers it
  if (!o.quiet && typeof petLifeEvent === 'function') petLifeEvent('emote-' + id);   // round 3: your pet joins in (dances when you dance, waves back, comes to sit with you)
  if (_gw.moving && !o.quiet) { _gw.path = []; _gw.then = null; }
  gartEmoteStop();
  // face front, in the plain idle drawing
  if (typeof _GPL !== 'undefined') { _GPL.dir = 's'; _GPL.pose = ''; }
  if (typeof _gaFace === 'function') _gaFace(90);   // (2.74.1: the turn engine too, or it drew you side on again a frame later and the move was lost from your own screen)
  try { if (typeof _gwBody === 'function') _gwBody(); } catch (e) { /* no walker */ }
  const node = _gw.node.querySelector('.gpl'); if (!node) return false;
  const ck = o.seat ? 'on-seat' : id; let comp = _peCache.get(ck); if (!comp) { comp = _peCompile(row); _peCache.set(ck, comp); }
  const motion = _ptMotionOk() && _ptFun() !== 'off', anims = [], timers = [];
  node.classList.add('gpl-emote');
  for (const [part, frames] of comp) for (const el of node.querySelectorAll(_PE_SEL[part])) {
    try { const a = gardenVisualAnimate(el, frames, { duration: row.ms, fill: row.hold ? 'forwards' : 'none', easing: 'linear' }); if (!motion) { a.pause(); a.currentTime = row.ms * (row.hold ? 1 : 0.5); } anims.push(a); } catch (e) { /* an old browser */ }
  }
  const H = { anims, timers, node, id, onSeat: !!o.seat };
  // on a seat the figure is raised to it (the walker leaves this transform alone while you stand still)
  if (o.seat && o.seat.top && _gw.node) { const bob = _gw.node.querySelector('.gd-pl-bob'); if (bob) { bob.setAttribute('transform', `translate(0 ${-(o.seat.top.lift + 2)})`); _gw.bobTf = ''; H.seat = true; } }
  _pe.H = H; _pe.hold = !!row.hold;
  if (row.fx && motion && !o.quiet) { const sp = row.fx === 'note' ? ['note', '#5a4ad0'] : ['spark', '#ffe680']; for (let i = 0; i < 5; i++) timers.push(setTimeout(() => { try { const q = _gw.node.querySelector('.gd-pl-in'); if (q) _pcSprite(q, sp[0], sp[1], { top: { x: i % 2 ? 12 : -12, y: -74 } }, { at: 'top', dur: 900, dx: i % 2 ? 12 : -12, dy: -26, s: 2 }, i); } catch (e) { /* fine */ } }, i * row.ms / 6)); }
  if (!row.hold) timers.push(setTimeout(() => { if (_pe.H === H) gartEmoteStop(); }, motion ? row.ms : 1200));
  return true;
}
/** Sitting: on the nearest seat if there is one close by, else right here. */
function _peSit() {
  if (_grmKeeper()) { gartEmoteRun('sit'); return; }
  if (!(typeof _tops !== 'undefined' && _tops.on) && typeof gardenRestSit === 'function' && gardenRestSit()) return;   // (a wall, a step, a bench right here: 94-garden-zz-7rest.js)
  if (typeof _tops !== 'undefined' && _tops.on) { gartEmoteRun('sit'); return; }   // (up on something: right here, legs over the edge)
  try {
    const seats = gardenWorldObjects().filter(o => o.kind === 'decor' && gardenDecor(o.id) && gardenDecor(o.id).effect && gardenDecor(o.id).effect.kind === 'sit');
    let best = null, bd = 6;
    for (const s of seats) { const d = Math.hypot(s.top.x - _gw.px, s.top.y - _gw.py); if (d < bd) { bd = d; best = s; } }
    if (best) { const near = { x: best.top.x, y: best.top.y + 0.35 }; if (gardenWalkToPoint(near, () => gartEmoteRun('sit', { seat: best }), { radius: 1.2 })) return; }
  } catch (e) { /* here will do */ }
  gartEmoteRun('sit');
}
/* ---------- the wheel ---------- */
const _PE_TRAY = Object.freeze({ Say: ['wave', 'beckon', 'point', 'thumbs', 'salute', 'bow', 'clap', 'cheer', 'shh', 'kiss'], Mood: ['laugh', 'shrug', 'think', 'facepalm', 'cry', 'stamp', 'cold'], Rest: ['sit', 'kneel', 'lie', 'nap', 'stretch', 'playdead'], Dance: ['dance', 'twirl', 'robot', 'tube', 'airguitar', 'waltz', 'jazz', 'reel'], 'Show off': ['backflip', 'handstand', 'starjump', 'pressups'], Play: ['throwstick', 'rub', 'angel', 'mitten'] });   // (reel: after dark's barn dance)
/** A wheel row: a move, or one of the ground actions (94-garden-zz-7act-1core.js GART_ACT_WHEEL), which are free. */
function _peWheelRow(id) { if (_grmKeeper() && !GART_EMOTES[id]) return null; if (id.startsWith('two:')) { const q = GARDEN_BOTH[id.slice(4)]; return q ? { name: q.name, icon: q.icon, act: 1, two: id.slice(4) } : null; } if (GART_EMOTES[id]) return GART_EMOTES[id]; const a = typeof GART_ACT_WHEEL !== 'undefined' && GART_ACT_WHEEL[id]; if (a && a.winter) { let w = false; try { w = gardenModel().season === 'winter'; } catch (e) { w = false; } if (!w) return null; } if (a && a.snowing && !(typeof gardenMittenOk === 'function' && gardenMittenOk())) return null; if (a && a.pet) { let P = null; try { P = typeof gpPetMe === 'function' ? gpPetMe() : null; } catch (e) { P = null; } if (!P) return null; } return a ? { name: a.name, icon: a.icon, how: { free: 1 }, act: true } : null; }
function _peWheelClose(restore) {
  const wheel = _pe.wheel; _pe.wheel = null;
  if (wheel) wheel.remove(); document.removeEventListener('pointerdown', _peOutside, true);
  if (!restore || !wheel) return;
  const origin = wheel._peOrigin, box = _gw && _gw.box;
  const focus = origin && origin.isConnected && origin.getClientRects().length ? origin : box && box.isConnected ? box : null;
  if (focus && focus.focus) focus.focus({ preventScroll: true });
}
/** The moves you use most lately, newest first: they are the first row, on the keys 1 to 8. Before you have used any, eight good ones. */
const _PE_FIRST = Object.freeze(['wave', 'clap', 'laugh', 'sit', 'dance', 'lookup', 'shrug', 'cheer']);
function _peUsual() {
  let mine = []; try { const v = _gdG().prefs.emUsed; if (Array.isArray(v)) mine = v; } catch (e) { mine = []; }
  const ok = (id) => { const e = _peWheelRow(id); return !!e && (e.act || gartEmoteOwned(id)); };
  return [...new Set([...mine, ..._PE_FIRST])].filter(id => typeof id === 'string' && ok(id)).slice(0, 8);
}
/** A move already in the row keeps its key; a new one takes the last key, so the keys stay where your fingers know them. */
function _peUsed(id) {
  try {
    const now = _peUsual(); if (now.includes(id)) return;
    const p = _gdG().prefs; p.emUsed = now.length < 8 ? [...now, id] : [...now.slice(0, 7), id]; if (typeof saveUI === 'function') saveUI();
  } catch (e) { /* the row stays as it was */ }
}
/** The keys while the panel is open: 1 to 8 do the first row's moves, the arrows go from move to move, also up and down. */
function _peKey(ev) {
  const w = _pe.wheel; if (!w || !w.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
  if (/^[1-8]$/.test(ev.key)) { const b = w.querySelectorAll('.pew-usual .pew-b')[Number(ev.key) - 1]; if (b) b.click(); return true; }
  if (!/^Arrow/.test(ev.key) || !w.contains(document.activeElement)) return false;
  const all = [...w.querySelectorAll('.pew-b,.pew-t')], at = all.indexOf(document.activeElement); if (at < 0) return false;
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { all[(at + (ev.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length].focus(); return true; }
  const r = all[at].getBoundingClientRect(), dn = ev.key === 'ArrowDown', cx = r.left + r.width / 2; let best = null, bs = Infinity;
  for (const b of all) { const q = b.getBoundingClientRect(), dy = dn ? q.top - r.top : r.top - q.top; if (dy < 8) continue; const sc = dy * 4 + Math.abs(q.left + q.width / 2 - cx); if (sc < bs) { bs = sc; best = b; } }
  if (best) best.focus(); return true;
}
function gartEmoteWheel(force) {
  if (_pe.wheel && !_pe.wheel.isConnected) _peWheelClose(false);
  if (_pe.wheel && force !== true) { _peWheelClose(true); return; }
  const box = _gw && _gw.box; if (!box) return;
  const origin = _pe.wheel ? _pe.wheel._peOrigin : document.activeElement;
  if (_pe.wheel) _peWheelClose(false);
  const w = _ptEl('div', 'pew vf-enamel'); w.setAttribute('role', 'menu'); w.setAttribute('aria-label', 'Moves'); w.style.setProperty('--fu', faceUnit(box.clientWidth, box.clientHeight).toFixed(2) + 'px');
  w._peOrigin = origin;
  const usual = _peUsual(), pal = typeof gardenBothNear === 'function' ? gardenBothNear()[0] : null, me = _faceKey(profileGet().avatar), groups = [...(pal ? [['With ' + (pal.n || 'your friend'), Object.keys(GARDEN_BOTH).map(k => 'two:' + k)]] : []), ...Object.entries(_PE_TRAY)].map(([n, all]) => [n, all.filter(id => _peWheelRow(id))]).filter(g => g[1].length);
  const board = (ids, top) => { const G = _ptEl('div', 'pew-g' + (top ? ' pew-usual' : '')); ids.forEach((id, k) => {
    const e = _peWheelRow(id), own = e.act || gartEmoteOwned(id);
    const want = own ? '' : e.how.won ? e.how.say : e.how.craft ? (e.how.say || 'made at the crafting bench') : e.how.treats ? `${e.how.treats} treats` : e.how.coins ? `${e.how.coins} coins` : '';
    const b = _ptEl('button', 'pew-b' + (own ? '' : ' is-locked')); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('aria-label', want ? `${e.name}: ${want}` : e.name); if (want) b.setAttribute('data-tip', `${e.name}: ${want}`);
    // you, doing it; what you cannot do yet is a shape, with what it asks
    b.appendChild(facePic(e.two ? '' : 'pose:' + id + '.' + me, () => icon(e.icon), !own)); b.appendChild(faceEl('span', 'pew-n', e.name)); if (top) b.appendChild(faceEl('kbd', 'vf-key', String(k + 1)));
    if (!own) { const c = e.how.treats ? ['treats', e.how.treats] : e.how.coins ? ['coins', e.how.coins] : null; if (c) b.appendChild(_ptCostIcon(c[0], c[1], 13)); else if (e.how.craft) { const h = _ptEl('span', 'ptl-cost'); h.innerHTML = icon('hammer', 'i-xs'); b.appendChild(h); } }
    b.onclick = () => {
      if (!own) {
        if (e.how.say) { gartEmoteWheel(); try { gardenToast(e.name + ': ' + e.how.say + '.', { icon: e.icon }); } catch (x) { /* fine */ } return; }   // (a move learned in the world, not at the bench: where)
        if (e.how.craft) { gartEmoteWheel(); if (typeof gardenPopupOpen === 'function') gardenPopupOpen('craft'); return; }   // the way to get it: the bench
        const r = gartEmoteBuy(id);
        if (!r.ok) { gameDeny(b, { kind: r.why === 'coins' ? 'coins' : '', badge: r.need, say: 'Not enough ' + r.why }); return; }
        gameCheer(b, { text: 'New!', tone: 'gold', sound: true });
      }
      if (e.two) { gartEmoteWheel(); gardenBothDo(e.two, pal); return; }
      _peUsed(id); gartEmoteWheel();
      if (e.act && typeof gartActRun === 'function') gartActRun(id); else if (id === 'sit') _peSit(); else gartEmoteRun(id);
    };
    G.appendChild(b);
  }); return G; };
  const rails = _ptEl('div', 'vs-rails pew-rails'), low = _ptEl('div', 'pew-low'), turn = (n) => { const g = groups.find(q => q[0] === n) || groups[0]; _pe.rail = g[0]; for (const r of rails.children) r.setAttribute('aria-selected', String(r._n === g[0])); low.replaceChildren(board(g[1])); };
  for (const [n] of groups) { const r = faceEl('button', 'vs-rail vf-hit pew-t', n); r.type = 'button'; r._n = n; r.onclick = () => { gardenSfx('vfbrass'); turn(n); }; rails.appendChild(r); }
  turn(pal ? groups[0][0] : _pe.rail); const out = faceButton('Close', { plain: true, key: 'Esc', run: () => _peWheelClose(true) }); out.classList.add('pew-x'); w.append(board(usual, true), rails, low, out);
  box.appendChild(w);
  _pe.wheel = w;
  document.addEventListener('pointerdown', _peOutside, true);
  const first = w.querySelector('button'); if (first) first.focus({ preventScroll: true });
}
function _peOutside(ev) { if (_pe.wheel && !_pe.wheel.contains(ev.target) && !(ev.target.closest && ev.target.closest('[data-quick="emote"]'))) _peWheelClose(false); }
/** The walker tells us it moved: sitting ends. */
function gartEmoteMoved() { if (_pe.hold) gartEmoteStop(); }
