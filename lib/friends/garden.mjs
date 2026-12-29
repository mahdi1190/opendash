// lib/friends/garden.mjs - Gardens with friends (OpenDash 2.18, agent 'garden-social'; docs/dev/GARDEN.md
// section 11, docs/dev/FRIENDS.md section 9).
//
// ONE SOURCE FOR THE RULES: the page's garden catalogue (src/app/94-garden-0catalog.js) and the social rules
// (src/app/94-garden-social-0rules.js) are evaluated here once, the way lib/profile-avatar.mjs evaluates the
// avatar kit, so a friend's garden and a friend's visit are checked against exactly the tables the page draws.
//
// KINDS (defined at load; server/routes/garden-social.mjs imports this module before the friends engine starts):
//   garden       latest   scope garden       the snapshot {v, lv, season, areas, plants: [[id, x, y, stage, variant,
//                                            flags]], decor: [[id, x, y, r, v]], heart, at, hearts?}: ids, cells and
//                                            numbers only. The page publishes it (gardenSnapshot(), debounced); the
//                                            per-friend 'Garden' permission (agent perms, on by default) decides who
//                                            gets it, takes it back when it goes off and gives it again when it comes back
//   garden:ask   handler  scope gardenvisit  {v}: "send me your garden" (a visit found its copy stale): answered with the
//                                            last published snapshot, only when you share your garden with them, at
//                                            most every GSOC_CAPS.askGapMs per friend
//   garden:act   handler  scope gardenvisit  {t: visit|water|gift|react|sign|like, p?, x?, y?, k?, item?, e?, txt?}
//   garden:line  event, local                {t: shared|level|bloom|mylevel|myribbon, n?, p?}: a line in the hangout feed
// Visiting has its own scope ('gardenvisit', not a perms scope: the engine allows it unless you stopped sharing
// with that friend altogether), so turning YOUR garden off for Sam never stops you visiting Sam's.
//
// ON ARRIVAL an act is taken only when: you share your garden with that friend (they can see it at all), it
// fits the tables (gsocActOk: known plant and decoration ids, a cell inside the garden, an allow-listed
// reaction, one line of plain text), the guestbook or gifts are not turned off, and the per-day caps
// (GSOC_CAPS.recv, per friend and in all) allow it. It is then kept in friends/garden.json and written to the
// feed under the MESSAGE id. NOTHING A FRIEND SENDS IS APPLIED TO YOUR GARDEN HERE: the page reads the
// waterings and parcels waiting and applies them itself against your own garden (a plant of that kind at that
// cell, one boost a plant a day, GSOC_BOOST.perDay in all), then says which it applied (applied()). Nothing
// here reaches the state file, Claude, the MCP, the actions layer or People.
//
// friends/garden.json (synced between your own devices, end-to-end encrypted only: lib/sync/manifest.mjs
// 'friends-garden'; every map keyed so two devices merge entry by entry):
//   acts   {msgId: {f, dir, t, d, at, p?, x?, y?, k?, item?, e?, txt?, applied?, hid?}}   what friends did in your
//          garden ('in') and you in theirs ('out'): 60 days; guestbook signatures 365 days (the newest 200)
//   bank   {'YYYY-MM': {'in.like': n, 'out.water': n, ...}}   older acts counted by month (the lifetime tallies)
//   seen   {friendId: {lv, bl: {plantId: day}, at}}            what you have seen of each friend's garden (feed lines)
//   asks   {friendId: ms}                                      when each friend's last ask was answered
//   asked  {friendId: {d, n, at}}                              your own asks to each friend (today's count, the last)
//   prefs  {book, gifts, seenAt}                               the guestbook and gifts on or off; the inbox read up to

import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson, writeJson, withLock, readJsonForChange } from '../fsutil.mjs';
import { defineKind, S, ID_RE, MSG_ID_RE, SAFE_ID_RE } from './core.mjs';
import { readDoc, updateDoc, normEntry } from './store.mjs';
import { gardenIsland } from '../garden-island.mjs';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app');
export const CATALOG_FILE = join(APP, '94-garden-0catalog.js');
export const RULES_FILE = join(APP, '94-garden-social-0rules.js');
export const ISLAND_FILE = join(APP, '94-garden-0island.js');
export const SHORE_FILE = join(APP, '94-garden-0shore.js');
export const LANDS_FILE = join(APP, '94-garden-lands-0table.js');   // the sections and features a snapshot may name
export const FISH_FILE = join(APP, '94-garden-fish-0catalog.js');   // 2.22: the fish and bug tables (gifts of catches, the showcase)
export const DESIGN_FILE = join(APP, '94-garden-design-0rules.js');   // a garden's design: what a snapshot's `dz` may say
export const VARIANTS_FILE = join(APP, '94-garden-fish-0variants.js');   // the variants' ids (a friend's showcase and best specimens)
export const MUSEUM_FILE = join(APP, '94-garden-build2-0museum.js');   // (build2) the museum: what a snapshot's `mu` may say
export const P1_FILE = join(APP, '94-garden-p1pockets-0rules.js');   // (p1pockets) gardenP1Clean and the museum's two new wings: what a snapshot's `p1` and `mu.w` may say (after the museum's rules: it adds the wings)
export const DEPTH_FILE = join(APP, '94-garden-zz-8depth-0rules.js');   // (the depth lane) gardenDepthClean: what a snapshot's `pw` and `dp` may say (without it this server dropped both)
export const P3_FILE = join(APP, '94-garden-p3folk-3wire.js');   // (p3folk) gardenP3Clean: what a snapshot's wd.ft, fl, bd, rm, hr and ro may say
export const GROW_FILE = join(APP, '94-garden-grow-0rules.js');   // (Phase 5, grow something new) gardenGrowClean: what a snapshot's `gw` may say; gardenGrowGiftOk: cuttings by post
const NAMES = ['GARDEN_WORLD', 'gardenSnapSameWorld', 'GARDEN_LAND_FEATURES', 'GARDEN_SIGHT_PLACE_IDS', 'GARDEN_SEASONS', 'GARDEN_AREAS', 'GARDEN_SNAPSHOT_MAX', 'gardenPlant', 'gardenDecor', 'gardenSnapshotClean',
  'GSOC_REACTS', 'GSOC_REACT_IDS', 'GSOC_ACTS', 'GSOC_ACT_IDS', 'GSOC_CAPS', 'GSOC_BOOST', 'GSOC_XP', 'GSOC_TEXT_MAX', 'GSOC_BOOK_KEEP', 'GSOC_BED',
  'gsocText', 'gsocReact', 'gsocGiftOk', 'gsocWaterOk', 'gsocActOk', 'gsocBedPlantOk', 'gsocBedState'];
