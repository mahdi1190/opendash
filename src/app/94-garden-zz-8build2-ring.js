/* ============================================================
   BUILD 2: WHAT YOU HOLD. Bottom left, two plates: what is in your hand, and your bag. The other tools (hands, watering can, shears, spade, rod, net,
   and the field's own: the hoe, the seed pouch, the basket) and Build stand up over them when they are wanted, and go again by themselves. Tools are always
   with you, never in a pocket. The path kit, the hoe and the stakes are taken out from Plans in the menu and stand on the bar only while
   you use them.

   Choosing a tool: tap it, or press its number (1 Hands ... 9), or T for the next one, or turn the mouse wheel over the bar. The bar never
   reads Shift (Shift runs): T with Shift held is still the next tool, and the wheel over the world always zooms, Shift held or not, so you
   can zoom while you run (polish lane, 28 Nov 2026). Choosing the same tool again puts it away (Hands). The can, shears and spade are the page's own tools
   (94-garden-4page.js), so a click on a plant does what they do there. The rod and the net were always ready (click the water, click a bug);
   chosen, E or Space casts in front of you or nets the bug in reach before anything else, and the tool is in your hand whenever you stand,
   on every screen: friends see it (look `g.t`, lib/friends/live.mjs GEAR: an older app leaves it out). Walking, the figure's drawings are
   the same whatever the tool, so a change of tool never makes the walker draw itself again.
   X puts back what is in your hand; I opens your bag, B is Build.

     gardenB2Tools()              the ring's tools you have            gardenB2RingTool()   the one chosen ('hands' while a pocket's thing is held)
     gardenB2PickTool(id, o)      choose one (o.toggle: the same again is Hands)   gardenB2Step(d)   the next (1) or previous (-1)
     gardenB2PutBack()            what is in your hand goes back in your pockets
     gardenB2Fan(on, ms)          the other tools up, or away again; ms: for so long
     gardenB2Bar(box, m)          the two plates and the fan, drawn into the hotbar's place (94-garden-world-2hud.js _ghBar)
     gardenB2SlotKey(n) / gardenB2Key(ev, k) / gardenB2Wheel(dy)   numbers, T I X, the wheel over the ring
     gardenB2GearLook(out)        the tool in your hand, for your figure and for friends (94-garden-fish-7gear.js gardenGearLook)
     gardenB2HeldTool(t, gear)    that tool drawn in a figure's hand (94-garden-art-g-player.js), yours or a friend's
     gardenB2Interact()           E or Space with the rod or the net chosen (94-garden-world-0walk.js gardenWorldInteract)
   ============================================================ */
function gardenB2Tools() {
  let items = {}; try { items = gardenWallet().items; } catch (e) { items = {}; }
  return GB2_TOOLS.filter(t => !t.need || Math.floor(Number(items[t.need]) || 0) > 0);
}
/** The bar's two groups, in the order of the number keys. */
const GB2_BAR = Object.freeze([['hands', 'can', 'shears', 'spade', 'rod', 'net'], ['till', 'seeds', 'basket']]);
function gardenB2BarTools() { const have = gardenB2Tools(); return GB2_BAR.map(g => g.map(id => have.find(t => t.id === id)).filter(Boolean)); }
function gardenB2RingTool() {
  let t = 'hand'; try { t = _gdpTool(); } catch (e) { t = 'hand'; }
  const by = t !== 'hand' && GB2_TOOLS.find(r => r.page === t && r.id !== 'hands');   // (the can, the shears, the spade: the page's own tools; every other is the page's hand, below)
  if (by) return by.id;
  if (t === 'hand' && _gb2.tool && _gb2.tool !== 'hands' && GB2_TOOLS.some(r => r.id === _gb2.tool && r.page === 'hand')) return _gb2.tool;   // (the rod, the net, the path kit, the hoe, the stakes: the page's hand)
  return 'hands';
}
function _gb2ToolName(id) {
  try { if (id === 'rod') return gardenRod().name || 'Fishing rod'; if (id === 'net') return gardenNet().name || 'Bug net'; } catch (e) { /* the row's name */ }
  const T = GB2_TOOLS.find(t => t.id === id); return T ? T.name : '';
}
function gardenB2PickTool(id, o) {
  const tools = gardenB2Tools(); let T = tools.find(t => t.id === id); if (!T) return false;
  if (o && o.toggle && gardenB2RingTool() === id && id !== 'hands' && !_gb2HandItem()) T = tools[0];   // the same tool again: put it away
  if (typeof gardenB2HandsEsc === 'function') gardenB2HandsEsc();   // (what was in your hands goes back: a tool needs both of them)
  if (typeof gardenB2LandStop === 'function') gardenB2LandStop();
  _gb2.tool = T.id;
  try { _gdp.seed = ''; _gdp.decor = ''; _gdpPickTool(T.page); } catch (e) { /* no page */ }
  _gb2GearChanged(); _gb2RingPaint();
  try { if (typeof gardenSfx === 'function') gardenSfx('tab'); } catch (e) { /* quiet */ }
  return true;
}
function gardenB2Step(d) {
  const tools = gardenB2BarTools().flat(); if (!tools.length) return false;
  const i = Math.max(0, tools.findIndex(t => t.id === gardenB2RingTool()));
  const ok = gardenB2PickTool(tools[(i + (d < 0 ? tools.length - 1 : 1)) % tools.length].id); gardenB2Fan(true, 1900); return ok;
}
function gardenB2PutBack() {
  if (typeof gardenB2HandsBack === 'function' && gardenB2HandsBack()) return true;   // (your hands: 94-garden-zz-8build2-hands.js)
  if (!_gb2HandItem()) return false;
  try { _gdp.seed = ''; _gdp.decor = ''; _gdpPickTool('hand'); } catch (e) { /* no page */ }
  _gb2.tool = 'hands'; _gb2GearChanged(); _gb2RingPaint();
  return true;
}
/** Your figure and friends' screens learn of the change: the ring answers at once, the figure is drawn again in the next quiet moment
 *  (a new standing drawing is 20 to 40 ms of work: not in the frame of the click), friends within a second and a half. */
