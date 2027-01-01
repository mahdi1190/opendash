/* ============================================================
   BUILD MODE, the one way to put anything anywhere: B (or the Build button), a grid on the ground, the thing in your hand seen through, and an outline of exactly the cells it will take.
     foBuild(on)      open or shut it (outdoors)        gardenBuildToggle()  the same, indoors too        gardenBuildOn()  is it on, anywhere (94-garden-found-5place.js)
     foPickTool({t, kind})     something in your hand: t = 'thing' | 'line' | 'area' | 'brush' | 'seed' | 'feed' | 'own' | 'whole' (94-garden-found-5place.js), 'land' (-6land.js), 'house' (-7house.js)
   THE HANDS. Point and the thing stands there; click and it is down, and there is another in your hand. R turns it a quarter, V is another look of it. Press and drag lays lines and areas.
     Nothing in hand: click a thing of yours and it is in your hand; click again and it is down. Delete (or X) puts it away, a right click or Esc puts it back, Esc once more ends building. Ctrl+Z, Ctrl+Y.
   You walk (W A S D), turn the picture (right button) and zoom as ever; two people can build at once, for every row is its own (94-garden-found-1state.js).
   A tool is FO_TOOLS[name] = {half, start(T), stop(), point(V, sx, sy, p), down(p), up(V), key(k), bar(O, T), free}: point() sets _fob.ok, .why and .lab (the words at the outline); p is the ground under the pointer.
   ============================================================ */
