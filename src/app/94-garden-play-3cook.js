/* ============================================================
   PLAY: the cooking pot. docs/dev/HUNDRED_PLAY.md 6-9. Put in up to four things, stir, see what comes out.
   Dishes are items (dish:<id>): they cannot be sold, so cooking never makes coins. Found dishes: pl.ck.<id>. Effects: pl.fx.feet (until, ms), pl.fx.arm.<day> (water).
   ============================================================ */
const GP_DISHES = Object.freeze([
  { id: 'fish-pie', name: 'Fish pie', need: { fish: 1, flour: 1 }, fx: 'feet', hint: 'Fish, with a lid made of flour' },
  { id: 'fruit-pie', name: 'Fruit pie', need: { fruit: 1, flour: 1 }, fx: 'arm', hint: 'Fruit, with a lid made of flour' },
  { id: 'honey-cake', name: 'Honey cake', need: { honey: 1, flour: 1 }, fx: 'feet', hint: 'Something sweet, and something from the mill' },
  { id: 'pancakes', name: 'Pancakes', need: { egg: 1, flour: 1 }, fx: 'arm', hint: 'An egg and something from the mill' },
  { id: 'bread', name: 'A small loaf', need: { flour: 2 }, fx: 'arm', hint: 'Only what the mill gives you, twice' },
  { id: 'custard', name: 'Honey custard', need: { egg: 1, honey: 1 }, fx: 'feet', hint: 'From a hen and from a bee' },
  { id: 'toffee-apple', name: 'Toffee apple', need: { fruit: 1, honey: 1 }, fx: 'feet', hint: 'Fruit, dipped in something sweet and sticky' },   // (p7fair) the souvenir stall sells them at the fair too (94-garden-zz-8fair-3games.js)
  { id: 'herb-omelette', name: 'Herb omelette', need: { egg: 1, herb: 1 }, fx: 'feet', hint: 'An egg and something that smells good' },
  { id: 'omelette', name: 'Omelette', need: { egg: 1, veg: 1 }, fx: 'arm', hint: 'An egg and something from the veg patch' },
  { id: 'fish-feast', name: 'Fisher’s platter', need: { fish: 2 }, fx: 'feet', hint: 'Two from the lake' },
  { id: 'baked-fish', name: 'Baked fish', need: { fish: 1, herb: 1 }, fx: 'feet', hint: 'A fish and something that smells good' },
  { id: 'fish-stew', name: 'Fish stew', need: { fish: 1, veg: 1 }, fx: 'arm', hint: 'A fish and something from the veg patch' },
  { id: 'compote', name: 'Fruit in honey', need: { fruit: 1, honey: 1 }, fx: 'feet', hint: 'Fruit and something sweet' },
  { id: 'big-stew', name: 'A very big stew', need: { veg: 3 }, fx: 'arm', hint: 'Three from the veg patch' },
  { id: 'soup', name: 'Soup', need: { veg: 2 }, fx: 'arm', hint: 'Two from the veg patch' },
  { id: 'broth', name: 'Herb broth', need: { veg: 1, herb: 1 }, fx: 'arm', hint: 'A vegetable and a herb' },
  { id: 'fruit-salad', name: 'Fruit salad', need: { fruit: 2 }, fx: 'feet', hint: 'Two kinds of picking' },
  { id: 'flower-tea', name: 'Flower tea', need: { flower: 1, honey: 1 }, fx: 'feet', hint: 'A flower, sweetened' },
  { id: 'herb-tea', name: 'Herb tea', need: { herb: 1 }, fx: 'arm', hint: 'Just one good-smelling thing' },
  { id: 'petal-salad', name: 'Petal salad', need: { flower: 2 }, fx: 'feet', hint: 'Two flowers, and some nerve' },
  // (4.2) too much for one pair of hands: these come out only when two of you are at the pot
  { id: 'harvest-pie', name: 'Harvest pie', need: { veg: 2, flour: 1, egg: 1 }, both: 1, fx: 'all', hint: 'For two cooks: two from the veg patch, an egg, and a lid' },
  { id: 'harbour-feast', name: 'Harbour feast', need: { fish: 2, veg: 1, herb: 1 }, both: 1, fx: 'all', hint: 'For two cooks: two from the lake, with something green and something that smells good' },
  { id: 'layer-cake', name: 'Layer cake', need: { flour: 1, egg: 1, honey: 1, fruit: 1 }, both: 1, fx: 'all', hint: 'For two cooks: the mill, the hen, the bee and the tree' },
  { id: 'mash', name: 'Mystery mash', need: {}, fx: 'pet', hint: 'Anything else at all' },
]);
const GP_FX = Object.freeze({ all: 'Light feet for 15 minutes, and four more cans of water today', feet: 'Light feet: you walk a good bit faster for 15 minutes', arm: 'Strong arm: four more cans of water today', pet: 'Only your pet will touch this' });
function gpDish(id) { return GP_DISHES.find(d => d.id === id) || null; }
function _gpIngTag(item) {
  if (item === 'egg') return 'egg'; if (item === 'honey') return 'honey'; if (item === 'flour') return 'flour';
  if (/^honey:/.test(item)) return 'honey';   // (Phase 5) every kind of honey cooks as honey (94-garden-grow-2bees.js)
  if (/^jar:/.test(item)) return typeof gardenGrowJarTag === 'function' ? gardenGrowJarTag(item) : '';   // (Phase 5) jam cooks as fruit, pickles as veg (94-garden-grow-6larder.js)
  if (/^fish:/.test(item)) { const m = /^fish:(.+)-[0-3]$/.exec(item), d = m && gardenFishDef(m[1]); return d && d.cat === 'fish' ? 'fish' : ''; }
  const c = /^crop:(.+)$/.exec(item), p = c && gardenPlant(c[1]); if (!p) return '';
  return { veg: 'veg', fruit: 'fruit', tree: 'fruit', herb: 'herb', flower: 'flower', wild: 'flower', exotic: 'fruit', succulent: 'veg', water: 'veg' }[p.cat] || '';
}
/** What these ingredients make. PURE on the tags: the first row whose needs are exactly met. */
function gpCookResult(items, cooks) {
  const n = {}; for (const it of items) { const t = _gpIngTag(it); if (t) n[t] = (n[t] || 0) + 1; }
  const total = items.length;
  for (const d of GP_DISHES) { const keys = Object.keys(d.need); if (!keys.length || d.both && !(cooks > 1)) continue; const used = keys.reduce((a, k) => a + d.need[k], 0); if (used === total && keys.every(k => n[k] === d.need[k])) return d; }
  return gpDish('mash');
}
function _gpIngredients() { const out = []; for (const [k, v] of Object.entries(gardenWallet().items)) if (v >= 1 && _gpIngTag(k)) out.push({ item: k, n: Math.floor(v), tag: _gpIngTag(k) }); const order = ['egg', 'flour', 'honey', 'veg', 'fruit', 'herb', 'flower', 'fish']; return out.sort((a, b) => order.indexOf(a.tag) - order.indexOf(b.tag)); }
function gardenPlayWalk() { const u = Number(gpGet('fx.feet', 0)); return u > _gdNow() ? 1.3 : 1; }
function gpDishesOwned() { const out = []; for (const d of GP_DISHES) { const n = gardenHas('dish:' + d.id); if (n) out.push({ d, n }); } return out; }
function _gpEat(d) {
  const key = 'pl.' + _gdToday() + '.' + _gdUid(''), today = _gdToday(), feet = d.fx !== 'arm', arm = d.fx !== 'feet', mark = _gdMark([['led', key], ['seen', 'pl.fx.feet'], ['seen', 'pl.fx.arm.' + today]]), g = _gdG();
  g.led[key] = { d: today, k: 'pl', i: { ['dish:' + d.id]: -1 }, n: 1 };
  if (feet) g.seen['pl.fx.feet'] = Math.max(Number(g.seen['pl.fx.feet']) || 0, _gdNow()) + 15 * 60000;
  if (arm) g.seen['pl.fx.arm.' + today] = Math.min(12, (Number(g.seen['pl.fx.arm.' + today]) || 0) + 4);
  _gdDone(`${d.name}. ${GP_FX[d.fx]}.`, 'eating', mark, { icon: 'utensils' });
}
function _gpFeed(d) {
  const pet = gpPet(); if (!pet) return;
  gpSpend('feeding your pet', { ['dish:' + d.id]: -1 }, `${pet.name} eats the ${d.name}`);
  gpSet('ev.fedpet', 1);
  try { petBondGive('treat'); } catch (e) { /* fine */ }
  try { const P = gpPetMe(); if (P) { P.sit({ eyes: 'happy', mouth: 'open' }); P.clip('wiggle', 1200, () => { P.sit(); P.busy = 1; if (P.hearts) P.hearts(); }); } } catch (e) { /* fine */ }
}
/** A dish's plate: its tag colours, so each one looks different. */
function gpDishSvg(d, px) {
  const h = gardenHash('dish|' + d.id), hue = ['#d8843c', '#c8453a', '#e8b83c', '#8fb04a', '#b5764a', '#e8d8a0', '#d87a9a', '#6a8fc8'][h % 8], c2 = ['#f4e6c0', '#7a4a2a', '#f4d890', '#5a8a3a'][(h >> 3) % 4];
  return `<svg viewBox="0 0 64 48" width="${px}" aria-hidden="true"><ellipse cx="32" cy="38" rx="28" ry="8" fill="#e8eef2"/><ellipse cx="32" cy="36" rx="22" ry="6" fill="#c8d4dc"/><path d="M14 34c0-14 36-14 36 0 0 4-36 4-36 0z" fill="${hue}"/><circle cx="${24 + h % 6}" cy="27" r="3" fill="${c2}"/><circle cx="${36 + h % 5}" cy="${29 - h % 3}" r="2.500" fill="${c2}"/><path d="M26 16c-3-4 3-5 0-9M36 16c-3-4 3-5 0-9" fill="none" stroke="#c8d4dc" stroke-width="2" stroke-linecap="round"/></svg>`;
}
/* ---------- one pot for everybody in the garden ----------
   Rows: cook.i<slot>.<n>  what somebody put in (n: when, v: the thing); nothing leaves a bag before it is served
         cook.s            the stirring: n the round, v '<s or d>.<when it began>.<dish>.<who cooks: their slots>.<how each stir went: 1 or 0>'
   Each page takes its own things out of its own bag and puts its own dish in. */
