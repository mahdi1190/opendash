# Table games

Seventeen games played at a table in the garden: chess, four-player chess, Go (9, 13 and 19 lines), checkers, reversi, four in a row, five in a row, nine men's morris, mancala, dots and boxes,
blackjack, poker, crazy eights, dominoes and liar's dice. With friends who are in the garden, or with villagers who are called over, walk
to the table and sit down.

| File | What |
|---|---|
| `src/app/94-garden-zz-tables-0rules.js` | The rules of every game: plain functions on plain JSON, no page, no world. |
| `src/app/94-garden-zz-tables-0rules4.js` | Four-player chess, the same way. |
| `src/app/94-garden-zz-tables-0rulesgo.js` | Go: rules, scoring and the villagers' player. The same file is its worker, served as `/garden-go.js`. |
| `src/app/94-garden-zz-tables-0sound.js` | What each game sounds like (`gtMoveSound`), made from the garden's own voices, and the table's mute. |
| `src/app/94-garden-zz-tables-0folk.js` | Each villager's skill at each game, purse and table talk. |
| `src/app/94-garden-zz-tables-1core.js` | The tables, stools, villagers, stakes, the host as referee, and what goes to friends. |
| `src/app/94-garden-zz-tables-1fish.js` | The villagers' chess: Stockfish in a worker (`gtFishMove`). |
| `src/app/94-garden-zz-tables-2ui.js`, `src/styles/94-garden-zz-tables.css` | The panel and the boards. |
| `src/vale3d/79-zz-tables.js` | The folding table, its stools, and the game lying on it as it stands. |
| `server/routes/garden-chess.mjs`, `vendor/stockfish/` | Serves Go's worker and Stockfish (GPL-3.0, a separate program; `vendor/stockfish/SOURCE.md`). |

## Putting one on the map

Nothing here names a place, so the map does not have to know about any of it.

- **A table for four**: add a map row of kind `games-table` (ground floor, layer 0), like any other thing. The model, the four stools, the
  "Sit down for a game" action and the live board come with it. Leave about 1.2 cells clear all round. Its solid footprint is the map's to
  give (the tabletop is 0.8 across; the stools are not solid).
- **A stone table for two**: the existing `draughts-table`. Every one already on the map works.
- **From code**: `gardenTablesOpen()` walks you to a free table close by, or sets one out; `gardenTablesOpen('poker')` also picks the game.
  `gardenTables()` lists them all.

Until the map has its own, Menu > Play > Games table sets out a folding table beside you. It is never saved: it goes when it is packed up, or
after four empty minutes. Three at most.

## How play works

The garden's own computer (yours when you are alone, the host's on a visit) keeps every table, deals, checks every move and plays for the
villagers. Everything anybody does is one small op through `gtDo([...])`. A guest's op goes to the host as `gl:fx` `tg|do`. The host answers each
friend separately with `tg|st`: the table as **that** friend may see it (`view()` in the rules), so nobody is ever sent another person's cards.
A message is at most 1100 plain characters.

Getting up in the middle of a game keeps your stool for a while (90 seconds with other people there, 15 minutes alone).

On chess, four-player chess, checkers and reversi a right press draws rings and arrows (Shift, Ctrl and Alt for other colours). They stay on your own screen.

## Adding a game

Push a row to `GT_GAMES` (the contract is at the top of 0rules.js: `make`, `turn`, `legal`, `play`, `view`, `ai`, `result`), then add its drawing to
`GT_DRAW` and `GT_ART` in 2ui.js, its sound to `gtMoveSound` in 0sound.js and to `LAY` in 79-zz-tables.js. `view()` must hide whatever that player may not know.

## Villagers

Each has a skill from 1 to 10 at every game, for good (`gtSkill(id, game)` in 0folk.js: what `GT_FOLK[id].at` says they are known for, else their general
skill up to two better or worse; also their purse and what they say at the table). The player cannot change it.
Whoever is called steps out a few paces from the table (`_gtBringNear` in 1core.js) and walks the rest.
Chess is Stockfish: skill 1 to 3 is its weakest setting (1 and 2 often play the game's own simple move instead), 4 to 9 are limited to Elo 1320 up
to 2600, and 10 holds nothing back (`GT_FISH_LV` in 1fish.js). If it cannot start, the game's own `ai()` plays. Go is our own Monte Carlo search in a
worker (`GTGO_GAMES`: 60 games in its head at skill 1, up to 30,000 or 3.5 seconds at 10). It is a fair opponent on 9 lines and a weak one on 19.
Every other game, four-player chess included, uses its own `ai()`, which knows three levels; a skill falls between two of them.

## Stakes

Games of people against people can be played for coins (never blackjack). Somebody puts forward an amount each (`GT_BETS`), every person has to
agree, and villagers agree while their purse for the day lasts. The winner takes the pot, a draw gives it back. In poker 100 acorns are the stake and
each hand ends with coins for acorns.

- The host decides who put in what (`T.hold`) and who gets what (`T.pay`). Each computer moves only its own coins: one ledger line for each game
  (`pl.tg.<game>`), taken at the deal and rewritten at the end.
- Getting up or calling it off gives your stake to the others. A dropped line, a closed page or a villager who has to leave gives everybody theirs back.
- The village loses at most about `GT_VILLAGE_DAY` coins to you in a day, so the table is not a way round working for them.

Other rewards: 2 XP for each of a day's first three wins, and a villager likes you a little more once a day.
