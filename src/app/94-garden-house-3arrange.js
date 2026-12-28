/* ============================================================
   YOUR OWN HOUSE, set out by hand: build mode indoors, with the same hands as outdoors (94-garden-found-5mode.js) and in your other rooms (94-garden-found-9rooms.js).
     B, or the Furnish button beside Go out. Point at a thing and click: it is in your hand, seen through, on the grid of the floor, its place outlined green or red. Click again and it stands.
     R faces it the other way, Delete puts it into your things, a right click or Esc puts it back, Ctrl+Z and Ctrl+Y. Papers and floors go on with one click.
     houseArranging()   is it on        houseArrangeToggle()   on or off (false: you are not in the house)
   A piece stands by its foot in room px (94-garden-house-0rules.js): x its middle, y its near edge. The grid is a quarter of a pace (23.75 px across, 10.6 px deep); across, things move by half of it. A small thing over a table stands on it.
   On a friend's visit the same moves are asked of their computer (94-garden-house-6share.js), and their house is set out for both. The 3D side: src/vale3d/66-inside.js.
   ============================================================ */
const _hsv = { tab: 'floor', mx: 0, my: 0, stage: false, down: null, rd: null, n: 0, say: '', sayT: 0, bad: false, seen: null };
const HOUSE_TABS = Object.freeze([['floor', 'Furniture', 'armchair'], ['top', 'Small things', 'coffee'], ['hang', 'On the wall', 'image'], ['wall', 'Wallpaper', 'paintbrush'], ['boards', 'Floors', 'grid-3x3']]);
const _hsTabOf = (d) => (d.finish === 'wall' ? 'wall' : d.finish === 'floor' ? 'boards' : /^(wall|string)$/.test(d.hp) ? 'hang' : d.hp === 'top' ? 'top' : 'floor');
const _hsMay = () => !gpVisiting() || typeof _glvLive === 'function' && _glvLive();
function houseArranging() { return _hsInside() && !!_grm.S.move; }
function houseArrangeToggle() { if (!_hsInside()) return false; _hsMoveToggle(_grm.R, _grm.S); return true; }
const _hs3D = () => (window.GardenVale3D && GardenVale3D.inside() && window.Vale3D && Vale3D.inside && Vale3D.inside.on && !Vale3D.inside.sp ? Vale3D.inside : null);
/** Said in the quiet line over the shelf while you build, else as the room says things. */
function _hsHear(m, bad, ms) { if (_hsInside() && _grm.S.move) { _hsv.say = m; _hsv.bad = !!bad; _hsv.sayT = performance.now() + (ms || 3200); if (bad) gardenSfx('cant'); } else _grmSay(m + (/[.!?]$/.test(m) ? '' : '.'), ms); }

