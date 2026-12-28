/* ============================================================
   BUILD 2: YOUR HANDS. What a pocket, a bubble or a tool of the garden puts in your hands goes to build mode (94-garden-found-5mode.js): its grid, its outline, its keys.

     gardenB2Hold(item)        a thing from your pockets ('decor:bench', 'seed:rose', 'fertiliser')
     gardenB2HoldRec(e, s)     a whole thing kept in a pocket ({ u, m }: a plant in its pot, a decoration kept whole)
     gardenB2PickUp(uid)       a decoration that stands in the garden (yours, or your friend's when you play together)
     gardenB2HoldThing(H)      anything a tool makes (94-garden-zz-8build2-land.js: a sign you made, a bench of the vale): H { k, fw, fh, name, why(x, y, m), put(x, y), back() }
     gardenB2HandsBack()       back into your pockets        gardenB2HandsEsc()   nothing changes, your hands are empty
     gardenB2LiftWhole(uid)    the spade on your own plant: it comes up whole, roots and all, growth kept, into your pockets
   ============================================================ */
const _gb2h = { held: null };
const _gb2hTool = () => (typeof _fob !== 'undefined' && _fob.on ? _fob.tool : null);
function gardenB2Holding() { return !!_gb2hTool(); }
function gardenB2Held() { const T = _gb2hTool(); return _gb2h.held || (T && /^(thing|seed|feed)$/.test(T.t) ? { k: T.t === 'thing' ? 'decor' : T.t, id: T.kind, item: gardenB2HeldItem(), uid: _fob.moved && _fob.moved.uid || '', name: _foNice(T.kind) } : null); }
/** The pocket item in your hands, or '' (a thing picked up from the garden is not in your pockets until you put it there). */
function gardenB2HeldItem() { const T = _gb2hTool(); return T && !_fob.moved && /^(thing|seed|feed)$/.test(T.t) ? foStockKey({ t: T.t, id: T.kind }) : ''; }
function _gb2hThe(name) { return typeof _gdPutName === 'function' ? _gdPutName({ name }) : 'the ' + String(name || 'that').toLowerCase(); }
function _gb2hSay(text, o) { try { gardenMessage(text, Object.assign({ icon: 'hand', ms: 6000 }, o || {})); } catch (e) { /* quiet */ } }

/* ---------- holding ---------- */
const _gb2hOpen = () => { if (typeof _gw === 'undefined' || !_gw.on) return false; if (!_fob.on) foBuild(true); return _fob.on; };
function gardenB2HoldThing(H) { if (!H || !_gb2hOpen()) return false; H.fw = Math.max(1, H.fw || 1); H.fh = Math.max(1, H.fh || 1); H.r = (Number(H.r) || 0) & 3; foPickTool({ t: 'own', kind: H.k + ':' + (H.uid || H.id || 'new'), H }); _gb2h.held = H; return true; }
function gardenB2Hold(item) {
  const k = String(item || ''), i = k.indexOf(':'), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? '' : k.slice(i + 1), T = kind === 'decor' && gardenDecor(id) ? { t: 'thing', kind: id } : kind === 'seed' && gardenPlant(id) ? { t: 'seed', kind: id } : k === 'fertiliser' ? { t: 'feed', kind: 'fertiliser' } : null;
  if (!T || !_gb2hOpen()) return false; foPickTool(T); return true;
}
function gardenB2HoldRec(e, s) {
  if (!e || !e.u) return false; const kind = e.m === 'plants' ? 'plant' : 'decor', it = gardenPlacementItem(gardenModel(), kind, e.u); if (!it || !it.packed) return false; const f = kind === 'plant' ? it.def.fp || 1 : 0;
  return gardenB2HoldThing({ k: 'move', m: kind === 'plant' ? 'plants' : 'decor', uid: e.u, id: it.def.id, def: it.def, fw: f || it.def.w || 1, fh: f || it.def.h || 1, r: it.r || 0, v: it.v || 0, stage: it.stage || 1, variant: it.variant || 0, packed: true, pk: s, name: it.def.name });
}
function gardenB2PickUp(uid) {
  let m = null; try { m = gardenHere(); } catch (e) { return false; } const d = m && gardenDecorById(m, uid); if (!d || d.pend || m.visit && typeof gardenVisitMayMove === 'function' && !gardenVisitMayMove(uid)) return false; if (!_gb2hOpen()) return false; _foTake({ uid, item: 'decor:' + uid, d }); return true;
}
/** Why it may not stand there, or ''. */
function _gb2hWhy(H, x, y, m) {
  const W = GARDEN_WORLD; if (x < 0 || y < 0 || x + H.fw > W.cols || y + H.fh > W.rows) return 'That is off the edge of the garden';
  if (H.k === 'move') return _gdPlaceOk(m, H.def, x, y, H.m === 'plants' ? 'plant' : 'decor', H.uid); return typeof H.why === 'function' ? H.why(x, y, m) || '' : '';
}
function _gb2hPutAt(H, x, y) {
  let r = null; try {
    if (H.k === 'move' && H.m === 'decor' && H.def.layer !== 'ground' && gardenDecorCol(H.def) === 'full') { const why = _gb2hReachWhy(x, y, H.fw, H.fh); if (why) return _gdNo(why); }   // (a wall of fence or hedge may never shut anyone out)
    if (H.k !== 'move') return H.put(x, y); r = H.m === 'plants' ? gardenMovePlant(H.uid, x, y) : gardenMoveDecor(H.uid, x, y); if (r && r.ok && H.m === 'decor') _fgLookOf(H.uid, H.r, H.v || 0, H.name); if (r && r.ok && H.pk != null) _gb2hRecLeft(H.uid);
  } catch (e) { console.error('[garden hands]', e); return _gdNo('That did not work. Try again.'); } return r;
}
function _gb2hEnd() { const H = _gb2h.held; _gb2h.held = null; if (H && typeof H.end === 'function') { try { H.end(); } catch (e) { /* fine */ } } }
function gardenB2HandsEmpty() { if (_gb2h.held && _gb2hTool()) foPickTool(null); }
function gardenB2Turn() { if (!_gb2hTool()) return false; _foTurn(90); return true; }
function gardenB2HandsBack() { if (!_gb2hTool()) return false; _foAway(); return true; }
function gardenB2HandsEsc() { if (!_gb2hTool()) return false; foPickTool(null); return true; }
/** Would a thing that blocks walking, standing on these squares, cut off land or a door you can reach now? '' or why. (The designer's
 *  reach rule, by the walking grid: the squares it would stand on counted as shut.) Once, when you put it down. */