const FO_TOOLS = {};
const _fob = { on: false, el: null, ch: 'mine', q: '', tool: null, turn: 0, v: 0, s: 100, w: 0, h: 0, mx: 0, my: 0, down: null, moved: null, over: null, sel: null, ok: false, why: '', lab: null, raf: 0, n: 0 };
const _foV = () => (window.Vale3D && window.Vale3D.found && window.GardenVale3D && GardenVale3D.on() ? window.Vale3D : null), foBuildOn = () => _fob.on;
const _foE = (t, c, x, kids) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (kids) n.append(...kids.filter(Boolean)); return n; };
const _foBtn = (label, ic, f, c, tip) => { const b = _foE('button', 'fo-b' + (c ? ' ' + c : '')); b.type = 'button'; if (ic) b.innerHTML = icon(ic); if (label) b.appendChild(_foE('span', '', label)); if (tip || !label) { b.title = tip || ''; b.setAttribute('aria-label', tip || label); } b.addEventListener('click', ev => { ev.stopPropagation(); f(ev); b.blur(); }); return b; };
function _foHear(m, bad) { if (m) { _fob.say = m; _fob.sayBad = !!bad; _fob.sayT = performance.now() + 2600; } }
/* ---------- what you used last: on this device ---------- */
const _foPref = () => { const p = _gdpPrefs(); if (!p.fo || typeof p.fo !== 'object') p.fo = {}; if (!Array.isArray(p.fo.fav)) p.fo.fav = []; if (!Array.isArray(p.fo.last)) p.fo.last = []; return p.fo; }, _foKeep = () => { try { saveUI(); } catch (e) { /* later */ } };
/* ---------- the catalogue ---------- */
let _foCat = null;
const _foNice = (id) => { id = id.replace(/^(fo|ld)-/, ''); const m = /^(stall|sign|display|crates|crate|sacks|barrel|table|clock|post|statue|column)-(.+)$/.exec(id); if (m) id = /^(crates|crate|sacks|barrel|statue)$/.test(m[1]) ? m[1] + '-of-' + m[2] : m[2] + '-' + m[1]; const s = id.replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
/** Names a reader would give them, where the maker's own word does not read well. */
const _FO_NAME = Object.freeze({ 'gas-lamp-twin': 'Gas lamp, two arms', 'gas-lamp-grand': 'Gas lamp, five lights', 'brazier-street': 'Street brazier', 'stone-bench-long': 'Long stone bench', 'bench-double': 'Double bench', 'cafe-table': 'Café table', 'cafe-chair': 'Café chair', 'cafe-set': 'Café table for two', 'cafe-parasol': 'Café parasol', 'bollard-iron': 'Iron bollard', 'bollard-stone': 'Stone bollard', 'bollard-chain': 'Bollards and chain', 'ladder-leaning': 'Ladder', 'rope-coil': 'Coil of rope', 'net-poles': 'Nets on poles', hurdle: 'Wattle hurdle', 'post-box': 'Post box', 'finger-post': 'Finger post', 'barrels-stacked': 'Stacked barrels', 'wagon-loaded': 'Loaded wagon', 'crate-stack': 'Stack of crates', 'tree-grate': 'Iron tree grate', 'farm-stall': 'Farm stall', 'tavern-barrel': 'Barrel table', pedalo: 'Pedal boat', 'beach-things': 'Bucket, spade and towel', 'litter-bin': 'Litter bin' });
/** Many of one sort lie on the shelf as one; which of them it is, is chosen in the bar above. */
const _FO_FAMS = [[/^stall-/, 'Market stall'], [/^crates-/, 'Crates of goods'], [/^sign-/, 'Shop sign'], [/^p3-.*bench$/, 'Carved bench'], [/^play-ros-/, 'Rosette'], [/^play-fos-/, 'Skeleton'], [/^play-sv-/, 'Keepsake']];
/** Pieces of other people's houses and districts: they stay as they are where they stand, but nobody goes shopping for them. */
const _FO_HIDE = /^(display-|dw-|cv-|ld-|shutters$|balcony$|cellar-doors$|street-name$|notice-frame$|market-stall$|yard-sacks$|play-pz-stand$)/;
const FO_NOT = /^(fd-|fo-(?!gate)|great-tree|scaffold$|tree-guard|snow-heap|repair-heap|tram-|cab-waiting|cab-stand|display-(sundries)|ld-vlamp|door-set|drain-pipe|chimney-pots|weathervane|gatepost$|buskers-pitch|fairy-lights$|bunting$|laundry-line$|bridge-lamp|lane-lamp-wire|promenade-rail|sack-barrow|repair)/;
/** Everything that can be held: {id, name, ch, t, price}. Made once the 3D side is here. */
function foCatalogue() {
  if (_foCat) return _foCat; const V = _foV(); if (!V) return []; const out = [], seen = new Set(), add = (id, name, ch, t, price, x) => { if (seen.has(t + id)) return; seen.add(t + id); out.push(Object.assign({ id, name, ch, t, price, find: (name + ' ' + id + ' ' + ch).toLowerCase() }, x)); };
  for (const s of FO_SIZES) add(s.id, s.name, 'land', 'land', s.price, { say: s.say }); for (const p of FO_PLANS) add(p.id, p.name, 'house', 'house', p.price);
  for (const m of FO_MARKS) if (V.MARKS && V.MARKS[m.id]) add(m.id, m.name, 'mark', 'thing', m.price); for (const l of FO_LINES) add(l.id, l.name, l.cat === 'hedge' ? 'fence' : l.cat, 'line', l.price, { per: 1 }); for (const a of FO_AREAS) add(a.id, a.name, a.cat, 'area', a.price, { per: 1 });
  for (const b of [['raise', 'Raise the ground'], ['lower', 'Lower it'], ['level', 'Level it'], ['smooth', 'Smooth it']]) add(b[0], b[1], 'ground', 'brush', FO_PRICE.ground); for (const p of FO_PAINTS) add('p-' + p.id, p.name, 'ground', 'brush', FO_PRICE.paint);
  for (const [id, name] of FO_TREES) add(id, name, 'tree', 'thing', id.startsWith('tree-') ? FO_PRICE.tree : FO_PRICE.plant);
  const chap = (id, d) => { for (const c of FO_CHAPTERS) if (c.re && c.re.test(id)) return c.id; return d || 'more'; }, st = V.street.K;
  for (const id in st) if (!FO_NOT.test(id) && !(typeof V.street.K[id].named === 'string')) add(id, id.startsWith('fo-gate') ? { 'fo-gate-picket': 'Garden gate', 'fo-gate-iron': 'Iron gate', 'fo-gate-field': 'Field gate' }[id] : _FO_NAME[id] || _foNice(id), id.startsWith('fo-gate') ? 'fence' : /^(stall|crates)-/.test(id) ? 'market' : chap(id), 'thing', /lamp/.test(id) ? FO_PRICE.lamp : st[id].w > 1.6 ? FO_PRICE.big : FO_PRICE.thing);
  if (typeof GARDEN_DECOR !== 'undefined') for (const d of GARDEN_DECOR) if (d && d.id && !d.hf && !d.hp && !st[d.id] && V.has(d.id) && d.layer !== 'ground' && !/path|floor|tile|fence|hedge|wall$|pier/.test(d.id) && (d.w || 1) <= 4) add(d.id, d.name || _foNice(d.id), chap(d.id, 'garden'), 'thing', Math.max(FO_PRICE.thing, Math.min(400, d.cost || d.price || 0)), { decor: 1 });
  if (typeof GARDEN_DECOR !== 'undefined') for (const d of GARDEN_DECOR) if (d && d.id && !d.indoor && V.has(d.id)) add(d.id, d.name || _foNice(d.id), d.layer === 'ground' ? 'path' : /fence|hedge|wall$/.test(d.id) ? 'fence' : chap(d.id, 'garden'), 'thing', Math.min(400, d.cost || d.price || 0), { decor: 1, plot: 1 });   // (these know the garden's own plots only: on the shelf while you have some)
  if (typeof GARDEN_PLANTS !== 'undefined') for (const d of GARDEN_PLANTS) if (d && d.id && d.special !== 'heart') add(d.id, d.name, 'seed', 'seed', 0); add('fertiliser', 'Compost', 'seed', 'feed', 0);
  for (const q of out) if (q.t === 'thing') { const f = _FO_FAMS.find(w => w[0].test(q.id)); if (f) { q.fam = f[1]; q.find += ' ' + f[1].toLowerCase(); } if (_FO_HIDE.test(q.id)) q.hide = 1; }
  return (_foCat = out);
}
const foItem = (t, id) => foCatalogue().find(q => q.t === t && q.id === id) || null;
/** The shelf's own order: a few drawers, each made of the catalogue's chapters. */
const FO_CATS = Object.freeze([['mine', 'Yours', 'package', []], ['plant', 'Plants', 'sprout', ['seed', 'grow', 'tree']], ['seat', 'Seats', 'armchair', ['seat']], ['light', 'Lights', 'lamp', ['light']], ['garden', 'Garden', 'flower-2', ['garden']], ['town', 'Town', 'store', ['market', 'work', 'hang', 'town', 'more']], ['path', 'Paths', 'footprints', ['path', 'street']], ['fence', 'Fences', 'fence', ['fence']], ['ground', 'Ground', 'mountain', ['ground', 'water']], ['land', 'Land', 'house', ['land', 'house', 'mark']]]);
const _foCatOf = (ch) => FO_CATS.find(c => c[0] === ch || c[3].includes(ch)) || FO_CATS[0];
/** The word it goes by in your bag, how many of it you have, and what one more costs (null: not to be had). */
const foStockKey = (q) => (q.t === 'seed' ? 'seed:' + q.id : q.t === 'feed' ? 'fertiliser' : typeof gardenDecor === 'function' && gardenDecor(q.id) ? 'decor:' + q.id : 'fo:' + q.id);
const foStock = (q) => (q && /^(thing|seed|feed)$/.test(q.t) ? gardenHas(foStockKey(q)) : 0);
function foPriceOf(q) { if (!q) return null; if (q.t === 'seed' || q.t === 'feed') { try { const r = gardenPriceOf(q.t === 'feed' ? 'fertiliser' : 'seed:' + q.id); return r.price == null || r.why ? null : r.price; } catch (e) { return null; } } return q.plot ? null : foCost(q.price); }
/* ---------- open and shut ---------- */
/** B, wherever you are: the garden and the island, a room of your own, the cottage. */
function gardenBuildToggle() {
  if (_fob.on) { foBuild(false); return; } if (typeof houseArrangeToggle === 'function' && houseArrangeToggle()) return; if (typeof _frm !== 'undefined' && (_frm.on || _foHomeIn())) { foFurnish(); return; } foBuild(true);
}
const _foHomeIn = () => !!(typeof foRoomHere === 'function' && foRoomHere());
function foBuild(on) {
  on = on == null ? !_fob.on : !!on; if (on === _fob.on) return;
  if (on) { if (!_foV()) { gardenToast('Building needs the 3D garden. Turn it on in View.', { icon: 'hammer' }); return; } if (_foRole() === 'look') { gardenToast('You are only looking. Come back when your friend is in.', { icon: 'eye' }); return; } if (typeof _grm !== 'undefined' && _grm.on || _gw.boat || _gw.fishing) return; if (typeof _ga !== 'undefined' && _ga.carry) { gardenToast('Set down what you are carrying first.', { icon: 'hand' }); return; } }
  _fob.on = on; const box = _gw.box; if (box) box.classList.toggle('fo-on', on);
  if (on) { if (typeof _ghClosePanels === 'function') _ghClosePanels(box); _fob.inside = false; _fob.n = 0; _foUi(); _foStepBack(true); _fob.raf = requestAnimationFrame(_foFrame); gardenSfx('open'); }
  else { foTwoOff(); foPickTool(null); _foSelect(null); cancelAnimationFrame(_fob.raf); if (_fob.el) _fob.el.remove(); _fob.el = null; const V = _foV(); if (V) { V.found.drapeOff(''); V.found.markOff(); V.found.grid(null); } _foStepBack(false); gardenSfx('close'); }
  document.dispatchEvent(new CustomEvent('opendash:found-build', { detail: { on } }));
}
/** Building is seen from a little higher and further off; afterwards the picture comes back to where you had it, unless you have moved it yourself. */
function _foStepBack(on) { const V = _foV(), p = _gdpPrefs(), W = _fob.view; if (V && V.camSet) { const w = Number.isFinite(p.camPitch) ? p.camPitch : null; if (on) { if (w == null || w < .9) { _fob.tilt = 1; V.camSet({ pitch: .95 }); } } else if (_fob.tilt) { _fob.tilt = 0; V.camSet({ pitch: w }); } } if (on) { const d = p.camDist || 13; _fob.view = null; if (p.cam === 'fit' || d >= 16) return; _fob.view = { z: p.zoom, d: p.camDist, dz: p.camDistZ, to: 18 }; p.camDist = 18; p.camDistZ = p.zoom = 5; } else if (W) { _fob.view = null; if (p.camDist !== W.to) return; p.zoom = W.z; p.camDist = W.d; p.camDistZ = W.dz; for (const k of ['zoom', 'camDist', 'camDistZ']) if (p[k] === undefined) delete p[k]; } }
function _foUi() {
  const box = _gw.box; if (!box) return; const el = _fob.el = _foE('div', 'fo-ui'); el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Build'); for (const t of ['pointerdown', 'pointerup', 'click', 'contextmenu', 'dblclick']) el.addEventListener(t, ev => ev.stopPropagation()); el.addEventListener('wheel', ev => ev.stopPropagation(), { passive: true });
  _fob.hint = _foE('div', 'fo-hint'); _fob.hint.setAttribute('role', 'status'); _fob.opts = _foE('div', 'fo-opts'); const head = _foE('div', 'fo-head'), tabs = _foE('div', 'fo-tabs'); tabs.setAttribute('role', 'tablist');
  for (const [id, name, ic] of FO_CATS) { const b = _foBtn(name, ic, () => { if (!_fob.q && _foCatOf(_fob.ch)[0] === id) return; _fob.ch = id; _fob.q = ''; _fob.search.value = ''; _foShelf(); }, 'fo-tab', name); b.dataset.ch = id; b.setAttribute('role', 'tab'); tabs.appendChild(b); }
  const s = _fob.search = _foE('input', 'fo-search'); s.type = 'search'; s.placeholder = 'Search'; s.setAttribute('aria-label', 'Search the catalogue'); s.addEventListener('input', () => { _fob.q = s.value.trim().toLowerCase(); _foShelf(); }); s.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape' || ev.key === 'Enter') { ev.preventDefault(); if (ev.key === 'Escape') { s.value = _fob.q = ''; _foShelf(); } else { const f = _fob.shelf.querySelector('.fo-it'); if (f) f.click(); } s.blur(); } });
  _fob.undoB = _foBtn('', 'undo-2', () => _foDid(foBuildUndo()), 'fo-ic', 'Undo (Ctrl+Z)'); _fob.redoB = _foBtn('', 'redo-2', () => _foDid(foBuildRedo()), 'fo-ic', 'Redo (Ctrl+Y)');
  const more = typeof gardenB2BuildOpen === 'function' && _foRole() === 'own' ? _foBtn('', 'layers', () => { foBuild(false); gardenB2BuildOpen('plans'); }, 'fo-ic', 'Your plans') : null; head.append(...[tabs, s, _fob.undoB, _fob.redoB, more, _foBtn('Done', 'check', () => foBuild(false), 'fo-done', 'Stop building (B)')].filter(Boolean));
  _fob.shelf = _foE('div', 'fo-shelf'); _fob.shelf.addEventListener('wheel', ev => { if (!ev.deltaX && ev.deltaY) { _fob.shelf.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false }); _fob.tags = _foE('div', 'fo-tags'); _fob.word = _foE('div', 'fo-word'); _fob.word.hidden = true; _fob.tags.appendChild(_fob.word);
  el.append(_fob.hint, _fob.opts, _foE('div', 'fo-dock', null, [head, _fob.shelf])); box.append(_fob.tags, el); const rm = el.remove.bind(el); el.remove = () => { _fob.tags.remove(); rm(); }; _foShelf();
}
const _foSeen = typeof IntersectionObserver === 'function' ? new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { _foSeen.unobserve(e.target); const V = _foV(), im = e.target; if (V) V.found.picture(im.dataset.pic, u => { if (u) im.src = u; else im.closest('.fo-it') && im.closest('.fo-it').classList.add('is-bare'); }); } }, { rootMargin: '0px 400px' }) : null;
const _FO_WHOLE = 'kept:';   // a thing kept whole, with its growth or its look: its own tile
function _foTile(q) {
  const b = _foE('button', 'fo-it'); b.type = 'button'; b.dataset.key = q.key; b.title = q.say || q.name; const own = q.t === 'land' ? _foIcon(q) : q.svg || ''; if (own) { const d = _foE('span', 'fo-pic fo-draw'); d.innerHTML = own; b.appendChild(d); } else { const im = _foE('img', 'fo-pic'); im.alt = ''; im.draggable = false; im.dataset.pic = q.pic || (q.t === 'house' ? 'house:' : q.t === 'seed' ? 'plant:' : q.t === 'area' || q.t === 'brush' || q.t === 'line' && /^(path-|street$|avenue$|lane$|track$|stream$)/.test(q.id) ? 'of:' : '') + q.id; b.appendChild(im); if (_foSeen) _foSeen.observe(im); }
  b.append(_foE('span', 'fo-nm', q.label || q.name), _foE('span', 'fo-pr')); b._q = q; b.addEventListener('click', () => { b.blur(); if (q.run) { q.run(); return; } foPickTool(_fob.tool && _fob.tool.key === q.key ? null : { t: q.t, kind: q.id }); }); _foTileN(b); return b;
}
/** How many you have, or what it costs. */
function _foTileN(b) { const q = b._q, e = b.lastChild; if (!q || !e) return; const n = q.t === 'kept' ? 0 : foStock(q), p = n ? 0 : foPriceOf(q), k = q.t === 'kept' ? 'kept' : q.t === 'make' ? '' : n ? '×' + n : p == null ? '×0' : p + (q.per || q.t === 'brush' ? ' each' : ''); if (b._k === k) return; b._k = k; e.textContent = ''; e.className = 'fo-pr' + (n ? ' is-own' : ''); if (k && !n && p != null && q.t !== 'kept') e.innerHTML = icon('coins'); e.appendChild(document.createTextNode(k)); }
function _foShelf() {
  const S = _fob.shelf; if (!S) return; const cat = _foCatOf(_fob.ch); for (const b of _fob.el.querySelectorAll('.fo-tab')) b.setAttribute('aria-selected', String(!_fob.q && b.dataset.ch === cat[0])); const all = foCatalogue(), P = _foPref(), have = new Map(), n = (q) => { if (!have.has(q)) have.set(q, foStock(q)); return have.get(q); }; let L;
  const can = (q) => n(q) || !q.plot && !(q.t === 'seed' && foPriceOf(q) == null);
  if (_fob.q) L = all.filter(q => _fob.q.split(/\s+/).every(w => q.find.includes(w)) && can(q)).sort((a, b) => (n(b) ? 1 : 0) - (n(a) ? 1 : 0) || (b.name.toLowerCase().startsWith(_fob.q) ? 1 : 0) - (a.name.toLowerCase().startsWith(_fob.q) ? 1 : 0)); else if (cat[0] === 'mine') { const last = P.last.map(k => all.find(q => q.t + ':' + q.id === k)).filter(q => q && !n(q) && can(q)).slice(0, 8); L = all.filter(n).concat(_foKept(), last); }
  else { const fam = new Set(); L = all.filter(q => cat[3].includes(q.ch) && can(q) && (n(q) || !q.hide)).sort((a, b) => (n(b) ? 1 : 0) - (n(a) ? 1 : 0) || (b.ch === _fob.ch ? 1 : 0) - (a.ch === _fob.ch ? 1 : 0) || cat[3].indexOf(a.ch) - cat[3].indexOf(b.ch)).filter(q => n(q) || !q.fam || !fam.has(q.fam) && fam.add(q.fam)); if (cat[0] === 'garden' && typeof gardenB2BuildOpen === 'function' && _foRole() === 'own') L.push({ t: 'make', id: 'make', name: 'Make a sign, a flag or a statue', label: 'Make one', svg: icon('sparkles'), run: () => { foBuild(false); gardenB2BuildOpen('make'); } }); }
  const V9 = _foV(); if (V9 && V9.found.newShelf) V9.found.newShelf(); S.textContent = ''; S.scrollLeft = 0; if (!L.length) S.appendChild(_foE('p', 'fo-none', _fob.q ? 'Nothing here is called that.' : 'What you put away waits here.'));
  for (const q of L) { const key = q.key || q.t + ':' + q.id, b = _foTile(Object.assign({}, q, { key, label: q.label || (q.fam && !_fob.q && !n(q) ? q.fam : q.name) })); if (_fob.tool && _fob.tool.key === key) b.classList.add('is-on'); S.appendChild(b); }
}
/** Plants in a pot and decorations kept with their look. */
function _foKept() { if (_foRole() !== 'own' || typeof _gb2Kept0 !== 'function') return []; const m = gardenModel(); return _gb2Kept0().rows.map(r => { const mk = r.map || (r.kind === 'plant' ? 'plants' : 'decor'), it = gardenPlacementItem(m, mk === 'plants' ? 'plant' : 'decor', r.uid); return it && it.packed ? { t: 'kept', id: r.uid, key: _FO_WHOLE + r.uid, name: it.def.name + (mk === 'plants' ? ', in its pot' : ', just as it was'), label: it.def.name, pic: (mk === 'plants' ? 'plant:' : '') + it.def.id, run: () => gardenB2HoldRec({ u: r.uid, m: mk }, null) } : null; }).filter(Boolean); }
/** Land has no body of its own: a small drawing. */
function _foIcon(q) {
  if (q.t === 'land') { const n = { cottage: 13, plot: 18, orchard: 22, field: 27 }[q.id]; return `<svg viewBox="0 0 64 64"><rect x="${32 - n}" y="${32 - n}" width="${2 * n}" height="${2 * n}" rx="${n * .5}" fill="#7fa354" stroke="#e8c987" stroke-width="2.500" stroke-dasharray="5 3"/><circle cx="32" cy="32" r="3" fill="#e8c987"/></svg>`; } return '';
}
/* ---------- what is in your hand ---------- */
function foPickTool(T, o) {
  const V = _foV(), was = _fob.tool; if (was && FO_TOOLS[was.t] && FO_TOOLS[was.t].stop) FO_TOOLS[was.t].stop(); if (_fob.moved && !(o && o.keep)) { _foHide(_fob.moved, false); _fob.moved = null; }
  _fob.down = null; _fob.lab = null; _fob.ok = false; _fob.why = ''; _fob.over = null; if (typeof _fgFresh === 'function') _fgFresh(); if (V) { V.found.model(null); V.found.run(null); V.found.markOff(); V.found.drape('over', null); } _fob.tool = T;
  if (T) { T.key = T.key || T.t + ':' + T.kind; _foSelect(null); if (!o || !o.keep) { _fob.v = T.v || 0; _fob.s = T.s || 100; _fob.w = T.w || 0; _fob.h = 0; _fob.turned = T.turn != null; if (T.turn != null) _fob.turn = T.turn; else _fob.turn = Math.round(_fob.turn / 90) * 90 % 360; if (foItem(T.t, T.kind)) { const p = _foPref(); p.last = [T.key].concat(p.last.filter(k => k !== T.key)).slice(0, 16); _foKeep(); } } if (FO_TOOLS[T.t] && FO_TOOLS[T.t].start) FO_TOOLS[T.t].start(T); gardenSfx('pick'); }
  if (_fob.shelf) for (const b of _fob.shelf.querySelectorAll('.fo-it')) b.classList.toggle('is-on', !!T && b.dataset.key === T.key); _foOpts();
}
/** A thing in your hand is not where it stood: gone from there while you hold it, with what stands on it. */
function _foHide(m, on) { const V = _foV(); if (!V || !m) return; if (m.item) V.found.seen(m.item, !on); if (!m.key) return; V.found.hide(m.key, on); if (m.key[0] === 't') for (const c of foKeys('t.')) { const q = foThing(foGet(c)); if (q && q.on === m.key.slice(2)) V.found.hide(c, on); } }
function _foSelect(key) { _fob.sel = key; if (!key || key[0] !== 'h') { if (typeof foHouseCardOff === 'function' && !(_fob.tool && _fob.tool.t === 'house')) foHouseCardOff(); } _foOpts(); }
function _foDid(r) { if (!r) return; if (!r.ok) { _foHear(r.msg, true); gardenSfx('cant'); } else if (r.msg) { _foHear(r.msg); gardenSfx('tab'); } }
/** The small row over the shelf: the name of what you hold and the few things that can be done with it. */
function _foOpts() {
  const O = _fob.opts; if (!O) return; O.textContent = ''; const T = _fob.tool; if (!T && _fob.sel && _fob.sel[0] === 'h') { FO_TOOLS.house.opts(O, _fob.sel); return; } if (!T) return; const X = FO_TOOLS[T.t]; if (X && X.bar) X.bar(O, T);
}
function _foRemove(k) { const r = foPutAway(k); _foSelect(null); _foDid(r.ok ? null : r); }
/* ---------- where things are ---------- */
const _foDirTurn = (fx, fz) => ((Math.round(Math.atan2(-fx, fz) * 180 / Math.PI) % 360) + 360) % 360;   // the turn whose front looks along (fx, fz)
function _foNearSeg(P, x, y) { let b = null; for (let i = 1; i < P.length; i++) { const a = P[i - 1], q = P[i], dx = q[0] - a[0], dz = (q[1] - a[1]) * .8, l = Math.hypot(dx, dz); if (l < .01) continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * .8 * dz) / (l * l))), px = a[0] + dx * t, pz = a[1] * .8 + dz * t, d = Math.hypot(x - px, y * .8 - pz); if (!b || d < b.d) b = { d, px, pz, ux: dx / l, uz: dz / l }; } return b; }
/** Walls near a point: the houses of the map and those you built. {d, px, pz, nx, nz (out of the wall)} */
function foWallNear(x, y, far) { let b = null; const see = (P) => { const n = P.length; let a = 0; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } const sg = a > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const s = _foNearSeg([P[i], P[(i + 1) % n]], x, y); if (s && s.d < far && (!b || s.d < b.d)) b = { d: s.d, px: s.px, pz: s.pz, nx: s.uz * sg, nz: -s.ux * sg, ux: s.ux, uz: s.uz }; } }; if (_fogBase()) for (const P of _fog.lots.get(Math.floor(y / 4) * 1024 + Math.floor(x / 4)) || []) see(P); for (const k of foKeys('h.')) { const h = foGet(k); if (Math.abs(h.x / 100 - x) < 12 && Math.abs(h.y / 100 - y) < 14) see(foHousePoly(h)); } return b; }
const _foLen = (P) => P.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - P[i - 1][0], (p[1] - P[i - 1][1]) * .8) : 0), 0), _foBig = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) * .4;
const _FO_LV = 'abcdefghijklmnopqrstuvwxy', _foLv = (v, x, y) => { const g = foGet('g.' + (x >> 3) + '.' + (y >> 3)); return v === 'h' ? (g && g.h ? _FO_LV.indexOf(g.h[(y & 7) * 8 + (x & 7)]) - 12 : 0) : g && g.p ? g.p[(y & 7) * 8 + (x & 7)] : '.'; };
const _foNameOf = (k) => { const v = foGet(k); if (v == null) return ''; if (k[0] === 't') { const o = foThing(v), i = foItem('thing', o.kind); return i ? i.name : _foNice(o.kind); } if (k[0] === 'w') return FO_LINE[foLine(v).kind] ? FO_LINE[foLine(v).kind].name : ''; if (k[0] === 'a') return FO_AREA[foArea(v).kind] ? FO_AREA[foArea(v).kind].name : ''; return k[0] === 'h' ? v.nm || 'This house' : ''; };
/* ---------- every frame ---------- */
const _foTagsF = new Set();
function _foFrame() {
  if (!_fob.on) return; _fob.raf = requestAnimationFrame(_foFrame); const V = _foV(); if (!V || !_fob.el || !_gw.on || typeof _grm !== 'undefined' && _grm.on) { foBuild(false); return; } if (!_fob.el.isConnected && _gw.box) { _gw.box.classList.add('fo-on'); _gw.box.append(_fob.tags, _fob.el); }
  _fob.n++; const T = _fob.tool, X = T && FO_TOOLS[T.t], b = _gw.box.getBoundingClientRect(), sx = _fob.sx = _fob.mx - b.left, sy = _fob.sy = _fob.my - b.top; let p = null;
  try {
    if (_fob.inside || _fob.down) { p = V.point(sx, sy); if (p && (p.far || p.sky)) p = null; } p = foTwoFrame(V, p);
    if (X) { if (_fob.inside || _fob.down || X.free) { _fob.lab = null; if (p || X.free) X.point(V, sx, sy, p); else { _fob.ok = false; V.found.markOff(); V.found.model(T.key, null, null); } } }
    else if (_fob.n % 3 === 0) _foHover(V, _fob.inside ? sx : -1, sy);
    V.found.grid(p || { x: _gw.px, y: _gw.py }, { half: !!(X && X.half) });
  } catch (e) { if (!_fob.err) { _fob.err = 1; console.error('[found build]', e); } }
  _foWord(V); const hear = _fob.sayT > performance.now(), say = hear ? _fob.say : T || _fob.sel || _fos9.el ? '' : foTwoHint() || 'Pick something below, or click what stands to move it.'; if (_fob.hint.textContent !== say) _fob.hint.textContent = say; _fob.hint.classList.toggle('is-bad', hear && !!_fob.sayBad);
  if (_fob.n % 15 === 0) { _fob.undoB.disabled = !foCanUndo(); _fob.redoB.disabled = !foCanRedo(); const w = gardenWallet(); if (w !== _fob.purse) { _fob.purse = w; for (const t of _fob.shelf.querySelectorAll('.fo-it')) _foTileN(t); } } for (const f of _foTagsF) f(V);
}
/** A few words at the outline: what it costs, how many are left, or why it does not fit. */
function _foWord(V) { const W = _fob.word, l = _fob.lab; if (!W) return; if (!l || !l.t) { if (!W.hidden) W.hidden = true; return; } const q = V.project(l.x, l.y, l.h || 0); if (q.behind) { W.hidden = true; return; } if (W.textContent !== l.t) W.textContent = l.t; W.classList.toggle('is-bad', !!l.bad); W.style.transform = `translate(${q.x.toFixed(1)}px, ${Math.min(q.y + 14, _fob.el.offsetTop - 34).toFixed(1)}px) translateX(-50%)`; W.hidden = false; }
/* ---------- the hands: the window hears first, so while you build a click in the world is a click of build mode and nothing else ---------- */
const _foOnStage = (ev) => { const b = _gw.box, t = ev.target; return !!(_fob.on && b && t && t.closest && b.contains(t) && !t.closest('button,a,input,select,textarea,.fo-ui,.fo-card,.gd-hud,.gd-menu,.gd-viewtools,.gd-mini,.gd-viewpanel,[role="dialog"]')); }, _foStop = (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); };
window.addEventListener('pointermove', ev => { if (!_fob.on) return; _fob.mx = ev.clientX; _fob.my = ev.clientY; _fob.inside = _foOnStage(ev); if (_fob.down) ev.stopPropagation(); }, true);
window.addEventListener('pointerdown', ev => {
  if (!_fob.on || !_foOnStage(ev)) return; if (ev.button === 2) { _fob.rd = { x: ev.clientX, y: ev.clientY }; return; } if (ev.button !== 0) return; _fob.mx = ev.clientX; _fob.my = ev.clientY; _fob.inside = true; const a = document.activeElement; if (a && a !== _gw.box && a !== document.body && a.blur) { a.blur(); _gw.box.focus({ preventScroll: true }); }
  _foStop(ev); _fob.eat = true; const V = _foV(), T = _fob.tool, b = _gw.box.getBoundingClientRect(), sx = ev.clientX - b.left, sy = ev.clientY - b.top; if (!V) return; _fob.sx = sx; _fob.sy = sy;
  if (!T) { _foHover(V, sx, sy); const h = _fob.over; if (!h) { if (_fob.sel) _foSelect(null); return; } _foTake(h); if (_fob.tool) _fob.down = { mx: ev.clientX, my: ev.clientY, took: 1 }; return; }
  _fob.down = { mx: ev.clientX, my: ev.clientY, t: performance.now() }; const p = V.point(sx, sy), X = FO_TOOLS[T.t]; if (X && X.down && p && !p.far && !p.sky) X.down(p, V); }, true);