/* ---------- on and off, and the shelf ---------- */
function _hsMoveUi(R, S, bar) {
  if (!_hsMay()) return;
  const b = S.btnMove = _foE('button', 'btn btn-secondary btn-sm hs-move fr-open'); b.type = 'button'; b.innerHTML = icon('armchair'); b.appendChild(_foE('span', '', 'Furnish')); b.title = 'Move things and bring new ones in (B)'; b.addEventListener('click', ev => { ev.stopPropagation(); _hsMoveToggle(R, S); b.blur(); }); bar.appendChild(b);
}
function _hsMoveEnd(R, S) {
  if (S.carry) _hsCarryClear(S);
  if (S.stringing && typeof _hsStringClear === 'function') _hsStringClear(S);
  S.ghost = null; S.move = false; _hsUiGone(S);
}
function _hsMoveToggle(R, S, on) {
  const want = on == null ? !S.move : !!on; if (want === !!S.move) return;
  if (want && !_hsMay()) { _grmSay('Your friend is out just now, so you leave everything as it is.'); return; }
  if (S.carry) _hsCarryCancel(R, S);
  if (S.stringing && typeof _hsStringCancel === 'function') _hsStringCancel(R, S);
  S.move = want; S.over = ''; _hsv.down = _hsv.rd = null; _hsv.sayT = 0;
  if (want) _hsUiMake(R, S); else _hsUiGone(S);
  gardenSfx(want ? 'open' : 'close'); S.promptKey = null; if (!S.native) _grmPaint();
}
function _hsUiGone(S) { if (S.ui) { S.ui.remove(); S.tags.remove(); } S.ui = S.tags = S.shelf = S.opts = S.hintEl = null; S.bagSig = ''; for (const e of [_gw.box, document.documentElement]) if (e) e.classList.remove('fr-on'); }
function _hsUiMake(R, S) {
  _hsUiGone(S); const el = S.ui = _foE('div', 'fo-ui fr-ui'), box = S.native && _gw.box || _grm.root || document.body; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Furnish'); for (const t of ['pointerdown', 'click', 'wheel']) el.addEventListener(t, ev => ev.stopPropagation(), { passive: true });
  S.hintEl = _foE('div', 'fo-hint'); S.hintEl.setAttribute('role', 'status'); S.opts = _foE('div', 'fo-opts'); const tabs = _foE('div', 'fo-tabs'), head = _foE('div', 'fo-head'); tabs.setAttribute('role', 'tablist');
  for (const [id, name, ic] of HOUSE_TABS) { const b = _foBtn(name, ic, () => { if (_hsv.tab === id) return; _hsv.tab = id; S.shelf.scrollLeft = 0; _hsBagPaint(R, S); }, 'fo-tab', name); b.dataset.ch = id; b.setAttribute('role', 'tab'); tabs.appendChild(b); }
  S.undoB = _foBtn('', 'undo-2', () => _hsUndo(R, S, false), 'fo-ic', 'Undo (Ctrl+Z)'); S.redoB = _foBtn('', 'redo-2', () => _hsUndo(R, S, true), 'fo-ic', 'Redo (Ctrl+Y)');
  head.append(tabs, S.undoB, S.redoB); if (typeof gardenStorageOpen === 'function' && !gpVisiting()) head.append(_foBtn('', 'package', () => { try { gardenStorageOpen(); } catch (e) { /* its own panel */ } }, 'fo-ic', 'Your storage')); head.append(_foBtn('Done', 'check', () => _hsMoveToggle(R, S, false), 'fo-done', 'Stop building (B)'));
  S.shelf = _foE('div', 'fo-shelf'); S.shelf.addEventListener('wheel', ev => { if (!ev.deltaX && ev.deltaY) { S.shelf.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false });
  S.tags = _foE('div', 'fo-tags fr-tags'); S.word = _foE('div', 'fo-word'); S.word.hidden = true; S.tags.appendChild(S.word); el.append(S.hintEl, S.opts, _foE('div', 'fo-dock', null, [head, S.shelf])); box.append(S.tags, el);
  for (const e of [_gw.box, document.documentElement]) if (e) e.classList.add('fr-on'); _hsBagPaint(R, S); _hsHint(R, S);
}
/** The step on top is one of this house's (what you built outside is undone outside). */
const _hsCan = (redo) => { if (gpVisiting()) return false; const Q = _fg.re[_fg.re.length - 1], t = redo ? Q && Q.L[0] : _fgTop(); return !!(t && t.k === 'g' && t.e.mark && t.e.mark.some(r => r[0] === 'hf' || r[0] === 'hr')); };
function _hsUndo(R, S, redo) { if (S.carry) _hsCarryCancel(R, S); const r = _hsCan(redo) ? redo ? foBuildRedo() : foBuildUndo() : { ok: false, msg: redo ? 'Nothing to do again in here.' : 'Nothing to undo in here.' }; _hsHear(r.msg, !r.ok); if (r.ok) { gardenSfx('tab'); _hsRoomRefresh(R, S, false); } }
const _hsHas = (d) => gardenHas('decor:' + d.id), _hsPrice = (d) => { if (gpVisiting()) return null; try { const r = gardenPriceOf('decor:' + d.id); return r.price == null || r.why ? null : r.price; } catch (e) { return null; } };
/** What goes on this tab: what is yours first, then what can be bought. */
function _hsRows(tab) { return GARDEN_DECOR.filter(d => d.indoor && _hsTabOf(d) === tab).map(d => { const n = _hsHas(d); return { d, n, c: n ? 0 : _hsPrice(d) }; }).filter(q => q.n > 0 || q.c != null).sort((a, b) => (b.n > 0 ? 1 : 0) - (a.n > 0 ? 1 : 0) || a.d.name.localeCompare(b.d.name)); }
function _hsPic(b, id) {
  const F = window.Vale3D && Vale3D.found, p = _foE('span', 'fo-pic fo-draw'); if (!_hs3D() || !F || !F.picture || !Vale3D.has(id) || typeof IntersectionObserver !== 'function') { p.innerHTML = gardenIconSvg(id, { kind: 'decor', px: 44 }); b.append(p); return; }
  const im = _foE('img', 'fo-pic'); im.alt = ''; im.draggable = false; im.dataset.pic = id; b.append(im); if (!_hsv.seen) _hsv.seen = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { _hsv.seen.unobserve(e.target); Vale3D.found.picture(e.target.dataset.pic, u => { if (u) e.target.src = u; }); } }, { rootMargin: '0px 400px' }); _hsv.seen.observe(im);
}
function _hsBagPaint(R, S) {
  const el = S.shelf; if (!el || !S.move) return;
  const tab = _hsv.tab, room = S.view && S.view.rooms[String(S.slot)] || {}, L = _hsRows(tab), hold = S.stringing ? S.stringing.d : S.carry && S.carry.from === 'bag' ? S.carry.d : '', sig = JSON.stringify([tab, L.map(q => [q.d.id, q.n, q.c]), room.w, room.f]);
  for (const b of S.ui.querySelectorAll('.fo-tab')) b.setAttribute('aria-selected', String(b.dataset.ch === tab));
  if (sig !== S.bagSig) {
    S.bagSig = sig; const at = el.scrollLeft; el.textContent = ''; if (window.Vale3D && Vale3D.found && Vale3D.found.newShelf) Vale3D.found.newShelf();
    const tile = (d, name, n, c, on, run) => { const b = _foE('button', 'fo-it' + (on ? ' is-on' : '')); b.type = 'button'; b.dataset.t = d.id; b.title = d.name; _hsPic(b, d.id); const pr = _foE('span', 'fo-pr' + (n ? ' is-own' : '')); if (n) pr.textContent = '\u00d7' + Math.floor(n); else if (c != null) pr.innerHTML = icon('coins') + c; b.append(_foE('span', 'fo-nm', name), pr); b.addEventListener('click', () => { run(); b.blur(); }); el.appendChild(b); };
    if (tab === 'wall' || tab === 'boards') { const now = tab === 'wall' ? room.w : room.f, base = tab === 'wall' ? HOUSE_WALL0 : HOUSE_FLOOR0, d0 = gardenDecor(base); if (d0) tile(d0, tab === 'wall' ? 'Plain limewash' : 'Bare boards', 0, null, now === base, () => _hsFinish(R, S, base)); for (const q of L) if (q.d.id !== base) tile(q.d, q.d.name, q.n, q.c, now === q.d.id, () => _hsFinish(R, S, q.d.id)); }
    else for (const q of L) tile(q.d, q.d.name, q.n, q.c, false, () => _hsCarryFromBag(R, S, q.d.id));
    if (!el.firstChild) el.appendChild(_foE('p', 'fo-none', gpVisiting() ? 'You have nothing of this kind with you.' : 'Nothing of this kind yet.')); el.scrollLeft = at;
  }
  if (tab !== 'wall' && tab !== 'boards') for (const b of el.querySelectorAll('.fo-it')) b.classList.toggle('is-on', b.dataset.t === hold);
}
/** What is in your hand, and what may be done with it. */
function _hsHint(R, S) {
  const O = S.opts; if (!O) return; O.textContent = ''; const C = S.carry, d = gardenDecor(C ? C.d : S.stringing ? S.stringing.d : ''); if (!d) return;
  O.appendChild(_foE('b', 'fo-t', d.name)); if (C && houseShape(d).rot) O.appendChild(_foBtn('Turn', 'rotate-cw', () => _hsTurn(R, S), '', 'Face it the other way (R)')); if (C && C.u) O.appendChild(_foBtn('Put away', 'package', () => _hsPutAway(R, S), '', 'Into your things (Delete)'));
}
/** The chest (any piece of the store kind): the same shelf. */
function _hsChestOpen(R, S, p) {
  if (!_hsMay()) { _grmSay('Your friend’s chest. They are out just now, so you leave it shut.'); return; }
  _hsMoveToggle(R, S, true);
}