function _gb2hReachWhy(x, y, w, h) {
  if (typeof _gwBuildGrid !== 'function' || typeof _gb2lFlood !== 'function') return '';
  let m = null; try { m = gardenHere(); } catch (e) { return ''; }
  const W = GARDEN_WORLD, grid = _gwBuildGrid(m), before = _gb2lFlood(grid), st = W.start, g2 = new Uint8Array(grid);
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) { const i = (y + dy) * W.cols + x + dx; if (i >= 0 && i < g2.length) g2[i] = 1; }
  if (g2[st.y * W.cols + st.x]) return 'Keep this spot clear: it is where you come into the garden';
  const after = _gb2lFlood(g2);
  for (const p of gardenPropsNow()) if (p.act && p.door && (!p.needs || gardenWorkOwned(p.needs))) { const k = p.door.y * W.cols + p.door.x; if (before[k] && !after[k]) return 'That would block the way to ' + _gb2hThe(p.name); }
  for (let i = 0; i < after.length; i++) if (before[i] && !after[i] && !g2[i]) { const cx = i % W.cols, cy = (i - cx) / W.cols; return 'That would cut off ' + _gb2lPlaceName(cx, cy) + ': you could not walk there any more'; }
  return '';
}
/** A plant or decoration that was kept whole in a pocket is out in the garden now: that pocket is free. */
function _gb2hRecLeft(uid) {
  try { const v = gardenB2View(), slots = v.slots.slice(); let ch = false; slots.forEach((e, s) => { if (e && e.u === uid) { slots[s] = null; ch = true; } }); if (ch) _gb2Write(slots); } catch (e) { /* the next look clears it */ }
}

/* ---------- the spade ---------- */
/** With the spade in your hand and a plant of yours in front of you: lift it whole. */
function gardenB2HandPickRows(px, py, rows, tool) {
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  if (!m || m.worldPending || (m.visit && !m.visit.live)) return;
  if (tool === 'spade' && !m.visit) for (const p of m.plants) {
    if (p.def.special === 'heart') continue;
    const fx = p.x + p.fp / 2, fy = p.y + p.fp - 0.2;
    if (Math.hypot(fx - px, (fy - py) * 1.3) > 1.6) continue;
    const rec = _gdG().plants[p.uid]; if (!rec || rec.by) continue;
    rows.push({ key: 'b2lift:' + p.uid, act: 'b2-lift', b2: () => gardenB2LiftWhole(p.uid), words: `Lift ${_gb2hThe(p.def.name)} whole`, name: p.def.name, x: fx, y: fy, src: 'b2lift:' + p.uid, promptY: p.y + p.fp - 1.9 });
  }
}

/* ---------- the spade: a plant lifted whole ---------- */
/** Your own plant comes up whole (its growth and history kept) and goes into your pockets in a pot; with your pockets full it goes
 *  home to your storage. A friend's plant, the old oak, and a friend's garden: the spade digs as it always did. -> true when handled. */
function gardenB2LiftWhole(uid) {
  let m = null; try { m = gardenHere(); } catch (e) { return false; }
  if (!m || m.visit) return false;
  const p = gardenPlantById(m, uid), rec = _gdG().plants[uid];
  if (!p || !rec || rec.by || p.def.special === 'heart') return false;
  const name = p.def.name.toLowerCase().replace(/^the /, '');
  const r = gardenDo({ o: 'stow', u: uid, m: 'plants' }, { pre: () => _gdLiveTouched(uid), msg: `Lifted the ${name}, roots and all`, label: 'lifting the ' + name, icon: 'shovel' });
  if (!r.ok) { gameDenyOf(r, null); return true; }
  _gdEmit('dig', { uid, id: p.def.id, x: p.x, y: p.y, fp: p.fp });
  let inPk = false; try { const v = gardenB2View(), slots = v.slots.slice(), i = slots.indexOf(null); if (i >= 0) { slots[i] = { u: uid, m: 'plants' }; _gb2Write(slots); inPk = true; } } catch (e) { inPk = false; }
  try { gardenSfx('harvest'); } catch (e) { try { gardenSfx('place'); } catch (e2) { /* quiet */ } }
  _gb2hSay(inPk ? `The ${name} came up whole and is in your pockets in a pot, still growing. Hold it to plant it somewhere else.` : `Your pockets are full, so Perpetua took the ${name} home in its pot. It is in your storage, under Kept whole.`, { icon: 'shovel', ms: 6500 });
  return true;
}
