/* ============================================================
   FOLK TO PLAY WITH: the lane's moments (PURE), played by folk3's scene director (94-garden-wonder-folk3-8scene.js reads P3_SCENES after
   VALE_SCENES: hook H8). Each is data in the director's own steps (cam, walk, gather, pose, fx, say, wait, end). Stages are where the
   villager stands (`teller`) or a place the caller gives (`given`: a door, your oldest tree), never a named place (rule 17).
     p3-keepsake      a villager at your door holds out a keepsake (private: yours alone)
     p3-birthday      cake and a song at a villager's door at dusk on their birthday (public: friends in your garden see it)
     p3-your-birthday the folk come to your door with a cake on your garden birthday (public)
     p3-wassail       the folk sing to your oldest tree at dusk, Quince leading (public)
     p3m-<moment>     the Moments book's ten wordless moments (public): P3_MOMENTS, P3_MOMENT_SCENES
   The fx (p3hold, p3given, p3cake, p3song, p3slice, p3sparkle) are 94-garden-wonder-p3folk-0base.js gardenP3SceneFx.
   ============================================================ */
/* ---------- the Moments book, its first ten pages (step 12): short wordless scenes that play when the right villager is near you at the
   right kind of place, hour and weather (94-garden-wonder-p3folk-c-moments.js checks `when` and `at` against their day, the terrain under
   them and the things round them, by kind: rule 17). Each page has a pressed flower and a hint at it. g: the pictures a friend in your
   garden sees, by the second (their screen plays them from the time since the moment began; the folk come through gl:fk as always). ---------- */