/* ---------- in your hand ---------- */
function _hsDefOf(d) { const def = gardenDecor(d); return def && def.indoor && !def.finish ? def : null; }
/** The room's other pieces while one is carried (it and what stands on it left out), worked out once at pick-up. */
function _hsOthers(S, u) {
  const riders = u ? new Set(houseOnTop(S.pieces, u).map(q => q.u)) : new Set();
  return { list: S.pieces.filter(q => q.u !== u && !riders.has(q.u)), riders };
}
/** A step of the house for undo and redo, with the thing bought in it if it had to be. */
function _hsStep(op, label, item, c) {
  if (c) _foPurse(-c, { [item]: 1 }); const r = _fgDo(() => houseDo(op, label, { feet: null }), c ? { c, i: item } : null); if (!r.ok) { if (c) _foPurse(c, { [item]: -1 }); _hsHear(r.msg, true); } return r.ok;
}
function _hsPickUp(R, S, p, drag) {
  const def = gardenDecor(p.d), sh0 = houseShape(def); if (!S.move) _hsMoveToggle(R, S, true); if (!S.move) return;
  if (sh0 && sh0.hp === 'string' && typeof _hsStringDown === 'function') { _hsStringDown(R, S, p); return; }   // (fairy lights are taken down, then hung again)
  if (S.carry) _hsCarryCancel(R, S);
  if (!_hsDefOf(p.d)) return;
  const O = _hsOthers(S, p.u);
  S.carry = { u: p.u, d: p.d, v: p.v | 0, r: p.r | 0, x: p.x, y: p.y, z: p.z || 0, orig: { x: p.x, y: p.y, z: p.z || 0, r: p.r | 0 }, from: 'room', ok: true, why: '', others: O.list, riders: O.riders, lit: _hsLitKey(p) };
  _hsCarryStart(R, S);
}
function _hsCarryFromBag(R, S, d) {
  const def = _hsDefOf(d); if (!def) return; const same = S.carry && !S.carry.u && S.carry.d === d;
  if (S.carry) _hsCarryCancel(R, S); if (S.stringing) { const was = S.stringing.d; _hsStringCancel(R, S); if (was === d) return; } if (same) return;
  if (S.pieces.length >= HOUSE_ROOM_MAX) { _hsHear(`There is room for ${HOUSE_ROOM_MAX} things in here. Put something away first.`, true); return; }
  if (houseShape(def).hp === 'string') { _hsStringStart(R, S, d); return; }
  S.carry = { u: null, d, v: 0, r: 0, x: 480, y: 500, z: 0, orig: null, from: 'bag', ok: false, why: '', others: S.pieces.slice(), riders: new Set(), lit: false };
  _hsCarryStart(R, S);
}
function _hsCarryStart(R, S) {
  const C = S.carry, s = _hsNative();
  if (s) {
    const scene = s.context.scene, key = houseTexture(scene, C.d, C.v, C.lit);
    const im = scene.add.image(C.x, C.y - C.z, key || '__DEFAULT').setDepth(9000).setAlpha(.82); s.root.add(im);
    const fp = scene.add.graphics().setDepth(105); s.root.add(fp);
    S.ghost = { im, fp, key: key || '', lastOk: null, lastX: NaN, lastY: NaN, lastR: -1 };
    C.key = key || '';
    _hsGhostTexture(S);
    _hsSync(R, S);   // (its own picture leaves its place)
  } else _grmPaint();
  S.blocks = _hsBlocksFor(S, C.others);
  _hsHint(R, S); S.promptKey = null;
  if (typeof _hsHoldSend === 'function') _hsHoldSend(S, C.d);   // (friends here see it in your arms)
  _hsBagPaint(R, S); gardenSfx('pick');
}
function _hsGhostTexture(S) {
  const C = S.carry, G = S.ghost, s = _hsNative(); if (!C || !G || !s) return;
  const key = houseTexture(s.context.scene, C.d, C.v, C.lit);
  if (!key) { G.im.setVisible(false); return; }
  if (G.key !== key || !G.im.visible) { G.im.setTexture(key).setVisible(true); G.key = key; C.key = key; const b = houseArtBox(C.d); G.im.setOrigin(-b[0] / (b[2] - b[0]), -b[1] / (b[3] - b[1])); }
}
function _hsCarryClear(S) {
  const G = S.ghost; if (G) { try { if (G.im.active) G.im.destroy(); if (G.fp.active) G.fp.destroy(); } catch (e) { /* gone with the room */ } }
  if (S.carry && typeof _hsHoldSend === 'function') _hsHoldSend(S, '');
  S.ghost = null; S.carry = null;
}
/** Put it back where it was (Esc), or out of your hands (it came from your things: it stays in them). */
function _hsCarryCancel(R, S) {
  if (!S.carry) return;
  _hsCarryClear(S);
  S.blocks = _hsBlocksFor(S, S.pieces);
  if (S.native) _hsSync(R, S); else _grmPaint();
  _hsHint(R, S); _hsBagPaint(R, S); S.promptKey = null;
}
/** Someone else moved or put away what you were carrying. */
function _hsMoveDrop(R, S, why) { if (!S.carry) return; _hsCarryClear(S); if (why === 'gone') _hsHear('Someone put that away while you had it.', true); _hsHint(R, S); }
/** Does it fit here? '' or why. Feet in the room count for floor things. */
function _hsFitWhy(S, def, x, y, z, feet) {
  const C = S.carry, why = houseFits(C.others, def, x, y, z, C.u || '', null, S.shell || HOUSE_SHELL); if (why) return why;
  const sh = houseShape(def); if (z || sh.hp !== 'floor') return '';
  const b = houseBox({ x, y }, def); feet = feet || _hsFeet(S);
  for (const [fx, fy] of feet) if (fx > b.x0 - 6 && fx < b.x1 + 6 && fy > b.y0 - 6 && fy < b.y1 + 8) return 'Someone is standing there';
  return '';
}
/** The place on the grid for what you hold, under the pointer, and whether it fits there. */
function _hsSnap(S, def, p) {
  const sh = houseShape(def), C = S.carry, SH = S.shell || HOUSE_SHELL, by = (v, o, g) => Math.round(o + Math.round((v - o) / g) * g), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  if (sh.hp === 'top') {   // over a table it stands on it
    for (const q of C.others) {
      const qd = gardenDecor(q.d), top = houseTopOf(q, qd); if (!top || p.top !== undefined && p.top !== q.u) continue; if (p.top === undefined) { const w = houseDrawn(q, qd); if (p.x < top.x0 - 10 || p.x > top.x1 + 10 || p.y < w.y0 - 20 || p.y > q.y + 6) continue; }
      const lo = top.x0 + sh.w / 2 + 1, hi = top.x1 - sh.w / 2 - 1; if (hi < lo) continue; const x = Math.round(clamp(by(p.x, 480, 11.875), lo, hi)), why = _hsFitWhy(S, def, x, top.y, top.z); return { x, y: top.y, z: top.z, why };
    }
  }
  let x = by(p.x, 480, 11.875), y;
  if (sh.hp === 'wall') y = clamp(by(p.y + sh.h / 2, 400, 11.875), Math.ceil(SH.hang.y0 + sh.h), SH.hang.y1); else y = Math.round(clamp(by(p.y + sh.d / 2, 400, 10.598), SH.floor.y0 + sh.d - 2, SH.floor.y1));
  return { x, y, z: 0, why: _hsFitWhy(S, def, x, y, 0) };
}
function _hsMoveFrame(R, S, dt) {
  if (!S.move) return; const G = _hsv, I = _hs3D(), n = ++G.n, p = G.stage && S.native ? GardenNativeRooms.point(G.mx, G.my) : null, C = S.carry; let say = '', lab = '', bad = false; if (p) S.ptr = p;
  if (S.stringing) { _hsStringFrame(R, S); const T = S.stringing; bad = !T.ok; lab = T.x0 != null && T.why || ''; say = T.x0 == null ? 'Click where one end goes.' : 'Now click where the other end goes.'; }
  else if (C) {
    const def = gardenDecor(C.d), sh = houseShape(def);
    if (p || !S.native && S.ptr) { const at = _hsSnap(S, def, S.ptr); C.x = at.x; C.y = at.y; C.z = at.z; C.seen = 1; let why = at.why; const have = C.u ? 1 : _hsHas(def), c = C.u || have ? 0 : _hsPrice(def); if (!why && c && c > gardenWallet().coins) why = `That costs ${c} coins and you have ${gardenWallet().coins}`; if (!why && c == null) why = 'You have none left'; C.why = why; C.ok = !why; C.cost = c || 0; lab = why ? why + '.' : C.u ? '' : have ? Math.floor(have) + ' left' : c + (c === 1 ? ' coin' : ' coins'); bad = !!why; }
    _hsGhostDraw(S, def); if (!C.seen) say = sh.hp === 'wall' ? 'Point at the back wall.' : 'Point at the floor' + (sh.hp === 'top' ? ' or a table.' : '.');
  } else {
    if (n % 4 === 0) { const h = p && _hsHit(S, p.x, p.y); S.over = h ? h.u : ''; } const q = S.over && S.pieces.find(w => w.u === S.over); if (q) lab = gardenDecor(q.d).name; else S.over = '';
    say = 'Pick something below, or click what stands to move it.';
  }
  if (!S.ui) return; const W = S.word, at = lab && I && I.spotOf && I.spotOf(); W.hidden = !at; if (at) { if (W.textContent !== lab) W.textContent = lab; W.classList.toggle('is-bad', bad); W.style.transform = `translate(${at.x.toFixed(1)}px, ${Math.min(at.y + 12, S.ui.offsetTop - 34).toFixed(1)}px) translateX(-50%)`; } else if (lab && !I && (C || S.stringing)) say = lab;
  const hear = G.sayT > performance.now(); if (hear) say = G.say; if (S.hintEl.textContent !== say) S.hintEl.textContent = say; S.hintEl.classList.toggle('is-bad', hear && G.bad); if (n % 15 === 0) { S.undoB.disabled = !_hsCan(false); S.redoB.disabled = !_hsCan(true); } if (I && Vale3D.found && Vale3D.found.pictures) Vale3D.found.pictures();
}
/** The ghost where the piece would go, and its footprint: green where it fits, red where it does not. */
function _hsGhostDraw(S, def) {
  const C = S.carry, G = S.ghost; if (!C) return;
  if (!G) { if (!S.native && (C.lx !== C.x || C.ly !== C.y || C.lok !== C.ok)) { C.lx = C.x; C.ly = C.y; C.lok = C.ok; _grmPaint(); } return; }
  if (!G.key) _hsGhostTexture(S);
  if (G.lastX === C.x && G.lastY === C.y && G.lastOk === C.ok && G.lastR === C.r && G.lastZ === C.z) return;
  G.lastX = C.x; G.lastY = C.y; G.lastOk = C.ok; G.lastR = C.r; G.lastZ = C.z;
  G.im.setPosition(C.x, C.y - C.z).setScale((C.r ? -1 : 1) / HOUSE_TEX_K, 1 / HOUSE_TEX_K).setAlpha(C.ok ? .86 : .55).setTint(C.ok ? 0xffffff : 0xff9a8a);
  G.im.setDepth(C.ok ? 1000 + C.y + (C.z ? 1.8 : -.3) : 9000);
  const sh = houseShape(def), col = C.ok ? 0x8ae08a : 0xf06a5a;
  G.fp.clear();
  if (sh.hp === 'wall') { const b = houseBox(C, def); G.fp.lineStyle(2, col, .9).strokeRoundedRect(b.x0 - 3, b.y0 - 3, b.x1 - b.x0 + 6, b.y1 - b.y0 + 6, 5).setDepth(130); }
  else if (C.z > 0) { G.fp.fillStyle(col, .35).fillEllipse(C.x, C.y - C.z, sh.w + 8, 7).setDepth(1000 + C.y + 1.7); }
  else { const b = houseBox(C, def); G.fp.fillStyle(col, .26).fillRoundedRect(b.x0 - 2, b.y0 - 2, b.x1 - b.x0 + 4, b.y1 - b.y0 + 4, 6).lineStyle(2, col, .85).strokeRoundedRect(b.x0 - 2, b.y0 - 2, b.x1 - b.x0 + 4, b.y1 - b.y0 + 4, 6).setDepth(105); }
}
/** Set it down where it is outlined. From the shelf there is another in your hand at once. */
function _hsPlace(R, S) {
  const C = S.carry; if (!C || !C.seen) return false; const def = gardenDecor(C.d), name = houseLowName(def); if (!C.ok) { gardenSfx('cant'); return true; }
  if (C.u && C.x === C.orig.x && C.y === C.orig.y && C.z === C.orig.z && C.r === C.orig.r) { _hsCarryCancel(R, S); return true; }
  const u = C.u || _gdUid('h'), op = C.u ? { o: 'move', u, x: C.x, y: C.y, z: C.z, r: C.r } : { o: 'put', s: S.slot, d: C.d, x: C.x, y: C.y, z: C.z, r: C.r, u, lk: 'hf.' + u };
  if (C.u) _hsCarryClear(S);
  if (gpVisiting()) { if (typeof _hsGuestDo !== 'function' || !_hsGuestDo(R, S, op)) { _hsHear('That cannot be done just now.', true); return true; } }
  else { if (!_hsStep(op, (C.u ? 'moving the ' : 'the ') + name, 'decor:' + C.d, C.cost)) { _hsRoomRefresh(R, S, false); return true; } if (!C.u) _hsPutReward(R, S); }
  _hsRoomRefresh(R, S, false); if (S.carry) { S.carry.others = S.pieces.slice(); if (S.pieces.length >= HOUSE_ROOM_MAX) _hsCarryCancel(R, S); }
  _hsHint(R, S); gardenSfx('place'); _hsPuff(S, op.x, op.y - (op.z || 0)); return true;
}
/** Into your things. */
function _hsLift(R, S, u, d) {
  const name = houseLowName(gardenDecor(d)), op = { o: 'lift', u }; S.over = '';
  if (gpVisiting()) { if (typeof _hsGuestDo !== 'function' || !_hsGuestDo(R, S, op)) { _hsHear('That cannot be done just now.', true); return; } } else if (!_hsStep(op, 'putting away the ' + name)) { _hsRoomRefresh(R, S, false); return; }
  _hsRoomRefresh(R, S, false); _hsHint(R, S); gardenSfx('rustle'); _hsHear(gpVisiting() ? 'Into your friend’s chest.' : 'Put away.');
}
function _hsPutAway(R, S) { const C = S.carry; if (!C) return false; if (!C.u) { _hsCarryCancel(R, S); return true; } _hsCarryClear(S); _hsLift(R, S, C.u, C.d); return true; }
function _hsTurn(R, S) { const C = S.carry; if (!C) return false; const def = gardenDecor(C.d); if (!houseShape(def).rot) { _hsHear(`${def.name} looks the same either way round.`); return true; } C.r = C.r ? 0 : 1; gardenSfx('tab'); return true; }
/** A little puff of dust where something was set down. */
function _hsPuff(S, x, y) {
  const s = _hsNative(); if (!s || !gardenMotionOn()) return;
  const scene = s.context.scene, key = _hsGlowKey(scene);
  for (let i = 0; i < 6; i++) { const im = scene.add.image(x + (Math.random() - .5) * 30, y - 4, key).setTint(0xe8dcc8).setAlpha(.5).setScale(.22 + Math.random() * .12).setDepth(9500); s.root.add(im); scene.tweens.add({ targets: im, x: im.x + (Math.random() - .5) * 40, y: im.y - 10 - Math.random() * 12, alpha: 0, scale: .05, duration: 520 + Math.random() * 300, ease: 'Cubic.easeOut', onComplete: () => im.destroy() }); }
}
/** Rewards for setting out your own house: the first thing, then ten, then twenty-five. */
function _hsPutReward(R, S) {
  const g = _gdG(), n = (Number(g.hs.puts) || 0) + 1; g.hs.puts = n;
  if (n === 1 && _hsGrant('hs-first-piece', { 'mat:stone': 1 })) { _hsHear('It looks more like yours already. Under the floorboard you find a good stone.', false, 7000); try { GardenNativeRooms.burst(); } catch (e) { /* fine */ } return; }
  if (n === 10 && _hsGrant('hs-ten', { 'decor:hf-rocking-chair': 1 })) { _hsHear('Ten things set out: it is a home now. Somebody has left a rocking chair in your chest, with a ribbon on it.', false, 9000); try { GardenNativeRooms.burst(); } catch (e) { /* fine */ } return; }
  if (n === 25 && _hsGrant('hs-25', { 'decor:hf-wall-clock': 1 })) { _hsHear('Every corner just so. A wall clock turns up in your chest, ticking already.', false, 9000); try { GardenNativeRooms.burst(); } catch (e) { /* fine */ } }
}

