/* ============================================================
   THE PRIZES, one row each (the rules: 94-garden-win-0rules.js; giving and showing: -1core.js). A new prize is a row here and the thing itself:
     decor:  a row in GARDEN_DECOR with unlock: { won: '<prize>' }, its model in src/vale3d/65r-win-prizes.js. To ride it or set it off: a line in WIN_PLAY (94-garden-zz-win-3play.js)
     look:   a row in GARDEN_HELD with won: '<prize>', its shape in V.LOOK3 (65r-win-prizes.js)
     hat:    an option of the wardrobe with { won: '<prize>' }, its shape in WD.HATS (41-wardrobe.js, or 65r)
     emote:  a row in GART_EMOTES with how: { won: '<prize>' }, its pose and a small figure for the card in 65r
   hint: one line for somebody who has not won it yet. It says where, never more.
   ============================================================ */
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
  { id: 'golden-duck', name: 'The golden duck', item: 'decor:won-duck', tier: 'rare', hint: 'Turns up after a game, any game, when it feels like it.' },
);
