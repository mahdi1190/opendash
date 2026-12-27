/* ============================================================
   SETS, AND WHAT THEY TEACH YOU (team GROW, Fleetwater 4.0). Five things of a kind on show in the museum, and your hands know something they did
   not know before. No coins and no badges: an ability, felt in the garden the same minute and for good.
     GSETS                  the table: { id, name, keys: museum keys ('b.minnow'), does (one line), teach (what the keeper says) }
     gardenSetOn(id)        is it complete: what the rules ask (cheap: read once per change of the museum)
     gardenSetsOpen()       the list on the wall: from the board in the museum's hall (94-garden-p1pockets-2museum.js)
   WHERE EACH ABILITY LIVES: step, lamp: 94-garden-grow-f3bugs.js (_gwb4Scare). pollen: -1cross.js. weeds, wet: -f1soil.js (_gsoCell). winter:
   94-garden-1core.js (_gdPlantState). beasts: -f7beasts.js (_gbeaNote). fishday: -f8stall.js. shine: -f5dig.js (gardenDigSpots). brush: -f5dig.js.
   ALPHA: abilities are not given away with ALPHA_ALL: there has to be something left to find out. A new set is one row and one `gardenSetOn`.
   Kinds only. SAVED: garden.seen['gst.<id>'] = the day it was told; the museum itself is the record. A friend at your place works with your hands' rules.
   ============================================================ */
