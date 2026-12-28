/* ============================================================
   WHAT YOU CAN DO HERE (the prompt, the glow, the dots and the ring).
     Look at it    the thing you face, or point at with the mouse, lights up with one short prompt over it. Small dots mark the other things close by: turn to one and it is the lit one.
     Tap E         does the obvious thing.
     Hold E        opens a ring of everything else you can do right here: push the mouse or a walking key towards one and let go. What is
                   here fills it from the top; the moves you always have (sit, wave, your pet, lie down, dance) keep their own places round
                   the bottom, so a hand learns them. With nothing about, the ring is those moves alone.
   A long press on the prompt opens the ring too (touch), and so does Tab; then it stays until you choose.
   The rows themselves come from gartActNearby (94-garden-zz-7act-1core.js): anything that adds a row there is in the prompt, the dots and the ring with nothing more to do.
   ============================================================ */
const _grx = { ring: null, wait: 0, tmr: null, dots: [], dotRows: [], mx: 0, my: 0, mt: -1e9, glow: null, lately: 0, heard: -1e9 };
/* when anything of the garden's was last heard: an E that nothing answered gets a click (gartActInteract) */
Promise.resolve().then(() => { /* eslint-disable no-func-assign */
  const on = () => { _grx.heard = performance.now(); };
  { const f = gardenSfx; gardenSfx = function () { on(); return f.apply(this, arguments); }; } { const f = gardenBodySound; gardenBodySound = function () { on(); return f.apply(this, arguments); }; }
  { const f = _fxSound; _fxSound = function () { on(); return f.apply(this, arguments); }; } { const f = wdSound; wdSound = function () { on(); return f.apply(this, arguments); }; } { const f = cityVoice; cityVoice = function () { on(); return f.apply(this, arguments); }; }
  /* eslint-enable no-func-assign */ });
const GRX_HOLD = 300, GRX_MOST = 8;
/* WHICH ONE E IS FOR, in one place, whoever added the row and in whatever order the files were read.
   What you face and could touch comes first; then what is near; a thing behind your back is not offered. pri only settles what is about as near.
     r.must         a move in the game you are in, or from the water: before everything
     r.x, r.y = you a thing of the whole place (a tram standing here, the fireworks): after whatever you stand in front of
     r.stranger, r.loose, a stone to look under: whoever walks past and what lies about come after what stands here to be used
     r.note         only a notice (when the tram comes): last
   Standing still, the prompt does not change to something else by itself (gardenReachPick). */
