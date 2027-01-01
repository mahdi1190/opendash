// lib/friends/live.mjs - playing together, live, in each other's gardens: the server's part (docs/dev/GARDEN_TOGETHER.md).
//
// THE HOST IS THE TRUTH. A visitor's messages stop here first: confirmed friend (the engine), in a session, the right
// session id, a newer counter, within the rate, a body that fits its schema and the tables, and the level this friend has
// NOW. Only then does the page hear of an intent, and the page checks it again against the garden as it is. What this
// file refuses, the page never sees. Nothing here writes to the garden or the state file: a friend's name or message never
// reaches the state file, Claude, the MCP or the actions layer.
//
// Star: visitor <-> host only, sealed for that pair (engine.send, live kinds). The road is an open direct link, else a channel
// between the two pages (live-rtc.mjs: no port to open), else the relay's pass-through room (lib/relay/space-room.mjs), which stores nothing. Connected only while both pages are in a garden.
//
// friends/garden-live.json (synced end to end, lib/sync/manifest.mjs 'friends-garden-live'):
//   {open, groupLook, queueOn, perms: {friendId: {lv, touch, share}}, posts: {id: {f, why, i, items, at, applied?}},
//    queue: {friendId: [what waits for me: {i, t, p, x, y, r?, at, got}]}, qd: {friendId: {d, n}} (how many today), asks: {friendId: at} (asked me for more), theirs: {friendId: {lv, q, at}} (what they told me I may do there)}. Sync can change it
//   under us (the owner lowered a level on their phone): the file is read again for every intent and knock, and every 3 s while someone is here.
// friends/garden-live-local.json (this computer only): {day, sent, got, by: {friendId: n}, restUntil}: the day's room messages.

import { readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { readJson, writeJson, withLock, readJsonForChange } from '../fsutil.mjs';
import { defineKind, S, ID_RE, SAFE_ID_RE, signText, checkBody, cleanLine, validate } from './core.mjs';
import {gardenWorldTag,gardenWorldSupported} from '../garden-world-fence.mjs';
import { GARDEN_WORLD, GARDEN_SCHEMA, GARDEN_MAX_BYTES, gardenPlant, gardenDecor, gardenSnapshotClean, gsocGiftOk, gsocWaterOk } from './garden.mjs';
import { relayHasRooms } from './relay-client.mjs';
import { openRoomLink } from './live-room.mjs';
import { createRtc } from './live-rtc.mjs';
import { roomIdOf, roomTicketText } from '../relay/space-room.mjs';
import { iidOf, randomId, newSigner, KEY_RE } from '../relay/auth.mjs';
import { PF_PARTS } from '../profile-avatar.mjs';
import { PET_SCHEMA } from '../profile-pets.mjs';

// ─── One table for the page and the server ──────────────────────────────────
const RULES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-live-0rules.js');
// (build phase 1) the one rules file for changing a garden: the page, the host's page and this server run the same file (build-PLAN 2.1)
const BUILD_RULES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-build-0rules.js');
const BUILD_NAMES = ['GARDEN_OPS', 'GB_DROP_MAX', 'gardenOpItem', 'gardenDropKey', 'gardenOpShape', 'gardenOpCheck', 'gardenOpApply', 'gardenOpTouches', 'gardenDropRows', 'gardenDropClean'];
const NAMES = ['GL_V', 'glWorldFields', 'glSameWorld', 'glWorldSupported', 'glProtocolForWorld', 'GL_PEOPLE', 'GL_LEVELS', 'GL_SHARES', 'GL_ACTS', 'GL_ACT_IDS', 'GL_CAPS', 'GL_QUEUE', 'GL_TRADE', 'GL_TRADE_STEPS', 'GL_TRADE_WHY', 'GL_BUDGET', 'GL_EMOTES', 'GL_PHRASE_IDS', 'GL_TOGETHER', 'GL_FX_KINDS', 'glDoingOk', 'GL_DG_MAX_MOVED', 'glPpOk', 'glPhOk', 'GL_PH', 'glFxHostOnly', 'glFxToHost', 'glAtLeast', 'glMayDo', 'glIntentOk', 'glPostOk', 'glFxOk', 'glTradeOk', 'GL_GOALS', 'GL_GOAL', 'glGoalDef', 'glGoalCap', 'glGoalSize', 'glGoalOk'];
// eslint-disable-next-line no-new-func
const B = new Function('GARDEN_WORLD', `"use strict";\n${readFileSync(BUILD_RULES, 'utf8')}\nreturn { ${BUILD_NAMES.join(', ')} };`)(GARDEN_WORLD);
export const { GARDEN_OPS, GB_DROP_MAX, gardenOpShape, gardenOpCheck, gardenOpApply, gardenDropClean } = B;
// (the Understory) the story's own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { usBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-zz-story-0rules.js'), 'utf8')}\nreturn { usBodyBad };`)();
// (land, building and towns of your own) its own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { foBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-found-0rules.js'), 'utf8')}\nreturn { foBodyBad };`)();
// (farm stalls and baskets) its own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { gcoBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-grow-0goods.js'), 'utf8')}\nreturn { gcoBodyBad };`)();
// (told and heard together) its own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { tahBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-zz-together-0rules.js'), 'utf8')}\nreturn { tahBodyBad };`)();
// (the city's books) its own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { cvBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-civic-0rules.js'), 'utf8')}\nreturn { cvBodyBad };`)();
// (Fleetwater 4) the venue games' own rules file, the same one the page runs
// eslint-disable-next-line no-new-func
const { coBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-live-0co.js'), 'utf8')}\nreturn { coBodyBad };`)();
const { vnBodyBad } = new Function(`"use strict";\n${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'app', '94-garden-venue-0rules.js'), 'utf8')}\nreturn { vnBodyBad };`)();
// eslint-disable-next-line no-new-func
const R = new Function('GARDEN_WORLD', 'gardenPlant', 'gardenDecor', 'gsocGiftOk', 'gsocWaterOk', 'gardenOpShape', `"use strict";\n${readFileSync(RULES, 'utf8')}\nreturn { ${NAMES.join(', ')} };`)(GARDEN_WORLD, gardenPlant, gardenDecor, gsocGiftOk, gsocWaterOk, B.gardenOpShape);
export const { GL_V, glWorldFields, glSameWorld, glWorldSupported, glProtocolForWorld, GL_PEOPLE, GL_LEVELS, GL_SHARES, GL_ACTS, GL_ACT_IDS, GL_CAPS, GL_QUEUE, GL_TRADE, GL_TRADE_STEPS, GL_TRADE_WHY, GL_BUDGET, GL_EMOTES, GL_PHRASE_IDS, GL_TOGETHER, GL_FX_KINDS, glDoingOk, GL_DG_MAX_MOVED, glPpOk, glPhOk, GL_PH, glFxHostOnly, glFxToHost, glAtLeast, glMayDo, glIntentOk, glPostOk, glFxOk, glTradeOk, GL_GOALS, GL_GOAL, glGoalDef, glGoalCap, glGoalSize, glGoalOk } = R;

// ─── The kinds ──────────────────────────────────────────────────────────────
const SID = S.id(), Q = S.int(0, 1e9), SQ = S.opt(S.int(1, 1e9)), W = S.int(0, GL_PEOPLE), X = S.num(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows)), LV = S.oneOf([...GL_LEVELS]);
const AVATAR = S.obj(Object.fromEntries(PF_PARTS.map(p => [p.k, S.opt(p.hex ? S.color() : S.id())])));
const ROOM_CELL = S.int(0, GARDEN_WORLD.roomX + 24);   // a line out in a room's water: past the map's edge (glFxOk lets only a line be there)
const CELL = S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1);
const SCOPE = 'gardenvisit';
const SQN = S.int(1, 1e9);
/** Asking again: how many numbers in one word, how long a gap may be a mere overtaking, how often it is asked, when it is given up, how long and how much is kept for it, when the last number is said after the last word. */
const GL_RE = Object.freeze({ list: 60, late: 180, stuck: 800, every: 600, giveUp: 9000, keepMs: 25000, keep: 900, hold: 900, tail: [350, 1200, 3500] });
const HELD_OUT = new Set(['gl:re', 'gl:knock', 'gl:hi', 'gl:no', 'gl:bye', 'gl:ping', 'gl:rtc']);   // (these have a clock of their own)
// (two friends in one garden: the numbers below are an ordinary minute's, and several times that may go. What is over is not said to anybody, and then the two gardens differ. A knock keeps to its own number)
const live = (rate, max, extra = {}) => ({ store: 'live', scope: SCOPE, passive: true, noPage: true, road: true, room: true, rate: extra.knock ? rate : { sec: rate.sec * 4, min: rate.min * 5 }, max: max + 16 /* (its number, sq) */, ttl: 30000, ...extra });
defineKind('gl:knock', S.obj({ v: S.int(1, 99), wv: S.opt(S.int(1, 9)), lh: S.opt(S.str(24)), k: S.opt(S.str(43)) }), live({ sec: 1, min: 12 }, 128, { road: false, knock: true, ttl: 60000 }));
defineKind('gl:hi', S.obj({ v: S.int(1, 99), wv: S.opt(S.int(1, 9)), lh: S.opt(S.str(24)), s: SID, lv: LV, w: W, touch: S.opt(S.bool()), pg: S.opt(S.int(1, 1)), r: S.opt(S.obj({ n: S.str(22), t: S.str(90), e: S.int(0, 9e15) })) }), live({ sec: 2, min: 20 }, 400, { road: false, knock: true, ttl: 60000 }));
defineKind('gl:no', S.obj({ v: S.int(1, 99), why: S.oneOf(['closed', 'ask', 'away', 'full', 'old', 'world', 'road', 'budget']) }), live({ sec: 2, min: 20 }, 64, { road: false, knock: true, ttl: 60000 }));
// what someone carries (2.39): ids from the tackle shop's tables, each side draws them itself and leaves out one it does not know; an older app drops the field
const GEAR = S.obj({ r: S.opt(SID), n: S.opt(SID), b: S.opt(SID), c: S.opt(SID), rl: S.opt(SID), ln: S.opt(SID), hk: S.opt(SID), l: S.opt(S.int(0, 2)), j: S.opt(S.int(0, 9)), bt: S.opt(S.int(0, 1)), st: S.opt(S.int(0, 99)), fd: S.opt(S.int(0, 1)), rk: S.opt(SID), nk: S.opt(SID), hd: S.opt(SID), t: S.opt(SID), bz: S.opt(S.int(0, 1)) });   // (Phase 5, bz: your bees go with you on a visit, 94-garden-grow-2bees-world.js) (the catching overhaul: reel, line, hook: the host decides which fish comes to which line. l a lantern (2: lit), j fireflies in the jar, bt in a boat, st a run of catches, fd well fed: all drawn on the figure)
defineKind('gl:me', S.obj({ s: SID, q: Q, sq: SQ, a: S.opt(AVATAR), g: S.opt(GEAR), pet: S.opt(PET_SCHEMA), x: S.opt(X), y: S.opt(X), h: S.opt(S.int(0, 15)), gt: S.opt(S.oneOf(['w', 'r', 'c'])), pt: S.opt(S.int(1, 1)), cl: S.opt(S.int(1, 1)) }), live({ sec: 2, min: 20 }, 4096));   // cl: only the clothes are new, this page has everything else (without it: a hello, answered with who is here and the whole garden).   // (move360) h: the way they face in sixteenths, gt: walk, run or creep (g is what they carry). pt: their page takes parts of a garden (gl:snap with p); an older app never says it and gets the whole garden, and an older host drops it
defineKind('gl:who', S.obj({ s: SID, q: Q, sq: SQ, w: W, n: S.str(40), a: S.opt(AVATAR), g: S.opt(GEAR), pet: S.opt(PET_SCHEMA), lv: LV, on: S.bool(), x: S.opt(X), y: S.opt(X), h: S.opt(S.int(0, 15)), gt: S.opt(S.oneOf(['w', 'r', 'c'])) }), live({ sec: 20, min: 240 }, 4096));
const FLOOR_AT = /^[A-Za-z0-9-]{1,24}_\d{1,2}_\d_-?\d{1,4}_-?\d{1,4}(_\d{1,3})?$/;   // (fl: which moving floor somebody is on, where on it and how high on it (tenths), 94-garden-ride-4floor.js)
defineKind('gl:go', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), x: X, y: X, r: S.opt(S.list(S.tuple([X, X]), 12)), h: S.opt(S.int(0, 15)), g: S.opt(S.oneOf(['w', 'r', 'c'])), kw: S.opt(S.int(1, 1)), t: S.opt(S.int(0, 99999)), v: S.opt(S.tuple([S.int(-6000, 6000), S.int(-6000, 6000)])), fl: S.opt(S.str(44)) }), live({ sec: 40, min: 2000 }, 320));   // t: when that was, on their own clock (ms, round and round), v: how fast they went (hundredths of a cell a second): 94-garden-live-1track.js   // (fast on a road straight to them, several people's walks at once; by the relay the server spaces them: SLOW_GO_MS)   // (move360) h: the way they face in sixteenths, g: walk, run or creep, kw: by the keys and still going (k is the event's own kind)
defineKind('gl:em', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), c: S.oneOf(['em', 'say', 'do']), e: SID, to: S.opt(W), x: S.opt(X), y: S.opt(X) }), live({ sec: 4, min: 90 }, 160));
// what people see each other do (2.27.9): a pet's clip, a line cast, a net swung, a catch held up. Ids and cells only, sent when it happens (never a stream). An older app has no such kind and drops it.
// Contests (c: 'ct', host to guests only): tt the round's length in seconds, l the board [[slot, points, catches]...]; kd may be 'bug' (the kind of round). The cap is 512 bytes for the board.
// (walking about in a room is 143 of these a minute by itself: at 150 whoever walked and talked was over it, and stood frozen on the other screen)
defineKind('gl:fx', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), c: S.oneOf([...GL_FX_KINDS]), e: SID, i: S.opt(SID), cm: S.opt(S.list(S.int(-6000, 60000), 12)), p: S.opt(SID), u: S.opt(S.int(1, 3)), pc: S.opt(S.tuple([S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(0, 1)])), x: S.opt(ROOM_CELL), y: S.opt(CELL), to: S.opt(W), kd: S.opt(S.oneOf(['keep', 'fish', 'bug', 'gear'])), n: S.opt(S.int(0, 999)), ql: S.opt(S.int(0, 3)), nw: S.opt(S.int(0, 3)), v: S.opt(SID), tt: S.opt(S.int(0, 99999999)), sb: S.opt(S.tuple([SID, S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10), S.int(10, 140), S.int(0, 99)])), mr: S.opt(S.tuple([S.int(0, 999), S.int(0, 4), S.int(0, 6), S.int(0, 1000), S.int(0, 1200), S.int(0, 1), S.int(0, 1), S.int(0, 3), S.int(0, 99), S.int(0, 1)])), lc: S.opt(S.list(S.tuple([S.int(0, GARDEN_WORLD.cols * 100), S.int(0, GARDEN_WORLD.rows * 100)]), 5)), lb: S.opt(S.list(S.tuple([W, S.int(1, 999), S.int(0, GARDEN_WORLD.cols * 100), S.int(0, GARDEN_WORLD.rows * 100), S.int(0, 628), S.int(0, 2), S.int(0, 1), S.int(0, 2), S.int(0, 4)]), GL_PEOPLE)), l: S.opt(S.list(S.tuple([W, S.int(0, GARDEN_WORLD.cols * GARDEN_WORLD.rows - 1), S.int(0, 255)]), GL_PEOPLE)), gs: S.opt(S.str(1100)) }), live({ sec: 12, min: 300 }, 2500));   // (gs: a table game, 94-garden-zz-tables-1core.js; glFxOk keeps it to that family)
// what one person is doing (2.74.1, glDoingOk): the whole state each time it changes, never a stream. A kind of its own, so an older app drops it.
defineKind('gl:dg', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), a: S.opt(SID), u: S.opt(SID), x: S.opt(X), y: S.opt(X), t: S.opt(S.int(0, 6000)), d: S.opt(S.int(-180, 180)), i: S.opt(SID), h: S.opt(SID), p: S.opt(S.int(0, 3)), fx: S.opt(X), fy: S.opt(X), m: S.opt(S.list(S.tuple([SID, S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10)]), GL_DG_MAX_MOVED)), sv: S.opt(S.list(SID, 8)), gk: S.opt(S.list(SID, 12)), gz: S.opt(S.list(S.int(0, 64), 32)) }), live({ sec: 4, min: 120 }, 1200));   // (2.74.1 gk, gz: the host's gates' finds and open gates; an older app drops them)
// where pets really are (2.32): up to four {u: 0 = the sender's companion, 1 to 3 = the host's pack (e: species), x, y: tenths of a cell, gx, gy: where it is walking to, r: running, f: facing left}. Both ways: a guest's goes to the host and on to the others, the pack is the host's alone
defineKind('gl:pp', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), l: S.list(S.obj({ u: S.int(0, 3), e: S.opt(SID), x: S.int(0, GARDEN_WORLD.cols * 10), y: S.int(0, GARDEN_WORLD.rows * 10), gx: S.opt(S.int(0, GARDEN_WORLD.cols * 10)), gy: S.opt(S.int(0, GARDEN_WORLD.rows * 10)), r: S.opt(S.int(0, 1)), f: S.opt(S.int(0, 1)) }), 4) }), live({ sec: 4, min: 120 }, 512));
// loose things (balls, barrels, crates): up to 12 rows as text, checked again by glPhOk. Both ways: whoever touched a thing last speaks for it, the host passes it on and keeps the record
defineKind('gl:ph', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), l: S.list(S.str(120), GL_PH.rows), j: S.opt(S.int(1, 1)) }), live({ sec: GL_PH.sec, min: GL_PH.min }, GL_PH.bytes));
// the creatures about in the host's garden (2.28.0), the whole list each time (a lost message costs nothing): each {u: its number, e: its kind, x, y: tenths of a cell, h: height, f: facing, k: the clip it is in, m?: current medium}. Optional presentation: d sink hundredths, b bank tenths of a degree, p raised perch, v false when hidden, z row hundredths. Host to guests only; a guest draws them and never decides anything
// the vale's folk about in the host's garden (npcs-PLAN 5): the whole list each time, host to guests only: {i: villager id, x, y, tx, ty (tenths of a cell: where they are and where they are walking to), a: what they are doing (a pose word), f: facing left, h: held (talking) by a guest's slot}
defineKind('gl:fk', S.obj({ s: SID, q: Q, sq: SQ, l: S.list(S.obj({ i: SID, x: S.int(0, GARDEN_WORLD.cols * 10), y: S.int(0, GARDEN_WORLD.rows * 10), tx: S.int(0, GARDEN_WORLD.cols * 10), ty: S.int(0, GARDEN_WORLD.rows * 10), a: SID, f: S.int(0, 1), h: S.opt(S.int(0, 9)), w: S.opt(S.int(1, 1)), v: S.opt(S.int(1, 400)), p: S.opt(S.list(S.int(0, Math.max(GARDEN_WORLD.cols, GARDEN_WORLD.rows) * 10), 12)) }), 16) }), live({ sec: 4, min: 400 }, 1400));   // p: the next few points of their path (x, y pairs, tenths of a cell), so a friend's copy walks round what they walk round
defineKind('gl:cr', S.obj({ s: SID, q: Q, sq: SQ, l: S.list(S.obj({ u: S.int(0, 99999), e: SID, x: S.int(0, GARDEN_WORLD.cols * 10), y: S.int(0, GARDEN_WORLD.rows * 10), h: S.int(0, 255), f: S.int(0, 1), k: S.opt(SID), m: S.opt(S.oneOf(['ground', 'air', 'water'])), d: S.opt(S.int(0, 100)), b: S.opt(S.int(-160, 160)), p: S.opt(S.bool()), v: S.opt(S.bool()), z: S.opt(S.int(0, 60000)), a: S.opt(S.list(S.int(-3900000, 3900000), 24)) }), 8) }), live({ sec: 4, min: 200 }, 1600));   // (z as far as the page sends it: at 5000 every list with a creature below row 50 was refused)
// trading (2.29): a kind of its own, so an older app drops it and GL_V stays 2. t the trade's id, e the step (GL_TRADE_STEPS), to a slot, v the version of the terms, n a guest's counter (answered by an), o your offer and p theirs ([[item, n], ...]), c you confirmed, d they did, r they can trade, why. Checked again by glTradeOk
// the fish in the water (2.34), the whole list each time (a lost message costs nothing): each {u: its number, e: its kind, c: its length in cm, x, y: tenths of a cell, tx, ty: where it is going, st: swimming, coming to a line, nibbling, biting, hooked, bolting, to: whose line, n: nibbles so far}. Host to guests only
defineKind('gl:fs', S.obj({ s: SID, q: Q, sq: SQ, l: S.list(S.obj({ u: S.int(0, 999), e: SID, v: S.opt(SID), c: S.int(0, 400), x: S.int(0, (GARDEN_WORLD.roomX + 24) * 10), y: S.int(0, GARDEN_WORLD.rows * 10), tx: S.int(0, (GARDEN_WORLD.roomX + 24) * 10), ty: S.int(0, GARDEN_WORLD.rows * 10), st: S.int(0, 5), to: S.opt(W), n: S.opt(S.int(0, 9)), z: S.opt(S.int(0, 3)) }), 20) }), live({ sec: 5, min: 200 }, 3000));
// staying in step (2.34.1): a fingerprint of the plants and decorations the host has told everyone about, so a guest can tell it missed something. Host to guests only
defineKind('gl:sum', S.obj({ s: SID, q: Q, sq: SQ, h: S.int(0, 4294967295), n: S.int(0, 9999), h2: S.opt(S.int(0, 4294967295)), h3: S.opt(S.int(0, 4294967295)), ac: S.opt(S.tuple([S.int(0, 8.64e15), S.int(0, 1)])) }), live({ sec: 1, min: 12 }, 160));
const TRADE_ROW = S.tuple([S.str(80), S.int(1, 9999)]);   // (coins can be a row: up to GL_TRADE.coins; glTradeRowsOk holds things to GL_TRADE.qty)
defineKind('gl:tr', S.obj({ s: SID, q: Q, sq: SQ, w: S.opt(W), t: SID, e: S.oneOf([...GL_TRADE_STEPS]), to: S.opt(W), v: S.opt(S.int(0, 1e6)), n: S.opt(S.int(0, 1e6)), an: S.opt(S.int(0, 1e6)), o: S.opt(S.list(TRADE_ROW, GL_TRADE.rows)), p: S.opt(S.list(TRADE_ROW, GL_TRADE.rows)), c: S.opt(S.bool()), d: S.opt(S.bool()), r: S.opt(S.bool()), why: S.opt(S.oneOf([...GL_TRADE_WHY])) }), live({ sec: 8, min: 150 }, 1024));
// a shared goal (2.29), the host's page to its guests: the WHOLE state each time (a lost message costs nothing). g its id, c which goal (GL_GOALS), n how far, of how many, st 0 going / 1 done / 2 let go, p [[slot, part]]. glGoalOk checks it against the table; a guest never says one
defineKind('gl:goal', S.obj({ s: SID, q: Q, sq: SQ, g: SID, c: SID, n: S.int(0, 99), of: S.int(1, 99), st: S.int(0, 2), p: S.list(S.tuple([S.int(0, GL_PEOPLE - 1), S.int(1, 99)]), GL_PEOPLE) }), live({ sec: 6, min: 120 }, 400));
const INTENT = { s: SID, q: Q, sq: SQ, i: SID, t: S.oneOf([...GL_ACT_IDS]), p: S.opt(SID), x: S.opt(CELL), y: S.opt(CELL), tx: S.opt(CELL), ty: S.opt(CELL), r: S.opt(S.int(0, 3)), k: S.opt(S.oneOf(['seed', 'decor', 'fish', 'bug', 'fos', 'cur'])), item: S.opt(SID), to: S.opt(W), u: S.opt(SID), fx: S.opt(S.int(0, GARDEN_WORLD.cols * 10)), fy: S.opt(S.int(0, GARDEN_WORLD.rows * 10)) };   // (build phase 1: fx, fy where a carried thing is set down, tenths of a cell)
defineKind('gl:do', S.obj(INTENT), live({ sec: 6, min: 120 }, 320));
// Optional bulk-action presentation: at most 16 [x,y,footprint,gold] cues. The
// scalar anchor remains usable by older peers; this never controls an action.
defineKind('gl:res', S.obj({ s: SID, q: Q, sq: SQ, i: S.opt(SID), w: W, t: SID, ok: S.bool(), why: S.opt(S.str(120)), p: S.opt(SID), x: S.opt(CELL), y: S.opt(CELL), tx: S.opt(CELL), ty: S.opt(CELL), k: S.opt(S.oneOf(['seed', 'decor', 'fish', 'bug', 'fos', 'cur'])), item: S.opt(SID), to: S.opt(W), n: S.opt(S.int(0, 999)), gold: S.opt(S.bool()), cells: S.opt(S.list(S.tuple([CELL, CELL, S.int(1, 4), S.int(0, 1)]), 16)), u: S.opt(SID), by: S.opt(S.str(40)) }), live({ sec: 20, min: 300 }, 512));
const OP = S.obj({ o: S.oneOf(['+p', '-p', '~p', '+d', '-d', '~d']), id: S.opt(SID), x: CELL, y: CELL, s: S.opt(S.int(0, 4)), v: S.opt(S.int(0, 7)), f: S.opt(S.int(0, 15)), r: S.opt(S.int(0, 3)), by: S.opt(S.str(40)) });
defineKind('gl:d', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(OP, 24) }), live({ sec: 20, min: 300 }, 4096));
// (build phase 1) where carried things lie in the host's garden, and who carries what: the WHOLE list each time (a lost message costs nothing), host to guests. l [[key, 'thing:<key>', x tenths, y tenths]], h [[key, slot]]. A kind of its own: an older app drops it
defineKind('gl:dr', S.obj({ s: SID, q: Q, sq: SQ, l: S.list(S.tuple([SID, S.str(70), S.int(0, GARDEN_WORLD.cols * 10), S.int(0, GARDEN_WORLD.rows * 10)]), GB_DROP_MAX), h: S.opt(S.list(S.tuple([SID, W]), GL_PEOPLE)) }), live({ sec: 8, min: 200 }, 4080));
defineKind('gl:snap', S.obj({ s: SID, q: Q, sq: SQ, n: S.int(0, 16), of: S.int(1, 16), d: S.str(3600), i: S.opt(SID) }), live({ sec: 30, min: 200 }, 4096));
defineKind('gl:lv', S.obj({ s: SID, q: Q, sq: SQ, lv: LV, touch: S.opt(S.bool()) }), live({ sec: 2, min: 30 }, 64));
defineKind('gl:bye', S.obj({ s: SID, why: S.opt(S.oneOf(['left', 'home', 'closed', 'away', 'budget', 'again'])) }), live({ sec: 2, min: 30 }, 64, { road: false, knock: true }));
// p: does the other PAGE see you? From the host: 1 when their open page has you in it, 0 when it has not (it is loading again, or closed). From a guest: 1 when their page is open, 0 while it loads again.
// An app's server can be up and in the session while its page knows nothing, so 'live' alone never meant that somebody sees you. An older app says nothing and counts as seeing.
defineKind('gl:ping', S.obj({ s: SID, q: Q, sq: SQ, p: S.opt(S.int(0, 1)) }), live({ sec: 3, min: 40 }, 72));
// connecting the two pages straight to each other (live-rtc.mjs). A kind of its own: an older app drops it
// Nothing is lost for good between two gardens (createHeal below): what did not come is asked for again. l: the numbers I miss; v: those are too old, go on without; h: the last number I have said
defineKind('gl:re', S.obj({ s: SID, q: Q, l: S.opt(S.list(SQN, GL_RE.list)), v: S.opt(S.list(SQN, GL_RE.list)), h: S.opt(SQN) }), live({ sec: 10, min: 200 }, 900));
defineKind('gl:rtc', S.obj({ s: SID, q: Q, sq: SQ, e: S.oneOf(['hi', 'offer', 'answer', 'more', 'over', 'down', 'ping', 'pong']), i: S.opt(SID), d: S.opt(S.str(3700)) }), live({ sec: 10, min: 120 }, 4096));
defineKind('gl:post', S.obj({ id: SID, why: S.oneOf(['crop', 'back', 'did', 'trade']), i: S.opt(SID), d: S.opt(S.oneOf(['go', 'x'])), items: S.opt(S.list(S.tuple([S.str(80), S.int(1, 99)]), 4)) }), { store: 'handler', scope: SCOPE, passive: true, max: 512 });
// by the mailbox, like a post: what you did on the saved copy, waiting for me (the same fields and ids as gl:do); what you may do in my garden; please may I do more
defineKind('gl:q', S.obj({ wv: S.opt(S.int(1, 9)), lh: S.opt(S.str(24)), i: SID, t: S.oneOf([...GL_QUEUE.acts]), p: SID, x: CELL, y: CELL, r: S.opt(S.int(0, 3)), at: S.int(0, 9e15) }), { store: 'handler', scope: SCOPE, passive: true, max: 256 });
defineKind('gl:perm', S.obj({ lv: LV, q: S.opt(S.bool()) }), { store: 'handler', scope: SCOPE, passive: true, max: 64 });
defineKind('gl:ask', S.obj({ v: S.int(1, 99) }), { store: 'handler', scope: SCOPE, passive: true, max: 64 });
// designing a friend's garden together (full co-op, 2.75): a visitor's finished design for the garden they are in, as text in at most two pieces (the host's page cleans it, gardenDesignClean, and keeps it). A kind of its own: an older app drops it
defineKind('gl:dz', S.obj({ s: SID, q: Q, sq: SQ, i: SID, n: S.int(0, 1), of: S.int(1, 2), d: S.str(3600) }), live({ sec: 10, min: 60 }, 4096));
// the vale's story (the Understory): a visitor asks, the host's page answers, and only friends who turned the story on are told it (usBodyBad checks every row). A kind of its own: an older app drops it
defineKind('gl:us', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(64)), a: S.opt(SID), b: S.opt(SID), n: S.opt(S.int(-1, 1e6)), x: S.opt(S.int(0, 10000)), y: S.opt(S.int(0, 10000)), t: S.opt(S.str(400)) }), 12) }), live({ sec: 8, min: 200 }, 4096));
// the city's books (94-garden-civic-0rules.js): a visitor asks, the host's page keeps them and answers (cvBodyBad checks every row). A kind of its own: an older app drops it
defineKind('gl:cv', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(90)), a: S.opt(SID), b: S.opt(SID), n: S.opt(S.int(-99999, 99999)), x: S.opt(S.int(0, 10000)), t: S.opt(S.str(700)) }), 12) }), live({ sec: 8, min: 240 }, 4096));
// the venue games (bowling, cards, the dance): a visitor asks to join or makes a move, the host's page decides, everyone is told. vnBodyBad checks every field; whole numbers and ids only
defineKind('gl:vn', S.obj({ s: SID, q: Q, sq: SQ, v: S.obj({ e: S.str(6), i: S.str(32), g: S.opt(S.str(10)), u: S.opt(S.int(0, 32767)), r: S.opt(S.int(0, 999999)), ph: S.opt(S.str(5)), q: S.opt(S.int(0, 99999)), s: S.opt(S.int(-1, 7)), t: S.opt(S.int(0, 3600000)), w: S.opt(S.int(0, 7)), n: S.opt(S.int(0, 1)), z: S.opt(S.int(0, 999999)), k: S.opt(S.str(8)), a: S.opt(S.list(S.int(-32768, 32767), 12)), b: S.opt(S.list(S.int(-32768, 32767), 140)), l: S.opt(S.list(S.list(S.int(-32768, 32767), 5), 8)) }) }), live({ sec: 16, min: 800 }, 3072));
// land, building and towns (94-garden-found-0rules.js): a visitor asks, the host's page checks, keeps and tells (foBodyBad checks every row). A kind of its own: an older app drops it
defineKind('gl:fo', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(70)), b: S.opt(SID), t: S.opt(S.str(2700)) }), 12) }), live({ sec: 8, min: 260 }, 4096));
// goods together (94-garden-grow-0goods.js): farm stalls and carried baskets. A visitor asks, the host's page keeps them and tells (gcoBodyBad checks every row). A kind of its own: an older app drops it
defineKind('gl:gr', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(40)), b: S.opt(SID), n: S.opt(S.int(0, 1e9)), t: S.opt(S.str(1500)) }), 10) }), live({ sec: 10, min: 300 }, 4096));
// one world for two (94-garden-live-0co.js): the state of things, and the garden's clock. A visitor asks, the host's page keeps it and tells (coBodyBad checks every row). A kind of its own: an older app drops it
defineKind('gl:co', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(70)), n: S.opt(S.int(-1e9, 1e9)), v: S.opt(S.str(80)), t: S.opt(S.int(1, 864000)), w: S.opt(S.int(0, 9)) }), 40) }), live({ sec: 24, min: 700 }, 4096));
// told and heard together (94-garden-zz-together-0rules.js): sounds, what somebody says, what is remembered. tahBodyBad checks every row. A kind of its own: an older app drops it
defineKind('gl:tg', S.obj({ s: SID, q: Q, sq: SQ, ops: S.list(S.obj({ o: S.str(8), k: S.opt(S.str(34)), b: S.opt(SID), n: S.opt(S.int(0, 1e9)), x: S.opt(S.int(0, 10000)), y: S.opt(S.int(0, 10000)), d: S.opt(S.int(0, 1)), w: S.opt(S.int(0, 9)), t: S.opt(S.str(3400)) }), 24) }), live({ sec: 14, min: 420 }, 4096));
export const GL_KINDS = Object.freeze(['gl:knock', 'gl:hi', 'gl:no', 'gl:me', 'gl:who', 'gl:go', 'gl:em', 'gl:fx', 'gl:pp', 'gl:ph', 'gl:dg', 'gl:dz', 'gl:us', 'gl:fo', 'gl:gr', 'gl:co', 'gl:tg', 'gl:cv', 'gl:vn', 'gl:cr', 'gl:fk', 'gl:fs', 'gl:sum', 'gl:tr', 'gl:goal', 'gl:do', 'gl:res', 'gl:d', 'gl:dr', 'gl:snap', 'gl:lv', 'gl:bye', 'gl:ping', 'gl:rtc', 'gl:post', 'gl:q', 'gl:perm', 'gl:ask']);

