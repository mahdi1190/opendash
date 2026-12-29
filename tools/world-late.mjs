/* What the game sets out by itself while it runs, for tools/strict-check.mjs: asked of the game's own makers, without a browser.
     late(dir) -> [{ kind, id, x, y (cells), turn, foot: [half wide, half deep], line? }]      kept in dir/late.json
   Seen: the digging signs of three days, the boards of land to build on, the plots with their ropes and boards, the bicycle racks, what lies about to be used.
   Not seen: finds, notes and guests that come and go near a player (sprites). */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { loadWorld } from './world-stand.mjs';
const ASK = `JSON.stringify((()=>{const out=[],put=(kind,id,x,y,turn,foot,more)=>out.push(Object.assign({kind,id:String(id),x,y,turn:turn||0,foot},more)),go=f=>{try{f()}catch(e){out.push({fault:String(e&&e.message)})}};
go(()=>{for(const day of ['2026-12-29','2026-12-30','2026-12-31'])for(let j=0;j<28;j++)for(let i=0;i<28;i++){const s=_gdigSquare(i,j,day);if(s&&!s.hidden)put('dig-'+s.look,day.slice(8)+'.'+s.key,s.x,s.y,-s.ry*57.2958,[.4,.4])}});
go(()=>{for(const t of _ulTowns())for(const s of _fosTown(t))put('fo-sale',s.id,s.x,s.y,s.turn,[.65,.15])});
go(()=>{_ctyPosts();_ctyGraph();for(const t of playTowns()){put('town-board',t.id,t.bx,t.by,0,[.78,.07]);const r=_bkRack(t);if(r)put('bike-rack',t.id,r.x,r.y,0,[.98,.3])}});
go(()=>{for(const s of gardenLandsForSale())put('land-plot',s.id,s.x,s.y,0,[.5,.1],{cells:s.cells})});
go(()=>{const L=[];for(const t of gardenActWorldBegin())_gawRowsOf(t,L);for(const r of L)if(!/slipway|sea-yard|seamark|canoe-landing/.test(r.kind))put('about-'+(r.art||r.paint||r.kind),r.id,r.x,r.y,0,[.3,.3])});
return out})())`;
export async function make(file) { const { IN } = await loadWorld(), L = JSON.parse(IN(ASK)); for (const q of L) if (q.fault) throw Error('a maker of the game failed: ' + q.fault); fs.writeFileSync(file, JSON.stringify(L)); return L; }
export async function late(dir) { const f = path.join(dir, 'late.json'), me = fs.statSync(fileURLToPath(import.meta.url)).mtimeMs; return fs.existsSync(f) && fs.statSync(f).mtimeMs > me ? JSON.parse(fs.readFileSync(f)) : make(f); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const L = await late(process.argv[2]), n = {}; for (const q of L) n[q.kind] = (n[q.kind] || 0) + 1; console.log(n); }
