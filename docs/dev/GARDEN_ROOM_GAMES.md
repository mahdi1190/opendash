# Garden: the games in the houses

Small games on a workbench in shops, homes and hidden rooms. One game is two new files and nothing else changes:

- `src/app/94-garden-zz-rgames-<name>.js`: its row, its rules, its drawing (`roomGame(row)`)
- `src/vale3d/67b-city-8g-<name>.js`: the thing in the room you walk up to (`C.station(id, row)`)

The kit does the rest: the place in every room of its kind, the tip and the key, the start and end cards, stars, records, pay, sound, mute, pause, pad, keys, the list in Play. Look at `-hotspots.js` and `-shadow.js` first: they are the bar.

| File | What |
|---|---|
| `src/app/94-garden-0a-roomkeys.js` | the keys, first of all listeners |
| `src/app/94-garden-zz-rgames-0craft.js` | `RGK`: surfaces, light, bits, physics, sounds |
| `src/app/94-garden-zz-rgames-0kit.js` | the list, which room has which, Play, friends |
| `src/app/94-garden-zz-rgames-0stage.js` | the stage and a round |
| `src/app/94-garden-zz-rgames-0two.js` | against a friend: in every game |
| `src/app/94-garden-zz-rgames-0both.js` | two at one bench: `ctx.two` |
| `src/vale3d/67b-city-8g-0kit.js` | where the thing stands |

## A whole small game

```js
{   // (a block: every file of the page shares one scope, so nothing of yours leaks out)
const K = RGK;
roomGame({
  id: 'stamp', name: 'First Post', at: ['post'], icon: 'mail',          // at: shop kinds, 'home', 'stair', or a hidden room's id. icon: one the app has
  tip: 'Stamp the letters', how: 'Hit each letter as it passes the lamp.', hint: 'In a post office something thumps all day.',
  max: 100, unit: 'points', stars: [50, 70, 88], keeper: { score: 90, line: 'My arm was tired that day.' },
  lines: [['Most of them went to the floor.'], ['Some will arrive.'], ['A tidy bag.'], ['The King will hear of this.']],   // by stars, 0 to 3
  make(ctx) {                                                            // a new round. ctx.rand() is the day's own luck: use it for all that matters
    const G = { x: -200, n: 0, hit: 0, y: 0 };
    return {
      step(dt) {                                                         // only while playing. dt <= .025
        G.x += dt * (500 + G.n * 60); K.spring(G, 'y', ctx.ptr.down ? 1 : 0, dt, { k: 900, d: 34 });
        if (G.x > 1800) { G.x = -200; if (++G.n === 10) ctx.finish(G.hit * 10); }
      },
      draw(g, W, H, v) {                                                 // every frame, on the cards too. v = { x, y, w, h }: all that shows
        ctx.bake('bench', v.x, v.y, v.w, v.h, (q) => { K.brick(q, v.x, v.y, v.w, 560 - v.y); K.planks(q, v.x, 560, v.w, v.y + v.h - 560, { n: 4 }); }).draw(g);
        K.blob(g, G.x + 8, 712, 150, 26, .4); K.paper(g, G.x - 130, 620, 260, 90);
        K.cast(g, { y: 40 - G.y * 34, blur: 26 - G.y * 20 }, (q) => K.wood(q, 760, 330 + G.y * 190, 80, 130, { r: 14 }));
        K.lamp(g, v, 800, 300, 1000);
      },
      down() { const d = Math.abs(G.x - 800); if (d < 70) { G.hit++; ctx.pop('Thump', 800, 560); ctx.shake(.5); } K.sfx.thud(1); ctx.bits.burst('dust', 800, 700, 6); },
    };
  },
});
}
```

```js
{   // src/vale3d/67b-city-8g-stamp.js
const C = V.rooms3;
C.station('stamp', { size: [.7, .5, .95], build(G) {                     // width, depth, height. foot in the middle, facing +z. 1 = 1.4 m, a counter is .7 high
  G.still((k, o) => { k.mt = 'wood'; k.box(.7, .06, .5, o.wood[0], { y: .64 }); for (const x of [-.3, .3]) k.box(.06, .64, .44, o.wood[1], { x }); });
  const arm = G.part((k) => { k.mt = 'brass'; k.cyl(.05, .05, .2, C.BRASS, {}); }, { y: .72 });
  return { frame(near, _, dt, t) { arm.position.y = .72 + Math.abs(Math.sin(t * (near ? 6 : 1.5))) * .08; } };   // near: 1 while somebody stands at it
} });
}
```

## The row's `make(ctx)`

May return `step(dt)`, `draw(g, W, H, v)`, `begin()`, `down/move/up(x, y)`, `wheel(d)`, `key(k, down)`, `end()`. Pointer and drawing are in the same units, 1600 x 900, at every window size and sharpness. Paint the background to `v`, keep what matters in 1600 x 900 and out of the top right 190 x 100 (mute and X). With no `key`, the arrows move the pointer and Space presses it; a pad's stick and A always do.