/* ---------- papers and floors ---------- */
function _hsFinish(R, S, id) {
  const def = gardenDecor(id); if (!def || !def.finish) return;
  const op = { o: def.finish, s: S.slot, d: id, lk: 'hfw.' + S.slot + '.' + _gdUid('') };
  if (gpVisiting()) { if (typeof _hsGuestDo === 'function' && _hsGuestDo(R, S, op)) _hsSweep(S, def.finish); return; }
  if ((S.view && S.view.rooms[String(S.slot)] || {})[def.finish === 'wall' ? 'w' : 'f'] === id) return;
  const base = def.finish === 'wall' ? HOUSE_WALL0 : HOUSE_FLOOR0, c = id === base || _hsHas(def) ? 0 : _hsPrice(def); if (c == null || c > gardenWallet().coins) { _hsHear(c == null ? 'You have none of that.' : `That costs ${c} coins and you have ${gardenWallet().coins}.`, true); return; }
  if (!_hsStep(op, def.name.toLowerCase(), 'decor:' + id, c)) return;
  _hsSweep(S, def.finish);
  _hsRoomRefresh(R, S, false); _hsBagPaint(R, S); _hsHint(R, S);
  const gift = id !== base && _hsGrant('hs-first-finish', { 'mat:timber': 1 });
  _hsHear(id === base ? (def.finish === 'wall' ? 'Back to plain limewash. The paper is in your things.' : 'Back to bare boards. The old floor is in your things.') : `${def.name}, all done.${gift ? ' Behind the old one you find a good length of timber.' : ' The old one is in your things.'}`, false, 5000);
  gardenSfx('craft');
}
/** A sweep of light across the wall or floor while the new one goes on. */
function _hsSweep(S, which) {
  const s = _hsNative(); if (!s || !gardenMotionOn()) return;
  const scene = s.context.scene, wall = which === 'wall', y0 = wall ? 150 : 400, h = wall ? 250 : 200;
  const band = scene.add.rectangle(-120, y0, 120, h, 0xfff4dc, .35).setOrigin(0, 0).setDepth(wall ? 99 : 105).setBlendMode(Phaser.BlendModes.ADD); s.root.add(band);
  scene.tweens.add({ targets: band, x: 980, duration: 900, ease: 'Sine.easeInOut', onComplete: () => band.destroy() });
}

