# The garden's cinema: Screen One and "The Moon's Overcoat"

A 30 minute film in ten reels of 180 s, played live by the garden's own actors. Reel 1 (`86f-film-r01.js`) is the example to follow.

| What | Where |
| --- | --- |
| Engine: `V.film` (`FILM` inside src/vale3d), timing, cast tracks, camera, grade | `src/vale3d/86f-film-0core.js` |
| Kit: light, `FILM.Builder`, cast, goose, moon, props, cards | `src/vale3d/86f-film-0kit.js` |
| Sets: harbour, square, shop, sky, booth; `FILM.kit` pieces | `src/vale3d/86f-film-0sets.js` |
| Reels, one file each | `src/vale3d/86f-film-rNN.js` |
| Score, murmurs, noises | `src/app/94-garden-zz-film-1sound.js` |
| Screen One: rules, seats, shared clock, strip / its 3D | `src/app/94-garden-x-venue-g-screen.js`, `src/styles/94-garden-zz-film.css` / `src/vale3d/59b-venue-11screen.js` |

**A frame depends on film time only.** Never keep state between frames, use `Math.random()` or a clock. People are played in from 2 s before after a cut or seek; the rest must be worked out from `t`. A reel nobody has written shows the projectionist's card, so reels can land in any order.

## A reel

`FILM.reel(n, { title, scenes: [...] })`. A scene runs from its `at` (reel seconds) to the next scene's. **Every other time in it is in seconds from the start of the scene.** Wrap the file in `{ ... }` so its names stay its own.

| Field | Rows |
| --- | --- |
| `set`, `with` | a set's name (or a builder function), and its options. Consecutive scenes on one set share it |
| `add(B, D)` | extra things for this scene only; `D` is the set. May return `{ run(F, t, L) }` |
| `cast` | `{ id: [[t, verb, ...], ...] }`. Only those listed appear |
| `cam` | `[[t, shot], ...]`; each row is a cut |
| `light` | a preset's name, or `[[t, preset or { overrides }, secs], ...]` |
| `say` | `[[t, who, words, { d }], ...]`; `d` is worked out if left out. The moon's are italic. Lines also move the mouth and murmur |
| `music` | `[[t, theme, { mood, tempo, swell, dur, vol }], ...]` |
| `sfx` | `[[t, name, { dur, vol, n, soft }], ...]` |
| `house` | what Screen One's audience does: `[[t, 'laugh' / 'gasp' / 'sob' / 'clap' / 'lean', secs], ...]` |
| `cards` | `[[t, secs, { style: 'title' / 'reel' / 'soft' / 'plain', big, small, over, at (0..1 down), size }], ...]` |
| `fade` | `[[t, 'in' / 'out' / 'iris' / 'irisin', secs, who], ...]`; an iris closes on (or opens from) `who` |
| `shake`, `wind` | `[[t, how much, secs]]`, `[[t, strength (1 is a breeze), secs]]` |
| `paper` | 0..1, or `t => 0..1`: the cut-paper memory look (use with light `memory`) |
| `run(F, t, L)` | each frame: `F.set` is the set, `F.add` what `add` gave, `F.t` film seconds, `L` the light. **Set every control you care about each time**: the next scene may share the set |

`FILM.key([[t, value, secs, 'lin' / 'in' / 'out'], ...], t)` gives an eased value at `t`; `sstep(a, b, t)`, `lerp`, `clamp`, `noise(x, y)`, `hash2(a, b)` and `rng(seed)` are at hand.

## Who does what

One unit is a pace, `y` is up. Facing is in radians: 0 looks toward +z, `PI / 2` toward +x.