| `ctx` | |
|---|---|
| `t`, `ptr` {x, y, down, over}, `held` (Set of keys), `calm` (less motion), `playing`, `daily`, `best`, `keeper`, `seed` | read only |
| `rand()` | seeded: the day's first round is the same for everybody, practice after it is not |
| `finish(score, { line })` | once. 0 to `max`, whole, more is better |
| `bake(key, x, y, w, h, paint)` -> `{ draw(g, dx, dy) }` | a picture kept at the window's sharpness. Bake every background: textures are dear. `unbake(key)` |
| `pop(words, x, y, { c, size, life })`, `shake(k)`, `bits.burst(kind, x, y, n, o)`, `after(secs, fn)`, `cursor(css)` | |
| `under()` | a second canvas beneath, for a three.js scene of your own; free it in `end()` |

## The craft (`RGK`)

The head of `-0craft.js` lists all of it: colour, `rng`, `noise`, `ease`, `spring`; `wood planks metal cloth paper brick stone plaster(g, x, y, w, h, { c, r, seed })` and `fill(g, kind, colour)` for a path of your own; `blob` `cast` `glow` `lamp`; `text(..., { font: 'hand' | 'sign', jig })`, `star`, `hand` (shows the first move); `Bits`; `World` (falling, hanging, knocking); `sfx.knock thud clink bell chime chord scrape hiss pop snip fail` and `sfx.hold('rub' | 'drag' | 'fire' | 'air' | 'hum', level, { f })`, called every frame for as long as it lasts.

What made the first two look right: one lamp and `K.lamp` over everything last; a `blob` under all that stands; stuff, never flat colour; `shade` by which side is lit; a baked background and a baked frame in front.

## Rooms

`roomGameAt(roomId)` says which game a room has. Homes: one of the `at: ['home']` games or none, by the home's id, so each new home game moves the deal. Stations are put on free floor after the room is laid (`P.station`), smaller if need be, and only where everything can still be reached. Hidden rooms have fixed places (`RG_HIDDEN` in `-0kit.js`). There is no police station: `police` means the watch house (`RG_ALIAS`).

## With a friend

When a friend is in the garden the start card offers them first. Two ways, and the first costs a game nothing:

- **Against each other**: every game has it. The same round (the seed is the round's), the same start (three, two, one), each at a bench of their own. You see the other's hand over your bench, their score in the corner, and both on one end card. Whoever pauses or leaves holds nobody up, and who comes late plays the same round. (`-0two.js`; asking and joining: `94-garden-live-9with.js`.)
  A row may add `so(G)`: the score as it would be now, `G` being what `make` returns as `dbg`. Without it `G.score` or `G.sum` is taken; with none of them the corner shows no number.
- **Both pairs of hands on one bench**: `both: true` in the row, and a game that uses `ctx.two` (null when it is not shared). `-0both.js` has the whole list. Each page runs the game; you tell what a hand has done, and the lead says what the bench does by itself.

What made the first ten (`knots`, `the-forger`, `mind-your-ps`, `all-the-pieces`, `tubes`, `three-witnesses`, `by-the-stem`, `wash-day`, `pipe-dream`, `slippery`) work (where things slide and bump, as in `slippery`, the lead says where each is, a few at a time, and the other page reckons on in between; what goes over an edge is rounded once, by the lead, and both count from the rounded number):

1. All luck of a net, page or vase from `two.rng(<its number>)`, started anew for each: then both pages lay out the same.
2. What was put down is told as it lies (`two.set('p3_7', x, y)`), not what was done. It is read again in `make` and whenever the next net begins: that is late joining, coming back and a lost message in one.
3. What is in a hand is `two.grip('3_7')`; the other page moves the thing with `two.hands`, and nobody can take it out of that hand. Two at once: the lower number keeps it.
4. Crabs, mice, trams, the clock, winning: only `if (two.lead)`, told with `two.say` about 8 times a second. The lead changes when somebody pauses or goes, so ask each time and keep everything ready on both pages.
5. Jump forward when the lead is further on, never back.
6. A game that draws the other's tool itself (the glass in `pipe-dream`) says so: `tool: (q) => true` while it does, and the stage leaves its own hand out.

## Pay and records

Every round that scores pays through `gardenWin` (REWARDS.md, "Games"): coins and XP by how well it went, more together, less for the same game again that day. Best: `gpGet('rg.<id>')`. Friends: `coSet('rg.<id>', score)` until midnight; a row out of range or lower than what is there is refused.

## Looking at one

In the console, in the garden: `gardenRoomGame('stamp')`. In its room: `gardenRoomEnter(cityRoomRow('shop-se-03'))`. A game can say what it is thinking with a `dbg` in what `make` returns: `_rgs.on.game.dbg`. Ids of rooms: `cityHomes().filter(h => roomGameAt(h.id)?.id === 'stamp')`.