/* ---------- pointer and keys: ours first while furnishing ---------- */
/** Without the 3D room (or by its own buttons) a press comes from the room itself. */
function _hsMoveTap(R, S, p) { if (S.native) return true; S.ptr = p; if (S.stringing) return _hsStringPin(R, S); if (S.carry) { _hsMoveFrame(R, S, 0); return _hsPlace(R, S); } const hit = _hsHit(S, p.x, p.y); if (hit) _hsPickUp(R, S, hit); return true; }
/** A right click or Esc: what you hold goes back. */
function _hsOut(R, S) { if (S.stringing) _hsStringCancel(R, S); else if (S.carry) _hsCarryCancel(R, S); else return false; _hsv.down = null; gardenSfx('tab'); return true; }
function _hsMoveEsc(R, S) { if (!S.move) return false; if (!_hsOut(R, S)) _hsMoveToggle(R, S, false); return true; }
const _hsStage = (ev) => { const b = _gw.box, t = ev.target; if (!houseArranging() || !_grm.S.native || !b || !t || !t.closest || t.closest('.fo-ui,button,a,input,select,textarea,[role="menu"],[role="dialog"]')) return false; const r = b.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
const _hsSeePtr = (ev) => { _hsv.mx = ev.clientX; _hsv.my = ev.clientY; _hsv.stage = _hsStage(ev); };
window.addEventListener('pointermove', ev => { if (!houseArranging()) return; _hsSeePtr(ev); if (_hsv.down && _grm.S.carry) ev.stopPropagation(); }, true);
window.addEventListener('pointerdown', ev => {
  if (!_hsStage(ev)) return; if (ev.button === 2) { _hsv.rd = { x: ev.clientX, y: ev.clientY }; return; } if (ev.button) return; _hsSeePtr(ev); ev.preventDefault(); ev.stopImmediatePropagation(); const R = _grm.R, S = _grm.S, had = !!(S.carry || S.stringing); _hsv.down = { x: ev.clientX, y: ev.clientY, had };
  if (!had) { const p = GardenNativeRooms.point(ev.clientX, ev.clientY), hit = p && _hsHit(S, p.x, p.y); if (hit) { S.ptr = p; _hsPickUp(R, S, hit); } }
}, true);
window.addEventListener('pointerup', ev => {
  if (!houseArranging()) return; const R = _grm.R, S = _grm.S; if (ev.button === 2 && _hsv.rd) { const Q = _hsv.rd; _hsv.rd = null; if (Math.hypot(ev.clientX - Q.x, ev.clientY - Q.y) <= 6) _hsOut(R, S); return; }
  const D = _hsv.down; _hsv.down = null; if (!D || ev.button) return; ev.stopImmediatePropagation(); if (_hsStage(ev)) _hsSeePtr(ev); const far = Math.hypot(ev.clientX - D.x, ev.clientY - D.y) > 14; if (!D.had && !far) return; _hsMoveFrame(R, S, 0); if (S.stringing) _hsStringPin(R, S); else if (S.carry) _hsPlace(R, S);   // (press, carry and let go works as well as click and click)
}, true);
for (const t of ['click', 'dblclick', 'mousedown', 'mouseup']) window.addEventListener(t, ev => { if (ev.button === 0 && _hsStage(ev)) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
window.addEventListener('contextmenu', ev => { if (_hsStage(ev)) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
window.addEventListener('keydown', ev => {
  if (!_hsInside()) return; const t = ev.target, k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, R = _grm.R, S = _grm.S; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || ev.isComposing || document.querySelector('.modal-backdrop.is-open, .cmdk.is-open')) return; const eat = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (!S.move) { if (k === 'b' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.shiftKey) { eat(); if (!ev.repeat) _hsMoveToggle(R, S, true); } return; }
  if (ev.ctrlKey || ev.metaKey) { if (k === 'z' || k === 'y') { eat(); _hsUndo(R, S, k === 'y' || ev.shiftKey); } return; } if (k === 'Escape') { eat(); _hsMoveEsc(R, S); return; } if (k === 'b') { eat(); if (!ev.repeat) _hsMoveToggle(R, S, false); return; } if (ev.altKey) return;
  if (k === 'r') { eat(); _hsTurn(R, S); } else if (k === 'x' || k === 'Delete' || k === 'Backspace') { eat(); if (S.carry) _hsPutAway(R, S); else if (!_hsOut(R, S) && S.over) { const q = S.pieces.find(w => w.u === S.over); if (q) _hsLift(R, S, q.u, q.d); } } else if (/^[a-z0-9 ]$/.test(k) && !/^[wasd]$/.test(k) || k === 'Enter' && (!t || t === _gw.box || t === document.body)) eat();
}, true);