// eslint-disable-next-line no-new-func
const R = new Function('GardenIslandLayout', `"use strict";\n${readFileSync(CATALOG_FILE, 'utf8')}\n${readFileSync(ISLAND_FILE, 'utf8')}\n${readFileSync(SHORE_FILE, 'utf8')}\n${readFileSync(LANDS_FILE, 'utf8')}\n${readFileSync(FISH_FILE, 'utf8')}\n${readFileSync(RULES_FILE, 'utf8')}\n${readFileSync(DESIGN_FILE, 'utf8')}\n${readFileSync(VARIANTS_FILE, 'utf8')}\n${readFileSync(MUSEUM_FILE, 'utf8')}\n${readFileSync(P1_FILE, 'utf8')}\n${readFileSync(DEPTH_FILE, 'utf8')}\n${readFileSync(P3_FILE, 'utf8')}\n${readFileSync(GROW_FILE, 'utf8')}\nreturn { ${NAMES.join(', ')} };`)(gardenIsland);
export const {
  GARDEN_WORLD, GARDEN_LAND_FEATURES, GARDEN_SIGHT_PLACE_IDS, GARDEN_SEASONS, GARDEN_AREAS, GARDEN_SNAPSHOT_MAX, gardenPlant, gardenDecor, gardenSnapshotClean,
  GSOC_REACTS, GSOC_REACT_IDS, GSOC_ACTS, GSOC_ACT_IDS, GSOC_CAPS, GSOC_BOOST, GSOC_XP, GSOC_TEXT_MAX, GSOC_BOOK_KEEP, GSOC_BED,
  gsocText, gsocReact, gsocGiftOk, gsocWaterOk, gsocActOk, gsocBedPlantOk, gsocBedState,
} = R;