const SNAP_CHUNK = 3600, SNAP_MAX = 48000, BY_NAMES_MAX = 16;
/** The names of the rows a part of a garden brings, or null. Plants and decorations have changes of their own (gl:d) and are never a part. */
const snapPart = (p) => Array.isArray(p) && p.length > 0 && p.length <= 60 && p.every(k => typeof k === 'string' && /^[a-z][a-z0-9]{0,7}$/.test(k) && k !== 'plants' && k !== 'decor' && k !== 'at') ? [...new Set(p)] : null;
const SNAP_BASE = ['v', 'wv', 'lh', 'cv', 'lv', 'season', 'areas', 'heart', 'at'];   // (what every garden must say to be one)
/** A live snapshot's garden, checked against the saved copy's schema. It is not trimmed the way the saved copy is (every plant and decoration must be there for the changes that follow), so it may be bigger than that kind's byte cap, up to SNAP_MAX. */
const liveGarden = (g) => { let n = 0; try { n = JSON.stringify(g).length; } catch { return undefined; } return n <= GARDEN_MAX_BYTES ? checkBody('garden', g) : n <= SNAP_MAX ? validate(GARDEN_SCHEMA, g) : undefined; };
const TICKET_MS = 15 * 60000, LEAD_MS = 95000, LEAD_ASK_MS = 3000;    // a ticket is used at once; a tab that says nothing for this long is not the host any more
const BEAT_MS = 150000, BEAT_HIDDEN_MS = 15 * 60000, BEAT_GONE_MS = 20000;   // how long a page may say nothing before it counts as gone: a hidden tab is slowed or frozen by the browser and its person is still there; a page going away says so
const SESSION_MS = 95000;                         // nothing at all from a person for this long: they have left. Their app pings when quiet, whatever their page is doing
const RESUME_MS = 75000, RESUME_GAPS = [300, 1000, 2000, 3000, 4000, 5000], RESUME_KNOCK_TRY = 4, RESUME_KNOCK_MS = 20000;   // a dropped room: tried again this long, this far apart, without a visible rejoin; a knock from the fourth try on, in case the ticket or the room has gone
const REOPEN_GAPS = [500, 1500, 3000, 4000, 5000];   // the host's own socket dropped: the same room again, so everybody's ticket still works (the last gap again and again, for as long as somebody is counted as here)
const GL_BESIDE = new Set(['more', 'ping', 'pong']);   // gl:rtc that always goes by the other road while the channel stands, with a counter of its own: it may overtake what is in the channel
const SLOW_GO_MS = 180, REDIAL_GAPS = [1000, 4000, 15000, 60000], REDIAL_KNOCK_MS = 5 * 60000;   // a walk's steps by the relay at most this often (it is paid for by the message); the room dropped while the pages are connected: dialled again quietly, it is the road back
const ROAD_TRIES = [250, 900];   // a room that did not open, or did not take me, for no reason of the relay's: tried again after so long, within the same knock
const ROOM_EMPTY_MS = 5 * 60000, ROOM_KICKS = 24;   // a room nobody is in is kept open this long; a relay's room remembers 32 it has banned, so a room with this many is not kept
const ROAD_AGAIN = [2500, 6000, 15000, 30000, 60000];   // the way into the room failed: tried again after this long
const PING_QUIET_MS = 30000, PING_OUT_MS = 40000, PING_GAP_MS = 30000, HOST_QUIET_MS = 70000;   // a visitor asks when it has heard nothing for a while (or said nothing: so the host knows it is there); no answer at all: it is reconnecting
const LIST_MS = 6000, QUIET_MS = 52000, ME_AGAIN = [6000, 7000, 12000, 25000, 40000], LAST_MS = 3 * 3600000, WAS_LIVE_MS = 10 * 60000;   // who is here, said again to the page this often (a lost event used to be lost for good); a guest silent this long is shown as reconnecting; how often a guest the host's page does not have says hello again; whoever was here in the last hours hears that I am back; how long a visit that broke is tried for often
const RELAY_SILENT_MS = 5000, SLEPT_MS = 15000, STALE_SAY_MS = 15000;     // a 3-second tick this late: this computer slept. How often one friend is told their session has gone
const POSTS_WAITING = 120, POSTS_DONE = 60;       // posts kept per friend: nobody can push another friend's out
const fail = (code, message, status = 400) => Object.assign(new Error(message), { status, code });
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const fid = (v) => (typeof v === 'string' && ID_RE.test(v) && !FORBIDDEN.has(v) ? v : '');
const dayNow = (t) => new Date(t).toISOString().slice(0, 10);
const newSid = () => randomId(9);
function normDoc(v) {
  const o = isObj(v) ? v : {}, perms = {}, posts = {};
  if (isObj(o.perms)) for (const [k, p] of Object.entries(o.perms)) {
    if (!fid(k) || !isObj(p)) continue;
    perms[k] = { lv: GL_LEVELS.includes(p.lv) ? p.lv : 'none', touch: p.touch === true, share: GL_SHARES.includes(p.share) ? p.share : 'keeper' };
  }
  const rows = isObj(o.posts) ? Object.entries(o.posts).filter(([k, p]) => SAFE_ID_RE.test(k) && !FORBIDDEN.has(k) && isObj(p) && fid(p.f) && !glPostOk(p)).sort((a, b) => (Number(a[1].at) || 0) - (Number(b[1].at) || 0)) : [];
  const kept = new Map();
  for (let i = rows.length - 1; i >= 0; i--) {   // newest first, each friend's own count
    const p = rows[i][1], key = p.f + (p.applied ? '|d' : '|w'), n = kept.get(key) || 0;
    if (n >= (p.applied ? POSTS_DONE : POSTS_WAITING)) rows.splice(i, 1); else kept.set(key, n + 1);
  }
  for (const [k, p] of rows) {
    posts[k] = { f: p.f, why: p.why, ...(typeof p.i === 'string' && SAFE_ID_RE.test(p.i) ? { i: p.i } : {}), ...(p.d === 'go' || p.d === 'x' ? { d: p.d } : {}), ...(Array.isArray(p.items) ? { items: p.items } : {}), at: Number(p.at) || 0, ...(p.applied ? { applied: Number(p.applied) || 0 } : {}) };
  }
  const queue = {}, qd = {}, asks = {}, theirs = {};
  if (isObj(o.queue)) for (const [k, list] of Object.entries(o.queue)) {
    if (!fid(k) || !Array.isArray(list)) continue;
    const ok = list.filter(e => isObj(e) && GL_QUEUE.acts.includes(e.t) && !glIntentOk(e) && Number.isFinite(e.at)).slice(0, GL_QUEUE.perFriend).map(e => ({ i: e.i, t: e.t, p: e.p, x: e.x, y: e.y, ...(Number.isInteger(e.r) ? { r: e.r } : {}), at: e.at, got: Number(e.got) || 0 }));
    if (ok.length) queue[k] = ok;
  }
  if (isObj(o.qd)) for (const [k, v] of Object.entries(o.qd)) if (fid(k) && isObj(v) && typeof v.d === 'string') qd[k] = { d: v.d.slice(0, 10), n: Number(v.n) || 0 };
  if (isObj(o.asks)) for (const [k, v] of Object.entries(o.asks)) if (fid(k) && Number.isFinite(v)) asks[k] = v;
  if (isObj(o.theirs)) for (const [k, v] of Object.entries(o.theirs)) if (fid(k) && isObj(v) && GL_LEVELS.includes(v.lv)) theirs[k] = { lv: v.lv, q: v.q !== false, at: Number(v.at) || 0 };
  return { v: 1, open: o.open !== false, groupLook: o.groupLook === true, queueOn: o.queueOn !== false, perms, posts, queue, qd, asks, theirs };
}