const GRX_RANK = Object.freeze({ face: 1.3, pri: .45, tree: .5, note: 1.6, rest: 1.2, friend: 1.5, pass: .9, folk: .4, loose: .3, find: .45, ride: .9, place: 1.3, keep: .22, still: 320, back: .82, close: .55 });
function gardenReachRank(rows) {
  if (!rows.length || typeof _gw === 'undefined') return rows; const K = GRX_RANK, px = _gw.px, py = _gw.py, wet = typeof _ght !== 'undefined' && !!_ght.swim; let f = null; try { f = _gpxYaw(); } catch (e) { f = null; }
  const many = new Map(); for (const r of rows) if (r.stand && r.src) many.set(r.src, (many.get(r.src) || 0) + 1);
  const out = []; for (const r of rows) {
    const set = r.down && !r.run;   // (what you carry, set down here; a row with a run of its own only keeps its words with it: a fire to sit by)
    if (!Number.isFinite(r.x) || set) { r.sc = set ? -20 : K.place; out.push(r); continue; }
    const here = Math.abs(r.x - px) < .02 && Math.abs(r.y - py) < .42, d = Math.hypot(r.x - px, (r.y - py) * .8), s = r.stand && Number.isFinite(r.stand.x) && !(Math.abs(r.stand.x - px) < .001 && Math.abs(r.stand.y - py) < .001 && d > .3) ? Math.hypot(r.stand.x - px, (r.stand.y - py) * .8) : null;   /* (a stand that is wherever you are says nothing) */ let t = s == null ? d : r.src === 'tree' || many.get(r.src) > 1 ? s : Math.min(d, s); if (r.reach > GA_REACH) t *= GA_REACH / r.reach;
    const must = r.must || r.act === 'game' && r.pri >= 3 && r.key !== 'vg-join' || r.act === 'beast' && r.pri >= 9 || wet && r.wet; let away = 0;
    if (here) t = r.act === 'way' ? K.ride : r.act === 'swim' ? .6 : K.place; else if (f) { const p = r.src === 'tree' && r.stand ? r.stand : r, vx = p.x - px, vz = (p.y - py) * .8, n = Math.hypot(vx, vz); if (n > .3) away = (1 - (f[0] * vx + f[1] * vz) / n) / 2; }
    if (!must && away > K.back && t > K.close) continue;
    r.sc = must ? -10 : t + away * K.face - K.pri * Math.tanh((r.pri || 0) * .55) + (r.src === 'tree' ? K.tree : 0) + (r.note ? K.note : 0) + (r.src === 'rest' ? K.rest : 0) + (r.act === 'friend' ? K.friend : 0) + (r.stranger ? K.pass : r.folk && !r.knock || r.kind === 'folk' ? K.folk : 0) + (r.loose && t > .3 ? K.loose : 0) + (r.act === 'lift' ? K.find : 0); out.push(r);
  }
  return out.map((r, i) => [r.sc, i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
}
/** The one the prompt is about: what the mouse rests on, else the first by gardenReachRank. Walking, it changes when something is clearly better; standing still, not at all. */
function gardenReachPick(opts) {
  const now = performance.now(), pose = _gw.moving || _gw.keys && _gw.keys.size ? now : _gw.px.toFixed(1) + '|' + _gw.py.toFixed(1) + '|' + Math.round((typeof _gmv !== 'undefined' && _gmv.h || 0) / 15); if (_grx.pose !== pose) { _grx.pose = pose; _grx.poseT = now; } if (!opts.length) return null;
  if (now - _grx.mt < 1400 && window.GardenVale3D && GardenVale3D.on()) {
    let id = null; try { const h = GardenVale3D.under(_grx.mx, _grx.my); id = h && h.id; } catch (e) { id = null; }
    const hit = id != null && (opts.find(o => o.src === id || o.id === id || String(o.src) === 'b2:' + id) || null); if (hit) { _grx.held = hit.key; _grx.heldT = now; return hit; }
  }
  const best = opts[0], was = _ga.near && opts.find(o => o.key === _ga.near.key); if (!was || was === best) return best;
  if (best.sc <= -10) return best; if (_grx.held === was.key && now - (_grx.heldT || 0) < 2600 || now - _grx.poseT > GRX_RANK.still) return was;
  return was.sc - best.sc < GRX_RANK.keep ? was : best;
}
/** The prompt's words, with a sign that there is more when there is. */
function gardenReachHtml(near, opts) {
  const more = opts.length > 1, fresh = more && _grxTold() < 8;
  return `<kbd>E</kbd><span>${esc(_gaWords(near))}</span>` + (more ? `<i class="gr-more" aria-hidden="true">${fresh ? 'hold for more' : '<b></b><b></b><b></b>'}</i>` : '');
}
function _grxTold(add) { let n = 0; try { n = +localStorage.getItem('garden-reach-told') || 0; if (add) localStorage.setItem('garden-reach-told', String(n + 1)); } catch (e) { n = 9; } return n; }

/* ---------- the ring ---------- */
/** Eight places, in the order what is here takes them (from the top, outwards), and the places the everyday moves keep. */
const GRX_AT = Object.freeze({ n: [0, -128], ne: [168, -76], nw: [-168, -76], e: [204, 0], w: [-204, 0], se: [168, 76], sw: [-168, 76], s: [0, 128] });
const GRX_FILL = ['n', 'ne', 'nw', 'e', 'w', 'se', 'sw', 's'];
/** A picture for a row, from what it says (so a new row anywhere has one with nothing to add). */
const GRX_ICONS = [[/^talk|^ask/i, 'message-circle'], [/knock/i, 'hand'], [/high five/i, 'hand'], [/hand/i, 'heart'], [/trade|swap/i, 'repeat'], [/give|gift/i, 'gift'], [/^go in|^go out|^in |door/i, 'log-in'], [/climb|ladder|go up/i, 'arrow-up'], [/go down|climb down/i, 'arrow-down'], [/sit|seat|bench|stool/i, 'armchair'], [/lie|cloud/i, 'cloud'], [/nap|sleep|bed/i, 'moon'], [/fish|rod/i, 'fish'], [/swim|paddle|splash|shower|falls/i, 'waves'], [/duck|bird|crumbs|owl/i, 'bird'], [/telescope|look out|lean/i, 'binoculars'], [/read|letter|board|notice|poster/i, 'scroll-text'], [/bell|ring /i, 'bell'], [/pump|drink|water/i, 'droplet'], [/coin|buy|prize|sale|shop/i, 'coins'], [/warm|fire|toast|light/i, 'flame'], [/photo|pose/i, 'camera'], [/fiddle|whistle|drum|squeeze|play .*(tune|music)|piano|band/i, 'music'], [/game|play|have a go|throw/i, 'gamepad-2'], [/boat|canoe|oars|sail|helm|push her/i, 'ship'], [/shake|tree|branch/i, 'trees'], [/hide/i, 'eye-off'], [/pick|collect|gather|take/i, 'shopping-basket'], [/snow/i, 'snowflake'], [/pet|belly|stick/i, 'paw-print'], [/dance|spin/i, 'party-popper'], [/wave/i, 'hand'], [/look|see|peer/i, 'eye'], [/cook|brew|kettle|tea/i, 'coffee'], [/dig/i, 'shovel'], [/open/i, 'package'], [/mend|build|make|craft/i, 'hammer']];
function _grxIcon(o) { if (o.icon) return o.icon; const w = _gaWords(o); for (const [re, n] of GRX_ICONS) if (re.test(w)) return n; return 'sparkle'; }
/** The people and the pet beside you add their own moves to the ring, whatever else is here. */
function _grxExtras() {
  const out = [], px = _gw.px, py = _gw.py, near = (q, r) => Math.hypot(q.x - px, (q.y - py) * 1.3) <= r;
  for (const r of _ga.opts || []) if (r.folk && !r.knock) out.push({ key: 'wave:' + r.folk, act: 'wave', words: 'Wave to ' + String(r.name || 'them').replace(/^The /, 'the '), icon: 'hand', src: r.src, x: r.x, y: r.y, run: () => gartEmoteRun('wave') });
  if (typeof _gll !== 'undefined' && _gll.role) for (const A of _gll.actors.values()) if (A.w !== _glHandsMe() && Number.isFinite(A.x) && gardenFriendHere(A) && near(A, 2.6)) out.push(...gardenFriendRows(A, true));
  if (typeof gardenPhysRing === 'function') out.push(...gardenPhysRing()); const w = _grxWall(); if (w) out.push(w); return out;
}
/** Anything tall enough beside you to put your back against: { a row }, or null. Read from the models themselves, so a barn, a boulder and a tree will all do. */
function _grxWall() {
  const V = window.Vale3D; if (!V || !V.topOf || !GARDEN_MAP6 || typeof _tops !== 'undefined' && _tops.on || typeof gardenLayerNow === 'function' && gardenLayerNow()) return null;
  const px = _gw.px, py = _gw.py, W = GARDEN_WORLD; let best = null; try {
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, h = V.topOf(px + Math.cos(a) * .5, py + Math.sin(a) * .5 / .8), g = V.height(px, py); if (h == null || h - g < .78) continue; const q = V.wallAt(px, py, a, .62, best ? best.d : 1); if (q && q.a != null && Math.abs(Math.cos(q.a - a)) > .7) best = { d: q.d, i: a, a: q.a }; }
    if (!best) return null;
    // room on both sides for a back, and the face of it where the shoulders will be
    const k = best.d * Math.cos(best.i - best.a) - .16, x = px + Math.cos(best.i) * best.d - Math.cos(best.a) * .16, y = py + (Math.sin(best.i) * best.d - Math.sin(best.a) * .16) / .8; for (const s of [-.11, .11]) { const q = V.wallAt(x - Math.sin(best.a) * s, y + Math.cos(best.a) * s / .8, best.a, .62, .4); if (!q) return null; }
    const deg = ((Math.atan2(Math.sin(best.a) * W.cellH / .8, Math.cos(best.a) * W.cellW) * 180 / Math.PI + 180 + 180) % 360 + 360) % 360 - 180; void k;
    return { key: 'lean', act: 'lean', words: 'Lean back', icon: 'user-round', x: px, y: py, run: () => gartActRun('lean', { key: 'lean', act: 'lean', name: 'the wall', x, y, stand: { x, y }, deg, seated: true, noProp: true, src: 'lean' }) };
  } catch (e) { return null; }
}
/** On the same floor as you, and out of doors as you are: someone in the cellar under your feet is not beside you. */
function gardenFriendHere(A) { try { return (A.pl || 0) === (GARDEN_MAP6 && typeof gardenLayer === 'function' ? gardenLayer() : 0) && (!A.rm || !!(typeof _grm !== 'undefined' && _grm.on && _grm.R && _grm.R.id === A.rm)); } catch (e) { return true; } }
/** What you can do with a friend beside you. The first is their prompt; the rest are in the ring. */
function gardenFriendRows(A, rest) {
  const n = A.n || 'your friend', R = (k, words, icon, run) => ({ key: 'friend:' + A.w + ':' + k, act: 'friend', words, icon, name: n, x: A.x, y: A.y, promptY: A.y - 2.2, pri: -0.35, run });
  if (!rest) return [R('five', 'High five ' + n, 'hand', () => gardenLiveHigh5(A))];
  return [R('hug', 'Give ' + n + ' a hug', 'heart', () => gardenBothDo('hug', A)), R('more', 'More with ' + n, 'users', () => gartEmoteWheel()), R('hold', gardenHandsWith(_glHandsMe(), A.w) ? 'Let go' : 'Hold hands', 'heart', () => gardenHandsTake(A)), R('trade', 'Trade', 'repeat', () => gardenLiveTradeOpen(A))];
}
function gardenFriendActRows(px, py) { if (typeof _gll === 'undefined' || !_gll.role) return []; const out = []; for (const A of _gll.actors.values()) if (A.w !== _glHandsMe() && Number.isFinite(A.x) && !A.stale && gardenFriendHere(A) && Math.hypot(A.x - px, (A.y - py) * 1.3) <= 1.9) out.push(...gardenFriendRows(A)); return out; }
/** The moves you always have, each in its own place. */
function _grxMoves(at) {
  const row = (words, icon, run) => ({ key: 'move:' + words, act: 'move', words, icon, move: 1, run }), P = typeof gpPetMe === 'function' ? gpPetMe() : null, close = P && Math.hypot(P.x - _gw.px, P.y - _gw.py) < 3;
  if (at === 's') return row('Sit down', 'armchair', () => _peSit());
  if (at === 'sw') return row('Wave', 'hand', () => gartEmoteRun('wave'));
  if (at === 'se') return P ? close ? row('Stroke ' + _glpName(), 'paw-print', () => petGardenPatGo(P)) : row('Call ' + _glpName(), 'paw-print', () => { gartEmoteRun('beckon'); const f = _gwNearestFreePt(_gw.px + .9, _gw.py + .2, 2); if (f) { P.tx = f.x; P.ty = f.y; } }) : row('Bow', 'user-round', () => gartEmoteRun('bow'));
  if (at === 'w') return row('Lie down', 'cloud', () => typeof gardenRestLie === 'function' && gardenRestLie() || gartActRun('lie'));
  if (at === 'e') return row('Dance', 'party-popper', () => gartEmoteRun('dance'));
  if (at === 'ne') return row('Cheer', 'sparkles', () => gartEmoteRun('cheer'));
  if (at === 'nw') return P && close ? row('Throw a stick', 'paw-print', () => gartActRun('throwstick')) : row('Laugh', 'smile', () => gartActRun('laugh'));
  return row('More moves', 'ellipsis', () => gartEmoteWheel());
}
/** Sat down, lying or at the oars: what arms and a face can still do. */
const GRX_SAT = [['n', 'up', 'Get up', 'arrow-up'], ['sw', 'wave', 'Wave', 'hand'], ['ne', 'cheer', 'Cheer', 'sparkles'], ['nw', 'laugh', 'Laugh', 'smile'], ['e', 'clap', 'Clap', 'party-popper'], ['w', 'think', 'Think', 'lightbulb'], ['se', 'point', 'Point', 'arrow-right'], ['s', 'thumbs', 'Thumbs up', 'check']];
/** What goes where: [place, row] pairs. */
function _grxItems() {
  if (_ga.cur && _ga.cur.doing || _pe.hold) return GRX_SAT.map(([at, id, words, icon]) => [at, { key: 'move:' + id, act: 'move', words, icon, move: id !== 'up', run: id === 'up' ? () => { gartEmoteStop(); gartActStop(); } : () => gartEmoteRun(id) }]);
  const near = _ga.near && _ga.el && !_ga.el.hidden ? _ga.near : null, all = near ? _ga.opts || [] : [], mine = near ? all.filter(o => o !== near && o.src === near.src && o.src !== 'tree') : [], here = near ? [near, ...mine, ..._grxExtras(), ...all.filter(o => o !== near && !mine.includes(o))].slice(0, 6) : [], out = here.map((o, i) => [GRX_FILL[i], o]);
  for (const at of here.length ? here.length > 3 ? ['s', 'sw', 'se'] : ['s', 'sw', 'se', 'w', 'e'] : [...GRX_FILL]) if (!out.some(q => q[0] === at)) { const m = _grxMoves(at); if (m && !(m.words === 'Wave' && here.some(o => o.act === 'wave'))) out.push([at, m]); }
  return out;
}
function gardenReachRing(stay) {
  if (_grx.ring) return true; const box = _gw && _gw.box; if (!box) return false; const pairs = _grxItems(), items = pairs.map(q => q[1]); if (!items.length) return false;
  const el = document.createElement('div'); el.className = 'gr-ring'; el.setAttribute('role', 'menu'); el.setAttribute('aria-label', 'What to do here'); const R = { el, items, t0: performance.now(), on: -1, stay: !!stay, btn: [], cx: 0, cy: 0, ang: [], lit: _ga.near };
  const mid = document.createElement('div'); mid.className = 'gr-mid'; el.appendChild(mid); R.mid = mid;
  pairs.forEach(([at, o], i) => { const [x, y] = GRX_AT[at], b = document.createElement('button'); b.type = 'button'; b.className = 'gr-it' + (o.move ? ' is-move' : '') + (i === 0 && !o.move ? ' is-first' : ''); b.setAttribute('role', 'menuitem'); b.innerHTML = `${icon(_grxIcon(o))}<span>${esc(_gaWords(o))}</span>`; b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px'); b.style.transitionDelay = i * 12 + 'ms'; b.dataset.i = i; el.appendChild(b); R.btn.push(b); R.ang.push(Math.atan2(y * 1.35, x)); });
  el.addEventListener('pointerdown', ev => ev.stopPropagation()); el.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('.gr-it'); if (b) { _grxOn(+b.dataset.i); gardenReachDone(true); } else gardenReachDone(false); });
  box.appendChild(el); _grx.ring = R; box.classList.add('gr-open'); try { _gw.keys.clear(); _gw.path = []; } catch (e) { /* standing */ } _grx.mx0 = _grx.mx; _grx.my0 = _grx.my; _grxPlace(); _grxMid(); void el.offsetWidth; el.classList.add('is-in'); setTimeout(() => { for (const b of R.btn) b.style.transitionDelay = ''; }, 260); try { gardenSfx('open'); } catch (e) { /* quiet */ } if (!stay) _grxTold(true);
  return true;
}
function _grxMid() { const R = _grx.ring; if (!R) return; const o = R.items[R.on]; R.mid.innerHTML = o ? `<strong>${R.stay ? '' : 'Let go'}</strong>` : `<span>${R.stay ? 'Pick one' : 'Point at one'}</span>`; }
function _grxOn(i) { const R = _grx.ring; if (!R || R.on === i) return; R.on = i; R.btn.forEach((b, k) => b.classList.toggle('is-on', k === i)); _grxMid(); if (i >= 0) { try { gardenSfx('tick'); } catch (e) { /* quiet */ } } }
function _grxPlace() { const R = _grx.ring; if (!R) return; const s = window.GardenVale3D && GardenVale3D.on() ? GardenVale3D.project(_gw.px, _gw.py, 42 * .75) : _ghProject(_gw.px, _gw.py - .8); if (!s) return; const b = _gw.box, W = b.clientWidth, H = b.clientHeight; R.cx = W < 620 ? W / 2 : Math.max(300, Math.min(W - 300, s.x)); R.cy = Math.max(175, Math.min(H - 175, s.y)); R.el.style.transform = `translate(${Math.round(R.cx)}px, ${Math.round(R.cy)}px)`; }
/** The one nearest a direction (up is -90 degrees). */
function _grxAim(dx, dy) { const R = _grx.ring; if (!R) return; const a = Math.atan2(dy * 1.35, dx); let b = -1, bd = 9; R.ang.forEach((q, i) => { const d = Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))); if (d < bd) { bd = d; b = i; } }); _grxOn(b); }
/** Close it; doing what is lit when `go`. */
function gardenReachDone(go) {
  const R = _grx.ring; clearTimeout(_grx.tmr); _grx.tmr = null; _grx.wait = 0; if (!R) return; _grx.ring = null; if (_gw.box) _gw.box.classList.remove('gr-open'); R.el.classList.remove('is-in'); R.el.classList.add('is-out'); setTimeout(() => R.el.remove(), 160);
  const o = go && R.items[R.on]; if (o) { try { gartActRun(o.act, o); } catch (e) { console.error('[garden reach]', e); } } else { try { gardenSfx('close'); } catch (e) { /* quiet */ } }
}
const _grxDirs = new Set();
/** The keys, before anything else hears them (gardenWorldKey). True when this took the key. */
function gardenReachKey(ev, down) {
  const k = ev.key, e = k === 'e' || k === 'E', dir = _GW_KEYMAP[k];
  if (typeof gardenBeastKey === 'function' && gardenBeastKey(ev, down)) return true;   // (milking: every press is a squeeze, 94-garden-grow-f7beasts.js)
  if (!_grx.ring && typeof gardenDigKey === 'function' && gardenDigKey(ev, down)) return true;   // (the spade: hold E, 94-garden-grow-f5dig.js)
  if (!_grx.ring && typeof gardenFarmKey === 'function' && gardenFarmKey(ev, down)) return true;   // (field work: hold E along a row, 94-garden-grow-f2hands.js)
  if (_grx.ring) {
    if (dir) { if (down) _grxDirs.add(dir); else _grxDirs.delete(dir); const x = (_grxDirs.has('right') ? 1 : 0) - (_grxDirs.has('left') ? 1 : 0), y = (_grxDirs.has('down') ? 1 : 0) - (_grxDirs.has('up') ? 1 : 0); if (down && (x || y)) _grxAim(x, y); ev.preventDefault(); return true; }
    if (down && k >= '1' && k <= '9') { if (_grx.ring.items[+k - 1]) { _grxOn(+k - 1); gardenReachDone(true); } ev.preventDefault(); return true; }
    if (e && !down && !_grx.ring.stay) { const slow = _grx.ring.on < 0 && performance.now() - _grx.ring.t0 < 400; _grxDirs.clear(); gardenReachDone(true); if (slow) _grxTap(); return true; }   // (a slow press with nothing pointed at is still a press)
    if (down && !ev.repeat && (k === 'Escape' || k === 'Tab')) { gardenReachDone(false); ev.preventDefault(); return true; }
    if (down && !ev.repeat && _grx.ring.stay && (e || k === 'Enter' || k === ' ')) { gardenReachDone(true); ev.preventDefault(); return true; }
    if (down) ev.preventDefault(); return true;
  }
  if (down && k === 'Tab' && !ev.repeat && _grxCan()) { gardenReachRing(true); ev.preventDefault(); return true; }
  if (!e || down && gardenCardOpen()) return false;
  if (down) {
    if (ev.repeat) return _grx.wait > 0; if (!_grxCan()) return false; _grx.want = _ga.near && _ga.el && !_ga.el.hidden ? _ga.near : null;
    _grx.wait = performance.now(); clearTimeout(_grx.tmr); _grx.tmr = setTimeout(() => { _grx.tmr = null; if (_grx.wait) gardenReachRing(false); }, GRX_HOLD); ev.preventDefault(); if (_ga.el) _ga.el.classList.add('is-held'); return true;
  }
  if (_grx.wait) { clearTimeout(_grx.tmr); _grx.tmr = null; _grx.wait = 0; if (_ga.el) _ga.el.classList.remove('is-held'); _grxTap(); return true; }
  return false;
}
/** E let go: what the prompt said when it was pressed, even if you walked on a step or somebody came between. */
function _grxTap() { const w = _grx.want; _grx.want = null; if (w && _ga.near !== w && _ga.el && !gardenCardOpen() && Math.hypot(w.x - _gw.px, (w.y - _gw.py) * .8) < 3) { _ga.near = w; _ga.el.hidden = false; } gardenWorldInteract(); }
/** The card, panel or window that lies over the world and has the keys, or null. Any that calls itself a dialog, whoever made it. A room you are in is not one. */
function gardenCardOpen() {
  const now = performance.now(); if (now - (_grx.cardT || -99) < 60) return _grx.card && _grx.card.isConnected ? _grx.card : null; _grx.cardT = now; _grx.card = null; const box = _gw && _gw.box; if (!box) return null;
  for (const el of box.querySelectorAll('[role="dialog"],.us-cardwrap')) { if (el.hidden || el.matches('.ee-room,.grm-native-room,.gvb-event,.gll-trade,.gtsk-gauge,.sky-ui') || el.style.display === 'none' || el.closest('[hidden],.is-out')) continue; return (_grx.card = el); }
  return (_grx.card = document.querySelector('.modal-backdrop.is-open,.gd-guide,.cmdk.is-open'));
}
/** One way out of whatever you are doing, for E and for Escape: up from a seat with your feet on the ground, down from a bicycle, off at the next stop. */
function gardenActLeave() {
  const c = _ga.cur; if (c && !c.doing) { gartActStop(); _gw.path = []; _gw.then = null; return true; } if (c) { if (typeof gardenRestOn === 'function' && gardenRestOn() === c) gardenRestOff(c); else gartActStop(); return true; }
  if (_lp.r && _lp.r.kind === 'bike') { if (_lp.r.bike) _bkOff(); else _bkDown(); return true; } if (typeof gardenRiding === 'function' && gardenRiding()) return gardenRideKey(); if (typeof _gpx !== 'undefined' && _gpx.hold) return gardenPhysPut() !== false; if (_ga.carry) { gartActSetDown(); return true; } return false;
}
/** On your feet with nothing else going on: the ring can open. */
function _grxCan() { return !!(_gw && _gw.on && !_ga.carry && !(_ga.cur && _ga.cur.doing && !(_ga.cur.row.hold && _ga.cur.row.verb)) && !_gw.boat && !(typeof _lp !== 'undefined' && _lp.r) && !(typeof _gfg !== 'undefined' && _gfg.play) && !(typeof _wd !== 'undefined' && _wd.talk) && !(typeof _gwFishBusy === 'function' && _gwFishBusy()) && !(typeof gardenDesignOn === 'function' && gardenDesignOn()) && !(typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()) && !(typeof gardenWorldCovered === 'function' && gardenWorldCovered())); }