// ─── The kinds (strict: ids, cells and numbers; one capped line of text) ──
const ROW_PLANT = S.tuple([S.id(), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, 4), S.int(0, 7), S.int(0, 15)]);
const ROW_DECOR = S.tuple([S.id(), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, 3), S.int(0, 7)]);
export const GARDEN_MAX_BYTES = 30000;
export const GARDEN_SCHEMA = S.obj({
  v: S.int(1, 9), lv: S.int(1, 999), season: S.oneOf([...GARDEN_SEASONS]), areas: S.list(S.id(), 12),
  plants: S.list(ROW_PLANT, GARDEN_SNAPSHOT_MAX.plants), decor: S.list(ROW_DECOR, GARDEN_SNAPSHOT_MAX.decor),
  fp: S.opt(S.list(S.tuple([S.oneOf(GARDEN_LAND_FEATURES.map(f => f.id)), S.int(0, GARDEN_WORLD.cols - 1), S.int(0, GARDEN_WORLD.rows - 1)]), GARDEN_LAND_FEATURES.length)),
  rp: S.opt(S.list(S.tuple([S.oneOf(GARDEN_SIGHT_PLACE_IDS), S.int(0, GARDEN_WORLD.cols - 1), S.int(0, GARDEN_WORLD.rows - 1)]), GARDEN_SIGHT_PLACE_IDS.length)),
  heart: S.opt(S.int(0, 6)), at: S.ms(), hearts: S.opt(S.int(0, 1e7)),
  // (what this does not list is dropped on the way in: without these two no fish or bug could ever be given, and a friend's showcase never arrived)
  cv: S.opt(S.int(0, 9)),   // 2.22: can they take fish and bugs? (acts() checks it)
  fk: S.opt(S.list(S.tuple([S.id(), S.str(41), S.int(0, 99999)]), 32)),   // the vale's folk: [villager id, home thing id, the day (days since 1970) they moved in]; ids and numbers only. An older app drops it
  gk: S.opt(S.list(S.id(), 12)),   // 2.74.1: the gates' finds the owner holds (gardenSnapshotClean keeps only GARDEN_GATE_ITEMS ids). An older app drops it
  ex: S.opt(S.list(S.id(), 16)),   // 2.74.1: the trail puzzles solved in this garden (sight ids); an older app drops it
  wx: S.opt(S.int(1, 2)),   // 2.28: raining (1) or snowing (2) over their garden now
  ac: S.opt(S.tuple([S.int(0, 8.64e15), S.int(0, 1)])),   // live ambient phase in ms, canonical running bit; older peers omit it
  tz: S.opt(S.int(-840, 840)), sr: S.opt(S.int(0, 1439)), ss: S.opt(S.int(0, 1439)),   // 2.28: their time zone's offset (minutes) and sunrise and sunset (minutes after midnight): a visit has their light
  sh: S.opt(S.obj({ f: S.list(S.tuple([S.id(), S.int(0, 3), S.int(1, 400)]), 40), b: S.list(S.id(), 40), rod: S.int(0, 9), net: S.int(0, 9), fv: S.opt(S.list(S.id(), 40)), bv: S.opt(S.list(S.id(), 40)) })),   // 2.22: the tank and the bug case; gardenShowClean checks the ids and caps the rest. fv, bv: each one's variant, or '-'
  sp: S.opt(S.obj({ f: S.list(S.tuple([S.id(), S.id(), S.int(1, 999), S.int(0, 3), S.int(0, 1e7)]), 12), b: S.list(S.tuple([S.id(), S.id(), S.int(1, 999), S.int(0, 3), S.int(0, 1e7)]), 12), vn: S.int(0, 999), c: S.int(0, 1e7) })),   // their best specimens: [kind, variant or '-', size, quality, serial], how many variants, how many catches. An older app drops the field; gardenSpecClean checks the ids
  jn: S.opt(S.obj({ f: S.list(S.tuple([S.id(), S.int(1, 999)]), 70), b: S.list(S.id(), 70) })),   // the Field Journal: the vale's fish caught (with the best size) and bugs caught; gardenJournalSnapClean checks the ids. An older app drops it
  lh: S.opt(S.str(24)),
  wv: S.opt(S.int(1, 9)),   // which world its cells are in (GARDEN_WORLD.v): a copy from another world is not drawn. An older app drops this
  ls: S.opt(S.list(S.id(), 130)), lf: S.opt(S.list(S.id(), 50)), lc: S.opt(S.list(S.id(), 24)), lz: S.opt(S.list(S.id(), 12)), lr: S.opt(S.int(0, 5)),   // the land: sections (and any whole plot), features built, curios found, stars logged, garden stars. Ids and a number; an older app drops them
  // (build2) the museum: the fish on show with their sizes, the bugs, fossil pieces and curios by id, and which a friend gave (no names, no friend ids)
  mu: S.opt(S.obj({ n: S.int(0, 9999), f: S.list(S.tuple([S.id(), S.int(0, 400)]), 80), b: S.list(S.id(), 80), o: S.list(S.id(), 24), c: S.list(S.id(), 64), g: S.opt(S.list(S.tuple([S.oneOf(['f', 'b', 'o', 'c']), S.id()]), 64)),
    gn: S.opt(S.list(S.tuple([S.id(), S.id(), S.str(22)]), 64)), w: S.opt(S.list(S.tuple([S.id(), S.list(S.id(), 80)]), 4)) })),   // (p1pockets) gn: who gave each exhibit, as the name they show; w: the wings a lane added (shells and stones, polished stones). An older app drops both
  // (p1pockets, 94-garden-p1pockets-0rules.js gardenP1Clean) today's odd thing, the doorstep's look, what stands in the home's displays, the tumblers, what hangs on the chimes, the wind, the work beds' flowers (only the three chosen: nothing about real work), letters to friends by pair. Numbers and ids; an older app drops it
  p1: S.opt(S.obj({ v: S.int(1, 9), od: S.opt(S.tuple([S.int(0, 99999), S.int(0, 255), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(0, 255), S.int(0, 1)])), ds: S.opt(S.tuple([S.int(0, 15), S.int(0, 3)])),
    dc: S.opt(S.list(S.tuple([S.id(), S.oneOf(['f', 'b', 'o', 'c', 's', 't']), S.id(), S.int(0, 999), S.int(0, 3), S.id(), S.int(0, 1e7)]), 48)), tb: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols - 1), S.int(0, GARDEN_WORLD.rows - 1), S.int(0, 2), S.int(0, 6), S.int(0, 99999), S.int(0, 1)]), 4)),
    ch: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols - 1), S.int(0, GARDEN_WORLD.rows - 1), S.str(6)]), 8)), wn: S.opt(S.int(0, 3)), wb: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols - 1), S.int(0, GARDEN_WORLD.rows - 1), S.int(0, 7), S.int(0, 7), S.int(0, 7)]), 2)),
    lt: S.opt(S.list(S.tuple([S.id(), S.int(0, 99999), S.int(0, 31), S.int(0, 999), S.int(0, 999), S.int(0, 999), S.int(0, 999)]), 3)) })),
  ca: S.opt(S.obj({ sd: S.int(0, 9999), ha: S.int(0, 999), sm: S.int(0, 2), aj: S.int(0, 99), fe: S.int(0, 99), rl: S.int(0, 999), th: S.int(0, 99), ch: S.int(0, 9), hf: S.list(S.id(), 24), hb: S.list(S.id(), 12), st: S.list(S.id(), 6), fd: S.list(S.id(), 7), rk: S.list(S.tuple([S.id(), S.int(1, 400)]), 5), rc: S.list(S.tuple([S.id(), S.int(1, 400)]), 3), wb: S.opt(S.tuple([S.int(0, 1e6), S.int(0, 400)])), sg: S.opt(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1)])) })),   // the lake (94-garden-fish-8catch.js): how far its hall has grown, what hangs on the rack, its records. Ids and numbers only; an older app drops the field
  rf: S.opt(S.map(S.list(S.tuple([S.id(), S.int(0, 960), S.int(0, 640)]), 12), 8)),   // what stands in their hidden rooms (94-garden-world-4rooms2.js); an older app drops it
  // their own house (94-garden-house-0rules.js houseWire): the home's id, its look, each room [slot, state, wall, floor, bits] and each piece [uid, decor, slot, x, y, z, turn, look, lit]. Ids and numbers; gardenSnapshotClean checks the ids. An older app drops it
  hs: S.opt(S.obj({ h: S.str(41), k: S.opt(S.id()), l: S.opt(S.id()), r: S.opt(S.list(S.tuple([S.int(0, 7), S.int(0, 3), S.id(), S.id(), S.int(0, 255)]), 8)), f: S.opt(S.list(S.tuple([S.id(), S.id(), S.int(0, 7), S.int(0, 960), S.int(0, 640), S.int(0, 300), S.int(0, 3), S.int(0, 7), S.int(0, 3)]), 72)),
    // the builders' jar [room, coins, timber, stone], the housewarming [room, day, seed], the guest room [room, the friend's shown name], their banner (one letter a square), their best cosy stars, helpers' handprints [initial, colour, room]
    j: S.opt(S.tuple([S.int(0, 7), S.int(0, 99999), S.int(0, 999), S.int(0, 999)])), w: S.opt(S.tuple([S.int(0, 7), S.int(0, 99999), S.int(0, 9999)])), g: S.opt(S.tuple([S.int(0, 7), S.str(22)])), b: S.opt(S.str(48)), s: S.opt(S.int(0, 5)), p: S.opt(S.list(S.tuple([S.str(1), S.int(0, 15), S.int(0, 7)]), 12)) })),
  bk: S.opt(S.list(S.tuple([S.id(), S.int(0, 31), S.int(0, 31), S.int(0, 31), S.int(0, 31), S.int(0, 31), S.int(0, 31), S.int(0, 31)]), 12)),   // how they have painted their buildings, by building id: an older app drops the field
  pf: S.opt(S.tuple([S.int(0, 15), S.oneOf(['w', 'r', 'c'])])),   // (move360) which way the gardener faces (sixteenths of a turn) and how they last walked: an older app drops the field
  pw: S.opt(S.tuple([S.oneOf(['o', 'u', 't']), S.id(), S.int(0, 15)])),   // (the depth lane) where the gardener is: up on a floor, beneath a bridge or a pier, in a tunnel (the thing's id, a floor or chamber): an older app drops it
  dp: S.opt(S.obj({ t: S.opt(S.list(S.tuple([S.id(), S.int(0, 255)]), 16)), l: S.opt(S.list(S.tuple([S.id(), S.int(0, 15), S.int(0, 15)]), 48)), k: S.opt(S.list(S.id(), 32)) })),   // (the depth lane) the tunnels' state friends see: [tunnel id, bits (1 walked, 2 its secret way opened, 8 its hidden alcove opened)], lamps [tunnel id, chamber, colour], k: what they have found under the vale: an older app drops it
  pa: S.opt(S.ms()),   // their pet is away on a little journey until this time: an older app drops the field
  wk: S.opt(S.list(S.id(), 13)),   // 2.38: what they have built for the lake (a longer pier...): an older app drops the field
  wd: S.opt(S.obj({ aw: S.opt(S.int(0, 6)), sk: S.opt(S.list(S.id(), 24)), st: S.opt(S.int(0, 999)), w: S.opt(S.int(0, 1)), f: S.opt(S.int(0, 99)), el: S.opt(S.int(0, 15)), sc: S.opt(S.tuple([S.int(0, 2), S.int(0, 2), S.int(0, 4), S.int(0, 7), S.int(0, 4), S.int(0, 7), S.int(0, 4), S.int(0, 7), S.int(0, 1)])), sa: S.opt(S.tuple([S.int(0, GARDEN_WORLD.cols * 100), S.int(0, GARDEN_WORLD.rows * 100)])), gb: S.opt(S.list(S.tuple([S.id(), S.int(0, 9999), S.int(0, 999)]), 6)),
    // (p3folk) friend treasure's tins and the names on their lids, your garden birthday (only when you said so), the rumour going round, today's tea, the rosettes
    ft: S.opt(S.list(S.tuple([S.id(), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.str(16), S.str(16), S.str(16), S.str(5), S.str(40), S.int(0, 99)]), 2)), fl: S.opt(S.list(S.list(S.str(16), 6), 2)),
    bd: S.opt(S.str(5)), rm: S.opt(S.tuple([S.id(), S.id(), S.int(0, 3), S.id(), S.int(0, 99999), S.int(0, 999)])), hr: S.opt(S.tuple([S.id(), S.int(0, 99999), S.int(0, 9999)])),
    ro: S.opt(S.list(S.tuple([S.id(), S.int(0, GARDEN_WORLD.cols), S.int(0, GARDEN_WORLD.rows), S.id()]), 6)) })),   // sky, keepsakes, listening walk and borrowed-shadow courtyard. Older peers drop optional fields
  nt: S.opt(S.obj({ w: S.opt(S.int(0, 99999)), l: S.opt(S.list(S.tuple([S.int(0, 7), S.int(0, 3), S.int(0, 99999)]), 5)), s: S.opt(S.list(S.tuple([S.id(), S.int(0, 15), S.int(0, 63), S.int(0, 63), S.str(14)]), 12)), g: S.opt(S.tuple([S.int(0, 99999), S.int(0, 3)])), c: S.opt(S.list(S.tuple([S.id(), S.str(22), S.int(0, 7), S.int(0, 99999), S.str(96)]), 12)) })),   // (c: constellations drawn by hand: id, name, colour, day, stars)   // after dark (94-garden-zz-afterdark-1kit.js gardenNightWire): the last rain day, lanterns floated, stars named together, the weathervane's guess. Ids and numbers; an older app drops it
  // the garden's design (94-garden-design-0rules.js, GARDEN_TOGETHER.md section 24): numbers and table ids; the only words are on a sign, one capped line, drawn with textContent. An older app drops the field; gardenDesignClean checks the rest
  dz: S.opt(S.obj({ p: S.list(S.list(S.int(-Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) * 10, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) * 10), 121), 40), g: S.list(S.list(S.int(0, GARDEN_WORLD.cols * GARDEN_WORLD.rows), 1801), 12), m: S.list(S.tuple([S.id(), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(-6, 6), S.int(-6, 6)]), 130), c: S.list(S.tuple([S.int(0, 15), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, 31), S.int(0, 31), S.int(0, 15), S.str(24)]), 24) })),
  dr: S.opt(S.list(S.tuple([S.id(), S.str(70), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10)]), 40)),   // (build phase 1) where carried things were set down: [[key, 'thing:<key>', x tenths, y tenths]]; gardenSnapshotClean keeps one row per thing. An older app drops it
  ti: S.opt(S.obj({ sd: S.int(0, 9999), r: S.opt(S.int(0, 3)), s: S.opt(S.int(0, 99999)), c: S.opt(S.list(S.tuple([S.id(), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(0, 1048575), S.int(0, 99999999)]), 6)), b: S.opt(S.list(S.tuple([S.id(), S.int(0, 99999), S.int(0, 99), S.int(0, 99), S.int(0, 99), S.int(0, 99)]), 3)), sp: S.opt(S.tuple([S.int(0, 9999), S.list(S.id(), 9)])), sk: S.opt(S.tuple([S.int(0, 9999), S.int(0, 999)])), lf: S.opt(S.list(S.tuple([S.id(), S.int(0, 99999)]), 3)) })),   // the strand (94-garden-tide-0rules.js): its number, how rich its next low water, the last storm's day, its sandcastles; the shore's games (b bottles thrown: [pair, day, three lines, a tucked find], sp this week's spotter stamps, sk the month's best league throw, lf lost things given back in a friend's vale: [pair, day]); gardenSnapshotClean checks the rest. An older app drops it
  // (Phase 5, grow something new: 94-garden-grow-0rules.js gardenGrowClean keeps the same bounds) v: this garden understands grow acts; h bred colours [x, y, hue]; hv hives [x, y, the honey it makes, jars in all];
  // md wildflower patches [id, x tenths, y tenths, radius tenths, kinds, stage, mown cells]; gh homes with a guest [x, y, guest, stage]; sb what they left in their swap box [plant, note, mystery];
  // sh shelves [x, y, jars]; ck casks [x, y, stage]; pc picnics laid out [x, y, dishes]; tr named trees [x, y, the name they chose]. Ids and numbers and one short name; an older app drops it
  gw: S.opt(S.obj({ v: S.int(1, 9), h: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.id()]), 60)),
    hv: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.id(), S.int(0, 9999)]), 8)),
    md: S.opt(S.list(S.tuple([S.id(), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(4, 30), S.list(S.id(), 3), S.int(0, 3), S.int(0, 65535)]), 24)),
    gh: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.id(), S.int(0, 7)]), 16)),
    sb: S.opt(S.list(S.tuple([S.id(), S.id(), S.int(0, 1)]), 6)),
    sh: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.list(S.id(), 12)]), 6)),
    ck: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, 5)]), 4)),
    pc: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.list(S.id(), 4)]), 4)),
    tr: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.str(24)]), 3)),
    fm: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.str(40)]), 160)),
    fs: S.opt(S.list(S.tuple([S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1), S.list(S.tuple([S.str(40), S.int(1, 99)]), 6), S.int(0, 2)]), 4)) })),   // (4.0) fs what lies on a farm stall [x, y, [[item, how many]], price]; fm hoed soil [x, y, one letter a cell]: 94-garden-grow-f1soil.js gardenSoilWire
  tk: S.opt(S.list(S.id(), 24)),   // 2.23: ids of the tricks their pet knows (an older app drops the field; an id this one does not know is skipped)
  // the winter drop (94-garden-zz-8winter-6wire.js gardenWinterWire, the same bounds as gardenWinterClean): a real snow spell, skates, blade lines on the ice, snow-folk, snow walls, jumps, the sledge, best times, the week's fire, first foot. Numbers and table ids; an older app drops it
  wi: S.opt(S.obj({ sn: S.opt(S.tuple([S.int(0, 99999), S.int(0, 99999), S.int(1, 1)])), k: S.opt(S.int(1, 1)), sk: S.opt(S.list(S.list(S.int(-9999, 9999), 160), 12)),
    sf: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(0, 3), S.int(2, 3), S.int(0, 4), S.int(0, 99), S.int(0, 99), S.int(0, 99), S.int(0, 4), S.int(0, 1)]), 8)),
    fw: S.opt(S.list(S.int(0, GARDEN_WORLD.cols * GARDEN_WORLD.rows - 1), 48)), sj: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(0, 7)]), 4)),
    sl: S.opt(S.tuple([S.int(0, 7), S.int(0, 1)])), sb: S.opt(S.list(S.tuple([S.id(), S.int(0, 9999)]), 6)), bf: S.opt(S.tuple([S.int(0, 99999), S.int(0, 12)])), ff: S.opt(S.tuple([S.int(2026, 2100), S.int(1, 1)])) })),
  sea: S.opt(S.obj({ b: S.opt(S.list(S.int(0, 15), 5)), n: S.opt(S.str(18)), m: S.opt(S.list(S.tuple([S.id(), S.int(0, 255)]), 8)), h: S.opt(S.int(0, 1)), r: S.opt(S.tuple([S.int(0, 99999), S.int(0, 36000), S.list(S.int(0, 960), 32)])), rb: S.opt(S.int(0, 99)), l: S.opt(S.int(0, 999)), w: S.opt(S.int(0, 7)), sh: S.opt(S.int(0, 1)) })),   // (Phase 4) the little boat, isles, the hide, the regatta, lambs, the Mist Holm, the ship's crates (gardenSeaSnapClean); an older app drops it
  // (p7fair) the travelling fair (94-garden-zz-8fair-*.js; gardenSnapshotClean's gardenFairClean checks the rest): the host's hemisphere and plan, the last visit, this
  // year's bests; and the later steps' fields (Show entries, Year Wheel stamps, the derby, firsts of the year, the ice-out guess, a conker), all optional. An older app drops it
  fa: S.opt(S.obj({ s: S.opt(S.int(0, 1)), p: S.opt(S.list(S.tuple([S.int(0, 31), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10)]), 16)), v: S.opt(S.int(0, 9999)),
    r: S.opt(S.list(S.int(0, 999), 4)), sh: S.opt(S.list(S.tuple([S.id(), S.id(), S.int(0, 99999)]), 8)), yw: S.opt(S.int(0, 16777215)),
    dy: S.opt(S.tuple([S.int(0, 99999), S.int(0, 999), S.int(0, 999), S.int(0, 99), S.id()])), fi: S.opt(S.list(S.tuple([S.id(), S.int(0, 99999)]), 12)),
    ig: S.opt(S.int(0, 99999)), cn: S.opt(S.tuple([S.int(0, 999), S.int(0, 99)])) })),
  tg: S.opt(S.obj({ k: S.opt(S.id()), pj: S.opt(S.list(S.tuple([S.id(), S.id(), S.int(0, 9999), S.int(0, 9999), S.int(0, 9999), S.int(0, 1000)]), 3)), gn: S.opt(S.id()), gs: S.opt(S.list(S.int(0, 9999), 4)), gb: S.opt(S.int(0, 99)), pv: S.opt(S.tuple([S.int(0, 2), S.int(0, 99999), S.int(0, 99999)])), bt: S.opt(S.list(S.tuple([S.id(), S.int(0, 99), S.int(0, 99999)]), 3)), bw: S.opt(S.int(0, 9)), ev: S.opt(S.int(0, 1)) })),   // docs/dev/GARDEN_TOGETHER.md section 24: what you share (ids and numbers; an older app drops the field)
});
export const ACT_SCHEMA = S.obj({
  wv: S.opt(S.int(1, 9)), lh: S.opt(S.str(24)),
  t: S.oneOf([...GSOC_ACT_IDS]),
  p: S.opt(S.id()), x: S.opt(S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1)), y: S.opt(S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1)),
  k: S.opt(S.oneOf(['seed', 'decor', 'fish', 'bug', 'cut', 'jar'])), item: S.opt(S.id()),   // 2.22: a caught fish ('carp-2') or bug; (Phase 5) a cutting ('tulip-blush') or a jar, as gardenGrowGiftOk allows
  e: S.opt(S.oneOf([...GSOC_REACT_IDS])),
  txt: S.opt(S.str(GSOC_TEXT_MAX)),
});
const LINE_TYPES = ['shared', 'level', 'bloom', 'mylevel', 'myribbon'];
defineKind('garden', GARDEN_SCHEMA, { store: 'latest', scope: 'garden', passive: true, max: GARDEN_MAX_BYTES });
defineKind('garden:ask', S.obj({ v: S.int(1, 9) }), { store: 'handler', scope: 'gardenvisit', passive: true, max: 64 });
defineKind('garden:act', ACT_SCHEMA, { store: 'handler', scope: 'gardenvisit', xp: 2, max: 1024 });
defineKind('garden:line', S.obj({ t: S.oneOf(LINE_TYPES), n: S.opt(S.int(0, 1e6)), p: S.opt(S.id()) }), { store: 'event', passive: true, local: true, max: 256 });
export const GARDEN_KINDS = Object.freeze(['garden', 'garden:ask', 'garden:act', 'garden:line']);
const RARE = new Set(['rare', 'epic', 'legendary']);

