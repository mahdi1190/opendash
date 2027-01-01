/* A check that looked at nothing must not say that all is well (tools/door-check.mjs built none of 346 houses for weeks and praised their doors). Every check says
   how many things it looked at, and fails if that is none:
     looked(n, 'houses')                 prints it; ends the run with 1 at 0 (or under `least`)
     known(asked, all, 'rule')           ends the run with 1 if a name asked for does not exist: a slip of the pen finds no faults either
     ownWorld(TMP, stamp, given)         the drawn world of THIS copy in this very state; never whichever was made last, that may be another copy's
   (written straight out: a run that ends at once would lose its last line in a pipe) */
import fs from 'node:fs'; import path from 'node:path';
const end = t => { fs.writeSync(1, t + '\n'); process.exit(1); };
export const looked = (n, what, least = 1) => { if (!(n >= least)) end(`NOTHING CHECKED: looked at ${n} ${what}${least > 1 ? ', expected ' + least + ' at least' : ''}`); console.log(`looked at ${n} ${what}`); return n; };
export const known = (asked, all, what) => { const no = asked.filter(a => !all.includes(a)); if (no.length || !asked.length) end(`NOTHING CHECKED: no such ${what}: ${no.join(', ')}. There are: ${all.join(', ')}`); };
export const ownWorld = (TMP, stamp, given) => { const own = path.join(TMP, 'world-' + stamp()); if (given) { if (path.basename(path.resolve(given)) !== path.basename(own)) console.log(`(a world of another state of the code than this copy: ${given})`); return given; } if (!fs.existsSync(path.join(own, 'done'))) end('NOTHING CHECKED: this state of the code is not put together yet (node tools/world-check.mjs does it), or name one with --dir'); return own; };
