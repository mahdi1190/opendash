/* ============================================================
   FOLK TO PLAY WITH, step 2: everyone's favourite dish. Once there is a dish from the cooking pot in your bag (94-garden-play-3cook.js), a
   villager's talk card has "Give a dish". The first time, they say what they love as a riddle; the right dish lights them up (a cheer and a
   spin), they tell you something new about themselves and you are better friends. A wrong one stays yours, with a warmer hint. A friend
   asking the same villager hears the other first hint, so comparing notes helps. Know all nine and a plate rack comes for your kitchen,
   each one's plate on it (a house wall piece: friends see it in your house).
   Rewards: +3 friendship the first time (then +1), the news line, 1 XP; +1 once a day for trying; the plate rack; the ribbon.
   Saved: p3fh.<id> (the hint you have: 1 first, 2 what goes in, 3 the name), p3d.<id> (a dish given today), p3f.<id> (found: the day),
   p3fn.<id> (their news said).
   ============================================================ */
function _p3dGid() { try { return String((state && state.garden && state.garden.id) || 'vale'); } catch (e) { return 'vale'; } }
/** The hint this villager would give you now (tier 1, 2 or 3), in their own words. */
function _p3dHint(id, tier) {
  const W = P3_FAV_WORDS[id]; if (!W) return '';
  if (tier <= 1) return W.hints[(typeof gardenHash === 'function' ? gardenHash(_p3dGid() + '|' + id) : p3Seed(_p3dGid(), id)) % 2];
  return W.hints[Math.min(3, tier)];
}
function _p3dFound(id) { return !!_p3W()['p3f.' + id]; }
function p3DishKnown(id) { return _p3dFound(id); }
/** The dishes in your bag (as Give something's row). */
function _p3dBag() { try { return typeof gpDishesOwned === 'function' ? gpDishesOwned() : []; } catch (e) { return []; } }
p3On('wants', (id, m) => !!P3_FAV[id] && !m.visit && _p3dBag().length > 0 && _p3W()['p3d.' + id] !== m.today);
p3On('talk', (row, F, m, lines, actions) => {
  const id = row.id; if (!P3_FAV[id] || !P3_FAV_WORDS[id]) return;
  const W = _p3W(), today = m.today;
  // the first time you talk after you have met them: what they love, as a riddle (once)
  if (!_p3dFound(id) && F && F.met && !W['p3fh.' + id]) { W['p3fh.' + id] = 1; _p3Save(); lines.push('Do you cook? I’ve a favourite. I won’t say what. I’ll say this: “' + _p3dHint(id, 1) + '”'); }
  if (_p3dBag().length && W['p3d.' + id] !== today) actions.push({ label: 'Give a dish', run: (T) => _p3dGive(id, row, T, m) });
});
function _p3dGive(id, row, T, m) {
  const bag = _p3dBag();
  if (!bag.length) { T.say('Nothing from the pot just now? Never mind. Cook something and bring it by.', []); return; }
  T.say('Something you cooked? For me?', []);
  const go = T.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give';
  for (const { d } of bag.slice(0, 8)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wd-give-b'; b.title = d.name; b.setAttribute('aria-label', 'Give ' + d.name);
    try { b.innerHTML = gpDishSvg(d, 40); } catch (e) { b.textContent = d.name; }
    b.onclick = () => { box.remove(); _p3dTry(id, row, d, T, m); };
    box.appendChild(b);
  }
  go.parentNode.insertBefore(box, go);
}
/** They try it: the right one is eaten (out of your bag), a wrong one stays yours with a warmer hint. */
function _p3dTry(id, row, d, T, m) {
  const W = _p3W(), today = m.today, words = P3_FAV_WORDS[id], right = d.id === P3_FAV[id];
  W['p3d.' + id] = today;
  if (!right) {
    const tier = Math.min(3, (Number(W['p3fh.' + id]) || 1) + 1); W['p3fh.' + id] = tier;
    const up = p3Friend(id, 1, 'dishtry.' + id); _p3Save();
    const warm = P3_FAV_WARMER[p3Seed(id, today) % P3_FAV_WARMER.length];
    T.say([words.wrong, _p3dFound(id) ? '' : warm + ' “' + _p3dHint(id, tier) + '”'].filter(Boolean).join(' ') + (up && up.length ? ' ' + up[0] : ''), []);
    return;
  }
  try { if (typeof _gdLed === 'function') _gdLed('wd', { i: { ['dish:' + d.id]: -1 }, n: 1 }); } catch (e) { /* the dish stays */ }
  const first = !_p3dFound(id);
  if (first) W['p3f.' + id] = today;
  const up = p3Friend(id, first ? 3 : 1, first ? '' : 'dish.' + id);
  p3Xp('dish', 1);
  const said = [words.happy];
  if (!W['p3fn.' + id]) { W['p3fn.' + id] = today; said.push(words.news); }
  if (up && up.length) said.push(up[0]);
  _p3Save(); try { _gdSave(); } catch (e) { /* the wd save carries it */ }
  T.say(said.join(' '), []);
  _p3dCheer(id);
  if (first) setTimeout(() => _p3dAllNine(), 1600);
}
/** A cheer and a little spin (a short drive by 'week', the weakest: a game or a moment can take them); a friend's cheer goes to the host. */
function _p3dCheer(id) {
  const m = _p3M();
  if (m && m.visit) { p3Fx('cheer', { i: id }); return; }
  setTimeout(() => {
    try {
      const V = p3V(id); if (!V || (_p3.door && _p3.door.id === id)) return;
      if (V.hold) V.hold = null;   // (the talk's hold is let go for the cheer, and taken again after it)
      if (!(typeof gardenFolkFree === 'function' && gardenFolkFree(id, 'week'))) return;
      gardenFolkDrive(id, { by: 'week', pose: 'cheer', face: { x: _gw.px, y: _gw.py } });
      setTimeout(() => { try { if (gardenFolkDriven(id) && gardenFolkDriven(id).by === 'week') { gardenFolkRelease(id, 'week'); if (typeof _wd !== 'undefined' && _wd.talk) V.hold = { t0: performance.now(), until: performance.now() + 60000 }; } } catch (e) { /* back to their day */ } }, 3600);
    } catch (e) { /* a smile will do */ }
  }, 300);
}
p3On('heard', (A, ev) => { if (ev && typeof ev.i === 'string' && VALE_FOLK_ROW.has(ev.i)) _p3dCheer(ev.i); }, 'cheer');
/** Know all nine: a plate rack for your kitchen, each one's plate on it. */
function _p3dAllNine() {
  if (!Object.keys(P3_FAV).every(id => _p3dFound(id))) return;
  if (p3Grant('plates', { 'decor:hf-p3-plate-rack': 1 })) { p3Toast('You know what everyone in the vale loves to eat. A plate rack for your kitchen, with each of their plates on it, is in your house chest.', 'utensils'); }
}
p3On('facts', () => ({ p3Fav: Object.keys(P3_FAV).filter(id => _p3dFound(id)).length }));
/* ---------- the Field Journal's People page: what each one loves (their dish's picture once you know it, else the hint you have) ---------- */
p3On('people', (left, right, m) => {
  const W = _p3W(), met = Object.keys(P3_FAV).filter(id => { try { return (wdFacts(m, id) || {}).talks > 0; } catch (e) { return false; } });
  if (!met.length) return;
  const box = right.appendChild(_gjEl('div', 'p3-jbox')); box.appendChild(_gjEl('h4', null, 'What they love to eat'));
  for (const id of met) {
    const row = box.appendChild(_gjEl('div', 'p3-jrow')), d = typeof gpDish === 'function' ? gpDish(P3_FAV[id]) : null, tier = Number(W['p3fh.' + id]) || 0;
    if (_p3dFound(id) && d) { let art = ''; try { art = gpDishSvg(d, 30); } catch (e) { art = ''; } row.innerHTML = `${art}<span><b>${esc(p3Name(id))}</b> <span class="muted">loves ${esc(d.name.toLowerCase())}</span></span>`; }
    else row.innerHTML = `<span><b>${esc(p3Name(id))}</b> <span class="muted">${tier ? '“' + esc(_p3dHint(id, tier)) + '”' : 'loves something. Ask them.'}</span></span>`;
  }
});
p3On('dev', (what, id) => {
  if (what === 'eight') { const W = _p3W(), ids = Object.keys(P3_FAV); for (const k of ids.slice(0, 8)) W['p3f.' + k] = _p3Today(); delete W['p3f.' + ids[8]]; _p3Save(); return 'eight known; ' + ids[8] + ' left'; }
  if (what === 'give') { const g = _gdG(); g.led['p3dev.' + Date.now()] = { d: _p3Today(), k: 'wd', i: { ['dish:' + (id || 'fish-pie')]: 1, 'dish:soup': 1 }, n: 1 }; _gdSave(); return 'two dishes in your bag'; }
  if (what === 'reset') { const W = _p3W(); for (const k of Object.keys(W)) if (/^p3(fh|d|f|fn)\./.test(k)) delete W[k]; _p3Save(); return 'reset'; }
  return JSON.stringify(Object.fromEntries(Object.keys(P3_FAV).map(k => [k, { found: _p3W()['p3f.' + k] || '', hint: _p3W()['p3fh.' + k] || 0 }])));
}, 'dish');