// ─── The file ───────────────────────────────────────────────────────────────
const DAY = 86400000;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const fid = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : '');
const sid = (v) => (typeof v === 'string' && SAFE_ID_RE.test(v) && !FORBIDDEN.has(v) ? v : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
function mapOf(m, max, fn) {
  const out = {};
  if (!isObj(m)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(m)) {
    if (n >= max) break;
    if (FORBIDDEN.has(k)) continue;
    const c = fn(k, v);
    if (c !== undefined && c !== null) { out[k] = c; n++; }
  }
  return out;
}
/** The newest `max` entries of a map (by their time). */
function newest(m, max) {
  const keys = Object.keys(m);
  if (keys.length <= max) return m;
  const out = {};
  for (const k of keys.sort((a, b) => (m[b].at || 0) - (m[a].at || 0)).slice(0, max)) out[k] = m[k];
  return out;
}
/** One act, checked like anything else (another device wrote it, or a friend's message filled it). */
function normAct(k, x) {
  if (!MSG_ID_RE.test(k) || !isObj(x) || !fid(x.f) || !GSOC_ACT_IDS.includes(x.t) || !DAY_RE.test(x.d || '')) return null;
  const out = { f: x.f, dir: x.dir === 'in' ? 'in' : 'out', t: x.t, d: x.d, at: num(x.at) };
  if (Number.isInteger(x.wv) && x.wv >= 1 && x.wv <= 9) out.wv = x.wv;
  if (typeof x.lh === 'string' && /^[0-9a-f]{24}$/.test(x.lh)) out.lh = x.lh;
  // (cells: the whole world, as the page's gsocActOk reads them; it was 64 x 64 once)
  if (x.t === 'water') { if (!gardenPlant(x.p)) return null; out.p = x.p; const ax = int(x.x, 0, GARDEN_WORLD.cols - 1), ay = int(x.y, 0, GARDEN_WORLD.rows - 1); if (ax === null || ay === null) return null; out.x = ax; out.y = ay; }
  if (x.t === 'gift') { if (!gsocGiftOk(x.k, x.item)) return null; out.k = x.k; out.item = x.item; const hx = int(x.x, 0, GARDEN_WORLD.cols - 1), hy = int(x.y, 0, GARDEN_WORLD.rows - 1); if (hx !== null && hy !== null) { out.x = hx; out.y = hy; } }   // (x, y: hidden where the giver stood, docs/dev/HUNDRED_WORLD.md)
  if (x.t === 'react') { if (!gsocReact(x.e)) return null; out.e = x.e; }
  if (x.t === 'sign') { const t = gsocText(x.txt); if (!t) return null; out.txt = t; }
  if (x.t === 'invite') { if (typeof x.p !== 'string' || !/^[a-z][a-z0-9-]{2,31}$/.test(x.p)) return null; out.p = x.p; }   // (p7fair) a card for a day of the year: its event id only
  if (num(x.applied)) out.applied = num(x.applied);
  if (num(x.hid)) out.hid = num(x.hid);
  return out;
}
export function normGarden(v) {
  const o = isObj(v) ? v : {};
  const p = isObj(o.prefs) ? o.prefs : {};
  return {
    v: 1,
    acts: newest(mapOf(o.acts, 20000, normAct), 6000),
    bank: mapOf(o.bank, 600, (k, x) => (MONTH_RE.test(k) && isObj(x) ? mapOf(x, 40, (kk, n) => (/^(in|out)\.[a-z]{2,8}$/.test(kk) && num(n) ? num(n) : null)) : null)),
    seen: mapOf(o.seen, 1000, (k, x) => {
      if (!fid(k) || !isObj(x)) return null;
      return { lv: int(x.lv, 0, 999) || 0, bl: mapOf(x.bl, 300, (pk, d) => (gardenPlant(pk) && DAY_RE.test(d || '') ? d : null)), at: num(x.at) };
    }),
    asks: mapOf(o.asks, 1000, (k, x) => (fid(k) && num(x) ? num(x) : null)),
    asked: mapOf(o.asked, 1000, (k, x) => (fid(k) && isObj(x) && DAY_RE.test(x.d || '') ? { d: x.d, n: Math.min(999, num(x.n)), at: num(x.at) } : null)),
    prefs: { book: p.book !== false, gifts: p.gifts !== false, seenAt: num(p.seenAt) },
  };
}
/** Old acts fold into the monthly bank (signatures stay a year, the newest GSOC_BOOK_KEEP of them). */
function prune(doc, today) {
  const cut60 = isoAdd(today, -60), cut365 = isoAdd(today, -365);
  const signs = Object.entries(doc.acts).filter(([, a]) => a.t === 'sign' && a.dir === 'in').sort((a, b) => b[1].at - a[1].at);
  const keepSigns = new Set(signs.slice(0, GSOC_BOOK_KEEP).filter(([, a]) => a.d >= cut365).map(([k]) => k));
  for (const [k, a] of Object.entries(doc.acts)) {
    const keep = a.t === 'sign' && a.dir === 'in' ? keepSigns.has(k) : a.d >= cut60;
    if (keep) continue;
    const m = a.d.slice(0, 7), b = doc.bank[m] || (doc.bank[m] = {}), key = a.dir + '.' + a.t;
    b[key] = (b[key] || 0) + 1;
    delete doc.acts[k];
  }
  return doc;
}
function isoAdd(iso, n) { return new Date(Date.parse(iso + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10); }

// ─── The service ─────────────────────────────────────────────────────────────
const fail = (code, message, status = 400) => Object.assign(new Error(message), { status, code });

/**
 * createGardenSocial({dataDir, friends: () => engine | null, emit(data) ('garden' for open tabs),
 *   emitFriends(data) ('friends': the feed changed), zone() -> IANA zone | null,
 *   policy(friend, scope) -> bool | Promise<bool> (agent perms: do I share `scope` with this friend), log, now})
 */
export function createGardenSocial({ dataDir, friends, emit = () => {}, emitFriends = () => {}, zone = () => null, policy = null, log = () => {}, now = Date.now }) {
  const file = join(resolve(dataDir), 'friends', 'garden.json');
  const stats = { capped: 0, bad: 0, off: 0 };
  const fmts = new Map();
  function dayOf(ts) {
    const z = zone() || '';
    let f = fmts.get(z);
    if (!f) {
      try { f = new Intl.DateTimeFormat('en-CA', { timeZone: z || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }); }
      catch { f = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }); }
      fmts.set(z, f);
    }
    return f.format(new Date(Number(ts)));
  }
  const today = () => dayOf(now());
  const engine = () => { const e = typeof friends === 'function' ? friends() : null; return e && typeof e.send === 'function' ? e : null; };
  const tell = (data) => { try { emit(data); } catch { /* no open tabs */ } };

  async function read() { return normGarden(await readJson(file, { fallback: null }).catch(() => null)); }
  /** Read-modify-write under the file's lock: fn(doc) -> the doc, or undefined for no change. Never nests.
   *  A file that cannot be read now (or is damaged) is never taken for an empty one: nothing is written. */
  async function update(fn) {
    return withLock(file, async () => {
      const cur = normGarden(await readJsonForChange(file, { label: 'Gardens with friends' }));
      const next = await fn(cur);
      if (next === undefined) return cur;
      const clean = normGarden(prune(next, today()));
      await writeJson(file, clean);
      return clean;
    });
  }
  async function feedAdd(entry) {
    const e = normEntry(entry.id, entry);
    if (!e) return null;
    let added = false;
    await updateDoc(dataDir, 'feed', (d) => { if (d.msgs[e.id]) return undefined; d.msgs[e.id] = e; added = true; return d; });
    if (added) { try { emitFriends({ type: 'changed' }); } catch { /* no open tabs */ } }
    return e;
  }
  async function feedLine(friendId, body) {
    const fr = engine();
    if (!fr || typeof fr.feedPost !== 'function') return null;
    try { const r = await fr.feedPost({ kind: 'garden:line', body, friend: friendId || undefined }); return r && r.entry ? r.entry : null; }
    catch (e) { log('info', `garden: a feed line was not written (${e && e.code})`); return null; }
  }
  /** How many acts of kind t today, this direction (and friend). */
  function used(doc, t, dir, f = null, day = today()) {
    let n = 0;
    for (const a of Object.values(doc.acts)) if (a.d === day && a.t === t && a.dir === dir && (!f || a.f === f)) n++;
    return n;
  }
  async function myFriend(id) {
    const fr = engine();
    if (!fr) throw fail('NO_FRIENDS', 'Friends are not set up on this computer yet. Open Friends to start.', 409);
    if (!ID_RE.test(id || '')) throw fail('NOT_FOUND', 'That friend is not here any more.');
    const f = await fr.friend(id);
    if (!f || f.status !== 'friend') throw fail('NOT_FOUND', 'That friend is not here any more.');
    return f;
  }
  const nameOf = (f) => String((f && (f.nick || f.name)) || 'them').slice(0, 40);
  /** Do I share my garden with this friend? (agent perms; without it, yes for a confirmed friend) */
  async function sharesWith(friend) {
    if (!friend || friend.status !== 'friend') return false;
    if (typeof policy !== 'function') return true;
    try { return !!(await policy(friend, 'garden')); } catch { return false; }
  }
  /** A friend's garden as they last shared it: {snap (cleaned), at, hearts} | null. */
  async function snapOf(friendId, sharedDoc = null) {
    const d = sharedDoc || await readDoc(dataDir, 'shared');
    const it = d.items[`${friendId}|garden`];
    if (!it || !isObj(it.b)) return null;
    const snap = gardenSnapshotClean(it.b);
    if (!snap) return null;
    return { snap, at: Number(it.b.at) || Number(it.at) || 0, got: Number(it.at) || 0, hearts: Number.isInteger(it.b.hearts) ? it.b.hearts : 0 };
  }

  // ─── Receiving ───────────────────────────────────────────────────────────
  async function onSnapshot(msg, friend) {
    const f = friend && friend.id;
    if (!fid(f)) return;
    if (msg.revoked) {
      await update((doc) => { if (!doc.seen[f]) return undefined; delete doc.seen[f]; return doc; });
      tell({ type: 'snap', from: f, revoked: true });
      return;
    }
    const snap = gardenSnapshotClean(msg.b);
    if (!snap) { stats.bad++; return; }
    const lines = [];
    await update((doc) => {
      const was = doc.seen[f];
      const bl = was ? { ...was.bl } : {};
      const blooming = snap.plants.filter(r => r[3] >= 4 && RARE.has((gardenPlant(r[0]) || {}).rarity)).map(r => r[0]);
      if (!was) lines.push({ t: 'shared', n: snap.lv });
      else {
        if (snap.lv > was.lv && was.lv > 0) lines.push({ t: 'level', n: snap.lv });
        const fresh = [...new Set(blooming)].filter(p => !bl[p]);
        for (const p of fresh.slice(0, 2)) lines.push({ t: 'bloom', p });
      }
      for (const p of blooming) if (!bl[p]) bl[p] = today();
      doc.seen[f] = { lv: snap.lv, bl, at: now() };
      return doc;
    });
    for (const l of lines) await feedLine(f, l);
    tell({ type: 'snap', from: f, lines: lines.length });
  }
  async function onAsk(msg, friend) {
    const f = friend && friend.id;
    if (!fid(f) || msg.revoked) return;
    if (!(await sharesWith(friend))) { stats.off++; return; }
    const me = await readDoc(dataDir, 'me');
    const mine = me && isObj(me.mine) && isObj(me.mine.garden) ? me.mine.garden.b : null;
    const stale = !!mine && !R.gardenSnapSameWorld(mine);   // made before the map changed: of no use to anybody
    let go = false;
    await update((doc) => {
      if ((doc.asks[f] || 0) > now() - (stale ? 60000 : GSOC_CAPS.askGapMs)) return undefined;
      doc.asks[f] = now(); go = true;
      return doc;
    });
    if (!go) return;
    if (stale) { tell({ type: 'stale' }); return; }   // (the page makes a new one and sends it to every friend)
    const fr = engine();
    try {
      if (mine && fr) await fr.send(f, 'garden', mine);
    } catch (e) { log('info', `garden: an ask was not answered (${e && e.code})`); }
  }
  async function onAct(msg, friend) {
    const f = friend && friend.id;
    const b = msg && msg.b;
    if (!fid(f) || !msg || !MSG_ID_RE.test(msg.id || '') || !b || msg.revoked) return;
    if (gsocActOk(b)) { stats.bad++; return; }
    if (!(await sharesWith(friend))) { stats.off++; return; }
    let took = null;
    await update((doc) => {
      if (doc.acts[msg.id]) return undefined;                                   // another device or road had it
      if (b.t === 'sign' && !doc.prefs.book) { stats.off++; return undefined; }
      if (b.t === 'gift' && !doc.prefs.gifts) { stats.off++; return undefined; }
      const [all, per] = GSOC_CAPS.recv[b.t] || [0, 0];
      if (used(doc, b.t, 'in') >= all || used(doc, b.t, 'in', f) >= per) { stats.capped++; return undefined; }
      if (b.t === 'gift' && Object.values(doc.acts).filter(a => a.f === f && a.dir === 'in' && a.t === 'gift' && !a.applied).length >= GSOC_CAPS.unopened) { stats.capped++; return undefined; }
      const a = normAct(msg.id, { f, dir: 'in', t: b.t, d: today(), at: now(), wv: b.wv, lh: b.lh, p: b.p, x: b.x, y: b.y, k: b.k, item: b.item, e: b.e, txt: b.txt });
      if (!a) { stats.bad++; return undefined; }
      doc.acts[msg.id] = a;
      took = a;
      return doc;
    });
    if (!took) return;
    await feedAdd({ id: msg.id, f, dir: 'in', k: 'garden:act', at: now(), lc: now(), b: feedBody(took) });
    tell({ type: 'act', from: f, id: msg.id, t: took.t, ...(took.p ? { p: took.p } : {}), ...(took.e ? { e: took.e } : {}), ...(took.item ? { k: took.k, item: took.item } : {}) });
  }
  const feedBody = (a) => ({ t: a.t, ...(a.p ? { p: a.p } : {}), ...(a.k ? { k: a.k, item: a.item, ...(a.t === 'gift' && a.x != null ? { x: a.x, y: a.y } : {}) } : {}), ...(a.e ? { e: a.e } : {}), ...(a.txt ? { txt: a.txt } : {}) });

  // ─── Sending (the page, through server/routes/garden-social.mjs) ────────
  async function act({ to, t, p, x, y, k, item, e, txt, wv, lh }) {
    if (!GSOC_ACT_IDS.includes(t)) throw fail('BAD', 'That is not something you can do in a garden.');
    const spatial = t === 'water' || t === 'gift' && Number.isInteger(x) && Number.isInteger(y);
    if (spatial && !R.gardenSnapSameWorld({ wv, lh })) throw fail('WORLD_MISMATCH', 'Reload Freeflo before using this island location.', 409);
    const body = { t, ...(spatial ? { wv, lh } : {}) };
    if (t === 'water') Object.assign(body, { p, x, y });
    if (t === 'gift') { Object.assign(body, { k, item }); if (Number.isInteger(x) && Number.isInteger(y)) Object.assign(body, { x, y }); }
    if (t === 'react') body.e = e;
    if (t === 'sign') body.txt = gsocText(txt);
    if (t === 'invite') body.p = p;   // (p7fair: the event's id)
    const why = gsocActOk(body);
    if (why === 'text') throw fail('BAD', 'Write a few words first.');
    if (why === 'gift') throw fail('BAD', 'That can not be given as a gift.');
    if (why) throw fail('BAD', 'That does not fit this garden.');
    const f = await myFriend(to);
    const theirs = await snapOf(f.id);
    if (!theirs) throw fail('NOT_SHARED', `${nameOf(f)} is not sharing their garden with you.`, 409);
    if (spatial && !R.gardenSnapSameWorld(theirs.snap)) throw fail('WORLD_MISMATCH', 'This friend uses another island layout. Update both apps first.', 409);
    // 2.22: a friend on an older OpenDash would drop a fish or a bug quietly, and it would be lost: their snapshot says whether they can take one (cv)
    if (t === 'gift' && (k === 'fish' || k === 'bug') && !(theirs.snap.cv >= 1)) throw fail('OLD', `${nameOf(f)}'s Freeflo is older than yours and cannot take fish or bugs yet. Ask them to update, or give them a seed or a decoration.`, 409);
    if (t === 'water' && !theirs.snap.plants.some(r => r[0] === p && r[1] === x && r[2] === y)) throw fail('GONE', 'That plant has moved or been picked since. Try another one.', 409);
    const doc0 = await read();
    const [all, per] = GSOC_CAPS.send[t];
    if (used(doc0, t, 'out', f.id) >= per) throw fail('CAP', per === 1 ? `You have done that in ${nameOf(f)}'s garden today. Again tomorrow.` : `That's ${per} for ${nameOf(f)}'s garden today. More tomorrow.`);
    if (used(doc0, t, 'out') >= all) throw fail('CAP', `That's all for today (${all} a day). More tomorrow.`);
    const fr = engine();
    const r = await fr.send(f.id, 'garden:act', body);
    if (!r || !r.id) throw fail('NOT_ALLOWED', `${nameOf(f)} isn't taking visits from you right now (check what you share with them in Friends).`, 409);
    const a = normAct(r.id, { f: f.id, dir: 'out', t, d: today(), at: now(), ...body });
    await update((doc) => { if (a) doc.acts[r.id] = a; return doc; });
    if (a) await feedAdd({ id: r.id, f: f.id, to: [f.id], dir: 'out', k: 'garden:act', at: now(), lc: now(), b: feedBody(a) });
    tell({ type: 'sent', to: f.id, t, id: r.id });
    return { id: r.id, sent: r.sent, queued: r.queued, day: today() };
  }
  /** Ask a friend for a fresh copy of their garden (a visit found ours older than 20 minutes). */
  async function ask({ to }) {
    const f = await myFriend(to);
    const theirs = await snapOf(f.id);
    const old = !!theirs && !R.gardenSnapSameWorld(theirs.snap), gap = old ? 60000 : 20 * 60000;   // (of another map: no matter how lately it came)
    if (theirs && !old && now() - theirs.got < gap) return { fresh: true };
    const [all, per] = GSOC_CAPS.send.ask;
    const t = today();
    let go = false;
    await update((doc) => {
      const mine = doc.asked[f.id];
      const n = mine && mine.d === t ? mine.n : 0;
      let total = 0;
      for (const x of Object.values(doc.asked)) if (x.d === t) total += x.n;
      if (n >= per || total >= all || (mine && now() - mine.at < gap)) return undefined;
      doc.asked[f.id] = { d: t, n: n + 1, at: now() };
      go = true;
      return doc;
    });
    if (!go) return { capped: true };
    const r = await engine().send(f.id, 'garden:ask', { v: 1 });
    return { asked: !!(r && r.id) };
  }
  /** The page applied these waterings and parcels to its garden (or found they no longer fit). */
  async function applied({ ids }) {
    const list = (Array.isArray(ids) ? ids : []).filter(x => MSG_ID_RE.test(x || '')).slice(0, 200);
    if (!list.length) return { n: 0 };
    let n = 0;
    await update((doc) => {
      for (const id of list) { const a = doc.acts[id]; if (a && a.dir === 'in' && !a.applied) { a.applied = now(); n++; } }
      return n ? doc : undefined;
    });
    if (n) tell({ type: 'applied', n });
    return { n };
  }
  /** Hide a guestbook line (or bring it back): it stays on your devices, out of sight. */
  async function hide({ id, hidden }) {
    if (!MSG_ID_RE.test(id || '')) throw fail('NOT_FOUND', 'That line is not here any more.');
    let ok = false;
    await update((doc) => {
      const a = doc.acts[id];
      if (!a || a.dir !== 'in' || a.t !== 'sign') return undefined;
      if (hidden) a.hid = now(); else delete a.hid;
      ok = true;
      return doc;
    });
    if (!ok) throw fail('NOT_FOUND', 'That line is not here any more.');
    tell({ type: 'changed' });
    return { id, hidden: !!hidden };
  }
  async function setPrefs(p = {}) {
    const doc = await update((d) => {
      if (typeof p.book === 'boolean') d.prefs.book = p.book;
      if (typeof p.gifts === 'boolean') d.prefs.gifts = p.gifts;
      if (p.seen === true) d.prefs.seenAt = now();
      return d;
    });
    tell({ type: 'changed' });
    return { prefs: doc.prefs };
  }
  /** A friend removed or blocked: what was kept about them goes too. */
  async function forgetFriend(id) {
    if (!fid(id)) return;
    await update((d) => {
      delete d.seen[id]; delete d.asks[id]; delete d.asked[id];
      for (const [k, a] of Object.entries(d.acts)) if (a.f === id) delete d.acts[k];
      return d;
    });
  }
  /** A friend renewed their keys (docs/dev/FRIENDS.md section 15): their visits and what you have seen move with them. */
  async function moveFriend(from, to) {
    if (!fid(from) || !fid(to) || from === to) return;
    await update((d) => {
      const move = (m) => { if (m[from] !== undefined) { if (m[to] === undefined) m[to] = m[from]; delete m[from]; } };
      move(d.seen); move(d.asks); move(d.asked);
      for (const a of Object.values(d.acts)) if (a.f === from) a.f = to;
      return d;
    });
  }

  // ─── The view ─────────────────────────────────────────────────────────────
  function tallies(doc) {
    const t = {};
    const add = (k, n) => { t[k] = (t[k] || 0) + n; };
    for (const m of Object.values(doc.bank)) for (const [k, n] of Object.entries(m)) add(k, n);
    for (const a of Object.values(doc.acts)) add(a.dir + '.' + a.t, 1);
    return t;
  }
  const actView = (id, a) => ({ ...(Number.isInteger(a.wv) ? { wv: a.wv } : {}), ...(typeof a.lh === 'string' ? { lh: a.lh } : {}), id, f: a.f, dir: a.dir, t: a.t, d: a.d, at: a.at, ...(a.p ? { p: a.p, x: a.x, y: a.y } : {}), ...(a.k ? { k: a.k, item: a.item, ...(a.t === 'gift' && a.x != null && R.gardenSnapSameWorld(a) ? { x: a.x, y: a.y } : {}) } : {}), ...(a.e ? { e: a.e } : {}), ...(a.txt ? { txt: a.txt } : {}), ...(a.applied ? { applied: a.applied } : {}), ...(a.hid ? { hid: a.hid } : {}) });
  /** What one friend's garden page needs: their garden, and what you did there today and lately. */
  async function friendView(id) {
    const f = await myFriend(id);
    const doc = await read();
    const theirs = await snapOf(f.id);
    const t = today();
    const usedNow = {};
    for (const k of GSOC_ACT_IDS) usedNow[k] = used(doc, k, 'out', f.id, t);
    const mine = Object.entries(doc.acts).filter(([, a]) => a.f === f.id && a.dir === 'out').sort((a, b) => b[1].at - a[1].at).slice(0, 40).map(([k, a]) => actView(k, a));
    const caps = {};
    for (const k of GSOC_ACT_IDS) caps[k] = { per: GSOC_CAPS.send[k][1], all: GSOC_CAPS.send[k][0], usedAll: used(doc, k, 'out', null, t) };
    return { friend: f.id, today: t, garden: theirs, used: usedNow, caps, mine };
  }
  /** have: {friendId: got} the page already holds (those snapshots are not sent again: `same: true`). */
  async function view({ snaps = true, have = null } = {}) {
    const fr = engine();
    const t = today();
    let list = [];
    if (fr) { try { list = (await fr.list()).filter(x => x && ID_RE.test(x.id || '') && x.status === 'friend'); } catch { list = []; } }
    const me = fr ? await fr.me().catch(() => null) : null;
    const doc = await read();
    const shared = await readDoc(dataDir, 'shared');
    const gardens = {};
    for (const f of list) {
      const g = await snapOf(f.id, shared);
      const visited = Object.values(doc.acts).some(a => a.f === f.id && a.dir === 'out' && a.t === 'visit' && a.d === t);
      const same = !!(have && have[f.id] && have[f.id] === g?.got);
      gardens[f.id] = g ? { ...(snaps && !same ? { snap: g.snap } : {}), ...(same ? { same: true } : {}), lv: g.snap.lv, n: g.snap.plants.length, at: g.at, got: g.got, hearts: g.hearts, visited } : null;
    }
    const acts = Object.entries(doc.acts);
    const inbox = acts.filter(([, a]) => a.dir === 'in' && a.t !== 'sign').sort((a, b) => b[1].at - a[1].at).slice(0, 120).map(([k, a]) => actView(k, a));
    const book = acts.filter(([, a]) => a.dir === 'in' && a.t === 'sign').sort((a, b) => b[1].at - a[1].at).slice(0, GSOC_BOOK_KEEP).map(([k, a]) => actView(k, a));
    const cutPending = now() - GSOC_BOOST.maxAgeDays * DAY;
    const pending = acts.filter(([, a]) => a.dir === 'in' && (a.t === 'water' || a.t === 'gift') && !a.applied && a.at >= cutPending).sort((a, b) => a[1].at - b[1].at).map(([k, a]) => actView(k, a));
    const sentToday = {};
    for (const k of GSOC_ACT_IDS) sentToday[k] = { used: used(doc, k, 'out', null, t), max: GSOC_CAPS.send[k][0] };
    const visitDays = new Set(acts.filter(([, a]) => a.dir === 'out' && a.t === 'visit').map(([, a]) => a.f + '|' + a.d)).size;
    const tally = tallies(doc);
    const unseen = acts.filter(([, a]) => a.dir === 'in' && a.at > doc.prefs.seenAt).length;
    return {
      on: !!(fr && me && me.id), today: t, gardens, inbox, book, pending, sentToday, tally, visitDays,
      prefs: doc.prefs, unseen, stats: { ...stats },
    };
  }

  /** Listen on the friends channel (once the engine exists). */
  let attached = null;
  function attach() {
    const fr = engine();
    if (!fr || attached === fr) return !!fr;
    attached = fr;
    const guard = (fn) => (msg, friend) => fn(msg, friend).catch((e) => log('warn', `garden: a message was not handled (${e && (e.code || 'error')})`));
    fr.on('garden', guard(onSnapshot));
    fr.on('garden:ask', guard(onAsk));
    fr.on('garden:act', guard(onAct));
    if (typeof fr.onRemoved === 'function') fr.onRemoved((friend) => forgetFriend(friend && friend.id).catch(() => {}));
    if (typeof fr.onRekeyed === 'function') fr.onRekeyed((from, to) => moveFriend(from, to).catch(() => {}));
    return true;
  }

  return { attach, view, friendView, act, ask, applied, hide, setPrefs, forgetFriend, moveFriend, read, today, file };
}
