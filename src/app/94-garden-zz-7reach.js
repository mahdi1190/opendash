/* ============================================================
   THE PEOPLE BESIDE YOU, and small things clicking needs (94-garden-zz-7touch.js):
     _grx                          where the pointer is on the page, and when it last moved (a throw, a seat and a crate go where you point)
     _grxIcon(row)                 a picture for a row, from what it says
     gardenFriendActRows(px, py)   a friend beside you: high five; gardenFriendRows(A, true) the rest (a hug, hands, a trade)
     gardenReachKey(ev, down)      the press of a button, or Enter, for the jobs that listen before anything else (milking, the spade, field work)
     gardenFolkAnswer(id, x, y)    a move done near someone gets an answer
   ============================================================ */
const _grx = { mx: 0, my: 0, mt: -1e9 };
/** A picture for a row, from what it says (so a new row anywhere has one with nothing to add). */
const GRX_ICONS = [[/^talk|^ask/i, 'message-circle'], [/knock/i, 'hand'], [/high five/i, 'hand'], [/hand/i, 'heart'], [/trade|swap/i, 'repeat'], [/give|gift/i, 'gift'], [/^go in|^go out|^in |door/i, 'log-in'], [/climb|ladder|go up/i, 'arrow-up'], [/go down|climb down/i, 'arrow-down'], [/sit|seat|bench|stool/i, 'armchair'], [/lie|cloud/i, 'cloud'], [/nap|sleep|bed/i, 'moon'], [/fish|rod/i, 'fish'], [/swim|paddle|splash|shower|falls/i, 'waves'], [/duck|bird|crumbs|owl/i, 'bird'], [/telescope|look out|lean/i, 'binoculars'], [/read|letter|board|notice|poster/i, 'scroll-text'], [/bell|ring /i, 'bell'], [/pump|drink|water/i, 'droplet'], [/coin|buy|prize|sale|shop/i, 'coins'], [/warm|fire|toast|light/i, 'flame'], [/photo|pose/i, 'camera'], [/fiddle|whistle|drum|squeeze|play .*(tune|music)|piano|band/i, 'music'], [/game|play|have a go|throw/i, 'gamepad-2'], [/boat|canoe|oars|sail|helm|push her/i, 'ship'], [/shake|tree|branch/i, 'trees'], [/hide/i, 'eye-off'], [/pick|collect|gather|take/i, 'shopping-basket'], [/snow/i, 'snowflake'], [/pet|belly|stick/i, 'paw-print'], [/dance|spin/i, 'party-popper'], [/wave/i, 'hand'], [/look|see|peer/i, 'eye'], [/cook|brew|kettle|tea/i, 'coffee'], [/dig/i, 'shovel'], [/open/i, 'package'], [/mend|build|make|craft/i, 'hammer']];
function _grxIcon(o) { if (o.icon) return o.icon; const w = _gaWords(o); for (const [re, n] of GRX_ICONS) if (re.test(w)) return n; return 'sparkle'; }
/** On the same floor as you, and out of doors as you are: someone in the cellar under your feet is not beside you. */
function gardenFriendHere(A) { try { return (A.pl || 0) === (GARDEN_MAP6 && typeof gardenLayer === 'function' ? gardenLayer() : 0) && (!A.rm || !!(typeof _grm !== 'undefined' && (_grm.on && _grm.R && _grm.R.id === A.rm || _ee.on && A.rm === 'back'))); } catch (e) { return true; } }
/** What you can do with a friend beside you: the first is a click on them, the rest are in the list of a right click. */
function gardenFriendRows(A, rest) {
  const n = A.n || 'your friend', R = (k, words, icon, run) => ({ key: 'friend:' + A.w + ':' + k, act: 'friend', words, icon, name: n, x: A.x, y: A.y, promptY: A.y - 2.2, pri: -0.35, run });
  if (!rest) return [R('five', 'High five ' + n, 'hand', () => gardenLiveHigh5(A))];
  return [R('hug', 'Give ' + n + ' a hug', 'heart', () => gardenBothDo('hug', A)), R('more', 'More with ' + n, 'users', () => gartEmoteWheel()), R('hold', gardenHandsWith(_glHandsMe(), A.w) ? 'Let go' : 'Hold hands', 'heart', () => gardenHandsTake(A)), R('trade', 'Trade', 'repeat', () => gardenLiveTradeOpen(A))];
}
function gardenFriendActRows(px, py) { if (typeof _gll === 'undefined' || !_gll.role) return []; const out = []; for (const A of _gll.actors.values()) if (A.w !== _glHandsMe() && Number.isFinite(A.x) && !A.stale && gardenFriendHere(A) && Math.hypot(A.x - px, (A.y - py) * 1.3) <= 3.4) { out.push(...gardenFishNetRows(A)); if (Math.hypot(A.x - px, (A.y - py) * 1.3) <= 2.6) out.push(...gardenFriendRows(A)); } return out; }
/** Milking, the spade and field work hear a press first (gardenWorldKey). True when one of them took it. */
function gardenReachKey(ev, down) {
  return !!(gardenSawKey(ev, down) || typeof gardenFishNetKey === 'function' && gardenFishNetKey(ev, down) || typeof gardenBeastKey === 'function' && gardenBeastKey(ev, down) || typeof gardenDigKey === 'function' && gardenDigKey(ev, down) || typeof gardenFarmKey === 'function' && gardenFarmKey(ev, down));
}

