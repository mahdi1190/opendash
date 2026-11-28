/* ============================================================
   POLISH 5: A NEW ROOM'S STARTER SET (polish lane, item 6, 28 Nov 2026). A new parlour, loft or guest room came with one piece and
   otherwise stood nearly empty. The builders now leave a set of four that suits what the room is for (HOUSE_ROOM_START in
   94-garden-house-0rules.js: the parlour a rocking chair by the fire, a tea table in the bay, a standard lamp and a rag rug; the loft
   its oak chest, a brass bed for a nap under the rafters, a candle on the chest and a stool; the guest room its bed, a chair beside it,
   a little mirror and a fern), each spot checked with houseFits, none of them what a housewarming brings.

   A room finished before this, with only its one piece: the builders write (HOUSE_LETTERS 'hl-kit-<slot>', from Bramble, one a day
   like any letter) and the rest of its set is in the envelope, in your things, never set out for you, so nothing you arranged moves.
     houseKitGift(slot)      the rest of a room's set as ledger items (the letter's envelope)
     houseKitMissing(slot)   none of the rest of its set in that room or in your things (the letter asks that the room is built)

   Rule 17: by room kind (its slot's set) and the pieces' own ids. Friends: the pieces are ordinary house pieces (snapshot hs / hf); a
   friend lending a hand gets the same set from the host's table. Speed: a few compares a quarter minute, with the post's own tick.
   ============================================================ */
function houseKitGift(slot) {
  const o = {};
  for (const p of (typeof HOUSE_ROOM_START !== 'undefined' && HOUSE_ROOM_START[slot]) || []) if (p !== HOUSE_ROOM_START[slot][0]) o['decor:' + p.d] = (o['decor:' + p.d] || 0) + 1;
  return Object.freeze(o);
}
function houseKitMissing(slot) {
  const set = ((typeof HOUSE_ROOM_START !== 'undefined' && HOUSE_ROOM_START[slot]) || []).slice(1); if (!set.length) return false;
  const g = _gdG(), ids = new Set(set.map(p => p.d));
  for (const r of Object.values(g.hf || {})) if (r && Number(r.s) === slot && ids.has(r.d)) return false;   // (one of them in that room: it came with the room, or you put one there)
  for (const id of ids) if (typeof gardenHas === 'function' && gardenHas('decor:' + id) > 0) return false;
  return true;
}
