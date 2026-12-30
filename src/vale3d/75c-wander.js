/* ============================================================
   WANDERERS: the creatures of 94-garden-life-*.js (robins, butterflies,
   hedgehogs, the fox) with bodies of their own. The game decides where
   they go and what they are about; here they stand on what is really
   under them, turn the way they go and do it. By what they are, never
   by place.
   ============================================================ */
{
/** What each one is: a visitor of 47-small.js, a pet's body in a wild coat, or an insect. s: how big beside you. */
const KIND = {
  robin: { v: 'robin', s: .52 }, 'blue-tit': { v: 'blue-tit', s: .46 }, blackbird: { v: 'blackbird', s: .62 }, mallard: { v: 'mallard', s: .8 }, hedgehog: { v: 'hedgehog', s: .72 }, squirrel: { v: 'squirrel', s: .74 }, rabbit: { v: 'rabbit', s: .8 }, frog: { v: 'frog', s: .5 }, fox: { v: 'fox', s: 1.05 }, bat: { v: 'pipistrelle', s: .7 }, 'next-door-cat': { v: 'garden-cat', s: .9 },
  hen: { p: { species: 'hen', a: '#9a4a26', b: '#c98440', c: '#3a2620', keep: 1, size: 1 }, s: .9 }, goose: { p: { species: 'goose', a: '#8f8578', b: '#d9d0c2', c: '#5e564c', keep: 1 }, s: 1.05 }, otter: { p: { species: 'otter' }, s: .95 }, 'black-cat': { p: { species: 'cat', a: '#1d1b22', b: '#2c2932', c: '#131218', keep: 1 }, s: .95 },
  'white-stag': { p: { species: 'fawn', marks: 'plain', a: '#f3efe6', b: '#ffffff', c: '#d8d0c0', keep: 1, size: 1.5, tune: Object.assign({}, V.DEER, { horns: 'royal' }) }, s: 1.12 },
  'cabbage-white': { b: 'cabbage-white', s: .62 }, 'peacock-butterfly': { b: 'peacock-butterfly', s: .66 }, 'red-admiral': { b: 'red-admiral', s: .66 }, brimstone: { b: 'brimstone', s: .62 }, honeybee: { b: 'honeybee', s: .3 }, bumblebee: { b: 'bumblebee', s: .4 }, ladybird: { b: 'ladybird', s: .26 }, dragonfly: { b: 'emperor-dragonfly', s: .66 }, moth: { b: 'kettle-moth', s: .55 }, firefly: { b: 'glow-worm', s: .3 }, snail: { b: 'banded-snail', s: .42 }, 'moon-moth': { b: 'moon-moth', s: 1.1 }
};
const ABOUT = { sleep: 'sleep', hide: 'sleep', peck: 'eat', dig: 'eat', sniff: 'eat', react: 'play', preen: 'sit' };
/** A friend's garden sends its creatures as numbers: what they are is kept with them. */
const ghosts = () => (typeof _glc !== 'undefined' && _glc.ghosts) || null, kindOf = (id) => { const m = /^life-(.+)-\d+$/.exec(id); if (m) return m[1]; const g = /^gl-cr-(\d+)$/.exec(id); if (!g) return ''; const q = _glc.ghosts && (_glc.ghosts.get(+g[1]) || _glc.ghosts.get(g[1])); return q ? q.c.def.id : ''; };
class Wanderer {
  constructor(s, id, K) {
    this.svg = s.svg; this.s = s; this.id = id; this.r = {}; this.h = K.b ? .25 : .5; this.bug = !!K.b;
    if (K.b) { this.b = V.bug(K.b); if (!this.b.root.parent) S.actors.add(this.b.root); } else this.b = K.v ? V.critter(K.v) : V.petFor(K.p);
    this.root = this.b.root; this.k = this.root.scale.x * (K.s || 1) * (K.b ? .66 : 1);   /* (an insect is an insect, not a kite) */ this.root.scale.setScalar(.001); this.y = null; this.c = null; this.big = 0;
  }
  draw(svg) { this.svg = svg; }
  at(x, y, lift) { this.p = [x, y, lift || 0]; }
  frame(dt, t) {
    if (!this.p) return; if (!this.c || this.c.S !== this.s) { this.c = null; if (typeof _gl !== 'undefined' && _gl.list) for (const c of _gl.list) if (c.S === this.s) { this.c = c; break; } if (!this.c && ghosts()) for (const g of ghosts().values()) if (g.c && g.c.S === this.s) { this.c = g.c; break; } }
    const c = this.c, [x, y, l] = this.p, r = motion(this.r, x, y, dt), air = c ? c.medium === 'air' && c.clip !== 'rest' && c.clip !== 'preen' && c.clip !== 'sleep' : l * LIFT > .1, wet = c && c.medium === 'water', g = V.stand(x, y, 0);
    // what is under it: a rail, a roof, a branch it has come down on; over it when it flies
    let top = null; if (l > 1 || air) { try { top = V.topOf(x, y); } catch (e) { top = null; } } let to = g + (air ? Math.max(l * LIFT, this.bug ? .35 : .5) : 0); if (top != null && top > g + .15) to = Math.max(to, top + (air ? .25 : 0)); if (this.y == null || Math.abs(this.y - to) > 6) this.y = to; this.y = lerp(this.y, to, 1 - Math.exp(-dt * (air ? 3 : 7)));
    this.big = lerp(this.big, c && c.fade != null ? clamp(c.fade, 0, 1) : 1, 1 - Math.exp(-dt * 6)); this.root.visible = this.big > .03 && !V.underground && !(this.bug && this.root.position.distanceTo(S.camera.position) < Math.min(1.6, S.cam.arm * .5)); this.root.scale.setScalar(Math.max(.001, this.k * this.big)); if (!this.root.visible) return;
    const pose = r.sp > .15 ? 'idle' : c ? ABOUT[c.clip] || 'idle' : 'idle', up = this.y - g;
    if (this.bug) this.b.set({ x, y, yaw: r.yaw, ground: g, lift: up, resting: !air && r.sp < .2 }); else this.b.set({ x, y, yaw: r.yaw, speed: r.sp, pose, ground: air || wet ? g : this.y, lift: air ? Math.max(.12, up) : 0 });
    this.b.frame(dt, t);
  }
  remove() { if (this.b.remove) this.b.remove(); S.actors.remove(this.root); }
}
/** Those that live under the raised things (94-garden-zz-8depth-5life.js): the dipper on its stone, bats by the arch, the crab on its pile. */
const UNDER = { dipper: { p: { species: 'wren', a: '#3a2a22', b: '#f6f2ea', c: '#2e221c', keep: 1, size: 1.15 }, s: .62, stone: 1 }, 'daubentons-bat': { v: 'pipistrelle', s: .6 }, 'velvet-crab': { p: { species: 'crab', a: '#5a4466', b: '#8a7492', c: '#2e2236', keep: 1 }, s: .5 } };
const wetStone = () => { const k = new Kit('stream-stone'); k.lump(.3, '#6e6a5e', { sx: 1.15, sy: .5, sz: .85, lump: .16, y: -.02 }); k.lump(.17, '#8f897a', { sx: 1.2, sy: .3, sz: .8, lump: .12, y: .1, x: -.03 }); k.lump(.12, '#57544a', { sx: 1.2, sy: .55, lump: .2, x: .27, z: .12, y: -.04 }); return V.mesh(k); };
class Lodger {
  constructor(s, id, K) { this.svg = s.svg; this.s = s; this.id = id; this.h = .4; this.r = {}; this.K = K; this.b = K.v ? V.critter(K.v) : V.petFor(K.p); this.root = new THREE.Group(); this.root.name = 'lodger ' + id; this.k = this.b.root.scale.x * K.s; this.b.root.scale.setScalar(this.k); S.actors.remove(this.b.root); this.root.add(this.b.root); if (K.stone) { this.rock = wetStone(); this.root.add(this.rock); } S.actors.add(this.root); }
  draw(svg) { this.svg = svg; }
  at(x, y, lift) { this.p = [x, y, lift || 0]; }
  frame(dt, t) {
    if (!this.p) return; this.root.visible = !V.underground; const [x, y, l] = this.p, q = this.s._lifeAt || {}, r = motion(this.r, x, y, dt), g = Math.max(V.stand(x, y, 0), V.waterY(x, y)), a = q.o && q.o.alpha != null ? q.o.alpha : 1, fly = l > 1;
    if (this.rock) this.rock.position.set(x, g, y * ZS); const bob = this.K.stone ? Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * .9) > 0 ? .035 : 0) : 0, y0 = g + (this.K.stone ? .13 - bob - (1 - a) * .3 : fly ? 0 : g > V.stand(x, y, 0) + .02 ? -V.draught(this.b) : -.02);
    this.b.root.visible = a > .05; this.b.root.scale.setScalar(this.k * Math.max(.05, Math.min(1, a * 1.4))); this.b.set({ x, y, yaw: r.sp > .15 || fly ? r.yaw : q.flip ? -.9 : .9, speed: r.sp, pose: 'idle', ground: y0, lift: fly ? Math.max(.2, l * LIFT) : 0 }); this.b.frame(dt, t); if (!fly && !this.K.stone && V.paddle) V.paddle(this, dt, x, y, r.sp, .13);
  }
  remove() { if (this.b.remove) this.b.remove(); S.actors.remove(this.root); }
}
const f0 = V.standFor; V.standFor = (s) => { const kd = kindOf(String(s.id || '')), K = KIND[kd]; const u = /^dpl-([^|]+)\|/.exec(String(s.id || '')); if (u && UNDER[u[1]]) try { return new Lodger(s, u[1], UNDER[u[1]]); } catch (e) { console.warn('[vale3d] lodger ' + u[1], e); } if (K) try { return new Wanderer(s, kd, K); } catch (e) { console.warn('[vale3d] wanderer ' + kd, e); } return f0(s); };
V.WANDER = KIND;
}