/* ---------- a move done near someone gets an answer ---------- */
/** What each move gets back: a few answers, the person and the move between them always choosing the same one, so every screen sees the same. */
const GRX_ANSWERS = Object.freeze({ wave: ['wave', 'wave', 'salute', 'wave'], beckon: ['think', 'point', 'shrug'], bow: ['bow', 'bow', 'salute'], salute: ['salute', 'bow', 'wave'], clap: ['bow', 'clap', 'shrug'], cheer: ['cheer', 'clap', 'cheer'], thumbs: ['thumbs', 'thumbs', 'shrug'], dance: ['dance', 'clap', 'jazz', 'facepalm'], twirl: ['clap', 'twirl', 'dance'], jazz: ['jazz', 'clap', 'facepalm'], waltz: ['waltz', 'bow', 'clap'], reel: ['reel', 'clap', 'dance'], robot: ['think', 'robot', 'facepalm'], airguitar: ['clap', 'jazz', 'airguitar', 'facepalm'], backflip: ['cheer', 'clap', 'startled'], handstand: ['clap', 'facepalm', 'cheer'], starjump: ['stretch', 'clap', 'think'], pressups: ['think', 'clap', 'stretch'], cry: ['beckon', 'shrug', 'think'], laugh: ['laugh', 'laugh', 'shrug', 'facepalm'], stamp: ['startled', 'shrug', 'think'], facepalm: ['shrug', 'laugh', 'facepalm'], shrug: ['shrug', 'think'], shh: ['shh', 'think'], think: ['think'], point: ['think', 'point'], kiss: ['facepalm', 'startled', 'wave'], playdead: ['startled', 'think', 'facepalm'], cold: ['cold'], startled: ['startled'] });
/** Someone at x, y (you, or a friend on their screen and yours) did a move: whoever is free nearby looks round and answers it. */
function gardenFolkAnswer(id, x, y) {
  const set = GRX_ANSWERS[id]; if (!set) return 0; const M = typeof _vfr !== 'undefined' && _vfr.on ? _vfr.V : typeof _vfg !== 'undefined' ? _vfg.V : null; if (!M) return 0; let n = 0; const now = performance.now();
  for (const [key, V] of M) { if (n >= 4 || !(V.S || V.drawn) || V.inside || V.drive || !Number.isFinite(V.x) || Math.hypot(V.x - x, (V.y - y) * 1.2) > 5.5 || V.path && V.path.length) continue; let h = 7; for (const c of key + id) h = (h * 31 + c.charCodeAt(0)) >>> 0; V.em = { word: set[h % set.length], t0: now + 420 + n * 260 + h % 240, until: now + 2900 + n * 260 + h % 240, x, y }; n++; }
  return n;
}
/** The card, panel or window that lies over the world and has the keys, or null. Any that calls itself a dialog, whoever made it. A room you are in is not one. */
function gardenCardOpen() {
  const now = performance.now(); if (now - (_grx.cardT || -99) < 60) return _grx.card && _grx.card.isConnected ? _grx.card : null; _grx.cardT = now; _grx.card = null; const box = _gw && _gw.box; if (!box) return null;
  for (const el of box.querySelectorAll('[role="dialog"],.us-cardwrap')) { if (el.hidden || el.matches('.ee-room,.grm-native-room,.gvb-event,.gll-trade,.gtsk-gauge,.sky-ui') || el.style.display === 'none' || el.closest('[hidden],.is-out')) continue; return (_grx.card = el); }
  return (_grx.card = document.querySelector('.modal-backdrop.is-open,.gd-guide,.cmdk.is-open'));
}
/** One way out of whatever you are doing, for a press and for Escape: up from a seat with your feet on the ground, down from a bicycle, off at the next stop, off the wall you hang on. */
function gardenActLeave() {
  if (typeof gardenClimbLetGo === 'function' && gardenClimbLetGo()) return true;
  const c = _ga.cur; if (c && !c.doing) { gartActStop(); _gw.path = []; _gw.then = null; return true; } if (c) { if (typeof gardenRestOn === 'function' && gardenRestOn() === c) gardenRestOff(c); else gartActStop(); return true; }
  if (_lp.r && _lp.r.kind === 'bike') { if (_lp.r.bike) _bkOff(); else _bkDown(); return true; } if (typeof gardenRiding === 'function' && gardenRiding()) return gardenRideKey(); if (typeof _gpx !== 'undefined' && _gpx.hold) return gardenPhysPut() !== false; if (_ga.carry) { gartActSetDown(); return true; } return false;
}
