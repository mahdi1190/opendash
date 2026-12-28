/* ============================================================
   VENUE GAMES, the rules nobody may break. Pure: lib/friends/live.mjs runs this very file too, so nothing here may touch the page.
     VENUE_GAMES   one row a game: name, how many play, what it is worth, how the record is read
     vnBodyBad(body, toHost)   '' or why a gl:vn message is refused. Whole numbers and ids only, never words.
   A gl:vn body is { v: { e, i, ... } }:
     to the host   open {i,g,u,n: 0 no villagers}   join {i}   ready {i,n}   leave {i}   act {i,r,k,a}
     from the host state {i,g,u,r,ph,q,s,t,l,b}   go {i,r,q,w,k,a,z}   see {i,r,k,a} (for one friend's eyes)   stop {i}
     i which table or lane ('bowling:1')   g the game   u the choice made at the start   r the round (its seed)   q how many moves so far   s whose turn (seat)
     t how long the phase has lasted (ms)   l the seats [[slot or -1, villager, ready, score, extra], ...]   b the game's own numbers
   ============================================================ */
const VN = Object.freeze({ dayCap: 60, seats: 8, ints: 140, args: 12, beat: 4000, gone: 18000, idle: 25000, result: 14000, first: 10000 });
const VENUE_GAMES = Object.freeze({
  bowl: { name: 'Bowling', icon: 'circle-dot', max: 4, fill: 1, best: 'most', unit: 'points', opts: [[5, 'Five frames'], [10, 'Ten frames']], pay: [3, 9] },
  draughts: { name: 'Draughts', icon: 'grid-3x3', max: 2, fill: 1, best: 'wins', unit: 'wins', opts: [[1, 'A gentle game'], [3, 'A proper game'], [5, 'A hard game']], pay: [3, 9] },
  dice: { name: 'Tumbledown', icon: 'dice-5', max: 4, fill: 1, best: 'most', unit: 'in one go', opts: [[3000, 'To 3,000'], [6000, 'To 6,000']], pay: [3, 8] },
  cards: { name: 'Fox and Lantern', icon: 'spade', max: 5, fill: 2, best: 'most', unit: 'points', opts: [[1, 'One deal'], [2, 'Two deals']], pay: [3, 8], live: 1 },
  dance: { name: 'The dance', icon: 'music', max: 2, fill: 1, best: 'most', unit: 'points', opts: [[0, 'The Lamplighters’ Waltz'], [1, 'Quayside Reel'], [2, 'Slow Boat Tango']], pay: [3, 9], coop: 1, live: 1 },
  cafe: { name: 'The lunch hour', icon: 'coffee', max: 4, fill: 0, best: 'most', unit: 'taken', opts: [[1, 'A quiet morning'], [2, 'The lunch hour'], [3, 'Market day']], pay: [3, 10], coop: 1, live: 1 },
  boules: { name: 'Petanque', icon: 'target', max: 4, fill: 1, best: 'wins', unit: 'wins', opts: [[7, 'First to 7'], [13, 'First to 13']], pay: [3, 9] },
  football: { name: 'Football', icon: 'goal', max: 6, fill: 3, best: 'wins', unit: 'wins', opts: [[120, 'Two minutes'], [240, 'Four minutes']], pay: [3, 9], live: 1 },
  shy: { name: 'The coconut shy', icon: 'target', max: 4, fill: 1, best: 'most', unit: 'points', opts: [[0, 'A round']], pay: [2, 6] },
  hoopla: { name: 'Hoopla', icon: 'circle', max: 4, fill: 1, best: 'most', unit: 'points', opts: [[0, 'A round']], pay: [2, 6] },
  striker: { name: 'The high striker', icon: 'hammer', max: 4, fill: 1, best: 'most', unit: 'points', opts: [[0, 'Three blows']], pay: [2, 6] },
  skate: { name: 'Lantern run', icon: 'snowflake', max: 6, fill: 2, best: 'most', unit: 'points', opts: [[60, 'A minute'], [120, 'Two minutes']], pay: [3, 8], live: 1 },
  stage: { name: 'Put on a scene', icon: 'drama', max: 4, fill: 0, best: 'most', unit: 'applause', opts: [[0, 'The Lost Hat'], [1, 'A Storm at Sea'], [2, 'The Balcony']], pay: [3, 9], coop: 1, live: 1 },
  quiz: { name: 'Quiz night', icon: 'circle-help', max: 6, fill: 3, best: 'most', unit: 'points', opts: [[6, 'Six questions'], [10, 'Ten questions']], pay: [3, 8], live: 1 },
  haggle: { name: 'Haggling', icon: 'scale', max: 1, fill: 0, best: 'most', unit: '% off', opts: [[0, 'A fair price']], pay: [2, 6] },
  auction: { name: 'The auction', icon: 'gavel', max: 6, fill: 3, best: 'most', unit: 'profit', opts: [[4, 'Four lots'], [6, 'Six lots']], pay: [3, 8], live: 1 },
  fitting: { name: 'Dress for it', icon: 'shirt', max: 4, fill: 0, best: 'most', unit: 'marks', opts: [[3, 'Three occasions'], [5, 'Five occasions']], pay: [3, 8], live: 1 },
  crowd: { name: 'Hide in the crowd', icon: 'users', max: 4, fill: 1, best: 'wins', unit: 'wins', opts: [[3, 'Best of three'], [1, 'One turn']], pay: [4, 10], live: 1, out: 1 },
  shift: { name: 'A shift', icon: 'briefcase', max: 2, fill: 0, best: 'most', unit: 'points', opts: [[1, 'Behind the bar'], [2, 'The bakery at dawn'], [3, 'Drive the tram'], [4, 'The harbour crane'], [5, 'The night watch']], pay: [3, 9], live: 1, out: 1 },
  snow: { name: 'Snow forts', icon: 'snowflake', max: 6, fill: 3, best: 'most', unit: 'hits', opts: [[1, 'On the same side'], [2, 'Against each other']], pay: [3, 9], live: 1, out: 1 },
  courier: { name: 'The courier’s round', icon: 'bike', max: 4, fill: 1, best: 'most', unit: 'in tips', opts: [[4, 'Race: four parcels'], [6, 'Race: six parcels'], [16, 'Share six between us']], pay: [4, 12], live: 1, out: 1, bike: 1 },
  regatta: { name: 'The regatta', icon: 'sailboat', max: 4, fill: 3, best: 'least', unit: 'seconds a lap', opts: [[2, 'Twice round'], [3, 'Three times round']], pay: [3, 9], live: 1 },
});
/* pl: something done out of doors that is no round (a bicycle under way, a snowball in the air, an evening called up): i 'play:0', k what, a its numbers; from the host w is whose. 94-garden-zz-9play-0core.js */
const VN_TO_HOST = Object.freeze({ pl: ['k', 'a'], open: ['g', 'u', 'n'], join: [], ready: ['n'], leave: [], act: ['r', 'k', 'a'] });
const VN_TO_ALL = Object.freeze({ pl: ['w', 'k', 'a'], state: ['g', 'u', 'r', 'ph', 'q', 's', 't', 'l', 'b'], go: ['r', 'q', 'w', 'k', 'a', 'z'], see: ['r', 'k', 'a'], stop: [] });
function vnBodyBad(body, toHost) {
  const v = body && body.v; if (!v || typeof v !== 'object' || Array.isArray(v)) return 'shape'; const T = toHost ? VN_TO_HOST : VN_TO_ALL; if (!Object.prototype.hasOwnProperty.call(T, v.e)) return 'e'; const F = T[v.e];
  if (typeof v.i !== 'string' || !/^[a-z][a-z0-9-]{0,23}:[0-9]{1,5}$/.test(v.i)) return 'i'; for (const k of Object.keys(v)) if (k !== 'e' && k !== 'i' && !F.includes(k)) return 'key';
  const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b, ints = (l, m) => Array.isArray(l) && l.length <= m && l.every(n => int(n, -32768, 32767));
  if ('g' in v && !Object.prototype.hasOwnProperty.call(VENUE_GAMES, v.g)) return 'g'; if ('u' in v && !int(v.u, 0, 32767)) return 'u'; if ('r' in v && !int(v.r, 0, 999999)) return 'r'; if ('z' in v && !int(v.z, 0, 999999)) return 'z'; if ('q' in v && !int(v.q, 0, 99999)) return 'q'; if ('n' in v && !int(v.n, 0, 1)) return 'n';
  if ('w' in v && !int(v.w, 0, VN.seats - 1)) return 'w'; if ('s' in v && !int(v.s, -1, VN.seats - 1)) return 's'; if ('t' in v && !int(v.t, 0, 3600000)) return 't'; if ('ph' in v && !['open', 'play', 'end'].includes(v.ph)) return 'ph'; if ('k' in v && !(typeof v.k === 'string' && /^[a-z]{1,8}$/.test(v.k))) return 'k';
  if ('a' in v && !ints(v.a, VN.args)) return 'a'; if ('b' in v && !ints(v.b, VN.ints)) return 'b'; if ('l' in v && !(Array.isArray(v.l) && v.l.length <= VN.seats && v.l.every(r => ints(r, 5) && r.length === 5))) return 'l';
  if (v.e === 'state' && !(v.g && v.ph && v.l && v.b)) return 'state'; if (v.e === 'go' && !(v.k && v.a && 'q' in v)) return 'go'; if ((v.e === 'act' || v.e === 'pl') && !(v.k && v.a)) return 'act'; if (v.e === 'open' && !v.g) return 'open'; return '';
}
/** What a round is worth to one player: place 0..n-1 (lower is better), n how many played, stars 0..3 for a game played together, friends true when another person played. */
function vnWorth(g, place, n, stars, friends) { const G = VENUE_GAMES[g]; if (!G) return 0; const [lo, hi] = G.pay, f = G.coop ? Math.max(0, Math.min(3, stars || 0)) / 3 : n > 1 ? 1 - place / (n - 1) : Math.max(0, Math.min(3, stars || 0)) / 3; return Math.round((lo + (hi - lo) * f) * (friends ? 1.5 : 1)); }
