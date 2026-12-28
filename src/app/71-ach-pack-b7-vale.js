/* Achievements pack b7-vale: what one does out in the squares of the vale (94-garden-zz-9play-*.js): evenings, snow, bicycles, errands, shifts, the crowd. Data only, no DOM.
   The facts come from gardenPlayFacts() (94-garden-zz-9play-0core.js) and gardenVenueFacts() by way of gardenAchFacts() (92-game-6ach.js).
   What two do side by side (a battery, a wish, a snowman, a ride for two) counts for both. 16 achievements. */
registerAchievementPack({ id: "b7-vale", label: "Out in the vale", defs: [
  { id: "gd-eve-1", cat: "garden", name: "Stayed for the end", desc: "Do everything there is to do at one of the vale's evenings.", when: {n:'garden.eves',gte:1}, rarity: "common", series: "eves", tier: "bronze", needs: ["garden"] },
  { id: "gd-eve-12", cat: "garden", name: "A whole year of evenings", desc: "Keep all twelve evenings of the vale's calendar.", when: {n:'garden.eveKinds',gte:12}, rarity: "legendary", series: "eves", tier: "gold", needs: ["garden"] },
  { id: "gd-battery-1", cat: "garden", name: "Light it and step back", desc: "Light a firework battery. You or the friend beside you.", when: {n:'garden.batteries',gte:1}, rarity: "common", needs: ["garden"] },
  { id: "gd-wish-12", cat: "garden", name: "The river has them now", desc: "Set 12 wishes on the water, on paper boats.", when: {n:'garden.wishes',gte:12}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-snow-100", cat: "garden", name: "It was not me", desc: "Land 100 snowballs on somebody or something.", when: {n:'garden.snowHits',gte:100}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-fort-10", cat: "garden", name: "The south wall holds", desc: "Win 10 battles at the snow forts.", when: {n:'garden.win.snow',gte:10}, rarity: "rare", needs: ["garden"] },
  { id: "gd-snowman-10", cat: "garden", name: "They do not melt, they leave", desc: "Build 10 snowmen.", when: {n:'garden.snowmen',gte:10}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-bike-10", cat: "garden", name: "Mind the cobbles", desc: "Ride 10 kilometres by bicycle.", when: {n:'garden.bikeKm',gte:10}, rarity: "uncommon", series: "bike", tier: "bronze", needs: ["garden"] },
  { id: "gd-bike-100", cat: "garden", name: "A saddle shaped like you", desc: "Ride 100 kilometres by bicycle.", when: {n:'garden.bikeKm',gte:100}, rarity: "epic", series: "bike", tier: "gold", needs: ["garden"] },
  { id: "gd-bike-two", cat: "garden", name: "Hold on to my coat", desc: "Ride 5 kilometres with a friend on the rack, in front or behind.", when: {n:'garden.bikeTwoKm',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-courier-10", cat: "garden", name: "Second floor, knock loudly", desc: "Finish 10 courier rounds.", when: {n:'garden.courierRounds',gte:10}, rarity: "uncommon", needs: ["garden"] },
  { id: "gd-courier-eggs", cat: "garden", name: "Not one egg", desc: "Finish 5 courier rounds with every egg whole.", when: {n:'garden.eggsWhole',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-shift-5", cat: "garden", name: "References on request", desc: "Work all five kinds of shift at least once.", when: {n:'garden.shiftKinds',gte:5}, rarity: "rare", needs: ["garden"] },
  { id: "gd-shift-25", cat: "garden", name: "They ask if you are free tomorrow", desc: "Finish 25 shifts well enough to be thanked for them.", when: {n:'garden.win.shift',gte:25}, rarity: "epic", needs: ["garden"] },
  { id: "gd-crowd-hid", cat: "garden", name: "Nobody in particular", desc: "Do all your errands in the crowd 10 times without being found.", when: {n:'garden.crowdHid',gte:10}, rarity: "rare", needs: ["garden"] },
  { id: "gd-crowd-found", cat: "garden", name: "It was the walk", desc: "Pick the right person out of the crowd 10 times.", when: {n:'garden.crowdFound',gte:10}, rarity: "rare", needs: ["garden"] },
] });
