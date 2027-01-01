/* ============================================================
   PACING: every price, level and speed of the garden, in one place. (Team GROW, Fleetwater 4.0)

   THE ALPHA SWITCH. While ALPHA_ALL is true everything is yours from the first minute, in new and old gardens: every seed, tool, recipe,
   piece of furniture, garment and vehicle, and coins that never run low; land has no level gate (you still choose and buy it). Nothing is
   written into the garden for that: the stock is added when the purse is read (gardenPaceStock), so nobody's progress is touched.
   TO SWITCH IT OFF: set ALPHA_ALL to false. That is all. What each player really earned is still in their ledger; what they took from the
   endless stock is settled once, so no count is ever below nothing (gardenPaceSettle).

   HOW TO BALANCE IT LATER. The catalogues keep the base numbers (94-garden-0catalog.js: price, lv and unlock of each plant and decoration;
   94-garden-fish-0catalog.js and -0tackle.js: tackle; 94-garden-craft-0rules.js: recipes; 94-garden-lands-0table.js: land). Do not edit
   those for pacing: change GARDEN_PACE here.
     price.<kind>   everything of that kind times this (seed, decor, tool). 1 = as in the catalogue.
     speed.<grow>   how many times faster a plant sown now grows (it is written on the plant when it is sown, so a change never moves
                    a plant that is already in the ground). 1 = the catalogue's hours: quick 20 h, fast 36 h, medium 64 h, slow 5 days, tree 20 days.
     rows           one thing at a time: 'seed:wheat': { price, lv, unlock }. A row wins over the catalogue.
   Rule of thumb: a new player should afford the next seed after one harvest, the next tool after an evening, the next land after two
   to four evenings (docs/dev/GARDEN_PACING.md). Change one number, play one evening, then change the next.
   ============================================================ */
const ALPHA_ALL = true;
const GARDEN_PACE = Object.freeze({
  price: Object.freeze({ seed: 1, decor: 1, tool: 1 }),
  speed: Object.freeze({ quick: 1, fast: 1, medium: 1, slow: 1, tree: 1, ancient: 1 }),
  cask: 1,   // how many times faster a cask ripens (1 = green after 3 days, a vintage after 42)
  alpha: Object.freeze({
    cask: 60, level: 99, coins: 250000, each: 99, decor: 20, mats: 999,
    speed: Object.freeze({ quick: 90, fast: 75, medium: 60, slow: 45, tree: 60, ancient: 90 }),   // (a radish in about ten minutes, a tree in an evening)
  }),
  stall: Object.freeze({ tier: Object.freeze([.85, 1.15, 1.6]), away: 25, most: 10 }),   // your farm stall: the three prices against what the shops pay; while you are away one caller every so many minutes, at most so many
  work: Object.freeze({ tasks: 3, focus: 50, habits: 2, rainH: 2, trust: 2 }),   // what a day of real work brings (94-garden-grow-g1work.js): so many tasks for the rain, minutes for the cutting, habits for the animals
  rows: Object.freeze({}),
});
function gardenAlphaAll() { return ALPHA_ALL; }
/** Days (of the cask's own time) since a moment. */
function gardenPaceCaskDays(ms) { return Math.max(0, Math.floor(ms * (ALPHA_ALL ? GARDEN_PACE.alpha.cask : GARDEN_PACE.cask) / 864e5)); }
function gardenPaceRow(item) { return GARDEN_PACE.rows[item] || null; }
/** A price from the catalogue -> the price now. */
function gardenPacePrice(kind, id, base) {
  if (base == null) return base;
  const r = gardenPaceRow(kind + ':' + id); if (r && r.price != null) return r.price;
  const k = GARDEN_PACE.price[kind]; return k == null || k === 1 ? base : Math.max(1, Math.round(base * k));
}
/** How many times faster a plant sown now grows (kept on the plant: `sp`). */
function gardenPaceSpeed(def) {
  const T = ALPHA_ALL ? GARDEN_PACE.alpha.speed : GARDEN_PACE.speed, k = Number(T[(def && def.grow) || 'medium']) || 1;
  return Math.max(1, Math.min(200, k));
}