window.addEventListener('pointerup', ev => {
  if (!_fob.on) return; if (ev.button === 2 && _fob.rd) { const far = Math.hypot(ev.clientX - _fob.rd.x, ev.clientY - _fob.rd.y) > 6; _fob.rd = null; if (!far) _foBack(); return; } if (ev.button !== 0 || !_fob.down) return; ev.stopPropagation(); const D = _fob.down, T = _fob.tool, V = _foV(), far = Math.hypot(ev.clientX - D.mx, ev.clientY - D.my) > 12; if (!T || !V) { _fob.down = null; return; } if (D.took && !far) { _fob.down = null; return; }   // (a click took it; a drag carries it and lets go)
  const X = FO_TOOLS[T.t], b = _gw.box.getBoundingClientRect(), p = foTwoAt(V.point(ev.clientX - b.left, ev.clientY - b.top)); if (X && p && !p.far && !p.sky) X.point(V, ev.clientX - b.left, ev.clientY - b.top, p); if (X && X.up) X.up(V, far); _fob.down = null; }, true);
for (const t of ['click', 'dblclick', 'mousedown', 'mouseup', 'auxclick']) window.addEventListener(t, ev => { if (_fob.on && ev.button === 0 && _foOnStage(ev)) _foStop(ev); }, true);
window.addEventListener('contextmenu', ev => { if (_foOnStage(ev)) _foStop(ev); }, true);
/** A right click or Esc: a half-drawn line first, then what you hold, then the card. True: there was something. */
function _foBack() { const T = _fob.tool; if (_fob.down && !_fob.down.took && FO_TOOLS[T && T.t] && FO_TOOLS[T.t].drags) { _fob.down = null; if (typeof _fgFresh === 'function') _fgFresh(); } else if (T) { foPickTool(null); gardenSfx('tab'); } else if (_fob.sel) _foSelect(null); else return false; return true; }
window.addEventListener('keydown', ev => {
  const t = ev.target, k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; if (ev.isComposing || t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; const cmd = ev.ctrlKey || ev.metaKey;
  if (!_fob.on) { if (k !== 'b' || cmd || ev.altKey || ev.shiftKey || ev.repeat || !_gw.on || !_gdpWorldView() || _gdpPopOpen() || !_foV() || document.querySelector('.modal-backdrop.is-open, .cmdk.is-open') || _gw.fishing) return; _foStop(ev); gardenBuildToggle(); return; }
  const T = _fob.tool, X = T && FO_TOOLS[T.t]; if (cmd) { if (k === 'z' || k === 'y') { _foStop(ev); if (_fob.moved) foPickTool(null); _foDid(k === 'y' || ev.shiftKey ? foBuildRedo() : foBuildUndo()); } return; } if (ev.altKey) return;
  if (k === 'Escape') { _foStop(ev); if (!_foBack()) foBuild(false); return; } if (k === 'b') { _foStop(ev); if (!ev.repeat) foBuild(false); return; } if (X && X.key && X.key(k, ev)) { _foStop(ev); return; }
  if (k === 'e' && !ev.repeat && foTwoKey()) { _foStop(ev); return; }
  if (k === 'r') { _foStop(ev); _foTurn(ev.shiftKey ? -90 : 90); } else if (k === 'v') { _foStop(ev); _foLook(); }
  else if (k === 'x' || k === 'Delete' || k === 'Backspace') { _foStop(ev); _foAway(); }
  else if (k === '/') { _foStop(ev); _fob.search.focus(); } else if (/^[a-z0-9]$/.test(k) && !/^[wasd]$/.test(k) || k === 'Enter' && (!t || t === _gw.box || t === document.body)) _foStop(ev);
}, true);
/** R: a quarter turn. */
function _foTurn(by) { const T = _fob.tool, X = T && FO_TOOLS[T.t]; if (!X || !X.turns) return; if (X.turn) { X.turn(by); return; } _fob.turn = ((Math.round(_fob.turn / 90) * 90 + by) % 360 + 360) % 360; _fob.turned = true; gardenSfx('tab'); }
/** V: another look of it. */
function _foLook() { const T = _fob.tool, X = T && FO_TOOLS[T.t], n = X && X.looks ? X.looks(T) : 0; if (n < 2) return; _fob.v = (_fob.v + 1) % n; gardenSfx('tab'); }
/** Delete: what you hold, or what the pointer is on, goes into your storage. */
function _foAway() { const m = _fob.moved, T = _fob.tool, h = !T && (_fob.over || _fob.sel && { key: _fob.sel }); if (T && T.H && T.H.back) { const H = T.H; foPickTool(null); const r = H.back(); _foDid(r && r.ok === false ? r : { ok: true, msg: r && r.msg || '' }); return; } if (m) { foPickTool(null); _foDid(_foAwayDid(foPutAway(m.uid ? m : m.key))); } else if (T) foPickTool(null); else if (h) { _fob.over = null; const V = _foV(); if (V) V.found.markOff(); _foDid(_foAwayDid(foPutAway(h.key ? h.key : h))); if (_fob.sel) _foSelect(null); } }
const _foAwayDid = (r) => { if (r && r.ok) gardenSfx('rustle'); return r; };
/* ---------- the Build button beside Map and View ---------- */
setInterval(() => { if (!_gw.on || !_gw.box) return; const nav = _gw.box.querySelector(':scope > .gd-viewtools'); if (!nav || nav.querySelector('.fo-open')) return; const b = _foE('button', 'fo-open'); b.type = 'button'; b.innerHTML = icon('hammer'); b.appendChild(_foE('span', '', 'Build')); b.title = 'Build (B)'; b.setAttribute('aria-label', 'Build (B)'); b.addEventListener('click', ev => { ev.stopPropagation(); gardenBuildToggle(); b.blur(); }); nav.prepend(b); }, 1500);