/**
 * Every word between two gardens that is not a step of a walk has a number (sq, one after the other in a session). Whoever sees a number missing holds
 * what came after it, asks for it (gl:re l), and goes on in order when it is there: so a lost word, whatever it was about, is a little late and not lost,
 * and one that overtook another waits for it. After the last word its number is said once more (h), for nobody misses a last word by themselves. What is
 * older than keepMs, or never comes, is gone (onGone): then the pages tell each other everything as it is. An app from before this sends no numbers and
 * is taken as it always was. o: who it is with (a session, or my visit); id: the session's own id, a new one begins at 1.
 *   number(o, id, k, m) puts the number in and keeps the word; take(o, id, sq, run) runs it in its turn: false when it was here before; heard(o, id, b) a gl:re
 */
export function createHeal({ now = Date.now, ask, again, stats = {}, onGone = () => {} }) {
  const later = (fn, ms) => { const t = setTimeout(fn, ms); if (t.unref) t.unref(); return t; }, add = (k, n = 1) => { stats[k] = (stats[k] || 0) + n; };
  const tx = (o, id) => (o.tx && o.tx.id === id ? o.tx : (o.tx && clearTimeout(o.tx.t), o.tx = { id, n: 0, kept: new Map(), t: 0 })), rx = (o, id) => (o.rx && o.rx.id === id ? o.rx : (o.rx && clearTimeout(o.rx.t), o.rx = { id, next: 1, hold: new Map(), t: 0, since: 0, asks: 0, busy: false }));
  function tail(o, T, i) { clearTimeout(T.t); if (i < GL_RE.tail.length) T.t = later(() => { if (o.tx !== T) return; ask(o, T.id, { h: T.n }); tail(o, T, i + 1); }, GL_RE.tail[i]); }
  function number(o, id, k, m) {
    const T = tx(o, id), t = now(); m.sq = ++T.n; T.kept.set(m.sq, { k, m, at: t });
    for (const [n, q] of T.kept) { if (T.kept.size <= GL_RE.keep && t - q.at < GL_RE.keepMs) break; T.kept.delete(n); }
    tail(o, T, 0); return m;
  }
  const missing = (R, to) => { const l = []; for (let n = R.next; n <= to && l.length < GL_RE.list; n++) if (!R.hold.has(n)) l.push(n); return l; };
  function wait(o, R) {
    clearTimeout(R.t); const top = Math.max(R.top || 0, ...(R.hold.size ? [Math.max(...R.hold.keys())] : [])); if (R.next > top) { R.since = 0; R.asks = 0; return; }
    const t = now(); if (!R.since) { R.since = t; R.asks = 0; R.due = t + GL_RE.late; }   // (due: what comes in meanwhile does not push the asking out)
    R.t = later(() => {
      if (o.rx !== R) return; if (R.hold.has(R.next)) { drain(o, R); return; }
      if (now() - R.since > GL_RE.giveUp || R.hold.size > GL_RE.hold) { gone(o, R, R.hold.size ? Math.min(...R.hold.keys()) : top + 1); return; }
      const l = missing(R, top); if (l.length) { R.asks++; add('healAsk'); ask(o, R.id, { l }); } R.due = now() + GL_RE.every; wait(o, R);
    }, Math.max(0, R.due - t));
  }
  /** Not to be had any more: on from number `to`. */
  function gone(o, R, to) { add('healGone', Math.max(0, to - R.next)); R.next = Math.max(R.next, to); R.since = 0; onGone(o); drain(o, R); }
  async function drain(o, R) {
    if (R.busy) return; R.busy = true;
    try { for (let run; o.rx === R && (run = R.hold.get(R.next)); ) { R.hold.delete(R.next); R.next++; R.since = 0; try { await run(); } catch { add('healErr'); } } } finally { R.busy = false; }
    if (o.rx === R) wait(o, R);
  }
  async function take(o, id, sq, run) { const R = rx(o, id); if (sq < R.next || R.hold.has(sq) || sq > R.next + 100000) return false; if (sq > R.next) add('healLate'); R.hold.set(sq, run); await drain(o, R); return true; }
  async function heard(o, id, b) {
    if (b.h) { const R = rx(o, id); if (b.h >= R.next && b.h < R.next + 100000 && b.h > (R.top || 0)) { R.top = b.h; if (!R.busy) wait(o, R); } }
    if (b.v) { const R = rx(o, id); let n = 0; for (const q of b.v) if (q >= R.next && !R.hold.has(q)) { R.hold.set(q, () => {}); n++; } if (n) { add('healGone', n); onGone(o); await drain(o, R); } }
    if (b.l) { const T = tx(o, id), v = []; for (const q of b.l) { const w = T.kept.get(q); if (w) { add('healAgain'); await again(o, w.k, w.m, now() - w.at); } else if (q <= T.n) v.push(q); } if (v.length) ask(o, id, { v }); }
  }
  return { number, take, heard };
}

/**
 * createGardenLive({dataDir, friends: () => engine | null, emit(ev) (the page: /api/events 'garden' {type:'live', ev}),
 *   groupMember(friendId) -> bool (shares a group with me), log, now})
 */
