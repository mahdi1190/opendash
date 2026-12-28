/* ============================================================
   GARDEN, the land (the page). The bubbles on what you have built, the land office pop-up, and the small finds lying about: today's dig spot, the forage, the weekend cart.
   Everything says in plain words what is needed. On a friend's land you can look at things but not use them (the lookout you can climb).
   ============================================================ */
const _gldp = { sprites: new Map() };
function gardenLandRegionText(region) {
  if (!region) return 'New land and water to explore.';
  if (region.blurb) return region.blurb;
  const text = { forest: 'A broad woodland with quiet growing space and hidden places.', woods: 'A broad woodland with quiet growing space and hidden places.', ruins: 'Old woodland ruins, a sheltered pond and space for discoveries.', valley: 'A wide valley with room to grow and restore the mill.', mill: 'A wide valley with room to grow and restore the mill.', orchard: 'An open orchard and a large pond for quiet fishing.', mountain: 'High mountain paths and a distant headland above the sea.', mountains: 'High mountain paths and a distant headland above the sea.', headland: 'High mountain paths and a distant headland above the sea.' };
  return text[region.theme] || 'A large new district with growing space and places to discover.';
}
function gardenLandGrowsLine(s) { const names = s.cats.map(c => (GARDEN_CATS[c] || {}).label).filter(Boolean).map(n => n.toLowerCase()); return names.length ? 'grows ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) : ''; }
/** After an action: the world answers, a red flash and the reason if it could not. */
function _gldSay(r, b, ic) {
  if (!r) return r;
  if (!r.ok) { gameDenyOf(r, b); return r; }
  if (r.msg && typeof _gdgNote === 'function') _gdgNote(r.msg, icon(ic || 'sparkles'));
  return r;
}

/* ---------- a click on something on the land ---------- */
function gardenLandPropOpen(p) {
  const id = p.lf, m = gardenHere();
  const at = { x: p.x + p.w / 2, y: p.y - 0.4 };
  { const gate = gardenZoneGate(id); if (gate && typeof gardenGatePrompt === 'function' && gardenGatePrompt(gate, at, m)) return; if (gate) {
    const zone = gardenZone(gate.n), region = gardenIslandRegionForZone(gate.n), isOpen = m.areas.includes(zone.id), left = Math.max(0, zone.lv - m.level.level);
    const requirement = isOpen ? 'The route is open.' : m.visit ? 'This route opens at garden level ' + zone.lv + ' in this garden.' : 'Opens at garden level ' + zone.lv + '. Your garden is level ' + m.level.level + (left ? ': ' + left + ' more to go.' : '.');
    gardenBubbleOpen(at, { title: zone.name, sub: requirement + ' ' + gardenLandRegionText(region), items: [], cls: 'is-empty is-words' }); return;
  } }
  { const sd = gardenLandSight(id); if (sd && sd.door) { const n = gardenZoneOf(sd.door.x, sd.door.y); if (n && !m.areas.includes('zn-' + n)) { const z = gardenZone(n), gi = gardenGateNeedWords(n); gardenBubbleOpen(at, { title: sd.name, sub: m.visit ? 'Behind a gate that is still shut in this garden.' : gi ? `Behind a gate: ${z.name}. ${gi.line}` : `Behind a gate: ${z.name.toLowerCase()} opens at garden level ${z.lv}.`, items: [], cls: 'is-empty is-words' }); return; } } }
  if (gardenLandSight(id)) {
    const d = gardenLandSight(id), items = [], E = !m.visit && d.egg && !gardenLandEggFound(id) ? d.egg : null;
    if (E) items.push({ ic: 'sparkles', label: E.verb, cls: 'is-go', run: (b) => _gldSay(gardenLandEgg(id), b, 'sparkles') });
    if (typeof gardenRoomItems === 'function') gardenRoomItems(id, items);
    gardenBubbleOpen(at, { title: d.name, sub: d.say, items, cls: items.length ? '' : 'is-empty' });
    return;
  }
  if (id === 'lf-chest') { if (m.visit) { gardenBubbleOpen(at, { title: p.name, sub: 'Your friend’s to open', items: [] }); return; } gardenBubbleOpen(at, { title: p.name, sub: p.blurb, items: [{ ic: 'gift', label: 'Open it', cls: 'is-go', run: (b) => _gldSay(gardenLandChest(), b, 'gift') }] }); return; }
  if (id === 'land-finds') { const n = (m.visit ? gardenLandShowOf(m.visit.snap) : gardenLandShowMine(m)).c.length; gardenBubbleOpen(at, { title: p.name, sub: `${n} on the table.`, items: [{ ic: 'book-open', label: 'See them all', cls: 'is-go', run: () => gardenPopupOpen('lands') }] }); return; }
  const f = gardenLandFeature(id); if (!f) return;
  if (m.visit) { _gldVisitBubble(f, at, m); return; }
  if (p.site || !gardenLandOwnsFeature(id)) { _gldBuildBubble(f, at, m); return; }
  _gldUseBubble(f, at, m);
}
function _gldVisitBubble(f, at, m) {
  const s = m.visit.snap || {}, items = [];
  let sub = f.blurb;
  const seen = gardenLandShowOf(s);
  if (f.does === 'museum') { sub = `${seen.c.filter(id => id !== GARDEN_LAND_KEY_ID).length} of ${GARDEN_LAND_CURIOS.length} curios on show.`; items.push({ ic: 'book-open', label: 'See them all', cls: 'is-go', run: () => gardenPopupOpen('lands') }); if (typeof gardenMuseumOpen === 'function') items.unshift({ ic: 'landmark', label: 'Go in', cls: 'is-go', run: () => gardenMuseumOpen({ wing: 'c', from: f.id }) }); }   // (build2) their museum
  if (f.does === 'stars') sub = `${'★'.repeat(seen.r)}${'☆'.repeat(5 - seen.r)} this garden’s stars.`;
  if (f.does === 'observatory') sub = `${seen.z.length} of ${GARDEN_LAND_SKY.length} in their star book.`;
  if (f.does === 'post') { sub = 'Where to?'; for (const q of GARDEN_LAND_FEATURES) if (q.does === 'post' && q.id !== f.id && _GD_LAND.has(q.id)) items.push({ ic: 'milestone', label: q.name.replace(/^Way post /, ''), cls: 'is-go', run: () => gardenLandHop(q.id) }); }
  if (f.does === 'lookout') items.push({ ic: 'eye', label: 'Look out over the land', cls: 'is-go', run: () => gardenCamSet('fit') });
  if (f.per && f.give && (f.give.coins || f.give.i || f.give.season || f.give.x) && !['lookout', 'observatory'].includes(f.does) && typeof gardenLandCollectVisitInfo === 'function') {   // (full co-op: it gives to you too, once a period)
    const i = gardenLandCollectVisitInfo(f, m);
    items.push({ ic: f.icon, label: i.ready ? i.label : i.soon, cls: i.ready ? 'is-go' : 'is-off', run: (b) => _gldSay(gardenLandCollectVisit(f.id, gardenHere()), b, f.icon) });
  }
  if (typeof gardenRoomItems === 'function') gardenRoomItems(f.id, items);
  gardenBubbleOpen(at, { title: f.name, sub, items });
}
function _gldBuildBubble(f, at, m) {
  const info = gardenLandFeatureInfo(f.id, gardenModel());
  const sub = info.why ? `${f.blurb} ${info.why}.` : info.spot ? `${f.blurb} ${info.spot} is in the way.` : f.blurb;
  const items = info.why || info.spot ? [] : [{ svg: _GH_GLYPH.coin, label: `Build for ${_gdpNum(f.cost)} coins`, n: _gdpNum(f.cost), cls: 'is-go is-buy', run: (b) => {
    const r = gardenBuildFeature(f.id);
    if (!r.ok) { gameDenyOf(r, b); return; }
    gameCheer(b, { text: '-' + f.cost, tone: 'coin', sound: true });
  } }];
  gardenBubbleOpen(at, { title: f.name, sub, items, cls: 'is-land' + (items.length ? '' : ' is-empty') });
}
function _gldUseBubble(f, at, m0) {
  const m = gardenModel(), items = [];
  let sub = f.blurb;
  const go = (ic, label, run, off) => items.push({ ic, label, cls: off ? 'is-off' : 'is-go', run });
  if (f.per && !['lookout', 'observatory'].includes(f.does)) {
    const i = gardenLandCollectInfo(f, m);
    go(f.icon, i.ready ? i.label : i.soon, (b) => _gldSay(gardenLandCollect(f.id), b, f.icon), !i.ready);
    if (!i.ready) sub = i.soon;
  } else if (f.does === 'post') {
    const posts = GARDEN_LAND_FEATURES.filter(q => q.does === 'post' && q.id !== f.id && gardenLandOwnsFeature(q.id));
    sub = posts.length ? 'Where to?' : 'Build another way post and you can hop between them.';
    for (const q of posts) items.push({ ic: 'milestone', label: q.name.replace(/^Way post /, ''), cls: 'is-go', run: () => gardenLandHop(q.id) });
  } else if (f.does === 'machine') {
    const I = gardenLandMachineInfo(f, m), what = f.input === 'fruit' ? 'fruit' : 'herbs';
    if (I.state === 'empty') { sub = `Put in ${f.n} of your ${what} (you have ${I.haveN}). Ready after ${f.hours} hours.`; go(f.icon, `Put in ${f.n}`, (b) => _gldSay(gardenLandMachineLoad(f.id), b, f.icon), I.haveN < f.n); }
    else if (I.state === 'busy') { sub = `Worth ${I.pay} coins, in ${_gdHoursLabel(I.left)}.`; }
    else { sub = `Ready: ${I.pay} coins.`; go('coins', `Take ${I.pay} coins`, (b) => _gldSay(gardenLandMachineTake(f.id), b, 'coins')); }
  } else if (f.does === 'swap') {
    const S = gardenLandSwapInfo(m);
    sub = S.done ? 'One swap a day: come back tomorrow.' : `Leave 5 common seeds for a better one. You have ${S.haveN}.`;
    if (!S.done) go('sprout', 'Swap 5 seeds', (b) => _gldSay(gardenLandSwap(), b, 'sprout'), S.haveN < 5);
  } else if (f.does === 'help') {
    const H = gardenLandHelpInfo(m);
    sub = H.done ? 'Done for this week. There will be a new note next week.' : `Wanted this week: ${H.n} ${H.plant.name.toLowerCase()}. Pays ${H.pay} coins. You have ${H.have}.`;
    if (!H.done) go('flag', `Hand in ${H.n}`, (b) => _gldSay(gardenLandHelp(), b, 'flag'), H.have < H.n);
  } else if (f.does === 'oak') {
    const O = gardenLandOakInfo(m);
    if (O.state === 'empty') { sub = `Bury coins here. In ${GARDEN_LAND_OAK.days} days they come back with a little more.`; for (const n of GARDEN_LAND_OAK.sums) items.push({ ic: 'coins', label: `Bury ${n} coins`, n, cls: m.wallet.coins >= n ? 'is-go' : 'is-off', run: (b) => _gldSay(gardenLandOakBury(n), b, 'coins') }); }
    else if (O.state === 'busy') { sub = `${O.c} coins under the roots. ${O.back} in ${_gdHoursLabel(O.left * 24)}. You can take the ${O.c} back now if you need them.`; go('coins', `Take ${O.c} coins back`, (b) => _gldSay(gardenLandOakDig(), b, 'coins')); }
    else { sub = `The oak has done well: ${O.back} coins.`; go('coins', `Dig up ${O.back} coins`, (b) => _gldSay(gardenLandOakDig(), b, 'coins')); }
  } else if (f.does === 'lookout') {
    const i = gardenLandCollectInfo(f, m), key = _gldKey(f.id);
    go('eye', 'Look out over the land', () => { gardenCamSet('fit'); if (i.ready) { const g = _gdG(); g.seen[key] = i.period; _gdLed('lc', { x: 5 }); _gdSave(); } });
  } else if (f.does === 'observatory') {
    const i = gardenLandCollectInfo(f, m);
    sub = `${gardenLandSkyCount()} of ${GARDEN_LAND_SKY.length} in your star book. ${i.ready ? `Tonight: ${gardenLandSkyTonight(m).name}.` : i.soon + '.'}`;
    go('star', i.ready ? 'Log tonight’s stars' : i.soon, (b) => _gldSay(gardenLandSkyLog(), b, 'star'), !i.ready);
    const ms = _gldMilestone('sky', gardenLandSkyCount()); if (ms) go('gift', `Collect ${ms.c} coins`, (b) => _gldSay(gardenLandMilestoneTake('sky', gardenLandSkyCount()), b, 'gift'));
  } else if (f.does === 'museum') {
    const n = gardenLandCurioCount(), ms = _gldMilestone('curios', n);
    sub = `${n} of ${GARDEN_LAND_CURIOS.length} curios on show. Dig them up on your land.`;
    if (ms) go('gift', `Collect ${ms.c} coins`, (b) => _gldSay(gardenLandMilestoneTake('curios', n), b, 'gift'));
    items.push({ ic: 'book-open', label: 'See them all', run: () => gardenPopupOpen('lands') });
    if (typeof gardenMuseumOpen === 'function') items.unshift({ ic: 'landmark', label: 'Go in', cls: 'is-go', run: () => gardenMuseumOpen({ wing: 'c', from: f.id }) });   // (build2) the Vale Museum's collection, in here too
  } else if (f.does === 'stars') {
    const S = gardenLandStars(m), ms = _gldMilestone('stars', S.stars);
    sub = `${'★'.repeat(S.stars)}${'☆'.repeat(5 - S.stars)} ${S.next ? `${S.pts} of ${S.next} points to the next star: land, buildings, kinds of plant and what you have placed all count.` : 'Five stars. There is nothing more to say.'}`;
    if (ms) go('gift', `Collect ${ms.c} coins`, (b) => _gldSay(gardenLandMilestoneTake('stars', S.stars), b, 'gift'));
  }
  void m0;
  if (typeof gardenRoomItems === 'function') gardenRoomItems(f.id, items);
  gardenBubbleOpen(at, { title: f.name, sub, items, cls: items.length ? '' : 'is-empty' });
}
/** A way post: step to another one. */
function gardenLandHop(id) {
  const f = gardenLandFeature(id); if (!f || !_GD_LAND.has(id)) return;   // (whoever's land you are on)
  _gw.path = []; _gw.then = null; _gw.px = f.door.x + 0.5; _gw.py = f.door.y + 0.5;
  _gw.cam.init = false; _gw.cam.dirty = true; _gw.reach = null;
  if (typeof _gwEnsureLoop === 'function') _gwEnsureLoop();
}

/* ---------- what is lying about today ---------- */
function _gldDigArt() { return '<path d="M-8 -2L8 2M-7 3L7 -3" stroke="#6a4a2a" stroke-width="2.600" stroke-linecap="round"/><path d="M-8 -2L8 2M-7 3L7 -3" stroke="#a88a5a" stroke-width="1" stroke-linecap="round"/>'; }
function _gldForageArt(season) { const c = { spring: '#f8e58c', summer: '#e2273b', autumn: '#3a2a4a', winter: '#d0202b' }[season] || '#e2273b'; return `<path d="M-6 0q3 -7 6 -8q3 1 6 8z" fill="#4f8a44" stroke="#2f5f2c" stroke-width="0.7"/><circle cx="-3" cy="-4" r="1.800" fill="${c}"/><circle cx="2.500" cy="-5" r="1.800" fill="${c}"/><circle cx="0" cy="-1.500" r="1.500" fill="${c}"/>`; }
function _gldCartArt() {
  const A = GART, Wd = GART_PAL.wood;
  return A.P('#1a2a14', A.ell(0, 1, 30, 4), 0.2) + A.P(Wd[1], A.rrect(-26, -26, 52, 18, 2)) + A.S(Wd[0], 1, 'M-26 -20H26M-26 -14H26', 0.5) + A.P('#e0a23a', 'M-30 -26Q0 -46 30 -26z') + A.P('#fbf3de', 'M-14 -33Q0 -41 14 -33L10 -26H-10z', 0.8) + A.S(Wd[0], 2.4, A.circ(-16, -6, 7) + A.circ(16, -6, 7)) + A.S(Wd[0], 1, 'M-16 -13V1M-23 -6H-9M16 -13V1M9 -6H23', 0.8) + A.P('#c8352a', A.circ(-8, -28, 2)) + A.P('#5aa83a', A.circ(0, -29, 2)) + A.P('#f2c432', A.circ(8, -28, 2));
}
/** Put today's finds in the world, once each (no loop of their own: nothing moves). */
function gardenLandsPaint(m) {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  { const g = _gdG();
    if (GARDEN_WORLD.v < 3 && !m.visit && g.seen.worldMoved && !g.seen.worldNoted && typeof openDialog === 'function') {
      g.seen.worldNoted = m.today; if (typeof saveUI === 'function') saveUI();
      openDialog({ title: 'We rearranged the garden', size: 'sm', className: 'gd-popup', body(el) { el.appendChild(_gdpEl('p', null, 'Your garden is now the middle of a bigger world, with land to find in every direction. Everything you had planted is back in your bag as seeds, and everything you had placed is in your bag too. Land and buildings you bought have been paid back in coins. Your coins, level, gear and books are as they were.')); } });
    }
  }
  const want = new Map();
  if (!m.visit) {
    const dig = _GLD_FINDS.cells || !(window.GardenVale3D && GardenVale3D.covered()) ? gardenLandDigSpot(m) : null;   // (while the garden opens the list of diggable ground is made a little at a time, and this is asked again after it)
    if (dig) want.set('dig', { x: dig.x + 0.5, y: dig.y + 0.7, svg: _gldDigArt(), hit: 0.45, label: 'Something is buried here', run: () => _gldSay(gardenLandDig(), null, 'gift') });
    for (const s of gardenLandForageSpots(m)) want.set('f' + s.i + m.season, { x: s.x + 0.5, y: s.y + 0.7, svg: _gldForageArt(m.season), hit: 0.4, label: 'Something to pick', run: () => _gldSay(gardenLandForage(s.i), null, 'leaf') });
    const cart = gardenLandCart(m);
    if (cart) want.set('cart', { ..._gldCartAt(), svg: _gldCartArt(), hit: 0.8, hitUp: 18, label: 'The weekend cart', run: () => _gldCartBubble() });
  }
  for (const [k, S] of _gldp.sprites) if (!want.has(k)) { S.remove(); _gldp.sprites.delete(k); }
  for (const [k, w] of want) {
    if (_gldp.sprites.has(k)) continue;
    _gldp.sprites.set(k, gardenWorldAdd({ id: 'gld-' + k, svg: w.svg, x: w.x, y: w.y, hit: w.hit, hitUp: w.hitUp || 0, label: w.label, cursor: 'hand', onClick: w.run }));
  }
}
/** Where the weekend cart stands: on the green, beside the market stall, wherever the map has put that. */
function _gldCartAt() { const m = GARDEN_MAP6 && gardenIslandData().static.find(q => q.id === 'market-stall'); return m ? { x: m.cx - 3.2, y: m.cy + 2.4 } : { x: 43.5, y: 20.2 }; }
function _gldCartBubble() {
  const m = gardenModel(), list = gardenLandCart(m) || [];
  const items = list.map(r => ({ ic: r.key.startsWith('seed:') ? 'sprout' : 'gift', n: r.bought ? '✓' : r.price, label: r.bought ? `${r.name}: sold` : `${r.name} for ${r.price} coins`, cls: r.bought ? 'is-off' : m.wallet.coins >= r.price ? 'is-go' : 'is-off', keep: false, run: (b) => _gldSay(gardenLandCartBuy(r.key), b, 'store') }));
  gardenBubbleOpen({ x: _gldCartAt().x, y: _gldCartAt().y - 1.1 }, { title: 'The weekend cart', sub: 'Here Saturdays and Sundays. Things you may not have reached yet, one of each.', items });
}

/* ---------- the land office ---------- */
/** On a friend's land: what they have, the way they would show you round, from their snapshot; together (live), what you can buy and build for them. */
function _gldFriendTab(el, m) {
  const box = _gdpEl('div', 'gld'), s = m.visit.snap || {}, S = gardenLandShowOf(s), name = m.visit.name || 'Your friend'; el.appendChild(box);
  const secs = GARDEN_LAND_SECTIONS.filter(q => q.buy && m.areas.includes(q.id)), built = GARDEN_LAND_FEATURES.filter(f => m.areas.includes(f.id));
  const head = _gdpEl('div', 'gld-head'), mp = _gdpEl('div', 'gld-mapbox'); mp.innerHTML = _gldMap(m); head.appendChild(mp);
  const txt = _gdpEl('div', 'gld-intro'); txt.appendChild(_gdpEl('h3', null, `${name}’s land`)); txt.appendChild(_gdpEl('p', null, `Garden level ${m.level.level} · ${secs.length} of ${GARDEN_LAND_SECTIONS.filter(q => q.buy).length} pieces of land · ${built.length} of ${GARDEN_LAND_FEATURES.length} things built${S.r ? ` · ${'★'.repeat(S.r)}` : ''}.`)); head.appendChild(txt); box.appendChild(head);
  const sec = (title) => { box.appendChild(_gdpEl('h4', 'gld-h', title)); const d = _gdpEl('div', 'gld-list'); box.appendChild(d); return d; };
  if (m.visit.live) {   // full co-op (2.75): together, you can buy their land and build their things with your own coins; it is part of their garden for good
    const first = String(name).split(/\s+/)[0];
    box.appendChild(_gdpEl('p', 'gld-more gld-coop', `You have ${_gdpNum(m.wallet.coins)} coins. Anything you buy or build here becomes part of ${first}’s garden, for both of you to enjoy.`));
    const done = (b, cost) => (r) => { if (!r.ok) gameDenyOf(r, b); else gameCheer(b, { text: '-' + cost, tone: 'coin', sound: true }); };
    const canBuild = GARDEN_LAND_FEATURES.map(f => [f, gardenLandFeatureInfo(f.id, m)]).filter(([f, I]) => I && !I.built && !I.why && !f.prize).sort((a, b) => a[0].cost - b[0].cost);
    const canLand = GARDEN_LAND_SECTIONS.filter(s => { const i = s.buy && !s.relayoutEmpty ? gardenLandInfo(s.id, m) : null; return i && !i.owned && i.lvOk && i.reach && i.keyOk; }).sort((a, b) => a.buy - b.buy);
    if (canBuild.length) { const d = sec(`Build for ${first}`); for (const [f] of canBuild.slice(0, 8)) _gldRow(d, { icon: f.icon, name: f.name, sub: f.blurb + ' It goes up in the nearest clear spot to you.', btn: `${_gdpNum(f.cost)} coins`, off: m.wallet.coins < f.cost, run: (b) => done(b, f.cost)(gardenBuildFeature(f.id)) }); }
    if (canLand.length) { const d = sec(`Buy land for ${first}`); for (const s of canLand.slice(0, 10)) { const K = GARDEN_LAND_KINDS[s.kind]; _gldRow(d, { icon: s.icon, name: s.name, sub: `${K.name}, ${s.cells.length} squares: ${gardenLandGrowsLine(s)}.`, btn: `${_gdpNum(s.buy)} coins`, off: m.wallet.coins < s.buy, run: (b) => done(b, s.buy)(gardenBuyLand(s.id)) }); } }
    if (!canBuild.length && !canLand.length) box.appendChild(_gdpEl('p', 'gld-more', `Nothing to buy here just now: ${first}’s garden opens more as it levels up.`));
  }
  if (GARDEN_WORLD.v >= 4) _gldRegionRows(box, m);
  if (built.length) { const d = sec('What they have built'); for (const f of built) _gldRow(d, { icon: f.icon, name: f.name, sub: f.blurb }); }
  if (S.c.length) { const d = sec('What they have dug up'); const g = _gdpEl('div', 'gld-chips'); for (const c of GARDEN_LAND_CURIOS) if (S.c.includes(c.id)) { const ch = _gdpEl('span', 'gld-chip is-on'); ch.innerHTML = gardenLandCurioSvg(c.id, 16); ch.appendChild(document.createTextNode(c.name)); g.appendChild(ch); } if (S.c.includes(GARDEN_LAND_KEY_ID)) { const ch = _gdpEl('span', 'gld-chip is-on'); ch.innerHTML = gardenLandCurioSvg(GARDEN_LAND_KEY_ID, 16); ch.appendChild(document.createTextNode('An old iron key')); g.appendChild(ch); } d.appendChild(g); }
  if (S.z.length) { const d = sec('Their star book'); const g = _gdpEl('div', 'gld-chips'); for (const c of GARDEN_LAND_SKY) if (S.z.includes(c.id)) g.appendChild(_gdpEl('span', 'gld-chip is-on', c.name)); d.appendChild(g); }
  if (secs.length) { const d = sec('Their land'); const g = _gdpEl('div', 'gld-chips'); for (const q of secs) g.appendChild(_gdpEl('span', 'gld-chip is-on', q.name)); d.appendChild(g); }
}
function _gldRow(host, o) {
  const r = _gdpEl('div', 'gld-row' + (o.dim ? ' is-dim' : '') + (o.done ? ' is-done' : ''));
  const ic = _gdpEl('span', 'gld-ic'); ic.innerHTML = icon(o.icon || 'sprout'); r.appendChild(ic);
  const mid = _gdpEl('div', 'gld-mid'); mid.appendChild(_gdpEl('b', null, o.name)); mid.appendChild(_gdpEl('small', null, o.sub || '')); r.appendChild(mid);
  if (o.tag) r.appendChild(_gdpEl('span', 'gld-tag', o.tag));
  if (o.btn2) { const b = _gdpEl('button', 'gld-buy' + (o.off2 ? ' is-off' : ''), o.btn2); b.type = 'button'; b.onclick = () => o.run2(b); r.appendChild(b); }
  if (o.btn) { const b = _gdpEl('button', 'gld-buy' + (o.off ? ' is-off' : ''), o.btn); b.type = 'button'; b.onclick = () => o.run(b); r.appendChild(b); }
  host.appendChild(r);
}
function _gldIslandMap(m) {
  const W = GARDEN_WORLD, data = gardenIslandData(), open = new Set(m.areas), parts = [];
  const mainRoads = new Set(data.routes.filter(route => typeof gardenIslandRoadStyle === 'function' && gardenIslandRoadStyle(route).main).map(route => route.id));
  const colour = (x, y) => {
    const base = gardenIslandBaseCell(x, y), row = gardenLandCell(x, y); if (!base || base.ocean) return '';
    if (gardenZoneLockOf(x, y, open)) return '#87978f';
    if (base.solid) return '#676f66';
    if (base.freshwater) return '#77aeb9';
    if (base.beach) return '#e6d6aa';
    if (base.route || base.reservation === 'apron') return mainRoads.has(base.route) ? '#d4ba87' : '#d9cda9';
    if (!row || !row.plot) return '#8aa074';
    if (open.has(row.id)) return row.green ? '#8aa074' : _gdrTileCol(row.tile, m.season);
    return m.level.level >= row.lv ? '#e0cd9c' : '#a7b49b';
  };
  // Horizontal runs keep the larger map small enough for an ordinary menu opening.
  for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols;) {
    const fill = colour(x, y); let end = x + 1; while (end < W.cols && colour(end, y) === fill) end++;
    if (fill) parts.push('<rect x="' + x + '" y="' + y + '" width="' + (end - x + .02) + '" height="1.02" fill="' + fill + '"/>'); x = end;
  }
  for (const gate of data.gates) {
    const shut = !open.has('zn-' + gate.n), region = gardenIslandRegionForZone(gate.n);
    if (shut && !gardenLandGatePresented(gate, open, false)) continue;
    parts.push('<g><title>' + esc((region && region.name || gardenZone(gate.n).name) + (shut ? ': garden level ' + gardenZoneOpenLv(gardenZone(gate.n)) : ': open')) + '</title><circle cx="' + (gate.x + .5) + '" cy="' + (gate.y + .5) + '" r="1.4" fill="' + (shut ? '#595f68' : '#f4e7b7') + '" stroke="#fff6de" stroke-width=".35"/></g>');
  }
  for (const prop of data.static) parts.push('<rect x="' + prop.x + '" y="' + prop.y + '" width="' + prop.w + '" height="' + prop.h + '" rx=".4" fill="#6a7767"/>');
  const me = typeof _gw !== 'undefined' ? _gw : null;
  if (me && Number.isFinite(me.px) && Number.isFinite(me.py) && me.px < W.cols) parts.push('<circle cx="' + me.px.toFixed(1) + '" cy="' + me.py.toFixed(1) + '" r="1" fill="#c35a42" stroke="#fff" stroke-width=".4"/>');
  return '<svg viewBox="0 0 ' + W.cols + ' ' + W.rows + '" class="gld-map" role="img" aria-label="Island map: sea north and south, forest and ruins west, valley, orchard and mountains east"><rect width="' + W.cols + '" height="' + W.rows + '" fill="#6096ab"/>' + parts.join('') + '</svg>';
}
function _gldRegionRows(box, m) {
  const regions = gardenIslandData().regions || []; if (!regions.length) return;
  const details = document.createElement('details'), summary = document.createElement('summary'), list = _gdpEl('div', 'gld-list');
  summary.textContent = 'Explore the island'; details.append(summary, _gdpEl('p', 'gld-more', 'The central village and its north and south shores are open. Region routes open as the garden grows. Entering a region is free; individual growing plots keep their existing prices.'));
  const open = new Set(m.areas);
  for (const region of regions.slice().sort((a, b) => a.level - b.level)) {
    const ready = gardenIslandRegionOpen(region, open), from = gardenIslandRegionForZone(region.fromZone);
    const plots = GARDEN_LAND_SECTIONS.filter(row => row.zn === region.zone && !row.relayoutEmpty).length;
    const trail = ready && typeof GARDEN_EXPLORATION_STOPS !== 'undefined' ? GARDEN_EXPLORATION_STOPS.find(row => row.zone === region.zone) : null;
    _gldRow(list, { icon: region.theme === 'mountains' || region.theme === 'headland' ? 'mountain' : 'map-pin', name: region.name, sub: gardenLandRegionText(region) + ' ' + plots + ' growing areas.' + (trail ? ' ' + trail.hint : '') + (!ready && from ? ' Approach through ' + from.name.toLowerCase() + '.' : ''), tag: ready ? 'Open' : (gardenGateNeedWords(region.zone) || { tag: 'Level ' + region.level }).tag, dim: !ready });
  }
  details.appendChild(list); box.appendChild(details);
}
function _gldMap(m) {
  if (GARDEN_WORLD.v >= 4) return _gldIslandMap(m);
  const W = GARDEN_WORLD, open = new Set(m.areas);
  let s = '';
  for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols; x++) {
    const c = gardenLandCell(x, y); if (!c) continue;
    const zshut = gardenZoneOf(x, y) && !open.has('zn-' + gardenZoneOf(x, y)), mine = open.has(c.id), col = c.solid ? '#5f7f52' : zshut ? '#9aa890' : c.lane ? '#e3d3a2' : c.trail ? (mine ? '#f4e8c0' : '#9a9e8c') : mine ? _gdrTileCol(c.tile, m.season) : (m.level.level >= c.lv && (!c.via || open.has(c.via)) ? '#e8d8a0' : '#b8bca8');
    s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${col}"/>`;
  }
  const me = typeof _gw !== 'undefined' ? _gw : null, dot = me ? `<circle cx="${me.px.toFixed(1)}" cy="${me.py.toFixed(1)}" r="0.8" fill="#c8352a" stroke="#fff" stroke-width="0.3"/>` : '';
  return `<svg viewBox="0 0 ${W.cols} ${W.rows}" class="gld-map" role="img" aria-label="Map of the land"><rect x="12" y="21" width="28" height="17" fill="#4f93c8"/><rect x="12" y="${gardenLakeOpenToOf(open)}" width="28" height="${Math.max(0, 38 - gardenLakeOpenToOf(open))}" fill="#9db8c8"/>${s}${dot}</svg>`;
}
/** The land you own in this vale, by estate; what a new piece costs; the towns you began. Buying itself is done on the ground (94-garden-found-6land.js). */
function _gldEstates(box) {
  const E = foEstates(), T = foTowns(), go = (run) => { gardenPopupClose(); setTimeout(run, 60); };
  const say = _gdpEl('div', 'gld-intro'); say.append(_gdpEl('h3', null, E.length ? `You own ${E.length} ${E.length === 1 ? 'piece' : 'pieces'} of land` : 'Buy ground anywhere that is nobody’s'), _gdpEl('p', null, 'Choose a size, walk to where you want it and click. Pieces that touch become one. On your land you can build a house, keep a farm or begin a town, and friends can build with you.')); box.appendChild(say);
  const g = _gdpEl('div', 'gld-sizes'); for (const s of FO_SIZES) { const b = _gdpEl('button', 'gld-size'), k = Math.round(Math.sqrt(s.rx * s.ry) * 5); b.type = 'button'; const p = _gdpEl('span', 'gld-patch'); p.style.setProperty('--w', k * 1.25 + 'px'); p.style.setProperty('--h', k * .8 + 'px'); p.appendChild(_gdpEl('i')); b.append(p, _gdpEl('b', null, s.name), _gdpEl('small', null, s.say), _gdpEl('span', 'gld-tag', `${_gdpNum(foCost(s.price))} coins`)); b.onclick = () => go(() => { foBuild(true); if (_fob.on) foPickTool({ t: 'land', kind: s.id }); }); g.appendChild(b); } box.appendChild(g);
  const list = (title) => { box.appendChild(_gdpEl('h4', 'gld-h', title)); const d = _gdpEl('div', 'gld-list'); box.appendChild(d); return d; };
  if (E.length) { const d = list('Your land'); for (const e of E) _gldRow(d, { icon: 'map-pin', name: e.name, sub: `${_gdpNum(_foSteps(e.tiles.length))} square steps`, btn: 'Read the deed', run: () => go(() => foDeed(e.id)) }); }
  if (T.length) { const d = list('Your towns'); for (const t of T) _gldRow(d, { icon: 'flag', name: t.row.n, sub: `${FO_STAGES[t.stage][0]}, ${t.people} ${t.people === 1 ? 'person' : 'people'} in ${t.houses.length} ${t.houses.length === 1 ? 'house' : 'houses'}`, btn: 'Open its book', run: () => go(() => foTownCard(t.id)) }); }
}
/** Fill the pop-up: where you are with the land, what you can buy and build now, and what is still to come. */
function gardenLandsTab(el, m) {
  el.textContent = '';
  { const here = gardenHere(); if (here.visit) { if (typeof foEstates === 'function' && typeof FO_SIZES !== 'undefined' && GARDEN_WORLD.v >= 7) { const b = _gdpEl('div', 'gld'); el.appendChild(b); _gldEstates(b); } else _gldFriendTab(el, here); return; } }
  const box = _gdpEl('div', 'gld'); el.appendChild(box);
  const lv = m.level.level, owned = GARDEN_LAND_SECTIONS.filter(s => s.buy && m.areas.includes(s.id)).length, built = GARDEN_LAND_FEATURES.filter(f => gardenLandOwnsFeature(f.id)).length;
  const own = typeof foEstates === 'function' && typeof FO_SIZES !== 'undefined' && GARDEN_WORLD.v >= 7;
  if (own) _gldEstates(box);
  else {
  const head = _gdpEl('div', 'gld-head');
  const mp = _gdpEl('div', 'gld-mapbox'); mp.innerHTML = _gldMap(m); head.appendChild(mp);
  const txt = _gdpEl('div', 'gld-intro');
  txt.appendChild(_gdpEl('h3', null, `You have ${owned} of ${GARDEN_LAND_SECTIONS.filter(s => s.buy).length} pieces of land`));
  txt.appendChild(_gdpEl('p', null, `Garden level ${lv} · ${_gdpNum(m.wallet.coins)} coins · ${built} of ${GARDEN_LAND_FEATURES.length} things built. The island has five large regions. Each gate opens with something you find nearby (or by itself a little later), and land you already own keeps its approach open. On the map, gold is what you can buy now and grey is for later.`));
  head.appendChild(txt); box.appendChild(head);
  }
  const sec = (title) => { box.appendChild(_gdpEl('h4', 'gld-h', title)); const d = _gdpEl('div', 'gld-list'); box.appendChild(d); return d; };
  const buyRow = (host, s) => { const i = gardenLandInfo(s.id, m), K = GARDEN_LAND_KINDS[s.kind]; _gldRow(host, { icon: s.icon, name: s.name, sub: `${K.name}, ${s.cells.length} squares: ${gardenLandGrowsLine(s)}. ${K.says || ''}`, btn: `${_gdpNum(s.buy)} coins`, off: !i.afford, run: (b) => { const r = gardenBuyLand(s.id); if (!r.ok) gameDenyOf(r, b); else gameCheer(b, { text: '-' + s.buy, tone: 'coin', sound: true }); }, ...gardenRewardBtn2(s.buy, m, () => gardenBuyLand(s.id)) }); };
  const buildRow = (host, f, I) => _gldRow(host, { icon: f.icon, name: f.name, sub: f.blurb + (GARDEN_WORLD.v >= 3 ? ' Build it, then choose where to set it out.' : '') + (I.spot ? ` ${I.spot} is in the way.` : ''), btn: `${_gdpNum(f.cost)} coins`, off: !I.afford || !!I.spot, run: (b) => { const r = gardenBuildFeature(f.id); if (!r.ok) gameDenyOf(r, b); else gameCheer(b, { text: '-' + f.cost, tone: 'coin', sound: true }); }, ...(I.spot ? {} : gardenRewardBtn2(f.cost, m, () => gardenBuildFeature(f.id))) });
  if (GARDEN_WORLD.v >= 4 && !own) _gldRegionRows(box, m);
  if (!own) gardenRewardLandRows(sec, m);
  if (GARDEN_WORLD.v >= 3) {
    const structures = GARDEN_LAND_FEATURES.filter(f => f.x != null && gardenLandOwnsFeature(f.id));
    if (structures.length) {
      const details = document.createElement('details'), summary = document.createElement('summary'), list = _gdpEl('div', 'gld-list');
      details.dataset.ownedFeatures = '1'; summary.textContent = 'Your built structures (' + structures.length + ')';
      details.append(summary, _gdpEl('p', 'gld-more', 'Walk to an open area to set a structure out nearby. Putting it away keeps your ownership and progress.'));
      for (const f of structures) {
        const setOut = gardenFeatureIsSetOut(f.id);
        _gldRow(list, { icon: f.icon, name: f.name, sub: setOut ? 'In the garden' : 'Put away', btn: setOut ? 'Put away' : 'Set out nearby', run: button => {
          const result = setOut ? gardenFeaturePutAway(f.id) : gardenFeatureSetNearby(f.id);
          if (!result.ok) { gameDenyOf(result, button); return; }
          const scroll = el.scrollTop; gardenLandsTab(el, gardenModel()); el.scrollTop = scroll;
          const restored = el.querySelector('details[data-owned-features]'); if (restored) restored.open = true;
        } });
      }
      details.appendChild(list); box.appendChild(details);
    }
  }
  if (GARDEN_WORLD.v >= 3 && !m.visit) {
    const known = GARDEN_LAND_SIGHTS.filter(row => gardenSightKnown(row.id));
    if (known.length) {
      const details = document.createElement('details'), summary = document.createElement('summary'), list = _gdpEl('div', 'gld-list');
      details.dataset.discoveredPlaces = '1'; summary.textContent = 'Your discovered places (' + known.length + ')';
      details.append(summary, _gdpEl('p', 'gld-more', 'Bring back a place you already found, one at a time. Field-stop discoveries are remembered here too; nothing is set out automatically. Finds stay saved when put away, and usual opening conditions still apply.'));
      for (const row of known) {
        const setOut = gardenSightIsSetOut(row.id);
        _gldRow(list, { icon: 'door-open', name: row.name, sub: setOut ? 'In the garden' : 'Put away', btn: setOut ? 'Put away' : 'Set out nearby', run: button => {
          const result = setOut ? gardenSightPutAway(row.id) : gardenSightSetNearby(row.id);
          if (!result.ok) { gameDenyOf(result, button); return; }
          const scroll = el.scrollTop; gardenLandsTab(el, gardenModel()); el.scrollTop = scroll;
          const restored = el.querySelector('details[data-discovered-places]'); if (restored) restored.open = true;
        } });
      }
      details.appendChild(list); box.appendChild(details);
    }
  }
  // now
  const canLand = GARDEN_LAND_SECTIONS.filter(s => { const i = s.buy && !s.relayoutEmpty ? gardenLandInfo(s.id, m) : null; return i && !i.owned && i.lvOk && i.reach && i.keyOk; }).sort((a, b) => a.buy - b.buy);
  const canBuild = GARDEN_LAND_FEATURES.map(f => [f, gardenLandFeatureInfo(f.id, m)]).filter(([, I]) => !I.built && !I.why).sort((a, b) => a[0].cost - b[0].cost);
  if (canBuild.length) { const d = sec(own ? 'Small works for any open spot' : 'You can build these now'); for (const [f, I] of canBuild) buildRow(d, f, I); }
  if (canLand.length && !own) { const d = sec('You can buy these now'); for (const s of canLand.slice(0, 12)) buyRow(d, s); if (canLand.length > 12) d.appendChild(_gdpEl('p', 'gld-more', `And ${canLand.length - 12} more.`)); }
  if (!own && !canLand.length && !canBuild.length) box.appendChild(_gdpEl('p', 'gld-more', 'Nothing new just now. Level up and more opens.'));
  // next
  // past a gate there is nothing to choose yet: only the gate, and what is behind it in a line
  const later = [], zOpen = (n) => !n || m.areas.includes('zn-' + n);
  for (const z of GARDEN_ZONES) { if (!z.n || zOpen(z.n)) continue; const n = GARDEN_LAND_SECTIONS.filter(s => s.zn === z.n && s.buy && !s.relayoutEmpty).length; const gi = gardenGateNeedWords(z.n); later.push({ lv: z.lv, icon: 'map-pin', name: z.name, sub: (gardenIslandRegionForZone(z.n) ? gardenLandRegionText(gardenIslandRegionForZone(z.n)) + ' ' + n + ' growing plots become available.' : `A gate opens: ${n} pieces of land and more water to fish`) + (gi ? ' ' + gi.line : ''), tag: gi ? gi.tag : `Level ${z.lv}` }); }
  for (const t of GARDEN_LAND_TRAILS) if (!m.areas.includes(t.id) && zOpen(t.zn)) later.push({ lv: t.lv, icon: 'footprints', name: t.name, sub: 'A new path', tag: `Level ${t.lv}` });
  for (const s of GARDEN_LAND_SECTIONS) { if (s.relayoutEmpty || m.areas.includes(s.id) || !zOpen(s.zn)) continue; if (!s.buy) { later.push({ lv: s.lv, icon: s.icon, name: s.name, sub: GARDEN_LAND_KINDS[s.kind].name + ', free', tag: `Level ${s.lv}` }); continue; } const i = gardenLandInfo(s.id, m); if (i && i.lvOk && i.reach && i.keyOk) continue; const key = i && i.lvOk && i.reach && !i.keyOk; later.push({ lv: s.lv, icon: s.icon, name: s.name, sub: `${GARDEN_LAND_KINDS[s.kind].name}, ${_gdpNum(s.buy)} coins${key ? '. Behind a rusty gate: keep digging, somebody lost a key' : ''}`, tag: key ? 'Key' : `Level ${s.lv}` }); }
  for (const f of GARDEN_LAND_FEATURES) { const I = gardenLandFeatureInfo(f.id, m); if (I.built || !I.why || f.prize || (f.sec && !zOpen((gardenLandRow(f.sec) || {}).zn))) continue; later.push({ lv: f.lv, icon: f.icon, name: f.name, sub: `${f.blurb} ${_gdpNum(f.cost)} coins.${lv >= f.lv ? ' ' + I.why + '.' : ''}`, tag: lv >= f.lv ? 'Land first' : `Level ${f.lv}` }); }
  later.sort((a, b) => a.lv - b.lv);
  if (later.length && !own) { const d = sec('Still to come'); for (const r of later.slice(0, 14)) _gldRow(d, Object.assign({ dim: true }, r)); if (later.length > 14) d.appendChild(_gdpEl('p', 'gld-more', `And ${later.length - 14} more further on.`)); }
  const recorded = GARDEN_LAND_SECTIONS.filter(s => s.relayoutEmpty && gardenHas('land:' + s.id) > 0);
  if (recorded.length) { const d = sec('Recorded land'); for (const s of recorded) _gldRow(d, { icon: s.icon, name: s.name, sub: 'Ownership preserved in your land book.', tag: 'Owned' }); }
  // finds
  { const d = sec(`Curios found: ${gardenLandCurioCount()} of ${GARDEN_LAND_CURIOS.length}`);
    const n = _gdpEl('p', 'gld-more', 'Look for a little cross on the ground: one spot a day, somewhere on your land or the lane. Some turn up when you forage, help out or open the maze chest.'); d.appendChild(n);
    const g = _gdpEl('div', 'gld-chips'); for (const c of GARDEN_LAND_CURIOS) { const has = gardenHas('cur:' + c.id) > 0, ch = _gdpEl('span', 'gld-chip' + (has ? ' is-on' : ''), has ? '' : '?'); if (has) { ch.innerHTML = gardenLandCurioSvg(c.id, 16); ch.appendChild(document.createTextNode(c.name)); ch.setAttribute('data-tip', c.blurb); } g.appendChild(ch); } d.appendChild(g); }
  box.appendChild(_gdpEl('p', 'gld-more', `Small secrets found about the place: ${gardenLandEggCount()} of ${gardenLandEggs().length}. Go up to things and have a look.`));
  if (gardenLandOwnsFeature('lf-observatory') || gardenLandSkyCount()) { const d = sec(`Your star book: ${gardenLandSkyCount()} of ${GARDEN_LAND_SKY.length}`); const g = _gdpEl('div', 'gld-chips'); for (const c of GARDEN_LAND_SKY) { const has = gardenHas('sky:' + c.id) > 0; g.appendChild(_gdpEl('span', 'gld-chip' + (has ? ' is-on' : ''), has ? c.name : '?')); } d.appendChild(g); }
}
