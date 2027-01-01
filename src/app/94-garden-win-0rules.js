/* ============================================================
   WHAT A GAME BRINGS, the numbers and the sums (docs/dev/REWARDS.md, "Games"). The owner, 1 Jan 2027: "rewards for games, coins, special items etc, cool stuff".
   Every game, contest, shift and deed in the garden ends in ONE call, gardenWin() (94-garden-win-1core.js), and every number it goes by is here. No DOM, no saves.

   THE NUMBERS. A piece for the garden costs 30 to 60 coins, a good one 80 to 200, the best 300 to 600; a day's work brings at most 120 (GARDEN_ECON.dayCap).
     one round          3 coins for finishing, up to 7 more for how well it went (so 3 to 10), 2 for winning
     together           six tenths more for each of you, never split (5 to 19)
     its size           a stall at the fair is a little thing (.6), a match or a shift a long one (1.5): GWIN_SIZE, a game not in it is 1
     again the same day the second round of ONE game pays .6 of that, the third .35, after that 1 coin: another game pays in full
     a long evening     past 150 coins of play in a day a round pays half (so a day of nothing but games never beats work by much)
   Two people, six games, two rounds of each: about 120 coins each. That is one good thing, not all of them.
   ============================================================ */
const GWIN = Object.freeze({
  base: 3, span: 7, won: 2, together: 1.6, again: Object.freeze([1, 0.6, 0.35]), least: 1, soft: 150, softK: 0.5,
  xp: 2, xpSpan: 4, xpDay: 60,
  own: 0.6, both: 0.5,            // how well it must go for a game's own prize, and for the one you only win together
  rare: 0.07, rareBoth: 0.14,     // how often a rare thing turns up, for a round that went at least `rareAt` well
  rareAt: 0.3, twice: 12,         // coins instead of a rare thing you have already
});
/** How long a thing takes, next to a round of five minutes or so. By the game's id, or by what is before its first dash. */
const GWIN_SIZE = Object.freeze({ shy: 0.6, hoopla: 0.6, striker: 0.6, fair: 0.6, 'fair-race': 1, dice: 0.8, football: 1.3, boules: 1.3, shift: 1.5, contest: 1.5, table: 1.2, courier: 1, deed: 0.8, harvest: 0.8, build: 0.8, 'fish-two': 0.8, mend: 0.8, 'bug-two': 0.5, fetch: 0.6, milk: 0.6, shake: 0.4, trick: 0.4 });
const gardenWinSize = (game) => GWIN_SIZE[game] || GWIN_SIZE[String(game).split('-')[0]] || 1;
/** The coins of a round. n: rounds of this game already paid today; day: coins play has brought today. */
function gardenWinCoins(game, o) {
  const good = Math.max(0, Math.min(1, Number(o.good) || 0)), full = ((GWIN.base + GWIN.span * good) * gardenWinSize(game) + (o.won ? GWIN.won : 0)) * (o.together ? GWIN.together : 1), k = GWIN.again[o.n || 0];
  return k ? Math.max(GWIN.least, Math.round(full * k * ((o.day || 0) >= GWIN.soft ? GWIN.softK : 1))) : GWIN.least;
}
const gardenWinXp = (good, had) => Math.max(0, Math.min(GWIN.xpDay - had, Math.round(GWIN.xp + GWIN.xpSpan * Math.max(0, Math.min(1, Number(good) || 0)))));

/* ---------- the prizes ----------
   A row: { id, name, item, tier, game, set, hint }
     item   'decor:<id>' (set out in the garden or a room), 'look:<id>' (carried in the hand), or '<wardrobe part>:<id>' (worn: hat:…, scarf:…; its option there says won: '<prize id>')
     tier   'own'   a good round of `game` gives it, once          'both'  a fair round of `game` played TOGETHER gives it, once
            'rare'  now and then, from any game (or from `game`, one id or several): the same thing for everybody who played
            'set'   when everything else of `set` is yours
   Ids are saved (seen['pl.pz.<id>']): never rename or use one again. */
const GWIN_PRIZES = new Map(), GWIN_SETS = new Map();
function gardenPrizeAdd(...rows) { for (const r of rows) { if (!/^[a-z0-9-]{2,32}$/.test(r.id) || !/^[a-z]+:[a-z0-9-]+$/.test(r.item || '') || !/^(own|both|rare|set)$/.test(r.tier) || GWIN_PRIZES.has(r.id)) { console.error('[prizes] not a row, or there twice:', r && r.id); continue; } GWIN_PRIZES.set(r.id, Object.freeze(Object.assign({ name: r.id, game: '', set: '', hint: '' }, r))); } }
function gardenPrizeSet(id, name) { GWIN_SETS.set(id, name); }
const gardenPrizesOf = (game, tier) => [...GWIN_PRIZES.values()].filter(r => r.tier === tier && (Array.isArray(r.game) ? r.game.includes(game) : r.game === game || tier === 'rare' && !r.game));
/** The rare thing of this round, or null. Everybody who played it gets the same answer: it goes by the round alone, never by what they have. */
function gardenWinRare(game, round, good, together) {
  const rnd = (w) => (gardenHash(w + '|' + game + '|' + round) >>> 0) % 100003 / 100003; if (good < GWIN.rareAt || rnd('rare') >= (together ? GWIN.rareBoth : GWIN.rare)) return null;
  const L = gardenPrizesOf(game, 'rare').sort((a, b) => (a.id < b.id ? -1 : 1)); return L.length ? L[Math.floor(rnd('which') * L.length)] : null;
}