/* ---------- once a frame: the dots, the glow, the ring's place ---------- */
function gardenReachFrame(now) {
  const box = _gw && _gw.box; if (!box) return; const three = window.GardenVale3D && GardenVale3D.on(), R = _grx.ring;
  if (!_grx.ears) { _grx.ears = 1; window.addEventListener('pointermove', ev => { if (ev.pointerType === 'touch') return; if (Math.hypot(ev.clientX - _grx.mx, ev.clientY - _grx.my) > 2) _grx.mt = performance.now(); _grx.mx = ev.clientX; _grx.my = ev.clientY; const Q = _grx.ring; if (Q && Q.stay === false) { const b = _gw.box.getBoundingClientRect(), dx = ev.clientX - b.left - Q.cx, dy = ev.clientY - b.top - Q.cy; if (Math.hypot(_grx.mx - _grx.mx0, _grx.my - _grx.my0) > 14) { if (Math.hypot(dx, dy) > 34) _grxAim(dx / 1.35, dy / 1.35); else _grxOn(-1); } } }, { passive: true }); window.addEventListener('blur', () => { _grxDirs.clear(); if (_grx.wait || _grx.ring) gardenReachDone(false); }); }
  if (R) { if (!_grxCan()) gardenReachDone(false); else _grxPlace(); }
  // the lit thing: what the prompt is about, or the ring's choice
  const lit = R && R.on >= 0 ? R.items[R.on] : _ga.near && _ga.el && !_ga.el.hidden ? _ga.near : null; if (three) GardenVale3D.glow(lit);
  // the dots
  if (now - _grx.lately > 200) { _grx.lately = now; _grx.dotRows = three && _ga.el && !(_ga.cur && _ga.cur.doing) && !_ga.carry && !_lp.r && !(typeof gardenWorldCovered === 'function' && gardenWorldCovered()) && !(typeof _gwFishBusy === 'function' && _gwFishBusy()) ? _grxDotRows() : []; }
  const rows = three && !R ? _grx.dotRows : [];
  for (let i = 0; i < Math.max(rows.length, _grx.dots.length); i++) { let d = _grx.dots[i]; const r = rows[i]; if (!r) { if (d && !d.off) { d.off = 1; d.el.style.opacity = 0; } continue; } if (!d || d.el.parentNode !== box) { if (d) d.el.remove(); d = _grx.dots[i] = { el: document.createElement('i') }; d.el.className = 'gr-dot'; box.appendChild(d.el); } const s = GardenVale3D.over(r), dd = Math.hypot(r.x - _gw.px, (r.y - _gw.py) * 1.3), o = s.behind ? 0 : Math.max(0, Math.min(1, (4.6 - dd) / 1.6)); d.off = 0; d.el.style.opacity = o.toFixed(2); d.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`; }
}
function _grxDotRows() {
  const out = [], seen = new Set([_ga.near && _ga.near.src]), px = _gw.px, py = _gw.py; for (const r of _ga.list || []) { const d = Math.hypot(r.x - px, (r.y - py) * 1.3); if (d > 4.6 || seen.has(r.src) || gartActHidden(r.src)) continue; seen.add(r.src); r._d = d; out.push(r); }
  return out.sort((a, b) => a._d - b._d).slice(0, 7);
}

/* ---------- a move done near someone gets an answer ---------- */
/** What each move gets back: a few answers, the person and the move between them always choosing the same one, so every screen sees the same. */
const GRX_ANSWERS = Object.freeze({ wave: ['wave', 'wave', 'salute', 'wave'], beckon: ['think', 'point', 'shrug'], bow: ['bow', 'bow', 'salute'], salute: ['salute', 'bow', 'wave'], clap: ['bow', 'clap', 'shrug'], cheer: ['cheer', 'clap', 'cheer'], thumbs: ['thumbs', 'thumbs', 'shrug'], dance: ['dance', 'clap', 'jazz', 'facepalm'], twirl: ['clap', 'twirl', 'dance'], jazz: ['jazz', 'clap', 'facepalm'], waltz: ['waltz', 'bow', 'clap'], reel: ['reel', 'clap', 'dance'], robot: ['think', 'robot', 'facepalm'], airguitar: ['clap', 'jazz', 'airguitar', 'facepalm'], backflip: ['cheer', 'clap', 'startled'], handstand: ['clap', 'facepalm', 'cheer'], starjump: ['stretch', 'clap', 'think'], pressups: ['think', 'clap', 'stretch'], cry: ['beckon', 'shrug', 'think'], laugh: ['laugh', 'laugh', 'shrug', 'facepalm'], stamp: ['startled', 'shrug', 'think'], facepalm: ['shrug', 'laugh', 'facepalm'], shrug: ['shrug', 'think'], shh: ['shh', 'think'], think: ['think'], point: ['think', 'point'], kiss: ['facepalm', 'startled', 'wave'], playdead: ['startled', 'think', 'facepalm'], cold: ['cold'], startled: ['startled'] });
/** Someone at x, y (you, or a friend on their screen and yours) did a move: whoever is free nearby looks round and answers it. */
function gardenFolkAnswer(id, x, y) {
  const set = GRX_ANSWERS[id]; if (!set) return 0; const M = typeof _vfr !== 'undefined' && _vfr.on ? _vfr.V : typeof _vfg !== 'undefined' ? _vfg.V : null; if (!M) return 0; let n = 0; const now = performance.now();
  for (const [key, V] of M) { if (n >= 4 || !(V.S || V.drawn) || V.inside || V.drive || !Number.isFinite(V.x) || Math.hypot(V.x - x, (V.y - y) * 1.2) > 5.5 || V.path && V.path.length) continue; let h = 7; for (const c of key + id) h = (h * 31 + c.charCodeAt(0)) >>> 0; V.em = { word: set[h % set.length], t0: now + 420 + n * 260 + h % 240, until: now + 2900 + n * 260 + h % 240, x, y }; n++; }
  return n;
}