/* ---------- the endless stock ---------- */
let _gpaceStock = null;
/** { item: how many are always there } while the switch is on, else null. Built once: the catalogues do not change. */
function gardenPaceStock() {
  if (!ALPHA_ALL) return null;
  if (_gpaceStock) return _gpaceStock;
  const A = GARDEN_PACE.alpha, out = {}, all = (T, f) => { for (const r of T || []) if (r && r.id) f(r); };
  all(GARDEN_PLANTS, p => { if (p.special !== 'heart') out['seed:' + p.id] = A.each; });
  all(GARDEN_DECOR, d => { if (!(d.unlock && (d.unlock.set || d.unlock.won))) out['decor:' + d.id] = A.decor; });   // (what the museum's sets give stays theirs to give)
  all(GARDEN_TOOLS, t => { if (t.kind === 'consumable') out[t.id] = A.each; else out['tool:' + t.id] = 1; });
  out.fertiliser = A.each;
  if (typeof GARDEN_RODS !== 'undefined') for (const T of [GARDEN_RODS, GARDEN_NETS, typeof GARDEN_REELS !== 'undefined' ? GARDEN_REELS : [], typeof GARDEN_LINES !== 'undefined' ? GARDEN_LINES : [], typeof GARDEN_HOOKS !== 'undefined' ? GARDEN_HOOKS : []]) all(T, r => { out['gear:' + r.id] = 1; });
  if (typeof GARDEN_BAITS !== 'undefined') all(GARDEN_BAITS, r => { out['bait:' + r.id] = A.each; });
  if (typeof GARDEN_BOBBERS !== 'undefined') all(GARDEN_BOBBERS, r => { out['bobber:' + r.id] = 1; });
  if (typeof GARDEN_KIT !== 'undefined') all(GARDEN_KIT, r => { out[(r.pack ? 'kit:' : 'gear:') + r.id] = r.pack ? 9 : 1; });
  if (typeof GARDEN_WORKS !== 'undefined') all(GARDEN_WORKS, r => { if (r.id === 'rowing-boat') out['gear:' + r.id] = 1; });   // (the piers and the lake's works are built where you choose: they are never put up for you)
  out['gear:skates'] = 1;
  if (typeof GARDEN_RECIPES !== 'undefined') all(GARDEN_RECIPES, r => { out['recipe:' + r.id] = 1; });
  if (typeof _GS_LOOK !== 'undefined') for (const id of _GS_LOOK.keys()) out['look:' + id] = 1;
  out['mat:timber'] = A.mats; out['mat:stone'] = A.mats;
  _gpaceStock = Object.freeze(out);
  return out;
}
/** With the endless purse the number never moves, so what comes in is shown beside it: "+28", floating up. */
const _gpaceIn = { had: null };
function _gpaceCoins(w) {
  const e = w && w.earnedOnly && _gd.rawPurse; if (!e) { _gpaceIn.had = null; return; } const had = _gpaceIn.had, n = Math.round(e.coins - had); _gpaceIn.had = e.coins;   /* (the true sum: after buying land it may lie below nought, and what comes in still counts) */
  if (had == null || !(n > 0) || typeof _gfLayer !== 'function') return;
  const pill = [...document.querySelectorAll('.gd-hud-summary')].find(q => q.offsetParent); if (!pill) return; const r = pill.getBoundingClientRect(), f = document.createElement('div'); f.className = 'gf-num is-coin is-purse'; f.textContent = '+' + (typeof _gdpNum === 'function' ? _gdpNum(n) : n); f.style.left = Math.round(r.right + 26) + 'px'; f.style.top = Math.round(r.bottom + 8) + 'px'; _gfLayer().appendChild(f); setTimeout(() => f.remove(), 2600);
}
if (typeof document !== 'undefined') setInterval(() => { try { if (!document.hidden && typeof _gw !== 'undefined' && _gw.on && state.garden) _gpaceCoins(gardenWallet()); else _gpaceIn.had = null; } catch (e) { /* not open yet */ } }, 500);   // (a clock of its own: the garden's turns come late when frames are slow, and the coins should float up as they come in)
/** The purse as it is read (gardenWallet, at its end): what the ledger says plus the endless stock. W { coins, xp, level, items }. */
function gardenPaceWallet(W) {
  const S = gardenPaceStock(); if (!S) return W;
  const A = GARDEN_PACE.alpha, need = 25 * A.level * (A.level - 1);
  W.earnedOnly = { coins: W.coins, xp: W.xp, items: Object.assign({}, W.items) };   // (what is really theirs)
  for (const k in S) W.items[k] = (W.items[k] || 0) + S[k];
  if (W.coins < A.coins) W.coins = A.coins;
  if (W.xp < need) { W.xp = need; W.level = gardenLevelOf(need); }
  return W;
}
/** Once, after the switch went off: whatever was taken from the endless stock is written off, so a count starts at nothing, never below. */
function gardenPaceSettle() {
  const g = _gdG(); if (!g.since || typeof gardenVisitOn === 'function' && gardenVisitOn()) return false;
  if (ALPHA_ALL) { if (!g.seen['pace.alpha']) { g.seen['pace.alpha'] = _gdToday(); _gdSaveQuiet(); } return false; }
  if (!g.seen['pace.alpha'] || g.seen['pace.settled']) return false;
  gardenWallet(); const raw = _gd.rawPurse; if (!raw) return false;
  const i = {}; for (const [k, n] of Object.entries(raw.items)) if (n < 0) i[k] = -n;
  g.led['plg.settle'] = { d: _gdToday(), k: 'pl', c: raw.coins < 0 ? -raw.coins : 0, i, n: 0 };
  g.seen['pace.settled'] = _gdToday(); _gdSave();
  return true;
}