function _gb2GearChanged() {
  try { if (typeof _gplGearMemo !== 'undefined') _gplGearMemo.at = -1e9; } catch (e) { /* fine */ }
  if (!_gb2.bodySoon) {
    _gb2.bodySoon = true;
    const redraw = () => { _gb2.bodySoon = false; try { if (typeof _gplGearMemo !== 'undefined') _gplGearMemo.at = -1e9; if (typeof _gwBody === 'function' && typeof _gw !== 'undefined' && _gw.on) _gwBody(); } catch (e) { /* the next frame */ } };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(redraw, { timeout: 300 }); else setTimeout(redraw, 60);
  }
  try { _gdEmit('tool', { tool: gardenB2RingTool() }); } catch (e) { /* fine */ }
}
function _gb2RingPaint() { try { const box = _ghBox(); if (box) { _gh.bar = ''; _ghBar(box, gardenHere()); } } catch (e) { /* no stage */ } }

/* ---------- the keys and the wheel ---------- */
function gardenB2SlotKey(n) {
  if (!gardenB2On()) return null;
  const T = gardenB2BarTools().flat()[n - 1]; if (!T) return false;
  const ok = gardenB2PickTool(T.id, { toggle: true }); gardenB2Fan(true, 1500); return ok;
}
function gardenB2Key(ev, k) {
  if (!gardenB2On() || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
  if (k === 't' || k === 'T') { if (!ev.repeat) gardenB2Step(1); return true; }   // (Shift runs: T while running is still the next tool)
  if (k === 'i' || k === 'I') { if (!ev.repeat) gardenSlotPick('bag', true); return true; }
  if ((k === 'x' || k === 'X') && (_gb2HandItem() || (typeof gardenB2Holding === 'function' && gardenB2Holding()))) { if (!ev.repeat) gardenB2PutBack(); return true; }
  if ((k === 'r' || k === 'R' || k === 'Escape') && !ev.shiftKey && !ev.repeat && typeof gardenFarmR === 'function' && gardenFarmR(k)) return true;   // (the seed pouch: 94-garden-grow-f2hands.js)
  if ((k === 'r' || k === 'R') && !ev.shiftKey) {   // R: turn what you hold, or the next stones and ground for the path kit and the hoe
    if (typeof gardenB2Holding === 'function' && gardenB2Holding()) { if (!ev.repeat) gardenB2Turn(); return true; }
    if (typeof gardenB2LandStyle === 'function' && gardenB2LandStyle(1)) return true;
    return false;
  }
  if (k === 'Escape') {
    if (typeof gardenB2LandEsc === 'function' && gardenB2LandEsc()) return true;
    if (typeof gardenB2HandsEsc === 'function' && gardenB2HandsEsc()) return true;
  }
  return false;
}
let _gb2WheelAt = 0, _gb2WheelSum = 0, _gb2WheelLast = 0;
/** A turn of the wheel over the ring: one tool a notch (down the next, up the one before); a trackpad's little deltas add up first. */
function gardenB2Wheel(dy) {
  if (!gardenB2On() || !dy) return false;
  const now = performance.now(); if (now - _gb2WheelLast > 300) _gb2WheelSum = 0; _gb2WheelLast = now; _gb2WheelSum += dy;
  if (now - _gb2WheelAt < 140 || Math.abs(_gb2WheelSum) < 24) return true;
  const d = _gb2WheelSum; _gb2WheelSum = 0; _gb2WheelAt = now; gardenB2Step(d > 0 ? 1 : -1); return true;
}
/** The wheel on the stage, taken before the world's own wheel sees it: over the ring it steps the tools (no key needed); over the world
 *  with Shift held (you are running) Chrome and Edge turn a notch sideways (deltaY 0), which the world's zoom never saw, so it zooms here,
 *  with the world's own notch sum (24 px, 65 ms). Ctrl and the wheel stay the pinch zoom's; over a panel the wheel scrolls as always. */
let _gb2ZoomSum = 0, _gb2ZoomAt = 0;
function _gb2WheelBind(box) {
  if (!box || box._gb2Wheel) return; box._gb2Wheel = true;
  box.addEventListener('wheel', (ev) => {
    if (ev.ctrlKey || ev.metaKey || !ev.target) return;
    const ring = ev.target.closest ? ev.target.closest('.gd-hotbar.gb2-on') : null;
    if (ring) { if (gardenB2Wheel(ev.deltaY || ev.deltaX)) { ev.preventDefault(); ev.stopPropagation(); } return; }
    if (!ev.shiftKey || ev.deltaY || !ev.deltaX || ev.target.tagName !== 'CANVAS') return;   // (a plain notch, or one the browser left upright: the world zooms it itself)
    const nw = typeof GardenNative !== 'undefined' && GardenNative.active() ? GardenNative.world() : null;
    if (!nw || typeof nw.zoom !== 'function' || GardenNative.inRoom() || (typeof _gdpPopOpen === 'function' && _gdpPopOpen())) return;
    ev.preventDefault(); ev.stopPropagation();
    _gb2ZoomSum += ev.deltaX; const now = performance.now();
    if (Math.abs(_gb2ZoomSum) >= 24 && now - _gb2ZoomAt > 65) { nw.zoom(_gb2ZoomSum > 0 ? 1 : -1); _gb2ZoomSum = 0; _gb2ZoomAt = now; if (typeof _gwUpdateCamUi === 'function') _gwUpdateCamUi(); }
  }, { capture: true, passive: false });
}

/* ---------- the bar ---------- */
function _gb2ToolSvg(id) {
  try {
    if (id === 'hands') return _GH_GLYPH.hand;
    if (id === 'can') return _GH_GLYPH.water;
    if (id === 'shears') return gardenHas('tool:golden-shears') > 0 ? gardenIconSvg('golden-shears', { kind: 'tool', px: 34 }) : _GH_GLYPH.trim;
    if (id === 'spade') return _GH_GLYPH.dig;
    if (id === 'rod') return gardenCatchSvg('rod', gardenRod().id, 36);
    if (id === 'net') return gardenCatchSvg('net', gardenNet().id, 36);
    if (_GB2_GLYPH[id]) return _GB2_GLYPH[id];
  } catch (e) { /* the hand */ }
  return _GH_GLYPH.hand;
}
/* the building tools on the ring, painted like the rest of it (lit from the upper left) */
const _GB2_GLYPH = Object.freeze({
  till: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M25 4L10 21" stroke="#a8743e" stroke-width="3" stroke-linecap="round"/><path d="M25.300 3.700l1 1" stroke="#6a4a24" stroke-width="2" stroke-linecap="round"/><path d="M12 19L6.500 16.500 3.500 23l6 2.500 4-4z" fill="#aab4ba" stroke="#5a646c" stroke-width="1.400" stroke-linejoin="round"/><path d="M3 28q3.500-3.500 7 0t7 0 7 0 6 0" fill="none" stroke="#6b4a30" stroke-width="2.400" stroke-linecap="round"/></svg>',
  seeds: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 10c-4 5-5 9-4 13 1 4 5 5 11 5s10-1 11-5c1-4 0-8-4-13z" fill="#b8935a" stroke="#5e4224" stroke-width="1.400"/><path d="M8 10q8 3.500 16 0l1.500-3.500q-9.500-3-19 0z" fill="#d2b07a" stroke="#5e4224" stroke-width="1.400" stroke-linejoin="round"/><path d="M10 11.500q6 2 12 0" fill="none" stroke="#8a3d2c" stroke-width="1.800" stroke-linecap="round"/><path d="M16 25v-5" stroke="#3f6b2c" stroke-width="1.800" stroke-linecap="round"/><path d="M16 20.500c-4 .5-5-2-5-3.500 3 0 5 1 5 3.500zM16 19.500c0-3 2-4 5-4 0 2.500-1.500 4.500-5 4z" fill="#79a84a" stroke="#3f6b2c" stroke-width="1"/></svg>',
  basket: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 15C7 5 25 5 25 15" fill="none" stroke="#8a5f2c" stroke-width="2.400" stroke-linecap="round"/><circle cx="11.500" cy="13.500" r="3" fill="#c8553a"/><circle cx="16.500" cy="12.500" r="3.200" fill="#d99a3a"/><circle cx="21" cy="13.700" r="2.800" fill="#7d9447"/><path d="M4 14.500h24l-2.600 11a2.500 2.500 0 0 1-2.400 2H9a2.500 2.500 0 0 1-2.400-2z" fill="#c4954f" stroke="#5e4224" stroke-width="1.400" stroke-linejoin="round"/><path d="M5.200 19h21.600M6.200 23h19.600M11 14.800l1.200 12.400M16 14.800v12.400M21 14.800l-1.200 12.400" stroke="#8a5f2c" stroke-width="1.100" fill="none"/></svg>',
  paths: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 12c-2 4-3 8-3 11a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4c0-3-1-7-3-11z" fill="#a8824e" stroke="#5e4224" stroke-width="1.400"/><path d="M8 12c4-2 12-2 16 0" fill="none" stroke="#5e4224" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="11.500" cy="9.800" rx="3.400" ry="2.400" fill="#c9c2b1" stroke="#77726a" stroke-width="1"/><ellipse cx="17.500" cy="8.600" rx="3.600" ry="2.600" fill="#d8d2c2" stroke="#77726a" stroke-width="1"/><ellipse cx="22" cy="10.200" rx="2.800" ry="2.100" fill="#bdb6a4" stroke="#77726a" stroke-width="1"/><path d="M9 19h14M10 23h12" stroke="#8a6638" stroke-width="1" stroke-dasharray="2 2"/></svg>',
  hoe: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M24 4L9 23" stroke="#a8743e" stroke-width="3" stroke-linecap="round"/><path d="M24.500 3.500l1.200 1.200" stroke="#6a4a24" stroke-width="2" stroke-linecap="round"/><path d="M9.500 21.500L4 20l-1 4.500 8.500 2.500 1.500-3z" fill="#aab4ba" stroke="#5a646c" stroke-width="1.400" stroke-linejoin="round"/><path d="M5 25.500l6 1.800" stroke="#6b4a30" stroke-width="2.400" stroke-linecap="round" opacity=".8"/><path d="M14 29q5-3 12-1" stroke="#6b4a30" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></svg>',
  stakes: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 27V9M24 27V9" stroke="#a8743e" stroke-width="3" stroke-linecap="round"/><path d="M8 9l-1.600-3h3.200zM24 9l-1.600-3h3.200z" fill="#a8743e" stroke="#6a4a24" stroke-width="1"/><path d="M8 13Q16 17 24 13" fill="none" stroke="#e8e2d0" stroke-width="1.600"/><path d="M8 13Q16 17 24 13" fill="none" stroke="#c0453a" stroke-width="1.600" stroke-dasharray="3 3"/><path d="M4 28h24" stroke="#6b8a3a" stroke-width="2.400" stroke-linecap="round" opacity=".7"/></svg>',
});
/** How many of a thing are in your pockets. */
function _gb2InPockets(v, item) { let n = 0; for (const e of v.slots) if (e && e.i === item) n += e.n; return n; }
/** The real thing as a picture, kept for as long as the page: the bar is drawn anew at every change, a picture that is there stays there. place: the same tool may stand in two places. */
const _gb2Pics = new Map();
function _gb2Pic(place, key, svg) { const k = place + key; let e = _gb2Pics.get(k); if (e) return e; const V = window.Vale3D, real = V && V.tools && V.found && V.found.picture ? /^(ware|plant):/.test(key) ? key.replace(/^ware:/, '') : shopPic(key) : ''; e = facePic(real, () => svg()); if (!real) e._pic = null; e.innerHTML = svg(); e.classList.add('is-flat'); if (real) { if (_gb2Pics.size > 60) _gb2Pics.clear(); _gb2Pics.set(k, e); } return e; }   // (its drawn icon until the picture has been taken)
const _GB2_PIC = { can: 'tool:can', shears: 'tool:shears', spade: 'tool:spade', till: 'tool:hoe', seeds: 'tool:pouch', basket: 'tool:basket', paths: 'tool:path', hoe: 'tool:hoe', stakes: 'tool:stakes' };
function _gb2ToolPic(place, id, rid, nid) { const svg = () => _gb2ToolSvg(id); if (id === 'hands') { const e = faceEl('span', 'vf-pic is-flat'); e.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' + _GB2_HAND + '</svg>'; return e; } return _gb2Pic(place, id === 'rod' && rid ? 'gear:' + rid : id === 'net' && nid ? 'gear:' + nid : _GB2_PIC[id] || 'tool:' + id, svg); }
const _GB2_HAND = '<path d="M11.500 27.500c-2.600-2.400-5.200-6.300-6.500-8.800-.8-1.600 1.300-3.100 2.700-1.700l2.300 2.400V8.300c0-2.300 3.100-2.300 3.100 0v6.200-8.800c0-2.300 3.200-2.300 3.200 0v8.800-7.500c0-2.200 3.100-2.200 3.100 0v8.200-4.900c0-2.100 2.900-2.100 2.900 0v9.100c0 3.700-1.300 6-3.100 8.100z" fill="#f4e9cf" stroke="#14263c" stroke-width="1.500" stroke-linejoin="round"/>';
/* ---------- the rest of the tools: up when wanted (the pointer on the tool, a press on it, T, a number, the wheel), down by themselves ---------- */
let _gb2FanT = 0;
function gardenB2Fan(on, ms) {
  const box = _ghBox(), el = box && box.querySelector(':scope > .gd-hotbar'); if (!el) return false; clearTimeout(_gb2FanT); _gb2.fan = !!on; el.classList.toggle('is-fan', !!on); box.classList.toggle('vh-fanned', !!on); const b = el.querySelector('.vh-tool'); if (b) b.setAttribute('aria-expanded', String(!!on));
  if (on && ms) _gb2FanT = setTimeout(() => { if (el.matches(':hover')) gardenB2Fan(true, 1200); else gardenB2Fan(false); }, ms); return true;
}
const _gb2FanName = (el, text) => { const n = el.querySelector('.vh-name'); if (n && n.textContent !== text) n.textContent = text; };
function gardenB2Bar(box, m) {
  if (!gardenB2On()) return false;
  const v = gardenB2View(), cur = gardenB2RingTool(), held = _gb2HandItem(), tools = gardenB2BarTools().flat();
  let rid = '', nid = ''; try { rid = gardenRod().id; nid = gardenNet().id; } catch (e) { /* none */ }
  const heldN = held ? _gb2InPockets(v, held) : 0, H = typeof gardenB2Held === 'function' ? gardenB2Held() : null, Fs = typeof gardenFarmSlot === 'function' ? gardenFarmSlot() : null, Ls = Fs || (typeof gardenB2LandSlot === 'function' ? gardenB2LandSlot() : null), moving = typeof _gdp !== 'undefined' && _gdp.moving || null;
  const key = ['gb2', window.Vale3D && Vale3D.tools && Vale3D.found && Vale3D.found.picture ? 1 : 0, cur, held, heldN, H ? (H.uid || H.id || H.k) + ':' + (H.r || 0) : '', Ls ? Ls.key : '', v.used, v.size, tools.map(t => t.id).join(','), rid, nid, m && m.visit ? 1 : 0, _gh.bag ? 1 : 0, gardenHas('tool:golden-shears') > 0 ? 1 : 0, moving ? moving.uid : '', v.slots.some(e => e && e.i === 'decor:storage-chest') && typeof _gb2ChestOut === 'function' && !_gb2ChestOut() ? 'c' : ''].join('|');
  const el = _ghHost(box, 'gd-toolbar gd-hotbar');
  if (_gh.bar === key && el.firstChild && el.classList.contains('gb2-on')) return true;
  _gh.bar = key;
  const B = (cls, data, aria, tip, k, pic, n) => { const b = faceEl('button', 'gd-slot vf-hit ' + cls); b.type = 'button'; Object.assign(b.dataset, data); b.setAttribute('aria-label', aria); if (tip) b.dataset.tip = tip; if (pic) b.appendChild(pic); if (k) { const q = faceEl('kbd', 'vf-key', k); q.setAttribute('aria-hidden', 'true'); b.appendChild(q); } if (n != null) b.appendChild(faceEl('i', 'gd-slotn', String(n))); return b; };
  const svgPic = (html) => { const e = faceEl('span', 'vf-pic is-flat'); e.innerHTML = html; return e; }, hadFocus = el.contains(document.activeElement) && (document.activeElement.dataset.gb2Tool || document.activeElement.dataset.gb2 || document.activeElement.dataset.slot);
  // the fan: every tool with its number, and Build
  const fan = faceEl('div', 'vh-fan vf-enamel is-yours'); fan.setAttribute('role', 'group'); fan.setAttribute('aria-label', 'Your tools'); const name = faceEl('span', 'vh-name', _gb2ToolName(cur)); name.setAttribute('aria-hidden', 'true'); fan.appendChild(name);
  tools.forEach((t, i) => { const nm = _gb2ToolName(t.id), b = B('gb2-tool', { gb2Tool: t.id, tool: t.page }, nm + ' (' + (i + 1) + ')', '', String(i + 1), _gb2ToolPic('f:', t.id, rid, nid)); b.setAttribute('aria-pressed', !held && cur === t.id ? 'true' : 'false'); fan.appendChild(b); });
  fan.appendChild(B('gb2-buildbtn', { gb2: 'build' }, 'Build (B)', '', 'B', svgPic(icon('hammer'))));
  // what is in your hand: the thing itself, else the tool
  let tool; const what = (data, aria, tip, k, pic, n) => { tool = B('vh-tool vf-enamel is-yours is-held', data, aria, tip, k, pic, n); tool.setAttribute('aria-pressed', 'true'); };
  if (moving && !held) what({ gb2: 'stopmove' }, 'Moving it: click where it should go. Stop (Esc)', 'Click where it should go. Esc stops', 'Esc', _gb2Pic('m:', (moving.kind === 'plant' ? 'plant:' : 'decor:') + moving.id, () => gardenIconSvg(moving.id, { kind: moving.kind === 'plant' ? 'plant' : 'decor', px: 64 })));
  else if (held) { const nm = gardenB2Name(held); what({ gb2: 'putback' }, `${nm} in your hand, ${heldN} in your bag. Put it back (X)`, nm + ': click to put it down, X puts it back', 'X', _gb2Pic('m:', held, () => gardenB2Svg(held, 64)), heldN > 1 ? heldN : null); }
  else if (H) {   // a thing you carry that is not from your pockets: a bench you picked up, a plant in its pot, a sign you made
    const back = H.backWords || (H.placed && !H.visit ? 'X puts it in your bag' : 'X puts it back'), nm = H.name || 'It', draw = () => (H.icon ? H.icon : gardenIconSvg(H.id, { kind: H.m === 'plants' || H.k === 'seed' ? 'plant' : 'decor', stage: H.stage, r: H.r, v: H.v, px: 64 }));
    let pic; try { pic = !H.icon && H.id && (H.k === 'decor' || H.m === 'decor') ? _gb2Pic('m:', 'decor:' + H.id, draw) : svgPic(draw()); } catch (e) { pic = svgPic(icon('move')); } what({ gb2: 'putback' }, nm + ' in your arms. ' + back, nm + ': click to put it down, ' + back, 'X', pic);
  } else { const nm = _gb2ToolName(cur); tool = B('vh-tool vf-enamel is-yours', { gb2: 'fan' }, nm + ' in your hand. Choose another (T)', '', 'T', _gb2ToolPic('m:', cur, rid, nid)); tool.setAttribute('aria-haspopup', 'true'); tool.setAttribute('aria-expanded', String(!!_gb2.fan)); }
  const row = [tool];
  if (H && ((H.def && H.def.rot && (H.k === 'decor' || H.m === 'decor')) || H.turn)) row.push(B('vh-side vf-enamel is-yours gb2-turn', { gb2: 'turn' }, 'Turn it (R)', 'Turn it', 'R', svgPic(icon('rotate-cw'))));
  if (Ls && !H) row.push(B('vh-side vf-enamel is-yours gb2-style', { gb2: 'style' }, Ls.name + '. R for the next', Ls.name + ': R for the next one', 'R', svgPic(Ls.svg)));
  const full = v.free <= 0, fill = v.size ? v.used / v.size : 0;
  const chestWaits = v.slots.some(e => e && e.i === 'decor:storage-chest') && typeof _gb2ChestOut === 'function' && !_gb2ChestOut() && !(m && m.visit);   // (your chest is still in your pockets: a little dot until it is down)
  const bag = B('vh-bag vf-enamel is-yours gd-slot-bag gb2-bagbtn' + (full ? ' is-full' : fill >= 0.85 ? ' is-nearly' : ''), { slot: 'bag' }, `Your bag: ${v.used} of ${v.size} places taken (I)${chestWaits ? '. Your storage chest is in it' : ''}`, `Bag, ${v.used} of ${v.size}`, 'I', _gb2Pic('m:', 'ware:satchel:0', () => _GH_GLYPH.bag)); bag.setAttribute('aria-pressed', _gh.bag && _gb2.panel !== 'build' ? 'true' : 'false');
  if (full || fill >= .85) bag.appendChild(faceEl('span', 'gb2-bagcap', full ? 'Full' : v.used + '/' + v.size)); if (chestWaits) { const d = faceEl('i', 'gb2-newdot'); d.setAttribute('aria-hidden', 'true'); bag.appendChild(d); } row.push(bag);
  el.replaceChildren(fan, ...row); el.classList.add('gb2-on'); el.classList.toggle('is-fan', !!_gb2.fan); el.setAttribute('role', 'toolbar'); el.setAttribute('aria-label', 'What you hold, and your bag');
  if (hadFocus) { const q = el.querySelector(`[data-gb2-tool="${hadFocus}"],[data-gb2="${hadFocus}"],[data-slot="${hadFocus}"]`) || tool; q.focus({ preventScroll: true }); }
  _gb2WheelBind(box);
  if (!el._gb2Bound) {
    el._gb2Bound = true; let over = 0;
    el.addEventListener('click', (ev) => {
      const t = ev.target.closest('[data-gb2-tool]'); if (t) { ev.stopPropagation(); gardenB2PickTool(t.dataset.gb2Tool, { toggle: true }); gardenB2Fan(true, ev.detail ? 900 : 2200); if (ev.detail) _ghFocusStage(box); return; }
      const d = ev.target.closest('[data-gb2]'), q = d && d.dataset.gb2; if (q) ev.stopPropagation();
      if (q === 'fan') { const now = performance.now(); if (_gb2.fan && now - over > 500) gardenB2Fan(false); else gardenB2Fan(true, 6000); return; }   // (the pointer coming on to it has opened it already: that press leaves it open)
      if (q === 'build') { gardenB2Fan(false); gardenBuildGo(); return; }
      if (q === 'putback') { gardenB2PutBack(); return; }
      if (q === 'turn') { if (typeof gardenB2Turn === 'function') gardenB2Turn(); return; }
      if (q === 'style') { if (typeof gardenFarmR === 'function' && gardenFarmR('r')) return; if (typeof gardenB2LandStyle === 'function') gardenB2LandStyle(1); return; }
      if (q === 'stopmove') { if (typeof gardenMoveEnd === 'function') gardenMoveEnd(); return; }
      if (ev.target.closest('[data-slot="bag"]')) { ev.stopPropagation(); gardenB2Fan(false); gardenSlotPick('bag'); }
    });
    el.addEventListener('pointerover', (ev) => { if (ev.pointerType === 'touch') return; const t = ev.target.closest('[data-gb2-tool],[data-gb2]'); if (!t) return; if (t.dataset.gb2 === 'fan' && !_gb2.fan) { over = performance.now(); gardenB2Fan(true); } if (t.closest('.vh-fan')) _gb2FanName(el, t.dataset.gb2 === 'build' ? 'Build' : _gb2ToolName(t.dataset.gb2Tool)); });
    el.addEventListener('focusin', (ev) => { const t = ev.target.closest('.vh-fan [data-gb2-tool]'); if (t) _gb2FanName(el, _gb2ToolName(t.dataset.gb2Tool)); });
    el.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch' && _gb2.fan) gardenB2Fan(true, 380); });
    box.addEventListener('pointerdown', (ev) => { if (_gb2.fan && !el.contains(ev.target)) gardenB2Fan(false); }, { passive: true, capture: true });
  }
  return true;
}

/* ---------- the tool in your hand, on every screen ---------- */
function gardenB2GearLook(out) { try { const t = gardenB2RingTool(); if (t && t !== 'hands') out.t = t; } catch (e) { /* hands */ } return out; }
/** The tool as a figure holds it while walking or standing: the hand on its handle at 0,0, in the walker's units (about 70 tall). */
const _GB2_IN_HAND = Object.freeze({
  shears: () => '<g transform="rotate(10)"><path d="M-1.6 6L-3 21.4L-.2 22.6z" fill="#c8d0d6"/><path d="M1.6 6L3.2 21L.6 22.6z" fill="#9aa4aa"/><path d="M-.6 7.4L-1.6 20" stroke="#ffffff" stroke-width=".5" opacity=".7"/><path d="M-2.4 -1.6q-4.6 2.4 -2.6 7.2q2.6 2.2 5 -1.2z" fill="none" stroke="#c0453a" stroke-width="1.8"/><path d="M2.4 -1.6q4.6 2.4 2.6 7.2q-2.6 2.2 -5 -1.2z" fill="none" stroke="#a8382e" stroke-width="1.8"/><circle cx="0" cy="5.6" r="1.1" fill="#5a646c"/></g>',
  // (the rod and the net are carried at rest, their tips no higher than the head: a drawing reaching past the figure's own height makes
  // the figure's picture larger, and the first choice of the rod, drawn tall, cost a 112 ms task where the can cost 14)
  net: (gear) => { let hoop = '#8a6a3a'; try { const d = gear && gear.n ? gardenGearDef(gear.n) : null; if (d && d.kind === 'net' && typeof GARDEN_NET_HOOP !== 'undefined') hoop = GARDEN_NET_HOOP[d.tier - 1] || hoop; } catch (e) { /* plain */ } return `<path d="M0 3L8 -15.5" stroke="#6a4a2a" stroke-width="1.8" stroke-linecap="round"/><path d="M.5 2L7.6 -14.4" stroke="#b08a5a" stroke-width=".6" opacity=".8"/><g transform="rotate(22 10.2 -21)"><ellipse cx="10.2" cy="-21" rx="4.4" ry="5.6" fill="#f4f0e6" fill-opacity=".42"/><path d="M6.8 -22.6q3.4 4.6 6.8 0M6.4 -19.4q3.8 3 7.6 0M10.2 -26.4v10.8" stroke="#e8e2d0" stroke-width=".5" opacity=".8" fill="none"/><ellipse cx="10.2" cy="-21" rx="4.4" ry="5.6" fill="none" stroke="${hoop}" stroke-width="1.3"/></g>`; },
  rod: (gear) => { if (gear && gear.rk && typeof gardenLookRodInHand === 'function' && typeof gardenLookDef === 'function' && gardenLookDef(gear.rk)) return gardenLookRodInHand(gear.rk); let L = { c: '#7a5a34', w: 1.7 }; try { if (gear && gear.r && typeof gardenRodLook === 'function') L = gardenRodLook(gear.r); } catch (e) { /* plain */ } return `<path d="M0 3L12.6 -22" stroke="${L.c}" stroke-width="${L.w}" stroke-linecap="round"/><path d="M.4 2L12 -20.8" stroke="#ffffff" stroke-width=".5" opacity=".35"/><circle cx="1.2" cy="1" r="2.4" fill="#4a3a2a"/><path d="M12.6 -22Q14.2 -13 13.8 -6" stroke="#e8e8e0" stroke-width=".4" fill="none" opacity=".7"/>`; },
});
/** pose: only standing ('idle') shows it in the hand. Walking keeps the same drawings whatever tool is chosen, so the walker's drawings,
 *  made once (20 to 40 ms each), are never made again after a change of tool (speed: no frame over 33 ms while walking). */
function gardenB2HeldTool(t, gear, pose) {
  if (!t || t === 'hands' || (pose && pose !== 'idle')) return null;
  let art = '';
  try {
    if (t === 'can' || t === 'spade') { const T = _gplTools(); art = t === 'can' ? T.can() : T.spade(); if (t === 'can' && gear && gear.c && typeof GARDEN_CAN_LOOK !== 'undefined' && GARDEN_CAN_LOOK[gear.c]) art = art.split('#6f9ab0').join(GARDEN_CAN_LOOK[gear.c]); }
    else if (_GB2_IN_HAND[t]) art = _GB2_IN_HAND[t](gear);
  } catch (e) { art = ''; }
  if (!art) return null;   // (a tool this app does not know, from a newer friend: their hand is drawn empty)
  return (h) => `<g class="gb2-inhand" transform="translate(${(+h[0]).toFixed(2)} ${(+h[1]).toFixed(2)})">${art}</g>`;
}

/* ---------- Enter with the rod or the net out ---------- */
function gardenB2Interact() {
  if (typeof gardenBuildOn === 'function' && gardenBuildOn()) return false;   // (build mode has the pointer: 94-garden-found-5mode.js)
  const t = gardenB2On() ? gardenB2RingTool() : 'hands';
  if ((t !== 'rod' && t !== 'net') || typeof _gw === 'undefined' || !_gw.on) return false;
  if (t === 'net') {
    if (typeof gardenNetSwing !== 'function') return false;
    const R = gardenNet().st.reach * 1.35;
    for (const b of _gw.bugs ? _gw.bugs.values() : []) if (!b.hidden && Math.hypot(b.x - _gw.px, (b.y - _gw.py) * 1.4) < R) { gardenNetSwing(null); return true; }
    if (!(typeof _ga !== 'undefined' && _ga.near) && typeof _gwNetAir === 'function') { _gwNetAir(); return true; }   // (nothing here and nothing offered: a swing at the air, not the card of the plant beside you)
    return false;   // (no bug in reach: E does what the prompt says)
  }
  if (typeof gardenFishFront !== 'function') return false;
  if (typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6 && _gw.px < GARDEN_ROOM_X) { if (!gardenFishAhead()) return false; gardenFishFront(); return true; }
  const W = GARDEN_WORLD, px = Math.floor(_gw.px), py = Math.floor(_gw.py), range = gardenRod().st.range;
  const wet = (x, y) => (typeof gardenWaterContainsPoint === 'function' ? gardenWaterContainsPoint(x + .5, y + .5) : gardenIsWater(x, y));
  for (let r = 1; r <= range; r++) for (const dy of [1, 0, -1]) { const x = px + _gw.face * r, y = py + dy; if (x >= 0 && x < W.cols && y >= 0 && y < W.rows && wet(x, y)) { gardenFishFront(); return true; } }
  for (let r = 1; r <= range; r++) if (py + r < W.rows && wet(px, py + r)) { gardenFishFront(); return true; }
  return false;
}

/* ---------- looking after your pockets while the garden is open (here: it needs wdMod, 94-garden-wonder-0kit.js) ---------- */
wdMod({
  id: 'b2-pockets', fun: false, visit: true,
  begin() { _gb2.live = true; _gb2.base = null; _gb2.obj = null; if (!_gh.bag) { _gb2.panel = 'pockets'; _gb2.at = null; } _gb2Watch(); },
  tick() { _gb2Watch(); if (typeof _gb2StoreWalk === 'function') _gb2StoreWalk(); },
  end() { _gb2.live = false; _gb2.base = null; _gb2.panel = 'pockets'; _gb2.at = null; },
});
if (typeof document !== 'undefined') document.addEventListener('opendash:garden', () => { if (!_gb2.live) return; clearTimeout(_gb2.t); _gb2.t = setTimeout(_gb2Watch, 60); });
