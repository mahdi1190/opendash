/* ============================================================
   FOLK TO PLAY WITH: the lane's moments (PURE), played by folk3's scene director (94-garden-wonder-folk3-8scene.js reads P3_SCENES after
   VALE_SCENES: hook H8). Each is data in the director's own steps (cam, walk, gather, pose, fx, say, wait, end). Stages are where the
   villager stands (`teller`) or a place the caller gives (`given`: a door, your oldest tree), never a named place (rule 17).
     p3-keepsake      a villager at your door holds out a keepsake (private: yours alone)
     p3-birthday      cake and a song at a villager's door at dusk on their birthday (public: friends in your garden see it)
     p3-your-birthday the folk come to your door with a cake on your garden birthday (public)
     p3-wassail       the folk sing to your oldest tree at dusk, Quince leading (public)
   The fx (p3hold, p3given, p3cake, p3song, p3slice, p3sparkle) are 94-garden-wonder-p3folk-0base.js gardenP3SceneFx.
   ============================================================ */
const P3_SCENES = Object.freeze({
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
});
