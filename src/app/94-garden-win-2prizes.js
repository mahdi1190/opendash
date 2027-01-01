/* ============================================================
   THE PRIZES, one row each (the rules: 94-garden-win-0rules.js; giving and showing: -1core.js). A new prize is a row here and the thing itself:
     decor:  a row in GARDEN_DECOR with unlock: { won: '<prize>' }, its model in src/vale3d/65r-win-prizes.js. To ride it or set it off: a line in WIN_PLAY (94-garden-zz-win-3play.js)
     look:   a row in GARDEN_HELD with won: '<prize>', its shape in V.LOOK3 (65r-win-prizes.js)
     hat:    an option of the wardrobe with { won: '<prize>' }, its shape in WD.HATS (41-wardrobe.js, or 65r)
     emote:  a row in GART_EMOTES with how: { won: '<prize>' }, its pose and a small figure for the card in 65r
   hint: one line for somebody who has not won it yet. It says where, never more.
   ============================================================ */
gardenPrizeSet('fair', 'The whole fair'); gardenPrizeSet('home', 'The whole house');
gardenPrizeAdd(
  { id: 'teapot-hat', name: 'Teapot', item: 'hat:teapot', tier: 'both', game: 'cafe', hint: 'Get through a busy hour at the café, the two of you.' },
  { id: 'mirror-hat', name: 'Mirror ball', item: 'hat:mirrorball', tier: 'own', game: 'dance', hint: 'Dance as if somebody had hung you from the ceiling.' },
  { id: 'tube-dance', name: 'The tube', item: 'emote:tube', tier: 'both', game: 'dance', hint: 'A dance you only learn with somebody beside you.' },
  { id: 'last-sparkler', name: 'The last sparkler', item: 'look:hd-sparkler', tier: 'own', game: 'striker', hint: 'Hit it hard enough and something catches light.' },
  { id: 'private-cloud', name: 'A small private cloud', item: 'look:hd-cloud', tier: 'both', game: 'regatta', hint: 'Somebody has to sail, and somebody has to mind the weather.' },
  { id: 'rocking-snail', name: 'Rocking snail', item: 'decor:won-snail', tier: 'both', game: 'steady', hint: 'Slow and steady, with four hands.' },
  { id: 'hand-chair', name: 'The winning hand', item: 'decor:won-hand-chair', tier: 'own', game: 'cards', hint: 'Play your cards well and you may sit down.' },
  { id: 'moon-lamp', name: 'Moon on a hook', item: 'decor:won-moon-lamp', tier: 'own', game: 'shadow-play', hint: 'For whoever is good with a light and a wall.' },
  { id: 'rocket-crate', name: 'Crate of rockets', item: 'decor:won-rockets', tier: 'both', game: 'strike-while', hint: 'Strike while it is hot, and not alone.' },
  { id: 'frog-trio', name: 'Clockwork trio', item: 'decor:won-frogs', tier: 'own', game: 'by-ear', hint: 'Three who can hold a tune are looking for a fourth.' },
  { id: 'coconut-hat', name: 'Half a coconut', item: 'hat:coconut', tier: 'own', game: 'fair-coconut', set: 'fair', hint: 'Knock one down at the fair, and mind your head.' },
  { id: 'toffee-apple', name: 'Toffee apple', item: 'look:hd-toffee', tier: 'own', game: 'fair-rings', set: 'fair', hint: 'Something sweet, for a steady throw at the fair.' },
  { id: 'hooked-duck', name: 'The duck you hooked', item: 'look:hd-duckrod', tier: 'own', game: 'fair-ducks', set: 'fair', hint: 'The fair has a stall where they all look alike. They are not.' },
  { id: 'little-bell', name: 'Strength tester', item: 'decor:won-bell', tier: 'own', game: 'fair-bell', set: 'fair', hint: 'Make the fair’s big bell ring, and a smaller one follows you home.' },
  { id: 'fair-carousel', name: 'Carousel for two', item: 'decor:won-carousel', tier: 'set', set: 'fair', hint: 'When all four stalls have given you something, the fair gives you this.' },
  { id: 'two-birds', name: 'Two on a branch', item: 'decor:won-birds', tier: 'both', game: 'song', hint: 'A song for two voices has two listeners.' },
  { id: 'board-bench', name: 'Bench with a board', item: 'decor:won-board-bench', tier: 'both', game: 'four', hint: 'Play four in a row with somebody, and sit down to think about it.' },
  { id: 'trout-hat', name: 'Trout', item: 'hat:trout', tier: 'both', game: 'fish-two', hint: 'Land a big one between you. Then decide who wears it.' },
  { id: 'hot-popcorn', name: 'Popcorn', item: 'look:hd-popcorn', tier: 'both', game: 'room-corn', hint: 'One holds the pan, one holds the lid.' },
  { id: 'candle-hat', name: 'Bedtime candle', item: 'hat:candle', tier: 'both', game: 'room-lie', hint: 'For a story told all the way to the end.' },
  { id: 'paper-plane', name: 'Paper aeroplane', item: 'decor:won-plane', tier: 'both', game: 'paper-wings', set: 'home', hint: 'A good fold, a good throw, and somebody to say so.' },
  { id: 'foot-piano', name: 'A piano for feet', item: 'decor:won-piano', tier: 'both', game: 'mouse-piano', set: 'home', hint: 'Small feet learned it first. Go and hear them, the two of you.' },
  { id: 'bubble-pipe', name: 'Bubble pipe', item: 'look:hd-bubbles', tier: 'own', game: 'pipe-dream', set: 'home', hint: 'Get the water where it wants to go.' },
  { id: 'forged-goose', name: 'Portrait of a goose', item: 'look:hd-frame', tier: 'own', game: 'the-forger', set: 'home', hint: 'For a steady brush and no conscience.' },
  { id: 'firefly-jar', name: 'Jar of fireflies', item: 'look:hd-fireflies', tier: 'own', game: 'firefly-letters', set: 'home', hint: 'They can spell. Somebody has to read it.' },
  { id: 'foam-hat', name: 'Bath foam', item: 'hat:foam', tier: 'own', game: 'slippery', set: 'home', hint: 'Hold on to something that does not want to be held.' },
  { id: 'moon-swing', name: 'The moon, to swing in', item: 'decor:won-moon-swing', tier: 'set', set: 'home', hint: 'Six games in six houses each have something for you. Then look up.' },
  { id: 'bulb-hat', name: 'Bright idea', item: 'hat:bulb', tier: 'own', game: 'quiz', hint: 'Know enough answers in one evening and it shows.' },
  { id: 'dice-seats', name: 'A pair of dice', item: 'decor:won-dice', tier: 'both', game: 'dice', hint: 'Throw well in good company, then sit on it.' },
  { id: 'hearth-cat', name: 'Somebody else’s cat', item: 'decor:won-cat', tier: 'both', game: 'room-warm', hint: 'Get a fire going between you and see who turns up.' },
  { id: 'tin-line', name: 'Two tins and a string', item: 'decor:won-tins', tier: 'both', game: 'room-talk', hint: 'One speaks, one listens, and there is a string in it.' },
  { id: 'winged-cap', name: 'Winged cap', item: 'hat:wings', tier: 'both', game: 'folk-race', hint: 'Race the villagers with a friend beside you.' },
  { id: 'harvest-crown', name: 'Harvest crown', item: 'hat:harvest', tier: 'both', game: 'harvest', hint: 'Bring the last of it in together.' },
  { id: 'tame-star', name: 'A star on a string', item: 'look:hd-tamestar', tier: 'rare', hint: 'Now and then one comes down after a game and wants to be held.' },
  { id: 'golden-duck', name: 'The golden duck', item: 'decor:won-duck', tier: 'rare', hint: 'Turns up after a game, any game, when it feels like it.' },
);