export function createGardenLive({ dataDir, friends, getGarden=null, emit = () => {}, groupMember = null, log = () => {}, now = Date.now, p2p = false, iceServers = () => [] }) {
  const root = resolve(dataDir);
  const file = join(root, 'friends', 'garden-live.json');
  const localFile = join(root, 'friends', 'garden-live-local.json'), lastFile = join(root, 'friends', 'garden-live-last.json');
  const engine = () => { const e = typeof friends === 'function' ? friends() : null; return e && typeof e.send === 'function' ? e : null; };
  const tell = (ev) => { try { emit({ type: 'live', ev }); } catch { /* no open tabs */ } };
  const stats = { out: {}, in: {}, refused: {}, roomSent: 0, bodyBytesSent: 0, since: now() };
  const refuse = (why) => { stats.refused[why] = (stats.refused[why] || 0) + 1; };

  let doc = null, docStamp = '';
  async function load() { if (!doc) await refresh(); return doc; }
  /** The file is what counts: sync may have changed it. What changed takes effect now: a lowered level, a closed gate. */
  async function refresh() {
    const st = await stat(file).catch(() => null), stamp = st ? `${st.mtimeMs}:${st.size}` : '';
    if (doc && stamp === docStamp) return doc;
    const was = doc, next = normDoc(await readJson(file, { fallback: null }).catch(() => null));
    docStamp = stamp; doc = next;
    if (was && levelsOf(was) !== levelsOf(next)) await permsChanged();
    return doc;
  }
  const levelsOf = (d) => JSON.stringify([d.open, d.groupLook, d.queueOn, d.perms]);
  async function save(fn) {
    let moved = false;
    const out = await withLock(file, async () => {
      // (a file that cannot be read now is never taken for an empty one: that dropped every friend's level and queued planting)
      const cur = normDoc(await readJsonForChange(file, { label: 'Garden visits', damaged: 'fresh' }));
      moved = !!doc && levelsOf(doc) !== levelsOf(cur);   // sync got here first, and nobody has acted on it yet
      const r = fn(cur);
      if (r === false) { doc = cur; return cur; }
      await writeJson(file, cur);
      doc = cur;
      const st = await stat(file).catch(() => null);
      docStamp = st ? `${st.mtimeMs}:${st.size}` : '';
      return cur;
    });
    if (moved) await permsChanged().catch(() => {});
    return out;
  }
  // the day's room messages: read at start, written now and then (it is only a limit)
  const newBudget = (day) => ({ day, sent: 0, got: 0, by: {}, restUntil: 0 });
  let budget = newBudget(dayNow(now())), budgetDirty = false, budgetLoaded = false;
  async function loadBudget() {
    if (budgetLoaded) return;
    budgetLoaded = true;
    const b = await readJson(localFile, { fallback: null }).catch(() => null);
    if (isObj(b) && b.day === dayNow(now())) {
      budget = { ...newBudget(b.day), sent: Number(b.sent) || 0, got: Number(b.got) || 0, restUntil: Number(b.restUntil) || 0 };
      if (isObj(b.by)) for (const [k, n] of Object.entries(b.by)) if (fid(k) && Number.isFinite(n)) budget.by[k] = n;
    }
  }
  const budgetToday = () => { const d = dayNow(now()); if (budget.day !== d) budget = newBudget(d); return budget; };
  const roomTotal = () => budget.sent + budget.got;
  const counted = () => {
    budgetDirty = true;
    if (roomTotal() === GL_BUDGET.thin || roomTotal() === GL_BUDGET.day) tell({ k: 'budget', mode: mode() });
    if (roomTotal() >= GL_BUDGET.day) rest('budget');
  };
  function spend(n = 1) { budgetToday().sent += n; stats.roomSent += n; counted(); }
  /** A message came in from this visitor, through my room. Incoming is what the relay pays for, so it counts as much as what I send, and one visitor has a share of it. */
  function arrived(id) {
    const b = budgetToday();
    b.got += 1; b.by[id] = (b.by[id] || 0) + 1; stats.roomIn = (stats.roomIn || 0) + 1; counted();
    if (b.by[id] === GL_BUDGET.guestDay) overShare(id).catch(() => {});
  }
  const overToday = (id) => budgetToday() && (budget.by[id] || 0) >= GL_BUDGET.guestDay;
  /** A visitor has used their share of my connection for today (I counted it, or the relay did): their visit ends, their level stays, the road opens tomorrow or on a direct link. */
  async function overShare(id) {
    budgetToday().by[id] = Math.max(budget.by[id] || 0, GL_BUDGET.guestDay); budgetDirty = true;
    log('info', 'garden live: one visitor used their share of the relay for today');
    if (host.sess.has(id)) await endSession(id, 'budget'); else kickTicket(id);
    tell({ k: 'host', ...hostView() });
  }
  const mode = () => (budget.day === dayNow(now()) && roomTotal() >= GL_BUDGET.day ? 'over' : budget.day === dayNow(now()) && roomTotal() >= GL_BUDGET.thin ? 'thin' : 'normal');
  const resting = () => (budget.restUntil > now()) || mode() === 'over';
  function rest(why) {
    // every allowance is a day's: when one is used up, the road opens again when the day turns
    budget.restUntil = why === 'budget' ? Math.max(now() + GL_BUDGET.restMs, Date.parse(dayNow(now()) + 'T00:00:00Z') + 86400000) : now() + GL_BUDGET.restMs; budgetDirty = true;
    log('info', `garden live: the relay road rests for a while (${why})`);
    closeRoomRoads(why);
  }

  // ─── Who may do what ─────────────────────────────────────────────────────
  // PLAYING TOGETHER, FULL CO-OP (the owner, 20 Nov 2026: "friends are trusted, so we can almost play the entire game together, do exactly as each other, contribute to the same economy").
  // A friend you made yourself (a code or an invite, through your own relay) plays here exactly as you do: everything, no asking, nothing of yours out of reach. An older saved
  // Look or Help (the old steps) counts as Play. Only "Send home" (none) holds, until you let them back in. Somebody who is your friend only because a group made you friends keeps
  // the group rule (a group's link can travel further than you meant). What you do NOT share is unchanged: the garden is all they ever see, never your tasks, calendar, mail or money.
  const COOP = Object.freeze({ lv: 'play', touch: true });
  /** How this friendship was made (code, invite or group). Not known (no engine, no record, an older handler's friend) counts as a group: the narrower rule, never the wider one. */
  async function friendHow(friend) {
    if (friend && typeof friend.how === 'string' && friend.how) return friend.how;
    const fr = engine(); if (!fr || typeof fr.friend !== 'function') return 'group';
    const f = await fr.friend(friend.id).catch(() => null);
    return f && typeof f.how === 'string' && f.how ? f.how : 'group';
  }
  const inMyGroups = async (id, d) => { if (!d.groupLook || typeof groupMember !== 'function') return false; try { return !!(await groupMember(id)); } catch { return false; } };
  /** The one rule for what a friend may do here, read from the doc as it is now (how and the group answer are looked up first: inside save() nothing can wait). permOf and dropQueue both use it. */
  function levelIn(d, id, how, inGroup) {
    const p = d.perms[id];
    if (p) return p.lv === 'none' ? p : { ...p, ...COOP };
    if (how !== 'group') return { ...COOP, share: 'keeper' };
    if (d.groupLook && inGroup) return { lv: 'look', touch: false, share: 'keeper', viaGroup: true };
    return { lv: 'none', touch: false, share: 'keeper' };
  }
  async function permOf(friend) {
    const d = await load();
    if (d.perms[friend.id]) return levelIn(d, friend.id, '', false);
    const how = await friendHow(friend);
    return levelIn(d, friend.id, how, how === 'group' && await inMyGroups(friend.id, d));
  }

  /** The levels changed on another device: the sessions here follow at once, and the page reads them again. */
  async function permsChanged() {
    const d = doc;
    if (!d.open) { for (const id of [...host.sess.keys()]) await endSession(id, 'closed'); }
    else for (const [id, se] of [...host.sess]) {
      const p = await permOf({ id });
      if (p.lv === 'none') { await endSession(id, 'home'); continue; }
      if (p.lv !== se.lv || p.touch !== !!se.touch) { se.lv = p.lv; se.touch = p.touch; await toSess(se, 'gl:lv', { lv: p.lv, ...(p.touch ? { touch: true } : {}) }); for (const o of others(se)) await toSess(o, 'gl:who', whoBody(se)); }
    }
    for (const id of [...host.tickets.keys()]) if (!host.sess.has(id)) { const p = await permOf({ id }); if (p.lv === 'none') kickTicket(id); }
    await dropQueue();
    tell({ k: 'host', ...hostView() });
  }

  // ─── The host's side ─────────────────────────────────────────────────────
  // sess: friendId -> {s, w, iid, lv, q (the last counter from them), out (mine to them), lastIn, joined, name, a, pet, x, y, day counts}
  // tab: which open tab of this person's is the host (one only: two would each apply what a visitor asks); tickets / byIid: who holds a ticket to this room, by the key made for their visit
  const host = { v:0,wv:null,lh:null,here: false, beat: 0, tab: '', tabBeat: 0, a: null, pet: null, x: null, y: null, sess: new Map(), link: null, opening: null, nonce: null, peers: new Set(), kicked: new Set(), knocks: new Map(), refused: new Map(), tickets: new Map(), byIid: new Map(), knocking: new Set(), roadNote: '' };
  // ─── Does the other page see you? ─────────────────────────────────────────
  /** Does the page that hosts have this visitor in it? No page, or a page that has not got them: no. (sees null: an older page, which never says.) */
  const pageHas = (se) => (!host.tab ? 0 : !host.sees ? 1 : host.sees.has(se.w) ? 1 : 0);
  /** Tell a visitor when that changes. */
  async function sayPage(se) { const p = pageHas(se); if (!se.joined || se.pSaid === p) return; se.pSaid = p; await toSess(se, 'gl:ping', { p }).catch(() => { se.pSaid = null; }); }
  /** Is this visitor really there: heard from lately, a road to them, their page open. */
  function guestOn(se) {
    if (se.gp === 0 || now() - (se.lastIn || 0) > QUIET_MS) return 0;
    const fr = engine(), road_ = rtc.has(se.fid) || !se.iid || !!(fr && fr.liveLink && fr.liveLink.isDirect(se.fid)) || !!(host.link && host.link.isOpen() && host.peers.has(se.iid));
    if (road_) { se.offAt = 0; return 1; }
    if (!se.offAt) se.offAt = now();
    return now() - se.offAt < 4000 ? 1 : 0;   // (a socket that comes straight back is not worth a word)
  }
  let listAt = 0, listSig = '';
  /** The host's page hears who is here again and again, not only when it happens: whatever it missed (it was loading, its stream was down) it puts right itself. */
  function tellList(force) {
    if (!host.here) return;
    const l = [...host.sess.values()].filter(x => x.joined).map(x => [x.w, x.fid, guestOn(x)]), sig = JSON.stringify(l);
    if (!force && sig === listSig && (now() - listAt < LIST_MS || !l.length)) return;
    listAt = now(); listSig = sig;
    tell({ k: 'list', l });
  }
  // Whoever was in my garden when it stopped (this app was closed, the computer slept, the net went), kept in a file: they hear the moment I am back, and are let in again without anybody pressing anything.
  let last = null;
  async function lastGuests() { if (!last) { last = new Map(); const o = await readJson(lastFile, { fallback: null }).catch(() => null); if (isObj(o) && isObj(o.l)) for (const [k, t] of Object.entries(o.l)) if (fid(k) && Number.isFinite(t) && now() - t < LAST_MS) last.set(k, t); } return last; }
  async function lastKeep(id, on) { const m = await lastGuests(); if (on) m.set(id, now()); else if (!m.delete(id)) return; await writeJson(lastFile, { l: Object.fromEntries([...m].slice(-16)) }).catch(() => {}); }
  async function tellBack() {
    const m = await lastGuests(), d = await load();
    if (!d.open) return;
    for (const [id, t] of [...m]) { if (now() - t > LAST_MS) { m.delete(id); continue; } if (host.sess.has(id)) continue; const p = await permOf({ id }); if (p.lv === 'help' || p.lv === 'play') out(id, 'gl:perm', { lv: p.lv, q: !!queueOpen(d) }).catch(() => {}); }
  }
  /** Their ticket is no use any more: kicked now, whether or not they are in a session (they may have left and kept the socket). */
  function kickTicket(id) {
    const iid = host.tickets.get(id);
    if (!iid) return;
    host.tickets.delete(id); host.byIid.delete(iid);
    if (host.link && host.link.isOpen()) { host.link.kick(iid); host.kicked.add(iid); }
  }
  // ─── The visitor's side ──────────────────────────────────────────────────
  let viewVer = 0;
  const BOOT = randomId(6);   // (a page's newest view number means nothing after this server restarted)
  let visitGeneration = 0;
  async function homeWorld(){
    if(typeof getGarden!=='function')return null;
    const tag=gardenWorldTag(await getGarden());
    return gardenWorldSupported(tag,[GARDEN_WORLD.v,GARDEN_WORLD.lh])?{wv:tag[0],lh:tag[1]}:null;
  }
  async function hostWorldCurrent(){
    if(!host.here)return false;
    let current;try{current=await homeWorld()}catch{current=null}
    if(!current||!glSameWorld(current,host)){host.tab='';await hostLeave('world');return false;}
    return true;
  }
  let visit = null;   // {fid, s, q, inQ, state: 'knocking'|'live'|'look', why, lv, w, beat, tries, lastOut, lastIn, nextKnock, link, road, look, snap}

  // ─── Page to page ────────────────────────────────────────────────────────
  const rtc = createRtc({
    signal: (id, b) => { const se = host.sess.get(id); return se ? toSess(se, 'gl:rtc', b) : visit && visit.fid === id && visit.state === 'live' ? sendVisit('rtc', b) : null; },
    turn: (id, fn) => { const o = host.sess.get(id) || (visit && visit.fid === id ? visit : null); return o ? inTurn(o, fn) : null; },
    receive: (env, id) => { const fr = engine(); return fr ? fr.receive(env, 'room', id) : null; },
    emit: tell, newId: newSid, now, stats, ice: iceServers,
    allowed: async (id) => { const fr = engine(); return p2p && !!(fr && fr.liveLink && fr.liveLink.directOk) && await fr.liveLink.directOk(id); },
    isDirect: (id) => { const fr = engine(); return !!(fr && fr.liveLink && fr.liveLink.isDirect(id)); },
    onUp: (id) => { if (visit && visit.fid === id && visit.state === 'live') { visit.road = 'p2p'; tell({ k: 'state', ...visitView() }); } },
    // The room still stands: on by the relay, and what was in the channel is asked for again by its number (createHeal). No room: as when a socket drops, everything is asked for again.
    onDown: (id) => { const v = visit; if (!v || v.fid !== id || v.state !== 'live') return; if (v.link && v.link.isOpen() && !v.resume) { v.road = 'relay'; tell({ k: 'state', ...visitView() }); } else startResume(v); },
    onQuiet: () => checkRoads(),
  });
  /** The channel is quiet, or this computer is on another network: the sockets to the relay may be dead as well, and nobody says so. The channel's new way is arranged over them, so they are asked now (a ping), not after half a minute. */
  let roadsAt = 0, netWas = '';
  function checkRoads() {
    const t = now();
    if (t - roadsAt < 3500 && t >= roadsAt) return;
    roadsAt = t;
    if (host.link) host.link.check(true);
    if (visit && visit.link) visit.link.check(true);
  }
  /** The networks this computer is on (no address leaves this function): of an IPv6 address only the network's half, the rest changes by itself. */
  function netChanged() {
    let k = '';
    try { k = Object.values(networkInterfaces()).flat().filter(q => q && !q.internal).map(q => (q.family === 'IPv4' || q.family === 4 ? q.address : q.address.split(':').slice(0, 4).join(':'))).sort().join(' '); } catch { return false; }
    const was = netWas; netWas = k;
    return !!was && was !== k;
  }
  const rtcKeep = () => rtc.keep(new Set([...host.sess.keys(), ...(visit && visit.state === 'live' ? [visit.fid] : [])]));
  /** A step of a walk by the keys, to someone on the relay: one in slowGo() is enough (their figure walks on between two). Where they stop is always sent. */
  // (two people walking all the time are 8 a second: 29,000 an hour of the relay's 1,200,000 a day. More people, or a day that has used a lot already: less often)
  const slowGo = () => SLOW_GO_MS * Math.max(1, Math.ceil(host.sess.size / 2)) * (roomTotal() > 600000 ? 3.5 : roomTotal() > 300000 ? 2 : 1);
  const tooSoon = (o, id, k, b) => {
    if (k !== 'go' || b.kw !== 1 || rtc.fast(id)) return false;
    const at = o.goAt || (o.goAt = new Map()), w = b.w || 0;
    if (now() - (at.get(w) || 0) < slowGo() * (b.v ? .5 : 1)) return true;   // (a page that says how fast they go spaces its own words: four a second straight on, a turn at once)
    at.set(w, now()); return false;
  };
  const road = {
    has(id) {
      if (rtc.has(id)) return true;
      if (visit && visit.fid === id && visit.link && visit.link.isOpen()) return true;
      const se = host.sess.get(id);
      return !!(se && host.link && host.link.isOpen() && se.iid && host.peers.has(se.iid));
    },
    async send(id, env, kind, body) {
      const beside = kind === 'gl:rtc' && !!body && GL_BESIDE.has(body.e);   // (what mends the channel does not go by the channel)
      const se = host.sess.get(id), asGuest = !!(visit && visit.fid === id && visit.link && visit.link.isOpen()), asHost = !!(se && host.link && host.link.isOpen() && se.iid);
      const theirs = visit && visit.fid === id ? visit : se, twice = !!(theirs && theirs.rx) && (kind === 'gl:go' || kind === 'gl:re' || numbered(kind));   // (they number their words, so they put mine in their turn too: one that overtakes waits, and a second copy is dropped by its id)
      if (!beside && rtc.send(id, env, kind === 'gl:go' && !!body && body.kw === 1, asGuest || (asHost && host.peers.has(se.iid)), twice)) return true;
      if (asGuest) return visit.link.sendGuest(env);
      if (asHost) return host.link.sendTo(se.iid, env);
      return false;
    },
  };
  let wired = null;
  function attach() {
    const fr = engine();
    if (!fr || wired === fr) return !!fr;
    wired = fr;
    if (fr.liveLink) fr.liveLink.setRoad(road);
    const heardIt = (k, fn, msg, f) => Promise.resolve().then(() => { stats.in[k] = (stats.in[k] || 0) + 1; return fn(msg, f); }).catch((e) => log('warn', `garden live: a message was not handled (${e && (e.code || 'error')})`));
    const on = (k, fn) => fr.on(k, (msg, f) => heardIt(k, fn, msg, f));
    // (these two can wait on a relay for seconds: never while everything else from every friend waits behind them)
    const onSoon = (k, fn) => fr.on(k, (msg, f) => { heardIt(k, fn, msg, f); });
    onSoon('gl:knock', onKnock);
    on('gl:me', (m, f) => fromVisitor(m, f, onMe));
    on('gl:go', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onGo) : fromHost(m, f)));
    on('gl:em', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onEm) : fromHost(m, f)));
    on('gl:rtc', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onRtc) : fromHost(m, f)));
    on('gl:re', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, (msg, f2, se) => heal.heard(se, se.s, msg.b)) : fromHost(m, f)));
    on('gl:cr', fromHost);
    on('gl:fk', fromHost);
    on('gl:fs', fromHost);
    on('gl:sum', fromHost);
    on('gl:pp', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onPp) : fromHost(m, f)));
    on('gl:ph', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onPh) : fromHost(m, f)));
    on('gl:dg', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onDg) : fromHost(m, f)));
    on('gl:goal', fromHost);
    on('gl:fx', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onFx) : fromHost(m, f)));
    on('gl:tr', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onTr) : fromHost(m, f)));
    on('gl:do', (m, f) => fromVisitor(m, f, onDo));
    on('gl:dz', (m, f) => fromVisitor(m, f, onDz));
    on('gl:vn', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onVn) : vnBodyBad(m.b, false) ? refuse('vn') : fromHost(m, f)));
    on('gl:fo', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onFo) : foBodyBad(m.b, false) ? refuse('fo') : fromHost(m, f)));
    on('gl:tg', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onTg) : tahBodyBad(m.b, false) ? refuse('tg') : fromHost(m, f)));
    on('gl:gr', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onGr) : gcoBodyBad(m.b, false) ? refuse('gr') : fromHost(m, f)));
    on('gl:co', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onCo) : coBodyBad(m.b, false) ? refuse('co') : fromHost(m, f)));
    on('gl:cv', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onCv) : cvBodyBad(m.b, false) ? refuse('cv') : fromHost(m, f)));
    on('gl:us', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onUs) : usBodyBad(m.b, false) ? refuse('us') : fromHost(m, f)));
    on('gl:ping', (m, f) => (host.sess.has(f.id) ? fromVisitor(m, f, onPing) : fromHost(m, f)));
    on('gl:bye', onBye);
    for (const k of ['gl:who', 'gl:res', 'gl:d', 'gl:dr', 'gl:snap', 'gl:lv']) on(k, fromHost);
    onSoon('gl:hi', onHi);
    on('gl:no', onNo);
    on('gl:post', onPost);
    on('gl:q', onQueue);
    on('gl:perm', onTheirs);
    on('gl:ask', onAsk);
    if (typeof fr.onRemoved === 'function') fr.onRemoved((friend) => forget(friend && friend.id).catch(() => {}));
    // removed or blocked: cut at once, not when the Undo window ends
    if (typeof fr.onChange === 'function') fr.onChange(() => { checkSessions().catch(() => {}); });
    if (typeof fr.onRekeyed === 'function') fr.onRekeyed((from, to) => moved(from, to).catch(() => {}));
    return true;
  }
  /** Send a live message, counted by kind. */
  async function out(to, k, body) {
    const fr = engine();
    if (!fr) return null;
    stats.out[k] = (stats.out[k] || 0) + 1;
    stats.bodyBytesSent += Buffer.byteLength(JSON.stringify(body), 'utf8');
    let r = await fr.send(to, k, body);
    // too many at once: it waits its turn and goes, instead of being lost (a step of a walk alone is old by then)
    for (let n = 0; n < 12 && r && !r.sent && r.why === 'rate' && k !== 'gl:go' && !HELD_OUT.has(k); n++) { stats.waited = (stats.waited || 0) + 1; await new Promise(ok => setTimeout(ok, 250)); r = await fr.send(to, k, body); }
    if (r && !r.sent && r.why === 'rate') { stats.lost = (stats.lost || 0) + 1; const L = stats.lostBy || (stats.lostBy = {}); L[k] = (L[k] || 0) + 1; }
    return r;
  }
  /** One after the other for each person: a body's sealing takes as long as it takes, and a newer counter that overtook an older one would make the older one a replay, lost for good. */
  const inTurn = (o, fn) => { const p = (o.turn || Promise.resolve()).then(fn, fn); o.turn = p.catch(() => {}); return p; };
  const numbered = (k, body) => k !== 'gl:go' && k !== 'gl:ping' && k !== 'gl:re' && k !== 'gl:rtc';   // (steps are told ten times a second, and the rest have a clock of their own)
  /** A body its own kind refuses gets no number: a number that never goes out holds up everything behind it on the other side (GL_RE.giveUp). Only the kind is told. */
  const unfit = new Set();
  const fits = (k, m) => { if (checkBody(k, { ...m, sq: 1e9 }) !== undefined) return true; refuse('body-' + k.slice(3)); if (!unfit.has(k)) { unfit.add(k); log('warn', `garden live: a ${k} of mine does not fit its shape and was not sent`); } return false; };
  const NOT_FIT = () => fail('BAD_BODY', 'That garden message does not fit its shape.', 400);
  const toSess = (se, k, body) => { const m = { s: se.s, q: se.out + 1, ...body }; if (numbered(k) && !fits(k, m)) return Promise.reject(NOT_FIT()); se.out += 1; if (numbered(k)) heal.number(se, se.s, k, m); return inTurn(se, () => out(se.fid, k, m)); };
  const heal = createHeal({
    now, stats, again: (o, k, m, old) => { if (old > GL_RE.stuck) rtc.aside(o.fid); return inTurn(o, () => out(o.fid, k, m)); }, onGone: (o) => { if (o === visit || host.sess.get(o.fid) === o) tell({ k: 'gap', f: o.fid, side: o === visit ? 'visit' : 'host' }); },
    ask: (o, id, b) => { if (o === visit ? o.state !== 'live' || o.s !== id : host.sess.get(o.fid) !== o || o.s !== id) return; const p = o === visit ? sendVisit('re', b) : toSess(o, 'gl:re', b); p.catch(() => { /* asked again by its own clock */ }); },
  });
  const nameOf = (f) => cleanLine(String((f && f.name) || 'A friend'), 40) || 'A friend';

  async function onKnock(msg, f) {
    if (host.knocking.has(f.id)) return;   // one at a time for each friend
    host.knocking.add(f.id);
    try { await answerKnock(msg, f); } finally { host.knocking.delete(f.id); }
  }
  async function answerKnock(msg, f) {
    await loadBudget();
    if(host.here)await hostWorldCurrent();
    const P=host.v||glProtocolForWorld(await homeWorld())||GL_V;
    const d = await refresh();
    const perm = await permOf(f);
    const fr = engine();
    if (perm.lv === 'help' || perm.lv === 'play') tellTheirs(f.id, perm.lv, queueOpen(d));   // (so they know, for when I am out)
    if (perm.lv === 'none') {
      // A friend with no level learns nothing from a knock: not whether I am in my garden, not whether the gate is open, and not that this computer is on if I do not share that.
      if (host.here && d.open) { host.knocks.set(f.id, now()); tell({ k: 'knock', f: f.id }); }
      if (!fr.liveLink || !fr.liveLink.presenceOk || await fr.liveLink.presenceOk(f.id).catch(() => false)) await out(f.id, 'gl:no', { v: P, why: 'ask' });
      return;
    }
    if (msg.b.v !== P) { await out(f.id, 'gl:no', { v: P, why: 'old' }); return; }
    // (2.74.2) not at home yet (a garden still opening has no world said yet): 'away', and they are told the moment I am (nudgeRefused),
    // not 'world', which made a fresh pair's first visit wait two minutes for its next knock
    if (!host.here) { host.refused.set(f.id, now()); await out(f.id, 'gl:no', { v: P, why: 'away' }); return; }
    if (!glSameWorld(msg.b,host)) { const d = (Number(msg.b.wv) || 0) - (Number(host.wv) || 0); await out(f.id, 'gl:no', d ? { v: d < 0 ? P + 1 : P, why: 'old' } : { v: P, why: 'world' }); return; }   // older or newer: they keep the saved copy, and read whose app needs the update (every version has the words for 'old', and takes a higher v for ours being newer)
    if (!d.open) { await out(f.id, 'gl:no', { v: P, why: 'closed' }); return; }
    let se = host.sess.get(f.id);
    if (!se && host.sess.size >= GL_PEOPLE - 1) { await out(f.id, 'gl:no', { v: P, why: 'full' }); return; }
    const direct = !!(fr.liveLink && fr.liveLink.isDirect(f.id));
    let r = null, iid = null;
    if (!direct) {
      if (overToday(f.id)) { await out(f.id, 'gl:no', { v: P, why: 'budget' }); return; }
      if (!KEY_RE.test(msg.b.k || '')) { await out(f.id, 'gl:no', { v: P, why: 'old' }); return; }   // the visitor's key for this visit: the relay never sees who is visiting whom
      const link = await ensureRoom();
      if (!link) { await out(f.id, 'gl:no', { v: P, why: gateRests() ? 'budget' : 'road' }); if (gateRests()) host.refused.set(f.id, now()); return; }
      const identity = await fr.liveLink.identity();
      if (!identity) { await out(f.id, 'gl:no', { v: P, why: 'road' }); return; }
      const exp = now() + TICKET_MS;
      r = { n: host.nonce, t: await signText(identity, roomTicketText(host.roomId, msg.b.k, exp)), e: exp };
      iid = await iidOf(msg.b.k);
      const was = host.tickets.get(f.id);
      if (was && was !== iid) kickTicket(f.id);
      host.tickets.set(f.id, iid); host.byIid.set(iid, f.id);
      if (host.kicked.has(iid)) { host.kicked.delete(iid); link.unban(iid); }   // sent home earlier, let back in now
    }
    se = host.sess.get(f.id);
    if (!se) {
      if (host.sess.size >= GL_PEOPLE - 1) { kickTicket(f.id); await out(f.id, 'gl:no', { v: P, why: 'full' }); return; }
      const used = new Set([...host.sess.values()].map(x => x.w));
      let w = 1; while (used.has(w)) w++;
      se = { fid: f.id, w, name: nameOf(f), q: 0, out: 0, joined: false, a: null, pet: null, x: null, y: null };
      host.sess.set(f.id, se);
    }
    // (the same visit knocking again, a knock repeated on a slow relay or a ticket that ran out, keeps its session: new tickets, nothing else changes. A new session would make the person leave and come back)
    if (!se.s || se.k !== msg.b.k) { rtc.drop(f.id); se.s = newSid(); se.q = 0; se.qGo = 0; se.qMore = 0; se.out = 0; se.joined = false; se.gp = 1; se.pSaid = null; se.offAt = 0; if (host.sees) host.sees.delete(se.w); }
    se.v=P;se.wv=host.wv;se.lh=host.lh;
    se.k = msg.b.k; se.iid = iid; se.lv = perm.lv; se.lastIn = now();
    host.knocks.delete(f.id);
    await out(f.id, 'gl:hi', { v: P, ...glWorldFields(se), s: se.s, lv: perm.lv, w: se.w, pg: 1, ...(perm.touch ? { touch: true } : {}), ...(r ? { r } : {}) });
  }
  /** One request that went wrong on the way (a word lost, a network just changing) is not "no way there": asked again at once, twice. What the relay itself said (refused, full, too many) stands, and what took seconds to fail is not begun again while they wait. */
  const onTheWay = (e) => !(e && (e.status || e.why || e.code === 'BAD_RELAY' || e.code === 'BAD_REQUEST' || e.code === 'ENOTPUBLIC'));
  async function tried(fn, wanted = () => true) {
    for (let n = 0, t0 = now(); ; n++) {
      try { return await fn(); } catch (e) { if (n >= ROAD_TRIES.length || now() - t0 > 3000 || !onTheWay(e) || !wanted()) throw e; stats.roadTries = (stats.roadTries || 0) + 1; await new Promise(ok => setTimeout(ok, ROAD_TRIES[n])); if (!wanted()) throw e; }
    }
  }
  let roomsAt = '';   // the relay that has said it has rooms: not asked again before each one (a look at its health is a whole connection)
  /** The room, opened the first time someone needs it. Null when there is no way (no relay, an older relay, resting). */
  async function ensureRoom() {
    if (host.link && host.link.isOpen()) return host.link;
    if (host.opening) return host.opening;
    if (gateRests()) { host.roadNote = 'rest'; return null; }
    host.opening = (async () => {
      const fr = engine();
      const home = await fr.liveLink.home();
      if (!home) { host.roadNote = 'norelay'; tell({ k: 'road', note: 'norelay' }); return null; }
      let has = roomsAt === home.origin;
      if (!has) try { has = await tried(() => relayHasRooms(home.origin), () => host.here); if (has) roomsAt = home.origin; } catch { host.roadNote = 'unreachable'; tell({ k: 'road', note: 'unreachable' }); return null; }
      if (!has) { host.roadNote = home.role === 'owner' ? 'old-mine' : 'old-theirs'; tell({ k: 'road', note: host.roadNote }); return null; }
      const identity = await fr.liveLink.identity();
      // (a socket that dropped with people still here: the same room, so their tickets still work. A new room only when nobody holds a ticket)
      const again = !!(host.nonce && host.roomId && host.sess.size && host.tickets.size);
      const nonce = again ? host.nonce : randomId(16), id = again ? host.roomId : await roomIdOf(identity.ed.pub, nonce);
      if (!again) { host.peers.clear(); host.tickets.clear(); host.byIid.clear(); host.kicked.clear(); }
      let link = null;
      link = await tried(() => openRoomLink({
        origin: home.origin, identity, id, auth: { host: identity.ed.pub, nonce },
        // whoever holds that socket is who the ticket was for: their envelope must be sealed by them, and only live garden kinds pass (engine.receive)
        onEnv: (env, iid) => { const who = host.byIid.get(iid); if (!who) { refuse('room-stranger'); return undefined; } arrived(who); return fr.receive(env, 'room', who); },
        onPeer: (g, on) => { if (on) host.peers.add(g); else host.peers.delete(g); },
        onOver: (g) => { const who = host.byIid.get(g); if (who) overShare(who).catch(() => {}); },
        onSent: spend,
        onClosed: (code, why) => {
          if (!link || host.link !== link) return;   // (one we closed ourselves, or replaced)
          host.link = null;
          host.peers.clear();
          if (why === 'budget') rest('budget');
          else if (code === 4403) { host.roadNote = 'refused'; tell({ k: 'road', note: 'refused' }); }
          else if (code !== 4409) roomAgain(0, why === 'dead');      // (4409: a newer socket of this key took the room)
        },
      }), () => host.here);
      host.link = link; host.nonce = nonce; host.roomId = id; host.roadNote = ''; stats.rooms = (stats.rooms || 0) + 1;
      if (again) {
        // a room's list of banned keys is in the host's socket: this one starts empty, so everyone sent home goes on it again before anything else
        for (const iid of host.kicked) link.kick(iid);
        for (const iid of host.byIid.keys()) host.peers.add(iid);   // (a guest whose socket outlived my old one is not announced again)
        stats.roomAgain = (stats.roomAgain || 0) + 1;
        rtc.mend();
      }
      return link;
    })().catch((e) => {
      roomsAt = '';
      if (e && e.why === 'not_member') { host.roadNote = 'refused'; tell({ k: 'road', note: 'refused' }); }
      else if (e && e.status === 503) rest('relay');
      else if (e && e.status === 429 && !(e.retryAfter > 0 && e.retryAfter <= 30)) restGate();
      host.roadNote = host.roadNote || 'unreachable';
      log('info', `garden live: no room (${e && e.code})`);
      return null;
    }).finally(() => { host.opening = null; });
    return host.opening;
  }
  /** My socket to the room dropped, with people here: open it again, a little later each time. Nobody leaves or comes back for this: their own apps are redialling too. */
  function roomAgain(n, atOnce) {
    clearTimeout(host.againT); host.againT = 0;
    if (!host.here || !host.sess.size || !host.tickets.size || host.link || resting()) return;
    host.againT = setTimeout(() => { host.againT = 0; ensureRoom().then((l) => { if (!l) roomAgain(n + 1); }).catch(() => roomAgain(n + 1)); }, atOnce ? 50 : REOPEN_GAPS[Math.min(n, REOPEN_GAPS.length - 1)]);
    if (host.againT.unref) host.againT.unref();
  }
  /** Someone is talking in a session I no longer have (I restarted, or it timed out): they are told to knock again, at once, instead of hearing nothing for a minute. Only someone who has a level here, and not often. */
  const staleSaid = new Map();
  async function staleSession(f, s) {
    if (!host.here || typeof s !== 'string' || now() - (staleSaid.get(f.id) || 0) < STALE_SAY_MS) return;
    const d = await load();
    if (!d.open || (await permOf(f)).lv === 'none') return;
    staleSaid.set(f.id, now());
    await out(f.id, 'gl:bye', { s, why: 'again' }).catch(() => {});
  }
  /** A message from someone visiting me: everything every such message must pass. */
  async function fromVisitor(msg, f, fn) {
    if(!await hostWorldCurrent()){refuse('world');return;}
    const se = host.sess.get(f.id), b = msg.b;
    if (!host.here || !se) { refuse('no-session'); await staleSession(f, b.s); return; }
    if (b.s !== se.s) { refuse('session'); await staleSession(f, b.s); return; }
    // (a walk has a counter of its own: its steps may be lost or overtake, and must not make something said before them look like a replay)
    if (b.sq) { se.lastIn = now(); if (!await heal.take(se, se.s, b.sq, () => { const { sq, ...rest } = b; return fromVisitorNow({ ...msg, b: rest }, f, fn, se, ''); })) refuse('replay'); return; }
    const lane = msg.k === 'gl:go' ? 'qGo' : msg.k === 'gl:re' ? 'qRe' : msg.k === 'gl:rtc' && GL_BESIDE.has(b.e) ? 'qMore' : 'q';
    if (!(b.q > (se[lane] || 0))) { refuse('replay'); return; }
    await fromVisitorNow(msg, f, fn, se, lane);
  }
  async function fromVisitorNow(msg, f, fn, se, lane) {
    const b = msg.b; if (host.sess.get(f.id) !== se) { refuse('no-session'); return; }
    if (msg.k === 'gl:do') { await refresh(); if (host.sess.get(f.id) !== se) { refuse('no-session'); return; } }
    const perm = await permOf(f);
    if (perm.lv === 'none') { refuse('removed'); await endSession(f.id, 'home'); return; }
    if (lane) se[lane] = b.q; se.lv = perm.lv; se.touch = perm.touch; se.share = perm.share; se.lastIn = now();
    await fn(msg, f, se, perm);
  }
  /** A guest's design for this garden (gl:dz): on to the host's page, which puts the pieces together and checks every row. */
  async function onDz(msg, f, se) {
    const b = msg.b;
    if (!(b.n < b.of) || typeof b.d !== 'string') { refuse('dz'); return; }
    tell({ k: 'dz', f: f.id, w: se.w, i: b.i, n: b.n, of: b.of, d: b.d });
  }
  /** A visitor's part in the vale's story (gl:us): on to the host's page, which decides. */
  async function onFo(msg, f, se) { if (foBodyBad(msg.b, true)) { refuse('fo'); return; } tell({ k: 'fo', f: f.id, w: se.w, ops: msg.b.ops }); }
  async function onCo(msg, f, se) { if (coBodyBad(msg.b, true)) { refuse('co'); return; } tell({ k: 'co', f: f.id, w: se.w, ops: msg.b.ops }); }
  async function onTg(msg, f, se) { if (tahBodyBad(msg.b, true)) { refuse('tg'); return; } tell({ k: 'tg', f: f.id, w: se.w, ops: msg.b.ops }); }
  async function onGr(msg, f, se) { if (gcoBodyBad(msg.b, true)) { refuse('gr'); return; } tell({ k: 'gr', f: f.id, w: se.w, ops: msg.b.ops }); }
  async function onCv(msg, f, se) { if (cvBodyBad(msg.b, true)) { refuse('cv'); return; } tell({ k: 'cv', f: f.id, w: se.w, ops: msg.b.ops }); }
  async function onUs(msg, f, se) { if (usBodyBad(msg.b, true)) { refuse('us'); return; } tell({ k: 'us', f: f.id, w: se.w, ops: msg.b.ops }); }
  /** A visitor's part in a venue game (gl:vn): on to the host's page, which decides. */
  async function onVn(msg, f, se) { if (vnBodyBad(msg.b, true)) { refuse('vn'); return; } tell({ k: 'vn', f: f.id, w: se.w, v: msg.b.v }); }
  async function roster(se) {
    if (host.a || host.here) await toSess(se, 'gl:who', { w: 0, n: host.name || 'Host', ...(host.a ? { a: host.a } : {}), ...(host.g ? { g: host.g } : {}), ...(host.pet ? { pet: host.pet } : {}), lv: 'play', on: true, ...(host.x != null ? { x: host.x, y: host.y } : {}), ...faceOf(host) });
    for (const o of host.sess.values()) if (o !== se && o.joined) await toSess(se, 'gl:who', whoBody(o));
    await toSess(se, 'gl:who', whoBody(se));   // what the host calls you ("Planted by" on your own things)
  }
  const whoBody = (o, on = true) => ({ w: o.w, n: o.name, ...(o.a ? { a: o.a } : {}), ...(o.g ? { g: o.g } : {}), ...(o.pet ? { pet: o.pet } : {}), lv: o.lv, on, ...(o.x != null ? { x: o.x, y: o.y } : {}), ...faceOf(o) });
  const others = (se) => [...host.sess.values()].filter(o => o !== se && o.joined);
  /**
   * How someone looks, and "tell me everything". The first one is them arriving. One with a new look (new clothes) goes to the others, and nothing else happens.
   * One with the same look is someone who may have missed things (back after a dropped connection, a reloaded page): who is here and the whole garden again, without anyone seeing a thing.
   */
  /** (move360) The way someone faces and walks, as the whole-state messages carry it (gl:who, the roster, the page's list): h in sixteenths, gt w/r/c. */
  const faceOf = (o) => ({ ...(Number.isInteger(o.h) ? { h: o.h } : {}), ...(o.gt ? { gt: o.gt } : {}) });
  const takeFace = (o, b) => { if (Number.isInteger(b.h) && b.h >= 0 && b.h < 16) o.h = b.h; if (b.gt === 'w' || b.gt === 'r' || b.gt === 'c') o.gt = b.gt; else if (b.g === 'w' || b.g === 'r' || b.g === 'c') o.gt = b.g; };
  async function onMe(msg, f, se) {
    const b = msg.b, a = isObj(b.a) ? b.a : null, g = isObj(b.g) ? b.g : null, pet = isObj(b.pet) ? b.pet : null, sameLook = JSON.stringify([a, g, pet]) === JSON.stringify([se.a, se.g || null, se.pet]);
    se.a = a; se.g = g; se.pet = pet; se.pt = b.pt === 1;
    const placed = se.x != null;   // (their first gl:me, sent by their server on arriving, has no place: the page's next one says where they stand)
    if (Number.isFinite(b.x)) { se.x = b.x; se.y = b.y; }
    takeFace(se, b);
    const was = se.joined;
    se.joined = true;
    if (!was) lastKeep(f.id, true).catch(() => {});
    const ev = { k: 'join', f: f.id, w: se.w, n: se.name, a: se.a, g: se.g, pet: se.pet, lv: se.lv, x: se.x, y: se.y, ...faceOf(se), again: was };
    if (was && !sameLook && b.cl === 1) {   // (new clothes and nothing else, and they say so themselves. It used to be guessed from the look alone: a page opened anew that looked a little different was told of nobody, and got no garden)
      for (const o of others(se)) await toSess(o, 'gl:who', whoBody(se));
      tell({ ...ev, lookOnly: true });
      return;
    }
    await roster(se);
    if (!was || !sameLook || (!placed && se.x != null)) for (const o of others(se)) await toSess(o, 'gl:who', whoBody(se));   // (and once their place is first known, so the others' copies stand there too)
    tell(ev);
  }
  /** A walk: the host's page knows the garden, so it works out the way round the beds and tells everyone (hostSend 'go'), the walker too. */
  async function onGo(msg, f, se) {
    se.x = msg.b.x; se.y = msg.b.y; takeFace(se, msg.b);   // (move360) kept on the session: whoever joins or comes back later is told it whole (whoBody)
    tell({ k: 'go', w: se.w, x: se.x, y: se.y, ...(Number.isInteger(msg.b.h) ? { h: msg.b.h } : {}), ...(msg.b.g ? { g: msg.b.g } : {}), ...(msg.b.kw === 1 ? { kw: 1 } : {}), ...(Number.isInteger(msg.b.t) ? { t: msg.b.t, ...(msg.b.v ? { v: msg.b.v } : {}) } : {}), ...(FLOOR_AT.test(msg.b.fl || '') ? { fl: msg.b.fl } : {}) });
  }
  const emOk = (c, e) => (c === 'em' ? GL_EMOTES.includes(e) : c === 'say' ? GL_PHRASE_IDS.includes(e) : c === 'do' ? GL_TOGETHER.includes(e) : false);
  async function onEm(msg, f, se) {
    const b = msg.b;
    if (!emOk(b.c, b.e)) { refuse('emote'); return; }
    const body = { w: se.w, c: b.c, e: b.e, ...(b.to != null ? { to: b.to } : {}), ...(b.x != null ? { x: b.x, y: b.y } : {}) };
    for (const o of others(se)) await toSess(o, 'gl:em', body);
    tell({ k: 'em', ...body });
  }
  /** Something one person did that the others can see (a pet's trick, a line cast, a catch held up): checked against the tables, then told to everyone else and to the host's page. Nothing changes in the garden. */
  async function onFx(msg, f, se) {
    const { s, q, ...b } = msg.b;
    if (glFxOk(b) || glFxHostOnly(b)) { refuse('fx'); return; }   // (a guest cannot say what only the host decides)
    const body = { ...b, w: se.w };
    // (2.74.1) whose line a pull on the second line is for stays (a slot number, nothing more): without it the host's reel never heard the
    // helper's pulls ('Kit has the second line' never showed). Every other fx goes without a 'to'.
    if (!(b.c === 'fish' && b.e === 'help' && Number.isInteger(b.to) && b.to >= 0 && b.to < GL_PEOPLE)) delete body.to;
    if (!glFxToHost(b)) for (const o of others(se)) await toSess(o, 'gl:fx', body);   // (a claim or a poke goes to the host alone)
    tell({ k: 'fx', ...body });
  }
  /** Where a guest's companion is (2.32): checked against the table (a guest has no pack), told to everyone else and to the host's page. Nothing changes in the garden. */
  /** What a guest is doing (gl:dg): checked, then on to everyone else here and to the host's page. */
  async function onDg(msg, f, se) {
    const { s, q, ...b } = msg.b;
    if (glDoingOk(b)) { refuse('dg'); return; }
    const body = { ...b, w: se.w };
    for (const o of others(se)) await toSess(o, 'gl:dg', body);
    tell({ k: 'dg', ...body });
  }
  /** Loose things a guest has touched (gl:ph): only what is its own, on to everyone else and to the host's page. */
  async function onPh(msg, f, se) {
    const { s, q, j, ...b } = msg.b;
    if (glPhOk(b, se.w)) { refuse('ph'); return; }
    const body = { ...b, w: se.w };
    for (const o of others(se)) await toSess(o, 'gl:ph', body);
    tell({ k: 'ph', ...body });
  }
  async function onPp(msg, f, se) {
    const { s, q, ...b } = msg.b;
    if (glPpOk(b, false)) { refuse('pp'); return; }
    const body = { ...b, w: se.w };
    for (const o of others(se)) await toSess(o, 'gl:pp', body);
    tell({ k: 'pp', ...body });
  }
  /** A guest's word about a trade (2.29): the level, then the tables, then the host's page, which is the referee. Nobody else hears it: the page answers each person for themselves, so no guest learns another's friend id. */
  async function onTr(msg, f, se, perm) {
    const { s, q, ...b } = msg.b;
    if (!glAtLeast(perm.lv, GL_TRADE.lv)) { refuse('level'); await toSess(se, 'gl:tr', { w: 0, t: b.t, e: 'x', why: 'level' }); return; }
    const why = glTradeOk(b, false);
    if (why) { refuse('trade'); if (why === 'item' || why === 'rows') await toSess(se, 'gl:tr', { w: 0, t: b.t, e: 'x', why: 'item' }); return; }
    tell({ ...b, k: 'tr', f: f.id, w: se.w, lv: perm.lv });
  }
  async function onDo(msg, f, se, perm) {
    const b = msg.b;
    const why = glMayDo(perm.lv, b.t) || glIntentOk(b);
    if (why) {
      refuse(why === 'level' ? 'level' : 'intent');
      await toSess(se, 'gl:res', { i: b.i, w: se.w, t: b.t, ok: false, why });
      return;
    }
    const { s, q, ...clean } = b;
    tell({ ...clean, ik: clean.k, k: 'do', f: f.id, w: se.w, touch: perm.touch === true, share: perm.share, lv: perm.lv, n: se.name });   // (ik: a gift's kind of thing; k says what this event is)
  }
  async function onRtc(msg, f) { await rtc.heard(f.id, msg.b, { offers: false, hostTab: host.tab }); }
  async function onPing(msg, f, se) {
    if (msg.b.p === 0 || msg.b.p === 1) { se.gp = msg.b.p; tellList(true); }   // (their page is loading again, or back)
    const p = pageHas(se);
    if (se.joined) se.pSaid = p;
    await toSess(se, 'gl:ping', se.joined ? { p } : { p: 0 });   // (not joined: their hello was lost on the way. They say it again)
  }
  async function onBye(msg, f) {
    const b = msg.b;
    const se = host.sess.get(f.id);
    if (se && b.s === se.s) { await lastKeep(f.id, false).catch(() => {}); await endSession(f.id, null); return; }
    // (the room can close a moment before its last message is opened: a goodbye still says why)
    if (visit && visit.fid === f.id && b.why === 'again') { if (b.s === visit.s && visit.state === 'live') { visit.ticket = null; await stopVisitRoad(); startResume(visit); } return; }   // (their app does not know this session: knock again, and nobody on this screen goes anywhere)
    if (visit && visit.fid === f.id && b.s && (b.s === visit.s || b.s === visit.closedS)) {
      endResume(visit);
      await stopVisitRoad();
      visit.s = null; visit.state = 'look'; visit.why = b.why === 'home' ? 'home' : b.why === 'closed' ? 'closed' : b.why === 'budget' ? 'budget' : 'away'; visit.lv = 'none';
      visit.nextKnock = b.why === 'home' ? Infinity : b.why === 'budget' ? now() + 3600000 : now() + 30000;
      tell({ k: 'state', ...visitView() });
    }
  }
  async function checkSessions() {
    const fr = engine();
    if (!fr || (!host.sess.size && !host.tickets.size && !visit)) return;
    for (const id of [...host.sess.keys()]) { const f = await fr.friend(id).catch(() => null); if (!f || f.status !== 'friend') await endSession(id, 'home'); }
    for (const id of [...host.tickets.keys()]) { const f = await fr.friend(id).catch(() => null); if (!f || f.status !== 'friend') kickTicket(id); }
    if (visit) { const f = await fr.friend(visit.fid).catch(() => null); if (!f || f.status !== 'friend') { endResume(visit); await stopVisitRoad(); visit = null; tell({ k: 'state', visit: null }); } }
  }
  /** One person's visit is over. why: 'home' they were sent home, 'closed', 'away', 'budget', or null (they left). Their ticket is over with it: a socket they keep open holds no place. */
  async function endSession(id, why) {
    const se = host.sess.get(id);
    if (!se) return;
    host.sess.delete(id);
    if (why === 'home' || why === 'closed' || why === 'budget') lastKeep(id, false).catch(() => {}); else if (last && last.has(id)) last.set(id, now());
    if (why) { try { await out(id, 'gl:bye', { s: se.s, why }); } catch { /* live: never retried */ } }
    rtc.drop(id);
    kickTicket(id);
    if (se.joined) { for (const o of others(se)) { try { await toSess(o, 'gl:who', whoBody(se, false)); } catch { /* live */ } } tell({ k: 'leave', f: id, w: se.w, why: why || 'left' }); }
    if (!host.sess.size) { if (why && why !== 'away') closeRoom(); else roomEmpty(); }
  }
  /** The last guest went home by themselves, or I left my garden (a look at a task): the room stays open a while with nobody in it. A new one at each visit used up the twelve a relay opens for one host in an hour, and then nobody got in for a quarter of an hour. Whoever left is banned from it (kickTicket): back in only by a new knock. */
  function roomEmpty() {
    clearTimeout(host.emptyT); host.emptyT = 0;
    if (!host.link || !host.link.isOpen() || resting() || host.kicked.size >= ROOM_KICKS) { closeRoom(); return; }
    host.emptyT = setTimeout(() => { host.emptyT = 0; if (host.sess.size) return; if (host.knocking.size) roomEmpty(); else closeRoom(); }, ROOM_EMPTY_MS);
    if (host.emptyT.unref) host.emptyT.unref();
  }
  function closeRoom() { clearTimeout(host.emptyT); host.emptyT = 0; clearTimeout(host.againT); host.againT = 0; if (host.link) { const l = host.link; host.link = null; try { l.close(); } catch { /* gone */ } } host.nonce = null; host.roomId = null; host.peers.clear(); host.tickets.clear(); host.byIid.clear(); }
  /** The relay opens no more rooms for me just now (so many an hour): only my gate rests, not my own visits, and no longer than the relay's hour. Whoever I turned away meanwhile is told when it is over (tick). */
  function restGate() {
    host.restUntil = Math.min(now() + GL_BUDGET.restMs, (Math.floor(now() / 3600000) + 1) * 3600000 + 2000); host.roadNote = 'rest';
    log('info', `garden live: the relay opens no more rooms for this garden until ${new Date(host.restUntil).toISOString().slice(11, 16)} UTC`);
    tell({ k: 'road', note: 'rest' });
  }
  const gateRests = () => resting() || (host.restUntil || 0) > now();
  function closeRoomRoads(why) {
    closeRoom();
    if (visit && (visit.link || visit.resume) && !rtc.has(visit.fid)) { endResume(visit); stopVisitRoad().catch(() => {}); visit.s = null; visit.state = 'look'; visit.why = why === 'budget' ? 'budget' : 'rest'; visit.nextKnock = budget.restUntil; tell({ k: 'state', ...visitView() }); }
    tell({ k: 'budget', mode: mode(), rest: true });
  }

  // ─── The visitor's side ──────────────────────────────────────────────────
  async function knock() {
    if (!visit) return;
    const v = visit;
    v.tries = (v.tries || 0) + 1; v.lastKnock = now();
    if (!v.signer) v.signer = await newSigner();   // the key the room will know me by, for this visit only
    wakeRoad();   // (my own live connection may be down: their answer would then wait for the next read of my mailbox)
    try {
      const r = await out(v.fid, 'gl:knock', { v: v.v, ...glWorldFields(v), k: v.signer.key });
      // A knock that did not leave says so, instead of "no answer" (sendLive: failed / why). A knock that left clears it.
      v.unsent = r && !(r.sent > 0) && (r.failed > 0 || r.why) ? (r.why || 'post') : '';
    } catch { v.unsent = 'post'; }
  }
  /** Someone is waiting at a gate here (a host at home, a visitor who knocked): see to it that a knock or its answer can reach this computer now. */
  function wakeRoad() {
    const fr = engine();
    if (fr && fr.liveLink && typeof fr.liveLink.wake === 'function') Promise.resolve(fr.liveLink.wake()).catch(() => {});
  }
  async function onHi(msg, f) {
    const v = visit;
    if (!v || v.fid !== f.id || v.opening) return;
    if (msg.b.v !== v.v || !glSameWorld(msg.b,v)) { endResume(v); await stopVisitRoad(); v.s = null; v.lv = 'none'; v.state = 'look'; v.why = msg.b.v > v.v ? 'newer' : msg.b.v !== v.v ? 'old' : 'world'; tell({ k: 'state', ...visitView() }); return; }   // one try at a time: a host cannot hold this up by saying hello again
    v.opening = true;
    try {
      // the same session: a repeated hello, or new tickets for a visit that is going on. Nothing happens to the visit
      if (v.state === 'live' && v.s === msg.b.s) { v.lv = msg.b.lv; v.touch = msg.b.touch === true; if (msg.b.r) v.ticket = msg.b.r; if (v.resume) await resumeTry(v); else if (!v.link && rtc.has(v.fid)) redial(v, 0); return; }
      await enterVisit(v, msg.b, f);
    } finally { v.opening = false; }
  }
  /** Dial the room with the ticket I hold. Throws when it does not take me. */
  async function dialRoom(v) {
    const fr = engine(), route = await fr.liveLink.routeOf(v.fid), t = v.ticket;
    if (!route || !route.origin || !route.ed || !v.signer || !t) throw Object.assign(new Error('no way there'), { why: 'route' });
    const id = await roomIdOf(route.ed, t.n);
    let link = null;
    link = await openRoomLink({
      origin: route.origin, signer: v.signer, id, auth: { host: route.ed, nonce: t.n, ticket: t.t, exp: t.e },
      onEnv: (env) => fr.receive(env, 'room', v.fid), onSent: spend,   // (only the host sends down this socket: anything else is not opened)
      onClosed: (code, why) => { if (visit === v && link && v.link === link) { v.link = null; roadDown(v, code, why); } },   // (one I closed or replaced says nothing about the visit)
    });
    if (visit !== v) { link.close(); return false; }
    await stopVisitRoad();
    v.link = link; v.road = rtc.has(v.fid) ? 'p2p' : 'relay';
    return true;
  }
  /** The socket went while I was in their garden. Being sent home or out of allowance is the end of it; anything else is a dropped connection, and I go on where I was. */
  function roadDown(v, code, why) {
    if (v.state !== 'live') return;
    if (why === 'kick' || code === 4429) {
      endResume(v);
      v.closedS = v.s; v.s = null; v.state = 'look'; v.lv = 'none'; v.why = why === 'kick' ? 'lost' : 'budget';
      // (a closed place in the room is not 'you were sent home': their app also closes it for somebody it has not heard from, a laptop that slept. Their own word for it, gl:bye 'home', comes with it and says so (onBye, closedS); without it I knock again)
      v.nextKnock = why === 'kick' ? now() + 3000 : now() + 3600000;
      tell({ k: 'state', ...visitView() });
      return;
    }
    if (rtc.has(v.fid)) { redial(v, 0, why === 'dead'); return; }   // (the pages talk straight to each other: nobody notices)
    startResume(v);
  }
  /** The room went while the pages are connected: it is the road back, so it is opened again without a word. A ticket that ran out is asked for again, now and then. */
  function redial(v, n, atOnce) {
    clearTimeout(v.redialT);
    v.redialT = setTimeout(async () => {
      const wanted = () => visit === v && v.state === 'live' && !v.resume && !(v.link && v.link.isOpen()) && rtc.has(v.fid);
      if (!wanted() || resting()) return;
      try {
        if (v.ticket && v.ticket.e > now() + 5000) { if (await dialRoom(v)) { rtc.mend(v.fid); return; } }
        else if (now() - (v.redialKnock || 0) > REDIAL_KNOCK_MS) { v.redialKnock = now(); await knock(); }
      } catch { /* later */ }
      if (wanted()) redial(v, n + 1);
    }, atOnce ? 50 : rtc.fast(v.fid) ? REDIAL_GAPS[Math.min(n, REDIAL_GAPS.length - 1)] : RESUME_GAPS[Math.min(n + 1, RESUME_GAPS.length - 1)]);   // (a dead socket: the relay itself is well, so nothing is waited for. The channel silent as well: this is the only way back, so it is tried every few seconds)
    if (v.redialT.unref) v.redialT.unref();
  }
  /**
   * A brief drop should not be seen: the page keeps everyone on screen ('live', why 'resume'), this dials again with the same ticket, and when it is back asks for what it missed (the same `gl:me`).
   * A ticket that ran out or a room that went gets a knock: the host keeps the session for the same visit and sends new tickets. Only after RESUME_MS does it say the connection was lost.
   */
  function startResume(v) {
    if (v.resume || v.state !== 'live') return;
    rtc.close(v.fid);
    v.resume = { at: now(), n: 0, t: 0, knockAt: 0 };
    stats.drops = (stats.drops || 0) + 1;
    v.why = 'resume';
    tell({ k: 'state', ...visitView() });
    wakeRoad();
    resumeLater(v);
  }
  function endResume(v) { if (v && v.resume) { clearTimeout(v.resume.t); v.resume = null; } }
  function resumeLater(v) {
    const R = v.resume; if (!R) return;
    clearTimeout(R.t);
    R.t = setTimeout(() => { R.t = 0; resumeTry(v).catch(() => {}); }, RESUME_GAPS[Math.min(R.n, RESUME_GAPS.length - 1)]);
    if (R.t.unref) R.t.unref();
  }
  async function resumeTry(v) {
    const R = v.resume;
    if (!R || visit !== v || v.state !== 'live' || R.busy) return;
    R.busy = true;
    try {
      R.n += 1;
      const fr = engine(), t = now();
      if (t - R.at > RESUME_MS) { endResume(v); await stopVisitRoad(); v.closedS = v.s; v.s = null; v.state = 'look'; v.why = 'lost'; v.nextKnock = t; tell({ k: 'state', ...visitView() }); return; }
      const direct = !!(fr && fr.liveLink && fr.liveLink.isDirect(v.fid));
      let back = direct || !!(v.link && v.link.isOpen()), dead = false;   // (only the channel between the pages went: the room is still there)
      if (!back && v.ticket && v.ticket.e > t + 5000) {
        try { back = await dialRoom(v); }
        catch (e) {
          dead = !!e && (e.why === 'forbidden' || e.why === 'not_member' || e.status === 403);   // (the room is someone else's now, or this key is banned: only the host can say)
          if (e && (e.status === 503 || (e.status === 429 && !e.why && !(e.retryAfter > 0 && e.retryAfter <= 30)))) { endResume(v); rest('relay'); return; }
        }
        if (visit !== v) return;
      }
      if (v.resume !== R) return;
      if (back) {
        endResume(v);
        v.road = direct ? 'direct' : 'relay'; v.why = ''; v.lastIn = now(); v.lastPing = 0;
        stats.resumed = (stats.resumed || 0) + 1;
        tell({ k: 'state', ...visitView() });
        await sendVisit('me', { ...(v.look || {}) });   // the same look: who is here and the whole garden again
        rtc.look(v.fid, true);
        return;
      }
      if ((dead || !v.ticket || v.ticket.e <= t + 5000 || R.n >= RESUME_KNOCK_TRY) && t - R.knockAt >= RESUME_KNOCK_MS) { R.knockAt = t; await knock(); }
      resumeLater(v);
    } finally { R.busy = false; }
  }
  async function enterVisit(v, b, f) {
    endResume(v);
    // (the session I had before a long drop, which the host kept: its counters go on, or everything I said would look like a replay)
    const same = b.s === v.s || b.s === v.closedS;
    if (!same) { rtc.drop(v.fid); v.q = 0; v.inQ = 0; v.inGo = 0; v.inMore = 0; v.gen = ++visitGeneration; v.seen = b.pg === 1 ? 0 : 1; }
    v.pg = b.pg === 1; v.meAt = now(); v.meN = 0; v.liveAt = now(); v.rounds = 0;
    v.v=b.v;v.wv = b.wv; v.lh = b.lh; v.s = b.s; v.lv = b.lv; v.w = b.w; v.touch = b.touch === true; v.snap = null;
    v.lastIn = now();
    await stopVisitRoad();
    const fr = engine();
    const direct = !!(fr.liveLink && fr.liveLink.isDirect(f.id));
    const look = (why, next) => { v.s = null; v.state = 'look'; v.why = why; if (next) v.nextKnock = next; if (visit === v) tell({ k: 'state', ...visitView() }); };
    if (!direct) {
      await loadBudget();
      if (resting()) { look(mode() === 'over' ? 'budget' : 'rest', budget.restUntil); return; }
      if (!b.r) { look('quiet', now() + 5000); return; }   // (they saw a direct link that I do not: it is coming up or going down, and the next knock settles it)
      const route = await fr.liveLink.routeOf(f.id);
      if (!route || !route.origin || !route.ed || !v.signer) { look('road'); return; }
      v.ticket = b.r;
      try {
        if (!await tried(() => dialRoom(v), () => visit === v)) return;
      } catch (e) {
        if (e && (e.status === 503 || (e.status === 429 && !e.why && !(e.retryAfter > 0 && e.retryAfter <= 30)))) rest('relay');   // (a room that refused me, full or banned, says nothing about the relay)
        v.roadN = (v.roadN || 0) + 1;
        log('info', `garden live: not into their room (${[e && e.code, e && e.status, e && e.why].filter(Boolean).join(' ')})`);
        look('road', now() + ROAD_AGAIN[Math.min(v.roadN - 1, ROAD_AGAIN.length - 1)]); knockThen(v);   // (a line that failed once is mostly there a moment later: a minute of 'no way there' after one bad moment read as 'we cannot connect any more')
        return;
      }
    } else v.road = 'direct';
    if (visit !== v) return;
    v.state = 'live'; v.why = ''; v.roadN = 0;
    tell({ k: 'state', ...visitView() });
    await sendVisit('me', { ...(v.look || {}) });
    rtc.look(v.fid, true);
  }
  async function onNo(msg, f) {
    if (!visit || visit.fid !== f.id || (visit.state === 'live' && !visit.resume)) return;
    endResume(visit); await stopVisitRoad();
    visit.s = null; visit.state = 'look'; visit.why = msg.b.why === 'old' && msg.b.v > (visit.v||GL_V) ? 'newer' : msg.b.why === 'budget' ? 'gate' : msg.b.why; visit.lv = 'none';
    visit.nextKnock = msg.b.why === 'budget' ? now() + 3 * 60000 : msg.b.why === 'ask' || msg.b.why === 'closed' || msg.b.why === 'away' ? now() + 60000 : msg.b.why === 'road' ? now() + ROAD_AGAIN[Math.min((visit.roadN = (visit.roadN || 0) + 1) - 1, ROAD_AGAIN.length - 1)] : now() + 120000;   // (road: their own room did not open just then)
    tell({ k: 'state', ...visitView() });
    if (visit.why === 'road') knockThen(visit);
  }
  /** No way there just now: the next knock comes when it is due, not at the next look at the clock after it (3 s apart). */
  function knockThen(v) {
    clearTimeout(v.thenT); if (!(v.nextKnock - now() < 20000)) return;
    v.thenT = setTimeout(() => { if (visit === v && v.state === 'look' && v.why === 'road' && !resting()) { v.state = 'knocking'; v.tries = 2; tell({ k: 'state', ...visitView() }); knock().catch(() => {}); } }, Math.max(0, v.nextKnock - now()) + 20);
    if (v.thenT.unref) v.thenT.unref();
  }
  /** A message from the garden I am visiting. */
  async function fromHost(msg, f) {
    const b = msg.b;
    if (!visit || visit.fid !== f.id || b.s !== visit.s) { refuse('no-session'); if (!visit || visit.fid !== f.id) await staleSession(f, b.s); return; }
    if (b.sq) { const v = visit; v.lastIn = now(); if (!await heal.take(v, v.s, b.sq, () => { if (visit !== v || v.s !== b.s) return; const { sq, ...rest } = b; return fromHostNow({ ...msg, b: rest }, f); })) refuse('replay'); return; }
    const lane = msg.k === 'gl:go' ? 'inGo' : msg.k === 'gl:re' ? 'inRe' : msg.k === 'gl:rtc' && GL_BESIDE.has(b.e) ? 'inMore' : 'inQ';   // (a walk's own counter, as in fromVisitor)
    if (!(b.q > (visit[lane] || 0))) { refuse('replay'); return; }
    visit[lane] = b.q; visit.lastIn = now();
    await fromHostNow(msg, f);
  }
  async function fromHostNow(msg, f) {
    const b = msg.b;
    const k = msg.k.slice(3);
    if (k === 'ping') { if ((b.p === 0 || b.p === 1) && visit.seen !== b.p) { visit.seen = b.p; visit.pg = true; visit.meAt = now(); visit.meN = 0; tell({ k: 'state', ...visitView() }); } return; }
    if (k === 're') { await heal.heard(visit, visit.s, b); return; }
    if (k === 'rtc') { await rtc.heard(f.id, b, { offers: true }); return; }
    if (k === 'lv') { visit.lv = b.lv; visit.touch = b.touch === true; tell({ k: 'state', ...visitView() }); return; }
    if (k === 'snap') {
      // A newer snapshot must never reuse an older one's chunks, even if both have the same size.
      if (b.n >= b.of) { visit.snap = null; refuse('snap'); return; }
      const sn = b.n === 0 ? { of: b.of, i: b.i || '', next: 0, at: now(), parts: [] } : visit.snap;
      if (!sn || sn.of !== b.of || sn.i !== (b.i || '') || sn.next !== b.n || now() - sn.at > 30000) { visit.snap = null; refuse('snap'); tell({ k: 'snap-missed' }); return; }
      sn.parts[b.n] = b.d;
      sn.next++;
      visit.snap = sn;
      if (sn.parts.filter(x => typeof x === 'string').length === b.of) {
        visit.snap = null;
        const whole = sn.parts.join('');
        if (whole.length > SNAP_MAX * 1.4) { refuse('snap'); return; }
        let o = null;
        try { o = JSON.parse(Buffer.from(whole, 'base64url').toString('utf8')); } catch { refuse('snap'); return; }
        const by = cleanBy(o && o.by);
        const clean = isObj(o) && isObj(o.g) ? liveGarden(o.g) : undefined;
        const snap = clean === undefined ? null : gardenSnapshotClean(clean);
        if (!snap) { refuse('snap'); return; }
        if (!glSameWorld(snap,visit)) { refuse('world'); endResume(visit); await stopVisitRoad(); visit.s = null; visit.state = 'look'; visit.why = 'world'; visit.lv = 'none'; tell({ k: 'state', ...visitView() }); return; }
        const part = o.p === undefined ? null : snapPart(o.p); if (o.p !== undefined && !part) { refuse('snap'); return; }
        if (part) tell({ k: 'snap', f: f.id, snap, part }); else tell({ k: 'snap', f: f.id, snap, by });
      }
      return;
    }
    const { s, q, ...rest } = b;
    tell({ ...rest, ik: rest.k, k });
  }
  /** "Who planted what" in a snapshot: {n: [names], r: [[kind 'p'|'d', x, y, name index]]}. */
  function cleanBy(by) {
    if (!isObj(by) || !Array.isArray(by.n) || !Array.isArray(by.r)) return { v: 1, n: [], r: [] };
    const n = by.n.slice(0, BY_NAMES_MAX).map(x => cleanLine(String(x || ''), 40));
    const r = [];
    for (const row of by.r.slice(0, 900)) { if (Array.isArray(row) && ['p', 'd', 'g'].includes(row[0]) && Number.isInteger(row[1]) && Number.isInteger(row[2]) && Number.isInteger(row[3]) && row[3] >= 0 && row[3] < n.length) r.push([row[0], row[1], row[2], row[3]]); }
    return { v: by.v === 2 ? 2 : 1, n, r };
  }
  async function stopVisitRoad() { if (visit && visit.link) { const l = visit.link; visit.link = null; try { l.close(); } catch { /* gone */ } } }
  function visitView() {
    if (!visit) return { visit: null };
    return { visit: { ver: ++viewVer, boot: BOOT, gen: visit.gen || 0, f: visit.fid, state: visit.state, why: visit.why || '', lv: visit.lv || 'none', w: visit.w ?? null, road: visit.state === 'live' ? visit.road : null, touch: visit.touch === true, seen: visit.state === 'live' && visit.seen !== 0, v:visit.v,wv:visit.wv,lh:visit.lh,mode: mode(), next: visit.state === 'look' && Number.isFinite(visit.nextKnock) && visit.nextKnock > now() ? visit.nextKnock : 0 } };
  }
  async function sendVisit(k, body) {
    if (!visit || visit.state !== 'live' || !visit.s) throw fail('NOT_LIVE', 'You are not in their garden just now.', 409);
    const v = visit, m = { s: v.s, q: (v.q || 0) + 1, ...body }; if (numbered('gl:' + k) && !fits('gl:' + k, m)) throw NOT_FIT();
    v.q = m.q; v.lastOut = now(); if (numbered('gl:' + k)) heal.number(v, v.s, 'gl:' + k, m);
    return inTurn(v, () => out(v.fid, 'gl:' + k, m));
  }

  // ─── What the pages ask for ──────────────────────────────────────────────
  const cleanLook = (look) => {
    const out_ = {};
    if (isObj(look)) {
      const c = checkBody('gl:me', { s: 'x', q: 1, ...(look.a ? { a: look.a } : {}), ...(look.g ? { g: look.g } : {}), ...(look.pet ? { pet: look.pet } : {}) });
      if (c && c.a) out_.a = c.a;
      if (c && c.g) out_.g = c.g;
      if (c && c.pet) out_.pet = c.pet;
      if (Number.isFinite(look.x) && Number.isFinite(look.y) && look.x >= 0 && look.x <= GARDEN_WORLD.cols && look.y >= 0 && look.y <= GARDEN_WORLD.rows) { out_.x = look.x; out_.y = look.y; }
      takeFace(out_, look); if (look.pt === 1) out_.pt = 1;
    }
    return out_;
  };
  /** The page says where it is. role 'host': on my own garden. role 'visit': on friend `f`'s visit. A page that stops saying so is dropped by the tick. */
  async function here({ role, on, f, look, name, tab, was, hidden, v, wv, lh, sees }) {
    attach(); startTick();
    await load(); await loadBudget();
    const requested={wv,lh},protocol=glProtocolForWorld(requested);
    if (on && on !== 'release' && on !== 'gone' && (!glWorldSupported(requested)||!protocol||(v!==GL_V&&v!==protocol))) throw fail('WORLD_MISMATCH', 'Reload Freeflo before opening this island garden.', 409);
    if (role === 'host') {
      if(on&&on!=='release'){const current=await homeWorld();if(!current||!glSameWorld(requested,current))throw fail('WORLD_MISMATCH','This page does not match the saved physical Garden.',409);if(host.here&&!glSameWorld(host,requested))await hostLeave('world');host.v=protocol;host.wv=wv;host.lh=lh;}
      const lk = cleanLook(look), me = typeof tab === 'string' ? tab.slice(0, 24) : '';
      const lead = me === host.tab, free = !host.tab || now() - host.tabBeat > LEAD_MS || (!!was && was === host.tab) || !!host.leadAsk && now() - host.leadAsk > LEAD_ASK_MS && host.tabBeat < host.leadAsk;   // (was: this page before it was reloaded. leadAsk: the tab that has the garden was asked whether it is still there, and said nothing)
      if (lead && (on === 'release' || !on)) rtc.pageGone(false);
      if (on === 'release') { if (lead) { host.tab = ''; host.tabBeat = 0; host.hidden = false; for (const se of [...host.sess.values()]) sayPage(se); } return { host: hostView() }; }   // (a reload: the visit goes on, whoever says "here" next is the host)
      if (!on) { if (lead || !host.tab) { host.tab = ''; host.tabBeat = 0; await hostLeave('away'); } return { host: hostView(), lead }; }
      if (!lead && !free) { if (!host.leadAsk || host.tabBeat >= host.leadAsk) { host.leadAsk = now(); tell({ k: 'lead', tab: host.tab }); } return { host: hostView(), lead: false }; }   // (a browser that crashed or was closed hard never said goodbye: its garden stood empty for a minute and a half, the friend in it alone)
      host.leadAsk = 0;
      if (!lead) rtc.pageGone(false);   // (another tab hosts now: the channels were the old one's)
      host.tab = me; host.tabBeat = now();
      if (!lead) rtc.wake();   // (a page that can carry the channels is here: the visitors try now)
      host.sees = Array.isArray(sees) ? new Set(sees.filter(w => Number.isInteger(w) && w > 0 && w < GL_PEOPLE)) : null;
      const back = !host.here;
      const same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null), lookChanged = host.here && (!same(lk.a, host.a) || !same(lk.g, host.g) || !same(lk.pet, host.pet));
      if (!host.here && host.refused.size) nudgeRefused();
      host.here = true; host.beat = now(); host.hidden = hidden === true; host.name = cleanLine(String(name || ''), 40) || host.name || 'Host';
      if (!host.sess.size) wakeRoad();   // (at home with the gate open: a knock must be able to reach this computer, whatever state its live connection is in)
      host.a = lk.a || null;
      host.g = lk.g || null;
      host.pet = lk.pet || null;
      if (lk.x != null) { host.x = lk.x; host.y = lk.y; }
      takeFace(host, lk);
      if (back) tellBack().catch(() => {});
      for (const se of [...host.sess.values()]) await sayPage(se);
      // (2.28: a change of clothes or of pet while people are here: they see it now, not at their next visit)
      if (lookChanged) for (const se of [...host.sess.values()]) if (se.joined) await toSess(se, 'gl:who', { w: 0, n: host.name || 'Host', ...(host.a ? { a: host.a } : {}), ...(host.g ? { g: host.g } : {}), ...(host.pet ? { pet: host.pet } : {}), lv: 'play', on: true }).catch(() => {});
      return { host: hostView(), lead: true };
    }
    if (role === 'visit') {
      if (!on) { await visitLeave(); return visitView(); }
      if (!fid(f)) throw fail('NOT_FOUND', 'That friend is not here any more.');
      const fr = engine();
      const friend = fr ? await fr.friend(f) : null;
      if (!friend || friend.status !== 'friend') throw fail('NOT_FOUND', 'That friend is not here any more.');
      if (visit && (visit.fid !== f || !glSameWorld(visit,requested))) await visitLeave();
      const lk = cleanLook(look);
      if (!visit && on === 'gone') return visitView();
      if (!visit) { visit = { v:protocol,wv,lh,fid: f, s: null, q: 0, inQ: 0, state: 'knocking', why: '', lv: 'none', beat: now(), tries: 0, look: lk }; knock().catch(() => {}); }
      else if (on === 'gone') { if (visit.state === 'live' && visit.s) { visit.gp = 0; sendVisit('ping', { p: 0 }).catch(() => {}); } rtc.pageGone(true); visit.hidden = false; visit.beat = Math.min(visit.beat, now() - BEAT_MS + BEAT_GONE_MS); }   // (the page is going away: unless it comes straight back, a reload, the visit is over)
      else { visit.beat = now(); visit.hidden = hidden === true; if (visit.gp === 0) { visit.gp = 1; rtc.wake(f); if (visit.state === 'live' && visit.s) sendVisit('ping', { p: 1 }).catch(() => { if (visit) visit.gp = 0; }); } if (Object.keys(lk).length) visit.look = lk; if (visit.state === 'look' && on === 'again') { visit.state = 'knocking'; visit.tries = 0; visit.rounds = 0; visit.nextKnock = 0; knock().catch(() => {}); } }
      return visitView();
    }
    throw fail('BAD', 'That is not a place in a garden.');
  }
  async function hostLeave(why) {
    host.here = false;
    for (const id of [...host.sess.keys()]) await endSession(id, why);
    if (why === 'away') { if (!host.emptyT) roomEmpty(); } else closeRoom();
    tell({ k: 'host', ...hostView() });
  }
  async function visitLeave() {
    if (!visit) return;
    const v = visit;
    endResume(v);
    if (v.state === 'live' && v.s) { try { await out(v.fid, 'gl:bye', { s: v.s, why: 'left' }); } catch { /* live */ } }
    await stopVisitRoad();
    const said = v.state === 'live' && v.s;
    clearTimeout(v.redialT); rtc.drop(v.fid);
    visit = null;
    // (said a second time by the mailbox: the road closes right behind the first, which was lost with it now and then, and I stood in their garden until they had not heard from me for a minute and a half. A copy names a session that is over: it does nothing)
    if (said) out(v.fid, 'gl:bye', { s: v.s, why: 'left' }).catch(() => { /* live */ });
  }
  function hostView() {
    return {
      here: host.here, road: host.link && host.link.isOpen() ? 'relay' : null, note: host.roadNote || '', restUntil: gateRests() ? Math.max(host.restUntil || 0, budget.restUntil || 0) : 0, mode: mode(),
      people: [...host.sess.values()].filter(x => x.joined).map(x => ({ f: x.fid, w: x.w, n: x.name, lv: x.lv, a: x.a, g: x.g, pet: x.pet, x: x.x, y: x.y, ...faceOf(x) })),
      knocks: [...host.knocks.entries()].filter(([, t]) => now() - t < 5 * 60000).map(([id]) => id),
      asks: doc ? Object.entries(doc.asks).filter(([, t]) => now() - t < 7 * 86400000).map(([id]) => id) : [],
    };
  }
  /** Everything the page wants to know (never a key, never a token). */
  async function view() {
    attach();
    const d = await refresh(); await loadBudget();
    return { on: !!engine(), v: GL_V, open: d.open, groupLook: d.groupLook, queueOn: d.queueOn, perms: d.perms, theirs: d.theirs, queue: await queueView(d), posts: Object.entries(d.posts).filter(([, p]) => !p.applied).map(([id, p]) => ({ id, ...p })), host: hostView(), ...visitView(), budget: { sent: budget.day === dayNow(now()) ? roomTotal() : 0, day: GL_BUDGET.day, thin: GL_BUDGET.thin, mode: mode(), resting: resting() }, stats: { ...stats }, p2p: rtc.view() };
  }
  /** What a page says about its channel to a friend's page (src/app/94-garden-live-8rtc.js). */
  const rtcPage = (b) => rtc.page(b);
  async function setPerm({ id, lv, touch, share }) {
    const fr = engine();
    if (!fid(id) || !fr) throw fail('NOT_FOUND', 'That friend is not here any more.');
    const f = await fr.friend(id);
    if (!f || f.status !== 'friend') throw fail('NOT_FOUND', 'That friend is not here any more.');
    if (lv !== undefined && !GL_LEVELS.includes(lv)) throw fail('BAD', 'That is not a level.');
    if (share !== undefined && !GL_SHARES.includes(share)) throw fail('BAD', 'That is not a way to share.');
    let wasLv = 'none';
    const d = await save((cur) => {
      const p = cur.perms[id] || { lv: 'none', touch: false, share: 'keeper' };
      wasLv = p.lv;
      if (lv !== undefined) { p.lv = lv; delete cur.asks[id]; }
      if (typeof touch === 'boolean') p.touch = touch;
      if (share !== undefined) p.share = share;
      cur.perms[id] = p;
    });
    const se = host.sess.get(id);
    if (se) {
      const p = d.perms[id];
      if (p.lv === 'none') await endSession(id, 'home');
      else { se.lv = p.lv; se.touch = p.touch; await toSess(se, 'gl:lv', { lv: p.lv, ...(p.touch ? { touch: true } : {}) }); for (const o of others(se)) await toSess(o, 'gl:who', whoBody(se)); }
    }
    if (d.perms[id].lv === 'none') kickTicket(id);
    host.knocks.delete(id);
    if (d.perms[id].lv !== wasLv) { await dropQueue(); tellTheirs(id, d.perms[id].lv, queueOpen(d)); }
    tell({ k: 'host', ...hostView() });
    return { perms: d.perms };
  }
  async function setPrefs({ open, groupLook, queue }) {
    const was = doc ? queueOpen(doc) : true;
    const d = await save((cur) => {
      if (typeof open === 'boolean') cur.open = open;
      if (typeof groupLook === 'boolean') cur.groupLook = groupLook;
      if (typeof queue === 'boolean') cur.queueOn = queue;
    });
    if (open === false) { for (const id of [...host.sess.keys()]) await endSession(id, 'closed'); }
    if (queueOpen(d) !== was) { await dropQueue(); for (const [id, p] of Object.entries(d.perms)) if (p.lv === 'help' || p.lv === 'play') tellTheirs(id, p.lv, queueOpen(d)); }
    tell({ k: 'host', ...hostView() });
    return { open: d.open, groupLook: d.groupLook, queueOn: d.queueOn };
  }
  const sessFor = (to) => {
    if (to === 'all') return [...host.sess.values()].filter(x => x.joined);
    const se = host.sess.get(to);
    return se ? [se] : [];
  };
  /** The host's page: tell one person or everyone there. */
  function hostSend(input) {
    // One complete snapshot precedes the next change. Interleaving a delta between its chunks would overwrite that delta when the snapshot finished.
    const send = () => hostSendNow(input), pending = (host.sendTurn || Promise.resolve()).then(send, send);
    host.sendTurn = pending.catch(() => {});
    return pending;
  }
  async function hostSendNow({ to = 'all', k, body, tab }) {
    if(host.here&&!await hostWorldCurrent())throw fail('WORLD_MISMATCH','The saved Garden changed; open its current physical world before hosting.',409);
    if (!host.here) throw fail('NOT_LIVE', 'You are not in your garden just now.', 409);
    if (typeof tab === 'string' && tab !== host.tab) throw fail('NOT_HOST', 'Your garden is hosted in another tab.', 409);   // one tab speaks for the garden
    const list = sessFor(to);
    if (k === 'go' && isObj(body) && Number.isFinite(body.x) && !body.w) { host.x = body.x; host.y = body.y; takeFace(host, body); }
    if (k === 'snap') {
      // the page's whole garden, checked and cut into pieces
      if (!isObj(body.g) || liveGarden(body.g) === undefined) throw fail('BAD', 'That garden does not fit its shape.');
      if (!glSameWorld(body.g,host)) throw fail('WORLD_MISMATCH', 'That garden uses another island layout.', 409);
      const by = cleanBy(body.by);
      const part = snapPart(body.p); if (body.p !== undefined && !part) throw fail('BAD', 'Those are not parts of a garden.');
      const cut = (o) => { const text = Buffer.from(JSON.stringify(o), 'utf8').toString('base64url'), of = Math.max(1, Math.ceil(text.length / SNAP_CHUNK)); if (text.length > SNAP_MAX * 1.4) throw fail('BAD', 'That garden is too big to send.'); if (of > 16) throw fail('BAD', 'That garden is too big to send in one update.'); return { text, of, i: newSid() }; };
      const some = () => { const g = { plants: [], decor: [] }; for (const k of [...SNAP_BASE, ...part]) if (Object.hasOwn(body.g, k)) g[k] = body.g[k]; return cut({ g, p: part }); };   // (only what is new, for whoever said they take it so)
      let accepted = true, W = null, P = null; const whole = [];
      for (const se of list) {
        const inPart = !!part && se.pt === true, { text, of, i } = inPart ? P || (P = some()) : W || (W = cut({ g: body.g, by })); if (!inPart) whole.push(se.fid);
        for (let n = 0; n < of; n++) { const r = await toSess(se, 'gl:snap', { n, of, i, d: text.slice(n * SNAP_CHUNK, (n + 1) * SNAP_CHUNK) }); if (!r || !r.sent) { accepted = false; break; } }
      }
      return { n: list.length, of: (W || P || { of: 0 }).of, accepted, whole };
    }
    if (!['go', 'em', 'res', 'd', 'dr', 'fx', 'cr', 'fk', 'fs', 'sum', 'tr', 'goal', 'pp', 'ph', 'dg', 'us', 'cv', 'vn', 'fo', 'gr', 'co', 'tg'].includes(k) || !isObj(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'vn' && vnBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'dr' && !(Array.isArray(body.l) && gardenDropClean(body.l).length === body.l.length)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'co' && coBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'gr' && gcoBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'tg' && tahBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fo' && foBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'cv' && cvBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'us' && usBodyBad(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'em' && !emOk(body.c, body.e)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fx' && glFxOk(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'tr' && glTradeOk(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fs' && !(Array.isArray(body.l) && body.l.length <= 20)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fk' && !(Array.isArray(body.l) && body.l.length <= 16)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'cr' && !(Array.isArray(body.l) && body.l.length <= 8)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'goal' && glGoalOk(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'ph' && glPhOk(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'pp' && glPpOk(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'dg' && glDoingOk(body)) throw fail('BAD', 'That is not something a garden says.');
    const b = k === 'go' || k === 'em' || k === 'fx' || k === 'tr' || k === 'pp' || k === 'ph' || k === 'dg' ? { w: 0, ...body } : body;
    let accepted = true;
    for (const se of list) { if (tooSoon(se, se.fid, k, b)) continue; const r = await toSess(se, 'gl:' + k, b); if (!r || !r.sent) accepted = false; }
    return { n: list.length, accepted };
  }
  async function visitSend({ k, body, f, gen, boot }) {
    if (f !== undefined && (!visit || f !== visit.fid || gen !== undefined && gen !== (visit.gen || 0) || boot !== undefined && boot !== BOOT)) throw fail('NOT_LIVE', 'That visit has ended. Open the garden again.', 409);
    if (!['go', 'em', 'do', 'me', 'fx', 'tr', 'pp', 'ph', 'dg', 'dz', 'us', 'cv', 'vn', 'fo', 'gr', 'co', 'tg'].includes(k) || !isObj(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'vn' && vnBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'cv' && cvBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'us' && usBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'dg' && glDoingOk(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'co' && coBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'gr' && gcoBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'tg' && tahBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fo' && foBodyBad(body, true)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'fx' && (glFxOk(body) || glFxHostOnly(body))) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'tr' && glTradeOk(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'ph' && glPhOk(body)) throw fail('BAD', 'That is not something a garden says.');
    if (k === 'pp' && glPpOk(body, false)) throw fail('BAD', 'That is not something a garden says.');
    if (visit && tooSoon(visit, visit.fid, k, body)) return { sent: false, accepted: true };
    if (k === 'me' && visit) visit.look = cleanLook(body);   // (what this server says by itself after a break is the look they have now, not the one of the last beat)
    const result = await sendVisit(k, body), accepted = !!(result && result.sent);
    return { sent: accepted, accepted };
  }
  /** A durable post (a crop, something handed back): queued like any friend message until it arrives. */
  async function post({ to, id, why, i, d, items }) {
    const fr = engine();
    if (!fr || !fid(to) || !SAFE_ID_RE.test(id || '')) throw fail('BAD', 'That post has no address.');
    const body = { id, why, ...(i ? { i } : {}), ...(d ? { d } : {}), ...(items ? { items } : {}) };
    if (glPostOk(body)) throw fail('BAD', 'That post does not fit the tables.');
    const r = await fr.send(to, 'gl:post', body);
    stats.out['gl:post'] = (stats.out['gl:post'] || 0) + 1;
    return { sent: r ? r.sent : 0, queued: r ? r.queued : 0, gone: !r || !r.id };
  }
  async function onPost(msg, f) {
    const b = msg.b;
    if (glPostOk(b) || String(b.id).length > 54) { refuse('post'); return; }
    const key = f.id.slice(0, 8) + '_' + b.id;   // each friend's own ids: one friend cannot use up another's, and the same post twice is one
    let took = false;
    await save((cur) => {
      if (Object.hasOwn(cur.posts, key)) return false;
      const today = dayNow(now()), mine = Object.values(cur.posts).filter(p => p.f === f.id);
      if (mine.filter(p => !p.applied).length >= POSTS_WAITING || mine.filter(p => dayNow(p.at || 0) === today).length >= GL_CAPS.postsPerFriend) { refuse('post-cap'); return false; }
      cur.posts[key] = { f: f.id, why: b.why, ...(b.i ? { i: b.i } : {}), ...(b.d ? { d: b.d } : {}), ...(b.items ? { items: b.items } : {}), at: now() };
      took = true;
      return true;
    });
    if (took) tell({ k: 'post', id: key });
  }
  async function applied({ ids }) {
    const list = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && SAFE_ID_RE.test(x) && !FORBIDDEN.has(x)).slice(0, 200);
    await save((cur) => {
      let n = 0;
      for (const id of list) if (Object.hasOwn(cur.posts, id) && !cur.posts[id].applied) { cur.posts[id].applied = now(); n++; }
      // what was applied long ago goes (the ledger keeps it from applying twice)
      for (const [k, p] of Object.entries(cur.posts)) if (p.applied && now() - p.applied > 30 * 86400000) { delete cur.posts[k]; n++; }
      return n > 0;
    });
    return { n: list.length };
  }
  // ─── What waits for me ───────────────────────────────────────────────────
  // A friend with Help or Play did something on the saved copy while I was out. It waits here, by id, in the order it came. The checks are the ones every
  // intent has: the level they have now (permOf), the tables (glMayDo, glIntentOk), and when I open my garden my page runs each through _glhIntent with the same id.
  // What cannot wait any more goes back by the ordinary post (gl:post why: back): they lose nothing, once.
  const queueOpen = (d) => d.queueOn && d.open;
  const backPost = (to, i) => post({ to, id: 'b' + i + '0', why: 'back', i }).catch(() => { refuse('queue-back'); });
  const told = new Map();
  /** Tell a friend what they may do in my garden (by the mailbox, so they know when I am out). It only lets them try: I check every time. */
  /** (2.74.2) I have just come home: whoever knocked in the last few minutes and was told I was out hears my gate's level again now, and
   *  knocks at once (onTheirs), instead of at their next round a minute or more away. Only friends with Play or Help, as tellTheirs. */
  function nudgeRefused(rested = false) {
    const t = now();
    for (const [id, at] of [...host.refused]) {
      host.refused.delete(id);
      if (t - at > (rested ? GL_BUDGET.restMs + 60000 : 5 * 60000)) continue;
      // (coop2) the level as permOf reads it: a friend made by code or invite has no row in perms (full co-op is the default), so they were
      // never told, and waited a minute or more for their own next knock while you stood in your garden
      Promise.all([load(), permOf({ id })]).then(([d, p]) => { if (p && (p.lv === 'help' || p.lv === 'play')) out(id, 'gl:perm', { lv: p.lv, q: !!queueOpen(d) }).catch(() => {}); }).catch(() => {});
    }
  }
  function tellTheirs(id, lv, q) {
    const key = lv + '|' + (q ? 1 : 0);
    if (told.get(id) === key) return;
    told.set(id, key);
    out(id, 'gl:perm', { lv, q: !!q }).catch(() => { told.delete(id); });
  }
  async function onTheirs(msg, f) {
    await save((cur) => {
      const w = cur.theirs[f.id];
      if (w && w.lv === msg.b.lv && w.q === (msg.b.q !== false)) return false;
      cur.theirs[f.id] = { lv: msg.b.lv, q: msg.b.q !== false, at: now() };
      return true;
    });
    tell({ k: 'theirs', f: f.id });
    // They let me in (Play or Help at their gate) while I wait outside with no answer yet: knock again now, not at the next round a minute or more away
    if (visit && visit.fid === f.id && visit.state === 'look' && msg.b.lv !== 'none' && ['quiet', 'ask', 'unsent', 'away', 'lost', 'road', 'world', 'gate'].includes(visit.why) && !resting()) { visit.state = 'knocking'; visit.why = ''; visit.tries = 0; visit.nextKnock = 0; tell({ k: 'state', ...visitView() }); knock().catch(() => {}); }
    // (they are back: this is their word for it. Whatever I was waiting for, now is the time)
    else if (visit && visit.fid === f.id && msg.b.lv !== 'none' && !resting()) {
      if (visit.state === 'knocking' && now() - (visit.lastKnock || 0) > 1500) knock().catch(() => {});
      else if (visit.resume && now() - visit.resume.knockAt > 1500) { visit.resume.knockAt = now(); knock().catch(() => {}); }
      else if (visit.state === 'live' && !visit.resume) { visit.lastPing = now(); sendVisit('ping', {}).catch(() => {}); }   // (a session they no longer have is answered with 'again')
    }
  }
  async function onQueue(msg, f) {
    const b = msg.b, d = await refresh(), perm = await permOf(f),world=await homeWorld();
    const old = now() - b.at > GL_QUEUE.days * 86400000 || b.at > now() + 86400000;
    const why = !world||!glSameWorld(b,world) ? 'world' : !queueOpen(d) ? 'off' : glMayDo(perm.lv, b.t) || glIntentOk(b) || (old ? 'old' : '');
    if (why) { refuse('queue-' + (why === 'level' ? 'level' : 'other')); await backPost(f.id, b.i); return; }
    let took = false, over = false;
    await save((cur) => {
      const list = cur.queue[f.id] || [], today = dayNow(now()), day = cur.qd[f.id] && cur.qd[f.id].d === today ? cur.qd[f.id].n : 0;
      if (list.some(e => e.i === b.i)) return false;
      if (list.length >= GL_QUEUE.perFriend || day >= GL_QUEUE.perDay) { over = true; return false; }
      list.push({ ...glWorldFields(world), i: b.i, t: b.t, p: b.p, x: b.x, y: b.y, ...(b.r != null ? { r: b.r } : {}), at: b.at, got: now() });
      cur.queue[f.id] = list; cur.qd[f.id] = { d: today, n: day + 1 };
      took = true;
      return true;
    });
    if (over) { refuse('queue-cap'); await backPost(f.id, b.i); }
    if (took) tell({ k: 'queue', f: f.id });
  }
  /** What the host's page runs, with the level each friend has now (the gate shut or the switch off counts as none). */
  async function queueView(d) {
    const fr = engine(), rows = [];
    for (const [id, list] of Object.entries(d.queue)) {
      const f = fr ? await fr.friend(id).catch(() => null) : null;
      if (!f || f.status !== 'friend') continue;
      const p = await permOf({ id }), lv = queueOpen(d) ? p.lv : 'none';
      for (const e of list) rows.push({ f: id, ...e, lv, touch: p.touch === true, share: p.share });
    }
    return rows.sort((a, b) => a.at - b.at);
  }
  /** The page has saved what it did with these (done or refused). */
  async function queued({ ids }) {
    const list = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string').slice(0, 400);
    await save((cur) => {
      let n = 0;
      for (const x of list) {
        const [f, i] = x.split('.');
        if (!fid(f) || !Object.hasOwn(cur.queue, f)) continue;
        const keep = cur.queue[f].filter(e => e.i !== i);
        n += cur.queue[f].length - keep.length;
        if (keep.length) cur.queue[f] = keep; else delete cur.queue[f];
      }
      return n > 0;
    });
    return { n: list.length };
  }
  /** What a lowered level, a shut gate or the switch has made impossible goes back now, rather than waiting to be refused. */
  async function dropQueue() {
    // the level each friend really has (permOf's rule, levelIn): how they became friends and the group answer first, since save() cannot wait
    const was = await load(), how = new Map();
    for (const id of Object.keys(was.queue)) { const h = await friendHow({ id }); how.set(id, { h, g: h === 'group' && await inMyGroups(id, was) }); }
    const gone = [];
    await save((cur) => {
      for (const [id, list] of Object.entries(cur.queue)) {
        const k = how.get(id);
        if (!k && queueOpen(cur)) continue;   // (it came in a moment ago: the next look decides)
        const lv = queueOpen(cur) ? levelIn(cur, id, k.h, k.g).lv : 'none';
        const keep = list.filter(e => { if (!glMayDo(lv, e.t)) return true; gone.push([id, e.i]); return false; });
        if (keep.length) cur.queue[id] = keep; else delete cur.queue[id];
      }
      return gone.length > 0;
    });
    for (const [id, i] of gone) await backPost(id, i);
  }
  /** The visitor's page: this waits for them. */
  async function queueSend({ to, i, t, p, x, y, r, at, wv, lh }) {
    const fr = engine();
    if (!fr || !fid(to)) throw fail('BAD', 'That friend is not here any more.');
    const f = await fr.friend(to);
    if (!f || f.status !== 'friend') throw fail('NOT_FOUND', 'That friend is not here any more.');
    if (!glWorldSupported({ wv, lh })) throw fail('WORLD_MISMATCH', 'This saved garden uses another island layout.', 409);
    const body = { ...glWorldFields({wv,lh}), i, t, p, x, y, ...(Number.isInteger(r) ? { r } : {}), at: Math.floor(Number(at) || 0) };
    if (!GL_QUEUE.acts.includes(t) || glIntentOk(body)) throw fail('BAD', 'That does not fit the tables.');
    const res = await fr.send(to, 'gl:q', body);
    stats.out['gl:q'] = (stats.out['gl:q'] || 0) + 1;
    return { sent: !!(res && res.id), queued: res ? res.queued : 0 };
  }
  /** One tap: "may I do more?" It shows at their gate, now or when they are next there. */
  async function ask({ to }) {
    const fr = engine();
    if (!fr || !fid(to)) throw fail('BAD', 'That friend is not here any more.');
    const res = await fr.send(to, 'gl:ask', { v: GL_V });
    return { sent: !!(res && res.id) };
  }
  async function onAsk(msg, f) {
    let fresh = false;
    await save((cur) => {
      if (now() - (cur.asks[f.id] || 0) < 3600000) return false;
      cur.asks[f.id] = now(); fresh = true;
      return true;
    });
    if (fresh) tell({ k: 'knock', f: f.id });
  }

  /** Send someone home: their visit ends and their level goes to none (one tap on the host's side). */
  async function sendHome({ id }) { return setPerm({ id, lv: 'none' }); }

  async function forget(id) {
    if (!fid(id)) return;
    if (host.sess.has(id)) await endSession(id, 'home'); else kickTicket(id);
    if (visit && visit.fid === id) { endResume(visit); await stopVisitRoad(); visit = null; tell({ k: 'state', visit: null }); }
    host.knocks.delete(id);
    await save((cur) => {
      delete cur.perms[id]; delete cur.queue[id]; delete cur.qd[id]; delete cur.asks[id]; delete cur.theirs[id];   // (what waited for me is dropped; their page gives it back when it sees we are no longer friends)
      for (const [k, p] of Object.entries(cur.posts)) if (p.f === id) delete cur.posts[k];
    });
  }
  async function moved(from, to) {
    if (!fid(from) || !fid(to) || from === to) return;
    await save((cur) => {
      if (cur.perms[from]) { if (!cur.perms[to]) cur.perms[to] = cur.perms[from]; delete cur.perms[from]; }
      for (const p of Object.values(cur.posts)) if (p.f === from) p.f = to;
      if (cur.queue[from]) { cur.queue[to] = (cur.queue[to] || []).concat(cur.queue[from]); delete cur.queue[from]; }
      if (cur.theirs[from]) { cur.theirs[to] = cur.theirs[from]; delete cur.theirs[from]; }
      delete cur.asks[from]; delete cur.qd[from];
    });
    if (host.sess.has(from)) await endSession(from, 'away');
  }

  // ─── The tick: only while someone is in a garden ─────────────────────────
  let timer = null, lastBudgetWrite = 0, quietTicks = 0;
  function startTick() {
    if (timer) return;
    timer = setInterval(() => { tick().catch(() => {}); }, 3000);
    if (timer.unref) timer.unref();
  }
  let lastTick = 0;
  async function tick() {
    const t = now();
    if(host.here)await hostWorldCurrent();
    // This computer slept (a tick this late). Everybody here is as quiet as I was, and the sockets may be dead without saying so: nobody is counted as gone for that. They get a fresh look.
    if (lastTick && t - lastTick > SLEPT_MS) {
      stats.woke = (stats.woke || 0) + 1;
      host.beat = t; if (visit) { visit.beat = t; visit.lastIn = t; visit.lastPing = 0; }
      for (const se of host.sess.values()) se.lastIn = t;
      if (host.link) host.link.check(true);
      if (host.here) tellBack().catch(() => {});
      if (visit && visit.link) visit.link.check(true);
    }
    if (netChanged()) checkRoads();
    // (somebody is here by the relay alone: its silence is the only sign of a dead road, so it is asked after a few seconds of it. A ping wakes nobody there)
    if (host.link && [...host.sess.values()].some(se => se.joined && !rtc.fast(se.fid))) host.link.check(true, RELAY_SILENT_MS);
    if (visit && visit.link && visit.state === 'live' && !rtc.fast(visit.fid)) visit.link.check(true, RELAY_SILENT_MS);
    lastTick = t;
    // (the levels file is read again every 3 seconds while someone is here; with nobody but you in your garden a look every 15 seconds is enough: every knock and every message reads it again anyway)
    if (host.sess.size || (host.here && ++quietTicks % 5 === 0)) await refresh().catch(() => {});
    if (host.here && !host.sess.size && quietTicks % 4 === 0) wakeRoad();   // (every 12 s at home with nobody in: reopen a dropped live connection and read the mailbox)
    if (host.restUntil && t > host.restUntil) { host.restUntil = 0; if (host.roadNote === 'rest') host.roadNote = ''; tell({ k: 'host', ...hostView() }); if (host.here && host.refused.size) nudgeRefused(true); }   // (the gate has rested: who stood outside is told, and walks in)
    if (host.here && t - host.beat > (host.hidden ? BEAT_HIDDEN_MS : BEAT_MS)) { host.tab = ''; await hostLeave('away'); }
    for (const [id, se] of [...host.sess]) if (t - (se.lastIn || 0) > SESSION_MS) await endSession(id, null);
    for (const se of [...host.sess.values()]) await sayPage(se);
    tellList();
    if (visit) {
      if (t - visit.beat > (visit.hidden ? BEAT_HIDDEN_MS : BEAT_MS)) await visitLeave();
      else if (visit.state === 'knocking') {
        wakeRoad();   // (every tick while waiting for the answer: reopens my live connection if it dropped and reads my mailbox, at most every 4 s)
        if (t - (visit.lastKnock || 0) > 7000) {
          if (visit.tries >= 3) {
            // Nobody answered: the next round comes later each time (a relay may hold only so many messages from one person a day, and a knock is a message)
            const rounds = visit.rounds = (visit.rounds || 0) + 1, limited = visit.unsent === 'limit';
            visit.state = 'look'; visit.why = limited ? 'limit' : visit.unsent ? 'unsent' : 'quiet';
            visit.nextKnock = t + (limited ? 10 * 60000 : visit.unsent === 'post' && rounds < 6 ? 5000 : t - (visit.liveAt || 0) < WAS_LIVE_MS ? 20000 : [20000, 40000, 90000, 180000][Math.min(rounds - 1, 3)]);
            tell({ k: 'state', ...visitView() });
          }
          else await knock();
        }
      } else if (visit.state === 'live') {
        const fr = engine(), direct = !!(fr && fr.liveLink && fr.liveLink.isDirect(visit.fid));
        visit.liveAt = t;
        if (t - (visit.stateAt || 0) > LIST_MS) { visit.stateAt = t; tell({ k: 'state', ...visitView() }); }   // (the page hears it again and again: a word it missed is not missed for long)
        if (!visit.resume && visit.pg && visit.seen === 0 && visit.gp !== 0 && t - (visit.meAt || 0) > ME_AGAIN[Math.min(visit.meN || 0, ME_AGAIN.length - 1)]) { visit.meAt = t; visit.meN = (visit.meN || 0) + 1; try { await sendVisit('me', { ...(visit.look || {}) }); } catch { /* the next tick */ } }   // (in their garden, and their page has not got me: hello again)
        if (visit.resume) { /* resumeTry is on it */ }
        else if (visit.road === 'direct' && !direct && !visit.link) { visit.ticket = null; startResume(visit); }   // (a direct link went: the relay's room is the other road)
        else if (t - (visit.lastIn || 0) > HOST_QUIET_MS) { await stopVisitRoad(); startResume(visit); }           // (not even an answer to a ping: their app or this road has gone)
        else if ((t - (visit.lastIn || 0) > PING_QUIET_MS || t - (visit.lastOut || 0) > PING_OUT_MS) && t - (visit.lastPing || 0) >= PING_GAP_MS) { visit.lastPing = t; try { await sendVisit('ping', {}); } catch { /* the next tick */ } }
      } else if (visit.state === 'look' && visit.why === 'ask' && t - (visit.lastKnock || 0) < 120000 && !resting()) {
        // just knocked at a friend's gate who may be tapping "Let them in" now: keep the mailbox read (every 4 s at most), so their yes walks me in at once, not at the next knock a minute away
        wakeRoad();
        if (Number.isFinite(visit.nextKnock) && t > visit.nextKnock) { visit.state = 'knocking'; visit.tries = 2; await knock(); }
      } else if (visit.state === 'look' && Number.isFinite(visit.nextKnock) && t > visit.nextKnock && !resting()) {
        visit.state = 'knocking'; visit.tries = 2; await knock();   // (a later round is one knock: the first round already knocked three times)
      }
    }
    rtcKeep();
    if (p2p) {
      for (const [id, se] of host.sess) if (se.joined) rtc.look(id, false);
      if (visit && visit.state === 'live' && !visit.resume) rtc.look(visit.fid, true);
      await rtc.recheck();
    }
    if (budgetDirty && t - lastBudgetWrite > 60000) { budgetDirty = false; lastBudgetWrite = t; try { await writeJson(localFile, budget); } catch { /* the next one */ } }
    if (!host.here && !visit && !host.sess.size) { clearInterval(timer); timer = null; if (budgetDirty) { budgetDirty = false; try { await writeJson(localFile, budget); } catch { /* fine */ } } }
  }

  /** How the messages fared since this server started, for the play log: numbers and kinds, no friend and no words. */
  const net = () => ({ out: Object.values(stats.out).reduce((a, b) => a + b, 0), in: Object.values(stats.in).reduce((a, b) => a + b, 0), waited: stats.waited || 0, lost: stats.lost || 0, late: stats.healLate || 0, ask: stats.healAsk || 0, again: stats.healAgain || 0, gone: stats.healGone || 0, err: stats.healErr || 0, twice: stats.refused.replay || 0, lostBy: { ...(stats.lostBy || {}) }, refused: { ...stats.refused } });
  return { net, attach, view, here, setPerm, setPrefs, hostSend, visitSend, post, applied, sendHome, forget, queueSend, queued, ask, rtcPage, stats, file };
}
