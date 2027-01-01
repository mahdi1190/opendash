// tools/dup-names.mjs - names two files give to different things. The 3D world (src/vale3d) hangs its parts on one shared V, and the page's
// scripts (src/app) share one scope: a second `V.moment = ...` or a second `function gardenX()` quietly replaces the first.
// A file that wraps the old one (it reads the name before it sets it) is not a mistake.   node tools/dup-names.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url'; import { looked } from './looked.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = (d) => readdirSync(join(root, d)).filter(f => f.endsWith('.js')).sort().map(f => [f, readFileSync(join(root, d, f), 'utf8')]);
const esc = (s) => s.replace(/[$]/g, '\\$&'), strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[;{}\s])\/\/[^\n]*/g, '$1');
/* Read one by one and right: they wrap the earlier one through another name, or the earlier meaning is used only while the files are being read (V.mark, V.pose: landmarks and poses are told before 76-verbs.js). */
const KNOWN = new Set('pose mark setLight footing top standFor storyRooms storyRoom storyRoomsOff storyRoomIn actorBoxes nudge thing pocket toBag aim draw tick syncWorld'.split(' '));
let bad = 0; const seen = []; const say = (what, name, L) => { bad++; console.log(`${what} ${name}: ${L.join(', ')}`); };
{
  const at = new Map(); for (const [f, raw] of read('src/vale3d')) { const s = strip(raw), here = new Set(); for (const m of s.matchAll(/(^|[^\w$.])V\.([A-Za-z_$][\w$]*)\s*=\s*(?![=>])(?=(?:async\s*)?(?:function|\(|[A-Za-z_$][\w$]*\s*=>|\{))/g)) here.add(m[2]); for (const n of here) (at.get(n) || at.set(n, []).get(n)).push([f, s]); }
  seen.push([at.size, 'names on V']); for (const [n, L] of at) { if (L.length < 2) continue; const rest = L.slice(1).filter(([, s]) => { const first = s.search(new RegExp(`(^|[^\\w$.])V\\.${esc(n)}\\s*=[^=>]`)), reads = new RegExp(`(=|\\(|,|\\{|\\?|&&|\\|\\||return)\\s*V\\.${esc(n)}\\b(?!\\s*=[^=])`).test(s.slice(0, first + 1)) || new RegExp(`[\\w$]+\\s*=\\s*V\\.${esc(n)}\\b\\s*[;,]`).test(s); return !reads; }); if (rest.length && !KNOWN.has(n)) say('V.', n, L.map(q => q[0])); }
}
{
  const at = new Map(); for (const [f, raw] of read('src/app')) { const s = strip(raw); for (const m of s.matchAll(/^(?:async )?function\*? ([A-Za-z_$][\w$]*)/gm)) (at.get(m[1]) || at.set(m[1], []).get(m[1])).push(f + ':' + s.slice(0, m.index).split('\n').length); }
  seen.push([at.size, 'functions of the page']); for (const [n, L] of at) if (L.length > 1) say(new Set(L.map(q => q.split(':')[0])).size === 1 ? 'TWICE IN ONE FILE, the last one counts: function' : 'function', n, L);
}
{
  /* The shared world's names (coOn, coWorld) and the kinds of a round (withOn): the second one to come takes the first one's place, and the page only says so as it opens (4.13.0: the saw and the orchard's shortcuts were both 'sc'). Only what sets a rule (ok) counts: to listen to somebody else's rows is no mistake. */
  const at = new Map(); for (const [f, raw] of [...read('src/app'), ...read('src/vale3d')]) { const s = strip(raw); for (const m of s.matchAll(/(?<![\w$.])(?:(co)(?:On|World)|with(?:On))\(\s*(['"])([a-z][a-z0-9]*)\2/g)) { if (m[1] && !/^[\s\S]{0,160}?\bok\b\s*[(:]/.test(s.slice(m.index + m[0].length))) continue; const n = (m[1] ? 'the shared name ' : 'the round ') + m[3]; (at.get(n) || at.set(n, []).get(n)).push(f); } }
  seen.push([at.size, 'shared names and rounds']); for (const [n, L] of at) if (L.length > 1) say('TWO THINGS SHARE', n, L);
}
for (const [n, what] of seen) looked(n, what); console.log(bad ? `${bad} name(s) given twice` : 'no name given twice'); process.exit(bad ? 1 : 0);
