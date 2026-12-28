// server/routes/scene-encode.mjs - GET /scene-encode.js: the worker that turns a scene's finished pictures into PNGs for the
// page's own store (78-scene-cache.js), off the page's main thread. A fixed text from this server, because the page's
// Content-Security-Policy allows scripts and workers from 'self' only. It reads nothing but the bitmaps the page posts to it.
const WORKER = `self.onmessage = async (e) => {
  const { id, bitmaps } = e.data, out = [];
  try {
    for (const b of bitmaps) {
      const c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d');
      x.drawImage(b, 0, 0); b.close();
      out.push(await c.convertToBlob({ type: 'image/png' }));
    }
    self.postMessage({ id, blobs: out });
  } catch (err) { self.postMessage({ id, error: String(err && err.message || err) }); }
};
`;
export default function register(app) {
  app.route({ path: '/scene-encode.js', method: 'GET', quiet: true, handler: (c) => c.send(200, WORKER, 'text/javascript; charset=utf-8', { 'Cache-Control': 'no-cache' }) });
}