const P3_MOMENTS = Object.freeze([
  Object.freeze({ id: 'leaf-hat', who: 'pip', flower: 'maple', fname: 'a field maple leaf', title: 'Pip and the leaves', hint: 'Under a tree in autumn, by day, when Pip is about.', line: 'Pip tried to catch a falling leaf in his hat. Five times. The sixth caught him.', g: [[1.2, 'leaves']] }),
  Object.freeze({ id: 'flowerpot', who: 'tam', flower: 'forget', fname: 'a forget-me-not', title: 'A feature', hint: 'In spring or summer, at dawn or after rain, where Tam is tending the grass.', line: 'A heap of soil rose up, and Tam came out of it wearing a flowerpot. “It’s a feature.”', g: [[1, 'soil']] }),
  Object.freeze({ id: 'back-to-back', who: 'angler', with: Object.freeze(['wick']), flower: 'daisy', fname: 'a moon daisy', title: 'Back to back', hint: 'At dusk or after dark, on a clear night, where the old angler fishes.', line: 'Wick came down behind the old angler, and they sat back to back. Nobody said anything. The moon was on the water.', g: [[1, 'moon']] }),
  Object.freeze({ id: 'frog-choir', who: 'thistle', flower: 'marigold', fname: 'a marsh marigold', title: 'The frog choir', hint: 'At dusk after rain, in spring or summer, at still water with Mother Thistle.', line: 'Mother Thistle lifted a reed, and the frogs began. When she stopped, they stopped. Then she bowed.', g: [[0.8, 'frogs'], [2, 'notes'], [5.4, 'hush'], [7, 'notes'], [10.4, 'hush']] }),
  Object.freeze({ id: 'map-gust', who: 'bramble', flower: 'dandelion', fname: 'a dandelion clock', title: 'The map and the wind', hint: 'On a windy day, not in winter, when Bramble sits or reads.', line: 'A gust took Bramble’s map and wrapped it round the nearest post. He unwrapped it, smoothed it, and rubbed out a corner.', g: [[0.8, 'gust']] }),
  Object.freeze({ id: 'bee-count', who: 'quince', flower: 'blossom', fname: 'apple blossom', title: 'Counting bees', hint: 'In spring or summer, early in the day, by fruit trees, with Quince.', line: 'Quince counted the bees on her fingers, lost count, started again, and laughed.', g: [[0.6, 'bees']] }),
  Object.freeze({ id: 'snail-race', who: 'perpetua', flower: 'clover', fname: 'a clover flower', title: 'Not a race', hint: 'On a dry day, while Perpetua does her round.', line: 'A beetle set off beside Perpetua. She went a very little faster. She won by a whisker. She was not racing.', g: [[0.8, 'beetle']] }),
  Object.freeze({ id: 'puddles', who: 'pip', flower: 'buttercup', fname: 'a buttercup', title: 'Puddles', hint: 'After rain, where there are puddles, when Pip is about.', line: 'Pip jumped in every puddle in a row. The last one was deeper than he thought.', g: [[1, 'splashes']] }),
  Object.freeze({ id: 'umbrella', who: 'quince', with: Object.freeze(['perpetua', 'bramble']), flower: 'violet', fname: 'a sweet violet', title: 'The umbrella', hint: 'In the rain, when Quince and a friend of hers are out together.', line: 'Quince held her umbrella over a friend. Her ears poked out through two holes in it.', g: [[1, 'rain']] }),
  Object.freeze({ id: 'snow-mole', who: 'tam', flower: 'snowdrop', fname: 'a snowdrop', title: 'A snow mole', hint: 'In winter, in the snow, on open ground, with Tam.', line: 'Tam lay down in the snow and made a mole-shaped snow angel. Then he stood up and admired it.', g: [[1.4, 'flurry'], [5.2, 'moleshape']] }),
]);
const P3_MOMENT_BY = new Map(P3_MOMENTS.map(r => [r.id, r]));
/** The ten moments as the director's scenes: wordless (the steps act it out; the fx are this lane's: gardenP3SceneFx). */
const P3_MOMENT_SCENES = Object.freeze({
  'p3m-leaf-hat': Object.freeze({ id: 'p3m-leaf-hat', name: 'Pip and the leaves', public: 1, len: 13, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { pose: 'teller', p: 'hatup', face: 'you' }, { fx: 'p3m-leaves' }, { wait: 7.4 }, { pose: 'teller', p: 'shrug', face: 'you' }, { wait: 2.6 }, { pose: 'teller', p: 'laugh', face: 'you' }, { wait: 1.4 }, { end: 1 }] }),
  'p3m-flowerpot': Object.freeze({ id: 'p3m-flowerpot', name: 'A feature', public: 1, len: 12, stage: { at: 'teller' }, lines: Object.freeze(['It’s a feature.']),
    steps: [{ cam: ['teller'], t: 1.2 }, { pose: 'teller', p: 'dig', face: 'you' }, { fx: 'p3m-soil' }, { wait: 3 }, { pose: 'teller', p: 'potted', face: 'you' }, { wait: 2.2 }, { say: 0, who: 'teller' }, { pose: 'teller', p: 'dig', face: 'you' }, { fx: 'p3m-soilend' }, { wait: 2 }, { end: 1 }] }),
  'p3m-back-to-back': Object.freeze({ id: 'p3m-back-to-back', name: 'Back to back', public: 1, len: 15, stage: { at: 'teller' }, with: Object.freeze(['wick']), withR: 34,
    steps: [{ cam: ['teller', 'with'], t: 1.4 }, { fx: 'p3m-moon' }, { fx: 'p3m-land' }, { wait: 4.6 }, { cam: ['teller'], t: 1.6 }, { fx: 'p3m-sit' }, { wait: 7 }, { end: 1 }] }),
  'p3m-frog-choir': Object.freeze({ id: 'p3m-frog-choir', name: 'The frog choir', public: 1, len: 13, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { fx: 'p3m-frogs' }, { pose: 'teller', p: 'reedup', face: 'wet' }, { wait: 1.2 }, { fx: 'p3m-notes' }, { wait: 3.4 }, { pose: 'teller', p: 'idle', face: 'wet' }, { fx: 'p3m-hush' }, { wait: 1.6 }, { pose: 'teller', p: 'reedup', face: 'wet' }, { fx: 'p3m-notes' }, { wait: 3.4 }, { fx: 'p3m-hush' }, { pose: 'teller', p: 'cheer', face: 'you' }, { wait: 2 }, { end: 1 }] }),
  'p3m-map-gust': Object.freeze({ id: 'p3m-map-gust', name: 'The map and the wind', public: 1, len: 15, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { fx: 'p3m-gust' }, { pose: 'teller', p: 'point' }, { wait: 2.6 }, { fx: 'p3m-fetch' }, { wait: 4.4 }, { pose: 'teller', p: 'reach' }, { fx: 'p3m-unwrap' }, { wait: 1.4 }, { pose: 'teller', p: 'read' }, { wait: 2.2 }, { pose: 'teller', p: 'count2' }, { wait: 1.8 }, { end: 1 }] }),
  'p3m-bee-count': Object.freeze({ id: 'p3m-bee-count', name: 'Counting bees', public: 1, len: 12, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { fx: 'p3m-bees' }, { pose: 'teller', p: 'count2', face: 'you' }, { wait: 3.4 }, { pose: 'teller', p: 'shrug', face: 'you' }, { wait: 1.4 }, { pose: 'teller', p: 'count2', face: 'you' }, { wait: 2.8 }, { pose: 'teller', p: 'laugh', face: 'you' }, { wait: 2 }, { end: 1 }] }),
  'p3m-snail-race': Object.freeze({ id: 'p3m-snail-race', name: 'Not a race', public: 1, len: 14, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { fx: 'p3m-beetle' }, { wait: 1.2 }, { fx: 'p3m-inch' }, { wait: 9.6 }, { pose: 'teller', p: 'idle', face: 'you' }, { wait: 1.8 }, { end: 1 }] }),
  'p3m-puddles': Object.freeze({ id: 'p3m-puddles', name: 'Puddles', public: 1, len: 13, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { fx: 'p3m-hops' }, { wait: 9.4 }, { pose: 'teller', p: 'shrug', face: 'you' }, { wait: 2 }, { end: 1 }] }),
  'p3m-umbrella': Object.freeze({ id: 'p3m-umbrella', name: 'The umbrella', public: 1, len: 13, stage: { at: 'teller' }, with: Object.freeze(['perpetua', 'bramble']), withR: 7,
    steps: [{ cam: ['teller', 'with'], t: 1.2 }, { fx: 'p3m-shelter' }, { wait: 3.2 }, { pose: 'teller', p: 'brolly', face: 'with' }, { pose: 'with', p: 'idle', face: 'teller' }, { wait: 6.4 }, { pose: 'with', p: 'greet', face: 'teller' }, { wait: 1.8 }, { end: 1 }] }),
  'p3m-snow-mole': Object.freeze({ id: 'p3m-snow-mole', name: 'A snow mole', public: 1, len: 13, stage: { at: 'teller' },
    steps: [{ cam: ['teller'], t: 1.2 }, { pose: 'teller', p: 'angel' }, { fx: 'p3m-flurry' }, { wait: 4 }, { fx: 'p3m-shape' }, { wait: 2.6 }, { pose: 'teller', p: 'point' }, { wait: 2.6 }, { pose: 'teller', p: 'cheer', face: 'you' }, { wait: 1.4 }, { end: 1 }] }),
});
const P3_SCENES = Object.freeze(Object.assign({
  'p3-keepsake': Object.freeze({ id: 'p3-keepsake', name: 'A keepsake', private: 1, stage: { at: 'teller' },
    steps: [
      { cam: ['teller', 'you'], t: 1.0 },
      { fx: 'p3hold' },
      { pose: 'teller', p: 'give', face: 'you' },
      { wait: 0.7 },
      { say: 0 },
      { fx: 'p3given' },
      { pose: 'teller', p: 'cheer', face: 'you' },
      { wait: 1.0 },
      { end: 1 },
    ] }),
  'p3-birthday': Object.freeze({ id: 'p3-birthday', name: 'A birthday', public: 1, stage: { at: 'given' }, crowd: { any: 4, r: 24 },
    marks: { ring: { ring: { r: 2.1, dy: 1.5, n: 4 } } },
    lines: Object.freeze(['Happy birthday to you, happy birthday to you...', 'Make a wish! Not out loud. That’s the rule.']),
    steps: [
      { cam: ['stage', 'you'], t: 1.2 },
      { gather: 'crowd', max: 14 },   // (guests on their way from the dusk's party places get there)
      { fx: 'p3cake' },
      { cam: ['stage', 'teller', 'crowd'], t: 1.6 },
      { pose: 'crowd', p: 'sing', face: 'stage' },
      { pose: 'teller', p: 'greet', face: 'you' },
      { fx: 'p3song' },
      { say: 0, who: 'teller' },
      { pose: 'teller', p: 'cheer', face: 'you' },
      { pose: 'crowd', p: 'clap', face: 'stage' },
      { say: 1, who: 'teller' },
      { fx: 'p3slice' },
      { wait: 1.2 },
      { end: 1 },
    ] }),
  'p3-your-birthday': Object.freeze({ id: 'p3-your-birthday', name: 'Your birthday', public: 1, stage: { at: 'given' }, crowd: { any: 4, r: 32 },
    marks: { ring: { ring: { r: 2.3, dy: 1.7, n: 4 } } },
    lines: Object.freeze(['Happy birthday! We all came. Well, most of us. Perpetua is on her way.', 'Cake! Make a wish. Don’t tell us. We’ll know anyway, by your face.']),
    steps: [
      { cam: ['stage', 'you'], t: 1.2 },
      { gather: 'crowd', max: 14 },
      { fx: 'p3cake' },
      { cam: ['stage', 'teller', 'crowd', 'you'], t: 1.6 },
      { pose: 'teller', p: 'cheer', face: 'you' },
      { pose: 'crowd', p: 'sing', face: 'you' },
      { fx: 'p3song' },
      { say: 0, who: 'teller' },
      { pose: 'crowd', p: 'clap', face: 'you' },
      { say: 1, who: 'teller' },
      { fx: 'p3slice' },
      { wait: 1.0 },
      { end: 1 },
    ] }),
  'p3-wassail': Object.freeze({ id: 'p3-wassail', name: 'Wassail', public: 1, stage: { at: 'given' }, opener: Object.freeze(['quince', 'thistle', 'pip', 'tam', 'bramble']), crowd: { any: 5, r: 26, not: ['hollin'] },
    marks: { lead: { of: 'stage', u: 0, dy: 1.5 }, ring: { ring: { r: 2.5, dy: 1.7, n: 5 } } },
    lines: Object.freeze(['Old tree, old tree, we sing to you: the winter’s long, but you’ll come through.', 'Bear us apples, bear us shade, bear the swing the children made. Wassail!']),
    steps: [
      { cam: ['stage', 'you'], t: 1.2 },
      { walk: 'opener', to: 'lead', gait: 'w' },
      { gather: 'crowd', max: 10 },
      { cam: ['stage', 'opener', 'crowd'], t: 1.6 },
      { pose: 'opener', p: 'conduct', face: 'stage' },
      { pose: 'crowd', p: 'sing', face: 'stage' },
      { fx: 'p3song' },
      { say: 0, who: 'opener' },
      { fx: 'p3sparkle' },
      { say: 1, who: 'opener' },
      { pose: 'crowd', p: 'cheer', face: 'stage' },
      { pose: 'opener', p: 'cheer', face: 'you' },
      { wait: 1.6 },
      { end: 1 },
    ] }),
}, P3_MOMENT_SCENES));