| Verb | |
| --- | --- |
| `at x z facing` | is there, at once |
| `to x z { v, by, face, via, back, glide }` | walks; `v` paces a second (1.15) or `by` a time; `via` corners; `back` walks backwards facing that way |
| `sit x z seatHeight facing pose`, `stand x z facing` | |
| `face angle or who`, `look who / [x, y, z] / 'lens' / null` | turns the body; turns head and eyes |
| `pose id`, `do id secs` | held until the next; a gesture over it. Any of `V.poses` (382: jot, sweep, lean, point, armscrossed, huddle, `chairmend` for sewing, ...) |
| `mood id secs` | own smile open laugh sad surprised sleepy wink fear angry wary stare grim calm shut effort blow yawn sly |
| `hold 'R' or 'L' prop` | `null` puts it down. Props: notebook pencil lantern bun tray watch broom needle cloth mug candle |
| `up y secs`, `big k secs`, `on`, `off` | lifted, scaled, shown, hidden |
| goose | `honk secs`, `peck secs`, `neck 0..1 secs`, `beak prop or null` |
| moon | `sky x y z secs how`, `size r secs`, `mood` (calm smile sniffle ah sneeze sad sleepy surprised wince proud shut), `sneeze`, `dim 0..1 secs`, `cold 0..1 secs`, `coat 0..1 secs` (how far it is buttoned), `buttons n` (of 6), `turn yaw pitch secs` |

Cast: `wren pip bramble thrale goose moon baker keeper twin1 twin2 choir1..choir6 albie shepherd wind`. More people: `FILM.folk(id, name, voice, look, opts)`, as in the kit; more props: `FILM.props.id = (q) => kit or mesh`, the grip at 0, 0, 0 and -y down. Prefix new ids with your reel (`r2chair`). The blue coat for a dummy or a hook: `FILM.coat(kit, { button: 1 })`.

## The camera

