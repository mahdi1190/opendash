/* Achievements pack b6-town: evenings out in the town (the venues, 94-garden-x-venue-*.js, and the games tables, 94-garden-zz-tables-*.js). Data only, no DOM.
   The facts come from gardenVenueFacts() (94-garden-x-venue-2core.js) by way of gardenAchFacts() (92-game-6ach.js):
     garden.venuePlays  garden.venueWins  garden.venueKinds   rounds finished, rounds won, different venue games won
     garden.win.<game>  rounds of one game won (a game you play together counts as won from two stars)     garden.tableWins  garden.tableKinds   the same for the games tables
   Counts only: how good you are at any of it stays on the venue's own board. 20 achievements. */
registerAchievementPack({ id: "b6-town", label: "Evenings out in the town", defs: [
  { id: "gd-town-first", cat: "garden", name: "An evening out", desc: "Finish a game at any venue in the town.", when: {n:'garden.venuePlays',gte:1}, rarity: "common", series: "venues", tier: "bronze", needs: ["garden"] },
  { id: "gd-town-50", cat: "garden", name: "The usual, please", desc: "Finish 50 games at the town's venues.", when: {n:'garden.venuePlays',gte:50}, rarity: "uncommon", series: "venues", tier: "silver", needs: ["garden"] },
  { id: "gd-town-300", cat: "garden", name: "They keep your chair", desc: "Finish 300 games at the town's venues.", when: {n:'garden.venuePlays',gte:300}, rarity: "epic", series: "venues", tier: "gold", needs: ["garden"] },
  { id: "gd-town-win-10", cat: "garden", name: "Drinks are on them", desc: "Win 10 games at the town's venues.", when: {n:'garden.venueWins',gte:10}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-town-win-100", cat: "garden", name: "Barred from the raffle", desc: "Win 100 games at the town's venues.", when: {n:'garden.venueWins',gte:100}, rarity: "epic", needs: ["garden"] },
  { id: "gd-town-kinds-6", cat: "garden", name: "Good at parties", desc: "Win 6 different venue games.", when: {n:'garden.venueKinds',gte:6}, rarity: "rare", needs: ["garden"] },
  { id: "gd-town-kinds-15", cat: "garden", name: "Toast of the town", desc: "Win 15 different venue games.", when: {n:'garden.venueKinds',gte:15}, rarity: "legendary", needs: ["garden"] },
  { id: "gd-skate-5", cat: "garden", name: "Thin ice", desc: "Win the lantern run at the rink 5 times.", when: {n:'garden.win.skate',gte:5}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-regatta-1", cat: "garden", name: "Messing about in boats", desc: "Win a race at the regatta.", when: {n:'garden.win.regatta',gte:1}, rarity: "uncommon", series: "regatta", tier: "bronze", needs: ["garden"] },
  { id: "gd-regatta-10", cat: "garden", name: "Admiral of the pond", desc: "Win 10 races at the regatta.", when: {n:'garden.win.regatta',gte:10}, rarity: "rare", series: "regatta", tier: "silver", needs: ["garden"] },
  { id: "gd-stage-5", cat: "garden", name: "They asked for more", desc: "Put on 5 scenes at the theatre that earn two stars or better.", when: {n:'garden.win.stage',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-quiz-5", cat: "garden", name: "It was the almond", desc: "Win quiz night 5 times.", when: {n:'garden.win.quiz',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-auction-5", cat: "garden", name: "Going, going", desc: "Come out best at the auction 5 times.", when: {n:'garden.win.auction',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-haggle-10", cat: "garden", name: "Daylight robbery", desc: "Talk a stallkeeper down to a good price 10 times.", when: {n:'garden.win.haggle',gte:10}, rarity: "rare", needs: ["garden"] },
  { id: "gd-fitting-5", cat: "garden", name: "Dressed for the occasion", desc: "Win Dress for it at the tailor's 5 times.", when: {n:'garden.win.fitting',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-football-10", cat: "garden", name: "The pitch sloped", desc: "Win 10 football matches in the town.", when: {n:'garden.win.football',gte:10}, rarity: "rare", needs: ["garden"] },
  { id: "gd-dance-10", cat: "garden", name: "Two left feet, one right", desc: "Dance 10 dances that earn two stars or better.", when: {n:'garden.win.dance',gte:10}, rarity: "rare", needs: ["garden"] },
  { id: "gd-tables-1", cat: "garden", name: "Pull up a stool", desc: "Win a game at a games table.", when: {n:'garden.tableWins',gte:1}, rarity: "common", series: "tables", tier: "bronze", needs: ["garden"] },
  { id: "gd-tables-50", cat: "garden", name: "Table manners", desc: "Win 50 games at the games tables.", when: {n:'garden.tableWins',gte:50}, rarity: "rare", series: "tables", tier: "silver", needs: ["garden"] },
  { id: "gd-tables-kinds", cat: "garden", name: "The whole cupboard", desc: "Win 10 different games at the games tables.", when: {n:'garden.tableKinds',gte:10}, rarity: "epic", needs: ["garden"] },
] });
