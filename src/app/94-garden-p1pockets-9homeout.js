/* ============================================================
   YOUR HOUSE FROM OUTSIDE, in the 3D vale: E at the mailbox, the banner's pole and the builders' scaffold.
   Where they stand is V.homeSpots() (src/vale3d/78-home-out.js); what they do is the house's own pages.
   ============================================================ */
if (typeof p1Feature === 'function') p1Feature({
  id: 'home-out',
  rows(px, py, out) {
    const V3 = typeof Vale3D !== 'undefined' ? Vale3D : null, S = V3 && V3.homeSpots && V3.playing ? V3.homeSpots() : null; if (!S) return; const visit = typeof gpVisiting === 'function' && gpVisiting();
    const row = (k, p, words, run, pri) => { if (p && Math.hypot(p.x - px, (p.y - py) * .8) < 1.15) out.push({ key: 'home:' + k, src: 'home:' + k, act: 'home-' + k, words, x: p.x, y: p.y, promptY: p.y - 1.6, pri, run: () => { run(); return true; } }); };
    row('mail', S.mail, visit ? 'Look at their mailbox' : S.up ? 'Open the mailbox: there is post' : 'Open the mailbox', () => _hsPostOpen(), S.up ? .5 : .12);
    row('flag', S.flag, visit ? 'Look at their banner' : 'Paint your banner', () => _hsBannerOpen(), .1);
    row('build', S.build, 'See what the builders are at', () => _hsPlanOpen(), .15);
  },
});