const _gck = { mine: null, round: 0, done: 0, view: '', got: null, turnAt: 0, seen: '' };
function gpCookIn() {
  const me = gpbMe(), at = new Set(gpbWho('cook').concat(me)), L = []; for (const [k, r] of gpbRows('cook.i')) { const w = Number(k[0]); if (at.has(w) && _gpIngTag(r.v)) L.push({ w, k, n: r.n, item: r.v }); }
  return L.sort((a, b) => a.n - b.n || a.w - b.w || (a.k < b.k ? -1 : 1)).slice(0, 4);
}
function _gckRow() {
  const r = gpbGet('cook.s'), m = r && /^([sd])\.(\d+)\.([a-z-]+)\.(\d+)\.([01]*)$/.exec(r.v); if (!m || !gpDish(m[3])) return null; const who = [...m[4]].map(Number);
  return { id: r.n, ph: m[1], t0: Number(m[2]), dish: m[3], who, hits: m[5], need: who.length > 1 ? Math.min(6, who.length * 2) : 3 };
}
const _gckSay = (S) => gpbSet('cook.s', S.id, [S.ph, S.t0, S.dish, S.who.join(''), S.hits].join('.'), S.ph === 's' ? 120 : 20);
function _gckPut(item) {
  if (gpCookIn().length >= 4) return; const me = gpbMe(), own = gpbRows('cook.i' + me + '.').map(([k]) => Number(k)); let n = 0; while (own.includes(n)) n++;
  gpbSet(`cook.i${me}.${n}`, gpbDs(), item); gpbAct('scoop', .8); gpTone([392], { len: .08, vol: .03 });
}
function _gckEmpty() { for (const [k] of gpbRows('cook.i' + gpbMe() + '.')) gpbDel(`cook.i${gpbMe()}.${k}`); }
/** Where the spoon is, and the bright part of stir i: worked out from the clock and the round, so both see the same pot. */
const _gckSpoon = (S) => { const t = Math.max(0, gpbSince(S.t0)); return 2.6 * t + .05 * Math.min(t, 40) * t; };
function _gckZone(S, i) { let z = 1.2; for (let k = 0; k < i; k++) z += 2 + coRand('cook' + S.id, k) * 2.2; return z % (Math.PI * 2); }
/** Whose stir it is: in turns. Somebody who does not (or who has gone) holds nobody up: after a few seconds anyone may. */
function _gckTurn(S) { const w = S.who[S.hits.length % S.who.length]; return w === gpbMe() || !gpbWho('cook').includes(w) || performance.now() - _gck.turnAt > 6000 ? gpbMe() : w; }
function _gckStart() {
  const L = gpCookIn(); if (!L.length) return; const had = _gckRow(); if (had && had.ph === 's') return; const who = [gpbMe()].concat(gpbWho('cook')).sort((a, b) => a - b), d = gpCookResult(L.map(q => q.item), who.length);
  _gckSay({ id: 1 + Math.floor(Math.random() * 999998), ph: 's', t0: gpbDs(), dish: d.id, who, hits: '' });
}
function _gckStir() {
  const S = _gckRow(); if (!S || S.ph !== 's' || !S.who.includes(gpbMe()) || _gckTurn(S) !== gpbMe()) return null; const TAU = Math.PI * 2, d = Math.abs(((_gckSpoon(S) - _gckZone(S, S.hits.length)) % TAU + TAU * 1.5) % TAU - Math.PI), ok = d < .42;
  S.hits += ok ? '1' : '0'; if (S.hits.length >= S.need) S.ph = 'd'; gpbAct('stir', .9); _gckSay(S); return ok;
}
/** It is done: on every cook's page, window open or not. */
function _gckServe(S) {
  const d = gpDish(S.dish), both = S.who.length > 1, all = !S.hits.includes('0'), n = (all ? 2 : 1) + (both ? 1 : 0), first = !gpGet('ck.' + d.id), spend = {}; _gck.done = S.id;
  for (const it of _gck.round === S.id && _gck.mine || gpCookIn().filter(q => q.w === gpbMe()).map(q => q.item)) if (gardenHas(it) + (spend[it] || 0) > 0) spend[it] = (spend[it] || 0) - 1;
  const flour = 'flour' in spend; spend['dish:' + d.id] = n; gpSpend('cooking', spend, `You made ${d.name}`); const undo = _gd.undo[_gd.undo.length - 1]; gpSet('ck.' + d.id, _gdToday()); if (flour) gpSet('ev.flour', 1);
  gpWin('cook', { stars: (first ? 2 : 0) + (all ? 1 : 0), with: S.who, round: 'cook' + S.id }); gpTone(first ? [523, 659, 784, 1047] : [523, 659], {}); _gck.got = { id: S.id, d, n, first, both, undo, who: S.who.filter(w => w !== gpbMe()).map(gpbName) }; _gckEmpty(); _gck.mine = null;
  if (!_gpb.at.has('cook')) gpNote(`${d.name} is ready: ${n === 1 ? 'yours is' : n + ' are'} in your bag.`);
}
gpbOn('cook', (k, r) => {
  if (k === 'm' && r) { gardenGrowPotMade(r); return; }   // (preserves and tea made by two, 94-garden-grow-6larder.js)
  if (k !== 's') return; const S = _gckRow(); if (!S) return; const sig = S.id + S.ph + S.hits; if (sig === _gck.seen) return; _gck.seen = sig; _gck.turnAt = performance.now();
  if (S.ph === 's' && _gck.round !== S.id) { _gck.round = S.id; _gck.mine = gpCookIn().filter(q => q.w === gpbMe()).map(q => q.item); }   // (what is mine in it, as it was when the stirring began)
  if (S.hits) gpTone(S.hits.endsWith('1') ? [659] : [262], { len: .14, vol: .05 });
  if (S.ph === 'd' && _gck.done !== S.id && S.who.includes(gpbMe())) _gckServe(S);
});
function _gpCookOpen() {
  gpStage('The cooking pot', (el) => {
    _gck.got = null; let mode = '';
    const paint = () => {
      const S = _gckRow(); if (S && S.ph === 's') { if (mode !== 's' + S.id) { mode = 's' + S.id; _gpStir(el, S); } return; }
      if (_gck.got) { if (mode !== 'd' + _gck.got.id) { mode = 'd' + _gck.got.id; _gpServed(el, () => { _gck.got = null; mode = ''; paint(); }); } return; }
      mode = ''; const keep = el.scrollTop; _gpCookPaint(el, paint); el.scrollTop = keep;
    };
    gpbOpen('cook', el, { paint, leave: () => { const S = _gckRow(); if (!S || S.ph !== 's') _gckEmpty(); if (typeof _gwlEmpty === 'function') _gwlEmpty(); } }); paint();
  });
}
function _gpCookPaint(el, paint) {
  el.textContent = '';
  gpbAskRow(el, 'cook', '% can cook with you. Some dishes only come out for two.', 'Cook with %');
  if (typeof gardenGrowPotSides === 'function' && gardenGrowPotSides(el, paint)) return;   // (Phase 5) the pot's Preserve and Tea sides (94-garden-grow-6larder.js)
  const chosen = gpCookIn(), me = gpbMe(), pal = gpbWith('cook');
  el.appendChild(gpEl('p', 'gp-lead', pal ? `You and ${pal} are at the pot together. Four things go in, from either of you. You stir in turns, and everybody gets a full share and one more.` : 'Choose up to four things and put them in. There is no wrong answer, only mash. Eggs come from a hen coop, flour from the mill.'));
  const pot = gpEl('div', 'gp-potrow'), slots = gpEl('div', 'gp-slots');
  for (let i = 0; i < 4; i++) {
    const q = chosen[i], s = gpEl('button', 'gp-slotb' + (q ? ' is-full' : '') + (q && q.w !== me ? ' is-theirs' : '')); s.type = 'button';
    if (q) { s.innerHTML = _gpLunchSvg(q.item, 40); const tip = q.w === me ? 'Take it out' : gpbName(q.w) + ' put this in'; s.setAttribute('data-tip', tip); s.setAttribute('aria-label', `${_gpIngName(q.item)}. ${tip}`); if (q.w === me) s.onclick = () => gpbDel('cook.i' + q.k); else s.disabled = true; } else s.disabled = true;
    slots.appendChild(s);
  }
  pot.append(slots, uiButton({ label: 'Start stirring', icon: 'flame', kind: 'primary', disabled: !chosen.length, run: () => {
    const d = gpCookResult(chosen.map(q => q.item), 2); if (d.both && !gpbWho('cook').length) { gpNote(`That is too much for one spoon. ${d.name} wants two of you at the pot.`); return; } _gckStart();
  } })); el.appendChild(pot);
  const ing = _gpIngredients();
  if (!ing.length) el.appendChild(emptyLine(pal ? `Your basket has nothing to cook. ${pal} can fill the pot, and you can stir.` : 'Your basket has nothing to cook yet. Pick some crops or catch a fish, and come back.'));
  const grid = gpEl('div', 'gp-lunches is-small');
  for (const L of ing.slice(0, 40)) {
    const left = L.n - chosen.filter(q => q.w === me && q.item === L.item).length, b = gpEl('button', 'gp-lunch'); b.type = 'button'; b.disabled = left < 1 || chosen.length >= 4;
    b.innerHTML = `<span class="gp-lunch-art">${_gpLunchSvg(L.item, 36)}</span><b>${esc(_gpIngName(L.item))}</b><span class="muted">${left}</span>`;
    b.onclick = () => _gckPut(L.item); grid.appendChild(b);
  }
  el.appendChild(grid);
  const have = gpDishesOwned();
  if (have.length) {
    el.appendChild(gpEl('h3', 'gp-h', 'What you have made'));
    const list = gpEl('div', 'gp-dishes');
    for (const { d, n } of have) {
      const r = gpEl('div', 'gp-dish'); r.innerHTML = `${gpDishSvg(d, 56)}<span class="gp-t"><b>${esc(d.name)}${n > 1 ? ` ×${n}` : ''}</b><span class="muted">${esc(GP_FX[d.fx])}</span></span>`;
      if (d.fx !== 'pet') r.appendChild(uiButton({ label: 'Eat it', size: 'sm', run: () => { _gpEat(d); gpbAct('eat', 1.2); paint(); } }));
      if (gpPet()) r.appendChild(uiButton({ label: 'Give it to your pet', size: 'sm', kind: 'ghost', run: () => { _gpFeed(d); paint(); } }));
      list.appendChild(r);
    }
    el.appendChild(list);
  }
  const found = GP_DISHES.filter(d => gpGet('ck.' + d.id));
  el.appendChild(gpEl('h3', 'gp-h', `The cookbook: ${found.length} of ${GP_DISHES.length}`));
  const book = gpEl('div', 'gp-book');
  for (const d of GP_DISHES) { const has = !!gpGet('ck.' + d.id), c = gpEl('div', 'gp-bookrow' + (has ? '' : ' is-blank')); c.innerHTML = has ? `${gpDishSvg(d, 40)}<b>${esc(d.name)}</b>` : `<span class="gp-q">?</span><span class="muted">${esc(d.hint)}</span>`; book.appendChild(c); }
  el.appendChild(book);
}
function _gpIngName(item) { if (item === 'flour') return 'Flour'; return _gpLunchName(item); }
/** The stirring: press as the spoon crosses the bright part. Alone three stirs; together two each, in turns, in the one pot. How it goes decides how many you get. */
function _gpStir(el, S0) {
  el.textContent = ''; const me = gpbMe(), both = S0.who.length > 1, mine = S0.who.includes(me);
  el.appendChild(gpEl('p', 'gp-lead', !mine ? 'They are stirring. It is done in a moment.' : both ? 'Stir in turns. Press Stir, or Space, when it is your turn and the spoon crosses the bright part.' : 'Press Stir, or Space, each time the spoon crosses the bright part. Three stirs.'));
  const size = 240, cv = gpEl('canvas', 'gp-canvas gp-stir'); cv.width = size; cv.height = size; cv.tabIndex = 0; el.appendChild(cv);
  const line = gpEl('p', 'gp-scoreline', ''); line.setAttribute('role', 'status'); el.appendChild(line); const g = cv.getContext('2d'), press = () => { _gckStir(); };
  const btn = uiButton({ label: 'Stir', icon: 'flame', kind: 'primary', run: press }); if (mine) el.appendChild(btn);
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  cv.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); press(); } });
  setTimeout(() => cv.focus(), 0);
  gpLoop(cv, () => {
    const S = _gckRow(); if (!S || S.ph !== 's' || S.id !== S0.id) return; const a = _gckSpoon(S), i = S.hits.length, z = _gckZone(S, i), turn = _gckTurn(S), my = mine && turn === me, c = size / 2;
    const say = (i ? S.hits.endsWith('1') ? 'Lovely. ' : 'Slopped a bit. ' : '') + (!both ? 'Stir when it is bright.' : my ? 'Your stir!' : `${gpbName(turn)}’s stir.`); if (line.textContent !== say) line.textContent = say; if (btn.disabled === my) btn.disabled = !my;
    g.clearRect(0, 0, size, size);
    g.fillStyle = '#3a3f46'; g.beginPath(); g.arc(c, c, 112, 0, 6.3); g.fill();
    g.fillStyle = '#c88a4c'; g.beginPath(); g.arc(c, c, 98, 0, 6.3); g.fill();
    g.strokeStyle = my ? '#ffe08a' : '#e0b27c'; g.lineWidth = 22; g.beginPath(); g.arc(c, c, 70, z - 0.42, z + 0.42); g.stroke();
    g.strokeStyle = '#6a4a2c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(c + Math.cos(a) * 40, c + Math.sin(a) * 40); g.lineTo(c + Math.cos(a) * 92, c + Math.sin(a) * 92); g.stroke();
    for (let k = 0; k < S.need; k++) { g.fillStyle = k >= i ? 'rgba(58,40,24,.35)' : S.hits[k] === '1' ? '#f4e6c0' : '#7a4a2a'; g.beginPath(); g.arc(c + (k - (S.need - 1) / 2) * 15, c, 5.5, 0, 6.3); g.fill(); }
  });
}
function _gpServed(el, back) {
  const { d, n, first, both, undo, who } = _gck.got; el.textContent = ''; const r = gpEl('div', 'gp-served');
  r.innerHTML = `${gpDishSvg(d, 150)}<h3>${esc(d.name)}${n > 1 ? `, ${n} of them` : ''}</h3><p class="muted">${esc(first ? 'New in the cookbook. ' : '')}${esc(GP_FX[d.fx])}.${both ? ` ${esc(who.join(' and ') || 'Your friend')} has the same.` : ''}</p>`;
  el.appendChild(r); const row = gpEl('div', 'gp-row');
  if (undo && !both) row.appendChild(uiButton({ label: 'Undo that', size: 'sm', kind: 'ghost', icon: 'undo-2', run: () => { if (_gd.undo[_gd.undo.length - 1] === undo) gardenUndo(); back(); } }));
  row.appendChild(uiButton({ label: 'Back to the pot', kind: 'primary', size: 'sm', run: () => back() })); el.appendChild(row);
}
gardenPlayAdd({ id: 'cook', name: 'The cooking pot', asks: 'wants to cook with you', icon: 'utensils', group: 'make', both: true, verb: () => (gpbWith('cook') ? 'Cook with ' + gpbWith('cook') : 'Cook something'), blurb: 'One pot for everybody in the garden. Put in what you like, stir in turns, find every dish.', status: () => { const n = GP_DISHES.filter(d => gpGet('ck.' + d.id)).length; return n ? `${n} of ${GP_DISHES.length} dishes found` : ''; }, open: _gpCookOpen });