Either placed, `{ p: [x, y, z], l: [x, y, z] }` (`l` may be somebody's id), or framed on somebody: `{ on: 'wren' or ['wren', 'pip'], size, side, up, off: [x, y] }`.

- `size`: ecu close medium cowboy full wide far, or the paces that fit from top to bottom.
- `side`: degrees round from their face, or `dir`: from a fixed compass, for when they turn during the shot.
- `to: { ... }` moves to those values over the shot (`over` secs, after `wait`, `ease: 'lin' / 'in' / 'out'`). `follow: 1` goes with them.
- `fov` (30), `focus` (who, a place or a distance), `dof` 0..1, `roll`, `hand` (0 for a dead still camera), `near`, `shade` (how wide the shadows reach).
- `fogN`, `fogF`, `fogC`: plain fog, from here to there, and nothing beyond (the garden's own haze is put aside while the film draws). Reel five is made of it.
- `keyK`, `keyX`, `keyC`: the small light by the lens that keeps faces lit: how strong, how far to the side, its colour. Raise `keyK` before you brighten a whole night.

## Light, sets and the Builder

Presets: `gold dusk moonlit dim lamplit storm snow white dawn under memory`. Any number or colour in them can be overridden in a row.

| Set | Its own controls and places |
| --- | --- |
| `harbour` | quay z -5 to 0, beach below, sea to +z. `D.sea.y` (start from `D.sea.y0`), `.wave`, `.moon`; `D.lampOn = (i, t) => 0..1` (0..6 along the quay, 99 the lighthouse); `D.houseOn = (i, t)`; `marks`: shop, ridge (the church roof, `D.floor` knows it), lighthouse, sea, sign |
| `square` | stage, benches, lamps, houses: `D.lampOn`, `D.houseOn`, `D.benches`, `marks.steps` |
| `shop` | `D.door` 0..1, `D.cover` (the cloth over the blue coat), `D.lampOn`; `marks`: coat, sign, door, window, table |
| `sky` | clouds, and nothing under you. `with: { n, c }` |

A set of your own: `FILM.set('r5moor', function* (B, opts) { ...; yield; ...; return { floor: (x, z) => y, marks: {}, run(F, t, L) {} }; })`. Yield between heavy parts: it is built a few milliseconds a frame up to 30 s before it is needed, and its shaders and textures are made ready the same way, so a cut has nothing left to make. One stretch between two yields should stay under about 20 ms. The Builder:

- `B.k`: the kit all still things go into (`k.box`, `k.cyl`, `k.group`, ... as in 50-build). `B.put(k => {...}, { x, y, z, ry })`: a mesh of its own, to move. `B.lay('bench', at)` / `B.model('rowing-boat', at)`: the garden's own models, still or movable.
- `B.sky()`, `B.sea(box, bed, o)`, `B.lamp([x, y, z], { k, c, i, on })`, `B.sign(words, o)`, `B.beam(a, b, w0, w1, o)`, `B.cloud(o)`, `B.bank(o)` (fog lying about).
- `B.air({ at, box, vel, n, size, col, k })`: snow, dust, motes. `B.burst({ t0, at, vel, spread, g, life, n })`: something thrown at second `t0`.
- `FILM.kit`: `ground house roof window far panes hull boat float post crates barrel tree`.

## Sound

Themes: `wren moon thrale chase goose lullaby`. Moods: `warm soft tender sad grand sly busy quick uneasy cold deep proud whistle choir`. `swell` 0..1 grows toward the end. A reel may add `FILM.themes[name] = { t: 3, tune: 'D5:2 C5:1', chords: 'F Dm' }` (and `b`, `bc`: a second strain for when the tune comes back) and `FILM.sounds[name] = (h, t, o) => {...}`.
The tempo gives way a little so that whole bars fit the cue, and the last bar is always the tune's own ending (a cue of one bar has the tune's first bar). To check loudness without speakers: `await filmSoundRender(a, b, 'mus' | 'say' | 'fx')` in the page, seconds a to b in stretches of about 20 (longer ones are slow).
Noises: sea wind rain fire gull lampon lampoff patter peck honk tick clock sweep sniff inhale sneeze gust ebb creak crowd gasp cough laugh cloth scissors stitch shimmer harp knock latch door thud step snowstep splash bubble oars bellring shopbell whistle train steam thunder applause pop paper twang snore.

## A small scene, whole (`src/vale3d/86f-film-r02.js`)

```js
/* REEL TWO: MEASUREMENTS. 0 the shop, and somebody at the window */
{
const PI = Math.PI;
FILM.reel(2, { title: 'Measurements', scenes: [
{ at: 0, set: 'shop', light: [[0, 'lamplit'], [9, 'dim', 4]],
  cast: {
    wren: [[0, 'at', .6, -1.6, 0], [0, 'pose', 'chairmend'], [0, 'hold', 'R', 'needle'], [6, 'pose', 'idle'], [6, 'look', 'goose'], [7.2, 'mood', 'wary']],
    goose: [[0, 'at', -3.0, 1.5, PI / 2], [3, 'to', -2.0, 1.7, { by: 5.4, face: 2.4 }], [5.6, 'honk', .5], [5.6, 'look', 'wren']],
  },
  cam: [
    [0, { p: [-2.2, 1.5, 2.6], l: [.6, .9, -1.6], fov: 34, to: { p: [-1.6, 1.4, 1.9] } }],   // establish, drift in
    [3, { on: 'goose', size: .9, dir: 60, follow: 1 }],                                     // go with the goose
    [6, { on: 'wren', size: 'close', side: -18, dof: .5 }],                                  // cut on the honk
  ],
  say: [[7.2, 'wren', 'We are closed.'], [9.4, 'wren', 'We are very nearly closed.']],
  music: [[.5, 'wren', { mood: 'soft', tempo: 72, dur: 8 }]], sfx: [[0, 'clock', { dur: 9 }], [5.6, 'honk']],
  house: [[9.6, 'laugh', 2]], fade: [[0, 'in', 1]],
  add(B) { B.air({ at: [0, 1.3, 0], box: [6, 2.4, 4], vel: [.03, -.03, 0], n: 120, size: .006, col: '#ffe9c0', add: 1 }); },
  run(F, t) { const D = F.set; D.door = 0; D.cover = 1; D.lampOn = (i, q) => 1 - .5 * sstep(9, 12, q); },
},
] });
}
```

## Looking at it

`node build.mjs`, reload, then in the page: `Vale3D.film.still(t, w)` and `Vale3D.film.sheet(reel, every or [seconds], cols, w, from, to)` give data addresses. In Screen One, `filmPlay(seconds)` and `filmSeek(seconds)` jump anywhere in 0..1800. Look at a sheet every 2 to 3 s and fix: faces in the dark, heads cut by the frame, feet through things, two shots alike in a row, a shot over 8 s, a line said by somebody we cannot see.

## Screen One

From the Silver Eel's right-hand wall. `film.s` in the shared room state is `run;<garden second it began>` or `stop;<film second>`: every page works the frame out from `gardenSeconds()`, so nobody sends frames. With company nobody can pause or seek; alone you can. The place you left off is `film.at` in the walking world's saved state. The film renders only while somebody is in the room; leaving closes it, hushes the score and gives the garden its music back.