const GSETS = Object.freeze([
  ['step', 'The hay meadow', ['b.meadow-brown', 'b.gatekeeper', 'b.small-heath', 'b.marbled-white', 'b.field-grasshopper'], 'Bugs notice you a third later.', 'You have learned to walk like weather. They hardly look up now.'],
  ['lamp', 'Round the lamp', ['b.large-yellow-underwing', 'b.angle-shades', 'b.kettle-moth', 'b.common-footman', 'b.silver-lady'], 'Your lantern no longer frightens anything.', 'Hold the light low and still. There. They come to it like old ladies to a scandal.'],
  ['pollen', 'The working wing', ['b.honeybee', 'b.bumblebee', 'b.hoverfly', 'b.rose-chafer', 'b.small-tortoiseshell'], 'Neighbouring flowers cross half as often again.', 'They do the marrying. You only decide who stands next to whom.'],
  ['weeds', 'Under the spade', ['b.earthworm', 'b.centipede', 'b.garden-slug', 'b.pill-bug', 'b.earwig'], 'Weeds take twice as long to come.', 'You have stopped killing the wrong half of the garden. It says thank you by staying tidy.'],
  ['wet', 'The still pond', ['b.pond-skater', 'b.whirligig', 'b.great-diving-beetle', 'b.common-darter', 'b.large-red-damselfly'], 'Your beds stay wet half as long again.', 'Water in the evening, slowly, at the foot. The pond has been telling you for years.'],
  ['winter', 'What flies in the snow', ['b.winter-moth', 'b.mottled-umber', 'b.winter-gnat', 'b.snow-fly', 'b.winter-ladybird'], 'Whatever you sow grows in winter as if it were spring.', 'If those can manage it, so can a cabbage. Straw, and a little nerve.'],
  ['beasts', 'The village water', ['f.minnow', 'f.roach', 'f.perch', 'f.goldfish', 'f.rudd'], 'Animals trust you twice as quickly.', 'You can sit still for an hour and want nothing. A cow notices that sort of person.'],
  ['fishday', 'Quick water', ['f.stickleback', 'f.dace', 'f.stone-loach', 'f.gudgeon', 'f.chub'], 'Everybody who passes stops at your stall, and pays a quarter more for fish.', 'Word has gone round that yours was swimming this morning.'],
  ['shine', 'What the water gives back', ['f.old-boot', 'f.tin-can', 'f.driftwood', 'f.glass-float', 'f.message-bottle'], 'You see the shine of buried things in any light.', 'After enough rubbish you know at once what is not rubbish.'],
  ['brush', 'A table for the dead', ['rel.jug', 'rel.bowl', 'rel.jar'], 'You brush a find clean in half the time, and never chip one.', 'Small strokes, and away from the edge. I have nothing more to teach you. It is a little sad.'],
].map(r => Object.freeze({ id: r[0], name: r[1], keys: Object.freeze(r[2]), does: r[3], teach: r[4] })));
const _gset = { rows: null, n: -1, on: new Set(), rel: '', el: null, at: 0 };
function _gsetHave(key) { return key.startsWith('rel.') ? gardenHas('rel:' + key.slice(4)) > 0 || [...gardenMuseumRows().keys()].some(k => k.slice(2) === key.slice(4)) : gardenMuseumHas(key); }
function gardenSetOn(id) {
  const now = performance.now(); if (now - _gset.at > 900) { _gset.at = now; try { const R = gardenMuseumRows(), rel = ['jug', 'bowl', 'jar'].map(k => gardenHas('rel:' + k) > 0 ? 1 : 0).join(''); if (R !== _gset.rows || R.size !== _gset.n || rel !== _gset.rel) { _gset.rows = R; _gset.n = R.size; _gset.rel = rel; _gset.on = new Set(GSETS.filter(s => s.keys.every(_gsetHave)).map(s => s.id)); } } catch (e) { /* the museum is not there yet */ } } return _gset.on.has(id);
}
/** Something new on show: is a set full? Told once, a moment after the keeper has had their say. */
function _gsetTell() { _gset.at = 0; const g = _gdG(); for (const s of GSETS) if (gardenSetOn(s.id) && !g.seen['gst.' + s.id]) { g.seen['gst.' + s.id] = _gdToday(); _gdSaveQuiet(); setTimeout(() => { gardenSfx('chime'); gardenToast(`${s.name}, complete. ${s.does}`, { icon: 'sparkles' }); }, 2600); } }
if (typeof document !== 'undefined') document.addEventListener('opendash:garden', (ev) => { const d = ev && ev.detail; if (d && /^(museum|relic)$/.test(d.kind)) _gsetTell(); });
function _gsetPic(key, px) { try { if (key.startsWith('rel.')) return gardenDigSvg('rel:' + key.slice(4), px); return gardenMuseumArt(key.charAt(0), key.slice(2), px, {}); } catch (e) { return ''; } }
function _gsetName(key) { try { return key.startsWith('rel.') ? (gardenDigSet(key.slice(4)) || {}).name : gardenMuseumName(key.charAt(0), key.slice(2)); } catch (e) { return ''; } }
/** The list on the wall. lead: a line over it. */
function gardenSetsOpen(lead) {
  if (_gset.el) { _gset.el._close(); return true; } const box = _ghBox() || _gdp.root; if (!box) return false; const el = document.createElement('div'); el.className = 'gset gu-panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'What the collection teaches');
  const rows = GSETS.map(s => { const H = s.keys.map(_gsetHave), n = H.filter(Boolean).length, all = n === s.keys.length; return { s, H, n, all }; }).sort((a, b) => (a.all ? 1 : 0) - (b.all ? 1 : 0) || b.n / b.s.keys.length - a.n / a.s.keys.length);
  el.innerHTML = `<div class="gset-h"><b>What the collection teaches</b><button type="button" class="gset-x" aria-label="Close">${icon('x')}</button></div>${lead ? `<p class="gset-lead">${esc(lead)}</p>` : ''}<div class="gset-l">` + rows.map(r => `<div class="gset-r${r.all ? ' is-all' : ''}"><div class="gset-t"><b>${esc(r.s.name)}</b><span>${esc(r.all ? r.s.teach : r.s.does)}</span>${r.all ? `<em>${icon('check')}${esc(r.s.does)}</em>` : ''}</div><div class="gset-p">${r.s.keys.map((k, i) => `<span class="${r.H[i] ? 'on' : ''}" title="${esc(_gsetName(k) || '')}">${_gsetPic(k, 44)}<i>${esc(_gsetName(k) || '')}</i></span>`).join('')}</div></div>`).join('') + '</div>';
  const back = document.activeElement, key = (e) => { if (e.key === 'Escape' || ((e.key === 'e' || e.key === 'E') && performance.now() - t0 > 400)) { e.preventDefault(); e.stopPropagation(); el._close(); } }, t0 = performance.now(); el._close = () => { document.removeEventListener('keydown', key, true); el.remove(); _gset.el = null; if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); };
  for (const t of ['pointerdown', 'click', 'wheel']) el.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'click' && e.target.closest('.gset-x')) el._close(); }); document.addEventListener('keydown', key, true); _gset.el = el; box.appendChild(el); el.querySelector('.gset-x').focus({ preventScroll: true }); gardenSfx('paper2'); return true;
}
