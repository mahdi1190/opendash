// Prepare only the app page; APIs and event streams keep their own responses.
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGzip, gzip } from 'node:zlib';
import { CONFIG_TAG, cspFor, injectConfig, MIME, send } from './http.mjs';

function encodingFor(header) {
  const weights = new Map();
  for (const entry of String(header || '').split(',')) {
    const [name, ...params] = entry.trim().toLowerCase().split(';');
    if (!name) continue;
    const weight = params.map(p => p.trim()).find(p => p.startsWith('q='));
    const text = weight ? weight.slice(2).trim() : '1';
    const q = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(text) ? Number(text) : 0;
    weights.set(name, weights.has(name) ? Math.min(weights.get(name), q) : q);
  }
  const identity = weights.get('identity') ?? (weights.get('*') === 0 ? 0 : 1);
  const zipped = weights.get('gzip') ?? weights.get('*') ?? 0;
  return zipped > 0 && zipped >= identity ? 'gzip' : identity > 0 ? 'identity' : null;
}

/* The app's own code is one script of tens of megabytes. Inside the page the browser reads and parses it again at every
   opening; as a file of its own, named by its content, it is kept by the browser together with its compiled form. index.html
   stays one complete file on disk (build.mjs): only what is sent is split. src/sw.js keeps the files for the offline page. */
const PART_MIN = 200000, OPEN = Buffer.from('<script>\n'), CLOSE = Buffer.from('\n</script>\n');
export const PART_PATH = /^\/app-[0-9a-f]{20}\.js$/;
function splitScripts(bytes) {
  const out = [], parts = new Map();
  let from = 0, at = 0;
  while ((at = bytes.indexOf(OPEN, at)) >= 0) {
    const start = at + OPEN.length, end = bytes.indexOf(CLOSE, start);
    if (end < 0) break;
    if (end - start >= PART_MIN) {
      const body = bytes.subarray(start, end), path = `/app-${createHash('sha256').update(body).digest('hex').slice(0, 20)}.js`;
      parts.set(path, { body, zipped: null });
      out.push(bytes.subarray(from, at), Buffer.from(`<script src="${path}"></script>\n`));
      from = end + CLOSE.length;
    }
    at = end + CLOSE.length;
  }
  out.push(bytes.subarray(from));
  const html = Buffer.concat(out), head = html.indexOf(CONFIG_TAG);
  if (!parts.size || head < 0) return { html, parts };
  // asked for at once, while the page above them is still being read
  const early = Buffer.from([...parts.keys()].map(p => `<link rel="preload" as="script" href="${p}">\n`).join(''));
  return { html: Buffer.concat([html.subarray(0, head), early, html.subarray(head)]), parts };
}
const zip = (bytes, level) => new Promise((resolve, reject) => gzip(bytes, { level }, (e, out) => (e ? reject(e) : resolve(out))));

/** One built page and one injected public-config variant per server instance. */
export function createAppShell(file) {
  let source = null, page = null, before = null;   // before: the scripts of the last build, for a page that was on its way when a new one was built
  function current() {
    const stat = statSync(file), key = `${stat.size}:${stat.mtimeMs}:${stat.ctimeMs}`;
    if (!source || source.key !== key) {
      const bytes = readFileSync(file);
      const { html, parts } = splitScripts(bytes);
      if (source) before = source.parts;
      source = { key, id: createHash('sha256').update(bytes).digest('hex').slice(0, 12), bytes: html, parts, configAt: html.indexOf(CONFIG_TAG), csp: null };
      page = null;
    }
    return source;
  }
  function prepared(config) {
    const built = current(), cfg = { ...config, build: built.id }, key = JSON.stringify(cfg);
    if (!page || page.source !== built || page.key !== key) {
      const at = built.configAt;
      // Only the small config tag varies between requests for the same build.
      const bytes = at < 0 ? built.bytes : Buffer.concat([
        built.bytes.subarray(0, at), Buffer.from(injectConfig(CONFIG_TAG, cfg)), built.bytes.subarray(at + CONFIG_TAG.length),
      ]);
      if (!built.csp) built.csp = cspFor(built.bytes.toString('utf8'));
      page = { source: built, key, bytes, csp: built.csp, zipped: null };
    }
    return page;
  }
  async function respond(req, res, config) {
    const encoding = encodingFor(req.headers['accept-encoding']);
    if (!encoding) return send(res, 406, 'No acceptable app-page encoding', undefined, { Vary: 'Accept-Encoding' });
    const p = prepared(config);
    const headers = { 'X-Dashboard-App': 'dashboard', Vary: 'Accept-Encoding', 'Content-Security-Policy': p.csp };
    let body = p.bytes;
    if (encoding === 'gzip') {
      headers['Content-Encoding'] = 'gzip';
      if (!p.zipped) {
        const stream = createGzip({ level: 1 }), chunks = [];
        p.zipped = new Promise((resolve, reject) => {
          stream.on('data', chunk => chunks.push(chunk));
          stream.once('end', () => resolve(Buffer.concat(chunks)));
          stream.once('error', error => { p.zipped = null; reject(error); });
        });
        // Start the first browser's parser as chunks arrive. Later requests
        // share the completed encoding, without repeating compression work.
        if (req.method !== 'HEAD') {
          send(res, 200, stream, MIME['.html'], headers);
          stream.end(p.bytes);
          await p.zipped;
          return;
        }
        stream.end(p.bytes);
      }
      body = await p.zipped;
    }
    headers['Content-Length'] = body.length;
    return send(res, 200, req.method === 'HEAD' ? '' : body, MIME['.html'], headers);
  }
  /** One of the page's scripts by its path; false when there is none of that name. */
  async function respondPart(req, res, path) {
    const p = current().parts.get(path) || (before && before.get(path));
    if (!p) return false;
    const encoding = encodingFor(req.headers['accept-encoding']), headers = { 'Cache-Control': 'private, max-age=31536000, immutable', Vary: 'Accept-Encoding' };
    let body = p.body;
    if (encoding === 'gzip') {
      if (!p.zipped) p.zipped = zip(p.body, 4).catch((e) => { p.zipped = null; throw e; });
      body = await p.zipped;
      headers['Content-Encoding'] = 'gzip';
    }
    headers['Content-Length'] = body.length;
    send(res, 200, req.method === 'HEAD' ? '' : body, MIME['.js'], headers);
    return true;
  }
  /** Compress the scripts before the first page asks for them. */
  function warm() { try { for (const p of current().parts.values()) if (!p.zipped) { p.zipped = zip(p.body, 4); p.zipped.catch(() => { p.zipped = null; }); } } catch { /* no page built yet */ } }
  return { buildId: () => current().id, respond, respondPart, warm };
}
